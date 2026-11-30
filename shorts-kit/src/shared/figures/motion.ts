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
const close = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 8; // hands joined or side by side (paired arms are ~4 px apart)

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

/** Pose at time `sec`. Like the drawn poses, the body never stops dead: the path runs smoothly THROUGH the key
 *  poses (spline, no hold → move → hold jerks) and a light breath keeps it alive while a pose is held. */
export const sampleMotion = (c: MotionClip, sec: number, loop = false): MotionKey => breathe(groundKey(sampleRaw(c, sec, loop)), sec);

const breathe = (k: MotionKey, sec: number): MotionKey => {
  const b = Math.sin(sec * 2.4) * 1.3; // chest rises / falls ~2.6 px, ≈ 0.4 Hz like the drawn idle
  // hands drift a little apart / together — but joined hands move as one (they must not separate)
  const sw = Math.sin(sec * 1.7 + 0.8) * 1.2 * sstep((Math.hypot(k.lHand[0] - k.rHand[0], k.lHand[1] - k.rHand[1]) - 6) / 14);
  const up = (p: P2, k2 = 1): P2 => [p[0], p[1] - b * k2];
  // a hand on the floor stays put (faded in smoothly near the floor, no on/off switch)
  const hand = (p: P2, s: number): P2 => {
    const w = sstep((-p[1] - 10) / 14);
    return [p[0] + sw * s * w, p[1] - b * w];
  };
  return {
    ...k,
    shY: k.shY - b,
    head: up(k.head, 1.1),
    lElbow: up(k.lElbow, 0.9),
    rElbow: up(k.rElbow, 0.9),
    lHand: hand(k.lHand, -1),
    rHand: hand(k.rHand, 1),
  };
};

/** Each key sits in the middle of its hold; between keys a Catmull-Rom curve (keys before / after shape the
 *  speed), so a movement flows into the next instead of easing to a stop at every key. */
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
  if (s <= at[0]) return c.keys[0];
  if (s >= at[n - 1]) return c.keys[n - 1];
  let i = 0;
  while (i < n - 2 && s > at[i + 1]) i++;
  const u = (s - at[i]) / Math.max(1e-6, at[i + 1] - at[i]);
  const K = (j: number) => c.keys[Math.max(0, Math.min(n - 1, j))];
  // first / last segment: start and end at rest (eased), interior keys are passed through with speed
  const k = i === 0 && n === 2 ? ease(u) : i === 0 ? u * u * (2 - u) : i === n - 2 ? u * (1 + u - u * u) : u;
  return splineKeys(K(i - 1), K(i), K(i + 1), K(i + 2), k, i === 0, i === n - 2);
};

/** Catmull-Rom between b and c (a, d shape the tangents), then bones re-set to their lengths. */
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
  };
  return fitBones(raw, b, close(b.lHand, b.rHand) && close(c.lHand, c.rHand));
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
  };
  const palms = close(a.lHand, a.rHand) && close(b.lHand, b.rHand);
  const out = fitBones(raw, a, palms);
  if (palms) return out;
  // arms blend by joint ANGLE (shoulder, elbow), not by position: a position blend squeezes a big swing into a
  // few frames and folds the forearm mid-way; angles turn evenly the whole way
  const ang = (p: P2, q: P2) => Math.atan2(q[0] - p[0], q[1] - p[1]);
  const la = (x: number, y: number) => {
    let d = y - x;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return x + d * k;
  };
  const build = (root: P2, u: number, f: number): [P2, P2] => {
    const e: P2 = [root[0] + Math.sin(u) * 37, root[1] + Math.cos(u) * 37];
    return [e, [e[0] + Math.sin(f) * 35, e[1] + Math.cos(f) * 35]];
  };
  // an arm that is not exactly its own length from its shoulder (a paired back arm) keeps that difference,
  // faded across the blend, so the blend starts on `a` and lands exactly on `b`
  const miss = (r: P2, e: P2, h: P2): [P2, P2] => {
    const [e2, h2] = build(r, ang(r, e), ang(e, h));
    return [[e[0] - e2[0], e[1] - e2[1]], [h[0] - h2[0], h[1] - h2[1]]];
  };
  const arm = (ra: P2, ea: P2, ha: P2, rb: P2, eb: P2, hb: P2, root: P2): [P2, P2] => {
    const [e, h] = build(root, la(ang(ra, ea), ang(rb, eb)), la(ang(ea, ha), ang(eb, hb)));
    const [ma, mha] = miss(ra, ea, ha);
    const [mb, mhb] = miss(rb, eb, hb);
    const me = lp(ma, mb, k);
    const mh = lp(mha, mhb, k);
    return [[e[0] + me[0], e[1] + me[1]], [h[0] + mh[0], h[1] + mh[1]]];
  };
  const lr = (m: MotionKey): P2 => [m.shX - 14, m.shY + 8];
  const rr = (m: MotionKey): P2 => [m.shX + 12, m.shY + 10];
  [out.lElbow, out.lHand] = arm(lr(a), a.lElbow, a.lHand, lr(b), b.lElbow, b.lHand, lr(out));
  [out.rElbow, out.rHand] = arm(rr(a), a.rElbow, a.rHand, rr(b), b.rElbow, b.rHand, rr(out));
  return out;
};

/** Interpolated joints → the same pose with every bone back at its stickman length (no stretching limbs). */
const fitBones = (r: MotionKey, ref: MotionKey, palms: boolean): MotionKey => {
  const hipY = r.hipY;
  const sh: P2 = bone([0, hipY], [r.shX, r.shY], Math.hypot(ref.shX, ref.shY - ref.hipY));
  const lRoot: P2 = [sh[0] - 14, sh[1] + 8];
  const rRoot: P2 = [sh[0] + 12, sh[1] + 10];
  let lElbow = bone(lRoot, r.lElbow, 37);
  let rElbow = bone(rRoot, r.rElbow, 37);
  let lHand = bone(lElbow, r.lHand, 35);
  let rHand = bone(rElbow, r.rHand, 35);
  // hands together on both sides of the stretch (palms joined / arms side by side) → the back arm stays a copy of
  // the front arm at the same small offset all the way (rigFromMotion draws it from a shoulder beside the front one)
  if (palms) {
    lElbow = [rElbow[0] + r.lElbow[0] - r.rElbow[0], rElbow[1] + r.lElbow[1] - r.rElbow[1]];
    lHand = [rHand[0] + r.lHand[0] - r.rHand[0], rHand[1] + r.lHand[1] - r.rHand[1]];
  }
  const lKnee = bone([-8, hipY + 4], r.lKnee, 38);
  const rKnee = bone([8, hipY + 4], r.rKnee, 38);
  return {
    hipY,
    shX: sh[0],
    shY: sh[1],
    head: bone(sh, r.head, 44),
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee,
    lFoot: bone(lKnee, r.lFoot, 38),
    rKnee,
    rFoot: bone(rKnee, r.rFoot, 38),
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
  const lRoot: P2 = [k.shX - 14, k.shY + 8];
  const rRoot: P2 = [k.shX + 12, k.shY + 10];
  // a tucked arm moves toward the plain relaxed arm of the drawn standing pose. Weighted, never switched on/off:
  // hands together on purpose (palms joined, both on the floor) → weight 0; the more apart and tucked → toward 1,
  // so an arm can never jump between two places from one frame to the next.
  const apart = sstep((Math.hypot(k.lHand[0] - k.rHand[0], k.lHand[1] - k.rHand[1]) - 6) / 14);
  // an arm stretched out (hand far from its shoulder) is a deliberate reach, not an arm stuck to the chest
  const bent = (root: P2, h: P2) => 1 - sstep((Math.hypot(h[0] - root[0], h[1] - root[1]) - 52) / 12);
  const wl = apart * bent(lRoot, k.lHand) * sstep((k.lHand[0] - (k.shX - 38)) / 16);
  const wr = apart * bent(rRoot, k.rHand) * sstep((k.shX + 38 - k.rHand[0]) / 16);
  const toward = (root: P2, e0: P2, h0: P2, side: -1 | 1, w: number): [P2, P2] => {
    if (w <= 0) return [e0, h0];
    const [e1, h1] = hangArm(root, side);
    const e = bone(root, lp(e0, e1, w), 37);
    return [e, bone(e, lp(h0, h1, w), 35)];
  };
  const [lElbow, lHand] = toward(lRoot, k.lElbow, k.lHand, -1, wl);
  const [rElbow, rHand] = toward(rRoot, k.rElbow, k.rHand, 1, wr);
  return {...k, lElbow, lHand, rElbow, rHand};
};
const sstep = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/** The drawn standing pose as a motion key: clips start from it and return to it, so there is no pop at the
 *  switch between drawn and captured movement. */
export const standKey = (): MotionKey => {
  const [lElbow, lHand] = hangArm([-14, -136], -1);
  const [rElbow, rHand] = hangArm([12, -134], 1);
  return {hipY: -70, shX: 0, shY: -144, head: [0, -188], lElbow, lHand, rElbow, rHand,
    lKnee: [-9, -28], lFoot: [-10, 0], rKnee: [9, -28], rFoot: [10, 0]};
};

/** Relaxed hanging arm (as in the drawn standing pose): nearly straight, angled slightly away from the body. */
export const hangArm = (root: P2, side: -1 | 1): [P2, P2] => {
  const a = side * 0.3; // upper arm ≈ 17° out → hand ≈ ±35 from the spine, like the drawn pose
  const b = side * 0.22; // forearm a touch less: the elbow is soft, not bent
  const e: P2 = [root[0] + Math.sin(a) * 37, root[1] + Math.cos(a) * 37];
  return [e, [e[0] + Math.sin(b) * 35, e[1] + Math.cos(b) * 35]];
};

/** Bowing: the big cartoon head on a full-length neck juts out in front of the shoulders and looks like it is
 *  falling off. Shorten the neck as the back tips forward (44 → 28 at 40°+), so the head tucks down onto the
 *  shoulders — lower, and still attached. */
const tuckHead = (k: MotionKey): MotionKey => {
  const back = Math.abs(Math.atan2(k.shX, k.hipY - k.shY));
  const t = sstep((back - 0.12) / 0.58);
  if (t <= 0) return k;
  const len = 44 - 16 * t;
  return {...k, head: bone([k.shX, k.shY], k.head, len)};
};

/** Turn a motion pose into the Stickman's customRig (joints, not bezier controls). */
export const rigFromMotion = (m0: MotionKey): StickCustomRig => {
  // every key pose now places its arms explicitly (build-motion), so no runtime arm correction: re-placing arms
  // while blending between poses made an arm shoot out for a frame or two
  const m = tuckHead(m0);
  // joined palms: in a side view both shoulders are in nearly the same place, so the back arm runs just behind
  // the front one, parallel (never crossing the chest from the far shoulder). Weighted by how close the hands
  // are, so it eases in / out with the movement.
  const w = sstep((22 - Math.hypot(m.lHand[0] - m.rHand[0], m.lHand[1] - m.rHand[1])) / 14);
  const shift: P2 = [21 * w, 0]; // back shoulder: shX - 14 → shX + 7 (front one is shX + 12)
  const off: P2 = [-5, -3]; // back arm / hand sits a little behind and above the front one
  const lElbow: P2 = w > 0 ? lp(m.lElbow, [m.rElbow[0] + off[0], m.rElbow[1] + off[1]], w) : m.lElbow;
  const lHand: P2 = w > 0 ? lp(m.lHand, [m.rHand[0] + off[0] * 0.6, m.rHand[1] + off[1]], w) : m.lHand;
  return {
  // the head leans with the neck (bowing → face turns down toward the floor, the head stays on the neck)
  headTiltDeg: Math.max(-35, Math.min(35, (Math.atan2(m.head[0] - m.shX, m.shY - m.head[1]) * 180) / Math.PI * 0.75)),
  leanX: m.shX,
  hipY: m.hipY,
  shY: m.shY,
  head: m.head,
  lElbow,
  lHand,
  lArmShift: shift,
  rElbow: m.rElbow,
  rHand: m.rHand,
  lKnee: m.lKnee,
  lFoot: m.lFoot,
  rKnee: m.rKnee,
  rFoot: m.rFoot,
  joints: true,
  };
};
