import React from "react";
import {backdropCutSec, AiBackdrop, type AiBackdropItem} from "./AiBackdrop";
import {DrawnScene} from "./scenery/DrawnScene";
import {INDOOR_SETS, seatOf, type DrawnSpec} from "./scenery/types";
import {blendKeys, groundKey, LOW_END_MOTIONS, LOW_START_MOTIONS, rigFromMotion, sampleMotion, standKey} from "./motion";
import {MOTIONS} from "./motionLibrary";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {fade, lerp, ramp} from "../motion/anim";
import {Birds, Clouds, Land, Moon, Rain, Sea, Sky, SKIES, Stars, Sun} from "../nature";
import {Campfire, Oak, Shade, Tent} from "../props";
import {FPS, H, W} from "../theme";
import type {SceneTiming, Voice} from "../timings";
import {LooseBikeArt, type LooseBike} from "./Bike";
import {BIKE_LEAVE, BOARD_UP, BOARD_ZOOM, STROLL, bedSlotOf, bedsidePlaces, boardPlaces, chasePlace, groupPlaces, isSeatedGroup, normalizeStaging, type BoardSeat, type GhostBeat, type GroupPlace, type Ride, type SpiritBoardBeat} from "./staging";
import {SpiritBoard, SpiritBoardCloseUp, planchetteAt} from "./SpiritBoard";
import {WhiteGhost} from "./WhiteGhost";
import {StickCrowd, type CrowdAgeGroup, type CrowdKind} from "./StickCrowd";
import {SetPiece, type SetPieceKind} from "./MealSet";
import {
  LongSeat,
  Stickman,
  type StickHair,
  type StickAccessory,
  type StickHat,
  type StickMood,
  type StickOutfit,
  type StickPose,
  type StickProp,
  type StickGaze,
  type StickAge,
  type StickGender,
} from "./Stickman";

export type StickmanSetting =
  | "royal_palace"
  | "peach_banquet"
  | "imperial_court"
  | "imperial_garden"
  | "ancient_village"
  | "coding_desk"
  | "ai_server_lab"
  | "debugging_board"
  | "classroom_school"
  | "hospital_clinic"
  | "highway_ev"
  | "cafe_table"
  | "charging_station"
  | "toll_booth"
  | "hotel_room"
  | "seafood_diner"
  | "beach_sunset"
  | "office_board"
  | "bank_finance"
  | "supermarket"
  | "city_street"
  | "park_dawn"
  | "gold_vault"
  | "mountain_chart"
  | "fed_rate_room"
  | "interview_room"
  | "remote_workspace"
  | "library_study"
  | "street_vendor"
  | "sidewalk_tea"
  | "race_track"
  | "custom_scene";

export type StickmanBgTheme =
  | "night_street"
  | "city_day"
  | "indoor_warm"
  | "indoor_modern"
  | "dramatic_dark"
  | "hospital_clean"
  | "nature_outdoor"
  | "luxury_gold";

export type StickmanAction =
  | "inspect_car"
  | "chat_table"
  | "charge_ev"
  | "pass_toll"
  | "check_bill"
  | "present_board"
  | "compare_two"
  | "relax_celebrate"
  | "driving_car"
  | "eating_drinking"
  | "climbing_peak"
  | "analyzing_board"
  | "typing_desk"
  | "carrying_load"
  | "panic_run"
  | "sword_duel";

export type StickmanSceneAct = {
  /** Scene id: hook | problem | layer1 | layer2 | hardest | payoff | share */
  id: string;
  setting: StickmanSetting;
  action: StickmanAction;
  /** Left character name (defaults to "Tèo") */
  charLeft?: string;
  /** Right character name (defaults to "Tí") */
  charRight?: string;
  /** Left character headwear */
  leftHat?: StickHat;
  /** Hair style (story body); unset → picked from the character's name */
  leftHair?: StickHair;
  rightHair?: StickHair;
  thirdHair?: StickHair;
  /** Background crowd behind the cast (villagers / friends / elders / kids / mourners / highland / cadre), standing still */
  crowd?: CrowdKind;
  /** Strict age composition for the crowd ("young" = no elders, "elder" = elders only, "child" = kids only) */
  crowdAge?: CrowdAgeGroup;
  /** How many people in the crowd (default 9) */
  crowdCount?: number;
  /** Ready-made set piece between the cast: family meal on a mat / at a table, tea tray on a mat, ancestor altar */
  setPiece?: SetPieceKind;
  /** Right character headwear */
  rightHat?: StickHat;
  /** Left character neck/chest accessory ("gold_chain" for Đại Gia, "scammer_bling" for Ông Lùa Gà, "necktie" for Chuyên Gia) */
  leftAccessory?: StickAccessory;
  /** Right character neck/chest accessory */
  rightAccessory?: StickAccessory;
  /** Left character torso outfit */
  leftOutfit?: StickOutfit;
  /** Right character torso outfit */
  rightOutfit?: StickOutfit;
  /** Override left character handheld prop */
  leftProp?: StickProp;
  /** Override right character handheld prop */
  rightProp?: StickProp;
  /** Optional AI-generated SVG markup for any custom handheld prop/weapon in left character's hand */
  leftCustomPropSvg?: string;
  /** Optional AI-generated SVG markup for any custom handheld prop/weapon in right character's hand */
  rightCustomPropSvg?: string;
  /** Optional AI-drawn custom character costume colour & vector details when no built-in outfit/hat fits the role */
  leftCustomOutfitColor?: string;
  rightCustomOutfitColor?: string;
  thirdCustomOutfitColor?: string;
  leftCustomOutfitSvg?: string;
  rightCustomOutfitSvg?: string;
  thirdCustomOutfitSvg?: string;
  leftCustomHatSvg?: string;
  rightCustomHatSvg?: string;
  thirdCustomHatSvg?: string;
  /** Top storyboard card badge (e.g., "CHẶNG 1 • KHỞI HÀNH") */
  badge: string;
  /** Top storyboard card main headline (e.g., "VF6 ĐI VŨNG TÀU 2N1Đ") */
  title: string;
  /** Left stat pill on the storyboard card (e.g., "Quãng đường: ~200 km") */
  statLeft: string;
  /** Right stat pill on the storyboard card (e.g., "Tổng chi: ~1,2 Triệu") */
  statRight: string;
  /** Highlight bar ratio 0..100 for visual comparison */
  progressValue?: number;
  /** Natural conversational lines for the characters in this scene (1 per sentence in the scene) */
  dialogues: string[];
  /** Explicit speaker per line in this scene ("left" = charLeft, "right" = charRight) */
  speakers?: ("left" | "right")[];
  /** Scene character composition: "solo" (1), "duo" (2), "trio" (3), or "crowd" (4 characters interacting) */
  mode?: "solo" | "duo" | "trio" | "crowd";
  /** Optional 3rd–5th named characters (supports full 4–5 person friend groups on 1920×1080 widescreen!) */
  charThird?: string;
  thirdHat?: StickHat;
  /** Third character outfit (era clothes: ao_ba_ba, ao_dai, ao_the…) */
  thirdOutfit?: StickOutfit;
  thirdProp?: StickProp;
  charFourth?: string;
  fourthAge?: StickAge;
  fourthGender?: StickGender;
  fourthHair?: StickHair;
  fourthHat?: StickHat;
  fourthOutfit?: StickOutfit;
  fourthProp?: StickProp;
  fourthCustomOutfitColor?: string;
  fourthCustomOutfitSvg?: string;
  fourthCustomHatSvg?: string;
  charFifth?: string;
  fifthAge?: StickAge;
  fifthGender?: StickGender;
  fifthHair?: StickHair;
  fifthHat?: StickHat;
  fifthOutfit?: StickOutfit;
  fifthProp?: StickProp;
  fifthCustomOutfitColor?: string;
  fifthCustomOutfitSvg?: string;
  fifthCustomHatSvg?: string;
  charSixth?: string;
  sixthAge?: StickAge;
  sixthGender?: StickGender;
  sixthHair?: StickHair;
  sixthHat?: StickHat;
  sixthOutfit?: StickOutfit;
  sixthProp?: StickProp;
  sixthCustomOutfitColor?: string;
  sixthCustomOutfitSvg?: string;
  sixthCustomHatSvg?: string;
  charSeventh?: string;
  seventhAge?: StickAge;
  seventhGender?: StickGender;
  seventhHair?: StickHair;
  seventhHat?: StickHat;
  seventhOutfit?: StickOutfit;
  seventhProp?: StickProp;
  seventhCustomOutfitColor?: string;
  seventhCustomOutfitSvg?: string;
  seventhCustomHatSvg?: string;
  /** AI-generated custom SVG markup (<rect>, <circle>, <path>, <polygon>, <text>, <g>) centered at (0,0) on the floor for any novel object/vehicle/item */
  customSvg?: string;
  /** Optional array of AI-generated custom SVG illustrations per beat (every 2 sentences) within this scene so visuals evolve continuously with the script */
  customSvgBeats?: string[];
  /** Atmospheric backdrop palette when rendering a custom scene so no old furniture/boards are recycled */
  bgTheme?: StickmanBgTheme;
  /** Life stage / gender of each slot (child, teen, adult, elder · m, f). */
  leftAge?: StickAge;
  rightAge?: StickAge;
  thirdAge?: StickAge;
  leftGender?: StickGender;
  rightGender?: StickGender;
  thirdGender?: StickGender;
  /** True when the storyboard pipeline generated this act (strict per-line cast presence). */
  fromStoryboard?: boolean;
  /** Per-sentence acting (one entry per narration line of this scene): overrides pose/mood/prop/position. */
  lineBeats?: StickmanLineBeat[];
};

/** How one character acts on one narration line. Every field optional: missing → the stage's automatic choice. */
export type StickmanCharBeat = {
  pose?: StickPose;
  mood?: StickMood;
  prop?: StickProp;
  /** Where to stand on this line (relative to the home spot): walks there over ~0.6 s. */
  move?: "stay" | "forward" | "back" | "left" | "right" | "near" | "far";
  /** Story mode: exact place to stand (px, 0-1920) for this shot, e.g. at the end of a coffin. */
  x?: number;
  /** Trembling (fear, cold, shock). */
  shake?: boolean;
  /** Story mode: off stage on this line. */
  hidden?: boolean;
  /** Story mode: smooth entrance animation when appearing mid-scene inside the same location ("walk" = walks in from edge, "fade" = ghost apparition). */
  /** With `hidden`: really not here yet (lost, gone home), so the same-place rule must not draw them from the start. */
  away?: boolean;
  enter?: "walk" | "fade";
  /** Story mode: smooth exit animation at the end of this line before leaving mid-scene ("walk" = walks off edge, "fade" = ghost vanishes). */
  exit?: "walk" | "fade";
  /** Story mode, a chase: this one runs in front, the other runs after. With motion "fall" they stumble at the end. */
  lead?: boolean;
  /** Story mode: what this character rides on this line (bikes are found from the text, see staging.ts keepRides).
   *  "pillion" = sits behind the rider, with `seat` 1 (next to the rider) or 2. */
  ride?: Ride;
  seat?: number;
  /** set by staging.ts: helping around the house, so standing up even if seated on the line before */
  busy?: boolean;
  /** round the spirit board: a fixed seat (default: by slot order, the fifth one watches from behind) */
  boardSeat?: BoardSeat;
  /** set by staging.ts: still walking off since that line */
  leavingFrom?: number;
  /** with ride "pillion": the slot of whoever steers (default: the first bike on the line) */
  pillionOf?: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh";
  /** Story mode: one arm in plaster. */
  armCast?: boolean;
  /** Story mode: runs from one x to another during this line, at an even speed (behind something drawn by fx with "to": same distance for both). Third number: seconds it takes, then they stand at `x` */
  dash?: [number, number, number?];
  /** Story mode: from `at` seconds into the line on, these fields replace the ones above (falls off the bike, then lies unconscious) */
  later?: {at: number; pose?: StickPose; mood?: StickMood; motion?: string; prop?: StickProp; emptyHands?: boolean; face?: "left" | "right" | "front" | "back"};
  /** Story mode: rides the bike of this slot (its colour) */
  bikeOf?: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh";
  /** Story mode, pose lie_bed: awake, eyes open, may talk lying down. true = one arm under the head | "brow" = other arm across the forehead | "quilt" = curled up under the blanket */
  awake?: boolean | "brow" | "quilt";
  /** Story mode: this character is the one speaking this line (lip-sync + bubble-free). */
  speak?: boolean;
  /** Story mode: which way the character looks on this line — left / right (profile), front (at the viewer),
   *  back (turned away). Changes are animated as a turn. */
  face?: "left" | "right" | "front" | "back";
  /** With face left / right: keeps looking there while talking too (talks to somebody drawn by fx, whom the stage does not know) */
  faceLock?: boolean;
  /** Clasped hands stay empty although somebody else on the line prays with incense */
  emptyHands?: boolean;
  /** Story mode: a real-body motion clip played from the start of the line (see src/shared/figures/motions):
   *  kneel-bow | fall */
  motion?: string;
  /** Story mode: per-line cast identity overrides so any scene can show the exact characters present on that line. */
  name?: string;
  age?: StickAge;
  gender?: StickGender;
  hair?: StickHair;
  outfit?: StickOutfit;
  hat?: StickHat;
  customOutfitColor?: string;
  customOutfitSvg?: string;
  customHatSvg?: string;
  /** Story mode: auto-drawn 2D SVG markup for a custom handheld prop not in built-in StickProp. */
  customPropSvg?: string;
};
export type StickmanLineBeat = {
  /** Outdoors: whose bench stands here during the whole stay in this place. */
  benches?: ("left" | "right" | "third")[];
  /** Story mode: the cast keeps to this stretch of the picture (px, 0-1920), so a ghost or a thing beside it stays in view. Same value for the whole shot. */
  zone?: [number, number];
  /** Story mode, landscape: split screen for a phone call. The left character keeps the line's backdrop in the left
   *  half; the right character stands in THIS place in the right half. Put it on every line of the call. */
  split?: DrawnSpec;
  left?: StickmanCharBeat;
  right?: StickmanCharBeat;
  third?: StickmanCharBeat;
  fourth?: StickmanCharBeat;
  fifth?: StickmanCharBeat;
  sixth?: StickmanCharBeat;
  seventh?: StickmanCharBeat;
  /** Story mode: per-line background crowd override ("none" hides any act-level crowd on this line). */
  crowd?: CrowdKind | "none";
  /** Story mode: per-line crowd age composition override ("young" | "adult" | "elder" | "child" | "mixed"). */
  crowdAge?: CrowdAgeGroup;
  /** Story mode: optional per-line crowd size (e.g. 10 for 10 mourners in white). */
  crowdCount?: number;
  /** Story mode: optional table/meal/altar prop for this line. */
  setPiece?: SetPieceKind;
  /** Story mode: a spirit board lies between the people, who sit close round it. Put it on every line of the seance. */
  board?: SpiritBoardBeat;
  /** Story mode: bikes without a rider (thrown down, in the field, parked), on every line until somebody takes them. */
  bikes?: LooseBike[];
  /** Story mode: the ghost woman in white, on every line on which she is there. */
  ghost?: GhostBeat;
  /** Sound effect for this line (see STORY_SFX in shared/audio/Sfx). */
  sfx?: string;
  /** Seconds the voice stays silent after this line so the effect plays alone (0 = under the voice). */
  sfxPause?: number;
  /** StoryCamera: zoom onto a face for an emotional line. */
  camera?: "wide" | "push" | "medium_left" | "medium_right" | "medium_center" | "closeup_left" | "closeup_right" | "closeup_center";
  /** Scene sound from this line on (story mode): crickets | rain | wind | clock | none */
  ambience?: string;
  /** StoryCamera: 0 calm … 3 terrifying → darker, sepia, vignette. */
  tension?: number;
  /** StoryCamera: optional shadow apparition cue. */
  shadow?: "left" | "right" | "back";
  /** Optional director note or on-screen letter/diary card. */
  note?: string | {title: string; lines: string[]};
  /** StoryCamera: time/place title written into the scene ("Rằm tháng Bảy – 2022"). */
  card?: string;
};

/**
 * Pose change without a jump: the new pose is drawn at full strength while the previous pose fades out under it
 * (~10 frames), so limbs glide instead of snapping.
 */
const BlendStickman: React.FC<React.ComponentProps<typeof Stickman> & {prevPose?: StickPose; blend?: number; squash?: number}> = ({
  prevPose,
  blend = 1,
  squash = 1,
  ...p
}) => {
  // turning round: the figure narrows to a sliver and opens up again facing the new way (classic 2D turn)
  if (squash < 0.999) {
    return (
      <g transform={`translate(${p.x} 0) scale(${squash.toFixed(3)} 1) translate(${-p.x} 0)`}>
        <Stickman {...p} />
      </g>
    );
  }
  // Grounded clean pose rendering (removed squash/bounce jump on line boundaries that caused visible jitter)
  void prevPose;
  void blend;
  // standing still on a bike or in a wheelchair: the wheels stand still too
  if (p.eerie && p.pose === "ride_bike" && p.walkDist === undefined) p.walkDist = 0;
  return <Stickman {...p} />;
};

/** One layer of the cast; DepthSort draws smaller z (further back) first. */
const Layer: React.FC<{z: number; children?: React.ReactNode}> = ({children}) => <>{children}</>;
const DepthSort: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const zOf = (c: React.ReactNode) => (React.isValidElement<{z?: number}>(c) && c.type === Layer ? c.props.z ?? 0 : 0);
  const list = React.Children.toArray(children).map((c, i) => ({c, i, z: zOf(c)}));
  list.sort((a, b) => a.z - b.z || a.i - b.i);
  return <>{list.map((e) => e.c)}</>;
};

const BEAT_MOVE_PX: Record<NonNullable<StickmanCharBeat["move"]>, number> = {stay: 0, forward: 70, back: -70, left: -110, right: 110, near: 0, far: 0};
/** Depth of a beat: near = walks toward the camera (bigger, lower), far = walks away (smaller, higher). */
const beatDepth = (b: StickmanCharBeat | undefined) => (b?.move === "near" ? 1 : b?.move === "far" ? -1 : 0);
/** x offset for a beat; "forward/back" are relative to the way the character faces (right-side cast is mirrored). */
const beatDx = (b: StickmanCharBeat | undefined, mirrored: boolean) => {
  const m = b?.move ?? "stay";
  const px = BEAT_MOVE_PX[m] ?? 0;
  return (m === "forward" || m === "back") && mirrored ? -px : px;
};

const HORIZON_Y = 1350;
const FLOOR_Y = 1480; // Above caption zone (y=1640..1710) and well below top storyboard card (y=240..530)

const DANGLING_BUBBLE_TAIL = new Set([
  "của", "với", "cho", "trong", "trên", "dưới", "từ", "đến", "tới", "và", "hay", "hoặc",
  "là", "bị", "được", "đang", "sẽ", "đã", "chưa", "không", "đừng", "nhưng", "vì", "do",
  "khi", "nếu", "một", "những", "các", "mỗi", "mọi", "cơ", "hành", "thuế", "phần", "mức",
]);

/** Cleanly extract a natural, readable 7–11 word conversational phrase without mid-compound truncation */
const readableBubbleFromLine = (text: string): string => {
  const clean = text.replace(/["""]/g, "").trim();
  const clauses = clean.split(/[.,!?;–—-]+/).map((s) => s.trim()).filter(Boolean);
  const first = clauses[0] || clean;
  const words = first.split(/\s+/).filter(Boolean);
  if (words.length <= 11) return first;
  const slice = words.slice(0, 10);
  while (slice.length > 5 && DANGLING_BUBBLE_TAIL.has(slice[slice.length - 1].toLowerCase())) {
    slice.pop();
  }
  return slice.join(" ") + "...";
};

/**
 * Determine whether the Left character (true) or Right character (false) speaks the current line.
 * Respects explicit `act.speakers[sceneLineIdx]`, inline speaker prefixes ("left:", "right:", or character name),
 * and Vietnamese role/pronoun semantics so dialogue is NEVER assigned to the wrong stickman!
 */
const resolveSpeakerIsLeft = (
  act: StickmanSceneAct | undefined,
  sceneLineIdx: number,
  rawDialogue: string,
  spokenNarration: string
): {isLeft: boolean; cleanDialogue: string} => {
  let clean = rawDialogue.trim();
  const leftName = (act?.charLeft || "Tèo").toLowerCase();
  const rightName = (act?.charRight || "Tí").toLowerCase();

  // 1. Check inline prefix (e.g. "L: ...", "R: ...", "Trạng Quỳnh: ...", "Nhà Vua: ...")
  const prefixMatch = clean.match(/^([^:]{1,20}):\s*(.+)$/);
  if (prefixMatch) {
    const pfx = prefixMatch[1].trim().toLowerCase();
    const body = prefixMatch[2].trim();
    if (pfx === "l" || pfx === "left" || pfx === leftName || leftName.includes(pfx)) {
      return {isLeft: true, cleanDialogue: body};
    }
    if (pfx === "r" || pfx === "right" || pfx === rightName || rightName.includes(pfx)) {
      return {isLeft: false, cleanDialogue: body};
    }
  }

  // 2. Check explicit `act.speakers[sceneLineIdx]`
  const explicit = act?.speakers?.[sceneLineIdx];
  if (explicit === "left") return {isLeft: true, cleanDialogue: clean};
  if (explicit === "right") return {isLeft: false, cleanDialogue: clean};

  // 3. Semantic Vietnamese pronoun & role matching between dialogue + narration and charLeft / charRight
  const dLower = clean.toLowerCase();
  const nLower = spokenNarration.toLowerCase();
  const leftIsKing = /(vua|hoàng thượng|chúa)/i.test(leftName);
  const rightIsKing = /(vua|hoàng thượng|chúa)/i.test(rightName);
  const leftIsOfficial = /(quan|đình thần|thị vệ)/i.test(leftName);
  const rightIsOfficial = /(quan|đình thần|thị vệ)/i.test(rightName);
  const leftIsQuynh = /(quỳnh|trạng|thần)/i.test(leftName);
  const rightIsQuynh = /(quỳnh|trạng)/i.test(rightName);

  // Royal first-person or King's speech
  if (
    /(trẫm|quả nhân|dám ăn đào|coi như không có ai|giữa triều đình mà ngươi|tha tội cho ngươi|khá lắm)/i.test(dLower) ||
    /^(nhà vua|vua nghe)/i.test(nLower)
  ) {
    if (rightIsKing) return {isLeft: false, cleanDialogue: clean};
    if (leftIsKing) return {isLeft: true, cleanDialogue: clean};
  }

  // Official / Court prosecution / Peach presenter speech
  if (
    /(dâng hoàng thượng|chiếu theo luật|xin đem chém|xin xử trảm|mâm đào tiên trường thọ)/i.test(dLower) ||
    /^(các quan|người dâng đào|một hôm lúc)/i.test(nLower)
  ) {
    if (rightIsOfficial) return {isLeft: false, cleanDialogue: clean};
    if (leftIsOfficial) return {isLeft: true, cleanDialogue: clean};
  }

  // Subject / Scholar / Trạng Quỳnh speech
  if (
    /(bẩm bệ hạ|hạ thần|thần sợ chết non|xin hoàng thượng cho thần|quả đoản thọ|đào thơm quá|đào nuốt chưa khỏi|ta vốn thích trêu|thờ vua tận trung)/i.test(
      dLower
    ) ||
    /^(trạng quỳnh|quỳnh |ông chỉ xin|hạ thần|không ngờ quả đào|vậy nên xin)/i.test(nLower)
  ) {
    if (leftIsQuynh) return {isLeft: true, cleanDialogue: clean};
    if (rightIsQuynh) return {isLeft: false, cleanDialogue: clean};
  }

  // 4. Question vs. Answer in 2-person dialogues (Left asks / initiates, Right answers / explains)
  if (sceneLineIdx === 0) return {isLeft: true, cleanDialogue: clean};
  if (clean.endsWith("?") && sceneLineIdx % 2 === 1) return {isLeft: true, cleanDialogue: clean};

  // 5. Default per-scene alternation (starts consistently at Left on line 0 of each scene)
  return {isLeft: sceneLineIdx % 2 === 0, cleanDialogue: clean};
};

/**
 * Render a fresh, atmospheric 2D comic stage canvas for scenes with custom AI-designed SVG centerpieces
 * so old recycled furniture/boards (flipchart, globe desk, FED lever, VF car) NEVER clutter the stage!
 */
const renderCustomStageSetting = (
  act: StickmanSceneAct | undefined,
  f: number,
  contextText: string,
  fallbackSetting: StickmanSetting,
  sceneIdx = 0
) => {
  const lower = `${contextText} ${act?.title ?? ""} ${act?.badge ?? ""}`.toLowerCase();
  const rawTheme: StickmanBgTheme =
    act?.bgTheme ||
    (fallbackSetting === "hospital_clinic" || /(bệnh viện|cấp cứu|y tế|bác sĩ|nạn nhân)/i.test(lower)
      ? "hospital_clean"
      : fallbackSetting === "gold_vault" || /(vàng|tài sản|két sắt|đại gia|sang trọng)/i.test(lower)
        ? "luxury_gold"
        : fallbackSetting === "city_street" || /(phố|đường|xe|đô thị|bất động sản|nhà đất|chung cư)/i.test(lower)
          ? /(đêm|tối|khuya|đèn đường)/i.test(lower)
            ? "night_street"
            : "city_day"
          : /(biển|công viên|ngoài trời|thiên nhiên|cây cối)/i.test(lower)
            ? "nature_outdoor"
            : /(nguy hiểm|cảnh báo|bi kịch|sốc|ngầm|bí mật|tâm lý|adrenaline)/i.test(lower)
              ? "dramatic_dark"
              : /(nhà|gia đình|cà phê|thư viện|ấm cúng|đọc sách)/i.test(lower)
                ? "indoor_warm"
                : "indoor_modern");

  // Anti-Repetition World Selector:
  // Even if two scenes specify the same `indoor_modern` theme, use `sceneIdx` to guarantee a unique environmental world per scene!
  const worldVariant = sceneIdx % 7;
  const theme: StickmanBgTheme =
    rawTheme === "indoor_modern" && worldVariant === 2
      ? "indoor_warm"
      : rawTheme === "indoor_modern" && worldVariant === 4
        ? "luxury_gold"
        : rawTheme;

  const palettes: Record<
    StickmanBgTheme,
    {bg: string; floor: string; line: string; accent: string; outdoor?: boolean; night?: boolean}
  > = {
    night_street: {
      bg: "linear-gradient(180deg, #090D16 0%, #111827 64%, #1E293B 100%)",
      floor: "#1E293B",
      line: "#38BDF8",
      accent: "#FACC15",
      outdoor: true,
      night: true,
    },
    city_day: {
      bg: "linear-gradient(180deg, #0EA5E9 0%, #7DD3FC 62%, #E0F2FE 100%)",
      floor: "#334155",
      line: "#FACC15",
      accent: "#38BDF8",
      outdoor: true,
    },
    indoor_warm: {
      bg: "linear-gradient(180deg, #1E1B4B 0%, #312E81 64%, #1E293B 100%)",
      floor: "#291811",
      line: "#F59E0B",
      accent: "#FDE047",
    },
    indoor_modern: {
      bg: "linear-gradient(180deg, #0F172A 0%, #1E293B 66%, #091526 100%)",
      floor: "#1E293B",
      line: "#38BDF8",
      accent: "#22C55E",
    },
    dramatic_dark: {
      bg: "linear-gradient(180deg, #18091C 0%, #2E1035 64%, #111827 100%)",
      floor: "#0F172A",
      line: "#F43F5E",
      accent: "#FACC15",
    },
    hospital_clean: {
      bg: "linear-gradient(180deg, #E0F2FE 0%, #F0F9FF 66%, #CBD5E1 100%)",
      floor: "#CBD5E1",
      line: "#0284C7",
      accent: "#EF4444",
    },
    nature_outdoor: {
      bg: "linear-gradient(180deg, #0284C7 0%, #38BDF8 64%, #BAE6FD 100%)",
      floor: "#15803D",
      line: "#86EFAC",
      accent: "#FDE047",
      outdoor: true,
    },
    luxury_gold: {
      bg: "linear-gradient(180deg, #1C1917 0%, #292524 64%, #0C0A09 100%)",
      floor: "#1C1917",
      line: "#FACC15",
      accent: "#F59E0B",
    },
  };

  const pal = palettes[theme] ?? palettes.indoor_modern;
  const pulse = 0.8 + Math.sin(f * 0.08) * 0.2;

  return (
    <div style={{position: "absolute", inset: 0, background: pal.bg}}>
      {pal.outdoor && !pal.night && <Clouds sky="day" count={4} speed={0.45} seed={3} horizon={HORIZON_Y} />}
      {pal.outdoor && pal.night && <Stars count={32} seed={11} horizon={HORIZON_Y} />}
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
        {/* Harmonious Environmental Horizon Backdrop (Park Trees vs City Skyline vs Warm Interior) */}
        {theme === "nature_outdoor" ? (
          <g>
            {/* Soft rolling green park hills */}
            <path
              d={`M 0 ${HORIZON_Y + 25} L 0 ${HORIZON_Y - 45} Q 220 ${HORIZON_Y - 105} 540 ${HORIZON_Y - 52} T 1080 ${HORIZON_Y - 60} L 1080 ${HORIZON_Y + 25} Z`}
              fill="#16A34A"
              opacity={0.45}
            />
            {/* Lush Cartoon Park Trees + Wooden Park Bench (from stix props.md) on the edges */}
            {[95, 205, 875, 985].map((tx, idx) => {
              const treeScale = idx % 2 === 0 ? 1.05 : 0.88;
              return (
                <g key={tx} transform={`translate(${tx}, ${HORIZON_Y + 25}) scale(${treeScale})`}>
                  <rect x={-12} y={-95} width={24} height={95} rx={6} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
                  <circle cx={-28} cy={-115} r={42} fill="#15803D" stroke="#111827" strokeWidth={3.5} />
                  <circle cx={28} cy={-115} r={42} fill="#15803D" stroke="#111827" strokeWidth={3.5} />
                  <circle cx={0} cy={-148} r={48} fill="#22C55E" stroke="#111827" strokeWidth={3.5} />
                </g>
              );
            })}
            {/* Wooden Park Bench on the left promenade */}
            <g transform={`translate(135, ${HORIZON_Y + 18})`} stroke="#111827" strokeWidth={3} strokeLinecap="round">
              <rect x={-58} y={-34} width={116} height={12} rx={3} fill="#D97706" />
              <rect x={-58} y={-18} width={116} height={10} rx={3} fill="#F59E0B" />
              <rect x={-64} y={-6} width={128} height={9} rx={3} fill="#B45309" />
              <line x1={-48} y1={3} x2={-52} y2={24} strokeWidth={4.5} />
              <line x1={48} y1={3} x2={52} y2={24} strokeWidth={4.5} />
            </g>
          </g>
        ) : pal.outdoor ? (
          <g>
            {/* Soft distant horizon silhouette across the background */}
            <path
              d={`M 0 ${HORIZON_Y + 25} L 0 ${HORIZON_Y - 55} Q 180 ${HORIZON_Y - 95} 360 ${HORIZON_Y - 48} T 720 ${HORIZON_Y - 62} T 1080 ${HORIZON_Y - 50} L 1080 ${HORIZON_Y + 25} Z`}
              fill={pal.night ? "rgba(15, 23, 42, 0.72)" : "rgba(15, 23, 42, 0.18)"}
            />
            {[78, 195, 885, 1002].map((bx, i) => {
              const bh = 165 + (i % 2) * 70;
              return (
                <g key={bx} opacity={0.62}>
                  <rect x={bx - 46} y={HORIZON_Y - bh + 25} width={92} height={bh} rx={6} fill="#0F172A" stroke="#1E293B" strokeWidth={2} />
                  {[0, 1, 2, 3].map((r) => (
                    <rect
                      key={r}
                      x={bx - 28}
                      y={HORIZON_Y - bh + 42 + r * 34}
                      width={56}
                      height={12}
                      rx={2}
                      fill={pal.night ? "#FACC15" : "#BAE6FD"}
                      opacity={0.78}
                    />
                  ))}
                </g>
              );
            })}
            {/* Urban Streetlamp with Warm Light Cone (from stix props.md) */}
            <g transform={`translate(965, ${HORIZON_Y + 25})`}>
              <polygon points="-28,-220 12,-220 68,0 -84,0" fill="#FDE047" opacity={pal.night ? 0.16 : 0.07} />
              <line x1={0} y1={0} x2={0} y2={-225} stroke="#1E293B" strokeWidth={8} strokeLinecap="round" />
              <path d="M 0 -225 Q -18 -235 -28 -220" fill="none" stroke="#1E293B" strokeWidth={6} strokeLinecap="round" />
              <ellipse cx={-28} cy={-216} rx={14} ry={7} fill="#FACC15" stroke="#111827" strokeWidth={3} />
            </g>
          </g>
        ) : (
          <g>
            {/* Baseboard & Wall Wainscoting */}
            <rect x={0} y={HORIZON_Y - 70} width={W} height={95} fill="rgba(15, 23, 42, 0.28)" />
            <line x1={0} y1={HORIZON_Y - 70} x2={W} y2={HORIZON_Y - 70} stroke={pal.line} strokeWidth={2} opacity={0.32} />

            {/* Distinct Per-Scene Indoor Environmental Props (Bookshelf / Floor Lamp / Marble Pillars / Spotlight / Bistro Table) */}
            {theme === "indoor_warm" || worldVariant === 2 ? (
              <g>
                {/* Cozy Wooden Bookshelf on the left edge (x = 34..154) */}
                <g transform={`translate(94, ${HORIZON_Y + 25})`}>
                  <rect x={-56} y={-250} width={112} height={250} rx={8} fill="#451A03" stroke="#111827" strokeWidth={3.5} />
                  {[-195, -130, -65].map((sy, idx) => (
                    <g key={sy}>
                      <line x1={-52} y1={sy} x2={52} y2={sy} stroke="#78350F" strokeWidth={6} />
                      <rect x={-44} y={sy - 46} width={16} height={43} rx={2} fill={idx === 0 ? "#EF4444" : "#38BDF8"} stroke="#111827" strokeWidth={2} />
                      <rect x={-24} y={sy - 42} width={18} height={39} rx={2} fill="#FACC15" stroke="#111827" strokeWidth={2} />
                      <rect x={-2} y={sy - 48} width={16} height={45} rx={2} fill="#22C55E" stroke="#111827" strokeWidth={2} />
                      <rect x={18} y={sy - 40} width={22} height={37} rx={2} fill="#A855F7" stroke="#111827" strokeWidth={2} />
                    </g>
                  ))}
                </g>
                {/* Side Bistro Table with Steaming Coffee Mug (from stix props.md) on the right edge */}
                <g transform={`translate(982, ${HORIZON_Y + 25})`}>
                  <rect x={-42} y={-92} width={84} height={10} rx={4} fill="#D97706" stroke="#111827" strokeWidth={3} />
                  <line x1={-28} y1={-82} x2={-32} y2={0} stroke="#78350F" strokeWidth={6} strokeLinecap="round" />
                  <line x1={28} y1={-82} x2={32} y2={0} stroke="#78350F" strokeWidth={6} strokeLinecap="round" />
                  {/* Coffee Mug + Animated Steam */}
                  <rect x={-12} y={-118} width={22} height={26} rx={4} fill="#FFFFFF" stroke="#111827" strokeWidth={3} />
                  <path d="M 10 -112 Q 20 -105 10 -98" fill="none" stroke="#111827" strokeWidth={3} />
                  <path d={`M -4 ${-124 - (f % 18) * 0.4} Q -8 -136 -2 -144`} fill="none" stroke="#FDE047" strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
                  <path d={`M 4 ${-126 - ((f + 9) % 18) * 0.4} Q 8 -138 2 -146`} fill="none" stroke="#FDE047" strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
                </g>
              </g>
            ) : theme === "luxury_gold" || worldVariant === 4 ? (
              <g>
                {/* Grand Classical Marble Pillars on Left & Right */}
                {[74, 1006].map((px) => (
                  <g key={px} transform={`translate(${px}, ${HORIZON_Y + 25})`}>
                    <rect x={-26} y={-290} width={52} height={290} fill="#292524" stroke="#FACC15" strokeWidth={2.5} opacity={0.8} />
                    <rect x={-34} y={-304} width={68} height={16} rx={4} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                    <rect x={-34} y={-16} width={68} height={16} rx={4} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                    <line x1={-10} y1={-285} x2={-10} y2={-18} stroke="#FDE047" strokeWidth={1.8} opacity={0.35} />
                    <line x1={10} y1={-285} x2={10} y2={-18} stroke="#FDE047" strokeWidth={1.8} opacity={0.35} />
                  </g>
                ))}
              </g>
            ) : theme === "dramatic_dark" || worldVariant === 1 ? (
              <g>
                {/* Dramatic Diagonal Stage Spotlight Cones & Crisp 2D Wall Clock */}
                <polygon points="0,520 140,520 340,1375 0,1375" fill="#F43F5E" opacity={0.06 * pulse} />
                <polygon points="1080,520 940,520 740,1375 1080,1375" fill="#FACC15" opacity={0.06 * pulse} />
                <g transform="translate(92, 980)">
                  <circle cx={0} cy={0} r={42} fill="#1E293B" stroke="#111827" strokeWidth={4} />
                  <circle cx={0} cy={0} r={34} fill="#0F172A" stroke="#F43F5E" strokeWidth={3} />
                  <line x1={0} y1={0} x2={0} y2={-20} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                  <line x1={0} y1={0} x2={15} y2={8} stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={4} fill="#FACC15" />
                </g>
              </g>
            ) : worldVariant === 3 ? (
              <g>
                {/* Scholarly Archive Window on Left & Solid 2D Globe Pedestal on Right */}
                <g transform="translate(88, 1020)">
                  <path d="M -44 92 L -44 -40 A 44 44 0 0 1 44 -40 L 44 92 Z" fill="#1E293B" stroke="#111827" strokeWidth={4} />
                  <path d="M -36 84 L -36 -38 A 36 36 0 0 1 36 -38 L 36 84 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth={2.5} />
                  <circle cx={-14} cy={-42} r={10} fill="#FACC15" opacity={0.85} />
                  <line x1={0} y1={-74} x2={0} y2={84} stroke="#111827" strokeWidth={3.5} />
                  <line x1={-36} y1={12} x2={36} y2={12} stroke="#111827" strokeWidth={3.5} />
                </g>
                <g transform={`translate(986, ${HORIZON_Y + 25})`}>
                  <rect x={-32} y={-112} width={64} height={112} rx={6} fill="#334155" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-38} y={-120} width={76} height={12} rx={4} fill="#475569" stroke="#111827" strokeWidth={3} />
                  <path d="M -30 -152 A 30 30 0 0 0 30 -152" fill="none" stroke="#FACC15" strokeWidth={4} />
                  <line x1={0} y1={-120} x2={0} y2={-124} stroke="#FACC15" strokeWidth={4} />
                  <circle cx={0} cy={-152} r={24} fill="#0284C7" stroke="#111827" strokeWidth={3.5} />
                  <path d="M -14 -156 Q -2 -166 12 -152 Q 4 -140 -10 -144 Z" fill="#22C55E" />
                </g>
              </g>
            ) : (
              <g>
                {/* Modern Studio Floor Lamp on Left (x = 92) & Potted Monstera Plant on Right (x = 985) */}
                <g transform={`translate(92, ${HORIZON_Y + 25})`}>
                  <polygon points="-26,-195 26,-195 64,0 -64,0" fill="#38BDF8" opacity={0.08 * pulse} />
                  <line x1={0} y1={0} x2={0} y2={-195} stroke="#64748B" strokeWidth={6} />
                  <ellipse cx={0} cy={0} rx={28} ry={7} fill="#334155" stroke="#111827" strokeWidth={2.5} />
                  <polygon points="-28,-195 28,-195 18,-238 -18,-238" fill="#FACC15" stroke="#111827" strokeWidth={3} />
                </g>
                <g transform={`translate(985, ${HORIZON_Y + 25})`}>
                  <polygon points="-26,0 26,0 34,-54 -34,-54" fill="#D97706" stroke="#111827" strokeWidth={3.2} />
                  <path d="M 0 -54 Q -36 -95 -18 -125 Q 0 -105 0 -54" fill="#16A34A" stroke="#111827" strokeWidth={3} />
                  <path d="M 0 -54 Q 36 -95 18 -125 Q 0 -105 0 -54" fill="#22C55E" stroke="#111827" strokeWidth={3} />
                  <path d="M 0 -54 Q 0 -118 0 -142" stroke="#15803D" strokeWidth={5} strokeLinecap="round" />
                  <circle cx={0} cy={-136} r={20} fill="#22C55E" stroke="#111827" strokeWidth={3} />
                </g>
              </g>
            )}
          </g>
        )}

        {/* Soft Ambient Spotlight Glow behind the Upper-Center Illustration (NO nested outer box!)
            Feathered radial glow with no hard edge: the old solid ellipse (rx 310 / ry 165) was
            narrower than the rectangular drawing area, so card corners poked out of its rim. */}
        <defs>
          <radialGradient id="stage-illustration-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={pal.line} stopOpacity={0.16 * pulse} />
            <stop offset="55%" stopColor={pal.line} stopOpacity={0.09 * pulse} />
            <stop offset="100%" stopColor={pal.line} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={540} cy={740} rx={470} ry={265} fill="url(#stage-illustration-glow)" />

        {/* Stage Floor, Curb & Perspective Lines */}
        <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill={pal.floor} />
        <rect x={0} y={HORIZON_Y + 25} width={W} height={20} fill="rgba(0, 0, 0, 0.18)" />
        <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke={pal.line} strokeWidth={4.5} />
        {theme === "nature_outdoor" ? (
          /* Subtle green grass tufts instead of yellow highway road dashes! */
          <g stroke="#86EFAC" strokeWidth={3.5} strokeLinecap="round" opacity={0.55}>
            {[140, 320, 540, 760, 940].map((gx) => (
              <path key={gx} d={`M ${gx - 8} ${FLOOR_Y + 26} L ${gx - 14} ${FLOOR_Y + 14} M ${gx} ${FLOOR_Y + 26} L ${gx} ${FLOOR_Y + 12} M ${gx + 8} ${FLOOR_Y + 26} L ${gx + 14} ${FLOOR_Y + 14}`} />
            ))}
          </g>
        ) : pal.outdoor ? (
          <line
            x1={60}
            y1={FLOOR_Y + 22}
            x2={W - 60}
            y2={FLOOR_Y + 22}
            stroke={pal.accent}
            strokeWidth={6}
            strokeDasharray="48 36"
            opacity={0.65}
          />
        ) : (
          <line
            x1={80}
            y1={FLOOR_Y + 24}
            x2={W - 80}
            y2={FLOOR_Y + 24}
            stroke={pal.line}
            strokeWidth={3}
            opacity={0.22}
          />
        )}
      </svg>
    </div>
  );
};

/** Render the distinct, realistic 2D illustrated settings behind the characters */
const renderSetting = (
  setting: StickmanSetting,
  p: number,
  f: number,
  contextText = "",
  act?: StickmanSceneAct,
  sceneIdx = 0
) => {
  // Whenever a scene has a custom AI-generated SVG illustration (or setting === "custom_scene"),
  // render a fresh, clean stage backdrop so old pre-made boards/furniture are NEVER reused!
  const hasCustomIllustration = Boolean(act?.customSvg && act.customSvg.trim().length > 12);
  if (
    setting === "custom_scene" ||
    (hasCustomIllustration &&
      setting !== "street_vendor" &&
      setting !== "sidewalk_tea" &&
      setting !== "race_track")
  ) {
    return renderCustomStageSetting(act, f, contextText, setting, sceneIdx);
  }

  switch (setting) {
    case "royal_palace": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #2A0808 0%, #5C1111 65%, #3B1406 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Imperial Roof Eaves & Golden Crossbeams at Top */}
            <rect x={0} y={550} width={W} height={28} fill="#78350F" stroke="#F59E0B" strokeWidth={3} />
            <rect x={0} y={578} width={W} height={18} fill="#991B1B" stroke="#FDE047" strokeWidth={2} />
            {/* Palace Wall Panels */}
            {[180, 540, 900].map((wx) => (
              <rect
                key={wx}
                x={wx - 130}
                y={620}
                width={260}
                height={HORIZON_Y - 610}
                rx={8}
                fill="rgba(69, 10, 10, 0.55)"
                stroke="#B45309"
                strokeWidth={2.5}
              />
            ))}
            {/* Tiled Palace Floor with Perspective Lines + Royal Red Carpet */}
            <rect x={0} y={HORIZON_Y + 20} width={W} height={H - HORIZON_Y} fill="#3B1406" />
            {[-420, -240, 240, 420].map((dx) => (
              <line
                key={dx}
                x1={W / 2 + dx * 0.5}
                y1={HORIZON_Y + 20}
                x2={W / 2 + dx * 1.35}
                y2={H}
                stroke="#78350F"
                strokeWidth={2.5}
              />
            ))}
            <polygon
              points={`360,${HORIZON_Y + 20} 720,${HORIZON_Y + 20} 880,${H} 200,${H}`}
              fill="#991B1B"
              stroke="#FDE047"
              strokeWidth={5}
            />
            <line x1={0} y1={HORIZON_Y + 20} x2={W} y2={HORIZON_Y + 20} stroke="#F59E0B" strokeWidth={6} />
            {/* Grand Crimson & Gold Palace Pillars */}
            {[95, 985].map((px) => (
              <g key={px}>
                <rect x={px - 32} y={596} width={64} height={HORIZON_Y - 576} fill="#991B1B" stroke="#F59E0B" strokeWidth={4} />
                <rect x={px - 42} y={596} width={84} height={24} rx={4} fill="#F59E0B" stroke="#78350F" strokeWidth={2.5} />
                <rect x={px - 44} y={HORIZON_Y - 12} width={88} height={34} rx={8} fill="#F59E0B" stroke="#78350F" strokeWidth={3} />
              </g>
            ))}
            {/* Imperial Dragon Screen + Elevated Golden Throne in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 15})`}>
              {/* Folding Imperial Screen behind Throne */}
              <rect x={-165} y={-275} width={330} height={225} rx={10} fill="#450A0A" stroke="#F59E0B" strokeWidth={5} />
              <line x1={-55} y1={-275} x2={-55} y2={-50} stroke="#F59E0B" strokeWidth={3} />
              <line x1={55} y1={-275} x2={55} y2={-50} stroke="#F59E0B" strokeWidth={3} />
              <circle cx={0} cy={-185} r={42} fill="rgba(250, 204, 21, 0.2)" stroke="#FDE047" strokeWidth={3} />
              {/* Stepped Golden Dais */}
              <rect x={-155} y={-22} width={310} height={24} rx={6} fill="#B45309" stroke="#FDE047" strokeWidth={3.5} />
              <rect x={-125} y={-46} width={250} height={24} rx={6} fill="#D97706" stroke="#FDE047" strokeWidth={3.5} />
              {/* Dragon Throne Backrest & Armrests */}
              <rect x={-90} y={-195} width={180} height={150} rx={18} fill="#7F1D1D" stroke="#FDE047" strokeWidth={6} />
              <path d="M -112 -195 Q 0 -250 112 -195 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth={4} />
              <rect x={-105} y={-105} width={210} height={30} rx={8} fill="#F59E0B" stroke="#78350F" strokeWidth={3.5} />
            </g>
          </svg>
        </div>
      );
    }

    case "peach_banquet": {
      const glow = 0.75 + Math.sin(f * 0.12) * 0.25;
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #2E073F 0%, #6B1414 66%, #3B1406 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Palace Ceiling Beam & Pillars */}
            <rect x={0} y={560} width={W} height={26} fill="#78350F" stroke="#FDE047" strokeWidth={3} />
            {[90, 990].map((px) => (
              <g key={px}>
                <rect x={px - 28} y={586} width={56} height={HORIZON_Y - 560} fill="#991B1B" stroke="#F59E0B" strokeWidth={3.5} />
                <rect x={px - 38} y={HORIZON_Y - 8} width={76} height={32} rx={6} fill="#F59E0B" />
              </g>
            ))}
            {/* Palace Floor & Royal Carpet */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#3B1406" />
            <polygon
              points={`340,${HORIZON_Y + 25} 740,${HORIZON_Y + 25} 900,${H} 180,${H}`}
              fill="#7F1D1D"
              stroke="#FDE047"
              strokeWidth={4}
            />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#FDE047" strokeWidth={5} />
            {/* Hanging Imperial Red Lanterns from the Palace Beam */}
            {[240, 840].map((lx, i) => (
              <g key={lx} transform={`translate(${lx}, ${695 + Math.sin(f * 0.05 + i) * 5})`}>
                <line x1={0} y1={-110} x2={0} y2={-32} stroke="#FDE047" strokeWidth={4} />
                <ellipse cx={0} cy={0} rx={42} ry={32} fill="#EF4444" stroke="#FDE047" strokeWidth={4} />
                <rect x={-18} y={-34} width={36} height={8} rx={3} fill="#F59E0B" />
                <rect x={-18} y={26} width={36} height={8} rx={3} fill="#F59E0B" />
                <line x1={0} y1={34} x2={0} y2={62} stroke="#FDE047" strokeWidth={5} />
              </g>
            ))}
            {/* Decorative Palace Screen & Pedestal Table with Glowing Longevity Peaches */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-155} y={-265} width={310} height={170} rx={12} fill="rgba(69, 10, 10, 0.72)" stroke="#F59E0B" strokeWidth={4} />
              {/* Golden Aura behind the Peach Tray */}
              <circle cx={0} cy={-160} r={92} fill="rgba(253, 224, 71, 0.25)" opacity={glow} />
              {/* Carved Royal Table */}
              <rect x={-140} y={-105} width={280} height={24} rx={8} fill="#991B1B" stroke="#FDE047" strokeWidth={4} />
              <rect x={-105} y={-81} width={24} height={81} fill="#78350F" stroke="#F59E0B" strokeWidth={3} />
              <rect x={81} y={-81} width={24} height={81} fill="#78350F" stroke="#F59E0B" strokeWidth={3} />
              <rect x={-105} y={-55} width={210} height={14} fill="#991B1B" stroke="#F59E0B" strokeWidth={2.5} />
              {/* Golden Tray */}
              <ellipse cx={0} cy={-114} rx={96} ry={16} fill="#F59E0B" stroke="#FEF08A" strokeWidth={3.5} />
              {/* Pyramid of Longevity Peaches (Đào Tiên Trường Thọ) */}
              {[
                [-46, -134],
                [0, -137],
                [46, -134],
                [-23, -165],
                [23, -165],
                [0, -192],
              ].map(([px, py], idx) => (
                <g key={idx} transform={`translate(${px}, ${py})`}>
                  <path d="M 0 -23 C 19 -23 25 -2 0 19 C -25 -2 -19 -23 0 -23 Z" fill="#FB7185" stroke="#881337" strokeWidth={3} />
                  <ellipse cx={8} cy={-17} rx={8.5} ry={4.2} transform="rotate(-25 8 -17)" fill="#22C55E" stroke="#14532D" strokeWidth={2} />
                </g>
              ))}
            </g>
          </svg>
        </div>
      );
    }

    case "imperial_court": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #1E1B4B 0%, #450A0A 68%, #1E293B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Stone Court Floor & Pillars */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#1E293B" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#EF4444" strokeWidth={5} />
            {[95, 985].map((px) => (
              <g key={px}>
                <rect x={px - 28} y={590} width={56} height={HORIZON_Y - 565} fill="#7F1D1D" stroke="#F59E0B" strokeWidth={3.5} />
                <rect x={px - 38} y={HORIZON_Y - 5} width={76} height={30} rx={6} fill="#64748B" stroke="#111827" strokeWidth={3} />
              </g>
            ))}
            {/* Imperial Court Plaque (Minh Kính Cao Huyền style geometric banner) & Judge Tribunal Desk */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-165} y={-285} width={330} height={70} rx={10} fill="#7F1D1D" stroke="#FDE047" strokeWidth={5} />
              <circle cx={0} cy={-250} r={20} fill="#FDE047" />
              <line x1={-110} y1={-250} x2={-35} y2={-250} stroke="#FDE047" strokeWidth={6} strokeLinecap="round" />
              <line x1={35} y1={-250} x2={110} y2={-250} stroke="#FDE047" strokeWidth={6} strokeLinecap="round" />
              {/* Judge Desk */}
              <rect x={-150} y={-140} width={300} height={130} rx={12} fill="#7F1D1D" stroke="#F59E0B" strokeWidth={5} />
              <rect x={-162} y={-156} width={324} height={24} rx={8} fill="#B45309" stroke="#FDE047" strokeWidth={4} />
              {/* Golden Dragon Medallion on Front of Court Desk */}
              <circle cx={0} cy={-74} r={36} fill="#F59E0B" stroke="#FEF08A" strokeWidth={4} />
              <circle cx={0} cy={-74} r={17} fill="#991B1B" />
              {/* Imperial Scroll & Bamboo Execution Tallies Holder on Desk */}
              <rect x={-80} y={-182} width={58} height={26} rx={4} fill="#FEF08A" stroke="#78350F" strokeWidth={3} />
              <rect x={32} y={-196} width={34} height={40} rx={4} fill="#991B1B" stroke="#FDE047" strokeWidth={3} />
              <rect x={38} y={-216} width={8} height={22} rx={2} fill="#EF4444" stroke="#FDE047" strokeWidth={2} />
              <rect x={50} y={-212} width={8} height={18} rx={2} fill="#FDE047" stroke="#78350F" strokeWidth={2} />
            </g>
          </svg>
        </div>
      );
    }

    case "coding_desk": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #E2E8F0 0%, #F8FAFC 68%, #CBD5E1 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Clean 2D Comic Studio Floor & Baseboard (matches Reference Image 1!) */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#CBD5E1" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#475569" strokeWidth={4} />
            {/* Ticking Wall Clock on Upper Right Wall */}
            <g transform={`translate(820, 770) rotate(${Math.sin(f * 0.4) * 2.5})`}>
              <circle cx={0} cy={0} r={58} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
              <circle cx={0} cy={0} r={49} fill="none" stroke="#94A3B8" strokeWidth={2} />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1={0}
                  y1={-40}
                  x2={0}
                  y2={-47}
                  stroke="#111827"
                  strokeWidth={deg % 90 === 0 ? 3.5 : 2}
                  transform={`rotate(${deg})`}
                />
              ))}
              <line x1={0} y1={0} x2={-18} y2={14} stroke="#111827" strokeWidth={5} strokeLinecap="round" />
              <line x1={0} y1={0} x2={22} y2={-24} stroke="#111827" strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={0} cy={0} r={4.5} fill="#111827" />
              <path d="M -68 -20 Q -75 0 -68 20" stroke="#64748B" strokeWidth={2.5} fill="none" />
              <path d="M 68 -20 Q 75 0 68 20" stroke="#64748B" strokeWidth={2.5} fill="none" />
            </g>
            {/* 2D Cel-Shaded Study / Coding Desk in Center with Laptop, Book & Pencil */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 8})`}>
              <ellipse cx={0} cy={6} rx={190} ry={14} fill="rgba(15, 23, 42, 0.14)" />
              {/* Desk legs */}
              <rect x={-145} y={-125} width={20} height={130} fill="#94A3B8" stroke="#111827" strokeWidth={3.5} />
              <rect x={-115} y={-125} width={16} height={115} fill="#64748B" stroke="#111827" strokeWidth={3} />
              <rect x={125} y={-125} width={20} height={130} fill="#94A3B8" stroke="#111827" strokeWidth={3.5} />
              {/* Desk tabletop */}
              <rect x={-165} y={-145} width={330} height={18} rx={4} fill="#E2E8F0" stroke="#111827" strokeWidth={4} />
              <rect x={-155} y={-127} width={310} height={12} fill="#94A3B8" stroke="#111827" strokeWidth={3.5} />
              {/* Open Laptop & Notebook + Pencil on Desk */}
              <rect x={-95} y={-161} width={68} height={16} rx={3} fill="#CBD5E1" stroke="#111827" strokeWidth={3} />
              <polygon points="-20,-145 -8,-145 14,-154 2,-154" fill="#F59E0B" stroke="#111827" strokeWidth={2.5} />
              <rect x={35} y={-205} width={86} height={58} rx={6} fill="#1E293B" stroke="#111827" strokeWidth={3.5} />
              <line x1={48} y1={-186} x2={96} y2={-186} stroke="#22C55E" strokeWidth={4} strokeLinecap="round" />
              <line x1={48} y1={-172} x2={106} y2={-172} stroke="#38BDF8" strokeWidth={4} strokeLinecap="round" />
              <line x1={48} y1={-158} x2={82} y2={-158} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
            </g>
          </svg>
        </div>
      );
    }

    case "debugging_board": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #E2E8F0 0%, #F8FAFC 68%, #CBD5E1 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#CBD5E1" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#475569" strokeWidth={4} />
            {/* Ticking Wall Clock */}
            <g transform={`translate(250, 760) rotate(${Math.sin(f * 0.42) * 3})`}>
              <circle cx={0} cy={0} r={54} fill="#FFFFFF" stroke="#111827" strokeWidth={4} />
              <line x1={0} y1={0} x2={16} y2={-18} stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
              <line x1={0} y1={0} x2={12} y2={24} stroke="#111827" strokeWidth={3.5} strokeLinecap="round" />
              <circle cx={0} cy={0} r={4} fill="#111827" />
            </g>
            {/* Tall Wooden Flipchart Easel with Long Unrolling Checklist (matches Reference Image 2!) */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 5})`}>
              <line x1={-85} y1={-310} x2={-125} y2={10} stroke="#B45309" strokeWidth={12} strokeLinecap="round" />
              <line x1={85} y1={-310} x2={125} y2={10} stroke="#B45309" strokeWidth={12} strokeLinecap="round" />
              <rect x={-8} y={-345} width={16} height={35} rx={3} fill="#B45309" stroke="#111827" strokeWidth={3.5} />
              {/* Long white paper scroll unrolling onto the floor */}
              <path
                d="M -105 -310 L 105 -310 L 95 -20 Q 90 12 115 22 L -95 22 Q -115 12 -105 -20 Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth={4}
              />
              <ellipse cx={0} cy={-310} rx={110} ry={14} fill="#E2E8F0" stroke="#111827" strokeWidth={3.8} />
              {/* Dense 2-column checklist rows */}
              {Array.from({length: 9}, (_, r) => {
                const ry = -270 + r * 30;
                return (
                  <g key={r}>
                    <rect x={-82} y={ry} width={12} height={12} rx={2} fill="#FFFFFF" stroke="#111827" strokeWidth={2.2} />
                    <line x1={-62} y1={ry + 6} x2={-12} y2={ry + 6} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
                    <rect x={8} y={ry} width={12} height={12} rx={2} fill="#FFFFFF" stroke="#111827" strokeWidth={2.2} />
                    <line x1={28} y1={ry + 6} x2={78} y2={ry + 6} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      );
    }

    case "ai_server_lab": {
      const pulse = 0.65 + Math.sin(f * 0.15) * 0.35;
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #091526 0%, #0F172A 68%, #1E293B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#0F172A" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#38BDF8" strokeWidth={4} />
            {/* Center AI Server Rack & Neural Hub */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 12})`}>
              <circle cx={0} cy={-165} r={115} fill="rgba(56, 189, 248, 0.15)" opacity={pulse} />
              <rect x={-130} y={-275} width={260} height={265} rx={16} fill="#1E293B" stroke="#38BDF8" strokeWidth={5} />
              {[-235, -180, -125, -70].map((sy, idx) => (
                <g key={sy}>
                  <rect x={-105} y={sy} width={210} height={38} rx={6} fill="#0F172A" stroke="#334155" strokeWidth={2.5} />
                  <circle cx={-82} cy={sy + 19} r={6} fill={idx % 2 === 0 ? "#22C55E" : "#38BDF8"} />
                  <circle cx={-62} cy={sy + 19} r={6} fill="#FACC15" />
                  <line x1={-35} y1={sy + 19} x2={85} y2={sy + 19} stroke="#38BDF8" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
                </g>
              ))}
            </g>
          </svg>
        </div>
      );
    }

    case "imperial_garden": {
      return (
        <>
          <Land sky="dawn" horizon={HORIZON_Y} treeLine grass={95} />
          <Sun x={820} y={380} size={120} on={0.95} horizon={HORIZON_Y} />
          <Clouds sky="dawn" count={3} speed={0.35} seed={7} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Peach Blossom Tree & Traditional Pavilion in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              {/* Tree trunk */}
              <path d="M -18 0 Q -12 -95 -45 -165 M 14 0 Q 10 -95 55 -160 M 0 -85 L 0 -185" stroke="#5C2D16" strokeWidth={18} strokeLinecap="round" fill="none" />
              {/* Pink peach blossom canopy */}
              <circle cx={-55} cy={-165} r={46} fill="#F472B6" opacity={0.92} />
              <circle cx={55} cy={-165} r={46} fill="#FB7185" opacity={0.92} />
              <circle cx={0} cy={-195} r={56} fill="#F9A8D4" opacity={0.95} />
              {/* Ripened peaches hanging on tree */}
              <circle cx={-42} cy={-155} r={11} fill="#EF4444" stroke="#FEF08A" strokeWidth={2} />
              <circle cx={38} cy={-150} r={11} fill="#EF4444" stroke="#FEF08A" strokeWidth={2} />
              <circle cx={4} cy={-185} r={12} fill="#EF4444" stroke="#FEF08A" strokeWidth={2} />
            </g>
          </svg>
        </>
      );
    }

    case "ancient_village": {
      return (
        <>
          <Land sky="dusk" horizon={HORIZON_Y} treeLine grass={100} />
          <Sun x={540} y={lerp(HORIZON_Y - 120, HORIZON_Y - 50, p)} size={130} on={0.95} horizon={HORIZON_Y} />
          <Clouds sky="dusk" count={4} speed={0.35} seed={12} horizon={HORIZON_Y} />
          <Birds count={5} band={[560, 720]} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <Shade x={160} y={HORIZON_Y + 25} s={0.78} />
            {/* Traditional Vietnamese Curved-Roof Communal Pavilion (Đình Làng) */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-140} y={-15} width={280} height={18} rx={4} fill="#78350F" />
              {[-105, -35, 35, 105].map((cx) => (
                <rect key={cx} x={cx - 8} y={-135} width={16} height={120} fill="#991B1B" />
              ))}
              <path d="M -185 -130 Q -150 -155 -120 -185 L 120 -185 Q 150 -155 185 -130 Z" fill="#B91C1C" stroke="#F59E0B" strokeWidth={4} />
            </g>
          </svg>
        </>
      );
    }

    case "classroom_school": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #0F172A 0%, #1E293B 70%, #334155 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 30} width={W} height={H - HORIZON_Y} fill="#451A03" opacity={0.7} />
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 35})`}>
              <rect x={-165} y={-225} width={330} height={175} rx={12} fill="#064E3B" stroke="#D97706" strokeWidth={8} />
              <line x1={-115} y1={-165} x2={95} y2={-165} stroke="#A7F3D0" strokeWidth={5} strokeLinecap="round" />
              <line x1={-115} y1={-125} x2={55} y2={-125} stroke="#FDE047" strokeWidth={5} strokeLinecap="round" />
              <line x1={-115} y1={-85} x2={115} y2={-85} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
            </g>
          </svg>
        </div>
      );
    }

    case "hospital_clinic": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #0F172A 0%, #0E7490 68%, #1E293B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 30} width={W} height={H - HORIZON_Y} fill="#E2E8F0" opacity={0.2} />
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 25})`}>
              <circle cx={0} cy={-135} r={68} fill="#F8FAFC" stroke="#EF4444" strokeWidth={6} />
              <rect x={-14} y={-175} width={28} height={80} rx={4} fill="#EF4444" />
              <rect x={-40} y={-149} width={80} height={28} rx={4} fill="#EF4444" />
            </g>
          </svg>
        </div>
      );
    }

    case "highway_ev": {
      const carX = lerp(340, 520, p);
      return (
        <>
          <Land sky="day" horizon={HORIZON_Y} treeLine grass={95} />
          <Sun x={840} y={360} size={115} on={0.95} horizon={HORIZON_Y} />
          <Clouds sky="day" count={4} speed={0.45} seed={3} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Highway asphalt road */}
            <rect x={0} y={HORIZON_Y + 45} width={W} height={130} fill="#1E293B" />
            <line x1={0} y1={HORIZON_Y + 48} x2={W} y2={HORIZON_Y + 48} stroke="#94A3B8" strokeWidth={4} />
            <line x1={0} y1={HORIZON_Y + 172} x2={W} y2={HORIZON_Y + 172} stroke="#94A3B8" strokeWidth={4} />
            {Array.from({length: 8}, (_, i) => (
              <rect
                key={i}
                x={((i * 160 - f * 2.2) % 1280 + 1280) % 1280 - 100}
                y={HORIZON_Y + 105}
                width={80}
                height={10}
                rx={4}
                fill="#FDE047"
                opacity={0.85}
              />
            ))}
            {/* Modern Electric SUV (VF6 style — pure graphic, no cramped text) */}
            <g transform={`translate(${carX}, ${HORIZON_Y + 85})`}>
              <ellipse cx={0} cy={52} rx={155} ry={14} fill="rgba(0,0,0,0.35)" />
              <path
                d="M -145 35 L -135 -15 L -75 -62 L 65 -62 L 125 -15 L 145 35 Z"
                fill="#0284C7"
                stroke="#0F172A"
                strokeWidth={5}
              />
              <path d="M -70 -54 L 55 -54 L 102 -15 L -115 -15 Z" fill="#BAE6FD" opacity={0.85} />
              {/* V-shaped front LED signature */}
              <path d="M 95 -2 L 138 8 L 95 18" fill="none" stroke="#38BDF8" strokeWidth={4} />
              {/* Wheels */}
              <circle cx={-88} cy={38} r={28} fill="#0F172A" stroke="#CBD5E1" strokeWidth={6} />
              <circle cx={88} cy={38} r={28} fill="#0F172A" stroke="#CBD5E1" strokeWidth={6} />
              {/* Green EV Lightning Badge on door */}
              <circle cx={0} cy={12} r={18} fill="#22C55E" stroke="#052E16" strokeWidth={3} />
              <polygon points="3,-1 -8,13 1,13 -3,25 9,10 0,10" fill="#FDE047" />
            </g>
          </svg>
        </>
      );
    }

    case "cafe_table": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #27150E 0%, #3E2217 65%, #1E110B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Cafe Tiled Floor & Baseboard */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#1E110B" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#D97706" strokeWidth={5} />
            {/* Hanging Warm Edison Pendant Lamps */}
            {[260, 820].map((lx) => (
              <g key={lx} transform={`translate(${lx}, 700)`}>
                <line x1={0} y1={-120} x2={0} y2={0} stroke="#111827" strokeWidth={4} />
                <circle cx={0} cy={22} r={54} fill="rgba(253, 224, 71, 0.18)" />
                <path d="M -38 8 Q 0 -22 38 8 Z" fill="#D97706" stroke="#111827" strokeWidth={3.5} />
                <circle cx={0} cy={12} r={9} fill="#FEF08A" />
              </g>
            ))}
            {/* Coffee Shop Menu Board on Back Wall */}
            <g transform="translate(540, 815)">
              <rect x={-165} y={-85} width={330} height={135} rx={12} fill="#111827" stroke="#F59E0B" strokeWidth={4.5} />
              {/* Coffee Cup Icon + Menu Lines */}
              <rect x={-125} y={-35} width={44} height={42} rx={6} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -81 -25 Q -66 -25 -66 -14 Q -66 -3 -81 -3" fill="none" stroke="#FFFFFF" strokeWidth={3} />
              <path d={`M -112 -45 Q -105 ${-55 - Math.sin(f * 0.15) * 4} -98 -45`} fill="none" stroke="#FEF08A" strokeWidth={2.5} />
              <line x1={-40} y1={-42} x2={125} y2={-42} stroke="#FEF08A" strokeWidth={6} strokeLinecap="round" />
              <line x1={-40} y1={-12} x2={95} y2={-12} stroke="#CBD5E1" strokeWidth={5} strokeLinecap="round" />
              <line x1={-40} y1={18} x2={115} y2={18} stroke="#38BDF8" strokeWidth={5} strokeLinecap="round" />
            </g>
            {/* Cozy Bistro Table in the Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 5})`}>
              <rect x={-125} y={-105} width={250} height={18} rx={8} fill="#D97706" stroke="#111827" strokeWidth={4} />
              <rect x={-14} y={-87} width={28} height={81} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
              <rect x={-75} y={-8} width={150} height={12} rx={6} fill="#451A03" stroke="#111827" strokeWidth={3} />
              {/* 2 Steaming Coffee Mugs & Pastry Plate on Table */}
              <rect x={-78} y={-135} width={26} height={30} rx={5} fill="#F8FAFC" stroke="#111827" strokeWidth={3} />
              <rect x={52} y={-135} width={26} height={30} rx={5} fill="#F59E0B" stroke="#111827" strokeWidth={3} />
              <ellipse cx={0} cy={-112} rx={36} ry={8} fill="#FEF08A" stroke="#111827" strokeWidth={2.8} />
            </g>
          </svg>
        </div>
      );
    }

    case "charging_station": {
      const chargePct = Math.round(lerp(45, 95, p));
      return (
        <>
          <Land sky="day" horizon={HORIZON_Y} treeLine grass={95} />
          <Clouds sky="day" count={3} speed={0.4} seed={8} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 40} width={W} height={150} fill="#1E293B" />
            {/* Clean Graphic EV Supercharger Pillar in Center (no overflowing text) */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-68} y={-215} width={136} height={215} rx={20} fill="#065F46" stroke="#22C55E" strokeWidth={5} />
              <rect x={-48} y={-192} width={96} height={100} rx={12} fill="#022C22" stroke="#34D399" strokeWidth={3} />
              {/* Lightning Bolt Icon */}
              <polygon points="6,-180 -14,-146 2,-146 -6,-116 18,-152 1,-152" fill="#FDE047" />
              {/* Battery progress bar */}
              <rect x={-42} y={-72} width={84} height={22} rx={6} fill="#022C22" stroke="#34D399" strokeWidth={2} />
              <rect x={-38} y={-68} width={(76 * chargePct) / 100} height={14} rx={4} fill="#22C55E" />
              {/* Charging cable loop */}
              <path d="M 68 -110 Q 108 -95 92 -45 Q 78 -10 68 -25" fill="none" stroke="#1E293B" strokeWidth={8} strokeLinecap="round" />
            </g>
          </svg>
        </>
      );
    }

    case "toll_booth": {
      const gateAngle = lerp(-15, -75, Math.min(1, p * 1.4));
      return (
        <>
          <Land sky="harsh" horizon={HORIZON_Y} treeLine grass={95} />
          <Sun x={780} y={390} size={110} on={0.9} horizon={HORIZON_Y} />
          <Clouds sky="harsh" count={4} speed={0.45} seed={11} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 40} width={W} height={150} fill="#334155" />
            {/* Highway Toll Booth (pure graphic canopy + barrier arm, no overflowing text) */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-165} y={-225} width={330} height={36} rx={10} fill="#0284C7" stroke="#F8FAFC" strokeWidth={4} />
              <rect x={-130} y={-189} width={42} height={189} fill="#475569" stroke="#1E293B" strokeWidth={4} />
              <rect x={88} y={-189} width={42} height={189} fill="#475569" stroke="#1E293B" strokeWidth={4} />
              {/* Traffic signal lights */}
              <circle cx={-109} cy={-145} r={9} fill="#EF4444" />
              <circle cx={-109} cy={-120} r={9} fill="#22C55E" />
              {/* Barrier arm opening smoothly */}
              <g transform={`translate(-88, -95) rotate(${gateAngle})`}>
                <rect x={0} y={-8} width={175} height={16} rx={6} fill="#EF4444" stroke="#FFFFFF" strokeWidth={3} />
              </g>
            </g>
          </svg>
        </>
      );
    }

    case "hotel_room": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #0F172A 0%, #1E293B 68%, #334155 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Floor & baseboard */}
            <rect x={0} y={HORIZON_Y + 30} width={W} height={H - HORIZON_Y} fill="#451A03" opacity={0.65} />
            <line x1={0} y1={HORIZON_Y + 30} x2={W} y2={HORIZON_Y + 30} stroke="#D97706" strokeWidth={6} />
            {/* Night window with moon & stars */}
            <g transform="translate(220, 880)">
              <rect x={-110} y={-140} width={220} height={220} rx={16} fill="#091526" stroke="#94A3B8" strokeWidth={8} />
              <circle cx={40} cy={-65} r={34} fill="#FEF08A" />
              <circle cx={-45} cy={-85} r={4} fill="#FFF" />
              <circle cx={-15} cy={-35} r={3} fill="#FFF" />
              <line x1={0} y1={-140} x2={0} y2={80} stroke="#94A3B8" strokeWidth={6} />
              <line x1={-110} y1={-30} x2={110} y2={-30} stroke="#94A3B8" strokeWidth={6} />
            </g>
            {/* Cozy Hotel Bed in Center (no hardcoded price sign) */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-155} y={-130} width={310} height={110} rx={18} fill="#F8FAFC" stroke="#1E293B" strokeWidth={5} />
              <rect x={-155} y={-85} width={310} height={65} rx={12} fill="#38BDF8" stroke="#1E293B" strokeWidth={4} />
              <rect x={-135} y={-152} width={85} height={32} rx={12} fill="#FEF08A" stroke="#1E293B" strokeWidth={4} />
              <rect x={50} y={-152} width={85} height={32} rx={12} fill="#FEF08A" stroke="#1E293B" strokeWidth={4} />
            </g>
          </svg>
        </div>
      );
    }

    case "seafood_diner": {
      return (
        <>
          <Sky sky="dusk" horizon={HORIZON_Y - 30} />
          <Sun x={540} y={HORIZON_Y - 95} size={115} on={0.9} horizon={HORIZON_Y - 30} />
          <Sea sky="dusk" horizon={HORIZON_Y - 30} glitter />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Coastal Wooden Restaurant Deck & Railing (no countryside grass!) */}
            <rect x={0} y={HORIZON_Y + 15} width={W} height={H - HORIZON_Y} fill="#3B1406" />
            <line x1={0} y1={HORIZON_Y - 45} x2={W} y2={HORIZON_Y - 45} stroke="#78350F" strokeWidth={8} />
            <line x1={0} y1={HORIZON_Y + 15} x2={W} y2={HORIZON_Y + 15} stroke="#D97706" strokeWidth={6} />
            {[120, 260, 400, 680, 820, 960].map((rx) => (
              <rect key={rx} x={rx - 6} y={HORIZON_Y - 45} width={12} height={60} fill="#78350F" stroke="#111827" strokeWidth={2.5} />
            ))}
            {/* Festive String Lights Overhead */}
            <path d="M 0 650 Q 540 720 1080 650" fill="none" stroke="#1E293B" strokeWidth={3.5} />
            {[160, 340, 540, 740, 920].map((bx, i) => (
              <circle key={bx} cx={bx} cy={672 + (i === 2 ? 14 : i === 1 || i === 3 ? 9 : 0)} r={10} fill="#FEF08A" stroke="#F59E0B" strokeWidth={3} />
            ))}
            {/* Seafood Dining Table with Dishes */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 5})`}>
              <rect x={-140} y={-105} width={280} height={18} rx={8} fill="#F59E0B" stroke="#1E293B" strokeWidth={4} />
              <rect x={-95} y={-87} width={18} height={87} fill="#78350F" />
              <rect x={77} y={-87} width={18} height={87} fill="#78350F" />
              <ellipse cx={-60} cy={-118} rx={38} ry={14} fill="#F8FAFC" stroke="#1E293B" strokeWidth={3} />
              <ellipse cx={0} cy={-122} rx={44} ry={16} fill="#FCA5A5" stroke="#1E293B" strokeWidth={3} />
              <ellipse cx={65} cy={-118} rx={38} ry={14} fill="#FDE047" stroke="#1E293B" strokeWidth={3} />
            </g>
          </svg>
        </>
      );
    }

    case "beach_sunset": {
      return (
        <>
          <Sky sky="dusk" horizon={HORIZON_Y - 40} />
          <Sun x={540} y={lerp(HORIZON_Y - 140, HORIZON_Y - 60, p)} size={140} on={0.95} horizon={HORIZON_Y - 40} />
          <Clouds sky="dusk" count={4} speed={0.45} seed={9} horizon={HORIZON_Y - 40} />
          <Birds count={5} band={[550, 710]} />
          <Sea sky="dusk" horizon={HORIZON_Y - 40} glitter />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Sandy beach foreground */}
            <path d={`M 0 ${HORIZON_Y + 20} Q 540 ${HORIZON_Y - 15} ${W} ${HORIZON_Y + 25} L ${W} ${H} L 0 ${H} Z`} fill="#FDE68A" opacity={0.9} />
            <Oak x={140} y={HORIZON_Y + 35} s={0.58} seed={4} />
          </svg>
        </>
      );
    }

    case "office_board": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at 50% 35%, #1E3A8A 0%, #0F172A 70%, #020617 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 35} width={W} height={H - HORIZON_Y} fill="#1E293B" />
            <line x1={0} y1={HORIZON_Y + 35} x2={W} y2={HORIZON_Y + 35} stroke="#38BDF8" strokeWidth={4} />
            {/* Ticking Comic Wall Clock (matches reference images 1 & 2) */}
            <g transform={`translate(230, 820) rotate(${Math.sin(f * 0.45) * 3})`}>
              <circle cx={0} cy={0} r={54} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
              <circle cx={0} cy={0} r={46} fill="none" stroke="#94A3B8" strokeWidth={2} />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1={0}
                  y1={-38}
                  x2={0}
                  y2={-44}
                  stroke="#111827"
                  strokeWidth={deg % 90 === 0 ? 3.5 : 2}
                  transform={`rotate(${deg})`}
                />
              ))}
              <line x1={0} y1={0} x2={16} y2={-18} stroke="#111827" strokeWidth={4.5} strokeLinecap="round" />
              <line
                x1={0}
                y1={0}
                x2={Math.sin(f * 0.08) * 28}
                y2={-Math.cos(f * 0.08) * 28}
                stroke="#EF4444"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={0} cy={0} r={4.5} fill="#111827" />
              {/* Vibration lines around clock */}
              <path d="M -64 -18 Q -70 0 -64 18" stroke="#94A3B8" strokeWidth={2.5} fill="none" />
              <path d="M 64 -18 Q 70 0 64 18" stroke="#94A3B8" strokeWidth={2.5} fill="none" />
            </g>
            {/* Wooden Easel Flipchart with Long Checklist + Bar Chart in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 25})`}>
              {/* Wooden easel legs */}
              <line x1={-95} y1={-275} x2={-135} y2={25} stroke="#B45309" strokeWidth={12} strokeLinecap="round" />
              <line x1={95} y1={-275} x2={135} y2={25} stroke="#B45309" strokeWidth={12} strokeLinecap="round" />
              <line x1={0} y1={-305} x2={25} y2={15} stroke="#92400E" strokeWidth={10} strokeLinecap="round" />
              {/* White paper flipchart pad */}
              <rect x={-125} y={-275} width={250} height={265} rx={10} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
              {/* Top paper roll */}
              <ellipse cx={0} cy={-275} rx={130} ry={14} fill="#E2E8F0" stroke="#111827" strokeWidth={4} />
              {/* Checklist rows on left + animated bars on right */}
              {[-225, -185, -145, -105, -65].map((ry, idx) => (
                <g key={ry}>
                  <rect x={-98} y={ry - 12} width={18} height={18} rx={3} fill="#FFFFFF" stroke="#111827" strokeWidth={2.8} />
                  {idx < 3 && (
                    <polyline
                      points={`${-95},${ry - 3} ${-89},${ry + 3} ${-79},${ry - 9}`}
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth={3.2}
                    />
                  )}
                  <line x1={-68} y1={ry - 3} x2={15} y2={ry - 3} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
                </g>
              ))}
              {/* Mini bar chart at bottom right of easel */}
              {[38, 68, 52, 92].map((bh, i) => {
                const h = bh * Math.min(1, 0.35 + p * 0.65);
                return (
                  <rect
                    key={i}
                    x={32 + i * 20}
                    y={-30 - h}
                    width={14}
                    height={h}
                    rx={3}
                    fill={i === 3 ? "#EF4444" : i === 1 ? "#0284C7" : "#64748B"}
                  />
                );
              })}
            </g>
          </svg>
        </div>
      );
    }

    case "bank_finance": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #091526 0%, #16325B 65%, #0F172A 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 35} width={W} height={H - HORIZON_Y} fill="#1E293B" />
            {/* Bank Vault / Pillars in center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 15})`}>
              <polygon points="-180,-250 0,-330 180,-250" fill="#FDE047" stroke="#1E293B" strokeWidth={5} />
              <rect x={-165} y={-250} width={330} height={28} fill="#EAB308" />
              {[-120, -40, 40, 120].map((px) => (
                <rect key={px} x={px - 16} y={-222} width={32} height={210} fill="#E2E8F0" stroke="#475569" strokeWidth={3} />
              ))}
              <rect x={-175} y={-12} width={350} height={18} rx={6} fill="#94A3B8" />
            </g>
          </svg>
        </div>
      );
    }

    case "supermarket": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #0F172A 0%, #1E293B 65%, #334155 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Indoor Shopping Mall / Supermarket Tiled Floor (No countryside grass!) */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#CBD5E1" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#38BDF8" strokeWidth={5} />
            {[-380, -190, 190, 380].map((tx) => (
              <line key={tx} x1={W / 2 + tx * 0.6} y1={HORIZON_Y + 25} x2={W / 2 + tx * 1.4} y2={H} stroke="#94A3B8" strokeWidth={2.5} />
            ))}
            {/* Hanging Mall Promotional Signs ("SALE / NEW") */}
            {[240, 840].map((sx, idx) => (
              <g key={sx} transform={`translate(${sx}, 755)`}>
                <line x1={-45} y1={-150} x2={-45} y2={-35} stroke="#64748B" strokeWidth={3.5} />
                <line x1={45} y1={-150} x2={45} y2={-35} stroke="#64748B" strokeWidth={3.5} />
                <rect x={-85} y={-35} width={170} height={68} rx={10} fill={idx === 0 ? "#EF4444" : "#F59E0B"} stroke="#FFFFFF" strokeWidth={4} />
                <line x1={-55} y1={-8} x2={55} y2={-8} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
                <line x1={-35} y1={14} x2={35} y2={14} stroke="#FEF08A" strokeWidth={5} strokeLinecap="round" />
              </g>
            ))}
            {/* Multi-tier Retail Display Gondola in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-175} y={-235} width={350} height={225} rx={16} fill="#1E293B" stroke="#38BDF8" strokeWidth={5} />
              <rect x={-175} y={-235} width={350} height={38} rx={12} fill="#0284C7" />
              {[-145, -88, -30].map((sy, r) => (
                <g key={sy}>
                  <line x1={-150} y1={sy} x2={150} y2={sy} stroke="#64748B" strokeWidth={6} />
                  {[-112, -38, 36, 110].map((ix, c) => (
                    <g key={ix}>
                      <rect
                        x={ix - 20}
                        y={sy - 36}
                        width={40}
                        height={32}
                        rx={6}
                        fill={(r + c) % 3 === 0 ? "#FDE047" : (r + c) % 3 === 1 ? "#FB7185" : "#38BDF8"}
                        stroke="#0F172A"
                        strokeWidth={2.5}
                      />
                      <rect x={ix - 10} y={sy - 6} width={20} height={8} rx={2} fill="#22C55E" />
                    </g>
                  ))}
                </g>
              ))}
            </g>
          </svg>
        </div>
      );
    }

    case "library_study": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #1E1B4B 0%, #312E81 64%, #1E293B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Warm Library Floor & Wooden Baseboard */}
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#27150E" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#D97706" strokeWidth={5} />
            {/* Left & Right Tall Wooden Bookshelves Packed with Books */}
            {[170, 910].map((bx) => (
              <g key={bx} transform={`translate(${bx}, ${HORIZON_Y + 20})`}>
                <rect x={-110} y={-440} width={220} height={440} rx={8} fill="#451A03" stroke="#92400E" strokeWidth={5} />
                {[-350, -250, -150, -50].map((sy, r) => (
                  <g key={sy}>
                    <rect x={-102} y={sy} width={204} height={10} fill="#92400E" />
                    {[-86, -62, -38, -14, 12, 36, 62, 84].map((kx, c) => (
                      <rect
                        key={kx}
                        x={kx - 9}
                        y={sy - 68 - ((r + c) % 3) * 8}
                        width={18}
                        height={68 + ((r + c) % 3) * 8}
                        rx={3}
                        fill={(r + c) % 4 === 0 ? "#EF4444" : (r + c) % 4 === 1 ? "#FACC15" : (r + c) % 4 === 2 ? "#38BDF8" : "#22C55E"}
                        stroke="#111827"
                        strokeWidth={2}
                      />
                    ))}
                  </g>
                ))}
              </g>
            ))}
            {/* Hanging Green Bankers / Library Lamp in Center */}
            <g transform="translate(540, 740)">
              <line x1={0} y1={-140} x2={0} y2={0} stroke="#D97706" strokeWidth={4} />
              <circle cx={0} cy={28} r={75} fill="rgba(253, 224, 71, 0.2)" />
              <path d="M -52 12 L -32 -14 L 32 -14 L 52 12 Z" fill="#16A34A" stroke="#111827" strokeWidth={3.5} />
            </g>
            {/* Central Library Reading Desk with Stacked Hardcover Books & Globe */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 8})`}>
              <rect x={-160} y={-125} width={320} height={18} rx={6} fill="#B45309" stroke="#111827" strokeWidth={4} />
              <rect x={-130} y={-107} width={20} height={107} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
              <rect x={110} y={-107} width={20} height={107} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
              {/* Stack of Reference Books on Desk */}
              <rect x={-85} y={-143} width={76} height={18} rx={4} fill="#EF4444" stroke="#111827" strokeWidth={3} />
              <rect x={-78} y={-161} width={68} height={18} rx={4} fill="#38BDF8" stroke="#111827" strokeWidth={3} />
              <rect x={-72} y={-177} width={60} height={16} rx={4} fill="#FACC15" stroke="#111827" strokeWidth={3} />
              {/* Study Globe on Right Side of Desk */}
              <circle cx={58} cy={-162} r={24} fill="#38BDF8" stroke="#111827" strokeWidth={3.5} />
              <path d="M 58 -192 A 30 30 0 0 1 58 -132" fill="none" stroke="#F59E0B" strokeWidth={4} />
              <rect x={42} y={-132} width={32} height={8} rx={3} fill="#78350F" stroke="#111827" strokeWidth={2.5} />
            </g>
          </svg>
        </div>
      );
    }

    case "city_street": {
      return (
        <>
          <Land sky="harsh" horizon={HORIZON_Y} treeLine grass={90} />
          <Sun x={840} y={360} size={115} on={1} horizon={HORIZON_Y} />
          <Clouds sky="harsh" count={4} speed={0.45} seed={2} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Sidewalk curb & urban asphalt street (so buildings stand on a real street, not grass!) */}
            <rect x={0} y={HORIZON_Y} width={W} height={42} fill="#CBD5E1" stroke="#64748B" strokeWidth={3} />
            <rect x={0} y={HORIZON_Y + 42} width={W} height={150} fill="#1E293B" />
            <line x1={0} y1={HORIZON_Y + 192} x2={W} y2={HORIZON_Y + 192} stroke="#94A3B8" strokeWidth={4} />
            {/* Pedestrian Crosswalk Stripes in Center */}
            {[-45, -15, 15, 45].map((cy) => (
              <rect
                key={cy}
                x={W / 2 - 75}
                y={HORIZON_Y + 110 + cy}
                width={150}
                height={14}
                rx={3}
                fill="#F8FAFC"
                opacity={0.85}
              />
            ))}
            {/* Modern Glass Tech Office Towers */}
            {[125, 275, 435, 645, 805, 955].map((bx, i) => {
              const bh = 165 + (i % 3) * 75;
              return (
                <g key={bx}>
                  <rect x={bx - 52} y={HORIZON_Y - bh} width={104} height={bh} fill="#1E293B" stroke="#0F172A" strokeWidth={3.5} />
                  <rect x={bx - 40} y={HORIZON_Y - 36} width={80} height={36} fill="#0284C7" opacity={0.65} />
                  {[0, 1, 2, 3].map((r) => (
                    <rect
                      key={r}
                      x={bx - 34}
                      y={HORIZON_Y - bh + 22 + r * 32}
                      width={68}
                      height={14}
                      rx={2}
                      fill={i % 2 === 0 ? "#38BDF8" : "#FDE047"}
                      opacity={0.8}
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        </>
      );
    }

    case "gold_vault": {
      const tilt = Math.sin(f * 0.08) * 6;
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #1E1B4B 0%, #312E81 62%, #1E293B 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#0F172A" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#F59E0B" strokeWidth={5} />
            {/* Giant Bank Vault Door & Gold Bullion Balance Scale in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 12})`}>
              {/* Circular Steel Vault Door in Background */}
              <circle cx={0} cy={-165} r={130} fill="#1E293B" stroke="#94A3B8" strokeWidth={8} />
              <circle cx={0} cy={-165} r={105} fill="#0F172A" stroke="#F59E0B" strokeWidth={4} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1={0}
                  y1={-165}
                  x2={Math.cos((deg * Math.PI) / 180) * 65}
                  y2={-165 + Math.sin((deg * Math.PI) / 180) * 65}
                  stroke="#CBD5E1"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              ))}
              <circle cx={0} cy={-165} r={22} fill="#F59E0B" stroke="#111827" strokeWidth={4} />
              {/* Gold Pyramid & Balance Scale Pedestal in Foreground */}
              <rect x={-145} y={-22} width={290} height={24} rx={6} fill="#B45309" stroke="#FDE047" strokeWidth={3.5} />
              {/* Stacked 999.9 Gold Ingots */}
              {[
                [-85, -42],
                [-28, -42],
                [28, -42],
                [85, -42],
                [-56, -64],
                [0, -64],
                [56, -64],
                [-28, -86],
                [28, -86],
                [0, -108],
              ].map(([gx, gy], idx) => (
                <polygon
                  key={idx}
                  points={`${gx - 24},${gy + 20} ${gx + 24},${gy + 20} ${gx + 18},${gy} ${gx - 18},${gy}`}
                  fill="#FACC15"
                  stroke="#78350F"
                  strokeWidth={3}
                />
              ))}
              {/* Animated Balance Beam above Gold Pyramid */}
              <g transform={`translate(0, -155) rotate(${tilt})`}>
                <line x1={-110} y1={0} x2={110} y2={0} stroke="#FDE047" strokeWidth={6} strokeLinecap="round" />
                <polygon points="-130,28 -90,28 -110,0" fill="rgba(253, 224, 71, 0.35)" stroke="#FDE047" strokeWidth={2.5} />
                <polygon points="90,28 130,28 110,0" fill="rgba(56, 189, 248, 0.35)" stroke="#38BDF8" strokeWidth={2.5} />
              </g>
            </g>
          </svg>
        </div>
      );
    }

    case "mountain_chart": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #091526 0%, #1E293B 68%, #0F172A 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#0F172A" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#38BDF8" strokeWidth={4} />
            {/* Wall-Mounted Financial Trading Screen & Candlestick Chart in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 12})`}>
              {/* Pedestal Stand */}
              <rect x={-18} y={-65} width={36} height={65} fill="#475569" stroke="#111827" strokeWidth={3.5} />
              <rect x={-85} y={-8} width={170} height={14} rx={5} fill="#64748B" stroke="#111827" strokeWidth={3.5} />
              {/* Widescreen Trading Monitor */}
              <rect x={-210} y={-285} width={420} height={225} rx={16} fill="#091526" stroke="#38BDF8" strokeWidth={5} />
              {[-235, -185, -135].map((gy) => (
                <line key={gy} x1={-185} y1={gy} x2={185} y2={gy} stroke="rgba(148, 163, 184, 0.22)" strokeWidth={2} strokeDasharray="6 6" />
              ))}
              {/* Green Bull Candlesticks & Red Crash Candlesticks */}
              {[
                {x: -155, top: -155, h: 42, up: true},
                {x: -105, top: -195, h: 52, up: true},
                {x: -55, top: -245, h: 58, up: true},
                {x: -5, top: -255, h: 78, up: false},
                {x: 45, top: -185, h: 68, up: false},
                {x: 95, top: -165, h: 46, up: true},
                {x: 145, top: -205, h: 54, up: true},
              ].map((c, idx) => (
                <g key={idx}>
                  <line x1={c.x} y1={c.top - 14} x2={c.x} y2={c.top + c.h + 14} stroke={c.up ? "#22C55E" : "#EF4444"} strokeWidth={3.5} />
                  <rect
                    x={c.x - 12}
                    y={c.top}
                    width={24}
                    height={c.h}
                    rx={3}
                    fill={c.up ? "#22C55E" : "#EF4444"}
                    stroke="#0F172A"
                    strokeWidth={2}
                  />
                </g>
              ))}
              {/* Trendline Overlay */}
              <polyline
                points="-155,-135 -105,-175 -55,-235 -5,-180 45,-125 95,-150 145,-190"
                fill="none"
                stroke="#FACC15"
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>
      );
    }

    case "fed_rate_room": {
      const leverAngle = lerp(-28, 28, (Math.sin(f * 0.06) + 1) * 0.5);
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #0F172A 0%, #1E3A8A 66%, #091526 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#0F172A" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#FACC15" strokeWidth={4} />
            {/* Central Bank / FED Interest Rate Control Console & Gauge */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 10})`}>
              <rect x={-165} y={-250} width={330} height={240} rx={18} fill="#1E293B" stroke="#38BDF8" strokeWidth={5} />
              {/* Semi-circular Rate Meter */}
              <path d="M -95 -135 A 95 95 0 0 1 95 -135" fill="#0F172A" stroke="#FACC15" strokeWidth={6} />
              <g transform={`translate(0, -135) rotate(${leverAngle})`}>
                <line x1={0} y1={0} x2={0} y2={-78} stroke="#EF4444" strokeWidth={7} strokeLinecap="round" />
                <circle cx={0} cy={-78} r={11} fill="#EF4444" stroke="#FFFFFF" strokeWidth={3} />
              </g>
              <circle cx={0} cy={-135} r={14} fill="#FACC15" stroke="#111827" strokeWidth={3} />
              {/* Indicator Bars below Gauge */}
              <rect x={-115} y={-95} width={95} height={26} rx={6} fill="#22C55E" />
              <rect x={20} y={-95} width={95} height={26} rx={6} fill="#EF4444" />
              <rect x={-115} y={-52} width={230} height={18} rx={6} fill="#334155" />
            </g>
          </svg>
        </div>
      );
    }

    case "interview_room": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #E2E8F0 0%, #F8FAFC 68%, #CBD5E1 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#CBD5E1" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#334155" strokeWidth={4} />
            {/* Office Glass Partition & Contract Evaluation Board */}
            <rect x={350} y={710} width={380} height={190} rx={12} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
            <circle cx={420} cy={780} r={28} fill="#DCFCE7" stroke="#16A34A" strokeWidth={4} />
            <polyline points="406,780 416,790 435,768" fill="none" stroke="#16A34A" strokeWidth={5} strokeLinecap="round" />
            <line x1={470} y1={765} x2={680} y2={765} stroke="#1E293B" strokeWidth={7} strokeLinecap="round" />
            <line x1={470} y1={795} x2={630} y2={795} stroke="#38BDF8" strokeWidth={6} strokeLinecap="round" />
            <line x1={400} y1={845} x2={680} y2={845} stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />
            {/* Interview / Contract Signing Table in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 6})`}>
              <rect x={-155} y={-115} width={310} height={18} rx={6} fill="#F8FAFC" stroke="#111827" strokeWidth={4} />
              <rect x={-125} y={-97} width={20} height={97} fill="#64748B" stroke="#111827" strokeWidth={3.5} />
              <rect x={105} y={-97} width={20} height={97} fill="#64748B" stroke="#111827" strokeWidth={3.5} />
              {/* Offer Contract + Stamp + Laptop on Table */}
              <rect x={-75} y={-135} width={56} height={20} rx={3} fill="#FEF08A" stroke="#111827" strokeWidth={3} />
              <rect x={18} y={-165} width={76} height={50} rx={5} fill="#1E293B" stroke="#111827" strokeWidth={3.5} />
            </g>
          </svg>
        </div>
      );
    }

    case "remote_workspace": {
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #DBEAFE 0%, #F0F9FF 68%, #CBD5E1 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <rect x={0} y={HORIZON_Y + 25} width={W} height={H - HORIZON_Y} fill="#CBD5E1" />
            <line x1={0} y1={HORIZON_Y + 25} x2={W} y2={HORIZON_Y + 25} stroke="#475569" strokeWidth={4} />
            {/* Sunny Home Window + Mon–Fri Calendar on Wall */}
            <g transform="translate(260, 810)">
              <rect x={-95} y={-110} width={190} height={175} rx={12} fill="#BAE6FD" stroke="#111827" strokeWidth={4.5} />
              <circle cx={42} cy={-55} r={24} fill="#FACC15" />
              <line x1={0} y1={-110} x2={0} y2={65} stroke="#111827" strokeWidth={4} />
              <line x1={-95} y1={-22} x2={95} y2={-22} stroke="#111827" strokeWidth={4} />
            </g>
            {/* 5-Day Mon–Fri Remote Schedule Board on Right Wall */}
            <g transform="translate(800, 800)">
              <rect x={-110} y={-85} width={220} height={140} rx={12} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
              <rect x={-110} y={-85} width={220} height={32} rx={10} fill="#22C55E" stroke="#111827" strokeWidth={3.5} />
              {[-72, -36, 0, 36, 72].map((cx) => (
                <rect key={cx} x={cx - 13} y={-28} width={26} height={52} rx={5} fill="#DCFCE7" stroke="#16A34A" strokeWidth={2.8} />
              ))}
            </g>
            {/* Ergonomic Home-Office Desk in Center */}
            <g transform={`translate(${W / 2}, ${FLOOR_Y - 6})`}>
              <rect x={-160} y={-125} width={320} height={18} rx={6} fill="#F59E0B" stroke="#111827" strokeWidth={4} />
              <rect x={-130} y={-107} width={18} height={107} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
              <rect x={112} y={-107} width={18} height={107} fill="#78350F" stroke="#111827" strokeWidth={3.5} />
              {/* Dual Monitor + Coffee Mug on WFH Desk */}
              <rect x={-85} y={-195} width={96} height={62} rx={6} fill="#0F172A" stroke="#111827" strokeWidth={3.5} />
              <rect x={-45} y={-133} width={16} height={10} fill="#475569" />
              <rect x={45} y={-152} width={24} height={27} rx={4} fill="#EF4444" stroke="#111827" strokeWidth={3} />
            </g>
          </svg>
        </div>
      );
    }

    case "street_vendor": {
      const steamOffset = (f * 1.4) % 34;
      const ctxLower = `${contextText} ${act?.title ?? ""} ${act?.statLeft ?? ""} ${act?.statRight ?? ""}`.toLowerCase();
      const cartTopBanner =
        /(phở|bún|hủ tiếu|cháo)/i.test(ctxLower)
          ? "XE PHỞ • HỦ TIẾU GÕ"
          : /(bánh mì|bánh bao|bánh tráng)/i.test(ctxLower)
            ? "XE BÁNH MÌ NÓNG GIÒN"
            : /(cà phê|trà sữa|nước ép)/i.test(ctxLower)
              ? "XE CÀ PHÊ MANG ĐI"
              : /(trái cây|hoa quả|xoài|ổi)/i.test(ctxLower)
                ? "XE TRÁI CÂY TƯƠI"
                : /(nước mía|trà đá)/i.test(ctxLower)
                  ? "XE TRÀ ĐÁ • NƯỚC MÍA"
                  : /(xôi)/i.test(ctxLower)
                    ? "XE HÀNG RONG • XÔI NÓNG"
                    : act?.statLeft
                      ? trimWordsToFit(act.statLeft.toUpperCase(), 22)
                      : "XE ĐẨY HÀNG RONG";
      const cartBottomBanner = act?.statRight
        ? trimWordsToFit(act.statRight.toUpperCase(), 18)
        : "ĐÚNG GIỜ • QUEN KHÁCH";
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #1E3A5F 0%, #38BDF8 62%, #475569 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Vietnamese Street Shopfronts & Shophouses in Background */}
            <rect x={60} y={660} width={320} height={HORIZON_Y - 650} rx={8} fill="#FEF3C7" stroke="#111827" strokeWidth={3.5} />
            <rect x={60} y={840} width={320} height={46} rx={6} fill="#DC2626" stroke="#111827" strokeWidth={3} />
            <text x={220} y={870} textAnchor="middle" fontSize={20} fontWeight={900} fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif">
              {act?.statLeft ? trimWordsToFit(act.statLeft.toUpperCase(), 20) : "PHỐ ẨM THỰC VỈA HÈ"}
            </text>
            <rect x={700} y={690} width={320} height={HORIZON_Y - 680} rx={8} fill="#E0F2FE" stroke="#111827" strokeWidth={3.5} />
            <rect x={700} y={850} width={320} height={44} rx={6} fill="#0284C7" stroke="#111827" strokeWidth={3} />
            <text x={860} y={878} textAnchor="middle" fontSize={19} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
              {act?.statRight ? trimWordsToFit(act.statRight.toUpperCase(), 20) : "GÓC PHỐ QUEN"}
            </text>

            {/* Sidewalk Brick Pavement & Curb */}
            <rect x={0} y={HORIZON_Y} width={W} height={140} fill="#94A3B8" stroke="#111827" strokeWidth={3.5} />
            <rect x={0} y={HORIZON_Y + 140} width={W} height={H - HORIZON_Y - 140} fill="#334155" />
            <line x1={0} y1={HORIZON_Y + 140} x2={W} y2={HORIZON_Y + 140} stroke="#FACC15" strokeWidth={6} strokeDasharray="36 20" />

            {/* Red & Blue Plastic Sidewalk Stools (Ghế nhựa vỉa hè) */}
            {/* Red Plastic Sidewalk Stool (Ghế nhựa đỏ vỉa hè) placed cleanly beside customer */}
            <g transform={`translate(790, ${FLOOR_Y - 8})`}>
              <rect x={-22} y={-36} width={44} height={10} rx={3} fill="#EF4444" stroke="#111827" strokeWidth={2.8} />
              <polygon points="-18,-26 -24,6 -12,6 -10,-26" fill="#DC2626" stroke="#111827" strokeWidth={2.5} />
              <polygon points="18,-26 24,6 12,6 10,-26" fill="#DC2626" stroke="#111827" strokeWidth={2.5} />
            </g>

            {/* Centerpiece: Vietnamese Street Vendor Pushcart (Xe Đẩy Hàng Rong) */}
            <g transform={`translate(465, ${FLOOR_Y - 4})`}>
              {/* Umbrella Pole & Striped Hawker Umbrella Canopy */}
              <line x1={0} y1={-130} x2={0} y2={-340} stroke="#334155" strokeWidth={7} />
              <path d="M -145 -290 Q 0 -375 145 -290 Z" fill="#EF4444" stroke="#111827" strokeWidth={4} />
              <path d="M -85 -290 Q 0 -365 85 -290 Z" fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
              <path d="M -28 -290 Q 0 -358 28 -290 Z" fill="#22C55E" stroke="#111827" strokeWidth={3} />

              {/* Push Handle on the left (for the Seller) */}
              <path d="M -115 -140 L -150 -162 L -150 -132" fill="none" stroke="#111827" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />

              {/* Glass Display Case (Tủ kính trưng bày đồ ăn) */}
              <rect x={-105} y={-235} width={210} height={95} rx={6} fill="rgba(224, 242, 254, 0.78)" stroke="#111827" strokeWidth={4} />
              {/* Top Signboard on Glass Case */}
              <rect x={-110} y={-268} width={220} height={36} rx={6} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
              <text x={0} y={-244} textAnchor="middle" fontSize={17.5} fontWeight={900} fill="#111827" fontFamily="Be Vietnam Pro, sans-serif">
                {cartTopBanner}
              </text>

              {/* Steaming Sticky-Rice / Broth Pot inside/on Cart + Animated Rising Steam */}
              <ellipse cx={-38} cy={-158} rx={36} ry={12} fill="#94A3B8" stroke="#111827" strokeWidth={3} />
              <rect x={-74} y={-192} width={72} height={36} rx={5} fill="#CBD5E1" stroke="#111827" strokeWidth={3.2} />
              <ellipse cx={-38} cy={-192} rx={34} ry={10} fill="#FDE047" stroke="#111827" strokeWidth={2.8} />
              {/* Animated Steam Puffs rising from the hot pot */}
              <path
                d={`M -52 ${-202 - steamOffset * 0.7} Q -60 ${-216 - steamOffset * 0.7} -46 ${-228 - steamOffset * 0.7}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={Math.max(0.2, 1 - steamOffset / 34)}
              />
              <path
                d={`M -26 ${-206 - ((steamOffset + 15) % 34) * 0.7} Q -18 ${-220 - ((steamOffset + 15) % 34) * 0.7} -30 ${-232 - ((steamOffset + 15) % 34) * 0.7}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={Math.max(0.2, 1 - ((steamOffset + 15) % 34) / 34)}
              />

              {/* Stacked Banh Mi / Food Trays & Sauce Bottles on Right Half of Glass Case */}
              <ellipse cx={46} cy={-162} rx={38} ry={14} fill="#F59E0B" stroke="#111827" strokeWidth={3} />
              <rect x={22} y={-205} width={16} height={32} rx={4} fill="#EF4444" stroke="#111827" strokeWidth={2.5} />
              <rect x={44} y={-202} width={16} height={29} rx={4} fill="#22C55E" stroke="#111827" strokeWidth={2.5} />

              {/* Lower Metal Pushcart Body */}
              <rect x={-115} y={-140} width={230} height={96} rx={8} fill="#0284C7" stroke="#111827" strokeWidth={4.2} />
              <rect x={-100} y={-124} width={200} height={64} rx={6} fill="#FEF08A" stroke="#111827" strokeWidth={3} />
              <text x={0} y={-84} textAnchor="middle" fontSize={19.5} fontWeight={900} fill="#DC2626" fontFamily="Be Vietnam Pro, sans-serif">
                {cartBottomBanner}
              </text>

              {/* Two Spoked Cart Wheels */}
              {[-72, 72].map((wx) => (
                <g key={wx} transform={`translate(${wx}, -26)`}>
                  <circle cx={0} cy={0} r={32} fill="#1E293B" stroke="#111827" strokeWidth={4.5} />
                  <circle cx={0} cy={0} r={21} fill="#E2E8F0" stroke="#111827" strokeWidth={3} />
                  <line x1={-20} y1={0} x2={20} y2={0} stroke="#111827" strokeWidth={2.5} />
                  <line x1={0} y1={-20} x2={0} y2={20} stroke="#111827" strokeWidth={2.5} />
                  <circle cx={0} cy={0} r={6} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                </g>
              ))}
            </g>
          </svg>
        </div>
      );
    }

    case "sidewalk_tea": {
      const ctxLower = `${contextText} ${act?.title ?? ""} ${act?.statLeft ?? ""} ${act?.statRight ?? ""}`.toLowerCase();
      const leftStallBanner = /(bánh mì)/i.test(ctxLower)
        ? "HÀNG BÁNH MÌ"
        : /(phở|bún)/i.test(ctxLower)
          ? "HÀNG PHỞ • BÚN"
          : /(xôi)/i.test(ctxLower)
            ? "HÀNG XÔI NÓNG"
            : act?.statLeft
              ? trimWordsToFit(act.statLeft.toUpperCase(), 16)
              : "QUẦY ĐỒ ĂN";
      const rightStallBanner = /(cà phê)/i.test(ctxLower)
        ? "CÀ PHÊ VỈA HÈ"
        : /(nước|trà đá|nước mía)/i.test(ctxLower)
          ? "TRÀ ĐÁ • NƯỚC MÍA"
          : act?.statRight
            ? trimWordsToFit(act.statRight.toUpperCase(), 16)
            : "QUẦY ĐỒ UỐNG";
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #1E293B 0%, #0EA5E9 60%, #475569 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Sidewalk Pavement */}
            <rect x={0} y={HORIZON_Y} width={W} height={145} fill="#94A3B8" stroke="#111827" strokeWidth={3.5} />
            <rect x={0} y={HORIZON_Y + 145} width={W} height={H - HORIZON_Y - 145} fill="#334155" />

            {/* Background Shophouses */}
            <rect x={60} y={HORIZON_Y - 580} width={310} height={580} rx={6} fill="#FEF3C7" stroke="#111827" strokeWidth={3.5} />
            <rect x={60} y={HORIZON_Y - 410} width={310} height={46} fill="#DC2626" stroke="#111827" strokeWidth={3} />
            <text x={215} y={HORIZON_Y - 380} textAnchor="middle" fontSize={20} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
              {act?.statLeft ? trimWordsToFit(act.statLeft.toUpperCase(), 20) : "HÀNG QUÁN SÁT VÁCH"}
            </text>
            <rect x={710} y={HORIZON_Y - 540} width={310} height={540} rx={6} fill="#E0F2FE" stroke="#111827" strokeWidth={3.5} />
            <rect x={710} y={HORIZON_Y - 380} width={310} height={46} fill="#0284C7" stroke="#111827" strokeWidth={3} />
            <text x={865} y={HORIZON_Y - 350} textAnchor="middle" fontSize={20} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
              {act?.statRight ? trimWordsToFit(act.statRight.toUpperCase(), 20) : "TƯƠNG TRỢ VỈA HÈ"}
            </text>

            {/* Left Stall: Hàng Xôi Nóng */}
            <g transform={`translate(355, ${FLOOR_Y - 6})`}>
              <line x1={0} y1={-120} x2={0} y2={-295} stroke="#334155" strokeWidth={6} />
              <path d="M -115 -250 Q 0 -325 115 -250 Z" fill="#EF4444" stroke="#111827" strokeWidth={3.8} />
              <rect x={-85} y={-195} width={170} height={68} rx={6} fill="rgba(254, 249, 195, 0.85)" stroke="#111827" strokeWidth={3.5} />
              <rect x={-90} y={-127} width={180} height={82} rx={8} fill="#EA580C" stroke="#111827" strokeWidth={3.8} />
              <text x={0} y={-78} textAnchor="middle" fontSize={18} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
                {leftStallBanner}
              </text>
              <circle cx={-52} cy={-24} r={24} fill="#1E293B" stroke="#111827" strokeWidth={3.8} />
              <circle cx={52} cy={-24} r={24} fill="#1E293B" stroke="#111827" strokeWidth={3.8} />
            </g>

            {/* Right Stall: Hàng Nước / Trà Đá Sát Vách */}
            <g transform={`translate(725, ${FLOOR_Y - 6})`}>
              <line x1={0} y1={-120} x2={0} y2={-295} stroke="#334155" strokeWidth={6} />
              <path d="M -115 -250 Q 0 -325 115 -250 Z" fill="#16A34A" stroke="#111827" strokeWidth={3.8} />
              <rect x={-85} y={-195} width={170} height={68} rx={6} fill="rgba(224, 242, 254, 0.85)" stroke="#111827" strokeWidth={3.5} />
              {/* Iced Tea Pitcher & Cups on the Drink Cart */}
              <rect x={-48} y={-182} width={28} height={46} rx={5} fill="#22C55E" stroke="#111827" strokeWidth={2.8} />
              <rect x={-6} y={-168} width={18} height={32} rx={3} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
              <rect x={22} y={-168} width={18} height={32} rx={3} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
              <rect x={-90} y={-127} width={180} height={82} rx={8} fill="#0284C7" stroke="#111827" strokeWidth={3.8} />
              <text x={0} y={-78} textAnchor="middle" fontSize={18} fontWeight={900} fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif">
                {rightStallBanner}
              </text>
              <circle cx={-52} cy={-24} r={24} fill="#1E293B" stroke="#111827" strokeWidth={3.8} />
              <circle cx={52} cy={-24} r={24} fill="#1E293B" stroke="#111827" strokeWidth={3.8} />
            </g>
          </svg>
        </div>
      );
    }

    case "race_track": {
      const car1X = lerp(290, 560, p) + Math.sin(f * 0.25) * 8;
      const car2X = lerp(210, 440, p) + Math.cos(f * 0.22) * 8;
      const stripeShift = (f * 14) % 80;
      return (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, #091526 0%, #1E293B 58%, #334155 100%)",
          }}
        >
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            {/* Grandstand Stadium Lights & Racing Arch */}
            <g transform="translate(540, 880)">
              <rect x={-380} y={-110} width={22} height={480} fill="#475569" stroke="#111827" strokeWidth={3.5} />
              <rect x={358} y={-110} width={22} height={480} fill="#475569" stroke="#111827" strokeWidth={3.5} />
              <rect x={-410} y={-145} width={820} height={68} rx={12} fill="#DC2626" stroke="#111827" strokeWidth={4} />
              <text x={0} y={-102} textAnchor="middle" fontSize={28} fontWeight={900} fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif">
                🏁 ĐƯỜNG ĐUA TỐC ĐỘ • GRAND PRIX 🏁
              </text>
            </g>

            {/* Asphalt Racing Track & Red-White Racing Curbs */}
            <rect x={0} y={HORIZON_Y - 10} width={W} height={210} fill="#1E293B" stroke="#111827" strokeWidth={4} />
            {Array.from({length: 16}, (_, i) => (
              <rect
                key={`curb-top-${i}`}
                x={i * 80 - stripeShift}
                y={HORIZON_Y - 10}
                width={40}
                height={18}
                fill={i % 2 === 0 ? "#EF4444" : "#FFFFFF"}
              />
            ))}
            {Array.from({length: 16}, (_, i) => (
              <rect
                key={`curb-bot-${i}`}
                x={i * 80 - stripeShift}
                y={HORIZON_Y + 182}
                width={40}
                height={18}
                fill={i % 2 === 0 ? "#FFFFFF" : "#EF4444"}
              />
            ))}

            {/* High-Speed Dashed Center Lane */}
            {Array.from({length: 9}, (_, i) => (
              <rect
                key={`lane-${i}`}
                x={((i * 150 - f * 18) % 1250 + 1250) % 1250 - 100}
                y={HORIZON_Y + 84}
                width={75}
                height={10}
                rx={4}
                fill="#FACC15"
              />
            ))}

            {/* Rival Race Car #2 (Blue/Cyan F1 in upper lane) */}
            <g transform={`translate(${car2X}, ${HORIZON_Y + 42}) scale(0.86)`}>
              <path d="M -145 -8 L -185 -18 L -165 0 L -190 12 L -145 8 Z" fill="#38BDF8" />
              <polygon points="-135,12 -125,-28 -45,-32 45,-22 135,4 145,18 -135,18" fill="#0284C7" stroke="#111827" strokeWidth={4} />
              <rect x={-145} y={-48} width={26} height={36} rx={4} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
              <circle cx={-82} cy={18} r={26} fill="#0F172A" stroke="#E2E8F0" strokeWidth={5} />
              <circle cx={86} cy={18} r={26} fill="#0F172A" stroke="#E2E8F0" strokeWidth={5} />
            </g>

            {/* Lead Formula-1 / Supercar #1 (Red/Gold with Nitro Flame) */}
            <g transform={`translate(${car1X}, ${HORIZON_Y + 132})`}>
              {/* Nitro Exhaust Flame */}
              <path d="M -145 -6 L -205 -22 L -175 -2 L -215 12 L -145 10 Z" fill="#F97316" />
              <path d="M -145 -2 L -180 -10 L -162 2 L -185 8 L -145 6 Z" fill="#FEF08A" />
              {/* Rear Wing Spoiler */}
              <rect x={-148} y={-54} width={30} height={42} rx={5} fill="#111827" stroke="#FACC15" strokeWidth={3.5} />
              {/* Aerodynamic F1 Body */}
              <path
                d="M -135 16 L -122 -26 L -35 -36 L 45 -24 L 145 4 L 155 18 Z"
                fill="#EF4444"
                stroke="#111827"
                strokeWidth={4.5}
              />
              {/* Cockpit & Racing Number #1 */}
              <path d="M -52 -34 L 18 -34 L 42 -16 L -65 -16 Z" fill="#38BDF8" stroke="#111827" strokeWidth={3} />
              <circle cx={-8} cy={-4} r={16} fill="#FFFFFF" stroke="#111827" strokeWidth={3} />
              <text x={-8} y={3} textAnchor="middle" fontSize={18} fontWeight={900} fill="#111827" fontFamily="Be Vietnam Pro, sans-serif">
                1
              </text>
              {/* Racing Slicks */}
              <circle cx={-86} cy={18} r={29} fill="#0F172A" stroke="#FACC15" strokeWidth={5.5} />
              <circle cx={92} cy={18} r={29} fill="#0F172A" stroke="#FACC15" strokeWidth={5.5} />
            </g>
          </svg>
        </div>
      );
    }

    case "park_dawn":
    default: {
      return (
        <>
          <Land sky="dawn" horizon={HORIZON_Y} treeLine grass={100} />
          <Stars count={35} seed={15} horizon={HORIZON_Y} on={0.45} />
          <Sun x={540} y={lerp(HORIZON_Y - 30, HORIZON_Y - 130, p)} size={135} on={1} horizon={HORIZON_Y} />
          <Clouds sky="dawn" count={4} speed={0.4} seed={6} horizon={HORIZON_Y} />
          <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
            <Oak x={140} y={HORIZON_Y + 25} s={0.55} seed={3} />
            <Tent x={890} y={HORIZON_Y + 45} s={0.82} />
            <Campfire x={540} y={FLOOR_Y + 8} s={1.1} />
          </svg>
        </>
      );
    }
  }
};

/** Trim a string on a clean word boundary so a Vietnamese word is NEVER cut in half */
const trimWordsToFit = (s: string, maxChars: number): string => {
  const clean = s.trim();
  if (clean.length <= maxChars) return clean;
  const words = clean.split(/\s+/);
  let out = "";
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > maxChars) break;
    out = next;
  }
  return out || clean.slice(0, maxChars);
};

/**
 * Guarantees that any SVG <text> rendered inside a container of width `boxW`
 * NEVER overflows or touches its left/right border:
 * 1) Automatically scales down `fontSize` when `text` is long relative to `boxW`.
 * 2) Adds `textLength` + `lengthAdjust="spacingAndGlyphs"` if estimated width approaches `boxW - pad`.
 */
const fitSvgText = (
  text: string | undefined | null,
  boxW: number,
  baseFs = 14,
  pad = 30,
): {fontSize: number; textLength?: number; lengthAdjust?: "spacingAndGlyphs"} => {
  const s = (text || "").trim();
  const len = Math.max(1, s.length);
  const availW = Math.max(36, boxW - pad);
  const maxFsByWidth = Math.floor((availW / (len * 0.74)) * 2) / 2;
  const fontSize = Math.max(8.5, Math.min(baseFs, maxFsByWidth));
  const estW = len * fontSize * 0.67;
  if (estW > availW) {
    return {
      fontSize,
      textLength: Math.round(availW),
      lengthAdjust: "spacingAndGlyphs",
    };
  }
  return {fontSize};
};

/**
 * Safely sanitize AI-generated custom SVG markup:
 * 1) Auto-convert small/medium <circle> badges into rounded capsule pills (<rect rx=...>) whenever centered <text> inside them is wider than the circle diameter (e.g., "TỪ CHUẨN" or "LÝ TIỂU LONG" inside r="35"), while keeping short 1–3 char badges ("VS", "?", "4%") circular.
 * 2) Auto-expand narrow <rect> / <ellipse> containers and clamp <text> font-size + textLength to container bounds so text NEVER overflows or clips its container!
 */
const sanitizeCustomSvg = (rawSvg?: string): string => {
  if (!rawSvg || typeof rawSvg !== "string") return "";
  let svg = rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/<\/?svg[^>]*>/gi, "")
    .replace(/>LO HỔNG KIẾN</g, ">LO HỔNG KIẾN THỨC<");

  const getAttrNum = (attrs: string, name: string): number | null => {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*["'](-?\\d+(?:\\.\\d+)?)["']`, "i"));
    return m ? parseFloat(m[1]) : null;
  };
  const getAttrStr = (attrs: string, name: string): string | null => {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"));
    return m ? m[1] : null;
  };

  // Pre-scan parent card <rect>s and <circle>s so we know spatial boundaries before sizing <text>
  const parentCards: Array<{x: number; y: number; w: number; h: number}> = [];
  const innerRects: Array<{x: number; y: number; w: number; h: number}> = [];
  for (const m of svg.matchAll(/<rect\b([^>]*?)\/?>/gi)) {
    const attrs = m[1];
    const rx = getAttrNum(attrs, "x");
    const ry = getAttrNum(attrs, "y");
    const rw = getAttrNum(attrs, "width");
    const rh = getAttrNum(attrs, "height");
    if (rx === null || ry === null || rw === null || rh === null) continue;
    if (rw >= 130 && rw <= 260 && rh >= 95) {
      parentCards.push({x: rx, y: ry, w: rw, h: rh});
    } else if (rw < 395 && rh < 95) {
      innerRects.push({x: rx, y: ry, w: rw, h: rh});
    }
  }

  const circles: Array<{cx: number; cy: number; r: number; fill: string}> = [];
  for (const m of svg.matchAll(/<circle\b([^>]*?)\/?>/gi)) {
    const attrs = m[1];
    const cx = getAttrNum(attrs, "cx");
    const cy = getAttrNum(attrs, "cy");
    const r = getAttrNum(attrs, "r");
    const fill = (getAttrStr(attrs, "fill") || "").toLowerCase();
    if (cx !== null && cy !== null && r !== null) {
      circles.push({cx, cy, r, fill});
    }
  }

  // Collect all <text> positions and their required pixel width
  const textItems: Array<{x: number; y: number; reqWidth: number; maxCardW: number}> = [];
  svg = svg.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi, (full, attrs, innerText) => {
    const cleanText = String(innerText)
      .replace(/&gt;/g, ">")
      .replace(/&lt;/g, "<")
      .replace(/&amp;/g, "&")
      .replace(/<[^>]*>/g, "")
      .trim();
    const charLen = cleanText.length;
    const tx = getAttrNum(attrs, "x") ?? 0;
    const ty = getAttrNum(attrs, "y") ?? 0;
    const origFs = getAttrNum(attrs, "font-size") ?? 15;
    let maxSafeFs =
      charLen >= 28
        ? 10
        : charLen >= 22
          ? 11
          : charLen >= 18
            ? 11.5
            : charLen >= 14
              ? 12
              : charLen >= 10
                ? 13
                : origFs;

    let maxCardW = Math.abs(tx) <= 35 ? 380 : 196;
    let enclosingRectW: number | null = null;
    if (charLen > 0) {
      // Check if text sits inside a parent card (e.g. left green card or right orange card)
      for (const card of parentCards) {
        if (tx >= card.x + 8 && tx <= card.x + card.w - 8 && ty >= card.y && ty <= card.y + card.h + 8) {
          maxCardW = Math.min(maxCardW, card.w - 22);
        }
      }

      // Check if text sits inside a concentric/donut/prohibition circle that cannot become a wider pill
      for (const c of circles) {
        const inCircle = Math.abs(tx - c.cx) <= 18 && Math.abs(ty - c.cy) <= Math.max(20, c.r * 0.75);
        if (!inCircle) continue;
        const hasConcentricPartner = circles.some(
          (other) => other !== c && Math.hypot(other.cx - c.cx, other.cy - c.cy) <= 10 && Math.abs(other.r - c.r) >= 12
        );
        if (hasConcentricPartner || c.r > 62 || c.fill === "none") {
          const maxCircleTextW = Math.max(36, c.r * 2 - 22);
          maxCardW = Math.min(maxCardW, maxCircleTextW);
          const fitCircleFs = Math.max(8, Math.floor(((maxCircleTextW - 14) / (charLen * 0.75)) * 2) / 2);
          maxSafeFs = Math.min(maxSafeFs, fitCircleFs);
        }
      }

      // Check if text sits inside an innerRect
      for (const ir of innerRects) {
        const irCx = ir.x + ir.w / 2;
        if (Math.abs(tx - irCx) <= 24 && ty >= ir.y - 4 && ty <= ir.y + ir.h + 6) {
          enclosingRectW = enclosingRectW !== null ? Math.min(enclosingRectW, ir.w) : ir.w;
          const blockedByRing = circles.some(
            (c) => c.fill === "none" && Math.abs(c.cx - irCx) <= 18 && Math.abs(c.cy - (ir.y + ir.h / 2)) <= 24
          );
          if (blockedByRing) {
            maxCardW = Math.min(maxCardW, ir.w - 16);
          }
        }
      }

      // Ensure font-size never forces text wider than its container bound
      const effectiveBoundW = enclosingRectW !== null ? Math.min(maxCardW, Math.max(enclosingRectW, maxCardW)) : maxCardW;
      const fitCardFs = Math.max(8, Math.floor(((effectiveBoundW - 26) / (charLen * 0.75)) * 2) / 2);
      maxSafeFs = Math.min(maxSafeFs, fitCardFs);
    }

    const clampedFs = Math.min(origFs, maxSafeFs);
    const estRenderedW = charLen * clampedFs * 0.75 + 34;

    if (charLen > 0) {
      textItems.push({
        x: tx,
        y: ty,
        reqWidth: Math.ceil(estRenderedW),
        maxCardW,
      });
    }

    let nextAttrs = attrs;
    if (/font-size\s*=/i.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(/font-size=(["'])(\d+(?:\.\d+)?)\1/i, `font-size=$1${clampedFs}$1`);
    } else {
      nextAttrs += ` font-size="${clampedFs}"`;
    }
    if (!/font-family\s*=/i.test(nextAttrs)) {
      nextAttrs += ` font-family="Be Vietnam Pro, Inter, system-ui, sans-serif"`;
    }
    // Hard browser-level safety net: if text could still approach maxCardW, add textLength
    const maxAllowedTextW = Math.max(34, maxCardW - 24);
    if (charLen >= 6 && charLen * clampedFs * 0.68 > maxAllowedTextW && !/\btextLength\s*=/i.test(nextAttrs)) {
      nextAttrs += ` textLength="${Math.round(maxAllowedTextW)}" lengthAdjust="spacingAndGlyphs"`;
    }
    return `<text${nextAttrs}>${innerText}</text>`;
  });

  // Auto-convert small/medium <circle> badges into rounded capsule pills (<rect>) when centered <text> overflows the circle!
  svg = svg.replace(/<circle\b([^>]*?)\/?>/gi, (full, attrs) => {
    const cx = getAttrNum(attrs, "cx");
    const cy = getAttrNum(attrs, "cy");
    const r = getAttrNum(attrs, "r");
    const fill = (getAttrStr(attrs, "fill") || "").toLowerCase();
    if (cx === null || cy === null || r === null) return full;
    if (r > 62 || r < 14 || fill === "none" || fill === "transparent") return full;

    // Skip concentric rings / target / clock circles
    const hasConcentricPartner = circles.some(
      (other) => Math.hypot(other.cx - cx, other.cy - cy) <= 10 && Math.abs(other.r - r) >= 12
    );
    if (hasConcentricPartner) return full;

    let neededW = 0;
    let boundW = 192;
    for (const t of textItems) {
      const horizAligned = Math.abs(t.x - cx) <= 16;
      const vertInside = Math.abs(t.y - cy) <= Math.max(18, r * 0.72);
      if (horizAligned && vertInside && t.reqWidth > r * 2 - 10) {
        neededW = Math.max(neededW, t.reqWidth);
        boundW = Math.min(boundW, t.maxCardW);
      }
    }
    if (neededW <= 0) return full;

    const pillW = Math.round(Math.min(boundW, Math.max(neededW, r * 2 + 8)));
    const pillH = Math.round(Math.min(r * 2, Math.max(44, r * 1.55)));
    const pillX = Math.round((cx - pillW / 2) * 10) / 10;
    const pillY = Math.round((cy - pillH / 2) * 10) / 10;
    const pillRx = Math.round(pillH / 2);

    const passthroughAttrs = attrs
      .replace(/\bcx\s*=\s*["'][^"']*["']/gi, "")
      .replace(/\bcy\s*=\s*["'][^"']*["']/gi, "")
      .replace(/\br\s*=\s*["'][^"']*["']/gi, "")
      .trim();

    return `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillRx}" ${passthroughAttrs}/>`;
  });

  // Auto-widen any <ellipse> badge whose centered <text> exceeds 2 * rx
  svg = svg.replace(/<ellipse\b([^>]*?)\/?>/gi, (full, attrs) => {
    const cx = getAttrNum(attrs, "cx");
    const cy = getAttrNum(attrs, "cy");
    const rx = getAttrNum(attrs, "rx");
    const ry = getAttrNum(attrs, "ry");
    if (cx === null || cy === null || rx === null || ry === null || rx >= 105) return full;

    let neededRx = rx;
    for (const t of textItems) {
      if (Math.abs(t.x - cx) <= 16 && Math.abs(t.y - cy) <= Math.max(18, ry * 0.8)) {
        const targetW = Math.min(t.maxCardW, t.reqWidth);
        neededRx = Math.max(neededRx, Math.ceil(targetW / 2));
      }
    }
    if (neededRx <= rx) return full;
    const updatedAttrs = attrs.replace(/\brx\s*=\s*(["'])\d+(?:\.\d+)?\1/i, `rx=$1${neededRx}$1`);
    return full.endsWith("/>") ? `<ellipse${updatedAttrs}/>` : `<ellipse${updatedAttrs}>`;
  });

  // Auto-widen any <rect> badge/pill/banner that encloses a <text> wider than the <rect>
  svg = svg.replace(/<rect\b([^>]*?)\/?>/gi, (full, attrs) => {
    const rx = getAttrNum(attrs, "x");
    const ry = getAttrNum(attrs, "y");
    const rw = getAttrNum(attrs, "width");
    const rh = getAttrNum(attrs, "height");
    if (rx === null || ry === null || rw === null || rh === null) return full;
    // Adjust inner badge/box/banner rects (not the outer stage card or tall column cards)
    if (rw >= 385 || rh >= 100) return full;

    const centerX = rx + rw / 2;
    let neededW = rw;
    for (const t of textItems) {
      const horizAligned = Math.abs(t.x - centerX) <= 24;
      const vertInside = t.y >= ry - 4 && t.y <= ry + rh + 6;
      if (horizAligned && vertInside && t.reqWidth > neededW) {
        neededW = Math.min(t.maxCardW, t.reqWidth);
      }
    }
    if (neededW <= rw) return full;

    const newX = Math.round((centerX - neededW / 2) * 10) / 10;
    const newW = Math.round(neededW);
    const updatedAttrs = attrs
      .replace(/\bx\s*=\s*(["'])-?\d+(?:\.\d+)?\1/i, `x=$1${newX}$1`)
      .replace(/\bwidth\s*=\s*(["'])\d+(?:\.\d+)?\1/i, `width=$1${newW}$1`);
    return full.endsWith("/>") ? `<rect${updatedAttrs}/>` : `<rect${updatedAttrs}>`;
  });

  // Eliminate "hình vuông vô tri" (empty colored <rect> boxes that have no <text> or <circle> inside them):
  // Automatically decorate any bare medium <rect> with 2D architectural windows/roof or document lines!
  svg = svg.replace(/<rect\b([^>]*?)\/>/gi, (full, attrs) => {
    const rx = getAttrNum(attrs, "x");
    const ry = getAttrNum(attrs, "y");
    const rw = getAttrNum(attrs, "width");
    const rh = getAttrNum(attrs, "height");
    const fill = (getAttrStr(attrs, "fill") || "").toLowerCase();
    if (rx === null || ry === null || rw === null || rh === null) return full;
    if (rw < 38 || rw > 155 || rh < 52 || rh > 165) return full;
    if (fill === "none" || fill === "transparent" || fill.startsWith("rgba(")) return full;

    const hasTextInside = textItems.some(
      (t) => t.x >= rx - 6 && t.x <= rx + rw + 6 && t.y >= ry - 4 && t.y <= ry + rh + 6,
    );
    const hasCircleInside = circles.some(
      (c) => c.cx >= rx - 4 && c.cx <= rx + rw + 4 && c.cy >= ry - 4 && c.cy <= ry + rh + 4,
    );
    if (hasTextInside || hasCircleInside) return full;

    // Decorate bare box with crisp 2D details (awning + window panes + door/lines) so it never looks like a blank block
    const cx = Math.round(rx + rw / 2);
    const roofH = Math.min(18, Math.round(rh * 0.22));
    const winW = Math.max(12, Math.round((rw - 22) / 2));
    const winH = Math.max(12, Math.round(rh * 0.24));
    const detailSvg =
      `<rect x="${rx - 3}" y="${ry}" width="${rw + 6}" height="${roofH}" rx="4" fill="#FACC15" stroke="#111827" stroke-width="2"/>` +
      `<rect x="${rx + 7}" y="${ry + roofH + 8}" width="${winW}" height="${winH}" rx="3" fill="#FEF08A" opacity="0.85"/>` +
      `<rect x="${cx + 3}" y="${ry + roofH + 8}" width="${winW}" height="${winH}" rx="3" fill="#FEF08A" opacity="0.85"/>` +
      `<line x1="${rx + 8}" y1="${ry + rh - 14}" x2="${rx + rw - 8}" y2="${ry + rh - 14}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
    return `${full}${detailSvg}`;
  });

  return svg.trim();
};

interface SvgFocusTarget {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  label?: string;
}

/**
 * Extracts interactive visual cards/steps inside `customSvg` (in [-260..260, -320..0] local space)
 * so the stage can spotlight and point to a different card/step on EVERY sentence (`sceneLineIdx`)!
 */
const extractSvgFocusTargets = (cleanSvg: string): SvgFocusTarget[] => {
  if (!cleanSvg) return [];
  const getAttrNum = (attrs: string, name: string): number | null => {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*["'](-?\\d+(?:\\.\\d+)?)["']`, "i"));
    return m ? parseFloat(m[1]) : null;
  };

  const candidates: SvgFocusTarget[] = [];
  const rectRegex = /<rect\b([^>]*?)\/?>/gi;
  let m: RegExpExecArray | null;
  while ((m = rectRegex.exec(cleanSvg)) !== null) {
    const attrs = m[1];
    const rx = getAttrNum(attrs, "x");
    const ry = getAttrNum(attrs, "y");
    const rw = getAttrNum(attrs, "width");
    const rh = getAttrNum(attrs, "height");
    if (rx === null || ry === null || rw === null || rh === null) continue;
    // Skip outer container cards / column wrappers (height >= 140 or width >= 360) and tiny VS/dot badges (width < 76 or height < 28)
    if (rw >= 360 || rh >= 140) continue;
    if (rw < 76 || rh < 28) continue;
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    // Avoid near-duplicate overlapping rects
    if (candidates.some((c) => Math.abs(c.cx - cx) < 28 && Math.abs(c.cy - cy) < 22)) continue;
    candidates.push({x: rx, y: ry, w: rw, h: rh, cx, cy});
  }

  // Sort in natural reading order (top-to-bottom in rows of ~42px, then left-to-right)
  candidates.sort((a, b) => {
    if (Math.abs(a.cy - b.cy) > 36) return a.cy - b.cy;
    return a.cx - b.cx;
  });

  // Only spotlight real cards drawn in the SVG. No fake quadrant boxes: they
  // highlighted empty space ("ĐIỂM #1/4" jumping around unrelated to the drawing).
  return candidates.length >= 2 ? candidates : [];
};

/**
 * Renders an animated per-sentence spotlight ring, gliding pointer cursor, and live sentence takeaway banner
 * so the center illustration dynamically changes on every single sentence!
 */
const renderAnimatedBoardSpotlight = (
  cleanSvg: string,
  sceneLineIdx: number,
  totalSceneLines: number,
  f: number,
  sentenceLocalFrame: number
) => {
  const targets = extractSvgFocusTargets(cleanSvg);
  const hasTargets = targets.length > 0;
  const NONE = {x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0};

  const activeIdx = hasTargets ? sceneLineIdx % targets.length : 0;
  const prevIdx = hasTargets ? (sceneLineIdx - 1 + targets.length) % targets.length : 0;
  const cur = targets[activeIdx] ?? NONE;
  const prev = targets[prevIdx] ?? cur;

  // Smooth 12-frame glide from previous card/step to current card/step at sentence onset
  const moveT = Math.max(0, Math.min(1, sentenceLocalFrame / 12));
  const smoothT = moveT * moveT * (3 - 2 * moveT);
  const spotX = lerp(prev.x, cur.x, smoothT);
  const spotY = lerp(prev.y, cur.y, smoothT);
  const spotW = lerp(prev.w, cur.w, smoothT);
  const spotH = lerp(prev.h, cur.h, smoothT);
  const pointerX = lerp(prev.cx, cur.cx, smoothT);
  const pointerY = lerp(prev.cy, cur.cy, smoothT);

  const pulse = 1 + Math.sin(f * 0.24) * 0.04;
  const glowOpacity = 0.55 + Math.sin(f * 0.24) * 0.25;
  const pointerBob = Math.sin(f * 0.28) * 5;

  return (
    <g>
      {hasTargets && (<>
      {/* Active Card/Step Pulsing Neon Highlight Frame */}
      <rect
        x={spotX - 6}
        y={spotY - 6}
        width={spotW + 12}
        height={spotH + 12}
        rx={16}
        fill="rgba(250, 204, 21, 0.09)"
        stroke="#FACC15"
        strokeWidth={3.8}
        strokeDasharray="12 6"
        strokeDashoffset={-(f * 1.6)}
        opacity={glowOpacity}
      />
      {/* Corner Focus Brackets */}
      <g transform={`translate(${ pointerX }, ${ pointerY }) scale(${ pulse })`}>
        <circle cx={0} cy={0} r={Math.min(spotW, spotH) * 0.28} fill="rgba(56, 189, 248, 0.12)" />
      </g>
      {/* Gliding Animated Pointer Badge pointing directly at the active step/card */}
      <g transform={`translate(${pointerX + spotW * 0.34}, ${spotY - 4 + pointerBob})`}>
        <polygon points="-16,16 0,0 -5,21" fill="#EF4444" stroke="#FFFFFF" strokeWidth={2.2} />
      </g>
      </>)}

      {/* Per-Sentence Dynamic Visual Floating Badge (changes graphic & position on EVERY sentence!) */}
      {(() => {
        const widgetMode = sceneLineIdx % 4;
        const sideX = sceneLineIdx % 2 === 0 ? -296 : 296;
        const sideY = -282 + (sceneLineIdx % 3) * 14 + Math.sin(f * 0.16) * 4;
        const popScale =
          sentenceLocalFrame < 12
            ? 0.65 + Math.sin((sentenceLocalFrame / 12) * Math.PI * 0.65) * 0.42
            : 1;
        return (
          <g transform={`translate(${sideX}, ${sideY}) scale(${popScale.toFixed(3)})`}>
            <rect
              x={-52}
              y={-34}
              width={104}
              height={68}
              rx={14}
              fill="rgba(15, 23, 42, 0.94)"
              stroke={widgetMode === 0 ? "#38BDF8" : widgetMode === 1 ? "#FACC15" : widgetMode === 2 ? "#F43F5E" : "#22C55E"}
              strokeWidth={3}
            />
            {widgetMode === 0 ? (
              /* Animated Bar Chart Widget */
              <g>
                <rect x={-32} y={8 - Math.abs(Math.sin(f * 0.2)) * 18} width={14} height={14 + Math.abs(Math.sin(f * 0.2)) * 18} rx={3} fill="#38BDF8" />
                <rect x={-7} y={-4 - Math.abs(Math.cos(f * 0.22)) * 16} width={14} height={26 + Math.abs(Math.cos(f * 0.22)) * 16} rx={3} fill="#FACC15" />
                <rect x={18} y={-12 - Math.abs(Math.sin(f * 0.25)) * 14} width={14} height={34 + Math.abs(Math.sin(f * 0.25)) * 14} rx={3} fill="#22C55E" />
              </g>
            ) : widgetMode === 1 ? (
              /* Animated Magnifying Lens Scanning Clause Lines */
              <g>
                <line x1={-32} y1={-14} x2={28} y2={-14} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
                <line x1={-32} y1={0} x2={22} y2={0} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                <line x1={-32} y1={14} x2={30} y2={14} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
                <g transform={`translate(${Math.sin(f * 0.22) * 16}, ${Math.cos(f * 0.22) * 6})`}>
                  <circle cx={0} cy={-2} r={14} fill="rgba(56,189,248,0.28)" stroke="#38BDF8" strokeWidth={3} />
                  <line x1={10} y1={8} x2={20} y2={18} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                </g>
              </g>
            ) : widgetMode === 2 ? (
              /* Animated Risk Gauge Meter */
              <g>
                <path d="M -30 14 A 30 30 0 0 1 30 14" fill="none" stroke="#334155" strokeWidth={7} strokeLinecap="round" />
                <path d="M -30 14 A 30 30 0 0 1 18 -10" fill="none" stroke="#F43F5E" strokeWidth={7} strokeLinecap="round" />
                <g transform={`translate(0, 14) rotate(${25 + Math.sin(f * 0.28) * 28})`}>
                  <line x1={0} y1={0} x2={0} y2={-24} stroke="#FACC15" strokeWidth={3.5} strokeLinecap="round" />
                  <circle cx={0} cy={0} r={5} fill="#FFFFFF" />
                </g>
              </g>
            ) : (
              /* Animated Checkmark Shield / Verification Pulse */
              <g transform={`scale(${1 + Math.sin(f * 0.24) * 0.08})`}>
                <circle cx={0} cy={0} r={20} fill="rgba(34,197,94,0.2)" stroke="#22C55E" strokeWidth={3} />
                <polyline points="-10,1 -3,8 12,-7" fill="none" stroke="#22C55E" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })()}
    </g>
  );
};

/**
 * Renders a Live Per-Sentence Takeaway Banner + Animated Vector Mini-Graphic that pops in on EVERY sentence (`sceneLineIdx`),
 * extracting numbers/metrics and key phrases from the exact sentence being spoken right now!
 */
const renderLiveSentenceTakeawayCard = (
  rawSpokenSentence: string,
  activeDialogue: string,
  sceneLineIdx: number,
  totalSceneLines: number,
  f: number,
  sentenceLocalFrame: number,
  cx: number,
  cy: number,
  scale = 1
) => {
  const spoken = (rawSpokenSentence || activeDialogue || "").trim();
  if (!spoken) return null;
  const lower = spoken.toLowerCase();

  // Steady center card (NO scale/position bounce on center text to prevent eye strain — smooth fade only!)
  const fadeOpacity = sentenceLocalFrame < 8 ? 0.86 + (sentenceLocalFrame / 8) * 0.14 : 1;

  // Extract any number/percentage/money metric from the current sentence
  const numMatch = spoken.match(
    /\b(\d+(?:[.,]\d+)?\s*(?:%|triệu|tỷ|nghìn|ngàn|đồng|bước|tháng|năm|ngày|lần|mét|km|m2|giờ|phút))\b/i
  );
  const metricBadge = numMatch
    ? numMatch[1].toUpperCase()
    : `Ý ${sceneLineIdx + 1}/${Math.max(1, totalSceneLines)}`;

  // Build crisp 5-7 word key phrase from the spoken sentence or activeDialogue
  const cleanSource = activeDialogue && activeDialogue.length >= 8 ? activeDialogue : spoken;
  const words = cleanSource
    .replace(/[.,!?;:"“”()—–-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const phrase = words.slice(0, 7).join(" ").toUpperCase();

  // Choose animated vector mini-graphic theme based on sentence semantics
  const isMoney = /(tiền|giá|phí|vốn|lãi|lỗ|triệu|tỷ|đồng|chi phí|doanh thu|thu nhập)/i.test(lower);
  const isWarning = /(bẫy|ép|cấm|phạt|mất|đóng cửa|sập|nguy hiểm|rủi ro|cẩn thận|vỡ nợ|lừa)/i.test(lower);
  const isCheck = /(kiểm tra|bước|hợp đồng|soi|điều khoản|cam kết|bảng giá|hỏi|so sánh)/i.test(lower);
  const accentColor = isWarning ? "#F43F5E" : isMoney ? "#FACC15" : isCheck ? "#22C55E" : "#38BDF8";

  const pillW = Math.max(460, Math.min(680, phrase.length * 13.5 + 210));
  const leftEdge = -pillW / 2;

  return (
    <g transform={`translate(${Math.round(cx)}, ${Math.round(cy)}) scale(${scale})`} opacity={fadeOpacity} textRendering="geometricPrecision">
      <rect
        x={leftEdge}
        y={-30}
        width={pillW}
        height={60}
        rx={18}
        fill="rgba(15, 23, 42, 0.94)"
        stroke={accentColor}
        strokeWidth={3.2}
      />
      {/* Animated Vector Mini-Graphic on Left */}
      <g transform={`translate(${leftEdge + 36}, 0)`}>
        <circle cx={0} cy={0} r={20} fill="rgba(255,255,255,0.08)" stroke={accentColor} strokeWidth={2.2} />
        {isWarning ? (
          <g transform={`scale(${1 + Math.sin(f * 0.35) * 0.12})`}>
            <polygon points="0,-12 12,10 -12,10" fill="#F43F5E" stroke="#FFFFFF" strokeWidth={1.8} />
            <line x1={0} y1={-4} x2={0} y2={3} stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
            <circle cx={0} cy={7} r={1.5} fill="#FFFFFF" />
          </g>
        ) : isMoney ? (
          <g transform={`translate(0, ${Math.sin(f * 0.25) * 2.5})`}>
            <rect x={-11} y={-7} width={22} height={14} rx={3} fill="#22C55E" stroke="#FFFFFF" strokeWidth={1.8} />
            <circle cx={0} cy={0} r={4} fill="#FACC15" />
          </g>
        ) : isCheck ? (
          <g transform={`rotate(${Math.sin(f * 0.22) * 14})`}>
            <circle cx={-2} cy={-2} r={8} fill="none" stroke="#38BDF8" strokeWidth={2.5} />
            <line x1={4} y1={4} x2={11} y2={11} stroke="#FACC15" strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <rect x={-10} y={2 - Math.abs(Math.sin(f * 0.2)) * 8} width={5} height={8 + Math.abs(Math.sin(f * 0.2)) * 8} rx={1} fill="#38BDF8" />
            <rect x={-2} y={-4 - Math.abs(Math.cos(f * 0.2)) * 8} width={5} height={14 + Math.abs(Math.cos(f * 0.2)) * 8} rx={1} fill="#FACC15" />
            <rect x={6} y={-8 - Math.abs(Math.sin(f * 0.25)) * 6} width={5} height={18 + Math.abs(Math.sin(f * 0.25)) * 6} rx={1} fill="#22C55E" />
          </g>
        )}
      </g>

      {/* Highlighted Metric / Step Pill */}
      <g transform={`translate(${leftEdge + 126}, 0)`}>
        <rect x={-56} y={-18} width={112} height={36} rx={10} fill={accentColor} />
        <text
          x={0}
          y={6}
          textAnchor="middle"
          fontFamily="Be Vietnam Pro, Inter, sans-serif"
          fontSize={metricBadge.length > 9 ? 13 : 15}
          fontWeight={900}
          fill="#0F172A"
        >
          {metricBadge}
        </text>
      </g>

      {/* Crisp Sentence Takeaway Text */}
      <text
        x={leftEdge + 200 + (pillW - 216) / 2}
        y={6}
        textAnchor="middle"
        fontFamily="Be Vietnam Pro, Inter, sans-serif"
        fontSize={phrase.length > 30 ? 15.5 : 17.5}
        fontWeight={800}
        fill="#FFFFFF"
      >
        {phrase}
      </text>
    </g>
  );
};

/**
 * Dynamically render script-driven objects & live sentence visual callouts right on stage based on the exact spoken sentence!
 * Never fixed to pre-made templates: adapts to whatever items/events/numbers the narrator is talking about right now.
 */
const renderDynamicSentenceObjects = (
  sentenceText: string,
  activeSetting: StickmanSetting,
  f: number,
  customSvg?: string,
  rawSpokenSentence = "",
  sceneLineIdx = 0,
  totalSceneLines = 1,
  sentenceLocalFrame = 0
) => {
  const lower = sentenceText.toLowerCase();
  const spokenLower = (rawSpokenSentence || sentenceText).toLowerCase();
  const bob = Math.sin(f * 0.1) * 4;
  const flash = Math.sin(f * 0.35) > 0;

  const hasMotorbike = /(xe máy|xe ôm|shipper|giao hàng|tài xế|chở hàng|đặt xe)/i.test(lower);
  const hasCreatorSetup = /(tiktok|follow|lượt xem|view|livestream|quay video|máy quay|kênh|thuật toán|đề xuất)/i.test(lower);
  const hasInspectionAlert = /(đoàn kiểm tra|trật tự|phường|bị dẹp|dọn hàng|nháy mắt|báo hiệu|báo động)/i.test(spokenLower);
  const hasMoneyExchange = /(sang nhượng|đặt cọc|tiền lẻ|giữ giá|giá chung|nhường tiền|chi phí|doanh thu|lợi nhuận)/i.test(lower);
  const hasScheduleClock = /(sáng sớm|mỗi sáng|đúng giờ|khung giờ|đứng cố định|mỗi ngày|thời gian)/i.test(lower);
  const cleanCustomSvg = sanitizeCustomSvg(customSvg);

  // Extract live sentence-level visual cue & key phrase from the exact sentence being spoken right now
  let liveIcon = "💡";
  let liveAccent = "#38BDF8";
  if (/(lương|thu nhập|tiền|tỷ|triệu|đồng|giàu|tài sản|vàng|lãi|vốn)/i.test(spokenLower)) {
    liveIcon = "💰";
    liveAccent = "#FACC15";
  } else if (/(chi tiêu|mua sắm|tiêu sạch|cắt bớt|tiết kiệm|giá|đắt|rẻ|lỗ)/i.test(spokenLower)) {
    liveIcon = "📉";
    liveAccent = "#F43F5E";
  } else if (/(vòng xoay|mãi chạy|tâm lý|nỗi sợ|hoảng|cảm xúc|nghiện|adrenaline)/i.test(spokenLower)) {
    liveIcon = "🧠";
    liveAccent = "#A855F7";
  } else if (/(quy tắc|nghiên cứu|chuyên gia|năm 19|năm 20|phép tính|công thức|tích lũy)/i.test(spokenLower)) {
    liveIcon = "📊";
    liveAccent = "#22C55E";
  } else if (/(xăng|xe|đường|kẹt|xếp hàng|nổ máy|tốc độ|đua)/i.test(spokenLower)) {
    liveIcon = "⛽";
    liveAccent = "#F97316";
  } else if (/(thời gian|một tiếng|ngày mai|đi làm|nghỉ ngơi|tự do)/i.test(spokenLower)) {
    liveIcon = "⏱️";
    liveAccent = "#38BDF8";
  } else if (/(gửi ngay|chia sẻ|bạn bè|video này|bình luận)/i.test(spokenLower)) {
    liveIcon = "📲";
    liveAccent = "#22C55E";
  }

  const cleanWords = (rawSpokenSentence || "")
    .replace(/[.,!?;:"“”()—–-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const midStart = Math.max(0, Math.floor((cleanWords.length - 6) / 2));
  const sentenceFocusPhrase =
    cleanWords.length > 0
      ? cleanWords
          .slice(midStart, midStart + 6)
          .join(" ")
          .toUpperCase()
      : "";

  return (
    <g>
      {/* 0. AI-Generated Custom Vector Illustration showcased cleanly in the Upper-Center Stage (y = 560..890) — Steady position, zero text bobbing! */}
      {cleanCustomSvg && (
        <g
          transform={
            activeSetting === "custom_scene"
              ? `translate(540, 885) scale(1.06)`
              : `translate(540, ${FLOOR_Y - 10})`
          }
        >
          <g dangerouslySetInnerHTML={{__html: cleanCustomSvg}} />
          {renderAnimatedBoardSpotlight(cleanCustomSvg, sceneLineIdx, totalSceneLines, f, sentenceLocalFrame)}
        </g>
      )}
      {cleanCustomSvg &&
        renderLiveSentenceTakeawayCard(
          rawSpokenSentence,
          sentenceFocusPhrase,
          sceneLineIdx,
          totalSceneLines,
          f,
          sentenceLocalFrame,
          540,
          938,
          0.92
        )}

      {/* 1. Dynamic Motorbike / Delivery Scooter when sentence mentions xe máy / shipper / xe ôm */}
      {hasMotorbike && activeSetting !== "highway_ev" && activeSetting !== "race_track" && activeSetting !== "custom_scene" && (
        <g transform={`translate(540, ${FLOOR_Y - 8})`}>
          <ellipse cx={0} cy={8} rx={95} ry={10} fill="rgba(0,0,0,0.32)" />
          <circle cx={-56} cy={-22} r={26} fill="#1E293B" stroke="#111827" strokeWidth={4} />
          <circle cx={-56} cy={-22} r={14} fill="#CBD5E1" stroke="#111827" strokeWidth={2.5} />
          <circle cx={56} cy={-22} r={26} fill="#1E293B" stroke="#111827" strokeWidth={4} />
          <circle cx={56} cy={-22} r={14} fill="#CBD5E1" stroke="#111827" strokeWidth={2.5} />
          <path d="M -56 -22 L -15 -22 L 22 -68 L 56 -22" fill="none" stroke="#EF4444" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={-52} y={-64} width={48} height={18} rx={6} fill="#111827" />
          <rect x={-78} y={-105} width={52} height={42} rx={6} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
          <text x={-52} y={-79} textAnchor="middle" fontSize={13} fontWeight={900} fill="#111827" fontFamily="Be Vietnam Pro, sans-serif">
            SHIP
          </text>
        </g>
      )}

      {/* 2. Dynamic Creator Ring-Light & Phone Tripod when sentence mentions TikTok / Follow / View / Video */}
      {hasCreatorSetup && activeSetting !== "custom_scene" && (
        <g transform={`translate(540, ${FLOOR_Y - 6})`}>
          <line x1={0} y1={-155} x2={-38} y2={4} stroke="#111827" strokeWidth={6} strokeLinecap="round" />
          <line x1={0} y1={-155} x2={38} y2={4} stroke="#111827" strokeWidth={6} strokeLinecap="round" />
          <line x1={0} y1={-215} x2={0} y2={4} stroke="#111827" strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={-245} r={42} fill="none" stroke="#FEF08A" strokeWidth={8} />
          <circle cx={0} cy={-245} r={42} fill="none" stroke="#111827" strokeWidth={2.5} />
          <rect x={-16} y={-268} width={32} height={48} rx={5} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
          <rect x={-85} y={-328} width={170} height={34} rx={10} fill="#EF4444" stroke="#111827" strokeWidth={3} />
          <text x={0} y={-305} textAnchor="middle" fontSize={16} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
            ● REC • TIKTOK
          </text>
        </g>
      )}

      {/* 3. Dynamic Ward Inspection Alert / Barrier Sign when sentence mentions đoàn kiểm tra / dọn hàng / báo hiệu */}
      {hasInspectionAlert && (
        <g transform={`translate(835, ${FLOOR_Y - 310})`}>
          <rect x={-110} y={-36} width={220} height={54} rx={12} fill={flash ? "#EF4444" : "#F97316"} stroke="#111827" strokeWidth={3.8} />
          <text x={0} y={-2} textAnchor="middle" fontSize={18} fontWeight={900} fill="#FFFFFF" fontFamily="Be Vietnam Pro, sans-serif">
            🚨 BÁO ĐỘNG DỌN HÀNG!
          </text>
        </g>
      )}

      {/* 4. Dynamic Price / Money Transfer Floating Badge when sentence mentions sang nhượng / tiền lẻ / giữ giá */}
      {hasMoneyExchange && !hasInspectionAlert && activeSetting !== "custom_scene" && (
        <g transform={`translate(540, ${FLOOR_Y - 335})`}>
          <rect x={-125} y={-32} width={250} height={50} rx={14} fill="#16A34A" stroke="#111827" strokeWidth={3.5} />
          <text x={0} y={0} textAnchor="middle" fontSize={18} fontWeight={900} fill="#FEF08A" fontFamily="Be Vietnam Pro, sans-serif">
            {/(tiền lẻ)/i.test(lower)
              ? "💵 ĐỔI TIỀN LẺ GIÚP NHAU"
              : /(sang nhượng|mua lại)/i.test(lower)
                ? "💰 PHÍ SANG NHƯỢNG CHỖ"
                : /(giữ giá|giá chung)/i.test(lower)
                  ? "🤝 GIỮ GIÁ CHUNG VỈA HÈ"
                  : "💵 GIAO DỊCH & CHI PHÍ"}
          </text>
        </g>
      )}

      {/* 5. Dynamic Fixed-Time Street Clock when sentence mentions mỗi sáng / đúng giờ / cố định */}
      {hasScheduleClock && !hasInspectionAlert && !hasMoneyExchange && activeSetting !== "custom_scene" && (
        <g transform={`translate(115, ${HORIZON_Y - 195})`}>
          <line x1={0} y1={0} x2={0} y2={195} stroke="#1E293B" strokeWidth={8} />
          <circle cx={0} cy={-28} r={38} fill="#FFFFFF" stroke="#111827" strokeWidth={4.5} />
          <line x1={0} y1={-28} x2={0} y2={-50} stroke="#111827" strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={-28} x2={18} y2={-28} stroke="#EF4444" strokeWidth={4} strokeLinecap="round" />
          <rect x={-62} y={18} width={124} height={28} rx={6} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
          <text x={0} y={37} textAnchor="middle" fontSize={14} fontWeight={900} fill="#111827" fontFamily="Be Vietnam Pro, sans-serif">
            ĐÚNG GIỜ
          </text>
        </g>
      )}
    </g>
  );
};

const resolveSceneSetting = (act: StickmanSceneAct | undefined, sceneText: string): StickmanSetting => {
  const raw = act?.setting ?? "office_board";
  if (raw === "custom_scene" || (act?.customSvg && act.customSvg.trim().length > 12 && raw !== "street_vendor" && raw !== "sidewalk_tea" && raw !== "race_track")) {
    return "custom_scene";
  }
  if (
    raw === "street_vendor" ||
    raw === "sidewalk_tea" ||
    raw === "race_track" ||
    raw === "hospital_clinic" ||
    raw === "library_study" ||
    raw === "cafe_table" ||
    raw === "city_street" ||
    raw === "highway_ev" ||
    raw === "interview_room" ||
    raw === "fed_rate_room" ||
    raw === "gold_vault" ||
    raw === "mountain_chart" ||
    raw === "supermarket"
  ) {
    return raw;
  }
  const text = `${sceneText} ${act?.title ?? ""} ${act?.badge ?? ""} ${act?.charLeft ?? ""} ${act?.charRight ?? ""}`.toLowerCase();

  // 0. Racing / F1 / MotoGP / High-Speed Cars (only when not a hospital/accident/psychology scene)
  if (
    /(đua xe|đường đua|tay đua|f1|motogp|siêu xe|vạch đích|pit stop|khúc cua)/i.test(text) &&
    !/(bệnh viện|cấp cứu|nạn nhân|tông vào|vô tội|nhà tù|tâm lý|hormone)/i.test(text)
  ) {
    return "race_track";
  }

  // 1. Street Vendor / Sidewalk Hawker Cart / Food Stall ("hàng rong", "bán xôi", "hàng nước", "vỉa hè", "xe đẩy")
  const isStreetVendorTopic =
    /(hàng rong|gánh hàng|xe đẩy|bán xôi|cô bán xôi|hàng xôi|hàng nước|chú hàng nước|vỉa hè|quán cóc|trà đá|nước mía|bánh mì|giữ chỗ|sang nhượng|đoàn kiểm tra)/i.test(
      text
    );
  if (isStreetVendorTopic) {
    if (/(hàng xôi đứng cạnh hàng nước|không bán trùng|sát bên cạnh|xôi cạnh nước|hai hàng|cả hai cùng có khách)/i.test(text)) {
      return "sidewalk_tea";
    }
    return "street_vendor";
  }

  // 1b. Medical / Health / Clinical scenes: rescue misclassified fallback settings (e.g. peach_banquet/ancient_village/office_board)
  const isMedicalScene =
    /(bệnh viện|khám sức khỏe|bác sĩ|phòng khám|cấp cứu|xét nghiệm|chức năng thận|cầu thận|bàng quang|bệnh nhân|đột quỵ|huyết áp|tiểu đường)/i.test(
      text,
    );
  if (
    isMedicalScene &&
    (raw === "peach_banquet" ||
      raw === "royal_palace" ||
      raw === "imperial_court" ||
      raw === "imperial_garden" ||
      raw === "ancient_village" ||
      raw === "park_dawn")
  ) {
    return "hospital_clinic";
  }

  // Never allow nature/beach settings unless the scene is literally about travel/camping/beach
  const isTravelScene = /(du lịch|vũng tàu|biển|cắm trại|dã ngoại|bãi biển|khách sạn|hải sản|cao tốc|trạm sạc|thu phí)/i.test(text);
  if (!isTravelScene && (raw === "park_dawn" || raw === "beach_sunset")) {
    return "office_board";
  }

  // If the scene cites historical studies, experts, rules (1994 William Bengen, psychologists, textbooks, theory)
  // and isn't a supermarket shopping scene, render the Library / Research Study Room ("library_study")!
  const isShoppingScene = /(sắm đồ|mua sắm|siêu thị|tăng lương là lại tăng chi tiêu|giỏ hàng)/i.test(text);
  const isScholarlyOrBookScene =
    /(william bengen|năm 19\d\d|nhà tâm lý|nghiên cứu|tài liệu|đọc sách|sách vở|giáo trình|lý thuyết|quy tắc chỉ rút|công thức 25 lần)/i.test(
      text
    );

  if (isShoppingScene) {
    return "supermarket";
  }
  if (isScholarlyOrBookScene && (raw === "office_board" || raw === "coding_desk" || raw === "park_dawn")) {
    return "library_study";
  }

  return raw;
};

export const StickmanStage: React.FC<{
  acts: StickmanSceneAct[];
  timings: SceneTiming[];
  voice: Voice;
  duration: number;
  /** AI-drawn backdrops per beat (backdrops.json); empty → preset settings only. */
  backdrops?: AiBackdropItem[];
  /** Storytelling look (spirit): no chapter card, stat pills or centre SVG panel — only the scene, the cast and captions. */
  minimalUi?: boolean;
}> = ({acts, timings, voice, duration, backdrops, minimalUi = false}) => {
  const hasAiBg = Boolean(backdrops?.some((b) => b.src || b.scene));
  const drawnBg = Boolean(backdrops?.some((b) => b.scene));
  const f = useCurrentFrame();
  const sec = f / FPS;

  // Unified cut timeline: in story mode (`minimalUi`), scene, lineBeat, and AiBackdrop ALL switch on the EXACT SAME
  // frame (`Math.round((line.start - 0.15) * FPS)`), eliminating the 4–10 frame character flash/desync at scene cuts!
  const leadSec = minimalUi ? sec + 0.15 : sec + 2 / FPS;

  let globalLineIdx = 0;
  if (minimalUi && voice.lines.length > 0) {
    // Pick the latest line whose cut point (`start - 0.15s`, matching AiBackdrop.tsx) has been reached.
    // Never let an earlier line's `end + 0.30s` hold the old cast on top of the next line's new backdrop!
    for (let i = voice.lines.length - 1; i >= 0; i--) {
      if (f >= (i === 0 ? 0 : Math.max(0, Math.round((voice.lines[i].start - 0.15) * FPS)))) {
        globalLineIdx = i;
        break;
      }
    }
  } else {
    globalLineIdx = voice.lines.findIndex((l) => leadSec >= l.start - 0.04 && leadSec <= l.end + 0.3);
    if (globalLineIdx < 0) {
      for (let i = voice.lines.length - 1; i >= 0; i--) {
        if (leadSec >= voice.lines[i].start) {
          globalLineIdx = i;
          break;
        }
      }
      if (globalLineIdx < 0) globalLineIdx = 0;
    }
  }

  // Determine active scene (synced directly to globalLineIdx in story mode so activeAct & AiBackdrop NEVER desync)
  let activeSceneIdx = 0;
  if (minimalUi && voice.lines[globalLineIdx]) {
    const lineSceneId = voice.lines[globalLineIdx].scene;
    const matched = timings.findIndex((t) => t.id === lineSceneId);
    if (matched >= 0) {
      activeSceneIdx = matched;
    } else {
      for (let i = 0; i < timings.length; i++) {
        if (f >= timings[i].from) activeSceneIdx = i;
      }
    }
  } else {
    for (let i = 0; i < timings.length; i++) {
      if (f >= timings[i].from) activeSceneIdx = i;
    }
  }
  const activeTiming = timings[activeSceneIdx] ?? timings[0];
  const sceneLocalP = Math.max(0, Math.min(1, (f - (activeTiming?.from ?? 0)) / Math.max(1, activeTiming?.duration ?? 90)));
  const activeAct = acts[activeSceneIdx] ?? acts[0];

  const sceneLines = voice.lines.filter((l) => l.scene === activeTiming?.id);
  let sceneLineIdx = minimalUi && voice.lines[globalLineIdx]
    ? sceneLines.indexOf(voice.lines[globalLineIdx])
    : sceneLines.findIndex((l) => leadSec >= l.start - 0.04 && leadSec <= l.end + 0.3);
  if (sceneLineIdx < 0) {
    for (let i = sceneLines.length - 1; i >= 0; i--) {
      if (leadSec >= sceneLines[i].start) {
        sceneLineIdx = i;
        break;
      }
    }
    if (sceneLineIdx < 0) sceneLineIdx = 0;
  }

  // Frame timestamps where sentence/expression swaps happen (triggers a 4-frame blink across swaps in Stickman.tsx)
  const swapFrames = voice.lines.map((l) => Math.max(0, Math.round(l.start * FPS) - 2));

  const customLine = activeAct?.dialogues?.[sceneLineIdx];
  const currentSpokenLine = sceneLines[sceneLineIdx] ?? voice.lines[globalLineIdx];
  const isBlindTruncatedCustom =
    Boolean(customLine && customLine.trim().endsWith("...") && currentSpokenLine?.text) &&
    (currentSpokenLine?.text || "")
      .replace(/[.,!?;:"“”()—–-]/g, " ")
      .toLowerCase()
      .startsWith(
        (customLine || "")
          .replace(/\.\.\.$/, "")
          .trim()
          .toLowerCase()
          .slice(0, 12),
      );
  const rawActiveDialogue =
    customLine && customLine.trim().length > 0 && !isBlindTruncatedCustom
      ? customLine.trim()
      : currentSpokenLine
        ? readableBubbleFromLine(currentSpokenLine.text)
        : "Cùng xem chi tiết nhé!";

  const {isLeft: teoTurn, cleanDialogue: activeDialogue} = resolveSpeakerIsLeft(
    activeAct,
    sceneLineIdx,
    rawActiveDialogue,
    currentSpokenLine?.text ?? ""
  );

  // Only animate mouth lip-sync when a voice line is actively being spoken right now!
  // Never keep flapping mouth during inter-sentence pauses or after the narration has finished (outroHold).
  const lastLineEnd = voice.lines.length > 0 ? voice.lines[voice.lines.length - 1].end : 0;
  const isVoiceSpeakingNow = voice.lines.some((l) => sec >= l.start && sec <= l.end - 0.04);
  const isAfterAllSpeech = lastLineEnd > 0 && sec > lastLineEnd + 0.08;

  // Smooth 6-frame fade-in / fade-out on speech bubbles so bubbles never hard-flash on/off!
  const lineStartFrameForBubble = currentSpokenLine ? Math.max(0, Math.round(currentSpokenLine.start * FPS) - 2) : 0;
  const lineEndFrameForBubble = currentSpokenLine ? Math.round((currentSpokenLine.end + 0.24) * FPS) : duration;
  const bubbleFadeOpacity = isAfterAllSpeech
    ? 0
    : Math.min(
        Math.max(0, Math.min(1, (f - lineStartFrameForBubble) / 6)),
        Math.max(0, Math.min(1, (lineEndFrameForBubble - f) / 6)),
      );

  const bubble1 = !isAfterAllSpeech && teoTurn ? activeDialogue : undefined;
  const bubble2 = !isAfterAllSpeech && !teoTurn ? activeDialogue : undefined;

  // Sub-beat acting progression per sentence (so characters act out a mini comic strip within each scene!)
  const subBeat = sceneLineIdx % 4;
  const spokenLower = (currentSpokenLine?.text ?? "").toLowerCase();
  const isConflictLine =
    /[?!]/.test(currentSpokenLine?.text ?? "") ||
    /(sao|nhưng|chết|trảm|tội|sốc|hoảng|lo|sợ|thất nghiệp|khó|bất ngờ|giật mình)/.test(spokenLower);
  const isCleverLine = /(mưu|kế|nghĩ|ý tưởng|thông minh|hóa ra|bí quyết|cách|mẹo|trạng)/.test(spokenLower);

  // Ground contact stays anchored so planted feet NEVER slide/moonwalk across the floor!
  // (Upper-body breathing & natural torso lean are already animated inside Stickman.tsx)
  const gentleSway = 0;
  const stepIn = 0;
  let leftX = 250;
  let rightX = 830;
  let leftY = FLOOR_Y;
  let rightY = FLOOR_Y;
  let leftPose: StickPose = teoTurn ? "explain" : "think";
  let rightPose: StickPose = !teoTurn ? "explain" : "think";
  let leftMood: StickMood = "happy";
  let rightMood: StickMood = "happy";
  let leftProp: StickProp = "none";
  let rightProp: StickProp = "none";

  const activeSceneText = sceneLines.map((l) => l.text).join(" ");
  const activeSetting = resolveSceneSetting(activeAct, activeSceneText);
  const activeAction = activeAct?.action ?? "present_board";
  const isSolo = activeAct?.mode === "solo" || activeAct?.charRight === "";

  // Sentence-level semantic cues so character poses & props dynamically improvise ("chế cháo") to match what is being spoken right now!
  const sentenceContext = `${currentSpokenLine?.text ?? ""} ${activeDialogue} ${activeAct?.title ?? ""}`.toLowerCase();
  const isLiteralMountaineering = /(leo núi|trèo đèo|leo dốc|vượt đèo|trekking|chinh phục đỉnh núi)/i.test(sentenceContext);
  const isThinkingSentence = /(nghĩ|tưởng|tự hỏi|thắc mắc|liệu|vì sao|tại sao|bí quyết|mưu|kế|câu hỏi)/i.test(sentenceContext);
  const isPositiveConclusion = /(đủ|100%|chính thức|bản lĩnh|tốt|chuẩn|thành công|chia sẻ|gửi ngay|rẻ vậy|tha tội|trụ vững|hành trang|tự do)/i.test(sentenceContext);
  const isReadingDocSentence = /(đọc sách|cuốn sách|trang sách|sách giáo khoa|giáo trình|mở sách)/i.test(sentenceContext);
  const isSearchingComputerSentence = /(máy tính|gõ code|viết code|lập trình|bàn phím|laptop)/i.test(sentenceContext);
  const isWritingNoteSentence = /(ghi chép|viết sổ|ký hợp đồng|ký tên|làm bài kiểm tra|làm bài thi)/i.test(sentenceContext);
  const isInspectingDetailSentence = /(kính lúp|soi kỹ|thanh tra|kiểm định|rà từng dòng)/i.test(sentenceContext);
  const isCheckingPhoneSentence = /(điện thoại|lướt mạng|tin nhắn|nhắn tin|màn hình điện thoại)/i.test(sentenceContext);

  // 1. Context-Driven Character Layout & Sentence-Level Acting
  if (isSolo) {
    // SOLO FOCUS COMPOSITION (1 main character like Reference Images 1, 2, 3)
    if (activeSetting === "coding_desk" || activeSetting === "remote_workspace") {
      leftX = 345;
      leftY = FLOOR_Y;
      leftPose = subBeat % 2 === 0 || isThinkingSentence ? "think" : "sit_type";
      leftMood = isConflictLine ? "shock" : "scheming";
      leftProp = leftPose === "think" ? "bulb" : "none";
    } else if (activeSetting === "debugging_board" || activeSetting === "office_board") {
      leftX = 335;
      leftY = FLOOR_Y;
      leftPose = isPositiveConclusion ? "present_check" : isConflictLine ? "tired" : "analyze";
      leftMood = isConflictLine ? "shock" : "serious";
      leftProp = "pointer";
    } else {
      // Centered Solo Takeaway
      leftX = 510;
      leftY = FLOOR_Y;
      leftPose = "explain";
      leftMood = "happy";
      leftProp = "none";
    }
  } else if (activeSetting === "race_track") {
    // High-speed F1 / Supercar Racing Circuit:
    // Characters stand on the pit-lane / roadside (never floating in mid-air holding a detached steering wheel!) while F1 cars race in center!
    leftX = 215;
    leftY = FLOOR_Y;
    leftPose = teoTurn ? (isConflictLine ? "tired" : "explain") : "point";
    leftMood = isConflictLine ? "shock" : "cool";
    leftProp = "none";
    rightX = 835;
    rightY = FLOOR_Y;
    rightPose = !teoTurn ? (isConflictLine ? "shrug" : "point") : "wave";
    rightMood = isConflictLine ? "shock" : "happy";
    rightProp = "none";
  } else if (activeAction === "driving_car" || (activeSetting === "highway_ev" && activeAction === "inspect_car")) {
    // Roadside / Vehicle scene: Characters stand naturally on the ground beside the vehicle (never floating in air with a detached wheel!)
    leftX = 225;
    leftY = FLOOR_Y;
    leftPose = teoTurn ? (isConflictLine ? "tired" : "explain") : "think";
    leftMood = isConflictLine ? "shock" : "happy";
    leftProp = "none";
    rightX = 835;
    rightY = FLOOR_Y;
    rightPose = !teoTurn ? "explain" : "point";
    rightMood = "happy";
    rightProp = "none";
  } else if (activeSetting === "street_vendor") {
    // Vietnamese Street Vendor Pushcart ("Xe Đẩy Hàng Rong"):
    // Left = Seller standing right beside the pushcart handle serving hot food;
    // Right = Buyer / Interlocutor in front of the glass food cabinet;
    // Third = Waiting Customer or Ward Inspection Officer on the right sidewalk!
    leftX = 215;
    rightX = 685;
    leftY = FLOOR_Y;
    rightY = FLOOR_Y;
    leftPose = teoTurn ? (isConflictLine ? "tired" : "explain") : "point";
    rightPose = !teoTurn ? (isConflictLine ? "shrug" : "explain") : "think";
    leftMood = isConflictLine ? "shock" : isCleverLine ? "scheming" : "happy";
    rightMood = isConflictLine ? "shock" : "happy";
    leftProp = teoTurn ? "bowl" : "pointer";
    rightProp = !teoTurn ? "money" : "bowl";
  } else if (activeSetting === "sidewalk_tea") {
    // Neighboring Sidewalk Stalls ("Hàng Xôi Cạnh Hàng Nước"):
    // Left = Xôi Seller by Cart 1, Right = Iced Tea Seller by Cart 2, Third = Customer buying from both!
    leftX = 215 + gentleSway * 0.35;
    rightX = 575 - gentleSway * 0.35;
    leftY = FLOOR_Y;
    rightY = FLOOR_Y;
    leftPose = teoTurn ? "explain" : "wave";
    rightPose = !teoTurn ? "explain" : "point";
    leftMood = "happy";
    rightMood = isCleverLine ? "scheming" : "happy";
    leftProp = "bowl";
    rightProp = "money";
  } else if (activeSetting === "peach_banquet" || activeSetting === "seafood_diner") {
    // Banquet / Seafood dining table: Only the active character tastes food ("peach" / "bowl"), the other sits conversing/reacting!
    leftX = 325 + gentleSway * 0.3;
    rightX = 755 - gentleSway * 0.3;
    leftY = FLOOR_Y;
    rightY = FLOOR_Y;
    const foodProp: StickProp = activeSetting === "peach_banquet" ? "peach" : "bowl";
    leftPose = teoTurn ? "sit_eat" : "sit";
    rightPose = !teoTurn && subBeat === 0 ? "sit_eat" : "sit";
    leftMood = isCleverLine ? "scheming" : "happy";
    rightMood = isConflictLine ? "shock" : "happy";
    leftProp = leftPose === "sit_eat" ? foodProp : "none";
    rightProp = rightPose === "sit_eat" ? foodProp : "none";
  } else if (activeSetting === "cafe_table" || activeAction === "eating_drinking" || activeAction === "chat_table") {
    // Seated around the cafe/bistro table conversing (cups already rest on the table — NEVER wave cups up and down!)
    leftX = 325 + gentleSway * 0.3;
    rightX = 755 - gentleSway * 0.3;
    leftY = FLOOR_Y;
    rightY = FLOOR_Y;
    leftPose = "sit";
    rightPose = "sit";
    leftMood = isConflictLine && teoTurn ? "shock" : isCleverLine ? "scheming" : "happy";
    rightMood = isConflictLine && teoTurn ? "shock" : "happy";
    leftProp = teoTurn ? (isConflictLine ? "phone" : "money") : "none";
    rightProp = "none";
  } else if (isLiteralMountaineering && activeAction === "climbing_peak") {
    // Only climb when the story is literally about mountaineering/hiking!
    leftX = lerp(195, 435, sceneLocalP);
    leftY = lerp(FLOOR_Y, FLOOR_Y - 195, sceneLocalP);
    leftPose = "climb";
    leftMood = isConflictLine ? "shock" : "serious";
    leftProp = "none";
    rightX = 825 + stepIn * 0.5;
    rightY = FLOOR_Y;
    rightPose = !teoTurn ? "point" : "wave";
    rightMood = "happy";
    rightProp = "pointer";
  } else if (
    activeAction === "typing_desk" ||
    activeSetting === "coding_desk" ||
    activeSetting === "remote_workspace"
  ) {
    // Seated at computer desk typing / thinking while colleague reviews
    leftX = 330;
    leftY = FLOOR_Y;
    leftPose = isThinkingSentence && subBeat === 0 ? "think" : "sit_type";
    leftMood = isConflictLine ? "shock" : "serious";
    leftProp = "none";
    rightX = 795 + stepIn * 0.5;
    rightY = FLOOR_Y;
    rightPose = !teoTurn ? "analyze" : "think";
    rightMood = isCleverLine ? "scheming" : "idea";
    rightProp = "magnifier";
  } else if (
    activeAction === "carrying_load" ||
    activeSetting === "gold_vault" ||
    (activeSetting === "bank_finance" && activeAction === "compare_two")
  ) {
    // Gold vault / Central Bank reserve: Left holds gold bar or explains, Right analyzes with magnifier/chart
    leftX = 255;
    leftY = FLOOR_Y;
    leftPose = subBeat === 0 ? "carry" : teoTurn ? "explain" : "think";
    leftMood = isConflictLine ? "shock" : "serious";
    leftProp = "gold";
    rightX = 815;
    rightY = FLOOR_Y;
    rightPose = !teoTurn ? "analyze" : "think";
    rightMood = isCleverLine ? "scheming" : "idea";
    rightProp = "magnifier";
  } else if (
    activeSetting === "mountain_chart" ||
    activeAction === "analyzing_board" ||
    activeSetting === "debugging_board" ||
    activeSetting === "office_board" ||
    activeSetting === "fed_rate_room" ||
    activeSetting === "interview_room"
  ) {
    // Standing naturally on the floor analyzing the trading screen / flipchart / FED console / interview board
    leftX = 245;
    rightX = 835;
    leftPose = teoTurn
      ? isConflictLine
        ? "tired"
        : isThinkingSentence
          ? "think"
          : "point"
      : "think";
    rightPose = !teoTurn
      ? subBeat % 2 === 0
        ? "analyze"
        : "explain"
      : "think";
    leftMood = isConflictLine ? "shock" : isCleverLine ? "scheming" : "serious";
    rightMood = isPositiveConclusion ? "happy" : isConflictLine ? "serious" : "idea";
    leftProp = isConflictLine ? "phone" : "pointer";
    rightProp = "magnifier";
  } else if (activeAction === "panic_run") {
    // Panicked investor / accident scene / court defendant vs interlocutor
    leftX = 255;
    rightX = 825;
    leftPose = teoTurn ? "tired" : "shrug";
    rightPose = !teoTurn ? "explain" : "point";
    leftMood = "shock";
    rightMood = isConflictLine ? "shock" : "serious";
    leftProp = "none";
    rightProp = "none";
  } else {
    switch (activeAction) {
      case "inspect_car":
        leftX = 235;
        rightX = 845;
        leftPose = teoTurn ? "point" : "think";
        rightPose = !teoTurn ? "explain" : subBeat === 1 ? "shrug" : "think";
        leftMood = isCleverLine ? "scheming" : "cool";
        rightMood = isConflictLine ? "shock" : "happy";
        leftProp = "none";
        rightProp = "phone";
        break;
      case "charge_ev":
        leftX = 255;
        rightX = 825;
        leftPose = teoTurn ? "point" : "think";
        rightPose = !teoTurn ? "explain" : "wave";
        leftMood = "idea";
        rightMood = "happy";
        leftProp = "bulb";
        rightProp = "phone";
        break;
      case "pass_toll":
        leftX = 255;
        rightX = 825;
        leftPose = teoTurn ? "explain" : "think";
        rightPose = !teoTurn ? "point" : "wave";
        leftMood = isCleverLine ? "scheming" : "happy";
        rightMood = isConflictLine ? "shock" : "cool";
        leftProp = "money";
        rightProp = "none";
        break;
      case "check_bill":
        leftX = 255 + stepIn + gentleSway;
        rightX = 825 + stepIn - gentleSway;
        leftPose = teoTurn ? "analyze" : "think";
        rightPose = !teoTurn ? "point" : "shrug";
        leftMood = isCleverLine ? "scheming" : "shock";
        rightMood = isConflictLine ? "shock" : "serious";
        leftProp = "magnifier";
        rightProp = "none";
        break;
      case "present_board":
        leftX = 255 + stepIn + gentleSway;
        rightX = 825 + stepIn - gentleSway;
        leftPose = teoTurn ? (subBeat >= 1 ? "explain" : "analyze") : "think";
        rightPose = !teoTurn ? "explain" : subBeat === 1 ? "shrug" : "analyze";
        leftMood = isCleverLine ? "scheming" : "idea";
        rightMood = isConflictLine ? "shock" : "serious";
        leftProp = "pointer";
        rightProp = "none";
        break;
      case "compare_two":
        leftX = 255 + stepIn + gentleSway;
        rightX = 825 + stepIn - gentleSway;
        leftPose = teoTurn ? "explain" : "think";
        rightPose = !teoTurn ? (subBeat === 1 ? "point" : "explain") : "shrug";
        leftMood = isCleverLine ? "scheming" : "idea";
        rightMood = isConflictLine ? "shock" : "happy";
        leftProp = "money";
        rightProp = "none";
        break;
      case "relax_celebrate":
      default:
        leftX = 265 + stepIn + gentleSway;
        rightX = 815 + stepIn - gentleSway;
        leftPose = teoTurn ? "explain" : "wave";
        rightPose = !teoTurn ? "explain" : "cheer";
        leftMood = "celebrate";
        rightMood = "celebrate";
        leftProp = "none";
        rightProp = "none";
        break;
    }
  }

  // 2. Sentence-Level Context Improvisation ("Chế cháo theo từng câu thoại"):
  // Unless characters are physically driving a car or seated at a cafe/banquet table,
  // dynamically adapt the active character's action & prop to the exact sentence being spoken!
  const isLockedPhysicalScene =
    activeAction === "driving_car" ||
    activeSetting === "race_track" ||
    activeSetting === "street_vendor" ||
    activeSetting === "sidewalk_tea" ||
    activeSetting === "cafe_table" ||
    activeSetting === "seafood_diner" ||
    activeSetting === "peach_banquet" ||
    (isLiteralMountaineering && activeAction === "climbing_peak");

  const isSoccerContext =
    /(đá bóng|bóng đá|sút bóng|cầu thủ|sân cỏ|thủ môn|ghi bàn|world cup|ngoại hạng|dẫn bóng|trận đấu bóng)/i.test(
      sentenceContext
    );
  const isCookingContext =
    /(nấu ăn|đầu bếp|xào|chiên|chảo|nhà bếp|công thức nấu|nêm nếm)/i.test(sentenceContext);
  const isGymContext =
    /(tập gym|tập tạ|thể hình|nâng tạ|phòng tập|fitness|workout)/i.test(sentenceContext);
  const isMartialContext =
    /(võ thuật|võ sư|thiếu lâm|kungfu|wushu|karate|vovinam)/i.test(sentenceContext);

  const isLeftChef =
    activeAct?.leftOutfit === "chef_coat" ||
    activeAct?.leftHat === "chef_hat" ||
    /(đầu bếp|bếp trưởng)/i.test(activeAct?.charLeft ?? "");
  const isRightChef =
    activeAct?.rightOutfit === "chef_coat" ||
    activeAct?.rightHat === "chef_hat" ||
    /(đầu bếp|bếp trưởng)/i.test(activeAct?.charRight ?? "");

  if (activeSetting === "street_vendor" || activeSetting === "sidewalk_tea") {
    // Street-vendor specific sentence improvisation (money exchange, ward inspection alert, serving hot food)
    if (/(đoàn kiểm tra|trật tự|phường|bị dẹp|dọn hàng|nháy mắt|báo động)/i.test(sentenceContext)) {
      leftPose = teoTurn ? "point" : "tired";
      rightPose = !teoTurn ? "shrug" : "point";
      leftMood = "shock";
      rightMood = "shock";
      leftProp = "none";
      rightProp = "checklist";
    } else if (/(tiền lẻ|trả tiền|mua chỗ|nhường chỗ|sang nhượng|đặt cọc|doanh thu|lãi|vốn)/i.test(sentenceContext)) {
      leftPose = teoTurn ? "explain" : "point";
      rightPose = !teoTurn ? "explain" : "think";
      leftProp = "money";
      rightProp = "bowl";
    }
  } else if (isSoccerContext) {
    // Roleplay as real soccer players kicking/dribbling a ball on the pitch
    leftPose = teoTurn ? (subBeat % 2 === 0 ? "kick_ball" : "dribble_ball") : "dribble_ball";
    leftProp = teoTurn ? "soccer_ball" : "none";
    leftMood = isPositiveConclusion ? "celebrate" : isConflictLine ? "shock" : "cool";
    rightPose = !teoTurn ? (subBeat % 2 === 0 ? "kick_ball" : "dribble_ball") : isPositiveConclusion ? "cheer" : "reach";
    rightProp = !teoTurn ? "soccer_ball" : isPositiveConclusion ? "trophy" : "none";
    rightMood = isPositiveConclusion ? "celebrate" : isConflictLine ? "shock" : "happy";
  } else if (isCookingContext && (isLeftChef || isRightChef)) {
    // Only the character who is actually the Chef tosses the frying pan; the other character converses naturally!
    leftPose = isLeftChef && teoTurn ? "cook_toss" : teoTurn ? "explain" : "think";
    leftProp = isLeftChef ? "frying_pan" : "none";
    leftMood = "happy";
    rightPose = isRightChef && !teoTurn ? "cook_toss" : !teoTurn ? "explain" : "think";
    rightProp = isRightChef ? "frying_pan" : "none";
    rightMood = isConflictLine ? "shock" : "idea";
  } else if (isGymContext) {
    // Roleplay as fitness athletes lifting dumbbells
    leftPose = teoTurn ? "lift_weight" : "reach";
    leftProp = teoTurn ? "dumbbell" : "none";
    leftMood = isConflictLine ? "tired" : "cool";
    rightPose = !teoTurn ? "lift_weight" : "explain";
    rightProp = !teoTurn ? "dumbbell" : "none";
    rightMood = "happy";
  } else if (!isLockedPhysicalScene) {
    if (isSolo) {
      if (isReadingDocSentence) {
        leftPose = "read_book";
        leftProp = "book";
        leftMood = "serious";
      } else if (isWritingNoteSentence) {
        leftPose = "write_note";
        leftProp = "notebook";
        leftMood = "idea";
      } else if (isSearchingComputerSentence) {
        leftPose = "sit_type";
        leftProp = "none";
        leftMood = isConflictLine ? "shock" : "serious";
      } else if (isCheckingPhoneSentence) {
        leftPose = "check_phone";
        leftProp = "phone";
        leftMood = isConflictLine ? "shock" : "serious";
      } else if (isInspectingDetailSentence) {
        leftPose = "analyze";
        leftProp = "magnifier";
        leftMood = isConflictLine ? "shock" : "scheming";
      } else {
        leftPose = isPositiveConclusion ? "cheer" : isCleverLine ? "laugh_belly" : subBeat % 2 === 0 ? "explain" : "reach";
        leftProp = "none";
        leftMood = isPositiveConclusion ? "celebrate" : isConflictLine ? "shock" : "happy";
      }
    } else {
      // Duo mode: Speaker performs the primary contextual action, Listener reacts naturally WITHOUT random notebooks/pointers/phones!
      if (isReadingDocSentence && isWritingNoteSentence) {
        if (teoTurn) {
          leftPose = "write_note";
          leftProp = "notebook";
          leftMood = "idea";
          rightPose = "read_book";
          rightProp = "book";
          rightMood = "serious";
        } else {
          rightPose = "read_book";
          rightProp = "book";
          rightMood = "serious";
          leftPose = "think";
          leftProp = "none";
          leftMood = "idea";
        }
      } else if (isReadingDocSentence) {
        if (teoTurn) {
          leftPose = "read_book";
          leftProp = "book";
          leftMood = "serious";
          rightPose = "think";
          rightProp = "none";
        } else {
          rightPose = "read_book";
          rightProp = "book";
          rightMood = "serious";
          leftPose = "think";
          leftProp = "none";
        }
      } else if (isSearchingComputerSentence) {
        if (teoTurn) {
          leftPose = "sit_type";
          leftProp = "none";
          leftMood = isConflictLine ? "shock" : "serious";
          rightPose = "analyze";
          rightProp = "none";
        } else {
          leftPose = "sit_type";
          leftProp = "none";
          rightPose = "explain";
          rightProp = "none";
          rightMood = "idea";
        }
      } else if (isWritingNoteSentence) {
        if (teoTurn) {
          leftPose = "write_note";
          leftProp = "notebook";
          leftMood = "idea";
          rightPose = "explain";
          rightProp = "none";
        } else {
          rightPose = "write_note";
          rightProp = "notebook";
          rightMood = "idea";
          leftPose = "explain";
          leftProp = "none";
        }
      } else if (isCheckingPhoneSentence) {
        if (teoTurn) {
          leftPose = "check_phone";
          leftProp = "phone";
          leftMood = isConflictLine ? "shock" : "serious";
        } else {
          rightPose = "check_phone";
          rightProp = "phone";
          rightMood = isConflictLine ? "shock" : "serious";
        }
      } else if (isInspectingDetailSentence) {
        if (teoTurn) {
          leftPose = "crouch_inspect";
          leftProp = "magnifier";
          leftMood = isConflictLine ? "shock" : "scheming";
          rightPose = "think";
          rightProp = "none";
        } else {
          rightPose = "crouch_inspect";
          rightProp = "magnifier";
          rightMood = isConflictLine ? "shock" : "scheming";
          leftPose = "think";
          leftProp = "none";
        }
      } else if (/(bẩm|tâu|cúi đầu|lạy|kính thưa|dâng lên)/i.test(sentenceContext)) {
        if (teoTurn) {
          leftPose = "bow_respect";
          leftProp = "none";
          leftMood = isCleverLine ? "scheming" : "serious";
          rightPose = "stand";
          rightProp = "none";
        } else {
          rightPose = "bow_respect";
          rightProp = "none";
          rightMood = "serious";
          leftPose = "stand";
          leftProp = "none";
        }
      } else if (/(bật cười|cười phá|cười ha hả|cười lớn|khoái chí)/i.test(sentenceContext)) {
        if (teoTurn) {
          leftPose = "laugh_belly";
          leftProp = "none";
          leftMood = "celebrate";
          rightPose = "shrug";
          rightProp = "none";
        } else {
          rightPose = "laugh_belly";
          rightProp = "none";
          rightMood = "celebrate";
          leftPose = "explain";
          leftProp = "none";
        }
      } else if (/(chật vật|thiếu|nợ|bẫy|mệt|kiệt sức|tiêu sạch|rỗng|áp lực|lo lắng|khó nhất|gánh nặng|hốt hoảng|sợ hãi)/i.test(sentenceContext)) {
        if (teoTurn) {
          leftPose = subBeat % 2 === 0 ? "slump" : "step_back";
          leftMood = "shock";
          leftProp = "none";
          rightPose = subBeat % 2 === 0 ? "reach" : "point";
          rightMood = "serious";
          rightProp = "none";
        } else {
          leftPose = subBeat % 2 === 0 ? "slump" : "think";
          leftMood = "sad";
          leftProp = "none";
          rightPose = subBeat % 2 === 0 ? "reach" : "explain";
          rightMood = "idea";
          rightProp = "none";
        }
      } else {
        // Dynamic 4-beat storytelling progression per sentence so characters constantly change posture naturally
        const speakerPoses: StickPose[] = ["explain", "reach", "point", "present_check"];
        const listenerPoses: StickPose[] = ["think", "shrug", "stand", "analyze"];
        if (teoTurn) {
          leftPose = isPositiveConclusion ? "cheer" : speakerPoses[subBeat % speakerPoses.length];
          leftMood = isPositiveConclusion ? "celebrate" : isConflictLine ? "shock" : isCleverLine ? "scheming" : "idea";
          leftProp = "none";
          rightPose = isConflictLine ? "step_back" : listenerPoses[subBeat % listenerPoses.length];
          rightProp = "none";
          rightMood = isConflictLine ? "shock" : "serious";
        } else {
          rightPose = isPositiveConclusion ? "cheer" : speakerPoses[subBeat % speakerPoses.length];
          rightMood = isPositiveConclusion ? "celebrate" : isConflictLine ? "shock" : isCleverLine ? "scheming" : "idea";
          rightProp = "none";
          leftPose = isConflictLine ? "step_back" : listenerPoses[subBeat % listenerPoses.length];
          leftProp = "none";
          leftMood = isConflictLine ? "shock" : "happy";
        }
      }
    }
  }

  // 3. Furniture-Safe Pose & Position Alignment:
  const isDeskSetting =
    activeSetting === "coding_desk" ||
    activeSetting === "remote_workspace" ||
    activeSetting === "library_study" ||
    activeSetting === "interview_room";

  if (leftPose === "sit_type") {
    if (isDeskSetting) {
      leftX = 330;
    } else {
      leftPose = "explain";
      leftProp = "none";
    }
  }
  if (rightPose === "sit_type") {
    if (isDeskSetting) {
      rightX = 750;
    } else {
      rightPose = "think";
      rightProp = "none";
    }
  }

  // 4. Dynamic Script-Driven Character Names & Archetype Resolver:
  // If charLeft/charRight are generic ("Tèo"/"Tí") or empty, or if a sentence introduces a specific role, dynamically adapt!
  const rawLeftName = activeAct?.charLeft && activeAct.charLeft !== "Tèo" ? activeAct.charLeft : "";
  const rawRightName = activeAct?.charRight && activeAct.charRight !== "Tí" ? activeAct.charRight : "";
  const finalCharLeft =
    rawLeftName ||
    (activeSetting === "street_vendor" || activeSetting === "sidewalk_tea"
      ? "Cô Bán Hàng"
      : /(follow|tiktok|kênh)/i.test(sentenceContext)
        ? "Chủ Kênh"
        : /(đầu tư|tài chính|tiết kiệm|lương)/i.test(sentenceContext)
          ? "Người Trẻ"
          : "Nhân Vật A");
  const finalCharRight =
    (/(người mới)/i.test(spokenLower) && (activeSetting === "street_vendor" || activeSetting === "sidewalk_tea")
      ? "Người Mới Đến"
      : /(sang nhượng|mua lại)/i.test(spokenLower) && (activeSetting === "street_vendor" || activeSetting === "sidewalk_tea")
        ? "Người Mua Chỗ"
        : /(hàng nước)/i.test(spokenLower)
          ? "Chú Hàng Nước"
          : "") ||
    rawRightName ||
    (activeSetting === "sidewalk_tea"
      ? "Chú Hàng Nước"
      : activeSetting === "street_vendor"
        ? "Khách Mua Hàng"
        : /(follow|tiktok|kênh|thuật toán)/i.test(sentenceContext)
          ? "Thuật Toán AI"
          : /(đầu tư|tài chính|tiết kiệm|lương)/i.test(sentenceContext)
            ? "Chuyên Gia"
            : "Nhân Vật B");
  const leftNameLower = finalCharLeft.toLowerCase();
  const rightNameLower = finalCharRight.toLowerCase();

  const scammerRegex =
    /(lùa gà|úp bô|đa cấp|cam kết lãi|làm giàu không khó|khóa học làm giàu)/i;
  const tycoonRegex =
    /(đại gia|nhà giàu|giàu sụ|giàu xổi|tỷ phú|triệu phú|trăm tỷ|chủ tịch tập đoàn|ông trùm|khoe của)/i;
  const expertRegex = /(chuyên gia|cố vấn|giám đốc|quản lý|nhà tâm lý|william bengen|hr|tuyển dụng|nhãn hàng|đạo diễn)/i;

  const isScammerSentence = scammerRegex.test(sentenceContext);
  const isTycoonFlexSentence = tycoonRegex.test(sentenceContext);
  const isLeftTycoonOrScammer =
    scammerRegex.test(leftNameLower) ||
    tycoonRegex.test(leftNameLower) ||
    (teoTurn && (isScammerSentence || isTycoonFlexSentence));
  const isRightTycoonOrScammer =
    scammerRegex.test(rightNameLower) ||
    tycoonRegex.test(rightNameLower) ||
    (!teoTurn && (isScammerSentence || isTycoonFlexSentence) && !expertRegex.test(rightNameLower));

  // Determine Left Character Accessory (NEVER auto-add cartoon gold_chain/scammer_bling in story mode!)
  let finalLeftAccessory: StickAccessory = minimalUi ? "none" : (activeAct?.leftAccessory ?? "none");
  if (!minimalUi) {
    if (
      (finalLeftAccessory === "gold_chain" || finalLeftAccessory === "scammer_bling") &&
      !isLeftTycoonOrScammer
    ) {
      finalLeftAccessory = expertRegex.test(leftNameLower) ? "necktie" : "none";
    }
    if (finalLeftAccessory === "none") {
      if (scammerRegex.test(leftNameLower) || (teoTurn && isScammerSentence)) {
        finalLeftAccessory = "scammer_bling";
      } else if (tycoonRegex.test(leftNameLower) || (teoTurn && isTycoonFlexSentence)) {
        finalLeftAccessory = "gold_chain";
      } else if (expertRegex.test(leftNameLower)) {
        finalLeftAccessory = "necktie";
      }
    }
  }

  // Determine Right Character Accessory (NEVER auto-add cartoon gold_chain/scammer_bling in story mode!)
  let finalRightAccessory: StickAccessory = minimalUi ? "none" : (activeAct?.rightAccessory ?? "none");
  if (!minimalUi) {
    if (
      (finalRightAccessory === "gold_chain" || finalRightAccessory === "scammer_bling") &&
      !isRightTycoonOrScammer
    ) {
      finalRightAccessory = expertRegex.test(rightNameLower) ? "necktie" : "none";
    }
    if (finalRightAccessory === "none") {
      if (scammerRegex.test(rightNameLower) || (!teoTurn && isScammerSentence)) {
        finalRightAccessory = "scammer_bling";
      } else if (
        tycoonRegex.test(rightNameLower) ||
        (!teoTurn && isTycoonFlexSentence && !expertRegex.test(rightNameLower))
      ) {
        finalRightAccessory = "gold_chain";
      } else if (expertRegex.test(rightNameLower)) {
        finalRightAccessory = "necktie";
      }
    }
  }

  const isExplicitChecklistContext = /(danh sách|checklist|bảng kiểm|hợp đồng|điều khoản|giấy phép|biên bản)/i.test(sentenceContext);
  const isSodaOrSweetenerContext =
    /(nước ngọt|lon zero|zero calo|cola|coca|pepsi|lon nước|nước có ga|soda|aspartame|sucralose|saccharin|chất tạo ngọt|đồ uống ăn kiêng)/i.test(
      activeSceneText
    );
  const isActualFoodContext =
    !isSodaOrSweetenerContext &&
    /(phở|bún|mì gói|mì cay|tô mì|bát phở|cơm tấm|xôi|cháo|hủ tiếu|bánh canh|quán phở|quán bún|đầu bếp)/i.test(activeSceneText);

  const inferSpecificBuiltInProp = (ctx: string, isLeft: boolean, sceneSeed: number): StickProp => {
    if (/(vàng 9999|thỏi vàng|kho bạc|kim cương|tiệm vàng|tài sản lớn)/i.test(ctx)) return "gold";
    if (/(nước lọc|trà không đường)/i.test(ctx) && /(cầu tạm|chuyển hẳn|thay vì)/i.test(ctx)) {
      return isLeft ? "water_bottle" : "soda_can";
    }
    if (
      /(nước ngọt|lon zero|zero calo|cola|coca|pepsi|lon nước|nước có ga|soda|aspartame|sucralose|saccharin|chất tạo ngọt|đồ uống ăn kiêng)/i.test(
        ctx
      )
    ) {
      return isLeft ? "soda_can" : sceneSeed % 2 === 0 ? "magnifier" : "chart";
    }
    if (
      /(trà sữa|trân châu|quán trà|quán cà phê|ly cà phê|cốc cà phê|pha chế)/i.test(ctx) &&
      !/thìa cà phê|muỗng cà phê/i.test(ctx)
    ) {
      return isLeft ? "coffee" : sceneSeed % 2 === 0 ? "scroll" : "money";
    }
    if (isActualFoodContext) return "bowl";
    if (
      /(tiền|giá|thuế|lương|phí|nợ|vay|tỷ|triệu|đồng|chi phí|lãi|mua|bán|đắt|rẻ|túi tiền|trả góp|ví trả sau|mặt bằng)/i.test(
        ctx
      )
    ) {
      return isLeft ? (sceneSeed % 2 === 0 ? "money" : "chart") : sceneSeed % 2 === 0 ? "chart" : "magnifier";
    }
    if (/(quy định|luật|phạt|cảnh báo|thông báo|cấm|bắt buộc|chính sách)/i.test(ctx)) {
      return isLeft ? "phone" : "megaphone";
    }
    if (/(phần trăm|%|tăng|giảm|thị trường|xu hướng|thống kê|số liệu|tỷ lệ|biểu đồ|nghiên cứu|thí nghiệm)/i.test(ctx)) {
      return isLeft ? "chart" : "magnifier";
    }
    if (/(online|app|ứng dụng|mạng|tiktok|shopee|điện thoại|tin nhắn|deepfake|tài khoản|chạm)/i.test(ctx)) return "phone";
    if (/(thành công|chiến thắng|vô địch|đỉnh cao|giải pháp|cơ hội|thưởng)/i.test(ctx)) return "trophy";
    if (/(nóng|quạt|trưa hè)/i.test(ctx)) return "fan";
    if (/(chiếu chỉ|lệnh|sắc phong|cổ trang|quan|vua)/i.test(ctx)) return "scroll";
    return "none";
  };

  const inferTangibleHandProp = (ctx: string, isLeft: boolean, sceneSeed: number): StickProp => {
    const specific = inferSpecificBuiltInProp(ctx, isLeft, sceneSeed);
    if (specific !== "none") return specific;
    return isLeft ? "microphone" : "magnifier";
  };

  const sentenceStartFrame = currentSpokenLine
    ? Math.max(0, Math.round((currentSpokenLine.start - (minimalUi ? 0.15 : 0)) * FPS))
    : activeTiming?.from ?? 0;
  const sentenceLocalFrame = Math.max(0, f - sentenceStartFrame);

  const sanitizeFoodProp = (p: StickProp | undefined): StickProp => {
    if (!p || p === "wheel" || p === "question" || p === "bulb") return "none";
    if (p === "bowl" && !isActualFoodContext) return isSodaOrSweetenerContext ? "soda_can" : "none";
    if (p === "coffee" && isSodaOrSweetenerContext) return "soda_can";
    if (p === "book") return "scroll";
    if (p === "notebook") return "chart";
    if (p === "checklist") return "scroll";
    return p;
  };

  const rawActLeftProp = sanitizeFoodProp(activeAct?.leftProp);
  const rawActRightProp = sanitizeFoodProp(activeAct?.rightProp);

  // Validate AI-drawn custom handheld SVG: accept any multi-element SVG or vector shape (<path>, <polygon>, <circle>, <ellipse>, or 2+ <rect>/<line>)
  const isValidCustomPropSvg = (raw?: string): boolean => {
    if (!raw || raw.trim().length < 32) return false;
    const tagMatches = raw.match(/<(path|polygon|circle|ellipse|rect|line|polyline)\b/gi) ?? [];
    return /<(path|polygon|circle|ellipse)\b/i.test(raw) || tagMatches.length >= 2;
  };

  // Dynamic AI Handheld Props FIRST (`leftCustomPropSvg` / `rightCustomPropSvg` generated per-scene by Gemini 4.0):
  // e.g. Coke Zero can -> sugar bowl -> cake slice with cherry -> probiotic capsule -> fresh orange -> glass of water -> car key -> ID card!
  // Built-in `StickProp` library serves when AI picks a standard prop (`magnifier`, `chart`, `scroll`, `money`) or as fallback.
  // Story mode (minimalUi): hands stay empty unless the line itself says what is held (lineBeats[].prop).
  const effectiveLeftCustomPropSvg =
    !minimalUi && isValidCustomPropSvg(activeAct?.leftCustomPropSvg) ? activeAct?.leftCustomPropSvg : undefined;
  const effectiveRightCustomPropSvg =
    !minimalUi && !isSolo && isValidCustomPropSvg(activeAct?.rightCustomPropSvg) ? activeAct?.rightCustomPropSvg : undefined;

  const autoContextualLeftProp: StickProp = !effectiveLeftCustomPropSvg
    ? inferTangibleHandProp(activeSceneText, true, activeSceneIdx)
    : "none";
  const autoContextualRightProp: StickProp =
    !effectiveRightCustomPropSvg && !isSolo
      ? rawActLeftProp === "magnifier" && isSodaOrSweetenerContext
        ? "soda_can"
        : inferTangibleHandProp(activeSceneText, false, activeSceneIdx)
      : "none";

  const resolvedLeftProp: StickProp =
    effectiveLeftCustomPropSvg || leftPose === "sit_type" || leftPose === "climb"
      ? "none"
      : rawActLeftProp !== "none"
        ? rawActLeftProp
        : autoContextualLeftProp;
  const resolvedRightProp: StickProp =
    effectiveRightCustomPropSvg || rightPose === "sit_type" || rightPose === "climb" || isSolo
      ? "none"
      : rawActRightProp !== "none"
        ? rawActRightProp
        : autoContextualRightProp;
  // Render-time story continuity stabilizer (also protects already-generated World.tsx scripts!):
  // Inside every contiguous same-backdrop location stretch, pre-render characters, setPiece, auto tea_table,
  // and crowd from the first line to the last line unless an explicit arrival/departure occurs — ZERO mid-scene popping!
  const stabilizedStory = React.useMemo(() => {
    const rawBeats = activeAct?.lineBeats;
    if (!minimalUi || !Array.isArray(rawBeats) || !rawBeats.length) return null;
    const actLines = voice.lines.filter((l) => l.scene === activeTiming?.id);
    const LIVING_WALK_IN_STAGE_RE =
      /(đẩy cửa bước vào|mở cửa bước vào|bước vào phòng|bước vào nhà|đi vào phòng|đi vào nhà|chạy vào nhà|chạy vào phòng|lao vào nhà|xông vào nhà|xông vào phòng|từ ngoài bước vào|từ ngoài chạy vào|từ ngoài đi vào)/iu;
    const LIVING_WALK_OUT_STAGE_RE =
      /(bước ra khỏi phòng|bước ra khỏi nhà|đi ra khỏi phòng|đi ra khỏi nhà|chạy ra khỏi nhà|chạy ra khỏi phòng|bỏ đi ra ngoài|quay lưng bỏ đi|đứng dậy bỏ đi|bỏ chạy khỏi)/iu;
    const CROWD_DISPERSE_STAGE_RE =
      /(giải tán|tản đi|tản ra|bỏ về|về hết|vắng tanh|chẳng còn ai|không còn ai|mọi người đã về)/iu;
    const GHOST_STAGE_RE =
      /(hồn|ma|vong|bóng đen|bóng người|cô hồn|oan hồn|linh hồn|ma nữ|bóng trắng)/iu;
    const STATIC_STAGE_POSES = new Set<string>([
      "sit", "sit_eat", "sit_floor", "sit_floor_eat", "sit_bed",
      "lie_bed", "dead_bed", "lie_ground", "kneel_pray", "kneel_back", "hanging",
    ]);
    const CHAIR_STAGE_POSES = new Set<string>(["sit", "sit_eat", "sit_type"]);
    const TABLE_ALLOWED_SETS = new Set<string>([
      "main_room", "old_room", "rich_house_interior", "rural_tiled_house", "rural_mud_interior", "cafe",
      "house_front", "rural_red_yard", "rural_mud_yard", "stilt_interior", "highland_interior",
    ]);

    const bgForLine = (li: number) => {
      const lineObj = actLines[li];
      const gIdx = lineObj ? voice.lines.indexOf(lineObj) : -1;
      if (gIdx < 0) return undefined;
      return [...(backdrops ?? [])].reverse().find((b) => b.line <= gIdx);
    };
    const bgKeyForLine = (li: number): string => {
      const bg = bgForLine(li);
      if (bg?.scene?.insert) return "__INSERT__";
      if (bg?.scene) return `${bg.scene.set}|${bg.scene.seed}|${bg.scene.time}|${bg.scene.customSvg ?? ""}|${bg.scene.cut ?? 0}`;
      if (bg?.src) return `img:${bg.src}`;
      return "__DEFAULT__";
    };

    const keys = rawBeats.map((_, li) => bgKeyForLine(li));
    const runs: number[][] = [];
    let curRun: number[] = [];
    let curKey = "";
    for (let li = 0; li < rawBeats.length; li++) {
      if (keys[li] === "__INSERT__") {
        let nextNon = li + 1;
        while (nextNon < rawBeats.length && keys[nextNon] === "__INSERT__") nextNon++;
        if (!curRun.length || nextNon >= rawBeats.length || keys[nextNon] !== curKey) {
          if (curRun.length) {
            runs.push(curRun);
            curRun = [];
            curKey = "";
          }
        }
        continue;
      }
      if (curRun.length && keys[li] === curKey) {
        curRun.push(li);
      } else {
        if (curRun.length) runs.push(curRun);
        curRun = [li];
        curKey = keys[li];
      }
    }
    if (curRun.length) runs.push(curRun);

    const beats: StickmanLineBeat[] = rawBeats.map((b) => ({
      ...(b ?? {}),
      ...(b?.left ? {left: {...b.left}} : {}),
      ...(b?.right ? {right: {...b.right}} : {}),
      ...(b?.third ? {third: {...b.third}} : {}),
      ...(b?.fourth ? {fourth: {...b.fourth}} : {}),
      ...(b?.fifth ? {fifth: {...b.fifth}} : {}),
      ...(b?.sixth ? {sixth: {...b.sixth}} : {}),
      ...(b?.seventh ? {seventh: {...b.seventh}} : {}),
    }));
    const runMeta = new Array<{hasLeft: boolean; hasRight: boolean; hasThird: boolean; hasFourth: boolean; hasFifth: boolean; hasSixth: boolean; hasSeventh: boolean; autoTable: boolean; run: number; group: boolean; wine?: boolean; bedSlot?: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh"}>(rawBeats.length)
      .fill(null as any)
      .map(() => ({hasLeft: false, hasRight: false, hasThird: false, hasFourth: false, hasFifth: false, hasSixth: false, hasSeventh: false, autoTable: false, run: -1, group: false, wine: false as boolean, bedSlot: undefined as "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh" | undefined}));

    const sides = ["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const;
    for (const [runIdx, run] of runs.entries()) {
      const L = run.length;
      if (!L) continue;
      for (const side of sides) {
        const isVisAt = (pos: number): boolean => {
          const c = rawBeats[run[pos]]?.[side];
          if (side === "third") return Boolean(c && !c.hidden && (activeAct.charThird || c.name));
          if (side === "fourth") return Boolean(c && !c.hidden && (activeAct.charFourth || c.name));
          if (side === "fifth") return Boolean(c && !c.hidden && (activeAct.charFifth || c.name));
          if (side === "sixth") return Boolean(c && !c.hidden && (activeAct.charSixth || c.name));
          if (side === "seventh") return Boolean(c && !c.hidden && (activeAct.charSeventh || c.name));
          if (c) return !c.hidden;
          if (activeAct.fromStoryboard) return false;
          if (side === "right" && activeAct.mode === "solo") return false;
          return true;
        };
        const visPositions: number[] = [];
        const namesSeen = new Set<string>();
        for (let pos = 0; pos < L; pos++) {
          if (isVisAt(pos)) {
            visPositions.push(pos);
            const nm =
              rawBeats[run[pos]]?.[side]?.name ??
              (side === "left"
                ? activeAct.charLeft
                : side === "right"
                  ? activeAct.charRight
                  : side === "third"
                    ? activeAct.charThird
                    : side === "fourth"
                      ? activeAct.charFourth
                      : side === "fifth"
                        ? activeAct.charFifth
                        : side === "sixth"
                          ? activeAct.charSixth
                          : activeAct.charSeventh) ??
              side;
            namesSeen.add(nm);
          }
        }
        if (!visPositions.length) continue;
        // Only fill continuity if a single character occupies this slot during the run (never merge two different people!)
        if (namesSeen.size === 1) {
          const charName = [...namesSeen][0];
          const isGhost = GHOST_STAGE_RE.test(charName);
          const visSet = new Set(visPositions);
          // ONLY ghosts/spirits are exempt: keep their exact beat window and animate with eerie fade!
          if (isGhost) {
            for (const pos of visPositions) {
              const li = run[pos];
              const curChar = beats[li][side];
              if (curChar && !curChar.hidden) {
                if (pos > 0 && !visSet.has(pos - 1) && !curChar.enter) curChar.enter = "fade";
                if (pos < L - 1 && !visSet.has(pos + 1) && !curChar.exit) curChar.exit = "fade";
              }
            }
            continue;
          }
          const textAt = (pos: number) => String(actLines[run[pos]]?.text ?? "");
          const isExplicitEnter = (pos: number): boolean => {
            const c = rawBeats[run[pos]]?.[side];
            if (c?.enter === "walk") return true;
            if (c?.pose && STATIC_STAGE_POSES.has(c.pose)) return false;
            if (c?.move === "near" || c?.pose === "travel") return true;
            return LIVING_WALK_IN_STAGE_RE.test(textAt(pos));
          };
          const isExplicitExit = (pos: number): boolean => {
            const c = rawBeats[run[pos]]?.[side];
            if (c?.exit === "walk") return true;
            if (c?.pose && STATIC_STAGE_POSES.has(c.pose)) return false;
            if (c?.move === "far" || c?.pose === "travel" || c?.motion === "sink") return true;
            if (LIVING_WALK_OUT_STAGE_RE.test(textAt(pos))) return true;
            if (pos + 1 < L && !visSet.has(pos + 1) && LIVING_WALK_OUT_STAGE_RE.test(textAt(pos + 1))) return true;
            return false;
          };

          const firstPos = visPositions[0];
          const lastPos = visPositions[visPositions.length - 1];
          const enterPos = firstPos > 0 && isExplicitEnter(firstPos) ? firstPos : 0;
          const exitPos = lastPos < L - 1 && isExplicitExit(lastPos) ? lastPos : L - 1;
          const want = new Array<boolean>(L).fill(false);
          for (let p = enterPos; p <= exitPos; p++) want[p] = true;
          for (let k = 0; k < visPositions.length - 1; k++) {
            const a = visPositions[k];
            const bPos = visPositions[k + 1];
            if (bPos - a > 1 && isExplicitExit(a) && isExplicitEnter(bPos)) {
              for (let p = a + 1; p < bPos; p++) want[p] = false;
            }
          }

          const awayAt = (pos: number) => Boolean(rawBeats[run[pos]]?.[side]?.hidden && rawBeats[run[pos]]?.[side]?.away);
          for (let p = 0; p < L; p++) if (awayAt(p)) want[p] = false;
          for (let pos = 0; pos < L; pos++) {
            if (!want[pos]) continue;
            const li = run[pos];
            if (!visSet.has(pos)) {
              let refPos = visPositions[0];
              for (const p of visPositions) {
                if (p <= pos) refPos = p;
                else {
                  if (refPos > pos) refPos = p;
                  break;
                }
              }
              const ref = rawBeats[run[refPos]]?.[side] ?? {};
              const refPose = ref.pose;
              const calmPose: StickPose =
                refPose === "sit_floor_eat"
                  ? "sit_floor"
                  : refPose === "sit_eat"
                    ? "sit"
                    : refPose && STATIC_STAGE_POSES.has(refPose)
                      ? refPose
                      : "stand";
              beats[li][side] = {
                ...(ref.name ? {name: ref.name} : {}),
                ...(ref.age ? {age: ref.age} : {}),
                ...(ref.gender ? {gender: ref.gender} : {}),
                ...(ref.hair ? {hair: ref.hair} : {}),
                ...(ref.outfit ? {outfit: ref.outfit} : {}),
                ...(ref.hat ? {hat: ref.hat} : {}),
                ...(ref.customOutfitColor ? {customOutfitColor: ref.customOutfitColor} : {}),
                ...(ref.customOutfitSvg ? {customOutfitSvg: ref.customOutfitSvg} : {}),
                ...(ref.customHatSvg ? {customHatSvg: ref.customHatSvg} : {}),
                pose: calmPose,
                mood: ref.mood ?? "serious",
                hidden: false,
              };
            }
            const curChar = beats[li][side];
            if (curChar && !curChar.hidden) {
              if (pos > 0 && !want[pos - 1] && !awayAt(pos - 1) && !curChar.enter) {
                curChar.enter = isGhost ? "fade" : "walk";
              }
              if (pos < L - 1 && !want[pos + 1] && !awayAt(pos + 1) && !curChar.exit) {
                curChar.exit = isGhost ? "fade" : "walk";
              }
            }
          }
        }
      }

      // Stabilize setPiece across the entire same-backdrop stretch
      const runPieces = run.map((li) => beats[li]?.setPiece).filter(Boolean) as SetPieceKind[];
      const domPiece = runPieces.length
        ? runPieces.find((p) => p.startsWith("meal_")) ?? runPieces.find((p) => p.startsWith("tea_")) ?? runPieces[0]
        : undefined;
      if (domPiece) {
        for (const li of run) beats[li].setPiece = domPiece;
      }

      // Stabilize crowd across the entire same-backdrop stretch until explicit dispersal
      const crowdHits = run
        .map((li, pos) => ({pos, crowd: beats[li]?.crowd, age: beats[li]?.crowdAge}))
        .filter((x) => Boolean(x.crowd && x.crowd !== "none"));
      if (crowdHits.length) {
        const domCrowd = crowdHits[0].crowd as CrowdKind;
        const domAge = crowdHits.find((x) => x.age)?.age;
        let dispersed = false;
        for (let pos = 0; pos < L; pos++) {
          const li = run[pos];
          const txt = String(actLines[li]?.text ?? "");
          if (pos > crowdHits[0].pos && (!beats[li].crowd || beats[li].crowd === "none") && CROWD_DISPERSE_STAGE_RE.test(txt)) {
            dispersed = true;
          }
          if (!dispersed) {
            beats[li].crowd = domCrowd;
            if (domAge) beats[li].crowdAge = domAge;
          }
        }
      }

      // Compute run-level slot participation & auto-table eligibility (zero X-snapping & zero table pop-in!)
      const firstBg = bgForLine(run[0])?.scene;
      const autoTableAllowed = !firstBg || TABLE_ALLOWED_SETS.has(firstBg.set);
      const hasLeft = run.some((li) => Boolean(beats[li]?.left && !beats[li].left!.hidden));
      const hasRight = run.some((li) => Boolean(beats[li]?.right && !beats[li].right!.hidden));
      const hasThird = run.some((li) => Boolean(beats[li]?.third && !beats[li].third!.hidden && (activeAct.charThird || beats[li].third!.name)));
      const hasFourth = run.some((li) => Boolean(beats[li]?.fourth && !beats[li].fourth!.hidden && (activeAct.charFourth || beats[li].fourth!.name)));
      const hasFifth = run.some((li) => Boolean(beats[li]?.fifth && !beats[li].fifth!.hidden && (activeAct.charFifth || beats[li].fifth!.name)));
      const hasSixth = run.some((li) => Boolean(beats[li]?.sixth && !beats[li].sixth!.hidden && (activeAct.charSixth || beats[li].sixth!.name)));
      const hasSeventh = run.some((li) => Boolean(beats[li]?.seventh && !beats[li].seventh!.hidden && (activeAct.charSeventh || beats[li].seventh!.name)));
      const anyChairSit =
        !domPiece &&
        autoTableAllowed &&
        run.some((li) => {
          const b = beats[li];
          return (
            (b?.left && !b.left.hidden && CHAIR_STAGE_POSES.has(b.left.pose ?? "")) ||
            (b?.right && !b.right.hidden && CHAIR_STAGE_POSES.has(b.right.pose ?? "")) ||
            (b?.third && !b.third.hidden && CHAIR_STAGE_POSES.has(b.third.pose ?? "")) ||
            (b?.fourth && !b.fourth.hidden && CHAIR_STAGE_POSES.has(b.fourth.pose ?? "")) ||
            (b?.fifth && !b.fifth.hidden && CHAIR_STAGE_POSES.has(b.fifth.pose ?? "")) ||
            (b?.sixth && !b.sixth.hidden && CHAIR_STAGE_POSES.has(b.sixth.pose ?? "")) ||
            (b?.seventh && !b.seventh.hidden && CHAIR_STAGE_POSES.has(b.seventh.pose ?? ""))
          );
        });
      normalizeStaging(
        beats,
        run,
        (li) => String(actLines[li]?.text ?? ""),
        (li) => bgForLine(li)?.scene?.set,
        (li) => Math.max(0.5, (actLines[li + 1]?.start ?? actLines[li]?.end ?? 0) - (actLines[li]?.start ?? 0)) || 5,
      );
      const bedSlot = bedSlotOf(beats, run);
      // somebody drinks during this meal: the bottle stands on the tray from the first line to the last
      const wine = run.some((li) => (["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const).some((s) => beats[li]?.[s]?.prop === "wine_cup"));
      const group = firstBg?.set !== "vehicle_cab" && !bedSlot && isSeatedGroup(beats, run);
      for (const li of run) {
        runMeta[li] = {hasLeft, hasRight, hasThird, hasFourth, hasFifth, hasSixth, hasSeventh, autoTable: anyChairSit, run: runIdx, group, bedSlot, wine};
      }
    }

    return {beats, runMeta};
  }, [minimalUi, activeAct, activeTiming?.id, voice.lines, backdrops]);

  const effectiveActBeats = stabilizedStory?.beats ?? activeAct?.lineBeats;
  const activeRunMeta = stabilizedStory?.runMeta[sceneLineIdx];

  // per-line acting (lineBeats) belongs to the story style only; keep native kneel_pray (no buggy kneel-bow mocap hijack!)
  const asClip = (b: StickmanLineBeat | undefined): StickmanLineBeat | undefined => {
    if (!b) return b;
    const since = sec - (activeTiming ? voice.lines.filter((l) => l.scene === activeTiming.id)[sceneLineIdx]?.start ?? sec : sec);
    let out = b;
    for (const s of ["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const) {
      const c = b[s];
      if (!c?.later || since < c.later.at) continue;
      const {at: _at, ...change} = c.later;
      out = {...out, [s]: {...c, ...change}};
    }
    return out;
  };
  const lineBeat: StickmanLineBeat | undefined = minimalUi ? asClip(effectiveActBeats?.[sceneLineIdx]) : undefined;
  // first line of a scene continues from the LAST beat of the previous scene (no pop-in / blink at scene changes)
  const prevActBeats = acts[activeSceneIdx - 1]?.lineBeats;
  const prevLineBeat: StickmanLineBeat | undefined = !minimalUi
    ? undefined
    : sceneLineIdx > 0 ? effectiveActBeats?.[sceneLineIdx - 1] : prevActBeats?.[prevActBeats.length - 1];
  // Story mode: characters appear cleanly with ZERO ghost-flashing across location/scene cuts or insert cutaways!
  const curBackdropEntry = [...(backdrops ?? [])].reverse().find((b) => b.line <= globalLineIdx && !(b.at && b.line === globalLineIdx && sec < backdropCutSec(b, voice)));
  const prevBackdropEntry = globalLineIdx > 0 ? [...(backdrops ?? [])].reverse().find((b) => b.line <= globalLineIdx - 1) : undefined;
  const backdropLocationChanged = Boolean(
    minimalUi &&
      prevBackdropEntry &&
      curBackdropEntry &&
      (prevBackdropEntry.scene?.set !== curBackdropEntry.scene?.set ||
        prevBackdropEntry.scene?.seed !== curBackdropEntry.scene?.seed ||
        Boolean(prevBackdropEntry.scene?.insert) !== Boolean(curBackdropEntry.scene?.insert) ||
        prevBackdropEntry.src !== curBackdropEntry.src),
  );
  const lineT0 = sceneLines[sceneLineIdx]?.start ?? 0;
  const lineT1 = sceneLines[sceneLineIdx + 1]?.start ?? (sceneLines[sceneLineIdx]?.end ?? lineT0 + 1) + 1.2;
  const lineP = Math.min(1, Math.max(0, (sec - lineT0) / Math.max(0.5, lineT1 - lineT0)));
  const ease01 = (k: number) => {
    const c = Math.min(1, Math.max(0, k));
    return c * c * (3 - 2 * c);
  };
  const isGhostName = (nm?: string) =>
    Boolean(nm && /(hồn|ma|vong|bóng đen|bóng người|cô hồn|oan hồn|linh hồn|ma nữ|bóng trắng)/iu.test(nm));
  const visBlend = Math.min(1, Math.max(0, sentenceLocalFrame / (minimalUi ? 14 : 12)));
  const visOf = (now?: StickmanCharBeat, prev?: StickmanCharBeat, isThirdSlot: boolean = false, charName?: string) => {
    if (!minimalUi) return 1;
    // In storyboard-driven acts, an omitted third slot means "absent" (never flash a phantom 3rd figure!)
    const b = now ? (now.hidden ? 0 : 1) : isThirdSlot && activeAct?.fromStoryboard ? 0 : 1;
    // Hard cut immediately on scene start, location/backdrop cut, insert cut, or cast swap (Rule 1: Chuyển cảnh)
    if (sceneLineIdx === 0 || backdropLocationChanged || (now?.name && prev?.name && now.name !== prev.name)) {
      return b;
    }
    if (b === 1) {
      // Only ghost apparitions fade transparently; living humans are 100% opaque (and walk in cleanly when entering!)
      if (now?.enter === "fade") return ease01(sentenceLocalFrame / 18);
      if (now?.exit === "fade" && lineP > 0.72) return 1 - ease01((lineP - 0.72) / 0.28);
      return 1;
    }
    // b === 0: living humans already walked off-screen on prev; ghosts only fade if not already faded out on prev
    const prevWasVisible = prev ? !prev.hidden : !(isThirdSlot && activeAct?.fromStoryboard);
    if (prevWasVisible && prev?.exit !== "walk" && prev?.exit !== "fade" && isGhostName(charName ?? prev?.name)) {
      return 1 - visBlend;
    }
    return 0;
  };
  const leftVis = visOf(lineBeat?.left, prevLineBeat?.left, false, lineBeat?.left?.name ?? finalCharLeft);
  const rightVis = visOf(lineBeat?.right, prevLineBeat?.right, false, lineBeat?.right?.name ?? finalCharRight);
  const thirdVis = visOf(lineBeat?.third, prevLineBeat?.third, true, lineBeat?.third?.name ?? activeAct?.charThird);
  const fourthVis = visOf(lineBeat?.fourth, prevLineBeat?.fourth, true, lineBeat?.fourth?.name ?? activeAct?.charFourth);
  const fifthVis = visOf(lineBeat?.fifth, prevLineBeat?.fifth, true, lineBeat?.fifth?.name ?? activeAct?.charFifth);
  const sixthVis = visOf(lineBeat?.sixth, prevLineBeat?.sixth, true, lineBeat?.sixth?.name ?? activeAct?.charSixth);
  const seventhVis = visOf(lineBeat?.seventh, prevLineBeat?.seventh, true, lineBeat?.seventh?.name ?? activeAct?.charSeventh);
  const leftSpeak = Boolean(lineBeat?.left?.speak);
  const rightSpeak = Boolean(lineBeat?.right?.speak);
  const finalLeftProp: StickProp = lineBeat?.left?.prop ?? (minimalUi ? "none" : resolvedLeftProp);
  const finalRightProp: StickProp = lineBeat?.right?.prop ?? (minimalUi ? "none" : resolvedRightProp);
  const isLeftVendor =
    /(bán hàng|bán xôi|bán bánh|bán nước|hàng rong|gánh hàng|cô bán|bà bán|chị bán|tiểu thương)/i.test(leftNameLower) ||
    activeSetting === "street_vendor" ||
    activeSetting === "sidewalk_tea";
  const isRightVendor =
    /(bán hàng|bán xôi|bán bánh|bán nước|hàng nước|trà đá|nước mía|gánh hàng)/i.test(rightNameLower) ||
    activeSetting === "sidewalk_tea";

  const finalLeftHat: StickHat =
    activeAct?.leftHat && activeAct?.leftHat !== "none"
      ? activeAct.leftHat === "tophat" && !isLeftTycoonOrScammer
        ? isLeftVendor
          ? "non_la"
          : "none"
        : activeAct.leftHat
      : /(ba chõm|cậu bé|thần đồng|đứa bé)/i.test(leftNameLower)
        ? "three_tuft"
        : isCookingContext || /(đầu bếp|bếp trưởng)/i.test(leftNameLower)
          ? "chef_hat"
          : isGymContext || isMartialContext || /(võ sĩ|vận động viên|gymer)/i.test(leftNameLower)
            ? "headband"
            : isLeftVendor
              ? "non_la"
              : /(đại gia|nhà giàu|tỷ phú|ông trùm)/i.test(leftNameLower)
                ? "tophat"
                : /(công an|cảnh sát|điều tra viên)/i.test(leftNameLower)
                  ? "mu_kepi"
                  : /(kiểm lâm|biên phòng|bộ đội|cán bộ xã|cán bộ huyện)/i.test(leftNameLower)
                    ? "mu_coi"
                    : "none";
  const finalRightHat: StickHat =
    activeAct?.rightHat && activeAct?.rightHat !== "none"
      ? activeAct.rightHat === "tophat" && !isRightTycoonOrScammer
        ? isRightVendor
          ? "cap"
          : "none"
        : activeAct.rightHat
      : /(ba chõm|cậu bé|thần đồng|đứa bé)/i.test(rightNameLower)
        ? "three_tuft"
        : isCookingContext || /(đầu bếp|bếp trưởng)/i.test(rightNameLower)
          ? "chef_hat"
          : isGymContext || isMartialContext || /(võ sĩ|vận động viên|gymer)/i.test(rightNameLower)
            ? "headband"
            : isRightVendor
              ? "cap"
              : /(đại gia|nhà giàu|tỷ phú|ông trùm)/i.test(rightNameLower)
                ? "tophat"
                : /(công an|cảnh sát|điều tra viên)/i.test(rightNameLower)
                  ? "mu_kepi"
                  : /(kiểm lâm|biên phòng|bộ đội|cán bộ xã|cán bộ huyện)/i.test(rightNameLower)
                    ? "mu_coi"
                    : "none";

  const isHistoricalSetting =
    activeSetting === "royal_palace" ||
    activeSetting === "peach_banquet" ||
    activeSetting === "imperial_court" ||
    activeSetting === "imperial_garden" ||
    activeSetting === "ancient_village";

  const isHighlandBackdropNow =
    curBackdropEntry?.scene?.set === "mountain_village" ||
    curBackdropEntry?.scene?.set === "highland_interior" ||
    curBackdropEntry?.scene?.set === "deep_jungle" ||
    curBackdropEntry?.scene?.set === "mountain_stream" ||
    curBackdropEntry?.scene?.set === "mountain_cave";

  const resolveAutoOutfit = (
    nameLower: string,
    hat: StickHat,
    acc: StickAccessory,
    isVendorRole: boolean,
    isRightSide: boolean,
    explicitOutfit?: StickOutfit,
  ): StickOutfit => {
    if (explicitOutfit && explicitOutfit !== "none") return explicitOutfit;
    if (isSoccerContext || /(cầu thủ|thủ môn|bóng đá|tiền đạo)/i.test(nameLower)) {
      return "soccer_jersey";
    }
    if (isCookingContext || hat === "chef_hat" || /(đầu bếp|bếp trưởng|nấu ăn)/i.test(nameLower)) {
      return "chef_coat";
    }
    if (isGymContext || /(gymer|thể hình|tập tạ|hlv thể hình)/i.test(nameLower)) {
      return "gym_tank";
    }
    if (isMartialContext || /(võ sĩ|quyền anh|boxing|võ sư)/i.test(nameLower)) {
      return "martial_gi";
    }
    if (/(công an|cảnh sát|điều tra viên|thiếu úy|trung úy|đại úy|thiếu tá|trung tá)/i.test(nameLower)) {
      return "ao_cong_an";
    }
    if (/(chủ tịch xã|chủ tịch huyện|trưởng thôn|trưởng bản|bí thư|thanh tra|cán bộ địa phương)/i.test(nameLower)) {
      return "ao_dai_can";
    }
    if (/(cán bộ|kiểm lâm|biên phòng|bộ đội|dân quân|chiến sĩ)/i.test(nameLower)) {
      return "ao_can_bo";
    }
    if (/(bác sĩ|dược sĩ|y tá|điều dưỡng|chuyên gia y tế|bệnh viện)/i.test(nameLower) || (!minimalUi && activeSetting === "hospital_clinic")) {
      return "doctor_coat";
    }
    if (/(thầy mo|già làng|thầy ngải)/i.test(nameLower)) {
      return "ao_thay_mo";
    }
    if (/(thầy cúng|thầy pháp|thầy bói|bà đồng|pháp sư)/i.test(nameLower)) {
      return "ao_thay_cung";
    }
    if (/(sư thầy|sư cụ|sư cô|hòa thượng|nhà sư|ni cô|chú tiểu)/i.test(nameLower)) {
      return "ao_nau_song";
    }
    if (/(tìm trầm|phu trầm|đi rừng|thợ rừng|thợ săn)/i.test(nameLower)) {
      return "ao_di_rung";
    }
    if (/(dân tộc|vùng cao|thổ cẩm|h'mông|người dao|người thái|người tày|dân bản|người bản)/i.test(nameLower)) {
      return "ao_tho_cam";
    }
    if (
      isHistoricalSetting ||
      hat === "crown" ||
      hat === "three_tuft" ||
      /(vua|hoàng đế|quan huyện|quan phủ|quan lại|ông quan|tể tướng|nương nương|cổ trang|trạng quỳnh)/i.test(nameLower)
    ) {
      return "royal_robe";
    }
    if (hat === "official" || /(đoàn kiểm tra|trật tự|phường|bảo vệ|quan tòa)/i.test(nameLower)) {
      return "uniform";
    }
    if (isVendorRole || (!minimalUi && hat === "non_la")) {
      return "vendor_apron";
    }
    if (minimalUi) {
      return isHighlandBackdropNow ? "ao_tho_cam" : "ao_ba_ba";
    }
    if (
      acc === "necktie" ||
      hat === "scholar" ||
      hat === "tophat" ||
      expertRegex.test(nameLower) ||
      tycoonRegex.test(nameLower) ||
      scammerRegex.test(nameLower)
    ) {
      return "suit";
    }
    if (/(lương|văn phòng|công sở|nhân viên|kỹ sư|lập trình|sếp|doanh nghiệp|kế toán)/i.test(nameLower)) {
      return "office_shirt";
    }
    if (/(tỉnh ngộ|điềm đạm|ung dung|người trẻ|sinh viên|khách|bạn|người qua đường)/i.test(nameLower)) {
      return "hoodie";
    }
    return isRightSide ? "suit" : "office_shirt";
  };

  const finalLeftOutfit: StickOutfit = resolveAutoOutfit(
    leftNameLower,
    finalLeftHat,
    finalLeftAccessory,
    isLeftVendor,
    false,
    activeAct?.leftOutfit
  );
  const finalRightOutfit: StickOutfit = resolveAutoOutfit(
    rightNameLower,
    finalRightHat,
    finalRightAccessory,
    isRightVendor,
    true,
    activeAct?.rightOutfit
  );

  // 5. Multi-Character Stage Resolver (3 or 4 Stickmen when scene is a crowd, market, street vendor, or trio):
  const isInspectionMoment = /(đoàn kiểm tra|trật tự|phường|bị dẹp|dọn hàng|nháy mắt|báo động)/i.test(sentenceContext);
  const hasThirdChar =
    !isSolo &&
    (activeAct?.mode === "trio" ||
      activeAct?.mode === "crowd" ||
      Boolean(activeAct?.charThird) ||
      activeSetting === "street_vendor" ||
      activeSetting === "sidewalk_tea" ||
      /(đoàn kiểm tra|cả dãy|người mua kẻ bán|xếp hàng|đám đông|hàng xôi|hàng nước|nhiều người)/i.test(activeSceneText));

  const hasFourthCharRaw =
    !isSolo &&
    (activeAct?.mode === "crowd" ||
      /(cả dãy|đám đông|xếp hàng|tấp nập|nhiều khách|mọi người xung quanh)/i.test(activeSceneText));

  // story mode: per-line crowd override beats act-level crowd; for storyboard-driven acts, NEVER let act.crowd leak onto
  // non-crowd lines (fixes random lifeless villagers standing on both edges of indoor living rooms / bedrooms / solo shots!).
  const activeBackdropSetEarly = [...(backdrops ?? [])].reverse().find((b) => b.line <= Math.max(0, voice.lines.indexOf(sceneLines[sceneLineIdx])))?.scene?.set;
  const isIndoorBackdropEarly = Boolean(activeBackdropSetEarly && INDOOR_SETS.has(activeBackdropSetEarly));
  const isPrivateIndoorSet = Boolean(
    activeBackdropSetEarly &&
      isIndoorBackdropEarly &&
      activeBackdropSetEarly !== "village_hall" &&
      activeBackdropSetEarly !== "cafe" &&
      activeBackdropSetEarly !== "altar_room" &&
      activeBackdropSetEarly !== "rustic_altar" &&
      activeBackdropSetEarly !== "ancient_altar",
  );
  const allCastHiddenNow = Boolean(
    minimalUi &&
      lineBeat?.left?.hidden &&
      (isSolo || !lineBeat?.right || lineBeat?.right?.hidden) &&
      (!lineBeat?.third || lineBeat?.third?.hidden) &&
      (!lineBeat?.fourth || lineBeat?.fourth?.hidden) &&
      (!lineBeat?.fifth || lineBeat?.fifth?.hidden) &&
      (!lineBeat?.sixth || lineBeat?.sixth?.hidden) &&
      (!lineBeat?.seventh || lineBeat?.seventh?.hidden),
  );
  const rawCrowdKind: CrowdKind | undefined = minimalUi
    ? lineBeat?.crowd === "none"
      ? undefined
      : lineBeat?.crowd
        ? lineBeat.crowd
        : (activeAct as any)?.fromStoryboard || isPrivateIndoorSet || allCastHiddenNow
          ? undefined
          : activeAct?.crowd
    : activeAct?.crowd;
  // Render-time crowd age-group safety guard: even on already-generated scripts, a crowd of young friends / students /
  // youths NEVER shows grey-haired elders, and a crowd of elders/kids NEVER mixes in mismatched ages!
  const crowdWindowText = [
    sceneLines[sceneLineIdx - 1]?.text ?? "",
    currentSpokenLine?.text ?? "",
    sceneLines[sceneLineIdx + 1]?.text ?? "",
    activeAct?.title ?? "",
  ]
    .join(" ")
    .toLowerCase();
  const mentionsYoungCrowd =
    /(nhóm bạn|đám bạn|bạn bè|mấy đứa bạn|tụi bạn|bạn học|bạn cùng lớp|sinh viên|nhóm sinh viên|đám thanh niên|nhóm thanh niên|thanh niên trong làng|thanh niên bản|mấy anh em trẻ|các bạn trẻ|những người trẻ|đồng nghiệp|nhóm phượt|đoàn phượt|đám học trò|học sinh cấp ba|học sinh cấp 3|nhóm bạn trẻ|hội bạn|lũ bạn)/i.test(
      crowdWindowText,
    );
  const mentionsElderCrowd =
    /(các cụ|mấy cụ|các cụ già|đám cụ già|bô lão|các bô lão|hội người cao tuổi|hội phụ lão|các ông bà già|mấy ông lão|mấy bà lão|các bậc trưởng lão|những người già|các già làng|mấy ông cụ|mấy bà cụ)/i.test(
      crowdWindowText,
    );
  const mentionsChildCrowd =
    /(lũ trẻ|đám trẻ|mấy đứa nhỏ|mấy đứa trẻ|bọn trẻ|trẻ con trong làng|trẻ em|đám con nít|lũ con nít|học sinh tiểu học|mấy em nhỏ|các em nhỏ)/i.test(
      crowdWindowText,
    );
  const crowdCueCount = Number(mentionsYoungCrowd) + Number(mentionsElderCrowd) + Number(mentionsChildCrowd);
  const inferredCrowdAge: CrowdAgeGroup | undefined =
    lineBeat?.crowdAge ? undefined // the line says who the crowd is: a word like "child" nearby must not change it
    : crowdCueCount === 1
      ? mentionsYoungCrowd
        ? "young"
        : mentionsElderCrowd
          ? "elder"
          : "child"
      : undefined;
  const crowdAgeGroup: CrowdAgeGroup =
    lineBeat?.crowdAge ??
    activeAct?.crowdAge ??
    inferredCrowdAge ??
    (rawCrowdKind === "friends" ? "young" : rawCrowdKind === "elders" ? "elder" : rawCrowdKind === "kids" ? "child" : "mixed");
  const crowdKind: CrowdKind | undefined =
    rawCrowdKind && inferredCrowdAge === "young" && (rawCrowdKind === "village" || rawCrowdKind === "market" || rawCrowdKind === "elders" || rawCrowdKind === "kids")
      ? isHighlandBackdropNow
        ? "highland"
        : "friends"
      : rawCrowdKind && inferredCrowdAge === "elder" && (rawCrowdKind === "village" || rawCrowdKind === "friends" || rawCrowdKind === "kids")
        ? isHighlandBackdropNow
          ? "highland"
          : "elders"
        : rawCrowdKind && inferredCrowdAge === "child" && (rawCrowdKind === "village" || rawCrowdKind === "friends" || rawCrowdKind === "elders")
          ? "kids"
          : rawCrowdKind;
  const hasFourthChar = hasFourthCharRaw && !crowdKind && !minimalUi;
  // Harmoniously space out characters (1, 2, 3, or 4) across the stage so nobody overlaps or blocks the visual showcase!
  if (activeSetting === "custom_scene" && !isSolo) {
    if (hasFourthChar) {
      leftX = 165;
      rightX = 665;
    } else if (hasThirdChar) {
      leftX = 215;
      rightX = 540;
    } else {
      leftX = 285;
      rightX = 795;
    }
  } else {
    if (hasThirdChar && rightX > 720) {
      rightX = 665;
    }
    if (hasFourthChar) {
      leftX = 165;
      rightX = activeSetting === "sidewalk_tea" ? 640 : 665;
    }
  }
  // sitting round a meal / tea tray: the pair draws in close on both sides, the third person sits behind it facing us
  const activeGlobalLineIdx = minimalUi ? globalLineIdx : Math.max(0, voice.lines.indexOf(sceneLines[sceneLineIdx]));
  const activeBackdropScene = [...(backdrops ?? [])].reverse().find((b) => b.line <= activeGlobalLineIdx && !(b.at && b.line === activeGlobalLineIdx && sec < backdropCutSec(b, voice)))?.scene;
  const isInsertBackdrop = Boolean(activeBackdropScene?.insert);
  const backdropHasAltar = Boolean(
    activeBackdropScene &&
      (activeBackdropScene.set === "altar_room" ||
        activeBackdropScene.set === "rustic_altar" ||
        activeBackdropScene.set === "ancient_altar" ||
        activeBackdropScene.set === "funeral_tent" ||
        activeBackdropScene.props?.includes("altar")),
  );
  const rawSetPieceNow: SetPieceKind | undefined = (lineBeat as any)?.setPiece ?? activeAct?.setPiece;
  // Never draw a second foreground SetPiece altar on top of an altar_room/altar backdrop (fixes altar double-draw & flicker!)
  /** null = outdoors with nothing to sit on: the others stand. */
  const placeSeat = seatOf(activeBackdropScene?.set);
  const crowdSeat = placeSeat === "squat" ? null : placeSeat;
  /** Outdoors people sit on a bench or squat, never on the bare ground; round a tray on its mat or a spirit board they stay on the mat/ground. */
  const castSeat = minimalUi && rawSetPieceNow !== "meal_floor" && rawSetPieceNow !== "tea_floor" && !lineBeat?.board ? placeSeat : undefined;
  const setPieceNow: SetPieceKind | undefined = rawSetPieceNow === "altar" && backdropHasAltar ? undefined : rawSetPieceNow;
  const gathered = setPieceNow && setPieceNow !== "altar";
  const setCenter = (leftX + rightX) / 2;
  if (gathered) {
    leftX = setCenter - 215;
    rightX = setCenter + 215;
  }
  const thirdX = gathered
    ? setCenter + 20
    : activeSetting === "custom_scene"
      ? hasFourthChar
        ? 915
        : 865
      : hasFourthChar
        ? 920
        : 905;
  const thirdY = gathered ? FLOOR_Y - 70 : FLOOR_Y;
  const thirdLabel =
    activeAct?.charThird ||
    (isInspectionMoment
      ? "Đoàn Kiểm Tra"
      : activeSetting === "sidewalk_tea"
        ? "Khách Mua Hàng"
        : activeSetting === "street_vendor"
          ? "Khách Đợi Mua"
          : "Người Qua Đường");
  const thirdHat: StickHat =
    activeAct?.thirdHat ?? (isInspectionMoment ? "official" : activeSetting === "street_vendor" ? "cap" : "none");
  // Extras hold still except on cue; NEVER walk/travel in place without translation!
  const rawThirdPose = lineBeat?.third?.pose;
  const thirdPose: StickPose = (minimalUi && (rawThirdPose === "walk" || rawThirdPose === "run") ? "stand" : rawThirdPose) ?? (minimalUi ? "stand" : isInspectionMoment
    ? "point"
    : activeAction === "relax_celebrate"
      ? "wave"
      : isCheckingPhoneSentence && subBeat % 2 === 0
        ? "check_phone"
        : "stand");
  const thirdMood: StickMood = lineBeat?.third?.mood ?? (isInspectionMoment ? "serious" : isConflictLine ? "shock" : "happy");
  const thirdProp: StickProp = minimalUi
    ? (lineBeat?.third?.prop ?? "none")
    : activeAct?.thirdProp && activeAct.thirdProp !== "checklist"
      ? activeAct.thirdProp
      : isInspectionMoment
        ? "notebook"
        : activeSetting === "street_vendor"
          ? "money"
          : "none";

  const fourthX =
    activeSetting === "custom_scene"
      ? 415
      : activeSetting === "sidewalk_tea"
        ? 495
        : 420;
  const fourthY = activeSetting === "street_vendor" || activeSetting === "sidewalk_tea" ? FLOOR_Y - 12 : FLOOR_Y;
  const fourthLabel = activeSetting === "street_vendor" || activeSetting === "sidewalk_tea" ? "Bác Xe Ôm" : "Khách Quen";

  const barPct = Math.max(10, Math.min(100, activeAct?.progressValue ?? 75)) * Math.min(1, sceneLocalP * 1.4);

  // Keep poses calm and steady across the sentence so held props never jump mid-sentence
  const dynamicLeftPose: StickPose = leftPose;
  const dynamicRightPose: StickPose = rightPose;

  // Per-sentence conversational step-in / step-toward-board choreography
  const leftStepOffset =
    isLockedPhysicalScene || isDeskSetting
      ? 0
      : teoTurn
        ? dynamicLeftPose === "point" || dynamicLeftPose === "crouch_inspect"
          ? 28
          : isConflictLine
            ? -16
            : 16
        : -8;
  const rightStepOffset =
    isLockedPhysicalScene || isDeskSetting
      ? 0
      : !teoTurn
        ? dynamicRightPose === "point" || dynamicRightPose === "crouch_inspect"
          ? -28
          : isConflictLine
            ? 16
            : -16
        : 8;

  const stepBlend = Math.min(1, sentenceLocalFrame / 14);
  // Per-line acting (lineBeats): walk from the previous line's spot to this line's spot, tremble on cue.
  // story mode walks slowly (~1.2 s per change of spot); other styles keep the brisk 0.6 s
  const walkFrames = minimalUi ? 60 : 18; // story mode: ~2 s per change of spot
  const beatBlend = Math.min(1, sentenceLocalFrame / walkFrames);
  const beatEase = beatBlend * beatBlend * (3 - 2 * beatBlend);
  // Story mode: positions are LOCKED. Per-line "move" made people slide out and back again (pointless pacing);
  // walking is switched off entirely (see finalLeftPose / finalRightPose below).
  const leftDxPrev = minimalUi ? 0 : beatDx(prevLineBeat?.left, false);
  const leftDxNow = minimalUi ? 0 : beatDx(lineBeat?.left, false);
  const rightDxPrev = minimalUi ? 0 : beatDx(prevLineBeat?.right, true);
  const rightDxNow = minimalUi ? 0 : beatDx(lineBeat?.right, true);
  const leftDepthPrev = minimalUi ? 0 : beatDepth(prevLineBeat?.left);
  const leftDepthNow = minimalUi ? 0 : beatDepth(lineBeat?.left);
  const rightDepthPrev = minimalUi ? 0 : beatDepth(prevLineBeat?.right);
  const rightDepthNow = minimalUi ? 0 : beatDepth(lineBeat?.right);
  const leftWalking = (Math.abs(leftDxNow - leftDxPrev) > 10 || leftDepthNow !== leftDepthPrev) && beatBlend < 1;
  const rightWalking = (Math.abs(rightDxNow - rightDxPrev) > 10 || rightDepthNow !== rightDepthPrev) && beatBlend < 1;
  // a slow shiver (≈ 4 Hz, small), never a 20 Hz jitter that reads as a glitch
  const shiver = (ph: number) => Math.sin(f * 0.85 + ph) * 1.6 + Math.sin(f * 1.6 + ph * 2) * 0.6;
  // story mode: fear is acted with pose + face, never with a shaking body
  const leftShake = lineBeat?.left?.shake && !minimalUi ? shiver(0) : 0;
  const rightShake = lineBeat?.right?.shake && !minimalUi ? shiver(1.3) : 0;
  // no idle drift: a standing character (and the chair it sits on) stays exactly where it is
  const idleL = 0;
  const idleR = 0;
  const leftDepth = minimalUi ? leftDepthPrev + (leftDepthNow - leftDepthPrev) * beatEase : 0;
  const rightDepth = minimalUi ? rightDepthPrev + (rightDepthNow - rightDepthPrev) * beatEase : 0;
  const leftBeatX = leftDxPrev + (leftDxNow - leftDxPrev) * beatEase + leftShake + idleL;
  const rightBeatX = rightDxPrev + (rightDxNow - rightDxPrev) * beatEase + rightShake + idleR;
  // previous line's pose, for the pose cross-fade
  const arrived = (walked: boolean) => walked === false && sentenceLocalFrame >= walkFrames && sentenceLocalFrame < walkFrames + 14;
  const leftMoved = Math.abs(leftDxNow - leftDxPrev) > 10;
  const rightMoved = Math.abs(rightDxNow - rightDxPrev) > 10;
  // pose cross-fade (14 frames) at the start of a line, or right after a walk ends ("walk" → new pose)
  const poseBlend = leftMoved || rightMoved
    ? Math.min(1, Math.max(0, (sentenceLocalFrame - walkFrames) / 14))
    : Math.min(1, sentenceLocalFrame / 14);
  const prevLeftPose: StickPose | undefined = leftMoved && arrived(leftWalking)
    ? "walk"
    : (minimalUi && (prevLineBeat?.left?.pose === "walk" || prevLineBeat?.left?.pose === "run") ? "stand" : prevLineBeat?.left?.pose) ?? (minimalUi ? "stand" : undefined);
  const prevRightPose: StickPose | undefined = rightMoved && arrived(rightWalking)
    ? "walk"
    : (minimalUi && (prevLineBeat?.right?.pose === "walk" || prevLineBeat?.right?.pose === "run") ? "stand" : prevLineBeat?.right?.pose) ?? (minimalUi ? "stand" : undefined);
  const hasBeats = minimalUi && Boolean(activeAct?.lineBeats?.length);
  const portraitGain = minimalUi ? 1.8 : 1;
  // Incense & sacred worship check: ONLY hold burning incense when bowing/kneeling at an altar, graveyard/grave, shrine, funeral, or spirit/ghost.
  // Bowing/kneeling/greeting living parents or living people uses EMPTY clasped hands (chỉ bái tay không, KHÔNG cầm nhang) AND faces the living person!
  const SACRED_BOW_SETS = new Set([
    "altar_room",
    "rustic_altar",
    "ancient_altar",
    "graveyard",
    "shrine",
    "funeral_tent",
    "khmer_pagoda",
    "swamp_shrine",
  ]);
  const SACRED_BOW_TEXT_RE =
    /(bàn thờ|bát hương|bát nhang|thắp hương|thắp nhang|cắm nhang|bó nhang|cây nhang|nén nhang|nén hương|khấn|cúng|nghĩa địa|nghĩa trang|bia mộ|ngôi mộ|phần mộ|nấm mộ|mồ mả|miếu|đình|chùa|đền|am thờ|vong linh|hồn ma|oan hồn|linh hồn|người khuất|tổ tiên|đám tang|quan tài|nhà mồ|lập đàn|cầu siêu)/i;
  const LIVING_BOW_TEXT_RE =
    /(chào (ông|bà|bố|mẹ|cha|chú|bác|cô|thầy|cụ)|khoanh tay chào|lạy (cha|mẹ|bố|má|tía|ông chủ|bà chủ|ông bà chủ|ngài|thầy|cậu|mợ|bác|chú|anh|chị)|quỳ gối van xin|quỳ xuống van xin|quỳ lạy (cha|mẹ|bố|ông|bà)|van xin|van nài|xin tha|tạ lỗi|cầu xin ông|cầu xin bà|bái sư)/i;
  const curSpokenText = String(currentSpokenLine?.text ?? "");
  const isExplicitLivingBow =
    LIVING_BOW_TEXT_RE.test(curSpokenText) &&
    !/(nhang|hương|bàn thờ|nghĩa địa|nghĩa trang|bia mộ|ngôi mộ|nấm mộ|vong|hồn ma|cúng|khấn)/i.test(curSpokenText);
  const stageHasGhostOrDeceased = Boolean(
    (!lineBeat?.left?.hidden &&
      (isGhostName(lineBeat?.left?.name ?? finalCharLeft) ||
        lineBeat?.left?.pose === "hanging" ||
        lineBeat?.left?.pose === "lie_ground" ||
        lineBeat?.left?.pose === "dead_bed")) ||
      (!lineBeat?.right?.hidden &&
        (isGhostName(lineBeat?.right?.name ?? finalCharRight) ||
          lineBeat?.right?.pose === "hanging" ||
          lineBeat?.right?.pose === "lie_ground" ||
          lineBeat?.right?.pose === "dead_bed")) ||
      (!lineBeat?.third?.hidden &&
        (isGhostName(lineBeat?.third?.name ?? activeAct?.charThird) ||
          lineBeat?.third?.pose === "hanging" ||
          lineBeat?.third?.pose === "lie_ground" ||
          lineBeat?.third?.pose === "dead_bed")) ||
      (!lineBeat?.fourth?.hidden &&
        (isGhostName(lineBeat?.fourth?.name ?? activeAct?.charFourth) ||
          lineBeat?.fourth?.pose === "hanging" ||
          lineBeat?.fourth?.pose === "lie_ground" ||
          lineBeat?.fourth?.pose === "dead_bed")) ||
      (!lineBeat?.fifth?.hidden &&
        (isGhostName(lineBeat?.fifth?.name ?? activeAct?.charFifth) ||
          lineBeat?.fifth?.pose === "hanging" ||
          lineBeat?.fifth?.pose === "lie_ground" ||
          lineBeat?.fifth?.pose === "dead_bed")) ||
      (!lineBeat?.sixth?.hidden &&
        (isGhostName(lineBeat?.sixth?.name ?? activeAct?.charSixth) ||
          lineBeat?.sixth?.pose === "hanging" ||
          lineBeat?.sixth?.pose === "lie_ground" ||
          lineBeat?.sixth?.pose === "dead_bed")) ||
      (!lineBeat?.seventh?.hidden &&
        (isGhostName(lineBeat?.seventh?.name ?? activeAct?.charSeventh) ||
          lineBeat?.seventh?.pose === "hanging" ||
          lineBeat?.seventh?.pose === "lie_ground" ||
          lineBeat?.seventh?.pose === "dead_bed")),
  );
  const isSacredBowContext =
    !isExplicitLivingBow &&
    Boolean(
      backdropHasAltar ||
        (activeBackdropScene && SACRED_BOW_SETS.has(activeBackdropScene.set)) ||
        activeBackdropScene?.props?.some((p) => p === "altar" || p === "grave" || p === "coffin") ||
        SACRED_BOW_TEXT_RE.test(curSpokenText) ||
        stageHasGhostOrDeceased ||
        lineBeat?.left?.prop === "incense" ||
        lineBeat?.right?.prop === "incense" ||
        lineBeat?.third?.prop === "incense" ||
        lineBeat?.fourth?.prop === "incense" ||
        lineBeat?.fifth?.prop === "incense" ||
        lineBeat?.sixth?.prop === "incense" ||
        lineBeat?.seventh?.prop === "incense",
    );

  // Facing: two people look at each other only WHILE they are talking (a quoted line, or the narrator saying one
  // asks / tells / answers the other); otherwise, on the road or praying to an altar/grave, everyone faces the same way.
  const shot = (() => {
    if (!minimalUi) return {talks: true, travels: false, prays: false};
    const beatOf = (i: number) => {
      const line = voice.lines[i];
      if (!line) return undefined;
      const act = acts.find((a) => a.id === line.scene);
      const at = voice.lines.slice(0, i).filter((l) => l.scene === line.scene).length;
      return (act?.id === activeAct?.id ? effectiveActBeats : act?.lineBeats)?.[at] as any;
    };
    const srcOf = (i: number) => [...(backdrops ?? [])].reverse().find((b) => b.line <= i)?.src ?? null;
    const now = Math.max(0, voice.lines.indexOf(sceneLines[sceneLineIdx]));
    const here = srcOf(now);
    let a = now;
    let b = now;
    while (a > 0 && srcOf(a - 1) === here) a--;
    while (b < voice.lines.length - 1 && srcOf(b + 1) === here) b++;
    const posesAt = (i: number) => [beatOf(i)?.left?.pose, beatOf(i)?.right?.pose];
    const range = Array.from({length: b - a + 1}, (_, k) => a + k);
    return {
      talks: (() => {
        const SAYS = /(?<![\p{L}])(hỏi|đáp|trả lời|bảo|dặn|thì thầm|nói với|kể với|quát|mắng|rủ)(?![\p{L}])|[“"]/iu;
        const talking = (i: number) => {
          const bt = beatOf(i);
          if (!bt?.left || !bt?.right || bt.left.hidden || bt.right.hidden) return false; // needs both on stage
          return Boolean(bt.left.speak || bt.right.speak) || SAYS.test(voice.lines[i]?.text ?? "");
        };
        // a one-line gap inside an exchange keeps them facing (no turning away and back)
        return talking(now) || (talking(now - 1) && talking(now + 1));
      })(),
      travels: posesAt(now).includes("travel"),
      // Only treat the CURRENT line as altar/shrine praying when it's a sacred worship context (bowing to living parents faces the parent instead!)
      prays: isSacredBowContext && posesAt(now).some((p) => p === "bow_respect" || p === "bow_back" || p === "kneel_pray"),
    };
  })();
  // ── Facing ───────────────────────────────────────────────────────────────────────────────────────────────
  // walkers face where they go and KEEP that way after arriving (no snap back); `face` on a beat turns the
  // character left / right / to the viewer / away. Every change is played as a ~8-frame turn.
  type FaceState = {flip: boolean; view: "side" | "front" | "back"};
  const isLoco = (p?: StickPose) => p === "walk" || p === "run";
  // classic style: two people walking together go the same way (no one walking backwards)
  const bothWalk = isLoco(dynamicLeftPose) && isLoco(dynamicRightPose);
  const beatAtK = (k: number): StickmanLineBeat | undefined =>
    asClip(k >= 0 ? effectiveActBeats?.[k] : k === -1 ? prevActBeats?.[prevActBeats.length - 1] : undefined);
  const faceState = (side: "left" | "right", k: number, lf: number): FaceState => {
    const isR = side === "right";
    const bt = beatAtK(k);
    const lVisible = !bt?.left?.hidden;
    const rVisible = (!isSolo || Boolean(bt?.right && !bt.right.hidden && bt.right.name)) && !bt?.right?.hidden;
    const tVisible = Boolean((activeAct?.charThird || bt?.third?.name) && !bt?.third?.hidden);
    const thirdSpeaking = tVisible && Boolean(bt?.third?.speak);
    // Story mode natural speaker/listener facing:
    // - On travel/praying, everyone faces right together.
    // - If third (standing on the far left) is speaking, left & right turn LEFT toward third.
    // - If left & right are both present, left faces RIGHT toward right and right faces LEFT toward left!
    // - If only left & third are present, left turns LEFT to face third.
    // Only apply altar-facing right-shift when praying toward an altar (NOT when right is praying over a body lying on the left!)
    const prayingOverLeftBody =
      minimalUi &&
      lineBeat?.left?.pose === "lie_ground" &&
      !lineBeat?.left?.hidden &&
      (lineBeat?.right?.pose === "bow_respect" || lineBeat?.right?.pose === "kneel_pray");
    const storyDefaultFlip =
      prayingOverLeftBody
        ? isR
        : shot.travels || shot.prays
          ? false
          : thirdSpeaking
            ? true
            : lVisible && rVisible
              ? isR
              : !isR && tVisible && !rVisible
                ? true
                : isR;
    const deflt = minimalUi ? storyDefaultFlip : isR && !bothWalk;
    if (!minimalUi) return {flip: deflt, view: "side"};
    const b = bt?.[side];
    const pb = beatAtK(k - 1)?.[side];
    const dN = minimalUi ? 0 : beatDx(b, isR);
    const dP = minimalUi ? 0 : beatDx(pb, isR);
    const moved = Math.abs(dN - dP) > 10;
    if (moved && (lf < walkFrames || !b?.face)) return {flip: dN < dP, view: "side"};
    // When both left & right are on stage conversing (not praying/travelling), ALWAYS face each other!
    if (lVisible && rVisible && !shot.travels && !shot.prays && (bt?.left?.speak || bt?.right?.speak || shot.talks)) {
      return {flip: isR, view: "side"};
    }
    if (b?.face === "left") return {flip: true, view: "side"};
    if (b?.face === "right") return {flip: false, view: "side"};
    if (b?.face === "front" || b?.face === "back") return {flip: deflt, view: b.face};
    return {flip: deflt, view: "side"};
  };
  const TURN_FRAMES = 8;
  const facing = (side: "left" | "right") => {
    const key = (st: FaceState) => `${st.flip}|${st.view}`;
    const at = (lf: number) => (lf >= 0 ? faceState(side, sceneLineIdx, lf) : faceState(side, sceneLineIdx - 1, 1e9));
    const cur = at(sentenceLocalFrame);
    for (let j = 1; j <= TURN_FRAMES; j++) {
      const before = at(sentenceLocalFrame - j);
      if (key(before) !== key(cur)) {
        const t = (j - 1) / TURN_FRAMES;
        // a profile figure simply turns (instant flip, like hand-drawn 2D); hold the old way for 2 frames so a
        // turn right at a line change doesn't flicker
        return {...(t < 0.25 ? before : cur), squash: 1};
      }
    }
    return {...cur, squash: 1};
  };
  const leftFace = facing("left");
  const rightFace = facing("right");
  const leftFaceFlip = leftFace.flip;
  const rightFaceFlip = rightFace.flip;

  // ── Real-body motion clips (story mode) ─────────────────────────────────────────────────────────────────
  // Seamless clip-to-clip blending (e.g. knockback-fall -> get-up never pops through standKey!),
  // hold-final-pose on accidental consecutive repeats of one-shot floor clips, and zero phantom stand-up across cuts!
  const fpsV = FPS;
  const STAY_LOW_POSES = new Set<string>(["lie_ground", "lie_bed", "dead_bed", "sit_bed", "sit", "sit_eat", "sit_floor", "sit_floor_eat", "kneel_pray", "kneel_back", "despair", "hanging"]);
  const ONE_SHOT_HOLD_MOTIONS = new Set<string>(["collapse-faint", "knockback-fall", "fall", "startle-jump", "get-up"]);
  const motionRig = (side: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh", walking: boolean, view: string) => {
    if (!minimalUi || view !== "side") return undefined;
    // walking keeps the drawn walk cycle (reads better on a stickman than the captured one)
    if (walking) return undefined;
    const b = lineBeat?.[side];
    const pb = prevLineBeat?.[side];
    const sameContinuousScene =
      sceneLineIdx > 0 && !backdropLocationChanged && !(b?.name && pb?.name && b.name !== pb.name);
    const moved = side !== "left" && side !== "right" ? false : Math.abs(beatDx(b, side === "right") - beatDx(pb, side === "right")) > 10 || beatDepth(b) !== beatDepth(pb);
    const lf = Math.max(0, sentenceLocalFrame - (moved ? walkFrames : 0));
    const smooth = (k: number) => k * k * (3 - 2 * k);
    const clip = b?.motion ? MOTIONS[b.motion] : undefined;
    const prevClip = sameContinuousScene && pb?.motion ? MOTIONS[pb.motion] : undefined;
    if (clip) {
      // Accidental duplicate one-shot clip on consecutive lines in the same place:
      // hold the final pose smoothly (e.g. stay collapsed with eyes shut) instead of re-fainting from frame 0!
      if (sameContinuousScene && pb?.motion === b?.motion && b?.motion && ONE_SHOT_HOLD_MOTIONS.has(b.motion)) {
        return rigFromMotion(sampleMotion(clip, 1e6, false));
      }
      // fit the whole clip into the time the sentence lasts (a 9 s kneel-bow in a 5 s line was cut before the bow)
      const total = [...((clip as any).holds ?? []), ...((clip as any).moves ?? [])].reduce((s: number, x: number) => s + x, 0);
      const here = sceneLines[sceneLineIdx];
      const avail = Math.max(1, (sceneLines[sceneLineIdx + 1]?.start ?? (here?.end ?? 0) + 0.8) - (here?.start ?? 0));
      const speed = b?.motion === "talk" ? 1 : Math.min(2.2, Math.max(1, total / avail));
      const m = sampleMotion(clip, (lf / fpsV) * speed, b?.motion === "talk");
      if (prevClip && lf < 18) {
        // Direct clip-to-clip blend (e.g. knockback-fall -> get-up) — NEVER pops up through standKey()!
        return rigFromMotion(groundKey(blendKeys(sampleMotion(prevClip, 1e6), m, smooth(lf / 18))));
      }
      if (!sameContinuousScene || (b?.motion && LOW_START_MOTIONS.has(b.motion))) {
        // Brand-new scene/location or ground-start clip (get-up): start cleanly from key 0 without phantom standing!
        return rigFromMotion(m);
      }
      // ease in smoothly from the drawn standing pose over ~0.65s
      return rigFromMotion(lf < 20 ? groundKey(blendKeys(standKey(), m, smooth(lf / 20))) : m);
    }
    if (prevClip && lf < 24 && !b?.hidden && !STAY_LOW_POSES.has(b?.pose ?? "")) {
      // Same scene transitioning back to standing: rise smoothly from the clip's final pose
      return rigFromMotion(groundKey(blendKeys(sampleMotion(prevClip, 1e6), standKey(), smooth(Math.min(1, lf / 24)))));
    }
    if (prevClip && pb?.motion && LOW_END_MOTIONS.has(pb.motion) && !b?.hidden && b?.pose === "lie_ground") {
      // Transitioning from collapse-faint / knockback-fall into lie_ground: hold collapsed pose smoothly (no stand-up snap!)
      return undefined;
    }
    return undefined;
  };
  const leftRig = motionRig("left", leftWalking, leftFace.view);
  const rightRig = motionRig("right", rightWalking, rightFace.view);
  const thirdView = gathered ? "front" : lineBeat?.third?.face === "front" || lineBeat?.third?.face === "back" ? lineBeat.third.face : "side";
  const thirdRig = motionRig("third", false, thirdView);
  const fourthView = gathered ? "front" : lineBeat?.fourth?.face === "front" || lineBeat?.fourth?.face === "back" ? lineBeat.fourth.face : "side";
  const fourthRig = motionRig("fourth", false, fourthView);
  const fifthView = gathered ? "front" : lineBeat?.fifth?.face === "front" || lineBeat?.fifth?.face === "back" ? lineBeat.fifth.face : "side";
  const fifthRig = motionRig("fifth", false, fifthView);
  const sixthView = gathered ? "front" : lineBeat?.sixth?.face === "front" || lineBeat?.sixth?.face === "back" ? lineBeat.sixth.face : "side";
  const sixthRig = motionRig("sixth", false, sixthView);
  const seventhView = gathered ? "front" : lineBeat?.seventh?.face === "front" || lineBeat?.seventh?.face === "back" ? lineBeat.seventh.face : "side";
  const seventhRig = motionRig("seventh", false, seventhView);
  const applyMotionDx = (baseX: number, rig: {rootDx?: number} | undefined, flipDir: boolean, sc: number, minX: number, maxX: number) => {
    const dx = rig?.rootDx;
    if (!dx) return baseX;
    return Math.min(maxX, Math.max(minX, Math.round(baseX + (flipDir ? -1 : 1) * dx * sc)));
  };

  // ── Per-line cast overrides (story mode): lets any line show exact characters present on that beat ──
  const effLeftName = (minimalUi && lineBeat?.left?.name) || finalCharLeft;
  const effRightName = (minimalUi && lineBeat?.right?.name) || finalCharRight;
  const effThirdName = (minimalUi && lineBeat?.third?.name) || thirdLabel;
  const effFourthName = (minimalUi && lineBeat?.fourth?.name) || activeAct?.charFourth || fourthLabel;
  const effFifthName = (minimalUi && lineBeat?.fifth?.name) || activeAct?.charFifth || "";
  const effSixthName = (minimalUi && lineBeat?.sixth?.name) || activeAct?.charSixth || "";
  const effSeventhName = (minimalUi && lineBeat?.seventh?.name) || activeAct?.charSeventh || "";
  const effLeftAge = (minimalUi && lineBeat?.left?.age) || activeAct?.leftAge;
  const effRightAge = (minimalUi && lineBeat?.right?.age) || activeAct?.rightAge;
  const effThirdAge = (minimalUi && lineBeat?.third?.age) || activeAct?.thirdAge;
  const effFourthAge = (minimalUi && lineBeat?.fourth?.age) || activeAct?.fourthAge;
  const effFifthAge = (minimalUi && lineBeat?.fifth?.age) || activeAct?.fifthAge;
  const effSixthAge = (minimalUi && lineBeat?.sixth?.age) || activeAct?.sixthAge;
  const effSeventhAge = (minimalUi && lineBeat?.seventh?.age) || activeAct?.seventhAge;
  const effLeftGender = (minimalUi && lineBeat?.left?.gender) || activeAct?.leftGender;
  const effRightGender = (minimalUi && lineBeat?.right?.gender) || activeAct?.rightGender;
  const effThirdGender = (minimalUi && lineBeat?.third?.gender) || activeAct?.thirdGender;
  const effFourthGender = (minimalUi && lineBeat?.fourth?.gender) || activeAct?.fourthGender;
  const effFifthGender = (minimalUi && lineBeat?.fifth?.gender) || activeAct?.fifthGender;
  const effSixthGender = (minimalUi && lineBeat?.sixth?.gender) || activeAct?.sixthGender;
  const effSeventhGender = (minimalUi && lineBeat?.seventh?.gender) || activeAct?.seventhGender;
  const effLeftHair = (minimalUi && lineBeat?.left?.hair) || activeAct?.leftHair;
  const effRightHair = (minimalUi && lineBeat?.right?.hair) || activeAct?.rightHair;
  const effThirdHair = (minimalUi && lineBeat?.third?.hair) || activeAct?.thirdHair;
  const effFourthHair = (minimalUi && lineBeat?.fourth?.hair) || activeAct?.fourthHair;
  const effFifthHair = (minimalUi && lineBeat?.fifth?.hair) || activeAct?.fifthHair;
  const effSixthHair = (minimalUi && lineBeat?.sixth?.hair) || activeAct?.sixthHair;
  const effSeventhHair = (minimalUi && lineBeat?.seventh?.hair) || activeAct?.seventhHair;
  const autoHatForName = (nm: string): StickHat => {
    const low = nm.toLowerCase();
    if (/(công an|cảnh sát|điều tra viên|thiếu úy|trung úy|đại úy|thiếu tá|trung tá)/i.test(low)) return "mu_kepi";
    if (/(kiểm lâm|biên phòng|bộ đội|cán bộ xã|cán bộ huyện|dân quân)/i.test(low)) return "mu_coi";
    if (/(thầy mo|già làng)/i.test(low)) return "khan_piau";
    if (/(tìm trầm|thợ rừng|đi rừng)/i.test(low)) return "khan_ran_rung";
    return "none";
  };
  const effLeftOutfit: StickOutfit =
    (minimalUi && lineBeat?.left?.outfit) ||
    (minimalUi && lineBeat?.left?.name && lineBeat.left.name !== finalCharLeft
      ? resolveAutoOutfit(effLeftName.toLowerCase(), (lineBeat?.left?.hat ?? autoHatForName(effLeftName)) as StickHat, "none", false, false)
      : finalLeftOutfit);
  const effRightOutfit: StickOutfit =
    (minimalUi && lineBeat?.right?.outfit) ||
    (minimalUi && lineBeat?.right?.name && lineBeat.right.name !== finalCharRight
      ? resolveAutoOutfit(effRightName.toLowerCase(), (lineBeat?.right?.hat ?? autoHatForName(effRightName)) as StickHat, "none", false, true)
      : finalRightOutfit);
  const effThirdOutfit: StickOutfit =
    (minimalUi && lineBeat?.third?.outfit) ||
    (minimalUi && lineBeat?.third?.name && lineBeat.third.name !== thirdLabel
      ? resolveAutoOutfit(effThirdName.toLowerCase(), (lineBeat?.third?.hat ?? autoHatForName(effThirdName)) as StickHat, "none", false, false)
      : activeAct?.thirdOutfit || resolveAutoOutfit(effThirdName.toLowerCase(), thirdHat, "none", false, false));
  const effFourthOutfit: StickOutfit =
    (minimalUi && lineBeat?.fourth?.outfit) ||
    activeAct?.fourthOutfit ||
    resolveAutoOutfit(effFourthName.toLowerCase(), (lineBeat?.fourth?.hat ?? activeAct?.fourthHat ?? autoHatForName(effFourthName)) as StickHat, "none", false, false);
  const effFifthOutfit: StickOutfit =
    (minimalUi && lineBeat?.fifth?.outfit) ||
    activeAct?.fifthOutfit ||
    resolveAutoOutfit(effFifthName.toLowerCase(), (lineBeat?.fifth?.hat ?? activeAct?.fifthHat ?? autoHatForName(effFifthName)) as StickHat, "none", false, true);
  const effSixthOutfit: StickOutfit =
    (minimalUi && lineBeat?.sixth?.outfit) ||
    activeAct?.sixthOutfit ||
    resolveAutoOutfit(effSixthName.toLowerCase(), (lineBeat?.sixth?.hat ?? activeAct?.sixthHat ?? autoHatForName(effSixthName)) as StickHat, "none", false, false);
  const effSeventhOutfit: StickOutfit =
    (minimalUi && lineBeat?.seventh?.outfit) ||
    activeAct?.seventhOutfit ||
    resolveAutoOutfit(effSeventhName.toLowerCase(), (lineBeat?.seventh?.hat ?? activeAct?.seventhHat ?? autoHatForName(effSeventhName)) as StickHat, "none", false, true);
  const effLeftHat: StickHat =
    (minimalUi && lineBeat?.left?.hat) ||
    (minimalUi && lineBeat?.left?.name && lineBeat.left.name !== finalCharLeft ? autoHatForName(effLeftName) : finalLeftHat);
  const effRightHat: StickHat =
    (minimalUi && lineBeat?.right?.hat) ||
    (minimalUi && lineBeat?.right?.name && lineBeat.right.name !== finalCharRight ? autoHatForName(effRightName) : finalRightHat);
  const effThirdHat: StickHat =
    (minimalUi && lineBeat?.third?.hat) ||
    (minimalUi && lineBeat?.third?.name && lineBeat.third.name !== thirdLabel ? autoHatForName(effThirdName) : thirdHat !== "none" ? thirdHat : autoHatForName(effThirdName));
  const effFourthHat: StickHat =
    (minimalUi && lineBeat?.fourth?.hat) || activeAct?.fourthHat || autoHatForName(effFourthName);
  const effFifthHat: StickHat =
    (minimalUi && lineBeat?.fifth?.hat) || activeAct?.fifthHat || autoHatForName(effFifthName);
  const effSixthHat: StickHat =
    (minimalUi && lineBeat?.sixth?.hat) || activeAct?.sixthHat || autoHatForName(effSixthName);
  const effSeventhHat: StickHat =
    (minimalUi && lineBeat?.seventh?.hat) || activeAct?.seventhHat || autoHatForName(effSeventhName);
  const effLeftCustomOutfitColor = (minimalUi && lineBeat?.left?.customOutfitColor) || activeAct?.leftCustomOutfitColor;
  const effRightCustomOutfitColor = (minimalUi && lineBeat?.right?.customOutfitColor) || activeAct?.rightCustomOutfitColor;
  const effThirdCustomOutfitColor = (minimalUi && lineBeat?.third?.customOutfitColor) || activeAct?.thirdCustomOutfitColor;
  const effFourthCustomOutfitColor = (minimalUi && lineBeat?.fourth?.customOutfitColor) || activeAct?.fourthCustomOutfitColor;
  const effFifthCustomOutfitColor = (minimalUi && lineBeat?.fifth?.customOutfitColor) || activeAct?.fifthCustomOutfitColor;
  const effSixthCustomOutfitColor = (minimalUi && lineBeat?.sixth?.customOutfitColor) || activeAct?.sixthCustomOutfitColor;
  const effSeventhCustomOutfitColor = (minimalUi && lineBeat?.seventh?.customOutfitColor) || activeAct?.seventhCustomOutfitColor;
  const effLeftCustomOutfitSvg = (minimalUi && lineBeat?.left?.customOutfitSvg) || activeAct?.leftCustomOutfitSvg;
  const effRightCustomOutfitSvg = (minimalUi && lineBeat?.right?.customOutfitSvg) || activeAct?.rightCustomOutfitSvg;
  const effThirdCustomOutfitSvg = (minimalUi && lineBeat?.third?.customOutfitSvg) || activeAct?.thirdCustomOutfitSvg;
  const effFourthCustomOutfitSvg = (minimalUi && lineBeat?.fourth?.customOutfitSvg) || activeAct?.fourthCustomOutfitSvg;
  const effFifthCustomOutfitSvg = (minimalUi && lineBeat?.fifth?.customOutfitSvg) || activeAct?.fifthCustomOutfitSvg;
  const effSixthCustomOutfitSvg = (minimalUi && lineBeat?.sixth?.customOutfitSvg) || activeAct?.sixthCustomOutfitSvg;
  const effSeventhCustomOutfitSvg = (minimalUi && lineBeat?.seventh?.customOutfitSvg) || activeAct?.seventhCustomOutfitSvg;
  const effLeftCustomHatSvg = (minimalUi && lineBeat?.left?.customHatSvg) || activeAct?.leftCustomHatSvg;
  const effRightCustomHatSvg = (minimalUi && lineBeat?.right?.customHatSvg) || activeAct?.rightCustomHatSvg;
  const effThirdCustomHatSvg = (minimalUi && lineBeat?.third?.customHatSvg) || activeAct?.thirdCustomHatSvg;
  const effFourthCustomHatSvg = (minimalUi && lineBeat?.fourth?.customHatSvg) || activeAct?.fourthCustomHatSvg;
  const effFifthCustomHatSvg = (minimalUi && lineBeat?.fifth?.customHatSvg) || activeAct?.fifthCustomHatSvg;
  const effSixthCustomHatSvg = (minimalUi && lineBeat?.sixth?.customHatSvg) || activeAct?.sixthCustomHatSvg;
  const effSeventhCustomHatSvg = (minimalUi && lineBeat?.seventh?.customHatSvg) || activeAct?.seventhCustomHatSvg;
  const storyCustomProp = (svg?: string) => (minimalUi && isValidCustomPropSvg(svg) ? svg : undefined);
  const effLeftCustomPropSvg = storyCustomProp(lineBeat?.left?.customPropSvg) ?? effectiveLeftCustomPropSvg;
  const effRightCustomPropSvg = storyCustomProp(lineBeat?.right?.customPropSvg) ?? effectiveRightCustomPropSvg;
  const effThirdCustomPropSvg = storyCustomProp(lineBeat?.third?.customPropSvg);
  const effFourthCustomPropSvg = storyCustomProp(lineBeat?.fourth?.customPropSvg);
  const effFifthCustomPropSvg = storyCustomProp(lineBeat?.fifth?.customPropSvg);
  const effSixthCustomPropSvg = storyCustomProp(lineBeat?.sixth?.customPropSvg);
  const effSeventhCustomPropSvg = storyCustomProp(lineBeat?.seventh?.customPropSvg);
  const showRightInStory = !isSolo || Boolean(minimalUi && (rightVis > 0.01) && (lineBeat?.right?.name || prevLineBeat?.right?.name));
  const showThirdInStory = Boolean(minimalUi && (activeAct?.charThird || lineBeat?.third?.name) && thirdVis > 0.01);
  const showFourthInStory = Boolean(minimalUi && (activeAct?.charFourth || lineBeat?.fourth?.name) && fourthVis > 0.01);
  const showFifthInStory = Boolean(minimalUi && (activeAct?.charFifth || lineBeat?.fifth?.name) && fifthVis > 0.01);
  const showSixthInStory = Boolean(minimalUi && (activeAct?.charSixth || lineBeat?.sixth?.name) && sixthVis > 0.01);
  const showSeventhInStory = Boolean(minimalUi && (activeAct?.charSeventh || lineBeat?.seventh?.name) && seventhVis > 0.01);
  const thirdSpeak = Boolean(lineBeat?.third?.speak);
  const fourthSpeak = Boolean(lineBeat?.fourth?.speak);
  const fifthSpeak = Boolean(lineBeat?.fifth?.speak);
  const sixthSpeak = Boolean(lineBeat?.sixth?.speak);
  const seventhSpeak = Boolean(lineBeat?.seventh?.speak);
  const fourthMood: StickMood = lineBeat?.fourth?.mood ?? "serious";
  const fifthMood: StickMood = lineBeat?.fifth?.mood ?? "serious";
  const sixthMood: StickMood = lineBeat?.sixth?.mood ?? "serious";
  const seventhMood: StickMood = lineBeat?.seventh?.mood ?? "serious";
  const fourthProp: StickProp = lineBeat?.fourth?.prop ?? "none";
  const fifthProp: StickProp = lineBeat?.fifth?.prop ?? "none";
  const sixthProp: StickProp = lineBeat?.sixth?.prop ?? "none";
  const seventhProp: StickProp = lineBeat?.seventh?.prop ?? "none";

  // ── Colours: each person in the video gets a different shirt / trouser colour (cast order) ──────────────
  const castOrder = Array.from(
    new Set([
      ...acts.flatMap((a: any) => [a.charLeft, a.charRight, a.charThird, a.charFourth, a.charFifth, a.charSixth, a.charSeventh]),
      ...acts.flatMap((a: any) => (a.lineBeats || []).flatMap((b: any) => [b?.left?.name, b?.right?.name, b?.third?.name, b?.fourth?.name, b?.fifth?.name, b?.sixth?.name, b?.seventh?.name])),
    ].filter(Boolean)),
  ) as string[];
  const sceneCast = [effLeftName, effRightName, effThirdName, effFourthName, effFifthName, effSixthName, effSeventhName];
  const slotOf = (n?: string) => {
    if (!n) return undefined;
    const i = castOrder.indexOf(n);
    return i >= 0 ? i : castOrder.length + sceneCast.indexOf(n);
  };
  const choreographedLeftX = Math.min(W - 90, Math.max(90, leftX + (hasBeats ? 0 : leftStepOffset * stepBlend) + leftBeatX * portraitGain));
  const choreographedRightX = Math.min(W - 90, Math.max(90, rightX + (hasBeats ? 0 : rightStepOffset * stepBlend) + rightBeatX * portraitGain));
  if (lineBeat?.left?.mood) leftMood = lineBeat.left.mood;
  if (lineBeat?.right?.mood) rightMood = lineBeat.right.mood;

  // Story mode: keep seated characters SEATED while speaking/listening unless the narration explicitly says they stand up!
  // Walk back within the current act & same backdrop location so even already-generated scripts never stand up mid-conversation.
  const STAND_UP_LINE_RE = /(đứng dậy|đứng lên|đứng phắt|bật dậy|vùng dậy|nhổm dậy|bước tới|bước ra|bước đi|bước vào|bước xuống|đi ra|đi vào|chạy|lao tới|lao ra|rời khỏi|ra khỏi|nhảy xuống|vội chạy|xông tới)/i;
  const keepSeatedPoseIfContinuous = (
    side: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh",
    rawPose: StickPose | undefined,
    isSpeaking: boolean,
  ): StickPose | undefined => {
    if (!minimalUi || lineBeat?.[side]?.busy) return rawPose;
    if (rawPose && rawPose !== "stand" && rawPose !== "explain") return rawPose;
    const beats = effectiveActBeats;
    if (!Array.isArray(beats) || sceneLineIdx <= 0) return rawPose;
    if (STAND_UP_LINE_RE.test(currentSpokenLine?.text ?? "")) return rawPose;
    const curBg = curBackdropEntry?.scene;
    const curName = lineBeat?.[side]?.name;
    for (let li = sceneLineIdx - 1; li >= 0; li--) {
      const gIdx = voice.lines.indexOf(sceneLines[li]);
      const bg = gIdx >= 0 ? [...(backdrops ?? [])].reverse().find((b) => b.line <= gIdx)?.scene : undefined;
      if (curBg && bg && (bg.set !== curBg.set || bg.seed !== curBg.seed || Boolean(bg.insert) !== Boolean(curBg.insert))) break;
      const bSide = beats[li]?.[side];
      if (!bSide || bSide.hidden || bSide.busy) break;
      if (curName && bSide.name && bSide.name !== curName) break;
      const p = bSide.pose as StickPose | undefined;
      if (p === "sit_floor" || p === "sit_floor_eat") return isSpeaking ? "sit_floor" : p;
      if (p === "sit" || p === "sit_eat") return isSpeaking ? "sit" : p;
      if (p === "sit_bed") return "sit_bed";
      if (p === "dead_bed") return "dead_bed";
      if (p === "lie_ground") return "lie_ground";
      if (p && p !== "stand" && p !== "explain") break;
      if (STAND_UP_LINE_RE.test(sceneLines[li]?.text ?? "")) break;
    }
    return rawPose;
  };
  const stripStaticWalk = (p?: StickPose) => (minimalUi && (p === "walk" || p === "run") ? "stand" : p);
  // nobody talks lying down with their eyes shut: whoever speaks from the bed sits up in it
  const upToTalk = (p: StickPose | undefined, speaks: boolean, awake?: boolean | string) => (minimalUi && speaks && p === "lie_bed" && !awake ? "sit_bed" : p);
  const rawLeftBeatPose = keepSeatedPoseIfContinuous("left", upToTalk(stripStaticWalk(lineBeat?.left?.pose), leftSpeak, lineBeat?.left?.awake), leftSpeak);
  const rawRightBeatPose = keepSeatedPoseIfContinuous("right", upToTalk(stripStaticWalk(lineBeat?.right?.pose), rightSpeak, lineBeat?.right?.awake), rightSpeak);
  const finalLeftPose: StickPose = leftWalking
    ? "walk"
    : (minimalUi && leftSpeak && (!rawLeftBeatPose || rawLeftBeatPose === "stand") ? "explain" : rawLeftBeatPose) ?? (minimalUi ? "stand" : isAfterAllSpeech && dynamicLeftPose === "explain" ? "wave" : dynamicLeftPose);
  const finalRightPose: StickPose = rightWalking
    ? "walk"
    : (minimalUi && rightSpeak && (!rawRightBeatPose || rawRightBeatPose === "stand") ? "explain" : rawRightBeatPose) ?? (minimalUi ? "stand" : isAfterAllSpeech && dynamicRightPose === "explain" ? "stand" : dynamicRightPose);
  const finalThirdPose: StickPose = keepSeatedPoseIfContinuous("third", thirdPose, thirdSpeak) ?? thirdPose;
  const rawFourthPose = lineBeat?.fourth?.pose;
  const cleanFourthPose: StickPose = (minimalUi && (rawFourthPose === "walk" || rawFourthPose === "run") ? "stand" : rawFourthPose) ?? "stand";
  const finalFourthPose: StickPose = keepSeatedPoseIfContinuous("fourth", cleanFourthPose, fourthSpeak) ?? cleanFourthPose;
  const rawFifthPose = lineBeat?.fifth?.pose;
  const cleanFifthPose: StickPose = (minimalUi && (rawFifthPose === "walk" || rawFifthPose === "run") ? "stand" : rawFifthPose) ?? "stand";
  const finalFifthPose: StickPose = keepSeatedPoseIfContinuous("fifth", cleanFifthPose, fifthSpeak) ?? cleanFifthPose;
  const rawSixthPose = lineBeat?.sixth?.pose;
  const cleanSixthPose: StickPose = (minimalUi && (rawSixthPose === "walk" || rawSixthPose === "run") ? "stand" : rawSixthPose) ?? "stand";
  const finalSixthPose: StickPose = keepSeatedPoseIfContinuous("sixth", cleanSixthPose, sixthSpeak) ?? cleanSixthPose;
  const rawSeventhPose = lineBeat?.seventh?.pose;
  const cleanSeventhPose: StickPose = (minimalUi && (rawSeventhPose === "walk" || rawSeventhPose === "run") ? "stand" : rawSeventhPose) ?? "stand";
  const finalSeventhPose: StickPose = keepSeatedPoseIfContinuous("seventh", cleanSeventhPose, seventhSpeak) ?? cleanSeventhPose;

  const {width: stageW, height: stageH} = useVideoConfig();
  const isLandscapeStage = stageW > stageH;

  if (isLandscapeStage) {
    const lw = stageW; // 1920
    const lh = stageH; // 1080
    const floorY = 935;
    const theme = (activeAct as any)?.bgTheme || "indoor_modern";
    const themeMap: Record<string, {top: string; mid: string; floor: string; line: string; glow: string}> = {
      city_day: {top: "#0C4A6E", mid: "#075985", floor: "#0F172A", line: "#38BDF8", glow: "rgba(56,189,248,0.16)"},
      city_night: {top: "#090D16", mid: "#1E1B4B", floor: "#090D16", line: "#818CF8", glow: "rgba(129,140,248,0.18)"},
      warm_sunset: {top: "#431407", mid: "#7C2D12", floor: "#1C1917", line: "#FB923C", glow: "rgba(251,146,60,0.18)"},
      dramatic_dark: {top: "#18091C", mid: "#2E1035", floor: "#0B0F19", line: "#F43F5E", glow: "rgba(244,63,94,0.16)"},
      hospital_clean: {top: "#0F2942", mid: "#164E63", floor: "#0F172A", line: "#22D3EE", glow: "rgba(34,211,238,0.16)"},
      nature_outdoor: {top: "#064E3B", mid: "#115E59", floor: "#0F172A", line: "#34D399", glow: "rgba(52,211,153,0.16)"},
      luxury_gold: {top: "#1C1917", mid: "#422006", floor: "#0C0A09", line: "#FACC15", glow: "rgba(250,204,21,0.18)"},
      indoor_modern: {top: "#0B132B", mid: "#1E293B", floor: "#090F1D", line: "#38BDF8", glow: "rgba(56,189,248,0.15)"},
    };
    const pal = themeMap[theme] || themeMap.indoor_modern;
    // Keep Center 2D Stage & Characters anchored on exact integer pixels so text NEVER shimmers or sub-pixel crawls!
    const sentencesPerBeat = 2;
    const visualBeatIdx = Math.floor(sceneLineIdx / sentencesPerBeat);
    const isBeatStartSentence = sceneLineIdx % sentencesPerBeat === 0;

    const beatFadeOpacity =
      isBeatStartSentence && sentenceLocalFrame < 10
        ? 0.84 + (sentenceLocalFrame / 10) * 0.16
        : 1;

    // story mode: cast closer to the centre and kept inside 10–90 % of the width, whatever the moves add up to
    const clampX = (x: number) => (minimalUi ? Math.min(lw * 0.9, Math.max(lw * 0.1, x)) : x);
    const moveGain = minimalUi ? 3.2 : 1.4; // story mode: steps you can actually see across a 1920 px stage
    // Constant-speed travel translation (NO acceleration spikes!):
    // a normal walk; a long walk goes through several scenes instead of slowing down (check-staging: SLOWWALK)
    const isWard = activeBackdropScene?.set === "hospital";
    const rideOf = (s: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh"): Ride | undefined => {
      const c = lineBeat?.[s];
      return minimalUi && c && !c.hidden && activeBackdropScene?.set !== "vehicle_cab" ? c.ride : undefined;
    };
    const bikeSlotOf = (s: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh"): number | undefined => {
      const owner = lineBeat?.[s]?.bikeOf;
      return owner ? slotOf(sceneCast[["left", "right", "third", "fourth", "fifth", "sixth", "seventh"].indexOf(owner)]) : undefined;
    };
    /** somebody is riding a bike on this line (moving or stopped) */
    const isBikeRideLine = (["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const).some((s) => rideOf(s) === "bike" || rideOf(s) === "ebike");
    const WALK_PX_PER_SEC = STROLL;
    const BIKE_PX_PER_SEC = BIKE_LEAVE;
    const travelDxFor = (side: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh"): number | null => {
      if (!minimalUi) return null;
      const beats = effectiveActBeats ?? [];
      const runAt = (i: number) => stabilizedStory?.runMeta[i]?.run ?? -1;
      const here = runAt(sceneLineIdx);
      const on = (i: number) => {
        const s = (beats[i] as any)?.[side];
        // a chase line moves people by itself; counting it for some and not for others made two bikes drift into each other
        const chase = Object.values(beats[i] ?? {}).some((c: any) => c && typeof c === "object" && c.lead && !c.hidden);
        return runAt(i) === here && !chase && Boolean(s && !s.hidden && (s.pose === "travel" || s.pose === "ride_bike"));
      };
      const standsAt = (i: number) => {
        const s = (beats[i] as any)?.[side];
        return i >= 0 && i < beats.length && runAt(i) === here && Boolean(s && !s.hidden);
      };
      if (!on(sceneLineIdx)) return null;
      let a = sceneLineIdx;
      let b = sceneLineIdx;
      while (a > 0 && on(a - 1)) a--;
      while (b < sceneLines.length - 1 && on(b + 1)) b++;
      let t0 = sceneLines[a]?.start ?? 0;
      let t1 = sceneLines[b + 1]?.start ?? (sceneLines[b]?.end ?? t0 + 1) + 1.2;
      const ordered = [...(backdrops ?? [])].sort((p, q) => p.line - q.line || (p.at ?? 0) - (q.at ?? 0));
      ordered.forEach((it, i) => {
        const before = ordered[i - 1];
        if (!before || !it.scene || (before.scene?.set === it.scene.set && before.scene?.seed === it.scene.seed)) return;
        const cut = backdropCutSec(it, voice);
        if (cut <= sec && cut > t0) t0 = cut;
        else if (cut > sec && cut < t1) t1 = cut;
      });
      const dur = Math.max(0.5, t1 - t0);
      const elapsed = Math.max(0, Math.min(dur, sec - t0));
      const speed = isBikeRideLine ? BIKE_PX_PER_SEC : WALK_PX_PER_SEC;
      // room left for the whole group between the frame edges, so nobody walks on the spot against the edge
      const m = activeRunMeta;
      const n = m ? [m.hasLeft, m.hasRight, m.hasThird, m.hasFourth, m.hasFifth, m.hasSixth, m.hasSeventh].filter(Boolean).length : 1;
      const half = 790 - [0, 0, 190, 320, 530, 650, 730, 765][Math.min(7, n)];
      // walk IN to one's place when standing there next, AWAY from it when standing there before: no jump at a line change
      const stoodBefore = standsAt(a - 1);
      const standsAfter = standsAt(b + 1);
      // they may walk in from outside the frame and out of it again
      const maxSpan = Math.min(stoodBefore !== standsAfter ? half + 450 : stoodBefore ? half * 2 : half * 2 + (isBikeRideLine ? 900 : 500), dur * speed);
      const from = stoodBefore && !standsAfter ? 0 : standsAfter && !stoodBefore ? -maxSpan : -maxSpan * 0.5;
      return from + (maxSpan / dur) * elapsed;
    };
    // everybody on the move goes the SAME way, and looks that way
    const travelFlip =
      (["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const)
        .map((s) => lineBeat?.[s])
        .find((c) => c && !c.hidden && c.pose === "travel")?.face === "left";
    const leftTravelDx = !leftRig ? travelDxFor("left") : null;
    const rightTravelDx = !rightRig ? travelDxFor("right") : null;
    const thirdTravelDx = !thirdRig ? travelDxFor("third") : null;
    const fourthTravelDx = !fourthRig ? travelDxFor("fourth") : null;
    const fifthTravelDx = !fifthRig ? travelDxFor("fifth") : null;
    const sixthTravelDx = !sixthRig ? travelDxFor("sixth") : null;
    const seventhTravelDx = !seventhRig ? travelDxFor("seventh") : null;
    // at a shrine / altar on the right, shift cast slightly left unless praying over a left body or explicitly facing left toward a left grave/shrine
    const prayingOverBody =
      minimalUi &&
      lineBeat?.left?.pose === "lie_ground" &&
      !lineBeat?.left?.hidden &&
      (lineBeat?.right?.pose === "bow_respect" || lineBeat?.right?.pose === "kneel_pray");
    const prayingLeft =
      minimalUi &&
      ((lineBeat?.left?.face === "left" && (lineBeat?.left?.pose === "kneel_pray" || lineBeat?.left?.pose === "bow_respect")) ||
        (lineBeat?.right?.face === "left" && (lineBeat?.right?.pose === "kneel_pray" || lineBeat?.right?.pose === "bow_respect")));
    const prayDx = shot.prays && !prayingOverBody && !prayingLeft ? -210 : prayingLeft && isSolo && !showRightInStory ? -260 : 0;
    // Translate ONLY along the character's facing direction (never moonwalk backwards!) and stay cleanly inside frame
    const walkXFor = (dx: number | null, flipDir: boolean, base: number, other: number) =>
      dx === null ? other : base + (flipDir ? -dx : dx);
    // the bed stays at ONE place (also when the next act has the sleeper on the other side); everyone else stands beside it
    const inBed = (c?: {pose?: string; hidden?: boolean}) => Boolean(c && !c.hidden && (c.pose === "lie_bed" || c.pose === "sit_bed" || c.pose === "dead_bed"));
    const BED_X = 940;
    const leftInBed = minimalUi && inBed(lineBeat?.left);
    const rightInBed = minimalUi && inBed(lineBeat?.right);
    const bedX = (self: boolean, other: boolean, base: number, beside: number) => (bedside ? base : self ? BED_X : other ? beside : base);
    // relatives who run in to the bed (lineBeats[i].family)
    const family = ((minimalUi && (lineBeat as any)?.family) || []) as {name: string; age?: any; gender?: any; hair?: any; speak?: boolean; mood?: any}[];
    const familyArriving = family.length > 0 && !((prevLineBeat as any)?.family?.length);
    const FAMILY_X = [1420, 330, 1650, 130];
    const isCloseCombat =
      minimalUi &&
      !leftInBed &&
      !rightInBed &&
      showRightInStory &&
      !lineBeat?.left?.hidden &&
      !lineBeat?.right?.hidden &&
      (lineBeat?.left?.pose === "slap" ||
        lineBeat?.left?.pose === "punch" ||
        lineBeat?.left?.pose === "kick_ball" ||
        lineBeat?.right?.pose === "slap" ||
        lineBeat?.right?.pose === "punch" ||
        lineBeat?.right?.pose === "recoil_hit");
    // Balanced cinematic composition locked to the contiguous location stretch (supports 1..7 named cast slots!):
    type CastSlot = "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh";
    const ALL_SLOTS: readonly CastSlot[] = ["left", "right", "third", "fourth", "fifth", "sixth", "seventh"];
    const runHasL = activeRunMeta ? activeRunMeta.hasLeft : leftVis > 0.01;
    const runHasR = activeRunMeta ? activeRunMeta.hasRight : showRightInStory && rightVis > 0.01;
    const runHasT = activeRunMeta ? activeRunMeta.hasThird : showThirdInStory;
    const runHas4 = activeRunMeta ? activeRunMeta.hasFourth : showFourthInStory;
    const runHas5 = activeRunMeta ? activeRunMeta.hasFifth : showFifthInStory;
    const runHas6 = activeRunMeta ? activeRunMeta.hasSixth : showSixthInStory;
    const runHas7 = activeRunMeta ? activeRunMeta.hasSeventh : showSeventhInStory;
    const isVehicleCab = minimalUi && activeBackdropScene?.set === "vehicle_cab";
    const isLonganSet = minimalUi && activeBackdropScene?.set === "longan_crossroads";

    // Auto-equip chainsaw & axe props strictly mutually-exclusive (1 tool only — NEVER both at once!)
    const isAxeLine =
      minimalUi &&
      /(chiếc rìu|rìu sắt|lưỡi rìu|lưỡi sắt|nhát chém|giật mạnh chiếc rìu|bổ thẳng|hiện tượng kỳ quái)/i.test(curSpokenText);
    const isChainsawLine =
      minimalUi &&
      !isAxeLine &&
      !/(bất lực|tự ra mặt|xắn tay áo)/i.test(curSpokenText) &&
      (/(máy cưa|cưa máy|lưỡi cưa|giật nổ|cưa phăng|cưa đổ|cỗ máy lại đột ngột|chiếc máy thứ hai)/i.test(curSpokenText) ||
        (isLonganSet && /(cảnh tượng lạ lùng|chuyện tâm linh|máy móc nào hạ nổi|ngoan cố|không ai đụng nổi)/i.test(curSpokenText)));
    const autoStoryPropFor = (name: string, baseProp: StickProp): StickProp => {
      if (baseProp !== "none") return baseProp;
      if (isAxeLine && /công an/i.test(name)) return "axe";
      if (isChainsawLine && /thợ cưa/i.test(name)) return "chainsaw";
      return baseProp;
    };

    // Slot-agnostic Longan-tree hanging preparation & scarf continuity (works in ANY slot — e.g. Cô Lan in slot "third"!)
    const longanBranchX = 1230;
    const longanBranchY = 348;
    const longanForkX = 1275;
    const longanForkY = 716;
    const poseOfSlot = (s: CastSlot): StickPose =>
      s === "left"
        ? finalLeftPose
        : s === "right"
          ? finalRightPose
          : s === "third"
            ? finalThirdPose
            : s === "fourth"
              ? finalFourthPose
              : s === "fifth"
                ? finalFifthPose
                : s === "sixth"
                  ? finalSixthPose
                  : finalSeventhPose;
    const isVisSlotNow = (s: CastSlot): boolean => {
      if (s === "left") return leftVis > 0.01 && !lineBeat?.left?.hidden;
      if (s === "right") return showRightInStory && rightVis > 0.01 && !lineBeat?.right?.hidden;
      if (s === "third") return showThirdInStory && thirdVis > 0.01 && !lineBeat?.third?.hidden;
      if (s === "fourth") return showFourthInStory && fourthVis > 0.01 && !lineBeat?.fourth?.hidden;
      if (s === "fifth") return showFifthInStory && fifthVis > 0.01 && !lineBeat?.fifth?.hidden;
      if (s === "sixth") return showSixthInStory && sixthVis > 0.01 && !lineBeat?.sixth?.hidden;
      return showSeventhInStory && seventhVis > 0.01 && !lineBeat?.seventh?.hidden;
    };
    const hangingSlots = ALL_SLOTS.filter((s) => minimalUi && isVisSlotNow(s) && lineBeat?.[s]?.pose === "hanging");
    const leftIsHanging = hangingSlots.includes("left");
    const rightIsHanging = hangingSlots.includes("right");
    const thirdIsHanging = hangingSlots.includes("third");
    const fourthIsHanging = hangingSlots.includes("fourth");
    const fifthIsHanging = hangingSlots.includes("fifth");
    const sixthIsHanging = hangingSlots.includes("sixth");
    const seventhIsHanging = hangingSlots.includes("seventh");
    const anyHanging = hangingSlots.length > 0;
    const reachUpSlot = isLonganSet ? ALL_SLOTS.find((s) => isVisSlotNow(s) && poseOfSlot(s) === "reach_up") : undefined;
    const climbLonganSlot = isLonganSet ? ALL_SLOTS.find((s) => isVisSlotNow(s) && poseOfSlot(s) === "climb") : undefined;
    const prevClimbLonganSlot = isLonganSet ? ALL_SLOTS.find((s) => prevLineBeat?.[s]?.pose === "climb") : undefined;
    const recentScarfPrepSlot = (() => {
      if (!isLonganSet || !effectiveActBeats) return undefined;
      for (let li = Math.max(0, sceneLineIdx - 4); li < sceneLineIdx; li++) {
        const b = effectiveActBeats[li];
        for (const s of ALL_SLOTS) {
          if (b?.[s]?.pose === "hanging") return undefined;
          if (b?.[s]?.pose === "reach_up") return s;
        }
      }
      return undefined;
    })();
    const recentBeatHadHanging = (() => {
      if (!isLonganSet || !effectiveActBeats) return false;
      for (let li = Math.max(0, sceneLineIdx - 3); li < sceneLineIdx; li++) {
        const b = effectiveActBeats[li];
        if (ALL_SLOTS.some((s) => b?.[s]?.pose === "hanging")) return true;
      }
      return false;
    })();
    const loneVisSlot = ALL_SLOTS.filter((s) => isVisSlotNow(s)).length === 1 ? ALL_SLOTS.find((s) => isVisSlotNow(s)) : undefined;
    const longanScarfPhase: "none" | "throw_drape" | "tied_below" | "perched_noose" | "empty_scarf" =
      !isLonganSet
        ? "none"
        : reachUpSlot
          ? "throw_drape"
          : climbLonganSlot
            ? "perched_noose"
            : !anyHanging && ((recentScarfPrepSlot && isVisSlotNow(recentScarfPrepSlot)) || (loneVisSlot && /buộc chặt đầu khăn|không cam tâm làm vợ/i.test(curSpokenText)))
              ? "tied_below"
              : !anyHanging && (recentBeatHadHanging || /gỡ cơ thể|nhìn cành nhãn vừa còn đung đưa/i.test(curSpokenText))
                ? "empty_scarf"
                : "none";
    const longanScarfSlot: CastSlot | undefined =
      longanScarfPhase === "throw_drape"
        ? reachUpSlot
        : longanScarfPhase === "perched_noose"
          ? climbLonganSlot
          : longanScarfPhase === "tied_below"
            ? recentScarfPrepSlot ?? loneVisSlot
            : undefined;
    const isLonganScarfFocal = Boolean(longanScarfSlot);

    // Mathematically ZERO-OVERLAP dynamic slot anchor distribution based on the EXACT ordered subset of active slots in this run!
    const runHasMap: Record<CastSlot, boolean> = {
      left: runHasL,
      right: runHasR,
      third: runHasT,
      fourth: runHas4,
      fifth: runHas5,
      sixth: runHas6,
      seventh: runHas7,
    };
    const DISPLAY_ORDER: readonly CastSlot[] = ["left", "third", "fourth", "fifth", "sixth", "seventh", "right"];
    const runSlotsOrdered = DISPLAY_ORDER.filter((s) => runHasMap[s]);
    const runSlotCount = runSlotsOrdered.length;
    const onlyLeftVisible = minimalUi && runHasL && runSlotCount === 1;
    const onlyRightVisible = minimalUi && runHasR && runSlotCount === 1;
    const trioVisible = minimalUi && runSlotCount === 3;
    const fourPlusVisible = minimalUi && runSlotCount >= 4;
    const storyCharScale =
      runSlotCount >= 7 ? 1.38 : runSlotCount === 6 ? 1.46 : runSlotCount === 5 ? 1.56 : runSlotCount === 4 ? 1.64 : runSlotCount === 3 ? 1.72 : 1.75;

    const SLOT_X_PRESETS: Record<number, number[]> = {
      1: [960],
      2: [770, 1150],
      3: [640, 960, 1280],
      4: [430, 780, 1140, 1490],
      5: [310, 635, 960, 1285, 1610],
      6: [230, 520, 810, 1110, 1400, 1690],
      7: [195, 450, 705, 960, 1215, 1470, 1725],
    };
    const presetXs = SLOT_X_PRESETS[Math.min(7, Math.max(1, runSlotCount))] ?? SLOT_X_PRESETS[5];
    const staticAnchors: Record<CastSlot, number> = {
      left: 770,
      right: 1150,
      third: 960,
      fourth: 635,
      fifth: 1285,
      sixth: 1470,
      seventh: 1690,
    };
    const rowGroup = Boolean(minimalUi && activeRunMeta?.group && !isVehicleCab && !leftInBed && !rightInBed && runSlotCount >= 2);
    const runIdAt = (i: number) => stabilizedStory?.runMeta[i]?.run ?? -1;
    const boardRun = Boolean(minimalUi && effectiveActBeats?.some((b, i) => b?.board && runIdAt(i) === activeRunMeta?.run));
    const seatedGroup = rowGroup || boardRun;
    const places: GroupPlace[] = rowGroup ? groupPlaces(runSlotCount, 960, Boolean(setPieceNow) || Boolean(activeRunMeta?.autoTable)) : [];
    runSlotsOrdered.forEach((s, idx) => {
      staticAnchors[s] = places[idx]?.x ?? presetXs[idx] ?? 960;
    });
    // somebody in a bed: the bed stands in the middle, the others beside it
    const bedside = minimalUi && !isVehicleCab && activeRunMeta?.bedSlot && (runSlotCount >= 3 || (activeRunMeta.bedSlot !== "left" && activeRunMeta.bedSlot !== "right") || (runSlotCount === 2 && !(runHasL && runHasR))) ? bedsidePlaces(runSlotsOrdered, activeRunMeta.bedSlot) : null;
    if (bedside) for (const s of runSlotsOrdered) staticAnchors[s] = bedside[s] ?? staticAnchors[s];
    // spirit board: everybody close round it; people walk to their seat and back, they never jump there
    const BOARD_X = 960;
    const boardNow: SpiritBoardBeat | undefined = minimalUi ? lineBeat?.board : undefined;
    const boardWalk: Partial<Record<CastSlot, {flip: boolean; pose?: StickPose}>> = {};
    const boardDepth: Partial<Record<CastSlot, {dy: number; k: number}>> = {};
    const boardSeatNow = boardNow && lineBeat ? boardPlaces(lineBeat, DISPLAY_ORDER, BOARD_X) : {};
    if (boardRun) {
      const lineSec = sec - (sceneLines[sceneLineIdx]?.start ?? sec);
      const lineLen = (sceneLines[sceneLineIdx + 1]?.start ?? sceneLines[sceneLineIdx]?.end ?? 1e6) - (sceneLines[sceneLineIdx]?.start ?? 0);
      const before = sceneLineIdx > 0 && runIdAt(sceneLineIdx - 1) === activeRunMeta?.run ? effectiveActBeats?.[sceneLineIdx - 1] : undefined;
      const seatBefore = before?.board ? boardPlaces(before, DISPLAY_ORDER, BOARD_X) : {};
      runSlotsOrdered.forEach((s, idx) => {
        const home: GroupPlace = {x: staticAnchors[s], dy: places[idx]?.dy ?? 0, k: places[idx]?.k ?? 1};
        const to = boardSeatNow[s] ?? home;
        const was = before?.[s] && !before[s]!.hidden && lineBeat?.[s] && !lineBeat[s]!.hidden ? seatBefore[s] ?? home : to;
        const far = Math.abs(to.x - was.x) + Math.abs(to.dy - was.dy);
        // the board flies over: they still sit until it goes (same moment as `downSec`), then jump up and get out of the way
        const flees = Boolean(boardNow?.down && before?.board && !before.board.down);
        const jumpAt = Math.min(1.2, lineLen * 0.45);
        const t = far <= 12 ? 1 : flees ? Math.max(0, Math.min(1, (lineSec - jumpAt) / Math.max(0.35, far / 340))) : Math.min(1, lineSec / Math.max(0.6, Math.min(far / STROLL, lineLen * 0.9)));
        staticAnchors[s] = was.x + (to.x - was.x) * t;
        // from the far side they run round the board, in front of it or behind it, not across
        const round = flees && was.x > BOARD_X ? (was.dy > -100 ? 64 : -64) * Math.sin(Math.PI * t) : 0;
        boardDepth[s] = {dy: was.dy + (to.dy - was.dy) * t + round, k: was.k + (to.k - was.k) * t};
        if (t < 1) boardWalk[s] = !flees ? {flip: to.x < was.x} : t > 0 ? {flip: to.x < was.x, pose: "run"} : {flip: was.x > BOARD_X, pose: before?.[s]?.pose ?? "sit_floor"};
      });
    }
    const boardPiece = boardNow ? planchetteAt((effectiveActBeats ?? []).map((b) => b?.board), sceneLineIdx, sec - lineT0, lineT1 - lineT0) : null;
    /** screen point the players' fingers go to */
    const handToOf = (s: CastSlot): [number, number] | undefined => {
      const seat = boardSeatNow[s]?.seat;
      if (!boardPiece || !boardNow?.hands || boardNow.down || !seat || seat.startsWith("back") || boardWalk[s] || lineBeat?.[s]?.busy) return undefined;
      return [BOARD_X + BOARD_ZOOM * (boardPiece.x + (seat.startsWith("L") ? -12 : 12)), floorY - 6 + BOARD_UP + BOARD_ZOOM * (boardPiece.y + (seat.endsWith("1") ? 2 : -7))];
    };
    /** depth inside a seated group: lower and bigger = nearer */
    const placeOf = (s: CastSlot): {dy: number; k: number} => boardDepth[s] ?? places[runSlotsOrdered.indexOf(s)] ?? {dy: 0, k: 1};
    if (minimalUi && lineBeat?.zone && !isVehicleCab && !boardRun && runSlotCount >= 1) {
      const [z0, z1] = lineBeat.zone;
      const free = runSlotsOrdered.filter((s) => lineBeat?.[s]?.x === undefined);
      const step = free.length > 1 ? Math.min(330, (z1 - z0 - 260) / (free.length - 1)) : 0;
      if (free.length < runSlotsOrdered.length) free.forEach((s, i) => (staticAnchors[s] = 960 + (i - (free.length - 1) / 2) * step));
      const xs = free.length ? free.map((s) => staticAnchors[s]) : [960];
      const lo = Math.min(...xs);
      const hi = Math.max(...xs);
      const room = Math.max(0, z1 - z0 - 260);
      const k = hi - lo > room ? room / Math.max(1, hi - lo) : 1;
      for (const s of free) staticAnchors[s] = (z0 + z1) / 2 + (staticAnchors[s] - (lo + hi) / 2) * k;
      for (const s of runSlotsOrdered) staticAnchors[s] = lineBeat?.[s]?.x ?? staticAnchors[s];
    }
    const staticLeftBase = staticAnchors.left;
    const staticRightBase = staticAnchors.right;

    // Non-overlapping witness X positions when someone is hanging at x = 1230
    const hangWitnessSlots = ALL_SLOTS.filter((s) => isVisSlotNow(s) && !hangingSlots.includes(s));
    const hangWitnessX = (slot: CastSlot) => {
      const idx = hangWitnessSlots.indexOf(slot);
      const n = hangWitnessSlots.length;
      if (n <= 1) return 600;
      if (n === 2) return idx === 0 ? 470 : 770;
      if (n === 3) return [360, 620, 880][idx] ?? 620;
      if (n === 4) return [260, 485, 710, 935][idx] ?? 620;
      return [210, 390, 570, 750, 930, 1060][idx] ?? 620;
    };

    // Vehicle cab seating: driver (Mộc / tài xế / left) on LEFT steering wheel (x=610), passenger on RIGHT (x=1290)!
    const cabVisibleSlots = ALL_SLOTS.filter((s) => isVisSlotNow(s));
    const cabNameOf = (s: CastSlot) =>
      s === "left"
        ? effLeftName
        : s === "right"
          ? effRightName
          : s === "third"
            ? effThirdName
            : s === "fourth"
              ? effFourthName
              : s === "fifth"
                ? effFifthName
                : s === "sixth"
                  ? effSixthName
                  : effSeventhName;
    const cabDriverSlot =
      cabVisibleSlots.find((s) => /(tài xế|lái xe|\bmộc\b)/i.test(cabNameOf(s))) ?? cabVisibleSlots[0] ?? "left";
    const cabSeatX = (s: CastSlot) => {
      if (s === cabDriverSlot) return 610;
      const others = cabVisibleSlots.filter((k) => k !== cabDriverSlot);
      const idx = others.indexOf(s);
      return idx <= 0 ? 1290 : idx === 1 ? 950 : 1510;
    };

    // Longan tree-cutting operator position: put whoever holds the chainsaw/axe right beside the trunk (x=1265 facing right),
    // and cleanly spread all other witnesses to the left (ZERO overlap with the tree cutter!)
    const longanCutterSlot: CastSlot | undefined =
      isLonganSet && (isChainsawLine || isAxeLine)
        ? ALL_SLOTS.find(
            (s) =>
              isVisSlotNow(s) &&
              poseOfSlot(s) !== "lie_ground" &&
              (isChainsawLine ? /thợ cưa/i.test(cabNameOf(s)) : /công an/i.test(cabNameOf(s))),
          )
        : undefined;
    const cutterOtherSlots = longanCutterSlot ? DISPLAY_ORDER.filter((s) => isVisSlotNow(s) && s !== longanCutterSlot) : [];
    const cutterOtherX = (slot: CastSlot) => {
      const idx = cutterOtherSlots.indexOf(slot);
      const n = cutterOtherSlots.length;
      if (n <= 1) return 720;
      if (n === 2) return idx === 0 ? 520 : 880;
      return [380, 660, 940][idx] ?? 660;
    };

    const longanSlotXOverride = (slot: CastSlot): number | null => {
      if (hangingSlots.includes(slot)) return longanBranchX;
      if (longanScarfSlot === slot) {
        return longanScarfPhase === "perched_noose" ? longanForkX : longanBranchX;
      }
      if (longanCutterSlot === slot) return 1265;
      if (longanCutterSlot) return cutterOtherX(slot);
      if (anyHanging) return hangWitnessX(slot);
      if (rideOf(slot) === "pillion") {
        // on the rack behind whoever steers
        const d = lineBeat?.[slot]?.pillionOf ?? ALL_SLOTS.find((s) => rideOf(s) === "bike" || rideOf(s) === "ebike");
        const dx = d ? {left: leftTravelDx, right: rightTravelDx, third: thirdTravelDx, fourth: fourthTravelDx, fifth: fifthTravelDx, sixth: sixthTravelDx, seventh: seventhTravelDx}[d] : null;
        if (d) return walkXFor(dx, travelFlip, staticAnchors[d], staticAnchors[d]) - (travelFlip ? -1 : 1) * 40 * storyCharScale * (lineBeat?.[slot]?.seat ?? 1);
      }
      return null;
    };

    const wideLeftX =
      isVehicleCab
        ? cabSeatX("left")
        : longanSlotXOverride("left") ??
          (isCloseCombat
            ? 835
            : bedX(
                leftInBed,
                rightInBed,
                walkXFor(
                  leftTravelDx,
                  travelFlip,
                  staticLeftBase,
                  clampX((minimalUi ? staticLeftBase : isSolo ? 460 : 295) + leftBeatX * moveGain + (shot.prays ? prayDx + 40 : 0)),
                ),
                430,
              ));
    const wideRightX =
      isVehicleCab
        ? cabSeatX("right")
        : longanSlotXOverride("right") ??
          (isCloseCombat
            ? 1095
            : bedX(
                rightInBed,
                leftInBed,
                walkXFor(
                  rightTravelDx,
                  travelFlip,
                  staticRightBase,
                  clampX((minimalUi ? staticRightBase : 1625) + rightBeatX * moveGain + prayDx),
                ),
                1440,
              ));
    const wideThirdX =
      isVehicleCab
        ? cabSeatX("third")
        : longanSlotXOverride("third") ??
          (thirdTravelDx !== null
            ? walkXFor(thirdTravelDx, travelFlip, staticAnchors.third, staticAnchors.third)
            : minimalUi && lineBeat?.left?.pose === "lie_ground" && !fourPlusVisible
              ? Math.max(150, staticLeftBase - 510)
              : staticAnchors.third);
    const wideFourthX =
      isVehicleCab
        ? cabSeatX("fourth")
        : longanSlotXOverride("fourth") ??
          (fourthTravelDx !== null
            ? walkXFor(fourthTravelDx, travelFlip, staticAnchors.fourth, staticAnchors.fourth)
            : staticAnchors.fourth);
    const wideFifthX =
      isVehicleCab
        ? cabSeatX("fifth")
        : longanSlotXOverride("fifth") ??
          (fifthTravelDx !== null
            ? walkXFor(fifthTravelDx, travelFlip, staticAnchors.fifth, staticAnchors.fifth)
            : staticAnchors.fifth);
    const wideSixthX =
      isVehicleCab
        ? cabSeatX("sixth")
        : longanSlotXOverride("sixth") ??
          (sixthTravelDx !== null
            ? walkXFor(sixthTravelDx, travelFlip, staticAnchors.sixth, staticAnchors.sixth)
            : staticAnchors.sixth);
    const wideSeventhX =
      isVehicleCab
        ? cabSeatX("seventh")
        : longanSlotXOverride("seventh") ??
          (seventhTravelDx !== null
            ? walkXFor(seventhTravelDx, travelFlip, staticAnchors.seventh, staticAnchors.seventh)
            : staticAnchors.seventh);

    // bystanders keep their place while the cast walks past (their band used to move along: people slid sideways without a step)
    const [stillLeftX, stillRightX, stillThirdX, stillFourthX, stillFifthX, stillSixthX, stillSeventhX] = (
      [
        ["left", leftTravelDx, wideLeftX],
        ["right", rightTravelDx, wideRightX],
        ["third", thirdTravelDx, wideThirdX],
        ["fourth", fourthTravelDx, wideFourthX],
        ["fifth", fifthTravelDx, wideFifthX],
        ["sixth", sixthTravelDx, wideSixthX],
        ["seventh", seventhTravelDx, wideSeventhX],
      ] as [CastSlot, number | null, number][]
    ).map(([s, dx, now]) => (dx === null ? now : staticAnchors[s]));
    // … unless it is a funeral on the move: then the mourners walk behind the family
    const crowdWalkDx = crowdKind === "funeral" ? [leftTravelDx, rightTravelDx, thirdTravelDx, fourthTravelDx, fifthTravelDx, sixthTravelDx, seventhTravelDx].find((d) => d !== null) ?? null : null;

    // ── Actions over one line: chase (on bike OR foot!), water sink, and CONSTANT-SPEED calm walk-in / walk-out (ZERO acceleration!) ──
    const leadSide: CastSlot | null = !minimalUi ? null : ALL_SLOTS.find((s) => lineBeat?.[s]?.lead && !lineBeat[s]?.hidden) ?? null;
    /** when this chase began (it goes on over several lines without starting again) */
    const chaseT0 = (() => {
      let a = sceneLineIdx;
      const chasing = (i: number) =>
        stabilizedStory?.runMeta[i]?.run === activeRunMeta?.run && ALL_SLOTS.some((s) => effectiveActBeats?.[i]?.[s]?.lead && !effectiveActBeats[i]?.[s]?.hidden);
      while (a > 0 && chasing(a - 1)) a--;
      return sceneLines[a]?.start ?? lineT0;
    })();
    const chasers = ALL_SLOTS.filter((s) => s !== leadSide && lineBeat?.[s] && !lineBeat[s]?.hidden && (lineBeat[s]?.pose === "travel" || lineBeat[s]?.pose === "run"));
    const stumbles = leadSide ? lineBeat?.[leadSide]?.motion === "fall" : false;
    const FALL_AT = 0.6;
    const lineDurFrames = Math.max(48, Math.round(((lineT1 - lineT0) || 4.5) * FPS));
    const isBikeArriveShot =
      isBikeRideLine && /nối đuôi nhau phóng|chạy tới|đạp xe tới|phóng xe tới|chạy xe tới|phóng ào ào tới/i.test(curSpokenText);
    const arrivesByBike = (s: CastSlot) => isBikeArriveShot && Boolean(rideOf(s)) && (lineBeat?.[s]?.move === "near" || lineBeat?.[s]?.enter === "walk");
    // people who come or go together move as ONE group: same way, same moment, same speed (each timing it alone, they drove into each other)
    const wideXOf: Record<CastSlot, number> = {left: wideLeftX, right: wideRightX, third: wideThirdX, fourth: wideFourthX, fifth: wideFifthX, sixth: wideSixthX, seventh: wideSeventhX};
    const groupMove = (side: CastSlot, targetX: number, stageWidth: number, kind: "enter" | "exit", from = sceneLineIdx) => {
      const lineBeat = effectiveActBeats?.[from]; // the line on which they set off
      const seen = ALL_SLOTS.filter((s) => lineBeat?.[s] && !lineBeat[s]?.hidden && lineBeat[s]?.leavingFrom === undefined);
      const isMover = (s: CastSlot) => s === side || (kind === "enter" && arrivesByBike(s)) || lineBeat?.[s]?.[kind] === "walk";
      const movers = seen.filter(isMover).map((s) => (s === side ? targetX : wideXOf[s]));
      const others = seen.filter((s) => !isMover(s)).map((s) => wideXOf[s]);
      const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);
      // never through the people who stay: use the frame edge on the movers' own side
      const right = movers.length > 1 && others.length ? mean(movers) >= mean(others) : mean(movers) >= stageWidth * 0.5;
      return {right, dist: right ? stageWidth + 150 - Math.min(...movers) : Math.max(...movers) + 150};
    };
    const entryExitAct = (
      side: CastSlot,
      targetX: number,
      stageWidth: number,
    ): {x: number; pose: StickPose; flip: boolean; view: "side"; opacityMul: number} | null => {
      if (!minimalUi || isVehicleCab || longanScarfSlot === side) return null;
      const me = lineBeat?.[side];
      if (!me || me.hidden) return null;
      if (me.pose === "hanging" || me.pose === "lie_ground" || me.pose === "lie_bed" || me.pose === "dead_bed") return null;
      const movePose: StickPose = "walk";
      // another `x` than on the line before: walk over there instead of jumping
      const was = sceneLineIdx > 0 && runIdAt(sceneLineIdx - 1) === activeRunMeta?.run ? effectiveActBeats?.[sceneLineIdx - 1]?.[side] : undefined;
      if (was && !was.hidden && !me.dash && was.x !== undefined && me.x !== undefined && Math.abs(was.x - me.x) > 12) {
        const t = (sec - lineT0) / (Math.abs(me.x - was.x) / (me.ride ? BIKE_LEAVE : STROLL));
        if (t < 1) return {x: was.x + (me.x - was.x) * Math.max(0, t), pose: movePose, flip: me.x < was.x, view: "side", opacityMul: 1};
      }
      if (boardWalk[side]) return {x: targetX, pose: boardWalk[side]!.pose ?? movePose, flip: boardWalk[side]!.flip, view: "side", opacityMul: 1};
      const pxPerFrame = (isBikeRideLine ? BIKE_PX_PER_SEC : WALK_PX_PER_SEC) / FPS;
      const pace = me.ride ? BIKE_LEAVE : STROLL;
      const startOf = (i: number) => sceneLines[i]?.start ?? lineT0;
      const endOf = (i: number) => sceneLines[i + 1]?.start ?? sceneLines[i]?.end ?? lineT1;
      const at = (i: number) => (runIdAt(i) === activeRunMeta?.run ? effectiveActBeats?.[i]?.[side] : undefined);
      const shownAt = (i: number) => Boolean(at(i) && !at(i)!.hidden);
      if (!arrivesByBike(side) && me.leavingFrom === undefined) {
        // walking in: calmly, going on into the next lines if the way is long
        let from = sceneLineIdx;
        while (from > 0 && at(from)?.enter !== "walk" && shownAt(from - 1) && at(from - 1)?.exit !== "walk") from--;
        if (at(from)?.enter === "walk" && from > 0 && runIdAt(from - 1) === activeRunMeta?.run) {
          let last = from;
          while (last + 1 < sceneLines.length && shownAt(last + 1) && at(last)?.exit !== "walk") last++;
          const group = groupMove(side, targetX, stageWidth, "enter", from);
          const dur = Math.min((endOf(last) - startOf(from)) * 0.92, group.dist / pace);
          const t = (sec - startOf(from)) / Math.max(0.1, dur);
          if (t < 1) return {x: targetX + (group.right ? 1 : -1) * group.dist * (1 - Math.max(0, t)), pose: movePose, flip: group.right, view: "side", opacityMul: 1};
        }
      }
      const leftAt = me.leavingFrom ?? (me.exit === "walk" ? sceneLineIdx : null);
      if (leftAt !== null) {
        const group = groupMove(side, targetX, stageWidth, "exit", leftAt);
        let last = leftAt;
        while (last + 1 < sceneLines.length && at(last + 1)?.leavingFrom === leftAt) last++;
        const own = endOf(leftAt) - startOf(leftAt);
        const avail = endOf(last) - startOf(leftAt);
        const need = group.dist / pace;
        // a cut to another place may come while they are still walking; staying in the same place they must be gone
        const cut = last + 1 < sceneLines.length ? runIdAt(last + 1) !== activeRunMeta?.run : Boolean(backdrops?.some((b) => b.line === globalLineIdx - sceneLineIdx + last + 1));
        const wait = Math.max(0, Math.min(last > leftAt ? own * 0.5 : own, avail - need));
        const dur = cut ? need : Math.min(need, avail - wait);
        const t = (sec - startOf(leftAt) - wait) / Math.max(0.1, dur);
        if (t > 0) return {x: targetX + (group.right ? 1 : -1) * group.dist * t, pose: movePose, flip: !group.right, view: "side", opacityMul: 1};
        return null;
      }
      if (arrivesByBike(side)) {
        // Strictly CONSTANT linear speed (~115 px/s walking, ~210 px/s e-bike — ZERO acceleration / speeding up!)
        const group = groupMove(side, targetX, stageWidth, "enter");
        const fromRight = isBikeArriveShot ? false : group.right;
        const toEdge = isBikeArriveShot ? Math.max(targetX, ...ALL_SLOTS.filter(arrivesByBike).map((s) => wideXOf[s])) + 150 : group.dist;
        const enterDur = Math.min(lineDurFrames * 0.9, toEdge / Math.max(pxPerFrame, 200 / FPS));
        const pace = toEdge / enterDur;
        if (sentenceLocalFrame < enterDur) {
          const dist = pace * enterDur;
          const startX = fromRight ? targetX + dist : targetX - dist;
          const t = Math.max(0, Math.min(1, sentenceLocalFrame / enterDur));
          return {
            x: startX + (targetX - startX) * t,
            pose: movePose,
            flip: fromRight,
            view: "side",
            opacityMul: 1,
          };
        }
      }
      return null;
    };
    const act2 = (side: CastSlot) => {
      const me = lineBeat?.[side];
      if (me?.dash && !me.hidden && minimalUi) {
        const [x0, x1, secs] = me.dash;
        const t = Math.max(0, Math.min(1, (sec - lineT0) / Math.max(0.1, secs ?? lineT1 - lineT0)));
        if (secs !== undefined && t >= 1) return null;
        return {x: x0 + (x1 - x0) * t, y: floorY - 6, pose: (me.ride === "bike" || me.ride === "ebike" ? "ride_bike" : "run") as StickPose, rig: undefined, flip: x1 < x0, view: "side" as const, clipY: null as number | null, dist: undefined as number | undefined};
      }
      if (leadSide && me && !me.hidden && (side === leadSide || me.pose === "travel" || me.pose === "run")) {
        const isLead = side === leadSide;
        const bikeChase = isBikeRideLine && !stumbles;
        const chaserAlsoBike = bikeChase && /(tăng ga đuổi theo|chạy xe phía sau|nối đuôi|phóng xe|xe đạp điện)/i.test(curSpokenText);
        const place = stumbles
          ? null
          : chasePlace(sec - chaseT0, isLead ? 0 : 330 + 150 * chasers.indexOf(side), isLonganSet, bikeChase ? 360 : 300, lw, isLonganSet ? 0 : 900);
        const x = place ? place.x : isLead ? 720 + 620 * Math.min(1, lineP / FALL_AT) : 260 + 580 * lineP - 150 * Math.max(0, chasers.indexOf(side));
        const down = isLead && stumbles && lineP >= FALL_AT;
        const k = (lineP - FALL_AT) * (lineT1 - lineT0);
        const rig = down ? rigFromMotion(groundKey(blendKeys(standKey(), sampleMotion(MOTIONS.fall, k * 1.8), ease01(k * 4)))) : undefined;
        const movePose: StickPose = down
          ? "stand"
          : bikeChase && (isLead || chaserAlsoBike)
            ? "ride_bike"
            : "run";
        return {x, y: floorY - 6 + (place?.dy ?? 0), pose: movePose, rig, flip: place?.flip ?? false, view: "side" as const, clipY: null as number | null, dist: place?.dist};
      }
      if ((side === "left" || side === "right") && minimalUi && me?.motion === "sink" && !me.hidden) {
        const slide = ease01(lineP / 0.32);
        const under = ease01((lineP - 0.3) / 0.62);
        const base = side === "left" ? wideLeftX : wideRightX;
        return {x: base, y: floorY - 6 - 186 * slide + 350 * under, pose: "reach" as StickPose, rig: undefined, flip: undefined, view: undefined, clipY: floorY + 60 - (floorY + 60 - 744) * slide, slide, under, dist: undefined as number | undefined};
      }
      return null;
    };
    const splitSpec = minimalUi ? lineBeat?.split ?? prevLineBeat?.split : undefined;
    const splitK = !splitSpec
      ? 0
      : lineBeat?.split
        ? prevLineBeat?.split ? 1 : ease01(sentenceLocalFrame / 16)
        : 1 - ease01(sentenceLocalFrame / 16);
    const splitX = lw - (lw / 2) * splitK;
    const castLeftX = wideLeftX + (lw / 4 - wideLeftX) * splitK;
    const castRightX = splitK > 0 ? splitX + lw / 4 : wideRightX;
    const leftAct = act2("left");
    const rightAct = act2("right");
    const thirdAct = act2("third");
    const fourthAct = act2("fourth");
    const fifthAct = act2("fifth");
    const sixthAct = act2("sixth");
    const seventhAct = act2("seventh");
    const leftEntryExit = leftAct ? null : entryExitAct("left", castLeftX, lw);
    const rightEntryExit = rightAct ? null : entryExitAct("right", castRightX, lw);
    const thirdEntryExit = thirdAct ? null : entryExitAct("third", wideThirdX, lw);
    const fourthEntryExit = fourthAct ? null : entryExitAct("fourth", wideFourthX, lw);
    const fifthEntryExit = fifthAct ? null : entryExitAct("fifth", wideFifthX, lw);
    const sixthEntryExit = sixthAct ? null : entryExitAct("sixth", wideSixthX, lw);
    const seventhEntryExit = seventhAct ? null : entryExitAct("seventh", wideSeventhX, lw);
    const sunk = (leftAct && "under" in leftAct ? leftAct : null) ?? (rightAct && "under" in rightAct ? rightAct : null);

    // ── Speaker-directed facing & eye gaze across ALL 7 slots ("đứa nào nói thì các đứa khác hướng mắt vào đứa nói") ──
    const visibleSlotCoords: {slot: CastSlot; x: number; speak: boolean; hanging: boolean}[] = [];
    if (leftVis > 0.01) visibleSlotCoords.push({slot: "left", x: castLeftX, speak: Boolean(leftSpeak), hanging: leftIsHanging});
    if (showRightInStory && rightVis > 0.01) visibleSlotCoords.push({slot: "right", x: castRightX, speak: Boolean(rightSpeak), hanging: rightIsHanging});
    if (showThirdInStory && thirdVis > 0.01) visibleSlotCoords.push({slot: "third", x: wideThirdX, speak: Boolean(thirdSpeak), hanging: thirdIsHanging});
    if (showFourthInStory && fourthVis > 0.01) visibleSlotCoords.push({slot: "fourth", x: wideFourthX, speak: Boolean(fourthSpeak), hanging: fourthIsHanging});
    if (showFifthInStory && fifthVis > 0.01) visibleSlotCoords.push({slot: "fifth", x: wideFifthX, speak: Boolean(fifthSpeak), hanging: fifthIsHanging});
    if (showSixthInStory && sixthVis > 0.01) visibleSlotCoords.push({slot: "sixth", x: wideSixthX, speak: Boolean(sixthSpeak), hanging: sixthIsHanging});
    if (showSeventhInStory && seventhVis > 0.01) visibleSlotCoords.push({slot: "seventh", x: wideSeventhX, speak: Boolean(seventhSpeak), hanging: seventhIsHanging});

    // whoever is walking off is no longer part of the talk
    for (let i = visibleSlotCoords.length - 1; i >= 0; i--) if (lineBeat?.[visibleSlotCoords[i].slot]?.leavingFrom !== undefined) visibleSlotCoords.splice(i, 1);
    const activeSpeakerEntry = minimalUi ? visibleSlotCoords.find((v) => v.speak) : undefined;
    const hangingTargetEntry = minimalUi ? visibleSlotCoords.find((v) => v.hanging) : undefined;
    const travelers = shot.travels;
    /** a rider who rode in and stopped: the way they came (null: they did not ride in during this scene) */
    const cameInFlip = (slot: CastSlot, myX: number): boolean | null => {
      for (let i = sceneLineIdx; i >= 0 && runIdAt(i) === activeRunMeta?.run; i--) {
        const c = effectiveActBeats?.[i]?.[slot];
        if (!c || c.hidden || c.pose === "travel" || c.pose === "ride_bike") return null;
        if (c.enter === "walk") return groupMove(slot, myX, lw, "enter", i).right;
      }
      return null;
    };
    const resolveGroupFacingAndGaze = (
      slot: CastSlot,
      myX: number,
      fallbackFlip: boolean,
      fallbackView: "side" | "front" | "back",
    ): {flip: boolean; view: "side" | "front" | "back"; gaze: StickGaze} => {
      // riders keep the direction of the road, also while they stop and talk (turning the bike round looked like riding backwards)
      if (boardNow && !boardNow.down && boardSeatNow[slot]) return {flip: myX > BOARD_X, view: "side", gaze: activeSpeakerEntry && !boardNow.hands ? "forward" : "down"};
      // somebody lying on the ground does not turn over because another person starts to talk
      if (poseOfSlot(slot) === "lie_ground") return {flip: lineBeat?.[slot]?.face === "left", view: "side", gaze: "auto"};
      // stopped at an exact place: looks where the line says (back at an accident, for example)
      const me = lineBeat?.[slot];
      if (rideOf(slot) && me?.x !== undefined && me.pose !== "travel" && (me.face === "left" || me.face === "right")) return {flip: me.face === "left", view: "side", gaze: "forward"};
      // stopping does not turn the bike round (Moc rode in from the right and flipped to face the way out)
      const cameIn = rideOf(slot) && rideOf(slot) !== "wheelchair" ? cameInFlip(slot, myX) : null;
      if (cameIn !== null) return {flip: cameIn, view: "side", gaze: "forward"};
      if (rideOf(slot)) return {flip: rideOf(slot) === "wheelchair" && !travelers ? fallbackFlip : travelFlip, view: "side", gaze: "auto"};
      if (!minimalUi || isVehicleCab || fallbackView === "back") {
        return {flip: fallbackFlip, view: fallbackView, gaze: "auto"};
      }
      const goes = {left: leftTravelDx, right: rightTravelDx, third: thirdTravelDx, fourth: fourthTravelDx, fifth: fifthTravelDx, sixth: sixthTravelDx, seventh: seventhTravelDx}[slot];
      if (goes !== null) return {flip: travelFlip, view: "side", gaze: "forward"};
      if (shot.travels || (isBikeRideLine && (poseOfSlot(slot) === "travel" || poseOfSlot(slot) === "ride_bike" || poseOfSlot(slot) === "walk" || poseOfSlot(slot) === "run"))) {
        // Travelers & bike riders ALWAYS face forward along the road direction together (NEVER turning backwards into each other!)
        return {flip: false, view: "side", gaze: "forward"};
      }
      if (shot.prays) {
        return {flip: fallbackFlip, view: fallbackView, gaze: "auto"};
      }
      if (longanCutterSlot === slot) {
        // Tree cutter faces right directly toward the longan tree trunk!
        return {flip: false, view: "side", gaze: "forward"};
      }
      if (longanCutterSlot && !activeSpeakerEntry) {
        return {flip: myX > 1265, view: "side", gaze: "forward"};
      }
      if (longanScarfSlot === slot && (longanScarfPhase === "throw_drape" || longanScarfPhase === "perched_noose")) {
        return {flip: false, view: "side", gaze: longanScarfPhase === "throw_drape" ? "up" : "forward"};
      }
      if (hangingTargetEntry && hangingTargetEntry.slot !== slot) {
        return {flip: myX > hangingTargetEntry.x, view: "side", gaze: "up"};
      }
      if (me?.faceLock && (me.face === "left" || me.face === "right")) return {flip: me.face === "left", view: "side", gaze: "forward"};
      if (activeSpeakerEntry && visibleSlotCoords.length >= 2) {
        if (activeSpeakerEntry.slot !== slot) {
          return {flip: myX > activeSpeakerEntry.x, view: "side", gaze: "forward"};
        }
        const listeners = visibleSlotCoords.filter((v) => v.slot !== slot);
        if (listeners.length > 0) {
          const avgLX = listeners.reduce((s, v) => s + v.x, 0) / listeners.length;
          return {flip: myX > avgLX, view: "side", gaze: "forward"};
        }
      }
      // everybody stares at the board that was thrown over
      if (boardNow?.down && !activeSpeakerEntry && boardSeatNow[slot]) return {flip: myX > BOARD_X, view: "side", gaze: "forward"};
      // looks closely at something: towards it, not towards the crowd
      const faceNow = lineBeat?.[slot]?.face;
      if ((faceNow === "left" || faceNow === "right") && (poseOfSlot(slot) === "crouch_inspect" || lineBeat?.[slot]?.x !== undefined)) {
        return {flip: faceNow === "left", view: "side", gaze: "forward"};
      }
      if (visibleSlotCoords.length >= 3) {
        const avgX = visibleSlotCoords.reduce((s, v) => s + v.x, 0) / visibleSlotCoords.length;
        return {flip: myX > avgX + 10, view: "side", gaze: "forward"};
      }
      return {flip: fallbackFlip, view: fallbackView, gaze: "auto"};
    };
    const leftDir = resolveGroupFacingAndGaze("left", castLeftX, leftFaceFlip, leftFace.view);
    const rightDir = resolveGroupFacingAndGaze("right", castRightX, rightFaceFlip, rightFace.view);
    const thirdRawView: "side" | "front" | "back" = lineBeat?.third?.face === "front" || lineBeat?.third?.face === "back" ? lineBeat.third.face : "side";
    const thirdDir = resolveGroupFacingAndGaze("third", wideThirdX, lineBeat?.third?.face === "left", thirdRawView);
    const fourthRawView: "side" | "front" | "back" = lineBeat?.fourth?.face === "front" || lineBeat?.fourth?.face === "back" ? lineBeat.fourth.face : "side";
    const fourthDir = resolveGroupFacingAndGaze("fourth", wideFourthX, lineBeat?.fourth?.face === "left" || wideFourthX > lw / 2, fourthRawView);
    const fifthRawView: "side" | "front" | "back" = lineBeat?.fifth?.face === "front" || lineBeat?.fifth?.face === "back" ? lineBeat.fifth.face : "side";
    const fifthDir = resolveGroupFacingAndGaze("fifth", wideFifthX, lineBeat?.fifth?.face === "left" || wideFifthX > lw / 2, fifthRawView);
    const sixthRawView: "side" | "front" | "back" = lineBeat?.sixth?.face === "front" || lineBeat?.sixth?.face === "back" ? lineBeat.sixth.face : "side";
    const sixthDir = resolveGroupFacingAndGaze("sixth", wideSixthX, lineBeat?.sixth?.face === "left" || wideSixthX > lw / 2, sixthRawView);
    const seventhRawView: "side" | "front" | "back" = lineBeat?.seventh?.face === "front" || lineBeat?.seventh?.face === "back" ? lineBeat.seventh.face : "side";
    const seventhDir = resolveGroupFacingAndGaze("seventh", wideSeventhX, lineBeat?.seventh?.face === "left" || wideSeventhX > lw / 2, seventhRawView);

    const badgeText = activeAct?.badge || `PHẦN ${activeSceneIdx + 1}`;
    const badgeW = Math.max(240, Math.min(440, badgeText.length * 14 + 48));

    // Sanitize props so characters in non-food videos never hold a noodle bowl or boba cup
    const wideLeftProp: StickProp =
      finalLeftProp === "bowl" && !isActualFoodContext
        ? isSodaOrSweetenerContext
          ? "soda_can"
          : "none"
        : finalLeftProp;
    const wideRightProp: StickProp =
      finalRightProp === "bowl" && !isActualFoodContext
        ? isSodaOrSweetenerContext
          ? "magnifier"
          : "scroll"
        : finalRightProp;

    const activeLeftPose: StickPose = finalLeftPose;
    const activeRightPose: StickPose = finalRightPose;

    // Extract live phrases, numbers, and comparison tags directly from the current 2 sentences of this Beat!
    const beatSlice = sceneLines.slice(visualBeatIdx * sentencesPerBeat, (visualBeatIdx + 1) * sentencesPerBeat);
    const beatSentA = beatSlice[0]?.text || currentSpokenLine?.text || activeAct?.title || "";
    const beatSentB = beatSlice[1]?.text || beatSentA;
    const beatCombinedRaw = `${beatSentA} ${beatSentB}`.trim();

    const DANGLING_VN_LAST_WORDS = new Set([
      "TỔ", "CHẤT", "HỆ", "TỈ", "TỶ", "CƠ", "BỘ", "NHÀ", "TIỂU", "UNG",
      "KHÔNG", "ĐỪNG", "CHƯA", "ĐANG", "SẼ", "ĐÃ", "BỊ", "ĐƯỢC", "LÀ", "VÀ",
      "HAY", "HOẶC", "CỦA", "CHO", "TRONG", "TRÊN", "DƯỚI", "VỚI", "TỪ", "ĐẾN",
      "TỚI", "NHƯ", "KHI", "NẾU", "VÌ", "DO", "MỘT", "NHỮNG", "CÁC", "MỖI", "MỌI",
      "CHIẾC", "CON", "NGƯỜI", "VI", "DUNG", "THỰC", "NGHIÊN", "KHUYẾN", "THÍ",
      "SO", "HÀNH", "ÁP", "CHỖ", "MỚI", "CHỊ", "ANH", "CÒN", "HÃY",
    ]);

    const extractShortPhrase = (raw: string, maxWords = 4, fallback = "CHI TIẾT"): string => {
      const cleaned = raw
        .replace(/[.,!?;:"“”()—–-]/g, " ")
        .replace(
          /^(nhưng|thế nhưng|tuy nhiên|ngược lại|vậy còn|vậy|cùng năm đó|về lý thuyết|có nghĩa là|điều thú vị là|kết quả là|giả thuyết được đưa ra là|câu trả lời cuối cùng là|thứ thật sự đáng lo là|vấn đề lớn hơn là|các nhà khoa học gọi đây là|hôm nay chúng ta sẽ|mỗi ngày bạn|nếu bạn đang|khi phân tử|chính vì vậy|thực tế là|thực tế|bởi vì|vì|thậm chí|ngoài ra|ví dụ|khi bạn|nếu bạn|hãy coi|hãy|còn|trong khi đó)\s+/i,
          "",
        )
        .trim();
      const w = cleaned.split(/\s+/).filter(Boolean);
      if (w.length === 0) return fallback;
      const count = Math.min(w.length, maxWords);
      const candidateWords = w.slice(0, count).map((x) => x.toUpperCase());
      if (count < w.length && DANGLING_VN_LAST_WORDS.has(candidateWords[candidateWords.length - 1])) {
        const nextWord = w[count].toUpperCase();
        if (`${candidateWords.join(" ")} ${nextWord}`.length <= 24) {
          candidateWords.push(nextWord);
        } else if (candidateWords.length > 2) {
          candidateWords.pop();
        }
      }
      while (
        candidateWords.length > 2 &&
        (candidateWords.join(" ").length > 24 || DANGLING_VN_LAST_WORDS.has(candidateWords[candidateWords.length - 1]))
      ) {
        candidateWords.pop();
      }
      return candidateWords.join(" ") || fallback;
    };

    const extractTailPhrase = (raw: string, maxWords = 4, fallback = "KẾT QUẢ"): string => {
      const cleaned = raw.replace(/[.,!?;:"“”()—–-]/g, " ").trim();
      const w = cleaned.split(/\s+/).filter(Boolean);
      if (w.length <= maxWords) return extractShortPhrase(raw, maxWords, fallback);
      const slice = w.slice(Math.max(0, w.length - maxWords)).map((x) => x.toUpperCase());
      while (slice.join(" ").length > 24 && slice.length > 2) {
        slice.shift();
      }
      return slice.join(" ") || fallback;
    };

    const extractNumbers = (raw: string): string[] => {
      const matches = raw.match(
        /\b\d+(?:[.,]\d+)?\s*(?:%|phần\s*trăm|triệu|tỷ|nghìn|ngàn|đồng|đ|k|m|km|phút|giờ|ngày|tuần|tháng|năm|lần|gam|g|mg|miligam|ml|lít|calo|kcal|kg|cân|thìa|lon|ly|quán|người|bước|tầng|lớp)?\b/gi,
      );
      if (!matches) return [];
      const normalized = matches.map((m) =>
        m
          .trim()
          .replace(/\s*phần\s*trăm$/i, "%")
          .toUpperCase(),
      );
      return Array.from(new Set(normalized));
    };

    const sceneAllNums = extractNumbers(activeSceneText);
    const beatNums = extractNumbers(beatCombinedRaw);
    const dynMetricA =
      beatNums[0] ||
      sceneAllNums[0] ||
      (activeAct?.statLeft?.match(/\d+[\w%.,/]*/)?.[0]?.replace(/[:.,;!?]+$/g, "").toUpperCase() ?? "ĐIỂM CHÍNH");
    const dynMetricB =
      beatNums[1] ||
      sceneAllNums.find((n) => n !== dynMetricA) ||
      (activeAct?.statRight?.match(/\d+[\w%.,/]*/)?.[0]?.replace(/[:.,;!?]+$/g, "").toUpperCase() ?? "ĐỐI CHIẾU");

    const isBrokenShortStat = (s?: string) => {
      if (!s) return true;
      const lastW = s.trim().split(/\s+/).pop()?.toUpperCase() || "";
      return DANGLING_VN_LAST_WORDS.has(lastW);
    };
    const safeHeaderStatLeft = !isBrokenShortStat(activeAct?.statLeft)
      ? activeAct!.statLeft
      : sceneAllNums[0] || extractShortPhrase(sceneLines[0]?.text || "", 4, "GÓC NHÌN A");
    const distinctSecondNum = sceneAllNums.find((n) => n !== safeHeaderStatLeft.toUpperCase());
    const safeHeaderStatRight = !isBrokenShortStat(activeAct?.statRight)
      ? activeAct!.statRight
      : distinctSecondNum || extractTailPhrase(sceneLines[1]?.text || sceneLines[0]?.text || "", 4, "GÓC NHÌN B");
    const safeHeaderTitle = !isBrokenShortStat(activeAct?.title)
      ? activeAct!.title
      : extractShortPhrase(sceneLines[0]?.text || "", 5, "PHÂN TÍCH CHI TIẾT");

    const dynLeftLabel = extractShortPhrase(beatSentA, 4, safeHeaderStatLeft.toUpperCase() || "YẾU TỐ 1");
    const dynRightLabel = extractTailPhrase(
      beatSentB !== beatSentA ? beatSentB : safeHeaderStatRight || "",
      4,
      safeHeaderStatRight.toUpperCase() || "YẾU TỐ 2",
    );
    const dynTailLabel = extractTailPhrase(beatSentB, 4, safeHeaderStatRight.toUpperCase() || "TÁC ĐỘNG");
    // Lock dynBanner to the Beat's core takeaway (tail of beatSentA or safeHeaderTitle) so it stays 100% calm & never duplicates dynLeftLabel!
    const candBanner = extractTailPhrase(beatSentA, 5, safeHeaderTitle.slice(0, 28) || "PHÂN TÍCH TRỰC QUAN");
    const dynBanner = candBanner !== dynLeftLabel ? candBanner : safeHeaderTitle.slice(0, 28) || candBanner;

    // Render AI-designed SVG on Beat 0 (`customSvgBeats[0]` or `activeAct.customSvg`), and per-beat `customSvgBeats[visualBeatIdx]` on subsequent beats!
    // Ignore legacy generic fallback scale SVGs (`points="-35,-15 35,-15 0,-55"`) that contained blind 4-word sentence fragments.
    const rawCandidateBeatSvg =
      activeAct?.customSvgBeats?.[visualBeatIdx] ||
      (visualBeatIdx === 0 ? activeAct?.customSvg : undefined);
    const isLegacyGenericFallbackSvg =
      Boolean(rawCandidateBeatSvg) &&
      rawCandidateBeatSvg!.includes('points="-35,-15 35,-15 0,-55"') &&
      rawCandidateBeatSvg!.includes('line x1="-115" y1="-145" x2="115" y2="-175"');
    const aiBeatRawSvg = isLegacyGenericFallbackSvg ? undefined : rawCandidateBeatSvg;
    const cleanAiBeatSvg = aiBeatRawSvg ? sanitizeCustomSvg(aiBeatRawSvg) : "";

    const fullVideoTopicText = `${acts.map((a) => `${a.title ?? ""} ${a.statLeft ?? ""} ${a.statRight ?? ""}`).join(" ")} ${voice.lines
      .slice(0, 12)
      .map((l) => l.text)
      .join(" ")}`.toLowerCase();
    const isFranchiseBobaTopic = /(trà sữa|nhượng quyền)/.test(fullVideoTopicText);

    // Dynamic Content-Adaptive 2D Cartoon Illustrations covering all topics (Health, Science, Finance, Gold, Tech, Tax, Law, Psychology, Business)
    type CenterVisualScene =
      | "ai_beat_svg"
      | "soda_zero_vs_sugar"
      | "brain_taste_signal"
      | "gut_microbiome_lab"
      | "who_safety_gauge"
      | "habit_water_bridge"
      | "dyn_versus_split"
      | "dyn_scale_paradox"
      | "dyn_mechanism_flow"
      | "dyn_audit_scanner"
      | "dyn_calculator_data"
      | "dyn_action_roadmap"
      | "boba_kiosk"
      | "printer_ink"
      | "contract_lock"
      | "market_compare"
      | "conveyor_profit"
      | "cup_cost_layers"
      | "three_stalls"
      | "radar_radius"
      | "scale_balance"
      | "cashflow_burn"
      | "penalty_trap"
      | "night_shutter"
      | "magnifier_audit"
      | "old_shop_survey"
      | "breakeven_calc"
      | "smart_roadmap"
      | "decoy_cups"
      | "clock_brain"
      | "gold_vault_9999"
      | "qwerty_keyboard"
      | "bank_tax_transfer"
      | "diderot_chain";

    // Universal fallback scenes use 100% live text & metrics from the current spoken sentences — ZERO hardcoded boba/franchise labels!
    const UNIVERSAL_DYNAMIC_SCENES: CenterVisualScene[] = [
      "dyn_versus_split",
      "dyn_mechanism_flow",
      "dyn_calculator_data",
      "dyn_scale_paradox",
      "dyn_audit_scanner",
      "dyn_action_roadmap",
    ];

    const FRANCHISE_VISUAL_SCENES: CenterVisualScene[] = [
      "boba_kiosk",
      "printer_ink",
      "contract_lock",
      "market_compare",
      "conveyor_profit",
      "cup_cost_layers",
      "three_stalls",
      "radar_radius",
      "scale_balance",
      "cashflow_burn",
      "penalty_trap",
      "night_shutter",
      "magnifier_audit",
      "old_shop_survey",
      "breakeven_calc",
      "smart_roadmap",
      "decoy_cups",
      "clock_brain",
    ];

    const ACTIVE_FALLBACK_POOL = isFranchiseBobaTopic ? FRANCHISE_VISUAL_SCENES : UNIVERSAL_DYNAMIC_SCENES;

    const matchCandidatesForText = (txt: string): CenterVisualScene[] => {
      const ranked: CenterVisualScene[] = [];
      // 1. Health, Soda, Nutrition & Biomedical Science Visuals
      if (/nước ngọt|lon zero|cola|coca|pepsi|35\s*gam|35g|thìa|ngọt gấp|140\s*calo|vỏ lon|đồ uống ăn kiêng/.test(txt)) {
        ranked.push("soda_zero_vs_sugar");
      }
      if (/lưỡi|thụ thể|bộ não|não nhận|tín hiệu ngọt|lệch pha|chuông báo|thèm đồ ngọt|thèm ngọt|vị giác|miếng bánh/.test(txt)) {
        ranked.push("brain_taste_signal");
      }
      if (/đường ruột|trong ruột|vi sinh|vi khuẩn|đường huyết|tiểu đường|dung nạp|nature|tạp chí cell|cấy vi khuẩn|sữa chua/.test(txt)) {
        ranked.push("gut_microbiome_lab");
      }
      if (/tổ chức y tế|who|ung thư|an toàn|giới hạn|miligam|thể trọng|béo phì|tim mạch|khuyến nghị|quan sát/.test(txt)) {
        ranked.push("who_safety_gauge");
      }
      if (/cầu tạm|nước lọc|trà không đường|quả cam|cai nó|giảm dần|bàn làm việc/.test(txt)) {
        ranked.push("habit_water_bridge");
      }

      // 2. Finance, Gold, Banking, Tax, Tech & Psychology Visuals
      if (/vàng 9999|tiệm vàng|nhẫn vàng|thỏi vàng|nguyên chất|tạp chất|luyện kim/.test(txt)) ranked.push("gold_vault_9999");
      if (/bàn phím|qwerty|máy chữ|gõ phím|kẹt phím|cần gạt/.test(txt)) ranked.push("qwerty_keyboard");
      if (/chuyển khoản|thuế|ngân hàng|sao kê|tài khoản|giao dịch|rửa tiền|sinh trắc học/.test(txt)) ranked.push("bank_tax_transfer");
      if (/diderot|mua 1 món|sắm thêm|tủ đồ|siêu thị|kệ hàng/.test(txt)) ranked.push("diderot_chain");
      if (/máy in|hộp mực|dao cạo|lưỡi dao/.test(txt)) ranked.push("printer_ink");
      if (/chim mồi|bắp nước|size m/.test(txt)) ranked.push("decoy_cups");
      if (/thức khuya|giấc ngủ|ngủ trưa|45 phút|nhịp sinh học/.test(txt)) ranked.push("clock_brain");

      // 3. Franchise / Boba-specific visuals ONLY when the video is actually about Franchise / Boba!
      if (isFranchiseBobaTopic) {
        if (/chợ đầu mối|bên ngoài|tự pha|nhập ngoài|rẻ hơn|gấp đôi|chênh lệch|so sánh/.test(txt)) ranked.push("market_compare");
        if (/hợp đồng|độc quyền|ép mua|trói|ràng buộc|bắt buộc|điều khoản/.test(txt)) ranked.push("contract_lock");
        if (/phạt|cắt cọc|thu hồi|vi phạm|kiểm tra đột xuất|bắt quả tang|cấm/.test(txt)) ranked.push("penalty_trap");
        if (/băng chuyền|tổng công ty|thu lời đều|nguyên liệu|thùng bột|nhập hàng|dây chuyền/.test(txt)) ranked.push("conveyor_profit");
        if (/một ly|tỷ lệ|phần trăm|cấu thành|giá cốt|chiếm tới|chia phần/.test(txt)) ranked.push("cup_cost_layers");
        if (/bán kính|500m|khoảng cách|bảo hộ vùng|cự ly|bản đồ|khu vực/.test(txt)) ranked.push("radar_radius");
        if (/cùng một con phố|mọc lên|sát vách|chia năm xẻ bảy|cạnh tranh|quầy mới|cửa hàng/.test(txt)) ranked.push("three_stalls");
        if (/mặt bằng|chi phí|cán cân|tiền thuê|nhân viên|nặng|đối lập/.test(txt)) ranked.push("scale_balance");
        if (/gồng lỗ|bào mòn|tiền dự phòng|tháng thứ|cạn vốn|hao hụt|mất tiền/.test(txt)) ranked.push("cashflow_burn");
        if (/đóng cửa|sang nhượng|thanh lý|vắng khách|dẹp tiệm|mất trắng|thất bại/.test(txt)) ranked.push("night_shutter");
        if (/quán cũ|đang chạy|ngồi đếm|khảo sát|hỏi thăm|ngày thường|quan sát/.test(txt)) ranked.push("old_shop_survey");
        if (/hòa vốn|bao nhiêu ly|tính toán|con số thực|bảng tính|công thức/.test(txt)) ranked.push("breakeven_calc");
        if (/kiểm tra|soi kỹ|trước khi ký|bảng giá|bộ lọc|thẩm định|xác minh/.test(txt)) ranked.push("magnifier_audit");
        if (/bảo vệ|an toàn|tỉnh táo|nguyên tắc|bước|chủ động|khôn ngoan|bài học|giải pháp/.test(txt)) ranked.push("smart_roadmap");
        if (/trà sữa|khai trương|0 đồng|50 triệu|mở quán|biển hiệu|mồi nhử/.test(txt)) ranked.push("boba_kiosk");
      } else {
        // Universal semantic matching for ALL other topics (Law, Real Estate, Health, Science, Career, Social)
        if (/so sánh|chênh lệch|trong khi|ngược lại|bên kia|phe|thay bằng|tương đương|gấp/.test(txt)) ranked.push("dyn_versus_split");
        if (/nghịch lý|cán cân|đánh đổi|mặt trái|ở giữa|cân bằng|hòa vốn/.test(txt)) ranked.push("dyn_scale_paradox");
        if (/từ .* đến|bước đầu|tiếp theo|dẫn tới|kết quả là|lập tức|đi thẳng|lộ trình/.test(txt)) ranked.push("dyn_mechanism_flow");
        if (/tính|phần trăm|%|con số|tỷ lệ|thống kê|mức|khoảng|năm \d+/.test(txt)) ranked.push("dyn_calculator_data");
        if (/kiểm tra|soi|bóc tách|bằng chứng|nghiên cứu|đối chiếu|xác minh|phát hiện/.test(txt)) ranked.push("dyn_audit_scanner");
        if (/cách|giải pháp|bảo vệ|nguyên tắc|hãy|tốt nhất|lời khuyên|bài học/.test(txt)) ranked.push("dyn_action_roadmap");
      }
      return ranked;
    };

    // Deterministically assign a globally non-repeating sequence of visuals across every beat in the entire video!
    const currentCenterVisual: CenterVisualScene = (() => {
      if (cleanAiBeatSvg) return "ai_beat_svg";
      const history: CenterVisualScene[] = [];
      const usedInCycle = new Set<CenterVisualScene>();

      for (let sIdx = 0; sIdx <= activeSceneIdx; sIdx++) {
        const sId = timings[sIdx]?.id ?? `scene_${sIdx + 1}`;
        const linesOfScene = voice.lines.filter((l) => l.scene === sId);
        const maxBeat =
          sIdx === activeSceneIdx
            ? visualBeatIdx
            : Math.max(0, Math.ceil(linesOfScene.length / sentencesPerBeat) - 1);

        for (let bIdx = 0; bIdx <= maxBeat; bIdx++) {
          if (usedInCycle.size >= Math.max(4, ACTIVE_FALLBACK_POOL.length - 1)) {
            usedInCycle.clear();
          }
          const beatTxt = linesOfScene
            .slice(bIdx * sentencesPerBeat, (bIdx + 1) * sentencesPerBeat)
            .map((l) => l.text)
            .join(" ")
            .toLowerCase();

          const candidates = matchCandidatesForText(beatTxt);
          const recent2 = history.slice(-2);

          // 1. Prefer a keyword-matched scene not in recent 2 beats
          let chosen: CenterVisualScene | undefined =
            candidates.find((c) => !usedInCycle.has(c) && !recent2.includes(c)) ||
            candidates.find((c) => !recent2.includes(c));

          // 2. Otherwise pick the next unused universal dynamic scene
          if (!chosen) {
            const startOffset = (sIdx * 3 + bIdx * 2) % ACTIVE_FALLBACK_POOL.length;
            for (let k = 0; k < ACTIVE_FALLBACK_POOL.length; k++) {
              const cand = ACTIVE_FALLBACK_POOL[(startOffset + k) % ACTIVE_FALLBACK_POOL.length];
              if (!usedInCycle.has(cand) && !recent2.includes(cand)) {
                chosen = cand;
                break;
              }
            }
          }

          const finalChoice = chosen || ACTIVE_FALLBACK_POOL[(history.length * 5) % ACTIVE_FALLBACK_POOL.length];
          history.push(finalChoice);
          usedInCycle.add(finalChoice);
        }
      }

      return history[history.length - 1] || "dyn_versus_split";
    })();

    /** Benches of the cast stay where they are while their owner stands beside them; a seated owner draws their own. */
    const stageSeat = isVehicleCab || boardRun ? undefined : castSeat;
    const tableNow = setPieceNow === "tea_table" || setPieceNow === "meal_table";
    const thirdInRow = trioVisible && !tableNow && stageSeat === "bench" && Boolean(lineBeat?.benches?.includes("third") || effectiveActBeats?.some((b) => b.third && !b.third.hidden && (b.third.pose === "sit_floor" || b.third.pose === "sit_floor_eat")));
    const castBenches =
      stageSeat === "bench"
        ? (lineBeat?.benches ?? []).map((side) => {
            const c = lineBeat?.[side];
            if (c && !c.hidden && (c.pose === "sit_floor" || c.pose === "sit_floor_eat") && !c.enter) return null;
            const back = side === "third" && trioVisible && !thirdInRow;
            const k = back ? 1.62 : 1.75;
            const x = side === "left" ? staticLeftBase : side === "right" ? staticRightBase : trioVisible ? 960 : Math.max(210, staticLeftBase - 310);
            const y = back ? floorY - 30 : floorY - 6;
            return <LongSeat key={side} x1={x - 66 * k} x2={x + 66 * k} y={y} top={y - 47 * k} k={k} />;
          })
        : null;
    return (
      <div style={{position: "absolute", inset: 0, overflow: "hidden", background: `linear-gradient(180deg, ${pal.top} 0%, ${pal.mid} 74%, ${pal.floor} 100%)`}}>
        {/* always the same two wrappers, so the backdrop never remounts when a split starts */}
        <div style={{position: "absolute", left: 0, top: 0, width: splitX, height: lh, overflow: "hidden"}}>
          <div style={{position: "absolute", left: (-lw / 4) * splitK, top: 0, width: lw, height: lh}}>
            {hasAiBg ? <AiBackdrop items={backdrops ?? []} voice={voice} dim={0.22} still={minimalUi} stageFloor={(floorY - 6) / lh} /> : null}
          </div>
        </div>
        {splitSpec && splitK > 0 ? (
          <div style={{position: "absolute", left: splitX, top: 0, width: lw / 2, height: lh, overflow: "hidden"}}>
            <div style={{position: "absolute", left: -lw / 4, top: 0, width: lw, height: lh}}>
              <DrawnScene spec={splitSpec} />
            </div>
            <div style={{position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 82%, rgba(0,0,0,0.45) 100%)"}} />
          </div>
        ) : null}
        <svg
          width={lw}
          height={lh}
          textRendering="geometricPrecision"
          shapeRendering="geometricPrecision"
          style={{position: "absolute", left: 0, top: 0}}
        >
          {/* Subtle Widescreen Spotlight & Studio Floor */}
          {hasAiBg ? null : <polygon points={`780,128 1140,128 1430,${floorY} 490,${floorY}`} fill={pal.glow} />}
          <rect x={0} y={floorY} width={lw} height={lh - floorY} fill={pal.floor} opacity={drawnBg ? 0 : hasAiBg ? 0.45 : 1} />
          {minimalUi ? null : <line x1={0} y1={floorY} x2={lw} y2={floorY} stroke={pal.line} strokeWidth={5} />}
          {drawnBg ? null : <line x1={120} y1={floorY + 26} x2={lw - 120} y2={floorY + 26} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />}

          {/* Clean Original Top Widescreen Chapter Header Bar */}
          <g transform={`translate(${lw / 2}, 72)`} style={{display: minimalUi ? "none" : undefined}}>
            <rect
              x={-870}
              y={-52}
              width={1740}
              height={104}
              rx={22}
              fill="rgba(9, 21, 38, 0.9)"
              stroke="rgba(255, 214, 10, 0.5)"
              strokeWidth={3}
            />
            {/* Left Stat Pill */}
            <g transform="translate(-635, 2)">
              <rect x={-195} y={-24} width={390} height={48} rx={14} fill="#1E293B" stroke="#38BDF8" strokeWidth={2.5} />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
                {...fitSvgText(safeHeaderStatLeft, 390, 17, 28)}
                fontWeight={800}
                fill="#38BDF8"
              >
                {safeHeaderStatLeft}
              </text>
            </g>

            {/* Center Chapter Badge + Headline + Progress */}
            <rect x={-badgeW / 2} y={-44} width={badgeW} height={28} rx={14} fill="#FFD60A" />
            <text
              x={0}
              y={-25}
              textAnchor="middle"
              fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
              {...fitSvgText(badgeText, badgeW, 14.5, 24)}
              fontWeight={900}
              fill="#0F172A"
            >
              {badgeText}
            </text>
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
              {...fitSvgText(safeHeaderTitle, 820, 26, 24)}
              fontWeight={900}
              fill="#FFFFFF"
            >
              {safeHeaderTitle}
            </text>
            <rect x={-230} y={29} width={460} height={10} rx={5} fill="#1E293B" />
            <rect x={-230} y={29} width={(460 * barPct) / 100} height={10} rx={5} fill="#22C55E" />

            {/* Right Stat Pill */}
            <g transform="translate(635, 2)">
              <rect x={-195} y={-24} width={390} height={48} rx={14} fill="#1E293B" stroke="#FFD60A" strokeWidth={2.5} />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
                {...fitSvgText(safeHeaderStatRight, 390, 17, 28)}
                fontWeight={800}
                fill="#FFD60A"
              >
                {safeHeaderStatRight}
              </text>
            </g>
          </g>

          {/* =========================================================================================
              CENTER VISUAL STAGE (x = 960, y = 520)
              Anchored at exact integer pixels with smooth opacity fade per Beat — ZERO text jitter!
             ========================================================================================= */}
          <g transform={`translate(${Math.round(lw / 2)}, 520)`} opacity={beatFadeOpacity} style={{display: minimalUi ? "none" : undefined}}>
            {currentCenterVisual === "ai_beat_svg" && cleanAiBeatSvg && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                <g transform="translate(0, 108) scale(1.12)">
                  <g dangerouslySetInnerHTML={{__html: cleanAiBeatSvg}} />
                </g>
                <rect x={-255} y={114} width={510} height={46} rx={12} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={142} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "soda_zero_vs_sugar" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Left: Sleek Matte Black Zero-Calorie Soda Can + Fizzy Bubbles */}
                <g transform="translate(-155, -22)">
                  <rect x={-122} y={-135} width={244} height={210} rx={20} fill="#1E293B" stroke="#22C55E" strokeWidth={3.5} />
                  {/* Fizzy Carbonation Bubbles */}
                  {[-18, 4, 22].map((bx, idx) => (
                    <circle
                      key={bx}
                      cx={bx}
                      cy={-105 - (((f + idx * 9) * 0.4) % 16)}
                      r={4.5 - idx * 0.6}
                      fill="#BAE6FD"
                      stroke="#111827"
                      strokeWidth={2}
                    />
                  ))}
                  {/* Aluminum Can Body */}
                  <rect x={-44} y={-92} width={88} height={116} rx={14} fill="#090F1D" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-40} y={-96} width={80} height={12} rx={5} fill="#CBD5E1" stroke="#111827" strokeWidth={2.5} />
                  <rect x={-44} y={-52} width={88} height={36} fill="#EF4444" stroke="#111827" strokeWidth={2.8} />
                  <text x={0} y={-28} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={19} fontWeight={900} fill="#FFFFFF">
                    ZERO
                  </text>
                  <rect x={-106} y={32} width={212} height={34} rx={9} fill="#22C55E" />
                  <text x={0} y={54} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 212, 12.5, 24)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>

                {/* Center VS Lightning Badge */}
                <circle cx={0} cy={-22} r={26} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
                <text x={0} y={-14} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={17} fontWeight={900} fill="#0F172A">
                  VS
                </text>

                {/* Right: Sugar Cubes / Sweetener Potency Meter */}
                <g transform="translate(155, -22)">
                  <rect x={-122} y={-135} width={244} height={210} rx={20} fill="#1E293B" stroke="#F43F5E" strokeWidth={3.5} />
                  {/* Stacked White Sugar Cubes + Crimson Regular Can */}
                  <rect x={-86} y={-88} width={66} height={96} rx={12} fill="#DC2626" stroke="#111827" strokeWidth={3} />
                  <rect x={-82} y={-92} width={58} height={10} rx={4} fill="#E2E8F0" stroke="#111827" strokeWidth={2} />
                  <text x={-53} y={-34} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900} fill="#FEF08A">
                    COLA
                  </text>
                  {[0, 1, 2].map((row) =>
                    [0, 1].map((col) => (
                      <rect
                        key={`${row}_${col}`}
                        x={6 + col * 36}
                        y={-78 + row * 28}
                        width={30}
                        height={22}
                        rx={4}
                        fill="#F8FAFC"
                        stroke="#111827"
                        strokeWidth={2.5}
                      />
                    )),
                  )}
                  <rect x={-96} y={-124} width={192} height={30} rx={8} fill="#7F1D1D" stroke="#FCA5A5" strokeWidth={2} />
                  <text x={0} y={-104} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "NGỌT ĐẬM", 192, 13, 20)} fontWeight={900} fill="#FEF08A">
                    {dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "NGỌT ĐẬM"}
                  </text>
                  <rect x={-106} y={32} width={212} height={34} rx={9} fill="#F43F5E" />
                  <text x={0} y={54} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 212, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {dynRightLabel}
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "brain_taste_signal" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#A855F7" strokeWidth={3.5} />
                {/* Left: Sweet Taste Receptor on Tongue */}
                <g transform="translate(-170, -25)">
                  <rect x={-115} y={-125} width={230} height={198} rx={20} fill="#1E293B" stroke="#FB7185" strokeWidth={3.5} />
                  <path d="M -58 -35 Q 0 -62 58 -35 Q 52 18 0 24 Q -52 18 -58 -35 Z" fill="#FB7185" stroke="#111827" strokeWidth={3.5} />
                  <line x1={0} y1={-45} x2={0} y2={6} stroke="#BE123C" strokeWidth={3.5} strokeLinecap="round" />
                  {/* Sparkling Sweet Molecules */}
                  {[-32, 0, 32].map((sx, idx) => (
                    <circle
                      key={sx}
                      cx={sx}
                      cy={-72 + Math.sin(f * 0.14 + idx) * 5}
                      r={8}
                      fill="#FACC15"
                      stroke="#111827"
                      strokeWidth={2.5}
                    />
                  ))}
                  <rect x={-100} y={32} width={200} height={32} rx={8} fill="#FB7185" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 200, 12, 22)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>

                {/* Animated Neural Signal Wave */}
                <g transform="translate(0, -35)">
                  <polyline
                    points="-45,0 -22,-18 -4,16 14,-16 32,0"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polygon points="30,-10 48,0 30,10" fill="#FACC15" />
                </g>

                {/* Right: Brain Expectation vs 0-Calorie Mismatch */}
                <g transform="translate(170, -25)">
                  <rect x={-115} y={-125} width={230} height={198} rx={20} fill="#1E293B" stroke="#A855F7" strokeWidth={3.5} />
                  {/* Stylized 2D Brain Lobes */}
                  <circle cx={-22} cy={-48} r={32} fill="#C084FC" stroke="#111827" strokeWidth={3.2} />
                  <circle cx={22} cy={-48} r={32} fill="#A855F7" stroke="#111827" strokeWidth={3.2} />
                  <circle cx={0} cy={-64} r={28} fill="#D8B4FE" stroke="#111827" strokeWidth={3} />
                  <path d="M -18 -50 Q 0 -36 18 -50" fill="none" stroke="#111827" strokeWidth={3} strokeLinecap="round" />
                  <rect x={-84} y={-114} width={168} height={28} rx={8} fill="#FACC15" stroke="#111827" strokeWidth={2} />
                  <text x={0} y={-95} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("LỆCH PHA NĂNG LƯỢNG", 168, 11.5, 22)} fontWeight={900} fill="#0F172A">
                    LỆCH PHA NĂNG LƯỢNG
                  </text>
                  <rect x={-100} y={32} width={200} height={32} rx={8} fill="#A855F7" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 200, 12, 22)} fontWeight={900} fill="#FFFFFF">
                    {dynRightLabel}
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "gut_microbiome_lab" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#22C55E" strokeWidth={3.5} />
                {/* Left: Petri Dish / Gut Microbiome Ecosystem */}
                <g transform="translate(-155, -22)">
                  <rect x={-122} y={-132} width={244} height={206} rx={20} fill="#1E293B" stroke="#22C55E" strokeWidth={3.5} />
                  <circle cx={0} cy={-44} r={64} fill="#0F172A" stroke="#38BDF8" strokeWidth={4} />
                  <circle cx={0} cy={-44} r={52} fill="rgba(34, 197, 94, 0.14)" stroke="#22C55E" strokeWidth={2} strokeDasharray="6 4" />
                  {/* Animated Microbiome Rods & Cocci */}
                  <rect x={-32} y={-64} width={26} height={11} rx={5.5} transform={`rotate(${20 + Math.sin(f * 0.1) * 8} -19 -58)`} fill="#22C55E" stroke="#111827" strokeWidth={2} />
                  <rect x={8} y={-36} width={28} height={11} rx={5.5} transform={`rotate(${-25 + Math.cos(f * 0.1) * 8} 22 -30)`} fill="#F43F5E" stroke="#111827" strokeWidth={2} />
                  <circle cx={-16} cy={-26} r={9} fill="#FACC15" stroke="#111827" strokeWidth={2} />
                  <circle cx={20} cy={-62} r={8} fill="#38BDF8" stroke="#111827" strokeWidth={2} />
                  <rect x={-106} y={32} width={212} height={32} rx={8} fill="#22C55E" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 212, 12, 24)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>

                {/* Right: Blood Glucose / Clinical Trial Response Chart */}
                <g transform="translate(155, -22)">
                  <rect x={-122} y={-132} width={244} height={206} rx={20} fill="#1E293B" stroke="#F97316" strokeWidth={3.5} />
                  <rect x={-98} y={-114} width={196} height={30} rx={8} fill="#0F172A" stroke="#FACC15" strokeWidth={2} />
                  <text x={0} y={-94} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "ĐƯỜNG HUYẾT", 196, 12.5, 22)} fontWeight={900} fill="#FACC15">
                    {dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "ĐƯỜNG HUYẾT"}
                  </text>
                  {/* Grid + Rising Glucose Curve */}
                  <line x1={-88} y1={12} x2={88} y2={12} stroke="#475569" strokeWidth={3} />
                  <line x1={-88} y1={-68} x2={-88} y2={12} stroke="#475569" strokeWidth={3} />
                  <polyline points="-80,4 -35,-12 12,-8 52,-46 82,-62" fill="none" stroke="#F43F5E" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points="-80,4 -35,0 12,-4 52,-6 82,-8" fill="none" stroke="#38BDF8" strokeWidth={4} strokeDasharray="6 4" strokeLinecap="round" />
                  <circle cx={82} cy={-62} r={8} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                  <rect x={-106} y={32} width={212} height={32} rx={8} fill="#F97316" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 212, 12, 24)} fontWeight={900} fill="#0F172A">
                    {dynRightLabel}
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#38BDF8" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "who_safety_gauge" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Left: Safety Threshold / Risk Semicircle Gauge */}
                <g transform="translate(-155, -20)">
                  <rect x={-122} y={-132} width={244} height={204} rx={20} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  <path d="M -78 -8 A 78 78 0 0 1 78 -8" fill="none" stroke="#334155" strokeWidth={18} strokeLinecap="round" />
                  <path d="M -78 -8 A 78 78 0 0 1 0 -86" fill="none" stroke="#22C55E" strokeWidth={18} strokeLinecap="round" />
                  <path d="M 0 -86 A 78 78 0 0 1 78 -8" fill="none" stroke="#EF4444" strokeWidth={18} strokeLinecap="round" />
                  <g transform={`translate(0, -8) rotate(${18 + Math.sin(f * 0.08) * 14})`}>
                    <line x1={0} y1={0} x2={0} y2={-62} stroke="#FACC15" strokeWidth={6} strokeLinecap="round" />
                    <circle cx={0} cy={0} r={10} fill="#FFFFFF" stroke="#111827" strokeWidth={3} />
                  </g>
                  <text x={0} y={20} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "KHUYẾN NGHỊ", 190, 15, 20)} fontWeight={900} fill="#FACC15">
                    {dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "KHUYẾN NGHỊ"}
                  </text>
                  <rect x={-106} y={32} width={212} height={32} rx={8} fill="#38BDF8" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 212, 12, 24)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>

                {/* Right: Scientific Report Clipboard */}
                <g transform="translate(155, -20)">
                  <rect x={-122} y={-132} width={244} height={204} rx={20} fill="#1E293B" stroke="#FACC15" strokeWidth={3.5} />
                  <rect x={-88} y={-110} width={176} height={126} rx={12} fill="#F8FAFC" stroke="#111827" strokeWidth={3} />
                  <rect x={-38} y={-120} width={76} height={18} rx={6} fill="#64748B" stroke="#111827" strokeWidth={2.5} />
                  <rect x={-72} y={-90} width={144} height={24} rx={6} fill="#EF4444" />
                  <text x={0} y={-73} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricB !== "ĐỐI CHIẾU" ? dynMetricB : "DỮ LIỆU Y TẾ", 144, 11.5, 18)} fontWeight={900} fill="#FFFFFF">
                    {dynMetricB !== "ĐỐI CHIẾU" ? dynMetricB : "DỮ LIỆU Y TẾ"}
                  </text>
                  <line x1={-68} y1={-50} x2={68} y2={-50} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
                  <line x1={-68} y1={-30} x2={52} y2={-30} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
                  <line x1={-68} y1={-10} x2={62} y2={-10} stroke="#0284C7" strokeWidth={5} strokeLinecap="round" />
                  <rect x={-106} y={32} width={212} height={32} rx={8} fill="#FACC15" />
                  <text x={0} y={53} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 212, 12, 24)} fontWeight={900} fill="#0F172A">
                    {dynRightLabel}
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#EF4444" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#FFFFFF">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "habit_water_bridge" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#22C55E" strokeWidth={3.5} />
                {/* 3 Stepping Stones: Sugary Soda -> Zero Bridge -> Pure Water & Fresh Fruit */}
                <g transform="translate(-198, -22)">
                  <rect x={-92} y={-115} width={184} height={185} rx={18} fill="#1E293B" stroke="#EF4444" strokeWidth={3.5} />
                  <rect x={-26} y={-82} width={52} height={74} rx={10} fill="#DC2626" stroke="#111827" strokeWidth={3} />
                  <rect x={-22} y={-86} width={44} height={9} rx={4} fill="#E2E8F0" stroke="#111827" strokeWidth={2} />
                  <text x={0} y={-40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={12} fontWeight={900} fill="#FEF08A">
                    ĐƯỜNG
                  </text>
                  <rect x={-80} y={18} width={160} height={34} rx={8} fill="#EF4444" />
                  <text x={0} y={40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("GIẢM DẦN", 160, 12, 18)} fontWeight={900} fill="#FFFFFF">
                    GIẢM DẦN
                  </text>
                </g>

                <polygon points="-92,-28 -74,-38 -74,-18" fill="#FACC15" transform="scale(-1, 1) translate(-166, 0)" />

                <g transform="translate(0, -22)">
                  <rect x={-92} y={-115} width={184} height={185} rx={18} fill="#1E293B" stroke="#FACC15" strokeWidth={3.5} />
                  <rect x={-26} y={-82} width={52} height={74} rx={10} fill="#0F172A" stroke="#111827" strokeWidth={3} />
                  <rect x={-26} y={-54} width={52} height={22} fill="#EF4444" />
                  <text x={0} y={-39} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={11.5} fontWeight={900} fill="#FFFFFF">
                    ZERO
                  </text>
                  <rect x={-80} y={18} width={160} height={34} rx={8} fill="#FACC15" />
                  <text x={0} y={40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CẦU TẠM", 160, 12, 18)} fontWeight={900} fill="#0F172A">
                    CẦU TẠM
                  </text>
                </g>

                <g transform="translate(198, -22)">
                  <rect x={-92} y={-115} width={184} height={185} rx={18} fill="#1E293B" stroke="#22C55E" strokeWidth={3.5} />
                  {/* Pure Water Bottle + Fresh Orange */}
                  <rect x={-36} y={-76} width={38} height={68} rx={9} fill="#BAE6FD" stroke="#111827" strokeWidth={2.8} />
                  <rect x={-27} y={-86} width={20} height={10} rx={3} fill="#0284C7" stroke="#111827" strokeWidth={2.2} />
                  <circle cx={26} cy={-28} r={22} fill="#FB923C" stroke="#111827" strokeWidth={2.8} />
                  <ellipse cx={32} cy={-52} rx={9} ry={5} transform="rotate(-25 32 -52)" fill="#22C55E" stroke="#111827" strokeWidth={2} />
                  <rect x={-80} y={18} width={160} height={34} rx={8} fill="#22C55E" />
                  <text x={0} y={40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("NƯỚC LỌC · TỰ NHIÊN", 160, 11.5, 20)} fontWeight={900} fill="#0F172A">
                    NƯỚC LỌC · TỰ NHIÊN
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#22C55E" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_versus_split" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Left Dynamic Aspect Card */}
                <g transform="translate(-158, -22)">
                  <rect x={-124} y={-130} width={248} height={202} rx={20} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  <polygon points="-104,-108 104,-108 114,-72 -114,-72" fill="#0284C7" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-85} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(safeHeaderStatLeft || "GÓC NHÌN A", 208, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {safeHeaderStatLeft || "GÓC NHÌN A"}
                  </text>
                  <rect x={-96} y={-48} width={192} height={64} rx={12} fill="#0F172A" stroke="#38BDF8" strokeWidth={2.5} />
                  <text x={0} y={-9} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA, 184, 18, 22)} fontWeight={900} fill="#38BDF8">
                    {dynMetricA}
                  </text>
                  <rect x={-108} y={28} width={216} height={34} rx={9} fill="#38BDF8" />
                  <text x={0} y={50} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 216, 12.5, 24)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>

                <circle cx={0} cy={-22} r={26} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
                <text x={0} y={-14} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={17} fontWeight={900} fill="#0F172A">
                  VS
                </text>

                {/* Right Dynamic Aspect Card */}
                <g transform="translate(158, -22)">
                  <rect x={-124} y={-130} width={248} height={202} rx={20} fill="#1E293B" stroke="#F43F5E" strokeWidth={3.5} />
                  <polygon points="-104,-108 104,-108 114,-72 -114,-72" fill="#EF4444" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-85} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(safeHeaderStatRight || "GÓC NHÌN B", 208, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {safeHeaderStatRight || "GÓC NHÌN B"}
                  </text>
                  <rect x={-96} y={-48} width={192} height={64} rx={12} fill="#7F1D1D" stroke="#F87171" strokeWidth={2.5} />
                  <text x={0} y={-9} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricB, 184, 18, 22)} fontWeight={900} fill="#FEF08A">
                    {dynMetricB}
                  </text>
                  <rect x={-108} y={28} width={216} height={34} rx={9} fill="#F43F5E" />
                  <text x={0} y={50} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 216, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {dynRightLabel}
                  </text>
                </g>

                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_scale_paradox" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* 2D Balance Pedestal */}
                <polygon points="0,-58 38,84 -38,84" fill="#64748B" stroke="#111827" strokeWidth={3.5} />
                <rect x={-110} y={84} width={220} height={18} rx={9} fill="#475569" stroke="#111827" strokeWidth={3} />
                {/* Tilted Scale Beam with Upright Horizontal Gravity-Hung Pans (Crisp Zero-Jitter Text!) */}
                <line x1={-184} y1={-84} x2={184} y2={-32} stroke="#FACC15" strokeWidth={9} strokeLinecap="round" />
                <circle cx={0} cy={-58} r={11} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                {/* Left Pan (Higher, Upright Horizontal) */}
                <g transform="translate(-184, -84)">
                  <line x1={0} y1={0} x2={-36} y2={44} stroke="#94A3B8" strokeWidth={3} />
                  <line x1={0} y1={0} x2={36} y2={44} stroke="#94A3B8" strokeWidth={3} />
                  <rect x={-104} y={44} width={208} height={46} rx={11} fill="#22C55E" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={73} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 204, 12.5, 24)} fontWeight={900} fill="#0F172A">
                    {dynLeftLabel}
                  </text>
                </g>
                {/* Right Pan (Lower, Upright Horizontal) */}
                <g transform="translate(184, -32)">
                  <line x1={0} y1={0} x2={-38} y2={44} stroke="#94A3B8" strokeWidth={3} />
                  <line x1={0} y1={0} x2={38} y2={44} stroke="#94A3B8" strokeWidth={3} />
                  <rect x={-108} y={44} width={216} height={48} rx={11} fill="#EF4444" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={74} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 210, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {dynRightLabel}
                  </text>
                </g>
                <rect x={-255} y={114} width={510} height={46} rx={12} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={142} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_mechanism_flow" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {[
                  {dx: -200, step: "BƯỚC 1", label: dynLeftLabel, c: "#38BDF8"},
                  {dx: 0, step: "CƠ CHẾ", label: dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : (safeHeaderStatLeft || "TÁC ĐỘNG"), c: "#FACC15"},
                  {dx: 200, step: "HỆ QUẢ", label: dynTailLabel, c: "#F43F5E"},
                ].map((node, idx) => (
                  <g key={node.step} transform={`translate(${node.dx}, -25)`}>
                    <rect x={-86} y={-108} width={172} height={182} rx={18} fill="#1E293B" stroke={node.c} strokeWidth={3.5} />
                    <circle cx={0} cy={-52} r={28} fill="rgba(15, 23, 42, 0.9)" stroke={node.c} strokeWidth={3.5} />
                    <text x={0} y={-44} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={20} fontWeight={900} fill={node.c}>
                      {`0${idx + 1}`}
                    </text>
                    <rect x={-78} y={6} width={156} height={44} rx={10} fill={node.c} />
                    <text x={0} y={33} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(node.label, 152, 12, 22)} fontWeight={900} fill={idx === 2 ? "#FFFFFF" : "#0F172A"}>
                      {node.label}
                    </text>
                  </g>
                ))}
                {/* Connecting Flow Arrows */}
                {[-100, 100].map((ax) => (
                  <g key={ax} transform={`translate(${ax + Math.sin(f * 0.14) * 4}, -25)`}>
                    <line x1={-12} y1={0} x2={8} y2={0} stroke="#FACC15" strokeWidth={6} strokeLinecap="round" />
                    <polygon points="6,-10 20,0 6,10" fill="#FACC15" />
                  </g>
                ))}
                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#38BDF8" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_audit_scanner" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#22C55E" strokeWidth={3.5} />
                {[
                  {dx: -198, tag: dynLeftLabel, sub: safeHeaderStatLeft || "Dữ kiện 1", color: "#38BDF8", kind: 0},
                  {dx: 0, tag: dynMetricA !== "ĐIỂM CHÍNH" ? dynMetricA : "ĐỐI CHIẾU", sub: "Phân tích thực tế", color: "#FACC15", kind: 1},
                  {dx: 198, tag: dynRightLabel, sub: safeHeaderStatRight || "Dữ kiện 2", color: "#22C55E", kind: 2},
                ].map((card) => (
                  <g key={card.dx} transform={`translate(${card.dx}, -25)`}>
                    <rect x={-88} y={-108} width={176} height={184} rx={18} fill="#1E293B" stroke={card.color} strokeWidth={3.5} />
                    {/* Clean 2D Geometric Emblem */}
                    {card.kind === 0 ? (
                      <g transform="translate(0, -52)">
                        <rect x={-28} y={-20} width={56} height={40} rx={6} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
                        <line x1={-16} y1={-8} x2={16} y2={-8} stroke="#38BDF8" strokeWidth={4} strokeLinecap="round" />
                        <line x1={-16} y1={6} x2={8} y2={6} stroke="#FACC15" strokeWidth={4} strokeLinecap="round" />
                      </g>
                    ) : card.kind === 1 ? (
                      <g transform="translate(0, -52)">
                        <rect x={-22} y={-4} width={11} height={24} rx={2} fill="#38BDF8" />
                        <rect x={-5} y={-14} width={11} height={34} rx={2} fill="#FACC15" />
                        <rect x={12} y={-24} width={11} height={44} rx={2} fill="#22C55E" />
                      </g>
                    ) : (
                      <g transform="translate(0, -52)">
                        <circle cx={0} cy={0} r={22} fill="rgba(34,197,94,0.2)" stroke="#22C55E" strokeWidth={3.5} />
                        <polyline points="-10,1 -2,9 11,-8" fill="none" stroke="#22C55E" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                    )}
                    <rect x={-78} y={0} width={156} height={36} rx={9} fill={card.color} />
                    <text x={0} y={23} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(card.tag, 152, 12, 22)} fontWeight={900} fill="#0F172A">
                      {card.tag}
                    </text>
                    <text x={0} y={56} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(card.sub, 162, 11.5, 22)} fontWeight={700} fill="#CBD5E1">
                      {card.sub}
                    </text>
                  </g>
                ))}
                <g transform={`translate(${Math.sin(f * 0.055) * 165}, -76)`}>
                  <circle cx={0} cy={0} r={30} fill="rgba(56, 189, 248, 0.22)" stroke="#38BDF8" strokeWidth={5.5} />
                  <line x1={21} y1={21} x2={42} y2={42} stroke="#FACC15" strokeWidth={9} strokeLinecap="round" />
                </g>
                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#22C55E" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_calculator_data" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Left: 2D Data Meter & Animated Columns */}
                <g transform="translate(-152, -22)">
                  <rect x={-112} y={-125} width={224} height={198} rx={20} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  <rect x={-92} y={-102} width={184} height={46} rx={10} fill="#0F172A" stroke="#22C55E" strokeWidth={2.5} />
                  <text x={0} y={-73} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA, 178, 17.5, 20)} fontWeight={900} fill="#22C55E">
                    {dynMetricA}
                  </text>
                  {[-56, -18, 20, 58].map((bx, idx) => {
                    const colH = 38 + idx * 18;
                    return (
                      <rect
                        key={bx}
                        x={bx - 13}
                        y={52 - colH}
                        width={26}
                        height={colH}
                        rx={5}
                        fill={idx === 3 ? "#F43F5E" : idx === 2 ? "#FACC15" : "#38BDF8"}
                        stroke="#111827"
                        strokeWidth={2.2}
                      />
                    );
                  })}
                </g>
                {/* Right: Two Dynamic Insight Cards */}
                <g transform="translate(136, -22)">
                  <rect x={-130} y={-120} width={260} height={86} rx={14} fill="#0F172A" stroke="#38BDF8" strokeWidth={3} />
                  <text x={0} y={-88} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(safeHeaderStatLeft || "THÔNG SỐ A", 244, 12, 24)} fontWeight={900} fill="#38BDF8">
                    {safeHeaderStatLeft || "THÔNG SỐ A"}
                  </text>
                  <text x={0} y={-54} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 244, 15.5, 24)} fontWeight={900} fill="#FFFFFF">
                    {dynLeftLabel}
                  </text>
                  <rect x={-130} y={-14} width={260} height={86} rx={14} fill="#065F46" stroke="#22C55E" strokeWidth={3} />
                  <text x={0} y={18} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(safeHeaderStatRight || "THÔNG SỐ B", 244, 12, 24)} fontWeight={900} fill="#86EFAC">
                    {safeHeaderStatRight || "THÔNG SỐ B"}
                  </text>
                  <text x={0} y={52} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 244, 15.5, 24)} fontWeight={900} fill="#FEF08A">
                    {dynRightLabel}
                  </text>
                </g>
                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "dyn_action_roadmap" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {[
                  {x: -195, y: 12, w: 176, h: 86, head: "ĐIỂM 1", sub: dynLeftLabel, c: "#38BDF8"},
                  {x: 0, y: -18, w: 176, h: 126, head: "ĐIỂM 2", sub: dynRightLabel, c: "#FACC15"},
                  {x: 195, y: -48, w: 176, h: 166, head: "CHỐT LẠI", sub: dynTailLabel, c: "#22C55E"},
                ].map((st) => (
                  <g key={st.head} transform={`translate(${st.x}, ${st.y})`}>
                    <rect x={-st.w / 2} y={-st.h / 2} width={st.w} height={st.h} rx={14} fill="#1E293B" stroke={st.c} strokeWidth={3.5} />
                    <rect x={-st.w / 2 + 10} y={-st.h / 2 + 10} width={st.w - 20} height={30} rx={8} fill={st.c} />
                    <text x={0} y={-st.h / 2 + 30} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(st.head, st.w - 20, 12, 18)} fontWeight={900} fill="#0F172A">
                      {st.head}
                    </text>
                    <text x={0} y={18} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(st.sub, st.w - 18, 12, 22)} fontWeight={800} fill="#F8FAFC">
                      {st.sub}
                    </text>
                  </g>
                ))}
                <rect x={-255} y={102} width={510} height={48} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                <text x={0} y={132} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "gold_vault_9999" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Stacked 2D Gold Bullion Bars & Purity Assay Meter */}
                <g transform="translate(-145, -15)">
                  <polygon points="-112,35 112,35 90,-20 -90,-20" fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
                  <polygon points="-84,-22 84,-22 66,-72 -66,-72" fill="#FDE047" stroke="#111827" strokeWidth={3.5} />
                  <text x={0} y={-38} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={19} fontWeight={900} fill="#0F172A">
                    999.9
                  </text>
                  <text x={0} y={15} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 180, 12.5, 22)} fontWeight={900} fill="#78350F">
                    {dynLeftLabel}
                  </text>
                </g>
                <g transform="translate(145, -15)">
                  <rect x={-122} y={-105} width={244} height={175} rx={18} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  <text x={0} y={-52} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynMetricA !== "MẤU CHỐT" ? dynMetricA : "99.99%", 224, 22, 22)} fontWeight={900} fill="#FACC15">
                    {dynMetricA !== "MẤU CHỐT" ? dynMetricA : "99.99%"}
                  </text>
                  <text x={0} y={-12} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 224, 13, 24)} fontWeight={800} fill="#E2E8F0">
                    {dynRightLabel}
                  </text>
                  <rect x={-96} y={14} width={192} height={34} rx={8} fill="#22C55E" />
                  <text x={0} y={36} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CHUẨN QUỐC TẾ", 192, 12, 24)} fontWeight={900} fill="#0F172A">
                    CHUẨN QUỐC TẾ
                  </text>
                </g>
                <rect x={-255} y={96} width={510} height={48} rx={14} fill="#FACC15" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "qwerty_keyboard" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* 2D Mechanical Keyboard Keycaps */}
                <rect x={-255} y={-135} width={510} height={195} rx={18} fill="#1E293B" stroke="#94A3B8" strokeWidth={3.5} />
                {["Q", "W", "E", "R", "T", "Y"].map((k, idx) => (
                  <g key={k} transform={`translate(${-195 + idx * 78}, ${-75 + (idx % 2 === 0 ? -2 : 2)})`}>
                    <rect x={-30} y={-28} width={60} height={56} rx={10} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                    <text x={0} y={8} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={900} fill="#0F172A">
                      {k}
                    </text>
                  </g>
                ))}
                <rect x={-215} y={-4} width={430} height={42} rx={10} fill="#38BDF8" stroke="#111827" strokeWidth={3} />
                <text x={0} y={22} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(`${dynLeftLabel} · ${dynRightLabel}`, 430, 13, 26)} fontWeight={900} fill="#0F172A">
                  {dynLeftLabel} · {dynRightLabel}
                </text>
                <rect x={-255} y={96} width={510} height={48} rx={14} fill="#FACC15" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "bank_tax_transfer" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Left: Banking App Transfer Screen */}
                <g transform="translate(-155, -20)">
                  <rect x={-105} y={-115} width={210} height={205} rx={20} fill="#1E293B" stroke="#38BDF8" strokeWidth={4} />
                  <rect x={-90} y={-82} width={180} height={42} rx={8} fill="#065F46" />
                  <text x={0} y={-56} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(`+${dynMetricA !== "MẤU CHỐT" ? dynMetricA : "CHUYỂN KHOẢN"}`, 180, 12.5, 22)} fontWeight={900} fill="#34D399">
                    +{dynMetricA !== "MẤU CHỐT" ? dynMetricA : "CHUYỂN KHOẢN"}
                  </text>
                  <text x={0} y={6} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 195, 12.5, 22)} fontWeight={800} fill="#E2E8F0">
                    {dynLeftLabel}
                  </text>
                </g>
                {/* Animated Transfer Arrow */}
                <g transform={`translate(${Math.sin(f * 0.1) * 6}, -20)`}>
                  <line x1={-25} y1={0} x2={25} y2={0} stroke="#FACC15" strokeWidth={7} strokeLinecap="round" />
                  <polygon points="18,-14 40,0 18,14" fill="#FACC15" />
                </g>
                {/* Right: Tax / Audit Radar */}
                <g transform="translate(155, -20)">
                  <rect x={-115} y={-115} width={230} height={205} rx={20} fill="#1E293B" stroke="#F43F5E" strokeWidth={4} />
                  <circle cx={0} cy={-35} r={42} fill="rgba(244,63,94,0.2)" stroke="#F43F5E" strokeWidth={3.5} />
                  <text x={0} y={-28} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("SAO KÊ", 78, 15, 14)} fontWeight={900} fill="#FACC15">
                    SAO KÊ
                  </text>
                  <text x={0} y={42} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynRightLabel, 210, 12.5, 22)} fontWeight={800} fill="#FFFFFF">
                    {dynRightLabel}
                  </text>
                </g>
                <rect x={-255} y={96} width={510} height={48} rx={14} fill="#FACC15" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "diderot_chain" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#A855F7" strokeWidth={3.5} />
                {[
                  {dx: -195, icon: "🧥", tag: dynLeftLabel, c: "#38BDF8"},
                  {dx: 0, icon: "👟", tag: "MUA KÈM THÊM", c: "#FACC15"},
                  {dx: 195, icon: "💸", tag: dynRightLabel, c: "#F43F5E"},
                ].map((item, idx) => (
                  <g key={idx} transform={`translate(${item.dx}, -25)`}>
                    <rect x={-88} y={-95} width={176} height={170} rx={18} fill="#1E293B" stroke={item.c} strokeWidth={3.5} />
                    <text x={0} y={-18} textAnchor="middle" fontSize={46}>
                      {item.icon}
                    </text>
                    <rect x={-80} y={18} width={160} height={38} rx={9} fill={item.c} />
                    <text x={0} y={42} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(item.tag, 160, 11.5, 22)} fontWeight={900} fill="#0F172A">
                      {item.tag}
                    </text>
                  </g>
                ))}
                <rect x={-255} y={96} width={510} height={48} rx={14} fill="#A855F7" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 510, 15, 28)} fontWeight={900} fill="#FFFFFF">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "boba_kiosk" && (
              <g>
                <rect x={-325} y={-205} width={650} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* 2D Street Kiosk Roof & Striped Awning */}
                <polygon points="-255,-165 255,-165 275,-112 -275,-112" fill="#EF4444" stroke="#111827" strokeWidth={3.5} />
                {[-200, -100, 0, 100, 200].map((sx) => (
                  <rect key={sx} x={sx - 24} y={-162} width={48} height={48} rx={4} fill="#FEF08A" />
                ))}
                {/* Hanging Lanterns & Menu Sign */}
                <circle cx={-215} cy={-90} r={16} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                <circle cx={215} cy={-90} r={16} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                <rect x={-150} y={-105} width={300} height={34} rx={8} fill="#0F172A" stroke="#FACC15" strokeWidth={2.5} />
                <text x={0} y={-83} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynLeftLabel, 300, 12.5, 24)} fontWeight={900} fill="#FACC15">
                  {dynLeftLabel}
                </text>
                {/* Kiosk Counter + Cup Sealer Machine + Cash Register */}
                <rect x={-250} y={12} width={500} height={115} rx={12} fill="#0284C7" stroke="#111827" strokeWidth={3.5} />
                <rect x={-260} y={-4} width={520} height={20} rx={8} fill="#F8FAFC" stroke="#111827" strokeWidth={3} />
                {/* Cup Sealer Machine on Left */}
                <rect x={-195} y={-76} width={72} height={74} rx={8} fill="#334155" stroke="#111827" strokeWidth={3} />
                <circle cx={-159} cy={-48} r={15} fill="#38BDF8" stroke="#111827" strokeWidth={2.5} />
                <circle cx={-159} cy={-18} r={6} fill="#22C55E" />
                {/* 3 Detailed Boba Cups with Straws & Pearls */}
                {[-55, 25, 105].map((cx, idx) => (
                  <g key={cx} transform={`translate(${cx}, ${-36 + Math.sin(f * 0.09 + idx) * 3})`}>
                    <polygon points="-20,-32 20,-32 14,30 -14,30" fill="#FDE68A" stroke="#111827" strokeWidth={3} />
                    <rect x={-24} y={-38} width={48} height={8} rx={4} fill="#FFFFFF" stroke="#111827" strokeWidth={2.5} />
                    <line x1={3} y1={-38} x2={10} y2={-58} stroke="#EF4444" strokeWidth={4.5} strokeLinecap="round" />
                    <circle cx={-6} cy={18} r={4} fill="#111827" />
                    <circle cx={5} cy={20} r={4} fill="#111827" />
                    <circle cx={0} cy={11} r={4} fill="#111827" />
                  </g>
                ))}
                {/* Dynamic Sentence Banner on Counter */}
                <rect x={-235} y={42} width={470} height={54} rx={14} fill="#FACC15" stroke="#111827" strokeWidth={3} />
                <text x={0} y={74} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(dynBanner, 470, 15, 28)} fontWeight={900} fill="#0F172A">
                  {dynBanner}
                </text>
              </g>
            )}

            {currentCenterVisual === "printer_ink" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Left: Detailed 2D Office Printer with Ejecting Paper */}
                <g transform="translate(-170, -15)">
                  <rect x={-120} y={-125} width={240} height={225} rx={20} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  {/* Top Paper Feed */}
                  <polygon points="-55,-105 55,-105 65,-52 -65,-52" fill="#F8FAFC" stroke="#111827" strokeWidth={3} />
                  <line x1={-40} y1={-85} x2={40} y2={-85} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
                  <line x1={-40} y1={-70} x2={25} y2={-70} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
                  {/* Printer Body */}
                  <rect x={-92} y={-55} width={184} height={74} rx={14} fill="#0284C7" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-68} y={-35} width={95} height={18} rx={5} fill="#0F172A" />
                  <circle cx={52} cy={-26} r={8} fill="#22C55E" />
                  <circle cx={72} cy={-26} r={6} fill="#FACC15" />
                  {/* Output Paper Tray */}
                  <polygon points="-60,19 60,19 72,46 -72,46" fill="#FFFFFF" stroke="#111827" strokeWidth={3} />
                  <rect x={-106} y={52} width={212} height={38} rx={10} fill="#22C55E" />
                  <text x={0} y={76} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("MÁY IN BÁN RẺ", 212, 13.5, 24)} fontWeight={900} fill="#0F172A">
                    MÁY IN BÁN RẺ
                  </text>
                </g>
                {/* Center Animated Golden Arrow */}
                <g transform={`translate(${Math.sin(f * 0.1) * 6}, -15)`}>
                  <line x1={-28} y1={0} x2={22} y2={0} stroke="#FACC15" strokeWidth={8} strokeLinecap="round" />
                  <polygon points="18,-15 42,0 18,15" fill="#FACC15" />
                </g>
                {/* Right: Detailed Ink Bottles with Nozzles, Drops & Golden Coins */}
                <g transform="translate(170, -15)">
                  <rect x={-120} y={-125} width={240} height={225} rx={20} fill="#1E293B" stroke="#F43F5E" strokeWidth={3.5} />
                  {[-52, 42].map((bx, idx) => (
                    <g key={bx} transform={`translate(${bx}, -25)`}>
                      {/* Bottle Nozzle & Cap */}
                      <polygon points="-10,-68 10,-68 6,-88 -6,-88" fill="#FACC15" stroke="#111827" strokeWidth={2.5} />
                      <rect x={-16} y={-68} width={32} height={12} rx={4} fill="#334155" stroke="#111827" strokeWidth={2.5} />
                      {/* Ink Bottle Body with Window Gauge */}
                      <rect x={-32} y={-56} width={64} height={86} rx={12} fill={idx === 0 ? "#F43F5E" : "#A855F7"} stroke="#111827" strokeWidth={3} />
                      <rect x={-22} y={-38} width={44} height={50} rx={6} fill="#0F172A" />
                      <text x={0} y={-6} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900} fill="#FACC15">
                        3X$
                      </text>
                    </g>
                  ))}
                  <rect x={-106} y={52} width={212} height={38} rx={10} fill="#F43F5E" />
                  <text x={0} y={76} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("HỘP MỰC ĐẮT ĐỎ", 212, 13.5, 24)} fontWeight={900} fill="#FFFFFF">
                    HỘP MỰC ĐẮT ĐỎ
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "contract_lock" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#F43F5E" strokeWidth={3.5} />
                {/* Left: Detailed Legal Contract Clipboard */}
                <g transform="translate(-142, -15)">
                  <rect x={-122} y={-135} width={220} height={260} rx={14} fill="#FEF9C3" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-50} y={-148} width={76} height={24} rx={8} fill="#64748B" stroke="#111827" strokeWidth={3} />
                  <rect x={-108} y={-102} width={192} height={26} rx={6} fill="#EF4444" />
                  <text x={-12} y={-85} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("ĐIỀU KHOẢN ĐỘC QUYỀN", 192, 11, 20)} fontWeight={900} fill="#FFFFFF">
                    ĐIỀU KHOẢN ĐỘC QUYỀN
                  </text>
                  <line x1={-95} y1={-60} x2={60} y2={-60} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
                  <line x1={-95} y1={-34} x2={45} y2={-34} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
                  <line x1={-95} y1={-8} x2={60} y2={-8} stroke="#EF4444" strokeWidth={6} strokeLinecap="round" />
                  <line x1={-95} y1={18} x2={30} y2={18} stroke="#334155" strokeWidth={6} strokeLinecap="round" />
                  {/* Wax Seal Stamp */}
                  <circle cx={36} cy={72} r={28} fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth={4} />
                  <text x={36} y={77} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("ĐÃ KÝ", 54, 11.5, 10)} fontWeight={900} fill="#EF4444">
                    ĐÃ KÝ
                  </text>
                </g>
                {/* Right: Ingredient Sacks Well Separated From Center Padlock */}
                <g transform="translate(138, -15)">
                  {/* 2 Ingredient Sacks Positioned Clear of Padlock */}
                  <rect x={-130} y={-98} width={88} height={112} rx={16} fill="#D97706" stroke="#111827" strokeWidth={3} />
                  <text x={-86} y={-55} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BỘT TRÀ", 88, 12, 16)} fontWeight={900} fill="#FEF08A">
                    BỘT TRÀ
                  </text>
                  <rect x={42} y={-98} width={88} height={112} rx={16} fill="#7C3AED" stroke="#111827" strokeWidth={3} />
                  <text x={86} y={-55} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("SYRUP", 88, 12, 16)} fontWeight={900} fill="#FEF08A">
                    SYRUP
                  </text>
                  {/* Golden Padlock Locking Both Sacks */}
                  <path d="M -24 -22 L -24 -52 A 24 24 0 0 1 24 -52 L 24 -22" fill="none" stroke="#FACC15" strokeWidth={11} strokeLinecap="round" />
                  <rect x={-42} y={-24} width={84} height={76} rx={15} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
                  <circle cx={0} cy={6} r={10} fill="#0F172A" />
                  <rect x={-4.5} y={6} width={9} height={20} rx={4} fill="#0F172A" />
                  <rect x={-128} y={76} width={256} height={44} rx={12} fill="#EF4444" />
                  <text x={0} y={103} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("TRÓI NGUỒN NGUYÊN LIỆU", 256, 13, 24)} fontWeight={900} fill="#FFFFFF">
                    TRÓI NGUỒN NGUYÊN LIỆU
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "market_compare" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Left: Open Wholesale Market Stall (1X Price) */}
                <g transform="translate(-162, -10)">
                  <rect x={-128} y={-130} width={256} height={240} rx={20} fill="#1E293B" stroke="#22C55E" strokeWidth={3.5} />
                  <polygon points="-112,-105 112,-105 122,-70 -122,-70" fill="#22C55E" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-83} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CHỢ ĐẦU MỐI TỰ DO", 220, 12.5, 24)} fontWeight={900} fill="#0F172A">
                    CHỢ ĐẦU MỐI TỰ DO
                  </text>
                  <rect x={-92} y={-45} width={184} height={70} rx={12} fill="#065F46" stroke="#34D399" strokeWidth={2.5} />
                  <text x={0} y={-4} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("GIÁ GỐC 1X", 184, 20, 24)} fontWeight={900} fill="#FEF08A">
                    GIÁ GỐC 1X
                  </text>
                  <rect x={-108} y={45} width={216} height={42} rx={10} fill="#22C55E" />
                  <text x={0} y={71} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("LÃI CAO · TỰ CHỦ", 216, 13, 24)} fontWeight={900} fill="#0F172A">
                    LÃI CAO · TỰ CHỦ
                  </text>
                </g>
                {/* VS Badge */}
                <circle cx={0} cy={-10} r={26} fill="#FACC15" stroke="#111827" strokeWidth={3.5} />
                <text x={0} y={-2} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={17} fontWeight={900} fill="#0F172A">
                  VS
                </text>
                {/* Right: Locked Brand Warehouse (2.5X Price) */}
                <g transform="translate(162, -10)">
                  <rect x={-128} y={-130} width={256} height={240} rx={20} fill="#1E293B" stroke="#EF4444" strokeWidth={3.5} />
                  <polygon points="-112,-105 112,-105 122,-70 -122,-70" fill="#EF4444" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-83} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("KHO HÃNG ĐỘC QUYỀN", 220, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    KHO HÃNG ĐỘC QUYỀN
                  </text>
                  <rect x={-92} y={-45} width={184} height={70} rx={12} fill="#7F1D1D" stroke="#F87171" strokeWidth={2.5} />
                  <text x={0} y={-4} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("GIÁ ÉP 2.5X", 184, 20, 24)} fontWeight={900} fill="#FEF08A">
                    GIÁ ÉP 2.5X
                  </text>
                  <rect x={-108} y={45} width={216} height={42} rx={10} fill="#EF4444" />
                  <text x={0} y={71} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BỊ ĂN CHÊNH LỆCH", 216, 13, 24)} fontWeight={900} fill="#FFFFFF">
                    BỊ ĂN CHÊNH LỆCH
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "conveyor_profit" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#22C55E" strokeWidth={3.5} />
                {/* Scanner Arch in Center */}
                <rect x={-76} y={-145} width={152} height={165} rx={14} fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" strokeWidth={3.5} />
                <text x={0} y={-118} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("TRẠM THU LỜI", 152, 11.5, 20)} fontWeight={900} fill="#38BDF8">
                  TRẠM THU LỜI
                </text>
                {/* Conveyor Belt Track & Spinning Rollers */}
                <rect x={-275} y={12} width={550} height={44} rx={22} fill="#334155" stroke="#111827" strokeWidth={4} />
                {[-215, -110, 0, 110, 215].map((wx) => (
                  <circle key={wx} cx={wx} cy={34} r={14} fill="#94A3B8" stroke="#111827" strokeWidth={3} />
                ))}
                {/* Moving Ingredient Crates Turning Into Cash Stacks */}
                {[-180, -30, 120].map((baseX, idx) => {
                  const moveX = ((baseX + f * 1.2 + 240) % 480) - 240;
                  const isMoney = moveX > 15;
                  const crateTxt = isMoney ? "+LÃI HÃNG" : "BỘT & LY";
                  return (
                    <g key={idx} transform={`translate(${moveX}, -34)`}>
                      <rect
                        x={-58}
                        y={-42}
                        width={116}
                        height={74}
                        rx={12}
                        fill={isMoney ? "#22C55E" : "#F97316"}
                        stroke="#111827"
                        strokeWidth={3.5}
                      />
                      <text x={0} y={-6} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={22} fontWeight={900} fill="#FFFFFF">
                        {isMoney ? "💵" : "📦"}
                      </text>
                      <text x={0} y={20} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(crateTxt, 116, 10.5, 18)} fontWeight={900} fill="#0F172A">
                        {crateTxt}
                      </text>
                    </g>
                  );
                })}
                <rect x={-235} y={82} width={470} height={50} rx={14} fill="#22C55E" stroke="#111827" strokeWidth={3} />
                <text x={0} y={113} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CỖ MÁY THU LỜI TRỌN ĐỜI", 470, 15.5, 28)} fontWeight={900} fill="#0F172A">
                  CỖ MÁY THU LỜI TRỌN ĐỜI
                </text>
              </g>
            )}

            {currentCenterVisual === "cup_cost_layers" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Giant Cross-Section Boba Cup on Left */}
                <g transform="translate(-145, 5)">
                  <line x1={15} y1={-155} x2={38} y2={-195} stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
                  <rect x={-106} y={-150} width={212} height={18} rx={9} fill="#FFFFFF" stroke="#111827" strokeWidth={3.5} />
                  {/* 4 Cost Layers Inside Cup */}
                  <polygon points="-96,-132 96,-132 86,-50 -86,-50" fill="#EF4444" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-86} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("45% CỐT HÃNG", 168, 12.5, 20)} fontWeight={900} fill="#FFFFFF">
                    45% CỐT HÃNG
                  </text>
                  <polygon points="-86,-50 86,-50 78,25 -78,25" fill="#F97316" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-7} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("30% MẶT BẰNG", 152, 12, 20)} fontWeight={900} fill="#FFFFFF">
                    30% MẶT BẰNG
                  </text>
                  <polygon points="-78,25 78,25 70,85 -70,85" fill="#38BDF8" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={60} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("15% NHÂN VIÊN", 136, 11, 20)} fontWeight={900} fill="#0F172A">
                    15% NHÂN VIÊN
                  </text>
                  <polygon points="-70,85 70,85 64,130 -64,130" fill="#22C55E" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={113} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("10% LÃI RÒNG", 124, 10.5, 18)} fontWeight={900} fill="#0F172A">
                    10% LÃI RÒNG
                  </text>
                </g>
                {/* Right Side Breakdown Summary Cards */}
                <g transform="translate(135, -10)">
                  <rect x={-132} y={-125} width={264} height={74} rx={14} fill="#7F1D1D" stroke="#F87171" strokeWidth={3} />
                  <text x={0} y={-93} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("HÃNG ĂN TRƯỚC 45%", 264, 13.5, 24)} fontWeight={900} fill="#FEF08A">
                    HÃNG ĂN TRƯỚC 45%
                  </text>
                  <text x={0} y={-67} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("Thu ngay khi xuất kho", 264, 12, 24)} fontWeight={700} fill="#FFFFFF">
                    Thu ngay khi xuất kho
                  </text>
                  <rect x={-132} y={-28} width={264} height={74} rx={14} fill="#1E293B" stroke="#38BDF8" strokeWidth={3} />
                  <text x={0} y={4} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CHỦ QUÁN GÁNH 45%", 264, 13.5, 24)} fontWeight={900} fill="#38BDF8">
                    CHỦ QUÁN GÁNH 45%
                  </text>
                  <text x={0} y={30} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("Thuê nhà, điện nước, NV", 264, 12, 24)} fontWeight={700} fill="#E2E8F0">
                    Thuê nhà, điện nước, NV
                  </text>
                  <rect x={-132} y={68} width={264} height={54} rx={14} fill="#22C55E" />
                  <text x={0} y={100} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BÀO MỎNG BIÊN LỢI NHUẬN", 264, 12.5, 24)} fontWeight={900} fill="#0F172A">
                    BÀO MỎNG BIÊN LỢI NHUẬN
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "three_stalls" && (
              <g>
                <rect x={-340} y={-205} width={680} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FB923C" strokeWidth={3.5} />
                {[
                  {dx: -205, label: "QUÁN A (THÁNG 1)", color: "#38BDF8"},
                  {dx: 0, label: "QUÁN B (THÁNG 3)", color: "#FACC15"},
                  {dx: 205, label: "QUÁN C (THÁNG 5)", color: "#F43F5E"},
                ].map((st) => (
                  <g key={st.label} transform={`translate(${st.dx}, -25)`}>
                    <rect x={-88} y={-95} width={176} height={165} rx={14} fill="#1E293B" stroke={st.color} strokeWidth={3.5} />
                    <polygon points="-92,-112 92,-112 98,-76 -98,-76" fill={st.color} stroke="#111827" strokeWidth={3} />
                    <text x={0} y={-89} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(st.label, 180, 11, 20)} fontWeight={900} fill="#0F172A">
                      {st.label}
                    </text>
                    {/* Boba Cup + Counter inside each stall */}
                    <polygon points="-18,-35 18,-35 13,18 -13,18" fill="#FDE68A" stroke="#111827" strokeWidth={2.8} />
                    <rect x={-22} y={-41} width={44} height={7} rx={3.5} fill="#FFFFFF" stroke="#111827" strokeWidth={2} />
                    <rect x={-76} y={24} width={152} height={28} rx={6} fill="#334155" />
                    <text x={0} y={42} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CÙNG THƯƠNG HIỆU", 152, 10.5, 18)} fontWeight={800} fill="#E2E8F0">
                      CÙNG THƯƠNG HIỆU
                    </text>
                  </g>
                ))}
                <rect x={-245} y={84} width={490} height={48} rx={14} fill="#F97316" />
                <text x={0} y={114} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("MỞ SÁT VÁCH · CHIA NHỎ KHÁCH", 490, 15, 28)} fontWeight={900} fill="#FFFFFF">
                  MỞ SÁT VÁCH · CHIA NHỎ KHÁCH
                </text>
              </g>
            )}

            {currentCenterVisual === "radar_radius" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Street Map Grid Lines */}
                <line x1={-280} y1={-40} x2={280} y2={-40} stroke="rgba(148,163,184,0.22)" strokeWidth={12} />
                <line x1={-40} y1={-175} x2={-40} y2={95} stroke="rgba(148,163,184,0.22)" strokeWidth={12} />
                {/* Animated Red Radar Rings */}
                <circle cx={0} cy={-35} r={120} fill="rgba(239, 68, 68, 0.14)" stroke="#EF4444" strokeWidth={3.5} strokeDasharray="10 8" />
                <circle cx={0} cy={-35} r={65 + Math.sin(f * 0.08) * 6} fill="rgba(239, 68, 68, 0.2)" stroke="#FACC15" strokeWidth={3} />
                {/* 4 Competing Shop Pins Inside 500m */}
                {[
                  {x: 0, y: -35, label: "QUÁN BẠN", c: "#22C55E"},
                  {x: -75, y: -85, label: "QUẦY MỚI 1", c: "#EF4444"},
                  {x: 82, y: -65, label: "QUẦY MỚI 2", c: "#EF4444"},
                  {x: 55, y: 25, label: "QUẦY MỚI 3", c: "#EF4444"},
                ].map((pin) => (
                  <g key={pin.label} transform={`translate(${pin.x}, ${pin.y})`}>
                    <circle cx={0} cy={0} r={16} fill={pin.c} stroke="#111827" strokeWidth={3} />
                    <rect x={-58} y={-38} width={116} height={22} rx={6} fill="#0F172A" stroke={pin.c} strokeWidth={2} />
                    <text x={0} y={-23} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(pin.label, 116, 10, 16)} fontWeight={900} fill="#FFFFFF">
                      {pin.label}
                    </text>
                  </g>
                ))}
                <rect x={-245} y={96} width={490} height={48} rx={14} fill="#EF4444" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BÁN KÍNH 500M · 4 QUÁN CHÈN NHAU", 490, 15, 28)} fontWeight={900} fill="#FFFFFF">
                  BÁN KÍNH 500M · 4 QUÁN CHÈN NHAU
                </text>
              </g>
            )}

            {currentCenterVisual === "scale_balance" && (
              <g>
                <rect x={-325} y={-205} width={650} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Balance Pedestal */}
                <polygon points="0,-15 40,115 -40,115" fill="#64748B" stroke="#111827" strokeWidth={3.5} />
                <rect x={-115} y={115} width={230} height={22} rx={10} fill="#475569" stroke="#111827" strokeWidth={3} />
                {/* Beam angled naturally while hanging pans stay strictly horizontal so text NEVER rotates or jitters */}
                <line x1={-185} y1={-55} x2={185} y2={25} stroke="#FACC15" strokeWidth={10} strokeLinecap="round" />
                <circle cx={0} cy={-15} r={10} fill="#FEF08A" stroke="#111827" strokeWidth={3} />
                {/* Left Light Pan (Thin Margin — Upright) */}
                <g transform="translate(-185, -55)">
                  <line x1={0} y1={0} x2={-38} y2={52} stroke="#94A3B8" strokeWidth={3} />
                  <line x1={0} y1={0} x2={38} y2={52} stroke="#94A3B8" strokeWidth={3} />
                  <polygon points="-14,14 14,14 10,50 -10,50" fill="#FDE68A" stroke="#111827" strokeWidth={2.5} />
                  <rect x={-100} y={52} width={200} height={44} rx={10} fill="#22C55E" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={79} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("LÃI MỖI LY MỎNG", 200, 12, 24)} fontWeight={900} fill="#0F172A">
                    LÃI MỖI LY MỎNG
                  </text>
                </g>
                {/* Right Heavy Pan (Stacked Cost Weights — Upright) */}
                <g transform="translate(185, 25)">
                  <line x1={0} y1={0} x2={-42} y2={42} stroke="#94A3B8" strokeWidth={3} />
                  <line x1={0} y1={0} x2={42} y2={42} stroke="#94A3B8" strokeWidth={3} />
                  <rect x={-98} y={6} width={196} height={36} rx={8} fill="#F97316" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={29} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("THUÊ NHÀ + LƯƠNG", 196, 11, 24)} fontWeight={900} fill="#0F172A">
                    THUÊ NHÀ + LƯƠNG
                  </text>
                  <rect x={-108} y={42} width={216} height={52} rx={12} fill="#EF4444" stroke="#111827" strokeWidth={3.5} />
                  <text x={0} y={73} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("GIÁ CỐT ĐỘC QUYỀN", 216, 12.5, 24)} fontWeight={900} fill="#FFFFFF">
                    GIÁ CỐT ĐỘC QUYỀN
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "cashflow_burn" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#F97316" strokeWidth={3.5} />
                {/* Left: Flip Calendar (Tháng 1 -> Tháng 3) */}
                <g transform="translate(-145, -20)">
                  <rect x={-115} y={-110} width={230} height={195} rx={18} fill="#F8FAFC" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-115} y={-110} width={230} height={52} rx={16} fill="#EF4444" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-78} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("LỊCH GỒNG LỖ", 230, 15, 24)} fontWeight={900} fill="#FFFFFF">
                    LỊCH GỒNG LỖ
                  </text>
                  <text x={0} y={10} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={30} fontWeight={900} fill="#0F172A">
                    THÁNG 3
                  </text>
                  <text x={0} y={52} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CẠN QUỸ DỰ PHÒNG", 220, 13, 24)} fontWeight={800} fill="#EF4444">
                    CẠN QUỸ DỰ PHÒNG
                  </text>
                </g>
                {/* Right: Draining Cash Vault */}
                <g transform="translate(145, -20)">
                  <rect x={-115} y={-110} width={230} height={195} rx={18} fill="#1E293B" stroke="#FACC15" strokeWidth={3.5} />
                  {[0, 1, 2].map((idx) => (
                    <g key={idx} transform={`translate(${(idx - 1) * 58}, ${-25 - idx * 6})`}>
                      <rect x={-32} y={-22} width={64} height={38} rx={8} fill="#22C55E" stroke="#111827" strokeWidth={2.5} />
                      <text x={0} y={4} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={14} fontWeight={900} fill="#0F172A">
                        -$$$
                      </text>
                    </g>
                  ))}
                  <rect x={-85} y={24} width={170} height={24} rx={12} fill="#0F172A" />
                  <rect x={-85} y={24} width={52} height={24} rx={12} fill="#EF4444" />
                </g>
                <rect x={-245} y={96} width={490} height={48} rx={14} fill="#F97316" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BÀO MÒN TIỀN TÍCH CÓP MỖI THÁNG", 490, 15, 28)} fontWeight={900} fill="#0F172A">
                  BÀO MÒN TIỀN TÍCH CÓP MỖI THÁNG
                </text>
              </g>
            )}

            {currentCenterVisual === "penalty_trap" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#EF4444" strokeWidth={3.5} />
                {/* Outside Ingredient Sack Blocked by Red Barrier */}
                <g transform="translate(-135, -20)">
                  <rect x={-115} y={-100} width={230} height={185} rx={18} fill="#1E293B" stroke="#94A3B8" strokeWidth={3} />
                  <rect x={-92} y={-65} width={184} height={95} rx={14} fill="#0284C7" stroke="#111827" strokeWidth={3} />
                  <text x={0} y={-13} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BỘT MUA NGOÀI", 184, 12, 24)} fontWeight={900} fill="#FFFFFF">
                    BỘT MUA NGOÀI
                  </text>
                  {/* Red Prohibition Cross */}
                  <circle cx={0} cy={-15} r={68} fill="none" stroke="#EF4444" strokeWidth={10} />
                  <line x1={-48} y1={-63} x2={48} y2={33} stroke="#EF4444" strokeWidth={10} strokeLinecap="round" />
                </g>
                {/* Right: Penalty Stamp & Deposit Forfeiture */}
                <g transform="translate(135, -20)">
                  <rect x={-115} y={-100} width={230} height={185} rx={18} fill="#7F1D1D" stroke="#FACC15" strokeWidth={3.5} />
                  <rect x={-98} y={-60} width={196} height={54} rx={10} fill="#EF4444" stroke="#FEF08A" strokeWidth={3} />
                  <text x={0} y={-27} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CẮT CỌC 100%", 196, 15.5, 24)} fontWeight={900} fill="#FEF08A">
                    CẮT CỌC 100%
                  </text>
                  <text x={0} y={32} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("Thu hồi biển hiệu ngay", 220, 13, 24)} fontWeight={800} fill="#FFFFFF">
                    Thu hồi biển hiệu ngay
                  </text>
                </g>
                <rect x={-265} y={96} width={530} height={48} rx={14} fill="#EF4444" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("TỰ Ý NHẬP NGOÀI = MẤT CỌC PHẠT NẶNG", 530, 14, 28)} fontWeight={900} fill="#FFFFFF">
                  TỰ Ý NHẬP NGOÀI = MẤT CỌC PHẠT NẶNG
                </text>
              </g>
            )}

            {currentCenterVisual === "night_shutter" && (
              <g>
                <rect x={-325} y={-205} width={650} height={385} rx={26} fill="rgba(15, 23, 42, 0.9)" stroke="#EF4444" strokeWidth={3.5} />
                {/* Closed Corrugated Metal Shop Shutter */}
                <rect x={-210} y={-145} width={420} height={185} rx={12} fill="#334155" stroke="#111827" strokeWidth={3.5} />
                {[-115, -80, -45, -10, 25].map((ly) => (
                  <line key={ly} x1={-195} y1={ly} x2={195} y2={ly} stroke="#1E293B" strokeWidth={5} />
                ))}
                {/* Falling Red Revenue Line Across Shutter */}
                <polyline
                  points="-180,-120 -60,-90 45,-20 175,28"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Crisp Upright Liquidation Sign */}
                <g transform="translate(0, 92)">
                  <rect x={-235} y={-34} width={470} height={66} rx={16} fill="#EF4444" stroke="#FEF08A" strokeWidth={3.5} />
                  <text x={0} y={6} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("SANG NHƯỢNG · THANH LÝ ĐỒ", 470, 16.5, 28)} fontWeight={900} fill="#FEF08A">
                    SANG NHƯỢNG · THANH LÝ ĐỒ
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "magnifier_audit" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#22C55E" strokeWidth={3.5} />
                {[
                  {dx: -195, icon: "📦", title: "SOI GIÁ BỘT", sub: "So với chợ sỉ", color: "#FACC15"},
                  {dx: 0, icon: "📍", title: "KHOẢNG CÁCH", sub: "Khóa bán kính", color: "#38BDF8"},
                  {dx: 195, icon: "🧮", title: "LÃI THỰC TẾ", sub: "Trừ hết chi phí", color: "#22C55E"},
                ].map((card) => (
                  <g key={card.title} transform={`translate(${card.dx}, -20)`}>
                    <rect x={-88} y={-110} width={176} height={200} rx={18} fill="#1E293B" stroke={card.color} strokeWidth={3.5} />
                    <text x={0} y={-36} textAnchor="middle" fontSize={44}>
                      {card.icon}
                    </text>
                    <rect x={-78} y={14} width={156} height={36} rx={9} fill={card.color} />
                    <text x={0} y={37} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(card.title, 156, 12.5, 20)} fontWeight={900} fill="#0F172A">
                      {card.title}
                    </text>
                    <text x={0} y={72} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(card.sub, 164, 12, 18)} fontWeight={700} fill="#CBD5E1">
                      {card.sub}
                    </text>
                  </g>
                ))}
                {/* Animated Scanning Magnifying Glass Over Top Icons (Never Overlaps Text Pills) */}
                <g transform={`translate(${Math.sin(f * 0.055) * 165}, -68)`}>
                  <circle cx={0} cy={0} r={34} fill="rgba(56, 189, 248, 0.22)" stroke="#38BDF8" strokeWidth={6} />
                  <line x1={24} y1={24} x2={48} y2={48} stroke="#FACC15" strokeWidth={10} strokeLinecap="round" />
                </g>
              </g>
            )}

            {currentCenterVisual === "old_shop_survey" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                {/* Left: Existing Store Observation */}
                <g transform="translate(-140, -20)">
                  <rect x={-120} y={-105} width={240} height={190} rx={18} fill="#1E293B" stroke="#38BDF8" strokeWidth={3.5} />
                  <rect x={-104} y={-80} width={208} height={34} rx={8} fill="#0284C7" />
                  <text x={0} y={-58} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("QUÁN ĐÃ MỞ 6 THÁNG", 208, 12, 22)} fontWeight={900} fill="#FFFFFF">
                    QUÁN ĐÃ MỞ 6 THÁNG
                  </text>
                  <text x={0} y={8} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("THỨ 3 · THỨ 4", 224, 21, 24)} fontWeight={900} fill="#FACC15">
                    THỨ 3 · THỨ 4
                  </text>
                  <text x={0} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("Ngồi đếm lượng khách thật", 224, 12.5, 22)} fontWeight={800} fill="#94A3B8">
                    Ngồi đếm lượng khách thật
                  </text>
                </g>
                {/* Right: Tally Counter */}
                <g transform="translate(145, -20)">
                  <rect x={-120} y={-105} width={240} height={190} rx={18} fill="#1E293B" stroke="#22C55E" strokeWidth={3.5} />
                  <circle cx={0} cy={-20} r={54} fill="#0F172A" stroke="#22C55E" strokeWidth={4} />
                  <text x={0} y={-8} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("65 LY", 96, 22, 16)} fontWeight={900} fill="#22C55E">
                    65 LY
                  </text>
                  <text x={0} y={58} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("CON SỐ THỰC TẾ / NGÀY", 224, 12.5, 22)} fontWeight={900} fill="#FACC15">
                    CON SỐ THỰC TẾ / NGÀY
                  </text>
                </g>
                <rect x={-245} y={96} width={490} height={48} rx={14} fill="#38BDF8" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("KHẢO SÁT QUÁN CŨ VÀO NGÀY THƯỜNG", 490, 15, 28)} fontWeight={900} fill="#0F172A">
                  KHẢO SÁT QUÁN CŨ VÀO NGÀY THƯỜNG
                </text>
              </g>
            )}

            {currentCenterVisual === "breakeven_calc" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* Left: 2D Calculator */}
                <g transform="translate(-150, -15)">
                  <rect x={-110} y={-115} width={220} height={210} rx={20} fill="#334155" stroke="#111827" strokeWidth={3.5} />
                  <rect x={-92} y={-92} width={184} height={48} rx={10} fill="#0F172A" stroke="#22C55E" strokeWidth={2.5} />
                  <text x={0} y={-62} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("70 LY/NGÀY", 184, 18.5, 22)} fontWeight={900} fill="#22C55E">
                    70 LY/NGÀY
                  </text>
                  {[-50, 0, 50].map((bx) =>
                    [-15, 32].map((by) => (
                      <rect key={`${bx}_${by}`} x={bx - 20} y={by} width={40} height={32} rx={6} fill="#64748B" stroke="#111827" strokeWidth={2} />
                    )),
                  )}
                </g>
                {/* Right: Promise vs Reality Comparison */}
                <g transform="translate(135, -15)">
                  <rect x={-130} y={-105} width={260} height={86} rx={14} fill="#7F1D1D" stroke="#EF4444" strokeWidth={3} />
                  <text x={0} y={-72} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BẢNG TÍNH QUẢNG CÁO", 260, 12.5, 24)} fontWeight={900} fill="#FCA5A5">
                    BẢNG TÍNH QUẢNG CÁO
                  </text>
                  <text x={0} y={-40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("250 LY/NGÀY (ẢO)", 260, 17, 24)} fontWeight={900} fill="#FFFFFF">
                    250 LY/NGÀY (ẢO)
                  </text>
                  <rect x={-130} y={8} width={260} height={86} rx={14} fill="#065F46" stroke="#22C55E" strokeWidth={3} />
                  <text x={0} y={40} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BẢNG TÍNH THỰC TẾ", 260, 12.5, 24)} fontWeight={900} fill="#86EFAC">
                    BẢNG TÍNH THỰC TẾ
                  </text>
                  <text x={0} y={72} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("70 LY VẪN SỐNG TỐT", 260, 17, 24)} fontWeight={900} fill="#FEF08A">
                    70 LY VẪN SỐNG TỐT
                  </text>
                </g>
              </g>
            )}

            {currentCenterVisual === "smart_roadmap" && (
              <g>
                <rect x={-335} y={-205} width={670} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#FACC15" strokeWidth={3.5} />
                {/* 3 Ascending Golden Steps + Trophy */}
                {[
                  {x: -195, y: 20, w: 176, h: 75, step: "1. ĐÒI BẢNG GIÁ", sub: "So giá chợ sỉ", c: "#38BDF8"},
                  {x: 0, y: -25, w: 176, h: 120, step: "2. KHÓA CỰ LY", sub: "Bảo hộ 1km", c: "#FACC15"},
                  {x: 195, y: -70, w: 176, h: 165, step: "3. GIỮ TỰ CHỦ", sub: "Bảo toàn vốn", c: "#22C55E"},
                ].map((st) => (
                  <g key={st.step} transform={`translate(${st.x}, ${st.y})`}>
                    <rect x={-st.w / 2} y={-st.h / 2} width={st.w} height={st.h} rx={14} fill="#1E293B" stroke={st.c} strokeWidth={3.5} />
                    <rect x={-st.w / 2 + 8} y={-st.h / 2 + 12} width={st.w - 16} height={32} rx={8} fill={st.c} />
                    <text x={0} y={-st.h / 2 + 32} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(st.step, st.w - 16, 11.5, 18)} fontWeight={900} fill="#0F172A">
                      {st.step}
                    </text>
                    <text x={0} y={18} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(st.sub, st.w - 16, 12.5, 18)} fontWeight={800} fill="#F8FAFC">
                      {st.sub}
                    </text>
                  </g>
                ))}
                <rect x={-245} y={96} width={490} height={48} rx={14} fill="#FACC15" />
                <text x={0} y={125} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("BỘ LỌC ĐẦU TƯ TỈNH TÁO & AN TOÀN", 490, 15, 28)} fontWeight={900} fill="#0F172A">
                  BỘ LỌC ĐẦU TƯ TỈNH TÁO & AN TOÀN
                </text>
              </g>
            )}

            {currentCenterVisual === "decoy_cups" && (
              <g>
                <rect x={-330} y={-205} width={660} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#A855F7" strokeWidth={3.5} />
                {[
                  {dx: -190, h: 95, label: "SIZE S", price: "45K", color: "#64748B"},
                  {dx: 0, h: 130, label: "SIZE M (MỒI)", price: "65K", color: "#F43F5E"},
                  {dx: 190, h: 165, label: "SIZE L", price: "70K", color: "#22C55E"},
                ].map((c) => (
                  <g key={c.label} transform={`translate(${c.dx}, 85)`}>
                    <rect x={-55} y={-c.h - 45} width={110} height={c.h} rx={12} fill={c.color} stroke="#111827" strokeWidth={3.5} />
                    <text x={0} y={-c.h / 2 - 36} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontSize={20} fontWeight={900} fill="#FFFFFF">
                      {c.price}
                    </text>
                    <rect x={-78} y={-28} width={156} height={38} rx={10} fill="#1E293B" stroke={c.color} strokeWidth={2.5} />
                    <text x={0} y={-4} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText(c.label, 156, 12.5, 20)} fontWeight={900} fill="#FFFFFF">
                      {c.label}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {currentCenterVisual === "clock_brain" && (
              <g>
                <rect x={-315} y={-205} width={630} height={385} rx={26} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={3.5} />
                <circle cx={-110} cy={-15} r={92} fill="#1E293B" stroke="#38BDF8" strokeWidth={6} />
                <line x1={-110} y1={-15} x2={-110 + Math.cos(f * 0.06) * 62} y2={-15 + Math.sin(f * 0.06) * 62} stroke="#FACC15" strokeWidth={7} strokeLinecap="round" />
                <line x1={-110} y1={-15} x2={-110 + Math.cos(f * 0.015) * 42} y2={-15 + Math.sin(f * 0.015) * 42} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
                <rect x={45} y={-95} width={170} height={160} rx={18} fill="#1E293B" stroke="#22C55E" strokeWidth={4} />
                <rect x={65} y={-70} width={130} height={34} rx={8} fill="#22C55E" />
                <rect x={65} y={-24} width={130} height={34} rx={8} fill="#FACC15" />
                <rect x={65} y={22} width={130} height={34} rx={8} fill="#EF4444" />
                <rect x={-215} y={108} width={430} height={46} rx={12} fill="#38BDF8" />
                <text x={0} y={137} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" {...fitSvgText("NHỊP SINH HỌC & NĂNG LƯỢNG", 430, 15, 28)} fontWeight={900} fill="#0F172A">
                  NHỊP SINH HỌC & NĂNG LƯỢNG
                </text>
              </g>
            )}
          </g>

          {!isInsertBackdrop && (
          <g>
          {crowdKind && !isVehicleCab && (
            <StickCrowd
              kind={crowdKind}
              ageGroup={crowdAgeGroup}
              era={activeBackdropScene?.era ?? (minimalUi ? "cu" : "nay")}
              highland={isHighlandBackdropNow}
              indoor={Boolean(activeBackdropScene && INDOOR_SETS.has(activeBackdropScene.set))}
              count={(lineBeat as any)?.crowdCount ?? activeAct?.crowdCount ?? (minimalUi ? 6 : 12)}
              width={lw}
              floorY={floorY - 6}
              scale={minimalUi ? storyCharScale : 1.4}
              frame={f}
              altarRight={Boolean(shot.prays && !prayingOverBody && !prayingLeft && backdropHasAltar)}
              noRightCrowd={isLonganSet || Boolean(lineBeat?.zone) || crowdWalkDx !== null}
              walkDx={crowdWalkDx}
              walkLeft={travelFlip}
              clear={[
                Math.min(
                  stillLeftX,
                  showRightInStory ? stillRightX : stillLeftX,
                  showThirdInStory ? stillThirdX : stillLeftX,
                  showFourthInStory ? stillFourthX : stillLeftX,
                  showFifthInStory ? stillFifthX : stillLeftX,
                  showSixthInStory ? stillSixthX : stillLeftX,
                  showSeventhInStory ? stillSeventhX : stillLeftX,
                ) - (lineBeat?.left?.pose === "lie_ground" ? 260 : 140),
                isLonganSet
                  ? lw + 400
                  : Math.max(
                      stillLeftX,
                      showRightInStory ? stillRightX : stillLeftX,
                      showThirdInStory ? stillThirdX : stillLeftX,
                      showFourthInStory ? stillFourthX : stillLeftX,
                      showFifthInStory ? stillFifthX : stillLeftX,
                      showSixthInStory ? stillSixthX : stillLeftX,
                      showSeventhInStory ? stillSeventhX : stillLeftX,
                    ) + (lineBeat?.right?.pose === "lie_ground" ? 260 : 140),
              ]}
              eerie={minimalUi}
              mekong={["mekong_canal", "stilt_house", "stilt_interior", "khmer_pagoda", "swamp_shrine"].includes(activeBackdropScene?.set ?? "")}
              seat={crowdSeat ?? undefined}
              seated={crowdSeat !== null && (() => {
                // decided once per scene, so nobody in the background pops up and down between lines
                if (crowdSeat && activeBackdropScene?.seating) return activeBackdropScene.seating === "sit";
                const all = effectiveActBeats ?? [];
                const down = all.filter((b) => [b.left, b.right, b.third].some((c) => c && !c.hidden && (c.pose === "sit_floor" || c.pose === "sit_floor_eat"))).length;
                return down > 0 && down * 2 >= all.length;
              })()}
              formal={["communal_house", "village_hall", "shrine", "altar_room", "rustic_altar", "ancient_altar"].includes(activeBackdropScene?.set ?? "")}
              feeling={(() => {
                const moods = [lineBeat?.left, lineBeat?.right, lineBeat?.third].filter((c) => c && !c.hidden).map((c) => String(c?.mood ?? ""));
                const any = (...m: string[]) => moods.some((x) => m.includes(x));
                return any("shock") ? "shock" : any("sad", "cry") ? "sad" : any("happy", "celebrate", "love") ? "happy" : any("serious", "confused", "scheming", "angry") ? "tense" : "calm";
              })()}
            />
          )}
          {castBenches}
          <DepthSort>
          {!isVehicleCab && (() => {
            const isChairPose = (p?: StickPose) => p === "sit" || p === "sit_eat" || p === "sit_type";
            const isFloorSitPose = (p?: StickPose) => p === "sit_floor" || p === "sit_floor_eat" || isChairPose(p);
            const setNow = activeBackdropScene?.set;
            const allowsTeaTable =
              !setNow ||
              ["main_room", "old_room", "rich_house_interior", "rural_tiled_house", "rural_mud_interior", "cafe", "house_front", "rural_red_yard", "rural_mud_yard", "stilt_interior", "highland_interior"].includes(setNow);
            const leftVisNow = !leftInBed && !lineBeat?.left?.hidden;
            const rightVisNow = !rightInBed && showRightInStory && !lineBeat?.right?.hidden;
            const thirdVisNow = showThirdInStory && !lineBeat?.third?.hidden;
            const fourthVisNow = showFourthInStory && !lineBeat?.fourth?.hidden;
            const fifthVisNow = showFifthInStory && !lineBeat?.fifth?.hidden;
            const sixthVisNow = showSixthInStory && !lineBeat?.sixth?.hidden;
            const seventhVisNow = showSeventhInStory && !lineBeat?.seventh?.hidden;
            const leftSit = leftVisNow && isChairPose(activeLeftPose);
            const rightSit = rightVisNow && isChairPose(activeRightPose);
            const thirdSit = thirdVisNow && isChairPose(finalThirdPose);
            const fourthSit = fourthVisNow && isChairPose(finalFourthPose);
            const fifthSit = fifthVisNow && isChairPose(finalFifthPose);
            const sixthSit = sixthVisNow && isChairPose(finalSixthPose);
            const seventhSit = seventhVisNow && isChairPose(finalSeventhPose);
            const anyoneSeatedNow =
              (leftVisNow && isFloorSitPose(activeLeftPose)) ||
              (rightVisNow && isFloorSitPose(activeRightPose)) ||
              (thirdVisNow && isFloorSitPose(finalThirdPose)) ||
              (fourthVisNow && isFloorSitPose(finalFourthPose)) ||
              (fifthVisNow && isFloorSitPose(finalFifthPose)) ||
              (sixthVisNow && isFloorSitPose(finalSixthPose)) ||
              (seventhVisNow && isFloorSitPose(finalSeventhPose));
            const someoneHoldsThermos =
              wideLeftProp === "thermos" || wideRightProp === "thermos" || thirdProp === "thermos" || fourthProp === "thermos" || fifthProp === "thermos" || sixthProp === "thermos" || seventhProp === "thermos";
            const anchorCenterX = seatedGroup ? 960 : (staticLeftBase + staticRightBase) / 2;
            // Never draw a tea_floor / meal_floor mat under people who are all standing & bowing (fixes L327!)
            const effectiveSetPiece =
              (setPieceNow === "tea_floor" || setPieceNow === "meal_floor") && !anyoneSeatedNow ? undefined : setPieceNow;
            if (effectiveSetPiece) {
              // whoever sits at the meal without eating has put the bowl down on the mat
              const isResting = (p?: StickPose) => p === "sit_floor" || p === "sit";
              const mealBowls = [
                leftVisNow && isResting(activeLeftPose),
                rightVisNow && isResting(activeRightPose),
                thirdVisNow && isResting(finalThirdPose),
                fourthVisNow && isResting(finalFourthPose),
                fifthVisNow && isResting(finalFifthPose),
                sixthVisNow && isResting(finalSixthPose),
                seventhVisNow && isResting(finalSeventhPose),
              ].filter(Boolean).length;
              return <SetPiece bowls={mealBowls} wine={activeRunMeta?.wine} kind={effectiveSetPiece} x={minimalUi ? anchorCenterX : (wideLeftX + wideRightX) / 2} y={floorY - 6} scale={minimalUi ? storyCharScale : 1.4} frame={f} hideThermos={someoneHoldsThermos} />;
            }
            // Pre-render the wooden tea table across the entire room/yard stretch whenever anyone sits on a chair
            // (NEVER pops in/out mid-scene, and NEVER placed on village/forest roads or inside cars!)
            const showAutoTable = minimalUi && allowsTeaTable && (Boolean(activeRunMeta?.autoTable) || leftSit || rightSit || thirdSit || fourthSit || fifthSit || sixthSit || seventhSit);
            if (showAutoTable) {
              const tableX =
                runHasL && runHasR
                  ? anchorCenterX
                  : onlyLeftVisible
                    ? staticLeftBase + (leftFaceFlip ? -205 : 205)
                    : onlyRightVisible
                      ? staticRightBase + (rightFaceFlip ? -205 : 205)
                      : anchorCenterX;
              return <SetPiece kind="tea_table" x={Math.max(220, Math.min(lw - 220, tableX))} y={floorY - 6} scale={storyCharScale} frame={f} hideThermos={someoneHoldsThermos} />;
            }
            return null;
          })()}

          {/* World-anchored crimson scarf draped over the longan tree branch during hanging preparation (L144-L150 & L164-L165) */}
          {longanScarfPhase !== "none" && (() => {
            const bx = longanBranchX;
            const by = longanBranchY;
            const breeze = Math.sin(f * 0.055) * 6;
            if (longanScarfPhase === "throw_drape") {
              // L144: Smoothly lifts crimson scarf up and drapes it OVER the longan branch (bx, by)
              const k = ease01(lineP / 0.55);
              const apexY = 620 + (by - 18 - 620) * k;
              const handX = bx + 28;
              const handY = 655;
              return (
                <g strokeLinecap="round" strokeLinejoin="round">
                  {/* Scarf strand rising from her hands up & arcing over the brown longan bough */}
                  <path
                    d={`M ${handX - 18} ${handY} Q ${bx - 22} ${(handY + apexY) * 0.5} ${bx - 8} ${apexY} Q ${bx + 2} ${apexY - 12} ${bx + 12} ${apexY + 6} Q ${bx + 28} ${(handY + apexY) * 0.55} ${handX + 8} ${handY}`}
                    fill="none"
                    stroke="#7A2D28"
                    strokeWidth={13}
                  />
                  <path
                    d={`M ${handX - 18} ${handY} Q ${bx - 22} ${(handY + apexY) * 0.5} ${bx - 8} ${apexY} Q ${bx + 2} ${apexY - 12} ${bx + 12} ${apexY + 6} Q ${bx + 28} ${(handY + apexY) * 0.55} ${handX + 8} ${handY}`}
                    fill="none"
                    stroke="#C04F46"
                    strokeWidth={5}
                    strokeDasharray="10 8"
                  />
                  {k > 0.72 && (
                    <g opacity={ease01((k - 0.72) / 0.28)}>
                      <rect x={bx - 16} y={by - 16} width={32} height={32} rx={7} fill="#6E2520" stroke="#1E1412" strokeWidth={3.5} />
                      <line x1={bx - 11} y1={by - 4} x2={bx + 11} y2={by - 4} stroke="#B84B42" strokeWidth={3} />
                      <line x1={bx - 11} y1={by + 6} x2={bx + 11} y2={by + 6} stroke="#B84B42" strokeWidth={3} />
                    </g>
                  )}
                </g>
              );
            }
            if (longanScarfPhase === "tied_below") {
              // L145-L146: Crimson scarf already knotted tightly over the longan branch, dangling as a noose right above weeping Cô Lan
              return (
                <g strokeLinecap="round" strokeLinejoin="round">
                  <rect x={bx - 16} y={by - 16} width={32} height={32} rx={7} fill="#6E2520" stroke="#1E1412" strokeWidth={3.5} />
                  <line x1={bx - 11} y1={by - 4} x2={bx + 11} y2={by - 4} stroke="#B84B42" strokeWidth={3} />
                  <line x1={bx - 11} y1={by + 6} x2={bx + 11} y2={by + 6} stroke="#B84B42" strokeWidth={3} />
                  <path d={`M ${bx} ${by + 16} Q ${bx + breeze * 0.5} ${by + 115} ${bx + breeze} ${by + 195}`} fill="none" stroke="#7A2D28" strokeWidth={13} />
                  <path d={`M ${bx} ${by + 16} Q ${bx + breeze * 0.5} ${by + 115} ${bx + breeze} ${by + 195}`} fill="none" stroke="#C04F46" strokeWidth={5} strokeDasharray="10 8" />
                  {/* Hanging knotted cloth loop swaying gently */}
                  <ellipse cx={bx + breeze} cy={by + 235} rx={24} ry={40} fill="none" stroke="#7A2D28" strokeWidth={11} />
                  <ellipse cx={bx + breeze} cy={by + 235} rx={24} ry={40} fill="none" stroke="#C04F46" strokeWidth={4} strokeDasharray="8 6" />
                  <circle cx={bx + breeze} cy={by + 195} r={10} fill="#6E2520" stroke="#1E1412" strokeWidth={3} />
                </g>
              );
            }
            if (longanScarfPhase === "empty_scarf") {
              // L164-L165: Loosened empty crimson scarf fluttering silently on the branch after the body is taken down
              return (
                <g strokeLinecap="round" strokeLinejoin="round">
                  <rect x={bx - 16} y={by - 16} width={32} height={32} rx={7} fill="#6E2520" stroke="#1E1412" strokeWidth={3.5} />
                  <path d={`M ${bx - 4} ${by + 15} Q ${bx - 18 + breeze} ${by + 110} ${bx - 6 + breeze * 1.4} ${by + 215}`} fill="none" stroke="#7A2D28" strokeWidth={11} />
                  <path d={`M ${bx + 5} ${by + 15} Q ${bx + 20 + breeze * 0.8} ${by + 95} ${bx + 12 + breeze * 1.3} ${by + 182}`} fill="none" stroke="#8A322C" strokeWidth={9} />
                </g>
              );
            }
            return null;
          })()}

          {minimalUi && lineBeat?.ghost ? (
            <Layer z={lineBeat.ghost.near ? 400 : -300}>
              <WhiteGhost
                ghost={lineBeat.ghost}
                before={sceneLineIdx > 0 && runIdAt(sceneLineIdx - 1) === activeRunMeta?.run ? effectiveActBeats?.[sceneLineIdx - 1]?.ghost : undefined}
                after={runIdAt(sceneLineIdx + 1) === activeRunMeta?.run ? effectiveActBeats?.[sceneLineIdx + 1]?.ghost : lineBeat.ghost}
                floorY={floorY - 6}
                sec={sec - lineT0}
                dur={lineT1 - lineT0}
                frame={f}
              />
            </Layer>
          ) : null}

          {minimalUi && lineBeat?.bikes?.map((b, i) => {
            const owner = ({left: 0, right: 1, third: 2, fourth: 3, fifth: 4, sixth: 5, seventh: 6} as const)[b.of];
            const ages = [effLeftAge, effRightAge, effThirdAge, effFourthAge, effFifthAge, effSixthAge, effSeventhAge];
            return (
              <Layer key={`bike-${b.of}-${i}`} z={-200 + (b.y ?? 0) * 0.1}>
                <LooseBikeArt bike={b} slot={slotOf(sceneCast[owner]) ?? owner} pedal={ages[owner] === "elder"} floorY={floorY - 6} scale={storyCharScale} sec={sec - lineT0} />
              </Layer>
            );
          })}

          {boardNow && boardPiece ? (
            <Layer z={-400}>
              <SpiritBoard
                x={BOARD_X}
                y={floorY - 6}
                board={boardNow}
                piece={boardPiece}
                frame={f}
                downSec={boardNow.down ? (effectiveActBeats?.[sceneLineIdx - 1]?.board?.down ? 9 : sec - lineT0 - Math.min(1.2, (lineT1 - lineT0) * 0.45)) : 0}
                opacity={effectiveActBeats?.[sceneLineIdx - 1]?.board || sceneLineIdx === 0 ? 1 : Math.min(1, (sec - lineT0) / 0.5)}
              />
            </Layer>
          ) : null}

          {/* Expressive Widescreen Main Cast (supports 1..5 named characters + vehicle_cab back-view + longan perch!) */}
          {splitK > 0 ? <rect x={splitX - 6} y={-20} width={12} height={lh + 40} fill="#F8F1E3" stroke="#111827" strokeWidth={4} /> : null}
          <clipPath id="sink-left"><rect x={-400} y={-600} width={lw + 800} height={600 + (leftAct?.clipY ?? lh)} /></clipPath>
          <clipPath id="sink-right"><rect x={-400} y={-600} width={lw + 800} height={600 + (rightAct?.clipY ?? lh)} /></clipPath>
          <Layer z={(leftAct?.y ?? floorY - 6 + placeOf("left").dy) - (floorY - 6) + (lineBeat?.left?.seat ?? 0)}>
          {leftVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "left";
            const isMyPerched = longanScarfSlot === "left" && longanScarfPhase === "perched_noose";
            const climbAscendK = isMyPerched ? (prevClimbLonganSlot === "left" ? 1 : ease01(lineP / 0.42)) : 0;
            const dropHangK = leftIsHanging && prevClimbLonganSlot === "left" ? ease01(lineP / 0.28) : 1;
            const leftScreenY =
              isVehicleCab
                ? 1095
                : isMyPerched
                  ? (floorY - 6) + (longanForkY - (floorY - 6)) * climbAscendK
                  : leftIsHanging && prevClimbLonganSlot === "left"
                    ? 860 + ((floorY - 6) - 860) * dropHangK
                    : leftAct?.y ?? (floorY - 6) + leftDepth * 46 + placeOf("left").dy;
            const leftScreenX =
              isVehicleCab
                ? wideLeftX
                : isMyPerched
                  ? longanBranchX + (longanForkX - longanBranchX) * climbAscendK
                  : leftAct?.x ?? leftEntryExit?.x ?? applyMotionDx(castLeftX, leftRig, leftDir.flip, (minimalUi ? storyCharScale : isSolo ? 1.48 : 1.38) * (1 + 0.2 * leftDepth), 150, lw - 150);
            const leftScaleNow = isVehicleCab ? 1.95 : (minimalUi ? storyCharScale : isSolo ? 1.48 : 1.38) * (1 + 0.2 * leftDepth) * placeOf("left").k;
            const leftPoseRaw: StickPose =
              isVehicleCab
                ? isCabDriver ? "drive" : "sit"
                : isMyPerched
                  ? climbAscendK < 1 ? "climb" : "stand"
                  : leftAct ? leftAct.pose : leftEntryExit ? leftEntryExit.pose : leftRig ? "stand" : activeLeftPose;
            const leftPoseNow: StickPose =
              rideOf("left") && !leftRig && !leftAct?.rig
                ? "ride_bike"
                : leftPoseRaw;
            const leftOpacityNow = leftVis * (leftEntryExit?.opacityMul ?? 1);
            const leftPropNow = isVehicleCab ? "none" : autoStoryPropFor(effLeftName, wideLeftProp);
            return (
              <g clipPath={leftAct?.clipY != null ? "url(#sink-left)" : undefined}>
                <BlendStickman
                  x={leftScreenX}
                  y={leftScreenY}
                  scale={leftScaleNow}
                  pose={leftPoseNow}
                  seat={stageSeat}
                  ride={rideOf("left")}
                  bikeSlot={bikeSlotOf("left")}
                  ward={isWard}
                  armCast={lineBeat?.left?.armCast} awake={lineBeat?.left?.awake}
                  handTo={handToOf("left")}
                  walkDist={!isVehicleCab && (leftAct || leftEntryExit || leftTravelDx !== null || leftWalking) ? leftAct?.dist ?? ((leftAct?.flip ?? leftEntryExit?.flip ?? leftDir.flip) ? -1 : 1) * leftScreenX : undefined}
                  mood={leftMood}
                  prop={leftPropNow}
                  holdIncense={leftPropNow === "incense" || (isSacredBowContext && !lineBeat?.left?.emptyHands)}
                  carSeat={isVehicleCab}
                  lineLocalFrame={sentenceLocalFrame}
                  gaze={leftDir.gaze}
                  hat={effLeftHat}
                  hair={effLeftHair}
                  flip={isVehicleCab ? false : leftAct?.flip ?? leftEntryExit?.flip ?? leftDir.flip}
                  colorKey={effLeftName}
                  colorSlot={slotOf(effLeftName)}
                  view={isVehicleCab ? "back" : leftAct?.view ?? leftEntryExit?.view ?? leftDir.view}
                  squash={isVehicleCab || leftAct || leftEntryExit ? 1 : leftFace.squash}
                  customRig={isVehicleCab || isMyPerched ? undefined : leftAct ? leftAct.rig : leftEntryExit ? undefined : leftRig}
                  age={effLeftAge}
                  gender={effLeftGender}
                  accessory={finalLeftAccessory}
                  outfit={effLeftOutfit}
                  talking={leftEntryExit ? false : minimalUi ? leftSpeak : isVoiceSpeakingNow && (isSolo ? true : teoTurn)}
                  color="#FFFFFF"
                  accent="#FFD60A"
                  label={minimalUi ? undefined : effLeftName}
                  bubble={minimalUi ? undefined : isAfterAllSpeech ? undefined : isSolo ? activeDialogue : bubble1}
                  bubbleOpacity={bubbleFadeOpacity}
                  bubbleLocalFrame={sentenceLocalFrame}
                  seed={1}
                  swapFrames={swapFrames}
                  eerie={minimalUi}
                  storyLook
                  moodFx={!minimalUi}
                  opacity={leftOpacityNow}
                  customPropSvg={isVehicleCab ? undefined : effLeftCustomPropSvg}
                  customOutfitColor={effLeftCustomOutfitColor}
                  customOutfitSvg={effLeftCustomOutfitSvg}
                  customHatSvg={effLeftCustomHatSvg}
                  prevPose={prevLeftPose}
                  blend={poseBlend}
                />
                {isMyPerched && (() => {
                  const bx = longanBranchX;
                  const by = longanBranchY;
                  const neckX = leftScreenX - 2;
                  const neckY = leftScreenY - 208;
                  const looped = prevClimbLonganSlot === "left" || lineP > 0.42;
                  return (
                    <g strokeLinecap="round" strokeLinejoin="round">
                      <rect x={bx - 16} y={by - 16} width={32} height={32} rx={7} fill="#6E2520" stroke="#1E1412" strokeWidth={3.5} />
                      <line x1={bx - 11} y1={by - 4} x2={bx + 11} y2={by - 4} stroke="#B84B42" strokeWidth={3} />
                      <line x1={bx - 11} y1={by + 6} x2={bx + 11} y2={by + 6} stroke="#B84B42" strokeWidth={3} />
                      <path d={looped ? `M ${bx} ${by + 16} Q ${bx - 22} ${(by + neckY) * 0.56} ${neckX - 10} ${neckY}` : `M ${bx} ${by + 16} Q ${bx + 4} ${by + 100} ${bx + 4} ${by + 180}`} fill="none" stroke="#7A2D28" strokeWidth={11} />
                      <path d={looped ? `M ${bx} ${by + 16} Q ${bx - 22} ${(by + neckY) * 0.56} ${neckX - 10} ${neckY}` : `M ${bx} ${by + 16} Q ${bx + 4} ${by + 100} ${bx + 4} ${by + 180}`} fill="none" stroke="#C04F46" strokeWidth={4.5} strokeDasharray="10 7" />
                      {looped && (<><ellipse cx={neckX} cy={neckY + 2} rx={21} ry={8.5} fill="#6E2520" stroke="#1E1412" strokeWidth={3.2} /><circle cx={neckX - 15} cy={neckY} r={7.5} fill="#9E3B33" stroke="#1E1412" strokeWidth={2.6} /></>)}
                    </g>
                  );
                })()}
              </g>
            );
          })()}
          </Layer>

          <Layer z={(rightAct?.y ?? floorY - 6 + placeOf("right").dy) - (floorY - 6) + (lineBeat?.right?.seat ?? 0)}>
          {showRightInStory && rightVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "right";
            const rightScaleNow = isVehicleCab ? 1.95 : (minimalUi ? storyCharScale : 1.38) * (1 + 0.2 * rightDepth) * placeOf("right").k;
            const rightScreenX = isVehicleCab
              ? wideRightX
              : rightAct?.x ?? rightEntryExit?.x ?? applyMotionDx(castRightX, rightRig, rightDir.flip, rightScaleNow, 150, lw - 150);
            const rightOpacityNow = rightVis * (rightEntryExit?.opacityMul ?? 1);
            const rightPoseRaw: StickPose = isVehicleCab ? (isCabDriver ? "drive" : "sit") : rightAct ? rightAct.pose : rightEntryExit ? rightEntryExit.pose : rightRig ? "stand" : activeRightPose;
            const rightPoseNow: StickPose =
              rideOf("right") && !rightRig && !rightAct?.rig
                ? "ride_bike"
                : rightPoseRaw;
            const rightPropNow = isVehicleCab ? "none" : autoStoryPropFor(effRightName, wideRightProp);
            return (
              <g clipPath={rightAct?.clipY != null ? "url(#sink-right)" : undefined}>
                <BlendStickman
                  x={rightScreenX}
                  y={isVehicleCab ? 1095 : rightAct?.y ?? (floorY - 6) + rightDepth * 46 + placeOf("right").dy}
                  scale={rightScaleNow}
                  pose={rightPoseNow}
                  seat={stageSeat}
                  ride={rideOf("right")}
                  bikeSlot={bikeSlotOf("right")}
                  ward={isWard}
                  armCast={lineBeat?.right?.armCast} awake={lineBeat?.right?.awake}
                  handTo={handToOf("right")}
                  walkDist={!isVehicleCab && (rightAct || rightEntryExit || rightTravelDx !== null || rightWalking) ? rightAct?.dist ?? ((rightAct?.flip ?? rightEntryExit?.flip ?? rightDir.flip) ? -1 : 1) * rightScreenX : undefined}
                  mood={rightMood}
                  prop={rightPropNow}
                  holdIncense={rightPropNow === "incense" || (isSacredBowContext && !lineBeat?.right?.emptyHands)}
                  carSeat={isVehicleCab}
                  lineLocalFrame={sentenceLocalFrame}
                  gaze={rightDir.gaze}
                  hat={effRightHat}
                  hair={effRightHair}
                  colorKey={effRightName}
                  colorSlot={slotOf(effRightName)}
                  view={isVehicleCab ? "back" : rightAct?.view ?? rightEntryExit?.view ?? rightDir.view}
                  squash={isVehicleCab || rightAct || rightEntryExit ? 1 : rightFace.squash}
                  customRig={isVehicleCab ? undefined : rightAct ? rightAct.rig : rightEntryExit ? undefined : rightRig}
                  age={effRightAge}
                  gender={effRightGender}
                  accessory={finalRightAccessory}
                  outfit={effRightOutfit}
                  talking={rightEntryExit ? false : minimalUi ? rightSpeak : isVoiceSpeakingNow && !teoTurn}
                  color="#FFFFFF"
                  accent="#30D5C8"
                  flip={isVehicleCab ? false : rightAct?.flip ?? rightEntryExit?.flip ?? rightDir.flip}
                  label={minimalUi ? undefined : effRightName}
                  bubble={minimalUi ? undefined : bubble2}
                  bubbleOpacity={bubbleFadeOpacity}
                  bubbleLocalFrame={sentenceLocalFrame}
                  seed={2}
                  swapFrames={swapFrames}
                  eerie={minimalUi}
                  storyLook
                  moodFx={!minimalUi}
                  opacity={rightOpacityNow}
                  customPropSvg={isVehicleCab ? undefined : effRightCustomPropSvg}
                  customOutfitColor={effRightCustomOutfitColor}
                  customOutfitSvg={effRightCustomOutfitSvg}
                  customHatSvg={effRightCustomHatSvg}
                  prevPose={prevRightPose}
                  blend={poseBlend}
                />
              </g>
            );
          })()}
          </Layer>

          {sunk && "slide" in sunk && (sunk.slide ?? 0) > 0.6 && (
            <g opacity={ease01(((sunk.slide ?? 0) - 0.6) * 2.5)} fill="none" stroke="#dff2f6" strokeLinecap="round">
              {[0, 1, 2].map((i) => {
                const k = ((f / 40 + i / 3) % 1);
                return <ellipse key={i} cx={sunk.x} cy={746} rx={50 + 190 * k} ry={8 + 24 * k} strokeWidth={6} opacity={0.8 * (1 - k)} />;
              })}
              {Array.from({length: 9}, (_, i) => {
                const k = ((f / 26 + i * 0.37) % 1);
                return <circle key={i} cx={sunk.x - 80 + ((i * 47) % 160)} cy={742 - 46 * k} r={4 + (i % 3) * 3} strokeWidth={4} opacity={(1 - k) * ease01((sunk.under ?? 0) * 2)} />;
              })}
            </g>
          )}

          {!isVehicleCab && family.map((m, i) => {
            const x = FAMILY_X[i % FAMILY_X.length];
            const fromRight = x > BED_X;
            // Constant linear walking speed for arriving family members (ZERO acceleration!)
            const t = familyArriving ? Math.min(1, Math.max(0, (sentenceLocalFrame - 16 - i * 12) / 60)) : 1;
            if (t <= 0) return null;
            const startX = fromRight ? Math.min(lw + 120, x + 230) : Math.max(-120, x - 230);
            const famRuns = /chạy|lao vào|xông vào/i.test(curSpokenText);
            return (
              <BlendStickman
                key={m.name}
                x={startX + (x - startX) * t}
                y={floorY - 6}
                scale={m.age === "child" ? 1.7 : 1.75}
                pose={t < 1 ? (famRuns ? "run" : "walk") : m.speak ? "reach" : "stand"}
                mood={m.mood ?? "shock"}
                age={m.age}
                gender={m.gender}
                hair={m.hair}
                outfit="ao_ba_ba"
                colorKey={m.name}
                colorSlot={i + 3}
                view="side"
                flip={fromRight}
                gaze="forward"
                talking={Boolean(m.speak) && t >= 1}
                color="#FFFFFF"
                accent="#A78BFA"
                opacity={familyArriving ? Math.min(1, t * 3) : 1}
                seed={10 + i}
                swapFrames={swapFrames}
                eerie
                storyLook
                moodFx={false}
              />
            );
          })}

          {isCloseCombat && (lineBeat?.left?.pose === "slap" || lineBeat?.left?.pose === "punch" || lineBeat?.right?.pose === "slap" || lineBeat?.right?.pose === "punch") && (
            // Crisp comic impact flash + motion smear at the exact contact point between attacker and victim
            (() => {
              const cyc = (f % 36) / 36;
              const hit = cyc >= 0.38 && cyc <= 0.62;
              if (!hit) return null;
              const ix = (wideLeftX + wideRightX) / 2 + 25;
              const iy = floorY - 315;
              return (
                <g transform={`translate(${ix} ${iy})`} opacity={0.92}>
                  <path d="M -55 -28 Q -10 -46 18 -8" fill="none" stroke="#FEF08A" strokeWidth={7} strokeLinecap="round" opacity={0.75} />
                  <path d="M -46 8 Q -8 -10 14 6" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
                  <polygon points="0,-34 9,-10 34,-12 14,4 26,28 2,14 -20,30 -12,6 -34,-8 -8,-10" fill="#FEF08A" stroke="#EF4444" strokeWidth={4} />
                </g>
              );
            })()
          )}

          <Layer z={(thirdAct?.y ?? floorY - 6 + placeOf("third").dy) - (floorY - 6) + (lineBeat?.third?.seat ?? 0)}>
          {showThirdInStory && thirdVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "third";
            const isMyPerched = longanScarfSlot === "third" && longanScarfPhase === "perched_noose";
            const climbAscendK = isMyPerched ? (prevClimbLonganSlot === "third" ? 1 : ease01(lineP / 0.42)) : 0;
            const dropHangK = thirdIsHanging && prevClimbLonganSlot === "third" ? ease01(lineP / 0.28) : 1;
            const thirdScaleNow = isVehicleCab ? 1.95 : thirdIsHanging || isMyPerched ? 1.75 : seatedGroup ? storyCharScale * placeOf("third").k : fourPlusVisible ? storyCharScale : trioVisible ? 1.62 : 1.7;
            const thirdScreenX = isVehicleCab
              ? wideThirdX
              : isMyPerched
                ? longanBranchX + (longanForkX - longanBranchX) * climbAscendK
                : thirdAct?.x ?? thirdEntryExit?.x ?? applyMotionDx(wideThirdX, thirdRig, thirdDir.flip, thirdScaleNow, 150, lw - 150);
            const thirdScreenY = isVehicleCab
              ? 1095
              : isMyPerched
                ? (floorY - 6) + (longanForkY - (floorY - 6)) * climbAscendK
                : thirdIsHanging && prevClimbLonganSlot === "third"
                  ? 860 + ((floorY - 6) - 860) * dropHangK
                  : thirdAct?.y ??
                    (seatedGroup ? floorY - 6 + placeOf("third").dy : thirdIsHanging || !trioVisible || fourPlusVisible ? floorY - 6 : floorY - 30);
            const thirdOpacityNow = thirdVis * (thirdEntryExit?.opacityMul ?? 1);
            const thirdPoseRaw: StickPose = isVehicleCab
              ? isCabDriver ? "drive" : "sit"
              : isMyPerched
                ? climbAscendK < 1 ? "climb" : "stand"
                : thirdAct ? thirdAct.pose : thirdEntryExit ? thirdEntryExit.pose : thirdRig ? "stand" : thirdSpeak && finalThirdPose === "stand" ? "explain" : finalThirdPose;
            const thirdPoseNow: StickPose =
              rideOf("third") && !thirdRig && !thirdAct?.rig
                ? "ride_bike"
                : thirdPoseRaw;
            const thirdPropNow = isVehicleCab ? "none" : autoStoryPropFor(effThirdName, thirdProp);
            return (
              <g>
                <BlendStickman
                  x={thirdScreenX}
                  y={thirdScreenY}
                  scale={thirdScaleNow}
                  pose={thirdPoseNow}
                  seat={stageSeat}
                  ride={rideOf("third")}
                  bikeSlot={bikeSlotOf("third")}
                  ward={isWard}
                  armCast={lineBeat?.third?.armCast} awake={lineBeat?.third?.awake}
                  handTo={handToOf("third")}
                  walkDist={!isVehicleCab && (thirdAct || thirdEntryExit || thirdTravelDx !== null) ? thirdAct?.dist ?? ((thirdAct?.flip ?? thirdEntryExit?.flip ?? thirdDir.flip) ? -1 : 1) * thirdScreenX : undefined}
                  customRig={isVehicleCab || isMyPerched ? undefined : thirdAct ? thirdAct.rig : thirdEntryExit ? undefined : thirdRig}
                  mood={thirdMood}
                  prop={thirdPropNow}
                  holdIncense={thirdPropNow === "incense" || (isSacredBowContext && !lineBeat?.third?.emptyHands)}
                  carSeat={isVehicleCab}
                  lineLocalFrame={sentenceLocalFrame}
                  gaze={thirdDir.gaze}
                  hat={effThirdHat}
                  hair={effThirdHair}
                  colorKey={effThirdName}
                  colorSlot={slotOf(effThirdName)}
                  view={isVehicleCab ? "back" : thirdAct?.view ?? thirdEntryExit?.view ?? thirdDir.view}
                  age={effThirdAge}
                  gender={effThirdGender}
                  outfit={effThirdOutfit}
                  talking={thirdEntryExit ? false : thirdSpeak}
                  color="#FFFFFF"
                  accent="#A78BFA"
                  flip={isVehicleCab ? false : thirdAct?.flip ?? thirdEntryExit?.flip ?? thirdDir.flip}
                  seed={3}
                  swapFrames={swapFrames}
                  eerie
                  storyLook
                  moodFx={false}
                  opacity={thirdOpacityNow}
                  customPropSvg={isVehicleCab ? undefined : effThirdCustomPropSvg}
                  customOutfitColor={effThirdCustomOutfitColor}
                  customOutfitSvg={effThirdCustomOutfitSvg}
                  customHatSvg={effThirdCustomHatSvg}
                  prevPose={(prevLineBeat?.third?.pose as StickPose | undefined) ?? "stand"}
                  blend={poseBlend}
                />
                {isMyPerched && (() => {
                  const bx = longanBranchX;
                  const by = longanBranchY;
                  const neckX = thirdScreenX - 2;
                  const neckY = thirdScreenY - 208;
                  const looped = prevClimbLonganSlot === "third" || lineP > 0.42;
                  return (
                    <g strokeLinecap="round" strokeLinejoin="round">
                      <rect x={bx - 16} y={by - 16} width={32} height={32} rx={7} fill="#6E2520" stroke="#1E1412" strokeWidth={3.5} />
                      <line x1={bx - 11} y1={by - 4} x2={bx + 11} y2={by - 4} stroke="#B84B42" strokeWidth={3} />
                      <line x1={bx - 11} y1={by + 6} x2={bx + 11} y2={by + 6} stroke="#B84B42" strokeWidth={3} />
                      <path d={looped ? `M ${bx} ${by + 16} Q ${bx - 22} ${(by + neckY) * 0.56} ${neckX - 10} ${neckY}` : `M ${bx} ${by + 16} Q ${bx + 4} ${by + 100} ${bx + 4} ${by + 180}`} fill="none" stroke="#7A2D28" strokeWidth={11} />
                      <path d={looped ? `M ${bx} ${by + 16} Q ${bx - 22} ${(by + neckY) * 0.56} ${neckX - 10} ${neckY}` : `M ${bx} ${by + 16} Q ${bx + 4} ${by + 100} ${bx + 4} ${by + 180}`} fill="none" stroke="#C04F46" strokeWidth={4.5} strokeDasharray="10 7" />
                      {looped && (<><ellipse cx={neckX} cy={neckY + 2} rx={21} ry={8.5} fill="#6E2520" stroke="#1E1412" strokeWidth={3.2} /><circle cx={neckX - 15} cy={neckY} r={7.5} fill="#9E3B33" stroke="#1E1412" strokeWidth={2.6} /></>)}
                    </g>
                  );
                })()}
              </g>
            );
          })()}
          </Layer>

          <Layer z={(fourthAct?.y ?? floorY - 6 + placeOf("fourth").dy) - (floorY - 6) + (lineBeat?.fourth?.seat ?? 0)}>
          {showFourthInStory && fourthVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "fourth";
            const fourthScaleNow = isVehicleCab ? 1.95 : fourthIsHanging ? 1.75 : storyCharScale * placeOf("fourth").k;
            const fourthScreenX = isVehicleCab
              ? wideFourthX
              : fourthAct?.x ?? fourthEntryExit?.x ?? applyMotionDx(wideFourthX, fourthRig, fourthDir.flip, fourthScaleNow, 150, lw - 150);
            const fourthOpacityNow = fourthVis * (fourthEntryExit?.opacityMul ?? 1);
            const fourthPoseRaw: StickPose = isVehicleCab ? (isCabDriver ? "drive" : "sit") : fourthAct ? fourthAct.pose : fourthEntryExit ? fourthEntryExit.pose : fourthRig ? "stand" : fourthSpeak && finalFourthPose === "stand" ? "explain" : finalFourthPose;
            const fourthPoseNow: StickPose =
              rideOf("fourth") && !fourthRig && !fourthAct?.rig
                ? "ride_bike"
                : fourthPoseRaw;
            const fourthPropNow = isVehicleCab ? "none" : autoStoryPropFor(effFourthName, fourthProp);
            return (
              <BlendStickman
                x={fourthScreenX}
                y={isVehicleCab ? 1095 : fourthAct?.y ?? floorY - 6 + placeOf("fourth").dy}
                scale={fourthScaleNow}
                pose={fourthPoseNow}
                seat={stageSeat}
                  ride={rideOf("fourth")}
                  bikeSlot={bikeSlotOf("fourth")}
                  ward={isWard}
                  armCast={lineBeat?.fourth?.armCast} awake={lineBeat?.fourth?.awake}
                  handTo={handToOf("fourth")}
                walkDist={!isVehicleCab && (fourthAct || fourthEntryExit || fourthTravelDx !== null) ? fourthAct?.dist ?? ((fourthAct?.flip ?? fourthEntryExit?.flip ?? fourthDir.flip) ? -1 : 1) * fourthScreenX : undefined}
                customRig={isVehicleCab ? undefined : fourthAct ? fourthAct.rig : fourthEntryExit ? undefined : fourthRig}
                mood={fourthMood}
                prop={fourthPropNow}
                holdIncense={fourthPropNow === "incense" || (isSacredBowContext && !lineBeat?.fourth?.emptyHands)}
                carSeat={isVehicleCab}
                lineLocalFrame={sentenceLocalFrame}
                gaze={fourthDir.gaze}
                hat={effFourthHat}
                hair={effFourthHair}
                colorKey={effFourthName}
                colorSlot={slotOf(effFourthName)}
                view={isVehicleCab ? "back" : fourthAct?.view ?? fourthEntryExit?.view ?? fourthDir.view}
                age={effFourthAge}
                gender={effFourthGender}
                outfit={effFourthOutfit}
                talking={fourthEntryExit ? false : fourthSpeak}
                color="#FFFFFF"
                accent="#F472B6"
                flip={isVehicleCab ? false : fourthAct?.flip ?? fourthEntryExit?.flip ?? fourthDir.flip}
                seed={4}
                swapFrames={swapFrames}
                eerie
                storyLook
                moodFx={false}
                opacity={fourthOpacityNow}
                customPropSvg={isVehicleCab ? undefined : effFourthCustomPropSvg}
                customOutfitColor={effFourthCustomOutfitColor}
                customOutfitSvg={effFourthCustomOutfitSvg}
                customHatSvg={effFourthCustomHatSvg}
                prevPose={(prevLineBeat?.fourth?.pose as StickPose | undefined) ?? "stand"}
                blend={poseBlend}
              />
            );
          })()}
          </Layer>

          <Layer z={(fifthAct?.y ?? floorY - 6 + placeOf("fifth").dy) - (floorY - 6) + (lineBeat?.fifth?.seat ?? 0)}>
          {showFifthInStory && fifthVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "fifth";
            const fifthScaleNow = isVehicleCab ? 1.95 : fifthIsHanging ? 1.75 : storyCharScale * placeOf("fifth").k;
            const fifthScreenX = isVehicleCab
              ? wideFifthX
              : fifthAct?.x ?? fifthEntryExit?.x ?? applyMotionDx(wideFifthX, fifthRig, fifthDir.flip, fifthScaleNow, 150, lw - 150);
            const fifthOpacityNow = fifthVis * (fifthEntryExit?.opacityMul ?? 1);
            const fifthPoseRaw: StickPose = isVehicleCab ? (isCabDriver ? "drive" : "sit") : fifthAct ? fifthAct.pose : fifthEntryExit ? fifthEntryExit.pose : fifthRig ? "stand" : fifthSpeak && finalFifthPose === "stand" ? "explain" : finalFifthPose;
            const fifthPoseNow: StickPose =
              rideOf("fifth") && !fifthRig && !fifthAct?.rig
                ? "ride_bike"
                : fifthPoseRaw;
            const fifthPropNow = isVehicleCab ? "none" : autoStoryPropFor(effFifthName, fifthProp);
            return (
              <BlendStickman
                x={fifthScreenX}
                y={isVehicleCab ? 1095 : fifthAct?.y ?? floorY - 6 + placeOf("fifth").dy}
                scale={fifthScaleNow}
                pose={fifthPoseNow}
                seat={stageSeat}
                  ride={rideOf("fifth")}
                  bikeSlot={bikeSlotOf("fifth")}
                  ward={isWard}
                  armCast={lineBeat?.fifth?.armCast} awake={lineBeat?.fifth?.awake}
                  handTo={handToOf("fifth")}
                walkDist={!isVehicleCab && (fifthAct || fifthEntryExit || fifthTravelDx !== null) ? fifthAct?.dist ?? ((fifthAct?.flip ?? fifthEntryExit?.flip ?? fifthDir.flip) ? -1 : 1) * fifthScreenX : undefined}
                customRig={isVehicleCab ? undefined : fifthAct ? fifthAct.rig : fifthEntryExit ? undefined : fifthRig}
                mood={fifthMood}
                prop={fifthPropNow}
                holdIncense={fifthPropNow === "incense" || (isSacredBowContext && !lineBeat?.fifth?.emptyHands)}
                carSeat={isVehicleCab}
                lineLocalFrame={sentenceLocalFrame}
                gaze={fifthDir.gaze}
                hat={effFifthHat}
                hair={effFifthHair}
                colorKey={effFifthName}
                colorSlot={slotOf(effFifthName)}
                view={isVehicleCab ? "back" : fifthAct?.view ?? fifthEntryExit?.view ?? fifthDir.view}
                age={effFifthAge}
                gender={effFifthGender}
                outfit={effFifthOutfit}
                talking={fifthEntryExit ? false : fifthSpeak}
                color="#FFFFFF"
                accent="#38BDF8"
                flip={isVehicleCab ? false : fifthAct?.flip ?? fifthEntryExit?.flip ?? fifthDir.flip}
                seed={5}
                swapFrames={swapFrames}
                eerie
                storyLook
                moodFx={false}
                opacity={fifthOpacityNow}
                customPropSvg={isVehicleCab ? undefined : effFifthCustomPropSvg}
                customOutfitColor={effFifthCustomOutfitColor}
                customOutfitSvg={effFifthCustomOutfitSvg}
                customHatSvg={effFifthCustomHatSvg}
                prevPose={(prevLineBeat?.fifth?.pose as StickPose | undefined) ?? "stand"}
                blend={poseBlend}
              />
            );
          })()}
          </Layer>

          <Layer z={(sixthAct?.y ?? floorY - 6 + placeOf("sixth").dy) - (floorY - 6) + (lineBeat?.sixth?.seat ?? 0)}>
          {showSixthInStory && sixthVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "sixth";
            const sixthScaleNow = isVehicleCab ? 1.95 : sixthIsHanging ? 1.75 : storyCharScale * placeOf("sixth").k;
            const sixthScreenX = isVehicleCab
              ? wideSixthX
              : sixthAct?.x ?? sixthEntryExit?.x ?? applyMotionDx(wideSixthX, sixthRig, sixthDir.flip, sixthScaleNow, 150, lw - 150);
            const sixthOpacityNow = sixthVis * (sixthEntryExit?.opacityMul ?? 1);
            const sixthPoseRaw: StickPose = isVehicleCab ? (isCabDriver ? "drive" : "sit") : sixthAct ? sixthAct.pose : sixthEntryExit ? sixthEntryExit.pose : sixthRig ? "stand" : sixthSpeak && finalSixthPose === "stand" ? "explain" : finalSixthPose;
            const sixthPoseNow: StickPose =
              rideOf("sixth") && !sixthRig && !sixthAct?.rig
                ? "ride_bike"
                : sixthPoseRaw;
            const sixthPropNow = isVehicleCab ? "none" : autoStoryPropFor(effSixthName, sixthProp);
            return (
              <BlendStickman
                x={sixthScreenX}
                y={isVehicleCab ? 1095 : sixthAct?.y ?? floorY - 6 + placeOf("sixth").dy}
                scale={sixthScaleNow}
                pose={sixthPoseNow}
                seat={stageSeat}
                  ride={rideOf("sixth")}
                  bikeSlot={bikeSlotOf("sixth")}
                  ward={isWard}
                  armCast={lineBeat?.sixth?.armCast} awake={lineBeat?.sixth?.awake}
                  handTo={handToOf("sixth")}
                walkDist={!isVehicleCab && (sixthAct || sixthEntryExit || sixthTravelDx !== null) ? sixthAct?.dist ?? ((sixthAct?.flip ?? sixthEntryExit?.flip ?? sixthDir.flip) ? -1 : 1) * sixthScreenX : undefined}
                customRig={isVehicleCab ? undefined : sixthAct ? sixthAct.rig : sixthEntryExit ? undefined : sixthRig}
                mood={sixthMood}
                prop={sixthPropNow}
                holdIncense={sixthPropNow === "incense" || (isSacredBowContext && !lineBeat?.sixth?.emptyHands)}
                carSeat={isVehicleCab}
                lineLocalFrame={sentenceLocalFrame}
                gaze={sixthDir.gaze}
                hat={effSixthHat}
                hair={effSixthHair}
                colorKey={effSixthName}
                colorSlot={slotOf(effSixthName)}
                view={isVehicleCab ? "back" : sixthAct?.view ?? sixthEntryExit?.view ?? sixthDir.view}
                age={effSixthAge}
                gender={effSixthGender}
                outfit={effSixthOutfit}
                talking={sixthEntryExit ? false : sixthSpeak}
                color="#FFFFFF"
                accent="#FB923C"
                flip={isVehicleCab ? false : sixthAct?.flip ?? sixthEntryExit?.flip ?? sixthDir.flip}
                seed={6}
                swapFrames={swapFrames}
                eerie
                storyLook
                moodFx={false}
                opacity={sixthOpacityNow}
                customPropSvg={isVehicleCab ? undefined : effSixthCustomPropSvg}
                customOutfitColor={effSixthCustomOutfitColor}
                customOutfitSvg={effSixthCustomOutfitSvg}
                customHatSvg={effSixthCustomHatSvg}
                prevPose={(prevLineBeat?.sixth?.pose as StickPose | undefined) ?? "stand"}
                blend={poseBlend}
              />
            );
          })()}
          </Layer>

          <Layer z={(seventhAct?.y ?? floorY - 6 + placeOf("seventh").dy) - (floorY - 6) + (lineBeat?.seventh?.seat ?? 0)}>
          {showSeventhInStory && seventhVis > 0.01 && (() => {
            const isCabDriver = isVehicleCab && cabDriverSlot === "seventh";
            const seventhScaleNow = isVehicleCab ? 1.95 : seventhIsHanging ? 1.75 : storyCharScale * placeOf("seventh").k;
            const seventhScreenX = isVehicleCab
              ? wideSeventhX
              : seventhAct?.x ?? seventhEntryExit?.x ?? applyMotionDx(wideSeventhX, seventhRig, seventhDir.flip, seventhScaleNow, 150, lw - 150);
            const seventhOpacityNow = seventhVis * (seventhEntryExit?.opacityMul ?? 1);
            const seventhPoseRaw: StickPose = isVehicleCab ? (isCabDriver ? "drive" : "sit") : seventhAct ? seventhAct.pose : seventhEntryExit ? seventhEntryExit.pose : seventhRig ? "stand" : seventhSpeak && finalSeventhPose === "stand" ? "explain" : finalSeventhPose;
            const seventhPoseNow: StickPose =
              rideOf("seventh") && !seventhRig && !seventhAct?.rig
                ? "ride_bike"
                : seventhPoseRaw;
            const seventhPropNow = isVehicleCab ? "none" : autoStoryPropFor(effSeventhName, seventhProp);
            return (
              <BlendStickman
                x={seventhScreenX}
                y={isVehicleCab ? 1095 : seventhAct?.y ?? floorY - 6 + placeOf("seventh").dy}
                scale={seventhScaleNow}
                pose={seventhPoseNow}
                seat={stageSeat}
                  ride={rideOf("seventh")}
                  bikeSlot={bikeSlotOf("seventh")}
                  ward={isWard}
                  armCast={lineBeat?.seventh?.armCast} awake={lineBeat?.seventh?.awake}
                  handTo={handToOf("seventh")}
                walkDist={!isVehicleCab && (seventhAct || seventhEntryExit || seventhTravelDx !== null) ? seventhAct?.dist ?? ((seventhAct?.flip ?? seventhEntryExit?.flip ?? seventhDir.flip) ? -1 : 1) * seventhScreenX : undefined}
                customRig={isVehicleCab ? undefined : seventhAct ? seventhAct.rig : seventhEntryExit ? undefined : seventhRig}
                mood={seventhMood}
                prop={seventhPropNow}
                holdIncense={seventhPropNow === "incense" || (isSacredBowContext && !lineBeat?.seventh?.emptyHands)}
                carSeat={isVehicleCab}
                lineLocalFrame={sentenceLocalFrame}
                gaze={seventhDir.gaze}
                hat={effSeventhHat}
                hair={effSeventhHair}
                colorKey={effSeventhName}
                colorSlot={slotOf(effSeventhName)}
                view={isVehicleCab ? "back" : seventhAct?.view ?? seventhEntryExit?.view ?? seventhDir.view}
                age={effSeventhAge}
                gender={effSeventhGender}
                outfit={effSeventhOutfit}
                talking={seventhEntryExit ? false : seventhSpeak}
                color="#FFFFFF"
                accent="#34D399"
                flip={isVehicleCab ? false : seventhAct?.flip ?? seventhEntryExit?.flip ?? seventhDir.flip}
                seed={7}
                swapFrames={swapFrames}
                eerie
                storyLook
                moodFx={false}
                opacity={seventhOpacityNow}
                customPropSvg={isVehicleCab ? undefined : effSeventhCustomPropSvg}
                customOutfitColor={effSeventhCustomOutfitColor}
                customOutfitSvg={effSeventhCustomOutfitSvg}
                customHatSvg={effSeventhCustomHatSvg}
                prevPose={(prevLineBeat?.seventh?.pose as StickPose | undefined) ?? "stand"}
                blend={poseBlend}
              />
            );
          })()}
          </Layer>
          </DepthSort>
          </g>
          )}
          {boardNow?.closeUp ? (
            <SpiritBoardCloseUp boards={(effectiveActBeats ?? []).map((b) => b?.board)} index={sceneLineIdx} sec={sec - lineT0} dur={lineT1 - lineT0} frame={f} w={lw} h={lh} />
          ) : null}
        </svg>
      </div>
    );
  }

  const portraitEntryExit = (
    side: "left" | "right" | "third",
    targetX: number,
  ): {x: number; pose: StickPose; flip: boolean; view: "side"} | null => {
    if (!minimalUi) return null;
    const me = lineBeat?.[side];
    if (!me || me.hidden) return null;
    if (me.enter === "walk" && !backdropLocationChanged && sceneLineIdx > 0 && sentenceLocalFrame < 64) {
      const t = sentenceLocalFrame / 64;
      const fromRight = targetX > W * 0.52;
      const startX = fromRight ? Math.min(W + 100, targetX + 240) : Math.max(-100, targetX - 240);
      return {x: startX + (targetX - startX) * t, pose: "walk", flip: fromRight, view: "side"};
    }
    if (me.exit === "walk" && lineP > 0.52) {
      const t = (lineP - 0.52) / 0.48;
      const toRight = targetX >= W * 0.5;
      const endX = toRight ? Math.min(W + 120, targetX + 240) : Math.max(-120, targetX - 240);
      return {x: targetX + (endX - targetX) * t, pose: "walk", flip: !toRight, view: "side"};
    }
    return null;
  };
  const pRunHasL = activeRunMeta ? activeRunMeta.hasLeft : leftVis > 0.01;
  const pRunHasR = activeRunMeta ? activeRunMeta.hasRight : showRightInStory && rightVis > 0.01;
  const pRunHasT = activeRunMeta ? activeRunMeta.hasThird : showThirdInStory;
  const pLeftBaseX = minimalUi && pRunHasL && !pRunHasR && !pRunHasT ? Math.round(W / 2) : choreographedLeftX;
  const pRightBaseX = minimalUi && pRunHasR && !pRunHasL && !pRunHasT ? Math.round(W / 2) : choreographedRightX;
  const pLeftEE = portraitEntryExit("left", pLeftBaseX);
  const pRightEE = portraitEntryExit("right", pRightBaseX);
  const pThirdEE = portraitEntryExit("third", thirdX);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
      }}
    >
      {/* Smoothly crossfaded Cartoon Settings per scene */}
      {timings.map((t, idx) => {
        const act = acts[idx] ?? acts[0];
        const w =
          idx === 0
            ? 1 - ramp(f, t.from + t.duration - 15, 30)
            : idx === timings.length - 1
              ? ramp(f, t.from - 15, 30)
              : fade(f, t.from - 15, 30, t.from + t.duration + 15);
        if (w <= 0.01) return null;
        const p = Math.max(0, Math.min(1, (f - t.from) / Math.max(1, t.duration)));
        const scText = voice.lines
          .filter((l) => l.scene === t.id)
          .map((l) => l.text)
          .join(" ");
        return (
          <div key={t.id} style={{position: "absolute", inset: 0, opacity: w}}>
            {renderSetting(resolveSceneSetting(act, scText), p, f, scText, act, idx)}
          </div>
        );
      })}

      {hasAiBg ? <AiBackdrop items={backdrops ?? []} voice={voice} still={minimalUi} stageFloor={FLOOR_Y / H} /> : null}

      {/* Unified Top Storyboard Card (y = 240..520) — Never overlaps characters or bottom subtitles */}
      <svg
        width={W}
        height={H}
        textRendering="geometricPrecision"
        shapeRendering="geometricPrecision"
        style={{position: "absolute", left: 0, top: 0}}
      >
        <g transform={`translate(${W / 2}, 380)`} style={{display: minimalUi ? "none" : undefined}}>
          <rect
            x={-410}
            y={-135}
            width={820}
            height={265}
            rx={32}
            fill="rgba(9, 21, 38, 0.86)"
            stroke="rgba(255, 214, 10, 0.55)"
            strokeWidth={4}
          />
          {/* Scene Badge */}
          {(() => {
            const badgeText = activeAct?.badge || `CẢNH ${activeSceneIdx + 1}`;
            const badgeW = Math.max(420, Math.min(680, badgeText.length * 16 + 70));
            return (
              <>
                <rect x={-badgeW / 2} y={-115} width={badgeW} height={42} rx={21} fill="#FFD60A" />
                <text
                  x={0}
                  y={-86}
                  textAnchor="middle"
                  fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
                  {...fitSvgText(badgeText, badgeW, 20, 28)}
                  fontWeight={900}
                  fill="#0F172A"
                >
                  {badgeText}
                </text>
              </>
            );
          })()}

          {/* Main Scene Headline */}
          <text
            x={0}
            y={-22}
            textAnchor="middle"
            fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
            {...fitSvgText(activeAct?.title || "CỐT TRUYỆN CHI TIẾT", 780, 32, 28)}
            fontWeight={900}
            fill="#FFFFFF"
          >
            {activeAct?.title || "CỐT TRUYỆN CHI TIẾT"}
          </text>

          {/* Two Stat Pills (Left & Right) */}
          <g transform="translate(-200, 36)">
            <rect x={-185} y={-28} width={370} height={54} rx={16} fill="#1E293B" stroke="#38BDF8" strokeWidth={3} />
            <text
              x={0}
              y={8}
              textAnchor="middle"
              fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
              {...fitSvgText(activeAct?.statLeft || "Chi tiết A", 370, 20, 28)}
              fontWeight={800}
              fill="#38BDF8"
            >
              {activeAct?.statLeft || "Chi tiết A"}
            </text>
          </g>
          <g transform="translate(200, 36)">
            <rect x={-185} y={-28} width={370} height={54} rx={16} fill="#1E293B" stroke="#FFD60A" strokeWidth={3} />
            <text
              x={0}
              y={8}
              textAnchor="middle"
              fontFamily="Be Vietnam Pro, Inter, system-ui, sans-serif"
              {...fitSvgText(activeAct?.statRight || "Chi tiết B", 370, 20, 28)}
              fontWeight={800}
              fill="#FFD60A"
            >
              {activeAct?.statRight || "Chi tiết B"}
            </text>
          </g>

          {/* Animated Progress / Comparison Bar at the bottom of the Storyboard Card */}
          <rect x={-360} y={86} width={720} height={18} rx={9} fill="#1E293B" />
          <rect x={-360} y={86} width={(720 * barPct) / 100} height={18} rx={9} fill="#22C55E" />
        </g>

        {/* Dynamic Scene-Level Objects (pre-rendered across the whole scene so props never pop in/out mid-scene!) + AI Custom SVG Objects */}
        {minimalUi ? null : renderDynamicSentenceObjects(
          activeSceneText,
          activeSetting,
          f,
          activeAct?.customSvg,
          currentSpokenLine?.text ?? "",
          sceneLineIdx,
          sceneLines.length,
          sentenceLocalFrame
        )}

        {/* background crowd (behind everyone): era villagers standing still, only breathing / blinking */}
        {crowdKind && (
          <StickCrowd
            kind={crowdKind}
            ageGroup={crowdAgeGroup}
            era={activeBackdropScene?.era ?? (minimalUi ? "cu" : "nay")}
            highland={isHighlandBackdropNow}
            count={(lineBeat as any)?.crowdCount ?? activeAct?.crowdCount ?? 9}
            width={W}
            floorY={FLOOR_Y}
            scale={1.5}
            frame={f}
            clear={[Math.min(leftX, rightX) - 60, Math.max(leftX, rightX) + 60]}
            eerie={minimalUi}
          />
        )}
        {gathered && hasThirdChar ? null : setPieceNow && <SetPiece kind={setPieceNow} x={(leftX + rightX) / 2} y={FLOOR_Y} scale={1.45} frame={f} />}
        {/* Expressive 2D Comic Characters acting out the mini-story (1, 2, 3, or 4 Stickmen!) */}
        {hasFourthChar && (
          <Stickman
            x={fourthX}
            y={fourthY}
            scale={1.25}
            pose={
              isInspectionMoment
                ? "tired"
                : activeSetting === "street_vendor" || activeSetting === "sidewalk_tea"
                  ? "sit"
                  : "think"
            }
            mood={isInspectionMoment ? "shock" : "happy"}
            prop="none"
            hat="cap"
            outfit="hoodie"
            talking={false}
            color="#E2E8F0"
            accent="#FB923C"
            label={minimalUi ? undefined : fourthLabel}
            seed={4}
            swapFrames={swapFrames}
            eerie={minimalUi}
            storyLook
          />
        )}

        {!isInsertBackdrop && leftVis > 0.01 && (
        <BlendStickman
          x={pLeftEE?.x ?? applyMotionDx(pLeftBaseX, leftRig, leftFaceFlip, (isSolo ? 1.62 : hasThirdChar ? 1.44 : 1.52) * (1 + 0.2 * leftDepth), 110, W - 110)}
          y={(leftY) + leftDepth * 46}
          scale={(isSolo ? 1.62 : hasThirdChar ? 1.44 : 1.52) * (1 + 0.2 * leftDepth)}
          seat={castSeat}
          pose={pLeftEE ? pLeftEE.pose : leftRig ? "stand" : finalLeftPose}
          walkDist={pLeftEE ? (pLeftEE.flip ? -1 : 1) * pLeftEE.x : leftWalking ? (leftFaceFlip ? -1 : 1) * choreographedLeftX : undefined}
          mood={leftMood}
          prop={finalLeftProp}
          holdIncense={finalLeftProp === "incense" || isSacredBowContext}
          hat={effLeftHat}
          hair={effLeftHair}
            flip={pLeftEE?.flip ?? leftFaceFlip}
            colorKey={effLeftName}
            colorSlot={slotOf(effLeftName)}
            view={pLeftEE?.view ?? leftFace.view}
            squash={pLeftEE ? 1 : leftFace.squash}
            customRig={pLeftEE ? undefined : leftRig}
            age={effLeftAge}
            gender={effLeftGender}
          accessory={finalLeftAccessory}
          outfit={effLeftOutfit}
          talking={pLeftEE ? false : minimalUi ? leftSpeak : isVoiceSpeakingNow && (isSolo ? true : teoTurn)}
          color="#FFFFFF"
          accent="#FFD60A"
          label={minimalUi ? undefined : effLeftName}
          bubble={minimalUi ? undefined : isAfterAllSpeech ? undefined : isSolo ? activeDialogue : bubble1}
          bubbleOpacity={bubbleFadeOpacity}
          bubbleLocalFrame={sentenceLocalFrame}
          seed={1}
          swapFrames={swapFrames}
            eerie={minimalUi}
            storyLook
            moodFx={!minimalUi}
            opacity={leftVis}
          customPropSvg={effLeftCustomPropSvg}
          customOutfitColor={effLeftCustomOutfitColor}
          customOutfitSvg={effLeftCustomOutfitSvg}
          customHatSvg={effLeftCustomHatSvg}
          prevPose={prevLeftPose}
            blend={poseBlend}
          />
        )}

        {!isInsertBackdrop && showRightInStory && rightVis > 0.01 && (
          <BlendStickman
            x={pRightEE?.x ?? applyMotionDx(pRightBaseX, rightRig, rightFaceFlip, (hasThirdChar ? 1.44 : 1.52) * (1 + 0.2 * rightDepth), 110, W - 110)}
            y={(rightY) + rightDepth * 46}
            scale={(hasThirdChar ? 1.44 : 1.52) * (1 + 0.2 * rightDepth)}
            seat={castSeat}
            pose={pRightEE ? pRightEE.pose : rightRig ? "stand" : finalRightPose}
            walkDist={pRightEE ? (pRightEE.flip ? -1 : 1) * pRightEE.x : rightWalking ? (rightFaceFlip ? -1 : 1) * choreographedRightX : undefined}
            mood={rightMood}
            prop={finalRightProp}
            holdIncense={finalRightProp === "incense" || isSacredBowContext}
            hat={effRightHat}
            hair={effRightHair}
            colorKey={effRightName}
            colorSlot={slotOf(effRightName)}
            view={pRightEE?.view ?? rightFace.view}
            squash={pRightEE ? 1 : rightFace.squash}
            customRig={pRightEE ? undefined : rightRig}
            age={effRightAge}
            gender={effRightGender}
            accessory={finalRightAccessory}
            outfit={effRightOutfit}
            talking={pRightEE ? false : minimalUi ? rightSpeak : isVoiceSpeakingNow && !teoTurn}
            color="#FFFFFF"
            accent="#30D5C8"
            flip={pRightEE?.flip ?? rightFaceFlip}
            label={minimalUi ? undefined : effRightName}
            bubble={minimalUi ? undefined : bubble2}
            bubbleOpacity={bubbleFadeOpacity}
            bubbleLocalFrame={sentenceLocalFrame}
            seed={2}
            swapFrames={swapFrames}
            eerie={minimalUi}
            storyLook
            moodFx={!minimalUi}
            opacity={rightVis}
            customPropSvg={effRightCustomPropSvg}
            customOutfitColor={effRightCustomOutfitColor}
            customOutfitSvg={effRightCustomOutfitSvg}
            customHatSvg={effRightCustomHatSvg}
            prevPose={prevRightPose}
            blend={poseBlend}
          />
        )}

        {!isInsertBackdrop && (hasThirdChar || showThirdInStory) && thirdVis > 0.01 && (
          <Stickman
            x={pThirdEE?.x ?? applyMotionDx(thirdX, thirdRig, lineBeat?.third?.face === "left", 1.38, 110, W - 110)}
            y={thirdY}
            scale={1.38}
            seat={castSeat}
            pose={pThirdEE ? pThirdEE.pose : thirdRig ? "stand" : thirdSpeak && finalThirdPose === "stand" ? "explain" : finalThirdPose}
            walkDist={pThirdEE ? (pThirdEE.flip ? -1 : 1) * pThirdEE.x : undefined}
            customRig={pThirdEE ? undefined : thirdRig}
            mood={thirdMood}
            prop={thirdProp}
            holdIncense={thirdProp === "incense" || isSacredBowContext}
            hat={effThirdHat}
            hair={effThirdHair}
            colorKey={effThirdName}
            colorSlot={slotOf(effThirdName)}
            view={pThirdEE?.view ?? (gathered ? "front" : lineBeat?.third?.face === "front" || lineBeat?.third?.face === "back" ? lineBeat.third.face : "side")}
            age={effThirdAge}
            gender={effThirdGender}
            outfit={minimalUi ? effThirdOutfit : (activeAct?.thirdOutfit ?? (isInspectionMoment ? "uniform" : "hoodie"))}
            talking={pThirdEE ? false : minimalUi ? thirdSpeak : false}
            color="#FFFFFF"
            accent="#A78BFA"
            flip={pThirdEE?.flip ?? (lineBeat?.third?.face !== "right")}
            label={minimalUi ? undefined : effThirdName}
            seed={3}
            swapFrames={swapFrames}
            eerie={minimalUi}
            storyLook
            moodFx={!minimalUi}
            opacity={thirdVis}
            customPropSvg={effThirdCustomPropSvg}
            customOutfitColor={effThirdCustomOutfitColor}
            customOutfitSvg={effThirdCustomOutfitSvg}
            customHatSvg={effThirdCustomHatSvg}
          />
        )}
        {gathered && hasThirdChar && setPieceNow ? <SetPiece kind={setPieceNow} x={(leftX + rightX) / 2} y={FLOOR_Y} scale={1.45} frame={f} /> : null}
      </svg>
    </div>
  );
};

