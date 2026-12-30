/**
 * characterRefMap.ts — one place that decides WHICH image shows WHICH character.
 *
 * Used by the storyboard images (Gemini Web), the part videos (Gemini Web) and Google Flow, so a character
 * who was on screen in Scene 1, absent in Scene 2 and back in Scene 3 always gets their own picture, and no
 * image is sent without a reason:
 *   1. read the characters from `character_bible` (one per line or separated by " | ") + dialogue speakers;
 *   2. find who is really VISIBLE in each scene (visual text only: names inside spoken lines, "without X",
 *      "X is off-screen" or "X's house" do not count);
 *   3. for each visible character pick one source: previous scene → nearest earlier scene showing them →
 *      a matching original picture. Whoever has no source is reported, never dropped silently.
 *
 * Text rules only; when the AI image check ran, its result (`scenes/cast_index.json`) wins over the text.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { partVideoFile } from "./partVersions.js";

export interface BibleCharacter {
  name: string;
  aliases: string[];
  desc: string;
  /** crowds and groups ("Dân làng", "Đàn chuột…"): served after the individual characters */
  group: boolean;
}

export interface StoryCast {
  characters: BibleCharacter[];
  /** names visible in each scene (index 0 = Scene 1), speakers first, groups last */
  byScene: string[][];
  speakersByScene: string[][];
  /** true for a story with a character bible; false for product videos, where the original pictures are the subject */
  isStory: boolean;
}

const NON_CHARACTER_NAME =
  /^(species|shared|props?|settings?|background|location|environment|style|look for|palette|lighting|camera|recurring|all|every|two|three|no characters|tấm biển|biển hiệu|phố|chợ|bối cảnh|đạo cụ|phong cách|ánh sáng|không gian)(?![\p{L}])/iu;
const LIVING_WORDS =
  /(?<![\p{L}])(person|people|man|men|woman|women|boy|girl|male|female|actor|actress|child|children|kids?|\d+ ?-?year-?old|\d+ ?yo|mouse|mice|rat|cat|kitten|dog|puppy|hen|rooster|chick|buffalo(?:es)?|elephant|lion|cow|ox|rabbit|pig(?:let)?|goldfish|bear|goat|bird|dragon|phoenix|fairy|creature|warrior|soldiers?|guards?|king|lord|monk|magistrate|wears?|wearing|dressed|turban|hair(?:ed)?|fur|beard|mustache|moustache|goatee|face[ds]?|nam|nữ|người|tuổi|áo|khăn|quần|râu|ria|tóc|mặt|lông|chó|mèo|chuột|gà|heo|lợn|trâu|bò|voi|dê|thỏ|gấu|ruồi|trai|gái|đàn ông|phụ nữ)(?![\p{L}])/iu;
const GROUP_NAME = /^(dân|đàn|các|những|nhóm|đám|lính|villagers?|guards?|crowd|neighbou?rhood|mâm)(?![\p{L}])/iu;
const NARRATOR = /^(narrator|voice ?-?over|vo|off|người dẫn|dẫn chuyện|lời dẫn|lời bình|người kể|kể chuyện|thuyết minh)/iu;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const clean = (s: string) => String(s || "").normalize("NFC").replace(/[*_`]+/g, "").replace(/\s+/g, " ").trim();
const same = (a: string, b: string) => clean(a).toLowerCase() === clean(b).toLowerCase();

/** `Name: description` entries of a character bible, one per line or separated by " | ". Places and props are left out. */
export function parseCharacterBible(bible: unknown): BibleCharacter[] {
  const text =
    typeof bible === "string"
      ? bible
      : Array.isArray(bible)
        ? bible.map((x: any) => (typeof x === "string" ? x : `${x?.name || ""}: ${x?.description || x?.desc || ""}`)).join("\n")
        : bible && typeof bible === "object"
          ? Object.entries(bible as Record<string, unknown>).map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`).join("\n")
          : "";
  const out: BibleCharacter[] = [];
  for (const raw of text.split(/\r?\n|\s\|\s/)) {
    const m = clean(raw).replace(/^[\s\-•–#\d.)]+(?=\p{L})/u, "").match(/^([^:"“”]{2,60}?)\s*:\s*(.+)$/u);
    if (!m) continue;
    const paren = m[1].match(/\(([^)]+)\)/)?.[1]?.replace(/^the\s+/i, "").trim() || "";
    const name = m[1].replace(/\s*\([^)]*\)\s*/g, " ").trim();
    const desc = m[2].trim();
    if (name.length < 2 || name.split(" ").length > 7) continue;
    if (NON_CHARACTER_NAME.test(name) || !LIVING_WORDS.test(`${name} ${desc}`)) continue;
    if (out.some((c) => same(c.name, name))) continue;
    // "(village elder)" or "(chó chùa)" is a usable second name; "(vai phụ)", "(patient)", "(Character 1)" is not
    const aliases = paren.includes(" ") && !/^(vai|character|nhân vật|matches|nam|nữ)\b/iu.test(paren) && paren.length <= 30 ? [paren] : [];
    out.push({ name, aliases, desc, group: GROUP_NAME.test(name) });
  }
  return out;
}

/** What the camera sees: the scene text without the timeline / spoken lines and without quoted text (signs, speech). */
export function sceneVisualText(prompt: string): string {
  return String(prompt || "")
    .normalize("NFC")
    .split(/DUB_TIMELINE\s*:|THOẠI TIẾNG VIỆT\s*:|\bDIALOGUE\s*:/i)[0]
    .replace(/"[^"\n]*"|“[^”\n]*”/g, " ")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ");
}

export function dialogueSpeakers(dialogue: string): string[] {
  const out: string[] = [];
  for (const line of String(dialogue || "").normalize("NFC").split(/\r?\n/)) {
    const m = line.match(/^\s*[-•*]*\s*(\p{Lu}[^\n:"“”[\]]{0,45}?)\s*:/u);
    if (!m) continue;
    const off = /\((?:[^)]*)(off|ngoài khung|vọng|voice)/iu.test(m[1]);
    const name = clean(m[1].replace(/\([^)]*\)/g, " "));
    if (off || name.length < 2 || NARRATOR.test(name)) continue;
    if (!out.some((n) => same(n, name))) out.push(name);
  }
  return out;
}

/** One-word names ("Ba", "Quan", "Sam") must keep their capital; longer names match in any case. */
const nameRe = (name: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(clean(name)).replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`, name.trim().includes(" ") ? "giu" : "gu");

const BEFORE_ABSENT = /(?:\bwithout|\bno|\bexcept(?: for)?|\bnever show(?:s|ing)?|\bnot|không có|vắng)[\s-]*$/iu;
const AFTER_ABSENT =
  /^\s*(?:,\s*)?(?:(?:is|are|stays?|remains?)\s+)?(?:now\s+)?(?:absent|off-?screen|out of (?:frame|shot|view)|not (?:present|visible|shown|seen|here|in (?:the |this )?(?:frame|shot|scene))|has (?:just )?(?:left|gone)|không xuất hiện|vắng mặt)/iu;
const AFTER_PLACE = /^['’]s\s+(?:\p{L}+\s+){0,2}?(?:house|home|residence|mansion|shop|yard|courtyard|gate|room|garden|village|name|voice)\b/iu;

/** Names of `characters` visible in the scene text. Longer names are matched first ("Quan Huyện" before "Quan"). */
function namesInVisual(visual: string, characters: BibleCharacter[]): string[] {
  let text = visual;
  const found = new Set<string>();
  const entries = characters
    .flatMap((c) => [c.name, ...c.aliases].map((n) => ({ owner: c.name, n })))
    .sort((a, b) => b.n.length - a.n.length);
  for (const { owner, n } of entries) {
    text = text.replace(nameRe(n), (hit, offset: number, whole: string) => {
      const before = whole.slice(Math.max(0, offset - 24), offset);
      const after = whole.slice(offset + hit.length, offset + hit.length + 60);
      if (!BEFORE_ABSENT.test(before) && !AFTER_ABSENT.test(after) && !AFTER_PLACE.test(after)) found.add(owner);
      return " ".repeat(hit.length);
    });
  }
  return characters.filter((c) => found.has(c.name)).map((c) => c.name);
}

/** Who is on screen in every scene of the story. */
export function buildStoryCast(input: { prompts: string[]; dialogues?: string[]; bible?: unknown }): StoryCast {
  const prompts = input.prompts.map((p) => String(p || ""));
  const dialogues = prompts.map((_, i) => String(input.dialogues?.[i] || ""));
  const characters = parseCharacterBible(input.bible);
  const isStory = characters.length > 0;
  const canonical = (speaker: string): string => {
    const hit =
      characters.find((c) => same(c.name, speaker) || c.aliases.some((a) => same(a, speaker))) ||
      characters.find((c) => nameRe(speaker).test(c.name) || nameRe(c.name).test(speaker));
    return hit ? hit.name : speaker;
  };
  const speakersByScene = dialogues.map((d) => Array.from(new Set(dialogueSpeakers(d).map(canonical))));
  // Speakers the bible forgot are characters too
  for (const s of speakersByScene.flat()) {
    if (!characters.some((c) => same(c.name, s))) characters.push({ name: s, aliases: [], desc: "", group: GROUP_NAME.test(s) });
  }
  const byScene = prompts.map((p, i) => {
    const seen = namesInVisual(sceneVisualText(p), characters);
    const all = Array.from(new Set([...speakersByScene[i], ...seen]));
    const isGroup = (n: string) => Boolean(characters.find((c) => c.name === n)?.group);
    return [...all.filter((n) => !isGroup(n)), ...all.filter(isGroup)];
  });
  return { characters, byScene, speakersByScene, isStory };
}

// ── What the AI image check saw in each storyboard ───────────────────────────────────────────────

interface CastIndexEntry {
  mtimeMs: number;
  present: string[];
  absent: string[];
  /** character → panel (1–6) that shows them best */
  panels: Record<string, number>;
}

const castIndexPath = (scenesDir: string) => path.join(scenesDir, "cast_index.json");

function readCastIndex(scenesDir: string): Record<string, CastIndexEntry> {
  try {
    const j = JSON.parse(fs.readFileSync(castIndexPath(scenesDir), "utf8"));
    return j && typeof j === "object" ? j : {};
  } catch {
    return {};
  }
}

export function sceneImageFile(scenesDir: string, sceneNumber: number): string | null {
  for (const ext of ["png", "jpg"]) {
    const p = path.join(scenesDir, `scene_${sceneNumber}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/** Store what the reviewer saw; only valid while the image file is unchanged. */
export function saveSceneCast(imagePath: string, seen: { present: string[]; absent: string[]; panels?: Record<string, number> }): void {
  const dir = path.dirname(imagePath);
  try {
    const idx = readCastIndex(dir);
    idx[path.basename(imagePath)] = { mtimeMs: fs.statSync(imagePath).mtimeMs, present: seen.present, absent: seen.absent, panels: seen.panels || {} };
    fs.writeFileSync(castIndexPath(dir), JSON.stringify(idx, null, 2));
  } catch (e: any) {
    console.warn(`⚠️ [CastMap] Không ghi được cast_index.json: ${e.message}`);
  }
}

function checkedCast(scenesDir: string, sceneNumber: number): CastIndexEntry | null {
  const file = sceneImageFile(scenesDir, sceneNumber);
  if (!file) return null;
  const e = readCastIndex(scenesDir)[path.basename(file)];
  try {
    return e && Math.abs(fs.statSync(file).mtimeMs - e.mtimeMs) < 1 ? e : null;
  } catch {
    return null;
  }
}

/** Names the storyboard image of a scene shows: AI-checked when available, else from the scene text. */
export function castInStoryboard(cast: StoryCast, scenesDir: string, sceneNumber: number): string[] {
  const byText = cast.byScene[sceneNumber - 1] || [];
  const seen = checkedCast(scenesDir, sceneNumber);
  if (!seen) return byText;
  return Array.from(new Set([...seen.present, ...byText.filter((n) => !seen.absent.includes(n))]));
}

// ── Files: part videos, frames, storyboard panels ────────────────────────────────────────────────

export function ffmpegBin(): string {
  const installed = ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"].find((p) => fs.existsSync(p));
  if (installed) return installed;
  try {
    const bundled = createRequire(import.meta.url)("ffmpeg-static"); // the Windows machine has no system ffmpeg
    if (typeof bundled === "string" && fs.existsSync(bundled)) return bundled;
  } catch {}
  return "ffmpeg";
}

/** Clip length in seconds, read from `ffmpeg -i` so it also works where only the bundled ffmpeg exists. */
function clipSeconds(videoPath: string): number {
  const m = String(spawnSync(ffmpegBin(), ["-hide_banner", "-i", videoPath], { encoding: "utf8", timeout: 15000 }).stderr || "").match(
    /Duration:\s*(\d+):(\d+):([\d.]+)/,
  );
  const s = m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0;
  return s > 1 ? s : 8;
}

/** Temp pictures live next to the story's files: in Docker, Chrome on the host only sees that folder. */
function tempImage(dir: string, tag: string): string {
  return path.join(dir, `refmap_${tag}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`);
}

/** A frame of the video in use for a part ("end" = last moment, "mid" = middle, where faces are settled). */
export function partFrame(jobDir: string, partNumber: number, which: "end" | "mid", video = partVideoFile(jobDir, partNumber)): string | null {
  if (!video) return null;
  const len = clipSeconds(video);
  const out = tempImage(jobDir, `frame_part${partNumber}_${which}`);
  const grab = (args: string[]) => {
    try {
      execFileSync(ffmpegBin(), ["-y", ...args, "-frames:v", "1", "-q:v", "2", out], { stdio: "ignore", timeout: 20000 });
      return fs.existsSync(out) && fs.statSync(out).size > 1000;
    } catch {
      return false;
    }
  };
  const at = which === "end" ? Math.max(0, len - 0.5) : len / 2;
  return grab(["-ss", at.toFixed(2), "-i", video]) || grab(["-ss", "0.5", "-i", video]) ? out : null;
}

/**
 * One panel of a 2-column x 3-row storyboard sheet (1 = top left … 6 = bottom right), without the sheet's border lines.
 */
export function cropStoryboardPanel(sheetPath: string, panel: number): string | null {
  const p = Math.min(6, Math.max(1, Math.round(panel) || 1)) - 1;
  const col = p % 2;
  const row = Math.floor(p / 2);
  const inset = 0.045; // border + gutter of the sheet, as a share of one cell
  const vf =
    `crop=iw/2*${1 - 2 * inset}:ih/3*${1 - 2 * inset}:iw/2*${col + inset}:ih/3*${row + inset},scale=720:-2:flags=lanczos`;
  const out = tempImage(path.dirname(sheetPath), `panel${p + 1}`);
  try {
    execFileSync(ffmpegBin(), ["-y", "-i", sheetPath, "-vf", vf, "-frames:v", "1", "-q:v", "2", out], { stdio: "ignore", timeout: 15000 });
    return fs.existsSync(out) && fs.statSync(out).size > 3000 ? out : null;
  } catch {
    return null;
  }
}

/** Best panel for a set of characters (from the AI check), else the middle of the shot. */
export function bestPanelFor(scenesDir: string, sceneNumber: number, names: string[]): number {
  const seen = checkedCast(scenesDir, sceneNumber);
  for (const n of names) if (seen?.panels?.[n]) return seen.panels[n];
  return 3;
}

// ── Original pictures (uploaded by the user) ─────────────────────────────────────────────────────

export interface OriginalRef {
  path: string;
  type?: "character" | "setting" | "prop";
  label?: string;
  keywords?: string[];
  /** "photo" | "illustration" | "3d" — undefined when no AI could look at it */
  style?: string;
  /** a comic strip / collage / page with captions: never usable as a look reference for a story */
  comic?: boolean;
}

const GENERIC_KEYWORDS = new Set(
  (
    "animal,animals,pet,pets,fur,tail,whiskers,cute,rodent,nature,trees,tree,people,person,man,woman,villagers,activities,landscape,house,room,traditional,ancient,historic,vietnam,vietnamese,village,rural,rural life,path,green,interior,afternoon,morning,daylight,wood,wooden," +
    "động vật,động vật dễ thương,thú cưng,lông,đuôi,râu,dễ thương,gặm nhấm,thiên nhiên,cây,cây cối,cây xanh,người,người dân,hoạt động,phong cảnh,nhà,ngôi nhà,căn phòng,truyền thống,cổ,lịch sử,việt nam,làng,làng quê,nông thôn,đời sống nông thôn,con đường,màu xanh,nội thất,buổi chiều,gỗ"
  ).split(","),
);

/** Whole-word matches of an image's own keywords in a text; words that fit any village scene are ignored. */
export function keywordScore(ref: OriginalRef, text: string): number {
  const hay = String(text || "").normalize("NFC").toLowerCase();
  let score = 0;
  for (const kw of new Set((ref.keywords || []).map((k) => clean(k).toLowerCase()))) {
    if (kw.length < 3 || GENERIC_KEYWORDS.has(kw)) continue;
    if (new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(kw)}(?![\\p{L}\\p{N}])`, "u").test(hay)) score++;
  }
  return score;
}

/** Can this original be shown to the image model as a look reference for a story in this visual style? */
function usableForStory(ref: OriginalRef, visualStyle: string): boolean {
  if (ref.comic || !ref.type || !ref.style) return false; // unknown picture: the scene text describes the cast better than a guess
  return visualStyle === "real" ? ref.style === "photo" : true;
}

/** The original picture that shows one character, or null when none (or more than one character fits equally well). */
function originalForCharacter(name: string, cast: StoryCast, originals: OriginalRef[], visualStyle: string): OriginalRef | null {
  const text = (n: string) => {
    const c = cast.characters.find((x) => x.name === n);
    return `${n} ${c?.desc || ""}`;
  };
  let best: { ref: OriginalRef; score: number } | null = null;
  for (const ref of originals) {
    if (ref.type !== "character" || !usableForStory(ref, visualStyle)) continue;
    const score = keywordScore(ref, text(name));
    if (score > (best?.score || 0)) best = { ref, score };
  }
  return best && best.score >= 2 ? best.ref : null;
}

function originalForPlace(prompt: string, originals: OriginalRef[], visualStyle: string): OriginalRef | null {
  const visual = sceneVisualText(prompt);
  const scored = originals
    .filter((r) => r.type === "setting" && usableForStory(r, visualStyle))
    .map((ref) => ({ ref, score: keywordScore(ref, visual) }))
    .sort((a, b) => b.score - a.score);
  return scored[0]?.score >= 2 ? scored[0].ref : null;
}

// ── The plan ─────────────────────────────────────────────────────────────────────────────────────

export interface PlannedRef {
  path: string;
  kind: "prev_frame" | "storyboard" | "panel" | "scene" | "video" | "original" | "custom";
  /** story part (1-based) the picture comes from */
  part?: number;
  /** characters of THIS scene this picture is responsible for */
  covers: string[];
  /** story characters visible in the picture but not in this scene */
  others: string[];
  /** true when only the place / style is wanted from it */
  placeOnly?: boolean;
  /** the product itself (product videos) */
  subject?: boolean;
  /** first panel of this scene's own storyboard (Google Flow) */
  opening?: boolean;
  /** frame of this very shot: the clip goes on from here (repair of a part) */
  startHere?: boolean;
  label?: string;
}

export interface RefPlan {
  refs: PlannedRef[];
  /** characters visible in this scene */
  cast: string[];
  /** characters of this scene without any picture */
  uncovered: string[];
  /** those of `uncovered` who were in an earlier scene: their picture is really lost, not just "first appearance" */
  lost: string[];
  /** temp files made for this plan; delete after the upload */
  temp: string[];
}

export function cleanupPlan(plan: RefPlan | null | undefined): void {
  for (const f of plan?.temp || []) {
    try {
      fs.unlinkSync(f);
    } catch {}
  }
}

const minus = (a: string[], b: string[]) => a.filter((x) => !b.includes(x));

function setUncovered(plan: RefPlan, cast: StoryCast | undefined, sceneIndex: number): RefPlan {
  plan.uncovered = minus(plan.cast, plan.refs.flatMap((r) => r.covers));
  plan.lost = plan.uncovered.filter((n) => cast?.byScene.slice(0, sceneIndex).some((s) => s.includes(n)));
  return plan;
}

/** Earlier parts showing still-uncovered characters: most characters first, then where they speak, then the nearest. */
function pickEarlierParts(
  need: string[],
  sceneIndex: number,
  shows: (part: number) => string[],
  usable: (part: number) => boolean,
  cast: StoryCast,
  max: number,
): { part: number; covers: string[] }[] {
  const picked: { part: number; covers: string[] }[] = [];
  let left = [...need];
  while (left.length && picked.length < max) {
    let best: { part: number; covers: string[]; score: number } | null = null;
    for (let part = sceneIndex; part >= 1; part--) {
      if (picked.some((x) => x.part === part)) continue;
      const covers = left.filter((n) => shows(part).includes(n));
      if (!covers.length || !usable(part)) continue;
      const speaks = covers.filter((n) => (cast.speakersByScene[part - 1] || []).includes(n)).length;
      const score = covers.length * 100 + speaks * 10 - (sceneIndex - part) * 0.1;
      if (!best || score > best.score) best = { part, covers, score };
    }
    if (!best) break;
    picked.push({ part: best.part, covers: best.covers });
    left = minus(left, best.covers);
  }
  return picked;
}

export const MAX_STORYBOARD_REFS = 4;
export const MAX_VIDEO_REFS = 4;
export const MAX_FLOW_REFS = 3;

/** Pictures for drawing the storyboard of one scene. */
export function planStoryboardRefs(input: {
  sceneIndex: number;
  cast: StoryCast;
  prompt: string;
  scenesDir: string;
  jobDir?: string;
  originals: OriginalRef[];
  visualStyle: string;
  /** picture chosen by the user; the previous scene is the default and counts as automatic */
  customPath?: string | null;
  /** characters the AI check found missing or wrong: always give them their own picture */
  force?: string[];
  /** drop the previous scene picture (the AI check found its people leaking into this scene) */
  dropPrevious?: boolean;
  max?: number;
}): RefPlan {
  const { sceneIndex, cast, scenesDir, originals, visualStyle } = input;
  const max = input.max ?? MAX_STORYBOARD_REFS;
  const here = cast.byScene[sceneIndex] || [];
  const plan: RefPlan = { refs: [], cast: here, uncovered: [], lost: [], temp: [] };
  const used = (p: string) => plan.refs.some((r) => r.path === p);
  const shows = (part: number) => castInStoryboard(cast, scenesDir, part);

  // Product videos (no character bible): the product pictures ARE the subject, best match for this scene first
  if (!cast.isStory) {
    const visual = sceneVisualText(input.prompt);
    const ranked = originals.map((ref, i) => ({ ref, i, score: keywordScore(ref, visual) })).sort((a, b) => b.score - a.score || a.i - b.i);
    for (const { ref } of ranked.slice(0, sceneIndex === 0 ? max - 1 : 2)) {
      plan.refs.push({ path: ref.path, kind: "original", covers: [], others: [], subject: true, label: ref.label });
    }
  }

  // 1. Base picture: the one the user picked, else the nearest earlier scene
  const customPart = Number(input.customPath && path.basename(input.customPath).match(/^scene_(\d+)\./i)?.[1]) || 0;
  const explicit = Boolean(input.customPath && fs.existsSync(input.customPath) && customPart !== sceneIndex);
  let base: PlannedRef | null = null;
  if (explicit) {
    const seen = customPart ? shows(customPart) : [];
    base = { path: input.customPath!, kind: customPart ? "scene" : "custom", part: customPart || undefined, covers: here.filter((n) => seen.includes(n)), others: minus(seen, here) };
  } else if (!input.dropPrevious) {
    for (let part = sceneIndex; part >= 1; part--) {
      const file = sceneImageFile(scenesDir, part);
      if (!file) continue;
      const seen = shows(part);
      const covers = here.filter((n) => seen.includes(n));
      base = { path: file, kind: "scene", part, covers, others: minus(seen, here), placeOnly: here.length > 0 && covers.length === 0 };
      break;
    }
  }
  if (base && (explicit || !base.placeOnly)) plan.refs.push(base);

  // 2. Everyone the base picture does not show: their own earlier scene (storyboard, else a frame of the video)
  let need = minus(here, plan.refs.flatMap((r) => r.covers));
  for (const n of input.force || []) if (here.includes(n) && !need.includes(n)) need.push(n);
  const jobDir = input.jobDir || path.dirname(scenesDir);
  const room = () => Math.max(0, max - plan.refs.length);
  const found = pickEarlierParts(
    need,
    sceneIndex,
    shows,
    (part) => {
      const f = sceneImageFile(scenesDir, part);
      return f ? !used(f) : Boolean(partVideoFile(jobDir, part));
    },
    cast,
    Math.min(room(), 3),
  );
  for (const f of found) {
    let file = sceneImageFile(scenesDir, f.part);
    let kind: PlannedRef["kind"] = "scene";
    if (!file) {
      file = partFrame(jobDir, f.part, "mid");
      kind = "video";
      if (file) plan.temp.push(file);
    }
    if (!file || used(file)) continue;
    plan.refs.push({ path: file, kind, part: f.part, covers: f.covers, others: minus(shows(f.part), here) });
    need = minus(need, f.covers);
  }

  // 3. First appearance: an original picture of that very character
  for (const n of [...need]) {
    if (!room()) break;
    const o = originalForCharacter(n, cast, originals, visualStyle);
    if (!o) continue;
    const already = plan.refs.find((r) => r.path === o.path);
    if (already) already.covers.push(n);
    else plan.refs.push({ path: o.path, kind: "original", covers: [n], others: [], label: o.label });
    need = minus(need, [n]);
  }
  // Nobody matched by name, but the user did upload a character picture: show it once, as a cast picture
  if (cast.isStory && need.length && room() && !plan.refs.some((r) => r.kind === "original")) {
    const o = originals.find((r) => r.type === "character" && usableForStory(r, visualStyle));
    if (o) plan.refs.push({ path: o.path, kind: "original", covers: [], others: [], label: o.label });
  }

  // 4. Room left: one matching place picture, or the previous scene for its art style
  if (cast.isStory && room()) {
    const place = originalForPlace(input.prompt, originals, visualStyle);
    if (place && !used(place.path)) plan.refs.push({ path: place.path, kind: "original", covers: [], others: [], placeOnly: true, label: place.label });
  }
  if (base?.placeOnly && !explicit && room() && !used(base.path)) plan.refs.push(base);

  return setUncovered(plan, cast, sceneIndex);
}

/** Originals already looked at by the storyboard step (`scenes/orig_refs_index.json`). */
export function readOriginalIndex(scenesDir: string): OriginalRef[] {
  try {
    const idx = JSON.parse(fs.readFileSync(path.join(scenesDir, "orig_refs_index.json"), "utf8")) as Record<string, any>;
    return Object.values(idx)
      .map((e) => ({ path: path.join(scenesDir, String(e.file)), type: e.type, label: e.label, keywords: e.keywords, style: e.style, comic: e.comic }))
      .filter((r) => fs.existsSync(r.path));
  } catch {
    return [];
  }
}

export interface VideoRefInput {
  sceneIndex: number;
  prompt: string;
  /** folder of the part videos; storyboards are in `<jobDir>/scenes` */
  jobDir: string;
  /** storyboard sheet of this scene, or null */
  storyboard: string | null;
  cast?: StoryCast;
  visualStyle: string;
  /** the scene text says it goes on from the previous shot */
  continuation: boolean;
  /** UI "Frame step trước": true / false / "part_N" / "all_prev" */
  includePrevFrame?: boolean | string;
  prevFrameParts?: number[];
  /** UI "Hình gốc tham chiếu": all / current_only / prev_videos / prev_video_N / prev_scenes / none */
  refMode: string;
  /** product pictures on disk (used when the story has no character bible) */
  productImages: string[];
  /** clips of this very run (batch render); without it, the version in use for each part */
  partVideos?: Map<number, string>;
  /** no frames of people from other parts (after a "real people" refusal) */
  noAnchors?: boolean;
  /** Google Flow takes single pictures only (max 3), never a 2x3 sheet */
  flow?: boolean;
  /** repair of a part: last good frame, the new clip starts exactly there */
  startFrame?: string;
}

/**
 * Pictures for one part video, in upload order.
 * Gemini Web: frame of the previous clip → storyboard sheet of this scene → one frame per character those do not show.
 * Google Flow: one panel of this scene's storyboard → frames of earlier clips that show its characters.
 */
export function planVideoRefs(input: VideoRefInput): RefPlan {
  const { sceneIndex, jobDir, cast, storyboard, refMode, flow } = input;
  const scenesDir = path.join(jobDir, "scenes");
  const max = flow ? MAX_FLOW_REFS : MAX_VIDEO_REFS;
  const here = cast?.byScene[sceneIndex] || [];
  const shows = (part: number) => cast?.byScene[part - 1] || [];
  const plan: RefPlan = { refs: [], cast: here, uncovered: [], lost: [], temp: [] };
  const room = () => Math.max(0, max - plan.refs.length);
  const make = (part: number, file: string | null, kind: PlannedRef["kind"], covers = here.filter((n) => shows(part).includes(n))): PlannedRef | null => {
    if (!file) return null;
    if (kind !== "scene") plan.temp.push(file);
    return { path: file, kind, part, covers, others: minus(shows(part), here) };
  };
  const videoOf = (p: number) => (input.partVideos ? input.partVideos.get(p) || null : partVideoFile(jobDir, p));
  const hasVideo = (p: number) => Boolean(videoOf(p));
  const frameOf = (p: number, which: "end" | "mid") => partFrame(jobDir, p, which, videoOf(p));
  const sharesCast = (p: number) => here.length === 0 || shows(p).some((n) => here.includes(n));
  const earlier = Array.from({ length: sceneIndex }, (_, i) => sceneIndex - i); // nearest first

  // Repair of a part: the last good frame shows place, people and light; a late storyboard panel helps with whoever
  // comes in later. The whole sheet would make the clip start the scene over.
  if (input.startFrame) {
    plan.refs.push({ path: input.startFrame, kind: "prev_frame", part: sceneIndex + 1, covers: here, others: [], startHere: true });
    const late = storyboard ? cropStoryboardPanel(storyboard, 5) : null;
    if (late) {
      plan.temp.push(late);
      plan.refs.push({ path: late, kind: "panel", part: sceneIndex + 1, covers: here, others: [] });
    }
    return setUncovered(plan, cast, sceneIndex);
  }

  // 1. Frames of earlier clips
  const opt = input.includePrevFrame;
  let prevParts: number[] = [];
  if (opt !== false && opt !== "no" && opt !== "false") {
    const picked = (input.prevFrameParts || []).filter((p) => Number.isFinite(p) && p >= 1);
    if (typeof opt === "string" && opt.startsWith("part_")) picked.push(Number(opt.slice(5)));
    if (picked.length) prevParts = Array.from(new Set(picked)).filter(hasVideo).slice(0, 2);
    else if (opt === "all_prev") prevParts = earlier.filter((p) => hasVideo(p) && sharesCast(p)).slice(0, 2);
    else {
      // Automatic: the nearest earlier clip — unless it shows none of this scene's characters. Its people would
      // walk into a scene they do not belong to, and this scene's own characters would still have no picture.
      const near = earlier.find(hasVideo);
      if (near && (input.continuation || sharesCast(near))) prevParts = [near];
      else if (near) console.log(`🧭 [CastMap] Part ${sceneIndex + 1}: bỏ frame Part ${near} vì không có nhân vật nào của cảnh này`);
    }
  }

  // 2. Characters those clips do not show: the earlier clip where they are best seen
  const need = here.filter((n) => !prevParts.some((p) => shows(p).includes(n)));
  // "Chỉ lấy cảnh hiện tại" / "Không lấy hình gốc" mean it: an older frame also brings its old props back
  // (Treo biển part 3: a frame of part 2 put the erased word on the sign again)
  const ownSceneOnly = refMode === "none" || (refMode === "current_only" && Boolean(storyboard));
  const anchorParts =
    cast && !input.noAnchors && !ownSceneOnly
      ? pickEarlierParts(need, sceneIndex, shows, (p) => !prevParts.includes(p) && hasVideo(p), cast, 2)
      : [];

  const prevRefs = () => prevParts.map((p) => make(p, frameOf(p, "end"), "prev_frame")).filter(Boolean) as PlannedRef[];
  const anchorRefs = (n: number) =>
    anchorParts.slice(0, n).map((a) => make(a.part, frameOf(a.part, "mid"), "video", a.covers)).filter(Boolean) as PlannedRef[];

  if (flow) {
    // "FIRST FRAME:" in the script means the scene picture is one full picture, not a 2x3 board: a crop would
    // leave only its top-left corner (mouse wedding 13: Flow got a piece of roof and invented the rest).
    const whole = Boolean(storyboard) && refMode !== "none" && /\bFIRST FRAME:/.test(input.prompt);
    const panel = storyboard && !whole && refMode !== "none" ? cropStoryboardPanel(storyboard, 1) : null;
    const own: PlannedRef[] = [];
    if (whole) own.push({ path: storyboard!, kind: "storyboard", part: sceneIndex + 1, covers: here, others: [] });
    if (panel) {
      plan.temp.push(panel);
      own.push({ path: panel, kind: "panel", part: sceneIndex + 1, covers: here, others: [], opening: true });
    }
    const prev = prevRefs();
    const rest = [...prev, ...anchorRefs(2)];
    const ordered = input.continuation && prev.length ? [prev[0], ...own, ...rest.slice(1)] : [...own, ...rest];
    // Too many for Flow's 3 slots: the pictures covering the most characters stay
    const extra = ordered.slice(1).sort((a, b) => b.covers.length - a.covers.length);
    plan.refs.push(...[...ordered.slice(0, 1), ...extra].slice(0, max));
  } else {
    plan.refs.push(...prevRefs());
    if (storyboard && refMode !== "none") plan.refs.push({ path: storyboard, kind: "storyboard", part: sceneIndex + 1, covers: here, others: [] });
    plan.refs.push(...anchorRefs(Math.min(2, room())));
  }

  // 3. No storyboard of this scene: whoever is still without a picture gets a panel of an earlier storyboard
  const uncovered = () => minus(here, plan.refs.flatMap((r) => r.covers));
  if (cast && uncovered().length && refMode !== "none") {
    const usable = (p: number) => Boolean(sceneImageFile(scenesDir, p));
    for (const f of pickEarlierParts(uncovered(), sceneIndex, (p) => castInStoryboard(cast, scenesDir, p), usable, cast, Math.min(2, room()))) {
      const crop = cropStoryboardPanel(sceneImageFile(scenesDir, f.part)!, bestPanelFor(scenesDir, f.part, f.covers));
      const ref = make(f.part, crop, "panel", f.covers);
      if (ref) plan.refs.push(ref);
    }
  }

  // 4. Extra pictures the user asked for in the UI, only from parts that share a character with this scene
  const usedPart = (p: number) => plan.refs.some((r) => r.part === p && (r.kind === "prev_frame" || r.kind === "video"));
  const explicitPart = Number(refMode.match(/^prev_video_(\d+)$/)?.[1]) || 0;
  if (explicitPart || refMode === "prev_videos") {
    for (const p of explicitPart ? [explicitPart] : earlier.filter(sharesCast)) {
      if (!room()) break;
      if (usedPart(p) || !hasVideo(p)) continue;
      const ref = make(p, frameOf(p, "end"), "video");
      if (ref) plan.refs.push(ref);
    }
  } else if (refMode === "prev_scenes") {
    for (const p of earlier.filter(sharesCast)) {
      if (!room()) break;
      const sheet = sceneImageFile(scenesDir, p);
      const ref = sheet && make(p, cropStoryboardPanel(sheet, bestPanelFor(scenesDir, p, here)), "panel");
      if (ref) plan.refs.push(ref);
    }
  }

  // 5. Original pictures, last: a character nothing else shows, or the product itself
  if (refMode === "all" || (refMode === "current_only" && !storyboard)) {
    const indexed = readOriginalIndex(scenesDir);
    if (cast?.isStory) {
      const shown = plan.refs.filter((r) => r.kind !== "storyboard").flatMap((r) => r.covers);
      for (const n of minus(here, shown)) {
        if (!room()) break;
        const o = originalForCharacter(n, cast, indexed, input.visualStyle);
        const already = o && plan.refs.find((r) => r.path === o.path);
        if (already) already.covers.push(n);
        else if (o) plan.refs.push({ path: o.path, kind: "original", covers: [n], others: [], label: o.label });
      }
    } else {
      const visual = sceneVisualText(input.prompt);
      const ranked: OriginalRef[] = indexed.length
        ? indexed.map((ref) => ({ ref, s: keywordScore(ref, visual) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.ref)
        : storyboard
          ? [] // the storyboard was drawn from the product pictures already
          : input.productImages.map((p) => ({ path: p }));
      const n = refMode === "current_only" || storyboard ? 1 : 3;
      for (const o of ranked.slice(0, Math.min(n, room()))) plan.refs.push({ path: o.path, kind: "original", covers: [], others: [], subject: true, label: o.label });
    }
  }

  plan.refs = plan.refs.slice(0, max);
  return setUncovered(plan, cast, sceneIndex);
}

const list = (names: string[]) => names.join(", ");

/** The "Image k = who" block of a storyboard prompt. Images are numbered in upload order. */
export function describeStoryboardRefs(plan: RefPlan, cast: StoryCast): string {
  if (!plan.refs.length && !plan.cast.length) return "";
  const lines = plan.refs.map((r, i) => {
    const what =
      r.kind === "original"
        ? r.placeOnly
          ? `look of the place only (${r.label || "setting"}); it has no character of this scene`
          : r.covers.length
            ? `look of ${list(r.covers)}`
            : r.subject
              ? `the subject itself${r.label ? ` (${r.label})` : ""}: keep its exact shape, colours and details`
              : `picture supplied for this story${r.label ? ` (${r.label})` : ""}: characters of this scene who appear in it keep that look`
        : r.kind === "custom"
          ? `picture chosen by the director: keep its characters and style`
          : r.covers.length
            ? `Scene ${r.part}${r.kind === "video" ? " (video frame)" : " storyboard"}: ${list(r.covers)} — keep the same face, hair, outfit and size`
            : `Scene ${r.part} storyboard: art style, light and period only; copy none of its people`;
    return `- Image ${i + 1} = ${what}.`;
  });
  const others = Array.from(new Set(plan.refs.flatMap((r) => r.others)));
  const describe = (n: string) => {
    const d = cast.characters.find((c) => c.name === n)?.desc || "";
    return d ? `${n} (${d.length > 170 ? d.slice(0, 170).replace(/\s+\S*$/, "") : d})` : n;
  };
  return [
    plan.refs.length ? `ATTACHED IMAGES — use each one only for what is written here:\n${lines.join("\n")}` : "",
    plan.cast.length ? `CHARACTERS IN THIS SCENE: ${list(plan.cast)}. All of them must be visible.` : "",
    others.length ? `NOT IN THIS SCENE (seen in the attached images, do not draw): ${list(others)}.` : "",
    plan.uncovered.length ? `No picture attached for: ${plan.uncovered.map(describe).join("; ")}. Draw from this description.` : "",
    plan.refs.length ? "Take camera angle, poses, action and props from the Scene Prompt, not from the attached images." : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export interface RefReport {
  images: string[];
  cast: string[];
  uncovered: string[];
  lost: string[];
}

/** Short Vietnamese report for the terminal and the UI. */
export function reportPlan(plan: RefPlan): RefReport {
  return {
    images: plan.refs.map((r, i) => {
      const from = r.kind === "original" ? `ảnh gốc${r.label ? ` "${r.label}"` : ""}` : r.kind === "custom" ? "ảnh fen chọn" : r.startHere ? "frame ngay trước đoạn lỗi" : r.kind === "prev_frame" ? `cuối video Part ${r.part}` : r.kind === "video" ? `video Part ${r.part}` : r.kind === "storyboard" ? "storyboard cảnh này" : r.kind === "panel" ? `1 ô storyboard Part ${r.part}` : `storyboard Part ${r.part}`;
      return `#${i + 1} ${from}${r.covers.length ? ` → ${list(r.covers)}` : r.placeOnly ? " → chỉ lấy bối cảnh/phong cách" : ""}`;
    }),
    cast: plan.cast,
    uncovered: plan.uncovered,
    lost: plan.lost,
  };
}

/** Short English lines for the video prompt (it must stay near 250 words): what each picture is for, and who must not appear. */
export function describeVideoRefs(refs: PlannedRef[], continuation: boolean): string[] {
  const at = (r: PlannedRef) => `Image ${refs.indexOf(r) + 1}`;
  const board = refs.find((r) => r.kind === "storyboard");
  const lines: string[] = [];
  const opening = refs.find((r) => r.opening);
  if (opening) lines.push(`${at(opening)} = staging of this shot.`);
  const people = refs.filter((r) => !r.opening && r.covers.length && (r.kind === "video" || r.kind === "panel" || r.kind === "original"));
  if (people.length) lines.push(`Character refs: ${people.map((r) => `${at(r)} = ${list(r.covers)}`).join("; ")} (keep same face, outfit, size; ignore their place and pose).`);
  const subjects = refs.filter((r) => r.subject);
  if (subjects.length) lines.push(`${subjects.map(at).join(", ")} = the subject itself, keep its exact shape and colours.`);
  const prev = refs.filter((r) => r.kind === "prev_frame");
  if (prev.length) {
    const last = prev[prev.length - 1];
    // Veo copies the previous frame (old sign text, old props, old angle) when told to start from it,
    // so only a scene that really continues the previous shot may do that.
    lines.push(
      last.startHere
        ? `Continue this same shot: the first frame is exactly ${at(last)}; keep its people, props, place and light, no cut.`
        : continuation
        ? `Continuity: start seamlessly from ${at(last)} (end of the previous clip); keep its props and characters intact without popping or multiplying.`
        : `${prev.map(at).join(", ")} (earlier clip${last.covers.length ? `, shows ${list(Array.from(new Set(prev.flatMap((r) => r.covers))))}` : ""}): faces, outfits and place look only. Camera, staging, props and written text come from ${board ? `${at(board)} and ` : ""}the Scene Prompt.`,
    );
  }
  const others = Array.from(new Set(refs.flatMap((r) => r.others)));
  if (others.length) lines.push(`Not in this scene, never show: ${list(others)}.`);
  return lines;
}
