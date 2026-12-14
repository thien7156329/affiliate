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

export const Smoke: React.FC<{x: number; y: number; frame: number; h?: number; phase?: number; color?: string}> = ({x, y, frame, h = 120, phase = 0, color = "#e8e2d8"}) => {
  const w = (k: number) => Math.sin(frame / 17 + phase + k) * 12 * k;
  return <path d={`M ${x} ${y} C ${x + w(0.5)} ${y - h * 0.3}, ${x + w(1.3)} ${y - h * 0.6}, ${x + w(2)} ${y - h}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" opacity={0.35} />;
};

export const Flame: React.FC<{x: number; y: number; s?: number; frame: number; phase?: number}> = ({x, y, s = 1, frame, phase = 0}) => {
  const k = 1 + 0.12 * Math.sin(frame / 3.1 + phase) + 0.07 * Math.sin(frame / 1.9 + phase * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 0 ${-44 * k} C 20 ${-18 * k}, 18 0, 0 2 C -18 0, -20 ${-18 * k}, 0 ${-44 * k} Z`} fill="#ff9d2e" />
      <path d={`M 0 ${-24 * k} C 10 -9, 9 0, 0 0 C -9 0, -10 -9, 0 ${-24 * k} Z`} fill="#ffe38a" />
    </g>
  );
};

export const Candle: React.FC<{x: number; y: number; frame: number; id: string}> = ({x, y, frame, id}) => (
  <g>
    <Glow id={id} x={x} y={y - 78} r={90} opacity={0.5} />
    <Box x={x - 9} y={y - 58} w={18} h={58} fill="#b3342b" r={3} sw={3} />
    <Flame x={x} y={y - 58} s={0.55} frame={frame} phase={x} />
  </g>
);

/** Porcelain incense bowl with three burning sticks. */
export const IncenseBowl: React.FC<{x: number; y: number; frame: number; s?: number}> = ({x, y, frame, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-14, 0, 14].map((dx, i) => (
      <g key={dx}>
        <line x1={dx * 0.5} y1={-40} x2={dx} y2={-112} stroke="#8a5a32" strokeWidth={4} />
        <circle cx={dx} cy={-113} r={3.5} fill="#ff7a30" />
        <Smoke x={dx} y={-118} frame={frame} h={90} phase={i * 1.7 + x} />
      </g>
    ))}
    <Path d="M -40 -44 L 40 -44 C 40 -10, 22 0, 0 0 C -22 0, -40 -10, -40 -44 Z" fill="#eae6da" />
    <Path d="M -30 -28 Q 0 -16 30 -28" stroke="#4a6fa5" sw={4} />
  </g>
);

export const Clock: React.FC<{x: number; y: number; r?: number; frame: number}> = ({x, y, r = 44, frame}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#f4efe2" stroke={LINE} strokeWidth={7} />
    <line x1={x} y1={y} x2={x - r * 0.4} y2={y - r * 0.25} stroke={LINE} strokeWidth={6} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + r * 0.15} y2={y - r * 0.68} stroke={LINE} strokeWidth={4} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(frame / 30) * r * 0.7} y2={y - Math.cos(frame / 30) * r * 0.7} stroke="#b3342b" strokeWidth={2} />
  </g>
);

export const Calendar: React.FC<{x: number; y: number; day: number; s?: number}> = ({x, y, day, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Box x={-46} y={0} w={92} h={116} fill="#f6f1e4" />
    <Box x={-46} y={0} w={92} h={30} fill="#b3342b" r={4} />
    <text x={0} y={90} textAnchor="middle" fontSize={52} fontWeight={800} fill={LINE} fontFamily="Be Vietnam Pro, serif">{day}</text>
  </g>
);

export const HangLamp: React.FC<{x: number; y?: number; frame: number; id: string; on: boolean}> = ({x, y = 150, frame, id, on}) => {
  const sway = Math.sin(frame / 55 + x) * 1.4;
  return (
    <g transform={`rotate(${sway} ${x} 0)`}>
      <line x1={x} y1={0} x2={x} y2={y} stroke={LINE} strokeWidth={4} />
      <Path d={`M ${x - 52} ${y + 36} L ${x - 24} ${y} L ${x + 24} ${y} L ${x + 52} ${y + 36} Z`} fill="#d9cfae" />
      {on && <ellipse cx={x} cy={y + 42} rx={20} ry={9} fill="#ffe9ac" />}
      {on && <Glow id={id} x={x} y={y + 90} r={420} opacity={0.34} />}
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
export const House: React.FC<{x: number; w?: number; h?: number; wall: string; roof: string; thatch?: boolean; lit?: boolean; base?: number}> = ({x, w = 640, h = 300, wall, roof, thatch, lit, base = BASE - 20}) => {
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
      {[x + 60, x + w - 190].map((wx) => (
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
