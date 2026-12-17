/**
 * Claude as the scriptwriter through the local Claude Code CLI (headless `claude -p`).
 *
 * Added 2026-12-11 at the user's request: AGY no longer offers Claude, and its Gemini quota can run
 * out. The call runs with no tools, no MCP servers, no slash commands, no saved session, in an empty
 * temp folder (so no project CLAUDE.md is read). It uses the user's own Claude plan.
 *
 * Env: CLAUDE_CODE_ENABLED (default true), CLAUDE_CODE_PATH, CLAUDE_CODE_TIMEOUT_MS (default 15 min).
 */
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export function resolveClaudeCodeExecutable(): string | null {
  const home = process.env.HOME || process.env.USERPROFILE || "";
  const bin = process.platform === "win32" ? "claude.exe" : "claude";
  const candidates = [
    process.env.CLAUDE_CODE_PATH,
    home ? path.join(home, ".local", "bin", bin) : "",
    home ? path.join(home, ".claude", "local", bin) : "",
    "/opt/homebrew/bin/claude",
    "/usr/local/bin/claude",
  ].filter(Boolean) as string[];
  return candidates.find((c) => existsSync(c)) || null;
}

export function isClaudeCodeEnabled(): boolean {
  if (["0", "false", "off"].includes((process.env.CLAUDE_CODE_ENABLED || "true").toLowerCase())) return false;
  return resolveClaudeCodeExecutable() !== null;
}

export function isClaudeModelId(model?: string): boolean {
  return /claude|opus|sonnet|haiku|fable/i.test(model || "");
}

/** "claude-opus-5-5-medium" → { model: "opus", effort: "medium" } */
function toCliModel(modelId: string): { model: string; effort?: string } {
  const lower = modelId.toLowerCase();
  const model = lower.includes("sonnet") ? "sonnet" : lower.includes("haiku") ? "haiku" : lower.includes("fable") ? "fable" : "opus";
  const effort = lower.match(/-(low|medium|med|high|xhigh|max)$/)?.[1];
  return { model, effort: effort === "med" ? "medium" : effort };
}

export async function callClaudeCode(
  systemPrompt: string,
  userPrompt: string,
  modelId: string,
  jsonMode: boolean = false,
  opts: { imagePaths?: string[] } = {}
): Promise<string> {
  const exe = resolveClaudeCodeExecutable();
  if (!exe) throw new Error("Claude Code CLI not found (set CLAUDE_CODE_PATH)");
  const timeoutMs = Number(process.env.CLAUDE_CODE_TIMEOUT_MS || 15 * 60 * 1000);
  const { model, effort } = toCliModel(modelId);

  // Empty working folder: Claude Code must not pick up this repo's CLAUDE.md / AGENTS.md
  const baseDir = path.join(os.tmpdir(), "affiliate-claude-code");
  mkdirSync(baseDir, { recursive: true });
  // With images: a fresh folder holding only copies of those images, and the Read tool only (to look at them)
  const images = (opts.imagePaths || []).filter((p) => p && existsSync(p));
  const cwd = images.length > 0 ? mkdtempSync(path.join(baseDir, "img-")) : baseDir;
  const localImages = images.map((p, i) => {
    const dest = path.join(cwd, `image_${i + 1}${path.extname(p) || ".jpg"}`);
    copyFileSync(p, dest);
    return dest;
  });

  const args = [
    "-p",
    "--model", model,
    "--output-format", "json",
    "--system-prompt", systemPrompt,
    "--tools", localImages.length > 0 ? "Read" : "",
    ...(localImages.length > 0 ? ["--allowedTools", "Read"] : []),
    "--strict-mcp-config",
    "--disable-slash-commands",
    "--no-session-persistence",
  ];
  if (effort) args.push("--effort", effort);

  const imageNote = localImages.length > 0
    ? `\n\nLook at these image files with the Read tool before answering (read each one; do not use any other tool):\n${localImages.map((p) => `- ${p}`).join("\n")}`
    : "";
  const input = `${userPrompt}${imageNote}\n\n${
    jsonMode
      ? "Return only one valid JSON value. Do not wrap it in Markdown fences or add commentary."
      : "Return only the requested final answer, without meta commentary."
  }`;

  return new Promise<string>((resolve, reject) => {
    const child = spawn(exe, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (localImages.length > 0) {
        try { rmSync(cwd, { recursive: true, force: true }); } catch {}
      }
      fn();
    };
    const timer = setTimeout(() => {
      try { child.kill("SIGKILL"); } catch {}
      finish(() => reject(new Error(`Claude Code timed out after ${Math.round(timeoutMs / 1000)}s`)));
    }, timeoutMs);

    child.stdout.on("data", (c: Buffer) => { out += c.toString("utf8"); });
    child.stderr.on("data", (c: Buffer) => { err += c.toString("utf8"); });
    child.on("error", (e) => finish(() => reject(e)));
    child.on("close", (code) => finish(() => {
      const start = out.indexOf("{");
      const end = out.lastIndexOf("}");
      let parsed: any = null;
      if (start >= 0 && end > start) {
        try { parsed = JSON.parse(out.slice(start, end + 1)); } catch {}
      }
      if (!parsed) {
        reject(new Error(`Claude Code exited with code ${code}: ${(err || out).trim().slice(0, 400)}`));
        return;
      }
      if (parsed.is_error || (parsed.subtype && parsed.subtype !== "success")) {
        reject(new Error(`Claude Code error: ${String(parsed.result || parsed.subtype || "unknown").slice(0, 400)}`));
        return;
      }
      let text = String(parsed.result || "").trim();
      if (!text) {
        reject(new Error("Claude Code returned an empty answer"));
        return;
      }
      if (jsonMode) {
        text = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      }
      if (parsed.stop_reason === "max_tokens") {
        console.warn("⚠️ [ClaudeCode] answer hit max_tokens — the debate will ask for the missing scenes");
      }
      resolve(text);
    }));

    child.stdin.write(input);
    child.stdin.end();
  });
}
