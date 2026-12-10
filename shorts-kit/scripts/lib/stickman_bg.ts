/**
 * AI backdrops for the stickman styles: one empty-scene illustration per beat (≈ 2 narration lines, the same rhythm
 * the stage uses for its centre cards), written from the actual narration so the place follows the story.
 *
 * Image source, in order:
 *   1. Cloudflare Workers AI FLUX.1 schnell — when CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN are set (fast, ~1–3 s,
 *      free daily allowance), 4 in parallel;
 *   2. Gemini Web via the main server (/api/story-assets/image, ~15–20 s each, uses the Gemini image quota);
 *   3. nothing → src null → the stage keeps its preset gradient setting for that beat.
 * Files: public/img/stickman-bg/<id>/<n>-<hash>.(jpg|png), cached by prompt; list in src/videos/<id>/backdrops.json.
 */
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {tool} from "./proc";
import {loadIndex, propsConfigured, putProp, saveIndex} from "./props_s3";

const REPO = resolve(import.meta.dir, "../..");
const MAIN = () => `http://127.0.0.1:${process.env.MAIN_SERVER_PORT || process.env.PORT || "3400"}`;
/** Upper bound on drawn backdrops per video (long videos reuse images beyond this). */
export const STICKMAN_BG_MAX = Number(process.env.STICKMAN_BG_MAX || 40);

export const BACKDROP_STYLE =
  "2D cartoon background illustration, clean bold outlines, flat colors with soft shading, cinematic lighting, " +
  "eye-level straight-on camera like a theatre stage, a clear empty flat floor or ground filling the bottom third of the frame " +
  "with nothing standing on it, furniture and objects placed against the back wall or in the middle distance, " +
  "nothing in the foreground, empty scene with no people and no characters, no text, no letters, no watermark";

/** Cloudflare keys live in the project .env (one level up); shorts-kit's own env wins. */
const envKey = (k: string): string => {
  if (process.env[k]) return process.env[k] as string;
  for (const f of [join(REPO, ".env"), join(REPO, "..", ".env")]) {
    try {
      const m = readFileSync(f, "utf8").match(new RegExp(`^${k}\\s*=\\s*"?([^"\\n]+)"?`, "m"));
      if (m) return m[1].trim();
    } catch {
      /* no file */
    }
  }
  return "";
};

type Log = (s: string) => void;
type RunPrompt = (prompt: string, timeoutSec: number) => Promise<string | null>;
/** Vision check of one background: where the feet go, and whether it is usable (no people / text, an empty floor,
 *  shows what was asked). null = could not check (the picture is then used as is). */
export type BackdropInspect = (absFile: string, prompt: string, tone: string) => Promise<{floor: number | null; ok: boolean; issues: string[]} | null>;
/** Extra words for a redraw, per problem the check found. */
const FIX: Record<string, string> = {
  people: "absolutely no people, no faces, no human figures anywhere",
  text: "no text, no letters, no signs with writing, no watermark, no signature, no logo",
  no_floor: "a wide EMPTY flat ground across the whole bottom third, nothing at all in the foreground",
  off_prompt: "show exactly the place and objects described, nothing else",
  panels: "one single full-frame picture, no panels, no grid, no borders, no collage",
  furniture: "no bed, no mattress, no table, no meal tray; outdoors there is no indoor furniture at all",
};
/** How many times a new background may be drawn when the check rejects it. */
const MAX_DRAWS = 2;
export type BackdropPlanItem = {line: number; prompt: string | null; tags?: string[]; loc?: string};

const parseJson = (raw: string | null): any => {
  if (!raw) return null;
  const m = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").match(/[[{][\s\S]*[\]}]/);
  try {
    return m ? JSON.parse(m[0]) : null;
  } catch {
    return null;
  }
};

// ───────────── channel background library (reused across videos) ─────────────
const LIB_DIR = join(REPO, "public", "img", "bg-library");
const LIB_INDEX = join(LIB_DIR, "index.json");
/** Tag overlap (Jaccard) needed to reuse a library image instead of drawing a new one. */
const LIB_MATCH = Number(process.env.BG_LIBRARY_MATCH || 0.6);
type LibEntry = {id: string; file: string; prompt: string; tags: string[]; aspect: "9:16" | "16:9"; tone: string; uses: number; createdAt: string; v?: number; remote?: string; floor?: number; checked?: boolean; rejected?: boolean; issues?: string[]};
/** Bump when the drawing rules change so older images (e.g. no empty floor for the cast) are no longer reused. */
const LIB_VERSION = 2;

const normTags = (t: unknown[]): string[] =>
  [...new Set(t.map((x) => String(x).toLowerCase().trim().replace(/\s+/g, " ")).filter((x) => x && x.length < 40))].slice(0, 10);
const readLib = (): LibEntry[] => {
  try {
    return JSON.parse(readFileSync(LIB_INDEX, "utf8"));
  } catch {
    return [];
  }
};
const writeLib = (lib: LibEntry[]) => {
  mkdirSync(LIB_DIR, {recursive: true});
  writeFileSync(LIB_INDEX, `${JSON.stringify(lib, null, 1)}\n`);
};
const jaccard = (a: string[], b: string[]) => {
  const A = new Set(a);
  const inter = b.filter((x) => A.has(x)).length;
  return inter / Math.max(1, new Set([...a, ...b]).size);
};
/** Pictures with a bed in the room: not reused for a lying-in-bed beat (a second bed next to the stickman's own). */
const LYING = /\b(sleep|sleeping|asleep|sick|ill|fever|lying|lies|lie|dream|dreaming|nightmare|wakes?|waking|awake|bedridden)\b/i;
const HAS_BED = /\b(bed|beds|mattress|mosquito net|sleeping mat|hammock|four-poster)\b/i;
/** Best library image for these tags (same frame shape and tone), not yet used in this video. */
const findInLibrary = (tags: string[], aspect: "9:16" | "16:9", tone: string, usedHere: Set<string>, min = LIB_MATCH, noBed = false): LibEntry | null => {
  let best: LibEntry | null = null;
  let score = 0;
  let spare: LibEntry | null = null; // least-used image of the right shape, for the last-resort fallback
  for (const e of readLib()) {
    if ((e.v ?? 1) < LIB_VERSION || e.rejected || e.aspect !== aspect || e.tone !== tone || usedHere.has(e.file)) continue;
    if (noBed && HAS_BED.test(`${e.prompt} ${e.tags.join(" ")}`)) continue; // the lying stickman brings its own bed
    if (!spare || e.uses < spare.uses) spare = e;
    const sc = jaccard(tags, e.tags);
    if (sc > score) [best, score] = [e, sc];
  }
  if (min <= 0) return best ?? spare; // nothing could be drawn: any fitting library image beats an empty stage
  return score >= min ? best : null;
};
// ───────────── shared library on S3 ("đạo cụ tạo video") ─────────────
/** Pull background entries other machines put in the S3 catalogue into the local library index (files download lazily). */
const mergeRemoteLibrary = async (log?: Log) => {
  if (!propsConfigured()) return;
  try {
    const idx = await loadIndex();
    const lib = readLib();
    const have = new Set(lib.map((e) => e.file.split("/").pop()));
    let added = 0;
    for (const e of Object.values(idx.items)) {
      if (e.category !== "bg-library" || !e.aspect || !e.tags?.length) continue;
      const name = e.source.split("/").pop() as string;
      if (have.has(name)) continue;
      lib.push({id: e.sha1.slice(0, 12), file: `img/bg-library/${name}`, prompt: e.prompt ?? "", tags: e.tags, aspect: e.aspect, tone: e.tone ?? "default", uses: 0, createdAt: e.addedAt, v: LIB_VERSION, remote: e.url, ...(e.floor ? {floor: e.floor} : {})});
      have.add(name);
      added++;
    }
    if (added) {
      writeLib(lib);
      log?.(`[Backdrop] +${added} nền từ thư viện S3 (máy khác đã vẽ)`);
    }
  } catch (e) {
    log?.(`[Backdrop] không đọc được danh mục S3: ${(e as Error).message}`);
  }
};

/** A library hit whose file is not on this machine yet: download it from S3. */
const ensureLocal = async (hit: LibEntry): Promise<boolean> => {
  const abs = join(REPO, "public", hit.file);
  if (existsSync(abs)) return true;
  if (!hit.remote) return false;
  try {
    const r = await fetch(hit.remote);
    if (!r.ok) return false;
    mkdirSync(LIB_DIR, {recursive: true});
    writeFileSync(abs, Buffer.from(await r.arrayBuffer()));
    return true;
  } catch {
    return false;
  }
};

/**
 * Uploading AI-generated backgrounds (`bg-library`) to S3 is disabled by default
 * to keep S3 storage clean. Set UPLOAD_BG_LIBRARY_TO_S3=1 in .env to opt back in.
 */
let uploadQueue: Promise<unknown> = Promise.resolve();
const shareToS3 = (absFile: string, meta: {tags?: string[]; prompt?: string; aspect?: "9:16" | "16:9"; tone?: string; floor?: number}, log?: Log) => {
  if (process.env.UPLOAD_BG_LIBRARY_TO_S3 !== "1") return;
  if (!propsConfigured()) return;
  uploadQueue = uploadQueue
    .then(async () => {
      const idx = await loadIndex();
      await putProp(idx, absFile, "bg-library", meta);
      await saveIndex(idx); // new image or updated info (e.g. its measured floor)
    })
    .catch((e) => log?.(`[Backdrop] đẩy S3 lỗi: ${(e as Error).message}`));
};

export const libraryStats = () => {
  const lib = readLib();
  return {total: lib.length, landscape: lib.filter((e) => e.aspect === "16:9").length, portrait: lib.filter((e) => e.aspect === "9:16").length};
};

/** Beat starts: within each scene, every 2nd line (matches the stage's sentencesPerBeat = 2). */
export const beatStarts = (scenes: {id: string; lines: string[]}[], step = 2): {line: number; scene: string; text: string}[] => {
  const out: {line: number; scene: string; text: string}[] = [];
  let g = 0;
  for (const s of scenes) {
    s.lines.forEach((_, i) => {
      if (i % step === 0) out.push({line: g + i, scene: s.id, text: s.lines.slice(i, i + step).join(" ")});
    });
    g += s.lines.length;
  }
  return out;
};

export const planBackdrops = async (
  scenes: {id: string; lines: string[]}[],
  topic: string,
  run: RunPrompt,
  opts: {aspectRatio: "9:16" | "16:9"; toneHint?: string; log?: Log; recurringSets?: boolean; perLine?: boolean; hints?: string[]},
): Promise<BackdropPlanItem[]> => {
  // story mode: one picture per narration line, so the image shows what is being said right now
  const beats = beatStarts(scenes, opts.perLine ? 1 : 2);
  if (!beats.length) return [];
  const sys = `You are the background art director of a Vietnamese stickman explainer video (${opts.aspectRatio === "16:9" ? "16:9 landscape" : "9:16 portrait"}).
Stickman characters are drawn ON TOP of your backgrounds, so backgrounds are EMPTY places (no people).
For each beat below write ONE English prompt (20–45 words) that ILLUSTRATES WHAT THE BEAT SAYS — the exact moment, not just the location:
the place PLUS the thing being described in that line (e.g. "a dark human silhouette standing in the doorway", "two small earth graves with incense smoke", "a firefly glowing on an old man's fingertip" — shown as objects/marks/shadows since the stickmen are drawn separately), time of day, weather, lighting, mood.
STAGING (important): characters are drawn standing on the floor in the BOTTOM THIRD of the image, about 78% down from the top. So every place must be shown eye-level and straight-on, with an EMPTY walkable floor/ground across the bottom third (floor tiles, packed earth, a yard, a road) and all furniture/objects behind that, against the back wall or in the middle distance. Never put a table, bed, desk or bush in the foreground, never a top-down or close-up view. BEDS: when someone lies, sleeps, is sick in bed, has a dream or wakes up, the stickman brings its OWN bed (drawn on top of your picture) — so draw the bedroom WITHOUT any bed, mattress, sleeping mat or hammock (walls, window, lamp, wardrobe, altar are fine). Never show a bed anywhere in the picture.${opts.aspectRatio === "16:9" ? "" : " Tall vertical composition: main subject in the upper half, open floor in the lower half."}
${opts.toneHint ? `TONE: ${opts.toneHint}\n` : ""}${opts.recurringSets ? `RECURRING SETS: the story uses only a few fixed LOCATIONS (the family house, the back garden, the pond…). Give every beat a short "loc" key (e.g. "back_garden") and describe the SAME house/garden with the same words each time so it looks like one place. STORY ORDER: a place stays on screen for as long as the story stays there (a whole conversation, a whole night in one room) — do NOT change the picture for variety. Return "same" for every line that is only dialogue, a thought, a feeling, an explanation or a transition. Give a NEW prompt only when (a) the story moves to another place or time, or (b) the line makes something NEW and important visible that the picture must show (a figure at the door, graves, a letter, a lit candle…). A line that only talks ABOUT something elsewhere does not move the picture.\nTIME OF DAY FITS THE LINE: when the text says morning / sáng, noon, afternoon / chiều or night / đêm, the picture shows that light; never keep a night picture for a morning line.\nPLACE FITS THE ACTION: a line about housework (sweeping, washing, cooking, eating) must show the family house or its front yard, never a field, road or forest — give it that picture even if the next line moves elsewhere. A line about praying or bowing shows the shrine/altar/grave it happens at.\nGROUND: characters are drawn standing and walking across the lower third, left to right, so that whole strip is flat, dry, empty ground; water, paddies, ponds, ditches, gardens and furniture stay behind it. Never answer "same" for a housework line while the current picture is a road or field.\nLITERAL FIDELITY: draw only what the story text actually says — never invent a place, object, person or era that is not in it. Modern story (phone, Facetime, hospital, school, highway, lockdown) → modern settings; old village story → thatched/old houses. Never reuse a setting that contradicts the line (no graveyard for a phone call, no bedroom for a school yard).\n` : ""}If a beat clearly stays in the same place as the previous beat, return "same" instead of a prompt (saves images), but ${opts.recurringSets ? "keep the place for as long as the story stays there." : "change the place at least every 3 beats."}
Use at most ${STICKMAN_BG_MAX} distinct prompts in total.
For every new prompt also give "tags": 4–8 lowercase English keywords (place type, key objects, time of day, weather, mood),
e.g. ["village road","banyan tree","night","fog","eerie"] — they are used to reuse backgrounds from the channel library.
Return ONLY JSON: [{"line": <beat line number>, "prompt": "..." | "same", "tags": ["..."]${opts.recurringSets ? ', "loc": "altar_room"' : ""}}] — one item per beat, same order.`;
  const hintsNote = opts.hints?.length
    ? `\nSTORYBOARD (authoritative): every beat ends with a [place=…] note from the storyboard. Use that place key as "loc" (same key = same picture), draw exactly that place, time of day and the "show:" objects, and follow its "draw NO bed" / "draw no table" notes.\n`
    : "";
  const body = `${sys}${hintsNote}\n\nTOPIC: ${topic.slice(0, 400)}\n\nBEATS:\n${beats.map((b) => `${b.line}. [${b.scene}] ${b.text}${opts.hints?.[b.line] ? ` ${opts.hints[b.line]}` : ""}`).join("\n")}`;
  const parsed = parseJson(await run(body, Math.round(120 + beats.length * 3)));
  const arr: any[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.beats) ? parsed.beats : [];
  const byLine = new Map<number, string>();
  const tagsBy = new Map<number, string[]>();
  const locBy = new Map<number, string>();
  for (const it of arr) {
    if (!Number.isFinite(Number(it?.line)) || typeof it?.prompt !== "string") continue;
    byLine.set(Number(it.line), it.prompt.trim());
    if (Array.isArray(it.tags)) tagsBy.set(Number(it.line), normTags(it.tags));
    if (typeof it.loc === "string" && it.loc.trim()) locBy.set(Number(it.line), it.loc.trim().toLowerCase().slice(0, 40));
  }
  if (!byLine.size) {
    opts.log?.("[Backdrop] AI không trả về prompt nền → giữ nền mẫu");
    return [];
  }
  let distinct = 0;
  const seenLoc = new Set<string>();
  return beats.map((b) => {
    const p = byLine.get(b.line);
    const loc = locBy.get(b.line);
    // a location already drawn in this video → same picture (prompt null + loc)
    if (loc && seenLoc.has(loc)) return {line: b.line, prompt: null, loc};
    if (!p || /^same$/i.test(p) || distinct >= STICKMAN_BG_MAX) return {line: b.line, prompt: null, ...(loc ? {loc} : {})};
    if (loc) seenLoc.add(loc);
    distinct++;
    return {line: b.line, prompt: p.replace(/[.\s]+$/, ""), tags: tagsBy.get(b.line) ?? normTags(p.split(/[,.]/).slice(0, 6)), ...(loc ? {loc} : {})};
  });
};

const cloudflare = async (prompt: string, out: string): Promise<boolean> => {
  const acc = envKey("CLOUDFLARE_ACCOUNT_ID");
  const tok = envKey("CLOUDFLARE_API_TOKEN");
  if (!acc || !tok) return false;
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
    method: "POST",
    headers: {authorization: `Bearer ${tok}`, "content-type": "application/json"},
    body: JSON.stringify({prompt: prompt.slice(0, 2000), steps: Number(process.env.CF_FLUX_STEPS || 4)}),
  });
  const j = (await res.json().catch(() => null)) as any;
  const b64 = j?.result?.image;
  if (!res.ok || typeof b64 !== "string") throw new Error(`Cloudflare ${res.status}: ${JSON.stringify(j?.errors ?? j).slice(0, 200)}`);
  writeFileSync(out, Buffer.from(b64, "base64"));
  return true;
};

/**
 * Gemini stamps a small sparkle (✦) near the bottom-right corner of every picture, ~15.6 % of the short side in from
 * the right and bottom edges. Cover it with the patch of picture just to its left (same floor texture), in place.
 */
export const cleanGeminiMark = (absFile: string): boolean => {
  const probe = Bun.spawnSync([tool("ffprobe"), "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", absFile]);
  const [w, h] = probe.stdout.toString().trim().split("x").map(Number);
  if (!w || !h) return false;
  const s = Math.min(w, h);
  const r = Math.round(s * 0.037); // the sparkle is ~6.5 % of the short side across
  const x = Math.round(w - s * 0.156 - r);
  const y = Math.round(h - s * 0.156 - r);
  const tmp = absFile.replace(/(\.\w+)$/, ".clean$1");
  const isJpg = /\.jpe?g$/i.test(absFile);
  const res = Bun.spawnSync([
    tool("ffmpeg"), "-y", "-loglevel", "error", "-i", absFile,
    "-filter_complex", `[0]split[a][b];[b]crop=${2 * r}:${2 * r}:${x - 2 * r - 2}:${y}[p];[a][p]overlay=${x}:${y}[o];[o]split[o1][o2];[o2]crop=${2 * r + 8}:${2 * r + 8}:${x - 4}:${y - 4},gblur=sigma=1.0[s];[o1][s]overlay=${x - 4}:${y - 4}[f]`,
    "-map", "[f]",
    ...(isJpg ? ["-q:v", "4"] : ["-compression_level", "9"]),
    "-update", "1", "-frames:v", "1", tmp,
  ]);
  if (res.exitCode !== 0 || !existsSync(tmp)) return false;
  renameSync(tmp, absFile);
  return true;
};

const gemini = async (prompt: string, out: string, aspectRatio: "9:16" | "16:9"): Promise<void> => {
  const full =
    `Draw ONE single full-frame ${aspectRatio === "16:9" ? "wide 16:9 landscape" : "tall 9:16 portrait"} background illustration — ` +
    `no grid, no panels, no borders.\n${prompt}.\nStyle: ${BACKDROP_STYLE}.`;
  const res = await fetch(`${MAIN()}/api/story-assets/image`, {
    method: "POST",
    headers: {"content-type": "application/json"},
    body: JSON.stringify({prompt: full, refs: [], out, label: "none"}),
    timeout: false,
  } as RequestInit);
  const j = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || !j?.ok) throw new Error(j?.error || `HTTP ${res.status}`);
  cleanGeminiMark(out);
};

export const renderBackdrops = async (
  id: string,
  plan: BackdropPlanItem[],
  aspectRatio: "9:16" | "16:9",
  ui: {step: (s: string, progress?: number) => void; log: Log},
  from: number,
  to: number,
  /** Library bucket: images are only reused between videos of the same tone ("spirit" vs "default"). */
  tone = "default",
  /** Looks at a picture: its ground line (0..1 from the top, to stand the cast ON the ground) and whether it is usable. */
  inspect?: BackdropInspect,
): Promise<{line: number; src: string | null; floor?: number}[]> => {
  mkdirSync(LIB_DIR, {recursive: true});
  const todo = plan.map((p, i) => ({...p, i})).filter((p) => p.prompt);
  const useCf = Boolean(envKey("CLOUDFLARE_ACCOUNT_ID") && envKey("CLOUDFLARE_API_TOKEN"));
  let cfDown = !useCf;
  let geminiDown = false;
  let done = 0;
  let reused = 0;
  let drawn = 0;
  const files = new Map<number, string | null>();
  await mergeRemoteLibrary(ui.log);
  const usedHere = new Set<string>();

  /** Check a picture once and remember the verdict + floor in the library (and the S3 catalogue). */
  const verdict = async (file: string, prompt: string): Promise<boolean> => {
    if (!inspect) return true;
    const lib = readLib();
    const e = lib.find((x) => x.file === file);
    if (e?.checked) return !e.rejected;
    const r = await inspect(join(REPO, "public", file), prompt, tone).catch(() => null);
    if (!r) return true; // could not check: use it
    if (e) {
      e.checked = true;
      e.rejected = !r.ok;
      if (r.issues.length) e.issues = r.issues;
      if (r.floor !== null) e.floor = r.floor;
      writeLib(lib);
      if (r.floor !== null) shareToS3(join(REPO, "public", file), {floor: r.floor}, ui.log);
    }
    if (!r.ok) ui.log(`[Backdrop] loại nền ${file.split("/").pop()}: ${r.issues.join(", ") || "không đạt"}`);
    return r.ok;
  };

  const drawOne = async (p: (typeof todo)[number]) => {
    const tags = p.tags?.length ? p.tags : normTags((p.prompt as string).split(/[,.]/).slice(0, 6));
    const lying = LYING.test(`${p.prompt} ${tags.join(" ")}`);
    // 1) channel library: same kind of place already drawn for an earlier video → reuse it (if it passes the check)
    for (let k = 0; k < 3; k++) {
      const hit = findInLibrary(tags, aspectRatio, tone, usedHere, LIB_MATCH, lying);
      if (!hit) break;
      if (!(await ensureLocal(hit))) {
        usedHere.add(hit.file); // file missing here and not downloadable: skip it, try the next best
        continue;
      }
      if (!(await verdict(hit.file, hit.prompt || (p.prompt as string)))) continue; // now marked rejected → next best
      usedHere.add(hit.file);
      reused++;
      const lib = readLib();
      const e = lib.find((x) => x.id === hit.id);
      if (e) {
        e.uses++;
        writeLib(lib);
      }
      return files.set(p.line, hit.file);
    }
    // 2) draw a new one straight into the library; a rejected drawing is redrawn once with the problems spelled out
    let fixes: string[] = [];
    let saved: string | null = null;
    let lastBad: string | null = null;
    for (let attempt = 0; attempt < MAX_DRAWS && !saved; attempt++) {
      const ask = fixes.length ? `${p.prompt}, ${fixes.join(", ")}` : (p.prompt as string);
      const prompt = `${ask}, ${aspectRatio === "16:9" ? "" : "tall vertical composition, "}${BACKDROP_STYLE}`;
      const h = createHash("sha1").update(`${prompt}|${aspectRatio}`).digest("hex").slice(0, 12);
      const base = `img/bg-library/${aspectRatio === "16:9" ? "w" : "t"}-${h}`;
      let file: string | null = null;
      for (const ext of [".jpg", ".png"]) if (existsSync(join(REPO, "public", base + ext))) file = base + ext;
      if (!file && !cfDown) {
        try {
          if (await cloudflare(prompt, join(REPO, "public", `${base}.jpg`))) file = `${base}.jpg`;
        } catch (e) {
          ui.log(`[Backdrop] ${(e as Error).message}`);
          if (/40[13]|429|limit|quota|neurons/i.test((e as Error).message)) {
            cfDown = true;
            ui.log("[Backdrop] Cloudflare hết lượt / sai key → chuyển sang Gemini");
          }
        }
      }
      if (!file && !geminiDown) {
        try {
          await gemini(ask, join(REPO, "public", `${base}.jpg`), aspectRatio);
          file = `${base}.jpg`;
        } catch (e) {
          const msg = (e as Error).message;
          ui.log(`[Backdrop] Gemini: ${msg.slice(0, 200)}`);
          if (/QUOTA|không phản hồi|ECONNREFUSED|Unable to connect/i.test(msg)) geminiDown = true;
        }
      }
      if (!file) break; // nothing can draw right now
      const lib = readLib();
      if (!lib.some((x) => x.file === file)) {
        lib.push({id: h, file, prompt: ask, tags, aspect: aspectRatio, tone, uses: 0, createdAt: new Date().toISOString(), v: LIB_VERSION});
        writeLib(lib);
      }
      if (await verdict(file, ask)) {
        saved = file;
        drawn++;
        const lib2 = readLib();
        const e = lib2.find((x) => x.file === file);
        if (e) {
          e.uses++;
          writeLib(lib2);
          shareToS3(join(REPO, "public", file), {tags, prompt: ask, aspect: aspectRatio, tone, ...(e.floor !== undefined ? {floor: e.floor} : {})}, ui.log);
        }
      } else {
        lastBad = file;
        const issues = readLib().find((x) => x.file === file)?.issues ?? ["off_prompt"];
        fixes = [...new Set([...fixes, ...issues.map((x) => FIX[x]).filter(Boolean)])];
      }
    }
    if (saved) usedHere.add(saved);
    if (!saved) {
      // nothing usable was drawn: the closest good library image, else the last drawing (better than an empty stage)
      let fb: LibEntry | null = null;
      for (let k = 0; k < 4; k++) {
        const c = findInLibrary(tags, aspectRatio, tone, usedHere, Number(process.env.BG_FALLBACK_MIN ?? 0.15), lying);
        if (!c) break;
        if ((await ensureLocal(c)) && (await verdict(c.file, c.prompt || (p.prompt as string)))) {
          fb = c;
          break;
        }
        usedHere.add(c.file); // missing or rejected: next candidate
      }
      if (fb) {
        usedHere.add(fb.file);
        reused++;
        saved = fb.file;
        ui.log(`[Backdrop] Không vẽ được nền đạt → dùng nền gần nhất trong thư viện cho câu ${p.line + 1}`);
      } else if (lastBad) {
        saved = lastBad;
        ui.log(`[Backdrop] câu ${p.line + 1}: vẽ lại vẫn chưa đạt → tạm dùng bản cuối (không lưu để dùng lại)`);
      }
    }
    files.set(p.line, saved);
  };

  const queue = [...todo];
  const worker = async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      await drawOne(p);
      done++;
      ui.step(
        `Nền AI theo lời thoại ${done}/${todo.length} (${reused} lấy từ thư viện, ${drawn} vẽ mới bằng ${cfDown ? "Gemini" : "Cloudflare FLUX"})…`,
        Math.round(from + ((to - from) * done) / Math.max(1, todo.length)),
      );
    }
  };
  // Cloudflare takes parallel requests; Gemini (one Chrome session) is serialised by the main server anyway.
  await Promise.all(Array.from({length: cfDown ? 1 : 4}, worker));

  // "same" beats inherit the previous image; a returning location ("loc") gets that location's image.
  let last: string | null = null;
  const locSrc = new Map<string, string>();
  const out = plan.map((p) => {
    // a beat that could not be drawn or matched keeps the previous picture instead of jumping to an unrelated one
    const src = p.prompt ? (files.get(p.line) ?? last) : p.loc && locSrc.has(p.loc) ? (locSrc.get(p.loc) as string) : last;
    if (src) {
      last = src;
      if (p.loc && !locSrc.has(p.loc)) locSrc.set(p.loc, src);
    }
    return {line: p.line, src};
  });
  // the opening beats must not be an empty stage: take the first picture that exists
  const firstSrc = out.find((o) => o.src)?.src ?? null;
  if (firstSrc) for (const o of out) if (!o.src) o.src = firstSrc; else break;
  // ground line per used picture: measured once, then remembered in the library (+ S3 catalogue)
  const floors = new Map<string, number>();
  if (inspect) {
    const lib = readLib();
    const used = [...new Set(out.map((o) => o.src).filter(Boolean))] as string[];
    for (let i = 0; i < used.length; i += 3) {
      await Promise.all(
        used.slice(i, i + 3).map(async (src) => {
          const e = lib.find((x) => x.file === src);
          let fl = e?.floor;
          if (fl === undefined) {
            fl = (await inspect(join(REPO, "public", src), e?.prompt ?? "", tone).catch(() => null))?.floor ?? undefined;
            if (fl !== undefined && e) {
              e.floor = fl;
              shareToS3(join(REPO, "public", src), {floor: fl}, ui.log);
            }
          }
          if (fl !== undefined) floors.set(src, fl);
        }),
      );
    }
    writeLib(lib);
    ui.log(`[Backdrop] mặt đất đã canh cho ${floors.size}/${used.length} nền`);
  }
  for (const o of out as {line: number; src: string | null; floor?: number}[]) if (o.src && floors.has(o.src)) o.floor = floors.get(o.src);
  const st = libraryStats();
  ui.log(`[Backdrop] ${todo.length} nền: ${reused} lấy lại từ thư viện, ${drawn} vẽ mới. Thư viện kênh: ${st.total} nền (${st.landscape} ngang, ${st.portrait} dọc)`);
  return out;
};

export const writeBackdrops = (videoDir: string, items: {line: number; src: string | null}[]) =>
  writeFileSync(join(videoDir, "backdrops.json"), `${JSON.stringify(items, null, 2)}\n`);
