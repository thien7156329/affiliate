/**
 * Background crowd for story scenes (villagers, friends, elders, kids, mourners, highland locals, cadres):
 * Grounded strictly on the walkable courtyard/road/riverbank floor band (NEVER floating on roofs, windows, or rivers!),
 * gathered in two tight little groups right beside the main cast (people turned to each other, a front row and a back row),
 * so a scene feels lived-in instead of strangers spread along the frame edges (user, 2026-12-28).
 * Supports strict `ageGroup` filtering ("young" | "adult" | "elder" | "child" | "mixed") plus `era` & `highland`
 * adaptation so a group of young friends NEVER has elders mixed in, and a group of elders NEVER has youths mixed in.
 */
import React from "react";
import {LongSeat, Stickman, type StickAge, type StickGender, type StickHat, type StickOutfit} from "./Stickman";

export type CrowdKind =
  | "village"
  | "funeral"
  | "market"
  | "mourner_ghosts"
  | "highland"
  | "cadre"
  | "friends"
  | "elders"
  | "kids"
  | "festival";

export type CrowdAgeGroup = "young" | "adult" | "elder" | "child" | "mixed";

type Extra = {age: StickAge; gender: StickGender; outfit: StickOutfit; hat: StickHat; key: string};

const CASTS: Record<CrowdKind, Extra[]> = {
  village: [
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "non_la", key: "Anh nông dân"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị hàng xóm"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà cụ làng"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "none", key: "Ông lão làng"},
    {age: "middle", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Chú Ba làng"},
    {age: "middle", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Thím Năm"},
  ],
  friends: [
    {age: "adult", gender: "m", outfit: "hoodie", hat: "none", key: "Bạn nam 1"},
    {age: "adult", gender: "f", outfit: "hoodie", hat: "none", key: "Bạn nữ 1"},
    {age: "teen", gender: "m", outfit: "office_shirt", hat: "none", key: "Bạn trẻ nam 2"},
    {age: "teen", gender: "f", outfit: "office_shirt", hat: "none", key: "Bạn trẻ nữ 2"},
    {age: "adult", gender: "m", outfit: "office_shirt", hat: "none", key: "Thanh niên 3"},
    {age: "adult", gender: "f", outfit: "hoodie", hat: "none", key: "Cô gái trẻ 3"},
  ],
  elders: [
    {age: "elder", gender: "m", outfit: "ao_the", hat: "khan_dong", key: "Cụ ông 1"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Cụ bà 1"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "none", key: "Ông lão 2"},
    {age: "elder", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Bà lão 2"},
    {age: "elder", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Bô lão 3"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Cụ bà 3"},
  ],
  kids: [
    {age: "child", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Bé trai 1"},
    {age: "child", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bé gái 1"},
    {age: "child", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Nhóc trai 2"},
    {age: "child", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bé gái 2"},
    {age: "child", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Cu Tí 3"},
    {age: "child", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bé Na 3"},
  ],
  festival: [
    {age: "adult", gender: "f", outfit: "ao_tu_than", hat: "khan_mo_qua", key: "Liền chị 1"},
    {age: "elder", gender: "m", outfit: "ao_the", hat: "khan_dong", key: "Cụ tiên chỉ"},
    {age: "adult", gender: "f", outfit: "ao_tu_than", hat: "khan_van", key: "Liền chị 2"},
    {age: "adult", gender: "m", outfit: "ao_the", hat: "khan_dong", key: "Liền anh"},
    {age: "child", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bé đi hội"},
    {age: "middle", gender: "f", outfit: "ao_dai", hat: "khan_van", key: "Bà cả đi hội"},
  ],
  funeral: [
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Người nhà nam"},
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Người nhà nữ"},
    {age: "elder", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Bà cụ viếng"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "khan_dong", key: "Ông trưởng họ"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Hàng xóm"},
    {age: "adult", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Người viếng"},
  ],
  mourner_ghosts: [
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 1"},
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Vong áo tang 2"},
    {age: "elder", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 3"},
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 4"},
    {age: "elder", gender: "m", outfit: "ao_tang", hat: "none", key: "Vong áo tang 5"},
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Vong áo tang 6"},
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 7"},
    {age: "teen", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 8"},
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Vong áo tang 9"},
    {age: "elder", gender: "f", outfit: "ao_tang", hat: "none", key: "Vong áo tang 10"},
  ],
  market: [
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị bán rau"},
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "none", key: "Anh gánh hàng"},
    {age: "middle", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Cô hàng xóm"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà bán trầu"},
    {age: "middle", gender: "m", outfit: "ao_va", hat: "non_la", key: "Chú bán cá"},
    {age: "teen", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Cậu học trò"},
  ],
  highland: [
    {age: "adult", gender: "f", outfit: "ao_tho_cam", hat: "khan_piau", key: "Chị dân tộc"},
    {age: "adult", gender: "m", outfit: "ao_di_rung", hat: "khan_ran_rung", key: "Anh đi rừng"},
    {age: "adult", gender: "m", outfit: "ao_tho_cam", hat: "none", key: "Chàng trai bản"},
    {age: "elder", gender: "m", outfit: "ao_thay_mo", hat: "khan_piau", key: "Già làng bản"},
    {age: "teen", gender: "f", outfit: "ao_cham_nu", hat: "khan_piau", key: "Cô gái bản"},
    {age: "elder", gender: "f", outfit: "ao_cham_nu", hat: "khan_dao", key: "Bà cụ bản"},
  ],
  cadre: [
    {age: "adult", gender: "m", outfit: "ao_cong_an", hat: "mu_kepi", key: "Cán bộ công an"},
    {age: "adult", gender: "m", outfit: "ao_can_bo", hat: "mu_coi", key: "Cán bộ kiểm lâm"},
    {age: "adult", gender: "f", outfit: "ao_can_bo", hat: "none", key: "Nữ cán bộ xã"},
    {age: "adult", gender: "m", outfit: "ao_can_bo", hat: "mu_coi", key: "Bộ đội biên phòng"},
    {age: "middle", gender: "m", outfit: "ao_dai_can", hat: "none", key: "Cán bộ điều tra"},
    {age: "elder", gender: "m", outfit: "ao_dai_can", hat: "none", key: "Chủ tịch xã"},
  ],
};

/**
 * Strictly adapt one bystander to the requested `ageGroup`, `era`, and `highland` setting so:
 * - "young" NEVER shows grey-haired elders or children, and replaces elder headwear/keys;
 * - "elder" NEVER shows young people, and dresses elders in culturally appropriate elder attire;
 * - "child" NEVER shows adults or elders;
 * - "friends" / "kids" / "elders" adapt automatically between modern ("nay"), highland, and rural ("xua"/"cu").
 */
export const resolveCrowdExtra = (
  base: Extra,
  idx: number,
  kind: CrowdKind,
  ageGroup: CrowdAgeGroup,
  era: "xua" | "cu" | "nay",
  highland: boolean,
  mekong = false,
  formal = false,
): Extra => {
  const effectiveGroup: CrowdAgeGroup =
    kind === "friends"
      ? ageGroup === "elder" || ageGroup === "child"
        ? ageGroup
        : "young"
      : kind === "elders"
        ? "elder"
        : kind === "kids"
          ? "child"
          : ageGroup;

  // Modern friends ("friends" + era === "nay") keep modern clothes even when visiting mountain backdrops (e.g. nhóm phượt / sinh viên lên bản);
  // local ethnic youths use kind="highland" + ageGroup="young".
  const isHighlandCrowd = kind === "highland" || (highland && !(kind === "friends" && era === "nay"));
  const isModern = era === "nay";

  let age: StickAge = base.age;
  let outfit: StickOutfit = base.outfit;
  let hat: StickHat = base.hat;
  let key: string = base.key;
  const gender: StickGender = base.gender;

  // Adapt preset base clothes to era & region before applying age-group locks
  if (kind === "friends") {
    if (isHighlandCrowd) {
      outfit = gender === "f" ? (idx % 2 === 0 ? "ao_tho_cam" : "ao_cham_nu") : idx % 2 === 0 ? "ao_tho_cam" : "ao_di_rung";
      hat = gender === "f" ? "khan_piau" : idx % 2 === 1 ? "khan_ran_rung" : "none";
    } else if (!isModern) {
      outfit = "ao_ba_ba";
      hat = "none";
    }
  } else if ((kind === "village" || kind === "market") && !isHighlandCrowd && base.age !== "elder") {
    // Everyday clothes of the time and region: checked scarves only in the south, waistcoats and dark headscarves in the north
    const f = gender === "f";
    if (isModern) {
      outfit = f ? (["ao_do_bo", "ao_tap_de", "ao_len"] as const)[idx % 3] : (["ao_caro", "ao_khoac", "ao_cong_nhan"] as const)[idx % 3];
      if (hat !== "non_la" || !f) hat = "none";
    } else if (mekong) {
      if (idx % 2 === 0) outfit = "ao_khan_ran";
      if (!f && hat === "none") hat = "khan_ran";
    } else if (era === "cu") {
      outfit = f ? (["ao_ba_ba", "ao_tap_de"] as const)[idx % 2] : (["ao_ba_ba", "ao_gi_le"] as const)[Math.floor(idx / 2) % 2];
      if (base.age === "teen") outfit = "ao_hoc_sinh";
    } else {
      if (!f && idx % 2 === 0) outfit = "ao_gi_le";
      if (f && hat === "none") hat = "khan_mo_qua";
    }
  } else if (kind === "elders") {
    if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_thay_mo";
      hat = gender === "f" ? "khan_dao" : "khan_piau";
    }
  } else if (kind === "kids") {
    if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_tho_cam";
    } else if (isModern) {
      outfit = idx % 2 ? "hoodie" : "ao_hoc_sinh";
    } else if (era === "cu" && idx % 3 === 1) {
      outfit = "ao_hoc_sinh";
    }
    hat = "none";
  }

  // Strict age-group enforcement
  if (effectiveGroup === "young") {
    age = idx % 3 === 2 ? "teen" : "adult";
    key = gender === "f" ? `Bạn nữ trẻ ${idx}` : `Bạn nam trẻ ${idx}`;
    if ((hat === "khan_dong" && kind !== "festival") || hat === "khan_dao") hat = isHighlandCrowd && gender === "f" ? "khan_piau" : "none";
    if (outfit === "ao_thay_mo") outfit = "ao_tho_cam";
    if (outfit === "ao_the" && kind !== "festival") outfit = "ao_ba_ba";
    if (isModern && !isHighlandCrowd && kind !== "cadre" && kind !== "funeral" && kind !== "mourner_ghosts") {
      if (/^ao_(?!caro|khoac|len|do_bo|cong_nhan|giao_hang|hoc_sinh)/.test(outfit)) {
        outfit = idx % 2 === 0 ? "hoodie" : "office_shirt";
        if (hat === "non_la" || hat === "khan_piau" || hat === "khan_ran_rung") hat = "none";
      }
    }
  } else if (effectiveGroup === "adult") {
    age = idx % 2 === 0 ? "middle" : "adult";
    key = gender === "f" ? (age === "middle" ? `Cô hàng xóm ${idx}` : `Chị hàng xóm ${idx}`) : age === "middle" ? `Chú hàng xóm ${idx}` : `Anh hàng xóm ${idx}`;
    if (hat === "khan_dong" || hat === "khan_dao") hat = isHighlandCrowd && gender === "f" ? "khan_piau" : "none";
    if (outfit === "ao_thay_mo") outfit = "ao_tho_cam";
  } else if (effectiveGroup === "elder") {
    age = "elder";
    key = gender === "f" ? `Cụ bà ${idx}` : `Cụ ông ${idx}`;
    if (kind === "cadre") {
      outfit = "ao_dai_can";
      hat = "none";
    } else if (kind === "funeral" || kind === "mourner_ghosts") {
      outfit = idx % 2 === 0 ? "ao_tang" : "ao_nau_song";
      hat = "none";
    } else if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_thay_mo";
      hat = gender === "f" ? "khan_dao" : "khan_piau";
    } else {
      outfit = gender === "f" ? (idx % 2 === 0 ? "ao_ba_ba" : "ao_nau_song") : idx % 2 === 0 ? "ao_the" : "ao_nau_song";
      hat = formal && gender === "m" && idx % 2 === 0 ? "khan_dong" : "none";
    }
  } else if (effectiveGroup === "child") {
    age = "child";
    key = gender === "f" ? `Bé gái ${idx}` : `Bé trai ${idx}`;
    hat = "none";
    if (kind === "funeral" || kind === "mourner_ghosts") {
      outfit = "ao_tang";
    } else if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_tho_cam";
    } else if (kind !== "kids") {
      outfit = isModern ? "hoodie" : "ao_ba_ba";
    }
  }

  return {age, gender, outfit, hat, key};
};

/** Height of the seat under a sitting figure, at scale 1. */
const SEAT_TOP = 47;

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};

export const StickCrowd: React.FC<{
  kind?: CrowdKind;
  /** Strict age composition for the crowd ("young" = zero elders/kids, "elder" = all elders, "child" = all kids). */
  ageGroup?: CrowdAgeGroup;
  /** Story era ("xua" | "cu" | "nay") so friends/kids/villagers wear era-fitting clothes. */
  era?: "xua" | "cu" | "nay";
  /** True on mountain/ethnic backdrops so friends/elders/kids adapt to highland attire automatically. */
  highland?: boolean;
  /** True on indoor sets: strips outdoor conical hats (nón lá / mũ cối / khăn rằn) so nobody wears rain/sun hats indoors. */
  indoor?: boolean;
  /** how many people total (capped cleanly so bystanders never crowd/clutter the frame) */
  count?: number;
  /** stage width and the main cast's floor line; all crowd feet stay grounded strictly on the walkable strip */
  width: number;
  floorY: number;
  /** main cast scale: the crowd is slightly smaller (just a step behind the cast on the same ground plane) */
  scale: number;
  frame: number;
  /** leave this horizontal band clear (the main cast stands there) */
  clear?: [number, number];
  /** when an altar sits on the right side during a ceremony, keep all bystanders respectfully behind the cast on the left facing right */
  altarRight?: boolean;
  /** omit all right-side bystanders (e.g. when a giant landmark like the ancient longan tree occupies the right side) */
  noRightCrowd?: boolean;
  /** a procession: the bystanders walk behind the cast, this far (px, along their way) from their places */
  walkDx?: number | null;
  /** the procession goes to the left */
  walkLeft?: boolean;
  eerie?: boolean;
  /** Southern delta backdrop: checked scarves. */
  mekong?: boolean;
  /** The main cast sits on the floor: the others sit down with them. */
  seated?: boolean;
  /** Outdoors a seated group shares one long bench instead of the bare ground. */
  seat?: "bench";
  /** Feeling of the moment, taken from the main cast. */
  feeling?: "happy" | "sad" | "shock" | "tense" | "calm";
  /** Worship / village-hall occasion: old men wear the khăn đóng (never in everyday scenes). */
  formal?: boolean;
}> = ({
  kind = "village",
  ageGroup = "mixed",
  era = "cu",
  highland = false,
  indoor = false,
  count = 6,
  width,
  floorY,
  scale,
  frame,
  clear,
  altarRight = false,
  noRightCrowd = false,
  walkDx = null,
  walkLeft = false,
  eerie = true,
  mekong = false,
  seated = false,
  seat,
  feeling = "calm",
  formal = false,
}) => {
  const cast = CASTS[kind] ?? CASTS.village;
  const isMournerGhosts = kind === "mourner_ghosts";
  const capped = isMournerGhosts ? Math.max(2, Math.min(10, count)) : Math.max(2, Math.min(6, count));

  // Define safe walkable left & right flanking zones outside the main cast's clear band
  const suppressRight = altarRight || noRightCrowd || Boolean(clear && clear[1] >= width);
  const clearL = clear ? Math.max(isMournerGhosts ? 520 : 260, clear[0]) : width * 0.34;
  const clearR = suppressRight
    ? width
    : clear
      ? Math.min(width - (isMournerGhosts ? 520 : 260), clear[1])
      : width * 0.66;
  const leftSpan = Math.max(0, clearL - 90);
  const rightSpan = suppressRight ? 0 : Math.max(0, width - 90 - clearR);

  const slots: {x: number; y: number; s: number; flip: boolean; idx: number; front?: boolean}[] = [];
  /**
   * One little group of n people whose inner edge touches the cast's clear zone. Two stand in front and face each other,
   * the third looks out between them one step behind.
   */
  const benches: {x1: number; x2: number; y: number; s: number}[] = [];
  const onSeat = Boolean(seated && seat);
  const huddle = (n: number, side: "left" | "right", from: number, turnIn = false) => {
    const step = (seated ? 138 : 112) * (scale / 1.75);
    const half = n === 1 ? 0 : step * (n === 2 ? 0.55 : 1);
    const cx =
      side === "left"
        ? Math.max(90 + half, clearL - 30 - half)
        : Math.min(width - 90 - half, clearR + 30 + half);
    if (onSeat) {
      // one straight row: same ground line, same height as the cast's own benches (66 units each way), the same gap between all
      const gap = 30;
      const pitch = 150 * (scale / 1.75);
      const end = 66 * scale;
      const inner = side === "left" ? clearL + 130 - end - gap : clearR - 130 + end + gap;
      const room = side === "left" ? inner - 60 : width - 60 - inner;
      const fit = Math.max(1, Math.min(n, Math.floor((room - 2 * end) / pitch) + 1));
      const len = (fit - 1) * pitch + 2 * end;
      const x1 = side === "left" ? inner - len : inner;
      for (let i = 0; i < fit; i++) slots.push({x: x1 + end + i * pitch, y: floorY, s: scale, flip: side === "right", idx: from + i});
      benches.push({x1, x2: x1 + len, y: floorY, s: scale});
      return;
    }
    const jx = (i: number) => (hash(`${kind}-${side}-${i}`) - 0.5) * 14;
    const at: [number, boolean][] = n === 1 ? [[0, true]] : n === 2 ? [[-half, false], [half, false]] : [[-half, false], [half, false], [0, true]];
    at.forEach(([dx, back], i) => {
      const toCast = side === "right"; // flip = looks left
      slots.push({
        x: cx + dx + jx(i),
        y: floorY - (back && n > 1 ? 52 : 12 + (i % 2) * 8),
        s: scale * (back && n > 1 ? 0.84 : 0.9),
        flip: n === 1 || turnIn ? toCast : dx === 0 ? toCast : dx > 0,
        front: back && n > 1 && !turnIn,
        idx: from + i,
      });
    });
  };
  if (isMournerGhosts) {
    // 10 spectral mourners in white áo tang flanking the center in two haunting depth rows (5 left, 5 right)
    const leftN = Math.ceil(capped / 2);
    const rightN = capped - leftN;
    for (let i = 0; i < leftN; i++) {
      const frac = (i + 0.5) / Math.max(1, leftN);
      const x = 95 + frac * Math.max(360, clearL - 175);
      const back = i % 2 === 0;
      slots.push({x, y: floorY - (back ? 54 : 14), s: scale * (back ? 0.72 : 0.84), flip: false, idx: i});
    }
    for (let i = 0; i < rightN; i++) {
      const frac = (i + 0.5) / Math.max(1, rightN);
      const x = clearR + 75 + frac * Math.max(360, width - 95 - (clearR + 75));
      const back = i % 2 === 1;
      slots.push({x, y: floorY - (back ? 54 : 14), s: scale * (back ? 0.72 : 0.84), flip: true, idx: leftN + i});
    }
  } else if (walkDx !== null && clear) {
    // one line of walkers behind the cast; those still outside the frame come in as it moves on
    const tail = walkLeft ? clear[1] + 30 : clear[0] - 30;
    for (let i = 0; i < 6; i++) {
      const back = i % 2 === 0;
      const x = tail + (walkLeft ? 1 : -1) * i * 165 + (walkLeft ? -walkDx : walkDx);
      if (x > -140 && x < width + 140) slots.push({x, y: floorY - (back ? 38 : 14), s: scale * (back ? 0.78 : 0.86), flip: walkLeft, idx: i});
    }
  } else if (altarRight) {
    // Ceremony facing an altar on the right: all villagers stand respectfully behind the main cast on the left, facing right!
    huddle(Math.min(3, capped), "left", 0, true);
  } else {
    // one group on each side of the cast; a side without room gives its people to the other one
    const room = (span: number) => (span >= 330 ? 3 : span >= 210 ? 2 : span >= 100 ? 1 : 0);
    const maxL = room(leftSpan);
    const maxR = suppressRight ? 0 : room(rightSpan);
    let leftN = Math.min(maxL, suppressRight ? Math.min(2, capped) : Math.ceil(capped / 2));
    let rightN = suppressRight ? 0 : Math.min(maxR, capped - leftN);
    if (!suppressRight) leftN = Math.min(maxL, capped - rightN);
    if (leftN) huddle(leftN, "left", 0);
    if (rightN) huddle(rightN, "right", leftN);
  }

  // Sort back-to-front by Y so closer bystanders naturally overlap slightly further ones
  slots.sort((a, b) => a.y - b.y);

  return (
    <g>
      {benches.map((b) => <LongSeat key={b.x1} x1={b.x1} x2={b.x2} y={b.y} top={b.y - SEAT_TOP * b.s} k={b.s} />)}
      {slots.map((sl) => {
        const rawP = cast[sl.idx % cast.length];
        const p0 = resolveCrowdExtra(rawP, sl.idx, kind, ageGroup, era, highland, mekong, formal);
        const p =
          indoor && (p0.hat === "non_la" || p0.hat === "khan_ran" || p0.hat === "mu_coi" || p0.hat === "khan_ran_rung")
            ? {...p0, hat: "none" as StickHat}
            : p0;
        const j = hash(`${kind}-${ageGroup}-g-${sl.idx}`);
        // They share the moment: chatting in calm scenes, quiet and worried in tense ones
        const crowdMoods =
          kind === "funeral" || feeling === "sad"
            ? (["sad", "sad", "serious"] as const)
            : feeling === "shock"
              ? (["shock", "confused", "shock"] as const)
              : feeling === "tense"
                ? (["confused", "serious", "confused"] as const)
                : (["happy", "happy", "confused"] as const);
        const crowdPose = isMournerGhosts ? "stand" : seated ? "sit_floor" : "stand";
        return (
          <Stickman
            key={sl.idx}
            x={sl.x}
            y={sl.y}
            scale={sl.s}
            pose={isMournerGhosts ? "stand" : walkDx !== null ? "walk" : crowdPose}
            seat={onSeat ? "shared" : undefined}
            walkDist={!isMournerGhosts && walkDx !== null ? walkDx + sl.idx * 70 : undefined}
            mood={isMournerGhosts ? "shock" : crowdMoods[sl.idx % crowdMoods.length]}
            storyLook
            eerie={eerie}
            bleedingEyes={isMournerGhosts}
            moodFx={false}
            age={p.age}
            gender={p.gender}
            outfit={p.outfit}
            hat={p.hat}
            color={isMournerGhosts ? "#D8DCE6" : "#FFFFFF"}
            opacity={isMournerGhosts ? 0.92 : 1}
            colorKey={`${p.key} ${sl.idx}`}
            colorSlot={3 + ((sl.idx * 3) % 7)}
            view={isMournerGhosts || (sl.front && !seated) ? "front" : "side"}
            flip={sl.flip}
            frame={frame + Math.round(j * 97)}
            seed={1 + Math.floor(j * 40)}
          />
        );
      })}
    </g>
  );
};
