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

/** Porcelain incense bowl with ash mound, lotus motif, glaze highlight, and three burning sticks. */
export const IncenseBowl: React.FC<{x: number; y: number; frame: number; s?: number}> = ({x, y, frame, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* gentle ash mound */}
    <ellipse cx={0} cy={-43} rx={30} ry={7} fill="#a8a298" stroke={LINE} strokeWidth={2.5} />
    {[-14, 0, 14].map((dx, i) => (
      <g key={dx}>
        <line x1={dx * 0.5} y1={-40} x2={dx} y2={-112} stroke="#8a5a32" strokeWidth={3.6} strokeLinecap="round" />
        <circle cx={dx} cy={-113} r={4.5} fill="#ff7a30" opacity={0.35} />
        <circle cx={dx} cy={-113} r={2.8} fill="#ffb25a" />
        <Smoke x={dx} y={-118} frame={frame} h={96} phase={i * 1.7 + x} />
      </g>
    ))}
    <Path d="M -40 -44 L 40 -44 C 40 -10, 22 0, 0 0 C -22 0, -40 -10, -40 -44 Z" fill="#eae6da" />
    {/* rim band & ceramic blue dragon/lotus accent + specular sheen */}
    <Path d="M -36 -36 Q 0 -27 36 -36" stroke="#4a6fa5" sw={3} />
    <Path d="M -26 -22 Q 0 -10 26 -22" stroke="#4a6fa5" sw={3.5} />
    <path d="M -28 -38 C -26 -20, -18 -10, -10 -7" fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" opacity={0.45} />
    <Box x={-26} y={-3} w={52} h={7} fill="#d6d0c0" r={3} sw={3} />
  </g>
);

export const Clock: React.FC<{x: number; y: number; r?: number; frame: number}> = ({x, y, r = 44, frame}) => (
  <g>
    <circle cx={x + 4} cy={y + 6} r={r + 2} fill="rgba(15,10,8,0.22)" />
    <circle cx={x} cy={y} r={r + 5} fill="#6b4528" stroke={LINE} strokeWidth={4} />
    <circle cx={x} cy={y} r={r} fill="#f4efe2" stroke={LINE} strokeWidth={3.5} />
    {/* 12 dial ticks */}
    {Array.from({length: 12}, (_, i) => {
      const a = (i * Math.PI) / 6;
      const r1 = i % 3 === 0 ? r * 0.72 : r * 0.8;
      const r2 = r * 0.9;
      return <line key={i} x1={x + Math.sin(a) * r1} y1={y - Math.cos(a) * r1} x2={x + Math.sin(a) * r2} y2={y - Math.cos(a) * r2} stroke={LINE} strokeWidth={i % 3 === 0 ? 3.2 : 1.8} strokeLinecap="round" />;
    })}
    <line x1={x} y1={y} x2={x - r * 0.42} y2={y - r * 0.25} stroke={LINE} strokeWidth={5.5} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + r * 0.15} y2={y - r * 0.65} stroke={LINE} strokeWidth={3.8} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(frame / 30) * r * 0.7} y2={y - Math.cos(frame / 30) * r * 0.7} stroke="#b3342b" strokeWidth={2} />
    <circle cx={x} cy={y} r={4} fill={LINE} />
  </g>
);

export const Calendar: React.FC<{x: number; y: number; day: number; s?: number}> = ({x, y, day, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-42} y={6} width={92} height={116} rx={6} fill="rgba(15,10,8,0.2)" />
    <Box x={-46} y={0} w={92} h={116} fill="#f6f1e4" />
    <Box x={-46} y={0} w={92} h={32} fill="#b3342b" r={4} />
    <line x1={-32} y1={16} x2={32} y2={16} stroke="#f5d98a" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    <circle cx={0} cy={-6} r={5} fill="#5e432c" stroke={LINE} strokeWidth={2} />
    <line x1={-36} y1={104} x2={36} y2={104} stroke="#d4cbb8" strokeWidth={2} />
    <text x={0} y={90} textAnchor="middle" fontSize={50} fontWeight={800} fill={LINE} fontFamily="Be Vietnam Pro, serif">{day}</text>
  </g>
);

export const HangLamp: React.FC<{x: number; y?: number; frame: number; id: string; on: boolean}> = ({x, y = 150, frame, id, on}) => {
  const sway = Math.sin(frame / 55 + x) * 1.4;
  return (
    <g transform={`rotate(${sway} ${x} 0)`}>
      <Box x={x - 16} y={-4} w={32} h={16} fill="#3a2a20" r={4} sw={3} />
      <line x1={x} y1={12} x2={x} y2={y} stroke={LINE} strokeWidth={4} />
      {/* warm downward light cone when lit */}
      {on && <path d={`M ${x - 42} ${y + 36} L ${x - 240} ${y + 520} L ${x + 240} ${y + 520} L ${x + 42} ${y + 36} Z`} fill="#ffd88c" opacity={0.07} />}
      <Path d={`M ${x - 56} ${y + 38} L ${x - 24} ${y} L ${x + 24} ${y} L ${x + 56} ${y + 38} Z`} fill="#d9cfae" />
      <path d={`M ${x - 44} ${y + 34} H ${x + 44}`} stroke="#8f7e5e" strokeWidth={3} />
      {on && <ellipse cx={x} cy={y + 42} rx={22} ry={10} fill="#fff1be" />}
      {on && <Glow id={id} x={x} y={y + 90} r={440} opacity={0.36} />}
    </g>
  );
};

/** Window on a wall: layered sky, glass reflections, exterior silhouette, recessed wooden sill & pleated curtain. */
export const Window: React.FC<{x: number; y: number; w?: number; h?: number; time: string; frame: number; bars?: boolean; curtain?: string}> = ({x, y, w = 230, h = 290, time, frame, bars = true, curtain}) => {
  const sky = time === "night" ? "#152142" : time === "dusk" ? "#cf6f42" : "#9bd0eb";
  const horizon = time === "night" ? "#0d1729" : time === "dusk" ? "#8c4632" : "#5e8f68";
  const flap = Math.sin(frame / 38) * 11;
  return (
    <g>
      {/* outer wooden casing shadow + frame */}
      <rect x={x - 12} y={y - 10} width={w + 24} height={h + 24} rx={6} fill="rgba(15,10,8,0.22)" />
      <Box x={x - 10} y={y - 10} w={w + 20} h={h + 18} fill="#5e3d26" r={5} />
      <Box x={x} y={y} w={w} h={h} fill={sky} r={2} />
      {/* distant exterior foliage / hillside inside window */}
      <path d={`M ${x} ${y + h} V ${y + h * 0.74} Q ${x + w * 0.35} ${y + h * 0.62} ${x + w * 0.7} ${y + h * 0.72} T ${x + w} ${y + h * 0.68} V ${y + h} Z`} fill={horizon} opacity={0.85} />
      {time === "night" && (
        <g>
          <circle cx={x + w * 0.7} cy={y + h * 0.24} r={34} fill="#cfe0ff" opacity={0.14} />
          <circle cx={x + w * 0.7} cy={y + h * 0.24} r={19} fill="#f4efd8" />
          <circle cx={x + w * 0.25} cy={y + h * 0.18} r={2} fill="#fff" opacity={0.75} />
          <circle cx={x + w * 0.46} cy={y + h * 0.34} r={1.8} fill="#fff" opacity={0.65} />
        </g>
      )}
      {time === "day" && (
        <g opacity={0.85}>
          <ellipse cx={x + w * 0.42} cy={y + h * 0.28} rx={48} ry={16} fill="#fff" />
          <ellipse cx={x + w * 0.56} cy={y + h * 0.22} rx={28} ry={13} fill="#fff" />
        </g>
      )}
      {/* diagonal glass sheen */}
      <path d={`M ${x + 18} ${y + h * 0.42} L ${x + w * 0.48} ${y + 12} M ${x + 28} ${y + h * 0.58} L ${x + w * 0.72} ${y + 18}`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={time === "night" ? 0.08 : 0.2} />
      {bars && [1, 2, 3].map((i) => <line key={i} x1={x + (w * i) / 4} y1={y} x2={x + (w * i) / 4} y2={y + h} stroke={LINE} strokeWidth={5} />)}
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#5e3d26" strokeWidth={9} />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={LINE} strokeWidth={4} />
      <Box x={x - 18} y={y + h - 4} w={w + 36} h={22} fill="#724d33" />
      <line x1={x - 14} y1={y + h} x2={x + w + 14} y2={y + h} stroke="#9c6f4b" strokeWidth={2.5} opacity={0.65} />
      {curtain && (
        <g>
          <line x1={x - 32} y1={y - 18} x2={x + w + 32} y2={y - 18} stroke="#4a311f" strokeWidth={7} strokeLinecap="round" />
          <Path d={`M ${x - 24} ${y - 18} L ${x + w * 0.34} ${y - 18} C ${x + w * 0.24} ${y + h * 0.4}, ${x + w * 0.3 + flap} ${y + h * 0.75}, ${x + w * 0.12 + flap} ${y + h + 30} L ${x - 30} ${y + h + 20} Z`} fill={curtain} sw={3} />
          <path d={`M ${x - 6} ${y - 12} Q ${x + w * 0.08 + flap * 0.4} ${y + h * 0.5} ${x - 8 + flap * 0.8} ${y + h + 16}`} fill="none" stroke="rgba(40,30,22,0.22)" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

export const Door: React.FC<{x: number; w?: number; h?: number; fill?: string; open?: boolean; base?: number}> = ({x, w = 220, h = 520, fill = "#5d3b28", open, base = BASE}) => (
  <g>
    <Box x={x - 18} y={base - h - 18} w={w + 36} h={h + 18} fill="#432c1f" r={3} />
    <Box x={x} y={base - h} w={w} h={h} fill={open ? "#0f0b0c" : fill} r={2} />
    {open ? (
      <path d={`M ${x} ${base - h} L ${x + 36} ${base - h + 22} V ${base - 10} L ${x} ${base} Z`} fill="#3b2519" stroke={LINE} strokeWidth={3} />
    ) : (
      <>
        <Box x={x + 24} y={base - h + 36} w={w - 48} h={h * 0.36} fill="rgba(0,0,0,0.09)" r={4} sw={3.5} />
        <Box x={x + 24} y={base - h * 0.46} w={w - 48} h={h * 0.35} fill="rgba(0,0,0,0.09)" r={4} sw={3.5} />
        {/* subtle vertical wood grain */}
        {[0.32, 0.68].map((k) => <line key={k} x1={x + w * k} y1={base - h + 8} x2={x + w * k} y2={base - 8} stroke="rgba(255,235,205,0.08)" strokeWidth={2.5} />)}
        <rect x={x + w - 34} y={base - h * 0.5 - 16} width={14} height={32} rx={4} fill="#a8843e" stroke={LINE} strokeWidth={2.5} />
        <circle cx={x + w - 27} cy={base - h * 0.5} r={8} fill="#e2be64" stroke={LINE} strokeWidth={2.8} />
      </>
    )}
    <Box x={x - 22} y={base - 6} w={w + 44} h={10} fill="#6b5848" r={2} sw={3} />
  </g>
);

export const Wardrobe: React.FC<{x: number; w?: number; h?: number; fill?: string}> = ({x, w = 240, h = 520, fill = "#6e3b27"}) => (
  <g>
    <rect x={x + 8} y={BASE - h - 10} width={w} height={h} rx={6} fill="rgba(15,10,8,0.22)" />
    <Box x={x} y={BASE - h} w={w} h={h - 22} fill={fill} />
    {/* decorative crown cornice + bottom plinth */}
    <Box x={x - 14} y={BASE - h - 24} w={w + 28} h={26} fill={fill} />
    <line x1={x - 8} y1={BASE - h - 16} x2={x + w + 8} y2={BASE - h - 16} stroke="rgba(255,220,180,0.22)" strokeWidth={3} />
    {/* recessed door panels */}
    <Box x={x + 18} y={BASE - h + 26} w={w / 2 - 28} h={h - 110} fill="rgba(0,0,0,0.08)" r={4} sw={3} />
    <Box x={x + w / 2 + 10} y={BASE - h + 26} w={w / 2 - 28} h={h - 110} fill="rgba(0,0,0,0.08)" r={4} sw={3} />
    <line x1={x + w / 2} y1={BASE - h} x2={x + w / 2} y2={BASE - 22} stroke={LINE} strokeWidth={4} />
    {[x + w / 2 - 18, x + w / 2 + 18].map((cx) => <circle key={cx} cx={cx} cy={BASE - h * 0.5} r={7} fill="#d8b25a" stroke={LINE} strokeWidth={3} />)}
    <Box x={x + 14} y={BASE - 22} w={22} h={26} fill={LINE} sw={0} />
    <Box x={x + w - 36} y={BASE - 22} w={22} h={26} fill={LINE} sw={0} />
  </g>
);

export const Table: React.FC<{x: number; w?: number; h?: number; fill?: string; base?: number}> = ({x, w = 300, h = 160, fill = "#7a5234", base = BASE}) => (
  <g>
    <ellipse cx={x + w / 2} cy={base + 6} rx={w * 0.48} ry={10} fill="rgba(15,10,8,0.22)" />
    <Box x={x + 18} y={base - h} w={18} h={h + 8} fill={fill} />
    <Box x={x + w - 36} y={base - h} w={18} h={h + 8} fill={fill} />
    <Box x={x + 28} y={base - h + 2} w={w - 56} h={22} fill={fill} sw={3} />
    <Box x={x} y={base - h - 18} w={w} h={26} fill={fill} />
    <line x1={x + 10} y1={base - h - 11} x2={x + w - 10} y2={base - h - 11} stroke="rgba(255,235,200,0.25)" strokeWidth={3} strokeLinecap="round" />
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

/** Back wall + floor of a room with soft atmospheric lighting, crown trim, wainscoting, wood grain & floor depth shadow. */
export const Room: React.FC<{wall: string; low?: string; floor: string; planks?: boolean; tiles?: boolean}> = ({wall, low, floor, planks, tiles}) => (
  <g>
    <defs>
      <radialGradient id="room-wall-light" cx="50%" cy="22%" r="68%">
        <stop offset="0%" stopColor="#fff7e6" stopOpacity="0.14" />
        <stop offset="62%" stopColor="#000000" stopOpacity="0" />
        <stop offset="100%" stopColor="#120c09" stopOpacity="0.28" />
      </radialGradient>
      <linearGradient id="room-floor-depth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0f0a08" stopOpacity="0.32" />
        <stop offset="28%" stopColor="#0f0a08" stopOpacity="0.04" />
        <stop offset="100%" stopColor="#0f0a08" stopOpacity="0.22" />
      </linearGradient>
    </defs>
    <rect x={-60} y={-60} width={2040} height={BASE + 60} fill={wall} />
    {/* top ceiling molding beam */}
    <rect x={-60} y={-10} width={2040} height={28} fill="rgba(22,15,11,0.28)" />
    <line x1={-60} y1={18} x2={1980} y2={18} stroke={LINE} strokeWidth={3} opacity={0.4} />
    {planks && (
      <g>
        {Array.from({length: 17}, (_, i) => (
          <g key={i}>
            <line x1={i * 120 + 20} y1={18} x2={i * 120 + 20} y2={BASE} stroke={LINE} strokeWidth={4} opacity={0.42} />
            <line x1={i * 120 + 54} y1={40 + (i % 3) * 45} x2={i * 120 + 54} y2={BASE - 40} stroke="rgba(255,235,205,0.07)" strokeWidth={3} />
          </g>
        ))}
        {/* horizontal timber mid-rail */}
        <rect x={-60} y={BASE - 280} width={2040} height={18} fill="rgba(28,18,12,0.32)" />
      </g>
    )}
    {low && <rect x={-60} y={BASE - 270} width={2040} height={270} fill={low} />}
    {low && (
      <>
        <rect x={-60} y={BASE - 284} width={2040} height={14} fill="#d8d0bd" opacity={0.82} />
        <rect x={-60} y={BASE - 270} width={2040} height={9} fill="rgba(15,10,8,0.22)" />
      </>
    )}
    {/* baseboard skirting */}
    <rect x={-60} y={BASE - 20} width={2040} height={20} fill="rgba(22,15,11,0.38)" />
    {/* ambient wall lighting vignette */}
    <rect x={-60} y={-60} width={2040} height={BASE + 60} fill="url(#room-wall-light)" />
    {/* floor + depth shadow */}
    <rect x={-60} y={BASE} width={2040} height={320} fill={floor} />
    <rect x={-60} y={BASE} width={2040} height={320} fill="url(#room-floor-depth)" />
    <line x1={-60} y1={BASE} x2={1980} y2={BASE} stroke={LINE} strokeWidth={6} />
    {tiles && (
      <g stroke={LINE} strokeWidth={2.5} opacity={0.28}>
        {[868, 922, 992, 1076].map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} />)}
        {Array.from({length: 25}, (_, i) => <line key={i} x1={960 + (i - 12) * 100} y1={BASE} x2={960 + (i - 12) * 168} y2={1090} />)}
      </g>
    )}
  </g>
);

export const Cloud: React.FC<{x: number; y: number; s?: number; opacity?: number; fill?: string}> = ({x, y, s = 1, opacity = 0.9, fill = "#fff"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={4} cy={10} rx={126} ry={28} fill="rgba(100,115,145,0.16)" />
    <g fill={fill}>
      <ellipse cx={0} cy={0} rx={130} ry={34} />
      <ellipse cx={-52} cy={-22} rx={64} ry={34} />
      <ellipse cx={42} cy={-30} rx={74} ry={42} />
      <ellipse cx={92} cy={-10} rx={44} ry={24} />
    </g>
  </g>
);

/** Sky of the time of day with 3-stop atmospheric gradient, cratered moon / sun halo, drifting clouds or twinkling stars. */
export const Sky: React.FC<{time: string; frame: number; seed: number; id: string; noMoon?: boolean}> = ({time, frame, seed, id, noMoon}) => {
  const [a, mid, b] =
    time === "night"
      ? ["#070b22", "#162448", "#2d436e"]
      : time === "dusk"
        ? ["#6c2d3a", "#c45b3e", "#f4b86d"]
        : ["#4fa2de", "#8fcceb", "#dff4fa"];
  return (
    <g>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={a} />
        <stop offset="55%" stopColor={mid} />
        <stop offset="100%" stopColor={b} />
      </linearGradient>
      <rect x={-60} y={-60} width={2040} height={1000} fill={`url(#${id})`} />
      {time === "night" ? (
        <g>
          {Array.from({length: 92}, (_, i) => (
            <circle key={i} cx={rnd(seed, `sx${i}`) * 1920} cy={rnd(seed, `sy${i}`) * 490} r={0.9 + rnd(seed, `sr${i}`) * 2.2} fill="#fff" opacity={0.28 + 0.48 * Math.sin(frame / 22 + i)} />
          ))}
          {/* a few bright 4-point twinkling stars */}
          {[0, 1, 2, 3, 4].map((i) => {
            const sx = 180 + rnd(seed, `bsx${i}`) * 1560;
            const sy = 55 + rnd(seed, `bsy${i}`) * 240;
            const op = 0.35 + 0.5 * Math.sin(frame / 18 + i * 2.1);
            return <path key={i} d={`M ${sx} ${sy - 7} L ${sx} ${sy + 7} M ${sx - 7} ${sy} L ${sx + 7} ${sy}`} stroke="#eef6ff" strokeWidth={1.6} strokeLinecap="round" opacity={op} />;
          })}
          {/* subtle wispy night cloud bands */}
          {[0, 1, 2].map((i) => (
            <Cloud key={i} x={((rnd(seed, `nc${i}`) * 2200 + frame * (0.12 + i * 0.04)) % 2200) - 180} y={130 + i * 95} s={1.05 + i * 0.25} opacity={0.11} fill="#9eb8e2" />
          ))}
          {!noMoon && (
            <>
              <Glow id={`${id}m`} x={1520} y={170} r={260} color="#dfe6ff" opacity={0.36} />
              <circle cx={1520} cy={170} r={52} fill="#f2eed9" />
              <circle cx={1504} cy={156} r={10} fill="#ded8bf" opacity={0.55} />
              <circle cx={1538} cy={182} r={14} fill="#ded8bf" opacity={0.45} />
              <circle cx={1524} cy={146} r={6} fill="#ded8bf" opacity={0.5} />
            </>
          )}
        </g>
      ) : (
        <g>
          <Glow id={`${id}sun`} x={time === "dusk" ? 430 : 1560} y={time === "dusk" ? 420 : 150} r={time === "dusk" ? 260 : 190} color={time === "dusk" ? "#ffbe6b" : "#fff5c4"} opacity={0.44} />
          <circle cx={time === "dusk" ? 430 : 1560} cy={time === "dusk" ? 420 : 150} r={time === "dusk" ? 86 : 56} fill={time === "dusk" ? "#ffd489" : "#fff6c8"} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Cloud key={i} x={((rnd(seed, `c${i}`) * 2300 + frame * (0.16 + i * 0.06)) % 2300) - 190} y={76 + i * 64} s={0.75 + rnd(seed, `cs${i}`) * 0.72} opacity={time === "dusk" ? 0.55 : 0.88} fill={time === "dusk" ? "#ffd9c2" : "#fff"} />
          ))}
        </g>
      )}
      {/* soft atmospheric horizon haze */}
      <rect x={-60} y={440} width={2040} height={220} fill={time === "night" ? "#2d436e" : time === "dusk" ? "#f4b86d" : "#eef8fc"} opacity={time === "night" ? 0.16 : 0.24} />
    </g>
  );
};

/** Three-layer atmospheric hills (distant misty mountain peaks → mid treeline ridge → near hillside) for storybook depth. */
export const Hills: React.FC<{y: number; color: string; seed: number; k: string}> = ({y, color, seed, k}) => {
  let peak = `M -60 ${y + 120} L -60 ${y - 48}`;
  let far = `M -60 ${y + 120} L -60 ${y - 24}`;
  let near = `M -60 ${y + 120} L -60 ${y}`;
  for (let i = 0; i < 6; i++) {
    peak += ` Q ${i * 340 + 140} ${y - 118 - rnd(seed, `${k}p${i}`) * 95}, ${(i + 1) * 340 - 60} ${y - 46 - rnd(seed, `${k}pe${i}`) * 30}`;
    far += ` Q ${i * 340 + 180} ${y - 78 - rnd(seed, `${k}f${i}`) * 74}, ${(i + 1) * 340 - 60} ${y - 22 - rnd(seed, `${k}fe${i}`) * 24}`;
    near += ` Q ${i * 340 + 110} ${y - 44 - rnd(seed, `${k}${i}`) * 64}, ${(i + 1) * 340 - 60} ${y - rnd(seed, `${k}e${i}`) * 24}`;
  }
  return (
    <g>
      <path d={`${peak} L 1980 ${y + 120} Z`} fill={color} opacity={0.32} />
      <path d={`${far} L 1980 ${y + 120} Z`} fill={color} opacity={0.62} />
      <path d={`${near} L 1980 ${y + 120} Z`} fill={color} />
    </g>
  );
};

export const Ground: React.FC<{fill: string; y?: number}> = ({fill, y = BASE - 40}) => (
  <g>
    <defs>
      <linearGradient id="ground-depth-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
        <stop offset="45%" stopColor="#000000" stopOpacity="0" />
        <stop offset="100%" stopColor="#0c0806" stopOpacity="0.28" />
      </linearGradient>
    </defs>
    <rect x={-60} y={y} width={2040} height={1140 - y} fill={fill} />
    <rect x={-60} y={y} width={2040} height={1140 - y} fill="url(#ground-depth-shade)" />
    <line x1={-60} y1={y} x2={1980} y2={y} stroke={LINE} strokeWidth={4} opacity={0.45} />
    {/* subtle textured soil/grass strokes across midground */}
    {[140, 390, 680, 1020, 1340, 1660].map((gx, i) => (
      <path key={gx} d={`M ${gx} ${y + 28 + (i % 3) * 26} q 28 -4 56 0`} fill="none" stroke="rgba(20,15,12,0.16)" strokeWidth={3} strokeLinecap="round" />
    ))}
  </g>
);

export const Tree: React.FC<{x: number; y?: number; s?: number; frame: number; leaf?: string}> = ({x, y = BASE, s = 1, frame, leaf = "#4e8a45"}) => {
  const sway = Math.sin(frame / 48 + x) * 4.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={5} rx={68} ry={13} fill="rgba(15,10,8,0.24)" />
      {/* organic flared trunk + forked branches */}
      <Path d="M -30 0 Q -16 -24 -13 -120 L -11 -225 L 11 -225 L 14 -120 Q 17 -24 32 0 Z" fill="#68472e" />
      <path d="M -8 -185 L -54 -235 M 8 -195 L 58 -245" fill="none" stroke="#5a3c26" strokeWidth={11} strokeLinecap="round" />
      <path d="M -8 -185 L -54 -235 M 8 -195 L 58 -245" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      <path d="M -8 -24 Q -5 -95 -6 -165 M 7 -45 Q 9 -115 5 -185" fill="none" stroke="rgba(28,18,12,0.34)" strokeWidth={3} strokeLinecap="round" />
      <g transform={`translate(${sway} 0)`}>
        {/* rich multi-cluster organic leafy crown */}
        <g fill={leaf} stroke={LINE} strokeWidth={4}>
          <circle cx={-88} cy={-238} r={62} />
          <circle cx={90} cy={-246} r={66} />
          <circle cx={-48} cy={-298} r={74} />
          <circle cx={52} cy={-304} r={76} />
          <circle cx={0} cy={-344} r={82} />
          <circle cx={0} cy={-246} r={70} stroke="none" />
        </g>
        {/* dappled lower canopy shadow, layered inner foliage scallops & top sunlight */}
        <ellipse cx={0} cy={-216} rx={118} ry={30} fill="rgba(10,18,14,0.24)" />
        <path d="M -98 -248 Q -72 -276 -46 -250 M -22 -306 Q 10 -336 42 -304 M 52 -254 Q 78 -280 102 -252 M -56 -324 Q -24 -356 8 -324" fill="none" stroke="rgba(12,24,14,0.24)" strokeWidth={5} strokeLinecap="round" />
        <path d="M -62 -356 Q -20 -392 34 -374 Q 72 -354 88 -314" fill="none" stroke="rgba(255,255,230,0.18)" strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={-66} cy={-270} rx={30} ry={16} fill="rgba(255,255,230,0.12)" />
        <ellipse cx={48} cy={-316} rx={26} ry={14} fill="rgba(255,255,230,0.12)" />
      </g>
    </g>
  );
};

/** Swaying Vietnamese bamboo grove (lũy tre làng) with layered depth stalks & feathery leaf sprays at multiple node heights. */
export const BambooGrove: React.FC<{x: number; y?: number; s?: number; frame: number; night?: boolean}> = ({x, y = BASE, s = 1, frame, night}) => {
  const backStalkC = night ? "#12241c" : "#3d6134";
  const stalkC = night ? "#1c3629" : "#568246";
  const leafC = night ? "#152b22" : "#3f7339";
  const stalks = [
    {dx: -54, h: 270, lean: -18, back: true},
    {dx: -38, h: 310, lean: -12, back: false},
    {dx: -18, h: 360, lean: -4, back: true},
    {dx: 0, h: 392, lean: 5, back: false},
    {dx: 22, h: 345, lean: 12, back: true},
    {dx: 42, h: 300, lean: 18, back: false},
    {dx: 58, h: 255, lean: 24, back: true},
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {stalks.map((st, i) => {
        const sw = Math.sin(frame / 44 + i * 1.1 + x * 0.01) * 5.5;
        const tx = st.dx + st.lean + sw;
        return (
          <g key={i} opacity={st.back ? 0.8 : 1}>
            <path d={`M ${st.dx} 0 Q ${st.dx + st.lean * 0.45} ${-st.h * 0.5} ${tx} ${-st.h}`} fill="none" stroke={LINE} strokeWidth={st.back ? 10 : 12} strokeLinecap="round" />
            <path d={`M ${st.dx} 0 Q ${st.dx + st.lean * 0.45} ${-st.h * 0.5} ${tx} ${-st.h}`} fill="none" stroke={st.back ? backStalkC : stalkC} strokeWidth={st.back ? 5.5 : 7} strokeLinecap="round" />
            {[0.24, 0.48, 0.72].map((k) => {
              const nx = st.dx + (tx - st.dx) * k;
              const ny = -st.h * k;
              return (
                <g key={k}>
                  <line x1={nx - 5} y1={ny} x2={nx + 5} y2={ny} stroke={LINE} strokeWidth={2.4} />
                  {k >= 0.48 && (
                    <path d={`M ${nx} ${ny} q ${st.lean >= 0 ? 22 : -22} -14 ${st.lean >= 0 ? 42 : -42} -4 q ${st.lean >= 0 ? -20 : 20} 11 ${st.lean >= 0 ? -42 : 42} 4 Z`} fill={leafC} stroke={LINE} strokeWidth={1.8} />
                  )}
                </g>
              );
            })}
            {[-46, -18, 16, 44].map((ang) => (
              <path key={ang} d={`M ${tx} ${-st.h + 18} q 28 -18 54 -6 q -26 14 -54 6 Z`} fill={leafC} stroke={LINE} strokeWidth={2} transform={`rotate(${ang} ${tx} ${-st.h + 18})`} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Traditional golden Vietnamese haystack (cây rơm) beside village houses. */
export const Haystack: React.FC<{x: number; y?: number; s?: number; night?: boolean}> = ({x, y = BASE, s = 1, night}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={78} ry={13} fill="rgba(15,10,8,0.24)" />
    <line x1={0} y1={-152} x2={0} y2={-186} stroke="#5a3c26" strokeWidth={8} strokeLinecap="round" />
    <Path d="M -72 0 C -78 -56, -54 -116, 0 -158 C 54 -116, 78 -56, 72 0 Q 0 12 -72 0 Z" fill={night ? "#5c4d2e" : "#cfa852"} />
    <path d="M -52 -30 Q 0 -18 52 -30 M -46 -68 Q 0 -56 46 -68 M -32 -106 Q 0 -96 32 -106" fill="none" stroke={night ? "#3d331e" : "#9c7830"} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
    <path d="M -24 -128 Q -6 -144 12 -130" fill="none" stroke="rgba(255,245,200,0.28)" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Roadside grass tuft & optional small wildflowers for rich foreground/midground depth. */
export const GrassTuft: React.FC<{x: number; y: number; s?: number; night?: boolean; flower?: boolean}> = ({x, y, s = 1, night, flower}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -18 0 Q -24 -22 -32 -30 M -6 0 Q -8 -28 -4 -40 M 6 0 Q 10 -24 18 -34 M 18 0 Q 24 -18 32 -24" fill="none" stroke={night ? "#1f3e2d" : "#4e803c"} strokeWidth={4.5} strokeLinecap="round" />
    {flower && !night && (
      <>
        <circle cx={-12} cy={-26} r={3.5} fill="#fef08a" stroke={LINE} strokeWidth={1.2} />
        <circle cx={14} cy={-28} r={3.2} fill="#fde68a" stroke={LINE} strokeWidth={1.2} />
      </>
    )}
  </g>
);

export const Palm: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE, s = 1, frame}) => {
  const sway = Math.sin(frame / 42 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M -14 0 Q 10 -200 -2 -400 L 16 -400 Q 32 -200 16 0 Z" fill="#8a6a44" />
      {/* palm trunk rings */}
      {[-50, -100, -150, -200, -250, -300, -350].map((ry) => (
        <line key={ry} x1={-5} y1={ry} x2={18} y2={ry - 3} stroke="rgba(36,26,22,0.32)" strokeWidth={3} strokeLinecap="round" />
      ))}
      <g transform={`rotate(${sway} 7 -400)`}>
        {[-185, -148, -110, -70, -32, 6].map((a) => <path key={a} d="M 7 -400 Q 90 -452 196 -396 Q 96 -416 7 -400 Z" fill="#4c8f4a" stroke={LINE} strokeWidth={3} transform={`rotate(${a} 7 -400)`} />)}
        {/* small coconut cluster under crown */}
        <circle cx={-3} cy={-388} r={9} fill="#5e4226" stroke={LINE} strokeWidth={2.5} />
        <circle cx={14} cy={-386} r={9} fill="#6b4b2b" stroke={LINE} strokeWidth={2.5} />
        <circle cx={6} cy={-378} r={8.5} fill="#543b21" stroke={LINE} strokeWidth={2.5} />
      </g>
    </g>
  );
};

export const Banana: React.FC<{x: number; y?: number; s?: number; frame: number}> = ({x, y = BASE + 8, s = 1, frame}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 50 + x) * 1.2})`}>
    <Box x={-10} y={-190} w={20} h={190} fill="#7c8f4c" />
    {[-70, -35, 8, 42, 76].map((a) => (
      <g key={a} transform={`rotate(${a} 0 -182)`}>
        <path d="M 0 -180 Q 52 -270 8 -360 Q -46 -276 0 -180" fill="#5d9a4a" stroke={LINE} strokeWidth={3} />
        <path d="M 0 -184 Q 10 -270 8 -350" fill="none" stroke="rgba(30,55,24,0.45)" strokeWidth={2.5} />
      </g>
    ))}
  </g>
);

export const Bush: React.FC<{x: number; y?: number; s?: number; fill?: string}> = ({x, y = BASE, s = 1, fill = "#4f8444"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={108} ry={12} fill="rgba(12,18,12,0.22)" />
    <Path d="M -110 0 Q -130 -60 -62 -62 Q -52 -112 4 -92 Q 50 -122 74 -68 Q 132 -62 112 0 Z" fill={fill} />
    <path d="M -84 -18 Q -58 -48 -28 -26 Q -4 -58 28 -30 Q 56 -52 86 -20" fill="none" stroke="rgba(12,24,14,0.22)" strokeWidth={5} strokeLinecap="round" />
    <path d="M -68 -48 Q -42 -84 2 -74 Q 44 -90 66 -54" fill="none" stroke="rgba(255,255,230,0.16)" strokeWidth={7} strokeLinecap="round" />
    {/* tiny subtle leaf/blossom dots */}
    <circle cx={-46} cy={-38} r={3.5} fill="#fde68a" opacity={0.75} />
    <circle cx={26} cy={-58} r={3} fill="#fecaca" opacity={0.7} />
    <circle cx={62} cy={-32} r={3.5} fill="#fde68a" opacity={0.75} />
  </g>
);

/** Country house seen from the front with proportional roof ridge, layered tiles, eaves shadow, wooden shutters, and foundation bricks. */
export const House: React.FC<{x: number; w?: number; h?: number; wall: string; roof: string; thatch?: boolean; lit?: boolean; base?: number; /** Only the left window */ oneWindow?: boolean}> = ({x, w = 640, h = 300, wall, roof, thatch, lit, base = BASE - 20, oneWindow}) => {
  const top = base - h;
  const pane = lit ? "#ffd97f" : "#8fb3c2";
  const roofH = Math.min(150, h * 0.54);
  const overhang = Math.min(60, w * 0.1);
  const doorW = Math.min(152, w * 0.26);
  const doorH = Math.min(214, h * 0.68);
  const winW = Math.min(126, w * 0.2);
  const winH = Math.min(108, h * 0.38);
  const shutterW = Math.max(10, Math.round(winW * 0.18));
  const winY = top + Math.max(24, h * 0.28);
  const leftWinX = x + Math.max(28, w * 0.1);
  const rightWinX = x + w - Math.max(28, w * 0.1) - winW;
  const colW = Math.max(10, Math.min(16, w * 0.025));
  return (
    <g>
      <Box x={x} y={top} w={w} h={h} fill={wall} r={3} />
      {/* soft eaves shadow cast across upper wall */}
      <rect x={x} y={top} width={w} height={Math.min(32, h * 0.14)} fill="rgba(18,12,8,0.24)" />
      {/* subtle wall stucco cracks/aging */}
      <path d={`M ${x + w * 0.07} ${top + h * 0.28} l 8 18 -6 14 M ${x + w * 0.91} ${top + h * 0.32} l -10 22`} fill="none" stroke="rgba(30,22,16,0.16)" strokeWidth={2.2} strokeLinecap="round" />
      <Path d={`M ${x - overhang} ${top + 12} L ${x + w * 0.2} ${top - roofH} L ${x + w * 0.8} ${top - roofH} L ${x + w + overhang} ${top + 12} Z`} fill={roof} />
      {/* roof ridge cap */}
      <rect x={x + w * 0.19} y={top - roofH - 7} width={w * 0.62} height={12} rx={4} fill={roof} stroke={LINE} strokeWidth={3} />
      {thatch
        ? Array.from({length: 18}, (_, i) => <line key={i} x1={x + w * 0.2 + (i * (w * 0.6)) / 17} y1={top - roofH + 8} x2={x - overhang * 0.6 + (i * (w + overhang * 1.2)) / 17} y2={top + 8} stroke={LINE} strokeWidth={2.2} opacity={0.4} />)
        : [0.22, 0.44, 0.66, 0.86].map((k) => <line key={k} x1={x - overhang * (1 - k) + k * w * 0.2} y1={top + 12 - k * (roofH + 12)} x2={x + w + overhang * (1 - k) - k * w * 0.2} y2={top + 12 - k * (roofH + 12)} stroke={LINE} strokeWidth={2.2} opacity={0.38} />)}
      {/* front porch timber columns + hanging eaves lantern + climbing ivy vine */}
      {[x + 12, x + w - 12 - colW].map((px) => <Box key={px} x={px} y={top + 12} w={colW} h={h - 12} fill="#5c3c26" sw={2.8} />)}
      {/* curved roof-tile eaves scallops */}
      {!thatch && w >= 280 && (
        <path
          d={Array.from({length: Math.floor((w + overhang * 1.8) / 28)}, (_, i) => {
            const ex = x - overhang * 0.9 + i * 28;
            return `M ${ex} ${top + 12} q 14 10 28 0`;
          }).join(" ")}
          fill={roof}
          stroke={LINE}
          strokeWidth={2.4}
        />
      )}
      {/* hanging porch lantern under the eaves */}
      {w >= 300 && (
        <g transform={`translate(${x + w / 2} ${top + 14})`}>
          <line x1={0} y1={0} x2={0} y2={16} stroke={LINE} strokeWidth={2.5} />
          <ellipse cx={0} cy={26} rx={11} ry={13} fill={lit ? "#e85d38" : "#9c3b2a"} stroke={LINE} strokeWidth={2.5} />
          {lit && <circle cx={0} cy={26} r={24} fill="#ffcf70" opacity={0.22} />}
          <rect x={-7} y={12} width={14} height={4} fill="#d8b25a" stroke={LINE} strokeWidth={1.6} />
          <rect x={-7} y={37} width={14} height={4} fill="#d8b25a" stroke={LINE} strokeWidth={1.6} />
        </g>
      )}
      {/* climbing ivy vine along right porch column */}
      {w >= 300 && (
        <g opacity={0.85}>
          <path d={`M ${x + w - 18} ${base} Q ${x + w - 6} ${base - h * 0.35} ${x + w - 20} ${top + 24}`} fill="none" stroke="#3b6e35" strokeWidth={3.5} strokeLinecap="round" />
          {[0.25, 0.5, 0.75].map((k) => (
            <circle key={k} cx={x + w - 16 + (k === 0.5 ? 7 : -5)} cy={base - h * k} r={5.5} fill="#4f8a42" stroke={LINE} strokeWidth={1.6} />
          ))}
        </g>
      )}
      {/* double wooden main door */}
      <Box x={x + w / 2 - doorW / 2} y={base - doorH} w={doorW} h={doorH} fill="#3d271c" r={3} />
      <Box x={x + w / 2 - doorW * 0.43} y={base - doorH + 10} w={doorW * 0.39} h={doorH - 16} fill="#543625" sw={2.6} />
      <Box x={x + w / 2 + doorW * 0.04} y={base - doorH + 10} w={doorW * 0.39} h={doorH - 16} fill="#543625" sw={2.6} />
      {(oneWindow ? [leftWinX] : [leftWinX, rightWinX]).map((wx) => (
        <g key={wx}>
          {/* wooden shutters flanking the window */}
          <Box x={wx - shutterW} y={winY} w={shutterW} h={winH} fill="#5a3b26" sw={2.5} />
          <Box x={wx + winW} y={winY} w={shutterW} h={winH} fill="#5a3b26" sw={2.5} />
          <Box x={wx} y={winY} w={winW} h={winH} fill={pane} sw={3} />
          {lit && <rect x={wx - 6} y={winY - 6} width={winW + 12} height={winH + 12} rx={8} fill="#ffcf70" opacity={0.14} />}
          <line x1={wx + winW / 2} y1={winY} x2={wx + winW / 2} y2={winY + winH} stroke={LINE} strokeWidth={3.2} />
          <line x1={wx} y1={winY + winH / 2} x2={wx + winW} y2={winY + winH / 2} stroke={LINE} strokeWidth={3.2} />
          <Box x={wx - 4} y={winY + winH - 2} w={winW + 8} h={8} fill="#6b4a32" sw={2.2} />
        </g>
      ))}
      {/* stone plinth & step */}
      <Box x={x - 16} y={base} w={w + 32} h={20} fill="#8d7e6c" sw={3} />
      <Box x={x + w / 2 - doorW * 0.62} y={base + 12} w={doorW * 1.24} h={10} fill="#9c8d7a" sw={2.6} />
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
