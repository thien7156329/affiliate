/**
 * `bun scripts/add-ending.ts <video-id> [--next="hai"] [--next-title="PHẦN 2"]`
 *
 * Adds the spoken ending to a finished story video: thanks for listening, and "to be continued" when --next is given.
 * Only the NEW line is synthesised; every line already recorded is kept from the cache.
 * New stories get this from the studio (scripts/lib/ai_studio.ts, endCard); this is for videos made without it.
 *
 * Changes narration.json, World.tsx, beats.json, Video.tsx, then runs `bun run tts` to rebuild voice.mp3 / voice.json.
 */
import {cpSync, existsSync, readFileSync, renameSync, writeFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {join} from "node:path";
import {ENGINES} from "./lib/engines";
import {engineKey, flatLines, loadNarration} from "./lib/narration";
import {cacheDir, die, ensureDir, flag, videoArg, videoDir} from "./lib/paths";

const id = videoArg("bun scripts/add-ending.ts <id> [--next=hai --next-title=\"PHẦN 2\"]");
const next = flag("next");
const nextTitle = flag("next-title") ?? "PHẦN SAU";
const text = next
  ? `Cảm ơn các bạn đã lắng nghe. Câu chuyện còn tiếp, mời các bạn đón xem phần ${next} trên Mây TV.`
  : "Câu chuyện đến đây là hết. Cảm ơn các bạn đã lắng nghe, hẹn gặp lại trong câu chuyện sau trên Mây TV.";
const card = next
  ? {title: "CÒN TIẾP…", sub: `Cảm ơn bạn đã lắng nghe · Đón xem ${nextTitle} trên Mây TV`}
  : {title: "CẢM ƠN BẠN ĐÃ LẮNG NGHE", sub: "Hẹn gặp lại trong câu chuyện sau trên Mây TV"};

const dir = videoDir(id);
const file = (f: string) => join(dir, f);
const narration = JSON.parse(readFileSync(file("narration.json"), "utf8"));
const last = narration.scenes.at(-1);
if (/(cảm ơn các bạn|còn tiếp)/iu.test(last.lines.at(-1).text)) die(`${id} already has an ending`);

const before = loadNarration(id);
const oldDir = join(cacheDir(id), engineKey(before));
const oldCount = flatLines(before).length;
if (!existsSync(join(oldDir, "segments.json"))) die("no cached reading: run `bun run tts` first");

// read everything we are going to change before writing anything
const HEAD = "const ACTS: StickmanSceneAct[] = ";
const world = readFileSync(file("World.tsx"), "utf8").replace(/\r\n/g, "\n");
const a = world.indexOf(HEAD) + HEAD.length;
const b = world.indexOf("\n];", a) + 2;
const acts = JSON.parse(world.slice(a, b));
const act = acts.find((x: any) => x.id === last.id) ?? die(`no act "${last.id}" in World.tsx`);
const video = readFileSync(file("Video.tsx"), "utf8").replace(/\r\n/g, "\n");
if (video.includes("ContinueCard")) die("Video.tsx already has an end card");
if (video.split("watermark={CHANNEL_NAME}\n").length !== 2) die("Video.tsx: watermark line not found");

// 1. script
last.lines.at(-1).holdAfter = 1.2;
last.lines.push({text});
narration.pronounce = {...(narration.pronounce ?? {}), TV: "ti vi"};
for (const f of ["narration.json", "World.tsx", "Video.tsx", "beats.json", "voice.json"]) if (existsSync(file(f))) cpSync(file(f), file(`${f}.before-ending`));
writeFileSync(file("narration.json"), `${JSON.stringify(narration, null, 2)}\n`);

// 2. picture: the last scene stays, quiet, behind the card
const {speak: _s, sfx: _x, camera: _c, card: _k, note: _n, ...calm} = structuredClone(act.lineBeats.at(-1));
for (const c of Object.values(calm) as any[]) if (c && typeof c === "object") for (const k of ["speak", "motion", "enter", "exit", "lead"]) delete c[k];
act.lineBeats.push({...calm, tension: 0});
writeFileSync(file("World.tsx"), world.slice(0, a) + JSON.stringify(acts, null, 2) + world.slice(b));
if (existsSync(file("beats.json"))) {
  const sb = JSON.parse(readFileSync(file("beats.json"), "utf8"));
  const e = sb.beats.at(-1);
  sb.beats.push({...e, i: sb.beats.length, speaker: null, see: "end card"});
  writeFileSync(file("beats.json"), `${JSON.stringify(sb, null, 1)}\n`);
}
writeFileSync(
  file("Video.tsx"),
  video
    .replace(/^import \{CHANNEL_NAME/m, 'import {ContinueCard} from "../../shared/frame/ContinueCard";\nimport {CHANNEL_NAME')
    .replace(
      "watermark={CHANNEL_NAME}\n",
      `watermark={CHANNEL_NAME}\n    overlay={<ContinueCard from={Math.round((VOICE.lines[VOICE.lines.length - 1]?.start ?? 0) * FPS)} title=${JSON.stringify(card.title)} sub=${JSON.stringify(card.sub)} />}\n`,
    ),
);

// 3. voice: only the new line
const after = loadNarration(id);
const lines = flatLines(after);
const line = lines.at(-1)!;
const tmp = ensureDir(join(cacheDir(id), "ending"));
const engine = ENGINES[after.voice.engine];
const [seg] = await engine.synth([{scene: line.scene, index: line.index, spoken: line.spoken, voice: line.voice, fx: line.fx}], {...after.voice, voice: after.voice.voice ?? engine.defaultVoice}, tmp);
const newDir = join(cacheDir(id), engineKey(after));
renameSync(oldDir, newDir);
const wav = join(newDir, `line-${oldCount}.wav`);
cpSync(seg.file, wav);
const manifest = JSON.parse(readFileSync(join(newDir, "segments.json"), "utf8"));
for (const s of manifest) s.file = join(newDir, s.file.split(/[\\/]/).pop());
manifest.push({...seg, file: wav});
writeFileSync(join(newDir, "segments.json"), JSON.stringify(manifest, (_k, v) => (v === Infinity ? "Infinity" : v)));
const r = spawnSync("bun", ["run", "tts", id], {stdio: "inherit", shell: process.platform === "win32"});
process.exit(r.status ?? 1);
