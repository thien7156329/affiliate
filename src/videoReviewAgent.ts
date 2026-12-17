/**
 * Optional "AI tự kiểm tra video" mode (added 2026-12-12 at the user's request).
 *
 * After a part is rendered, an AI looks at a contact sheet of frames from the video and compares it with
 * the scene prompt. If it finds a clear, visible error it writes a corrected prompt; the caller re-renders
 * with it, up to VIDEO_REVIEW_MAX_RETRIES times (default 2). Only runs when the user ticks the option.
 *
 * Reviewer: Claude through the local Claude Code CLI (Read tool only, on a copy of the contact sheet),
 * falling back to Gemini through AGY. If no reviewer works, the video is kept unreviewed.
 * It sees still frames only: it cannot judge the voice or exact lip-sync.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, readdirSync } from "node:fs";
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
You get ONE contact sheet image: 8 frames from one ~8 second clip, read left to right, top to bottom (frame 1 = start, frame 8 = end).
Compare what is visible with the scene prompt and report only CLEAR, VISIBLE errors that a viewer would notice:
- a character from the prompt is missing, or an extra / wrong character appears
- wrong outfit colour or garment, wrong species, wrong age look (e.g. a middle-aged character rendered very old or very young)
- wrong size relation (e.g. a cat that must be ten times taller than the mice looks similar in size)
- characters walking or running BACKWARD, sliding, or moving opposite to the stated screen direction
- in a dialogue / presentation scene, a listener or bystander turned with their back to the speaker, or staring into empty space / at the camera
- wrong action versus the prompt, wrong setting, modern objects in an old setting
- visual defects: melted or extra limbs, morphing faces, characters merging, flicker, text, subtitles or watermarks
Mark each issue "major" or "minor". MAJOR = one of the errors listed above on a MAIN character (a named character of the prompt) or a visual defect.
MINOR = camera move or framing not exactly as written, a background extra or musician missing, lighting, small props, background details.
Never report what still frames cannot show (voice, exact lip-sync). The clip passes when there is no major issue.
If there is a major issue, write "revised_prompt": the FULL scene prompt rewritten so Veo avoids those errors. Keep the same scene, story action, characters,
camera move and style; add short explicit corrections (e.g. "Movement: walks forward toward frame-right, never backward"; "Facing: everyone faces the speaker").
Keep the DUB_TIMELINE part and every quoted dialogue line EXACTLY as given. Keep the visual part balanced (~140-190 words before DUB_TIMELINE).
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
function keepTimeline(original: string, revised: string): string {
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
}): Promise<VideoReviewResult> {
  const { videoPath, prompt, dialogue = "", partNum, workDir } = params;
  const sheet = makeContactSheet(videoPath, path.join(workDir, `.review_part${partNum}.jpg`));
  if (!sheet) {
    return { passed: true, skipped: true, reviewer: "none", issues: [], note: "Không trích được khung hình để kiểm tra" };
  }
  const user = `SCENE PROMPT (Part ${partNum}):\n${prompt}\n\nDIALOGUE (Vietnamese, for context):\n${dialogue || "(none — silent scene)"}\n\nThe contact sheet of the rendered clip is the image file listed below.`;

  const attempts: Array<{ name: string; run: () => Promise<string> }> = [];
  if (isClaudeCodeEnabled()) {
    const model = process.env.VIDEO_REVIEW_MODEL || "claude-sonnet-5-5-medium";
    attempts.push({ name: `Claude (${model})`, run: () => callClaudeCode(REVIEW_SYSTEM, user, model, true, { imagePaths: [sheet] }) });
  }
  attempts.push({
    name: "Gemini (AGY)",
    run: async () => {
      const { callAgy } = await import("./agyClient.js");
      const { getValidatorModel } = await import("./aiModelConfig.js");
      return callAgy(
        REVIEW_SYSTEM,
        `${user}\n\nUse the read_file tool to open the image: ${sheet}`,
        true,
        getValidatorModel(),
        180000,
        [path.dirname(sheet)]
      );
    },
  });

  const errors: string[] = [];
  for (const a of attempts) {
    try {
      const text = await a.run();
      const parsed = parseReview(text);
      if (!parsed) throw new Error("trả lời không đúng JSON");
      const revised = parsed.passed ? undefined : parsed.revised_prompt ? keepTimeline(prompt, parsed.revised_prompt) : undefined;
      return { passed: parsed.passed, reviewer: a.name, issues: parsed.issues, revised_prompt: revised };
    } catch (e: any) {
      errors.push(`${a.name}: ${String(e?.message || e).slice(0, 160)}`);
      console.warn(`⚠️ [VideoReview] ${a.name} lỗi: ${e?.message || e}`);
    }
  }
  return { passed: true, skipped: true, reviewer: "none", issues: [], note: `Không có AI nào kiểm tra được (${errors.join(" | ")})` };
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
