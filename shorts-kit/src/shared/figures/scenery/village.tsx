/** Countryside, house and village-life sets, drawn with the shared kit. The middle (x 640..1280) stays clear for the cast. */
import React from "react";
import {BambooFence, BambooGrove, Banana, BanyanTree, BASE, Box, Bush, Calendar, Candle, Clock, Door, Glow, GrassTuft, HangLamp, Haystack, Hills, House, IncenseBowl, LINE, OilLamp, Palm, Path, Plant, Room, Shirt, Sky, Smoke, Table, Tree, Wardrobe, WaterJar, Window, pick, rnd, useTone, MirrorCtx} from "./kit";
import type {DrawnSpec} from "./types";
import {Areca, BambooBed, BasketOf, Bicycle, BigJar, BrickWall, BrickWell, Broom, Buffet, ClothesLine, FirewoodStack, FlowerPot, Hearth, HungHat, HungString, LongBench, Lotus, LotusPad, NetBed, Reeds, RiceRow, Sampan, Stool, TeaSet, ThatchRoof, TileRoof, Tray, Tv, VegBed, VillageGate, VillageHouse, WallFrame, WaterSheet, YardGround} from "./village_kit";

type SetProps = {spec: DrawnSpec; frame: number; uid: string};
type SetFC = React.FC<SetProps>;
const lit = (s: DrawnSpec) => s.time !== "day";
const dayOf = (s: DrawnSpec) => 1 + Math.floor(rnd(s.seed, "day") * 28);
const FONT = "Be Vietnam Pro, sans-serif";
/** Mirror a whole side-arranged drawing; text must be placed outside it. */
const Mirror: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => {
  const outer = React.useContext(MirrorCtx);
  return <MirrorCtx.Provider value={on ? !outer : outer}><g transform={on ? "translate(1920 0) scale(-1 1)" : undefined}>{children}</g></MirrorCtx.Provider>;
};
const useLeaf = () => { const t = useTone(); return {a: t("#4e8a45", "#5d7a3a", "#1b3630"), b: t("#5f9a4c", "#6d8540", "#20413a")}; };
/** Seeded nudge so two places with the same set do not look like copies. */
const jit = (s: DrawnSpec, k: string, r: number) => (rnd(s.seed, k) - 0.5) * 2 * r;

/** Sky, misty mountains, hills and a soft line of village trees: the depth behind every countryside set. */
export const Country: React.FC<SetProps & {horizon?: number; trees?: boolean; land?: string; flat?: boolean}> = ({spec, frame, uid, horizon = 610, trees = true, land, flat}) => {
  const t = useTone();
  const y = horizon;
  let d = `M -40 ${y + 30} V ${y - 24}`;
  for (let i = 0; i < 22; i++) d += ` q ${46} ${-34 - rnd(spec.seed, `tl${i}`) * 46} ${92} ${rnd(spec.seed, `tm${i}`) * 10 - 5}`;
  return (
    <g>
      <Mirror on={Boolean(spec.flip)}><Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} /></Mirror>
      {!flat && <path d={`M -40 ${y - 20} Q 160 ${y - 130} 360 ${y - 74} Q 560 ${y - 172} 780 ${y - 90} Q 980 ${y - 156} 1190 ${y - 92} Q 1410 ${y - 176} 1640 ${y - 100} Q 1810 ${y - 150} 1980 ${y - 78} V ${y + 40} H -40 Z`} fill={t("#93b2bd", "#7a627a", "#131f38")} opacity={0.75} />}
      {!flat && <Hills y={y - 24} color={t("#86ad86", "#6b6a50", "#17273b")} seed={spec.seed} k="h" />}
      <rect x={-60} y={y} width={2040} height={520} fill={land ?? t("#9bbb5c", "#96903f", "#1e3429")} />
      {trees && <path d={`${d} V ${y + 30} Z`} fill={t("#6b9a5c", "#5b6b3c", "#162c27")} />}
      {trees && <path d={`M -40 ${y + 12} H 1980`} stroke={t("#527d48", "#48562f", "#0f211d")} strokeWidth={10} opacity={0.55} />}
    </g>
  );
};
export const Grass: React.FC<{spec: DrawnSpec; at: [number, number, number][]}> = ({spec, at}) => <>{at.map(([x, y, s], i) => <GrassTuft key={i} x={x} y={y} s={s} night={spec.time === "night"} flower={i % 2 === 0} />)}</>;
export const Fireflies: React.FC<{spec: DrawnSpec; frame: number}> = ({spec, frame}) => spec.time !== "night" ? null : <>{[220, 540, 1360, 1720].map((x, i) => <circle key={x} cx={x + Math.sin(frame / 28 + i * 2) * 30} cy={700 + Math.cos(frame / 22 + i) * 22} r={3.6} fill="#e8ff8c" opacity={0.35 + 0.4 * Math.sin(frame / 14 + i * 1.9)} />)}</>;

/* ═════════════ indoors ═════════════ */

const Beam: React.FC<{c: string}> = ({c}) => <><Box x={-20} y={-10} w={1960} h={44} fill={c} r={0} /><path d="M -20 44 H 1960" stroke="#1a120c" strokeWidth={14} opacity={0.16} /></>;

export const MainRoom: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const modern = spec.era === "nay";
  const [wall, low] = pick(spec.seed, "wall", modern ? [["#d9ceb0", "#7fa3a0"], ["#dcd2bd", "#8a99a8"], ["#d8cbb2", "#b08a78"]] : [["#d3bf94", "#6f9a86"], ["#cdb78e", "#9a7a5c"], ["#d2c096", "#6d9696"]]);
  const flip = rnd(spec.seed, "flip") > 0.5;
  const fx = (x: number) => (flip ? 1920 - x : x);
  const cloth = pick(spec.seed, "sofa", [["#7d5560", "#956a75"], ["#4f6d78", "#64848f"], ["#7a6a4a", "#93825e"]]);
  return (
    <g>
      <Room wall={wall} low={low} floor={modern ? "#b59c80" : "#a56a4c"} tiles />
      <Beam c={t("#8a6242", "#74502f", "#463428")} />
      <Mirror on={flip}>
        <Window x={170} y={170} w={230} h={260} time={spec.time} frame={frame} curtain={pick(spec.seed, "cur", ["#efe4cc", "#d9e2d0", "#e9d2c4"])} />
        {modern ? (
          <g>
            <ellipse cx={300} cy={BASE + 8} rx={270} ry={10} fill="#1a120c" opacity={0.26} />
            <Box x={80} y={BASE - 226} w={440} h={150} fill={cloth[0]} r={30} />
            <Box x={98} y={BASE - 206} w={196} h={120} fill={cloth[1]} r={18} sw={3} /><Box x={306} y={BASE - 206} w={196} h={120} fill={cloth[1]} r={18} sw={3} />
            <Box x={86} y={BASE - 108} w={428} h={84} fill={cloth[1]} r={16} />
            <Box x={36} y={BASE - 156} w={72} h={148} fill={cloth[0]} r={24} /><Box x={492} y={BASE - 156} w={72} h={148} fill={cloth[0]} r={24} />
            <path d={`M 128 ${BASE - 116} l 22 -74 72 20 -20 74 Z`} fill="#dba94f" stroke={LINE} strokeWidth={3.4} />
          </g>
        ) : <LongBench x={80} w={440} y={BASE + 4} />}
        <Table x={180} w={250} h={78} base={902} fill="#8a5a38" />
        <TeaSet x={318} y={808} s={0.86} thermos={!modern} />
        {/* pictures of the family */}
        <WallFrame x={640} y={196} kind="family" w={150} h={104} /><WallFrame x={1180} y={186} kind="landscape" w={190} h={118} />
        <Buffet x={1300} w={330} h={modern ? 130 : 190} />
        <Tv x={1455} y={BASE - (modern ? 144 : 204)} flat={modern} s={modern ? 1.15 : 1} />
        {modern ? (
          <g>
            <Box x={1680} y={BASE - 500} w={210} h={500} fill="#9a6d47" r={3} />
            {[0, 1, 2, 3].map((r) => <g key={r}><Box x={1692} y={BASE - 488 + r * 121} w={186} h={106} fill="#5e4230" sw={3} r={2} />{Array.from({length: 6}, (_, i) => { const k = rnd(spec.seed, `bk${r}${i}`); return <Box key={i} x={1698 + i * 25} y={BASE - 474 + r * 121 + k * 20} w={22} h={92 - k * 20} fill={pick(spec.seed, `bc${r}${i}`, ["#b4563f", "#4e7a8c", "#c9a14a", "#648a52", "#d8cdb4"])} sw={2} r={2} />; })}</g>)}
          </g>
        ) : <Wardrobe x={1690} w={196} h={500} />}
        <Plant x={584} s={0.86} base={BASE + 22} />
        <WallFrame x={1540} y={250} kind="paper" w={130} h={92} />
      </Mirror>
      <Clock x={960} y={206} frame={frame} />
      <Calendar x={fx(1370)} y={236} day={dayOf(spec)} s={0.95} />
      <HangLamp x={960} y={92} frame={frame} id={`${uid}l`} on={lit(spec)} />
    </g>
  );
};

/** Plank wall with grain, nails and posts, used by the old wooden rooms. */
const PlankRoom: React.FC<{seed: number; wall: string; floor: string; earth?: boolean; children?: React.ReactNode}> = ({seed, wall, floor, earth}) => {
  const t = useTone();
  return (
    <g>
      <rect x={-60} y={-60} width={2040} height={BASE + 60} fill={wall} />
      {Array.from({length: 21}, (_, i) => {
        const x = i * 98 - 20;
        const k = rnd(seed, `pl${i}`);
        return (
          <g key={i}>
            <rect x={x} y={0} width={98} height={BASE} fill={k > 0.5 ? "#fff" : "#000"} opacity={0.045 + (k % 0.5) * 0.07} />
            <line x1={x} y1={0} x2={x} y2={BASE} stroke={LINE} strokeWidth={3.4} opacity={0.5} />
            <path d={`M ${x + 30 + k * 30} ${90 + k * 300} q 9 60 0 130 M ${x + 60 - k * 20} ${440 + k * 120} q -8 50 2 110`} fill="none" stroke={LINE} strokeWidth={2} opacity={0.2} />
            <ellipse cx={x + 46} cy={260 + k * 400} rx={5} ry={9} fill={LINE} opacity={k > 0.6 ? 0.25 : 0} />
          </g>
        );
      })}
      <rect x={-60} y={BASE} width={2040} height={320} fill={floor} />
      {earth
        ? Array.from({length: 9}, (_, i) => <ellipse key={i} cx={80 + i * 220 + rnd(seed, `ea${i}`) * 80} cy={BASE + 50 + rnd(seed, `eb${i}`) * 170} rx={80 + rnd(seed, `ec${i}`) * 80} ry={12} fill={i % 2 ? "#fff3d6" : "#1d120a"} opacity={0.1} />)
        : <g stroke={LINE} strokeWidth={2.8} opacity={0.34}>{[868, 922, 996].map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} />)}{Array.from({length: 13}, (_, i) => <line key={i} x1={i * 170 + (i % 2) * 50} y1={i % 2 ? BASE : 868} x2={i * 170 + (i % 2) * 40} y2={i % 2 ? 868 : 922} />)}</g>}
      <Box x={-60} y={BASE - 18} w={2040} h={20} fill={t("#5d4029", "#4e321e", "#2a1e17")} r={0} />
      {/* ridge beam, posts and braces */}
      <Beam c={t("#6b482c", "#593820", "#30231a")} />
      {[30, 1862].map((x) => <g key={x}><Box x={x - 16} y={28} w={42} h={BASE - 20} fill={t("#7a5434", "#654226", "#38291e")} r={3} /><path d={`M ${x < 900 ? x + 26 : x - 16} 128 L ${x < 900 ? x + 110 : x - 100} 34`} stroke={LINE} strokeWidth={20} /><path d={`M ${x < 900 ? x + 26 : x - 16} 128 L ${x < 900 ? x + 110 : x - 100} 34`} stroke={t("#7a5434", "#654226", "#38291e")} strokeWidth={12} /></g>)}
    </g>
  );
};

/** Wooden trunk with iron straps. (x, y) = left foot */
const Trunk: React.FC<{x: number; y?: number; w?: number}> = ({x, y = BASE + 6, w = 230}) => {
  const t = useTone();
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x + w / 2} cy={y + 2} rx={w / 2 + 10} ry={8} fill="#1a120c" opacity={0.28} />
      <Box x={x} y={y - 104} w={w} h={104} fill={t("#8a4d33", "#743c26", "#3e2a22")} r={5} />
      <path d={`M ${x - 5} ${y - 100} Q ${x} ${y - 146} ${x + 26} ${y - 148} H ${x + w - 26} Q ${x + w} ${y - 146} ${x + w + 5} ${y - 100} Z`} fill={t("#a35f40", "#8a4a30", "#4b332a")} stroke={LINE} strokeWidth={4} />
      {[0.18, 0.82].map((k) => <rect key={k} x={x + w * k - 8} y={y - 146} width={16} height={146} fill="#4b4641" stroke={LINE} strokeWidth={2.6} />)}
      <Box x={x + w / 2 - 15} y={y - 114} w={30} h={34} fill="#c9a04a" r={4} sw={3} /><circle cx={x + w / 2} cy={y - 96} r={4} fill={LINE} />
    </g>
  );
};

export const OldRoom: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const flip = rnd(spec.seed, "flip") > 0.5;
  const xua = spec.era === "xua";
  return (
    <g>
      <PlankRoom seed={spec.seed} wall={pick(spec.seed, "w", ["#a27c52", "#94714c", "#a8845a"])} floor="#9a7650" earth={xua} />
      <Mirror on={flip}>
        <Window x={200} y={210} w={230} h={240} time={spec.time} frame={frame} />
        <HungHat x={540} y={230} s={0.95} />
        <BambooBed x={96} w={450} y={BASE + 10} mat />
        <path d={`M 118 ${BASE - 124} q -8 -40 22 -42 h 70 q 28 2 22 42 Z`} fill={t("#e9e0cc", "#d0b48c", "#767a86")} stroke={LINE} strokeWidth={3.4} />
        <path d={`M 400 ${BASE - 124} v -30 h 116 v 30 Z M 400 ${BASE - 140} h 116`} fill={pick(spec.seed, "bl", ["#7e93a8", "#a8706a", "#8a9a70"])} stroke={LINE} strokeWidth={3.2} />
        <HungString x={700} y={34} of="corn" s={1.1} /><HungString x={756} y={34} of="garlic" s={0.95} />
        <Shirt x={1240} y={186} s={0.92} fill={t("#7a5238", "#6a442c", "#3d3029")} />
        <Table x={1330} w={230} h={118} fill="#8c5f3b" base={BASE + 6} />
        <OilLamp x={1390} y={BASE - 130} s={0.95} frame={frame} id={`${uid}ol`} on={lit(spec)} />
        <TeaSet x={1482} y={BASE - 128} s={0.72} />
        <Trunk x={1630} w={230} />
        <Tray x={1700} y={420} s={1.2} hang /><Tray x={1800} y={350} s={0.86} hang />
        <Broom x={1602} y={BASE + 2} s={0.95} />
        <BasketOf x={606} y={BASE + 30} s={0.72} of="rice" />
        <WallFrame x={980} y={186} kind="family" w={140} h={98} />
      </Mirror>
      <Clock x={flip ? 800 : 1110} y={236} r={36} frame={frame} />
      <HangLamp x={900} y={120} frame={frame} id={`${uid}l`} on={lit(spec)} />
    </g>
  );
};

export const Bedroom: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const flip = rnd(spec.seed, "flip") > 0.5;
  const old = spec.era !== "nay";
  const blanket = t(pick(spec.seed, "bl", ["#6f8fb0", "#b56f66", "#8aa070"]), "#8e6660", "#46536e");
  return (
    <g>
      {old ? <PlankRoom seed={spec.seed} wall={pick(spec.seed, "w", ["#ab8860", "#a07d56"])} floor="#9b7853" /> : <><Room wall={pick(spec.seed, "w", ["#c3d0c0", "#ccc9d8", "#dccab4"])} low={pick(spec.seed, "w2", ["#8fa89c", "#9a98ae", "#b89a80"])} floor="#b3967a" tiles /><Beam c="#a98a6a" /></>}
      <Mirror on={flip}>
        <Window x={1370} y={190} w={210} h={250} time={spec.time} frame={frame} curtain={pick(spec.seed, "cur", ["#efe4cc", "#d6e0dc", "#ecd3c8"])} />
        {!spec.noBed && <NetBed x={84} w={520} y={BASE + 16} blanket={blanket} net={old} old={old} frame={frame} />}
        {old ? <Trunk x={1330} w={210} /> : <Table x={1330} w={210} h={120} fill="#a5764e" base={BASE + 6} />}
        {old ? <OilLamp x={1436} y={BASE - 140} s={0.9} frame={frame} id={`${uid}ol`} on={lit(spec)} /> : (
          <g strokeLinejoin="round">{lit(spec) && <Glow id={`${uid}tl`} x={1410} y={BASE - 196} r={230} opacity={0.5} />}<path d={`M 1384 ${BASE - 130} q 26 -14 52 0 Z M 1405 ${BASE - 134} v -44 h 10 v 44 Z`} fill="#b98a56" stroke={LINE} strokeWidth={3} /><path d={`M 1366 ${BASE - 176} L 1384 ${BASE - 240} H 1436 L 1454 ${BASE - 176} Z`} fill={lit(spec) ? "#ffe6a6" : "#efe2c4"} stroke={LINE} strokeWidth={3.6} /></g>
        )}
        <Wardrobe x={1650} w={220} h={480} />
        <Shirt x={1190} y={190} s={0.86} fill={old ? t("#7a5238", "#6a442c", "#3d3029") : "#6d87a0"} />
        <WallFrame x={730} y={190} kind="photo" w={92} h={112} />
        {!old && <WallFrame x={340} y={220} kind="landscape" w={210} h={126} />}
      </Mirror>
      <Clock x={960} y={210} r={36} frame={frame} />
      <HangLamp x={960} y={96} frame={frame} id={`${uid}l`} on={spec.time === "dusk"} />
    </g>
  );
};

/** Slatted dish cupboard (chạn bát). (x, y) = left foot */
const DishRack: React.FC<{x: number; y?: number}> = ({x, y = BASE + 6}) => {
  const t = useTone();
  const w = t("#a9763f", "#8f5f2e", "#463627");
  const cup = t("#f4f0e6", "#e2caa8", "#8a8f9c");
  return (
    <g strokeLinejoin="round">
      <ellipse cx={x + 130} cy={y + 2} rx={146} ry={9} fill="#1a120c" opacity={0.28} />
      <Box x={x + 6} y={y - 400} w={248} h={262} fill={t("#5a3d26", "#4a2f1b", "#241a14")} r={3} />
      {[y - 318, y - 230].map((sy, r) => (
        <g key={sy}>
          {Array.from({length: 5}, (_, i) => r ? <path key={i} d={`M ${x + 24 + i * 44} ${sy - 32} h 36 q -2 32 -18 32 q -16 0 -18 -32 Z`} fill={cup} stroke={LINE} strokeWidth={2.6} /> : <ellipse key={i} cx={x + 42 + i * 44} cy={sy - 26} rx={13} ry={26} fill={cup} stroke={LINE} strokeWidth={2.6} />)}
          <Box x={x + 6} y={sy} w={248} h={13} fill={w} r={2} sw={3} />
        </g>
      ))}
      <path d={`M ${x + 40} ${y - 142} q -14 -44 12 -58 h 46 q 26 14 12 58 Z`} fill={t("#8a4f30", "#74402a", "#3b2a22")} stroke={LINE} strokeWidth={3} /><path d={`M ${x + 150} ${y - 142} v -48 h 62 v 48 Z`} fill={t("#7da0a8", "#86786e", "#4a5661")} stroke={LINE} strokeWidth={3} />
      <Box x={x + 4} y={y - 142} w={252} h={16} fill={w} r={2} />
      {[x, x + 240].map((px) => <Box key={px} x={px} y={y - 414} w={20} h={416} fill={w} r={3} />)}
      <Box x={x - 8} y={y - 420} w={276} h={20} fill={w} r={3} />
      <Box x={x + 4} y={y - 40} w={252} h={14} fill={w} r={2} />
      <path d={`M ${x + 40} ${y - 42} q -10 -52 30 -54 h 40 q 40 2 30 54 Z`} fill="#3a3532" stroke={LINE} strokeWidth={3.4} /><path d={`M ${x + 158} ${y - 42} v -46 h 66 v 46 Z`} fill={t("#c79a58", "#ad7d42", "#4c3f2d")} stroke={LINE} strokeWidth={3} />
    </g>
  );
};

export const Kitchen: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  if (spec.era === "nay") {
    const cab = pick(spec.seed, "cab", ["#a9c0b4", "#c9b48e", "#a3b5c4"]);
    return (
      <g>
        <Room wall="#ded6c2" floor="#ab9c8a" tiles />
        <Beam c="#b79c7a" />
        <g stroke={LINE} strokeWidth={2} opacity={0.2}>{Array.from({length: 5}, (_, r) => <line key={r} x1={60} y1={400 + r * 42} x2={1330} y2={400 + r * 42} />)}{Array.from({length: 25}, (_, i) => <line key={i} x1={70 + i * 52} y1={392} x2={70 + i * 52} y2={BASE - 230} />)}</g>
        {[0, 1].map((i) => <g key={i}><Box x={70 + i * 206} y={150} w={200} h={220} fill={cab} /><Box x={88 + i * 206} y={168} w={164} h={184} fill="none" sw={2.6} r={3} /><circle cx={i ? 296 : 246} cy={340} r={6} fill="#d8b25a" stroke={LINE} strokeWidth={2.4} /></g>)}
        <Window x={560} y={170} w={250} h={190} time={spec.time} frame={frame} bars={false} />
        <path d="M 960 150 H 1200 L 1160 250 H 1000 Z" fill="#b9c0c8" stroke={LINE} strokeWidth={4} /><Box x={1040} y={34} w={80} h={118} fill="#a8b0b8" />
        <Box x={50} y={BASE - 226} w={1290} h={30} fill="#efe9dc" r={4} />
        <Box x={60} y={BASE - 196} w={1270} h={200} fill={cab} />
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><Box x={76 + i * 252} y={BASE - 180} w={228} h={158} fill="none" sw={3} r={4} /><path d={`M ${160 + i * 252} ${BASE - 158} h 60`} stroke="#d8b25a" strokeWidth={7} /></g>)}
        <path d={`M 380 ${BASE - 226} v -50 q 0 -34 32 -34 q 28 0 28 26`} fill="none" stroke={LINE} strokeWidth={13} /><path d={`M 380 ${BASE - 226} v -50 q 0 -34 32 -34 q 28 0 28 26`} fill="none" stroke="#c3c9cf" strokeWidth={7} />
        <Box x={980} y={BASE - 242} w={200} h={18} fill="#33363b" r={4} />
        <path d={`M 1010 ${BASE - 242} v -56 h 110 v 56 Z`} fill="#c8503f" stroke={LINE} strokeWidth={4} /><path d={`M 1000 ${BASE - 298} h 130 M 1056 ${BASE - 306} h 18`} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
        <Smoke x={1064} y={BASE - 312} frame={frame} h={90} />
        <BasketOf x={210} y={BASE - 228} s={0.76} of="fruit" seed={spec.seed} />
        <FlowerPot x={860} y={BASE - 226} s={0.62} />
        <g><ellipse cx={1520} cy={BASE + 8} rx={130} ry={10} fill="#1a120c" opacity={0.26} /><Box x={1410} y={BASE - 470} w={220} h={476} fill="#d5dbe0" r={14} /><line x1={1410} y1={BASE - 300} x2={1630} y2={BASE - 300} stroke={LINE} strokeWidth={4} /><path d={`M 1432 ${BASE - 400} v 70 M 1432 ${BASE - 270} v 90`} stroke={LINE} strokeWidth={9} strokeLinecap="round" /></g>
        <Door x={1700} w={190} h={520} fill="#9a6d47" />
        <Clock x={1520} y={220} r={38} frame={frame} />
        <HangLamp x={900} y={76} frame={frame} id={`${uid}l`} on={lit(spec)} />
      </g>
    );
  }
  const poleC = t("#a98a4e", "#8d6e38", "#443a28");
  return (
    <g>
      <PlankRoom seed={spec.seed} wall={pick(spec.seed, "w", ["#a07b52", "#94704a"])} floor="#8d6c49" earth />
      {/* soot above the hearth */}
      <radialGradient id={`${uid}so`}><stop offset="0%" stopColor="#120c08" stopOpacity={0.55} /><stop offset="100%" stopColor="#120c08" stopOpacity={0} /></radialGradient>
      <ellipse cx={350} cy={520} rx={360} ry={330} fill={`url(#${uid}so)`} />
      {/* drying rack over the fire (gác bếp) */}
      <g><path d="M 96 34 V 250 M 600 34 V 250" stroke={LINE} strokeWidth={7} /><path d="M 70 254 H 626" stroke={LINE} strokeWidth={22} strokeLinecap="round" /><path d="M 70 254 H 626" stroke={poleC} strokeWidth={14} strokeLinecap="round" /></g>
      <BasketOf x={190} y={244} s={0.8} of="empty" /><path d="M 300 242 v -52 q 40 -22 84 0 v 52 Z" fill={t("#8a4f30", "#74402a", "#3b2a22")} stroke={LINE} strokeWidth={3.4} /><BasketOf x={492} y={244} s={0.86} of="egg" />
      <HungString x={250} y={264} of="corn" s={0.92} /><HungString x={330} y={264} of="garlic" s={0.86} /><HungString x={410} y={264} of="chili" s={0.92} /><HungString x={470} y={264} of="corn" s={0.92} />
      {/* raised clay hearth, two fires */}
      <path d={`M 84 ${BASE + 8} L 98 ${BASE - 76} H 604 L 618 ${BASE + 8} Z`} fill={t("#b07a52", "#955f3c", "#4d3a2f")} stroke={LINE} strokeWidth={4} />
      <path d={`M 96 ${BASE - 60} H 606`} stroke="#fff" strokeWidth={4} opacity={0.14} /><path d={`M 180 ${BASE - 30} l 26 10 M 420 ${BASE - 40} l 34 16 l 20 -6 M 540 ${BASE - 20} l 22 8`} stroke={LINE} strokeWidth={2.4} opacity={0.4} fill="none" />
      <Hearth x={224} y={BASE - 78} s={1.02} frame={frame} id={`${uid}h1`} pot="black" /><Hearth x={466} y={BASE - 78} s={0.96} frame={frame} id={`${uid}h2`} pot="pan" />
      <Window x={1120} y={210} w={170} h={170} time={spec.time} frame={frame} />
      <Tray x={760} y={330} s={1.15} hang /><Tray x={868} y={290} s={0.8} hang />
      <path d="M 960 220 v 96 M 1010 220 v 88" stroke={LINE} strokeWidth={6} /><path d="M 940 316 q 20 46 40 0 Z M 996 308 h 28 v 42 h -28 Z" fill={t("#8f8578", "#7c6a58", "#46454a")} stroke={LINE} strokeWidth={3} />
      <DishRack x={1350} />
      <BigJar x={1712} y={BASE + 22} s={1.05} ladle /><BigJar x={1846} y={BASE + 34} s={0.78} />
      <FirewoodStack x={14} y={BASE + 60} s={0.72} cols={5} rows={3} />
      <BasketOf x={1310} y={BASE + 44} s={0.72} of="veg" seed={spec.seed} />
      <HangLamp x={960} y={96} frame={frame} id={`${uid}l`} on={lit(spec)} />
    </g>
  );
};

export const Cafe: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const old = spec.era !== "nay";
  const [wall, low] = pick(spec.seed, "cw", [["#d9bd86", "#8a6a48"], ["#cfc08e", "#5f8272"], ["#dcc49a", "#a0705a"]]);
  const seatC = old ? undefined : pick(spec.seed, "st", ["#3f7fc0", "#c8483c", "#3d9a6a"]);
  return (
    <g>
      <Room wall={wall} low={low} floor={old ? "#a9704e" : "#b09a84"} tiles />
      <Beam c={t("#7a5434", "#654226", "#38291e")} />
      <Window x={110} y={190} w={250} h={230} time={spec.time} frame={frame} bars={old} />
      <Box x={690} y={76} w={540} h={92} fill={t("#2f6b57", "#2c5a48", "#1d3b34")} r={8} /><Box x={702} y={88} w={516} h={68} fill="none" stroke="#f3e3b0" sw={3} r={5} />
      <text x={960} y={141} textAnchor="middle" fontSize={50} fontWeight={800} fill="#f6e8bd" fontFamily={FONT}>{(spec.label ?? "QUÁN NƯỚC").toUpperCase().slice(0, 16)}</text>
      {/* shelves of jars */}
      {[290, 412].map((y, r) => (
        <g key={y}>
          {Array.from({length: 9}, (_, i) => { const x = 716 + i * 61; const c = t(pick(spec.seed, `j${r}${i}`, ["#d98a3a", "#7fa655", "#c4543f", "#e6cf8a", "#8a5a36"]), "#a8703a", "#574a3c"); return <g key={i} stroke={LINE} strokeWidth={2.8}><rect x={x - 21} y={y - 54} width={42} height={54} rx={8} fill={t("#e3eeea", "#d8bd9a", "#5d6672")} /><path d={`M ${x - 18} ${y - 34} h 36 v 26 q 0 6 -6 6 h -24 q -6 0 -6 -6 Z`} fill={c} stroke="none" /><rect x={x - 17} y={y - 67} width={34} height={14} rx={3} fill={t("#b8443a", "#9a3830", "#4f3330")} /></g>; })}
          <Box x={680} y={y} w={560} h={16} fill={t("#7d5536", "#694226", "#3a2a20")} r={3} />
        </g>
      ))}
      <WallFrame x={1330} y={180} kind="landscape" w={170} h={112} />
      <Calendar x={1500} y={176} day={dayOf(spec)} s={0.9} />
      {/* serving counter */}
      <Buffet x={1600} w={300} h={250} y={BASE + 4} /><TeaSet x={1770} y={BASE - 260} s={0.92} thermos />
      <Tray x={1700} y={420} s={1} hang />
      {/* tables */}
      {[[150, 0], [1320, 1]].map(([x, i]) => (
        <g key={x}>
          <Stool x={x - 44} y={BASE + 42} c={seatC} s={1.08} /><Stool x={x + 270} y={BASE + 42} c={seatC} s={1.08} />
          <Table x={x} w={226} h={136} fill="#9a6a42" base={BASE + 34} />
          <TeaSet x={x + 108} y={BASE - 118} s={0.8} />
        </g>
      ))}
      <Plant x={560} s={0.9} base={BASE + 20} />
      <HangLamp x={440} y={112} frame={frame} id={`${uid}l1`} on={lit(spec)} /><HangLamp x={1440} y={112} frame={frame} id={`${uid}l2`} on={lit(spec)} />
    </g>
  );
};

/* ═════════════ house and yard ═════════════ */

export const CountryHouseFront: SetFC = (p) => {
  const {spec, frame} = p;
  const leaf = useLeaf();
  const xua = spec.era === "xua";
  const nay = spec.era === "nay";
  return (
    <g>
      <Country {...p} horizon={640} />
      <BambooGrove x={1560} y={740} s={1.16} frame={frame} night={spec.time === "night"} />
      <Tree x={160} y={760} s={1.3} frame={frame} leaf={leaf.a} />
      <Areca x={352} y={770} s={0.92} frame={frame} /><Areca x={426} y={776} s={0.78} frame={frame} /><Areca x={1482} y={772} s={0.86} frame={frame} />
      <YardGround kind={xua ? "earth" : nay ? "cement" : "brick"} seed={spec.seed} y={BASE - 66} />
      <BambooFence x={-20} y={BASE - 40} w={440} h={104} night={spec.time === "night"} />
      <BambooFence x={1520} y={BASE - 40} w={440} h={104} night={spec.time === "night"} />
      <VillageHouse x={490} y={BASE - 22} kind={xua ? "thatch" : nay ? "plaster" : "tile"} lit={spec.time !== "day"} seed={spec.seed} noRightWindow={spec.plain} openDoor={rnd(spec.seed, "od") > 0.5} />
      <Banana x={1800} y={BASE - 10} s={1.15} frame={frame} />
      <Bush x={60} y={BASE - 16} s={0.9} fill={leaf.b} />
      <BigJar x={236} y={BASE + 26} s={1.02} ladle /><BigJar x={372} y={BASE + 34} s={0.76} />
      {xua ? <><Haystack x={1690} y={BASE + 16} s={1.5} night={spec.time === "night"} /><Tray x={1536} y={BASE + 24} s={1.1} /></> : <><Bicycle x={1590} y={BASE + 24} s={1.05} basket flip={rnd(spec.seed, "bf") > 0.5} c={nay ? "#b84a3e" : undefined} /><FlowerPot x={1840} y={BASE + 42} s={1.05} c="#e77f9a" /></>}
      <FlowerPot x={520} y={BASE + 4} s={0.82} /><FlowerPot x={1420} y={BASE + 4} s={0.82} c="#e2604c" />
      <Broom x={462} y={BASE + 6} s={0.8} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/** Woven chicken coop / basket cage. */
const CoopBasket: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const t = useTone();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={3} rx={104} ry={11} fill="#1a120c" opacity={0.26} />
      <path d="M -98 0 C -100 -90 -58 -138 -22 -146 H 22 C 58 -138 100 -90 98 0 Z" fill={t("#8b6a3a", "#75532a", "#33291d")} fillOpacity={0.4} stroke={LINE} strokeWidth={4.4} />
      <path d="M -70 0 C -72 -70 -40 -130 -14 -146 M -36 0 C -38 -70 -20 -130 -6 -146 M 0 0 V -146 M 36 0 C 38 -70 20 -130 6 -146 M 70 0 C 72 -70 40 -130 14 -146" fill="none" stroke={t("#c79a58", "#a97a40", "#55462f")} strokeWidth={5} />
      <path d="M -98 -26 Q 0 -8 98 -26 M -92 -66 Q 0 -48 92 -66 M -70 -104 Q 0 -90 70 -104" fill="none" stroke={t("#dcb272", "#bd8c4c", "#645339")} strokeWidth={6} />
      <ellipse cx={0} cy={-146} rx={24} ry={7} fill="#2a1d14" stroke={LINE} strokeWidth={3} />
    </g>
  );
};

export const BackYard: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const leaf = useLeaf();
  const xua = spec.era === "xua";
  const night = spec.time === "night";
  const cl = (k: string, c: string[]) => t(pick(spec.seed, k, c), pick(spec.seed, k, ["#c99a74", "#8d6f70", "#a88a5a"]), pick(spec.seed, k, ["#5d6278", "#454f6a", "#6b6470"]));
  return (
    <g>
      <Country {...p} horizon={640} />
      <Tree x={1330} y={740} s={1.1} frame={frame} leaf={leaf.a} /><BambooGrove x={840} y={730} s={0.9} frame={frame} night={night} /><Palm x={1840} y={760} s={1.1} frame={frame} />
      <YardGround kind={xua ? "earth" : "brick"} seed={spec.seed} y={BASE - 66} />
      {xua ? <BambooFence x={560} y={BASE - 46} w={1400} h={150} night={night} /> : <BrickWall x={560} y={BASE - 46} w={1420} h={178} seed={spec.seed} plaster />}
      {/* kitchen lean-to on the left */}
      <g>
        <Box x={-30} y={420} w={520} h={BASE - 440} fill={xua ? t("#cba878", "#b38a58", "#4b4135") : t("#e2cfa6", "#c8a878", "#504a42")} />
        <Box x={90} y={504} w={150} h={BASE - 524} fill={lit(spec) ? "#e9ae52" : t("#2b1d15", "#2b1a12", "#120e0e")} r={2} /><path d={`M 240 504 l 44 16 v ${BASE - 536} l -44 -4 Z`} fill={t("#7a5233", "#654026", "#33261d")} stroke={LINE} strokeWidth={3.4} />
        <Box x={330} y={530} w={110} h={96} fill={lit(spec) ? "#ffd97f" : t("#4d5a5c", "#4c3f3a", "#1f2530")} sw={3.4} /><path d="M 357 530 v 96 M 385 530 v 96 M 412 530 v 96" stroke={LINE} strokeWidth={5} />
        {xua ? <ThatchRoof x1={-90} x2={548} t1={-90} t2={430} yt={262} yb={436} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={spec.seed} /> : <TileRoof x1={-90} x2={548} t1={-90} t2={430} yt={270} yb={436} fill={t("#b65c3f", "#9a452f", "#4a2f2b")} dark={t("#7f3524", "#6b2a1c", "#2c1c1b")} />}
        <Smoke x={300} y={256} frame={frame} h={170} sw={6} color={night ? "#95a0b2" : "#f4eee2"} />
      </g>
      <FirewoodStack x={296} y={BASE + 6} s={0.86} cols={5} rows={3} />
      <BigJar x={52} y={BASE + 34} s={1.05} ladle />
      <ClothesLine x0={600} x1={1400} y={318} foot={BASE - 14} frame={frame} s={0.98} items={[{k: xua ? "baba" : "shirt", c: cl("a", ["#7d5a48", "#5f7f9a", "#9c5a58"])}, {k: "towel", c: cl("b", ["#e8dcc2", "#d9a6a0", "#a9c4a4"])}, {k: "pants", c: cl("c", ["#4a4f5c", "#6a5a48"])}, {k: "baba", c: cl("d", ["#a87f98", "#6d8f76", "#c9a25c"])}]} />
      <CoopBasket x={1560} y={BASE + 20} s={1.05} />
      <Banana x={1760} y={BASE - 14} s={1.1} frame={frame} /><WaterJar x={1880} y={BASE + 30} s={1.4} night={night} />
      <Tray x={1450} y={BASE - 34} s={0.9} />
      <Grass spec={spec} at={[[640, 790, 0.9], [1250, 792, 0.8], [1690, 862, 1], [500, 858, 0.8]]} />
      <Fireflies spec={spec} frame={frame} />
      {lit(spec) && <Glow id={`${uid}k`} x={165} y={660} r={260} opacity={0.3} />}
    </g>
  );
};

/** Bamboo trellis with hanging gourds. */
const Trellis: React.FC<{x: number; w: number; y: number; top: number}> = ({x, w, y, top}) => {
  const t = useTone();
  const c = t("#b08a4c", "#957038", "#453a29");
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {[0, 0.5, 1].map((k) => <g key={k}><path d={`M ${x + w * k} ${y} V ${top}`} stroke={LINE} strokeWidth={16} /><path d={`M ${x + w * k} ${y} V ${top}`} stroke={c} strokeWidth={9} /></g>)}
      <path d={`M ${x - 24} ${top} H ${x + w + 24}`} stroke={LINE} strokeWidth={16} /><path d={`M ${x - 24} ${top} H ${x + w + 24}`} stroke={c} strokeWidth={9} />
      {Array.from({length: Math.round(w / 58)}, (_, i) => { const lx = x + 6 + i * 58; const l = 56 + ((i * 31) % 40); return i % 2 ? <g key={i}><path d={`M ${lx} ${top} v ${l - 30}`} stroke={LINE} strokeWidth={3.4} /><path d={`M ${lx} ${top + l - 34} c 14 8 10 26 14 40 c 14 34 -42 34 -28 0 c 4 -14 0 -32 14 -40 Z`} fill={t("#a5c86a", "#a3a050", "#3a6350")} stroke={LINE} strokeWidth={3} /></g> : null; })}
      {Array.from({length: Math.round(w / 40)}, (_, i) => { const lx = x - 10 + i * 41; const ly = top - 8 + ((i * 17) % 22); return <path key={i} d={`M ${lx} ${ly + 22} C ${lx - 40} ${ly + 18} ${lx - 36} ${ly - 22} ${lx - 12} ${ly - 18} C ${lx - 4} ${ly - 40} ${lx + 24} ${ly - 34} ${lx + 22} ${ly - 12} C ${lx + 44} ${ly - 6} ${lx + 32} ${ly + 24} ${lx} ${ly + 22} Z`} fill={i % 2 ? t("#5f9d4b", "#6a7f3e", "#234a3b") : t("#7ab45d", "#87954b", "#2d5a48")} stroke={LINE} strokeWidth={2.8} />; })}
    </g>
  );
};

export const VeggieGarden: SetFC = (p) => {
  const {spec, frame} = p;
  const leaf = useLeaf();
  const night = spec.time === "night";
  return (
    <g>
      <Country {...p} horizon={630} />
      <House x={1430} w={380} h={190} wall={night ? "#554c44" : "#e2cfa6"} roof={night ? "#352a2c" : spec.era === "xua" ? "#a5804f" : "#a9583e"} thatch={spec.era === "xua"} lit={lit(spec)} base={742} />
      <Tree x={1290} y={738} s={0.9} frame={frame} leaf={leaf.a} /><Palm x={1880} y={750} s={1.02} frame={frame} />
      <YardGround kind="earth" seed={spec.seed} y={736} />
      <BambooFence x={-20} y={764} w={1400} h={92} night={night} />
      <Trellis x={70} w={490} y={820} top={430} />
      <VegBed x={-40} y={842} w={600} kind="green" s={0.86} /><VegBed x={1330} y={838} w={640} kind="onion" s={0.86} />
      <VegBed x={-60} y={926} w={600} kind="cabbage" s={1.06} /><VegBed x={1370} y={922} w={640} kind="cabbage" s={1.06} />
      <VegBed x={-60} y={1030} w={560} kind="onion" s={1.3} /><VegBed x={1430} y={1026} w={600} kind="green" s={1.3} />
      <Banana x={620} y={760} s={0.84} frame={frame} />
      <g transform="translate(1310 880)" strokeLinejoin="round"><path d="M -34 -58 H 22 L 16 2 H -28 Z" fill="#8fa5ad" stroke={LINE} strokeWidth={3.6} /><path d="M 20 -44 L 62 -76" stroke={LINE} strokeWidth={9} /><path d="M 54 -88 L 74 -66" stroke={LINE} strokeWidth={9} /><path d="M -28 -58 Q -6 -104 16 -58" fill="none" stroke={LINE} strokeWidth={5} /></g>
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const HarvestYard: SetFC = (p) => {
  const {spec, frame} = p;
  const t = useTone();
  const night = spec.time === "night";
  const rice = t("#e9c45c", "#cf9a42", "#5f5236");
  const riceD = t("#c2962f", "#a4702a", "#3e3525");
  return (
    <g>
      <Country {...p} horizon={630} />
      <BambooGrove x={620} y={742} s={1} frame={frame} night={night} /><Areca x={1330} y={752} s={0.84} frame={frame} /><Areca x={1390} y={756} s={0.72} frame={frame} />
      <YardGround kind="brick" seed={spec.seed} y={748} />
      <VillageHouse x={-420} y={790} w={900} h={300} kind={spec.era === "xua" ? "thatch" : "tile"} lit={lit(spec)} seed={spec.seed} />
      <Haystack x={1560} y={800} s={2.1} night={night} /><Haystack x={1790} y={816} s={1.7} night={night} />
      {/* rice spread out to dry, with rake furrows */}
      <path d="M 330 850 Q 620 826 960 830 Q 1330 826 1610 852 L 1740 1016 Q 1300 1046 950 1040 Q 560 1046 180 1014 Z" fill={rice} stroke={riceD} strokeWidth={4} />
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${316 - i * 24} ${868 + i * 27} Q 960 ${846 + i * 32} ${1622 + i * 22} ${870 + i * 27}`} fill="none" stroke={riceD} strokeWidth={3.4} opacity={0.6} strokeDasharray="46 9" />)}
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={150 + rnd(spec.seed, `gx${i}`) * 1620} cy={838 + rnd(spec.seed, `gy${i}`) * 210} r={3} fill={rice} stroke={riceD} strokeWidth={1.4} />)}
      <BasketOf x={210} y={900} s={1.12} of="rice" /><BasketOf x={1740} y={912} s={1.16} of="rice" /><BasketOf x={1872} y={960} s={1.05} of="empty" />
      <Tray x={90} y={880} s={1.25} />
      {/* wooden rake */}
      <g strokeLinecap="round"><path d="M 1290 806 L 1440 560" stroke={LINE} strokeWidth={13} /><path d="M 1290 806 L 1440 560" stroke={t("#a97c48", "#8e6234", "#443626")} strokeWidth={6} /><path d="M 1252 788 L 1334 836" stroke={LINE} strokeWidth={22} /><path d="M 1252 788 L 1334 836" stroke={t("#96683f", "#7f5230", "#3e3024")} strokeWidth={14} /></g>
    </g>
  );
};

/* ═════════════ fields and water ═════════════ */

export const Field: SetFC = (p) => {
  const {spec, frame} = p;
  const t = useTone();
  const leaf = useLeaf();
  const night = spec.time === "night";
  const ripe = rnd(spec.seed, "ripe") > 0.4;
  const [f1, f2] = ripe ? [t("#dcbf5a", "#c08f3c", "#4a4530"), t("#c9a63f", "#a87530", "#3c3928")] : [t("#92bd55", "#8c9143", "#25432f"), t("#74a544", "#737a36", "#1c3627")];
  const ear = t("#f3d873", "#e3ac52", "#716846");
  const line = ripe ? t("#a47f28", "#7f5520", "#2a281d") : t("#4c7d33", "#535c26", "#142a1f");
  return (
    <g>
      <Country {...p} horizon={590} land={f1} />
      <House x={1490} w={210} h={98} wall={night ? "#554c44" : "#dcc598"} roof={night ? "#33292a" : "#9c7746"} thatch lit={lit(spec)} base={628} />
      <Palm x={1450} y={640} s={0.5} frame={frame} /><Palm x={1740} y={642} s={0.58} frame={frame} /><BambooGrove x={230} y={640} s={0.62} frame={frame} night={night} /><Tree x={360} y={636} s={0.5} frame={frame} leaf={leaf.a} /><Haystack x={1640} y={642} s={0.42} night={night} />
      {[0, 1, 2, 3, 4, 5, 6].map((r) => { const k = r / 6; return <RiceRow key={r} y={652 + k * 128 + r * 2} h={22 + k * 46} step={18 + k * 18} frame={frame} seed={spec.seed + r} ripe={ripe && r > 1} fill={r % 2 ? f1 : f2} line={line} ear={ear} />; })}
      {/* small dikes cutting the paddies, with a ditch */}
      <path d="M 560 655 L 330 800 H 420 L 604 655 Z M 1330 655 L 1560 800 H 1650 L 1374 655 Z" fill={t("#9aa455", "#8a7a3c", "#2a3a2a")} stroke={LINE} strokeWidth={2.6} />
      {/* scarecrow */}
      <g transform="translate(1826 800)" strokeLinecap="round" strokeLinejoin="round"><path d="M 0 0 V -196 M -84 -138 H 84" stroke={LINE} strokeWidth={13} /><path d="M 0 0 V -196 M -84 -138 H 84" stroke="#a97c48" strokeWidth={6} /><path d="M -80 -150 L 80 -150 L 78 -112 L 38 -114 L 46 -36 L 24 -46 L 4 -30 L -18 -46 L -44 -34 L -38 -114 L -78 -112 Z" fill={t("#a86450", "#8f4e3c", "#46343a")} stroke={LINE} strokeWidth={3.4} /><path d="M -20 -96 h 26 v 24 h -26 Z" fill={t("#d9b96a", "#b8924c", "#5b503a")} stroke={LINE} strokeWidth={2} /><circle cx={0} cy={-176} r={25} fill={t("#e6cc8c", "#c9a260", "#6a5f48")} stroke={LINE} strokeWidth={3.4} /><path d="M 0 -232 L 58 -180 Q 0 -162 -58 -180 Z" fill={t("#e8d6a2", "#cda96a", "#655a45")} stroke={LINE} strokeWidth={3.6} /></g>
      {/* grassy dike the cast walks on */}
      <path d="M -60 812 Q 300 796 700 804 T 1400 802 T 1980 810 V 1140 H -60 Z" fill={t("#7ba348", "#777c38", "#20372a")} stroke={LINE} strokeWidth={3.6} />
      <path d="M -60 852 Q 400 834 960 842 T 1980 848 V 1002 Q 1300 1016 900 1008 T -60 1010 Z" fill={t("#c79e6e", "#a87c50", "#3a2f26")} /><path d="M -60 894 Q 500 876 1000 886 T 1980 890 V 944 Q 1300 954 900 948 T -60 950 Z" fill={t("#dcb888", "#c09462", "#463a2f")} opacity={0.7} />
      <Grass spec={spec} at={[[80, 846, 1.1], [250, 838, 0.9], [470, 842, 1.2], [610, 836, 0.8], [1300, 838, 0.9], [1470, 842, 1.2], [1650, 840, 1], [1860, 846, 1.15], [180, 1020, 1.2], [560, 1016, 1], [1420, 1018, 1.2], [1780, 1022, 1.1]]} />
      <RiceRow y={1096} h={62} step={34} frame={frame} seed={spec.seed + 20} ripe={ripe} fill={f2} line={line} ear={ear} />
      {/* egrets over the field */}
      {!night && [[640, 330], [710, 300], [780, 340]].map(([x, y], i) => { const f = Math.sin(frame / 9 + i) * 7; return <path key={x} d={`M ${x - 30} ${y - 9 - f} Q ${x - 12} ${y - 12} ${x} ${y} Q ${x + 12} ${y - 12} ${x + 30} ${y - 9 - f} Q ${x + 12} ${y + 2} ${x} ${y + 9} Q ${x - 12} ${y + 2} ${x - 30} ${y - 9 - f} Z`} fill="#fff" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />; })}
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/** Plank jetty on posts, running from the bank into the water. (x, y) = left end at the bank. */
export const Jetty: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 330}) => {
  const t = useTone();
  const c = t("#a27a4e", "#875d36", "#413429");
  return (
    <g strokeLinejoin="round">
      {[0.12, 0.4, 0.68, 0.94].map((k) => <Box key={k} x={x + w * k - 9} y={y - 26} w={18} h={96} fill={t("#7c5a38", "#664226", "#30261e")} sw={3.4} r={4} />)}
      <path d={`M ${x} ${y} L ${x + 34} ${y - 40} H ${x + w} L ${x + w + 18} ${y} Z`} fill={c} stroke={LINE} strokeWidth={4} />
      {Array.from({length: 9}, (_, i) => <line key={i} x1={x + 34 + ((w - 34) * i) / 9} y1={y - 40} x2={x + ((w + 18) * i) / 9} y2={y} stroke={LINE} strokeWidth={2.6} opacity={0.6} />)}
      <Box x={x} y={y - 2} w={w + 18} h={15} fill={c} r={2} sw={3.4} />
    </g>
  );
};
const Bank: React.FC<{y?: number}> = ({y = 800}) => {
  const t = useTone();
  return (
    <g>
      <path d={`M -60 ${y + 8} Q 220 ${y - 22} 520 ${y + 4} T 1180 ${y} T 1980 ${y + 2} V 1140 H -60 Z`} fill={t("#7ba348", "#777c38", "#20372a")} stroke={LINE} strokeWidth={4} />
      <path d={`M -60 ${y + 62} Q 420 ${y + 34} 960 ${y + 44} T 1980 ${y + 52} V 1140 H -60 Z`} fill={t("#c79e6e", "#a87c50", "#3a2f26")} />
      <path d={`M -60 ${y + 104} Q 500 ${y + 80} 1000 ${y + 90} T 1980 ${y + 98} V ${y + 178} Q 1300 ${y + 190} 900 ${y + 182} T -60 ${y + 186} Z`} fill={t("#dcb888", "#c09462", "#463a2f")} opacity={0.6} />
    </g>
  );
};

export const Water: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const leaf = useLeaf();
  const night = spec.time === "night";
  return (
    <g>
      <Country {...p} horizon={560} />
      <BambooGrove x={260} y={584} s={0.55} frame={frame} night={night} /><Palm x={1520} y={586} s={0.52} frame={frame} /><Palm x={1610} y={588} s={0.44} frame={frame} />
      <House x={1240} w={190} h={88} wall={night ? "#554c44" : "#dcc598"} roof={night ? "#33292a" : "#9c7746"} thatch lit={lit(spec)} base={572} />
      <WaterSheet y0={582} y1={840} frame={frame} seed={spec.seed} id={`${uid}w`} />
      {!spec.props?.includes("boat") && <Sampan x={430 + jit(spec, "bx", 60)} y={716} s={0.8} frame={frame} flip={rnd(spec.seed, "bf") > 0.5} />}
      {[[960, 660, 0.4], [1040, 676, 0.5], [760, 690, 0.46]].map(([x, y, s]) => <LotusPad key={x} x={x} y={y} s={s} />)}
      <Jetty x={1340} y={806} w={300} />
      <Bank />
      <Reeds x={210} y={822} s={1.05} frame={frame} /><Reeds x={600} y={812} s={0.7} frame={frame} n={7} /><Reeds x={1286} y={814} s={0.8} frame={frame} n={7} /><Reeds x={1720} y={822} s={1.1} frame={frame} />
      <Banana x={72} y={842} s={1.18} frame={frame} /><Tree x={1852} y={842} s={1.25} frame={frame} leaf={leaf.a} />
      <Grass spec={spec} at={[[330, 846, 1.1], [500, 838, 0.9], [1430, 842, 1], [1590, 846, 1.1]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const LotusPond: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const pads: [number, number, number][] = [[120, 640, 0.6], [330, 655, 0.66], [560, 638, 0.55], [820, 648, 0.6], [1080, 640, 0.58], [1340, 654, 0.66], [1580, 640, 0.6], [1810, 656, 0.68], [40, 710, 0.95], [260, 730, 1.05], [500, 712, 0.95], [1430, 722, 1.02], [1650, 706, 0.94], [1870, 734, 1.08], [710, 712, 0.8], [1220, 710, 0.82], [390, 782, 1.2], [140, 788, 1.2], [1560, 786, 1.22], [1790, 790, 1.2]];
  return (
    <g>
      <Country {...p} horizon={560} />
      {/* village temple roof across the pond */}
      <g><Box x={880} y={486} w={200} h={84} fill={t("#e2cfa6", "#c8a878", "#504a42")} sw={3} /><Box x={950} y={510} w={60} h={60} fill={lit(spec) ? "#ffd97f" : "#4a3020"} sw={2.6} r={1} /><TileRoof x1={840} x2={1120} t1={914} t2={1046} yt={430} yb={490} curl={14} rows={4} fill={t("#a9583e", "#8f452f", "#46302b")} dark={t("#6f3223", "#5e271a", "#291b1a")} /></g>
      <BambooGrove x={1330} y={588} s={0.6} frame={frame} night={night} /><Areca x={760} y={582} s={0.42} frame={frame} /><Areca x={800} y={584} s={0.36} frame={frame} />
      <WaterSheet y0={582} y1={840} frame={frame} seed={spec.seed} id={`${uid}w`} />
      {pads.map(([x, y, s], i) => <LotusPad key={i} x={x + jit(spec, `p${i}`, 18)} y={y} s={s} notch={i % 2 ? 20 : -6} />)}
      {([[210, 660, 0.62, 0], [450, 652, 0.55, 1], [690, 660, 0.55, 0], [1150, 656, 0.55, 1], [1470, 664, 0.62, 0], [1720, 660, 0.6, 1], [150, 738, 0.95, 1], [350, 752, 1.05, 0], [600, 730, 0.85, 0], [1330, 738, 0.86, 1], [1540, 748, 1.05, 0], [1760, 746, 1, 0]] as const).map(([x, y, s, b], i) => <Lotus key={i} x={x} y={y} s={s} bud={Boolean(b)} />)}
      {/* bamboo monkey bridge on the left */}
      <g strokeLinecap="round">{[[70, 806], [250, 800], [430, 806]].map(([x, y]) => <path key={x} d={`M ${x - 34} ${y} L ${x + 20} ${y - 200} M ${x + 34} ${y} L ${x - 20} ${y - 200}`} stroke={LINE} strokeWidth={14} />)}{[[70, 806], [250, 800], [430, 806]].map(([x, y]) => <path key={x} d={`M ${x - 34} ${y} L ${x + 20} ${y - 200} M ${x + 34} ${y} L ${x - 20} ${y - 200}`} stroke={t("#b08a4c", "#957038", "#453a29")} strokeWidth={8} />)}<path d="M -40 716 H 590 M -40 640 H 560" stroke={LINE} strokeWidth={17} /><path d="M -40 716 H 590 M -40 640 H 560" stroke={t("#c9a45c", "#ad8344", "#4e442f")} strokeWidth={10} /></g>
      <Bank />
      {/* brick steps down to the water */}
      <g strokeLinejoin="round">{[0, 1, 2].map((i) => <Box key={i} x={1392 - i * 22} y={752 + i * 22} w={230 + i * 44} h={25} fill={t("#b56a4c", "#9c5438", "#46322d")} r={2} />)}</g>
      <Reeds x={1300} y={820} s={0.8} frame={frame} n={7} /><Reeds x={620} y={818} s={0.8} frame={frame} n={7} /><Reeds x={1850} y={832} s={1.2} frame={frame} />
      <Banana x={1740} y={842} s={1.05} frame={frame} />
      <Grass spec={spec} at={[[100, 852, 1.1], [330, 844, 1], [510, 842, 0.8], [1260, 842, 0.8]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const RiverFerry: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const wood = t("#7a5233", "#654026", "#33261d");
  return (
    <g>
      <Country {...p} horizon={540} />
      <Palm x={600} y={562} s={0.42} frame={frame} /><BambooGrove x={1180} y={562} s={0.45} frame={frame} night={night} /><House x={820} w={160} h={74} wall={night ? "#554c44" : "#dcc598"} roof={night ? "#33292a" : "#9c7746"} thatch lit={lit(spec)} base={552} />
      <WaterSheet y0={562} y1={840} frame={frame} seed={spec.seed} id={`${uid}w`} />
      <Sampan x={760 + ((frame * 0.2) % 200)} y={626} s={0.4} frame={frame} canopy />
      <Jetty x={1280} y={800} w={420} />
      {!spec.props?.includes("boat") && <Sampan x={1560} y={764} s={1.05} frame={frame} canopy flip />}
      <Bank />
      {/* waiting hut */}
      <g>
        <Box x={76} y={520} w={410} h={270} fill={t("#8a6a45", "#745030", "#352a21")} r={2} />
        {Array.from({length: 13}, (_, i) => <line key={i} x1={92 + i * 32} y1={522} x2={92 + i * 32} y2={788} stroke={LINE} strokeWidth={2.6} opacity={0.4} />)}
        <BambooBed x={96} y={830} w={370} />
        {[66, 486].map((x) => <Box key={x} x={x - 10} y={480} w={24} h={356} fill={wood} r={3} />)}
        <ThatchRoof x1={-10} x2={572} t1={110} t2={452} yt={330} yb={500} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={spec.seed} />
        <HungHat x={400} y={560} s={0.8} />
        {lit(spec) && <><Glow id={`${uid}hl`} x={280} y={590} r={240} opacity={0.42} /><OilLamp x={280} y={700} s={0.8} frame={frame} id={`${uid}ol`} /></>}
      </g>
      <g strokeLinejoin="round"><Box x={572} y={640} w={16} h={200} fill={wood} r={3} /><path d="M 500 596 H 652 L 676 624 L 652 652 H 500 Z" fill={t("#b98a56", "#9f6e40", "#56442f")} stroke={LINE} strokeWidth={4} /><text x={582} y={636} textAnchor="middle" fontSize={32} fontWeight={800} fill={LINE} fontFamily={FONT}>BẾN ĐÒ</text></g>
      <Reeds x={1250} y={820} s={0.8} frame={frame} n={7} /><Reeds x={1860} y={836} s={1.2} frame={frame} /><Banana x={1790} y={842} s={0.95} frame={frame} />
      <BasketOf x={528} y={872} s={0.8} of="veg" seed={spec.seed} />
      <Grass spec={spec} at={[[40, 858, 1.1], [1380, 846, 1], [1620, 852, 1.1]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const Bridge: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const leaf = useLeaf();
  const wood = spec.era === "xua";
  const deck = wood ? t("#a57a4e", "#8a5e38", "#403329") : t("#b3aa9a", "#9c8672", "#46444a");
  const rail = wood ? t("#8a6038", "#724a28", "#372b21") : t("#e5dfd0", "#cbb294", "#77767e");
  return (
    <g>
      <Country {...p} horizon={560} />
      <Tree x={90} y={640} s={0.92} frame={frame} leaf={leaf.a} /><BambooGrove x={330} y={610} s={0.7} frame={frame} night={spec.time === "night"} /><Tree x={1830} y={640} s={0.95} frame={frame} leaf={leaf.a} /><Palm x={1600} y={606} s={0.62} frame={frame} />
      <House x={1330} w={210} h={98} wall={t("#dcc598", "#c0a070", "#554c44")} roof={t("#a9583e", "#8f452f", "#33292a")} lit={lit(spec)} base={586} />
      <WaterSheet y0={596} y1={860} frame={frame} seed={spec.seed} id={`${uid}w`} />
      <Sampan x={1180} y={666} s={0.5} frame={frame} />
      <Reeds x={150} y={700} s={0.8} frame={frame} /><Reeds x={1760} y={700} s={0.8} frame={frame} />
      {/* deck and railing */}
      <Box x={-60} y={BASE - 22} w={2040} h={320} fill={deck} r={0} />
      {wood ? Array.from({length: 24}, (_, i) => <line key={i} x1={960 + (i - 12) * 90} y1={BASE - 20} x2={960 + (i - 12) * 160} y2={1090} stroke={LINE} strokeWidth={3} opacity={0.45} />) : <><Box x={-60} y={BASE - 22} w={2040} h={30} fill={t("#cfc7b6", "#b59c80", "#5a5860")} r={0} /><path d="M -60 1010 H 1980" stroke="#f0e6c8" strokeWidth={9} strokeDasharray="120 80" opacity={0.55} /></>}
      {Array.from({length: 11}, (_, i) => { const x = i * 192; return <g key={i}><Box x={x - 17} y={BASE - 188} w={34} h={172} fill={rail} r={3} />{!wood && <path d={`M ${x - 25} ${BASE - 188} L ${x} ${BASE - 212} L ${x + 25} ${BASE - 188} Z`} fill={rail} stroke={LINE} strokeWidth={3.6} strokeLinejoin="round" />}</g>; })}
      {[BASE - 172, BASE - 118, BASE - 64].map((y, i) => <g key={y}><line x1={-60} y1={y} x2={1980} y2={y} stroke={LINE} strokeWidth={i ? 17 : 24} /><line x1={-60} y1={y} x2={1980} y2={y} stroke={rail} strokeWidth={i ? 9 : 16} /></g>)}
      <g><Box x={228} y={BASE - 380} w={14} h={370} fill="#8d8f92" r={3} sw={3.4} /><Box x={140} y={BASE - 420} w={190} h={76} fill={wood ? "#8a6038" : "#2a5fae"} r={8} /><text x={235} y={BASE - 367} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff" fontFamily={FONT}>CẦU</text></g>
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/* ═════════════ village places ═════════════ */

export const Shrine: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const y = BASE - 16;
  return (
    <g>
      <Country {...p} horizon={620} />
      <YardGround kind="earth" seed={spec.seed} y={BASE - 86} />
      <BanyanTree x={400} y={BASE + 4} s={1} frame={frame} night={night} dusk={spec.time === "dusk"} />
      <Areca x={1880} y={BASE - 40} s={0.95} frame={frame} />
      <g strokeLinejoin="round">
        <ellipse cx={1530} cy={y + 8} rx={300} ry={14} fill="#1a120c" opacity={0.26} />
        <Box x={1260} y={y - 22} w={540} h={26} fill={t("#a89a80", "#92785c", "#45403a")} /><Box x={1290} y={y - 46} w={480} h={26} fill={t("#b9ab90", "#a08666", "#504a42")} />
        <Box x={1330} y={y - 330} w={400} h={286} fill={t("#e2cd9c", "#c9a46c", "#5b5140")} />
        <path d={`M 1334 ${y - 60} q 30 -34 60 -6 q 20 -20 44 14 v 6 h -104 Z M 1640 ${y - 48} q 26 -36 88 -26 v 28 h -88 Z`} fill={t("#8a9a62", "#7a7a46", "#324537")} opacity={0.6} />
        <path d={`M 1420 ${y - 46} V ${y - 206} Q 1530 ${y - 290} 1640 ${y - 206} V ${y - 46} Z`} fill="#241611" stroke={LINE} strokeWidth={5} />
        <Glow id={`${uid}g`} x={1530} y={y - 150} r={210} opacity={0.55} />
        <Box x={1440} y={y - 104} w={180} h={58} fill={t("#8c3a28", "#7a2f20", "#4a2823")} r={3} /><IncenseBowl x={1530} y={y - 104} frame={frame} s={0.86} /><Candle x={1466} y={y - 104} frame={frame} id={`${uid}c1`} /><Candle x={1594} y={y - 104} frame={frame} id={`${uid}c2`} />
        {[1346, 1690].map((x) => <Box key={x} x={x} y={y - 330} w={26} h={284} fill={t("#b98f5a", "#9e7242", "#4c3d2d")} r={3} sw={3.4} />)}
        <TileRoof x1={1240} x2={1820} t1={1390} t2={1670} yt={y - 462} yb={y - 322} curl={30} rows={6} fill={t("#a9583e", "#8f452f", "#46302b")} dark={t("#6f3223", "#5e271a", "#291b1a")} />
        <path d={`M 1380 ${y - 474} q -30 -4 -34 -36 q 26 6 44 22 M 1680 ${y - 474} q 30 -4 34 -36 q -26 6 -44 22`} fill={t("#8a4030", "#74301f", "#38221f")} stroke={LINE} strokeWidth={3.6} />
      </g>
      <Bush x={1250} y={BASE - 8} s={0.7} fill={t("#5f9a4c", "#6d8540", "#20413a")} />
      <Grass spec={spec} at={[[120, 850, 1.1], [600, 846, 1], [1230, 846, 0.9], [1840, 850, 1.2]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const CommunalHouse: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const wood = t("#7f3f2a", "#6b3220", "#3a241d");
  const y = BASE - 20;
  return (
    <g>
      <Country {...p} horizon={630} />
      <BanyanTree x={150} y={BASE - 10} s={0.92} frame={frame} night={night} dusk={spec.time === "dusk"} />
      <Areca x={1760} y={BASE - 50} s={0.98} frame={frame} /><Areca x={1830} y={BASE - 44} s={0.86} frame={frame} />
      <YardGround kind="brick" seed={spec.seed} y={BASE - 70} />
      <g strokeLinejoin="round">
        <ellipse cx={990} cy={y + 18} rx={650} ry={16} fill="#1a120c" opacity={0.26} />
        {[0, 1, 2].map((i) => <Box key={i} x={400 - i * 20} y={y - 58 + i * 24} w={1180 + i * 40} h={26} fill={t(["#b9b2a2", "#aaa292", "#9b9384"][i], ["#a08f7c", "#92806c", "#84725e"][i], ["#4e4d4c", "#474645", "#403f3f"][i])} r={2} />)}
        <Box x={440} y={y - 330} w={1100} h={274} fill={t("#5d3424", "#4c281a", "#241915")} r={2} />
        {/* panelled doors between columns */}
        {Array.from({length: 5}, (_, i) => { const x = 466 + i * 214; const mid = i === 2; return <g key={i}><Box x={x} y={y - 312} w={192} h={254} fill={mid ? (lit(spec) ? "#c98232" : "#2b1710") : wood} r={2} sw={3.4} />{mid ? <><Glow id={`${uid}g`} x={x + 96} y={y - 150} r={220} opacity={lit(spec) ? 0.6 : 0.35} /><Box x={x + 30} y={y - 130} w={132} h={70} fill={t("#a83a28", "#8c2f20", "#5a2a22")} r={3} sw={3} /></> : [0, 1, 2, 3].map((k) => <g key={k}><Box x={x + 6 + k * 46} y={y - 300} w={42} h={128} fill="none" sw={2.4} r={1} /><path d={`M ${x + 16 + k * 46} ${y - 290} v 108 M ${x + 27 + k * 46} ${y - 290} v 108 M ${x + 38 + k * 46} ${y - 290} v 108`} stroke={LINE} strokeWidth={2.4} opacity={0.7} /><Box x={x + 6 + k * 46} y={y - 164} w={42} h={98} fill="none" sw={2.4} r={1} /></g>)}</g>; })}
        {Array.from({length: 6}, (_, i) => { const x = 452 + i * 214; return <g key={i}><Box x={x - 15} y={y - 336} w={30} h={280} fill={t("#93482f", "#7c3a24", "#42291f")} r={4} /><path d={`M ${x - 26} ${y - 56} L ${x - 20} ${y - 76} H ${x + 20} L ${x + 26} ${y - 56} Z`} fill={t("#cbc4b4", "#b3a08a", "#5a5956")} stroke={LINE} strokeWidth={3.4} /></g>; })}
        <Box x={424} y={y - 356} w={1132} h={28} fill={t("#a4502f", "#8a4026", "#4a2d22")} r={2} />
        <TileRoof x1={300} x2={1680} t1={600} t2={1380} yt={y - 610} yb={y - 344} curl={58} rows={10} fill={t("#a9583e", "#8f452f", "#46302b")} dark={t("#6f3223", "#5e271a", "#291b1a")} />
        {/* ridge ornament: moon between two scrolls */}
        <circle cx={990} cy={y - 652} r={24} fill={t("#e6c25c", "#d0a044", "#6a5a3c")} stroke={LINE} strokeWidth={4} />
        {[-1, 1].map((d) => <path key={d} d={`M ${990 + d * 40} ${y - 624} q ${d * 40} -44 ${d * 92} -14 q ${d * 34} 16 ${d * 60} 2 q ${d * -14} 34 ${d * -60} 26 Z M ${990 + d * 396} ${y - 620} q ${d * 34} -6 ${d * 30} -46 q ${d * -34} 6 ${d * -52} 34 Z`} fill={t("#8a4030", "#74301f", "#38221f")} stroke={LINE} strokeWidth={3.6} />)}
      </g>
      {/* big stone incense urn stays off the middle; drum on its stand at the right */}
      <g transform={`translate(1640 ${BASE + 36})`} strokeLinejoin="round"><ellipse cx={0} cy={2} rx={90} ry={10} fill="#1a120c" opacity={0.26} /><path d="M -62 0 L -36 -120 M 62 0 L 36 -120" stroke={LINE} strokeWidth={17} /><path d="M -62 0 L -36 -120 M 62 0 L 36 -120" stroke={wood} strokeWidth={9} /><path d="M -66 -210 C -84 -170 -84 -130 -66 -96 H 66 C 84 -130 84 -170 66 -210 Z" fill={t("#b23a2a", "#962f22", "#4f2723")} stroke={LINE} strokeWidth={4} /><ellipse cx={0} cy={-210} rx={66} ry={15} fill={t("#ead6ab", "#cfae78", "#6f6656")} stroke={LINE} strokeWidth={4} /><path d="M -70 -186 Q 0 -166 70 -186 M -70 -118 Q 0 -98 70 -118" fill="none" stroke={t("#e6c25c", "#c89a42", "#6a5a3c")} strokeWidth={5} /></g>
      <FlowerPot x={340} y={BASE + 34} s={1.05} c="#e2604c" /><FlowerPot x={1800} y={BASE + 40} s={1.05} c="#e8b93e" />
    </g>
  );
};

export const VillageWell: SetFC = (p) => {
  const {spec, frame} = p;
  const leaf = useLeaf();
  const t = useTone();
  const night = spec.time === "night";
  return (
    <g>
      <Country {...p} horizon={620} />
      <House x={1330} w={420} h={200} wall={t("#dcc598", "#c0a070", "#554c44")} roof={spec.era === "xua" ? t("#a5804f", "#8f683a", "#33292a") : t("#a9583e", "#8f452f", "#38282a")} thatch={spec.era === "xua"} lit={lit(spec)} base={740} />
      <Areca x={1270} y={748} s={0.8} frame={frame} /><Areca x={1830} y={752} s={0.9} frame={frame} /><Tree x={110} y={770} s={1.45} frame={frame} leaf={leaf.a} /><BambooGrove x={620} y={740} s={0.92} frame={frame} night={night} />
      <YardGround kind="earth" seed={spec.seed} y={BASE - 78} />
      <BambooFence x={1290} y={BASE - 42} w={690} h={90} night={night} />
      <path d={`M 90 ${BASE + 40} Q 380 ${BASE - 26} 690 ${BASE + 36} Q 620 ${BASE + 116} 380 ${BASE + 120} Q 150 ${BASE + 116} 90 ${BASE + 40} Z`} fill={t("#b0a896", "#97826c", "#424144")} stroke={LINE} strokeWidth={3.4} />
      <path d={`M 180 ${BASE + 34} L 230 ${BASE + 108} M 560 ${BASE + 26} L 540 ${BASE + 104} M 130 ${BASE + 72} H 650`} stroke={LINE} strokeWidth={2.4} opacity={0.35} />
      <BrickWell x={380} y={BASE + 46} s={1.06} frame={frame} roof={rnd(spec.seed, "rf") > 0.5} />
      <g transform={`translate(596 ${BASE + 86})`} strokeLinejoin="round"><path d="M -34 -62 H 34 L 26 0 H -26 Z" fill={t("#a5764a", "#8a5c36", "#413327")} stroke={LINE} strokeWidth={3.6} /><path d="M -32 -44 H 32 M -28 -16 H 28" stroke={LINE} strokeWidth={4} opacity={0.6} /><ellipse cx={0} cy={-62} rx={34} ry={8} fill={t("#7fc0cf", "#a5887a", "#2c4662")} stroke={LINE} strokeWidth={3.4} /><path d="M -34 -62 Q 0 -118 34 -62" fill="none" stroke={LINE} strokeWidth={4} /></g>
      <WaterJar x={1400} y={BASE + 26} s={1.7} night={night} /><WaterJar x={1510} y={BASE + 36} s={1.3} night={night} />
      <ClothesLine x0={1560} x1={1890} y={520} foot={BASE + 6} frame={frame} s={0.84} items={[{k: "baba", c: t("#7d5a48", "#6c4836", "#46404a")}, {k: "towel", c: t("#e8dcc2", "#cfae84", "#6a6e80")}]} />
      <Banana x={1880} y={BASE + 10} s={1.05} frame={frame} />
      <Grass spec={spec} at={[[70, 862, 1.2], [700, 848, 0.9], [1320, 850, 1], [1660, 856, 1.1]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const TeaStall: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const bam = t("#b08a4c", "#957038", "#453a29");
  return (
    <g>
      <Country {...p} horizon={620} />
      <House x={880} w={260} h={120} wall={t("#dcc598", "#c0a070", "#554c44")} roof={t("#a5804f", "#8f683a", "#33292a")} thatch lit={lit(spec)} base={690} /><Palm x={1180} y={700} s={0.7} frame={frame} />
      <YardGround kind="earth" seed={spec.seed} y={BASE - 86} />
      <BanyanTree x={1600} y={BASE - 6} s={0.96} frame={frame} night={night} dusk={spec.time === "dusk"} />
      {/* thatched stall */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <Box x={64} y={440} w={480} h={350} fill={t("#a98652", "#8f683a", "#3b3024")} r={2} />
        {Array.from({length: 19}, (_, i) => <line key={i} x1={78 + i * 25} y1={442} x2={78 + i * 25} y2={788} stroke={LINE} strokeWidth={2.4} opacity={0.35} />)}
        <Box x={100} y={520} w={400} h={14} fill={bam} r={3} sw={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} stroke={LINE} strokeWidth={2.8}><rect x={112 + i * 64} y={458} width={44} height={60} rx={9} fill={t("#e3eeea", "#d8bd9a", "#5d6672")} /><path d={`M ${115 + i * 64} 482 h 38 v 26 q 0 7 -7 7 h -24 q -7 0 -7 -7 Z`} fill={t(["#d98a3a", "#c4543f", "#e6cf8a", "#7fa655", "#8a5a36", "#d98a3a"][i], "#a8703a", "#574a3c")} stroke="none" /><rect x={116 + i * 64} y={446} width={36} height={14} rx={3} fill={t("#b8443a", "#9a3830", "#4f3330")} /></g>)}
        {[40, 556].map((x) => <g key={x}><path d={`M ${x} ${BASE + 12} V 400`} stroke={LINE} strokeWidth={21} /><path d={`M ${x} ${BASE + 12} V 400`} stroke={bam} strokeWidth={13} /></g>)}
        <ThatchRoof x1={-30} x2={632} t1={90} t2={512} yt={236} yb={416} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={spec.seed} />
        {/* bananas hung for sale */}
        <g><path d="M 510 436 V 474" stroke={LINE} strokeWidth={4} />{[0, 1, 2].map((r) => [-1, 0, 1].map((d) => <path key={`${r}${d}`} d={`M ${510 + d * 9} ${474 + r * 26} q ${d * 26 + 6} 12 ${d * 22} 40 q ${-d * 8 - 10} -10 ${-d * 22 - 4} -38 Z`} fill={t("#e9c74c", "#cfa03c", "#6a5f3c")} stroke={LINE} strokeWidth={2.4} />))}</g>
        <Box x={196} y={556} w={210} h={62} fill={t("#7d5233", "#684026", "#3a2a20")} r={4} /><text x={301} y={599} textAnchor="middle" fontSize={34} fontWeight={800} fill="#f7ebc4" fontFamily={FONT}>{(spec.label ?? "CHÈ XANH").toUpperCase().slice(0, 10)}</text>
        <Table x={90} w={420} h={144} fill="#9a6a42" base={BASE + 26} />
        <TeaSet x={270} y={BASE - 136} s={1.05} thermos={spec.era !== "xua"} /><BasketOf x={430} y={BASE - 136} s={0.62} of="fruit" seed={spec.seed} />
        {spec.era === "xua" && <path d={`M 118 ${BASE - 136} q -14 -50 16 -62 h 34 q 30 12 16 62 Z`} fill={t("#8a4f30", "#74402a", "#3b2a22")} stroke={LINE} strokeWidth={3.4} />}
      </g>
      {/* the stall's own seats, in one line in front of the counter; left out when the people of the story bring theirs */}
      {!spec.seating && <>{[130, 300, 470].map((x) => <Stool key={x} x={x} y={BASE + 84} s={1.05} />)}<BambooBed x={1400} y={BASE + 46} w={400} s={0.92} /></>}
      {lit(spec) && <><Glow id={`${uid}gl`} x={300} y={560} r={380} opacity={0.44} /><OilLamp x={200} y={BASE - 136} s={0.8} frame={frame} id={`${uid}ol`} /></>}
      <Grass spec={spec} at={[[690, 848, 0.8], [1290, 850, 1], [1860, 858, 1.2]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/** One market stall; goods differ by kind. (x, y) = middle foot */
const Stall: React.FC<{x: number; y: number; s?: number; kind: "veg" | "fruit" | "fish" | "cloth" | "pots"; roof: string; thatch: boolean; seed: number}> = ({x, y, s = 1, kind, roof, thatch, seed}) => {
  const t = useTone();
  const wood = t("#8b6442", "#724b2c", "#392b22");
  const stripe = t("#f3ecdc", "#dcc09a", "#6d6d78");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={236} ry={12} fill="#1a120c" opacity={0.26} />
      <Box x={-190} y={-330} w={380} h={200} fill={t("#5e4632", "#4e3522", "#251d18")} sw={3} />
      {kind === "cloth" ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-176 + i * 72} -326 h 62 v ${128 + (i % 2) * 24} q -31 14 -62 0 Z`} fill={t(["#c8574a", "#5f86ab", "#e0b356", "#7fa262", "#b884a8"][i], ["#a8483a", "#6a6a80", "#b88c40", "#7a7a44", "#94687a"][i], ["#5a3538", "#364862", "#60533a", "#35493c", "#50404f"][i])} stroke={LINE} strokeWidth={3} />)
        : [0, 1, 2].map((i) => <g key={i}><path d={`M ${-120 + i * 120} -330 v 34`} stroke={LINE} strokeWidth={3} />{kind === "pots" ? <path d={`M ${-150 + i * 120} -296 h 60 q 6 44 -30 46 q -36 -2 -30 -46 Z`} fill={t("#a8623e", "#8d4c2e", "#46302a")} stroke={LINE} strokeWidth={3} /> : <path d={`M ${-120 + i * 120} -300 c 24 10 20 50 0 62 c -20 -12 -24 -52 0 -62 Z`} fill={t("#a5c86a", "#a3a050", "#3a6350")} stroke={LINE} strokeWidth={3} />}</g>)}
      <Box x={-200} y={-140} w={400} h={142} fill={wood} />{[-120, -40, 40, 120].map((dx) => <line key={dx} x1={dx} y1={-136} x2={dx} y2={0} stroke={LINE} strokeWidth={2.6} opacity={0.4} />)}
      <Box x={-216} y={-156} w={432} h={22} fill={t("#a77a50", "#8b5e38", "#483729")} r={4} />
      {kind === "cloth" ? [0, 1, 2, 3].map((i) => <g key={i}><Box x={-190 + i * 98} y={-196} w={84} h={40} fill={t(["#7f9fc0", "#d98a78", "#e6cf8a", "#8fb07a"][i], "#a87a5a", "#4c4a58")} sw={3} r={6} /><line x1={-186 + i * 98} y1={-176} x2={-110 + i * 98} y2={-176} stroke={LINE} strokeWidth={2.4} opacity={0.5} /></g>)
        : kind === "pots" ? [0, 1, 2, 3].map((i) => <path key={i} d={`M ${-178 + i * 98} -158 q -14 -44 14 -62 h 46 q 28 18 14 62 Z`} fill={t(["#8a4f30", "#b3734a", "#6a7f88", "#a8623e"][i], "#8d5636", "#44322b")} stroke={LINE} strokeWidth={3.2} />)
        : [-132, 0, 132].map((dx, i) => <BasketOf key={dx} x={dx} y={-150} s={0.84} of={kind} seed={seed + i} />)}
      {[-206, 206].map((px) => <Box key={px} x={px - 9} y={-392} w={18} h={394} fill={t("#a98652", "#8f683a", "#453828")} r={4} sw={3.4} />)}
      {thatch ? <ThatchRoof x1={-256} x2={256} t1={-176} t2={176} yt={-506} yb={-376} fill={t("#b48f56", "#9c733f", "#3e3427")} hi={t("#c8a566", "#b0834a", "#4a3f2f")} dark={t("#7d5c30", "#6a4724", "#261f17")} seed={seed} /> : (
        <g><path d="M -250 -376 L -196 -486 H 196 L 250 -376 Z" fill={roof} stroke={LINE} strokeWidth={4} />{[-2, -1, 0, 1, 2].filter((i) => i % 2 !== 0).map((i) => <path key={i} d={`M ${i * 100 - 50} -376 L ${i * 78 - 39} -486 H ${i * 78 + 39} L ${i * 100 + 50} -376 Z`} fill={stripe} stroke={LINE} strokeWidth={2.6} />)}{[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M ${i * 100 - 50} -378 v 18 q 50 38 100 0 v -18 Z`} fill={i % 2 ? stripe : roof} stroke={LINE} strokeWidth={3.2} />)}</g>
      )}
    </g>
  );
};

export const Market: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const leaf = useLeaf();
  const xua = spec.era === "xua";
  const kinds = ["veg", "fruit", "fish", "cloth", "pots"] as const;
  const o = Math.floor(rnd(spec.seed, "ko") * 5);
  const K = (i: number) => kinds[(i + o) % 5];
  const R = (i: number) => t(["#c8574a", "#4a7fa8", "#d9a441", "#5c935f"][(i + o) % 4], ["#a8483a", "#5a6478", "#b8842f", "#667038"][(i + o) % 4], ["#5a3035", "#2c4562", "#5f5030", "#2c4a3c"][(i + o) % 4]);
  return (
    <g>
      <Country {...p} horizon={610} />
      <Tree x={1120} y={690} s={0.95} frame={frame} leaf={leaf.a} /><Palm x={640} y={690} s={0.76} frame={frame} />
      <House x={730} w={250} h={116} wall={t("#e2cfa6", "#c8a878", "#504a42")} roof={t("#a9583e", "#8f452f", "#38282a")} lit={lit(spec)} base={682} />
      <YardGround kind={xua ? "earth" : "cement"} seed={spec.seed} y={BASE - 126} />
      <Stall x={730} y={742} s={0.5} kind={K(3)} roof={R(3)} thatch={xua} seed={spec.seed + 9} /><Stall x={1190} y={742} s={0.5} kind={K(4)} roof={R(2)} thatch={xua} seed={spec.seed + 13} />
      <Stall x={520} y={776} s={0.72} kind={K(2)} roof={R(1)} thatch={xua} seed={spec.seed + 5} /><Stall x={1420} y={776} s={0.72} kind={K(1)} roof={R(0)} thatch={xua} seed={spec.seed + 7} />
      <Stall x={196} y={BASE + 24} s={1.06} kind={K(0)} roof={R(0)} thatch={xua} seed={spec.seed} /><Stall x={1730} y={BASE + 24} s={1.06} kind={K(3)} roof={R(3)} thatch={xua} seed={spec.seed + 3} />
      <BasketOf x={500} y={BASE + 52} s={0.86} of="veg" seed={spec.seed} /><BasketOf x={600} y={BASE + 30} s={0.7} of="egg" /><BasketOf x={1400} y={BASE + 52} s={0.86} of="fruit" seed={spec.seed + 1} /><BasketOf x={1310} y={BASE + 28} s={0.7} of="fish" seed={spec.seed + 2} />
      {lit(spec) && <><Glow id={`${uid}m1`} x={196} y={560} r={360} opacity={0.42} /><Glow id={`${uid}m2`} x={1730} y={560} r={360} opacity={0.42} /></>}
    </g>
  );
};

/** Flame tree (phượng) in bloom. */
const FlameTree: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => {
  const t = useTone();
  return (
    <g>
      <Tree x={x} y={y} s={s} frame={frame} leaf={t("#5f9a4c", "#6d8540", "#20413a")} />
      <g transform={`translate(${x + Math.sin(frame / 48 + x) * 3.5 * s} ${y}) scale(${s})`}>
        {[[-124, -262], [-104, -292], [-84, -258], [-62, -286], [-76, -322], [-44, -338], [-38, -262], [-30, -306], [-12, -366], [-4, -330], [2, -286], [20, -356], [36, -324], [34, -262], [58, -290], [72, -318], [84, -262], [104, -290], [122, -264], [-14, -246], [-104, -232], [-60, -236], [62, -236], [98, -234]].map(([cx, cy], i) => <g key={i}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={cx} cy={cy - 6} rx={5} ry={7.4} fill={i % 2 ? t("#e4452f", "#cc3a26", "#6e2f33") : t("#f0643c", "#d9502e", "#7d3a39")} stroke={LINE} strokeWidth={1.1} transform={`rotate(${a} ${cx} ${cy})`} />)}<circle cx={cx} cy={cy} r={2.4} fill="#f6cf56" /></g>)}
      </g>
    </g>
  );
};

export const SchoolYard: SetFC = (p) => {
  const {spec, frame} = p;
  const t = useTone();
  const night = spec.time === "night";
  const xua = spec.era === "xua";
  const wave = Math.sin(frame / 10) * 8;
  const wall = t("#efd37c", "#cfa55c", "#635a44");
  const green = t("#3f7d62", "#3b6248", "#1f3d34");
  return (
    <g>
      <Country {...p} horizon={630} />
      <BambooGrove x={90} y={740} s={1.15} frame={frame} night={night} /><Areca x={1500} y={744} s={0.86} frame={frame} />
      <YardGround kind="brick" seed={spec.seed} y={BASE - 90} />
      <g strokeLinejoin="round">
        <ellipse cx={850} cy={766} rx={680} ry={14} fill="#1a120c" opacity={0.24} />
        <Box x={236} y={740} w={1228} h={28} fill={t("#b9b2a2", "#a08f7c", "#4b4a48")} r={2} />
        <Box x={260} y={420} w={1180} h={320} fill={wall} /><rect x={262} y={660} width={1176} height={78} fill={t("#c08a4c", "#a06c38", "#443a30")} opacity={0.6} /><rect x={262} y={422} width={1176} height={54} fill="#1d120a" opacity={0.22} />
        {[0, 1, 2, 3].map((i) => { const x = 292 + i * 292; return <g key={i}><Box x={x + 14} y={496} w={100} h={242} fill={green} r={2} sw={3.6} /><line x1={x + 64} y1={498} x2={x + 64} y2={738} stroke={LINE} strokeWidth={3.4} /><path d={`M ${x + 26} 516 h 28 v 70 h -28 Z M ${x + 74} 516 h 28 v 70 h -28 Z`} fill="none" stroke={LINE} strokeWidth={2.4} /><Box x={x + 148} y={506} w={112} h={112} fill={night ? "#1b2438" : t("#a9cbd6", "#b98a6a", "#1b2438")} r={2} sw={3.4} />{[1, 2, 3].map((k) => <line key={k} x1={x + 148 + k * 28} y1={506} x2={x + 148 + k * 28} y2={618} stroke={LINE} strokeWidth={4} />)}{[-1, 1].map((d) => <path key={d} d={`M ${x + 204 + d * 58} 504 l ${d * 26} 9 v 106 l ${-d * 26} 7 Z`} fill={green} stroke={LINE} strokeWidth={3} />)}</g>; })}
        {[268, 558, 850, 1142, 1432].map((x) => <Box key={x} x={x - 14} y={424} w={28} h={318} fill={t("#f7e6ae", "#dcb878", "#726850")} r={3} sw={3.4} />)}
        <TileRoof x1={196} x2={1504} t1={290} t2={1410} yt={262} yb={432} rows={7} fill={t("#b65c3f", "#9a452f", "#4a2f2b")} dark={t("#7f3524", "#6b2a1c", "#2c1c1b")} />
        <Box x={600} y={316} w={500} h={62} fill={t("#1f5c3e", "#1f4c34", "#16302a")} stroke="#f0d98c" sw={4} r={6} /><text x={850} y={359} textAnchor="middle" fontSize={34} fontWeight={800} fill="#f9e6a0" fontFamily={FONT}>{(spec.label ?? (xua ? "TRƯỜNG LÀNG" : "TRƯỜNG THCS XÃ")).toUpperCase().slice(0, 22)}</text>
      </g>
      <FlameTree x={1720} y={BASE + 4} s={1.55} frame={frame} />
      {!xua && (
        <g transform={`translate(1500 ${BASE + 12})`} strokeLinejoin="round">
          <Box x={-62} y={-26} w={124} h={28} fill={t("#b8b2a6", "#a08f7c", "#4b4a48")} /><Box x={-40} y={-50} w={80} h={26} fill={t("#ccc6ba", "#b3a28c", "#575654")} />
          <line x1={0} y1={-50} x2={0} y2={-620} stroke={LINE} strokeWidth={14} /><line x1={0} y1={-50} x2={0} y2={-620} stroke="#e6e2d8" strokeWidth={8} /><circle cx={0} cy={-624} r={9} fill="#e6c25c" stroke={LINE} strokeWidth={3} />
          <path d={`M 5 -612 Q 62 ${-624 + wave} 128 ${-606 - wave * 0.6} V ${-522 - wave * 0.6} Q 62 ${-538 + wave} 5 -526 Z`} fill={t("#d02c26", "#b2261f", "#6f2529")} stroke={LINE} strokeWidth={3.4} />
          <polygon points="66,-594 72,-577 90,-577 76,-566 81,-549 66,-559 51,-549 56,-566 42,-577 60,-577" fill="#f7d24c" />
        </g>
      )}
      {spec.era === "nay" || spec.era === "cu" ? <><Bicycle x={190} y={BASE + 30} s={0.96} /><Bicycle x={330} y={BASE + 46} s={0.96} c={t("#a8483a", "#8a3a2c", "#4a2c30")} /></> : <Stool x={220} y={BASE + 30} s={1.2} />}
      {/* fallen petals and a stone bench */}
      {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={1420 + rnd(spec.seed, `fx${i}`) * 480} cy={850 + rnd(spec.seed, `fy${i}`) * 150} rx={7} ry={4} fill={t("#e4452f", "#cc3a26", "#6e2f33")} stroke={LINE} strokeWidth={1.2} />)}
      <g strokeLinejoin="round"><Box x={1630} y={BASE + 4} w={34} h={62} fill={t("#a39d92", "#8c7c6a", "#434244")} /><Box x={1806} y={BASE + 4} w={34} h={62} fill={t("#a39d92", "#8c7c6a", "#434244")} /><Box x={1596} y={BASE - 20} w={280} h={28} fill={t("#c4beb2", "#aa9884", "#545356")} r={5} /></g>
    </g>
  );
};

/** Narrow brick lane of a northern village between old walls, gate at the end. */
export const BrickLane: SetFC = (p) => {
  const {spec, frame} = p;
  const t = useTone();
  const night = spec.time === "night";
  const wall = t("#d6bd8c", "#bd9660", "#4d463c");
  const brick = t("#b86c4d", "#9c5438", "#46322d");
  const Side: React.FC = () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* left wall in perspective: near edge x=-20, far edge x=690 */}
      <path d="M -40 330 L 690 560 V 742 L -40 930 Z" fill={wall} stroke={LINE} strokeWidth={5} />
      <path d="M -40 846 L 690 714 V 742 L -40 930 Z" fill={t("#8f8a62", "#7d6d42", "#2f3a30")} opacity={0.75} />
      {Array.from({length: 26}, (_, i) => { const k = rnd(spec.seed, `wx${i}`); const v = rnd(spec.seed, `wy${i}`); const x = k * 640; const top = 342 + x * 0.315; const h = 560 - x * 0.62; const sc = 1 - x / 1100; return <path key={i} d={`M ${x} ${top + h * (0.1 + v * 0.7)} l ${58 * sc} ${(v - 0.2) * 8 * sc} v ${22 * sc} l ${-58 * sc} ${-(v - 0.2) * 8 * sc} Z`} fill={brick} stroke={LINE} strokeWidth={2} opacity={0.8} />; })}
      <path d="M -40 296 L 696 548 V 572 L -40 344 Z" fill={t("#8f4a34", "#7a3b28", "#372624")} stroke={LINE} strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <Country {...p} horizon={620} />
      <BambooGrove x={760} y={720} s={0.8} frame={frame} night={night} /><Tree x={1180} y={720} s={0.85} frame={frame} leaf={useLeaf().a} />
      <YardGround kind="earth" seed={spec.seed} y={720} />
      <path d="M 846 720 L -220 1100 H 2140 L 1074 720 Z" fill={brick} stroke={LINE} strokeWidth={4} />
      {[742, 770, 806, 850, 904, 970, 1046].map((y) => <line key={y} x1={960 - (y - 640) * 2.8} y1={y} x2={960 + (y - 640) * 2.8} y2={y} stroke={LINE} strokeWidth={2.6} opacity={0.38} />)}
      {Array.from({length: 13}, (_, i) => <line key={i} x1={846 + i * 19} y1={720} x2={-220 + i * 196} y2={1100} stroke={LINE} strokeWidth={2.4} opacity={0.34} />)}
      <VillageGate x={960} y={748} s={0.6} />
      {/* roofs and trees behind the walls */}
      <Areca x={140} y={520} s={0.7} frame={frame} /><TileRoof x1={190} x2={680} t1={260} t2={610} yt={372} yb={500} fill={t("#b65c3f", "#9a452f", "#4a2f2b")} dark={t("#7f3524", "#6b2a1c", "#2c1c1b")} rows={6} />
      <Banana x={1700} y={520} s={0.95} frame={frame} /><TileRoof x1={1250} x2={1690} t1={1320} t2={1620} yt={380} yb={500} fill={t("#a9583e", "#8f452f", "#46302b")} dark={t("#6f3223", "#5e271a", "#291b1a")} rows={6} />
      <Side /><Mirror on><Side /></Mirror>
      {/* wooden side door on the right, bougainvillea over the left wall */}
      <path d="M 1560 520 L 1700 478 V 882 L 1560 846 Z" fill={t("#6f4630", "#5c361f", "#33251d")} stroke={LINE} strokeWidth={5} strokeLinejoin="round" /><path d="M 1630 500 V 864 M 1576 560 L 1616 550 V 660 L 1576 664 Z M 1644 540 L 1686 528 V 656 L 1644 660 Z" fill="none" stroke={LINE} strokeWidth={3} />
      {Array.from({length: 34}, (_, i) => { const k = rnd(spec.seed, `bx${i}`); const x = 60 + k * 400; const y = 340 + k * 128 + rnd(spec.seed, `by${i}`) * 110; return i < 15 ? <path key={i} d={`M ${x} ${y + 20} C ${x - 40} ${y + 14} ${x - 30} ${y - 26} ${x} ${y - 20} C ${x + 34} ${y - 28} ${x + 40} ${y + 14} ${x} ${y + 20} Z`} fill={i % 2 ? t("#5f9d4b", "#6a7f3e", "#234a3b") : t("#7ab45d", "#87954b", "#2d5a48")} stroke={LINE} strokeWidth={2.6} /> : <g key={i} fill={t("#e0568a", "#c84a66", "#6b3a58")} stroke={LINE} strokeWidth={1.8}><path d={`M ${x} ${y} l -12 -12 l 14 -8 Z M ${x} ${y} l 14 -12 l 4 16 Z M ${x} ${y} l -4 16 l -14 -10 Z`} /></g>; })}
      <FlowerPot x={1340} y={BASE + 20} s={0.9} c="#e8b93e" /><Broom x={1510} y={BASE + 26} s={0.9} />
      <BigJar x={490} y={BASE + 26} s={0.72} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

/** Row of old two-storey shop-houses of a small district town. */
export const OldTown: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const night = spec.time === "night";
  const walls = [["#ecd9a0", "#d0a868", "#5c5444"], ["#dfe0cc", "#c4aa88", "#4f5450"], ["#e7c79a", "#c99a62", "#584b3e"], ["#e9dcb4", "#cdab74", "#5a5346"], ["#d2dcd6", "#b9a48a", "#4a5255"]];
  const names = ["TẠP HÓA", "MAY ĐO", "THUỐC NAM", "SÁCH BÚT", "HÀNG XÉN"];
  const o = Math.floor(rnd(spec.seed, "no") * 5);
  const base = BASE - 50;
  const wood = t("#7a4e31", "#694029", "#33251d");
  const green = t("#4d7f68", "#4d6850", "#24423a");
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={560} color={t("#86ad86", "#6b6a50", "#17273b")} seed={spec.seed} k="h" />
      <Tree x={380} y={600} s={1} frame={frame} leaf={useLeaf().a} /><Tree x={1560} y={600} s={1} frame={frame} leaf={useLeaf().a} />
      <YardGround kind="earth" seed={spec.seed} y={base} />
      {Array.from({length: 5}, (_, i) => {
        const x = -20 + i * 392;
        const w = 392;
        const up = 250 + Math.floor(rnd(spec.seed, `u${i}`) * 3) * 26;
        const top = base - 260 - up + 60;
        const [a, b, c] = walls[(i + o) % 5];
        const sh = i % 2 ? green : wood;
        const glow = lit(spec) && rnd(spec.seed, `gl${i}`) > 0.3;
        return (
          <g key={i} strokeLinejoin="round">
            <Box x={x} y={top} w={w} h={base - top} fill={t(a, b, c)} r={0} />
            <path d={`M ${x + 6} ${top + 80} q 24 26 10 70 M ${x + w - 30} ${base - 300} q 20 30 4 64`} fill="none" stroke={LINE} strokeWidth={2.4} opacity={0.25} />
            {[0.28, 0.72].map((k) => <g key={k}><Box x={x + w * k - 38} y={top + 54} w={76} h={116} fill={glow ? "#ffd97f" : t("#56686e", "#5a4a44", "#232a36")} r={2} sw={3.4} /><line x1={x + w * k} y1={top + 54} x2={x + w * k} y2={top + 170} stroke={LINE} strokeWidth={4} />{[-1, 1].map((d) => <g key={d}><path d={`M ${x + w * k + d * 41} ${top + 52} l ${d * 30} 9 v 112 l ${-d * 30} 7 Z`} fill={sh} stroke={LINE} strokeWidth={3} />{[0.2, 0.4, 0.6, 0.8].map((v) => <line key={v} x1={x + w * k + d * 46} y1={top + 56 + 116 * v} x2={x + w * k + d * 66} y2={top + 60 + 112 * v} stroke={LINE} strokeWidth={2} opacity={0.5} />)}</g>)}</g>)}
            <TileRoof x1={x - 14} x2={x + w + 14} t1={x + 22} t2={x + w - 22} yt={top - 84} yb={top + 14} rows={4} fill={t(i % 2 ? "#b65c3f" : "#a4583f", "#96472f", "#48302b")} dark={t("#7f3524", "#6b2a1c", "#2c1c1b")} />
            {/* shop front: folding plank doors, counter inside */}
            <Box x={x + 26} y={base - 214} w={w - 52} h={214} fill={glow ? "#d99b45" : t("#3a271c", "#33201a", "#17120f")} r={2} />
            {[0, 1].map((d) => <g key={d}>{[0, 1].map((k) => <Box key={k} x={d ? x + w - 26 - (k + 1) * 46 : x + 26 + k * 46} y={base - 214} w={46} h={214} fill={wood} sw={3} r={1} />)}</g>)}
            <Box x={x + 128} y={base - 84} w={w - 256} h={84} fill={t("#8b6442", "#724b2c", "#443327")} sw={3} r={2} />
            {[0, 1, 2].map((k) => <rect key={k} x={x + 140 + k * 40} y={base - 116} width={30} height={32} rx={5} fill={t(["#c8574a", "#e0b356", "#7fa262"][k], "#b08048", "#5a5344")} stroke={LINE} strokeWidth={2.6} />)}
            {/* striped awning + sign */}
            <path d={`M ${x + 16} ${base - 232} L ${x + 2} ${base - 180} H ${x + w - 2} L ${x + w - 16} ${base - 232} Z`} fill={t(i % 2 ? "#5f86ab" : "#c8574a", i % 2 ? "#6a6a80" : "#a8483a", i % 2 ? "#33465e" : "#583438")} stroke={LINE} strokeWidth={3.8} />
            {[1, 3, 5].map((k) => <path key={k} d={`M ${x + 16 + ((w - 32) / 7) * k} ${base - 232} L ${x + 2 + ((w - 4) / 7) * k} ${base - 180} h ${(w - 4) / 7} L ${x + 16 + ((w - 32) / 7) * (k + 1)} ${base - 232} Z`} fill={t("#f3ecdc", "#dcc09a", "#6d6d78")} stroke={LINE} strokeWidth={2.4} />)}
            <Box x={x + 86} y={base - 292} w={w - 172} h={52} fill={i % 2 ? t("#7d3428", "#6a2a1f", "#3f2521") : t("#2d5a48", "#2c4a38", "#1d352e")} r={5} /><text x={x + w / 2} y={base - 255} textAnchor="middle" fontSize={32} fontWeight={800} fill="#f7e6b4" fontFamily={FONT}>{names[(i + o) % 5]}</text>
          </g>
        );
      })}
      <Box x={-60} y={base - 4} w={2040} h={34} fill={t("#b9b0a0", "#a08d78", "#4b4a4a")} r={0} />
      {Array.from({length: 26}, (_, i) => <line key={i} x1={i * 78 - 10} y1={base - 2} x2={i * 78 - 16} y2={base + 28} stroke={LINE} strokeWidth={2.4} opacity={0.4} />)}
      <path d="M -60 900 Q 960 880 1980 900 M -60 1000 Q 960 976 1980 1000" fill="none" stroke={LINE} strokeWidth={4} opacity={0.14} />
      {/* lamp post, bicycle, baskets */}
      <g strokeLinecap="round"><path d={`M 560 ${BASE + 10} V 300 Q 560 260 604 262`} fill="none" stroke={LINE} strokeWidth={17} /><path d={`M 560 ${BASE + 10} V 300 Q 560 260 604 262`} fill="none" stroke="#4d5a58" strokeWidth={9} /><path d="M 578 268 H 640 L 652 300 H 566 Z" fill="#3f4c4a" stroke={LINE} strokeWidth={3.6} strokeLinejoin="round" /><ellipse cx={609} cy={304} rx={24} ry={12} fill={night || spec.time === "dusk" ? "#fff0a6" : "#e5e0cf"} stroke={LINE} strokeWidth={3} />{lit(spec) && <Glow id={`${uid}lp`} x={609} y={330} r={380} opacity={0.42} />}</g>
      <Bicycle x={1480} y={BASE + 30} s={1.05} basket /><BasketOf x={210} y={BASE + 40} s={0.95} of="fruit" seed={spec.seed} /><BasketOf x={350} y={BASE + 48} s={0.85} of="veg" seed={spec.seed} /><Stool x={90} y={BASE + 40} />
    </g>
  );
};

/* ═════════════ the other places ═════════════ */

/** Country grave: grassy earth mound with a small stone, incense bowl and flowers. */
const Mound: React.FC<{x: number; y: number; s: number; frame: number; incense?: boolean; old?: boolean; k: number}> = ({x, y, s, frame, incense, old, k}) => {
  const t = useTone();
  const st = t(["#b9b8b0", "#c4beb0", "#a9aca6"][k % 3], "#9d8c7c", "#50545c");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={168} ry={15} fill="#15100b" opacity={0.26} />
      {old ? null : <path d="M -150 6 L -140 -22 H 140 L 150 6 Z" fill={t("#c2bba9", "#a48f7a", "#4d4e52")} stroke={LINE} strokeWidth={4} />}
      <path d={old ? "M -150 4 Q -128 -82 -20 -96 Q 96 -94 150 4 Z" : "M -122 -22 Q -100 -84 0 -92 Q 100 -84 122 -22 Z"} fill={t("#8a6b48", "#765436", "#30281f")} stroke={LINE} strokeWidth={4} />
      <path d={old ? "M -138 -18 q 10 -34 28 -12 q 8 -46 34 -16 q 14 -44 36 -12 q 16 -36 36 -2 q 20 -26 34 10 q 22 -20 36 14 q 18 -12 32 18 Q 100 -30 40 -46 Q -40 -62 -138 -18 Z" : "M -112 -40 q 14 -30 30 -10 q 12 -30 30 -8 l -10 14 Z M 112 -40 q -14 -30 -30 -10 q -12 -30 -30 -8 l 10 14 Z"} fill={t("#7fa350", "#787c3c", "#233a2d")} stroke={LINE} strokeWidth={2.8} />
      <path d="M -46 -36 V -152 Q -46 -196 0 -200 Q 46 -196 46 -152 V -36 Z" fill={st} stroke={LINE} strokeWidth={4.4} />
      <path d="M -33 -46 V -148 Q -33 -182 0 -185 Q 33 -182 33 -148 V -46" fill="none" stroke={LINE} strokeWidth={2.4} opacity={0.5} />
      <path d="M -18 -142 H 18 M -22 -118 H 22 M -14 -94 H 14" stroke={LINE} strokeWidth={5} opacity={0.75} />
      <path d="M 24 -196 l -8 26 l 10 14 M -44 -64 l 14 8" fill="none" stroke={LINE} strokeWidth={2.4} opacity={0.6} />
      <Box x={-62} y={-42} w={124} h={26} fill={st} r={3} />
      {incense && <><IncenseBowl x={0} y={-40} frame={frame} s={0.62} /><g>{[-46, 46].map((dx) => <g key={dx}><path d={`M ${dx} -42 q -4 -24 -12 -38 M ${dx} -42 q 2 -24 12 -36`} fill="none" stroke={t("#5c8a45", "#626f38", "#284438")} strokeWidth={4} /><circle cx={dx - 12} cy={-82} r={9} fill={t("#f0c93e", "#d8a83a", "#6b6040")} stroke={LINE} strokeWidth={2.4} /><circle cx={dx + 12} cy={-80} r={9} fill={t("#f0c93e", "#d8a83a", "#6b6040")} stroke={LINE} strokeWidth={2.4} /></g>)}</g></>}
    </g>
  );
};

export const Graveyard: SetFC = (p) => {
  const {spec, frame} = p;
  const t = useTone();
  const night = spec.time === "night";
  const old = spec.era === "xua";
  const at: [number, number, number][] = [[150, 676, 0.42], [420, 668, 0.38], [700, 664, 0.36], [1010, 668, 0.36], [1300, 670, 0.4], [1590, 680, 0.44], [290, 764, 0.68], [1450, 772, 0.72], [90, 858, 0.98], [1700, 876, 1.06]];
  return (
    <g>
      <Country {...p} horizon={600} land={t("#8fae58", "#878a43", "#20352a")} />
      <BambooGrove x={560} y={650} s={0.62} frame={frame} night={night} />
      <path d="M -60 716 Q 500 690 1000 706 T 1980 712 V 1140 H -60 Z" fill={t("#7f9f4c", "#777a39", "#1c3026")} />
      <path d="M 900 640 C 960 700 820 760 760 830 C 690 910 560 990 480 1100 H 1440 C 1390 990 1240 910 1160 830 C 1090 760 960 700 960 640 Z" fill={t("#bf9a6b", "#a37950", "#382e26")} stroke={LINE} strokeWidth={3} />
      {at.map(([x, y, s], i) => <Mound key={i} x={x} y={y} s={s} k={i} frame={frame} old={old || i % 3 === 1} incense={i > 5} />)}
      <Tree x={1840} y={748} s={1.2} frame={frame} leaf={t("#4a7a45", "#5a7038", "#17302c")} /><Bush x={1230} y={770} s={0.6} fill={t("#5f9a4c", "#6d8540", "#20413a")} /><Bush x={480} y={790} s={0.7} fill={t("#558c45", "#647a3a", "#1d3b33")} />
      <Grass spec={spec} at={[[260, 850, 1.2], [420, 900, 1], [540, 860, 1.1], [1330, 850, 1], [1480, 900, 1.2], [1860, 930, 1.2], [230, 980, 1.4], [1620, 1000, 1.4]]} />
      <Fireflies spec={spec} frame={frame} />
    </g>
  );
};

export const Beach: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const foam = Math.sin(frame / 40) * 10;
  const basket = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="#1a120c" opacity={0.26} />
      <path d="M -150 -78 C -140 -14 -84 6 0 6 C 84 6 140 -14 150 -78 Z" fill={t("#8b5e38", "#754a2a", "#392c22")} stroke={LINE} strokeWidth={4.4} />
      <path d="M -128 -34 Q 0 6 128 -34 M -100 -10 L -124 -72 M -50 2 L -62 -64 M 0 6 V -62 M 50 2 L 62 -64 M 100 -10 L 124 -72" fill="none" stroke={LINE} strokeWidth={2.6} opacity={0.5} />
      <ellipse cx={0} cy={-78} rx={150} ry={24} fill={t("#4a3020", "#3d2718", "#1f1814")} stroke={LINE} strokeWidth={4.4} /><ellipse cx={0} cy={-78} rx={150} ry={24} fill="none" stroke={t("#c99a58", "#ab7a40", "#54452f")} strokeWidth={3} />
      <path d="M -40 -82 L 170 -168" stroke={LINE} strokeWidth={12} /><path d="M -40 -82 L 170 -168" stroke={t("#b98a56", "#9b6f40", "#4b3c2d")} strokeWidth={6} />
    </g>
  );
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <path d="M 1180 548 Q 1330 452 1470 486 Q 1600 420 1760 480 Q 1880 460 1980 500 V 560 H 1180 Z" fill={t("#7fa79a", "#7a5f6c", "#142338")} />
      <WaterSheet y0={546} y1={800} frame={frame} seed={spec.seed} id={`${uid}w`} />
      {[[420, 604, 0.36], [1090, 584, 0.26]].map(([x, y, s], i) => <Sampan key={x} x={x + ((frame * 0.12 * (i + 1)) % 90)} y={y} s={s} frame={frame} canopy flip={i > 0} />)}
      <path d={`M -60 ${776 + foam} Q 160 ${744 + foam} 400 ${770 + foam} T 860 ${766 + foam} T 1340 ${772 + foam} T 1980 ${762 + foam} V 1140 H -60 Z`} fill={t("#f6fbfa", "#f7d9b8", "#7c8ba4")} opacity={0.85} />
      <path d={`M -60 ${794 + foam * 0.6} Q 160 ${762 + foam * 0.6} 400 ${788 + foam * 0.6} T 860 ${784 + foam * 0.6} T 1340 ${790 + foam * 0.6} T 1980 ${780 + foam * 0.6} V 1140 H -60 Z`} fill={t("#cdb07a", "#ab8258", "#3c372f")} />
      <path d="M -60 830 Q 300 806 760 822 T 1980 818 V 1140 H -60 Z" fill={t("#ecd49c", "#cda06a", "#4d4537")} />
      {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${rnd(spec.seed, `sx${i}`) * 1900} ${860 + rnd(spec.seed, `sy${i}`) * 200} q 16 -7 34 0`} fill="none" stroke={t("#b9965a", "#96693c", "#2c271f")} strokeWidth={3} strokeLinecap="round" opacity={0.6} />)}
      <Palm x={110} y={850} s={1.34} frame={frame} /><Palm x={300} y={824} s={0.96} frame={frame} /><Palm x={1830} y={846} s={1.24} frame={frame} />
      {basket(1530, 876, 0.96)}{basket(1310, 838, 0.6)}
      <g strokeLinejoin="round"><path d="M 380 902 q 14 -30 30 0 q -14 10 -30 0 Z M 470 960 q 10 -20 22 0 q -10 8 -22 0 Z" fill={t("#f2b8a2", "#d9957a", "#6a5a5c")} stroke={LINE} strokeWidth={2.8} /><path d="M 1700 960 l 8 -18 l 8 18 l 20 0 l -15 12 l 6 19 l -19 -11 l -18 11 l 6 -19 l -15 -12 Z" fill={t("#e88a4c", "#cc7038", "#6a4838")} stroke={LINE} strokeWidth={2.8} /></g>
      <Grass spec={spec} at={[[60, 868, 1.1], [220, 846, 0.9], [1880, 866, 1.1]]} />
    </g>
  );
};

export const Cellar: SetFC = ({spec, frame, uid}) => {
  const wood = "#6b4a30";
  return (
    <g strokeLinejoin="round">
      <rect x={-60} y={-60} width={2040} height={BASE + 60} fill="#43342a" />
      {Array.from({length: 11}, (_, r) => Array.from({length: 14}, (_, i) => { const kx = rnd(spec.seed, `c${r}${i}`); return <rect key={`${r}-${i}`} x={i * 146 - 60 + (r % 2) * 70 + 4} y={r * 76 - 6} width={136 - kx * 16} height={68} rx={18} fill={kx > 0.6 ? "#58463a" : kx > 0.3 ? "#4d3c31" : "#51413a"} stroke="#1d1511" strokeWidth={4} />; }))}
      <rect x={-60} y={BASE} width={2040} height={320} fill="#5a4534" /><rect x={-60} y={BASE} width={2040} height={26} fill="#120c08" opacity={0.35} />
      {Array.from({length: 10}, (_, i) => <ellipse key={i} cx={100 + i * 200} cy={BASE + 60 + rnd(spec.seed, `fl${i}`) * 160} rx={90} ry={11} fill="#1d1511" opacity={0.2} />)}
      {/* wooden steps up to the trapdoor, on the right */}
      <path d="M 1560 -40 H 1880 V 60 H 1560 Z" fill={spec.time === "day" ? "#d9c79a" : "#1c2236"} stroke={LINE} strokeWidth={5} />
      {spec.time === "day" && <path d="M 1560 60 H 1880 L 1760 860 H 1240 Z" fill="#ffeab8" opacity={0.08} />}
      <path d="M 1500 842 L 1640 20 M 1720 842 L 1830 20" stroke={LINE} strokeWidth={30} /><path d="M 1500 842 L 1640 20 M 1720 842 L 1830 20" stroke={wood} strokeWidth={20} />
      {Array.from({length: 9}, (_, i) => <Box key={i} x={1502 + i * 15.5} y={760 - i * 88} w={222 - i * 3.4} h={22} fill="#825b3b" r={3} />)}
      {[300, 1060].map((x) => <Box key={x} x={x - 22} y={-20} w={44} h={BASE + 20} fill={wood} />)}<Box x={-60} y={96} w={1580} h={42} fill={wood} r={2} />
      {/* shelf of jars */}
      {[330, 470].map((y, r) => <g key={y}><Box x={420} y={y} w={500} h={18} fill="#7d5a3b" r={3} />{[0, 1, 2, 3, 4, 5].map((i) => { const x = 462 + i * 82; return (i + r) % 3 ? <g key={i} stroke={LINE} strokeWidth={3}><path d={`M ${x - 22} ${y} q -12 -34 4 -56 h 36 q 16 22 4 56 Z`} fill={["#8a5a3c", "#9a7a52", "#6c7568"][i % 3]} /><rect x={x - 17} y={y - 68} width={34} height={14} rx={4} fill="#b38a58" /></g> : <Box key={i} x={x - 28} y={y - 44} w={56} h={44} fill="#96704a" r={2} sw={3} />; })}</g>)}
      <HungString x={210} y={138} of="garlic" s={1.05} /><HungString x={1180} y={138} of="corn" s={1.05} />
      <BigJar x={96} y={BASE + 24} s={1.08} /><BigJar x={236} y={BASE + 40} s={0.8} />
      {/* rice sacks */}
      {[[1270, 0, 1], [1400, 6, 1.06], [1336, -104, 0.86]].map(([x, dy, s], i) => <g key={i} transform={`translate(${x} ${BASE + 18 + dy}) scale(${s})`}><path d="M -66 0 C -84 -50 -70 -110 -30 -126 L -38 -152 Q 0 -136 38 -152 L 30 -126 C 70 -110 84 -50 66 0 Z" fill={["#b79c72", "#a98d63", "#c1a67c"][i]} stroke={LINE} strokeWidth={4} /><path d="M -31 -126 Q 0 -114 31 -126" fill="none" stroke="#5a3f28" strokeWidth={6} /><path d="M -44 -30 Q -40 -80 -20 -104 M 42 -26 Q 40 -70 24 -100" fill="none" stroke={LINE} strokeWidth={2.4} opacity={0.4} /></g>)}
      <Box x={420} y={BASE - 66} w={150} h={86} fill="#8a6440" /><path d={`M 420 ${BASE - 38} h 150 M 420 ${BASE - 10} h 150`} stroke={LINE} strokeWidth={3} opacity={0.5} />
      <OilLamp x={494} y={BASE - 66} s={1} frame={frame} id={`${uid}ol`} />
      <rect x={-60} y={-60} width={2040} height={1200} fill="#0d0806" opacity={0.36} />
      <Glow id={`${uid}g`} x={494} y={BASE - 140} r={760} opacity={0.42} />
    </g>
  );
};

/** One tall, narrow town house of today. */
const TubeHouse: React.FC<{x: number; w: number; base: number; floors: number; seed: number; k: number; night: boolean; sign?: string}> = ({x, w, base, floors, seed, k, night, sign}) => {
  const t = useTone();
  const wall = t(["#e8d8ac", "#cfdcd6", "#e6c6a8", "#d8d4e0", "#dfe3c8"][k % 5], ["#cba878", "#b9a48c", "#c8946c", "#b39a94", "#bda87c"][k % 5], ["#4c4a44", "#434b50", "#4e453e", "#45454f", "#474b42"][k % 5]);
  const trim = t("#f6efdf", "#dcc09a", "#6a6d78");
  const fh = 158;
  const gh = 214;
  const top = base - gh - fh * (floors - 1);
  const pane = (i: number) => (night && rnd(seed, `p${k}${i}`) > 0.4 ? "#ffd97f" : t("#a9cbd6", "#c98f68", "#1b2438"));
  return (
    <g strokeLinejoin="round">
      <Box x={x} y={top} w={w} h={base - top} fill={wall} r={0} /><Box x={x - 8} y={top - 16} w={w + 16} h={26} fill={trim} r={3} />
      {Array.from({length: floors - 1}, (_, i) => {
        const y = top + i * fh;
        return (
          <g key={i}>
            <Box x={x + w * 0.2} y={y + 24} w={w * 0.6} h={104} fill={pane(i)} r={2} sw={3.4} /><path d={`M ${x + w / 2} ${y + 24} v 104 M ${x + w * 0.2} ${y + 56} h ${w * 0.6}`} stroke={LINE} strokeWidth={3.6} />
            <Box x={x - 2} y={y + fh - 22} w={w + 4} h={18} fill={trim} r={2} sw={3.4} />
            <path d={`M ${x + 10} ${y + fh - 66} H ${x + w - 10}`} stroke={LINE} strokeWidth={6} />{Array.from({length: Math.floor((w - 20) / 20)}, (_, j) => <line key={j} x1={x + 16 + j * 20} y1={y + fh - 66} x2={x + 16 + j * 20} y2={y + fh - 22} stroke={LINE} strokeWidth={3} />)}
            {(i + k) % 2 === 0 && <path d={`M ${x + w - 58} ${y + fh - 66} q -16 -30 6 -34 q 16 -18 28 4 q 20 6 6 30 Z`} fill={t("#5f9d4b", "#6a7f3e", "#234a3b")} stroke={LINE} strokeWidth={2.6} />}
          </g>
        );
      })}
      {sign ? (
        <g><Box x={x + 16} y={base - 172} w={w - 32} h={172} fill={night ? "#d99b45" : t("#4a3a30", "#3f2d22", "#1a1614")} r={2} /><Box x={x + 30} y={base - 70} w={w - 60} h={70} fill={t("#a87a50", "#8b5e38", "#4a392b")} r={2} sw={3} /><path d={`M ${x + 40} ${base - 116} h ${w - 80}`} stroke={LINE} strokeWidth={6} /><Box x={x + 6} y={base - 212} w={w - 12} h={46} fill={t(k % 2 ? "#2f6f9f" : "#b83a30", k % 2 ? "#3a5a74" : "#983026", k % 2 ? "#25405a" : "#5a2a28")} r={4} /><text x={x + w / 2} y={base - 179} textAnchor="middle" fontSize={27} fontWeight={800} fill="#fff" fontFamily={FONT}>{sign}</text></g>
      ) : (
        <g><Box x={x + 16} y={base - 186} w={w - 32} h={186} fill={t("#8fa0a8", "#857468", "#3a424c")} r={2} />{Array.from({length: 9}, (_, j) => <line key={j} x1={x + 16} y1={base - 168 + j * 20} x2={x + w - 16} y2={base - 168 + j * 20} stroke={LINE} strokeWidth={2.4} opacity={0.5} />)}</g>
      )}
    </g>
  );
};

export const CityStreet: SetFC = (p) => {
  const {spec, frame, uid} = p;
  const t = useTone();
  const leaf = useLeaf();
  const night = spec.time === "night";
  const base = BASE - 46;
  const far = t("#a9bccb", "#a07a78", "#1a2338");
  const signs = ["PHỞ", "CÀ PHÊ", "TẠP HÓA", "NHÀ THUỐC"];
  const o = Math.floor(rnd(spec.seed, "so") * 4);
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      {Array.from({length: 13}, (_, i) => { const h = 260 + rnd(spec.seed, `fh${i}`) * 250; return <g key={i}><rect x={i * 156 - 40} y={base - 200 - h} width={150} height={h + 200} fill={far} />{Array.from({length: 8}, (_, j) => <rect key={j} x={i * 156 - 18 + (j % 3) * 42} y={base - 176 - h + Math.floor(j / 3) * 46} width={22} height={24} fill={night ? (rnd(spec.seed, `fw${i}${j}`) > 0.5 ? "#e6c46e" : "#111a2c") : "#fff"} opacity={night ? 0.7 : 0.35} />)}</g>; })}
      <TubeHouse x={-30} w={236} base={base} floors={4} seed={spec.seed} k={0 + o} night={night} sign={signs[o]} /><TubeHouse x={206} w={210} base={base} floors={3} seed={spec.seed} k={1 + o} night={night} />
      <TubeHouse x={416} w={226} base={base} floors={4} seed={spec.seed} k={2 + o} night={night} sign={signs[(o + 1) % 4]} />
      <TubeHouse x={1284} w={226} base={base} floors={3} seed={spec.seed} k={3 + o} night={night} sign={signs[(o + 2) % 4]} /><TubeHouse x={1510} w={206} base={base} floors={4} seed={spec.seed} k={4 + o} night={night} /><TubeHouse x={1716} w={240} base={base} floors={3} seed={spec.seed} k={5 + o} night={night} sign={signs[(o + 3) % 4]} />
      {/* the villa with the iron gate in the middle */}
      <g strokeLinejoin="round">
        <Box x={716} y={300} w={494} h={base - 300} fill={t("#eadfc2", "#cda97a", "#4d4a46")} r={2} /><TileRoof x1={680} x2={1246} t1={770} t2={1156} yt={196} yb={308} rows={5} fill={t("#b0503a", "#93402b", "#46302b")} dark={t("#7a3021", "#66271a", "#2a1b1a")} />
        {[770, 910, 1050].map((x, i) => <g key={x}><Box x={x} y={352} w={106} h={128} fill={night && i !== 1 ? "#ffd97f" : t("#a9cbd6", "#c98f68", "#1b2438")} r={2} /><path d={`M ${x + 53} 352 v 128 M ${x} 394 h 106`} stroke={LINE} strokeWidth={4} /></g>)}
        <Box x={640} y={base - 210} w={116} h={210} fill={t("#d2c3a0", "#b39468", "#47443f")} r={2} /><Box x={1170} y={base - 210} w={116} h={210} fill={t("#d2c3a0", "#b39468", "#47443f")} r={2} />
        {[744, 1146].map((x) => <g key={x}><Box x={x} y={base - 280} w={46} h={280} fill={t("#b9a884", "#9c8058", "#403d39")} r={3} /><path d={`M ${x - 8} ${base - 280} L ${x + 23} ${base - 312} L ${x + 54} ${base - 280} Z`} fill={t("#a89570", "#8b704a", "#383531")} stroke={LINE} strokeWidth={4} />{lit(spec) && <><circle cx={x + 23} cy={base - 322} r={14} fill="#fff0a6" stroke={LINE} strokeWidth={3} /><Glow id={`${uid}g${x}`} x={x + 23} y={base - 322} r={170} opacity={0.45} /></>}</g>)}
        <g stroke={t("#39433f", "#352f2c", "#151a1c")} strokeWidth={9} strokeLinecap="round" fill="none">{Array.from({length: 12}, (_, i) => <path key={i} d={`M ${806 + i * 28} ${base - 6} V ${base - 214 - Math.sin(((i % 6) / 5) * Math.PI) * 30} l 0 -14`} />)}<path d={`M 792 ${base - 40} H 1144 M 792 ${base - 178} H 1144 M 968 ${base - 6} V ${base - 226}`} /></g>
      </g>
      <Tree x={690} y={base + 6} s={0.92} frame={frame} leaf={leaf.a} /><Tree x={1250} y={base + 6} s={0.92} frame={frame} leaf={leaf.b} />
      {/* pavement, kerb, road */}
      <Box x={-60} y={base - 4} w={2040} h={56} fill={t("#cfc6b4", "#b0987c", "#494a52")} r={0} />{Array.from({length: 28}, (_, i) => <line key={i} x1={i * 74 - 20} y1={base - 2} x2={i * 74 - 34} y2={base + 50} stroke={LINE} strokeWidth={2.2} opacity={0.32} />)}
      <Box x={-60} y={base + 50} w={2040} h={14} fill={t("#a59d8f", "#8a7763", "#35363d")} r={0} sw={3} /><rect x={-60} y={base + 64} width={2040} height={320} fill={t("#8b8b90", "#77695f", "#2a2c35")} />
      <path d="M -60 1004 H 1980" stroke="#f2ead2" strokeWidth={10} strokeDasharray="130 90" opacity={0.6} />
      <g strokeLinecap="round"><path d={`M 1300 ${base + 30} V 210 Q 1300 170 1238 168`} fill="none" stroke={LINE} strokeWidth={17} /><path d={`M 1300 ${base + 30} V 210 Q 1300 170 1238 168`} fill="none" stroke={t("#8d979b", "#85776a", "#434a54")} strokeWidth={9} /><path d="M 1196 160 h 50 v 18 q -26 14 -50 0 Z" fill={lit(spec) ? "#fff0a6" : "#dfe3e2"} stroke={LINE} strokeWidth={3.4} />{lit(spec) && <Glow id={`${uid}sl`} x={1220} y={200} r={360} opacity={0.36} />}</g>
      <Stool x={90} y={base + 62} c={t("#3f7fc0", "#44688a", "#28445f")} /><Stool x={1640} y={base + 62} c={t("#c8483c", "#a83a2e", "#5c2f30")} />
    </g>
  );
};

export const Stairs: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const [wall, low] = pick(spec.seed, "w", [["#d6cab0", "#7f9c92"], ["#d2c6b2", "#9c8468"], ["#cdcdbd", "#7d93a0"]]);
  const wood = t("#8f6039", "#7a4c2a", "#46332a");
  const hi = t("#b07e50", "#95643a", "#574134");
  const N = 13;
  const sx = (i: number) => 420 + i * 88;
  const sy = (i: number) => BASE - 46 - i * 54;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Room wall={wall} low={low} floor="#a98c70" tiles /><Beam c={t("#8a6242", "#74502f", "#463428")} />
      <Window x={150} y={190} w={190} h={230} time={spec.time} frame={frame} />
      {/* panelled side under the steps, then treads with a runner edge */}
      <path d={`M ${sx(0)} ${BASE} ${Array.from({length: N}, (_, i) => `L ${sx(i)} ${sy(i)} L ${sx(i + 1)} ${sy(i)}`).join(" ")} V ${BASE} Z`} fill={wood} stroke={LINE} strokeWidth={5} />
      <path d={`M ${sx(0) + 90} ${BASE - 6} L ${sx(N) - 6} ${sy(N - 1) + 92} V ${BASE - 6} Z`} fill={t("#7c5030", "#694022", "#3a2a22")} stroke={LINE} strokeWidth={3.4} />
      <Box x={1300} y={BASE - 260} w={170} h={258} fill={hi} r={3} /><Box x={1320} y={BASE - 240} w={130} h={96} fill="none" sw={2.6} /><Box x={1320} y={BASE - 124} w={130} h={104} fill="none" sw={2.6} /><circle cx={1318} cy={BASE - 134} r={7} fill="#d8b25a" stroke={LINE} strokeWidth={2.6} />
      {Array.from({length: N}, (_, i) => <Box key={i} x={sx(i) - 12} y={sy(i) - 6} w={106} h={16} fill={hi} r={4} sw={3.4} />)}
      {Array.from({length: N}, (_, i) => <g key={i}><path d={`M ${sx(i) + 44} ${sy(i) - 8} V ${sy(i) - 158}`} stroke={LINE} strokeWidth={14} /><path d={`M ${sx(i) + 44} ${sy(i) - 8} V ${sy(i) - 158}`} stroke={hi} strokeWidth={7} /><circle cx={sx(i) + 44} cy={sy(i) - 84} r={9} fill={hi} stroke={LINE} strokeWidth={3} /></g>)}
      <path d={`M ${sx(0) + 6} ${sy(0) - 138} L ${sx(N) + 30} ${sy(N) - 134}`} stroke={LINE} strokeWidth={28} /><path d={`M ${sx(0) + 6} ${sy(0) - 138} L ${sx(N) + 30} ${sy(N) - 134}`} stroke={wood} strokeWidth={18} />
      <Box x={sx(0) - 34} y={sy(0) - 190} w={36} h={238} fill={wood} r={4} /><circle cx={sx(0) - 16} cy={sy(0) - 204} r={22} fill={hi} stroke={LINE} strokeWidth={4.4} />
      <Door x={1660} w={190} h={470} fill={wood} />
      <WallFrame x={560} y={220} kind="landscape" w={170} h={112} /><WallFrame x={800} y={150} kind="family" w={136} h={96} />
      <Plant x={300} s={0.95} base={BASE + 20} />
      <Clock x={410} y={210} r={34} frame={frame} /><HangLamp x={960} y={84} frame={frame} id={`${uid}l`} on={lit(spec)} />
    </g>
  );
};

export const Hallway: SetFC = ({spec, frame, uid}) => {
  const t = useTone();
  const [wall, low] = pick(spec.seed, "w", [["#d2c8b0", "#7f9c92"], ["#cfc3a8", "#8e7658"], ["#c9cdc0", "#75909a"]]);
  const wood = t("#8a5a38", "#744629", "#43312a");
  return (
    <g>
      <Room wall={wall} low={low} floor="#a78a70" tiles /><Beam c={t("#8a6242", "#74502f", "#463428")} />
      {[250, 1450].map((x) => <Door key={x} x={x} fill={wood} />)}
      {/* the passage goes on in the middle */}
      <Box x={820} y={250} w={280} h={BASE - 250} fill={wood} r={2} /><rect x={840} y={270} width={240} height={BASE - 270} fill={spec.time === "night" ? "#15131a" : t("#b8a98c", "#94724e", "#15131a")} stroke={LINE} strokeWidth={4} />
      <path d={`M 840 270 L 906 350 V 740 L 840 ${BASE} Z M 1080 270 L 1014 350 V 740 L 1080 ${BASE} Z`} fill="#1a120c" opacity={0.2} /><path d={`M 840 ${BASE} L 906 740 H 1014 L 1080 ${BASE} Z`} fill={t("#8c7058", "#74543c", "#211c20")} stroke={LINE} strokeWidth={3} /><Box x={916} y={400} w={88} h={150} fill={spec.time === "night" ? "#17234a" : t("#a9d8ee", "#e08a52", "#17234a")} sw={3.4} r={2} /><path d="M 960 400 v 150 M 916 470 h 88" stroke={LINE} strokeWidth={4} />
      <WallFrame x={680} y={230} kind="landscape" w={170} h={112} /><WallFrame x={1270} y={226} kind="photo" w={96} h={116} />
      <Calendar x={610} y={400} day={dayOf(spec)} s={0.9} /><Clock x={1350} y={430} r={36} frame={frame} />
      <Buffet x={1170} w={220} h={150} y={BASE + 6} /><FlowerPot x={1280} y={BASE - 158} s={0.66} />
      <Box x={540} y={BASE - 96} w={180} h={18} fill={wood} r={3} /><path d={`M 556 ${BASE - 78} v 84 M 704 ${BASE - 78} v 84`} stroke={LINE} strokeWidth={14} />
      <Plant x={130} s={1.1} base={BASE + 24} /><Plant x={1800} s={1.1} base={BASE + 24} />
      <HangLamp x={600} y={84} frame={frame} id={`${uid}l`} on={lit(spec)} /><HangLamp x={1320} y={84} frame={frame} id={`${uid}l2`} on={lit(spec)} />
    </g>
  );
};
