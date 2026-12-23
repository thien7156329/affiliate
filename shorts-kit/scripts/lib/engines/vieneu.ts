import {existsSync, renameSync} from "node:fs";
import {join} from "node:path";
import {must} from "../proc";
import {p} from "../paths";
import type {Engine} from "./types";
import {resolveVoice} from "./voice_clones";

/**
 * VieNeu-TTS (https://github.com/pnnbao97/VieNeu-TTS): Vietnamese voices,
 * offline on CPU, Apache-2.0 code and weights, 48 kHz. Runs through a small
 * Python bridge (vieneu_bridge.py) that loads the model once and reads one
 * line per file, like `say`. No word timestamps: words are spread over the
 * line, as with `say` and `edge`.
 *
 * Setup once:
 *   uv venv --python 3.12 .venv-vieneu && uv pip install --python .venv-vieneu/bin/python vieneu
 * The first run downloads the model (~600 MB) into .cache/vieneu/.
 *
 * narration.json voice:
 *   "voice": a preset name ("Thiện Minh", "Mai Anh", ...) or a path to a 3-8 s
 *            reference .wav to clone (only voices you have the right to use);
 *   "model": "v3turbo" (default) or "v3nano".
 * List presets: .venv-vieneu/bin/python scripts/lib/engines/vieneu_bridge.py --voices
 * Watermark: VieNeu adds an inaudible AI-audio watermark (Perth) only when
 * installed as `vieneu[watermark]`; the plain install above adds none.
 */
const python = () => {
  if (process.env.VIENEU_PYTHON) return process.env.VIENEU_PYTHON;
  const venv = p(".venv-vieneu", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
  return existsSync(venv) ? venv : "python3";
};

export const vieneu: Engine = {
  name: "vieneu",
  defaultVoice: "Thiện Minh",
  synth: async (lines, voice, work) => {
    const job = join(work, "vieneu-job.json");
    await Bun.write(
      job,
      JSON.stringify({
        lines: lines.map((l) => l.spoken),
        voice: resolveVoice(voice.voice ?? vieneu.defaultVoice),
        // per-line character voices (multi-voice stories); null → the narrator voice
        voices: lines.map((l) => resolveVoice(l.voice) ?? null),
        mode: voice.model ?? "",
        out: work,
        cache: p(".cache", "vieneu"),
      }),
    );
    try {
      // model load + first-run download + every line: allow up to 3h for 1000+ line novels on CPU
      await must(python(), [p("scripts/lib/engines/vieneu_bridge.py"), job], {timeoutMs: 180 * 60_000, inherit: true});
    } catch (e) {
      const msg = (e as Error).message;
      throw new Error(
        /ENOENT|No module named/.test(msg)
          ? "VieNeu is not installed. Run: uv venv --python 3.12 .venv-vieneu && uv pip install --python .venv-vieneu/bin/python vieneu"
          : msg,
      );
    }
    // Narrator pitch (voice.pitch < 1 = deeper): shift pitch, keep length, add a little chest (in place).
    const pitch = Number(voice.pitch) || 1;
    if (Math.abs(pitch - 1) > 0.01) {
      for (const [i, l] of lines.entries()) {
        if (l.voice || l.fx) continue;
        const f = join(work, `line-${i}.wav`);
        const tmp = join(work, `line-${i}.pitch.wav`);
        await must("ffmpeg", [
          "-y", "-v", "error", "-i", f, "-af",
          `asetrate=48000*${pitch},aresample=48000,atempo=${(1 / pitch).toFixed(4)},equalizer=f=120:t=q:w=1:g=${pitch < 1 ? 3 : 0}`,
          tmp,
        ]);
        renameSync(tmp, f);
      }
    }
    // Keep elder/child voices clean without asetrate/atempo formant warping (which makes Vietnamese syllables slur/muffle).
    const AGE_FX: Record<string, string> = {
      elder: "equalizer=f=180:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.2:g=-1.5",
      child: "equalizer=f=2400:t=q:w=1.2:g=2",
    };
    for (const [i, l] of lines.entries()) {
      const chain = l.fx ? AGE_FX[l.fx] : undefined;
      if (!chain) continue;
      const f = join(work, `line-${i}.wav`);
      const tmp = join(work, `line-${i}.age.wav`);
      await must("ffmpeg", ["-y", "-v", "error", "-i", f, "-af", chain, tmp]);
      renameSync(tmp, f);
    }
    // "ghost" lines: clean airy hall echo + slight warmth without asetrate pitch-warp so every word stays crisp.
    for (const [i, l] of lines.entries()) {
      if (l.fx !== "ghost") continue;
      const f = join(work, `line-${i}.wav`);
      const tmp = join(work, `line-${i}.ghost.wav`);
      await must("ffmpeg", [
        "-y", "-v", "error", "-i", f, "-af",
        "equalizer=f=220:t=q:w=1.2:g=2,aecho=0.85:0.75:95|210:0.28|0.15,apad=pad_dur=0.45",
        tmp,
      ]);
      renameSync(tmp, f);
    }
    return lines.map((_, i) => ({file: join(work, `line-${i}.wav`), lines: [{start: 0, end: Number.POSITIVE_INFINITY, words: null}]}));
  },
};
