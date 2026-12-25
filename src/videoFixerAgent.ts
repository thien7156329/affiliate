/**
 * "AI Gemini Sửa Tạo Bản Mới" in the part editor.
 *
 * An AI looks at 16 frames + the movement and sound curves of one part video and picks one of two repairs:
 *   - "edit": ffmpeg only (cut idle seconds, mute, denoise, crop an edge, smoother end);
 *   - "rerender": keep the good seconds, render the bad ones again on Gemini Web, join them.
 * The result is a NEW file that becomes the main version; the old file stays. When a step fails nothing is
 * changed and the error is reported (the old agent zoomed in 10% and called it fixed).
 */
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { ffmpegBin, type StoryCast } from "./characterRefMap.js";
import { pinVersion } from "./partVersions.js";
import { tightenTimeline, timelineIntervals } from "./sceneTiming.js";
import { askReviewer, keepTimeline } from "./videoReviewAgent.js";

const run = promisify(execFile);
const FADE = 0.2;

// ── DUB_TIMELINE ─────────────────────────────────────────────────────────────────────────────────

const round = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => n.toFixed(3);

/** The scene prompt with only the lines spoken between `from` and `to`, counted from 0 again. */
export function clipTimeline(prompt: string, from: number, to: number): string {
  const all = timelineIntervals(prompt);
  if (!all.length) return prompt;
  const kept = all
    .filter((x) => x.end > from + 0.05 && x.start < to - 0.05)
    .map((x) => `${round(Math.max(0, x.start - from)).toFixed(1)}-${round(Math.min(x.end, to) - from).toFixed(1)}s, ${x.text}`);
  const body = prompt.split(/DUB_TIMELINE\s*:/i)[0].trim();
  return `${body} DUB_TIMELINE: ${kept.join(" ") || "0.0-8.0s, no dialogue; all mouths closed."}`;
}

/** Cut points never fall inside a spoken line: the good part ends before it, the good ending starts after it. */
export function safeCuts(prompt: string, goodUntil: number, goodFrom: number | null, duration: number): { until: number; from: number | null } {
  const spoken = timelineIntervals(prompt).filter((x) => x.spoken);
  const inside = (t: number) => spoken.find((x) => t > x.start + 0.1 && t < x.end - 0.1);
  let until = Math.max(0, Math.min(duration, goodUntil || 0));
  until = inside(until)?.start ?? until;
  if (until < 0.8 || until > duration - 1) until = 0;
  let from = goodFrom && goodFrom > 0 ? goodFrom : null;
  if (from !== null) from = inside(from)?.end ?? from;
  if (from !== null && (from < until + 1 || from > duration - 0.6)) from = null;
  return { until, from };
}

// ── Looking at the clip ──────────────────────────────────────────────────────────────────────────

interface ClipInfo {
  duration: number;
  width: number;
  height: number;
  fps: number;
  hasAudio: boolean;
}

function clipInfo(file: string): ClipInfo {
  const text = String(spawnSync(ffmpegBin(), ["-hide_banner", "-i", file], { encoding: "utf8", timeout: 15000 }).stderr || "");
  const d = text.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  const video = text.split("\n").find((l) => /Stream #.*Video:/.test(l)) || "";
  const size = video.match(/\b(\d{2,5})x(\d{2,5})\b/);
  if (!d || !size) throw new Error(`Không đọc được video ${path.basename(file)}`);
  return {
    duration: Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]),
    width: Number(size[1]),
    height: Number(size[2]),
    fps: Math.round(Number(video.match(/([\d.]+)\s*fps/)?.[1]) || 24),
    hasAudio: /Stream #.*Audio:/.test(text),
  };
}

/** Movement and loudness per half second, so the AI can find idle or silent seconds that still frames do not show. */
function clipCurves(file: string, info: ClipInfo): { motion: string; sound: string } {
  const slots = Math.max(1, Math.ceil(info.duration * 2));
  const show = (values: number[]) => values.map((v, i) => `${(i / 2).toFixed(1)}s:${v.toFixed(3)}`).join(" | ");
  const motion = new Array(slots).fill(0);
  const frames = String(
    spawnSync(ffmpegBin(), ["-v", "error", "-i", file, "-vf", "select='gte(scene,0)',metadata=print:file=-", "-an", "-f", "null", "-"], {
      encoding: "utf8",
      timeout: 30000,
      maxBuffer: 20 * 1024 * 1024,
    }).stdout || "",
  );
  for (const m of frames.matchAll(/pts_time:([\d.]+)[\s\S]*?scene_score=([\d.]+)/g)) {
    const slot = Math.min(slots - 1, Math.floor(Number(m[1]) * 2));
    motion[slot] += Number(m[2]);
  }
  if (!info.hasAudio) return { motion: show(motion), sound: "video không có tiếng" };
  const raw = spawnSync(ffmpegBin(), ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], {
    timeout: 20000,
    maxBuffer: 20 * 1024 * 1024,
  }).stdout as Buffer;
  const sound = Array.from({ length: slots }, (_, i) => {
    let sum = 0;
    let n = 0;
    for (let at = i * 8000; at < (i + 1) * 8000 && at + 1 < (raw?.length || 0); at += 2, n++) sum += (raw.readInt16LE(at) / 32768) ** 2;
    return n ? Math.sqrt(sum / n) : 0;
  });
  return { motion: show(motion), sound: show(sound) };
}

// ── The plan ─────────────────────────────────────────────────────────────────────────────────────

export interface VideoFixPlan {
  analysis: string;
  mode: "rerender" | "edit";
  good_until_sec: number;
  good_from_sec: number | null;
  revised_prompt: string;
  trim_start_sec: number;
  trim_end_sec: number | null;
  reverse_tail_sec: number;
  crop_percent: number;
  crop_anchor: "center" | "top" | "bottom" | "left" | "right";
  audio: "keep" | "mute" | "denoise";
  mute_ranges: { start: number; end: number }[];
  smooth_60fps: boolean;
}

const SYSTEM = `You repair ONE short video clip of a story film. You get a contact sheet (16 frames, 4 columns x 4 rows, left to right, top to bottom), the time of
each frame, the movement and loudness of every half second, the scene prompt, the dialogue and the user's request in Vietnamese.
Choose "mode":
- "edit": the request can be done on the existing pictures: cut idle seconds at the start or end, mute, remove noise, crop an unwanted object at the edge, softer ending, 60 fps.
- "rerender": the picture itself is wrong (action, pose, character, outfit, prop, deformed body, wrong place). The bad seconds are rendered again and joined to the good ones.
For "rerender":
- "good_until_sec": the clip is right from 0 to this second. 0 when it is wrong from the start. Only count seconds you can see are right.
- "good_from_sec": the clip is right again from this second to the end, else null.
- "revised_prompt": the FULL English scene prompt with short, explicit corrections for the request. Same scene, characters, camera, style. Keep DUB_TIMELINE and every
  spoken line exactly. At most 190 words before DUB_TIMELINE.
For "edit", fill only what the request needs, everything else stays at its default:
- "trim_start_sec", "trim_end_sec" (null = end of the clip), "crop_percent" (0-20) with "crop_anchor" (the side of the picture that is KEPT: center|top|bottom|left|right),
  "audio" (keep|mute|denoise), "mute_ranges" [{"start":4,"end":6}], "reverse_tail_sec" (0-1.2, plays the last moment backwards so the end does not freeze), "smooth_60fps".
Never cut into a spoken line unless the user asks for it. If you cannot see what the user describes, say so in "analysis".
"analysis": 1-3 short Vietnamese sentences: what is wrong, from which second to which second, what will be done.
Answer with one JSON object only:
{"analysis":"","mode":"edit","good_until_sec":0,"good_from_sec":null,"revised_prompt":"","trim_start_sec":0,"trim_end_sec":null,"reverse_tail_sec":0,"crop_percent":0,"crop_anchor":"center","audio":"keep","mute_ranges":[],"smooth_60fps":false}`;

export function parseFixPlan(text: string): VideoFixPlan | null {
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  let j: any;
  try {
    j = JSON.parse(text.slice(s, e + 1));
  } catch {
    return null;
  }
  if (j?.mode !== "edit" && j?.mode !== "rerender") return null;
  const num = (x: unknown, min: number, max: number) => Math.min(max, Math.max(min, Number(x) || 0));
  const pick = <T extends string>(x: unknown, allowed: readonly T[]): T => (allowed.includes(x as T) ? (x as T) : allowed[0]);
  return {
    analysis: String(j.analysis || "").trim(),
    mode: j.mode,
    good_until_sec: num(j.good_until_sec, 0, 60),
    good_from_sec: Number(j.good_from_sec) > 0 ? Number(j.good_from_sec) : null,
    revised_prompt: String(j.revised_prompt || "").trim(),
    trim_start_sec: num(j.trim_start_sec, 0, 60),
    trim_end_sec: Number(j.trim_end_sec) > 0 ? Number(j.trim_end_sec) : null,
    reverse_tail_sec: num(j.reverse_tail_sec, 0, 1.2),
    crop_percent: num(j.crop_percent, 0, 20),
    crop_anchor: pick(j.crop_anchor, ["center", "top", "bottom", "left", "right"] as const),
    audio: pick(j.audio, ["keep", "mute", "denoise"] as const),
    mute_ranges: (Array.isArray(j.mute_ranges) ? j.mute_ranges : [])
      .map((m: any) => ({ start: num(m?.start, 0, 60), end: num(m?.end, 0, 60) }))
      .filter((m: any) => m.end > m.start),
    smooth_60fps: j.smooth_60fps === true,
  };
}

// ── ffmpeg ───────────────────────────────────────────────────────────────────────────────────────

const ENCODE = ["-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
const AUDIO = ["-c:a", "aac", "-b:a", "192k", "-ar", "48000"];

/** Join pieces of clips with short cross-fades; size and frame rate of the first piece's clip win. */
export async function joinPieces(pieces: { file: string; from: number; to: number }[], out: string, like: ClipInfo): Promise<void> {
  const infos = pieces.map((p) => clipInfo(p.file));
  const parts: string[] = [];
  pieces.forEach((p, i) => {
    parts.push(
      `[${i}:v]trim=${r3(p.from)}:${r3(p.to)},setpts=PTS-STARTPTS,scale=${like.width}:${like.height}:force_original_aspect_ratio=increase,crop=${like.width}:${like.height},setsar=1,fps=${like.fps},format=yuv420p,settb=AVTB[v${i}]`,
    );
    const len = r3(p.to - p.from);
    parts.push(
      infos[i].hasAudio
        ? `[${i}:a]atrim=${r3(p.from)}:${r3(p.to)},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=${len},atrim=0:${len}[a${i}]`
        : `anullsrc=r=48000:cl=stereo,atrim=0:${len}[a${i}]`,
    );
  });
  let v = "v0";
  let a = "a0";
  let length = pieces[0].to - pieces[0].from;
  for (let i = 1; i < pieces.length; i++) {
    parts.push(`[${v}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${r3(length - FADE)}[vx${i}]`, `[${a}][a${i}]acrossfade=d=${FADE}[ax${i}]`);
    v = `vx${i}`;
    a = `ax${i}`;
    length += pieces[i].to - pieces[i].from - FADE;
  }
  await run(
    ffmpegBin(),
    ["-y", "-v", "error", ...pieces.flatMap((p) => ["-i", p.file]), "-filter_complex", parts.join(";"), "-map", `[${v}]`, "-map", `[${a}]`, ...ENCODE, ...AUDIO, out],
    { timeout: 180_000 },
  );
}

/** Apply an "edit" plan. Throws when the plan changes nothing. */
export async function applyEdit(file: string, plan: VideoFixPlan, out: string): Promise<void> {
  const info = clipInfo(file);
  const start = Math.min(plan.trim_start_sec, Math.max(0, info.duration - 1));
  const end = plan.trim_end_sec && plan.trim_end_sec > start + 0.5 ? Math.min(plan.trim_end_sec, info.duration) : info.duration;
  const changed =
    start > 0.05 || end < info.duration - 0.05 || plan.reverse_tail_sec > 0.1 || plan.crop_percent >= 1 || plan.smooth_60fps ||
    (info.hasAudio && (plan.audio !== "keep" || plan.mute_ranges.length > 0));
  if (!changed) throw new Error(`AI không tìm được chỗ cần chỉnh${plan.analysis ? `: ${plan.analysis}` : ""}. Thử ghi rõ giây bị lỗi.`);

  const v: string[] = [];
  if (plan.crop_percent >= 1) {
    const keep = (1 - plan.crop_percent / 100).toFixed(3);
    const x = plan.crop_anchor === "left" ? "0" : plan.crop_anchor === "right" ? "iw-ow" : "(iw-ow)/2";
    const y = plan.crop_anchor === "top" ? "0" : plan.crop_anchor === "bottom" ? "ih-oh" : "(ih-oh)/2";
    v.push(`crop=iw*${keep}:ih*${keep}:${x}:${y}`, `scale=${info.width}:${info.height}:flags=lanczos`);
  }
  v.push("setsar=1", plan.smooth_60fps ? "framerate=fps=60" : `fps=${info.fps}`);
  const tail = plan.reverse_tail_sec > 0.1 ? Math.min(plan.reverse_tail_sec, end - start - 0.2) : 0;
  const cut = `trim=${r3(start)}:${r3(end)},setpts=PTS-STARTPTS`;
  const graph = tail
    ? [
        `[0:v]${cut},split[m][t]`,
        `[t]trim=${r3(end - start - tail)}:${r3(end - start)},setpts=PTS-STARTPTS,reverse[r]`,
        `[m][r]concat=n=2:v=1:a=0,${v.join(",")}[v]`,
      ]
    : [`[0:v]${cut},${v.join(",")}[v]`];
  const withAudio = info.hasAudio && plan.audio !== "mute";
  if (withAudio) {
    const a = [`atrim=${r3(start)}:${r3(end)}`, "asetpts=PTS-STARTPTS"];
    if (plan.audio === "denoise") a.push("highpass=f=80", "afftdn=nf=-25", "loudnorm=I=-14:TP=-1.0:LRA=9");
    for (const m of plan.mute_ranges) a.push(`volume=enable='between(t,${r3(Math.max(0, m.start - start))},${r3(Math.max(0, m.end - start))})':volume=0`);
    if (tail) a.push(`apad=pad_dur=${r3(tail)}`);
    graph.push(`[0:a]${a.join(",")}[a]`);
  }
  await run(
    ffmpegBin(),
    ["-y", "-v", "error", "-i", file, "-filter_complex", graph.join(";"), "-map", "[v]", ...(withAudio ? ["-map", "[a]", ...AUDIO] : ["-an"]), ...ENCODE, out],
    { timeout: 180_000 },
  );
}

// ── The agent ────────────────────────────────────────────────────────────────────────────────────

export interface VideoFixResult {
  filename: string;
  source_filename: string;
  duration_sec: number;
  old_duration_sec: number;
  analysis: string;
  mode: "rerender" | "edit";
  /** full prompt of the scene with the corrections (re-render only) */
  revised_veo_prompt?: string;
}

type RenderFn = typeof import("./veoAutomation.js").generateSingleVeoSegment;

export async function planVideoFix(input: {
  file: string;
  partNum: number;
  instruction: string;
  prompt: string;
  dialogue: string;
  cast?: StoryCast;
}): Promise<VideoFixPlan> {
  const info = clipInfo(input.file);
  const sheet = path.join(path.dirname(input.file), `.aifix_part${input.partNum}_${Date.now()}.jpg`);
  try {
    await run(
      ffmpegBin(),
      ["-y", "-v", "error", "-i", input.file, "-vf", `fps=${(16 / info.duration).toFixed(4)},scale=270:480,tile=4x4`, "-frames:v", "1", "-update", "1", sheet],
      { timeout: 30_000 },
    );
    const curves = clipCurves(input.file, info);
    const here = input.cast?.byScene[input.partNum - 1] || [];
    const user = [
      `CLIP: part ${input.partNum}, ${info.duration.toFixed(2)}s, sound: ${info.hasAudio ? "yes" : "no"}`,
      `FRAME TIMES: ${Array.from({ length: 16 }, (_, i) => `${i + 1}=${((i * info.duration) / 16).toFixed(1)}s`).join(", ")}`,
      `MOVEMENT PER HALF SECOND: ${curves.motion}`,
      `LOUDNESS PER HALF SECOND: ${curves.sound}`,
      here.length ? `CHARACTERS OF THIS SCENE:\n${here.map((n) => `- ${n}: ${(input.cast!.characters.find((c) => c.name === n)?.desc || "").slice(0, 220)}`).join("\n")}` : "",
      `SCENE PROMPT:\n${input.prompt || "(none)"}`,
      `DIALOGUE:\n${input.dialogue || "(none)"}`,
      `USER REQUEST:\n${input.instruction}`,
    ].filter(Boolean).join("\n\n");
    const answer = await askReviewer(SYSTEM, user, [sheet], parseFixPlan);
    if (!answer.value) throw new Error(`Không có AI nào xem được video (${answer.errors.join(" | ")})`);
    console.log(`🤖 [VideoFixer] Part ${input.partNum} (${answer.reviewer}): ${answer.value.mode} — ${answer.value.analysis}`);
    return answer.value;
  } finally {
    fs.rmSync(sheet, { force: true });
  }
}

export async function runVideoFixerAgent(params: {
  jobDir: string;
  partNum: number;
  /** the version to repair */
  file: string;
  instruction: string;
  prompt?: string;
  dialogue?: string;
  /** repair the untrimmed original of this version (.orig.bak) */
  fromOriginal?: boolean;
  visualStyle?: string;
  cast?: StoryCast;
  /** for checks without a browser */
  render?: RenderFn;
  plan?: VideoFixPlan;
}): Promise<VideoFixResult> {
  const { jobDir, partNum, instruction, cast } = params;
  const prompt = String(params.prompt || "").trim();
  const dialogue = String(params.dialogue || "").trim();
  const backup = [`${params.file}.orig.bak`, `${params.file}.orig.mp4`].find((f) => fs.existsSync(f));
  if (params.fromOriginal && !backup) throw new Error("Bản này chưa từng bị cắt nên không có bản gốc để sửa. Bỏ tick \"Sửa từ bản gốc\" rồi thử lại.");
  const slug = path.basename(params.file).match(/^(.+)_part\d+_/i)?.[1] || path.basename(jobDir);
  const outName = `${slug}_part${partNum}_ai${Math.random().toString(36).slice(2, 8)}.mp4`;
  const out = path.join(jobDir, outName);
  const temps: string[] = [];
  // ffmpeg and the frame grabber need a video extension
  let source = params.file;
  if (params.fromOriginal) {
    source = path.join(jobDir, `temp_aifix_src_${Date.now()}.mp4`);
    fs.copyFileSync(backup!, source);
    temps.push(source);
  }

  try {
    const info = clipInfo(source);
    const plan = params.plan || (await planVideoFix({ file: source, partNum, instruction, prompt, dialogue, cast }));
    let analysis = plan.analysis;
    let revised: string | undefined;

    if (plan.mode === "edit") {
      await applyEdit(source, plan, out);
    } else {
      if (!prompt) throw new Error("Part này chưa có prompt nên không render lại được.");
      const visual = plan.revised_prompt.length > 60 ? plan.revised_prompt : `${prompt.split(/DUB_TIMELINE\s*:/i)[0].trim()} Fix: ${instruction}.`;
      revised = keepTimeline(prompt, visual);
      // Without a timeline nobody knows which line is spoken when: joining could repeat or drop a line
      const canJoin = !dialogue || timelineIntervals(prompt).length > 0;
      const { until, from } = canJoin ? safeCuts(prompt, plan.good_until_sec, plan.good_from_sec, info.duration) : { until: 0, from: null };

      let startFrame: string | undefined;
      if (until > 0) {
        startFrame = path.join(jobDir, `refmap_aifix_part${partNum}_${Date.now()}.jpg`);
        temps.push(startFrame);
        await run(ffmpegBin(), ["-y", "-v", "error", "-ss", r3(until - 0.05), "-i", source, "-frames:v", "1", "-q:v", "2", startFrame], { timeout: 20_000 });
      }
      const render = params.render || (await import("./veoAutomation.js")).generateSingleVeoSegment;
      const sceneEnd = Math.max(info.duration, ...timelineIntervals(tightenTimeline(prompt)).map((x) => x.end));
      console.log(`🎬 [VideoFixer] Part ${partNum}: render lại ${until.toFixed(1)}s → ${from ? `${from.toFixed(1)}s` : "hết"}${until ? ", nối tiếp từ frame cuối của đoạn tốt" : ""}`);
      const res = await render(
        until > 0 || from ? clipTimeline(revised, until, from ?? sceneEnd) : revised,
        partNum - 1,
        undefined,
        slug,
        jobDir,
        undefined,
        until > 0 || from ? undefined : dialogue || undefined,
        undefined,
        { visualStyle: params.visualStyle || "real", cast, startFrame },
      );
      if (!res.success || !res.localPath || !fs.existsSync(res.localPath)) throw new Error(`Render đoạn thay thế lỗi: ${res.error || "không có video"}. Video cũ giữ nguyên.`);

      if (!until && !from) {
        fs.renameSync(res.localPath, out);
        analysis = `${analysis} Đã render lại cả cảnh.`.trim();
      } else {
        temps.push(res.localPath, ...(res.voicedPath ? [res.voicedPath] : []));
        const fresh = clipInfo(res.localPath);
        // every join eats one cross-fade
        const need = (from ?? sceneEnd) - until + FADE * ((until ? 1 : 0) + (from ? 1 : 0));
        await joinPieces(
          [
            ...(until ? [{ file: source, from: 0, to: until }] : []),
            { file: res.localPath, from: 0, to: Math.min(fresh.duration, need) },
            ...(from ? [{ file: source, from, to: info.duration }] : []),
          ],
          out,
          info,
        );
        analysis = `${analysis} Giữ ${[until ? `0–${until.toFixed(1)}s` : "", from ? `${from.toFixed(1)}s–hết` : ""].filter(Boolean).join(" và ")}, phần còn lại render mới và nối vào.`.trim();
      }
    }

    const fixed = clipInfo(out);
    if (fixed.duration < 0.5) throw new Error("File video sau khi sửa không hợp lệ. Video cũ giữ nguyên.");
    pinVersion(jobDir, partNum, outName);
    console.log(`✅ [VideoFixer] Part ${partNum}: ${outName} (${fixed.duration.toFixed(2)}s) là bản chính, bản cũ ${path.basename(params.file)} vẫn còn`);
    return {
      filename: outName,
      source_filename: path.basename(params.file),
      duration_sec: fixed.duration,
      old_duration_sec: info.duration,
      analysis,
      mode: plan.mode,
      revised_veo_prompt: revised,
    };
  } catch (e) {
    fs.rmSync(out, { force: true });
    throw e;
  } finally {
    for (const f of temps) fs.rmSync(f, { force: true });
  }
}
