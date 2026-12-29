/**
 * The old northern village behind its bamboo hedge ("Sau lũy tre làng"):
 *   DinhYard       communal house (đình) from the front, doctor stele on a tortoise, optional "Trấn" stele
 *   DinhInterior   inside the đình: lacquered pillars, altar, heavy two-leaf door on the right (door: shut | gap | open)
 *   DinhBack       behind the đình: great bodhi tree with a bare branch to stand on, the "Trấn" stele at its foot
 *   PondNghe       round duckweed pond with washing steps, the đình behind it (drained: mud)
 *   GaoTree        thorny kapok tree at the edge of the fields
 *   DaTree         village banyan with a bare branch, brick village gate
 *   Battlefield    red sky, broken banners and spears
 *   GateYard       the yard seen from the porch towards the iron gate and the 2 m wall (gate: shut | open | broken)
 * `state` of the spec (list of words) switches the variants. `behind` = specters drawn behind the wall / in the water.
 */
import React from "react";
import {BambooGrove, BASE, Box, Bush, Candle, Flame, Glow, GrassTuft, Ground, Hills, IncenseBowl, LINE, Path, Sky, Smoke, rnd} from "./kit";
import type {DrawnSpec} from "./types";

type SetProps = {spec: DrawnSpec; frame: number; uid: string; behind?: React.ReactNode};
const on = (spec: DrawnSpec, w: string) => Boolean(spec.state?.includes(w));
const CJK = "'Noto Serif CJK SC','SimSun','MS Mincho','Songti SC',serif";

const TILE = {day: "#a4482f", dusk: "#8c3b2a", night: "#4a2a30"} as const;
const TILE_DK = {day: "#7c3222", dusk: "#6a2a20", night: "#331d24"} as const;
const WOODC = {day: "#7a3a24", dusk: "#69301f", night: "#3d2224"} as const;

/** Stone tablet with one big character. broken: the top half lies on the ground. */
export const Stele: React.FC<{x: number; y: number; s?: number; blood?: boolean; broken?: boolean; tortoise?: boolean; char?: string; night?: boolean}> = ({x, y, s = 1, blood, broken, tortoise, char = "鎮", night}) => {
  const stone = night ? "#77787f" : "#a9a69c";
  const dark = night ? "#55565e" : "#85827a";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <ellipse cx={0} cy={6} rx={130} ry={16} fill="#000" opacity={0.28} />
      {tortoise ? (
        <g>
          <Path d="M 104 -34 Q 150 -66 168 -40 Q 172 -18 140 -12 L 100 -8 Z" fill={dark} sw={5} />
          <circle cx={150} cy={-40} r={4} fill={LINE} />
          <Path d="M -118 0 Q -128 -66 0 -72 Q 128 -66 118 0 Z" fill={dark} sw={5} />
          <Path d="M -70 -10 L -44 -48 H 44 L 70 -10 M 0 -48 V -8" sw={3} opacity={0.6} />
        </g>
      ) : (
        <Path d="M -92 0 L -80 -34 H 80 L 92 0 Z" fill={dark} sw={5} />
      )}
      <g transform={`translate(0 ${tortoise ? -62 : -30})`}>
        {broken ? (
          <g>
            <Path d="M -68 0 V -96 L -40 -74 L -12 -118 L 20 -84 L 44 -108 L 68 -90 V 0 Z" fill={stone} sw={5} />
            <g transform="translate(168 14) rotate(78)">
              <Path d="M -68 0 L -40 22 L -12 -22 L 20 12 L 44 -12 L 68 6 V -118 Q 0 -182 -68 -118 Z" fill={stone} sw={5} />
              <text x={0} y={-40} textAnchor="middle" fontSize={92} fontWeight={800} fill="#5a1512" fontFamily={CJK}>{char}</text>
            </g>
            {[[-120, 0], [104, 16], [60, 26]].map(([cx, cy]) => <Path key={cx} d={`M ${cx} ${cy} l 10 -16 l 20 2 l 6 14 Z`} fill={dark} sw={3} />)}
          </g>
        ) : (
          <g>
            <Path d="M -68 0 V -196 Q -62 -246 0 -256 Q 62 -246 68 -196 V 0 Z" fill={stone} sw={5} />
            <Path d="M -52 -12 V -190 Q -46 -230 0 -238 Q 46 -230 52 -190 V -12 Z" sw={3} stroke={dark} />
            {tortoise ? (
              [-32, -12, 8, 28].map((lx) => <line key={lx} x1={lx} y1={-178} x2={lx} y2={-34} stroke={dark} strokeWidth={6} strokeDasharray="12 7" />)
            ) : (
              <text x={0} y={-88} textAnchor="middle" fontSize={104} fontWeight={800} fill={night ? "#3a1416" : "#6a1a16"} fontFamily={CJK}>{char}</text>
            )}
          </g>
        )}
        {blood ? (
          <g fill="#8e1318">
            <path d={broken ? "M -60 -80 Q -44 -20 -52 0 H -30 Q -28 -40 -34 -76 Z" : "M -56 -196 Q -30 -170 -44 -70 Q -46 -40 -50 0 H -28 Q -18 -90 -14 -150 Q 6 -176 20 -120 Q 26 -60 22 -20 L 38 -20 Q 44 -110 50 -190 Q 0 -230 -56 -196 Z"} opacity={0.88} />
            <ellipse cx={0} cy={34} rx={118} ry={13} opacity={0.75} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Đình: curved tiled roof with raised corners, dragons on the ridge, wooden front with a lit altar inside. */
export const DinhHall: React.FC<{x: number; y: number; s?: number; time: DrawnSpec["time"]; frame: number; uid: string; open?: boolean; ruined?: boolean}> = ({x, y, s = 1, time, frame, uid, open = true, ruined}) => {
  const lit = time !== "day";
  const roof = TILE[time];
  const dk = TILE_DK[time];
  const wood = WOODC[time];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <Path d="M -640 0 L -620 -44 H 620 L 640 0 Z" fill={time === "night" ? "#4c4a50" : "#b3a692"} sw={5} />
      <rect x={-560} y={-250} width={1120} height={208} fill={wood} stroke={LINE} strokeWidth={5} />
      {[-446, -223, 0, 223, 446].map((cx, i) => {
        const mid = i === 2;
        return (
          <g key={cx}>
            <rect x={cx - 82} y={-234} width={164} height={190} fill={mid && open ? (lit ? "#ffb558" : "#3a1c14") : time === "night" ? "#2f1a1c" : "#5e2a1a"} stroke={LINE} strokeWidth={4} />
            {mid && open ? (
              <g>
                {lit ? <Glow id={`${uid}hall`} x={cx} y={-140} r={230} color="#ffb04a" opacity={0.6} /> : null}
                <rect x={cx - 48} y={-104} width={96} height={60} fill="#a3241c" stroke={LINE} strokeWidth={4} />
                <circle cx={cx} cy={-126} r={20} fill="#e0b04a" stroke={LINE} strokeWidth={4} />
              </g>
            ) : (
              [-54, -18, 18, 54].map((dx) => <line key={dx} x1={cx + dx} y1={-228} x2={cx + dx} y2={-50} stroke={LINE} strokeWidth={3} opacity={0.6} />)
            )}
          </g>
        );
      })}
      {[-556, -334, -112, 112, 334, 556].map((px) => <g key={px}><rect x={px - 15} y={-262} width={30} height={220} fill={time === "night" ? "#5a2426" : "#a3301f"} stroke={LINE} strokeWidth={5} /><rect x={px - 24} y={-52} width={48} height={14} fill="#9a9184" stroke={LINE} strokeWidth={4} /></g>)}
      <Path d="M -150 -262 H 150 V -218 H -150 Z" fill="#8e1e18" sw={4} />
      <text x={0} y={-228} textAnchor="middle" fontSize={34} fontWeight={800} fill="#f0c65a" fontFamily={CJK} letterSpacing={12}>亭鄉</text>
      {/* roof: low sweeping eaves, corners curled up */}
      <Path d="M -742 -318 Q -700 -262 -610 -254 H 610 Q 700 -262 742 -318 Q 640 -330 520 -478 Q 0 -506 -520 -478 Q -640 -330 -742 -318 Z" fill={roof} sw={7} />
      {Array.from({length: 25}, (_, i) => {
        const u = -1 + (i + 0.5) / 12.5;
        return <path key={i} d={`M ${u * 505} -480 Q ${u * 560} -340 ${u * 630} -258`} fill="none" stroke={dk} strokeWidth={5} opacity={0.75} />;
      })}
      <path d="M -668 -290 Q -560 -276 0 -276 Q 560 -276 668 -290" fill="none" stroke={dk} strokeWidth={7} opacity={0.8} />
      <Path d="M -540 -470 Q 0 -500 540 -470 L 544 -500 Q 0 -528 -544 -500 Z" fill={time === "night" ? "#6b5a4c" : "#d9c39a"} sw={5} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <Path d={`M ${d * 540} -494 Q ${d * 580} -520 ${d * 560} -556 Q ${d * 606} -540 ${d * 604} -500 Q ${d * 590} -474 ${d * 544} -476 Z`} fill={time === "night" ? "#6b5a4c" : "#d9c39a"} sw={5} />
          <Path d={`M ${d * 60} -514 q ${d * 60} -40 ${d * 110} -8 q ${d * 34} 12 ${d * 58} -14 q ${d * 4} 40 ${-d * 60} 40 q ${-d * 60} -10 ${-d * 108} -18 Z`} fill={time === "night" ? "#5a6a5c" : "#6d9a6a"} sw={4} />
        </g>
      ))}
      <circle cx={0} cy={-548} r={26} fill={time === "night" ? "#b9a24e" : "#f0b83a"} stroke={LINE} strokeWidth={5} />
      {ruined ? <Path d="M 130 -492 L 210 -400 L 170 -350 L 290 -300 L 330 -410 L 300 -490 Z" fill="#17131a" sw={5} /> : null}
    </g>
  );
};

/** Brick court in perspective. */
const BrickCourt: React.FC<{time: DrawnSpec["time"]; y0?: number}> = ({time, y0 = BASE - 40}) => {
  const [a, l] = time === "night" ? ["#4b3a40", "#2f252b"] : time === "dusk" ? ["#a5684c", "#7c4632"] : ["#c08565", "#97604a"];
  const rows = [y0, y0 + 24, y0 + 56, y0 + 98, y0 + 152, y0 + 222, y0 + 320];
  return (
    <g>
      <rect x={-60} y={y0} width={2040} height={1160 - y0} fill={a} />
      <g stroke={l} strokeWidth={3} opacity={0.6}>
        {rows.slice(1).map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} />)}
        {Array.from({length: 23}, (_, i) => { const u = i - 11; return <line key={i} x1={960 + u * 110} y1={y0} x2={960 + u * 250} y2={1160} />; })}
      </g>
      <line x1={-60} y1={y0} x2={1980} y2={y0} stroke={LINE} strokeWidth={4} opacity={0.6} />
    </g>
  );
};

/**
 * Great village tree with one BARE side branch people can sit or stand on (its top edge: y ≈ 440 at s = 1, base BASE),
 * reaching `dir` (-1 left, 1 right) up to 620 px. kind: de (bodhi) | da (banyan, hanging roots) | gao (kapok: thorns, red flowers)
 */
const BigTree: React.FC<{x: number; time: DrawnSpec["time"]; kind: "de" | "da" | "gao"; frame: number; dir?: 1 | -1; seed: number}> = ({x, time, kind, frame, dir = -1, seed}) => {
  const night = time === "night";
  const bark = night ? "#3b322f" : time === "dusk" ? "#66493a" : kind === "gao" ? "#9a8876" : "#77593f";
  const barkDk = night ? "#241d1c" : time === "dusk" ? "#452f26" : kind === "gao" ? "#6f5f50" : "#523a28";
  const leaf = night ? ["#122622", "#1b352d", "#28483a"] : time === "dusk" ? ["#2c4a2a", "#426a34", "#658a42"] : ["#2f6432", "#478540", "#6ea652"];
  const sway = Math.sin(frame / 50) * 4;
  const blob = (cx: number, cy: number, r: number, c: number, k: string) => (
    <path key={k} d={`M ${cx - r} ${cy} q ${-r * 0.1} ${-r * 0.5} ${r * 0.42} ${-r * 0.52} q ${r * 0.16} ${-r * 0.4} ${r * 0.62} ${-r * 0.26} q ${r * 0.5} ${-r * 0.22} ${r * 0.68} ${r * 0.26} q ${r * 0.44} ${r * 0.18} ${r * 0.2} ${r * 0.56} q ${-r * 0.3} ${r * 0.34} ${-r * 0.72} ${r * 0.2} q ${-r * 0.44} ${r * 0.24} ${-r * 0.78} ${-r * 0.02} q ${-r * 0.3} ${r * 0.06} ${-r * 0.42} ${-r * 0.22} Z`} fill={leaf[c]} stroke={LINE} strokeWidth={c === 0 ? 6 : c === 1 ? 4 : 0} />
  );
  const crown: [number, number, number, number][] = [
    [-520, 190, 230, 0], [-250, 70, 280, 0], [40, 20, 300, 0], [330, 70, 280, 0], [560, 200, 220, 0],
    [-430, 150, 190, 1], [-150, 60, 230, 1], [160, 40, 230, 1], [440, 140, 190, 1],
    [-480, 100, 110, 2], [-220, 10, 130, 2], [90, -40, 130, 2], [380, 60, 120, 2],
  ];
  const sparse = kind === "gao";
  return (
    <g transform={`translate(${x} 0)`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={BASE + 14} rx={420} ry={34} fill="#000" opacity={0.25} />
      <g transform={`translate(${sway} 0)`}>{crown.filter((c) => (sparse ? c[3] !== 0 : c[3] === 0)).map(([cx, cy, r, c], i) => blob(sparse ? cx * 0.9 : cx, cy, sparse ? r * 0.72 : r, c, `b${i}`))}</g>
      {/* limbs going up into the crown */}
      {([[-60, 330, -300, 110], [40, 300, 90, 40], [70, 350, 340, 120]] as const).map(([a, b, c, d]) => (
        <g key={c} fill="none"><path d={`M ${a} ${b + 160} Q ${(a + c) / 2} ${b} ${c} ${d}`} stroke={LINE} strokeWidth={66} /><path d={`M ${a} ${b + 90} Q ${(a + c) / 2} ${b} ${c} ${d}`} stroke={bark} strokeWidth={55} /></g>
      ))}
      <Path d={`M -150 ${BASE + 18} Q -96 700 -98 420 Q -98 300 -56 120 H 66 Q 106 300 104 430 Q 108 700 168 ${BASE + 18} Q 100 ${BASE - 6} 66 ${BASE + 22} Q 20 ${BASE - 10} -22 ${BASE + 24} Q -70 ${BASE - 6} -150 ${BASE + 18} Z`} fill={bark} sw={7} />
      {/* the limbs grow out of the trunk: cover its flat top */}
      {([[-60, 330, -300, 110], [40, 300, 90, 40], [70, 350, 340, 120]] as const).map(([a, b, c, d]) => (
        <path key={`t${c}`} d={`M ${a * 0.8} ${b + 130} Q ${(a + c) / 2} ${b} ${c} ${d}`} fill="none" stroke={bark} strokeWidth={54} />
      ))}
      {/* the bare branch: top edge at y = 440 */}
      <g transform={`scale(${dir} 1)`}>
        <Path d="M 60 452 Q 200 430 340 440 Q 500 436 628 410 Q 640 420 628 432 Q 500 472 340 482 Q 190 486 60 560 Z" fill={bark} sw={7} />
        <Path d="M 120 494 Q 260 460 420 462" sw={4} stroke={barkDk} />
        {kind !== "gao" ? <g transform="translate(610 396)">{[[0, 0], [28, -16], [30, 14], [54, 2]].map(([a, b]) => <ellipse key={`${a}${b}`} cx={a} cy={b} rx={24} ry={14} fill={leaf[1]} stroke={LINE} strokeWidth={3} />)}</g> : null}
      </g>
      <path d={`M -58 ${BASE - 40} Q -34 640 -48 470 M 8 ${BASE - 30} Q 22 620 6 380 M 66 ${BASE - 40} Q 52 650 62 480`} fill="none" stroke={barkDk} strokeWidth={6} opacity={0.8} />
      {kind === "gao" ? Array.from({length: 26}, (_, i) => { const tx = -80 + rnd(seed, `tx${i}`) * 160; const ty = 400 + rnd(seed, `ty${i}`) * 380; return <path key={i} d={`M ${tx - 9} ${ty + 6} L ${tx + (i % 2 ? 6 : -6)} ${ty - 15} L ${tx + 9} ${ty + 6} Z`} fill={barkDk} stroke={LINE} strokeWidth={2.5} />; }) : null}
      <g transform={`translate(${sway * 1.4} 0)`}>
        {sparse ? null : crown.filter((c) => c[3] !== 0).map(([cx, cy, r, c], i) => blob(cx, cy, r, c, `f${i}`))}
        {sparse ? Array.from({length: 26}, (_, i) => <g key={i} transform={`translate(${-520 + rnd(seed, `gx${i}`) * 1040} ${10 + rnd(seed, `gy${i}`) * 240})`}><circle r={15} fill={night ? "#7a2422" : "#d8352a"} stroke={LINE} strokeWidth={3} /><circle r={5} fill="#f3c04a" /></g>) : null}
      </g>
      {kind === "da" ? [-500, -430, -330, 210, 300, 390, 470].map((rx, i) => <path key={rx} d={`M ${rx} 250 q ${Math.sin(frame / 30 + i) * 8} 120 ${Math.sin(frame / 34 + i) * 12} ${rx < 0 ? 130 + (i % 3) * 24 : 260 + (i % 3) * 60}`} fill="none" stroke={barkDk} strokeWidth={7} />) : null}
    </g>
  );
};

const FarVillage: React.FC<{spec: DrawnSpec; frame: number; bamboo?: boolean}> = ({spec, frame, bamboo = true}) => {
  const c = spec.time === "night" ? "#18243a" : spec.time === "dusk" ? "#8a4a3a" : "#9cc3a0";
  return (
    <g>
      <Hills y={690} color={c} seed={spec.seed} k="v" />
      {bamboo ? [90, 330, 1610, 1850].map((x) => <BambooGrove key={x} x={x} y={BASE - 30} s={0.86} frame={frame} night={spec.time === "night"} />) : null}
    </g>
  );
};
const EARTH = {day: "#b08d62", dusk: "#8d6244", night: "#3a3438"} as const;
const GRASS = {day: "#8bab5a", dusk: "#7d7a42", night: "#2b3b36"} as const;

export const DinhYard: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      <FarVillage spec={spec} frame={frame} />
      {/* crown of the bodhi tree behind the roof */}
      <g transform="translate(560 40)"><BigTree x={760} time={spec.time} kind="de" frame={frame} seed={spec.seed} dir={1} /></g>
      {behind}
      <DinhHall x={960} y={BASE - 20} time={spec.time} frame={frame} uid={uid} open={!on(spec, "shut")} ruined={on(spec, "ruined")} s={1.02} />
      <BrickCourt time={spec.time} />
      <Stele x={170} y={BASE + 24} s={0.94} tortoise night={night} />
      {on(spec, "tran") ? <Stele x={1720} y={BASE + 24} s={0.98} night={night} blood={on(spec, "blood")} broken={on(spec, "broken")} /> : null}
      {on(spec, "birds") ? <DeadBirds seed={spec.seed} x={1500} y={BASE + 52} w={760} n={26} /> : null}
    </g>
  );
};

/** Little birds lying on their backs, blood under them. */
const DeadBirds: React.FC<{seed: number; x: number; y: number; w: number; n: number}> = ({seed, x, y, w, n}) => (
  <g strokeLinejoin="round">
    {Array.from({length: n}, (_, i) => {
      const bx = x + (rnd(seed, `bx${i}`) - 0.5) * w;
      const by = y + rnd(seed, `by${i}`) * 66;
      return (
        <g key={i} transform={`translate(${bx} ${by}) scale(${rnd(seed, `bf${i}`) > 0.5 ? 1 : -1} 1) rotate(${rnd(seed, `br${i}`) * 26 - 13})`}>
          <ellipse cx={-6} cy={8} rx={34} ry={8} fill="#8e1318" opacity={0.75} />
          <path d="M -30 4 Q -14 -18 12 -12 Q 26 -8 24 4 Q 0 14 -30 4 Z" fill={["#7a5a3c", "#4a4650", "#8d8a80"][i % 3]} stroke={LINE} strokeWidth={3} />
          <path d="M -10 -10 l -4 -14 M 0 -12 l 4 -14" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={26} cy={-2} r={8} fill={["#7a5a3c", "#4a4650", "#8d8a80"][i % 3]} stroke={LINE} strokeWidth={3} />
          <path d="M 33 -3 l 10 2 l -10 4 Z" fill="#d9922e" stroke={LINE} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

export const DinhInterior: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const night = spec.time !== "day";
  const wall = night ? "#4a2f26" : "#8a5a3c";
  const dead = on(spec, "incense_out");
  const green = on(spec, "green");
  const door = on(spec, "door_open") ? "open" : on(spec, "gap") ? "gap" : "shut";
  const outside = night ? "#101a38" : "#bfe0ea";
  const pillar = (x: number, w: number) => (
    <g key={x}>
      <rect x={x - w / 2} y={-60} width={w} height={BASE + 40} fill={night ? "#7c2018" : "#a52c1f"} stroke={LINE} strokeWidth={6} />
      <rect x={x - w / 2 + 9} y={-60} width={w * 0.18} height={BASE + 40} fill="#fff" opacity={0.13} />
      <path d={`M ${x - w / 2} 300 q ${w / 2} 40 ${w} 0 M ${x - w / 2} 330 q ${w / 2} 40 ${w} 0`} fill="none" stroke="#d9ad4c" strokeWidth={6} />
      <Path d={`M ${x - w / 2 - 14} ${BASE + 6} L ${x - w / 2 - 4} ${BASE - 34} H ${x + w / 2 + 4} L ${x + w / 2 + 14} ${BASE + 6} Z`} fill="#9a9184" sw={5} />
    </g>
  );
  return (
    <g>
      <rect x={-60} y={-60} width={2040} height={BASE + 60} fill={wall} />
      {Array.from({length: 17}, (_, i) => <line key={i} x1={i * 120} y1={-60} x2={i * 120} y2={BASE - 30} stroke={LINE} strokeWidth={4} opacity={0.35} />)}
      <rect x={-60} y={96} width={2040} height={44} fill={night ? "#38201a" : "#643621"} stroke={LINE} strokeWidth={5} />
      {/* altar in the middle-left */}
      {night ? <Glow id={`${uid}al`} x={700} y={420} r={640} color={green ? "#3dff8a" : "#ffad4a"} opacity={dead ? 0.12 : 0.5} /> : null}
      <Box x={430} y={150} w={540} h={92} fill="#8e1e18" sw={6} />
      <rect x={444} y={164} width={512} height={64} fill="none" stroke="#e0b04a" strokeWidth={5} />
      <text x={700} y={218} textAnchor="middle" fontSize={62} fontWeight={800} fill="#f0c65a" fontFamily={CJK} letterSpacing={34}>聖躬萬歲</text>
      {[384, 1016].map((x, i) => <g key={x}><Box x={x - 36} y={262} w={72} h={360} fill="#8e1e18" sw={5} />{["福", "德", "安", "民"].map((c, k) => <text key={k} x={x} y={336 + k * 78} textAnchor="middle" fontSize={50} fontWeight={800} fill="#f0c65a" fontFamily={CJK}>{i ? ["國", "泰", "神", "靈"][k] : c}</text>)}</g>)}
      <Path d="M 470 610 Q 480 300 560 276 H 840 Q 920 300 930 610 Z" fill={night ? "#2c1513" : "#4a2018"} sw={6} />
      <Path d="M 640 600 V 420 Q 640 330 700 318 Q 760 330 760 420 V 600 Z" fill="#b8322a" sw={5} />
      <Path d="M 640 470 H 760 M 668 420 H 732 M 660 520 H 740" sw={5} stroke="#e0b04a" />
      <circle cx={700} cy={380} r={26} fill="#e0b04a" stroke={LINE} strokeWidth={5} />
      <Box x={440} y={600} w={520} h={34} fill="#9c2a20" sw={6} />
      <Path d="M 460 634 H 940 L 924 806 H 476 Z" fill="#7c2018" sw={6} />
      <Path d="M 500 660 H 900 M 520 720 q 60 -50 90 0 t 90 0 t 90 0 t 90 0" sw={7} stroke="#d9ad4c" />
      {[540, 860].map((x) => (green ? <g key={x}><rect x={x - 9} y={540} width={18} height={60} fill="#c8372f" stroke={LINE} strokeWidth={4} /><Glow id={`${uid}gr${x}`} x={x} y={480} r={190} color="#3dff8a" opacity={0.75} /><path d={`M ${x - 26} 540 Q ${x - 34 + Math.sin(frame / 4) * 8} 460 ${x} ${390 + Math.sin(frame / 3) * 20} Q ${x + 34 + Math.sin(frame / 5) * 8} 460 ${x + 26} 540 Z`} fill="#38e07a" stroke="#0f5a34" strokeWidth={4} /><path d={`M ${x - 11} 540 Q ${x - 12} 490 ${x} 460 Q ${x + 12} 490 ${x + 11} 540 Z`} fill="#d8ffe2" /></g> : dead ? <rect key={x} x={x - 9} y={540} width={18} height={60} fill="#c8372f" stroke={LINE} strokeWidth={4} /> : <Candle key={x} x={x} y={600} frame={frame} id={`${uid}c${x}`} s={1.25} />))}
      {dead ? (
        <g><Path d="M 652 560 H 748 Q 746 600 722 602 H 678 Q 654 600 652 560 Z" fill="#d9e2e8" sw={5} /><path d="M 686 560 V 538 M 700 560 V 540 M 714 560 V 536" stroke="#a5352a" strokeWidth={5} /></g>
      ) : (
        <IncenseBowl x={700} y={600} frame={frame} s={1.4} />
      )}
      {/* heavy two-leaf door on the right */}
      <Box x={1386} y={216} w={428} h={BASE - 236} fill="#2c1713" sw={7} />
      <rect x={1410} y={240} width={380} height={BASE - 264} fill={outside} />
      {door !== "shut" && behind ? <g><clipPath id={`${uid}dc`}><rect x={door === "open" ? 1410 : 1580} y={240} width={door === "open" ? 380 : 40} height={BASE - 264} /></clipPath><g clipPath={`url(#${uid}dc)`}>{behind}</g></g> : null}
      {[0, 1].map((k) => {
        const x = door === "open" ? (k ? 1734 : 1410) : k ? (door === "gap" ? 1618 : 1600) : 1410;
        const w = door === "open" ? 56 : door === "gap" ? 172 : 190;
        return (
          <g key={k}>
            <Box x={x} y={240} w={w} h={BASE - 264} fill={night ? "#5b3122" : "#7d452b"} sw={6} r={2} />
            {door === "open" ? null : <><Path d={`M ${x + 20} 270 h ${w - 40} v 150 h ${-(w - 40)} Z M ${x + 20} 450 h ${w - 40} v 320 h ${-(w - 40)} Z`} sw={4} opacity={0.6} /><circle cx={k ? x + 18 : x + w - 18} cy={530} r={11} fill="#c9962f" stroke={LINE} strokeWidth={4} /></>}
          </g>
        );
      })}
      {door === "shut" ? <Box x={1450} y={560} w={300} h={30} fill="#8a5a34" sw={5} /> : null}
      <rect x={-60} y={BASE - 30} width={2040} height={360} fill={night ? "#5c4438" : "#a87a5c"} />
      <g stroke={LINE} strokeWidth={3} opacity={0.28}>
        {[BASE + 2, BASE + 44, BASE + 100, BASE + 172].map((y) => <line key={y} x1={-60} y1={y} x2={1980} y2={y} />)}
        {Array.from({length: 17}, (_, i) => <line key={i} x1={960 + (i - 8) * 130} y1={BASE - 30} x2={960 + (i - 8) * 240} y2={1140} />)}
      </g>
      <line x1={-60} y1={BASE - 30} x2={1980} y2={BASE - 30} stroke={LINE} strokeWidth={5} />
      {[210, 1220].map((x) => pillar(x, 84))}
      {on(spec, "mat") ? <g><Path d="M 1010 890 H 1500 L 1580 960 H 960 Z" fill="#d9c07a" sw={5} /><path d="M 1000 902 H 1514 M 984 926 H 1540 M 972 944 H 1562" stroke="#b0402e" strokeWidth={5} /></g> : null}
    </g>
  );
};

export const DinhBack: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      <FarVillage spec={spec} frame={frame} />
      {behind}
      <Ground fill={EARTH[spec.time]} />
      {/* back corner of the hall */}
      <g transform="translate(-300 0)"><DinhHall x={150} y={BASE - 14} time={spec.time} frame={frame} uid={uid} open={false} s={0.98} /></g>
      <BigTree x={1240} time={spec.time} kind="de" frame={frame} seed={spec.seed} dir={-1} />
      {on(spec, "tran") ? <Stele x={1600} y={BASE + 30} s={0.96} night={night} blood={on(spec, "blood")} broken={on(spec, "broken")} /> : null}
      {[120, 420, 900, 1420, 1860].map((x) => <GrassTuft key={x} x={x} y={BASE + 20} night={night} />)}
    </g>
  );
};

export const PondNghe: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const t = spec.time;
  const night = t === "night";
  const dry = on(spec, "drained");
  const water = dry ? (night ? "#3a3230" : "#7d6248") : night ? "#143034" : t === "dusk" ? "#5e5a3c" : "#4f8a74";
  return (
    <g>
      <Sky time={t} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      <FarVillage spec={spec} frame={frame} />
      <g transform="translate(1180 -46) scale(0.62)"><BigTree x={820} time={t} kind="de" frame={frame} seed={spec.seed} dir={1} /></g>
      <DinhHall x={1390} y={724} time={t} frame={frame} uid={uid} s={0.56} />
      {on(spec, "tran") ? <Stele x={1010} y={738} s={0.42} night={night} broken={on(spec, "broken")} /> : null}
      <rect x={-60} y={716} width={2040} height={440} fill={GRASS[t]} />
      <line x1={-60} y1={716} x2={1980} y2={716} stroke={LINE} strokeWidth={4} opacity={0.5} />
      {/* the pond */}
      <ellipse cx={900} cy={812} rx={800} ry={78} fill={night ? "#2a2524" : "#8a6a48"} stroke={LINE} strokeWidth={6} />
      <ellipse cx={900} cy={817} rx={772} ry={66} fill={water} stroke={LINE} strokeWidth={4} />
      {dry ? (
        <g>{Array.from({length: 13}, (_, i) => <path key={i} d={`M ${240 + i * 105} ${790 + (i % 3) * 22} q 26 -12 54 0`} fill="none" stroke={night ? "#251f1e" : "#5e4732"} strokeWidth={6} strokeLinecap="round" />)}<ellipse cx={900} cy={830} rx={260} ry={18} fill={night ? "#1b3a3e" : "#6fa394"} opacity={0.8} /></g>
      ) : (
        <g>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${300 + i * 330 + Math.sin(frame / 30 + i) * 16} ${794 + (i % 2) * 34} h 120`} stroke="#d6f0e6" strokeWidth={5} opacity={0.35} strokeLinecap="round" />)}
          {Array.from({length: 84}, (_, i) => { const a = rnd(spec.seed, `pa${i}`) * 6.283; const r = 0.5 + rnd(spec.seed, `pr${i}`) * 0.46; return <ellipse key={i} cx={900 + Math.cos(a) * 764 * r + Math.sin(frame / 40 + i) * 3} cy={817 + Math.sin(a) * 62 * r} rx={14} ry={5} fill={night ? "#2f5a42" : i % 3 ? "#8fbf55" : "#6fa443"} stroke={LINE} strokeWidth={1.5} />; })}
        </g>
      )}
      {on(spec, "blood") ? <ellipse cx={1130} cy={826} rx={250} ry={26} fill="#8e1318" opacity={0.6} /> : null}
      {on(spec, "ash") ? <g>{Array.from({length: 40}, (_, i) => <ellipse key={i} cx={560 + rnd(spec.seed, `as${i}`) * 700} cy={796 + rnd(spec.seed, `at${i}`) * 46} rx={9} ry={3.5} fill="#cfcac2" />)}</g> : null}
      {behind}
      {/* washing steps */}
      <g>{[0, 1, 2].map((i) => <Box key={i} x={214 - i * 16} y={806 + i * 28} w={230 + i * 32} h={28} fill={night ? "#5b5a60" : "#b7ad9b"} r={2} sw={4} />)}</g>
      <rect x={-60} y={892} width={2040} height={300} fill={EARTH[t]} />
      <path d={`M -60 892 ${"q 30 -16 60 0 q 30 10 60 0 ".repeat(17)}`} fill="none" stroke={LINE} strokeWidth={4} opacity={0.5} />
      {[60, 620, 1180, 1500, 1840].map((x) => <GrassTuft key={x} x={x} y={900} night={night} />)}
    </g>
  );
};

export const GaoTree: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      <FarVillage spec={spec} frame={frame} bamboo={false} />
      {[1500, 1690, 1880].map((x) => <BambooGrove key={x} x={x} y={BASE - 36} s={0.7} frame={frame} night={night} />)}
      <rect x={-60} y={744} width={2040} height={60} fill={night ? "#28402f" : spec.time === "dusk" ? "#9a8a3e" : "#a9c25a"} />
      {behind}
      <Ground fill={EARTH[spec.time]} />
      <BigTree x={960} time={spec.time} kind="gao" frame={frame} seed={spec.seed} dir={1} />
      {[90, 380, 1300, 1560, 1820].map((x) => <GrassTuft key={x} x={x} y={BASE + 18} night={night} />)}
    </g>
  );
};

export const DaTree: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const t = spec.time;
  const night = t === "night";
  const brick = night ? "#54403e" : t === "dusk" ? "#9c6248" : "#c08a68";
  return (
    <g>
      <Sky time={t} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      <FarVillage spec={spec} frame={frame} />
      {behind}
      <Ground fill={GRASS[t]} />
      <path d={`M 40 ${BASE - 40} H 420 L 760 1160 H -200 Z`} fill={EARTH[t]} stroke={LINE} strokeWidth={4} />
      {/* brick village gate */}
      <g strokeLinejoin="round">
        <Path d={`M 30 ${BASE} V 420 H 430 V ${BASE} H 320 V 610 Q 230 520 140 610 V ${BASE} Z`} fill={brick} sw={6} />
        <Path d="M 0 424 Q 30 392 60 330 H 400 Q 430 392 460 424 Z" fill={TILE[t]} sw={6} />
        <Path d="M 90 330 V 262 H 370 V 330 Z" fill={brick} sw={5} /><Path d="M 60 268 Q 90 240 110 196 H 350 Q 370 240 400 268 Z" fill={TILE[t]} sw={6} />
        <Path d="M 128 448 H 332 V 500 H 128 Z" fill="#e8d9b0" sw={4} /><text x={230} y={487} textAnchor="middle" fontSize={36} fontWeight={800} fill="#6a1a16" fontFamily={CJK} letterSpacing={10}>里仁門</text>
        <Path d="M 36 640 H 136 M 36 720 H 136 M 326 640 H 426 M 326 720 H 426 M 36 560 H 120 M 340 560 H 426" sw={3} opacity={0.35} />
      </g>
      <BigTree x={1290} time={t} kind="da" frame={frame} seed={spec.seed} dir={-1} />
      {[560, 860, 1560, 1840].map((x) => <GrassTuft key={x} x={x} y={BASE + 22} night={night} />)}
    </g>
  );
};

export const Battlefield: React.FC<SetProps> = ({spec, frame, uid, behind}) => (
  <g>
    <linearGradient id={`${uid}bf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3a0c14" /><stop offset="70%" stopColor="#b5342a" /><stop offset="100%" stopColor="#e88a4a" /></linearGradient>
    <rect x={-60} y={-60} width={2040} height={1000} fill={`url(#${uid}bf)`} />
    <circle cx={1420} cy={300} r={104} fill="#ffd9a0" opacity={0.85} />
    <Hills y={650} color="#6a1f20" seed={spec.seed} k="b1" />
    <Hills y={720} color="#4a171b" seed={spec.seed} k="b2" />
    {[200, 620, 1180, 1700].map((x, i) => <g key={x}><Smoke x={x} y={720} frame={frame} h={420} phase={i} color="#2a1416" sw={34} /><Flame x={x} y={724} s={1.5} frame={frame} phase={i} /></g>)}
    {behind}
    <Ground fill="#5e2b22" />
    {[110, 480, 1370, 1790].map((x, i) => (
      <g key={x} transform={`translate(${x} ${BASE + 10}) rotate(${[-10, 14, -16, 9][i]})`} strokeLinejoin="round">
        <line x1={0} y1={0} x2={0} y2={-390} stroke={LINE} strokeWidth={13} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={-390} stroke="#7a4a2a" strokeWidth={6} />
        {i % 2 ? <path d="M -12 -386 L 0 -440 L 12 -386 Z" fill="#c9d1da" stroke={LINE} strokeWidth={4} /> : <path d={`M 0 -386 Q 70 ${-410 + Math.sin(frame / 8 + i) * 12} 150 -372 L 118 -326 L 146 -284 Q 70 ${-310 + Math.sin(frame / 8 + i) * 12} 0 -270 Z`} fill={i ? "#c99a2c" : "#2c5b94"} stroke={LINE} strokeWidth={5} />}
      </g>
    ))}
    {[300, 760, 1160, 1590].map((x, i) => <path key={x} d={`M ${x} ${BASE + 4 + (i % 2) * 10} q 40 -40 96 -22 q 50 -14 84 18 Z`} fill={i % 2 ? "#6e5a2a" : "#24406a"} stroke={LINE} strokeWidth={5} strokeLinejoin="round" />)}
  </g>
);

export const GateYard: React.FC<SetProps> = ({spec, frame, uid, behind}) => {
  const t = spec.time;
  const night = t === "night";
  const wall = night ? "#6a6058" : t === "dusk" ? "#c08d62" : "#dcc396";
  const cap = night ? "#4c443f" : t === "dusk" ? "#96613f" : "#b28a5a";
  const iron = night ? "#23303a" : "#2f5a56";
  const gate = on(spec, "gate_broken") ? "broken" : on(spec, "gate_open") ? "open" : "shut";
  const leaf = (k: 0 | 1) => (
    <g>
      <rect x={0} y={0} width={204} height={452} fill="none" stroke={LINE} strokeWidth={22} /><rect x={0} y={0} width={204} height={452} fill="none" stroke={iron} strokeWidth={13} />
      {[34, 68, 102, 136, 170].map((x) => <g key={x}><line x1={x} y1={-34} x2={x} y2={452} stroke={LINE} strokeWidth={13} /><line x1={x} y1={-30} x2={x} y2={452} stroke={iron} strokeWidth={6} /><path d={`M ${x - 11} -30 L ${x} -60 L ${x + 11} -30 Z`} fill={iron} stroke={LINE} strokeWidth={4} /></g>)}
      <rect x={0} y={292} width={204} height={160} fill={iron} stroke={LINE} strokeWidth={6} /><path d="M 24 316 H 180 V 428 H 24 Z" fill="none" stroke={LINE} strokeWidth={4} opacity={0.6} />
      <circle cx={k ? 26 : 178} cy={250} r={13} fill="#c9962f" stroke={LINE} strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <Sky time={t} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={on(spec, "storm")} />
      {[120, 420, 1500, 1800].map((x) => <BambooGrove key={x} x={x} y={BASE - 60} s={1.02} frame={frame} night={night} />)}
      <rect x={700} y={700} width={520} height={160} fill={EARTH[t]} />
      {behind}
      {/* 2 m wall on both sides of the gate */}
      {[[-60, 706], [1214, 1980]].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={410} width={b - a} height={BASE - 400} fill={wall} stroke={LINE} strokeWidth={6} />
          <rect x={a} y={BASE - 80} width={b - a} height={90} fill={cap} opacity={0.55} />
          <rect x={a - 6} y={384} width={b - a + 12} height={34} fill={cap} stroke={LINE} strokeWidth={6} />
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${a + 50 + i * 104} ${480 + (i % 3) * 90} h 62 v 26 h -62`} fill="none" stroke={LINE} strokeWidth={3} opacity={0.22} />)}
        </g>
      ))}
      {[706, 1214].map((x) => <g key={x}><rect x={x - 38} y={318} width={76} height={BASE - 304} fill={wall} stroke={LINE} strokeWidth={6} /><rect x={x - 52} y={292} width={104} height={32} fill={cap} stroke={LINE} strokeWidth={6} /><circle cx={x} cy={264} r={28} fill={cap} stroke={LINE} strokeWidth={6} /></g>)}
      <BrickCourt time={t} y0={BASE - 6} />
      {gate === "shut" ? <><g transform="translate(750 374)">{leaf(0)}</g><g transform="translate(966 374)">{leaf(1)}</g></> : gate === "open" ? <><g transform="translate(750 374) skewY(12) scale(0.34 1)">{leaf(0)}</g><g transform="translate(1170 374) skewY(-12) scale(-0.34 1)">{leaf(1)}</g></> : <><g transform="translate(720 420) rotate(-11) skewY(9) scale(0.62 1)">{leaf(0)}</g><g transform="translate(1120 912) rotate(8) skewX(-46) scale(1.1 0.2)">{leaf(1)}</g></>}
      {/* open-air incense pillar of the house, where the family burns incense */}
      <g>
        <Box x={262} y={650} w={56} h={BASE - 640} fill={night ? "#7a7470" : "#d8cfbd"} sw={5} /><Box x={214} y={620} w={152} h={32} fill={night ? "#8b8580" : "#ebe2d0"} sw={5} />
        {on(spec, "incense_out") ? <g><Path d="M 256 588 H 324 Q 322 618 306 620 H 274 Q 258 618 256 588 Z" fill="#d9e2e8" sw={5} /><path d="M 280 588 V 572 M 290 588 V 574 M 300 588 V 570" stroke="#a5352a" strokeWidth={4} /></g> : <IncenseBowl x={290} y={620} frame={frame} s={1.05} />}
      </g>
      {on(spec, "storm") ? null : <Bush x={1770} y={BASE + 18} s={0.9} fill={night ? "#223a2e" : "#4b8042"} />}
    </g>
  );
};

// ── close-ups (shown by <Insert>, centre 960 × 480, table top y = 860) ──────
export const StoryInserts = {
  stele: ({spec}: {spec: DrawnSpec; frame: number; uid: string}) => <Stele x={960} y={846} s={2.5} blood={on(spec, "blood")} broken={on(spec, "broken")} />,
  /** Three sticks burnt "two short, one long" (state: dead = all three snapped off and cold) */
  incense_omen: ({spec, frame, uid}: {spec: DrawnSpec; frame: number; uid: string}) => {
    const dead = on(spec, "dead");
    return (
      <g strokeLinejoin="round">
        {dead ? null : <Glow id={`${uid}io`} x={960} y={330} r={420} color="#ff9a4a" opacity={0.45} />}
        {[[830, dead ? 90 : 170], [960, dead ? 70 : 420], [1090, dead ? 100 : 150]].map(([x, h], i) => (
          <g key={x}>
            <line x1={x} y1={640} x2={x} y2={640 - h} stroke={LINE} strokeWidth={30} /><line x1={x} y1={640} x2={x} y2={640 - h} stroke="#b5382c" strokeWidth={18} />
            {dead ? <path d={`M ${x - 9} ${640 - h} l 6 -14 l 6 10 l 6 -8`} fill="none" stroke={LINE} strokeWidth={5} /> : <><circle cx={x} cy={640 - h} r={15} fill="#ff7a2e" stroke={LINE} strokeWidth={4} /><Smoke x={x} y={620 - h} frame={frame} h={190} phase={i} sw={9} /></>}
          </g>
        ))}
        <Path d="M 700 620 H 1220 Q 1214 820 1080 856 H 840 Q 706 820 700 620 Z" fill="#e6edf0" sw={9} />
        <Path d="M 690 600 H 1230 V 646 H 690 Z" fill="#cfdae0" sw={9} />
        <path d="M 790 730 q 40 -50 80 0 t 80 0 t 80 0 t 80 0" fill="none" stroke="#2f5c9c" strokeWidth={13} />
      </g>
    );
  },
  /** Black hand mark on a calf */
  handprint: () => (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Path d="M 700 -60 Q 620 300 760 620 Q 780 740 750 800 Q 860 870 1240 846 Q 1300 800 1190 760 Q 1080 740 1070 640 Q 1210 330 1180 -60 Z" fill="#cdbfb0" sw={10} />
      <g fill="none" stroke="#17131a" strokeWidth={46}><path d="M 900 420 Q 960 372 1090 340" /><path d="M 896 468 Q 980 440 1120 424" /><path d="M 898 516 Q 980 506 1110 508" /><path d="M 906 560 Q 980 566 1076 584" /><path d="M 850 420 Q 852 340 912 286" /></g>
      <ellipse cx={852} cy={490} rx={78} ry={96} fill="#17131a" />
    </g>
  ),
  /** Two long green eyes in the gap of a door */
  door_eyes: ({frame, uid}: {spec: DrawnSpec; frame: number; uid: string}) => {
    const shut = frame % 120 < 5;
    return (
      <g>
        <rect x={-60} y={-60} width={2040} height={940} fill="#4a2a1e" />
        {[120, 420, 720, 1200, 1500, 1800].map((x) => <line key={x} x1={x} y1={-60} x2={x} y2={860} stroke={LINE} strokeWidth={8} opacity={0.45} />)}
        <rect x={860} y={-60} width={200} height={940} fill="#07060a" stroke={LINE} strokeWidth={12} />
        <path d="M 884 -60 Q 896 300 878 880 H 1042 Q 1024 300 1036 -60 Z" fill="#3a0a10" />
        {[918, 1002].map((x) => <g key={x}><Glow id={`${uid}de${x}`} x={x} y={380} r={150} color="#38ff8e" opacity={0.85} />{shut ? <path d={`M ${x - 34} 380 H ${x + 34}`} stroke="#2a0508" strokeWidth={8} /> : <><path d={`M ${x - 38} 386 Q ${x} 336 ${x + 38} 374 Q ${x} 408 ${x - 38} 386 Z`} fill="#46ff96" stroke="#07301c" strokeWidth={5} /><ellipse cx={x} cy={376} rx={6} ry={18} fill="#07301c" /></>}</g>)}
      </g>
    );
  },
  /** Feet standing on the very tips of the toes, heels off the ground */
  tiptoe: ({frame}: {spec: DrawnSpec; frame: number; uid: string}) => {
    const sw = Math.sin(frame / 20) * 5;
    return (
      <g strokeLinejoin="round">
        <rect x={-60} y={-60} width={2040} height={940} fill="#141a2e" />
        {[250, 500, 1420, 1670].map((x) => <g key={x}><rect x={x - 17} y={-60} width={34} height={920} fill="#23303a" stroke={LINE} strokeWidth={7} /></g>)}
        <g transform={`translate(${sw} 0)`}>
          {[820, 1060].map((x) => <g key={x}><Path d={`M ${x - 78} -60 L ${x - 66} 520 H ${x + 66} L ${x + 80} -60 Z`} fill="#0f0d13" stroke="#3a3642" sw={6} /><Path d={`M ${x - 40} 510 L ${x - 58} 640 Q ${x - 60} 700 ${x - 10} 740 L ${x + 6} 852 H ${x + 70} Q ${x + 72} 780 ${x + 52} 700 L ${x + 40} 510 Z`} fill="#b8b4b0" sw={8} />{[14, 34, 54].map((d) => <path key={d} d={`M ${x + d} 852 v -34`} stroke={LINE} strokeWidth={5} />)}</g>)}
        </g>
      </g>
    );
  },
};
