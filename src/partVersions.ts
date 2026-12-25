/**
 * Which render of a part is in use ("★ Video chính").
 *
 * `active_versions.json` had two kinds of keys: the UI wrote "3", while merge, S3 sync and the character frames
 * only read "part3" — so a version chosen in the UI was shown but not merged. Everything now goes through here:
 * both keys are read (the UI key is the newer one), only "partN" is written.
 */
import fs from "node:fs";
import path from "node:path";

export type VersionMap = Record<string, string>;

const mapFile = (jobDir: string) => path.join(jobDir, "active_versions.json");

export function readVersionMap(jobDir: string): VersionMap {
  try {
    const j = JSON.parse(fs.readFileSync(mapFile(jobDir), "utf8"));
    return j && typeof j === "object" ? j : {};
  } catch {
    return {};
  }
}

export function pinnedVersion(map: VersionMap, part: number | string): string | null {
  return map[String(part)] || map[`part${part}`] || null;
}

export function pinVersion(jobDir: string, part: number, filename: string): void {
  const map = readVersionMap(jobDir);
  delete map[String(part)];
  map[`part${part}`] = filename;
  fs.mkdirSync(jobDir, { recursive: true });
  fs.writeFileSync(mapFile(jobDir), JSON.stringify(map, null, 2), "utf8");
}

/** After a new render: a part pinned to an older file must move to the new one, or the old clip stays on screen and in the merge. */
export function adoptNewRender(jobDir: string, part: number, filename: string): void {
  const pinned = pinnedVersion(readVersionMap(jobDir), part);
  if (pinned && pinned !== filename) pinVersion(jobDir, part, filename);
}

const isPartRender = (file: string, part: number) =>
  file.endsWith(".mp4") && file.includes(`_part${part}_`) && !/_merged|_voiced|_longtieng|\.orig|\.bak/.test(file);

/** The video in use for a part: the pinned version, else the newest render. */
export function partVideoFile(jobDir: string, part: number): string | null {
  const pinned = pinnedVersion(readVersionMap(jobDir), part);
  if (pinned && fs.existsSync(path.join(jobDir, pinned))) return path.join(jobDir, pinned);
  try {
    const files = fs
      .readdirSync(jobDir)
      .filter((f) => isPartRender(f, part))
      .map((f) => path.join(jobDir, f))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    return files[0] || null;
  } catch {
    return null;
  }
}

/** The version the user is looking at (`video_url` of the request), else the one in use. */
export function requestedPartFile(jobDir: string, part: number, videoUrl?: unknown): string | null {
  let name = "";
  try {
    name = path.basename(decodeURIComponent(String(videoUrl || "").split("?")[0]));
  } catch {}
  if (name && isPartRender(name, part) && fs.existsSync(path.join(jobDir, name))) return path.join(jobDir, name);
  return partVideoFile(jobDir, part);
}
