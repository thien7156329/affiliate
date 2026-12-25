/**
 * Biomechanical Keyframe Animation Trainer for Stickman.
 * Builds length-preserving, ground-locked (or smoothly airborne via `lift`), 100% uncrossed MotionClips
 * using the exact unified Stickman skeleton (`spine 74, neck 44, upper 33, fore 31, thigh 35, shin 35`)
 * and spine-rotated side-profile shoulder sockets (`shoulderRoots`: far `lArm` BEHIND torso, near `rArm` IN FRONT).
 * Kneeling / prone poses use `solveKneelLeg` so knees, shins, and tucked feet rest 100% flat on the floor.
 *
 * Run: `cd shorts-kit && bun scripts/motion/train-animations.ts`
 */
import {mkdirSync, readdirSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {
  ARM_FORE,
  ARM_UPPER,
  LEG_SHIN,
  LEG_THIGH,
  NECK_LEN,
  SPINE_LEN,
  groundKey,
  shoulderRoots,
  type MotionClip,
  type MotionKey,
  type P2,
} from "../../src/shared/figures/motion";

const RAD = Math.PI / 180;
const r1 = (v: number) => Math.round(v * 10) / 10;
const rp = (p: P2): P2 => [r1(p[0]), r1(p[1])];

type ElbowDir = "down" | "up" | "back" | "front";

type PoseSpec = {
  /** Spine tilt degrees from upright (+ = leaning forward +x, - = arching backward -x) */
  spineDeg: number;
  /** Head/neck tilt degrees from upright (+ = looking down/forward, - = tilting back/up) */
  neckDeg?: number;
  /** Hip height above ground origin (negative y; stand ≈ -66, squat ≈ -42, kneel ≈ -42, seated ≈ -16) */
  hipY: number;
  /** Left (far) foot target [x, y] relative to ground origin (0, 0) */
  lFoot: P2;
  /** Right (near) foot target [x, y] relative to ground origin (0, 0) */
  rFoot: P2;
  /** Explicit grounded kneeling/prone leg: knee rests at `y = -8` and 35px shin lies 100% FLAT along floor behind it */
  lKneelDir?: "fwd" | "back";
  rKneelDir?: "fwd" | "back";
  /** Bend knee backward (-x) for trailing airborne kick */
  lKneeBack?: boolean;
  rKneeBack?: boolean;
  /** Left (far, behind torso) hand target [dx, dy] relative to its rotated shoulder socket `lRoot` */
  lHand: P2;
  /** Right (near, in front of torso) hand target [dx, dy] relative to its rotated shoulder socket `rRoot` */
  rHand: P2;
  /** Anatomical elbow bend preference (default "down" for forward reaches, "back" for downward reaches) */
  lBend?: ElbowDir;
  rBend?: ElbowDir;
  /** Airborne height (px) above floor y = 0 (0 = grounded) */
  lift?: number;
  /** Optional horizontal root travel offset (+x forward, -x backward) for physical recoil/crawl/leap */
  dx?: number;
  /** Close eyes cleanly (e.g. fainted unconscious at the end of collapse-faint) */
  eyesClosed?: boolean;
};

/** 2-bone anatomical knee IK (knees bend forward +x unless explicitly trailing backward in mid-air). */
const solveKnee = (hip: P2, foot: P2, l1: number, l2: number, bendBack = false): [P2, P2] => {
  const dx = foot[0] - hip[0];
  const dy = foot[1] - hip[1];
  const d = Math.max(12, Math.min(Math.hypot(dx, dy) || 1, l1 + l2 - 0.15));
  const base = Math.atan2(dy, dx);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const k1: P2 = [hip[0] + Math.cos(base - a) * l1, hip[1] + Math.sin(base - a) * l1];
  const k2: P2 = [hip[0] + Math.cos(base + a) * l1, hip[1] + Math.sin(base + a) * l1];
  const knee = bendBack ? (k1[0] < k2[0] ? k1 : k2) : k1[0] > k2[0] ? k1 : k2;
  const end: P2 = [hip[0] + Math.cos(base) * d, hip[1] + Math.sin(base) * d];
  return [knee, end];
};

/** Grounded kneeling / prone leg: knee rests at y = -8 at exact LEG_THIGH distance, exact LEG_SHIN lies flat along floor behind knee! */
const solveKneelLeg = (hip: P2, dir: "fwd" | "back"): [P2, P2] => {
  const kneeY = -8;
  const dy = kneeY - hip[1];
  const reachX = Math.sqrt(Math.max(4, LEG_THIGH * LEG_THIGH - dy * dy));
  const kneeX = hip[0] + (dir === "fwd" ? reachX : -reachX);
  const knee: P2 = [kneeX, kneeY];
  const foot: P2 = [kneeX - LEG_SHIN, -8];
  return [knee, foot];
};

/**
 * Exact constant-length 2-bone arm IK (`ARM_UPPER = 33`, `ARM_FORE = 31` -> 64px max).
 * Enforces minimum 26px distance from shoulder so elbows NEVER fold into awkward sharp hairpin spikes!
 */
const solveArm = (root: P2, rel: P2, dir: ElbowDir = "down"): [P2, P2] => {
  const dx = rel[0];
  const dy = rel[1];
  const rawD = Math.hypot(dx, dy) || 0.001;
  const d = Math.max(26, Math.min(rawD, ARM_UPPER + ARM_FORE - 0.15));
  const base = Math.atan2(dy, dx);
  const a = Math.acos(Math.max(-1, Math.min(1, (ARM_UPPER * ARM_UPPER + d * d - ARM_FORE * ARM_FORE) / (2 * ARM_UPPER * d))));
  const e1: P2 = [root[0] + Math.cos(base + a) * ARM_UPPER, root[1] + Math.sin(base + a) * ARM_UPPER];
  const e2: P2 = [root[0] + Math.cos(base - a) * ARM_UPPER, root[1] + Math.sin(base - a) * ARM_UPPER];
  let elbow: P2;
  if (dir === "down") elbow = e1[1] >= e2[1] ? e1 : e2;
  else if (dir === "up") elbow = e1[1] <= e2[1] ? e1 : e2;
  else if (dir === "back") elbow = e1[0] <= e2[0] ? e1 : e2;
  else elbow = e1[0] >= e2[0] ? e1 : e2;
  const end: P2 = [root[0] + Math.cos(base) * d, root[1] + Math.sin(base) * d];
  return [elbow, end];
};

const makeKey = (s: PoseSpec): MotionKey => {
  const hipY = s.hipY;
  const sa = s.spineDeg * RAD;
  const na = (s.neckDeg ?? s.spineDeg * 0.72) * RAD;
  const shX = Math.sin(sa) * SPINE_LEN;
  const shY = hipY - Math.cos(sa) * SPINE_LEN;
  const head: P2 = [shX + Math.sin(na) * NECK_LEN, shY - Math.cos(na) * NECK_LEN];

  const [lRoot, rRoot] = shoulderRoots(hipY, shX, shY);
  const [lElbow, lHand] = solveArm(lRoot, s.lHand, s.lBend ?? "down");
  const [rElbow, rHand] = solveArm(rRoot, s.rHand, s.rBend ?? "down");

  const [lKnee, lFoot] = s.lKneelDir
    ? solveKneelLeg([-8, hipY + 4], s.lKneelDir)
    : solveKnee([-8, hipY + 4], s.lFoot, LEG_THIGH, LEG_SHIN, Boolean(s.lKneeBack));
  const [rKnee, rFoot] = s.rKneelDir
    ? solveKneelLeg([8, hipY + 4], s.rKneelDir)
    : solveKnee([8, hipY + 4], s.rFoot, LEG_THIGH, LEG_SHIN, Boolean(s.rKneeBack));

  const raw: MotionKey = {
    hipY,
    shX,
    shY,
    head,
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee,
    lFoot,
    rKnee,
    rFoot,
    ...(s.lift && s.lift > 0 ? {lift: s.lift} : {}),
    ...(s.dx ? {dx: s.dx} : {}),
    ...(s.eyesClosed ? {eyesClosed: true} : {}),
  };
  const g = groundKey(raw);
  return {
    hipY: r1(g.hipY),
    shX: r1(g.shX),
    shY: r1(g.shY),
    head: rp(g.head),
    lElbow: rp(g.lElbow),
    lHand: rp(g.lHand),
    rElbow: rp(g.rElbow),
    rHand: rp(g.rHand),
    lKnee: rp(g.lKnee),
    lFoot: rp(g.lFoot),
    rKnee: rp(g.rKnee),
    rFoot: rp(g.rFoot),
    ...(g.lift && g.lift > 0 ? {lift: r1(g.lift)} : {}),
    ...(g.dx ? {dx: r1(g.dx)} : {}),
    ...(g.eyesClosed ? {eyesClosed: true} : {}),
  };
};

/**
 * 15 Trained Biomechanical Motion Clips — ZERO arm crossing, 100% constant 33+31=64px arm length, grounded flat kneeling!
 * Convention:
 * - `lHand` = FAR arm (behind torso, starts at `lRoot ≈ shX+7`): leads slightly forward (+X) or sweeps UP-FRONT!
 * - `rHand` = NEAR arm (in front of torso, starts at `rRoot ≈ shX-4`): follows cleanly parallel or sweeps OUT-BACK!
 */
const CLIPS: MotionClip[] = [
  // 1. LIFT-HEAVY (Ref 1 & 3: look -> bend grab -> squash -> hip pull -> chest dip -> overhead hoist -> lockout -> lower)
  {
    name: "lift-heavy",
    keys: [
      makeKey({spineDeg: 8, neckDeg: 24, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [12, 58], rHand: [2, 60], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 58, neckDeg: 54, hipY: -54, lFoot: [-14, 0], rFoot: [14, 0], lHand: [16, 60], rHand: [4, 62], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 34, neckDeg: 18, hipY: -40, lFoot: [-16, 0], rFoot: [16, 0], lHand: [30, 52], rHand: [20, 56], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 18, neckDeg: 8, hipY: -58, lFoot: [-12, 0], rFoot: [14, 0], lHand: [44, 34], rHand: [36, 38], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 8, neckDeg: -4, hipY: -46, lFoot: [-16, 0], rFoot: [16, 0], lHand: [48, -6], rHand: [40, 2], lBend: "down", rBend: "down"}),
      // K6: Explosive overhead hoist (tiny tiptoe lift): wide open arms framing head cleanly with ZERO face overlap!
      makeKey({spineDeg: -6, neckDeg: -10, hipY: -68, lFoot: [-10, 0], rFoot: [12, 0], lHand: [36, -50], rHand: [-36, -50], lBend: "front", rBend: "back", lift: 10}),
      // K7: Proud overhead lockout — clean open arms framing face (zero overlap, exact 64px!)
      makeKey({spineDeg: -3, neckDeg: -6, hipY: -66, lFoot: [-12, 0], rFoot: [14, 0], lHand: [38, -48], rHand: [-36, -50], lBend: "front", rBend: "back"}),
      makeKey({spineDeg: 4, neckDeg: 4, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [14, 58], rHand: [0, 60], lBend: "back", rBend: "back"}),
    ],
    holds: [0.2, 0.14, 0.22, 0.08, 0.14, 0.06, 0.44, 0.24],
    moves: [0.32, 0.24, 0.26, 0.22, 0.22, 0.24, 0.34],
  },

  // 2. HEAVE-THROW (Ref 2 Richard Williams: look -> anticipate -> deep grip -> arch lift -> overhead -> tip -> slam -> recover)
  {
    name: "heave-throw",
    keys: [
      makeKey({spineDeg: 12, neckDeg: 28, hipY: -66, lFoot: [-10, 0], rFoot: [10, 0], lHand: [14, 58], rHand: [0, 60], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: -10, neckDeg: -6, hipY: -66, lFoot: [-14, 0], rFoot: [14, 0], lHand: [26, 46], rHand: [-36, 42], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 48, neckDeg: 38, hipY: -40, lFoot: [-18, 0], rFoot: [18, 0], lHand: [28, 52], rHand: [18, 56], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: -14, neckDeg: -16, hipY: -54, lFoot: [-18, 0], rFoot: [20, 0], lHand: [50, 8], rHand: [42, 16], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: -10, neckDeg: -14, hipY: -62, lFoot: [-16, 0], rFoot: [18, 0], lHand: [38, -48], rHand: [-38, -48], lBend: "front", rBend: "back"}),
      makeKey({spineDeg: 18, neckDeg: 14, hipY: -60, lFoot: [-20, 0], rFoot: [22, 0], lHand: [56, -24], rHand: [46, -18], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 48, neckDeg: 36, hipY: -50, lFoot: [-24, 0], rFoot: [24, 0], lHand: [48, 38], rHand: [38, 44], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 8, neckDeg: 6, hipY: -64, lFoot: [-14, 0], rFoot: [16, 0], lHand: [32, 46], rHand: [-18, 54], lBend: "down", rBend: "down"}),
    ],
    holds: [0.18, 0.12, 0.2, 0.22, 0.18, 0.06, 0.28, 0.24],
    moves: [0.24, 0.26, 0.32, 0.28, 0.22, 0.16, 0.3],
  },

  // 3. CARRY-PUTDOWN (Ref 4c Studio Ghibli Chihiro: look -> deep fold -> counterbalance carry steps -> lunge put down -> catch breath)
  {
    name: "carry-putdown",
    keys: [
      makeKey({spineDeg: 8, neckDeg: 24, hipY: -66, lFoot: [-10, 0], rFoot: [10, 0], lHand: [14, 58], rHand: [0, 60], lBend: "back", rBend: "back", dx: 0}),
      makeKey({spineDeg: 62, neckDeg: 58, hipY: -52, lFoot: [-14, 0], rFoot: [16, 0], lHand: [18, 58], rHand: [6, 60], lBend: "back", rBend: "back", dx: 0}),
      makeKey({spineDeg: -14, neckDeg: -8, hipY: -60, lFoot: [-18, 0], rFoot: [18, 0], lHand: [54, 16], rHand: [44, 24], lBend: "down", rBend: "down", dx: 4}),
      makeKey({spineDeg: -12, neckDeg: -6, hipY: -56, lFoot: [-24, 0], rFoot: [22, 0], lHand: [54, 14], rHand: [44, 22], lBend: "down", rBend: "down", dx: 18}),
      makeKey({spineDeg: -8, neckDeg: -2, hipY: -64, lFoot: [-6, 0], rFoot: [8, 0], lHand: [52, 18], rHand: [42, 26], lBend: "down", rBend: "down", dx: 30}),
      makeKey({spineDeg: 14, neckDeg: 10, hipY: -56, lFoot: [-22, 0], rFoot: [22, 0], lHand: [56, 22], rHand: [46, 28], lBend: "down", rBend: "down", dx: 42}),
      makeKey({spineDeg: 36, neckDeg: 26, hipY: -52, lFoot: [-34, -16], rFoot: [18, 0], lHand: [52, 34], rHand: [42, 40], lBend: "down", rBend: "down", dx: 48}),
      makeKey({spineDeg: 40, neckDeg: 42, hipY: -58, lFoot: [-16, 0], rFoot: [14, 0], lHand: [44, 42], rHand: [34, 46], lBend: "back", rBend: "back", dx: 48}),
    ],
    holds: [0.16, 0.2, 0.16, 0.14, 0.12, 0.14, 0.18, 0.52],
    moves: [0.28, 0.3, 0.24, 0.22, 0.24, 0.22, 0.26],
  },

  // 4. LEAP-JOY (Ref 1 bottom: squash -> takeoff -> airborne arched leap -> flourish -> cushioned land -> settle)
  {
    name: "leap-joy",
    keys: [
      makeKey({spineDeg: 20, neckDeg: 10, hipY: -44, lFoot: [-14, 0], rFoot: [14, 0], lHand: [-30, 48], rHand: [-46, 38], lBend: "down", rBend: "down", dx: 0}),
      makeKey({spineDeg: -4, neckDeg: -8, hipY: -68, lFoot: [-12, 0], rFoot: [10, -4], lHand: [46, -42], rHand: [-40, -46], lBend: "down", rBend: "down", lift: 14, dx: 10}),
      makeKey({spineDeg: -12, neckDeg: -14, hipY: -66, lFoot: [-44, -22], rFoot: [20, 0], lKneeBack: true, lHand: [54, -30], rHand: [-56, -24], lBend: "down", rBend: "down", lift: 48, dx: 24}),
      makeKey({spineDeg: -8, neckDeg: -10, hipY: -64, lFoot: [-52, -30], rFoot: [16, 0], lKneeBack: true, lHand: [58, -16], rHand: [-52, -34], lBend: "down", rBend: "down", lift: 40, dx: 34}),
      makeKey({spineDeg: 14, neckDeg: 8, hipY: -44, lFoot: [-14, 0], rFoot: [18, 0], lHand: [42, 34], rHand: [-34, 38], lBend: "down", rBend: "down", dx: 38}),
      makeKey({spineDeg: 0, neckDeg: 0, hipY: -66, lFoot: [-10, 0], rFoot: [10, 0], lHand: [16, 58], rHand: [-6, 60], lBend: "back", rBend: "back", dx: 38}),
    ],
    holds: [0.16, 0.04, 0.14, 0.1, 0.14, 0.25],
    moves: [0.18, 0.22, 0.18, 0.22, 0.26],
  },

  // 5. CROUCH-CRAWL (Ref 4b 14-frame arc: stand -> bend -> squat -> palms down -> grounded flat hands & knees -> crawl -> reach forward!)
  {
    name: "crouch-crawl",
    keys: [
      makeKey({spineDeg: 6, neckDeg: 18, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [14, 58], rHand: [-4, 60], lBend: "back", rBend: "back", dx: 0}),
      makeKey({spineDeg: 32, neckDeg: 30, hipY: -56, lFoot: [-14, 0], rFoot: [16, 0], lHand: [26, 54], rHand: [10, 58], lBend: "back", rBend: "back", dx: 6}),
      makeKey({spineDeg: 50, neckDeg: 36, hipY: -38, lFoot: [-18, 0], rFoot: [18, 0], lHand: [30, 48], rHand: [16, 52], lBend: "back", rBend: "back", dx: 14}),
      makeKey({spineDeg: 68, neckDeg: 38, hipY: -32, lFoot: [-24, 0], rFoot: [-10, 0], lHand: [20, 46], rHand: [6, 50], lBend: "back", rBend: "back", dx: 22}),
      // K5-K7: Grounded flat knees & shins along floor (ZERO floating feet!)
      makeKey({spineDeg: 76, neckDeg: 32, hipY: -32, lFoot: [-34, -8], rFoot: [-18, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [20, 44], rHand: [4, 48], lBend: "back", rBend: "back", dx: 32}),
      makeKey({spineDeg: 78, neckDeg: 26, hipY: -30, lFoot: [-38, -8], rFoot: [-22, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [50, 20], rHand: [4, 48], lBend: "down", rBend: "back", dx: 42}),
      makeKey({spineDeg: 80, neckDeg: 22, hipY: -30, lFoot: [-40, -8], rFoot: [-24, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [62, 2], rHand: [4, 48], lBend: "down", rBend: "back", dx: 50}),
    ],
    holds: [0.14, 0.04, 0.06, 0.08, 0.08, 0.08, 0.48],
    moves: [0.22, 0.22, 0.22, 0.22, 0.22, 0.24],
  },

  // 6. KNOCKBACK-FALL (Ref 4d Action Sheet: hit flinch -> airborne tumble -> open impact -> rebound -> OPEN sprawled KO, ZERO co rúm!)
  {
    name: "knockback-fall",
    keys: [
      makeKey({spineDeg: -22, neckDeg: -24, hipY: -60, lFoot: [-16, 0], rFoot: [26, -22], lHand: [48, -22], rHand: [-44, 28], lBend: "down", rBend: "down", dx: 0}),
      makeKey({spineDeg: -48, neckDeg: -40, hipY: -50, lFoot: [26, -24], rFoot: [44, -36], lHand: [36, -42], rHand: [-46, 22], lBend: "down", rBend: "down", lift: 28, dx: -26}),
      // K3: Hard back impact — legs kick high, BOTH arms fling WIDE OPEN (lArm past head, rArm bounced up into air — ZERO curling!)
      makeKey({spineDeg: -72, neckDeg: -50, hipY: -18, lFoot: [42, -28], rFoot: [56, -36], lHand: [-58, -18], rHand: [30, -52], lBend: "down", rBend: "down", lift: 0, dx: -44}),
      // K4: Small impact rebound hop off floor — arms arc smoothly outward
      makeKey({spineDeg: -76, neckDeg: -56, hipY: -16, lFoot: [52, -14], rFoot: [66, -18], lHand: [-62, 4], rHand: [50, -24], lBend: "down", rBend: "down", lift: 6, dx: -52}),
      // K5-K6: Sprawled completely knocked-out flat on ground — legs stretched LONG & open, arms extended full-length (ZERO co rúm!)
      makeKey({spineDeg: -80, neckDeg: -62, hipY: -14, lFoot: [60, -2], rFoot: [74, -2], lHand: [-62, 14], rHand: [62, 12], lBend: "down", rBend: "up", dx: -56}),
      makeKey({spineDeg: -82, neckDeg: -66, hipY: -14, lFoot: [62, -2], rFoot: [76, -2], lHand: [-63, 16], rHand: [63, 14], lBend: "down", rBend: "up", dx: -56}),
    ],
    holds: [0.08, 0.08, 0.08, 0.06, 0.14, 0.85],
    moves: [0.16, 0.2, 0.14, 0.18, 0.22],
  },

  // 7. GET-UP (Ref 4d Action Sheet: sprawled flat -> rock up & brace -> push off ground -> braced lunge -> rise -> stand steady!)
  {
    name: "get-up",
    keys: [
      makeKey({spineDeg: -78, neckDeg: -60, hipY: -14, lFoot: [58, -2], rFoot: [72, -2], lHand: [-60, 16], rHand: [60, 14], lBend: "down", rBend: "up"}),
      makeKey({spineDeg: -26, neckDeg: -10, hipY: -18, lFoot: [22, 0], rFoot: [38, 0], lHand: [-36, 52], rHand: [48, 12], lBend: "back", rBend: "down"}),
      makeKey({spineDeg: 30, neckDeg: 20, hipY: -28, lFoot: [-14, 0], rFoot: [24, 0], lHand: [26, 56], rHand: [10, 60], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 36, neckDeg: 20, hipY: -44, lFoot: [-22, 0], rFoot: [20, 0], lHand: [36, 48], rHand: [24, 52], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 14, neckDeg: 8, hipY: -60, lFoot: [-14, 0], rFoot: [16, 0], lHand: [26, 54], rHand: [6, 58], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 2, neckDeg: 2, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [16, 58], rHand: [-6, 60], lBend: "back", rBend: "back"}),
    ],
    holds: [0.2, 0.14, 0.16, 0.18, 0.1, 0.35],
    moves: [0.28, 0.26, 0.26, 0.26, 0.22],
  },

  // 8. CHEER-VICTORY (Ref 4a "TA-DA!" & Ref 4d Victory: squash -> airborne V-jump -> bounce -> hop -> triumphant TA-DA!)
  {
    name: "cheer-victory",
    keys: [
      makeKey({spineDeg: 14, neckDeg: 6, hipY: -46, lFoot: [-14, 0], rFoot: [14, 0], lHand: [34, 42], rHand: [-36, 42], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: -6, neckDeg: -8, hipY: -66, lFoot: [-20, -12], rFoot: [22, -6], lHand: [44, -44], rHand: [-44, -44], lBend: "down", rBend: "down", lift: 40}),
      makeKey({spineDeg: 8, neckDeg: 2, hipY: -48, lFoot: [-18, 0], rFoot: [20, 0], lHand: [44, 18], rHand: [-40, 22], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: -6, neckDeg: -8, hipY: -64, lFoot: [-22, -10], rFoot: [14, 0], lHand: [48, -32], rHand: [-48, -24], lBend: "down", rBend: "down", lift: 10}),
      makeKey({spineDeg: -6, neckDeg: -8, hipY: -64, lFoot: [-20, 0], rFoot: [22, 0], lHand: [46, -42], rHand: [-52, -26], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: -4, neckDeg: -6, hipY: -66, lFoot: [-18, 0], rFoot: [20, 0], lHand: [48, -38], rHand: [-48, -22], lBend: "down", rBend: "down"}),
    ],
    holds: [0.14, 0.14, 0.12, 0.1, 0.22, 0.52],
    moves: [0.18, 0.2, 0.18, 0.18, 0.2],
  },

  // 9. PICKUP-INSPECT (Cúi nhặt vật dưới đất rồi đứng thẳng giơ ngang mắt soi xét — clean 1-hand reach, zero crossing!)
  {
    name: "pickup-inspect",
    keys: [
      makeKey({spineDeg: 8, neckDeg: 24, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [14, 58], rHand: [-4, 60], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 46, neckDeg: 40, hipY: -42, lFoot: [-16, 0], rFoot: [18, 0], lHand: [-18, 52], rHand: [30, 52], lBend: "back", rBend: "back"}),
      makeKey({spineDeg: 28, neckDeg: 22, hipY: -52, lFoot: [-14, 0], rFoot: [16, 0], lHand: [-12, 56], rHand: [42, 34], lBend: "back", rBend: "down"}),
      makeKey({spineDeg: 4, neckDeg: 8, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [14, 58], rHand: [54, -8], lBend: "back", rBend: "down"}),
      makeKey({spineDeg: 8, neckDeg: 14, hipY: -66, lFoot: [-10, 0], rFoot: [12, 0], lHand: [12, 58], rHand: [50, -14], lBend: "back", rBend: "down"}),
    ],
    holds: [0.18, 0.24, 0.1, 0.22, 0.56],
    moves: [0.32, 0.24, 0.3, 0.22],
  },

  // 10. STARTLE-JUMP (Giật bắn mình nhảy lùi kinh hãi, hai tay giơ ra trước phòng vệ song song — zero crossing!)
  {
    name: "startle-jump",
    keys: [
      makeKey({spineDeg: 2, neckDeg: 2, hipY: -66, lFoot: [-10, 0], rFoot: [10, 0], lHand: [14, 58], rHand: [-6, 60], lBend: "back", rBend: "back", dx: 0}),
      makeKey({spineDeg: -18, neckDeg: -14, hipY: -60, lFoot: [-22, -4], rFoot: [12, 0], lHand: [52, -16], rHand: [44, -6], lBend: "down", rBend: "down", lift: 22, dx: -26}),
      makeKey({spineDeg: -12, neckDeg: -6, hipY: -46, lFoot: [-24, 0], rFoot: [18, 0], lHand: [54, -8], rHand: [44, 2], lBend: "down", rBend: "down", dx: -36}),
      makeKey({spineDeg: -8, neckDeg: -2, hipY: -54, lFoot: [-20, 0], rFoot: [18, 0], lHand: [50, -2], rHand: [40, 8], lBend: "down", rBend: "down", dx: -36}),
      makeKey({spineDeg: -4, neckDeg: 0, hipY: -62, lFoot: [-14, 0], rFoot: [14, 0], lHand: [42, 22], rHand: [32, 30], lBend: "down", rBend: "down", dx: -32}),
    ],
    holds: [0.12, 0.08, 0.18, 0.42, 0.28],
    moves: [0.14, 0.18, 0.22, 0.28],
  },

  // 11. PUSH-SHOVE (Lùi lấy đà rồi dồn toàn thân xô mạnh hai tay thẳng song song về trước — ZERO X-crossing!)
  {
    name: "push-shove",
    keys: [
      makeKey({spineDeg: 4, neckDeg: 4, hipY: -66, lFoot: [-14, 0], rFoot: [14, 0], lHand: [44, 22], rHand: [34, 28], lBend: "down", rBend: "down", dx: 0}),
      makeKey({spineDeg: -14, neckDeg: -8, hipY: -56, lFoot: [-24, 0], rFoot: [14, 0], lHand: [34, 8], rHand: [26, 16], lBend: "down", rBend: "down", dx: -10}),
      makeKey({spineDeg: 28, neckDeg: 16, hipY: -56, lFoot: [-28, 0], rFoot: [24, 0], lHand: [62, 0], rHand: [56, 10], lBend: "down", rBend: "down", dx: 18}),
      makeKey({spineDeg: 24, neckDeg: 14, hipY: -58, lFoot: [-26, 0], rFoot: [24, 0], lHand: [60, 4], rHand: [54, 14], lBend: "down", rBend: "down", dx: 16}),
      makeKey({spineDeg: 6, neckDeg: 4, hipY: -64, lFoot: [-14, 0], rFoot: [16, 0], lHand: [38, 36], rHand: [28, 42], lBend: "down", rBend: "down", dx: 6}),
    ],
    holds: [0.14, 0.2, 0.22, 0.32, 0.24],
    moves: [0.24, 0.18, 0.2, 0.28],
  },

  // 12. CRAWL-SCRAMBLE (Ngã ngồi lết lùi kinh hãi: tay xa chống đất phía sau, tay gần giơ ra trước che mặt — 100% separated!)
  {
    name: "crawl-scramble",
    keys: [
      makeKey({spineDeg: -12, neckDeg: -6, hipY: -48, lFoot: [-18, 0], rFoot: [18, 0], lHand: [-30, 46], rHand: [48, -6], lBend: "back", rBend: "down", dx: -6}),
      makeKey({spineDeg: -22, neckDeg: -8, hipY: -18, lFoot: [24, 0], rFoot: [44, 0], lHand: [-36, 52], rHand: [50, -14], lBend: "back", rBend: "down", dx: -22}),
      makeKey({spineDeg: -26, neckDeg: -10, hipY: -16, lFoot: [16, 0], rFoot: [36, 0], lHand: [-40, 48], rHand: [46, -22], lBend: "back", rBend: "down", dx: -36}),
      makeKey({spineDeg: -20, neckDeg: -6, hipY: -18, lFoot: [28, 0], rFoot: [46, 0], lHand: [-34, 52], rHand: [52, -16], lBend: "back", rBend: "down", dx: -48}),
      makeKey({spineDeg: -16, neckDeg: -4, hipY: -16, lFoot: [20, 0], rFoot: [40, 0], lHand: [-32, 52], rHand: [46, -18], lBend: "back", rBend: "down", dx: -54}),
    ],
    holds: [0.1, 0.18, 0.18, 0.18, 0.62],
    moves: [0.24, 0.22, 0.22, 0.24],
  },

  // 13. COLLAPSE-FAINT (Choáng váng ôm trán -> khuỵu mạnh xuống gối phẳng trên sàn -> đổ gục ngất nhắm mắt, tay chân duỗi tự nhiên!)
  {
    name: "collapse-faint",
    keys: [
      // K1: Sudden vertigo — near hand reaches up to forehead/temple, far hand drops limply forward
      makeKey({spineDeg: -10, neckDeg: -14, hipY: -64, lFoot: [-12, 0], rFoot: [12, 0], lHand: [36, 44], rHand: [26, -34], lBend: "down", rBend: "front"}),
      // K2: Knees buckle abruptly, body loses balance forward
      makeKey({spineDeg: 16, neckDeg: 20, hipY: -46, lFoot: [-16, 0], rFoot: [14, 0], lHand: [42, 38], rHand: [28, 42], lBend: "down", rBend: "down"}),
      // K3: Drop heavily onto BOTH KNEES FLAT ON FLOOR (knees at y=-8, shins & tucked feet 100% flat along ground — ZERO floating sandals!)
      makeKey({spineDeg: 26, neckDeg: 32, hipY: -42, lFoot: [-30, -8], rFoot: [-20, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [36, 48], rHand: [24, 52], lBend: "back", rBend: "back"}),
      // K4: Torso pitches heavily forward toward floor, eyes shut as consciousness fades!
      makeKey({spineDeg: 60, neckDeg: 58, hipY: -22, lFoot: [-56, -8], rFoot: [-46, -8], lKneelDir: "back", rKneelDir: "back", lHand: [56, 26], rHand: [10, 48], lBend: "down", rBend: "back", eyesClosed: true}),
      // K5: Slumped limp unconscious face-down on ground — eyes shut, legs flat back, near arm limply back & far arm ahead!
      makeKey({spineDeg: 80, neckDeg: 66, hipY: -14, lFoot: [-72, -8], rFoot: [-62, -8], lKneelDir: "back", rKneelDir: "back", lHand: [62, 10], rHand: [-54, 24], lBend: "down", rBend: "up", eyesClosed: true}),
    ],
    holds: [0.24, 0.1, 0.24, 0.1, 0.85],
    moves: [0.24, 0.24, 0.26, 0.22],
  },

  // 14. DIG-CHOP (Vung hai tay cao quá đầu lấy đà rồi bổ/đào mạnh dứt khoát — uncrossed overhead framing -> parallel strike!)
  {
    name: "dig-chop",
    keys: [
      makeKey({spineDeg: 10, neckDeg: 14, hipY: -64, lFoot: [-14, 0], rFoot: [16, 0], lHand: [46, 28], rHand: [36, 34], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: -14, neckDeg: -14, hipY: -64, lFoot: [-16, 0], rFoot: [18, 0], lHand: [34, -52], rHand: [-38, -48], lBend: "front", rBend: "back"}),
      makeKey({spineDeg: -18, neckDeg: -18, hipY: -62, lFoot: [-16, 0], rFoot: [18, 0], lHand: [30, -54], rHand: [-42, -46], lBend: "front", rBend: "back"}),
      makeKey({spineDeg: 42, neckDeg: 34, hipY: -48, lFoot: [-22, 0], rFoot: [22, 0], lHand: [52, 34], rHand: [42, 40], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 46, neckDeg: 38, hipY: -46, lFoot: [-22, 0], rFoot: [22, 0], lHand: [48, 40], rHand: [38, 46], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 12, neckDeg: 14, hipY: -62, lFoot: [-14, 0], rFoot: [16, 0], lHand: [44, 30], rHand: [34, 36], lBend: "down", rBend: "down"}),
    ],
    holds: [0.16, 0.06, 0.18, 0.08, 0.24, 0.24],
    moves: [0.3, 0.12, 0.14, 0.12, 0.3],
  },

  // 15. KNEEL-BOW (Quỳ xuống chắp tay vái lạy rạp sát sàn — 100% grounded flat knees/shins/feet, ZERO floating feet or crossed arms!)
  {
    name: "kneel-bow",
    keys: [
      makeKey({spineDeg: 2, neckDeg: 4, hipY: -66, lFoot: [-10, 0], rFoot: [10, 0], lHand: [42, 8], rHand: [46, 12], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 14, neckDeg: 14, hipY: -50, lFoot: [-14, 0], rFoot: [14, 0], lHand: [44, 10], rHand: [46, 14], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 4, neckDeg: 6, hipY: -43, lFoot: [-28, -8], rFoot: [-18, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [42, 8], rHand: [46, 12], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 74, neckDeg: 66, hipY: -36, lFoot: [-26, -8], rFoot: [-16, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [60, 20], rHand: [54, 24], lBend: "down", rBend: "down"}),
      makeKey({spineDeg: 4, neckDeg: 6, hipY: -43, lFoot: [-28, -8], rFoot: [-18, -8], lKneelDir: "fwd", rKneelDir: "fwd", lHand: [42, 8], rHand: [46, 12], lBend: "down", rBend: "down"}),
    ],
    holds: [0.5, 0.1, 0.45, 0.95, 1.0],
    moves: [0.75, 0.8, 0.9, 0.9],
  },
];

const outDir = resolve("src/shared/figures/motions");
mkdirSync(outDir, {recursive: true});
for (const clip of CLIPS) {
  const dest = join(outDir, `${clip.name}.json`);
  writeFileSync(dest, JSON.stringify(clip, null, 1), "utf8");
  console.log(`trained ${clip.name} (${clip.keys.length} keys) -> ${dest}`);
}

// Regenerate motionLibrary.ts cleanly with all clips in src/shared/figures/motions/
const all = readdirSync(outDir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""))
  .sort();
const id = (s: string) => s.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const lib = [
  "/** Generated by scripts/motion/build-motion.ts & train-animations.ts — every clip in src/shared/figures/motions. Do not edit by hand. */",
  'import type {MotionClip} from "./motion";',
  ...all.map((n) => `import ${id(n)} from "./motions/${n}.json";`),
  "",
  "export const MOTIONS: Record<string, MotionClip> = {",
  ...all.map((n) => `  ${JSON.stringify(n)}: ${id(n)} as MotionClip,`),
  "};",
  "export const MOTION_NAMES = Object.keys(MOTIONS);",
  "",
].join("\n");
writeFileSync(resolve("src/shared/figures/motionLibrary.ts"), lib, "utf8");
console.log(`updated motionLibrary.ts with ${all.length} clips: ${all.join(", ")}`);
