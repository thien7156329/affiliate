/**
 * Motion clips for the stickman: key poses taken from real-body reference sheets (scripts/motion/),
 * played back with eased, length-preserving interpolation so limbs never stretch or shrink.
 * Coordinates: stickman local frame (origin on the ground between the feet, +x forward, y down).
 */
import type {StickCustomRig} from "./Stickman";

export type P2 = [number, number];
export type MotionKey = {
  hipY: number;
  shX: number;
  shY: number;
  head: P2;
  lElbow: P2;
  lHand: P2;
  rElbow: P2;
  rHand: P2;
  lKnee: P2;
  lFoot: P2;
  rKnee: P2;
  rFoot: P2;
};
export type MotionClip = {name: string; keys: MotionKey[]; holds: number[]; moves: number[]};

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** Keep a bone's length: point `p` placed at `len` from `root` along the interpolated direction. */
const bone = (root: P2, p: P2, len: number): P2 => {
  const d = Math.hypot(p[0] - root[0], p[1] - root[1]) || 1;
  return [root[0] + ((p[0] - root[0]) / d) * len, root[1] + ((p[1] - root[1]) / d) * len];
};

/** 2-bone IK: elbow/knee for a limb from `root` reaching `target`, bending toward +y (down) unless `up`. */
export const solveIK2 = (root: P2, target: P2, l1: number, l2: number, up = false): [P2, P2] => {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.min(Math.hypot(dx, dy) || 0.001, l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const e1: P2 = [root[0] + Math.cos(base + a) * l1, root[1] + Math.sin(base + a) * l1];
  const e2: P2 = [root[0] + Math.cos(base - a) * l1, root[1] + Math.sin(base - a) * l1];
  const elbow = (e1[1] > e2[1]) !== up ? e1 : e2;
  const end: P2 = [root[0] + Math.cos(base) * d, root[1] + Math.sin(base) * d];
  return [elbow, end];
};
const close = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 4;

export const motionDuration = (c: MotionClip) => c.holds.reduce((a, b) => a + b, 0) + c.moves.reduce((a, b) => a + b, 0);

/** Pose at time `sec` (clamped to the clip; `loop` wraps around). */
/** Shift a pose so its lowest point (feet, knees, hands or head on the floor) touches y = 0. */
export const groundKey = (k: MotionKey): MotionKey => {
  // stand on the legs; the cartoon head is far bigger than a real one, so it may not lift the body —
  // instead it (and the hands) are stopped at the floor
  const g = Math.max(k.lFoot[1], k.rFoot[1], k.lKnee[1] + 6, k.rKnee[1] + 6);
  const d = (p: P2): P2 => [p[0], p[1] - g];
  const floor = (p: P2, r: number): P2 => [p[0], Math.min(p[1] - g, -r)];
  return {
    hipY: k.hipY - g, shX: k.shX, shY: k.shY - g, head: floor(k.head, 34),
    lElbow: d(k.lElbow), lHand: floor(k.lHand, 9), rElbow: d(k.rElbow), rHand: floor(k.rHand, 9),
    lKnee: d(k.lKnee), lFoot: d(k.lFoot), rKnee: d(k.rKnee), rFoot: d(k.rFoot),
  };
};

export const sampleMotion = (c: MotionClip, sec: number, loop = false): MotionKey => groundKey(sampleRaw(c, sec, loop));
const sampleRaw = (c: MotionClip, sec: number, loop: boolean): MotionKey => {
  const total = motionDuration(c);
  let s = loop ? ((sec % total) + total) % total : Math.max(0, Math.min(total, sec));
  for (let i = 0; i < c.keys.length; i++) {
    if (s <= c.holds[i] || i === c.keys.length - 1) return c.keys[i];
    s -= c.holds[i];
    const m = c.moves[i];
    if (s <= m) return blendKeys(c.keys[i], c.keys[i + 1], ease(s / m));
    s -= m;
  }
  return c.keys[c.keys.length - 1];
};

export const blendKeys = (a: MotionKey, b: MotionKey, k: number): MotionKey => {
  const hipY = lerp(a.hipY, b.hipY, k);
  const sh: P2 = bone([0, hipY], [lerp(a.shX, b.shX, k), lerp(a.shY, b.shY, k)], Math.hypot(a.shX, a.shY - a.hipY));
  const lRoot: P2 = [sh[0] - 14, sh[1] + 8];
  const rRoot: P2 = [sh[0] + 12, sh[1] + 10];
  let lElbow = bone(lRoot, lp(a.lElbow, b.lElbow, k), 37);
  let rElbow = bone(rRoot, lp(a.rElbow, b.rElbow, k), 37);
  let lHand = bone(lElbow, lp(a.lHand, b.lHand, k), 35);
  let rHand = bone(rElbow, lp(a.rHand, b.rHand, k), 35);
  // palms pressed together in both keys → keep them together all the way (both arms reach one point)
  if (close(a.lHand, a.rHand) && close(b.lHand, b.rHand)) {
    const t0 = lp(a.rHand, b.rHand, k);
    const tgt: P2 = [t0[0] - sh[0] + sh[0], t0[1]];
    [lElbow, lHand] = solveIK2(lRoot, tgt, 37, 35);
    [rElbow, rHand] = solveIK2(rRoot, tgt, 37, 35);
  }
  const lKnee = bone([-8, hipY + 4], lp(a.lKnee, b.lKnee, k), 38);
  const rKnee = bone([8, hipY + 4], lp(a.rKnee, b.rKnee, k), 38);
  return {
    hipY,
    shX: sh[0],
    shY: sh[1],
    head: bone(sh, lp(a.head, b.head, k), 44),
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee,
    lFoot: bone(lKnee, lp(a.lFoot, b.lFoot, k), 38),
    rKnee,
    rFoot: bone(rKnee, lp(a.rFoot, b.rFoot, k), 38),
  };
};

/** Walking arms swing opposite to the legs (front leg forward → front arm back), elbows soft — the photo walk
 *  has both arms hanging almost still, which reads as tucked-in hands on a stickman. */
export const withWalkArms = (k: MotionKey): MotionKey => {
  const d = Math.max(-1, Math.min(1, (k.rFoot[0] - k.lFoot[0]) / 40));
  const arm = (root: P2, ang: number): [P2, P2] => {
    const bend = 0.18 + Math.max(0, ang) * 0.6; // a forward swing bends the elbow a little more
    const e: P2 = [root[0] + Math.sin(ang) * 37, root[1] + Math.cos(ang) * 37];
    return [e, [e[0] + Math.sin(ang + bend) * 35, e[1] + Math.cos(ang + bend) * 35]];
  };
  // each arm swings on its own side of the body (back arm behind, front arm in front) — they never cross
  const [lElbow, lHand] = arm([k.shX - 14, k.shY + 8], -0.34 + 0.3 * d);
  const [rElbow, rHand] = arm([k.shX + 12, k.shY + 10], 0.3 - 0.3 * d);
  return {...k, lElbow, lHand, rElbow, rHand};
};

/** Captured side views put both arms on top of each other in front of the chest; on a stickman that reads as
 *  arms glued together. Keep the back arm behind the body line and the front arm in front of it (except palms
 *  pressed together on purpose). */
export const separateArms = (k: MotionKey): MotionKey => {
  if (close(k.lHand, k.rHand)) return k;
  const lRoot: P2 = [k.shX - 14, k.shY + 8];
  const rRoot: P2 = [k.shX + 12, k.shY + 10];
  let {lElbow, lHand, rElbow, rHand} = k;
  // a tucked arm falls back to the plain relaxed arm of the drawn standing pose: straight, a little out from the body
  if (lHand[0] > k.shX - 30) [lElbow, lHand] = hangArm(lRoot, -1);
  if (rHand[0] < k.shX + 30) [rElbow, rHand] = hangArm(rRoot, 1);
  return {...k, lElbow, lHand, rElbow, rHand};
};

/** Relaxed hanging arm (as in the drawn standing pose): nearly straight, angled slightly away from the body. */
export const hangArm = (root: P2, side: -1 | 1): [P2, P2] => {
  const a = side * 0.3; // upper arm ≈ 17° out → hand ≈ ±35 from the spine, like the drawn pose
  const b = side * 0.22; // forearm a touch less: the elbow is soft, not bent
  const e: P2 = [root[0] + Math.sin(a) * 37, root[1] + Math.cos(a) * 37];
  return [e, [e[0] + Math.sin(b) * 35, e[1] + Math.cos(b) * 35]];
};

/** Turn a motion pose into the Stickman's customRig (joints, not bezier controls). */
export const rigFromMotion = (m0: MotionKey): StickCustomRig => {
  const m = separateArms(m0);
  return {
  // the head leans with the neck (bowing → head tips forward)
  headTiltDeg: Math.max(-35, Math.min(35, (Math.atan2(m.head[0] - m.shX, m.shY - m.head[1]) * 180) / Math.PI * 0.5)),
  leanX: m.shX,
  hipY: m.hipY,
  shY: m.shY,
  head: m.head,
  lElbow: m.lElbow,
  lHand: m.lHand,
  rElbow: m.rElbow,
  rHand: m.rHand,
  lKnee: m.lKnee,
  lFoot: m.lFoot,
  rKnee: m.rKnee,
  rFoot: m.rFoot,
  joints: true,
  };
};
