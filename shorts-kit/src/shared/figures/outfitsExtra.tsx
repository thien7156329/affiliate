/**
 * Extra everyday clothes and hats for the story body. Standing, sitting and hanging figures share one torso frame, so a
 * garment is drawn once: `cx` = middle of the front, `top` = shoulder line, `hem` = bottom of the shirt.
 * Rule (user): nothing painted at the hips that could read as shorts — no trouser block, no belt band.
 */
import React from "react";

export type ExtraOutfit =
  /** Southern farmer: áo bà ba with a checked khăn rằn round the neck */
  | "ao_khan_ran"
  /** Old-times working man: sleeveless cotton waistcoat over a collarless shirt */
  | "ao_gi_le"
  /** Pupil: white shirt, red Pioneer scarf, navy trousers */
  | "ao_hoc_sinh"
  /** Women's northern festival dress: four-panel tunic open over a bodice, long dark skirt */
  | "ao_tu_than"
  /** Delivery rider jacket with reflective stripes */
  | "ao_giao_hang"
  /** Building / factory worker: blue shirt under a hi-vis vest */
  | "ao_cong_nhan"
  /** Knitted cardigan over a shirt (cool weather, mothers and grandparents) */
  | "ao_len"
  /** Zipped windbreaker */
  | "ao_khoac"
  /** Women's flowered home suit (đồ bộ): shirt and trousers of one cloth */
  | "ao_do_bo"
  /** Checked shirt */
  | "ao_caro"
  /** Cook at home: apron over a plain blouse */
  | "ao_tap_de";
export const EXTRA_OUTFITS: readonly ExtraOutfit[] = ["ao_khan_ran", "ao_gi_le", "ao_hoc_sinh", "ao_tu_than", "ao_giao_hang", "ao_cong_nhan", "ao_len", "ao_khoac", "ao_do_bo", "ao_caro", "ao_tap_de"];
const SET = new Set<string>(EXTRA_OUTFITS);
export const isExtraOutfit = (o: string): o is ExtraOutfit => SET.has(o);
/** Worn with plastic sandals, not trainers. */
export const EXTRA_SANDAL = new Set<string>(["ao_khan_ran", "ao_gi_le", "ao_tu_than", "ao_do_bo", "ao_tap_de", "ao_hoc_sinh", "ao_len"]);
/** Clothes an old person does not wear (they get their old-style clothes instead). */
export const NOT_FOR_ELDERS = new Set<string>(["ao_hoc_sinh", "ao_giao_hang", "ao_cong_nhan", "ao_khoac", "ao_do_bo", "ao_caro"]);

const FILL: Record<ExtraOutfit, string[]> = {
  ao_khan_ran: ["#3A3F4A", "#4A3B31", "#39483F", "#4B4560"],
  ao_gi_le: ["#C9B99A", "#B9B2A0", "#C4A98A"],
  ao_hoc_sinh: ["#F4F3EC"],
  ao_tu_than: ["#8A4A2E", "#6E3B4E", "#4C5F3C", "#7B5A2C"],
  ao_giao_hang: ["#D9772F", "#3E8E6C", "#C4463A", "#3C77A8"],
  ao_cong_nhan: ["#4B729C", "#5C7387"],
  ao_len: ["#A85C4E", "#6B7F5B", "#5D6F92", "#B08A4C", "#8A5F7C"],
  ao_khoac: ["#3F5F7E", "#5D6B45", "#7A4A42", "#46505C"],
  ao_do_bo: ["#B9707E", "#6E86AE", "#7F9C76", "#B58750", "#8B73A5"],
  ao_caro: ["#B4574A", "#4F79A0", "#5E8562", "#B08A45"],
  ao_tap_de: ["#8FA6B8", "#C79A83", "#A3A878", "#A98BA6"],
};
export const extraFill = (o: ExtraOutfit, seed: number) => FILL[o][seed % FILL[o].length];
/** Trouser / skirt colour; undefined = the person's own trouser colour. */
export const extraPants = (o: string, seed: number): string | undefined =>
  o === "ao_khan_ran" ? "#23262D"
  : o === "ao_hoc_sinh" ? "#27375A"
  : o === "ao_tu_than" ? "#2E2A2E"
  : o === "ao_cong_nhan" ? "#36506E"
  : o === "ao_do_bo" ? extraFill("ao_do_bo", seed)
  : o === "ao_gi_le" ? "#4B3F33"
  : undefined;

type Art = {outfit: string; cx: number; top: number; hem: number; ink: string; seed: number};

/** Cloth pattern and layers that go all the way round: also seen from behind. */
export const ExtraPattern: React.FC<Art> = ({outfit, cx, top, hem, ink, seed}) => {
  const h = hem - top;
  if (outfit === "ao_do_bo")
    return (
      <g>
        {Array.from({length: 18}, (_, i) => {
          const x = cx - 34 + (i % 5) * 16 + (Math.floor(i / 5) % 2) * 8;
          const y = top + 6 + Math.floor(i / 5) * 20 + ((i * 7) % 6);
          return <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3} cy={y + Math.sin((a * Math.PI) / 180) * 3} r={2.1} fill={i % 2 ? "#FBE9D6" : "#F6CF8E"} />)}<circle cx={x} cy={y} r={1.6} fill="#8C4A3A" /></g>;
        })}
      </g>
    );
  if (outfit === "ao_caro")
    return (
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={`h${i}`} x={cx - 45} y={top + 4 + i * 15} width={90} height={5.5} fill="rgba(20,14,10,0.2)" />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={`v${i}`} x={cx - 40 + i * 15} y={top - 8} width={5.5} height={h + 20} fill="rgba(20,14,10,0.2)" />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={`l${i}`} x1={cx - 45} y1={top + 13 + i * 15} x2={cx + 45} y2={top + 13 + i * 15} stroke="rgba(255,248,232,0.42)" strokeWidth={1.4} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={`w${i}`} x1={cx - 30 + i * 15} y1={top - 8} x2={cx - 30 + i * 15} y2={hem + 12} stroke="rgba(255,248,232,0.42)" strokeWidth={1.4} />)}
      </g>
    );
  if (outfit === "ao_cong_nhan")
    return (
      <g>
        <path d={`M ${cx - 40} ${top - 8} H ${cx - 12} L ${cx - 3} ${top + 34} V ${hem + 14} H ${cx - 46} Z M ${cx + 40} ${top - 8} H ${cx + 11} L ${cx + 3} ${top + 34} V ${hem + 14} H ${cx + 46} Z`} fill={seed % 2 ? "#E8862E" : "#C9D23C"} stroke={ink} strokeWidth={1.8} />
        <path d={`M ${cx - 45} ${top + 36} H ${cx - 3} M ${cx + 3} ${top + 36} H ${cx + 45}`} stroke="#E9EDF0" strokeWidth={6} />
      </g>
    );
  if (outfit === "ao_giao_hang")
    return (
      <g>
        <path d={`M ${cx - 45} ${top - 10} H ${cx + 45} V ${top + 17} Q ${cx} ${top + 25} ${cx - 45} ${top + 17} Z`} fill="rgba(20,16,14,0.34)" />
        <path d={`M ${cx - 45} ${top + 20} Q ${cx} ${top + 28} ${cx + 45} ${top + 20}`} fill="none" stroke="#EEF1F2" strokeWidth={4.4} />
      </g>
    );
  if (outfit === "ao_gi_le")
    return <path d={`M ${cx - 40} ${top - 8} H ${cx - 9} L ${cx - 4} ${top + 30} L ${cx - 6} ${hem + 14} H ${cx - 46} Z M ${cx + 40} ${top - 8} H ${cx + 9} L ${cx + 4} ${top + 30} L ${cx + 6} ${hem + 14} H ${cx + 46} Z`} fill={["#5E4A38", "#4B5548", "#4A4A58"][seed % 3]} stroke={ink} strokeWidth={2} strokeLinejoin="round" />;
  if (outfit === "ao_len")
    return <g>{Array.from({length: 11}, (_, i) => <path key={i} d={`M ${cx - 40 + i * 8} ${top - 6} V ${hem + 12}`} stroke="rgba(24,14,8,0.14)" strokeWidth={2} strokeDasharray="4 3" />)}</g>;
  return null;
};

/** Collars, buttons, pockets, scarf: front only. */
export const ExtraDetail: React.FC<Art> = ({outfit, cx, top, hem, ink, seed}) => {
  const mid = cx * 0.45; // the placket follows the spine to the hem
  const u = (k: number): [number, number] => [cx + (mid - cx) * k, top + 8 + (hem - top - 8) * k];
  const placket = (from = 0, dots: number[] = [0.2, 0.45, 0.7], fill = "#F1E9D6") => (
    <g>
      <line x1={u(from)[0]} y1={u(from)[1]} x2={u(1)[0]} y2={u(1)[1]} stroke="rgba(18,12,8,0.36)" strokeWidth={1.8} />
      {dots.map((k) => <circle key={k} cx={u(k)[0]} cy={u(k)[1]} r={2} fill={fill} stroke={ink} strokeWidth={1.1} />)}
    </g>
  );
  const collar = (fill: string) => <polygon points={`${cx - 13},${top - 3} ${cx - 4},${top + 12} ${cx},${top + 5} ${cx + 5},${top + 12} ${cx + 13},${top - 3}`} fill={fill} stroke={ink} strokeWidth={1.9} strokeLinejoin="round" />;
  switch (outfit) {
    case "ao_khan_ran": {
      const c = seed % 2 ? "#3A3530" : "#9A3A34";
      const tail = `M ${cx + 2} ${top + 10} L ${cx + 13} ${top + 9} L ${cx + 17} ${top + 43} L ${cx + 5} ${top + 45} Z`;
      return (
        <g strokeLinejoin="round">
          {placket(0.12, [0.5, 0.75])}
          <path d={tail} fill="#F0EADB" stroke={ink} strokeWidth={2} />
          <path d={`M ${cx + 3} ${top + 18} l 11 -1 M ${cx + 4} ${top + 26} l 11 -1 M ${cx + 4.5} ${top + 34} l 12 -1 M ${cx + 7} ${top + 11} l 3.6 32 M ${cx + 11} ${top + 11} l 3 31`} stroke={c} strokeWidth={2} />
          <path d={`M ${cx - 17} ${top - 7} Q ${cx - 2} ${top + 9} ${cx + 16} ${top - 7} L ${cx + 18} ${top + 4} Q ${cx - 1} ${top + 21} ${cx - 18} ${top + 4} Z`} fill="#F0EADB" stroke={ink} strokeWidth={2.2} />
          <path d={`M ${cx - 16} ${top - 1} Q ${cx - 1} ${top + 15} ${cx + 16} ${top - 1} M ${cx - 11} ${top - 2} l -2 9 M ${cx - 5} ${top + 3} l -1 9 M ${cx + 2} ${top + 4} l 0 9 M ${cx + 9} ${top + 1} l 2 9`} fill="none" stroke={c} strokeWidth={2} />
        </g>
      );
    }
    case "ao_gi_le":
      return <g><path d={`M ${cx - 9} ${top - 1} Q ${cx} ${top + 9} ${cx + 9} ${top - 1}`} fill="none" stroke={ink} strokeWidth={2} />{placket(0.08, [0.2, 0.4], "#8A7458")}<path d={`M ${cx + 9} ${hem - 22} h 12 v 11 h -12 Z`} fill="rgba(0,0,0,0.16)" stroke={ink} strokeWidth={1.4} /></g>;
    case "ao_hoc_sinh":
      return (
        <g strokeLinejoin="round">
          {placket(0.1, [0.42, 0.64, 0.84], "#FFFFFF")}
          {collar("#FFFFFF")}
          <path d={`M ${cx - 12} ${top + 1} Q ${cx} ${top + 13} ${cx + 12} ${top + 1} L ${cx + 13} ${top + 7} Q ${cx} ${top + 20} ${cx - 13} ${top + 7} Z`} fill="#D3302A" stroke={ink} strokeWidth={1.8} />
          <path d={`M ${cx - 1} ${top + 14} L ${cx - 11} ${top + 38} L ${cx - 3} ${top + 36} L ${cx + 1} ${top + 18} L ${cx + 5} ${top + 36} L ${cx + 13} ${top + 37} L ${cx + 3} ${top + 14} Z`} fill="#D3302A" stroke={ink} strokeWidth={1.8} />
          <circle cx={cx + 1} cy={top + 15} r={3.6} fill="#B82420" stroke={ink} strokeWidth={1.5} />
        </g>
      );
    case "ao_tu_than":
      return (
        <g strokeLinejoin="round">
          <path d={`M ${cx - 11} ${top - 6} H ${cx + 11} L ${cx + 14} ${top + 26} L ${mid + 12} ${hem + 12} H ${mid - 12} L ${cx - 14} ${top + 26} Z`} fill={["#D8604E", "#E3A64A", "#CF6F86", "#7FA061"][seed % 4]} stroke={ink} strokeWidth={2} />
          <path d={`M ${cx - 10} ${top + 2} Q ${cx} ${top + 11} ${cx + 10} ${top + 2}`} fill="none" stroke="#FBEFD8" strokeWidth={2.6} />
          <path d={`M ${mid - 2} ${hem - 14} C ${mid - 12} ${hem - 6} ${mid - 8} ${hem + 8} ${mid - 10} ${hem + 14} M ${mid + 2} ${hem - 14} C ${mid + 10} ${hem - 4} ${mid + 5} ${hem + 8} ${mid + 8} ${hem + 14}`} fill="none" stroke="#7FA85E" strokeWidth={5} strokeLinecap="round" />
          <circle cx={mid} cy={hem - 14} r={4.4} fill="#7FA85E" stroke={ink} strokeWidth={1.6} />
        </g>
      );
    case "ao_giao_hang":
      return <g><path d={`M ${cx - 12} ${top - 4} L ${cx - 9} ${top + 8} H ${cx + 9} L ${cx + 12} ${top - 4} Z`} fill="#2B2F33" stroke={ink} strokeWidth={1.8} /><line x1={cx} y1={top + 8} x2={mid} y2={hem + 8} stroke="#EEF1F2" strokeWidth={2.4} strokeDasharray="3 1.6" /><path d={`M ${cx + 9} ${hem - 26} l 13 -5 M ${cx - 20} ${hem - 31} l 13 5`} stroke={ink} strokeWidth={2.2} strokeLinecap="round" /></g>;
    case "ao_cong_nhan":
      return <g>{collar("#5F86B0")}<path d={`M ${cx + 9} ${top + 15} h 12 v 12 h -12 Z`} fill="rgba(0,0,0,0.15)" stroke={ink} strokeWidth={1.3} /><path d={`M ${cx + 13} ${top + 9} v 10`} stroke="#2F6FB0" strokeWidth={2.4} strokeLinecap="round" /></g>;
    case "ao_len":
      return <g strokeLinejoin="round"><path d={`M ${cx - 12} ${top - 6} L ${cx} ${top + 30} L ${cx + 12} ${top - 6} Z`} fill="#F1E8D4" stroke={ink} strokeWidth={2} /><path d={`M ${cx - 13} ${top - 5} L ${cx} ${top + 30} L ${mid} ${hem + 10} M ${cx + 13} ${top - 5} L ${cx} ${top + 30}`} fill="none" stroke="rgba(24,14,8,0.42)" strokeWidth={4} />{[0.5, 0.68, 0.86].map((k) => <circle key={k} cx={u(k)[0] + 4} cy={u(k)[1]} r={2.4} fill="#7A4A2C" stroke={ink} strokeWidth={1.2} />)}</g>;
    case "ao_khoac":
      return <g strokeLinejoin="round"><path d={`M ${cx - 14} ${top - 7} L ${cx - 9} ${top + 9} H ${cx + 9} L ${cx + 14} ${top - 7} Q ${cx} ${top + 2} ${cx - 14} ${top - 7} Z`} fill="rgba(20,14,10,0.3)" stroke={ink} strokeWidth={2} /><line x1={cx} y1={top + 8} x2={mid} y2={hem + 8} stroke="#D9DCDD" strokeWidth={2.6} strokeDasharray="2.6 1.6" /><path d={`M ${cx - 20} ${hem - 28} l 10 13 M ${cx + 20} ${hem - 28} l -8 13`} stroke={ink} strokeWidth={2.2} strokeLinecap="round" /></g>;
    case "ao_do_bo":
      return <g>{placket(0.1, [0.3, 0.52, 0.74])}<path d={`M ${cx - 12} ${top - 3} Q ${cx - 14} ${top + 12} ${cx - 3} ${top + 12} Q ${cx} ${top + 8} ${cx + 3} ${top + 12} Q ${cx + 14} ${top + 12} ${cx + 12} ${top - 3} Q ${cx} ${top + 6} ${cx - 12} ${top - 3} Z`} fill="#FBF1E2" stroke={ink} strokeWidth={1.8} strokeLinejoin="round" /></g>;
    case "ao_caro":
      return <g>{placket(0.1, [0.3, 0.52, 0.74], "#FFFFFF")}{collar("#F3E9D4")}<path d={`M ${cx + 9} ${top + 22} h 12 v 12 h -12 Z`} fill="rgba(0,0,0,0.14)" stroke={ink} strokeWidth={1.4} /></g>;
    case "ao_tap_de":
      return (
        <g strokeLinejoin="round">
          <path d={`M ${cx - 11} ${top - 4} L ${cx - 10} ${top + 20} M ${cx + 11} ${top - 4} L ${cx + 10} ${top + 20}`} stroke="#C75B4C" strokeWidth={4.2} />
          <path d={`M ${cx - 13} ${top + 18} H ${cx + 13} L ${mid + 19} ${hem - 28} L ${mid + 19} ${hem + 14} H ${mid - 19} L ${mid - 19} ${hem - 28} Z`} fill="#EBDDBB" stroke={ink} strokeWidth={2.2} />
          <path d={`M ${mid - 10} ${hem - 24} H ${mid + 10} V ${hem - 11} Q ${mid} ${hem - 6} ${mid - 10} ${hem - 11} Z`} fill="#D9836E" stroke={ink} strokeWidth={1.6} />
        </g>
      );
  }
  return null;
};

/* ───────────── hats ───────────── */

export type ExtraHat =
  /** Soft floppy cotton bucket hat */
  | "mu_tai_beo"
  /** Yellow safety helmet of a builder */
  | "mu_bao_ho"
  /** Motorbike helmet */
  | "mu_bao_hiem"
  /** Women's velvet wrapped hair roll (khăn vấn), old times */
  | "khan_van"
  /** Northern village women's black "crow's beak" scarf */
  | "khan_mo_qua"
  /** Knitted beanie */
  | "mu_len"
  /** Southern checked scarf tied round the head */
  | "khan_ran";
export const EXTRA_HATS: readonly ExtraHat[] = ["mu_tai_beo", "mu_bao_ho", "mu_bao_hiem", "khan_van", "khan_mo_qua", "mu_len", "khan_ran"];
export const MODERN_HATS = new Set<string>(["mu_tai_beo", "mu_bao_ho", "mu_bao_hiem", "mu_len"]);
export const isExtraHat = (h: string): h is ExtraHat => (EXTRA_HATS as readonly string[]).includes(h);

/** Drawn at the head centre, radius 42; the brow line is about y = -14. `back` = seen from behind, `side` = side profile (+x). */
export const ExtraHatArt: React.FC<{hat: string; ink: string; seed: number; back?: boolean; side?: boolean}> = ({hat, ink, seed, back, side}) => {
  const sw = 3.2;
  switch (hat) {
    case "mu_tai_beo": {
      const c = ["#7C8557", "#B39B6B", "#6C7F8C"][seed % 3];
      return <g strokeLinejoin="round"><path d="M -34 -20 C -34 -52 -20 -60 0 -60 C 22 -60 34 -50 35 -20 Z" fill={c} stroke={ink} strokeWidth={sw} /><path d="M -36 -26 C -56 -20 -62 -6 -54 0 Q -30 -14 0 -14 Q 30 -14 54 0 C 62 -6 56 -20 36 -26 Q 0 -34 -36 -26 Z" fill={c} stroke={ink} strokeWidth={sw} /><path d="M -35 -28 Q 0 -36 36 -28" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={4} /><path d="M -46 -9 Q 0 -24 46 -9" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={1.8} strokeDasharray="5 4" /></g>;
    }
    case "mu_bao_ho":
      return <g strokeLinejoin="round"><path d="M -42 -16 C -44 -52 -22 -64 0 -64 C 24 -64 44 -52 42 -16 Z" fill="#EDBE3C" stroke={ink} strokeWidth={sw} /><path d="M -8 -63 Q 0 -68 8 -63 V -18 H -8 Z" fill="#F7D76E" stroke={ink} strokeWidth={2} /><path d={back ? "M -46 -18 Q 0 -6 46 -18 L 45 -10 Q 0 1 -45 -10 Z" : "M -46 -18 Q 0 -10 46 -18 Q 62 -14 60 -7 Q 20 -2 -45 -10 Z"} fill="#EDBE3C" stroke={ink} strokeWidth={sw} /><path d="M -32 -28 C -32 -44 -24 -52 -16 -55" fill="none" stroke="#FFF3C4" strokeWidth={4} strokeLinecap="round" /></g>;
    case "mu_bao_hiem": {
      const c = ["#C9443A", "#3D6E9E", "#E9E5DA", "#4A4F57"][seed % 4];
      return <g strokeLinejoin="round"><path d="M -45 -2 C -52 -50 -26 -66 0 -66 C 28 -66 50 -50 46 -14 Q 0 -24 -30 -10 L -34 4 Z" fill={c} stroke={ink} strokeWidth={sw} /><path d="M -40 -26 Q 0 -44 44 -28" fill="none" stroke="#F4F1E8" strokeWidth={5} />{!back && <path d="M 8 -18 Q 40 -24 58 -10 Q 50 -3 40 -8 Q 24 -14 8 -12 Z" fill="#2B2F35" stroke={ink} strokeWidth={2.4} />}<path d="M -36 2 Q -32 34 -8 41" fill="none" stroke="#2B2F35" strokeWidth={3.4} strokeLinecap="round" /></g>;
    }
    case "khan_van":
      return <g strokeLinejoin="round"><path d="M -44 -4 C -52 -34 -34 -58 0 -58 C 34 -58 52 -34 44 -4 C 40 -26 22 -36 0 -36 C -22 -36 -40 -26 -44 -4 Z" fill={["#3A2438", "#5A2430", "#23313F"][seed % 3]} stroke={ink} strokeWidth={sw} /><path d="M -36 -36 L -28 -28 M -20 -49 L -15 -38 M 0 -56 V -38 M 20 -49 L 15 -38 M 36 -36 L 28 -28" stroke="rgba(255,240,220,0.26)" strokeWidth={3} strokeLinecap="round" /></g>;
    case "khan_mo_qua": {
      const base = "#EFE6D5";
      const stripe = "#6E442A";
      const patId = `kmq-pat-${seed}-${back ? "b" : side ? "s" : "f"}`;
      const shapeD = back
        ? "M -45 6 C -48 -32, -28 -48, 0 -48 C 28 -48, 48 -32, 45 6 C 42 26, 20 44, 0 54 C -20 44, -42 26, -45 6 Z"
        : side
          ? "M 0 -48 C 28 -48, 46 -32, 46 -2 C 46 22, 34 38, 14 43 L -8 43 C -30 40, -46 26, -46 4 C -47 -32, -28 -48, 0 -48 Z M 10 -19 C 20 -27, 30 -27, 38 -15 C 42 -4, 42 14, 33 28 C 26 36, 17 39, 8 39 C -4 39, -14 34, -19 24 C -24 12, -24 -6, -18 -18 C -10 -28, 0 -27, 10 -19 Z"
          : "M 0 -48 C 28 -48, 47 -32, 46 4 C 45 25, 30 39, 10 43 L -10 43 C -30 39, -45 25, -46 4 C -47 -32, -28 -48, 0 -48 Z M 0 -18 C 11 -27, 25 -29, 34 -17 C 39 -5, 39 14, 31 27 C 23 36, 11 39, 0 39 C -11 39, -23 36, -31 27 C -39 14, -39 -5, -34 -17 C -25 -29, -11 -27, 0 -18 Z";
      return (
        <g strokeLinejoin="round">
          <defs>
            <pattern id={patId} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
              <rect width={12} height={12} fill={base} />
              <rect x={0} y={0} width={4.6} height={12} fill={stripe} opacity={0.72} />
              <rect x={0} y={0} width={12} height={4.6} fill={stripe} opacity={0.72} />
              <rect x={6.4} y={0} width={1.2} height={12} fill={stripe} opacity={0.38} />
              <rect x={0} y={6.4} width={12} height={1.2} fill={stripe} opacity={0.38} />
            </pattern>
          </defs>
          <path d={shapeD} fill={`url(#${patId})`} fillRule="evenodd" stroke={ink} strokeWidth={sw} />
          {!back &&
            (side ? (
              <g>
                <path d="M 10 42 L 0 51 L 7 54 L 13 46 Z M 14 42 L 24 50 L 18 54 L 11 46 Z" fill={`url(#${patId})`} stroke={ink} strokeWidth={2.2} />
                <ellipse cx={12} cy={42} rx={6} ry={4.2} fill={`url(#${patId})`} stroke={ink} strokeWidth={2.2} />
              </g>
            ) : (
              <g>
                <path d="M -2 42 L -13 51 L -6 54 L 1 46 Z M 2 42 L 13 51 L 6 54 L -1 46 Z" fill={`url(#${patId})`} stroke={ink} strokeWidth={2.2} />
                <ellipse cx={0} cy={42} rx={6.2} ry={4.2} fill={`url(#${patId})`} stroke={ink} strokeWidth={2.2} />
              </g>
            ))}
        </g>
      );
    }
    case "mu_len": {
      const c = ["#A85C4E", "#4F6E8C", "#6B7F5B", "#B08A4C"][seed % 4];
      return <g strokeLinejoin="round"><path d="M -43 -18 C -46 -54 -22 -66 0 -66 C 24 -66 46 -54 43 -18 Z" fill={c} stroke={ink} strokeWidth={sw} /><circle cx={0} cy={-70} r={10} fill="#F1E8D4" stroke={ink} strokeWidth={2.6} /><path d="M -45 -27 Q 0 -38 45 -27 L 45 -12 Q 0 -24 -45 -12 Z" fill="#F1E8D4" stroke={ink} strokeWidth={sw} /><path d="M -34 -28 V -17 M -20 -31 V -20 M -6 -32 V -21 M 8 -32 V -21 M 22 -31 V -20 M 35 -28 V -17" stroke={ink} strokeWidth={1.8} opacity={0.4} /></g>;
    }
    case "khan_ran": {
      const c = seed % 2 ? "#3A3530" : "#9A3A34";
      return <g strokeLinejoin="round"><path d="M -43 -12 C -46 -46 -24 -60 0 -60 C 24 -60 46 -46 43 -12 Q 0 -26 -43 -12 Z" fill="#F0EADB" stroke={ink} strokeWidth={sw} /><path d="M -40 -26 Q 0 -42 40 -26 M -33 -40 Q 0 -54 33 -40 M -24 -53 Q -32 -36 -31 -18 M -8 -59 Q -11 -40 -11 -22 M 9 -59 Q 12 -40 12 -22 M 25 -52 Q 32 -36 31 -17" fill="none" stroke={c} strokeWidth={2.6} /><path d="M -42 -14 L -62 -20 L -58 -8 L -66 4 L -48 0 L -40 -8 Z" fill="#F0EADB" stroke={ink} strokeWidth={2.4} /><path d="M -58 -14 L -48 -6 M -58 -2 L -48 -10" stroke={c} strokeWidth={2} /></g>;
    }
  }
  return null;
};
