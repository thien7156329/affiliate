/**
 * Background crowd for story scenes (villagers, mourners, onlookers):
 * Grounded strictly on the walkable courtyard/road/riverbank floor band (NEVER floating on roofs, windows, or rivers!),
 * cleanly split into balanced left & right flanking groups outside the main cast's clear zone, facing inward.
 */
import React from "react";
import {Stickman, type StickAge, type StickGender, type StickHat, type StickOutfit} from "./Stickman";

export type CrowdKind = "village" | "funeral" | "market" | "mourner_ghosts";

type Extra = {age: StickAge; gender: StickGender; outfit: StickOutfit; hat: StickHat; key: string};

const CASTS: Record<CrowdKind, Extra[]> = {
  village: [
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "non_la", key: "Anh nông dân"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà cụ làng"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị hàng xóm"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "khan_dong", key: "Ông lão làng"},
    {age: "adult", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Chú Ba làng"},
    {age: "adult", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Thím Năm"},
  ],
  funeral: [
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Con trai"},
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Con gái"},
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
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà bán trầu"},
    {age: "adult", gender: "m", outfit: "ao_va", hat: "non_la", key: "Chú bán cá"},
    {age: "teen", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Cậu học trò"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Cô hàng xóm"},
  ],
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};

export const StickCrowd: React.FC<{
  kind?: CrowdKind;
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
  eerie?: boolean;
}> = ({kind = "village", count = 6, width, floorY, scale, frame, clear, altarRight = false, eerie = true}) => {
  const cast = CASTS[kind] ?? CASTS.village;
  const isMournerGhosts = kind === "mourner_ghosts";
  const capped = isMournerGhosts ? Math.max(2, Math.min(10, count)) : Math.max(2, Math.min(4, count));

  // Define safe walkable left & right flanking zones outside the main cast's clear band
  const clearL = clear ? Math.max(isMournerGhosts ? 520 : 260, clear[0]) : width * 0.34;
  const clearR = clear ? Math.min(width - (isMournerGhosts ? 520 : 260), clear[1]) : width * 0.66;
  const leftSpan = Math.max(0, clearL - 90);
  const rightSpan = altarRight ? 0 : Math.max(0, width - 90 - clearR);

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
  } else if (altarRight) {
    // Ceremony facing an altar on the right: all villagers stand respectfully behind the main cast on the left, facing right!
    const n = Math.min(3, capped);
    for (let i = 0; i < n; i++) {
      const frac = (i + 0.5) / Math.max(1, n);
      const x = 95 + frac * Math.max(180, clearL - 135);
      const back = i % 2 === 0;
      slots.push({x, y: floorY - (back ? 40 : 14), s: scale * (back ? 0.78 : 0.86), flip: false, idx: i});
    }
  } else {
    // Split bystanders proportionally across left & right flanks, enforcing >= 120px spacing so nobody overlaps
    const maxLeft = Math.floor(leftSpan / 120);
    const maxRight = Math.floor(rightSpan / 120);
    let leftN = Math.min(maxLeft, Math.ceil(capped / 2));
    let rightN = Math.min(maxRight, capped - leftN);
    if (leftN + rightN < capped && maxLeft > leftN) leftN = Math.min(maxLeft, capped - rightN);
    if (leftN + rightN < capped && maxRight > rightN) rightN = Math.min(maxRight, capped - leftN);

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
        const p = cast[sl.idx % cast.length];
        const j = hash(`${kind}-g-${sl.idx}`);
        const crowdPoses = ["think", "stand", "slump", "stand"] as const;
        const crowdMoods = kind === "funeral" ? (["sad", "sad", "serious"] as const) : (["sad", "confused", "serious", "shock"] as const);
        return (
          <Stickman
            key={sl.idx}
            x={sl.x}
            y={sl.y}
            scale={sl.s}
            pose={isMournerGhosts ? "stand" : crowdPoses[sl.idx % crowdPoses.length]}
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
