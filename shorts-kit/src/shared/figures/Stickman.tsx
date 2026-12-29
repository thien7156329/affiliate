import React from "react";
import {BikeArt} from "./Bike";
import {useCurrentFrame} from "remotion";
import {autoHair, hairBack, hairColours, hairFront, isExtraHair, type ExtraHair} from "./hairStyles";
import {sanitizeHexColor, sanitizeInlineSvg} from "./sanitizeSvg";
import {ARM_FORE, ARM_UPPER, shoulderRoots} from "./motion";
import {EXTRA_SANDAL, ExtraDetail, ExtraHatArt, ExtraPattern, NOT_FOR_ELDERS, MODERN_HATS, extraFill, extraPants, isExtraHat, isExtraOutfit, type ExtraHat, type ExtraOutfit} from "./outfitsExtra";

export type StickPose =
  | "stand"
  | "walk"
  | "run"
  | "wave"
  | "point"
  | "point-right"
  | "explain"
  | "think"
  | "jump"
  | "cheer"
  | "dance"
  | "shrug"
  | "sit"
  | "tired"
  | "present_check"
  | "drive"
  | "ride_bike"
  | "sit_eat"
  /** Sitting cross-legged on the floor / a mat (no chair) */
  | "sit_floor"
  /** Sitting on the floor eating: rice bowl in one hand, chopsticks to the mouth */
  | "sit_floor_eat"
  | "sit_type"
  | "climb"
  | "analyze"
  | "carry"
  | "read_book"
  | "write_note"
  | "check_phone"
  | "reach"
  | "reach_up"
  | "slump"
  | "crouch_inspect"
  | "step_back"
  | "kick_ball"
  | "dribble_ball"
  | "cook_toss"
  | "lift_weight"
  | "boxing_punch"
  /** Realistic story combat: wind-up and open-palm slap across face height with motion arc */
  | "slap"
  /** Realistic story combat: heavy bare-knuckle punch lunge forward with impact lines */
  | "punch"
  /** Victim reeling back from a slap or punch, clutching cheek/face */
  | "recoil_hit"
  | "sword_slash"
  | "sword_parry"
  | "bow_respect"
  | "kneel_pray"
  /** Real chores and rites for story videos (drawn with their tool). */
  | "sweep"
  | "wash"
  | "hoe"
  | "carry_pole"
  /** Kneeling and praying, seen from behind (facing a shrine or altar). */
  | "kneel_back"
  /** Lying in bed under a blanket, head on the pillow (living: sleeping, resting, sick). */
  | "lie_bed"
  /** Dead body lying motionless in bed (pallid skin, X-slit dead eyes, dangling arm, pale sheet). */
  | "dead_bed"
  /** Dead body / corpse collapsed on bare ground (no bed, no blanket, motionless, splayed limbs). */
  | "lie_ground"
  | "hanging" // suspended from a rope overhead (supernatural horror scene)
  | "sit_bed" // sat up in the bed (jolted awake, crying, talking from the bed)
  /** Standing, hands joined, bowing to a shrine or altar, seen from behind. */
  | "bow_back"
  /** On the road with a school satchel (the stage moves them one way across the picture). */
  | "travel"
  /** On a phone call: the phone is pressed to the ear, the other arm hangs. */
  | "phone_call"
  | "laugh_belly"
  /** Panicked / overwhelmed terror: both hands clutching sides of head, knees slightly buckled, trembling sweat cues. */
  | "panic"
  /** Dropped to knees in grief/despair, head bowed with both hands covering face (Nooo! / Ugh!). */
  | "despair"
  /** Sprawled backward sitting on the ground in shock (té ngửa ngồi bệt), rear hand braced on floor, legs splayed. */
  | "fall_sit"
  /** Stumbling / tripping forward headlong (vấp ngã lao về phía trước), arms reaching out to catch fall, trailing foot kicked back. */
  | "trip"
  /** High martial-arts front/side kick (đá cao võ thuật): standing leg planted, torso leaning back for counterbalance, striking leg thrust high! */
  | "martial_kick"
  /** Low combat dodge / ducking under a strike (né đòn cúi thấp): wide low martial crouch with head ducked out of strike line. */
  | "dodge_low";

export type StickMood =
  | "happy"
  | "shock"
  | "serious"
  | "sad"
  | "angry"
  | "cry"
  | "shy"
  | "sleepy"
  | "tired"
  | "love"
  | "cool"
  | "idea"
  | "celebrate"
  | "confused"
  | "scheming"
  | "dead";

/** Optional gaze direction override; defaults to context-aware natural saccades ("auto"). */
export type StickGaze = "auto" | "forward" | "up" | "down" | "left" | "right" | "camera";

/** Optional eye personality archetype override; defaults to automatic per-character variation ("auto"). */
export type StickEyeStyle = "auto" | "round" | "bright" | "gentle" | "calm" | "sharp" | "elder";

export type StickProp =
  | "none"
  | "phone"
  | "money"
  | "coffee"
  | "laptop"
  | "chart"
  | "question"
  | "bulb"
  | "peach"
  | "scroll"
  | "fan"
  | "sword"
  | "checklist"
  | "magnifier"
  | "pointer"
  | "gold"
  | "bowl"
  | "wheel"
  | "book"
  | "notebook"
  | "megaphone"
  | "soccer_ball"
  | "frying_pan"
  | "dumbbell"
  | "microphone"
  | "trophy"
  | "soda_can"
  | "water_bottle"
  | "thermos"
  | "oil_lamp"
  | "oil_lamp_off"
  | "incense"
  | "chainsaw"
  | "axe"
  /** Small porcelain cup of rice wine: sipped now and then by somebody sitting on the floor */
  | "wine_cup"
  /** A plastic flip-flop held by the heel (to throw at a dog) */
  | "sandal"
  /** Baby rattle shaken in one hand | the same with two burning incense sticks in the other hand */
  | "rattle"
  | "rattle_incense"
  /** Iron crowbar: stood on the ground beside the holder | raised over the head with both hands */
  | "crowbar"
  | "crowbar_up";

export type StickHat =
  | "none"
  | "crown"
  | "scholar"
  | "official"
  | "cap"
  | "tophat"
  | "non_la"
  | "chef_hat"
  | "headband"
  | "three_tuft"
  /** Men's traditional wrapped turban (khăn đóng), old times */
  | "khan_dong"
  /** Highland ethnic brocade turban with red/gold trim & side tassels (khăn piêu / khăn vấn thổ cẩm) */
  | "khan_piau"
  /** Red Dao tall folded crimson turban with silver studs (khăn vấn Dao Đỏ) */
  | "khan_dao"
  /** Highland forest brocade forehead wrap with knotted tails (khăn quấn trán đi rừng) */
  | "khan_ran_rung"
  /** Vietnamese olive pith helmet (mũ cối cán bộ / kiểm lâm / bộ đội) */
  | "mu_coi"
  /** Vietnamese officer peaked cap with red band & gold star (mũ kê-pi công an / biên phòng) */
  | "mu_kepi"
  | ExtraHat;

/** Hair drawn under the hat. */
export type StickHair = "none" | "side_swoop" | ExtraHair;
/** Life stage: size, proportions, hair colour, facial maturity and posture. */
export type StickAge = "child" | "teen" | "adult" | "middle" | "elder";
export type StickGender = "m" | "f";

const nameHas = (n: string, words: string[]) => words.some((w) => new RegExp(`(^|\\s)${w}(\\s|$)`, "i").test(n));
/** Best guess of life stage / gender from a Vietnamese role name. */
export const guessAgeGender = (name: string): {age?: StickAge; gender?: StickGender} => {
  const n = name.normalize("NFC").trim();
  const low = n.toLowerCase();
  // Avoid false elder/child matches on adult phrases like "đàn ông", "ông chủ trẻ", "bà xã", "con gái", "con dâu"
  const isNotElderPhrase = /(đàn ông|ông chủ trẻ|bà xã|bà bầu|bà chủ trẻ|anh bạn|bạn trẻ|thanh niên|sinh viên)/i.test(low);
  const isAdultKinPhrase = /(con trai|con gái|con dâu|con rể|cháu trai lớn|cháu gái lớn)/i.test(low) && !/(nhỏ|bé|em bé|con nít)/i.test(low);
  const isYoungMissOrBoy = /(cô bé|cô gái|cô dâu|cô nàng|cô nhỏ|cậu bé|cậu học trò|cậu nhỏ|cậu trai)/i.test(low);
  const elder = !isNotElderPhrase && nameHas(n, ["ông", "bà", "cụ", "lão", "ngoại", "nội"]) && !/(ông chủ trẻ|bà chủ trẻ)/i.test(low);
  const child =
    (!isAdultKinPhrase && nameHas(n, ["bé", "nhóc", "cu"])) ||
    /(con nhỏ|con bé|thằng nhỏ|đứa bé|em bé|cháu nhỏ|cháu bé)/i.test(low) ||
    (!isAdultKinPhrase && nameHas(n, ["cháu"]) && !/(cháu gái|cháu trai|cháu lớn)/i.test(low));
  const middle =
    !elder &&
    !child &&
    !isYoungMissOrBoy &&
    (nameHas(n, ["dì", "thím", "mợ", "mẹ", "má", "u", "bầm", "chú", "bác", "ba", "bố", "cha", "tía", "cô", "cậu"]) ||
      /(trung niên|trưởng thôn|chủ tịch|ông chủ|bà chủ)/i.test(low)) &&
    !/(ông chủ trẻ|bà chủ trẻ|bác sĩ trẻ)/i.test(low);
  const teen =
    !elder &&
    !child &&
    !middle &&
    (nameHas(n, ["em"]) || /(thanh niên|sinh viên|học sinh|bạn trẻ|thiếu nữ|cháu gái|cháu trai|cháu lớn|cậu học trò|cô gái|chàng trai)/i.test(low));
  const f = nameHas(n, ["chị", "cô", "bà", "dì", "mợ", "thím", "mẹ", "má", "vợ", "nàng", "nữ", "bác sĩ nữ"]) && !nameHas(n, ["ông"]);
  const m = nameHas(n, ["anh", "chú", "ông", "bác", "cậu", "ba", "bố", "cha", "tía", "chồng", "chàng", "nam"]);
  return {
    age: elder ? "elder" : child ? "child" : middle ? "middle" : teen ? "teen" : undefined,
    gender: f ? "f" : m ? "m" : undefined,
  };
};
const AGE_SCALE: Record<StickAge, number> = {child: 0.7, teen: 0.87, adult: 0.96, middle: 1.03, elder: 0.96};

export type StickAccessory = "none" | "gold_chain" | "scammer_bling" | "necktie";

export type StickOutfit =
  | "none"
  | "suit"
  | "office_shirt"
  | "hoodie"
  | "vendor_apron"
  | "doctor_coat"
  | "uniform"
  | "royal_robe"
  | "soccer_jersey"
  | "chef_coat"
  | "gym_tank"
  | "martial_gi"
  /** Indigo shirt, rolled collar, red pen in the pocket (Thầy Lá) */
  | "teacher_shirt"
  /** Old-times Vietnam: plain loose shirt with cloth buttons + black trousers (both genders) */
  | "ao_ba_ba"
  /** Women's long tunic: front/back panels falling over the trousers to the knee */
  | "ao_dai"
  /** Men's dark traditional robe to the knee (elders, village notables) */
  | "ao_the"
  /** Mourning clothes: off-white robe, rope belt, white khăn tang band */
  | "ao_tang"
  /** Village ritual master / exorcist: dark red robe with gold trim */
  | "ao_thay_cung"
  /** Brown monk / nun robe (áo nâu sồng) */
  | "ao_nau_song"
  /** Poor villager: faded shirt with patches */
  | "ao_va"
  /** Women's old-times bodice (áo yếm) over a long dark skirt */
  | "ao_yem"
  /** Highland ethnic indigo tunic with woven brocade trim & silver torque (áo thổ cẩm H'Mông / Thái / Tày) */
  | "ao_tho_cam"
  /** Highland ethnic women's blouse with silver clasp buttons & brocade pleated skirt (áo chàm / áo cóm dân tộc) */
  | "ao_cham_nu"
  /** Highland shaman / village elder ceremonial brocade robe & prayer beads (áo thầy mo / già làng) */
  | "ao_thay_mo"
  /** Forest forager / highland villager rugged tunic with woven rattan strap & back-basket (áo đi rừng / tìm trầm) */
  | "ao_di_rung"
  /** Vietnamese cadre / forestry ranger / border guard olive-khaki tunic (áo cán bộ / kiểm lâm / biên phòng) */
  | "ao_can_bo"
  /** Vietnamese police / militia uniform with crimson epaulets, tie & chest badge (áo công an / cảnh sát) */
  | "ao_cong_an"
  /** Classic 4-pocket Vietnamese cadre tunic with lapel pin & pocket pen (áo đại cán — chủ tịch xã / trưởng thôn / thanh tra) */
  | "ao_dai_can"
  | ExtraOutfit;

export interface StickCustomRig {
  leanX?: number;
  hipY?: number;
  headTiltDeg?: number;
  lHand?: [number, number];
  rHand?: [number, number];
  lFoot?: [number, number];
  rFoot?: [number, number];
  /** motion clips (motion.ts): full skeleton, elbows/knees given as real joints */
  shY?: number;
  head?: [number, number];
  lElbow?: [number, number];
  rElbow?: [number, number];
  lKnee?: [number, number];
  rKnee?: [number, number];
  /** elbows/knees are joints the limb passes through */
  joints?: boolean;
  /** optional horizontal root travel offset (local +x forward, -x backward) from motion clips */
  rootDx?: number;
  /** optional closed-eyes override (e.g. unconscious at the end of collapse-faint) */
  eyesClosed?: boolean;
  /** moves the back arm's shoulder (side view): joined palms put both arms side by side instead of crossing */
  lArmShift?: [number, number];
  customOutfitNode?: React.ReactNode;
  customPropNode?: React.ReactNode;
}

type P2 = [number, number];

/** Deterministic per-character pseudo-random in [0, 1) (from claude-animated-shorts toon.ts) */
const rnd = (seed: number, k: number): number => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const clampVal = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

/**
 * Superellipse "bean" contour generator (ported from claude-animated-shorts toon.ts):
 * Separate crown (nTop = 1.75) & jaw (nBot = 2.3) exponents, chin taper (egg = -0.11),
 * one-side cheek bulge toward facing direction (asym = +0.07), and subtle organic harmonics.
 */
const blobPts = (
  cx: number,
  cy: number,
  opts: {
    a: number;
    b: number;
    nTop: number;
    nBot: number;
    egg: number;
    asym: number;
    rot: number;
    noise: number;
    seed: number;
  },
  n = 56
): P2[] => {
  const ph = [rnd(opts.seed, 11), rnd(opts.seed, 12), rnd(opts.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const e = 2 / (s < 0 ? opts.nTop : opts.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + opts.egg * Y) * (1 + opts.asym * Math.sign(X));
    const r =
      1 +
      opts.noise *
        (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = opts.a * X * r;
    const y = opts.b * Y * r;
    pts.push([
      cx + x * Math.cos(opts.rot) - y * Math.sin(opts.rot),
      cy + x * Math.sin(opts.rot) + y * Math.cos(opts.rot),
    ]);
  }
  return pts;
};

const ptsToSvgPath = (pts: P2[]): string =>
  pts.map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`).join(" ") + " Z";

/**
 * Variable-width thick-thin ink ring path (ported from claude-animated-shorts toon.ts `inkRing`):
 * w(theta) = w0 * (1 + k * cos(theta - thickAngle)), weighted thicker on the bottom/shadow side (~3:1 ratio).
 */
const inkRingSvgPath = (pts: P2[], w0: number, thickAngle = 1.12, k = 0.44): string => {
  const n = pts.length;
  let cx = 0;
  let cy = 0;
  for (const [px, py] of pts) {
    cx += px / n;
    cy += py / n;
  }
  const out: P2[] = [];
  const inn: P2[] = [];
  pts.forEach((q, i) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    let nx = b[1] - a[1];
    let ny = a[0] - b[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l;
    ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thickAngle));
    out.push([q[0] + nx * h, q[1] + ny * h]);
    inn.push([q[0] - nx * h, q[1] - ny * h]);
  });
  return `${ptsToSvgPath(out)} ${ptsToSvgPath(inn.reverse())}`;
};

/** Two-bone leg Inverse Kinematics solver (knee always bends forward +x, ported from toon.ts `ik`) */
const solveLegIK = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0];
  const dy = ank[1] - hip[1];
  const d = clampVal(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clampVal((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/**
 * Universal Rigid-Bone 2-Segment Constraint:
 * Guarantees ZERO rubber-hose arm/leg stretching across ALL poses!
 * - Strictly clamps `end` within `l1 + l2 - 0.6` from `root`.
 * - When `solveExact` is true (all dynamic combat, chore, locomotion & reach poses), solves exact
 *   Law-of-Cosines joint `[jx, jy]` using anatomically locked human elbow bend (`forcedBend`, or natural
 *   down-and-back bend in SVG coords so elbows NEVER flip backwards/chicken-wing mid-motion!).
 */
const enforceRigidLimb = (
  root: P2,
  joint: P2,
  end: P2,
  l1: number,
  l2: number,
  solveExact: boolean,
  forcedBend?: 1 | -1,
): {joint: P2; end: P2} => {
  const maxLen = l1 + l2 - 0.6;
  const dx = end[0] - root[0];
  const dy = end[1] - root[1];
  const dist = Math.hypot(dx, dy);
  const clampedEnd: P2 =
    dist > maxLen && dist > 0.001
      ? [root[0] + (dx / dist) * maxLen, root[1] + (dy / dist) * maxLen]
      : end;
  if (!solveExact) {
    const jdx = joint[0] - root[0];
    const jdy = joint[1] - root[1];
    const jd = Math.hypot(jdx, jdy);
    const maxJ = l1 * 1.15;
    const clampedJoint: P2 =
      jd > maxJ && jd > 0.001
        ? [root[0] + (jdx / jd) * maxJ, root[1] + (jdy / jd) * maxJ]
        : joint;
    return {joint: clampedJoint, end: clampedEnd};
  }
  const edx = clampedEnd[0] - root[0];
  const edy = clampedEnd[1] - root[1];
  const d = clampVal(Math.hypot(edx, edy), Math.abs(l1 - l2) + 2, maxLen);
  const cosA = clampVal((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const A = Math.acos(cosA);
  const baseAng = Math.atan2(edy, edx);
  // True 1-DOF human elbow hinge (exact mirror of solveLegIK knee `baseAng - A`!):
  // In right-facing 2D SVG side view (+x forward, +y down), bicep flexion ALWAYS bends forearm counter-clockwise
  // → upper arm is ALWAYS at `baseAng + A` (`+1`), NEVER `baseAng - A` (which hyperextends/breaks the elbow backwards!).
  const bendSide = forcedBend ?? 1;
  const jAng = baseAng + bendSide * A;
  return {
    joint: [root[0] + l1 * Math.cos(jAng), root[1] + l1 * Math.sin(jAng)],
    end: clampedEnd,
  };
};

/**
 * True 2-Bone Forward Kinematics for articulated human arms (exact `ARM_UPPER=33`, `ARM_FORE=31`):
 * - `upperDeg`: shoulder rotation from straight down (+y). `0°` = straight down, `+deg` = forward/right (+x), `-deg` = back/left (-x).
 * - `bendDeg`: true 1-DOF elbow hinge rotation added to `upperDeg`.
 * Guarantees 0.00px bone stretching/shrinking (ZERO piston/telescoping arms!) and natural shoulder + elbow joint rotation.
 */
const armFK = (root: P2, upperDeg: number, bendDeg: number): {el: P2; ha: P2} => {
  const u = (upperDeg * Math.PI) / 180;
  const fRad = ((upperDeg + bendDeg) * Math.PI) / 180;
  const el: P2 = [root[0] + ARM_UPPER * Math.sin(u), root[1] + ARM_UPPER * Math.cos(u)];
  const ha: P2 = [el[0] + ARM_FORE * Math.sin(fRad), el[1] + ARM_FORE * Math.cos(fRad)];
  return {el, ha};
};

/**
 * 4-Frame Shaped Blinking (`[0.5, 1, 1, 0.5]`) + Automatic Blink Across Expression Swaps
 * (ported from claude-animated-shorts `lidAt` in motion.md):
 * - Blinks every 0.65 - 2.3s (20 - 69 frames at 30fps) with a 4-frame half/shut/shut/half profile.
 * - Automatically triggers a 4-frame blink across any sentence/expression swap frame so face changes never pop!
 */
const BLINK_PROFILE = [0.5, 1, 1, 0.5] as const;
const computeEyelidClosure = (f: number, seed: number, swapFrames: number[] = []): number => {
  for (const sf of swapFrames) {
    const k = Math.floor(f - sf) + 1;
    if (k >= 0 && k < 4) return BLINK_PROFILE[k];
  }
  let s = Math.floor(-30 * rnd(seed, 9));
  for (let n = 0; s <= f && n < 300; n++) {
    const k = Math.floor(f - s);
    if (k >= 0 && k < 4) return BLINK_PROFILE[k];
    s += Math.floor(20 + 48 * rnd(seed * 31 + n, 13)); // 0.67s - 2.27s gap
  }
  return 0;
};

type GazePt = readonly [number, number];
/**
 * Natural human saccadic eye movement: holds steady on each gaze target for ~1.2–2.2s,
 * then darts smoothly over 5 frames (~0.16s) to the next context-appropriate glance point.
 */
const saccadeAt = (f: number, seed: number, pts: readonly GazePt[], holdFrames = 46): [number, number] => {
  if (pts.length === 0) return [0, 0];
  if (pts.length === 1) return [pts[0][0], pts[0][1]];
  const span = Math.max(18, holdFrames + ((seed * 11) % 19) - 6);
  const flick = 5;
  const offset = (seed * 23) % span;
  const t = f + offset;
  const idx = Math.floor(t / span);
  const local = t - idx * span;
  const a = pts[((idx % pts.length) + pts.length) % pts.length];
  const b = pts[(((idx + 1) % pts.length) + pts.length) % pts.length];
  if (local < span - flick) return [a[0], a[1]];
  const u = clampVal((local - (span - flick)) / flick, 0, 1);
  const s = u * u * (3 - 2 * u);
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
};

type EyeArchetype = {
  rx: number;
  ry: number;
  irisR: number;
  baseTopLid: number;
  baseLidFold: boolean;
  lash: "none" | "soft" | "curved" | "elegant";
  sparkle: 1 | 2;
  browW: number;
  irisColor: string;
  irisGlow: string;
};

/**
 * Character-specific Vietnamese storybook eye profile driven by age, gender & identity hash:
 * cohesive warm hand-inked style across the cast while giving every person distinct, recognizable eyes.
 */
const resolveEyeArchetype = (
  age: StickAge,
  gender: StickGender | undefined,
  idHash: number,
  override: StickEyeStyle,
  ink: string,
): EyeArchetype => {
  const isF = gender === "f";
  if (override === "elder" || (override === "auto" && age === "elder")) {
    return {
      rx: 6.2,
      ry: 6.2,
      irisR: 3.15,
      baseTopLid: 0.16,
      baseLidFold: true,
      lash: isF ? "soft" : "none",
      sparkle: 1,
      browW: isF ? 2.4 : 3.4,
      irisColor: "#3A271E",
      irisGlow: "#735443",
    };
  }
  if (override === "auto" && age === "middle") {
    // Trung niên (Dì / Cô / Mẹ / Chú / Bác / Bố): composed refined eyes with subtle lid fold — distinct from wide-eyed youth & grey elders!
    return isF
      ? {
          rx: 6.3,
          ry: 6.4,
          irisR: 3.35,
          baseTopLid: 0.09,
          baseLidFold: true,
          lash: "elegant",
          sparkle: 1,
          browW: 2.5,
          irisColor: "#2C1E18",
          irisGlow: "#684B3B",
        }
      : {
          rx: 6.4,
          ry: 6.2,
          irisR: 3.25,
          baseTopLid: 0.12,
          baseLidFold: true,
          lash: "none",
          sparkle: 1,
          browW: 3.15,
          irisColor: "#261B16",
          irisGlow: "#604436",
        };
  }
  if (override === "round" || (override === "auto" && age === "child")) {
    return {
      rx: 6.5,
      ry: 7.8,
      irisR: 4.1,
      baseTopLid: 0.0,
      baseLidFold: false,
      lash: isF ? "soft" : "none",
      sparkle: 2,
      browW: 2.3,
      irisColor: ink,
      irisGlow: "#75523F",
    };
  }
  if (override === "bright") {
    return {rx: 6.3, ry: 7.5, irisR: 3.9, baseTopLid: 0.0, baseLidFold: false, lash: isF ? "curved" : "none", sparkle: 2, browW: 2.5, irisColor: ink, irisGlow: "#6F4E3C"};
  }
  if (override === "gentle") {
    return {rx: 6.2, ry: 7.1, irisR: 3.7, baseTopLid: 0.0, baseLidFold: isF, lash: isF ? "soft" : "none", sparkle: 2, browW: 2.4, irisColor: ink, irisGlow: "#6B4C3B"};
  }
  if (override === "calm") {
    return {rx: 6.4, ry: 6.6, irisR: 3.45, baseTopLid: 0.1, baseLidFold: true, lash: isF ? "elegant" : "none", sparkle: 1, browW: 2.7, irisColor: ink, irisGlow: "#644636"};
  }
  if (override === "sharp") {
    return {rx: 6.5, ry: 6.8, irisR: 3.5, baseTopLid: 0.06, baseLidFold: false, lash: isF ? "elegant" : "none", sparkle: 1, browW: 3.0, irisColor: ink, irisGlow: "#5E4234"};
  }
  // Auto per-character variety by name/seed hash (stays consistent across every scene for the same character!)
  if (isF) {
    const pick = idHash % 3;
    if (pick === 0) return {rx: 6.3, ry: 7.2, irisR: 3.75, baseTopLid: 0.0, baseLidFold: false, lash: "curved", sparkle: 2, browW: 2.35, irisColor: ink, irisGlow: "#6E4D3B"};
    if (pick === 1) return {rx: 6.2, ry: 7.6, irisR: 3.9, baseTopLid: 0.0, baseLidFold: false, lash: "soft", sparkle: 2, browW: 2.3, irisColor: ink, irisGlow: "#755240"};
    return {rx: 6.6, ry: 6.8, irisR: 3.55, baseTopLid: 0.08, baseLidFold: true, lash: "elegant", sparkle: 1, browW: 2.45, irisColor: ink, irisGlow: "#664838"};
  }
  const pick = idHash % 4;
  if (pick === 0) return {rx: 6.2, ry: 7.4, irisR: 3.7, baseTopLid: 0.0, baseLidFold: false, lash: "none", sparkle: 2, browW: 2.6, irisColor: ink, irisGlow: "#6D4C3B"};
  if (pick === 1) return {rx: 6.4, ry: 6.6, irisR: 3.45, baseTopLid: 0.1, baseLidFold: true, lash: "none", sparkle: 1, browW: 2.75, irisColor: ink, irisGlow: "#634636"};
  if (pick === 2) return {rx: 6.5, ry: 6.8, irisR: 3.5, baseTopLid: 0.06, baseLidFold: false, lash: "none", sparkle: 1, browW: 3.0, irisColor: ink, irisGlow: "#5E4233"};
  return {rx: 6.0, ry: 7.2, irisR: 3.65, baseTopLid: 0.0, baseLidFold: false, lash: "none", sparkle: 2, browW: 2.5, irisColor: ink, irisGlow: "#6B4C3B"};
};

/**
 * Cartoon Hand with 4 fingers + thumb (matches 2D comic stickman reference style).
 */
const CartoonHand: React.FC<{
  x: number;
  y: number;
  angle?: number;
  gesture?: "open" | "point" | "chin" | "chest" | "grip";
}> = ({x, y, angle = 0, gesture = "open"}) => {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {gesture === "point" ? (
        <g fill="#FFFFFF" stroke="#111827" strokeWidth={3} strokeLinejoin="round">
          {/* Palm */}
          <ellipse cx={0} cy={0} rx={8} ry={7} />
          {/* Extended index finger */}
          <rect x={4} y={-4} width={15} height={6} rx={3} />
          {/* Curled fingers */}
          <circle cx={4} cy={4} r={3.5} />
          {/* Thumb */}
          <ellipse cx={-2} cy={-6} rx={4.5} ry={3} transform="rotate(-25 -2 -6)" />
        </g>
      ) : gesture === "chin" ? (
        <g fill="#FFFFFF" stroke="#111827" strokeWidth={3} strokeLinejoin="round">
          {/* Index finger touching chin */}
          <rect x={-3} y={-14} width={6} height={14} rx={3} transform="rotate(-12)" />
          <ellipse cx={0} cy={0} rx={8} ry={6.5} />
          <circle cx={5} cy={-1} r={3.5} />
          <circle cx={5} cy={4} r={3.2} />
        </g>
      ) : gesture === "chest" ? (
        <g fill="#FFFFFF" stroke="#111827" strokeWidth={2.8} strokeLinejoin="round">
          <ellipse cx={0} cy={0} rx={9} ry={7} />
          <rect x={2} y={-6} width={11} height={4.2} rx={2.1} />
          <rect x={3} y={-1.5} width={12} height={4.2} rx={2.1} />
          <rect x={2} y={3} width={10} height={4.2} rx={2.1} />
          <ellipse cx={-3} cy={-6} rx={5} ry={3} transform="rotate(-35 -3 -6)" />
        </g>
      ) : (
        <g fill="#FFFFFF" stroke="#111827" strokeWidth={2.8} strokeLinejoin="round">
          {/* Palm + 4 cartoon fingers */}
          <ellipse cx={0} cy={0} rx={8} ry={6.5} />
          <rect x={3} y={-5.5} width={9} height={4} rx={2} transform="rotate(-10 3 -5.5)" />
          <rect x={4} y={-1} width={10} height={4} rx={2} />
          <rect x={3} y={3.5} width={8.5} height={4} rx={2} transform="rotate(10 3 3.5)" />
          <ellipse cx={-3} cy={-5.5} rx={4.5} ry={2.8} transform="rotate(-35 -3 -5.5)" />
        </g>
      )}
    </g>
  );
};

/**
 * Expressive 2D Comic / Marshmallow Stickman ("Chibi Comic Figure"):
 * - Plump cel-shaded bean torso (with optional tunic/collar tint)
 * - Large expressive comic head with 3D crescent shading
 * - Big white sclera eyes, moving pupils, catchlight sparkles, expressive eyebrows & under-eye fatigue lines
 * - Rich mouth shapes (teeth, tongue, smirk, gasp, natural talking lip-sync)
 * - Curved articulated limbs, cartoon hands with fingers, and oval cartoon feet
 * Origin (x, y) is the ground point between the feet.
 */

/** Torso/sleeve colour of an outfit (sleeves share it so arms read as clothing, visible on any backdrop). */
const outfitFill = (outfit: StickOutfit, seed: number, color: string): string =>
  isExtraOutfit(outfit)
  ? extraFill(outfit, seed)
  : outfit === "suit"
  ? "#1E293B"
  : outfit === "office_shirt"
  ? "#7FA7C9"
  : outfit === "teacher_shirt"
  ? "#5A6BA8"
  : outfit === "hoodie"
  ? seed % 2 === 0
  ? "#6FA58C"
  : "#D9B44A"
  : outfit === "vendor_apron"
  ? "#E2C35A"
  : outfit === "doctor_coat"
  ? "#F4F7FA"
  : outfit === "uniform"
  ? "#4E7A55"
  : outfit === "royal_robe"
  ? "#8E2F2F"
  : outfit === "soccer_jersey"
  ? seed % 2 === 0
  ? "#B94A48"
  : "#4A6FA5"
  : outfit === "chef_coat"
  ? "#F8FAFC"
  : outfit === "gym_tank"
  ? "#D08C60"
  : outfit === "martial_gi"
  ? "#FFFFFF"
  : outfit === "ao_ba_ba"
  ? ["#5B3A29", "#2F3B4C", "#4A4E7A", "#6B4F3A", "#7A3B2A", "#4E5A3A", "#5E4A6E", "#78716C"][seed % 8]
  : outfit === "ao_dai"
  ? ["#A8394F", "#7A5C99", "#3E7C78", "#B5763A"][seed % 4]
  : outfit === "ao_the"
  ? ["#111827", "#1E3A5F"][seed % 2]
  : outfit === "ao_tang"
  ? "#ECE6D8"
  : outfit === "ao_thay_cung"
  ? "#8E2F2F"
  : outfit === "ao_nau_song"
  ? "#7A5A3C"
  : outfit === "ao_va"
  ? ["#8A8073", "#6F7466", "#7D6F62"][seed % 3]
  : outfit === "ao_yem"
  ? color
  : outfit === "ao_tho_cam"
  ? ["#1E2E42", "#263348", "#2E233A", "#1F3534"][seed % 4]
  : outfit === "ao_cham_nu"
  ? ["#6E232E", "#233344", "#4A2538", "#2B3F38"][seed % 4]
  : outfit === "ao_thay_mo"
  ? ["#2B1D34", "#3E1E24", "#1F2E36"][seed % 3]
  : outfit === "ao_di_rung"
  ? ["#4C3E2F", "#38463B", "#363D4A", "#574333"][seed % 4]
  : outfit === "ao_can_bo"
  ? ["#4F6644", "#5B6B4A"][seed % 2]
  : outfit === "ao_cong_an"
  ? "#476B4C"
  : outfit === "ao_dai_can"
  ? ["#586673", "#736D5E", "#4A5866"][seed % 3]
  : color;
const PANTS = "#475569";
/** Outfits drawn with long flaps below the waist (robes & long coats). */
/** This shirt colour means dressed in white from head to foot: the trousers are white too. */
const ALL_WHITE = "#EFEDE6";
const ROBES = new Set<StickOutfit>(["ao_dai", "ao_the", "ao_tang", "ao_thay_cung", "ao_nau_song", "ao_thay_mo", "doctor_coat"]);
/** Trouser colours picked per character (colorKey) so each person keeps one look through the video. */
const PANTS_PALETTE = ["#2E3A4E", "#3F3F46", "#4A3A2E", "#4E5A48", "#5B6472", "#3B4A5A", "#5A3E3A", "#6B5D4F"];
const SHIRT_PALETTE = ["#5B8DB8", "#6FA58C", "#D08C60", "#D9B44A", "#9A7AA0", "#C46A6A", "#4F8A8B", "#B08968"];
/** Mix a colour toward another (k = 0 keeps it, 1 = target). */
const mixHex = (c: string, t: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  if (!/^#[0-9a-f]{6}$/i.test(c)) return c;
  const [a, b] = [p(c), p(t)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
};
/** Ghost-story names: "Hồn ma", "Ma nữ", "Vong hồn", "Bóng ma", "Oan hồn"… */
export const isGhostName = (name?: string) =>
  Boolean(name && /(^|\s)(ma|hồn|vong|quỷ|bóng ma|oan hồn|hồn ma|ma nữ)(\s|$)/i.test(name.normalize("NFC")));
/** Eating rhythm: chopsticks rest at the bowl, a quick lift to the mouth (~0.6 s) every 2.5 s. 0 = bowl, 1 = mouth. */
const bitePulse = (f: number) => {
  const c = ((f % 75) + 75) % 75;
  const up = Math.min(1, Math.max(0, c / 9));
  const down = Math.min(1, Math.max(0, (c - 15) / 9));
  const k = up - down;
  return k * k * (3 - 2 * k);
};
/** The scoop before each bite: chopsticks dip into the bowl (0..1) just before they lift. */
const biteDip = (f: number) => {
  const c = ((f % 75) + 75) % 75;
  return c >= 58 && c < 74 ? Math.sin((Math.PI * (c - 58)) / 16) : 0;
};
/** A sip of wine every 7 s: 0 = cup held in front of the chest, 1 = at the lips. */
const sipPulse = (f: number) => {
  const c = ((f % 210) + 210) % 210;
  const k = Math.min(1, Math.max(0, (c - 60) / 16)) - Math.min(1, Math.max(0, (c - 96) / 18));
  return k * k * (3 - 2 * k);
};
const hashKey = (k: string) => {
  let h = 7;
  for (const ch of k) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h;
};
const LIMB_OUTLINE = "#0B0F17";

/** Long plank bench (ghế dài). y = ground line, top = top of the seat, in the caller's units. */
export const LongSeat: React.FC<{x1: number; x2: number; y: number; top: number; k?: number}> = ({x1, x2, y, top, k = 1}) => {
  const ink = "#241A16";
  const w = x2 - x1;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={(x1 + x2) / 2} cy={y + 3 * k} rx={w / 2 + 6 * k} ry={8 * k} fill="#1a120c" opacity={0.22} />
      <path d={`M ${x1 + 22 * k} ${y - 13 * k} H ${x2 - 22 * k}`} stroke={ink} strokeWidth={8 * k} />
      <path d={`M ${x1 + 22 * k} ${y - 13 * k} H ${x2 - 22 * k}`} stroke="#5A3720" strokeWidth={4 * k} />
      {[[x1 + 16 * k, -5], [x2 - 16 * k, 5]].map(([x, d]) => (
        <path key={x} d={`M ${x - 5 * k} ${top + 8 * k} L ${x - 5 * k + d * k} ${y} H ${x + 5 * k + d * k} L ${x + 5 * k} ${top + 8 * k} Z`} fill="#4E2F1B" stroke={ink} strokeWidth={2.6 * k} />
      ))}
      <rect x={x1} y={top} width={w} height={11 * k} rx={3.5 * k} fill="#8A5A34" stroke={ink} strokeWidth={2.8 * k} />
      <path d={`M ${x1 + w * 0.08} ${top + 5.5 * k} H ${x1 + w * 0.4} M ${x1 + w * 0.56} ${top + 6 * k} H ${x1 + w * 0.9}`} stroke={ink} strokeWidth={1.4 * k} opacity={0.35} />
    </g>
  );
};

export const Stickman: React.FC<{
  x: number;
  y: number;
  scale?: number;
  pose?: StickPose;
  mood?: StickMood;
  prop?: StickProp;
  hat?: StickHat;
  hair?: StickHair;
  accessory?: StickAccessory;
  /** Keeps the school bag on after a walk ("travel") has arrived. */
  carriesBag?: boolean;
  /**
   * What a "sit_floor" pose sits on outdoors, so nobody sits on the bare ground: their own long bench,
   * "squat" = nothing to sit on, they squat; or "shared" = a bench drawn by the parent for a whole row (see LongSeat).
   */
  seat?: "bench" | "squat" | "shared";
  outfit?: StickOutfit;
  talking?: boolean;
  /** Mouth opening 0..1 from the voice level; overrides the generic talking flap when set. */
  mouth?: number;
  /** Keep the back arm visible (hand on hip / palm out) instead of tucked behind the torso. */
  backHandOnHip?: boolean;
  /** Life stage (child smaller, elder stooped with grey hair). Default adult. */
  age?: StickAge;
  /** Ghost-story look: never smiling, tired eye bags, a paler body. */
  eerie?: boolean;
  /** Horror spirit look: hollow dark eye sockets streaming crimson tears of blood. */
  bleedingEyes?: boolean;
  /** Story body look (thick clothed limbs, mitten hands, age/gender hair) without the ghost-story face. */
  storyLook?: boolean;
  /** Character identity for colours (e.g. the character's name): same key → same shirt/trouser colours. */
  colorKey?: string;
  /** Hair style hint when no hair/hat is set: "f" gets a bun / pigtails. */
  gender?: StickGender;
  /** Pop-up mood effects (thought cloud on "think", ?! and sweat on confused/shock). Explicit bulb/question props still show. */
  moodFx?: boolean;
  color?: string;
  accent?: string;
  flip?: boolean;
  label?: string;
  bubble?: string;
  bubbleOpacity?: number;
  /** Frames elapsed since the current spoken line started (drives elastic pop-in on speech bubbles) */
  bubbleLocalFrame?: number;
  opacity?: number;
  frame?: number;
  /** Deterministic per-character seed (1, 2, 3, 4) for unique head contour & blink rhythm */
  seed?: number;
  /** Frame timestamps where sentence/expression swaps happen (triggers a 4-frame blink across swaps) */
  swapFrames?: number[];
  /** Optional custom bone/keyframe rig or MDM mocap override */
  customRig?: StickCustomRig;
  /** Index of this character in the video's cast: gives each person a different shirt / trouser colour. */
  colorSlot?: number;
  /** Camera angle on the figure: side (profile, default), front (facing the viewer) or back (seen from behind). */
  view?: "side" | "front" | "back";
  /** Optional AI-generated raw SVG for any custom handheld prop/weapon */
  /** Optional signed screen-space travel distance (px along facing direction) to lock planted footsteps to the ground with zero sliding. */
  walkDist?: number;
  customPropSvg?: string;
  /** Optional AI-drawn custom outfit base hex colour (#RRGGBB) so sleeves and torso match custom costumes seamlessly. */
  customOutfitColor?: string;
  /** Optional AI-drawn custom torso costume details SVG (local box x:-26..26, y:-38..38 centered on torso, clipped to body). */
  customOutfitSvg?: string;
  /** Optional AI-drawn custom headwear SVG (local box x:-44..44, y:-56..8 centered on head). */
  customHatSvg?: string;
  /** Optional explicit eye gaze direction; defaults to natural context-aware saccades ("auto"). */
  gaze?: StickGaze;
  /** Optional character eye archetype override; defaults to automatic per-character styling ("auto"). */
  eyeStyle?: StickEyeStyle;
  /** When bowing/kneeling, hold 3 burning incense sticks ONLY for altar/grave/cemetery/spirit worship (false = empty clasped hands for living parents/people). */
  holdIncense?: boolean;
  /** Seated inside a car cabin: renders a padded automotive seat backrest + headrest instead of a wooden dining chair. */
  carSeat?: boolean;
  /** With pose "ride_bike": what they sit on (default: bicycle for elders, e-bike for the others; "pillion" = behind the rider, no own bike). */
  ride?: "bike" | "ebike" | "wheelchair" | "pillion";
  /** On somebody else's bike: colour slot of its owner. */
  bikeSlot?: number;
  /** Bed poses: white hospital bed instead of the wooden village bed. */
  ward?: boolean;
  /** One forearm in plaster, in a sling. */
  armCast?: boolean;
  /** lie_bed with open eyes: true = one arm under the head | "brow" = the other arm across the forehead too | "quilt" = curled up under the blanket */
  awake?: boolean | "brow" | "quilt";
  /** Screen point the front hand reaches for (finger on something on the ground), as far as the arm goes. */
  handTo?: [number, number];
  /** Frames elapsed in the current narration line (lets startled/shock reactions flash briefly ~0.85s then relax naturally!). */
  lineLocalFrame?: number;
}> = ({
  x,
  y,
  scale = 1,
  pose = "stand",
  mood = "happy",
  prop = "none",
  hat = "none",
  hair = "none",
  accessory = "none",
  outfit = "none",
  talking = false,
  mouth,
  backHandOnHip = false,
  age: ageProp,
  gender: genderProp,
  eerie = false,
  bleedingEyes = false,
  storyLook = true,
  colorKey,
  moodFx = true,
  color = "#FFFFFF",
  accent = "#FFD60A",
  flip = false,
  label,
  bubble,
  bubbleOpacity = 1,
  bubbleLocalFrame,
  opacity = 1,
  frame: frameProp,
  seed = 1,
  swapFrames = [],
  customRig,
  view = "side",
  colorSlot,
  walkDist,
  customPropSvg,
  customOutfitColor,
  customOutfitSvg,
  customHatSvg,
  gaze = "auto",
  eyeStyle = "auto",
  carriesBag = false,
  seat,
  holdIncense = false,
  carSeat = false,
  ride,
  bikeSlot,
  ward = false,
  armCast = false,
  awake = false,
  handTo,
  lineLocalFrame,
}) => {
  const now = useCurrentFrame();
  const f = frameProp ?? now;
  // eerie: loud cartoon moods (cool/celebrate/idea/scheming) read wrong in a ghost story → serious; allow explicit "happy" for peaceful epilogues
  // In eerie horror mode, avoid goofy modern sunglasses/lightbulb moods, while keeping expressive human drama (angry, cry, scheming, shock, sad, etc.)
  if (eerie && (mood === "cool" || mood === "idea")) mood = "serious";
  // Unified Vietnamese storybook body across all flows (deprecated white-circle wireframe body removed per user approval 2026-12-25)
  const look = true;
  // Guard legacy saved data: normalize retired crooked "non_la_back" → proper centered "non_la" and lumpy "spiky" → "short_crop"
  if ((hat as string) === "non_la_back") hat = "non_la";
  if ((hair as string) === "spiky") hair = "short_crop";
  // Warm Vietnamese storybook skin tone for living characters in story mode (never cold grey-white plaster!); ghosts & corpses stay pale/ashen
  if (look && color === "#FFFFFF") color = mood === "dead" ? "#CFD6DF" : eerie ? "#EED6BE" : "#F5DFC8";
  // bowing reads clearly only in profile with the palms pressed together
  if (pose === "bow_back") pose = "bow_respect";
  const satchel = pose === "travel" || carriesBag;
  if (pose === "travel") pose = "walk";
  const raised = seat && !customRig ? (seat === "squat" ? (pose === "sit_floor" || pose === "sit_floor_eat" ? "crouch_inspect" : null) : pose === "sit_floor" ? "sit" : pose === "sit_floor_eat" ? "sit_eat" : null) : null;
  if (raised) pose = raised;
  // story mode: characters do things; they do not stand there lecturing with a pointing hand
  if (eerie && (pose === "explain" || pose === "point")) pose = "stand";
  // story mode: fear is acted by the face only (user rule 2026-12-26): never hands on the head, never shaking
  if (eerie && pose === "panic") {
    pose = "stand";
    mood = "shock";
  }
  // sitting on the floor (mat / chiếu): a jointed skeleton, legs folded cross-legged in front, back upright
  const floorEat = pose === "sit_floor_eat";
  const floorSit = floorEat || pose === "sit_floor";
  let floorBowl: [number, number] | null = null;
  let floorChop: [number, number, number] | null = null;
  if (floorSit) {
    const hipY = -15;
    const breathe = Math.sin(f * 0.08 + seed) * 1.1;
    const isFrontalFloor = view === "front" || view === "back";
    const isSadKneeHug = !floorEat && mood === "sad" && !talking && !isFrontalFloor;
    const shY = hipY - (isSadKneeHug ? 64 : 72) + breathe;
    const sh: [number, number] = [isFrontalFloor ? 0 : isSadKneeHug ? 4 : 3, shY];
    const eat = floorEat ? bitePulse(f + seed * 23) : 0; // 0 = chopsticks at the bowl, 1 = a bite
    const bowl: [number, number] = [sh[0] + 34, sh[1] + 52];
    const mouth: [number, number] = [sh[0] + 40, sh[1] - 2]; // hand below the chin; the chopstick tips reach the mouth
    const dip = floorEat ? biteDip(f + seed * 23) * 6 : 0;
    const rest: [number, number] = [bowl[0] - 13, bowl[1] - 29 + dip]; // on the eater's side of the bowl
    const floorLeanX = sh[0] + (!isFrontalFloor && talking && !floorEat ? 2 : 0);
    const floorCup = !floorEat && prop === "wine_cup";
    const sip = floorCup && !talking ? sipPulse(f + seed * 47) : 0;
    const rHandP: [number, number] = floorEat
      ? [rest[0] + (mouth[0] - rest[0]) * eat, rest[1] + (mouth[1] - rest[1]) * eat]
      : floorCup
        ? [sh[0] + 38 - sip * 14, sh[1] + 34 - sip * 50]
      : isSadKneeHug
        ? [33, -38]
        : isFrontalFloor
          ? [25, -18]
          : [sh[0] + 28, -20];
    customRig = {
      ...customRig,
      joints: true,
      leanX: floorLeanX,
      hipY,
      shY,
      head: isSadKneeHug
        ? [sh[0] + 11, shY - 37]
        : [sh[0] + (!isFrontalFloor && talking && !floorEat ? 3 : isFrontalFloor ? 0 : 2), shY - 44],
      headTiltDeg: floorEat ? 8 - eat * 6 : isSadKneeHug ? 14 : talking ? Math.sin(f * 0.08 + seed) * 2.2 : 0,
      lElbow: floorEat
        ? [sh[0] + 18, sh[1] + 38]
        : isSadKneeHug
          ? [sh[0] + 22, sh[1] + 36]
          : isFrontalFloor
            ? [-32, sh[1] + 36]
            : [sh[0] + 18, sh[1] + 40],
      lHand: floorEat ? bowl : isSadKneeHug ? [34, -40] : isFrontalFloor ? [-25, -18] : [sh[0] + 30, -19],
      rElbow: floorEat
        ? [sh[0] + 2 + eat * 8, sh[1] + 37 - eat * 15]
        : floorCup
          ? [sh[0] + 12, sh[1] + 34 - sip * 12]
        : isSadKneeHug
          ? [sh[0] + 8, sh[1] + 38]
          : isFrontalFloor
            ? [32, sh[1] + 36]
            : [sh[0] + 6, sh[1] + 40],
      rHand: rHandP,
      // Authentic floor-sit poses (Image 4 Row 2/5 & Image 7 Top-center / Row 3):
      // - Sad non-talking side: hugging tucked knees with bowed head (ngồi bó gối buồn)
      // - Front/back view: symmetric cross-legged (ngồi khoanh chân)
      // - Normal side view: knees folded neatly forward
      lKnee: isSadKneeHug ? [25, -42] : isFrontalFloor ? [-33, -10] : [26, -14],
      lFoot: isSadKneeHug ? [16, -4] : isFrontalFloor ? [9, -5] : [10, -5],
      rKnee: isSadKneeHug ? [33, -40] : isFrontalFloor ? [33, -10] : [35, -18],
      rFoot: isSadKneeHug ? [23, -2] : isFrontalFloor ? [-9, -5] : [16, -6],
    };
    if (floorEat) {
      floorBowl = bowl;
      floorChop = [rHandP[0], rHandP[1], 48 + eat * 152]; // handles lean back to the eater, tips point away into the rice → tips turn to the mouth
    }
    pose = "stand";
  }
  // Sprawled backward onto the ground in shock/fall (Image 2 F-10..F-12 & Image 5 OOPS!):
  // Torso leaned sharply back (exact 74u spine), rear palm braced on dirt, knees bent up & front foot kicked off the ground!
  const isFallSit = pose === "fall_sit";
  if (isFallSit) {
    const tremor = Math.sin(f * 0.35 + seed) * 1.4;
    const hipY = -16;
    const leanBack = -26;
    const shY = -85;
    const [fsL, fsR] = shoulderRoots(hipY, leanBack, shY);
    const lArm = enforceRigidLimb(fsL, [fsL[0] - 12, fsL[1] + 28], [leanBack - 16, -12], ARM_UPPER, ARM_FORE, true, 1);
    const rArm = enforceRigidLimb(fsR, [fsR[0] + 16, fsR[1] + 24], [leanBack + 30, shY + 18 + tremor], ARM_UPPER, ARM_FORE, true, 1);
    customRig = {
      ...customRig,
      joints: true,
      leanX: leanBack,
      hipY,
      shY,
      head: [leanBack - 8, shY - 40],
      headTiltDeg: -10 + tremor * 0.8,
      lElbow: lArm.joint,
      lHand: lArm.end,
      rElbow: rArm.joint,
      rHand: rArm.end,
      lKnee: [22, -28],
      lFoot: [48, -4],
      rKnee: [14, -40],
      rFoot: [40, -14 + tremor * 0.6],
    };
    pose = "stand";
  }
  // Stumbling / tripping forward headlong (exact 74u spine + exact 33/31 bent bracing arms — never overlong!)
  const isTrip = pose === "trip";
  if (isTrip) {
    const jolt = Math.sin(f * 0.45 + seed) * 2.0;
    const hipY = -44;
    const leanFwd = 48;
    const shY = -100;
    const [trL, trR] = shoulderRoots(hipY, leanFwd, shY);
    const lArm = enforceRigidLimb(trL, [trL[0] + 10, trL[1] + 30], [trL[0] + 34, trL[1] + 44 + jolt], ARM_UPPER, ARM_FORE, true, 1);
    const rArm = enforceRigidLimb(trR, [trR[0] + 8, trR[1] + 30], [trR[0] + 28, trR[1] + 46 - jolt], ARM_UPPER, ARM_FORE, true, 1);
    customRig = {
      ...customRig,
      joints: true,
      leanX: leanFwd,
      hipY,
      shY,
      head: [leanFwd + 20, shY - 32],
      headTiltDeg: 22 + jolt,
      lElbow: lArm.joint,
      lHand: lArm.end,
      rElbow: rArm.joint,
      rHand: rArm.end,
      lKnee: [-24, -34],
      lFoot: [-54, -22 + jolt],
      rKnee: [18, -22],
      rFoot: [6, -2],
    };
    pose = "stand";
  }
  // Full-size Vietnamese Electric Bike (xe đạp điện) & Classic Bicycle rider skeleton (taller saddle, feet planted on pedals/footrest well above the road!)
  if (!customRig?.joints && pose === "ride_bike" && (ride === "wheelchair" || ride === "pillion")) {
    const moving = walkDist !== undefined && walkDist !== 0;
    const push = moving ? (walkDist! / Math.max(0.25, Math.abs(scale))) * 0.03 : 0;
    const slump = ride === "pillion" && mood === "dead" ? 1 : 0;
    customRig =
      ride === "wheelchair"
        ? {
            ...customRig,
            joints: true,
            leanX: 6,
            hipY: -62,
            shY: -132,
            head: [8, -174],
            headTiltDeg: talking ? Math.sin(f * 0.08 + seed) * 1.6 : 0,
            lElbow: [-14, -100],
            lHand: [8 + Math.cos(push) * 12, -72 + Math.sin(push) * 6],
            rElbow: [-12, -98],
            rHand: [12 + Math.cos(push) * 12, -70 + Math.sin(push) * 6],
            lKnee: [34, -60],
            lFoot: [44, -16],
            rKnee: [38, -58],
            rFoot: [50, -14],
          }
        : {
            ...customRig,
            joints: true,
            leanX: 14 + slump * 12,
            hipY: -90,
            shY: -158 + slump * 6,
            head: [16 + slump * 16, -200 + slump * 16],
            headTiltDeg: slump ? 24 : talking ? Math.sin(f * 0.08 + seed) * 1.6 : 0,
            lElbow: [36, slump ? -112 : -130],
            lHand: slump ? [30, -84] : [58, -120],
            rElbow: [38, slump ? -108 : -126],
            rHand: slump ? [36, -80] : [62, -116],
            lKnee: [28, -78],
            lFoot: [20, -40],
            rKnee: [32, -74],
            rFoot: [26, -36],
          };
  }
  if (!customRig?.joints && pose === "ride_bike") {
    const isPedal = ride !== "ebike" && ageProp === "elder" || (ride !== "ebike" && ageProp === undefined && guessAgeGender(colorKey ?? "").age === "elder");
    const roadBob = Math.sin(f * 0.24 + seed) * 1.1;
    const pedAng = isPedal ? ((walkDist !== undefined ? (walkDist / Math.max(0.25, Math.abs(scale))) * 0.045 : f * 0.16) + seed) : 0;
    const pedCx = 12;
    const pedCy = -34;
    const pedR = 11;
    const lFootPt: [number, number] = isPedal
      ? [pedCx + Math.cos(pedAng + Math.PI) * pedR, pedCy + Math.sin(pedAng + Math.PI) * pedR]
      : [10, -37];
    const rFootPt: [number, number] = isPedal
      ? [pedCx + Math.cos(pedAng) * pedR, pedCy + Math.sin(pedAng) * pedR]
      : [24, -31];
    const hipRide: [number, number] = [-4, -84 + roadBob];
    const lKneePt = solveLegIK(hipRide, lFootPt, 35, 34);
    const rKneePt = solveLegIK([0, -84 + roadBob], rFootPt, 35, 34);
    customRig = {
      ...customRig,
      joints: true,
      leanX: 12,
      hipY: -84 + roadBob,
      shY: -154 + roadBob,
      head: [18, -196 + roadBob],
      headTiltDeg: talking ? Math.sin(f * 0.08 + seed) * 1.6 : 0,
      lElbow: [34, -136 + roadBob],
      lHand: [54, -138 + roadBob],
      rElbow: [38, -132 + roadBob],
      rHand: [58, -134 + roadBob],
      lKnee: lKneePt,
      lFoot: lFootPt,
      rKnee: rKneePt,
      rFoot: rFootPt,
    };
  }
  // front / back views: symmetric chair sit & car driving (back-view driver grips steering wheel cleanly!)
  const frontal = view === "front" || view === "back";
  if (frontal && !customRig?.joints && view === "back" && pose === "drive") {
    const steer = Math.sin(f * 0.14) * 4.5;
    customRig = {
      ...customRig,
      joints: true,
      leanX: 0,
      hipY: -48,
      shY: -122,
      head: [0, -166],
      headTiltDeg: talking ? Math.sin(f * 0.08 + seed) * 2.2 : Math.sin(f * 0.07) * 1.1,
      lElbow: [-42, -108],
      lHand: [-52, -135 - steer],
      rElbow: [42, -108],
      rHand: [52, -135 + steer],
      lKnee: [-15, -42],
      lFoot: [-16, 0],
      rKnee: [15, -42],
      rFoot: [16, 0],
    };
  }
  if (frontal && !customRig?.joints && (pose === "sit" || pose === "sit_eat" || pose === "sit_type")) {
    customRig = {
      ...customRig,
      leanX: 0,
      lKnee: [-13, -42],
      lFoot: [-14, 0],
      rKnee: [13, -42],
      rFoot: [14, 0],
      ...((view === "front" || (view === "back" && carSeat)) && pose === "sit"
        ? {
            joints: true,
            hipY: -48,
            shY: -122,
            head: [0, -166],
            headTiltDeg: talking ? Math.sin(f * 0.08 + seed) * 1.8 : 0,
            lElbow: [-31, -86],
            lHand: [-15, -46],
            rElbow: [31, -86],
            rHand: [15, -46],
          }
        : {}),
    };
  }
  // seated / kneeling / action poses keep their own legs (a front / back view only turns the face): never the standing rig
  if (frontal && !customRig?.joints && !/^(sit|sit_eat|sit_type|drive|ride_bike|kneel_pray|kneel_back|despair|panic|fall_sit|trip|shrug|cheer|jump|lie_bed|dead_bed|lie_ground|hanging|sit_bed|slap|punch|recoil_hit|climb|reach_up)$/.test(pose)) {
    const isFrontalLoc = /^(walk|run|dribble_ball)$/.test(pose);
    const isFrontalRun = pose === "run" || pose === "dribble_ball";
    const fSeed = colorKey ? hashKey(colorKey) : seed;
    const fRad = (((f * (isFrontalRun ? 0.052 : 0.036) + fSeed * 0.17) % 1) + 1) % 1 * Math.PI * 2;
    const lLift = isFrontalLoc ? Math.max(0, Math.sin(fRad)) * (isFrontalRun ? 15 : 8.5) : 0;
    const rLift = isFrontalLoc ? Math.max(0, -Math.sin(fRad)) * (isFrontalRun ? 15 : 8.5) : 0;
    const fChuckle = pose === "laugh_belly" ? Math.sin(f * 0.36 + fSeed) : 0;
    const fBounce = isFrontalLoc
      ? -Math.abs(Math.sin(fRad)) * (isFrontalRun ? 5.0 : 2.6)
      : pose === "laugh_belly"
        ? fChuckle * 1.8
        : 0;
    const armF = isFrontalLoc ? Math.sin(fRad) * (isFrontalRun ? 14 : 6) : 0;
    const sway = isFrontalLoc ? 0 : Math.sin(f * 0.06 + fSeed) * 1.5;
    const fShY = -144 + fBounce;
    const isFrontExpressive = view === "front" && pose === "stand" && !talking && prop === "none" && !customPropSvg;
    const isFrontHold = view === "front" && (prop !== "none" || Boolean(customPropSvg));
    const isFrontLaugh = view === "front" && pose === "laugh_belly";
    const isFrontPoint = view === "front" && (pose === "point" || pose === "point-right") && prop === "none" && !customPropSvg;
    const isFrontExplain = view === "front" && pose === "explain" && prop === "none" && !customPropSvg;
    const fBreath = Math.sin(f * 0.05 + fSeed);
    const frontArms =
      isFrontLaugh
        ? (() => {
            const lB = armFK([-24, fShY + 10], -20 - fChuckle * 2.5, 82 + fChuckle * 5);
            const rB = armFK([24, fShY + 10], 20 + fChuckle * 2.5, -82 - fChuckle * 5);
            return {lElbow: lB.el, lHand: lB.ha, rElbow: rB.el, rHand: rB.ha};
          })()
        : isFrontHold
          ? (() => {
              const rH = armFK([24, fShY + 10], 18 + fBreath * 1.2, 92 - fBreath * 1.4);
              return {
                lElbow: [-33, -112 + fBounce + armF * 0.4] as [number, number],
                lHand: [-36 - sway, -76 + fBounce + armF] as [number, number],
                rElbow: rH.el,
                rHand: rH.ha,
              };
            })()
        : isFrontPoint
          ? (() => {
              const lP = armFK([-24, fShY + 10], -10 + fBreath * 0.8, 6);
              const rP = armFK([24, fShY + 10], 80 + fBreath * 0.8, 6);
              return {lElbow: lP.el, lHand: lP.ha, rElbow: rP.el, rHand: rP.ha};
            })()
          : isFrontExplain
            ? (() => {
                const lE = armFK([-24, fShY + 10], -10 + fBreath * 0.8, 6);
                const rE = armFK([24, fShY + 10], 10 - fBreath * 0.8, -6);
                return {lElbow: lE.el, lHand: lE.ha, rElbow: rE.el, rHand: rE.ha};
              })()
          : isFrontExpressive && mood === "shock"
            ? {lElbow: [-32, -118] as [number, number], lHand: [-22, -162] as [number, number], rElbow: [32, -118] as [number, number], rHand: [22, -162] as [number, number]}
            : isFrontExpressive && mood === "angry"
              ? {lElbow: [-30, -114] as [number, number], lHand: [14, -114] as [number, number], rElbow: [30, -114] as [number, number], rHand: [-14, -112] as [number, number]}
              : isFrontExpressive && mood === "cry"
                ? {lElbow: [-26, -114] as [number, number], lHand: [-8, -118] as [number, number], rElbow: [26, -114] as [number, number], rHand: [8, -118] as [number, number]}
                : {
                    lElbow: [-33, -112 + fBounce + armF * 0.4] as [number, number],
                    lHand: [-36 - sway, -76 + fBounce + armF] as [number, number],
                    rElbow: [33, -112 + fBounce - armF * 0.4] as [number, number],
                    rHand: [36 + sway, -76 + fBounce - armF] as [number, number],
                  };
    customRig = {
      ...customRig,
      joints: true,
      leanX: 0,
      hipY: -70 + fBounce,
      shY: fShY,
      head: [0, -188 + fBounce],
      headTiltDeg: isFrontLaugh ? fChuckle * 4.2 : isFrontExplain && talking ? Math.sin(f * 0.085 + fSeed) * 2.0 : 0,
      ...frontArms,
      lKnee: [-12, -34 - lLift * 0.85],
      lFoot: [-14, -lLift],
      rKnee: [12, -34 - rLift * 0.85],
      rFoot: [14, -rLift],
    };
  }
  // no age/gender from the script → read it from the Vietnamese name ("Chị Lan", "Cụ Ông", "Bé Na")
  const guessed = look && colorKey ? guessAgeGender(colorKey) : {};
  const age: StickAge = ageProp ?? guessed.age ?? "adult";
  const gender: StickGender | undefined = genderProp ?? guessed.gender;
  const cleanCustomOutfitColor = sanitizeHexColor(customOutfitColor);
  const cleanCustomOutfitSvg = sanitizeInlineSvg(customOutfitSvg, 6000);
  const cleanCustomHatSvg = sanitizeInlineSvg(customHatSvg, 6000);
  // elders wear old-style/cultural clothes unless their role has a dedicated professional uniform or custom drawn costume
  if (look && age === "elder" && !cleanCustomOutfitSvg && !cleanCustomOutfitColor && !(/^ao_|royal_robe|doctor_coat|uniform/.test(outfit) && !NOT_FOR_ELDERS.has(outfit))) {
    outfit = gender === "f" ? "ao_ba_ba" : "ao_nau_song";
  }
  if (look) {
    // the old "three tuft" hat is now real hair: ba chỏm for old-times boys, a peach tuft otherwise
    if (hat === "three_tuft") {
      hat = "none";
      if (hair === "none") hair = /^ao_/.test(outfit) ? "ba_chom" : "trai_dao";
    }
    // elders never wear modern headwear (cap, top hat, headband, chef hat): bare head (the approved bald / bun look)
    if (age === "elder" && (hat === "cap" || hat === "tophat" || hat === "headband" || hat === "chef_hat" || MODERN_HATS.has(hat))) hat = "none";
  }
  const hasAnyHat = hat !== "none" || Boolean(cleanCustomHatSvg);
  // hair: explicit style, else (story body) one picked from the person's name for variety — same name, same hair
  let hairStyle: StickHair = hair !== "none" ? hair : look && !hasAnyHat ? autoHair(colorKey, hashKey, age, gender, outfit) : "none"; // a hat covers the hair: keep the default under it
  // young women's old default (long hair + small bun) is replaced by the long side-swept style; middle-aged get mature defaults
  if (look && hairStyle === "none" && gender === "f" && (age === "adult" || age === "teen")) hairStyle = "long";
  if (look && hairStyle === "none" && age === "middle") hairStyle = gender === "f" ? "chignon_clip" : "slick_part";
  const extraHair = hat === "khan_mo_qua" ? undefined : isExtraHair(hairStyle) ? hairStyle : undefined;
  const hairCtx = (side: boolean) => ({...hairColours(age === "elder", gender === "f", age === "middle"), side, hatOn: hasAnyHat});
  const colorSeed = colorKey ? hashKey(colorKey) : seed;
  // ghost stories: a spirit character ("Hồn ma", "Ma nữ"…) is a pale, see-through figure hovering;
  // "Bà áo đỏ" keeps her iconic crimson blood-red áo bà ba!
  const isRedGhost = Boolean(colorKey && /áo đỏ|ao do/i.test(colorKey));
  const ghost = eerie && (isGhostName(colorKey) || isRedGhost);
  if (ghost) {
    if (isRedGhost) outfit = "ao_ba_ba";
    else if (!ROBES.has(outfit) && outfit === "none" && !cleanCustomOutfitColor) outfit = "ao_nau_song";
    color = "#E6EEF6";
  }
  // living people in a ghost story wear faded, earthy colours (no bright clothes); ghosts keep recognizable outfit color when customOutfitColor is locked
  const tone = (c: string) =>
    isRedGhost
      ? "#A61C1C"
      : ghost
        ? mixHex(c, "#DCE6F2", cleanCustomOutfitColor ? 0.32 : 0.82)
        : eerie
          ? mixHex(c, "#6B6A66", 0.3)
          : c;
  // everyday shirts get a per-character colour; custom drawn costumes use customOutfitColor; preset costumes use their own palettes
  const SLEEVE = tone(
    cleanCustomOutfitColor
      ? cleanCustomOutfitColor
      : colorKey && (outfit === "office_shirt" || outfit === "hoodie" || outfit === "none")
        ? SHIRT_PALETTE[colorSlot !== undefined ? (colorSlot * 3) % SHIRT_PALETTE.length : colorSeed % SHIRT_PALETTE.length]
        : outfitFill(outfit, colorSeed, color),
  );
  const PANTS_C = tone(
    customOutfitColor?.toUpperCase() === ALL_WHITE ? "#DEDBD1"
    : extraPants(outfit, colorSeed) ? extraPants(outfit, colorSeed)!
    : colorKey && outfit === "ao_dai" ? "#F1F5F9"
    : outfit === "ao_tang" ? "#D9D2C3"
    : outfit === "ao_nau_song" ? "#5E4630"
    : outfit === "ao_thay_cung" ? "#1F2933"
    : outfit === "ao_yem" ? "#3A2E2A"
    : outfit === "ao_tho_cam" ? "#1C2330"
    : outfit === "ao_cham_nu" ? "#1E2634"
    : outfit === "ao_thay_mo" ? "#181D26"
    : outfit === "ao_di_rung" ? "#2C2A25"
    : outfit === "ao_can_bo" ? "#343F2D"
    : outfit === "ao_cong_an" ? "#263B2B"
    : outfit === "ao_dai_can" ? "#2A323D"
    : outfit === "doctor_coat" ? "#2C4A5A"
    : colorKey ? PANTS_PALETTE[colorSlot !== undefined ? (colorSlot * 5 + 2) % PANTS_PALETTE.length : Math.floor(colorSeed / 97) % PANTS_PALETTE.length] : PANTS,
  );
  // per-character silhouette: women trousers / knee skirt / long skirt, little boys shorts
  const bottom: "trousers" | "shorts" | "skirt" | "long_skirt" =
    outfit === "ao_yem" || outfit === "ao_cham_nu" || (outfit === "ao_tu_than" && gender !== "m") || (outfit === "ao_tho_cam" && gender === "f")
      ? "long_skirt"
      : isExtraOutfit(outfit) || outfit === "ao_ba_ba" || outfit === "ao_di_rung" || outfit === "ao_can_bo" || outfit === "ao_cong_an" || outfit === "ao_dai_can" || !colorKey || ROBES.has(outfit) || outfit === "suit" || outfit === "doctor_coat"
      ? "trousers"
      : gender === "f"
        ? age === "elder"
          ? "trousers" // grandmothers: always long trousers
          : (["trousers", "skirt", "long_skirt"] as const)[Math.floor(colorSeed / 31) % 3]
        : age === "child"
          ? "shorts"
          : "trousers";
  const SKIN = color; // bare legs below shorts/skirts use the body colour
  const INK = look ? "#241A16" : LIMB_OUTLINE;
  const SKIN_SHADE = ghost ? "#C2D4E6" : mood === "dead" ? "#AEB8C4" : look ? "#D7B291" : "#CBD5E1";
  const SKIN_BLUSH = "#DE8F79";
  const shirtPattern: "plain" | "stripes" | "dots" =
    colorKey && (outfit === "office_shirt" || outfit === "hoodie" || outfit === "none")
      ? (["plain", "stripes", "dots"] as const)[Math.floor(colorSeed / 13) % 3]
      : "plain";
  const SLEEVE_BACK = look ? mixHex(SLEEVE, "#1E1410", 0.17) : SLEEVE;
  const PANTS_BACK = look ? mixHex(PANTS_C, "#1E1410", 0.19) : PANTS_C;
  const SLEEVE_CUFF = mixHex(SLEEVE, "#1E1410", 0.24);
  const SLEEVE_CUFF_BACK = mixHex(SLEEVE_BACK, "#1E1410", 0.22);

  const isJump = pose === "jump" || pose === "cheer";
  const isDance = pose === "dance";
  const isKneel = pose === "kneel_pray" || pose === "kneel_back" || pose === "despair";
  const isCombatLunge =
    pose === "punch" || pose === "boxing_punch" || pose === "slap" || pose === "sword_slash" || pose === "sword_parry";
  const isMartialKick = pose === "martial_kick";
  const isDodgeLow = pose === "dodge_low";
  const isWorkStance = pose === "hoe" || pose === "sweep";
  /** both hands hold a tool: the story-mode "keep hands apart" corrections must not move them */
  const holdsTool = pose === "sweep" || pose === "wash" || pose === "hoe" || pose === "carry_pole" || pose === "bow_respect";
  const isBow = pose === "bow_respect" || pose === "kneel_pray" || pose === "kneel_back";
  const isSeated = isKneel || pose === "sit" || pose === "sit_eat" || pose === "sit_type" || pose === "drive" || pose === "ride_bike";
  const isClimb = pose === "climb";
  const isLocomotion = pose === "walk" || pose === "run" || pose === "dribble_ball";
  const isKick = pose === "kick_ball";
  const t = f * (pose === "run" || pose === "dribble_ball" ? 0.30 : isClimb ? 0.20 : pose === "walk" ? 0.16 : isDance ? 0.24 : 0.1);
  const kickSwing = isKick ? Math.sin(f * 0.24) : 0;

  // Smooth, grounded breathing & gentle speech cadence (low frequency, zero high-Hz jitter/vibration)
  const talkCadence = talking ? Math.sin(f * 0.09 + seed) * 0.9 : 0;
  const breathe = talking
    ? Math.sin(f * 0.055 + seed) * 1.15
    : Math.sin(f * 0.042 + seed * 2) * 0.8;
  const organicSway =
    !isSeated && !isKneel && !isLocomotion
      ? Math.sin(f * 0.032 + seed * 1.7) * (talking ? 1.5 : 0.9)
      : 0;
  const neckFollowX = Math.sin(f * 0.032 + seed * 1.7 - 0.5) * (talking ? 1.1 : 0.6);

  // Classic 4-pose Stick-Figure Walk Cycle (Contact → Down → Passing → Up):
  // - Ground-locked strideW = 46 (step = 46u, full L+R cycle = 92u → exact 12-frame-per-step rhythm at 24fps!)
  // - Wave-like vertical bob (`+A * sin(2 * walkRad)`): Contact 0 → Down +3.8 (lowest) → Passing 0 → Up -3.8 (highest)!
  const isRunPose = pose === "run" || pose === "dribble_ball";
  const isSadWalk = pose === "walk" && mood === "sad";
  const strideW = isRunPose ? 56 : isSadWalk ? 40 : 50; // long, unhurried steps
  const liftH = isRunPose ? 24 : isSadWalk ? 7 : 10.5;
  const effScale = Math.max(0.25, Math.abs(scale) * (look ? AGE_SCALE[age] : 1));
  // When `walkDist` (screen px along facing direction) is supplied, lock walkPhase directly to ground distance
  // so planted foot travels exact `-strideW` per half-cycle → 0.00 px/frame foot slip!
  const walkPhase =
    isLocomotion && walkDist !== undefined
      ? (((walkDist / (2 * strideW * effScale)) % 1) + 1) % 1
      : (((f * (isRunPose ? 0.048 : isSadWalk ? 0.024 : 0.028) + seed * 0.17) % 1) + 1) % 1;
  const walkRad = walkPhase * Math.PI * 2;
  // Exact tutorial head/hip wave:
  // - Walk: 0 at Contact (0, 0.5), +A (lowest) at Down (0.125, 0.625), 0 at Passing (0.25, 0.75), -A (highest) at Up (0.375, 0.875).
  // - Run (Image 1 Basic Run Cycle): Down on Contact/Passing (+5.5), UP airborne during Suspended flight (-8.5)!
  const walkBob = isLocomotion
    ? isRunPose
      ? 7.0 * Math.sin(2 * walkRad - 0.45) - 2.0
      : (isSadWalk ? 2.4 : 3.6) * Math.sin(2 * walkRad)
    : 0;

  // True 4-phase Squash → Takeoff → Parabolic Airborne Flight → Cushioned Landing jump cycle (grounded, never permanently floating!)
  const isAirJump = pose === "jump" && !eerie;
  const jumpCyc = isAirJump ? (((f * 0.032 + seed * 0.17) % 1) + 1) % 1 : 0;
  const jumpSquash = isAirJump
    ? jumpCyc < 0.22
      ? Math.sin((jumpCyc / 0.22) * Math.PI) * 14
      : jumpCyc >= 0.72 && jumpCyc < 0.9
        ? Math.sin(((jumpCyc - 0.72) / 0.18) * Math.PI) * 12
        : 0
    : 0;
  const jumpLift = isAirJump && jumpCyc >= 0.22 && jumpCyc < 0.72 ? 4 * ((jumpCyc - 0.22) / 0.5) * (1 - (jumpCyc - 0.22) / 0.5) * 44 : 0;
  const bounce = isAirJump
    ? jumpSquash - jumpLift
    : isJump || isDance
      ? breathe
      : isKick
        ? -Math.max(0, kickSwing) * 8
        : isLocomotion
            ? walkBob
            : isClimb
              ? -Math.abs(Math.sin(t)) * 5
              : pose === "drive" || pose === "ride_bike"
                ? Math.sin(f * 0.26) * 1.4
                : pose === "carry" || pose === "lift_weight"
                  ? Math.sin(f * 0.28 + seed) * 3.2
                  : breathe - Math.abs(talkCadence) * 0.6;

  // Synchronized whole-body action kinematics (body steps/leans/shifts weight INTO actions instead of stretching limbs!)
  const slapCyc = (f % 36) / 36;
  const slapStrike =
    slapCyc < 0.28
      ? -slapCyc / 0.28
      : slapCyc < 0.52
        ? -1 + ((slapCyc - 0.28) / 0.24) * 2.15
        : 1.15 - ((slapCyc - 0.52) / 0.48) * 0.55;
  const punchCyc = (f % 34) / 34;
  const punchThrust =
    punchCyc < 0.26
      ? -punchCyc / 0.26
      : punchCyc < 0.48
        ? -1 + ((punchCyc - 0.26) / 0.22) * 2.15
        : 1.15 - ((punchCyc - 0.48) / 0.52) * 0.55;
  const boxWave = Math.sin(f * 0.42);
  const slashCyc = (f % 36) / 36;
  const slashThrust =
    slashCyc < 0.28
      ? -slashCyc / 0.28
      : slashCyc < 0.5
        ? -1 + ((slashCyc - 0.28) / 0.22) * 2.15
        : 1.15 - ((slashCyc - 0.5) / 0.5) * 0.55;
  const sweepWave = Math.sin(f * 0.11);
  // Crisp natural hoeing cycle (42 frames ≈ 1.4s): lift overhead → brief gather → fast chop into soil → brief soil bite
  const hoeCyc = (f % 42) / 42;
  const hoeStrike =
    hoeCyc < 0.44
      ? 1 - Math.sin((hoeCyc / 0.44) * Math.PI * 0.5)
      : hoeCyc < 0.54
        ? 0
        : hoeCyc < 0.76
          ? Math.pow((hoeCyc - 0.54) / 0.22, 1.5)
          : 1;
  const hoeWave = 1 - hoeStrike * 2; // +1 = raised overhead, -1 = blade biting soil
  const washRub = Math.sin(f * 0.22);
  // Capoeira B: 1→2→3→4→5 3-phase high kick (stance → knee chamber → straight high snap kick → re-chamber → plant)
  const mkCyc = (f % 36) / 36;
  const mkChamber = !isMartialKick
    ? 0
    : mkCyc < 0.22
      ? mkCyc / 0.22
      : mkCyc < 0.68
        ? 1
        : mkCyc < 0.88
          ? 1 - (mkCyc - 0.68) / 0.2
          : 0;
  const mkThrust = !isMartialKick
    ? 0
    : mkCyc < 0.22
      ? 0
      : mkCyc < 0.42
        ? (mkCyc - 0.22) / 0.2
        : mkCyc < 0.54
          ? 1
          : mkCyc < 0.7
            ? 1 - (mkCyc - 0.54) / 0.16
            : 0;

  // Horizontal hip shift (`hipX`): the ENTIRE body steps, lunges, crouches, or sways forward/back to reach targets!
  const hipX = customRig?.joints
    ? 0
    : pose === "punch"
      ? punchThrust * 22
      : pose === "slap"
        ? slapStrike * 20
        : pose === "boxing_punch"
          ? boxWave * 12
          : pose === "sword_slash"
            ? slashThrust * 20
            : pose === "sweep"
              ? sweepWave * 11
              : pose === "hoe"
                ? -hoeWave * 12
                : pose === "wash"
                  ? 14 + washRub * 2
                  : isMartialKick
                    ? mkThrust * 12
                    : pose === "recoil_hit"
                      ? -16 - Math.max(0, Math.sin(f * 0.25)) * 7
                      : 0;

  // Forward lean & dynamic step-lean cycle (spine offset relative to `hipX`!)
  // Gentle elder upper-body stoop (applied cleanly to leanX instead of rotating feet off the floor!)
  const elderStoop = look && age === "elder" && !frontal && !isSeated && !isBow && !customRig?.leanX ? 4.5 : 0;
  const leanX =
    customRig?.leanX ??
    ((pose === "wash"
      ? 18 + washRub * 2
      : pose === "hoe"
      ? 16 - hoeWave * 11
      : pose === "sweep"
      ? 15 + sweepWave * 5
      : pose === "slump"
      ? 18
      : pose === "despair"
      ? 16
      : pose === "panic"
      ? Math.sin(f * 0.7 + seed) * 1.5
      : pose === "crouch_inspect"
      ? 14
      : isDodgeLow
      ? 24
      : isMartialKick
      ? -8 - mkThrust * 18
      : isBow
        ? isKneel
          ? 12 + Math.sin(f * 0.025 + seed) * 0.8
          : 11 + Math.sin(f * 0.025 + seed) * 0.8
        : isKick
          ? -kickSwing * 14
          : pose === "boxing_punch"
            ? 12 + Math.abs(boxWave) * 6
            : pose === "punch"
              ? 12 + punchThrust * 10
              : pose === "slap"
                ? 10 + slapStrike * 10
                : pose === "sword_slash"
                  ? 12 + slashThrust * 10
                  : pose === "sword_parry"
                    ? 16
                    : pose === "recoil_hit"
                      ? -18
                      : pose === "reach"
                        ? 18
                        : pose === "step_back"
                          ? -12
                          : pose === "laugh_belly"
                            ? -8 + Math.sin(f * 0.36 + seed) * 2.5
                : pose === "think" || pose === "analyze" || pose === "read_book" || pose === "write_note" || pose === "check_phone"
                  ? 14
                  : pose === "tired"
                    ? 20
                    : isClimb
                      ? 18
                      : pose === "sit_type"
                        ? 12
                        : pose === "ride_bike"
                          ? 12 + Math.sin(f * 0.06 + seed) * 0.8
                          : pose === "sit" || pose === "sit_eat"
                          ? (mood === "sad" && !talking ? 12 : talking ? 9 : 4) + Math.sin(f * 0.035 + seed) * 0.9
                          : pose === "carry" || pose === "lift_weight"
                            ? -8 + Math.sin(f * 0.14 + seed) * 3.5
                            : isLocomotion
                              ? (isRunPose ? 16 : isSadWalk ? 11 : 4.5) + (isRunPose ? 2.8 : 1.0) * Math.sin(2 * walkRad)
                              : pose === "explain" || pose === "point"
                                ? 6 + (talking ? Math.sin(f * 0.075 + seed) * 1.4 : 0)
                                : isDance
                                  ? Math.sin(t * 0.5) * 10
                                  : talking
                                    ? 3 + Math.sin(f * 0.075 + seed) * 1.2 + organicSway * 0.5
                                    : 1.5 + organicSway) + elderStoop);

  const hipY =
    customRig?.hipY ??
    ((pose === "wash"
      ? -30 + Math.abs(washRub) * 1.5
      : isKneel
      ? -44
      : isSeated
      ? -48
      : pose === "crouch_inspect"
        ? -29
        : isDodgeLow
          ? -35
          : isMartialKick
            ? -67
            : pose === "slump" || pose === "carry" || pose === "lift_weight"
          ? -58
          : pose === "punch"
            ? -65 + Math.max(0, punchThrust) * 5
            : pose === "slap"
              ? -65 + Math.max(0, slapStrike) * 4
              : pose === "sword_slash"
                ? -64 + Math.max(0, slashThrust) * 5
                : isCombatLunge
                  ? -62
                  : pose === "recoil_hit" || pose === "panic" || pose === "step_back"
                    ? -63
                    : pose === "hoe"
                      ? -66 + Math.max(0, -hoeWave) * 10
                      : pose === "sweep"
                        ? -64 + Math.abs(sweepWave) * 2
                        : isBow
                          ? -64
                          : pose === "tired"
                            ? -60
                            : pose === "think"
                              ? -66
                              : isLocomotion
                                ? (isRunPose ? -68 : -70)
                                : -70) + bounce);
  const shX = hipX + leanX;
  const shY =
    customRig?.shY ??
    hipY -
    (pose === "wash"
      ? 50
      : pose === "crouch_inspect" || isDodgeLow
        ? 58
        : pose === "despair"
          ? 62
          : isBow
            ? 66
            : pose === "slump"
              ? 64
              : pose === "tired" || pose === "think" || pose === "carry" || pose === "panic"
                ? 68
                : 74);
  const headX =
    customRig?.head?.[0] ??
    shX +
    (pose === "slump" || pose === "crouch_inspect" || pose === "despair"
      ? 14
      : isBow
        ? 8
        : pose === "reach"
        ? 10
        : pose === "step_back" || pose === "laugh_belly" || pose === "recoil_hit"
          ? -6
          : pose === "think" || pose === "analyze" || pose === "read_book" || pose === "write_note" || pose === "check_phone"
            ? 10
            : pose === "tired"
              ? 12
              : talking
                ? 2 + Math.sin(f * 0.08 + seed) * 1.2 + neckFollowX * 0.5
                : 1 + neckFollowX);
  const headFollowY = isLocomotion ? Math.sin(2 * walkRad - 0.6) * (isRunPose ? 2.2 : 1.0) : 0;
  const headY =
    customRig?.head?.[1] ??
    shY -
    (pose === "slump" || pose === "despair" || isBow
      ? 38
      : pose === "read_book" || pose === "write_note" || pose === "check_phone" || pose === "crouch_inspect"
        ? 40
        : 44) + headFollowY;

  // Expressive Head Tilt (in degrees) around the chin — includes subtle follow-through tilt while walking/running!
  const headTiltDeg =
    customRig?.headTiltDeg ??
    (pose === "despair"
      ? 18
      : pose === "slump"
        ? 14
        : pose === "shrug"
          ? -7
          : pose === "panic"
            ? Math.sin(f * 0.8 + seed) * 4.5
            : isBow
              ? 11 + Math.sin(f * 0.025 + seed) * 1.0
              : pose === "laugh_belly"
                ? -10 + Math.sin(f * 0.36 + seed) * 4.2
                : isLocomotion
                  ? (isRunPose ? 6 + Math.sin(2 * walkRad - 0.5) * 3.0 : isSadWalk ? 8 + Math.sin(2 * walkRad - 0.5) * 1.4 : Math.sin(2 * walkRad - 0.5) * 1.8)
                  : talking
                    ? Math.sin(f * 0.085 + seed) * 2.0
                    : mood === "confused" || pose === "think"
                      ? -4.0 + Math.sin(f * 0.04 + seed) * 1.0
                      : mood === "shock"
                        ? eerie ? -5.5 + Math.sin(f * 0.08) * 0.6 : -3
                        : eerie && mood === "sad"
                          ? 7 + Math.sin(f * 0.03 + seed) * 1.0
                          : eerie && mood === "scheming"
                            ? 4.5 + Math.sin(f * 0.035 + seed) * 1.5
                            : Math.sin(f * 0.032 + seed * 3) * (eerie ? 1.6 : 0.9));

  // Tutorial 4-Pose Walk & Airborne Run Foot Trajectory:
  // - Walk: 50% ground stance (0.00px slip!) + 50% smooth Contact → Down → Passing → Up swing arc
  // - Run (Image 1 Basic Run Cycle): 32% ground stance + 68% swing creating clear airborne Suspended flight phase (BOTH feet off ground!) & high heel kick!
  const evalWalkFoot = (phOffset: number) => {
    const c = ((walkPhase + phOffset) % 1 + 1) % 1;
    if (isRunPose) {
      const stanceFrac = 0.32;
      if (c < stanceFrac) {
        const s = c / stanceFrac;
        const pitch = s < 0.2 ? -16 * (1 - s / 0.2) : s > 0.62 ? 26 * ((s - 0.62) / 0.38) : 0;
        return {x: strideW * (0.44 - s * 0.94), y: 0, pitch};
      }
      const s = (c - stanceFrac) / (1 - stanceFrac);
      // Push-off (-0.50, 0) → Airborne Suspended kick (-0.58, -1.18) → Passing high tuck (-0.10, -1.12) → Airborne forward reach (+0.42, -0.78) → Contact (+0.44, 0)
      const xs = [-0.5, -0.58, -0.1, 0.42, 0.44];
      const ys = [0, -1.18, -1.12, -0.78, 0];
      const ps = [26, 36, 18, -12, -16];
      const seg = Math.min(3, Math.floor(s * 4));
      const u = s * 4 - seg;
      const smoothU = u * u * (3 - 2 * u);
      const lerpArr = (arr: number[]) => arr[seg] + (arr[seg + 1] - arr[seg]) * smoothU;
      return {x: strideW * lerpArr(xs), y: liftH * lerpArr(ys), pitch: lerpArr(ps)};
    }
    if (c < 0.5) {
      const s = c / 0.5;
      const pitch =
        s < 0.18
          ? -14 * (1 - s / 0.18) // Contact → Down: heel strike rolling flat
          : s > 0.72
            ? 18 * ((s - 0.72) / 0.28) // Up → Back Contact: heel lifting into toe-off
            : 0; // Down → Passing: flat planted stance
      return {x: strideW * (0.5 - s), y: 0, pitch};
    }
    // Swing half s in [0, 1] sampled across 5 exact tutorial anchors:
    // s=0.00 Back Contact (-0.50, 0) → s=0.25 Down Peel (-0.52, -0.42) → s=0.50 Passing (-0.14, -1.0) → s=0.75 Up Reach (+0.34, -0.50) → s=1.00 Contact (+0.50, 0)
    const s = (c - 0.5) / 0.5;
    const xs = [-0.5, -0.52, -0.14, 0.34, 0.5];
    const ys = [0, -0.42, -1.0, -0.5, 0];
    const ps = [18, 24, 14, -6, -14];
    const seg = Math.min(3, Math.floor(s * 4));
    const u = s * 4 - seg;
    const smoothU = u * u * (3 - 2 * u);
    const lerpArr = (arr: number[]) => arr[seg] + (arr[seg + 1] - arr[seg]) * smoothU;
    return {x: strideW * lerpArr(xs), y: liftH * lerpArr(ys), pitch: lerpArr(ps)};
  };

  const lCyc = evalWalkFoot(0);
  const rCyc = evalWalkFoot(0.5);
  const lStep = Math.sin(t);
  const rStep = -Math.sin(t);

  const rawLFootX =
    customRig?.lFoot?.[0] ??
    (isKneel
      ? -29
      : isSeated
      ? 25
      : pose === "crouch_inspect"
        ? 4
        : pose === "wash"
          ? 6
          : isDodgeLow
            ? -40
            : isMartialKick
              ? -10
              : pose === "punch"
                ? -24 + Math.max(0, punchThrust) * 8
                : pose === "slap"
                  ? -22 + Math.max(0, slapStrike) * 8
                  : pose === "sword_slash"
                    ? -24 + Math.max(0, slashThrust) * 8
                    : isCombatLunge
                      ? -30
                      : pose === "recoil_hit"
                        ? -36
                        : pose === "step_back"
                          ? -24
                          : isWorkStance
                            ? -24
                            : pose === "panic" || isJump
                              ? -20
                              : isKick
                                ? -16
                                : isClimb
                                  ? 12 + lStep * 10
                                  : isLocomotion
                                    ? lCyc.x
                                    : -15);
  const rawRFootX =
    customRig?.rFoot?.[0] ??
    (isKneel
      ? -19
      : isSeated
      ? 32
      : pose === "crouch_inspect"
        ? 14
        : pose === "wash"
          ? 16
          : isDodgeLow
            ? 28
            : isMartialKick
              ? hipX + 18 + mkThrust * 48
              : pose === "punch"
                ? 22 + Math.max(0, punchThrust) * 24
                : pose === "slap"
                  ? 20 + Math.max(0, slapStrike) * 20
                  : pose === "sword_slash"
                    ? 22 + Math.max(0, slashThrust) * 22
                    : isCombatLunge
                      ? 30
                      : pose === "recoil_hit"
                        ? 14
                        : pose === "step_back"
                          ? 20
                          : isWorkStance
                            ? 26
                            : pose === "panic" || isJump
                              ? 22
                              : isKick
                                ? 14 + kickSwing * 46
                                : isClimb
                                  ? 24 + rStep * 10
                                  : isLocomotion
                                    ? rCyc.x
                                    : 17);
  const rawLFootY =
    customRig?.lFoot?.[1] ??
    (isKneel
      ? -8
      : isSeated
      ? -3
      : pose === "crouch_inspect" || pose === "wash"
        ? -3
        : isAirJump
          ? -jumpLift * 0.85
          : isKick
            ? 0
            : isClimb
              ? -14 + lStep * 14
              : isLocomotion
                ? lCyc.y
                : 0);
  const rawRFootY =
    customRig?.rFoot?.[1] ??
    (isKneel
      ? -8
      : isSeated
      ? 0
      : pose === "wash"
        ? 0
        : isAirJump
          ? -jumpLift
          : isMartialKick
            ? -mkChamber * 36 - mkThrust * 58
            : pose === "recoil_hit"
              ? -5
              : isKick
                ? -Math.max(0, kickSwing + 0.3) * 28
                : isClimb
                  ? -14 + rStep * 14
                  : isLocomotion
                    ? rCyc.y
                    : 0);
  const lFootPitch = isLocomotion ? lCyc.pitch : 0;
  const rFootPitch = isMartialKick ? -26 - mkThrust * 22 : pose === "recoil_hit" ? -16 : isKick ? -kickSwing * 32 : isLocomotion ? rCyc.pitch : 0;

  // Limb roots shifted cleanly with `hipX` so torso, hips & legs move together as ONE physical body!
  const legSegLen = isLocomotion ? 34.2 : 34.8;
  const walkLegRootL: [number, number] = isLocomotion && !frontal ? [hipX - 2, hipY + 4] : [hipX - 8, hipY + 4];
  const walkLegRootR: [number, number] = isLocomotion && !frontal ? [hipX + 2, hipY + 4] : [hipX + 8, hipY + 4];
  const joinedHands = look && !customRig?.joints && (pose === "bow_respect" || isBow) && view === "side";
  const lShift = customRig?.lArmShift ?? (joinedHands ? [21, 0] : [0, 0]);
  // In side-profile chores & combat, the FAR arm (`backArm`) renders BEHIND the torso starting from the forward shoulder (`shX + 8`),
  // while the NEAR arm (`frontArm`) starts on the near sleeve shoulder (`shX - 4`) — completely eliminating X-crossed arms!
  const isSideActionPose =
    view === "side" &&
    (pose === "wash" ||
      pose === "sweep" ||
      pose === "hoe" ||
      pose === "punch" ||
      pose === "slap" ||
      pose === "boxing_punch" ||
      pose === "sword_slash" ||
      pose === "sword_parry" ||
      pose === "martial_kick" ||
      pose === "dodge_low" ||
      pose === "recoil_hit");
  // In side-profile locomotion, chores, combat, sitting, bowing & ALL motion clips (`customRig.joints`),
  // the FAR arm (`backArm`) renders BEHIND the torso from the spine-rotated forward shoulder (`+7`),
  // while the NEAR arm (`frontArm`) renders IN FRONT from the near shoulder (`-4`) — ZERO X-crossed arms!
  const isTrueSideProfile =
    view === "side" &&
    (isLocomotion ||
      isSideActionPose ||
      Boolean(customRig?.joints) ||
      pose === "sit" ||
      pose === "sit_eat" ||
      pose === "sit_type" ||
      pose === "drive" ||
      pose === "ride_bike" ||
      pose === "carry" ||
      pose === "cook_toss" ||
      pose === "read_book" ||
      pose === "write_note" ||
      pose === "step_back" ||
      pose === "crouch_inspect" ||
      pose === "bow_respect" ||
      pose === "kneel_pray" ||
      pose === "despair");
  const [rotShL, rotShR] = shoulderRoots(hipY, shX - hipX, shY);
  const armRootL: [number, number] = frontal
    ? [shX - 24, shY + 10]
    : customRig?.joints
      ? [hipX + rotShL[0], rotShL[1]]
      : isLocomotion
        ? [shX + 4, shY + 10]
        : isTrueSideProfile
          ? [shX + 8, shY + 10]
          : [shX - 14 + lShift[0], shY + 8 + lShift[1]];
  const armRootR: [number, number] = frontal
    ? [shX + 24, shY + 10]
    : customRig?.joints
      ? [hipX + rotShR[0], rotShR[1]]
      : isLocomotion
        ? [shX - 2, shY + 10]
        : isTrueSideProfile
          ? [shX - 4, shY + 10]
          : [shX + 12, shY + 10];
  const legRootL: [number, number] = frontal ? [hipX - 11, hipY + 4] : walkLegRootL;
  const legRootR: [number, number] = frontal ? [hipX + 11, hipY + 4] : walkLegRootR;

  // Universal Rigid-Bone Leg Constraint: NO leg can EVER stretch longer than `2 * legSegLen - 0.6` (~68.8u)!
  const clampFootToHip = (root: P2, fx: number, fy: number): P2 => {
    if (customRig?.joints) return [fx, fy];
    const maxL = legSegLen * 2 - 0.6;
    const dx = fx - root[0];
    const dy = fy - root[1];
    const d = Math.hypot(dx, dy);
    return d > maxL && d > 0.001 ? [root[0] + (dx / d) * maxL, root[1] + (dy / d) * maxL] : [fx, fy];
  };
  const [lFootX, lFootY] = clampFootToHip(legRootL, rawLFootX, rawLFootY);
  const [rFootX, rFootY] = clampFootToHip(legRootR, rawRFootX, rawRFootY);
  const lIK = solveLegIK(legRootL, [lFootX, lFootY], legSegLen, legSegLen);
  const rIK = solveLegIK(legRootR, [rFootX, rFootY], legSegLen, legSegLen);
  const useLegIK =
    isLocomotion ||
    isCombatLunge ||
    isWorkStance ||
    pose === "wash" ||
    isMartialKick ||
    isDodgeLow ||
    pose === "recoil_hit" ||
    pose === "step_back" ||
    pose === "panic" ||
    isKick;
  // a quadratic limb passes through its midpoint at (start + 2·control + end) / 4 → control = 2·joint − (start + end) / 2
  const ctrl = (j: [number, number], a: [number, number], b: [number, number]): [number, number] => [2 * j[0] - (a[0] + b[0]) / 2, 2 * j[1] - (a[1] + b[1]) / 2];
  const lKneeRig = customRig?.lKnee;
  const rKneeRig = customRig?.rKnee;
  const lKneeX = lKneeRig
    ? lKneeRig[0]
    : isKneel
      ? 6
      : isSeated
        ? 24
        : pose === "crouch_inspect"
          ? 28
          : useLegIK
            ? lIK[0]
            : isClimb
              ? 18
              : hipX - 8;
  const rKneeX = rKneeRig
    ? rKneeRig[0]
    : isKneel
      ? 16
      : isSeated
        ? 31
        : pose === "crouch_inspect"
          ? 36
          : useLegIK
            ? rIK[0]
            : isClimb
              ? 28
              : hipX + 12;
  const lKneeY = lKneeRig
    ? lKneeRig[1]
    : isKneel
      ? -9
      : isSeated
        ? -44
        : pose === "crouch_inspect"
          ? -37
          : useLegIK
            ? lIK[1]
            : isClimb
              ? hipY + 18 + lStep * 10
              : (hipY + lFootY) * 0.52;
  const rKneeY = rKneeRig
    ? rKneeRig[1]
    : isKneel
      ? -9
      : isSeated
        ? -42
        : pose === "crouch_inspect"
          ? -35
          : useLegIK
            ? rIK[1]
            : isClimb
              ? hipY + 18 + rStep * 10
              : (hipY + rFootY) * 0.52;

  // Arms & Hand Gestures (smooth, grounded slow motion — zero jitter)
  const armSway = Math.sin(f * 0.045 + seed) * (talking ? 2.2 : 1.1);
  const wristLag = Math.sin(f * 0.045 + seed - 0.5) * (talking ? 2.8 : 1.4);
  let lElbow: [number, number] = [shX - 10 + armSway * 0.4, shY + 28 + Math.cos(f * 0.04 + seed) * 0.9];
  let lHand: [number, number] = [shX + 14 + wristLag * 0.6, shY + 46 + Math.sin(f * 0.048 + seed) * 1.6];
  let rElbow: [number, number] = [shX + 24 - armSway * 0.4, shY + 28 - Math.cos(f * 0.04 + seed) * 0.9];
  let rHand: [number, number] = [shX + 36 - wristLag * 0.6, shY + 46 - Math.sin(f * 0.048 + seed) * 1.6];
  let lGesture: "open" | "point" | "chin" | "chest" | "grip" = "open";
  let rGesture: "open" | "point" | "chin" | "chest" | "grip" = "open";
  let lHandAngle = 18;
  let rHandAngle = 10;

  // Eating cycle (0 = resting near table, 1 = lifting food/drink right up to mouth)
  const eatCycle = pose === "sit_eat" ? bitePulse(f + seed * 23) : 0;

  if (pose === "ride_bike") {
    // Riding a Vietnamese electric bike (xe đạp điện) or bicycle: seated upright/slightly forward, BOTH hands firmly gripping handlebars!
    const roadVib = Math.sin(f * 0.24 + seed) * 1.2;
    lElbow = [shX + 18, shY + 18 + roadVib];
    lHand = [shX + 44, shY + 12 + roadVib];
    lGesture = "grip";
    lHandAngle = -14;
    rElbow = [shX + 24, shY + 22 - roadVib];
    rHand = [shX + 48, shY + 16 - roadVib];
    rGesture = "grip";
    rHandAngle = -16;
  } else if (pose === "drive") {
    const steer = Math.sin(f * 0.22) * 7;
    lElbow = [shX + 12, shY + 26];
    lHand = [shX + 38, shY + 24 - steer];
    lGesture = "grip";
    lHandAngle = -15;
    rElbow = [shX + 20, shY + 22];
    rHand = [shX + 48, shY + 18 + steer];
    rGesture = "grip";
    rHandAngle = -20;
  } else if (pose === "sit") {
    // Seated naturally (NO stiff chin-resting, ZERO torso arm-crossing!):
    // Far arm (`lArm`, behind torso from `shX+8`) rests on far knee; near arm (`rArm`, in front from `shX-4`) rests on near knee or gestures cleanly!
    const gentleMove = Math.sin(f * 0.055 + seed) * 2.4;
    lElbow = [shX + 18, shY + 38];
    lHand = [shX + 34, shY + 46 + gentleMove * 0.25];
    lGesture = "open";
    lHandAngle = 14;
    if (mood === "shock") {
      rElbow = [shX + 14, shY + 32];
      rHand = [shX + 40, shY + 14 + gentleMove * 0.25];
      rGesture = "open";
      rHandAngle = -20;
    } else if (mood === "sad") {
      lElbow = [shX + 16, shY + 38];
      lHand = [shX + 32, shY + 48 + gentleMove * 0.15];
      rElbow = [shX + 6, shY + 38];
      rHand = [shX + 24, shY + 48 + gentleMove * 0.15];
      rGesture = "open";
      rHandAngle = 18;
    } else {
      // Calm resting hands on lap/knees (including while talking — NO repetitive forearm pumping!)
      rElbow = [shX + 8, shY + 38];
      rHand = [shX + 26 + gentleMove * 0.2, shY + 46 - gentleMove * 0.1];
      rGesture = prop !== "none" ? "grip" : "open";
      rHandAngle = 12;
    }
  } else if (pose === "sit_eat") {
    // Seated eating actual food: far arm behind torso holds bowl, near arm in front lifts chopsticks
    lElbow = [shX + 20, shY + 36];
    lHand = [shX + 38, shY + 38];
    lGesture = "open";
    lHandAngle = 10;
    rElbow = [shX + 12, shY + 36 - eatCycle * 12];
    {
      const rest: [number, number] = [lHand[0] - 13, lHand[1] - 29 + biteDip(f + seed * 23) * 6];
      rHand = [rest[0] + (headX + 38 - rest[0]) * eatCycle, rest[1] + (headY + 54 - rest[1]) * eatCycle];
    }
    rGesture = "grip";
    rHandAngle = -20 - eatCycle * 25;
  } else if (pose === "sit_type") {
    // Rapidly typing with both hands on laptop keyboard
    const typeDelta = Math.sin(f * 0.65) * 6;
    lElbow = [shX + 8, shY + 28];
    lHand = [shX + 36, shY + 32 + typeDelta];
    lGesture = "open";
    lHandAngle = -10;
    rElbow = [shX + 18, shY + 28];
    rHand = [shX + 52, shY + 32 - typeDelta];
    rGesture = "open";
    rHandAngle = -10;
  } else if (pose === "climb") {
    // Alternating hands reaching high up to grip tree trunk / branches
    const reach = Math.sin(t) * 20;
    lElbow = [shX + 8, shY - 6 + reach * 0.4];
    lHand = [shX + 28, shY - 28 + reach];
    lGesture = "grip";
    lHandAngle = -65;
    rElbow = [shX + 20, shY - 6 - reach * 0.4];
    rHand = [shX + 42, shY - 28 - reach];
    rGesture = "grip";
    rHandAngle = -55;
  } else if (pose === "reach_up") {
    // Deliberate, solemn upward reach toward an overhead branch (no erratic hand waving!)
    const subtleBreath = Math.sin(f * 0.06 + seed) * 1.4;
    lElbow = [shX + 6, shY - 22 + subtleBreath * 0.5];
    lHand = [shX + 16, shY - 58 + subtleBreath];
    lGesture = "grip";
    lHandAngle = -80;
    rElbow = [shX + 18, shY - 24 + subtleBreath * 0.5];
    rHand = [shX + 30, shY - 62 + subtleBreath];
    rGesture = "grip";
    rHandAngle = -72;
  } else if (pose === "analyze") {
    // Scanning smoothly with a magnifying glass or pointer stick; back hand relaxed naturally at side (NO chin-resting!)
    const scanY = Math.sin(f * 0.14) * 14;
    lElbow = [shX - 24, shY + 28];
    lHand = [shX - 20, hipY - 6];
    lGesture = "open";
    lHandAngle = 70;
    rElbow = [shX + 32, shY + 12 + scanY * 0.4];
    rHand = [shX + 64, shY - 8 + scanY];
    rGesture = "grip";
    rHandAngle = -15;
  } else if (pose === "carry") {
    // Straining while carrying heavy crate with both hands (far arm behind torso, near arm in front — parallel & uncrossed!)
    const strain = Math.sin(f * 0.25) * 3;
    lElbow = [shX + 24, shY + 34];
    lHand = [shX + 54, shY + 20 + strain];
    lGesture = "grip";
    lHandAngle = -20;
    rElbow = [shX + 12, shY + 36];
    rHand = [shX + 44, shY + 26 + strain];
    rGesture = "grip";
    rHandAngle = -25;
  } else if (pose === "read_book") {
    // Holding an open 2-page reference book/document at chest/waist level (NEVER covering the face/chin!)
    const readBob = Math.sin(f * 0.14) * 2;
    lElbow = [shX + 10, shY + 34];
    lHand = [shX + 44, shY + 34 + readBob];
    lGesture = "grip";
    lHandAngle = -10;
    rElbow = [shX + 28, shY + 34];
    rHand = [shX + 68, shY + 34 + readBob];
    rGesture = "grip";
    rHandAngle = -18;
  } else if (pose === "write_note") {
    // Left hand holds clipboard/notepad at chest/waist level, Right hand writes onto the paper (NEVER covering face!)
    const scribbleX = Math.sin(f * 0.65) * 4;
    const scribbleY = Math.cos(f * 0.45) * 3;
    lElbow = [shX + 24, shY + 34];
    lHand = [shX + 62, shY + 34];
    lGesture = "grip";
    lHandAngle = -8;
    rElbow = [shX + 16, shY + 28];
    rHand = [shX + 42 + scribbleX, shY + 22 + scribbleY];
    rGesture = "grip";
    rHandAngle = 12;
  } else if (pose === "check_phone") {
    // Holding smartphone at chest level out in front (NEVER covering face!)
    const scrollBob = Math.sin(f * 0.22) * 2.5;
    lElbow = [shX - 20, shY + 28];
    lHand = [shX - 10, shY + 46];
    lGesture = "open";
    lHandAngle = 60;
    rElbow = [shX + 28, shY + 28];
    rHand = [shX + 56, shY + 24 + scrollBob];
    rGesture = "grip";
    rHandAngle = -15;
  } else if (pose === "think") {
    // Natural composed reflective posture (NO robotic chin-poking!): back hand relaxed at side, front arm bent naturally near waist/chest
    const drift = Math.sin(f * 0.05 + seed) * 2.0;
    rElbow = [shX + 24, shY + 30];
    rHand = [shX + 30 + drift * 0.4, shY + 40 - drift * 0.2];
    rGesture = "open";
    rHandAngle = 15;
    lElbow = [shX - 24, shY + 28];
    lHand = [shX - 20, hipY - 4];
    lGesture = "open";
    lHandAngle = 80;
  } else if (pose === "present_check") {
    // Proud presentation pose (left hand on chest, right hand holding up checklist/prop like Image 3)
    lElbow = [shX - 28, shY + 28];
    lHand = [shX - 2, shY + 26];
    lGesture = "chest";
    lHandAngle = -10;
    rElbow = [shX + 34, shY + 18];
    rHand = [shX + 68, shY - 6 + Math.sin(f * 0.1) * 3];
    rGesture = "grip";
    rHandAngle = -15;
  } else if (pose === "wave") {
    const w = Math.sin(f * 0.26) * 12;
    rElbow = [shX + 30, shY - 2];
    rHand = [shX + 54 + w, shY - 36];
    rHandAngle = -40 + w;
    lElbow = [shX - 10, shY + 26];
    lHand = [shX + 16, shY + 42];
    lHandAngle = 15;
  } else if (pose === "point" || pose === "point-right") {
    // Clean, steady straight-out point ("chỉ thẳng") using exact 2-bone FK — held still with tiny living breath, ZERO flapping up/down!
    const ptBreath = Math.sin(f * 0.05 + seed);
    const lA = armFK(armRootL, -16 + ptBreath * 0.8, 16);
    const rA = armFK(armRootR, 82 + ptBreath * 0.8, 6);
    lElbow = lA.el;
    lHand = lA.ha;
    lGesture = "open";
    lHandAngle = 72;
    rElbow = rA.el;
    rHand = rA.ha;
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "point";
    rHandAngle = -4;
  } else if (pose === "reach") {
    // Steady reaching / presenting gesture using exact 2-bone FK (held calm, ZERO flapping!)
    const rcBreath = Math.sin(f * 0.05 + seed);
    const lA = armFK(armRootL, -16 + rcBreath * 0.8, 16);
    const rA = armFK(armRootR, 62 + rcBreath * 0.8, 18);
    lElbow = lA.el;
    lHand = lA.ha;
    lGesture = "open";
    lHandAngle = 72;
    rElbow = rA.el;
    rHand = rA.ha;
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = -8;
  } else if (pose === "slump") {
    // Exhausted / broke / defeated slouching pose: one hand on forehead/chest, other arm hanging heavy
    lElbow = [shX - 18, shY + 28];
    lHand = [-12, hipY - 4];
    lGesture = "open";
    lHandAngle = 75;
    rElbow = [shX + 18, shY + 32];
    rHand = [shX + 32, shY + 54];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = 65;
  } else if (pose === "crouch_inspect") {
    // True Vietnamese deep squat (ngồi xổm, Image 4 Row 1 Col 1-3): hips low, knees high in front, hands resting cleanly on/near knees!
    const scan = talking ? Math.sin(f * 0.1) * 5 : 0;
    lElbow = [shX - 2, shY + 32];
    lHand = [shX + 12, -33];
    lGesture = "open";
    lHandAngle = 25;
    rElbow = [shX + 18, shY + 32];
    rHand = prop !== "none" || Boolean(customPropSvg) ? [shX + 46 + scan * 0.5, shY + 24 + scan] : [shX + 26 + scan * 0.4, -30];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = 15;
  } else if (pose === "step_back") {
    // Startled defensive recoil: both palms thrown up defensively in parallel (far arm behind torso, near arm in front)
    lElbow = [shX + 22, shY + 30];
    lHand = [shX + 50, shY + 2];
    lGesture = "open";
    lHandAngle = -20;
    rElbow = [shX + 10, shY + 32];
    rHand = [shX + 40, shY + 8];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = -24;
  } else if (pose === "panic") {
    // PANIC! (Image 5 Row 1 Col 2 & Image 2 R-02/R-09): both elbows flared wide, hands clutching sides of the head in terror!
    const shiv = Math.sin(f * 0.7 + seed) * 2.0;
    lElbow = [shX - 42, shY - 6 + shiv];
    lHand = [headX - 32, headY - 4 + shiv * 0.5];
    lGesture = "open";
    rElbow = [shX + 42, shY - 6 - shiv];
    rHand = [headX + 32, headY - 4 - shiv * 0.5];
    rGesture = "open";
  } else if (pose === "despair") {
    // Nooo! / Ugh! (Image 5 Row 2 Col 4 & Row 4 Col 5): dropped to knees, bowed head buried in both palms!
    const sob = Math.sin(f * 0.25 + seed) * 1.5;
    lElbow = [shX + 6, shY + 24 + sob];
    lHand = [headX + 6, headY + 14 + sob];
    lGesture = "open";
    rElbow = [shX + 24, shY + 24 + sob];
    rHand = [headX + 20, headY + 14 + sob];
    rGesture = "open";
  } else if (pose === "explain") {
    // Calm, natural standing conversation: arms stay relaxed & STILL beside the body (user rule: talking does NOT pump forearm up/down — either steady `point` or calm still arms!)
    const calmBreath = Math.sin(f * 0.05 + seed);
    const lA = armFK(armRootL, -16 + calmBreath * 0.8, 16);
    const rA = armFK(armRootR, 12 - calmBreath * 0.8, -8);
    lElbow = lA.el;
    lHand = lA.ha;
    lGesture = "open";
    lHandAngle = 76;
    rElbow = rA.el;
    rHand = rA.ha;
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = 74;
  } else if (pose === "tired") {
    // Exhausted / catching breath (Image 5 Row 1 Col 6): leaning forward with both hands resting tiredly on thighs/knees!
    const pant = Math.sin(f * 0.08 + seed) * 1.4;
    lElbow = [shX - 14, shY + 34 + pant];
    lHand = [shX - 4, hipY + 16];
    lGesture = "open";
    lHandAngle = 60;
    rElbow = [shX + 16, shY + 34 + pant];
    rHand = [shX + 14, hipY + 16];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = 55;
  } else if (pose === "shrug") {
    // Balanced I DUNNO? open-palm shrug (Image 5 Row 1 Col 3): symmetric flared elbows, palms turned up!
    const lift = Math.sin(f * 0.1 + seed) * 2.5;
    lElbow = [shX - 28, shY + 28];
    lHand = [shX - 44, shY + 10 - lift];
    lGesture = "open";
    lHandAngle = -140;
    rElbow = [shX + 30, shY + 28];
    rHand = [shX + 48, shY + 10 - lift];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = -25;
  } else if (isJump) {
    // YAY! / CHEER! (Image 5 Row 1 Col 4 & Row 6 Col 5): wide symmetric celebratory raised V-arms!
    const w = Math.sin(f * 0.25) * 4.5;
    lElbow = [shX - 26, shY + 6];
    lHand = [shX - 42 - w, shY - 26];
    lHandAngle = -135;
    rElbow = [shX + 30, shY + 4];
    rHand = [shX + 48 + w, shY - 28];
    rHandAngle = -45;
  } else if (isDance) {
    const d = Math.sin(t) * 16;
    lElbow = [shX - 8, shY + 18];
    lHand = [shX + 22, shY + 4 + d];
    rElbow = [shX + 28, shY + 16];
    rHand = [shX + 52, shY - 2 - d];
  } else if (pose === "martial_kick") {
    // Capoeira B#3 high snap kick: far arm holds strong forward guard (behind torso), near arm sweeps STRAIGHT BACK as counterbalance!
    lElbow = [shX + 18, shY + 24];
    lHand = [shX + 34, shY + 14];
    rElbow = [shX - 18 - mkThrust * 12, shY + 24 - mkThrust * 6];
    rHand = [shX - 24 - mkThrust * 24, shY + 34 - mkThrust * 12];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "dodge_low") {
    // Low combat dodge / ducking under a strike (Manga Pose 27/120 top-right): far hand braced low forward, near arm extended cleanly back!
    lElbow = [shX + 18, shY + 28];
    lHand = [shX + 34, shY + 38];
    rElbow = [shX - 26, shY + 20];
    rHand = [shX - 48, shY + 24];
    lGesture = "open";
    rGesture = "open";
  } else if (pose === "kick_ball") {
    // Athletic counter-balance arm swing while kicking a soccer ball
    lElbow = [shX - 18 - kickSwing * 10, shY + 14];
    lHand = [shX - 34 - kickSwing * 18, shY + 4 - kickSwing * 8];
    lHandAngle = -35;
    rElbow = [shX + 26 + kickSwing * 8, shY + 16];
    rHand = [shX + 52 + kickSwing * 14, shY + 6 + kickSwing * 6];
    rHandAngle = -15;
  } else if (pose === "cook_toss") {
    // Tossing a frying pan with right hand, seasoning with left hand
    const toss = Math.sin(f * 0.28) * 10;
    lElbow = [shX + 10, shY + 14];
    lHand = [shX + 38, shY - 4 - toss * 0.5];
    lGesture = "point";
    rElbow = [shX + 24, shY + 26];
    rHand = [shX + 54, shY + 18 - Math.abs(toss)];
    rGesture = "grip";
    rHandAngle = -12 - toss * 0.8;
  } else if (pose === "lift_weight") {
    // Overhead / bicep curl lifting heavy dumbbell
    const curl = (Math.sin(f * 0.2) + 1) * 0.5;
    lElbow = [shX - 10, shY + 24];
    lHand = [shX + 12, shY + 34];
    rElbow = [shX + 28, shY + 24 - curl * 12];
    rHand = [shX + 48, shY + 28 - curl * 48];
    rGesture = "grip";
    rHandAngle = -20 - curl * 45;
  } else if (pose === "boxing_punch") {
    // Rhythmic alternating boxing jabs — uncrossed side-view arms, 90° rib chamber → straight horizontal jab!
    const fwdL = Math.max(0, -boxWave);
    const fwdR = Math.max(0, boxWave);
    lElbow = [shX + 12 + fwdL * 16, shY + 30 - fwdL * 14];
    lHand = [shX + 24 + fwdL * 34, shY + 20 - fwdL * 10];
    lGesture = "grip";
    rElbow = [shX - 10 + fwdR * 24, shY + 32 - fwdR * 18];
    rHand = [shX + 14 + fwdR * 40, shY + 26 - fwdR * 16];
    rGesture = "grip";
  } else if (pose === "slap") {
    // Realistic open-palm slap: far arm relaxed down-back behind torso; near arm tucks cleanly at waist (`90°` natural elbow) & whips straight forward!
    lElbow = [shX - 4, shY + 32];
    lHand = [shX - 10, shY + 48];
    lGesture = "open";
    rElbow = [shX - 10 + slapStrike * 20, shY + 32 - Math.max(0, slapStrike) * 18];
    rHand = [shX + 32 + slapStrike * 24, shY + 22 - slapStrike * 12];
    rGesture = "open";
    rHandAngle = slapStrike > 0.3 ? -8 : 14;
  } else if (pose === "punch") {
    // Authentic horizontal martial/boxing piston punch (Рис. 75 #1-#13 & Dynamic "punch"):
    // Far guard arm stays cleanly out front (behind torso); near punching arm tucks cleanly at ribs (`90°` natural elbow, NO backward wing!) & snaps straight horizontal!
    const ext = Math.max(0, punchThrust);
    lElbow = [shX + 20, shY + 28];
    lHand = [shX + 36 - ext * 10, shY + 20];
    lGesture = "grip";
    rElbow = [shX - 8 + punchThrust * 20, shY + 32 - ext * 18];
    rHand = [shX + 34 + punchThrust * 22, shY + 22 - punchThrust * 12];
    rGesture = "grip";
    rHandAngle = 0;
  } else if (pose === "recoil_hit") {
    // Authentic hit-recoil stagger (`Рис. 75` #6 & #10): head snaps back, far arm lifts in front of chest reflexively (elbow DOWN at ribs, clear of face!),
    // near arm flings naturally back-down with true anatomical elbow (`baseAng + A`, ZERO inverted bend!)
    const jolt = Math.sin(f * 0.35) * 3;
    lElbow = [shX + 24, shY + 32];
    lHand = [shX + 34, shY + 10 + jolt];
    lGesture = "open";
    rElbow = [shX - 28, shY + 22];
    rHand = [shX - 26, shY + 48 + jolt * 0.6];
    rGesture = "open";
    rHandAngle = 60;
  } else if (pose === "sword_slash") {
    // Authentic fencer/swordsman lunge: far balance arm down-back behind torso; near sword arm tucks cleanly at ribs (`90°` elbow) & punches STRAIGHT forward like `punch`!
    const ext = Math.max(0, slashThrust);
    lElbow = [shX - 6, shY + 30];
    lHand = [shX - 18 - ext * 8, shY + 42];
    lGesture = "open";
    rElbow = [shX - 8 + slashThrust * 20, shY + 32 - ext * 18];
    rHand = [shX + 34 + slashThrust * 22, shY + 22 - slashThrust * 12];
    rGesture = "grip";
    rHandAngle = 58 + slashThrust * 30;
  } else if (pose === "sword_parry") {
    // Firm extended martial sword guard (far arm cleanly down-back behind torso, near sword arm extended firmly forward — ZERO limp curl!)
    const guardVib = Math.sin(f * 0.55) * 2.5;
    lElbow = [shX - 4, shY + 32];
    lHand = [shX - 14, shY + 46];
    lGesture = "open";
    rElbow = [shX + 16, shY + 26];
    rHand = [shX + 42, shY + 18 - guardVib];
    rGesture = "grip";
    rHandAngle = 16;
  } else if (pose === "bow_respect") {
    // Vái: parallel clasped palms at chest height holding 3 incense sticks clear of the face (far arm behind torso, zero crossing!)
    const nod = Math.sin(f * 0.035 + seed) * 1.4;
    rElbow = [shX + 14, shY + 36];
    rHand = [shX + 42, shY + 18 + nod];
    lElbow = [shX + 22, shY + 34];
    lHand = [shX + 47, shY + 15 + nod];
    lGesture = "chest";
    rGesture = "chest";
  } else if (isBow) {
    // Kneeling prayer: parallel clasped palms at chest height holding incense cleanly clear of face
    const nod = Math.sin(f * 0.035 + seed) * 1.2;
    rElbow = [shX + 14, shY + 34];
    rHand = [shX + 42, shY + 16 + nod];
    lElbow = [shX + 22, shY + 32];
    lHand = [shX + 47, shY + 13 + nod];
    lGesture = "chest";
    rGesture = "chest";
  } else if (pose === "phone_call") {
    // Phone against the ear (right hand), left arm relaxed — not a phone held out in front of the body
    rElbow = [shX + 34, shY + 22];
    rHand = [headX + 30, headY + 6];
    rGesture = "grip";
    rHandAngle = 70;
    lElbow = [shX - 14, shY + 30];
    lHand = [shX - 6, shY + 56];
    lGesture = "open";
    lHandAngle = 20;
  } else if (pose === "sweep") {
    // Uncrossed parallel sweeping (Gesturefest Working #8):
    // NEAR arm (`rHand`, in front of torso) holds UPPER broom grip; FAR arm (`lHand`, behind torso) holds LOWER broom grip — ZERO X-crossing!
    rElbow = [shX - 4, shY + 36];
    rHand = [shX + 24 + sweepWave * 10, shY + 34];
    lElbow = [shX + 10, shY + 38];
    lHand = [shX + 36 + sweepWave * 12, shY + 52];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "wash") {
    // Uncrossed parallel crouched Vietnamese laundry wash:
    // NEAR arm (`rHand`, in front of torso) reaches cleanly down-forward to closer side of basin;
    // FAR arm (`lHand`, behind torso) runs 100% PARALLEL +12u further into the basin — ZERO crossing, ZERO curled wrists!
    rElbow = [shX + 4, shY + 34];
    rHand = [52 + washRub * 10, -25];
    lElbow = [shX + 16, shY + 34];
    lHand = [64 + washRub * 10, -26];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "hoe") {
    // Authentic Vietnamese farming hoe (cuốc đất) using exact 2-bone FK:
    // - Tay gần (`rArm`): CO NGẮN (khuỷu gập ~105-120°) sát ngực/hông làm điểm tựa giữ đuôi cán
    // - Tay xa (`lArm`): DUỖI THẲNG DÀI (khuỷu gần thẳng ~8°, vươn hết 64u) nắm xa trên cán quét từ trên cao bổ phập xuống đất!
    const strikeFrac = hoeStrike; // 0 = raised overhead, 1 = blade biting soil
    const lA = armFK(armRootL, 128 - strikeFrac * 94, 8);
    const rA = armFK(armRootR, -28 + strikeFrac * 8, 122 - strikeFrac * 10);
    lElbow = lA.el;
    lHand = lA.ha;
    rElbow = rA.el;
    rHand = rA.ha;
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "carry_pole") {
    lElbow = [shX - 24, shY + 26];
    lHand = [shX - 30, shY + 6];
    rElbow = [shX + 26, shY + 26];
    rHand = [shX + 34, shY + 6];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "laugh_belly") {
    // True belly-laugh ("ôm bụng cười"): both elbows bent naturally at sides, both hands cradling stomach & chuckling (ZERO awkward outstretched arms!)
    const chuckle = Math.sin(f * 0.36 + seed);
    const lA = armFK(armRootL, -26 - chuckle * 2.5, 84 + chuckle * 5);
    const rA = armFK(armRootR, 38 + chuckle * 2.5, -84 - chuckle * 5);
    lElbow = lA.el;
    lHand = lA.ha;
    lGesture = "chest";
    lHandAngle = 20;
    rElbow = rA.el;
    rHand = rA.ha;
    rGesture = "chest";
    rHandAngle = 160;
  } else if (pose === "walk" || pose === "run" || pose === "dribble_ball") {
    if (isRunPose) {
      // Authentic 90° contralateral pumping athletic run arms (Ref Image 1 Basic Run Cycle):
      // Forward arm drives UP-FORWARD at chest height; back arm pumps CLEARLY BEHIND the waist — zero chest clumping!
      const swing = Math.cos(walkRad);
      const runArm = (s: number): {el: [number, number]; ha: [number, number]} => {
        const elX = shX + s * 24 - 2;
        const elY = shY + 26 - Math.abs(s) * 4;
        const haX = elX + 10 + (s + 1) * 10; // s=-1 (back): behind waist; s=+1 (front): driving forward!
        const haY = elY + 14 - (s + 1) * 14; // s=-1 (back): bent down at hip; s=+1 (front): pumping up near chest!
        return {el: [elX, elY], ha: [haX, haY]};
      };
      const rA = runArm(swing);
      const lA = runArm(-swing);
      rElbow = rA.el;
      rHand = rA.ha;
      lElbow = lA.el;
      lHand = lA.ha;
    } else if (isSadWalk) {
      // Tutorial Sad/Tired walk (02:57-03:05): leaning slightly forward with arms hanging softly downward
      const drag = Math.cos(walkRad - 0.25) * 4;
      lElbow = [shX - 8 - drag * 0.4, shY + 35];
      lHand = [shX - 4 - drag, hipY + 5];
      rElbow = [shX + 10 + drag * 0.4, shY + 35];
      rHand = [shX + 15 + drag, hipY + 4];
    } else {
      // Tutorial Stick-Figure Walk Cycle arms (00:35, 01:18, 02:15):
      // Symmetric around torso centerline `shX` so BOTH Contact poses mirror identically (never clumping hands together!).
      // Hanging STRAIGHT & relaxed DOWN along the sides with a gentle natural low pendulum opposite the legs.
      // Note: lCyc starts FORWARD at walkPhase=0, so Right arm (rHand) swings FORWARD (+armSwing) & Left arm (lHand) BACK (-armSwing).
      const armSwing = Math.cos(walkRad - 0.22);
      const armAmp = 21;
      const arcLift = Math.abs(armSwing) * 3.2;
      lElbow = [shX - 3 - armSwing * armAmp * 0.52, shY + 34];
      lHand = [shX - 2 - armSwing * armAmp, hipY + 2 - arcLift];
      rElbow = [shX + 3 + armSwing * armAmp * 0.52, shY + 34];
      rHand = [shX + 2 + armSwing * armAmp, hipY + 2 - arcLift];
    }
  }

  // Universal Held-Prop Hand Stabilizer:
  // Whenever a character is holding a prop, keep their right hand (`rHand`) steady in front of the body
  // so the held item NEVER teleports between hands, morphs into a different item, or jumps when poses/sentences change!
  const hasCustomPropSvg = Boolean(customPropSvg && customPropSvg.trim().length > 0);
  const activeProp: StickProp =
    hasCustomPropSvg || pose === "sit_type" || pose === "climb" || pose === "lie_ground" || pose === "hanging"
      ? "none"
      : prop !== "none"
        ? prop
        : pose === "write_note"
          ? "notebook"
          : pose === "read_book"
            ? "book"
            : pose === "check_phone" || pose === "phone_call"
              ? "phone"
              : "none";
  const isHoldingAnyProp = hasCustomPropSvg || activeProp !== "none";
  const isSpecialPropPose =
    pose === "sweep" ||
    pose === "wash" ||
    pose === "hoe" ||
    pose === "carry_pole" ||
    pose === "phone_call" ||
    pose === "drive" ||
    pose === "sit_eat" ||
    pose === "carry" ||
    pose === "cook_toss" ||
    pose === "lift_weight" ||
    pose === "boxing_punch" ||
    pose === "sword_slash" ||
    pose === "sword_parry";

  if (isHoldingAnyProp && !isSpecialPropPose) {
    rElbow = [shX + 26, shY + 24];
    rHand = [shX + 54, shY + 18];
    rGesture = "grip";
    rHandAngle = -10;
    if (pose === "think" || pose === "analyze") {
      lElbow = [shX - 24, shY + 28];
      lHand = [shX - 20, hipY - 6];
      lGesture = "open";
      lHandAngle = 70;
    } else if (pose === "write_note" || pose === "read_book") {
      lElbow = [shX - 24, shY + 26];
      lHand = [-16, hipY - 8];
      lGesture = "chest";
      lHandAngle = 45;
    }
  }

  // A back hand tucked behind the torso reads as a missing arm — always move it out where it can be seen:
  // narrator (backHandOnHip) → hand on hip; everyone else → arm hanging relaxed beside the body.
  // Brief natural startle (~0.85s = 26 frames) when shocked, then smoothly relaxes back to normal standing/worried posture (NEVER frozen hands-on-cheeks!)
  const isBriefStartle =
    mood === "shock" &&
    pose !== "hanging" &&
    (lineLocalFrame === undefined || lineLocalFrame < 26);

  // Natural relaxed standing posture in story mode (replaces stiff symmetric A-pose mannequin, with gentle living breath sway!)
  if (look && pose === "hoe" && activeProp === "axe") {
    // Tree-chopping two-hand axe swing directed cleanly forward toward the tree trunk (never blocking face!)
    const swing = (1 - Math.cos(f * 0.22)) * 0.5; // 0 = raised windup, 1 = chopping forward into trunk
    rElbow = [shX + 12 + swing * 12, shY + 26 + swing * 4];
    rHand = [shX + 34 + swing * 16, shY + 14 + swing * 12];
    rGesture = "grip";
    lElbow = [shX + 18 + swing * 10, shY + 22 + swing * 6];
    lHand = [shX + 44 + swing * 14, shY + 12 + swing * 14];
    lGesture = "grip";
  } else if (look && pose === "stand" && activeProp === "chainsaw") {
    // Both hands naturally gripping the chainsaw's top wrap handle & rear trigger handle in front of waist
    const vib = Math.sin(f * 1.2) * 0.9;
    lElbow = [shX + 16, shY + 26 + vib];
    lHand = [shX + 44, shY + 22 + vib];
    lGesture = "grip";
    rElbow = [shX + 6, shY + 30 - vib];
    rHand = [shX + 24, shY + 32 - vib];
    rGesture = "grip";
  } else if (look && pose === "stand" && activeProp === "axe") {
    // Holding ONE broad iron axe firmly in both hands (e.g. pulling/gripping stuck axe — zero duplicate tool!)
    const tug = mood === "angry" ? Math.sin(f * 0.28) * 5 : Math.sin(f * 0.08) * 1.5;
    lElbow = [shX + 14 + tug * 0.5, shY + 26];
    lHand = [shX + 36 + tug, shY + 20];
    lGesture = "grip";
    rElbow = [shX + 8 + tug * 0.5, shY + 30];
    rHand = [shX + 26 + tug, shY + 28];
    rGesture = "grip";
  } else if (look && pose === "stand" && prop === "none" && !customPropSvg) {
    if (isBriefStartle && !talking && !eerie) {
      // Brief ~0.85s surprised startle: hands rise slightly to chest then smoothly lower back to relaxed sides!
      const k = lineLocalFrame !== undefined ? Math.sin(Math.min(1, lineLocalFrame / 26) * Math.PI) : 1;
      lElbow = [shX - 20 - 3 * k, shY + 30 - 8 * k];
      lHand = [shX - 19 + 8 * k, hipY - 2 - 26 * k];
      rElbow = [shX + 23 + 3 * k, shY + 29 - 8 * k];
      rHand = [shX + 28 + 4 * k, hipY - 10 - 26 * k];
    } else if (mood === "shock" && talking) {
      // Subtle tense gesture when speaking urgently
      lElbow = [shX - 21, shY + 29];
      lHand = [shX - 20, hipY - 4];
      rElbow = [shX + 24, shY + 26];
      rHand = [shX + 34, shY + 20];
    } else if (mood === "sad" || mood === "tired" || mood === "sleepy") {
      // Somber, natural relaxed droop: hands resting gently down & slightly inward
      lElbow = [shX - 20, shY + 32];
      lHand = [shX - 17, hipY + 2];
      rElbow = [shX + 21, shY + 32];
      rHand = [shX + 20, hipY + 2];
    } else if (mood === "cry") {
      // Distressed sobbing posture (Ref Sheet 1 Row 8 Col 4): hands tucked anxiously up near chest
      lElbow = [shX - 18, shY + 30];
      lHand = [shX - 6, shY + 24];
      rElbow = [shX + 22, shY + 30];
      rHand = [shX + 14, shY + 24];
    } else if (mood === "angry") {
      // Angry stance (Image 5 Row 2 Col 1 & Sheet 1 Row 7 Col 2): true CROSSED ARMS (khoanh tay) when silent, fierce jabbing gesture when talking!
      if (talking) {
        lElbow = [shX - 28, shY + 28];
        lHand = [shX - 16, hipY - 12];
        rElbow = [shX + 28, shY + 20];
        rHand = [shX + 52, shY + 10];
      } else {
        lElbow = [shX - 26, shY + 28];
        lHand = [shX + 14, shY + 28];
        rElbow = [shX + 28, shY + 28];
        rHand = [shX - 10, shY + 30];
      }
    } else {
      // Natural asymmetric standing posture: back arm hanging comfortably by side, front elbow softly curved near front waist
      lElbow = [shX - 20, shY + 30];
      lHand = [shX - 19, hipY - 2];
      rElbow = [shX + 23, shY + 29];
      rHand = [shX + 28, hipY - 10];
    }
  }
  const isFkArmPose =
    !isHoldingAnyProp &&
    (pose === "explain" ||
      pose === "laugh_belly" ||
      pose === "point" ||
      pose === "point-right" ||
      pose === "reach");
  // Story-mode living idle breath drift (applied AFTER base standing posture so standing figures breathe naturally instead of freezing!)
  if (look && !isLocomotion && !isSeated && !isClimb && !holdsTool && !isSideActionPose && !isFkArmPose) {
    const a = f * 0.048 + seed * 1.7;
    lHand = [lHand[0] + Math.sin(a) * 1.5, lHand[1] + Math.sin(a * 0.8 + 1) * 1.2];
    rHand = [rHand[0] + Math.sin(a + 2.1) * 1.6, rHand[1] + Math.sin(a * 0.8 + 3) * 1.3];
  }
  // story mode: when NOT walking/running, the back hand never crosses over to the front side
  // (keep intentional two-hand poses: squat, tired, bow/kneel prayer, crying, panic, despair, step_back, angry crossed arms, & side actions!)
  const isAngryCrossed = pose === "stand" && mood === "angry" && !talking && prop === "none" && !customPropSvg;
  const isShockCheeks = false; // Retired permanent hands-on-cheeks freeze — startled reactions relax naturally after ~0.85s!
  const keepBothHandsFront =
    isBow ||
    isSideActionPose ||
    isFkArmPose ||
    pose === "bow_respect" ||
    pose === "reach_up" ||
    pose === "crouch_inspect" ||
    pose === "tired" ||
    pose === "panic" ||
    pose === "despair" ||
    pose === "step_back" ||
    pose === "shrug" ||
    isJump ||
    isMartialKick ||
    isDodgeLow ||
    pose === "laugh_belly" ||
    mood === "cry" ||
    isAngryCrossed ||
    isShockCheeks;
  if (look && !isSeated && !isLocomotion && !holdsTool && !keepBothHandsFront && lHand[0] > shX - 6) {
    lHand = [shX - 16, lHand[1]];
    lElbow = [Math.min(lElbow[0], shX - 22), lElbow[1]];
  }
  // story mode: when NOT walking/running, the front hand stays on its own side too, unless the pose needs it at the face/chest
  if (
    look && !isSeated && !isLocomotion && !holdsTool && !keepBothHandsFront && rHand[0] < shX + 6 &&
    pose !== "think" && pose !== "check_phone" && pose !== "read_book" && pose !== "write_note"
  ) {
    rHand = [shX + 18, rHand[1]];
    rElbow = [Math.max(rElbow[0], shX + 22), rElbow[1]];
  }
  const tuckedBehindTorso = lHand[0] > shX - 34 && lHand[0] < shX + 26 && lHand[1] > shY + 4;
  if (
    tuckedBehindTorso &&
    !holdsTool &&
    !isSeated &&
    !isLocomotion &&
    !isClimb &&
    !keepBothHandsFront &&
    pose !== "carry" &&
    pose !== "lift_weight" &&
    pose !== "think" &&
    pose !== "read_book" &&
    pose !== "write_note" &&
    pose !== "check_phone"
  ) {
    if (pose === "shrug") {
      lElbow = [shX - 36, shY + 30];
      lHand = [shX - 50, shY + 12];
      lGesture = "open";
      lHandAngle = 200;
    } else if (backHandOnHip) {
      // Hand on hip (akimbo): elbow pointing out, knuckles resting on the waist
      lElbow = [shX - 44, shY + 36];
      lHand = [-30, hipY - 14];
      lGesture = "chest";
      lHandAngle = 160;
    } else {
      // Relaxed arm hanging just outside the torso, with a small idle sway so it never looks pasted on.
      const sway = Math.sin(f * 0.07 + seed) * 2.5;
      lElbow = [shX - 34, shY + 34];
      lHand = [shX - 38 + sway, hipY + 2];
      lHandAngle = 95;
    }
  }

  if (customRig?.lHand) lHand = customRig.lHand;
  if (customRig?.rHand) rHand = customRig.rHand;
  if (customRig?.lElbow) lElbow = customRig.lElbow;
  if (customRig?.rElbow) rElbow = customRig.rElbow;
  // seen from behind while sitting (eating, at a table / tray): both forearms reach forward IN FRONT of the body —
  // the hands, bowl and chopsticks are hidden by the back, only the elbows show out at the sides
  const armsInFront = view === "back" && (pose === "sit" || pose === "sit_eat" || pose === "sit_type" || floorSit);
  if (armsInFront) {
    const lift = (floorEat || pose === "sit_eat" ? eatCycle || 0 : 0) * 8;
    lHand = [shX - 4, shY + 34];
    lElbow = [armRootL[0] - 8, armRootL[1] + 27];
    rHand = [shX + 8, shY + 30 - lift];
    rElbow = [armRootR[0] + 8, armRootR[1] + 27 - lift * 0.5];
  }

  if (activeProp === "crowbar_up") {
    // both hands beside the head, the bar towering over it (never across the face), a slow gather before the blow
    const k = Math.sin(f * 0.07) * 2;
    lElbow = [shX + 26, shY + 12];
    lHand = [shX + 50, shY - 8 + k];
    lGesture = "grip";
    rElbow = [shX + 32, shY - 2];
    rHand = [shX + 55, shY - 30 + k];
    rGesture = "grip";
  } else if (activeProp === "crowbar") {
    rElbow = [shX + 22, shY + 24];
    rHand = [shX + 44, shY + 22];
    rGesture = "grip";
  }

  // UNIVERSAL RIGID-BONE ARM CONSTRAINT:
  // Guarantees 100% consistent anatomical arm length across EVERY pose (`ARM_UPPER=33, ARM_FORE=31 -> max 63.4u`)
  // matching motion clips seamlessly — ZERO rubber-hose stretching or T-Rex shrinking ever!
  const useRigidArmIK =
    !customRig?.joints &&
    !armsInFront &&
    (isCombatLunge ||
      isWorkStance ||
      isTrueSideProfile && !isLocomotion ||
      pose === "wash" ||
      isMartialKick ||
      isDodgeLow ||
      pose === "recoil_hit" ||
      pose === "step_back" ||
      pose === "reach" ||
      pose === "explain" ||
      pose === "point" ||
      pose === "point-right" ||
      pose === "hoe" ||
      pose === "carry");
  if (!customRig?.joints && !armsInFront && !isFkArmPose) {
    // Side view: both human arms face +X → elbow ALWAYS bends +1 (bicep flexion, never broken backwards!).
    // Front/back view: left arm mirrors (-1), right arm (+1) for natural symmetry!
    const lRig = enforceRigidLimb(armRootL, lElbow, lHand, ARM_UPPER, ARM_FORE, useRigidArmIK, frontal ? -1 : 1);
    lElbow = lRig.joint;
    lHand = lRig.end;
    const rRig = enforceRigidLimb(armRootR, rElbow, rHand, ARM_UPPER, ARM_FORE, useRigidArmIK, 1);
    rElbow = rRig.joint;
    rHand = rRig.end;
  } else if (customRig?.joints && !armsInFront) {
    // Safety clamp on ALL customRig poses (motion clips, sit_floor, fall_sit, trip, frontal sit):
    // preserves each pose's exact elbow direction while guaranteeing ZERO arm segment ever stretches past 33/31!
    const clampSeg = (a: P2, b: P2, len: number): P2 => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return d > len && d > 0.001 ? [a[0] + ((b[0] - a[0]) / d) * len, a[1] + ((b[1] - a[1]) / d) * len] : b;
    };
    lElbow = clampSeg(armRootL, lElbow, ARM_UPPER);
    lHand = clampSeg(lElbow, lHand, ARM_FORE);
    rElbow = clampSeg(armRootR, rElbow, ARM_UPPER);
    rHand = clampSeg(rElbow, rHand, ARM_FORE);
  }

  if (handTo && !armsInFront) {
    const goal: P2 = [((flip ? -1 : 1) * (handTo[0] - x)) / effScale, (handTo[1] - y) / effScale];
    const r = enforceRigidLimb(armRootR, [armRootR[0] + 12, armRootR[1] + 34], goal, ARM_UPPER, ARM_FORE, true, 1);
    rElbow = r.joint;
    rHand = r.end;
  }

  const dir = flip ? -1 : 1;
  const isChewing = pose === "sit_eat" && eatCycle > 0.45;
  const mouthOpen =
    mouth !== undefined && !isChewing
      ? mouth > 0.04
        ? 2.5 + Math.min(1, mouth) * 7
        : 0
      : talking || isChewing
        ? Math.abs(Math.sin(f * (isChewing ? 0.48 : 0.36))) * 6.5 + 2.5
        : 0;

  // 4-Frame Shaped Blinking (`[0.5, 1, 1, 0.5]`) + Automatic Blink on Sentence/Expression Swaps
  const lidClosure = computeEyelidClosure(f, seed, swapFrames);
  const isBlinking = lidClosure >= 1;
  const isHalfBlink = lidClosure > 0 && lidClosure < 1;

  // Locked Eye-Contact Gaze (`pupilShiftX`, `pupilShiftY`):
  // Pupils always look forward (+X) toward the conversation partner at horizontal eye-level (never rolling up or wandering sideways!)
  const isLookingAtHeldObject =
    pose === "read_book" || pose === "write_note" || pose === "check_phone" || pose === "sit_type" || pose === "crouch_inspect";
  const pupilShiftX = isLookingAtHeldObject
    ? 3.6 + Math.sin(f * 0.22) * 1.2
    : 3.8 + Math.sin(f * 0.05) * 0.5;
  const pupilShiftY = isLookingAtHeldObject ? 1.8 : 0;

  // Safe prop anchor: ALWAYS anchor tightly to rHand so held props sit flush inside the palm with zero air gap!
  const propX = rHand[0] + 2;
  const propY = rHand[1] - 1;

  // Auto-wrap & balance speech bubble (1–3 balanced lines, never leaving a 1-word orphan line!)
  const rawBubble = bubble?.trim() ?? "";
  const bubbleLines: string[] = [];
  if (rawBubble) {
    const words = rawBubble.split(/\s+/).filter(Boolean);
    if (rawBubble.length <= 26 || words.length <= 4) {
      bubbleLines.push(rawBubble);
    } else {
      const targetLineCount = rawBubble.length > 56 ? 3 : 2;
      const targetChars = Math.ceil(rawBubble.length / targetLineCount) + 2;
      let cur = "";
      for (const w of words) {
        const next = cur ? `${cur} ${w}` : w;
        if (next.length > Math.max(18, Math.min(29, targetChars)) && cur && bubbleLines.length < targetLineCount - 1) {
          bubbleLines.push(cur);
          cur = w;
        } else {
          cur = next;
        }
      }
      if (cur) bubbleLines.push(cur);
    }
  }
  const maxLineChars = bubbleLines.reduce((m, l) => Math.max(m, l.length), 0);
  const bubbleFontSize = maxLineChars > 32 ? 15 : maxLineChars > 27 ? 16 : bubbleLines.length > 1 ? 17 : 18;
  const bubbleW = Math.round(Math.max(184, Math.min(400, maxLineChars * (bubbleFontSize * 0.64) + 46)));
  const bubbleH = bubbleLines.length >= 3 ? 90 : bubbleLines.length === 2 ? 68 : 46;
  const bubbleTop = -bubbleH + 14;
  // Moderate, lively head-following speech bubble above character's head:
  // Smoothly tracks the character's actual head sway (headX), vertical bob (headY/bounce),
  // and head nod/tilt (headTiltDeg) at a damped ~60% ratio — expressive yet gentle on the eyes!
  const popProgress =
    bubbleLocalFrame !== undefined ? Math.max(0, Math.min(1, bubbleLocalFrame / 10)) : 1;
  const bubblePopScale =
    bubbleLocalFrame !== undefined && bubbleLocalFrame < 10
      ? 0.92 + 0.08 * popProgress + Math.sin(popProgress * Math.PI) * 0.025
      : 1;
  const bubblePopRiseY =
    bubbleLocalFrame !== undefined && bubbleLocalFrame < 10 ? (1 - popProgress) * 6 : 0;
  const bubbleTalkPulse = talking ? 1 + Math.sin(f * 0.18 + seed) * 0.007 : 1;
  const bubbleScale = bubblePopScale * bubbleTalkPulse;

  const basePostureHeadY = headY - bounce;
  const dampedHeadBounceY = Math.max(-10, Math.min(8, bounce * 0.62));
  const gentleAirFloatY = Math.sin(f * 0.1 + seed) * 1.6;
  const clampedHeadDeltaX = Math.max(-10, Math.min(14, headX - 3));
  const headFollowX = dir * (clampedHeadDeltaX * 0.6 + headTiltDeg * 0.28);

  const bubbleTiltDeg = Math.max(-1.1, Math.min(1.1, dir * headTiltDeg * 0.24));
  const bubbleX = dir * 66 + headFollowX;
  const bubbleY =
    basePostureHeadY - (hat !== "none" ? 94 : 82) + dampedHeadBounceY + gentleAirFloatY + bubblePopRiseY;

  const showUnderEyeBags = !look && (mood === "shock" || mood === "sad" || mood === "confused" || pose === "tired" || pose === "think");

  if (pose === "hanging") {
    // Stylized 2D horror hanging figure with full context-aware outfits (never flat 1-color!),
    // preserving exact living outfit/hair + supporting BOTH active struggling (mood="shock"/"angry") and lifeless swaying (mood="dead")!
    const isLivingHang = mood !== "dead";
    const isStruggling = mood === "shock" || mood === "angry";
    const swayDeg = isStruggling ? Math.sin(f * 0.095 + seed) * 3.6 : isLivingHang ? Math.sin(f * 0.055 + seed) * 2.4 : Math.sin(f * 0.036 + seed) * 2.8;
    const ageK = look ? AGE_SCALE[age] : 1;
    const paleSkin = isLivingHang ? "#EED6BE" : "#C7D0DC";
    const paleShade = isLivingHang ? "#D4B598" : "#A6B3C4";
    const isElder = age === "elder";
    const hairFill = isElder ? "#DDD7CC" : gender === "f" ? "#281B15" : "#1D1817";
    const hairStrand = isElder ? "#B4ACA0" : "#44342C";
    const liftY = -72; // feet dangle ~110px above ground, leaving a crystal-clear ~50px taut scarf span between branch & head!
    const anchorY = -384; // rope knot sits squarely on the brown longan branch (exact match for floorY=935 -> y=344!)
    const topY = liftY - 208;
    const hemY = liftY - 100;
    const hangClipId = `hang-torso-${seed}-${Math.round(x)}-${Math.round(y)}`;
    const isClothScarf = gender === "f" && outfit === "ao_ba_ba";
    const ropeOuter = isClothScarf ? "#7A2D28" : "#9E7B4F";
    const ropeInner = isClothScarf ? "#B84B42" : "#5C4226";
    const knotOuter = isClothScarf ? "#6E2520" : "#8C673D";
    const knotInner = isClothScarf ? "#9E3B33" : "#A37C4E";
    const isBraidHair = extraHair === "braid";
    const kickL = isStruggling ? Math.sin(f * 0.28 + seed) * 16 : 0;
    const kickR = isStruggling ? Math.sin(f * 0.28 + seed + Math.PI) * 16 : 0;
    const clawDy = isStruggling ? Math.sin(f * 0.26 + seed) * 3.5 : 0;
    const talkMouthRy = talking ? 4.5 + Math.abs(Math.sin(f * 0.36 + seed)) * 6.5 : isStruggling ? 9.5 : 7;

    // Preserve authentic contextual outfit colours (moody nocturnal mute in eerie mode, NEVER 82% monochrome washout!)
    const rawHShirt = cleanCustomOutfitColor
      ? cleanCustomOutfitColor
      : colorKey && (outfit === "office_shirt" || outfit === "hoodie" || outfit === "none")
        ? SHIRT_PALETTE[colorSlot !== undefined ? (colorSlot * 3) % SHIRT_PALETTE.length : colorSeed % SHIRT_PALETTE.length]
        : outfitFill(outfit, colorSeed, color);
    const rawHPants =
      customOutfitColor?.toUpperCase() === ALL_WHITE ? "#DEDBD1"
      : extraPants(outfit, colorSeed) ? extraPants(outfit, colorSeed)!
      : outfit === "ao_dai" ? "#EDE9E0"
      : outfit === "ao_tang" ? "#D9D2C3"
      : outfit === "ao_nau_song" ? "#5E4630"
      : outfit === "ao_thay_cung" ? "#1F2933"
      : outfit === "ao_yem" ? "#342825"
      : outfit === "ao_tho_cam" ? "#1C2330"
      : outfit === "ao_cham_nu" ? "#1E2634"
      : outfit === "ao_thay_mo" ? "#181D26"
      : outfit === "ao_di_rung" ? "#2C2A25"
      : outfit === "ao_can_bo" ? "#343F2D"
      : outfit === "ao_cong_an" ? "#263B2B"
      : outfit === "ao_dai_can" ? "#2A323D"
      : outfit === "doctor_coat" ? "#2C4A5A"
      : colorKey ? PANTS_PALETTE[colorSlot !== undefined ? (colorSlot * 5 + 2) % PANTS_PALETTE.length : Math.floor(colorSeed / 97) % PANTS_PALETTE.length] : PANTS;
    const hTone = (c: string) => (isRedGhost ? "#A61C1C" : eerie ? mixHex(c, "#252B3B", 0.2) : c);
    const hShirt = hTone(rawHShirt);
    const hShirtBack = mixHex(hShirt, "#140E0C", 0.16);
    const hCuff = mixHex(hShirt, "#140E0C", 0.28);
    const hPants = hTone(rawHPants);
    const hPantsBack = mixHex(hPants, "#140E0C", 0.16);
    const bareArms = outfit === "ao_yem" || outfit === "gym_tank";
    const hArmL = bareArms ? paleShade : hShirtBack;
    const hArmR = bareArms ? paleSkin : hShirt;

    const isLongRobe =
      outfit === "ao_dai" ||
      outfit === "ao_the" ||
      outfit === "ao_nau_song" ||
      outfit === "ao_tang" ||
      outfit === "ao_thay_cung" ||
      outfit === "ao_thay_mo" ||
      outfit === "royal_robe" ||
      outfit === "doctor_coat";
    const isLongSkirt = outfit === "ao_yem" || (outfit === "ao_tu_than" && gender !== "m") || outfit === "ao_cham_nu" || (outfit === "ao_tho_cam" && gender === "f");
    const isKneeSkirt = !isLongRobe && !isLongSkirt && bottom === "skirt";
    const isSandal =
      EXTRA_SANDAL.has(outfit) ||
      outfit === "ao_ba_ba" ||
      outfit === "ao_va" ||
      outfit === "ao_nau_song" ||
      outfit === "ao_yem" ||
      outfit === "ao_tang" ||
      outfit === "ao_tho_cam" ||
      outfit === "ao_cham_nu" ||
      outfit === "ao_thay_mo" ||
      outfit === "ao_di_rung";
    const hasLongHair = gender === "f" && !isElder && !isBraidHair && extraHair !== "bun_top" && extraHair !== "bun_low" && extraHair !== "mai_ngo" && extraHair !== "space_buns" && extraHair !== "top_tuft";

    const limb = (d: string, fill: string, wOut = 17, wIn = 11.5) => (
      <>
        <path d={d} fill="none" stroke={INK} strokeWidth={wOut} />
        <path d={d} fill="none" stroke={fill} strokeWidth={wIn} />
      </>
    );
    const renderHangFoot = (fx: number, fy: number, rot: number, isBack: boolean) => (
      <g transform={`translate(${fx} ${fy}) rotate(${rot})`}>
        <ellipse cx={0} cy={0} rx={11.5} ry={5.5} fill={isSandal ? (isBack ? paleShade : paleSkin) : isBack ? "#231E24" : "#322C33"} stroke={INK} strokeWidth={2.8} />
        {isSandal ? (
          <>
            <path d="M -3 -4 Q 2 -1 4 3" fill="none" stroke="#6E4830" strokeWidth={2.4} strokeLinecap="round" />
            <rect x={-11} y={2.5} width={22} height={3} rx={1.5} fill="#4F3220" stroke={INK} strokeWidth={1.4} />
          </>
        ) : (
          <path d="M -9 3 Q 0 5 9 3" fill="none" stroke="#5A525C" strokeWidth={1.6} />
        )}
      </g>
    );
    const torsoPath = isLongRobe
      ? outfit === "ao_dai"
        ? `M -26 ${topY} Q 0 ${topY - 9} 26 ${topY} L 22 ${hemY - 4} L 26 ${liftY - 26} Q 0 ${liftY - 21} -26 ${liftY - 26} L -22 ${hemY - 4} Z`
        : `M -27 ${topY} Q 0 ${topY - 9} 27 ${topY} L 29 ${liftY - 34} Q 0 ${liftY - 29} -29 ${liftY - 34} Z`
      : `M -27 ${topY} Q 0 ${topY - 9} 27 ${topY} L 24 ${hemY} Q 0 ${hemY + 5} -24 ${hemY} Z`;

    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale * ageK})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={INK}>
        {/* Soft dark drop shadow far below the dangling feet */}
        <ellipse cx={Math.sin(f * 0.042 + seed) * 10} cy={4} rx={44} ry={10} fill="rgba(10, 14, 24, 0.42)" stroke="none" />
        <g transform={`rotate(${swayDeg.toFixed(2)} 0 ${anchorY})`}>
          {/* Taut hanging rope / cloth scarf wrapped cleanly over overhead branch with knot */}
          <rect x={-10} y={anchorY - 11} width={20} height={22} rx={5} fill={knotOuter} stroke={INK} strokeWidth={2.6} />
          <line x1={-7} y1={anchorY - 3} x2={7} y2={anchorY - 3} stroke={knotInner} strokeWidth={2.2} />
          <line x1={-7} y1={anchorY + 4} x2={7} y2={anchorY + 4} stroke={knotInner} strokeWidth={2.2} />
          <line x1={0} y1={anchorY + 8} x2={0} y2={liftY - 220} stroke={ropeOuter} strokeWidth={isClothScarf ? 9 : 8} />
          <line x1={0} y1={anchorY + 8} x2={0} y2={liftY - 220} stroke={ropeInner} strokeWidth={3.5} strokeDasharray="8 6" />

          {/* Back bamboo basket (gùi mây) for highland forest foragers */}
          {outfit === "ao_di_rung" && (
            <g>
              <path d={`M -34 ${topY + 14} L 34 ${topY + 14} L 26 ${hemY - 12} L -26 ${hemY - 12} Z`} fill="#8C643B" stroke={INK} strokeWidth={3} />
              <path d={`M -31 ${topY + 32} H 31 M -29 ${topY + 52} H 29 M -27 ${topY + 72} H 27`} stroke="#5C3D20" strokeWidth={2} />
            </g>
          )}

          {/* Back cascading hair for women */}
          {hasLongHair && (
            <path
              d={`M -38 ${liftY - 236} C -50 ${liftY - 196}, -48 ${liftY - 154}, -32 ${liftY - 132} L 28 ${liftY - 144} C 38 ${liftY - 172}, 34 ${liftY - 210}, 20 ${liftY - 242} Z`}
              fill={hairFill}
              stroke={INK}
              strokeWidth={3.2}
            />
          )}

          {/* Dangling legs: frantically kicking when struggling, limp & still when dead */}
          {isStruggling ? (
            <>
              {limb(`M -11 ${hemY - 2} Q ${-22 - kickL * 0.4} ${liftY - 52} ${-18 - kickL} ${liftY - 8 - Math.abs(kickL) * 0.35}`, hPantsBack)}
              {limb(`M 11 ${hemY - 2} Q ${22 + kickR * 0.4} ${liftY - 50} ${18 + kickR} ${liftY - 6 - Math.abs(kickR) * 0.35}`, hPants)}
              {renderHangFoot(-20 - kickL, liftY - 2 - Math.abs(kickL) * 0.35, 28 + kickL * 0.7, true)}
              {renderHangFoot(20 + kickR, liftY - Math.abs(kickR) * 0.35, 16 - kickR * 0.7, false)}
            </>
          ) : (
            <>
              {limb(`M -11 ${hemY - 2} Q -18 ${liftY - 50} -13 ${liftY - 2}`, hPantsBack)}
              {limb(`M 11 ${hemY - 2} Q 17 ${liftY - 48} 10 ${liftY + 4}`, hPants)}
              {renderHangFoot(-15, liftY + 6, 24, true)}
              {renderHangFoot(12, liftY + 11, 20, false)}
            </>
          )}

          {/* Long draped skirt (áo yếm / áo chàm nữ / thổ cẩm nữ) */}
          {isLongSkirt && (
            <g>
              <path
                d={`M -23 ${hemY - 6} L 23 ${hemY - 6} L 31 ${liftY - 14} Q 0 ${liftY - 8} -31 ${liftY - 14} Z`}
                fill={hPants}
                stroke={INK}
                strokeWidth={3.6}
              />
              <path d={`M 6 ${hemY - 5} L 23 ${hemY - 5} L 30 ${liftY - 14} L 12 ${liftY - 11} Z`} fill="rgba(16,10,8,0.22)" stroke="none" />
              <path d={`M -11 ${hemY + 4} L -15 ${liftY - 16} M 3 ${hemY + 4} L 5 ${liftY - 15}`} stroke="rgba(16,10,8,0.28)" strokeWidth={2} />
              {(outfit === "ao_cham_nu" || outfit === "ao_tho_cam") && (
                <>
                  <path d={`M -29 ${liftY - 23} Q 0 ${liftY - 18} 29 ${liftY - 23}`} fill="none" stroke="#B83232" strokeWidth={6} />
                  <path d={`M -29 ${liftY - 23} Q 0 ${liftY - 18} 29 ${liftY - 23}`} fill="none" stroke="#E2AC3E" strokeWidth={2} strokeDasharray="4 4" />
                </>
              )}
            </g>
          )}

          {/* Modern knee skirt */}
          {isKneeSkirt && (
            <g>
              <path d={`M -23 ${hemY - 4} L 23 ${hemY - 4} L 28 ${liftY - 48} Q 0 ${liftY - 43} -28 ${liftY - 48} Z`} fill={hPants} stroke={INK} strokeWidth={3.4} />
              <path d={`M 7 ${hemY - 4} L 23 ${hemY - 4} L 27 ${liftY - 48} L 12 ${liftY - 46} Z`} fill="rgba(16,10,8,0.2)" stroke="none" />
            </g>
          )}

          {/* Limp hanging torso / continuous one-piece robe */}
          <defs>
            <clipPath id={hangClipId}>
              <path d={torsoPath} />
            </clipPath>
          </defs>
          <path d={torsoPath} fill={outfit === "ao_yem" ? paleSkin : hShirt} stroke={INK} strokeWidth={3.8} />

          {/* Context-aware outfit details clipped inside torso/robe */}
          <g clipPath={`url(#${hangClipId})`}>
            {/* Subtle cel-shaded right-edge fabric volume */}
            <path d={`M 9 ${topY - 8} L 34 ${topY - 8} L 34 ${liftY - 18} L 12 ${liftY - 18} Z`} fill="rgba(16, 10, 8, 0.2)" stroke="none" />

            {(outfit === "ao_ba_ba" || outfit === "ao_the") && (
              <g>
                {outfit === "ao_the" ? (
                  <rect x={-13} y={topY - 3} width={26} height={9} rx={3} fill="rgba(0,0,0,0.32)" stroke={INK} strokeWidth={1.6} />
                ) : (
                  <path d={`M -12 ${topY} Q 0 ${topY + 12} 12 ${topY}`} fill="none" stroke="rgba(18,12,8,0.55)" strokeWidth={2.8} />
                )}
                <line x1={0} y1={topY + 8} x2={0} y2={hemY + 4} stroke="rgba(18,12,8,0.38)" strokeWidth={2} />
                {[24, 46, 68].map((dy) => (
                  <g key={dy}>
                    <line x1={-4} y1={topY + dy} x2={4} y2={topY + dy} stroke="rgba(255,245,228,0.45)" strokeWidth={1.6} />
                    <circle cx={0} cy={topY + dy} r={2.2} fill="#E7DEC8" stroke={INK} strokeWidth={1.1} />
                  </g>
                ))}
                {outfit === "ao_ba_ba" && (
                  <>
                    <rect x={-19} y={hemY - 22} width={13} height={13} rx={2} fill="rgba(18,12,8,0.14)" stroke="rgba(18,12,8,0.45)" strokeWidth={1.5} />
                    <rect x={6} y={hemY - 22} width={13} height={13} rx={2} fill="rgba(18,12,8,0.14)" stroke="rgba(18,12,8,0.45)" strokeWidth={1.5} />
                  </>
                )}
              </g>
            )}

            {outfit === "ao_dai" && (
              <g>
                <rect x={-12} y={topY - 3} width={24} height={9} rx={3} fill="rgba(0,0,0,0.28)" stroke={INK} strokeWidth={1.6} />
                <path d={`M 2 ${topY + 8} Q 14 ${topY + 18} 17 ${topY + 40} L 17 ${hemY + 4}`} fill="none" stroke="rgba(255,245,228,0.5)" strokeWidth={1.8} />
                <path d={`M -16 ${hemY + 4} L -19 ${liftY - 26} M 16 ${hemY + 4} L 19 ${liftY - 26}`} stroke="rgba(16,10,8,0.28)" strokeWidth={1.6} />
              </g>
            )}

            {outfit === "ao_nau_song" && (
              <g>
                <path d={`M -12 ${topY} Q 4 ${topY + 22} 20 ${topY + 42}`} fill="none" stroke="rgba(18,12,8,0.52)" strokeWidth={3} />
                <path d={`M 14 ${topY} Q 6 ${topY + 12} 2 ${topY + 22}`} fill="none" stroke="rgba(18,12,8,0.44)" strokeWidth={2.6} />
                <circle cx={16} cy={topY + 38} r={2.3} fill="#D8CBB8" stroke={INK} strokeWidth={1.1} />
              </g>
            )}

            {isExtraOutfit(outfit) && (
              <g>
                <ExtraPattern outfit={outfit} cx={0} top={topY} hem={hemY} ink={INK} seed={colorSeed} />
                <ExtraDetail outfit={outfit} cx={0} top={topY} hem={hemY} ink={INK} seed={colorSeed} />
              </g>
            )}
            {outfit === "ao_va" && (
              <g>
                <rect x={-18} y={topY + 22} width={15} height={14} rx={2} fill="#A89A7C" stroke="#3F3A33" strokeWidth={1.5} strokeDasharray="3 2" transform={`rotate(-7 -10 ${topY + 29})`} />
                <rect x={3} y={hemY - 30} width={16} height={13} rx={2} fill="#5E6B5A" stroke="#3F3A33" strokeWidth={1.5} strokeDasharray="3 2" transform={`rotate(6 11 ${hemY - 23})`} />
                <path d={`M -12 ${topY} Q 0 ${topY + 11} 12 ${topY}`} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={2.4} />
              </g>
            )}

            {outfit === "ao_yem" && (
              <g>
                <path d={`M -12 ${topY + 1} L 12 ${topY + 1}`} stroke="#8E2F2F" strokeWidth={2.6} />
                <path d={`M 0 ${topY + 4} L 22 ${topY + 36} L 0 ${hemY - 2} L -22 ${topY + 36} Z`} fill={hTone("#B5485A")} stroke={INK} strokeWidth={2.4} />
              </g>
            )}

            {outfit === "ao_tang" && (
              <g>
                <path d={`M -13 ${topY} L 10 ${topY + 34} M 14 ${topY} L 2 ${topY + 20}`} stroke="rgba(0,0,0,0.3)" strokeWidth={2.2} fill="none" />
                <path d={`M -28 ${hemY - 6} Q 0 ${hemY + 1} 28 ${hemY - 6}`} stroke="#B5A172" strokeWidth={5} fill="none" />
                <path d={`M 6 ${hemY - 3} l -3 22 M 10 ${hemY - 3} l 4 20`} stroke="#B5A172" strokeWidth={3} />
              </g>
            )}

            {outfit === "ao_thay_cung" && (
              <g>
                <path d={`M -13 ${topY} L 0 ${topY + 38} L 13 ${topY}`} fill="none" stroke="#C9A646" strokeWidth={4.5} />
                <rect x={-28} y={hemY - 12} width={56} height={9} fill="#C9A646" stroke={INK} strokeWidth={1.4} />
              </g>
            )}

            {outfit === "ao_tho_cam" && (
              <g>
                <path d={`M -14 ${topY + 4} Q 0 ${topY + 15} 14 ${topY + 4}`} fill="none" stroke="#E2E8F0" strokeWidth={3.4} />
                <path d={`M -11 ${topY + 9} L 0 ${topY + 42} L 11 ${topY + 9}`} fill="none" stroke="#C93A3A" strokeWidth={5} />
                <path d={`M -8 ${topY + 11} L 0 ${topY + 38} L 8 ${topY + 11}`} fill="none" stroke="#E2AC3E" strokeWidth={2} strokeDasharray="3 3" />
                <rect x={-26} y={hemY - 20} width={52} height={11} fill="#B83232" stroke={INK} strokeWidth={1.4} />
                {[-16, -5, 6, 17].map((dx) => (
                  <polygon key={dx} points={`${dx},${hemY - 18} ${dx + 3.5},${hemY - 14.5} ${dx},${hemY - 11} ${dx - 3.5},${hemY - 14.5}`} fill="#E8B84B" stroke="none" />
                ))}
              </g>
            )}

            {outfit === "ao_cham_nu" && (
              <g>
                <path d={`M -12 ${topY + 2} L 0 ${topY + 26} L 12 ${topY + 2}`} fill="none" stroke="#D9423E" strokeWidth={4.2} />
                <path d={`M -14 ${topY + 4} Q 0 ${topY + 13} 14 ${topY + 4}`} fill="none" stroke="#E2E8F0" strokeWidth={2.6} />
                {[28, 39, 50, 61].map((dy) => (
                  <g key={dy}>
                    <circle cx={-3} cy={topY + dy} r={2.2} fill="#E2E8F0" stroke={INK} strokeWidth={0.9} />
                    <circle cx={3} cy={topY + dy} r={2.2} fill="#E2E8F0" stroke={INK} strokeWidth={0.9} />
                  </g>
                ))}
                <path d={`M -26 ${hemY - 10} Q 0 ${hemY - 4} 26 ${hemY - 10}`} fill="none" stroke="#2F8F83" strokeWidth={6} />
                <path d={`M -25 ${hemY - 10} Q 0 ${hemY - 4} 25 ${hemY - 10}`} fill="none" stroke="#E8B84B" strokeWidth={1.8} strokeDasharray="4 4" />
              </g>
            )}

            {outfit === "ao_thay_mo" && (
              <g>
                <path d={`M -13 ${topY + 2} L 14 ${topY + 52} M 14 ${topY + 2} L 0 ${topY + 24}`} fill="none" stroke="#C93A3A" strokeWidth={5} />
                <path d={`M -13 ${topY + 2} L 14 ${topY + 52}`} fill="none" stroke="#E2AC3E" strokeWidth={2} strokeDasharray="4 3" />
                <path d={`M -12 ${topY + 6} Q 0 ${topY + 38} 12 ${topY + 6}`} fill="none" stroke="#8A5A32" strokeWidth={4.2} strokeDasharray="1 5" />
                <rect x={-28} y={hemY - 14} width={56} height={10} fill="#A82A2A" stroke={INK} strokeWidth={1.4} />
                <line x1={-26} y1={hemY - 9} x2={26} y2={hemY - 9} stroke="#E2AC3E" strokeWidth={2} strokeDasharray="5 4" />
              </g>
            )}

            {outfit === "ao_di_rung" && (
              <g>
                <path d={`M -11 ${topY} L 0 ${topY + 16} L 11 ${topY}`} fill="none" stroke="rgba(0,0,0,0.48)" strokeWidth={2.5} />
                <path d={`M -18 ${topY + 4} L 20 ${hemY - 4}`} fill="none" stroke="#8C6239" strokeWidth={6.5} />
                <path d={`M -18 ${topY + 4} L 20 ${hemY - 4}`} fill="none" stroke="#C99A5B" strokeWidth={2} strokeDasharray="4 4" />
                <rect x={5} y={topY + 24} width={13} height={8} rx={1.5} fill="#A6342F" stroke={INK} strokeWidth={1.2} />
              </g>
            )}

            {outfit === "ao_cong_an" && (
              <g>
                <polygon points={`-11,${topY} 0,${topY + 20} 11,${topY}`} fill="#35523A" stroke={INK} strokeWidth={1.6} />
                <polygon points={`-2,${topY + 8} 2,${topY + 8} 4,${topY + 46} 0,${topY + 52} -4,${topY + 46}`} fill="#1F3624" stroke={INK} strokeWidth={1.3} />
                <rect x={-24} y={topY + 1} width={12} height={6} rx={1.5} fill="#C62828" stroke="#F5C542" strokeWidth={1.2} />
                <rect x={12} y={topY + 1} width={12} height={6} rx={1.5} fill="#C62828" stroke="#F5C542" strokeWidth={1.2} />
                <rect x={7} y={topY + 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.18)" stroke={INK} strokeWidth={1.3} />
                <rect x={8} y={topY + 16} width={10} height={4} rx={1} fill="#B91C1C" stroke="#FACC15" strokeWidth={0.9} />
                <rect x={-25} y={hemY - 12} width={50} height={7} fill="#2A1F17" stroke={INK} strokeWidth={1.3} />
                <rect x={-4} y={hemY - 13} width={8} height={9} rx={1.2} fill="#F5C542" stroke={INK} strokeWidth={1.2} />
              </g>
            )}

            {outfit === "ao_can_bo" && (
              <g>
                <polygon points={`-11,${topY} -4,${topY + 13} 0,${topY + 7} 4,${topY + 13} 11,${topY}`} fill="#3D5234" stroke={INK} strokeWidth={1.6} />
                <rect x={-24} y={topY + 2} width={11} height={5} rx={1.5} fill="#364A2E" stroke="#D4AF37" strokeWidth={1.1} />
                <rect x={13} y={topY + 2} width={11} height={5} rx={1.5} fill="#364A2E" stroke="#D4AF37" strokeWidth={1.1} />
                <line x1={0} y1={topY + 9} x2={0} y2={hemY} stroke="rgba(0,0,0,0.36)" strokeWidth={1.8} />
                {[24, 42, 60].map((dy) => <circle key={dy} cx={0} cy={topY + dy} r={1.8} fill="#E2C05B" stroke={INK} strokeWidth={0.9} />)}
                <rect x={7} y={topY + 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.16)" stroke={INK} strokeWidth={1.3} />
                <rect x={-18} y={topY + 23} width={10} height={6} rx={1} fill="#B92A2A" stroke="#F5C542" strokeWidth={0.9} />
                <rect x={-25} y={hemY - 12} width={50} height={7} fill="#4A321F" stroke={INK} strokeWidth={1.3} />
                <rect x={-4} y={hemY - 13} width={8} height={9} rx={1.2} fill="#E2C05B" stroke={INK} strokeWidth={1.2} />
              </g>
            )}

            {outfit === "ao_dai_can" && (
              <g>
                <rect x={-13} y={topY - 2} width={26} height={8} rx={2} fill="rgba(0,0,0,0.24)" stroke={INK} strokeWidth={1.5} />
                <line x1={0} y1={topY + 6} x2={0} y2={hemY + 2} stroke="rgba(0,0,0,0.36)" strokeWidth={1.8} />
                {[20, 36, 52, 68].map((dy) => <circle key={dy} cx={0} cy={topY + dy} r={1.8} fill="#CBD5E1" stroke={INK} strokeWidth={0.9} />)}
                <rect x={7} y={topY + 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.15)" stroke={INK} strokeWidth={1.2} />
                <line x1={11} y1={topY + 16} x2={11} y2={topY + 26} stroke="#DC2626" strokeWidth={2.2} />
                <circle cx={-10} cy={topY + 20} r={3} fill="#C62828" stroke="#F5C542" strokeWidth={1.1} />
                <rect x={-19} y={hemY - 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.15)" stroke={INK} strokeWidth={1.2} />
                <rect x={7} y={hemY - 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.15)" stroke={INK} strokeWidth={1.2} />
              </g>
            )}

            {outfit === "doctor_coat" && (
              <g>
                <polygon points={`-11,${topY} 0,${topY + 32} 11,${topY}`} fill="#2D8A8A" stroke={INK} strokeWidth={1.8} />
                <line x1={0} y1={topY + 32} x2={0} y2={liftY - 34} stroke="#94A3B8" strokeWidth={1.8} />
                <rect x={7} y={topY + 28} width={13} height={12} rx={2} fill="#FFFFFF" stroke="#64748B" strokeWidth={1.3} />
                <path d={`M 13.5 ${topY + 31} V ${topY + 37} M 10.5 ${topY + 34} H 16.5`} stroke="#DC2626" strokeWidth={2} />
                <path d={`M -12 ${topY + 4} C -15 ${topY + 22}, -11 ${topY + 36}, -3 ${topY + 38} C 6 ${topY + 40}, 12 ${topY + 24}, 13 ${topY + 4}`} fill="none" stroke="#1E293B" strokeWidth={2.8} />
                <circle cx={-5} cy={topY + 50} r={4} fill="#CBD5E1" stroke="#1E293B" strokeWidth={1.6} />
              </g>
            )}

            {outfit === "office_shirt" && (
              <g>
                <polygon points={`-12,${topY} -4,${topY + 14} 0,${topY + 7} 4,${topY + 14} 12,${topY}`} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                <line x1={0} y1={topY + 9} x2={0} y2={hemY + 2} stroke="rgba(18,12,8,0.28)" strokeWidth={1.8} />
                {[24, 46, 68].map((dy) => <circle key={dy} cx={0} cy={topY + dy} r={1.9} fill="#FFFFFF" stroke={INK} strokeWidth={1.1} />)}
                <rect x={8} y={topY + 22} width={11} height={12} rx={2} fill="rgba(0,0,0,0.14)" stroke={INK} strokeWidth={1.4} />
              </g>
            )}

            {outfit === "hoodie" && (
              <g>
                <path d={`M -13 ${topY + 4} Q 0 ${topY + 17} 13 ${topY + 4}`} fill="none" stroke={INK} strokeWidth={3} />
                <line x1={-4} y1={topY + 12} x2={-5} y2={topY + 32} stroke="#F8FAFC" strokeWidth={2.4} />
                <line x1={4} y1={topY + 12} x2={5} y2={topY + 30} stroke="#F8FAFC" strokeWidth={2.4} />
                <polygon points={`-16,${hemY - 8} -11,${hemY - 28} 11,${hemY - 28} 16,${hemY - 8}`} fill="rgba(15,23,42,0.18)" stroke={INK} strokeWidth={2} />
              </g>
            )}

            {outfit === "suit" && (
              <g>
                <polygon points={`-11,${topY} 0,${topY + 34} 11,${topY}`} fill="#F8FAFC" stroke={INK} strokeWidth={1.8} />
                <polygon points={`-2,${topY + 6} 2,${topY + 6} 4,${topY + 34} 0,${topY + 40} -4,${topY + 34}`} fill="#B91C1C" stroke={INK} strokeWidth={1.2} />
                <circle cx={0} cy={topY + 54} r={2.2} fill="#CBD5E1" stroke={INK} strokeWidth={1} />
                <circle cx={0} cy={topY + 70} r={2.2} fill="#CBD5E1" stroke={INK} strokeWidth={1} />
              </g>
            )}

            {outfit === "teacher_shirt" && (
              <g>
                <polygon points={`-12,${topY} -4,${topY + 14} 0,${topY + 7} 4,${topY + 14} 12,${topY}`} fill="#E0E7FF" stroke={INK} strokeWidth={2} />
                <line x1={0} y1={topY + 9} x2={0} y2={hemY} stroke="#3730A3" strokeWidth={2.4} />
                <rect x={10} y={topY + 20} width={5} height={13} rx={1.5} fill="#EF4444" stroke={INK} strokeWidth={1.2} />
                <rect x={7} y={topY + 26} width={11} height={11} rx={2} fill="#4338CA" stroke={INK} strokeWidth={1.5} />
              </g>
            )}

            {outfit === "vendor_apron" && (
              <g>
                <line x1={-11} y1={topY} x2={-11} y2={topY + 20} stroke="#DC2626" strokeWidth={4} />
                <line x1={11} y1={topY} x2={11} y2={topY + 20} stroke="#DC2626" strokeWidth={4} />
                <rect x={-20} y={topY + 18} width={40} height={82} rx={3} fill="#A8544A" stroke={INK} strokeWidth={2.4} />
                <rect x={-11} y={hemY - 30} width={22} height={16} rx={3} fill="#EFE3C2" stroke={INK} strokeWidth={2} />
              </g>
            )}

            {outfit === "chef_coat" && (
              <g>
                <polygon points={`-12,${topY} 12,${topY} 0,${topY + 18}`} fill="#EF4444" stroke={INK} strokeWidth={1.8} />
                {[28, 46, 64].map((dy) => (
                  <g key={dy}>
                    <circle cx={-6} cy={topY + dy} r={2.3} fill={INK} stroke="none" />
                    <circle cx={6} cy={topY + dy} r={2.3} fill={INK} stroke="none" />
                  </g>
                ))}
              </g>
            )}

            {outfit === "uniform" && (
              <g>
                <polygon points={`-12,${topY} -4,${topY + 12} 0,${topY + 6} 4,${topY + 12} 12,${topY}`} fill="#EF4444" stroke={INK} strokeWidth={1.8} />
                <circle cx={10} cy={topY + 26} r={5} fill="#FACC15" stroke={INK} strokeWidth={1.6} />
              </g>
            )}

            {outfit === "royal_robe" && (
              <g>
                <path d={`M -13 ${topY} L 0 ${topY + 30} L 13 ${topY} M 0 ${topY + 30} L 0 ${hemY + 6}`} fill="none" stroke="#FACC15" strokeWidth={4.5} />
                <rect x={-28} y={hemY - 14} width={56} height={10} fill="#F59E0B" stroke="#FEF08A" strokeWidth={1.8} />
              </g>
            )}

            {outfit === "martial_gi" && (
              <g>
                <path d={`M -13 ${topY} L 0 ${topY + 36} L 13 ${topY}`} fill="none" stroke={INK} strokeWidth={3.6} />
                <rect x={-26} y={hemY - 16} width={52} height={10} fill="#111827" stroke="#FACC15" strokeWidth={1.5} />
              </g>
            )}

            {outfit === "soccer_jersey" && (
              <g>
                <path d={`M -12 ${topY} Q 0 ${topY + 13} 12 ${topY}`} fill="none" stroke="#FACC15" strokeWidth={4} />
                <text x={0} y={topY + 54} textAnchor="middle" fontSize={22} fontWeight={900} fill="#FACC15" stroke={INK} strokeWidth={2.4} paintOrder="stroke">10</text>
              </g>
            )}

            {outfit === "gym_tank" && (
              <rect x={-24} y={topY + 32} width={48} height={9} fill="#FACC15" stroke="none" opacity={0.88} />
            )}

            {/* AI-drawn custom costume overlay when present */}
            {cleanCustomOutfitSvg && (
              <g transform={`translate(0 ${topY + 52}) scale(0.95)`} dangerouslySetInnerHTML={{__html: cleanCustomOutfitSvg}} />
            )}
          </g>
          {/* Re-stroke torso outline cleanly over clipped details */}
          <path d={torsoPath} fill="none" stroke={INK} strokeWidth={3.6} />

          {/* Arms: frantically clawing at the knot around the neck when struggling; limp & drooping when dead */}
          {isStruggling ? (
            <>
              {limb(`M -25 ${topY + 6} Q -46 ${topY - 2 + clawDy} -13 ${liftY - 216 + clawDy}`, hArmL, 15.5, 10)}
              {limb(`M 25 ${topY + 6} Q 46 ${topY - 2 - clawDy} 13 ${liftY - 216 - clawDy}`, hArmR, 15.5, 10)}
              <ellipse cx={-12} cy={liftY - 216 + clawDy} rx={7} ry={6.5} fill={paleShade} stroke={INK} strokeWidth={2.5} />
              <ellipse cx={12} cy={liftY - 216 - clawDy} rx={7} ry={6.5} fill={paleSkin} stroke={INK} strokeWidth={2.5} />
            </>
          ) : (
            <>
              {limb(`M -25 ${topY + 6} Q -37 ${liftY - 148} -29 ${hemY + 2}`, hArmL, 15.5, 10)}
              {limb(`M 25 ${topY + 6} Q 37 ${liftY - 148} 29 ${hemY + 4}`, hArmR, 15.5, 10)}
              {!bareArms && (
                <>
                  <rect x={-35} y={hemY - 5} width={12} height={5} rx={2} fill={hCuff} stroke={INK} strokeWidth={1.6} transform={`rotate(8 -29 ${hemY - 2})`} />
                  <rect x={23} y={hemY - 3} width={12} height={5} rx={2} fill={hCuff} stroke={INK} strokeWidth={1.6} transform={`rotate(-8 29 ${hemY})`} />
                </>
              )}
              <ellipse cx={-29} cy={hemY + 8} rx={7} ry={8} fill={paleShade} stroke={INK} strokeWidth={2.6} />
              <ellipse cx={29} cy={hemY + 10} rx={7} ry={8} fill={paleSkin} stroke={INK} strokeWidth={2.6} />
            </>
          )}

          {/* Rope / scarf knot around collar */}
          <ellipse cx={0} cy={liftY - 214} rx={15} ry={6} fill={knotOuter} stroke="#3B2816" strokeWidth={3} />
          <circle cx={11} cy={liftY - 216} r={6} fill={knotInner} stroke="#3B2816" strokeWidth={2.5} />

          {/* Head: straining upward when struggling, slumped to one side when lifeless; preserves exact hairstyle (including braid!) */}
          <g transform={isStruggling ? `translate(-3 ${liftY - 246}) rotate(${(-8 + Math.sin(f * 0.35) * 4).toFixed(1)})` : `translate(-10 ${liftY - 246}) rotate(-24)`}>
            {/* Preserved braided plait (bím tóc tết) for female characters with hair="braid" */}
            {isBraidHair && (
              <g transform="translate(-26 12) rotate(16)">
                {[0, 14, 28, 42].map((by, bi) => (
                  <ellipse key={bi} cx={bi % 2 === 0 ? -2 : 2} cy={by} rx={7.5 - bi * 0.6} ry={8.5} fill={hairFill} stroke={INK} strokeWidth={2.2} />
                ))}
                <rect x={-5} y={48} width={10} height={4.5} rx={2} fill="#B83232" stroke={INK} strokeWidth={1.4} />
                <path d="M -3 52 Q 0 64 4 68 Q -4 64 -5 52 Z" fill={hairFill} stroke={INK} strokeWidth={1.8} />
              </g>
            )}
            {/* Elder grandma low bun */}
            {isElder && gender === "f" && (
              <g>
                <ellipse cx={-34} cy={10} rx={11} ry={12} fill={hairFill} stroke={INK} strokeWidth={2.4} />
                <path d="M -42 -2 L -25 22" stroke="#5C3824" strokeWidth={2.8} />
              </g>
            )}
            <circle cx={0} cy={0} r={34} fill={paleSkin} stroke={INK} strokeWidth={3.8} />
            <path d="M 10 -31 A 34 34 0 0 1 10 31 A 26 32 0 0 0 10 -31 Z" fill={paleShade} stroke="none" opacity={0.55} />

            {/* Age & gender matching hair */}
            {isElder && gender !== "f" ? (
              <g>
                <path d="M -34 2 C -38 -8, -36 -20, -24 -25 C -19 -20, -21 -10, -26 -2 Z" fill={hairFill} stroke={INK} strokeWidth={2.2} />
                <path d="M 34 2 C 38 -8, 36 -20, 24 -25 C 19 -20, 21 -10, 26 -2 Z" fill={hairFill} stroke={INK} strokeWidth={2.2} />
              </g>
            ) : hasLongHair || isBraidHair ? (
              <g>
                <path d="M -35 4 C -39 -32, -18 -38, 0 -38 C 18 -38, 39 -32, 35 4 L 31 -10 Q 18 -20, 4 -22 L 0 -10 Q -12 -22, -24 -16 Z" fill={hairFill} stroke={INK} strokeWidth={2.6} />
                {hasLongHair && <path d="M -34 -2 C -42 14, -40 34, -30 46 M 34 -2 C 40 14, 38 30, 28 42" fill="none" stroke={hairFill} strokeWidth={6} strokeLinecap="round" />}
                <path d="M -22 -24 Q -4 -31 14 -27" fill="none" stroke={hairStrand} strokeWidth={1.8} />
              </g>
            ) : (
              <g>
                <path d="M -34 -4 C -36 -34, -18 -38, 0 -38 C 18 -38, 36 -34, 34 -4 Q 22 -18, 10 -12 Q 0 -22, -12 -10 Q -24 -18, -34 -4 Z" fill={hairFill} stroke={INK} strokeWidth={2.6} />
                <path d="M -20 -24 Q 0 -31 18 -25" fill="none" stroke={hairStrand} strokeWidth={1.8} />
              </g>
            )}

            {/* White mourning headband (khăn tang) if wearing ao_tang */}
            {outfit === "ao_tang" && (
              <g>
                <path d="M -33 -12 Q 0 -20 33 -12 L 32 -4 Q 0 -11 -32 -4 Z" fill="#F1ECE1" stroke={INK} strokeWidth={2.2} />
                <path d="M -31 -8 L -42 18 M -27 -6 L -34 22" stroke="#E7DFCE" strokeWidth={4.5} />
              </g>
            )}

            {/* Eyes & mouth: panicked gasping when struggling, squeezed shut when stepping off, hollow eerie when dead */}
            {isStruggling ? (
              <>
                <circle cx={-11} cy={1} r={5.8} fill="#FFFDF9" stroke={INK} strokeWidth={2.2} />
                <circle cx={11} cy={1} r={5.8} fill="#FFFDF9" stroke={INK} strokeWidth={2.2} />
                <circle cx={-11} cy={1} r={3.1} fill={INK} stroke="none" />
                <circle cx={11} cy={1} r={3.1} fill={INK} stroke="none" />
                <circle cx={-12} cy={0} r={1.0} fill="#FFFFFF" stroke="none" />
                <circle cx={10} cy={0} r={1.0} fill="#FFFFFF" stroke="none" />
                <path d="M -18 -9 Q -11 -13 -5 -8 M 5 -8 Q 11 -13 18 -9" fill="none" stroke={INK} strokeWidth={2.2} />
                <path d="M 24 -12 Q 28 -4 25 2 Q 21 -4 24 -12 Z" fill="#93C5FD" stroke="#2563EB" strokeWidth={1.2} />
                <ellipse cx={0} cy={17} rx={7.5} ry={talkMouthRy} fill="#4A1824" stroke={INK} strokeWidth={2.4} />
              </>
            ) : isLivingHang ? (
              <>
                <path d="M -16 1 Q -11 6 -6 1 M 6 1 Q 11 6 16 1" fill="none" stroke={INK} strokeWidth={2.6} />
                <path d="M -8 17 Q 0 13 8 17" fill="none" stroke={INK} strokeWidth={2.4} />
              </>
            ) : (
              <>
                <ellipse cx={-11} cy={2} rx={5.5} ry={4.2} fill="#1F2430" stroke="none" />
                <ellipse cx={11} cy={2} rx={5.5} ry={4.2} fill="#1F2430" stroke="none" />
                <circle cx={-11} cy={1} r={1.6} fill="#CBD5E1" stroke="none" />
                <circle cx={11} cy={1} r={1.6} fill="#CBD5E1" stroke="none" />
                <ellipse cx={0} cy={16} rx={6} ry={talkMouthRy} fill="#3B1F2B" stroke="#1E1B24" strokeWidth={2.4} />
              </>
            )}

            {/* Elder grandpa white mustache & goatee */}
            {isElder && gender !== "f" && (
              <g>
                <path d="M -13 11 Q -6 7 0 10 Q 6 7 13 11" fill="none" stroke={hairFill} strokeWidth={3.5} />
                <path d="M -6 24 L 0 36 L 6 24 Z" fill={hairFill} stroke={INK} strokeWidth={1.8} />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  }

  if (pose === "lie_bed" || pose === "sit_bed" || pose === "dead_bed" || pose === "lie_ground") {
    const isGround = pose === "lie_ground";
    const isDead = pose === "dead_bed" || (isGround && !["sleepy", "angry", "happy", "scheming", "confused", "cry"].includes(mood)) || mood === "dead"; // on the ground + "sleepy" = unconscious; angry / happy / scheming / confused / cry = held down, awake
    // Living sleepers breathe steadily; dead bodies are 100% motionless (zero breathing!)
    const breath = isDead ? 0 : Math.sin(f * 0.085) * 3.0;
    // faces: dead = pallid skin + sunken hollow X-eyes + slack parted mouth; asleep = warm skin + curved eyelids + Zzz; shock = eyes wide + O mouth
    const shock = !isDead && mood === "shock";
    const upright = !isDead && !isGround && (pose === "sit_bed" || shock); // startled = bolt upright
    const asleep = !awake && !isDead && !upright && !talking && (mood === "sad" || mood === "serious" || mood === "sleepy");
    const crying = !isDead && upright && mood === "sad";
    const lips = talking && !isDead ? 2 + Math.abs(Math.sin(f * 0.55)) * 5.5 : 0;
    const smile = !isDead && (mood === "happy" || mood === "celebrate" || mood === "idea" || mood === "cool");
    const hairFill = age === "elder" ? "#EBE6DC" : "#241812";
    const hairStrand = age === "elder" ? "#B8AFA2" : "#3E2E26";
    const hairStroke = age === "elder" ? "#7A7268" : INK;
    const faceSkin = isDead ? "#CFD6DF" : SKIN;
    const faceShade = isDead ? "#B2BCC9" : SKIN_SHADE;
    // Calibrated 1:1 to standing/sitting Stickman (230u tall, r=42 head, 74u torso, 70u legs, 16/12 limbs).
    // Slight optical-balance headR (35-36) & compact 256u mattress keep lying characters identical in visual mass to standing/sitting cast!
    const ageK = look ? AGE_SCALE[age] : 1;
    const HX = isGround ? -68 : -78;
    const HY = isGround ? -34 : -82;
    const headR = isGround ? 36 : 35;
    const headHair = extraHair ? hairFront(extraHair, {...hairColours(age === "elder", gender === "f", age === "middle"), side: false, hatOn: false}) : null;
    const headTilt = isDead ? (isGround ? -14 : -10) : 0;
    const lieClipId = `lie-head-clip-${seed}-${Math.round(x)}-${Math.round(y)}`;
    const renderLieHand = (cx: number, cy: number, angDeg: number, fill: string) => (
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${angDeg.toFixed(1)})`}>
        <path d="M -5.5 -5 C -2 -7.8, 7.5 -6.5, 9 0 C 9.5 6, 2 7.8, -5 5.5 C -7.8 3.6, -7.8 -2.8, -5.5 -5 Z" fill={fill} stroke={INK} strokeWidth={2.7} strokeLinejoin="round" />
        <ellipse cx={-1} cy={-5.8} rx={3.8} ry={2.5} transform="rotate(-18 -1 -5.8)" fill={fill} stroke={INK} strokeWidth={2.2} />
      </g>
    );
    const renderLieCuff = (cx: number, cy: number, angDeg: number, fill: string) => (
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${angDeg.toFixed(1)})`}>
        <rect x={-3} y={-7.2} width={6} height={14.4} rx={2.2} fill={fill} stroke={INK} strokeWidth={2.2} />
      </g>
    );
    const face = (
      <g transform={headTilt ? `rotate(${headTilt} ${HX} ${HY})` : undefined}>
        <defs>
          <clipPath id={lieClipId}>
            <circle cx={HX} cy={HY} r={headR - 0.8} />
          </clipPath>
        </defs>
        {/* hair behind the head (long hair spread on the pillow, Grandma's coiled low bun with wooden hairpin) */}
        {headHair?.[0] ? <g transform={`translate(${HX} ${HY}) scale(${headR / 42})`}>{headHair[0]}</g> : null}
        {!extraHair && gender === "f" ? (
          <path d={`M ${HX - 38} ${HY + 16} Q ${HX - 46} ${HY - 34} ${HX} ${HY - 38} Q ${HX + 45} ${HY - 34} ${HX + 34} ${HY + 20} Q ${HX + 4} ${HY + 34} ${HX - 38} ${HY + 16} Z`} fill={hairFill} stroke={hairStroke} strokeWidth={3} />
        ) : null}
        {!extraHair && gender === "f" && age === "elder" ? (
          <g>
            <path d={`M ${HX - 46} ${HY - 16} L ${HX - 24} ${HY + 10}`} stroke="#5C3824" strokeWidth={3.2} strokeLinecap="round" />
            <circle cx={HX - 47} cy={HY - 17} r={3} fill="#8C5230" stroke={INK} strokeWidth={1.5} />
            <ellipse cx={HX - 34} cy={HY - 2} rx={12.5} ry={13.5} fill={hairFill} stroke={hairStroke} strokeWidth={2.4} />
            <path d={`M ${HX - 41} ${HY - 6} Q ${HX - 34} ${HY - 10} ${HX - 27} ${HY - 4} M ${HX - 40} ${HY + 3} Q ${HX - 34} ${HY + 6} ${HX - 27} ${HY + 2}`} fill="none" stroke={hairStrand} strokeWidth={1.7} />
          </g>
        ) : null}
        {/* Subtle ears */}
        <ellipse cx={HX - headR + 1} cy={HY + 4} rx={5.2} ry={7.8} fill={faceSkin} stroke={INK} strokeWidth={2.6} />
        <ellipse cx={HX + headR - 1} cy={HY + 4} rx={5.2} ry={7.8} fill={faceSkin} stroke={INK} strokeWidth={2.6} />
        {/* Warm sculpted storybook head with soft crescent lower-side shadow */}
        <circle cx={HX} cy={HY} r={headR} fill={faceSkin} stroke="none" />
        <path
          clipPath={`url(#${lieClipId})`}
          d={`M ${HX - headR - 2} ${HY - 8} C ${HX - headR + 10} ${HY + 14}, ${HX - 8} ${HY + headR - 8}, ${HX + headR} ${HY + headR - 14} L ${HX + headR} ${HY + headR + 6} L ${HX - headR - 2} ${HY + headR + 6} Z`}
          fill={faceShade}
          opacity={0.42}
          stroke="none"
        />
        <circle cx={HX} cy={HY} r={headR} fill="none" stroke={INK} strokeWidth={3.6} />
        {/* Warm rosy cheeks when sleeping/living vs cold ashen eye-hollows when dead */}
        {!isDead ? (
          <>
            <ellipse cx={HX - 17} cy={HY + 8} rx={5.6} ry={3.2} fill="#EA8F88" opacity={asleep ? (eerie ? 0.3 : 0.45) : (eerie ? 0.2 : 0.32)} stroke="none" />
            <ellipse cx={HX + 17} cy={HY + 8} rx={5.6} ry={3.2} fill="#EA8F88" opacity={asleep ? (eerie ? 0.3 : 0.45) : (eerie ? 0.2 : 0.32)} stroke="none" />
          </>
        ) : (
          <>
            <ellipse cx={HX - 11} cy={HY + 2} rx={8.5} ry={6.2} fill="#94A3B8" opacity={0.45} stroke="none" />
            <ellipse cx={HX + 11} cy={HY + 2} rx={8.5} ry={6.2} fill="#94A3B8" opacity={0.45} stroke="none" />
          </>
        )}
        {/* Minimalist storybook nose hint */}
        <path d={`M ${HX - 1.5} ${HY + 5.5} Q ${HX + 1.8} ${HY + 7.8} ${HX - 0.8} ${HY + 9.4}`} fill="none" stroke={isDead ? "#64748B" : "#9E7858"} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
        {headHair?.[1] ? (
          <g transform={`translate(${HX} ${HY}) scale(${headR / 42})`}>{headHair[1]}</g>
        ) : (
          <path d={`M ${HX - 33} ${HY - 5} Q ${HX - 25} ${HY - 34} ${HX + 2} ${HY - 33} Q ${HX + 29} ${HY - 32} ${HX + 33} ${HY - 7} Q ${HX + 16} ${HY - 21} ${HX - 2} ${HY - 20} Q ${HX - 22} ${HY - 19} ${HX - 33} ${HY - 5} Z`} fill={hairFill} stroke={hairStroke} strokeWidth={2.6} />
        )}
        {/* eyes + brows: DEAD = hollow sockets + lifeless X-slits; ASLEEP = calm relaxed lashes; AWAKE = storybook eyes with eyelid arch & double catchlights */}
        {[HX - 11, HX + 11].map((ex) => {
          const isLeft = ex < HX;
          const browStroke = age === "elder" ? "#9B9388" : INK;
          return isDead ? (
            <g key={ex}>
              <path d={`M ${ex - 5} ${HY - 3.5} L ${ex + 5} ${HY + 5.5} M ${ex + 5} ${HY - 3.5} L ${ex - 5} ${HY + 5.5}`} fill="none" stroke="#1E2430" strokeWidth={3.1} strokeLinecap="round" />
              <path d={`M ${ex - 6} ${HY - 10} L ${ex + 6} ${HY - 10}`} fill="none" stroke="#475569" strokeWidth={2.1} opacity={0.75} />
            </g>
          ) : asleep ? (
            <g key={ex}>
              <path d={`M ${ex - 6.2} ${HY + 1} q 6.2 5.2 12.4 0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
              {gender === "f" && <path d={`M ${isLeft ? ex - 6.2 : ex + 6.2} ${HY + 1} l ${isLeft ? -2.4 : 2.4} 1.4`} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />}
              <path d={`M ${ex - 5.2} ${HY - 9} q 5.2 -2.2 10.4 0`} fill="none" stroke={browStroke} strokeWidth={age === "elder" ? 2.8 : 2.2} opacity={0.85} />
            </g>
          ) : (
            <g key={ex}>
              {awake ? <ellipse cx={ex} cy={HY - 0.5} rx={6.8} ry={7.2} fill="#FFFFFF" stroke={INK} strokeWidth={2} /> : null}
              <ellipse cx={ex} cy={awake ? HY - 2 : HY} rx={4.1} ry={4.5} fill={INK} stroke="none" />
              <path d={`M ${ex - 5.2} ${HY - 2.6} Q ${ex} ${HY - 6.4} ${ex + 5.2} ${HY - 2.6}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
              {gender === "f" && <path d={`M ${isLeft ? ex - 5.2 : ex + 5.2} ${HY - 2.6} l ${isLeft ? -2.2 : 2.2} -1.4`} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />}
              <circle cx={ex - 1.3} cy={HY - 1.5} r={1.3} fill="#FFFFFF" stroke="none" />
              <circle cx={ex + 1.4} cy={HY + 1.4} r={0.7} fill="#FFFFFF" opacity={0.8} stroke="none" />
              {crying ? <path d={`M ${ex} ${HY + 7} q 4.5 ${7 + (f % 20) * 0.32} 0 ${10 + (f % 20) * 0.32} q -4.5 -3 0 -${10 + (f % 20) * 0.32} Z`} fill="#BFE3F5" stroke={INK} strokeWidth={1.5} /> : null}
              <path d={shock || crying ? (isLeft ? `M ${ex - 6.5} ${HY - 11} L ${ex + 5.5} ${HY - 15.5}` : `M ${ex - 5.5} ${HY - 15.5} L ${ex + 6.5} ${HY - 11}`) : `M ${ex - 6.2} ${HY - 10.8} q 6.2 -2.6 12.4 0`} fill="none" stroke={browStroke} strokeWidth={age === "elder" ? 3.2 : 2.6} />
            </g>
          );
        })}
        {/* Subtle elder laugh lines */}
        {age === "elder" && !isDead && (
          <g fill="none" stroke="#9B7A62" strokeWidth={1.2} opacity={0.55}>
            <path d={`M ${HX - 19} ${HY + 1} l -3.2 1.8 M ${HX + 19} ${HY + 1} l 3.2 1.8`} />
          </g>
        )}
        {/* mouth: DEAD = slack lifeless half-open oval; ASLEEP = relaxed calm small line/curve */}
        {isDead ? (
          <ellipse cx={HX + 1} cy={HY + 17} rx={5.6} ry={3.6} fill="#3F3640" stroke="#1E2430" strokeWidth={2.5} />
        ) : talking && !asleep ? (
          <ellipse cx={HX} cy={HY + 16.5} rx={age === "elder" && gender !== "f" ? 5.0 : 5.8} ry={age === "elder" && gender !== "f" ? Math.min(lips, 3.8) : lips} fill="#4A1E24" stroke={INK} strokeWidth={2.4} />
        ) : shock ? (
          <ellipse cx={HX} cy={HY + 16.5} rx={4.2} ry={age === "elder" && gender !== "f" ? 4.2 : 5} fill="#4A1E24" stroke={INK} strokeWidth={2.4} />
        ) : crying ? (
          <path d={`M ${HX - 6.5} ${HY + 18} Q ${HX} ${HY + 12} ${HX + 6.5} ${HY + 18}`} fill="none" stroke={INK} strokeWidth={2.8} />
        ) : asleep ? (
          <path d={`M ${HX - 4.2} ${HY + 15.5} Q ${HX} ${HY + 18.2} ${HX + 4.2} ${HY + 15.5}`} fill="none" stroke={INK} strokeWidth={2.6} />
        ) : smile ? (
          <path d={`M ${HX - 7.5} ${HY + 14} Q ${HX} ${HY + 19.5} ${HX + 7.5} ${HY + 14}`} fill="none" stroke={INK} strokeWidth={3} />
        ) : (
          <path d={`M ${HX - 6} ${HY + 15.5} Q ${HX} ${HY + 16.5} ${HX + 6} ${HY + 15.5}`} fill="none" stroke={INK} strokeWidth={2.8} />
        )}
        {/* Grandpa's synced parted twin-wing silver mustache + sleek tapered chin goatee (cleanly separated from mouth!) */}
        {age === "elder" && gender !== "f" ? (
          <g>
            <path
              d={`M ${HX - 0.5} ${HY + 9.2} C ${HX - 4.5} ${HY + 8.0}, ${HX - 10.5} ${HY + 10.0}, ${HX - 13.5} ${HY + 14.2} C ${HX - 9.5} ${HY + 14.6}, ${HX - 4.5} ${HY + 12.6}, ${HX - 0.5} ${HY + 11.4} Z`}
              fill="#DDD7CB"
              stroke="#5E554B"
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            <path
              d={`M ${HX + 0.5} ${HY + 9.2} C ${HX + 4.5} ${HY + 8.0}, ${HX + 10.5} ${HY + 10.0}, ${HX + 13.5} ${HY + 14.2} C ${HX + 9.5} ${HY + 14.6}, ${HX + 4.5} ${HY + 12.6}, ${HX + 0.5} ${HY + 11.4} Z`}
              fill="#DDD7CB"
              stroke="#5E554B"
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            <path
              d={`M ${HX - 5.2} ${HY + 23.0} Q ${HX} ${HY + 25.2} ${HX + 5.2} ${HY + 23.0} C ${HX + 5.2} ${HY + 31.0} ${HX + 2.5} ${HY + 36.2} ${HX} ${HY + 39.2} C ${HX - 2.5} ${HY + 36.2} ${HX - 5.2} ${HY + 31.0} ${HX - 5.2} ${HY + 23.0} Z`}
              fill="#E7E2D6"
              stroke="#6B6257"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          </g>
        ) : null}
      </g>
    );
    // Soft floating "z Z" indicator ONLY for peacefully sleeping living characters in bed (instant visual contrast vs dead!)
    const sleepZzz = asleep ? (
      <g stroke="none" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800}>
        {[0, 1, 2].map((zi) => {
          const cycle = ((f * 0.014 + zi * 0.33) % 1);
          const zx = HX + 20 + cycle * 30 + Math.sin(cycle * 5 + zi) * 4;
          const zy = HY - 36 - cycle * 48;
          const op = Math.sin(cycle * Math.PI) * 0.78;
          const sz = 12 + cycle * 10;
          return (
            <text
              key={zi}
              x={zx}
              y={zy}
              fontSize={sz}
              fill="#E2E8F0"
              stroke={INK}
              strokeWidth={2}
              paintOrder="stroke"
              opacity={op}
            >
              {zi === 2 ? "Z" : "z"}
            </text>
          );
        })}
      </g>
    ) : null;
    const jolt = ward ? 0 : Math.sin(f * 0.45) * 1.1; // subtle tremble after jolt awake
    const sitUp = (
      <g transform={`translate(${jolt} 0)`}>
        {ward && <path d="M -112 -44 L -124 -140 Q -122 -152 -108 -148 L -74 -48 Z" fill="#F8FAFC" stroke={INK} strokeWidth={3.2} />}
        {/* upper body risen from the pillow (matched to standing torso width + warm 2-tone cel-shading) */}
        <path d="M -82 -102 Q -62 -116 -44 -102 L -24 -46 L -82 -46 Z" fill={SLEEVE} stroke={INK} strokeWidth={3.5} />
        <path d="M -82 -102 Q -70 -108 -62 -98 L -58 -46 L -82 -46 Z" fill="rgba(22, 12, 8, 0.18)" stroke="none" />
        <g transform="translate(18 -56)">{face}</g>
        {/* blanket still over the legs */}
        <path d="M -52 -58 Q -28 -72 4 -70 Q 48 -67 84 -64 Q 102 -70 114 -60 Q 124 -52 124 -44 L -60 -42 Z" fill={ward ? "#8FB4C7" : "#7C3F3F"} stroke={INK} strokeWidth={3.5} />
        <path d="M -38 -62 Q 4 -64 76 -58" fill="none" stroke={ward ? "#B5D0DD" : "#9B5555"} strokeWidth={3.5} />
        {/* both hands clutch the blanket up to the chest */}
        <g>
          <path d="M -76 -94 Q -78 -66 -50 -66" fill="none" stroke={INK} strokeWidth={15} />
          <path d="M -76 -94 Q -78 -66 -50 -66" fill="none" stroke={SLEEVE_BACK} strokeWidth={11} />
          {renderLieCuff(-57, -66, 0, SLEEVE_CUFF_BACK)}
          {renderLieHand(-48, -66, 0, mixHex(SKIN, "#241A16", 0.08))}
        </g>
        <g>
          <path d="M -48 -94 Q -28 -80 -36 -65" fill="none" stroke={INK} strokeWidth={15} />
          <path d="M -48 -94 Q -28 -80 -36 -65" fill="none" stroke={SLEEVE} strokeWidth={11} />
          {renderLieCuff(-34, -71, 112, SLEEVE_CUFF)}
          {renderLieHand(-36, -64, 112, SKIN)}
        </g>
        {armCast && (
          <g fill="none">
            <path d="M -76 -74 L -34 -80" stroke={INK} strokeWidth={22} />
            <path d="M -76 -74 L -34 -80" stroke="#F8FAFC" strokeWidth={17.5} />
            <path d="M -56 -106 L -46 -82" stroke="#5B7FA3" strokeWidth={5} />
            {renderLieHand(-22, -82, -8, SKIN)}
          </g>
        )}
        {/* cold sweat */}
        <path opacity={ward ? 0 : 1} d="M -30 -150 q 6 10 0 13 q -6 -4 0 -13 Z" fill="#BFE3F5" stroke={INK} strokeWidth={1.8} />
      </g>
    );
    if (pose === "lie_ground") {
      // Collapsed lifeless body on bare ground (Image 4 Row 3 Col 3 & Image 6 Row 3 Col 3):
      // Strictly calibrated 1:1 to standing Stickman + synced storybook hands, cuffs & rustic sandals/shoes!
      const limb = (d: string, fill: string, wOut = 15, wIn = 11) => (
        <>
          <path d={d} fill="none" stroke={INK} strokeWidth={wOut} />
          <path d={d} fill="none" stroke={fill} strokeWidth={wIn} />
        </>
      );
      const isLieSandal =
        EXTRA_SANDAL.has(outfit) ||
        outfit === "ao_ba_ba" ||
        outfit === "ao_va" ||
        outfit === "ao_nau_song" ||
        outfit === "ao_yem" ||
        outfit === "ao_tang" ||
        outfit === "ao_tho_cam" ||
        outfit === "ao_cham_nu" ||
        outfit === "ao_thay_mo" ||
        outfit === "ao_di_rung";
      const renderLieFoot = (cx: number, cy: number, angDeg: number, isBack: boolean) => {
        const fSkin = isBack ? mixHex(faceSkin, "#241A16", 0.12) : faceSkin;
        const sBody = isBack ? "#261E1B" : "#352B27";
        const sSole = isBack ? "#3A2519" : "#543624";
        return (
          <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${angDeg.toFixed(1)})`}>
            <path
              d="M -9 3 C -9 -4, -1 -6, 6 -3.5 C 11 -1.5, 11 3.5, 7.5 4 L -7.5 4 Q -9 4 -9 3 Z"
              fill={isLieSandal ? fSkin : sBody}
              stroke={INK}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {isLieSandal ? (
              <>
                <path d="M -2 -4.2 Q 3.2 -1 4.2 2.2" fill="none" stroke="#6E4830" strokeWidth={2.4} strokeLinecap="round" />
                <rect x={-9.5} y={1.8} width={19} height={3.2} rx={1.6} fill={sSole} stroke={INK} strokeWidth={1.6} />
              </>
            ) : (
              <rect x={-9.2} y={2} width={18.5} height={2.8} rx={1.4} fill="#5A4840" stroke={INK} strokeWidth={1.5} />
            )}
          </g>
        );
      };
      return (
        <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${dir * scale * ageK} ${scale * ageK})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={INK}>
          {/* Cold dark shadow pool under collapsed body */}
          <ellipse cx={-2} cy={3} rx={104} ry={13} fill="rgba(16, 12, 10, 0.36)" stroke="none" />
          {/* Far arm flung limp behind the shoulder onto the ground */}
          {limb("M -24 -38 Q -4 -54 20 -46", SLEEVE_BACK)}
          {renderLieCuff(14, -48, 16, SLEEVE_CUFF_BACK)}
          {renderLieHand(23, -45, 18, mixHex(faceSkin, "#241A16", 0.08))}
          {/* Relaxed supine legs (Image 6 Row 3 Col 3): slightly bent far knee & extended limp near leg with toes pointing naturally up! */}
          {limb("M 18 -26 L 52 -36 L 78 -11", PANTS_BACK, 18, 13.5)}
          {renderLieFoot(84, -8, -12, true)}
          {limb("M 18 -16 L 54 -13 L 86 -6", PANTS_C, 18, 13.5)}
          {renderLieFoot(93, -8, -74, false)}
          {/* Slumped flat torso (60u long, 32u thick — matches standing bean torso + warm cel-shading + context outfit details!) */}
          <path d="M -38 -39 Q -8 -45 22 -34 Q 27 -22 20 -9 Q -8 -4 -38 -9 Q -44 -23 -38 -39 Z" fill={SLEEVE} stroke={INK} strokeWidth={3.5} />
          <path d="M -37 -18 Q -8 -14 21 -18 Q 22 -12 20 -9 Q -8 -4 -38 -9 Q -41 -14 -37 -18 Z" fill="rgba(22, 12, 8, 0.18)" stroke="none" />
          {/* Supine outfit markings so corpses on the ground reflect their real story attire */}
          <g>
            {(outfit === "ao_ba_ba" || outfit === "ao_the" || outfit === "office_shirt" || (isExtraOutfit(outfit) && outfit !== "ao_tu_than" && outfit !== "ao_tap_de")) && (
              <>
                <line x1={-34} y1={-25} x2={18} y2={-22} stroke="rgba(18,12,8,0.36)" strokeWidth={1.8} />
                {[-20, -6, 8].map((bx) => (
                  <circle key={bx} cx={bx} cy={-24} r={2} fill={outfit === "office_shirt" ? "#FFFFFF" : "#E7DEC8"} stroke={INK} strokeWidth={1} />
                ))}
              </>
            )}
            {outfit === "ao_va" && (
              <>
                <rect x={-26} y={-34} width={13} height={10} rx={1.5} fill="#A89A7C" stroke="#3F3A33" strokeWidth={1.3} strokeDasharray="3 2" />
                <rect x={2} y={-24} width={13} height={10} rx={1.5} fill="#5E6B5A" stroke="#3F3A33" strokeWidth={1.3} strokeDasharray="3 2" />
              </>
            )}
            {outfit === "ao_tang" && <line x1={12} y1={-37} x2={10} y2={-8} stroke="#B8A57A" strokeWidth={4} />}
            {(outfit === "ao_tho_cam" || outfit === "ao_cham_nu" || outfit === "ao_thay_mo") && (
              <>
                <path d="M -34 -33 Q -22 -24 -34 -14" fill="none" stroke="#C93A3A" strokeWidth={4} />
                <path d="M -33 -32 Q -24 -24 -33 -15" fill="none" stroke="#E2E8F0" strokeWidth={2} />
                <line x1={12} y1={-36} x2={10} y2={-9} stroke="#B83232" strokeWidth={6} />
                <line x1={12} y1={-36} x2={10} y2={-9} stroke="#E2AC3E" strokeWidth={2} strokeDasharray="3 3" />
              </>
            )}
            {outfit === "ao_di_rung" && (
              <>
                <line x1={-32} y1={-35} x2={16} y2={-11} stroke="#8C6239" strokeWidth={5.5} />
                <line x1={-32} y1={-35} x2={16} y2={-11} stroke="#C99A5B" strokeWidth={1.8} strokeDasharray="4 4" />
              </>
            )}
            {outfit === "ao_cong_an" && (
              <>
                <rect x={-35} y={-38} width={10} height={5} rx={1} fill="#C62828" stroke="#F5C542" strokeWidth={1.1} />
                <line x1={14} y1={-36} x2={12} y2={-9} stroke="#2A1F17" strokeWidth={5} />
                <rect x={10} y={-26} width={6} height={7} rx={1} fill="#F5C542" stroke={INK} strokeWidth={1} />
              </>
            )}
            {outfit === "ao_can_bo" && (
              <>
                <rect x={-35} y={-38} width={10} height={5} rx={1} fill="#364A2E" stroke="#D4AF37" strokeWidth={1.1} />
                <line x1={14} y1={-36} x2={12} y2={-9} stroke="#4A321F" strokeWidth={5} />
              </>
            )}
            {outfit === "doctor_coat" && (
              <>
                <path d="M -37 -32 L -20 -24 L -37 -16 Z" fill="#2D8A8A" stroke={INK} strokeWidth={1.5} />
                <path d="M -10 -33 V -27 M -13 -30 H -7" stroke="#DC2626" strokeWidth={2} />
              </>
            )}
            {outfit === "suit" && (
              <polygon points="-36,-30 -12,-24 -36,-18" fill="#B91C1C" stroke={INK} strokeWidth={1.2} />
            )}
          </g>
          {/* Near arm collapsed limply along the flank onto the ground */}
          {limb("M -24 -28 Q -4 -8 24 -4", SLEEVE)}
          {renderLieCuff(18, -5, 10, SLEEVE_CUFF)}
          {renderLieHand(27, -3, 10, faceSkin)}
          {face}
          {/* Subtle cold faint mist wisps rising slowly in eerie/horror stories */}
          {eerie && [0, 1].map((wi) => {
            const c = (f * 0.012 + wi * 0.5) % 1;
            return (
              <path
                key={wi}
                d={`M ${-20 + wi * 38} ${-42 - c * 38} q ${7 * Math.sin(c * 5 + wi)} -14 0 -26`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth={3.2}
                opacity={Math.sin(c * Math.PI) * 0.24}
              />
            );
          })}
        </g>
      );
    }
    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={INK}>
        <ellipse cx={0} cy={5} rx={152} ry={12} fill="rgba(22, 14, 10, 0.34)" stroke="none" />
        {/* Wooden village bed calibrated 1:1 to a standing adult Stickman (284u frame, 256u mattress, waist/hip height) */}
        {(ward ? [-134, 122] : [-134, -96, 98, 122]).map((lx) => <rect key={lx} x={lx} y={-50} width={12} height={52} rx={3.5} fill={ward ? "#94A3B8" : "#5A3720"} strokeWidth={3.4} />)}
        <g transform="translate(0 -28)">
        <path d="M -144 4 L -144 -96 Q -144 -116 -130 -121 Q -122 -128 -114 -121 Q -105 -116 -105 -96 L -105 4 Z" fill={ward ? "#E2E8F0" : "#6B4226"} strokeWidth={3.5} />
        <rect x={-136} y={-99} width={23} height={35} rx={5} fill={ward ? "#CBD5E1" : "#5A3720"} strokeWidth={2.6} />
        <path d="M -130 -89 q 5.5 -7 11 0 q -5.5 7 -11 0 Z" fill={ward ? "#DC2626" : "#8B5A2B"} strokeWidth={1.8} />
        <path d="M 118 4 L 118 -62 Q 118 -75 130 -77 Q 142 -75 142 -62 L 142 4 Z" fill={ward ? "#E2E8F0" : "#6B4226"} strokeWidth={3.5} />
        <rect x={-136} y={-38} width={266} height={20} rx={5} fill={ward ? "#CBD5E1" : "#8B5A2B"} strokeWidth={3.5} />
        <path d="M -116 -28 H 108" stroke={ward ? "#94A3B8" : "#5A3720"} strokeWidth={2.5} />
        <rect x={-128} y={-52} width={254} height={15} rx={6} fill={ward ? "#F8FAFC" : "#C9A66B"} strokeWidth={3.1} />
        <ellipse cx={-84} cy={-59} rx={35} ry={13.5} fill="#EDE6D6" strokeWidth={3.1} />
        {/* the sleeper or dead body in bed — matched 1:1 (~212u total body length vs 230u standing height!) */}
        <g transform={ageK !== 1 ? `translate(-84 -52) scale(${ageK}) translate(84 52)` : undefined}>
          {upright ? sitUp : isDead ? (
            <>
              {/* DEAD IN BED: motionless, pale funerary sheet draped flat, one limp lifeless arm dangling off the bedside! */}
              {face}
              <path d="M -58 -52 Q -32 -72 10 -69 Q 56 -66 108 -60 Q 120 -54 122 -44 L -60 -42 Z" fill="#CBD5E1" stroke={INK} strokeWidth={3.5} />
              <path d="M -50 -54 Q -10 -62 42 -60 M -46 -48 Q 14 -54 94 -52" fill="none" stroke="#94A3B8" strokeWidth={2.6} />
              {/* Limp lifeless arm hanging straight down off the edge of the bed (15/11 strokes + cuff + sculpted limp hand!) */}
              <path d="M -38 -54 Q -26 -30 -31 12" fill="none" stroke={INK} strokeWidth={15} />
              <path d="M -38 -54 Q -26 -30 -31 12" fill="none" stroke={SLEEVE} strokeWidth={11} />
              {renderLieCuff(-30.5, 6, 96, SLEEVE_CUFF)}
              {renderLieHand(-31.5, 16, 98, faceSkin)}
            </>
          ) : awake && awake !== "quilt" ? (
            <>
              {/* AWAKE, LYING: on the back with open eyes, one arm folded under the head, chest free, blanket only over the legs */}
              <g fill="none">
                <path d="M -46 -66 L -34 -122 L -74 -116" stroke={INK} strokeWidth={16} />
                <path d="M -46 -66 L -34 -122 L -74 -116" stroke={SLEEVE_BACK} strokeWidth={11} />
              </g>
              {face}
              <path d={`M -56 -50 Q -56 ${-80 - breath * 0.6} -32 ${-82 - breath * 0.6} Q 4 ${-82 - breath * 0.6} 30 -72 L 32 -46 Z`} fill={SLEEVE} stroke={INK} strokeWidth={3.5} />
              <path d={`M 8 -48 Q 8 -76 34 -76 Q 62 -74 82 -66 Q 98 -73 111 -63 Q 122 -54 123 -44 L 6 -42 Z`} fill={ward ? "#8FB4C7" : "#7C3F3F"} stroke={INK} strokeWidth={3.5} />
              <path d="M 22 -64 Q 46 -68 74 -60" fill="none" stroke={ward ? "#B5D0DD" : "#A86060"} strokeWidth={3.5} />
              {awake === "brow" ? (
                <g>
                  <path d="M -40 -70 L -22 -100 L -62 -104" fill="none" stroke={INK} strokeWidth={15} />
                  <path d="M -40 -70 L -22 -100 L -62 -104" fill="none" stroke={SLEEVE} strokeWidth={11} />
                  {renderLieCuff(-66, -104, 184, SLEEVE_CUFF)}
                  {renderLieHand(-76, -104, 184, SKIN)}
                </g>
              ) : (
                <g>
                  <path d={`M -40 -72 L -20 ${-58 - breath * 0.4} L 2 ${-70 - breath * 0.6}`} fill="none" stroke={INK} strokeWidth={15} />
                  <path d={`M -40 -72 L -20 ${-58 - breath * 0.4} L 2 ${-70 - breath * 0.6}`} fill="none" stroke={SLEEVE} strokeWidth={11} />
                  {renderLieCuff(4, -71 - breath * 0.6, -26, SLEEVE_CUFF)}
                  {renderLieHand(13, -74 - breath * 0.6, -20, SKIN)}
                </g>
              )}
            </>
          ) : (
            <>
              {/* LIVING SLEEPER IN BED: warm maroon blanket tucked snugly, steady breathing rise/fall, hand on quilt, floating Z z z */}
              {face}
              <path d={`M -58 -52 Q -45 ${-84 - breath} -8 ${-78 - breath} Q 36 ${-73 - breath} 76 -66 Q 94 -74 110 -63 Q 122 -54 123 -44 L -60 -42 Z`} fill={ward ? "#8FB4C7" : "#7C3F3F"} stroke={INK} strokeWidth={3.5} />
              <path d={`M -44 -56 Q -31 ${-75 - breath} -14 ${-68 - breath}`} fill="none" stroke="#A86060" strokeWidth={4} />
              {renderLieCuff(-39, -58, 12, SLEEVE_CUFF)}
              {renderLieHand(-30, -57, 14, SKIN)}
              {sleepZzz}
            </>
          )}
        </g>
        </g>
      </g>
    );
  }

  if (pose === "kneel_back") {
    // Calm, reverent knelt bow seen from behind (Image 7 Row 2 Col 2 — synced warm INK & silver hair!)
    const p = 0.62 + Math.sin(f * 0.028 + seed) * 0.06;
    const mix = (a: number, b: number) => a + (b - a) * p;
    const hair = age === "elder" ? "#EBE6DC" : "#241812";
    const hairLine = age === "elder" ? "#7A7268" : INK;
    const shoulderY = mix(-104, -58);
    const shoulderW = mix(30, 40);
    const headY = mix(-140, -66);
    const headR = mix(37, 29); // farther away when bowed
    const elbowX = mix(52, 50);
    const elbowY = mix(-92, -34);
    const handX = mix(12, 46);
    const handY = mix(-128, -12);
    const arm = (sd: number) => `M ${sd * (shoulderW - 4)} ${shoulderY + 8} L ${sd * elbowX} ${elbowY} L ${sd * handX} ${handY}`;
    const arms = [-1, 1].map((sd) => (
      <g key={sd}>
        <path d={arm(sd)} fill="none" stroke={INK} strokeWidth={16} />
        <path d={arm(sd)} fill="none" stroke={SLEEVE} strokeWidth={11} />
        <circle cx={sd * handX} cy={handY} r={mix(0, 7.5)} fill={SKIN} stroke={INK} strokeWidth={mix(0, 2.8)} />
      </g>
    ));
    const ears = (
      <>
        {[-1, 1].map((sd) => (
          <ellipse key={sd} cx={sd * 42} cy={6} rx={7} ry={10} fill={SKIN} stroke={INK} strokeWidth={3} />
        ))}
      </>
    );
    // the same hair as seen from the front: ba chỏm is a shaved head with three tufts, not a dark ball of hair
    const head = extraHair ? (
      <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
        <circle cx={0} cy={0} r={42} fill={SKIN} stroke={INK} strokeWidth={4} />
        {hairBack(extraHair, hairCtx(false), ((shoulderY - headY) * 42) / headR, ears)}
      </g>
    ) : (
      <g>
        {hat !== "khan_mo_qua" && <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>{ears}</g>}
        <circle cx={0} cy={headY} r={headR} fill={hair} stroke={hairLine} strokeWidth={3.4} />
        {gender === "f" ? (
          <g>
            {age === "elder" && (
              <>
                <path d={`M ${-headR * 0.56} ${headY + headR * 0.25} L ${headR * 0.56} ${headY - headR * 0.05}`} stroke="#5C3824" strokeWidth={3.2} strokeLinecap="round" />
                <circle cx={headR * 0.6} cy={headY - headR * 0.07} r={3} fill="#8C5230" stroke={INK} strokeWidth={1.5} />
              </>
            )}
            <circle cx={0} cy={headY + (age === "elder" ? headR * 0.14 : -headR * 0.2)} r={headR * 0.4} fill={hair} stroke={hairLine} strokeWidth={2.4} />
          </g>
        ) : age === "child" ? (
          <path d={`M -7 ${headY - headR + 2} q 5 -18 14 -12 q -4 3 -2 12 Z`} fill={hair} stroke={hairLine} strokeWidth={2.4} />
        ) : null}
      </g>
    );
    // headwear seen from behind (the head is drawn on its own here, so the hat must be too)
    const hatBack =
      isExtraHat(hat) ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <ExtraHatArt hat={hat} ink={INK} seed={colorSeed} back />
        </g>
      ) : hat === "khan_dong" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -42 -12 Q -44 -48 0 -50 Q 44 -48 42 -12 Q 0 -4 -42 -12 Z" fill="#1F2430" stroke={INK} strokeWidth={3.4} />
          <path d="M -40 -22 Q 0 -14 40 -22 M -38 -33 Q 0 -26 38 -33 M -30 -43 Q 0 -38 30 -43" fill="none" stroke="#3A4152" strokeWidth={2.4} />
        </g>
      ) : hat === "non_la" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -70 -6 L 0 -70 L 70 -6 Q 0 6 -70 -6 Z" fill="#E8C77A" stroke={INK} strokeWidth={3.4} />
          <path d="M -40 -30 L 40 -30 M -20 -50 L 20 -50" stroke="#C9A24E" strokeWidth={2.4} />
        </g>
      ) : hat === "scholar" || hat === "official" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -40 -14 Q -42 -52 0 -54 Q 42 -52 40 -14 Z" fill="#111827" stroke={INK} strokeWidth={3.4} />
          {hat === "official" ? <path d="M -40 -26 L -78 -34 M 40 -26 L 78 -34" stroke="#111827" strokeWidth={9} strokeLinecap="round" /> : null}
        </g>
      ) : hat === "khan_piau" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -43 -12 C -46 -46, -24 -54, 0 -54 C 24 -54, 46 -46, 43 -12 Q 0 -4 -43 -12 Z" fill="#1E293B" stroke={INK} strokeWidth={3.4} />
          <path d="M -41 -22 Q 0 -14 41 -22" fill="none" stroke="#C93A3A" strokeWidth={5} />
          <path d="M -39 -29 Q 0 -22 39 -29" fill="none" stroke="#E2AC3E" strokeWidth={2.5} strokeDasharray="5 4" />
        </g>
      ) : hat === "khan_dao" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -42 -12 C -48 -54, -26 -64, 0 -64 C 26 -64, 48 -54, 42 -12 Q 0 -4 -42 -12 Z" fill="#A82424" stroke={INK} strokeWidth={3.4} />
          <path d="M -40 -22 Q 0 -14 40 -22" fill="none" stroke="#1E293B" strokeWidth={5} />
          <path d="M -18 -12 L -22 14 M 18 -12 L 22 14" stroke="#C93A3A" strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : hat === "khan_ran_rung" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -42 -18 Q 0 -12 42 -18 L 41 -28 Q 0 -22 -41 -28 Z" fill="#8C2828" stroke={INK} strokeWidth={2.8} />
          <path d="M -4 -18 L -14 8 M 4 -18 L 14 8" stroke="#8C2828" strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : hat === "mu_coi" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -56 -10 Q 0 0 56 -10 Q 48 -20 40 -22 C 36 -54, -36 -54, -40 -22 Q -48 -20 -56 -10 Z" fill="#4E6642" stroke={INK} strokeWidth={3.4} />
          <path d="M -41 -20 Q 0 -14 41 -20" fill="none" stroke="#2D3D26" strokeWidth={4} />
        </g>
      ) : hat === "mu_kepi" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -44 -20 L -50 -46 Q 0 -58 50 -46 L 44 -20 Z" fill="#476B4C" stroke={INK} strokeWidth={3.4} />
          <path d="M -44 -20 Q 0 -14 44 -20 L 44 -28 Q 0 -22 -44 -28 Z" fill="#B92A2A" stroke={INK} strokeWidth={2.4} />
        </g>
      ) : cleanCustomHatSvg ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`} dangerouslySetInnerHTML={{__html: cleanCustomHatSvg}} />
      ) : null;
    const torso = (
      <path
        d={`M -30 -34 C -40 ${mix(-70, -52)}, ${-shoulderW - 6} ${shoulderY + 14}, ${-shoulderW} ${shoulderY} Q 0 ${shoulderY - mix(10, 26)} ${shoulderW} ${shoulderY} C ${shoulderW + 6} ${shoulderY + 14}, 40 ${mix(-70, -52)}, 30 -34 Z`}
        fill={SLEEVE}
        stroke={INK}
        strokeWidth={3.5}
      />
    );
    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale * (look ? AGE_SCALE[age] : 1)})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx={0} cy={4} rx={mix(50, 62)} ry={10} fill="rgba(22, 14, 10, 0.3)" />
        {/* once bowed, the head and hands are beyond the back: draw them first so the back covers them */}
        {p > 0.45 ? (
          <>
            {arms}
            {head}
            {hatBack}
            {torso}
          </>
        ) : (
          <>
            {torso}
            {arms}
            {head}
            {hatBack}
          </>
        )}
        {/* folded legs, hips resting on the heels, soles turned up */}
        <path d="M -42 -4 C -50 -30, -30 -44, 0 -40 C 30 -44, 50 -30, 42 -4 Q 0 -16 -42 -4 Z" fill={PANTS_C} stroke={INK} strokeWidth={3.5} />
        <path d="M 0 -38 L 0 -14" stroke={INK} strokeWidth={2.4} />
        {[-1, 1].map((sd) => (
          <ellipse key={sd} cx={sd * 21} cy={-3} rx={13} ry={7.5} fill={SKIN} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    );
  }

  // motion clips: the foot sits at a right angle to the shin (toes forward); kneeling → the foot lies flat behind
  const footOval = (knee: [number, number] | undefined, fx: number, fy: number, off: number) => {
    if (frontal) return {cx: fx + Math.sign(fx || 1) * 4, cy: fy + 1, rot: 0, flat: true};
    if (!customRig?.joints || !knee) return null;
    const dx = fx - knee[0];
    const dy = fy - knee[1];
    const l = Math.hypot(dx, dy) || 1;
    if (knee[1] > -16 && dx < -4) return {cx: fx - 3, cy: fy + 2.5, rot: 0, flat: true}; // kneeling/prone: tucked foot flat behind ankle
    let ang = (Math.atan2(-dx / l, dy / l) * 180) / Math.PI; // 0 = level, toes forward
    ang = Math.max(-35, Math.min(35, ang));
    const r = (ang * Math.PI) / 180;
    return {cx: fx + Math.cos(r) * off, cy: fy + 2 + Math.sin(r) * off, rot: ang, flat: false};
  };
  const lFootO = footOval(customRig?.lKnee, lFootX, lFootY, 5);
  const rFootO = footOval(customRig?.rKnee, rFootX, rFootY, 6);

  // shorts: follow the leg curve from the hip to just above the knee (≈ 45 % of the leg)
  const shortsPath = (a: [number, number], c: [number, number], b: [number, number]) => {
    const pt = (t: number) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
    return [0, 0.11, 0.22, 0.33, 0.45].map((t, i) => `${i ? "L" : "M"} ${pt(t).map((v) => v.toFixed(1)).join(" ")}`).join(" ");
  };
  // sitting / kneeling in a long skirt: the cloth covers the legs down to the ankle, never bare thighs
  const seatedSkirt = look && bottom === "long_skirt" && isSeated;
  // back view: long-haired women's hair is drawn AFTER the arms (it falls over the shoulders and upper arms)
  const longBackHair = view === "back" && hat !== "khan_mo_qua" && (extraHair ? extraHair === "long" : gender === "f" && age !== "elder" && age !== "child");
          const backHair = view !== "back" || hat === "khan_mo_qua" ? null : (() => {
    // seen from behind (picture-book style). Same colours as the front hair.
    const grey = age === "elder";
    const f = gender === "f";
    const hairC = grey ? (f ? "#EBE6DC" : "#DFDAD0") : (!f && age !== "child") || (f && age === "child") ? "#1E1918" : "#2E1F18";
    const lineC = grey ? "#4A4139" : INK;
    const strand = grey ? "#BCB3A4" : hairC === "#1E1918" ? "#3E3633" : "#543C30";
    const ears = (
      <>
        <ellipse cx={-42} cy={6} rx={6.8} ry={9.4} fill={color} stroke={INK} strokeWidth={2.6} />
        <ellipse cx={42} cy={6} rx={6.8} ry={9.4} fill={color} stroke={INK} strokeWidth={2.6} />
      </>
    );
    if (extraHair) return <g transform={`translate(${headX} ${headY})`}>{hairBack(extraHair, hairCtx(false), shY - headY, ears)}</g>;
    return (
      <g transform={`translate(${headX} ${headY})`}>
        {f && !grey && age !== "child" ? (
          // woman: thick hair from the crown falling past the shoulders, it covers the ears; bun on top
          <>
            <path
              d={`M -46 -6 C -50 -46, -26 -54, 0 -54 C 26 -54, 50 -46, 46 -6 C 48 18, 44 ${shY - headY}, 40 ${shY - headY + 28} Q 30 ${shY - headY + 38} 20 ${shY - headY + 32} Q 10 ${shY - headY + 40} 0 ${shY - headY + 34} Q -10 ${shY - headY + 40} -20 ${shY - headY + 32} Q -30 ${shY - headY + 38} -40 ${shY - headY + 28} C -44 ${shY - headY}, -48 18, -46 -6 Z`}
              fill={hairC}
              stroke={lineC}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path d={`M -26 -44 Q -32 0 -28 ${shY - headY + 24} M 0 -50 Q -2 0 0 ${shY - headY + 28} M 26 -44 Q 32 0 28 ${shY - headY + 24}`} fill="none" stroke={strand} strokeWidth={2.2} strokeLinecap="round" />
            <circle cx={0} cy={-52} r={13} fill={hairC} stroke={lineC} strokeWidth={2.6} />
          </>
        ) : f && grey ? (
          // grandma: warm silver hair combed smoothly back into a coiled low bun with a wooden hairpin
          <>
            {ears}
            <path d="M -44 2 C -48 -40, -24 -51, 0 -51 C 24 -51, 48 -40, 44 2 Q 40 24 0 28 Q -40 24 -44 2 Z" fill={hairC} stroke={lineC} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -34 -22 Q -18 -6 -8 8 M 0 -46 L 0 4 M 34 -22 Q 18 -6 8 8 M -22 -40 Q -10 -16 -4 4 M 22 -40 Q 10 -16 4 4" fill="none" stroke={strand} strokeWidth={2} strokeLinecap="round" />
            <path d="M -24 22 L 24 8" stroke="#5C3824" strokeWidth={3.6} strokeLinecap="round" />
            <circle cx={26} cy={7} r={3.5} fill="#8C5230" stroke={INK} strokeWidth={1.6} />
            <ellipse cx={0} cy={16} rx={17} ry={15.5} fill={hairC} stroke={lineC} strokeWidth={2.8} />
            <path d="M -10 12 Q 0 7 10 12 M -8 20 Q 0 17 8 20" fill="none" stroke={strand} strokeWidth={2} strokeLinecap="round" />
          </>
        ) : grey ? (
          // grandpa: smooth crown on top, soft gently arched silver hair wrapping the back & nape
          <>
            {ears}
            <path d="M -42 -2 C -38 -18, -22 -24, 0 -22 C 22 -24, 38 -18, 42 -2 C 42 14, 34 29, 20 33 Q 0 36 -20 33 C -34 29, -42 14, -42 -2 Z" fill={hairC} stroke={lineC} strokeWidth={2.6} strokeLinejoin="round" />
            <path d="M -28 -10 Q -24 10 -18 26 M -10 -14 Q -10 10 -8 29 M 10 -14 Q 10 10 8 29 M 28 -10 Q 24 10 18 26" fill="none" stroke={strand} strokeWidth={1.7} strokeLinecap="round" />
          </>
        ) : (
          // men / boys / little girls: hair to a soft wavy nape, ears showing
          <>
            {ears}
            <path d="M -44 4 C -48 -40, -24 -51, 0 -51 C 24 -51, 48 -40, 44 4 Q 42 22 32 30 Q 22 24 12 31 Q 0 26 -12 31 Q -22 24 -32 30 Q -42 22 -44 4 Z" fill={hairC} stroke={lineC} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -18 -40 Q -22 -14 -16 12 M 2 -46 Q 0 -16 2 14 M 20 -40 Q 24 -14 18 12" fill="none" stroke={strand} strokeWidth={2.2} strokeLinecap="round" />
            {f && age === "child" && [-1, 1].map((sd) => (
              <g key={sd}>
                <path d={`M ${sd * 30} 14 q ${sd * 8} 14 ${sd * 4} 30 q ${sd * -4} 10 ${sd * 2} 22`} fill="none" stroke={hairC} strokeWidth={10} strokeLinecap="round" />
                <circle cx={sd * 36} cy={68} r={4.5} fill="#C0392B" stroke="#111827" strokeWidth={1.6} />
              </g>
            ))}
          </>
        )}
      </g>
    );
  })();

  // motion clips bend the back: draw the torso upright (same spine length) and rotate it about the hip (`hipX`)
  const spineLen = Math.hypot(shX - hipX, shY - hipY);
  const torsoRot = customRig?.joints ? (Math.atan2(shX - hipX, hipY - shY) * 180) / Math.PI : 0;
  const torsoUp: [number, number] = customRig?.joints ? [0, hipY - spineLen] : [shX - hipX, shY];
  // bowing deeply or raising arms high near the head (motion clips): draw `frontArm` under the head so it never covers the eyes/face
  const armUnderHead =
    !!customRig?.joints &&
    (Math.abs(torsoRot) > 22 || (rHand[1] < shY - 36 && rHand[0] < shX + 18 && rHand[0] > shX - 44));
  // Dynamic ground contact shadow: shrinks & softens automatically whenever BOTH feet lift into airborne flight
  const minFootLift = Math.max(0, Math.min(-lFootY, -rFootY));
  // Kneeling / bowing / sitting on the floor (motion clips): ONLY for grounded floor-length robes & long skirts
  // (NEVER when airborne in leaps/jumps, NEVER for short knee skirts, and NEVER when knocked flat on back!).
  const drape = (() => {
    const isFloorLengthGarment = ROBES.has(outfit) || bottom === "long_skirt";
    if (!customRig?.joints || !isFloorLengthGarment || minFootLift > 6 || hipY < -62 || torsoRot < -35) return null;
    const len = Math.hypot(shX, shY - hipY) || 1;
    const u: [number, number] = [shX / len, (shY - hipY) / len]; // up the spine
    const n: [number, number] = [-u[1], u[0]]; // across the body (front = +x side when upright)
    const at = (k: number, w: number): [number, number] => [u[0] * k + n[0] * w, hipY + u[1] * k + n[1] * w];
    const pts = [customRig.lKnee, customRig.rKnee, customRig.lFoot, customRig.rFoot].filter(Boolean) as [number, number][];
    const xs = pts.map((q) => q[0]);
    const front = Math.max(...xs, 24) + 8;
    const back = Math.min(...xs, -24) - 6;
    const kneeTop = pts.length ? pts.slice(0, 2).reduce((a, b) => (b[1] < a[1] ? b : a)) : ([20, -20] as [number, number]);
    const wA = at(16, -26);
    const wB = at(16, 26);
    const frontW = wA[0] > wB[0] ? wA : wB;
    const backW = wA[0] > wB[0] ? wB : wA;
    const d = `M ${backW[0]} ${backW[1]} L ${frontW[0]} ${frontW[1]} Q ${Math.max(frontW[0], kneeTop[0]) + 10} ${Math.min(frontW[1], kneeTop[1]) - 6} ${front} -3 Q ${(front + back) / 2} 2 ${back} -3 Q ${back - 4} ${(backW[1] - 3) / 2} ${backW[0]} ${backW[1]} Z`;
    const edgeD = `M ${frontW[0]} ${frontW[1]} Q ${Math.max(frontW[0], kneeTop[0]) + 10} ${Math.min(frontW[1], kneeTop[1]) - 6} ${front} -3 Q ${(front + back) / 2} 2 ${back} -3 Q ${back - 4} ${(backW[1] - 3) / 2} ${backW[0]} ${backW[1]}`;
    const belt = [at(6, -27), at(6, 27)];
    return {d, edgeD, belt};
  })();
  // Refined story-mode helpers: tailored sleeve cuffs, sculpted warm mitten hands, and authentic Vietnamese footwear
  const renderSleeveCuff = (elbow: [number, number], hand: [number, number], cuffFill: string) => {
    if (!look) return null;
    const dx = hand[0] - elbow[0];
    const dy = hand[1] - elbow[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const ang = (Math.atan2(uy, ux) * 180) / Math.PI;
    const cx = hand[0] - ux * 7.5;
    const cy = hand[1] - uy * 7.5;
    return (
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
        <rect x={-3.2} y={-7.6} width={6.4} height={15.2} rx={2.5} fill={cuffFill} stroke={INK} strokeWidth={2.4} />
      </g>
    );
  };
  const renderStoryHand = (elbow: [number, number], hand: [number, number], isBack = false) => {
    const dx = hand[0] - elbow[0];
    const dy = hand[1] - elbow[1];
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const handFill = isBack ? mixHex(color, "#241A16", 0.08) : color;
    const flipThumb = (pose === "laugh_belly" || isAngryCrossed) && dx < -4 ? " scale(1 -1)" : "";
    return (
      <g transform={`translate(${hand[0].toFixed(1)} ${hand[1].toFixed(1)}) rotate(${ang.toFixed(1)})${flipThumb}`}>
        {/* Warm sculpted storybook mitten palm with natural tucked thumb */}
        <path
          d="M -6 -5.5 C -2 -8.5, 8.5 -7, 10 0 C 10.5 6.5, 2 8.5, -5.5 6 C -8.5 4, -8.5 -3, -6 -5.5 Z"
          fill={handFill}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Gentle thumb lobe */}
        <ellipse cx={-1} cy={-6.4} rx={4.2} ry={2.8} transform="rotate(-18 -1 -6.4)" fill={handFill} stroke={INK} strokeWidth={2.5} />
        {/* Soft palm crease */}
        <path d="M -3 3.2 Q 3 4.8 7 1.8" fill="none" stroke={SKIN_SHADE} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} />
      </g>
    );
  };
  const isVillageSandalOutfit =
    EXTRA_SANDAL.has(outfit) ||
    outfit === "ao_ba_ba" ||
    outfit === "ao_va" ||
    outfit === "ao_nau_song" ||
    outfit === "ao_yem" ||
    outfit === "ao_tang" ||
    outfit === "ao_tho_cam" ||
    outfit === "ao_cham_nu" ||
    outfit === "ao_thay_mo" ||
    outfit === "ao_di_rung";
  const renderStoryFoot = (cx: number, cy: number, rx: number, ry: number, rotDeg: number | undefined, isBack: boolean, kneeling: boolean) => {
    const xform = rotDeg ? `rotate(${rotDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})` : undefined;
    if (!look) {
      return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={xform} fill="#FFFFFF" stroke="#111827" strokeWidth={3.5} />;
    }
    const footSkin = isBack ? mixHex(color, "#241A16", 0.11) : color;
    const sandalSole = isBack ? "#3A2519" : "#543624";
    const sandalStrap = isBack ? "#4F3322" : "#6E4830";
    const shoeBody = isBack ? "#261E1B" : outfit === "ao_dai" ? "#3D2A24" : "#352B27";
    const shoeSole = isBack ? "#4A3C35" : "#6A564C";
    // Smooth, cohesive flat-bottomed foot silhouette resting flush on the ground plane
    const w = rx + 1.2;
    const h = ry + 1.0;
    const bot = cy + 3.4;
    const top = bot - h * 1.65;
    if (frontal) {
      const fw = rx * 0.96;
      const footD = `M ${(cx - fw).toFixed(1)} ${(bot - 1.2).toFixed(1)} C ${(cx - fw).toFixed(1)} ${(top + 0.5).toFixed(1)}, ${(cx + fw).toFixed(1)} ${(top + 0.5).toFixed(1)}, ${(cx + fw).toFixed(1)} ${(bot - 1.2).toFixed(1)} Q ${cx.toFixed(1)} ${(bot + 1.2).toFixed(1)} ${(cx - fw).toFixed(1)} ${(bot - 1.2).toFixed(1)} Z`;
      if (isVillageSandalOutfit) {
        return (
          <g transform={xform}>
            <path d={footD} fill={footSkin} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            {/* Sleek flat sandal sole */}
            <rect x={(cx - fw - 0.5).toFixed(1)} y={(bot - 2.6).toFixed(1)} width={(fw * 2 + 1).toFixed(1)} height={3.6} rx={1.8} fill={sandalSole} stroke={INK} strokeWidth={1.7} />
            {/* Smooth curved sandal strap */}
            <path d={`M ${(cx - fw * 0.72).toFixed(1)} ${(bot - 2.6).toFixed(1)} Q ${cx.toFixed(1)} ${(top + 1.2).toFixed(1)} ${(cx + fw * 0.72).toFixed(1)} ${(bot - 2.6).toFixed(1)}`} fill="none" stroke={sandalStrap} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      }
      return (
        <g transform={xform}>
          <path d={footD} fill={shoeBody} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={(cx - fw).toFixed(1)} y={(bot - 2.4).toFixed(1)} width={(fw * 2).toFixed(1)} height={3.2} rx={1.6} fill={shoeSole} stroke={INK} strokeWidth={1.5} />
          <path d={`M ${(cx - fw * 0.45).toFixed(1)} ${(top + 2.8).toFixed(1)} Q ${cx.toFixed(1)} ${(top + 1.8).toFixed(1)} ${(cx + fw * 0.45).toFixed(1)} ${(top + 2.8).toFixed(1)}`} fill="none" stroke="rgba(255,248,238,0.2)" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      );
    }
    if (kneeling) {
      // Smooth tucked side-profile kneeling foot: heel connects seamlessly at ankle (+x), instep slopes cleanly back to toes (-x) flush on ground
      const kw = rx + 1.5;
      const kh = ry + 1.2;
      const kBot = cy + kh * 0.85;
      const kTop = cy - kh * 1.05;
      const kneelFootD = `M ${(cx + kw * 0.72).toFixed(1)} ${(kTop + 1.0).toFixed(1)} C ${(cx + kw * 0.92).toFixed(1)} ${(kBot - 0.8).toFixed(1)}, ${(cx + kw * 0.5).toFixed(1)} ${kBot.toFixed(1)}, ${(cx - kw * 0.88).toFixed(1)} ${kBot.toFixed(1)} C ${(cx - kw * 1.1).toFixed(1)} ${kBot.toFixed(1)}, ${(cx - kw * 1.02).toFixed(1)} ${(kBot - 3.6).toFixed(1)}, ${(cx - kw * 0.45).toFixed(1)} ${(kTop + 2.6).toFixed(1)} C ${(cx + kw * 0.1).toFixed(1)} ${(kTop - 0.4).toFixed(1)}, ${(cx + kw * 0.55).toFixed(1)} ${(kTop - 0.2).toFixed(1)}, ${(cx + kw * 0.72).toFixed(1)} ${(kTop + 1.0).toFixed(1)} Z`;
      return (
        <g transform={xform}>
          <path d={kneelFootD} fill={isVillageSandalOutfit ? footSkin : shoeBody} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {isVillageSandalOutfit ? (
            <path d={`M ${(cx - kw * 0.92).toFixed(1)} ${(kBot + 0.6).toFixed(1)} L ${(cx + kw * 0.72).toFixed(1)} ${(kBot + 0.6).toFixed(1)}`} fill="none" stroke={sandalSole} strokeWidth={2.8} strokeLinecap="round" />
          ) : (
            <path d={`M ${(cx - kw * 0.86).toFixed(1)} ${(kBot + 0.4).toFixed(1)} L ${(cx + kw * 0.68).toFixed(1)} ${(kBot + 0.4).toFixed(1)}`} fill="none" stroke={shoeSole} strokeWidth={2.2} strokeLinecap="round" />
          )}
        </g>
      );
    }
    // Smooth 3/4 side-profile foot: tucked heel (-x), graceful arched instep, softly rounded toe (+x), flush flat sole!
    const heelX = cx - w * 0.85;
    const toeX = cx + w * 1.05;
    const sideFootD = `M ${heelX.toFixed(1)} ${(bot - 1.4).toFixed(1)} C ${heelX.toFixed(1)} ${(top + 0.2).toFixed(1)}, ${(cx + w * 0.1).toFixed(1)} ${(top - 0.6).toFixed(1)}, ${(toeX - 2.5).toFixed(1)} ${(top + 3.2).toFixed(1)} C ${(toeX + 1.4).toFixed(1)} ${(bot - 3.6).toFixed(1)}, ${(toeX + 1.2).toFixed(1)} ${(bot - 0.4).toFixed(1)}, ${(toeX - 1.5).toFixed(1)} ${(bot - 0.2).toFixed(1)} L ${(heelX + 1.5).toFixed(1)} ${(bot - 0.2).toFixed(1)} Q ${heelX.toFixed(1)} ${(bot - 0.2).toFixed(1)} ${heelX.toFixed(1)} ${(bot - 1.4).toFixed(1)} Z`;
    if (isVillageSandalOutfit) {
      return (
        <g transform={xform}>
          <path d={sideFootD} fill={footSkin} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {/* Sleek curved rustic sandal strap integrated smoothly inside the instep */}
          <path
            d={`M ${(cx - 1.5).toFixed(1)} ${(top + 1.6).toFixed(1)} Q ${(cx + 3.8).toFixed(1)} ${(bot - 4.6).toFixed(1)} ${(cx + 4.8).toFixed(1)} ${(bot - 1.8).toFixed(1)}`}
            fill="none"
            stroke={sandalStrap}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          {/* Clean flat sandal sole flush along the ground */}
          <rect x={(heelX - 0.8).toFixed(1)} y={(bot - 2.4).toFixed(1)} width={(toeX - heelX + 1.8).toFixed(1)} height={3.5} rx={1.7} fill={sandalSole} stroke={INK} strokeWidth={1.7} />
        </g>
      );
    }
    const isModernSneaker = outfit === "ao_khoac" || outfit === "ao_caro" || outfit === "ao_giao_hang" || outfit === "ao_cong_nhan" || outfit === "hoodie" || outfit === "office_shirt" || outfit === "teacher_shirt" || outfit === "uniform" || outfit === "gym_tank" || outfit === "soccer_jersey";
    return (
      <g transform={xform}>
        <path d={sideFootD} fill={isModernSneaker ? (isBack ? "#5B4A3E" : "#7A6252") : shoeBody} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        {/* Crisp storybook sneaker toe-cap & subtle lace ticks (Images 9 & 10) */}
        {isModernSneaker && (
          <>
            <path d={`M ${(toeX - 7.5).toFixed(1)} ${(bot - 1.4).toFixed(1)} Q ${(toeX - 3.5).toFixed(1)} ${(top + 3.4).toFixed(1)} ${(toeX - 0.5).toFixed(1)} ${(bot - 1.4).toFixed(1)} Z`} fill="#F4EDE1" stroke={INK} strokeWidth={1.3} />
            <path d={`M ${(cx - 0.5).toFixed(1)} ${(top + 2.4).toFixed(1)} l 3 1.2 M ${(cx + 2.2).toFixed(1)} ${(top + 3.6).toFixed(1)} l 3 1.2`} stroke="#F4EDE1" strokeWidth={1.5} strokeLinecap="round" />
          </>
        )}
        {/* Smooth flat sole edge (+ subtle tread notches on sneakers) & toe sheen */}
        <rect x={(heelX - 0.5).toFixed(1)} y={(bot - 2.3).toFixed(1)} width={(toeX - heelX + 1.2).toFixed(1)} height={3.3} rx={1.5} fill={isModernSneaker ? "#EFE8DB" : shoeSole} stroke={INK} strokeWidth={1.5} />
        {!isModernSneaker && (
          <path
            d={`M ${(cx + 1.5).toFixed(1)} ${(top + 2.6).toFixed(1)} Q ${(cx + w * 0.52).toFixed(1)} ${(top + 3.6).toFixed(1)} ${(toeX - 3).toFixed(1)} ${(bot - 3.6).toFixed(1)}`}
            fill="none"
            stroke="rgba(255,248,238,0.22)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        )}
      </g>
    );
  };
  const sharpArm =
    Boolean(customRig?.joints) ||
    (isRunPose && !frontal) ||
    useRigidArmIK ||
    isFkArmPose ||
    pose === "panic" ||
    pose === "despair" ||
    pose === "shrug" ||
    isAngryCrossed ||
    isShockCheeks;
  const shadowScale = Math.max(0.56, 1 - minFootLift * 0.014);
  const shadowOpacity = Math.max(0.14, 0.3 - minFootLift * 0.005);
  const backArmD = sharpArm
    ? `M ${armRootL[0]} ${armRootL[1]} L ${lElbow[0]} ${lElbow[1]} L ${lHand[0]} ${lHand[1]}`
    : `M ${armRootL[0]} ${armRootL[1]} Q ${lElbow[0]} ${lElbow[1]} ${lHand[0]} ${lHand[1]}`;
  const frontArmD = sharpArm
    ? `M ${armRootR[0]} ${armRootR[1]} L ${rElbow[0]} ${rElbow[1]} L ${rHand[0]} ${rHand[1]}`
    : `M ${armRootR[0]} ${armRootR[1]} Q ${rElbow[0]} ${rElbow[1]} ${rHand[0]} ${rHand[1]}`;
  const backArm = (
    <>
        <path
          d={backArmD}
          stroke={INK}
          strokeWidth={look ? 16 : 6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={backArmD}
          stroke={SLEEVE_BACK}
          strokeWidth={look ? 12 : 0}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {renderSleeveCuff(lElbow, lHand, SLEEVE_CUFF_BACK)}
        {look ? (
          renderStoryHand(lElbow, lHand, true)
        ) : (
          <CartoonHand x={lHand[0]} y={lHand[1]} angle={lHandAngle} gesture={lGesture} />
        )}
    </>
  );
  const frontArm = (
    <>
      <path d={frontArmD} stroke={INK} strokeWidth={look ? 16 : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={frontArmD} stroke={SLEEVE} strokeWidth={look ? 12 : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {renderSleeveCuff(rElbow, rHand, SLEEVE_CUFF)}
    </>
  );
  const ghostAuraId = ghost ? `ga-${seed}-${Math.round(x)}-${Math.round(y)}` : "";
  return (
    <g
      transform={`translate(${Math.round(x)} ${Math.round(y - (ghost ? 14 + Math.sin(f * 0.05 + seed) * 5 : 0))}) scale(${scale * (look ? AGE_SCALE[age] : 1)})`}
      opacity={(opacity ?? 1) * (ghost ? 0.62 : 1)}
      textRendering="geometricPrecision"
    >
      {/* Ethereal ghost halo (SVG radialGradient instead of double-pass CPU CSS drop-shadow) */}
      {ghost && (
        <>
          <defs>
            <radialGradient id={ghostAuraId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d4e6ff" stopOpacity={0.72} />
              <stop offset="48%" stopColor="#9ec2f5" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#96b9eb" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={(dir * hipX).toFixed(1)} cy={(hipY - 46).toFixed(1)} rx={74} ry={118} fill={`url(#${ghostAuraId})`} />
        </>
      )}
      {/* Dynamic Ground Contact Shadow (follows `hipX` & shrinks organically during airborne Run Suspended / Jump flight!) */}
      <ellipse cx={(dir * hipX).toFixed(1)} cy={5} rx={(44 * shadowScale).toFixed(1)} ry={(9 * shadowScale).toFixed(1)} fill={`rgba(22, 14, 10, ${shadowOpacity.toFixed(2)})`} />

      {/* Character Body & Head (flipped horizontally when facing left) */}
      <g transform={`scale(${dir} 1)`} strokeLinecap="round" strokeLinejoin="round">
        {/* Traditional wooden chair with backrest rails & crossbar stretcher when seated (suppressed inside cars or when using shared bench!) */}
        {raised && seat === "bench" && <LongSeat x1={-66} x2={66} y={0} top={hipY + 1} />}
        {/* Full-size 2D Vietnamese Electric Bike (xe đạp điện) or Classic Bicycle (elders) with visible pedals & footrest, grounded on y = 0! */}
        {pose === "ride_bike" && ride === "wheelchair" && (
          <g>
            {/* wheelchair: back rest, seat, foot rest, small front wheel, big wheel */}
            <path d="M -34 -58 L -40 -134 L -58 -138" fill="none" stroke="#475569" strokeWidth={6} />
            <path d="M -30 -60 L -36 -122 L -22 -122 L -18 -60 Z" fill="#1F3A5F" stroke={INK} strokeWidth={2.8} />
            <rect x={-32} y={-58} width={62} height={10} rx={4} fill="#1F3A5F" stroke={INK} strokeWidth={2.8} />
            <path d="M 26 -50 L 42 -10 L 62 -8" fill="none" stroke="#475569" strokeWidth={6} />
            <circle cx={34} cy={-11} r={11} fill="#D8DEE6" stroke={INK} strokeWidth={4} />
          </g>
        )}
        {pose === "ride_bike" && ride !== "wheelchair" && ride !== "pillion" && (
          <BikeArt
            isPedalBicycle={age === "elder" && ride !== "ebike"}
            slot={bikeSlot ?? (colorSlot !== undefined ? colorSlot : colorSeed)}
            wheelDeg={walkDist !== undefined ? (walkDist / effScale) * 2.1 : f * 10.5}
            pedAng={age === "elder" && ride !== "ebike" ? (walkDist !== undefined ? (walkDist / Math.max(0.25, Math.abs(scale))) * 0.045 : f * 0.16) + seed : 0}
            bikeBob={Math.sin(f * 0.24 + seed) * 1.1}
            eerie={eerie}
            ink={INK}
          />
        )}
        {/* Traditional wooden chair with backrest rails & crossbar stretcher when seated (suppressed inside cars or shared benches!) */}
        {!raised && !carSeat && (pose === "sit" || pose === "sit_eat" || pose === "sit_type") && (
          frontal ? (
            <g>
              {/* Symmetric chair legs & seat plank (for view="front" include backrest behind sitter; for view="back" backrest renders OVER torso!) */}
              {view === "front" && (
                <>
                  <rect x={-35} y={hipY - 62} width={8} height={66} rx={3} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.6} />
                  <rect x={27} y={hipY - 62} width={8} height={66} rx={3} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.6} />
                  <rect x={-37} y={hipY - 62} width={74} height={11} rx={3} fill={look ? "#7A4A2A" : "#D97706"} stroke={INK} strokeWidth={2.6} />
                  <rect x={-31} y={hipY - 38} width={62} height={9} rx={2.5} fill={look ? "#7A4A2A" : "#D97706"} stroke={INK} strokeWidth={2.4} />
                </>
              )}
              <rect x={-40} y={hipY + 1} width={80} height={11} rx={4} fill={look ? "#7A4A2A" : "#F59E0B"} stroke={INK} strokeWidth={2.8} />
              <rect x={-35} y={hipY + 12} width={8} height={Math.max(18, -hipY - 10)} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke={INK} strokeWidth={2.6} />
              <rect x={27} y={hipY + 12} width={8} height={Math.max(18, -hipY - 10)} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke={INK} strokeWidth={2.6} />
              <rect x={-29} y={hipY + 26} width={58} height={6} rx={2} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.2} />
            </g>
          ) : (
            <g>
              {/* Back vertical post & contoured slats */}
              <rect x={-34} y={hipY - 62} width={9} height={68} rx={3} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.8} />
              <rect x={-36} y={hipY - 62} width={22} height={11} rx={3} fill={look ? "#7A4A2A" : "#D97706"} stroke={INK} strokeWidth={2.6} />
              <rect x={-34} y={hipY - 38} width={18} height={9} rx={2.5} fill={look ? "#7A4A2A" : "#D97706"} stroke={INK} strokeWidth={2.4} />
              {/* Seat cushion / wooden plank */}
              <rect x={-34} y={hipY + 1} width={64} height={11} rx={4} fill={look ? "#7A4A2A" : "#F59E0B"} stroke={INK} strokeWidth={2.8} />
              {/* Chair legs + horizontal crossbar stretcher */}
              <rect x={-29} y={hipY + 12} width={8} height={Math.max(18, -hipY - 10)} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke={INK} strokeWidth={2.6} />
              <rect x={16} y={hipY + 12} width={8} height={Math.max(18, -hipY - 10)} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke={INK} strokeWidth={2.6} />
              <rect x={-24} y={hipY + 26} width={44} height={6} rx={2} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.2} />
            </g>
          )
        )}

        {/* Back Leg (trouser hem ends cleanly at ankle so rounded cap never balloons over the smooth foot!) */}
        {(() => {
          const lKneelFoot = isKneel || Boolean(lFootO?.flat);
          const rKneelFoot = isKneel || Boolean(rFootO?.flat);
          const lEndY = look && !lKneelFoot && (bottom === "trousers" || seatedSkirt) ? lFootY - 4 : lFootY;
          const rEndY = look && !rKneelFoot && (bottom === "trousers" || seatedSkirt) ? rFootY - 4 : rFootY;
          const sharpKnee =
            Boolean(customRig?.joints) ||
            isKneel ||
            useLegIK ||
            (isSeated && !customRig?.joints) ||
            pose === "crouch_inspect";
          const lLegD = sharpKnee ? `M ${legRootL[0]} ${legRootL[1]} L ${lKneeX} ${lKneeY} L ${lFootX} ${lEndY}` : `M ${legRootL[0]} ${legRootL[1]} Q ${lKneeX} ${lKneeY} ${lFootX} ${lEndY}`;
          const rLegD = sharpKnee ? `M ${legRootR[0]} ${legRootR[1]} L ${rKneeX} ${rKneeY} L ${rFootX} ${rEndY}` : `M ${legRootR[0]} ${legRootR[1]} Q ${rKneeX} ${rKneeY} ${rFootX} ${rEndY}`;
          return (
            <>
              <path d={lLegD} stroke={INK} strokeWidth={look ? (seatedSkirt ? 27 : bottom === "trousers" ? 20 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={lLegD} stroke={look ? (bottom === "trousers" || seatedSkirt ? PANTS_BACK : mixHex(SKIN, "#241A16", 0.08)) : INK} strokeWidth={look ? (seatedSkirt ? 22 : bottom === "trousers" ? 15.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {bottom === "shorts" ? (
                <path d={shortsPath(legRootL, [lKneeX, lKneeY], [lFootX, lFootY])} stroke={PANTS_BACK} strokeWidth={17} strokeLinecap="butt" fill="none" />
              ) : null}
              {((bottom as string) === "shorts" || (look && (bottom as string) === "trousers")) && pose !== "crouch_inspect" && pose !== "wash" && !isMartialKick ? (
                <>
                  {/* Front leg of shorts / trousers: under the shirt, so its rounded top never pokes over the hem */}
                  <path d={rLegD} stroke={INK} strokeWidth={look ? (seatedSkirt ? 27 : bottom === "trousers" ? 20 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d={rLegD} stroke={look ? (bottom === "trousers" || seatedSkirt ? PANTS_C : SKIN) : INK} strokeWidth={look ? (seatedSkirt ? 22 : bottom === "trousers" ? 15.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  {bottom === "shorts" ? (
                    <path d={shortsPath(legRootR, [rKneeX, rKneeY], [rFootX, rFootY])} stroke={PANTS_C} strokeWidth={17} strokeLinecap="butt" fill="none" />
                  ) : null}
                </>
              ) : null}
            </>
          );
        })()}
        {/* Back Foot (smooth Vietnamese rustic sandal or neat dark shoe flush on the floor) */}
        {renderStoryFoot(
          isKneel ? lFootX - 3 : lFootO ? lFootO.cx : lFootX + 4,
          isKneel ? lFootY + 2.5 : lFootO ? lFootO.cy : lFootY + 1.5,
          isKneel || lFootO?.flat ? 10 : 12,
          isKneel || lFootO?.flat ? 4.4 : 5.2,
          isKneel ? undefined : lFootO ? lFootO.rot : lFootPitch,
          true,
          isKneel || Boolean(lFootO?.flat),
        )}


        {/* Flowing long / half-up / collarbone hair falls BEHIND the body (drawn before the torso), only its ends show past the shoulders */}
        {view !== "back" && (extraHair === "long" || extraHair === "half_up" || extraHair === "parted_shoulder") && (
          <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>
            <g transform={`translate(${headX} ${headY})`}>{hairFront(extraHair, hairCtx(view === "side"))[0]}</g>
          </g>
        )}
        {armsInFront && !armCast && backArm}
        {/* During side-profile locomotion, chores, combat, sitting, bowing & ALL motion clips, `backArm` renders BEHIND the torso (true 3D depth, ZERO X-crossed arms!) */}
        {!armsInFront && isTrueSideProfile && !armCast && backArm}
        {armsInFront && frontArm}
        {carriesBag && !eerie && (
          <g stroke="#111827" strokeWidth={3} strokeLinejoin="round">
            <rect x={-48} y={hipY - 20} width={28} height={26} rx={5} fill="#8B5A2B" />
            <path d={`M -48 ${hipY - 9} h 28`} />
          </g>
        )}
        {/* Woven highland bamboo back-basket (gùi mây) peeking naturally behind forest foragers (rotates with torso!) */}
        {outfit === "ao_di_rung" && view === "side" && !isSeated && (
          <g transform={`${hipX ? `translate(${hipX.toFixed(1)} 0) ` : ""}${torsoRot ? `rotate(${torsoRot.toFixed(2)} 0 ${hipY})` : ""}`.trim() || undefined}>
            <g transform={`translate(${torsoUp[0] - 24} ${torsoUp[1] + 34}) rotate(-10)`}>
              <path d="M -22 -30 L 6 -24 L 2 24 Q -10 30 -18 22 Z" fill="#9A7243" stroke="#111827" strokeWidth={2.8} strokeLinejoin="round" />
              <line x1={-19} y1={-12} x2={4} y2={-8} stroke="#5C4024" strokeWidth={2} />
              <line x1={-18} y1={6} x2={3} y2={9} stroke="#5C4024" strokeWidth={2} />
              <line x1={-8} y1={-27} x2={-7} y2={25} stroke="#5C4024" strokeWidth={2} />
            </g>
          </g>
        )}
        {/* Plump Marshmallow / Bean Torso — OR Seamless Straight One-Piece Vietnamese Robe (translated cleanly by `hipX`!) */}
        <g transform={`${hipX ? `translate(${hipX.toFixed(1)} 0) ` : ""}${torsoRot ? `rotate(${torsoRot.toFixed(2)} 0 ${hipY})` : ""}`.trim() || undefined}>
        {((shX: number, shY: number) => {
          const torsoClipId = `torso-clip-${seed}-${Math.round(x)}-${Math.round(y)}`;
          const onePieceRobe = look && ROBES.has(outfit) && !isSeated && !drape;
          const robeHem = Math.min(-6, hipY + (outfit === "ao_dai" ? 53 : 51));
          const robeSw = Math.sin(f * 0.08 + seed) * 1.2 + (isRunPose ? -5.5 : isLocomotion ? -2.0 : 0);
          const rwTop = outfit === "ao_dai" ? 19 : 21;
          const rwBot = outfit === "ao_dai" ? 21.5 : 23.5;
          const torsoD = onePieceRobe
            ? `M ${shX - 15} ${shY}
                C ${shX - rwTop - 4} ${shY + 20}, ${-rwTop - 2} ${hipY - 8}, ${(-rwBot + robeSw * 0.4).toFixed(1)} ${robeHem.toFixed(1)}
                Q ${(robeSw * 0.4).toFixed(1)} ${(robeHem + 4.2).toFixed(1)}, ${(rwBot + robeSw * 0.4).toFixed(1)} ${robeHem.toFixed(1)}
                C ${rwTop + 2} ${hipY - 8}, ${shX + rwTop + 4} ${shY + 20}, ${shX + 15} ${shY}
                Q ${shX} ${shY - 6}, ${shX - 15} ${shY} Z`
            : `M ${shX - 15} ${shY}
                C ${shX - 28} ${shY + 24}, -26 ${hipY - 12}, ${look ? -20 : -16} ${hipY + 6}
                Q 0 ${hipY + (look ? 9 : 14)}, ${look ? 21 : 18} ${hipY + 6}
                C 28 ${hipY - 12}, ${shX + 26} ${shY + 24}, ${shX + 15} ${shY}
                Q ${shX} ${shY - 6}, ${shX - 15} ${shY} Z`;
          const baseTorsoFill = colorKey ? SLEEVE : outfitFill(outfit, seed, color);
          const shadeBotY = onePieceRobe ? robeHem + 8 : hipY + 14;
          return (
            <g>
              <defs>
                <clipPath id={torsoClipId}>
                  <path d={torsoD} />
                </clipPath>
              </defs>

              {/* Base Torso / One-Piece Robe Fill */}
              <path d={torsoD} fill={baseTorsoFill} />

              {/* Soft 2-tone storybook fabric cel-shading running continuously from collar to hem (ZERO shading break at waist!) */}
              {look && (
                <g clipPath={`url(#${torsoClipId})`}>
                  {/* Warm back/underarm fabric shadow */}
                  <path
                    d={`M ${shX - 30} ${shY - 6} L ${shX - 4} ${shY - 6} C ${shX - 10} ${shY + 28}, -10 ${hipY - 8}, -7 ${shadeBotY} L -34 ${shadeBotY} Z`}
                    fill="rgba(22, 12, 8, 0.19)"
                  />
                  {/* Soft front shoulder highlight */}
                  <path
                    d={`M ${shX + 4} ${shY + 4} C ${shX + 17} ${shY + 14}, 18 ${hipY - 16}, 15 ${onePieceRobe ? robeHem - 6 : hipY - 6} C 11 ${hipY - 18}, ${shX + 11} ${shY + 16}, ${shX + 4} ${shY + 4} Z`}
                    fill="rgba(255, 245, 228, 0.12)"
                  />
                  {/* Subtle hem shadow */}
                  <path d={`M -30 ${(onePieceRobe ? robeHem - 2 : hipY + 2).toFixed(1)} Q 0 ${(onePieceRobe ? robeHem + 4 : hipY + 8).toFixed(1)} 30 ${(onePieceRobe ? robeHem - 2 : hipY + 2).toFixed(1)}`} fill="none" stroke="rgba(22, 12, 8, 0.16)" strokeWidth={4} />
                </g>
              )}

              {/* Clipped 2D Cartoon Outfit Details (angled 3/4 inward +X toward the conversation partner) */}
              <g clipPath={`url(#${torsoClipId})`}>
                {shirtPattern === "stripes"
                  ? [0, 1, 2, 3, 4, 5].map((i) => (
                      <rect key={i} x={-60} y={shY + 6 + i * 16} width={120} height={6} fill="rgba(255,255,255,0.16)" />
                    ))
                  : shirtPattern === "dots"
                    ? Array.from({length: 18}, (_, i) => (
                        <circle key={i} cx={-30 + (i % 6) * 13 + (Math.floor(i / 6) % 2) * 6} cy={shY + 12 + Math.floor(i / 6) * 22} r={2.6} fill="rgba(255,255,255,0.22)" />
                      ))
                    : null}
                {isExtraOutfit(outfit) && <ExtraPattern outfit={outfit} cx={shX + 5} top={shY} hem={hipY} ink={INK} seed={colorSeed} />}
              </g>
              {/* buttons, pockets, collars… are on the front: a back view shows plain cloth (same colour + pattern) */}
              <g clipPath={`url(#${torsoClipId})`} display={view === "back" ? "none" : undefined}>
                {isExtraOutfit(outfit) && <ExtraDetail outfit={outfit} cx={shX + 5} top={shY} hem={hipY} ink={INK} seed={colorSeed} />}
                {outfit === "suit" && (
                  <g>
                    {/* Crisp White V-Shirt Insert */}
                    <polygon
                      points={`${shX - 7},${shY - 6} ${shX + 18},${shY - 6} ${shX + 7},${shY + 42}`}
                      fill="#FFFFFF"
                      stroke="#111827"
                      strokeWidth={2.4}
                    />
                    {/* Blazer Lapels */}
                    <polyline
                      points={`${shX - 10},${shY + 2} ${shX - 4},${shY + 20} ${shX + 7},${shY + 42} ${shX + 17},${shY + 20} ${shX + 20},${shY + 2}`}
                      fill="none"
                      stroke="#475569"
                      strokeWidth={2.5}
                    />
                    {/* Red Silk Tie inside Suit */}
                    <polygon
                      points={`${shX + 3},${shY + 3} ${shX + 10},${shY + 3} ${shX + 8},${shY + 10} ${shX + 4},${shY + 10}`}
                      fill="#EF4444"
                      stroke="#111827"
                      strokeWidth={1.8}
                    />
                    <polygon
                      points={`${shX + 4},${shY + 10} ${shX + 8},${shY + 10} ${shX + 11},${shY + 33} ${shX + 7},${shY + 40} ${shX + 3},${shY + 33}`}
                      fill="#DC2626"
                      stroke="#111827"
                      strokeWidth={2}
                    />
                    {/* Pocket Square & Gold Blazer Buttons */}
                    <polygon
                      points={`${shX + 12},${shY + 25} ${shX + 20},${shY + 25} ${shX + 16},${shY + 17}`}
                      fill={accent}
                      stroke="#111827"
                      strokeWidth={1.8}
                    />
                    <circle cx={shX + 7} cy={shY + 48} r={2.4} fill="#FACC15" stroke="#111827" strokeWidth={1.4} />
                    <circle cx={shX + 7} cy={shY + 57} r={2.4} fill="#FACC15" stroke="#111827" strokeWidth={1.4} />
                  </g>
                )}

                {outfit === "office_shirt" && (
                  <g>
                    {/* Dark Trousers & Belt with Gold Buckle at Hip */} {/* story body: trousers are part of the legs — no painted trouser block (it reads as shorts) */}
                    {!look && <rect x={-34} y={hipY - 12} width={70} height={32} fill="#1E293B" stroke="#111827" strokeWidth={2.8} />}
                    {!look && <rect x={-34} y={hipY - 14} width={70} height={6} fill="#0F172A" />}
                    {!look && <rect x={2} y={hipY - 15} width={9} height={8} rx={1.5} fill="#FACC15" stroke="#111827" strokeWidth={1.8} />}
                    {/* Button Placket & White Buttons — aligned cleanly along the torso spine so it never drifts when leaning */}
                    {(() => {
                      const topX = shX + 6;
                      const botX = 6;
                      const topY = shY + 8;
                      const botY = hipY - 12;
                      const bx = (u: number) => topX + (botX - topX) * u;
                      const by = (u: number) => topY + (botY - topY) * u;
                      return (
                        <>
                          <line x1={topX} y1={topY} x2={botX} y2={botY} stroke="rgba(224,242,254,0.85)" strokeWidth={3.4} strokeLinecap="round" />
                          {[0.22, 0.48, 0.74].map((u) => (
                            <circle key={u} cx={bx(u)} cy={by(u)} r={1.9} fill="#FFFFFF" stroke="#111827" strokeWidth={1.3} />
                          ))}
                        </>
                      );
                    })()}
                    {/* Crisp White Folded Shirt Collar */}
                    <polygon
                      points={`${shX - 8},${shY - 2} ${shX + 1},${shY + 12} ${shX + 7},${shY + 5} ${shX + 13},${shY + 12} ${shX + 18},${shY - 2}`}
                      fill="#FFFFFF"
                      stroke="#111827"
                      strokeWidth={2.4}
                    />
                    {/* Breast Pocket */}
                    <rect x={shX + 11} y={shY + 21} width={10} height={12} rx={2} fill="#4A6FA5" stroke="#111827" strokeWidth={2} />
                  </g>
                )}

                {outfit === "teacher_shirt" && (
                  <g>
                    {/* Khaki trousers & brown belt */}
                    {!look && <rect x={-34} y={hipY - 12} width={70} height={32} fill="#A16207" stroke="#111827" strokeWidth={2.8} />}
                    {!look && <rect x={-34} y={hipY - 14} width={70} height={6} fill="#422006" />}
                    {/* Open collar */}
                    <polygon
                      points={`${shX - 8},${shY - 2} ${shX + 2},${shY + 13} ${shX + 7},${shY + 6} ${shX + 12},${shY + 13} ${shX + 18},${shY - 2}`}
                      fill="#E0E7FF"
                      stroke="#111827"
                      strokeWidth={2.4}
                    />
                    <line x1={shX + 7} y1={shY + 10} x2={6} y2={hipY - 14} stroke="#3730A3" strokeWidth={3} />
                    {/* Pocket with a red pen */}
                    <rect x={shX + 12} y={shY + 18} width={7} height={16} rx={2} fill="#EF4444" stroke="#111827" strokeWidth={1.6} />
                    <rect x={shX + 9} y={shY + 24} width={13} height={13} rx={2} fill="#4338CA" stroke="#111827" strokeWidth={2} />
                  </g>
                )}

                {outfit === "hoodie" && (
                  <g>
                    {/* Dark Denim Jeans Waist at Hip */}
                    {!look && <rect x={-34} y={hipY - 10} width={70} height={30} fill="#1E3A8A" stroke="#111827" strokeWidth={2.8} />}
                    {/* Kangaroo Front Pouch Pocket */}
                    <polygon
                      points={`-10,${hipY - 10} -5,${hipY - 27} 18,${hipY - 27} 23,${hipY - 10}`}
                      fill="rgba(15, 23, 42, 0.18)"
                      stroke="#111827"
                      strokeWidth={2.4}
                    />
                    {/* Hoodie Collar & White Drawstrings */}
                    <path
                      d={`M ${shX - 9} ${shY + 2} Q ${shX + 7} ${shY + 14} ${shX + 18} ${shY + 2}`}
                      fill="none"
                      stroke="#111827"
                      strokeWidth={3.2}
                    />
                    <line x1={shX + 3} y1={shY + 9} x2={shX + 2} y2={shY + 25} stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
                    <line x1={shX + 10} y1={shY + 9} x2={shX + 11} y2={shY + 23} stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
                  </g>
                )}

                {(outfit === "ao_ba_ba" || outfit === "ao_the") && (() => {
                  const pxTop = shX + (view === "front" ? 0 : 6);
                  const pxBot = view === "front" ? 0 : 5;
                  const bx = (u: number) => pxTop + (pxBot - pxTop) * u;
                  const by = (u: number) => shY + 6 + (hipY - shY - 8) * u;
                  return (
                    <g>
                      {/* Traditional Vietnamese curved neckline collar piping (viền cổ áo bà ba / cổ đứng áo the) */}
                      {outfit === "ao_the" ? (
                        <path
                          d={`M ${shX - 11} ${shY - 2} Q ${pxTop} ${shY + 9} ${shX + 19} ${shY - 2} L ${shX + 17} ${shY + 5} Q ${pxTop} ${shY + 15} ${shX - 9} ${shY + 5} Z`}
                          fill="rgba(0,0,0,0.28)"
                          stroke={INK}
                          strokeWidth={1.6}
                        />
                      ) : (
                        <path
                          d={`M ${shX - 10} ${shY - 1} Q ${pxTop} ${shY + 11} ${shX + 19} ${shY - 1}`}
                          fill="none"
                          stroke="rgba(20,12,8,0.52)"
                          strokeWidth={3.2}
                          strokeLinecap="round"
                        />
                      )}
                      {/* Centered front button placket seam (nẹp cúc áo bà ba chạy dọc thân) */}
                      <line x1={pxTop} y1={shY + 9} x2={pxBot} y2={hipY + 5} stroke="rgba(20,12,8,0.34)" strokeWidth={2.1} />
                      {/* Hand-sewn cloth knot buttons & delicate horizontal frog loops (khuy cúc vải) */}
                      {[0.18, 0.42, 0.66].map((u) => (
                        <g key={u}>
                          <line x1={bx(u) - 3.6} y1={by(u)} x2={bx(u) + 3.6} y2={by(u)} stroke="rgba(255,245,228,0.45)" strokeWidth={1.6} strokeLinecap="round" />
                          <circle cx={bx(u)} cy={by(u)} r={2.2} fill="#E7DEC8" stroke={INK} strokeWidth={1.2} />
                        </g>
                      ))}
                      {/* Two classic stitched lower pockets of áo bà ba (nằm gọn trong vạt áo, không tạo viền quần) */}
                      {outfit === "ao_ba_ba" && (
                        <>
                          <path
                            d={`M ${pxBot - 19} ${hipY - 18} H ${pxBot - 7} V ${hipY - 6} Q ${pxBot - 13} ${hipY - 4} ${pxBot - 19} ${hipY - 6} Z`}
                            fill="rgba(20,12,8,0.12)"
                            stroke="rgba(20,12,8,0.42)"
                            strokeWidth={1.5}
                            strokeLinejoin="round"
                          />
                          <path
                            d={`M ${pxBot + 6} ${hipY - 18} H ${pxBot + 18} V ${hipY - 6} Q ${pxBot + 12} ${hipY - 4} ${pxBot + 6} ${hipY - 6} Z`}
                            fill="rgba(20,12,8,0.12)"
                            stroke="rgba(20,12,8,0.42)"
                            strokeWidth={1.5}
                            strokeLinejoin="round"
                          />
                        </>
                      )}
                      {/* Soft fabric waist crease */}
                      <path d={`M -12 ${hipY - 24} Q 0 ${hipY - 21} 10 ${hipY - 25}`} fill="none" stroke="rgba(20,12,8,0.18)" strokeWidth={1.6} />
                    </g>
                  );
                })()}

                {outfit === "ao_tang" && (
                  <g>
                    {/* crossed collar + rope belt (dây chuối) */}
                    <path d={`M ${shX - 10} ${shY} L ${shX + 12} ${shY + 30} M ${shX + 22} ${shY} L ${shX + 6} ${shY + 18}`} stroke="rgba(0,0,0,0.25)" strokeWidth={2.2} fill="none" />
                    <path d={`M -34 ${hipY - 6} Q 0 ${hipY} 34 ${hipY - 6}`} stroke="#B8A57A" strokeWidth={4} fill="none" />
                    <path d={`M 8 ${hipY - 4} l -3 16 M 12 ${hipY - 4} l 4 15`} stroke="#B8A57A" strokeWidth={3} strokeLinecap="round" />
                  </g>
                )}
                {outfit === "ao_thay_cung" && (
                  <g>
                    {/* gold collar band down the front + gold sash */}
                    <path d={`M ${shX - 10} ${shY} L ${shX + 8} ${shY + 34} L ${shX + 24} ${shY}`} stroke="#C9A646" strokeWidth={4.5} fill="none" strokeLinejoin="round" />
                    <rect x={-34} y={hipY - 14} width={70} height={9} fill="#C9A646" stroke="#111827" strokeWidth={1.4} />
                  </g>
                )}
                {outfit === "ao_nau_song" && (
                  <g>
                    {/* Refined traditional Vietnamese crossed wrap-over collar (vạt hò áo nâu sồng) + cloth tie knot */}
                    <path d={`M ${shX - 11} ${shY - 1} Q ${shX + 6} ${shY + 20} ${shX + 23} ${shY + 38}`} stroke="rgba(20,12,8,0.46)" strokeWidth={3.2} fill="none" />
                    <path d={`M ${shX - 9} ${shY - 2} Q ${shX + 8} ${shY + 17} ${shX + 24} ${shY + 34}`} stroke="rgba(255,245,228,0.22)" strokeWidth={1.6} fill="none" />
                    <path d={`M ${shX + 21} ${shY - 1} Q ${shX + 13} ${shY + 10} ${shX + 9} ${shY + 19}`} stroke="rgba(20,12,8,0.42)" strokeWidth={2.8} fill="none" />
                    {/* Small side cloth frog-knot tie */}
                    <circle cx={shX + 19} cy={shY + 35} r={2.2} fill="#D8CBB8" stroke={INK} strokeWidth={1.1} />
                    <path d={`M ${shX + 19} ${shY + 36} l -2 8 M ${shX + 20} ${shY + 36} l 3 7`} stroke="rgba(20,12,8,0.42)" strokeWidth={1.6} strokeLinecap="round" />
                  </g>
                )}
                {outfit === "ao_va" && (
                  <g>
                    {/* sewn-on patches */}
                    <rect x={-22} y={shY + 20} width={16} height={14} rx={2} fill="#A89A7C" stroke="#3F3A33" strokeWidth={1.6} strokeDasharray="3 2" transform={`rotate(-8 -14 ${shY + 27})`} />
                    <rect x={8} y={hipY - 30} width={18} height={13} rx={2} fill="#5E6B5A" stroke="#3F3A33" strokeWidth={1.6} strokeDasharray="3 2" transform={`rotate(6 17 ${hipY - 24})`} />
                    <path d={`M ${shX - 8} ${shY - 1} Q ${shX + 5} ${shY + 9} ${shX + 18} ${shY - 1}`} fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={2.4} />
                  </g>
                )}
                {outfit === "ao_yem" && (
                  <g>
                    {/* diamond bodice tied at the neck + long skirt waistband */}
                    <path d={`M ${shX - 6} ${shY - 2} L ${shX + 18} ${shY - 2}`} stroke="#8E2F2F" strokeWidth={2.4} />
                    <path d={`M ${shX + 6} ${shY + 2} L ${shX + 30} ${shY + 30} L ${shX + 6} ${hipY - 2} L ${shX - 18} ${shY + 30} Z`} fill="#B5485A" stroke="#111827" strokeWidth={2.2} strokeLinejoin="round" />
                  </g>
                )}

                {outfit === "ao_tho_cam" && (
                  <g>
                    {/* Highland brocade embroidered collar & chest yoke + silver neck torque (kiềng bạc) */}
                    <path d={`M ${shX - 12} ${shY + 2} Q ${shX + 5} ${shY + 13} ${shX + 22} ${shY + 2}`} fill="none" stroke="#E2E8F0" strokeWidth={3.6} strokeLinecap="round" />
                    <path d={`M ${shX - 8} ${shY + 7} L ${shX + 6} ${shY + 38} L ${shX + 20} ${shY + 7}`} fill="none" stroke="#C93A3A" strokeWidth={5.5} strokeLinejoin="round" />
                    <path d={`M ${shX - 5} ${shY + 9} L ${shX + 6} ${shY + 34} L ${shX + 17} ${shY + 9}`} fill="none" stroke="#E2AC3E" strokeWidth={2.2} strokeDasharray="3 3" strokeLinejoin="round" />
                    {/* Horizontal woven brocade chest/waist band with geometric diamonds */}
                    <rect x={-32} y={hipY - 22} width={66} height={11} fill="#B83232" stroke="#111827" strokeWidth={1.4} />
                    {[-18, -4, 10, 24].map((dx) => (
                      <polygon key={dx} points={`${dx},${hipY - 20} ${dx + 4},${hipY - 16.5} ${dx},${hipY - 13} ${dx - 4},${hipY - 16.5}`} fill="#E8B84B" />
                    ))}
                  </g>
                )}

                {outfit === "ao_cham_nu" && (
                  <g>
                    {/* Ethnic women's blouse (áo cóm Thái / Dao) with crimson-gold lapels & silver butterfly clasps */}
                    <path d={`M ${shX - 10} ${shY} L ${shX + 6} ${shY + 24} L ${shX + 22} ${shY}`} fill="none" stroke="#D9423E" strokeWidth={4.5} strokeLinejoin="round" />
                    <path d={`M ${shX - 12} ${shY + 2} Q ${shX + 6} ${shY + 11} ${shX + 23} ${shY + 2}`} fill="none" stroke="#E2E8F0" strokeWidth={2.8} strokeLinecap="round" />
                    {/* Row of gleaming silver coin/butterfly clasps down the front */}
                    {[24, 34, 44, 54].map((dy) => (
                      <g key={dy}>
                        <circle cx={shX + 4} cy={shY + dy} r={2.4} fill="#E2E8F0" stroke="#111827" strokeWidth={1} />
                        <circle cx={shX + 9} cy={shY + dy} r={2.4} fill="#E2E8F0" stroke="#111827" strokeWidth={1} />
                      </g>
                    ))}
                    {/* Woven teal & gold waist sash */}
                    <path d={`M -30 ${hipY - 10} Q 0 ${hipY - 4} 30 ${hipY - 10}`} fill="none" stroke="#2F8F83" strokeWidth={6} />
                    <path d={`M -28 ${hipY - 10} Q 0 ${hipY - 4} 28 ${hipY - 10}`} fill="none" stroke="#E8B84B" strokeWidth={1.8} strokeDasharray="4 4" />
                  </g>
                )}

                {outfit === "ao_thay_mo" && (
                  <g>
                    {/* Ceremonial highland shaman / village elder cross-collar brocade & ritual wooden bead necklace */}
                    <path d={`M ${shX - 11} ${shY} L ${shX + 18} ${shY + 46} M ${shX + 23} ${shY} L ${shX + 4} ${shY + 22}`} fill="none" stroke="#C93A3A" strokeWidth={5.5} strokeLinecap="round" />
                    <path d={`M ${shX - 11} ${shY} L ${shX + 18} ${shY + 46}`} fill="none" stroke="#E2AC3E" strokeWidth={2.2} strokeDasharray="4 3" />
                    {/* Ritual prayer beads draped across chest */}
                    <path d={`M ${shX - 10} ${shY + 4} Q ${shX + 6} ${shY + 34} ${shX + 22} ${shY + 4}`} fill="none" stroke="#8A5A32" strokeWidth={4.5} strokeDasharray="1 5.5" strokeLinecap="round" />
                    {/* Brocade ceremonial sash */}
                    <rect x={-32} y={hipY - 15} width={66} height={10} fill="#A82A2A" stroke="#111827" strokeWidth={1.4} />
                    <line x1={-30} y1={hipY - 10} x2={32} y2={hipY - 10} stroke="#E2AC3E" strokeWidth={2.2} strokeDasharray="5 4" />
                  </g>
                )}

                {outfit === "ao_di_rung" && (
                  <g>
                    {/* Rugged forest tunic with woven diagonal rattan carry-strap (dây đeo gùi / dao rừng) */}
                    <path d={`M ${shX - 6} ${shY - 1} L ${shX + 6} ${shY + 14} L ${shX + 18} ${shY - 1}`} fill="none" stroke="rgba(0,0,0,0.48)" strokeWidth={2.6} />
                    {/* Diagonal rattan chest strap */}
                    <path d={`M ${shX - 14} ${shY + 4} L 22 ${hipY - 4}`} fill="none" stroke="#8C6239" strokeWidth={7} strokeLinecap="round" />
                    <path d={`M ${shX - 14} ${shY + 4} L 22 ${hipY - 4}`} fill="none" stroke="#C99A5B" strokeWidth={2.2} strokeDasharray="4 4" />
                    {/* Subtle woven tribal patch on chest */}
                    <rect x={shX + 8} y={shY + 20} width={14} height={8} rx={1.5} fill="#A6342F" stroke="#111827" strokeWidth={1.2} />
                  </g>
                )}

                {outfit === "ao_can_bo" && (
                  <g>
                    {/* Vietnamese Cadre / Forestry Ranger / Border Guard Olive Tunic */}
                    <polygon points={`${shX - 9},${shY - 1} ${shX + 1},${shY + 12} ${shX + 6},${shY + 6} ${shX + 12},${shY + 12} ${shX + 20},${shY - 1}`} fill="#3D5234" stroke="#111827" strokeWidth={1.8} strokeLinejoin="round" />
                    {/* Subtle green-gold shoulder epaulet */}
                    <rect x={shX - 14} y={shY + 1} width={11} height={5} rx={1.5} fill="#364A2E" stroke="#D4AF37" strokeWidth={1.2} />
                    {/* Center button placket + brass buttons */}
                    <line x1={shX + 6} y1={shY + 8} x2={shX + 6} y2={hipY + 4} stroke="rgba(0,0,0,0.38)" strokeWidth={1.8} />
                    {[20, 34, 48].map((dy) => (
                      <circle key={dy} cx={shX + 6} cy={shY + dy} r={1.9} fill="#E2C05B" stroke="#111827" strokeWidth={1} />
                    ))}
                    {/* Buttoned breast pocket + small red/gold cadre emblem */}
                    <rect x={shX + 10} y={shY + 20} width={13} height={12} rx={1.5} fill="rgba(0,0,0,0.16)" stroke="#111827" strokeWidth={1.4} />
                    <line x1={shX + 10} y1={shY + 24} x2={shX + 23} y2={shY + 24} stroke="#111827" strokeWidth={1.3} />
                    <rect x={shX - 8} y={shY + 21} width={10} height={6} rx={1} fill="#B92A2A" stroke="#F5C542" strokeWidth={1} />
                    {/* Clean leather utility belt above hem (no trouser block) */}
                    <rect x={-26} y={hipY - 11} width={54} height={6.5} rx={1.5} fill="#4A321F" stroke="#111827" strokeWidth={1.3} />
                    <rect x={shX + 2} y={hipY - 12} width={8} height={8.5} rx={1.2} fill="#E2C05B" stroke="#111827" strokeWidth={1.2} />
                  </g>
                )}

                {outfit === "ao_cong_an" && (
                  <g>
                    {/* Vietnamese Police / Security Uniform (Công an) with Crimson Epaulets, Dark Tie & Gold Badge */}
                    <polygon points={`${shX - 8},${shY - 1} ${shX + 6},${shY + 18} ${shX + 19},${shY - 1}`} fill="#35523A" stroke="#111827" strokeWidth={1.8} strokeLinejoin="round" />
                    {/* Dark forest-green police necktie */}
                    <polygon points={`${shX + 4},${shY + 7} ${shX + 8},${shY + 7} ${shX + 10},${shY + 38} ${shX + 6},${shY + 44} ${shX + 2},${shY + 38}`} fill="#1F3624" stroke="#0B0F17" strokeWidth={1.4} />
                    {/* Iconic crimson shoulder epaulets with gold rank stripe (cầu vai đỏ) */}
                    <rect x={shX - 15} y={shY} width={12} height={6} rx={1.5} fill="#C62828" stroke="#F5C542" strokeWidth={1.3} />
                    <rect x={shX + 14} y={shY} width={11} height={6} rx={1.5} fill="#C62828" stroke="#F5C542" strokeWidth={1.3} />
                    {/* Chest badge & buttoned pocket */}
                    <rect x={shX + 11} y={shY + 22} width={12} height={11} rx={1.5} fill="rgba(0,0,0,0.16)" stroke="#111827" strokeWidth={1.4} />
                    <rect x={shX + 12} y={shY + 15} width={10} height={4.5} rx={1} fill="#B91C1C" stroke="#FACC15" strokeWidth={0.9} />
                    {/* Brass-buckled uniform belt */}
                    <rect x={-26} y={hipY - 11} width={54} height={6.5} rx={1.5} fill="#2A1F17" stroke="#111827" strokeWidth={1.3} />
                    <rect x={shX + 2} y={hipY - 12} width={8} height={8.5} rx={1.2} fill="#F5C542" stroke="#111827" strokeWidth={1.2} />
                  </g>
                )}

                {outfit === "ao_dai_can" && (
                  <g>
                    {/* Classic Vietnamese 4-Pocket Cadre Tunic (Áo đại cán — Chủ tịch xã / Trưởng thôn / Thanh tra) */}
                    <rect x={shX - 7} y={shY - 4} width={25} height={7.5} rx={2.5} fill="rgba(0,0,0,0.22)" stroke="#111827" strokeWidth={1.6} />
                    {/* Crisp front button placket */}
                    <line x1={shX + 5} y1={shY + 4} x2={shX + 5} y2={hipY + 5} stroke="rgba(0,0,0,0.35)" strokeWidth={1.8} />
                    {[16, 29, 42, 55].map((dy) => (
                      <circle key={dy} cx={shX + 5} cy={shY + dy} r={1.8} fill="#CBD5E1" stroke="#111827" strokeWidth={1} />
                    ))}
                    {/* Left chest pocket with iconic red pen clip (bút cài túi áo cán bộ) */}
                    <rect x={shX + 10} y={shY + 21} width={13} height={12} rx={1.5} fill="rgba(0,0,0,0.14)" stroke="#111827" strokeWidth={1.4} />
                    <line x1={shX + 10} y1={shY + 25} x2={shX + 23} y2={shY + 25} stroke="#111827" strokeWidth={1.2} />
                    <line x1={shX + 14} y1={shY + 15} x2={shX + 14} y2={shY + 25} stroke="#DC2626" strokeWidth={2.4} strokeLinecap="round" />
                    {/* Small red-gold lapel pin */}
                    <circle cx={shX - 5} cy={shY + 17} r={3.2} fill="#C62828" stroke="#F5C542" strokeWidth={1.2} />
                    {/* Lower hip flap pockets */}
                    <rect x={-16} y={hipY - 22} width={13} height={11} rx={1.5} fill="rgba(0,0,0,0.14)" stroke="#111827" strokeWidth={1.3} />
                    <rect x={shX + 9} y={hipY - 22} width={13} height={11} rx={1.5} fill="rgba(0,0,0,0.14)" stroke="#111827" strokeWidth={1.3} />
                  </g>
                )}

                {outfit === "ao_dai" && (
                  <g>
                    {/* high mandarin collar + diagonal fastening */}
                    <rect x={shX - 6} y={shY - 6} width={22} height={8} rx={3} fill="rgba(255,255,255,0.35)" stroke="#111827" strokeWidth={1.8} />
                    <path d={`M ${shX + 14} ${shY + 2} Q ${shX + 22} ${shY + 18} ${shX + 20} ${shY + 34}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2.2} />
                  </g>
                )}

                {outfit === "vendor_apron" && (
                  <g>
                    {/* Red Street-Vendor Apron & Neck Straps */}
                    <line x1={shX - 4} y1={shY} x2={-5} y2={shY + 16} stroke="#DC2626" strokeWidth={4.5} />
                    <line x1={shX + 12} y1={shY} x2={15} y2={shY + 16} stroke="#DC2626" strokeWidth={4.5} />
                    <rect x={-18} y={shY + 15} width={48} height={68} rx={4} fill="#A8544A" stroke="#111827" strokeWidth={2.8} />
                    <rect x={-6} y={hipY - 28} width={25} height={16} rx={3} fill="#EFE3C2" stroke="#111827" strokeWidth={2.4} />
                  </g>
                )}

                {outfit === "doctor_coat" && (
                  <g>
                    {/* Clean Tailored White Lab Coat over Teal Medical Scrubs V-neck */}
                    <polygon
                      points={`${shX - 8},${shY - 2} ${shX + 7},${shY + 28} ${shX + 20},${shY - 2}`}
                      fill="#2D8A8A"
                      stroke="#1E293B"
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                    {/* Crisp notched white coat lapels */}
                    <path
                      d={`M ${shX - 12} ${shY - 1} L ${shX - 15} ${shY + 14} L ${shX - 6} ${shY + 16} L ${shX + 7} ${shY + 30} L ${shX + 18} ${shY + 16} L ${shX + 25} ${shY + 13} L ${shX + 22} ${shY - 1}`}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                    {/* Center coat seam + buttons */}
                    <line x1={shX + 4} y1={shY + 28} x2={shX + 4} y2={hipY + 8} stroke="#94A3B8" strokeWidth={1.8} />
                    {[42, 56].map((dy) => (
                      <circle key={dy} cx={shX + 9} cy={shY + dy} r={1.8} fill="#CBD5E1" stroke="#475569" strokeWidth={1} />
                    ))}
                    {/* Left chest pocket with crisp medical red cross (+) — centered cleanly inside torso */}
                    <rect x={shX + 9} y={shY + 26} width={14} height={13} rx={2} fill="#FFFFFF" stroke="#64748B" strokeWidth={1.4} />
                    <path d={`M ${shX + 16} ${shY + 29} V ${shY + 36} M ${shX + 12.5} ${shY + 32.5} H ${shX + 19.5}`} stroke="#DC2626" strokeWidth={2.2} strokeLinecap="round" />
                    {/* Properly draped stethoscope around collar with chest-piece bell */}
                    <path
                      d={`M ${shX - 9} ${shY + 2} C ${shX - 13} ${shY + 17}, ${shX - 10} ${shY + 31}, ${shX - 3} ${shY + 33} C ${shX + 6} ${shY + 35}, ${shX + 14} ${shY + 21}, ${shX + 17} ${shY + 2}`}
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                    <path d={`M ${shX - 3} ${shY + 33} L ${shX - 5} ${shY + 44}`} stroke="#1E293B" strokeWidth={2.4} strokeLinecap="round" />
                    <circle cx={shX - 5} cy={shY + 47} r={4.3} fill="#CBD5E1" stroke="#1E293B" strokeWidth={1.8} />
                    <circle cx={shX - 5} cy={shY + 47} r={1.7} fill="#64748B" />
                  </g>
                )}

                {outfit === "uniform" && (
                  <g>
                    {/* Dark Trousers & Belt with Gold Buckle */}
                    {!look && <rect x={-34} y={hipY - 12} width={70} height={32} fill="#0F172A" stroke="#111827" strokeWidth={2.8} />}
                    {!look && <rect x={2} y={hipY - 15} width={9} height={8} rx={1.5} fill="#FACC15" stroke="#111827" strokeWidth={1.8} />}
                    {/* Red Collar Tabs & Gold Chest Shield Badge */}
                    <polygon
                      points={`${shX - 8},${shY - 2} ${shX + 1},${shY + 11} ${shX + 7},${shY + 5} ${shX + 13},${shY + 11} ${shX + 18},${shY - 2}`}
                      fill="#EF4444"
                      stroke="#111827"
                      strokeWidth={2.2}
                    />
                    <circle cx={shX + 12} cy={shY + 22} r={5.5} fill="#FACC15" stroke="#111827" strokeWidth={2} />
                  </g>
                )}

                {outfit === "royal_robe" && (
                  <g>
                    {/* Imperial Gold Crossover Collar & Embroidered Waist Sash */}
                    <path
                      d={`M ${shX - 9} ${shY} L ${shX + 7} ${shY + 26} L ${shX + 18} ${shY} M ${shX + 7} ${shY + 26} L 6 ${hipY + 10}`}
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth={5}
                    />
                    <rect x={-32} y={hipY - 18} width={68} height={11} fill="#F59E0B" stroke="#FEF08A" strokeWidth={2.2} />
                  </g>
                )}

                {outfit === "soccer_jersey" && (
                  <g>
                    {/* Sporty Shorts & Gold Collar Trim + Bold #10 Number */}
                    {!look && <rect x={-34} y={hipY - 14} width={70} height={34} fill="#FFFFFF" stroke="#111827" strokeWidth={2.6} />}
                    <path
                      d={`M ${shX - 9} ${shY - 2} Q ${shX + 4} ${shY + 12} ${shX + 16} ${shY - 2}`}
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth={4.5}
                    />
                    <text
                      x={shX + 5}
                      y={shY + 46}
                      textAnchor="middle"
                      fontSize={22}
                      fontWeight={900}
                      fill="#FACC15"
                      stroke="#111827"
                      strokeWidth={2.8}
                      paintOrder="stroke"
                    >
                      10
                    </text>
                  </g>
                )}

                {outfit === "chef_coat" && (
                  <g>
                    {/* Double-Breasted White Chef Coat + Red Neckerchief */}
                    {!look && <rect x={-34} y={hipY - 12} width={70} height={32} fill="#1E293B" stroke="#111827" strokeWidth={2.6} />}
                    <polygon
                      points={`${shX - 10},${shY} ${shX + 18},${shY} ${shX + 6},${shY + 18}`}
                      fill="#EF4444"
                      stroke="#111827"
                      strokeWidth={2.2}
                    />
                    <line x1={shX - 2} y1={shY + 16} x2={shX - 2} y2={hipY - 12} stroke="#111827" strokeWidth={2.2} />
                    <line x1={shX + 10} y1={shY + 16} x2={shX + 10} y2={hipY - 12} stroke="#111827" strokeWidth={2.2} />
                    <circle cx={shX - 2} cy={shY + 26} r={2.6} fill="#111827" />
                    <circle cx={shX + 10} cy={shY + 26} r={2.6} fill="#111827" />
                    <circle cx={shX - 2} cy={shY + 42} r={2.6} fill="#111827" />
                    <circle cx={shX + 10} cy={shY + 42} r={2.6} fill="#111827" />
                  </g>
                )}

                {outfit === "gym_tank" && (
                  <g>
                    {/* Athletic Tank Top Cutouts & Dark Gym Shorts */}
                    {!look && <rect x={-34} y={hipY - 14} width={70} height={34} fill="#0F172A" stroke="#111827" strokeWidth={2.6} />}
                    <circle cx={shX - 16} cy={shY + 14} r={11} fill={color} stroke="#111827" strokeWidth={2.2} />
                    <circle cx={shX + 18} cy={shY + 14} r={11} fill={color} stroke="#111827" strokeWidth={2.2} />
                    <rect x={-26} y={shY + 28} width={56} height={8} fill="#FACC15" opacity={0.9} />
                  </g>
                )}

                {outfit === "martial_gi" && (
                  <g>
                    {/* Crossover V-Collar Martial Arts Gi & Black Belt */}
                    <path
                      d={`M ${shX - 10} ${shY - 2} L ${shX + 6} ${shY + 34} L ${shX + 18} ${shY - 2}`}
                      fill="none"
                      stroke="#111827"
                      strokeWidth={4}
                    />
                    <rect x={-34} y={hipY - 18} width={70} height={11} fill="#111827" stroke="#FACC15" strokeWidth={1.8} />
                    <path d={`M 4 ${hipY - 10} L -4 ${hipY + 10} M 8 ${hipY - 10} L 16 ${hipY + 10}`} stroke="#111827" strokeWidth={5} strokeLinecap="round" />
                  </g>
                )}

                {outfit === "ao_dai" && (
                  <g>
                    {/* Classic Vietnamese Áo Dài: standing mandarin collar + curved diagonal side-fastening frog seam + sleek straight front panel fold */}
                    <path
                      d={`M ${shX - 10} ${shY - 3} Q ${shX + 2} ${shY + 6} ${shX + 16} ${shY - 3} L ${shX + 15} ${shY + 4} Q ${shX + 2} ${shY + 13} ${shX - 9} ${shY + 4} Z`}
                      fill="rgba(0,0,0,0.22)"
                      stroke={INK}
                      strokeWidth={1.6}
                    />
                    {/* Traditional curved side-fastening áo dài seam (đường cài cúc sườn chéo) */}
                    <path
                      d={`M ${shX + 4} ${shY + 9} Q ${shX + 14} ${shY + 16} ${shX + 18} ${shY + 34} L 18 ${hipY + 2}`}
                      fill="none"
                      stroke="rgba(255,245,228,0.45)"
                      strokeWidth={1.7}
                      strokeLinecap="round"
                    />
                    {/* Subtle straight side-slit panel crease falling smoothly down to the hem */}
                    {onePieceRobe && (
                      <>
                        <path d={`M 14 ${hipY + 4} L ${(15 + robeSw * 0.4).toFixed(1)} ${(robeHem + 2).toFixed(1)}`} stroke="rgba(20,12,8,0.24)" strokeWidth={1.8} strokeLinecap="round" />
                        <path d={`M -13 ${hipY + 6} L ${(-14 + robeSw * 0.4).toFixed(1)} ${(robeHem + 2).toFixed(1)}`} stroke="rgba(20,12,8,0.16)" strokeWidth={1.5} strokeLinecap="round" />
                      </>
                    )}
                  </g>
                )}

                {onePieceRobe && outfit === "ao_the" && (
                  <path d={`M 5 ${hipY + 2} L ${(5 + robeSw * 0.4).toFixed(1)} ${(robeHem + 2).toFixed(1)}`} stroke="rgba(20,12,8,0.26)" strokeWidth={1.8} />
                )}

                {onePieceRobe && outfit === "ao_nau_song" && (
                  <path d={`M 14 ${hipY - 4} L ${(15 + robeSw * 0.4).toFixed(1)} ${(robeHem + 2).toFixed(1)}`} stroke="rgba(20,12,8,0.22)" strokeWidth={1.8} />
                )}

                {onePieceRobe && outfit === "ao_thay_cung" && (
                  <path d={`M -2 ${hipY - 6} l -1 ${(robeHem - hipY) * 0.72} M 6 ${hipY - 6} l 2 ${(robeHem - hipY) * 0.7}`} stroke="#C9A646" strokeWidth={4} strokeLinecap="round" />
                )}

                {onePieceRobe && outfit === "ao_thay_mo" && (
                  <>
                    <path d={`M -4 ${hipY - 6} L ${(-5 + robeSw * 0.35).toFixed(1)} ${(robeHem + 2).toFixed(1)} L ${(10 + robeSw * 0.35).toFixed(1)} ${(robeHem + 2).toFixed(1)} L 11 ${hipY - 6} Z`} fill="#A82A2A" stroke={INK} strokeWidth={1.5} />
                    <path d={`M 3.5 ${hipY - 4} L ${(2.5 + robeSw * 0.35).toFixed(1)} ${robeHem.toFixed(1)}`} stroke="#E2AC3E" strokeWidth={2.2} strokeDasharray="5 5" />
                  </>
                )}

                {onePieceRobe && outfit === "doctor_coat" && (
                  <>
                    <path d={`M 7 ${hipY + 2} L ${(7 + robeSw * 0.3).toFixed(1)} ${(robeHem + 3).toFixed(1)}`} stroke="#64748B" strokeWidth={2.1} />
                    <rect x={-19} y={hipY + 10} width={14} height={14} rx={2.5} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.5} />
                    <rect x={10} y={hipY + 10} width={14} height={14} rx={2.5} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.5} />
                  </>
                )}

                {cleanCustomOutfitSvg && (
                  <g
                    transform={`translate(${(shX * 0.5).toFixed(1)} ${((shY + hipY) / 2).toFixed(1)})`}
                    dangerouslySetInnerHTML={{__html: cleanCustomOutfitSvg}}
                  />
                )}

                {customRig?.customOutfitNode}

                {/* Left-edge 3D Cel-Shade Crescent inside the bean torso (skip for continuous long robes so waist blends seamlessly) */}
                {!(ROBES.has(outfit) && !isSeated) && (
                  <path
                    d={`M ${shX - 13} ${shY + 4}
                        C ${shX - 23} ${shY + 24}, -21 ${hipY - 12}, -12 ${hipY + 3}
                        Q -4 ${hipY + 7}, -4 ${hipY + 2}
                        C -12 ${hipY - 14}, ${shX - 13} ${shY + 24}, ${shX - 6} ${shY + 4} Z`}
                    fill="#0F172A"
                    opacity={outfit === "none" ? 0.14 : 0.18}
                  />
                )}

                {outfit === "none" && !look && (
                  /* Subtle Role Sash / Tie Accent when no outfit is worn */
                  <path
                    d={`M ${shX - 8} ${shY + 3} Q ${shX + 2} ${shY + 16} ${shX + 10} ${shY + 3}`}
                    fill="none"
                    stroke={accent}
                    strokeWidth={5}
                  />
                )}
              </g>

              {/* Outer Crisp Storybook Contour on top of clipped outfit (onePieceRobe draws ONE unbroken straight contour from collar to hem!) */}
              {ROBES.has(outfit) && !isSeated && !onePieceRobe ? (
                <path
                  d={`M ${look ? -20 : -16} ${hipY + 2}
                      C -26 ${hipY - 12}, ${shX - 28} ${shY + 24}, ${shX - 15} ${shY}
                      Q ${shX} ${shY - 6}, ${shX + 15} ${shY}
                      C ${shX + 26} ${shY + 24}, 28 ${hipY - 12}, ${look ? 21 : 18} ${hipY + 2}`}
                  fill="none"
                  stroke={INK}
                  strokeWidth={look ? 3.8 : 4.6}
                  strokeLinecap="round"
                />
              ) : (
                <path d={torsoD} fill="none" stroke={INK} strokeWidth={look ? 3.8 : 4.6} />
              )}
            </g>
          );
        })(torsoUp[0], torsoUp[1])}
        </g>

        {!((bottom as string) === "shorts" || (look && (bottom as string) === "trousers")) || pose === "crouch_inspect" || pose === "wash" || isMartialKick ? (
          (() => {
            const rKneelFoot = isKneel || Boolean(rFootO?.flat);
            const rEndY = look && !rKneelFoot && (bottom === "trousers" || seatedSkirt) ? rFootY - 4 : rFootY;
            const sharpR = Boolean(customRig?.joints) || isKneel || useLegIK || (isSeated && !customRig?.joints) || pose === "crouch_inspect";
            const rPath = sharpR ? `M ${legRootR[0]} ${legRootR[1]} L ${rKneeX} ${rKneeY} L ${rFootX} ${rEndY}` : `M ${legRootR[0]} ${legRootR[1]} Q ${rKneeX} ${rKneeY} ${rFootX} ${rEndY}`;
            return (
              <>
                {/* Front Leg (trouser colour + warm ink outline; crisp articulated 2-bone knee for locomotion & deep squat) */}
                <path d={rPath} stroke={INK} strokeWidth={look ? (seatedSkirt ? 27 : bottom === "trousers" ? 20 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d={rPath} stroke={look ? (bottom === "trousers" || seatedSkirt ? PANTS_C : SKIN) : INK} strokeWidth={look ? (seatedSkirt ? 22 : bottom === "trousers" ? 15.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {bottom === "shorts" ? (
                  <path d={shortsPath(legRootR, [rKneeX, rKneeY], [rFootX, rFootY])} stroke={PANTS_C} strokeWidth={17} strokeLinecap="butt" fill="none" />
                ) : null}
              </>
            );
          })()
        ) : null}
        {/* Front Foot (smooth Vietnamese rustic sandal or neat dark shoe flush on the floor) */}
        {renderStoryFoot(
          isKneel ? rFootX - 3 : rFootO ? rFootO.cx : rFootX + 5,
          isKneel ? rFootY + 2.5 : rFootO ? rFootO.cy : rFootY + 1.5,
          isKneel || rFootO?.flat ? 10.5 : 12.2,
          isKneel || rFootO?.flat ? 4.5 : 5.3,
          isKneel ? undefined : rFootO ? rFootO.rot : rFootPitch,
          false,
          isKneel || Boolean(rFootO?.flat),
        )}

        {/* Skirts (per-character silhouette) */}
        {(bottom === "skirt" || bottom === "long_skirt") && !isSeated && drape ? (
          <path d={drape.d} fill={PANTS_C} stroke={LIMB_OUTLINE} strokeWidth={3} strokeLinejoin="round" />
        ) : null}
        {(bottom === "skirt" || bottom === "long_skirt") && !isSeated && !drape ? (() => {
          const hem = Math.min(-6, hipY + (bottom === "skirt" ? 38 : 60));
          const flare = bottom === "skirt" ? 36 : 40;
          const sway = Math.sin(f * 0.1 + colorSeed) * 2;
          const isEthnicSkirt = outfit === "ao_tho_cam" || outfit === "ao_cham_nu";
          return (
            <g transform={hipX ? `translate(${hipX.toFixed(1)} 0)` : undefined}>
              <path
                d={`M -22 ${hipY - 4} L 24 ${hipY - 4} L ${flare + sway} ${hem} Q 2 ${hem + 8} ${-flare + 4 + sway} ${hem} Z`}
                fill={PANTS_C}
                stroke={LIMB_OUTLINE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              {isEthnicSkirt && (
                <>
                  {/* Woven crimson + gold + teal highland brocade skirt hem border */}
                  <path
                    d={`M ${-flare + 6 + sway} ${hem - 9} Q 2 ${hem - 2} ${flare - 2 + sway} ${hem - 9} L ${flare + sway} ${hem} Q 2 ${hem + 8} ${-flare + 4 + sway} ${hem} Z`}
                    fill="#B83232"
                    stroke={LIMB_OUTLINE}
                    strokeWidth={1.8}
                  />
                  <path
                    d={`M ${-flare + 7 + sway} ${hem - 4.5} Q 2 ${hem + 2.5} ${flare - 1 + sway} ${hem - 4.5}`}
                    fill="none"
                    stroke="#E8B84B"
                    strokeWidth={2.6}
                    strokeDasharray="6 5"
                  />
                </>
              )}
              <path d={`M -6 ${hipY + 6} L ${-10 + sway} ${hem - 2} M 10 ${hipY + 6} L ${12 + sway} ${hem - 2}`} stroke="rgba(0,0,0,0.22)" strokeWidth={2} />
            </g>
          );
        })() : null}

        {armUnderHead && !isTrueSideProfile && !armCast && backArm}
        {armUnderHead && frontArm}
        {/* Subtle Warm Shaded Neck connecting head organically to collar (eliminates floating lollipop head!) */}
        {look && (
          <path
            d={`M ${shX - 7.5} ${shY + 4} L ${shX - 6.5} ${headY + 34} L ${shX + 7.5} ${headY + 34} L ${shX + 8.5} ${shY + 4} Q ${shX + 0.5} ${shY + 9} ${shX - 7.5} ${shY + 4} Z`}
            fill={SKIN_SHADE}
            stroke={INK}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
        )}
        {/* Large Expressive Cartoon Head with 3D Crescent Shading & Subtle Nod */}
        <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>
          {/* Women's back hair behind head (long/half_up/parted_shoulder are drawn behind torso above) */}
          {view !== "back" && extraHair && extraHair !== "long" && extraHair !== "half_up" && extraHair !== "parted_shoulder" && (
            <g transform={`translate(${headX} ${headY})`}>{hairFront(extraHair, hairCtx(view === "side"))[0]}</g>
          )}
          {look && view !== "back" && hat !== "khan_mo_qua" && hairStyle === "none" && gender === "f" && (age === "adult" || age === "teen") ? (
            <path
              transform={`translate(${headX} ${headY})`}
              d="M -46 -18 Q -52 22 -44 58 Q -32 66 -20 58 L 20 58 Q 32 66 44 58 Q 52 22 46 -18 Q 0 -68 -46 -18 Z"
              fill="#2E1F18"
              stroke={INK}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          ) : null}
          {/* Grandma default back chignon bun (when hairStyle === "none") */}
          {look && view !== "back" && hat !== "khan_mo_qua" && hairStyle === "none" && gender === "f" && age === "elder" && view === "side" && (
            <g transform={`translate(${headX} ${headY})`}>
              <path d="M -52 -6 L -30 28" stroke="#5C3824" strokeWidth={3.4} strokeLinecap="round" />
              <circle cx={-53} cy={-7} r={3.4} fill="#8C5230" stroke={INK} strokeWidth={1.6} />
              <ellipse cx={-42} cy={12} rx={15} ry={16.5} fill="#EBE6DC" stroke="#4A4139" strokeWidth={2.6} />
              <path d="M -51 6 Q -42 2 -34 10 M -49 16 Q -40 13 -33 20" fill="none" stroke="#BCB3A4" strokeWidth={2} strokeLinecap="round" />
              <path d="M -33 1 Q -29 12 -33 23" fill="none" stroke="#3D2B22" strokeWidth={3.6} strokeLinecap="round" />
            </g>
          )}
          {/* Delicate Storybook Ears tucked cleanly behind the jaw edge (front view: both sides; side view: near ear drawn on top after hair!) */}
          {look && view === "front" && hat !== "khan_mo_qua" && (
            <g transform={`translate(${headX} ${headY})`}>
              {[-1, 1].map((sd) => (
                <g key={sd}>
                  <ellipse cx={sd * 42} cy={5} rx={6.8} ry={9.2} fill={color} stroke={INK} strokeWidth={2.8} />
                  <path d={`M ${sd * 41} 1 Q ${sd * 44} 5 ${sd * 41} 9`} fill="none" stroke={SKIN_SHADE} strokeWidth={1.8} strokeLinecap="round" />
                  {gender === "f" && age === "elder" && <circle cx={sd * 42} cy={13.2} r={2.3} fill="#EED9A7" stroke={INK} strokeWidth={1.2} />}
                  {gender === "f" && age === "middle" && (
                    <g>
                      <circle cx={sd * 42} cy={13.4} r={2.6} fill="#F2C864" stroke={INK} strokeWidth={1.2} />
                      <circle cx={sd * 42 - 0.6} cy={12.6} r={0.85} fill="#FFF7D6" />
                    </g>
                  )}
                </g>
              ))}
            </g>
          )}
          {/* Base Sculpted Rounded Head */}
          <ellipse cx={headX} cy={headY} rx={42} ry={look ? 40.5 : 42} fill={color} stroke={INK} strokeWidth={look ? 3.8 : 4.5} />
          {/* Warm Crescent 3D Shadow along the back/bottom jaw */}
          <path
            d={`M ${headX - 24} ${headY - 31}
                A 39 ${look ? 37.5 : 39} 0 0 0 ${headX + 14} ${headY + (look ? 35.5 : 37)}
                A 37 ${look ? 38.5 : 40} 0 0 1 ${headX - 24} ${headY - 31} Z`}
            fill={SKIN_SHADE}
            opacity={look ? 0.56 : 0.85}
          />
          {/* Subtle Soft Warm Crown Highlight */}
          {look && !ghost && mood !== "dead" && (
            <ellipse
              cx={headX + 12}
              cy={headY - 22}
              rx={15}
              ry={7.5}
              transform={`rotate(18 ${headX + 12} ${headY - 22})`}
              fill="#FFF8EE"
              opacity={eerie ? 0.14 : 0.22}
            />
          )}
          {/* Gentle Warm Living Cheek Blush (enhanced rosy blush & cute hatch dashes for shy/happy/celebrate!) */}
          {look && view !== "back" && !ghost && mood !== "dead" && (
            <g transform={view === "side" ? "translate(-7 0)" : "translate(-15 0)"}>
              <ellipse
                cx={headX - 1}
                cy={headY + 11}
                rx={mood === "shy" ? 8.2 : 6.4}
                ry={mood === "shy" ? 4.8 : 3.6}
                fill={SKIN_BLUSH}
                opacity={mood === "shy" ? 0.58 : mood === "celebrate" ? 0.44 : eerie ? 0.22 : 0.3}
              />
              <ellipse
                cx={headX + 32}
                cy={headY + 11}
                rx={mood === "shy" ? 8.2 : 6.4}
                ry={mood === "shy" ? 4.8 : 3.6}
                fill={SKIN_BLUSH}
                opacity={mood === "shy" ? 0.58 : mood === "celebrate" ? 0.44 : eerie ? 0.22 : 0.3}
              />
              {(mood === "shy" || (!eerie && age !== "elder" && age !== "middle" && (mood === "happy" || mood === "celebrate"))) && (
                <g stroke="#D96B68" strokeWidth={1.35} strokeLinecap="round" opacity={mood === "shy" ? 0.72 : 0.42}>
                  <path d={`M ${headX - 4} ${headY + 12.5} l 2 -3.2 M ${headX - 0.5} ${headY + 12.5} l 2 -3.2`} />
                  <path d={`M ${headX + 29.5} ${headY + 12.5} l 2 -3.2 M ${headX + 33} ${headY + 12.5} l 2 -3.2`} />
                </g>
              )}
            </g>
          )}
          {/* Re-stroke head outline cleanly on top of shading */}
          <ellipse cx={headX} cy={headY} rx={42} ry={look ? 40.5 : 42} fill="none" stroke={INK} strokeWidth={look ? 3.8 : 4.5} />

          {view === "back" && !longBackHair && backHair}
          {/* Clip upper-crown hair strictly beneath the nón lá brim so ZERO stray hair pokes out above the conical hat! */}
          {(() => {
            const hatHairClipId = hat === "non_la" ? `nonla-hair-clip-${seed}-${Math.round(x)}-${Math.round(y)}` : undefined;
            return (
              <>
                {hatHairClipId && (
                  <defs>
                    <clipPath id={hatHairClipId}>
                      <rect x={-75} y={-13} width={150} height={115} />
                    </clipPath>
                  </defs>
                )}
                {/* Hair (under any hat; upper crown cleanly concealed inside nón lá) */}
                {view !== "back" && extraHair && (
                  <g transform={`translate(${headX} ${headY})`} clipPath={hatHairClipId ? `url(#${hatHairClipId})` : undefined}>
                    {hairFront(extraHair, hairCtx(view === "side"))[1]}
                  </g>
                )}
                {/* Delicate Side-View Ear resting organically over temple hairline edge (gives instant 3/4 depth!) */}
                {look && view === "side" && hat !== "khan_mo_qua" && extraHair !== "long" && extraHair !== "mai_ngo" && extraHair !== "wavy_lob" && extraHair !== "wolf_bob" && (
                  <g transform={`translate(${headX} ${headY})`}>
                    <path
                      d="M -36 -3 C -44 -5, -47 4, -44 12 C -41 17, -34 17, -32 11"
                      fill={color}
                      stroke={INK}
                      strokeWidth={2.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M -39 2 C -42 5, -41 10, -37 11" fill="none" stroke={SKIN_SHADE} strokeWidth={1.8} strokeLinecap="round" />
                    {/* Tiny dignified gold/pearl stud earring for Vietnamese Grandma & Middle-Aged Aunt/Mom */}
                    {gender === "f" && age === "elder" && <circle cx={-38.5} cy={14.8} r={2.4} fill="#EED9A7" stroke={INK} strokeWidth={1.2} />}
                    {gender === "f" && age === "middle" && (
                      <g>
                        <circle cx={-38.5} cy={15.2} r={2.7} fill="#F2C864" stroke={INK} strokeWidth={1.2} />
                        <circle cx={-39.1} cy={14.4} r={0.85} fill="#FFF7D6" />
                      </g>
                    )}
                  </g>
                )}
                {hairStyle === "side_swoop" && (
                  <g transform={`translate(${headX} ${headY})`} clipPath={hatHairClipId ? `url(#${hatHairClipId})` : undefined}>
                    {/* Black side-swept fringe: thick at the back of the crown, one sharp lock dipping over the forehead */}
                    <path
                      d="M -38 -19 C -42 -46, 8 -58, 34 -34 Q 42 -26, 42 -15
                         Q 32 -24, 20 -26 L 22 -33 Q 8 -26, -4 -27 L -2 -34
                         Q -16 -26, -28 -22 Q -34 -21, -38 -19 Z"
                      fill="#1E1918"
                      stroke={INK}
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                    />
                    {/* Sheen */}
                    <path d="M -20 -42 Q -2 -50, 18 -44" fill="none" stroke="#475569" strokeWidth={3} strokeLinecap="round" />
                  </g>
                )}

                {/* Age / gender hair when no explicit hair style is set */}
                {look && view !== "back" && hat !== "khan_mo_qua" && hairStyle === "none" && (age !== "adult" || gender) && (() => {
                  const grey = age === "elder";
                  const fill = grey ? "#DFDAD0" : "#1E1918";
                  const f = gender === "f";
                  return (
                    <g transform={`translate(${headX} ${headY})`} clipPath={hatHairClipId ? `url(#${hatHairClipId})` : undefined}>
                      {f && age === "elder" ? (
                        // grandma: sleek naturally parted silver hair hugging the crown smoothly (no tall puff!)
                        <>
                          <path d="M -42.5 2 C -45 -40, -22 -46.5, 1 -46.5 C 24 -46.5, 45 -38, 42.5 -3 Q 34 -21, 12 -26.5 Q 3 -22, -5 -27.5 Q -29 -23.5, -42.5 2 Z" fill="#EBE6DC" stroke="#4A4139" strokeWidth={2.6} strokeLinejoin="round" />
                          <path d="M -28 -32 Q -10 -40 14 -38" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.34} />
                          <path d="M -32 -20 Q -12 -32 16 -32 M -37 -8 Q -21 -22 -6 -26 M 24 -34 Q 33 -25 37 -12" fill="none" stroke="#BCB3A4" strokeWidth={1.7} strokeLinecap="round" />
                        </>
                      ) : f && age !== "child" ? (
                        // young woman: crown with a side part, small bun on top (long hair is drawn behind the head)
                        <>
                          <circle cx={0} cy={-50} r={12} fill="#2E1F18" stroke={INK} strokeWidth={2.5} />
                          <rect x={-5} y={-42} width={10} height={4} rx={2} fill="#F472B6" />
                          <path d="M -42 -6 C -46 -46, 38 -52, 43 -8 Q 34 -28, 10 -31 Q 2 -24, -6 -30 Q -28 -28, -42 -6 Z" fill="#2E1F18" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                        </>
                      ) : age === "child" && !f ? (
                        // little boy: short bowl cut + one curl sticking up
                        <>
                          <path d="M -42 -4 C -46 -46, 42 -48, 42 -4 Q 38 -14, 30 -12 L 26 -22 Q 0 -30, -26 -22 L -30 -12 Q -38 -14, -42 -4 Z" fill="#2E1F18" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                          <path d="M 2 -44 C -4 -56, 12 -60, 10 -50" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
                        </>
                      ) : grey ? (
                        // grandpa fallback cap: soft receding silver hair
                        <>
                          <path d="M -42 -4 C -44 -40, 42 -43, 42 -4 Q 37 -24, 24 -30 Q 0 -36, -24 -30 Q -37 -24, -42 -4 Z" fill={fill} stroke="#4A4139" strokeWidth={2.5} strokeLinejoin="round" />
                          <path d="M -26 -28 Q 0 -36 26 -28" fill="none" stroke="#B6AEA0" strokeWidth={1.8} strokeLinecap="round" />
                        </>
                      ) : (
                        // hair cap (black)
                        <path d="M -40 -12 C -44 -46, 40 -50, 41 -12 Q 28 -28, 0 -28 Q -26 -28, -40 -12 Z" fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                      )}
                      {f && age === "child" ? (
                        // two pigtails
                        <>
                          <path d="M -38 -14 q -18 6 -16 24 q 10 -10 18 -16 z" fill={fill} stroke={INK} strokeWidth={2.5} />
                          <path d="M 38 -14 q 18 6 16 24 q -10 -10 -18 -16 z" fill={fill} stroke={INK} strokeWidth={2.5} />
                        </>
                      ) : null}
                    </g>
                  );
                })()}
              </>
            );
          })()}

          {/* Role Headwear (Crown, Scholar Hat, Official Hat, Cap) */}
          {hat === "crown" && (
            <g transform={`translate(${headX} ${headY - 38})`}>
              <polygon
                points="-30,6 -24,-22 -10,-8 0,-28 10,-8 24,-22 30,6"
                fill="#FFD60A"
                stroke="#111827"
                strokeWidth={3.5}
              />
              <circle cx={0} cy={-6} r={5} fill="#EF4444" stroke="#111827" strokeWidth={2} />
            </g>
          )}
          {hat === "scholar" && (
            <g transform={`translate(${headX} ${headY - 36})`}>
              <path d="M -42 22 C -46 -22, 46 -22, 42 22 Q 0 12, -42 22 Z" fill="#1F2933" stroke="#0B0F17" strokeWidth={2.6} strokeLinejoin="round" />
              <path d="M -41 16 Q 0 6, 41 16" fill="none" stroke="#C9A646" strokeWidth={3} />
            </g>
          )}
          {hat === "official" && (
            <g transform={`translate(${headX} ${headY - 36})`}>
              {/* mũ cánh chuồn: black dome + two long flat wings */}
              <ellipse cx={-56} cy={0} rx={24} ry={6} fill="#1F2933" stroke="#0B0F17" strokeWidth={2.4} />
              <ellipse cx={56} cy={0} rx={24} ry={6} fill="#1F2933" stroke="#0B0F17" strokeWidth={2.4} />
              <path d="M -40 20 C -44 -24, 44 -24, 40 20 Q 0 10, -40 20 Z" fill="#1F2933" stroke="#0B0F17" strokeWidth={2.6} strokeLinejoin="round" />
              <path d="M -39 14 Q 0 4, 39 14" fill="none" stroke="#C9A646" strokeWidth={3} />
            </g>
          )}
          {hat === "cap" && (
            <g transform={`translate(${headX} ${headY - 34})`}>
              <path d="M -30 4 Q 0 -26 28 4 Z" fill="#4A6FA5" stroke="#111827" strokeWidth={3.5} />
              <line x1={-8} y1={4} x2={38} y2={4} stroke="#4A6FA5" strokeWidth={7} />
            </g>
          )}
          {hat === "tophat" && (
            <g transform={`translate(${headX} ${headY - 36})`}>
              {/* Tycoon / Capitalist Top Hat with Golden "$" Band */}
              <ellipse cx={0} cy={4} rx={38} ry={7} fill="#0F172A" stroke="#111827" strokeWidth={3.5} />
              <rect x={-24} y={-34} width={48} height={38} rx={4} fill="#1E293B" stroke="#111827" strokeWidth={3.5} />
              <rect x={-24} y={-8} width={48} height={10} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
              <text x={4} y={-14} textAnchor="middle" fontSize={15} fontWeight={900} fill="#FACC15" stroke="#111827" strokeWidth={2.5} paintOrder="stroke">
                $
              </text>
            </g>
          )}
          {outfit === "ao_tang" && !ghost && (hat === "none" || !hat) && (
            <g transform={`translate(${headX} ${headY - 24})`}>
              {/* khăn tang: white mourning band round the forehead, two tails hanging at the back */}
              <path d="M -44 8 C -42 -4, 42 -4, 44 8 L 43 -2 C 40 -14, -40 -14, -43 -2 Z" fill="#F7F4EC" stroke="#9CA3AF" strokeWidth={2} strokeLinejoin="round" />
              <path d="M -42 4 Q -54 18 -50 36 L -44 34 Q -46 18 -38 6 Z" fill="#F7F4EC" stroke="#9CA3AF" strokeWidth={1.8} />
            </g>
          )}
          {hat === "khan_dong" && (
            <g transform={`translate(${headX} ${headY - 38})`}>
              {/* khăn đóng (as in the reference): a flat cylinder band on the crown, horizontal wraps, small ^ fold in front.
                  Sits ABOVE the eyebrows: bottom edge ≈ 14 px above the eyes. */}
              <path d="M -40 14 C -43 -2, -39 -10, -29 -12 L 29 -12 C 39 -10, 43 -2, 40 14 Q 0 5, -40 14 Z" fill="#1F2933" stroke="#0B0F17" strokeWidth={2.6} strokeLinejoin="round" />
              <path d="M -39 5 Q 0 -3, 39 5 M -36 -4 Q 0 -10, 36 -4" fill="none" stroke="#3E4C59" strokeWidth={1.8} strokeLinecap="round" />
            </g>
          )}
          {hat === "khan_piau" && (
            <g transform={`translate(${headX} ${headY - 38})`}>
              {/* Highland ethnic brocade turban (khăn piêu / khăn vấn thổ cẩm) sitting cleanly above the brow */}
              <path d="M -42 15 C -46 -3, -34 -16, 0 -17 C 34 -16, 46 -3, 42 15 Q 0 5, -42 15 Z" fill="#1E2B3D" stroke="#0B0F17" strokeWidth={2.8} strokeLinejoin="round" />
              <path d="M -41 8 Q 0 -1, 41 8" fill="none" stroke="#C93A3A" strokeWidth={5.2} strokeLinecap="round" />
              <path d="M -38 1 Q 0 -7, 38 1" fill="none" stroke="#E8B84B" strokeWidth={2.2} strokeDasharray="5 4" strokeLinecap="round" />
              {/* Colorful side brocade yarn tassels (tua rua thổ cẩm) */}
              <path d="M -40 11 L -46 25 M -36 12 L -40 27" stroke="#DC2626" strokeWidth={3} strokeLinecap="round" />
              <circle cx={-46} cy={26} r={2.8} fill="#F59E0B" stroke="#0B0F17" strokeWidth={1.2} />
            </g>
          )}
          {hat === "khan_dao" && (
            <g transform={`translate(${headX} ${headY - 40})`}>
              {/* Red Dao tall wrapped crimson turban with silver brow studs (khăn vấn Dao Đỏ) */}
              <path d="M -42 17 C -48 -6, -34 -24, 0 -25 C 34 -24, 48 -6, 42 17 Q 0 7, -42 17 Z" fill="#A82424" stroke="#0B0F17" strokeWidth={2.8} strokeLinejoin="round" />
              <path d="M -40 8 Q 0 -2, 40 8 M -36 -4 Q 0 -13, 36 -4" fill="none" stroke="#7F1D1D" strokeWidth={2.4} strokeLinecap="round" />
              <path d="M -41 13 Q 0 4, 41 13" fill="none" stroke="#1E293B" strokeWidth={4.5} />
              {/* Gleaming silver coin studs across front brow */}
              {[-22, -8, 6, 20].map((sx) => (
                <circle key={sx} cx={sx} cy={10} r={2.4} fill="#E2E8F0" stroke="#0B0F17" strokeWidth={1} />
              ))}
              {/* Short trailing crimson cloth fringe at back */}
              <path d="M -39 15 Q -48 26 -44 37" fill="none" stroke="#B91C1C" strokeWidth={4.5} strokeLinecap="round" />
            </g>
          )}
          {hat === "khan_ran_rung" && (
            <g transform={`translate(${headX} ${headY - 26})`}>
              {/* Highland forest brocade forehead wrap with knotted tails behind */}
              <path d="M -40 5 Q -54 11 -58 24 M -39 8 Q -50 18 -51 30" stroke="#992A2A" strokeWidth={4.8} strokeLinecap="round" fill="none" />
              <path d="M -42 8 Q 0 1, 42 8 L 41 -2 Q 0 -9, -41 -2 Z" fill="#8C2828" stroke="#0B0F17" strokeWidth={2.4} strokeLinejoin="round" />
              <path d="M -36 3 Q 0 -3, 36 3" fill="none" stroke="#E8B84B" strokeWidth={2} strokeDasharray="5 4" />
            </g>
          )}
          {hat === "mu_coi" && (
            <g transform={`translate(${headX} ${headY - 36})`}>
              {/* Iconic Vietnamese Olive Pith Helmet (Mũ cối cán bộ / kiểm lâm / bộ đội) */}
              <path d="M -54 12 Q 0 21 54 12 Q 48 4 40 2 C 36 -28, -36 -28, -40 2 Q -48 4 -54 12 Z" fill="#4F6843" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" />
              <path d="M -40 3 Q 0 9 40 3" fill="none" stroke="#2D3D26" strokeWidth={4.2} />
              {/* Subtle red-gold star emblem at front */}
              <circle cx={14} cy={-7} r={5.5} fill="#B91C1C" stroke="#F5C542" strokeWidth={1.4} />
              <circle cx={14} cy={-7} r={2} fill="#FDE047" />
            </g>
          )}
          {hat === "mu_kepi" && (
            <g transform={`translate(${headX} ${headY - 38})`}>
              {/* Vietnamese Officer Peaked Cap (Mũ kê-pi công an / biên phòng) with Red Band, Visor & Gold Star */}
              <path d="M -42 10 L -48 -14 Q 0 -24 50 -14 L 42 10 Z" fill="#476B4C" stroke="#0B0F17" strokeWidth={2.8} strokeLinejoin="round" />
              {/* Crimson cap band */}
              <path d="M -42 10 Q 0 15 42 10 L 42 2 Q 0 7 -42 2 Z" fill="#B92A2A" stroke="#0B0F17" strokeWidth={2} />
              {/* Glossy black front visor extending forward (+X) */}
              <path d="M 6 11 Q 36 12 58 20 Q 34 21 4 15 Z" fill="#111827" stroke="#0B0F17" strokeWidth={2.2} strokeLinejoin="round" />
              {/* Gold star emblem */}
              <circle cx={15} cy={-4} r={5.8} fill="#B91C1C" stroke="#F5C542" strokeWidth={1.6} />
              <circle cx={15} cy={-4} r={2.2} fill="#FDE047" />
            </g>
          )}

          {isExtraHat(hat) && (
            <g transform={`translate(${headX} ${headY})`}>
              <ExtraHatArt hat={hat} ink={INK} seed={colorSeed} back={view === "back"} side={view === "side"} />
            </g>
          )}
          {hat === "non_la" && (
            <g transform={`translate(${headX} ${headY - 30})`}>
              {/* Delicate traditional cloth chin-strap (quai nón lá) curving softly along the jaw */}
              {look && view !== "back" && (
                <path
                  d="M -31 19 Q -18 68 8 69 Q 27 68 35 19"
                  fill="none"
                  stroke="#91483A"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.78}
                />
              )}
              {/* Refined Traditional Vietnamese Conical Palm-Leaf Hat (Nón Lá — wide brim covering hair & forehead cleanly) */}
              <path
                d="M -58 14 L 0 -36 L 58 14 Q 0 22 -58 14 Z"
                fill={look ? "#E6CA82" : "#FDE68A"}
                stroke={INK}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              {/* Subtle under-brim shadow strip */}
              <path d="M -56 14 Q 0 21 56 14 Q 0 17 -56 14 Z" fill="rgba(48, 28, 12, 0.28)" />
              {/* Subtle back-slope shadow */}
              <path d="M -58 14 L 0 -36 L -14 17 Q -36 17 -58 14 Z" fill="rgba(110, 70, 20, 0.16)" />
              <path d="M -43 1 Q 0 9 43 1 M -27 -12 Q 0 -6 27 -12 M -12 -24 Q 0 -21 12 -24" fill="none" stroke="#B5893C" strokeWidth={1.8} />
              <line x1={0} y1={-36} x2={-25} y2={16} stroke="#9E732F" strokeWidth={1.5} opacity={0.52} />
              <line x1={0} y1={-36} x2={25} y2={16} stroke="#9E732F" strokeWidth={1.5} opacity={0.52} />
              <line x1={0} y1={-36} x2={0} y2={18} stroke="#9E732F" strokeWidth={1.3} opacity={0.42} />
            </g>
          )}
          {hat === "chef_hat" && (
            <g transform={`translate(${headX} ${headY - 36})`}>
              {/* Puffy White Chef Toque */}
              <path
                d="M -24 4 C -34 -12, -22 -30, -10 -24 C -4 -36, 12 -36, 16 -24 C 28 -28, 34 -10, 24 4 Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth={3.5}
              />
              <rect x={-24} y={-2} width={48} height={10} rx={3} fill="#F8FAFC" stroke="#111827" strokeWidth={3} />
            </g>
          )}
          {hat === "headband" && (
            <g transform={`translate(${headX} ${headY - 24})`}>
              {/* Athletic / Martial Arts Red Headband with Trailing Tails */}
              <path d="M -38 6 Q -54 0 -62 12 M -38 8 Q -52 12 -58 22" stroke="#EF4444" strokeWidth={5} strokeLinecap="round" fill="none" />
              <rect x={-40} y={0} width={80} height={11} rx={5} fill="#EF4444" stroke="#111827" strokeWidth={3} />
            </g>
          )}
          {hat === "three_tuft" && (
            <g transform={`translate(${headX} ${headY - 40})`}>
              {/* Traditional Vietnamese Kid Three-Tuft Hair (Đầu Ba Chõm) */}
              <ellipse cx={0} cy={-4} rx={9} ry={12} fill="#111827" />
              <ellipse cx={-24} cy={6} rx={8} ry={10} transform="rotate(-28 -24 6)" fill="#111827" />
              <ellipse cx={24} cy={6} rx={8} ry={10} transform="rotate(28 24 6)" fill="#111827" />
              <circle cx={0} cy={4} r={3.5} fill="#EF4444" />
            </g>
          )}
          {cleanCustomHatSvg && hat === "none" && (
            <g transform={`translate(${headX} ${headY})`} dangerouslySetInnerHTML={{__html: cleanCustomHatSvg}} />
          )}

          {/* story mode: side view uses natural 3/4 gaze toward partner (+X) so characters ACTUALLY look at each other when talking; front view centers on viewer */}
          <g transform={look ? (view === "side" ? "translate(-7 0)" : "translate(-15 0)") : undefined} display={view === "back" ? "none" : undefined}>
          {/* Expressive Cartoon Eyes + Lidded Half-Blink + Pupils + Eyebrows + Under-eye Bags */}
          {mood === "cool" || accessory === "scammer_bling" ? (
            <g>
              {/* Deal-With-It / Lùa Gà Golden-Framed Dark Shades */}
              <rect
                x={headX - 6}
                y={headY - 14}
                width={20}
                height={13}
                rx={3}
                fill="#111827"
                stroke={accessory === "scammer_bling" ? "#FACC15" : "#111827"}
                strokeWidth={2.5}
              />
              <rect
                x={headX + 18}
                y={headY - 14}
                width={20}
                height={13}
                rx={3}
                fill="#111827"
                stroke={accessory === "scammer_bling" ? "#FACC15" : "#111827"}
                strokeWidth={2.5}
              />
              <line x1={headX - 18} y1={headY - 9} x2={headX + 38} y2={headY - 9} stroke="#111827" strokeWidth={3.5} />
              <line x1={headX - 3} y1={headY - 11} x2={headX + 6} y2={headY - 11} stroke="#FFFFFF" strokeWidth={2} />
              <line x1={headX + 21} y1={headY - 11} x2={headX + 30} y2={headY - 11} stroke="#FFFFFF" strokeWidth={2} />
            </g>
          ) : look ? (
            // Living Vietnamese storybook eye engine:
            // - Per-character eye archetypes (age, gender & character identity hash)
            // - Context-aware saccadic gaze (holds + crisp 5-frame glances, never dead-fixed)
            // - Clipped sclera + moving iris/pupil + dynamic upper/lower eyelids & asymmetric emotions
            (() => {
              const ex: readonly [number, number] = [headX + 5.5, headX + 25.5];
              const ey = headY - 1.6;
              const isElder = age === "elder";
              const isFemale = gender === "f";
              const idHash = colorKey ? hashKey(colorKey) : seed * 17 + 3;
              const arch = resolveEyeArchetype(age, gender, idHash, eyeStyle, INK);
              const eyeUid = `e-${seed}-${idHash % 997}-${Math.round(x)}-${Math.round(y)}`;
              // When wearing nón lá, its conical brim rests across the brow line — cleanly hide brows & top forehead crease!
              const hideBrows = hat === "non_la";
              const browColor = isElder ? "#8C8478" : INK;
              const isPanicShock = mood === "shock" || pose === "panic" || pose === "fall_sit" || pose === "trip";
              const isThinking = pose === "think" || mood === "confused";
              const isTiredEye = mood === "tired" || pose === "tired";
              const isSleepyEye = mood === "sleepy";
              const isShyEye = mood === "shy";
              const isSadEye = mood === "sad";
              const isCryEye = mood === "cry";
              const isAngryEye = mood === "angry";
              const isSchemingEye = mood === "scheming";
              const isSeriousEye = mood === "serious";
              const isIdeaEye = mood === "idea";
              const isHappySmile = (mood === "happy" || mood === "celebrate") && !eerie;
              const isInspectDown =
                pose === "read_book" ||
                pose === "write_note" ||
                pose === "check_phone" ||
                pose === "sit_type" ||
                pose === "crouch_inspect" ||
                pose === "sit_eat" ||
                pose === "sit_floor_eat" ||
                pose === "wash";
              const isPointOrCombat =
                pose === "point" ||
                pose === "point-right" ||
                pose === "reach" ||
                pose === "punch" ||
                pose === "slap" ||
                pose === "sword_slash" ||
                pose === "martial_kick";

              // 1. Calm, natural gaze `(gx, gy)` — steady eyes with zero erratic pupil jumping!
              const sideFwd = view === "side" ? 0.66 : 0.0;
              const gazePts: readonly GazePt[] =
                gaze === "forward"
                  ? [[view === "side" ? 0.72 : 0.0, 0.0]]
                  : gaze === "camera"
                    ? [[0.0, 0.0]]
                    : gaze === "up" || pose === "reach_up" || pose === "climb"
                      ? [[sideFwd * 0.45, -0.72]]
                      : gaze === "down"
                        ? [[sideFwd * 0.4, 0.65]]
                        : gaze === "left"
                          ? [[-0.78, 0.0]]
                          : gaze === "right"
                            ? [[0.78, 0.0]]
                            : isInspectDown
                              ? [[0.52, 0.64]]
                              : isPointOrCombat
                                ? [[view === "side" ? 0.78 : 0.52, -0.04]]
                                : isThinking
                                  ? [[0.46, -0.18]]
                                  : isSchemingEye
                                    ? [[0.72, -0.06], [0.58, 0.04]]
                                    : isShyEye
                                      ? [[sideFwd * 0.3, 0.48]]
                                      : isSadEye || isCryEye || isTiredEye || isSleepyEye
                                        ? [[sideFwd * 0.55, 0.34]]
                                        : isPanicShock
                                          ? [[sideFwd * 0.65, 0.0]]
                                          : isAngryEye
                                            ? [[view === "side" ? 0.72 : 0.0, -0.06]]
                                            : isIdeaEye
                                              ? [[0.52, -0.36]]
                                              : [[sideFwd, 0.0], [sideFwd * 0.88, -0.04]];
              const holdDur = isPanicShock || isSadEye || isCryEye ? 999 : 150;
              const [rawGx, rawGy] = saccadeAt(f, seed + (idHash % 17), gazePts, holdDur);
              const gx = clampVal(rawGx, -0.88, 0.88);
              const gy = clampVal(rawGy, -0.8, 0.8);
              // Subtle brow follow-through coupled to vertical gaze + lively speech cadence
              const browGazeLift = gy < -0.25 ? gy * 2.2 : 0;
              const browTalkLift = talking ? -Math.abs(Math.sin(f * 0.13 + seed)) * 1.1 : 0;

              const brow = (x: number, side: -1 | 1) => {
                if (hideBrows) return null;
                const o = x - 6.2;
                const i2 = x + 6.2;
                const [outerY, innerY, mid] = isAngryEye
                  ? [ey - 15.2, ey - 8.4, ey - 11.6] // fierce angled V-brows pressing inward
                  : isPanicShock
                    ? [ey - 12.6, ey - 17.6, ey - 16.8] // high startled arches
                    : isSadEye || isCryEye || isTiredEye
                      ? [ey - 10.0, ey - 15.8, ey - 14.0] // pleading upturned inner corners
                      : isShyEye
                        ? [ey - 10.8, ey - 14.4, ey - 13.8] // soft bashful brows
                        : isSeriousEye || isSleepyEye
                          ? [ey - 12.0, ey - 11.4, ey - 12.4] // steady composed line
                          : isThinking || isSchemingEye
                            ? side === 1
                              ? [ey - 16.8, ey - 15.2, ey - 19.0] // curious/skeptical raised right brow
                              : [ey - 11.2, ey - 10.0, ey - 11.8] // narrowed knitted left brow
                            : mood === "celebrate" || isIdeaEye
                              ? [ey - 14.6, ey - 14.6, ey - 18.0] // bright joyful arches
                              : [ey - 12.6, ey - 12.4, ey - 15.4]; // warm gentle natural arch
                const dy = browGazeLift + (isAngryEye || isSeriousEye ? 0 : browTalkLift);
                const [ax, ay, bx, by] = side === -1 ? [o, outerY + dy, i2, innerY + dy] : [o, innerY + dy, i2, outerY + dy];
                return (
                  <g>
                    {isElder && !isFemale && (
                      <path d={`M ${ax} ${ay} Q ${x} ${mid + dy} ${bx} ${by}`} stroke="#E3DDD2" strokeWidth={5.2} strokeLinecap="round" fill="none" opacity={0.9} />
                    )}
                    <path
                      d={`M ${ax} ${ay} Q ${x} ${mid + dy} ${bx} ${by}`}
                      stroke={browColor}
                      strokeWidth={isAngryEye ? arch.browW + 0.65 : arch.browW}
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                );
              };
              const noseX = headX + (view === "side" ? 16.5 : 15.5);
              // Laughing shut arcs for laugh_belly, cheer, or silent celebrate; cheering speaker keeps bright sparkling eyes!
              const useLaughArcs = pose === "laugh_belly" || pose === "cheer" || (mood === "celebrate" && !talking);
              const useDespairShut = isCryEye && pose === "despair";

              return (
                <g>
                  {/* Subtle respectful middle-aged maturity lines (Dì / Cô / Mẹ / Chú / Bác — clearly 38–55 tuổi, softer than elder!) */}
                  {age === "middle" && !ghost && mood !== "dead" && (
                    <g stroke="#B48C6E" fill="none" strokeLinecap="round" opacity={0.42}>
                      {isFemale ? (
                        <>
                          {/* Soft graceful smile-corner cheek curves (rãnh cười nhẹ) */}
                          <path d={`M ${headX + 4.2} ${headY + 13.5} Q ${headX + 2.2} ${headY + 17.5} ${headX + 4.0} ${headY + 21.2}`} strokeWidth={1.2} />
                          <path d={`M ${headX + 26.8} ${headY + 13.5} Q ${headX + 28.8} ${headY + 17.5} ${headX + 27.0} ${headY + 21.2}`} strokeWidth={1.2} />
                        </>
                      ) : (
                        <>
                          {/* Subtle mature cheekbone & brow-bridge definition for middle-aged uncle/dad */}
                          {!hideBrows && (
                            <path d={`M ${headX + 13.8} ${ey - 13.5} L ${headX + 13.8} ${ey - 9.8} M ${headX + 17.2} ${ey - 13.5} L ${headX + 17.2} ${ey - 9.8}`} strokeWidth={1.15} opacity={0.65} />
                          )}
                          <path d={`M ${headX + 4.0} ${headY + 13.0} Q ${headX + 2.2} ${headY + 17.5} ${headX + 4.2} ${headY + 21.5}`} strokeWidth={1.25} />
                          <path d={`M ${headX + 27.0} ${headY + 13.0} Q ${headX + 28.8} ${headY + 17.5} ${headX + 26.8} ${headY + 21.5}`} strokeWidth={1.25} />
                        </>
                      )}
                    </g>
                  )}
                  {/* Delicate respectful elder character lines (vết chân chim & nếp trán nhẹ cho Ông / Bà) */}
                  {isElder && !ghost && mood !== "dead" && (
                    <g stroke="#AD8669" fill="none" strokeLinecap="round" opacity={0.55}>
                      {!hideBrows && (
                        <path d={`M ${headX + 8} ${ey - 19.5} Q ${headX + 15.5} ${ey - 21} ${headX + 23} ${ey - 19.5}`} strokeWidth={1.4} />
                      )}
                      <path d={`M ${ex[0] - 8.8} ${ey + 0.5} L ${ex[0] - 11.8} ${ey - 1} M ${ex[0] - 8.8} ${ey + 3} L ${ex[0] - 11.8} ${ey + 4}`} strokeWidth={1.3} />
                      <path d={`M ${ex[1] + 8.8} ${ey + 0.5} L ${ex[1] + 11.8} ${ey - 1} M ${ex[1] + 8.8} ${ey + 3} L ${ex[1] + 11.8} ${ey + 4}`} strokeWidth={1.3} />
                      <path d={`M ${ex[0] - 4.4} ${ey + 7.4} Q ${ex[0]} ${ey + 9.2} ${ex[0] + 4.4} ${ey + 7.4}`} strokeWidth={1.3} />
                      <path d={`M ${ex[1] - 4.4} ${ey + 7.4} Q ${ex[1]} ${ey + 9.2} ${ex[1] + 4.4} ${ey + 7.4}`} strokeWidth={1.3} />
                      {isFemale && (
                        <>
                          <path d={`M ${headX + 3.5} ${headY + 13} Q ${headX + 1} ${headY + 18.5} ${headX + 3.2} ${headY + 23}`} strokeWidth={1.3} />
                          <path d={`M ${headX + 27.5} ${headY + 13} Q ${headX + 30} ${headY + 18.5} ${headX + 27.8} ${headY + 23}`} strokeWidth={1.3} />
                        </>
                      )}
                    </g>
                  )}
                  {bleedingEyes ? (
                    <>
                      {ex.map((x, idx) => {
                        const drip = (f * 0.45 + idx * 14 + seed * 7) % 18;
                        return (
                          <g key={x}>
                            <ellipse cx={x} cy={ey + 0.5} rx={5.4} ry={6.8} fill="#07050A" stroke="#1E1B24" strokeWidth={1.6} />
                            <path d={`M ${x - 1.4} ${ey + 5.5} Q ${x - 2.6} ${ey + 15} ${x - 1.0} ${ey + 26}`} fill="none" stroke="#991B1B" strokeWidth={3.4} strokeLinecap="round" />
                            <path d={`M ${x + 1.2} ${ey + 6} Q ${x + 2.2} ${ey + 13} ${x + 1.4} ${ey + 20}`} fill="none" stroke="#DC2626" strokeWidth={2.0} strokeLinecap="round" />
                            <circle cx={x - 1.1} cy={ey + 10 + drip} r={2.0} fill="#B91C1C" />
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : mood === "dead" ? (
                    <>
                      {/* Lifeless hollow sockets + crisp X-eyes */}
                      {ex.map((x) => (
                        <g key={x}>
                          <ellipse cx={x} cy={ey + 1} rx={6.2} ry={4.6} fill="#94A3B8" opacity={0.42} stroke="none" />
                          <path d={`M ${x - 4.4} ${ey - 3.2} L ${x + 4.4} ${ey + 4.2} M ${x + 4.4} ${ey - 3.2} L ${x - 4.4} ${ey + 4.2}`} fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
                        </g>
                      ))}
                      {!hideBrows && ex.map((x) => (
                        <path key={x} d={`M ${x - 5} ${ey - 10} L ${x + 5} ${ey - 10}`} fill="none" stroke="#64748B" strokeWidth={2} opacity={0.75} />
                      ))}
                    </>
                  ) : customRig?.eyesClosed || ((pose === "bow_respect" || pose === "kneel_pray") && !talking && (holdIncense || activeProp === "incense")) ? (
                    <>
                      {/* Serene downcast/closed eyelids while praying or unconscious (collapse-faint) */}
                      {ex.map((x, idx) => (
                        <g key={x}>
                          <path d={`M ${x - 5.6} ${ey + 0.6} Q ${x} ${ey + 4.8} ${x + 5.6} ${ey + 0.6}`} stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />
                          {arch.lash !== "none" && <path d={`M ${idx === 0 ? x - 5.6 : x + 5.6} ${ey + 0.6} L ${idx === 0 ? x - 7.6 : x + 7.6} ${ey - 0.5}`} stroke={INK} strokeWidth={1.7} strokeLinecap="round" />}
                        </g>
                      ))}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : useLaughArcs ? (
                    <>
                      {/* Joyful laughing crescent eyes ⌒ ⌒ (+ subtle chuckle bounce & laugh tears on laugh_belly) */}
                      {ex.map((x, idx) => {
                        const lb = pose === "laugh_belly" ? Math.sin(f * 0.36 + seed) * 0.9 : 0;
                        return (
                          <g key={x}>
                            <path d={`M ${x - 5.8} ${ey + 1.8 + lb} Q ${x} ${ey - 6.0 + lb} ${x + 5.8} ${ey + 1.8 + lb}`} stroke={INK} strokeWidth={2.8} strokeLinecap="round" fill="none" />
                            {arch.lash !== "none" && <path d={`M ${idx === 0 ? x - 5.6 : x + 5.6} ${ey + 1.2 + lb} L ${idx === 0 ? x - 7.8 : x + 7.8} ${ey - 1.0 + lb}`} stroke={INK} strokeWidth={1.7} strokeLinecap="round" />}
                            {pose === "laugh_belly" && (
                              <ellipse cx={idx === 0 ? x - 7.8 : x + 7.8} cy={ey + 3.4 + lb} rx={2.5} ry={1.55} transform={`rotate(${idx === 0 ? -25 : 25} ${idx === 0 ? x - 7.8 : x + 7.8} ${ey + 3.4 + lb})`} fill="#93C5FD" stroke={INK} strokeWidth={1.1} />
                            )}
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : mood === "love" ? (
                    <>
                      {/* Glowing coral heart eyes ♥ ♥ with subtle pulse */}
                      {ex.map((x) => {
                        const hp = 1 + Math.sin(f * 0.22 + seed) * 0.06;
                        return (
                          <g key={x} transform={`translate(${x} ${ey}) scale(${hp.toFixed(3)}) translate(${-x} ${-ey})`}>
                            <path
                              d={`M ${x} ${ey + 5.4} C ${x - 6.6} ${ey + 0.5}, ${x - 6.6} ${ey - 5.8}, ${x - 2.6} ${ey - 5.2} C ${x - 0.8} ${ey - 4.8}, ${x} ${ey - 3.0}, ${x} ${ey - 2.2} C ${x} ${ey - 3.0}, ${x + 0.8} ${ey - 4.8}, ${x + 2.6} ${ey - 5.2} C ${x + 6.6} ${ey - 5.8}, ${x + 6.6} ${ey + 0.5}, ${x} ${ey + 5.4} Z`}
                              fill="#E54D62"
                              stroke={INK}
                              strokeWidth={1.9}
                              strokeLinejoin="round"
                            />
                            <circle cx={x - 2.2} cy={ey - 2.2} r={1.1} fill="#FFF1F2" opacity={0.9} />
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : useDespairShut ? (
                    <>
                      {/* Squeezed-shut sobbing eyes for deep despair + streaming tears */}
                      {ex.map((x, idx) => {
                        const tDrop = (f * 0.4 + idx * 9) % 14;
                        return (
                          <g key={x}>
                            <path d={`M ${x} ${ey + 3.5} Q ${x + (idx === 0 ? -2.2 : 2.2)} ${ey + 11} ${x + (idx === 0 ? -1.4 : 1.4)} ${ey + 18}`} fill="none" stroke="#93C5FD" strokeWidth={3.4} strokeLinecap="round" opacity={0.72} />
                            <circle cx={x + (idx === 0 ? -1.5 : 1.5)} cy={ey + 7 + tDrop * 0.85} r={2.3} fill="#DBEAFE" stroke="#3B82F6" strokeWidth={0.9} />
                            <path d={`M ${x - 5.5} ${ey + 1.2} Q ${x} ${ey - 3.6} ${x + 5.5} ${ey + 1.2}`} stroke={INK} strokeWidth={2.8} strokeLinecap="round" fill="none" />
                            <path d={`M ${x - 4.8} ${ey + 2.6} Q ${x} ${ey + 5.6} ${x + 4.8} ${ey + 2.6}`} stroke="#60A5FA" strokeWidth={2.0} strokeLinecap="round" fill="none" opacity={0.85} />
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : (
                    <>
                      {/* Dynamic Clipped-Sclera Living Eyes (supports independent L/R asymmetry, eyelids, gaze saccades & character profiles!) */}
                      {ex.map((x, idx) => {
                        const side: -1 | 1 = idx === 0 ? -1 : 1;
                        // Terrified shock freezes wide open; sleepy nods heavy shut slowly
                        const sleepyNod = isSleepyEye ? Math.sin(f * 0.065 + seed) * 0.12 : 0;
                        const blinkShut = isBlinking;

                        if (blinkShut) {
                          const curveY = isHappySmile ? ey - 2.6 : ey + 2.4;
                          return (
                            <g key={x}>
                              <path d={`M ${x - arch.rx * 0.92} ${ey + 0.5} Q ${x} ${curveY} ${x + arch.rx * 0.92} ${ey + 0.5}`} stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none" />
                              {arch.lash !== "none" && (
                                <path d={`M ${idx === 0 ? x - arch.rx * 0.9 : x + arch.rx * 0.9} ${ey + 0.4} L ${idx === 0 ? x - arch.rx - 2.0 : x + arch.rx + 2.0} ${ey - 0.8}`} stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
                              )}
                            </g>
                          );
                        }

                        // Eye aperture dimensions tuned per character archetype + emotion (normal natural eyes even when worried/scared!)
                        const eyeRx =
                          arch.rx *
                          (isPanicShock ? 1.03 : isIdeaEye || isCryEye ? 1.05 : 1.0);
                        const eyeRy =
                          arch.ry *
                          (isPanicShock ? 1.04 : isIdeaEye || isCryEye || isSadEye ? 1.05 : 1.0);

                        // Dynamic upper/lower eyelid coverage (0..0.85) & tilt angle (deg) — airy round shapes, never boxy slits!
                        let topLid = arch.baseTopLid;
                        let botLid = 0;
                        let topTilt = 0;
                        let topArch = -2.4; // smooth natural upper lid arch; 0 = crisp straight/slanted cut for intense moods
                        let botArch = 2.8; // curved smiling lower cheek push

                        if (isPanicShock) {
                          // Normal eyes with gentle worried expression (1 tí lo lắng — NOT cartoon bug-eyed!)
                          topLid = Math.max(arch.baseTopLid, 0.12);
                          botLid = 0.06;
                          topTilt = side === -1 ? -10 : 10;
                          topArch = -1.6;
                        } else if (isAngryEye) {
                          topLid = Math.max(arch.baseTopLid, 0.3);
                          botLid = 0.11;
                          topTilt = side === -1 ? 22 : -22;
                          topArch = 0;
                        } else if (isSchemingEye) {
                          topLid = 0.36;
                          botLid = 0.14;
                          topTilt = side === -1 ? 6 : -6;
                          topArch = 0;
                        } else if (isThinking) {
                          // Balanced, clear thinking eyes (let eyebrows & gentle parallel gaze carry the confused/curious mood — ZERO cross-eyed mismatch!)
                          topLid = arch.baseTopLid;
                          botLid = 0.0;
                          topTilt = 0;
                          topArch = -2.4;
                        } else if (isSadEye || isCryEye) {
                          topLid = Math.max(arch.baseTopLid, 0.24);
                          botLid = isCryEye ? 0.16 + Math.sin(f * 0.55 + seed) * 0.03 : 0.08;
                          topTilt = side === -1 ? -17 : 17; // inner corners raised in pleading sorrow
                          topArch = -1.0;
                        } else if (isShyEye) {
                          topLid = Math.max(arch.baseTopLid + 0.1, 0.16);
                          botLid = 0.0; // keep soft rounded bottom contour while peeking bashfully down-sideways
                          topTilt = side === -1 ? -5 : 5;
                          topArch = -2.4;
                        } else if (isSleepyEye) {
                          topLid = clampVal(0.62 + sleepyNod, 0.46, 0.78);
                          botLid = 0.04;
                          topTilt = side === -1 ? -6 : 6;
                          topArch = -0.8;
                        } else if (isTiredEye) {
                          topLid = Math.max(arch.baseTopLid + 0.24, 0.42);
                          botLid = 0.05;
                          topTilt = side === -1 ? -7 : 7;
                          topArch = -0.8;
                        } else if (isSeriousEye) {
                          topLid = Math.max(arch.baseTopLid + 0.1, 0.2);
                          botLid = 0.0;
                          topArch = -0.4;
                        } else if (isIdeaEye) {
                          topLid = 0;
                          botLid = 0.06;
                        } else if (isHappySmile) {
                          // Bright warm open eyes on happy; curved joyous cheek-push on excited celebrate!
                          topLid = arch.baseTopLid;
                          botLid = mood === "celebrate" ? 0.13 : 0.0;
                          botArch = 3.6;
                        }

                        // Smooth 4-frame half-blink transition
                        if (isHalfBlink) {
                          topLid = Math.max(topLid, 0.58);
                          botLid = Math.min(botLid, 0.14);
                        }
                        // Clamp so upper & lower lids never cross
                        if (topLid + botLid > 0.84) {
                          botLid = Math.max(0, 0.84 - topLid);
                        }

                        // Moving iris & pupil inside sclera aperture (normal natural iris size on worry/shock — NEVER tiny pinpricks!)
                        const irisScale = isPanicShock ? 0.9 : isCryEye || isSadEye ? 1.06 : isAngryEye ? 0.88 : 1.0;
                        const irisRx = arch.irisR * irisScale;
                        const irisRy = arch.irisR * irisScale * 1.05;
                        const maxTx = Math.max(1.2, eyeRx - irisRx * 0.72);
                        const maxTy = Math.max(1.0, eyeRy - irisRy * 0.78);
                        const irisX = x + gx * maxTx;
                        const irisY = ey + gy * maxTy + (topLid > 0.35 ? 0.8 : 0) - (botLid > 0.18 ? 0.5 : 0);

                        const topY = ey - eyeRy + topLid * (2 * eyeRy);
                        const botY = ey + eyeRy - botLid * (2 * eyeRy);
                        const padId = `${eyeUid}-p${idx}`;
                        const sclId = `${eyeUid}-s${idx}`;
                        const isWatery = isSadEye || isCryEye;
                        const upperLashW = isFemale ? (arch.lash === "elegant" ? 2.4 : 2.2) : isAngryEye ? 2.5 : 2.1;
                        const outerX = idx === 0 ? x - eyeRx + 0.3 : x + eyeRx - 0.3;
                        const outerLashY = topLid > 0.04 ? Math.min(ey + 1.5, topY + 0.8) : ey - eyeRy * 0.32;
                        const tDrop = isCryEye ? (f * 0.42 + idx * 9) % 14 : 0;

                        return (
                          <g key={x}>
                            {/* Streaming tear ribbon behind lower eyelid when crying */}
                            {isCryEye && (
                              <g>
                                <path
                                  d={`M ${x} ${ey + eyeRy * 0.65} Q ${x + side * 2.0} ${ey + 12} ${x + side * 1.4} ${ey + 19}`}
                                  fill="none"
                                  stroke="#93C5FD"
                                  strokeWidth={3.2}
                                  strokeLinecap="round"
                                  opacity={0.75}
                                />
                                <circle cx={x + side * 1.4} cy={ey + 8 + tDrop * 0.8} r={2.1} fill="#DBEAFE" stroke="#3B82F6" strokeWidth={0.8} />
                              </g>
                            )}
                            <defs>
                              <clipPath id={padId}>
                                <ellipse cx={x} cy={ey} rx={eyeRx + 2.3} ry={eyeRy + 2.3} />
                              </clipPath>
                              <clipPath id={sclId}>
                                <ellipse cx={x} cy={ey} rx={Math.max(1, eyeRx - 0.5)} ry={Math.max(1, eyeRy - 0.5)} />
                              </clipPath>
                            </defs>
                            <g clipPath={`url(#${padId})`}>
                              {/* Warm ivory sclera with delicate warm-ink rim (bold lash line lives on upper lid so eyes feel airy & organic!) */}
                              <ellipse cx={x} cy={ey} rx={eyeRx} ry={eyeRy} fill="#FFFDF9" stroke="#4A3830" strokeWidth={1.35} />
                              {/* Moving iris, lower-iris warmth, pupil & catchlights clipped cleanly inside sclera */}
                              <g clipPath={`url(#${sclId})`}>
                                {/* Soft upper sclera depth crescent */}
                                <ellipse cx={x} cy={ey - eyeRy * 0.78} rx={eyeRx + 1.2} ry={eyeRy * 0.54} fill="rgba(120, 92, 74, 0.13)" />
                                {/* Sculpted moving iris with normal depth & pupil even when worried */}
                                <ellipse cx={irisX} cy={irisY} rx={irisRx} ry={irisRy} fill={arch.irisColor} />
                                <ellipse
                                  cx={irisX + 0.15}
                                  cy={irisY + irisRy * 0.34}
                                  rx={irisRx * 0.62}
                                  ry={irisRy * 0.34}
                                  fill={isWatery ? "#72AED6" : arch.irisGlow}
                                  opacity={isWatery ? 0.85 : isPanicShock ? 0.45 : 0.62}
                                />
                                <circle cx={irisX} cy={irisY - 0.15} r={Math.max(1.15, irisRx * 0.44)} fill="#150E0B" />
                                {/* Emotion-tuned specular catchlights */}
                                {isIdeaEye ? (
                                  <>
                                    <path
                                      d={`M ${irisX} ${irisY - 3.3} L ${irisX + 0.9} ${irisY - 0.9} L ${irisX + 3.1} ${irisY} L ${irisX + 0.9} ${irisY + 0.9} L ${irisX} ${irisY + 3.1} L ${irisX - 0.9} ${irisY + 0.9} L ${irisX - 3.1} ${irisY} L ${irisX - 0.9} ${irisY - 0.9} Z`}
                                      fill="#FEF08A"
                                    />
                                    <circle cx={irisX - 1.4} cy={irisY - 1.5} r={0.9} fill="#FFFFFF" />
                                  </>
                                ) : isPanicShock ? (
                                  <circle cx={irisX - 1.05} cy={irisY - 1.2} r={1.05} fill="#FFFFFF" />
                                ) : isWatery ? (
                                  <>
                                    <circle cx={irisX - 1.25} cy={irisY - 1.45} r={1.6} fill="#FFFFFF" />
                                    <ellipse cx={irisX + 0.4} cy={irisY + irisRy * 0.62} rx={2.2} ry={1.05} fill="#BAE6FD" opacity={0.95} />
                                  </>
                                ) : (
                                  <>
                                    <circle cx={irisX - 1.15} cy={irisY - 1.35} r={isSchemingEye || isTiredEye || isSleepyEye ? 1.0 : 1.35} fill="#FFFFFF" />
                                    {(arch.sparkle >= 2 || isHappySmile) && !isSchemingEye && !isTiredEye && !isSleepyEye && !isAngryEye && (
                                      <circle cx={irisX + 1.15} cy={irisY + 1.3} r={0.68} fill="rgba(255,255,255,0.84)" />
                                    )}
                                  </>
                                )}
                                {/* Shimmering aqua tear rim pooling at bottom of eye when sad/crying */}
                                {isWatery && (
                                  <path
                                    d={`M ${x - eyeRx} ${ey + eyeRy * 0.48} Q ${x} ${ey + eyeRy * 0.96} ${x + eyeRx} ${ey + eyeRy * 0.48}`}
                                    stroke="#93C5FD"
                                    strokeWidth={2.3}
                                    fill="none"
                                    opacity={0.86}
                                  />
                                )}
                              </g>
                              {/* Dynamic skin-colored Upper Eyelid (cleanly trims top sclera outline & shapes emotion!) */}
                              {topLid > 0.01 && (
                                <g transform={topTilt ? `rotate(${topTilt} ${x} ${ey})` : undefined}>
                                  <path
                                    d={`M ${x - eyeRx - 6} ${ey - eyeRy - 8} L ${x + eyeRx + 6} ${ey - eyeRy - 8} L ${x + eyeRx + 6} ${topY} Q ${x} ${topY + topArch} ${x - eyeRx - 6} ${topY} Z`}
                                    fill={color}
                                  />
                                  {(arch.baseLidFold || isTiredEye || isSleepyEye) && (
                                    <path
                                      d={`M ${x - eyeRx - 1} ${topY - 2.3} Q ${x} ${topY + topArch - 2.5} ${x + eyeRx + 1} ${topY - 2.3}`}
                                      fill="none"
                                      stroke={SKIN_SHADE}
                                      strokeWidth={1.3}
                                      opacity={0.78}
                                    />
                                  )}
                                  <path
                                    d={`M ${x - eyeRx - 2.5} ${topY} Q ${x} ${topY + topArch} ${x + eyeRx + 2.5} ${topY}`}
                                    fill="none"
                                    stroke={INK}
                                    strokeWidth={upperLashW}
                                    strokeLinecap="round"
                                  />
                                </g>
                              )}
                              {/* Dynamic skin-colored Lower Eyelid / Smiling Cheek Push */}
                              {botLid > 0.01 && (
                                <g>
                                  <path
                                    d={`M ${x - eyeRx - 6} ${botY} Q ${x} ${botY - botArch} ${x + eyeRx + 6} ${botY} L ${x + eyeRx + 6} ${ey + eyeRy + 8} L ${x - eyeRx - 6} ${ey + eyeRy + 8} Z`}
                                    fill={color}
                                  />
                                  <path
                                    d={`M ${x - eyeRx - 1.5} ${botY} Q ${x} ${botY - botArch} ${x + eyeRx + 1.5} ${botY}`}
                                    fill="none"
                                    stroke={INK}
                                    strokeWidth={1.65}
                                    strokeLinecap="round"
                                    opacity={isHappySmile || isAngryEye || isSchemingEye || isShyEye || isCryEye ? 0.85 : 0.6}
                                  />
                                </g>
                              )}
                            </g>
                            {/* Crisp upper lash accent when eye is wide open (gives warm hand-inked charm) */}
                            {topLid <= 0.01 && (
                              <path
                                d={`M ${x - eyeRx + 0.2} ${ey - eyeRy * 0.2} Q ${x} ${ey - eyeRy - 1.5} ${x + eyeRx - 0.2} ${ey - eyeRy * 0.2}`}
                                fill="none"
                                stroke={INK}
                                strokeWidth={isFemale ? 2.6 : 2.35}
                                strokeLinecap="round"
                              />
                            )}
                            {/* Delicate outer eyelash flick for women / girls / grandma */}
                            {arch.lash !== "none" && !isAngryEye && !isPanicShock && (
                              <path
                                d={
                                  arch.lash === "elegant"
                                    ? `M ${outerX} ${outerLashY} Q ${outerX + side * 2.2} ${outerLashY - 1.2} ${outerX + side * 3.6} ${outerLashY - 2.6}`
                                    : `M ${outerX} ${outerLashY} L ${outerX + side * 2.5} ${outerLashY - 2.1}`
                                }
                                fill="none"
                                stroke={INK}
                                strokeWidth={1.75}
                                strokeLinecap="round"
                              />
                            )}
                            {/* Brimming corner teardrop bead on sad */}
                            {isSadEye && (
                              <circle cx={x + side * (eyeRx - 0.8)} cy={ey + eyeRy * 0.65} r={1.6} fill="#93C5FD" stroke="#3B82F6" strokeWidth={0.6} />
                            )}
                            {/* Under-eye fatigue shadow line when tired/sleepy */}
                            {(isTiredEye || isSleepyEye) && (
                              <path d={`M ${x - 4.6} ${ey + eyeRy + 1.8} Q ${x} ${ey + eyeRy + 3.8} ${x + 4.6} ${ey + eyeRy + 1.8}`} fill="none" stroke="#8C6E5A" strokeWidth={1.45} opacity={0.68} />
                            )}
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                      {/* Crisp subtle anger temple vein */}
                      {isAngryEye && (
                        <g stroke="#C23A30" strokeWidth={2.0} strokeLinecap="round" fill="none">
                          <path d={`M ${headX - 8} ${ey - 17} Q ${headX - 5.5} ${ey - 13.5} ${headX - 9} ${ey - 11.5}`} />
                          <path d={`M ${headX - 2.5} ${ey - 16.5} Q ${headX - 4.5} ${ey - 13.5} ${headX - 1.5} ${ey - 11.2}`} />
                        </g>
                      )}
                      {/* Crisp cold sweat drop on shock/panic or tired */}
                      {(isPanicShock || isTiredEye) && (
                        <path
                          d={`M ${headX - 8} ${ey - 13} Q ${headX - 11.5} ${ey - 5.5} ${headX - 8} ${ey - 3.2} Q ${headX - 4.5} ${ey - 5.5} ${headX - 8} ${ey - 13} Z`}
                          fill="#BAE6FD"
                          stroke={INK}
                          strokeWidth={1.55}
                          strokeLinejoin="round"
                        />
                      )}
                      {/* Floating zZ when sleepy */}
                      {isSleepyEye && (
                        <g stroke="none" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800}>
                          <text x={headX + 36} y={headY - 22} fontSize={11} fill="#E2E8F0" stroke={INK} strokeWidth={1.8} paintOrder="stroke">z</text>
                          <text x={headX + 44} y={headY - 33} fontSize={14} fill="#E2E8F0" stroke={INK} strokeWidth={2} paintOrder="stroke">Z</text>
                        </g>
                      )}
                    </>
                  )}
                  {/* Optional refined thin-rimmed glasses on ~1/3 of middle-aged aunts/uncles (transparent lenses so living eyes shine cleanly through!) */}
                  {age === "middle" && !ghost && mood !== "dead" && (idHash % 3 === 2) && (
                    <g>
                      <ellipse cx={ex[0]} cy={ey + 0.3} rx={8.2} ry={7.6} fill="rgba(255,253,246,0.14)" stroke={isFemale ? "#6F4429" : "#3E342E"} strokeWidth={1.85} />
                      <ellipse cx={ex[1]} cy={ey + 0.3} rx={8.2} ry={7.6} fill="rgba(255,253,246,0.14)" stroke={isFemale ? "#6F4429" : "#3E342E"} strokeWidth={1.85} />
                      <path d={`M ${ex[0] + 8.1} ${ey - 0.5} Q ${(ex[0] + ex[1]) / 2} ${ey - 2.2} ${ex[1] - 8.1} ${ey - 0.5}`} fill="none" stroke={isFemale ? "#6F4429" : "#3E342E"} strokeWidth={1.7} />
                      {/* Subtle lens shine */}
                      <path d={`M ${ex[0] - 4.8} ${ey - 3.6} L ${ex[0] - 2.0} ${ey - 5.4} M ${ex[1] - 4.8} ${ey - 3.6} L ${ex[1] - 2.0} ${ey - 5.4}`} stroke="#FFFFFF" strokeWidth={1.3} strokeLinecap="round" opacity={0.62} />
                    </g>
                  )}
                  {/* Subtle minimalist Vietnamese storybook nose bridge/tip */}
                  <path
                    d={view === "side" ? `M ${noseX} ${ey + 5.6} Q ${noseX + 4.2} ${ey + 9.2} ${noseX - 0.5} ${ey + 11.6}` : `M ${noseX - 2} ${ey + 9.4} Q ${noseX} ${ey + 11.6} ${noseX + 2} ${ey + 9.4}`}
                    fill="none"
                    stroke="#B08668"
                    strokeWidth={2}
                    strokeLinecap="round"
                    opacity={0.78}
                  />
                </g>
              );
            })()
          ) : (
            // story mode: whole eye cluster (eyes, pupils, bags, brows) at ~70 % around the midpoint between the eyes
            <g transform={look ? `translate(${headX + 15.5} ${headY - 4}) scale(0.7) translate(${-(headX + 15.5)} ${-(headY - 4)})` : undefined}>
              {/* Left & Right Sclera with Crisp Cartoon Outline & Natural 4-Frame Blink */}
              {isBlinking ? (
                <>
                  <path d={`M ${headX - 4} ${headY - 5} Q ${headX + 5} ${headY - 2} ${headX + 14} ${headY - 5}`} stroke="#111827" strokeWidth={3.6} fill="none" />
                  <path d={`M ${headX + 18} ${headY - 5} Q ${headX + 27} ${headY - 2} ${headX + 36} ${headY - 5}`} stroke="#111827" strokeWidth={3.6} fill="none" />
                </>
              ) : (
                <>
                  <ellipse
                    cx={headX + 5}
                    cy={headY - 6}
                    rx={mood === "shock" ? 11.2 : 10.5}
                    ry={isHalfBlink ? 7.5 : mood === "shock" ? 14.8 : 13}
                    fill="#FFFFFF"
                    stroke="#111827"
                    strokeWidth={3.2}
                  />
                  <ellipse
                    cx={headX + 26}
                    cy={headY - 6}
                    rx={mood === "shock" ? 11.2 : 10.5}
                    ry={isHalfBlink ? 7.5 : mood === "shock" ? 14.8 : 13}
                    fill="#FFFFFF"
                    stroke="#111827"
                    strokeWidth={3.2}
                  />
                  {/* Moving Black Pupils */}
                  <circle
                    cx={headX + 5 + pupilShiftX}
                    cy={headY - 6 + pupilShiftY * (isHalfBlink ? 0.4 : 1)}
                    r={mood === "shock" ? 3.8 : 5.2}
                    fill="#111827"
                  />
                  <circle
                    cx={headX + 26 + pupilShiftX}
                    cy={headY - 6 + pupilShiftY * (isHalfBlink ? 0.4 : 1)}
                    r={mood === "shock" ? 3.8 : 5.2}
                    fill="#111827"
                  />
                  {/* Subtle Catchlights on eyes */}
                  {!isHalfBlink && (
                    <>
                      <circle cx={headX + 3.5 + pupilShiftX} cy={headY - 8.5 + pupilShiftY} r={1.6} fill="#FFFFFF" />
                      <circle cx={headX + 24.5 + pupilShiftX} cy={headY - 8.5 + pupilShiftY} r={1.6} fill="#FFFFFF" />
                    </>
                  )}
                </>
              )}

              {/* Under-eye fatigue / expression lines */}
              {showUnderEyeBags && (
                <g stroke="#475569" strokeWidth={2.2} fill="none">
                  <path d={`M ${headX - 2} ${headY + 9} Q ${headX + 5} ${headY + 13} ${headX + 12} ${headY + 9}`} />
                  <path d={`M ${headX + 19} ${headY + 9} Q ${headX + 26} ${headY + 13} ${headX + 33} ${headY + 9}`} />
                </g>
              )}

              {/* Expressive Tapered Comic Eyebrows */}
              {mood === "shock" || mood === "sad" || pose === "tired" ? (
                <g stroke="#1A1423" strokeWidth={3.8} fill="none">
                  {/* Worried / Overwhelmed slanted eyebrows */}
                  <path d={`M ${headX - 6} ${headY - 20} Q ${headX + 3} ${headY - 24} ${headX + 11} ${headY - 27}`} />
                  <path d={`M ${headX + 20} ${headY - 27} Q ${headX + 28} ${headY - 24} ${headX + 37} ${headY - 20}`} />
                </g>
              ) : mood === "confused" || pose === "think" || mood === "scheming" ? (
                <g stroke="#1A1423" strokeWidth={3.8} fill="none">
                  {/* Clever / Scheming / Thinking asymmetric eyebrows (one brow raised higher, matching characters.md) */}
                  <path d={`M ${headX - 5} ${headY - 20} Q ${headX + 5} ${headY - 25} ${headX + 13} ${headY - 21}`} />
                  <path d={`M ${headX + 19} ${headY - 26} Q ${headX + 27} ${headY - 32} ${headX + 36} ${headY - 24}`} />
                </g>
              ) : mood === "serious" && eerie ? (
                <g stroke="#1A1423" strokeWidth={3.6} fill="none">
                  <path d={`M ${headX - 5} ${headY - 23} Q ${headX + 4} ${headY - 26} ${headX + 13} ${headY - 23}`} />
                  <path d={`M ${headX + 19} ${headY - 23} Q ${headX + 27} ${headY - 26} ${headX + 36} ${headY - 23}`} />
                </g>
              ) : mood === "serious" ? (
                <g stroke="#1A1423" strokeWidth={4.2} fill="none">
                  <line x1={headX - 5} y1={headY - 25} x2={headX + 13} y2={headY - 20} />
                  <line x1={headX + 19} y1={headY - 20} x2={headX + 36} y2={headY - 25} />
                </g>
              ) : (
                <g stroke="#1A1423" strokeWidth={3.8} fill="none">
                  {/* Happy / Proud arched eyebrows */}
                  <path d={`M ${headX - 5} ${headY - 22} Q ${headX + 5} ${headY - 29} ${headX + 13} ${headY - 23}`} />
                  <path d={`M ${headX + 19} ${headY - 23} Q ${headX + 27} ${headY - 29} ${headX + 36} ${headY - 22}`} />
                </g>
              )}
            </g>
          )}

          {/* Expressive Mouth (synced to reference expression sheets — elder bearded men keep mouth cleanly between mustache & chin beard!) */}
          {(() => {
            const mouthUid = `${seed}-${Math.round(x)}-${Math.round(y)}`;
            const mouthInk = look ? INK : "#1A1423";
            const isBeardedElder = look && (age === "elder" || age === "middle") && gender !== "f";
            const talkRx = isBeardedElder ? 7.4 : 9.5;
            const talkRy = isBeardedElder ? Math.min(mouthOpen * 0.62, 5.2) : mouthOpen;
            const talkCy = isBeardedElder ? headY + 21.8 : headY + 21;
            if (mood === "dead") {
              return <ellipse cx={headX + 15.5} cy={headY + 21} rx={6.2} ry={3.8} fill="#3F3640" stroke={mouthInk} strokeWidth={2.6} />;
            }
            if (talking && (mouth === undefined || mouthOpen > 0)) {
              return (
                <g>
                  <defs>
                    <clipPath id={`mouth-talk-${mouthUid}`}>
                      <ellipse cx={headX + 15} cy={talkCy} rx={talkRx} ry={talkRy} />
                    </clipPath>
                  </defs>
                  <ellipse cx={headX + 15} cy={talkCy} rx={talkRx} ry={talkRy} fill="#5A1E28" />
                  {talkRy > 3.2 && (
                    <ellipse
                      cx={headX + 15}
                      cy={talkCy + talkRy * 0.55}
                      rx={talkRx * 0.74}
                      ry={Math.max(2.0, talkRy * 0.55)}
                      fill="#FB7185"
                      clipPath={`url(#mouth-talk-${mouthUid})`}
                    />
                  )}
                  <ellipse cx={headX + 15} cy={talkCy} rx={talkRx} ry={talkRy} fill="none" stroke={mouthInk} strokeWidth={isBeardedElder ? 2.5 : 3} />
                </g>
              );
            }
            if (mood === "shock") {
              if (!isBriefStartle) {
                // After brief ~0.85s startle, relax to a calm, slightly worried closed mouth (never frozen open "O" for 6 seconds!)
                return (
                  <path
                    d={`M ${headX + 8} ${headY + 23.5} Q ${headX + 15.5} ${headY + 20.5} ${headX + 23} ${headY + 23.5}`}
                    fill="none"
                    stroke={mouthInk}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                );
              }
              const sRx = isBeardedElder ? 5.0 : 5.8;
              const sRy = isBeardedElder ? 5.2 : 6.2;
              const sCy = isBeardedElder ? headY + 21.8 : headY + 21;
              return (
                <g>
                  {/* Brief ~0.85s startled "O" gasp */}
                  <defs>
                    <clipPath id={`mouth-shock-${mouthUid}`}>
                      <ellipse cx={headX + 15.5} cy={sCy} rx={sRx} ry={sRy} />
                    </clipPath>
                  </defs>
                  <ellipse cx={headX + 15.5} cy={sCy} rx={sRx} ry={sRy} fill="#5A1E28" />
                  <ellipse cx={headX + 15.5} cy={sCy + sRy * 0.66} rx={sRx * 0.78} ry={sRy * 0.52} fill="#FB7185" clipPath={`url(#mouth-shock-${mouthUid})`} />
                  <ellipse cx={headX + 15.5} cy={sCy} rx={sRx} ry={sRy} fill="none" stroke={mouthInk} strokeWidth={2.7} />
                </g>
              );
            }
            if (mood === "celebrate" || mood === "idea" || mood === "love" || pose === "laugh_belly") {
              return (
                <g>
                  {/* Joyful open D-grin with warm pink tongue (Ref Sheet 1 Row 1 Col 1-3 & Row 6 Col 1/4) */}
                  <defs>
                    <clipPath id={`mouth-cel-${mouthUid}`}>
                      <path d={`M ${headX + 4} ${headY + 17} L ${headX + 26} ${headY + 17} A 11 9.5 0 0 1 ${headX + 4} ${headY + 17} Z`} />
                    </clipPath>
                  </defs>
                  <path d={`M ${headX + 4} ${headY + 17} L ${headX + 26} ${headY + 17} A 11 9.5 0 0 1 ${headX + 4} ${headY + 17} Z`} fill="#5A1E28" />
                  <ellipse cx={headX + 15} cy={headY + 25.5} rx={7.8} ry={4.5} fill="#FB7185" clipPath={`url(#mouth-cel-${mouthUid})`} />
                  <path d={`M ${headX + 4} ${headY + 17} L ${headX + 26} ${headY + 17} A 11 9.5 0 0 1 ${headX + 4} ${headY + 17} Z`} fill="none" stroke={mouthInk} strokeWidth={2.9} strokeLinejoin="round" />
                </g>
              );
            }
            if (mood === "cry") {
              // Trembling open sobbing wobbly mouth (Ref Sheet 2 Row 10 Col 4)
              return (
                <path
                  d={`M ${headX + 7} ${headY + 25} Q ${headX + 15} ${headY + 14} ${headX + 23} ${headY + 25} Q ${headX + 15} ${headY + 22} ${headX + 7} ${headY + 25} Z`}
                  fill="#5A1E28"
                  stroke={mouthInk}
                  strokeWidth={2.7}
                  strokeLinejoin="round"
                />
              );
            }
            if (mood === "angry") {
              // Sharp clenched scowl (Ref Sheet 1 Row 7 Col 2 & Sheet 2 Row 3 Col 4)
              return (
                <path
                  d={`M ${headX + 6} ${headY + 24.5} Q ${headX + 15} ${headY + 16.5} ${headX + 24} ${headY + 24.5}`}
                  stroke={mouthInk}
                  strokeWidth={3.3}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if (mood === "confused") {
              // Cute wavering squiggle mouth (Ref Sheet 2 Row 5 Col 4 & Row 8 Col 3)
              return (
                <path
                  d={`M ${headX + 6.5} ${headY + 21.5} Q ${headX + 10.5} ${headY + 18.2} ${headX + 15} ${headY + 21.5} Q ${headX + 19.5} ${headY + 24.8} ${headX + 23.5} ${headY + 20.5}`}
                  stroke={mouthInk}
                  strokeWidth={3.0}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if ((pose === "think" && !eerie) || mood === "scheming") {
              // Sly tilted smirk (Ref Sheet 2 Row 11 Col 1)
              return (
                <path
                  d={`M ${headX + 4} ${headY + 19} Q ${headX + 13} ${headY + 25.5} ${headX + 24} ${headY + 16}`}
                  stroke={mouthInk}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if (mood === "shy") {
              // Cute gentle bashful smile (Ref Sheet 1 Row 1 Col 4)
              return (
                <path
                  d={`M ${headX + 10} ${headY + 20} Q ${headX + 15} ${headY + 24.5} ${headX + 20} ${headY + 20}`}
                  stroke={mouthInk}
                  strokeWidth={2.9}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if (mood === "sleepy") {
              // Peaceful drowsy small o-sigh (Ref Sheet 2 Row 6 Col 2)
              return <ellipse cx={headX + 15} cy={headY + 21} rx={3.6} ry={4.2} fill="#5A1E28" stroke={mouthInk} strokeWidth={2.4} />;
            }
            if (mood === "tired" || pose === "tired") {
              // Exhausted small open sigh
              return (
                <path
                  d={`M ${headX + 8} ${headY + 23.5} Q ${headX + 15} ${headY + 17.5} ${headX + 22} ${headY + 23.5}`}
                  stroke={mouthInk}
                  strokeWidth={3.0}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if (mood === "sad") {
              // Gentle sorrowful small downturn (Ref Sheet 1 Row 3 Col 3)
              return (
                <path
                  d={`M ${headX + 7} ${headY + 24.5} Q ${headX + 15} ${headY + 17.5} ${headX + 23} ${headY + 24.5}`}
                  stroke={mouthInk}
                  strokeWidth={3.1}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            }
            if (mood === "serious") {
              return <line x1={headX + 7} y1={headY + 21} x2={headX + 23} y2={headY + 20.5} stroke={mouthInk} strokeWidth={3.2} strokeLinecap="round" />;
            }
            if (mood === "happy" && eerie) {
              return <path d={`M ${headX + 6} ${headY + 19} Q ${headX + 15} ${headY + 25.5} ${headX + 24} ${headY + 19}`} stroke={mouthInk} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
            }
            if (eerie) {
              return <path d={`M ${headX + 8} ${headY + 21} Q ${headX + 15} ${headY + 19.2} ${headX + 22} ${headY + 21}`} stroke={mouthInk} strokeWidth={3.1} fill="none" strokeLinecap="round" />;
            }
            // Confident warm storybook smile
            return (
              <path
                d={`M ${headX + 4.5} ${headY + 17.5} Q ${headX + 15} ${headY + 27.5} ${headX + 25.5} ${headY + 17.5}`}
                stroke={mouthInk}
                strokeWidth={3.2}
                strokeLinecap="round"
                fill="none"
              />
            );
          })()}

          {/* Middle-Aged Vietnamese Man Facial Hair Variety (Chú / Bác / Bố: ~1/3 neat dark trimmed mustache, ~1/3 subtle jaw stubble, ~1/3 clean-shaven with glasses!) */}
          {look && age === "middle" && gender !== "f" && !ghost && mood !== "dead" && (() => {
            const midHash = colorKey ? hashKey(colorKey) : seed * 17 + 3;
            const midStyle = midHash % 3;
            if (midStyle === 2) return null; // variant 2 wears distinguished glasses above
            const mx = headX + 15.5;
            const my = headY + 21;
            if (midStyle === 0) {
              // Neat trimmed dark uncle/dad mustache (ria mép gọn đặt sát dưới mũi, chừa khoảng da sạch cách hẳn nụ cười!)
              const muY = headY + 12.4;
              return (
                <path
                  d={`M ${mx - 10.5} ${muY + 1.4} Q ${mx - 5.5} ${muY - 2.2} ${mx} ${muY - 0.8} Q ${mx + 5.5} ${muY - 2.2} ${mx + 10.5} ${muY + 1.4} Q ${mx + 5.2} ${muY + 0.6} ${mx} ${muY + 1.1} Q ${mx - 5.2} ${muY + 0.6} ${mx - 10.5} ${muY + 1.4} Z`}
                  fill="#2C231E"
                  stroke={INK}
                  strokeWidth={1.1}
                  strokeLinejoin="round"
                />
              );
            }
            // Subtle rugged chin & jaw stubble (râu lún phún nhẹ chú nông dân / bác thợ)
            return (
              <g opacity={0.62}>
                <path
                  d={`M ${mx - 12} ${my + 5} Q ${mx} ${my + 15} ${mx + 12} ${my + 5} Q ${mx + 9} ${my + 12.5} ${mx} ${my + 13.5} Q ${mx - 9} ${my + 12.5} ${mx - 12} ${my + 5} Z`}
                  fill="#8C7B6E"
                  opacity={0.34}
                />
                <path
                  d={`M ${mx - 6.5} ${my + 8.5} l 0.8 1.2 M ${mx - 2.5} ${my + 10.2} l 0.5 1.3 M ${mx + 2.2} ${my + 10.2} l -0.4 1.3 M ${mx + 6.4} ${my + 8.5} l -0.7 1.2 M ${mx} ${my + 11.4} l 0 1.2`}
                  stroke="#3A2F28"
                  strokeWidth={1.35}
                  strokeLinecap="round"
                />
              </g>
            );
          })()}

          {/* Dignified Vietnamese Grandpa Silver Mustache & Sculpted Tapered Chin Beard — cleanly separated ABOVE & BELOW the mouth so speaking NEVER overlaps beard! */}
          {look && age === "elder" && gender !== "f" && (() => {
            const mx = headX + 15.5;
            const my = headY + 21;
            const elderOpen = talking ? Math.min(mouthOpen * 0.62, 5.2) : mood === "shock" ? 5.6 : 0;
            const chinTop = my + 7.8 + elderOpen * 0.72;
            const muY = my - 8.4; // sits cleanly right under the nose, 100% clear above the open talking mouth!
            return (
              <g>
                {/* Soft tapered silver-white chin beard (chòm râu bạc cụ ông — always cleanly below lower lip!) */}
                <path
                  d={`M ${mx - 7.5} ${chinTop} Q ${mx} ${chinTop + 3.2} ${mx + 7.5} ${chinTop} C ${mx + 7.4} ${chinTop + 10.5}, ${mx + 4.0} ${chinTop + 18.5}, ${mx} ${chinTop + 22.5} C ${mx - 4.0} ${chinTop + 18.5}, ${mx - 7.4} ${chinTop + 10.5}, ${mx - 7.5} ${chinTop} Z`}
                  fill="#E4DFD4"
                  stroke="#5E554B"
                  strokeWidth={1.65}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${mx - 2.8} ${chinTop + 3.8} Q ${mx - 2.0} ${chinTop + 11.5} ${mx - 0.5} ${chinTop + 17.5} M ${mx + 2.8} ${chinTop + 3.8} Q ${mx + 2.0} ${chinTop + 11.5} ${mx + 0.5} ${chinTop + 17.5}`}
                  fill="none"
                  stroke="#B5ACA0"
                  strokeWidth={1.25}
                  strokeLinecap="round"
                />
                {/* Classic parted twin-wing Vietnamese elder mustache — cleanly ABOVE upper lip, never covering talking mouth! */}
                <path
                  d={`M ${mx - 0.6} ${muY - 1.2} C ${mx - 4.8} ${muY - 3.0}, ${mx - 11.2} ${muY - 1.2}, ${mx - 13.8} ${muY + 4.6} C ${mx - 10.6} ${muY + 3.4}, ${mx - 5.0} ${muY + 1.4}, ${mx - 0.6} ${muY + 1.0} Z`}
                  fill="#DDD7CB"
                  stroke="#5E554B"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${mx + 0.6} ${muY - 1.2} C ${mx + 4.8} ${muY - 3.0}, ${mx + 11.2} ${muY - 1.2}, ${mx + 13.8} ${muY + 4.6} C ${mx + 10.6} ${muY + 3.4}, ${mx + 5.0} ${muY + 1.4}, ${mx + 0.6} ${muY + 1.0} Z`}
                  fill="#DDD7CB"
                  stroke="#5E554B"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
              </g>
            );
          })()}
          </g>
        </g>

        {/* Neck & Chest Accessories: Moderate, well-proportioned Gold Chain & Pendant for Đại Gia / Nhà Giàu, or Corporate Necktie */}
        {/* chest accessories are on the front: hidden when the figure is seen from behind */}
        {view !== "back" && (accessory === "gold_chain" || accessory === "scammer_bling") && (
          <g>
            {/* Neat Gold Chain Curve around the collarbone */}
            <path
              d={`M ${shX - 11} ${shY + 3} Q ${shX + 1} ${shY + 22} ${shX + 13} ${shY + 3}`}
              fill="none"
              stroke="#111827"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d={`M ${shX - 11} ${shY + 3} Q ${shX + 1} ${shY + 22} ${shX + 13} ${shY + 3}`}
              fill="none"
              stroke="#FACC15"
              strokeWidth={3.2}
              strokeDasharray="4 2"
              strokeLinecap="round"
            />
            {/* Moderate Gold Ingot Pendant sitting neatly on the chest */}
            <g transform={`translate(${shX + 1} ${shY + 26}) rotate(${Math.sin(f * 0.14) * 3})`}>
              <circle cx={0} cy={-9} r={3} fill="#FACC15" stroke="#111827" strokeWidth={2} />
              <polygon
                points="-14,9 14,9 10,-7 -10,-7"
                fill="#F59E0B"
                stroke="#111827"
                strokeWidth={2.6}
                strokeLinejoin="round"
              />
              <polygon
                points="-10,6 10,6 7,-4 -7,-4"
                fill="#FACC15"
                stroke="#B45309"
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <text
                x={0}
                y={4}
                textAnchor="middle"
                fontSize={8.5}
                fontWeight={900}
                fill="#111827"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {accessory === "scammer_bling" ? "$" : "9999"}
              </text>
            </g>
          </g>
        )}
        {view !== "back" && accessory === "necktie" && outfit !== "suit" && (
          <g transform={`translate(${shX + 2} ${shY + 4})`}>
            <polygon points="-5,0 5,0 3,8 -3,8" fill="#EF4444" stroke="#111827" strokeWidth={2.4} />
            <polygon points="-3,8 3,8 7,34 0,42 -7,34" fill="#DC2626" stroke="#111827" strokeWidth={2.6} />
          </g>
        )}

        {/* Back Arm — drawn AFTER the torso for 3/4 front-ish standing/shrug/panic; in true side-profile poses & motion clips it is ALREADY cleanly BEHIND the torso! */}
        {!armUnderHead && !armsInFront && !isTrueSideProfile && !armCast && backArm}

        {/* Long tunic panels (áo dài / áo the) falling from the hip toward the knees, over the legs */}
        {ROBES.has(outfit) && !isSeated && drape && (
          <g>
            <path d={drape.d} fill={SLEEVE} />
            <path d={drape.edgeD} fill="none" stroke={ghost ? "rgba(120,140,170,0.6)" : "#111827"} strokeWidth={2.6} strokeLinejoin="round" />
            {(outfit === "ao_tang" || outfit === "ao_thay_cung") && !ghost && (
              <path d={`M ${drape.belt[0][0]} ${drape.belt[0][1]} L ${drape.belt[1][0]} ${drape.belt[1][1]}`} stroke={outfit === "ao_tang" ? "#B8A57A" : "#C9A646"} strokeWidth={outfit === "ao_tang" ? 4 : 8} strokeLinecap="round" />
            )}
          </g>
        )}
        {ROBES.has(outfit) && !isSeated && !drape && !look && (() => {
          const fill = SLEEVE;
          const edge = ghost ? "rgba(120,140,170,0.6)" : "#111827";
          const y0 = hipY - 24; // starts inside the torso → one continuous garment
          const hem = Math.min(-6, hipY + (outfit === "ao_dai" ? 46 : 49));
          const mid = (y0 + hem) / 2;
          const sw = Math.sin(f * 0.08 + seed) * 2.0;
          // x of the (possibly leaning) spine where the panel starts
          const tx = shX * Math.min(1, (hipY - y0) / Math.max(1, hipY - shY));
          return (
            <g>
              {outfit === "ao_dai" ? (
                <>
                  {/* Seamless flowing áo dài panel aligned exactly with torso waist contour (-20..+21 at hipY+2) — ZERO waist cut line! */}
                  <path d={`M ${tx - 20} ${y0} L ${tx + 21} ${y0} L 21 ${hipY + 2} Q ${23 + sw * 0.35} ${mid} ${24 + sw} ${hem} Q ${sw} ${hem + 5} ${-24 + sw} ${hem} Q ${-23 + sw * 0.35} ${mid} -20 ${hipY + 2} Z`} fill={fill} />
                  <path d={`M -20 ${hipY + 2} Q ${-23 + sw * 0.35} ${mid} ${-24 + sw} ${hem} Q ${sw} ${hem + 5} ${24 + sw} ${hem} Q ${23 + sw * 0.35} ${mid} 21 ${hipY + 2}`} fill="none" stroke={edge} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={`M 14 ${hipY + 8} Q ${16 + sw * 0.5} ${mid + 8} ${17 + sw} ${hem - 2}`} stroke="rgba(0,0,0,0.2)" strokeWidth={1.8} strokeLinecap="round" fill="none" />
                </>
              ) : (
                <>
                  <path d={`M ${tx - 21} ${y0} L ${tx + 21} ${y0} L 21 ${hipY + 2} Q ${27 + tx / 2} ${mid} ${30 + sw} ${hem} Q ${sw} ${hem + 6} ${-30 + sw} ${hem} Q ${-27 + tx / 2} ${mid} -20 ${hipY + 2} Z`} fill={fill} />
                  <path d={`M -20 ${hipY + 2} Q ${-27 + tx / 2} ${mid} ${-30 + sw} ${hem} Q ${sw} ${hem + 6} ${30 + sw} ${hem} Q ${27 + tx / 2} ${mid} 21 ${hipY + 2}`} fill="none" stroke={edge} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
                  {/* front opening / fold */}
                  <path d={`M 4 ${hipY + 6} L ${4 + sw * 0.6} ${hem + 3}`} stroke="rgba(0,0,0,0.18)" strokeWidth={2} />
                </>
              )}
              {outfit === "ao_tang" && !ghost && (
                <>
                  <path d={`M -26 ${hipY - 8} Q 0 ${hipY - 2} 26 ${hipY - 8}`} stroke="#B8A57A" strokeWidth={4} fill="none" strokeLinecap="round" />
                  <path d={`M 8 ${hipY - 6} l -3 18 M 12 ${hipY - 6} l 4 17`} stroke="#B8A57A" strokeWidth={3} strokeLinecap="round" />
                </>
              )}
              {outfit === "ao_thay_cung" && (
                <>
                  <rect x={-26} y={hipY - 16} width={52} height={9} fill="#C9A646" stroke="#111827" strokeWidth={1.4} />
                  <path d={`M -2 ${hipY - 8} l -2 ${(hem - hipY) * 0.7} M 6 ${hipY - 8} l 3 ${(hem - hipY) * 0.68}`} stroke="#C9A646" strokeWidth={4} strokeLinecap="round" />
                </>
              )}
              {outfit === "ao_thay_mo" && (
                <>
                  {/* Embroidered crimson-and-gold ceremonial brocade front panel & sash tassels */}
                  <rect x={-25} y={hipY - 15} width={50} height={9} fill="#A82A2A" stroke="#111827" strokeWidth={1.4} />
                  <line x1={-24} y1={hipY - 10.5} x2={24} y2={hipY - 10.5} stroke="#E2AC3E" strokeWidth={2.2} strokeDasharray="5 4" />
                  <path d={`M -4 ${hipY - 6} L ${-6 + sw * 0.5} ${hem + 2} L ${10 + sw * 0.5} ${hem + 2} L 12 ${hipY - 6} Z`} fill="#A82A2A" stroke="#111827" strokeWidth={1.6} />
                  <path d={`M 4 ${hipY - 4} L ${2 + sw * 0.5} ${hem}`} stroke="#E2AC3E" strokeWidth={2.4} strokeDasharray="5 5" />
                </>
              )}
              {outfit === "doctor_coat" && (
                <>
                  {/* Tailored open front slit on white medical lab coat + side hip pockets */}
                  <path d={`M 7 ${hipY + 2} L ${7 + sw * 0.4} ${hem + 4}`} stroke="#64748B" strokeWidth={2.2} />
                  <rect x={-21} y={hipY + 12} width={15} height={15} rx={2.5} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.6} />
                  <rect x={11} y={hipY + 12} width={15} height={15} rx={2.5} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.6} />
                </>
              )}
            </g>
          );
        })()}

        {/* rice bowl held in the back hand (eating on the floor) */}
        {(() => {
          const b = armsInFront ? null : floorBowl ?? (look && pose === "sit_eat" ? lHand : null);
          return b ? (
          <g transform={`translate(${b[0]} ${b[1] - 6})`}>
            <path d="M -16 -4 Q -14 12 0 13 Q 14 12 16 -4 Z" fill="#F3EFE6" stroke="#111827" strokeWidth={3} />
            <path d="M -13 -4 Q 0 -14 13 -4 Z" fill="#FFFFFF" stroke="#111827" strokeWidth={2.4} />
            <path d="M -14 2 H 14" stroke="#3B82F6" strokeWidth={2.2} />
          </g>
          ) : null;
        })()}
        {/* Front Arm (drawn in front of body & head so chin-touching / checklist-holding looks natural) */}
        {pose === "ride_bike" && ride === "wheelchair" && (
          <g>
            <path d="M -24 -86 L 26 -86 L 28 -56" fill="none" stroke="#475569" strokeWidth={6} />
            <g transform="translate(-10 -36)">
              <circle r={36} fill="none" stroke={INK} strokeWidth={8} />
              <circle r={36} fill="none" stroke="#64748B" strokeWidth={3} />
              <g transform={`rotate(${((((walkDist ?? 0) / Math.max(0.25, Math.abs(scale))) * 180) / (Math.PI * 36)).toFixed(1)})`}>
                {[0, 45, 90, 135].map((a) => (
                  <line key={a} x1={-33 * Math.cos((a * Math.PI) / 180)} y1={-33 * Math.sin((a * Math.PI) / 180)} x2={33 * Math.cos((a * Math.PI) / 180)} y2={33 * Math.sin((a * Math.PI) / 180)} stroke="#94A3B8" strokeWidth={1.8} />
                ))}
              </g>
              <circle r={6} fill="#475569" stroke={INK} strokeWidth={2} />
            </g>
          </g>
        )}
        {armCast && (
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M ${shX - 2} ${shY + 10} L ${shX - 4} ${shY + 46}`} stroke={INK} strokeWidth={16} />
            <path d={`M ${shX - 2} ${shY + 10} L ${shX - 4} ${shY + 46}`} stroke={SLEEVE_BACK} strokeWidth={12} />
            <path d={`M ${shX - 4} ${shY + 47} L ${shX + 34} ${shY + 38}`} stroke={INK} strokeWidth={22} />
            <path d={`M ${shX - 4} ${shY + 47} L ${shX + 34} ${shY + 38}`} stroke="#F8FAFC" strokeWidth={17.5} />
            <path d={`M ${shX + 4} ${shY - 2} L ${shX + 24} ${shY + 36}`} stroke="#5B7FA3" strokeWidth={5} />
          </g>
        )}
        {!armUnderHead && !armsInFront && frontArm}
        {/* chopsticks in the front hand */}
        {(() => {
          const c = armsInFront ? null : floorChop ?? (look && pose === "sit_eat" ? ([rHand[0], rHand[1], 48 + eatCycle * 152] as [number, number, number]) : null);
          return c ? (
            <g transform={`translate(${c[0]} ${c[1]}) rotate(${c[2]})`}>
              <path d="M -20 -1 L 32 -3 M -20 5 L 32 2" stroke="#8B5A2B" strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : null;
        })()}
        {/* the bowl's front wall again, over the chopsticks: their tips are IN the rice, never outside the bowl */}
        {(() => {
          const b = armsInFront ? null : floorBowl ?? (look && pose === "sit_eat" ? lHand : null);
          return b ? (
            <g transform={`translate(${b[0]} ${b[1] - 6})`}>
              <path d="M -16 -4 Q -14 12 0 13 Q 14 12 16 -4 Z" fill="#F3EFE6" stroke="#111827" strokeWidth={3} />
              <path d="M -14 2 H 14" stroke="#3B82F6" strokeWidth={2.2} />
            </g>
          ) : null;
        })()}

        {/* Handheld Props (Strictly 1 exclusive activeProp at a time, hidden behind torso when sitting facing away `armsInFront`!) */}
        {!armsInFront && (
          <>
        {activeProp === "checklist" && (
          <g transform={`translate(${Math.max(propX + 5, shX + 52)} ${Math.max(propY, shY + 30)}) scale(0.88) rotate(-6)`}>
            {/* White Paper Sheet with big Checkmark (matches Image 3) */}
            <rect x={-22} y={-28} width={44} height={54} rx={3} fill="#FFFFFF" stroke="#111827" strokeWidth={3.5} />
            <polyline
              points="-11,2 -2,12 14,-12"
              fill="none"
              stroke="#16A34A"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
        {pose === "sweep" && activeProp !== "axe" && activeProp !== "chainsaw" && (() => {
          const [ax, ay] = isSideActionPose ? rHand : lHand;
          const [bx, by] = isSideActionPose ? lHand : rHand;
          const k = (-20 - by) / Math.max(8, by - ay); // extend the upper→lower grip line cleanly to the straw bristles on ground
          const tipX = bx + (bx - ax) * k;
          const hLen = Math.hypot(bx - ax, by - ay) || 1;
          const ux = (bx - ax) / hLen;
          const uy = (by - ay) / hLen;
          return (
            <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
              <line x1={ax - ux * 20} y1={ay - uy * 20} x2={tipX} y2={-20} stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${tipX - 8} -24 L ${tipX + 8} -24 L ${tipX + 26} 4 L ${tipX - 20} 4 Z`} fill="#C9A227" />
              <line x1={tipX - 3} y1={-18} x2={tipX - 8} y2={2} />
              <line x1={tipX + 3} y1={-18} x2={tipX + 10} y2={2} />
              {!look && <circle cx={ax} cy={ay} r={8} fill={SKIN} />}
              {!look && <circle cx={bx} cy={by} r={8} fill={SKIN} />}
            </g>
          );
        })()}
        {pose === "wash" && (
          <g stroke={INK} strokeWidth={3}>
            <path d="M 38 -26 L 98 -26 L 89 2 L 47 2 Z" fill="#8D99A6" />
            <ellipse cx={68} cy={-26} rx={30} ry={7.5} fill="#6FB7D6" />
            <path d={`M ${((lHand[0] + rHand[0]) * 0.5 - 14).toFixed(1)} -27 q 14 -9 28 0`} stroke="#F1F5F9" strokeWidth={5.5} fill="none" />
          </g>
        )}
        {pose === "hoe" && activeProp !== "axe" && activeProp !== "chainsaw" && (() => {
          // Authentic proportional Vietnamese farming hoe (~95u wooden handle + curved iron blade biting squarely into soil y=0)
          const [ax, ay] = isSideActionPose ? rHand : lHand;
          const [bx, by] = isSideActionPose ? lHand : rHand;
          const hLen = Math.hypot(bx - ax, by - ay) || 1;
          const ux = (bx - ax) / hLen;
          const uy = (by - ay) / hLen;
          const backX = ax - ux * 16;
          const backY = ay - uy * 16;
          const shaftFwd = 82;
          let hx = bx + ux * shaftFwd;
          let hy = by + uy * shaftFwd;
          // Stop collar at y = -22 so the perpendicular iron blade edge bites FLUSH into the y = 0 soil line!
          if (hy > -22) {
            const tGround = (-22 - by) / Math.max(0.01, uy);
            hx = bx + ux * tGround;
            hy = -22;
          }
          const angDeg = (Math.atan2(uy, ux) * 180) / Math.PI;
          const bladeGroundX = hx - 20 * uy;
          // Animated soil burst starting at exact impact (f % 42 === 32, lasting 16 frames across bite & pull-up!)
          const burstF = (f - 32 + 42) % 42;
          const showBurst = burstF < 16;
          const bp = burstF / 16; // 0 = exact strike, 1 = clods settled
          const burstX = shX + 94; // anchored to the struck spot on the ground even as hoe lifts
          const clods: [number, number, number, number, string][] = [
            [-32, 68, 5.2, 3.6, "#6E4728"],
            [-18, 86, 4.2, 3.0, "#8B5E34"],
            [-46, 48, 3.6, 2.5, "#59381E"],
            [18, 82, 4.8, 3.4, "#6E4728"],
            [36, 62, 4.0, 2.8, "#8B5E34"],
            [50, 44, 3.2, 2.3, "#59381E"],
            [-4, 96, 3.4, 2.6, "#7A502E"],
          ];
          return (
            <g stroke={INK} strokeWidth={2.8} strokeLinejoin="round">
              {/* Sturdy wooden hoe handle */}
              <line x1={backX} y1={backY} x2={hx} y2={hy} stroke="#7A4B26" strokeWidth={7} strokeLinecap="round" />
              <line x1={backX} y1={backY} x2={hx} y2={hy} stroke="#9B6336" strokeWidth={2.8} strokeLinecap="round" opacity={0.55} />
              {/* Forged iron hoe collar & broad curved blade perpendicular to shaft (lưỡi cuốc) */}
              <g transform={`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${angDeg.toFixed(1)})`}>
                <rect x={-5} y={-5.5} width={10} height={11} rx={2.5} fill="#4B5563" stroke={INK} strokeWidth={2.2} />
                <path d="M -3 5 L 7 4 L 5 26 Q -2 29 -8 25 Z" fill="#64748B" stroke={INK} strokeWidth={2.6} />
                <path d="M -6 21 Q -1 25 5 22" fill="none" stroke="#CBD5E1" strokeWidth={2.2} strokeLinecap="round" />
              </g>
              {/* Fresh turned dirt mound right under the hoe blade */}
              {hoeStrike > 0.9 && (
                <g fill="#754D2C" stroke={INK} strokeWidth={1.8}>
                  <path d={`M ${(bladeGroundX - 18).toFixed(1)} 1 Q ${(bladeGroundX - 6).toFixed(1)} -10 ${(bladeGroundX + 8).toFixed(1)} -5 Q ${(bladeGroundX + 18).toFixed(1)} -9 ${(bladeGroundX + 24).toFixed(1)} 1 Z`} />
                </g>
              )}
              {/* Lively parabolic flying soil clods + warm dust puffs + crisp strike lines right when the blade bites y = 0! */}
              {showBurst && (
                <g>
                  {/* Warm expanding dust puffs */}
                  {bp < 0.72 && (() => {
                    const dp = bp / 0.72;
                    const op = (1 - dp) * 0.55;
                    return (
                      <g fill="#C6A278" stroke="none" opacity={op.toFixed(2)}>
                        <circle cx={burstX - 12 - dp * 20} cy={-7 - dp * 14} r={6 + dp * 9} />
                        <circle cx={burstX + 12 + dp * 22} cy={-6 - dp * 12} r={5.5 + dp * 8.5} />
                        <circle cx={burstX + dp * 4} cy={-11 - dp * 18} r={5 + dp * 7} />
                      </g>
                    );
                  })()}
                  {/* Crisp comic impact ticks on strike frame */}
                  {bp < 0.28 && (
                    <g stroke="#5C3A20" strokeWidth={2.2} strokeLinecap="round" opacity={(1 - bp / 0.28).toFixed(2)}>
                      <line x1={burstX - 16} y1={-12} x2={burstX - 28} y2={-24} />
                      <line x1={burstX + 2} y1={-16} x2={burstX + 4} y2={-30} />
                      <line x1={burstX + 18} y1={-12} x2={burstX + 30} y2={-22} />
                    </g>
                  )}
                  {/* Parabolic flying dirt clods */}
                  {clods.map(([vx, vy, rx, ry, col], ci) => {
                    const cx = burstX + vx * bp;
                    const cy = Math.min(-1.5, -5 - vy * bp + 96 * bp * bp);
                    const op = bp > 0.75 ? Math.max(0, 1 - (bp - 0.75) / 0.25) : 1;
                    const rot = (vx > 0 ? 1 : -1) * bp * 160 + ci * 28;
                    return (
                      <ellipse
                        key={ci}
                        cx={cx.toFixed(1)}
                        cy={cy.toFixed(1)}
                        rx={rx}
                        ry={ry}
                        fill={col}
                        stroke={INK}
                        strokeWidth={1.6}
                        opacity={op.toFixed(2)}
                        transform={`rotate(${rot.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
                      />
                    );
                  })}
                </g>
              )}
              {!look && <circle cx={ax} cy={ay} r={8} fill={SKIN} />}
              {!look && <circle cx={bx} cy={by} r={8} fill={SKIN} />}
            </g>
          );
        })()}
        {pose === "carry_pole" && activeProp !== "axe" && activeProp !== "chainsaw" && (
          <g stroke="#111827" strokeWidth={3}>
            <line x1={shX - 78} y1={shY + 6} x2={shX + 82} y2={shY + 2} stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
            {[shX - 74, shX + 78].map((bx, i) => (
              <g key={i} transform={`translate(${bx} ${shY + 6}) rotate(${Math.sin(f * 0.12 + i * 2) * 4})`}>
                <line x1={0} y1={0} x2={-14} y2={42} />
                <line x1={0} y1={0} x2={14} y2={42} />
                <path d="M -18 42 L 18 42 L 13 70 L -13 70 Z" fill="#A16207" />
              </g>
            ))}
          </g>
        )}
        {!look && (pose === "bow_respect" || pose === "kneel_pray") && (
          // pressed palms pointing up (classic body; the story body draws its own joined mittens below)
          <path
            d={`M ${rHand[0] - 11} ${rHand[1] + 9} Q ${rHand[0] - 12} ${rHand[1] - 8} ${rHand[0] + 2} ${rHand[1] - 24} Q ${rHand[0] + 13} ${rHand[1] - 6} ${rHand[0] + 8} ${rHand[1] + 9} Z M ${rHand[0] + 1} ${rHand[1] - 21} L ${rHand[0] - 1} ${rHand[1] + 8}`}
            fill={SKIN}
            stroke="#111827"
            strokeWidth={3}
            strokeLinejoin="round"
          />
        )}
        {/* Branch-draped scarf for reach_up is rendered world-anchored in StickmanStage.tsx (cleanly looping over the tree branch!) */}
        {activeProp === "chainsaw" && (() => {
          const rev = pose === "carry" || pose === "hoe" || mood !== "confused";
          const vib = rev ? Math.sin(f * 1.4) * 1.5 : 0;
          const chainOff = rev ? -(f * 4.5) % 10 : 0;
          return (
            <g transform={`translate(${(rHand[0] + 8).toFixed(1)} ${(rHand[1] + 2 + vib).toFixed(1)}) rotate(${pose === "hoe" ? 8 : -4})`}>
              {/* Rear handle + trigger guard */}
              <path d="M -22 -4 L -12 -4 L -12 8 L -24 8 Z" fill="none" stroke="#1E2026" strokeWidth={4} strokeLinejoin="round" />
              {/* Orange Stihl-style chainsaw motor housing */}
              <rect x={-14} y={-13} width={28} height={22} rx={5} fill="#E85D2A" stroke={INK} strokeWidth={2.8} />
              <rect x={-10} y={-8} width={15} height={13} rx={3} fill="#F4F1EA" stroke={INK} strokeWidth={1.8} />
              {/* Pull-cord starter louver lines & exhaust port */}
              <line x1={-7} y1={-4} x2={2} y2={-4} stroke="#475569" strokeWidth={1.6} />
              <line x1={-7} y1={0} x2={2} y2={0} stroke="#475569" strokeWidth={1.6} />
              <circle cx={9} cy={-5} r={2.5} fill="#262930" stroke={INK} strokeWidth={1.2} />
              {/* Top wrap-around black front handle + hand guard */}
              <path d="M -4 -13 C -2 -24, 12 -24, 14 -12" fill="none" stroke="#1E2026" strokeWidth={4.2} strokeLinecap="round" />
              <path d="M 11 -13 L 17 -24" stroke="#111827" strokeWidth={3.2} strokeLinecap="round" />
              {/* Long steel guide bar + animated toothed metal chain */}
              <path d="M 14 -8 L 62 -6 C 70 -6, 70 8, 62 8 L 14 6 Z" fill="#CBD5E1" stroke={INK} strokeWidth={2.6} />
              <line x1={22} y1={0} x2={56} y2={1} stroke="#64748B" strokeWidth={2.4} strokeLinecap="round" />
              <path
                d="M 14 -9 L 62 -7 C 71 -7, 71 9, 62 9 L 14 7"
                fill="none"
                stroke="#1E293B"
                strokeWidth={3.4}
                strokeDasharray="4 4"
                strokeDashoffset={chainOff}
              />
              {/* Subtle blue-grey engine exhaust puff when revving */}
              {rev && (
                <g opacity={0.55}>
                  <circle cx={-16 - ((f * 1.4) % 18)} cy={-16 - ((f * 1.2) % 14)} r={4.5} fill="#CBD5E1" stroke="none" />
                  <circle cx={-24 - ((f * 1.1 + 7) % 18)} cy={-22 - ((f * 0.9 + 5) % 14)} r={6} fill="#94A3B8" stroke="none" />
                </g>
              )}
            </g>
          );
        })()}
        {(activeProp === "crowbar" || activeProp === "crowbar_up") && (() => {
          // straight iron bar, bent and split at the end that goes under the lid
          const up = activeProp === "crowbar_up";
          const bar = "M 0 -78 L 0 62 Q 0 78 13 82";
          return (
            <g
              transform={
                up
                  ? `translate(${((lHand[0] + rHand[0]) / 2).toFixed(1)} ${((lHand[1] + rHand[1]) / 2).toFixed(1)}) rotate(192) translate(0 38)`
                  : `translate(${rHand[0].toFixed(1)} -84) rotate(2)`
              }
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={bar} stroke={INK} strokeWidth={13} />
              <path d={bar} stroke="#6E7B8C" strokeWidth={8} />
              <path d="M -1.8 -76 L -1.8 60" stroke="#C3CDD9" strokeWidth={2.2} />
              <path d="M 13 82 l 8 -3 M 13 82 l 6 5" stroke={INK} strokeWidth={5} />
            </g>
          );
        })()}
        {activeProp === "axe" && (
          <g
            transform={`translate(${(rHand[0] + (pose === "hoe" ? 8 : 6)).toFixed(1)} ${(rHand[1] - 2).toFixed(1)}) rotate(${pose === "hoe" ? (18 + ((1 - Math.cos(f * 0.22)) * 0.5) * 56).toFixed(1) : "34"})`}
          >
            {/* Hardwood axe shaft gripped cleanly in both hands */}
            <rect x={-3.5} y={-52} width={7} height={70} rx={3} fill="#7C4F2B" stroke={INK} strokeWidth={2.6} />
            {/* Heavy broad forged iron axe head + bright steel cutting edge */}
            <path d="M -5 -50 L 18 -59 C 26 -48, 26 -32, 18 -23 L -5 -34 Z" fill="#64748B" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
            <path d="M 15 -57 C 23 -47, 23 -33, 15 -25" fill="none" stroke="#E2E8F0" strokeWidth={3.2} strokeLinecap="round" />
          </g>
        )}
        {pose === "phone_call" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 4}) rotate(8)`}>
            <rect x={-6} y={-20} width={12} height={34} rx={4} fill="#0F172A" stroke="#111827" strokeWidth={3} />
            <rect x={-3} y={-15} width={6} height={22} rx={2} fill="#38BDF8" opacity={0.75} />
          </g>
        )}
        {activeProp === "phone" && pose !== "phone_call" && (
          <g transform={`translate(${rHand[0] + 4} ${Math.max(rHand[1] - 2, shY + 22)}) rotate(-12)`}>
            <rect x={-11} y={-22} width={22} height={38} rx={4} fill="#0F172A" stroke="#111827" strokeWidth={3} />
            <rect x={-8} y={-16} width={16} height={26} rx={2} fill="#38BDF8" opacity={0.8 + Math.sin(f * 0.25) * 0.2} />
            {/* Animated notification / news feed bars on screen */}
            <line x1={-5} y1={-10} x2={5} y2={-10} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={-5} y1={-4} x2={3} y2={-4} stroke="#FEF08A" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={-5} y1={2} x2={5} y2={2} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "book" && (
          <g
            transform={`translate(${Math.max((lHand[0] + rHand[0]) * 0.5 + 16, shX + 62)} ${Math.max(rHand[1] + 6, shY + 36)}) scale(0.84) rotate(-6)`}
          >
            {/* Open 2-Page Hardcover Reference Book / Document held cleanly at chest/waist level */}
            <rect x={-32} y={-22} width={64} height={42} rx={4} fill="#EF4444" stroke="#111827" strokeWidth={3.2} />
            {/* Left Page */}
            <path d="M -28 -19 Q -14 -22 0 -17 L 0 17 Q -14 14 -28 17 Z" fill="#FFFFFF" stroke="#111827" strokeWidth={2.4} />
            {/* Right Page */}
            <path d="M 0 -17 Q 14 -22 28 -19 L 28 17 Q 14 14 0 17 Z" fill="#F8FAFC" stroke="#111827" strokeWidth={2.4} />
            {/* Text lines on left & right pages */}
            {[-10, -3, 4, 10].map((ly) => (
              <g key={ly} stroke="#475569" strokeWidth={2} strokeLinecap="round">
                <line x1={-22} y1={ly} x2={-5} y2={ly} />
                <line x1={5} y1={ly} x2={22} y2={ly} />
              </g>
            ))}
            {/* Animated Flipping Page Leaf */}
            <path
              d={`M 0 -17 Q ${Math.sin(f * 0.18) * 22} -26 ${Math.sin(f * 0.18) * 24} 14 L 0 17 Z`}
              fill="#FEF08A"
              stroke="#111827"
              strokeWidth={1.8}
              opacity={0.9}
            />
          </g>
        )}
        {activeProp === "notebook" && (
          <g transform={`translate(${Math.max(lHand[0] + 12, shX + 58)} ${Math.max(lHand[1], shY + 34)}) scale(0.86) rotate(-8)`}>
            {/* Single Clipboard / Notepad held out in front at chest/waist level */}
            <rect x={-20} y={-26} width={40} height={50} rx={4} fill="#D97706" stroke="#111827" strokeWidth={3} />
            <rect x={-16} y={-20} width={32} height={40} rx={2} fill="#FFFFFF" stroke="#111827" strokeWidth={2.2} />
            <rect x={-8} y={-28} width={16} height={6} rx={2} fill="#64748B" stroke="#111827" strokeWidth={2} />
            {[-11, -3, 5, 13].map((ny) => (
              <line key={ny} x1={-11} y1={ny} x2={10} y2={ny} stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
            ))}
          </g>
        )}
        {pose === "sit_type" && (
          <g transform={`translate(${shX + 56} ${shY + 34})`}>
            {/* Open Laptop resting flush on the desk surface right under typing hands */}
            <line x1={-22} y1={2} x2={16} y2={2} stroke="#334155" strokeWidth={5.5} strokeLinecap="round" />
            <g transform="translate(8, 2) rotate(-14)">
              <rect x={-6} y={-36} width={44} height={34} rx={4} fill="#0F172A" stroke="#111827" strokeWidth={3} />
              <rect x={-2} y={-32} width={36} height={26} rx={2} fill="#1E293B" />
              <line x1={2} y1={-25} x2={24} y2={-25} stroke="#38BDF8" strokeWidth={2.5} strokeLinecap="round" />
              <line x1={2} y1={-18} x2={14 + Math.sin(f * 0.4) * 8} y2={-18} stroke="#22C55E" strokeWidth={2.5} strokeLinecap="round" />
              <line x1={2} y1={-11} x2={28} y2={-11} stroke="#FACC15" strokeWidth={2.5} strokeLinecap="round" />
            </g>
          </g>
        )}
        {activeProp === "money" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 4}) rotate(-10)`}>
            {/* Thick Fanned Stack of Cash Bills with Gold Band */}
            <rect x={-20} y={-18} width={40} height={24} rx={3} transform="rotate(-14)" fill="#16A34A" stroke="#111827" strokeWidth={2.8} />
            <rect x={-20} y={-15} width={40} height={24} rx={3} transform="rotate(-5)" fill="#22C55E" stroke="#111827" strokeWidth={2.8} />
            <rect x={-20} y={-12} width={42} height={24} rx={3} fill="#4ADE80" stroke="#111827" strokeWidth={3} />
            <rect x={-4} y={-12} width={10} height={24} fill="#FACC15" stroke="#111827" strokeWidth={2.2} />
            <text x={1} y={4} textAnchor="middle" fontSize={14} fontWeight={900} fill="#111827">
              $
            </text>
          </g>
        )}
        {activeProp === "megaphone" && (
          <g transform={`translate(${propX + 8} ${propY - 8}) rotate(-15)`}>
            {/* Scammer / Hype Megaphone ("Loa Lùa Gà X100!") */}
            <rect x={-14} y={4} width={8} height={18} rx={2} fill="#334155" stroke="#111827" strokeWidth={2.5} />
            <polygon points="-16,-8 22,-24 22,16 -16,4" fill="#EF4444" stroke="#111827" strokeWidth={3.2} strokeLinejoin="round" />
            <ellipse cx={22} cy={-4} rx={6} ry={20} fill="#FACC15" stroke="#111827" strokeWidth={3} />
            {/* Sound waves */}
            <line x1={32} y1={-12} x2={44} y2={-18} stroke="#FACC15" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={34} y1={-4} x2={48} y2={-4} stroke="#FACC15" strokeWidth={3.2} strokeLinecap="round" />
            <line x1={32} y1={4} x2={44} y2={10} stroke="#FACC15" strokeWidth={3.2} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "coffee" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 3})`}>
            {/* Angled Red Straw */}
            <line x1={2} y1={-14} x2={9} y2={-30} stroke="#EF4444" strokeWidth={4} strokeLinecap="round" />
            {/* Takeaway Cup Body (tapered trapezoid, never a candle!) */}
            <polygon points="-13,-14 13,-14 10,16 -10,16" fill="#FDE68A" stroke="#111827" strokeWidth={3} strokeLinejoin="round" />
            {/* Cup Sleeve */}
            <polygon points="-11.5,-4 11.5,-4 10.5,6 -10.5,6" fill="#D97706" stroke="#111827" strokeWidth={2.2} />
            {/* Boba Pearls at bottom */}
            <circle cx={-4} cy={11} r={2.3} fill="#111827" />
            <circle cx={2} cy={11.5} r={2.3} fill="#111827" />
            <circle cx={6} cy={10.5} r={2.1} fill="#111827" />
            {/* White Flat Lid */}
            <rect x={-15} y={-18} width={30} height={5} rx={2.5} fill="#FFFFFF" stroke="#111827" strokeWidth={2.6} />
          </g>
        )}
        {activeProp === "soda_can" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 2}) rotate(-6)`}>
            {/* Fizzy Carbonation Bubbles above Open Can Tab */}
            <circle cx={-3} cy={-25 - ((f * 0.35) % 8)} r={2.3} fill="#BAE6FD" stroke="#111827" strokeWidth={1.4} />
            <circle cx={5} cy={-29 - (((f + 11) * 0.35) % 8)} r={1.9} fill="#FFFFFF" stroke="#111827" strokeWidth={1.3} />
            {/* Pull-Tab on Rim */}
            <ellipse cx={3} cy={-21} rx={4.5} ry={2.5} fill="#E2E8F0" stroke="#111827" strokeWidth={2} />
            {/* Sleek Matte Charcoal Zero-Calorie Aluminum Can Body */}
            <rect x={-13} y={-18} width={26} height={36} rx={5} fill="#0F172A" stroke="#111827" strokeWidth={3} />
            {/* Metallic Silver Top & Bottom Beveled Rims */}
            <rect x={-12} y={-19} width={24} height={4.5} rx={2} fill="#CBD5E1" stroke="#111827" strokeWidth={2.2} />
            <rect x={-11.5} y={15} width={23} height={4} rx={2} fill="#94A3B8" stroke="#111827" strokeWidth={2.2} />
            {/* Bold Crimson "ZERO" Center Band */}
            <rect x={-13} y={-7} width={26} height={13} fill="#EF4444" stroke="#111827" strokeWidth={2.2} />
            <text
              x={0}
              y={2.5}
              textAnchor="middle"
              fontSize={7.8}
              fontWeight={900}
              fill="#FFFFFF"
              fontFamily="Be Vietnam Pro, Inter, sans-serif"
            >
              ZERO
            </text>
            {/* Cold Condensation Highlight */}
            <line x1={-8} y1={-12} x2={-8} y2={11} stroke="rgba(255,255,255,0.32)" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "water_bottle" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 2}) rotate(-6)`}>
            {/* Bottle Cap & Neck */}
            <rect x={-6} y={-24} width={12} height={6} rx={2} fill="#4A6FA5" stroke="#111827" strokeWidth={2.4} />
            <polygon points="-7,-18 7,-18 12,-10 -12,-10" fill="#E0F2FE" stroke="#111827" strokeWidth={2.6} />
            {/* Clear Mineral Water Bottle Body */}
            <rect x={-12} y={-10} width={24} height={29} rx={5} fill="#BAE6FD" stroke="#111827" strokeWidth={2.8} />
            {/* Pure Blue Label Band */}
            <rect x={-12} y={-1} width={24} height={10} fill="#4A6FA5" stroke="#111827" strokeWidth={2} />
            <circle cx={0} cy={4} r={2.8} fill="#FFFFFF" />
          </g>
        )}
        {activeProp === "rattle_incense" && [0, 1].map((k) => (
          <g key={k} strokeLinecap="round">
            <path d={`M ${rHand[0] + k * 3} ${rHand[1] + 6} L ${rHand[0] + 12 + k * 11} ${rHand[1] - 54}`} stroke="#241A16" strokeWidth={5.4} />
            <path d={`M ${rHand[0] + k * 3} ${rHand[1] + 6} L ${rHand[0] + 12 + k * 11} ${rHand[1] - 54}`} stroke="#B5432F" strokeWidth={3} />
            <circle cx={rHand[0] + 12 + k * 11} cy={rHand[1] - 55} r={3.6} fill="#FF7A24" />
            <path d={`M ${rHand[0] + 12 + k * 11} ${rHand[1] - 60} q ${5 + Math.sin(f * 0.06 + k) * 3} -9 0 -18 q -5 -9 2 -20`} fill="none" stroke="rgba(226,232,240,0.5)" strokeWidth={1.8} />
          </g>
        ))}
        {(activeProp === "rattle" || activeProp === "rattle_incense") && (
          <g transform={`translate(${lHand[0]} ${lHand[1]}) rotate(${(Math.sin(f * 0.9) * 16 - 14).toFixed(1)})`} strokeLinejoin="round" strokeLinecap="round">
            <path d="M 0 8 V -20" stroke="#241A16" strokeWidth={8} />
            <path d="M 0 8 V -20" stroke="#E8C24A" strokeWidth={4.4} />
            <circle cx={0} cy={-34} r={15} fill="#D8463A" stroke="#241A16" strokeWidth={2.8} />
            <path d="M -14 -34 H 14" stroke="#F4E3B2" strokeWidth={4.4} />
            <circle cx={-17} cy={-34} r={5} fill="#E8C24A" stroke="#241A16" strokeWidth={2.2} />
            <circle cx={17} cy={-34} r={5} fill="#E8C24A" stroke="#241A16" strokeWidth={2.2} />
          </g>
        )}
        {activeProp === "sandal" && (
          <g transform={`translate(${propX - 2} ${propY + 4}) rotate(18)`} strokeLinejoin="round" strokeLinecap="round">
            <path d="M -8 -4 C -9 8 -12 20 -11 32 C -10 44 11 44 12 32 C 13 20 9 8 8 -4 C 7 -11 -7 -11 -8 -4 Z" fill="#3F78A8" stroke="#241A16" strokeWidth={2.8} />
            <path d="M -10 20 L 1 33 L 11 20" fill="none" stroke="#241A16" strokeWidth={5.6} />
            <path d="M -10 20 L 1 33 L 11 20" fill="none" stroke="#EFE7D5" strokeWidth={3} />
          </g>
        )}
        {activeProp === "thermos" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] + 30}) rotate(-3)`} strokeLinejoin="round" strokeLinecap="round">
            {/* Iconic Vietnamese Rạng Đông vacuum thermos (Phích nước Rạng Đông cầm tay) */}
            {/* Top carry handle loop attached to hand */}
            <path d="M -9 -25 C -9 -36 9 -36 9 -25" fill="none" stroke="#E8DEC8" strokeWidth={4} />
            <path d="M -9 -25 C -9 -36 9 -36 9 -25" fill="none" stroke="#241A16" strokeWidth={2.2} />
            {/* Side pouring handle */}
            <path d="M 12 -15 C 23 -12 23 12 12 15" fill="none" stroke="#241A16" strokeWidth={5.2} />
            <path d="M 12 -15 C 23 -12 23 12 12 15" fill="none" stroke="#EDE4D0" strokeWidth={2.6} />
            {/* Cream plastic lid / drinking cup & cork neck */}
            <rect x={-10} y={-28} width={20} height={10} rx={3} fill="#EFE7D5" stroke="#241A16" strokeWidth={2.4} />
            <path d="M -11 -18 L -13 -13 H 13 L 11 -18 Z" fill="#D4C7AE" stroke="#241A16" strokeWidth={2.2} />
            {/* Classic crimson metal cylinder body */}
            <rect x={-13} y={-13} width={26} height={38} rx={4} fill="#B83228" stroke="#241A16" strokeWidth={2.8} />
            {/* Golden floral band & specular highlight */}
            <rect x={-12} y={-2} width={24} height={11} fill="#E6BE5A" opacity={0.9} />
            <circle cx={0} cy={3.5} r={3} fill="#C94532" />
            <circle cx={-7} cy={3.5} r={1.8} fill="#5E8C4A" />
            <circle cx={7} cy={3.5} r={1.8} fill="#5E8C4A" />
            <line x1={-8} y1={-10} x2={-8} y2={21} stroke="rgba(255,255,255,0.34)" strokeWidth={2.4} />
            {/* Cream plastic base rim */}
            <rect x={-13} y={22} width={26} height={5} rx={2} fill="#E8DEC8" stroke="#241A16" strokeWidth={2.2} />
          </g>
        )}
        {(activeProp === "oil_lamp" || activeProp === "oil_lamp_off") && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] + 1}) rotate(${Math.sin(f / 16 + seed) * 4})`} strokeLinejoin="round" strokeLinecap="round">
            {/* Đèn bão / đèn dầu xách tay: hangs from the fist, soft warm light around it */}
            {activeProp === "oil_lamp" && <><circle cx={0} cy={34} r={74 + Math.sin(f / 5) * 2} fill="#FFB84D" opacity={0.1} />
            <circle cx={0} cy={34} r={46 + Math.sin(f / 5) * 1.5} fill="#FFC765" opacity={0.18} /></>}
            <path d="M -13 18 C -15 -4 15 -4 13 18" fill="none" stroke="#241A16" strokeWidth={2.6} />
            <path d="M -14 50 V 20 M 14 50 V 20" stroke="#241A16" strokeWidth={5} />
            <path d="M -14 50 V 20 M 14 50 V 20" stroke="#8C8F8A" strokeWidth={2.2} />
            <path d="M -6 9 H 6 L 9 17 H -9 Z" fill="#8C8F8A" stroke="#241A16" strokeWidth={2.4} />
            <path d="M -8 17 Q -14 32 -8 47 H 8 Q 14 32 8 17 Z" fill={activeProp === "oil_lamp" ? "#FFF1C2" : "#C9D0CB"} stroke="#241A16" strokeWidth={2.4} />
            {activeProp === "oil_lamp" && <path d={`M 0 ${23 + Math.sin(f / 4) * 1.5} Q 6 35 0 43 Q -6 35 0 ${23 + Math.sin(f / 4) * 1.5} Z`} fill="#F28A2B" stroke="#C4551A" strokeWidth={1.2} />}
            <path d="M -15 47 H 15 L 17 60 H -17 Z" fill="#7E827C" stroke="#241A16" strokeWidth={2.6} />
            <line x1={-11} y1={53} x2={6} y2={53} stroke="#B9BDB4" strokeWidth={2.2} />
          </g>
        )}
        {activeProp === "laptop" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 2})`}>
            <rect x={-20} y={-18} width={36} height={24} rx={3} fill="#334155" stroke="#111827" strokeWidth={3} />
            <line x1={-24} y1={6} x2={20} y2={6} stroke="#E2E8F0" strokeWidth={4.5} />
          </g>
        )}
        {activeProp === "chart" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 3}) scale(0.84)`}>
            <rect x={-22} y={-24} width={44} height={46} rx={5} fill="#0F172A" stroke="#111827" strokeWidth={3.5} />
            <rect x={-14} y={0} width={7} height={14} rx={1.5} fill="#38BDF8" />
            <rect x={-3} y={-8} width={7} height={22} rx={1.5} fill="#FACC15" />
            <rect x={8} y={-16} width={7} height={30} rx={1.5} fill="#F43F5E" />
          </g>
        )}
        {activeProp === "peach" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 14})`}>
            <path d="M 0 -20 C 16 -20 20 -2 0 16 C -20 -2 -16 -20 0 -20 Z" fill="#FB7185" stroke="#111827" strokeWidth={3} />
            <ellipse cx={7} cy={-15} rx={8} ry={4.5} transform="rotate(-25 7 -15)" fill="#22C55E" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {activeProp === "scroll" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 2}) rotate(-8)`}>
            {/* Clipboard Backing Board */}
            <rect x={-19} y={-24} width={38} height={48} rx={4.5} fill="#D97706" stroke="#111827" strokeWidth={3} />
            {/* White Contract / Document Sheet */}
            <rect x={-15} y={-19} width={30} height={38} rx={2} fill="#FFFFFF" stroke="#111827" strokeWidth={2.2} />
            {/* Metallic Top Clip */}
            <rect x={-9} y={-27} width={18} height={7} rx={2.5} fill="#94A3B8" stroke="#111827" strokeWidth={2.4} />
            {/* Contract Header Bar & Clause Lines */}
            <rect x={-11} y={-14} width={22} height={4.5} rx={1.5} fill="#EF4444" />
            <line x1={-11} y1={-5} x2={11} y2={-5} stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={-11} y1={1} x2={9} y2={1} stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={-11} y1={7} x2={3} y2={7} stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
            {/* Red Official Contract Stamp */}
            <circle cx={7} cy={11} r={5} fill="rgba(239, 68, 68, 0.22)" stroke="#EF4444" strokeWidth={2} />
            <circle cx={7} cy={11} r={1.8} fill="#EF4444" />
          </g>
        )}
        {activeProp === "fan" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 10}) rotate(-15)`}>
            <path d="M 0 12 L -20 -14 Q 0 -28 20 -14 Z" fill="#FEF08A" stroke="#111827" strokeWidth={3} />
            <line x1={0} y1={12} x2={-9} y2={-16} stroke="#B45309" strokeWidth={2} />
            <line x1={0} y1={12} x2={9} y2={-16} stroke="#B45309" strokeWidth={2} />
          </g>
        )}
        {activeProp === "sword" && (() => {
          const swordRot =
            pose === "sword_slash"
              ? rHandAngle
              : pose === "sword_parry"
                ? 16
                : 12;
          return (
            <g transform={`translate(${rHand[0].toFixed(1)} ${rHand[1].toFixed(1)}) rotate(${swordRot.toFixed(1)})`}>
              {/* Clean silver slash motion arcs during explosive forward cleave */}
              {pose === "sword_slash" && slashThrust > 0.45 && (
                <g fill="none" strokeLinecap="round">
                  <path d="M -36 -40 Q -24 -64 -6 -70" stroke="rgba(203, 213, 225, 0.9)" strokeWidth={4.2} />
                  <path d="M -24 -26 Q -16 -46 -5 -52" stroke="rgba(148, 163, 184, 0.65)" strokeWidth={2.6} />
                </g>
              )}
              {/* Hilt centered squarely inside the fist (origin = rHand) + long steel blade */}
              <rect x={-3.5} y={-4} width={7} height={15} rx={2.2} fill="#8B2323" stroke={INK} strokeWidth={2.2} />
              <circle cx={0} cy={12} r={3.8} fill="#EAB308" stroke={INK} strokeWidth={2} />
              <rect x={-12} y={-9} width={24} height={5.5} rx={2.2} fill="#FACC15" stroke={INK} strokeWidth={2.2} />
              <polygon points="-4.5,-9 4.5,-9 5.5,-64 0,-76 -5.5,-64" fill="#E2E8F0" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
              <line x1={0} y1={-11} x2={0} y2={-66} stroke="#94A3B8" strokeWidth={2} strokeLinecap="round" />
            </g>
          );
        })()}
        {activeProp === "magnifier" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 16}) rotate(-16)`}>
            <rect x={-4} y={10} width={8} height={24} rx={3} fill="#78350F" stroke="#111827" strokeWidth={2.8} />
            <circle cx={0} cy={-12} r={22} fill="rgba(56, 189, 248, 0.35)" stroke="#111827" strokeWidth={4} />
            <circle cx={0} cy={-12} r={17} fill="none" stroke="#BAE6FD" strokeWidth={2.5} />
            <line x1={-9} y1={-20} x2={-2} y2={-24} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "pointer" && (
          <g transform={`translate(${rHand[0] + 2} ${rHand[1] - 6}) rotate(-24)`}>
            <line x1={0} y1={8} x2={58} y2={-38} stroke="#B45309" strokeWidth={5} strokeLinecap="round" />
            <circle cx={58} cy={-38} r={5.5} fill="#EF4444" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {activeProp === "gold" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 8})`}>
            {/* Heavy Stack of 999.9 Gold Bullion Bars */}
            <polygon points="-24,6 24,6 18,-8 -18,-8" fill="#F59E0B" stroke="#111827" strokeWidth={3} />
            <polygon points="-18,-8 18,-8 13,-21 -13,-21" fill="#FACC15" stroke="#111827" strokeWidth={3} />
            <line x1={-6} y1={-28} x2={-10} y2={-36} stroke="#FEF08A" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={8} y1={-28} x2={12} y2={-36} stroke="#FEF08A" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "bowl" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 14})`}>
            {/* Steaming Hot Bowl of Food + Chopsticks (tips in the food, leaning on the rim) */}
            <path d="M -20 -8 L 20 -8 Q 16 14 0 14 Q -16 14 -20 -8 Z" fill="#FB7185" stroke="#111827" strokeWidth={3} />
            <ellipse cx={0} cy={-8} rx={20} ry={5} fill="#FEF08A" stroke="#111827" strokeWidth={2.5} />
            <line x1={9} y1={-9} x2={-25} y2={-21} stroke="#78350F" strokeWidth={3} strokeLinecap="round" />
            <line x1={5} y1={-6} x2={-27} y2={-15} stroke="#78350F" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "wine_cup" && !armsInFront && (
          <g transform={`translate(${rHand[0] + 5} ${rHand[1] - 7})`}>
            <path d="M -8 -6 Q -7 7 0 7 Q 7 7 8 -6 Z" fill="#F4EFE4" stroke="#111827" strokeWidth={2.6} />
            <ellipse cx={0} cy={-6} rx={8} ry={2.6} fill="#E9F1F2" stroke="#111827" strokeWidth={2} />
            <path d="M -6 0 Q 0 2.5 6 0" fill="none" stroke="#365E99" strokeWidth={1.6} />
          </g>
        )}
        {activeProp === "wheel" && (
          <g transform={`translate(${rHand[0] + 6} ${rHand[1] - 2}) rotate(${Math.sin(f * 0.22) * 18})`}>
            <circle cx={0} cy={0} r={20} fill="none" stroke="#1E293B" strokeWidth={5.5} />
            <circle cx={0} cy={0} r={5.5} fill="#38BDF8" stroke="#111827" strokeWidth={2.5} />
            <line x1={-18} y1={0} x2={18} y2={0} stroke="#1E293B" strokeWidth={4} />
            <line x1={0} y1={0} x2={0} y2={18} stroke="#1E293B" strokeWidth={4} />
          </g>
        )}
        {activeProp === "soccer_ball" && (
          <g
            transform={`translate(${
              pose === "kick_ball"
                ? rFootX + 26 + Math.max(0, Math.sin(f * 0.28)) * 42
                : rFootX + 18 + Math.sin(f * 0.34) * 10
            } ${
              pose === "kick_ball"
                ? rFootY - 6 - Math.max(0, Math.sin(f * 0.28)) * 28
                : -12 - Math.abs(Math.cos(f * 0.34)) * 18
            }) rotate(${(f * 14) % 360})`}
          >
            <circle cx={0} cy={0} r={16} fill="#FFFFFF" stroke="#111827" strokeWidth={3.2} />
            <polygon points="0,-7 6,-2 4,5 -4,5 -6,-2" fill="#111827" />
            <line x1={0} y1={-7} x2={0} y2={-16} stroke="#111827" strokeWidth={2.2} />
            <line x1={6} y1={-2} x2={15} y2={-5} stroke="#111827" strokeWidth={2.2} />
            <line x1={4} y1={5} x2={10} y2={13} stroke="#111827" strokeWidth={2.2} />
            <line x1={-4} y1={5} x2={-10} y2={13} stroke="#111827" strokeWidth={2.2} />
            <line x1={-6} y1={-2} x2={-15} y2={-5} stroke="#111827" strokeWidth={2.2} />
          </g>
        )}
        {activeProp === "frying_pan" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 2}) rotate(${Math.sin(f * 0.36) * 14 - 8})`}>
            {/* Skillet Handle & Pan Body + Sizzling Food Toss */}
            <line x1={-8} y1={2} x2={10} y2={2} stroke="#111827" strokeWidth={5} strokeLinecap="round" />
            <path d="M 8 -4 L 46 -4 L 40 8 L 12 8 Z" fill="#334155" stroke="#111827" strokeWidth={3} />
            <circle
              cx={26}
              cy={-12 - Math.abs(Math.sin(f * 0.36)) * 18}
              r={6}
              fill="#FACC15"
              stroke="#111827"
              strokeWidth={2.2}
            />
            <path
              d={`M 18 -8 Q 22 ${-18 - Math.abs(Math.sin(f * 0.36)) * 12} 26 -8`}
              fill="none"
              stroke="#FB923C"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </g>
        )}
        {activeProp === "dumbbell" && (
          <g transform={`translate(${rHand[0]} ${rHand[1]})`}>
            <line x1={-20} y1={0} x2={20} y2={0} stroke="#475569" strokeWidth={5} strokeLinecap="round" />
            <rect x={-26} y={-12} width={8} height={24} rx={2.5} fill="#0F172A" stroke="#111827" strokeWidth={2.5} />
            <rect x={18} y={-12} width={8} height={24} rx={2.5} fill="#0F172A" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {activeProp === "microphone" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 6}) rotate(-16)`}>
            <rect x={-4} y={-2} width={8} height={22} rx={3} fill="#334155" stroke="#111827" strokeWidth={2.6} />
            <circle cx={0} cy={-8} r={9} fill="#94A3B8" stroke="#111827" strokeWidth={2.8} />
            <line x1={-6} y1={-8} x2={6} y2={-8} stroke="#111827" strokeWidth={2} />
          </g>
        )}
        {activeProp === "trophy" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 10})`}>
            <path d="M -14 -18 L 14 -18 Q 12 4 0 6 Q -12 4 -14 -18 Z" fill="#FACC15" stroke="#111827" strokeWidth={2.8} />
            <path d="M -14 -14 C -22 -14, -22 -2, -11 -2 M 14 -14 C 22 -14, 22 -2, 11 -2" fill="none" stroke="#F59E0B" strokeWidth={3} />
            <rect x={-4} y={6} width={8} height={8} fill="#F59E0B" stroke="#111827" strokeWidth={2.2} />
            <rect x={-11} y={14} width={22} height={6} rx={2} fill="#78350F" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {hasCustomPropSvg && (() => {
          const cleanCustomProp = sanitizeInlineSvg(customPropSvg, 6000);
          return cleanCustomProp ? (
            <g
              transform={`translate(${rHand[0] + 3} ${rHand[1] - 1}) rotate(-6) scale(1.04)`}
              dangerouslySetInnerHTML={{__html: cleanCustomProp}}
            />
          ) : null;
        })()}
          </>
        )}
        {longBackHair && (
          <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>
            {/* a hat stays on top of the hair */}
            {(hat === "non_la" || isExtraHat(hat)) && (
              <defs>
                <clipPath id={`back-hair-clip-${seed}-${Math.round(x)}-${Math.round(y)}`}>
                  <rect x={headX - 130} y={headY - 13} width={260} height={320} />
                </clipPath>
              </defs>
            )}
            <g clipPath={hat === "non_la" || isExtraHat(hat) ? `url(#back-hair-clip-${seed}-${Math.round(x)}-${Math.round(y)})` : undefined}>{backHair}</g>
          </g>
        )}
        {customRig?.customPropNode}

        {/* Front Cartoon Hand with Fingers */}
        {armsInFront ? null : look && (pose === "bow_respect" || pose === "kneel_pray") ? (
          // Sculpted reverent clasped palms — ONLY hold 3 burning incense sticks for altar/grave/cemetery/spirit worship (living people/parents = empty clasped hands!)
          <g>
            {(holdIncense || activeProp === "incense") && [-1, 0, 1].map((k) => {
              const bx = rHand[0] + 1 + k * 1.5;
              const by = rHand[1] - 4;
              // slender vertical-forward incense clear of the forehead/eyes (proportioned ~48u long)
              const tx = rHand[0] + 16 + k * 4.2;
              const ty = rHand[1] - 49 + Math.abs(k) * 1.8;
              const mx = bx + (tx - bx) * 0.32;
              const my = by + (ty - by) * 0.32;
              const ax = bx + (tx - bx) * 0.91;
              const ay = by + (ty - by) * 0.91;
              const sway = Math.sin(f * 0.055 + k * 1.7) * 3.2;
              return (
                <g key={k}>
                  <path d={`M ${bx} ${by} L ${mx} ${my}`} stroke="#C22923" strokeWidth={2.1} strokeLinecap="round" />
                  <path d={`M ${mx} ${my} L ${ax} ${ay}`} stroke="#8A5E39" strokeWidth={2.3} strokeLinecap="round" />
                  <path d={`M ${ax} ${ay} L ${tx} ${ty}`} stroke="#B5B0A6" strokeWidth={2.0} strokeLinecap="round" />
                  <circle cx={ax} cy={ay} r={3.4} fill="#FF7A24" opacity={0.35} stroke="none" />
                  <circle cx={ax} cy={ay} r={1.8} fill="#FF5A1A" stroke="none" />
                  <circle cx={ax} cy={ay} r={0.9} fill="#FFE38A" stroke="none" />
                  <path d={`M ${tx} ${ty - 2} q ${4.5 + sway} -9 0 -18 q ${-4.5 - sway} -9 2 -20`} fill="none" stroke="rgba(226,232,240,0.48)" strokeWidth={1.6} strokeLinecap="round" />
                </g>
              );
            })}
            {/* Reverent clasped palms (hai bàn tay chắp vái) */}
            <g transform={`translate(${rHand[0].toFixed(1)} ${rHand[1].toFixed(1)}) rotate(12)`}>
              <path
                d="M -7.5 6 C -10 -1, -7 -12, 1 -15 C 8 -12, 10 -1, 7.5 6 C 4 9.5, -4 9.5, -7.5 6 Z"
                fill={color}
                stroke={INK}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path d="M 0.5 -12.5 L 0 7" stroke={SKIN_SHADE} strokeWidth={1.8} strokeLinecap="round" />
              <ellipse cx={-3.8} cy={0.5} rx={3.4} ry={5} transform="rotate(-14 -3.8 0.5)" fill={color} stroke={INK} strokeWidth={2.1} />
            </g>
          </g>
        ) : look ? (
          renderStoryHand(rElbow, rHand, false)
        ) : (
          <CartoonHand x={rHand[0]} y={rHand[1]} angle={rHandAngle} gesture={rGesture} />
        )}

        {/* Visible Yellow Pencil / Pen held in Front Hand when writing on the clipboard */}
        {activeProp === "notebook" && (
          <g transform={`translate(${rHand[0]} ${rHand[1]}) rotate(16)`}>
            {/* Pink Eraser end */}
            <rect x={-12} y={-3.5} width={6} height={7} rx={1.5} fill="#FB7185" stroke="#111827" strokeWidth={2} />
            {/* Yellow Pencil Barrel extending forward (+X) from hand toward the clipboard */}
            <rect x={-6} y={-3.5} width={24} height={7} rx={1} fill="#FACC15" stroke="#111827" strokeWidth={2.2} />
            {/* Sharpened Wood & Graphite Tip touching the paper */}
            <polygon points="18,-3.5 27,0 18,3.5" fill="#FDE68A" stroke="#111827" strokeWidth={2} />
            <circle cx={25.5} cy={0} r={2} fill="#111827" />
          </g>
        )}
        {/* Crisp dynamic manga/storybook combat swoosh arcs on high-impact strikes (punch, slap, sword_slash, martial_kick!) */}
        {look && (pose === "punch" || pose === "slap" || pose === "sword_slash" || isMartialKick) && (
          <g fill="none" stroke={pose === "sword_slash" ? "#BAE6FD" : "#E2D5C1"} strokeLinecap="round" opacity={0.62}>
            {isMartialKick && mkThrust > 0.45 && (
              <>
                <path d={`M ${rFootX - 24} ${rFootY + 34} Q ${rFootX + 4} ${rFootY + 12} ${rFootX + 16} ${rFootY - 6}`} strokeWidth={4} />
                <path d={`M ${rFootX - 30} ${rFootY + 24} Q ${rFootX - 4} ${rFootY + 6} ${rFootX + 8} ${rFootY - 10}`} strokeWidth={2.2} />
              </>
            )}
            {(pose === "punch" || pose === "slap") && rHand[0] > shX + 58 && (
              <>
                <path d={`M ${rHand[0] - 34} ${rHand[1] - 6} L ${rHand[0] - 8} ${rHand[1] - 4}`} strokeWidth={3.2} />
                <path d={`M ${rHand[0] - 30} ${rHand[1] + 6} L ${rHand[0] - 10} ${rHand[1] + 5}`} strokeWidth={2.2} />
              </>
            )}
          </g>
        )}
        {/* Back-view seat backrest drawn cleanly OVER lower torso: padded automotive car seat inside vehicle_cab, wooden chair elsewhere! */}
        {carSeat && view === "back" && (pose === "sit" || pose === "sit_eat" || pose === "sit_type" || pose === "drive") ? (
          <g>
            {/* Contoured dark automotive bucket seat backrest (hides lower/mid torso naturally, leaves shoulders & driver steering arms clearly visible!) */}
            <path
              d={`M -48 ${hipY + 60} L -45 ${shY + 12} Q -43 ${shY - 6} -24 ${shY - 6} L 24 ${shY - 6} Q 43 ${shY - 6} 45 ${shY + 12} L 48 ${hipY + 60} Z`}
              fill="#272A32"
              stroke={INK}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
            {/* Side bolster shading & center stitched upholstery panel */}
            <path
              d={`M -30 ${hipY + 56} L -28 ${shY + 8} Q 0 ${shY + 3} 28 ${shY + 8} L 30 ${hipY + 56} Z`}
              fill="#333742"
              stroke="#1C1E24"
              strokeWidth={2}
            />
            <line x1={-25} y1={shY + 36} x2={25} y2={shY + 36} stroke="#444956" strokeWidth={1.8} />
            <line x1={-26} y1={hipY - 8} x2={26} y2={hipY - 8} stroke="#444956" strokeWidth={1.8} />
            {/* Metallic twin headrest posts + compact low-profile headrest rim behind neck (never obscures hair/braid!) */}
            <rect x={-14} y={shY - 19} width={4.5} height={14} rx={1.5} fill="#8E94A0" stroke={INK} strokeWidth={1.6} />
            <rect x={9.5} y={shY - 19} width={4.5} height={14} rx={1.5} fill="#8E94A0" stroke={INK} strokeWidth={1.6} />
            <rect x={-23} y={shY - 31} width={46} height={15} rx={7} fill="#2B2E38" stroke={INK} strokeWidth={2.6} />
            <line x1={-15} y1={shY - 24} x2={15} y2={shY - 24} stroke="#454A58" strokeWidth={1.6} />
          </g>
        ) : !raised && !carSeat && view === "back" && (pose === "sit" || pose === "sit_eat" || pose === "sit_type") ? (
          <g>
            {/* Chair rear posts, contoured wooden slats & solid seat back hiding lower torso naturally */}
            <rect x={-35} y={hipY - 62} width={8} height={74} rx={3} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.6} />
            <rect x={27} y={hipY - 62} width={8} height={74} rx={3} fill={look ? "#5A3720" : "#B45309"} stroke={INK} strokeWidth={2.6} />
            <rect x={-37} y={hipY - 62} width={74} height={13} rx={3.5} fill={look ? "#7A4A2A" : "#D97706"} stroke={INK} strokeWidth={2.6} />
            <rect x={-29} y={hipY - 40} width={58} height={12} rx={3} fill={look ? "#6E4124" : "#C96A08"} stroke={INK} strokeWidth={2.4} />
            <rect x={-29} y={hipY - 21} width={58} height={12} rx={3} fill={look ? "#6E4124" : "#C96A08"} stroke={INK} strokeWidth={2.4} />
            <rect x={-40} y={hipY + 1} width={80} height={11} rx={4} fill={look ? "#7A4A2A" : "#F59E0B"} stroke={INK} strokeWidth={2.8} />
          </g>
        ) : null}

        {/* Animated twin anger steam puffs when angry (!eerie — Image 1 Row 2 Col 4 & 9!) */}
        {look && mood === "angry" && !eerie && view !== "back" && (
          <g fill="#FFFDF8" stroke={INK} strokeWidth={1.8} strokeLinejoin="round">
            {[-1, 1].map((sd, si) => {
              const cyc = (f * 0.035 + si * 0.45) % 1;
              const px = headX + sd * (42 + cyc * 14);
              const py = headY - 30 - cyc * 16;
              return (
                <path
                  key={sd}
                  d={`M ${px} ${py} c ${sd * 6} -6, ${sd * 14} -2, ${sd * 11} 5 c ${sd * 5} 4, ${sd * -2} 10, ${sd * -8} 6 c ${sd * -5} 3, ${sd * -10} -4, ${sd * -3} -11 Z`}
                  opacity={Math.sin(cyc * Math.PI) * 0.9}
                />
              );
            })}
          </g>
        )}
        {/* Animated subtle comic sigh cloud puff on slump (Image 5 Sighy!) & panic tremor lines / floating hearts on love! */}
        {look && pose === "slump" && view !== "back" && (() => {
          const cyc = (f * 0.025 + seed * 0.3) % 1;
          const sx = headX + 34 + cyc * 24;
          const sy = headY + 18 + cyc * 6;
          return (
            <path
              d={`M ${sx} ${sy} q 9 -5 14 2 q 6 5 -2 10 q -7 4 -12 -3`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={Math.sin(cyc * Math.PI) * 0.85}
            />
          );
        })()}
        {look && pose === "panic" && (
          <g stroke="#64748B" strokeWidth={2.2} strokeLinecap="round" fill="none">
            <path d={`M ${headX - 46} ${headY - 26} L ${headX - 54} ${headY - 34} M ${headX + 46} ${headY - 26} L ${headX + 54} ${headY - 34}`} />
            <path d={`M ${headX - 50} ${headY - 12} Q ${headX - 54} ${headY - 4} ${headX - 50} ${headY - 2} Q ${headX - 46} ${headY - 4} ${headX - 50} ${headY - 12} Z`} fill="#BAE6FD" stroke={INK} strokeWidth={1.6} />
            <path d={`M ${headX + 50} ${headY - 14} Q ${headX + 54} ${headY - 6} ${headX + 50} ${headY - 4} Q ${headX + 46} ${headY - 6} ${headX + 50} ${headY - 14} Z`} fill="#BAE6FD" stroke={INK} strokeWidth={1.6} />
          </g>
        )}
        {look && mood === "love" && view !== "back" && (
          <g>
            {[0, 1].map((hi) => {
              const cyc = (f * 0.02 + hi * 0.5) % 1;
              const hx = headX + (hi === 0 ? -42 : 44) + Math.sin(cyc * 5) * 4;
              const hy = headY - 22 - cyc * 22;
              return (
                <path
                  key={hi}
                  d={`M ${hx} ${hy + 5} C ${hx - 6} ${hy + 1}, ${hx - 6} ${hy - 5}, ${hx - 2.5} ${hy - 4.5} C ${hx - 0.8} ${hy - 4}, ${hx} ${hy - 2}, ${hx} ${hy - 1.5} C ${hx} ${hy - 2}, ${hx + 0.8} ${hy - 4}, ${hx + 2.5} ${hy - 4.5} C ${hx + 6} ${hy - 5}, ${hx + 6} ${hy + 1}, ${hx} ${hy + 5} Z`}
                  fill="#F43F5E"
                  stroke={INK}
                  strokeWidth={1.4}
                  opacity={Math.sin(cyc * Math.PI) * 0.9}
                />
              );
            })}
          </g>
        )}
      </g>
      {(prop === "bulb" || (moodFx && !look && pose === "think")) && !rawBubble && (
        <g transform={`translate(${-dir * 68} ${headY - (hat !== "none" ? 96 : 80) + Math.sin(f * 0.14) * 3})`}>
          {/* Trailing thought bubbles o O */}
          <circle cx={dir * 34} cy={30} r={4.5} fill="#FFFFFF" stroke="#111827" strokeWidth={2.8} />
          <circle cx={dir * 22} cy={18} r={7} fill="#FFFFFF" stroke="#111827" strokeWidth={3} />
          {/* Golden outer glow */}
          <circle cx={0} cy={-8} r={38} fill="rgba(250, 204, 21, 0.28)" />
          {/* Fluffy Cloud Shape */}
          <path
            d="M -26 6
               C -38 6, -42 -12, -28 -18
               C -28 -32, -8 -36, 0 -26
               C 10 -36, 28 -30, 28 -16
               C 42 -12, 38 8, 24 8
               C 18 18, -16 18, -26 6 Z"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth={3.5}
          />
          {/* Lightning Bolt + Sparkles inside Thought Cloud */}
          <polygon
            points="4,-22 -10,-4 0,-4 -5,12 12,-6 2,-6"
            fill="#FACC15"
            stroke="#111827"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <circle cx={-16} cy={-12} r={2.5} fill="#FACC15" />
          <circle cx={18} cy={-10} r={2.5} fill="#FACC15" />
        </g>
      )}

      {/* Overwhelmed Sweat Drops & Question Mark when shocked/confused (outer side so it never collides with speech bubbles) */}
      {(prop === "question" || (moodFx && !look && (mood === "confused" || mood === "shock"))) && !rawBubble && (
        <g transform={`translate(${-dir * 52} ${headY - 46 + Math.sin(f * 0.2) * 3})`}>
          <path d="M -18 8 C -22 16, -14 20, -14 12 Z" fill="#38BDF8" stroke="#111827" strokeWidth={2} />
          <text
            x={4}
            y={4}
            textAnchor="middle"
            fontSize={30}
            fontWeight={900}
            fill="#FF375F"
            stroke="#111827"
            strokeWidth={4.5}
            paintOrder="stroke"
            fontFamily="sans-serif"
          >
            ?!
          </text>
        </g>
      )}

      {/* Lively Character Speech Bubble (floats, tilts & pops in with character while center stage text stays still) */}
      {bubbleLines.length > 0 && bubbleOpacity > 0.02 ? (
        <g
          transform={`translate(${bubbleX.toFixed(2)} ${bubbleY.toFixed(2)}) rotate(${bubbleTiltDeg.toFixed(2)}) scale(${bubbleScale.toFixed(3)})`}
          opacity={bubbleOpacity}
          textRendering="geometricPrecision"
        >
          <rect
            x={-bubbleW / 2}
            y={bubbleTop}
            width={bubbleW}
            height={bubbleH}
            rx={18}
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth={3.8}
          />
          <polygon
            points={`${-dir * 32},14 ${-dir * 48},28 ${-dir * 16},14`}
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth={3}
          />
          {bubbleLines.length === 1 ? (
            <text
              x={0}
              y={-1}
              textAnchor="middle"
              fontSize={bubbleFontSize}
              fontWeight={800}
              fill="#111827"
              textRendering="geometricPrecision"
              fontFamily="Be Vietnam Pro, Inter, sans-serif"
            >
              {bubbleLines[0]}
            </text>
          ) : (
            <>
              {bubbleLines.map((ln, idx) => (
                <text
                  key={idx}
                  x={0}
                  y={bubbleTop + 26 + idx * 22}
                  textAnchor="middle"
                  fontSize={bubbleFontSize}
                  fontWeight={800}
                  fill="#111827"
                  textRendering="geometricPrecision"
                  fontFamily="Be Vietnam Pro, Inter, sans-serif"
                >
                  {ln}
                </text>
              ))}
            </>
          )}
        </g>
      ) : null}

      {/* Name badge below feet */}
      {label ? (
        <text
          x={0}
          y={32}
          textAnchor="middle"
          fontSize={19}
          fontWeight={900}
          fill={accent}
          stroke="#111827"
          strokeWidth={4.5}
          paintOrder="stroke"
          fontFamily="Be Vietnam Pro, Inter, sans-serif"
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};
