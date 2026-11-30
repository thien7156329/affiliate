/**
 * Key poses (from extract_poses.py) → a stickman motion clip in src/shared/figures/motions/<name>.json.
 *   bun scripts/motion/build-motion.ts <poses.json> <name> [hold,move,hold,move,…seconds]
 *
 * Retargeting: only the DIRECTION of each bone is taken from the photo; lengths are the stickman's own
 * (spine 74, neck 44, upper arm / forearm 32, thigh / shin 38), so every figure keeps its proportions.
 * Coordinates are the stickman's local frame: origin on the ground between the feet, +x = facing direction,
 * y grows downward (hip ≈ -70). "Front" limbs (r*) are the ones nearer the camera, "back" limbs (l*) the far ones.
 */
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {hangArm, solveIK2, type MotionClip, type MotionKey, type P2} from "../../src/shared/figures/motion";

const [src, name, timing] = process.argv.slice(2);
if (!src || !name) {
  console.error("usage: bun scripts/motion/build-motion.ts <poses.json> <name> [hold,move,…]");
  process.exit(1);
}
type Pt = [number, number, number, number];
const sheet: {figures: {pts: Record<string, Pt>}[]} = JSON.parse(readFileSync(src, "utf8"));

const L = {spine: 74, neck: 44, upper: 37, fore: 35, thigh: 38, shin: 38};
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
  let spine = norm(f(sub(shMid, hipMid)));
  // a bow goes at most ~85° from upright (torso about level), never folded down to the floor
  // kneeling (knees well below the hips' standing height) → the head must stay clear of the floor
  const kneeling = Math.abs(P(`${F}_kn`)[1] - P(`${F}_an`)[1]) < Math.hypot(...sub(P(`${F}_kn`), P(`${F}_an`))) * 0.5;
  // kneeling bow: the back stops at ~40° (user-approved depth); the head goes lower instead (see neck below)
  const MAX_BOW = ((kneeling ? 40 : 90) * Math.PI) / 180;
  const bowAng = Math.atan2(spine[0], -spine[1]);
  if (Math.abs(bowAng) > MAX_BOW) spine = [Math.sin(Math.sign(bowAng) * MAX_BOW), -Math.cos(MAX_BOW)];
  // photos exaggerate a forward head and lean (camera height, perspective): keep small leans half as strong and
  // let the head sit on the spine, so standing / walking / talking figures stand tall instead of hunching
  if (Math.abs(bowAng) < (30 * Math.PI) / 180) {
    const a = bowAng * 0.45;
    spine = [Math.sin(a), -Math.cos(a)];
  }
  let neck = norm(f(sub(earMid, shMid)));
  neck = norm([spine[0] * 0.8 + neck[0] * 0.2, spine[1] * 0.8 + neck[1] * 0.2]);
  // when bowing the head follows the spine line (no head hanging below the back)
  if (Math.abs(bowAng) > (40 * Math.PI) / 180) neck = norm([spine[0] * 0.8 + neck[0] * 0.2, spine[1] * 0.8 + neck[1] * 0.2]);
  // kneeling bow: the head dips a little below the line of the back (up to +12°, growing with the bow); more
  // than that pushes the big cartoon head off the shoulders — the face tilting down (rig headTilt) does the rest
  if (kneeling) {
    const back = Math.atan2(spine[0], -spine[1]);
    const extra = (12 * Math.PI) / 180 * Math.max(0, Math.min(1, (Math.abs(back) - 0.17) / 0.52));
    const a = Math.atan2(neck[0], -neck[1]) + Math.sign(back) * extra;
    neck = [Math.sin(a), -Math.cos(a)];
  }
  const dir = (a: string, b: string) => norm(f(sub(P(b), P(a))));

  // build in a hip-at-origin frame
  const hip: P2 = [0, 0];
  const sh = add(hip, mul(spine, L.spine));
  const head = add(sh, mul(neck, L.neck));
  const lRoot = add(sh, [-14, 8]);
  const rRoot = add(sh, [12, 10]);
  let lElbow = add(lRoot, mul(dir(`${B}_sh`, `${B}_el`), L.upper));
  let lHand = add(lElbow, mul(dir(`${B}_el`, `${B}_wr`), L.fore));
  let rElbow = add(rRoot, mul(dir(`${F}_sh`, `${F}_el`), L.upper));
  let rHand = add(rElbow, mul(dir(`${F}_el`, `${F}_wr`), L.fore));
  // relaxed hanging arms: straighter elbows and a slightly wider swing (photos read stiff / tucked on a stickman)
  const relax = (root: P2, elbow: P2, hand: P2): [P2, P2] => {
    if (hand[1] < root[1] + 20) return [elbow, hand]; // raised / gesturing arm: keep as is
    const a1 = Math.atan2(elbow[0] - root[0], elbow[1] - root[1]); // 0 = straight down
    const a2 = Math.atan2(hand[0] - elbow[0], hand[1] - elbow[1]);
    const up = a1 * 1.35;
    const fore = up + (a2 - a1) * 0.55;
    const e: P2 = [root[0] + Math.sin(up) * L.upper, root[1] + Math.cos(up) * L.upper];
    return [e, [e[0] + Math.sin(fore) * L.fore, e[1] + Math.cos(fore) * L.fore]];
  };
  [lElbow, lHand] = relax(lRoot, lElbow, lHand);
  [rElbow, rHand] = relax(rRoot, rElbow, rHand);
  // palms together in the photo (wrists almost touching) → both hands meet at one point in front of the chest
  const bodyH = Math.hypot(...sub(P(`${F}_an`), earMid));
  if (Math.hypot(...sub(P("l_wr"), P("r_wr"))) < bodyH * 0.07) {
    const meet: P2 = [Math.max(lHand[0], rHand[0], sh[0] + 22), (lHand[1] + rHand[1]) / 2];
    [lElbow, lHand] = solveIK2(lRoot, meet, L.upper, L.fore);
    [rElbow, rHand] = solveIK2(rRoot, meet, L.upper, L.fore);
  }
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

// hand placement where the photo is ambiguous on a stickman (both arms overlap in a side view)
if (name === "fall") {
  for (const k of keys) {
    const sh: P2 = [k.shX, k.shY];
    const lRoot: P2 = [sh[0] - 14, sh[1] + 8];
    const rRoot: P2 = [sh[0] + 12, sh[1] + 10];
    if (k.hipY > -45) {
      // sitting on the floor: back hand props the body up behind the hips, front hand rests on the knee
      [k.lElbow, k.lHand] = solveIK2(lRoot, [Math.min(-30, sh[0] - 26), -7], L.upper, L.fore, true).map(rp) as [P2, P2];
      [k.rElbow, k.rHand] = solveIK2(rRoot, [k.rKnee[0] + 2, k.rKnee[1] - 8], L.upper, L.fore).map(rp) as [P2, P2];
    } else if (k.hipY > -66 || Math.abs(k.shX) > 20) {
      // going down: back hand reaches back toward the floor, front arm out in front for balance
      [k.lElbow, k.lHand] = solveIK2(lRoot, [sh[0] - 44, k.hipY + 26], L.upper, L.fore, true).map(rp) as [P2, P2];
      [k.rElbow, k.rHand] = solveIK2(rRoot, [sh[0] + 46, sh[1] + 24], L.upper, L.fore).map(rp) as [P2, P2];
    } else {
      // still standing before the fall: plain relaxed arms, same as the drawn standing pose
      [k.lElbow, k.lHand] = hangArm(lRoot, -1).map(rp) as [P2, P2];
      [k.rElbow, k.rHand] = hangArm(rRoot, 1).map(rp) as [P2, P2];
    }
  }
}

// kneel-bow: the bottom of the bow is a full prostration — hips on the heels, back almost flat, head down near
// the floor, both arms stretched straight out along the floor; then the body rises again
if (name === "kneel-bow") {
  for (const k of keys) {
    const back = Math.atan2(k.shX, k.hipY - k.shY);
    if (back < (25 * Math.PI) / 180) continue;
    const A = (76 * Math.PI) / 180;
    const sh: P2 = [Math.sin(A) * L.spine, k.hipY - Math.cos(A) * L.spine];
    k.shX = r1(sh[0]);
    k.shY = r1(sh[1]);
    const N = A + (20 * Math.PI) / 180; // head tipped a little below the back line
    k.head = rp([sh[0] + Math.sin(N) * L.neck, sh[1] - Math.cos(N) * L.neck]);
    const rRoot: P2 = [sh[0] + 12, sh[1] + 10];
    const lRoot: P2 = [sh[0] - 14, sh[1] + 8];
    // hands flat on the floor ahead (hand radius ≈ 9), arms almost straight
    const flat = (root: P2): P2 => {
      const dy = -9 - root[1];
      return [root[0] + Math.sqrt(Math.max(0, (L.upper + L.fore - 2) ** 2 - dy * dy)), -9];
    };
    [k.rElbow, k.rHand] = solveIK2(rRoot, flat(rRoot), L.upper, L.fore).map(rp) as [P2, P2];
  }
  // the hands move together for the whole bow: the back arm is a copy of the front one, a little behind and above
  // (rigFromMotion then draws it from a shoulder next to the front one), so the arms never cross going down / up
  for (const k of keys) {
    k.lElbow = rp([k.rElbow[0] - 5, k.rElbow[1] - 3]);
    k.lHand = rp([k.rHand[0] - 3, k.rHand[1] - 3]);
  }
}

// a fall ends sitting on the floor: drop trailing keys where the body rises again (the sheet's last figure
// pushes up into a squat, which reads as getting up)
if (name === "fall") {
  while (keys.length > 2 && keys[keys.length - 1].hipY < keys[keys.length - 2].hipY - 5) keys.pop();
}

// timing: per key "hold" then "move to next" (seconds); default 0.5 hold, 0.9 move
const t = (timing ?? "").split(",").filter(Boolean).map(Number);
const holds = keys.map((_, i) => t[i * 2] ?? 0.5);
const moves = keys.map((_, i) => t[i * 2 + 1] ?? 0.9);
// "--loop" (walk cycles): close the cycle back to the first key
if (process.argv.includes("--loop")) keys.push(keys[0]);
while (holds.length < keys.length) holds.push(0);
while (moves.length < keys.length) moves.push(moves[moves.length - 1] ?? 0.9);
const clip: MotionClip = {name, keys, holds: holds.slice(0, keys.length), moves: moves.slice(0, keys.length - 1)};
const outDir = resolve(import.meta.dir, "../../src/shared/figures/motions");
mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, `${name}.json`), `${JSON.stringify(clip, null, 1)}\n`);
console.log(`${name}: ${keys.length} keys → src/shared/figures/motions/${name}.json`);

// regenerate the library index the renderer imports (one static import per clip)
const names = readdirSync(outDir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")).sort();
const ident = (n: string) => n.replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase());
writeFileSync(
  resolve(import.meta.dir, "../../src/shared/figures/motionLibrary.ts"),
  `/** Generated by scripts/motion/build-motion.ts — every clip in src/shared/figures/motions. Do not edit by hand. */\n` +
    `import type {MotionClip} from "./motion";\n` +
    names.map((n) => `import ${ident(n)} from "./motions/${n}.json";`).join("\n") +
    `\n\nexport const MOTIONS: Record<string, MotionClip> = {\n` +
    names.map((n) => `  ${JSON.stringify(n)}: ${ident(n)} as MotionClip,`).join("\n") +
    `\n};\nexport const MOTION_NAMES = Object.keys(MOTIONS);\n`,
);
console.log(`library: ${names.join(", ")}`);
