/**
 * flowQuotaService.ts — Monthly Google Flow credit/token usage tracker & hard cap
 * with real-time AWS S3 cross-machine sync (`s3://<bucket>/db-sync/flow_credits_usage.json`).
 *
 * - Merges usage entries across machines (Mac + Windows) by unique entry `id` so
 *   counts from both machines are accurately summed with zero double-counting.
 * - Hard monthly cap: 6,000 credits/month (configurable via FLOW_MONTHLY_CREDIT_LIMIT).
 * - Automatically resets to 0 when a new calendar month (YYYY-MM) begins.
 */

import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { fileURLToPath } from "url";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const USAGE_FILE = path.join(DATA_DIR, "flow_credits_usage.json");

const S3_SYNC_PREFIX = (process.env.DB_SYNC_PREFIX || "db-sync/").replace(/\/?$/, "/");
const S3_FLOW_QUOTA_KEY = `${S3_SYNC_PREFIX}flow_credits_usage.json`;

export const DEFAULT_FLOW_MONTHLY_LIMIT = 6000;

export type FlowModelId = "veo-3.1-lite" | "omni-flash";

export interface FlowUsageEntry {
  id: string;
  at: string;
  machine: string;
  credits: number;
  model: FlowModelId | string;
  productSlug?: string;
  sceneIndex?: number;
  source: "measured" | "estimated";
}

interface StoredFlowMonth {
  month: string; // YYYY-MM (local time)
  used: number;
  accountBalance?: number | null;
  lastUpdatedAt: string | null;
  history: FlowUsageEntry[];
}

export interface FlowQuotaStatus {
  month: string;
  used: number;
  limit: number;
  remaining: number;
  percent: number;
  blocked: boolean;
  resetDate: string; // YYYY-MM-01 (next month)
  accountBalance: number | null;
  lastUpdatedAt: string | null;
  renderCount: number;
  syncedWithS3: boolean;
  byMachine: Record<string, number>;
}

let _s3Client: S3Client | null = null;
let _s3Bucket = "";

export function initFlowQuotaSync(opts: { s3Client: S3Client; s3Bucket: string }): void {
  _s3Client = opts.s3Client;
  _s3Bucket = opts.s3Bucket;
  // Non-blocking initial sync on startup
  void syncFlowQuotaWithS3().catch(() => {});
}

function isS3Enabled(): boolean {
  if (["1", "true", "yes"].includes((process.env.DISABLE_DB_SYNC || "").toLowerCase())) {
    return false;
  }
  return Boolean(_s3Client && _s3Bucket);
}

export function getFlowMonthlyLimit(): number {
  const raw = Number(process.env.FLOW_MONTHLY_CREDIT_LIMIT);
  if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
  return DEFAULT_FLOW_MONTHLY_LIMIT;
}

export function estimateFlowModelCost(
  model: FlowModelId | string = "veo-3.1-lite",
  durationSeconds: number = 8,
): number {
  if (model === "omni-flash") {
    const perSec = Number(process.env.FLOW_COST_OMNI_PER_SEC);
    const rate = Number.isFinite(perSec) && perSec > 0 ? perSec : 3; // 720p = 3 credits/sec
    const secs = Math.max(3, Math.min(15, Math.round(durationSeconds || 10)));
    return secs * rate;
  }
  // Google AI Ultra: Veo 3.1 Lite = 5 credits/clip (override via FLOW_COST_VEO_LITE=10 for Pro/Free)
  const veoCost = Number(process.env.FLOW_COST_VEO_LITE);
  return Number.isFinite(veoCost) && veoCost > 0 ? veoCost : 5;
}

/** Local calendar month key: YYYY-MM */
export function getCurrentMonthKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** First day of next local month: YYYY-MM-01 */
export function getNextMonthResetDate(now: Date = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

function createFreshMonth(month: string): StoredFlowMonth {
  return {
    month,
    used: 0,
    accountBalance: null,
    lastUpdatedAt: null,
    history: [],
  };
}

function normalizeEntries(entries: any[]): FlowUsageEntry[] {
  const map = new Map<string, FlowUsageEntry>();
  for (const raw of entries || []) {
    if (!raw || typeof raw.credits !== "number" || !Number.isFinite(raw.credits)) continue;
    const id =
      typeof raw.id === "string" && raw.id
        ? raw.id
        : `${raw.at || ""}|${raw.machine || "local"}|${raw.productSlug || ""}|${raw.sceneIndex ?? ""}|${raw.credits}`;
    if (!map.has(id)) {
      map.set(id, {
        id,
        at: typeof raw.at === "string" ? raw.at : new Date().toISOString(),
        machine: typeof raw.machine === "string" && raw.machine ? raw.machine : "unknown",
        credits: Math.max(0, Math.round(raw.credits)),
        model: typeof raw.model === "string" ? raw.model : "veo-3.1-lite",
        productSlug: typeof raw.productSlug === "string" ? raw.productSlug : undefined,
        sceneIndex: typeof raw.sceneIndex === "number" ? raw.sceneIndex : undefined,
        source: raw.source === "measured" ? "measured" : "estimated",
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.at.localeCompare(b.at));
}

function saveStore(data: StoredFlowMonth): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmp = `${USAGE_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmp, USAGE_FILE);
}

function loadCurrentMonthStore(now: Date = new Date()): StoredFlowMonth {
  const curMonth = getCurrentMonthKey(now);
  if (!fs.existsSync(USAGE_FILE)) {
    const fresh = createFreshMonth(curMonth);
    try {
      saveStore(fresh);
    } catch {}
    return fresh;
  }
  try {
    const raw = fs.readFileSync(USAGE_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoredFlowMonth>;
    if (parsed && parsed.month === curMonth) {
      const history = normalizeEntries(Array.isArray(parsed.history) ? parsed.history : []);
      const summed = history.reduce((acc, e) => acc + e.credits, 0);
      const used = history.length > 0 ? summed : Math.max(0, Math.round(Number(parsed.used) || 0));
      return {
        month: curMonth,
        used,
        accountBalance:
          typeof parsed.accountBalance === "number" ? parsed.accountBalance : null,
        lastUpdatedAt: typeof parsed.lastUpdatedAt === "string" ? parsed.lastUpdatedAt : null,
        history,
      };
    }
    // Month rolled over → auto-reset to 0 for the new month
    const fresh = createFreshMonth(curMonth);
    if (typeof parsed?.accountBalance === "number") {
      fresh.accountBalance = parsed.accountBalance;
    }
    saveStore(fresh);
    return fresh;
  } catch {
    const fresh = createFreshMonth(curMonth);
    try {
      saveStore(fresh);
    } catch {}
    return fresh;
  }
}

async function readRemoteStore(): Promise<StoredFlowMonth | null> {
  if (!isS3Enabled() || !_s3Client) return null;
  try {
    const resp = await _s3Client.send(
      new GetObjectCommand({ Bucket: _s3Bucket, Key: S3_FLOW_QUOTA_KEY }),
    );
    if (!resp.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of resp.Body as any) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    const text = Buffer.concat(chunks).toString("utf-8");
    const parsed = JSON.parse(text) as Partial<StoredFlowMonth>;
    if (!parsed || typeof parsed.month !== "string") return null;
    return {
      month: parsed.month,
      used: Math.max(0, Math.round(Number(parsed.used) || 0)),
      accountBalance:
        typeof parsed.accountBalance === "number" ? parsed.accountBalance : null,
      lastUpdatedAt: typeof parsed.lastUpdatedAt === "string" ? parsed.lastUpdatedAt : null,
      history: normalizeEntries(Array.isArray(parsed.history) ? parsed.history : []),
    };
  } catch (err: any) {
    if (err?.name === "NoSuchKey" || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    console.warn(`⚠️  [FlowQuota] S3 read failed (using local): ${err?.message}`);
    return null;
  }
}

async function writeRemoteStore(store: StoredFlowMonth): Promise<boolean> {
  if (!isS3Enabled() || !_s3Client) return false;
  try {
    await _s3Client.send(
      new PutObjectCommand({
        Bucket: _s3Bucket,
        Key: S3_FLOW_QUOTA_KEY,
        Body: JSON.stringify(store, null, 2),
        ContentType: "application/json",
      }),
    );
    return true;
  } catch (err: any) {
    console.warn(`⚠️  [FlowQuota] S3 write failed: ${err?.message}`);
    return false;
  }
}

/** Pull remote S3 store, merge per-entry with local store for current month, and push if changed. */
export async function syncFlowQuotaWithS3(now: Date = new Date()): Promise<StoredFlowMonth> {
  const curMonth = getCurrentMonthKey(now);
  const local = loadCurrentMonthStore(now);
  if (!isS3Enabled()) return local;

  const remote = await readRemoteStore();
  if (!remote || remote.month !== curMonth) {
    // Either no remote file yet or remote is from an older month → push current month
    await writeRemoteStore(local);
    return local;
  }

  const mergedHistory = normalizeEntries([...remote.history, ...local.history]);
  const mergedUsed = mergedHistory.reduce((acc, e) => acc + e.credits, 0);
  const latestUpdatedAt =
    [local.lastUpdatedAt, remote.lastUpdatedAt].filter(Boolean).sort().pop() || null;

  const localNewerBal =
    local.lastUpdatedAt && (!remote.lastUpdatedAt || local.lastUpdatedAt >= remote.lastUpdatedAt);
  const mergedBalance = localNewerBal
    ? (local.accountBalance ?? remote.accountBalance ?? null)
    : (remote.accountBalance ?? local.accountBalance ?? null);

  const merged: StoredFlowMonth = {
    month: curMonth,
    used: mergedUsed,
    accountBalance: mergedBalance,
    lastUpdatedAt: latestUpdatedAt,
    history: mergedHistory,
  };

  if (
    merged.used !== local.used ||
    merged.history.length !== local.history.length ||
    merged.accountBalance !== local.accountBalance
  ) {
    saveStore(merged);
  }
  if (merged.history.length > remote.history.length || merged.used !== remote.used) {
    await writeRemoteStore(merged);
  }
  return merged;
}

function buildStatus(store: StoredFlowMonth, now: Date = new Date()): FlowQuotaStatus {
  const limit = getFlowMonthlyLimit();
  const used = Math.max(0, Math.round(store.used));
  const remaining = Math.max(0, limit - used);
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 1000) / 10) : 100;
  const byMachine: Record<string, number> = {};
  for (const e of store.history) {
    const m = e.machine || "unknown";
    byMachine[m] = (byMachine[m] || 0) + e.credits;
  }
  return {
    month: store.month,
    used,
    limit,
    remaining,
    percent,
    blocked: used >= limit,
    resetDate: getNextMonthResetDate(now),
    accountBalance: store.accountBalance ?? null,
    lastUpdatedAt: store.lastUpdatedAt,
    renderCount: store.history.length,
    syncedWithS3: isS3Enabled(),
    byMachine,
  };
}

export function getFlowQuotaStatus(now: Date = new Date()): FlowQuotaStatus {
  return buildStatus(loadCurrentMonthStore(now), now);
}

export async function getFlowQuotaStatusSynced(now: Date = new Date()): Promise<FlowQuotaStatus> {
  const merged = await syncFlowQuotaWithS3(now);
  return buildStatus(merged, now);
}

export function checkFlowQuotaAvailable(
  estimatedCost: number = 0,
  now: Date = new Date(),
): { allowed: boolean; status: FlowQuotaStatus; error?: string } {
  const status = getFlowQuotaStatus(now);
  if (status.blocked || status.used + Math.max(0, estimatedCost) > status.limit) {
    return {
      allowed: false,
      status: { ...status, blocked: true },
      error: `Đã đạt giới hạn Google Flow tháng ${status.month} (${status.used.toLocaleString("vi-VN")}/${status.limit.toLocaleString("vi-VN")} credits trên tất cả các máy). Không thể tạo thêm bằng Google Flow — sẽ tự reset vào ${status.resetDate} (bạn có thể chuyển sang chế độ Gemini Web).`,
    };
  }
  return { allowed: true, status };
}

export async function checkFlowQuotaAvailableSynced(
  estimatedCost: number = 0,
  now: Date = new Date(),
): Promise<{ allowed: boolean; status: FlowQuotaStatus; error?: string }> {
  const status = await getFlowQuotaStatusSynced(now);
  if (status.blocked || status.used + Math.max(0, estimatedCost) > status.limit) {
    return {
      allowed: false,
      status: { ...status, blocked: true },
      error: `Đã đạt giới hạn Google Flow tháng ${status.month} (${status.used.toLocaleString("vi-VN")}/${status.limit.toLocaleString("vi-VN")} credits trên tất cả các máy). Không thể tạo thêm bằng Google Flow — sẽ tự reset vào ${status.resetDate} (bạn có thể chuyển sang chế độ Gemini Web).`,
    };
  }
  return { allowed: true, status };
}

export async function recordFlowCreditUsage(params: {
  credits: number;
  model: FlowModelId | string;
  productSlug?: string;
  sceneIndex?: number;
  source?: "measured" | "estimated";
  accountBalance?: number | null;
}): Promise<FlowQuotaStatus> {
  const now = new Date();
  // Pull & merge latest from S3 first so we never overwrite another machine's usage
  const store = await syncFlowQuotaWithS3(now);
  const spent = Math.max(0, Math.round(params.credits));
  const entry: FlowUsageEntry = {
    id: `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
    at: now.toISOString(),
    machine: os.hostname(),
    credits: spent,
    model: params.model,
    productSlug: params.productSlug,
    sceneIndex: params.sceneIndex,
    source: params.source || "estimated",
  };
  store.history.push(entry);
  store.used = store.history.reduce((acc, e) => acc + e.credits, 0);
  if (typeof params.accountBalance === "number" && Number.isFinite(params.accountBalance)) {
    store.accountBalance = Math.max(0, Math.round(params.accountBalance));
  }
  store.lastUpdatedAt = entry.at;
  saveStore(store);
  await writeRemoteStore(store);
  return buildStatus(store, now);
}

export function updateFlowAccountBalance(balance: number): FlowQuotaStatus {
  const now = new Date();
  const store = loadCurrentMonthStore(now);
  if (Number.isFinite(balance) && balance >= 0) {
    store.accountBalance = Math.round(balance);
    store.lastUpdatedAt = now.toISOString();
    saveStore(store);
  }
  return buildStatus(store, now);
}
