/**
 * Cross-platform hardware H.264 encoder & Remotion runtime tuning (zero quality loss).
 *
 * - macOS (Apple Silicon / Intel): Apple Media Engine (`h264_videotoolbox`) + Metal (`--gl=angle`)
 * - Windows / Linux: auto-probes `h264_nvenc` → `h264_qsv` → `h264_amf` with a real 1-frame lavfi smoke test
 * - Fallback: `libx264` CPU (`crf 18`, fast preset) if no working hardware encoder is present
 *
 * Overrides via env vars:
 * - `HW_ENCODER=auto|cpu|videotoolbox|nvenc|qsv|amf`
 * - `RENDER_CONCURRENCY=<number or %>`
 * - `RENDER_GL=angle|swangle|swiftshader|angle-egl|egl|vulkan`
 * - `RENDER_X264_PRESET=superfast|veryfast|fast|medium`
 * - `VT_QUALITY=68` (VideoToolbox `-q:v`, 1..100, higher = crisper; 68 ≈ CRF 18)
 */
import {spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
import os from "node:os";
import {join} from "node:path";

export type HwEncoderName = "h264_videotoolbox" | "h264_nvenc" | "h264_qsv" | "h264_amf" | "libx264";

export type HwEncoderInfo = {
  encoder: HwEncoderName;
  label: string;
  isHardware: boolean;
  /** Video-only ffmpeg flags for crisp BT.709 H.264 High Profile encoding. */
  videoArgs: (opts?: {quality?: "high" | "fast"; preset?: string}) => string[];
};

const LABELS: Record<HwEncoderName, string> = {
  h264_videotoolbox: "Apple Media Engine (h264_videotoolbox)",
  h264_nvenc: "NVIDIA NVENC (h264_nvenc)",
  h264_qsv: "Intel Quick Sync (h264_qsv)",
  h264_amf: "AMD AMF (h264_amf)",
  libx264: "CPU (libx264)",
};

const vtQuality = (quality: "high" | "fast"): string => {
  const envQ = Number(process.env.VT_QUALITY);
  if (Number.isFinite(envQ) && envQ >= 40 && envQ <= 95) return String(Math.round(envQ));
  return quality === "fast" ? "65" : "68";
};

const buildVideoArgs = (encoder: HwEncoderName, opts?: {quality?: "high" | "fast"; preset?: string}): string[] => {
  const quality = opts?.quality ?? "high";
  switch (encoder) {
    case "h264_videotoolbox":
      return ["-c:v", "h264_videotoolbox", "-profile:v", "high", "-q:v", vtQuality(quality), "-allow_sw", "1"];
    case "h264_nvenc":
      return [
        "-c:v",
        "h264_nvenc",
        "-profile:v",
        "high",
        "-preset",
        quality === "fast" ? "p2" : "p4",
        "-rc",
        "vbr",
        "-cq",
        quality === "fast" ? "20" : "18",
        "-b:v",
        "0",
      ];
    case "h264_qsv":
      return ["-c:v", "h264_qsv", "-profile:v", "high", "-global_quality", quality === "fast" ? "20" : "18"];
    case "h264_amf":
      return [
        "-c:v",
        "h264_amf",
        "-profile:v",
        "high",
        "-quality",
        quality === "fast" ? "speed" : "balanced",
        "-rc",
        "cqp",
        "-qp_i",
        quality === "fast" ? "20" : "18",
        "-qp_p",
        quality === "fast" ? "20" : "18",
      ];
    case "libx264":
    default:
      return [
        "-c:v",
        "libx264",
        "-profile:v",
        "high",
        "-preset",
        opts?.preset ?? (quality === "fast" ? "superfast" : "veryfast"),
        "-crf",
        "18",
        "-x264-params",
        "colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off",
      ];
  }
};

/**
 * Resolve Remotion's own bundled compositor ffmpeg binary (e.g. FFmpeg 7.1), which may require a newer
 * GPU driver (NVENC 12.2 / Nvidia 551.76+) than ffmpeg-static (FFmpeg 6.x). Falls back to `fallback`.
 */
export const resolveRemotionFfmpeg = (repoRoot: string, fallback: string): string => {
  const pkg =
    process.platform === "win32"
      ? "@remotion/compositor-win32-x64-msvc"
      : process.platform === "darwin"
        ? process.arch === "arm64"
          ? "@remotion/compositor-darwin-arm64"
          : "@remotion/compositor-darwin-x64"
        : process.arch === "arm64"
          ? "@remotion/compositor-linux-arm64-gnu"
          : "@remotion/compositor-linux-x64-gnu";
  const exe = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
  const cand = join(repoRoot, "node_modules", ...pkg.split("/"), exe);
  return existsSync(cand) ? cand : fallback;
};

/** 256x256 grey JPEG. Remotion's own ffmpeg has no rawvideo and no lavfi input: probing with those always "failed" and hid a working GPU encoder. */
const PROBE_JPEG = Buffer.from("/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAg+Pkk+SVVVVVVVVWRdZGhoaGRkZGRoaGhwcHCDg4NwcHBoaHBwfHyDg4+Tj4eHg4eTk5ubm7q6srLZ2eD/////xABKAAEAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAEAEAAAAAAAAAAAAAAAAAAAAAEQEAAAAAAAAAAAAAAAAAAAAA/8AAEQgBAAEAAwEiAAIRAAMRAP/aAAwDAQACEQMRAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/9k=", "base64");

/** Encode one frame for real, to verify that the hardware encoder and its driver work with this ffmpeg binary. */
const probeWorkingEncoder = (ffmpegBin: string, encoder: HwEncoderName): boolean => {
  try {
    const args = [
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-c:v",
      "mjpeg",
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "-pix_fmt",
      "yuv420p",
      ...buildVideoArgs(encoder, {quality: "fast"}),
      "-f",
      "mp4",
      "-movflags",
      "frag_keyframe+empty_moov",
      "pipe:1",
    ];
    const r = spawnSync(ffmpegBin, args, {input: PROBE_JPEG, stdio: ["pipe", "ignore", "ignore"], timeout: 6000});
    return r.status === 0;
  } catch {
    return false;
  }
};

const _cache = new Map<string, HwEncoderInfo>();

export const detectHwH264Encoder = (ffmpegBin = "ffmpeg"): HwEncoderInfo => {
  const mode = (process.env.HW_ENCODER || "auto").trim().toLowerCase();
  const key = `${ffmpegBin}::${mode}`;
  const cached = _cache.get(key);
  if (cached) return cached;

  const make = (encoder: HwEncoderName): HwEncoderInfo => ({
    encoder,
    label: LABELS[encoder],
    isHardware: encoder !== "libx264",
    videoArgs: (opts) => buildVideoArgs(encoder, opts),
  });

  if (mode === "cpu" || mode === "libx264" || mode === "disable" || mode === "off") {
    const info = make("libx264");
    _cache.set(key, info);
    return info;
  }

  const candidates: HwEncoderName[] =
    mode === "videotoolbox"
      ? ["h264_videotoolbox"]
      : mode === "nvenc"
        ? ["h264_nvenc"]
        : mode === "qsv"
          ? ["h264_qsv"]
          : mode === "amf"
            ? ["h264_amf"]
            : process.platform === "darwin"
              ? ["h264_videotoolbox"]
              : ["h264_nvenc", "h264_qsv", "h264_amf"];

  for (const enc of candidates) {
    if (probeWorkingEncoder(ffmpegBin, enc)) {
      const info = make(enc);
      _cache.set(key, info);
      return info;
    }
  }

  const fallback = make("libx264");
  _cache.set(key, fallback);
  return fallback;
};

/**
 * Compute optimal Remotion tab concurrency from CPU cores & RAM (default Remotion uses only 50% of cores).
 * On a 12-core / 48 GB Apple M4 Pro → 10 tabs (vs 6 default). Override via `RENDER_CONCURRENCY`.
 */
export const optimalConcurrency = (): number | string => {
  const raw = process.env.RENDER_CONCURRENCY?.trim();
  if (raw) {
    if (raw.endsWith("%")) return raw;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 1) return Math.round(n);
  }
  const cpus = Math.max(2, os.cpus().length);
  const totalGb = os.totalmem() / 1024 ** 3;
  // Leave 2-3 cores free for macOS/Windows UI, Chromium GPU process & hardware encoder (cool & responsive!)
  const cpuTarget = cpus >= 12 ? Math.min(10, cpus - 3) : cpus >= 8 ? cpus - 2 : cpus >= 5 ? cpus - 1 : Math.max(2, Math.floor(cpus * 0.75));
  const ramCap = Math.max(2, Math.floor((totalGb - 4) / 1.5));
  return Math.max(2, Math.min(cpuTarget, ramCap));
};

/** Hardware GPU compositing in Chromium (Metal on macOS, Direct3D via ANGLE on Windows). */
export const preferredGlRenderer = (): "angle" | "swangle" | "swiftshader" | "angle-egl" | "egl" | "vulkan" | undefined => {
  const raw = process.env.RENDER_GL?.trim();
  if (raw === "angle" || raw === "swangle" || raw === "swiftshader" || raw === "angle-egl" || raw === "egl" || raw === "vulkan") {
    return raw;
  }
  if (process.platform === "darwin" || process.platform === "win32") return "angle";
  return undefined;
};

/**
 * Remotion `ffmpegOverride` / `Config.overrideFfmpegCommand` helper:
 * - Injects crisp constant-quality settings for `h264_videotoolbox` (`-q:v 68`) and `h264_nvenc` (`-cq 18`)
 *   so hardware acceleration NEVER falls back to FFmpeg's blurry low default bitrate.
 * - Uses fast `libx264` preset (`superfast`, keeping CRF 18) + BT.709 VUI tags on CPU fallback.
 */
export const enhanceRemotionFfmpegArgs = ({type, args}: {type: string; args: string[]}): string[] => {
  if (type !== "pre-stitcher" && type !== "stitcher") return args;
  const cvIdx = args.indexOf("-c:v");
  if (cvIdx < 0 || cvIdx + 1 >= args.length) return args;
  const enc = args[cvIdx + 1];
  if (enc === "copy") return args;

  const out = [...args];
  const hasFlag = (f: string) => out.includes(f);

  if (enc === "h264_videotoolbox") {
    const inject: string[] = [];
    if (!hasFlag("-profile:v")) inject.push("-profile:v", "high");
    if (!hasFlag("-q:v") && !hasFlag("-b:v")) inject.push("-q:v", vtQuality("high"));
    if (!hasFlag("-allow_sw")) inject.push("-allow_sw", "1");
    if (inject.length) out.splice(cvIdx + 2, 0, ...inject);
    return out;
  }

  if (enc === "h264_nvenc") {
    const inject: string[] = [];
    if (!hasFlag("-profile:v")) inject.push("-profile:v", "high");
    if (!hasFlag("-preset")) inject.push("-preset", "p4");
    if (!hasFlag("-rc") && !hasFlag("-b:v")) inject.push("-rc", "vbr", "-cq", "18", "-b:v", "0");
    if (inject.length) out.splice(cvIdx + 2, 0, ...inject);
    return out;
  }

  if (enc === "libx264") {
    const inject: string[] = [];
    if (!hasFlag("-profile:v")) inject.push("-profile:v", "high");
    if (!hasFlag("-preset")) inject.push("-preset", process.env.RENDER_X264_PRESET || "superfast");
    if (!hasFlag("-x264-params") && (hasFlag("-colorspace:v") || hasFlag("-colorspace"))) {
      inject.push("-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off");
    }
    if (inject.length) out.splice(cvIdx + 2, 0, ...inject);
    return out;
  }

  return out;
};
