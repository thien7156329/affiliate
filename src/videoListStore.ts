/**
 * The one safe way to read and write a video list (data/metadata.json).
 *
 * 2026-12-28: a request read the file while another one was half-way through writing it. The parse error was
 * taken as "no videos", the folder scan made 25 new entries and saved them over the full list of 184.
 * So: a write is never visible half-done, and a file that cannot be read is an error, never an empty list.
 */
import { existsSync } from "fs";
import fs from "fs/promises";
import path from "path";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let seq = 0;
let writing: Promise<unknown> = Promise.resolve();

/** The list in `file`; [] only when the file does not exist. Throws when it exists but holds no valid list. */
export async function readVideoList<T = any>(file: string): Promise<T[]> {
  let last: any;
  for (let i = 0; i < 5; i++) {
    if (i) await sleep(150);
    try {
      const list = JSON.parse(await fs.readFile(file, "utf-8"));
      if (Array.isArray(list)) return list as T[];
      last = new Error("not a list");
    } catch (e: any) {
      if (e?.code === "ENOENT") return [];
      last = e;
    }
  }
  throw new Error(`Không đọc được ${path.basename(file)} (${last?.message || last}) — giữ nguyên file, không ghi đè.`);
}

/** Before a write that drops many videos at once, keep the old list in data/BK. */
async function backupIfShrinking(file: string, nextCount: number): Promise<void> {
  if (!existsSync(file)) return;
  let count: number;
  try {
    const old = JSON.parse(await fs.readFile(file, "utf-8"));
    count = Array.isArray(old) ? old.length : Infinity;
  } catch {
    count = Infinity;
  }
  if (count - nextCount < 10) return;
  const dir = path.join(path.dirname(file), "BK");
  await fs.mkdir(dir, { recursive: true });
  const copy = path.join(dir, `${path.basename(file, ".json")}-truoc-khi-giam-${Date.now()}.json`);
  await fs.copyFile(file, copy);
  console.warn(`⚠️ [VideoList] ${path.basename(file)}: ${count} → ${nextCount} video. Bản cũ giữ ở ${copy}`);
}

async function replaceFile(file: string, list: unknown[]): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await backupIfShrinking(file, list.length);
  const tmp = `${file}.tmp_${process.pid}_${++seq}`;
  try {
    await fs.writeFile(tmp, JSON.stringify(list, null, 2), "utf-8");
    for (let i = 0; ; i++) {
      try {
        await fs.rename(tmp, file);
        return;
      } catch (e: any) {
        // Windows refuses the rename while someone else has the file open
        if (i >= 9 || !["EPERM", "EACCES", "EBUSY"].includes(e?.code)) throw e;
        await sleep(100);
      }
    }
  } catch (e) {
    await fs.rm(tmp, { force: true }).catch(() => {});
    throw e;
  }
}

function inTurn<R>(job: () => Promise<R>): Promise<R> {
  const run = writing.then(job, job);
  writing = run.catch(() => {});
  return run;
}

/** Replace the list in `file`: the old or the new list is on disk at any moment, never a part of one. */
export function writeVideoList(file: string, list: unknown[]): Promise<void> {
  return inTurn(() => replaceFile(file, list));
}

/** Read, change and write as one step, so two jobs that finish together do not drop each other's video. */
export function updateVideoList(file: string, change: (list: any[]) => any[]): Promise<void> {
  return inTurn(async () => replaceFile(file, change(await readVideoList(file))));
}
