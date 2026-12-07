/**
 * Character voices for multi-voice stories: new VieNeu presets mixed from two of the built-in preset voices
 * (weighted speaker embedding, reference codes of the first one). No recording of any real person is added.
 *
 *   bun scripts/voice-blend.ts            write / refresh the presets in voices/trained/vieneu_custom_presets.json
 *   bun scripts/voice-blend.ts --sample   also read one test line with each into out/voice-samples/
 */
import {mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {BLENDS} from "./lib/voice_cast";

const REPO = resolve(import.meta.dir, "..");
const base = JSON.parse(readFileSync(join(REPO, "vendor/VieNeu-TTS/src/vieneu/assets/voices_v3_turbo.json"), "utf8")).presets;
const file = join(REPO, "voices/trained/vieneu_custom_presets.json");
const custom = JSON.parse(readFileSync(file, "utf8"));
const norm = (v: number[]) => Math.hypot(...v);

for (const b of BLENDS) {
  const [a, c] = [base[b.a], base[b.b]];
  if (!a || !c) throw new Error(`Thiếu giọng gốc: ${b.a} / ${b.b}`);
  const mix: number[] = a.speaker_emb.map((x: number, i: number) => x * b.weight + c.speaker_emb[i] * (1 - b.weight));
  // averaging shrinks a vector: bring it back to the usual length so the voice stays as clear as its parents
  const k = (norm(a.speaker_emb) * b.weight + norm(c.speaker_emb) * (1 - b.weight)) / norm(mix);
  custom.presets[b.name] = {
    description: `${b.about} (pha ${b.a} ${Math.round(b.weight * 100)}% + ${b.b})`,
    gender: b.gender,
    region: "Nam",
    style: a.style,
    speaker_emb: mix.map((x) => Math.round(x * k * 1e6) / 1e6),
    codes: a.codes,
  };
}
writeFileSync(file, JSON.stringify(custom));
console.log(`+ ${BLENDS.length} giọng nhân vật: ${BLENDS.map((b) => b.name).join(", ")}`);

if (process.argv.includes("--sample")) {
  const out = join(REPO, "out", "voice-samples");
  mkdirSync(out, {recursive: true});
  const job = join(out, "job.json");
  const line = (name: string) => `Con ơi, nửa đêm rồi, đừng ra ngoài vườn. Nghe ${name.startsWith("Bé") || name.startsWith("Cu") ? "lời con" : "lời tui"} đi.`;
  writeFileSync(job, JSON.stringify({lines: BLENDS.map((b) => line(b.name)), voice: BLENDS[0].name, voices: BLENDS.map((b) => b.name), out, cache: join(REPO, ".cache", "vieneu")}));
  const python = join(REPO, ".venv-vieneu", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
  const r = Bun.spawnSync([python, join(REPO, "scripts/lib/engines/vieneu_bridge.py"), job], {stdout: "inherit", stderr: "inherit", env: {...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1"}});
  if (r.exitCode !== 0) process.exit(r.exitCode ?? 1);
  BLENDS.forEach((b, i) => renameSync(join(out, `line-${i}.wav`), join(out, `${String(i + 1).padStart(2, "0")}-${b.name}.wav`)));
  console.log(readdirSync(out).filter((f) => f.endsWith(".wav")).join("\n"));
}
