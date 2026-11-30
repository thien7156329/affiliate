/**
 * Video project data (not in git) between machines, through S3 "du-lieu-video/".
 *
 *   bun run videos:push <id> [<id>…]   upload those videos' sources: src/videos/<id>, public/audio/<id>,
 *                                      briefs/<id>.md, .cache/studio-requests/<id>.json
 *   bun run videos:pull [<id>…]        download them to the same places (all videos in the catalogue by default);
 *                                      an existing different file is kept unless --force
 *
 * Only video data: never .env, data/ (database, tokens) or rendered MP4s. Needs the project .env S3 keys.
 */
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {dirname, join, relative, resolve, sep} from "node:path";
import {GetObjectCommand, PutObjectCommand, S3Client} from "@aws-sdk/client-s3";

const KIT = resolve(import.meta.dir, "..");
const PREFIX = "du-lieu-video/";
const ID = /^[a-z0-9-]+$/;

const env = (() => {
  const out: Record<string, string> = {};
  for (const f of [join(KIT, "..", ".env"), join(KIT, ".env")]) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
      if (m && !(m[1] in out)) out[m[1]] = m[2].trim();
    }
  }
  return (k: string) => process.env[k] || out[k] || "";
})();
const Bucket = env("S3_BUCKET_NAME");
if (!Bucket || !env("AWS_ACCESS_KEY_ID")) {
  console.error("Thiếu cấu hình S3 trong .env");
  process.exit(1);
}
const s3 = new S3Client({
  region: env("AWS_REGION") || "us-east-1",
  credentials: {accessKeyId: env("AWS_ACCESS_KEY_ID"), secretAccessKey: env("AWS_SECRET_ACCESS_KEY")},
});

type Entry = {path: string; sha1: string; bytes: number};
type Index = {videos: Record<string, {updatedAt: string; files: Entry[]}>};
const sha1 = (b: Uint8Array) => createHash("sha1").update(b).digest("hex");

const readIndex = async (): Promise<Index> => {
  try {
    const r = await s3.send(new GetObjectCommand({Bucket, Key: `${PREFIX}index.json`}));
    return JSON.parse(await r.Body!.transformToString("utf8"));
  } catch (e) {
    if ((e as Error).name === "NoSuchKey" || (e as Error).name === "AccessDenied") return {videos: {}};
    throw e;
  }
};

const walk = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, {withFileTypes: true}).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]))
    : [];

const filesOf = (id: string) =>
  [
    ...walk(join(KIT, "src", "videos", id)),
    ...walk(join(KIT, "public", "audio", id)),
    join(KIT, "briefs", `${id}.md`),
    join(KIT, ".cache", "studio-requests", `${id}.json`),
  ].filter((f) => existsSync(f) && statSync(f).isFile() && !f.endsWith(".bak"));

const [mode, ...rest] = process.argv.slice(2);
const force = rest.includes("--force");
const ids = rest.filter((a) => !a.startsWith("--"));
if (ids.some((i) => !ID.test(i))) {
  console.error("id video chỉ gồm chữ thường, số và dấu gạch");
  process.exit(1);
}

const index = await readIndex();
if (mode === "push") {
  if (!ids.length) {
    console.error("usage: bun run videos:push <id> [<id>…]");
    process.exit(1);
  }
  for (const id of ids) {
    const files = filesOf(id);
    if (!files.length) {
      console.warn(`! không có dữ liệu cho ${id}`);
      continue;
    }
    const entries: Entry[] = [];
    for (const f of files) {
      const body = readFileSync(f);
      const rel = relative(KIT, f).split(sep).join("/");
      await s3.send(new PutObjectCommand({Bucket, Key: `${PREFIX}${id}/${rel}`, Body: body}));
      entries.push({path: rel, sha1: sha1(body), bytes: body.length});
    }
    index.videos[id] = {updatedAt: new Date().toISOString(), files: entries};
    console.log(`+ ${id}: ${entries.length} file, ${(entries.reduce((s, e) => s + e.bytes, 0) / 1048576).toFixed(1)} MB`);
  }
  await s3.send(new PutObjectCommand({Bucket, Key: `${PREFIX}index.json`, Body: JSON.stringify(index, null, 2), ContentType: "application/json"}));
} else if (mode === "pull") {
  const want = ids.length ? ids : Object.keys(index.videos);
  let got = 0;
  let same = 0;
  let kept = 0;
  for (const id of want) {
    const v = index.videos[id];
    if (!v || !ID.test(id)) {
      console.warn(`! không có trên S3: ${id}`);
      continue;
    }
    for (const e of v.files) {
      const dest = resolve(KIT, e.path);
      if (!dest.startsWith(KIT + sep)) continue; // never write outside shorts-kit
      if (existsSync(dest)) {
        if (sha1(readFileSync(dest)) === e.sha1) {
          same++;
          continue;
        }
        if (!force) {
          kept++;
          continue;
        }
      }
      const r = await s3.send(new GetObjectCommand({Bucket, Key: `${PREFIX}${id}/${e.path}`}));
      mkdirSync(dirname(dest), {recursive: true});
      writeFileSync(dest, await r.Body!.transformToByteArray());
      got++;
    }
  }
  console.log(`Xong: tải ${got}, đã có ${same}, giữ bản khác trên máy ${kept}${kept ? " (thêm --force để ghi đè)" : ""}`);
} else {
  console.error("usage: bun scripts/videos-sync.ts push|pull [<id>…]");
  process.exit(1);
}
