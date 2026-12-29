/**
 * The home of a wealthy village family (nhà phú hộ / ông bà chủ có xe hơi, kẻ ăn người ở):
 *   RichHouseYard      two-storey French-style villa, balustrade, paved court, stone lions, potted kumquats, black car
 *   RichHouseInterior  drawing room: chandelier, gilded board and couplets, inlaid tea cabinet, carved salon set,
 *                      big porcelain vases, grandfather clock, patterned cement tiles
 * Use these whenever the story says the family is rich; a plank room or a plain tiled house contradicts the narration.
 */
import React from "react";
import {BASE, Box, Bush, Glow, LINE, Palm, Path, Sky} from "./kit";
import type {DrawnSpec} from "./types";

type SetProps = {spec: DrawnSpec; frame: number; uid: string};

const GOLD = "#d9ad4c";
const WOOD = "#5a2a1a";
const WOOD_HI = "#7b3d26";
const WOOD_DK = "#381810";

/** Tiled ground in one-point perspective. */
const Tiles: React.FC<{y0: number; a: string; b: string; line: string; vy?: number}> = ({y0, a, b, line, vy = 430}) => {
  const rows = [y0, y0 + 30, y0 + 68, y0 + 116, y0 + 178, 1100];
  const px = (c: number, y: number) => 960 + c * 128 * ((y - vy) / (y0 - vy));
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = -9; c < 9; c++) {
      if ((r + c) % 2 === 0) continue;
      cells.push(
        <polygon key={`${r}_${c}`} points={`${px(c, rows[r])},${rows[r]} ${px(c + 1, rows[r])},${rows[r]} ${px(c + 1, rows[r + 1])},${rows[r + 1]} ${px(c, rows[r + 1])},${rows[r + 1]}`} fill={b} />,
      );
    }
  }
  return (
    <g>
      <rect x={-60} y={y0} width={2040} height={1160 - y0} fill={a} />
      {cells}
      {rows.slice(1, -1).map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} stroke={line} strokeWidth={2} opacity={0.45} />)}
      <line x1={-60} y1={y0} x2={1980} y2={y0} stroke={LINE} strokeWidth={4} opacity={0.7} />
    </g>
  );
};

const Vase: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={44} ry={8} fill="#000" opacity={0.25} />
    <Path d="M -26 0 C -62 -60 -52 -120 -20 -146 L -24 -176 H 24 L 20 -146 C 52 -120 62 -60 26 0 Z" fill="#eef2f4" />
    <Path d="M -49 -84 Q 0 -62 49 -84 M -46 -104 Q 0 -84 46 -104" stroke="#2f5c9c" sw={5} />
    <Path d="M -18 -36 q 18 -30 36 0 q -18 18 -36 0 M -34 -60 q 10 -14 20 0 M 14 -60 q 10 -14 20 0" stroke="#2f5c9c" sw={4} />
    <Path d="M -20 -152 H 20" stroke="#2f5c9c" sw={5} />
  </g>
);

const Kumquat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={52} ry={9} fill="#000" opacity={0.25} />
    <rect x={-6} y={-120} width={12} height={62} fill="#6b4a2c" stroke={LINE} strokeWidth={3} />
    <Path d="M 0 -262 C 42 -240 70 -160 62 -112 Q 0 -86 -62 -112 C -70 -160 -42 -240 0 -262 Z" fill="#3c7a3a" />
    {[[-28, -140], [6, -128], [34, -146], [-12, -172], [22, -184], [-30, -108], [0, -218], [42, -116]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={8} fill="#f0962e" stroke={LINE} strokeWidth={2} />
    ))}
    <Path d="M -44 -62 H 44 L 34 0 H -34 Z" fill="#eef2f4" />
    <Path d="M -40 -42 H 40" stroke="#2f5c9c" sw={5} />
  </g>
);

const Shutters: React.FC<{x: number; y: number; w: number; h: number; lit: boolean}> = ({x, y, w, h, lit}) => (
  <g>
    <Box x={x} y={y} w={w} h={h} fill={lit ? "#ffd98a" : "#35505c"} r={2} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={LINE} strokeWidth={4} />
    <line x1={x} y1={y + h * 0.4} x2={x + w} y2={y + h * 0.4} stroke={LINE} strokeWidth={3} />
    {[x - w * 0.46, x + w].map((sx, i) => (
      <g key={i}>
        <Box x={sx} y={y} w={w * 0.46} h={h} fill="#2f6b52" r={2} />
        {Array.from({length: Math.floor(h / 18) - 1}, (_, k) => (
          <line key={k} x1={sx + 6} y1={y + 16 + k * 18} x2={sx + w * 0.46 - 6} y2={y + 16 + k * 18} stroke="#1d4636" strokeWidth={3} />
        ))}
      </g>
    ))}
    <Box x={x - w * 0.5} y={y + h} w={w * 2} h={14} fill="#fbf3dc" r={2} sw={3} />
  </g>
);

const Balusters: React.FC<{x: number; y: number; w: number; h?: number}> = ({x, y, w, h = 52}) => (
  <g>
    {Array.from({length: Math.floor(w / 26)}, (_, i) => (
      <Path key={i} d={`M ${x + 9 + i * 26} ${y + h} q -7 -18 0 -28 q 6 -8 0 -${h - 32} h 8 q -6 ${h - 40} 0 ${h - 32} q 7 10 0 28 Z`} fill="#fbf3dc" sw={2.4} />
    ))}
    <Box x={x - 6} y={y - 8} w={w + 12} h={13} fill="#fbf3dc" r={3} sw={3.4} />
    <Box x={x - 6} y={y + h - 4} w={w + 12} h={12} fill="#fbf3dc" r={2} sw={3.4} />
  </g>
);

const Car: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={190} cy={4} rx={220} ry={14} fill="#000" opacity={0.32} />
    <Path d="M 0 -34 Q -4 -84 34 -90 L 96 -96 Q 122 -158 158 -160 H 252 Q 282 -158 302 -98 L 356 -90 Q 388 -84 384 -34 Z" fill="#1e2229" />
    <Path d="M 112 -98 Q 132 -146 160 -147 H 196 V -98 Z M 208 -98 V -147 H 248 Q 268 -146 286 -98 Z" fill="#a9c9d6" sw={3} />
    <Path d="M 8 -62 H 376" stroke="#c9ced6" sw={5} />
    <circle cx={372} cy={-70} r={11} fill="#ffeaa8" stroke={LINE} strokeWidth={3} />
    <Path d="M -8 -30 H 60 M 324 -30 H 394" stroke="#c9ced6" sw={10} />
    <Path d="M 214 -80 h 18" stroke="#c9ced6" sw={5} />
    {[78, 304].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-24} r={34} fill="#15171b" stroke={LINE} strokeWidth={4} />
        <circle cx={cx} cy={-24} r={17} fill="#d3d7de" stroke={LINE} strokeWidth={3} />
      </g>
    ))}
  </g>
);

export const RichHouseYard: React.FC<SetProps> = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const lit = spec.time !== "day";
  const wall = night ? "#a08d5c" : "#f0d48c";
  const wallLo = night ? "#8b7a50" : "#e2c175";
  const trim = night ? "#b9b29c" : "#fbf3dc";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}sky`} />
      <path d="M -60 600 Q 140 450 330 530 Q 960 420 1590 530 Q 1780 440 1980 590 V 830 H -60 Z" fill={night ? "#1b3626" : "#5b8e4c"} />
      <Palm x={70} y={800} s={1.25} frame={frame} />
      <Palm x={1840} y={800} s={1.3} frame={frame} />

      {/* garden wall with iron railings on both sides */}
      {[[-60, 380], [1540, 440]].map(([x, w], i) => (
        <g key={i}>
          <Box x={x} y={700} w={w} h={130} fill={wallLo} r={0} />
          {Array.from({length: Math.floor(w / 30)}, (_, k) => (
            <Path key={k} d={`M ${x + 15 + k * 30} 700 V 618 l -6 10 M ${x + 15 + k * 30} 618 l 6 10`} stroke="#22262c" sw={5} />
          ))}
          <line x1={x} y1={646} x2={x + w} y2={646} stroke="#22262c" strokeWidth={5} />
        </g>
      ))}

      {/* villa: hipped roof, two floors */}
      <Path d="M 300 196 L 420 66 H 1500 L 1620 196 Z" fill={night ? "#5b2a22" : "#b5472f"} />
      {[100, 132, 164].map((y, i) => <line key={y} x1={392 - i * 30} y1={y} x2={1528 + i * 30} y2={y} stroke="#7d2c1e" strokeWidth={4} opacity={0.6} />)}
      <Path d="M 860 196 L 960 96 L 1060 196 Z" fill={trim} />
      <circle cx={960} cy={160} r={18} fill={lit ? "#ffd98a" : "#35505c"} stroke={LINE} strokeWidth={4} />
      <Box x={330} y={196} w={1260} h={634} fill={wall} r={0} />
      <Box x={312} y={190} w={1296} h={22} fill={trim} r={2} />
      <Box x={318} y={478} w={1284} h={22} fill={trim} r={2} />
      <rect x={332} y={760} width={1256} height={68} fill={wallLo} />
      {[330, 640, 1240, 1550].map((x) => (
        <g key={x}>
          <rect x={x} y={212} width={40} height={266} fill={trim} stroke={LINE} strokeWidth={3} />
          <rect x={x} y={500} width={40} height={328} fill={trim} stroke={LINE} strokeWidth={3} />
        </g>
      ))}
      {/* upper floor */}
      <Shutters x={458} y={268} w={94} h={160} lit={lit} />
      <Shutters x={1368} y={268} w={94} h={160} lit={lit} />
      <Path d="M 850 478 V 300 Q 960 214 1070 300 V 478 Z" fill={lit ? "#ffd98a" : "#35505c"} />
      <Path d="M 960 258 V 478 M 850 340 H 1070" sw={4} />
      <Balusters x={690} y={420} w={540} />
      {/* ground floor */}
      <Shutters x={458} y={560} w={94} h={180} lit={lit} />
      <Shutters x={1368} y={560} w={94} h={180} lit={lit} />
      {/* portico and carved double door */}
      <Path d="M 838 828 V 600 Q 960 512 1082 600 V 828 Z" fill={WOOD_DK} />
      <Path d="M 852 828 V 612 H 955 V 828 Z M 965 828 V 612 H 1068 V 828 Z" fill={WOOD} />
      <Path d="M 868 640 h 72 v 74 h -72 Z M 868 734 h 72 v 72 h -72 Z M 980 640 h 72 v 74 h -72 Z M 980 734 h 72 v 72 h -72 Z" stroke={GOLD} sw={3} />
      <circle cx={946} cy={724} r={6} fill={GOLD} />
      <circle cx={974} cy={724} r={6} fill={GOLD} />
      {[732, 1148].map((x) => (
        <g key={x}>
          <Box x={x} y={500} w={42} h={322} fill={trim} r={4} />
          <Box x={x - 10} y={496} w={62} h={20} fill={trim} r={3} />
          <Box x={x - 10} y={808} w={62} h={22} fill={trim} r={3} />
        </g>
      ))}
      <Path d="M 960 500 V 540" sw={4} />
      <Path d="M 942 540 H 978 L 972 580 H 948 Z" fill={lit ? "#ffe29a" : "#e9dfc4"} />
      {lit ? <Glow id={`${uid}lamp`} x={960} y={570} r={260} opacity={0.5} /> : null}

      <Tiles y0={828} a={night ? "#6d675c" : "#d9ccb0"} b={night ? "#5a564e" : "#c4b18e"} line="#7a6a4e" />
      {/* steps */}
      <Box x={780} y={818} w={360} h={20} fill={trim} r={2} />
      <Box x={750} y={836} w={420} h={20} fill={trim} r={2} />
      <Bush x={400} y={838} s={0.7} fill="#3f7f3c" />
      <Bush x={1330} y={838} s={0.7} fill="#3f7f3c" />
      <Kumquat x={690} y={862} s={0.86} />
      <Kumquat x={1230} y={862} s={0.86} />
      <Car x={1500} y={884} />
      <Vase x={150} y={872} s={0.95} />
      <Kumquat x={290} y={872} s={0.95} />
    </g>
  );
};

const Couplet: React.FC<{x: number}> = ({x}) => (
  <g>
    <Box x={x} y={250} w={58} h={340} fill="#7c1c15" r={6} />
    <rect x={x + 7} y={258} width={44} height={324} rx={4} fill="none" stroke={GOLD} strokeWidth={3} />
    {[290, 344, 398, 452, 506].map((y) => (
      <Path key={y} d={`M ${x + 18} ${y} h 22 M ${x + 29} ${y - 10} v 32 M ${x + 18} ${y + 20} q 11 -12 22 0`} stroke={GOLD} sw={4} />
    ))}
  </g>
);

const Armchair: React.FC<{x: number; y: number; flip?: boolean}> = ({x, y, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx={0} cy={2} rx={92} ry={10} fill="#000" opacity={0.28} />
    <Path d="M -78 -96 Q -92 -214 -30 -220 Q 0 -240 30 -220 Q 92 -214 78 -96 Z" fill={WOOD} />
    <Path d="M -52 -104 Q -62 -190 0 -194 Q 62 -190 52 -104 Z" fill="#9a2f2a" sw={3} />
    <circle cx={0} cy={-150} r={17} fill="none" stroke={GOLD} strokeWidth={4} />
    <Box x={-88} y={-102} w={176} h={34} fill={WOOD_HI} r={8} />
    <Path d="M -82 -68 q -8 40 4 68 h 14 q -8 -36 8 -68 Z M 82 -68 q 8 40 -4 68 h -14 q 8 -36 -8 -68 Z" fill={WOOD} />
  </g>
);

export const RichHouseInterior: React.FC<SetProps> = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const lit = spec.time !== "day";
  const sky = night ? "#17234a" : spec.time === "dusk" ? "#d97a47" : "#a9d8ee";
  const swing = Math.sin(frame / 14) * 9;
  return (
    <g>
      <rect x={-60} y={-60} width={2040} height={BASE + 60} fill={night ? "#a3925f" : "#ead9a6"} />
      {/* damask pattern, cornice, wood panelling */}
      {Array.from({length: 40}, (_, i) => {
        const x = 60 + (i % 10) * 200 + (Math.floor(i / 10) % 2) * 100;
        const y = 150 + Math.floor(i / 10) * 118;
        return <path key={i} d={`M ${x} ${y - 20} q 16 20 0 40 q -16 -20 0 -40 M ${x - 18} ${y} q 18 12 36 0`} fill="none" stroke="#c9ad68" strokeWidth={4} opacity={0.5} />;
      })}
      <Box x={-60} y={0} w={2040} h={40} fill="#fbf3dc" r={0} />
      <Box x={-60} y={40} w={2040} h={14} fill={GOLD} r={0} sw={3} />
      <Box x={-60} y={650} w={2040} h={176} fill={WOOD} r={0} />
      {Array.from({length: 13}, (_, i) => <rect key={i} x={18 + i * 150} y={674} width={118} height={126} fill="none" stroke={WOOD_HI} strokeWidth={5} />)}

      {/* tall windows with velvet curtains */}
      {[60, 1600].map((x) => (
        <g key={x}>
          <Box x={x} y={140} w={260} h={440} fill={sky} r={4} />
          <Path d={`M ${x + 130} 140 V 580 M ${x} 290 H ${x + 260} M ${x} 435 H ${x + 260}`} stroke="#fbf3dc" sw={9} />
          <Path d={`M ${x - 26} 118 H ${x + 88} Q ${x + 70} 340 ${x - 2} 430 L ${x + 14} 640 H ${x - 26} Z`} fill="#8e1f27" />
          <Path d={`M ${x + 286} 118 H ${x + 172} Q ${x + 190} 340 ${x + 262} 430 L ${x + 246} 640 H ${x + 286} Z`} fill="#8e1f27" />
          <Path d={`M ${x - 6} 425 h 24 M ${x + 242} 425 h 24`} stroke={GOLD} sw={9} />
          <Box x={x - 44} y={104} w={348} h={20} fill={GOLD} r={10} />
        </g>
      ))}

      {/* gilded board, couplets, landscape painting */}
      <Box x={730} y={96} w={460} h={104} fill="#7c1c15" r={8} />
      <rect x={742} y={108} width={436} height={80} rx={5} fill="none" stroke={GOLD} strokeWidth={5} />
      {[810, 910, 1010, 1110].map((x) => <Path key={x} d={`M ${x - 24} 128 h 48 M ${x} 118 v 58 M ${x - 22} 150 h 44 M ${x - 20} 174 q 20 -18 40 0`} stroke={GOLD} sw={6} />)}
      <Couplet x={640} />
      <Couplet x={1222} />
      <Box x={760} y={236} w={400} h={218} fill={GOLD} r={6} />
      <rect x={776} y={252} width={368} height={186} fill="#d6e3da" stroke={LINE} strokeWidth={3} />
      <path d="M 776 400 L 850 300 L 910 370 L 990 276 L 1070 372 L 1144 320 V 438 H 776 Z" fill="#6f9a84" />
      <path d="M 776 414 Q 900 390 1144 420 V 438 H 776 Z" fill="#8fb7cc" />

      <Tiles y0={BASE} a={night ? "#8c8069" : "#e8dcc0"} b={night ? "#6f3f32" : "#b5654c"} line="#6b4634" />
      <Path d="M 420 890 L 1500 890 L 1640 1010 L 280 1010 Z" fill="#8e1f27" />
      <Path d="M 446 902 L 1474 902 L 1592 998 L 328 998 Z" stroke={GOLD} sw={5} />

      {/* inlaid tea cabinet with china */}
      <Box x={700} y={500} w={520} h={326} fill={WOOD} r={6} />
      <Box x={684} y={486} w={552} h={24} fill={WOOD_HI} r={6} />
      {[716, 884, 1052].map((x, i) => (
        <g key={x}>
          <rect x={x} y={526} width={152} height={132} fill={i === 1 ? "#2a1610" : "#c3d6da"} stroke={LINE} strokeWidth={4} />
          {i === 1 ? <Path d={`M ${x + 40} 640 q -16 -60 36 -70 q 52 10 36 70 Z`} fill="#eef2f4" /> : <Path d={`M ${x + 20} 646 q 0 -26 18 -26 q 18 0 18 26 Z M ${x + 84} 646 v -50 q 22 -16 44 0 v 50 Z`} fill="#eef2f4" sw={3} />}
          <rect x={x} y={676} width={152} height={120} fill={WOOD_DK} stroke={LINE} strokeWidth={4} />
          <Path d={`M ${x + 30} 740 q 46 -56 92 0 q -46 44 -92 0 M ${x + 76} 712 v 50`} stroke="#d9e6df" sw={4} />
        </g>
      ))}

      {/* grandfather clock */}
      <Box x={452} y={270} w={124} h={556} fill={WOOD} r={6} />
      <Path d="M 442 270 Q 514 206 586 270 Z" fill={WOOD_HI} />
      <circle cx={514} cy={344} r={44} fill="#fbf3dc" stroke={GOLD} strokeWidth={6} />
      <Path d="M 514 344 V 314 M 514 344 L 536 354" sw={5} />
      <rect x={476} y={416} width={76} height={270} fill="#22100b" stroke={GOLD} strokeWidth={4} />
      <g transform={`rotate(${swing} 514 420)`}>
        <line x1={514} y1={420} x2={514} y2={610} stroke={GOLD} strokeWidth={5} />
        <circle cx={514} cy={620} r={20} fill={GOLD} stroke={LINE} strokeWidth={3} />
      </g>

      <Vase x={384} y={866} s={1.35} />
      <Vase x={1536} y={866} s={1.35} />
      <Armchair x={210} y={872} />
      <Armchair x={1710} y={872} flip />

      {/* chandelier */}
      <g transform="translate(0 14) scale(1 0.8)">
      <Path d="M 960 -10 V 40" stroke={GOLD} sw={7} />
      <Path d="M 840 62 Q 960 118 1080 62 M 892 60 Q 960 90 1028 60 M 960 40 V 100" stroke={GOLD} sw={7} />
      {[840, 892, 960, 1028, 1080].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={34} width={12} height={28} fill="#fffbe9" stroke={LINE} strokeWidth={2} />
          <ellipse cx={x} cy={26} rx={7} ry={11} fill={lit ? "#ffe08a" : "#fff3c9"} stroke={LINE} strokeWidth={2} />
        </g>
      ))}
      </g>
      {lit ? <Glow id={`${uid}ch`} x={960} y={60} r={620} opacity={0.42} /> : null}
    </g>
  );
};
