/** Southern delta, Khmer pagoda, wild shrine and forest-road sets, in the same hand as village.tsx. x 640..1280 stays calm for the cast. */
import React from "react";
import {Banana, BambooGrove, BASE, Box, Glow, HangLamp, House, IncenseBowl, LINE, OilLamp, Palm, Path, Sky, rnd, useTone} from "./kit";
import type {DrawnSpec} from "./types";
import {BasketOf, BigJar, FirewoodStack, FlowerPot, Hearth, HungHat, HungString, LotusPad, Reeds, Sampan, Stool, TeaSet, ThatchRoof, TileRoof, Tray, WaterSheet} from "./village_kit";
import {Country, Fireflies, Grass, Jetty} from "./village";

type SetFC = React.FC<{spec: DrawnSpec; frame: number; uid: string}>;
const lit = (s: DrawnSpec) => s.time !== "day";
const bloody = (s: DrawnSpec) => Boolean(s.props?.includes("blood_moon"));

/** Leafy mass with a scalloped edge. */
const puff = (cx: number, cy: number, rx: number, ry: number, n = 11, seed = 1) => {
  const at = (i: number) => {
    const a = (i / n) * Math.PI * 2;
    const k = 0.93 + rnd(seed, `pf${i % n}`) * 0.14;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
  };
  let d = `M ${at(0).map((v) => v.toFixed(1)).join(" ")}`;
  for (let i = 1; i <= n; i++) {
    const [x, y] = at(i);
    const a = ((i - 0.5) / n) * Math.PI * 2;
    d += ` Q ${(cx + Math.cos(a) * rx * 1.24).toFixed(1)} ${(cy + Math.sin(a) * ry * 1.24).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} Z`;
};

/** Dừa nước: long feather fronds rising from the mud. */
export const Nipa: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => {
  const t = useTone();
  const c = [t("#4d8a45", "#5f7838", "#1c4034"), t("#63a04e", "#758a42", "#275240"), t("#3f7a3f", "#4f6a34", "#17362d")];
  const sway = Math.sin(frame / 40 + x) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      {[-74, 72, -50, 50, -26, 27, 2].map((deg, i) => {
        const len = 330 - Math.abs(deg) * 1.1 + ((i * 29) % 34);
        const bend = deg * 0.62;
        // frond outline: leaflets down both sides of a curved rib
        const rib = (k: number): [number, number] => [bend * 1.2 * k * k, -len * k + Math.abs(bend) * 1.1 * k * k];
        const n = 9;
        let up = "M 0 0";
        let down = "";
        for (let j = 1; j <= n; j++) {
          const k = j / n;
          const w = 46 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.14)) + 3;
          const [px, py] = rib(k);
          const [qx, qy] = rib(k - 0.55 / n);
          up += ` L ${(px - w).toFixed(1)} ${(py - 8).toFixed(1)} L ${(qx - w * 0.78).toFixed(1)} ${qy.toFixed(1)}`;
          down = ` L ${(qx + w * 0.78).toFixed(1)} ${qy.toFixed(1)} L ${(px + w).toFixed(1)} ${(py - 8).toFixed(1)}${down}`;
        }
        const [tx, ty] = rib(1.08);
        return (
          <g key={deg} transform={`rotate(${deg * 0.62 + sway * (1 + (i % 3) * 0.3)})`}>
            <path d={`${up} L ${tx.toFixed(1)} ${ty.toFixed(1)}${down.split(" L ").filter(Boolean).map((q) => ` L ${q}`).join("")} Z`} fill={c[i % 3]} stroke={LINE} strokeWidth={2.4} />
            <path d={`M 0 0 Q ${rib(0.5)[0].toFixed(1)} ${rib(0.5)[1].toFixed(1)} ${rib(1)[0].toFixed(1)} ${rib(1)[1].toFixed(1)}`} fill="none" stroke={t("#c3d08a", "#b8b064", "#4d7a5e")} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M -52 10 Q -44 -34 -18 -30 Q 0 -52 20 -30 Q 46 -34 54 10 Z" fill={t("#7a5a3a", "#684a2e", "#2c241d")} stroke={LINE} strokeWidth={3} />
    </g>
  );
};

/** Lục bình: a floating raft of round glossy leaves with pale violet flower spikes. */
const Hyacinths: React.FC<{y: number; frame: number; seed: number; n?: number; depth?: number}> = ({y, frame, seed, n = 7, depth = 90}) => {
  const t = useTone();
  const dark = t("#3d7d45", "#4f6c38", "#1a4236");
  const light = t("#61a356", "#748a44", "#2a5a47");
  return (
    <g>
      {Array.from({length: n}, (_, i) => ({i, k: rnd(seed, `hk${i}`)})).sort((a, b) => a.k - b.k).map(({i, k}) => {
        const x = ((((i + rnd(seed, `hj${i}`) * 0.7) * 2240) / n + frame * (0.25 + k * 0.2)) % 2240) - 150;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${(y + k * depth + Math.sin(frame / 34 + i) * 2.5).toFixed(1)}) scale(${(0.5 + k * 0.6).toFixed(2)})`} strokeLinejoin="round">
            <ellipse cx={0} cy={12} rx={86} ry={10} fill="#0b1d25" opacity={0.25} />
            {[-62, -34, 40, 66, -8, 18].map((dx, j) => <path key={dx} d={`M ${dx} 10 Q ${dx - 26} -2 ${dx - 18} -22 Q ${dx} -40 ${dx + 18} -22 Q ${dx + 26} -2 ${dx} 10 Z`} fill={j % 2 ? light : dark} stroke={LINE} strokeWidth={2.8} />)}
            {i % 2 === 0 && <g><path d="M 6 -14 V -56" stroke={light} strokeWidth={5} />{[[-5, -38], [16, -44], [-2, -54], [12, -62], [5, -72]].map(([fx, fy], j) => <circle key={j} cx={fx} cy={fy} r={10 - j * 0.8} fill={t("#b79be0", "#b487b8", "#7f6fb0")} stroke={LINE} strokeWidth={2.2} />)}<circle cx={6} cy={-52} r={3.4} fill="#f4d35e" /></g>}
          </g>
        );
      })}
    </g>
  );
};

/** Weathered planks across the front, where the cast stands. */
const Deck: React.FC<{y?: number; seed: number}> = ({y = 792, seed}) => {
  const t = useTone();
  const rows = [0, 34, 78, 134, 204, 292];
  return (
    <g>
      <rect x={-60} y={y} width={2040} height={320} fill={t("#a97d52", "#8c5f3d", "#3a2e27")} stroke={LINE} strokeWidth={5} />
      {rows.slice(1).map((r, i) => <g key={r}><line x1={-60} y1={y + r} x2={1980} y2={y + r} stroke={LINE} strokeWidth={3 + i * 0.5} opacity={0.6} /><line x1={-60} y1={y + r + 5} x2={1980} y2={y + r + 5} stroke={t("#cda273", "#ab7a50", "#52433a")} strokeWidth={3} opacity={0.6} /></g>)}
      {rows.slice(0, -1).map((r, i) => [0, 1, 2].map((j) => { const x = 180 + j * 660 + rnd(seed, `dk${i}${j}`) * 380; return <g key={`${i}${j}`}><line x1={x} y1={y + r + 2} x2={x} y2={y + rows[i + 1]} stroke={LINE} strokeWidth={3} opacity={0.55} /><circle cx={x - 14} cy={y + (r + rows[i + 1]) / 2} r={3} fill={LINE} opacity={0.5} /><circle cx={x + 14} cy={y + (r + rows[i + 1]) / 2} r={3} fill={LINE} opacity={0.5} /></g>; }))}
    </g>
  );
};

/** Wall of dried nipa leaf held by split bamboo. */
const LeafWall: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const t = useTone();
  const rows = Math.max(3, Math.round(h / 44));
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} fill={t("#c09a62", "#a67a48", "#4a3c30")} r={2} />
      {Array.from({length: rows}, (_, r) => {
        const y0 = y + (r * h) / rows;
        const n = Math.round(w / 22);
        return <path key={r} d={Array.from({length: n}, (_, i) => `M ${(x + 8 + (i * (w - 16)) / n).toFixed(1)} ${(y0 + 6).toFixed(1)} l ${r % 2 ? 7 : -5} ${(h / rows - 12).toFixed(1)}`).join(" ")} stroke={t("#8f6a3c", "#7a522c", "#2f261e")} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />;
      })}
      {Array.from({length: rows - 1}, (_, r) => <line key={r} x1={x + 3} y1={y + ((r + 1) * h) / rows} x2={x + w - 3} y2={y + ((r + 1) * h) / rows} stroke={t("#e0c288", "#c69a62", "#645443")} strokeWidth={5} opacity={0.85} />)}
    </g>
  );
};

const thatch = (t: (a: string, b: string, c: string) => string) => ({fill: t("#b48f56", "#9c733f", "#3e3427"), hi: t("#c8a566", "#b0834a", "#4a3f2f"), dark: t("#7d5c30", "#6a4724", "#261f17")});

/** Cầu khỉ: one bamboo pole to walk on, one to hold. */
const MonkeyBridge: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const t = useTone();
  const c = t("#b08c4c", "#93703a", "#40372a");
  const rod = (d: string, k: string, sw = 9) => <g key={k}><path d={d} stroke={LINE} strokeWidth={sw + 5} fill="none" strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" /></g>;
  return (
    <g>
      {[0.16, 0.5, 0.84].map((k) => <g key={k}>{rod(`M ${x + w * k - 30} ${y + 66} L ${x + w * k + 16} ${y - 74}`, "a", 6)}{rod(`M ${x + w * k + 30} ${y + 66} L ${x + w * k - 16} ${y - 74}`, "b", 6)}</g>)}
      {rod(`M ${x} ${y + 12} Q ${x + w / 2} ${y - 26} ${x + w} ${y + 12}`, "walk", 10)}
      {rod(`M ${x + 20} ${y - 50} Q ${x + w / 2} ${y - 84} ${x + w - 20} ${y - 50}`, "rail", 5)}
    </g>
  );
};

export const MekongCanal: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  return (
    <g>
      <Country {...p} flat horizon={530} land={t("#7fab55", "#7d7b3a", "#1b3129")} />
      {[[120, 0.5], [250, 0.62], [700, 0.46], [1130, 0.5], [1760, 0.6]].map(([x, s]) => <Palm key={x} x={x} y={560} s={s} frame={frame} />)}
      {[[420, 210, 92], [1420, 230, 98]].map(([x, w, h]) => <House key={x} x={x} w={w} h={h} wall={night ? "#554c44" : "#d3b683"} roof={night ? "#33292a" : "#9c7746"} thatch lit={lit(spec)} base={562} />)}
      <BambooGrove x={910} y={562} s={0.42} frame={frame} night={night} />
      <WaterSheet y0={560} y1={830} frame={frame} seed={spec.seed} id={`${uid}w`} />
      {bloody(spec) && <rect x={-60} y={560} width={2040} height={270} fill="#8a1f22" opacity={0.34} />}
      {lit(spec) && Array.from({length: 8}, (_, i) => { const w = 130 - i * 9 + Math.sin(frame / 18 + i) * 12; return <rect key={i} x={(bloody(spec) ? 360 : 1500) - w / 2} y={582 + i * 24} width={w} height={6} rx={3} fill={bloody(spec) ? "#ff7a6a" : t("#fff", "#ffd9a0", "#dfe9ff")} opacity={0.42 - i * 0.035} />; })}
      <MonkeyBridge x={1190} y={604} w={420} />
      {!spec.props?.includes("boat") && <Sampan x={620 + ((frame * 0.25) % 260)} y={668} s={0.62} frame={frame} canopy />}
      <Hyacinths y={676} frame={frame} seed={spec.seed} n={8} depth={70} />
      <Nipa x={70} y={822} s={1.2} frame={frame} /><Nipa x={330} y={812} s={0.86} frame={frame} />
      <Nipa x={1850} y={826} s={1.25} frame={frame} /><Nipa x={1600} y={814} s={0.84} frame={frame} />
      <Deck seed={spec.seed} />
      {[36, 520, 1400, 1884].map((x) => <g key={x}><Box x={x - 15} y={716} w={30} h={150} fill={t("#8a6038", "#724a28", "#372b21")} r={6} /><path d={`M ${x - 16} 750 h 32 M ${x - 16} 762 h 32`} stroke="#d9c08a" strokeWidth={5} /></g>)}
      <BasketOf x={440} y={872} s={0.85} of="fish" seed={spec.seed} /><BigJar x={1490} y={876} s={0.72} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const StiltHouse: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const wood = t("#8a6038", "#724a28", "#372b21");
  const glow = lit(spec) ? "#ffd98a" : t("#6b543c", "#6b543c", "#241c17");
  return (
    <g>
      <Country {...p} flat horizon={540} land={t("#7fab55", "#7d7b3a", "#1b3129")} />
      <Palm x={1010} y={566} s={0.5} frame={frame} /><Palm x={1700} y={566} s={0.62} frame={frame} />
      <House x={1240} w={200} h={90} wall={night ? "#554c44" : "#d3b683"} roof={night ? "#33292a" : "#9c7746"} thatch lit={lit(spec)} base={564} />
      <Palm x={96} y={640} s={1.25} frame={frame} />
      <WaterSheet y0={562} y1={830} frame={frame} seed={spec.seed} id={`${uid}w`} />
      <Hyacinths y={640} frame={frame} seed={spec.seed + 7} n={6} depth={80} />
      <g transform="translate(-112 0)">
      {/* stilts, shade under the floor */}
      <rect x={150} y={606} width={760} height={150} fill="#0b1d25" opacity={0.32} />
      {[160, 320, 480, 640, 790, 890].map((x) => <Box key={x} x={x - 11} y={590} w={24} h={222} fill={wood} r={3} />)}
      <path d="M 170 620 L 480 790 M 480 620 L 170 790 M 490 620 L 790 790 M 790 620 L 490 790" stroke={LINE} strokeWidth={9} opacity={0.5} />
      {/* house body */}
      <LeafWall x={176} y={330} w={560} h={250} />
      <Box x={380} y={376} w={150} h={204} fill={glow} r={2} />
      {lit(spec) && <><Glow id={`${uid}d`} x={455} y={470} r={260} opacity={0.5} /><OilLamp x={455} y={560} s={0.9} frame={frame} id={`${uid}ol`} /></>}
      <path d="M 380 376 L 340 390 V 584 L 380 580 Z" fill={wood} stroke={LINE} strokeWidth={4} />
      {[[222, 400], [588, 400]].map(([x, y], i) => <g key={x}><Box x={x} y={y} w={100} h={84} fill={glow} r={2} /><path d={`M ${x + 34} ${y} v 84 M ${x + 67} ${y} v 84`} stroke={LINE} strokeWidth={4} /><path d={`M ${x - 8} ${y - 4} H ${x + 108} L ${x + 122} ${y - 38} H ${x - 22} Z`} fill={i ? t("#a8824e", "#8e683a", "#3b3026") : t("#b38c56", "#99703f", "#41352a")} stroke={LINE} strokeWidth={4} strokeLinejoin="round" /></g>)}
      {/* veranda */}
      <Box x={130} y={578} w={800} h={26} fill={t("#a97d52", "#8c5f3d", "#3a2e27")} r={3} />
      {[752, 912].map((x) => <Box key={x} x={x - 9} y={336} w={20} h={246} fill={wood} r={3} />)}
      <path d="M 752 500 H 912 M 752 536 H 912" stroke={LINE} strokeWidth={10} /><path d="M 752 500 H 912 M 752 536 H 912" stroke={wood} strokeWidth={5} />
      <ThatchRoof x1={84} x2={996} t1={236} t2={804} yt={150} yb={352} {...thatch(t)} seed={spec.seed} />
      <HungHat x={706} y={420} s={0.7} /><HungString x={842} y={352} s={0.8} of="corn" />
      <BigJar x={842} y={582} s={0.55} />
      {/* ladder down to the deck */}
      <path d="M 820 596 L 780 846 M 900 596 L 876 846" stroke={LINE} strokeWidth={17} strokeLinecap="round" /><path d="M 820 596 L 780 846 M 900 596 L 876 846" stroke={wood} strokeWidth={10} strokeLinecap="round" />
      {[0.14, 0.32, 0.5, 0.68, 0.86].map((k) => <g key={k}><path d={`M ${820 - 40 * k} ${596 + 250 * k} L ${900 - 24 * k} ${596 + 250 * k}`} stroke={LINE} strokeWidth={15} strokeLinecap="round" /><path d={`M ${820 - 40 * k} ${596 + 250 * k} L ${900 - 24 * k} ${596 + 250 * k}`} stroke={t("#b98a56", "#9f6e40", "#4a3b2e")} strokeWidth={8} strokeLinecap="round" /></g>)}
      </g>
      <Jetty x={1330} y={790} w={330} />
      {!spec.props?.includes("boat") && <Sampan x={1560} y={752} s={0.92} frame={frame} canopy flip />}
      <Nipa x={1850} y={824} s={1.2} frame={frame} /><Nipa x={20} y={826} s={0.95} frame={frame} />
      <Deck seed={spec.seed} y={806} />
      <BasketOf x={1420} y={880} s={0.85} of="fish" seed={spec.seed} /><BigJar x={330} y={884} s={0.85} ladle /><FirewoodStack x={470} y={880} s={0.6} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const StiltInterior: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const wood = t("#8a6038", "#724a28", "#3f3126");
  const sway = Math.sin(frame / 40) * 1.6;
  return (
    <g>
      <LeafWall x={-40} y={60} w={2000} h={780} />
      {/* big open window on the canal */}
      <clipPath id={`${uid}win`}><rect x={690} y={196} width={540} height={300} /></clipPath>
      <g clipPath={`url(#${uid}win)`}>
        <g transform="translate(600 -20) scale(0.4)"><Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={bloody(spec)} /></g>
        <path d={`M 680 410 V 366 ${Array.from({length: 12}, () => "q 24 -26 48 0").join(" ")} V 410 Z`} fill={t("#6b9a5c", "#5b6b3c", "#162c27")} />
        <Palm x={780} y={404} s={0.42} frame={frame} /><Palm x={1160} y={404} s={0.5} frame={frame} />
        <WaterSheet y0={402} y1={500} frame={frame} seed={spec.seed} id={`${uid}w`} />
        <Sampan x={960 + ((frame * 0.12) % 90)} y={446} s={0.32} frame={frame} canopy />
        {bloody(spec) && <circle cx={870} cy={262} r={34} fill="#c22c2c" stroke="#ff8a7a" strokeWidth={3} />}
      </g>
      <rect x={690} y={196} width={540} height={300} fill="none" stroke={LINE} strokeWidth={24} /><rect x={690} y={196} width={540} height={300} fill="none" stroke={wood} strokeWidth={15} />
      <Box x={664} y={494} w={592} h={24} fill={wood} r={4} />
      <path d="M 676 190 H 1244 L 1282 128 H 638 Z" fill={t("#b38c56", "#99703f", "#4a3c30")} stroke={LINE} strokeWidth={5} strokeLinejoin="round" /><path d="M 700 190 L 668 130 M 860 190 L 846 130 M 1060 190 L 1074 130 M 1220 190 L 1252 130" stroke={LINE} strokeWidth={4} opacity={0.5} />
      {/* beams and posts */}
      <Box x={-40} y={-20} w={2000} h={84} fill={t("#7a5233", "#654026", "#33261d")} />
      {Array.from({length: 16}, (_, i) => <line key={i} x1={i * 128 + 20} y1={0} x2={i * 128 + 20} y2={60} stroke={LINE} strokeWidth={4} opacity={0.4} />)}
      {[560, 1344].map((x) => <Box key={x} x={x - 18} y={50} w={38} h={790} fill={wood} r={4} />)}
      {/* shelf, hat, strings of corn */}
      <Box x={1430} y={330} w={400} h={18} fill={wood} r={3} /><path d="M 1460 348 L 1490 388 M 1800 348 L 1770 388" stroke={LINE} strokeWidth={8} />
      <BigJar x={1496} y={330} s={0.4} /><BigJar x={1590} y={330} s={0.46} /><BasketOf x={1712} y={330} s={0.62} of="egg" seed={spec.seed} />
      <HungHat x={1440} y={150} s={0.95} /><HungString x={1610} y={96} s={0.95} of="corn" /><HungString x={1690} y={96} s={0.95} of="garlic" /><HungString x={1764} y={96} s={0.95} of="chili" />
      <Tray x={430} y={260} s={0.9} hang />
      {/* floor planks: water glints between them */}
      <Deck seed={spec.seed} y={BASE} />
      {/* hammock */}
      <g transform={`rotate(${sway} 290 300)`} strokeLinejoin="round">
        <path d="M 30 420 L 100 560 M 550 420 L 480 560" stroke={LINE} strokeWidth={7} />
        <path d="M 96 552 Q 120 770 290 778 Q 460 770 484 552 Q 430 650 290 656 Q 150 650 96 552 Z" fill={t("#c65f4c", "#a84e3c", "#5c3733")} stroke={LINE} strokeWidth={4.5} />
        <path d="M 116 632 Q 170 712 290 716 Q 410 712 464 632 M 136 690 Q 200 744 290 748 Q 380 744 444 690" fill="none" stroke={t("#f0c98a", "#dba868", "#8d6a55")} strokeWidth={7} />
      </g>
      <Hearth x={110} y={858} s={0.8} frame={frame} id={`${uid}h`} /><FirewoodStack x={210} y={862} s={0.55} />
      {/* low tea table */}
      <Box x={1450} y={742} w={330} h={22} fill={t("#a9784c", "#8d5c38", "#4a392c")} r={5} />{[1478, 1734].map((x) => <Box key={x} x={x} y={762} w={20} h={88} fill={wood} r={3} />)}
      <TeaSet x={1614} y={742} s={0.95} />{!spec.seating && <><Stool x={1410} y={868} s={0.95} /><Stool x={1840} y={868} s={0.95} /></>}
      <HangLamp x={960} y={62} frame={frame} id={`${uid}l`} on={lit(spec)} />
    </g>
  );
};

/** Thốt nốt: straight ringed trunk, round ball of fan leaves. */
const SugarPalm: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => {
  const t = useTone();
  const c = [t("#4e8a45", "#5d7a3a", "#1b3630"), t("#6aa64f", "#7b8f46", "#28503f")];
  const sway = Math.sin(frame / 44 + x) * 1.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <path d="M -17 0 Q -11 -250 -12 -470 H 13 Q 12 -250 20 0 Z" fill={t("#8d7a63", "#7a5f48", "#332f30")} stroke={LINE} strokeWidth={4} />
      {Array.from({length: 13}, (_, i) => <path key={i} d={`M -14 ${-30 - i * 34} q 14 7 28 0`} fill="none" stroke={LINE} strokeWidth={2.5} opacity={0.45} />)}
      <g transform={`rotate(${sway} 0 -470)`}>
        {Array.from({length: 9}, (_, i) => <path key={`in${i}`} d="M 0 0 L 62 -40 L 72 -20 L 92 -22 L 88 -6 L 104 0 L 88 6 L 92 22 L 72 20 L 62 40 Z" transform={`translate(0 -486) rotate(${-192 + i * 25.5})`} fill={i % 2 ? c[0] : t("#417a3d", "#506a33", "#17302b")} stroke={LINE} strokeWidth={2.8} />)}
        {Array.from({length: 13}, (_, i) => {
          const a = -204 + i * 19;
          return <g key={i} transform={`translate(0 -486) rotate(${a})`}><path d="M 0 0 H 74" stroke={LINE} strokeWidth={6} /><path d="M 58 0 L 96 -56 L 104 -30 L 130 -38 L 126 -14 L 150 0 L 126 14 L 130 38 L 104 30 L 96 56 Z" fill={c[i % 2]} stroke={LINE} strokeWidth={3} /></g>;
        })}
        {[[-16, -462], [12, -456], [-2, -440]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={13} fill={t("#4a3346", "#432c3a", "#1f1a26")} stroke={LINE} strokeWidth={3} />)}
      </g>
    </g>
  );
};

/** Gilded naga finial curling up from a roof corner. */
const Naga: React.FC<{x: number; y: number; s?: number; flip?: boolean; c: string}> = ({x, y, s = 1, flip, c}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M 0 0 Q -34 -8 -46 -40 Q -54 -72 -34 -92 Q -40 -62 -24 -46 Q -10 -32 12 -26 Z" fill={c} stroke={LINE} strokeWidth={4 / s} strokeLinejoin="round" /></g>
);

export const KhmerPagoda: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const gold = t("#e2b443", "#c8903a", "#7d6430");
  const goldHi = t("#f6d778", "#e6b45a", "#a3854a");
  const roof = t("#c2562f", "#a4432a", "#4a2a2b");
  const roofD = t("#8c3a22", "#772d1e", "#321d20");
  const wall = t("#f3dfae", "#ddb982", "#574b43");
  const inside = lit(spec) ? "#f6b85a" : "#6a4426";
  const gable = (y0: number, y1: number, half: number, key: string) => (
    <g key={key} strokeLinejoin="round">
      <path d={`M ${960 - half} ${y1} Q ${960 - half * 0.42} ${y0 + (y1 - y0) * 0.62} 960 ${y0} Q ${960 + half * 0.42} ${y0 + (y1 - y0) * 0.62} ${960 + half} ${y1} Z`} fill={gold} stroke={LINE} strokeWidth={6} />
      <path d={`M ${960 - half * 0.74} ${y1 - 10} Q ${960 - half * 0.3} ${y0 + (y1 - y0) * 0.68} 960 ${y0 + (y1 - y0) * 0.24} Q ${960 + half * 0.3} ${y0 + (y1 - y0) * 0.68} ${960 + half * 0.74} ${y1 - 10} Z`} fill={t("#a8382c", "#8f2f25", "#451f20")} stroke={LINE} strokeWidth={3.5} />
    </g>
  );
  return (
    <g>
      <Country {...p} flat horizon={600} />
      <SugarPalm x={150} y={800} s={1.15} frame={frame} /><SugarPalm x={352} y={760} s={0.82} frame={frame} /><SugarPalm x={1790} y={800} s={1.18} frame={frame} /><SugarPalm x={1590} y={760} s={0.84} frame={frame} />
      {/* spire */}
      <path d="M 930 176 Q 950 120 954 60 L 960 14 L 966 60 Q 970 120 990 176 Z" fill={gold} stroke={LINE} strokeWidth={4.5} strokeLinejoin="round" /><path d="M 938 150 h 44 M 944 124 h 32 M 949 98 h 22" stroke={LINE} strokeWidth={3.5} />
      {/* roofs, back to front */}
      <TileRoof x1={600} x2={1320} t1={730} t2={1190} yt={186} yb={330} fill={roof} dark={roofD} ridge={gold} rows={5} />
      <TileRoof x1={510} x2={1410} t1={640} t2={1280} yt={296} yb={430} fill={roof} dark={roofD} ridge={gold} rows={5} />
      {/* hall */}
      <Box x={560} y={470} w={800} h={300} fill={wall} r={2} />
      <TileRoof x1={450} x2={1470} t1={560} t2={1360} yt={404} yb={502} fill={roof} dark={roofD} ridge={gold} rows={4} />
      {gable(170, 420, 236, "g")}
      <g strokeLinejoin="round"><circle cx={960} cy={352} r={30} fill={gold} stroke={LINE} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <path key={i} d="M -8 -32 Q 0 -54 8 -32 Z" transform={`translate(960 352) rotate(${i * 45})`} fill={goldHi} stroke={LINE} strokeWidth={2.4} />)}<circle cx={960} cy={352} r={12} fill={goldHi} stroke={LINE} strokeWidth={3} /></g>
      <path d="M 846 396 q 26 -34 52 -8 q -20 -4 -22 14 M 1074 396 q -26 -34 -52 -8 q 20 -4 22 14" fill="none" stroke={goldHi} strokeWidth={6} strokeLinecap="round" />
      <Naga x={606} y={330} s={0.8} c={goldHi} /><Naga x={1314} y={330} s={0.8} flip c={goldHi} /><Naga x={516} y={430} s={0.9} c={goldHi} /><Naga x={1404} y={430} s={0.9} flip c={goldHi} /><Naga x={458} y={502} c={goldHi} /><Naga x={1462} y={502} flip c={goldHi} />
      <Box x={540} y={498} w={840} h={24} fill={gold} r={2} />
      {/* door, windows with pointed gilt frames */}
      {[[960, 66, 230], [708, 40, 150], [1212, 40, 150]].map(([x, w, h], i) => <g key={x} strokeLinejoin="round"><path d={`M ${x - w - 16} 770 V ${770 - h} Q ${x - w * 0.4} ${770 - h - 20} ${x} ${770 - h - (i ? 62 : 24)} Q ${x + w * 0.4} ${770 - h - 20} ${x + w + 16} ${770 - h} V 770 Z`} fill={gold} stroke={LINE} strokeWidth={4.5} transform={i ? "translate(0 -46)" : undefined} /><Box x={x - w} y={(i ? 724 : 770) - h + 6} w={w * 2} h={h - 6} fill={inside} r={2} />{i ? <path d={`M ${x} ${730 - h} V 724 M ${x - w} ${730 - h * 0.5} H ${x + w}`} stroke={LINE} strokeWidth={5} /> : null}</g>)}
      {lit(spec) && <Glow id={`${uid}g`} x={960} y={660} r={340} opacity={0.5} />}
      {[584, 826, 1094, 1336].map((x) => <g key={x}><Box x={x - 19} y={520} w={38} h={250} fill={t("#e9c98a", "#cf9f60", "#4e4138")} r={2} /><Box x={x - 26} y={518} w={52} h={22} fill={gold} r={3} /><Box x={x - 26} y={748} w={52} h={24} fill={gold} r={3} /><path d={`M ${x} 548 V 742`} stroke={gold} strokeWidth={6} /></g>)}
      {/* terrace and steps with naga rails */}
      <Box x={500} y={768} w={920} h={42} fill={t("#d8c49a", "#bd9a6c", "#474039")} r={3} />
      {[0, 1, 2].map((i) => <Box key={i} x={850 - i * 18} y={782 + i * 18} w={220 + i * 36} h={20} fill={t("#e6d6b0", "#caa97c", "#534a42")} r={2} />)}
      <rect x={-60} y={832} width={2040} height={280} fill={t("#d9c08c", "#b98f5c", "#3b342f")} stroke={LINE} strokeWidth={4} />
      {[866, 916, 984, 1066].map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} stroke={LINE} strokeWidth={2.4} opacity={0.22} />)}
      {Array.from({length: 17}, (_, i) => <line key={i} x1={960 + (i - 8) * 120} y1={834} x2={960 + (i - 8) * 230} y2={1090} stroke={LINE} strokeWidth={2.4} opacity={0.2} />)}
      {/* bone towers */}
      {[[440, 1], [1500, 0.88]].map(([x, s]) => <g key={x} transform={`translate(${x} 846) scale(${s})`} strokeLinejoin="round"><Box x={-78} y={-46} w={156} h={46} fill={t("#cfc6ae", "#b09a7c", "#48443f")} r={3} /><Box x={-60} y={-88} w={120} h={44} fill={t("#e2dac2", "#c4ad8a", "#55504a")} r={3} /><path d="M -46 -88 Q -56 -150 -22 -172 L -10 -222 L 0 -276 L 10 -222 L 22 -172 Q 56 -150 46 -88 Z" fill={gold} stroke={LINE} strokeWidth={4.5} /><path d="M -26 -172 H 26 M -14 -204 H 14 M -9 -230 H 9 M -48 -112 H 48" stroke={LINE} strokeWidth={3.5} /><Box x={-20} y={-80} w={40} h={34} fill="#5b3a26" r={2} sw={3} /></g>)}
      <FlowerPot x={600} y={858} s={0.95} /><FlowerPot x={1322} y={858} s={0.95} c="#d8604e" />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/** Cây gòn cổ thụ: grey buttressed trunk, flat tiers of branches, cotton pods. */
const Kapok: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => {
  const t = useTone();
  const bark = t("#8f8572", "#7b6650", "#322f30");
  const leaf = [t("#4c8746", "#5b7539", "#1a372e"), t("#639c4e", "#72883f", "#25493a")];
  const sway = Math.sin(frame / 50) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={puff(-10, -600, 330, 105, 13, 3)} fill={leaf[0]} stroke={LINE} strokeWidth={5} />
      {[["M -20 -400 Q -150 -430 -270 -500", 34], ["M 20 -380 Q 160 -400 290 -470", 34], ["M 0 -470 Q -60 -560 -130 -620", 26], ["M 4 -470 Q 60 -560 140 -616", 26]].map(([d, w]) => <g key={d as string}><path d={d as string} stroke={LINE} strokeWidth={(w as number) + 9} fill="none" /><path d={d as string} stroke={bark} strokeWidth={w as number} fill="none" /></g>)}
      <path d="M -196 6 Q -96 -34 -78 -190 Q -66 -360 -44 -520 H 44 Q 62 -360 76 -190 Q 96 -40 206 6 Q 120 -4 84 22 Q 40 -16 6 24 Q -40 -14 -86 22 Q -120 -4 -196 6 Z" fill={bark} stroke={LINE} strokeWidth={5.5} />
      <path d="M -70 -120 Q -80 -50 -128 -8 M -18 -200 Q -24 -80 -40 0 M 34 -240 Q 36 -100 52 4 M 70 -130 Q 84 -50 136 -6 M -36 -420 Q -44 -340 -50 -280 M 26 -470 Q 28 -380 36 -320" fill="none" stroke={LINE} strokeWidth={4} opacity={0.45} />
      <path d="M -30 -300 q 22 -26 44 0 q 6 40 -22 52 q -28 -12 -22 -52 Z" fill="#2a2320" stroke={LINE} strokeWidth={4} />
      {[[-280, -520, 150, 66, 5], [290, -492, 156, 68, 6], [-140, -640, 170, 74, 7], [150, -640, 176, 76, 8], [0, -690, 190, 74, 9], [4, -566, 150, 62, 10]].map(([cx, cy, rx, ry, k]) => <path key={k} d={puff(cx + sway * 0.5, cy, rx, ry, 10, k)} fill={leaf[k % 2]} stroke={LINE} strokeWidth={4.5} />)}
      {[[-330, -452], [-236, -450], [246, -424], [340, -420]].map(([px, py], i) => <g key={px} transform={`rotate(${sway + (i % 2 ? 3 : -3)} ${px} ${py - 20})`}><path d={`M ${px} ${py - 24} v 20`} stroke={LINE} strokeWidth={4} /><ellipse cx={px} cy={py + 10} rx={10} ry={19} fill={i % 3 ? t("#a98a55", "#94703f", "#4a4034") : t("#f7f3e6", "#efd9b8", "#a7adba")} stroke={LINE} strokeWidth={3} /></g>)}
      {/* red cloth tied by worshippers */}
      <path d="M -80 -196 Q 0 -168 78 -196 L 80 -168 Q 0 -140 -82 -168 Z" fill={t("#c8372e", "#aa2f26", "#6b2326")} stroke={LINE} strokeWidth={4} /><path d="M 30 -160 l -8 62 l 18 -8 l 12 12 l 4 -68 Z" fill={t("#c8372e", "#aa2f26", "#6b2326")} stroke={LINE} strokeWidth={3.5} />
      {[-116, -60, 104].map((vx, i) => <path key={vx} d={`M ${vx} ${-440 + i * 14} q ${10 + sway} 80 0 ${150 + i * 26}`} fill="none" stroke={t("#5d8146", "#667238", "#294a3b")} strokeWidth={5} />)}
    </g>
  );
};

export const SwampShrine: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const wall = t("#cbbd9a", "#ad9472", "#4a443f");
  const moss = t("#6f9450", "#74793e", "#2b4a3b");
  return (
    <g>
      <Country {...p} flat horizon={560} land={t("#7f9a58", "#77713c", "#1a2f29")} />
      <WaterSheet y0={606} y1={800} frame={frame} seed={spec.seed} id={`${uid}w`} />
      <rect x={-60} y={606} width={2040} height={194} fill={t("#4f6b3c", "#5d4a2c", "#0e1f1c")} opacity={0.34} />
      {[[620, 640, 0.42], [760, 690, 0.55], [1010, 654, 0.45], [1160, 716, 0.62], [900, 742, 0.7]].map(([x, y, s]) => <LotusPad key={x} x={x} y={y} s={s} />)}
      {/* drowned trunks */}
      {[[700, 632, 0.6], [1120, 640, 0.75]].map(([x, y, s]) => <path key={x} d="M -12 0 Q -8 -90 -16 -170 L -52 -214 M -14 -150 L 30 -206 M -2 -90 L 34 -122 M 14 0 Q 8 -80 6 -170 L 14 -236" transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={t("#6a5d4d", "#5b4632", "#1c2024")} strokeWidth={17} strokeLinecap="round" />)}
      <Nipa x={60} y={806} s={1.0} frame={frame} />
      <Reeds x={650} y={800} s={0.9} frame={frame} /><Reeds x={1190} y={796} s={0.8} frame={frame} n={7} />
      {/* earth bank */}
      <path d="M -60 806 Q 220 770 520 790 T 1100 794 T 1980 780 V 1100 H -60 Z" fill={t("#8a7a4e", "#776038", "#2b2a24")} stroke={LINE} strokeWidth={4} /><path d="M -60 806 Q 220 770 520 790 T 1100 794 T 1980 780 V 818 Q 1500 808 1100 822 T 520 818 T -60 834 Z" fill={moss} />
      <Kapok x={1590} y={846} s={0.98} frame={frame} />
      {/* the shrine */}
      <g transform="translate(372 846)" strokeLinejoin="round">
        {[0, 1, 2].map((i) => <Box key={i} x={-206 + i * 22} y={-22 - i * 24} w={412 - i * 44} h={26} fill={t("#a89f8c", "#8d7c66", "#3f3d3b")} r={2} />)}
        <Box x={-140} y={-320} w={280} h={248} fill={wall} r={2} />
        <path d="M -136 -210 q 20 16 14 52 q -4 30 10 44 M 60 -312 q 18 30 46 26 M -70 -86 q 24 -26 60 -10" fill="none" stroke={LINE} strokeWidth={3} opacity={0.35} />
        {[-140, 112].map((x) => <Box key={x} x={x} y={-322} w={28} h={250} fill={t("#b3412f", "#973527", "#4d2a29")} r={3} />)}
        <path d="M -76 -72 V -214 Q -70 -266 0 -270 Q 70 -266 76 -214 V -72 Z" fill="#2a1c18" stroke={LINE} strokeWidth={5} />
        <Glow id={`${uid}g`} x={0} y={-150} r={lit(spec) ? 230 : 110} color="#ff8a4a" opacity={lit(spec) ? 0.6 : 0.3} />
        {/* spirit tablet on a small altar: no face, no statue */}
        <path d="M -24 -128 V -206 Q 0 -230 24 -206 V -128 Z" fill={t("#b3372c", "#9c3026", "#6b2a28")} stroke="#e4bc5a" strokeWidth={4} /><path d="M 0 -200 V -142" stroke="#e4bc5a" strokeWidth={5} strokeDasharray="10 7" />
        <Box x={-66} y={-128} w={132} h={16} fill={t("#8a4a2c", "#744026", "#3f2a22")} r={2} /><Box x={-58} y={-112} w={116} h={40} fill={t("#6b3722", "#5a2f1e", "#2f201b")} r={2} />
        <IncenseBowl x={0} y={-128} frame={frame} s={0.62} />
        <path d="M -76 -214 Q -40 -196 -34 -250 M 76 -214 Q 40 -196 34 -250" fill="none" stroke={t("#c8372e", "#aa2f26", "#6b2326")} strokeWidth={15} strokeLinecap="round" />
        <TileRoof x1={-226} x2={226} t1={-120} t2={120} yt={-446} yb={-314} fill={t("#a2553a", "#894229", "#40292a")} dark={t("#743a26", "#602c1c", "#2a1b1d")} ridge={t("#7b6c58", "#6a5441", "#35302f")} curl={26} rows={5} />
        <path d="M -186 -340 q 30 -34 70 -26 q 22 12 48 -4 q 6 30 -34 36 q -40 -2 -84 -6 Z M 60 -420 q 40 -14 58 14 q 24 26 46 40 q -34 6 -62 -12 q -34 -8 -42 -42 Z" fill={moss} stroke={LINE} strokeWidth={3} />
        <path d="M 150 -316 q 12 60 -4 104 M 172 -318 q 14 44 4 78 M -160 -316 q -14 74 4 130" fill="none" stroke={moss} strokeWidth={6} strokeLinecap="round" />
        <Box x={-60} y={-312} w={120} h={34} fill={t("#8f2c22", "#7a271e", "#42201f")} r={3} /><path d="M -40 -295 H 40" stroke="#e4bc5a" strokeWidth={5} strokeDasharray="16 9" />
      </g>
      <Banana x={70} y={852} s={0.8} frame={frame} />
      <Reeds x={1300} y={842} s={1.05} frame={frame} /><Reeds x={1880} y={852} s={1.3} frame={frame} /><Reeds x={586} y={842} s={0.8} frame={frame} n={7} />
      <Grass spec={spec} at={[[60, 884, 1.1], [660, 852, 0.9], [1240, 866, 1], [1780, 892, 1.2]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const ForestRoad: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const H = 566;
  const old = spec.era === "xua";
  const bark = t("#c9bda2", "#a98a68", "#3c3d47");
  const leaf = [t("#7fa845", "#a8812f", "#1f3a35"), t("#95bd55", "#c0953a", "#294a42"), t("#668f3c", "#8d6a28", "#182f2d")];
  // someone is driving: the lane marks run; on foot the road stays still under the walker
  const driving = spec.props?.some((q) => ["van", "bus", "truck", "motorbike"].includes(q)) ?? false;
  const run = driving ? (frame % 60) / 60 : 0.35;
  const trees = [-1, 1].flatMap((side) => [[150, 880], [470, 1700]].flatMap(([a, b], row) => Array.from({length: 9}, (_, i) => ({side, row, k: Math.pow(0.76, 8 - i), x: 960 + side * (a * 0.55 + b * Math.pow(0.76, 8 - i))}))))
    .filter((q) => q.x > -260 && q.x < 2180).sort((a, b) => a.k - b.k || b.row - a.row);
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={bloody(spec)} />
      <path d={`M -60 ${H} V 420 ${Array.from({length: 26}, (_, i) => `q 40 ${-30 - rnd(spec.seed, `ft${i}`) * 34} 80 0`).join(" ")} V ${H} Z`} fill={t("#8fb06a", "#a77f45", "#16282f")} />
      <rect x={-60} y={H} width={2040} height={540} fill={t("#b5734a", "#94532f", "#2c2526")} />
      {/* leaf litter */}
      {Array.from({length: 90}, (_, i) => { const k = rnd(spec.seed, `ly${i}`); const x = rnd(spec.seed, `lx${i}`) * 2000 - 40; const y = H + 14 + k * k * 500; const half = 60 + (y - H) * 1.42; return Math.abs(x - 960) < half + 20 ? null : <path key={i} d={`M ${x} ${y} q ${7 + k * 12} ${-8 - k * 8} ${14 + k * 24} 0 q ${-7 - k * 12} ${8 + k * 8} ${-14 - k * 24} 0 Z`} fill={leaf[i % 3]} stroke={LINE} strokeWidth={1.4 + k} opacity={0.9} />; })}
      <path d={`M 912 ${H} H 1008 L 1790 1100 H 130 Z`} fill={old ? t("#cf9361", "#ab6b41", "#3a2f2c") : t("#77777c", "#65595a", "#2a2d37")} stroke={LINE} strokeWidth={4.5} />
      {old
        ? <path d={`M 938 ${H} L 620 1100 M 982 ${H} L 1300 1100`} stroke={t("#a66f45", "#85502f", "#2a2220")} strokeWidth={20} opacity={0.55} />
        : <>
            <path d={`M 920 ${H} L 190 1100 M 1000 ${H} L 1730 1100`} stroke="#ece6d2" strokeWidth={7} opacity={0.8} />
            {Array.from({length: 7}, (_, i) => { const k = ((i + run) / 7) ** 2.1; const y = H + 6 + 530 * k; const w = 3 + 26 * k; return <path key={i} d={`M ${960 - w / 2} ${y} H ${960 + w / 2} L ${960 + w / 2 + 4 * k} ${y + 86 * k + 4} H ${960 - w / 2 - 4 * k} Z`} fill="#ece6d2" opacity={0.9} />; })}
          </>}
      {spec.time === "day" && <linearGradient id={`${uid}ray`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff6c8" stopOpacity={0.3} /><stop offset="100%" stopColor="#fff6c8" stopOpacity={0} /></linearGradient>}
      {spec.time === "day" && [[300, 250], [1240, 300], [1640, 220]].map(([x, w]) => <path key={x} d={`M ${x + 160} 0 H ${x + 160 + w * 0.6} L ${x + w} 900 H ${x} Z`} fill={`url(#${uid}ray)`} />)}
      {/* rubber trees in rows: tapped trunks, meeting crowns */}
      {trees.map((q, i) => {
        const base = H + 6 + 330 * q.k;
        const h = 760 * q.k + 60;
        const w = 50 * q.k + 5;
        const lean = q.side * -14 * q.k;
        const seen = q.k > 0.4;
        return (
          <g key={i} strokeLinejoin="round">
            <ellipse cx={q.x} cy={base} rx={w * 1.6} ry={w * 0.32} fill="#1a1210" opacity={0.25} />
            <path d={`M ${q.x - w * 0.72} ${base} Q ${q.x - w * 0.42} ${base - h * 0.2} ${q.x - w * 0.42 + lean} ${base - h} H ${q.x + w * 0.42 + lean} Q ${q.x + w * 0.42} ${base - h * 0.2} ${q.x + w * 0.72} ${base} Q ${q.x} ${base + w * 0.16} ${q.x - w * 0.72} ${base} Z`} fill={bark} stroke={LINE} strokeWidth={2 + 3 * q.k} />
            {seen && <path d={`M ${q.x - w * 0.42} ${base - h * 0.5} q ${w * 0.3} 9 ${w * 0.5} -2 M ${q.x - w * 0.05} ${base - h * 0.64} q ${w * 0.24} 8 ${w * 0.42} -2 M ${q.x - w * 0.4} ${base - h * 0.08} q ${w * 0.3} 8 ${w * 0.5} 0`} fill="none" stroke={LINE} strokeWidth={3} opacity={0.38} />}
            {seen && <g><path d={`M ${q.x - w * 0.4} ${base - h * 0.36} L ${q.x + w * 0.34} ${base - h * 0.27}`} stroke={t("#7c4a2c", "#69391f", "#1d1a1e")} strokeWidth={9 * q.k + 2} /><path d={`M ${q.x + w * 0.3} ${base - h * 0.27} V ${base - h * 0.22}`} stroke="#fbf6e8" strokeWidth={4} /><path d={`M ${q.x + w * 0.02} ${base - h * 0.22} h ${w * 0.6} q ${-w * 0.06} ${w * 0.42} ${-w * 0.3} ${w * 0.42} q ${-w * 0.24} 0 ${-w * 0.3} ${-w * 0.42} Z`} fill={t("#5a3a2a", "#4d2f20", "#1f1a1b")} stroke={LINE} strokeWidth={3} /></g>}
            <path d={puff(q.x + lean, base - h, 230 * q.k + 26, 104 * q.k + 14, 11, i)} fill={leaf[i % 3]} stroke={LINE} strokeWidth={2 + 2.6 * q.k} />
          </g>
        );
      })}
      {!old && <g strokeLinejoin="round"><path d="M 462 884 V 812 Q 462 778 496 778 Q 530 778 530 812 V 884 Z" fill={t("#f2ede0", "#dcc6a8", "#77787f")} stroke={LINE} strokeWidth={4} /><path d="M 463 816 Q 462 778 496 778 Q 530 778 529 816 Z" fill={t("#c8372e", "#aa2f26", "#6b2a2c")} stroke={LINE} strokeWidth={3.5} /><text x={496} y={856} textAnchor="middle" fontSize={17} fontWeight={800} fill={LINE} fontFamily="Be Vietnam Pro, sans-serif">KM 12</text></g>}
      <Grass spec={spec} at={[[120, 884, 1.1], [420, 866, 0.9], [1520, 872, 1], [1810, 890, 1.2]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};
