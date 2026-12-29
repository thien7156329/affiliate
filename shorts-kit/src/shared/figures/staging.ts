/**
 * Render-time staging rules for story videos (user feedback 2026-12-26, see docs/STAGING-RULES.md).
 * They run on every storyboard, old or new, so a bad beat can never bring these mistakes back:
 *   - a shoulder pole with two buckets only when the line is really about carrying one;
 *   - several people helping in the house: each one does a DIFFERENT job;
 *   - fear shows on the FACE: no hands clutching the head, no shaking;
 *   - a chase (`lead`) only when the line tells of one;
 *   - a bike / wheelchair belongs to its rider until they get off;
 *   - a patient with visitors is awake and sits up; the bed is in the middle, visitors beside it;
 *   - on a road, people going together all move: nobody stands still beside a walker.
 */
import type {StickMood, StickPose, StickProp} from "./Stickman";

export const STAGE_SLOTS = ["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const;
export type StageSlot = (typeof STAGE_SLOTS)[number];

const SHOULDER_POLE_RE = /(quang gánh|đòn gánh|đôi quang|gánh (nước|hàng|lúa|rau|phân|củi|gạo|thóc|đất|đôi|hai|theo|ra chợ))/iu;
const GRIEF_RE = /(đau đớn|đau xót|xót xa|khóc|nức nở|gào|tang|quỳ|gục|chết lặng|tuyệt vọng)/iu;
const CHASE_RE = /(đuổi|rượt|chạy|tháo thân|tẩu thoát|phóng|phi xe|vặn (hết )?ga|tăng ga|truy|co giò|cắm đầu)/iu;
/** "xua đuổi", "đánh đuổi" mean sending somebody away, nobody runs. */
const NOT_A_CHASE_RE = /(xua đuổi|đánh đuổi|đuổi (đi|về|khéo|việc|vong)|chạy chữa)/giu;
const STOPS_RE = /(dừng|đứng lại|đứng sững|khựng|chôn chân|xuống xe)/iu;
export const ROAD_SETS: ReadonlySet<string> = new Set(["village_road", "forest_road", "field", "city_street", "bridge"]);
const SEATED: ReadonlySet<string> = new Set(["sit", "sit_eat", "sit_floor", "sit_floor_eat"]);
const FRIGHT_MOTIONS: ReadonlySet<string> = new Set(["startle-jump", "crawl-scramble"]);
const FEAR_MOODS: ReadonlySet<string> = new Set(["shock", "cry", "sad", "confused"]);

/** One job each when people help around the house (order = who gets what). */
const CHORES: {pose: StickPose; prop?: StickProp}[] = [
  {pose: "sweep"},
  {pose: "stand", prop: "thermos"},
  {pose: "stand", prop: "bowl"},
  {pose: "wash"},
  {pose: "stand", prop: "water_bottle"},
  {pose: "stand", prop: "fan"},
];
const DRINKS: {pose: StickPose; prop?: StickProp}[] = [
  {pose: "stand", prop: "thermos"},
  {pose: "stand", prop: "water_bottle"},
  {pose: "stand", prop: "bowl"},
];
const DRINKS_RE = /(cốc|ly|ấm|chén|bình) (nước|trà|chè)/iu;

/** What a character rides. It belongs to the person and stays until the story says they got off. */
export type Ride = "bike" | "ebike" | "wheelchair" | "pillion";

const RIDE_RE =
  /(phóng (xe|đi|vù|vụt|vọt|vút|vèo|thẳng|một mạch|thoăn thoắt|hết)|phi xe|đạp xe|chạy xe|lái xe|xe đạp điện (chạy|vọt)|vặn (hết )?(cỡ )?(tay )?ga|vặn chìa khóa xe|rà ga|vít ga|tăng ga|cầm lái|tay lái|bàn đạp|bám đuôi|dắt xe)/iu;
const ON_BIKE_RE = /((dừng|đỗ|quay đầu) xe|bóp phanh|(trên|lên) yên|ghi đông|bánh xe)/iu;
const OFF_BIKE_RE = /(xuống xe|(vứt|quăng|bỏ)( phăng| vội)? xe|dựng xe|mất lái|nhấc bổng|đặt lên yên|tiến sát lại|đi bộ)/iu;
const NOT_A_BIKE_RE = /(xe lăn|xe máy|ô tô|xe tải|xe khách|xe hoa|xe ba gác|chạy xe ôm)/iu;
const BIKE_SETS: ReadonlySet<string> = new Set(["village_road", "forest_road", "field", "city_street", "bridge", "longan_crossroads", "rural_red_yard", "rural_mud_yard", "rich_house_yard", "house_front", "school_yard", "dinh_yard", "gate_yard"]);
/** poses that can be done in the saddle; anything else means the person is off the bike */
const SADDLE: ReadonlySet<string> = new Set(["stand", "travel", "walk", "run", "ride_bike", "explain", "wave", "point", "point-right", "think", "shrug", "step_back", "tired", "phone_call", "check_phone", "reach"]);
const BEDDED: ReadonlySet<string> = new Set(["lie_bed", "sit_bed"]);
const ASLEEP_RE = /(ngủ|bất tỉnh|mê man|hôn mê|bất động|mệt lả|ngất|thiếp đi)/iu;
/** crouching only when the line is about something on the ground, hiding or collapsing ("cúi gằm mặt" is a look, not a crouch) */
const CROUCH_RE = /(ngồi|quỳ|khom|cúi (xuống|người|nhặt)|lúi húi|nhặt|lượm|sụp|gục|khuỵu|soi|kiểm tra|xem xét|quan sát|bới|đào|rình|nấp|núp|nép|lục|xổm|co ro|rón rén|nhìn kỹ|sờ|ánh trăng|tấm gỗ|tấm ván)/iu;
const RISE_RE = /(đứng|dậy|bước|chạy|bật|xông|lao|nhổm|dọn|bưng|quay vào|bỏ đi|ra về)/iu;
const SIT_RE = /(ngồi|sà|ghế|ăn|uống|mâm|cơm|quỳ|gục|khuỵu|bệt)/iu;
const LEAVES_BED_RE = /(xuống giường|rời giường|xuất viện|ra viện|nhảy khỏi giường)/iu;
const LIFTING_RE = /(khiêng|lôi|kéo|cõng|bế|vác)/iu;
const SMILE_RE = /(nụ cười|cười tươi|tươi cười|bật cười)/iu;
const RESTLESS_RE = /(trằn trọc|không ngủ được|nín thở|chưa ngủ|mở mắt)/iu;

type Char = {
  prop?: StickProp;
  pose?: StickPose;
  mood?: StickMood;
  hidden?: boolean;
  lead?: boolean;
  motion?: string;
  move?: string;
  enter?: string;
  exit?: string;
  speak?: boolean;
  /** doing a job on this line: on their feet even if they sat before */
  busy?: boolean;
  ride?: Ride;
  boardSeat?: BoardSeat;
  leavingFrom?: number;
  /** lying in bed with open eyes: stays lying, also while talking */
  awake?: boolean | "brow" | "quilt";
};
type Beat = Partial<Record<StageSlot, Char>> & {board?: SpiritBoardBeat; bikes?: {of: string}[]};

/** The spirit board lying between the players on this line (drawn by SpiritBoard.tsx). */
/** The ghost of a woman in white (drawn by WhiteGhost.tsx). Put it on EVERY line on which the story says she is there. */
export type GhostBeat = {
  /** px in the 1920 px wide picture */
  x: number;
  /** px above the ground (negative = up) */
  y?: number;
  /** size, 1 = a grown-up */
  k?: number;
  view: "back" | "front";
  /** front view: empty black face | black eye holes, red mouth and tongue | faint smile */
  face?: "blank" | "terror" | "smile";
  pose?: "stand" | "point" | "offer" | "wave" | "branch" | "sit" | "sit_wave";
  /** she moves on to here during the line */
  to?: {x: number; y?: number};
  fast?: boolean;
  /** with `to`: the same speed all the way, to keep up with somebody who has `dash` */
  even?: boolean;
  flip?: boolean;
  /** degrees she leans */
  lean?: number;
  speak?: boolean;
  /** sits on the toilet behind the open washroom door */
  washroom?: boolean;
  /** in front of the people instead of behind them */
  near?: boolean;
};
export type SpiritBoardBeat = {
  /** fingers on the wooden piece */
  hands?: boolean;
  candles?: boolean;
  /** the piece slides to these letters / words, one after the other, and stays on the last one */
  to?: string[];
  /** the piece goes round this many times */
  ring?: number;
  shake?: boolean;
  /** thrown over */
  down?: boolean;
  /** the piece is not on the board yet */
  noPiece?: boolean;
  /** where the piece already lies when this act begins */
  at?: string;
  /** show nothing but the board and the fingers (every line on which the piece moves) */
  closeUp?: boolean;
  /** close-up: sleeve colours of L1, L2, R2, R1 */
  sleeves?: string[];
};
/** L1 R1 = near corners, L2 R2 = far corners, back / back2 = watching over the players' shoulders */
export type BoardSeat = "L1" | "L2" | "R2" | "R1" | "back" | "back2";
/** the group round the board is drawn bigger than people standing about, and a little higher (subtitles below) */
export const BOARD_ZOOM = 1.28;
export const BOARD_UP = -46;
const BOARD_SEATS: Record<BoardSeat, {x: number; dy: number; k: number}> = {
  L1: {x: -232, dy: 14, k: 1},
  // far players sit behind the far edge (y -92 on the board): their feet stay off it
  L2: {x: -124, dy: -116, k: 0.9},
  R2: {x: 124, dy: -116, k: 0.9},
  R1: {x: 232, dy: 14, k: 1},
  back: {x: -232, dy: -146, k: 0.86},
  back2: {x: 232, dy: -146, k: 0.86},
};
/** Everybody close round the board: head to head, never in a row. `boardSeat` in the data wins over the usual order. */
export const boardPlaces = (beat: Beat, order: readonly StageSlot[], center: number): Partial<Record<StageSlot, GroupPlace & {seat: BoardSeat}>> => {
  const shown = order.filter((s) => beat[s] && !beat[s]!.hidden);
  const n = shown.length;
  const free = (n <= 2 ? ["L1", "R1"] : n === 3 ? ["L1", "L2", "R1"] : ["L1", "L2", "R2", "R1", "back", "back2"]).filter(
    (seat) => !shown.some((s) => beat[s]!.boardSeat === seat),
  ) as BoardSeat[];
  const out: Partial<Record<StageSlot, GroupPlace & {seat: BoardSeat}>> = {};
  for (const s of shown) {
    const seat = beat[s]!.boardSeat ?? free.shift() ?? "back2";
    const p = BOARD_SEATS[seat];
    out[s] = {x: center + p.x * BOARD_ZOOM, dy: p.dy * BOARD_ZOOM + BOARD_UP, k: p.k * BOARD_ZOOM, seat};
  }
  // the board was thrown over: everybody is on their feet, huddled together to the left of it
  if (beat.board?.down) {
    const row = shown.filter((s) => out[s]).sort((a, b) => out[a]!.x - out[b]!.x);
    row.forEach((s, i) => Object.assign(out[s]!, {x: center - 290 - 122 * (row.length - 1 - i), dy: i % 2 ? -46 : -8, k: i % 2 ? 0.92 : 1}));
  }
  return out;
};

const BOARD_RE = /(con cơ|bàn (cầu )?cơ|cầu cơ)/iu;
const BOARD_OFF_RE = /(thu dọn|cất (bàn|bảng|đồ)|ra về)/iu;
/** Stories that did not mark the board themselves: put it down for a stretch that is clearly a seance. */
const findBoard = (beats: Beat[], run: number[], textAt: (li: number) => string) => {
  if (run.some((li) => beats[li].board)) return;
  const hits = run.filter((li) => BOARD_RE.test(textAt(li)) && STAGE_SLOTS.filter((s) => beats[li][s] && !beats[li][s]!.hidden).length >= 3);
  if (hits.length < 4) return;
  let hands = false;
  let down = false;
  for (const li of run) {
    if (li < hits[0]) continue;
    const text = textAt(li);
    if (BOARD_OFF_RE.test(text)) break;
    if (/(ngón tay|đặt tay|con cơ .*(trượt|lướt|xoay|rung|chạy))/iu.test(text)) hands = true;
    if (/(hất|lật|đạp) (đổ|tung|văng)/iu.test(text)) down = true;
    const to = [...text.matchAll(/(?:ô chữ|(?:tới|sang|về|ở) (?:ô )?chữ) ([\p{Lu}][\p{L}]*)/gu)].map((m) => m[1]);
    beats[li].board = down ? {down: true} : {hands, candles: true, ...(to.length ? {to} : /(xoay|vòng)/iu.test(text) && hands ? {ring: 2} : {}), ...(/rung|run (lên )?bần bật/iu.test(text) ? {shake: true} : {}), ...(hands && /(con cơ|miếng gỗ).*(trượt|lướt|xoay|rung|chạy|dừng)/iu.test(text) ? {closeUp: true} : {})};
  }
};
/** Round the board people squat to look at it, and once they have sat down to play they stay seated. */
const seatAtBoard = (beats: Beat[], run: number[]) => {
  let playing = false;
  for (const li of run) {
    const b = beats[li].board;
    if (!b) continue;
    const shown = STAGE_SLOTS.map((s) => beats[li][s]).filter((c): c is Char => Boolean(c && !c.hidden));
    if (shown.filter((c) => c.pose === "sit_floor").length >= 2) playing = true;
    if (b.down) {
      // nobody stays sitting beside a board that was just thrown over
      for (const c of shown) if (!c.pose || SEATED.has(c.pose)) Object.assign(c, {pose: "stand", busy: true});
      continue;
    }
    for (const c of shown) {
      if (c.busy || c.ride || c.exit === "walk" || c.leavingFrom !== undefined) continue;
      c.pose = playing ? "sit_floor" : "crouch_inspect";
      delete c.motion;
      delete c.move;
    }
  }
};

const UPRIGHT: ReadonlySet<string> = new Set(["stand", "explain", "think", "shrug", "point", "tired"]);
/** Nobody bobs up and down: one or two lines sitting among standing ones (or the other way round) are only kept when the line tells of it. */
const keepPosture = (beats: Beat[], run: number[], textAt: (li: number) => string) => {
  for (const slot of STAGE_SLOTS) {
    const at = (p: number) => {
      const c = p >= 0 && p < run.length ? beats[run[p]][slot] : undefined;
      return c && !c.hidden && !c.motion && !c.busy && !c.ride && !c.enter && !c.exit && !c.boardSeat ? c : undefined;
    };
    const kind = (p: number) => {
      const pose = at(p) ? at(p)!.pose ?? "stand" : "";
      return UPRIGHT.has(pose) ? "up" : pose === "sit_floor" || pose === "sit" ? "down" : "";
    };
    for (let p = 1; p < run.length - 1; p++) {
      const k = kind(p);
      if (!k || !kind(p - 1) || kind(p - 1) === k) continue;
      let end = p;
      while (kind(end + 1) === k) end++;
      if (end - p > 1 || !kind(end + 1)) continue;
      const lines = run.slice(p, end + 1);
      if (lines.some((li) => (k === "up" ? RISE_RE : SIT_RE).test(textAt(li)))) continue;
      const pose = at(p - 1)!.pose ?? "stand";
      for (const li of lines) beats[li][slot]!.pose = pose;
    }
  }
};

const MEAL_RE = /(?:^|[\s,.:;!?])(ăn|cơm|bữa|mâm|gắp|nhai|húp|đũa)(?=$|[\s,.:;!?])/iu;
/** How many lines in a row people go on eating when the story has moved on to something else. */
const EAT_LINES = 2;
/**
 * Nobody eats with every sentence of a long talk over a meal: whoever speaks puts the bowl down, and the others stop
 * too once the talk is no longer about the food. They stay seated; the bowls then stand on the mat (MealSet).
 */
const mealManners = (beats: Beat[], run: number[], textAt: (li: number) => string) => {
  let since = 0;
  for (const li of run) {
    const shown = STAGE_SLOTS.map((s) => beats[li][s]).filter((c): c is Char => Boolean(c && !c.hidden));
    const eaters = shown.filter((c) => c.pose === "sit_floor_eat" || c.pose === "sit_eat");
    if (!eaters.length) continue;
    const talk = shown.some((c) => c.speak);
    since = !talk && MEAL_RE.test(textAt(li)) ? 1 : since + 1;
    for (const c of eaters) if (c.speak || since > EAT_LINES) c.pose = c.pose === "sit_eat" ? "sit" : "sit_floor";
  }
};

/** Walking in and out of the picture (screen px per second): a normal walk (about one full step cycle a second), whatever the length of the sentence. */
export const STROLL = 175;
export const BIKE_LEAVE = 300;
/**
 * Somebody who walks off goes on walking during the next lines until they are out of the picture. (They used to have
 * to be gone when the sentence ended, so on a short sentence they rushed.)
 */
const finishExits = (beats: Beat[], run: number[], durAt: (li: number) => number) => {
  run.forEach((li, pos) => {
    for (const slot of STAGE_SLOTS) {
      const c = beats[li][slot];
      if (!c || c.hidden || c.exit !== "walk" || c.leavingFrom !== undefined) continue;
      let left = 1850 / (c.ride ? BIKE_LEAVE : STROLL) - durAt(li) * 0.5;
      for (let p = pos + 1; p < run.length && left > 0; p++) {
        const next = beats[run[p]][slot];
        if (next && !next.hidden) break;
        beats[run[p]][slot] = {...c, hidden: false, speak: false, enter: undefined, exit: undefined, leavingFrom: li};
        left -= durAt(run[p]);
      }
    }
  });
};

/** Fix one same-place stretch of beats in place. `run` = line indexes, `textAt` / `setAt` by line index. */
export const normalizeStaging = (
  beats: Beat[],
  run: number[],
  textAt: (li: number) => string,
  setAt: (li: number) => string | undefined,
  durAt: (li: number) => number = () => 5,
) => {
  run.forEach((li, pos) => {
    const beat = beats[li];
    const text = textAt(li);
    const onRoad = ROAD_SETS.has(setAt(li) ?? "");
    const isChase = CHASE_RE.test(text.replace(NOT_A_CHASE_RE, " "));
    // the storyboard gives every helper the same "carry": hand out different jobs instead
    const helpers = STAGE_SLOTS.map((s) => beat[s]).filter((c): c is Char => Boolean(c && !c.hidden && c.pose === "carry_pole"));
    if (helpers.length >= 2 && !SHOULDER_POLE_RE.test(text) && !LIFTING_RE.test(text)) {
      const jobs = DRINKS_RE.test(text) ? DRINKS : CHORES;
      helpers.forEach((c, i) => Object.assign(c, {prop: undefined, busy: true}, jobs[i % jobs.length]));
    }
    for (const slot of STAGE_SLOTS) {
      const c = beat[slot];
      if (!c || c.hidden) continue;
      const before = pos > 0 ? beats[run[pos - 1]][slot] : undefined;
      const seatedBefore = before && !before.hidden && before.pose && SEATED.has(before.pose) ? before.pose : undefined;
      const calm: StickPose = seatedBefore === "sit_eat" ? "sit" : seatedBefore === "sit_floor_eat" ? "sit_floor" : seatedBefore ?? "stand";
      if (c.pose === "carry_pole" && !SHOULDER_POLE_RE.test(text)) c.pose = calm;
      if (c.pose === "panic" || (c.pose === "despair" && !GRIEF_RE.test(text))) {
        c.pose = calm;
        if (!c.mood || !FEAR_MOODS.has(c.mood)) c.mood = "shock";
      }
      // no jumping or scrambling about with fright either: the face says it
      if (c.motion && FRIGHT_MOTIONS.has(c.motion)) {
        delete c.motion;
        c.mood = "shock";
      }
      if (c.pose === "crouch_inspect" && !beat.board && !beat.bikes?.length && !CROUCH_RE.test(text) && !STAGE_SLOTS.some((s) => beat[s] && !beat[s]!.hidden && beat[s]!.pose === "lie_ground")) {
        c.pose = calm;
        if (!c.mood) c.mood = "sad";
      }
      if (c.pose === "step_back") {
        c.pose = calm;
        c.mood = "shock";
      }
      if (c.lead && !isChase) {
        delete c.lead;
        if (c.pose === "travel" && !onRoad) c.pose = "stand";
      }
    }
    if (onRoad && !STOPS_RE.test(text)) {
      const shown = STAGE_SLOTS.map((s) => beat[s]).filter((c): c is Char => Boolean(c && !c.hidden));
      if (shown.some((c) => c.pose === "travel" && !c.lead)) {
        for (const c of shown) if ((c.pose ?? "stand") === "stand" && !c.motion) c.pose = "travel";
      }
    }
  });
  keepRides(beats, run, textAt, setAt);
  wakePatients(beats, run, textAt, setAt);
  keepPosture(beats, run, textAt);
  mealManners(beats, run, textAt);
  findBoard(beats, run, textAt);
  seatAtBoard(beats, run);
  finishExits(beats, run, durAt);
};

/**
 * Bikes stay with their rider: from the line where the story puts somebody on one to the line where they get off,
 * also while they stop at the roadside and talk. (Drawing them only on lines with the word "xe" made bikes vanish.)
 */
export const keepRides = (beats: Beat[], run: number[], textAt: (li: number) => string, setAt: (li: number) => string | undefined) => {
  const riding = new Set<StageSlot>();
  const canRide = (c?: Char): c is Char => Boolean(c && !c.hidden && !c.motion && (!c.ride || c.ride === "bike") && SADDLE.has(c.pose ?? "stand"));
  const moves = (c: Char) => c.pose === "travel" || c.pose === "run" || c.pose === "walk" || c.lead || c.enter === "walk" || c.exit === "walk" || c.move === "near" || c.move === "far";
  run.forEach((li, pos) => {
    const text = textAt(li);
    const beat = beats[li];
    if (!BIKE_SETS.has(setAt(li) ?? "") || OFF_BIKE_RE.test(text)) riding.clear();
    else if (!NOT_A_BIKE_RE.test(text)) {
      const all = ON_BIKE_RE.test(text);
      if (all || RIDE_RE.test(text)) {
        for (const slot of STAGE_SLOTS) {
          const c = beat[slot];
          if (!canRide(c) || riding.has(slot) || !(all || moves(c))) continue;
          riding.add(slot);
          // they were already on it while moving in the lines just before
          let first = -1;
          for (let p = pos - 1; p >= 0 && p >= pos - 8 && canRide(beats[run[p]][slot]) && !OFF_BIKE_RE.test(textAt(run[p])); p--) if (moves(beats[run[p]][slot]!)) first = p;
          if (first >= 0) for (let p = first; p < pos; p++) beats[run[p]][slot]!.ride = "bike";
        }
      }
    }
    for (const slot of STAGE_SLOTS) if (beat[slot]?.ride === "bike") riding.add(slot); // set by hand, or a trip that began in the act before
    // most of them got off (crouching, sitting down): then nobody is left alone in the saddle
    const shown = [...riding].filter((slot) => beat[slot] && !beat[slot]!.hidden);
    if (shown.length > 2 && shown.filter((slot) => !canRide(beat[slot])).length * 2 > shown.length) riding.clear();
    for (const slot of [...riding]) {
      const c = beat[slot];
      // their bike stands or lies there without a rider: they are off it (pushing it, mending the chain)
      if (beat.bikes?.some((b) => b.of === slot)) riding.delete(slot);
      else if (canRide(c)) {
        c.ride = "bike";
        // riding away on the last line of the scene: really ride out of the frame
        if (c.move === "far" && pos === run.length - 1 && !c.exit) c.exit = "walk";
      } else riding.delete(slot);
    }
  });
};

/** Whoever has visitors at the bedside is awake and sits up against the pillow; visitors sit on chairs, not on the floor. */
export const wakePatients = (beats: Beat[], run: number[], textAt: (li: number) => string, setAt: (li: number) => string | undefined) => {
  for (const slot of STAGE_SLOTS) {
    const lines = run.filter((li) => {
      const c = beats[li][slot];
      return c && !c.hidden && c.pose && BEDDED.has(c.pose);
    });
    if (!lines.length) continue;
    const ward = setAt(lines[0]) === "hospital";
    const visited = (li: number) => STAGE_SLOTS.some((s) => s !== slot && beats[li][s] && !beats[li][s]!.hidden);
    const speaks = lines.some((li) => beats[li][slot]!.speak);
    const awake = lines.some(visited) && ((ward && speaks) || !lines.some((li) => ASLEEP_RE.test(textAt(li))));
    for (const li of run) {
      const c = beats[li][slot];
      if (!c || c.hidden) continue;
      // a patient who "sits" on the ward sits in the bed, not on the floor beside it
      // … and keeps the bed for the whole stretch (the bed used to vanish on lines where the patient "stood" to talk)
      if (ward && !BEDDED.has(c.pose ?? "stand") && !c.motion && !c.ride && c.pose !== "travel" && !LEAVES_BED_RE.test(textAt(li))) c.pose = "sit_bed";
      if (awake && c.pose === "lie_bed" && !c.awake) c.pose = "sit_bed";
      if (c.pose === "sit_bed" && c.mood === "sad" && !GRIEF_RE.test(textAt(li))) c.mood = "serious";
      if (c.pose === "sit_bed" && SMILE_RE.test(textAt(li))) c.mood = "happy";
      if (c.pose === "lie_bed" && !c.awake && RESTLESS_RE.test(textAt(li))) c.mood = "confused";
    }
  }
  for (const li of run) {
    if (setAt(li) !== "hospital") continue;
    for (const slot of STAGE_SLOTS) if (beats[li][slot]?.pose === "sit_floor") beats[li][slot]!.pose = "sit";
  }
};

/** The slot lying or sitting in a bed during this stretch, if any. */
export const bedSlotOf = (beats: Beat[], run: number[]): StageSlot | undefined =>
  STAGE_SLOTS.find((s) => run.some((li) => {
    const c = beats[li][s];
    return c && !c.hidden && c.pose && (BEDDED.has(c.pose) || c.pose === "dead_bed");
  }));

/** Bed in the middle, the others beside it on both sides (never in front of it or on top of it). */
export const bedsidePlaces = (order: readonly StageSlot[], bed: StageSlot): Partial<Record<StageSlot, number>> => {
  const others = order.filter((s) => s !== bed);
  const nLeft = Math.floor(others.length / 2);
  const place: Partial<Record<StageSlot, number>> = {[bed]: 960};
  others.forEach((s, i) => {
    place[s] = i < nLeft ? 960 - 330 - 200 * (nLeft - 1 - i) : 960 + 330 + 200 * (i - nLeft);
  });
  return place;
};

/** True when a stretch is mostly people sitting together: they are then drawn as one close group with depth. */
export const isSeatedGroup = (beats: Beat[], run: number[]): boolean => {
  let seated = 0;
  let shown = 0;
  let most = 0;
  for (const li of run) {
    const here = STAGE_SLOTS.map((s) => beats[li][s]).filter((c): c is Char => Boolean(c && !c.hidden));
    const sat = here.filter((c) => c.pose && SEATED.has(c.pose)).length;
    seated += sat;
    shown += here.length;
    most = Math.max(most, sat);
  }
  return most >= 2 && seated >= shown * 0.5;
};

export type GroupPlace = {x: number; dy: number; k: number};
/**
 * Half circle seen from the front: the outer people sit nearer (lower, bigger), the middle ones further back
 * (higher, smaller), shoulders close together. A mat or table in the middle needs a little more room.
 */
export const groupPlaces = (n: number, center: number, withPiece: boolean): GroupPlace[] => {
  const step = (n <= 2 ? 290 : n === 3 ? 250 : n === 4 ? 215 : n === 5 ? 190 : n === 6 ? 172 : 158) * (withPiece ? 1.2 : 1);
  const c = (n - 1) / 2;
  return Array.from({length: n}, (_, i) => {
    const back = n <= 2 ? (i === 0 ? 0.3 : 0) : 1 - Math.abs(i - c) / c;
    return {x: Math.round(center + (i - c) * step), dy: Math.round(16 - 74 * back), k: 1.03 - 0.15 * back};
  });
};

/**
 * Position in a chase: round and round one spot (`loop`), or across the frame again and again.
 * Constant speed, never restarts at a line change, always facing the way they run.
 */
export const chasePlace = (seconds: number, behind: number, loop: boolean, speed: number, width: number, headStart: number) => {
  const d = Math.max(0, seconds) * speed + headStart - behind;
  if (loop) {
    const R = 500;
    const a = Math.PI * 0.75 - d / R; // near side runs right, far side runs left
    return {x: 1060 + R * Math.cos(a), dy: -26 + 48 * Math.sin(a), flip: Math.sin(a) < 0, dist: d};
  }
  const lap = width + 400;
  return {x: (((d % lap) + lap) % lap) - 200, dy: 0, flip: false, dist: d};
};
