/**
 * mediaSyncService.ts — Sync per-job media (scene images + part videos) between machines via S3.
 *
 * dbSyncService only moves the DB/metadata files. The 8-part editor reads its images/videos from
 * data/downloads/<job>/, which only exists on the machine that made them. This service:
 *  - uploads every job's media to s3://<bucket>/job-media/<job>/<rel> and keeps a per-job
 *    _manifest.json ({ rel: { size, mtimeMs } }) — on startup, on a debounced fs.watch of
 *    data/downloads, and on demand (POST /api/media-sync/push);
 *  - lets /api/pipeline/job-parts-status list the remote copy (getRemoteJobFiles) so a machine
 *    without the files still shows them, preferring the S3 URL;
 *  - hydrates missing files into data/downloads/<job>/ in the background (hydrateJob) so server
 *    operations (merge, trim, dub) that need local files keep working.
 */

import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { pinnedVersion } from "./partVersions.js";
import os from "os";
import { pipeline } from "stream/promises";
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from "@aws-sdk/client-s3";

const PREFIX = (process.env.MEDIA_SYNC_PREFIX || "job-media/").replace(/\/?$/, "/");
const MANIFEST = "_manifest.json";
const SETTLE_MS = 15_000; // a file must be untouched this long before upload (renders in progress)
const CACHE_MS = 30_000;
const CONCURRENCY = 3;
// Only jobs touched in the last N days are pushed / pulled (user decision 2026-12-18: 45 days).
// Older jobs are left as they are: their S3 files and job_media.json links stay, nothing is deleted.
const MAX_AGE_DAYS = Number(process.env.MEDIA_SYNC_MAX_AGE_DAYS ?? 45);
const isTooOld = (files: { mtimeMs: number }[]) =>
  MAX_AGE_DAYS > 0 &&
  files.length > 0 &&
  Math.max(...files.map((f) => f.mtimeMs || 0)) < Date.now() - MAX_AGE_DAYS * 86_400_000;

export interface RemoteFile {
  rel: string;
  size: number;
  mtimeMs: number;
  url: string;
}
type Manifest = Record<string, { size: number; mtimeMs: number }>;

let _s3: S3Client | null = null;
let _bucket = "";
let _region = "";
let _downloadsDir = "";
let _running = false;
let _rerun = false;
let _timer: NodeJS.Timeout | null = null;
let _lastRunAt: string | null = null;
let _lastError: string | null = null;
let _lastUploaded = 0;
let _lastPullAt: string | null = null;
let _lastDownloaded = 0;
const _manifestCache = new Map<string, { at: number; m: Manifest }>();
const _hydrating = new Set<string>();

const enabled = () =>
  Boolean(_s3 && _bucket) &&
  !["1", "true", "yes"].includes((process.env.DISABLE_MEDIA_SYNC || "").toLowerCase());

const keyOf = (job: string, rel: string) => `${PREFIX}${job}/${rel}`;
const urlOf = (job: string, rel: string) =>
  `https://${_bucket}.s3.${_region}.amazonaws.com/${keyOf(job, rel)}`;

// ── S3 links in the DB ─────────────────────────────────────────────────────
// data/job_media.json travels with Push/Pull DB (dbSyncService SYNC_FILES): per job, the S3 URL of
// every synced image/video. Another machine reads its links from there even when it cannot read the
// S3 manifest (or has media sync off) — never a /downloads/ link to a file it does not have.
export const JOB_MEDIA_DB_FILE = "job_media.json";
type JobMediaDb = Record<
  string,
  { updatedAtMs: number; files: Record<string, { url: string; size: number; mtimeMs: number }> }
>;
const jobMediaDbPath = () => path.join(path.dirname(_downloadsDir), JOB_MEDIA_DB_FILE);

function readJobMediaDb(): JobMediaDb {
  if (!_downloadsDir) return {};
  try {
    return JSON.parse(fs.readFileSync(jobMediaDbPath(), "utf-8")) || {};
  } catch {
    return {};
  }
}

/** Store the S3 links of one job's manifest in job_media.json (no write when nothing changed). */
function recordJobMedia(job: string, m: Manifest): void {
  if (!_downloadsDir || !_bucket || !Object.keys(m).length) return;
  try {
    const db = readJobMediaDb();
    const files: JobMediaDb[string]["files"] = {};
    for (const [rel, v] of Object.entries(m)) files[rel] = { url: urlOf(job, rel), size: v.size, mtimeMs: v.mtimeMs };
    if (db[job] && JSON.stringify(db[job].files) === JSON.stringify(files)) return;
    db[job] = { updatedAtMs: Date.now(), files };
    const dest = jobMediaDbPath();
    const tmp = `${dest}.sync_tmp_${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, dest);
  } catch (err: any) {
    console.warn(`⚠️  [MediaSync] job_media.json ${job}: ${err?.message || err}`);
  }
}

const filesFromDb = (job: string): RemoteFile[] =>
  Object.entries(readJobMediaDb()[job]?.files || {}).map(([rel, v]) => ({
    rel,
    size: v.size,
    mtimeMs: v.mtimeMs,
    url: v.url,
  }));

/**
 * Pull DB: merge the remote job_media.json into the local one — per job the newer entry wins,
 * and files only the older entry knows are kept.
 */
export function mergeJobMediaBuffers(localPath: string, remoteBuf: Buffer): Buffer {
  try {
    const remote: JobMediaDb = JSON.parse(remoteBuf.toString("utf-8")) || {};
    let local: JobMediaDb = {};
    try {
      local = JSON.parse(fs.readFileSync(localPath, "utf-8")) || {};
    } catch {}
    const out: JobMediaDb = { ...local };
    for (const [job, r] of Object.entries(remote)) {
      const l = out[job];
      if (!l) {
        out[job] = r;
        continue;
      }
      const [newer, older] = (r.updatedAtMs || 0) >= (l.updatedAtMs || 0) ? [r, l] : [l, r];
      out[job] = { updatedAtMs: newer.updatedAtMs, files: { ...older.files, ...newer.files } };
    }
    return Buffer.from(JSON.stringify(out, null, 2), "utf-8");
  } catch {
    return remoteBuf;
  }
}

/** Skip staging / temp folders in data/downloads that should never be synced to job-media/. */
function isIgnoredJobDir(name: string): boolean {
  const n = (name || "").toLowerCase();
  return (
    !n ||
    n.startsWith(".") ||
    n.startsWith("shorts_") ||
    n.startsWith("tmp") ||
    n.startsWith("temp") ||
    n === "rejected" ||
    n === "bk"
  );
}

/**
 * Only sync files actually needed across machines:
 *  - scenes/scene_N.* (images used to generate videos)
 *  - active/newest part videos (*_partN_*.mp4)
 *  - finished videos (*_merged*.mp4, *_full*.mp4, *_epN*.mp4, *_final*.mp4)
 *  - active_versions.json
 * Never sync raw/temp/backup/preview/staging files.
 */
const JUNK_MP4_RE =
  /(\.orig|\.bak|sync_tmp|_raw_original|_raw\.mp4|_tmp|_temp|^temp_|^tmp_|-upload\.mp4|_preview|_test|rejected|_concat_tmp|_trim_tmp)/i;
const FINISHED_MP4_RE = /(_merged|_full|_ep\d+|_final)/i;
const PART_MP4_RE = /_part(\d+)_/i;

function isMedia(rel: string): boolean {
  const r = rel.replace(/\\/g, "/");
  if (r === "active_versions.json") return true;
  if (/^scenes\/scene_\d+\.(png|jpe?g|webp)$/i.test(r)) return true;
  if (!r.includes("/") && r.toLowerCase().endsWith(".mp4")) {
    if (JUNK_MP4_RE.test(r)) return false;
    return PART_MP4_RE.test(r) || FINISHED_MP4_RE.test(r);
  }
  return false;
}

const contentType = (rel: string) =>
  rel.endsWith(".mp4") ? "video/mp4" : rel.endsWith(".json") ? "application/json"
  : /\.jpe?g$/i.test(rel) ? "image/jpeg" : rel.endsWith(".webp") ? "image/webp" : "image/png";

async function readManifest(job: string, fresh = false): Promise<Manifest> {
  const c = _manifestCache.get(job);
  if (!fresh && c && Date.now() - c.at < CACHE_MS) return c.m;
  let m: Manifest = {};
  try {
    const r = await _s3!.send(new GetObjectCommand({ Bucket: _bucket, Key: keyOf(job, MANIFEST) }));
    m = JSON.parse(await r.Body!.transformToString()) || {};
  } catch (err: any) {
    if (!(err?.name === "NoSuchKey" || err?.$metadata?.httpStatusCode === 404)) throw err;
  }
  _manifestCache.set(job, { at: Date.now(), m });
  return m;
}

async function localMedia(job: string): Promise<{ rel: string; abs: string; size: number; mtimeMs: number }[]> {
  if (isIgnoredJobDir(job)) return [];
  const dir = path.join(_downloadsDir, job);
  const raw: { rel: string; abs: string; size: number; mtimeMs: number }[] = [];
  for (const sub of ["", "scenes"]) {
    let names: string[] = [];
    try {
      names = await fsp.readdir(path.join(dir, sub));
    } catch {
      continue;
    }
    for (const n of names) {
      const rel = sub ? `${sub}/${n}` : n;
      if (!isMedia(rel)) continue;
      try {
        const st = await fsp.stat(path.join(dir, rel));
        if (st.isFile() && st.size > 0) raw.push({ rel, abs: path.join(dir, rel), size: st.size, mtimeMs: st.mtimeMs });
      } catch {}
    }
  }

  // Read active_versions.json so we only push the active/latest video per Part (skipping old superseded renders)
  let activeVersions: Record<string, string> = {};
  try {
    const actPath = path.join(dir, "active_versions.json");
    if (fs.existsSync(actPath)) {
      activeVersions = JSON.parse(fs.readFileSync(actPath, "utf-8")) || {};
    }
  } catch {}

  const out: typeof raw = [];
  const partGroups = new Map<string, typeof raw>();

  for (const item of raw) {
    const pm = !item.rel.includes("/") ? item.rel.match(PART_MP4_RE) : null;
    if (pm) {
      const isVoiced = /(_voiced|_longtieng)/i.test(item.rel);
      const key = `part${pm[1]}${isVoiced ? ":voiced" : ""}`;
      const list = partGroups.get(key) || [];
      list.push(item);
      partGroups.set(key, list);
    } else {
      out.push(item);
    }
  }

  for (const [key, group] of partGroups.entries()) {
    if (group.length === 1) {
      out.push(group[0]);
      continue;
    }
    const basePartKey = key.replace(":voiced", "");
    const activeName = pinnedVersion(activeVersions, basePartKey.replace("part", ""));
    const activeItem = activeName ? group.find((g) => g.rel === activeName) : undefined;
    if (activeItem) {
      out.push(activeItem);
    } else {
      // Keep only the single newest render for this part
      group.sort((a, b) => b.mtimeMs - a.mtimeMs);
      out.push(group[0]);
    }
  }

  return out;
}

/** Upload one job folder's media that S3 lacks; returns the number of files uploaded. */
export async function pushJob(job: string): Promise<number> {
  const files = await localMedia(job);
  if (!files.length || isTooOld(files)) return 0;
  const remote = await readManifest(job, true);
  const now = Date.now();
  const todo = files.filter((f) => {
    const r = remote[f.rel];
    if (r && r.size === f.size) return false;
    if (now - f.mtimeMs < SETTLE_MS) {
      _rerun = true; // still being written — catch it next round
      return false;
    }
    // active_versions.json is a pointer map: only the newer copy wins
    if (r && f.rel === "active_versions.json" && r.mtimeMs >= f.mtimeMs) return false;
    return true;
  });
  if (!todo.length) {
    recordJobMedia(job, remote); // backfill job_media.json for jobs already on S3
    return 0;
  }

  let i = 0;
  const done: typeof todo = [];
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, todo.length) }, async () => {
      while (i < todo.length) {
        const f = todo[i++];
        await _s3!.send(
          new PutObjectCommand({
            Bucket: _bucket,
            Key: keyOf(job, f.rel),
            Body: fs.createReadStream(f.abs),
            ContentLength: f.size,
            ContentType: contentType(f.rel),
          }),
        );
        done.push(f);
      }
    }),
  );

  // re-read right before writing so a concurrent push from another machine is merged, not lost
  const merged = { ...(await readManifest(job, true)) };
  for (const f of done) merged[f.rel] = { size: f.size, mtimeMs: f.mtimeMs };
  // A part rendered again: drop its older render from S3, but only one this machine still has on disk,
  // so going back to an earlier version stays possible.
  const partOf = (rel: string) => {
    const p = !rel.includes("/") && rel.endsWith(".mp4") ? rel.match(PART_MP4_RE) : null;
    return p ? `${p[1]}:${/(_voiced|_longtieng)/i.test(rel)}` : null;
  };
  const renewed = new Set(done.map((f) => partOf(f.rel)).filter(Boolean));
  const keep = new Set(files.map((f) => f.rel));
  const stale = Object.keys(merged).filter(
    (rel) => !keep.has(rel) && renewed.has(partOf(rel)) && fs.existsSync(path.join(_downloadsDir, job, rel)),
  );
  for (const rel of stale) delete merged[rel];
  await _s3!.send(
    new PutObjectCommand({
      Bucket: _bucket,
      Key: keyOf(job, MANIFEST),
      Body: JSON.stringify(merged),
      ContentType: "application/json",
      CacheControl: "no-cache",
    }),
  );
  _manifestCache.set(job, { at: Date.now(), m: merged });
  recordJobMedia(job, merged);
  for (const rel of stale) {
    await _s3!
      .send(new DeleteObjectCommand({ Bucket: _bucket, Key: keyOf(job, rel) }))
      .catch((err: any) => console.warn(`⚠️  [MediaSync] delete ${job}/${rel}: ${err?.message || err}`));
  }
  if (stale.length) console.log(`🧹 [MediaSync] ${job}: removed ${stale.length} superseded render(s)`);
  console.log(`☁️  [MediaSync] ${job}: uploaded ${done.length} file(s)`);
  return done.length;
}

/** Upload every job folder's media that S3 does not have yet. Safe to call often. */
export async function pushAllJobMedia(reason = "auto"): Promise<{ uploaded: number; jobs: number }> {
  if (!enabled()) return { uploaded: 0, jobs: 0 };
  if (_running) {
    _rerun = true;
    return { uploaded: 0, jobs: 0 };
  }
  _running = true;
  _rerun = false;
  let uploaded = 0;
  let jobs = 0;
  try {
    const entries = await fsp.readdir(_downloadsDir, { withFileTypes: true }).catch(() => []);
    for (const e of entries) {
      if (!e.isDirectory() || isIgnoredJobDir(e.name)) continue;
      try {
        const n = await pushJob(e.name);
        if (n) jobs++;
        uploaded += n;
      } catch (err: any) {
        _lastError = `${e.name}: ${err?.message || err}`;
        console.warn(`⚠️  [MediaSync] ${_lastError}`);
      }
    }
    _lastRunAt = new Date().toISOString();
    _lastUploaded = uploaded;
    if (uploaded) console.log(`☁️  [MediaSync] ${reason}: ${uploaded} file(s) in ${jobs} job(s) → s3://${_bucket}/${PREFIX}`);
  } finally {
    _running = false;
    if (_rerun) scheduleMediaPush("rerun", SETTLE_MS + 2000);
  }
  return { uploaded, jobs };
}

export function scheduleMediaPush(reason = "auto", delayMs = 20_000): void {
  if (!enabled()) return;
  if (_timer) clearTimeout(_timer);
  _timer = setTimeout(() => {
    _timer = null;
    pushAllJobMedia(reason).catch((err) => console.warn(`⚠️  [MediaSync] ${err?.message || err}`));
  }, delayMs);
}

/**
 * Remote media of one job: from its S3 manifest (also saved into job_media.json), else from the
 * S3 links stored in job_media.json (pulled with the DB); [] when neither knows the job.
 */
export async function getRemoteJobFiles(job: string): Promise<RemoteFile[]> {
  if (!job) return [];
  if (!enabled()) return filesFromDb(job);
  try {
    const m = await readManifest(job);
    if (!Object.keys(m).length) return filesFromDb(job);
    recordJobMedia(job, m);
    return Object.entries(m).map(([rel, v]) => ({ rel, size: v.size, mtimeMs: v.mtimeMs, url: urlOf(job, rel) }));
  } catch (err: any) {
    console.warn(`⚠️  [MediaSync] manifest ${job}: ${err?.message || err} — using S3 links from job_media.json`);
    return filesFromDb(job);
  }
}

export async function readRemoteActiveVersions(job: string): Promise<Record<string, string>> {
  const files = await getRemoteJobFiles(job);
  if (!files.some((f) => f.rel === "active_versions.json")) return {};
  try {
    const r = await _s3!.send(new GetObjectCommand({ Bucket: _bucket, Key: keyOf(job, "active_versions.json") }));
    return JSON.parse(await r.Body!.transformToString()) || {};
  } catch {
    return {};
  }
}

/** Delete a file from S3 job-media, its remote _manifest.json, and local job_media.json so deleted videos never reappear. */
export async function deleteRemoteJobFile(job: string, rel: string): Promise<void> {
  if (!job || !rel) return;
  const cleanRel = rel.replace(/\\/g, "/");

  // 1. Remove from local data/job_media.json
  try {
    const db = readJobMediaDb();
    if (db[job]?.files?.[cleanRel]) {
      delete db[job].files[cleanRel];
      db[job].updatedAtMs = Date.now();
      const dest = jobMediaDbPath();
      const tmp = `${dest}.sync_tmp_${Date.now()}`;
      fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
      fs.renameSync(tmp, dest);
    }
  } catch {}

  if (!enabled() || !_s3) return;

  // 2. Delete object from S3
  try {
    await _s3.send(new DeleteObjectCommand({ Bucket: _bucket, Key: keyOf(job, cleanRel) }));
  } catch {}

  // 3. Remove entry from S3 _manifest.json & refresh cache
  try {
    const m = { ...(await readManifest(job, true)) };
    if (cleanRel in m) {
      delete m[cleanRel];
      await _s3.send(
        new PutObjectCommand({
          Bucket: _bucket,
          Key: keyOf(job, MANIFEST),
          Body: JSON.stringify(m),
          ContentType: "application/json",
          CacheControl: "no-cache",
        }),
      );
      _manifestCache.set(job, { at: Date.now(), m });
    }
  } catch (err: any) {
    console.warn(`⚠️  [MediaSync] deleteRemoteJobFile ${job}/${cleanRel}: ${err?.message || err}`);
  }
}

/** Download, in the background, the remote files this machine lacks (or has an older copy of). */
export function hydrateJob(job: string, files: RemoteFile[]): void {
  hydrateJobNow(job, files).catch((err) => console.warn(`⚠️  [MediaSync] hydrate ${job}: ${err?.message || err}`));
}

/** Download the remote files this machine lacks (or has an older copy of); resolves with the count. */
export async function hydrateJobNow(job: string, files: RemoteFile[]): Promise<number> {
  if (!enabled() || _hydrating.has(job) || isTooOld(files)) return 0;
  const dir = path.join(_downloadsDir, job);
  const todo = files.filter((f) => {
    try {
      const st = fs.statSync(path.join(dir, f.rel));
      return st.size !== f.size && f.mtimeMs > st.mtimeMs;
    } catch {
      return true;
    }
  });
  if (!todo.length) return 0;
  _hydrating.add(job);
  return (async () => {
    for (const f of todo) {
      const dest = path.join(dir, f.rel);
      const tmp = `${dest}.sync_tmp_${Date.now()}`;
      try {
        await fsp.mkdir(path.dirname(dest), { recursive: true });
        const r = await _s3!.send(new GetObjectCommand({ Bucket: _bucket, Key: keyOf(job, f.rel) }));
        await pipeline(r.Body as any, fs.createWriteStream(tmp));
        await fsp.rename(tmp, dest);
        const t = new Date(f.mtimeMs);
        await fsp.utimes(dest, t, t); // same mtime as the source → no re-upload, same "latest" ordering
      } catch (err: any) {
        await fsp.rm(tmp, { force: true }).catch(() => {});
        console.warn(`⚠️  [MediaSync] hydrate ${job}/${f.rel}: ${err?.message || err}`);
      }
    }
    console.log(`☁️  [MediaSync] ${job}: downloaded ${todo.length} file(s) from S3`);
    return todo.length;
  })().finally(() => _hydrating.delete(job));
}

let _pulling = false;
/** Download every job's media pushed by other machines (Pull DB brings the images/videos too). */
export async function pullAllJobMedia(reason = "manual"): Promise<{ downloaded: number; jobs: number }> {
  if (!enabled() || _pulling) return { downloaded: 0, jobs: 0 };
  _pulling = true;
  let downloaded = 0;
  let jobs = 0;
  try {
    const names: string[] = [];
    let token: string | undefined;
    do {
      const r = await _s3!.send(
        new ListObjectsV2Command({ Bucket: _bucket, Prefix: PREFIX, Delimiter: "/", ContinuationToken: token }),
      );
      for (const p of r.CommonPrefixes || []) {
        const job = (p.Prefix || "").slice(PREFIX.length).replace(/\/$/, "");
        if (job) names.push(job);
      }
      token = r.NextContinuationToken;
    } while (token);
    for (const job of names) {
      try {
        const n = await hydrateJobNow(job, await getRemoteJobFiles(job));
        if (n) jobs++;
        downloaded += n;
      } catch (err: any) {
        _lastError = `${job}: ${err?.message || err}`;
        console.warn(`⚠️  [MediaSync] pull ${_lastError}`);
      }
    }
    _lastPullAt = new Date().toISOString();
    _lastDownloaded = downloaded;
    console.log(`☁️  [MediaSync] ${reason}: pulled ${downloaded} file(s) in ${jobs} job(s) from s3://${_bucket}/${PREFIX}`);
  } finally {
    _pulling = false;
  }
  return { downloaded, jobs };
}

export const mediaSyncBusy = () => ({ pushing: _running, pulling: _pulling });

export function registerMediaSync(
  app: any,
  opts: { s3Client: S3Client; s3Bucket: string; region: string; downloadsDir: string },
) {
  _s3 = opts.s3Client;
  _bucket = opts.s3Bucket;
  _region = opts.region;
  _downloadsDir = opts.downloadsDir;

  app.get("/api/media-sync/status", (_req: any, res: any) => {
    res.json({
      success: true,
      enabled: enabled(),
      machine: os.hostname(),
      prefix: PREFIX,
      running: _running,
      lastRunAt: _lastRunAt,
      lastUploaded: _lastUploaded,
      pulling: _pulling,
      lastPullAt: _lastPullAt,
      lastDownloaded: _lastDownloaded,
      lastError: _lastError,
    });
  });

  app.post("/api/media-sync/pull", async (_req: any, res: any) => {
    if (!enabled()) return res.status(400).json({ success: false, error: "Media sync chưa bật (thiếu cấu hình S3)" });
    const r = await pullAllJobMedia("manual");
    res.json({ success: true, ...r });
  });

  app.post("/api/media-sync/push", async (_req: any, res: any) => {
    if (!enabled()) return res.status(400).json({ success: false, error: "Media sync chưa bật (thiếu cấu hình S3)" });
    const r = await pushAllJobMedia("manual");
    res.json({ success: true, ...r, running: _running });
  });

  if (!enabled()) return;

  // New images/videos land in data/downloads/<job>/ from many code paths — watch the folder.
  try {
    fs.mkdirSync(_downloadsDir, { recursive: true });
    fs.watch(_downloadsDir, { recursive: true }, (_ev, name) => {
      if (name && isMedia(String(name).split(/[\\/]/).slice(1).join("/"))) scheduleMediaPush("watch");
    });
  } catch (err: any) {
    console.warn(`⚠️  [MediaSync] fs.watch unavailable (${err?.message}); falling back to a 5-minute timer`);
    setInterval(() => scheduleMediaPush("interval", 1000), 5 * 60_000);
  }

  // Backfill everything already on disk shortly after boot.
  setTimeout(() => scheduleMediaPush("startup-backfill", 0), 10_000);
}
