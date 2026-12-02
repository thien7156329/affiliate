/**
 * `bun run feedback <id>`: fix a long video from the notes left on its timeline.
 *
 * Reads src/videos/<id>/feedback.json (notes: {from, to, text}), asks Claude to turn every open note into changes of
 * the acting / backdrop of the sentences in that time range, re-renders ONLY those ranges and, when a full render of
 * the same length exists, splices them into it (picture only: the voice track is kept untouched), then normalizes and
 * encodes the upload file. Voice and sentence text are never changed here. Nothing is uploaded or synced.
 *
 *   --no-ai     skip Claude: only re-render and splice the ranges of the open notes (after a manual / code fix)
 *   --no-splice render the segments only
 */
import {copyFileSync, existsSync, readFileSync, readdirSync, renameSync, writeFileSync} from "node:fs";
import {homedir} from "node:os";
import {join} from "node:path";
import {FPS} from "../src/shared/theme";
import {die, ensureDir, flag, outDir, p, videoArg, videoDir} from "./lib/paths";
import {ffprobeJson, must} from "./lib/proc";

export type FeedbackNote = {
  id: string;
  from: number;
  to: number;
  text: string;
  status: "new" | "applied" | "failed";
  reply?: string;
  segment?: string;
  createdAt: string;
};

const id = videoArg("bun run feedback <id>");
const dir = videoDir(id);
const out = outDir(id);
const noteFile = join(dir, "feedback.json");
const worldFile = join(dir, "World.tsx");
const bdFile = join(dir, "backdrops.json");
const read = <T>(f: string): T => JSON.parse(readFileSync(f, "utf8")) as T;

if (!existsSync(noteFile)) die("no feedback.json: add notes first");
const notes = read<FeedbackNote[]>(noteFile);
const open = notes.filter((n) => n.status !== "applied");
if (!open.length) die("no open notes");
const saveNotes = () => writeFileSync(noteFile, JSON.stringify(notes, null, 2));

const voice = read<{lines: {scene: string; text: string; start: number; end: number}[]; duration: number}>(join(dir, "voice.json"));
const lines = voice.lines;
/** sentences a note touches: from the one being spoken at `from` to the one being spoken at `to` */
const lineAt = (t: number) => Math.max(0, lines.reduce((k, l, i) => (l.start <= t + 0.05 ? i : k), 0));
const spanOf = (n: FeedbackNote) => ({a: lineAt(n.from), b: lineAt(Math.max(n.from, n.to))});

// ── Claude ───────────────────────────────────────────────────────────────────────────────────────────────
const claudeBin = (): string => {
  const home = homedir();
  const direct = [process.env.CLAUDE_CLI_PATH, join(home, ".local/bin/claude"), join(home, ".claude/local/claude"), "/opt/homebrew/bin/claude", "/usr/local/bin/claude"];
  const found = direct.find((f) => f && existsSync(f));
  if (found) return found;
  const ext = join(home, ".vscode", "extensions");
  if (existsSync(ext)) {
    const bin = readdirSync(ext)
      .filter((n) => n.startsWith("anthropic.claude-code-"))
      .sort()
      .reverse()
      .map((n) => join(ext, n, "resources", "native-binary", process.platform === "win32" ? "claude.exe" : "claude"))
      .find((f) => existsSync(f));
    if (bin) return bin;
  }
  return "claude";
};
const askClaude = async (prompt: string): Promise<any> => {
  const proc = Bun.spawn(
    [claudeBin(), "-p", "--model", process.env.FEEDBACK_MODEL || "claude-sonnet-5-5", "--effort", "medium", "--output-format", "json", "--tools", "", "--no-session-persistence"],
    {cwd: p(), stdin: new Blob([prompt]), stdout: "pipe", stderr: "pipe"},
  );
  const timer = setTimeout(() => proc.kill(), 300_000);
  const [text, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  await proc.exited;
  clearTimeout(timer);
  const env = JSON.parse(text.trim() || "{}");
  if (env.is_error || typeof env.result !== "string") throw new Error(`Claude không trả lời được: ${(env.result || err).toString().slice(0, 200)}`);
  const m = env.result.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Claude không trả về JSON");
  return JSON.parse(m[0]);
};

const POSES = ["stand", "sit", "sit_eat", "sit_floor", "sit_floor_eat", "lie_bed", "sit_bed", "travel", "sweep", "wash", "hoe", "carry_pole", "bow_respect", "bow_back", "kneel_back", "kneel_pray", "phone_call", "reach", "crouch_inspect", "slump", "think", "step_back"];
const MOODS = ["happy", "shock", "serious", "sad", "confused", "scheming"];
const FACES = ["left", "right", "front", "back"];

const worldText = () => readFileSync(worldFile, "utf8");
const ACTS_RE = /const ACTS[^=]*= (\[[\s\S]*?\n\]);/;
const loadActs = (): any[] => {
  const m = worldText().match(ACTS_RE);
  if (!m) die("World.tsx has no ACTS block");
  return new Function(`return (${m![1]});`)();
};
const saveActs = (acts: any[]) => {
  const text = worldText();
  const m = text.match(ACTS_RE)!;
  writeFileSync(worldFile, text.replace(m[1], () => JSON.stringify(acts, null, 2)));
};
const place = (acts: any[], g: number) => {
  const act = acts.find((a) => a.id === lines[g].scene);
  const at = lines.slice(0, g).filter((l) => l.scene === lines[g].scene).length;
  return {act, at};
};

type Backdrop = {line: number; src: string | null};
const loadBackdrops = (): Backdrop[] => (existsSync(bdFile) ? read<Backdrop[]>(bdFile) : []);
const srcAt = (bd: Backdrop[], g: number) => [...bd].reverse().find((b) => b.line <= g)?.src ?? null;
const library: {file: string; prompt: string; aspect: string; rejected?: boolean}[] = (() => {
  const f = p("public/img/bg-library/index.json");
  if (!existsSync(f)) return [];
  const raw: any = read(f);
  const all: any[] = Array.isArray(raw) ? raw : (raw.entries ?? Object.values(raw));
  return all.filter((e) => e.aspect === "16:9" && !e.rejected);
})();
const libName = (file: string) => file.split(/[\\/]/).pop()!;

const promptFor = (note: FeedbackNote, a: number, b: number, acts: any[], bd: Backdrop[]) => {
  const rows = [];
  for (let g = Math.max(0, a - 2); g <= Math.min(lines.length - 1, b + 2); g++) {
    const {act, at} = place(acts, g);
    rows.push({
      line: g,
      editable: g >= a && g <= b,
      time: Number(lines[g].start.toFixed(1)),
      text: lines[g].text,
      cast: {left: act?.charLeft, right: act?.charRight, third: act?.charThird},
      beat: act?.lineBeats?.[at] ?? {},
      backdrop: libName(srcAt(bd, g) ?? ""),
    });
  }
  const pictures = library.map((e) => `${libName(e.file)}: ${(e.prompt || "").slice(0, 100)}`).join("\n");
  return `Bạn sửa phần DIỄN HOẠT và ẢNH NỀN của một video kể chuyện người que (stickman) 16:9 theo góp ý của người xem.
Chỉ được sửa các câu có "editable": true. KHÔNG đổi lời kể, không thêm câu. Chỉ sửa đúng điều góp ý yêu cầu, phần khác giữ nguyên.
Nhân vật hành động đúng theo lời kể của câu đó; không đi qua đi lại vô cớ; người đang nói thì "speak": true; mọi người có mặt trong chuyện phải được vẽ.

GÓP Ý: ${JSON.stringify(note.text)}

CÁC CÂU:
${JSON.stringify(rows, null, 1)}

Mỗi nhân vật (left / right / third): {"pose": ${POSES.join("|")}, "mood": ${MOODS.join("|")}, "speak": true|false, "hidden": true|false, "face": ${FACES.join("|")}}
- lie_bed = nằm trên giường (tự có giường), sit_bed = ngồi trên giường (giật mình, khóc, nói chuyện). Hai tư thế này bắt buộc ảnh nền KHÔNG có giường vẽ sẵn.
- Đã vẽ sẵn: sit_bed + mood sad = ngồi khóc có nước mắt; shock = giật mình run; "family" tự chạy từ ngoài vào ở câu ĐẦU TIÊN có family (các câu sau đứng yên bên giường), người có "speak": true thì đưa tay và mấp máy môi.
- travel = đi đường một chiều. Quét dọn / nấu ăn phải ở nhà hoặc sân; đi lại phải trên nền đất khô trống, không có nước.
- "family": [{"name","age": child|teen|adult|elder,"gender": f|m,"hair","mood","speak"}] = người nhà chạy ùa đến bên giường (tối đa 4), [] để bỏ.
- "shadow": "left"|"right"|"back"|null = bóng người đàn bà đứng nhìn.
- "backdrop": tên file trong thư viện, hoặc "draw: <mô tả tiếng Anh 20-45 từ, không có người>" khi không ảnh nào hợp. Bỏ qua nếu giữ nguyên.

THƯ VIỆN ẢNH NỀN:
${pictures}

Nếu góp ý cần sửa cách VẼ (khuôn mặt, quần áo, tỉ lệ, hiệu ứng mới) mà các trường trên không làm được, ghi rõ trong "cannot", đừng giả vờ đã sửa.
Chỉ trả về JSON:
{"changes":[{"line":12,"left":{...},"right":{...},"third":{...},"family":[...],"shadow":null,"backdrop":"..."}],"reply":"1-2 câu tiếng Việt: đã đổi gì","cannot":"" }`;
};

const drawBackdrop = async (prompt: string): Promise<string | null> => {
  const {BACKDROP_STYLE, cleanGeminiMark} = await import("./lib/stickman_bg");
  const name = `fb-${Bun.hash(prompt).toString(16).slice(0, 12)}.png`;
  const file = p("public/img/bg-library", name);
  if (!existsSync(file)) {
    const full = `Draw ONE single full-frame wide 16:9 landscape background illustration — no grid, no panels, no borders.\n${prompt}.\nStyle: ${BACKDROP_STYLE}.`;
    const res = await fetch(`${process.env.MAIN_URL || "http://localhost:3400"}/api/story-assets/image`, {
      method: "POST",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({prompt: full, refs: [], out: file, label: "none"}),
      timeout: false,
    } as RequestInit).catch(() => null);
    const j = (await res?.json().catch(() => null)) as any;
    if (!res?.ok || !j?.ok) return null;
    cleanGeminiMark(file);
  }
  return `img/bg-library/${name}`;
};

const applyChanges = async (changes: any[], a: number, b: number, acts: any[], bd: Backdrop[]) => {
  let count = 0;
  const problems: string[] = [];
  // one backdrop entry per sentence, so changing one never spills onto the next
  const full: Backdrop[] = lines.map((_, g) => ({line: g, src: srcAt(bd, g)}));
  for (const c of changes) {
    const g = Number(c?.line);
    if (!Number.isInteger(g) || g < a || g > b) continue;
    const {act, at} = place(acts, g);
    if (!act) continue;
    act.lineBeats = act.lineBeats || [];
    const beat = (act.lineBeats[at] = act.lineBeats[at] || {});
    for (const side of ["left", "right", "third"]) {
      const v = c[side];
      if (!v || typeof v !== "object") continue;
      const next = {...(beat[side] || {})};
      if (POSES.includes(v.pose)) next.pose = v.pose;
      if (MOODS.includes(v.mood)) next.mood = v.mood;
      if (typeof v.speak === "boolean") next.speak = v.speak;
      if (typeof v.hidden === "boolean") next.hidden = v.hidden;
      if (FACES.includes(v.face)) next.face = v.face;
      beat[side] = next;
      count++;
    }
    if (Array.isArray(c.family)) {
      beat.family = c.family.filter((m: any) => m?.name).slice(0, 4);
      count++;
    }
    if (c.shadow !== undefined) {
      if (["left", "right", "back"].includes(c.shadow)) beat.shadow = c.shadow;
      else delete beat.shadow;
      count++;
    }
    if (typeof c.backdrop === "string" && c.backdrop.trim()) {
      const want = c.backdrop.trim();
      let src: string | null = null;
      if (/^draw:/i.test(want)) {
        console.log(`  vẽ ảnh nền mới cho câu ${g}…`);
        src = await drawBackdrop(want.replace(/^draw:\s*/i, ""));
        if (!src) problems.push(`không vẽ được ảnh mới cho câu "${lines[g].text.slice(0, 40)}" (cần Chrome Gemini đang mở)`);
      } else if (existsSync(p("public/img/bg-library", libName(want)))) {
        src = `img/bg-library/${libName(want)}`;
      }
      if (src) {
        full[g].src = src;
        count++;
      }
    }
  }
  return {count, problems, backdrops: full};
};

// ── 1) change the data ───────────────────────────────────────────────────────────────────────────────────
const noAi = flag("no-ai") !== undefined;
const todo: {note: FeedbackNote; a: number; b: number}[] = [];
if (!noAi) {
  copyFileSync(worldFile, join(dir, "World.before-feedback.tsx.bak"));
  if (existsSync(bdFile)) copyFileSync(bdFile, join(dir, "backdrops.before-feedback.json"));
}
for (const [k, note] of open.entries()) {
  const {a, b} = spanOf(note);
  console.log(`[${k + 1}/${open.length}] ${note.from.toFixed(0)}s–${note.to.toFixed(0)}s: ${note.text}`);
  if (noAi) {
    todo.push({note, a, b});
    continue;
  }
  try {
    const acts = loadActs();
    const bd = loadBackdrops();
    const answer = await askClaude(promptFor(note, a, b, acts, bd));
    const done = await applyChanges(Array.isArray(answer.changes) ? answer.changes : [], a, b, acts, bd);
    note.reply = [answer.reply, answer.cannot ? `Chưa sửa được: ${answer.cannot}` : "", ...done.problems].filter(Boolean).join(" · ");
    console.log(`  → ${note.reply}`);
    if (!done.count) {
      note.status = "failed";
      saveNotes();
      continue;
    }
    saveActs(acts);
    writeFileSync(bdFile, JSON.stringify(done.backdrops, null, 2));
    todo.push({note, a, b});
  } catch (err: any) {
    note.status = "failed";
    note.reply = String(err?.message || err).slice(0, 300);
    console.log(`  ✗ ${note.reply}`);
  }
  saveNotes();
}
if (!todo.length) die("không có thay đổi nào để dựng lại");

// ── 2) render only the touched ranges ────────────────────────────────────────────────────────────────────
const lastFrame = Math.ceil(voice.duration * FPS);
const startFrame = (g: number) => (g <= 0 ? 0 : Math.floor(lines[g].start * FPS));
const endFrame = (g: number) => (g + 1 < lines.length ? Math.floor(lines[g + 1].start * FPS) : lastFrame);
type Range = {f0: number; f1: number; notes: FeedbackNote[]};
const ranges: Range[] = [];
for (const t of [...todo].sort((x, y) => x.a - y.a)) {
  const r = {f0: startFrame(t.a), f1: endFrame(t.b), notes: [t.note]};
  const last = ranges[ranges.length - 1];
  if (last && r.f0 <= last.f1 + FPS) {
    last.f1 = Math.max(last.f1, r.f1);
    last.notes.push(t.note);
  } else ranges.push(r);
}

ensureDir(join(out, "chapters"));
const stamp = Date.now().toString(36);
const full = join(out, `${id}.mp4`);
const frameCount = async (file: string) => {
  const v = (await ffprobeJson(file)).streams.find((s: any) => s.codec_type === "video") as any;
  return Number(v?.nb_frames || 0);
};
const totalFrames = existsSync(full) ? await frameCount(full) : 0;
const segments: {file: string; f0: number; len: number}[] = [];
for (const [k, r] of ranges.entries()) {
  const n = 800 + k;
  const f1 = totalFrames ? Math.min(r.f1, totalFrames) : r.f1;
  console.log(`Dựng đoạn ${k + 1}/${ranges.length}: ${(r.f0 / FPS).toFixed(0)}s–${(f1 / FPS).toFixed(0)}s`);
  // chapter mode takes seconds and rounds from/to onto whole frames
  const proc = Bun.spawn([process.execPath, p("scripts/remotion.ts"), "chapter", id, `--from=${(r.f0 + 0.001) / FPS}`, `--to=${(f1 - 0.001) / FPS}`, `--n=${n}`], {cwd: p(), stdout: "pipe", stderr: "pipe"});
  const [, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  if ((await proc.exited) !== 0) die(`dựng đoạn thất bại: ${err.slice(-400)}`);
  const made = join(out, "chapters", `ch${n}.mp4`);
  const file = join(out, "chapters", `fb-${stamp}-${k + 1}.mp4`);
  renameSync(made, file);
  const len = await frameCount(file);
  segments.push({file, f0: r.f0, len});
  for (const note of r.notes) note.segment = `out-long/${id}/chapters/${file.split(/[\\/]/).pop()}`;
}
saveNotes();

// ── 3) splice into the full video ────────────────────────────────────────────────────────────────────────
const finish = (extra: string) => {
  for (const {note} of todo) {
    note.status = "applied";
    note.reply = [note.reply, extra].filter(Boolean).join(" · ");
  }
  saveNotes();
};
if (flag("no-splice") !== undefined || !totalFrames) {
  finish(totalFrames ? "mới dựng đoạn, chưa ghép" : "chưa có video đầy đủ nên chỉ dựng đoạn");
  console.log("Xong (chỉ dựng đoạn).");
  process.exit(0);
}
if (Math.abs(totalFrames - lastFrame) > FPS) {
  finish("video đầy đủ cũ không cùng độ dài với giọng đọc hiện tại nên không ghép");
  console.log("Video đầy đủ không khớp độ dài: cần dựng lại cả video.");
  process.exit(0);
}

console.log("Ghép các đoạn đã sửa vào video đầy đủ…");
const inputs: string[] = [];
const parts: string[] = [];
const keep = (f0: number, f1: number) => {
  if (f1 <= f0) return;
  const k = parts.length;
  // input seek half a frame early, then cut by frame count: frame exact without decoding the whole file each time
  inputs.push("-ss", String(Math.max(0, (f0 - 0.5) / FPS)), "-t", String((f1 - f0 + 2) / FPS), "-i", full);
  parts.push(`[${k}:v]trim=end_frame=${f1 - f0},setpts=PTS-STARTPTS[v${k}]`);
};
let cursor = 0;
for (const s of segments) {
  keep(cursor, s.f0);
  const k = parts.length;
  const len = Math.min(s.len, totalFrames - s.f0);
  inputs.push("-i", s.file);
  parts.push(`[${k}:v]trim=end_frame=${len},setpts=PTS-STARTPTS[v${k}]`);
  cursor = s.f0 + len;
}
keep(cursor, totalFrames);
const filter = `${parts.join(";")};${parts.map((_, k) => `[v${k}]`).join("")}concat=n=${parts.length}:v=1:a=0[v]`;
const tmp = join(out, `${id}.splice.mp4`);
await must(
  "ffmpeg",
  [
    "-hide_banner", "-loglevel", "error", "-y", ...inputs, "-i", full,
    "-filter_complex", filter, "-map", "[v]", "-map", `${parts.length}:a:0`,
    "-r", String(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuvj420p", "-c:a", "copy",
    "-movflags", "+faststart", tmp,
  ],
  {timeoutMs: 60 * 60_000},
);
const got = await frameCount(tmp);
if (Math.abs(got - totalFrames) > 2) die(`ghép sai số khung (${got} / ${totalFrames}); video cũ giữ nguyên, xem ${tmp}`);
const backup = join(out, `${id}.before-feedback.mp4`);
copyFileSync(full, backup);
renameSync(tmp, full);

for (const step of ["normalize", "encode"]) {
  console.log(`${step}…`);
  const proc = Bun.spawn([process.execPath, p(`scripts/${step}.ts`), id], {cwd: p(), stdout: "pipe", stderr: "pipe"});
  const [, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  if ((await proc.exited) !== 0) die(`${step} lỗi: ${err.slice(-400)}`);
}
finish("đã ghép vào video đầy đủ");
console.log(`Xong: out-long/${id}/${id}.mp4 và ${id}-upload.mp4 (bản trước đó: ${id}.before-feedback.mp4). Chưa đẩy S3.`);
