/** The sets. Each draws a 1920×1080 empty place; people are drawn on top, standing at DRAWN_FEET. */
import React from "react";
import {BambooGrove, Banana, BASE, Box, Bush, Calendar, Candle, Clock, Door, Glow, GrassTuft, Ground, HangLamp, Haystack, Hills, House, IncenseBowl, LINE, Palm, Path, Plant, Room, Shirt, Sky, Smoke, Table, Tree, Wardrobe, Window, pick, rnd} from "./kit";
import type {DrawnSpec, SetKind} from "./types";

export type SetProps = {spec: DrawnSpec; frame: number; uid: string};
type SetFC = React.FC<SetProps>;

const lampOn = (s: DrawnSpec) => s.time !== "day";
const dayOf = (s: DrawnSpec) => 1 + Math.floor(rnd(s.seed, "day") * 28);

/** Altar table with fruit, candles and incense; `bowls` bowls in a row; `portraits` frames (1 or 2). */
export const Altar: React.FC<{x: number; w?: number; frame: number; uid: string; bowls?: number; portraits?: number}> = ({x, w = 560, frame, uid, bowls = 1, portraits = 1}) => {
  const cx = x + w / 2;
  const frameXs = portraits >= 2 ? [cx - 86, cx + 86] : [cx];
  return (
  <g>
    <Box x={cx - 210} y={482} w={420} h={22} fill="#6b3a22" />
    {frameXs.map((fx, idx) => (
      <g key={idx}>
        <Box x={fx - 62} y={330} w={124} h={152} fill="#caa24e" />
        <Box x={fx - 46} y={346} w={92} h={120} fill="#d9d2c0" sw={3} />
        <circle cx={fx} cy={386} r={24} fill="#8f8677" />
        <Path d={`M ${fx - 36} 464 Q ${fx} 398 ${fx + 36} 464 Z`} fill="#8f8677" sw={0} />
      </g>
    ))}
    <Box x={x} y={BASE - 250} w={w} h={36} fill="#8c2f24" />
    <Box x={x + 20} y={BASE - 214} w={w - 40} h={100} fill="#74261e" />
    <Box x={x + 30} y={BASE - 114} w={26} h={118} fill="#5c1f18" />
    <Box x={x + w - 56} y={BASE - 114} w={26} h={118} fill="#5c1f18" />
    {/* ornate carved golden scrollwork & central lotus emblem on altar apron */}
    <Path d={`M ${x + 36} ${BASE - 198} H ${x + w - 36} V ${BASE - 130} H ${x + 36} Z`} stroke="#d8b25a" sw={3} opacity={0.75} />
    <Path d={`M ${cx - 90} ${BASE - 196} h 180 v 62 h -180 Z`} stroke="#e6c368" sw={4} />
    <circle cx={cx} cy={BASE - 165} r={18} fill="none" stroke="#e6c368" strokeWidth={3} />
    <circle cx={cx} cy={BASE - 165} r={6} fill="#e6c368" />
    {/* flanking ceramic flower vases with yellow chrysanthemums */}
    {[x + 18, x + w - 18].map((vx) => (
      <g key={vx} transform={`translate(${vx} ${BASE - 250})`}>
        <Path d="M -12 0 Q -18 -24 -10 -44 L -14 -56 H 14 L 10 -44 Q 18 -24 12 0 Z" fill="#e6e1d3" sw={2.6} />
        <path d="M -12 -24 Q 0 -18 12 -24" fill="none" stroke="#4a6fa5" strokeWidth={2.5} />
        <line x1={0} y1={-56} x2={-10} y2={-86} stroke="#4b7a3d" strokeWidth={3} />
        <line x1={0} y1={-56} x2={10} y2={-84} stroke="#4b7a3d" strokeWidth={3} />
        <circle cx={-10} cy={-88} r={9} fill="#eab308" stroke={LINE} strokeWidth={2} />
        <circle cx={10} cy={-86} r={8.5} fill="#facc15" stroke={LINE} strokeWidth={2} />
        <circle cx={0} cy={-96} r={9} fill="#f59e0b" stroke={LINE} strokeWidth={2} />
      </g>
    ))}
    <Candle x={x + 56} y={BASE - 250} frame={frame} id={`${uid}c1`} />
    <Candle x={x + w - 56} y={BASE - 250} frame={frame} id={`${uid}c2`} />
    {Array.from({length: bowls}, (_, i) => {
      const gap = bowls > 1 ? (w - 220) / (bowls - 1) : 0;
      const bx = bowls > 1 ? x + 110 + i * gap : cx;
      return <IncenseBowl key={i} x={bx} y={BASE - 250} frame={frame} s={bowls > 4 ? 0.72 : 1} />;
    })}
    {bowls === 1 && [x + 140, x + w - 140].map((fx) => (
      <g key={fx} fill="#e5a53a" stroke={LINE} strokeWidth={3}>
        <circle cx={fx - 16} cy={BASE - 266} r={17} />
        <circle cx={fx + 16} cy={BASE - 266} r={17} fill="#7fa84a" />
        <circle cx={fx} cy={BASE - 292} r={17} />
      </g>
    ))}
  </g>
  );
};

const MainRoom: SetFC = ({spec, frame, uid}) => {
  const modern = spec.era === "nay";
  const [wall, low] = pick(spec.seed, "wall", modern ? [["#c9bd9a", "#2f5d5c"], ["#d4c7ad", "#5a6b7d"], ["#cdbfa5", "#7d4b43"]] : [["#bda982", "#4f6a52"], ["#b59d78", "#6a4a38"], ["#c2ae86", "#476b6b"]]);
  const flip = rnd(spec.seed, "flip") > 0.5;
  return (
    <g>
      <Room wall={wall} low={low} floor="#7c5d49" tiles />
      <Window x={flip ? 150 : 1540} y={180} time={spec.time} frame={frame} curtain="#e4dccb" />
      <Clock x={flip ? 1330 : 590} y={200} frame={frame} />
      <Calendar x={flip ? 560 : 1360} y={220} day={dayOf(spec)} />
      {/* sofa (modern) or long wooden bench */}
      <g transform={`translate(${flip ? 1330 : 130} 0)`}>
        {modern ? (
          <g>
            <Box x={0} y={BASE - 230} w={420} h={140} fill="#7d5560" r={22} />
            <Box x={-34} y={BASE - 150} w={64} h={140} fill="#6b4650" r={18} />
            <Box x={390} y={BASE - 150} w={64} h={140} fill="#6b4650" r={18} />
            <Box x={18} y={BASE - 108} w={384} h={90} fill="#8d626d" r={14} />
            <Box x={290} y={BASE - 178} w={86} h={66} fill="#cfa85c" r={12} />
          </g>
        ) : (
          <g>
            <Box x={0} y={BASE - 250} w={440} h={26} fill="#6e4a30" />
            {[20, 110, 200, 290, 380].map((dx) => <Box key={dx} x={dx} y={BASE - 226} w={26} h={110} fill="#7a5436" />)}
            <Box x={-14} y={BASE - 116} w={468} h={34} fill="#8a603e" />
            {[6, 408].map((dx) => <Box key={dx} x={dx} y={BASE - 82} w={26} h={88} fill="#6e4a30" />)}
          </g>
        )}
      </g>
      {modern ? (
        <g transform={`translate(${flip ? 180 : 1180} 0)`}>
          <Box x={0} y={BASE - 560} w={290} h={560} fill="#6d4a33" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <Box x={14} y={BASE - 540 + r * 134} w={262} h={110} fill="#3d2a20" sw={3} />
              {Array.from({length: 9}, (_, i) => <Box key={i} x={22 + i * 27} y={BASE - 530 + r * 134 + rnd(spec.seed, `bk${r}${i}`) * 26} w={20} h={96 - rnd(spec.seed, `bk${r}${i}`) * 26} fill={pick(spec.seed, `bc${r}${i}`, ["#b4563f", "#4e7a8c", "#c9a14a", "#648a52", "#d8cdb4"])} sw={2} r={2} />)}
            </g>
          ))}
        </g>
      ) : (
        <Wardrobe x={flip ? 230 : 1210} />
      )}
      <Table x={flip ? 620 : 640} w={250} h={96} />
      {/* framed Vietnamese ink landscape painting on back wall (below hanging lamp) + classic thermos & ceramic teapot on table */}
      <g transform={`translate(960 220)`}>
        <Box x={-120} y={0} w={240} h={150} fill="#5c3a22" r={4} />
        <Box x={-106} y={14} w={212} h={122} fill="#e8dfc8" sw={2.5} r={2} />
        <path d="M -98 122 Q -46 54 0 92 Q 48 42 98 122 Z" fill="#5e7868" opacity={0.75} />
        <circle cx={58} cy={44} r={14} fill="#d48c46" opacity={0.75} />
      </g>
      <g transform={`translate(${flip ? 700 : 720} ${BASE - 114})`}>
        <Box x={-14} y={-54} w={28} h={54} fill="#a83b32" r={6} sw={3} />
        <Box x={-10} y={-64} w={20} h={12} fill="#d9cbb2" r={3} sw={2.5} />
        <ellipse cx={52} cy={-16} rx={20} ry={15} fill="#8f5438" stroke={LINE} strokeWidth={3} />
        <Box x={84} y={-16} w={16} h={16} fill="#efe9dc" r={3} sw={2.5} />
      </g>
      <Plant x={flip ? 1840 : 1790} />
      <HangLamp x={960} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const OldRoom: SetFC = ({spec, frame, uid}) => {
  const flip = rnd(spec.seed, "flip") > 0.5;
  return (
    <g>
      <Room wall={pick(spec.seed, "w", ["#6f5439", "#665040", "#755a3c"])} floor="#80664c" planks />
      {/* exposed rustic ceiling timber rafters */}
      <Box x={-40} y={0} w={2000} h={36} fill="#46311f" />
      {[340, 960, 1580].map((rx) => <Box key={rx} x={rx - 14} y={34} w={28} h={BASE - 34} fill="#523a25" sw={3} />)}
      <Window x={flip ? 230 : 1450} y={230} w={220} h={240} time={spec.time} frame={frame} />
      <Shirt x={flip ? 1560 : 380} y={170} s={1.1} />
      {/* hanging bamboo winnowing basket (mẹt tre) + woven hat */}
      <g transform={`translate(${flip ? 1140 : 780} 250)`}>
        <circle cx={0} cy={0} r={54} fill="#c8a86b" stroke={LINE} strokeWidth={3.5} />
        <circle cx={0} cy={0} r={44} fill="none" stroke="#9a7a42" strokeWidth={2.5} />
        {[-32, -16, 0, 16, 32].map((o) => <line key={o} x1={o} y1={-40} x2={o} y2={40} stroke="#8f703a" strokeWidth={1.6} opacity={0.55} />)}
      </g>
      <Path d={`M ${flip ? 1270 : 640} 190 l 66 52 h -132 Z`} fill="#d9bd7a" />
      <Clock x={flip ? 680 : 1240} y={220} r={38} frame={frame} />
      <Wardrobe x={flip ? 1580 : 90} w={230} h={500} fill="#5c3a26" />
      <g transform={`translate(${flip ? 140 : 1260} 0)`}>
        <Box x={0} y={BASE - 128} w={470} h={30} fill="#9a744c" />
        {[16, 436].map((dx) => <Box key={dx} x={dx} y={BASE - 98} w={22} h={104} fill="#79583a" />)}
        <Path d={`M 60 ${BASE - 128} q 10 -46 46 -46 q 38 0 46 46 Z`} fill="#d8d0bd" />
      </g>
      {/* woven sedge floor mat (chiếu cói) */}
      <Path d={`M 680 ${BASE + 92} L 760 ${BASE + 16} L 1160 ${BASE + 16} L 1240 ${BASE + 92} Z`} fill="#c8ab72" sw={3} />
      <path d={`M 728 ${BASE + 52} H 1192 M 706 ${BASE + 74} H 1214`} stroke="#9e824c" strokeWidth={2.4} opacity={0.65} />
      <Box x={flip ? 780 : 760} y={BASE - 70} w={70} h={76} fill="#7d8b64" r={22} />
      <HangLamp x={flip ? 1060 : 860} y={130} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const AltarRoom: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall={pick(spec.seed, "w", ["#6d5a41", "#5f4d3b", "#6a5544"])} low="#33231c" floor="#6e4f3d" tiles />
    {/* ornate red-gold horizontal plaque (hoành phi) */}
    <Box x={640} y={34} w={640} h={62} fill="#7a2b20" />
    <Box x={652} y={44} w={616} h={42} fill="none" stroke="#e2bd62" sw={3} />
    {[700, 860, 1020, 1160].map((x) => <line key={x} x1={x} y1={65} x2={x + 64} y2={65} stroke="#e2bd62" strokeWidth={8} strokeLinecap="round" />)}
    {/* flanking vertical red-gold parallel couplets (câu đối đỏ) */}
    {[542, 1326].map((cx) => (
      <g key={cx}>
        <Box x={cx} y={150} w={52} h={420} fill="#7a261d" />
        <Box x={cx + 8} y={160} w={36} h={400} fill="none" stroke="#e2bd62" sw={2.4} />
        {[200, 260, 320, 380, 440, 500].map((cy) => (
          <path key={cy} d={`M ${cx + 18} ${cy} h 16 M ${cx + 26} ${cy - 8} v 18`} stroke="#e8c86a" strokeWidth={3.5} strokeLinecap="round" />
        ))}
      </g>
    ))}
    {/* hanging red ceremonial lanterns flanking the altar */}
    {[480, 1440].map((lx, idx) => (
      <g key={lx}>
        <line x1={lx} y1={0} x2={lx} y2={92} stroke={LINE} strokeWidth={3} />
        <ellipse cx={lx} cy={126} rx={26} ry={34} fill="#b82e24" stroke={LINE} strokeWidth={3.5} />
        <rect x={lx - 14} y={90} width={28} height={8} fill="#d8b25a" stroke={LINE} strokeWidth={2.2} />
        <rect x={lx - 14} y={156} width={28} height={8} fill="#d8b25a" stroke={LINE} strokeWidth={2.2} />
        <line x1={lx} y1={164} x2={lx} y2={198} stroke="#d8b25a" strokeWidth={4} />
        {lampOn(spec) && <Glow id={`${uid}al${idx}`} x={lx} y={126} r={140} color="#ffaa4c" opacity={0.34} />}
      </g>
    ))}
    <Altar x={620} w={680} frame={frame} uid={uid} bowls={3} portraits={spec.portraits} />
    <Wardrobe x={90} w={230} h={540} fill="#69301f" />
    <Window x={1560} y={190} w={210} h={330} time={spec.time} frame={frame} curtain="#d8d2c4" />
    <Calendar x={390} y={170} day={dayOf(spec)} />
    <Clock x={1440} y={240} r={38} frame={frame} />
    <Plant x={1850} />
    <HangLamp x={460} y={20} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
  </g>
);

const Bedroom: SetFC = ({spec, frame, uid}) => {
  const flip = rnd(spec.seed, "flip") > 0.5;
  const old = spec.era !== "nay";
  return (
    <g>
      <Room wall={old ? "#7a6247" : pick(spec.seed, "w", ["#9fb0a0", "#a9a7b4", "#c0ab94"])} low={old ? undefined : "#3d5a54"} floor="#7a604d" planks={old} tiles={!old} />
      <Window x={flip ? 330 : 1350} y={190} time={spec.time} frame={frame} curtain="#ddd5c2" />
      <Shirt x={flip ? 1600 : 330} y={180} fill={old ? "#6a4632" : "#5c6f86"} />
      <Clock x={flip ? 1250 : 700} y={190} r={36} frame={frame} />
      <Calendar x={flip ? 1050 : 920} y={210} day={dayOf(spec)} s={0.85} />
      <Wardrobe x={flip ? 1600 : 70} w={220} h={470} />
      {!spec.noBed && (
        <g transform={`translate(${flip ? 180 : 1180} 0)`}>
          {/* tall mosquito-net wooden posts + tied-back translucent mosquito net (mùng ngủ) */}
          <Box x={6} y={BASE - 440} w={18} h={200} fill="#5e3d26" sw={3} />
          <Box x={526} y={BASE - 440} w={18} h={280} fill="#5e3d26" sw={3} />
          <line x1={6} y1={BASE - 436} x2={544} y2={BASE - 436} stroke="#5e3d26" strokeWidth={10} />
          <Path d={`M 20 ${BASE - 430} Q 275 ${BASE - 390} 530 ${BASE - 430} L 530 ${BASE - 170} Q 470 ${BASE - 250} 480 ${BASE - 360} Q 275 ${BASE - 340} 70 ${BASE - 360} Q 80 ${BASE - 250} 20 ${BASE - 170} Z`} fill="#ece8dc" opacity={0.38} sw={2.5} />
          <Box x={0} y={BASE - 250} w={34} h={256} fill="#6e4a30" />
          <Box x={520} y={BASE - 170} w={30} h={176} fill="#6e4a30" />
          <Box x={26} y={BASE - 128} w={500} h={62} fill={old ? "#b98f5e" : "#dfe3e8"} />
          <Box x={40} y={BASE - 170} w={120} h={46} fill="#f2efe6" r={20} />
          <Box x={200} y={BASE - 146} w={330} h={76} fill={pick(spec.seed, "bl", ["#6d86a8", "#a7625a", "#7a8f66"])} r={14} />
          {/* quilt fold stitch lines */}
          <path d={`M 225 ${BASE - 140} v 64 M 310 ${BASE - 140} v 64 M 395 ${BASE - 140} v 64 M 475 ${BASE - 140} v 64`} stroke="rgba(255,255,255,0.16)" strokeWidth={2.5} />
        </g>
      )}
      <Table x={flip ? 1000 : 780} w={150} h={110} />
      <Candle x={flip ? 1075 : 855} y={BASE - 128} frame={frame} id={`${uid}c`} />
      <HangLamp x={960} y={120} frame={frame} id={`${uid}l`} on={spec.time === "dusk"} />
    </g>
  );
};

const Kitchen: SetFC = ({spec, frame, uid}) => {
  const modern = spec.era === "nay";
  return (
    <g>
      <Room wall={modern ? "#cfc8b4" : "#6b5340"} floor={modern ? "#8d8378" : "#79604a"} planks={!modern} tiles={modern} />
      {modern ? (
        <g>
          <g stroke={LINE} strokeWidth={2} opacity={0.25}>
            {Array.from({length: 6}, (_, r) => <line key={r} x1={180} y1={310 + r * 46} x2={1240} y2={310 + r * 46} />)}
            {Array.from({length: 22}, (_, i) => <line key={i} x1={180 + i * 50} y1={310} x2={180 + i * 50} y2={BASE - 240} />)}
          </g>
          <Box x={180} y={BASE - 240} w={1060} h={34} fill="#dcd8cc" />
          <Box x={190} y={BASE - 206} w={1040} h={212} fill="#8b9096" />
          {[0, 1, 2, 3].map((i) => <Box key={i} x={206 + i * 258} y={BASE - 188} w={236} h={176} fill="#9aa0a6" />)}
          <Box x={330} y={BASE - 300} w={150} h={62} fill="#4d5560" r={14} />
          <Smoke x={380} y={BASE - 306} frame={frame} />
          <Smoke x={430} y={BASE - 306} frame={frame} phase={2} />
          <Box x={960} y={BASE - 280} w={170} h={40} fill="#b9c0c8" />
          <Door x={1440} w={230} h={540} open />
        </g>
      ) : (
        <g>
          <Window x={1430} y={230} w={220} h={220} time={spec.time} frame={frame} bars />
          <Box x={260} y={BASE - 120} w={520} h={126} fill="#8a5a44" />
          {[380, 640].map((x, i) => (
            <g key={x}>
              <Glow id={`${uid}f${i}`} x={x} y={BASE - 60} r={150} color="#ff9a3c" opacity={0.55} />
              <Path d={`M ${x - 56} ${BASE - 20} v -50 q 56 -34 112 0 v 50 Z`} fill="#1c100b" />
              <path d={`M ${x - 24} ${BASE - 22} q 8 -${42 + 10 * Math.sin(frame / 4 + i)} 24 -14 q 18 -34 26 14 Z`} fill="#ff9d2e" />
              <Path d={`M ${x - 74} ${BASE - 120} q 0 -86 74 -86 q 74 0 74 86 Z`} fill="#33302e" />
              <Smoke x={x} y={BASE - 212} frame={frame} phase={i * 2} />
            </g>
          ))}
          {[1000, 1090, 1180].map((x, i) => <Path key={x} d={`M ${x} 330 q -${30 + i * 4} 50 0 96 q ${30 + i * 4} -46 0 -96 M ${x} 330 v -50`} fill="#8f8578" />)}
          <Box x={940} y={BASE - 150} w={150} h={156} fill="#9c6b48" r={52} />
          <Door x={1720} w={170} h={480} />
        </g>
      )}
      <Clock x={900} y={170} r={36} frame={frame} />
      <HangLamp x={700} y={90} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const Hallway: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall={pick(spec.seed, "w", ["#b3ab98", "#a89c86", "#9fa69c"])} low="#3e5a5a" floor="#6f655c" tiles />
    <Door x={260} />
    <Door x={850} open={spec.time === "night"} />
    <Door x={1440} />
    <Clock x={1230} y={190} r={36} frame={frame} />
    <Calendar x={650} y={250} day={dayOf(spec)} />
    <Plant x={1800} s={0.9} />
    <HangLamp x={640} y={80} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
  </g>
);

const Stairs: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#8b8271" low="#34504f" floor="#68594e" tiles />
    <g>
      {Array.from({length: 12}, (_, i) => <Box key={i} x={330 + i * 94} y={BASE - 52 - i * 56} w={108} h={52 + i * 56} fill={i % 2 ? "#77573d" : "#82603f"} r={2} />)}
      {Array.from({length: 7}, (_, i) => <line key={i} x1={384 + i * 188} y1={BASE - 60 - i * 112} x2={384 + i * 188} y2={BASE - 220 - i * 112} stroke={LINE} strokeWidth={8} />)}
      <line x1={350} y1={BASE - 214} x2={1580} y2={BASE - 946} stroke={LINE} strokeWidth={16} />
    </g>
    <Door x={1620} w={200} h={420} />
    <Clock x={250} y={220} r={38} frame={frame} />
    <HangLamp x={520} y={100} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
  </g>
);

const Cellar: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#241a16" floor="#3a2b20" />
    {Array.from({length: 60}, (_, i) => <ellipse key={i} cx={rnd(spec.seed, `sx${i}`) * 1920} cy={rnd(spec.seed, `sy${i}`) * 780} rx={16 + rnd(spec.seed, `sr${i}`) * 34} ry={10 + rnd(spec.seed, `sr${i}`) * 16} fill="#35261e" />)}
    {[260, 960, 1660].map((x) => <Box key={x} x={x - 22} y={-20} w={44} h={BASE + 20} fill="#4a3322" />)}
    <Box x={-60} y={96} w={2040} h={40} fill="#4a3322" />
    <Box x={560} y={360} w={420} h={18} fill="#5c4029" />
    {[600, 690, 780, 870].map((x) => <Box key={x} x={x} y={286} w={56} h={74} fill="#8e7a5e" r={18} />)}
    {[[1280, 120], [1400, 150], [1340, 250]].map(([x, h], i) => <Path key={i} d={`M ${x - 76} ${BASE} q -14 -${h} 76 -${h + 20} q 90 20 76 ${h + 20} Z`} fill="#9b8765" />)}
    <Box x={150} y={BASE - 190} w={150} h={196} fill="#6e4a30" r={44} />
    <Candle x={460} y={BASE} frame={frame} id={`${uid}c`} />
    <Glow id={`${uid}g`} x={460} y={700} r={620} opacity={0.22} />
  </g>
);

const Hospital: SetFC = ({spec, frame}) => (
  <g>
    <Room wall="#dde5e2" low="#9fbdb8" floor="#a9b2b3" tiles />
    <Door x={250} fill="#8fa8b8" />
    <Door x={1450} fill="#8fa8b8" />
    <Box x={780} y={150} w={360} h={90} fill="#b8322c" />
    <text x={960} y={213} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff" fontFamily="Be Vietnam Pro, sans-serif">{(spec.label || "CẤP CỨU").slice(0, 12).toUpperCase()}</text>
    <g>
      <Box x={730} y={BASE - 130} w={470} h={42} fill="#f4f6f5" />
      <Box x={744} y={BASE - 168} w={116} h={40} fill="#fff" r={18} />
      {[770, 1160].map((x) => <g key={x}><line x1={x} y1={BASE - 88} x2={x} y2={BASE - 24} stroke={LINE} strokeWidth={8} /><circle cx={x} cy={BASE - 6} r={18} fill="#454c52" stroke={LINE} strokeWidth={4} /></g>)}
    </g>
    <Clock x={620} y={190} r={40} frame={frame} />
  </g>
);

const Cafe: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#a98a63" low="#6b4b36" floor="#84685a" tiles />
    <Box x={560} y={90} w={800} h={100} fill="#2f5d4f" />
    <text x={960} y={160} textAnchor="middle" fontSize={56} fontWeight={800} fill="#f6e7bf" fontFamily="Be Vietnam Pro, sans-serif">{(spec.label || "QUÁN NƯỚC").slice(0, 20).toUpperCase()}</text>
    {[310, 400].map((y) => (
      <g key={y}>
        <Box x={620} y={y} w={680} h={16} fill="#6b4630" />
        {Array.from({length: 9}, (_, i) => <Box key={i} x={645 + i * 72} y={y - 62} w={38} h={62} fill={pick(spec.seed, `b${y}${i}`, ["#7aa36a", "#c78a45", "#a24c43", "#d9d2bd"])} r={10} sw={3} />)}
      </g>
    ))}
    <Window x={140} y={240} w={270} h={280} time={spec.time} frame={frame} bars={false} />
    {[190, 1450].map((x) => (
      <g key={x}>
        <Table x={x} w={270} h={130} fill="#8b5e3c" />
        {[x - 70, x + 285].map((sx) => <Box key={sx} x={sx} y={BASE - 74} w={58} h={80} fill="#3f6fb0" />)}
        <Box x={x + 100} y={BASE - 196} w={52} h={50} fill="#d9d2bd" r={14} />
      </g>
    ))}
    <HangLamp x={430} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    <HangLamp x={1500} frame={frame} id={`${uid}l2`} on={lampOn(spec)} />
  </g>
);

const Office: SetFC = ({spec, frame}) => (
  <g>
    <Room wall="#d6d0bd" low="#6f8296" floor="#8f857a" tiles />
    {spec.plain ? (
      <g>
        {/* a wall of binders and filing cabinets instead of the blackboard */}
        {[0, 1].map((r) => (
          <g key={r}>
            <Box x={600} y={300 + r * 130} w={720} h={18} fill="#8b5e3c" />
            {Array.from({length: 15}, (_, i) => <Box key={i} x={616 + i * 46} y={214 + r * 130 + ((i * 7 + r * 3) % 4) * 5} w={38} h={86 - ((i * 7 + r * 3) % 4) * 5} fill={["#3f6f8f", "#9a4b3c", "#c9a24b", "#5c7f5a", "#6a6f7c"][(i * 3 + r) % 5]} sw={3} r={3} />)}
          </g>
        ))}
        {[760, 960].map((x) => (
          <g key={x}>
            <Box x={x} y={BASE - 250} w={180} h={256} fill="#9aa1a8" />
            {[0, 1, 2].map((r) => <g key={r}><Box x={x + 12} y={BASE - 238 + r * 80} w={156} h={70} fill="#b3b9bf" sw={3} /><Box x={x + 68} y={BASE - 210 + r * 80} w={44} h={10} fill="#5b626a" sw={2} /></g>)}
          </g>
        ))}
      </g>
    ) : (
      <g>
        <Box x={560} y={170} w={800} h={360} fill="#2d5446" />
        <Box x={540} y={526} w={840} h={20} fill="#8b5e3c" />
        {[240, 300, 360].map((y, i) => <path key={y} d={`M 640 ${y} q 90 -14 180 0 t 180 0 t ${130 - i * 40} 0`} fill="none" stroke="#e9f0ea" strokeWidth={5} opacity={0.7} />)}
      </g>
    )}
    <Window x={140} y={220} time={spec.time} frame={frame} />
    <Window x={1550} y={220} time={spec.time} frame={frame} />
    {[120, 1520].map((x) => <g key={x}><Table x={x} w={290} h={120} fill="#a77a4e" /><Box x={x + 90} y={BASE - 168} w={104} h={30} fill="#e9e4d4" /></g>)}
    <Clock x={960} y={90} r={38} frame={frame} />
  </g>
);

/** Rubber / pine rows converging to the horizon, with the road between them. */
const Rows: React.FC<{frame: number; time: string; leaf: string}> = ({time, leaf}) => (
  <g>
    {[-1, 1].map((side) =>
      Array.from({length: 11}, (_, i) => {
        const k = Math.pow(0.82, 10 - i);
        const x = 960 + side * (150 + 900 * k);
        const base = 560 + 340 * k;
        return (
          <g key={`${side}${i}`}>
            <Box x={x - 20 * k} y={base - 640 * k} w={40 * k} h={640 * k} fill={time === "night" ? "#4d5260" : "#cfc8b2"} sw={3} r={4} />
            <ellipse cx={x} cy={base - 640 * k} rx={170 * k} ry={74 * k} fill={leaf} stroke={LINE} strokeWidth={3} />
          </g>
        );
      }),
    )}
  </g>
);

const leafOf = (t: string) => (t === "night" ? "#1f3340" : t === "dusk" ? "#b9822f" : "#9cb53f");

const ForestRoad: SetFC = ({spec, frame, uid}) => (
  <g>
    <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
    <Ground y={560} fill={spec.time === "night" ? "#1d1b22" : "#8c5238"} />
    <path d="M 915 560 L 1005 560 L 1760 1090 L 160 1090 Z" fill={spec.time === "night" ? "#23252d" : "#55565c"} stroke={LINE} strokeWidth={4} />
    {Array.from({length: 7}, (_, i) => {
      const k = (((i + (frame % 60) / 60) / 7) ** 2);
      return <rect key={i} x={960 - 12 * k - 1} y={565 + 510 * k} width={24 * k + 2} height={80 * k + 3} fill="#e9e5d2" />;
    })}
    <Rows frame={frame} time={spec.time} leaf={leafOf(spec.time)} />
  </g>
);

const VillageRoad: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {/* distant daytime birds gliding softly */}
      {!night && [0, 1, 2].map((i) => {
        const bx = ((320 + i * 74 + frame * 0.65) % 2100) - 90;
        const by = 180 + i * 24 + Math.sin(frame / 18 + i) * 6;
        return <path key={i} d={`M ${bx - 12} ${by + 3} Q ${bx - 6} ${by - 5} ${bx} ${by} Q ${bx + 6} ${by - 5} ${bx + 12} ${by + 3}`} fill="none" stroke="rgba(45,45,55,0.55)" strokeWidth={2.5} strokeLinecap="round" />;
      })}
      <Hills y={585} color={night ? "#17243a" : "#7da878"} seed={spec.seed} k="h" />
      <Ground y={626} fill={night ? "#1c2d28" : "#7f9c4e"} />
      {/* lush village bamboo groves & distant neighboring cottages for authentic countryside depth */}
      <BambooGrove x={340} y={665} s={0.82} frame={frame} night={night} />
      <BambooGrove x={1560} y={670} s={0.86} frame={frame} night={night} />
      <House x={200} w={210} h={108} wall={night ? "#433f3b" : "#cbb890"} roof={night ? "#2d2326" : "#8c5c3e"} thatch lit={night} base={672} oneWindow />
      <House x={1440} w={220} h={112} wall={night ? "#45413d" : "#d0c19d"} roof={night ? "#2f2428" : "#96503a"} thatch={spec.era === "xua"} lit={night} base={676} oneWindow />
      {[120, 560, 1340, 1810].map((x, i) => (i % 2 === spec.seed % 2 ? <Palm key={x} x={x} y={695} s={0.88} frame={frame} /> : <Tree key={x} x={x} y={705} s={0.78 + rnd(spec.seed, `t${i}`) * 0.28} frame={frame} leaf={night ? "#1e3b34" : "#4e8a45"} />))}
      {/* central village house + golden haystack with leaning cartwheel + brick village well (giếng làng) */}
      <Haystack x={1210} y={704} s={0.78} night={night} />
      {/* old wooden ox-cart wheel leaning beside haystack */}
      <g transform="translate(1258 684) scale(0.75)">
        <circle cx={0} cy={0} r={30} fill="none" stroke={night ? "#3d2c1e" : "#6e4c2e"} strokeWidth={6} />
        <circle cx={0} cy={0} r={6} fill={night ? "#3d2c1e" : "#6e4c2e"} />
        {[0, 45, 90, 135].map((a) => <line key={a} x1={Math.cos(a * Math.PI / 180) * -28} y1={Math.sin(a * Math.PI / 180) * -28} x2={Math.cos(a * Math.PI / 180) * 28} y2={Math.sin(a * Math.PI / 180) * 28} stroke={night ? "#3d2c1e" : "#6e4c2e"} strokeWidth={3.5} />)}
      </g>
      {/* classic brick village well (giếng làng) with small tiled shelter roof on the left yard */}
      <g transform="translate(690 704) scale(0.85)">
        <Box x={-48} y={-52} w={96} h={52} fill={night ? "#4a3e38" : "#9c6d56"} r={4} sw={3} />
        <line x1={-46} y1={-34} x2={46} y2={-34} stroke={LINE} strokeWidth={2} opacity={0.45} />
        <line x1={-46} y1={-16} x2={46} y2={-16} stroke={LINE} strokeWidth={2} opacity={0.45} />
        <Box x={-54} y={-62} w={108} h={14} fill={night ? "#5c544e" : "#a8a298"} r={3} sw={3} />
        <Box x={-44} y={-130} w={10} h={68} fill="#5c3d28" sw={2.5} />
        <Box x={34} y={-130} w={10} h={68} fill="#5c3d28" sw={2.5} />
        <line x1={-44} y1={-110} x2={44} y2={-110} stroke="#462e1e" strokeWidth={5} />
        <line x1={0} y1={-110} x2={0} y2={-64} stroke="#8f7856" strokeWidth={2.5} />
        <Path d="M -64 -124 L 0 -166 L 64 -124 Z" fill={night ? "#332524" : "#8f4634"} sw={3.5} />
      </g>
      <House x={810} w={330} h={168} wall={night ? "#4b4640" : "#dccaa0"} roof={night ? "#33282a" : "#9a5b3c"} thatch={spec.era === "xua"} lit={night} base={706} />
      {/* bamboo village fence + rustic wooden gate posts lining the yard behind the dirt road */}
      <g stroke={night ? "#3b3024" : "#7c5e3a"} strokeLinecap="round" opacity={0.88}>
        <line x1={40} y1={712} x2={830} y2={712} strokeWidth={6} />
        <line x1={40} y1={740} x2={830} y2={740} strokeWidth={6} />
        <line x1={1120} y1={712} x2={1880} y2={712} strokeWidth={6} />
        <line x1={1120} y1={740} x2={1880} y2={740} strokeWidth={6} />
        {Array.from({length: 13}, (_, i) => <line key={`fl${i}`} x1={70 + i * 62} y1={692} x2={70 + i * 62} y2={764} strokeWidth={7} />)}
        {Array.from({length: 12}, (_, i) => <line key={`fr${i}`} x1={1145 + i * 62} y1={692} x2={1145 + i * 62} y2={764} strokeWidth={7} />)}
        {/* small rustic gate posts framing the house path */}
        <Box x={826} y={672} w={18} h={92} fill={night ? "#3e2e20" : "#6e4b30"} sw={3} />
        <Box x={1106} y={672} w={18} h={92} fill={night ? "#3e2e20" : "#6e4b30"} sw={3} />
      </g>
      <rect x={-60} y={BASE - 66} width={2040} height={340} fill={night ? "#34291f" : "#b3855a"} />
      {/* warm sunlit yard path connecting gate to dirt lane */}
      <path d={`M 852 706 L 1098 706 L 1142 ${BASE - 66} L 808 ${BASE - 66} Z`} fill={night ? "#3a2e22" : "#bfa074"} opacity={0.75} />
      {/* subtle cartwheel ruts & pebbles on the village dirt road */}
      <path d={`M -60 ${BASE + 12} Q 480 ${BASE + 24} 1020 ${BASE + 8} T 1980 ${BASE + 18}`} fill="none" stroke={night ? "rgba(18,12,8,0.45)" : "rgba(110,75,45,0.35)"} strokeWidth={12} />
      <path d={`M -60 ${BASE + 56} Q 540 ${BASE + 68} 1080 ${BASE + 52} T 1980 ${BASE + 62}`} fill="none" stroke={night ? "rgba(18,12,8,0.35)" : "rgba(110,75,45,0.28)"} strokeWidth={9} />
      {[210, 620, 950, 1280, 1690].map((px, i) => <ellipse key={px} cx={px} cy={BASE + 36 + (i % 3) * 18} rx={10 + (i % 2) * 5} ry={4.5} fill={night ? "#241c15" : "#8f6d4c"} opacity={0.55} />)}
      <line x1={-60} y1={BASE - 66} x2={1980} y2={BASE - 66} stroke={LINE} strokeWidth={4} />
      {spec.era !== "xua" && (
        <g>
          <line x1={1620} y1={760} x2={1620} y2={150} stroke="#5b4b3e" strokeWidth={14} />
          <line x1={1565} y1={190} x2={1675} y2={190} stroke="#5b4b3e" strokeWidth={10} />
          <path d="M 1565 190 Q 760 330 -60 230 M 1675 190 Q 1820 240 1980 215" fill="none" stroke={LINE} strokeWidth={3} />
          {night && (
            <>
              <Glow id={`${uid}vl`} x={1580} y={226} r={220} color="#ffd07a" opacity={0.42} />
              <circle cx={1580} cy={222} r={10} fill="#fff2ba" />
            </>
          )}
        </g>
      )}
      {/* drifting night fireflies */}
      {night && [260, 640, 1080, 1460].map((fx, i) => (
        <circle key={fx} cx={fx + Math.sin(frame / 28 + i * 2) * 32} cy={680 + Math.cos(frame / 22 + i) * 18} r={3.5} fill="#e8ff8c" opacity={0.35 + 0.45 * Math.sin(frame / 14 + i * 1.9)} />
      ))}
      {[90, 410, 1500, 1860].map((x, i) => <Bush key={x} x={x} y={BASE - 60} s={0.72 + rnd(spec.seed, `b${i}`) * 0.46} fill={night ? "#1f3a30" : "#5c8c41"} />)}
      {/* roadside grass tufts & wildflowers softening the fence/road border */}
      {[175, 520, 745, 1190, 1410, 1740].map((gx, i) => <GrassTuft key={gx} x={gx} y={BASE - 62} s={0.9 + (i % 2) * 0.2} night={night} flower={i % 2 === 0} />)}
    </g>
  );
};

const HouseFront: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const old = spec.era !== "nay";
  if ((spec.floors ?? 1) >= 4) {
    // Imposing 4-storey village villa (nhà bốn tầng) + adjacent 1-storey flat-roofed house (nhà mái bằng)
    const wall = night ? "#4a4f5e" : "#e6ddc6";
    const trim = night ? "#687082" : "#c5a975";
    const annexWall = night ? "#3f444f" : "#d4ccb8";
    const winFill = (lit: boolean) => (night ? (lit ? "#f6d378" : "#1c2335") : "#a9cad8");
    const floorH = 160;
    const bx = 420;
    const bw = 660;
    const base = BASE - 56;
    const topY = base - floorH * 4;
    return (
      <g>
        <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
        <Hills y={640} color={night ? "#152138" : "#86ad7c"} seed={spec.seed} k="h" />
        <Ground y={BASE - 70} fill={night ? "#2d2822" : "#b89670"} />
        <Tree x={160} y={760} s={1.15} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
        {/* 4-storey villa */}
        <Box x={bx} y={topY} w={bw} h={floorH * 4} fill={wall} />
        {/* Decorative crown roof / parapet */}
        <Path d={`M ${bx - 24} ${topY} L ${bx + bw / 2} ${topY - 70} L ${bx + bw + 24} ${topY} Z`} fill={night ? "#36262a" : "#9c3e2e"} />
        <Box x={bx - 18} y={topY - 6} w={bw + 36} h={22} fill={trim} />
        {/* 4 floors with balconies, railings & windows */}
        {[0, 1, 2, 3].map((fl) => {
          const fy = topY + fl * floorH;
          const isGround = fl === 3;
          return (
            <g key={fl}>
              <Box x={bx - 12} y={fy + floorH - 18} w={bw + 24} h={18} fill={trim} />
              {!isGround && (
                <>
                  {/* Balcony railing */}
                  <Box x={bx + 26} y={fy + floorH - 54} w={bw - 52} h={36} fill="none" stroke={night ? "#7d8597" : "#4b3e31"} sw={4} />
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                    <line key={r} x1={bx + 46 + r * 56} y1={fy + floorH - 54} x2={bx + 46 + r * 56} y2={fy + floorH - 18} stroke={night ? "#7d8597" : "#4b3e31"} strokeWidth={3} />
                  ))}
                  {/* 3 windows per upper floor */}
                  {[bx + 54, bx + 264, bx + 474].map((wx, wi) => (
                    <g key={wx}>
                      <Box x={wx} y={fy + 24} w={132} h={96} fill={winFill((fl + wi) % 2 === 0)} />
                      <line x1={wx + 66} y1={fy + 24} x2={wx + 66} y2={fy + 120} stroke={LINE} strokeWidth={4} />
                      <line x1={wx} y1={fy + 72} x2={wx + 132} y2={fy + 72} stroke={LINE} strokeWidth={4} />
                    </g>
                  ))}
                </>
              )}
              {isGround && (
                <>
                  {/* Wide grand front wooden double door + side windows */}
                  <Box x={bx + 240} y={fy + 18} w={180} h={142} fill="#5e3622" />
                  <line x1={bx + 330} y1={fy + 18} x2={bx + 330} y2={fy + 160} stroke={LINE} strokeWidth={5} />
                  <Box x={bx + 54} y={fy + 30} w={120} h={90} fill={winFill(true)} />
                  <Box x={bx + 486} y={fy + 30} w={120} h={90} fill={winFill(true)} />
                </>
              )}
            </g>
          );
        })}
        {/* Adjacent 1-storey flat-roofed house (nhà mái bằng của ông Nhiệm) */}
        <Box x={1150} y={base - 210} w={460} h={210} fill={annexWall} />
        <Box x={1134} y={base - 230} w={492} h={24} fill={trim} />
        <Box x={1210} y={base - 148} w={110} h={148} fill="#5e3622" />
        <Box x={1380} y={base - 142} w={160} h={84} fill={winFill(true)} />
        <line x1={1460} y1={base - 142} x2={1460} y2={base - 58} stroke={LINE} strokeWidth={4} />
        {/* Courtyard rockery (hòn non bộ) + ornamental tree */}
        <Path d={`M 240 ${base} Q 260 ${base - 90} 310 ${base - 110} Q 350 ${base - 80} 380 ${base} Z`} fill={night ? "#3a3e44" : "#787c7e"} />
        <Tree x={1740} y={770} s={0.95} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
        <Bush x={60} y={base} fill={night ? "#1f3a30" : "#5c8c41"} />
      </g>
    );
  }
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={620} color={night ? "#16223a" : "#86ad7c"} seed={spec.seed} k="h" />
      <Ground y={BASE - 70} fill={night ? "#332a22" : "#b98c62"} />
      <BambooGrove x={110} y={770} s={0.95} frame={frame} night={night} />
      <BambooGrove x={1520} y={766} s={0.9} frame={frame} night={night} />
      <Tree x={270} y={765} s={1.1} frame={frame} leaf={night ? "#1d3a31" : "#4e8a45"} />
      <Banana x={1670} y={775} frame={frame} />
      <Banana x={1800} y={785} s={0.78} frame={frame} />
      <Haystack x={1440} y={BASE - 56} s={0.82} night={night} />
      <House
        x={640}
        w={660}
        h={290}
        wall={night ? "#5a5148" : pick(spec.seed, "w", ["#e0cfa8", "#cfd6c6", "#dcc3a2"])}
        roof={night ? "#3a2c2c" : old ? "#a5804f" : "#a44f3a"}
        thatch={spec.era === "xua"}
        lit={night}
        base={BASE - 56}
        oneWindow={spec.plain}
      />
      {/* glazed terracotta water jar (chum nước) with flared lip, wooden lid & glaze highlight */}
      <g transform={`translate(518 ${BASE - 54})`}>
        <path d="M -32 0 C -46 -22 -48 -66 -30 -92 L 30 -92 C 48 -66 46 -22 32 0 Z" fill="#8b5936" stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-92} rx={33} ry={8} fill="#704426" stroke={LINE} strokeWidth={3} />
        <ellipse cx={0} cy={-96} rx={28} ry={6} fill="#b88856" stroke={LINE} strokeWidth={2.6} />
        <rect x={-7} y={-105} width={14} height={9} rx={3} fill="#6e4a2b" stroke={LINE} strokeWidth={2.2} />
        <path d="M -28 -68 C -34 -50 -32 -30 -22 -16" fill="none" stroke="rgba(255,235,210,0.32)" strokeWidth={4} strokeLinecap="round" />
        <path d="M -38 -52 Q 0 -44 38 -52" fill="none" stroke={LINE} strokeWidth={2.2} opacity={0.45} />
      </g>
      <Plant x={1370} s={0.8} base={BASE - 50} />
      <Bush x={60} y={BASE - 56} fill={night ? "#1f3a30" : "#5c8c41"} />
      {[360, 580, 1560, 1760].map((gx, i) => <GrassTuft key={gx} x={gx} y={BASE - 54} s={0.95} night={night} flower={i % 2 === 0} />)}
    </g>
  );
};

const BackYard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Ground y={BASE - 80} fill={night ? "#4a3e34" : "#a9825e"} />
      <Box x={-60} y={430} w={2040} h={BASE - 505} fill={night ? "#6a6068" : spec.era === "xua" ? "#8d7450" : "#c08a6c"} />
      {Array.from({length: 24}, (_, i) => <line key={i} x1={i * 84} y1={430} x2={i * 84} y2={BASE - 76} stroke={LINE} strokeWidth={3} opacity={0.3} />)}
      <path d="M 380 360 Q 880 430 1380 350" fill="none" stroke={LINE} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => {
        const sw = Math.sin(frame / 25 + i) * 3;
        return <g key={i} transform={`rotate(${sw} ${540 + i * 220} 385)`}><Box x={490 + i * 220} y={386 + (i === 1 || i === 2 ? 14 : 0)} w={104} h={150} fill={pick(spec.seed, `c${i}`, ["#d9c7a8", "#7e97b5", "#c98d87", "#9db48a"])} sw={3} /></g>;
      })}
      <Banana x={150} s={1.15} frame={frame} />
      <Banana x={1780} frame={frame} />
      {/* glazed terracotta rainwater jar (lu nước) in courtyard */}
      <g transform={`translate(1455 ${BASE - 22}) scale(1.38)`}>
        <path d="M -32 0 C -46 -22 -48 -66 -30 -92 L 30 -92 C 48 -66 46 -22 32 0 Z" fill="#8b5936" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <ellipse cx={0} cy={-92} rx={33} ry={8} fill="#704426" stroke={LINE} strokeWidth={2.6} />
        <ellipse cx={0} cy={-96} rx={28} ry={6} fill="#b88856" stroke={LINE} strokeWidth={2.2} />
        <rect x={-7} y={-105} width={14} height={9} rx={3} fill="#6e4a2b" stroke={LINE} strokeWidth={2} />
        <path d="M -28 -68 C -34 -50 -32 -30 -22 -16" fill="none" stroke="rgba(255,235,210,0.3)" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M -38 -52 Q 0 -44 38 -52" fill="none" stroke={LINE} strokeWidth={2} opacity={0.45} />
      </g>
      <Plant x={1620} s={0.9} base={BASE - 20} />
    </g>
  );
};

const CityStreet: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {[[-40, 380, "#7f93a3"], [1560, 420, "#8b8f9f"]].map(([x, w, c]) => (
        <g key={String(x)}>
          <Box x={x as number} y={170} w={w as number} h={BASE - 220} fill={night ? "#262b3c" : (c as string)} />
          {Array.from({length: 12}, (_, i) => <Box key={i} x={(x as number) + 40 + (i % 3) * 112} y={220 + Math.floor(i / 3) * 128} w={72} h={82} fill={night && rnd(spec.seed, `${x}${i}`) > 0.6 ? "#ffd97f" : night ? "#151a2a" : "#cfe3ec"} sw={3} />)}
        </g>
      ))}
      <Box x={420} y={120} w={1060} h={BASE - 170} fill={night ? "#6a5a36" : pick(spec.seed, "w", ["#d9b552", "#d8c9a6", "#b9c9b4"])} />
      <Path d="M 390 124 L 1510 124 L 1440 50 L 460 50 Z" fill="#9d4a36" />
      {[500, 780, 1060, 1300].map((x) => <g key={x}><Box x={x} y={200} w={130} h={170} fill={night ? "#ffd97f" : "#cfe3ec"} /><line x1={x + 65} y1={200} x2={x + 65} y2={370} stroke={LINE} strokeWidth={5} /></g>)}
      <g stroke={LINE} strokeWidth={12} strokeLinecap="round">
        {Array.from({length: 15}, (_, i) => <line key={i} x1={720 + i * 36} y1={440 + (i % 7 === 0 ? -24 : 0)} x2={720 + i * 36} y2={BASE - 50} />)}
        <line x1={700} y1={480} x2={1240} y2={480} />
        <line x1={700} y1={BASE - 80} x2={1240} y2={BASE - 80} />
      </g>
      {[690, 1250].map((x) => <Box key={x} x={x - 26} y={420} w={52} h={BASE - 466} fill="#8d7e6c" />)}
      <Ground y={BASE - 46} fill={night ? "#33343d" : "#b7b2a8"} />
      <Bush x={560} y={BASE - 44} s={0.8} />
      <Bush x={1380} y={BASE - 44} s={0.8} />
    </g>
  );
};

const Bridge: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={600} color={night ? "#152239" : "#6f9d6a"} seed={spec.seed} k="h" />
      {[90, 330, 1580, 1830].map((x) => <Tree key={x} x={x} y={640} s={0.85} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />)}
      <rect x={-60} y={620} width={2040} height={520} fill={night ? "#16314a" : "#5b9db0"} />
      {Array.from({length: 22}, (_, i) => <line key={i} x1={((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.4) % 1980) - 30} y1={645 + (i % 6) * 22} x2={((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.4) % 1980) + 40} y2={645 + (i % 6) * 22} stroke="#d8f0f5" strokeWidth={4} opacity={0.4} />)}
      <Box x={-60} y={BASE - 20} w={2040} h={300} fill={night ? "#46444a" : "#a49c90"} r={0} />
      <line x1={-60} y1={BASE - 150} x2={1980} y2={BASE - 150} stroke={night ? "#8b8a92" : "#e5e0d4"} strokeWidth={22} />
      {Array.from({length: 18}, (_, i) => <Box key={i} x={20 + i * 112} y={BASE - 150} w={26} h={134} fill={night ? "#73727a" : "#d8d2c4"} sw={3} />)}
      <Box x={150} y={BASE - 330} w={170} h={70} fill="#2a5fae" />
      <text x={235} y={BASE - 282} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff" fontFamily="Be Vietnam Pro, sans-serif">CẦU</text>
      <line x1={235} y1={BASE - 260} x2={235} y2={BASE - 10} stroke={LINE} strokeWidth={10} />
    </g>
  );
};

const Field: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={560} color={night ? "#18263c" : "#82ac84"} seed={spec.seed} k="h" />
      <Ground y={580} fill={night ? "#1d3529" : "#93b44d"} />
      {/* distant bamboo grove & tiny thatched watch-hut (chòi canh ruộng) on the horizon */}
      <g transform="translate(1320 600) scale(0.75)">
        <Box x={-54} y={-88} w={108} h={88} fill={night ? "#382b22" : "#7c5e42"} sw={3} />
        <Path d="M -78 -84 L 0 -142 L 78 -84 Z" fill={night ? "#2c221b" : "#9c7848"} sw={4} />
        {night && <circle cx={0} cy={-44} r={7} fill="#ffd97a" opacity={0.85} />}
      </g>
      {/* irrigation paddy dike dividing the field */}
      <path d="M -40 676 Q 520 662 980 682 T 1960 668" fill="none" stroke={night ? "#2b241c" : "#8b7048"} strokeWidth={12} opacity={0.75} />
      {Array.from({length: 5}, (_, r) =>
        Array.from({length: 34}, (_, i) => {
          const x = i * 60 + (r % 2) * 30;
          const y = 610 + r * 40;
          const sw = Math.sin(frame / 20 + i + r) * 4;
          return <path key={`${r}-${i}`} d={`M ${x - 10} ${y} q 6 -20 ${sw - 2} -30 M ${x} ${y} q 0 -22 ${sw + 4} -36 M ${x + 10} ${y} q -2 -18 ${sw + 10} -26`} fill="none" stroke={night ? "#3f6a45" : "#d8c65a"} strokeWidth={3} />;
        }),
      )}
      {night && [340, 760, 1180, 1540].map((fx, i) => (
        <circle key={fx} cx={fx + Math.sin(frame / 26 + i * 1.7) * 36} cy={660 + Math.cos(frame / 19 + i) * 24} r={3.5} fill="#e8ff8c" opacity={0.35 + 0.5 * Math.sin(frame / 13 + i * 2.1)} />
      ))}
      <rect x={-60} y={BASE - 20} width={2040} height={300} fill={night ? "#32281f" : "#a97c52"} />
      <line x1={-60} y1={BASE - 20} x2={1980} y2={BASE - 20} stroke={LINE} strokeWidth={4} opacity={0.55} />
      <Palm x={150} y={640} s={0.7} frame={frame} />
      <Palm x={1760} y={650} s={0.85} frame={frame} />
    </g>
  );
};

const Water: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={530} color={night ? "#15233a" : "#6e9b6c"} seed={spec.seed} k="h" />
      <BambooGrove x={280} y={548} s={0.55} frame={frame} night={night} />
      <House x={900} w={180} h={84} wall={night ? "#3e3a36" : "#cbb994"} roof={night ? "#2a2224" : "#8b5c3e"} thatch lit={night} base={552} oneWindow />
      <rect x={-60} y={540} width={2040} height={300} fill={night ? "#142c45" : "#62a2b3"} />
      {/* gently bobbing moored wooden rowboat (thuyền gỗ) + bamboo pole */}
      <g transform={`translate(1180 ${648 + Math.sin(frame / 28) * 4}) rotate(${Math.sin(frame / 34) * 1.4})`}>
        <line x1={-125} y1={-46} x2={-115} y2={36} stroke="#5a3f28" strokeWidth={8} strokeLinecap="round" />
        <Path d="M -110 0 Q -85 40 0 42 Q 85 40 116 0 Q 0 12 -110 0 Z" fill={night ? "#3d291c" : "#784c2e"} sw={3.5} />
        <line x1={-56} y1={14} x2={58} y2={14} stroke={night ? "#2b1c12" : "#5a3820"} strokeWidth={6} />
        <path d="M -90 44 Q 0 54 90 44" fill="none" stroke="#dff2f6" strokeWidth={3} opacity={0.35} />
      </g>
      {/* floating lotus pads & pink blossoms */}
      {[490, 620, 1480].map((lx, i) => (
        <g key={lx} transform={`translate(${lx} ${680 + (i % 2) * 32})`}>
          <ellipse cx={0} cy={0} rx={32} ry={10} fill={night ? "#1a4232" : "#3a7a4a"} stroke={LINE} strokeWidth={2.4} />
          <path d="M -8 -2 Q 0 -22 8 -2 Z" fill={night ? "#8e4a66" : "#ec88a8"} stroke={LINE} strokeWidth={1.8} />
        </g>
      ))}
      {Array.from({length: 34}, (_, i) => {
        const x = ((rnd(spec.seed, `wx${i}`) * 1900 + frame * (0.8 + (i % 3) * 0.4)) % 1980) - 30;
        return <line key={i} x1={x} y1={570 + (i % 9) * 22} x2={x + 60} y2={570 + (i % 9) * 22} stroke="#dff2f6" strokeWidth={4} opacity={0.35} />;
      })}
      <Ground y={BASE - 56} fill={night ? "#2d2a22" : "#a98a5c"} />
      <Banana x={130} frame={frame} />
      <Tree x={1770} y={780} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
      {[340, 420, 1420, 1500, 1560].map((x) => (
        <g key={x}>
          <path d={`M ${x} ${BASE - 50} q -8 -60 -22 -90 M ${x} ${BASE - 50} q 2 -70 12 -112 M ${x} ${BASE - 50} q 14 -46 34 -70`} fill="none" stroke={night ? "#35603f" : "#4f8a45"} strokeWidth={6} />
          <ellipse cx={x + 12} cy={BASE - 166} rx={5.5} ry={14} fill="#5c3a22" stroke={LINE} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

export const Grave: React.FC<{x: number; y: number; s?: number; frame: number; incense?: boolean}> = ({x, y, s = 1, frame, incense}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={124} ry={14} fill="rgba(12,10,8,0.28)" />
    <Path d="M -120 0 Q -100 -76 0 -80 Q 100 -76 120 0 Z" fill="#7e6347" />
    {/* grass & moss patches on grave mound */}
    <path d="M -86 -18 q 8 -14 14 0 M 64 -22 q 6 -16 14 0 M -20 -66 q 14 -6 28 0" fill="none" stroke="#4c6e3d" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    <Path d="M -44 -40 L -44 -150 Q 0 -196 44 -150 L 44 -40 Z" fill="#a9aaa4" />
    <Path d="M -36 -46 L -36 -146 Q 0 -184 36 -146 L 36 -46 Z" fill="none" stroke="rgba(40,42,38,0.28)" sw={2.5} />
    <line x1={-20} y1={-122} x2={20} y2={-122} stroke={LINE} strokeWidth={5} />
    <line x1={-14} y1={-96} x2={14} y2={-96} stroke={LINE} strokeWidth={5} />
    <path d="M 16 -148 l 10 18 -6 14" fill="none" stroke="rgba(35,38,34,0.35)" strokeWidth={2.2} />
    {incense && <IncenseBowl x={0} y={0} frame={frame} s={0.65} />}
  </g>
);

const Graveyard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={580} color={night ? "#152138" : "#6c926c"} seed={spec.seed} k="h" />
      <Ground y={600} fill={night ? "#22302a" : "#869a57"} />
      <BambooGrove x={120} y={660} s={0.9} frame={frame} night={night} />
      <BambooGrove x={1590} y={655} s={0.85} frame={frame} night={night} />
      <Tree x={1780} y={680} s={1.25} frame={frame} leaf={night ? "#17302c" : "#4a7a45"} />
      {[[230, 660, 0.55], [520, 650, 0.5], [860, 640, 0.45], [1230, 655, 0.52], [380, 760, 0.8], [1040, 750, 0.75], [1520, 770, 0.85]].map(([x, y, s], i) => <Grave key={i} x={x} y={y} s={s} frame={frame} incense={i > 4} />)}
      {[260, 680, 1280, 1680].map((gx) => <GrassTuft key={gx} x={gx} y={795} s={1.0} night={night} />)}
      {night && [420, 880, 1340].map((fx, i) => <circle key={fx} cx={fx + Math.sin(frame / 24 + i * 2) * 28} cy={700 + Math.cos(frame / 20 + i) * 22} r={3.5} fill="#b8f5c8" opacity={0.3 + 0.45 * Math.sin(frame / 15 + i)} />)}
      <Bush x={90} y={790} fill={night ? "#1f3a30" : "#5c8c41"} />
    </g>
  );
};

const Shrine: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Hills y={620} color={night ? "#162238" : "#7aa474"} seed={spec.seed} k="h" />
      <Ground y={BASE - 76} fill={night ? "#2c261f" : "#a98560"} />
      <BambooGrove x={120} y={BASE - 66} s={0.95} frame={frame} night={night} />
      <BambooGrove x={1760} y={BASE - 66} s={1.0} frame={frame} night={night} />
      {/* banyan */}
      <g>
        <Path d={`M 360 ${BASE - 60} Q 420 560 380 330 L 580 330 Q 530 560 640 ${BASE - 60} Z`} fill="#5d4533" />
        <g fill={night ? "#173029" : "#3f7340"} stroke={LINE} strokeWidth={4}>
          {[[200, 300, 150], [420, 190, 200], [700, 270, 170], [560, 330, 130], [300, 380, 100]].map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} />)}
        </g>
        {[180, 260, 640, 730, 800].map((x, i) => <path key={x} d={`M ${x} 360 q ${Math.sin(frame / 40 + i) * 10} 120 0 ${230 + i * 20}`} fill="none" stroke="#6b513c" strokeWidth={6} />)}
      </g>
      <g>
        <Box x={1090} y={BASE - 360} w={420} h={300} fill={night ? "#6b5a45" : "#e3d3ae"} />
        {/* flanking red-gold shrine pillars & weathered brick cracks */}
        <Box x={1112} y={BASE - 340} w={26} h={280} fill="#7d2920" sw={3} />
        <Box x={1462} y={BASE - 340} w={26} h={280} fill="#7d2920" sw={3} />
        <path d={`M 1125 ${BASE - 310} v 220 M 1475 ${BASE - 310} v 220`} stroke="#d8b25a" strokeWidth={3} strokeDasharray="16 14" />
        {/* upturned curved traditional temple roof with ridge crest & tile ribs */}
        <Path d={`M 1005 ${BASE - 356} Q 1085 ${BASE - 360} 1130 ${BASE - 436} Q 1220 ${BASE - 486} 1300 ${BASE - 512} Q 1380 ${BASE - 486} 1470 ${BASE - 436} Q 1515 ${BASE - 360} 1595 ${BASE - 356} Q 1470 ${BASE - 336} 1300 ${BASE - 344} Q 1130 ${BASE - 336} 1005 ${BASE - 356} Z`} fill="#8f3b2c" />
        <circle cx={1300} cy={BASE - 522} r={14} fill="#d8b25a" stroke={LINE} strokeWidth={3} />
        {[1140, 1200, 1260, 1340, 1400, 1460].map((rx) => (
          <line key={rx} x1={rx} y1={BASE - 445} x2={rx + (rx < 1300 ? -24 : 24)} y2={BASE - 352} stroke={LINE} strokeWidth={2.5} opacity={0.35} />
        ))}
        {/* horizontal red shrine signboard */}
        <Box x={1210} y={BASE - 346} w={180} h={34} fill="#7a241c" sw={3} />
        <line x1={1234} y1={BASE - 329} x2={1366} y2={BASE - 329} stroke="#e2bd62" strokeWidth={5} strokeDasharray="24 14" />
        <Box x={1180} y={BASE - 300} w={240} h={200} fill="#241611" />
        <Glow id={`${uid}g`} x={1300} y={BASE - 150} r={250} opacity={0.54} />
        <IncenseBowl x={1300} y={BASE - 108} frame={frame} />
        <Box x={1160} y={BASE - 108} w={280} h={22} fill="#8c2f24" />
        {/* two stone temple steps + weathered stone lantern pedestal */}
        <Box x={1060} y={BASE - 66} w={480} h={22} fill="#8d7e6c" />
        <Box x={1036} y={BASE - 44} w={528} h={20} fill="#7d7060" />
        <g transform={`translate(970 ${BASE - 44})`}>
          <Box x={-22} y={-24} w={44} h={24} fill="#7a7770" sw={3} />
          <Box x={-12} y={-78} w={24} h={54} fill="#8a877f" sw={3} />
          <Box x={-20} y={-112} w={40} h={34} fill={night ? "#ffd580" : "#b8b4aa"} sw={3} />
          <Path d="M -32 -110 L 0 -138 L 32 -110 Z" fill="#6e6b64" sw={3} />
          {night && <Glow id={`${uid}sl`} x={0} y={-95} r={85} color="#ffbc5c" opacity={0.45} />}
        </g>
        {night && [260, 540, 860, 1620].map((fx, i) => <circle key={fx} cx={fx + Math.sin(frame / 26 + i * 2) * 30} cy={620 + Math.cos(frame / 22 + i) * 28} r={3.5} fill="#e8ff8c" opacity={0.35 + 0.5 * Math.sin(frame / 14 + i * 1.7)} />)}
      </g>
    </g>
  );
};

const FuneralTent: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <Ground y={BASE - 90} fill={night ? "#352a22" : "#b28660"} />
      <Tree x={150} y={750} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
      <House x={1230} w={500} h={250} wall={night ? "#554c44" : "#d9cba8"} roof={night ? "#352a2c" : "#8d7766"} lit={night} base={BASE - 80} />
      <Path d="M 150 250 L 1260 250 L 1310 340 L 100 340 Z" fill="#3667b5" />
      {Array.from({length: 19}, (_, i) => <path key={i} d={`M ${100 + i * 63.7} 340 q 32 52 64 0 Z`} fill={i % 2 ? "#e8e6dd" : "#3667b5"} stroke={LINE} strokeWidth={3} />)}
      {[170, 640, 1230].map((x) => <line key={x} x1={x} y1={340} x2={x} y2={BASE - 80} stroke="#c9ccd2" strokeWidth={14} />)}
      <Altar x={430} w={420} frame={frame} uid={uid} />
      {[880, 960, 1040, 1120].map((x, i) => <Box key={x} x={x} y={BASE - 166 + (i % 2) * 10} w={58} h={90} fill={i % 2 ? "#c23b34" : "#3667b5"} />)}
    </g>
  );
};

const Market: SetFC = ({spec, frame, uid}) => (
  <g>
    <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
    <Ground y={BASE - 90} fill={spec.time === "night" ? "#342c27" : "#b79672"} />
    {[90, 560, 1030, 1500].map((x, i) => {
      const c = pick(spec.seed, `a${i}`, ["#c0493d", "#3f77a8", "#d29a3a", "#548a5a"]);
      return (
        <g key={x}>
          {[x + 20, x + 350].map((px) => <line key={px} x1={px} y1={420} x2={px} y2={BASE - 80} stroke="#6b513c" strokeWidth={14} />)}
          <Path d={`M ${x - 20} 430 L ${x + 40} 320 L ${x + 330} 320 L ${x + 390} 430 Z`} fill={c} />
          {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${x - 20 + k * 68.3} 430 q 34 44 68 0 Z`} fill={k % 2 ? "#efe9dc" : c} stroke={LINE} strokeWidth={3} />)}
          <Box x={x + 10} y={BASE - 220} w={350} h={142} fill="#8b6442" />
          {Array.from({length: 7}, (_, k) => <circle key={k} cx={x + 46 + k * 46} cy={BASE - 238} r={25} fill={pick(spec.seed, `f${i}${k}`, ["#e0a23a", "#7fa84a", "#c8513f", "#e6dcc0"])} stroke={LINE} strokeWidth={3} />)}
        </g>
      );
    })}
  </g>
);

const Beach: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <rect x={-60} y={540} width={2040} height={240} fill={night ? "#122b47" : "#3f93b8"} />
      {Array.from({length: 26}, (_, i) => {
        const x = ((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.1) % 1980) - 30;
        return <path key={i} d={`M ${x} ${570 + (i % 8) * 24} q 22 -10 44 0`} fill="none" stroke="#e6f6f9" strokeWidth={4} opacity={0.5} />;
      })}
      <Ground y={BASE - 70} fill={night ? "#4a4234" : "#e3c88c"} />
      <Palm x={170} y={800} s={1.05} frame={frame} />
      <Palm x={1750} y={790} frame={frame} />
      <Palm x={1580} y={760} s={0.7} frame={frame} />
    </g>
  );
};

/** Inside a car, seen through the windscreen: the road runs away behind the passengers. */
const VehicleCab: SetFC = ({spec, frame, uid}) => (
  <g>
    <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
    <Ground y={560} fill={spec.time === "night" ? "#1b1a20" : "#8c5238"} />
    <path d="M 915 560 L 1005 560 L 1560 800 L 360 800 Z" fill={spec.time === "night" ? "#23252d" : "#55565c"} stroke={LINE} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => {
      const k = ((i + (frame % 40) / 40) / 4) ** 2;
      return <rect key={i} x={960 - 9 * k - 1} y={564 + 200 * k} width={18 * k + 2} height={36 * k + 3} fill="#e9e5d2" />;
    })}
    <Rows frame={frame} time={spec.time} leaf={leafOf(spec.time)} />
    <rect x={-60} y={-60} width={2040} height={1200} fill="#1c1a1f" opacity={0.12} />
    <path d="M -60 -60 H 1980 V 1140 H -60 Z M 250 110 H 1670 L 1770 760 H 150 Z" fillRule="evenodd" fill="#4a474c" />
    <Path d="M 250 110 H 1670 L 1770 760 H 150 Z" sw={14} />
    <Box x={850} y={118} w={220} h={70} fill="#2b2a2e" r={18} />
    <g transform={`rotate(${Math.sin(frame / 14) * 7} 960 188)`}>
      <line x1={960} y1={188} x2={960} y2={268} stroke="#d8b25a" strokeWidth={3} />
      <path d="M 960 262 l 24 26 -24 30 -24 -30 Z" fill="#b8322c" stroke={LINE} strokeWidth={3} />
    </g>
    <Box x={-60} y={DASH} w={2040} h={380} fill="#332f35" r={40} />
    <Box x={820} y={DASH + 34} w={300} h={56} fill="#222025" />
    <circle cx={1380} cy={DASH + 150} r={170} fill="none" stroke="#17151a" strokeWidth={42} />
    <circle cx={1380} cy={DASH + 150} r={44} fill="#17151a" />
  </g>
);
const DASH = 900;

/** Floating purple water hyacinths (bè lục bình tím) drifting UPSTREAM (right -> left). */
const HyacinthRaft: React.FC<{y: number; frame: number; seed: number; count?: number; night: boolean}> = ({y, frame, seed, count = 9, night}) => (
  <g>
    {Array.from({length: count}, (_, i) => {
      const span = 2240;
      const baseX = ((rnd(seed, `hx${i}`) * span - frame * (0.65 + (i % 3) * 0.18)) % span + span) % span - 160;
      const dy = (i % 4) * 26 + Math.sin(frame / 28 + i * 1.3) * 4;
      const sc = 0.72 + (i % 3) * 0.24;
      const leaf = night ? "#1b4436" : "#2e6d47";
      const flower = night ? "#8d58b8" : "#a86cd8";
      return (
        <g key={i} transform={`translate(${baseX} ${y + dy}) scale(${sc})`}>
          <ellipse cx={0} cy={8} rx={44} ry={13} fill={leaf} stroke={LINE} strokeWidth={3} />
          <ellipse cx={-22} cy={4} rx={22} ry={10} fill={night ? "#235443" : "#3a8456"} stroke={LINE} strokeWidth={2.5} />
          <ellipse cx={22} cy={6} rx={20} ry={9} fill={night ? "#15362b" : "#25583a"} stroke={LINE} strokeWidth={2.5} />
          {/* purple water hyacinth flower spike */}
          <ellipse cx={-4} cy={-10} rx={8} ry={13} fill={flower} stroke={LINE} strokeWidth={2} />
          <ellipse cx={8} cy={-7} rx={7} ry={10} fill="#b882e4" stroke={LINE} strokeWidth={2} />
          <circle cx={-4} cy={-12} r={3} fill="#f2d26b" />
        </g>
      );
    })}
  </g>
);

/** Lush Mekong nipa palm frond cluster (bụi dừa nước miền Tây uốn cong tự nhiên). */
const NipaCluster: React.FC<{x: number; y: number; s?: number; frame: number; night: boolean}> = ({x, y, s = 1, frame, night}) => {
  const sway = Math.sin(frame / 36 + x * 0.01) * 2.2;
  const c1 = night ? "#122b23" : "#255839";
  const c2 = night ? "#1c3e32" : "#34724a";
  const rib = night ? "#0b1a15" : "#1c4029";
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      {[-62, -36, -12, 14, 38, 62].map((deg, idx) => {
        const dx = deg * 4.1;
        const h = idx === 2 || idx === 3 ? 255 : idx === 1 || idx === 4 ? 225 : 185;
        return (
          <g key={deg}>
            <path
              d={`M 0 0 Q ${dx * 0.48} ${-h * 0.82} ${dx} ${-h * 0.68} Q ${dx * 0.56} ${-h * 0.45} 12 0 Z`}
              fill={idx % 2 === 0 ? c1 : c2}
              stroke={LINE}
              strokeWidth={3}
            />
            <path
              d={`M 4 -4 Q ${dx * 0.5} ${-h * 0.66} ${dx * 0.94} ${-h * 0.67}`}
              fill="none"
              stroke={rib}
              strokeWidth={3}
              opacity={0.7}
            />
          </g>
        );
      })}
      <ellipse cx={0} cy={4} rx={58} ry={16} fill={c1} stroke={LINE} strokeWidth={3} />
    </g>
  );
};

/** 1) Mekong Delta Canal (Rạch Mưng Lớn) — nipa palms, dark water, moon reflection, upstream water hyacinths, wooden jetty. */
const MekongCanal: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const waterTop = 530;
  const waterColor = blood ? "#23121b" : night ? "#0e1d2b" : dusk ? "#3a2d3a" : "#2f5f68";
  const reflColor = blood ? "#c83232" : night ? "#cfe4ff" : "#f5c57a";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}ms`} noMoon={blood} />
      {/* distant Mekong tree line */}
      <path d={`M -40 ${waterTop} Q 260 450 540 490 T 1180 475 T 1960 495 V ${waterTop + 20} H -40 Z`} fill={night ? "#0e1c1a" : dusk ? "#2d282c" : "#2d5239"} />
      {/* canal water */}
      <rect x={-40} y={waterTop} width={2000} height={360} fill={waterColor} />
      {/* shimmering moon reflection on dark water */}
      {(night || dusk || blood) && (
        <g opacity={blood ? 0.55 : 0.4}>
          {Array.from({length: 11}, (_, i) => {
            const w = 150 - i * 8 + Math.sin(frame / 16 + i) * 14;
            return <rect key={i} x={960 - w / 2} y={waterTop + 22 + i * 24} width={w} height={8} rx={4} fill={reflColor} opacity={0.65 - i * 0.04} />;
          })}
        </g>
      )}
      {/* water ripples */}
      {Array.from({length: 14}, (_, i) => {
        const x = ((i * 155 - frame * 0.9) % 2040 + 2040) % 2040 - 60;
        return <path key={i} d={`M ${x} ${waterTop + 40 + (i % 5) * 48} q 36 -8 72 0`} fill="none" stroke={reflColor} strokeWidth={3} opacity={0.22} />;
      })}
      {/* upstream floating water hyacinths — strictly inside canal water above the wooden pier */}
      <HyacinthRaft y={waterTop + 56} frame={frame} seed={spec.seed} count={9} night={night || dusk} />
      {/* nipa palms framing both banks */}
      <NipaCluster x={90} y={waterTop + 130} s={1.15} frame={frame} night={night || dusk} />
      <NipaCluster x={290} y={waterTop + 95} s={0.85} frame={frame} night={night || dusk} />
      <NipaCluster x={1820} y={waterTop + 135} s={1.2} frame={frame} night={night || dusk} />
      <NipaCluster x={1610} y={waterTop + 95} s={0.88} frame={frame} night={night || dusk} />
      {/* muddy riverbank + wooden landing planks at DRAWN_FEET */}
      <Ground y={BASE - 76} fill={night ? "#1d2420" : dusk ? "#3b3228" : "#5a4d3a"} />
      <Box x={-40} y={BASE - 36} w={2000} h={48} fill={night ? "#36271d" : "#6b4c33"} />
      {[120, 420, 720, 1020, 1320, 1620].map((px) => (
        <line key={px} x1={px} y1={BASE - 36} x2={px - 18} y2={BASE + 12} stroke={LINE} strokeWidth={4} opacity={0.5} />
      ))}
    </g>
  );
};

/** 2) Mekong Stilt House (Nhà sàn mái lá bên bến rạch của ông Sáu). */
const StiltHouse: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const waterY = 670;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}sh`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <path d={`M -40 ${waterY} Q 340 570 760 610 T 1560 585 T 1960 610 V ${waterY + 20} H -40 Z`} fill={night ? "#0e1d1a" : "#2f533a"} />
      {/* dark canal water under the stilts */}
      <rect x={-40} y={waterY} width={2000} height={220} fill={night ? "#0d1b28" : dusk ? "#332938" : "#2c5a63"} />
      <HyacinthRaft y={waterY + 38} frame={frame} seed={spec.seed + 7} count={7} night={night || dusk} />
      {/* wooden stilts standing in the canal */}
      {[490, 660, 840, 1060, 1260, 1430].map((sx) => (
        <Box key={sx} x={sx} y={560} w={24} h={240} fill={night ? "#32231a" : "#5c3f2b"} />
      ))}
      {/* stilt house body (wooden slats + ragged thatch roof) */}
      <Box x={470} y={330} w={990} h={245} fill={night ? "#463527" : "#7c5e44"} />
      {Array.from({length: 14}, (_, i) => (
        <line key={i} x1={490 + i * 70} y1={330} x2={490 + i * 70} y2={575} stroke={LINE} strokeWidth={2.5} opacity={0.35} />
      ))}
      {/* open doorway & warm oil lamp glow inside */}
      <Box x={770} y={390} w={170} h={185} fill={night ? "#2b1d12" : "#3f2e22"} />
      <Box x={1090} y={400} w={160} h={110} fill={night ? "#c98b3c" : "#5e7a8c"} />
      {lampOn(spec) && (
        <g>
          <Glow id={`${uid}sl`} x={855} y={455} r={240} color="#ffaa4c" opacity={0.58} />
          <circle cx={855} cy={435} r={10} fill="#ffe69a" />
        </g>
      )}
      {/* tattered nipa-leaf thatch roof */}
      <Path d="M 410 345 L 540 165 H 1390 L 1525 345 Q 1340 365 1170 342 Q 960 368 760 344 Q 580 362 410 345 Z" fill={night ? "#362b21" : "#6c563b"} sw={6} />
      {[560, 720, 880, 1040, 1200, 1360].map((rx) => (
        <line key={rx} x1={rx} y1={170} x2={rx - 20} y2={342} stroke={LINE} strokeWidth={3} opacity={0.35} />
      ))}
      {/* wooden porch & ladder steps leading down to the canal dock */}
      <Box x={440} y={565} w={1040} h={26} fill={night ? "#3e2d20" : "#6e4e35"} />
      <Path d="M 790 590 L 730 855 H 950 L 910 590 Z" fill={night ? "#3b2a1e" : "#6a4c34"} />
      {[640, 695, 750, 805].map((sy) => (
        <line key={sy} x1={745} y1={sy} x2={935} y2={sy} stroke={LINE} strokeWidth={5} />
      ))}
      <NipaCluster x={140} y={760} s={1.15} frame={frame} night={night || dusk} />
      <NipaCluster x={1790} y={770} s={1.2} frame={frame} night={night || dusk} />
      {/* foreground wooden dock */}
      <Ground y={BASE - 76} fill={night ? "#2b1f17" : "#5e432d"} />
      <Box x={-40} y={BASE - 40} w={2000} h={52} fill={night ? "#3a2a1e" : "#705036"} />
    </g>
  );
};

/** 3) Inside Mekong Stilt House (vách lá nứa, mùng rách đung đưa, cửa sổ nhìn ra rạch & trăng). */
const StiltInterior: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const sway = Math.sin(frame / 28) * 6;
  return (
    <g>
      <Room wall={night ? "#463729" : "#6c563d"} low={night ? "#31241a" : "#523d2b"} floor={night ? "#3d2c1f" : "#6c4e35"} planks />
      {/* vertical bamboo/thatch wall texture */}
      {Array.from({length: 24}, (_, i) => (
        <line key={i} x1={i * 84} y1={0} x2={i * 84} y2={BASE - 80} stroke={LINE} strokeWidth={2} opacity={0.22} />
      ))}
      {/* wide wooden window looking out onto dark canal + moon */}
      <Box x={640} y={130} w={640} h={340} fill={night ? "#0f1e30" : "#5e869c"} />
      <rect x={640} y={350} width={640} height={120} fill={night ? "#0a1622" : "#2e5c66"} />
      {night && <circle cx={1120} cy={220} r={42} fill={spec.props?.includes("blood_moon") ? "#c83232" : "#e8f0ff"} opacity={0.9} />}
      <Box x={640} y={130} w={640} h={340} fill="none" stroke="#3a2618" sw={16} />
      {[800, 960, 1120].map((wx) => <line key={wx} x1={wx} y1={130} x2={wx} y2={470} stroke="#3a2618" strokeWidth={8} />)}
      {/* torn mosquito net hanging & swaying on the left */}
      <g transform={`translate(210 70) rotate(${sway * 0.25})`}>
        <Path d={`M -40 0 H 250 L ${270 + sway} 590 Q 140 540 80 610 L ${-55 + sway} 570 Z`} fill="#d8d4c8" opacity={0.42} sw={3} />
        <line x1={-40} y1={0} x2={250} y2={0} stroke="#523a28" strokeWidth={10} />
      </g>
      {/* wooden ceiling beams + horizontal bamboo trim */}
      <Box x={-40} y={0} w={2000} h={42} fill={night ? "#2b1e15" : "#4e3726"} />
      {[320, 1600].map((bx) => <Box key={bx} x={bx - 16} y={40} w={32} h={BASE - 40} fill={night ? "#332419" : "#5a402c"} />)}
      {/* low wooden tea table & detailed ceramic teapot + cups */}
      <Table x={1350} w={320} h={94} />
      <g transform={`translate(1465 ${BASE - 114})`}>
        <ellipse cx={0} cy={4} rx={26} ry={20} fill="#7e4f34" stroke={LINE} strokeWidth={3} />
        <path d="M 24 -2 Q 42 -12 40 -22" fill="none" stroke="#7e4f34" strokeWidth={7} strokeLinecap="round" />
        <path d="M -24 -4 Q -42 -4 -40 8 Q -38 18 -22 12" fill="none" stroke={LINE} strokeWidth={5} />
        <ellipse cx={0} cy={-16} rx={15} ry={6} fill="#966343" stroke={LINE} strokeWidth={3} />
        <circle cx={0} cy={-24} r={5} fill="#966343" stroke={LINE} strokeWidth={2.5} />
      </g>
      <Box x={1532} y={BASE - 114} w={22} h={20} fill="#d9d1c0" r={4} />
      <Box x={1566} y={BASE - 114} w={22} h={20} fill="#d9d1c0" r={4} />
      {/* warm oil lamp hanging from timber beam */}
      <HangLamp x={960} y={96} frame={frame} id={`${uid}si`} on={lampOn(spec)} />
    </g>
  );
};

/** 4) Khmer Pagoda & Ancient Stupas (Chùa Khmer mái cong vàng chóp nhọn + cây thốt nốt + tháp cốt). */
const KhmerPagoda: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const gold = night ? "#7c6028" : dusk ? "#b58536" : "#d8a842";
  const roof = night ? "#4a2420" : "#8f3829";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}kp`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {/* tall sugar palms (cây thốt nốt) */}
      <Palm x={170} y={840} s={1.2} frame={frame} />
      <Palm x={1750} y={850} s={1.25} frame={frame} />
      <Palm x={1560} y={810} s={0.9} frame={frame} />
      {/* Khmer pagoda main hall */}
      <Box x={560} y={460} w={800} h={390} fill={night ? "#5b4c39" : "#b89f78"} />
      {/* carved ornate columns */}
      {[620, 740, 860, 1060, 1180, 1300].map((cx) => (
        <Box key={cx} x={cx} y={460} w={28} h={390} fill={gold} />
      ))}
      <Box x={895} y={560} w={130} h={290} fill={night ? "#261a14" : "#4a2d1d"} />
      {/* tiered curved Khmer roofs with golden Naga horns & tall central spire */}
      <Path d="M 440 475 Q 540 450 610 365 H 1310 Q 1380 450 1480 475 Z" fill={roof} sw={6} />
      <Path d="M 520 375 Q 610 350 680 275 H 1240 Q 1310 350 1400 375 Z" fill={roof} sw={6} />
      <Path d="M 610 285 Q 760 220 960 155 Q 1160 220 1310 285 Z" fill={gold} sw={5} />
      {/* central golden spire (tháp nhọn) */}
      <Path d="M 940 165 L 960 45 L 980 165 Z" fill={gold} sw={4} />
      {/* ancient mossy Khmer stupa (tháp cốt) on the left */}
      <g transform="translate(270 855)">
        <Box x={-70} y={-90} w={140} h={90} fill={night ? "#3d3d38" : "#78756a"} />
        <Path d="M -52 -90 L -26 -210 L 0 -275 L 26 -210 L 52 -90 Z" fill={night ? "#464840" : "#898578"} sw={4} />
      </g>
      <Ground y={BASE - 76} fill={night ? "#2b2a26" : "#7f7256"} />
      <Box x={520} y={BASE - 76} w={880} h={34} fill={night ? "#4a4339" : "#9c8d72"} />
    </g>
  );
};

/** 5) Swamp Shrine (Miếu Âm Nương giữa bưng hoang dưới gốc cây gòn cổ thụ). */
const SwampShrine: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}ss`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {/* flooded marsh / reeds background */}
      <rect x={-40} y={620} width={2000} height={240} fill={night ? "#101e24" : dusk ? "#332c36" : "#3a5f5d"} />
      <NipaCluster x={150} y={760} s={1.05} frame={frame} night={night || dusk} />
      <NipaCluster x={1780} y={770} s={1.15} frame={frame} night={night || dusk} />
      {/* gnarled ancient kapok tree (cây gòn cổ thụ) on the right */}
      <g transform="translate(1410 850)">
        <Path d="M -95 0 Q -60 -220 -70 -440 L -190 -590 M -50 -410 L 20 -610 M 70 0 Q 55 -210 68 -430 L 185 -570" fill={night ? "#231c18" : "#4b392c"} sw={16} />
        <Path d="M -95 0 Q -58 -220 -68 -430 H 68 Q 55 -210 90 0 Z" fill={night ? "#2a211c" : "#554032"} sw={6} />
        <ellipse cx={-30} cy={-580} rx={270} ry={130} fill={night ? "#14261f" : "#2f5737"} stroke={LINE} strokeWidth={5} />
        <ellipse cx={120} cy={-520} rx={190} ry={105} fill={night ? "#101f19" : "#27492e"} stroke={LINE} strokeWidth={5} />
      </g>
      {/* mossy vine-covered Miếu Âm Nương */}
      <g transform="translate(650 855)">
        <Box x={-190} y={-50} w={380} h={55} fill={night ? "#3c3b36" : "#7a766b"} />
        <Box x={-155} y={-340} w={310} h={290} fill={night ? "#4a4338" : "#8b7f69"} />
        {/* moss & creeping vines */}
        <path d="M -155 -340 Q -120 -260 -130 -180 M 120 -340 Q 95 -240 135 -150" fill="none" stroke={night ? "#1d402b" : "#3a7347"} strokeWidth={12} />
        {/* inner niche with clay statue & ash bowl */}
        <Box x={-95} y={-285} w={190} h={175} fill="#1b1412" />
        <circle cx={0} cy={-218} r={20} fill="#7d6654" stroke={LINE} strokeWidth={3} />
        <Path d="M -26 -150 Q 0 -202 26 -150 Z" fill="#6b5646" sw={3} />
        <IncenseBowl x={0} y={-110} frame={frame} s={0.95} />
        {/* curved mossy tiled roof */}
        <Path d="M -230 -330 Q -120 -380 0 -465 Q 120 -380 230 -330 Z" fill={night ? "#362520" : "#6c392c"} sw={6} />
        {lampOn(spec) && <Glow id={`${uid}msl`} x={0} y={-170} r={210} color="#d94e34" opacity={0.34} />}
      </g>
      <Ground y={BASE - 76} fill={night ? "#1c241d" : "#4b5139"} />
    </g>
  );
};

export const SET_ART: Record<SetKind, SetFC> = {
  main_room: MainRoom,
  old_room: OldRoom,
  altar_room: AltarRoom,
  bedroom: Bedroom,
  kitchen: Kitchen,
  hallway: Hallway,
  stairs: Stairs,
  cellar: Cellar,
  hospital: Hospital,
  cafe: Cafe,
  office: Office,
  vehicle_cab: VehicleCab,
  house_front: HouseFront,
  back_yard: BackYard,
  city_street: CityStreet,
  village_road: VillageRoad,
  forest_road: ForestRoad,
  bridge: Bridge,
  field: Field,
  water: Water,
  graveyard: Graveyard,
  shrine: Shrine,
  funeral_tent: FuneralTent,
  market: Market,
  beach: Beach,
  mekong_canal: MekongCanal,
  stilt_house: StiltHouse,
  stilt_interior: StiltInterior,
  khmer_pagoda: KhmerPagoda,
  swamp_shrine: SwampShrine,
};
