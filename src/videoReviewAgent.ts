/**
 * Optional "AI tự kiểm tra" modes: videos (added 2026-12-12) and storyboard images (added 2026-12-25), both at
 * the user's request. The image check is at the end of this file.
 *
 * After a part is rendered, an AI looks at a contact sheet of frames from the video and compares it with
 * the scene prompt. If it finds a clear, visible error it writes a corrected prompt; the caller re-renders
 * with it, up to VIDEO_REVIEW_MAX_RETRIES times (default 2). Only runs when the user ticks the option.
 *
 * Reviewer: Claude through the local Claude Code CLI (Read tool only, on a copy of the contact sheet),
 * falling back to Gemini through AGY. If no reviewer works, the video is kept unreviewed.
 * It sees still frames only: it cannot judge the voice or exact lip-sync.
 */
import { keepSetting } from "./sharedSetting.js";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { callClaudeCode, isClaudeCodeEnabled } from "./claudeCodeClient.js";

export interface VideoReviewResult {
  passed: boolean;
  reviewer: string;
  issues: string[];
  revised_prompt?: string;
  skipped?: boolean;
  note?: string;
}

function ffmpegBin(): string {
  try {
    const p = createRequire(import.meta.url)("ffmpeg-static");
    if (typeof p === "string" && existsSync(p)) return p;
  } catch {}
  if (existsSync("/opt/homebrew/bin/ffmpeg")) return "/opt/homebrew/bin/ffmpeg";
  if (existsSync("/usr/local/bin/ffmpeg")) return "/usr/local/bin/ffmpeg";
  return "ffmpeg";
}

function ffprobeBin(): string {
  if (existsSync("/opt/homebrew/bin/ffprobe")) return "/opt/homebrew/bin/ffprobe";
  if (existsSync("/usr/local/bin/ffprobe")) return "/usr/local/bin/ffprobe";
  return "ffprobe";
}

function videoDuration(videoPath: string): number {
  try {
    const out = execFileSync(ffprobeBin(), ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", videoPath], { timeout: 15000 })
      .toString().trim();
    return Number(out) || 8;
  } catch {
    try {
      execFileSync(ffmpegBin(), ["-hide_banner", "-i", videoPath], { timeout: 15000, stdio: "pipe" });
    } catch (e: any) {
      const m = String(e?.stderr || "").match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
      if (m) {
        const d = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
        if (d > 0) return d;
      }
    }
    return 8;
  }
}

/** 8 frames (4 columns x 2 rows) spread over the whole clip, big enough to judge faces, outfits and direction. */
export function makeContactSheet(videoPath: string, outPath: string): string | null {
  const dur = videoDuration(videoPath);
  const fps = (8 / Math.max(1, dur)).toFixed(3);
  try {
    execFileSync(ffmpegBin(), ["-y", "-i", videoPath, "-vf", `fps=${fps},scale=360:640,tile=4x2`, "-frames:v", "1", "-update", "1", outPath], {
      stdio: "ignore",
      timeout: 30000,
    });
    return existsSync(outPath) ? outPath : null;
  } catch {
    return null;
  }
}

const REVIEW_SYSTEM = `You are a strict but fair video QA reviewer for AI-generated (Veo) story clips.
The first image is a contact sheet: 8 frames from one ~8 second clip, read left to right, top to bottom (frame 1 = start, frame 8 = end).
When there is a second image, it is the storyboard drawn for this scene. Use it for the PLACE and the PROPS only; other poses, framing or timing are fine.
Compare what is visible with the scene prompt and report only CLEAR, VISIBLE errors that a viewer would notice:
- a character from the prompt is missing, or an extra / wrong character appears
- wrong outfit colour or garment, wrong species, wrong age look (e.g. a middle-aged character rendered very old or very young)
- wrong size relation (e.g. a cat that must be ten times taller than the mice looks similar in size)
- characters walking or running BACKWARD, sliding, or moving opposite to the stated screen direction
- in a dialogue / presentation scene, a listener or bystander turned with their back to the speaker, or staring into empty space / at the camera
- wrong action versus the prompt, wrong setting, modern objects in an old setting
- versus the storyboard: the main building stands on the other side of the frame (mirrored place), is a different building, or a sign shows other words / a second sign appears
- visual defects: melted or extra limbs, morphing faces, characters merging, flicker, text, subtitles or watermarks
Mark each issue "major" or "minor". MAJOR = one of the errors listed above on a MAIN character (a named character of the prompt), a mirrored or different main building, wrong or extra sign, or a visual defect.
MINOR = camera move or framing not exactly as written, a background extra or musician missing, lighting, small props, background details.
Never report what still frames cannot show (voice, exact lip-sync). The clip passes when there is no major issue.
If there is a major issue, write "revised_prompt": the FULL scene prompt rewritten so Veo avoids those errors. Keep the same scene, story action, characters,
camera move and style; add short explicit corrections (e.g. "Movement: walks forward toward frame-right, never backward"; "Facing: everyone faces the speaker").
Keep the DUB_TIMELINE part, every quoted dialogue line and the "Setting:" sentence EXACTLY as given. Keep the visual part balanced (~140-190 words before DUB_TIMELINE).
Answer with one JSON object only:
{"passed": true|false, "issues": [{"severity": "major"|"minor", "text": "short Vietnamese description with the frame numbers"}], "revised_prompt": "full English prompt when there is a major issue, else empty"}`;

function parseReview(text: string): { passed: boolean; issues: string[]; revised_prompt: string } | null {
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  try {
    const j = JSON.parse(text.slice(s, e + 1));
    const raw: any[] = Array.isArray(j.issues) ? j.issues : [];
    const items = raw.map((x: any) =>
      typeof x === "string" ? { severity: "major", text: x } : { severity: String(x?.severity || "major").toLowerCase(), text: String(x?.text || "") }
    ).filter((x) => x.text);
    const major = items.filter((x) => x.severity !== "minor");
    // Only major issues (main characters, direction, facing, defects) fail a clip and trigger a re-render
    const passed = major.length === 0;
    const issues = [...major.map((x) => x.text), ...items.filter((x) => x.severity === "minor").map((x) => `(nhỏ) ${x.text}`)];
    return { passed, issues, revised_prompt: String(j.revised_prompt || "").trim() };
  } catch {
    return null;
  }
}

/** Keep the original DUB_TIMELINE if the reviewer changed or dropped it. */
export function keepTimeline(original: string, revised: string): string {
  const origTl = original.match(/DUB_TIMELINE\s*:[\s\S]*$/i)?.[0];
  if (!origTl) return revised;
  const body = revised.split(/DUB_TIMELINE\s*:/i)[0].trim();
  return `${body} ${origTl}`.trim();
}

export async function reviewRenderedVideo(params: {
  videoPath: string;
  prompt: string;
  dialogue?: string;
  partNum: number;
  workDir: string;
  /** characters who must be visible, with their bible description (characterRefMap.ts) */
  cast?: { name: string; desc: string }[];
  /** other characters of the story, who must not walk into this clip */
  notInScene?: string[];
  /** storyboard sheet of this scene: shows how the place and props must look */
  storyboard?: string | null;
}): Promise<VideoReviewResult> {
  const { videoPath, prompt, dialogue = "", partNum, workDir } = params;
  const sheet = makeContactSheet(videoPath, path.join(workDir, `.review_part${partNum}.jpg`));
  if (!sheet) {
    return { passed: true, skipped: true, reviewer: "none", issues: [], note: "Không trích được khung hình để kiểm tra" };
  }
  const storyboard = params.storyboard && existsSync(params.storyboard) ? params.storyboard : null;
  const words = prompt.split(/\s+/).filter(Boolean).length;
  const user = `SCENE PROMPT (Part ${partNum}):\n${prompt}\n\nDIALOGUE (Vietnamese, for context):\n${dialogue || "(none — silent scene)"}\n\n${
    params.cast?.length ? `CHARACTERS OF THIS SCENE:\n${params.cast.map((c) => `- ${c.name}${c.desc ? `: ${c.desc.slice(0, 260)}` : ""}`).join("\n")}\n\n` : ""
  }${params.notInScene?.length ? `STORY CHARACTERS NOT IN THIS SCENE: ${params.notInScene.join(", ")}\n\n` : ""}The contact sheet of the rendered clip is the first image file listed below.${storyboard ? " The second one is the storyboard of this scene." : ""}
The prompt has ${words} words. If you write revised_prompt, keep it under ${Math.max(words, 230)} words in total: replace or shorten sentences instead of adding new ones.`;

  const answer = await askReviewer(REVIEW_SYSTEM, user, storyboard ? [sheet, storyboard] : [sheet], parseReview);
  if (!answer.value) {
    return { passed: true, skipped: true, reviewer: "none", issues: [], note: `Không có AI nào kiểm tra được (${answer.errors.join(" | ")})` };
  }
  const parsed = answer.value;
  const revised = parsed.passed ? undefined : parsed.revised_prompt ? keepSetting(prompt, keepTimeline(prompt, parsed.revised_prompt)) : undefined;
  return { passed: parsed.passed, reviewer: answer.reviewer, issues: parsed.issues, revised_prompt: revised };
}

/** Show images to a reviewer AI (Claude through Claude Code, then Gemini through AGY) and parse its JSON answer. */
export async function askReviewer<T>(
  system: string,
  user: string,
  images: string[],
  parse: (text: string) => T | null,
): Promise<{ value: T | null; reviewer: string; errors: string[] }> {
  const attempts: Array<{ name: string; run: () => Promise<string> }> = [];
  if (isClaudeCodeEnabled()) {
    const model = process.env.VIDEO_REVIEW_MODEL || "claude-sonnet-5-5-medium";
    attempts.push({ name: `Claude (${model})`, run: () => callClaudeCode(system, user, model, true, { imagePaths: images }) });
  }
  attempts.push({
    name: "Gemini (AGY)",
    run: async () => {
      const { callAgy } = await import("./agyClient.js");
      const { getValidatorModel } = await import("./aiModelConfig.js");
      return callAgy(
        system,
        images.length
          ? `${user}\n\nUse the read_file tool to open ${images.length > 1 ? "these images, in this order" : "the image"}:\n${images.map((p, i) => `${i + 1}. ${p}`).join("\n")}`
          : user,
        true,
        getValidatorModel(),
        180000,
        Array.from(new Set(images.map((p) => path.dirname(p)))),
      );
    },
  });

  const errors: string[] = [];
  for (const a of attempts) {
    try {
      const value = parse(await a.run());
      if (!value) throw new Error("trả lời không đúng JSON");
      return { value, reviewer: a.name, errors };
    } catch (e: any) {
      errors.push(`${a.name}: ${String(e?.message || e).slice(0, 160)}`);
      console.warn(`⚠️ [AiReview] ${a.name} lỗi: ${e?.message || e}`);
    }
  }
  return { value: null, reviewer: "none", errors };
}

/** Move a rejected render (and its sidecar files: voiced copy, backups, frames) into <dir>/rejected/. */
export function moveRejectedRender(videoPath: string, extraPaths: Array<string | null | undefined> = []): void {
  const dir = path.dirname(videoPath);
  const rejectedDir = path.join(dir, "rejected");
  mkdirSync(rejectedDir, { recursive: true });
  const stem = path.basename(videoPath, path.extname(videoPath));
  const files = new Set<string>([videoPath, ...extraPaths.filter(Boolean) as string[]]);
  try {
    for (const f of readdirSync(dir)) if (f.startsWith(stem)) files.add(path.join(dir, f));
  } catch {}
  for (const f of files) {
    if (!existsSync(f)) continue;
    try { renameSync(f, path.join(rejectedDir, path.basename(f))); } catch {}
  }
}

// ── Storyboard images ────────────────────────────────────────────────────────────────────────────

export interface SceneImageReview {
  passed: boolean;
  skipped?: boolean;
  reviewer: string;
  /** Vietnamese, major issues first, minor ones prefixed with "(nhỏ)" */
  issues: string[];
  majorCount: number;
  /** characters of this scene that are missing or look like someone else */
  wrongCharacters: string[];
  /** the picture shows a story character who is not in this scene */
  hasExtraCharacter: boolean;
  present: string[];
  absent: string[];
  /** character → panel (1–6) that shows them best */
  panels: Record<string, number>;
  /** English correction for the next drawing */
  fixNote: string;
  note?: string;
}

const IMAGE_REVIEW_SYSTEM = `You check ONE storyboard sheet before it is used to render a video.
Image 1 is the new sheet: 6 panels, 2 columns x 3 rows (panel 1 top left, 2 top right … 6 bottom right), six moments of ONE continuous shot.
The other images, if any, are the reference pictures listed in the message; they show how characters must look.
Compare the sheet with the scene prompt, the character list and the reference pictures. Report only CLEAR, VISIBLE errors.
MAJOR:
- "missing": a character of this scene is in none of the panels
- "wrong_look": a character is clearly a different person or animal than in their reference picture or description (age, hair or beard, outfit garment or colour, species, size)
- "extra": a story character who is NOT in this scene appears, or a main character is drawn twice in one panel
- "style": cartoon / comic / 3D look when the prompt asks for live action, or the opposite
- "layout": not a clean 2x3 sheet; captions, speech bubbles or panel numbers on the picture (writing on a sign that the prompt asks for is fine)
- "prop": the main object of the scene or the written text on it is wrong or missing; modern objects in an old setting; wrong place
MINOR: pose, camera angle, light, background extras, small props. Unnamed extras named in the prompt (guards, villagers) are allowed.
Judge people by overall look, not by tiny face differences: small panels are rough drawings.
"fix_note": when there is a major error, at most 60 English words telling the artist exactly what to change (who must be visible, where, wearing what; who must not appear). Else empty.
Answer with one JSON object only:
{"characters":[{"name":"<name exactly as in the character list>","visible":true|false,"looks_right":true|false,"best_panel":1-6}],
"issues":[{"severity":"major"|"minor","kind":"missing|wrong_look|extra|style|layout|prop|other","character":"<name or empty>","text":"short Vietnamese description"}],
"fix_note":"..."}`;

export function parseSceneImageReview(text: string, cast: string[]): Omit<SceneImageReview, "reviewer"> | null {
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  let j: any;
  try {
    j = JSON.parse(text.slice(s, e + 1));
  } catch {
    return null;
  }
  if (!Array.isArray(j?.characters) && !Array.isArray(j?.issues)) return null;
  const norm = (x: unknown) => String(x || "").normalize("NFC").trim().toLowerCase();
  const known = (x: unknown) => cast.find((n) => norm(n) === norm(x));
  const present: string[] = [];
  const absent: string[] = [];
  const wrong = new Set<string>();
  const panels: Record<string, number> = {};
  for (const c of Array.isArray(j.characters) ? j.characters : []) {
    const name = known(c?.name);
    if (!name) continue;
    if (c.visible === false) absent.push(name);
    else {
      // a wrong-looking character must not become the reference picture of a later scene
      (c.looks_right === false ? absent : present).push(name);
      const p = Number(c.best_panel);
      if (p >= 1 && p <= 6 && c.looks_right !== false) panels[name] = p;
    }
    if (c.visible === false || c.looks_right === false) wrong.add(name);
  }
  const issues = (Array.isArray(j.issues) ? j.issues : [])
    .map((x: any) => ({ major: norm(x?.severity) !== "minor", kind: norm(x?.kind), name: known(x?.character), text: String(x?.text || "").trim() }))
    .filter((x: any) => x.text);
  for (const x of issues) if (x.major && x.name && (x.kind === "missing" || x.kind === "wrong_look")) wrong.add(x.name);
  const major = issues.filter((x: any) => x.major);
  for (const n of wrong) {
    if (!major.some((x: any) => x.name === n)) major.push({ major: true, kind: "missing", name: n, text: `${n}: ${absent.includes(n) ? "không thấy hoặc sai hình" : "sai hình"}` });
  }
  return {
    passed: major.length === 0,
    issues: [...major.map((x: any) => x.text), ...issues.filter((x: any) => !x.major).map((x: any) => `(nhỏ) ${x.text}`)],
    majorCount: major.length,
    wrongCharacters: [...wrong],
    hasExtraCharacter: major.some((x: any) => x.kind === "extra"),
    present,
    absent,
    panels,
    fixNote: String(j.fix_note || "").trim(),
  };
}

export async function reviewSceneImage(params: {
  imagePath: string;
  /** reference pictures sent to the drawing model, with who/what each one shows */
  refs: { path: string; label: string }[];
  prompt: string;
  sceneNumber: number;
  /** characters who must be visible, with their bible description */
  cast: { name: string; desc: string }[];
  /** other characters of the story, who must not be in this picture */
  notInScene: string[];
  visualStyle: string;
}): Promise<SceneImageReview> {
  const { imagePath, prompt, sceneNumber, cast, notInScene, visualStyle } = params;
  const refs = params.refs.filter((r) => existsSync(r.path));
  const look = visualStyle === "real" ? "live-action photo look" : visualStyle === "stickman" ? "2D stickman comic look" : "cinematic 3D look";
  const user = [
    `SCENE ${sceneNumber} PROMPT (visual part):\n${prompt.split(/DUB_TIMELINE\s*:/i)[0].trim()}`,
    `STYLE: ${look}`,
    `CHARACTERS OF THIS SCENE:\n${cast.map((c) => `- ${c.name}${c.desc ? `: ${c.desc.slice(0, 260)}` : ""}`).join("\n") || "(none named)"}`,
    notInScene.length ? `STORY CHARACTERS NOT IN THIS SCENE: ${notInScene.join(", ")}` : "",
    `IMAGES:\n1. the new storyboard sheet to check${refs.map((r, i) => `\n${i + 2}. ${r.label}`).join("")}`,
  ].filter(Boolean).join("\n\n");
  const names = cast.map((c) => c.name);
  const answer = await askReviewer(IMAGE_REVIEW_SYSTEM, user, [imagePath, ...refs.map((r) => r.path)], (t) => parseSceneImageReview(t, names));
  if (!answer.value) {
    return {
      passed: true, skipped: true, reviewer: "none", issues: [], majorCount: 0, wrongCharacters: [], hasExtraCharacter: false,
      present: [], absent: [], panels: {}, fixNote: "", note: `Không có AI nào kiểm tra được (${answer.errors.join(" | ")})`,
    };
  }
  return { ...answer.value, reviewer: answer.reviewer };
}
