/** Drawing primitives shared by the sets: flat shapes with a soft dark outline, the look of a paper cut-out theatre. */
import React from "react";
import {random} from "remotion";

export const LINE = "#241a16";
/** Where the back wall (indoors) or the middle ground (outdoors) meets the floor. Feet stand lower, at DRAWN_FEET. */
export const BASE = 826;

export const rnd = (seed: number, k: string) => random(`${seed}-${k}`);
export const pick = <T,>(seed: number, k: string, list: readonly T[]): T => list[Math.floor(rnd(seed, k) * list.length) % list.length];

type BoxProps = {x: number; y: number; w: number; h: number; fill: string; r?: number; sw?: number; stroke?: string; opacity?: number};
export const Box: React.FC<BoxProps> = ({x, y, w, h, fill, r = 6, sw = 4, stroke = LINE, opacity}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={sw ? stroke : "none"} strokeWidth={sw} opacity={opacity} />
);
export const Path: React.FC<{d: string; fill?: string; sw?: number; stroke?: string; opacity?: number}> = ({d, fill = "none", sw = 4, stroke = LINE, opacity}) => (
  <path d={d} fill={fill} stroke={sw ? stroke : "none"} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />
);

/** Soft round light. */
export const Glow: React.FC<{id: string; x: number; y: number; r: number; color?: string; opacity?: number}> = ({id, x, y, r, color = "#ffd38a", opacity = 0.5}) => (
  <>
    <radialGradient id={id}>
      <stop offset="0%" stopColor={color} stopOpacity={opacity} />
      <stop offset="55%" stopColor={color} stopOpacity={opacity * 0.35} />
      <stop offset="100%" stopColor={color} stopOpacity={0} />
    </radialGradient>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>
);

export const Smoke: React.FC<{x: number; y: number; frame: number; h?: number; phase?: number; color?: string; sw?: number}> = ({x, y, frame, h = 115, phase = 0, color = "#e8e2d8", sw = 2.8}) => {
  const w = (k: number) => Math.sin(frame / 19 + phase + k * 2.1) * 10 * k;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M ${x} ${y} C ${x + w(0.45)} ${y - h * 0.3}, ${x - w(0.85)} ${y - h * 0.62}, ${x + w(1.4)} ${y - h}`} stroke={color} strokeWidth={sw} opacity={0.42} />
      <path d={`M ${x} ${y - 4} C ${x - w(0.35)} ${y - h * 0.36}, ${x + w(0.95)} ${y - h * 0.68}, ${x - w(0.7)} ${y - h * 0.92}`} stroke={color} strokeWidth={sw * 0.65} opacity={0.22} />
    </g>
  );
};

export const Flame: React.FC<{x: number; y: number; s?: number; frame: number; phase?: number}> = ({x, y, s = 1, frame, phase = 0}) => {
  const k = 1 + 0.1 * Math.sin(frame / 3.4 + phase) + 0.05 * Math.sin(frame / 2.1 + phase * 2);
  const lean = Math.sin(frame / 5.2 + phase) * 2.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M ${lean} ${-44 * k} C 16 ${-20 * k}, 15 -2, 0 2 C -15 -2, -16 ${-20 * k}, ${lean} ${-44 * k} Z`} fill="#ff841f" />
      <path d={`M ${lean * 0.65} ${-30 * k} C 10 ${-14 * k}, 9 -1, 0 1 C -9 -1, -10 ${-14 * k}, ${lean * 0.65} ${-30 * k} Z`} fill="#ffd154" />
      <path d={`M ${lean * 0.35} ${-16 * k} C 4.5 -7, 4.5 -1, 0 0 C -4.5 -1, -4.5 -7, ${lean * 0.35} ${-16 * k} Z`} fill="#fff8d6" />
    </g>
  );
};

/** Traditional brass candlestick + red altar wax candle with wax drip & layered flame. Anchor (x, y) = base center. */
export const Candle: React.FC<{x: number; y: number; frame: number; id: string; s?: number}> = ({x, y, frame, id, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow id={id} x={0} y={-86} r={88} color="#ffb84d" opacity={0.48} />
    {/* Turned brass lotus candlestick holder (chân nến đồng) */}
    <path d="M -18 0 L -13 -8 H 13 L 18 0 Z" fill="#9c732a" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
    <rect x={-4.5} y={-22} width={9} height={15} rx={2} fill="#b88b36" stroke={LINE} strokeWidth={2.2} />
    <path d="M -14 -24 Q 0 -17 14 -24 L 11 -20 H -11 Z" fill="#d4a648" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
    {/* Red altar wax pillar with wax drips */}
    <rect x={-7.5} y={-68} width={15} height={46} rx={2.5} fill="#b92d26" stroke={LINE} strokeWidth={2.4} />
    <path d="M -6 -66 Q -2 -62 -3 -52 M 4 -66 Q 6 -60 5 -56" fill="none" stroke="#e05248" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
    <line x1={0} y1={-68} x2={0} y2={-74} stroke="#1f1714" strokeWidth={2} strokeLinecap="round" />
    <Flame x={0} y={-73} s={0.46} frame={frame} phase={x} />
  </g>
);

/**
 * Authentic Vietnamese kerosene oil lamp (Đèn dầu hột vịt / đèn hoa kỳ cổ):
 * Turned brass foot, translucent glass oil belly showing warm amber kerosene & coiled cotton wick,
 * brass burner collar + side thumb-wheel adjuster, curved glass chimney with crisp reflection & flickering flame.
 * Anchor (x, y) = base center, local height ~114px (-114..0).
 */
export const OilLamp: React.FC<{x: number; y: number; frame: number; id: string; s?: number; on?: boolean}> = ({x, y, frame, id, s = 1, on = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on && <Glow id={id} x={0} y={-74} r={105} color="#ffb94a" opacity={0.5} />}
    {/* Turned antique brass foot & stem */}
    <path d="M -22 0 Q -20 -8 -10 -10 H 10 Q 20 -8 22 0 Z" fill="#8f6726" stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M -9 -10 L -6 -19 H 6 L 9 -10 Z" fill="#b88935" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
    {/* Bulbous glass kerosene reservoir (bầu đựng dầu thủy tinh) */}
    <path d="M -11 -19 C -24 -22 -26 -42 -13 -50 H 13 C 26 -42 24 -22 11 -19 Z" fill="#dfeae6" fillOpacity={0.62} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
    {/* Warm amber kerosene oil level inside belly */}
    <path d="M -19 -33 Q 0 -30 19 -33 C 21 -25 16 -20 10 -20 H -10 C -16 -20 -21 -25 -19 -33 Z" fill="#d99a32" fillOpacity={0.78} />
    <ellipse cx={0} cy={-33} rx={18.5} ry={3} fill="#f2c45a" fillOpacity={0.7} />
    {/* Coiled white cotton wick dipping into the kerosene */}
    <path d="M 0 -50 C -3 -38 4 -30 -4 -22" fill="none" stroke="#f3ede0" strokeWidth={3.2} strokeLinecap="round" opacity={0.9} />
    {/* Subtle glass belly specular highlight */}
    <path d="M -16 -41 Q -18 -33 -14 -26" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    {/* Brass burner collar + side thumb-wheel wick knob (núm vặn bấc) */}
    <rect x={-13} y={-58} width={26} height={9} rx={2.5} fill="#c4953b" stroke={LINE} strokeWidth={2.4} />
    <path d="M -15 -58 H 15 L 12 -63 H -12 Z" fill="#a17528" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
    <line x1={13} y1={-53.5} x2={21} y2={-53.5} stroke={LINE} strokeWidth={2.4} />
    <circle cx={22} cy={-53.5} r={3.6} fill="#d9aa46" stroke={LINE} strokeWidth={2} />
    {/* Lit wick & warm flame inside chimney */}
    <rect x={-2.5} y={-67} width={5} height={5} rx={1} fill="#261c17" />
    {on && <Flame x={0} y={-66} s={0.44} frame={frame} phase={x * 0.7 + 1.3} />}
    {/* Authentic curved glass chimney (ống khói thủy tinh phình bụng thắt cổ) */}
    <path
      d="M -12 -62 C -21 -72 -18 -90 -10 -100 L -9 -114 H 9 L 10 -100 C 18 -90 21 -72 12 -62 Z"
      fill="#eaf4f7"
      fillOpacity={on ? 0.3 : 0.42}
      stroke={LINE}
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
    <ellipse cx={0} cy={-114} rx={9} ry={2.2} fill="#fff" fillOpacity={0.35} stroke={LINE} strokeWidth={1.8} />
    {/* Glass chimney vertical reflection arc */}
    <path d="M -11 -70 C -14 -79 -12 -89 -7 -97 L -6 -109" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.68} />
  </g>
);

/**
 * Authentic Vietnamese Bát Tràng blue-and-white porcelain incense bowl (Bát nhang men lam)
 * with flared rim, pedestal foot, cobalt-blue cloud/lotus motif, ash mound, and 3 realistic slender
 * incense sticks (red bamboo foot + warm sandalwood body + ash tip + glowing ember + delicate smoke).
 * Anchor (x, y) = bottom center of pedestal foot; local bowl width ~82px, stick tips ~y=-114.
 */
export const IncenseBowl: React.FC<{x: number; y: number; frame: number; s?: number; sticks?: 1 | 3 | 5}> = ({x, y, frame, s = 1, sticks = 3}) => {
  const offs = sticks === 1 ? [0] : sticks === 5 ? [-16, -8, 0, 8, 16] : [-12, 0, 12];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* Soft contact shadow under pedestal */}
      <ellipse cx={0} cy={1.5} rx={30} ry={4.5} fill="#000" opacity={0.22} />

      {/* Fine grey-tan incense ash mound inside bowl */}
      <ellipse cx={0} cy={-43} rx={34} ry={8.5} fill="#c8c2b4" stroke={LINE} strokeWidth={2.2} />
      <path d="M -22 -43 Q 0 -51 22 -43" fill="#dbd6ca" />

      {/* Realistic slender Vietnamese incense sticks: red foot + sandalwood body + burnt ash tip + glowing orange ember */}
      {offs.map((dx, i) => {
        const bx = dx * 0.42;
        const by = -45;
        const mx = bx + (dx - bx) * 0.32;
        const my = -66;
        const tipX = dx;
        const tipY = -112 + Math.abs(dx) * 0.35;
        const ashX = bx + (tipX - bx) * 0.93;
        const ashY = by + (tipY - by) * 0.93;
        const emberPulse = 0.78 + 0.22 * Math.sin(frame / 7 + i * 1.9);
        return (
          <g key={dx}>
            {/* Subtle dark outline behind stick so slender sandalwood body reads crisply against any background */}
            <line x1={bx} y1={by} x2={tipX} y2={tipY} stroke={LINE} strokeWidth={3.6} strokeLinecap="round" opacity={0.42} />
            {/* Lower red bamboo foot (chân nhang đỏ) */}
            <line x1={bx} y1={by} x2={mx} y2={my} stroke="#d12d26" strokeWidth={2.4} strokeLinecap="round" />
            {/* Upper sandalwood incense body (thân nhang trầm vàng nâu ấm) */}
            <line x1={mx} y1={my} x2={ashX} y2={ashY} stroke="#b8844c" strokeWidth={2.5} strokeLinecap="round" />
            {/* Burnt grey ash tip */}
            <line x1={ashX} y1={ashY} x2={tipX} y2={tipY} stroke="#c2bdb2" strokeWidth={2.3} strokeLinecap="round" />
            {/* Glowing orange-red ember dot */}
            <circle cx={ashX} cy={ashY} r={4} fill="#ff7324" opacity={0.38 * emberPulse} />
            <circle cx={ashX} cy={ashY} r={2} fill="#ff5e1a" />
            <circle cx={ashX} cy={ashY} r={1} fill="#ffe08a" />
            {/* Delicate curling incense smoke */}
            <Smoke x={tipX} y={tipY - 3} frame={frame} h={76} phase={i * 1.9 + x * 0.1} sw={2.1} />
          </g>
        );
      })}

      {/* Pedestal ring foot (chân đế bát nhang) */}
      <path d="M -25 0 L -21 -8 H 21 L 25 0 Z" fill="#dcd6c8" stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
      <line x1={-21} y1={-4} x2={21} y2={-4} stroke="#365c96" strokeWidth={2.2} />

      {/* Glazed porcelain bowl body with authentic flared lip (bát nhang Bát Tràng men lam) */}
      <path
        d="M -39 -45 C -41 -22 -31 -8 -20 -8 H 20 C 31 -8 41 -22 39 -45 Z"
        fill="#f0ece0"
        stroke={LINE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Left porcelain glaze highlight & right gentle shade */}
      <path d="M -32 -40 C -33 -25 -26 -14 -18 -12" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.68} />
      <path d="M 32 -40 C 33 -24 26 -13 18 -11" fill="none" stroke="#c8c0ad" strokeWidth={4.5} strokeLinecap="round" opacity={0.55} />

      {/* Classic cobalt-blue Bát Tràng rim/base bands & traditional lotus-cloud motif (hoa sen & mây lam cổ) */}
      <path d="M -38 -39 Q 0 -33 38 -39" fill="none" stroke="#2f5791" strokeWidth={2.8} />
      <path d="M -31 -14 Q 0 -9 31 -14" fill="none" stroke="#2f5791" strokeWidth={2.4} />
      {/* Center upright lotus blossom (Hoa sen men lam 3 cánh + 2 lá uốn) */}
      <path d="M 0 -33 Q 5 -26 0 -17 Q -5 -26 0 -33 Z" fill="#3a66a6" fillOpacity={0.22} stroke="#2f5791" strokeWidth={1.9} strokeLinejoin="round" />
      <path d="M -1 -17 C -9 -20 -12 -27 -8 -31 C -5 -28 -3 -22 -1 -17 Z" fill="#3a66a6" fillOpacity={0.18} stroke="#2f5791" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M 1 -17 C 9 -20 12 -27 8 -31 C 5 -28 3 -22 1 -17 Z" fill="#3a66a6" fillOpacity={0.18} stroke="#2f5791" strokeWidth={1.8} strokeLinejoin="round" />
      {/* Open traditional scrolling cloud tendrils flanking the lotus */}
      <path d="M -14 -20 Q -21 -21 -25 -27 Q -28 -31 -22 -31" fill="none" stroke="#365e99" strokeWidth={2} strokeLinecap="round" />
      <path d="M 14 -20 Q 21 -21 25 -27 Q 28 -31 22 -31" fill="none" stroke="#365e99" strokeWidth={2} strokeLinecap="round" />
      <circle cx={-19} cy={-26} r={1.4} fill="#365e99" />
      <circle cx={19} cy={-26} r={1.4} fill="#365e99" />

      {/* Flared top porcelain rim */}
      <path d="M -42 -45 Q 0 -39 42 -45" fill="none" stroke={LINE} strokeWidth={3.2} strokeLinecap="round" />
      <path d="M -41 -46 Q 0 -41 41 -46" fill="none" stroke="#f7f4eb" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
};

export const Clock: React.FC<{x: number; y: number; r?: number; frame: number}> = ({x, y, r = 44, frame}) => (
  <g>
    {/* Wooden outer bezel + brass inner trim */}
    <circle cx={x} cy={y} r={r + 5} fill="#5e3a22" stroke={LINE} strokeWidth={3.8} />
    <circle cx={x} cy={y} r={r} fill="#f6f1e4" stroke="#b89242" strokeWidth={2.6} />
    {/* 12 clock hour ticks */}
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const major = i % 3 === 0;
      const r0 = r * (major ? 0.72 : 0.8);
      const r1 = r * 0.9;
      return (
        <line
          key={i}
          x1={x + Math.sin(a) * r0}
          y1={y - Math.cos(a) * r0}
          x2={x + Math.sin(a) * r1}
          y2={y - Math.cos(a) * r1}
          stroke={LINE}
          strokeWidth={major ? 3.2 : 1.8}
          strokeLinecap="round"
        />
      );
    })}
    {/* Hour, minute & ticking second hands */}
    <line x1={x} y1={y} x2={x - r * 0.42} y2={y - r * 0.22} stroke={LINE} strokeWidth={4.8} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + r * 0.16} y2={y - r * 0.66} stroke={LINE} strokeWidth={3.2} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(frame / 30) * r * 0.72} y2={y - Math.cos(frame / 30) * r * 0.72} stroke="#b92d26" strokeWidth={1.8} strokeLinecap="round" />
    <circle cx={x} cy={y} r={3.5} fill="#c4953b" stroke={LINE} strokeWidth={1.6} />
  </g>
);

export const Calendar: React.FC<{x: number; y: number; day: number; s?: number}> = ({x, y, day, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* Classic Vietnamese red-gold tear-off calendar (Lịch bloc) */}
    <circle cx={0} cy={-6} r={5} fill="none" stroke="#c4953b" strokeWidth={2.4} />
    <Box x={-48} y={0} w={96} h={120} fill="#f8f3e6" r={5} sw={3.2} />
    <Box x={-48} y={0} w={96} h={32} fill="#b82924" r={4} sw={3.2} />
    <line x1={-38} y1={16} x2={38} y2={16} stroke="#e8c266" strokeWidth={2} opacity={0.8} />
    {/* Two brass binder rivets */}
    <circle cx={-26} cy={9} r={2.8} fill="#e8c266" stroke={LINE} strokeWidth={1.2} />
    <circle cx={26} cy={9} r={2.8} fill="#e8c266" stroke={LINE} strokeWidth={1.2} />
    <line x1={-44} y1={35} x2={44} y2={35} stroke="#c8bfa8" strokeWidth={1.6} strokeDasharray="4 3" />
    <text x={0} y={89} textAnchor="middle" fontSize={48} fontWeight={800} fill={day % 7 === 0 ? "#b82924" : LINE} fontFamily="Be Vietnam Pro, serif">{day}</text>
    <line x1={-28} y1={104} x2={28} y2={104} stroke="#9c9484" strokeWidth={2} opacity={0.65} />
  </g>
);

export const HangLamp: React.FC<{x: number; y?: number; frame: number; id: string; on: boolean}> = ({x, y = 150, frame, id, on}) => {
  const sway = Math.sin(frame / 55 + x) * 1.4;
  return (
    <g transform={`rotate(${sway} ${x} 0)`}>
      <line x1={x} y1={0} x2={x} y2={y - 6} stroke={LINE} strokeWidth={3.5} />
      {/* Ceramic socket */}
      <rect x={x - 10} y={y - 10} width={20} height={14} rx={3} fill="#e5dfd0" stroke={LINE} strokeWidth={2.6} />
      {/* Classic Vietnamese enamel lampshade (Chao đèn tráng men) */}
      <path d={`M ${x - 54} ${y + 30} Q ${x - 28} ${y + 4} ${x - 14} ${y + 2} H ${x + 14} Q ${x + 28} ${y + 4} ${x + 54} ${y + 30} Z`} fill="#3b5e4c" stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
      <ellipse cx={x} cy={y + 30} rx={54} ry={8} fill="#f2ecd8" stroke={LINE} strokeWidth={2.8} />
      {/* Glass light bulb */}
      <circle cx={x} cy={y + 34} r={12} fill={on ? "#fff0a6" : "#d8d4c8"} stroke={LINE} strokeWidth={2.4} />
      {on && <circle cx={x} cy={y + 34} r={6} fill="#fffbe6" />}
      {on && <Glow id={id} x={x} y={y + 88} r={420} color="#ffd98a" opacity={0.34} />}
    </g>
  );
};

/** Window on a wall: sky of the time of day, wooden frame, bars, a curtain. */
export const Window: React.FC<{x: number; y: number; w?: number; h?: number; time: string; frame: number; bars?: boolean; curtain?: string}> = ({x, y, w = 230, h = 290, time, frame, bars = true, curtain}) => {
  const sky = time === "night" ? "#17234a" : time === "dusk" ? "#d97a47" : "#a9d8ee";
  const flap = Math.sin(frame / 38) * 14;
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} fill={sky} />
      {time === "night" && <circle cx={x + w * 0.68} cy={y + h * 0.24} r={20} fill="#f1ecd6" />}
      {time === "day" && <ellipse cx={x + w * 0.4} cy={y + h * 0.3} rx={54} ry={18} fill="#fff" opacity={0.9} />}
      {bars && [1, 2, 3].map((i) => <line key={i} x1={x + (w * i) / 4} y1={y} x2={x + (w * i) / 4} y2={y + h} stroke={LINE} strokeWidth={5} />)}
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={LINE} strokeWidth={5} />
      <Box x={x - 14} y={y + h - 4} w={w + 28} h={20} fill="#6b4a32" />
      {curtain && <Path d={`M ${x - 24} ${y - 18} L ${x + w * 0.34} ${y - 18} C ${x + w * 0.24} ${y + h * 0.4}, ${x + w * 0.3 + flap} ${y + h * 0.75}, ${x + w * 0.12 + flap} ${y + h + 30} L ${x - 30} ${y + h + 20} Z`} fill={curtain} sw={3} />}
    </g>
  );
};

export const Door: React.FC<{x: number; w?: number; h?: number; fill?: string; open?: boolean; base?: number}> = ({x, w = 220, h = 520, fill = "#5d3b28", open, base = BASE}) => (
  <g>
    <Box x={x - 16} y={base - h - 16} w={w + 32} h={h + 16} fill="#432c1f" r={3} />
    <Box x={x} y={base - h} w={w} h={h} fill={open ? "#100c0c" : fill} r={2} />
    {!open && (
      <>
        <Box x={x + 26} y={base - h + 40} w={w - 52} h={h * 0.36} fill="none" r={4} />
        <Box x={x + 26} y={base - h * 0.45} w={w - 52} h={h * 0.34} fill="none" r={4} />
        <circle cx={x + w - 28} cy={base - h * 0.5} r={9} fill="#d8b25a" stroke={LINE} strokeWidth={3} />
      </>
    )}
  </g>
);

export const Wardrobe: React.FC<{x: number; w?: number; h?: number; fill?: string}> = ({x, w = 240, h = 520, fill = "#6e3b27"}) => (
  <g>
    <Box x={x} y={BASE - h} w={w} h={h - 22} fill={fill} />
    <Box x={x - 12} y={BASE - h - 22} w={w + 24} h={26} fill={fill} />
    <line x1={x + w / 2} y1={BASE - h} x2={x + w / 2} y2={BASE - 22} stroke={LINE} strokeWidth={4} />
    {[x + w / 2 - 18, x + w / 2 + 18].map((cx) => <circle key={cx} cx={cx} cy={BASE - h * 0.5} r={7} fill="#d8b25a" stroke={LINE} strokeWidth={3} />)}
    <Box x={x + 14} y={BASE - 22} w={22} h={26} fill={LINE} sw={0} />
    <Box x={x + w - 36} y={BASE - 22} w={22} h={26} fill={LINE} sw={0} />
  </g>
);

export const Table: React.FC<{x: number; w?: number; h?: number; fill?: string; base?: number}> = ({x, w = 300, h = 160, fill = "#7a5234", base = BASE}) => (
  <g>
    <Box x={x + 18} y={base - h} w={18} h={h + 8} fill={fill} />
    <Box x={x + w - 36} y={base - h} w={18} h={h + 8} fill={fill} />
    <Box x={x} y={base - h - 18} w={w} h={26} fill={fill} />
  </g>
);

export const Plant: React.FC<{x: number; s?: number; base?: number}> = ({x, s = 1, base = BASE + 14}) => (
  <g transform={`translate(${x} ${base}) scale(${s})`}>
    {[-55, -28, 0, 28, 55].map((a) => <path key={a} d="M 0 -60 Q 12 -120 3 -168 Q -14 -118 0 -60" fill="#4f7d48" stroke={LINE} strokeWidth={3} transform={`rotate(${a} 0 -62)`} />)}
    <Path d="M -40 -66 L 40 -66 L 28 0 L -28 0 Z" fill="#b5603c" />
  </g>
);

export const Shirt: React.FC<{x: number; y: number; fill?: string; s?: number}> = ({x, y, fill = "#6a4632", s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-18} r={6} fill={LINE} />
    <Path d="M -34 0 Q 0 18 34 0 L 92 30 L 72 76 L 50 66 L 54 176 L -54 176 L -50 66 L -72 76 L -92 30 Z" fill={fill} />
    <line x1={0} y1={12} x2={0} y2={176} stroke={LINE} strokeWidth={3} />
    {[44, 82, 120].map((cy) => <circle key={cy} cx={10} cy={cy} r={4} fill="#d9c9a4" />)}
  </g>
);

/** Back wall + floor of a room. */
export const Room: React.FC<{wall: string; low?: string; floor: string; planks?: boolean; tiles?: boolean}> = ({wall, low, floor, planks, tiles}) => (
  <g>
    <rect x={-60} y={-60} width={2040} height={BASE + 60} fill={wall} />
    {planks && Array.from({length: 17}, (_, i) => <line key={i} x1={i * 120 + 20} y1={0} x2={i * 120 + 20} y2={BASE} stroke={LINE} strokeWidth={4} opacity={0.45} />)}
    {low && <rect x={-60} y={BASE - 270} width={2040} height={270} fill={low} />}
    {low && <rect x={-60} y={BASE - 284} width={2040} height={14} fill="#d8d0bd" opacity={0.75} />}
    <rect x={-60} y={BASE} width={2040} height={320} fill={floor} />
    <line x1={-60} y1={BASE} x2={1980} y2={BASE} stroke={LINE} strokeWidth={6} />
    {tiles && (
      <g stroke={LINE} strokeWidth={2.5} opacity={0.32}>
        {[868, 922, 992, 1076].map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} />)}
        {Array.from({length: 25}, (_, i) => <line key={i} x1={960 + (i - 12) * 100} y1={BASE} x2={960 + (i - 12) * 168} y2={1090} />)}
      </g>
    )}
  </g>
);

export const Cloud: React.FC<{x: number; y: number; s?: number; opacity?: number; fill?: string}> = ({x, y, s = 1, opacity = 0.9, fill = "#fff"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={opacity}>
    <ellipse cx={0} cy={0} rx={130} ry={34} />
    <ellipse cx={-50} cy={-22} rx={64} ry={34} />
    <ellipse cx={42} cy={-30} rx={74} ry={42} />
  </g>
);

/** Sky of the time of day with sun / moon, drifting clouds or stars. */
export const Sky: React.FC<{time: string; frame: number; seed: number; id: string; noMoon?: boolean}> = ({time, frame, seed, id, noMoon}) => {
  const [a, b] = time === "night" ? ["#0b1030", "#273a68"] : time === "dusk" ? ["#a8432f", "#f2ab63"] : ["#6fb8e6", "#d8f0f7"];
  return (
    <g>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={a} />
        <stop offset="100%" stopColor={b} />
      </linearGradient>
      <rect x={-60} y={-60} width={2040} height={1000} fill={`url(#${id})`} />
      {time === "night" ? (
        <g>
          {Array.from({length: 70}, (_, i) => (
            <circle key={i} cx={rnd(seed, `sx${i}`) * 1920} cy={rnd(seed, `sy${i}`) * 480} r={1 + rnd(seed, `sr${i}`) * 2} fill="#fff" opacity={0.35 + 0.35 * Math.sin(frame / 22 + i)} />
          ))}
          {!noMoon && (
            <>
              <Glow id={`${id}m`} x={1520} y={170} r={190} color="#dfe6ff" opacity={0.35} />
              <circle cx={1520} cy={170} r={52} fill="#f2eed9" />
            </>
          )}
        </g>
      ) : (
        <g>
          <circle cx={time === "dusk" ? 430 : 1560} cy={time === "dusk" ? 420 : 150} r={time === "dusk" ? 90 : 58} fill={time === "dusk" ? "#ffd489" : "#fff3b8"} />
          {[0, 1, 2, 3].map((i) => (
            <Cloud key={i} x={((rnd(seed, `c${i}`) * 2300 + frame * (0.18 + i * 0.07)) % 2300) - 190} y={90 + i * 72} s={0.8 + rnd(seed, `cs${i}`) * 0.7} opacity={time === "dusk" ? 0.5 : 0.85} fill={time === "dusk" ? "#ffd9c2" : "#fff"} />
          ))}
        </g>
      )}
    </g>
  );
};

export const Hills: React.FC<{y: number; color: string; seed: number; k: string}> = ({y, color, seed, k}) => {
  let d = `M -60 ${y + 120} L -60 ${y}`;
  for (let i = 0; i < 6; i++) d += ` Q ${i * 340 + 110} ${y - 50 - rnd(seed, `${k}${i}`) * 90}, ${(i + 1) * 340 - 60} ${y - rnd(seed, `${k}e${i}`) * 30}`;
  return <path d={`${d} L 1980 ${y + 120} Z`} fill={color} />;
};

export const Ground: React.FC<{fill: string; y?: number}> = ({fill, y = BASE - 40}) => (
  <g>
    <rect x={-60} y={y} width={2040} height={1140 - y} fill={fill} />
    <line x1={-60} y1={y} x2={1980} y2={y} stroke={LINE} strokeWidth={4} opacity={0.5} />
  </g>
);

export const Tree: React.FC<{x: number; y?: number; s?: number; frame: number; leaf?: string}> = ({x, y = BASE, s = 1, frame, leaf = "#4e8a45"}) => {
  const sway = Math.sin(frame / 48 + x) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M -20 0 L -11 -230 L 11 -230 L 22 0 Z" fill="#6c4a31" />
      <g transform={`translate(${sway} 0)`} fill={leaf} stroke={LINE} strokeWidth={4}>
        <circle cx={-72} cy={-250} r={70} />
        <circle cx={74} cy={-262} r={74} />
        <circle cx={0} cy={-326} r={96} />
      </g>
    </g>
  );
};

export const Palm: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE, s = 1, frame}) => {
  const sway = Math.sin(frame / 42 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M -13 0 Q 10 -200 -2 -400 L 16 -400 Q 32 -200 15 0 Z" fill="#8a6a44" />
      <g transform={`rotate(${sway} 7 -400)`}>
        {[-185, -148, -110, -70, -32, 6].map((a) => <path key={a} d="M 7 -400 Q 90 -452 196 -396 Q 96 -416 7 -400 Z" fill="#4c8f4a" stroke={LINE} strokeWidth={3} transform={`rotate(${a} 7 -400)`} />)}
      </g>
    </g>
  );
};

export const Banana: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE + 8, s = 1, frame}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 50 + x) * 1.2})`}>
    <Box x={-9} y={-190} w={18} h={190} fill="#7c8f4c" />
    {[-70, -35, 8, 42, 76].map((a) => <path key={a} d="M 0 -180 Q 52 -270 8 -360 Q -46 -276 0 -180" fill="#5d9a4a" stroke={LINE} strokeWidth={3} transform={`rotate(${a} 0 -182)`} />)}
  </g>
);

export const Bush: React.FC<{x: number; y?: number; s?: number; fill?: string}> = ({x, y = BASE, s = 1, fill = "#4f8444"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Path d="M -110 0 Q -130 -60 -62 -62 Q -52 -112 4 -92 Q 50 -122 74 -68 Q 132 -62 112 0 Z" fill={fill} />
  </g>
);

/** Country house seen from the front. */
export const House: React.FC<{x: number; w?: number; h?: number; wall: string; roof: string; thatch?: boolean; lit?: boolean; base?: number; /** Only the left window */ oneWindow?: boolean}> = ({x, w = 640, h = 300, wall, roof, thatch, lit, base = BASE - 20, oneWindow}) => {
  const top = base - h;
  const pane = lit ? "#ffd97f" : "#8fb3c2";
  return (
    <g>
      <Box x={x} y={top} w={w} h={h} fill={wall} r={3} />
      <Path d={`M ${x - 60} ${top + 14} L ${x + w * 0.2} ${top - 150} L ${x + w * 0.8} ${top - 150} L ${x + w + 60} ${top + 14} Z`} fill={roof} />
      {thatch
        ? Array.from({length: 22}, (_, i) => <line key={i} x1={x + 30 + (i * (w - 60)) / 21} y1={top - 140} x2={x - 30 + (i * (w + 60)) / 21} y2={top + 8} stroke={LINE} strokeWidth={2.5} opacity={0.4} />)
        : [0.25, 0.5, 0.75].map((k) => <line key={k} x1={x - 40 + k * 80} y1={top + 14 - k * 164} x2={x + w + 40 - k * 80} y2={top + 14 - k * 164} stroke={LINE} strokeWidth={2.5} opacity={0.4} />)}
      <Box x={x + w / 2 - 74} y={base - 214} w={148} h={214} fill="#2b1d18" r={3} />
      <line x1={x + w / 2} y1={base - 214} x2={x + w / 2} y2={base} stroke="#6b4a32" strokeWidth={5} />
      {(oneWindow ? [x + 60] : [x + 60, x + w - 190]).map((wx) => (
        <g key={wx}>
          <Box x={wx} y={base - 200} w={130} h={110} fill={pane} />
          <line x1={wx + 65} y1={base - 200} x2={wx + 65} y2={base - 90} stroke={LINE} strokeWidth={4} />
        </g>
      ))}
      <Box x={x - 20} y={base} w={w + 40} h={20} fill="#8d7e6c" />
    </g>
  );
};

export const Rain: React.FC<{frame: number; seed: number}> = ({frame, seed}) => (
  <g stroke="#cfe0ff" strokeWidth={2.5} opacity={0.4}>
    {Array.from({length: 130}, (_, i) => {
      const y = ((rnd(seed, `ry${i}`) * 1200 + frame * 34) % 1200) - 80;
      const x = rnd(seed, `rx${i}`) * 2100 - y * 0.18;
      return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 44} />;
    })}
  </g>
);

export const Fog: React.FC<{frame: number; id: string; strength?: number}> = ({frame, id, strength = 0.5}) => (
  <g>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#dfe6ee" stopOpacity={0} />
      <stop offset="60%" stopColor="#dfe6ee" stopOpacity={strength} />
      <stop offset="100%" stopColor="#dfe6ee" stopOpacity={0} />
    </linearGradient>
    <rect x={-60} y={520} width={2040} height={420} fill={`url(#${id})`} opacity={0.7} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 760 + frame * (0.6 + i * 0.2)) % 2500) - 280} cy={700 + i * 70} rx={380} ry={46} fill="#e6ecf2" opacity={0.16} />)}
  </g>
);
