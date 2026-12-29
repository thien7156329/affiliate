/**
 * Affiliate MCP Server
 * ─────────────────────────────────────────────────────────
 * Flow: Gemini/Veo → upload_video() → save_metadata() → publish_tiktok()
 *
 * MCP Tools:
 *   - upload_video    : Download video từ URL → Upload lên AWS S3
 *   - save_metadata   : Lưu metadata video vào JSON local
 *   - publish_tiktok  : Publish video lên TikTok (mock mode mặc định)
 *
 * REST Endpoints:
 *   GET  /health            - Health check
 *   GET  /api/videos        - Lấy danh sách video metadata
 *   GET  /api/videos/:id    - Lấy metadata theo ID
 *   DELETE /api/videos/:id  - Xóa metadata
 *   POST /mcp               - MCP StreamableHTTP endpoint
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import axios from "axios";
import fs from "fs/promises";
import {
  existsSync,
  createWriteStream,
  mkdirSync,
  readdirSync,
  rmSync,
  unlinkSync,
  readFileSync,
  writeFileSync,
  statSync,
  renameSync,
} from "fs";
import { execSync, execFileSync } from "child_process";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { gzip } from "zlib";

const require = createRequire(import.meta.url);
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  S3Client,
  PutObjectCommand,
  HeadBucketCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Upload } from "@aws-sdk/lib-storage";
import { Readable } from "stream";
import { z } from "zod";
import {
  generateVideoPrompt,
  generateVideoDescriptionVi,
  callGeminiText,
  generatePromptsWithAiConsensus,
  sendSessionFeedback,
} from "./promptGenerator.js";
import { getActiveAiInfo } from "./aiModelConfig.js";
import {
  generateVeoVideo,
  ensureChromeRunning,
  toHostPath,
  getRightSideBounds,
} from "./veoAutomation.js";
import puppeteer from "puppeteer";
import http2 from "http2";
import { concatenateVideos } from "./subtitleGenerator.js";
import {
  loadCharacters,
  upsertCharacter,
  deleteCharacter,
} from "./characterRegistry.js";
import { analyzeVideoDialogueTimestamps } from "./videoAnalyzer.js";
import { generateMultiVoiceDialogueAudio } from "./multiVoiceSynthesizer.js";
import { muxTimestampedAudioSegments } from "./audioVideoMuxer.js";
import {
  runPipelineForProduct,
  runAllProducts,
  loadProducts,
  getPipelineStatus,
  startScheduler,
  parseTextPromptToObj,
} from "./scheduler.js";
import {
  findProductById as dbFindProduct,
  createProduct as dbCreateProduct,
  updateProduct as dbUpdateProduct,
  deleteProduct as dbDeleteProduct,
  loadProductsPaginated as dbLoadProductsPaginated,
  loadAllProducts as dbLoadAllProducts,
} from "./database.js";
import { startChromeBridge } from "./chromeBridge.js";
import { initS3Cleanup, cleanupDeleted, cleanupReplaced } from "./s3Cleanup.js";
import {
  getYoutubeStatus,
  saveYoutubeConfig,
  getYoutubeAuthUrl,
  handleYoutubeAuthCallback,
  disconnectYoutube,
  uploadVideoToYouTube,
  updateVideoThumbnail,
  listYoutubePlaylists,
  createYoutubePlaylist,
  normalizePlaylistTitleByFormat,
} from "./youtubeService.js";
import { adoptNewRender, pinVersion, requestedPartFile } from "./partVersions.js";
import { sceneSeconds } from "./sceneTiming.js";
import {
  getFacebookStatus,
  saveFacebookConfig,
  uploadVideoToFacebook,
  getFacebookConfig,
} from "./facebookService.js";
import {
  registerShortsStudioRoutes,
  isStudioVideo,
} from "./shortsStudioRoutes.js";
import { registerStoryAssetRoutes } from "./storyAssetRoutes.js";
import { registerDbSyncRoutes, scheduleDbPush } from "./dbSyncService.js";
import { readVideoList, writeVideoList } from "./videoListStore.js";
import { registerMediaSync, getRemoteJobFiles, readRemoteActiveVersions, hydrateJob, deleteRemoteJobFile } from "./mediaSyncService.js";
import {
  initFlowQuotaSync,
  getFlowQuotaStatus,
  getFlowQuotaStatusSynced,
  checkFlowQuotaAvailableSynced,
  estimateFlowModelCost,
} from "./flowQuotaService.js";

// ─── Process Error Handlers (Prevents nodemon crashes on network ECONNRESET) ──
process.on("uncaughtException", (err: any) => {
  if (
    err?.code === "ECONNRESET" ||
    err?.message?.includes("aborted") ||
    err?.message?.includes("socket")
  ) {
    console.warn(
      `⚠️ [Server] Handled socket/network ECONNRESET error (preventing crash): ${err.message}`,
    );
  } else {
    console.error("⚠️ [Server] Uncaught Exception:", err);
  }
});

process.on("unhandledRejection", (reason: any) => {
  console.warn("⚠️ [Server] Unhandled Rejection:", reason?.message || reason);
});

// ─── Constants ────────────────────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const METADATA_FILE = path.join(DATA_DIR, "metadata.json");

const PORT = parseInt(process.env.PORT || "3400");
const S3_BUCKET = process.env.S3_BUCKET_NAME || "";
const S3_PREFIX = process.env.S3_KEY_PREFIX || "videos/";
const IS_MOCK_TIKTOK =
  !process.env.TIKTOK_API_KEY || process.env.TIKTOK_API_KEY === "mock";

// ─── Types ────────────────────────────────────────────────────────────────────
interface VideoMetadata {
  id: string;
  title: string;
  product_name?: string;
  description?: string;
  prompt?: string;
  tags: string[];
  source_url?: string;
  s3_url: string;
  s3_bucket?: string;
  s3_key?: string;
  local_path?: string;
  stream_url?: string;
  size_bytes?: number;
  tiktok_video_id?: string;
  tiktok_status?: "published" | "mock" | "failed";
  thumbnail_url?: string;
  images?: string[];
  caption?: string;
  description_vi?: string;
  created_at: string;
  updated_at: string;
}

// ─── AWS S3 Client ────────────────────────────────────────────────────────────
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "ap-southeast-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// ─── FFmpeg & Thumbnail Helpers ──────────────────────────────────────────────
function getFfmpegCmd(): string {
  try {
    const ffmpegStatic = require("ffmpeg-static");
    if (ffmpegStatic && existsSync(ffmpegStatic)) return ffmpegStatic;
  } catch {}
  if (existsSync("/opt/homebrew/bin/ffmpeg")) return "/opt/homebrew/bin/ffmpeg";
  if (existsSync("/usr/local/bin/ffmpeg")) return "/usr/local/bin/ffmpeg";
  return "ffmpeg";
}

function extractVideoThumbnailSync(
  videoPath: string,
  outputPath: string,
): boolean {
  try {
    const ffmpeg = getFfmpegCmd();
    // No shell: "2>/dev/null" is invalid in cmd.exe, so on Windows every call failed and was retried
    // on each request (a blocking execSync per video per poll → the server spun at 100% CPU).
    execFileSync(
      ffmpeg,
      [
        "-y",
        "-ss",
        "00:00:01",
        "-i",
        videoPath,
        "-vframes",
        "1",
        "-vf",
        "scale='min(960,iw)':-2",
        "-q:v",
        "4",
        outputPath,
      ],
      { stdio: "ignore", timeout: 30_000 },
    );
    return existsSync(outputPath);
  } catch (err: any) {
    console.warn(
      `⚠️ [Thumbnail] Extraction failed for ${videoPath}: ${err.message}`,
    );
    return false;
  }
}

// ─── Metadata Storage Helpers ─────────────────────────────────────────────────
async function ensureDataDir(): Promise<void> {
  if (!existsSync(DATA_DIR)) {
    await fs.mkdir(DATA_DIR, { recursive: true });
    console.log(`📂 Created data directory: ${DATA_DIR}`);
  }
}

const DELETED_VIDEOS_FILE = path.resolve(DATA_DIR, "deleted_videos.json");

function loadDeletedVideoPaths(): Set<string> {
  try {
    if (existsSync(DELETED_VIDEOS_FILE)) {
      const raw = readFileSync(DELETED_VIDEOS_FILE, "utf-8");
      return new Set(JSON.parse(raw));
    }
  } catch {}
  return new Set();
}

function markVideoPathDeleted(p: string): void {
  try {
    const set = loadDeletedVideoPaths();
    set.add(p);
    writeFileSync(
      DELETED_VIDEOS_FILE,
      JSON.stringify(Array.from(set), null, 2),
      "utf-8",
    );
  } catch {}
}

async function syncLocalDownloadsToMetadata(
  existingList: VideoMetadata[],
): Promise<VideoMetadata[]> {
  const downloadsDir = path.resolve(__dirname, "../data/downloads");
  if (!existsSync(downloadsDir)) return existingList;

  const deletedPaths = loadDeletedVideoPaths();
  let modified = false;
  let list = [...existingList];

  // 1. DEDUPLICATION STEP:
  // If an official pipeline entry (id not starting with vid_sync_) exists for a video,
  // purge any duplicate vid_sync_ entry that was prematurely registered while the pipeline was uploading/processing.
  const officialEntries = list.filter(
    (item) => !item.id.startsWith("vid_sync_"),
  );
  const deduplicatedList: VideoMetadata[] = [];

  for (const item of list) {
    if (item.id.startsWith("vid_sync_")) {
      const itemBase = item.local_path
        ? path.basename(item.local_path)
        : item.s3_url
          ? path.basename(item.s3_url)
          : "";

      const matchingOfficial = officialEntries.find((off) => {
        const offBase = off.local_path
          ? path.basename(off.local_path)
          : off.s3_url
            ? path.basename(off.s3_url)
            : off.s3_key
              ? path.basename(off.s3_key)
              : "";

        if (itemBase && offBase && itemBase === offBase) return true;
        if (itemBase && off.s3_url && off.s3_url.includes(itemBase))
          return true;
        if (itemBase && off.s3_key && off.s3_key.includes(itemBase))
          return true;
        if (
          item.local_path &&
          off.local_path &&
          path.resolve(item.local_path) === path.resolve(off.local_path)
        )
          return true;
        return false;
      });

      if (matchingOfficial) {
        // Link local_path to official entry if missing
        if (!matchingOfficial.local_path && item.local_path) {
          matchingOfficial.local_path = item.local_path;
        }
        console.log(
          `🧹 [SyncMetadata] Purged duplicate vid_sync entry "${item.title}" (${item.id}) - official entry is "${matchingOfficial.title}" (${matchingOfficial.id})`,
        );
        modified = true;
        continue; // Drop the duplicate vid_sync entry
      }
    }
    deduplicatedList.push(item);
  }

  list = deduplicatedList;

  const helperScanDir = (dir: string): string[] => {
    let results: string[] = [];
    try {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(helperScanDir(fullPath));
        } else if (
          entry.isFile() &&
          (entry.name.endsWith(".mp4") || entry.name.endsWith(".webm"))
        ) {
          results.push(fullPath);
        }
      }
    } catch {}
    return results;
  };

  const allVideoFiles = helperScanDir(downloadsDir);

  const dirMap = new Map<string, string[]>();
  for (const filePath of allVideoFiles) {
    const dir = path.dirname(filePath);
    if (!dirMap.has(dir)) dirMap.set(dir, []);
    dirMap.get(dir)!.push(filePath);
  }

  for (const [dir, files] of dirMap.entries()) {
    const mainVideo =
      files.find(
        (f) =>
          !f.includes("_voiced") &&
          !f.includes("_part") &&
          (f.endsWith("_raw_original.mp4") ||
            f.endsWith("_merged.mp4") ||
            path.basename(f).startsWith("stitched_") ||
            path.basename(f).startsWith("uploaded_")),
      ) ||
      (dir === downloadsDir
        ? files.find((f) => !f.includes("_voiced") && !f.includes("_part"))
        : null);

    if (!mainVideo) continue;

    const relativePath = "/downloads/" + path.relative(downloadsDir, mainVideo);

    // Check if explicitly deleted by user
    if (
      deletedPaths.has(relativePath) ||
      (mainVideo && deletedPaths.has(mainVideo)) ||
      deletedPaths.has(dir) ||
      deletedPaths.has(path.basename(dir))
    ) {
      continue;
    }

    const baseMain = path.basename(mainVideo);
    let matchedItem: VideoMetadata | undefined = undefined;

    const isAlreadyPresent = list.some((item) => {
      if (
        item.local_path &&
        path.resolve(item.local_path) === path.resolve(mainVideo)
      ) {
        matchedItem = item;
        return true;
      }
      if (
        item.s3_url &&
        (item.s3_url.includes(baseMain) || item.s3_url === relativePath)
      ) {
        matchedItem = item;
        return true;
      }
      if (
        item.stream_url &&
        (item.stream_url.includes(baseMain) || item.stream_url === relativePath)
      ) {
        matchedItem = item;
        return true;
      }
      if (item.s3_key && item.s3_key.includes(baseMain)) {
        matchedItem = item;
        return true;
      }
      return false;
    });

    // If already present but lacks local_path, attach it now
    if (
      isAlreadyPresent &&
      matchedItem &&
      !(matchedItem as VideoMetadata).local_path
    ) {
      (matchedItem as VideoMetadata).local_path = mainVideo;
      modified = true;
    }

    if (!isAlreadyPresent) {
      // Don't auto-register video files that were created very recently (within 2 minutes) in timestamped pipeline folders (e.g. name_1788762007710),
      // because the pipeline is still in progress (uploading to S3, generating TTS, etc.) and will register its own rich metadata entry!
      const folderName = path.basename(dir);
      const isTimestampedJobDir = /_\d{10,}$/.test(folderName);
      try {
        const fileStat = statSync(mainVideo);
        const fileAgeMs = Date.now() - fileStat.mtimeMs;
        if (isTimestampedJobDir && fileAgeMs < 120000) {
          // Skip premature auto-registration during active pipeline run
          continue;
        }
      } catch {}

      const fileNameStr = path.basename(mainVideo, path.extname(mainVideo));

      let cleanTitle = folderName.split("_")[0].replace(/-/g, " ");
      cleanTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

      // Auto-extract thumbnail
      const thumbFilename = `${fileNameStr}_thumb.jpg`;
      const thumbFullPath = path.join(dir, thumbFilename);
      let thumbUrl = "";
      if (!existsSync(thumbFullPath)) {
        extractVideoThumbnailSync(mainVideo, thumbFullPath);
      }
      if (existsSync(thumbFullPath)) {
        const rel = path.relative(downloadsDir, thumbFullPath).replace(/\\/g, "/");
        if (rel && !rel.startsWith("..")) {
          thumbUrl = "/downloads/" + rel;
        }
      }

      const stat = statSync(mainVideo);
      const newEntry: VideoMetadata = {
        id: `vid_sync_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        product_name: cleanTitle,
        title: cleanTitle,
        description: `Video ghép từ FFmpeg (${fileNameStr})`,
        tags: ["#affiliate", "#bemeow", "#ffmpeg"],
        source_url: "(concatenated video)",
        s3_url: relativePath,
        local_path: mainVideo,
        thumbnail_url: thumbUrl,
        images: thumbUrl ? [thumbUrl] : [],
        size_bytes: stat.size,
        created_at: stat.mtime.toISOString(),
        updated_at: stat.mtime.toISOString(),
      };

      list.unshift(newEntry);
      modified = true;
      console.log(
        `✨ [SyncMetadata] Auto-registered local video in Kho Video: ${cleanTitle} (${relativePath}) [Thumb: ${thumbUrl || "none"}]`,
      );
    }
  }

  // Backfill missing thumbnails for any existing items
  for (const item of list) {
    if (!item.thumbnail_url || item.thumbnail_url === "") {
      let candidateVideo = item.local_path;
      if (!candidateVideo || !existsSync(candidateVideo)) {
        if (item.s3_url && item.s3_url.startsWith("/downloads/")) {
          candidateVideo = path.join(
            downloadsDir,
            item.s3_url.replace(/^\/downloads\//, ""),
          );
        }
      }
      if (candidateVideo && existsSync(candidateVideo)) {
        const itemDir = path.dirname(candidateVideo);
        const itemFileBase = path.basename(
          candidateVideo,
          path.extname(candidateVideo),
        );
        const itemThumbPath = path.join(itemDir, `${itemFileBase}_thumb.jpg`);
        if (!existsSync(itemThumbPath)) {
          extractVideoThumbnailSync(candidateVideo, itemThumbPath);
        }
        if (existsSync(itemThumbPath)) {
          const rel = path.relative(downloadsDir, itemThumbPath).replace(/\\/g, "/");
          const relativeThumb = rel && !rel.startsWith("..") ? "/downloads/" + rel : "";
          if (relativeThumb) {
            item.thumbnail_url = relativeThumb;
            if (!item.images || item.images.length === 0)
              item.images = [relativeThumb];
            modified = true;
            console.log(
              `🖼️ [SyncMetadata] Auto-extracted thumbnail for: ${item.title} -> ${relativeThumb}`,
            );
          }
        }
      }
    }
  }

  if (modified) {
    await saveMetadata(list);
  }

  return list;
}

async function loadMetadata(): Promise<VideoMetadata[]> {
  await ensureDataDir();
  // throws when the file is there but unreadable: an empty list here would be saved over the real one
  return await syncLocalDownloadsToMetadata(
    await readVideoList<VideoMetadata>(METADATA_FILE),
  );
}

async function saveMetadata(list: VideoMetadata[]): Promise<void> {
  await ensureDataDir();
  await writeVideoList(METADATA_FILE, list);
  scheduleDbPush("metadata");
}

async function appendMetadata(entry: VideoMetadata): Promise<void> {
  const list = await loadMetadata();
  list.push(entry);
  await saveMetadata(list);
}

// ─── S3 Upload Helper ─────────────────────────────────────────────────────────
async function uploadUrlToS3(
  videoUrl: string,
  s3Key: string,
): Promise<{ s3Url: string; sizeBytes: number }> {
  console.log(`⬇️  Downloading video from: ${videoUrl}`);

  const response = await axios.get(videoUrl, {
    responseType: "stream",
    timeout: 300_000, // 5 phút
    headers: { "User-Agent": "affiliate-mcp-server/1.0" },
  });

  const contentLength = parseInt(
    String(response.headers["content-length"] ?? "0"),
    10,
  );
  const contentType = String(response.headers["content-type"] ?? "video/mp4");
  const stream = response.data as Readable;
  stream.on("error", (err) => {
    console.warn(`⚠️ [uploadUrlToS3] Stream error: ${err.message}`);
  });

  console.log(
    `☁️  Uploading to S3: s3://${S3_BUCKET}/${s3Key} (content-type: ${contentType})`,
  );

  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: S3_BUCKET,
      Key: s3Key,
      Body: stream,
      ContentType: contentType,
      // Uncomment below to make files public via ACL (nếu bucket cho phép)
      // ACL: "public-read",
    },
  });

  // Progress tracking
  upload.on("httpUploadProgress", (progress) => {
    if (progress.total) {
      const pct = Math.round(((progress.loaded || 0) / progress.total) * 100);
      process.stdout.write(`\r   Upload progress: ${pct}%`);
    }
  });

  await upload.done();
  process.stdout.write("\n");

  const s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
  console.log(`✅ Uploaded to S3: ${s3Url}`);

  return { s3Url, sizeBytes: contentLength };
}

async function uploadImageToS3(
  imageUrl: string,
  prefix: string = "images",
): Promise<string> {
  if (
    !imageUrl ||
    !imageUrl.startsWith("http") ||
    imageUrl.includes(".amazonaws.com/")
  )
    return imageUrl;
  if (!S3_BUCKET) return imageUrl;

  try {
    const response = await axios.get(imageUrl, {
      responseType: "stream",
      timeout: 5000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
      },
    });

    const contentType = String(
      response.headers["content-type"] ?? "image/jpeg",
    );
    const stream = response.data as Readable;

    const ext = contentType.split("/")[1] || "jpg";
    const filename = `img_${randomUUID().split("-")[0]}.${ext}`;
    const s3Key = `${prefix}/${filename}`;

    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: S3_BUCKET,
        Key: s3Key,
        Body: stream,
        ContentType: contentType,
      },
    });

    await upload.done();
    const s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
    console.log(`✅ Image uploaded to S3: ${s3Url}`);
    return s3Url;
  } catch (err: any) {
    console.warn(
      `⚠️ S3 image upload skipped/failed: ${err.message}. Using original URL.`,
    );
    return imageUrl;
  }
}

// ─── Pre-signed URL Generator ─────────────────────────────────────────────────
// Dùng khi bucket PRIVATE (Block Public Access = ON)
// TikTok hoặc bất kỳ ai cần pull video → dùng URL này (có hạn 1 giờ)
async function generatePresignedUrl(
  s3Key: string,
  expiresInSeconds = 3600,
): Promise<string> {
  const command = new GetObjectCommand({ Bucket: S3_BUCKET, Key: s3Key });
  return getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
}

// ─── TikTok Publish Helper (Mock) ─────────────────────────────────────────────
async function publishToTikTok(params: {
  s3Url: string;
  s3Key?: string; // Truyền vào để generate pre-signed URL (bucket private)
  title: string;
  tags: string[];
}): Promise<{
  tiktokVideoId: string;
  status: "published" | "mock";
  videoUrl: string;
}> {
  // Nếu có s3Key → generate pre-signed URL (bucket private, bảo mật hơn)
  // Nếu không → dùng trực tiếp s3Url (bucket public)
  let videoUrl = params.s3Url;
  if (params.s3Key && S3_BUCKET) {
    videoUrl = await generatePresignedUrl(params.s3Key);
    console.log(
      `🔐 Generated pre-signed URL (expires 1h): ${videoUrl.split("?")[0]}?...`,
    );
  }

  if (IS_MOCK_TIKTOK) {
    // Mock mode — log & return fake ID
    console.log("🎭 [TikTok MOCK] Would publish:", {
      title: params.title,
      tags: params.tags,
      videoUrl,
    });
    const fakeId = `mock_tiktok_${randomUUID().split("-")[0]}`;
    return { tiktokVideoId: fakeId, status: "mock", videoUrl };
  }

  // ── Real TikTok Content Posting API (swap thật vào đây) ──
  // Tham khảo: https://developers.tiktok.com/doc/content-posting-api-get-started
  // const tiktokResp = await axios.post(
  //   "https://open.tiktokapis.com/v2/post/publish/video/init/",
  //   { post_info: { title: params.title, privacy_level: "PUBLIC_TO_EVERYONE" },
  //     source_info: { source: "PULL_FROM_URL", video_url: videoUrl } },
  //   { headers: { Authorization: `Bearer ${process.env.TIKTOK_API_KEY}` } }
  // );
  // return { tiktokVideoId: tiktokResp.data.data.publish_id, status: "published", videoUrl };
  throw new Error(
    "Real TikTok API not implemented yet. Set TIKTOK_API_KEY=mock to use mock mode.",
  );
}

// ─── MCP Server Setup ─────────────────────────────────────────────────────────
function createMcpServer() {
  const server = new McpServer({
    name: "affiliate-mcp-server",
    version: "1.0.0",
  });

  // ── Tool 1: upload_video ──────────────────────────────────────────────────────
  server.registerTool(
    "upload_video",
    {
      description:
        "Download a video from a URL (e.g., from Veo or any public URL) and upload it to AWS S3. Returns the S3 URL and file details.",
      inputSchema: {
        video_url: z
          .string()
          .url()
          .describe("Public URL of the video to download and upload"),
        title: z
          .string()
          .min(1)
          .describe("Title of the video (used for S3 key naming)"),
        tags: z
          .array(z.string())
          .default([])
          .describe("Tags or hashtags for the video"),
      },
    },
    async ({ video_url, title, tags }) => {
      try {
        if (!S3_BUCKET) {
          return {
            content: [
              {
                type: "text",
                text: "❌ S3_BUCKET_NAME is not configured in .env",
              },
            ],
            isError: true,
          };
        }

        // Tạo S3 key từ title + timestamp
        const safeTitle = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .slice(0, 60);
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const s3Key = `${S3_PREFIX}${timestamp}_${safeTitle}.mp4`;

        const { s3Url, sizeBytes } = await uploadUrlToS3(video_url, s3Key);

        const result = {
          success: true,
          s3_url: s3Url,
          bucket: S3_BUCKET,
          key: s3Key,
          size_bytes: sizeBytes,
          title,
          tags,
          uploaded_at: new Date().toISOString(),
        };

        console.log("✅ [upload_video] Done:", result);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (err: any) {
        const msg = `❌ upload_video failed: ${err.message}`;
        console.error(msg, err);
        return {
          content: [{ type: "text", text: msg }],
          isError: true,
        };
      }
    },
  );

  // ── Tool 2: save_metadata ─────────────────────────────────────────────────────
  server.registerTool(
    "save_metadata",
    {
      description:
        "Save video metadata (title, tags, S3 URL, source URL) to local JSON storage. Returns the unique video ID.",
      inputSchema: {
        s3_url: z.string().url().describe("S3 URL of the uploaded video"),
        s3_bucket: z.string().default("").describe("S3 bucket name"),
        s3_key: z.string().default("").describe("S3 object key"),
        source_url: z
          .string()
          .url()
          .describe("Original source URL of the video (e.g., from Veo)"),
        title: z.string().min(1).describe("Title of the video"),
        description: z
          .string()
          .optional()
          .describe("Optional description of the video"),
        tags: z.array(z.string()).default([]).describe("Tags or hashtags"),
        size_bytes: z.number().default(0).describe("File size in bytes"),
      },
    },
    async ({
      s3_url,
      s3_bucket,
      s3_key,
      source_url,
      title,
      description,
      tags,
      size_bytes,
    }) => {
      try {
        const id = randomUUID();
        const now = new Date().toISOString();

        const entry: VideoMetadata = {
          id,
          title,
          description,
          tags,
          source_url,
          s3_url,
          s3_bucket,
          s3_key,
          size_bytes,
          created_at: now,
          updated_at: now,
        };

        await appendMetadata(entry);

        const result = { success: true, id, saved: true, created_at: now };
        console.log("✅ [save_metadata] Saved:", id, title);

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      } catch (err: any) {
        const msg = `❌ save_metadata failed: ${err.message}`;
        console.error(msg);
        return {
          content: [{ type: "text", text: msg }],
          isError: true,
        };
      }
    },
  );

  // ── Tool 3: publish_tiktok ────────────────────────────────────────────────────
  server.registerTool(
    "publish_tiktok",
    {
      description:
        "Publish a video to TikTok using its S3 URL. Currently in MOCK mode — set TIKTOK_API_KEY in .env to switch to real API. Also updates the metadata record with TikTok video ID.",
      inputSchema: {
        s3_url: z.string().url().describe("S3 URL of the video to publish"),
        title: z.string().min(1).describe("TikTok post title/caption"),
        tags: z
          .array(z.string())
          .default([])
          .describe("Hashtags for the TikTok post"),
        metadata_id: z
          .string()
          .optional()
          .describe(
            "Optional: ID from save_metadata to update with TikTok info",
          ),
      },
    },
    async ({ s3_url, title, tags, metadata_id }) => {
      try {
        const { tiktokVideoId, status } = await publishToTikTok({
          s3Url: s3_url,
          title,
          tags,
        });

        // Nếu có metadata_id → update record
        if (metadata_id) {
          const list = await loadMetadata();
          const idx = list.findIndex((v) => v.id === metadata_id);
          if (idx !== -1) {
            list[idx].tiktok_video_id = tiktokVideoId;
            list[idx].tiktok_status = status;
            list[idx].updated_at = new Date().toISOString();
            await saveMetadata(list);
            console.log(
              `📝 Updated metadata ${metadata_id} with TikTok ID: ${tiktokVideoId}`,
            );
          }
        }

        const result = {
          success: true,
          tiktok_video_id: tiktokVideoId,
          status,
          mode: IS_MOCK_TIKTOK ? "mock" : "real",
          title,
          tags,
          published_at: new Date().toISOString(),
        };

        console.log(`✅ [publish_tiktok] ${status}:`, tiktokVideoId);

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      } catch (err: any) {
        const msg = `❌ publish_tiktok failed: ${err.message}`;
        console.error(msg);
        return {
          content: [{ type: "text", text: msg }],
          isError: true,
        };
      }
    },
  );

  // ── Tool 4: generate_prompt ───────────────────────────────────────────────────
  server.registerTool(
    "generate_prompt",
    {
      description:
        "Generate a Veo cinematic prompt using AGY Gemini 3.8 first, with model fallback. Optionally supply a product image to guide the generation style.",
      inputSchema: {
        product_name: z.string().min(1).describe("The affiliate product name"),
        category: z
          .enum(["tech", "beauty", "fashion", "food", "fitness"])
          .default("tech")
          .describe("The product category"),
        product_image_url: z
          .string()
          .optional()
          .describe(
            "Optional product image URL to guide style and color palette",
          ),
        product_description: z
          .string()
          .optional()
          .describe("Optional product description to guide prompt details"),
      },
    },
    async ({
      product_name,
      category,
      product_image_url,
      product_description,
    }) => {
      try {
        const prompt = await generateVideoPrompt(
          product_name,
          category,
          product_image_url,
          product_description,
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                { success: true, product_name, category, prompt },
                null,
                2,
              ),
            },
          ],
        };
      } catch (err: any) {
        return {
          content: [
            { type: "text", text: `❌ generate_prompt failed: ${err.message}` },
          ],
          isError: true,
        };
      }
    },
  );

  // ── Tool 5: generate_video ────────────────────────────────────────────────────
  server.registerTool(
    "generate_video",
    {
      description:
        "Use Puppeteer to open Gemini Web (with an active Chrome profile logged in to Gemini Advanced) to generate a Veo video from a prompt and download the resulting MP4. Optionally attach a product image to guide the generation.",
      inputSchema: {
        veo_prompt: z
          .string()
          .min(10)
          .describe("The English Veo cinematic prompt"),
        product_image_url: z
          .string()
          .optional()
          .describe(
            "Optional S3 proxy or raw product image URL to upload alongside prompt",
          ),
      },
    },
    async ({ veo_prompt, product_image_url }) => {
      try {
        console.log("🎬 [MCP generate_video] Bắt đầu tạo video Veo...");
        const result = await generateVeoVideo(veo_prompt, product_image_url);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  success: result.success,
                  local_path: result.localPath,
                  video_url: result.videoUrl,
                  duration_ms: result.durationMs,
                  error: result.error,
                },
                null,
                2,
              ),
            },
          ],
          isError: !result.success,
        };
      } catch (err: any) {
        return {
          content: [
            { type: "text", text: `❌ generate_video failed: ${err.message}` },
          ],
          isError: true,
        };
      }
    },
  );

  // ── Tool 6: run_full_pipeline ─────────────────────────────────────────────────
  server.registerTool(
    "run_full_pipeline",
    {
      description:
        "Run the complete automated affiliate pipeline for a product: Generate Prompt -> Generate Veo Video -> Upload to S3 -> Save Metadata -> Publish to TikTok.",
      inputSchema: {
        product_id: z
          .string()
          .optional()
          .describe("Optional product ID from products.json"),
        product_name: z
          .string()
          .optional()
          .describe(
            "Optional product name (used if product_id is not provided)",
          ),
        category: z
          .enum(["tech", "beauty", "fashion", "food", "fitness"])
          .default("tech")
          .describe("Product category"),
        dry_run: z
          .boolean()
          .default(false)
          .describe(
            "If true, only generates the prompt without generating the video",
          ),
        upload_s3: z
          .boolean()
          .default(true)
          .describe("Whether to upload the generated video to S3"),
        publish_tiktok: z
          .boolean()
          .default(true)
          .describe("Whether to publish the video to TikTok"),
      },
    },
    async ({
      product_id,
      product_name,
      category,
      dry_run,
      upload_s3,
      publish_tiktok,
    }) => {
      try {
        let product;
        if (product_id) {
          const products = await loadProducts();
          product = products.find((p) => p.id === product_id);
          if (!product) throw new Error(`Product not found: ${product_id}`);
        } else if (product_name) {
          product = {
            id: `adhoc_${randomUUID().split("-")[0]}`,
            name: product_name,
            category,
            affiliate_url: "",
            hashtags: [
              `#${product_name.toLowerCase().replace(/\s+/g, "")}`,
              "#affiliate",
            ],
            enabled: true,
          };
        } else {
          throw new Error("Phải cung cấp product_id hoặc product_name");
        }

        const result = await runPipelineForProduct(product, {
          dryRun: dry_run,
          uploadToS3: upload_s3,
          publishTikTok: publish_tiktok,
        });

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          isError: !result.success,
        };
      } catch (err: any) {
        return {
          content: [
            {
              type: "text",
              text: `❌ run_full_pipeline failed: ${err.message}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  return server;
}

// ─── Express App ──────────────────────────────────────────────────────────────
const app = express();

// Safe Gzip compression for JSON responses (>1KB) — skips SSE, streams, downloads, and keepAlive
app.use((req: any, res: any, next: any) => {
  const accept = String(req.headers["accept-encoding"] || "");
  if (!accept.includes("gzip")) return next();
  const origJson = res.json.bind(res);
  res.json = (body: any) => {
    if (res.headersSent) return origJson(body);
    try {
      const jsonStr = JSON.stringify(body);
      if (!jsonStr || jsonStr.length < 1024) return origJson(body);
      gzip(Buffer.from(jsonStr, "utf-8"), (err, compressed) => {
        if (err || res.headersSent) {
          if (!res.headersSent) origJson(body);
          return;
        }
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Content-Encoding", "gzip");
        res.setHeader("Vary", "Accept-Encoding");
        res.setHeader("Content-Length", String(compressed.length));
        res.end(compressed);
      });
      return res;
    } catch {
      return origJson(body);
    }
  };
  next();
});

// Request logger for debugging Gemini requests
app.use((req, _res, next) => {
  console.log(
    `🌐 [Gemini Probe] ${req.method} ${req.url} - User-Agent: ${req.headers["user-agent"]}`,
  );
  next();
});

// Strip /affiliate prefix if request arrives with /affiliate/mcp (e.g. from cloudflare tunnel or proxy)
app.use((req, _res, next) => {
  if (req.url.startsWith("/affiliate")) {
    req.url = req.url.replace(/^\/affiliate/, "") || "/";
  }
  next();
});

app.use(
  cors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    exposedHeaders: ["mcp-session-id"],
  }),
);

app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

registerStoryAssetRoutes(app);

// ── Shorts Studio (9:16) & Video Dài (16:9) API ──────────────────────────────
registerShortsStudioRoutes(app, {
  rootDir: path.resolve(__dirname, ".."),
  loadMetadata: () => loadMetadata(),
  saveMetadata: (list) => saveMetadata(list),
  s3Client,
  s3Bucket: S3_BUCKET,
  s3Prefix: S3_PREFIX,
});

// ── S3 files of deleted / replaced videos, products and pictures are deleted too ──
initS3Cleanup({
  s3Client,
  s3Bucket: S3_BUCKET,
  s3Prefix: S3_PREFIX,
  dataDir: DATA_DIR,
  loadRefs: async () => {
    // read the files themselves: an unreadable one must stop the clean-up, not look like "nothing is used"
    const read = async (f: string) => (existsSync(f) ? JSON.parse(await fs.readFile(f, "utf-8")) : null);
    return [
      await read(METADATA_FILE),
      await read(path.resolve(DATA_DIR, "characters.json")),
      await read(path.resolve(DATA_DIR, "long_videos.json")),
      dbLoadAllProducts(),
    ];
  },
});

// ── Online DB Auto-Sync (S3) between machines ─────────────────────────────────
registerDbSyncRoutes(app, { s3Client, s3Bucket: S3_BUCKET });
initFlowQuotaSync({ s3Client, s3Bucket: S3_BUCKET });
registerMediaSync(app, {
  s3Client,
  s3Bucket: S3_BUCKET,
  region: process.env.AWS_REGION || "ap-southeast-1",
  downloadsDir: path.resolve(__dirname, "../data/downloads"),
});

// Serve Web Dashboard: React app (client/dist) or legacy /public folder
const CLIENT_DIST_DIR = path.resolve(__dirname, "../client/dist");
const PUBLIC_DIR = path.resolve(__dirname, "../public");

// Real-time development support: Proxy UI to Vite dev server (port 5173) if active, else serve client/dist
app.use(async (req, res, next) => {
  if (
    req.path.startsWith("/api") ||
    req.path.startsWith("/downloads") ||
    req.path.startsWith("/health") ||
    req.path.startsWith("/mcp") ||
    req.path.startsWith("/sse")
  ) {
    return next();
  }

  // In development: check if Vite dev server is running on port 5173 for real-time HMR
  // Only proxy to Vite when accessed via localhost — external domains (e.g. Cloudflare Tunnel)
  // must get the production build because Vite HMR WebSocket won't work through the tunnel.
  const hostHeader = req.headers.host || "";
  const isLocalRequest =
    hostHeader.startsWith("localhost") || hostHeader.startsWith("127.0.0.1");
  if (process.env.NODE_ENV !== "production" && isLocalRequest) {
    try {
      const viteUrl = `http://127.0.0.1:5173${req.originalUrl}`;
      const viteResp = await fetch(viteUrl, {
        method: req.method,
        headers: { ...req.headers, host: "127.0.0.1:5173" } as any,
      });
      if (viteResp.ok || viteResp.status === 304) {
        res.status(viteResp.status);
        viteResp.headers.forEach((val, key) => {
          if (key !== "content-encoding" && key !== "transfer-encoding") {
            res.setHeader(key, val);
          }
        });
        const arrayBuf = await viteResp.arrayBuffer();
        return res.send(Buffer.from(arrayBuf));
      }
    } catch {
      // Vite dev server not running on 5173, continue to static dist
    }
  }

  const clientDistIndex = path.resolve(CLIENT_DIST_DIR, "index.html");
  if (existsSync(clientDistIndex)) {
    return express.static(CLIENT_DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (
          filePath.endsWith(".html") ||
          filePath.endsWith(".js") ||
          filePath.endsWith(".css")
        ) {
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.setHeader("Pragma", "no-cache");
          res.setHeader("Expires", "0");
        }
      },
    })(req, res, next);
  }
  return express.static(PUBLIC_DIR)(req, res, next);
});

// Serve downloaded videos directly — stream via /downloads/:file
const DOWNLOADS_DIR_STATIC = path.resolve(__dirname, "../data/downloads");
mkdirSync(DOWNLOADS_DIR_STATIC, { recursive: true });
app.use("/downloads", express.static(DOWNLOADS_DIR_STATIC));

// API: list all downloaded videos (recursively scanning all product folders)
app.get("/api/videos/local", (_req: any, res: any) => {
  try {
    const scanDir = (dir: string, base: string = ""): any[] => {
      let results: any[] = [];
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = base ? `${base}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          results = results.concat(scanDir(fullPath, relPath));
        } else if (
          entry.isFile() &&
          (entry.name.endsWith(".mp4") || entry.name.endsWith(".webm"))
        ) {
          const stat = statSync(fullPath);
          results.push({
            filename: entry.name,
            rel_path: relPath,
            url: `/downloads/${relPath}`,
            size_mb: (stat.size / 1024 / 1024).toFixed(2),
            created_at: stat.mtime.toISOString(),
          });
        }
      }
      return results;
    };
    const files = scanDir(DOWNLOADS_DIR_STATIC).sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
    res.json({ success: true, count: files.length, videos: files });
  } catch (err: any) {
    res.json({ success: true, count: 0, videos: [] });
  }
});

// Detailed Request logger for debugging Gemini requests
app.use((req, _res, next) => {
  if (req.url.includes("mcp") || req.url.includes("oauth")) {
    console.log(
      `📡 [GEMINI INCOMING] ${req.method} ${req.originalUrl || req.url}`,
    );
    console.log(`   Headers:`, JSON.stringify(req.headers));
    if (req.body && Object.keys(req.body).length > 0) {
      console.log(`   Body:`, JSON.stringify(req.body));
    }
  }
  next();
});

// Inject required Accept header for MCP endpoint
app.use("/mcp", (req, _res, next) => {
  req.headers["accept"] = "application/json, text/event-stream";
  const rawIdx = req.rawHeaders.findIndex((h) => h.toLowerCase() === "accept");
  if (rawIdx !== -1) {
    req.rawHeaders[rawIdx + 1] = "application/json, text/event-stream";
  } else {
    req.rawHeaders.push("Accept", "application/json, text/event-stream");
  }
  next();
});

// ── OAuth2 Mock Endpoints (Tắt OAuth để Gemini Spark nhận diện đây là Public MCP Server không cần Client ID/Secret)
// app.get([
//   "/.well-known/oauth-protected-resource",
//   "/.well-known/oauth-protected-resource/affiliate/mcp",
//   "/.well-known/openid-configuration"
// ], (req, res) => { ... });

// ── Health Check ──────────────────────────────────────────────────────────────
app.get("/health", async (_req, res) => {
  const videos = await loadMetadata();
  res.json({
    status: "ok",
    server: "affiliate-mcp-server",
    version: "1.0.0",
    port: PORT,
    tiktok_mode: IS_MOCK_TIKTOK ? "mock" : "real",
    s3_bucket: S3_BUCKET || "(not configured)",
    s3_region: process.env.AWS_REGION || "ap-southeast-1",
    total_videos: videos.length,
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ── REST: Direct File Download with Content-Disposition Attachment ──────────
app.get("/api/videos/download", async (req: any, res: any) => {
  try {
    const { url, filename, path: queryPath, id } = req.query;
    let targetFilePath: string | null = null;
    let outFilename =
      typeof filename === "string" && filename.trim()
        ? filename.trim()
        : "video.mp4";
    if (!outFilename.endsWith(".mp4")) outFilename += ".mp4";

    const downloadsDir = path.resolve(__dirname, "../data/downloads");

    if (id) {
      const meta = await loadMetadata();
      const item = meta.find((m: any) => m.id === id);
      if (item) {
        if (item.local_path && existsSync(item.local_path)) {
          targetFilePath = item.local_path;
        } else if (
          item.source_url &&
          item.source_url.startsWith("/downloads/")
        ) {
          targetFilePath = path.join(
            downloadsDir,
            item.source_url.replace(/^\/downloads\//, ""),
          );
        }
        if (!filename && item.title) {
          outFilename = `${item.title
            .trim()
            .replace(/[^a-zA-Z0-9_\-\u00C0-\u024F\u1EA0-\u1EF9\s]/gu, "")
            .replace(/\s+/g, "_")}.mp4`;
        }
      }
    }

    if (!targetFilePath && queryPath && typeof queryPath === "string") {
      const resolved = path.resolve(queryPath);
      if (existsSync(resolved)) {
        targetFilePath = resolved;
      }
    }

    if (!targetFilePath && url && typeof url === "string") {
      if (url.startsWith("/downloads/")) {
        const cleanRel = url.replace(/^\/downloads\//, "").split("?")[0];
        const resolved = path.join(downloadsDir, cleanRel);
        if (existsSync(resolved)) {
          targetFilePath = resolved;
        }
      } else if (url.startsWith("http://") || url.startsWith("https://")) {
        const fetchRes = await fetch(url);
        if (!fetchRes.ok) throw new Error(`HTTP ${fetchRes.status}`);
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${encodeURIComponent(outFilename)}"`,
        );
        res.setHeader("Content-Type", "video/mp4");
        if (fetchRes.body) {
          const { Readable } = await import("stream");
          // @ts-ignore
          Readable.fromWeb(fetchRes.body).pipe(res);
          return;
        }
      }
    }

    if (targetFilePath && existsSync(targetFilePath)) {
      res.download(targetFilePath, outFilename);
      return;
    }

    return res
      .status(404)
      .json({ success: false, error: "File video không tồn tại để tải" });
  } catch (err: any) {
    console.error(`❌ [Download API Error]: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: YouTube Integration ──────────────────────────────────────────────
app.get("/api/youtube/status", async (_req: any, res: any) => {
  try {
    const status = await getYoutubeStatus();
    res.json({ success: true, ...status });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/youtube/playlists", async (_req: any, res: any) => {
  try {
    res.json({ success: true, playlists: await listYoutubePlaylists() });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/youtube/playlists", async (req: any, res: any) => {
  try {
    const { title, description = "", privacy_status = "public", video_format = "short" } = req.body || {};
    const name = normalizePlaylistTitleByFormat(String(title || ""), video_format === "long" ? "long" : "short");
    if (!name) return res.status(400).json({ success: false, error: "Tên Playlist không được để trống!" });
    const privacy = ["public", "unlisted", "private"].includes(privacy_status) ? privacy_status : "private";
    res.json({ success: true, playlist: await createYoutubePlaylist(name, String(description), privacy) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/youtube/config", async (req: any, res: any) => {
  try {
    const { client_id, client_secret, redirect_uri } = req.body || {};
    const updated = saveYoutubeConfig({
      clientId: client_id,
      clientSecret: client_secret,
      redirectUri: redirect_uri,
    });
    const status = await getYoutubeStatus();
    res.json({ success: true, config: updated, ...status });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/youtube/auth-url", (_req: any, res: any) => {
  try {
    const url = getYoutubeAuthUrl();
    res.json({ success: true, url });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.get("/api/youtube/callback", async (req: any, res: any) => {
  try {
    const { code, error } = req.query;
    if (error) {
      return res
        .status(400)
        .send(`<h3>Đăng nhập YouTube bị từ chối:</h3><p>${error}</p>`);
    }
    if (!code || typeof code !== "string") {
      return res.status(400).send("<h3>Mã xác thực không hợp lệ!</h3>");
    }
    await handleYoutubeAuthCallback(code);
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>YouTube Connected</title></head>
        <body style="font-family: system-ui; text-align: center; padding: 40px; background: #0f172a; color: #fff;">
          <h2 style="color: #34d399;">🎉 Đã kết nối kênh YouTube thành công!</h2>
          <p>Cửa sổ này sẽ tự động đóng lại...</p>
          <script>
            try {
              if (window.opener) {
                window.opener.postMessage({ type: 'YOUTUBE_AUTH_SUCCESS' }, '*');
                setTimeout(() => window.close(), 1000);
              } else {
                setTimeout(() => window.location.href = '/', 1500);
              }
            } catch (e) {
              window.close();
            }
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    res.status(500).send(`<h3>Lỗi xác thực YouTube:</h3><p>${err.message}</p>`);
  }
});

app.post("/api/youtube/disconnect", (_req: any, res: any) => {
  try {
    disconnectYoutube();
    res.json({ success: true, message: "Đã hủy liên kết tài khoản YouTube" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

async function resolveOrDownloadVideoForUpload(opts: {
  local_path?: string;
  video_url?: string;
  video_id?: string;
  platform: string;
}): Promise<string | null> {
  const { local_path, video_url, video_id, platform } = opts;
  const downloadsDir = path.resolve(__dirname, "../data/downloads");
  const outputsDir = path.resolve(__dirname, "../outputs");
  const shortsKitDir = path.resolve(__dirname, "../shorts-kit");
  const cleanUrl = typeof video_url === "string" ? video_url.split("?")[0].trim() : "";

  // 1. Explicit local_path
  if (local_path && existsSync(local_path)) return local_path;

  // 2. Direct local URL paths (/downloads/, /outputs/, /api/shorts-studio/file/)
  if (cleanUrl.startsWith("/downloads/")) {
    const p = path.join(downloadsDir, cleanUrl.replace(/^\/downloads\//, ""));
    if (existsSync(p)) return p;
  } else if (cleanUrl.startsWith("/outputs/")) {
    const p = path.join(outputsDir, cleanUrl.replace(/^\/outputs\//, ""));
    if (existsSync(p)) return p;
  } else if (cleanUrl.startsWith("/api/shorts-studio/file/")) {
    const p = path.join(shortsKitDir, cleanUrl.replace(/^\/api\/shorts-studio\/file\//, ""));
    if (existsSync(p)) return p;
  }

  // 3. Metadata lookup (supports local_path, source_url, and S3 streaming fallback for cross-machine videos)
  const meta = await loadMetadata();
  const shortIdFromUrl = cleanUrl.match(/\/(?:out-long|out)\/([^/]+)\//)?.[1] || "";
  const found = meta.find((m: any) => {
    if (video_id && (m.id === video_id || m.shorts_id === video_id || m.id === `long_${video_id}` || m.id === `shorts_${video_id}`)) {
      return true;
    }
    if (shortIdFromUrl && (m.shorts_id === shortIdFromUrl || m.id === `long_${shortIdFromUrl}` || m.id === `shorts_${shortIdFromUrl}`)) {
      return true;
    }
    if (cleanUrl && (m.stream_url === cleanUrl || m.s3_url === cleanUrl)) {
      return true;
    }
    return false;
  });

  if (found) {
    if (found.local_path && existsSync(found.local_path)) return found.local_path;
    if (found.source_url && found.source_url.startsWith("/downloads/")) {
      const p = path.join(downloadsDir, found.source_url.replace(/^\/downloads\//, "").split("?")[0]);
      if (existsSync(p)) return p;
    }
    if (found.s3_key && S3_BUCKET) {
      const cacheDir = path.join(downloadsDir, "_s3_cache");
      await fs.mkdir(cacheDir, { recursive: true });
      const safeName = path.basename(found.s3_key).replace(/[^a-zA-Z0-9._-]/g, "_");
      const cachePath = path.join(cacheDir, safeName);
      if (existsSync(cachePath)) {
        const st = statSync(cachePath);
        if (st.size > 10_000 && (!found.size_bytes || st.size === found.size_bytes)) {
          console.log(`♻️  [${platform}] Using cached S3 video: ${cachePath} (${Math.round(st.size / 1e6)} MB)`);
          return cachePath;
        }
      }
      console.log(`☁️  [${platform}] Streaming video from S3 (${found.s3_key}) to local cache...`);
      const s3Resp = await s3Client.send(
        new GetObjectCommand({ Bucket: found.s3_bucket || S3_BUCKET, Key: found.s3_key }),
      );
      if (s3Resp.Body) {
        const tmpPath = `${cachePath}.dl_${Date.now()}`;
        const { pipeline } = await import("stream/promises");
        await pipeline(s3Resp.Body as any, createWriteStream(tmpPath));
        await fs.rename(tmpPath, cachePath);
        console.log(`✅ [${platform}] Downloaded S3 video to cache: ${cachePath} (${Math.round(statSync(cachePath).size / 1e6)} MB)`);
        return cachePath;
      }
    }
  }

  // 4. Generic HTTP(S) video_url fallback (stream to disk)
  if (video_url && (video_url.startsWith("http://") || video_url.startsWith("https://"))) {
    const cacheDir = path.join(downloadsDir, "_s3_cache");
    await fs.mkdir(cacheDir, { recursive: true });
    const tempPath = path.join(cacheDir, `temp_${platform.toLowerCase()}_${Date.now()}.mp4`);
    const fetchRes = await fetch(video_url);
    if (!fetchRes.ok) throw new Error(`Không tải được video từ URL: ${fetchRes.status}`);
    if (fetchRes.body) {
      const { pipeline } = await import("stream/promises");
      const { Readable } = await import("stream");
      await pipeline(Readable.fromWeb(fetchRes.body as any), createWriteStream(tempPath));
    } else {
      const buffer = Buffer.from(await fetchRes.arrayBuffer());
      await fs.writeFile(tempPath, buffer);
    }
    return tempPath;
  }

  return null;
}

app.post("/api/youtube/upload", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(600000); // 10 minutes upload timeout
  if (res.setTimeout) res.setTimeout(600000);
  try {
    const {
      video_url,
      local_path,
      video_id,
      thumbnail_url,
      thumbnail_path,
      title = "Video mới",
      description = "",
      tags = [],
      privacy_status = "public",
      made_for_kids = true,
      category_id = "1",
    } = req.body || {};

    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    const targetFilePath = await resolveOrDownloadVideoForUpload({
      local_path,
      video_url,
      video_id,
      platform: "YouTube",
    });

    if (!targetFilePath || !existsSync(targetFilePath)) {
      return res.status(404).json({
        success: false,
        error: `Không tìm thấy file video để upload lên YouTube (đường dẫn: ${targetFilePath || video_url})`,
      });
    }

    // 2. Resolve thumbnail / avatar image path
    let targetThumbnailPath: string | null = null;
    if (thumbnail_path && existsSync(thumbnail_path)) {
      targetThumbnailPath = thumbnail_path;
    } else if (thumbnail_url && typeof thumbnail_url === "string") {
      const cleanThumb = thumbnail_url.trim();
      if (cleanThumb.startsWith("data:image/")) {
        try {
          const base64Data = cleanThumb.replace(/^data:image\/\w+;base64,/, "");
          const ext = cleanThumb.includes("png") ? ".png" : ".jpg";
          const tempThumbFile = path.join(
            downloadsDir,
            `temp_thumb_${Date.now()}${ext}`,
          );
          await fs.writeFile(tempThumbFile, Buffer.from(base64Data, "base64"));
          targetThumbnailPath = tempThumbFile;
        } catch (e: any) {
          console.warn(
            "⚠️ [YouTube] Could not save base64 thumbnail:",
            e.message,
          );
        }
      } else if (cleanThumb.startsWith("/downloads/")) {
        const p = path.join(
          downloadsDir,
          cleanThumb.replace(/^\/downloads\//, "").split("?")[0],
        );
        if (existsSync(p)) targetThumbnailPath = p;
      } else if (cleanThumb.startsWith("/outputs/")) {
        const outputsDir = path.resolve(__dirname, "../outputs");
        const p = path.join(
          outputsDir,
          cleanThumb.replace(/^\/outputs\//, "").split("?")[0],
        );
        if (existsSync(p)) targetThumbnailPath = p;
      } else if (
        cleanThumb.startsWith("http://") ||
        cleanThumb.startsWith("https://")
      ) {
        try {
          const fetchThumb = await fetch(cleanThumb);
          if (fetchThumb.ok) {
            const ext = cleanThumb.toLowerCase().includes(".png")
              ? ".png"
              : ".jpg";
            const tempThumbFile = path.join(
              downloadsDir,
              `temp_thumb_${Date.now()}${ext}`,
            );
            await fs.writeFile(
              tempThumbFile,
              Buffer.from(await fetchThumb.arrayBuffer()),
            );
            targetThumbnailPath = tempThumbFile;
          }
        } catch (e: any) {
          console.warn(
            "⚠️ [YouTube] Could not fetch remote thumbnail:",
            e.message,
          );
        }
      } else if (existsSync(cleanThumb)) {
        targetThumbnailPath = cleanThumb;
      }
    } else if (video_id) {
      try {
        const meta = await loadMetadata();
        const found = meta.find((m: any) => m.id === video_id) as any;
        const autoThumb = found?.thumbnail_url || found?.source_image_url;
        if (autoThumb) {
          if (autoThumb.startsWith("/downloads/")) {
            const p = path.join(
              downloadsDir,
              autoThumb.replace(/^\/downloads\//, "").split("?")[0],
            );
            if (existsSync(p)) targetThumbnailPath = p;
          } else if (autoThumb.startsWith("/outputs/")) {
            const outputsDir = path.resolve(__dirname, "../outputs");
            const p = path.join(
              outputsDir,
              autoThumb.replace(/^\/outputs\//, "").split("?")[0],
            );
            if (existsSync(p)) targetThumbnailPath = p;
          }
        }
      } catch {}
    }

    // 3. Parse tags
    let parsedTags: string[] = [];
    if (Array.isArray(tags)) {
      parsedTags = tags.map((t: string) => t.trim()).filter(Boolean);
    } else if (typeof tags === "string") {
      parsedTags = tags
        .split(/[\s,#]+/)
        .map((t: string) => t.trim())
        .filter(Boolean);
    }

    // 4. Upload to YouTube
    const result = await uploadVideoToYouTube({
      filePath: targetFilePath,
      thumbnailPath: targetThumbnailPath || undefined,
      title: title.trim(),
      description: description.trim(),
      tags: parsedTags,
      privacyStatus: privacy_status,
      madeForKids: Boolean(made_for_kids),
      categoryId: category_id,
    });

    // 4. Update metadata if matching record found
    try {
      const meta = await loadMetadata();
      let updatedAny = false;
      const updatedMeta = meta.map((item: any) => {
        if (
          (video_id && item.id === video_id) ||
          (item.local_path &&
            path.resolve(item.local_path) === path.resolve(targetFilePath!))
        ) {
          updatedAny = true;
          return {
            ...item,
            youtube_video_id: result.videoId,
            youtube_url: result.youtubeUrl,
            youtube_shorts_url: result.shortsUrl,
            youtube_published_at: new Date().toISOString(),
          };
        }
        return item;
      });
      if (updatedAny) {
        await saveMetadata(updatedMeta);
      }
    } catch (saveErr) {
      console.warn(
        "⚠️ [YouTube] Could not update metadata with YouTube info:",
        saveErr,
      );
    }

    res.json(result);
  } catch (err: any) {
    console.error(`❌ [YouTube Upload API Error]: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/youtube/thumbnail", async (req, res) => {
  try {
    const { video_id, thumbnail_url, thumbnail_path } = req.body;
    if (!video_id) {
      return res.status(400).json({ success: false, error: "Thiếu video_id" });
    }

    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    let targetThumbnailPath: string | null = null;

    if (thumbnail_path && existsSync(thumbnail_path)) {
      targetThumbnailPath = thumbnail_path;
    } else if (thumbnail_url && typeof thumbnail_url === "string") {
      const cleanThumb = thumbnail_url.trim();
      if (cleanThumb.startsWith("data:image/")) {
        const base64Data = cleanThumb.replace(/^data:image\/\w+;base64,/, "");
        const ext = cleanThumb.includes("png") ? ".png" : ".jpg";
        const tempThumbFile = path.join(
          downloadsDir,
          `temp_thumb_${Date.now()}${ext}`,
        );
        await fs.writeFile(tempThumbFile, Buffer.from(base64Data, "base64"));
        targetThumbnailPath = tempThumbFile;
      } else if (cleanThumb.startsWith("/downloads/")) {
        const p = path.join(
          downloadsDir,
          cleanThumb.replace(/^\/downloads\//, "").split("?")[0],
        );
        if (existsSync(p)) targetThumbnailPath = p;
      } else if (cleanThumb.startsWith("/outputs/")) {
        const outputsDir = path.resolve(__dirname, "../outputs");
        const p = path.join(
          outputsDir,
          cleanThumb.replace(/^\/outputs\//, "").split("?")[0],
        );
        if (existsSync(p)) targetThumbnailPath = p;
      } else if (
        cleanThumb.startsWith("http://") ||
        cleanThumb.startsWith("https://")
      ) {
        const fetchThumb = await fetch(cleanThumb);
        if (fetchThumb.ok) {
          const ext = cleanThumb.toLowerCase().includes(".png")
            ? ".png"
            : ".jpg";
          const tempThumbFile = path.join(
            downloadsDir,
            `temp_thumb_${Date.now()}${ext}`,
          );
          await fs.writeFile(
            tempThumbFile,
            Buffer.from(await fetchThumb.arrayBuffer()),
          );
          targetThumbnailPath = tempThumbFile;
        }
      } else if (existsSync(cleanThumb)) {
        targetThumbnailPath = cleanThumb;
      }
    }

    if (!targetThumbnailPath || !existsSync(targetThumbnailPath)) {
      return res.status(404).json({
        success: false,
        error: "Không tìm thấy file avatar/thumbnail để cập nhật",
      });
    }

    await updateVideoThumbnail(video_id, targetThumbnailPath);
    res.json({
      success: true,
      message: `Đã cập nhật thumbnail thành công cho video ${video_id}!`,
    });
  } catch (err: any) {
    console.error(`❌ [YouTube Set Thumbnail Error]: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Facebook Integration (Reels & Videos) ────────────────────────────
app.get("/api/facebook/status", async (_req: any, res: any) => {
  try {
    const status = await getFacebookStatus();
    res.json(status);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/facebook/config", async (req: any, res: any) => {
  try {
    const { access_token, accessToken, page_id, pageId } = req.body || {};
    const updated = saveFacebookConfig({
      accessToken: access_token || accessToken,
      pageId: page_id || pageId,
    });
    const status = await getFacebookStatus();
    res.json({ ...status, config: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

async function resolveOrGenerateFacebookCoverBuffer(opts: {
  matchedMeta?: any;
  explicitThumbnailUrl?: string;
  title: string;
  description: string;
  isLongVideo: boolean;
}): Promise<Buffer | undefined> {
  const { matchedMeta, explicitThumbnailUrl, title, description, isLongVideo } = opts;

  // 1. Explicit data:image base64 from UI file picker
  if (explicitThumbnailUrl && explicitThumbnailUrl.startsWith("data:image/")) {
    try {
      const base64Part = explicitThumbnailUrl.split(",")[1];
      if (base64Part) {
        const buf = Buffer.from(base64Part, "base64");
        if (buf.length > 1000) return buf;
      }
    } catch {}
  }

  // 2. Prefer explicit URL or existing Remotion cover / thumbnail_url (already has bold Title & visual hook)
  const thumbUrl: string =
    (explicitThumbnailUrl && !explicitThumbnailUrl.startsWith("data:") ? explicitThumbnailUrl : "") ||
    matchedMeta?.thumbnail_url ||
    matchedMeta?.images?.[0] ||
    "";
  if (thumbUrl) {
    try {
      if (thumbUrl.includes(".amazonaws.com/") && S3_BUCKET) {
        const key = decodeURIComponent(thumbUrl.split(".amazonaws.com/")[1].split("?")[0]);
        const s3Obj = await s3Client.send(
          new GetObjectCommand({ Bucket: matchedMeta?.s3_bucket || S3_BUCKET, Key: key }),
        );
        if (s3Obj.Body) {
          const chunks: Buffer[] = [];
          for await (const ch of s3Obj.Body as any) chunks.push(Buffer.from(ch));
          const buf = Buffer.concat(chunks);
          if (buf.length > 1000) return buf;
        }
      } else if (thumbUrl.startsWith("http://") || thumbUrl.startsWith("https://")) {
        const r = await fetch(thumbUrl);
        if (r.ok) {
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > 1000) return buf;
        }
      }
    } catch (e: any) {
      console.warn(`⚠️ [Facebook Cover] Could not fetch existing cover (${thumbUrl}): ${e.message}`);
    }
  }

  // 2. Fallback: generate an eye-catching Title + Hook cover image via sharp + SVG
  try {
    const { default: sharp } = await import("sharp");
    const W = isLongVideo ? 1280 : 720;
    const H = isLongVideo ? 720 : 1280;
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const wrapLines = (text: string, maxChars: number, maxLines: number): string[] => {
      const words = text.replace(/\s+/g, " ").trim().split(" ");
      const lines: string[] = [];
      let cur = "";
      for (const w of words) {
        if ((cur + " " + w).trim().length <= maxChars) {
          cur = (cur + " " + w).trim();
        } else {
          if (cur) lines.push(cur);
          cur = w;
          if (lines.length >= maxLines) break;
        }
      }
      if (cur && lines.length < maxLines) lines.push(cur);
      return lines;
    };

    const cleanTitle = (title || "Video mới").trim();
    const cleanDesc = (description || "")
      .replace(/#\S+/g, "")
      .replace(cleanTitle, "")
      .replace(/\s+/g, " ")
      .trim();
    const titleLines = wrapLines(cleanTitle.toUpperCase(), isLongVideo ? 24 : 16, 3);
    const descLines = wrapLines(cleanDesc, isLongVideo ? 52 : 32, 3);

    const titleY0 = isLongVideo ? 225 : 420;
    const titleGap = isLongVideo ? 76 : 64;
    const descY0 = titleY0 + titleLines.length * titleGap + 36;
    const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="50%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#090d16"/>
        </linearGradient>
        <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#ef4444"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <rect x="${W * 0.06}" y="${titleY0 - 95}" width="260" height="44" rx="22" fill="url(#accent)"/>
      <text x="${W * 0.06 + 130}" y="${titleY0 - 66}" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800">VIDEO ĐẶC SẮC</text>
      ${titleLines.map((l, i) => `<text x="${W * 0.06}" y="${titleY0 + i * titleGap}" fill="#facc15" font-family="Arial, Helvetica, sans-serif" font-size="${isLongVideo ? 60 : 48}" font-weight="900">${esc(l)}</text>`).join("")}
      ${descLines.map((l, i) => `<text x="${W * 0.06}" y="${descY0 + i * 38}" fill="#e2e8f0" font-family="Arial, Helvetica, sans-serif" font-size="${isLongVideo ? 28 : 24}" font-weight="500">${esc(l)}</text>`).join("")}
    </svg>`;
    return await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
  } catch (e: any) {
    console.warn(`⚠️ [Facebook Cover] Fallback cover generation failed: ${e.message}`);
    return undefined;
  }
}

app.post("/api/facebook/upload", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(600000); // 10 minutes upload timeout
  if (res.setTimeout) res.setTimeout(600000);
  const keepAlive = startJsonKeepAlive(res);
  const finishJson = (_status: number, body: any) => keepAlive.send(body);
  try {
    const {
      video_url,
      local_path,
      video_id,
      page_id,
      thumbnail_url,
      title = "Video mới",
      description = "",
      video_type = "reel", // 'reel' (Facebook Reels/Shorts) hoặc 'feed' (Video thông thường)
    } = req.body || {};

    // Check metadata for S3 key so long/remote videos can be pulled directly by Facebook via file_url (no 500MB local round-trip!)
    const cleanUrl = typeof video_url === "string" ? video_url.split("?")[0].trim() : "";
    const shortIdFromUrl = cleanUrl.match(/\/(?:out-long|out)\/([^/]+)\//)?.[1] || "";
    const metaList = await loadMetadata();
    const matchedMeta: any = metaList.find((m: any) => {
      if (video_id && (m.id === video_id || m.shorts_id === video_id || m.id === `long_${video_id}` || m.id === `shorts_${video_id}`)) return true;
      if (shortIdFromUrl && (m.shorts_id === shortIdFromUrl || m.id === `long_${shortIdFromUrl}` || m.id === `shorts_${shortIdFromUrl}`)) return true;
      if (cleanUrl && (m.stream_url === cleanUrl || m.s3_url === cleanUrl)) return true;
      return false;
    });

    const isLongVideo = Boolean(
      video_type === "feed" ||
      matchedMeta?.video_format === "long" ||
      matchedMeta?.aspect_ratio === "16:9" ||
      (matchedMeta?.duration_seconds && Number(matchedMeta.duration_seconds) > 90) ||
      String(matchedMeta?.id || "").startsWith("long_"),
    );

    let remoteS3Url: string | undefined;
    if (matchedMeta?.s3_key && S3_BUCKET) {
      try {
        remoteS3Url = await generatePresignedUrl(matchedMeta.s3_key, 7200);
      } catch (e: any) {
        console.warn(`⚠️ [Facebook] Presign S3 URL failed: ${e.message}`);
      }
    }

    // For long/feed videos that already exist on S3, let Facebook pull directly via file_url without downloading 500MB+ locally
    let targetFilePath: string | null = null;
    if (!(isLongVideo && remoteS3Url)) {
      targetFilePath = await resolveOrDownloadVideoForUpload({
        local_path,
        video_url,
        video_id,
        platform: "Facebook",
      });
    }

    if (!remoteS3Url && (!targetFilePath || !existsSync(targetFilePath))) {
      return finishJson(404, {
        success: false,
        error: `Không tìm thấy file video để upload lên Facebook (đường dẫn: ${targetFilePath || video_url})`,
      });
    }

    // 2. Prepare cover thumbnail (existing cover image with Title/Hook, or auto-generated Title+Summary cover)
    const thumbnailBuffer = await resolveOrGenerateFacebookCoverBuffer({
      matchedMeta,
      explicitThumbnailUrl: typeof thumbnail_url === "string" ? thumbnail_url.trim() : undefined,
      title: title.trim(),
      description: description.trim(),
      isLongVideo,
    });

    // 3. Upload to Facebook
    const result = await uploadVideoToFacebook({
      filePath: targetFilePath || undefined,
      remoteVideoUrl: remoteS3Url,
      thumbnailBuffer,
      title: title.trim(),
      description: description.trim(),
      pageId: page_id,
      videoType: isLongVideo ? "feed" : video_type,
    });

    if (!result.success) {
      return finishJson(400, result);
    }

    // 3. Update metadata if matching record found
    try {
      const meta = await loadMetadata();
      let updatedAny = false;
      const updatedMeta = meta.map((item: any) => {
        const isMatch =
          (matchedMeta && item.id === matchedMeta.id) ||
          (video_id && (item.id === video_id || item.shorts_id === video_id || item.id === `long_${video_id}` || item.id === `shorts_${video_id}`)) ||
          (targetFilePath && item.local_path && path.resolve(item.local_path) === path.resolve(targetFilePath));
        if (isMatch) {
          updatedAny = true;
          return {
            ...item,
            fb_video_id: result.videoId,
            fb_post_url: result.postUrl,
            fb_reel_url: result.reelUrl,
            fb_page_id: result.pageId,
            fb_published_at: new Date().toISOString(),
          };
        }
        return item;
      });
      if (updatedAny) {
        await saveMetadata(updatedMeta);
      }
    } catch (saveErr) {
      console.warn(
        "⚠️ [Facebook] Could not update metadata with Facebook info:",
        saveErr,
      );
    }

    return finishJson(200, result);
  } catch (err: any) {
    console.error(`❌ [Facebook Upload API Error]: ${err.message}`);
    finishJson(500, { success: false, error: err.message });
  }
});

function getCleanStorySummary(v: any): string {
  const rawDesc = v.description;
  if (rawDesc && typeof rawDesc === "string") {
    const trimmed = rawDesc.trim();
    if (
      !trimmed.startsWith("{") &&
      !trimmed.includes('"prompt1"') &&
      !trimmed.includes("CHARACTER BIBLE") &&
      !trimmed.includes("Cinematic 3D") &&
      !trimmed.includes("DUB_TIMELINE:")
    ) {
      return trimmed;
    }
  }

  // If description is missing or is raw prompt JSON, extract clean story summary
  const title = v.title || v.product_name || "Câu chuyện hoạt hình";
  let promptObj: any = null;
  if (typeof v.prompt === "string" && v.prompt.trim().startsWith("{")) {
    try {
      promptObj = JSON.parse(v.prompt);
    } catch {}
  } else if (typeof v.prompt === "object" && v.prompt !== null) {
    promptObj = v.prompt;
  }

  if (promptObj) {
    const storyTitle = promptObj.story_title || title;
    const storyTheme = promptObj.story_theme || "";
    const highlights: string[] = [];
    for (let i = 1; i <= 6; i++) {
      const d = promptObj[`dialogue${i}`];
      if (d && typeof d === "string") {
        const firstLine = d.split("\n")[0]?.trim();
        if (firstLine && highlights.length < 3) {
          highlights.push(firstLine);
        }
      }
    }

    let summary = `Cùng theo dõi câu chuyện hoạt hình chibi đáng yêu: "${storyTitle}".`;
    if (storyTheme) {
      summary += `\n${storyTheme}`;
    } else {
      summary += `\nMột câu chuyện dễ thương, ấm áp và ngập tràn tiếng cười của các bạn nhỏ!`;
    }

    if (highlights.length > 0) {
      summary +=
        `\n\n💬 Điểm nhấn câu chuyện:\n` +
        highlights.map((l) => `• ${l}`).join("\n");
    }

    summary += `\n\nĐừng quên nhấn Like & Đăng ký kênh để đón xem những tập mới nhất nhé!\n#hoathinh #chibi #shorts`;
    return summary;
  }

  return `Cùng theo dõi câu chuyện hoạt hình chibi đáng yêu: "${title}". Chúc các bạn xem video vui vẻ!\n\n#hoathinh #chibi #shorts`;
}

// ── REST: List all videos ─────────────────────────────────────────────────────
app.get("/api/videos", async (req: any, res: any) => {
  try {
    // Video của Shorts Studio / Video Dài được quản lý riêng ở 2 mục đó → ẩn khỏi Dashboard
    const fmt = String(req.query.format || "");
    const list = (await loadMetadata()).filter((v: any) => {
      if (isStudioVideo(v)) return false;
      if (fmt === "long")
        return v.video_format === "long" || v.aspect_ratio === "16:9";
      if (fmt === "short")
        return !(v.video_format === "long" || v.aspect_ratio === "16:9");
      return true;
    });
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const start = (page - 1) * limit;
    const paginated = list.slice(start, start + limit);

    // Generate pre-signed URL for streaming secure private S3 files + normalize legacy objects
    const dataWithPresigned = await Promise.all(
      paginated.map(async (v: any) => {
        let streamUrl = v.s3_url;
        if (v.s3_key && S3_BUCKET) {
          try {
            streamUrl = await generatePresignedUrl(v.s3_key, 7200); // 2 hours
          } catch (e: any) {
            console.warn(
              `⚠️ [S3] Failed to generate presigned URL for ${v.s3_key}:`,
              e.message,
            );
          }
        }

        // Normalize old database format compatibility (omit heavy `prompt` blob in list view unless ?full=1)
        const wantFull = req.query.full === "1";
        const base: any = wantFull ? { ...v } : { ...v, prompt: undefined };
        if (!wantFull) delete base.prompt;
        return {
          ...base,
          title: v.title || v.product_name || "Untitled",
          description: getCleanStorySummary(v),
          tags: v.tags || (v.category ? [`#${v.category}`] : []),
          stream_url: streamUrl,
        };
      }),
    );

    res.json({
      success: true,
      data: dataWithPresigned,
      total: list.length,
      page,
      limit,
      totalPages: Math.ceil(list.length / limit) || 1,
      has_more: start + limit < list.length,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Get video by ID ─────────────────────────────────────────────────────
app.get("/api/videos/:id", async (req: any, res: any) => {
  try {
    const list = await loadMetadata();
    const video = list.find((v) => v.id === req.params.id) as any;
    if (!video) {
      return res.status(404).json({ success: false, error: "Video not found" });
    }
    let streamUrl = video.s3_url;
    if (video.s3_key && S3_BUCKET) {
      try {
        streamUrl = await generatePresignedUrl(video.s3_key, 7200);
      } catch (e: any) {
        console.warn(
          `⚠️ [S3] Failed to generate presigned URL for ${video.s3_key}:`,
          e.message,
        );
      }
    }

    // Normalize old format compatibility
    const normalized = {
      ...video,
      title: video.title || video.product_name || "Untitled",
      description: getCleanStorySummary(video),
      tags: video.tags || (video.category ? [`#${video.category}`] : []),
      stream_url: streamUrl,
    };

    res.json({ success: true, data: normalized });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Delete video by ID ──────────────────────────────────────────────────
app.delete("/api/videos/:id", async (req: any, res: any) => {
  try {
    const list = await loadMetadata();
    const idx = list.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Video not found" });
    }
    const [removed] = list.splice(idx, 1);
    await saveMetadata(list);

    // Track as deleted so auto-sync never revives it
    if (removed.s3_url) markVideoPathDeleted(removed.s3_url);
    if (removed.local_path) markVideoPathDeleted(removed.local_path);
    if (removed.stream_url) markVideoPathDeleted(removed.stream_url);
    // …and a pull from the other machine does not bring it back (only `vid_` ids: those are never used twice)
    if (removed.id.startsWith("vid_")) markVideoPathDeleted(removed.id);

    // Delete local physical video and thumbnail files
    try {
      if (removed.local_path && existsSync(removed.local_path)) {
        unlinkSync(removed.local_path);
        console.log(
          `🗑️ [DeleteVideo] Removed local file: ${removed.local_path}`,
        );
        const thumbPath = removed.local_path.replace(/\.mp4$/i, "_thumb.jpg");
        if (existsSync(thumbPath)) {
          unlinkSync(thumbPath);
          console.log(`🗑️ [DeleteVideo] Removed thumbnail: ${thumbPath}`);
        }
      }
      if (removed.s3_url && removed.s3_url.startsWith("/downloads/")) {
        const downloadsDir = path.resolve(__dirname, "../data/downloads");
        const fullLocalPath = path.join(
          downloadsDir,
          removed.s3_url.replace(/^\/downloads\//, ""),
        );
        if (existsSync(fullLocalPath)) {
          unlinkSync(fullLocalPath);
          console.log(`🗑️ [DeleteVideo] Removed local file: ${fullLocalPath}`);
          const thumbPath = fullLocalPath.replace(/\.mp4$/i, "_thumb.jpg");
          if (existsSync(thumbPath)) unlinkSync(thumbPath);
        }
      }
    } catch (cleanErr: any) {
      console.warn(
        `⚠️ [DeleteVideo] Error removing physical files: ${cleanErr.message}`,
      );
    }

    // The copies on S3: the uploaded video + pictures, and this file in the job's synced media
    cleanupDeleted(removed);
    const jobRel = removed.local_path
      ? path.relative(path.resolve(__dirname, "../data/downloads"), removed.local_path).split(path.sep)
      : [];
    if (jobRel.length === 2 && jobRel[0] !== "..")
      deleteRemoteJobFile(jobRel[0], jobRel[1]).catch(() => {});

    res.json({ success: true, deleted: removed.id, title: removed.title });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Update video details by ID ──────────────────────────────────────────
app.put("/api/videos/:id", async (req: any, res: any) => {
  try {
    const { title, description, tags, images, thumbnail_url } = req.body;
    const list = await loadMetadata();
    const idx = list.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Video not found" });
    }
    const before = structuredClone(list[idx]);

    if (title !== undefined) list[idx].title = title;
    if (description !== undefined) list[idx].description = description;
    if (req.body.caption !== undefined) list[idx].caption = req.body.caption;
    if (req.body.description_vi !== undefined)
      list[idx].description_vi = req.body.description_vi;
    if (tags !== undefined) list[idx].tags = tags;
    if (images !== undefined) list[idx].images = images;
    if (thumbnail_url !== undefined) list[idx].thumbnail_url = thumbnail_url;

    list[idx].updated_at = new Date().toISOString();

    await saveMetadata(list);
    cleanupReplaced(before, list[idx]);
    res.json({ success: true, data: list[idx] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Generate/Regenerate Vietnamese caption using Gemini API ────────────
app.post("/api/pipeline/generate-caption", async (req: any, res: any) => {
  try {
    const { productName, category, imageUrl } = req.body;
    if (!productName) {
      return res
        .status(400)
        .json({ success: false, error: "Missing productName" });
    }
    console.log(
      `🤖 [CaptionGen] Regenerating caption for: "${productName}" (${category || "tech"})`,
    );
    const caption = await generateVideoDescriptionVi(
      productName,
      category || "tech",
      imageUrl,
    );
    res.json({ success: true, caption });
  } catch (err: any) {
    console.error(`❌ [CaptionGen] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Upload Video (Base64 dataUrl -> Local Disk / S3) ──────────────────
app.post("/api/upload/video", async (req: any, res: any) => {
  try {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ success: false, error: "Missing dataUrl" });
    }

    const match = dataUrl.match(/^data:(video\/[a-zA-Z0-9\+\-]+);base64,(.+)$/);
    let buffer: Buffer;
    let ext = "mp4";

    if (match) {
      const mimeType = match[1];
      ext = mimeType.split("/")[1] || "mp4";
      if (ext === "quicktime") ext = "mov";
      buffer = Buffer.from(match[2], "base64");
    } else {
      buffer = Buffer.from(dataUrl, "base64");
    }

    const nameWithoutExt = (filename || "uploaded").replace(/\.[^/.]+$/, "");
    const safeName = nameWithoutExt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 30);
    const uniqueFilename = `uploaded_vid_${Date.now()}_${safeName}.${ext}`;
    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    await fs.mkdir(downloadsDir, { recursive: true });
    const localPath = path.join(downloadsDir, uniqueFilename);
    await fs.writeFile(localPath, buffer);
    const localUrl = `/downloads/${uniqueFilename}`;

    console.log(`✅ [UploadVideo] Saved video locally: ${localUrl}`);
    return res.json({
      success: true,
      url: localUrl,
      local_path: localPath,
      filename: uniqueFilename,
      title: filename ? filename.replace(/\.[^/.]+$/, "") : "Uploaded Video",
    });
  } catch (err: any) {
    console.error(`❌ [UploadVideo] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Concatenate multiple videos into a single video ───────────────────
app.post("/api/videos/concat", async (req: any, res: any) => {
  try {
    const { video_ids, video_paths, video_urls, title } = req.body;
    const pathsInput =
      Array.isArray(video_paths) && video_paths.length >= 2
        ? video_paths
        : Array.isArray(video_urls) && video_urls.length >= 2
          ? video_urls
          : null;
    const videoPaths: string[] = [];
    const list = await loadMetadata();
    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    mkdirSync(downloadsDir, { recursive: true });

    if (pathsInput) {
      for (const p of pathsInput) {
        let resolvedPath = p;

        if (p.startsWith("http://") || p.startsWith("https://")) {
          // Download remote/s3 video to local temp file
          try {
            const tempFile = path.join(
              downloadsDir,
              `temp_concat_${Date.now()}_${randomUUID().slice(0, 6)}.mp4`,
            );
            const response = await axios.get(p, {
              responseType: "arraybuffer",
              timeout: 60000,
            });
            await fs.writeFile(tempFile, Buffer.from(response.data));
            resolvedPath = tempFile;
          } catch (dlErr: any) {
            console.error(
              `[Concat] Failed to download URL ${p}:`,
              dlErr.message,
            );
            return res.status(400).json({
              success: false,
              error: `Failed to download video: ${dlErr.message}`,
            });
          }
        } else if (p.startsWith("/downloads/")) {
          resolvedPath = path.resolve(__dirname, "..", p.replace(/^\//, ""));
        }

        // Fallback check if path has double extension or missing extension or relative filename
        if (!existsSync(resolvedPath)) {
          const basename = path.basename(p);
          const candidate1 = path.join(downloadsDir, basename);
          const candidate2 = path.join(
            downloadsDir,
            basename.replace(/\.mp4\.mp4$/, ".mp4"),
          );
          const candidate3 = path.join(
            downloadsDir,
            basename.replace(/_mp4\.mp4$/, ".mp4"),
          );

          if (existsSync(candidate1)) resolvedPath = candidate1;
          else if (existsSync(candidate2)) resolvedPath = candidate2;
          else if (existsSync(candidate3)) resolvedPath = candidate3;
          else {
            // Search directory for matching file prefix
            const allFiles = readdirSync(downloadsDir);
            const matched = allFiles.find((f) =>
              f.includes(basename.slice(0, 20)),
            );
            if (matched) {
              resolvedPath = path.join(downloadsDir, matched);
            } else {
              return res
                .status(404)
                .json({ success: false, error: `File not found: ${p}` });
            }
          }
        }
        videoPaths.push(resolvedPath);
      }
    } else if (Array.isArray(video_ids) && video_ids.length >= 2) {
      for (const id of video_ids) {
        const v = list.find((item: any) => item.id === id);
        if (!v) {
          return res
            .status(404)
            .json({ success: false, error: `Video with ID ${id} not found` });
        }

        let resolvedPath = v.local_path;
        if (!resolvedPath || !existsSync(resolvedPath)) {
          if (v.stream_url && v.stream_url.startsWith("/downloads/")) {
            resolvedPath = path.resolve(
              __dirname,
              "..",
              v.stream_url.replace(/^\//, ""),
            );
          } else if (v.s3_key) {
            const downloadsDir = path.resolve(__dirname, "../data/downloads");
            mkdirSync(downloadsDir, { recursive: true });
            const tempFile = path.join(
              downloadsDir,
              `temp_concat_${Date.now()}_${randomUUID().slice(0, 6)}.mp4`,
            );
            const streamUrl = await generatePresignedUrl(v.s3_key, 3600);
            const response = await axios.get(streamUrl, {
              responseType: "arraybuffer",
            });
            await fs.writeFile(tempFile, Buffer.from(response.data));
            resolvedPath = tempFile;
          }
        }

        if (!resolvedPath || !existsSync(resolvedPath)) {
          return res.status(404).json({
            success: false,
            error: `Local file for video "${v.title || id}" not found`,
          });
        }

        videoPaths.push(resolvedPath);
      }
    } else {
      return res.status(400).json({
        success: false,
        error: "Must provide at least 2 videos to concatenate",
      });
    }

    const finalTitle = title || `Stitched Story (${videoPaths.length} videos)`;
    const safeTitle = finalTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 30);
    mkdirSync(downloadsDir, { recursive: true });
    const outputFilename = `stitched_${Date.now()}_${safeTitle}.mp4`;
    const outputPath = path.join(downloadsDir, outputFilename);

    console.log(
      `🎬 [Concat] Merging ${videoPaths.length} videos into ${outputPath}...`,
    );
    await concatenateVideos(videoPaths, outputPath);

    // Upload to S3 if bucket is configured
    let s3Url = `/downloads/${outputFilename}`;
    let s3Key = "";
    if (S3_BUCKET) {
      try {
        const fileStream = await fs.readFile(outputPath);
        s3Key = `videos/${outputFilename}`;
        const upload = new Upload({
          client: s3Client,
          params: {
            Bucket: S3_BUCKET,
            Key: s3Key,
            Body: fileStream,
            ContentType: "video/mp4",
          },
        });
        await upload.done();
        s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
        console.log(`✅ [Concat] Uploaded concatenated video to S3: ${s3Url}`);
      } catch (s3Err: any) {
        console.warn(
          `⚠️ [Concat] S3 upload failed, using local stream URL: ${s3Err.message}`,
        );
      }
    }

    const firstVideo = list.find(
      (v: any) => video_ids && v.id === video_ids[0],
    );

    const newVideo: VideoMetadata = {
      id: `vid_concat_${randomUUID().split("-")[0]}`,
      product_name: finalTitle,
      title: finalTitle,
      prompt: `Concatenated video stitched from ${videoPaths.length} clips`,
      description: `Chuỗi video được nối liền từ ${videoPaths.length} phân cảnh.`,
      tags: ["#affiliate", "#stitched", "#fullvideo"],
      s3_url: s3Url,
      s3_key: s3Key,
      local_path: outputPath,
      thumbnail_url: firstVideo?.thumbnail_url || "",
      images: firstVideo?.images || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    list.unshift(newVideo);
    await saveMetadata(list);

    res.json({ success: true, video: newVideo });
  } catch (err: any) {
    console.error(`❌ [Concat] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Character Registry Endpoints ─────────────────────────────────────
app.get("/api/characters", async (req: any, res: any) => {
  try {
    const list = await loadCharacters();
    res.json({ success: true, data: Object.values(list) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/characters", async (req: any, res: any) => {
  try {
    const character = req.body;
    if (!character.id || !character.name) {
      return res
        .status(400)
        .json({ success: false, error: "Character id and name are required" });
    }
    const updated = await upsertCharacter(character);
    res.json({ success: true, character: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete("/api/characters/:id", async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const gone = (await loadCharacters())[id];
    const ok = await deleteCharacter(id);
    if (ok) cleanupDeleted(gone);
    res.json({ success: ok });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Analyze Video Dialogue Timestamps & Sync Character Voices ───────
app.post("/api/pipeline/analyze-voice-sync", async (req: any, res: any) => {
  try {
    const { video_id, video_path, script } = req.body;
    const list = await loadMetadata();
    let resolvedPath = video_path;

    if (!resolvedPath && video_id) {
      const v = list.find((item: any) => item.id === video_id);
      if (v) {
        resolvedPath = v.local_path;
        if (!resolvedPath || !existsSync(resolvedPath)) {
          if (v.stream_url && v.stream_url.startsWith("/downloads/")) {
            resolvedPath = path.resolve(
              __dirname,
              "..",
              v.stream_url.replace(/^\//, ""),
            );
          }
        }
      }
    }

    if (resolvedPath && resolvedPath.startsWith("/downloads/")) {
      resolvedPath = path.resolve(
        __dirname,
        "..",
        resolvedPath.replace(/^\//, ""),
      );
    }

    if (!resolvedPath || !existsSync(resolvedPath)) {
      return res
        .status(404)
        .json({ success: false, error: "Target video file not found on disk" });
    }

    const charactersObj = await loadCharacters();
    const knownCharIds = Object.keys(charactersObj);

    // 1. Analyze timestamps using Gemini 2.5
    console.log(
      `🤖 [VoiceSync] Step 1: Analyzing dialogue timestamps for ${path.basename(resolvedPath)}...`,
    );
    const analysis = await analyzeVideoDialogueTimestamps(
      resolvedPath,
      script,
      knownCharIds,
    );

    // 2. Synthesize audio per segment with character voice consistency
    console.log(
      `🎙️ [VoiceSync] Step 2: Synthesizing ${analysis.segments.length} character audio clips...`,
    );
    const audioSegments = await generateMultiVoiceDialogueAudio(
      analysis.segments,
    );

    // 3. Mux timestamped audio onto video
    const outputFilename = `voiced_sync_${Date.now()}_${path.basename(resolvedPath)}`;
    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    mkdirSync(downloadsDir, { recursive: true });
    const outputPath = path.join(downloadsDir, outputFilename);

    console.log(`🎬 [VoiceSync] Step 3: Muxing audio clips onto video...`);
    await muxTimestampedAudioSegments(resolvedPath, audioSegments, outputPath);

    // 4. Clean intermediate audio files
    for (const seg of audioSegments) {
      try {
        await fs.unlink(seg.audio_path);
      } catch {}
    }

    // 5. Upload to S3 if configured
    let s3Url = `/downloads/${outputFilename}`;
    let s3Key = "";
    if (S3_BUCKET) {
      try {
        const fileStream = await fs.readFile(outputPath);
        s3Key = `videos/${outputFilename}`;
        const upload = new Upload({
          client: s3Client,
          params: {
            Bucket: S3_BUCKET,
            Key: s3Key,
            Body: fileStream,
            ContentType: "video/mp4",
          },
        });
        await upload.done();
        s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
      } catch (s3Err: any) {
        console.warn(`⚠️ [VoiceSync] S3 upload failed: ${s3Err.message}`);
      }
    }

    // Extract thumbnail for voiced video
    const thumbFilename = `${path.basename(outputPath, ".mp4")}_thumb.jpg`;
    const thumbPath = path.join(downloadsDir, thumbFilename);
    let voicedThumbUrl = "";
    if (extractVideoThumbnailSync(outputPath, thumbPath)) {
      voicedThumbUrl = `/downloads/${thumbFilename}`;
    }

    const newVideo: VideoMetadata = {
      id: `vid_voiced_${randomUUID().split("-")[0]}`,
      product_name: "Voiced Video (Gemini + ElevenLabs Sync)",
      title: `Voiced Sync - ${path.basename(resolvedPath, ".mp4")}`,
      prompt: `Video synchronized with fixed character voice IDs and Gemini timestamps`,
      description: `Video đã được tự động phân tích mốc thời gian và lồng giọng chuẩn từng nhân vật.`,
      tags: ["#affiliate", "#voiced", "#voicesync", "#elevenlabs"],
      s3_url: s3Url,
      s3_key: s3Key,
      local_path: outputPath,
      thumbnail_url: voicedThumbUrl,
      images: voicedThumbUrl ? [voicedThumbUrl] : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    list.unshift(newVideo);
    await saveMetadata(list);

    res.json({
      success: true,
      analysis,
      video: newVideo,
    });
  } catch (err: any) {
    console.error(`❌ [VoiceSync] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Manual Trim Start of Video (Cut initial freeze-frame & Re-upload to S3) ──
app.post("/api/videos/trim-start", async (req: any, res: any) => {
  try {
    const { video_id, video_url, local_path } = req.body;
    const trimSeconds = Math.max(
      0.1,
      Math.min(30, parseFloat(req.body.trim_seconds) || 0.6),
    );
    console.log(
      `✂️  [TrimStart] Requested trim of ${trimSeconds}s for video:`,
      { video_id, video_url, local_path },
    );

    const list = await loadMetadata();
    let targetVideo: VideoMetadata | undefined = undefined;
    if (video_id) {
      targetVideo = list.find((v) => v.id === video_id);
    }

    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    let resolvedPath: string | null = null;

    // 1. Try local_path from request
    if (local_path && existsSync(local_path)) {
      resolvedPath = local_path;
    }

    // 2. Try targetVideo.local_path
    if (
      !resolvedPath &&
      targetVideo?.local_path &&
      existsSync(targetVideo.local_path)
    ) {
      resolvedPath = targetVideo.local_path;
    }

    // 3. Try to locate by filename in downloadsDir (including subdirectories)
    const candidateUrls = [
      video_url,
      targetVideo?.s3_url,
      targetVideo?.stream_url,
    ].filter(Boolean) as string[];
    if (!resolvedPath && candidateUrls.length > 0) {
      for (const rawUrl of candidateUrls) {
        let cleanUrl = rawUrl.split("?")[0];
        const base = path.basename(cleanUrl);
        if (base && base.endsWith(".mp4")) {
          // Check direct downloadsDir
          const direct = path.join(downloadsDir, base);
          if (existsSync(direct)) {
            resolvedPath = direct;
            break;
          }
          // Search recursively in downloadsDir
          const findRecursive = (dir: string): string | null => {
            if (!existsSync(dir)) return null;
            const entries = readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                const found = findRecursive(full);
                if (found) return found;
              } else if (entry.name === base) {
                return full;
              }
            }
            return null;
          };
          const found = findRecursive(downloadsDir);
          if (found) {
            resolvedPath = found;
            break;
          }
        }
      }
    }

    // 4. If still not found locally but we have a remote URL, download it temporarily
    if (!resolvedPath && candidateUrls.length > 0) {
      const fetchUrl = candidateUrls.find(
        (u) => u.startsWith("http://") || u.startsWith("https://"),
      );
      if (fetchUrl) {
        console.log(
          `📥 [TrimStart] Downloading video from ${fetchUrl} for trimming...`,
        );
        const base =
          path.basename(fetchUrl.split("?")[0]) ||
          `downloaded_trim_${Date.now()}.mp4`;
        const tempLocal = path.join(downloadsDir, base);
        const resp = await axios.get(fetchUrl, {
          responseType: "arraybuffer",
          timeout: 30000,
        });
        writeFileSync(tempLocal, Buffer.from(resp.data));
        if (existsSync(tempLocal)) {
          resolvedPath = tempLocal;
        }
      }
    }

    if (!resolvedPath || !existsSync(resolvedPath)) {
      return res.status(404).json({
        success: false,
        error: "Không tìm thấy file video trên hệ thống để thực hiện cắt.",
      });
    }

    console.log(
      `✂️  [TrimStart] Executing FFmpeg trim on: ${resolvedPath} (cutting first ${trimSeconds}s)...`,
    );
    const ffmpeg = getFfmpegCmd();
    const tempTrimmed = resolvedPath.replace(
      /\.mp4$/,
      `_trimtemp_${Date.now()}.mp4`,
    );

    // Execute FFmpeg trim
    execSync(
      `"${ffmpeg}" -y -ss ${trimSeconds} -i "${resolvedPath}" -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart "${tempTrimmed}"`,
      { stdio: "ignore" },
    );

    if (!existsSync(tempTrimmed) || statSync(tempTrimmed).size < 1000) {
      throw new Error(
        "FFmpeg trim failed: output file is invalid or too small",
      );
    }

    // Replace original file with trimmed version
    renameSync(tempTrimmed, resolvedPath);
    console.log(
      `✅ [TrimStart] Replaced original video with trimmed file: ${resolvedPath}`,
    );

    // Update thumbnail frame
    const thumbFilename = `${path.basename(resolvedPath, ".mp4")}_thumb.jpg`;
    const thumbPath = path.join(path.dirname(resolvedPath), thumbFilename);
    let newThumbUrl = targetVideo?.thumbnail_url || "";
    if (extractVideoThumbnailSync(resolvedPath, thumbPath)) {
      newThumbUrl = "/downloads/" + path.relative(downloadsDir, thumbPath);
    }

    // Re-upload to S3 if configured
    let s3Url =
      targetVideo?.s3_url ||
      `/downloads/${path.relative(downloadsDir, resolvedPath)}`;
    let s3Key = targetVideo?.s3_key || "";
    if (S3_BUCKET) {
      try {
        console.log(`☁️  [TrimStart] Re-uploading trimmed video to S3...`);
        const fileBuffer = readFileSync(resolvedPath);
        if (!s3Key) {
          s3Key = `videos/${path.basename(resolvedPath)}`;
        }
        const upload = new Upload({
          client: s3Client,
          params: {
            Bucket: S3_BUCKET,
            Key: s3Key,
            Body: fileBuffer,
            ContentType: "video/mp4",
          },
        });
        await upload.done();
        s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
        console.log(`✅ [TrimStart] Uploaded trimmed video to S3: ${s3Url}`);

        // Upload thumbnail to S3 as well
        if (existsSync(thumbPath)) {
          const thumbBuffer = readFileSync(thumbPath);
          const s3ThumbKey = `videos/${path.basename(thumbPath)}`;
          const thumbUpload = new Upload({
            client: s3Client,
            params: {
              Bucket: S3_BUCKET,
              Key: s3ThumbKey,
              Body: thumbBuffer,
              ContentType: "image/jpeg",
            },
          });
          await thumbUpload.done();
          newThumbUrl = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3ThumbKey}`;
        }
      } catch (s3Err: any) {
        console.warn(`⚠️ [TrimStart] S3 re-upload failed: ${s3Err.message}`);
      }
    }

    // Update database entry in metadata.json
    const newStat = statSync(resolvedPath);
    if (targetVideo) {
      targetVideo.size_bytes = newStat.size;
      targetVideo.updated_at = new Date().toISOString();
      targetVideo.local_path = resolvedPath;
      targetVideo.s3_url = s3Url;
      targetVideo.s3_key = s3Key;
      if (newThumbUrl) {
        targetVideo.thumbnail_url = newThumbUrl;
        if (!targetVideo.images || targetVideo.images.length === 0) {
          targetVideo.images = [newThumbUrl];
        }
      }
      await saveMetadata(list);
    }

    // Generate fresh presigned URL for playback if using S3
    let streamUrl = s3Url;
    if (s3Key && S3_BUCKET) {
      try {
        streamUrl = await generatePresignedUrl(s3Key, 7200);
      } catch {}
    }
    // Append timestamp for cache-busting
    const separator = streamUrl.includes("?") ? "&" : "?";
    streamUrl = `${streamUrl}${separator}t=${Date.now()}`;

    res.json({
      success: true,
      message: `Đã cắt ${trimSeconds}s đầu video và cập nhật lên S3 thành công!`,
      trim_seconds: trimSeconds,
      video: {
        ...(targetVideo || {}),
        id: targetVideo?.id || video_id,
        stream_url: streamUrl,
        s3_url: s3Url,
        thumbnail_url: newThumbUrl,
        size_bytes: newStat.size,
      },
    });
  } catch (err: any) {
    console.error(`❌ [TrimStart] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/products", async (req: any, res: any) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const wantFull = req.query.full === "1";
    const result = dbLoadProductsPaginated(page, limit);
    // Strip heavy detail-only fields (debate_messages, promptsObj) from paginated list view;
    // GenerateVideoModal fetches full details on demand via GET /api/products/:id.
    const items = wantFull
      ? result.products
      : result.products.map((p: any) => {
          const { debate_messages, promptsObj, ...rest } = p || {};
          const savedCount = Number(promptsObj?._sceneCount);
          const pKeys = promptsObj
            ? Object.keys(promptsObj)
                .map((k) => {
                  const m = k.match(/^prompt(\d+)$/i);
                  return m ? parseInt(m[1], 10) : 0;
                })
                .filter((n) => n > 0)
            : [];
          const scene_count =
            Number.isFinite(savedCount) && savedCount > 0
              ? savedCount
              : pKeys.length > 0
                ? Math.max(...pKeys)
                : undefined;
          return {
            ...rest,
            has_prompts: Boolean(promptsObj && Object.keys(promptsObj).length > 0),
            ...(scene_count ? { scene_count } : {}),
            ...(promptsObj?._visualStyle ? { visual_style: promptsObj._visualStyle } : {}),
          };
        });
    res.json({
      success: true,
      data: items,
      total: result.total,
      page,
      limit,
      totalPages: result.totalPages,
      has_more: result.has_more,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Get single product with full details (promptsObj, debate_messages, episodes) ─
app.get("/api/products/:id", (req: any, res: any, next: any) => {
  // Never shadow static sub-routes like GET /api/products/image-proxy defined below
  if (req.params.id === "image-proxy") return next();
  try {
    const product = dbFindProduct(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/products", async (req: any, res: any) => {
  try {
    const {
      name,
      category = "tech",
      affiliate_url = "",
      hashtags = [],
      image_url = "",
      description = "",
      images = [],
    } = req.body;
    if (!name)
      return res
        .status(400)
        .json({ success: false, error: "name is required" });

    // Upload main thumbnail image to S3 (non-blocking fallback)
    let finalImageUrl = image_url;
    if (image_url && !image_url.includes(".amazonaws.com/")) {
      finalImageUrl = await uploadImageToS3(image_url).catch(() => image_url);
    }

    // Upload gallery images to S3 in parallel safely
    let finalImagesList: string[] = [];
    if (Array.isArray(images) && images.length > 0) {
      finalImagesList = await Promise.all(
        images.map((img: string) =>
          img ? uploadImageToS3(img).catch(() => img) : Promise.resolve(""),
        ),
      ).then((res) => res.filter(Boolean));
    }

    const nowIso = new Date().toISOString();
    const newProduct = dbCreateProduct({
      id: `prod_${randomUUID().split("-")[0]}`,
      name,
      category,
      affiliate_url,
      hashtags,
      image_url: finalImageUrl,
      images:
        finalImagesList.length > 0
          ? finalImagesList
          : finalImageUrl
            ? [finalImageUrl]
            : [],
      description,
      enabled: true,
      created_at: req.body.created_at || nowIso,
      updated_at: nowIso,
      promptsObj: req.body.promptsObj || undefined,
      scene_images: req.body.scene_images || undefined,
      scene_urls: req.body.scene_urls || undefined,
      consensus_feedback: req.body.consensus_feedback || undefined,
      debate_messages: req.body.debate_messages || undefined,
      part_feedback: req.body.part_feedback || undefined,
    });
    res.json({ success: true, data: newProduct });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Cập nhật sản phẩm ───────────────────────────────────────────────────
app.put("/api/products/:id", async (req: any, res: any) => {
  try {
    const {
      name,
      category,
      affiliate_url,
      hashtags,
      enabled,
      image_url,
      description,
      images,
      promptsObj,
      scene_images,
      scene_urls,
      consensus_feedback,
      debate_messages,
      part_feedback,
      episodes,
      world_style,
    } = req.body;

    const existing = dbFindProduct(req.params.id);
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found" });
    }

    // Handle S3 image uploads before updating
    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (affiliate_url !== undefined) updates.affiliate_url = affiliate_url;
    if (hashtags !== undefined) updates.hashtags = hashtags;
    if (enabled !== undefined) updates.enabled = enabled;
    if (description !== undefined) updates.description = description;
    if (promptsObj !== undefined) updates.promptsObj = promptsObj;
    if (scene_images !== undefined) updates.scene_images = scene_images;
    if (scene_urls !== undefined) updates.scene_urls = scene_urls;
    if (consensus_feedback !== undefined)
      updates.consensus_feedback = consensus_feedback;
    if (debate_messages !== undefined)
      updates.debate_messages = debate_messages;
    if (part_feedback !== undefined) updates.part_feedback = part_feedback;
    if (episodes !== undefined) updates.episodes = episodes;
    if (world_style !== undefined) updates.world_style = world_style;

    if (image_url !== undefined) {
      let finalImageUrl = image_url;
      if (image_url && !image_url.includes(".amazonaws.com/")) {
        finalImageUrl = await uploadImageToS3(image_url);
      }
      updates.image_url = finalImageUrl;
    }

    if (images !== undefined && Array.isArray(images)) {
      const finalImagesList: string[] = [];
      for (const img of images) {
        if (img) {
          const uploaded = await uploadImageToS3(img);
          finalImagesList.push(uploaded);
        }
      }
      updates.images = finalImagesList;
    }

    const before = structuredClone(dbFindProduct(req.params.id));
    const updated = dbUpdateProduct(req.params.id, updates);
    cleanupReplaced(before, updated);
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Xóa sản phẩm ────────────────────────────────────────────────────────
app.delete("/api/products/:id", async (req: any, res: any) => {
  try {
    const gone = dbFindProduct(req.params.id);
    const deleted = dbDeleteProduct(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found" });
    }
    cleanupDeleted(gone);
    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Upload Image (Base64 dataUrl -> S3 or local disk fallback) ─────────
app.post("/api/upload/image", async (req: any, res: any) => {
  try {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ success: false, error: "Missing dataUrl" });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9\+\-]+);base64,(.+)$/);
    let buffer: Buffer;
    let mimeType = "image/jpeg";
    let ext = "jpg";

    if (match) {
      mimeType = match[1];
      ext = mimeType.split("/")[1] || "jpg";
      if (ext === "jpeg") ext = "jpg";
      buffer = Buffer.from(match[2], "base64");
    } else {
      buffer = Buffer.from(dataUrl, "base64");
    }

    const safeName = (filename || "uploaded")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 30);
    const uniqueFilename = `img_${Date.now()}_${safeName}.${ext}`;

    if (S3_BUCKET) {
      try {
        const s3Key = `images/${uniqueFilename}`;
        const upload = new Upload({
          client: s3Client,
          params: {
            Bucket: S3_BUCKET,
            Key: s3Key,
            Body: buffer,
            ContentType: mimeType,
          },
        });
        await upload.done();
        const s3Url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${s3Key}`;
        console.log(`✅ [UploadImage] Uploaded to S3: ${s3Url}`);
        return res.json({ success: true, url: s3Url });
      } catch (s3Err: any) {
        console.warn(
          `⚠️ [UploadImage] S3 upload failed (${s3Err.message}), falling back to local storage.`,
        );
      }
    }

    const localDir = path.resolve(__dirname, "../data/downloads");
    await fs.mkdir(localDir, { recursive: true });
    const localPath = path.join(localDir, uniqueFilename);
    await fs.writeFile(localPath, buffer);
    const localUrl = `/downloads/${uniqueFilename}`;
    console.log(`✅ [UploadImage] Saved locally: ${localUrl}`);
    return res.json({ success: true, url: localUrl });
  } catch (err: any) {
    console.error(`❌ [UploadImage] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

function extractShopeeIds(url: string) {
  let match = url.match(/[iI]\.(\d+)\.(\d+)/);
  if (match) {
    return { shopId: match[1], itemId: match[2] };
  }
  match = url.match(/product\/(\d+)\/(\d+)/);
  if (match) {
    return { shopId: match[1], itemId: match[2] };
  }
  return null;
}

function extractProductNameFromUrl(urlStr: string): string {
  try {
    const url = new URL(urlStr);
    let pathname = decodeURIComponent(url.pathname);
    const shopeeMatch = pathname.match(/^\/([^\/]+)-i\.\d+\.\d+/);
    if (shopeeMatch) {
      return shopeeMatch[1].replace(/-/g, " ").trim();
    }
    const lazadaMatch = pathname.match(/^\/products\/([^\/-]+)/);
    if (lazadaMatch) {
      return lazadaMatch[1].replace(/-/g, " ").trim();
    }
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length > 0) {
      const last = parts[parts.length - 1];
      const clean = last
        .split(".")[0]
        .replace(/-i\.\d+\.\d+/, "")
        .replace(/-/g, " ")
        .trim();
      if (clean.length > 3) return clean;
    }
  } catch {}
  return "";
}

function nativeHttp2Get(apiUrlStr: string, cookieStr: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(apiUrlStr);
      const client = http2.connect(parsed.origin);

      const req = client.request({
        ":path": parsed.pathname + parsed.search,
        ":method": "GET",
        cookie: cookieStr,
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        accept: "application/json",
        referer: "https://shopee.vn/",
        "x-requested-with": "XMLHttpRequest",
      });

      let data = "";
      req.on("data", (chunk) => {
        data += chunk;
      });

      req.on("end", () => {
        client.close();
        resolve(data);
      });

      req.on("error", (err) => {
        client.close();
        reject(err);
      });

      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ── REST: Universal Product Crawler (Shopee, Lazada, TikTok, Tiki, etc.) ───────
app.post("/api/crawl/product", async (req: any, res: any) => {
  let { url } = req.body;
  if (!url || typeof url !== "string") {
    return res.status(400).json({ success: false, error: "Missing URL" });
  }

  // Clean Shopee URL to strip query parameters that force login redirects
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname.includes("shopee.vn")) {
      parsedUrl.searchParams.delete("is_from_login");
      url = parsedUrl.toString();
    }
  } catch {}

  let browser: any = null;
  let page: any = null;
  let connected = false;
  let tempProfileDir: string | null = null;
  try {
    console.log(`🕷️  Universal crawl: ${url}`);

    // Auto-launch ChromeAuto with remote debugging if not already running (exactly like veoAutomation does!)
    try {
      await ensureChromeRunning();
    } catch (chromeErr: any) {
      console.warn(
        `⚠️ [Crawl] Failed to ensure Chrome running: ${chromeErr.message}`,
      );
    }

    let raw: any = null;
    const shopeeIds = extractShopeeIds(url);

    // Grab Shopee cookies from the user's running Chrome window on port 9222
    let grabbedCookies: any[] = [];
    try {
      const debugPort = process.env.CHROME_DEBUG_PORT || "9222";
      const debugUrl = `http://127.0.0.1:${debugPort}/json/version`;
      const checkRes = await fetch(debugUrl).catch(() => null);
      if (checkRes && checkRes.ok) {
        console.log(
          `🔗 [Crawl] Grabbing active cookies from Chrome port ${debugPort}...`,
        );

        // Wrap everything in a 4-second timeout to prevent server hang
        await Promise.race([
          (async () => {
            const tempBrowser = await puppeteer.connect({
              browserURL: `http://127.0.0.1:${debugPort}`,
            });
            const page = await tempBrowser.newPage();
            try {
              const client = await page.target().createCDPSession();
              const { cookies } = await client.send("Network.getAllCookies");
              grabbedCookies = cookies
                .filter((c: any) => c.domain.includes("shopee.vn"))
                .map((c: any) => ({
                  name: c.name,
                  value: c.value,
                  domain: c.domain,
                  path: c.path,
                  expires: c.expires,
                  httpOnly: c.httpOnly,
                  secure: c.secure,
                  sameSite: c.sameSite as any,
                }));
              console.log(
                `✅ [Crawl] Grabbed ${grabbedCookies.length} Shopee cookies successfully!`,
              );
            } finally {
              await page.close().catch(() => {});
              await tempBrowser.disconnect().catch(() => {});
            }
          })(),
          new Promise((_, reject) =>
            setTimeout(
              () => reject(new Error("Timeout grabbing cookies")),
              4000,
            ),
          ),
        ]);
      }
    } catch (cookieErr: any) {
      console.warn(
        `⚠️ [Crawl] Failed to grab active cookies: ${cookieErr.message}`,
      );
    }

    // Strategy 0: Direct Native HTTP/2 API fetch (using grabbed active session cookies!)
    if (shopeeIds) {
      const { shopId, itemId } = shopeeIds;
      const apiUrl = `https://shopee.vn/api/v4/item/get?itemid=${itemId}&shopid=${shopId}`;
      console.log(
        `📡 [Crawl] Attempting direct Native HTTP/2 API fetch with active cookies: ${apiUrl}`,
      );

      const cookieHeader = grabbedCookies
        .map((c) => `${c.name}=${c.value}`)
        .join("; ");
      if (cookieHeader) {
        try {
          const rawJson = await nativeHttp2Get(apiUrl, cookieHeader);
          const apiRes = JSON.parse(rawJson);
          if (apiRes && apiRes.data && apiRes.data.name) {
            const item = apiRes.data;
            const priceMin = item.price_min || item.price || 0;
            const displayPrice =
              priceMin > 0
                ? (priceMin / 100000).toLocaleString("vi-VN") + " ₫"
                : "";
            raw = {
              name: item.name,
              price: displayPrice,
              rating: item.item_rating?.rating_star
                ? item.item_rating.rating_star.toFixed(1)
                : "",
              ratingCount: item.item_rating?.rating_count
                ? item.item_rating.rating_count
                    .reduce((a: number, b: number) => a + b, 0)
                    .toString()
                : "",
              description: item.description || "",
              images: (item.images || []).map(
                (img: string) =>
                  `https://down-vn.img.susercontent.com/file/${img}`,
              ),
              breadcrumb:
                item.categories?.map((c: any) => c.display_name).join(" > ") ||
                "",
              url: url,
              jsonldFound: true,
            };
            console.log(
              `✅ [Crawl] Direct HTTP/2 API fetch SUCCEEDED! Title: "${raw.name}"`,
            );
          } else {
            console.warn(
              `⚠️ [Crawl] Direct HTTP/2 API returned error status: ${apiRes.error || rawJson.slice(0, 200)}`,
            );
          }
        } catch (apiErr: any) {
          console.warn(
            `⚠️ [Crawl] Direct HTTP/2 API fetch failed: ${apiErr.message}`,
          );
        }
      } else {
        console.log(
          `⚠️ [Crawl] No active cookies available for direct HTTP/2 API fetch.`,
        );
      }
    }

    if (!raw) {
      console.log("🔄 [Crawl] Falling back to background Puppeteer scraper...");
      const DATA_DIR = path.resolve(__dirname, "../data");
      tempProfileDir = path.resolve(
        DATA_DIR,
        `crawler_profile_temp_${Date.now()}`,
      );

      const debugPort = process.env.CHROME_DEBUG_PORT || "9222";
      const debugUrl = `http://127.0.0.1:${debugPort}/json/version`;
      const checkRes = await fetch(debugUrl).catch(() => null);

      if (checkRes && checkRes.ok) {
        console.log(
          `🔗 [Crawl] Connecting to existing Chrome on port ${debugPort}...`,
        );
        browser = await puppeteer.connect({
          browserURL: `http://127.0.0.1:${debugPort}`,
          defaultViewport: null,
        });
        connected = true;
      } else {
        console.log(
          "🔄 [Crawl] Existing Chrome not running. Launching new background Chrome...",
        );
        browser = await puppeteer.launch({
          headless: true, // Run headless so it is completely invisible!
          args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-blink-features=AutomationControlled",
            "--disable-web-security",
            "--lang=vi-VN,vi",
            "--window-size=1440,900",
            "--disable-backgrounding-occluded-windows", // Prevents Chrome from freezing off-screen windows
            "--disable-renderer-backgrounding",
            "--disable-background-timer-throttling",
            "--disable-features=CalculatePageVisibilityState", // Forces page to remain active/visible off-screen
            `--user-data-dir=${tempProfileDir}`,
          ],
        });
        connected = false;
      }

      page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });

      if (grabbedCookies && grabbedCookies.length > 0) {
        await page.setCookie(...grabbedCookies);
      }

      // Rotate through realistic user agents (Chrome only)
      const userAgents = [
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      ];
      await page.setUserAgent(
        userAgents[Math.floor(Math.random() * userAgents.length)],
      );
      await page.setExtraHTTPHeaders({
        "accept-language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
        accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "none",
        "upgrade-insecure-requests": "1",
      });

      // Stealth: hide automation fingerprints
      await page.evaluateOnNewDocument(`(function() {
        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
        Object.defineProperty(navigator, 'plugins', { get: () => [1,2,3,4,5] });
        Object.defineProperty(navigator, 'languages', { get: () => ['vi-VN', 'vi', 'en-US', 'en'] });
        Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
        window.chrome = { runtime: {} };
      })()`);

      console.log(`🌐 [Crawl] Navigating to product page: ${url}`);
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 35000 });

      // Update shopeeIds based on the redirected URL (crucial for short URLs like shope.ee)
      const currentUrl = page.url();
      const activeShopeeIds = extractShopeeIds(currentUrl) || shopeeIds;

      // Strategy 2: Browser-context API fetch inside product page context (inherits session & cookies)
      if (activeShopeeIds) {
        const { shopId, itemId } = activeShopeeIds;
        try {
          console.log(
            `📡 [Crawl] Attempting browser-context API fetch on shopee.vn (shopId: ${shopId}, itemId: ${itemId})...`,
          );
          const apiResult = await page.evaluate(
            async (sId: any, iId: any) => {
              try {
                const res = await fetch(
                  `/api/v4/item/get?itemid=${iId}&shopid=${sId}`,
                );
                if (!res.ok)
                  return { success: false, error: `HTTP ${res.status}` };
                const json = await res.json();
                return { success: true, data: json.data };
              } catch (err: any) {
                return { success: false, error: err.message };
              }
            },
            shopId,
            itemId,
          );

          if (apiResult.success && apiResult.data && apiResult.data.name) {
            const item = apiResult.data;
            const priceMin = item.price_min || item.price || 0;
            const displayPrice =
              priceMin > 0
                ? (priceMin / 100000).toLocaleString("vi-VN") + " ₫"
                : "";
            raw = {
              name: item.name,
              price: displayPrice,
              rating: item.item_rating?.rating_star
                ? item.item_rating.rating_star.toFixed(1)
                : "",
              ratingCount: item.item_rating?.rating_count
                ? item.item_rating.rating_count
                    .reduce((a: number, b: number) => a + b, 0)
                    .toString()
                : "",
              description: item.description || "",
              images: (item.images || []).map(
                (img: string) =>
                  `https://down-vn.img.susercontent.com/file/${img}`,
              ),
              breadcrumb:
                item.categories?.map((c: any) => c.display_name).join(" > ") ||
                "",
              url: url,
              jsonldFound: true,
            };
            console.log(
              `✅ [Crawl] Browser-context Shopee API fetch SUCCEEDED! Title: "${raw.name}", images: ${raw.images.length}`,
            );
          } else {
            console.warn(
              `⚠️ [Crawl] Browser-context API fetch returned error: ${apiResult.error}`,
            );
          }
        } catch (apiErr: any) {
          console.warn(
            `⚠️ [Crawl] Browser-context API fetch failed: ${apiErr.message}`,
          );
        }
      }

      if (!raw) {
        console.log(
          "🔄 [Crawl] API fetch failed, falling back to standard DOM scraping...",
        );
        // Wait 4s for React to hydrate
        await new Promise((r) => setTimeout(r, 4000));

        // Scroll through full page to trigger lazy-loaded content (description, gallery)
        await page.evaluate(`
          (function() {
            var total = document.body.scrollHeight;
            var step = Math.floor(total / 6);
            var pos = 0;
            var tid = setInterval(function() {
              pos += step;
              window.scrollTo(0, pos);
              if (pos >= total) { clearInterval(tid); window.scrollTo(0, 0); }
            }, 300);
          })()
        `);
        await new Promise((r) => setTimeout(r, 2500));

        const pageTitle = await page.title();
        console.log(`📄 Page: "${pageTitle}" | host: ${new URL(url).hostname}`);

        // ── Universal 4-layer extraction (as string to avoid esbuild __name) ─────
        raw = await page.evaluate(`(function() {

      // ═══ LAYER 0: Window global state (Shopee/Lazada/TikTok embed full data here) ═══
      var windowData = {};
      try {
        // Deep search helper to find product details inside window variables
        function searchObj(obj, maxDepth) {
          if (!obj || maxDepth <= 0) return null;
          if (typeof obj !== 'object') return null;
          
          var hasDesc = (obj.description || obj.desc) && (obj.name || obj.title || obj.productName || obj.displayName);
          var hasImgs = obj.images || obj.image || obj.imgList || obj.imageUrls || obj.productImages;
          
          if (hasDesc && hasImgs && typeof (obj.description || obj.desc) === 'string' && (obj.description || obj.desc).length > 150) {
            return obj;
          }
          
          for (var k in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) {
              if (k === 'window' || k === 'document' || k === 'parent' || k === 'top' || k === 'location' || k === 'navigator' || k === 'router') continue;
              try {
                var found = searchObj(obj[k], maxDepth - 1);
                if (found) return found;
              } catch(e) {}
            }
          }
          return null;
        }

        var globals = [
          window.__next_data__, 
          window.pageStateData, 
          window.__NEXT_DATA__, 
          window.__INITIAL_STATE__, 
          window.pageData, 
          window.__tikiData__,
          window._state,
          window.state
        ];
        for (var g = 0; g < globals.length; g++) {
          if (globals[g]) {
            var res = searchObj(globals[g], 5);
            if (res) { windowData = res; break; }
          }
        }
      } catch(e) {}

      // Helper: extract Shopee CDN images from image hash array
      function shopeeImgUrl(hash) {
        if (!hash) return '';
        if (hash.indexOf('http') === 0) return hash;
        return 'https://down-vn.img.susercontent.com/file/' + hash;
      }

      // ═══ LAYER 1: JSON-LD Structured Data (most precise — Google Product schema) ═══
      var jsonld = {};
      var scripts = document.querySelectorAll('script[type="application/ld+json"]');
      for (var s = 0; s < scripts.length; s++) {
        try {
          var parsed = JSON.parse(scripts[s].textContent);
          var items = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
          for (var item of items) {
            if (item['@type'] === 'Product' || item['@type'] === 'ItemPage') {
              jsonld = item;
              break;
            }
          }
          if (jsonld['@type']) break;
        } catch(e) {}
      }

      function fromJsonLd(key) {
        return (jsonld[key] || '').toString().trim();
      }
      function jsonLdPrice() {
        var offers = jsonld.offers || {};
        if (Array.isArray(offers)) offers = offers[0] || {};
        return (offers.price || offers.lowPrice || '').toString();
      }
      function jsonLdImages() {
        var imgs = jsonld.image || [];
        if (typeof imgs === 'string') imgs = [imgs];
        return imgs.slice(0, 4);
      }
      function jsonLdRating() {
        var r = jsonld.aggregateRating || {};
        return (r.ratingValue || '').toString();
      }
      function jsonLdRatingCount() {
        var r = jsonld.aggregateRating || {};
        return (r.reviewCount || r.ratingCount || '').toString();
      }

      // ═══ LAYER 2: Open Graph / Twitter Card meta tags (universal, server-rendered) ═══
      function getMeta(prop) {
        var el = document.querySelector(
          'meta[property="' + prop + '"], meta[name="' + prop + '"]'
        );
        return el ? (el.getAttribute('content') || '').trim() : '';
      }
      function getAllMeta(prop) {
        var els = document.querySelectorAll('meta[property="' + prop + '"]');
        var result = [];
        for (var i = 0; i < els.length; i++) {
          var c = els[i].getAttribute('content') || '';
          if (c) result.push(c);
        }
        return result;
      }

      // ═══ LAYER 3: DOM selectors (universal + common patterns) ═══
      function getText(sel) {
        var el = document.querySelector(sel);
        return el ? (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim() : '';
      }
      function getAttr(sel, attr) {
        var el = document.querySelector(sel);
        return el ? (el.getAttribute(attr) || '').trim() : '';
      }
      function firstText() {
        for (var i = 0; i < arguments.length; i++) {
          var v = getText(arguments[i]);
          if (v) return v;
        }
        return '';
      }

      // ═══ LAYER 4: Heading-relative scraper (obfuscation fallback) ═══
      function findDescriptionByHeadingText() {
        var specText = '';
        var descText = '';
        try {
          var headings = document.querySelectorAll('h2, h3, h4, h5, div, span, p');
          for (var i = 0; i < headings.length; i++) {
            var txt = (headings[i].textContent || '').trim().toLowerCase();
            if (txt === 'mô tả sản phẩm' || txt === 'product description' || txt === 'mô tả') {
              var el = headings[i];
              for (var depth = 0; depth < 4; depth++) {
                if (!el) break;
                var sibling = el.nextElementSibling;
                while (sibling) {
                  var sibTxt = (sibling.innerText || sibling.textContent || '').trim();
                  if (sibTxt.length > 100) {
                    descText = sibling.innerText || sibling.textContent;
                    break;
                  }
                  sibling = sibling.nextElementSibling;
                }
                if (descText) break;
                el = el.parentElement;
              }
            } else if (txt === 'chi tiết sản phẩm' || txt === 'thông tin sản phẩm' || txt === 'thông số kỹ thuật') {
              var el = headings[i];
              for (var depth = 0; depth < 4; depth++) {
                if (!el) break;
                var sibling = el.nextElementSibling;
                while (sibling) {
                  var sibTxt = (sibling.innerText || sibling.textContent || '').trim();
                  if (sibTxt.length > 50) {
                    specText = sibling.innerText || sibling.textContent;
                    break;
                  }
                  sibling = sibling.nextElementSibling;
                }
                if (specText) break;
                el = el.parentElement;
              }
            }
          }
        } catch(e) {}
        
        if (descText && specText) {
          return specText + '\\n\\n' + descText;
        }
        return descText || specText || '';
      }


      // ── NAME ─────────────────────────────────────────────────────────────────
      var name =
        fromJsonLd('name') ||
        windowData.name ||
        windowData.displayName ||
        windowData.productName ||
        getMeta('og:title') ||
        getMeta('twitter:title') ||
        firstText('h1', '[data-testid="pdp-product-title"]', '[class*="product-title"]',
          '[class*="pdp-header"] h1', '[class*="product-briefing"] [class*="name"]',
          '[class*="item-title"]', '[class*="title--wrap"]', '.product-name') ||
        document.title.replace(/[-|–].*(Shopee|Lazada|Tiki|Sendo|TikTok).*$/i, '').trim() ||
        document.title;

      // ── PRICE ─────────────────────────────────────────────────────────────────
      var price =
        jsonLdPrice() ||
        windowData.price ||
        getMeta('product:price:amount') ||
        getMeta('og:price:amount') ||
        firstText('[class*="product-price__current"]', '[class*="pdp-price"]',
          '[class*="price--current"]', '[class*="flash-sale-price"]', '[class*="sale-price"]',
          '[class*="discountPrice"]', '[data-testid="pdp-product-price"]',
          '[class*="prc-"]', '.product-price-value', '[class*="price-container"]');

      // ── RATING ─────────────────────────────────────────────────────────────────
      var rating =
        jsonLdRating() ||
        windowData.rating ||
        getAttr('[itemprop="ratingValue"]', 'content') ||
        firstText('[class*="product-rating__label"]', '[class*="shopee-rating"]',
          '[class*="rating__stars"]', '[class*="pdp-review-summary__rating"]',
          '[class*="rate-"]', '.rating-score');

      var ratingCount =
        jsonLdRatingCount() ||
        windowData.ratingCount ||
        getAttr('[itemprop="reviewCount"]', 'content') ||
        firstText('[class*="product-rating__count"]', '[class*="rating__count"]',
          '[class*="pdp-review-summary__count"]', '[class*="review-count"]');

      // ── DESCRIPTION ─────────────────────────────────────────────────────────────
      var windowDesc = windowData.description || windowData.desc || (windowData.item && (windowData.item.description || windowData.item.desc)) || '';
      var headingDesc = findDescriptionByHeadingText();
      var description = (
        windowDesc ||
        headingDesc ||
        fromJsonLd('description') ||
        firstText('[class*="product-description"]', '[class*="pdp-product-desc"]',
          '[class*="item-detail"]', '[class*="description--detail"]',
          '[data-testid="pdp-product-description"]', '.product-description',
          '[class*="desc--content"]', '[class*="qNEd3A"]') ||
        getMeta('og:description') ||
        getMeta('description') ||
        getMeta('twitter:description')
      );
      if (description) description = description.trim().slice(0, 4000);

      // ── IMAGES ─────────────────────────────────────────────────────────────────
      var seen = {};
      var imgs = [];

      function addImg(src) {
        if (imgs.length >= 10 || !src) return;
        // Normalize protocol-relative and domain-relative URLs
        if (src.indexOf('//') === 0) {
          src = 'https:' + src;
        } else if (src.indexOf('/') === 0) {
          src = window.location.origin + src;
        }
        var clean = src
          .replace(/_\\d{2,4}x\\d{2,4}(\\.(jpg|png|webp))/gi, '$1')
          .replace(/\\.(jpg|png|webp)_\\d+.*$/i, '.$1')
          .split('?')[0];
        if (!clean || clean.length < 10) clean = src.split('?')[0];
        if (!seen[clean] && clean.indexOf('http') === 0 &&
            clean.indexOf('/icon') === -1 && clean.indexOf('avatar') === -1 &&
            clean.indexOf('.gif') === -1 && clean.indexOf('/logo') === -1 &&
            clean.indexOf('banner') === -1) {
          seen[clean] = true;
          imgs.push(clean);
        }
      }

      // Window state images
      var wImgs = windowData.images || windowData.image || (windowData.item && (windowData.item.images || windowData.item.image)) || [];
      if (typeof wImgs === 'string') wImgs = [wImgs];
      for (var wi = 0; wi < wImgs.length; wi++) {
        var wImg = wImgs[wi];
        if (typeof wImg === 'string') addImg(shopeeImgUrl(wImg));
        else if (wImg && wImg.url) addImg(wImg.url);
        else if (wImg && wImg.image_url) addImg(wImg.image_url);
      }

      // JSON-LD images
      var jImgs = jsonLdImages();
      for (var ji = 0; ji < jImgs.length; ji++) addImg(jImgs[ji]);

      // OG images
      var ogImgs = getAllMeta('og:image');
      for (var oi = 0; oi < ogImgs.length; oi++) addImg(ogImgs[oi]);

      // DOM images & background-images
      var domImgs = document.querySelectorAll('img, [style*="background-image"], [style*="background"], [class*="carousel"] div');
      for (var di = 0; di < domImgs.length; di++) {
        var el = domImgs[di];
        var s = '';
        if (el.tagName === 'IMG') {
          s = el.src || el.getAttribute('data-src') || el.getAttribute('data-lazy-src') || el.getAttribute('data-original') || '';
        } else {
          var bg = el.style.backgroundImage || el.getAttribute('style') || '';
          if (bg.indexOf('url(') > -1) {
            var start = bg.indexOf('url(') + 4;
            var end = bg.indexOf(')', start);
            if (end > start) {
              var srcUrl = bg.substring(start, end).replace(/['"]/g, '').trim();
              if (srcUrl.indexOf('http') === 0) s = srcUrl;
            }
          }
        }
        if (s && s.indexOf('data:') !== 0) addImg(s);
      }

      // ── BREADCRUMB ─────────────────────────────────────────────────────────────
      var breadcrumb =
        firstText('[class*="breadcrumb"]', 'nav[aria-label*="bread"]', '.breadcrumb', '[class*="crumb"]') ||
        document.title;

      return {
        name: name,
        price: price,
        rating: rating,
        ratingCount: ratingCount,
        description: description,
        images: imgs,
        breadcrumb: breadcrumb,
        url: window.location.href,
        jsonldFound: !!jsonld['@type']
      };
    })()`);

        // Debug: save page content & screenshot to help inspect why selectors or state might be missing
        try {
          const DATA_DIR = path.resolve(__dirname, "../data");
          const htmlContent = await page.content();
          await fs.writeFile(
            path.join(DATA_DIR, "crawled_page.html"),
            htmlContent,
            "utf-8",
          );
          await page.screenshot({
            path: path.join(DATA_DIR, "crawled_screenshot.png"),
          });
          console.log(
            `📸 Debug files saved: /data/crawled_page.html & /data/crawled_screenshot.png`,
          );
        } catch (debugErr: any) {
          console.warn("⚠️ Failed to save debug files:", debugErr.message);
        }
      }

      if (browser) {
        if (connected) {
          if (page) await page.close().catch(() => {});
          browser.disconnect();
        } else {
          await browser.close().catch(() => {});
          // Clean up temp profile dir to avoid disk pollution
          try {
            if (tempProfileDir && existsSync(tempProfileDir)) {
              rmSync(tempProfileDir, { recursive: true, force: true });
            }
          } catch {}
        }
        browser = null;
      }
    } // Closes outer if (!raw) block

    if (
      raw &&
      (raw.name.includes("Shopee Việt Nam") ||
        raw.name.includes("Shopee Vietnam") ||
        raw.name.includes("Login Required") ||
        raw.name === "Shopee")
    ) {
      console.warn(
        `⚠️  [Crawl] Scraped title "${raw.name}" indicates a blocked state. Forcing fallback.`,
      );
      raw = null;
    }

    if (!raw || !raw.name || raw.name.trim().length === 0) {
      const fallbackName = extractProductNameFromUrl(url);
      if (fallbackName && !/^\d+$/.test(fallbackName)) {
        raw = {
          name: fallbackName,
          price: "",
          rating: "",
          ratingCount: "",
          description: "",
          images: [],
          breadcrumb: "",
          url: url,
          jsonldFound: false,
        };
        console.log(
          `⚠️  [Crawl] Crawling blocked. Using URL slug fallback name: "${fallbackName}"`,
        );
      } else {
        raw = {
          name: "Sản phẩm Shopee",
          price: "",
          rating: "",
          ratingCount: "",
          description: "",
          images: [],
          breadcrumb: "",
          url: url,
          jsonldFound: false,
        };
        console.log(
          `⚠️  [Crawl] Crawling blocked and no name slug in URL. Using generic name.`,
        );
      }
    }

    const hostname = new URL(url).hostname.replace("www.", "");
    console.log(
      `✅ [${hostname}] name="${raw.name}" price="${raw.price}" imgs=${raw.images?.length} jsonld=${raw.jsonldFound}`,
    );

    // ── Auto-detect category ─────────────────────────────────────────────────
    const detectCategory = (text: string): string => {
      const t = text.toLowerCase();

      // 1. Tech
      if (
        /điện thoại|laptop|máy tính|keyboard|bàn phím|chuột máy tính|headphone|tai nghe|cáp sạc|dây cáp|củ sạc|dock sạc|sạc dự phòng|\btech\b|gaming|iphone|samsung|camera|đồng hồ thông minh/i.test(
          t,
        )
      ) {
        return "tech";
      }
      // 2. Beauty
      if (
        /kem dưỡng|dưỡng da|mỹ phẩm|son môi|serum|toner|skincare|nước hoa|chăm sóc da|chăm sóc răng|chăm sóc cơ thể|tắm|gội|kem đánh răng|beauty|collagen|mặt nạ/i.test(
          t,
        )
      ) {
        return "beauty";
      }
      // 3. Fashion
      if (
        /áo|quần|váy|giày|túi xách|ví da|thời trang|fashion|phụ kiện thời trang|dép|sandal|sneaker/i.test(
          t,
        )
      ) {
        return "fashion";
      }
      // 4. Food
      if (
        /thực phẩm|bánh kẹo|snack|cafe|cà phê|trà sữa|đồ uống|gạo|mì gói|nước ngọt|ăn vặt|kẹo|milo|cacao|socola|chocolate|hạt|sữa|bánh/i.test(
          t,
        )
      ) {
        return "food";
      }
      // 5. Fitness
      if (
        /phòng gym|thể thao|fitness|sport|yoga|chạy bộ|xe đạp thể thao|dụng cụ tập/i.test(
          t,
        )
      ) {
        return "fitness";
      }

      return "tech"; // default fallback
    };

    const combined = `${raw.breadcrumb} ${raw.name} ${raw.description}`;
    const category = detectCategory(combined);

    // ── Gemini AI rewrite (Structured JSON Mode to extract caption + dynamic hashtags) ──
    let aiDescription = "";
    let hashtags: string[] = [];

    if (raw.name) {
      try {
        const systemPrompt = `You are a professional Vietnamese affiliate marketing copywriter and editor.
Your task is to take the scraped product description and rewrite it into a highly professional, well-formatted, and persuasive presentation.

CRITICAL RULES:
1. DO NOT summarize, compress, or omit any unique specifications, variants, or features. You must preserve ALL relevant information from the original description:
   - All unique variants, lines, models, or options.
   - All unique technologies, active ingredients, formulas, benefits, and specifications.
   - Complete step-by-step usage directions and safety warnings.
   - Product details such as origin, expiry date, manufacturer, and weight.
2. DETECT AND STRIP SEO TAG CLOUDS: Scraped descriptions from Shopee/Lazada often contain a massive block of search tags or keyword lists at the bottom or top (e.g. repetitive lists of tags/keywords like 'kem đánh răng trắng răng', 'kem danh rang trang rang', 'làm trắng răng', 'closeup kem đánh răng', etc. written continuously without sentence structure). You MUST completely DELETE this block of keyword clouds. Do not rewrite them, do not format them, just delete them entirely from the final caption.
3. REWRITE the text to make it read smoothly, sound professional, and look clean. Use professional formatting:
   - Use vibrant emojis to demarcate sections.
   - Use bold markdown titles for sections.
   - Keep paragraph structures clean with blank line separators.
   - Make it look premium, structured, and high-converting.
4. The output MUST be a JSON object matching this exact schema:
{
  "caption": "The rewritten full product description in Vietnamese (with all unique details and sections preserved, duplicate spam and SEO keyword lists completely removed).",
  "hashtags": ["An array of 3-8 relevant lowercase, alphanumeric-only hashtags starting with #, dynamically generated based on the brand, name, variant terms, and specific product benefits."]
}
5. IF the product description is empty or missing, you MUST write a highly detailed, persuasive product review description from scratch in Vietnamese based only on the name, brand, and category, describing its potential benefits, flavor/features, and appeal.

Hashtags Rules (Extremely Strict):
- Max count: Generate exactly 3 to 8 hashtags. Do not exceed 8.
- Format: Must be lowercase, alphanumeric-only (letters and numbers), starting with '#'. Absolutely no spaces, hyphens, periods, or special characters.
- Specificity & Relevance: Keep hashtags 100% relevant to the product. DO NOT generate general lifestyle, viral, or unrelated tags (e.g. do not output #trending, #xuhuong, #hot, #reviewsanpham, #sanphamhot, #unboxing).
- First 2-3 tags must be the brand name and product line (e.g. #closeup, #whitenow).
- Category & Benefit: Next 2-3 tags must be the category and primary benefit (e.g. #kemdanhrang, #lamtrangrang).
- Accent Handling: For key Vietnamese words (like làm trắng răng or chăm sóc da), include both the standard accented version and the diacritics-free version (e.g. #trangrang and #trắngrăng).
- Clean up: Never output pure numbers (e.g. #100), weight/volume units (e.g. #100g, #50ml), platform names (e.g. #shopee, #lazada), or generic empty tags (e.g. #beauty, #tech, #skincare, #lamde) unless they are highly specific to the product (e.g. #skincare is OK for face serum, but NOT for toothpaste).`;

        const userMsg = `Platform: ${hostname}
Product: "${raw.name}"
Price: ${raw.price || "chưa rõ"}
Rating: ${raw.rating || "N/A"} (${raw.ratingCount || ""} đánh giá)
Full description:
${raw.description.slice(0, 2500)}

Write a comprehensive Vietnamese affiliate caption and generate dynamic hashtags:`;

        const resText = await callGeminiText(
          systemPrompt,
          userMsg,
          undefined,
          true,
        );
        let text = resText.trim();
        // Strip potential markdown backticks just in case
        if (text.startsWith("```")) {
          text = text
            .replace(/^```json\s*/i, "")
            .replace(/```$/, "")
            .trim();
        }

        try {
          const parsed = JSON.parse(text);
          aiDescription = parsed.caption || "";
          if (Array.isArray(parsed.hashtags)) {
            hashtags = parsed.hashtags
              .map((h: string) => {
                let clean = h.trim().toLowerCase();
                // Strip special characters, keeping only alphanumeric and standard accented Vietnamese characters
                clean = clean.replace(
                  /[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi,
                  "",
                );
                // Exclude pure numbers or weights like 100g, 50ml
                const isSpam =
                  /^\d+$/g.test(clean) ||
                  /^\d+(g|ml|kg|cm|mm|oz|pcs|v)$/i.test(clean);
                if (clean && !isSpam) {
                  return "#" + clean;
                }
                return "";
              })
              .filter(Boolean);
          }
        } catch (jsonErr) {
          console.warn(
            "⚠️ Failed to parse structured JSON from Gemini, fallback to text:",
            text,
          );
          aiDescription = text;
        }
      } catch (e: any) {
        console.warn("⚠️ Gemini rewrite failed:", e.message);
      }
    }

    // Dynamic fallback if Gemini failed or returned no hashtags
    if (hashtags.length === 0) {
      const tagsSet = new Set<string>();
      const nameLower = raw.name.toLowerCase();

      // 1. Extract words from product name (removing accents for standard lowercase tags)
      const removeAccents = (str: string): string => {
        return str
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/đ/g, "d")
          .replace(/Đ/g, "D");
      };

      const words = nameLower
        .split(/[\s,\-\|_\/\+]+/)
        .map((w: string) => w.trim())
        .filter(Boolean);
      const stopWords = new Set([
        "cho",
        "cua",
        "voi",
        "nhu",
        "va",
        "nhung",
        "chinh",
        "hang",
        "tot",
        "nhat",
        "sieu",
        "hot",
        "gia",
        "re",
        "mua",
        "ban",
        "new",
        "pro",
        "max",
        "full",
        "size",
      ]);

      words.forEach((w: string) => {
        const clean = removeAccents(w).replace(/[^a-z0-9]/g, "");
        const isSpam =
          /^\d+$/g.test(clean) || /^\d+(g|ml|kg|cm|mm|oz|pcs|v)$/i.test(clean);
        if (clean.length >= 3 && !stopWords.has(clean) && !isSpam) {
          tagsSet.add("#" + clean);
        }
      });

      const specificTags = Array.from(tagsSet).slice(0, 5);

      // 2. Category fallback tags
      const fallbackMap: Record<string, string[]> = {
        tech: ["#tech", "#congnghe", "#thietbicongnghe", "#phukientech"],
        beauty: ["#beauty", "#skincare", "#lamdep", "#chamsocda", "#mypham"],
        fashion: ["#fashion", "#thoitrang", "#ootd", "#style", "#outfit"],
        food: ["#food", "#amthuc", "#anngon", "#anvat"],
        fitness: ["#fitness", "#thethao", "#gym", "#suckhoe"],
      };

      const catTags = fallbackMap[category] || fallbackMap.tech;
      hashtags = [...new Set([...specificTags, ...catTags])].slice(0, 8);
    }

    res.json({
      success: true,
      data: {
        name: raw.name,
        price: raw.price,
        rating: raw.rating,
        ratingCount: raw.ratingCount,
        category,
        images: raw.images,
        rawDescription: raw.description.slice(0, 2000),
        aiDescription,
        hashtags,
        sourceUrl: url,
        platform: hostname,
      },
    });
  } catch (err: any) {
    if (browser) {
      try {
        if (connected) {
          if (page) await page.close().catch(() => {});
          browser.disconnect();
        } else {
          await browser.close();
        }
      } catch {}
    }
    console.error("❌ Crawl error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Regenerate crawl description and hashtags using Gemini AI ─────────
app.post("/api/crawl/regenerate-description", async (req: any, res: any) => {
  try {
    const { name, rawDescription, price, rating, ratingCount, platform } =
      req.body;
    if (!name) {
      return res
        .status(400)
        .json({ success: false, error: "Missing product name" });
    }

    console.log(`🤖 [CrawlRegen] Regenerating AI description for: "${name}"`);

    const systemPrompt = `You are a professional Vietnamese affiliate marketing copywriter and editor.
Your task is to take the scraped product description and rewrite it into a highly professional, well-formatted, and persuasive presentation.

CRITICAL RULES:
1. DO NOT summarize, compress, or omit any unique specifications, variants, or features. You must preserve ALL relevant information from the original description:
   - All unique variants, lines, models, or options.
   - All unique technologies, active ingredients, formulas, benefits, and specifications.
   - Complete step-by-step usage directions and safety warnings.
   - Product details such as origin, expiry date, manufacturer, and weight.
2. DETECT AND STRIP SEO TAG CLOUDS: Scraped descriptions from Shopee/Lazada often contain a massive block of search tags or keyword lists at the bottom or top (e.g. repetitive lists of tags/keywords like 'kem đánh răng trắng răng', 'kem danh rang trang rang', 'làm trắng răng', 'closeup kem đánh răng', etc. written continuously without sentence structure). You MUST completely DELETE this block of keyword clouds. Do not rewrite them, do not format them, just delete them entirely from the final caption.
3. REWRITE the text to make it read smoothly, sound professional, and look clean. Use professional formatting:
   - Use vibrant emojis to demarcate sections.
   - Use bold markdown titles for sections.
   - Keep paragraph structures clean with blank line separators.
   - Make it look premium, structured, and high-converting.
4. The output MUST be a JSON object matching this exact schema:
{
  "caption": "The rewritten full product description in Vietnamese (with all unique details and sections preserved, duplicate spam and SEO keyword lists completely removed).",
  "hashtags": ["An array of 3-8 relevant lowercase, alphanumeric-only hashtags starting with #, dynamically generated based on the brand, name, variant terms, and specific product benefits."]
}

Hashtags Rules (Extremely Strict):
- Max count: Generate exactly 3 to 8 hashtags. Do not exceed 8.
- Format: Must be lowercase, alphanumeric-only (letters and numbers), starting with '#'. Absolutely no spaces, hyphens, periods, or special characters.
- Specificity & Relevance: Keep hashtags 100% relevant to the product. DO NOT generate general lifestyle, viral, or unrelated tags (e.g. do not output #trending, #xuhuong, #hot, #reviewsanpham, #sanphamhot, #unboxing).
- First 2-3 tags must be the brand name and product line (e.g. #closeup, #whitenow).
- Category & Benefit: Next 2-3 tags must be the category and primary benefit (e.g. #kemdanhrang, #lamtrangrang).
- Accent Handling: For key Vietnamese words (like làm trắng răng or chăm sóc da), include both the standard accented version and the diacritics-free version (e.g. #trangrang and #trắngrăng).
- Clean up: Never output pure numbers (e.g. #100), weight/volume units (e.g. #100g, #50ml), platform names (e.g. #shopee, #lazada), or generic empty tags (e.g. #beauty, #tech, #skincare, #lamde) unless they are highly specific to the product (e.g. #skincare is OK for face serum, but NOT for toothpaste).`;

    const userMsg = `Platform: ${platform || "shopee.vn"}
Product: "${name}"
Price: ${price || "chưa rõ"}
Rating: ${rating || "N/A"} (${ratingCount || ""} đánh giá)
Full description:
${(rawDescription || "").slice(0, 2500)}

Write a comprehensive Vietnamese affiliate caption and generate dynamic hashtags:`;

    const resText = await callGeminiText(systemPrompt, userMsg, undefined, true);
    let text = resText.trim();
    if (text.startsWith("```")) {
      text = text
        .replace(/^```json\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }

    let aiDescription = "";
    let hashtags: string[] = [];
    try {
      const parsed = JSON.parse(text);
      aiDescription = parsed.caption || "";
      if (Array.isArray(parsed.hashtags)) {
        hashtags = parsed.hashtags
          .map((h: string) => {
            let clean = h.trim().toLowerCase();
            clean = clean.replace(
              /[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi,
              "",
            );
            const isSpam =
              /^\d+$/g.test(clean) ||
              /^\d+(g|ml|kg|cm|mm|oz|pcs|v)$/i.test(clean);
            if (clean && !isSpam) {
              return "#" + clean;
            }
            return "";
          })
          .filter(Boolean);
      }
    } catch (jsonErr) {
      aiDescription = text;
    }

    res.json({ success: true, aiDescription, hashtags });
  } catch (err: any) {
    console.error(`❌ [CrawlRegen] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Upload image to S3 (accepts base64 dataUrl via JSON) ───────────────
app.post("/api/upload/image", async (req: any, res: any) => {
  try {
    const { dataUrl, filename = "image.jpg" } = req.body;
    if (!dataUrl || !dataUrl.startsWith("data:")) {
      return res
        .status(400)
        .json({ success: false, error: "Missing or invalid dataUrl" });
    }

    // Parse data URL: data:<mime>;base64,<data>
    const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid dataUrl format" });
    }
    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, "base64");

    if (buffer.byteLength > 10 * 1024 * 1024) {
      return res
        .status(400)
        .json({ success: false, error: "Image too large (max 10MB)" });
    }

    const ext = filename.split(".").pop()?.toLowerCase() || "jpg";
    const s3Key = `images/${Date.now()}_${randomUUID().split("-")[0]}.${ext}`;

    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: S3_BUCKET,
        Key: s3Key,
        Body: buffer,
        ContentType: mimeType,
      },
    });
    await upload.done();

    const imageUrl = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com/${s3Key}`;
    console.log(`🖼️ Image uploaded to S3: ${imageUrl}`);

    res.json({ success: true, url: imageUrl, key: s3Key });
  } catch (err: any) {
    console.error("Image upload error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Secure S3 Image Proxy (for private bucket images display) ──────────
app.get("/api/products/image-proxy", async (req: any, res: any) => {
  try {
    const key = req.query.key;
    if (!key || typeof key !== "string") {
      return res
        .status(400)
        .json({ success: false, error: "Missing image key" });
    }

    const command = new GetObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
    });

    // A page closed mid-download must give its S3 connection back: the client has only 50,
    // and with all of them held every S3 read (pictures, drawing jobs) hangs until a restart.
    const gone = new AbortController();
    res.on("close", () => gone.abort());

    const data = await s3Client.send(command, { abortSignal: gone.signal });
    if (!data.Body) {
      return res
        .status(404)
        .json({ success: false, error: "Image body empty" });
    }

    // Set Content-Type from S3 or fallback to image/jpeg
    res.setHeader("Content-Type", data.ContentType || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000");

    // Stream the body to the response
    const { pipeline } = await import("stream/promises");
    await pipeline(data.Body as any, res);
  } catch (err: any) {
    if (res.destroyed) return; // the browser left, nobody to answer
    console.error("Image proxy error:", err.message);
    if (res.headersSent) return res.destroy();
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Kích hoạt pipeline cho 1 sản phẩm ──────────────────────────────────
// ── REST: Batch pipeline — run multiple products sequentially ─────────────────
const batchStatus: Record<string, any> = {};

app.post("/api/pipeline/batch", async (req: any, res: any) => {
  const {
    products, // Array of { product_name, category }
    dry_run = false,
    upload_s3 = false,
    publish_tiktok = false,
  } = req.body;

  if (!Array.isArray(products) || products.length === 0) {
    return res
      .status(400)
      .json({ error: "products must be a non-empty array" });
  }

  const batchId = randomUUID().slice(0, 8);
  batchStatus[batchId] = {
    batch_id: batchId,
    total: products.length,
    completed: 0,
    failed: 0,
    running: true,
    results: [],
    started_at: new Date().toISOString(),
  };

  // Respond immediately with batch_id
  res.json({
    success: true,
    batch_id: batchId,
    total: products.length,
    message: `Batch started — ${products.length} products queued sequentially`,
  });

  // Process sequentially in background
  (async () => {
    for (const item of products) {
      const { product_name, category = "tech" } = item;
      console.log(
        `\n🔄 [Batch ${batchId}] Processing: "${product_name}" (${batchStatus[batchId].completed + 1}/${products.length})`,
      );
      try {
        const result = await runPipelineForProduct(
          {
            id: `adhoc_${Date.now()}`,
            name: product_name,
            category,
            affiliate_url: "",
            hashtags: [],
            enabled: true,
          },
          {
            dryRun: dry_run,
            uploadToS3: upload_s3,
            publishTikTok: publish_tiktok,
          },
        );
        batchStatus[batchId].results.push(result);
        batchStatus[batchId].completed++;
        console.log(`✅ [Batch ${batchId}] Done: "${product_name}"`);
      } catch (err: any) {
        batchStatus[batchId].results.push({
          product_name,
          success: false,
          error: err.message,
        });
        batchStatus[batchId].failed++;
        console.error(
          `❌ [Batch ${batchId}] Failed: "${product_name}" — ${err.message}`,
        );
      }
      // Small pause between items to avoid rate limiting
      if (
        batchStatus[batchId].completed + batchStatus[batchId].failed <
        products.length
      ) {
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
    batchStatus[batchId].running = false;
    batchStatus[batchId].finished_at = new Date().toISOString();
    console.log(
      `\n🏁 [Batch ${batchId}] Finished! ${batchStatus[batchId].completed}/${products.length} succeeded`,
    );
  })();
});

app.get("/api/pipeline/batch/:batchId", (req: any, res: any) => {
  const status = batchStatus[req.params.batchId];
  if (!status) return res.status(404).json({ error: "Batch not found" });
  res.json(status);
});

// ── REST: Send Live Director Feedback to Active 2-AI Debate Session ─────────
app.post("/api/prompts/feedback", (req: any, res: any) => {
  try {
    const { session_id, feedback } = req.body || {};
    if (!session_id || !feedback || !String(feedback).trim()) {
      return res.status(400).json({
        success: false,
        error: "session_id và nội dung góp ý (feedback) là bắt buộc",
      });
    }
    const ok = sendSessionFeedback(String(session_id), String(feedback));
    if (!ok) {
      return res.status(404).json({
        success: false,
        error: "Phiên tranh biện không hoạt động hoặc đã kết thúc",
      });
    }
    console.log(
      `📢 [API /prompts/feedback] Received human director feedback for session ${session_id}: "${feedback}"`,
    );
    res.json({ success: true, message: "Đã gửi góp ý đến 2 AI thành công!" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Suggest Optimal Scene Count Based on Story Description ───────────
app.post("/api/prompts/suggest-scenes", async (req: any, res: any) => {
  try {
    const {
      description = "",
      product_name = "",
      use_ai = false,
      detail_mode = "standard",
    } = req.body || {};
    if (!description || !String(description).trim()) {
      return res.status(400).json({
        success: false,
        error: "Nội dung cốt truyện (description) không được để trống",
      });
    }
    const { suggestScenesWithAi, analyzeStorySceneCountHeuristic } =
      await import("./sceneAnalyzer.js");
    let result;
    if (use_ai) {
      result = await suggestScenesWithAi(
        String(description),
        String(product_name),
        detail_mode === "detailed" ? "detailed" : "standard",
      );
    } else {
      result = analyzeStorySceneCountHeuristic(String(description));
    }
    return res.json({ success: true, ...result });
  } catch (err: any) {
    console.error(`❌ [API /prompts/suggest-scenes] Error: ${err.message}`);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Suggest a world style for the story ──────────────────────────────
app.post("/api/prompts/suggest-world-style", async (req: any, res: any) => {
  try {
    const story = String(req.body?.description || "").trim();
    if (!story) return res.status(400).json({ success: false, error: "Nội dung cốt truyện không được để trống" });
    const { suggestWorldStyle } = await import("./sceneAnalyzer.js");
    res.json({ success: true, ...(await suggestWorldStyle(story, String(req.body?.product_name || ""))) });
  } catch (err: any) {
    console.error(`❌ [API /prompts/suggest-world-style] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Check (and repair) every scene prompt before rendering ───────────
app.post("/api/prompts/preflight-check", async (req: any, res: any) => {
  const { prompts_obj, scene_count, product_name, product_description, world_style, visual_style } = req.body || {};
  const count = Number(scene_count) || 0;
  if (!prompts_obj || typeof prompts_obj !== "object" || count < 1) {
    return res.status(400).json({ success: false, error: "Thiếu kịch bản hoặc số cảnh" });
  }
  // One AI call per scene: far longer than a normal request
  const keepAlive = startJsonKeepAlive(res);
  try {
    const { validateAndRepairScenePrompts } = await import("./promptValidator.js");
    keepAlive.send(
      await validateAndRepairScenePrompts(prompts_obj, count, {
        productName: product_name,
        storyContext: product_description,
        worldStyle: world_style,
        visualStyle: visual_style,
      }),
    );
  } catch (err: any) {
    console.error(`❌ [API /prompts/preflight-check] Error: ${err.message}`);
    keepAlive.send({ success: false, error: err.message });
  }
});

// ── REST: Revise Specific Scene Prompts via AI ─────────────────────────────
app.post("/api/prompts/revise-scene", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(900000);
  if (res.setTimeout) res.setTimeout(900000);
  try {
    const {
      product_name = "Sản phẩm",
      category = "tech",
      prompts_obj = {},
      scene_indices = [2, 5],
      feedback = "",
      image_url,
      feedback_image_url,
      visual_style,
      product_description,
      shared_setting,
    } = req.body || {};

    if (!feedback || !String(feedback).trim()) {
      return res.status(400).json({
        success: false,
        error: "Nội dung yêu cầu chỉnh sửa (feedback) là bắt buộc",
      });
    }

    const { reviseScenePrompts } = await import("./promptGenerator.js");
    const result = await reviseScenePrompts(
      product_name,
      category,
      prompts_obj,
      scene_indices,
      feedback,
      image_url,
      feedback_image_url,
      undefined,
      visual_style,
      product_description,
      { sharedSetting: !!shared_setting },
    );

    res.json({
      success: true,
      prompts_obj: result.promptsObj,
      revision_note: result.revisionNote,
      ai1_proposal: result.ai1Proposal,
      ai2_audit: result.ai2Audit,
    });
  } catch (err: any) {
    console.error(`❌ [API /prompts/revise-scene] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Real-time SSE Stream 2-AI Sửa Kịch Bản theo Part ────────────────────
app.post("/api/prompts/revise-scene-stream", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(900000);
  if (res.setTimeout) res.setTimeout(900000);
  try {
    req.socket?.setTimeout(0);
    res.socket?.setTimeout(0);
  } catch {}

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const sendEvent = (event: any) => {
    try {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      res.flush?.();
    } catch {}
  };

  const keepAliveInterval = setInterval(() => {
    try {
      res.write(": keepalive\n\n");
      res.flush?.();
    } catch {}
  }, 3000);

  try {
    const {
      product_name = "Sản phẩm",
      category = "tech",
      prompts_obj = {},
      scene_indices = [2, 5],
      feedback = "",
      image_url,
      feedback_image_url,
      visual_style,
      product_description,
      shared_setting,
    } = req.body || {};

    if (!feedback || !String(feedback).trim()) {
      sendEvent({
        type: "error",
        error: "Nội dung yêu cầu chỉnh sửa (feedback) là bắt buộc",
      });
      clearInterval(keepAliveInterval);
      return res.end();
    }

    const { reviseScenePrompts } = await import("./promptGenerator.js");
    const result = await reviseScenePrompts(
      product_name,
      category,
      prompts_obj,
      scene_indices,
      feedback,
      image_url,
      feedback_image_url,
      (evt) => {
        sendEvent(evt);
      },
      visual_style,
      product_description,
      { sharedSetting: !!shared_setting },
    );

    sendEvent({ type: "complete", stage: "done", result });
  } catch (err: any) {
    console.error(
      `❌ [API /prompts/revise-scene-stream] Error: ${err.message}`,
    );
    sendEvent({ type: "error", error: err.message });
  } finally {
    clearInterval(keepAliveInterval);
    try {
      res.end();
    } catch {}
  }
});

// ── REST: Generate Prompts with 2-AI Consensus Debate ───────────────────────
app.post("/api/prompts/consensus", async (req: any, res: any) => {
  // Allow multi-round unbounded debate without connection timeout (30 minutes)
  if (req.setTimeout) req.setTimeout(1800000);
  if (res.setTimeout) res.setTimeout(1800000);
  try {
    req.socket?.setTimeout(0);
    res.socket?.setTimeout(0);
  } catch {}
  try {
    const {
      product_name,
      category = "tech",
      product_image_url,
      product_description,
      scene_count = 8,
      user_feedback,
    } = req.body;
    if (!product_name) {
      return res
        .status(400)
        .json({ success: false, error: "product_name is required" });
    }
    const parsedCount = parseInt(scene_count, 10);
    const count =
      Number.isInteger(parsedCount) && parsedCount >= 1 && parsedCount <= 25
        ? parsedCount
        : 8;
    const result = await generatePromptsWithAiConsensus(
      product_name,
      category,
      product_image_url,
      product_description,
      count,
      30,
      undefined,
      user_feedback,
    );
    res.json(result);
  } catch (err: any) {
    console.error(`❌ [API /prompts/consensus] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Generate Prompts with 2-AI Consensus Debate (Real-time SSE Stream) ──
app.post("/api/prompts/consensus-stream", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(1800000);
  if (res.setTimeout) res.setTimeout(1800000);
  try {
    req.socket?.setTimeout(0);
    res.socket?.setTimeout(0);
  } catch {}

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const sendEvent = (event: any) => {
    try {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      res.flush?.();
    } catch {}
  };

  const keepAliveInterval = setInterval(() => {
    try {
      res.write(": keepalive\n\n");
      res.flush?.();
    } catch {}
  }, 4000);

  try {
    const {
      product_name,
      category = "tech",
      product_image_url,
      product_description,
      scene_count = 8,
      user_feedback,
      session_id,
      previous_proposal,
      start_round = 1,
      world_style = "auto",
      visual_style = "real",
      detail_mode = "standard",
      scene_breakdown,
    } = req.body;

    if (!product_name) {
      sendEvent({ type: "error", error: "product_name is required" });
      clearInterval(keepAliveInterval);
      return res.end();
    }

    const actualSessionId = session_id || randomUUID();
    sendEvent({ type: "connected", session_id: actualSessionId });

    let finalDescription = product_description;
    if (!finalDescription) {
      try {
        const products = await loadProducts();
        const matched = products.find(
          (p: any) =>
            (p.id && (p.id === req.body.product_id || p.id === product_name)) ||
            (p.name &&
              (p.name === product_name ||
                p.name.trim().toLowerCase() ===
                  product_name.trim().toLowerCase())),
        );
        if (matched?.description) {
          finalDescription = matched.description;
          console.log(
            `📖 [API /prompts/consensus-stream] Loaded story description from product "${matched.name}" (${finalDescription.length} chars)`,
          );
        }
      } catch {}
    }

    let effectiveUserFeedback = user_feedback ? String(user_feedback).trim() : "";
    if (detail_mode === "detailed") {
      const breakdownBlock =
        Array.isArray(scene_breakdown) && scene_breakdown.length > 0
          ? `\nDANH SÁCH PHÂN CẢNH CHI TIẾT BẮT BUỘC BÁM SÁT TỪNG CẢNH:\n${scene_breakdown.map((line: any, i: number) => `${i + 1}. ${String(line)}`).join("\n")}\n`
          : "";
      const detailedDirective =
        `[CHẾ ĐỘ FLOW CHI TIẾT ĐIỆN ẢNH — ULTRA-DETAILED CINEMATIC MODE]\n` +
        `1. MỖI CẢNH CHỈ 1 NHỊP HÀNH ĐỘNG (MICRO-BEAT): Không nhồi nhét nhiều diễn biến vào 1 cảnh 8 giây. Hãy dành đủ thời lượng cho từng cú máy: toàn cảnh trên cao (bird's-eye / aerial establishing shot), lia máy cận cảnh từng nhân vật (tracking / panning shot), đặc tả cận cảnh đạo cụ & lễ vật (close-up insert shot), và biểu cảm phản ứng (reaction shot).\n` +
        `2. ĐẶC TẢ SÂU CHI TIẾT & ĐẠO CỤ NHẤT QUÁN: Mô tả cụ thể chất liệu, ánh sáng, tiền cảnh/trung cảnh/hậu cảnh, trang phục và MỌI đạo cụ đặc trưng của từng nhân vật trong mọi cảnh họ xuất hiện (không bỏ sót hay tự ý đổi đạo cụ).\n` +
        `3. CHUYỂN CẢNH MƯỢT MÀ: Giữ mạch không gian, hướng di chuyển và vị trí nhân vật khớp 100% giữa cảnh trước và cảnh sau.` +
        breakdownBlock;
      effectiveUserFeedback = effectiveUserFeedback
        ? `${detailedDirective}\n\n[GÓP Ý THÊM CỦA NGƯỜI DÙNG]:\n${effectiveUserFeedback}`
        : detailedDirective;
    } else if (Array.isArray(scene_breakdown) && scene_breakdown.length > 0) {
      // "AI tự quyết" mode: the scene-count AI's event list guides the writer. It can misread the
      // story, so the story text and the user's own notes win wherever they disagree.
      const guide =
        `[DANH SÁCH TÌNH TIẾT THEO CẢNH (AI phân tích, dùng làm khung; nếu lệch với cốt truyện gốc hoặc góp ý của người dùng thì theo cốt truyện / góp ý)]\n` +
        scene_breakdown.map((line: any, i: number) => `${i + 1}. ${String(line)}`).join("\n");
      effectiveUserFeedback = effectiveUserFeedback
        ? `${effectiveUserFeedback}\n\n${guide}`
        : guide;
    }

    const parsedCount = parseInt(scene_count, 10);
    const count =
      Number.isInteger(parsedCount) && parsedCount >= 1 && parsedCount <= 25
        ? parsedCount
        : 8;
    const result = await generatePromptsWithAiConsensus(
      product_name,
      category,
      product_image_url,
      finalDescription,
      count,
      30,
      (evt) => {
        sendEvent(evt);
      },
      effectiveUserFeedback || undefined,
      actualSessionId,
      previous_proposal,
      Number(start_round) || 1,
      String(world_style || "auto"),
      String(visual_style || "real"),
    );

    sendEvent({ type: "complete", result });
  } catch (err: any) {
    console.error(`❌ [API /prompts/consensus-stream] Error: ${err.message}`);
    sendEvent({ type: "error", error: err.message });
  } finally {
    clearInterval(keepAliveInterval);
    try {
      res.end();
    } catch {}
  }
});

// ── REST: Tạo 6 ảnh phân cảnh bằng Gemini (Storyboard Images) ───────────────────
app.post("/api/pipeline/generate-scene-images", async (req: any, res: any) => {
  // Set 15-minute timeout for generating 6 high-detail scene images sequentially
  if (req.setTimeout) req.setTimeout(900000);
  if (res.setTimeout) res.setTimeout(900000);
  try {
    const {
      product_id,
      product_name = "scene",
      image_url,
      prompts,
      dialogues,
      prompts_obj,
      render_mode = "browser",
    } = req.body;

    let targetImageUrl = image_url;
    let targetProductName = product_name;
    let promptList: string[] = [];
    let dialogueList: string[] = [];
    let characterBible: unknown = req.body?.character_bible;

    if (product_id) {
      const products = await loadProducts();
      const product = products.find((p: any) => p.id === product_id);
      if (product) {
        targetProductName = product.name || targetProductName;
        targetImageUrl =
          targetImageUrl ||
          product.image_url ||
          (product.images && product.images[0]);
        characterBible = characterBible || (product.promptsObj as any)?.character_bible;
        if (!prompts && product.promptsObj) {
          const parsed = parseTextPromptToObj(product.promptsObj);
          if (parsed && typeof parsed === "object") {
            const indices = Object.keys(parsed)
              .map((k) => k.match(/^prompt(\d+)$/i))
              .filter(Boolean)
              .map((m) => parseInt(m![1], 10));
            const maxScene =
              indices.length > 0
                ? Math.max(...indices)
                : parsed.prompt
                  ? 1
                  : 10;
            promptList = Array.from(
              { length: maxScene },
              (_, idx) =>
                parsed[`prompt${idx + 1}`] || (idx === 0 ? parsed.prompt : ""),
            ).filter(Boolean);
            dialogueList = Array.from(
              { length: promptList.length },
              (_, idx) => parsed[`dialogue${idx + 1}`] || "",
            );
          }
        }
      }
    }

    if (prompts_obj) {
      const parsed = parseTextPromptToObj(prompts_obj);
      if (parsed && typeof parsed === "object") {
        characterBible = (parsed as any).character_bible || characterBible;
        const indices = Object.keys(parsed)
          .map((k) => k.match(/^prompt(\d+)$/i))
          .filter(Boolean)
          .map((m) => parseInt(m![1], 10));
        const maxScene =
          indices.length > 0 ? Math.max(...indices) : parsed.prompt ? 1 : 10;
        promptList = Array.from(
          { length: maxScene },
          (_, idx) =>
            parsed[`prompt${idx + 1}`] || (idx === 0 ? parsed.prompt : ""),
        ).filter(Boolean);
        dialogueList = Array.from(
          { length: promptList.length },
          (_, idx) => parsed[`dialogue${idx + 1}`] || "",
        );
      }
    } else if (Array.isArray(prompts) && prompts.length > 0) {
      promptList = prompts;
    }

    if (Array.isArray(dialogues)) {
      dialogueList = dialogues;
    }

    if (!targetImageUrl) {
      return res.status(400).json({
        success: false,
        error: "image_url là bắt buộc để Gemini phân tích và tạo ảnh phân cảnh",
      });
    }

    let generatedPromptsObj: any = null;
    if (promptList.length === 0) {
      console.log(
        `🤖 [API /generate-scene-images] Chưa có prompt phân cảnh, tự động sinh prompts bằng AI cho "${targetProductName}"...`,
      );
      try {
        const { generatePromptsWithAiConsensus } =
          await import("./promptGenerator.js");
        const autoGen = await generatePromptsWithAiConsensus(
          targetProductName,
          "pets",
          targetImageUrl,
          undefined,
          8,
        );
        if (autoGen && autoGen.promptsObj) {
          generatedPromptsObj = autoGen.promptsObj;
          const indices = Object.keys(autoGen.promptsObj)
            .map((k) => k.match(/^prompt(\d+)$/i))
            .filter(Boolean)
            .map((m) => parseInt(m![1], 10));
          const maxScene =
            indices.length > 0
              ? Math.max(...indices)
              : autoGen.promptsObj.prompt
                ? 1
                : 8;
          promptList = Array.from(
            { length: maxScene },
            (_, idx) =>
              autoGen.promptsObj[`prompt${idx + 1}`] ||
              (idx === 0 ? autoGen.promptsObj.prompt : ""),
          ).filter(Boolean);
          dialogueList = Array.from(
            { length: promptList.length },
            (_, idx) => autoGen.promptsObj[`dialogue${idx + 1}`] || "",
          );
        }
      } catch (promptGenErr: any) {
        console.warn(
          `⚠️ [API /generate-scene-images] Tự động sinh prompt thất bại: ${promptGenErr.message}`,
        );
      }
    }

    if (promptList.length === 0) {
      return res.status(400).json({
        success: false,
        error:
          "Cần ít nhất 1 prompt phân cảnh để tạo ảnh. Vui lòng tạo prompt trước!",
      });
    }

    console.log(
      `\n🎨 [API /generate-scene-images] Bắt đầu tạo ${promptList.length} ảnh phân cảnh cho "${targetProductName}"...`,
    );
    const { generateAllSceneImages } = await import("./sceneImageGenerator.js");
    const productSlug =
      targetProductName
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "scene";

    // 1 Parent Folder for the product: data/downloads/${productSlug}/
    // All scene images and videos live together inside this single parent folder
    const jobFolder = productSlug;
    const mainDir = path.resolve(__dirname, `../data/downloads/${jobFolder}`);
    const scenesDir = path.join(mainDir, "scenes");
    if (!existsSync(scenesDir)) await fs.mkdir(scenesDir, { recursive: true });

    console.log(
      `📁 [API /generate-scene-images] Lưu ảnh vào thư mục phân cảnh: ${scenesDir}`,
    );
    const genRes = await generateAllSceneImages(
      promptList,
      targetImageUrl,
      productSlug,
      scenesDir,
      dialogueList,
      req.body?.visual_style || "real",
      characterBible,
    );

    // Build accessible relative URLs for browser preview
    const webUrls = genRes.sceneImagePaths.map((p) => {
      const filename = path.basename(p);
      return `/downloads/${jobFolder}/scenes/${filename}`;
    });

    res.json({
      success: genRes.success,
      product_name: targetProductName,
      job_folder: jobFolder,
      scenes_folder: scenesDir,
      scene_image_paths: genRes.sceneImagePaths,
      scene_images: webUrls,
      prompts_obj: generatedPromptsObj,
      results: genRes.results,
      errors: genRes.errors,
      duration_ms: genRes.durationMs,
    });
  } catch (err: any) {
    console.error(`❌ [API /generate-scene-images] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Helper: Keep-alive JSON chunked heartbeat (chống Cloudflare HTTP 524 100s timeout) ──
function startJsonKeepAlive(res: any, intervalMs: number = 15_000) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") res.flushHeaders();
  try {
    res.write(" ");
  } catch {}
  const timer = setInterval(() => {
    if (!res.writableEnded) {
      try {
        res.write(" ");
      } catch {}
    }
  }, intervalMs);
  const stop = () => clearInterval(timer);
  res.on?.("close", stop);
  return {
    send(payload: any) {
      stop();
      if (!res.writableEnded) res.end(JSON.stringify(payload));
    },
    stop,
  };
}

// ── REST: Tạo 1 ảnh phân cảnh đơn lẻ (Progressive Realtime Scene Generation) ─────────
app.post(
  "/api/pipeline/generate-single-scene-image",
  async (req: any, res: any) => {
    // 2 attempts × (≤45s send + ≤165s render) + uploads → allow 8 minutes; with the AI check up to 3 drawings
    const imageTimeoutMs = req.body?.auto_fix ? 40 * 60 * 1000 : 480000;
    if (req.setTimeout) req.setTimeout(imageTimeoutMs);
    if (res.setTimeout) res.setTimeout(imageTimeoutMs);
    let keepAlive: ReturnType<typeof startJsonKeepAlive> | null = null;
    try {
      const {
        product_name = "scene",
        image_url,
        images,
        product_images,
        scene_index = 0,
        prompt,
        dialogue,
        job_folder,
        scene_1_path,
        reference_part_index,
        custom_reference_image_path,
        reference_label,
        redraw_instructions,
        render_mode = "browser",
        visual_style = "real",
        auto_fix = false,
      } = req.body;

      if (!prompt) {
        return res
          .status(400)
          .json({ success: false, error: "prompt phân cảnh là bắt buộc" });
      }

      keepAlive = startJsonKeepAlive(res);

      const productSlug =
        product_name
          .toString()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-_]/g, "")
          .replace(/[\s_]+/g, "-") || "scene";

      // 1 Parent Folder for the product: data/downloads/${productSlug}/
      const activeJobFolder = job_folder || productSlug;
      const mainDir = path.resolve(
        __dirname,
        `../data/downloads/${activeJobFolder}`,
      );
      const scenesDir = path.join(mainDir, "scenes");
      if (!existsSync(scenesDir))
        await fs.mkdir(scenesDir, { recursive: true });

      // Resolve custom reference image if specified
      let targetRefPath: string | undefined = undefined;
      let targetRefLabel: string = reference_label || "";

      if (
        custom_reference_image_path &&
        typeof custom_reference_image_path === "string"
      ) {
        let resolved = custom_reference_image_path;
        if (resolved.startsWith("/downloads/")) {
          resolved = path.resolve(__dirname, `../data${resolved}`);
        }
        if (existsSync(resolved)) {
          targetRefPath = resolved;
        }
      }

      if (
        !targetRefPath &&
        reference_part_index !== undefined &&
        reference_part_index !== null
      ) {
        const refIdx = parseInt(reference_part_index, 10);
        if (!isNaN(refIdx) && refIdx >= 0) {
          const candidatePng = path.join(scenesDir, `scene_${refIdx + 1}.png`);
          const candidateJpg = path.join(scenesDir, `scene_${refIdx + 1}.jpg`);
          if (existsSync(candidatePng)) {
            targetRefPath = candidatePng;
            if (!targetRefLabel) targetRefLabel = `Part ${refIdx + 1}`;
          } else if (existsSync(candidateJpg)) {
            targetRefPath = candidateJpg;
            if (!targetRefLabel) targetRefLabel = `Part ${refIdx + 1}`;
          }
        }
      }

      console.log(
        `\n🎨 [API /generate-single-scene-image] Bắt đầu tạo Cảnh ${scene_index + 1} cho "${product_name}"... (Mode: ${render_mode}, Ref: ${targetRefLabel || (scene_index === 0 ? "Ảnh Gốc" : "Part 1")}, Ghi chú: ${redraw_instructions ? `"${redraw_instructions}"` : "None"})`,
      );
      const { generateSingleSceneImageStandalone } =
        await import("./sceneImageGenerator.js");

      let clientDisconnected = false;
      res.on?.("close", () => {
        if (!res.writableEnded) clientDisconnected = true;
      });
      const rawOrigList: string[] = [];
      if (typeof image_url === "string" && image_url.trim()) rawOrigList.push(image_url.trim());
      for (const arr of [images, product_images]) {
        if (Array.isArray(arr)) {
          for (const u of arr) {
            if (typeof u === "string" && u.trim() && !rawOrigList.includes(u.trim())) {
              rawOrigList.push(u.trim());
            }
          }
        }
      }
      const effectiveOriginalImages: string | string[] =
        rawOrigList.length > 1 ? rawOrigList : rawOrigList[0] || "";

      const story = await loadStoryScript(req.body, scene_index, prompt, dialogue);
      const result = await generateSingleSceneImageStandalone(
        prompt,
        effectiveOriginalImages,
        scene_index,
        productSlug,
        scenesDir,
        dialogue,
        scene_1_path,
        targetRefPath,
        targetRefLabel,
        redraw_instructions,
        visual_style,
        story.prompts,
        story.dialogues,
        () => clientDisconnected,
        { characterBible: story.bible, autoFix: Boolean(auto_fix) },
      );

      const filename = result.imagePath
        ? path.basename(result.imagePath)
        : `scene_${scene_index + 1}.png`;
      const webUrl = `/downloads/${activeJobFolder}/scenes/${filename}`;

      const respPayload = {
        success: result.success,
        scene_index,
        job_folder: activeJobFolder,
        scene_image_path: result.imagePath,
        scene_image_url: webUrl,
        repaired_prompt: result.repairedPrompt || null,
        repair_note: result.repairNote || null,
        ref_report: result.refReport || null,
        review: result.review || null,
        error: result.error,
        duration_ms: result.durationMs,
      };
      if (keepAlive) keepAlive.send(respPayload);
      else res.json(respPayload);
    } catch (err: any) {
      console.error(
        `❌ [API /generate-single-scene-image] Error: ${err.message}`,
      );
      if (keepAlive) keepAlive.send({ success: false, error: err.message });
      else res.status(500).json({ success: false, error: err.message });
    }
  },
);

/**
 * The whole script around one scene: what the UI sent (it may hold unsaved text), else the saved story.
 * Needed to know who appears where (characterRefMap.ts); the scene being made always uses its own prompt.
 */
async function loadStoryScript(
  body: any,
  sceneIndex: number,
  prompt: string,
  dialogue?: string,
): Promise<{ prompts: string[]; dialogues: string[]; bible: unknown }> {
  let saved: any = {};
  try {
    const products = await loadProducts();
    const name = String(body?.product_name || "").trim().toLowerCase();
    const prod: any =
      products.find((p: any) => body?.product_id && p.id === body.product_id) ||
      products.find((p: any) => name && p.name && p.name.trim().toLowerCase() === name);
    const po = prod?.promptsObj;
    saved = (typeof po === "string" ? parseTextPromptToObj(po) : po) || {};
  } catch (e: any) {
    console.warn(`⚠️ [CastMap] Không đọc được kịch bản đã lưu: ${e.message}`);
  }
  const sent = Array.isArray(body?.all_prompts) ? body.all_prompts : null;
  const sentDialogues = Array.isArray(body?.all_dialogues) ? body.all_dialogues : null;
  const count = Math.max(
    sceneIndex + 1,
    sent?.length || 0,
    ...Object.keys(saved).map((k) => Number(k.match(/^prompt(\d+)$/i)?.[1]) || 0),
  );
  const prompts = Array.from({ length: count }, (_, i) => String((sent ? sent[i] : saved[`prompt${i + 1}`]) || ""));
  const dialogues = Array.from({ length: count }, (_, i) => String((sentDialogues ? sentDialogues[i] : saved[`dialogue${i + 1}`]) || ""));
  prompts[sceneIndex] = String(prompt || "");
  if (dialogue !== undefined) dialogues[sceneIndex] = String(dialogue || "");
  return { prompts, dialogues, bible: body?.character_bible || saved.character_bible };
}

// ── REST: Kiểm tra hạn mức Google Flow credits theo tháng (đồng bộ S3 giữa 2 máy, auto-reset đầu tháng) ─
app.get("/api/flow/quota", async (_req: any, res: any) => {
  try {
    const status = await getFlowQuotaStatusSynced();
    res.json({ success: true, ...status });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || "Không đọc được quota Google Flow" });
  }
});

// ── REST: Quản lý file giọng mẫu (Audio Reference) cho Google Flow Omni Flash ─
function resolveFlowVoiceRefSlug(productName: string): string {
  return (
    String(productName || "scene")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-_]/g, "")
      .replace(/[\s_]+/g, "-") || "scene"
  );
}

function findFlowVoiceRefFile(dir: string): string | null {
  if (!existsSync(dir)) return null;
  try {
    const f = readdirSync(dir).find((name) => /^flow_voice_ref\.(mp3|wav|m4a|ogg)$/i.test(name));
    return f ? path.join(dir, f) : null;
  } catch {
    return null;
  }
}

app.get("/api/flow/voice-ref", (req: any, res: any) => {
  const slug = resolveFlowVoiceRefSlug(String(req.query?.product_name || "scene"));
  const dir = path.resolve(__dirname, `../data/downloads/${slug}`);
  const found = findFlowVoiceRefFile(dir);
  res.json({
    success: true,
    hasVoiceRef: Boolean(found),
    filename: found ? path.basename(found) : null,
    url: found ? `/downloads/${slug}/${path.basename(found)}` : null,
  });
});

app.post("/api/flow/voice-ref", async (req: any, res: any) => {
  try {
    const { product_name = "scene", filename = "voice.mp3", data_base64 } = req.body || {};
    if (!data_base64 || typeof data_base64 !== "string") {
      return res.status(400).json({ success: false, error: "Thiếu dữ liệu audio base64" });
    }
    const slug = resolveFlowVoiceRefSlug(product_name);
    const dir = path.resolve(__dirname, `../data/downloads/${slug}`);
    if (!existsSync(dir)) await fs.mkdir(dir, { recursive: true });
    // Remove old voice ref if any
    const old = findFlowVoiceRefFile(dir);
    if (old) unlinkSync(old);

    const extMatch = String(filename).toLowerCase().match(/\.(mp3|wav|m4a|ogg)$/);
    const ext = extMatch ? extMatch[1] : "mp3";
    const cleanB64 = data_base64.includes(",") ? data_base64.split(",").pop()! : data_base64;
    const buf = Buffer.from(cleanB64, "base64");
    if (buf.length < 1000 || buf.length > 15 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: "File audio không hợp lệ (cần 1KB–15MB)" });
    }
    const targetName = `flow_voice_ref.${ext}`;
    const targetPath = path.join(dir, targetName);
    await fs.writeFile(targetPath, buf);
    res.json({
      success: true,
      hasVoiceRef: true,
      filename: targetName,
      url: `/downloads/${slug}/${targetName}`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || "Lỗi lưu giọng mẫu" });
  }
});

app.delete("/api/flow/voice-ref", (req: any, res: any) => {
  const slug = resolveFlowVoiceRefSlug(String(req.query?.product_name || req.body?.product_name || "scene"));
  const dir = path.resolve(__dirname, `../data/downloads/${slug}`);
  const found = findFlowVoiceRefFile(dir);
  if (found && existsSync(found)) {
    try { unlinkSync(found); } catch {}
  }
  res.json({ success: true, hasVoiceRef: false });
});

// ── REST: Tạo 1 video phân cảnh đơn lẻ qua Veo / Google Flow (Single Scene Generation) ─
app.post(
  "/api/pipeline/generate-single-scene-video",
  async (req: any, res: any) => {
    if (req.setTimeout) req.setTimeout(600000); // 10 minutes timeout for Veo video gen
    if (res.setTimeout) res.setTimeout(600000);
    let keepAlive: ReturnType<typeof startJsonKeepAlive> | null = null;
    try {
      const {
        product_name = "scene",
        scene_index = 0,
        prompt,
        dialogue,
        image_url,
        scene_image_path,
        job_folder,
        render_mode = "browser",
        flow_model = "veo-3.1-lite",
        aspect_ratio = "9:16",
        duration_seconds: requestedSeconds,
        auto_review = false,
        images,
        include_prev_frame,
        prev_frame_parts,
        ref_images_mode,
        visual_style,
        character_anchors = true,
      } = req.body || {};
      if (auto_review) {
        // Review + up to VIDEO_REVIEW_MAX_RETRIES re-renders can take a while
        if (req.setTimeout) req.setTimeout(45 * 60 * 1000);
        if (res.setTimeout) res.setTimeout(45 * 60 * 1000);
      }

      if (!prompt) {
        return res
          .status(400)
          .json({ success: false, error: "prompt phân cảnh là bắt buộc" });
      }

      const isGoogleFlow = render_mode === "google_flow";
      // Flow lets us choose the length: only pay for the seconds this step needs
      const duration_seconds = Number(requestedSeconds) || sceneSeconds(prompt);
      if (isGoogleFlow) {
        const estCost = estimateFlowModelCost(flow_model, Number(duration_seconds) || 8);
        const quota = await checkFlowQuotaAvailableSynced(estCost);
        if (!quota.allowed) {
          return res.status(429).json({
            success: false,
            flow_quota_exceeded: true,
            flow_quota: quota.status,
            error: quota.error,
          });
        }
      }

      keepAlive = startJsonKeepAlive(res);

      const productSlug =
        product_name
          .toString()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-_]/g, "")
          .replace(/[\s_]+/g, "-") || "scene";

      const activeJobFolder = job_folder || productSlug;
      const outputDir = path.resolve(
        __dirname,
        `../data/downloads/${activeJobFolder}`,
      );
      if (!existsSync(outputDir))
        await fs.mkdir(outputDir, { recursive: true });

      console.log(
        `\n🌐 [API /generate-single-scene-video] Render Video Part ${scene_index + 1} bằng ${isGoogleFlow ? `Google Flow (${flow_model})` : "Trình duyệt Chrome (Gemini Web)"}...`,
      );
      const { generateSingleVeoSegment } = await import("./veoAutomation.js");
      // Everything the UI picked ("Frame step trước", "Hình gốc tham chiếu", original images) + the character ↔
      // picture mapping, so a character who was away for some scenes still gets their own picture.
      const { resolveStoryCast } = await import("./castDetect.js");
      const story = await loadStoryScript(req.body, scene_index, prompt, dialogue);
      const cast = character_anchors === false ? undefined : await resolveStoryCast(story, path.join(outputDir, "scenes"));
      const veoRefImages = Array.isArray(images) ? images.filter((s: any) => typeof s === "string" && s) : undefined;
      const flowVoiceRefPath = isGoogleFlow ? findFlowVoiceRefFile(outputDir) : null;
      const veoOptions = {
        includePrevFrame: include_prev_frame,
        prevFrameParts: Array.isArray(prev_frame_parts) ? prev_frame_parts.map(Number) : undefined,
        refImagesMode: ref_images_mode,
        visualStyle: visual_style,
        cast,
        renderMode: render_mode,
        flowModel: flow_model,
        aspectRatio: aspect_ratio,
        durationSeconds: Number(duration_seconds) || 10,
        flowVoiceRefPath,
      };
      let activePrompt: string = prompt;
      let autoRepairedPrompt: string | null = null;
      let autoRepairNote: string | null = null;

      let result = await generateSingleVeoSegment(
        activePrompt,
        scene_index,
        image_url,
        productSlug,
        outputDir,
        scene_image_path,
        dialogue,
        veoRefImages,
        veoOptions,
      );

      // "AI tự kiểm tra": a technical error (upload cut off, wrong mode, tab lost…) is called again by itself.
      // Never after quota, sign-in, a user stop, or once Flow may already have charged credits.
      const isRetryableRenderError = (e: string) =>
        !/QUOTA|hạn mức|hết lượt|giới hạn|đăng nhập|sign[- ]?in|Đã hủy|aborted|I agree|\(đã gửi prompt\)|đã gửi prompt\)|puppeteer is not installed/i.test(e);
      let clientGone = false;
      res.on?.("close", () => {
        if (!res.writableEnded) clientGone = true;
      });
      if (auto_review && !result.success && !result.flowQuotaExceeded && !clientGone) {
        const { isPromptAutoFixableError } = await import("./promptValidator.js");
        const errText = String(result.error || "");
        if (!isPromptAutoFixableError(errText) && isRetryableRenderError(errText)) {
          console.log(`🔁 [AutoFixVideo-Part ${scene_index + 1}] Lỗi kỹ thuật ("${errText.slice(0, 120)}") → tự gọi lại 1 lần...`);
          await new Promise((r) => setTimeout(r, 8000));
          if (!clientGone) {
            result = await generateSingleVeoSegment(
              activePrompt,
              scene_index,
              image_url,
              productSlug,
              outputDir,
              scene_image_path,
              dialogue,
              veoRefImages,
              veoOptions,
            );
          }
        }
      }

      // Auto-fix prompt & retry once when Gemini/Veo/Flow rejects or errors due to prompt wording
      if (!result.success && !result.flowQuotaExceeded) {
        const { isPromptAutoFixableError, autoRewriteRejectedPrompt } =
          await import("./promptValidator.js");
        const errText = String(result.error || "");
        if (isPromptAutoFixableError(errText)) {
          let canRetry = true;
          if (isGoogleFlow) {
            const retryQuota = await checkFlowQuotaAvailableSynced(
              estimateFlowModelCost(flow_model, Number(duration_seconds) || 8),
            );
            if (!retryQuota.allowed) {
              canRetry = false;
              console.warn(
                `⛔ [AutoFixVideo-Part ${scene_index + 1}] Hết hạn mức Google Flow — bỏ qua tự sửa & render lại.`,
              );
            }
          }
          if (canRetry) {
            console.log(
              `🛠️ [AutoFixVideo-Part ${scene_index + 1}] Render lỗi ("${errText.slice(0, 120)}") → Gọi AI tự sửa prompt an toàn và render lại...`,
            );
            const fix = await autoRewriteRejectedPrompt(activePrompt, {
              target: "video",
              errorReason: errText,
              sceneIndex: scene_index,
              visualStyle: visual_style,
              dialogue,
            });
            if (fix.rewrittenPrompt && fix.rewrittenPrompt.trim()) {
              console.log(
                `🔁 [AutoFixVideo-Part ${scene_index + 1}] Đã sửa prompt (${fix.reasonFixed}) → Bắt đầu render lại...`,
              );
              const isRealPersonRefusal = /real\s+people\s+in\s+situations/i.test(
                errText,
              );
              const retryVeoOptions = isRealPersonRefusal
                ? { ...veoOptions, noAnchors: true }
                : veoOptions;
              const retryRes = await generateSingleVeoSegment(
                fix.rewrittenPrompt,
                scene_index,
                image_url,
                productSlug,
                outputDir,
                scene_image_path,
                dialogue,
                veoRefImages,
                retryVeoOptions,
              );
              if (fix.changed) {
                autoRepairedPrompt = fix.rewrittenPrompt;
                autoRepairNote = fix.reasonFixed;
              }
              if (retryRes.success && retryRes.localPath) {
                console.log(
                  `✅ [AutoFixVideo-Part ${scene_index + 1}] Tự sửa prompt & render lại THÀNH CÔNG!`,
                );
                result = retryRes;
                activePrompt = fix.rewrittenPrompt;
              } else {
                result = retryRes;
              }
            }
          }
        }
      }

      // Optional (user ticks "AI tự kiểm tra video"): AI compares the render with the prompt; on clear errors it
      // rewrites the prompt and the part is rendered again, up to VIDEO_REVIEW_MAX_RETRIES times.
      let review: any = null;
      if (auto_review && result.success && result.localPath) {
        const { reviewRenderedVideo, moveRejectedRender } = await import("./videoReviewAgent.js");
        const { sceneImageFile } = await import("./characterRefMap.js");
        const maxRetries = Math.max(0, Number(process.env.VIDEO_REVIEW_MAX_RETRIES ?? 2));
        const partNum = scene_index + 1;
        let curPrompt: string = activePrompt;
        const attempts: any[] = [];
        for (let attempt = 0; ; attempt++) {
          console.log(`🔍 [VideoReview] Part ${partNum}: AI kiểm tra lần render ${attempt + 1}...`);
          const r = await reviewRenderedVideo({
            videoPath: result.localPath!,
            prompt: curPrompt,
            dialogue,
            partNum,
            workDir: outputDir,
            storyboard: sceneImageFile(path.join(outputDir, "scenes"), partNum),
            cast: (cast?.byScene[scene_index] || []).map((name) => ({ name, desc: cast?.characters.find((c) => c.name === name)?.desc || "" })),
            notInScene: (cast?.characters || []).filter((c) => !c.group && !cast?.byScene[scene_index]?.includes(c.name)).map((c) => c.name),
          });
          attempts.push({
            render: attempt + 1,
            passed: r.passed,
            skipped: !!r.skipped,
            reviewer: r.reviewer,
            issues: r.issues,
            note: r.note,
          });
          console.log(`🔍 [VideoReview] Part ${partNum} lần ${attempt + 1}: ${r.skipped ? "bỏ qua" : r.passed ? "ĐẠT" : "LỖI"} (${r.reviewer})${r.issues.length ? " — " + r.issues.join("; ") : ""}`);
          if (r.passed || r.skipped || attempt >= maxRetries || clientGone) break;
          if (isGoogleFlow) {
            const retryQuota = await checkFlowQuotaAvailableSynced(
              estimateFlowModelCost(flow_model, Number(duration_seconds) || 8),
            );
            if (!retryQuota.allowed) {
              attempts.push({
                render: attempt + 2,
                passed: false,
                skipped: true,
                reviewer: "quota",
                issues: [],
                note: retryQuota.error || "Đã hết hạn mức Google Flow tháng này — giữ video trước",
              });
              break;
            }
          }
          const nextPrompt = r.revised_prompt || curPrompt;
          console.log(`🔁 [VideoReview] Part ${partNum}: render lại với prompt đã sửa (lần ${attempt + 2}/${maxRetries + 1})...`);
          const next = await generateSingleVeoSegment(
            nextPrompt,
            scene_index,
            image_url,
            productSlug,
            outputDir,
            scene_image_path,
            dialogue,
            veoRefImages,
            veoOptions,
          );
          if (!next.success || !next.localPath) {
            attempts.push({ render: attempt + 2, passed: false, skipped: true, reviewer: "none", issues: [], note: `Render lại lỗi: ${next.error || "không tạo được video"} — giữ video trước` });
            break;
          }
          // Keep only the newest render in the folder; the rejected one goes to rejected/
          moveRejectedRender(result.localPath!, [result.voicedPath]);
          result = next;
          curPrompt = nextPrompt;
        }
        const last = attempts[attempts.length - 1];
        review = {
          passed: !!last?.passed && !last?.skipped,
          skipped: attempts.every((a) => a.skipped),
          note: last?.note,
          attempts,
          final_prompt: curPrompt !== prompt ? curPrompt : null,
        };
      }

      if (!result.success || !result.localPath) {
        const failPayload: any = {
          success: false,
          error:
            result.error || `Tạo video phân cảnh ${scene_index + 1} thất bại`,
          scene_index,
          duration_ms: result.durationMs,
          repaired_prompt: autoRepairedPrompt,
          repair_note: autoRepairNote,
          ref_report: result.refReport || null,
          ...(isGoogleFlow
            ? {
                flow_quota_exceeded: !!result.flowQuotaExceeded,
                flow_quota: result.flowQuota || getFlowQuotaStatus(),
              }
            : {}),
        };
        if (keepAlive) return keepAlive.send(failPayload);
        return res.status(result.flowQuotaExceeded ? 429 : 500).json(failPayload);
      }

      const filename = path.basename(result.localPath);
      adoptNewRender(outputDir, scene_index + 1, filename);
      const webUrl = `/downloads/${activeJobFolder}/${filename}`;
      const voicedFilename = result.voicedPath
        ? path.basename(result.voicedPath)
        : null;
      const voicedWebUrl = voicedFilename
        ? `/downloads/${activeJobFolder}/${voicedFilename}`
        : null;

      const okPayload = {
        success: true,
        scene_index,
        job_folder: activeJobFolder,
        video_path: result.localPath, // Bản gốc giữ 100% âm thanh & giọng gốc do Gemini / Google Flow tạo
        video_url: webUrl,
        voiced_path: result.voicedPath || null, // Bản lồng tiếng đi kèm
        voiced_url: voicedWebUrl,
        duration_ms: result.durationMs,
        render_mode,
        credits_used: result.creditsUsed ?? null,
        flow_quota: isGoogleFlow ? (result.flowQuota || getFlowQuotaStatus()) : undefined,
        repaired_prompt: autoRepairedPrompt,
        repair_note: autoRepairNote,
        ref_report: result.refReport || null,
        review,
      };
      if (keepAlive) keepAlive.send(okPayload);
      else res.json(okPayload);
    } catch (err: any) {
      console.error(
        `❌ [API /generate-single-scene-video] Error: ${err.message}`,
      );
      if (keepAlive) keepAlive.send({ success: false, error: err.message });
      else res.status(500).json({ success: false, error: err.message });
    }
  },
);

// ── Helper: Lấy thời lượng video chính xác bằng ffprobe / ffmpeg ────────────
function getVideoDurationWithFfmpeg(
  videoPath: string,
  defaultDur: number = 0,
): number {
  try {
    const { execSync } = require("child_process");
    for (const probe of [
      "/opt/homebrew/bin/ffprobe",
      "/usr/local/bin/ffprobe",
      "ffprobe",
    ]) {
      try {
        const out = execSync(
          `"${probe}" -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`,
          { encoding: "utf-8", stdio: ["pipe", "pipe", "ignore"] },
        );
        const d = parseFloat(out.trim());
        if (!isNaN(d) && d > 0) return d;
      } catch {}
    }
    const { getFfmpegCmd } = require("./scheduler.js");
    const ffmpeg = getFfmpegCmd();
    try {
      execSync(`"${ffmpeg}" -i "${videoPath}"`, {
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "pipe"],
      });
    } catch (e: any) {
      const match = (e.stderr || "")
        .toString()
        .match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
      if (match) {
        const hours = parseFloat(match[1]) || 0;
        const mins = parseFloat(match[2]) || 0;
        const secs = parseFloat(match[3]) || 0;
        const total = hours * 3600 + mins * 60 + secs;
        if (total > 0) return total;
      }
    }
  } catch {}
  return defaultDur;
}

// ── REST: Cắt / Trim Video của Part cụ thể ──────────────────────────────────
app.post("/api/pipeline/trim-part-video", async (req: any, res: any) => {
  try {
    const {
      product_name = "scene",
      job_folder,
      scene_index = 0,
      start_sec = 0,
      end_sec,
      from_original = false,
    } = req.body || {};

    const productSlug =
      product_name
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "scene";

    const activeJobFolder = job_folder || productSlug;
    const downloadsDir = path.resolve(
      __dirname,
      `../data/downloads/${activeJobFolder}`,
    );
    if (!existsSync(downloadsDir)) {
      return res.status(404).json({
        success: false,
        error: `Thư mục không tồn tại: ${downloadsDir}`,
      });
    }

    const partNum = scene_index + 1;
    // The version shown in the editor, not just any file of this part
    const partVideoPath = requestedPartFile(downloadsDir, partNum, req.body?.video_url);
    const partVideoFile = partVideoPath && path.basename(partVideoPath);

    if (!partVideoFile) {
      return res.status(404).json({
        success: false,
        error: `Không tìm thấy video Part ${partNum} trong thư mục ${activeJobFolder}`,
      });
    }

    const inputVideoPath = path.join(downloadsDir, partVideoFile);
    const backupPath = path.join(downloadsDir, `${partVideoFile}.orig.bak`);
    const legacyBackupPath = path.join(
      downloadsDir,
      `${partVideoFile}.orig.mp4`,
    );

    // Create backup of original before first trim if not already existing
    if (!existsSync(backupPath)) {
      if (existsSync(legacyBackupPath)) {
        await fs.rename(legacyBackupPath, backupPath);
      } else {
        await fs.copyFile(inputVideoPath, backupPath);
      }
      console.log(
        `💾 [TrimVideo] Created backup of original video: ${backupPath}`,
      );
    }

    const { getFfmpegCmd } = await import("./scheduler.js");
    const ffmpeg = getFfmpegCmd();
    const tempTrimmed = path.join(downloadsDir, `temp_trim_${Date.now()}.mp4`);

    const sourceVideoPath =
      from_original && existsSync(backupPath) ? backupPath : inputVideoPath;
    const startSec = Math.max(0, parseFloat(String(start_sec)) || 0);

    let durationArg = "";
    let expectedDuration = 0;
    if (
      end_sec !== undefined &&
      end_sec !== null &&
      String(end_sec).trim() !== ""
    ) {
      const endSec = parseFloat(String(end_sec));
      if (endSec > startSec) {
        const dur = endSec - startSec;
        expectedDuration = dur;
        durationArg = `-t ${dur.toFixed(3)}`;
      }
    }

    const { exec, execSync } = await import("child_process");

    // Check if source video has audio
    let hasAudio = false;
    try {
      const probeOut = execSync(
        `"/opt/homebrew/bin/ffprobe" -v error -show_streams -select_streams a -of json "${sourceVideoPath}"`,
        { encoding: "utf-8", stdio: ["pipe", "pipe", "ignore"] },
      );
      const parsed = JSON.parse(probeOut);
      hasAudio = Array.isArray(parsed.streams) && parsed.streams.length > 0;
    } catch {
      hasAudio = true; // Default to keep audio if probe fails
    }

    const audioCodec = hasAudio ? "-c:a aac -b:a 192k -ar 48000" : "-an";
    const trimCmd = `"${ffmpeg}" -y -ss ${startSec} -i "${sourceVideoPath}" ${durationArg} -avoid_negative_ts make_zero -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -r 30 ${audioCodec} "${tempTrimmed}"`;
    console.log(
      `✂️ [TrimVideo] Cutting Part ${partNum} (start: ${startSec}s, ${durationArg || "to: end"})...`,
    );

    await new Promise<void>((resolve, reject) => {
      exec(trimCmd, (err, _stdout, stderr) => {
        if (err) reject(new Error(stderr || err.message));
        else resolve();
      });
    });

    // Replace the active part file with the trimmed file
    await fs.rename(tempTrimmed, inputVideoPath);

    // Read new duration reliably
    const newDuration = getVideoDurationWithFfmpeg(
      inputVideoPath,
      expectedDuration || 0,
    );

    const webUrl = `/downloads/${activeJobFolder}/${partVideoFile}?t=${Date.now()}`;
    console.log(
      `✅ [TrimVideo] Trimmed Part ${partNum} successfully! New duration: ${newDuration.toFixed(2)}s`,
    );

    res.json({
      success: true,
      message: `Đã cắt video Part ${partNum} thành công (thời lượng mới: ${newDuration.toFixed(1)}s)`,
      part_number: partNum,
      video_url: webUrl,
      duration_sec: newDuration,
      video_path: inputVideoPath,
      has_backup: true,
    });
  } catch (err: any) {
    console.error(`❌ [API /trim-part-video] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Khôi phục Video Gốc của Part trước khi cắt ────────────────────────
app.post("/api/pipeline/restore-part-video", async (req: any, res: any) => {
  try {
    const {
      product_name = "scene",
      job_folder,
      scene_index = 0,
    } = req.body || {};

    const productSlug =
      product_name
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "scene";

    const activeJobFolder = job_folder || productSlug;
    const downloadsDir = path.resolve(
      __dirname,
      `../data/downloads/${activeJobFolder}`,
    );
    const partNum = scene_index + 1;

    // The version shown in the editor, not just any file of this part
    const partVideoPath = requestedPartFile(downloadsDir, partNum, req.body?.video_url);
    const partVideoFile = partVideoPath && path.basename(partVideoPath);

    if (!partVideoFile) {
      return res.status(404).json({
        success: false,
        error: `Không tìm thấy video Part ${partNum}`,
      });
    }

    const inputVideoPath = path.join(downloadsDir, partVideoFile);
    let backupPath = path.join(downloadsDir, `${partVideoFile}.orig.bak`);
    if (!existsSync(backupPath)) {
      const legacyBackup = path.join(downloadsDir, `${partVideoFile}.orig.mp4`);
      if (existsSync(legacyBackup)) {
        backupPath = legacyBackup;
      }
    }

    if (!existsSync(backupPath)) {
      return res.status(400).json({
        success: false,
        error: `Không có bản video gốc nào được lưu cho Part ${partNum}`,
      });
    }

    // Restore from backup
    await fs.copyFile(backupPath, inputVideoPath);
    console.log(
      `🔄 [RestoreVideo] Restored original video for Part ${partNum}`,
    );

    const origDuration = getVideoDurationWithFfmpeg(inputVideoPath, 0);
    const webUrl = `/downloads/${activeJobFolder}/${partVideoFile}?t=${Date.now()}`;

    res.json({
      success: true,
      message: `Đã khôi phục video gốc cho Part ${partNum} thành công!`,
      part_number: partNum,
      video_url: webUrl,
      duration_sec: origDuration,
      video_path: inputVideoPath,
    });
  } catch (err: any) {
    console.error(`❌ [API /restore-part-video] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: AI sửa 1 Part: cắt / lọc bằng ffmpeg, hoặc giữ đoạn tốt và render lại đoạn lỗi ──
app.post("/api/pipeline/ai-fix-part-video", async (req: any, res: any) => {
  const { product_name = "scene", job_folder, scene_index = 0, video_url, instruction, current_prompt = "", current_dialogue = "", from_original, visual_style } = req.body || {};
  const partNum = Number(scene_index) + 1;
  const jobFolder = path.basename(String(job_folder || toProductJobSlug(product_name)));
  const jobDir = path.resolve(__dirname, `../data/downloads/${jobFolder}`);
  const file = requestedPartFile(jobDir, partNum, video_url);
  if (!String(instruction || "").trim()) return res.status(400).json({ success: false, error: "Chưa nhập nội dung cần sửa" });
  if (!file) return res.status(404).json({ success: false, error: `Không tìm thấy video Part ${partNum} trên máy này` });

  if (req.setTimeout) req.setTimeout(30 * 60 * 1000);
  if (res.setTimeout) res.setTimeout(30 * 60 * 1000);
  const keepAlive = startJsonKeepAlive(res);
  try {
    const { runVideoFixerAgent } = await import("./videoFixerAgent.js");
    const { resolveStoryCast } = await import("./castDetect.js");
    const story = await loadStoryScript(req.body, partNum - 1, current_prompt, current_dialogue);
    const result = await runVideoFixerAgent({
      jobDir,
      partNum,
      file,
      instruction: String(instruction).trim(),
      prompt: current_prompt,
      dialogue: current_dialogue,
      fromOriginal: Boolean(from_original),
      visualStyle: visual_style,
      cast: await resolveStoryCast(story, path.join(jobDir, "scenes")),
    });
    keepAlive.send({ success: true, part_number: partNum, ...result, video_url: `/downloads/${jobFolder}/${result.filename}?t=${Date.now()}` });
  } catch (err: any) {
    console.error(`❌ [API /ai-fix-part-video] Error: ${err.message}`);
    keepAlive.send({ success: false, error: err.message });
  }
});

// ── REST: Ghép toàn bộ các Part Video thành Video Hoàn Chỉnh ────────────────
app.post("/api/pipeline/merge-job-videos", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(300000);
  if (res.setTimeout) res.setTimeout(300000);
  try {
    const {
      product_id,
      product_name = "product",
      job_folder,
      upload_s3 = true,
      publish_tiktok = false,
      episodes,
    } = req.body || {};

    const productSlug =
      product_name
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "product";

    const activeJobFolder = job_folder || productSlug;

    // Load product if product_id is provided
    let product: any = null;
    if (product_id) {
      const products = await loadProducts();
      product = products.find((p) => p.id === product_id);
    }
    if (!product) {
      product = {
        id: product_id || `prod_${Date.now()}`,
        name: product_name,
        category: "tech",
        affiliate_url: "",
        hashtags: [],
        enabled: true,
      };
    }

    console.log(
      `\n🎬 [API /merge-job-videos] Ghép các file Part Video cho "${product_name}" (folder: ${activeJobFolder})...`,
    );
    const { mergeJobVideoSegments } = await import("./scheduler.js");

    const result = await mergeJobVideoSegments(
      productSlug,
      activeJobFolder,
      product,
      upload_s3,
      publish_tiktok,
      Array.isArray(episodes) ? episodes : undefined,
    );

    res.json(result);
  } catch (err: any) {
    console.error(`❌ [API /merge-job-videos] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Lồng tiếng VieNeu (DuDu_NamChinh & Mai Bé Phương) cho Video ───────
app.post("/api/pipeline/dub-video", async (req: any, res: any) => {
  if (req.setTimeout) req.setTimeout(300000);
  if (res.setTimeout) res.setTimeout(300000);
  try {
    const {
      product_id,
      product_name = "product",
      job_folder,
      prompts_obj,
      dudu_voice = "DuDu_NamChinh",
      bubu_voice = "Mai Bé Phương",
      script_text,
      upload_s3 = false,
      bgm_volume = 0.7,
      voice_temperature = 0.35,
      speaker_voices = {},
    } = req.body || {};

    const productSlug =
      product_name
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "product";

    const activeJobFolder = job_folder || productSlug;

    const products = await loadProducts();
    let product: any = null;
    if (product_id) {
      product = products.find((p) => p.id === product_id);
    }
    if (!product && product_name) {
      const nameLower = product_name.trim().toLowerCase();
      product =
        products.find(
          (p) => p.name && p.name.trim().toLowerCase() === nameLower,
        ) ||
        products.find(
          (p) =>
            p.name &&
            (p.name.toLowerCase().includes(productSlug) ||
              productSlug.includes(p.name.toLowerCase())),
        );
    }

    console.log(
      `\n🎙️ [API /dub-video] Lồng tiếng video cho "${product_name}" (folder: ${activeJobFolder})...`,
    );
    const { dubVideoWithVieneu } = await import("./videoDubbingService.js");

    const result = await dubVideoWithVieneu({
      productSlug,
      jobFolder: activeJobFolder,
      product,
      promptsObj: prompts_obj || product?.prompts_obj || product?.promptsObj,
      duduVoice: dudu_voice,
      bubuVoice: bubu_voice,
      scriptText: script_text,
      uploadToS3: upload_s3,
      bgmVolume: bgm_volume,
      voiceTemperature: voice_temperature,
      speakerVoices: speaker_voices,
    });

    // Register every successful dubbed render as its own Kho Video item.
    // Optionally upload the rendered file and thumbnail when the UI's S3
    // checkbox is enabled.
    const voicedPath = result.voicedVideoPath;
    const voicedFilename = result.voicedFilename;
    const voicedStat = statSync(voicedPath);
    const voicedDir = path.dirname(voicedPath);
    const thumbFilename = `${path.basename(voicedFilename, path.extname(voicedFilename))}_thumb.jpg`;
    const thumbPath = path.join(voicedDir, thumbFilename);
    const localVideoUrl = `/downloads/${activeJobFolder}/${voicedFilename}`;
    const localThumbUrl = `/downloads/${activeJobFolder}/${thumbFilename}`;
    const hasThumbnail = extractVideoThumbnailSync(voicedPath, thumbPath);

    let finalVideoUrl = localVideoUrl;
    let finalThumbUrl = hasThumbnail
      ? localThumbUrl
      : product?.thumbnail_url || "";
    let voicedS3Key = "";

    if (upload_s3 && S3_BUCKET && process.env.AWS_ACCESS_KEY_ID) {
      try {
        const prefix = S3_PREFIX.replace(/\/$/, "");
        voicedS3Key = `${prefix}/${voicedFilename}`;
        await new Upload({
          client: s3Client,
          params: {
            Bucket: S3_BUCKET,
            Key: voicedS3Key,
            Body: await fs.readFile(voicedPath),
            ContentType: "video/mp4",
          },
        }).done();
        finalVideoUrl = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${voicedS3Key}`;

        if (hasThumbnail) {
          const thumbKey = `${prefix}/${thumbFilename}`;
          await new Upload({
            client: s3Client,
            params: {
              Bucket: S3_BUCKET,
              Key: thumbKey,
              Body: await fs.readFile(thumbPath),
              ContentType: "image/jpeg",
            },
          }).done();
          finalThumbUrl = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-southeast-1"}.amazonaws.com/${thumbKey}`;
        }
        console.log(
          `☁️ [VideoDubbing] Uploaded dubbed video to S3: ${finalVideoUrl}`,
        );
      } catch (uploadErr: any) {
        voicedS3Key = "";
        finalVideoUrl = localVideoUrl;
        console.warn(
          `⚠️ [VideoDubbing] S3 upload failed, keeping local Kho Video entry: ${uploadErr.message}`,
        );
      }
    }

    const nowIso = new Date().toISOString();
    const metadataEntry: VideoMetadata = {
      id: `vid_dubbed_${Date.now()}_${randomUUID().split("-")[0]}`,
      product_name: product?.name || product_name,
      title: `${product?.name || product_name} (Lồng tiếng)`,
      description: `Bản lồng tiếng ${result.totalLines} câu, tự động đồng bộ theo timeline nhân vật.`,
      prompt:
        product?.promptsObj || product?.prompts_obj
          ? JSON.stringify(product?.promptsObj || product?.prompts_obj)
          : "",
      tags: [
        ...new Set([
          ...(product?.hashtags || product?.tags || []),
          "#longtieng",
          "#voicesync",
        ]),
      ],
      source_url: finalVideoUrl,
      s3_url: finalVideoUrl,
      s3_bucket: voicedS3Key ? S3_BUCKET : "",
      s3_key: voicedS3Key,
      local_path: voicedPath,
      stream_url: finalVideoUrl,
      size_bytes: voicedStat.size,
      thumbnail_url: finalThumbUrl,
      images: finalThumbUrl ? [finalThumbUrl] : [],
      created_at: nowIso,
      updated_at: nowIso,
    };

    const metadata = await loadMetadata();
    const existingIndex = metadata.findIndex(
      (item) =>
        item.local_path &&
        path.resolve(item.local_path) === path.resolve(voicedPath),
    );
    if (existingIndex >= 0) metadata[existingIndex] = metadataEntry;
    else metadata.unshift(metadataEntry);
    await saveMetadata(metadata);
    console.log(`🎞️ [VideoDubbing] Added to Kho Video: ${metadataEntry.title}`);

    res.json({
      ...result,
      streamUrl: finalVideoUrl,
      s3Url: voicedS3Key ? finalVideoUrl : "",
      metadata: metadataEntry,
    });
  } catch (err: any) {
    console.error(`❌ [API /dub-video] Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Kiểm tra trạng thái các file Part Ảnh & Video trong job folder ──────
// ── Helper: Slug & active_versions.json for Part Video Version Management ─────
function toProductJobSlug(name: string): string {
  return (
    String(name || "scene")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-_]/g, "")
      .replace(/[\s_]+/g, "-") || "scene"
  );
}

async function readActiveVersionsMap(jobDir: string): Promise<Record<string, string>> {
  const f = path.join(jobDir, "active_versions.json");
  if (!existsSync(f)) return {};
  try {
    return JSON.parse(await fs.readFile(f, "utf-8")) || {};
  } catch {
    return {};
  }
}

async function writeActiveVersionsMap(jobDir: string, map: Record<string, string>): Promise<void> {
  if (!existsSync(jobDir)) await fs.mkdir(jobDir, { recursive: true });
  await fs.writeFile(path.join(jobDir, "active_versions.json"), JSON.stringify(map, null, 2), "utf-8");
}

// ── REST: List all rendered video versions for a single Part ─────────────────
app.get("/api/pipeline/part-versions", async (req: any, res: any) => {
  try {
    const job_folder = req.query.job_folder as string;
    const product_name = (req.query.product_name as string) || "scene";
    const scene_index = parseInt(String(req.query.scene_index ?? "0"), 10) || 0;
    const partNum = scene_index + 1;

    const activeJobFolder = job_folder || toProductJobSlug(product_name);
    const downloadsDir = path.resolve(__dirname, `../data/downloads/${activeJobFolder}`);
    const scenesDir = path.join(downloadsDir, "scenes");

    const imgPath = path.join(scenesDir, `scene_${partNum}.png`);
    const image_url = existsSync(imgPath)
      ? `/downloads/${activeJobFolder}/scenes/scene_${partNum}.png`
      : null;

    const activeMap = await readActiveVersionsMap(downloadsDir);
    const pinnedActive = activeMap[String(partNum)] || activeMap[`part${partNum}`] || null;

    const versions: any[] = [];
    if (existsSync(downloadsDir)) {
      const files = await fs.readdir(downloadsDir);
      const partRegex = new RegExp(`_part${partNum}_`, "i");
      for (const f of files) {
        if (
          !f.endsWith(".mp4") ||
          f.includes("_merged") ||
          f.includes("_voiced") ||
          f.includes(".orig") ||
          f.includes(".bak")
        ) {
          continue;
        }
        if (!partRegex.test(f)) continue;
        const fullP = path.join(downloadsDir, f);
        try {
          const st = statSync(fullP);
          const dur = getVideoDurationWithFfmpeg(fullP, 0);
          const origBackup = `${fullP}.orig.mp4`;
          versions.push({
            filename: f,
            url: `/downloads/${activeJobFolder}/${f}`,
            duration_sec: dur,
            mtimeMs: st.mtimeMs,
            size_bytes: st.size,
            size_mb: (st.size / (1024 * 1024)).toFixed(2),
            created_at: new Date(st.mtimeMs).toISOString(),
            is_active: false,
            is_trimmed: existsSync(origBackup),
          });
        } catch {}
      }
    }

    // Sort newest first
    versions.sort((a, b) => b.mtimeMs - a.mtimeMs);
    if (versions.length > 0) {
      const matched = pinnedActive ? versions.find((v) => v.filename === pinnedActive) : null;
      if (matched) matched.is_active = true;
      else versions[0].is_active = true;
    }

    res.json({
      success: true,
      job_folder: activeJobFolder,
      part_number: partNum,
      image_url,
      versions,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Pin a specific rendered version as active for a Part ───────────────
app.post("/api/pipeline/set-active-part-version", async (req: any, res: any) => {
  try {
    const { job_folder, product_name = "scene", scene_index = 0, filename } = req.body || {};
    if (!filename) {
      return res.status(400).json({ success: false, error: "Thiếu filename" });
    }
    const safeName = path.basename(String(filename));
    const partNum = Number(scene_index) + 1;
    const activeJobFolder = job_folder || toProductJobSlug(product_name);
    const downloadsDir = path.resolve(__dirname, `../data/downloads/${activeJobFolder}`);
    const targetPath = path.join(downloadsDir, safeName);

    if (!existsSync(targetPath)) {
      return res.status(404).json({ success: false, error: `Không tìm thấy file ${safeName}` });
    }

    pinVersion(downloadsDir, partNum, safeName);

    res.json({
      success: true,
      filename: safeName,
      url: `/downloads/${activeJobFolder}/${safeName}`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Delete a specific rendered version of a Part ───────────────────────
app.post("/api/pipeline/delete-part-version", async (req: any, res: any) => {
  try {
    const { job_folder, product_name = "scene", scene_index = 0, filename } = req.body || {};
    if (!filename) {
      return res.status(400).json({ success: false, error: "Thiếu filename" });
    }
    const safeName = path.basename(String(filename));
    const partNum = Number(scene_index) + 1;
    const activeJobFolder = job_folder || toProductJobSlug(product_name);
    const downloadsDir = path.resolve(__dirname, `../data/downloads/${activeJobFolder}`);
    const targetPath = path.join(downloadsDir, safeName);
    const hadLocal = existsSync(targetPath);

    if (hadLocal) {
      await fs.unlink(targetPath);
    }
    // Also remove from S3 job-media, remote _manifest.json & local job_media.json so deleted video never reappears
    await deleteRemoteJobFile(activeJobFolder, safeName);

    // Clean up any orig backup & extracted frame sidecars for this version
    const baseNoExt = safeName.replace(/\.mp4$/i, "");
    try {
      if (existsSync(downloadsDir)) {
        const files = await fs.readdir(downloadsDir);
        for (const f of files) {
          if (f === `${safeName}.orig.mp4` || f.startsWith(`${baseNoExt}_frame`)) {
            await fs.unlink(path.join(downloadsDir, f)).catch(() => {});
          }
        }
      }
    } catch {}

    const activeMap = await readActiveVersionsMap(downloadsDir);
    let activeChanged = false;
    if (activeMap[String(partNum)] === safeName) {
      delete activeMap[String(partNum)];
      activeChanged = true;
    }
    if (activeMap[`part${partNum}`] === safeName) {
      delete activeMap[`part${partNum}`];
      activeChanged = true;
    }
    if (activeChanged) {
      await writeActiveVersionsMap(downloadsDir, activeMap);
    }

    res.json({ success: true, deleted: safeName, deletedLocal: hadLocal, deletedRemote: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/pipeline/job-parts-status", async (req: any, res: any) => {
  try {
    const job_folder = req.query.job_folder as string;
    const product_name = (req.query.product_name as string) || "scene";

    const productSlug =
      product_name
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-_]/g, "")
        .replace(/[\s_]+/g, "-") || "scene";

    const activeJobFolder = job_folder || productSlug;
    const downloadsDir = path.resolve(
      __dirname,
      `../data/downloads/${activeJobFolder}`,
    );
    const scenesDir = path.join(downloadsDir, "scenes");

    // Determine total part count dynamically
    const explicitCount = parseInt(req.query.scene_count as string) || 0;
    let maxPart = explicitCount;

    if (!explicitCount) {
      // Check product promptsObj in products.json (source of truth for active script)
      try {
        const products = await loadProducts();
        const matchedProd = products.find(
          (p: any) =>
            (p.id &&
              (p.id === req.query.product_id || p.id === product_name)) ||
            (p.name &&
              (p.name === product_name ||
                p.name.trim().toLowerCase() ===
                  product_name.trim().toLowerCase())),
        );
        if (matchedProd?.promptsObj) {
          for (const k of Object.keys(matchedProd.promptsObj)) {
            const m = k.match(/^prompt(\d+)$/i);
            if (m) {
              const num = parseInt(m[1], 10);
              if (num > maxPart) maxPart = num;
            }
          }
        }
      } catch {}

      // Fallback: check existing files on disk only if no explicit count and no promptsObj
      if (maxPart === 0) {
        if (existsSync(scenesDir)) {
          try {
            const sceneFiles = await fs.readdir(scenesDir);
            for (const f of sceneFiles) {
              const m = f.match(/^scene_(\d+)\.(png|jpg|jpeg|webp)$/i);
              if (m) {
                const num = parseInt(m[1], 10);
                if (num > maxPart) maxPart = num;
              }
            }
          } catch {}
        }
        if (existsSync(downloadsDir)) {
          try {
            const dlFiles = await fs.readdir(downloadsDir);
            for (const f of dlFiles) {
              const m = f.match(/_part(\d+)_/i);
              if (m) {
                const num = parseInt(m[1], 10);
                if (num > maxPart) maxPart = num;
              }
            }
          } catch {}
        }
      }
    }

    const totalParts = maxPart > 0 ? maxPart : 8;
    // Local files of this job + the copy other machines pushed to S3 (mediaSyncService).
    // Same file on both sides → S3 URL (works on every machine); otherwise the newer copy wins.
    type Cand = { name: string; mtimeMs: number; url: string; path: string | null };
    const remoteFiles = await getRemoteJobFiles(activeJobFolder);
    const remoteByRel = new Map(remoteFiles.map((f) => [f.rel, f]));
    const cand = new Map<string, Cand>(); // key = rel path ("x.mp4" or "scenes/scene_1.png")
    const addLocal = (rel: string) => {
      const abs = path.join(downloadsDir, rel);
      const st = statSync(abs);
      const r = remoteByRel.get(rel);
      const synced = !!r && r.size === st.size;
      if (r && !synced && r.mtimeMs > st.mtimeMs) return; // remote is newer — keep the remote entry
      cand.set(rel, {
        name: path.basename(rel),
        mtimeMs: synced ? Math.max(st.mtimeMs, r!.mtimeMs) : st.mtimeMs,
        url: synced ? r!.url : `/downloads/${activeJobFolder}/${rel}`,
        path: abs,
      });
    };
    for (const r of remoteFiles) cand.set(r.rel, { name: path.basename(r.rel), mtimeMs: r.mtimeMs, url: r.url, path: null });
    if (existsSync(downloadsDir)) {
      for (const f of await fs.readdir(downloadsDir)) {
        if (f.endsWith(".mp4")) try { addLocal(f); } catch {}
      }
    }
    if (existsSync(scenesDir)) {
      for (const f of await fs.readdir(scenesDir)) {
        if (/^scene_\d+\./i.test(f)) try { addLocal(`scenes/${f}`); } catch {}
      }
    }
    // Background download of what this machine lacks: merge/trim/dub need local files.
    if (remoteFiles.some((r) => !cand.get(r.rel)?.path)) hydrateJob(activeJobFolder, remoteFiles);
    const topMp4 = [...cand.entries()].filter(([rel]) => !rel.includes("/") && rel.endsWith(".mp4")).map(([, c]) => c);

    let activeMap = await readActiveVersionsMap(downloadsDir);
    if (!Object.keys(activeMap).length && remoteFiles.length) activeMap = await readRemoteActiveVersions(activeJobFolder);
    const parts: any[] = [];
    for (let i = 1; i <= totalParts; i++) {
      const img = cand.get(`scenes/scene_${i}.png`);

      let videoFile: string | null = null;
      let videoPath: string | null = null;
      let videoUrl: string | null = null;
      let videoMtime = 0;
      let voicedVideoFile: string | null = null;
      let voicedVideoPath: string | null = null;
      let voicedVideoUrl: string | null = null;
      let voicedVideoMtime = 0;

      const pinnedFile = activeMap[String(i)] || activeMap[`part${i}`] || null;
      const pinned = pinnedFile ? cand.get(pinnedFile) : undefined;
      if (pinned) {
        videoFile = pinnedFile;
        videoPath = pinned.path;
        videoUrl = pinned.url;
        videoMtime = Number.MAX_SAFE_INTEGER;
      }

      const partRe = new RegExp(`_part${i}_`, "i");
      for (const c of topMp4) {
        const f = c.name;
        if (f.includes("_merged") || f.includes(".orig") || f.includes(".bak") || !partRe.test(f)) continue;
        if (f.includes("_voiced")) {
          if (c.mtimeMs > voicedVideoMtime) {
            voicedVideoMtime = c.mtimeMs;
            voicedVideoFile = f;
            voicedVideoPath = c.path;
            voicedVideoUrl = c.url;
          }
        } else if (c.mtimeMs > videoMtime) {
          videoMtime = c.mtimeMs;
          videoFile = f;
          videoPath = c.path;
          videoUrl = c.url;
        }
      }

      parts.push({
        part_index: i - 1,
        part_number: i,
        image: {
          exists: !!img,
          url: img ? img.url : null,
          path: img?.path ?? null,
        },
        video: {
          exists: !!videoUrl,
          url: videoUrl,
          path: videoPath,
          filename: videoFile,
        },
        voiced_video: {
          exists: !!voicedVideoUrl,
          url: voicedVideoUrl,
          path: voicedVideoPath,
          filename: voicedVideoFile,
        },
      });
    }

    const mergedC = cand.get(`${productSlug}_merged.mp4`);
    const hasMerged = !!mergedC;
    const mergedPath = mergedC?.path ?? null;
    const mergedUrl = mergedC ? mergedC.url : null;

    let voicedFile: string | null = null;
    let voicedPath: string | null = null;
    let voicedUrl: string | null = null;
    let latestVoicedMtime = 0;
    for (const c of topMp4) {
      const f = c.name;
      if (f.includes(".orig") || f.includes(".bak")) continue;
      if (f.startsWith(productSlug) && (f.includes("_longtieng_") || f.includes("_voiced")) && c.mtimeMs > latestVoicedMtime) {
        latestVoicedMtime = c.mtimeMs;
        voicedFile = f;
        voicedPath = c.path;
        voicedUrl = c.url;
      }
    }

    res.json({
      success: true,
      job_folder: activeJobFolder,
      parts,
      merged_video: {
        exists: hasMerged,
        url: mergedUrl,
        path: hasMerged ? mergedPath : null,
      },
      voiced_video: {
        exists: !!voicedUrl,
        url: voicedUrl,
        path: voicedPath,
        filename: voicedFile,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/pipeline/run", async (req: any, res: any) => {
  try {
    const {
      product_id,
      product_name,
      category = "tech",
      dry_run = false,
      upload_s3 = true,
      publish_tiktok = true,
      prompts_obj,
      custom_prompts,
      use_ai_consensus = true,
      user_feedback,
      scene_image_paths,
      auto_generate_scene_images = true,
    } = req.body;

    const customPromptsObj = prompts_obj || custom_prompts;

    let product;
    if (product_id) {
      product = dbFindProduct(product_id);
      if (!product)
        return res
          .status(404)
          .json({ success: false, error: `Product not found: ${product_id}` });

      // Save prompt immediately to SQLite if custom prompt was supplied
      if (customPromptsObj) {
        dbUpdateProduct(product_id, { promptsObj: customPromptsObj });
        product.promptsObj = customPromptsObj;
        console.log(
          `💾 [API] Saved custom prompt into SQLite for product ID: ${product_id}`,
        );
      }
    } else if (product_name) {
      product = {
        id: `adhoc_${randomUUID().split("-")[0]}`,
        name: product_name,
        category,
        affiliate_url: "",
        hashtags: [
          `#${product_name.toLowerCase().replace(/\s+/g, "")}`,
          "#affiliate",
        ],
        promptsObj: customPromptsObj,
        enabled: true,
      };
    } else {
      return res.status(400).json({
        success: false,
        error: "product_id hoặc product_name là bắt buộc",
      });
    }

    // Chạy pipeline không đồng bộ (trả về 202 Accepted ngay)
    const runId = randomUUID();
    res.status(202).json({
      success: true,
      message: "Pipeline đã được kích hoạt",
      run_id: runId,
      product: product.name,
      dry_run,
    });

    // Chạy pipeline trong background
    runPipelineForProduct(product, {
      dryRun: dry_run,
      uploadToS3: upload_s3,
      publishTikTok: publish_tiktok,
      customPromptsObj,
      useAiConsensus: Boolean(use_ai_consensus),
      userFeedback: user_feedback ? String(user_feedback).trim() : undefined,
      sceneImagePaths: Array.isArray(scene_image_paths)
        ? scene_image_paths
        : undefined,
      autoGenerateSceneImages: Boolean(auto_generate_scene_images),
      sceneCount: req.body.scene_count
        ? parseInt(req.body.scene_count, 10)
        : undefined,
    }).then((result) => {
      console.log(
        `\n📊 [API /pipeline/run] Kết quả run_id=${runId}:`,
        JSON.stringify(result, null, 2),
      );
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Chạy pipeline cho tất cả sản phẩm ─────────────────────────────────
app.post("/api/pipeline/run-all", async (req: any, res: any) => {
  const status = getPipelineStatus();
  if (status.is_running) {
    return res
      .status(409)
      .json({ success: false, error: "Pipeline đang chạy, thử lại sau" });
  }
  const { dry_run = false } = req.body || {};
  res.status(202).json({
    success: true,
    message: "Đã kích hoạt pipeline cho tất cả sản phẩm",
    dry_run,
  });
  runAllProducts({ dryRun: dry_run }).then((results) => {
    console.log(
      `\n📊 [API /pipeline/run-all] Tổng kết: ${results.length} sản phẩm`,
    );
  });
});

// ── REST: Xem trạng thái pipeline ────────────────────────────────────────────
app.get("/api/pipeline/status", (_req: any, res: any) => {
  res.json({ success: true, ...getPipelineStatus() });
});

app.get("/api/pipeline/ai-models", (_req: any, res: any) => {
  res.json({ success: true, ...getActiveAiInfo() });
});

// ── REST: Dừng / Hủy Pipeline (Stop / Cancel Pipeline) ────────────────────────
app.post("/api/pipeline/stop", async (_req: any, res: any) => {
  try {
    const { stopPipeline } = await import("./scheduler.js");
    const result = stopPipeline();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/pipeline/cancel", async (_req: any, res: any) => {
  try {
    const { stopPipeline } = await import("./scheduler.js");
    const result = stopPipeline();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Test toàn bộ flow (1 lệnh curl / mở browser) ───────────────────────
// Usage:
//   GET /api/test                          → full flow với sản phẩm mặc định
//   GET /api/test?dry_run=true             → chỉ sinh prompt, không mở Chrome
//   GET /api/test?product=Sony+WH1000XM5  → test với sản phẩm khác
//   GET /api/test?category=beauty          → đổi category
// ── REST: Auto-launch ChromeAuto + open Gemini for login ─────────────────────
app.post("/api/chrome/start", async (_req: any, res: any) => {
  try {
    const chromeAutoDir = path.join(process.env.HOME || "~", "ChromeAuto");
    const debugPort = process.env.CHROME_DEBUG_PORT || "9222";

    // Check if already running
    const alreadyRunning = await fetch(
      `http://localhost:${debugPort}/json/version`,
    )
      .then((r) => r.ok)
      .catch(() => false);
    if (alreadyRunning) {
      // If user explicitly pressed Start Chrome, move window on-screen so they can see and log in
      try {
        const pup = (await import("puppeteer")).default;
        const browser = await pup.connect({
          browserURL: `http://localhost:${debugPort}`,
          defaultViewport: null,
        });
        const [page] = await browser.pages();
        if (page) {
          const session = await page.createCDPSession();
          const { windowId } = await session.send("Browser.getWindowForTarget");
          if (windowId) {
            await session.send("Browser.setWindowBounds", {
              windowId,
              bounds: {
                windowState: "normal",
                left: 100,
                top: 100,
                width: 1280,
                height: 900,
              },
            });
          }
          await session.detach();
        }
        browser.disconnect();
      } catch {}
      return res.json({
        success: true,
        status: "already_running",
        message: "Chrome moved to screen for you to log in!",
      });
    }

    // Setup ChromeAuto dir if not exists
    if (!existsSync(chromeAutoDir)) {
      mkdirSync(chromeAutoDir, { recursive: true });
      console.log(`📁 [Chrome] Created ChromeAuto directory: ${chromeAutoDir}`);
    }

    // Remove lock files
    for (const lock of [
      "Default/SingletonLock",
      "Default/SingletonCookie",
      "SingletonLock",
    ]) {
      const p = path.join(chromeAutoDir, lock);
      if (existsSync(p)) rmSync(p, { force: true });
    }

    // Launch Chrome (on-screen by default when explicitly requested via /start)
    const chromePath =
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
    const { spawn } = await import("child_process");
    const isHidden = _req.body?.mode === "hidden";
    const windowPos = isHidden
      ? "--window-position=10,40"
      : "--window-position=100,100";
    const windowSize = isHidden
      ? "--window-size=680,540"
      : "--window-size=1280,900";
    const proc = spawn(
      chromePath,
      [
        `--remote-debugging-port=${debugPort}`,
        `--user-data-dir=${chromeAutoDir}`,
        windowPos,
        windowSize,
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-background-mode",
        "--disable-blink-features=AutomationControlled",
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-features=CalculatePageVisibilityState",
      ],
      { detached: true, stdio: "ignore" },
    );
    proc.unref();

    // Wait up to 6s for Chrome to be ready
    let ready = false;
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 500));
      ready = await fetch(`http://localhost:${debugPort}/json/version`)
        .then((r) => r.ok)
        .catch(() => false);
      if (ready) break;
    }

    if (!ready) {
      return res.status(500).json({
        success: false,
        error:
          "Chrome started but debug port not ready. Check if ChromeAuto needs login first.",
      });
    }

    // Open Gemini tab for user to login
    const { default: pup } = await import("puppeteer").catch(() => ({
      default: null,
    }));
    if (pup) {
      const browser = await pup.connect({
        browserURL: `http://localhost:${debugPort}`,
        defaultViewport: null,
      });
      const page = await browser.newPage();
      await page.goto("https://gemini.google.com/", {
        waitUntil: "domcontentloaded",
      });
      browser.disconnect();
    }

    res.json({
      success: true,
      status: "launched",
      message: `Chrome launched! Please log in to Gemini in the Chrome window, then click Generate.`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Hide Chrome window offscreen (background mode) ───────────────────────
app.post("/api/chrome/hide", async (_req: any, res: any) => {
  try {
    const debugPort = process.env.CHROME_DEBUG_PORT || "9222";
    const pup = (await import("puppeteer")).default;
    const browser = await pup.connect({
      browserURL: `http://127.0.0.1:${debugPort}`,
      defaultViewport: null,
    });
    const pages = await browser.pages();
    if (pages.length > 0) {
      const session = await pages[0].createCDPSession();
      const { windowId } = await session.send("Browser.getWindowForTarget");
      if (windowId) {
        await session.send("Browser.setWindowBounds", {
          windowId,
          // Same off-screen spot (past the right edge) that Veo/Gemini jobs use.
          bounds: { windowState: "normal", ...getRightSideBounds() },
        });
      }
      await session.detach();
    }
    browser.disconnect();

    // Restore focus to user app on macOS
    try {
      const { execSync, execFile } = await import("child_process");
      const activeApp = execSync(
        `osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true'`,
        { encoding: "utf8", timeout: 1000 },
      ).trim();
      if (activeApp && activeApp !== "Google Chrome") {
        execFile(
          "osascript",
          [
            "-e",
            `tell application "System Events" to set frontmost of (first process whose name is "${activeApp}") to true`,
          ],
          () => {},
        );
      }
    } catch {}

    res.json({
      success: true,
      message: "Chrome moved offscreen (hidden in background)",
    });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// ── REST: Show Chrome window on-screen (interactive login mode) ────────────────
app.post("/api/chrome/show", async (_req: any, res: any) => {
  try {
    const debugPort = process.env.CHROME_DEBUG_PORT || "9222";
    const pup = (await import("puppeteer")).default;
    const browser = await pup.connect({
      browserURL: `http://127.0.0.1:${debugPort}`,
      defaultViewport: null,
    });
    const pages = await browser.pages();
    if (pages.length > 0) {
      const session = await pages[0].createCDPSession();
      const { windowId } = await session.send("Browser.getWindowForTarget");
      if (windowId) {
        await session.send("Browser.setWindowBounds", {
          windowId,
          bounds: {
            windowState: "normal",
            left: 100,
            top: 100,
            width: 1280,
            height: 900,
          },
        });
        await pages[0].bringToFront().catch(() => {});
      }
      await session.detach();
    }
    browser.disconnect();
    res.json({
      success: true,
      message: "Chrome moved to main screen (visible)",
    });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// ── REST: Check Chrome + Gemini login status ──────────────────────────────────
app.get("/api/chrome/status", async (_req: any, res: any) => {
  const debugPort = process.env.CHROME_DEBUG_PORT || "9222";

  // Only check if debug port responds — NO opening Chrome tabs
  let running = false;
  let browserInfo = "";
  try {
    const res2 = await fetch(`http://localhost:${debugPort}/json/version`, {
      signal: AbortSignal.timeout(2000),
    });
    if (res2.ok) {
      const info = (await res2.json()) as any;
      running = true;
      browserInfo = info.Browser || "";
    }
  } catch {
    /* not running */
  }

  // Infer logged-in status: ChromeAuto dir exists + Chrome is running = likely logged in
  const chromeAutoDir = path.join(
    process.env.HOME || "",
    "ChromeAuto",
    "Default",
  );
  const hasProfile = existsSync(chromeAutoDir);
  const geminiLoggedIn = running && hasProfile;

  res.json({
    success: true,
    chrome_running: running,
    gemini_logged_in: geminiLoggedIn,
    browser: browserInfo,
  });
});

// ── REST: Click Download button on current Gemini video ──────────────────────
app.post("/api/chrome/download", async (_req: any, res: any) => {
  const debugPort = process.env.CHROME_DEBUG_PORT || "9222";
  try {
    const { default: pup } = await import("puppeteer");
    const browser = await pup.connect({
      browserURL: `http://localhost:${debugPort}`,
      defaultViewport: null,
    });

    // Find the active tab showing Gemini
    const pages = await browser.pages();
    const geminiPage =
      pages.find((p: any) => p.url().includes("gemini.google.com")) ||
      pages[pages.length - 1];

    // Setup CDP download to save to data/downloads/
    const client = await geminiPage.createCDPSession();
    const downloadDir = path.join(process.cwd(), "data/downloads");
    mkdirSync(downloadDir, { recursive: true });
    await client.send("Browser.setDownloadBehavior", {
      behavior: "allow",
      downloadPath: toHostPath(downloadDir),
    });

    // Take screenshot for debug
    const ssPath = path.join(process.cwd(), "data/debug/before_download.png");
    await geminiPage.screenshot({ path: ssPath }).catch(() => {});

    // Click the download button in Gemini video player
    // Button selectors based on Gemini's video player UI
    const downloadSelectors = [
      'button[aria-label*="Download" i]',
      'button[aria-label*="download" i]',
      '[data-mat-icon-name="download"]',
      'button mat-icon[data-mat-icon-name="download"]',
      '.mat-mdc-icon-button[aria-label*="download" i]',
      "a[download]",
    ];

    let clicked = false;
    for (const sel of downloadSelectors) {
      try {
        await geminiPage.waitForSelector(sel, { timeout: 3000 });
        await geminiPage.click(sel);
        clicked = true;
        console.log(`⬇️  [Download] Clicked: ${sel}`);
        break;
      } catch {
        /* try next */
      }
    }

    if (!clicked) {
      // Try evaluating in page to find download button
      clicked = await geminiPage.evaluate(() => {
        const btn = Array.from(document.querySelectorAll("button, a")).find(
          (el) => {
            const aria = el.getAttribute("aria-label")?.toLowerCase() || "";
            const title = el.getAttribute("title")?.toLowerCase() || "";
            return aria.includes("download") || title.includes("download");
          },
        );
        if (btn) {
          (btn as HTMLElement).click();
          return true;
        }
        return false;
      });
    }

    await new Promise((r) => setTimeout(r, 3000));
    browser.disconnect();

    // Check if file appeared in downloads
    const files = readdirSync(downloadDir).filter(
      (f: string) => f.endsWith(".mp4") || f.endsWith(".webm"),
    );

    res.json({
      success: clicked,
      clicked,
      files_in_downloads: files,
      screenshot: ssPath,
      message: clicked
        ? `Download clicked! Files: ${files.join(", ") || "pending..."}`
        : "Download button not found",
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: Publish video to TikTok ────────────────────────────────────────────
app.post("/api/videos/:id/publish", async (req: any, res: any) => {
  try {
    const list = await loadMetadata();
    const video = list.find((v) => v.id === req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, error: "Video not found" });
    }

    console.log(`📱 [TikTok] Publishing video: "${video.title}"...`);
    const { tiktokVideoId, status } = await publishToTikTok({
      s3Url: video.s3_url,
      s3Key: video.s3_key,
      title: video.title,
      tags: video.tags || [],
    });

    // Update metadata record
    const idx = list.findIndex((v) => v.id === req.params.id);
    if (idx !== -1) {
      list[idx].tiktok_video_id = tiktokVideoId;
      list[idx].tiktok_status = status;
      list[idx].updated_at = new Date().toISOString();
      await saveMetadata(list);
      console.log(
        `📝 [TikTok] Updated metadata ${req.params.id} with TikTok ID: ${tiktokVideoId}`,
      );
    }

    res.json({
      success: true,
      tiktok_video_id: tiktokVideoId,
      status,
      mode: IS_MOCK_TIKTOK ? "mock" : "real",
      message: IS_MOCK_TIKTOK
        ? "Video published successfully in MOCK mode!"
        : "Video published successfully to TikTok!",
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: TikTok Studio – Check Chrome login status ──────────────────────────
app.get("/api/tiktok/status", async (_req: any, res: any) => {
  // Logged in = the ChromeAuto session really holds a TikTok session cookie (an existing profile folder proves nothing).
  const debugPort = Number(process.env.CHROME_DEBUG_PORT || 9222);
  try {
    const { checkTikTokConnection } = await import("./tiktokUploader.js");
    const st = await checkTikTokConnection(debugPort, false);
    const info = st.connected
      ? await fetch(`http://127.0.0.1:${debugPort}/json/version`, {
          signal: AbortSignal.timeout(2000),
        })
          .then((r) => r.json() as Promise<any>)
          .catch(() => ({}))
      : {};
    res.json({
      success: true,
      connected: st.connected,
      loggedIn: st.loggedIn,
      username: st.username,
      browser: (info as any).Browser || "",
      message: st.message,
    });
  } catch (err: any) {
    res.json({
      success: false,
      connected: false,
      loggedIn: false,
      message: err.message,
    });
  }
});

// ── REST: TikTok Studio – Launch Chrome to TikTok Studio ─────────────────────
app.post("/api/tiktok/launch-chrome", async (_req: any, res: any) => {
  try {
    // os.homedir(): Windows has no HOME variable
    const chromeAutoDir = path.join(require("os").homedir(), "ChromeAuto");
    const debugPort = process.env.CHROME_DEBUG_PORT || "9222";

    // Check if Chrome already running
    const alreadyRunning = await fetch(
      `http://127.0.0.1:${debugPort}/json/version`,
    )
      .then((r) => r.ok)
      .catch(() => false);

    if (alreadyRunning) {
      // Connect and open TikTok Studio tab
      try {
        const pup = (await import("puppeteer")).default;
        const browser = await pup.connect({
          browserURL: `http://localhost:${debugPort}`,
          defaultViewport: null,
        });
        const pages = await browser.pages();
        const existing = pages.find(
          (p) =>
            p.url().includes("tiktok.com") ||
            p.url().includes("studio.tiktok.com"),
        );
        if (existing) {
          await existing.bringToFront();
        } else {
          const page = await browser.newPage();
          await page.goto("https://www.tiktok.com/creator-center/upload", {
            waitUntil: "domcontentloaded",
            timeout: 15000,
          });
        }
        await browser.disconnect();
      } catch {
        /* ignore disconnect errors */
      }
      return res.json({
        success: true,
        message: "Chrome đang chạy – đã mở tab TikTok Studio!",
      });
    }

    // Launch Chrome with TikTok Studio
    // Windows installs Chrome under Program Files, Program Files (x86) or the user's LocalAppData.
    const winCandidates = [
      process.env.PROGRAMFILES,
      process.env["PROGRAMFILES(X86)"],
      process.env.LOCALAPPDATA,
    ]
      .filter(Boolean)
      .map((root) =>
        path.join(
          root as string,
          "Google",
          "Chrome",
          "Application",
          "chrome.exe",
        ),
      );
    const chromePath = [
      process.env.CHROME_PATH,
      process.env.CHROME_EXECUTABLE_PATH,
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ...winCandidates,
      "/usr/bin/google-chrome",
    ].find((p) => p && existsSync(p)) as string | undefined;
    if (!chromePath) {
      return res
        .status(500)
        .json({
          success: false,
          error:
            "Không tìm thấy Chrome trên máy này (đặt CHROME_PATH trong .env).",
        });
    }

    const { spawn } = await import("child_process");
    spawn(
      chromePath,
      [
        `--remote-debugging-port=${debugPort}`,
        `--user-data-dir=${chromeAutoDir}`,
        "--no-first-run",
        "--no-default-browser-check",
        // Same ChromeAuto profile is shared with Gemini/Veo automation: without these flags Chrome stops
        // rendering pages whose window is behind other apps (Gemini image gen then hangs).
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-features=CalculatePageVisibilityState",
        "https://www.tiktok.com/creator-center/upload",
      ],
      { detached: true, stdio: "ignore" },
    ).unref();

    // report success only once the debugging port actually answers
    let up = false;
    for (let i = 0; i < 20 && !up; i++) {
      await new Promise((r) => setTimeout(r, 500));
      up = await fetch(`http://127.0.0.1:${debugPort}/json/version`)
        .then((r) => r.ok)
        .catch(() => false);
    }
    if (!up) {
      return res
        .status(500)
        .json({
          success: false,
          error:
            "Đã gọi Chrome nhưng cổng debug không mở. Hãy tắt hết cửa sổ Chrome dùng hồ sơ ChromeAuto rồi bấm lại.",
        });
    }

    res.json({
      success: true,
      message: "Đã khởi động Chrome TikTok Studio! Vui lòng đăng nhập nếu cần.",
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── REST: TikTok Studio – Puppeteer bot upload ────────────────────────────────
app.post("/api/tiktok/publish-bot", async (req: any, res: any) => {
  try {
    const {
      video_path,
      video_url,
      video_id,
      product_id,
      title,
      caption,
      tags = [],
      mode = "draft",
      video_format = "shorts",
      visibility = "public",
    } = req.body as {
      video_path?: string;
      video_url?: string;
      video_id?: string;
      product_id?: string;
      title: string;
      caption?: string;
      tags?: string[];
      mode?: "post" | "draft";
      video_format?: string;
      visibility?: string;
    };

    if (!title?.trim()) {
      return res
        .status(400)
        .json({ success: false, error: "Thiếu tiêu đề video" });
    }

    // ── Resolve actual video file path ──────────────────────────────────────
    const downloadsDir = path.resolve(__dirname, "../data/downloads");
    const longDownloadsDir = path.resolve(__dirname, "../data/long-downloads");
    const shortsKitRoot = path.resolve(__dirname, "../shorts-kit");

    let targetFilePath: string | null = null;

    // 1. Direct local path
    if (video_path && existsSync(video_path)) {
      targetFilePath = video_path;
    }

    // 2. URL-based resolution
    if (!targetFilePath && video_url) {
      const cleanUrl = String(video_url).split("?")[0].trim();
      if (cleanUrl.startsWith("/downloads/")) {
        const p = path.join(
          downloadsDir,
          cleanUrl.replace(/^\/downloads\//, ""),
        );
        if (existsSync(p)) targetFilePath = p;
      } else if (cleanUrl.startsWith("/long-downloads/")) {
        const p = path.join(
          longDownloadsDir,
          cleanUrl.replace(/^\/long-downloads\//, ""),
        );
        if (existsSync(p)) targetFilePath = p;
      } else if (existsSync(cleanUrl)) {
        targetFilePath = cleanUrl;
      }
    }

    // 3. shorts-kit/out/<rawId>/ lookup
    if (!targetFilePath) {
      const rawIdCandidates: string[] = [];
      if (video_id)
        rawIdCandidates.push(
          String(video_id)
            .replace(/^(shorts_|long_)/, "")
            .trim(),
        );
      if (product_id)
        rawIdCandidates.push(
          String(product_id)
            .replace(/^(shorts_|long_)/, "")
            .trim(),
        );
      if (video_url) {
        const m = String(video_url).match(
          /(?:shorts_|long_|\/)([a-zA-Z0-9_-]+?)(?:-upload|-loud|\.mp4|$)/,
        );
        if (m?.[1]) rawIdCandidates.push(m[1]);
      }
      for (const rawId of rawIdCandidates.filter(Boolean)) {
        const checks = [
          path.join(shortsKitRoot, "out", rawId, `${rawId}-upload.mp4`),
          path.join(shortsKitRoot, "out", rawId, `${rawId}.mp4`),
          path.join(shortsKitRoot, "out-long", rawId, `${rawId}-upload.mp4`),
          path.join(shortsKitRoot, "out-long", rawId, `${rawId}.mp4`),
          path.join(downloadsDir, `shorts_${rawId}`, `${rawId}-upload.mp4`),
          path.join(longDownloadsDir, `long_${rawId}`, `${rawId}-upload.mp4`),
        ];
        for (const cp of checks) {
          if (existsSync(cp)) {
            targetFilePath = cp;
            break;
          }
        }
        if (targetFilePath) break;
      }
    }

    // 4. S3/HTTP streaming download fallback (supports remote-only videos synced from another machine)
    if (!targetFilePath) {
      targetFilePath = await resolveOrDownloadVideoForUpload({
        local_path: video_path,
        video_url,
        video_id,
        platform: "TikTok",
      });
    }

    if (!targetFilePath || !existsSync(targetFilePath)) {
      return res.status(404).json({
        success: false,
        error: `Không tìm thấy file video để upload lên TikTok (đường dẫn: ${targetFilePath || video_url || video_path})`,
      });
    }

    // ── TikTok Studio upload via the dedicated bot (src/tiktokUploader.ts) ──
    // The previous inline Puppeteer code typed caption + "\n" + tags (hashtags doubled when the
    // caption already had them), and looked for a non-existent post-button selector, so it never
    // clicked "Đăng" yet still marked the video as published.
    const { uploadVideoToTikTokViaBot } = await import("./tiktokUploader.js");
    const result = await uploadVideoToTikTokViaBot({
      videoFilePath: targetFilePath,
      title: title.trim(),
      caption: caption?.trim() || "",
      tags,
      mode: mode === "post" ? "post" : "draft",
      visibility: (["public", "friends", "private"].includes(visibility)
        ? visibility
        : "public") as any,
      debugPort: Number(process.env.CHROME_DEBUG_PORT || 9222),
    });

    // Update metadata only after the bot confirmed (re-read to avoid clobbering parallel writes)
    try {
      const vidId = video_id || product_id;
      if (vidId && result.success) {
        const list = await loadMetadata();
        const idx = list.findIndex(
          (v) => v.id === vidId || (v as any).product_id === vidId,
        );
        if (idx !== -1) {
          if (result.mode === "post") {
            (list[idx] as any).tiktok_status = "published";
            (list[idx] as any).tiktok_video_id =
              (list[idx] as any).tiktok_video_id || `tiktok_bot_${Date.now()}`;
            (list[idx] as any).tiktok_published_at = new Date().toISOString();
          } else {
            (list[idx] as any).tiktok_draft_at = new Date().toISOString();
          }
          await saveMetadata(list);
        }
      }
    } catch {
      /* ignore metadata update errors */
    }

    res.json({ ...result, video_format });
  } catch (err: any) {
    const msg = String(err.message || err);
    if (msg.includes("connect") || msg.includes("ECONNREFUSED")) {
      return res.status(503).json({
        success: false,
        error: "Chrome TikTok Studio chưa chạy. Nhấn 'Mở Chrome TikTok' trước!",
      });
    }
    res.status(500).json({ success: false, error: msg });
  }
});

app.get("/api/test", async (req: any, res: any) => {
  const dryRun = req.query.dry_run === "true" || req.query.dry_run === "1";
  const productName = (req.query.product as string) || "AKKO 3068B keyboard";
  const category = (req.query.category as string) || "tech";

  console.log(`\n${"═".repeat(60)}`);
  console.log(`🧪 [TEST] Triggering full pipeline test`);
  console.log(`   Product : ${productName}`);
  console.log(`   Category: ${category}`);
  console.log(`   DryRun  : ${dryRun}`);
  console.log(`${"═".repeat(60)}`);

  const product = {
    id: `test_${randomUUID().split("-")[0]}`,
    name: productName,
    category,
    affiliate_url: "",
    hashtags: [
      `#${productName.toLowerCase().replace(/\s+/g, "")}`,
      "#affiliate",
      "#test",
    ],
    enabled: true,
  };

  // Run pipeline synchronously so the HTTP response contains the full result
  try {
    const result = await runPipelineForProduct(product, {
      dryRun,
      uploadToS3: false, // Safe default for testing
      publishTikTok: false, // Safe default for testing
    });

    const emoji = result.success ? "✅" : "❌";
    console.log(`\n${emoji} [TEST] Done in ${result.duration_ms}ms`);

    res.json({
      success: result.success,
      test_config: { product_name: productName, category, dry_run: dryRun },
      result,
      tips: {
        full_flow: `curl "http://localhost:${PORT}/api/test"`,
        dry_run_only: `curl "http://localhost:${PORT}/api/test?dry_run=true"`,
        custom_product: `curl "http://localhost:${PORT}/api/test?product=Sony+WH1000XM5&category=tech"`,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── MCP StreamableHTTP & SSE Transports ───────────────────────────────────────
const mcpTransports: Map<string, StreamableHTTPServerTransport> = new Map();
const sseTransports: Map<string, SSEServerTransport> = new Map();

// SSE Message Handler (cho SSE Transport)
app.post("/mcp/messages", async (req: any, res: any) => {
  const sessionId = req.query.sessionId as string;
  const transport = sseTransports.get(sessionId);
  if (transport) {
    await transport.handlePostMessage(req, res, req.body);
  } else {
    res.status(400).json({ error: "Session not found" });
  }
});

app.post("/mcp", async (req: any, res: any) => {
  try {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;

    let transport: StreamableHTTPServerTransport;

    if (sessionId && mcpTransports.has(sessionId)) {
      transport = mcpTransports.get(sessionId)!;
    } else {
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (id) => {
          mcpTransports.set(id, transport);
          console.log(`🔗 MCP StreamableHTTP session initialized: ${id}`);
        },
      });

      transport.onclose = () => {
        if (transport.sessionId) {
          mcpTransports.delete(transport.sessionId);
          console.log(`🔌 MCP session closed: ${transport.sessionId}`);
        }
      };

      const server = createMcpServer();
      await server.connect(transport);
    }

    await transport.handleRequest(req, res, req.body);
  } catch (err: any) {
    console.error("❌ MCP request error:", err);
    if (!res.headersSent) {
      res
        .status(500)
        .json({ error: "Internal MCP server error", message: err.message });
    }
  }
});

app.get("/mcp", async (req: any, res: any) => {
  const accept = (req.headers["accept"] || "").toLowerCase();
  const sessionId = req.headers["mcp-session-id"] as string | undefined;

  // Nếu client gửi Accept: text/event-stream (chuẩn MCP SSE Transport)
  if (accept.includes("text/event-stream") || req.query.transport === "sse") {
    console.log("⚡ [SSE Transport] Gemini/Client khởi tạo kết nối SSE...");

    // Đặt header chống buffering cho Nginx/Cloudflare HTTP/2 stream
    res.setHeader("X-Accel-Buffering", "no");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    // Tạo URL tuyệt đối (Absolute URL) theo khuyến nghị MCP Client
    const host =
      req.headers["x-forwarded-host"] ||
      req.headers.host ||
      "dev.thienstyle.xyz";
    const proto = req.headers["x-forwarded-proto"] || "https";
    const baseUrl = `${proto}://${host}`;
    const msgPath = `${baseUrl}${req.originalUrl.includes("/affiliate") ? "/affiliate" : ""}/mcp/messages`;

    const transport = new SSEServerTransport(msgPath, res);
    sseTransports.set(transport.sessionId, transport);

    transport.onclose = () => {
      sseTransports.delete(transport.sessionId);
      console.log(`🔌 SSE session closed: ${transport.sessionId}`);
    };

    const server = createMcpServer();
    await server.connect(transport);
    return;
  }

  // StreamableHTTP session ID nếu có
  if (sessionId && mcpTransports.has(sessionId)) {
    const transport = mcpTransports.get(sessionId)!;
    await transport.handleRequest(req, res);
    return;
  }

  // Mặc định: Trả về JSON Discovery cho Gemini / MCP clients probe
  return res.status(200).json({
    name: "affiliate-mcp-server",
    version: "2.0.0",
    description:
      "Affiliate Automation MCP Server: Veo video generation pipeline → S3 → TikTok",
    protocol: "mcp",
    protocolVersion: "2024-11-05",
    capabilities: { tools: {} },
    tools: [
      {
        name: "upload_video",
        description: "Download video từ URL → Upload lên AWS S3",
      },
      {
        name: "save_metadata",
        description: "Lưu video metadata vào JSON storage",
      },
      { name: "publish_tiktok", description: "Publish video lên TikTok" },
      {
        name: "generate_prompt",
        description:
          "Sinh Veo prompt: Claude viết, Gemini (AGY) kiểm định ở chế độ consensus",
      },
      {
        name: "generate_video",
        description: "Tạo video Veo qua Puppeteer + Gemini Web",
      },
      {
        name: "run_full_pipeline",
        description: "Chạy toàn bộ pipeline affiliate từ A-Z",
      },
    ],
  });
});

app.delete("/mcp", async (req: any, res: any) => {
  const sessionId = req.headers["mcp-session-id"] as string | undefined;
  if (!sessionId || !mcpTransports.has(sessionId)) {
    return res.status(400).json({ error: "Missing or invalid mcp-session-id" });
  }
  const transport = mcpTransports.get(sessionId)!;
  await transport.handleRequest(req, res);
});

// ── SPA Fallback Routing ───────────────────────────────────────────────────
app.use((req: any, res: any, next: any) => {
  if (req.method !== "GET") return next();
  if (
    req.path.startsWith("/api") ||
    req.path.startsWith("/downloads") ||
    req.path.startsWith("/health") ||
    req.path.startsWith("/mcp") ||
    req.path.startsWith("/sse")
  ) {
    return next();
  }
  const clientDistIndex = path.resolve(CLIENT_DIST_DIR, "index.html");
  if (existsSync(clientDistIndex)) {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.sendFile(clientDistIndex);
  }
  next();
});

// ─── Start Server ─────────────────────────────────────────────────────────────
async function main() {
  await ensureDataDir();
  startChromeBridge();

  // Check S3 connectivity in the background so it never delays opening the port
  if (S3_BUCKET) {
    s3Client
      .send(new HeadBucketCommand({ Bucket: S3_BUCKET }))
      .then(() => console.log(`✅ S3 bucket connected: ${S3_BUCKET}`))
      .catch((err: any) => {
        console.warn(
          `⚠️  S3 bucket check failed (${S3_BUCKET}): ${err.message}`,
        );
        console.warn(
          "   → Server is still running; S3 uploads will fail until credentials are valid.",
        );
      });
  } else {
    console.warn(
      "⚠️  S3_BUCKET_NAME not set — upload_video tool will return error.",
    );
  }

  // Express 5 also calls this callback when listen() fails, passing the error
  const httpServer = app.listen(PORT, (listenError?: NodeJS.ErrnoException) => {
    if (listenError) {
      console.error(
        listenError.code === "EADDRINUSE"
          ? `💥 Cổng ${PORT} đang bị chiếm — có thể bạn đang chạy "npm run dev" ở một terminal khác. Hãy tắt bản đó rồi chạy lại.`
          : `💥 Không mở được cổng ${PORT}: ${listenError.message}`,
      );
      process.exit(1);
    }
    httpServer.timeout = 0; // Disable socket inactivity timeout
    httpServer.keepAliveTimeout = 1800000; // 30 minutes
    httpServer.headersTimeout = 1800000; // 30 minutes
    if ((httpServer as any).requestTimeout !== undefined) {
      (httpServer as any).requestTimeout = 1800000;
    }
    console.log("");
    console.log(
      "╔════════════════════════════════════════════════════════════╗",
    );
    console.log(
      "║       🚀 Affiliate Automation MCP Server v2.0 started!     ║",
    );
    console.log(
      "╠════════════════════════════════════════════════════════════╣",
    );
    console.log(
      `║  HTTP:      http://localhost:${PORT}                          ║`,
    );
    console.log(
      `║  MCP:       http://localhost:${PORT}/mcp                      ║`,
    );
    console.log(
      `║  Health:    http://localhost:${PORT}/health                   ║`,
    );
    console.log(
      `║  Videos:    http://localhost:${PORT}/api/videos               ║`,
    );
    console.log(
      `║  Products:  http://localhost:${PORT}/api/products             ║`,
    );
    console.log(
      `║  Pipeline:  http://localhost:${PORT}/api/pipeline/run         ║`,
    );
    console.log(
      "╠════════════════════════════════════════════════════════════╣",
    );
    console.log(
      `║  TikTok:  ${IS_MOCK_TIKTOK ? "🎭 MOCK mode" : "✅ Real API"}                            ║`,
    );
    console.log(
      `║  S3:      ${S3_BUCKET ? `✅ ${S3_BUCKET}` : "⚠️  Not configured"}           ║`,
    );
    console.log(
      "╠════════════════════════════════════════════════════════════╣",
    );
    console.log(
      "║  📌 MCP Tools:                                             ║",
    );
    console.log(
      "║   → upload_video       (download URL → S3)                 ║",
    );
    console.log(
      "║   → save_metadata      (lưu metadata JSON)                 ║",
    );
    console.log(
      "║   → publish_tiktok     (publish lên TikTok)                ║",
    );
    console.log(
      "║   → generate_prompt    (Claude → Gemini audit → Veo)       ║",
    );
    console.log(
      "║   → generate_video     (Puppeteer → Gemini Web → MP4)      ║",
    );
    console.log(
      "║   → run_full_pipeline  (Full A-Z automation)               ║",
    );
    console.log(
      "╚════════════════════════════════════════════════════════════╝",
    );
    console.log("");

    // Khởi động Cronjob scheduler nếu không tắt qua ENV
    if (process.env.DISABLE_SCHEDULER !== "true") {
      startScheduler();
    } else {
      console.log("⏸️  Scheduler disabled (DISABLE_SCHEDULER=true)");
    }
  });

  httpServer.setTimeout(900000); // 15 minutes
  httpServer.keepAliveTimeout = 900000;
  httpServer.headersTimeout = 905000;
}

main().catch((err) => {
  console.error("💥 Fatal error:", err);
  process.exit(1);
});
