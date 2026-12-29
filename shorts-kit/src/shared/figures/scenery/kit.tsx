/** Drawing primitives shared by the sets: flat shapes with a soft dark outline, the look of a paper cut-out theatre. */
import React from "react";
import {random} from "remotion";

export const LINE = "#241a16";
/** Where the back wall (indoors) or the middle ground (outdoors) meets the floor. Feet stand lower, at DRAWN_FEET. */
export const BASE = 826;

/** Time and era of the scene being drawn (set by DrawnScene), so shared objects darken at night and stay in period. */
/** True inside a mirrored drawing: pictures with writing on them turn themselves back. */
export const MirrorCtx = React.createContext(false);
export const SceneCtx = React.createContext<{time: string; era: string; seed?: number}>({time: "day", era: "cu"});
export const useTone = () => {
  const {time} = React.useContext(SceneCtx);
  return (day: string, dusk: string, night: string) => (time === "night" ? night : time === "dusk" ? dusk : day);
};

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

/** `time` "2:00" sets the hands to the hour the story tells */
export const Clock: React.FC<{x: number; y: number; r?: number; frame: number; time?: string}> = (p) => {
  const {era} = React.useContext(SceneCtx);
  return era === "xua" && (p.r ?? 44) < 100 ? null : <ClockFace {...p} />;
};
const ClockFace: React.FC<{x: number; y: number; r?: number; frame: number; time?: string}> = ({x, y, r = 44, frame, time}) => {
  const m = time?.match(/^(\d{1,2})[:h](\d{2})?$/);
  const min = m ? Number(m[2] ?? 0) : 2;
  const hand = (turn: number, len: number) => ({x2: x + Math.sin(turn * Math.PI * 2) * r * len, y2: y - Math.cos(turn * Math.PI * 2) * r * len});
  const hour = m ? hand(((Number(m[1]) % 12) + min / 60) / 12, 0.48) : {x2: x - r * 0.42, y2: y - r * 0.22};
  const minute = m ? hand(min / 60, 0.68) : {x2: x + r * 0.16, y2: y - r * 0.66};
  return (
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
    <line x1={x} y1={y} {...hour} stroke={LINE} strokeWidth={Math.max(4.8, r / 24)} strokeLinecap="round" />
    <line x1={x} y1={y} {...minute} stroke={LINE} strokeWidth={Math.max(3.2, r / 40)} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(frame / 30) * r * 0.72} y2={y - Math.cos(frame / 30) * r * 0.72} stroke="#b92d26" strokeWidth={1.8} strokeLinecap="round" />
    <circle cx={x} cy={y} r={3.5} fill="#c4953b" stroke={LINE} strokeWidth={1.6} />
  </g>
  );
};

export const Calendar: React.FC<{x: number; y: number; day: number; s?: number}> = (p) => {
  const {era} = React.useContext(SceneCtx);
  return era === "xua" && (p.s ?? 1) < 2 ? null : <CalendarBlock {...p} />;
};
const CalendarBlock: React.FC<{x: number; y: number; day: number; s?: number}> = ({x, y, day, s = 1}) => (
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
  const {era} = React.useContext(SceneCtx);
  const sway = Math.sin(frame / 55 + x) * 1.4;
  if (era === "xua") {
    // Old days: a storm lantern (đèn bão) on a cord instead of an electric bulb
    return (
      <g transform={`rotate(${sway} ${x} 0)`} strokeLinejoin="round" strokeLinecap="round">
        <line x1={x} y1={0} x2={x} y2={y - 34} stroke="#6b5233" strokeWidth={4} />
        <path d={`M ${x - 27} ${y + 48} C ${x - 40} ${y - 6} ${x - 26} ${y - 34} ${x} ${y - 34} C ${x + 26} ${y - 34} ${x + 40} ${y - 6} ${x + 27} ${y + 48}`} fill="none" stroke="#4f4a42" strokeWidth={4.5} />
        <path d={`M ${x - 13} ${y - 6} H ${x + 13} L ${x + 8} ${y - 20} H ${x - 8} Z`} fill="#6c665b" stroke={LINE} strokeWidth={2.8} />
        <path d={`M ${x - 13} ${y - 4} C ${x - 27} ${y + 8} ${x - 27} ${y + 28} ${x - 15} ${y + 40} H ${x + 15} C ${x + 27} ${y + 28} ${x + 27} ${y + 8} ${x + 13} ${y - 4} Z`} fill={on ? "#ffe7a3" : "#dfe9e6"} fillOpacity={on ? 0.9 : 0.6} stroke={LINE} strokeWidth={2.8} />
        {on && <Flame x={x} y={y + 38} s={0.5} frame={frame} phase={x} />}
        <path d={`M ${x - 30} ${y + 64} Q ${x - 28} ${y + 42} ${x - 15} ${y + 40} H ${x + 15} Q ${x + 28} ${y + 42} ${x + 30} ${y + 64} Z`} fill="#7a3f2b" stroke={LINE} strokeWidth={3} />
        {on && <Glow id={id} x={x} y={y + 60} r={400} color="#ffc468" opacity={0.36} />}
      </g>
    );
  }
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
  const [sky, far, near] = time === "night" ? ["#17234a", "#142038", "#10201f"] : time === "dusk" ? ["#e08a52", "#8d5a50", "#4c5a38"] : ["#a9d8ee", "#8fb79a", "#5f9448"];
  const flap = Math.sin(frame / 38) * 7;
  const wood = "#6b4a32";
  const rail = y - 26;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* frame, then the view: sky, hills, garden */}
      <Box x={x - 16} y={y - 16} w={w + 32} h={h + 26} fill={wood} r={4} />
      <Box x={x} y={y} w={w} h={h} fill={sky} r={2} sw={3} />
      {time === "night" && <circle cx={x + w * 0.68} cy={y + h * 0.22} r={Math.min(20, w * 0.09)} fill="#f1ecd6" />}
      {time === "day" && <ellipse cx={x + w * 0.36} cy={y + h * 0.24} rx={w * 0.2} ry={h * 0.05} fill="#fff" opacity={0.9} />}
      <path d={`M ${x + 2} ${y + h * 0.66} Q ${x + w * 0.28} ${y + h * 0.5} ${x + w * 0.55} ${y + h * 0.64} Q ${x + w * 0.8} ${y + h * 0.54} ${x + w - 2} ${y + h * 0.63} V ${y + h - 2} H ${x + 2} Z`} fill={far} />
      <path d={`M ${x + 2} ${y + h * 0.82} Q ${x + w * 0.14} ${y + h * 0.7} ${x + w * 0.3} ${y + h * 0.8} Q ${x + w * 0.46} ${y + h * 0.72} ${x + w * 0.62} ${y + h * 0.82} Q ${x + w * 0.82} ${y + h * 0.7} ${x + w - 2} ${y + h * 0.8} V ${y + h - 2} H ${x + 2} Z`} fill={near} />
      {bars && [1, 2, 3, 4].map((i) => <line key={i} x1={x + (w * i) / 5} y1={y} x2={x + (w * i) / 5} y2={y + h} stroke="#4a3324" strokeWidth={6} />)}
      <line x1={x} y1={y + h * 0.48} x2={x + w} y2={y + h * 0.48} stroke="#4a3324" strokeWidth={7} />
      <Box x={x - 26} y={y + h + 4} w={w + 52} h={18} fill="#7d583c" r={4} />
      {curtain && (
        <g>
          {[1, -1].map((side) => {
            const o = side > 0 ? x - 22 : x + w + 22;
            const cw = w * 0.34;
            return (
              <g key={side}>
                <path d={`M ${o} ${rail} H ${o + side * cw} C ${o + side * cw * 0.95} ${y + h * 0.35} ${o + side * (cw * 0.62 + flap)} ${y + h * 0.7} ${o + side * (cw * 0.72 + flap)} ${y + h + 34} Q ${o + side * cw * 0.36} ${y + h + 42} ${o - side * 4} ${y + h + 32} Z`} fill={curtain} stroke={LINE} strokeWidth={3} />
                {[0.28, 0.54, 0.78].map((k) => <path key={k} d={`M ${o + side * cw * k} ${rail + 8} Q ${o + side * cw * k * 0.94} ${y + h * 0.5} ${o + side * (cw * k * 0.74 + flap * k)} ${y + h + 26}`} fill="none" stroke={LINE} strokeWidth={2} opacity={0.28} />)}
              </g>
            );
          })}
          <line x1={x - 40} y1={rail} x2={x + w + 40} y2={rail} stroke={LINE} strokeWidth={10} />
          <line x1={x - 38} y1={rail} x2={x + w + 38} y2={rail} stroke="#a07848" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

export const Door: React.FC<{x: number; w?: number; h?: number; fill?: string; open?: boolean; base?: number}> = ({x, w = 220, h = 520, fill = "#5d3b28", open, base = BASE}) => (
  <g>
    <Box x={x - 16} y={base - h - 16} w={w + 32} h={h + 16} fill="#432c1f" r={3} />
    <Box x={x} y={base - h} w={w} h={h} fill={open ? "#100c0c" : fill} r={2} />
    {open && (
      <>
        <Path d={`M ${x} ${base - h} L ${x + w * 0.2} ${base - h + 26} V ${base - 4} H ${x} Z`} fill={fill} sw={3} />
        <Path d={`M ${x + w * 0.05} ${base - h * 0.9} L ${x + w * 0.15} ${base - h * 0.88} V ${base - h * 0.52} L ${x + w * 0.05} ${base - h * 0.52} Z`} sw={2.4} />
      </>
    )}
    {!open && (
      <>
        <Box x={x + 26} y={base - h + 40} w={w - 52} h={h * 0.36} fill="none" r={4} />
        <Box x={x + 26} y={base - h * 0.45} w={w - 52} h={h * 0.34} fill="none" r={4} />
        <circle cx={x + w - 28} cy={base - h * 0.5} r={9} fill="#d8b25a" stroke={LINE} strokeWidth={3} />
      </>
    )}
  </g>
);

export const Wardrobe: React.FC<{x: number; w?: number; h?: number; fill?: string}> = ({x, w = 240, h = 520, fill = "#6e3b27"}) => {
  const dark = shadeHex(fill, -26);
  const hi = shadeHex(fill, 20);
  const top = BASE - h;
  const half = w / 2;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={x + half} cy={BASE + 6} rx={half + 22} ry={9} fill="#1a120c" opacity={0.28} />
      {[x + 12, x + w - 34].map((lx) => <path key={lx} d={`M ${lx} ${BASE - 26} h 22 l -4 30 h -14 Z`} fill={dark} stroke={LINE} strokeWidth={3} />)}
      <Box x={x} y={top} w={w} h={h - 22} fill={fill} r={4} />
      {/* cornice */}
      <path d={`M ${x - 16} ${top - 20} H ${x + w + 16} L ${x + w + 4} ${top + 6} H ${x - 4} Z`} fill={hi} stroke={LINE} strokeWidth={4} />
      {/* two panelled doors, long drawer below */}
      {[0, 1].map((d) => {
        const dx = x + 12 + d * (half - 8);
        const dw = half - 16;
        return (
          <g key={d}>
            <Box x={dx} y={top + 20} w={dw} h={h - 146} fill={hi} r={3} sw={3} />
            <Box x={dx + 14} y={top + 38} w={dw - 28} h={(h - 146) * 0.52} fill={fill} r={3} sw={2.4} />
            <Box x={dx + 14} y={top + 38 + (h - 146) * 0.58} w={dw - 28} h={(h - 146) * 0.3} fill={fill} r={3} sw={2.4} />
            <line x1={dx + 20} y1={top + 48} x2={dx + 20} y2={top + 30 + (h - 146) * 0.5} stroke="#fff" strokeWidth={2.4} opacity={0.16} />
          </g>
        );
      })}
      {[x + half - 11, x + half + 11].map((cx) => <circle key={cx} cx={cx} cy={top + (h - 146) * 0.62} r={5.5} fill="#d8b25a" stroke={LINE} strokeWidth={2.4} />)}
      <Box x={x + 12} y={BASE - 112} w={w - 24} h={72} fill={hi} r={3} sw={3} />
      <path d={`M ${x + half - 24} ${BASE - 78} q 24 18 48 0`} fill="none" stroke="#d8b25a" strokeWidth={6} />
      <path d={`M ${x + w - 9} ${top + 8} V ${BASE - 26}`} stroke={LINE} strokeWidth={9} opacity={0.16} />
    </g>
  );
};

export const Table: React.FC<{x: number; w?: number; h?: number; fill?: string; base?: number}> = ({x, w = 300, h = 160, fill = "#7a5234", base = BASE}) => {
  const dark = shadeHex(fill, -24);
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x + w / 2} cy={base + 9} rx={w * 0.52} ry={8} fill="#1a120c" opacity={0.24} />
      {[x + 14, x + w - 34].map((lx) => <path key={lx} d={`M ${lx} ${base - h} h 20 l -3 ${h + 8} h -14 Z`} fill={fill} stroke={LINE} strokeWidth={3.4} />)}
      {h > 120 && <Box x={x + 26} y={base - h * 0.34} w={w - 52} h={12} fill={dark} r={2} sw={3} />}
      <Box x={x + 22} y={base - h} w={w - 44} h={Math.min(30, h * 0.24)} fill={dark} r={2} sw={3} />
      <Box x={x - 6} y={base - h - 18} w={w + 12} h={22} fill={shadeHex(fill, 14)} r={5} />
      <line x1={x + 6} y1={base - h - 12} x2={x + w - 6} y2={base - h - 12} stroke="#fff" strokeWidth={2.4} opacity={0.2} />
    </g>
  );
};

export const Plant: React.FC<{x: number; s?: number; base?: number}> = ({x, s = 1, base = BASE + 14}) => {
  const t = useTone();
  const leaf = t("#4f8a45", "#4c7440", "#24463a");
  const hi = t("#6fa95a", "#668c4b", "#305a4a");
  return (
    <g transform={`translate(${x} ${base}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={2} rx={46} ry={7} fill="#1a120c" opacity={0.26} />
      {[-78, -50, -24, 0, 26, 52, 80].map((a, i) => (
        <g key={a} transform={`rotate(${a} 0 -64) scale(1 ${1 - (Math.abs(a) % 50) / 260})`}>
          <path d="M 0 -60 C 20 -96 18 -140 2 -178 C -18 -140 -18 -96 0 -60 Z" fill={i % 2 ? hi : leaf} stroke={LINE} strokeWidth={2.8} />
          <line x1={0} y1={-66} x2={1} y2={-164} stroke={LINE} strokeWidth={1.8} opacity={0.4} />
        </g>
      ))}
      <Path d="M -36 -58 L 36 -58 L 27 0 L -27 0 Z" fill={t("#b5603c", "#9c5236", "#5a3528")} sw={3.4} />
      <Path d="M -43 -72 H 43 L 40 -54 H -40 Z" fill={t("#c8714a", "#ad5e3e", "#6a4030")} sw={3.4} />
    </g>
  );
};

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
    <path d="M -132 26 C -160 22 -158 -8 -126 -10 C -124 -44 -78 -54 -56 -34 C -40 -74 26 -78 44 -40 C 74 -56 108 -38 106 -10 C 144 -10 148 24 118 26 Z" />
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

/** Shift a hex colour lighter (+amt) or darker (-amt) for botanical foliage tonal layering. */
const shadeHex = (hex: string, amt: number): string => {
  const m = hex.match(/^#?([0-9a-f]{6})$/i);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = (ch: number) => Math.max(0, Math.min(255, Math.round(ch + amt)));
  return `#${[c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/** Organic hand-inked scalloped leaf clusters (replaces geometric circles with botanical storybook silhouettes). */
const FOLIAGE_PATHS = [
  "M -96 14 C -114 4 -116 -22 -94 -34 C -100 -58 -76 -80 -50 -74 C -38 -96 -2 -102 18 -84 C 44 -96 76 -80 76 -54 C 102 -50 116 -24 100 -4 C 110 18 90 38 64 34 C 46 48 16 46 -2 36 C -26 48 -58 44 -72 28 C -86 30 -94 24 -96 14 Z",
  "M -88 18 C -108 6 -104 -26 -80 -36 C -82 -62 -54 -84 -28 -74 C -12 -96 26 -96 42 -74 C 70 -78 96 -58 92 -32 C 112 -18 108 14 84 24 C 72 42 40 46 18 34 C -6 46 -38 44 -54 28 C -72 34 -82 28 -88 18 Z",
  "M -78 12 C -96 -2 -90 -32 -66 -40 C -64 -64 -34 -80 -12 -68 C 8 -86 44 -82 54 -58 C 80 -56 96 -32 84 -8 C 94 14 74 34 48 30 C 28 42 -4 40 -22 28 C -46 38 -70 28 -78 12 Z",
] as const;

const FOLIAGE_TICKS = [
  "M -68 -24 Q -54 -36 -38 -24 M -14 -44 Q 4 -56 22 -42 M 44 -20 Q 58 -30 70 -16 M -34 8 Q -18 18 -2 8 M 24 10 Q 40 18 54 6",
  "M -56 -20 Q -42 -32 -26 -20 M 4 -42 Q 20 -52 36 -38 M 50 -10 Q 64 -18 74 -4 M -18 12 Q 0 22 18 10",
  "M -48 -18 Q -34 -28 -20 -16 M 6 -36 Q 22 -44 36 -32 M -14 8 Q 4 16 20 6",
] as const;

const LeafCluster: React.FC<{
  cx: number;
  cy: number;
  sx?: number;
  sy?: number;
  rot?: number;
  variant?: 0 | 1 | 2;
  fill: string;
  hi?: string;
  sh?: string;
  sw?: number;
}> = ({cx, cy, sx = 1, sy = 1, rot = 0, variant = 0, fill, hi, sh, sw = 3.2}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${sx} ${sy})`}>
    <path d={FOLIAGE_PATHS[variant]} fill={fill} stroke={LINE} strokeWidth={sw} strokeLinejoin="round" />
    {sh && (
      <path
        d="M -78 14 C -54 36 -18 38 6 28 C 30 40 66 36 86 14 C 72 34 40 42 12 34 C -14 44 -56 42 -78 14 Z"
        fill={sh}
        opacity={0.48}
      />
    )}
    {hi && (
      <path
        d="M -62 -46 C -42 -76 -2 -82 22 -64 C 46 -72 68 -56 66 -34 C 48 -46 28 -48 12 -38 C -14 -54 -44 -48 -62 -46 Z"
        fill={hi}
        opacity={0.42}
      />
    )}
    <path d={FOLIAGE_TICKS[variant]} fill="none" stroke={LINE} strokeWidth={2.2} strokeLinecap="round" opacity={0.38} />
  </g>
);

/** Crisp illustrated village tree: flared root trunk, visible forked branches, bark hatching & organic multi-lobe foliage. */
export const Tree: React.FC<{x: number; y?: number; s?: number; frame: number; leaf?: string}> = ({x, y = BASE, s = 1, frame, leaf = "#4b8042"}) => {
  const sway = Math.sin(frame / 48 + x) * 3.5;
  const dark = shadeHex(leaf, -26);
  const light = shadeHex(leaf, 28);
  const night = leaf.startsWith("#1") || leaf.startsWith("#2");
  const bark = night ? "#3b2c23" : "#6b4b32";
  const barkDark = night ? "#261b15" : "#4b3320";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={4} rx={86} ry={12} fill="#1d1812" opacity={0.22} />
      {/* Back shaded canopy layer behind the limbs */}
      <g transform={`translate(${(sway * 0.65).toFixed(2)} 0)`}>
        <LeafCluster cx={-66} cy={-262} sx={0.92} sy={0.86} variant={1} fill={dark} sw={3.2} />
        <LeafCluster cx={68} cy={-268} sx={0.95} sy={0.88} variant={0} fill={dark} sw={3.2} />
        <LeafCluster cx={2} cy={-338} sx={1.1} sy={0.96} variant={2} fill={dark} sw={3.2} />
      </g>
      {/* Flared root-buttress trunk & forked Y-branches visible beneath the foliage */}
      <path
        d="M -38 4 C -24 -12 -18 -56 -16 -138 C -16 -178 -24 -204 -68 -242 L -56 -254 C -24 -224 -12 -202 -8 -182 L -4 -264 L 12 -264 L 14 -194 C 24 -214 44 -232 68 -248 L 76 -235 C 46 -214 24 -190 18 -144 C 18 -64 26 -14 42 4 C 22 0 12 -4 2 4 C -10 -4 -22 0 -38 4 Z"
        fill={bark}
        stroke={LINE}
        strokeWidth={3.6}
      />
      {/* Shadowed side + hand-inked bark grain & knothole */}
      <path d="M 4 -248 C 6 -160 8 -70 28 2 L 42 4 C 24 -16 18 -66 18 -144 L 12 -252 Z" fill={barkDark} opacity={0.45} />
      <path
        d="M -10 -18 C -8 -62 -6 -112 -8 -154 M 2 -28 C 3 -84 4 -146 2 -198 M -12 -166 Q -28 -186 -44 -206 M 14 -168 Q 30 -188 48 -204 M -22 -6 C -16 -24 -12 -44 -12 -64"
        fill="none"
        stroke={LINE}
        strokeWidth={2}
        opacity={0.55}
      />
      <ellipse cx={-3} cy={-96} rx={4.5} ry={8} fill={barkDark} stroke={LINE} strokeWidth={1.6} opacity={0.85} />
      {/* Sunlit & mid-tone sculpted foliage clusters with sky gaps between limbs */}
      <g transform={`translate(${sway.toFixed(2)} 0)`}>
        <LeafCluster cx={-74} cy={-246} sx={0.88} sy={0.8} rot={-6} variant={0} fill={leaf} hi={light} sh={dark} sw={3.2} />
        <LeafCluster cx={76} cy={-252} sx={0.9} sy={0.82} rot={5} variant={1} fill={leaf} hi={light} sh={dark} sw={3.2} />
        <LeafCluster cx={-12} cy={-318} sx={1.04} sy={0.9} variant={0} fill={leaf} hi={light} sh={dark} sw={3.2} />
        <LeafCluster cx={24} cy={-292} sx={0.74} sy={0.68} rot={4} variant={2} fill={light} sw={2.6} />
      </g>
    </g>
  );
};

/** Tiny botanical leaf sprig cluster (3–5 pointed oval leaves) for natural lacy edges on gnarled branches. */
const LeafSprig: React.FC<{x: number; y: number; rot?: number; s?: number; fill: string}> = ({x, y, rot = 0, s = 1, fill}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={-12} cy={-4} rx={11} ry={5} fill={fill} stroke={LINE} strokeWidth={1.8} transform="rotate(-28 -12 -4)" />
    <ellipse cx={0} cy={-10} rx={12} ry={5.5} fill={fill} stroke={LINE} strokeWidth={1.8} transform="rotate(-4 0 -10)" />
    <ellipse cx={13} cy={-4} rx={11} ry={5} fill={fill} stroke={LINE} strokeWidth={1.8} transform="rotate(26 13 -4)" />
    <ellipse cx={-5} cy={5} rx={10} ry={4.6} fill={fill} stroke={LINE} strokeWidth={1.7} transform="rotate(14 -5 5)" />
    <ellipse cx={8} cy={6} rx={10} ry={4.6} fill={fill} stroke={LINE} strokeWidth={1.7} transform="rotate(-18 8 6)" />
  </g>
);

/**
 * Century-old Vietnamese village banyan tree (Cây đa cổ thụ cuối làng) inspired by botanical ink sketches:
 * asymmetric gnarled trunk & twisting limbs, braided intertwining surface roots gripping the ground,
 * grounded prop-root pillars, dense swaying hanging aerial roots, bark-grain hatching, and layered leafy sprays.
 */
export const BanyanTree: React.FC<{x: number; y?: number; s?: number; frame: number; night?: boolean; dusk?: boolean}> = ({
  x,
  y = BASE,
  s = 1,
  frame,
  night = false,
  dusk = false,
}) => {
  const sway = Math.sin(frame / 46 + x * 0.01) * 3.8;
  const rSway = (i: number) => Math.sin(frame / 28 + i * 1.45) * 6;
  const bark = night ? "#3c322b" : dusk ? "#6d523c" : "#7b5e44";
  const barkMid = night ? "#2f2620" : dusk ? "#58402e" : "#644933";
  const barkDark = night ? "#1f1915" : dusk ? "#3d2b1e" : "#443021";
  const barkHi = night ? "#54473e" : dusk ? "#9a7859" : "#a88868";
  const leafDark = night ? "#142923" : dusk ? "#254929" : "#224a27";
  const leafMid = night ? "#1e3d33" : dusk ? "#396936" : "#386f37";
  const leafHi = night ? "#2d5346" : dusk ? "#5b8d45" : "#5d9949";

  const rootSprays = [
    {x: -472, y: -272, len: 158},
    {x: -424, y: -268, len: 215},
    {x: -368, y: -278, len: 185},
    {x: -264, y: -286, len: 230},
    {x: -186, y: -274, len: 175},
    {x: 168, y: -294, len: 195},
    {x: 238, y: -316, len: 240},
    {x: 342, y: -328, len: 185},
    {x: 416, y: -332, len: 225},
    {x: 470, y: -334, len: 165},
  ];

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {/* Wide dappled ground shadow beneath the banyan & roots */}
      <ellipse cx={-10} cy={22} rx={615} ry={62} fill="#251d14" opacity={night ? 0.42 : 0.25} />

      {/* 1) Deep background foliage layer behind limbs so gnarled twisting branches stay clearly visible */}
      <g transform={`translate(${(sway * 0.45).toFixed(2)} 0)`}>
        <LeafCluster cx={-495} cy={-355} sx={1.08} sy={0.86} rot={-12} variant={0} fill={leafDark} sw={3} />
        <LeafCluster cx={-340} cy={-430} sx={1.2} sy={0.96} rot={-7} variant={1} fill={leafDark} sw={3} />
        <LeafCluster cx={-150} cy={-492} sx={1.32} sy={1.02} rot={-4} variant={2} fill={leafDark} sw={3} />
        <LeafCluster cx={72} cy={-516} sx={1.38} sy={1.08} rot={2} variant={0} fill={leafDark} sw={3} />
        <LeafCluster cx={290} cy={-478} sx={1.26} sy={0.98} rot={6} variant={1} fill={leafDark} sw={3} />
        <LeafCluster cx={468} cy={-416} sx={1.12} sy={0.9} rot={10} variant={0} fill={leafDark} sw={3} />
      </g>

      {/* 2) Grounded prop-root pillars (asymmetric braided pillars descending from sweeping boughs to flared root feet) */}
      <g>
        {/* Far-left heavy prop-root column */}
        <path
          d="M -342 -278 C -334 -200 -344 -105 -346 -10 C -364 6 -394 16 -420 24 C -382 22 -356 16 -332 22 C -312 16 -292 22 -268 24 C -298 12 -310 -2 -316 -18 C -320 -110 -312 -198 -308 -276 Z"
          fill={barkMid}
          stroke={LINE}
          strokeWidth={3.2}
        />
        <path d="M -330 -266 C -328 -170 -332 -84 -334 10 M -322 -240 C -322 -152 -324 -76 -324 2" fill="none" stroke={LINE} strokeWidth={1.7} opacity={0.6} />
        {/* Inner-left intertwined root rope */}
        <path
          d="M -218 -276 C -210 -192 -218 -96 -222 -6 C -234 6 -250 14 -264 18 C -238 16 -218 12 -198 16 C -206 4 -206 -6 -204 -20 C -200 -100 -196 -192 -194 -272 Z"
          fill={bark}
          stroke={LINE}
          strokeWidth={2.9}
        />
        {/* Right grounded prop-root column (taller, under higher right limb) */}
        <path
          d="M 284 -322 C 290 -226 284 -120 286 -12 C 270 4 248 14 226 20 C 258 18 282 14 304 20 C 324 14 348 20 378 22 C 350 10 332 -2 324 -18 C 318 -122 322 -226 316 -328 Z"
          fill={barkMid}
          stroke={LINE}
          strokeWidth={3.2}
        />
        <path d="M 298 -310 C 300 -198 302 -92 304 10 M 308 -274 C 310 -170 312 -82 312 2" fill="none" stroke={LINE} strokeWidth={1.7} opacity={0.6} />
      </g>

      {/* 3) Dense swaying hanging aerial roots (rễ khí sinh buông rủ tự nhiên nhiều độ dài) */}
      <g>
        {rootSprays.map((r, i) => {
          const sdx = rSway(i);
          return (
            <g key={i}>
              <path
                d={`M ${r.x} ${r.y} Q ${r.x + sdx * 0.55} ${r.y + r.len * 0.52} ${r.x + sdx} ${r.y + r.len}`}
                fill="none"
                stroke={barkDark}
                strokeWidth={i % 3 === 0 ? 3.8 : 2.3}
                opacity={0.82}
              />
              <path
                d={`M ${r.x + 8} ${r.y + 6} Q ${r.x + 8 + sdx * 0.72} ${r.y + r.len * 0.44} ${r.x + 12 + sdx * 1.1} ${r.y + r.len * 0.72}`}
                fill="none"
                stroke={barkMid}
                strokeWidth={1.6}
                opacity={0.72}
              />
            </g>
          );
        })}
      </g>

      {/* 4) Asymmetric ancient gnarled trunk + sweeping undulating limbs + forked secondary boughs */}
      <path
        d="M -292 20
           C -226 4 -168 -14 -128 -48
           C -98 -96 -90 -168 -96 -238
           C -168 -268 -268 -272 -378 -266
           C -442 -262 -498 -276 -548 -304
           L -538 -324
           C -484 -298 -428 -286 -364 -294
           C -404 -328 -446 -362 -482 -390
           L -464 -404
           C -416 -368 -364 -326 -306 -296
           C -232 -298 -156 -294 -102 -276
           C -138 -336 -196 -398 -274 -448
           L -252 -464
           C -176 -412 -118 -350 -74 -286
           C -64 -356 -68 -422 -74 -482
           L -42 -484
           C -32 -420 -24 -356 -8 -296
           C 38 -366 96 -436 174 -492
           L 198 -476
           C 126 -422 72 -356 44 -292
           C 116 -324 202 -346 296 -354
           C 350 -392 400 -428 446 -460
           L 462 -444
           C 424 -412 384 -380 344 -350
           C 418 -356 484 -366 544 -386
           L 552 -362
           C 494 -340 426 -328 352 -324
           C 238 -318 152 -294 94 -250
           C 98 -166 112 -84 152 -36
           C 202 -6 266 10 330 22
           C 262 24 206 18 160 10
           C 128 24 98 30 62 32
           C 34 18 8 16 -20 26
           C -54 14 -86 18 -118 32
           C -158 28 -190 20 -224 10
           C -254 18 -274 20 -292 20 Z"
        fill={bark}
        stroke={LINE}
        strokeWidth={3.8}
      />

      {/* Extra gnarled crooked upper twigs poking cleanly between foliage clusters */}
      <path
        d="M -212 -420 Q -250 -454 -288 -474 M -144 -362 Q -120 -406 -110 -448 M 112 -414 Q 146 -454 184 -482 M 234 -342 Q 268 -394 316 -432 M -352 -292 Q -386 -344 -418 -384 M 382 -344 Q 422 -384 468 -406"
        fill="none"
        stroke={barkMid}
        strokeWidth={11}
      />
      <path
        d="M -212 -420 Q -250 -454 -288 -474 M -144 -362 Q -120 -406 -110 -448 M 112 -414 Q 146 -454 184 -482 M 234 -342 Q 268 -394 316 -432 M -352 -292 Q -386 -344 -418 -384 M 382 -344 Q 422 -384 468 -406"
        fill="none"
        stroke={LINE}
        strokeWidth={2.5}
        opacity={0.7}
      />

      {/* Directional bark shading & sunlit left edge */}
      <path
        d="M 14 -296 C 42 -198 54 -94 108 -18 C 148 8 214 18 292 20 C 224 12 168 -4 134 -38 C 100 -84 90 -164 88 -248 C 148 -290 238 -314 352 -324 C 258 -320 152 -302 58 -270 Z"
        fill={barkDark}
        opacity={0.42}
      />
      <path
        d="M -94 -236 C -90 -158 -100 -84 -136 -38 C -174 -14 -222 0 -272 14 C -212 4 -152 -12 -118 -44 C -84 -96 -74 -170 -74 -244 Z"
        fill={barkHi}
        opacity={0.34}
      />

      {/* Braided gnarled surface roots snaking organically over the village earth (like ref #2, #3, #4!) */}
      <g>
        {/* Far-left sinuous snake root */}
        <path
          d="M -112 -48 C -148 -14 -198 -2 -256 14 C -298 24 -342 22 -386 34 C -342 36 -296 34 -248 28 C -196 20 -150 18 -106 8 Z"
          fill={bark}
          stroke={LINE}
          strokeWidth={3}
        />
        {/* Mid-left twisting arched root */}
        <path
          d="M -78 -36 C -106 -4 -142 12 -196 26 C -228 34 -264 36 -296 42 C -244 44 -196 40 -148 30 C -112 22 -84 18 -58 14 Z"
          fill={barkHi}
          stroke={LINE}
          strokeWidth={2.8}
        />
        {/* Center-left braided root knot */}
        <path
          d="M -38 -26 C -52 2 -74 22 -116 36 C -84 38 -52 34 -24 22 C -10 16 -4 6 -6 -16 Z"
          fill={barkMid}
          stroke={LINE}
          strokeWidth={2.8}
        />
        {/* Center-right knotted root */}
        <path
          d="M 28 -28 C 44 2 76 20 128 34 C 92 38 56 32 24 20 C 12 14 8 2 10 -18 Z"
          fill={bark}
          stroke={LINE}
          strokeWidth={2.8}
        />
        {/* Far-right sprawling undulating root */}
        <path
          d="M 96 -46 C 138 -10 194 4 258 18 C 306 28 352 26 398 36 C 350 40 296 38 242 30 C 188 22 140 16 92 6 Z"
          fill={barkMid}
          stroke={LINE}
          strokeWidth={3}
        />
        {/* Fine braided root striations */}
        <path
          d="M -132 -16 C -176 4 -228 16 -292 26 M -98 -6 C -132 14 -176 26 -232 34 M 116 -18 C 166 4 224 18 296 28 M 52 -4 C 82 14 118 24 166 30"
          fill="none"
          stroke={LINE}
          strokeWidth={1.7}
          opacity={0.62}
        />
      </g>

      {/* Recessed gnarled trunk hollows & knotholes */}
      <path d="M -28 -154 C -38 -100 -32 -40 -14 4 C 0 -32 2 -96 -6 -150 C -12 -166 -24 -166 -28 -154 Z" fill={barkDark} stroke={LINE} strokeWidth={2.4} opacity={0.78} />
      <path d="M 38 -126 C 48 -80 60 -28 84 6 C 74 -38 66 -86 54 -128 Z" fill={barkDark} stroke={LINE} strokeWidth={2.1} opacity={0.66} />
      <ellipse cx={-56} cy={-210} rx={9} ry={16} fill={barkDark} stroke={LINE} strokeWidth={2.1} opacity={0.84} />
      <ellipse cx={48} cy={-236} rx={7} ry={12} fill={barkDark} stroke={LINE} strokeWidth={1.9} opacity={0.78} />

      {/* Dense hand-inked bark grain & cross-hatch shading strokes (matching pen-and-ink style!) */}
      <g fill="none" stroke={LINE} strokeWidth={1.9} opacity={0.58}>
        <path d="M -76 -248 C -72 -174 -76 -98 -104 -36 M -52 -268 C -48 -182 -52 -96 -70 -26 M -16 -278 C -14 -216 -16 -160 -18 -108 M 20 -282 C 22 -196 26 -108 42 -26 M 56 -264 C 60 -178 72 -96 98 -32" />
        <path d="M -104 -264 C -190 -280 -298 -282 -426 -282 M -154 -296 C -228 -324 -300 -358 -384 -404" />
        <path d="M 96 -276 C 186 -306 292 -328 424 -342 M 148 -314 C 226 -344 298 -378 378 -420" />
        <path d="M -56 -292 C -104 -356 -160 -410 -224 -452 M 42 -294 C 92 -358 144 -412 198 -458" />
        {/* Crisp short cross-hatch bark dashes along trunk & boughs */}
        <path
          d="M -68 -164 l 14 2 M -64 -144 l 16 1 M -68 -122 l 15 2 M -62 -100 l 14 2 M -66 -78 l 16 1 M 30 -174 l 16 -2 M 34 -150 l 15 -2 M 38 -126 l 16 -2 M 44 -96 l 15 -1 M 50 -70 l 16 -2 M -176 -278 l 6 12 M -226 -282 l 6 12 M -282 -282 l 6 12 M -356 -280 l 6 12 M 182 -306 l -6 12 M 242 -320 l -6 12 M 316 -332 l -6 12 M 392 -340 l -6 12"
          strokeWidth={1.5}
          opacity={0.58}
        />
      </g>

      {/* 5) Layered botanical scalloped leaf sprays + lacy outer leaf sprigs (airy negative space around twisting limbs!) */}
      <g transform={`translate(${sway.toFixed(2)} 0)`}>
        {/* Mid-tone irregular botanical clusters */}
        <LeafCluster cx={-535} cy={-322} sx={0.94} sy={0.76} rot={-14} variant={2} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={-425} cy={-388} sx={1.06} sy={0.86} rot={-8} variant={0} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={-282} cy={-446} sx={1.12} sy={0.9} rot={-6} variant={1} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={-122} cy={-494} sx={1.18} sy={0.94} rot={-3} variant={0} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={64} cy={-510} sx={1.22} sy={0.96} rot={2} variant={1} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={248} cy={-478} sx={1.16} sy={0.92} rot={5} variant={0} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={418} cy={-428} sx={1.08} sy={0.86} rot={8} variant={1} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />
        <LeafCluster cx={542} cy={-376} sx={0.92} sy={0.74} rot={12} variant={2} fill={leafMid} hi={leafHi} sh={leafDark} sw={2.8} />

        {/* Smaller organic leaf sprays sprouting along mid-limbs & fork joints (like ref #1 & #3!) */}
        <LeafCluster cx={-346} cy={-326} sx={0.52} sy={0.44} rot={-15} variant={2} fill={leafMid} hi={leafHi} sw={2.4} />
        <LeafCluster cx={-186} cy={-356} sx={0.58} sy={0.48} rot={-8} variant={1} fill={leafMid} hi={leafHi} sw={2.4} />
        <LeafCluster cx={-42} cy={-392} sx={0.62} sy={0.5} rot={-4} variant={2} fill={leafMid} hi={leafHi} sw={2.4} />
        <LeafCluster cx={142} cy={-392} sx={0.6} sy={0.48} rot={7} variant={1} fill={leafMid} hi={leafHi} sw={2.4} />
        <LeafCluster cx={314} cy={-368} sx={0.54} sy={0.45} rot={11} variant={2} fill={leafMid} hi={leafHi} sw={2.4} />

        {/* Sunlit upper crown foliage highlights */}
        <LeafCluster cx={-322} cy={-476} sx={0.72} sy={0.56} rot={-7} variant={2} fill={leafHi} sw={2.3} />
        <LeafCluster cx={-136} cy={-536} sx={0.82} sy={0.64} rot={-3} variant={1} fill={leafHi} sw={2.3} />
        <LeafCluster cx={56} cy={-554} sx={0.88} sy={0.68} rot={2} variant={2} fill={leafHi} sw={2.3} />
        <LeafCluster cx={244} cy={-516} sx={0.78} sy={0.6} rot={6} variant={1} fill={leafHi} sw={2.3} />
        <LeafCluster cx={406} cy={-462} sx={0.68} sy={0.54} rot={9} variant={2} fill={leafHi} sw={2.3} />

        {/* Crisp lacy outer leaf sprigs around branch tips (breaks up solid silhouettes into real leaves!) */}
        <LeafSprig x={-612} y={-326} rot={-35} s={1.15} fill={leafMid} />
        <LeafSprig x={-525} y={-396} rot={-22} s={1.1} fill={leafHi} />
        <LeafSprig x={-402} y={-466} rot={-18} s={1.15} fill={leafHi} />
        <LeafSprig x={-224} y={-532} rot={-12} s={1.2} fill={leafHi} />
        <LeafSprig x={-42} y={-578} rot={-4} s={1.2} fill={leafHi} />
        <LeafSprig x={156} y={-566} rot={8} s={1.2} fill={leafHi} />
        <LeafSprig x={338} y={-512} rot={18} s={1.15} fill={leafHi} />
        <LeafSprig x={508} y={-446} rot={26} s={1.1} fill={leafHi} />
        <LeafSprig x={614} y={-376} rot={34} s={1.15} fill={leafMid} />
        <LeafSprig x={-246} y={-276} rot={-148} s={0.95} fill={leafDark} />
        <LeafSprig x={228} y={-312} rot={142} s={0.95} fill={leafDark} />
        <LeafSprig x={-442} y={-272} rot={-160} s={0.95} fill={leafMid} />
        <LeafSprig x={456} y={-326} rot={155} s={0.95} fill={leafMid} />
      </g>
    </g>
  );
};

/** Illustrated Vietnamese coconut palm (Cây dừa) with ringed curved trunk, coconuts & feathered fronds. */
export const Palm: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE, s = 1, frame}) => {
  const t = useTone();
  const sway = Math.sin(frame / 42 + x) * 2.8;
  const frondD = "M 7 -400 C 56 -442 128 -446 196 -394 C 174 -402 158 -394 146 -406 C 134 -396 118 -406 106 -398 C 92 -408 76 -400 62 -408 C 44 -402 26 -404 7 -400 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={4} cy={4} rx={36} ry={7} fill="#1d1812" opacity={0.2} />
      {/* Curved tapering coconut trunk with flared base */}
      <path d="M -20 4 C -10 -12 -6 -88 0 -196 C 4 -286 2 -356 -2 -400 L 14 -400 C 20 -354 24 -282 22 -192 C 20 -88 18 -14 26 4 Z" fill={t("#8b6b46", "#7d5a3c", "#3d3229")} stroke={LINE} strokeWidth={3.4} />
      <path d="M 8 -398 C 14 -290 16 -140 16 2 L 26 4 C 18 -14 20 -88 22 -192 C 24 -282 20 -354 14 -400 Z" fill="#684d30" opacity={0.4} />
      {/* Horizontal palm trunk ring scars */}
      {[-36, -72, -108, -146, -184, -222, -260, -298, -336, -370].map((ry, i) => (
        <path key={ry} d={`M ${-6 + (i > 4 ? 3 : 0)} ${ry} Q 8 ${ry + 5} ${19 - (i > 6 ? 3 : 0)} ${ry - 1}`} fill="none" stroke={LINE} strokeWidth={1.8} opacity={0.5} />
      ))}
      <g transform={`rotate(${sway.toFixed(2)} 7 -400)`}>
        {/* Back shaded palm fronds */}
        {[-168, -128, -52, -12].map((a) => (
          <path key={`b${a}`} d={frondD} fill={t("#366c38", "#3d5a30", "#15302a")} stroke={LINE} strokeWidth={2.8} transform={`rotate(${a} 7 -400)`} />
        ))}
        {/* Cluster of coconuts under the crown */}
        <circle cx={-4} cy={-388} r={10} fill={t("#5e7f34", "#5e6f30", "#26402c")} stroke={LINE} strokeWidth={2.4} />
        <circle cx={14} cy={-385} r={11} fill={t("#4c6b29", "#4c5c28", "#1f3626")} stroke={LINE} strokeWidth={2.4} />
        <circle cx={5} cy={-378} r={10} fill={t("#6c8d3b", "#6c7833", "#2c4a33")} stroke={LINE} strokeWidth={2.4} />
        {/* Front sunlit palm fronds with central midrib */}
        {[-190, -146, -96, -34, 14].map((a) => (
          <g key={`f${a}`} transform={`rotate(${a} 7 -400)`}>
            <path d={frondD} fill={t("#4d8f47", "#587a3a", "#1f4236")} stroke={LINE} strokeWidth={2.8} />
            <path d="M 7 -400 Q 98 -432 184 -398" fill="none" stroke={t("#7cb65d", "#9c9a4c", "#34604f")} strokeWidth={2.4} opacity={0.75} />
          </g>
        ))}
      </g>
    </g>
  );
};

export const Banana: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE + 8, s = 1, frame}) => {
  const t = useTone();
  const sway = Math.sin(frame / 50 + x) * 1.6;
  const stem = t("#8ea457", "#8a8a4c", "#34483a");
  const stemDark = t("#6f8542", "#6b6d3a", "#26372d");
  const back = t("#467f3c", "#4a6b34", "#18352c");
  const leaf = t("#5f9e49", "#627f3e", "#22463a");
  const rib = t("#b9d27e", "#b8a95c", "#3f6b58");
  // One long arching leaf along +x: broad blade with wind-torn notches on its lower edge
  const blade = "M 0 0 C 40 -40 118 -52 196 8 C 188 14 182 12 174 20 L 166 12 L 156 32 L 142 14 L 128 38 L 112 14 L 96 36 L 82 10 C 54 22 24 18 0 0 Z";
  const Leaf: React.FC<{a: number; k: number; fill: string}> = ({a, k, fill}) => (
    <g transform={`translate(0 -196) rotate(${a + sway}) scale(${Math.abs(k)} ${k})`}>
      <path d={blade} fill={fill} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
      <path d="M 0 0 C 50 -18 118 -20 188 8" fill="none" stroke={rib} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={2} rx={50} ry={8} fill="#1d1812" opacity={0.22} />
      <Leaf a={-152} k={-0.92} fill={back} />
      <Leaf a={-28} k={0.92} fill={back} />
      <Leaf a={-96} k={0.86} fill={back} />
      <path d="M -17 2 C -12 -60 -11 -130 -8 -202 H 9 C 12 -130 14 -60 19 2 Z" fill={stem} stroke={LINE} strokeWidth={3.2} />
      <path d="M -6 0 C -4 -70 -3 -130 -1 -196 M 9 0 C 8 -60 6 -110 4 -150" fill="none" stroke={stemDark} strokeWidth={3} />
      {/* young sucker at the foot */}
      <path d="M 24 2 C 26 -40 26 -66 30 -92 H 36 C 38 -66 40 -40 42 2 Z" fill={stem} stroke={LINE} strokeWidth={2.6} />
      <path d="M 32 -90 C 40 -130 62 -150 84 -152 C 74 -124 58 -100 34 -88 Z M 32 -90 C 26 -126 12 -146 -4 -152 C 0 -126 12 -104 32 -90 Z" fill={leaf} stroke={LINE} strokeWidth={2.4} />
      <Leaf a={-186} k={-1} fill={leaf} />
      <Leaf a={8} k={1} fill={leaf} />
      <Leaf a={-126} k={-0.96} fill={leaf} />
      <Leaf a={-58} k={0.98} fill={leaf} />
    </g>
  );
};

/** Layered scalloped leafy village shrub with shadow underside, highlight crown & grass blades. */
export const Bush: React.FC<{x: number; y?: number; s?: number; fill?: string}> = ({x, y = BASE, s = 1, fill = "#4b8042"}) => {
  const dark = shadeHex(fill, -24);
  const light = shadeHex(fill, 24);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={3} rx={114} ry={10} fill="#1d1812" opacity={0.2} />
      <path
        d="M -114 0 C -124 -28 -106 -58 -76 -60 C -74 -92 -42 -114 -12 -98 C 8 -122 52 -118 68 -86 C 98 -88 124 -60 116 -28 C 122 -12 118 0 112 0 Z"
        fill={dark}
        stroke={LINE}
        strokeWidth={3.4}
      />
      <path
        d="M -102 0 C -106 -26 -88 -50 -62 -50 C -56 -78 -26 -96 2 -82 C 22 -102 58 -94 68 -66 C 94 -66 110 -42 104 -18 C 106 -8 104 0 98 0 Z"
        fill={fill}
        stroke={LINE}
        strokeWidth={3}
      />
      <path
        d="M -68 -44 C -54 -68 -26 -80 -2 -68 C 16 -84 48 -78 58 -56 C 40 -60 22 -58 6 -48 C -18 -60 -46 -54 -68 -44 Z"
        fill={light}
        opacity={0.5}
      />
      <path
        d="M -62 -22 Q -48 -32 -34 -22 M -8 -44 Q 8 -54 24 -42 M 44 -24 Q 58 -32 70 -20 M -94 0 l -8 -16 M -86 0 l -2 -14 M 88 0 l 6 -16 M 98 0 l 10 -12"
        fill="none"
        stroke={LINE}
        strokeWidth={2.2}
        opacity={0.48}
      />
    </g>
  );
};

/** Swaying Vietnamese village bamboo grove (Lũy tre làng cao vút uốn cong). */
export const BambooGrove: React.FC<{x: number; y?: number; s?: number; frame: number; night?: boolean}> = ({x, y = BASE, s = 1, frame, night = false}) => {
  const sway = Math.sin(frame / 40 + x * 0.02) * 3.5;
  const stalk = night ? "#283e32" : "#6b8848";
  const stalkDark = night ? "#1b2b23" : "#4b6633";
  const leaf = night ? "#1b3930" : "#4b8340";
  const leafHi = night ? "#274e42" : "#6da452";
  const culms = [
    {dx: -42, h: 350, bend: -44},
    {dx: -18, h: 420, bend: -24},
    {dx: 6, h: 465, bend: 14},
    {dx: 30, h: 405, bend: 42},
    {dx: 54, h: 330, bend: 62},
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {culms.map((c, i) => {
        const tx = c.dx + c.bend + sway * (0.6 + i * 0.14);
        const ty = -c.h;
        return (
          <g key={i}>
            <path d={`M ${c.dx} 0 Q ${c.dx + c.bend * 0.35} ${-c.h * 0.55} ${tx} ${ty}`} fill="none" stroke={LINE} strokeWidth={11} />
            <path d={`M ${c.dx} 0 Q ${c.dx + c.bend * 0.35} ${-c.h * 0.55} ${tx} ${ty}`} fill="none" stroke={i % 2 === 0 ? stalk : stalkDark} strokeWidth={7} />
            {/* Bamboo culm joint rings */}
            {[0.22, 0.44, 0.66, 0.84].map((k) => {
              const nx = c.dx + c.bend * (k * k * 0.65 + k * 0.35) + sway * k * 0.7;
              const ny = -c.h * k;
              return <line key={k} x1={nx - 5} y1={ny} x2={nx + 5} y2={ny} stroke={LINE} strokeWidth={2.2} opacity={0.65} />;
            })}
            {/* Feathery bamboo leaf sprays along upper joints */}
            {[0.58, 0.78, 0.96].map((k, li) => {
              const lx = c.dx + c.bend * (k * k * 0.65 + k * 0.35) + sway * k * 0.85;
              const ly = -c.h * k;
              const dir = (i + li) % 2 === 0 ? -1 : 1;
              return (
                <g key={li} transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)})`}>
                  {[-38, -12, 14, 38].map((a) => (
                    <path
                      key={a}
                      d={`M 0 0 Q ${dir * 26} -12 ${dir * 52} 4 Q ${dir * 24} 6 0 0 Z`}
                      fill={li === 2 ? leafHi : leaf}
                      stroke={LINE}
                      strokeWidth={1.6}
                      transform={`rotate(${a * dir})`}
                    />
                  ))}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Golden Vietnamese village haystack (Cây rơm vàng). */
export const Haystack: React.FC<{x: number; y?: number; s?: number; night?: boolean}> = ({x, y = BASE, s = 1, night = false}) => {
  const t = useTone();
  const c = night ? "#5c4c34" : t("#dcb35e", "#c08f45", "#5c4c34");
  const hi = night ? "#6e5c40" : t("#ecca7c", "#d4a55a", "#6e5c40");
  const dk = night ? "#362b1c" : t("#94692a", "#7a4f20", "#362b1c");
  const sw = 3.4 / Math.max(1, s * 0.82);
  // tousled straw fringe along the foot
  let foot = "M -74 0";
  for (let i = 0; i < 14; i++) foot += ` l ${5.3} ${i % 2 ? 7 : 4} l 5.3 ${i % 2 ? -7 : -4}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={5} rx={90} ry={11} fill="#1f1812" opacity={0.24} />
      <path d="M -3 -150 L -2 -196 H 3 L 4 -150 Z" fill={night ? "#3d2d20" : "#7a5634"} stroke={LINE} strokeWidth={sw * 0.8} />
      <path d={`M -74 0 C -92 -46 -78 -104 -34 -138 C -20 -150 -10 -156 0 -166 C 10 -156 20 -150 34 -138 C 78 -104 92 -46 74 0 Z`} fill={c} stroke={LINE} strokeWidth={sw} />
      <path d={`${foot} L 74 -8 H -74 Z`} fill={c} stroke={LINE} strokeWidth={sw * 0.8} />
      <path d="M 12 -152 C 58 -112 78 -54 62 -2 L 74 0 C 92 -46 78 -104 34 -138 Z" fill={dk} opacity={0.32} />
      <path d="M -62 -20 C -72 -64 -52 -104 -22 -128 C -44 -90 -50 -54 -44 -14 Z" fill={hi} opacity={0.7} />
      {Array.from({length: 26}, (_, i) => {
        const k = (i - 12.5) / 12.5;
        const y0 = -20 - ((i * 47) % 96);
        const hw = 80 * Math.sqrt(Math.max(0, 1 - Math.pow(-y0 / 170, 2)));
        return <path key={i} d={`M ${(k * hw).toFixed(1)} ${y0} q ${(-k * 3 - 1).toFixed(1)} 11 ${(k * 5).toFixed(1)} 22`} fill="none" stroke={dk} strokeWidth={sw * 0.55} opacity={0.75} />;
      })}
      <path d="M -40 -128 Q 0 -108 40 -128 M -24 -146 Q 0 -134 24 -146" fill="none" stroke={dk} strokeWidth={sw * 0.8} />
      {/* thatch cap */}
      <path d="M 0 -176 L 26 -138 L 16 -142 L 10 -132 L 2 -142 L -8 -131 L -14 -142 L -26 -137 Z" fill={hi} stroke={LINE} strokeWidth={sw * 0.8} />
    </g>
  );
};

/** Glazed Vietnamese terracotta water jar (Chum nước sành) with wooden lid. */
export const WaterJar: React.FC<{x: number; y?: number; s?: number; night?: boolean}> = ({x, y = BASE, s = 1, night = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx={0} cy={3} rx={36} ry={7} fill="#1c1510" opacity={0.28} />
    <path d="M -30 0 C -44 -22 -46 -64 -28 -88 L 28 -88 C 46 -64 44 -22 30 0 Z" fill={night ? "#4a3222" : "#7e4d2e"} stroke={LINE} strokeWidth={3.2} />
    <path d="M 10 -86 C 34 -62 34 -22 22 0 L 30 0 C 44 -22 46 -64 28 -88 Z" fill="#3a2112" opacity={0.4} />
    <ellipse cx={0} cy={-88} rx={31} ry={7.5} fill={night ? "#3b2518" : "#643a20"} stroke={LINE} strokeWidth={2.8} />
    <ellipse cx={0} cy={-92} rx={26} ry={5.5} fill={night ? "#6e5338" : "#b38352"} stroke={LINE} strokeWidth={2.4} />
    <rect x={-6} y={-100} width={12} height={8} rx={2.5} fill="#5e3e24" stroke={LINE} strokeWidth={2} />
    <path d="M -26 -64 C -31 -46 -30 -28 -20 -14" fill="none" stroke="#ffecd4" strokeWidth={3.4} opacity={0.34} />
  </g>
);

/** Rustic bamboo stake village fence (Hàng rào tre mộc). */
export const BambooFence: React.FC<{x: number; y?: number; w: number; h?: number; night?: boolean}> = ({x, y = BASE, w, h = 84, night = false}) => {
  const count = Math.max(4, Math.floor(w / 24));
  const step = w / count;
  const col = night ? "#4a3e2e" : "#9c7c4e";
  const dark = night ? "#332a1e" : "#785d37";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Horizontal lashing rails */}
      <rect x={x} y={y - h * 0.72} width={w} height={8} rx={3} fill={dark} stroke={LINE} strokeWidth={2.2} />
      <rect x={x} y={y - h * 0.32} width={w} height={8} rx={3} fill={dark} stroke={LINE} strokeWidth={2.2} />
      {/* Vertical slightly uneven bamboo stakes */}
      {Array.from({length: count + 1}, (_, i) => {
        const px = x + i * step;
        const dh = ((i * 17) % 13) - 6;
        const tilt = (((i * 7) % 5) - 2) * 0.8;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${y}) rotate(${tilt.toFixed(1)})`}>
            <rect x={-5} y={-(h + dh)} width={10} height={h + dh} rx={3} fill={i % 2 === 0 ? col : dark} stroke={LINE} strokeWidth={2.2} />
          </g>
        );
      })}
    </g>
  );
};

/** Roadside wild grass tuft with tiny country flowers. */
export const GrassTuft: React.FC<{x: number; y?: number; s?: number; night?: boolean; flower?: boolean}> = ({x, y = BASE, s = 1, night = false, flower = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round">
    <path
      d="M -18 0 Q -26 -20 -34 -28 M -10 0 Q -14 -26 -16 -36 M -2 0 Q -1 -28 3 -40 M 6 0 Q 12 -24 20 -34 M 14 0 Q 24 -18 32 -24"
      fill="none"
      stroke={night ? "#1f3c2e" : "#4b7f36"}
      strokeWidth={4.2}
    />
    <path d="M -8 0 Q -10 -18 -11 -26 M 3 0 Q 6 -20 12 -28" fill="none" stroke={night ? "#2d5240" : "#71a94b"} strokeWidth={2.4} />
    {flower && !night && (
      <>
        <circle cx={-15} cy={-36} r={3.6} fill="#fff3b0" stroke={LINE} strokeWidth={1.2} />
        <circle cx={19} cy={-33} r={3.2} fill="#f7b2c4" stroke={LINE} strokeWidth={1.2} />
      </>
    )}
  </g>
);

/**
 * Authentic Vietnamese country house (Nhà tranh vách đất / Nhà ngói 3 gian có hiên cột gỗ & mành tre).
 * All proportions scale cleanly with `w` and `h` so both hero front houses and distant village cottages read naturally.
 */
export const House: React.FC<{x: number; w?: number; h?: number; wall: string; roof: string; thatch?: boolean; lit?: boolean; base?: number; /** Only the left window */ oneWindow?: boolean}> = ({x, w = 640, h = 300, wall, roof, thatch, lit, base = BASE - 20, oneWindow}) => {
  const top = base - h;
  const pane = lit ? "#ffd97f" : "#56686e";
  const roofH = Math.min(156, h * 0.56);
  const overhang = Math.min(58, w * 0.11);
  const doorW = Math.min(136, w * 0.23);
  const doorH = Math.min(204, h * 0.72);
  const winW = Math.min(116, w * 0.18);
  const winH = Math.min(96, h * 0.36);
  const winY = base - h * 0.68;
  const leftWinX = x + w * 0.11;
  const rightWinX = x + w * 0.89 - winW;
  const thatchDark = shadeHex(roof, -24);
  const thatchHi = shadeHex(roof, 24);

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Ground foundation plinth & shadow */}
      <ellipse cx={x + w / 2} cy={base + 14} rx={w * 0.56} ry={14} fill="#1f1812" opacity={0.22} />
      <Box x={x - 16} y={base - 6} w={w + 32} h={20} fill="#8a7965" r={3} sw={3.2} />

      {/* Mud/plaster wall with subtle aged plaster weathering & under-eaves veranda shadow */}
      <Box x={x} y={top} w={w} h={h - 4} fill={wall} r={3} sw={3.6} />
      <rect x={x + 2} y={top + 2} width={w - 4} height={h * 0.24} fill="#261911" opacity={0.22} />

      {/* Rolled bamboo porch blind (mành tre cuốn dưới mái hiên — signature detail from Vietnamese rural cottages!) */}
      <rect x={x + w * 0.06} y={top + h * 0.06} width={w * 0.88} height={Math.max(10, h * 0.07)} rx={5} fill="#b5925d" stroke={LINE} strokeWidth={2.4} />
      <line x1={x + w * 0.08} y1={top + h * 0.095} x2={x + w * 0.92} y2={top + h * 0.095} stroke="#785a32" strokeWidth={1.8} opacity={0.65} />

      {/* Double wooden rustic plank door with crossbar bracing */}
      <Box x={x + w / 2 - doorW / 2} y={base - doorH - 4} w={doorW} h={doorH} fill="#362218" r={2} sw={3.2} />
      <Box x={x + w / 2 - doorW * 0.44} y={base - doorH + 4} w={doorW * 0.41} h={doorH - 12} fill="#5c3c28" sw={2.2} />
      <Box x={x + w / 2 + doorW * 0.03} y={base - doorH + 4} w={doorW * 0.41} h={doorH - 12} fill="#5c3c28" sw={2.2} />
      <line x1={x + w / 2 - doorW * 0.42} y1={base - doorH * 0.52} x2={x + w / 2 + doorW * 0.42} y2={base - doorH * 0.52} stroke="#362218" strokeWidth={2.5} />

      {/* Barred wooden village windows */}
      {(oneWindow ? [leftWinX] : [leftWinX, rightWinX]).map((wx) => (
        <g key={wx}>
          <Box x={wx - 4} y={winY - 4} w={winW + 8} h={winH + 8} fill="#4d3221" r={2} sw={2.6} />
          <Box x={wx} y={winY} w={winW} h={winH} fill={pane} sw={2.2} />
          {[0.25, 0.5, 0.75].map((k) => (
            <line key={k} x1={wx + winW * k} y1={winY} x2={wx + winW * k} y2={winY + winH} stroke="#3a2518" strokeWidth={2.6} />
          ))}
          {lit && <rect x={wx - 6} y={winY - 6} width={winW + 12} height={winH + 12} rx={6} fill="#ffd275" opacity={0.18} />}
        </g>
      ))}

      {/* Wooden veranda columns (hàng cột gỗ hiên) */}
      {[x + 12, x + w * 0.33, x + w * 0.67, x + w - 24].map((px, i) => (
        <rect key={i} x={px} y={top + 8} width={Math.max(10, w * 0.022)} height={h - 14} fill="#5a3e28" stroke={LINE} strokeWidth={2.4} />
      ))}

      {/* Roof: rugged layered Vietnamese thatch (mái tranh dày có tua rạ) OR weathered red tiles (mái ngói âm dương) */}
      {thatch ? (
        <g>
          <path
            d={`M ${x - overhang} ${top + 18}
                Q ${x + w * 0.06} ${top - roofH * 0.55} ${x + w * 0.18} ${top - roofH}
                L ${x + w * 0.82} ${top - roofH}
                Q ${x + w * 0.94} ${top - roofH * 0.55} ${x + w + overhang} ${top + 18}
                Q ${x + w * 0.84} ${top + 28} ${x + w * 0.66} ${top + 18}
                Q ${x + w * 0.5} ${top + 29} ${x + w * 0.34} ${top + 18}
                Q ${x + w * 0.16} ${top + 28} ${x - overhang} ${top + 18} Z`}
            fill={roof}
            stroke={LINE}
            strokeWidth={3.8}
          />
          {/* Sunlit upper thatch crest + shaded lower overhang */}
          <path
            d={`M ${x + w * 0.18} ${top - roofH} L ${x + w * 0.82} ${top - roofH} L ${x + w * 0.92} ${top - roofH * 0.42} L ${x + w * 0.08} ${top - roofH * 0.42} Z`}
            fill={thatchHi}
            opacity={0.28}
          />
          <path d={`M ${x - overhang + 8} ${top + 10} Q ${x + w * 0.5} ${top + 24} ${x + w + overhang - 8} ${top + 10}`} fill="none" stroke={thatchDark} strokeWidth={8} opacity={0.55} />
          {/* Dense straw thatch lines */}
          {Array.from({length: 20}, (_, i) => {
            const k = i / 19;
            return (
              <line
                key={i}
                x1={x + w * 0.18 + k * w * 0.64}
                y1={top - roofH + 8}
                x2={x - overhang * 0.7 + k * (w + overhang * 1.4)}
                y2={top + 16}
                stroke={LINE}
                strokeWidth={2}
                opacity={0.36}
              />
            );
          })}
          {/* Bamboo ridge cap */}
          <line x1={x + w * 0.16} y1={top - roofH} x2={x + w * 0.84} y2={top - roofH} stroke={thatchDark} strokeWidth={8} />
        </g>
      ) : (
        <g>
          <Path d={`M ${x - overhang} ${top + 14} L ${x + w * 0.18} ${top - roofH} L ${x + w * 0.82} ${top - roofH} L ${x + w + overhang} ${top + 14} Z`} fill={roof} sw={3.8} />
          {[0.22, 0.44, 0.66, 0.84].map((k) => {
            const ry = top + 14 - k * (roofH + 14);
            const inset = k * (overhang + w * 0.18);
            return <line key={k} x1={x - overhang + inset} y1={ry} x2={x + w + overhang - inset} y2={ry} stroke={LINE} strokeWidth={2.2} opacity={0.42} />;
          })}
          {Array.from({length: 14}, (_, i) => {
            const k = (i + 0.5) / 14;
            return (
              <line
                key={i}
                x1={x + w * 0.18 + k * w * 0.64}
                y1={top - roofH + 4}
                x2={x - overhang + k * (w + overhang * 2)}
                y2={top + 12}
                stroke={LINE}
                strokeWidth={1.8}
                opacity={0.28}
              />
            );
          })}
          <line x1={x + w * 0.17} y1={top - roofH} x2={x + w * 0.83} y2={top - roofH} stroke={thatchDark} strokeWidth={7} />
        </g>
      )}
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
