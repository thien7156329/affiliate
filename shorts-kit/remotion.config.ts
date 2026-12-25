import {Config} from "@remotion/cli/config";
import {enhanceRemotionFfmpegArgs, optimalConcurrency, preferredGlRenderer} from "./scripts/lib/hw_encode";

// Frames are piped as JPEG at quality 90 (faster than PNG, razor-sharp 1080p edges after H.264).
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(90);
Config.setOverwriteOutput(true);
Config.setCachingEnabled(true);
// yuv420p H.264 in BT.709 limited range: matches YouTube/TikTok upload spec on the first pass.
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");
Config.setColorSpace("bt709");
// Offload H.264 encoding to Apple Media Engine (VideoToolbox) / NVIDIA NVENC when available,
// and GPU compositing to Metal / Direct3D (ANGLE) with tuned tab concurrency.
Config.setHardwareAcceleration(process.env.HW_ENCODER === "cpu" ? "disable" : "if-possible");
const gl = preferredGlRenderer();
if (gl) Config.setChromiumOpenGlRenderer(gl);
Config.setConcurrency(optimalConcurrency());
Config.overrideFfmpegCommand(enhanceRemotionFfmpegArgs);
