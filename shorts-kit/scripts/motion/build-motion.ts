/**
 * Key poses (from extract_poses.py) → a stickman motion clip in public/motions/<name>.json.
 *   bun scripts/motion/build-motion.ts <poses.json> <name> [hold,move,hold,move,…seconds]
 *
 * Retargeting: only the DIRECTION of each bone is taken from the photo; lengths are the stickman's own
 * (spine 74, neck 44, upper arm / forearm 32, thigh / shin 38), so every figure keeps its proportions.
 * Coordinates are the stickman's local frame: origin on the ground between the feet, +x = facing direction,
 * y grows downward (hip ≈ -70). "Front" limbs (r*) are the ones nearer the camera, "back" limbs (l*) the far ones.
 */
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import type {MotionClip, MotionKey, P2} from "../../src/shared/figures/motion";

const [src, name, timing] = process.argv.slice(2);
if (!src || !name) {
  console.error("usage: bun scripts/motion/build-motion.ts <poses.json> <name> [hold,move,…]");
  process.exit(1);
}
type Pt = [number, number, number, number];
const sheet: {figures: {pts: Record<string, Pt>}[]} = JSON.parse(readFileSync(src, "utf8"));

const L = {spine: 74, neck: 44, upper: 32, fore: 32, thigh: 38, shin: 38};
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
const norm = (a: P2): P2 => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const r1 = (v: number) => Math.round(v * 10) / 10;
const rp = (p: P2): P2 => [r1(p[0]), r1(p[1])];

// One facing + one near side for the whole sheet (majority vote): a folded pose can fool a single figure's guess,
// which would mirror that key and swap its limbs.
let vote = 0;
let nearR = 0;
for (const {pts} of sheet.figures) {
  const ear = (pts.l_ear[0] + pts.r_ear[0]) / 2;
  vote += Math.sign(pts.nose[0] - ear) + Math.sign(pts.l_toe[0] - pts.l_heel[0]) + Math.sign(pts.r_toe[0] - pts.r_heel[0]);
  nearR += pts.r_sh[2] + pts.r_hip[2] < pts.l_sh[2] + pts.l_hip[2] ? 1 : -1;
}
const facing = vote >= 0 ? 1 : -1; // photo x → stickman forward
const [F, B] = nearR >= 0 ? ["r", "l"] : ["l", "r"]; // nearer side (smaller z) = front limbs

const keys: MotionKey[] = sheet.figures.map(({pts}) => {
  const P = (k: string): P2 => [pts[k][0], pts[k][1]];
  const earMid = mid(P("l_ear"), P("r_ear"));
  const f = (v: P2): P2 => [v[0] * facing, v[1]];

  const hipMid = mid(P("l_hip"), P("r_hip"));
  const shMid = mid(P("l_sh"), P("r_sh"));
  const spine = norm(f(sub(shMid, hipMid)));
  const neck = norm(f(sub(earMid, shMid)));
  const dir = (a: string, b: string) => norm(f(sub(P(b), P(a))));

  // build in a hip-at-origin frame
  const hip: P2 = [0, 0];
  const sh = add(hip, mul(spine, L.spine));
  const head = add(sh, mul(neck, L.neck));
  const lRoot = add(sh, [-14, 8]);
  const rRoot = add(sh, [12, 10]);
  const lElbow = add(lRoot, mul(dir(`${B}_sh`, `${B}_el`), L.upper));
  const lHand = add(lElbow, mul(dir(`${B}_el`, `${B}_wr`), L.fore));
  const rElbow = add(rRoot, mul(dir(`${F}_sh`, `${F}_el`), L.upper));
  const rHand = add(rElbow, mul(dir(`${F}_el`, `${F}_wr`), L.fore));
  const lKnee = add([-8, 4], mul(dir(`${B}_hip`, `${B}_kn`), L.thigh));
  const lFoot = add(lKnee, mul(dir(`${B}_kn`, `${B}_an`), L.shin));
  const rKnee = add([8, 4], mul(dir(`${F}_hip`, `${F}_kn`), L.thigh));
  const rFoot = add(rKnee, mul(dir(`${F}_kn`, `${F}_an`), L.shin));

  // stand on the ground: the lowest of feet / knees / hands-on-floor touches y = 0
  // head radius ≈ 40, hand ≈ 9: a deep bow rests the head / hands on the floor
  const ground = Math.max(lFoot[1], rFoot[1], lKnee[1] + 6, rKnee[1] + 6);
  const up = (p: P2): P2 => rp([p[0], p[1] - ground]);
  // keep the feet under the body: centre x on the feet (or knees when kneeling)
  return {
    hipY: r1(-ground),
    shX: r1(sh[0]),
    shY: r1(sh[1] - ground),
    head: up(head),
    lElbow: up(lElbow),
    lHand: up(lHand),
    rElbow: up(rElbow),
    rHand: up(rHand),
    lKnee: up(lKnee),
    lFoot: up(lFoot),
    rKnee: up(rKnee),
    rFoot: up(rFoot),
  };
});

// timing: per key "hold" then "move to next" (seconds); default 0.5 hold, 0.9 move
const t = (timing ?? "").split(",").filter(Boolean).map(Number);
const holds = keys.map((_, i) => t[i * 2] ?? 0.5);
const moves = keys.map((_, i) => t[i * 2 + 1] ?? 0.9);
const clip: MotionClip = {name, keys, holds, moves: moves.slice(0, -1)};
const outDir = resolve(import.meta.dir, "../../public/motions");
mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, `${name}.json`), `${JSON.stringify(clip, null, 1)}\n`);
console.log(`${name}: ${keys.length} keys → public/motions/${name}.json`);
