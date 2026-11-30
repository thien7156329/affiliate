/**
 * Background crowd for story scenes (villagers, mourners, onlookers): two staggered rows of smaller figures behind
 * the main cast, drawn as sharp as the main cast. They stand still — only breathing and blinking (Stickman's own
 * idle) — so the eye stays on the main characters.
 */
import React from "react";
import {Stickman, type StickAge, type StickGender, type StickHat, type StickOutfit} from "./Stickman";

export type CrowdKind = "village" | "funeral" | "market";

type Extra = {age: StickAge; gender: StickGender; outfit: StickOutfit; hat: StickHat; key: string};

// Each kind: a mixed cast of era-appropriate people (age / gender / clothes / hats), cycled through.
const CASTS: Record<CrowdKind, Extra[]> = {
  village: [
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "non_la", key: "Anh nông dân"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà cụ làng"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị hàng xóm"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "khan_dong", key: "Ông lão làng"},
    {age: "child", gender: "m", outfit: "ao_va", hat: "none", key: "Thằng bé"},
    {age: "adult", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Chú Ba làng"},
    {age: "teen", gender: "f", outfit: "ao_yem", hat: "none", key: "Cô gái làng"},
    {age: "adult", gender: "m", outfit: "ao_va", hat: "non_la", key: "Anh thợ cày"},
    {age: "elder", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Bà Tư"},
    {age: "adult", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Thím Năm"},
  ],
  funeral: [
    {age: "adult", gender: "m", outfit: "ao_tang", hat: "none", key: "Con trai"},
    {age: "adult", gender: "f", outfit: "ao_tang", hat: "none", key: "Con gái"},
    {age: "elder", gender: "f", outfit: "ao_nau_song", hat: "none", key: "Bà cụ viếng"},
    {age: "elder", gender: "m", outfit: "ao_nau_song", hat: "khan_dong", key: "Ông trưởng họ"},
    {age: "teen", gender: "m", outfit: "ao_tang", hat: "none", key: "Cháu trai"},
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Hàng xóm"},
    {age: "child", gender: "f", outfit: "ao_tang", hat: "none", key: "Cháu gái"},
    {age: "adult", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Người viếng"},
  ],
  market: [
    {age: "adult", gender: "f", outfit: "ao_ba_ba", hat: "non_la", key: "Chị bán rau"},
    {age: "adult", gender: "m", outfit: "ao_nau_song", hat: "none", key: "Anh gánh hàng"},
    {age: "elder", gender: "f", outfit: "ao_ba_ba", hat: "none", key: "Bà bán trầu"},
    {age: "child", gender: "f", outfit: "ao_va", hat: "none", key: "Bé gái chợ"},
    {age: "adult", gender: "m", outfit: "ao_va", hat: "non_la", key: "Chú bán cá"},
    {age: "teen", gender: "m", outfit: "ao_ba_ba", hat: "none", key: "Cậu học trò"},
  ],
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
};

export const StickCrowd: React.FC<{
  kind?: CrowdKind;
  /** how many people (both rows together) */
  count?: number;
  /** stage width and the main cast's floor line; the crowd stands behind it */
  width: number;
  floorY: number;
  /** main cast scale: the crowd is smaller (further away) */
  scale: number;
  frame: number;
  /** leave this horizontal band clear (the main cast stands there) — the front row steps aside */
  clear?: [number, number];
  eerie?: boolean;
}> = ({kind = "village", count = 9, width, floorY, scale, frame, clear, eerie = true}) => {
  const cast = CASTS[kind];
  const backN = Math.ceil(count * 0.55);
  const frontN = count - backN;
  const row = (n: number, depth: 0 | 1) => {
    const s = scale * (depth === 0 ? 0.42 : 0.52);
    const y = floorY - (depth === 0 ? 290 : 200) * (scale / 2);
    const margin = 70 * s;
    const out: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const p = cast[(i * 2 + depth * 3) % cast.length];
      const j = hash(`${kind}-${depth}-${i}`);
      let x = margin + ((i + 0.5) / n) * (width - 2 * margin) + (j - 0.5) * 40 * s;
      // front row steps out of the main cast's band (they would stand right behind the speakers' heads)
      if (depth === 1 && clear && x > clear[0] && x < clear[1]) x = x - clear[0] < clear[1] - x ? clear[0] - 10 : clear[1] + 10;
      const facing = x < width / 2 ? false : true; // everyone looks toward the middle of the scene
      out.push(
        <Stickman
          key={`${depth}-${i}`}
          x={x}
          y={y}
          scale={s}
          pose="stand"
          mood={j < 0.75 ? "serious" : "sad"}
          storyLook
          eerie={eerie}
          moodFx={false}
          age={p.age}
          gender={p.gender}
          outfit={p.outfit}
          hat={p.hat}
          colorKey={`${p.key} ${depth}${i}`}
          colorSlot={3 + ((i * 3 + depth * 5) % 7)}
          view={j < 0.6 ? "front" : "side"}
          flip={facing}
          frame={frame + Math.round(j * 97)}
          seed={1 + Math.floor(j * 40)}
        />,
      );
    }
    return out;
  };
  const back = row(backN, 0);
  const front = row(frontN, 1);
  // every figure is drawn as sharp and solid as the main cast; depth comes only from size and placement
  return (
    <g>
      {back}
      {front}
    </g>
  );
};
