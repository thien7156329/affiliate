/**
 * Who is visible in each scene, also when the prompt only DESCRIBES a character ("the real adult Asian elephant",
 * "the 55-year-old magistrate") and never writes the bible name.
 *
 * The text rules (characterRefMap.ts) find names. An AI reads the scenes once and adds the described ones; it can
 * add, never remove. Its answer is kept per scene in `scenes/cast_text.json`, so only new or edited scenes are asked
 * again. No AI available = the text rules alone, as before.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { buildStoryCast, sceneVisualText, type StoryCast } from "./characterRefMap.js";

const SYSTEM = `You read the scene prompts of one short film and say which story characters the camera SEES in each scene.
You get the character list (name: description) and the scenes. Prompts are in English, names may be Vietnamese, and a prompt often only describes a character
("a real adult Asian elephant", "the 55-year-old magistrate", "the tan pagoda dog") instead of writing the name. Match by species, role, age, clothes and colours.
Rules:
- Use names exactly as in the list. Never invent a character.
- List a character only when they are on screen at some moment of that scene. Not when they are only spoken about, only heard, off-screen, gone, said to be absent, or only drawn on a sign or picture.
- A group (villagers, guards, guests) counts when members of that very group are on screen.
- When two characters fit equally well and the text does not decide, list neither.
Answer with one JSON object only: {"scenes":[{"scene":1,"visible":["<name>"]}]}`;

const AI_TIMEOUT_MS = 120_000;
const RETRY_AFTER_MS = 15 * 60_000;
let failedAt = 0;
const running = new Map<string, Promise<Record<number, string[]>>>();

export function parseCastAnswer(text: string, names: string[], scenes: number[]): Record<number, string[]> | null {
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  let j: any;
  try {
    j = JSON.parse(text.slice(s, e + 1));
  } catch {
    return null;
  }
  if (!Array.isArray(j?.scenes)) return null;
  const norm = (x: unknown) => String(x || "").normalize("NFC").trim().toLowerCase();
  const out: Record<number, string[]> = {};
  for (const row of j.scenes) {
    const scene = Number(row?.scene);
    if (!scenes.includes(scene) || !Array.isArray(row.visible)) continue;
    out[scene] = names.filter((n) => row.visible.some((v: unknown) => norm(v) === norm(n)));
  }
  // An answer that skips scenes would be stored as "nobody there"
  return scenes.every((n) => out[n]) ? out : null;
}

async function askAi(cast: StoryCast, scenes: { scene: number; text: string }[]): Promise<Record<number, string[]>> {
  const { askReviewer } = await import("./videoReviewAgent.js");
  const names = cast.characters.map((c) => c.name);
  const user = `CHARACTERS:\n${cast.characters.map((c) => `- ${c.name}: ${c.desc.slice(0, 220) || "(no description)"}`).join("\n")}\n\nSCENES:\n${scenes
    .map((s) => `Scene ${s.scene}: ${s.text}`)
    .join("\n\n")}`;
  const numbers = scenes.map((s) => s.scene);
  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("quá 2 phút")), AI_TIMEOUT_MS).unref());
  const answer = await Promise.race([askReviewer(SYSTEM, user, [], (t) => parseCastAnswer(t, names, numbers)), timeout]);
  if (!answer.value) throw new Error(answer.errors.join(" | ") || "không có câu trả lời");
  return answer.value;
}

/** `buildStoryCast` + characters who are only described. Never throws. */
export async function resolveStoryCast(
  input: { prompts: string[]; dialogues?: string[]; bible?: unknown },
  scenesDir: string,
): Promise<StoryCast> {
  const cast = buildStoryCast(input);
  if (!cast.isStory) return cast;
  const bibleKey = cast.characters.map((c) => `${c.name}:${c.desc}`).join("\n");
  const scenes = input.prompts
    .map((p, i) => ({ scene: i + 1, text: sceneVisualText(p).trim() }))
    .filter((s) => s.text)
    .map((s) => ({ ...s, hash: crypto.createHash("sha1").update(`${bibleKey}\n#\n${s.text}`).digest("hex").slice(0, 16) }));

  const file = path.join(scenesDir, "cast_text.json");
  let stored: Record<string, string[]> = {};
  try {
    stored = JSON.parse(fs.readFileSync(file, "utf8")) || {};
  } catch {}

  const missing = scenes.filter((s) => !Array.isArray(stored[s.hash]));
  if (missing.length && Date.now() - failedAt > RETRY_AFTER_MS) {
    const key = missing.map((s) => s.hash).join();
    try {
      let job = running.get(key);
      if (!job) {
        console.log(`🧭 [CastMap] AI đọc ${missing.length} cảnh để tìm nhân vật chỉ được tả, không gọi tên...`);
        job = askAi(cast, missing).finally(() => running.delete(key));
        running.set(key, job);
      }
      const found = await job;
      for (const s of missing) stored[s.hash] = found[s.scene];
      // keep only the scenes of the current script
      stored = Object.fromEntries(scenes.filter((s) => stored[s.hash]).map((s) => [s.hash, stored[s.hash]]));
      fs.mkdirSync(scenesDir, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(stored, null, 2));
    } catch (e: any) {
      failedAt = Date.now();
      console.warn(`⚠️ [CastMap] AI không đọc được kịch bản (${e.message}) → chỉ tìm theo tên nhân vật`);
    }
  }

  const isGroup = (n: string) => Boolean(cast.characters.find((c) => c.name === n)?.group);
  for (const s of scenes) {
    const extra = (stored[s.hash] || []).filter((n) => !cast.byScene[s.scene - 1].includes(n));
    if (!extra.length) continue;
    const all = [...cast.byScene[s.scene - 1], ...extra];
    cast.byScene[s.scene - 1] = [...all.filter((n) => !isGroup(n)), ...all.filter(isGroup)];
    console.log(`🧭 [CastMap] Cảnh ${s.scene}: thêm ${extra.join(", ")} (prompt chỉ tả, không gọi tên)`);
  }
  return cast;
}
