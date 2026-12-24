import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

export const AGY_DEFAULT_MODEL = process.env.AGY_MODEL || "gemini-4-neon-high";

type AgyJsonOutput = {
  status?: string;
  response?: string;
  error?: string;
};

export function isAgyEnabled(): boolean {
  return !["0", "false", "off"].includes((process.env.AGY_ENABLED || "true").toLowerCase());
}

export function resolveAgyExecutable(): string {
  if (process.env.AGY_CLI_PATH && existsSync(process.env.AGY_CLI_PATH)) {
    return process.env.AGY_CLI_PATH;
  }
  const home = process.env.USERPROFILE || process.env.HOME || "";
  const binName = process.platform === "win32" ? "agy.exe" : "agy";
  const candidates = [
    process.env.AGY_CLI_PATH,
    home ? path.join(home, ".gemini", "bin", binName) : "",
    "/Users/letrongthien/Downloads/projects/teams_bot_server/.tools/bin/agy",
    "/usr/local/bin/agy",
    "/opt/homebrew/bin/agy",
    binName,
  ].filter(Boolean) as string[];

  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return binName;
}

/**
 * AGY's model list changes (2026-12-11: only Hydrogen; 2026-12-24: Neon, Carbon, Helium, Hydrogen and
 * Claude, no Argon). When a Gemini id is refused, pick an offered Gemini model with the same effort,
 * remember it, and retry — instead of every call failing. Claude ids are not remapped: a Claude
 * request must never silently run on Gemini.
 */
const agyModelAlias = new Map<string, string>();

function pickOfferedModel(requested: string, errorText: string): string | null {
  if (/claude|opus|sonnet|haiku/i.test(requested)) return null;
  const listPart = errorText.split(/Available models:/i)[1];
  if (!listPart) return null;
  const offered = listPart.split(/\n/).map(l => l.trim()).filter(l => /^gemini .*\(.+\)$/i.test(l));
  if (!offered.length) return null;
  const effort = (requested.match(/-(low|medium|high|xhigh)$/i)?.[1] || "low").toLowerCase();
  const family = requested.toLowerCase().match(/neon|carbon|helium|hydrogen/)?.[0];
  const sameEffort = offered.filter(l => l.toLowerCase().endsWith(`(${effort})`));
  // The offered name itself ("Gemini Helium (High)") is always accepted; a made-up id such as
  // "gemini-neon-high" is not.
  return sameEffort.find(l => family && l.toLowerCase().includes(family)) || sameEffort[0] || offered[0];
}

/** Model AGY really ran for `model` (after any alias), for honest labels. */
export function resolvedAgyModel(model: string): string {
  return agyModelAlias.get(model) || model;
}

/** Run one isolated, non-interactive AGY turn (with automatic remap of refused Gemini ids). */
export async function callAgy(
  systemPrompt: string,
  userPrompt: string,
  jsonMode: boolean = false,
  model: string = AGY_DEFAULT_MODEL,
  timeoutMsOverride?: number,
  addDirs?: string[]
): Promise<string> {
  const target = agyModelAlias.get(model) || model;
  try {
    return await callAgyOnce(systemPrompt, userPrompt, jsonMode, target, timeoutMsOverride, addDirs);
  } catch (err: any) {
    const msg = String(err?.message || err);
    if (!/invalid model selection|not recognized as a known model/i.test(msg)) throw err;
    const alt = pickOfferedModel(model, msg);
    if (!alt || alt === target) throw err;
    console.warn(`🔁 [AGY] ${model} is no longer offered by AGY → using ${alt} from now on`);
    agyModelAlias.set(model, alt);
    return await callAgyOnce(systemPrompt, userPrompt, jsonMode, alt, timeoutMsOverride, addDirs);
  }
}

/** Run one isolated, non-interactive AGY turn. Resolves immediately when JSON completes or rejects immediately on error. */
async function callAgyOnce(
  systemPrompt: string,
  userPrompt: string,
  jsonMode: boolean = false,
  model: string = AGY_DEFAULT_MODEL,
  timeoutMsOverride?: number,
  addDirs?: string[]
): Promise<string> {
  if (!isAgyEnabled()) throw new Error("AGY is disabled by AGY_ENABLED");

  const executable = resolveAgyExecutable();
  const lowerModel = model.toLowerCase();
  const isNeon = lowerModel.includes("neon");
  const isHelium = lowerModel.includes("helium");
  const isCarbon = lowerModel.includes("carbon");
  const isOpus = lowerModel.includes("opus");
  const isXHigh = lowerModel.endsWith("-xhigh") || lowerModel.includes("(xhigh)");
  const isHigh = !isXHigh && (lowerModel.endsWith("-high") || lowerModel.includes("(high)"));
  const defaultTimeout = isXHigh
    ? Number(process.env.AGY_XHIGH_TIMEOUT_MS || 600_000) // 10 phút cho Extra High
    : isHigh
    ? Number(process.env.AGY_HIGH_TIMEOUT_MS || 360_000) // 6 phút cho High effort (Neon/Carbon/Helium/Hydrogen High)
    : isOpus
    ? Number(process.env.OPUS_TIMEOUT_MS || 300_000) // 5 phút cho Opus
    : isNeon
    ? Number(process.env.NEON_TIMEOUT_MS || 300_000) // 5 phút cho Neon
    : isCarbon
    ? Number(process.env.CARBON_TIMEOUT_MS || 270_000) // 4.5 phút cho Carbon
    : isHelium
    ? Number(process.env.HELIUM_TIMEOUT_MS || 270_000) // 4.5 phút cho Helium
    : Number(process.env.AGY_TIMEOUT_MS || 240_000); // 4 phút cho các model khác
  const timeoutMs = timeoutMsOverride || defaultTimeout;

  const combinedPrompt = `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}\n\n${
    jsonMode
      ? "Return only one valid JSON value. Do not wrap it in Markdown fences or add commentary."
      : "Return only the requested final answer, without meta commentary."
  }`;

  const cliArgs = [
    "--print",
    combinedPrompt,
    "--model",
    model,
    "--output-format",
    "json",
    "--print-timeout",
    `${Math.max(1, Math.ceil(timeoutMs / 1000))}s`,
    "--disable-slash-commands",
    "--dangerously-skip-permissions",
  ];
  if (Array.isArray(addDirs)) {
    for (const dir of addDirs) {
      if (dir && existsSync(dir)) {
        cliArgs.push("--add-dir", dir);
      }
    }
  }

  return new Promise<string>((resolve, reject) => {
    const child = spawn(
      executable,
      cliArgs,
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    let stdoutStr = "";
    let stderrStr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { child.kill("SIGKILL"); } catch {}
        reject(new Error(`AGY timed out after ${Math.round(timeoutMs / 1000)}s`));
      }
    }, timeoutMs + 10_000);

    function cleanup() {
      clearTimeout(timer);
      try { child.kill("SIGKILL"); } catch {}
    }

    function tryParseOutput(): boolean {
      if (settled) return true;
      const trimmed = stdoutStr.trim();
      const firstBrace = trimmed.indexOf("{");
      const lastBrace = trimmed.lastIndexOf("}");
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        try {
          const jsonStr = trimmed.slice(firstBrace, lastBrace + 1);
          const parsed = JSON.parse(jsonStr) as AgyJsonOutput;
          if (parsed && typeof parsed.status === "string") {
            if (parsed.status === "SUCCESS" && parsed.response?.trim()) {
              settled = true;
              cleanup();
              let resp = parsed.response.trim();
              if (jsonMode) {
                resp = resp.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
                const f = resp.indexOf("{");
                const l = resp.lastIndexOf("}");
                if (f >= 0 && l > f) resp = resp.slice(f, l + 1);
              }
              resolve(resp);
              return true;
            } else if (parsed.status === "ERROR") {
              settled = true;
              cleanup();
              reject(new Error(parsed.error || stderrStr || "AGY returned ERROR status"));
              return true;
            }
          }
        } catch {
          // JSON might still be streaming chunks
        }
      }
      return false;
    }

    child.stdout.on("data", (chunk: Buffer) => {
      stdoutStr += chunk.toString("utf8");
      tryParseOutput();
    });

    child.stderr.on("data", (chunk: Buffer) => {
      const text = chunk.toString("utf8");
      stderrStr += text;
      // Fast error check: quota, rate limit, or fatal failure
      if (!settled && (stderrStr.includes("Individual quota reached") || stderrStr.includes("RESOURCE_EXHAUSTED"))) {
        settled = true;
        cleanup();
        reject(new Error(stderrStr.trim()));
      }
    });

    child.on("close", (code) => {
      if (settled) return;
      if (!tryParseOutput()) {
        settled = true;
        cleanup();
        reject(new Error(`AGY process exited with code ${code}: ${(stderrStr || stdoutStr).trim().slice(0, 500)}`));
      }
    });

    child.on("error", (err) => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(err);
      }
    });
  });
}
