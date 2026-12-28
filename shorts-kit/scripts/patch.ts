/**
 * `bun scripts/patch.ts <id> --lines=39-40,65,504-622`: fix a finished long video WITHOUT rendering it again.
 *
 * Only the sentences named are rendered. Each range is widened to the keyframes of the old parts
 * (out-long/<id>/chunks/part-NN.mp4), so the new pictures drop in with a stream copy: the rest of the video is not
 * re-encoded and loses nothing. Sound stays the old one, except in --audio-lines (sentences whose voice changed).
 *
 *   --plan               print the pieces and stop
 *   --render             render the pieces that are missing (chunks/patch-<from>-<to>.mp4), two processes side by side
 *   --check              compare the first and last picture of every piece with the old video (a jump = widen the range)
 *   --join               put the pieces into the parts (old part kept in chunks/before-patch/), then join the full video
 *   --audio-lines=261-262  take the sound of these sentences from the new pieces
 *   --full-only          with --join: the parts are already patched, only join the full video again
 *   --redo               render pieces again even when their file exists
 */
import {spawn} from "node:child_process";
import {copyFileSync, existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {FPS} from "../src/shared/theme";
import {die, ensureDir, flag, outDir, p, videoArg, videoDir} from "./lib/paths";
import {ffprobeJson, must, run} from "./lib/proc";

const id = videoArg("bun scripts/patch.ts <id> --lines=A-B,C");
const out = outDir(id);
const dir = join(out, "chunks");
const has = (n: string) => flag(n) !== undefined;
const {lines, duration} = JSON.parse(readFileSync(join(videoDir(id), "voice.json"), "utf8")) as {lines: {start: number; end: number}[]; duration: number};
const lastFrame = Math.ceil(duration * FPS);
const frameOf = (g: number) => (g <= 0 ? 0 : g >= lines.length ? lastFrame : Math.floor(lines[g].start * FPS));
const mmss = (f: number) => `${Math.floor(f / FPS / 60)}:${String(Math.floor((f / FPS) % 60)).padStart(2, "0")}`;

const rangesOf = (name: string) =>
  String(flag(name) ?? "")
    .split(",")
    .filter(Boolean)
    .map((s) => {
      const [a, b = a] = s.split("-").map(Number);
      if (!Number.isInteger(a) || !Number.isInteger(b) || b < a || b >= lines.length) die(`--${name}: "${s}" is not a line range`);
      return [frameOf(a), frameOf(b + 1)] as [number, number];
    });

type Part = {part: number; file: string; fromFrame: number; toFrame: number};
const parts = (JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8")) as {chunks: Part[]}).chunks;
const backupDir = join(dir, "before-patch");
/** the untouched old part: patches are always put on top of it */
const oldPart = (c: Part) => (existsSync(join(backupDir, c.file)) ? join(backupDir, c.file) : join(dir, c.file));

const packets = async (file: string) => {
  const r = await must("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts,flags", "-of", "csv=p=0", file], {timeoutMs: 600_000});
  return r.stdout.toString("utf8").trim().split(/\r?\n/).map((l) => ({f: Math.round(Number(l.split(",")[0]) / (90000 / FPS)), key: l.includes("K")}));
};

// ── pieces ───────────────────────────────────────────────────────────────────────────────────────────────
const wanted = rangesOf("lines");
if (!wanted.length) die("--lines=A-B,C is required");
type Piece = {part: number; file: string; fromFrame: number; toFrame: number};
const pieces: Piece[] = [];
const touching = (c: Part) => wanted.filter(([a, b]) => a <= c.toFrame && b > c.fromFrame);
// one file after the other (reading several big parts at once is very slow on a hard disk), remembered for the next run
const indexFile = join(dir, "patch-index.json");
const index: Record<string, {size: number; keys: number[]}> = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")) : {};
for (const c of parts) {
  if (!touching(c).length) continue;
  const size = statSync(oldPart(c)).size;
  if (index[c.file]?.size === size) continue;
  index[c.file] = {size, keys: (await packets(oldPart(c))).filter((k) => k.key).map((k) => k.f)};
  writeFileSync(indexFile, JSON.stringify(index));
}
for (const c of parts) {
  const mine = touching(c);
  if (!mine.length) continue;
  const end = c.toFrame + 1;
  const keys = [...index[c.file].keys.map((k) => k + c.fromFrame), end].sort((x, y) => x - y);
  const spans: [number, number][] = [];
  for (const [a, b] of mine.sort((x, y) => x[0] - y[0])) {
    const k0 = [...keys].reverse().find((k) => k <= Math.max(a, c.fromFrame))!;
    const k1 = keys.find((k) => k >= Math.min(b, end))!;
    const last = spans[spans.length - 1];
    if (last && k0 <= last[1]) last[1] = Math.max(last[1], k1);
    else spans.push([k0, k1]);
  }
  for (const [a, b] of spans) {
    // long ranges in pieces of at most ~2 min: even load for the two processes, little lost when one stops
    const count = Math.ceil((b - a) / 4000);
    let from = a;
    for (let k = 1; k <= count; k++) {
      const ideal = a + ((b - a) * k) / count;
      const to = k === count ? b : keys.reduce((m, x) => (Math.abs(x - ideal) < Math.abs(m - ideal) ? x : m));
      if (to > from) pieces.push({part: c.part, file: `patch-${from}-${to}.mp4`, fromFrame: from, toFrame: to - 1});
      from = to;
    }
  }
}
const total = pieces.reduce((n, c) => n + c.toFrame - c.fromFrame + 1, 0);
const missing = pieces.filter((c) => has("redo") || !existsSync(join(dir, c.file)));
for (const c of pieces) console.log(`  part ${c.part}: ${mmss(c.fromFrame)}-${mmss(c.toFrame + 1)} (${c.toFrame - c.fromFrame + 1} frames)${missing.includes(c) ? "" : " ready"}`);
console.log(`${pieces.length} pieces, ${mmss(total)} of ${mmss(lastFrame)}; ${missing.length} to render`);
if (has("plan")) process.exit(0);

// ── render ───────────────────────────────────────────────────────────────────────────────────────────────
if (has("render") && missing.length) {
  const lanes: Piece[][] = missing.length > 1 ? [[], []] : [[]];
  const load = (l: Piece[]) => l.reduce((n, c) => n + c.toFrame - c.fromFrame + 1, 0);
  for (const c of [...missing].sort((x, y) => y.toFrame - y.fromFrame - (x.toFrame - x.fromFrame))) lanes.sort((x, y) => load(x) - load(y))[0].push(c);
  await Promise.all(
    lanes.map(
      async (jobs, k) => {
        // bundling at the same moment they spoil each other's webpack cache
        if (k) await new Promise((r) => setTimeout(r, 40_000 * k));
        return new Promise<void>((ok, bad) => {
          const f = join(dir, `patch-lane-${k + 1}.json`);
          writeFileSync(f, JSON.stringify(jobs.map((c) => ({...c, part: `${mmss(c.fromFrame)}`}))));
          const child = spawn(process.execPath, [p("scripts/remotion.ts"), "lane", id, `--jobs=${f}`], {
            cwd: p(),
            env: {...process.env, RENDER_CONCURRENCY: lanes.length > 1 ? "4" : "6"},
            stdio: "inherit",
          });
          child.on("close", (code) => (rmSync(f, {force: true}), code === 0 ? ok() : bad(new Error(`render process ${k + 1} stopped (exit ${code})`))));
        });
      },
    ),
  );
}

// ── check the seams ──────────────────────────────────────────────────────────────────────────────────────
if (has("check")) {
  for (const c of pieces) {
    const old = parts.find((x) => x.part === c.part)!;
    const file = join(dir, c.file);
    if (!existsSync(file)) die(`${c.file} is not rendered yet`);
    const n = c.toFrame - c.fromFrame + 1;
    const psnr = async (k: number) => {
      const seek = (f: number) => (f > 0 ? ["-ss", ((f - 0.5) / FPS).toFixed(4)] : []);
      const r = await run("ffmpeg", ["-hide_banner", "-nostats", ...seek(c.fromFrame - old.fromFrame + k), "-i", oldPart(old), ...seek(k), "-i", file, "-frames:v", "1", "-lavfi", "[0:v]setpts=0[a];[1:v]setpts=0[b];[a][b]psnr", "-an", "-f", "null", "-"], {timeoutMs: 60_000});
      return r.stderr.match(/average:(\S+)/)?.[1] ?? "?";
    };
    const [a, b] = await Promise.all([psnr(0), psnr(n - 1)]);
    const bad = (v: string, edge: boolean) => (!edge && v !== "inf" && !(Number(v) >= 30) ? "  <-- JUMP" : "");
    console.log(`  ${mmss(c.fromFrame)}: start ${a} dB${bad(a, c.fromFrame === old.fromFrame)} | end ${mmss(c.toFrame + 1)} ${b} dB${bad(b, c.toFrame === old.toFrame)}`);
  }
}

// ── put the pieces into the parts ────────────────────────────────────────────────────────────────────────
if (has("join")) {
  const audio = rangesOf("audio-lines");
  ensureDir(backupDir);
  const tmp = ensureDir(join(dir, "patch-tmp"));
  const ff = (args: string[]) => must("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {timeoutMs: 15 * 60_000});
  for (const c of has("full-only") ? [] : parts) {
    const mine = pieces.filter((x) => x.part === c.part).sort((x, y) => x.fromFrame - y.fromFrame);
    if (!mine.length) continue;
    for (const x of mine) if (!existsSync(join(dir, x.file))) die(`${x.file} is not rendered yet`);
    const src = join(backupDir, c.file);
    if (!existsSync(src)) copyFileSync(join(dir, c.file), src);
    const n = c.toFrame - c.fromFrame + 1;
    // cut the old part at the edges of the pieces (all of them keyframes)
    const cuts = [...new Set(mine.flatMap((x) => [x.fromFrame - c.fromFrame, x.toFrame + 1 - c.fromFrame]))].filter((f) => f > 0 && f < n).sort((x, y) => x - y);
    const edges = [0, ...cuts, n];
    if (cuts.length) await ff(["-i", src, "-map", "0:v:0", "-c", "copy", "-f", "segment", "-segment_times", cuts.map((f) => ((f - 0.5) / FPS).toFixed(5)).join(","), "-reset_timestamps", "1", join(tmp, `p${c.part}-%03d.mp4`)]);
    const list: string[] = [];
    for (let k = 0; k + 1 < edges.length; k++) {
      const fresh = mine.find((x) => x.fromFrame - c.fromFrame === edges[k]);
      const file = fresh ? join(dir, fresh.file) : join(tmp, `p${c.part}-${String(k).padStart(3, "0")}.mp4`);
      const len = (await packets(file)).length;
      if (len !== edges[k + 1] - edges[k]) die(`${file}: ${len} frames, expected ${edges[k + 1] - edges[k]}; ${c.file} left as it was`);
      const vOnly = join(tmp, `v${c.part}-${k}.mp4`);
      await ff(["-i", file, "-map", "0:v:0", "-c", "copy", "-video_track_timescale", "90000", vOnly]); // the last cut keeps another timescale otherwise
      list.push(`file '${vOnly.replace(/\\/g, "/")}'\nduration ${(len / FPS).toFixed(6)}`);
    }
    const listFile = join(tmp, `p${c.part}.txt`);
    writeFileSync(listFile, list.join("\n") + "\n");
    // sound: the old one, with the re-voiced sentences taken from the new piece
    let sound = src;
    const swaps = audio
      .filter(([a, b]) => a >= c.fromFrame && b <= c.toFrame + 1)
      .map(([a, b]) => ({a, b, x: mine.find((m) => m.fromFrame <= a && m.toFrame + 1 >= b) ?? die("--audio-lines must lie inside --lines")}));
    if (swaps.length) {
      const S = 48000 / FPS;
      const inputs = ["-i", src, ...swaps.flatMap((s) => ["-i", join(dir, s.x.file)])];
      const seg: string[] = [];
      let at = 0;
      swaps.forEach((s, k) => {
        seg.push(`[0:a]atrim=start_sample=${at * S}:end_sample=${(s.a - c.fromFrame) * S},asetpts=N/SR/TB[o${k}]`);
        seg.push(`[${k + 1}:a]atrim=start_sample=${(s.a - s.x.fromFrame) * S}:end_sample=${(s.b - s.x.fromFrame) * S},asetpts=N/SR/TB[n${k}]`);
        at = s.b - c.fromFrame;
      });
      seg.push(`[0:a]atrim=start_sample=${at * S},asetpts=N/SR/TB[tail]`);
      // inputs used more than once must be split
      const uses = swaps.length + 1;
      const split = `[0:a]asplit=${uses}${Array.from({length: uses}, (_, k) => `[s${k}]`).join("")}`;
      let u = 0;
      const graph = [split, ...seg.map((s) => (s.startsWith("[0:a]") ? s.replace("[0:a]", `[s${u++}]`) : s)), `${swaps.map((_, k) => `[o${k}][n${k}]`).join("")}[tail]concat=n=${swaps.length * 2 + 1}:v=0:a=1[a]`].join(";");
      sound = join(tmp, `a${c.part}.m4a`);
      await ff([...inputs, "-filter_complex", graph, "-map", "[a]", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-ac", "2", sound]);
    }
    const made = join(tmp, c.file);
    await ff(["-f", "concat", "-safe", "0", "-i", listFile, "-i", sound, "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-video_track_timescale", "90000", made]);
    const got = (await packets(made)).map((k) => k.f).sort((x, y) => x - y);
    const holes = got.filter((f, k) => k > 0 && f !== got[k - 1] + 1).length;
    if (got.length !== n || holes) die(`${c.file}: ${got.length}/${n} frames, ${holes} timing gaps; old part left as it was (${made})`);
    rmSync(join(dir, c.file));
    renameSync(made, join(dir, c.file));
    console.log(`  + ${c.file}: ${mine.length} piece(s) in, ${n} frames`);
  }
  try {
    rmSync(tmp, {recursive: true, force: true});
  } catch (e) {
    console.warn(`! ${tmp} could not be removed (${(e as Error).message})`); // open in some window: not a reason to stop
  }

  const full = join(out, `${id}.mp4`);
  const next = join(out, `${id}.patched.mp4`);
  const listFile = join(dir, "concat.txt");
  writeFileSync(listFile, parts.map((c) => `file '${c.file}'`).join("\n") + "\n");
  console.log("Joining the full video…");
  await ff(["-f", "concat", "-safe", "0", "-i", listFile, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", next]);
  const v = (await ffprobeJson(next)).streams.find((s: any) => s.codec_type === "video") as any;
  if (Number(v?.nb_frames) !== lastFrame) die(`full video has ${v?.nb_frames} frames, expected ${lastFrame}; old one kept, see ${next}`);
  renameSync(next, full);
  console.log(`+ ${full} (${(statSync(full).size / 1e9).toFixed(2)} GB). Next: bun scripts/normalize.ts ${id}, then bun scripts/encode.ts ${id}`);
}
