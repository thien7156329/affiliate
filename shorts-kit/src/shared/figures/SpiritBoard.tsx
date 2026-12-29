/**
 * Spirit board ("bàn cầu cơ") lying on the ground between the players, seen a little from above, with the round
 * wooden piece ("con cơ") that slides to the letters the narration names. Screen px around the board's own centre
 * (x = centre, y = floor line); the seats around it are in staging.ts `boardPlaces`.
 */
import React from "react";
import {BOARD_UP, BOARD_ZOOM, type SpiritBoardBeat} from "./staging";

const OUT = "#1E1714";
const TOP = {y: -92, w: 116};
const BOTTOM = {y: 8, w: 152};

/** u −1..1 across, v 0 (far edge) .. 1 (near edge) → px on the board */
const at = (u: number, v: number): {x: number; y: number} => ({x: u * (TOP.w + (BOTTOM.w - TOP.w) * v), y: TOP.y + (BOTTOM.y - TOP.y) * v});

type Spot = {t: string; u: number; v: number; s: number};
const row = (items: string[], v: number, spread: number, s: number): Spot[] =>
  items.map((t, i) => ({t, u: items.length === 1 ? 0 : -spread + (2 * spread * i) / (items.length - 1), v, s}));
const SPOTS: Spot[] = [
  {t: "THẦN", u: -0.68, v: 0.12, s: 14},
  {t: "THÁNH", u: 0.66, v: 0.12, s: 14},
  ...row(["1", "2", "3", "4", "5", "6", "7", "8", "9"], 0.27, 0.62, 15),
  ...row(["A", "B", "C", "D", "Đ", "E", "G", "H", "I", "K", "L"], 0.42, 0.8, 16),
  ...row(["M", "N", "O", "P", "Q", "R", "S", "T", "U", "Ư", "V", "Y"], 0.57, 0.82, 16),
  ...row(["CÓ", "THĂNG", "KHÔNG"], 0.71, 0.38, 13),
  {t: "MA", u: -0.76, v: 0.85, s: 16},
  {t: "QUỶ", u: 0.74, v: 0.85, s: 16},
];
const REST = {u: 0, v: 0.36};
const spotOf = (label: string) => {
  const s = SPOTS.find((x) => x.t === label.toUpperCase());
  return s ? {u: s.u, v: s.v} : REST;
};

type Uv = {u: number; v: number};
const mix = (a: Uv, b: Uv, k: number): Uv => ({u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k});
const smooth = (k: number) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** Where the piece is `sec` seconds into line `i` and the letter it points at; it goes on from where the line before left it. */
const pieceAt = (boards: (SpiritBoardBeat | undefined)[], i: number, sec: number, dur: number): Uv & {on?: string; lit: number} => {
  const restAfter = (j: number): string | undefined => {
    for (let k = j; k >= 0 && boards[k]; k--) {
      const b = boards[k]!;
      if (b.to?.length) return b.to[b.to.length - 1].toUpperCase();
      if (b.ring) return undefined;
      if (b.at) return b.at.toUpperCase();
    }
    return undefined;
  };
  const b = boards[i];
  const was = restAfter(i - 1) ?? b?.at?.toUpperCase();
  const from: Uv = was ? spotOf(was) : REST;
  const p = Math.max(0, Math.min(1, sec / Math.max(0.5, dur)));
  if (b?.ring) {
    const a = p * Math.PI * 2 * b.ring;
    const r = Math.min(1, p * 5, (1 - p) * 5);
    const c = mix(from, REST, smooth(p * 5));
    return {u: c.u + Math.sin(a) * 0.5 * r, v: c.v + (0.12 - Math.cos(a) * 0.27) * r, lit: 0};
  }
  if (b?.to?.length) {
    // each letter: slide, then a short stop on it; everything done by 85% of the line
    const stops = [from, ...b.to.map(spotOf)];
    const n = b.to.length;
    if (p < 0.12) return {...from, on: was, lit: was ? 1 - p / 0.12 : 0};
    const x = Math.min(n - 1e-6, Math.max(0, (p - 0.12) / 0.73) * n);
    const s = Math.floor(x);
    const k = (x - s) / 0.7;
    return {...mix(stops[s], stops[s + 1], smooth(k)), on: b.to[s].toUpperCase(), lit: smooth((k - 0.88) / 0.3)};
  }
  return {...from, on: was, lit: was ? 1 : 0};
};
/** px from the board centre in the wide picture */
export const planchetteAt = (boards: (SpiritBoardBeat | undefined)[], i: number, sec: number, dur: number): {x: number; y: number} => {
  const q = pieceAt(boards, i, sec, dur);
  const o = at(q.u, q.v + 0.07);
  return boards[i]?.shake ? {x: o.x + Math.sin(sec * 38) * 2.2, y: o.y + Math.sin(sec * 31) * 1.2} : o;
};

const Candle: React.FC<{x: number; y: number; frame: number; seed: number}> = ({x, y, frame, seed}) => {
  const sway = Math.sin(frame * 0.21 + seed) * 2.4 + Math.sin(frame * 0.37 + seed * 2) * 1.2;
  const h = 15 + Math.sin(frame * 0.29 + seed) * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={-34} r={46} fill="#FFB347" opacity={0.13 + Math.sin(frame * 0.17 + seed) * 0.02} />
      <circle cx={0} cy={-34} r={22} fill="#FFD27A" opacity={0.22} />
      <ellipse cx={0} cy={1} rx={10} ry={3.4} fill="#EFE4CC" stroke={OUT} strokeWidth={2} />
      <rect x={-5} y={-24} width={10} height={25} rx={2} fill="#F3E9D2" stroke={OUT} strokeWidth={2.4} />
      <path d={`M -4.5 -26 Q ${-6 + sway * 0.4} ${-26 - h * 0.6} ${sway} ${-26 - h} Q ${6 + sway * 0.4} ${-26 - h * 0.6} 4.5 -26 Z`} fill="#FFC24D" stroke="#B8531E" strokeWidth={1.6} />
    </g>
  );
};

export const SpiritBoard: React.FC<{
  x: number;
  y: number;
  board: SpiritBoardBeat;
  /** px from the board centre */
  piece: {x: number; y: number};
  frame: number;
  /** seconds since the board was thrown over */
  downSec?: number;
  opacity?: number;
}> = ({x, y, board, piece, frame, downSec = 0, opacity = 1}) => {
  const k = board.down ? smooth(downSec / 0.55) : 0;
  const hop = board.down ? Math.sin(Math.min(1, downSec / 0.55) * Math.PI) * 60 : 0;
  return (
    <g transform={`translate(${x} ${y + BOARD_UP}) scale(${BOARD_ZOOM})`} opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
      <g transform={`translate(${34 * k} ${-hop - 6 * k}) rotate(${-17 * k})`}>
        <ellipse cx={0} cy={-34} rx={172} ry={64} fill="rgba(0,0,0,0.28)" />
        <path d={`M ${-BOTTOM.w} ${BOTTOM.y} L ${BOTTOM.w} ${BOTTOM.y} L ${BOTTOM.w - 2} ${BOTTOM.y + 11} L ${-BOTTOM.w + 2} ${BOTTOM.y + 11} Z`} fill="#5C3A1E" stroke={OUT} strokeWidth={3} />
        <path d={`M ${-TOP.w} ${TOP.y} L ${TOP.w} ${TOP.y} L ${BOTTOM.w} ${BOTTOM.y} L ${-BOTTOM.w} ${BOTTOM.y} Z`} fill={k > 0.5 ? "#6E4626" : "#B27A43"} stroke={OUT} strokeWidth={3.4} />
        {k > 0.5 ? null : (
          <>
            <path d={`M ${-TOP.w + 8} ${TOP.y + 6} L ${TOP.w - 8} ${TOP.y + 6} L ${BOTTOM.w - 11} ${BOTTOM.y - 7} L ${-BOTTOM.w + 11} ${BOTTOM.y - 7} Z`} fill="none" stroke="#6B4021" strokeWidth={2} />
            {SPOTS.map((s) => {
              const p = at(s.u, s.v);
              return (
                <text key={s.t} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(1 0.72)`} textAnchor="middle" dominantBaseline="central" fontFamily="'Times New Roman', Times, serif" fontWeight={800} fontSize={s.s} fill={/^(MA|QUỶ)$/.test(s.t) ? "#7E1D14" : "#2E190C"}>
                  {s.t}
                </text>
              );
            })}
          </>
        )}
      </g>
      {/* the wooden piece */}
      {board.noPiece ? null : <g transform={`translate(${piece.x + (230 - piece.x) * k} ${piece.y + (34 - piece.y) * k - hop * 1.5})`}>
        <ellipse cx={0} cy={3.5} rx={17} ry={8.5} fill="#4A2A14" stroke={OUT} strokeWidth={2.4} />
        <ellipse cx={0} cy={0} rx={17} ry={8.5} fill="#D9A566" stroke={OUT} strokeWidth={2.4} />
        <ellipse cx={0} cy={0} rx={7} ry={3.4} fill="none" stroke="#7A4A22" strokeWidth={1.8} />
      </g>}
      {board.candles && !board.down ? (
        <>
          {/* on the ground in front of the board: the flame must not cover the words in the corners */}
          <Candle x={-128} y={62} frame={frame} seed={1} />
          <Candle x={128} y={62} frame={frame} seed={4} />
        </>
      ) : null}
    </g>
  );
};

/** Screen size of the close-up (landscape stories). */
const CU = {cx: 960, cy: 486, hw: 640, hh: 404};
const cuAt = (u: number, v: number) => ({x: CU.cx + u * (CU.hw - 70), y: CU.cy - CU.hh + 20 + v * (CU.hh * 2 - 40)});

/** One hand from the edge of the picture, index finger resting on the piece. `from` = where the forearm comes in. */
const Hand: React.FC<{tip: {x: number; y: number}; from: {x: number; y: number}; sleeve: string; low: boolean}> = ({tip, from, sleeve, low}) => {
  const ang = (Math.atan2(from.y - tip.y, from.x - tip.x) * 180) / Math.PI;
  const SKIN = "#EBCDAE";
  const SHADE = "#CFA684";
  // drawn along +x with the finger tip at 0,0; mirrored so the thumb is always on the lower side of the picture
  const m = Math.abs(ang) > 90 ? -1 : 1;
  return (
    <g transform={`translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(0.84 ${0.84 * m})`} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 4 16 L 120 34 L 260 70 L 1500 110 L 1500 60 L 240 20 Z" fill="rgba(0,0,0,0.25)" />
      {/* sleeve */}
      <path d="M 262 -50 L 1500 -86 L 1500 92 L 262 56 Z" fill={sleeve} stroke={OUT} strokeWidth={6} />
      <path d="M 250 -54 Q 272 0 250 60 L 282 60 Q 302 0 282 -54 Z" fill={sleeve} stroke={OUT} strokeWidth={6} />
      {/* back of the hand */}
      <path d="M 96 -34 C 130 -50 200 -48 258 -38 L 258 44 C 210 54 160 60 122 50 C 98 42 88 -20 96 -34 Z" fill={SKIN} stroke={OUT} strokeWidth={6} />
      {/* folded fingers */}
      <path d="M 104 2 C 78 0 74 24 98 26 L 142 28 L 144 4 Z" fill={SKIN} stroke={OUT} strokeWidth={5} />
      <path d="M 110 26 C 86 26 84 48 106 50 L 146 50 L 146 28 Z" fill={SKIN} stroke={OUT} strokeWidth={5} />
      {/* index finger */}
      <path d="M 120 -36 L 14 -17 C -5 -13 -5 14 14 15 L 126 4" fill={SKIN} stroke={OUT} strokeWidth={6} />
      <path d="M 9 -9 C 0 -6 0 6 9 8 L 24 7 L 24 -12 Z" fill="#F7E3D0" stroke={SHADE} strokeWidth={2.5} />
      <path d="M 66 -24 Q 70 -10 66 6" fill="none" stroke={SHADE} strokeWidth={3} />
      {/* thumb */}
      <path d={low ? "M 170 -44 C 140 -70 112 -68 104 -58 C 98 -48 116 -42 134 -36" : "M 170 -44 C 142 -64 118 -62 110 -54 C 104 -46 120 -40 136 -36"} fill={SKIN} stroke={OUT} strokeWidth={5} />
    </g>
  );
};

const DEFAULT_SLEEVES = ["#4F7396", "#4C8579", "#5B8A6A", "#7D5B86"];

/**
 * The moment the piece moves: nothing but the board and four fingers. The camera leans in and follows the piece;
 * a letter lights up when the piece stops under it.
 */
export const SpiritBoardCloseUp: React.FC<{boards: (SpiritBoardBeat | undefined)[]; index: number; sec: number; dur: number; frame: number; w: number; h: number}> = ({boards, index, sec, dur, frame, w, h}) => {
  const b = boards[index];
  if (!b) return null;
  const st = pieceAt(boards, index, sec, dur);
  const o = cuAt(st.u, st.v);
  // it stops under the letter, but above the words on the lowest row (below them it would lie off the board)
  const under = 66 - 150 * smooth((st.v - 0.72) / 0.11);
  const jit = b.shake ? 5 : 1.1;
  const speed = b.shake ? 38 : 5;
  const p = {x: o.x + Math.sin(sec * speed) * jit, y: o.y + under + Math.sin(sec * speed * 0.83 + 1) * jit * 0.7};
  const sleeves = b.sleeves ?? DEFAULT_SLEEVES;
  const zoom = 1.06 + 0.12 * smooth(sec / Math.max(2, dur));
  const fx = CU.cx + (p.x - CU.cx) * 0.55;
  const fy = CU.cy + (p.y - CU.cy) * 0.4;
  const flick = 0.03 * Math.sin(frame * 0.23) + 0.02 * Math.sin(frame * 0.41 + 2);
  const drift = (k: number) => ({x: Math.sin(sec * 1.7 + k * 1.9) * 2, y: Math.cos(sec * 1.4 + k * 2.3) * 2});
  // forearms swing along with the piece, a little behind it
  const arm = (x: number, y: number) => ({x: x + (p.x - CU.cx) * 0.35, y: y + (p.y - CU.cy) * 0.3});
  const hands = [
    {tip: {x: p.x - 30, y: p.y - 8}, from: arm(-420, 60), low: false, i: 1},
    {tip: {x: p.x + 30, y: p.y - 8}, from: arm(2340, 60), low: false, i: 2},
    {tip: {x: p.x - 24, y: p.y + 22}, from: arm(-80, 1390), low: true, i: 0},
    {tip: {x: p.x + 24, y: p.y + 22}, from: arm(2000, 1390), low: true, i: 3},
  ];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <radialGradient id="cu-light" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor="#FFC878" stopOpacity={0.2 + flick} />
          <stop offset="55%" stopColor="#1B0F08" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#050302" stopOpacity={0.88} />
        </radialGradient>
      </defs>
      <rect x={-60} y={-60} width={w + 120} height={h + 120} fill="#14211F" />
      <g transform={`translate(${w / 2} ${h / 2 - 40}) scale(${zoom.toFixed(4)}) translate(${(-fx).toFixed(1)} ${(-fy).toFixed(1)})`}>
        {/* bare ground with a few longan leaves */}
        {[[-60, 120, 20], [1840, 300, -30], [180, 1010, 60], [1700, 980, 10], [90, 560, -50], [1900, 760, 80]].map(([x, y, r]) => (
          <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`} d="M -60 0 Q 0 -30 60 0 Q 0 30 -60 0 M -60 0 L 60 0" fill="#26382C" stroke="#101A15" strokeWidth={4} />
        ))}
        <rect x={CU.cx - CU.hw + 18} y={CU.cy - CU.hh + 26} width={CU.hw * 2} height={CU.hh * 2} rx={18} fill="rgba(0,0,0,0.45)" />
        <rect x={CU.cx - CU.hw} y={CU.cy - CU.hh} width={CU.hw * 2} height={CU.hh * 2} rx={16} fill="#A8713C" stroke={OUT} strokeWidth={9} />
        {[0.13, 0.31, 0.52, 0.7, 0.88].map((k, i) => (
          <path key={k} d={`M ${CU.cx - CU.hw + 12} ${CU.cy - CU.hh + k * CU.hh * 2} q ${320 + i * 40} ${i % 2 ? 18 : -18} ${CU.hw} 0 t ${CU.hw - 24} 0`} fill="none" stroke="#8D5B2D" strokeWidth={4} opacity={0.55} />
        ))}
        <rect x={CU.cx - CU.hw + 26} y={CU.cy - CU.hh + 24} width={CU.hw * 2 - 52} height={CU.hh * 2 - 48} rx={8} fill="none" stroke="#5F3719" strokeWidth={5} />
        {SPOTS.map((s) => {
          const q = cuAt(s.u, s.v);
          const lit = st.on === s.t ? st.lit : 0;
          const bad = /^(MA|QUỶ)$/.test(s.t);
          return (
            <g key={s.t}>
              {lit > 0 ? <circle cx={q.x} cy={q.y} r={s.t.length > 1 ? 88 : 58} fill={bad ? "#D8341E" : "#FFD98A"} opacity={0.42 * lit} /> : null}
              <text x={q.x} y={q.y} textAnchor="middle" dominantBaseline="central" fontFamily="'Times New Roman', Times, serif" fontWeight={800} fontSize={s.s * (s.t.length > 1 ? 3.1 : 3.9) * (1 + 0.12 * lit)} fill={bad ? "#7E1D14" : "#2E190C"}>
                {s.t}
              </text>
            </g>
          );
        })}
        {/* the wooden piece */}
        {b.noPiece ? null : (
        <>
        <ellipse cx={p.x + 6} cy={p.y + 14} rx={52} ry={46} fill="rgba(0,0,0,0.4)" />
        <circle cx={p.x} cy={p.y + 5} r={48} fill="#5A3417" stroke={OUT} strokeWidth={6} />
        <circle cx={p.x} cy={p.y} r={48} fill="#DDB077" stroke={OUT} strokeWidth={6} />
        <circle cx={p.x} cy={p.y} r={33} fill="none" stroke="#8A5729" strokeWidth={4} />
        </>
        )}
        {(b.hands ? hands : []).map((k) => {
          const d = drift(k.i);
          return <Hand key={k.i} tip={{x: k.tip.x + d.x, y: k.tip.y + d.y}} from={k.from} low={k.low} sleeve={sleeves[k.i] ?? DEFAULT_SLEEVES[k.i]} />;
        })}
      </g>
      <rect x={-60} y={-60} width={w + 120} height={h + 120} fill="url(#cu-light)" />
    </g>
  );
};
