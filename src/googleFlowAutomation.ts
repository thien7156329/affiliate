/**
 * googleFlowAutomation.ts — Puppeteer automation for Google Flow (flow.google.com).
 *
 * UI checked live on 2026-12-25: the prompt box of a project talks to an AGENT by default (it asks for a
 * confirmation and uses 16:9, 2 outputs). "/video" switches to direct generation; model, ratio, length and number
 * of outputs are in the "Settings trigger" popover; pictures go through "Add ingredients" → "Upload media", which
 * opens a file chooser (there is no <input type=file> in the page). Every step is checked before "Start generation",
 * so a changed page stops with an error instead of spending credits on a wrong clip.
 *
 * Uses the same connected Chrome debug session as veoAutomation.ts, generates a video
 * on Google Flow, downloads the MP4 into the job's outputDir with the exact same naming
 * convention (`${productSlug}_part${sceneIndex + 1}_${runId}.mp4`), and records monthly
 * credit consumption in `flowQuotaService.ts`.
 */

import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import {
  checkFlowQuotaAvailableSynced,
  estimateFlowModelCost,
  recordFlowCreditUsage,
  updateFlowAccountBalance,
  type FlowModelId,
  type FlowQuotaStatus,
} from "./flowQuotaService.js";
import {
  getFrontmostApp,
  restoreUserFocus,
  toHostPath,
  isVeoTaskAborted,
} from "./veoAutomation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface GoogleFlowRunOptions {
  browser: any;
  prompt: string;
  uploadFilePath: string | string[] | null;
  sceneIndex: number;
  productSlug: string;
  outputDir: string;
  flowModel?: FlowModelId;
  aspectRatio?: string;
  durationSeconds?: number;
  voiceRefPath?: string | null;
}

export interface GoogleFlowResult {
  success: boolean;
  localPath?: string;
  videoUrl?: string;
  prompt?: string;
  error?: string;
  durationMs: number;
  creditsUsed?: number;
  flowQuota?: FlowQuotaStatus;
  flowQuotaExceeded?: boolean;
}

const FLOW_HOME = "https://flow.google.com/";
/** The project this tool made for itself, reused so renders do not pile up in the user's own projects. */
const FLOW_PROJECT_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data/flow_project.json");

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isFlowUrl(url: string): boolean {
  const u = (url || "").toLowerCase();
  return (
    u.includes("labs.google/fx/tools/flow") ||
    u.includes("labs.google/flow") ||
    u.includes("flow.google")
  );
}

/** Try reading the user's visible Google Flow credits balance from the page DOM. */
async function readFlowCreditBalanceFromPage(page: any): Promise<number | null> {
  try {
    const val = await page.evaluate(() => {
      const text = document.body?.innerText || "";
      // Match patterns like "25,050 Google Flow credits", "25,050 credits", "25050 AI credits"
      const m =
        text.match(/([\d,]+)\s+(?:Google\s+Flow\s+|AI\s+)?credits?\b/i) ||
        text.match(/credits?\s*[:\-]?\s*([\d,]+)/i);
      if (!m) return null;
      const num = parseInt(m[1].replace(/,/g, ""), 10);
      return Number.isFinite(num) ? num : null;
    });
    return typeof val === "number" ? val : null;
  } catch {
    return null;
  }
}

const PROMPT_BOX = '.ProseMirror[contenteditable="true"], [contenteditable="true"][role="textbox"], [contenteditable="true"]';

/** Click the first visible element matching an exact selector (and text, when given). Returns its label, or null. */
async function clickVisible(page: any, selector: string, text?: string): Promise<string | null> {
  return page.evaluate(
    (sel: string, src: string | null) => {
      const re = src ? new RegExp(src, "i") : null;
      const el = (Array.from(document.querySelectorAll(sel)) as HTMLElement[]).find((x) => {
        const r = x.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && (!re || re.test((x.innerText || "").replace(/\s+/g, " ").trim()));
      });
      if (!el) return null;
      for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) {
        el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "mouse", button: 0, isPrimary: true }));
      }
      el.click();
      return el.getAttribute("aria-label") || (el.innerText || "").replace(/\s+/g, " ").trim() || "ok";
    },
    selector,
    text ?? null,
  );
}

/** A real mouse click: Chrome opens a file chooser only for input made by the user, not for el.click() from a script. */
async function mouseClickVisible(page: any, selector: string, text: string): Promise<boolean> {
  for (const el of await page.$$(selector)) {
    const match = await el.evaluate((x: HTMLElement, src: string) => {
      const r = x.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && new RegExp(src, "i").test((x.innerText || "").replace(/\s+/g, " ").trim());
    }, text);
    if (match) {
      await el.click();
      return true;
    }
  }
  return false;
}

async function waitUntil<T>(check: () => Promise<T>, timeoutMs: number, stepMs = 400): Promise<T | null> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const v = await check().catch(() => null as T);
    if (v) return v;
    if (Date.now() >= end) return null;
    await sleep(stepMs);
  }
}

const composerState = (page: any): Promise<{ label: string; settings: string; images: number; canSend: boolean; text: string }> =>
  page.evaluate((boxSel: string) => {
    const box = (Array.from(document.querySelectorAll(boxSel)) as HTMLElement[]).find((x) => x.getBoundingClientRect().width > 80);
    const root = box?.closest(".prompt-box-body") || box?.parentElement?.parentElement?.parentElement || null;
    const send = document.querySelector('button[aria-label="Start generation"]') as HTMLButtonElement | null;
    return {
      label: box?.getAttribute("data-placeholder") || box?.getAttribute("aria-label") || "",
      settings: ((document.querySelector('button[aria-label="Settings trigger"]') as HTMLElement | null)?.innerText || "").replace(/\s+/g, " ").trim(),
      images: root ? Array.from(root.querySelectorAll("img, video, [style*='background-image']")).filter((x) => x.getBoundingClientRect().width > 12).length : 0,
      canSend: Boolean(send && !send.disabled && send.getAttribute("aria-disabled") !== "true"),
      text: (box?.innerText || "").trim(),
    };
  }, PROMPT_BOX);

/** Bring the page to a project with a prompt box: an open project tab, this tool's own project, or a new one. */
async function openFlowProject(page: any): Promise<void> {
  const ready = () => page.evaluate(() => /\/project\//.test(location.pathname) && Boolean(document.querySelector('button[aria-label^="Add ingredients"]')));
  if (!(await ready().catch(() => false))) {
    let saved = "";
    try {
      saved = JSON.parse(fs.readFileSync(FLOW_PROJECT_FILE, "utf8")).url || "";
    } catch {}
    if (saved) {
      await page.goto(saved, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await waitUntil(ready, 15_000);
    }
    if (!(await ready().catch(() => false))) {
      await page.goto(FLOW_HOME, { waitUntil: "domcontentloaded", timeout: 45_000 });
      if ((page.url() || "").includes("accounts.google.com")) {
        throw new Error("Google Flow yêu cầu đăng nhập tài khoản Google trên Chrome trước khi tạo video.");
      }
      await waitUntil(() => clickVisible(page, "button", "Projects$"), 15_000);
      await waitUntil(() => clickVisible(page, "button", "New project$"), 8_000);
      if (!(await waitUntil(ready, 20_000))) {
        throw new Error("Không mở được Project trên Google Flow. Hãy mở sẵn một Project ở flow.google.com trên Chrome rồi thử lại.");
      }
      try {
        fs.writeFileSync(FLOW_PROJECT_FILE, JSON.stringify({ url: String(page.url()).split("?")[0] }));
      } catch {}
    }
  }
  // "We've made some powerful updates" tour covers the prompt box
  await clickVisible(page, ".walkthrough-dialog button", "^Skip$");
}

/** Switch the prompt box to direct video generation ("/video"), away from the agent. */
async function enterDirectVideoMode(page: any): Promise<void> {
  const inVideoMode = async () => /describe the video|mô tả video/i.test((await composerState(page)).label);
  if (await inVideoMode()) {
    // left over from an earlier run: start clean, so old pictures or text never mix in
    await clickVisible(page, 'button[aria-label="Remove command"]');
    await sleep(500);
  }
  await clickVisible(page, 'button[aria-label="Clear prompt"]');
  await sleep(300);
  await focusPromptBox(page);
  await insertText(page, "/video");
  if (!(await waitUntil(() => clickVisible(page, '[role="option"]', "/video"), 6_000)) || !(await waitUntil(inVideoMode, 6_000))) {
    throw new Error("Không bật được chế độ tạo video trực tiếp (/video) trên Google Flow — chưa gửi, không mất credits.");
  }
}

async function focusPromptBox(page: any): Promise<void> {
  const ok = await page.evaluate((sel: string) => {
    const box = (Array.from(document.querySelectorAll(sel)) as HTMLElement[]).find((x) => x.getBoundingClientRect().width > 80);
    box?.focus();
    return Boolean(box);
  }, PROMPT_BOX);
  if (!ok) throw new Error("Không tìm thấy ô nhập prompt trên Google Flow — chưa gửi, không mất credits.");
}

async function insertText(page: any, text: string): Promise<void> {
  const cdp = await page.createCDPSession();
  try {
    await cdp.send("Input.insertText", { text });
  } finally {
    await cdp.detach().catch(() => {});
  }
}

/** Model, 9:16, ONE output and length. Returns the credits Flow announces for this clip, when shown. */
async function configureFlowSettings(page: any, flowModel: FlowModelId, aspectRatio: string, seconds: number): Promise<number | null> {
  const pane = ".cdk-overlay-pane";
  const wantModel = flowModel === "omni-flash" ? "^Omni" : "^Veo.*Lite";
  if (!(await clickVisible(page, 'button[aria-label="Settings trigger"]'))) throw new Error("Không mở được cài đặt video của Google Flow — chưa gửi, không mất credits.");
  await waitUntil(() => page.$(`${pane} button[aria-label="Select model family"]`), 5_000);
  const currentModel = await page.evaluate(() => (document.querySelector('button[aria-label="Select model family"]') as HTMLElement | null)?.innerText.trim() || "");
  if (!new RegExp(wantModel, "i").test(currentModel)) {
    await clickVisible(page, `${pane} button[aria-label="Select model family"]`);
    await waitUntil(() => clickVisible(page, `${pane} [role="menuitem"]`, wantModel), 4_000);
    await sleep(600);
  }
  await clickVisible(page, `${pane} [role="radio"]`, `${aspectRatio === "16:9" ? "16:9" : "9:16"}$`);
  await clickVisible(page, `${pane} [role="radio"]`, "^x1$");
  // The length slider only exists for models with a free length. Its value is a step number, not seconds, so
  // set it, read the length Flow shows, and correct by the difference.
  const shownSeconds = async () => Number((await composerState(page)).settings.match(/\b(\d+)s\b/)?.[1]) || 0;
  for (let i = 0; i < 4 && (await shownSeconds()) !== seconds; i++) {
    const moved = await page.evaluate((diff: number) => {
      const slider = document.querySelector('.cdk-overlay-pane input[type="range"][aria-label="Length"]') as HTMLInputElement | null;
      if (!slider) return false;
      const next = Math.min(Number(slider.max), Math.max(Number(slider.min), Number(slider.value) + diff));
      if (next === Number(slider.value)) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(slider, String(next));
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      slider.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, seconds - (await shownSeconds()));
    if (!moved) break;
    await sleep(400);
  }
  await sleep(300);
  const cost: number | null = await page.evaluate(() => {
    const m = Array.from(document.querySelectorAll(".cdk-overlay-pane")).map((p) => (p as HTMLElement).innerText).join(" ").match(/will use\s+([\d,]+)\s+credits?/i);
    return m ? Number(m[1].replace(/,/g, "")) : null;
  });
  await page.keyboard.press("Escape").catch(() => {});
  await sleep(400);
  const { settings } = await composerState(page);
  const ratioOk = settings.includes(aspectRatio === "16:9" ? "crop_16_9" : "crop_9_16");
  if (!ratioOk || !/\bx1\b/.test(settings) || !new RegExp(wantModel.slice(1), "i").test(settings)) {
    throw new Error(`Cài đặt Google Flow chưa đúng (đang là "${settings}") — chưa gửi, không mất credits.`);
  }
  console.log(`⚙️  [GoogleFlow] ${settings}${cost !== null ? ` — ${cost} credits` : ""}`);
  return cost;
}

/** Attach the pictures in order (max 3) and make sure all of them are in the prompt box. */
async function uploadFlowReferenceImages(page: any, files: string[]): Promise<void> {
  const wanted = files.filter((f) => f && fs.existsSync(f)).slice(0, 3);
  if (wanted.length === 0) return;
  const attached = async () => (await composerState(page)).images;
  const before = await attached();
  for (const [i, file] of wanted.entries()) {
    const need = before + i + 1;
    if (!(await clickVisible(page, 'button[aria-label^="Add ingredients"]'))) throw new Error("Không thấy nút thêm ảnh trên Google Flow — chưa gửi, không mất credits.");
    await waitUntil(() => page.$(".cdk-overlay-pane"), 4_000);
    await sleep(600);
    const [chooser] = await Promise.all([
      page.waitForFileChooser({ timeout: 10_000 }),
      waitUntil(() => mouseClickVisible(page, ".cdk-overlay-pane button", "Upload media$"), 6_000),
    ]);
    await chooser.accept([toHostPath(file)]);
    // The upload may only land in the media library: then pick it there and press "Add to prompt"
    const inList = path.basename(file).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    let picked = false;
    const done = await waitUntil(async () => {
      const notice = await page.evaluate(() => Array.from(document.querySelectorAll(".cdk-overlay-pane")).some((p) => /Rights to use this image/i.test((p as HTMLElement).innerText)));
      if (notice) return "rights";
      if ((await attached()) >= need) return "ok";
      if (!picked) picked = await mouseClickVisible(page, ".cdk-overlay-pane button", inList);
      else await mouseClickVisible(page, ".cdk-overlay-pane button", "^Add to prompt$");
      return null;
    }, 30_000, 1500);
    if (done === "rights") {
      // This is a promise made by the account owner: never accept it for them
      throw new Error('Google Flow đang hỏi quyền dùng ảnh ("Rights to use this image"). Fen mở Flow trên Chrome, thêm thử 1 ảnh, đọc rồi tự bấm "I agree", sau đó render lại. Chưa gửi, không mất credits.');
    }
    if (done !== "ok") {
      throw new Error(`Upload ảnh tham chiếu lên Google Flow thiếu: ${(await attached()) - before}/${wanted.length} ảnh — chưa gửi, không mất credits.`);
    }
    console.log(`📎 [GoogleFlow] Đã đính kèm ảnh #${i + 1}: ${path.basename(file)}`);
    await page.keyboard.press("Escape").catch(() => {});
    await sleep(400);
  }
}

/** Everything up to (not including) "Start generation". Throws when any step cannot be confirmed; spends nothing. */
export async function prepareFlowVideo(
  page: any,
  o: { prompt: string; files: string[]; flowModel: FlowModelId; aspectRatio: string; seconds: number },
): Promise<number | null> {
  await enterDirectVideoMode(page);
  const cost = await configureFlowSettings(page, o.flowModel, o.aspectRatio, o.seconds);
  await uploadFlowReferenceImages(page, o.files);
  // One line only: Enter in this editor would send a half-written prompt
  const prompt = o.prompt.replace(/\s*\n+\s*/g, " ").trim();
  await focusPromptBox(page);
  await insertText(page, prompt);
  const ready = await waitUntil(async () => {
    const s = await composerState(page);
    return s.canSend && s.text.length >= prompt.length * 0.9;
  }, 10_000);
  if (!ready) throw new Error("Prompt chưa vào hết ô nhập của Google Flow hoặc nút tạo bị khóa — chưa gửi, không mất credits.");
  return cost;
}

function looksLikeValidVideoBuffer(buf: Buffer): boolean {
  if (!buf || buf.length < 200_000) return false;
  const head = buf.slice(0, 64).toString("latin1").toLowerCase();
  if (head.includes("<!doctype") || head.includes("<html") || head.startsWith("{")) return false;
  return true;
}

/** Download video bytes using browser cookies or in-page fetch (handles blob: and signed Google URLs). */
export async function downloadFlowVideo(
  page: any,
  videoUrl: string,
  targetPath: string,
): Promise<boolean> {
  // 1. Try in-page fetch (works for blob: URLs and authenticated Google storage URLs)
  try {
    const base64Data: string | null = await page.evaluate(async (url: string) => {
      try {
        const resp = await fetch(url, { credentials: "include" });
        if (!resp.ok) return null;
        const ct = (resp.headers.get("content-type") || "").toLowerCase();
        if (ct.includes("text/html") || ct.includes("application/json")) return null;
        const blob = await resp.blob();
        if (!blob || blob.size < 200_000) return null;
        return await new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const res = typeof reader.result === "string" ? reader.result : "";
            const comma = res.indexOf(",");
            resolve(comma >= 0 ? res.slice(comma + 1) : null);
          };
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        });
      } catch {
        return null;
      }
    }, videoUrl);

    if (base64Data) {
      const buf = Buffer.from(base64Data, "base64");
      if (looksLikeValidVideoBuffer(buf)) {
        fs.writeFileSync(targetPath, buf);
        return true;
      }
    }
  } catch {}

  // 2. Fallback: axios with ALL matching Chrome CDP cookies
  if (/^https?:\/\//i.test(videoUrl)) {
    try {
      let cookieHeader = "";
      try {
        const cdp = await page.createCDPSession();
        const { cookies } = (await cdp.send("Network.getAllCookies")) as { cookies?: any[] };
        await cdp.detach().catch(() => {});
        const host = new URL(videoUrl).hostname.toLowerCase();
        cookieHeader = (cookies || [])
          .filter((c: any) => {
            const d = String(c.domain || "").replace(/^\./, "").toLowerCase();
            return d && (host === d || host.endsWith(`.${d}`));
          })
          .map((c: any) => `${c.name}=${c.value}`)
          .join("; ");
      } catch {
        const cookies = await page.cookies(videoUrl).catch(() => []);
        cookieHeader = cookies.map((c: any) => `${c.name}=${c.value}`).join("; ");
      }
      const resp = await axios.get(videoUrl, {
        responseType: "arraybuffer",
        timeout: 120_000,
        headers: {
          Accept: "video/mp4,video/*;q=0.9,*/*;q=0.5",
          Referer: "https://labs.google/",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
      });
      const buf = Buffer.from(resp.data);
      const ct = String(resp.headers?.["content-type"] || "").toLowerCase();
      if (!ct.includes("text/html") && looksLikeValidVideoBuffer(buf)) {
        fs.writeFileSync(targetPath, buf);
        return true;
      }
    } catch {}
  }

  return false;
}

const FLOW_THUMB = 'img[alt="Generated video thumbnail"]';

export async function flowThumbnailUrls(page: any): Promise<string[]> {
  return page.evaluate((sel: string) => Array.from(document.querySelectorAll(sel)).map((i: any) => i.src), FLOW_THUMB);
}

/**
 * URL of a clip that was not on the page before the prompt was sent, or null. The chat shows only a cover image:
 * the <video> element appears after a real click on it, so a new cover is clicked and read on a later poll.
 */
export async function findNewFlowClip(page: any, oldVideos: string[], oldThumbs: string[] | null): Promise<string | null> {
  const video: string | null = await page.evaluate((oldUrls: string[]) => {
    const oldSet = new Set(oldUrls);
    const vids = Array.from(document.querySelectorAll("video, video source")) as any[];
    for (let i = vids.length - 1; i >= 0; i--) {
      const src = vids[i].src || vids[i].currentSrc || "";
      if (src && !oldSet.has(src) && !/gstatic\.com|\/static\//i.test(src)) return src;
    }
    return null;
  }, oldVideos);
  if (video || !oldThumbs) return video;

  const covers = await page.$$(FLOW_THUMB);
  const newest = covers[covers.length - 1];
  if (newest && !oldThumbs.includes(await newest.evaluate((el: any) => el.src))) {
    await newest.click().catch(() => {});
  }
  return null;
}

/** reasons on the chat's "Failed" cards that say the credits are refunded (they are plain text, not alerts) */
export async function flowRefundedFailures(page: any): Promise<string[]> {
  return page.evaluate(() =>
    Array.from((document.body.innerText || "").matchAll(/Failed\s+([\s\S]{0,200}?)You will be refunded/g)).map(
      (m) => (m[1] || "").replace(/\s+/g, " ").split(". ")[0].trim(),
    ),
  );
}

export async function runGoogleFlowAutomation(
  opts: GoogleFlowRunOptions,
): Promise<GoogleFlowResult> {
  const startTime = Date.now();
  const flowModel: FlowModelId = opts.flowModel || "veo-3.1-lite";
  const aspectRatio = opts.aspectRatio || "9:16";
  const durationSeconds = opts.durationSeconds || (flowModel === "omni-flash" ? 10 : 8);
  let estimatedCost = estimateFlowModelCost(flowModel, durationSeconds);
  /** marks errors that may already have cost credits: the caller must not simply send again */
  const sentNote = "đã gửi prompt";

  // Hard monthly quota guard (6,000 credits/month, synced across machines via S3)
  const quotaCheck = await checkFlowQuotaAvailableSynced(estimatedCost);
  if (!quotaCheck.allowed) {
    console.warn(`🚫 [GoogleFlow] ${quotaCheck.error}`);
    return {
      success: false,
      error: quotaCheck.error,
      prompt: opts.prompt,
      durationMs: Date.now() - startTime,
      flowQuota: quotaCheck.status,
      flowQuotaExceeded: true,
    };
  }

  let page: any = null;
  let createdTab = false;
  let responseListener: ((resp: any) => void) | null = null;
  const tempFilesToClean: string[] = [];

  try {
    const prevApp = getFrontmostApp();
    const pages = await opts.browser.pages();
    page = pages.find((p: any) => isFlowUrl(p.url()));

    if (!page) {
      page = await opts.browser.newPage();
      createdTab = true;
    }
    await page.bringToFront().catch(() => {});
    restoreUserFocus(prevApp);
    await openFlowProject(page);

    // Read balance before render (if visible)
    const balanceBefore = await readFlowCreditBalanceFromPage(page);
    if (balanceBefore !== null) {
      updateFlowAccountBalance(balanceBefore);
      console.log(`💳 [GoogleFlow] Số dư tài khoản hiện tại: ${balanceBefore.toLocaleString("vi-VN")} credits`);
    }

    // Collect existing video URLs on the page so we only pick the NEWLY generated video
    const existingVideoUrls = new Set<string>(
      await page.evaluate(() => {
        return Array.from(document.querySelectorAll("video, video source"))
          .map((el: any) => el.src || el.currentSrc || "")
          .filter(Boolean);
      }),
    );

    // Network interceptor for newly generated MP4 (only after the prompt is sent: Flow's own banners load clips too)
    let submitted = false;
    const interceptedVideoUrls: string[] = [];
    responseListener = (resp: any) => {
      try {
        if (!submitted) return;
        const url = resp.url() || "";
        if (/gstatic\.com|\/static\//i.test(url)) return;
        const headers = resp.headers() || {};
        const ct = String(headers["content-type"] || "").toLowerCase();
        const isVideo =
          ct.includes("video/mp4") ||
          ct.includes("video/webm") ||
          (/\.mp4(\?|$)/i.test(url) && !url.includes("preview_icon") && !url.includes("sample"));
        if (!isVideo || resp.status() < 200 || resp.status() >= 400 || existingVideoUrls.has(url)) {
          return;
        }
        // Skip tiny poster/probe chunks (< 150 KB unless 206 total content-range >= 150 KB)
        const cl = Number(headers["content-length"] || 0);
        const crMatch = String(headers["content-range"] || "").match(/\/(\d+)$/);
        const totalSize = crMatch ? Number(crMatch[1]) : cl;
        if (totalSize > 0 && totalSize < 150_000) return;

        if (!interceptedVideoUrls.includes(url)) {
          interceptedVideoUrls.push(url);
        }
      } catch {}
    };
    page.on("response", responseListener);

    const announcedCost = await prepareFlowVideo(page, {
      prompt: opts.prompt,
      files: ([] as (string | null)[]).concat(opts.uploadFilePath).filter((f): f is string => Boolean(f)),
      flowModel,
      aspectRatio,
      seconds: durationSeconds,
    });
    if (announcedCost !== null && announcedCost > 0) estimatedCost = announcedCost;
    if (flowModel === "omni-flash" && opts.voiceRefPath) {
      console.warn("⚠️  [GoogleFlow] Giao diện Flow mới chọn giọng ở mục Voices — chưa tự gắn file giọng mẫu được, render bằng giọng mặc định.");
    }
    const oldThumbs = await flowThumbnailUrls(page);
    const oldFailures = (await flowRefundedFailures(page)).length;
    submitted = true;
    if (!(await clickVisible(page, 'button[aria-label="Start generation"]'))) throw new Error("Không bấm được nút tạo trên Google Flow — chưa gửi, không mất credits.");

    console.log(
      `🎬 [GoogleFlow] Đã gửi prompt Part ${opts.sceneIndex + 1} (${flowModel}, ${aspectRatio}). Đang chờ Google Flow render...`,
    );

    // Poll up to 6 minutes for the new clip
    const maxWaitMs = 6 * 60 * 1000;
    const pollStart = Date.now();
    let finalVideoUrl: string | null = null;

    while (Date.now() - pollStart < maxWaitMs) {
      if (isVeoTaskAborted(startTime)) {
        throw new Error("Đã hủy tiến trình render Google Flow theo yêu cầu");
      }
      // A render takes well over 20s: players and covers that show up earlier are older clips still loading, so they
      // count as old (mouse wedding 14: the clip of the previous run was saved as the new one after a few seconds)
      if (Date.now() - pollStart <= 20_000) {
        const seen: string[] = await page.evaluate(() =>
          Array.from(document.querySelectorAll("video, video source")).map((el: any) => el.src || el.currentSrc || "").filter(Boolean),
        );
        for (const u of [...seen, ...interceptedVideoUrls.splice(0)]) existingVideoUrls.add(u);
        for (const t of await flowThumbnailUrls(page)) if (!oldThumbs.includes(t)) oldThumbs.push(t);
      } else {
        finalVideoUrl = await findNewFlowClip(page, Array.from(existingVideoUrls), oldThumbs);
      }
      if (finalVideoUrl) break;

      // Pages without cover images only: a player still buffering an older clip also sends MP4 requests
      if (interceptedVideoUrls.length > 0 && (await flowThumbnailUrls(page)).length === 0 && oldThumbs.length === 0) {
        finalVideoUrl = interceptedVideoUrls[interceptedVideoUrls.length - 1];
        break;
      }

      const failures = await flowRefundedFailures(page);
      // refunded, so without the "sent" mark: calling again is safe
      if (failures.length > oldFailures) throw new Error(`Google Flow báo lỗi (đã hoàn credits): ${failures[failures.length - 1]}`);

      // Check for policy/error toast or Material snackbar
      const pageError: string | null = await page.evaluate(() => {
        const alerts = Array.from(
          document.querySelectorAll(
            '[role="alert"], [role="status"], .error, [data-testid*="error"], simple-snack-bar, .mat-mdc-snack-bar-label, .mdc-snackbar__label',
          ),
        ) as HTMLElement[];
        for (const a of alerts) {
          const t = (a.innerText || "").trim();
          if (
            t &&
            /policy|violat|unable to generate|could not generate|failed|quota|credits|out of|không thể tạo|đã xảy ra lỗi|lỗi/i.test(t)
          ) {
            return t;
          }
        }
        return null;
      });
      if (pageError) {
        throw new Error(`Google Flow báo lỗi (${sentNote}): ${pageError.slice(0, 220)}`);
      }

      await sleep(3000);
    }

    if (!finalVideoUrl) {
      throw new Error(`Quá thời gian chờ Google Flow render video (6 phút, ${sentNote}).`);
    }

    // Download the rendered video to outputDir with the project's standard filename format
    if (!fs.existsSync(opts.outputDir)) {
      fs.mkdirSync(opts.outputDir, { recursive: true });
    }
    const runId = Date.now();
    const targetFilename = `${opts.productSlug}_part${opts.sceneIndex + 1}_${runId}.mp4`;
    const targetPath = path.join(opts.outputDir, targetFilename);

    const downloaded = await downloadFlowVideo(page, finalVideoUrl, targetPath);
    if (!downloaded || !fs.existsSync(targetPath) || fs.statSync(targetPath).size < 200_000) {
      throw new Error(`Google Flow đã render xong nhưng không tải được file MP4 hợp lệ về máy (${sentNote}).`);
    }

    // Auto-trim idle tail on Flow video just like Gemini Web
    try {
      const { autoTrimSceneTail } = await import("./autoTrimScene.js");
      await autoTrimSceneTail(targetPath, opts.prompt);
    } catch (trimErr: any) {
      console.warn(`⚠️  [GoogleFlow] Auto-trim skipped: ${trimErr?.message || trimErr}`);
    }

    // Read post-render balance for display only; record fixed per-model cost so other family members
    // rendering at the same second never inflate this user's 6,000 monthly quota.
    await sleep(1000);
    const balanceAfter = await readFlowCreditBalanceFromPage(page);
    const creditsSpent = estimatedCost;
    const flowQuota = await recordFlowCreditUsage({
      credits: creditsSpent,
      model: flowModel,
      productSlug: opts.productSlug,
      sceneIndex: opts.sceneIndex,
      source: "estimated",
      accountBalance: balanceAfter,
    });

    console.log(
      `✅ [GoogleFlow] Part ${opts.sceneIndex + 1} xong (${targetFilename}) — ghi nhận ${creditsSpent} credits (${flowModel}). Tháng ${flowQuota.month} (tổng các máy): ${flowQuota.used}/${flowQuota.limit}.`,
    );

    return {
      success: true,
      localPath: targetPath,
      videoUrl: finalVideoUrl,
      prompt: opts.prompt,
      durationMs: Date.now() - startTime,
      creditsUsed: creditsSpent,
      flowQuota,
    };
  } catch (err: any) {
    console.error(`❌ [GoogleFlow] Error: ${err?.message}`);
    if (page) {
      try {
        const ssDir = path.resolve(__dirname, "../data/debug");
        if (!fs.existsSync(ssDir)) fs.mkdirSync(ssDir, { recursive: true });
        const ssPath = path.join(ssDir, `flow_part${opts.sceneIndex + 1}_error.png`);
        await page.screenshot({ path: ssPath, fullPage: false }).catch(() => {});
      } catch {}
    }
    return {
      success: false,
      error: err?.message || "Lỗi tạo video trên Google Flow",
      prompt: opts.prompt,
      durationMs: Date.now() - startTime,
    };
  } finally {
    for (const tp of tempFilesToClean) {
      try {
        if (fs.existsSync(tp)) fs.unlinkSync(tp);
      } catch {}
    }
    if (page && responseListener) {
      try {
        page.off?.("response", responseListener);
      } catch {}
    }
    // Keep existing Flow tab open so user stays in their project; only close if we opened a fresh tab and failed before getting there
    if (createdTab && page && !isFlowUrl(page.url())) {
      await page.close().catch(() => {});
    }
  }
}
