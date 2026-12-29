/**
 * `bun run dev|still|render|cover|chapter <id>`: Remotion on one video's own entry.
 *
 *   dev <id>                         Studio on src/videos/<id>/entry.tsx
 *   still <id> [--frame=N] [--safe]  out/<id>/still-<N>.png (--safe draws the safe zones)
 *   render <id> [options]            out/<id>/<id>.mp4
 *     Long videos (>= 6 min) automatically render in ~5-minute chunks snapped to narration
 *     line boundaries (out-long/<id>/chunks/part-01.mp4 ...) and stitch via ffmpeg concat.
 *     Uses single-pass Webpack bundling + a shared Chromium instance across ALL chunks,
 *     GPU compositing (ANGLE/Metal/D3D), tuned concurrency, and hardware H.264 encoding
 *     (Apple Media Engine VideoToolbox / NVIDIA NVENC → libx264 fallback) with BT.709 tags.
 *     - --list-chunks                print the 5-minute chunk table and exit
 *     - --part=3 / --parts=2,4       re-render ONLY those part(s), reuse the rest, re-stitch
 *     - --from-line=A --to-line=B    re-render ONLY chunk(s) covering lines A..B (0-based)
 *     - --from-sec=A --to-sec=B      re-render ONLY chunk(s) covering seconds A..B
 *     - --chunk-min=5                target chunk length in minutes (default 5)
 *     - --resume                     keep existing chunks even if visual files changed
 *     - --force                      re-render ALL chunks from scratch
 *     - --no-chunk                   render as one single pass (legacy)
 *   cover <id> [--safe]              out/<id>/<id>-cover.png + .jpg (--safe → out/<id>/cover-safe.png)
 *
 * Every video registers the composition ids `Video` and `Cover`.
 */
import {spawn} from "node:child_process";
import {createHash} from "node:crypto";
import {existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync} from "node:fs";
import os from "node:os";
import {basename, join} from "node:path";
import {bundle} from "@remotion/bundler";
import {openBrowser, renderMedia, selectComposition} from "@remotion/renderer";
import {FPS} from "../src/shared/theme";
import {spokenEndSeconds, type Voice} from "../src/shared/timings";
import {detectHwH264Encoder, enhanceRemotionFfmpegArgs, optimalConcurrency, preferredGlRenderer, resolveRemotionFfmpeg} from "./lib/hw_encode";
import {loadNarration, voiceHash} from "./lib/narration";
import {die, ensureDir, flag, outDir, p, videoDir} from "./lib/paths";
import {duration, must, run, tool} from "./lib/proc";

const [mode, id] = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const MODES = ["dev", "still", "render", "cover", "chapter", "lane"];
if (mode === "dev" && !id) {
  await import("./preview");
  await new Promise(() => {});
}
if (!MODES.includes(mode) || !id) die(`usage: bun run ${MODES.join("|")} <id> [--frame=N] [--safe]`);
const entry = join(videoDir(id), "entry.tsx");
if (!existsSync(entry)) die(`no video "${id}": src/videos/${id}/entry.tsx does not exist`);
// Windows: node_modules/.bin/remotion is a .cmd shim that cannot take JSON args (--props={"safe":true}); run the CLI through node.
const remotionCli = process.platform === "win32" ? ["node", p("node_modules/@remotion/cli/remotion-cli.js")] : [p("node_modules/.bin/remotion")];
const runRemotion = (args: string[], opts: Parameters<typeof run>[2]) => run(remotionCli[0], [...remotionCli.slice(1), ...args], opts);
const relEntry = `src/videos/${id}/entry.tsx`;
const safe = flag("safe") !== undefined;
const MIN = 60_000;

// voice.json sanity: estimated or stale timing renders silently wrong
const voicePath = join(videoDir(id), "voice.json");
let voice: Voice | undefined;
if (existsSync(voicePath) && existsSync(join(videoDir(id), "narration.json"))) {
  voice = JSON.parse(readFileSync(voicePath, "utf8")) as Voice;
  const n = loadNarration(id);
  if (voice.estimated) {
    const msg = `voice.json is an estimate (no audio). Run \`bun run tts ${id}\` first.`;
    if (mode === "render" && flag("allow-estimated") === undefined) die(`${msg} (--allow-estimated to render anyway)`);
    console.warn(`! ${msg}`);
  } else if (voice.hash !== voiceHash(n)) {
    console.warn(`! narration.json changed since the last TTS: timing is stale. Run \`bun run tts ${id}\`.`);
  }
  if (voice.audio && !existsSync(p("public", voice.audio))) {
    die(`voice.json points at public/${voice.audio}, which does not exist. Run \`bun run tts ${id} --force\`.`);
  }
}

const remotion = async (args: string[], timeoutMs: number) => {
  const r = await runRemotion(args, {inherit: true, timeoutMs});
  if (r.timedOut) die(`remotion ${args[0]} timed out after ${timeoutMs / MIN} min`);
  if (r.code !== 0) die(`remotion ${args[0]} exited ${r.code}`);
};
const mustExist = (file: string, since: number) => {
  if (!existsSync(file) || statSync(file).mtimeMs < since || statSync(file).size === 0) {
    die(`${file} was not written (exit 0 is not proof). Re-run the renderer directly on a few frames to see the error.`);
  }
};

/**
 * Shared programmatic Remotion session: bundles ONCE and reuses ONE Chromium instance
 * across all chunks with hardware H.264 encoding (Media Engine / NVENC) + ANGLE GPU + tuned concurrency.
 */
const createRenderSession = async (entryAbsPath: string, inputProps: Record<string, unknown>) => {
  const concurrency = optimalConcurrency();
  const gl = preferredGlRenderer();
  const useHw = (process.env.HW_ENCODER || "auto").trim().toLowerCase() !== "cpu";
  // Probe Remotion's OWN bundled ffmpeg binary (not ffmpeg-static) so driver/API mismatches (e.g. NVENC 12.2 vs 12.1) cleanly fall back to libx264 instead of EPIPE!
  const remotionFfmpeg = resolveRemotionFfmpeg(p(), tool("ffmpeg"));
  const hwInfo = detectHwH264Encoder(remotionFfmpeg);
  const hwActive = useHw && hwInfo.isHardware;

  const t0 = Date.now();
  console.log(
    `[Render Engine] Bundling once | encoder: ${hwActive ? hwInfo.label : "CPU (libx264)"} | GPU: ${gl ?? "default"} | concurrency: ${concurrency}`,
  );
  const serveUrl = await bundle({
    entryPoint: entryAbsPath,
    publicDir: p("public"),
    enableCaching: true,
  });
  console.log(`[Render Engine] Bundle ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  let chromiumOptions: {gl?: ReturnType<typeof preferredGlRenderer>} = gl ? {gl} : {};
  let browser;
  try {
    browser = await openBrowser("chrome", {chromiumOptions});
  } catch (err: any) {
    if (gl) {
      console.warn(`! [Render Engine] Browser with gl=${gl} failed (${err?.message || err}); retrying with default GL`);
      chromiumOptions = {};
      browser = await openBrowser("chrome", {chromiumOptions});
    } else {
      throw err;
    }
  }

  const cleanup = async () => {
    try {
      await browser.close({silent: true});
    } catch {}
    try {
      // the bundle (with its own 1.4 GB copy of public/) is only for this run; left behind they filled drive C
      if (basename(serveUrl).startsWith("remotion-webpack-bundle-")) rmSync(serveUrl, {recursive: true, force: true});
    } catch {}
  };
  const onSig = () => {
    void cleanup().finally(() => process.exit(130));
  };
  process.once("SIGINT", onSig);
  process.once("SIGTERM", onSig);

  const composition = await selectComposition({
    serveUrl,
    id: "Video",
    inputProps,
    puppeteerInstance: browser,
    chromiumOptions,
  });

  const renderRange = async (opts: {
    outputLocation: string;
    frameRange?: [number, number];
    scale?: number;
    crf?: number;
    label: string;
  }) => {
    const startMs = Date.now();
    const total = opts.frameRange ? opts.frameRange[1] - opts.frameRange[0] + 1 : composition.durationInFrames;
    let lastPct = -10;
    let lastLogMs = 0;

    // Remotion disables hardware acceleration if explicit `crf` is passed; only enable hwAccel when Remotion's own ffmpeg passed the hardware probe.
    const explicitCrf = opts.crf !== undefined && Number.isFinite(opts.crf) ? opts.crf : undefined;
    const hwAccel = hwActive && explicitCrf === undefined ? "if-possible" : "disable";

    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      pixelFormat: "yuv420p",
      imageFormat: "jpeg",
      jpegQuality: 90,
      colorSpace: "bt709",
      overwrite: true,
      inputProps,
      outputLocation: opts.outputLocation,
      puppeteerInstance: browser,
      chromiumOptions,
      concurrency,
      hardwareAcceleration: hwAccel,
      ...(explicitCrf !== undefined ? {crf: explicitCrf} : {}),
      ...(opts.scale && opts.scale !== 1 ? {scale: opts.scale} : {}),
      ...(opts.frameRange ? {frameRange: opts.frameRange} : {}),
      ffmpegOverride: enhanceRemotionFfmpegArgs,
      onProgress: ({renderedFrames, encodedFrames, progress}) => {
        const pct = Math.floor(progress * 100);
        const now = Date.now();
        if (pct >= lastPct + 10 || (now - lastLogMs >= 8000 && pct > lastPct)) {
          lastPct = pct;
          lastLogMs = now;
          const elapsed = Math.max(0.1, (now - startMs) / 1000);
          const fpsNow = renderedFrames / elapsed;
          const remSec = fpsNow > 0.1 ? Math.max(0, (total - renderedFrames) / fpsNow) : 0;
          console.log(
            `    ${opts.label}: ${String(pct).padStart(3)}% | rendered ${renderedFrames}/${total} (encoded ${encodedFrames}) | ${fpsNow.toFixed(1)} fps | ETA ${fmtMMSS(remSec)}`,
          );
        }
      },
    });
    const secs = (Date.now() - startMs) / 1000;
    console.log(`    ${opts.label}: done ${total} frames in ${secs.toFixed(1)}s (${(total / Math.max(0.1, secs)).toFixed(1)} fps avg)`);
  };

  const close = async () => {
    process.off("SIGINT", onSig);
    process.off("SIGTERM", onSig);
    await cleanup();
  };

  return {renderRange, close};
};

type ChunkDef = {
  part: number;
  file: string;
  fromFrame: number;
  toFrame: number;
  fromSec: number;
  toSec: number;
  fromLine: number;
  toLine: number;
};
type ChunkManifest = {
  version: number;
  fps: number;
  totalFrames: number;
  voiceHash: string;
  visualHash: string;
  chunkMin: number;
  chunks: (ChunkDef & {renderedAt?: string; bytes?: number})[];
};

const fmtMMSS = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Hash the video's visual source files so plain `bun run render` knows whether cached chunks are still current. */
const computeVisualHash = (vid: string): string => {
  const h = createHash("sha1");
  const vDir = videoDir(vid);
  for (const name of ["Video.tsx", "World.tsx", "backdrops.json", "sfx.json", "ambience.json", "scenes.tsx"]) {
    const fp = join(vDir, name);
    if (existsSync(fp)) h.update(name).update(readFileSync(fp));
  }
  return h.digest("hex").slice(0, 16);
};

/**
 * Split a long video into ~chunkMin-minute segments, snapping every cut cleanly onto a narration
 * line boundary (natural silence between sentences). Merges any short trailing remainder (< 90 s)
 * into the previous chunk so there is never a tiny leftover final part.
 */
const planChunks = (v: Voice, chunkMin: number): ChunkDef[] => {
  const totalSec = spokenEndSeconds(v);
  const totalFrames = Math.max(1, Math.ceil(totalSec * FPS));
  const targetSec = Math.max(60, chunkMin * 60);
  const minTailSec = Math.min(90, targetSec * 0.35);
  const lines = v.lines ?? [];
  const chunks: ChunkDef[] = [];

  let part = 1;
  let startLine = 0;
  let fromFrame = 0;
  let chunkStartSec = 0;

  while (fromFrame < totalFrames) {
    let cutLine = lines.length;
    let cutFrame = totalFrames;

    for (let j = startLine + 1; j < lines.length; j++) {
      const t = lines[j].start;
      if (t - chunkStartSec >= targetSec && totalSec - t >= minTailSec) {
        cutLine = j;
        cutFrame = Math.min(totalFrames, Math.max(fromFrame + 1, Math.round(t * FPS)));
        break;
      }
    }

    const toFrame = cutFrame - 1;
    chunks.push({
      part,
      file: `part-${String(part).padStart(2, "0")}.mp4`,
      fromFrame,
      toFrame,
      fromSec: fromFrame / FPS,
      toSec: (toFrame + 1) / FPS,
      fromLine: startLine,
      toLine: Math.max(startLine, cutLine - 1),
    });

    if (cutFrame >= totalFrames) break;
    part++;
    startLine = cutLine;
    fromFrame = cutFrame;
    chunkStartSec = fromFrame / FPS;
  }

  return chunks;
};

const out = ensureDir(outDir(id));
const started = Date.now() - 1000;
const inputProps = {safe};
const props = JSON.stringify(inputProps);

if (mode === "dev") {
  const r = await runRemotion(["studio", relEntry], {inherit: true, timeoutMs: 24 * 60 * MIN});
  process.exit(r.code);
}

if (mode === "still") {
  const f = flag("frame");
  const frame = typeof f === "string" ? Number(f) : 0;
  if (!Number.isInteger(frame) || frame < 0) die(`--frame must be a frame number, got "${f}"`);
  const file = join(out, `still-${frame}.png`);
  await remotion(["still", relEntry, "Video", file, `--frame=${frame}`, `--props=${props}`], 30 * MIN);
  mustExist(file, started);
  console.log(`+ out/${id}/still-${frame}.png${safe ? " (safe-zone overlay on)" : ""}. Open it and look (§7).`);
}

if (mode === "render") {
  const file = join(out, `${id}.mp4`);
  const noChunk = flag("no-chunk") !== undefined;
  const listOnly = flag("list-chunks") !== undefined;
  const forceAll = flag("force") !== undefined;
  const resumeOnly = flag("resume") !== undefined;
  const chunkMinRaw = Number(flag("chunk-min") ?? process.env.RENDER_CHUNK_MIN ?? 5);
  const chunkMin = Number.isFinite(chunkMinRaw) && chunkMinRaw >= 1 ? chunkMinRaw : 5;
  const totalSec = voice ? spokenEndSeconds(voice) : 0;
  const useChunked = Boolean(voice && !noChunk && totalSec >= chunkMin * 60 + 60);

  if (listOnly) {
    if (!voice) die(`voice.json not found for ${id}`);
    const chunksDir = join(out, "chunks");
    const chunks = planChunks(voice!, chunkMin);
    console.log(`Chunks for ${id} (${fmtMMSS(totalSec)}, ${chunks.length} parts × ~${chunkMin} min):`);
    for (const c of chunks) {
      const pFile = join(chunksDir, c.file);
      const cached = existsSync(pFile) && statSync(pFile).size > 0;
      const mb = cached ? `${(statSync(pFile).size / 1e6).toFixed(1)} MB` : "missing";
      console.log(
        `  Part ${String(c.part).padStart(2, " ")} (${c.file}): ${fmtMMSS(c.fromSec)}–${fmtMMSS(c.toSec)} | lines ${c.fromLine}..${c.toLine} | frames ${c.fromFrame}-${c.toFrame} | ${cached ? `cached (${mb})` : mb}`,
      );
    }
    process.exit(0);
  }

  if (!useChunked) {
    const session = await createRenderSession(entry, inputProps);
    try {
      await session.renderRange({outputLocation: file, label: `[Render ${id}]`});
    } finally {
      await session.close();
    }
    mustExist(file, started);
  } else {
    const chunksDir = ensureDir(join(out, "chunks"));
    const manifestPath = join(chunksDir, "manifest.json");
    const prevManifest: ChunkManifest | null = existsSync(manifestPath)
      ? (() => {
          try {
            return JSON.parse(readFileSync(manifestPath, "utf8")) as ChunkManifest;
          } catch {
            return null;
          }
        })()
      : null;

    const planned = planChunks(voice!, chunkMin);
    const totalFrames = Math.ceil(totalSec * FPS);
    const vHash = voice!.hash ?? "";
    const visHash = computeVisualHash(id);

    // Parse explicit targeted re-render selectors (--part, --parts, --from-line/--to-line, --from-sec/--to-sec)
    const explicitParts = new Set<number>();
    const partFlag = flag("part");
    const partsFlag = flag("parts");
    if (typeof partFlag === "string") {
      for (const s of partFlag.split(",")) {
        const n = Number(s.trim());
        if (Number.isInteger(n) && n >= 1) explicitParts.add(n);
      }
    }
    if (typeof partsFlag === "string") {
      for (const s of partsFlag.split(",")) {
        const n = Number(s.trim());
        if (Number.isInteger(n) && n >= 1) explicitParts.add(n);
      }
    }
    const fromLineFlag = flag("from-line");
    const toLineFlag = flag("to-line");
    if (typeof fromLineFlag === "string") {
      const a = Number(fromLineFlag);
      const b = typeof toLineFlag === "string" ? Number(toLineFlag) : a;
      if (Number.isFinite(a) && Number.isFinite(b)) {
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        for (const c of planned) {
          if (c.toLine >= lo && c.fromLine <= hi) explicitParts.add(c.part);
        }
      }
    }
    const fromSecFlag = flag("from-sec");
    const toSecFlag = flag("to-sec");
    if (typeof fromSecFlag === "string") {
      const a = Number(fromSecFlag);
      const b = typeof toSecFlag === "string" ? Number(toSecFlag) : a;
      if (Number.isFinite(a) && Number.isFinite(b)) {
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        for (const c of planned) {
          if (c.toSec >= lo && c.fromSec <= hi) explicitParts.add(c.part);
        }
      }
    }
    const hasExplicitTarget = explicitParts.size > 0;

    // Bootstrap untouched chunks from an existing full `<id>.mp4` if a user targets a specific
    // part/line on an already-rendered video that did not have chunks/ yet (saves hours!).
    let canBootstrapFromFull = false;
    if (hasExplicitTarget && !forceAll && existsSync(file) && statSync(file).size > 0) {
      const existingDur = await duration(file).catch(() => NaN);
      if (Number.isFinite(existingDur) && Math.abs(existingDur - totalSec) <= 2.0) {
        canBootstrapFromFull = true;
      }
    }

    const prevMap = new Map<number, ChunkManifest["chunks"][number]>();
    if (prevManifest && prevManifest.voiceHash === vHash && prevManifest.totalFrames === totalFrames) {
      for (const c of prevManifest.chunks) prevMap.set(c.part, c);
    }
    const visualsChanged = Boolean(prevManifest && prevManifest.visualHash !== visHash);

    console.log(
      `[Chunked Render] ${id}: ${planned.length} parts (~${chunkMin} min each, ${totalFrames} frames total)${
        hasExplicitTarget ? ` | targeted parts: ${[...explicitParts].sort((a, b) => a - b).join(", ")}` : ""
      }`,
    );

    const hw = detectHwH264Encoder(tool("ffmpeg"));
    let session: Awaited<ReturnType<typeof createRenderSession>> | null = null;
    const manifestEntries: ChunkManifest["chunks"] = [];

    // Two render processes side by side: one Chrome alone leaves part of the CPU and GPU idle
    // (GTX 970 + 8 threads: 12.5 fps with 1 process x 6 tabs, 15.2 fps with 2 x 4). RENDER_LANES=1 turns it off.
    const lanesEnv = Number(process.env.RENDER_LANES);
    const lanes = Number.isInteger(lanesEnv) && lanesEnv >= 1 ? lanesEnv : os.cpus().length >= 8 && os.totalmem() / 1024 ** 3 >= 15 ? 2 : 1;
    const todo = planned.filter((c) => {
      const f = join(chunksDir, c.file);
      const prev = prevMap.get(c.part);
      const good = existsSync(f) && statSync(f).size > 0 && Boolean(prev && prev.fromFrame === c.fromFrame && prev.toFrame === c.toFrame);
      if (forceAll) return true;
      if (hasExplicitTarget) return explicitParts.has(c.part) || (!good && !canBootstrapFromFull);
      return !good || (visualsChanged && !resumeOnly);
    });
    const laneDone = new Map<number, Promise<void>>();
    const laneProcs: ReturnType<typeof spawn>[] = [];
    if (lanes > 1 && todo.length > 1) {
      const settle = new Map<number, {ok: () => void; bad: (e: Error) => void}>();
      for (const c of todo) {
        const pr = new Promise<void>((ok, bad) => settle.set(c.part, {ok, bad}));
        pr.catch(() => {}); // reported where it is awaited
        laneDone.set(c.part, pr);
      }
      const n = Math.min(lanes, todo.length);
      const tabs = process.env.RENDER_CONCURRENCY || String(Math.max(2, Math.round(os.cpus().length / n)));
      console.log(`[Render Engine] ${n} render processes × ${tabs} tabs`);
      for (let k = 0; k < n; k++) {
        const mine = todo.filter((_, i) => i % n === k);
        const jobs = join(chunksDir, `lane-${k + 1}.json`);
        writeFileSync(jobs, JSON.stringify(mine));
        const child = spawn(process.execPath, [process.argv[1], "lane", id, `--jobs=${jobs}`, ...(safe ? ["--safe"] : [])], {
          cwd: process.cwd(),
          env: {...process.env, RENDER_CONCURRENCY: tabs},
          stdio: ["ignore", "pipe", "inherit"],
        });
        laneProcs.push(child);
        let buf = "";
        child.stdout!.on("data", (d) => {
          buf += d;
          const rows = buf.split("\n");
          buf = rows.pop() ?? "";
          for (const row of rows) {
            const m = row.match(/^@@done (\d+)/);
            if (m) settle.get(Number(m[1]))?.ok();
            else console.log(row);
          }
        });
        child.on("close", (code) => {
          for (const c of mine) settle.get(c.part)?.bad(new Error(`render process ${k + 1} stopped (exit ${code}) before ${c.file} was finished`));
        });
      }
    }

    try {
      for (const c of planned) {
        const partPath = join(chunksDir, c.file);
        const prev = prevMap.get(c.part);
        const fileOk = existsSync(partPath) && statSync(partPath).size > 0;
        const boundsMatch = Boolean(prev && prev.fromFrame === c.fromFrame && prev.toFrame === c.toFrame);

        let shouldRender = false;
        if (forceAll) {
          shouldRender = true;
        } else if (hasExplicitTarget) {
          if (explicitParts.has(c.part)) {
            shouldRender = true;
          } else if (!fileOk || !boundsMatch) {
            if (canBootstrapFromFull) {
              // Fast-slice untouched part from existing full MP4 using hardware encoder instead of re-rendering in Chrome
              console.log(`  [Slice] ${c.file} (${fmtMMSS(c.fromSec)}–${fmtMMSS(c.toSec)}) from existing ${id}.mp4 (${hw.label})…`);
              const segDur = (c.toFrame - c.fromFrame + 1) / FPS;
              await must(
                "ffmpeg",
                [
                  "-hide_banner", "-loglevel", "error", "-y",
                  "-ss", c.fromSec.toFixed(6), "-i", file, "-t", segDur.toFixed(6),
                  ...hw.videoArgs({quality: "high", preset: "fast"}),
                  "-r", String(FPS), "-pix_fmt", "yuv420p",
                  "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                  "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
                  partPath,
                ],
                {timeoutMs: 10 * MIN},
              );
              shouldRender = false;
            } else {
              shouldRender = true;
            }
          }
        } else {
          // Default `bun run render <id>`: skip valid cached chunks (auto-resume on crash);
          // re-render all if visual files changed unless --resume is specified.
          shouldRender = !fileOk || !boundsMatch || (visualsChanged && !resumeOnly);
        }

        if (shouldRender) {
          if (!laneDone.has(c.part) && !session) session = await createRenderSession(entry, inputProps);
          const partStart = laneDone.has(c.part) ? started : Date.now() - 1000;
          console.log(
            `  [Render ${c.part}/${planned.length}] ${c.file} (${fmtMMSS(c.fromSec)}–${fmtMMSS(c.toSec)} | lines ${c.fromLine}..${c.toLine} | frames ${c.fromFrame}-${c.toFrame})`,
          );
          if (laneDone.has(c.part)) await laneDone.get(c.part);
          else
            await session!.renderRange({
              outputLocation: partPath,
              frameRange: [c.fromFrame, c.toFrame],
              label: `Part ${c.part}/${planned.length}`,
            });
          mustExist(partPath, partStart);
        } else {
          console.log(`  [Cached ${c.part}/${planned.length}] ${c.file} (${fmtMMSS(c.fromSec)}–${fmtMMSS(c.toSec)} | skipped)`);
        }

        manifestEntries.push({
          ...c,
          renderedAt: shouldRender ? new Date().toISOString() : (prev?.renderedAt ?? new Date().toISOString()),
          bytes: statSync(partPath).size,
        });

        // Persist manifest after every part so a crash/stop never loses completed progress!
        const partialManifest: ChunkManifest = {
          version: 1,
          fps: FPS,
          totalFrames,
          voiceHash: vHash,
          visualHash: visHash,
          chunkMin,
          chunks: manifestEntries,
        };
        writeFileSync(manifestPath, JSON.stringify(partialManifest, null, 2) + "\n");
      }
    } finally {
      if (session) await session.close();
      if (manifestEntries.length < planned.length) for (const c of laneProcs) if (c.exitCode === null) c.kill();
    }

    // Stitch all parts with instant video stream-copy (-c:v copy) + clean gapless AAC audio track
    const concatList = join(chunksDir, "concat.txt");
    writeFileSync(concatList, planned.map((c) => `file '${c.file}'`).join("\n") + "\n");
    console.log(`[Concat] Joining ${planned.length} chunks into out/${id}/${id}.mp4…`);
    const concatStart = Date.now() - 1000;
    await must(
      "ffmpeg",
      [
        "-hide_banner", "-loglevel", "error", "-y",
        "-f", "concat", "-safe", "0", "-i", concatList,
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        file,
      ],
      {timeoutMs: 15 * MIN},
    );
    mustExist(file, concatStart);
  }

  const got = await duration(file);
  const want = voice ? Math.ceil(spokenEndSeconds(voice) * FPS) / FPS : NaN;
  console.log(`+ out/${id}/${id}.mp4  ${got.toFixed(2)} s${voice ? ` (voice ${spokenEndSeconds(voice).toFixed(2)} s ≈ ${want.toFixed(2)} s)` : ""}`);
  if (voice && Math.abs(got - want) > 0.5) console.warn(`! duration differs from voice end by ${(got - want).toFixed(2)} s`);
  console.log(`  Next: pull frames from the mp4 and look, then \`bun run normalize ${id}\`.`);
}

if (mode === "lane") {
  // internal: one of the parallel render processes started by `render`
  const jobs = JSON.parse(readFileSync(String(flag("jobs")), "utf8")) as ChunkDef[];
  const session = await createRenderSession(entry, inputProps);
  try {
    for (const c of jobs) {
      const target = join(out, "chunks", c.file);
      const tmp = target.replace(/\.mp4$/, ".new.mp4");
      await session.renderRange({outputLocation: tmp, frameRange: [c.fromFrame, c.toFrame], label: `Part ${c.part}`});
      renameSync(tmp, target);
      console.log(`@@done ${c.part}`);
    }
  } finally {
    await session.close();
  }
  process.exit(0);
}

if (mode === "chapter") {
  // bun run chapter <id> --from=<sec> --to=<sec> --n=<k>: draft of one time range → <out>/chapters/ch<k>.mp4 (for review)
  const fromS = Number(flag("from") ?? 0);
  const toS = Number(flag("to") ?? 0);
  const n = String(flag("n") ?? "1").padStart(2, "0");
  if (!Number.isFinite(fromS) || !Number.isFinite(toS) || toS <= fromS) die("--from=<sec> --to=<sec> are required (to > from)");
  const dir = ensureDir(join(out, "chapters"));
  const file = join(dir, `ch${n}.mp4`);
  const f0 = Math.max(0, Math.floor(fromS * FPS));
  // never past the last frame of the composition (the final chapter ends at the voice end)
  const lastFrame = voice ? Math.ceil(spokenEndSeconds(voice) * FPS) - 1 : Infinity;
  const f1 = Math.min(Math.ceil(toS * FPS) - 1, lastFrame);
  const scaleRaw = Number(process.env.CHAPTER_SCALE || 1);
  const scale = Number.isFinite(scaleRaw) && scaleRaw > 0 ? scaleRaw : 1;
  const crfEnv = process.env.CHAPTER_CRF ? Number(process.env.CHAPTER_CRF) : undefined;
  const session = await createRenderSession(entry, inputProps);
  try {
    await session.renderRange({
      outputLocation: file,
      frameRange: [f0, f1],
      scale,
      crf: crfEnv,
      label: `[Chapter ch${n}]`,
    });
  } finally {
    await session.close();
  }
  mustExist(file, started);
  console.log(`+ ${file}  frames ${f0}-${f1} (review copy)`);
}

if (mode === "cover") {
  const png = join(out, safe ? "cover-safe.png" : `${id}-cover.png`);
  await remotion(["still", relEntry, "Cover", png, `--props=${props}`], 30 * MIN);
  mustExist(png, started);
  if (safe) {
    console.log(`+ out/${id}/cover-safe.png (overlay on, not for upload)`);
  } else {
    const jpg = join(out, `${id}-cover.jpg`);
    // -q:v 2 ≈ JPEG quality 92; 4:4:4 keeps text edges clean
    await must("ffmpeg", ["-v", "error", "-y", "-i", png, "-pix_fmt", "yuvj444p", "-q:v", "2", jpg], {timeoutMs: 60_000});
    console.log(`+ out/${id}/${id}-cover.png and .jpg. Check it at 200 px wide (sk-handoff, §10).`);
  }
}
