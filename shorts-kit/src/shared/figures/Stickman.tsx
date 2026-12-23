import React from "react";
import {useCurrentFrame} from "remotion";
import {autoHair, hairBack, hairColours, hairFront, isExtraHair, type ExtraHair} from "./hairStyles";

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
  /** Lying in bed under a blanket, head on the pillow. */
  | "lie_bed"
  | "lie_ground"
  | "hanging" // suspended from a rope overhead (supernatural horror scene)
  | "sit_bed" // sat up in the bed (jolted awake, crying, talking from the bed)
  /** Standing, hands joined, bowing to a shrine or altar, seen from behind. */
  | "bow_back"
  /** On the road with a school satchel (the stage moves them one way across the picture). */
  | "travel"
  /** On a phone call: the phone is pressed to the ear, the other arm hangs. */
  | "phone_call"
  | "laugh_belly";

export type StickMood =
  | "happy"
  | "shock"
  | "serious"
  | "sad"
  | "cool"
  | "idea"
  | "celebrate"
  | "confused"
  | "scheming";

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
  /** A swaddled baby held in both arms: awake, asleep, or only the closed cloth bundle */
  | "baby"
  | "baby_sleep"
  | "bundle"
  /** Big combination wrench (cờ lê) */
  | "wrench"
  /** A tied bundle of incense sticks */
  | "incense"
  /** Old bronze hand bell of a ritual master; swings while held */
  | "bell";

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
  /** Small conical hat tipped back on the crown, with a chin strap (Thầy Lá) */
  | "non_la_back"
  /** Men's traditional wrapped turban (khăn đóng), old times */
  | "khan_dong";

/** Hair drawn under the hat. */
export type StickHair = "none" | "side_swoop" | ExtraHair;
/** Life stage: size, proportions, hair colour and posture. */
export type StickAge = "child" | "teen" | "adult" | "elder";
export type StickGender = "m" | "f";

const nameHas = (n: string, words: string[]) => words.some((w) => new RegExp(`(^|\\s)${w}(\\s|$)`, "i").test(n));
/** Best guess of life stage / gender from a Vietnamese role name. */
export const guessAgeGender = (name: string): {age?: StickAge; gender?: StickGender} => {
  const n = name.normalize("NFC").trim();
  const elder = nameHas(n, ["ông", "bà", "cụ", "lão", "ngoại", "nội"]);
  const child = nameHas(n, ["bé", "cháu", "con", "nhóc", "cu"]);
  const teen = nameHas(n, ["em", "cậu"]) && !elder;
  const f = nameHas(n, ["chị", "cô", "bà", "dì", "mợ", "thím", "mẹ", "má", "vợ", "nàng", "nữ", "bác sĩ nữ"]) && !nameHas(n, ["ông"]);
  const m = nameHas(n, ["anh", "chú", "ông", "bác", "cậu", "ba", "bố", "chồng", "chàng", "nam"]);
  return {age: elder ? "elder" : child ? "child" : teen ? "teen" : undefined, gender: f ? "f" : m ? "m" : undefined};
};
const AGE_SCALE: Record<StickAge, number> = {child: 0.7, teen: 0.87, adult: 1, elder: 0.96};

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
  | "ao_yem";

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
  /** elbows/knees are joints the limb passes through (converted to bezier controls) */
  joints?: boolean;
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
  outfit === "suit"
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
  ? "#5E9C96"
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
  : color;
const PANTS = "#475569";
/** Outfits drawn with long flaps below the waist (robes). */
const ROBES = new Set<StickOutfit>(["ao_dai", "ao_the", "ao_tang", "ao_thay_cung", "ao_nau_song"]);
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
const hashKey = (k: string) => {
  let h = 7;
  for (const ch of k) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h;
};
const LIMB_OUTLINE = "#0B0F17";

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
  customPropSvg?: string;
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
  storyLook = false,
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
  customPropSvg,
}) => {
  const now = useCurrentFrame();
  const f = frameProp ?? now;
  // eerie: loud cartoon moods (cool/celebrate/idea/scheming) read wrong in a ghost story → serious; allow explicit "happy" for peaceful epilogues
  if (eerie && (mood === "cool" || mood === "celebrate" || mood === "idea" || mood === "scheming")) mood = "serious";
  if (eerie && color === "#FFFFFF") color = "#E7E5E4";
  // bowing reads clearly only in profile with the palms pressed together
  if (pose === "bow_back") pose = "bow_respect";
  const satchel = pose === "travel";
  if (satchel) pose = "walk";
  // story mode: characters do things; they do not stand there lecturing with a pointing hand
  if (eerie && (pose === "explain" || pose === "point")) pose = "stand";
  const look = eerie || storyLook;
  // sitting on the floor (mat / chiếu): a jointed skeleton, legs folded cross-legged in front, back upright
  const floorEat = pose === "sit_floor_eat";
  const floorSit = floorEat || pose === "sit_floor";
  let floorBowl: [number, number] | null = null;
  let floorChop: [number, number, number] | null = null;
  if (floorSit) {
    const hipY = -18;
    const floorBreath = Math.sin(f * 0.045 + seed) * 1.15 + Math.sin(f * 0.022 + seed * 1.8) * 0.45;
    const shY = hipY - 72 + floorBreath;
    const leanFloor = floorEat
      ? 5 + Math.sin(f * 0.04 + seed) * 0.8
      : (talking ? 6.8 : 3.6) + Math.sin(f * 0.036 + seed) * 1.6 + Math.sin(f * 0.017 + seed * 2.1) * 0.7;
    const sh: [number, number] = [leanFloor, shY];
    const p1 = f * 0.042 + seed * 1.3;
    const p2 = f * 0.021 + seed * 2.7;
    const armWave = Math.sin(p1) * 0.65 + Math.sin(p2) * 0.35;
    const wristWave = Math.sin(p1 - 0.55) * 0.65 + Math.sin(p2 - 0.45) * 0.35;
    const liftWave = Math.cos(p1 - 0.25) * 0.6 + Math.sin(p2 + 0.4) * 0.4;
    const nodPulse = Math.pow(Math.max(0, Math.sin(f * 0.021 + seed * 1.4)), 6);
    const floorHeadTilt = floorEat
      ? 8 - bitePulse(f + seed * 23) * 6
      : talking
        ? Math.sin(f * 0.072 + seed) * 2.3 + Math.sin(f * 0.031 + seed * 1.5) * 1.2
        : mood === "sad" || mood === "confused"
          ? 5.5 + Math.sin(f * 0.03 + seed) * 1.2
          : nodPulse * 3.4 + Math.sin(f * 0.03 + seed * 2) * 1.0;
    const eat = floorEat ? bitePulse(f + seed * 23) : 0; // 0 = chopsticks at the bowl, 1 = a bite
    const bowl: [number, number] = [sh[0] + 34, sh[1] + 52];
    const mouth: [number, number] = [sh[0] + 40, sh[1] - 2]; // hand below the chin; the chopstick tips reach the mouth
    const dip = floorEat ? biteDip(f + seed * 23) * 6 : 0;
    const rest: [number, number] = [bowl[0] + 14, bowl[1] - 22 + dip];
    const rElbowP: [number, number] = floorEat
      ? [sh[0] + 20, sh[1] + 34 - eat * 18]
      : talking
        ? [sh[0] + 18 + armWave * 4.5, sh[1] + 30 - liftWave * 3.0]
        : [sh[0] + 15 + armWave * 2.0, sh[1] + 35 + liftWave * 1.2];
    const rHandP: [number, number] = floorEat
      ? [rest[0] + (mouth[0] - rest[0]) * eat, rest[1] + (mouth[1] - rest[1]) * eat]
      : talking
        ? [sh[0] + 44 + wristWave * 6.5, sh[1] + 26 - liftWave * 5.0]
        : [sh[0] + 28 + wristWave * 2.5, -23 - liftWave * 1.5];
    const lElbowP: [number, number] = floorEat
      ? [sh[0] - 4, sh[1] + 36]
      : [sh[0] - 7 + armWave * 1.8, sh[1] + 35 + liftWave * 1.1];
    const lHandP: [number, number] = floorEat
      ? bowl
      : [sh[0] + 21 + wristWave * 2.2, -21 + liftWave * 1.2];
    const neckLag = Math.sin(f * 0.036 + seed - 0.45) * (talking ? 1.4 : 0.8);
    customRig = {
      ...customRig,
      joints: true,
      leanX: sh[0],
      hipY,
      shY,
      head: [sh[0] + 2 + neckLag, shY - 44],
      headTiltDeg: floorHeadTilt,
      lElbow: lElbowP,
      lHand: lHandP,
      rElbow: rElbowP,
      rHand: rHandP,
      // cross-legged: knees out in front near the floor, feet tucked back under the other leg; seen from behind the
      // folded legs spread to both sides of the hips
      lKnee: view === "back" ? [-34, -8] : [36, -12],
      lFoot: view === "back" ? [-6, -4] : [8, -6],
      rKnee: view === "back" ? [34, -8] : [40, -16],
      rFoot: view === "back" ? [6, -4] : [14, -8],
    };
    if (floorEat) {
      floorBowl = bowl;
      floorChop = [rHandP[0], rHandP[1], 120 + eat * 80]; // into the bowl → up to the mouth
    }
    pose = "stand";
  }
  // front / back views: a symmetric standing skeleton (arms hanging at both sides, feet apart)
  if (look && view === "back" && pose === "sit") view = "side";
  const frontal = view === "front" || view === "back";
  if (view === "back" && !customRig?.joints && (pose === "sit" || pose === "sit_eat" || pose === "sit_type")) {
    customRig = {...customRig, lKnee: [-11, -30], lFoot: [-13, 0], rKnee: [11, -30], rFoot: [13, 0]};
  }
  // seated / kneeling poses keep their own legs (a front / back view only turns the face): never the standing rig
  if (frontal && !customRig?.joints && !/^(sit|sit_eat|sit_type|drive|kneel_pray|kneel_back|lie_bed|lie_ground|hanging|sit_bed|slap|punch|recoil_hit)$/.test(pose)) {
    const sway = Math.sin(f * 0.06 + (colorKey ? hashKey(colorKey) : 0)) * 1.5;
    customRig = {
      ...customRig,
      joints: true,
      leanX: 0,
      hipY: -70,
      shY: -144,
      head: [0, -188],
      headTiltDeg: 0,
      lElbow: [-33, -112],
      lHand: [-37 - sway, -76],
      rElbow: [33, -112],
      rHand: [37 + sway, -76],
      lKnee: [-12, -34],
      lFoot: [-14, 0],
      rKnee: [12, -34],
      rFoot: [14, 0],
    };
  }
  // no age/gender from the script → read it from the Vietnamese name ("Chị Lan", "Cụ Ông", "Bé Na")
  const guessed = look && colorKey ? guessAgeGender(colorKey) : {};
  const age: StickAge = ageProp ?? guessed.age ?? "adult";
  const gender: StickGender | undefined = genderProp ?? guessed.gender;
  // elders always wear old-style clothes (áo bà ba / áo nâu), never modern outfits
  if (look && age === "elder" && !/^ao_|royal_robe/.test(outfit)) outfit = gender === "f" ? "ao_ba_ba" : "ao_nau_song";
  if (look) {
    // the old "three tuft" hat is now real hair: ba chỏm for old-times boys, a peach tuft otherwise
    if (hat === "three_tuft") {
      hat = "none";
      if (hair === "none") hair = /^ao_/.test(outfit) ? "ba_chom" : "trai_dao";
    }
    // elders never wear modern headwear (cap, top hat, headband, chef hat): bare head (the approved bald / bun look)
    if (age === "elder" && (hat === "cap" || hat === "tophat" || hat === "headband" || hat === "chef_hat")) hat = "none";
  }
  // hair: explicit style, else (story body) one picked from the person's name for variety — same name, same hair
  let hairStyle: StickHair = hair !== "none" ? hair : look && hat === "none" ? autoHair(colorKey, hashKey, age, gender, outfit) : "none"; // a hat covers the hair: keep the default under it
  // young women's old default (long hair + small bun) is replaced by the long side-swept style
  if (look && hairStyle === "none" && gender === "f" && (age === "adult" || age === "teen")) hairStyle = "long";
  const extraHair = isExtraHair(hairStyle) ? hairStyle : undefined;
  const hairCtx = (side: boolean) => ({...hairColours(age === "elder", gender === "f"), side, hatOn: hat !== "none"});
  const colorSeed = colorKey ? hashKey(colorKey) : seed;
  // ghost stories: a spirit character ("Hồn ma", "Ma nữ"…) is a pale, see-through figure hovering;
  // "Bà áo đỏ" keeps her iconic crimson blood-red áo bà ba!
  const isRedGhost = Boolean(colorKey && /áo đỏ|ao do/i.test(colorKey));
  const ghost = eerie && (isGhostName(colorKey) || isRedGhost);
  if (ghost) {
    if (isRedGhost) outfit = "ao_ba_ba";
    else if (!ROBES.has(outfit)) outfit = "ao_nau_song";
    color = "#E6EEF6";
  }
  // living people in a ghost story wear faded, earthy colours (no bright clothes); ghosts are pale (or blood-red for Bà áo đỏ)
  const tone = (c: string) => (isRedGhost ? "#A61C1C" : ghost ? mixHex(c, "#E8EEF5", 0.82) : eerie ? mixHex(c, "#6B6A66", 0.3) : c);
  // everyday shirts get a per-character colour; costume outfits use their own palettes indexed by the same seed
  const SLEEVE = tone(
    colorKey && (outfit === "office_shirt" || outfit === "hoodie" || outfit === "none")
      ? SHIRT_PALETTE[colorSlot !== undefined ? (colorSlot * 3) % SHIRT_PALETTE.length : colorSeed % SHIRT_PALETTE.length]
      : outfitFill(outfit, colorSeed, color),
  );
  const PANTS_C = tone(
    colorKey && outfit === "ao_dai" ? "#F1F5F9"
    : outfit === "ao_tang" ? "#D9D2C3"
    : outfit === "ao_nau_song" ? "#5E4630"
    : outfit === "ao_thay_cung" ? "#1F2933"
    : outfit === "ao_yem" ? "#3A2E2A"
    : colorKey ? PANTS_PALETTE[colorSlot !== undefined ? (colorSlot * 5 + 2) % PANTS_PALETTE.length : Math.floor(colorSeed / 97) % PANTS_PALETTE.length] : PANTS,
  );
  // per-character silhouette: women trousers / knee skirt / long skirt, little boys shorts
  const bottom: "trousers" | "shorts" | "skirt" | "long_skirt" =
    outfit === "ao_yem"
      ? "long_skirt"
      : !colorKey || ROBES.has(outfit) || outfit === "suit" || outfit === "doctor_coat"
      ? "trousers"
      : gender === "f"
        ? age === "elder"
          ? "trousers" // grandmothers: always long trousers
          : (["trousers", "skirt", "long_skirt"] as const)[Math.floor(colorSeed / 31) % 3]
        : age === "child"
          ? "shorts"
          : "trousers";
  const SKIN = color; // bare legs below shorts/skirts use the body colour
  const shirtPattern: "plain" | "stripes" | "dots" =
    colorKey && (outfit === "office_shirt" || outfit === "hoodie" || outfit === "none")
      ? (["plain", "stripes", "dots"] as const)[Math.floor(colorSeed / 13) % 3]
      : "plain";
  const SLEEVE_BACK = SLEEVE; // same colour; the dark outline separates it from the torso

  const isJump = pose === "jump" || pose === "cheer";
  const isDance = pose === "dance";
  const isKneel = pose === "kneel_pray" || pose === "kneel_back";
  /** both hands hold a tool: the story-mode "keep hands apart" corrections must not move them */
  const holdsTool = pose === "sweep" || pose === "wash" || pose === "hoe" || pose === "carry_pole" || pose === "bow_respect";
  const isBow = pose === "bow_respect" || isKneel;
  const isChairSit = pose === "sit" || pose === "sit_eat" || pose === "sit_type";
  const isSeated = isKneel || isChairSit || pose === "drive";
  const isClimb = pose === "climb";
  const isLocomotion = pose === "walk" || pose === "run" || pose === "dribble_ball";
  const isKick = pose === "kick_ball";
  const t = f * (pose === "run" || pose === "dribble_ball" ? 0.32 : isClimb ? 0.22 : pose === "walk" ? 0.22 : isDance ? 0.24 : 0.1);
  const kickSwing = isKick ? Math.sin(f * 0.24) : 0;

  // Smooth, grounded breathing & gentle speech cadence (low frequency, zero high-Hz jitter/vibration)
  const talkCadence = talking ? Math.sin(f * 0.09 + seed) * 0.9 : 0;
  const breathe = talking
    ? Math.sin(f * 0.055 + seed) * 1.15
    : Math.sin(f * 0.042 + seed * 2) * 0.8;
  // Multi-harmonic chest expansion for seated figures (hips stay solidly anchored on the chair seat!)
  const sitChestBreath = Math.sin(f * 0.046 + seed) * 1.35 + Math.sin(f * 0.021 + seed * 1.9) * 0.55;
  const sitNodPulse = Math.pow(Math.max(0, Math.sin(f * 0.021 + seed * 1.4)), 6);
  const organicSway =
    !isSeated && !isKneel && !isLocomotion
      ? Math.sin(f * 0.032 + seed * 1.7) * (talking ? 1.5 : 0.9)
      : 0;
  const neckFollowX = isChairSit
    ? Math.sin(f * 0.036 + seed - 0.45) * (talking ? 1.5 : 0.85)
    : Math.sin(f * 0.032 + seed * 1.7 - 0.5) * (talking ? 1.1 : 0.6);

  // Walk/Run bob: 4-5% of height, lowest at foot contact (cos(2*t)), matching motion.md
  const walkPhase = ((f * (pose === "run" || pose === "dribble_ball" ? 0.048 : 0.036) + seed * 0.17) % 1 + 1) % 1;
  const walkBob = isLocomotion ? (pose === "run" || pose === "dribble_ball" ? 5.5 : 3.6) * Math.cos(4 * Math.PI * walkPhase) : 0;

  // No hopping: "jump"/"cheer"/"dance" keep their raised-arm gesture but stand still
  // Seated chair poses keep hipY solidly grounded on the chair (zero floating/bouncing chair!).
  const bounce = isChairSit
    ? 0
    : isJump || isDance
      ? breathe
      : isKick
        ? -Math.max(0, kickSwing) * 8
        : isLocomotion
            ? walkBob
            : isClimb
              ? -Math.abs(Math.sin(t)) * 5
              : pose === "drive"
                ? Math.sin(f * 0.35) * 1.6
                : pose === "carry" || pose === "lift_weight"
                  ? Math.abs(Math.sin(f * 0.18)) * 4.2
                  : breathe - Math.abs(talkCadence) * 0.6;

  // Forward lean & dynamic step-lean cycle (from stix poses.md & claude-animated-shorts)
  const leanX =
    customRig?.leanX ??
    (pose === "wash"
      ? 30
      : pose === "hoe"
      ? 20 + Math.sin(f * 0.12) * 12
      : pose === "sweep"
      ? 16 + Math.sin(f * 0.1) * 3
      : pose === "slump" || pose === "crouch_inspect"
      ? 22
      : isBow
        ? isKneel
          ? 12 + Math.sin(f * 0.025 + seed) * 0.8
          : 11 + Math.sin(f * 0.025 + seed) * 0.8
        : isKick
          ? -kickSwing * 14
          : pose === "boxing_punch"
            ? 14 + Math.sin(f * 0.45) * 6
            : pose === "slap" || pose === "punch"
              ? 18
              : pose === "recoil_hit"
                ? -22
                : pose === "reach"
              ? 18
              : pose === "step_back" || pose === "laugh_belly"
                ? -10
                : pose === "think" || pose === "analyze" || pose === "read_book" || pose === "write_note" || pose === "check_phone"
                  ? 14
                  : pose === "tired"
                    ? 16
                    : isClimb
                      ? 18
                      : pose === "sit_type"
                        ? 11 + Math.sin(f * 0.04 + seed) * 1.0
                        : pose === "sit" || pose === "sit_eat"
                          ? (talking
                              ? 8.5 + Math.sin(f * 0.036 + seed) * 2.1 + Math.sin(f * 0.017 + seed * 2.1) * 0.9
                              : mood === "sad" || mood === "confused" || mood === "shock" || mood === "scheming"
                                ? 7.2 + Math.sin(f * 0.028 + seed) * 1.2
                                : 3.8 + Math.sin(f * 0.026 + seed) * 1.3 + Math.sin(f * 0.013 + seed * 1.7) * 0.6)
                          : pose === "carry" || pose === "lift_weight"
                            ? -8
                            : isLocomotion
                              ? 5 + 3.5 * Math.cos(4 * Math.PI * walkPhase)
                              : pose === "explain" || pose === "point"
                                ? 6 + (talking ? Math.sin(f * 0.075 + seed) * 1.4 : 0)
                                : isDance
                                  ? Math.sin(t * 0.5) * 10
                                  : talking
                                    ? 3 + Math.sin(f * 0.075 + seed) * 1.2 + organicSway * 0.5
                                    : 1.5 + organicSway);

  const hipY =
    customRig?.hipY ??
    ((pose === "wash"
      ? -42
      : isKneel
      ? -44
      : isSeated
      ? -48
      : pose === "crouch_inspect"
        ? -50
        : pose === "slump" || pose === "carry" || pose === "lift_weight"
          ? -58
          : isBow
            ? -64
            : pose === "tired" || pose === "think"
              ? -64
              : -70) + bounce);
  const shX = leanX;
  const shY =
    customRig?.shY ??
    hipY -
    (pose === "crouch_inspect"
      ? 60
      : isBow
        ? 66
        : pose === "slump"
          ? 64
          : pose === "tired" || pose === "think" || pose === "carry"
            ? 68
            : isChairSit
              ? 74 - sitChestBreath
              : 74);
  const headX =
    customRig?.head?.[0] ??
    shX +
    (pose === "slump" || pose === "crouch_inspect"
      ? 14
      : isBow
        ? 8
        : pose === "reach"
        ? 10
        : pose === "step_back" || pose === "laugh_belly"
          ? -6
          : pose === "think" || pose === "analyze" || pose === "read_book" || pose === "write_note" || pose === "check_phone"
            ? 10
            : pose === "tired"
              ? 12
              : isChairSit
                ? (talking ? 2.6 : 1.2) + neckFollowX
                : talking
                  ? 2 + Math.sin(f * 0.08 + seed) * 1.2 + neckFollowX * 0.5
                  : 1 + neckFollowX);
  const headY =
    customRig?.head?.[1] ??
    shY -
    (pose === "slump" || isBow
      ? 38
      : pose === "read_book" || pose === "write_note" || pose === "check_phone" || pose === "crouch_inspect"
        ? 40
        : 44);

  // Expressive Head Tilt (in degrees) around the chin
  const headTiltDeg =
    customRig?.headTiltDeg ??
    (isBow
      ? 11 + Math.sin(f * 0.025 + seed) * 1.0
      : pose === "laugh_belly"
        ? -12 + Math.sin(f * 0.35) * 4
        : isChairSit && talking
          ? Math.sin(f * 0.072 + seed) * 2.4 + Math.sin(f * 0.031 + seed * 1.5) * 1.3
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
                    : isChairSit
                      ? sitNodPulse * 3.6 + Math.sin(f * 0.03 + seed * 2.4) * 1.1
                      : Math.sin(f * 0.032 + seed * 3) * (eerie ? 1.6 : 0.9));

  // Cycloid + 2-Bone Inverse Kinematics Leg Mechanics
  const strideW = pose === "run" || pose === "dribble_ball" ? 44 : 30;
  const liftH = pose === "run" || pose === "dribble_ball" ? 18 : 12;
  const evalCycloidFoot = (phOffset: number) => {
    const c = ((walkPhase + phOffset) % 1 + 1) % 1;
    if (c < 0.5) {
      const s = c / 0.5;
      return {x: strideW * 0.5 - strideW * s, y: 0, pitch: 0};
    }
    const s = (c - 0.5) / 0.5;
    const cx = -strideW * 0.5 + strideW * s - (strideW / Math.PI) * Math.sin(2 * Math.PI * s);
    const cy = -liftH * Math.sin(Math.PI * s);
    const pitch = 24 * Math.sin(Math.PI * s) * (1 - 1.55 * s);
    return {x: cx, y: cy, pitch};
  };

  const lCyc = evalCycloidFoot(0);
  const rCyc = evalCycloidFoot(0.5);
  const lStep = Math.sin(t);
  const rStep = -Math.sin(t);

  const lFootX =
    customRig?.lFoot?.[0] ??
    (isKneel
      ? -34
      : isChairSit
      ? 35
      : isSeated
      ? 36
      : isKick
        ? -16
        : isClimb
          ? 12 + lStep * 10
          : isLocomotion
            ? lCyc.x - 2
            : -15);
  const rFootX =
    customRig?.rFoot?.[0] ??
    (isKneel
      ? -24
      : isChairSit
      ? 44
      : isSeated
      ? 46
      : isKick
        ? 14 + kickSwing * 46
        : isClimb
          ? 24 + rStep * 10
          : isLocomotion
            ? rCyc.x + 4
            : 17);
  const lFootY =
    customRig?.lFoot?.[1] ??
    (isKneel
      ? -6
      : isChairSit
      ? -2
      : isSeated
      ? -6
      : isKick
        ? 0
        : isClimb
          ? -14 + lStep * 14
          : isLocomotion
            ? lCyc.y
            : 0);
  const rFootY =
    customRig?.rFoot?.[1] ??
    (isKneel
      ? -5
      : isSeated
      ? 0
      : isKick
        ? -Math.max(0, kickSwing + 0.3) * 28
        : isClimb
          ? -14 + rStep * 14
          : isLocomotion
            ? rCyc.y
            : 0);
  const lFootPitch = isLocomotion ? lCyc.pitch : 0;
  const rFootPitch = isKick ? -kickSwing * 32 : isLocomotion ? rCyc.pitch : 0;

  // Solve 2-bone IK for left & right knees so knees ALWAYS bend anatomically forward (+X)
  const legSegLen = 38;
  const lIK = solveLegIK([-8, hipY + 4], [lFootX, lFootY], legSegLen, legSegLen);
  const rIK = solveLegIK([8, hipY + 4], [rFootX, rFootY], legSegLen, legSegLen);
  // limb roots: profile (3/4) body vs front/back (shoulders and hips spread to both sides)
  // drawn joined-hands poses (vái, khấn): the back shoulder sits next to the front one so the back arm runs parallel
  // just behind the front arm — from the far shoulder it would cross the chest and look twisted
  const joinedHands = look && !customRig?.joints && (pose === "bow_respect" || isBow) && view === "side";
  const lShift = customRig?.lArmShift ?? (joinedHands ? [21, 0] : [0, 0]);
  const armRootL: [number, number] = frontal ? [shX - 24, shY + 10] : [shX - 14 + lShift[0], shY + 8 + lShift[1]];
  const armRootR: [number, number] = frontal ? [shX + 24, shY + 10] : [shX + 12, shY + 10];
  const legRootL: [number, number] = frontal ? [-11, hipY + 4] : [-8, hipY + 4];
  const legRootR: [number, number] = frontal ? [11, hipY + 4] : [8, hipY + 4];
  // a quadratic limb passes through its midpoint at (start + 2·control + end) / 4 → control = 2·joint − (start + end) / 2
  const ctrl = (j: [number, number], a: [number, number], b: [number, number]): [number, number] => [2 * j[0] - (a[0] + b[0]) / 2, 2 * j[1] - (a[1] + b[1]) / 2];
  const lKneeRig = customRig?.lKnee && customRig.joints ? ctrl(customRig.lKnee, legRootL, [lFootX, lFootY]) : customRig?.lKnee;
  const rKneeRig = customRig?.rKnee && customRig.joints ? ctrl(customRig.rKnee, legRootR, [rFootX, rFootY]) : customRig?.rKnee;
  const lKneeX = lKneeRig ? lKneeRig[0] : isKneel ? 14 : isSeated ? 24 : isClimb ? 18 : pose === "crouch_inspect" ? 14 : isLocomotion ? lIK[0] : -8;
  const rKneeX = rKneeRig ? rKneeRig[0] : isKneel ? 22 : isSeated ? 30 : isClimb ? 28 : pose === "crouch_inspect" ? 24 : isLocomotion ? rIK[0] : 12;
  const lKneeY = lKneeRig ? lKneeRig[1] : isKneel ? -7 : isSeated ? -44 : isClimb ? hipY + 18 + lStep * 10 : pose === "crouch_inspect" ? -26 : isLocomotion ? lIK[1] : (hipY + lFootY) * 0.52;
  const rKneeY = rKneeRig ? rKneeRig[1] : isKneel ? -6 : isSeated ? -40 : isClimb ? hipY + 18 + rStep * 10 : pose === "crouch_inspect" ? -24 : isLocomotion ? rIK[1] : (hipY + rFootY) * 0.52;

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

  if (pose === "drive") {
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
    // Fluid, phase-lagged seated motion: elbow leads wrist softly in organic multi-harmonic arcs
    const p1 = f * 0.042 + seed * 1.3;
    const p2 = f * 0.021 + seed * 2.7;
    const armWave = Math.sin(p1) * 0.65 + Math.sin(p2) * 0.35;
    const wristWave = Math.sin(p1 - 0.55) * 0.65 + Math.sin(p2 - 0.45) * 0.35;
    const liftWave = Math.cos(p1 - 0.25) * 0.6 + Math.sin(p2 + 0.4) * 0.4;
    // Far/supporting arm rests smoothly near lap / table edge with counter-breathing sway
    lElbow = [shX - 10 + armWave * 2.4, shY + 29 + liftWave * 1.4];
    lHand = [shX + 22 + wristWave * 3.2, shY + 41 + liftWave * 2.0];
    lGesture = "open";
    lHandAngle = 10 + wristWave * 3.5;
    if (talking) {
      // Expressive conversational gesture gliding cleanly above the tea table
      rElbow = [shX + 20 + armWave * 5.0, shY + 27 - liftWave * 3.4];
      rHand = [shX + 49 + wristWave * 7.2, shY + 19 - liftWave * 5.5];
      rGesture = prop !== "none" ? "grip" : "open";
      rHandAngle = -11 - wristWave * 8.5;
    } else if (mood === "shock" || mood === "confused" || mood === "scheming" || mood === "sad") {
      // Thoughtful / worried chin-rest with gentle organic breathing follow-through
      rElbow = [shX + 24 + armWave * 2.2, shY + 26 + liftWave * 1.5];
      rHand = [headX + 14 + wristWave * 1.6, headY + 34 + liftWave * 1.4];
      rGesture = "chin";
      rHandAngle = wristWave * 2.5;
    } else {
      // Attentive relaxed listening: right hand poised smoothly near table/cup with subtle breath drift
      rElbow = [shX + 17 + armWave * 2.6, shY + 30 + liftWave * 1.4];
      rHand = [shX + 39 + wristWave * 3.5, shY + 36 - liftWave * 2.0];
      rGesture = "open";
      rHandAngle = 5 - wristWave * 3.5;
    }
  } else if (pose === "sit_eat") {
    // Seated eating actual food (peach / seafood bowl): brings food right to mouth (headX + 20, headY + 22)
    lElbow = [shX - 16, shY + 28];
    lHand = [shX + 18, shY + 38];
    lGesture = "open";
    lHandAngle = 10;
    rElbow = [shX + 28, shY + 22 - eatCycle * 12];
    {
      // rest above the bowl with the chopsticks in it, a quick scoop, then up to the mouth
      const rest: [number, number] = [shX + 32, shY + 16 + biteDip(f + seed * 23) * 6];
      rHand = [rest[0] + (headX + 40 - rest[0]) * eatCycle, rest[1] + (headY + 54 - rest[1]) * eatCycle];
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
    // Alternating hands reaching high up to grip mountain/chart ledges
    const reach = Math.sin(t) * 20;
    lElbow = [shX + 8, shY - 6 + reach * 0.4];
    lHand = [shX + 28, shY - 28 + reach];
    lGesture = "grip";
    lHandAngle = -65;
    rElbow = [shX + 20, shY - 6 - reach * 0.4];
    rHand = [shX + 42, shY - 28 - reach];
    rGesture = "grip";
    rHandAngle = -55;
  } else if (pose === "analyze") {
    // Scanning up and down with a magnifying glass or pointer stick while other hand touches chin
    const scanY = Math.sin(f * 0.14) * 16;
    lElbow = [shX - 18, shY + 24];
    lHand = [headX + 12, headY + 34];
    lGesture = "chin";
    lHandAngle = 0;
    rElbow = [shX + 32, shY + 12 + scanY * 0.4];
    rHand = [shX + 64, shY - 8 + scanY];
    rGesture = "grip";
    rHandAngle = -15;
  } else if (pose === "carry") {
    // Straining while carrying heavy gold bars / crate with both hands
    const strain = Math.sin(f * 0.25) * 3;
    lElbow = [shX + 6, shY + 28];
    lHand = [shX + 38, shY + 18 + strain];
    lGesture = "grip";
    lHandAngle = -20;
    rElbow = [shX + 18, shY + 30];
    rHand = [shX + 48, shY + 22 + strain];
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
    // Classic comic thinking pose (hand on chin, other hand resting at hip/back like Image 1)
    rElbow = [shX + 34, shY + 26];
    rHand = [headX + 18, headY + 34];
    rGesture = "chin";
    rHandAngle = 0;
    lElbow = [shX - 26, shY + 28];
    lHand = [shX - 22, shY + 56];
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
    const pointArc = talking ? Math.sin(f * 0.1) * 10 : 0;
    rElbow = [shX + 32, shY + 10];
    rHand = [shX + 70 + pointArc * 0.6, shY - 6 - pointArc * 0.5];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "point";
    rHandAngle = -12;
    lElbow = [shX - 24, shY + 26];
    lHand = [-16, hipY - 8];
    lGesture = "chest";
    lHandAngle = 45;
  } else if (pose === "reach") {
    // Expressive reaching / presenting gesture: back hand grounded on hip, front arm sweeping smoothly from chest out toward partner/board
    const sweep = talking ? (Math.sin(f * 0.09 + seed) + 1) * 0.5 : 0.35;
    lElbow = [shX - 24, shY + 26];
    lHand = [-16, hipY - 8];
    lGesture = "chest";
    lHandAngle = 45;
    rElbow = [shX + 28 + sweep * 14, shY + 18 - sweep * 12];
    rHand = [shX + 54 + sweep * 28, shY + 16 - sweep * 26];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : sweep > 0.6 ? "point" : "open";
    rHandAngle = -8 - sweep * 14;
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
    // Deep crouch leaning in to inspect a clue or number closely
    const scan = talking ? Math.sin(f * 0.11) * 8 : 0;
    lElbow = [shX - 20, shY + 26];
    lHand = [-14, hipY - 6];
    lGesture = "chest";
    lHandAngle = 40;
    rElbow = [shX + 34, shY + 16];
    rHand = [shX + 66 + scan * 0.5, shY + 8 + scan];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "point";
    rHandAngle = -10;
  } else if (pose === "step_back") {
    // Startled / surprised recoil pose: calm defensive palm out in front, other hand on chest (NO robotic high-frequency jitter!)
    lElbow = [shX - 20, shY + 24];
    lHand = [shX + 4, shY + 24];
    lGesture = "chest";
    lHandAngle = -10;
    rElbow = [shX + 24, shY + 22];
    rHand = [shX + 52, shY + 6];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = -24;
  } else if (pose === "explain") {
    // Natural multi-phase human storytelling cadence (NO two-hand vertical bobbing in place!):
    // Back hand rests on hip or gestures gently at waist; Front hand arcs smoothly between chest, partner, and visual board
    const phase = talking ? Math.sin(f * 0.085 + seed) : -0.4;
    const lift = talking ? Math.cos(f * 0.085 + seed) : 0;
    lElbow = [shX - 24, shY + 26];
    lHand = talking && phase > 0.35 ? [shX + 22, shY + 28 - phase * 10] : [-16, hipY - 8];
    lGesture = talking && phase > 0.35 ? "open" : "chest";
    lHandAngle = talking && phase > 0.35 ? -6 : 45;
    rElbow = [shX + 28 + Math.max(0, phase) * 10, shY + 20 - Math.max(0, lift) * 8];
    rHand = [
      shX + 54 + (talking ? (phase + 1) * 12 : 4),
      shY + 14 - (talking ? lift * 16 : 0),
    ];
    rGesture =
      prop !== "none" || Boolean(customPropSvg)
        ? "grip"
        : lift > 0.45
          ? "point"
          : "open";
    rHandAngle = -10 - (talking ? lift * 12 : 0);
  } else if (pose === "shrug" || pose === "tired") {
    const openSpread = talking ? (Math.sin(f * 0.09) + 1) * 5 : 0;
    lElbow = [shX - 18, shY + 28];
    lHand = [shX + 16, shY + 22 - openSpread * 0.4];
    lGesture = "open";
    lHandAngle = -12;
    rElbow = [shX + 26, shY + 26];
    rHand = [shX + 54 + openSpread, shY + 14 - openSpread * 0.5];
    rGesture = prop !== "none" || Boolean(customPropSvg) ? "grip" : "open";
    rHandAngle = -18;
  } else if (isJump) {
    // Celebrating / Cheering toward the partner without covering the face or flinging arm far backward
    const w = Math.sin(f * 0.25) * 5;
    lElbow = [shX - 10, shY + 8];
    lHand = [shX + 18 - w, shY - 22];
    lHandAngle = -45;
    rElbow = [shX + 34, shY + 2];
    rHand = [shX + 58 + w, shY - 28];
    rHandAngle = -45;
  } else if (isDance) {
    const d = Math.sin(t) * 16;
    lElbow = [shX - 8, shY + 18];
    lHand = [shX + 22, shY + 4 + d];
    rElbow = [shX + 28, shY + 16];
    rHand = [shX + 52, shY - 2 - d];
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
    // Rapid alternating boxing punches
    const punch = Math.sin(f * 0.45);
    lElbow = [shX + 14, shY + 18];
    lHand = [shX + 42 + Math.max(0, -punch) * 34, shY + 6];
    lGesture = "grip";
    rElbow = [shX + 24, shY + 14];
    rHand = [shX + 48 + Math.max(0, punch) * 38, shY + 2];
    rGesture = "grip";
  } else if (pose === "slap") {
    // Realistic open-palm slap: swift wind-up → full forward whip at cheek height → follow-through
    const cyc = (f % 36) / 36;
    const strike = cyc < 0.28 ? -cyc / 0.28 : cyc < 0.52 ? -1 + ((cyc - 0.28) / 0.24) * 2.15 : 1.15 - ((cyc - 0.52) / 0.48) * 0.55;
    lElbow = [shX - 24, shY + 24];
    lHand = [shX - 38, shY + 34];
    lGesture = "open";
    rElbow = [shX + 26 + strike * 26, shY + 8 - Math.max(0, strike) * 14];
    rHand = [shX + 48 + strike * 54, shY - 4 - Math.max(0, strike) * 18];
    rGesture = "open";
    rHandAngle = strike > 0.3 ? -12 : -45;
  } else if (pose === "punch") {
    // Heavy bare-knuckle punch lunge forward at head height
    const cyc = (f % 34) / 34;
    const thrust = cyc < 0.26 ? -cyc / 0.26 : cyc < 0.48 ? -1 + ((cyc - 0.26) / 0.22) * 2.2 : 1.2 - ((cyc - 0.48) / 0.52) * 0.6;
    lElbow = [shX - 18, shY + 26];
    lHand = [shX + 6, shY + 22];
    lGesture = "grip";
    rElbow = [shX + 20 + thrust * 28, shY + 10 - Math.max(0, thrust) * 10];
    rHand = [shX + 44 + thrust * 58, shY - 2 - Math.max(0, thrust) * 14];
    rGesture = "grip";
    rHandAngle = 0;
  } else if (pose === "recoil_hit") {
    // Victim snapping back from impact: one hand clutching cheek, other arm thrown back for balance
    const jolt = Math.sin(f * 0.35) * 4;
    lElbow = [shX - 28, shY + 14];
    lHand = [shX - 54, shY + 4 + jolt];
    lGesture = "open";
    rElbow = [shX + 18, shY + 14];
    rHand = [shX + 14, shY - 26 + jolt * 0.5]; // clutching cheek!
    rGesture = "open";
    rHandAngle = -65;
  } else if (pose === "sword_slash") {
    // Dynamic high-speed sword slash arc forward (+X) with counter-balanced off-hand
    const slashWave = Math.sin(f * 0.42);
    lElbow = [shX - 18, shY + 20];
    lHand = [shX - 32 - slashWave * 8, shY + 28];
    lGesture = "open";
    rElbow = [shX + 30 + slashWave * 10, shY + 10 + slashWave * 8];
    rHand = [shX + 64 + Math.max(0, slashWave) * 18, shY + 12 + slashWave * 24];
    rGesture = "grip";
    rHandAngle = slashWave * 38;
  } else if (pose === "sword_parry") {
    // Defensive guard stance holding sword angled across front torso with sparks
    const guardVib = Math.sin(f * 0.55) * 3.5;
    lElbow = [shX + 12, shY + 22];
    lHand = [shX + 38, shY + 16 + guardVib];
    lGesture = "open";
    rElbow = [shX + 26, shY + 24];
    rHand = [shX + 54, shY + 14 - guardVib];
    rGesture = "grip";
    rHandAngle = -28;
  } else if (pose === "bow_respect") {
    // Vái: dignified elbows comfortably forward, both palms pressed neatly at chest height holding incense clear of the face
    const nod = Math.sin(f * 0.035 + seed) * 1.4;
    rElbow = [shX + 16, shY + 32];
    rHand = [shX + 44, shY + 18 + nod];
    // the back arm is a copy of the front one, slightly behind and above (parallel, never crossing)
    lElbow = joinedHands ? [rElbow[0] - 5, rElbow[1] - 2] : [shX + 4, shY + 32];
    lHand = joinedHands ? [rHand[0] - 3, rHand[1] - 2] : [shX + 40, shY + 16 + nod];
    lGesture = "chest";
    rGesture = "chest";
  } else if (isBow) {
    // Kneeling prayer: calm, reverent clasped palms at chest height holding incense cleanly clear of face
    const nod = Math.sin(f * 0.035 + seed) * 1.2;
    rElbow = [shX + 16, shY + 30];
    rHand = [shX + 44, shY + 16 + nod];
    lElbow = joinedHands ? [rElbow[0] - 5, rElbow[1] - 2] : [shX + 6, shY + 30];
    lHand = joinedHands ? [rHand[0] - 3, rHand[1] - 2] : [shX + 40, shY + 14 + nod];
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
    const sw = Math.sin(f * 0.1) * 16; // slow strokes
    lElbow = [shX + 4, shY + 30];
    lHand = [shX + 28 + sw * 0.35, shY + 44];
    rElbow = [shX + 30, shY + 34];
    rHand = [shX + 40 + sw * 0.6, shY + 66];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "wash") {
    const rub = Math.sin(f * 0.22) * 7;
    lElbow = [shX + 12, shY + 34];
    lHand = [shX + 40 + rub, -26];
    rElbow = [shX + 34, shY + 30];
    rHand = [shX + 52 - rub, -24];
    lGesture = "grip";
    rGesture = "grip";
  } else if (pose === "hoe") {
    const swing = Math.sin(f * 0.12); // raise and strike
    lElbow = [shX + 6, shY + 22 - swing * 10];
    lHand = [shX + 24, shY + 26 - swing * 20];
    rElbow = [shX + 30, shY + 34 - swing * 8];
    rHand = [shX + 46, shY + 48 - swing * 12];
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
    // Holding belly with left hand while pointing/laughing with right hand
    const laughShake = Math.sin(f * 0.4) * 4;
    lElbow = [shX - 12, shY + 28];
    lHand = [shX + 10, hipY - 14 + laughShake];
    lGesture = "chest";
    rElbow = [shX + 28, shY + 16];
    rHand = [shX + 58, shY + 4 - laughShake];
    rGesture = "point";
  } else if (pose === "walk" || pose === "run" || pose === "dribble_ball") {
    const armSwing = pose === "run" || pose === "dribble_ball" ? 26 : 18;
    lHand = [shX - Math.sin(t) * armSwing, shY + 50];
    lElbow = [shX - Math.sin(t) * armSwing * 0.5 - 8, shY + 26];
    rHand = [shX + Math.sin(t) * armSwing, shY + 50];
    rElbow = [shX + Math.sin(t) * armSwing * 0.5 + 8, shY + 26];
  }

  // Universal Held-Prop Hand Stabilizer:
  // Whenever a character is holding a prop, keep their right hand (`rHand`) steady in front of the body
  // so the held item NEVER teleports between hands, morphs into a different item, or jumps when poses/sentences change!
  const hasCustomPropSvg = Boolean(customPropSvg && customPropSvg.trim().length > 0);
  const activeProp: StickProp =
    hasCustomPropSvg || pose === "sit_type" || pose === "climb"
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
      lElbow = [shX - 18, shY + 24];
      lHand = [headX + 12, headY + 34];
      lGesture = "chin";
      lHandAngle = 0;
    } else if (pose === "write_note" || pose === "read_book") {
      lElbow = [shX - 24, shY + 26];
      lHand = [-16, hipY - 8];
      lGesture = "chest";
      lHandAngle = 45;
    }
  }

  // A back hand tucked behind the torso reads as a missing arm — always move it out where it can be seen:
  // narrator (backHandOnHip) → hand on hip; everyone else → arm hanging relaxed beside the body.
  // story mode idle life: hands drift a little, elbows follow (slow, out of phase), so a standing figure breathes
  if (eerie && !isLocomotion && !isSeated && !isClimb) {
    const a = f * 0.05 + seed * 1.7;
    lHand = [lHand[0] + Math.sin(a) * 1.4, lHand[1] + Math.sin(a * 0.8 + 1) * 1.1];
    rHand = [rHand[0] + Math.sin(a + 2.1) * 1.4, rHand[1] + Math.sin(a * 0.8 + 3) * 1.1];
  }
  // story mode walking: arms hang close to the hips with a small swing (no big arm-flailing walk cycle)
  if (look && pose === "stand" && prop === "none" && !customPropSvg) {
    lElbow = [shX - 23, shY + 30];
    lHand = [shX - 25, hipY - 6];
    rElbow = [shX + 25, shY + 30];
    rHand = [shX + 27, hipY - 6];
  }
  if (look && isLocomotion) {
    const sw = Math.sin(f * 0.22) * 7;
    lElbow = [shX - 34, shY + 32];
    lHand = [shX - 40 + sw, hipY - 2];
    rElbow = [shX + 34, shY + 32];
    rHand = [shX + 40 - sw, hipY - 2];
  }
  // story mode: the back hand never crosses over to the front side (no crossed arms / tangled fingers)
  if (look && !isSeated && !holdsTool && lHand[0] > shX - 6) {
    lHand = [shX - 16, lHand[1]];
    lElbow = [Math.min(lElbow[0], shX - 22), lElbow[1]];
  }
  // story mode: the front hand stays on its own side too, unless the pose needs it at the face/chest
  if (
    look && !isSeated && !holdsTool && rHand[0] < shX + 6 &&
    pose !== "think" && pose !== "check_phone" && pose !== "read_book" && pose !== "write_note" && pose !== "bow_respect"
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
    pose !== "carry" &&
    pose !== "lift_weight" &&
    pose !== "think" &&
    pose !== "read_book" &&
    pose !== "write_note" &&
    pose !== "check_phone"
  ) {
    if (pose === "shrug" || pose === "tired") {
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

  // a baby is held with both arms against the chest, whatever the pose does with the hands
  const holdsBaby = activeProp === "baby" || activeProp === "baby_sleep" || activeProp === "bundle";
  if (holdsBaby) {
    const rock = Math.sin(f * 0.06 + seed) * 2;
    lElbow = [shX - 36, shY + 34];
    lHand = [shX - 20, shY + 54 + rock];
    lGesture = "open";
    lHandAngle = 0;
    rElbow = [shX + 46, shY + 40];
    rHand = [shX + 34, shY + 58 + rock];
    rGesture = "open";
    rHandAngle = 180;
  }

  if (customRig?.lHand) lHand = customRig.lHand;
  if (customRig?.rHand) rHand = customRig.rHand;
  if (customRig?.lElbow) lElbow = customRig.joints ? ctrl(customRig.lElbow, armRootL, lHand) : customRig.lElbow;
  if (customRig?.rElbow) rElbow = customRig.joints ? ctrl(customRig.rElbow, armRootR, rHand) : customRig.rElbow;
  // seen from behind while sitting (eating, at a table / tray): both forearms reach forward IN FRONT of the body —
  // the hands, bowl and chopsticks are hidden by the back, only the elbows show out at the sides
  const armsInFront = view === "back" && (pose === "sit" || pose === "sit_eat" || pose === "sit_type" || floorSit);
  if (armsInFront) {
    const lift = (floorEat || pose === "sit_eat" ? eatCycle || 0 : 0) * 8;
    lHand = [shX - 4, shY + 34];
    lElbow = ctrl([shX - 34, shY + 40], armRootL, lHand);
    rHand = [shX + 8, shY + 30 - lift];
    rElbow = ctrl([shX + 36, shY + 38 - lift], armRootR, rHand);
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

  // Safe prop anchor: ALWAYS anchor to rHand so the prop never teleports to the back hand (`lHand`) on `think`!
  const propX = rHand[0] + 4;
  const propY = rHand[1] - 2;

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
    // Stylized 2D horror hanging silhouette/figure: taut braided rope from high beam/window,
    // gentle pendulum sway, body suspended well above the floor, slumped pale head, limp limbs.
    const swayDeg = Math.sin(f * 0.042 + seed) * 3.2;
    const ageK = look ? AGE_SCALE[age] : 1;
    const paleSkin = "#C7D0DC";
    const hairFill = age === "elder" ? "#D1D5DB" : "#1F1713";
    const liftY = -125; // feet dangle ~125px above floor line
    const anchorY = -580; // rope anchor high near window lintel / ceiling beam
    const limb = (d: string, fill: string, wOut = 18, wIn = 12) => (
      <>
        <path d={d} fill="none" stroke={LIMB_OUTLINE} strokeWidth={wOut} />
        <path d={d} fill="none" stroke={fill} strokeWidth={wIn} />
      </>
    );
    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale * ageK})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={LIMB_OUTLINE}>
        {/* Soft dark drop shadow far below the dangling feet */}
        <ellipse cx={Math.sin(f * 0.042 + seed) * 10} cy={4} rx={44} ry={10} fill="rgba(10, 14, 24, 0.42)" stroke="none" />
        <g transform={`rotate(${swayDeg.toFixed(2)} 0 ${anchorY})`}>
          {/* Taut hemp rope descending from overhead beam/window frame */}
          <line x1={0} y1={anchorY} x2={0} y2={liftY - 224} stroke="#9E7B4F" strokeWidth={8} />
          <line x1={0} y1={anchorY} x2={0} y2={liftY - 224} stroke="#5C4226" strokeWidth={3} strokeDasharray="8 6" />
          {/* Limp dangling legs (feet pointing downwards, suspended in air) */}
          {limb(`M -12 ${liftY - 102} Q -20 ${liftY - 52} -14 ${liftY - 2}`, PANTS_C)}
          {limb(`M 12 ${liftY - 102} Q 18 ${liftY - 50} 10 ${liftY + 4}`, PANTS_C)}
          {/* Dangling shoes/feet */}
          <ellipse cx={-16} cy={liftY + 6} rx={12} ry={6} fill="#2B2D36" strokeWidth={3} transform={`rotate(22 -16 ${liftY + 6})`} />
          <ellipse cx={12} cy={liftY + 12} rx={12} ry={6} fill="#2B2D36" strokeWidth={3} transform={`rotate(18 12 ${liftY + 12})`} />
          {/* Limp hanging torso */}
          <path d={`M -28 ${liftY - 208} Q 0 ${liftY - 218} 28 ${liftY - 208} L 22 ${liftY - 98} L -22 ${liftY - 98} Z`} fill={SLEEVE} strokeWidth={4} />
          {/* Limp drooping arms hanging straight down at the sides */}
          {limb(`M -26 ${liftY - 202} Q -38 ${liftY - 148} -30 ${liftY - 96}`, SLEEVE, 16, 10)}
          {limb(`M 26 ${liftY - 202} Q 38 ${liftY - 148} 30 ${liftY - 94}`, SLEEVE, 16, 10)}
          <circle cx={-30} cy={liftY - 92} r={8} fill={paleSkin} strokeWidth={3} />
          <circle cx={30} cy={liftY - 90} r={8} fill={paleSkin} strokeWidth={3} />
          {/* Rope knot around collar */}
          <ellipse cx={0} cy={liftY - 214} rx={15} ry={6} fill="#8C673D" stroke="#3B2816" strokeWidth={3} />
          <circle cx={11} cy={liftY - 216} r={6} fill="#A37C4E" stroke="#3B2816" strokeWidth={2.5} />
          {/* Slumped head tilted sharply to one side, pale face, disheveled hair */}
          <g transform={`translate(-12 ${liftY - 246}) rotate(-28)`}>
            <circle cx={0} cy={0} r={34} fill={paleSkin} strokeWidth={4} />
            {/* Disheveled messy hair falling over forehead */}
            <path d="M -34 -6 Q -32 -38 0 -38 Q 32 -38 34 -4 Q 20 -18 10 -6 Q 0 -22 -12 -4 Q -24 -18 -34 -6 Z" fill={hairFill} strokeWidth={3} />
            <path d="M -28 -16 L -38 4 M -10 -24 L -18 2 M 16 -22 L 24 0" stroke={hairFill} strokeWidth={3.5} />
            {/* Hollow eerie eyes + pale slack mouth */}
            <ellipse cx={-11} cy={2} rx={5.5} ry={4} fill="#1F2430" stroke="none" />
            <ellipse cx={11} cy={2} rx={5.5} ry={4} fill="#1F2430" stroke="none" />
            <circle cx={-11} cy={1} r={1.6} fill="#CBD5E1" stroke="none" />
            <circle cx={11} cy={1} r={1.6} fill="#CBD5E1" stroke="none" />
            <ellipse cx={0} cy={16} rx={6} ry={7} fill="#3B1F2B" stroke="#1E1B24" strokeWidth={2.5} />
          </g>
        </g>
      </g>
    );
  }

  if (pose === "lie_bed" || pose === "sit_bed" || pose === "lie_ground") {
    const breath = Math.sin(f * 0.09) * 3;
    // faces: asleep / exhausted (sad, serious) = eyes shut; shock = eyes wide + O mouth; otherwise calmly awake
    const shock = mood === "shock";
    const upright = pose !== "lie_ground" && (pose === "sit_bed" || shock); // startled = bolt upright
    const asleep = !upright && !talking && (mood === "sad" || mood === "serious");
    const crying = upright && mood === "sad";
    const lips = talking ? 2 + Math.abs(Math.sin(f * 0.55)) * 6 : 0;
    const smile = mood === "happy" || mood === "celebrate" || mood === "idea" || mood === "cool";
    const hairFill = age === "elder" ? "#D1D5DB" : "#241812";
    // the bed is always a grown-up's bed at the cast's scale; only the sleeper shrinks with age (a child lies small
    // in it), anchored at the pillow
    const ageK = look ? AGE_SCALE[age] : 1;
    const isGround = pose === "lie_ground";
    const HX = isGround ? -78 : -98;
    const HY = isGround ? -38 : -98;
    const headR = isGround ? 40 : 38;
    const headHair = extraHair ? hairFront(extraHair, {...hairColours(age === "elder", gender === "f"), side: false, hatOn: false}) : null;
    const face = (
      <g>
        {/* hair behind the head (long hair spread on the pillow, buns, tails) */}
        {headHair?.[0] ? <g transform={`translate(${HX} ${HY}) scale(${headR / 42})`}>{headHair[0]}</g> : null}
        {!extraHair && gender === "f" ? <path d={`M ${HX - 44} ${HY + 20} Q ${HX - 56} ${HY - 42} ${HX} ${HY - 44} Q ${HX + 52} ${HY - 42} ${HX + 40} ${HY + 24} Q ${HX + 4} ${HY + 42} ${HX - 44} ${HY + 20} Z`} fill={hairFill} strokeWidth={3.5} /> : null}
        {!extraHair && gender === "f" && age === "elder" ? <circle cx={HX - 38} cy={HY - 6} r={14} fill={hairFill} stroke="#6B7280" strokeWidth={2.6} /> : null}
        <circle cx={HX} cy={HY} r={headR} fill={SKIN} strokeWidth={4} />
        {headHair?.[1] ? (
          <g transform={`translate(${HX} ${HY}) scale(${headR / 42})`}>{headHair[1]}</g>
        ) : (
          <path d={`M ${HX - 36} ${HY - 6} Q ${HX - 28} ${HY - 40} ${HX + 2} ${HY - 37} Q ${HX + 32} ${HY - 36} ${HX + 36} ${HY - 8} Q ${HX + 18} ${HY - 24} ${HX - 2} ${HY - 23} Q ${HX - 24} ${HY - 22} ${HX - 36} ${HY - 6} Z`} fill={hairFill} strokeWidth={3} />
        )}
        {/* eyes + brows */}
        {[HX - 12, HX + 12].map((ex) =>
          asleep ? (
            <path key={ex} d={`M ${ex - 7} ${HY + 1} q 7 6 14 0`} fill="none" strokeWidth={3.5} />
          ) : (
            <g key={ex}>
              <circle cx={ex} cy={HY} r={4.5} fill="#111827" stroke="none" />
              <circle cx={ex - 1.4} cy={HY - 1.5} r={1.3} fill="#FFFFFF" stroke="none" />
              {crying ? <path d={`M ${ex} ${HY + 8} q 5 ${8 + (f % 20) * 0.35} 0 ${11 + (f % 20) * 0.35} q -5 -3 0 -${11 + (f % 20) * 0.35} Z`} fill="#BFE3F5" strokeWidth={1.6} /> : null}
              {/* worried brows: inner ends raised */}
              <path d={shock || crying ? (ex < HX ? `M ${ex - 7} ${HY - 12} L ${ex + 6} ${HY - 17}` : `M ${ex - 6} ${HY - 17} L ${ex + 7} ${HY - 12}`) : `M ${ex - 7} ${HY - 12} q 7 -3 14 0`} fill="none" strokeWidth={3} />
            </g>
          ),
        )}
        {/* mouth */}
        {talking && !asleep ? (
          <ellipse cx={HX} cy={HY + 18} rx={6.5} ry={lips} fill="#3B1D1D" strokeWidth={3} />
        ) : shock ? (
          <ellipse cx={HX} cy={HY + 18} rx={5} ry={5.5} fill="#3B1D1D" strokeWidth={3} />
        ) : crying ? (
          <path d={`M ${HX - 7} ${HY + 20} Q ${HX} ${HY + 13} ${HX + 7} ${HY + 20}`} fill="none" strokeWidth={3.2} />
        ) : asleep ? (
          <path d={`M ${HX - 5} ${HY + 17} Q ${HX} ${HY + 20} ${HX + 5} ${HY + 17}`} fill="none" strokeWidth={3} />
        ) : smile ? (
          <path d={`M ${HX - 9} ${HY + 15} Q ${HX} ${HY + 22} ${HX + 9} ${HY + 15}`} fill="none" strokeWidth={3.5} />
        ) : (
          <path d={`M ${HX - 7} ${HY + 17} L ${HX + 7} ${HY + 17}`} fill="none" strokeWidth={3.5} />
        )}
        {/* grandpa's white goatee */}
        {age === "elder" && gender !== "f" ? <path d={`M ${HX - 6} ${HY + 24} Q ${HX} ${HY + 27} ${HX + 6} ${HY + 24} C ${HX + 6} ${HY + 34} ${HX + 3} ${HY + 41} ${HX} ${HY + 44} C ${HX - 3} ${HY + 41} ${HX - 6} ${HY + 34} ${HX - 6} ${HY + 24} Z`} fill="#F3F4F6" stroke="#9CA3AF" strokeWidth={1.8} /> : null}
      </g>
    );
    const jolt = Math.sin(f * 0.45) * 1.1; // subtle tremble after jolt awake (no harsh jitter)
    const sitUp = (
      <g transform={shock ? `translate(${jolt} 0)` : undefined}>
        {/* upper body risen from the pillow */}
        <path d="M -98 -122 Q -76 -138 -54 -122 L -28 -56 L -98 -56 Z" fill={SLEEVE} strokeWidth={4} />
        <g transform="translate(24 -66)">{face}</g>
        {/* blanket still over the legs */}
        <path d="M -64 -70 Q -40 -86 -4 -84 Q 52 -80 98 -76 Q 122 -86 142 -74 Q 160 -62 162 -52 L -74 -50 Z" fill="#7C3F3F" strokeWidth={4} />
        {/* both hands clutch the blanket up to the chest */}
        {[
          "M -92 -112 Q -94 -80 -62 -80",
          "M -60 -112 Q -34 -96 -44 -78",
        ].map((d) => (
          <g key={d}>
            <path d={d} fill="none" stroke={LIMB_OUTLINE} strokeWidth={16} />
            <path d={d} fill="none" stroke={SLEEVE} strokeWidth={11} />
          </g>
        ))}
        <circle cx={-61} cy={-80} r={9} fill={SKIN} strokeWidth={3} />
        <circle cx={-44} cy={-78} r={9} fill={SKIN} strokeWidth={3} />
        {/* cold sweat */}
        {shock ? <path d="M -38 -176 q 7 11 0 15 q -7 -4 0 -15 Z" fill="#BFE3F5" strokeWidth={2} /> : null}
      </g>
    );
    if (pose === "lie_ground") {
      // A body lying on the ground — matched 1:1 to standing character proportions (~230px total length, r=40 head, 72px torso, 74px legs)
      const limb = (d: string, fill: string) => (
        <>
          <path d={d} fill="none" stroke={LIMB_OUTLINE} strokeWidth={19} />
          <path d={d} fill="none" stroke={fill} strokeWidth={13} />
        </>
      );
      return (
        <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${dir * scale * ageK} ${scale * ageK})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={LIMB_OUTLINE}>
          <ellipse cx={6} cy={2} rx={118} ry={14} fill="rgba(15, 23, 42, 0.32)" stroke="none" />
          {limb("M 22 -30 Q 58 -34 94 -14", PANTS_C)}
          {limb("M 22 -20 Q 60 -10 100 -8", PANTS_C)}
          <circle cx={100} cy={-15} r={9.5} fill={SKIN} strokeWidth={3.2} />
          <circle cx={109} cy={-7} r={9.5} fill={SKIN} strokeWidth={3.2} />
          <path d="M -44 -48 Q -8 -58 28 -44 Q 36 -26 26 -10 Q -8 -4 -44 -12 Q -52 -30 -44 -48 Z" fill={SLEEVE} strokeWidth={4} />
          {limb("M -32 -36 Q -4 -6 22 -8", SLEEVE)}
          <circle cx={26} cy={-8} r={9} fill={SKIN} strokeWidth={3} />
          {face}
        </g>
      );
    }
    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round" stroke={LIMB_OUTLINE}>
        <ellipse cx={0} cy={6} rx={186} ry={14} fill="rgba(15, 23, 42, 0.35)" stroke="none" />
        {/* a wooden village bed matched to cast scale so the sleeper's head & face stay 100% clear and visible */}
        {[-168, -118, 122, 152].map((lx) => <rect key={lx} x={lx} y={-62} width={15} height={64} rx={4} fill="#5A3720" strokeWidth={4} />)}
        <g transform="translate(0 -36)">
        <path d="M -182 4 L -182 -118 Q -182 -144 -165 -150 Q -154 -160 -144 -150 Q -132 -144 -132 -118 L -132 4 Z" fill="#6B4226" strokeWidth={4} />
        <rect x={-172} y={-122} width={30} height={44} rx={6} fill="#5A3720" strokeWidth={3} />
        <path d="M -164 -110 q 7 -9 14 0 q -7 9 -14 0 Z" fill="#8B5A2B" strokeWidth={2} />
        <path d="M 150 4 L 150 -76 Q 150 -92 164 -94 Q 178 -92 178 -76 L 178 4 Z" fill="#6B4226" strokeWidth={4} />
        <rect x={-170} y={-46} width={332} height={24} rx={6} fill="#8B5A2B" strokeWidth={4} />
        <path d="M -144 -34 H 134" stroke="#5A3720" strokeWidth={3} />
        <rect x={-160} y={-62} width={320} height={18} rx={7} fill="#C9A66B" strokeWidth={3.5} />
        <ellipse cx={-106} cy={-70} rx={44} ry={17} fill="#E8E2D0" strokeWidth={3.5} />
        {/* the sleeper: head on the pillow clearly visible above the blanket, rising gently with the breath */}
        <g transform={ageK !== 1 ? `translate(-106 -62) scale(${ageK}) translate(106 62)` : undefined}>
          {upright ? sitUp : (
            <>
              {face}
              <path d={`M -72 -62 Q -56 ${-102 - breath} -10 ${-94 - breath} Q 44 ${-88 - breath} 96 -80 Q 118 -90 138 -76 Q 156 -64 158 -52 L -74 -50 Z`} fill="#7C3F3F" strokeWidth={4} />
              <path d={`M -54 -66 Q -38 ${-90 - breath} -18 ${-82 - breath}`} fill="none" stroke="#A86060" strokeWidth={5} />
              <circle cx={-40} cy={-70} r={9} fill={SKIN} strokeWidth={3} />
              {/* a baby asleep on / clinging to the sleeper's chest, its head by the sleeper's face */}
              {prop === "baby" || prop === "baby_sleep" ? (
                <g transform={`translate(-6 ${(-108 - breath).toFixed(2)}) scale(-1 1) rotate(-6)`}>
                  <path d="M -50 2 Q -46 -20 -8 -22 L 22 -20 Q 34 2 20 20 Q -18 28 -42 17 Q -54 12 -50 2 Z" fill="#F3E3C3" strokeWidth={3} />
                  <path d="M -34 -15 Q -22 4 -30 20 M -12 -20 Q 4 2 -6 24" fill="none" stroke="#C9AE7C" strokeWidth={2.4} />
                  <circle cx={28} cy={-6} r={21} fill="#F3E3C3" strokeWidth={3} />
                  <circle cx={30} cy={-5} r={15} fill="#F3EDE4" strokeWidth={2.2} />
                  {prop === "baby_sleep" || f % 96 < 5 ? (
                    <path d="M 21 -6 q 3.5 3 7 0 M 33 -6 q 3.5 3 7 0" fill="none" strokeWidth={2.2} />
                  ) : (
                    <g fill="#111827" stroke="none">
                      <ellipse cx={25} cy={-7} rx={2.7} ry={3.6} />
                      <ellipse cx={36} cy={-7} rx={2.7} ry={3.6} />
                    </g>
                  )}
                  <ellipse cx={30.5} cy={2} rx={2.6} ry={1.8 + Math.sin(f * 0.09) * 0.6} fill="#8C3A3F" stroke="none" />
                </g>
              ) : null}
            </>
          )}
        </g>
        </g>
      </g>
    );
  }

  if (pose === "kneel_back") {
    // Calm, reverent knelt bow seen from behind (gentle slow breathing sway — NO frantic 2s bowing loop!)
    const p = 0.62 + Math.sin(f * 0.028 + seed) * 0.06;
    const mix = (a: number, b: number) => a + (b - a) * p;
    const hair = age === "elder" ? "#D1D5DB" : "#17120F";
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
        <path d={arm(sd)} fill="none" stroke={LIMB_OUTLINE} strokeWidth={16} />
        <path d={arm(sd)} fill="none" stroke={SLEEVE} strokeWidth={11} />
        <circle cx={sd * handX} cy={handY} r={mix(0, 8)} fill={SKIN} stroke={LIMB_OUTLINE} strokeWidth={mix(0, 3)} />
      </g>
    ));
    const ears = (
      <>
        {[-1, 1].map((sd) => (
          <ellipse key={sd} cx={sd * 42} cy={6} rx={7} ry={10} fill={SKIN} stroke={LIMB_OUTLINE} strokeWidth={3} />
        ))}
      </>
    );
    // the same hair as seen from the front: ba chỏm is a shaved head with three tufts, not a dark ball of hair
    const head = extraHair ? (
      <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
        <circle cx={0} cy={0} r={42} fill={SKIN} stroke={LIMB_OUTLINE} strokeWidth={4} />
        {hairBack(extraHair, hairCtx(false), ((shoulderY - headY) * 42) / headR, ears)}
      </g>
    ) : (
      <g>
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>{ears}</g>
        <circle cx={0} cy={headY} r={headR} fill={hair} stroke={LIMB_OUTLINE} strokeWidth={3.6} />
        {gender === "f" ? (
          <circle cx={0} cy={headY - headR * 0.2} r={headR * 0.42} fill={hair} stroke="#4A3A30" strokeWidth={2.4} />
        ) : age === "child" ? (
          <path d={`M -7 ${headY - headR + 2} q 5 -18 14 -12 q -4 3 -2 12 Z`} fill={hair} stroke={LIMB_OUTLINE} strokeWidth={2.4} />
        ) : null}
      </g>
    );
    // headwear seen from behind (the head is drawn on its own here, so the hat must be too)
    const hatBack =
      hat === "khan_dong" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -42 -12 Q -44 -48 0 -50 Q 44 -48 42 -12 Q 0 -4 -42 -12 Z" fill="#1F2430" stroke={LIMB_OUTLINE} strokeWidth={3.4} />
          <path d="M -40 -22 Q 0 -14 40 -22 M -38 -33 Q 0 -26 38 -33 M -30 -43 Q 0 -38 30 -43" fill="none" stroke="#3A4152" strokeWidth={2.4} />
        </g>
      ) : hat === "non_la" || hat === "non_la_back" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -70 -6 L 0 -70 L 70 -6 Q 0 6 -70 -6 Z" fill="#E8C77A" stroke={LIMB_OUTLINE} strokeWidth={3.4} />
          <path d="M -40 -30 L 40 -30 M -20 -50 L 20 -50" stroke="#C9A24E" strokeWidth={2.4} />
        </g>
      ) : hat === "scholar" || hat === "official" ? (
        <g transform={`translate(0 ${headY}) scale(${headR / 42})`}>
          <path d="M -40 -14 Q -42 -52 0 -54 Q 42 -52 40 -14 Z" fill="#111827" stroke={LIMB_OUTLINE} strokeWidth={3.4} />
          {hat === "official" ? <path d="M -40 -26 L -78 -34 M 40 -26 L 78 -34" stroke="#111827" strokeWidth={9} strokeLinecap="round" /> : null}
        </g>
      ) : null;
    const torso = (
      <path
        d={`M -30 -34 C -40 ${mix(-70, -52)}, ${-shoulderW - 6} ${shoulderY + 14}, ${-shoulderW} ${shoulderY} Q 0 ${shoulderY - mix(10, 26)} ${shoulderW} ${shoulderY} C ${shoulderW + 6} ${shoulderY + 14}, 40 ${mix(-70, -52)}, 30 -34 Z`}
        fill={SLEEVE}
        stroke={LIMB_OUTLINE}
        strokeWidth={3.6}
      />
    );
    return (
      <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale * (look ? AGE_SCALE[age] : 1)})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx={0} cy={4} rx={mix(50, 62)} ry={10} fill="rgba(15, 23, 42, 0.35)" />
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
        <path d="M -42 -4 C -50 -30, -30 -44, 0 -40 C 30 -44, 50 -30, 42 -4 Q 0 -16 -42 -4 Z" fill={PANTS_C} stroke={LIMB_OUTLINE} strokeWidth={3.6} />
        <path d="M 0 -38 L 0 -14" stroke={LIMB_OUTLINE} strokeWidth={2.4} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 21} -3)`}>
            <path d="M -13 2 C -14 -4, -7 -8, 0 -8 C 7 -8, 14 -4, 13 2 Q 0 6, -13 2 Z" fill={ghost ? "#DCE5EF" : /^ao_|royal_robe/.test(outfit) ? "#4B3626" : "#334155"} stroke={LIMB_OUTLINE} strokeWidth={3.2} />
            <path d="M -11 2 Q 0 5.5, 11 2" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.6} />
          </g>
        ))}
      </g>
    );
  }

  // Outfit-matched footwear palette & anatomical cartoon shoe renderer (replaces plain white oval blobs)
  const shoeTheme = (() => {
    if (ghost) return {upper: "#DAE3EE", sole: "#94A3B8", accent: "#F8FAFC", style: "slipper" as const};
    if (outfit === "ao_tang") return {upper: "#CFC6B6", sole: "#8C8272", accent: "#E7E1D5", style: "slipper" as const};
    if (outfit === "ao_dai") return {upper: "#332824", sole: "#191311", accent: "#B89B7C", style: "flat" as const};
    if (/^ao_|royal_robe/.test(outfit)) return {upper: "#4B3626", sole: "#241911", accent: "#8E6E52", style: "slipper" as const};
    if (outfit === "suit" || outfit === "uniform") return {upper: "#232B38", sole: "#0F141D", accent: "#64748B", style: "dress" as const};
    return {
      upper: eerie ? "#4B5563" : "#3B5373",
      sole: "#F1F5F9",
      accent: "#CBD5E1",
      style: "sneaker" as const,
    };
  })();
  const renderShoe = (
    fx: number,
    fy: number,
    footO: {cx: number; cy: number; rot: number; flat: boolean} | null,
    pitch: number,
    isFrontFoot: boolean,
  ) => {
    const strokeC = LIMB_OUTLINE;
    // 1. Kneeling or flat-tucked instep
    if (isKneel || (footO?.flat && !frontal)) {
      const cx = isKneel ? fx - 4 : footO!.cx;
      const cy = isKneel ? fy + 1 : footO!.cy;
      return (
        <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
          <path d="M -11.5 2.4 C -12 -2.2, -5.5 -4.6, 2.5 -4.2 C 8.5 -3.8, 12.2 -1.2, 11.4 3.2 Q 0 5.4, -11.5 2.4 Z" fill={shoeTheme.upper} stroke={strokeC} strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M -10 2.6 Q 0 5.0, 10.2 3.0" fill="none" stroke={shoeTheme.sole} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      );
    }
    // 2. Front / Back symmetric view (rounded toe-box facing camera, slight natural stance angle)
    if (frontal) {
      const cx = footO ? footO.cx : fx + (isFrontFoot ? 2 : -2);
      const cy = (footO ? footO.cy : fy + 1) + 1.5;
      const toeOut = isFrontFoot ? 6 : -6;
      return (
        <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${toeOut})`}>
          <path d="M -10.5 3.6 C -11 -1.6, -6.5 -5.2, 0 -5.4 C 6.5 -5.2, 11 -1.6, 10.5 3.6 Q 0 6.2, -10.5 3.6 Z" fill={shoeTheme.upper} stroke={strokeC} strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M -9.5 3.4 Q 0 5.6, 9.5 3.4" fill="none" stroke={shoeTheme.sole} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M -4 -2.2 Q 0 -3.4, 4 -2.2" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      );
    }
    // 3. Side profile sculpted shoe / traditional Vietnamese slipper pointing forward (+X)
    const ax = footO ? footO.cx - (isFrontFoot ? 6 : 5) : fx;
    const ay = footO ? footO.cy - 2 : fy;
    const rot = footO ? footO.rot : pitch;
    const sc = isFrontFoot ? 1.03 : 0.96;
    const shoeD =
      "M -9.5 4.6 C -10.4 1.4, -9.4 -3.4, -6.2 -5.0 Q -0.8 -6.0, 4.8 -3.0 C 9.8 -0.8, 15.6 0.0, 16.6 3.6 Q 16.8 6.4, 12.6 6.4 L -7.0 6.4 Q -9.8 6.4, -9.5 4.6 Z";
    const soleD =
      "M -9.0 4.0 L 16.0 4.0 Q 16.2 6.3, 12.6 6.3 L -7.0 6.3 Q -9.4 6.3, -9.0 4.0 Z";
    return (
      <g transform={`translate(${ax.toFixed(1)} ${ay.toFixed(1)})${rot ? ` rotate(${rot.toFixed(1)} 4 3)` : ""} scale(${sc})`}>
        {/* Main sculpted shoe upper */}
        <path d={shoeD} fill={shoeTheme.upper} stroke={strokeC} strokeWidth={3.2} strokeLinejoin="round" />
        {/* Grounded flat outsole */}
        <path d={soleD} fill={shoeTheme.sole} stroke={strokeC} strokeWidth={2.0} strokeLinejoin="round" />
        {/* Style detail: traditional vamp strap / sneaker laces / dress sheen */}
        {shoeTheme.style === "slipper" ? (
          <path d="M -2.2 -4.2 Q 3.2 -1.6, 5.4 3.6" fill="none" stroke={shoeTheme.accent} strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
        ) : shoeTheme.style === "sneaker" ? (
          <>
            <path d="M 10.6 0.6 Q 13.8 1.5, 15.2 3.8 L 10.8 3.8 Z" fill={shoeTheme.sole} opacity={0.85} />
            <path d="M 1.4 -3.2 L 4.0 -1.6 M 4.8 -2.0 L 7.4 -0.4" stroke={shoeTheme.accent} strokeWidth={1.7} strokeLinecap="round" />
          </>
        ) : (
          <path d="M -4.2 -3.4 Q 1.0 -1.2, 6.2 -1.2" fill="none" stroke={shoeTheme.accent} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} />
        )}
        {/* Soft upper arch highlight */}
        <path d="M 2.0 -1.8 Q 8.2 -0.2, 12.8 1.8" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1.6} strokeLinecap="round" />
      </g>
    );
  };

  // motion clips: the foot sits at a right angle to the shin (toes forward); kneeling → the foot lies flat behind
  const footOval = (knee: [number, number] | undefined, fx: number, fy: number, off: number) => {
    if (frontal) return {cx: fx + Math.sign(fx || 1) * 4, cy: fy + 1, rot: 0, flat: true};
    if (!customRig?.joints || !knee) return null;
    const dx = fx - knee[0];
    const dy = fy - knee[1];
    const l = Math.hypot(dx, dy) || 1;
    if (knee[1] > -14 && dx < 0) return {cx: fx - 4, cy: fy - 3, rot: 0, flat: true}; // kneeling: instep down, behind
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
  // back view: long-haired women's hair is drawn AFTER the arms (it falls over the shoulders and upper arms)
  const longBackHair = view === "back" && (extraHair ? extraHair === "long" : gender === "f" && age !== "elder" && age !== "child");
          const backHair = view !== "back" ? null : (() => {
    // seen from behind (picture-book style). Same colours as the front hair.
    const grey = age === "elder";
    const f = gender === "f";
    const hairC = grey ? (f ? "#E5E7EB" : "#D1D5DB") : (!f && age !== "child") || (f && age === "child") ? "#111827" : "#2A1D17";
    const lineC = grey ? "#6B7280" : "#0B0F17";
    const strand = grey ? "#B8BDC4" : hairC === "#111827" ? "#2B3442" : "#4A3A30";
    const ears = (
      <>
        <ellipse cx={-42} cy={6} rx={7} ry={10} fill={color} stroke="#111827" strokeWidth={2.6} />
        <ellipse cx={42} cy={6} rx={7} ry={10} fill={color} stroke="#111827" strokeWidth={2.6} />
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
          // grandma: grey hair combed smoothly back into a round bun low on the back of the head
          <>
            {ears}
            <path d="M -44 2 C -48 -40, -24 -51, 0 -51 C 24 -51, 48 -40, 44 2 Q 40 24 0 28 Q -40 24 -44 2 Z" fill={hairC} stroke={lineC} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -34 -22 Q -18 -6 -8 8 M 0 -46 L 0 4 M 34 -22 Q 18 -6 8 8 M -22 -40 Q -10 -16 -4 4 M 22 -40 Q 10 -16 4 4" fill="none" stroke={strand} strokeWidth={2} strokeLinecap="round" />
            <circle cx={0} cy={14} r={15} fill={hairC} stroke={lineC} strokeWidth={2.8} />
            <path d="M -10 8 Q 0 4 10 8" fill="none" stroke={strand} strokeWidth={2} />
          </>
        ) : grey ? (
          // grandpa: short thin grey hair, clean nape, ears showing
          <>
            {ears}
            <path d="M -43 2 C -44 -38, -24 -45, 0 -45 C 24 -45, 44 -38, 43 2 Q 40 20 28 24 Q 0 29 -28 24 Q -40 20 -43 2 Z" fill={hairC} stroke={lineC} strokeWidth={2.6} strokeLinejoin="round" />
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

  // motion clips bend the back: draw the torso upright (same spine length) and rotate it about the hip
  const spineLen = Math.hypot(shX, shY - hipY);
  const torsoRot = customRig?.joints ? (Math.atan2(shX, hipY - shY) * 180) / Math.PI : 0;
  const torsoUp: [number, number] = customRig?.joints ? [0, hipY - spineLen] : [shX, shY];
  // bowing deeply (motion clips): the head tucks onto the shoulders, and a front arm drawn over it would cross the
  // face like a hand over the mouth — draw that arm under the head instead
  const armUnderHead = !!customRig?.joints && Math.abs(torsoRot) > 22;
  // Kneeling / bowing / sitting on the floor (motion clips): a robe or long skirt is ONE piece — it leaves the waist
  // along the leaning back and falls over the folded legs to the floor, instead of hanging as if standing.
  const drape = (() => {
    if (!customRig?.joints || !(Math.abs(torsoRot) > 12 || hipY > -62)) return null;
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
  const backArm = (
    <>
        <path
          d={`M ${armRootL[0]} ${armRootL[1]} Q ${lElbow[0]} ${lElbow[1]} ${lHand[0]} ${lHand[1]}`}
          stroke={LIMB_OUTLINE}
          strokeWidth={look ? 16 : 6}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${armRootL[0]} ${armRootL[1]} Q ${lElbow[0]} ${lElbow[1]} ${lHand[0]} ${lHand[1]}`}
          stroke={SLEEVE_BACK}
          strokeWidth={look ? 12 : 0}
          strokeLinecap="round"
          fill="none"
        />
        {look ? (
          <circle cx={lHand[0]} cy={lHand[1]} r={9} fill={color} stroke={LIMB_OUTLINE} strokeWidth={3.5} />
        ) : (
          <CartoonHand x={lHand[0]} y={lHand[1]} angle={lHandAngle} gesture={lGesture} />
        )}
    </>
  );
  const frontArm = (
    <>
      <path d={`M ${armRootR[0]} ${armRootR[1]} Q ${rElbow[0]} ${rElbow[1]} ${rHand[0]} ${rHand[1]}`} stroke={LIMB_OUTLINE} strokeWidth={look ? 16 : 6} strokeLinecap="round" fill="none" />
      <path d={`M ${armRootR[0]} ${armRootR[1]} Q ${rElbow[0]} ${rElbow[1]} ${rHand[0]} ${rHand[1]}`} stroke={SLEEVE} strokeWidth={look ? 12 : 0} strokeLinecap="round" fill="none" />
    </>
  );
  return (
    <g
      transform={`translate(${Math.round(x)} ${Math.round(y - (ghost ? 14 + Math.sin(f * 0.05 + seed) * 5 : 0))}) scale(${scale * (look ? AGE_SCALE[age] : 1)})${look && age === "elder" ? " rotate(5)" : ""}`}
      opacity={(opacity ?? 1) * (ghost ? 0.62 : 1)}
      style={ghost ? {filter: "drop-shadow(0 0 10px rgba(190,215,255,0.85)) drop-shadow(0 0 26px rgba(150,185,235,0.5))"} : undefined}
      textRendering="geometricPrecision"
    >
      {/* Soft Ground Contact Shadow (like reference images) */}
      <ellipse cx={0} cy={5} rx={44} ry={9} fill="rgba(15, 23, 42, 0.28)" />

      {/* Character Body & Head (flipped horizontally when facing left) */}
      <g transform={`scale(${dir} 1)`} strokeLinecap="round" strokeLinejoin="round">
        {/* Grounded traditional wooden chair (fixed solidly to floor — zero bounce!) */}
        {isChairSit && (() => {
          const cy = -48;
          return (
            <g>
              {/* Slightly canted comfortable wooden backrest post & contoured double slats */}
              <path d={`M -34 ${cy + 5} L -37 ${cy - 62} Q -37 ${cy - 66} -32 ${cy - 66} L -26 ${cy - 66} L -24 ${cy + 5} Z`} fill={look ? "#5A3720" : "#B45309"} stroke="#111827" strokeWidth={2.8} strokeLinejoin="round" />
              <rect x={-38} y={cy - 63} width={23} height={11} rx={3} fill={look ? "#7A4A2A" : "#D97706"} stroke="#111827" strokeWidth={2.6} />
              <line x1={-34} y1={cy - 60} x2={-19} y2={cy - 60} stroke="rgba(255,235,205,0.28)" strokeWidth={1.6} />
              <rect x={-35} y={cy - 38} width={19} height={9} rx={2.5} fill={look ? "#7A4A2A" : "#D97706"} stroke="#111827" strokeWidth={2.4} />
              {/* Solid wooden seat plank with subtle bevel highlight */}
              <rect x={-35} y={cy + 1} width={66} height={11} rx={4} fill={look ? "#7A4A2A" : "#F59E0B"} stroke="#111827" strokeWidth={2.8} />
              <line x1={-30} y1={cy + 4} x2={26} y2={cy + 4} stroke="rgba(255,235,205,0.3)" strokeWidth={1.8} />
              {/* Grounded sturdy legs + crossbar stretcher touching floor cleanly at y = 0 */}
              <rect x={-30} y={cy + 12} width={8} height={37} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke="#111827" strokeWidth={2.6} />
              <rect x={17} y={cy + 12} width={8} height={37} rx={2} fill={look ? "#4E2F1B" : "#92400E"} stroke="#111827" strokeWidth={2.6} />
              <rect x={-24} y={cy + 27} width={45} height={6} rx={2} fill={look ? "#5A3720" : "#B45309"} stroke="#111827" strokeWidth={2.2} />
            </g>
          );
        })()}

        {/* Back Leg (anatomical curved-knee L-bend when seated on chair, crisp bend when kneeling) */}
        {(() => {
          const backLegD = isKneel
            ? `M ${legRootL[0]} ${legRootL[1]} L ${lKneeX} ${lKneeY} L ${lFootX} ${lFootY}`
            : isChairSit && view !== "back"
              ? `M ${legRootL[0]} ${legRootL[1]} L 21 ${legRootL[1] + 1} Q 34 ${legRootL[1] + 1} 34 ${legRootL[1] + 13} L ${lFootX} ${lFootY}`
              : `M ${legRootL[0]} ${legRootL[1]} Q ${lKneeX} ${lKneeY} ${lFootX} ${lFootY}`;
          const frontLegD = isKneel
            ? `M ${legRootR[0]} ${legRootR[1]} L ${rKneeX} ${rKneeY} L ${rFootX} ${rFootY}`
            : isChairSit && view !== "back"
              ? `M ${legRootR[0]} ${legRootR[1]} L 26 ${legRootR[1] + 2} Q 40 ${legRootR[1] + 2} 41 ${legRootR[1] + 14} L ${rFootX} ${rFootY}`
              : `M ${legRootR[0]} ${legRootR[1]} Q ${rKneeX} ${rKneeY} ${rFootX} ${rFootY}`;
          return (
            <>
              <path d={backLegD} stroke={LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 21 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={backLegD} stroke={look ? (bottom === "trousers" ? PANTS_C : SKIN) : LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 16.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {bottom === "shorts" ? (
                <path d={shortsPath(legRootL, [lKneeX, lKneeY], [lFootX, lFootY])} stroke={PANTS_C} strokeWidth={17} strokeLinecap="butt" fill="none" />
              ) : null}
              {(bottom as string) === "shorts" || (look && (bottom as string) === "trousers") ? (
                <>
                  {/* Front leg of shorts / trousers: under the shirt, so its rounded top never pokes over the hem */}
                  <path d={frontLegD} stroke={LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 21 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d={frontLegD} stroke={look ? (bottom === "trousers" ? PANTS_C : SKIN) : LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 16.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  {bottom === "shorts" ? (
                    <path d={shortsPath(legRootR, [rKneeX, rKneeY], [rFootX, rFootY])} stroke={PANTS_C} strokeWidth={17} strokeLinecap="butt" fill="none" />
                  ) : null}
                </>
              ) : null}
            </>
          );
        })()}
        {/* Back Foot (anatomical shoe / traditional Vietnamese slipper with Cycloid pitch) */}
        {renderShoe(lFootX, lFootY, lFootO, lFootPitch, false)}


        {/* long straight hair falls BEHIND the body (drawn before the torso), only its ends show past the shoulders */}
        {view !== "back" && extraHair === "long" && (
          <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>
            <g transform={`translate(${headX} ${headY})`}>{hairFront("long", hairCtx(view === "side"))[0]}</g>
          </g>
        )}
        {armsInFront && backArm}
        {armsInFront && frontArm}
        {satchel && (
          <g stroke="#111827" strokeWidth={3} strokeLinejoin="round">
            <rect x={-48} y={hipY - 20} width={28} height={26} rx={5} fill="#8B5A2B" />
            <path d={`M -48 ${hipY - 9} h 28`} />
          </g>
        )}
        {/* Plump Marshmallow / Bean Torso with 3D Cel-Shading & Role Outfit (`StickOutfit`) — ROBES drawn as ONE continuous unified silhouette with ZERO waist pinch or seam! */}
        <g transform={torsoRot ? `rotate(${torsoRot.toFixed(2)} 0 ${hipY})` : undefined}>
        {((shX: number, shY: number) => {
          const torsoClipId = `torso-clip-${seed}-${Math.round(x)}-${Math.round(y)}`;
          const isUnifiedRobe = ROBES.has(outfit) && !isSeated && !drape;
          const isSeatedRobe = ROBES.has(outfit) && isChairSit && view !== "back";
          const robeHem = hipY * (outfit === "ao_dai" ? 0.28 : 0.26);
          const robeSw = Math.sin(f * 0.065 + seed) * 1.8;
          const hemW = outfit === "ao_dai" ? 25 : 27;
          const torsoD = isUnifiedRobe
            ? `M ${shX - 15} ${shY}
                C ${shX - 24} ${shY + 26}, ${shX * 0.35 - 23} ${hipY - 8}, ${-22} ${hipY + 8}
                C ${-24} ${(hipY + robeHem) * 0.52}, ${-hemW + robeSw * 0.6} ${robeHem - 12}, ${-hemW + robeSw} ${robeHem}
                Q ${robeSw} ${robeHem + 6}, ${hemW + robeSw} ${robeHem}
                C ${hemW + robeSw * 0.6} ${robeHem - 12}, ${24} ${(hipY + robeHem) * 0.52}, ${22} ${hipY + 8}
                C ${shX * 0.35 + 23} ${hipY - 8}, ${shX + 24} ${shY + 26}, ${shX + 15} ${shY}
                Q ${shX} ${shY - 6}, ${shX - 15} ${shY} Z`
            : isSeatedRobe
              ? `M ${shX - 15} ${shY}
                  C ${shX - 25} ${shY + 24}, -24 ${hipY - 10}, -22 ${hipY + 6}
                  Q -8 ${hipY + 12}, 20 ${hipY + 10}
                  Q 32 ${hipY + 12}, 33 ${hipY + 28}
                  Q 41 ${hipY + 30}, 46 ${hipY + 24}
                  Q 46 ${hipY - 4}, 32 ${hipY - 6}
                  Q 24 ${hipY - 8}, 22 ${hipY - 14}
                  C ${shX * 0.35 + 25} ${hipY - 14}, ${shX + 25} ${shY + 24}, ${shX + 15} ${shY}
                  Q ${shX} ${shY - 6}, ${shX - 15} ${shY} Z`
              : `M ${shX - 15} ${shY}
                  C ${shX - 28} ${shY + 24}, -26 ${hipY - 12}, ${look ? -20 : -16} ${hipY + 6}
                  Q 0 ${hipY + (look ? 9 : 14)}, ${look ? 21 : 18} ${hipY + 6}
                  C 28 ${hipY - 12}, ${shX + 26} ${shY + 24}, ${shX + 15} ${shY}
                  Q ${shX} ${shY - 6}, ${shX - 15} ${shY} Z`;
          const baseTorsoFill = colorKey ? SLEEVE : outfitFill(outfit, seed, color);
          const spineAt = (u: number): [number, number] => [shX * (1 - u), shY + (hipY - shY) * u];
          return (
            <g>
              <defs>
                <clipPath id={torsoClipId}>
                  <path d={torsoD} />
                </clipPath>
              </defs>

              {/* Base Torso Fill */}
              <path d={torsoD} fill={baseTorsoFill} />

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
              </g>
              {/* buttons, pockets, collars… are on the front: a back view shows plain cloth (same colour + pattern) */}
              <g clipPath={`url(#${torsoClipId})`} display={view === "back" ? "none" : undefined}>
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
                    {/* Breast Pocket (tinted smoothly to match any shirt color — never a jarring hardcoded blue square) */}
                    <rect x={spineAt(0.32)[0] + 10} y={shY + 21} width={10} height={12} rx={2} fill="rgba(15, 23, 42, 0.16)" stroke="#111827" strokeWidth={1.8} />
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

                {(outfit === "ao_ba_ba" || outfit === "ao_the") && (
                  <g>
                    {/* round collarless neck + spine-aligned front seam & neat cloth-knot buttons */}
                    <path d={`M ${shX - 8} ${shY - 1} Q ${shX + 5} ${shY + 9} ${shX + 18} ${shY - 1}`} fill="none" stroke="rgba(0,0,0,0.42)" strokeWidth={2.6} />
                    <line x1={spineAt(0.14)[0] + 5} y1={spineAt(0.14)[1]} x2={spineAt(0.88)[0] + 4} y2={spineAt(0.88)[1]} stroke="rgba(0,0,0,0.16)" strokeWidth={2} strokeLinecap="round" />
                    {[0.24, 0.48, 0.72].map((u) => {
                      const [bx, by] = spineAt(u);
                      return <circle key={u} cx={bx + 5} cy={by} r={2.2} fill="rgba(255,255,255,0.62)" stroke="#111827" strokeWidth={1.2} />;
                    })}
                    {/* two subtle hip pockets of the áo bà ba */}
                    {outfit === "ao_ba_ba" && !look ? (
                      <>
                        <rect x={-22} y={hipY - 30} width={14} height={12} rx={2} fill="rgba(0,0,0,0.18)" stroke="#111827" strokeWidth={1.6} />
                        <rect x={12} y={hipY - 30} width={14} height={12} rx={2} fill="rgba(0,0,0,0.18)" stroke="#111827" strokeWidth={1.6} />
                      </>
                    ) : null}
                  </g>
                )}

                {outfit === "ao_tang" && (
                  <g>
                    {/* crossed collar + single clean straw-rope belt (dây chuối) */}
                    <path d={`M ${shX - 10} ${shY} L ${shX + 12} ${shY + 30} M ${shX + 22} ${shY} L ${shX + 6} ${shY + 18}`} stroke="rgba(0,0,0,0.25)" strokeWidth={2.2} fill="none" />
                    {!drape && (
                      <>
                        <path d={`M -25 ${hipY - 6} Q 0 ${hipY} 25 ${hipY - 6}`} stroke="#B8A57A" strokeWidth={4.2} fill="none" strokeLinecap="round" />
                        <path d={`M 8 ${hipY - 4} l -3 17 M 12 ${hipY - 4} l 4 16`} stroke="#B8A57A" strokeWidth={3} strokeLinecap="round" />
                      </>
                    )}
                  </g>
                )}
                {outfit === "ao_thay_cung" && (
                  <g>
                    {/* gold collar band down the front + single clean gold sash & dangling tails */}
                    <path d={`M ${shX - 10} ${shY} L ${shX + 8} ${shY + 34} L ${shX + 24} ${shY}`} stroke="#C9A646" strokeWidth={4.5} fill="none" strokeLinejoin="round" />
                    {!drape && (
                      <>
                        <rect x={-25} y={hipY - 12} width={50} height={8.5} rx={2} fill="#C9A646" stroke="#111827" strokeWidth={1.5} />
                        {isUnifiedRobe && (
                          <path d={`M -2 ${hipY - 4} l -2 ${(robeHem - hipY) * 0.65} M 6 ${hipY - 4} l 3 ${(robeHem - hipY) * 0.62}`} stroke="#C9A646" strokeWidth={4} strokeLinecap="round" />
                        )}
                      </>
                    )}
                  </g>
                )}
                {outfit === "ao_nau_song" && (
                  <g>
                    {/* neat wrap-over diagonal collar of traditional Vietnamese áo nâu sòng + subtle fold */}
                    <path d={`M ${shX - 8} ${shY} Q ${spineAt(0.28)[0] + 6} ${shY + 22} ${spineAt(0.55)[0] + 18} ${shY + 38}`} stroke="rgba(0,0,0,0.32)" strokeWidth={3} fill="none" strokeLinecap="round" />
                    <path d={`M ${shX + 18} ${shY} Q ${spineAt(0.18)[0] + 12} ${shY + 10} ${spineAt(0.28)[0] + 8} ${shY + 18}`} stroke="rgba(0,0,0,0.3)" strokeWidth={2.8} fill="none" strokeLinecap="round" />
                    {isUnifiedRobe && (
                      <path d={`M 5 ${hipY + 8} Q ${5 + robeSw * 0.4} ${(hipY + robeHem) * 0.5} ${6 + robeSw * 0.8} ${robeHem - 2}`} stroke="rgba(0,0,0,0.16)" strokeWidth={2} strokeLinecap="round" fill="none" />
                    )}
                  </g>
                )}
                {outfit === "ao_va" && (
                  <g>
                    {/* spine-aligned sewn-on peasant patches */}
                    <rect x={spineAt(0.32)[0] - 18} y={shY + 20} width={15} height={13} rx={2} fill="#A89A7C" stroke="#3F3A33" strokeWidth={1.6} strokeDasharray="3 2" transform={`rotate(-7 ${spineAt(0.32)[0] - 10} ${shY + 26})`} />
                    <rect x={spineAt(0.68)[0] + 6} y={hipY - 28} width={16} height={12} rx={2} fill="#5E6B5A" stroke="#3F3A33" strokeWidth={1.6} strokeDasharray="3 2" transform={`rotate(6 ${spineAt(0.68)[0] + 14} ${hipY - 22})`} />
                    <path d={`M ${shX - 8} ${shY - 1} Q ${shX + 5} ${shY + 9} ${shX + 18} ${shY - 1}`} fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={2.4} />
                  </g>
                )}
                {outfit === "ao_yem" && (
                  <g>
                    {/* diamond bodice tied at the neck + long skirt waistband */}
                    <path d={`M ${shX - 6} ${shY - 2} L ${shX + 18} ${shY - 2}`} stroke="#8E2F2F" strokeWidth={2.4} />
                    <path d={`M ${shX + 6} ${shY + 2} L ${spineAt(0.45)[0] + 24} ${shY + 30} L ${spineAt(0.95)[0] + 5} ${hipY - 2} L ${spineAt(0.45)[0] - 16} ${shY + 30} Z`} fill="#B5485A" stroke="#111827" strokeWidth={2.2} strokeLinejoin="round" />
                  </g>
                )}

                {outfit === "ao_dai" && (
                  <g>
                    {/* high mandarin collar + graceful diagonal fastening + subtle silk fold */}
                    <rect x={shX - 7} y={shY - 5} width={22} height={8} rx={3} fill="rgba(255,255,255,0.38)" stroke="#111827" strokeWidth={1.8} />
                    <path d={`M ${shX + 12} ${shY + 3} Q ${spineAt(0.28)[0] + 20} ${shY + 18} ${spineAt(0.5)[0] + 19} ${shY + 34}`} fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth={2.2} strokeLinecap="round" />
                    {isUnifiedRobe && (
                      <path d={`M 12 ${hipY + 8} Q ${14 + robeSw * 0.5} ${(hipY + robeHem) * 0.52} ${15 + robeSw} ${robeHem - 2}`} stroke="rgba(0,0,0,0.18)" strokeWidth={1.8} strokeLinecap="round" fill="none" />
                    )}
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
                    {/* Open White Medical Coat Panels over Teal Scrubs */}
                    <rect x={-28} y={shY - 4} width={28} height={90} fill="#FFFFFF" stroke="#111827" strokeWidth={2.5} />
                    <rect x={11} y={shY - 4} width={28} height={90} fill="#FFFFFF" stroke="#111827" strokeWidth={2.5} />
                    {/* Stethoscope around Neck */}
                    <path
                      d={`M ${shX - 6} ${shY + 2} Q ${shX - 8} ${shY + 22} ${shX - 1} ${shY + 26} M ${shX + 13} ${shY + 2} Q ${shX + 16} ${shY + 20} ${shX + 12} ${shY + 26}`}
                      fill="none"
                      stroke="#334155"
                      strokeWidth={3}
                    />
                    <circle cx={shX + 12} cy={shY + 28} r={4.5} fill="#E2E8F0" stroke="#111827" strokeWidth={2.2} />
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

                {customRig?.customOutfitNode}

                {/* Left-edge 3D Cel-Shade Crescent inside the bean torso (skip for continuous long robes so waist blends seamlessly) */}
                {!(isUnifiedRobe || isSeatedRobe) && (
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

              {/* Outer Crisp Bold Cartoon Contour on top of clipped outfit (unified robe draws ONE seamless outline; draped robe omits waist seam) */}
              {ROBES.has(outfit) && !isSeated && drape ? (
                <path
                  d={`M ${look ? -20 : -16} ${hipY + 2}
                      C -26 ${hipY - 12}, ${shX - 28} ${shY + 24}, ${shX - 15} ${shY}
                      Q ${shX} ${shY - 6}, ${shX + 15} ${shY}
                      C ${shX + 26} ${shY + 24}, 28 ${hipY - 12}, ${look ? 21 : 18} ${hipY + 2}`}
                  fill="none"
                  stroke="#1A1423"
                  strokeWidth={4.4}
                  strokeLinecap="round"
                />
              ) : (
                <path d={torsoD} fill="none" stroke="#1A1423" strokeWidth={isUnifiedRobe || isSeatedRobe ? 4.3 : 4.6} strokeLinejoin="round" />
              )}
            </g>
          );
        })(torsoUp[0], torsoUp[1])}
        </g>

        {/* Front Leg (when not already drawn behind shirt) */}
        {!((bottom as string) === "shorts" || (look && (bottom as string) === "trousers")) ? (() => {
          const frontLegD = isKneel
            ? `M ${legRootR[0]} ${legRootR[1]} L ${rKneeX} ${rKneeY} L ${rFootX} ${rFootY}`
            : isChairSit && view !== "back"
              ? `M ${legRootR[0]} ${legRootR[1]} L 26 ${legRootR[1] + 2} Q 40 ${legRootR[1] + 2} 41 ${legRootR[1] + 14} L ${rFootX} ${rFootY}`
              : `M ${legRootR[0]} ${legRootR[1]} Q ${rKneeX} ${rKneeY} ${rFootX} ${rFootY}`;
          return (
            <>
              <path d={frontLegD} stroke={LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 21 : 16) : 6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={frontLegD} stroke={look ? (bottom === "trousers" ? PANTS_C : SKIN) : LIMB_OUTLINE} strokeWidth={look ? (bottom === "trousers" ? 16.5 : 12) : 0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {bottom === "shorts" ? (
                <path d={shortsPath(legRootR, [rKneeX, rKneeY], [rFootX, rFootY])} stroke={PANTS_C} strokeWidth={17} strokeLinecap="butt" fill="none" />
              ) : null}
            </>
          );
        })() : null}
        {/* Front Foot (anatomical shoe / traditional Vietnamese slipper with Cycloid pitch) */}
        {renderShoe(rFootX, rFootY, rFootO, rFootPitch, true)}

        {/* Skirts (per-character silhouette, including smooth draped lap when seated on a chair) */}
        {(bottom === "skirt" || bottom === "long_skirt") && isChairSit && view !== "back" ? (
          <path
            d={`M -20 ${hipY - 3} L 24 ${hipY - 4} Q 42 ${hipY - 4} 45 ${hipY + (bottom === "long_skirt" ? 30 : 18)} Q 35 ${hipY + (bottom === "long_skirt" ? 34 : 22)} 28 ${hipY + (bottom === "long_skirt" ? 28 : 16)} L 24 ${hipY + 8} Q 2 ${hipY + 12} -20 ${hipY + 8} Z`}
            fill={PANTS_C}
            stroke={LIMB_OUTLINE}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : null}
        {(bottom === "skirt" || bottom === "long_skirt") && !isSeated && drape ? (
          <path d={drape.d} fill={PANTS_C} stroke={LIMB_OUTLINE} strokeWidth={3} strokeLinejoin="round" />
        ) : null}
        {(bottom === "skirt" || bottom === "long_skirt") && !isSeated && !drape ? (() => {
          const hem = bottom === "skirt" ? hipY * 0.45 : hipY * 0.12;
          const flare = bottom === "skirt" ? 36 : 40;
          const sway = Math.sin(f * 0.1 + colorSeed) * 2;
          return (
            <g>
              <path
                d={`M -22 ${hipY - 4} L 24 ${hipY - 4} L ${flare + sway} ${hem} Q 2 ${hem + 8} ${-flare + 4 + sway} ${hem} Z`}
                fill={PANTS_C}
                stroke={LIMB_OUTLINE}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              <path d={`M -6 ${hipY + 6} L ${-10 + sway} ${hem - 2} M 10 ${hipY + 6} L ${12 + sway} ${hem - 2}`} stroke="rgba(0,0,0,0.22)" strokeWidth={2} />
            </g>
          );
        })() : null}

        {armUnderHead && backArm}
        {armUnderHead && frontArm}
        {/* Large Expressive Cartoon Head with 3D Crescent Shading & Subtle Nod */}
        <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>
          {/* Women's long hair BEHIND the head: falls to the shoulders without covering the face */}
          {view !== "back" && extraHair && extraHair !== "long" && <g transform={`translate(${headX} ${headY})`}>{hairFront(extraHair, hairCtx(view === "side"))[0]}</g>}
          {look && view !== "back" && hairStyle === "none" && gender === "f" && (age === "adult" || age === "teen") ? (
            <path
              transform={`translate(${headX} ${headY})`}
              d="M -46 -18 Q -52 22 -44 58 Q -32 66 -20 58 L 20 58 Q 32 66 44 58 Q 52 22 46 -18 Q 0 -68 -46 -18 Z"
              fill="#2A1D17"
              stroke="#0B0F17"
              strokeWidth={3}
              strokeLinejoin="round"
            />
          ) : null}
          {/* Base Round Head Circle */}
          <circle cx={headX} cy={headY} r={42} fill={color} stroke="#111827" strokeWidth={4.5} />
          {/* Crescent 3D Shadow along the back/bottom of the head */}
          <path
            d={`M ${headX - 24} ${headY - 32}
                A 39 39 0 0 0 ${headX + 12} ${headY + 37}
                A 37 40 0 0 1 ${headX - 24} ${headY - 32} Z`}
            fill="#CBD5E1"
            opacity={look ? 0.35 : 0.85}
          />
          {/* Re-stroke head outline cleanly on top of shadow */}
          <circle cx={headX} cy={headY} r={42} fill="none" stroke="#111827" strokeWidth={4.5} />

          {view === "back" && !longBackHair && backHair}
          {/* Hair (under any hat) */}
          {view !== "back" && extraHair && <g transform={`translate(${headX} ${headY})`}>{hairFront(extraHair, hairCtx(view === "side"))[1]}</g>}
          {hairStyle === "side_swoop" && (
            <g transform={`translate(${headX} ${headY})`}>
              {/* Black side-swept fringe: thick at the back of the crown, one sharp lock dipping over the forehead */}
              <path
                d="M -38 -19 C -42 -46, 8 -58, 34 -34 Q 42 -26, 42 -15
                   Q 32 -24, 20 -26 L 22 -33 Q 8 -26, -4 -27 L -2 -34
                   Q -16 -26, -28 -22 Q -34 -21, -38 -19 Z"
                fill="#111827"
                stroke="#111827"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {/* Sheen */}
              <path d="M -20 -42 Q -2 -50, 18 -44" fill="none" stroke="#475569" strokeWidth={3} strokeLinecap="round" />
            </g>
          )}

          {/* Age / gender hair when no explicit hair style is set */}
          {look && view !== "back" && (hairStyle === "none" || (extraHair && age === "elder" && gender !== "f")) && (age !== "adult" || gender) && (() => {
            const grey = age === "elder";
            const fill = grey ? "#D1D5DB" : "#111827";
            const f = gender === "f";
            return (
              <g transform={`translate(${headX} ${headY})`}>
                {f && age === "elder" ? (
                  // grandma: white hair combed back + round bun on top, forehead lines
                  <>
                    {/* bun first, so the hair cap overlaps its base (attached at the back of the crown) */}
                    <circle cx={0} cy={-49} r={12} fill="#E5E7EB" stroke="#6B7280" strokeWidth={2.4} />
                    <path d="M -42 -4 C -46 -52, 42 -56, 42 -4 Q 34 -26, 4 -32 Q 0 -27, -4 -32 Q -34 -26, -42 -4 Z" fill="#E5E7EB" stroke="#6B7280" strokeWidth={2.4} strokeLinejoin="round" />

                  </>
                ) : f && age !== "child" ? (
                  // young woman: crown with a side part, small bun on top (long hair is drawn behind the head)
                  <>
                    <circle cx={0} cy={-50} r={12} fill="#2A1D17" stroke="#111827" strokeWidth={2.5} />
                    <rect x={-5} y={-42} width={10} height={4} rx={2} fill="#F472B6" />
                    <path d="M -42 -6 C -46 -52, 38 -58, 43 -8 Q 34 -30, 10 -34 Q 2 -26, -6 -33 Q -28 -30, -42 -6 Z" fill="#2A1D17" stroke="#111827" strokeWidth={2.5} strokeLinejoin="round" />
                  </>
                ) : age === "child" && !f ? (
                  // little boy: short bowl cut + one curl sticking up
                  <>
                    <path d="M -42 -4 C -46 -52, 42 -54, 42 -4 Q 38 -14, 30 -12 L 26 -22 Q 0 -30, -26 -22 L -30 -12 Q -38 -14, -42 -4 Z" fill="#2A1D17" stroke="#111827" strokeWidth={2.5} strokeLinejoin="round" />
                    <path d="M 2 -46 C -4 -60, 12 -64, 10 -54" fill="none" stroke="#111827" strokeWidth={3} strokeLinecap="round" />
                  </>
                ) : grey ? (
                  // grandpa: one clean grey cap, receding at the front (a bald grandpa keeps only his beard)
                  extraHair ? null : <path d="M -42 -4 C -43 -42, 42 -45, 42 -4 Q 37 -24, 24 -30 Q 0 -38, -24 -30 Q -37 -24, -42 -4 Z" fill={fill} stroke="#6B7280" strokeWidth={2.5} strokeLinejoin="round" />
                ) : (
                  // hair cap (black)
                  <path d="M -40 -12 C -44 -50, 40 -54, 41 -12 Q 28 -30, 0 -30 Q -26 -30, -40 -12 Z" fill={fill} stroke="#111827" strokeWidth={2.5} strokeLinejoin="round" />
                )}
                {grey && !f ? (
                  // grandpa (like the reference): short dark moustache right above the mouth + small pointed white goatee
                  // under the chin. The face is 3/4, so the mouth sits at (+15, +21) from the head centre.
                  <>
                    <path d="M 7 28 Q 15 32 23 28 C 23 40, 20 50, 15 54 C 10 50, 7 40, 7 28 Z" transform={look ? (view === "side" ? "translate(-7 0)" : "translate(-15 0)") : undefined} fill="#F3F4F6" stroke="#9CA3AF" strokeWidth={1.8} strokeLinejoin="round" />
                  </>
                ) : null}
                {f && age === "child" ? (
                  // two pigtails
                  <>
                    <path d="M -38 -14 q -18 6 -16 24 q 10 -10 18 -16 z" fill={fill} stroke="#111827" strokeWidth={2.5} />
                    <path d="M 38 -14 q 18 6 16 24 q -10 -10 -18 -16 z" fill={fill} stroke="#111827" strokeWidth={2.5} />
                  </>
                ) : null}
                {grey && !look ? (
                  // wrinkles under the eyes
                  <path d="M -24 14 q 6 4 12 0 M 12 14 q 6 4 12 0" fill="none" stroke="#9CA3AF" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
                ) : null}
              </g>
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

          {hat === "non_la" && (
            <g transform={`translate(${headX} ${headY - 34})`}>
              {/* Authentic wide-brimmed Vietnamese Conical Bamboo Hat (Nón Lá) sitting cleanly above the eyebrows */}
              <path d="M -56 10 Q 0 16 56 10 L 0 -36 Z" fill="#FDE68A" stroke="#111827" strokeWidth={3.6} strokeLinejoin="round" />
              {/* gentle side shading for conical 3D volume */}
              <path d="M -55 10 Q -18 14 0 14 L 0 -34 Z" fill="#B45309" opacity={0.14} />
              {/* horizontal bamboo rings */}
              <path d="M -39 -3 Q 0 2 39 -3" fill="none" stroke="#D97706" strokeWidth={2} />
              <path d="M -23 -16 Q 0 -12 23 -16" fill="none" stroke="#D97706" strokeWidth={2} />
              {/* palm leaf ribs */}
              <line x1={0} y1={-36} x2={-26} y2={12} stroke="#B45309" strokeWidth={1.6} opacity={0.55} />
              <line x1={0} y1={-36} x2={26} y2={12} stroke="#B45309" strokeWidth={1.6} opacity={0.55} />
              <path d="M -56 10 Q 0 16 56 10" fill="none" stroke="#111827" strokeWidth={3.4} strokeLinecap="round" />
            </g>
          )}
          {hat === "non_la_back" && (
            <g>
              <g transform={`translate(${headX - 12} ${headY - 50}) rotate(-18)`}>
                {/* Small conical hat tipped back on the crown */}
                <polygon points="-40,6 0,-26 40,6" fill="#FDE68A" stroke="#111827" strokeWidth={3.5} strokeLinejoin="round" />
                <path d="M -40 6 Q 0 13 40 6" fill="none" stroke="#111827" strokeWidth={3} />
                <line x1={-26} y1={-5} x2={26} y2={-5} stroke="#D97706" strokeWidth={2} />
                <line x1={-13} y1={-15} x2={13} y2={-15} stroke="#D97706" strokeWidth={2} />
                <line x1={0} y1={-26} x2={-18} y2={6} stroke="#B45309" strokeWidth={1.5} opacity={0.6} />
                <line x1={0} y1={-26} x2={18} y2={6} stroke="#B45309" strokeWidth={1.5} opacity={0.6} />
                {/* Shade on the back slope */}
                <polygon points="-40,6 0,-26 -14,6" fill="#B45309" opacity={0.18} />
              </g>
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
            // story body: small solid ink eyes + thin soft brows (no big white sclera, no angry V)
            (() => {
              const ex = [headX + 7, headX + 24];
              const ey = headY - 2;
              const px = (view === "side" ? 2.4 : 0) + pupilShiftX * 0.25;
              const brow = (x: number, side: -1 | 1) => {
                // side -1 = left brow, +1 = right brow; inner end is toward the face centre
                const o = x - 5.5;
                const i2 = x + 5.5;
                const [outerY, innerY, mid] =
                  mood === "shock" || mood === "sad" || pose === "tired"
                    ? [ey - 11, ey - 15, ey - 14] // worried: inner ends raised
                    : mood === "serious"
                      ? [ey - 12, ey - 11.5, ey - 12.5] // level, calm
                      : mood === "confused" || mood === "scheming" || pose === "think"
                        ? side === 1 ? [ey - 16, ey - 15, ey - 18] : [ey - 11.5, ey - 11.5, ey - 12.5]
                        : [ey - 12.5, ey - 12.5, ey - 15]; // soft arch
                const [ax, ay, bx, by] = side === -1 ? [o, outerY, i2, innerY] : [o, innerY, i2, outerY];
                return <path d={`M ${ax} ${ay} Q ${x} ${mid} ${bx} ${by}`} stroke="#1A1423" strokeWidth={2.6} strokeLinecap="round" fill="none" />;
              };
              return (
                <g>
                  {bleedingEyes ? (
                    <>
                      {ex.map((x, idx) => {
                        const drip = ((f * 0.45 + idx * 14 + seed * 7) % 18);
                        return (
                          <g key={x}>
                            {/* Hollow pitch-black sunken eye socket */}
                            <ellipse cx={x} cy={ey + 0.5} rx={5.4} ry={6.8} fill="#07050A" stroke="#1E1B24" strokeWidth={1.6} />
                            {/* Crimson blood tears streaming down the cheeks */}
                            <path
                              d={`M ${x - 1.4} ${ey + 5.5} Q ${x - 2.6} ${ey + 15} ${x - 1.0} ${ey + 26}`}
                              fill="none"
                              stroke="#991B1B"
                              strokeWidth={3.4}
                              strokeLinecap="round"
                            />
                            <path
                              d={`M ${x + 1.2} ${ey + 6} Q ${x + 2.2} ${ey + 13} ${x + 1.4} ${ey + 20}`}
                              fill="none"
                              stroke="#DC2626"
                              strokeWidth={2.0}
                              strokeLinecap="round"
                            />
                            <circle cx={x - 1.1} cy={ey + 10 + drip} r={2.0} fill="#B91C1C" />
                          </g>
                        );
                      })}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : (pose === "bow_respect" || pose === "kneel_pray") && !talking ? (
                    <>
                      {/* Serene, reverent downcast/closed eyes while praying with incense */}
                      {ex.map((x) => (
                        <path key={x} d={`M ${x - 5} ${ey + 1} Q ${x} ${ey + 4.5} ${x + 5} ${ey + 1}`} stroke="#1A1423" strokeWidth={2.6} strokeLinecap="round" fill="none" />
                      ))}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  ) : (
                    <>
                      {ex.map((x) =>
                        isBlinking ? (
                          <path key={x} d={`M ${x - 4} ${ey} Q ${x} ${ey + 2} ${x + 4} ${ey}`} stroke="#1A1423" strokeWidth={2.6} strokeLinecap="round" fill="none" />
                        ) : (
                          <g key={x}>
                            <ellipse cx={x + px} cy={ey} rx={3.8} ry={isHalfBlink ? 2.4 : 5} fill="#1A1423" />
                            {!isHalfBlink && <circle cx={x + px - 1.3} cy={ey - 1.8} r={1.1} fill="#FFFFFF" />}
                          </g>
                        ),
                      )}
                      {brow(ex[0], -1)}
                      {brow(ex[1], 1)}
                    </>
                  )}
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

          {/* Expressive Mouth (clean dark cavity + clipped pink tongue + crisp lip outline — no floating white gap!) */}
          {talking && (mouth === undefined || mouthOpen > 0) ? (
            <g>
              <defs>
                <clipPath id={`mouth-talk-${seed}`}>
                  <ellipse cx={headX + 15} cy={headY + 21} rx={9.5} ry={mouthOpen} />
                </clipPath>
              </defs>
              <ellipse
                cx={headX + 15}
                cy={headY + 21}
                rx={9.5}
                ry={mouthOpen}
                fill="#5A1E28"
              />
              {mouthOpen > 3.6 && (
                <ellipse
                  cx={headX + 15}
                  cy={headY + 21 + mouthOpen * 0.55}
                  rx={7.2}
                  ry={Math.max(2.5, mouthOpen * 0.55)}
                  fill="#FB7185"
                  clipPath={`url(#mouth-talk-${seed})`}
                />
              )}
              <ellipse
                cx={headX + 15}
                cy={headY + 21}
                rx={9.5}
                ry={mouthOpen}
                fill="none"
                stroke="#1A1423"
                strokeWidth={3}
              />
            </g>
          ) : mood === "shock" ? (
            <g>
              {/* Tall "O" / Gasp Mouth with clipped tongue */}
              <defs>
                <clipPath id={`mouth-shock-${seed}`}>
                  <ellipse cx={headX + 15.5} cy={headY + 21} rx={8.5} ry={6.5} />
                </clipPath>
              </defs>
              <ellipse
                cx={headX + 15.5}
                cy={headY + 21}
                rx={8.5}
                ry={6.5}
                fill="#5A1E28"
              />
              <ellipse
                cx={headX + 15.5}
                cy={headY + 25.5}
                rx={6.5}
                ry={4.2}
                fill="#FB7185"
                clipPath={`url(#mouth-shock-${seed})`}
              />
              <ellipse
                cx={headX + 15.5}
                cy={headY + 21}
                rx={8.5}
                ry={6.5}
                fill="none"
                stroke="#1A1423"
                strokeWidth={3}
              />
            </g>
          ) : mood === "celebrate" ? (
            <g>
              {/* Open D-Grin with clipped pink tongue & crisp outline */}
              <defs>
                <clipPath id={`mouth-cel-${seed}`}>
                  <path d={`M ${headX + 3} ${headY + 17} L ${headX + 27} ${headY + 17} A 12 10 0 0 1 ${headX + 3} ${headY + 17} Z`} />
                </clipPath>
              </defs>
              <path
                d={`M ${headX + 3} ${headY + 17} L ${headX + 27} ${headY + 17} A 12 10 0 0 1 ${headX + 3} ${headY + 17} Z`}
                fill="#5A1E28"
              />
              <ellipse
                cx={headX + 15}
                cy={headY + 26}
                rx={8.5}
                ry={4.8}
                fill="#FB7185"
                clipPath={`url(#mouth-cel-${seed})`}
              />
              <path
                d={`M ${headX + 3} ${headY + 17} L ${headX + 27} ${headY + 17} A 12 10 0 0 1 ${headX + 3} ${headY + 17} Z`}
                fill="none"
                stroke="#1A1423"
                strokeWidth={3}
                strokeLinejoin="round"
              />
            </g>
          ) : (pose === "think" && !eerie) || mood === "scheming" ? (
            /* Clever tilted smirk (matching toon.ts `smirk`) */
            <path
              d={`M ${headX + 2} ${headY + 18} Q ${headX + 11} ${headY + 25} ${headX + 22} ${headY + 15.5}`}
              stroke="#1A1423"
              strokeWidth={3.5}
              fill="none"
            />
          ) : mood === "sad" || mood === "confused" ? (
            <path
              d={`M ${headX + 5} ${headY + 25} Q ${headX + 15} ${headY + 16} ${headX + 25} ${headY + 25}`}
              stroke="#1A1423"
              strokeWidth={3.5}
              fill="none"
            />
          ) : mood === "serious" ? (
            <line x1={headX + 6} y1={headY + 21} x2={headX + 23} y2={headY + 20} stroke="#1A1423" strokeWidth={3.6} />
          ) : mood === "happy" && eerie ? (
            // gentle peaceful closed smile for emotional resolution / epilogue moments
            <path d={`M ${headX + 5} ${headY + 19} Q ${headX + 15} ${headY + 26} ${headX + 25} ${headY + 19}`} stroke="#1A1423" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          ) : eerie ? (
            // story mode: no default smile — a small flat, uneasy mouth
            <path d={`M ${headX + 8} ${headY + 21} Q ${headX + 15} ${headY + 19} ${headX + 22} ${headY + 21}`} stroke="#1A1423" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          ) : (
            /* Confident warm smile */
            <path
              d={`M ${headX + 3} ${headY + 17} Q ${headX + 15} ${headY + 29} ${headX + 27} ${headY + 17}`}
              stroke="#1A1423"
              strokeWidth={3.8}
              fill="none"
            />
          )}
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

        {/* Back Arm — drawn AFTER the torso so it is never hidden behind the body (the "one-armed" bug) */}
        {!armUnderHead && !armsInFront && backArm}

        {/* Draped robe panel (for kneeling / motion-clip robes only — standing robes are already unified smoothly inside torsoD!) */}
        {ROBES.has(outfit) && !isSeated && drape && (
          <g>
            <path d={drape.d} fill={SLEEVE} />
            <path d={drape.edgeD} fill="none" stroke={ghost ? "rgba(120,140,170,0.6)" : "#1A1423"} strokeWidth={3.4} strokeLinejoin="round" />
            {(outfit === "ao_tang" || outfit === "ao_thay_cung") && !ghost && (
              <path d={`M ${drape.belt[0][0]} ${drape.belt[0][1]} L ${drape.belt[1][0]} ${drape.belt[1][1]}`} stroke={outfit === "ao_tang" ? "#B8A57A" : "#C9A646"} strokeWidth={outfit === "ao_tang" ? 4 : 8} strokeLinecap="round" />
            )}
          </g>
        )}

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
        {!armUnderHead && !armsInFront && frontArm}
        {/* chopsticks in the front hand */}
        {(() => {
          const c = armsInFront ? null : floorChop ?? (look && pose === "sit_eat" ? ([rHand[0], rHand[1], 120 + eatCycle * 80] as [number, number, number]) : null);
          return c ? (
            <g transform={`translate(${c[0]} ${c[1]}) rotate(${c[2]})`}>
              <path d="M -4 0 L 30 -3 M -4 4 L 30 3" stroke="#8B5A2B" strokeWidth={3} />
            </g>
          ) : null;
        })()}

        {/* Handheld Props (Strictly 1 exclusive activeProp at a time, ALWAYS clamped below chin/face level shY + 32!) */}
        {activeProp === "checklist" && (
          <g transform={`translate(${Math.max(propX + 12, shX + 58)} ${Math.max(propY, shY + 32)}) scale(0.88) rotate(-6)`}>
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
        {pose === "sweep" && (() => {
          const [ax, ay] = lHand;
          const [bx, by] = rHand;
          const k = (-20 - by) / Math.max(8, by - ay); // extend the hand-to-hand line to the bristles
          const tipX = bx + (bx - ax) * k;
          return (
            <g stroke="#111827" strokeWidth={3} strokeLinejoin="round">
              <line x1={ax - (bx - ax) * 0.8} y1={ay - (by - ay) * 0.8} x2={tipX} y2={-20} stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${tipX - 8} -24 L ${tipX + 8} -24 L ${tipX + 26} 4 L ${tipX - 20} 4 Z`} fill="#C9A227" />
              <line x1={tipX - 3} y1={-18} x2={tipX - 8} y2={2} />
              <line x1={tipX + 3} y1={-18} x2={tipX + 10} y2={2} />
              <circle cx={ax} cy={ay} r={8} fill={SKIN} />
              <circle cx={bx} cy={by} r={8} fill={SKIN} />
            </g>
          );
        })()}
        {pose === "wash" && (
          <g stroke="#111827" strokeWidth={3.2}>
            <path d="M 34 -26 L 98 -26 L 88 2 L 44 2 Z" fill="#8D99A6" />
            <ellipse cx={66} cy={-26} rx={32} ry={8} fill="#6FB7D6" />
            <path d={`M ${50 + Math.sin(f * 0.22) * 7} -28 q 14 -10 30 0`} stroke="#E5E7EB" strokeWidth={6} fill="none" />
          </g>
        )}
        {pose === "hoe" && (() => {
          const [ax, ay] = lHand;
          const [bx, by] = rHand;
          const hx = bx + (bx - ax) * 1.9;
          const hy = by + (by - ay) * 1.9;
          return (
            <g stroke="#111827" strokeWidth={3} strokeLinejoin="round">
              <line x1={ax - (bx - ax) * 0.5} y1={ay - (by - ay) * 0.5} x2={hx} y2={hy} stroke="#8B5A2B" strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${hx - 6} ${hy - 6} L ${hx + 14} ${hy - 2} L ${hx + 4} ${hy + 28} L ${hx - 12} ${hy + 20} Z`} fill="#9CA3AF" />
              <circle cx={ax} cy={ay} r={8} fill={SKIN} />
              <circle cx={bx} cy={by} r={8} fill={SKIN} />
            </g>
          );
        })()}
        {pose === "carry_pole" && (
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
        {pose === "phone_call" && (
          <g transform={`translate(${rHand[0] + 3} ${rHand[1] - 4}) rotate(8)`}>
            <rect x={-6} y={-20} width={12} height={34} rx={4} fill="#0F172A" stroke="#111827" strokeWidth={3} />
            <rect x={-3} y={-15} width={6} height={22} rx={2} fill="#38BDF8" opacity={0.75} />
          </g>
        )}
        {activeProp === "phone" && pose !== "phone_call" && (
          <g transform={`translate(${Math.max(propX + 4, shX + 52)} ${Math.max(propY, shY + 26)}) rotate(-15)`}>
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
          <g transform={`translate(${propX + 4} ${propY - 6}) rotate(-10)`}>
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
          <g transform={`translate(${propX + 4} ${propY - 4})`}>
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
          <g transform={`translate(${propX + 13} ${propY - 6}) rotate(-8)`}>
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
          <g transform={`translate(${propX + 12} ${propY - 6}) rotate(-8)`}>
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
        {activeProp === "laptop" && (
          <g transform={`translate(${propX + 6} ${propY - 2})`}>
            <rect x={-20} y={-18} width={36} height={24} rx={3} fill="#334155" stroke="#111827" strokeWidth={3} />
            <line x1={-24} y1={6} x2={20} y2={6} stroke="#E2E8F0" strokeWidth={4.5} />
          </g>
        )}
        {activeProp === "chart" && (
          <g transform={`translate(${propX + 8} ${propY - 4}) scale(0.84)`}>
            <rect x={-22} y={-24} width={44} height={46} rx={5} fill="#0F172A" stroke="#111827" strokeWidth={3.5} />
            <rect x={-14} y={0} width={7} height={14} rx={1.5} fill="#38BDF8" />
            <rect x={-3} y={-8} width={7} height={22} rx={1.5} fill="#FACC15" />
            <rect x={8} y={-16} width={7} height={30} rx={1.5} fill="#F43F5E" />
          </g>
        )}
        {activeProp === "peach" && (
          <g transform={`translate(${propX + 4} ${propY - 6})`}>
            <path d="M 0 -20 C 16 -20 20 -2 0 16 C -20 -2 -16 -20 0 -20 Z" fill="#FB7185" stroke="#111827" strokeWidth={3} />
            <ellipse cx={7} cy={-15} rx={8} ry={4.5} transform="rotate(-25 7 -15)" fill="#22C55E" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {activeProp === "scroll" && (
          <g transform={`translate(${propX + 8} ${propY - 2}) rotate(-8)`}>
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
          <g transform={`translate(${propX + 4} ${propY - 4}) rotate(-15)`}>
            <path d="M 0 12 L -20 -14 Q 0 -28 20 -14 Z" fill="#FEF08A" stroke="#111827" strokeWidth={3} />
            <line x1={0} y1={12} x2={-9} y2={-16} stroke="#B45309" strokeWidth={2} />
            <line x1={0} y1={12} x2={9} y2={-16} stroke="#B45309" strokeWidth={2} />
          </g>
        )}
        {activeProp === "sword" && (
          <g transform={`translate(${propX + 6} ${propY - 4}) rotate(-20)`}>
            <polygon points="-4,4 5,4 6,-44 0,-54 -5,-44" fill="#E2E8F0" stroke="#111827" strokeWidth={2.8} />
            <line x1={1} y1={2} x2={1} y2={-46} stroke="#38BDF8" strokeWidth={2} />
            <rect x={-11} y={4} width={22} height={5.5} rx={2} fill="#FACC15" stroke="#111827" strokeWidth={2.2} />
            <rect x={-3.5} y={9.5} width={7} height={13} rx={2} fill="#991B1B" stroke="#111827" strokeWidth={2.2} />
          </g>
        )}
        {activeProp === "magnifier" && (
          <g transform={`translate(${propX + 6} ${propY - 10}) rotate(-18)`}>
            <rect x={-4} y={10} width={8} height={24} rx={3} fill="#78350F" stroke="#111827" strokeWidth={2.8} />
            <circle cx={0} cy={-12} r={22} fill="rgba(56, 189, 248, 0.35)" stroke="#111827" strokeWidth={4} />
            <circle cx={0} cy={-12} r={17} fill="none" stroke="#BAE6FD" strokeWidth={2.5} />
            <line x1={-9} y1={-20} x2={-2} y2={-24} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "pointer" && (
          <g transform={`translate(${propX + 4} ${propY - 4}) rotate(-28)`}>
            <line x1={0} y1={8} x2={58} y2={-38} stroke="#B45309" strokeWidth={5} strokeLinecap="round" />
            <circle cx={58} cy={-38} r={5.5} fill="#EF4444" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {activeProp === "gold" && (
          <g transform={`translate(${propX + 4} ${propY - 6})`}>
            {/* Heavy Stack of 999.9 Gold Bullion Bars */}
            <polygon points="-24,6 24,6 18,-8 -18,-8" fill="#F59E0B" stroke="#111827" strokeWidth={3} />
            <polygon points="-18,-8 18,-8 13,-21 -13,-21" fill="#FACC15" stroke="#111827" strokeWidth={3} />
            <line x1={-6} y1={-28} x2={-10} y2={-36} stroke="#FEF08A" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={8} y1={-28} x2={12} y2={-36} stroke="#FEF08A" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        )}
        {activeProp === "wrench" && (
          <g transform={`translate(${rHand[0]} ${rHand[1]}) rotate(${pose === "sword_slash" ? 20 : 122})`} strokeLinejoin="round">
            <path d="M -5 26 L -5 -44 L 5 -44 L 5 26 Q 0 34 -5 26 Z" fill="#8A929C" stroke="#111827" strokeWidth={3} />
            <path d="M -15 -62 Q -20 -44 -5 -40 L 5 -40 Q 20 -44 15 -62 L 6 -67 L 6 -54 L -6 -54 L -6 -67 Z" fill="#AEB6C0" stroke="#111827" strokeWidth={3} />
          </g>
        )}
        {activeProp === "incense" && (
          <g transform={`translate(${rHand[0] + 4} ${rHand[1] - 6}) rotate(14)`} strokeLinecap="round">
            {[-12, -7, -2, 3, 8, 13].map((ix, k) => (
              <g key={ix}>
                <line x1={ix * 0.55} y1={30} x2={ix * 0.7} y2={6} stroke="#B4503C" strokeWidth={3.4} />
                <line x1={ix * 0.7} y1={6} x2={ix} y2={-46 - (k % 3) * 3} stroke="#2B211C" strokeWidth={5} />
              </g>
            ))}
            <path d="M -12 -4 L 13 -4 L 13 6 L -12 6 Z" fill="#C8352B" stroke="#111827" strokeWidth={2.4} />
          </g>
        )}
        {activeProp === "bell" && (
          <g transform={`translate(${rHand[0] + 2} ${rHand[1] + 2}) rotate(${(Math.sin(f * 0.55) * 20).toFixed(2)})`} strokeLinejoin="round">
            <rect x={-4} y={-14} width={8} height={24} rx={3} fill="#6B4A2C" stroke="#111827" strokeWidth={2.6} />
            <circle cx={Math.sin(f * 0.55 + 1) * 6} cy={44} r={5} fill="#5B4214" stroke="#111827" strokeWidth={2.2} />
            <path d="M -8 10 Q -12 12 -13 24 Q -14 36 -21 42 L 21 42 Q 14 36 13 24 Q 12 12 8 10 Z" fill="#B88A32" stroke="#111827" strokeWidth={3} />
            <path d="M -14 33 L 14 33" stroke="#7A5A1C" strokeWidth={2.6} />
          </g>
        )}
        {holdsBaby && (
          <g transform={`translate(${shX + 8} ${shY + 42 + Math.sin(f * 0.06 + seed) * 2}) rotate(${(-12 + Math.sin(f * 0.06 + seed) * 2).toFixed(2)})`} strokeLinejoin="round">
            {/* swaddled body, head resting on the front arm */}
            <path d={`M -50 2 Q -46 ${-20 - Math.sin(f * 0.07) * 1.5} -8 -22 L 22 -20 Q 34 2 20 20 Q -18 28 -42 17 Q -54 12 -50 2 Z`} fill="#F3E3C3" stroke="#111827" strokeWidth={3} />
            <path d="M -34 -15 Q -22 4 -30 20 M -12 -20 Q 4 2 -6 24" fill="none" stroke="#C9AE7C" strokeWidth={2.4} strokeLinecap="round" />
            {activeProp === "bundle" ? (
              <path d="M 14 -21 Q 42 -24 44 0 Q 42 22 16 20 Q 26 0 14 -21 Z" fill="#E6D2A8" stroke="#111827" strokeWidth={3} />
            ) : (
              <g>
                <circle cx={28} cy={-6} r={21} fill="#F3E3C3" stroke="#111827" strokeWidth={3} />
                <circle cx={30} cy={-5} r={15} fill="#F3EDE4" stroke="#111827" strokeWidth={2.2} />
                {activeProp === "baby_sleep" || f % 96 < 5 ? (
                  <path d="M 21 -6 q 3.5 3 7 0 M 33 -6 q 3.5 3 7 0" fill="none" stroke="#111827" strokeWidth={2.2} strokeLinecap="round" />
                ) : (
                  <g fill="#111827">
                    <ellipse cx={25} cy={-7} rx={2.7} ry={3.6} />
                    <ellipse cx={36} cy={-7} rx={2.7} ry={3.6} />
                  </g>
                )}
                <ellipse cx={30.5} cy={2} rx={2.6} ry={1.8 + Math.sin(f * 0.09) * 0.6} fill="#8C3A3F" />
              </g>
            )}
          </g>
        )}
        {activeProp === "bowl" && (
          <g transform={`translate(${propX + 4} ${propY - 4})`}>
            {/* Steaming Hot Bowl of Food + Chopsticks */}
            <line x1={-4} y1={-16} x2={18} y2={-28} stroke="#78350F" strokeWidth={3} strokeLinecap="round" />
            <line x1={0} y1={-12} x2={20} y2={-22} stroke="#78350F" strokeWidth={3} strokeLinecap="round" />
            <path d="M -20 -8 L 20 -8 Q 16 14 0 14 Q -16 14 -20 -8 Z" fill="#FB7185" stroke="#111827" strokeWidth={3} />
            <ellipse cx={0} cy={-8} rx={20} ry={5} fill="#FEF08A" stroke="#111827" strokeWidth={2.5} />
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
          <g transform={`translate(${propX + 4} ${propY - 8}) rotate(-18)`}>
            <rect x={-4} y={-2} width={8} height={22} rx={3} fill="#334155" stroke="#111827" strokeWidth={2.6} />
            <circle cx={0} cy={-8} r={9} fill="#94A3B8" stroke="#111827" strokeWidth={2.8} />
            <line x1={-6} y1={-8} x2={6} y2={-8} stroke="#111827" strokeWidth={2} />
          </g>
        )}
        {activeProp === "trophy" && (
          <g transform={`translate(${propX + 6} ${propY - 10})`}>
            <path d="M -14 -18 L 14 -18 Q 12 4 0 6 Q -12 4 -14 -18 Z" fill="#FACC15" stroke="#111827" strokeWidth={2.8} />
            <path d="M -14 -14 C -22 -14, -22 -2, -11 -2 M 14 -14 C 22 -14, 22 -2, 11 -2" fill="none" stroke="#F59E0B" strokeWidth={3} />
            <rect x={-4} y={6} width={8} height={8} fill="#F59E0B" stroke="#111827" strokeWidth={2.2} />
            <rect x={-11} y={14} width={22} height={6} rx={2} fill="#78350F" stroke="#111827" strokeWidth={2.5} />
          </g>
        )}
        {hasCustomPropSvg && (
          <g
            transform={`translate(${propX + 12} ${propY - 5}) rotate(-8) scale(1.06)`}
            dangerouslySetInnerHTML={{
              __html: (customPropSvg ?? "")
                .replace(/<\/?svg[^>]*>/gi, "")
                .replace(/<script[\s\S]*?<\/script>/gi, ""),
            }}
          />
        )}
        {longBackHair && <g transform={`rotate(${(headTiltDeg * 0.35).toFixed(2)} ${headX} ${headY + 34})`}>{backHair}</g>}
        {customRig?.customPropNode}

        {/* Front Cartoon Hand with Fingers */}
        {armsInFront ? null : look && (pose === "bow_respect" || pose === "kneel_pray") ? (
          // joined hands holding three slender incense sticks held upright & clear of the face
          <g>
            {[-1, 0, 1].map((k) => {
              const bx = rHand[0] + 1 + k * 1.6;
              const by = rHand[1] - 4;
              // slender vertical-forward incense clear of the forehead/eyes
              const tx = rHand[0] + 18 + k * 4.5;
              const ty = rHand[1] - 54 + Math.abs(k) * 2;
              const sway = Math.sin(f * 0.055 + k * 1.7) * 3.5;
              return (
                <g key={k}>
                  <path d={`M ${bx} ${by} L ${tx} ${ty}`} stroke="#7F1D1D" strokeWidth={2.2} strokeLinecap="round" />
                  <circle cx={tx} cy={ty} r={2.2} fill="#FB923C" stroke="none" />
                  <path d={`M ${tx} ${ty - 3} q ${5 + sway} -10 0 -20 q ${-5 - sway} -10 2 -22`} fill="none" stroke="rgba(226,232,240,0.48)" strokeWidth={1.8} strokeLinecap="round" />
                </g>
              );
            })}
            <circle cx={rHand[0]} cy={rHand[1]} r={9.5} fill={color} stroke={LIMB_OUTLINE} strokeWidth={3.4} />
          </g>
        ) : look ? (
          <circle cx={rHand[0]} cy={rHand[1]} r={9} fill={color} stroke={LIMB_OUTLINE} strokeWidth={3.5} />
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
      </g>

      {/* Fluffy Comic Thought Cloud with Glowing Lightning Bolt (positioned on outer side -dir*68 so it NEVER collides with center speech bubbles!) */}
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
