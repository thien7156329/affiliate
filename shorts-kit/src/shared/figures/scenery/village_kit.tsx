/** Village and old-house objects shared by the redrawn countryside sets (village.tsx). Anchor = middle of the foot unless noted. */
import React from "react";
import {BASE, Box, Flame, Glow, LINE, Path, SceneCtx, Smoke, rnd, useTone} from "./kit";
import {Picture, type PictureKind} from "./pictures";

type At = {x: number; y?: number; s?: number};
const G: React.FC<At & {flip?: boolean; children: React.ReactNode}> = ({x, y = BASE, s = 1, flip, children}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">{children}</g>
);
const Shadow: React.FC<{rx: number; ry?: number; cx?: number; cy?: number}> = ({rx, ry = 8, cx = 0, cy = 3}) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#1a120c" opacity={0.26} />;

/* ───────────── buildings ───────────── */

/** Tiled roof slope: eaves from x1 to x2 at yb, ridge from t1 to t2 at yt, rows of scalloped fish-scale tiles. */
export const TileRoof: React.FC<{x1: number; x2: number; t1: number; t2: number; yt: number; yb: number; fill: string; dark: string; ridge?: string; curl?: number; rows?: number}> = ({x1, x2, t1, t2, yt, yb, fill, dark, ridge, curl = 0, rows = 8}) => {
  const lines: string[] = [];
  for (let r = 1; r < rows; r++) {
    const k = r / rows;
    const y = yt + (yb - yt) * k;
    const a = t1 + (x1 - t1) * k + 6;
    const b = t2 + (x2 - t2) * k - 6;
    const n = Math.max(6, Math.round((b - a) / 32));
    const w = (b - a) / n;
    let d = `M ${a.toFixed(1)} ${y.toFixed(1)}`;
    for (let i = 0; i < n; i++) d += ` q ${(w / 2).toFixed(1)} 11 ${w.toFixed(1)} 0`;
    lines.push(d);
  }
  const outline = curl
    ? `M ${t1} ${yt} H ${t2} Q ${t2 + (x2 - t2) * 0.45} ${yt + (yb - yt) * 0.72} ${x2} ${yb - curl} L ${x2 - 26} ${yb + 8} H ${x1 + 26} L ${x1} ${yb - curl} Q ${t1 + (x1 - t1) * 0.45} ${yt + (yb - yt) * 0.72} ${t1} ${yt} Z`
    : `M ${t1} ${yt} H ${t2} L ${x2} ${yb} H ${x1} Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={outline} fill={fill} stroke={LINE} strokeWidth={4.5} />
      {lines.map((d, i) => <path key={i} d={d} fill="none" stroke={dark} strokeWidth={3} opacity={0.75} />)}
      <path d={`M ${x1 + (curl ? 26 : 4)} ${yb + (curl ? 4 : -4)} H ${x2 - (curl ? 26 : 4)}`} stroke={dark} strokeWidth={8} opacity={0.7} />
      <rect x={t1 - 10} y={yt - 14} width={t2 - t1 + 20} height={20} rx={6} fill={ridge ?? dark} stroke={LINE} strokeWidth={4} />
    </g>
  );
};

/** Thick straw / palm-leaf roof with layered fringes. */
export const ThatchRoof: React.FC<{x1: number; x2: number; t1: number; t2: number; yt: number; yb: number; fill: string; dark: string; hi: string; seed: number}> = ({x1, x2, t1, t2, yt, yb, fill, dark, hi, seed}) => {
  const layers = 4;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {Array.from({length: layers}, (_, r) => {
        const L = layers - 1 - r; // eaves first, ridge last
        const k0 = Math.max(0, L / layers - 0.06);
        const k1 = (L + 1) / layers;
        const a0 = t1 + (x1 - t1) * k0;
        const b0 = t2 + (x2 - t2) * k0;
        const a1 = t1 + (x1 - t1) * k1;
        const b1 = t2 + (x2 - t2) * k1;
        const y0 = yt + (yb - yt) * k0;
        const y1 = yt + (yb - yt) * k1;
        const n = Math.round((b1 - a1) / 26);
        const w = (b1 - a1) / n;
        let d = `M ${a0} ${y0} H ${b0} L ${b1} ${y1}`;
        for (let i = n; i > 0; i--) d += ` L ${(a1 + w * (i - 0.5)).toFixed(1)} ${(y1 + 9 + rnd(seed, `t${L}${i}`) * 11).toFixed(1)} L ${(a1 + w * (i - 1)).toFixed(1)} ${(y1 - 1).toFixed(1)}`;
        return (
          <g key={r}>
            <path d={`${d} Z`} fill={L % 2 ? fill : hi} stroke={LINE} strokeWidth={3.6} />
            {Array.from({length: Math.round(n * 0.9)}, (_, i) => {
              const u = (i + 0.3 + rnd(seed, `l${L}${i}`) * 0.4) / (n * 0.9);
              return <line key={i} x1={a0 + (b0 - a0) * u} y1={y0 + (y1 - y0) * 0.35} x2={a1 + (b1 - a1) * u} y2={y1 - 3} stroke={dark} strokeWidth={2.2} opacity={0.55} />;
            })}
          </g>
        );
      })}
      <path d={`M ${t1 - 8} ${yt} H ${t2 + 8}`} stroke={LINE} strokeWidth={18} />
      <path d={`M ${t1 - 8} ${yt} H ${t2 + 8}`} stroke={dark} strokeWidth={11} />
      {[0.12, 0.32, 0.5, 0.68, 0.88].map((k) => <path key={k} d={`M ${t1 + (t2 - t1) * k - 9} ${yt + 16} l 18 -32 M ${t1 + (t2 - t1) * k + 9} ${yt + 16} l -18 -32`} stroke={dark} strokeWidth={4} />)}
    </g>
  );
};

/** Window with a pair of plank shutters folded open. */
export const ShutterWindow: React.FC<{x: number; y: number; w?: number; h?: number; pane: string; wood: string}> = ({x, y, w = 110, h = 130, pane, wood}) => (
  <g strokeLinejoin="round">
    <Box x={x - w / 2 - 7} y={y - 7} w={w + 14} h={h + 14} fill={wood} r={2} sw={3} />
    <Box x={x - w / 2} y={y} w={w} h={h} fill={pane} r={1} sw={2.4} />
    {[1, 2, 3, 4].map((i) => <line key={i} x1={x - w / 2 + (w * i) / 5} y1={y} x2={x - w / 2 + (w * i) / 5} y2={y + h} stroke={LINE} strokeWidth={4} opacity={0.8} />)}
    {[-1, 1].map((d) => (
      <g key={d}>
        <path d={`M ${x + d * (w / 2 + 6)} ${y - 5} L ${x + d * (w / 2 + 6 + w * 0.34)} ${y + 5} V ${y + h + 1} L ${x + d * (w / 2 + 6)} ${y + h + 7} Z`} fill={wood} stroke={LINE} strokeWidth={3} />
        {[0.26, 0.5, 0.74].map((k) => <line key={k} x1={x + d * (w / 2 + 12)} y1={y + h * k} x2={x + d * (w / 2 + w * 0.32)} y2={y + h * k + 3} stroke={LINE} strokeWidth={2} opacity={0.5} />)}
      </g>
    ))}
  </g>
);

/** Three-bay country house seen from its yard. (x, y) = left end of the plinth foot. */
export const VillageHouse: React.FC<{x: number; y: number; w?: number; h?: number; kind: "thatch" | "tile" | "plaster"; lit: boolean; seed: number; noRightWindow?: boolean; openDoor?: boolean}> = ({x, y, w = 940, h = 336, kind, lit, seed, noRightWindow, openDoor}) => {
  const t = useTone();
  const wall = kind === "thatch" ? t("#cfae7c", "#b8915f", "#4f4538") : kind === "tile" ? t("#ecdcb6", "#d5b484", "#575047") : t(["#cfe0d2", "#ecd9a8", "#cfdbe4"][Math.floor(rnd(seed, "pw") * 3)], "#c8ad84", "#4c5054");
  const wallLow = kind === "thatch" ? t("#b08c5c", "#97734a", "#40372c") : t("#a9876a", "#8f6a50", "#3f3831");
  const wood = t("#7a4e31", "#694029", "#33251d");
  const woodD = t("#5a3823", "#4c2e1c", "#241a14");
  const pane = lit ? "#ffd97f" : t("#5d7076", "#5a4a44", "#232a36");
  const top = y - 26 - h;
  const foot = y - 26;
  const bays = [0.17, 0.5, 0.83].map((k) => x + w * k);
  const over = 62;
  const dh = h - 50; // door height
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={x + w / 2} cy={y + 4} rx={w * 0.56} ry={16} fill="#1a120c" opacity={0.24} />
      <Box x={x - 26} y={foot} w={w + 52} h={28} fill={kind === "thatch" ? t("#a2815a", "#8a6847", "#3a3129") : t("#a5533d", "#8c4433", "#43302b")} r={3} />
      {kind !== "thatch" && Array.from({length: Math.floor(w / 58)}, (_, i) => <line key={i} x1={x - 10 + i * 58} y1={foot + 2} x2={x - 10 + i * 58} y2={y} stroke={LINE} strokeWidth={2} opacity={0.35} />)}
      <Box x={x} y={top} w={w} h={h} fill={wall} r={2} />
      <rect x={x + 2} y={foot - 62} width={w - 4} height={60} fill={wallLow} opacity={0.75} />
      {kind === "thatch" && Array.from({length: 26}, (_, i) => <path key={i} d={`M ${x + 20 + rnd(seed, `s${i}`) * (w - 60)} ${top + 90 + rnd(seed, `q${i}`) * (h - 110)} l ${10 + rnd(seed, `p${i}`) * 14} ${rnd(seed, `o${i}`) * 8 - 4}`} stroke={t("#eed79f", "#d2ad72", "#6d5f4a")} strokeWidth={2.6} />)}
      <rect x={x + 2} y={top} width={w - 4} height={64} fill="#1d120a" opacity={0.3} />
      {/* middle bay: panelled double door */}
      <Box x={bays[1] - 104} y={foot - dh} w={208} h={dh} fill={woodD} r={2} />
      {openDoor ? (
        <g>
          <Box x={bays[1] - 92} y={foot - dh + 12} w={184} h={dh - 12} fill={lit ? "#e9ae52" : t("#2b1d15", "#2b1a12", "#120e0e")} sw={3} r={1} />
          {[-1, 1].map((d) => <path key={d} d={`M ${bays[1] + d * 92} ${foot - dh + 12} L ${bays[1] + d * 52} ${foot - dh + 26} V ${foot - 4} L ${bays[1] + d * 92} ${foot} Z`} fill={wood} stroke={LINE} strokeWidth={3} />)}
        </g>
      ) : (
        [-1, 1].map((d) => (
          <g key={d}>
            <Box x={d < 0 ? bays[1] - 92 : bays[1] + 2} y={foot - dh + 12} w={90} h={dh - 14} fill={wood} sw={3} r={1} />
            <Box x={d < 0 ? bays[1] - 78 : bays[1] + 16} y={foot - dh + 28} w={62} h={dh * 0.42} fill="none" sw={2.4} r={1} />
            <Box x={d < 0 ? bays[1] - 78 : bays[1] + 16} y={foot - dh * 0.42} w={62} h={dh * 0.42 - 18} fill="none" sw={2.4} r={1} />
            <circle cx={bays[1] + d * 13} cy={foot - dh * 0.46} r={5} fill="#c9a04a" stroke={LINE} strokeWidth={2} />
          </g>
        ))
      )}
      <ShutterWindow x={bays[0]} y={foot - dh + 34} w={112} h={dh * 0.5} pane={pane} wood={wood} />
      {!noRightWindow && <ShutterWindow x={bays[2]} y={foot - dh + 34} w={112} h={dh * 0.5} pane={pane} wood={wood} />}
      {lit && [bays[0], ...(noRightWindow ? [] : [bays[2]])].map((bx) => <ellipse key={bx} cx={bx} cy={foot - dh * 0.6} rx={130} ry={110} fill="#ffcf73" opacity={0.13} />)}
      {/* porch posts on stone feet */}
      {[x + 8, x + w * 0.335, x + w * 0.665, x + w - 8].map((px) => (
        <g key={px}>
          <Box x={px - 11} y={top + 10} w={22} h={h - 18} fill={kind === "plaster" ? t("#f2ead6", "#dcc39a", "#66625a") : wood} r={3} sw={3.4} />
          <path d={`M ${px - 19} ${foot} L ${px - 14} ${foot - 16} H ${px + 14} L ${px + 19} ${foot} Z`} fill={t("#b9b2a2", "#a08f7c", "#4b4a48")} stroke={LINE} strokeWidth={3} />
        </g>
      ))}
      <Box x={x - 14} y={top - 2} w={w + 28} h={20} fill={woodD} r={2} sw={3.4} />
      {kind === "thatch" ? (
        <ThatchRoof x1={x - over} x2={x + w + over} t1={x + 118} t2={x + w - 118} yt={top - 178} yb={top + 16} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={seed} />
      ) : (
        <TileRoof x1={x - over} x2={x + w + over} t1={x + 92} t2={x + w - 92} yt={top - 168} yb={top + 16} fill={kind === "tile" ? t("#b65c3f", "#9a452f", "#4a2f2b") : t("#a9463a", "#8c382c", "#432a2b")} dark={t("#7f3524", "#6b2a1c", "#2c1c1b")} />
      )}
    </g>
  );
};

/** Ground of a yard: coloured floor with wear, pebbles and, for brick, courses in perspective. */
export const YardGround: React.FC<{y?: number; kind: "earth" | "brick" | "cement" | "grass"; seed: number}> = ({y = BASE - 60, kind, seed}) => {
  const t = useTone();
  const c = kind === "brick" ? t("#c07a58", "#a8623f", "#45332d") : kind === "cement" ? t("#bcb5a7", "#a8937d", "#403e40") : kind === "grass" ? t("#86ab52", "#7d8a40", "#22382c") : t("#c19a6d", "#a87c52", "#3a2f26");
  const dk = t("#7d5c3c", "#6b472c", "#1d1713");
  return (
    <g>
      <rect x={-60} y={y} width={2040} height={1140 - y} fill={c} />
      {kind === "brick" && (
        <g stroke={dk} strokeWidth={2.4} opacity={0.42}>
          {[22, 50, 86, 132, 190, 262].map((d) => <line key={d} x1={-60} y1={y + d} x2={1980} y2={y + d} />)}
          {Array.from({length: 35}, (_, i) => <line key={i} x1={960 + (i - 17) * 74} y1={y} x2={960 + (i - 17) * 142} y2={1090} />)}
        </g>
      )}
      {kind === "cement" && <g stroke={dk} strokeWidth={2.4} opacity={0.3}>{[60, 170].map((d) => <line key={d} x1={-60} y1={y + d} x2={1980} y2={y + d} />)}{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => <line key={i} x1={960 + i * 300} y1={y} x2={960 + i * 480} y2={1090} />)}</g>}
      {kind === "earth" && Array.from({length: 7}, (_, i) => <ellipse key={i} cx={120 + i * 290 + rnd(seed, `e${i}`) * 90} cy={y + 60 + rnd(seed, `f${i}`) * 200} rx={90 + rnd(seed, `g${i}`) * 90} ry={13 + rnd(seed, `h${i}`) * 9} fill={i % 2 ? "#fff0cf" : dk} opacity={i % 2 ? t(".2", ".12", ".04") : 0.12} />)}
      {kind !== "brick" && Array.from({length: 20}, (_, i) => <path key={i} d={`M ${rnd(seed, `px${i}`) * 1920} ${y + 40 + rnd(seed, `py${i}`) * 250} q 7 -8 15 0 q -7 5 -15 0 Z`} fill={dk} opacity={0.3} />)}
      <line x1={-60} y1={y} x2={1980} y2={y} stroke={LINE} strokeWidth={4} opacity={0.55} />
    </g>
  );
};

/** Low wall of old bricks, optionally topped with tiles. (x, y) = left foot. */
export const BrickWall: React.FC<{x: number; y?: number; w: number; h?: number; cap?: boolean; seed?: number; plaster?: boolean}> = ({x, y = BASE, w, h = 150, cap = true, seed = 1, plaster}) => {
  const t = useTone();
  const brick = t("#b56a4c", "#9c5438", "#46322d");
  const br2 = t("#c98465", "#b06a4a", "#543d36");
  const rows = Math.floor(h / 24);
  return (
    <g strokeLinejoin="round">
      <Box x={x} y={y - h} w={w} h={h} fill={plaster ? t("#d9cba8", "#c0a37a", "#4f4a42") : brick} r={2} />
      {Array.from({length: rows}, (_, r) => {
        const n = Math.floor(w / 58);
        return Array.from({length: n}, (_, i) => {
          const show = !plaster || rnd(seed, `b${r}${i}`) > 0.84;
          if (!show) return null;
          const bx = x + 4 + i * 58 + (r % 2 ? 26 : 0);
          return <rect key={`${r}-${i}`} x={bx} y={y - h + 4 + r * 24} width={Math.min(52, x + w - bx - 4)} height={19} rx={2} fill={rnd(seed, `c${r}${i}`) > 0.6 ? br2 : brick} stroke={LINE} strokeWidth={1.8} opacity={0.75} />;
        });
      })}
      {cap && <Box x={x - 9} y={y - h - 14} w={w + 18} h={20} fill={t("#8f4a34", "#7a3b28", "#372624")} r={4} />}
    </g>
  );
};

/** Brick pillar gate with a small tiled roof (cổng ngõ). (x, y) = middle of the opening. */
export const VillageGate: React.FC<At & {w?: number}> = ({x, y = BASE, s = 1, w = 300}) => {
  const t = useTone();
  const p = t("#dcc79c", "#c09f70", "#514a40");
  const moss = t("#7b8f5a", "#6c7440", "#2b3b30");
  return (
    <G x={x} y={y} s={s}>
      {[-1, 1].map((d) => (
        <g key={d}>
          <Box x={d < 0 ? -w / 2 - 74 : w / 2} y={-390} w={74} h={390} fill={p} />
          <Box x={d < 0 ? -w / 2 - 84 : w / 2 - 10} y={-24} w={94} h={26} fill={t("#a89a80", "#92785c", "#403b35")} />
          <Box x={d < 0 ? -w / 2 - 60 : w / 2 + 14} y={-330} w={46} h={236} fill="none" sw={2.6} r={3} />
          <path d={`M ${d < 0 ? -w / 2 - 72 : w / 2 + 2} -44 q 20 -26 34 0 q 14 -16 36 4 v 14 h -70 Z`} fill={moss} opacity={0.7} />
        </g>
      ))}
      <Box x={-w / 2 - 84} y={-420} w={w + 168} h={40} fill={p} />
      <TileRoof x1={-w / 2 - 134} x2={w / 2 + 134} t1={-w / 2 - 40} t2={w / 2 + 40} yt={-520} yb={-418} curl={20} rows={5} fill={t("#a9583e", "#8f452f", "#46302b")} dark={t("#6f3223", "#5e271a", "#291b1a")} />
    </G>
  );
};

/* ───────────── plants and water ───────────── */

/** Slender areca palm (cây cau). */
export const Areca: React.FC<At & {frame: number}> = ({x, y = BASE, s = 1, frame}) => {
  const t = useTone();
  const sw = Math.sin(frame / 44 + x) * 2.4;
  const leaf = t("#4f8d43", "#5b7a38", "#1f4236");
  const back = t("#3a6f36", "#44602c", "#163129");
  const frond = "M 0 0 C 30 -46 92 -52 136 6 C 112 -8 100 0 90 -6 C 78 2 66 -8 54 0 C 40 -8 20 -4 0 0 Z";
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={24} ry={5} />
      <path d="M -10 3 C -6 -120 -6 -360 -5 -520 H 6 C 7 -360 8 -120 12 3 Z" fill={t("#a9a184", "#927e5e", "#45453d")} stroke={LINE} strokeWidth={3.2} />
      {Array.from({length: 13}, (_, i) => <line key={i} x1={-8} y1={-34 - i * 36} x2={8} y2={-36 - i * 36} stroke={LINE} strokeWidth={2} opacity={0.42} />)}
      <path d="M -7 -510 C -9 -540 -7 -566 0 -584 C 8 -566 9 -540 7 -510 Z" fill={t("#7fa050", "#7d8644", "#2f5140")} stroke={LINE} strokeWidth={3} />
      <path d="M 2 -512 q 24 8 28 40 M 0 -512 q -20 6 -26 36" fill="none" stroke={t("#c08a3a", "#a87432", "#4f4430")} strokeWidth={4} />
      {[[30, -470], [22, -482], [34, -484], [-26, -474], [-18, -486]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={6} ry={8} fill={t("#d08a2e", "#b87428", "#5c4a2e")} stroke={LINE} strokeWidth={1.8} />)}
      <g transform={`translate(0 -580) rotate(${sw})`}>
        {[-150, -30, -100, -72].map((a) => <path key={a} d={frond} fill={back} stroke={LINE} strokeWidth={2.6} transform={`rotate(${a < -90 ? a + 180 : a}) scale(${a < -90 ? -1 : 1} 1)`} />)}
        {[14, -14, -48].map((a) => <g key={a}><path d={frond} fill={leaf} stroke={LINE} strokeWidth={2.6} transform={`rotate(${a})`} /><path d={frond} fill={leaf} stroke={LINE} strokeWidth={2.6} transform={`scale(-1 1) rotate(${a})`} /></g>)}
      </g>
    </G>
  );
};

/** Water with bank shading and drifting ripples between y0 and y1. */
export const WaterSheet: React.FC<{y0: number; y1: number; frame: number; seed: number; id: string}> = ({y0, y1, frame, seed, id}) => {
  const t = useTone();
  return (
    <g>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={t("#a9d6dc", "#e0a06a", "#24416a")} />
        <stop offset="100%" stopColor={t("#4d94a4", "#7d6a72", "#102540")} />
      </linearGradient>
      <rect x={-60} y={y0} width={2040} height={y1 - y0} fill={`url(#${id})`} />
      {Array.from({length: 30}, (_, i) => {
        const k = rnd(seed, `wy${i}`);
        const len = 26 + k * 74;
        const x = ((rnd(seed, `wx${i}`) * 2000 + frame * (0.3 + k * 0.6)) % 2060) - 70;
        const y = y0 + 10 + k * (y1 - y0 - 20);
        return <path key={i} d={`M ${x} ${y} q ${len / 4} -${2 + k * 4} ${len / 2} 0 t ${len / 2} 0`} fill="none" stroke={t("#ffffff", "#ffe2bd", "#9db7dd")} strokeWidth={2 + k * 2} strokeLinecap="round" opacity={0.42} />;
      })}
      <line x1={-60} y1={y0} x2={1980} y2={y0} stroke={LINE} strokeWidth={3} opacity={0.4} />
    </g>
  );
};

export const LotusPad: React.FC<At & {notch?: number}> = ({x, y = BASE, s = 1, notch = 20}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      <ellipse cx={0} cy={5} rx={60} ry={15} fill="#0d2320" opacity={0.25} />
      <path d={`M 0 0 L ${notch} 15 C 78 14 70 -16 0 -16 C -70 -16 -76 16 ${notch - 22} 16 Z`} fill={t("#5f9d57", "#6f8445", "#25493d")} stroke={LINE} strokeWidth={2.8} />
      <path d="M 0 0 L -44 -4 M 0 0 L -24 10 M 0 0 L 38 -7 M 0 0 L 6 -14 M 0 0 L -26 -13" stroke={t("#a9cf85", "#b0a861", "#3c6a57")} strokeWidth={2} />
    </G>
  );
};
export const Lotus: React.FC<At & {bud?: boolean}> = ({x, y = BASE, s = 1, bud}) => {
  const t = useTone();
  const p = t("#f3a9c0", "#e08c94", "#7b6a86");
  const p2 = t("#fbd3de", "#f3b3a8", "#978aa5");
  return (
    <G x={x} y={y} s={s}>
      <path d="M 0 0 Q 5 -34 0 -66" fill="none" stroke={LINE} strokeWidth={8} />
      <path d="M 0 0 Q 5 -34 0 -66" fill="none" stroke={t("#6e9b4d", "#6f7f40", "#2b4d3c")} strokeWidth={4} />
      {bud ? (
        <path d="M 0 -108 C 18 -92 16 -70 0 -62 C -16 -70 -18 -92 0 -108 Z" fill={p} stroke={LINE} strokeWidth={2.6} />
      ) : (
        <g transform="translate(0 -64)" stroke={LINE} strokeWidth={2.4}>
          {[-62, 62, -34, 34].map((a) => <path key={a} d="M 0 0 C 17 -14 15 -38 0 -52 C -15 -38 -17 -14 0 0 Z" fill={p} transform={`rotate(${a})`} />)}
          <path d="M 0 2 C 19 -12 17 -38 0 -54 C -17 -38 -19 -12 0 2 Z" fill={p2} />
          <path d="M 0 4 C 18 0 30 -12 34 -26 C 18 -24 6 -14 0 4 Z M 0 4 C -18 0 -30 -12 -34 -26 C -18 -24 -6 -14 0 4 Z" fill={p2} />
        </g>
      )}
    </G>
  );
};
export const Reeds: React.FC<At & {frame: number; n?: number}> = ({x, y = BASE, s = 1, frame, n = 9}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      {Array.from({length: n}, (_, i) => {
        const dx = (i - (n - 1) / 2) * 12;
        const h = 90 + ((i * 37) % 60);
        const b = dx * 0.7 + Math.sin(frame / 26 + i) * 6;
        return <path key={i} d={`M ${dx - 4} 0 Q ${dx + b * 0.3} ${-h * 0.6} ${dx + b} ${-h} Q ${dx + b * 0.3 + 6} ${-h * 0.5} ${dx + 5} 0 Z`} fill={i % 2 ? t("#5d9046", "#6d7a3a", "#23483a") : t("#7bab55", "#87904a", "#2f5a48")} stroke={LINE} strokeWidth={2.2} />;
      })}
    </G>
  );
};

/** A row of rice clumps across [x0, x1]; ripe = golden drooping ears. */
export const RiceRow: React.FC<{y: number; x0?: number; x1?: number; h: number; step: number; frame: number; seed: number; ripe: boolean; fill: string; line: string; ear: string}> = ({y, x0 = -40, x1 = 1960, h, step, frame, seed, ripe, fill, line, ear}) => {
  const n = Math.ceil((x1 - x0) / step);
  let top = `M ${x0} ${y + 6}`;
  let blades = "";
  let ears = "";
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    const k = rnd(seed, `r${y}${i}`);
    const sw = Math.sin(frame / 24 + i * 0.35 + y) * h * 0.07;
    const hh = h * (0.8 + k * 0.35);
    top += ` L ${(x + step * 0.3 + sw).toFixed(1)} ${(y - hh).toFixed(1)} L ${(x + step * 0.75).toFixed(1)} ${(y - hh * 0.62).toFixed(1)}`;
    blades += `M ${x.toFixed(1)} ${y} Q ${(x + sw * 0.4).toFixed(1)} ${(y - hh * 0.6).toFixed(1)} ${(x + step * 0.3 + sw).toFixed(1)} ${(y - hh).toFixed(1)} `;
    if (ripe) ears += `M ${(x + step * 0.3 + sw).toFixed(1)} ${(y - hh).toFixed(1)} q ${(h * 0.14).toFixed(1)} ${(-h * 0.05).toFixed(1)} ${(h * 0.26).toFixed(1)} ${(h * 0.2).toFixed(1)} `;
  }
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={`${top} L ${x1} ${y + 6} Z`} fill={fill} />
      <path d={blades} fill="none" stroke={line} strokeWidth={Math.max(1.6, h * 0.045)} opacity={0.7} />
      {ripe && <path d={ears} fill="none" stroke={ear} strokeWidth={Math.max(2.4, h * 0.09)} />}
    </g>
  );
};

/** Vegetable bed: a raised earth row with cabbages or leafy greens. (x, y) = left front corner. */
export const VegBed: React.FC<{x: number; y: number; w: number; kind: "cabbage" | "green" | "onion"; s?: number}> = ({x, y, w, kind, s = 1}) => {
  const t = useTone();
  const g1 = t("#7db356", "#808e46", "#2c5442");
  const g2 = t("#a7d07a", "#a5a85a", "#3c6b55");
  const n = Math.floor(w / (kind === "cabbage" ? 86 * s : 52 * s));
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M ${x} ${y} Q ${x + 6} ${y - 30 * s} ${x + 30} ${y - 32 * s} H ${x + w - 30} Q ${x + w - 6} ${y - 30 * s} ${x + w} ${y} Z`} fill={t("#84603f", "#704b30", "#2e251f")} stroke={LINE} strokeWidth={3.2} />
      {Array.from({length: n}, (_, i) => (
        <g key={i} transform={`translate(${x + (w * (i + 0.5)) / n} ${y - 26 * s}) scale(${s})`}>
          {kind === "cabbage" ? (
            <g stroke={LINE} strokeWidth={2.6}>
              <path d="M 0 4 C -46 6 -48 -30 -28 -36 C -34 -4 -12 0 0 4 Z M 0 4 C 46 6 48 -30 28 -36 C 34 -4 12 0 0 4 Z" fill={g1} />
              <path d="M 0 4 C -34 2 -34 -46 0 -50 C 34 -46 34 2 0 4 Z" fill={g2} />
              <path d="M 0 2 V -42 M 0 -14 L -16 -30 M 0 -14 L 16 -30" fill="none" strokeWidth={1.8} opacity={0.5} />
            </g>
          ) : kind === "green" ? (
            <g stroke={LINE} strokeWidth={2.2}>{[-44, 44, -18, 18, 0].map((a) => <path key={a} d="M 0 4 C 13 -14 13 -38 0 -52 C -13 -38 -13 -14 0 4 Z" fill={Math.abs(a) > 20 ? g1 : g2} transform={`rotate(${a})`} />)}</g>
          ) : (
            <path d="M -8 4 L -18 -50 L -1 0 L -4 -64 L 5 0 L 20 -54 L 11 4 Z" fill={g1} stroke={LINE} strokeWidth={2.2} />
          )}
        </g>
      ))}
    </g>
  );
};

/* ───────────── objects ───────────── */

/** Big glazed jar (chum) with lid, coconut-shell ladle. ~190 px tall at s=1. */
export const BigJar: React.FC<At & {ladle?: boolean; lid?: boolean}> = ({x, y = BASE, s = 1, ladle, lid = true}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={72} ry={11} />
      <path d="M -44 2 C -78 -34 -88 -104 -56 -150 L -48 -164 H 48 L 56 -150 C 88 -104 78 -34 44 2 Z" fill={t("#8a4f30", "#7a4128", "#3a2820")} stroke={LINE} strokeWidth={4} />
      <path d="M 24 -160 C 62 -120 62 -44 28 0 L 44 2 C 78 -34 88 -104 56 -150 L 48 -164 Z" fill="#2a150b" opacity={0.32} />
      <path d="M -71 -96 Q 0 -78 71 -96 M -74 -74 Q 0 -56 74 -74" fill="none" stroke={t("#c98a52", "#ad6c3e", "#58402f")} strokeWidth={4} />
      <path d="M -58 -128 C -70 -96 -66 -60 -50 -34" fill="none" stroke="#fff0dc" strokeWidth={6} opacity={0.28} />
      <ellipse cx={0} cy={-164} rx={52} ry={12} fill={lid ? t("#c29a62", "#a67c48", "#4c4030") : t("#3f7f8e", "#5d5560", "#16293d")} stroke={LINE} strokeWidth={4} />
      {lid && <><path d="M -40 -166 H 40 M -30 -172 H 30" stroke={LINE} strokeWidth={2} opacity={0.35} /><Box x={-9} y={-184} w={18} h={13} fill={t("#8a6238", "#74502c", "#372c21")} r={4} sw={3} /></>}
      {ladle && <g><path d="M 12 -182 L 74 -214" stroke={LINE} strokeWidth={10} /><path d="M 12 -182 L 74 -214" stroke="#a87b46" strokeWidth={5} /><path d="M -22 -192 C -22 -170 16 -170 16 -188 Z" fill="#5a3b22" stroke={LINE} strokeWidth={3} /></g>}
    </G>
  );
};

/** Shallow round basket (thúng) with something in it. */
export const BasketOf: React.FC<At & {of?: "rice" | "veg" | "fruit" | "egg" | "fish" | "empty"; seed?: number}> = ({x, y = BASE, s = 1, of = "empty", seed = 1}) => {
  const t = useTone();
  const wv = t("#c79a58", "#ad7d42", "#4c3f2d");
  const dk = t("#8c6632", "#775128", "#2e261b");
  const day: Record<string, string[]> = {veg: ["#6fa54b", "#8cc062", "#4f8a3f"], fruit: ["#e79a35", "#d85a3c", "#f0c044"], egg: ["#f6eedd", "#ecdcc0", "#fbf6ea"], fish: ["#a9b8bf", "#8fa2ab", "#c0ccd1"]};
  const cols: Record<string, string[]> = t("d", "k", "n") === "n" ? {veg: ["#33573f", "#3f6a4c", "#294a38"], fruit: ["#7a5a35", "#6e3c33", "#7d6a3c"], egg: ["#8b8a88", "#7b7873", "#94928f"], fish: ["#4f5f6c", "#445360", "#5a6a78"]} : day;
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={66} ry={9} />
      {of === "rice" && <path d="M -62 -58 Q -30 -100 0 -102 Q 32 -100 62 -58 Z" fill={t("#ecd28a", "#d3ab62", "#6a5c40")} stroke={LINE} strokeWidth={3} />}
      {of !== "rice" && of !== "empty" && Array.from({length: 9}, (_, i) => {
        const row = i < 5 ? 0 : 1;
        const cx = row ? -36 + (i - 5) * 24 : -48 + i * 24;
        const c = cols[of][Math.floor(rnd(seed, `f${i}`) * 3)];
        return of === "fish" ? <path key={i} d={`M ${cx - 24} ${-62 - row * 13} q 20 -15 40 0 l 12 -9 v 18 l -12 -9 q -20 15 -40 0 Z`} fill={c} stroke={LINE} strokeWidth={2.2} />
          : of === "veg" ? <path key={i} d={`M ${cx} -54 C ${cx - 24} -78 ${cx - 10} ${-104 - row * 12} ${cx} ${-106 - row * 12} C ${cx + 14} ${-104 - row * 12} ${cx + 24} -78 ${cx} -54 Z`} fill={c} stroke={LINE} strokeWidth={2.4} />
          : <ellipse key={i} cx={cx} cy={-66 - row * 19} rx={of === "egg" ? 13 : 16} ry={of === "egg" ? 16 : 16} fill={c} stroke={LINE} strokeWidth={2.4} />;
      })}
      <path d="M -70 -60 C -66 -20 -50 2 -34 2 H 34 C 50 2 66 -20 70 -60 Z" fill={wv} stroke={LINE} strokeWidth={3.6} />
      <path d="M -62 -40 H 62 M -54 -20 H 54 M -44 -56 L -28 0 M -18 -56 L -10 0 M 18 -56 L 10 0 M 44 -56 L 28 0" stroke={dk} strokeWidth={2.4} opacity={0.65} />
      <rect x={-76} y={-68} width={152} height={13} rx={6} fill={t("#a97b3e", "#8f632f", "#3c3223")} stroke={LINE} strokeWidth={3.4} />
    </G>
  );
};

/** Flat winnowing tray (nia / mẹt) leaning or hung, face on. */
export const Tray: React.FC<At & {hang?: boolean}> = ({x, y = BASE, s = 1, hang}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      {hang && <circle cx={0} cy={-128} r={5} fill={LINE} />}
      <ellipse cx={0} cy={-62} rx={hang ? 62 : 54} ry={62} fill={t("#c79a58", "#ad7d42", "#4c3f2d")} stroke={LINE} strokeWidth={4} />
      <ellipse cx={0} cy={-62} rx={hang ? 51 : 44} ry={51} fill={t("#dfba7a", "#c4965a", "#5b4c37")} stroke={LINE} strokeWidth={2.2} />
      <path d="M -34 -96 L 34 -28 M -44 -76 L 20 -14 M -20 -108 L 44 -46 M 34 -96 L -34 -28 M 44 -76 L -20 -14 M 20 -108 L -44 -46" stroke={t("#a37639", "#8b6030", "#3c3224")} strokeWidth={2} opacity={0.6} />
    </G>
  );
};

/** Wall-hung conical hat. */
export const HungHat: React.FC<At> = ({x, y = 0, s = 1}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      <circle cx={0} cy={-6} r={5} fill={LINE} />
      <path d="M 0 0 L 66 76 Q 0 104 -66 76 Z" fill={t("#e8d6a2", "#cda96a", "#655a45")} stroke={LINE} strokeWidth={3.6} />
      <path d="M -17 22 Q 0 28 17 22 M -34 43 Q 0 54 34 43 M -50 62 Q 0 80 50 62" fill="none" stroke={t("#b4985c", "#96703f", "#40382b")} strokeWidth={2.2} />
      <path d="M -46 80 Q -30 130 0 134 Q 30 130 46 80" fill="none" stroke={t("#b85f76", "#9a4c58", "#50404c")} strokeWidth={4} />
    </G>
  );
};

/** String of corn cobs or garlic hung from a beam. */
export const HungString: React.FC<At & {of: "corn" | "garlic" | "chili"}> = ({x, y = 0, s = 1, of}) => {
  const t = useTone();
  const c = of === "corn" ? t("#e6b03a", "#c88d30", "#6a5530") : of === "garlic" ? t("#f1e8da", "#d8c0a4", "#6d6862") : t("#c9382c", "#a82d22", "#572926");
  return (
    <G x={x} y={y} s={s}>
      <line x1={0} y1={0} x2={0} y2={120} stroke={LINE} strokeWidth={3.4} />
      {[0, 1, 2, 3].map((i) => [-1, 1].map((d) => (
        <g key={`${i}${d}`} transform={`translate(${d * 3} ${26 + i * 27}) rotate(${-d * 30})`}>
          {of === "garlic" ? <path d="M 0 -4 C 15 4 14 24 0 26 C -14 24 -15 4 0 -4 Z" fill={c} stroke={LINE} strokeWidth={2.2} />
            : <path d={of === "corn" ? "M 0 -2 C 12 8 11 36 0 44 C -11 36 -12 8 0 -2 Z" : "M -4 -2 H 4 C 6 14 5 26 0 34 C -5 26 -6 14 -4 -2 Z"} fill={c} stroke={LINE} strokeWidth={2.2} />}
          {of === "corn" && <path d="M -5 12 H 5 M -6 20 H 6 M -5 28 H 5" stroke={LINE} strokeWidth={1.4} opacity={0.45} />}
        </g>
      )))}
    </G>
  );
};

/** Three-legged pot on a clay hearth with firewood. */
export const Hearth: React.FC<At & {frame: number; id: string; pot?: "black" | "pan"; lit?: boolean}> = ({x, y = BASE, s = 1, frame, id, pot = "black", lit = true}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      {lit && <Glow id={id} x={0} y={-40} r={190} color="#ff9a3c" opacity={0.42} />}
      <Shadow rx={92} ry={10} />
      <path d="M -84 -18 L -30 -8 L -32 4 L -88 -6 Z M 92 -20 L 28 -8 L 30 4 L 96 -8 Z M -72 4 L 6 -10 L 8 0 L -70 14 Z" fill={t("#86603c", "#6e4a2c", "#40302a")} stroke={LINE} strokeWidth={3} />
      {lit && <><Flame x={-18} y={0} s={0.9} frame={frame} phase={1} /><Flame x={18} y={0} s={0.86} frame={frame} phase={3} /><Flame x={0} y={2} s={1.1} frame={frame} phase={5} /></>}
      {[-52, 52].map((dx) => <path key={dx} d={`M ${dx - 17} 4 L ${dx - 13} -52 Q ${dx} -62 ${dx + 13} -52 L ${dx + 17} 4 Z`} fill={t("#a5684a", "#8c5238", "#4b3630")} stroke={LINE} strokeWidth={3.4} />)}
      {pot === "black" ? (
        <g>
          <path d="M -58 -106 C -72 -84 -58 -52 -34 -50 H 34 C 58 -52 72 -84 58 -106 Z" fill="#34302e" stroke={LINE} strokeWidth={4} />
          <path d="M -48 -98 C -56 -82 -48 -66 -34 -62" fill="none" stroke="#fff" strokeWidth={4} opacity={0.2} />
          <path d="M -62 -108 Q 0 -136 62 -108 Z" fill="#4a4441" stroke={LINE} strokeWidth={4} />
          <Box x={-10} y={-136} w={20} h={13} fill="#2a2624" r={5} sw={3} />
        </g>
      ) : (
        <g>
          <path d="M -72 -82 Q -50 -50 0 -50 Q 50 -50 72 -82 Z" fill="#3a3532" stroke={LINE} strokeWidth={4} />
          <path d="M 70 -80 L 118 -96" stroke={LINE} strokeWidth={13} /><path d="M 72 -81 L 116 -95" stroke="#7a5230" strokeWidth={6} />
        </g>
      )}
      {lit && <><Smoke x={-16} y={-138} frame={frame} h={130} sw={4} phase={x * 0.1} /><Smoke x={20} y={-138} frame={frame} h={110} sw={3.4} phase={2 + x * 0.1} /></>}
    </G>
  );
};

/** Stack of firewood. (x, y) = left foot */
export const FirewoodStack: React.FC<At & {cols?: number; rows?: number}> = ({x, y = BASE, s = 1, cols = 6, rows = 4}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={cols * 20} cx={cols * 19} ry={8} />
      {Array.from({length: rows}, (_, r) => Array.from({length: cols - (r % 2)}, (_, i) => (
        <g key={`${r}${i}`}>
          <circle cx={20 + i * 38 + (r % 2 ? 19 : 0)} cy={-19 - r * 32} r={19} fill={(i + r) % 3 ? t("#b98a56", "#9f6e40", "#4a3b2d") : t("#a77645", "#8d5d34", "#40332a")} stroke={LINE} strokeWidth={3.4} />
          <circle cx={20 + i * 38 + (r % 2 ? 19 : 0)} cy={-19 - r * 32} r={10} fill="none" stroke={LINE} strokeWidth={1.8} opacity={0.45} />
          <circle cx={20 + i * 38 + (r % 2 ? 19 : 0)} cy={-19 - r * 32} r={3.5} fill={LINE} opacity={0.5} />
        </g>
      )))}
    </G>
  );
};

/** Bamboo day-bed (chõng tre). (x, y) = left foot */
export const BambooBed: React.FC<At & {w?: number; mat?: boolean}> = ({x, y = BASE, s = 1, w = 430, mat}) => {
  const t = useTone();
  const c = t("#c9a45c", "#ad8344", "#4e442f");
  const d = t("#96733a", "#7f5b2c", "#352d20");
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={w / 2 + 10} cx={w / 2} ry={9} />
      {[14, w * 0.5, w - 14].map((dx) => <g key={dx}><Box x={dx - 9} y={-104} w={18} h={106} fill={d} r={5} sw={3.4} /><line x1={dx - 9} y1={-46} x2={dx + 9} y2={-46} stroke={LINE} strokeWidth={2.4} /></g>)}
      <Box x={6} y={-54} w={w - 12} h={13} fill={d} r={5} sw={3} />
      <Box x={-8} y={-126} w={w + 16} h={30} fill={c} r={9} />
      {Array.from({length: Math.floor(w / 24)}, (_, i) => <line key={i} x1={8 + i * 24} y1={-124} x2={8 + i * 24} y2={-98} stroke={LINE} strokeWidth={2.2} opacity={0.5} />)}
      {mat && <path d={`M 20 -132 H ${w - 20} L ${w - 14} -122 H 14 Z`} fill={t("#d9b66a", "#bd9150", "#5a4c36")} stroke={LINE} strokeWidth={2.8} />}
    </G>
  );
};

/** Wooden bed with a mosquito net tied up. (x, y) = left foot */
export const NetBed: React.FC<At & {w?: number; blanket: string; net?: boolean; old?: boolean; frame: number}> = ({x, y = BASE, s = 1, w = 560, blanket, net = true, old, frame}) => {
  const t = useTone();
  const wood = t("#7d5233", "#6a4128", "#38291f");
  const hi = t("#97653f", "#805031", "#46342a");
  const cloth = t("#f3efe2", "#e4c9a4", "#8f95a4");
  const sw = Math.sin(frame / 40) * 4;
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={w / 2 + 14} cx={w / 2} ry={10} />
      {net && (
        <g>
          <path d={`M 6 -470 Q ${w / 2} -436 ${w - 6} -470 V -432 Q ${w / 2} -398 6 -432 Z`} fill={cloth} fillOpacity={0.75} stroke={LINE} strokeWidth={2.6} />
          {[0, 1].map((d) => {
            const o = d ? w - 6 : 6;
            const k = d ? -1 : 1;
            return <path key={d} d={`M ${o} -436 C ${o + k * 92} -410 ${o + k * 66} -300 ${o + k * 16} -262 C ${o + k * 52} -220 ${o + k * (58 + sw)} -170 ${o + k * 44} -122 H ${o} Z`} fill={cloth} fillOpacity={0.72} stroke={LINE} strokeWidth={2.6} />;
          })}
          {[0, 1].map((d) => <path key={d} d={`M ${d ? w - 24 : 24} -268 q ${d ? -14 : 14} 10 0 18`} fill="none" stroke={t("#b85a50", "#a04a40", "#5a4048")} strokeWidth={6} />)}
        </g>
      )}
      {/* posts + headboard */}
      <Box x={0} y={-240} w={96} h={126} fill={hi} r={8} />
      {[24, 48, 72].map((dx) => <line key={dx} x1={dx} y1={-228} x2={dx} y2={-128} stroke={LINE} strokeWidth={3} opacity={0.45} />)}
      {[0, w].map((dx) => <Box key={dx} x={dx - 13} y={net ? -480 : dx ? -190 : -256} w={26} h={net ? 482 : dx ? 192 : 258} fill={wood} r={5} />)}
      {/* bedding */}
      <path d={`M 12 -150 H ${w - 12} V -98 H 12 Z`} fill={old ? t("#dcbb74", "#bf9656", "#5c4e39") : t("#e7e3d8", "#d8bd9c", "#626878")} stroke={LINE} strokeWidth={3.4} />
      <path d="M 26 -150 C 20 -186 40 -192 74 -190 C 122 -192 146 -188 142 -150 Z" fill={t("#faf6ea", "#ead2b0", "#8b91a0")} stroke={LINE} strokeWidth={3.4} />
      <path d="M 44 -168 Q 80 -176 122 -166" fill="none" stroke={LINE} strokeWidth={2} opacity={0.3} />
      <path d={`M 196 -150 C 210 -176 250 -170 284 -172 H ${w - 44} Q ${w - 16} -172 ${w - 14} -146 V -104 H 188 Q 180 -130 196 -150 Z`} fill={blanket} stroke={LINE} strokeWidth={3.4} />
      <path d={`M 232 -168 Q 220 -134 226 -106 M ${w * 0.62} -170 Q ${w * 0.6} -136 ${w * 0.62} -106 M ${w * 0.82} -170 Q ${w * 0.84} -136 ${w * 0.82} -106`} fill="none" stroke={LINE} strokeWidth={2.2} opacity={0.35} />
      <Box x={-4} y={-102} w={w + 8} h={40} fill={hi} r={4} />
      <line x1={16} y1={-82} x2={w - 16} y2={-82} stroke={LINE} strokeWidth={2.4} opacity={0.4} />
    </G>
  );
};

/** Thermos + teapot + cups set, ~200 px wide. */
export const TeaSet: React.FC<At & {thermos?: boolean}> = ({x, y = BASE, s = 1, thermos: hot}) => {
  const t = useTone();
  const thermos = hot && React.useContext(SceneCtx).era !== "xua";
  const c = t("#f4f0e6", "#e2caa8", "#8a8f9c");
  return (
    <G x={x} y={y} s={s}>
      <ellipse cx={0} cy={-3} rx={84} ry={8} fill={t("#8c5a38", "#744629", "#3a2a22")} stroke={LINE} strokeWidth={3} />
      <path d="M -36 -8 C -58 -26 -50 -56 -26 -58 H 12 C 36 -56 44 -26 22 -8 Z" fill={c} stroke={LINE} strokeWidth={3.2} />
      <path d="M 30 -34 Q 48 -36 54 -56 L 46 -58 Q 42 -46 28 -46 Z" fill={c} stroke={LINE} strokeWidth={2.8} />
      <path d="M -44 -48 C -70 -52 -70 -16 -42 -18" fill="none" stroke={LINE} strokeWidth={8} /><path d="M -44 -48 C -70 -52 -70 -16 -42 -18" fill="none" stroke={c} strokeWidth={3.4} />
      <path d="M -26 -58 Q -7 -72 12 -58 Z" fill={c} stroke={LINE} strokeWidth={2.8} /><circle cx={-7} cy={-70} r={5} fill={c} stroke={LINE} strokeWidth={2.4} />
      <path d="M -26 -36 q 9 -10 18 0 q 9 -10 18 0" fill="none" stroke="#3a62a0" strokeWidth={3} />
      {[54, 76].map((dx) => <path key={dx} d={`M ${dx - 11} -26 H ${dx + 11} L ${dx + 7} -6 H ${dx - 7} Z`} fill={c} stroke={LINE} strokeWidth={2.6} />)}
      {thermos && (
        <g transform="translate(-112 0)">
          <Box x={-24} y={-118} w={48} h={120} fill={t("#c23f38", "#a5322b", "#57302f")} r={8} sw={3.4} />
          <path d="M -24 -96 H 24 M -24 -22 H 24" stroke="#e9dfc8" strokeWidth={4} opacity={0.8} />
          <path d="M 0 -80 q 13 10 0 24 q -13 -14 0 -24 Z M -10 -52 q 10 -2 10 12 M 10 -52 q -10 -2 -10 12" fill="#f5cf62" stroke="#f5cf62" strokeWidth={2} />
          <Box x={-17} y={-142} w={34} h={26} fill={t("#d9d6cd", "#c2ab90", "#747882")} r={6} sw={3} />
        </g>
      )}
    </G>
  );
};

export const Stool: React.FC<At & {c?: string}> = ({x, y = BASE, s = 1, c}) => {
  const t = useTone();
  const f = c ?? t("#8f6239", "#7a4d2b", "#40301f");
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={46} ry={7} />
      <path d="M -34 -60 L -42 2 H -28 L -22 -60 Z M 34 -60 L 42 2 H 28 L 22 -60 Z" fill={f} stroke={LINE} strokeWidth={3.2} />
      <Box x={-34} y={-32} w={68} h={9} fill={f} r={2} sw={2.8} />
      <Box x={-46} y={-76} w={92} h={18} fill={f} r={6} sw={3.4} />
    </G>
  );
};

/** Long bench of the main room (trường kỷ), carved back. (x, y) = left foot */
export const LongBench: React.FC<At & {w?: number}> = ({x, y = BASE, s = 1, w = 430}) => {
  const t = useTone();
  const c = t("#8a5532", "#744226", "#3c2a20");
  const d = t("#6b3e24", "#59301a", "#2c1f18");
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={w / 2 + 14} cx={w / 2} ry={9} />
      <path d={`M 0 -236 Q ${w / 2} -266 ${w} -236 V -206 H 0 Z`} fill={c} stroke={LINE} strokeWidth={4} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${22 + (i * (w - 52)) / 8} -206 q 11 40 0 84 h 10 q 11 -44 0 -84 Z`} fill={c} stroke={LINE} strokeWidth={2.8} />)}
      {[0, 1].map((k) => <path key={k} d={k ? `M ${w} -236 V -100 M ${w + 4} -168 H ${w - 44} M ${w - 34} -168 V -106` : "M 0 -236 V -100 M -4 -168 H 44 M 34 -168 V -106"} stroke={LINE} strokeWidth={17} />)}
      {[0, 1].map((k) => <path key={k} d={k ? `M ${w} -236 V -100 M ${w + 4} -168 H ${w - 44} M ${w - 34} -168 V -106` : "M 0 -236 V -100 M -4 -168 H 44 M 34 -168 V -106"} stroke={d} strokeWidth={10} />)}
      <Box x={-12} y={-122} w={w + 24} h={26} fill={c} r={6} />
      <path d={`M 6 -96 H ${w - 6} V -76 Q ${w * 0.75} -92 ${w / 2} -70 Q ${w * 0.25} -92 6 -76 Z`} fill={d} stroke={LINE} strokeWidth={3} />
      {[6, w - 30].map((dx) => <path key={dx} d={`M ${dx} -96 h 24 l -4 98 h -16 Z`} fill={c} stroke={LINE} strokeWidth={3.4} />)}
    </G>
  );
};

/** Low cabinet with glass doors, plates inside. (x, y) = left foot */
export const Buffet: React.FC<At & {w?: number; h?: number}> = ({x, y = BASE, s = 1, w = 330, h = 200}) => {
  const t = useTone();
  const c = t("#8b5836", "#744429", "#3d2b22");
  const hi = t("#a56c44", "#8c5534", "#4b372b");
  const third = w / 3;
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={w / 2 + 10} cx={w / 2} ry={9} />
      {[10, w - 32].map((dx) => <Box key={dx} x={dx} y={-24} w={22} h={26} fill={c} sw={3} r={2} />)}
      <Box x={0} y={-h} w={w} h={h - 18} fill={c} r={4} />
      <Box x={-12} y={-h - 14} w={w + 24} h={20} fill={hi} r={5} />
      <Box x={14} y={-h + 18} w={third * 1.9 - 20} h={h - 56} fill={t("#cfe0df", "#c9a888", "#37414f")} r={3} sw={3} />
      <line x1={14 + third * 0.95 - 10} y1={-h + 18} x2={14 + third * 0.95 - 10} y2={-38} stroke={LINE} strokeWidth={7} />
      <line x1={14} y1={-h / 2 - 6} x2={third * 1.9 - 6} y2={-h / 2 - 6} stroke={LINE} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={40 + i * (third * 0.46)} cy={-h / 2 - 26} rx={16} ry={17} fill={t("#f6f2e8", "#e6cfb0", "#8c919d")} stroke={LINE} strokeWidth={2.4} />)}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${26 + i * (third * 0.46)} -62 h 28 l -7 22 h -14 Z`} fill={i % 2 ? t("#7fa8c0", "#8d8a88", "#4a5a6c") : t("#f6f2e8", "#e6cfb0", "#8c919d")} stroke={LINE} strokeWidth={2.4} />)}
      {[0, 1].map((r) => <g key={r}><Box x={third * 1.95} y={-h + 18 + r * ((h - 52) / 2)} w={third * 1.05 - 16} h={(h - 60) / 2} fill={hi} r={3} sw={3} /><circle cx={third * 1.95 + (third * 1.05 - 16) / 2} cy={-h + 18 + (r + 0.45) * ((h - 52) / 2)} r={5.5} fill="#d8b25a" stroke={LINE} strokeWidth={2.2} /></g>)}
    </G>
  );
};

/** Tube television with a crochet cloth (cu) or flat screen (nay). */
export const Tv: React.FC<At & {flat?: boolean}> = ({x, y = BASE, s = 1, flat}) => {
  const t = useTone();
  if (React.useContext(SceneCtx).era === "xua") return null;
  return (
    <G x={x} y={y} s={s}>
      {flat ? (
        <g><path d="M -44 0 L -30 -14 H 30 L 44 0 Z" fill="#33363b" stroke={LINE} strokeWidth={3} /><Box x={-120} y={-152} w={240} h={140} fill="#1f2329" r={6} /><path d="M -106 -138 H -10 L -76 -26 H -106 Z" fill="#fff" opacity={0.08} /></g>
      ) : (
        <g>
          <Box x={-84} y={-132} w={168} h={130} fill={t("#7a5a44", "#66452f", "#372a24")} r={12} />
          <Box x={-70} y={-118} w={108} h={98} fill="#3c4a48" r={18} sw={3} />
          <path d="M -58 -100 q 20 -12 44 -8" fill="none" stroke="#fff" strokeWidth={5} opacity={0.35} />
          <circle cx={62} cy={-98} r={9} fill="#d9cfb8" stroke={LINE} strokeWidth={2.4} /><circle cx={62} cy={-72} r={9} fill="#d9cfb8" stroke={LINE} strokeWidth={2.4} />
          <path d="M 52 -50 H 72 M 52 -40 H 72 M 52 -30 H 72" stroke={LINE} strokeWidth={3} />
          <path d="M -88 -132 H 88 L 78 -114 L 62 -126 L 46 -110 L 30 -126 L 14 -110 L -2 -126 L -18 -110 L -34 -126 L -50 -110 L -66 -126 L -78 -112 Z" fill={t("#f5f0e2", "#e4cba4", "#8c8f9b")} stroke={LINE} strokeWidth={2.4} />
          <path d="M -4 -134 L -40 -192 M 4 -134 L 44 -196" stroke={LINE} strokeWidth={4} /><circle cx={-40} cy={-193} r={4} fill={LINE} /><circle cx={44} cy={-197} r={4} fill={LINE} />
        </g>
      )}
    </G>
  );
};

/** Framed family photo, portrait, painting or certificate. (x, y) = middle top */
export const WallFrame: React.FC<At & {kind: PictureKind; w?: number; h?: number}> = ({x, y = 0, s = 1, kind, w = 120, h = 90}) => {
  const t = useTone();
  const {era, time, seed = 0} = React.useContext(SceneCtx);
  if (era === "xua" && kind !== "landscape") return null;
  return (
    <G x={x} y={y} s={s}>
      <path d={`M ${-w * 0.22} 0 L 0 -20 L ${w * 0.22} 0`} fill="none" stroke={LINE} strokeWidth={2.4} /><circle cx={0} cy={-21} r={4} fill={LINE} />
      <rect x={-w / 2 + 5} y={6} width={w} height={h} rx={3} fill="#1a120c" opacity={0.2} />
      <Box x={-w / 2} y={0} w={w} h={h} fill={kind === "paper" ? t("#c9a04a", "#ad8038", "#5c4b34") : t("#6e4427", "#5c361d", "#33251c")} r={3} sw={3.4} />
      <path d={`M ${-w / 2 + 3.5} ${h - 4} V 3.500 H ${w / 2 - 4}`} fill="none" stroke="#fff" strokeWidth={1.8} opacity={0.28} />
      <Picture kind={kind} x={-w / 2 + 9} y={9} w={w - 18} h={h - 18} pick={seed + Math.round(x / 10)} time={time} old={era === "xua"} />
      <rect x={-w / 2 + 9} y={9} width={w - 18} height={h - 18} rx={1} fill="none" stroke={LINE} strokeWidth={2} />
    </G>
  );
};

/** Old bicycle leaning on its stand; ~300 px long. */
export const Bicycle: React.FC<At & {c?: string; flip?: boolean; basket?: boolean}> = ({x, y = BASE, s = 1, c, flip, basket}) => {
  const t = useTone();
  const f = c ?? t("#3f6f8f", "#3f5566", "#263a4a");
  const W: React.FC<{cx: number}> = ({cx}) => (
    <g>
      <circle cx={cx} cy={-62} r={60} fill="none" stroke={LINE} strokeWidth={10} /><circle cx={cx} cy={-62} r={54} fill="none" stroke={t("#c9c4ba", "#a99480", "#5b6068")} strokeWidth={3.4} />
      {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI; return <line key={i} x1={cx - Math.cos(a) * 53} y1={-62 - Math.sin(a) * 53} x2={cx + Math.cos(a) * 53} y2={-62 + Math.sin(a) * 53} stroke={LINE} strokeWidth={1.5} opacity={0.6} />; })}
      <circle cx={cx} cy={-62} r={7} fill="#8a8a88" stroke={LINE} strokeWidth={2.4} />
    </g>
  );
  const frameD = "M -95 -62 L -28 -62 L 62 -150 M -28 -62 L -52 -152 L 58 -146 M -95 -62 L -48 -140 M 95 -62 L 60 -164";
  return (
    <G x={x} y={y} s={s} flip={flip}>
      <Shadow rx={160} ry={8} />
      <W cx={-95} /><W cx={95} />
      <path d={frameD} fill="none" stroke={LINE} strokeWidth={13} /><path d={frameD} fill="none" stroke={f} strokeWidth={7} />
      <path d="M -52 -152 L -57 -172" stroke={LINE} strokeWidth={7} /><path d="M -84 -178 Q -58 -190 -30 -176 Q -44 -166 -84 -168 Z" fill="#4a3022" stroke={LINE} strokeWidth={3} />
      <path d="M 60 -164 L 55 -190 Q 34 -200 24 -186" fill="none" stroke={LINE} strokeWidth={7} />
      <circle cx={-28} cy={-62} r={17} fill="none" stroke={LINE} strokeWidth={5} /><path d="M -28 -62 L -16 -36 M -26 -34 H -6" stroke={LINE} strokeWidth={5} />
      <path d="M -132 -130 H -62 M -122 -130 L -98 -66" stroke={LINE} strokeWidth={6} />
      {basket && <path d="M 66 -176 H 122 L 112 -128 H 76 Z" fill={t("#c79a58", "#ad7d42", "#4c3f2d")} stroke={LINE} strokeWidth={3.4} />}
    </G>
  );
};

/** Garment on a line: shirt, trousers, towel or a bà ba top. Hung by its top edge at (0,0). */
export const Laundry: React.FC<At & {kind: "shirt" | "pants" | "towel" | "baba"; c: string; frame: number}> = ({x, y = 0, s = 1, kind, c, frame}) => {
  const a = Math.sin(frame / 25 + x) * 3;
  const d = kind === "pants" ? "M -40 0 H 40 L 46 150 H 10 L 0 44 L -10 150 H -46 Z" : kind === "towel" ? "M -40 0 H 40 V 128 H -40 Z" : kind === "baba" ? "M -46 0 Q 0 18 46 0 L 112 22 L 106 52 L 50 44 L 56 130 Q 0 138 -56 130 L -50 44 L -106 52 L -112 22 Z" : "M -44 0 Q 0 16 44 0 L 88 34 L 66 62 L 46 48 L 48 128 H -48 L -46 48 L -66 62 L -88 34 Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={d} fill={c} stroke={LINE} strokeWidth={3.4} />
      {kind === "towel" && <path d="M -40 26 H 40 M -40 100 H 40 M -40 110 H 40" stroke={LINE} strokeWidth={2.4} opacity={0.4} />}
      {(kind === "baba" || kind === "shirt") && <><line x1={0} y1={9} x2={0} y2={130} stroke={LINE} strokeWidth={2.4} opacity={0.65} />{[34, 62, 90].map((v) => <circle key={v} cx={5} cy={v} r={3} fill="#efe4c8" stroke={LINE} strokeWidth={1.2} />)}</>}
      {kind === "pants" && <path d="M -40 13 H 40" stroke={LINE} strokeWidth={2.2} opacity={0.5} />}
      {[-34, 34].map((v) => <rect key={v} x={v - 4} y={-9} width={8} height={18} rx={2} fill="#d9b46a" stroke={LINE} strokeWidth={1.8} />)}
    </g>
  );
};

/** Bamboo poles with a line of washing between x0 and x1. */
export const ClothesLine: React.FC<{x0: number; x1: number; y: number; foot: number; items: {k: "shirt" | "pants" | "towel" | "baba"; c: string}[]; frame: number; s?: number}> = ({x0, x1, y, foot, items, frame, s = 1}) => {
  const t = useTone();
  const sag = 26;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {[x0, x1].map((px) => <g key={px}><ellipse cx={px} cy={foot + 2} rx={26} ry={6} fill="#1a120c" opacity={0.25} /><path d={`M ${px} ${foot} L ${px} ${y - 20}`} stroke={LINE} strokeWidth={17} /><path d={`M ${px} ${foot} L ${px} ${y - 20}`} stroke={t("#b89150", "#9c733c", "#463b2a")} strokeWidth={10} />{[0.25, 0.5, 0.75].map((k) => <line key={k} x1={px - 7} y1={foot + (y - foot) * k} x2={px + 7} y2={foot + (y - foot) * k} stroke={LINE} strokeWidth={2.6} />)}</g>)}
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`} fill="none" stroke={LINE} strokeWidth={4} />
      {items.map((it, i) => {
        const k = (i + 0.5) / items.length;
        return <Laundry key={i} x={x0 + (x1 - x0) * k} y={y + sag * 4 * k * (1 - k)} kind={it.k} c={it.c} frame={frame} s={s} />;
      })}
    </g>
  );
};

/** Round brick well with a pulley frame and bucket. */
export const BrickWell: React.FC<At & {frame: number; roof?: boolean}> = ({x, y = BASE, s = 1, frame, roof}) => {
  const t = useTone();
  const b = t("#b0674a", "#965238", "#45332e");
  const wood = t("#7a5233", "#664026", "#36281e");
  const sw = Math.sin(frame / 34) * 2;
  return (
    <G x={x} y={y} s={s}>
      <ellipse cx={0} cy={2} rx={186} ry={26} fill={t("#a9a294", "#8f7c68", "#3f3e40")} stroke={LINE} strokeWidth={3.4} />
      <ellipse cx={0} cy={-132} rx={122} ry={26} fill="#1d1a18" stroke={LINE} strokeWidth={4} />
      {[-1, 1].map((d) => <g key={d}><path d={`M ${d * 104} -120 V -372`} stroke={LINE} strokeWidth={21} /><path d={`M ${d * 104} -120 V -372`} stroke={wood} strokeWidth={13} /></g>)}
      <path d="M -122 -336 H 122" stroke={LINE} strokeWidth={21} /><path d="M -122 -336 H 122" stroke={t("#96683f", "#7f5230", "#443326")} strokeWidth={13} />
      <path d="M -26 -336 H 26" stroke="#c9aa72" strokeWidth={17} strokeDasharray="4 3" />
      <g transform={`rotate(${sw} 0 -336)`}><line x1={0} y1={-326} x2={0} y2={-222} stroke={LINE} strokeWidth={4} /><path d="M -26 -204 Q 0 -240 26 -204" fill="none" stroke={LINE} strokeWidth={4} /><path d="M -30 -204 H 30 L 23 -150 H -23 Z" fill={t("#9b9d9c", "#87786c", "#4c525a")} stroke={LINE} strokeWidth={3.4} /></g>
      <path d="M -122 -132 C -122 -98 122 -98 122 -132 V -14 C 122 22 -122 22 -122 -14 Z" fill={b} stroke={LINE} strokeWidth={4} />
      {[-94, -62, -30].map((yy, r) => <path key={yy} d={`M -122 ${yy - 6} C -122 ${yy + 30} 122 ${yy + 30} 122 ${yy - 6}`} fill="none" stroke={LINE} strokeWidth={2.4} opacity={0.5} />)}
      {[-94, -48, 0, 48, 94].map((dx, i) => <path key={dx} d={`M ${dx} ${-108 + Math.cos(dx / 80) * 8} v 28 M ${dx + (i % 2 ? 18 : -18)} ${-74 + Math.cos(dx / 80) * 8} v 28 M ${dx} ${-42 + Math.cos(dx / 80) * 8} v 28`} stroke={LINE} strokeWidth={2.2} opacity={0.42} />)}
      <path d="M -120 -26 q 18 -22 40 -8 q 20 -14 34 10 q -40 12 -72 4 Z" fill={t("#7b9a56", "#6d7a40", "#2a4437")} opacity={0.8} />
      {roof && <ThatchRoof x1={-190} x2={190} t1={-70} t2={70} yt={-476} yb={-362} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={3} />}
    </G>
  );
};

/** Wooden sampan seen from the side, ~420 px long. */
export const Sampan: React.FC<At & {frame: number; canopy?: boolean; flip?: boolean}> = ({x, y = BASE, s = 1, frame, canopy, flip}) => {
  const t = useTone();
  const bob = Math.sin(frame / 32 + x) * 4;
  const w = t("#7b5334", "#66402a", "#32271f");
  return (
    <G x={x} y={y + bob} s={s} flip={flip}>
      <ellipse cx={0} cy={6} rx={200} ry={12} fill="#0b1d25" opacity={0.3} />
      {canopy && <g><path d="M -92 -44 C -96 -148 84 -148 86 -44 Z" fill={t("#b78f52", "#9b703a", "#41372a")} stroke={LINE} strokeWidth={4} /><path d="M -60 -44 C -62 -130 -30 -130 -28 -44 M 4 -44 C 4 -132 40 -128 46 -44" fill="none" stroke={LINE} strokeWidth={2.6} opacity={0.5} /><path d="M 86 -44 C 84 -120 60 -124 46 -122 C 66 -108 66 -70 64 -44 Z" fill="#2a1d14" opacity={0.75} /></g>}
      <path d="M -224 -66 Q -160 -34 0 -34 Q 160 -34 230 -72 Q 200 6 130 10 H -130 Q -196 6 -224 -66 Z" fill={w} stroke={LINE} strokeWidth={4} />
      <path d="M -206 -40 Q -140 -12 0 -12 Q 150 -12 210 -46" fill="none" stroke={t("#a9784c", "#8d5c38", "#4a392c")} strokeWidth={6} />
      <path d="M 150 -64 L 236 -190" stroke={LINE} strokeWidth={11} /><path d="M 150 -64 L 236 -190" stroke="#a97f4a" strokeWidth={5} />
    </G>
  );
};

/** Pots of simple garden flowers in a row. */
export const FlowerPot: React.FC<At & {c?: string}> = ({x, y = BASE, s = 1, c = "#e8b93e"}) => {
  const t = useTone();
  const fl = t(c, c, "#6e6a72");
  return (
    <G x={x} y={y} s={s}>
      <Shadow rx={36} ry={6} />
      <path d="M -52 -58 C -70 -88 -48 -120 -22 -112 C -10 -138 24 -134 28 -110 C 56 -116 70 -84 50 -58 Z" fill={t("#4f8a45", "#58743a", "#23463a")} stroke={LINE} strokeWidth={3.2} />
      {[[-38, -86], [-14, -110], [16, -92], [40, -84], [-10, -76], [26, -116]].map(([cx, cy], i) => <g key={i}><circle cx={cx} cy={cy} r={10} fill={fl} stroke={LINE} strokeWidth={2} /><circle cx={cx} cy={cy} r={3.4} fill={LINE} opacity={0.5} /></g>)}
      <path d="M -34 -60 H 34 L 26 0 H -26 Z" fill={t("#b5603c", "#9c5236", "#5a3528")} stroke={LINE} strokeWidth={3.4} /><Box x={-40} y={-70} w={80} h={16} fill={t("#c8714a", "#ad5e3e", "#6a4030")} r={3} sw={3.2} />
    </G>
  );
};

/** Straw broom + shoulder pole leaning on a wall. */
export const Broom: React.FC<At> = ({x, y = BASE, s = 1}) => {
  const t = useTone();
  return (
    <G x={x} y={y} s={s}>
      <path d="M 0 -86 L 24 -262" stroke={LINE} strokeWidth={11} /><path d="M 0 -86 L 24 -262" stroke={t("#b08648", "#946a36", "#443827")} strokeWidth={5} />
      <path d="M -6 -92 L 10 -90 L 18 0 L -34 0 Z" fill={t("#d2ac62", "#b58846", "#584a34")} stroke={LINE} strokeWidth={3.2} /><path d="M 0 -84 L -20 -4 M 4 -84 L -4 -4 M 8 -84 L 10 -4 M -8 -66 H 14" stroke={LINE} strokeWidth={2} opacity={0.5} />
    </G>
  );
};
