/**
 * Motion clips for the stickman: key poses taken from real-body reference sheets (scripts/motion/),
 * played back with eased, length-preserving interpolation so limbs never stretch or shrink.
 * Coordinates: stickman local frame (origin on the ground between the feet, +x forward, y down).
 */
import type {StickCustomRig} from "./Stickman";

export type P2 = [number, number];

/** Unified anatomical bone lengths shared across Stickman.tsx, motion.ts, and train-animations.ts. */
export const SPINE_LEN = 74;
export const NECK_LEN = 44;
export const ARM_UPPER = 33;
export const ARM_FORE = 31;
export const LEG_THIGH = 35;
export const LEG_SHIN = 35;

/**
 * Spine-rotated side-profile shoulder sockets (origin at hip `[0, hipY]` → shoulder `[shX, shY]`):
 * - `lRoot` = FAR shoulder (rendered BEHIND torso): +7 forward along chest normal, -10 down spine
 * - `rRoot` = NEAR shoulder (rendered IN FRONT of torso): -4 back along chest normal, -10 down spine
 * Rotating sockets with the spine guarantees arms ALWAYS sprout from the true upper-chest shoulder
 * even when crawling horizontally (+82°) or knocked flat on the back (-78°) — NEVER from the chin or belly!
 */
export const shoulderRoots = (hipY: number, shX: number, shY: number): [P2, P2] => {
  const sLen = Math.hypot(shX, shY - hipY) || SPINE_LEN;
  const ux = shX / sLen; // unit vector UP along spine (hip -> shoulder)
  const uy = (shY - hipY) / sLen;
  const fx = -uy; // unit vector FORWARD (+X when upright)
  const fy = ux;
  return [
    [shX + fx * 7 - ux * 10, shY + fy * 7 - uy * 10],
    [shX - fx * 4 - ux * 10, shY - fy * 4 - uy * 10],
  ];
};

export const LOW_START_MOTIONS = new Set(["get-up"]);
export const LOW_END_MOTIONS = new Set(["collapse-faint", "knockback-fall", "fall", "crawl-scramble", "crouch-crawl"]);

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
  /** Optional height (px) of the lowest foot above y = 0 for airborne hops/leaps (idempotent in groundKey). */
  lift?: number;
  /** Optional horizontal root travel offset (local +x forward, -x backward) for physical recoil/crawl/leap motion. */
  dx?: number;
  /** Optional closed-eyes flag (e.g. unconscious at the end of collapse-faint). */
  eyesClosed?: boolean;
};
export type MotionClip = {name: string; keys: MotionKey[]; holds: number[]; moves: number[]};

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/** Keep a bone's exact length: point `p` placed at `len` from `root` along the direction. */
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

const sstep = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

export const motionDuration = (c: MotionClip) => c.holds.reduce((a, b) => a + b, 0) + c.moves.reduce((a, b) => a + b, 0);

/** Shift a pose so its lowest supporting point (feet or knees) touches y = 0 (or stays airborne by `lift`). */
export const groundKey = (k: MotionKey): MotionKey => {
  const lift = Math.max(0, k.lift ?? 0);
  // Standing feet rest at y = 0; kneeling knees/shins rest cleanly at y = -8 (trouser radius ~9px sits flush on ground!)
  const g = Math.max(k.lFoot[1], k.rFoot[1], k.lKnee[1] + 8, k.rKnee[1] + 8) + lift;
  const d = (p: P2): P2 => [p[0], p[1] - g];
  const floor = (p: P2, r: number): P2 => [p[0], Math.min(p[1] - g, -r)];
  return {
    hipY: k.hipY - g,
    shX: k.shX,
    shY: k.shY - g,
    head: floor(k.head, 34),
    lElbow: floor(k.lElbow, 7),
    lHand: floor(k.lHand, 6),
    rElbow: floor(k.rElbow, 7),
    rHand: floor(k.rHand, 6),
    lKnee: d(k.lKnee),
    lFoot: d(k.lFoot),
    rKnee: d(k.rKnee),
    rFoot: d(k.rFoot),
    ...(lift > 0 ? {lift} : {}),
    ...(k.dx ? {dx: k.dx} : {}),
    ...(k.eyesClosed ? {eyesClosed: true} : {}),
  };
};

/**
 * Pose at time `sec`. Runs smoothly THROUGH key poses via Catmull-Rom spline with slow-in/slow-out weighting,
 * exact constant anatomical bone lengths (`33/31` arms, `35/35` legs), overlapping action (head & forearm
 * follow-through), and subtle idle breathing.
 */
export const sampleMotion = (c: MotionClip, sec: number, loop = false): MotionKey => {
  const cur = groundKey(sampleRaw(c, sec, loop));
  const overlapped = applyOverlap(c, sec, loop, cur);
  const breathed = breathe(overlapped, sec);
  // Final length-preserving pass guarantees ZERO arm/leg stretching or shrinking after floor clamp / breathing!
  return clampAndFit(breathed);
};

/** Enforce exact bone lengths while keeping hands/head cleanly above the floor line y = 0. */
const clampAndFit = (k: MotionKey): MotionKey => {
  const fit = fitBones(k);
  const [lRoot, rRoot] = shoulderRoots(fit.hipY, fit.shX, fit.shY);
  const keepAbove = (root: P2, el: P2, ha: P2): [P2, P2] => {
    const e: P2 = [el[0], Math.min(el[1], -7)];
    const eFixed = bone(root, e, ARM_UPPER);
    const h: P2 = [ha[0], Math.min(ha[1], -6)];
    let hFixed = bone(eFixed, h, ARM_FORE);
    if (hFixed[1] > -5) {
      // Slide hand cleanly along the floor line y = -5 at exact ARM_FORE radius (0.00px length distortion!)
      const dy = -5 - eFixed[1];
      const rem = Math.sqrt(Math.max(0, ARM_FORE * ARM_FORE - dy * dy));
      const sign = hFixed[0] >= eFixed[0] ? 1 : -1;
      hFixed = [eFixed[0] + sign * rem, -5];
    }
    return [eFixed, hFixed];
  };
  const [lElbow, lHand] = keepAbove(lRoot, fit.lElbow, fit.lHand);
  const [rElbow, rHand] = keepAbove(rRoot, fit.rElbow, fit.rHand);
  return {
    ...fit,
    head: [fit.head[0], Math.min(fit.head[1], -34)],
    lElbow,
    lHand,
    rElbow,
    rHand,
  };
};

/** 12 Principles — Overlapping Action & Follow-Through: head and forearms trail shoulder velocity by ~1.5 frames (~50ms). */
const applyOverlap = (c: MotionClip, sec: number, loop: boolean, cur: MotionKey): MotionKey => {
  if (!loop && sec <= 0.025) return cur;
  const prevSec = loop ? sec - 0.05 : Math.max(0, sec - 0.05);
  const lag = groundKey(sampleRaw(c, prevSec, loop));
  const sh: P2 = [cur.shX, cur.shY];
  const lagHeadRel: P2 = [cur.shX + (lag.head[0] - lag.shX), cur.shY + (lag.head[1] - lag.shY)];
  const head = bone(sh, lp(cur.head, lagHeadRel, 0.2), NECK_LEN);
  const lagLHand: P2 = [cur.lElbow[0] + (lag.lHand[0] - lag.lElbow[0]), cur.lElbow[1] + (lag.lHand[1] - lag.lElbow[1])];
  const lagRHand: P2 = [cur.rElbow[0] + (lag.rHand[0] - lag.rElbow[0]), cur.rElbow[1] + (lag.rHand[1] - lag.rElbow[1])];
  return {
    ...cur,
    head,
    lHand: bone(cur.lElbow, lp(cur.lHand, lagLHand, 0.14), ARM_FORE),
    rHand: bone(cur.rElbow, lp(cur.rHand, lagRHand, 0.14), ARM_FORE),
  };
};

const breathe = (k: MotionKey, sec: number): MotionKey => {
  const b = Math.sin(sec * 1.45) * 0.9;
  const elbowLag = Math.sin(sec * 1.45 - 0.45) * 0.75;
  const weightSway = Math.sin(sec * 0.75) * 0.75;
  const headLag = Math.sin(sec * 0.75 - 0.45) * 0.55;
  const sw = Math.sin(sec * 1.1 + 0.8) * 0.8 * sstep((Math.hypot(k.lHand[0] - k.rHand[0], k.lHand[1] - k.rHand[1]) - 6) / 14);
  const up = (p: P2, k2 = 1, dx = 0): P2 => [p[0] + dx, p[1] - b * k2];
  const hand = (p: P2, s: number): P2 => {
    const w = sstep((-p[1] - 10) / 14);
    return [p[0] + (sw * s + weightSway * 0.45) * w, p[1] - elbowLag * w];
  };
  return {
    ...k,
    shX: k.shX + weightSway,
    shY: k.shY - b,
    head: up(k.head, 1.05, weightSway + headLag * 0.45),
    lElbow: [k.lElbow[0] + weightSway * 0.65, k.lElbow[1] - elbowLag * 0.8],
    rElbow: [k.rElbow[0] + weightSway * 0.65, k.rElbow[1] - elbowLag * 0.8],
    lHand: hand(k.lHand, -1),
    rHand: hand(k.rHand, 1),
  };
};

/** Each key sits in the middle of its hold; between keys a Catmull-Rom curve flows smoothly through poses. */
const sampleRaw = (c: MotionClip, sec: number, loop: boolean): MotionKey => {
  const total = motionDuration(c);
  const s = loop ? ((sec % total) + total) % total : Math.max(0, Math.min(total, sec));
  const n = c.keys.length;
  const at: number[] = [];
  let t = 0;
  for (let i = 0; i < n; i++) {
    at.push(t + (c.holds[i] ?? 0) * 0.5);
    t += (c.holds[i] ?? 0) + (c.moves[i] ?? 0);
  }
  if (s <= at[0]) return fitBones(c.keys[0]);
  if (s >= at[n - 1]) return fitBones(c.keys[n - 1]);
  let i = 0;
  while (i < n - 2 && s > at[i + 1]) i++;
  const u = (s - at[i]) / Math.max(1e-6, at[i + 1] - at[i]);
  const K = (j: number) => c.keys[Math.max(0, Math.min(n - 1, j))];
  const softU = u * 0.68 + u * u * (3 - 2 * u) * 0.32;
  const k = i === 0 && n === 2 ? ease(u) : i === 0 ? u * u * (2 - u) : i === n - 2 ? u * (1 + u - u * u) : softU;
  return splineKeys(K(i - 1), K(i), K(i + 1), K(i + 2), k, i === 0, i === n - 2);
};

/** Catmull-Rom between b and c (a, d shape tangents), with angular arm interpolation so arms swing in smooth arcs instead of shortening mid-swing! */
const splineKeys = (a: MotionKey, b: MotionKey, c: MotionKey, d: MotionKey, u: number, first: boolean, last: boolean): MotionKey => {
  const ta = first ? 0 : 0.5;
  const td = last ? 0 : 0.5;
  const h = (p0: number, p1: number, p2: number, p3: number) => {
    const m1 = (p2 - p0) * ta;
    const m2 = (p3 - p1) * td;
    const u2 = u * u;
    const u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
  };
  const hp = (f: (k: MotionKey) => P2): P2 => [h(f(a)[0], f(b)[0], f(c)[0], f(d)[0]), h(f(a)[1], f(b)[1], f(c)[1], f(d)[1])];
  const raw: MotionKey = {
    hipY: h(a.hipY, b.hipY, c.hipY, d.hipY),
    shX: h(a.shX, b.shX, c.shX, d.shX),
    shY: h(a.shY, b.shY, c.shY, d.shY),
    head: hp((k) => k.head),
    lElbow: hp((k) => k.lElbow),
    lHand: hp((k) => k.lHand),
    rElbow: hp((k) => k.rElbow),
    rHand: hp((k) => k.rHand),
    lKnee: hp((k) => k.lKnee),
    lFoot: hp((k) => k.lFoot),
    rKnee: hp((k) => k.rKnee),
    rFoot: hp((k) => k.rFoot),
    lift: Math.max(0, h(a.lift ?? 0, b.lift ?? 0, c.lift ?? 0, d.lift ?? 0)),
    dx: h(a.dx ?? 0, b.dx ?? 0, c.dx ?? 0, d.dx ?? 0),
    ...((u >= 0.45 ? c.eyesClosed : b.eyesClosed) ? {eyesClosed: true} : {}),
  };
  const out = fitBones(raw);
  // Angular arm arc interpolation between keys b -> c prevents linear shortcuts that fold arms across the chest!
  const [bL, bR] = shoulderRoots(b.hipY, b.shX, b.shY);
  const [cL, cR] = shoulderRoots(c.hipY, c.shX, c.shY);
  const [oL, oR] = shoulderRoots(out.hipY, out.shX, out.shY);
  const [lElbow, lHand] = blendArmAngles(bL, b.lElbow, b.lHand, cL, c.lElbow, c.lHand, oL, u);
  const [rElbow, rHand] = blendArmAngles(bR, b.rElbow, b.rHand, cR, c.rElbow, c.rHand, oR, u);
  return {...out, lElbow, lHand, rElbow, rHand};
};

const angOf = (p: P2, q: P2) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const lerpAng = (x: number, y: number, k: number) => {
  let d = y - x;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return x + d * k;
};
const blendArmAngles = (
  ra: P2,
  ea: P2,
  ha: P2,
  rb: P2,
  eb: P2,
  hb: P2,
  root: P2,
  k: number,
): [P2, P2] => {
  const uAng = lerpAng(angOf(ra, ea), angOf(rb, eb), k);
  const fAng = lerpAng(angOf(ea, ha), angOf(eb, hb), k);
  const e: P2 = [root[0] + Math.sin(uAng) * ARM_UPPER, root[1] + Math.cos(uAng) * ARM_UPPER];
  const h: P2 = [e[0] + Math.sin(fAng) * ARM_FORE, e[1] + Math.cos(fAng) * ARM_FORE];
  return [e, h];
};

export const blendKeys = (a: MotionKey, b: MotionKey, k: number): MotionKey => {
  const raw: MotionKey = {
    hipY: lerp(a.hipY, b.hipY, k),
    shX: lerp(a.shX, b.shX, k),
    shY: lerp(a.shY, b.shY, k),
    head: lp(a.head, b.head, k),
    lElbow: lp(a.lElbow, b.lElbow, k),
    lHand: lp(a.lHand, b.lHand, k),
    rElbow: lp(a.rElbow, b.rElbow, k),
    rHand: lp(a.rHand, b.rHand, k),
    lKnee: lp(a.lKnee, b.lKnee, k),
    lFoot: lp(a.lFoot, b.lFoot, k),
    rKnee: lp(a.rKnee, b.rKnee, k),
    rFoot: lp(a.rFoot, b.rFoot, k),
    lift: Math.max(0, lerp(a.lift ?? 0, b.lift ?? 0, k)),
    dx: lerp(a.dx ?? 0, b.dx ?? 0, k),
    ...((k >= 0.5 ? b.eyesClosed : a.eyesClosed) ? {eyesClosed: true} : {}),
  };
  const out = fitBones(raw);
  const [aL, aR] = shoulderRoots(a.hipY, a.shX, a.shY);
  const [bL, bR] = shoulderRoots(b.hipY, b.shX, b.shY);
  const [oL, oR] = shoulderRoots(out.hipY, out.shX, out.shY);
  [out.lElbow, out.lHand] = blendArmAngles(aL, a.lElbow, a.lHand, bL, b.lElbow, b.lHand, oL, k);
  [out.rElbow, out.rHand] = blendArmAngles(aR, a.rElbow, a.rHand, bR, b.rElbow, b.rHand, oR, k);
  return out;
};

/** Reset EVERY bone to exact constant anatomical Stickman lengths (33/31 arms, 35/35 legs, 74 spine, 44 neck). */
const fitBones = (r: MotionKey): MotionKey => {
  const hipY = r.hipY;
  const sh: P2 = bone([0, hipY], [r.shX, r.shY], SPINE_LEN);
  const [lRoot, rRoot] = shoulderRoots(hipY, sh[0], sh[1]);
  const lElbow = bone(lRoot, r.lElbow, ARM_UPPER);
  const rElbow = bone(rRoot, r.rElbow, ARM_UPPER);
  const lHand = bone(lElbow, r.lHand, ARM_FORE);
  const rHand = bone(rElbow, r.rHand, ARM_FORE);
  const lKnee = bone([-8, hipY + 4], r.lKnee, LEG_THIGH);
  const rKnee = bone([8, hipY + 4], r.rKnee, LEG_THIGH);
  return {
    hipY,
    shX: sh[0],
    shY: sh[1],
    head: bone(sh, r.head, NECK_LEN),
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee,
    lFoot: bone(lKnee, r.lFoot, LEG_SHIN),
    rKnee,
    rFoot: bone(rKnee, r.rFoot, LEG_SHIN),
    ...(r.lift && r.lift > 0.1 ? {lift: r.lift} : {}),
    ...(r.dx && Math.abs(r.dx) > 0.05 ? {dx: r.dx} : {}),
    ...(r.eyesClosed ? {eyesClosed: true} : {}),
  };
};

/** The drawn standing pose as a side-profile motion key (exact 33/31 arms from shoulderRoots). */
export const standKey = (): MotionKey => {
  const [lRoot, rRoot] = shoulderRoots(-70, 0, -144);
  const [lElbow, lHand] = hangArm(lRoot, 1);
  const [rElbow, rHand] = hangArm(rRoot, -1);
  return {
    hipY: -70,
    shX: 0,
    shY: -144,
    head: [0, -188],
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee: [-6, -34],
    lFoot: [-8, 0],
    rKnee: [10, -34],
    rFoot: [10, 0],
  };
};

/** Relaxed hanging arm of exact length (33 + 31 = 64px). */
export const hangArm = (root: P2, side: -1 | 1): [P2, P2] => {
  const a = side * 0.18;
  const b = side * 0.12;
  const e: P2 = [root[0] + Math.sin(a) * ARM_UPPER, root[1] + Math.cos(a) * ARM_UPPER];
  return [e, [e[0] + Math.sin(b) * ARM_FORE, e[1] + Math.cos(b) * ARM_FORE]];
};

/** Bowing: shorten the neck gently as the back tips steeply forward/back so the head stays tucked naturally on the shoulders. */
const tuckHead = (k: MotionKey): MotionKey => {
  const back = Math.abs(Math.atan2(k.shX, k.hipY - k.shY));
  const t = sstep((back - 0.15) / 0.65);
  if (t <= 0) return k;
  const len = NECK_LEN - 12 * t;
  return {...k, head: bone([k.shX, k.shY], k.head, len)};
};

/** Turn a motion pose into the Stickman's customRig (exact 2-bone joint coordinates, zero root shifting). */
export const rigFromMotion = (m0: MotionKey): StickCustomRig => {
  const m = tuckHead(m0);
  return {
    headTiltDeg: Math.max(-42, Math.min(42, ((Math.atan2(m.head[0] - m.shX, m.shY - m.head[1]) * 180) / Math.PI) * 0.78)),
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
    ...(m.dx ? {rootDx: m.dx} : {}),
    ...(m.eyesClosed ? {eyesClosed: true} : {}),
    joints: true,
  };
};
