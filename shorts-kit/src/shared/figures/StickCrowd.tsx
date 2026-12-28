/**
 * Background crowd for story scenes (villagers, friends, elders, kids, mourners, highland locals, cadres):
 * Grounded strictly on the walkable courtyard/road/riverbank floor band (NEVER floating on roofs, windows, or rivers!),
 * cleanly split into balanced left & right flanking groups outside the main cast's clear zone, facing inward.
 * Supports strict `ageGroup` filtering ("young" | "adult" | "elder" | "child" | "mixed") plus `era` & `highland`
 * adaptation so a group of young friends NEVER has elders mixed in, and a group of elders NEVER has youths mixed in.
 */
import React from "react";
import {Stickman, type StickAge, type StickGender, type StickHat, type StickOutfit} from "./Stickman";

export type CrowdKind =
  | "village"
  | "funeral"
  | "market"
  | "mourner_ghosts"
  | "highland"
  | "cadre"
  | "friends"
  | "elders"
  | "kids";

export type CrowdAgeGroup = "young" | "adult" | "elder" | "child" | "mixed";

type Extra = {age: StickAge; gender: StickGender; outfit: StickOutfit; hat: StickHat; key: string};

const CASTS: Record<CrowdKind, Extra[]> = {
  village: [
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "non_la", key: "Anh nông dân"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị hàng xóm"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà cụ làng"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "khan_dong", key: "Ông lão làng"},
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
  } else if (kind === "elders") {
    if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_thay_mo";
      hat = gender === "f" ? "khan_dao" : "khan_piau";
    }
  } else if (kind === "kids") {
    if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_tho_cam";
    } else if (isModern) {
      outfit = "hoodie";
    }
    hat = "none";
  }

  // Strict age-group enforcement
  if (effectiveGroup === "young") {
    age = idx % 3 === 2 ? "teen" : "adult";
    key = gender === "f" ? `Bạn nữ trẻ ${idx}` : `Bạn nam trẻ ${idx}`;
    if (hat === "khan_dong" || hat === "khan_dao") hat = isHighlandCrowd && gender === "f" ? "khan_piau" : "none";
    if (outfit === "ao_thay_mo") outfit = "ao_tho_cam";
    if (outfit === "ao_the") outfit = "ao_ba_ba";
    if (isModern && !isHighlandCrowd && kind !== "cadre" && kind !== "funeral" && kind !== "mourner_ghosts") {
      if (/^ao_/.test(outfit)) {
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
      hat = gender === "m" && idx % 2 === 0 ? "khan_dong" : "none";
    }
  } else if (effectiveGroup === "child") {
    age = "child";
    key = gender === "f" ? `Bé gái ${idx}` : `Bé trai ${idx}`;
    hat = "none";
    if (kind === "funeral" || kind === "mourner_ghosts") {
      outfit = "ao_tang";
    } else if (isHighlandCrowd) {
      outfit = gender === "f" ? "ao_cham_nu" : "ao_tho_cam";
    } else if (isModern) {
      outfit = "hoodie";
    } else {
      outfit = "ao_ba_ba";
    }
  }

  return {age, gender, outfit, hat, key};
};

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
}) => {
  const cast = CASTS[kind] ?? CASTS.village;
  const isMournerGhosts = kind === "mourner_ghosts";
  const capped = isMournerGhosts ? Math.max(2, Math.min(10, count)) : Math.max(2, Math.min(4, count));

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

  const slots: {x: number; y: number; s: number; flip: boolean; idx: number}[] = [];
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
    const n = Math.max(1, Math.min(3, capped, Math.floor(leftSpan / 110) || 1));
    for (let i = 0; i < n; i++) {
      const frac = (i + 0.5) / Math.max(1, n);
      const x = 95 + frac * Math.max(180, clearL - 135);
      const back = i % 2 === 0;
      slots.push({x, y: floorY - (back ? 40 : 14), s: scale * (back ? 0.78 : 0.86), flip: false, idx: i});
    }
  } else {
    // Split bystanders proportionally across left & right flanks, enforcing >= 120px spacing so nobody overlaps
    const maxLeft = Math.floor(leftSpan / 120);
    const maxRight = suppressRight ? 0 : Math.floor(rightSpan / 120);
    let leftN = Math.min(maxLeft, suppressRight ? Math.min(2, capped) : Math.ceil(capped / 2));
    let rightN = suppressRight ? 0 : Math.min(maxRight, capped - leftN);
    if (!suppressRight && leftN + rightN < capped && maxLeft > leftN) leftN = Math.min(maxLeft, capped - rightN);
    if (!suppressRight && leftN + rightN < capped && maxRight > rightN) rightN = Math.min(maxRight, capped - leftN);

    for (let i = 0; i < leftN; i++) {
      const frac = (i + 0.5) / Math.max(1, leftN);
      const x = 90 + frac * (clearL - 150);
      const back = i % 2 === 0;
      // Feet stay strictly on walkable ground (only 14..38px behind main floorY — NEVER floating on roofs/rivers!)
      slots.push({x, y: floorY - (back ? 38 : 14), s: scale * (back ? 0.78 : 0.86), flip: false, idx: i});
    }
    for (let i = 0; i < rightN; i++) {
      const frac = (i + 0.5) / Math.max(1, rightN);
      const x = clearR + 60 + frac * (width - 90 - (clearR + 60));
      const back = i % 2 === 1;
      slots.push({x, y: floorY - (back ? 38 : 14), s: scale * (back ? 0.78 : 0.86), flip: true, idx: leftN + i});
    }
  }

  // Sort back-to-front by Y so closer bystanders naturally overlap slightly further ones
  slots.sort((a, b) => a.y - b.y);

  return (
    <g>
      {slots.map((sl) => {
        const rawP = cast[sl.idx % cast.length];
        const p0 = resolveCrowdExtra(rawP, sl.idx, kind, ageGroup, era, highland);
        const p =
          indoor && (p0.hat === "non_la" || p0.hat === "mu_coi" || p0.hat === "khan_ran_rung")
            ? {...p0, hat: "none" as StickHat}
            : p0;
        const j = hash(`${kind}-${ageGroup}-g-${sl.idx}`);
        const crowdPoses = ["stand", "stand", "stand", "stand"] as const;
        const crowdMoods =
          kind === "funeral"
            ? (["sad", "sad", "serious"] as const)
            : kind === "friends" || kind === "kids"
              ? (["serious", "confused", "shock", "serious"] as const)
              : (["serious", "confused", "serious", "serious"] as const);
        return (
          <Stickman
            key={sl.idx}
            x={sl.x}
            y={sl.y}
            scale={sl.s}
            pose={isMournerGhosts ? "stand" : walkDx !== null ? "walk" : crowdPoses[sl.idx % crowdPoses.length]}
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
            view={isMournerGhosts ? "front" : "side"}
            flip={sl.flip}
            frame={frame + Math.round(j * 97)}
            seed={1 + Math.floor(j * 40)}
          />
        );
      })}
    </g>
  );
};
