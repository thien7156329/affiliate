/**
 * dbSyncService.ts — Online DB Auto-Sync between machines via AWS S3 (`s3-affiliate/db-sync/`)
 *
 * Syncs all core local data stores:
 *  - data/products.db       (SQLite — WAL-checkpointed before push, safely closed & verified on pull)
 *  - data/metadata.json     (Shorts & pipeline videos metadata)
 *  - data/long_videos.json  (16:9 long videos metadata)
 *  - data/deleted_videos.json
 *  - data/characters.json
 *
 * Safety:
 *  - Automatic backup into data/BK/pre-pull-<ts>/ before every pull (retains last 5 backups).
 *  - SQLite magic-header verification before replacing local products.db.
 *  - Debounced auto-push (8s) after local DB / metadata writes.
 *  - Startup auto-pull if S3 manifest is newer than local (or initial push if S3 has none).
 */

import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import os from "os";
import crypto from "crypto";
import { fileURLToPath } from "url";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getDb, closeDb, setOnDbMutation } from "./database.js";
import { pushAllJobMedia, pullAllJobMedia, mergeJobMediaBuffers, JOB_MEDIA_DB_FILE } from "./mediaSyncService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const BK_DIR = path.join(DATA_DIR, "BK");

const S3_SYNC_PREFIX = (process.env.DB_SYNC_PREFIX || "db-sync/").replace(
  /\/?$/,
  "/",
);
const MANIFEST_KEY = `${S3_SYNC_PREFIX}manifest.json`;

export const SYNC_FILES = [
  "products.db",
  "metadata.json",
  "long_videos.json",
  "deleted_videos.json",
  "characters.json",
  "job_media.json", // S3 links of every job's images & videos (mediaSyncService)
] as const;

export interface SyncFileMeta {
  size: number;
  mtimeMs: number;
  sha256: string;
}

export interface DbSyncManifest {
  updatedAt: string;
  updatedAtMs: number;
  machine: string;
  files: Record<string, SyncFileMeta>;
}

export interface DbSyncStatus {
  enabled: boolean;
  bucket: string;
  prefix: string;
  machine: string;
  inProgress: boolean;
  lastPushAt: string | null;
  lastPullAt: string | null;
  lastError: string | null;
  localNewestMs: number;
  remoteManifest: DbSyncManifest | null;
  remoteIsNewer: boolean;
}

let _s3Client: S3Client | null = null;
let _s3Bucket = "";
let _inProgress = false;
let _suppressAutoPush = false;
let _debounceTimer: NodeJS.Timeout | null = null;
let _lastPushAt: string | null = null;
let _lastPullAt: string | null = null;
let _lastError: string | null = null;
let _cachedRemoteManifest: DbSyncManifest | null = null;

function isSyncEnabled(): boolean {
  if (
    ["1", "true", "yes"].includes(
      (process.env.DISABLE_DB_SYNC || "").toLowerCase(),
    )
  ) {
    return false;
  }
  return Boolean(_s3Client && _s3Bucket);
}

function sha256Buffer(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function getLocalNewestMs(): number {
  let maxMs = 0;
  for (const name of [...SYNC_FILES, "products.db-wal"]) {
    const p = path.join(DATA_DIR, name);
    try {
      if (fs.existsSync(p)) {
        const st = fs.statSync(p);
        if (st.mtimeMs > maxMs) maxMs = st.mtimeMs;
      }
    } catch {}
  }
  return maxMs;
}

async function readS3Buffer(key: string): Promise<Buffer | null> {
  if (!_s3Client || !_s3Bucket) return null;
  try {
    const resp = await _s3Client.send(
      new GetObjectCommand({ Bucket: _s3Bucket, Key: key }),
    );
    if (!resp.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of resp.Body as any) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    return Buffer.concat(chunks);
  } catch (err: any) {
    if (err?.name === "NoSuchKey" || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchRemoteManifest(): Promise<DbSyncManifest | null> {
  if (!isSyncEnabled()) return null;
  try {
    const buf = await readS3Buffer(MANIFEST_KEY);
    if (!buf) {
      _cachedRemoteManifest = null;
      return null;
    }
    const parsed = JSON.parse(buf.toString("utf-8")) as DbSyncManifest;
    _cachedRemoteManifest = parsed;
    return parsed;
  } catch (err: any) {
    console.warn(`⚠️  [DbSync] Failed to read remote manifest: ${err.message}`);
    return _cachedRemoteManifest;
  }
}

async function pruneOldBackups(keep: number = 5): Promise<void> {
  try {
    if (!fs.existsSync(BK_DIR)) return;
    const entries = (await fsp.readdir(BK_DIR))
      .filter((name) => name.startsWith("pre-pull-"))
      .sort()
      .reverse();
    for (const old of entries.slice(keep)) {
      await fsp.rm(path.join(BK_DIR, old), { recursive: true, force: true });
    }
  } catch {}
}

/**
 * Push local SQLite DB (WAL-checkpointed) + JSON stores to S3.
 */
export async function pushDbToS3(reason: string = "manual"): Promise<{
  success: boolean;
  uploaded: string[];
  manifest?: DbSyncManifest;
  error?: string;
}> {
  if (!isSyncEnabled()) {
    return {
      success: false,
      uploaded: [],
      error: "S3 DB Sync chưa được bật hoặc thiếu cấu hình S3",
    };
  }
  if (_inProgress) {
    return {
      success: false,
      uploaded: [],
      error: "Đang có tiến trình sync khác chạy",
    };
  }

  _inProgress = true;
  _lastError = null;
  const uploaded: string[] = [];

  try {
    // 1. Flush SQLite WAL into main products.db so the uploaded file is 100% consistent
    try {
      const db = getDb();
      db.pragma("wal_checkpoint(TRUNCATE)");
    } catch (cpErr: any) {
      console.warn(`⚠️  [DbSync] WAL checkpoint warning: ${cpErr.message}`);
    }

    const remoteBefore = await fetchRemoteManifest().catch(() => null);

    // Guard against silent cross-machine overwrites during background auto-push:
    // If another machine pushed a newer manifest since our last pull, skip auto-push
    // so we never clobber the other machine's products.db (manual Push still overrides).
    if (reason.startsWith("auto:") && remoteBefore) {
      const lastPullMs = _lastPullAt ? Date.parse(_lastPullAt) || 0 : 0;
      const lastPushMs = _lastPushAt ? Date.parse(_lastPushAt) || 0 : 0;
      const lastSyncMs = Math.max(lastPullMs, lastPushMs);
      const otherMachineNewer =
        remoteBefore.machine !== os.hostname() &&
        remoteBefore.updatedAtMs > lastSyncMs + 5000;
      if (otherMachineNewer) {
        const msg = `Bỏ qua auto-push: máy ${remoteBefore.machine} đã push bản mới hơn (${remoteBefore.updatedAt}) — hãy bấm Pull DB trước để tránh ghi đè.`;
        _lastError = msg;
        console.warn(`⚠️  [DbSync] ${msg}`);
        return { success: false, uploaded: [], manifest: remoteBefore, error: msg };
      }
    }

    const filesMeta: Record<string, SyncFileMeta> = {};

    for (const name of SYNC_FILES) {
      const filePath = path.join(DATA_DIR, name);
      if (!fs.existsSync(filePath)) continue;
      const buf = await fsp.readFile(filePath);
      if (buf.length === 0) continue;
      const stat = await fsp.stat(filePath);
      const hash = sha256Buffer(buf);

      filesMeta[name] = {
        size: buf.length,
        mtimeMs: stat.mtimeMs,
        sha256: hash,
      };

      // Skip re-uploading unchanged files when hash matches remote
      if (remoteBefore?.files?.[name]?.sha256 === hash) {
        continue;
      }

      const contentType = name.endsWith(".json")
        ? "application/json"
        : "application/x-sqlite3";

      await _s3Client!.send(
        new PutObjectCommand({
          Bucket: _s3Bucket,
          Key: `${S3_SYNC_PREFIX}${name}`,
          Body: buf,
          ContentType: contentType,
        }),
      );
      uploaded.push(name);
    }

    const now = new Date();
    const manifest: DbSyncManifest = {
      updatedAt: now.toISOString(),
      updatedAtMs: now.getTime(),
      machine: os.hostname(),
      files: filesMeta,
    };

    await _s3Client!.send(
      new PutObjectCommand({
        Bucket: _s3Bucket,
        Key: MANIFEST_KEY,
        Body: Buffer.from(JSON.stringify(manifest, null, 2), "utf-8"),
        ContentType: "application/json",
      }),
    );

    _cachedRemoteManifest = manifest;
    _lastPushAt = manifest.updatedAt;
    if (uploaded.length > 0 || reason === "manual") {
      console.log(
        `☁️  [DbSync] Pushed to s3://${_s3Bucket}/${S3_SYNC_PREFIX} (${reason}): ${uploaded.length > 0 ? uploaded.join(", ") : "no file changes (manifest refreshed)"}`,
      );
    }
    return { success: true, uploaded, manifest };
  } catch (err: any) {
    _lastError = err?.message || String(err);
    console.error(`❌ [DbSync] Push failed: ${_lastError}`);
    return { success: false, uploaded, error: _lastError || "Push failed" };
  } finally {
    _inProgress = false;
  }
}

/**
 * Pull SQLite DB + JSON stores from S3, backing up current local data first.
 */
export async function pullDbFromS3(reason: string = "manual"): Promise<{
  success: boolean;
  downloaded: string[];
  manifest?: DbSyncManifest | null;
  error?: string;
}> {
  if (!isSyncEnabled()) {
    return {
      success: false,
      downloaded: [],
      error: "S3 DB Sync chưa được bật hoặc thiếu cấu hình S3",
    };
  }
  if (_inProgress) {
    return {
      success: false,
      downloaded: [],
      error: "Đang có tiến trình sync khác chạy",
    };
  }

  _inProgress = true;
  _suppressAutoPush = true;
  _lastError = null;
  const downloaded: string[] = [];

  try {
    const manifest = await fetchRemoteManifest();
    if (!manifest) {
      return {
        success: false,
        downloaded: [],
        error: "Chưa có bản backup DB nào trên S3",
      };
    }

    // 1. Download all files into memory first & validate before touching local disk
    const staged = new Map<string, Buffer>();
    for (const name of SYNC_FILES) {
      if (!manifest.files?.[name]) continue;
      const buf = await readS3Buffer(`${S3_SYNC_PREFIX}${name}`);
      if (!buf || buf.length === 0) continue;

      if (name === "products.db") {
        // Verify valid SQLite 3 header ("SQLite format 3\0")
        const magic = buf.subarray(0, 16).toString("utf8");
        if (!magic.startsWith("SQLite format 3")) {
          throw new Error(
            "File products.db trên S3 không hợp lệ (sai SQLite header)",
          );
        }
      } else if (name.endsWith(".json")) {
        // Verify valid JSON
        JSON.parse(buf.toString("utf-8"));
      }

      staged.set(name, buf);
    }

    if (staged.size === 0) {
      return {
        success: false,
        downloaded: [],
        error: "Không tải được file hợp lệ nào từ S3",
      };
    }

    // 2. Backup current local files into data/BK/pre-pull-<ts>/
    const bkFolder = path.join(BK_DIR, `pre-pull-${Date.now()}`);
    await fsp.mkdir(bkFolder, { recursive: true });
    for (const name of [...SYNC_FILES, "products.db-wal", "products.db-shm"]) {
      const src = path.join(DATA_DIR, name);
      if (fs.existsSync(src)) {
        await fsp.copyFile(src, path.join(bkFolder, name)).catch(() => {});
      }
    }
    await pruneOldBackups(5);

    // 3. Close SQLite connection cleanly before replacing products.db
    if (staged.has("products.db")) {
      closeDb();
      for (const sidecar of ["products.db-wal", "products.db-shm"]) {
        const sp = path.join(DATA_DIR, sidecar);
        if (fs.existsSync(sp))
          await fsp.rm(sp, { force: true }).catch(() => {});
      }
    }

    // 4. Write all staged files atomically (with smart merge for metadata.json / deleted_videos.json so published flags & videos from neither machine are lost)
    const PRESERVE_PAT = /^(youtube_|fb_|tiktok_)|^is_published$|^s3_/;
    // ids deleted on either machine: the merge below keeps everything from both lists, so without this they return
    const deletedIds = new Set<string>();
    for (const read of [
      () => fs.readFileSync(path.join(DATA_DIR, "deleted_videos.json"), "utf-8"),
      () => staged.get("deleted_videos.json")!.toString("utf-8"),
    ]) {
      try {
        for (const x of JSON.parse(read()))
          if (/^vid_\w+$/.test(String(x))) deletedIds.add(String(x));
      } catch {}
    }
    const mergeMetadataBuffers = (
      localPath: string,
      remoteBuf: Buffer,
    ): Buffer => {
      try {
        if (!fs.existsSync(localPath)) return remoteBuf;
        const localData = JSON.parse(fs.readFileSync(localPath, "utf-8"));
        const remoteData = JSON.parse(remoteBuf.toString("utf-8"));
        if (!Array.isArray(localData) || !Array.isArray(remoteData))
          return remoteBuf;

        const map = new Map<string, any>();
        for (const item of localData) {
          if (item && item.id) map.set(String(item.id), item);
        }
        for (const item of remoteData) {
          if (!item || !item.id) continue;
          const id = String(item.id);
          if (!map.has(id)) {
            map.set(id, item);
          } else {
            const loc = map.get(id);
            const tLoc =
              Date.parse(loc.updated_at || loc.created_at || "") || 0;
            const tRem =
              Date.parse(item.updated_at || item.created_at || "") || 0;
            const [older, newer] = tLoc <= tRem ? [loc, item] : [item, loc];
            const merged: any = { ...older, ...newer };
            for (const src of [older, newer]) {
              for (const [k, v] of Object.entries(src)) {
                if (
                  PRESERVE_PAT.test(k) &&
                  v !== undefined &&
                  v !== null &&
                  v !== "" &&
                  !merged[k]
                ) {
                  merged[k] = v;
                }
              }
            }
            map.set(id, merged);
          }
        }
        for (const id of deletedIds) map.delete(id);
        const mergedList = Array.from(map.values()).sort(
          (a, b) =>
            (Date.parse(b.created_at || b.updated_at || "") || 0) -
            (Date.parse(a.created_at || a.updated_at || "") || 0),
        );
        return Buffer.from(JSON.stringify(mergedList, null, 2), "utf-8");
      } catch {
        return remoteBuf;
      }
    };

    for (const [name, buf] of staged.entries()) {
      const dest = path.join(DATA_DIR, name);
      let finalBuf = buf;
      if (name === "metadata.json" || name === "long_videos.json") {
        finalBuf = mergeMetadataBuffers(dest, buf);
      } else if (name === JOB_MEDIA_DB_FILE) {
        finalBuf = mergeJobMediaBuffers(dest, buf);
      } else if (name === "deleted_videos.json" && fs.existsSync(dest)) {
        try {
          const loc = JSON.parse(fs.readFileSync(dest, "utf-8"));
          const rem = JSON.parse(buf.toString("utf-8"));
          if (Array.isArray(loc) && Array.isArray(rem)) {
            finalBuf = Buffer.from(
              JSON.stringify(Array.from(new Set([...loc, ...rem])), null, 2),
              "utf-8",
            );
          }
        } catch {}
      }
      const tmp = `${dest}.sync_tmp_${Date.now()}`;
      await fsp.writeFile(tmp, finalBuf);
      await fsp.rename(tmp, dest);
      downloaded.push(name);
    }

    // 5. Reopen SQLite cleanly so subsequent queries work immediately
    if (staged.has("products.db")) {
      getDb();
    }

    _lastPullAt = new Date().toISOString();
    console.log(
      `☁️  [DbSync] Pulled from s3://${_s3Bucket}/${S3_SYNC_PREFIX} (${reason}, from ${manifest.machine}): ${downloaded.join(", ")}`,
    );
    return { success: true, downloaded, manifest };
  } catch (err: any) {
    _lastError = err?.message || String(err);
    console.error(`❌ [DbSync] Pull failed: ${_lastError}`);
    try {
      getDb();
    } catch {}
    return { success: false, downloaded, error: _lastError || "Pull failed" };
  } finally {
    _inProgress = false;
    setTimeout(() => {
      _suppressAutoPush = false;
    }, 1000);
  }
}

/**
 * Debounced background push (8s) called automatically after local writes.
 */
export function scheduleDbPush(source: string = "auto"): void {
  if (!isSyncEnabled() || _suppressAutoPush) return;
  if (_debounceTimer) clearTimeout(_debounceTimer);
  _debounceTimer = setTimeout(() => {
    _debounceTimer = null;
    if (!_inProgress && !_suppressAutoPush) {
      void pushDbToS3(`auto:${source}`);
    }
  }, 8000);
}

export async function getDbSyncStatus(
  refreshRemote: boolean = false,
): Promise<DbSyncStatus> {
  const remoteManifest = refreshRemote
    ? await fetchRemoteManifest()
    : _cachedRemoteManifest;
  const localNewestMs = getLocalNewestMs();
  const remoteIsNewer = Boolean(
    remoteManifest &&
    remoteManifest.machine !== os.hostname() &&
    remoteManifest.updatedAtMs > localNewestMs + 5000,
  );
  return {
    enabled: isSyncEnabled(),
    bucket: _s3Bucket,
    prefix: S3_SYNC_PREFIX,
    machine: os.hostname(),
    inProgress: _inProgress,
    lastPushAt: _lastPushAt,
    lastPullAt: _lastPullAt,
    lastError: _lastError,
    localNewestMs,
    remoteManifest,
    remoteIsNewer,
  };
}

/**
 * Initialize S3 DB Sync, wire SQLite mutation hook, register Express routes,
 * and run non-blocking startup sync (pull if another machine pushed newer data, or initial push).
 */
export function registerDbSyncRoutes(
  app: any,
  opts: { s3Client: S3Client; s3Bucket: string },
) {
  _s3Client = opts.s3Client;
  _s3Bucket = opts.s3Bucket;

  // Auto-schedule push whenever products.db is mutated
  setOnDbMutation(() => scheduleDbPush("sqlite"));

  app.get("/api/db-sync/status", async (req: any, res: any) => {
    try {
      const refresh = req.query.refresh !== "0";
      const status = await getDbSyncStatus(refresh);
      res.json({ success: true, ...status });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Push / Pull DB also move the job images & videos (mediaSyncService). That can take minutes,
  // so it runs in the background after the DB step; progress: GET /api/media-sync/status.
  const mediaInBackground = (fn: () => Promise<unknown>) =>
    fn().catch((err: any) => console.warn(`⚠️  [MediaSync] ${err?.message || err}`));

  app.post("/api/db-sync/push", async (_req: any, res: any) => {
    const result = await pushDbToS3("manual");
    mediaInBackground(() => pushAllJobMedia("db-push"));
    const status = await getDbSyncStatus(false);
    res.status(result.success ? 200 : 500).json({ ...result, status, media: "pushing in background" });
  });

  app.post("/api/db-sync/pull", async (_req: any, res: any) => {
    const result = await pullDbFromS3("manual");
    mediaInBackground(() => pullAllJobMedia("db-pull"));
    const status = await getDbSyncStatus(false);
    res.status(result.success ? 200 : 500).json({ ...result, status, media: "pulling in background" });
  });

  // Non-blocking startup sync 2.5s after boot
  if (isSyncEnabled()) {
    setTimeout(async () => {
      try {
        const remote = await fetchRemoteManifest();
        const localNewest = getLocalNewestMs();
        if (!remote) {
          console.log(
            "☁️  [DbSync] Chưa có DB trên S3 — tự động đẩy bản hiện tại lên làm mốc đầu tiên...",
          );
          await pushDbToS3("startup-initial");
        } else if (
          remote.machine !== os.hostname() &&
          remote.updatedAtMs > localNewest + 5000
        ) {
          console.log(
            `☁️  [DbSync] Phát hiện bản DB mới hơn từ máy "${remote.machine}" (${remote.updatedAt}) → tự động kéo về...`,
          );
          await pullDbFromS3("startup-auto");
          mediaInBackground(() => pullAllJobMedia("startup-auto"));
        } else {
          console.log(
            `☁️  [DbSync] Sẵn sàng (S3 latest: ${remote.updatedAt} từ "${remote.machine}").`,
          );
        }
      } catch (err: any) {
        console.warn(`⚠️  [DbSync] Startup check skipped: ${err.message}`);
      }
    }, 2500);
  }
}
