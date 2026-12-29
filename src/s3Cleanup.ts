/**
 * s3Cleanup.ts — When a video, product, character or picture is deleted or replaced in the app, its S3 file goes too.
 *
 * Safety:
 *  - only keys under the app's own media prefixes (videos/, images/); DB sync and job media are never touched here;
 *  - a key still named by any video, product or character is kept;
 *  - a replaced file waits REPLACED_WAIT_MS (a post to TikTok / Facebook may still be reading it), then the
 *    references are checked again. The waiting list is in data/s3_cleanup_queue.json, so a restart loses nothing.
 */
import fs from "fs";
import path from "path";
import { DeleteObjectCommand, type S3Client } from "@aws-sdk/client-s3";

const REPLACED_WAIT_MS = 30 * 60_000;
const SWEEP_MS = 5 * 60_000;

type Queue = Record<string, number>; // key → time it may be deleted
interface Deps {
  s3Client: S3Client;
  s3Bucket: string;
  s3Prefix: string;
  dataDir: string;
  /** Everything that can still name an S3 file: videos, products, characters. */
  loadRefs: () => Promise<unknown[]>;
}

let deps: Deps | null = null;
let sweeping: Promise<number> | null = null;

const queueFile = () => path.join(deps!.dataDir, "s3_cleanup_queue.json");
const readQueue = (): Queue => {
  try {
    return JSON.parse(fs.readFileSync(queueFile(), "utf-8")) || {};
  } catch {
    return {};
  }
};
const writeQueue = (q: Queue) => {
  const tmp = `${queueFile()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(q, null, 2));
  fs.renameSync(tmp, queueFile());
};

/** Every S3 key of our bucket named anywhere inside a value (s3_key fields and S3 links, signed or not). */
export function s3KeysIn(value: unknown, bucket = deps?.s3Bucket || ""): Set<string> {
  const keys = new Set<string>();
  const walk = (v: unknown, name = "") => {
    if (typeof v === "string") {
      if (name === "s3_key" && v) keys.add(v);
      for (const m of v.matchAll(/https?:\/\/[^\s"'\\<>()]+/g)) {
        try {
          const u = new URL(m[0]);
          if (bucket && u.hostname.startsWith(`${bucket}.s3.`) && u.hostname.endsWith("amazonaws.com")) keys.add(decodeURIComponent(u.pathname.slice(1)));
        } catch {
          /* not a link */
        }
      }
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, name));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(value);
  return keys;
}

const ownMedia = (key: string) =>
  !key.includes("..") && !key.endsWith("/") && [deps!.s3Prefix.replace(/\/?$/, "/"), "videos/", "images/"].some((p) => p !== "/" && key.startsWith(p));

/** Delete the queued files that are due and that nothing names any more. */
export function sweepS3(): Promise<number> {
  if (!deps?.s3Bucket) return Promise.resolve(0);
  if (sweeping) return sweeping;
  sweeping = (async () => {
    const due = Object.entries(readQueue()).filter(([, at]) => at <= Date.now()).map(([k]) => k);
    if (!due.length) return 0;
    const used = s3KeysIn(await deps!.loadRefs()); // throws → nothing is deleted this round
    let n = 0;
    for (const key of due) {
      if (!used.has(key)) {
        try {
          await deps!.s3Client.send(new DeleteObjectCommand({ Bucket: deps!.s3Bucket, Key: key }));
          n++;
          console.log(`🧹 [S3Cleanup] Deleted s3://${deps!.s3Bucket}/${key}`);
        } catch (err: any) {
          console.warn(`⚠️ [S3Cleanup] ${key}: ${err?.message || err} — will try again`);
          continue;
        }
      }
      const q = readQueue();
      delete q[key];
      writeQueue(q);
    }
    return n;
  })()
    .catch((err: any) => {
      console.warn(`⚠️ [S3Cleanup] ${err?.message || err}`);
      return 0;
    })
    .finally(() => {
      sweeping = null;
    });
  return sweeping;
}

const enqueue = (keys: Iterable<string>, waitMs: number) => {
  if (!deps?.s3Bucket) return;
  try {
    const list = [...keys].filter(ownMedia);
    if (!list.length) return;
    const q = readQueue();
    for (const k of list) q[k] = Date.now() + waitMs;
    writeQueue(q);
    if (!waitMs) void sweepS3();
  } catch (err: any) {
    console.warn(`⚠️ [S3Cleanup] ${err?.message || err}`);
  }
};

/** Call AFTER the record is gone from the DB. */
export const cleanupDeleted = (record: unknown): void => enqueue(s3KeysIn(record), 0);

/** Call AFTER the new version is saved, with a copy of the record from before. */
export const cleanupReplaced = (before: unknown, after: unknown): void => {
  const now = s3KeysIn(after);
  enqueue([...s3KeysIn(before)].filter((k) => !now.has(k)), REPLACED_WAIT_MS);
};

export function initS3Cleanup(d: Deps): void {
  deps = d;
  if (d.s3Bucket) setInterval(() => void sweepS3(), SWEEP_MS).unref();
}
