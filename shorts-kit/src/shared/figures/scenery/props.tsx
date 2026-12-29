/** Things the story mentions, standing in a set; and close-ups of one object. */
import React from "react";
import {Bust, Picture, type Who} from "./pictures";
import {BASE, BanyanTree, Box, Calendar, Clock, Door, Flame, Glow, IncenseBowl, LINE, OilLamp, Path, Shirt, Smoke, Tree, rnd} from "./kit";
import {Altar, Grave} from "./sets";
import {AnimalProp} from "./animals";
import {StoryInserts} from "./dinhLang";
import {INDOOR_SETS, type DrawnSpec, type InsertKind, type PropKind} from "./types";

type P = {spec: DrawnSpec; frame: number; uid: string};

const Wheel: React.FC<{x: number; y: number; r?: number; spin: number}> = ({x, y, r = 54, spin}) => (
  <g transform={`rotate(${spin} ${x} ${y})`}>
    <circle cx={x} cy={y} r={r} fill="#242227" stroke={LINE} strokeWidth={5} />
    <circle cx={x} cy={y} r={r * 0.48} fill="#cfd2d6" stroke={LINE} strokeWidth={4} />
    <line x1={x - r * 0.46} y1={y} x2={x + r * 0.46} y2={y} stroke={LINE} strokeWidth={4} />
    <line x1={x} y1={y - r * 0.46} x2={x} y2={y + r * 0.46} stroke={LINE} strokeWidth={4} />
  </g>
);

/** Vehicles stand behind the cast, a little above the feet line. */
const Vehicle: React.FC<{kind: "van" | "bus" | "truck" | "motorbike"; x: number; spec: DrawnSpec; frame: number; uid: string}> = ({kind, x, spec, frame, uid}) => {
  const y = BASE + 6;
  const night = spec.time === "night";
  const bob = Math.sin(frame / 7) * 1.6;
  if (kind === "motorbike")
    return (
      <g transform={`translate(${x} ${y + 18}) scale(1.34)`}>
        <Wheel x={-86} y={-46} r={46} spin={0} />
        <Wheel x={96} y={-46} r={46} spin={0} />
        <Path d="M -110 -92 Q -40 -150 20 -108 L 52 -70 L -50 -66 Z" fill="#a73e36" />
        <Path d="M 96 -46 L 52 -158 L 22 -164" sw={11} />
        <Box x={-76} y={-138} w={104} h={24} fill="#2c2a2e" r={12} />
        {night && <Glow id={`${uid}mb`} x={70} y={-150} r={150} color="#fff0bd" opacity={0.6} />}
      </g>
    );
  const w = kind === "bus" ? 760 : kind === "truck" ? 700 : 600;
  const vScale = 1.18;
  const body = night ? "#9aa2b3" : "#f1efe8";
  return (
    <g transform={`translate(${x - (w * vScale) / 2} ${y + 10 + bob}) scale(${vScale})`}>
      <ellipse cx={w / 2} cy={4} rx={w * 0.52} ry={18} fill="#000" opacity={0.28} />
      {kind === "truck" ? (
        <g>
          <Box x={0} y={-290} w={470} h={220} fill={body} />
          <Path d={`M 486 -70 V -250 H 610 L ${w} -170 V -70 Z`} fill="#4d79a8" />
          <Path d="M 520 -222 H 598 L 660 -166 H 520 Z" fill="#bfe0ee" />
        </g>
      ) : (
        <g>
          <Path
            d={kind === "bus" ? `M 0 -70 V -310 Q 0 -330 24 -330 H ${w - 80} Q ${w - 10} -310 ${w} -200 V -70 Z` : `M 0 -70 V -250 Q 6 -272 34 -272 H ${w - 190} L ${w - 90} -180 L ${w} -150 V -70 Z`}
            fill={body}
          />
          {Array.from({length: kind === "bus" ? 6 : 3}, (_, i) => <Box key={i} x={36 + i * (kind === "bus" ? 106 : 128)} y={kind === "bus" ? -292 : -240} w={kind === "bus" ? 86 : 108} h={kind === "bus" ? 96 : 76} fill={night ? "#2b3550" : "#bfe0ee"} />)}
          <Path d={kind === "bus" ? `M ${w - 96} -292 L ${w - 30} -278 L ${w - 16} -200 H ${w - 96} Z` : `M ${w - 186} -240 L ${w - 110} -172 H ${w - 186} Z`} fill={night ? "#2b3550" : "#bfe0ee"} />
          <rect x={4} y={kind === "bus" ? -160 : -130} width={w - 8} height={22} fill={kind === "bus" ? "#c4423a" : "#6d7688"} />
          {kind === "bus" && <rect x={4} y={-136} width={w - 8} height={14} fill="#3a62a8" />}
        </g>
      )}
      {night && <Glow id={`${uid}v${kind}`} x={w + 20} y={-110} r={220} color="#fff0bd" opacity={0.65} />}
      <Box x={w - 20} y={-130} w={20} h={30} fill="#ffe9a0" sw={3} />
      <Wheel x={116} y={-56} spin={0} />
      <Wheel x={w - 120} y={-56} spin={0} />
    </g>
  );
};

const Coffin: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {[-170, 150].map((dx) => <Box key={dx} x={dx} y={-62} w={24} h={66} fill="#5a3b28" />)}
    <Path d="M -250 -170 Q -272 -116 -232 -60 H 214 Q 266 -110 244 -150 Q 120 -196 -250 -170 Z" fill="#8e2e24" />
    <path d="M -236 -142 Q 0 -168 232 -130" fill="none" stroke="#d8b25a" strokeWidth={6} />
    <circle cx={226} cy={-108} r={20} fill="none" stroke="#d8b25a" strokeWidth={5} />
  </g>
);

/** Subtle ethereal mist figure (soft SVG radialGradient feathers instead of CPU-heavy CSS blur filters). */
export const Shade: React.FC<{x: number; y: number; s?: number; frame: number; phase?: number}> = ({x, y, s = 1, frame, phase = 0}) => {
  const gid = `sh${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g transform={`translate(${x} ${y + Math.sin(frame / 42 + phase) * 3}) scale(${s})`} opacity={0.34 + 0.06 * Math.sin(frame / 30 + phase)}>
      <defs>
        <radialGradient id={`${gid}b`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0c111b" stopOpacity={0.95} />
          <stop offset="58%" stopColor="#0c111b" stopOpacity={0.68} />
          <stop offset="100%" stopColor="#0c111b" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${gid}h`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#141c2b" stopOpacity={0.95} />
          <stop offset="62%" stopColor="#141c2b" stopOpacity={0.65} />
          <stop offset="100%" stopColor="#141c2b" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-150} rx={72} ry={160} fill={`url(#${gid}b)`} />
      <ellipse cx={0} cy={-245} rx={42} ry={48} fill={`url(#${gid}h)`} />
    </g>
  );
};

const Lantern: React.FC<{x: number; y: number; frame: number; uid: string}> = ({x, y, frame, uid}) => (
  <g transform={`rotate(${Math.sin(frame / 30 + x) * 4} ${x} ${y - 80})`}>
    <Glow id={uid} x={x} y={y} r={170} color="#ff9a4a" opacity={0.55} />
    <line x1={x} y1={y - 90} x2={x} y2={y - 44} stroke={LINE} strokeWidth={3} />
    <ellipse cx={x} cy={y} rx={38} ry={46} fill="#d4432f" stroke={LINE} strokeWidth={4} />
    <Box x={x - 20} y={y - 54} w={40} h={14} fill="#d8b25a" />
    <Box x={x - 20} y={y + 40} w={40} h={14} fill="#d8b25a" />
  </g>
);

/** Banana-sheath cradle, gently rocking, with an AWAKE baby: it breathes, blinks and waves a hand. Origin: the ground under it. */
const Cradle: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => {
  const rock = Math.sin(frame / 22) * 4;
  const breath = Math.sin(frame / 14) * 3;
  const wave = Math.sin(frame / 9) * 14;
  const shut = frame % 96 < 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={170} ry={13} fill="#000" opacity={0.28} />
      <g transform={`rotate(${rock.toFixed(2)} 0 -10)`}>
        {/* far rim and the cloth inside */}
        <Path d="M -190 -128 Q 0 -176 190 -128 Q 160 -70 0 -66 Q -160 -70 -190 -128 Z" fill="#3f5a2c" />
        <Path d="M -166 -122 Q 0 -158 166 -122 Q 130 -78 0 -76 Q -130 -78 -166 -122 Z" fill="#efe3c8" sw={3} />
        {/* swaddled body */}
        <Path d={`M -52 -100 Q -40 ${-166 - breath} 34 ${-164 - breath} Q 128 ${-154 - breath * 0.5} 142 -100 Z`} fill="#d98a6a" />
        <path d={`M 8 ${-160 - breath} Q 22 -130 10 -104 M 70 ${-156 - breath} Q 84 -130 76 -104`} fill="none" stroke="#b5654a" strokeWidth={4} strokeLinecap="round" />
        {/* waving arm */}
        <g transform={`rotate(${wave.toFixed(2)} -26 -146)`}>
          <path d="M -26 -146 Q -14 -176 -20 -196" fill="none" stroke={LINE} strokeWidth={20} strokeLinecap="round" />
          <path d="M -26 -146 Q -14 -176 -20 -196" fill="none" stroke="#d98a6a" strokeWidth={13} strokeLinecap="round" />
          <circle cx={-20} cy={-202} r={11} fill="#f3ede4" stroke={LINE} strokeWidth={4} />
        </g>
        {/* head on the pillow, turned to the viewer */}
        <circle cx={-92} cy={-158} r={50} fill="#f3ede4" stroke={LINE} strokeWidth={5} />
        <path d="M -98 -206 C -108 -226 -84 -232 -84 -216" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
        {[-110, -72].map((ex) =>
          shut ? (
            <path key={ex} d={`M ${ex - 6} -160 q 6 5 12 0`} fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />
          ) : (
            <g key={ex}>
              <ellipse cx={ex} cy={-160} rx={6} ry={8} fill={LINE} />
              <circle cx={ex - 2} cy={-163} r={2.2} fill="#fff" />
            </g>
          ),
        )}
        <ellipse cx={-122} cy={-143} rx={9} ry={5} fill="#e79a8c" opacity={0.7} />
        <ellipse cx={-60} cy={-143} rx={9} ry={5} fill="#e79a8c" opacity={0.7} />
        <ellipse cx={-91} cy={-138} rx={6} ry={4.5 + Math.sin(frame / 11) * 1.5} fill="#8c3a3f" stroke={LINE} strokeWidth={2.5} />
        {/* near side: banana sheaths bound with cord, curved rockers under it */}
        <Path d="M -190 -128 Q 0 -84 190 -128 Q 176 -34 112 -18 H -112 Q -176 -34 -190 -128 Z" fill="#6f8f45" sw={5} />
        <path d="M -150 -112 Q -132 -50 -104 -20 M -92 -100 Q -82 -50 -62 -20 M -30 -96 Q -28 -50 -20 -20 M 34 -96 Q 32 -50 24 -20 M 94 -100 Q 84 -50 66 -20 M 150 -112 Q 134 -50 106 -20" fill="none" stroke="#4d6a30" strokeWidth={5} strokeLinecap="round" />
        <path d="M -176 -82 Q 0 -42 176 -82" fill="none" stroke="#c9ab6b" strokeWidth={7} strokeLinecap="round" />
        <Path d="M -136 -16 Q 0 16 136 -16" stroke="#6b4a2c" sw={12} />
      </g>
    </g>
  );
};

/** Props behind the cast. Positions stay clear of the middle where people stand. */
export const SceneProp: React.FC<P & {kind: PropKind}> = ({kind, spec, frame, uid}) => {
  const left = rnd(spec.seed, `p${kind}`) > 0.5;
  const indoor = INDOOR_SETS.has(spec.set);
  switch (kind) {
    case "van":
    case "bus":
    case "truck":
    case "motorbike":
      return indoor ? null : <Vehicle kind={kind} x={left ? 470 : 1430} spec={spec} frame={frame} uid={uid} />;
    case "coffin":
      return <Coffin x={left ? 480 : 1440} y={BASE + 4} />;
    case "twin_coffins":
    case "talisman_coffins": {
      const talis = kind === "talisman_coffins";
      return (
        <g>
          {[430, 1480].map((cx, ci) => (
            <g key={ci}>
              <Coffin x={cx} y={BASE + 4} />
              {talis && (
                <g transform={`translate(${cx} ${BASE + 4})`}>
                  {/* Yellow paper talismans pasted along the coffin */}
                  {[-170, -85, 0, 85, 160].map((tx, ti) => (
                    <g key={ti} transform={`rotate(${(ti % 2 ? 1 : -1) * 4} ${tx} -130)`}>
                      <rect x={tx - 16} y={-158} width={32} height={66} rx={3} fill="#f4d35e" stroke={LINE} strokeWidth={3} />
                      <path d={`M ${tx} -148 v 44 M ${tx - 9} -136 h 18 M ${tx - 7} -120 h 14`} stroke="#b8231e" strokeWidth={3.5} fill="none" />
                    </g>
                  ))}
                  {/* Red spirit-binding string criss-cross */}
                  <path d="M -230 -160 L 220 -70 M -230 -70 L 220 -160 M -120 -172 L 120 -64 M 120 -172 L -120 -64" stroke="#dc2626" strokeWidth={3.5} opacity={0.85} />
                  {/* Green exorcism bamboo branch atop coffin */}
                  <path d="M -90 -178 Q 0 -202 100 -180" fill="none" stroke="#2d6a3e" strokeWidth={7} strokeLinecap="round" />
                  {[-40, 10, 55].map((lx) => (
                    <ellipse key={lx} cx={lx} cy={-198} rx={22} ry={8} fill="#3f8f4e" stroke={LINE} strokeWidth={2.5} transform={`rotate(-18 ${lx} -198)`} />
                  ))}
                </g>
              )}
            </g>
          ))}
        </g>
      );
    }
    case "speakers": {
      // Twin vintage wooden floor-standing speakers blasting eerie poetry with crimson soundwaves
      const pulse = 0.55 + 0.45 * Math.sin(frame * 0.25);
      return (
        <g>
          {[1470, 1690].map((sx, si) => (
            <g key={si} transform={`translate(${sx} ${BASE})`}>
              <Box x={-72} y={-350} w={144} h={350} fill="#3d281f" r={8} />
              <Box x={-56} y={-330} w={112} h={310} fill="#1b181c" r={6} />
              <circle cx={0} cy={-246} r={34} fill="#2d2930" stroke="#5a535e" strokeWidth={4} />
              <circle cx={0} cy={-246} r={14 + pulse * 4} fill="#111014" />
              <circle cx={0} cy={-124} r={48} fill="#2d2930" stroke="#5a535e" strokeWidth={5} />
              <circle cx={0} cy={-124} r={20 + pulse * 6} fill="#111014" />
              {/* Eerie crimson soundwaves radiating leftward */}
              {[0, 1, 2].map((w) => {
                const k = ((frame / 28 + w / 3 + si * 0.2) % 1);
                return (
                  <path
                    key={w}
                    d={`M ${-80 - k * 140} ${-260 - k * 40} Q ${-125 - k * 190} -185 ${-80 - k * 140} ${-110 + k * 40}`}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth={6 - k * 3}
                    opacity={0.75 * (1 - k)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ))}
        </g>
      );
    }
    case "trung_bird": {
      // Crimson-red Con chim Trùng ("toàn thân đỏ hồng như máu loãng, mỏ dài sắc nhọn như nanh, mắt đỏ rực")
      const overWater = spec.set === "water";
      const bx = overWater ? 1160 : 1480;
      const by = overWater ? 660 + Math.sin(frame * 0.1) * 14 : BASE - 196;
      const wingFlap = Math.sin(frame * (overWater ? 0.28 : 0.1)) * (overWater ? 26 : 7);
      const eyeGlow = 0.75 + 0.25 * Math.sin(frame * 0.22);
      return (
        <g transform={`translate(${bx} ${by})`}>
          <Glow id={`${uid}tbg`} x={0} y={-60} r={190} color="#dc2626" opacity={0.35 * eyeGlow} />
          {/* Tail feathers */}
          <Path d="M 48 -38 L 138 14 L 112 24 L 146 38 L 40 -14 Z" fill="#a8242e" />
          {/* Far wing */}
          <Path d={`M 10 -66 Q ${84} ${-146 - wingFlap} 144 ${-96 - wingFlap} Q 76 -48 24 -40 Z`} fill="#b92a35" />
          {/* Blood-pink feathered body */}
          <ellipse cx={0} cy={-44} rx={58} ry={38} fill="#d94a56" stroke={LINE} strokeWidth={5} transform="rotate(-14 0 -44)" />
          {/* Near wing */}
          <Path d={`M -4 -58 Q ${58} ${-116 + wingFlap} 122 ${-68 + wingFlap} Q 64 -24 6 -24 Z`} fill="#c83542" />
          {/* Talons */}
          <path d="M -18 -8 L -28 24 M -18 -8 L -14 26 M 10 -6 L 4 24 M 10 -6 L 20 26" stroke="#2c1d1f" strokeWidth={6} strokeLinecap="round" />
          {/* Head & crest */}
          <circle cx={-56} cy={-86} r={30} fill="#de525d" stroke={LINE} strokeWidth={5} />
          <Path d="M -46 -114 L -26 -138 L -34 -112 L -14 -128 L -30 -104 Z" fill="#991b1b" />
          {/* Long razor-sharp fang-like beak */}
          <Path d="M -82 -92 L -156 -72 L -80 -70 Z" fill="#1f171a" />
          {/* Glowing blood-red eye */}
          <circle cx={-66} cy={-90} r={8} fill="#ff1e1e" stroke={LINE} strokeWidth={2.5} />
          <circle cx={-68} cy={-92} r={3} fill="#fef08a" />
        </g>
      );
    }
    case "hex_circle":
    case "hex_circle_burning": {
      const burning = kind === "hex_circle_burning";
      return (
        <g>
          {/* Hexagonal circle of Chắn cards laid out on the floor around the characters */}
          <ellipse cx={960} cy={BASE + 8} rx={480} ry={44} fill="none" stroke={burning ? "#f97316" : "#e7dec4"} strokeWidth={burning ? 9 : 6} strokeDasharray="24 14" opacity={0.9} />
          {Array.from({length: 14}, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const cx = 960 + Math.cos(a) * 465;
            const cy = BASE + 8 + Math.sin(a) * 40;
            return (
              <g key={i}>
                <rect x={cx - 12} y={cy - 6} width={24} height={12} rx={2} fill={burning && i % 2 === 0 ? "#29201c" : "#f5eedc"} stroke="#991b1b" strokeWidth={2} />
                {burning && i % 2 === 0 && <Flame x={cx} y={cy} s={1.4 + (i % 3) * 0.35} frame={frame} phase={i} />}
              </g>
            );
          })}
        </g>
      );
    }
    case "red_altar_glow":
      return (
        <g>
          <rect x={-60} y={-60} width={2040} height={1200} fill="#7f1d1d" opacity={0.26} />
          <Glow id={`${uid}rag`} x={960} y={360} r={540} color="#ef4444" opacity={0.34} />
        </g>
      );
    case "eerie_green":
      return (
        <g>
          <rect x={-60} y={-60} width={2040} height={1200} fill="#0d4a3a" opacity={0.34} />
          <Glow id={`${uid}eg`} x={960} y={480} r={680} color="#2dd4bf" opacity={0.18} />
        </g>
      );
    case "wood_pile":
      return (
        <g transform={`translate(${left ? 180 : 1320} ${BASE})`}>
          {[0, 1, 2, 3].map((row) =>
            Array.from({length: 4 - row}, (_, col) => (
              <g key={`${row}-${col}`}>
                <Box x={col * 95 + row * 46} y={-76 - row * 68} w={92} h={72} fill="#7c4f2b" r={28} />
                <circle cx={col * 95 + row * 46 + 46} cy={-40 - row * 68} r={24} fill="#b98a56" stroke={LINE} strokeWidth={3} />
              </g>
            )),
          )}
        </g>
      );
    case "high_window_beam":
      // High wooden bedroom window frame / ceiling lintel where Đức tied the rope
      return !indoor ? null : (
        <g>
          <Box x={1060} y={40} w={340} h={210} fill="#2b211a" />
          <Box x={1082} y={62} w={296} h={166} fill={spec.time === "night" ? "#162038" : "#8ba8bd"} />
          {[1156, 1230, 1304].map((bx) => (
            <line key={bx} x1={bx} y1={62} x2={bx} y2={228} stroke="#4a3322" strokeWidth={10} />
          ))}
          <Box x={1040} y={24} w={380} h={26} fill="#5c3a24" />
        </g>
      );
    case "grave":
      return <Grave x={left ? 330 : 1590} y={BASE + 6} s={1.1} frame={frame} incense />;
    case "dark_figure":
      return <Shade x={left ? 270 : 1660} y={BASE} s={1.15} frame={frame} />;
    case "dark_row":
      return <g>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Shade key={i} x={420 + i * 180} y={BASE - 14} s={0.95} frame={frame} phase={i} />)}</g>;
    case "flames":
      return (
        <g>
          <rect x={-60} y={-60} width={2040} height={1200} fill="#c2461c" opacity={0.22} />
          {[120, 330, 620, 1290, 1560, 1810].map((x, i) => <g key={x}><Glow id={`${uid}fl${i}`} x={x} y={BASE - 90} r={230} color="#ff7a1f" opacity={0.5} /><Flame x={x} y={BASE + 8} s={3.2 + (i % 3)} frame={frame} phase={i * 2} /></g>)}
          {[300, 900, 1500].map((x, i) => <Smoke key={x} x={x} y={560} h={420} frame={frame} phase={i} color="#2c2422" />)}
        </g>
      );
    case "altar":
      return !indoor || spec.set === "altar_room" || spec.set === "rustic_altar" || spec.set === "ancient_altar" || spec.set === "funeral_tent" ? null : <g transform={`translate(${left ? 90 : 1400} 0)`}><Altar x={0} w={420} frame={frame} uid={`${uid}pa`} /></g>;
    case "boat":
      return (
        <g transform={`translate(${left ? 520 : 1390} ${706 + Math.sin(frame / 24) * 5})`}>
          <ellipse cx={0} cy={46} rx={190} ry={12} fill="#0b1d25" opacity={0.3} />
          <Path d="M 118 -30 L 196 -160" fill="none" sw={12} /><path d="M 118 -30 L 196 -160" stroke={spec.time === "night" ? "#5e4a30" : "#a97f4a"} strokeWidth={6} />
          <Path d="M -224 -50 Q -160 -26 0 -26 Q 160 -26 230 -56 Q 196 18 126 46 H -126 Q -192 18 -224 -50 Z" fill={spec.time === "night" ? "#3a2c22" : "#7b5334"} />
          <path d="M -206 -26 Q -140 -4 0 -4 Q 150 -4 210 -32 M -178 4 Q -120 18 0 18 Q 124 18 182 0" fill="none" stroke={spec.time === "night" ? "#524032" : "#a9784c"} strokeWidth={5} />
        </g>
      );
    case "cradle": {
      if (!spec.props?.includes("boat")) return <Cradle x={960} y={BASE + 108} s={1.3} frame={frame} />;
      // in the boat: same place and same bobbing as the boat above
      const bx = rnd(spec.seed, "pboat") > 0.5 ? 520 : 1390;
      return <Cradle x={bx - 26} y={688 + Math.sin(frame / 24) * 5} s={0.72} frame={frame} />;
    }
    case "banyan":
      return indoor ? null : (
        <BanyanTree
          x={left ? 380 : 1540}
          y={BASE - 12}
          s={0.95}
          frame={frame}
          night={spec.time === "night"}
          dusk={spec.time === "dusk"}
        />
      );
    case "well":
      return (
        <g transform={`translate(${left ? 360 : 1560} ${BASE + 12})`}>
          <Box x={-118} y={-166} w={236} h={170} fill="#9a958a" />
          <ellipse cx={0} cy={-166} rx={118} ry={32} fill="#15181c" stroke={LINE} strokeWidth={5} />
          <line x1={-106} y1={-166} x2={-106} y2={-340} stroke="#6b513c" strokeWidth={14} />
          <line x1={106} y1={-166} x2={106} y2={-340} stroke="#6b513c" strokeWidth={14} />
          <line x1={-128} y1={-340} x2={128} y2={-340} stroke="#6b513c" strokeWidth={14} />
        </g>
      );
    case "lantern":
      return <g><Lantern x={330} y={330} frame={frame} uid={`${uid}la`} /><Lantern x={1600} y={300} frame={frame} uid={`${uid}lb`} /></g>;
    case "blood_moon":
      return indoor ? null : (
        <g>
          {/* Placed in the open upper-left sky so it never overlaps the right-side kapok tree canopy or default sky moon */}
          <Glow id={`${uid}bm`} x={360} y={175} r={340} color="#d92b2b" opacity={0.58} />
          <circle cx={360} cy={175} r={76} fill="#b82424" stroke="#ff7a7a" strokeWidth={4} opacity={0.94} />
          <circle cx={340} cy={160} r={18} fill="#8a1818" opacity={0.45} />
          <circle cx={386} cy={196} r={12} fill="#8a1818" opacity={0.4} />
          <rect x={-60} y={-60} width={2040} height={1200} fill="#5e0b0f" opacity={0.14} />
        </g>
      );
    case "hyacinths":
      // These sets draw their own raft on the water, behind the stilts, ladder and palms; a second one here would float over the house.
      return indoor || spec.set === "stilt_house" || spec.set === "mekong_canal" ? null : (
        <g>
          {/* Keep floating water hyacinths strictly on the canal surface (y=615..730), never on top of the wooden pier */}
          {Array.from({length: 7}, (_, i) => {
            const span = 2160;
            const x = ((i * 310 - frame * (0.8 + (i % 2) * 0.25)) % span + span) % span - 120;
            const y = 620 + (i % 3) * 42 + Math.sin(frame / 22 + i) * 4;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <ellipse cx={0} cy={8} rx={48} ry={14} fill="#1f4d3a" stroke={LINE} strokeWidth={3} />
                <ellipse cx={-10} cy={-8} rx={9} ry={14} fill="#9e62cf" stroke={LINE} strokeWidth={2} />
                <ellipse cx={8} cy={-6} rx={7} ry={11} fill="#b882e4" stroke={LINE} strokeWidth={2} />
                <circle cx={-10} cy={-10} r={3} fill="#f2d26b" />
              </g>
            );
          })}
        </g>
      );
    case "spirit_mirror":
      return (
        <g transform={`translate(${left ? 410 : 1510} ${BASE})`}>
          {/* ash circle on the ground */}
          <ellipse cx={0} cy={-6} rx={170} ry={28} fill="none" stroke="#d9d6cc" strokeWidth={6} strokeDasharray="18 10" opacity={0.8} />
          {/* weathered wooden mirror stand & cracked dark mirror */}
          <Box x={-78} y={-290} w={156} h={210} fill="#4b3220" />
          <Box x={-62} y={-274} w={124} h={178} fill="#263140" />
          <path d="M -52 -260 L 42 -110 M 35 -250 L -28 -140" stroke="#9db2c8" strokeWidth={3} opacity={0.55} />
          <Box x={-90} y={-80} w={180} h={18} fill="#3c2618" />
          <Box x={-65} y={-62} w={18} h={64} fill="#3c2618" />
          <Box x={47} y={-62} w={18} h={64} fill="#3c2618" />
          <Glow id={`${uid}sm`} x={0} y={-185} r={150} color="#9bc4e8" opacity={0.32} />
        </g>
      );
    case "campfire":
      return (
        <g transform={`translate(${left ? 390 : 1530} ${BASE + 16})`}>
          <Glow id={`${uid}cf`} x={0} y={-78} r={290} color="#ff922e" opacity={0.52} />
          {/* Ring of forest stones */}
          {[-72, -38, 0, 38, 72].map((sx, i) => (
            <ellipse key={i} cx={sx} cy={i % 2 ? 2 : 8} rx={24} ry={14} fill="#52555a" stroke={LINE} strokeWidth={3} />
          ))}
          <Path d="M -68 -8 L 66 -28 M -62 -28 L 68 -8" stroke="#5b3a22" sw={16} />
          <Flame x={-20} y={-18} s={1.15} frame={frame} phase={0.3} />
          <Flame x={18} y={-16} s={1.05} frame={frame} phase={1.9} />
          <Flame x={0} y={-22} s={1.45} frame={frame} phase={1.1} />
          <Smoke x={0} y={-110} frame={frame} h={175} phase={0.5} />
        </g>
      );
    case "bamboo_torch":
      return (
        <g>
          {[260, 1660].map((tx, i) => (
            <g key={tx} transform={`translate(${tx} ${BASE + 12})`}>
              <Glow id={`${uid}bt${i}`} x={0} y={-280} r={210} color="#ff9b38" opacity={0.44} />
              <Box x={-10} y={-245} w={20} h={245} fill="#6b5636" r={4} />
              <Path d="M -22 -245 L -12 -278 H 12 L 22 -245 Z" fill="#463624" sw={4} />
              <Flame x={0} y={-278} s={1.05} frame={frame} phase={i * 1.8} />
              <Smoke x={0} y={-340} frame={frame} h={115} phase={i * 2.3} />
            </g>
          ))}
        </g>
      );
    case "spirit_totem": {
      const x = left ? 290 : 1630;
      const sway = Math.sin(frame / 28) * 7;
      return (
        <g transform={`translate(${x} ${BASE + 10})`}>
          {/* Carved highland wooden spirit post (cột nêu / tượng gỗ bản làng + vải đỏ) */}
          <Box x={-26} y={-370} w={52} h={370} fill="#4d3728" r={6} />
          <Box x={-48} y={-392} w={96} h={26} fill="#5e422e" r={5} />
          {/* Tribal geometric carvings */}
          <polygon points="0,-320 18,-295 0,-270 -18,-295" fill="#c93a32" stroke={LINE} strokeWidth={3} />
          <circle cx={-10} cy={-225} r={5} fill="#e8d9be" />
          <circle cx={10} cy={-225} r={5} fill="#e8d9be" />
          <path d="M -12 -198 Q 0 -190 12 -198" fill="none" stroke="#e8d9be" strokeWidth={3.5} />
          {/* Fluttering red ritual cloth & bamboo weave talisman (tă-léo) */}
          <path d={`M 26 -355 Q ${58 + sway} -310 ${48 + sway * 1.3} -250`} fill="none" stroke="#b92a2a" strokeWidth={11} strokeLinecap="round" />
          <path d={`M -26 -355 Q ${-56 + sway} -315 ${-46 + sway * 1.2} -262`} fill="none" stroke="#d8a238" strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    }
    case "agarwood_tree": {
      const x = left ? 320 : 1600;
      return (
        <g transform={`translate(${x} ${BASE + 12})`}>
          {/* Gnarled ancient agarwood tree (cây dó bầu trầm hương phát linh khí) */}
          <Glow id={`${uid}ag`} x={0} y={-230} r={240} color="#e8b85a" opacity={0.34} />
          <Path d="M -88 0 Q -52 -190 -58 -420 L -150 -560 M 82 0 Q 48 -190 54 -415 L 145 -545" stroke="#362519" sw={16} />
          <Path d="M -78 0 Q -48 -190 -54 -410 H 54 Q 48 -190 78 0 Z" fill="#463122" sw={5} />
          {/* Glowing golden resin hollow (lõi trầm hương) */}
          <ellipse cx={0} cy={-215} rx={26} ry={48} fill="#23160f" stroke={LINE} strokeWidth={4} />
          <ellipse cx={0} cy={-215} rx={14} ry={30} fill="#e8b34a" opacity={0.75 + 0.18 * Math.sin(frame / 14)} />
          <Smoke x={0} y={-255} frame={frame} h={175} phase={1.4} color="#f5dfad" />
          <ellipse cx={0} cy={-515} rx={210} ry={115} fill="#1d442b" stroke={LINE} strokeWidth={5} />
        </g>
      );
    }
    case "gui_basket":
      return (
        <g transform={`translate(${left ? 1500 : 390} ${BASE + 10})`}>
          {/* Woven bamboo highland back-basket filled with herbs/firewood (gùi mây vùng cao, offset from spirit_totem) */}
          <Path d="M -42 -118 L -18 -162 M 4 -120 L 14 -168 M 36 -116 L 52 -156" stroke="#5c4028" sw={10} />
          <Path d="M -56 -118 L 56 -118 L 40 0 Q 0 14 -40 0 Z" fill="#9c7242" sw={4} />
          {[-84, -48, -16].map((gy) => <line key={gy} x1={-48} y1={gy} x2={48} y2={gy} stroke={LINE} strokeWidth={3} opacity={0.45} />)}
          {[-24, 0, 24].map((gx) => <line key={gx} x1={gx} y1={-116} x2={gx * 0.72} y2={4} stroke={LINE} strokeWidth={3} opacity={0.45} />)}
        </g>
      );
    case "sign": {
      const text = (spec.label || "XÓM TRONG").slice(0, 16).toUpperCase();
      const x = left ? 330 : 1590;
      return indoor ? null : (
        <g>
          <line x1={x} y1={BASE} x2={x} y2={470} stroke={LINE} strokeWidth={14} />
          <Box x={x - 210} y={390} w={420} h={110} fill="#1f7a4d" stroke="#e9f2ec" sw={6} />
          <text x={x} y={462} textAnchor="middle" fontSize={text.length > 11 ? 36 : 46} fontWeight={800} fill="#fff" fontFamily="Be Vietnam Pro, sans-serif">{text}</text>
        </g>
      );
    }
    case "boxes":
      return (
        <g>
          {[[120, 0], [260, 0], [190, 112], [1620, 0], [1750, 0]].map(([x, up], i) => (
            <g key={i}>
              <Box x={x} y={BASE - 112 - up} w={130} h={116} fill="#b88f5e" />
              <line x1={x + 65} y1={BASE - 112 - up} x2={x + 65} y2={BASE - 76 - up} stroke="#e0c894" strokeWidth={14} />
            </g>
          ))}
        </g>
      );
    case "bubbles":
      // rings and bubbles on the water where someone just went under
      return (
        <g fill="none" stroke="#e6f6f8" strokeLinecap="round">
          {[0, 1, 2].map((i) => {
            const k = (frame / 46 + i / 3) % 1;
            return <ellipse key={i} cx={960} cy={706} rx={50 + 220 * k} ry={8 + 28 * k} strokeWidth={7} opacity={0.85 * (1 - k)} />;
          })}
          {Array.from({length: 12}, (_, i) => {
            const k = (frame / 30 + i * 0.29) % 1;
            return <circle key={i} cx={870 + ((i * 53) % 190)} cy={710 - 56 * k} r={5 + (i % 3) * 4} strokeWidth={4} opacity={1 - k} />;
          })}
        </g>
      );
    case "pig":
    case "cow":
    case "buffalo":
    case "dog":
    case "cat":
    case "chicken":
    case "duck":
      return <AnimalProp kind={kind} spec={spec} frame={frame} />;
    case "mixer": {
      // the incense powder mixer: hopper, horizontal drum on a steel frame, motor with a belt guard
      const shake = Math.sin(frame * 0.9) * 0.8;
      return (
        <g transform={`translate(1440 ${BASE + 4})`}>
          <ellipse cx={0} cy={4} rx={185} ry={14} fill="#000" opacity={0.28} />
          <Path d="M -130 0 L -108 -120 M 130 0 L 108 -120 M -122 -42 H 122" stroke={LINE} sw={16} />
          <Path d="M -130 0 L -108 -120 M 130 0 L 108 -120 M -122 -42 H 122" stroke="#4d5a63" sw={9} />
          <g transform={`translate(0 ${shake.toFixed(2)})`}>
            <Path d="M -66 -262 H 66 L 40 -206 H -40 Z" fill="#8b9299" />
            <Path d="M -54 -262 Q 0 -286 54 -262 Z" fill="#a9743f" />
            <Box x={-146} y={-212} w={292} h={112} fill="#6f7f78" r={54} sw={5} />
            <path d="M -70 -209 V -103 M 70 -209 V -103" stroke="#4b5852" strokeWidth={7} />
            <path d="M -118 -126 q 14 -18 30 -6 q 12 12 28 2" fill="none" stroke="#8a4b2a" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
            <circle cx={0} cy={-156} r={26} fill="#59665f" stroke={LINE} strokeWidth={4} />
            <line x1={0} y1={-156} x2={Math.cos(frame * 0.12) * 20} y2={-156 + Math.sin(frame * 0.12) * 20} stroke="#c9d0cc" strokeWidth={6} strokeLinecap="round" />
            <Path d="M -24 -100 H 24 L 16 -74 H -16 Z" fill="#5c6a63" />
          </g>
          <Box x={138} y={-84} w={72} h={56} fill="#7a3b2c" r={10} />
          <Box x={-34} y={-30} w={68} h={30} fill="#b98a56" r={6} />
        </g>
      );
    }
    case "torch_drop": {
      // a lit torch tumbles out of the hand, hits the water and sinks with its light; frame counts from the start of this backdrop
      const k = Math.min(1, Math.max(0, frame - 50) / 24);
      const sunk = Math.max(0, Math.min(1, (frame - 74) / 40));
      const tx = 880 + 150 * k;
      const ty = 470 + 236 * k * k + 26 * sunk;
      if (frame < 50) return null;
      return (
        <g>
          <g opacity={1 - sunk} transform={`translate(${tx} ${ty}) rotate(${20 + 300 * k})`}>
            <path d="M 34 -14 L 190 -62 L 190 62 L 34 14 Z" fill="#ffe9a0" opacity={0.28} />
            <Box x={-40} y={-11} w={56} h={22} fill="#4a4f57" r={6} sw={4} />
            <Path d="M 16 -12 L 36 -18 V 18 L 16 12 Z" fill="#c8b25a" sw={4} />
          </g>
          {k >= 1 && sunk < 1 ? (
            <g stroke="#e6f6f8" strokeWidth={6} strokeLinecap="round" fill="none" opacity={1 - sunk}>
              {[-1, -0.45, 0.45, 1].map((d) => (
                <line key={d} x1={1030 + d * 34} y1={700 - 40 * sunk} x2={1030 + d * (54 + 40 * sunk)} y2={668 - 70 * sunk} />
              ))}
            </g>
          ) : null}
          <g fill="none" stroke="#e6f6f8" strokeWidth={6}>
            {k >= 1 ? [0, 1].map((i) => {
              const r = Math.max(0, Math.min(1, (frame - 74 - i * 14) / 60));
              return <ellipse key={i} cx={1030} cy={708} rx={30 + 170 * r} ry={5 + 22 * r} opacity={r > 0 ? 0.85 * (1 - r) : 0} />;
            }) : null}
          </g>
        </g>
      );
    }
    default:
      return null; // rain / fog are weather layers, drawn by DrawnScene
  }
};

const FONT = "Be Vietnam Pro, serif";

/** Words broken into short lines for a paper / screen. */
const wrap = (text: string, per: number, max: number): string[] => {
  const out: string[] = [];
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && `${last} ${w}`.length <= per) out[out.length - 1] = `${last} ${w}`;
    else if (out.length < max) out.push(w);
  }
  return out;
};

const Scribble: React.FC<{x: number; y: number; w: number; n: number; gap?: number; seed: number}> = ({x, y, w, n, gap = 52, seed}) => (
  <g stroke="#4a4a56" strokeWidth={6} strokeLinecap="round" opacity={0.75}>
    {Array.from({length: n}, (_, i) => <line key={i} x1={x} y1={y + i * gap} x2={x + w * (0.55 + 0.45 * rnd(seed, `s${i}`))} y2={y + i * gap} />)}
  </g>
);

/** The object of a close-up, centred around (960, 480). */
const INSERT_ART: Record<InsertKind, React.FC<P>> = {
  ...StoryInserts,
  phone: ({spec, frame}) => {
    // label "wallpaper": nobody is calling, the screen shows a girl's photo
    if (spec.label === "wallpaper") {
      return (
        <g transform="rotate(-4 960 480)">
          <Box x={780} y={120} w={360} h={720} fill="#1d1d22" r={54} sw={8} />
          <Box x={806} y={168} w={308} h={624} fill="#bfe0ea" r={24} />
          <circle cx={1040} cy={330} r={34} fill="#f6d873" />
          <text x={960} y={268} textAnchor="middle" fontSize={64} fontWeight={700} fill="#ffffff" fontFamily={FONT}>11:30</text>
          <Path d="M 1012 470 Q 1092 500 1070 640 Q 1050 600 1020 560 Z" fill="#241a16" />
          <Path d="M 838 788 Q 846 676 916 662 H 1004 Q 1074 676 1082 788 Z" fill="#6fa58c" />
          <circle cx={960} cy={540} r={104} fill="#f0cda9" stroke={LINE} strokeWidth={6} />
          <Path d="M 854 548 Q 842 420 960 420 Q 1078 420 1066 548 Q 1030 478 960 484 Q 890 478 854 548 Z" fill="#241a16" />
          {[922, 998].map((x) => <circle key={x} cx={x} cy={552} r={9} fill={LINE} />)}
          <path d="M 926 588 Q 960 620 994 588" fill="none" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    }
    const ring = Math.sin(frame / 2) * (frame % 60 < 30 ? 2.4 : 0);
    return (
      <g transform={`rotate(${ring} 960 480)`}>
        <Box x={780} y={120} w={360} h={720} fill="#1d1d22" r={54} sw={8} />
        <Box x={806} y={168} w={308} h={624} fill="#e9f4f6" r={24} />
        <text x={960} y={350} textAnchor="middle" fontSize={82} fontWeight={800} fill={LINE} fontFamily={FONT}>{(spec.label || "Má").slice(0, 8)}</text>
        <text x={960} y={420} textAnchor="middle" fontSize={34} fill="#5b6b72" fontFamily={FONT}>đang gọi…</text>
        <circle cx={875} cy={680} r={52} fill="#d2453c" />
        <circle cx={1045} cy={680} r={52 + 6 * Math.abs(Math.sin(frame / 9))} fill="#35a862" />
      </g>
    );
  },
  letter: ({spec}) => {
    const fallbackText = "Thịt máu — Một mạng sống. Đứa con không tên sẽ trở lại tìm máu mình.";
    const lines = wrap(spec.label?.trim() || fallbackText, 22, 6);
    return (
      <g transform="rotate(-2.5 960 480)">
        <Box x={640} y={110} w={640} h={740} fill="#f3ead2" r={8} />
        <line x1={700} y1={180} x2={1220} y2={180} stroke="#b8322c" strokeWidth={3} opacity={0.45} />
        {lines.map((l, i) => <text key={i} x={960} y={260 + i * 74} textAnchor="middle" fontSize={40} fontStyle="italic" fontWeight={600} fill="#5c1b1b" fontFamily={FONT}>{l}</text>)}
      </g>
    );
  },
  notice: ({spec}) => (
    <g transform="rotate(2 960 480)">
      <Box x={640} y={100} w={640} h={760} fill="#f6f2e6" r={6} />
      <Box x={680} y={140} w={560} h={110} fill="#b8322c" />
      <text x={960} y={214} textAnchor="middle" fontSize={(spec.label || "THÔNG BÁO").length > 12 ? 42 : 56} fontWeight={900} fill="#fff" fontFamily={FONT}>{(spec.label || "THÔNG BÁO").slice(0, 20).toUpperCase()}</text>
      <Box x={810} y={290} w={300} h={300} fill="#b9bab5" />
      <circle cx={960} cy={400} r={68} fill="#76776f" />
      <Path d="M 840 590 Q 960 430 1080 590 Z" fill="#76776f" sw={0} />
      <Scribble x={710} y={650} w={500} n={4} seed={spec.seed} />
    </g>
  ),
  /* An old photo held up to us; the label says who is on it ("bà", "ông", "mẹ", "nón", "gia đình", "cưới"…) */
  photo: ({spec, uid}) => {
    const l = ` ${(spec.label ?? "").normalize("NFC").toLowerCase()} `;
    const says = (re: string) => new RegExp(`(^|[^\\p{L}])(${re})(?=$|[^\\p{L}])`, "u").test(l);
    const group = says("gia đình|cả nhà|đại gia đình") ? "family" : says("cưới|vợ chồng|cô dâu") ? "photo" : null;
    const who: Who = says("bà|cụ bà") ? "ba" : says("ông|cụ") ? "ong" : says("con gái|bé gái|em gái") ? "gai" : says("con trai|bé trai|thằng bé|đứa bé|em bé|cậu bé") ? "trai" : says("mẹ|má|cô|chị|vợ|dì|thím|nàng|thiếu nữ") ? "me" : "bo";
    const wide = group === "family";
    const [x, y, w, h] = wide ? [560, 220, 800, 533] : [706, 186, 508, 588];
    return (
      <g transform="rotate(-2 960 480)">
        <rect x={x - 44} y={y - 42} width={w + 112} height={h + 112} rx={14} fill="#1a120c" opacity={0.25} />
        <Box x={x - 56} y={y - 56} w={w + 112} h={h + 112} fill="#8a5a32" r={14} />
        <path d={`M ${x - 44} ${y + h + 40} V ${y - 44} H ${x + w + 42}`} fill="none" stroke="#d9a868" strokeWidth={6} opacity={0.6} />
        <Box x={x - 14} y={y - 14} w={w + 28} h={h + 28} fill="#f1e6cb" r={3} />
        {group ? (
          <Picture kind={group} x={x} y={y} w={w} h={h} pick={0} time="day" />
        ) : (
          <g><clipPath id={`${uid}ph`}><rect x={x} y={y} width={w} height={h} /></clipPath><g clipPath={`url(#${uid}ph)`}><g transform={`translate(${x + w / 2} ${y - 6}) scale(5.1)`}><Bust who={who} hat={says("nón")} /></g></g></g>
        )}
        <rect x={x} y={y} width={w} height={h} fill="#6e5530" opacity={0.08 + 0.08 * rnd(spec.seed, "age")} stroke={LINE} strokeWidth={4} />
        {/* creases of an old print */}
        <path d={`M ${x} ${y + h * 0.16} L ${x + w * 0.13} ${y} M ${x + w} ${y + h * 0.86} L ${x + w * 0.88} ${y + h}`} stroke="#fff6df" strokeWidth={5} opacity={0.65} />
      </g>
    );
  },
  padlock: () => (
    <g>
      <line x1={420} y1={560} x2={1500} y2={560} stroke="#5d6066" strokeWidth={34} />
      <path d="M 830 500 V 360 A 130 130 0 0 1 1090 360 V 500" fill="none" stroke="#c9ced4" strokeWidth={54} />
      <path d="M 830 500 V 360 A 130 130 0 0 1 1090 360 V 500" fill="none" stroke={LINE} strokeWidth={5} />
      <Box x={760} y={470} w={400} h={330} fill="#8e949c" r={36} sw={7} />
      <circle cx={960} cy={600} r={42} fill={LINE} />
      <Box x={940} y={610} w={40} h={90} fill={LINE} sw={0} />
    </g>
  ),
  key: () => (
    <g transform="rotate(-24 960 480)">
      <circle cx={700} cy={480} r={150} fill="none" stroke="#c99f47" strokeWidth={64} />
      <Box x={830} y={450} w={520} h={62} fill="#c99f47" />
      <Box x={1190} y={500} w={44} h={110} fill="#c99f47" />
      <Box x={1290} y={500} w={44} h={76} fill="#c99f47" />
    </g>
  ),
  incense: ({frame, uid}) => (
    <g>
      <Glow id={`${uid}ig`} x={960} y={460} r={540} color="#ffaa55" opacity={0.34} />
      <IncenseBowl x={960} y={840} frame={frame} s={3.3} />
    </g>
  ),
  oil_lamp: ({spec, frame, uid}) => (
    <g>
      <Glow id={`${uid}ol`} x={960} y={420} r={620} color="#ffbe5c" opacity={0.55} />
      <OilLamp x={960} y={832} frame={frame} id={`${uid}olb`} s={4.6} on />
      <text x={960} y={930} textAnchor="middle" fontSize={40} fontStyle="italic" fontWeight={700} fill="#f5e7c8" fontFamily={FONT} opacity={0.9}>
        {(spec.label || "Đèn dầu leo lét trong đêm").slice(0, 42)}
      </text>
    </g>
  ),
  door: ({frame, uid}) => {
    const gap = 40 + 26 * Math.max(0, Math.sin(frame / 45));
    return (
      <g>
        <Door x={760} w={400} h={760} base={860} />
        <rect x={760} y={100} width={gap} height={760} fill="#050405" />
        <Glow id={`${uid}dg`} x={760} y={520} r={190} color="#cfe0ff" opacity={0.25} />
      </g>
    );
  },
  clock: ({spec, frame}) => <Clock x={960} y={470} r={320} frame={frame * 6} time={spec.label} />,
  calendar: ({spec}) => <Calendar x={960} y={150} s={6} day={Number(spec.label?.match(/\d{1,2}/)?.[0]) || 1 + Math.floor(rnd(spec.seed, "day") * 28)} />,
  money: () => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`rotate(${-16 + i * 8} 960 900)`}>
          <Box x={740} y={300 - i * 6} w={440} h={220} fill={i % 2 ? "#7fae84" : "#8cbb8f"} />
          <circle cx={960} cy={410 - i * 6} r={62} fill="#dcecd8" stroke={LINE} strokeWidth={4} />
        </g>
      ))}
    </g>
  ),
  knife: () => (
    <g transform="rotate(-18 960 480)">
      <Path d="M 900 440 H 1420 Q 1360 540 900 520 Z" fill="#ced4da" sw={7} />
      <Box x={560} y={430} w={350} h={104} fill="#6e4a30" r={40} sw={7} />
      {[640, 760].map((x) => <circle key={x} cx={x} cy={482} r={14} fill="#d8b25a" />)}
    </g>
  ),
  box: () => (
    <g>
      <Path d="M 640 420 H 1280 V 800 H 640 Z" fill="#7a4a2c" sw={7} />
      <Path d="M 640 420 L 720 250 H 1360 L 1280 420 Z" fill="#8d5a38" sw={7} />
      <Path d="M 1280 420 L 1360 250 V 640 L 1280 800 Z" fill="#5f3822" sw={7} />
      <Box x={915} y={520} w={90} h={96} fill="#d8b25a" />
    </g>
  ),
  shirt: ({spec}) => <Shirt x={960} y={230} s={3.1} fill={spec.era === "nay" ? "#d9822f" : "#6a4632"} />,
  fire: ({frame, uid}) => (
    <g>
      <Glow id={`${uid}ff`} x={960} y={560} r={760} color="#ff7a1f" opacity={0.7} />
      {[620, 780, 960, 1130, 1300].map((x, i) => <Flame key={x} x={x} y={820} s={i === 2 ? 11 : 6 + (i % 2) * 2} frame={frame} phase={i * 1.9} />)}
      {[640, 900, 1210].map((x) => <Box key={x} x={x - 150} y={800} w={340} h={54} fill="#4a2f1f" r={26} />)}
    </g>
  ),
  map: ({frame, spec}) => {
    const t = Math.min(1, (frame % 300) / 220);
    return (
      <g>
        <Box x={430} y={130} w={1060} h={700} fill="#efe7cf" />
        <path d="M 560 720 C 700 640, 760 560, 900 540 S 1100 420, 1180 340 S 1320 240, 1380 220" fill="none" stroke="#b9ab88" strokeWidth={12} strokeDasharray="22 18" />
        <path d="M 560 720 C 700 640, 760 560, 900 540 S 1100 420, 1180 340 S 1320 240, 1380 220" fill="none" stroke="#c23b34" strokeWidth={12} pathLength={1} strokeDasharray={`${t} 1`} />
        {[[560, 720], [900, 540], [1180, 340], [1380, 220]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={20} fill="#fff" stroke={LINE} strokeWidth={6} />)}
        {spec.label && <text x={960} y={800} textAnchor="middle" fontSize={44} fontWeight={800} fill={LINE} fontFamily={FONT}>{spec.label.slice(0, 34)}</text>}
      </g>
    );
  },
  button: () => (
    <g>
      <circle cx={960} cy={470} r={250} fill="#6b4126" stroke={LINE} strokeWidth={10} />
      <circle cx={960} cy={470} r={190} fill="none" stroke="#4a2b18" strokeWidth={10} />
      {[[900, 410], [1020, 410], [900, 530], [1020, 530]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={30} fill={LINE} />)}
    </g>
  ),
  bowl: ({frame}) => (
    <g>
      {[890, 960, 1030].map((x, i) => <Smoke key={x} x={x} y={405} h={210} frame={frame} phase={i * 2} sw={5} />)}
      {/* Pedestal ring foot */}
      <path d="M 815 796 L 838 742 H 1082 L 1105 796 Z" fill="#dcd6c8" stroke={LINE} strokeWidth={7} strokeLinejoin="round" />
      <line x1={834} y1={768} x2={1086} y2={768} stroke="#2f5791" strokeWidth={7} />
      {/* Classic Bát Tràng porcelain bowl */}
      <Path d="M 670 468 H 1250 C 1236 668, 1110 748, 960 748 C 810 748, 684 668, 670 468 Z" fill="#f0ece0" sw={7} />
      <path d="M 720 508 C 722 612, 780 688, 860 714" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.62} />
      {/* Cobalt-blue floral wave motif */}
      <path d="M 692 528 Q 960 582 1228 528" fill="none" stroke="#2f5791" strokeWidth={10} />
      <path d="M 730 600 Q 815 636 900 604 Q 960 580 1020 604 Q 1105 636 1190 600" fill="none" stroke="#3c6cb0" strokeWidth={8} strokeLinecap="round" />
      {/* Steaming rice / porridge mound inside bowl */}
      <ellipse cx={960} cy={468} rx={290} ry={62} fill="#f8f5ec" stroke={LINE} strokeWidth={7} />
      <path d="M 730 468 Q 960 368 1190 468 Q 960 510 730 468 Z" fill="#faf7f0" stroke="#d9d1be" strokeWidth={4} />
      {/* Resting bamboo chopsticks across rim */}
      <line x1={845} y1={415} x2={1320} y2={350} stroke="#8c5a2b" strokeWidth={15} strokeLinecap="round" />
      <line x1={845} y1={415} x2={1320} y2={350} stroke={LINE} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      <line x1={858} y1={436} x2={1330} y2={382} stroke="#a66e38" strokeWidth={15} strokeLinecap="round" />
    </g>
  ),
};

export const Insert: React.FC<P & {kind: InsertKind}> = ({kind, ...p}) => {
  const Art = INSERT_ART[kind];
  return (
    <g>
      <rect x={-60} y={-60} width={2040} height={1200} fill="#241a17" />
      <Glow id={`${p.uid}bg`} x={960} y={420} r={900} color="#a8764a" opacity={0.55} />
      <rect x={-60} y={860} width={2040} height={300} fill="#3a2820" />
      <line x1={-60} y1={860} x2={1980} y2={860} stroke={LINE} strokeWidth={6} />
      <ellipse cx={960} cy={862} rx={420} ry={30} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${Math.sin(p.frame / 40) * 6})`}>
        <Art {...p} />
      </g>
    </g>
  );
};
