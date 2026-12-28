/**
 * `bun scripts/check-staging.tsx <video-id> [--from-line=A --to-line=B]`
 * Finds staging mistakes in a story video WITHOUT rendering it: draws the stage in memory a few times per line and
 * looks at every figure's position, pose and facing.
 *   SLIDE     the figure moves across the floor but its legs do not walk
 *   SLOWWALK  somebody walks far slower than a normal walk (split the trip over more scenes, never slow it down)
 *   BACKWARD  the figure walks one way and looks the other way
 *   OVERLAP   two people going the same way on top of each other
 *   BIKE LOST somebody on a bike is suddenly on foot in the same place
 *   ASLEEP    a hospital patient asleep in front of visitors
 *   PANIC     hands-on-head pose            BUCKETS   shoulder pole in a line that is not about carrying one
 *   GHOST MISSING the line tells of the white ghost, but only the faint `dark_figure` shade is there
 * Exit code 1 when anything is found. Rules: docs/STAGING-RULES.md
 */
import {plugin} from "bun";
import {readFileSync} from "node:fs";
import {join, resolve} from "node:path";

type Figure = {who: string; x: number; pose: string; flip: boolean; prop?: string; rig: boolean; opacity: number; ride?: string; ward: boolean};
const seen: Figure[] = [];
(globalThis as any).__stagingProbe = (p: any) =>
  seen.push({who: String(p.colorKey), x: p.x, pose: p.pose ?? "stand", flip: Boolean(p.flip), prop: p.prop, rig: Boolean(p.customRig), opacity: p.opacity ?? 1, ride: p.ride, ward: Boolean(p.ward)});

plugin({
  name: "staging-probe",
  setup(build) {
    build.onLoad({filter: /StickmanStage\.tsx$/}, ({path}) => {
      const src = readFileSync(path, "utf8");
      const mark = "return <Stickman {...p} />;";
      if (!src.includes(mark)) throw new Error("check-staging: BlendStickman changed, update the probe");
      return {contents: src.replace(mark, "(globalThis as any).__stagingProbe?.(p);\n  return null;"), loader: "tsx"};
    });
    // fonts need a browser
    build.onLoad({filter: /google-fonts.*\.(m?js)$/}, () => ({
      contents: "export const loadFont = () => ({fontFamily: 'x', waitUntilDone: async () => {}}); export const getInfo = () => ({}); export const fontFamily = 'x';",
      loader: "js",
    }));
  },
});

const id = process.argv.slice(2).find((a) => !a.startsWith("-"));
const num = (name: string, d: number) => Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? d);
if (!id) {
  console.error("usage: bun scripts/check-staging.tsx <video-id>");
  process.exit(2);
}
const dir = join(resolve(import.meta.dir, ".."), "src", "videos", id);
const React = (await import("react")).default;
const {renderToStaticMarkup} = await import("react-dom/server");
const {Internals} = await import("remotion");
const {World} = await import(join(dir, "World.tsx"));
const {VOICE, DURATION, FPS} = await import(join(dir, "timing.ts"));
const backdrops = (await import(join(dir, "backdrops.json"))).default;

const I = Internals as any;
const config = {id: "Video", width: 1920, height: 1080, fps: FPS, durationInFrames: DURATION, defaultProps: {}, props: {}, defaultCodec: null};
let ghostDrawn = false;
const draw = (frame: number): Figure[] => {
  seen.length = 0;
  const timeline = {frame: {Video: frame}, playing: false, rootId: "x", playbackRate: 1, imperativePlaying: {current: false}, setPlaybackRate() {}, audioAndVideoTags: {current: []}};
  let el: any = React.createElement(World);
  el = React.createElement(I.VideoProvider, null, el);
  el = React.createElement(I.CompositionManager.Provider, {value: {compositions: [{...config, component: World}], folders: [], currentCompositionMetadata: config, canvasContent: {type: "composition", compositionId: "Video"}}}, el);
  el = React.createElement(I.TimelineContext.Provider, {value: timeline}, el);
  if (I.CanUseRemotionHooksProvider) el = React.createElement(I.CanUseRemotionHooksProvider, null, el);
  ghostDrawn = renderToStaticMarkup(el).includes("data-ghost");
  return seen.map((s) => ({...s}));
};

const WALKS = new Set(["walk", "run", "travel", "ride_bike", "dribble_ball", "climb"]);
const POLE = /(quang gánh|đòn gánh|gánh (nước|hàng|lúa|rau|phân|củi|gạo|thóc|đất|đôi|hai|theo|ra chợ))/iu;
const STEP = 3;
const from = num("from-line", 0);
const to = Math.min(num("to-line", VOICE.lines.length - 1), VOICE.lines.length - 1);
let figures = 0;
let problems = 0;
let lastEnd: Figure[] = [];
const GOT_OFF = /(xuống xe|vứt|quăng|bỏ xe|dựng xe|mất lái|nhấc bổng|đi bộ)/iu;
const placeAt = (li: number) => (backdrops as {line: number}[]).filter((b) => b.line <= li).length;
const placeProps = (li: number): string[] => [...(backdrops as {line: number; scene?: {props?: string[]}}[])].reverse().find((b) => b.line <= li)?.scene?.props ?? [];
const WHITE_GHOST = new RegExp("(b\u00f3ng (ng\u01b0\u1eddi |c\u00f4 g\u00e1i )?(\u00e1o )?tr\u1eafng|ma n\u1eef|m\u00e1i t\u00f3c \u0111en d\u00e0i|m\u1eb7c \u0111\u1ed3 tr\u1eafng)", "iu");
const REALLY_ASLEEP = /(ngủ|bất tỉnh|mê man|hôn mê|bất động|mệt lả|ngất)/iu;
for (let li = from; li <= to; li++) {
  const line = VOICE.lines[li];
  const found = new Set<string>();
  for (const k of [0.04, 0.2, 0.4, 0.6, 0.8, 0.94]) {
    const f = Math.round((line.start + (line.end - line.start) * k) * FPS);
    const a = draw(f);
    const b = draw(f + STEP);
    figures += a.length;
    const going = a.filter((p) => (p.pose === "travel" || p.pose === "ride_bike") && p.opacity > 0.5 && p.ride !== "pillion");
    // overtaking somebody who has stopped is fine; riding along inside each other is not
    const moving = (p: Figure) => Math.abs((b.find((o) => o.who === p.who)?.x ?? p.x) - p.x) > 0.8;
    going.forEach((p, i) => going.slice(i + 1).forEach((q) => Math.abs(p.x - q.x) < 90 && moving(p) === moving(q) && found.add(`OVERLAP ${p.who} + ${q.who}`)));
    for (const p of a) {
      const q = b.find((o) => o.who === p.who);
      if (p.pose === "panic") found.add(`PANIC ${p.who}`);
      if (p.pose === "carry_pole" && !POLE.test(line.text)) found.add(`BUCKETS ${p.who}`);
      if (!q || p.rig || q.rig || p.opacity < 0.05) continue;
      const v = ((q.x - p.x) / STEP) * FPS;
      if (Math.abs(v) < 12 || Math.abs(v) > 900 || q.pose !== p.pose || q.flip !== p.flip) continue;
      if (!WALKS.has(p.pose)) found.add(`SLIDE ${p.who} (${p.pose}, ${Math.round(v)} px/s)`);
      else if (!p.ride && /^(walk|travel)$/.test(p.pose) && Math.abs(v) < 125) found.add(`SLOWWALK ${p.who} (${Math.round(Math.abs(v))} px/s)`);
      if (WALKS.has(p.pose) && v < 0 !== p.flip) found.add(`BACKWARD ${p.who} (${p.pose}, ${Math.round(v)} px/s)`);
    }
  }
  let ghostHere = false;
  const first = draw(Math.round((line.start + (line.end - line.start) * 0.04) * FPS));
  if (li > from && placeAt(li) === placeAt(li - 1) && !GOT_OFF.test(line.text)) {
    for (const p of lastEnd) {
      const q = first.find((o) => o.who === p.who && o.opacity > 0.5);
      if (p.pose === "ride_bike" && p.opacity > 0.5 && q && !q.rig && /^(stand|walk|run|travel|explain)$/.test(q.pose)) found.add(`BIKE LOST ${p.who}`);
    }
  }
  if (!REALLY_ASLEEP.test(line.text) && first.length > 1) for (const p of first) if (p.ward && p.pose === "lie_bed") found.add(`ASLEEP ${p.who}`);
  ghostHere = ghostDrawn || first.some((p) => new RegExp("(h\u1ed3n ma|ma n\u1eef|vong)", "iu").test(p.who));
  lastEnd = draw(Math.round((line.start + (line.end - line.start) * 0.96) * FPS));
  const shade = placeProps(li).includes("dark_figure");
  if (shade && WHITE_GHOST.test(line.text) && !ghostHere) found.add("GHOST MISSING");
  if (found.size) {
    problems += found.size;
    console.log(`line ${li} @${line.start.toFixed(1)}s  ${[...found].join("; ")}  :: ${line.text.slice(0, 70)}`);
  }
}
if (!figures) {
  console.error("check-staging saw no figure at all: the check itself is broken");
  process.exit(2);
}
console.log(`${id}: lines ${from}-${to}, ${figures} figures looked at, ${problems} problem(s)`);
process.exit(problems ? 1 : 0);
