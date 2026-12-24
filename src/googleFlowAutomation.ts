/**
 * googleFlowAutomation.ts — Puppeteer automation for Google Flow (labs.google/flow).
 *
 * Uses the same connected Chrome debug session as veoAutomation.ts, generates a video
 * on Google Flow, downloads the MP4 into the job's outputDir with the exact same naming
 * convention (`${productSlug}_part${sceneIndex + 1}_${runId}.mp4`), and records monthly
 * credit consumption in `flowQuotaService.ts`.
 */

import fs from "fs";
import path from "path";
import axios from "axios";
import {
  checkFlowQuotaAvailableSynced,
  estimateFlowModelCost,
  recordFlowCreditUsage,
  updateFlowAccountBalance,
  type FlowModelId,
  type FlowQuotaStatus,
} from "./flowQuotaService.js";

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

const FLOW_URLS = [
  "https://labs.google/fx/tools/flow",
  "https://labs.google/flow",
  "https://flow.google",
];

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

/** Try selecting Flow model (Veo 3.1 Lite or Gemini Omni Flash) and aspect ratio (9:16). */
async function configureFlowSettings(
  page: any,
  flowModel: FlowModelId,
  aspectRatio: string,
): Promise<void> {
  try {
    // Open settings / model picker if visible
    const modelTarget =
      flowModel === "omni-flash" ? ["omni flash", "omni"] : ["veo 3.1", "veo 3", "veo"];
    const ratioTarget = aspectRatio === "16:9" ? ["16:9", "landscape"] : ["9:16", "portrait"];

    const clickMatchingOption = async (keywords: string[]) => {
      return await page.evaluate((kws: string[]) => {
        const candidates = Array.from(
          document.querySelectorAll(
            'button, [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"]',
          ),
        ) as HTMLElement[];
        for (const el of candidates) {
          const txt = (
            (el.innerText || el.textContent || "") +
            " " +
            (el.getAttribute("aria-label") || "")
          )
            .trim()
            .toLowerCase();
          if (!txt) continue;
          if (kws.some((k) => txt.includes(k))) {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              el.click();
              return txt;
            }
          }
        }
        return null;
      }, keywords);
    };

    // Attempt to click settings/tune button if present
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button")) as HTMLElement[];
      const settingsBtn = btns.find((b) => {
        const label = (
          (b.getAttribute("aria-label") || "") +
          " " +
          (b.innerText || "")
        ).toLowerCase();
        return (
          label.includes("settings") ||
          label.includes("tune") ||
          label.includes("model") ||
          label.includes("cài đặt")
        );
      });
      if (settingsBtn) settingsBtn.click();
    });
    await sleep(600);

    await clickMatchingOption(modelTarget);
    await sleep(400);
    await clickMatchingOption(ratioTarget);
    await sleep(400);
    await page.keyboard.press("Escape").catch(() => {});
  } catch (e: any) {
    console.warn(`⚠️  [GoogleFlow] Could not configure model/ratio automatically: ${e?.message}`);
  }
}

/** Upload reference images to Google Flow (Ingredients / Frames input). */
async function uploadFlowReferenceImages(
  page: any,
  files: string[],
): Promise<number> {
  const validFiles = files.filter((f) => f && fs.existsSync(f));
  if (validFiles.length === 0) return 0;

  let uploaded = 0;
  // Flow supports uploading images via hidden <input type="file"> (often triggered by an Add / + / Ingredients button)
  const triggerAddButton = async () => {
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button")) as HTMLElement[];
      const addBtn = btns.find((b) => {
        const txt = (
          (b.getAttribute("aria-label") || "") +
          " " +
          (b.innerText || "")
        ).toLowerCase();
        return (
          txt.includes("ingredient") ||
          txt.includes("add image") ||
          txt.includes("upload") ||
          txt.includes("add frame") ||
          txt.includes("thêm ảnh") ||
          txt === "+" ||
          txt === "add"
        );
      });
      if (addBtn) addBtn.click();
    });
  };

  // Limit to 3 reference images on Flow for best character consistency without clutter
  const toUpload = validFiles.slice(0, 3);
  for (const filePath of toUpload) {
    try {
      let fileInput = await page.$('input[type="file"]');
      if (!fileInput) {
        await triggerAddButton();
        await sleep(800);
        fileInput = await page.$('input[type="file"]');
      }
      if (!fileInput) {
        console.warn(`⚠️  [GoogleFlow] Không tìm thấy ô upload ảnh cho ${path.basename(filePath)}`);
        break;
      }
      await fileInput.uploadFile(filePath);
      uploaded++;
      console.log(`📎 [GoogleFlow] Đã upload ảnh tham chiếu #${uploaded}: ${path.basename(filePath)}`);
      await sleep(1500);
    } catch (e: any) {
      console.warn(`⚠️  [GoogleFlow] Upload lỗi (${path.basename(filePath)}): ${e?.message}`);
    }
  }
  return uploaded;
}

/** Download video bytes using browser cookies or in-page fetch (handles blob: and signed Google URLs). */
async function downloadFlowVideo(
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
        const blob = await resp.blob();
        if (!blob || blob.size < 20_000) return null;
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
      if (buf.length >= 20_000) {
        fs.writeFileSync(targetPath, buf);
        return true;
      }
    }
  } catch {}

  // 2. Fallback: axios with Chrome cookies
  if (/^https?:\/\//i.test(videoUrl)) {
    try {
      const cookies = await page.cookies(videoUrl).catch(() => []);
      const cookieHeader = cookies.map((c: any) => `${c.name}=${c.value}`).join("; ");
      const resp = await axios.get(videoUrl, {
        responseType: "arraybuffer",
        timeout: 120_000,
        headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
      });
      const buf = Buffer.from(resp.data);
      const ct = String(resp.headers?.["content-type"] || "").toLowerCase();
      if (buf.length >= 20_000 && !ct.includes("text/html")) {
        fs.writeFileSync(targetPath, buf);
        return true;
      }
    } catch {}
  }

  return false;
}

export async function runGoogleFlowAutomation(
  opts: GoogleFlowRunOptions,
): Promise<GoogleFlowResult> {
  const startTime = Date.now();
  const flowModel: FlowModelId = opts.flowModel || "veo-3.1-lite";
  const aspectRatio = opts.aspectRatio || "9:16";
  const durationSeconds = opts.durationSeconds || (flowModel === "omni-flash" ? 10 : 8);
  const estimatedCost = estimateFlowModelCost(flowModel, durationSeconds);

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

  try {
    const pages = await opts.browser.pages();
    page = pages.find((p: any) => isFlowUrl(p.url()));

    if (!page) {
      page = await opts.browser.newPage();
      createdTab = true;
      await page.goto(FLOW_URLS[0], { waitUntil: "domcontentloaded", timeout: 45_000 });
      await sleep(3000);
    } else {
      await page.bringToFront().catch(() => {});
      await sleep(500);
    }

    // Check if redirected to Google Sign-In
    const currentUrl = page.url() || "";
    if (currentUrl.includes("accounts.google.com")) {
      throw new Error(
        "Google Flow yêu cầu đăng nhập tài khoản Google trên Chrome trước khi tạo video.",
      );
    }

    // If on Flow landing/dashboard page, click "New project" / "Create with Flow" if no prompt box is visible yet
    const hasPromptBox = async () => {
      return await page.evaluate(() => {
        const el =
          document.querySelector("textarea") ||
          document.querySelector('[contenteditable="true"][role="textbox"]') ||
          document.querySelector('[contenteditable="true"]');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 80 && r.height > 20;
      });
    };

    if (!(await hasPromptBox())) {
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll("button, a")) as HTMLElement[];
        const newProj = btns.find((b) => {
          const t = ((b.innerText || b.textContent || "") + " " + (b.getAttribute("aria-label") || "")).toLowerCase();
          return (
            t.includes("new project") ||
            t.includes("create with flow") ||
            t.includes("dự án mới") ||
            t.includes("bắt đầu")
          );
        });
        if (newProj) newProj.click();
      });
      await sleep(3500);
    }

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

    // Network interceptor for newly generated MP4
    const interceptedVideoUrls: string[] = [];
    responseListener = (resp: any) => {
      try {
        const url = resp.url() || "";
        const ct = String(resp.headers()?.["content-type"] || "").toLowerCase();
        const isVideo =
          ct.includes("video/mp4") ||
          ct.includes("video/webm") ||
          (/\.mp4(\?|$)/i.test(url) && !url.includes("preview_icon"));
        if (isVideo && resp.status() >= 200 && resp.status() < 400 && !existingVideoUrls.has(url)) {
          if (!interceptedVideoUrls.includes(url)) {
            interceptedVideoUrls.push(url);
          }
        }
      } catch {}
    };
    page.on("response", responseListener);

    // Configure model & aspect ratio
    await configureFlowSettings(page, flowModel, aspectRatio);

    // Upload reference images (if any) + optional voice reference audio for Omni Flash
    const filesToUpload = Array.isArray(opts.uploadFilePath)
      ? opts.uploadFilePath
      : opts.uploadFilePath
        ? [opts.uploadFilePath]
        : [];
    if (filesToUpload.length > 0) {
      await uploadFlowReferenceImages(page, filesToUpload);
    }
    if (flowModel === "omni-flash" && opts.voiceRefPath && fs.existsSync(opts.voiceRefPath)) {
      try {
        const audioInput = await page.$('input[type="file"][accept*="audio"], input[type="file"]');
        if (audioInput) {
          await audioInput.uploadFile(opts.voiceRefPath);
          console.log(`🎙️  [GoogleFlow] Đã đính kèm giọng mẫu cho Omni Flash: ${path.basename(opts.voiceRefPath)}`);
          await sleep(1200);
        }
      } catch (audioErr: any) {
        console.warn(`⚠️  [GoogleFlow] Không thể upload giọng mẫu: ${audioErr?.message}`);
      }
    }

    // Locate prompt input
    const inputSelector = await page.evaluate(() => {
      const candidates = [
        "textarea",
        '[contenteditable="true"][role="textbox"]',
        '[contenteditable="true"]',
      ];
      for (const sel of candidates) {
        const els = Array.from(document.querySelectorAll(sel)) as HTMLElement[];
        for (const el of els) {
          const r = el.getBoundingClientRect();
          if (r.width > 80 && r.height > 20) {
            el.focus();
            return sel;
          }
        }
      }
      return null;
    });

    if (!inputSelector) {
      throw new Error(
        "Không tìm thấy ô nhập prompt trên Google Flow. Hãy mở sẵn một Project trong https://labs.google/flow trên Chrome rồi thử lại.",
      );
    }

    // Clear and fill prompt cleanly
    await page.keyboard.down("Meta").catch(() => {});
    await page.keyboard.press("KeyA").catch(() => {});
    await page.keyboard.up("Meta").catch(() => {});
    await page.keyboard.down("Control").catch(() => {});
    await page.keyboard.press("KeyA").catch(() => {});
    await page.keyboard.up("Control").catch(() => {});
    await page.keyboard.press("Backspace").catch(() => {});
    await sleep(200);

    await page.evaluate((text: string) => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return;
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        const ta = el as HTMLTextAreaElement;
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          "value",
        )?.set;
        if (setter) setter.call(ta, text);
        else ta.value = text;
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        document.execCommand("insertText", false, text);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, opts.prompt);
    await sleep(600);

    // Click Generate / Submit button (or press Enter)
    const clickedSubmit = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button")) as HTMLElement[];
      const submit = btns.find((b) => {
        if ((b as HTMLButtonElement).disabled) return false;
        const txt = (
          (b.getAttribute("aria-label") || "") +
          " " +
          (b.innerText || b.textContent || "")
        )
          .trim()
          .toLowerCase();
        return (
          txt.includes("generate") ||
          txt.includes("create") ||
          txt.includes("submit") ||
          txt.includes("send") ||
          txt.includes("arrow_forward") ||
          txt.includes("tạo")
        );
      });
      if (submit) {
        submit.click();
        return true;
      }
      return false;
    });

    if (!clickedSubmit) {
      await page.keyboard.press("Enter");
    }

    console.log(
      `🎬 [GoogleFlow] Đã gửi prompt Part ${opts.sceneIndex + 1} (${flowModel}, ${aspectRatio}). Đang chờ Google Flow render...`,
    );

    // Poll up to 6 minutes for a new video URL (either network-intercepted or newly rendered <video> element)
    const maxWaitMs = 6 * 60 * 1000;
    const pollStart = Date.now();
    let finalVideoUrl: string | null = null;

    while (Date.now() - pollStart < maxWaitMs) {
      if (interceptedVideoUrls.length > 0) {
        finalVideoUrl = interceptedVideoUrls[interceptedVideoUrls.length - 1];
        break;
      }

      const domVideoUrl: string | null = await page.evaluate((oldUrls: string[]) => {
        const oldSet = new Set(oldUrls);
        const vids = Array.from(document.querySelectorAll("video, video source")) as any[];
        for (let i = vids.length - 1; i >= 0; i--) {
          const src = vids[i].src || vids[i].currentSrc || "";
          if (src && !oldSet.has(src)) {
            return src;
          }
        }
        return null;
      }, Array.from(existingVideoUrls));

      if (domVideoUrl) {
        finalVideoUrl = domVideoUrl;
        break;
      }

      // Check for policy/error toast
      const pageError: string | null = await page.evaluate(() => {
        const alerts = Array.from(
          document.querySelectorAll('[role="alert"], .error, [data-testid*="error"]'),
        ) as HTMLElement[];
        for (const a of alerts) {
          const t = (a.innerText || "").trim();
          if (
            t &&
            /policy|violat|unable to generate|failed|quota|credits|không thể tạo|lỗi/i.test(t)
          ) {
            return t;
          }
        }
        return null;
      });
      if (pageError) {
        throw new Error(`Google Flow báo lỗi: ${pageError.slice(0, 220)}`);
      }

      await sleep(3000);
    }

    if (!finalVideoUrl) {
      throw new Error("Quá thời gian chờ Google Flow render video (6 phút).");
    }

    // Download the rendered video to outputDir with the project's standard filename format
    if (!fs.existsSync(opts.outputDir)) {
      fs.mkdirSync(opts.outputDir, { recursive: true });
    }
    const runId = Date.now();
    const targetFilename = `${opts.productSlug}_part${opts.sceneIndex + 1}_${runId}.mp4`;
    const targetPath = path.join(opts.outputDir, targetFilename);

    const downloaded = await downloadFlowVideo(page, finalVideoUrl, targetPath);
    if (!downloaded || !fs.existsSync(targetPath)) {
      throw new Error("Google Flow đã render xong nhưng không tải được file MP4 về máy.");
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
    return {
      success: false,
      error: err?.message || "Lỗi tạo video trên Google Flow",
      prompt: opts.prompt,
      durationMs: Date.now() - startTime,
    };
  } finally {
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
