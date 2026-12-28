/**
 * Riders, soldiers, crows and ghosts drawn behind the cast, line by line (`fx` of a DrawnSpec, see types.ts).
 * Every item stands on (x, y): y = the ground under it (default: the cast's floor). s = 1 fits a grown-up of the cast (≈ 460 px).
 * Children, funeral things and other objects: specterThings.tsx.
 */
import React from "react";
import {Glow, LINE, rnd} from "./kit";
import {Boy, Coffin, DogMan, Kids, Thing} from "./specterThings";
import type {FxItem} from "./types";

const FEET = 929;
export const ease = (k: number) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};
export type FxDraw = {it: FxItem; frame: number; uid: string; /** 0..1 through this backdrop */ t: number; moving: boolean};

export const Limb: React.FC<{d: string; fill: string; w?: number}> = ({d, fill, w = 22}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={LINE} strokeWidth={w + 8} />
    <path d={d} stroke={fill} strokeWidth={w} />
  </g>
);

// ── horses and riders ───────────────────────────────────────────────────────
type Pal = {hide: string; hide2: string; cloth: string; trim: string; plate: string; skin: string; eye: string};
const PALS: Record<string, Pal> = {
  general: {hide: "#3a1014", hide2: "#260a0d", cloth: "#7e1218", trim: "#c8962f", plate: "#a01a20", skin: "#7d2a28", eye: "#48ff8c"},
  pale: {hide: "#c9d3dc", hide2: "#a5b1bd", cloth: "#dde5ec", trim: "#8f9cab", plate: "#b9c5d1", skin: "#e8eef2", eye: "#ff3b30"},
  golden: {hide: "#ffd860", hide2: "#e8a92c", cloth: "#fff0a8", trim: "#fffbe0", plate: "#ffc73a", skin: "#fff3c8", eye: "#ffffff"},
  blue: {hide: "#6b4a35", hide2: "#4e3424", cloth: "#2c5b94", trim: "#d8b25a", plate: "#3a74b8", skin: "#ecdcc6", eye: "#241a16"},
  yellow: {hide: "#4a3a30", hide2: "#33271f", cloth: "#c08a1e", trim: "#fff0b0", plate: "#dba52e", skin: "#ecdcc6", eye: "#241a16"},
};

const Horse: React.FC<{p: Pal; frame: number; run: boolean; head: boolean; rear: number}> = ({p, frame, run, head, rear}) => {
  const c = frame / 3.6;
  const leg = (x: number, ph: number, far: boolean) => {
    const a = run ? Math.sin(c + ph) * 46 : Math.sin(frame / 26 + ph) * 2;
    const up = run ? Math.max(0, Math.cos(c + ph)) * 34 : 0;
    const front = x > 0;
    const lift = front ? rear * 130 : 0;
    const kick = front ? rear * 74 : 0;
    return <Limb d={`M ${x} -190 L ${x + a * 0.45 + 6 + kick} ${-100 - up * 0.4 - lift * 0.5} L ${x + a + kick * 0.6} ${-10 - up - lift}`} fill={far ? p.hide2 : p.hide} w={26} />;
  };
  const tail = Math.sin(frame / 9) * 12;
  return (
    <g strokeLinejoin="round">
      {leg(-104, 2.2, true)}
      {leg(104, 0.9, true)}
      <path d={`M -150 -256 Q ${-214 + tail} -236 ${-206 + tail} -120 Q ${-186 + tail} -170 -146 -212 Z`} fill={p.hide2} stroke={LINE} strokeWidth={5} />
      <path d="M 86 -262 Q 124 -330 158 -372 L 214 -336 Q 196 -262 160 -196 Z" fill={p.hide} stroke={LINE} strokeWidth={6} />
      {head ? (
        <g>
          <path d="M 156 -374 Q 172 -424 214 -414 L 290 -352 Q 296 -330 270 -328 L 214 -336 Z" fill={p.hide} stroke={LINE} strokeWidth={6} />
          <path d="M 176 -404 l 4 -34 l 20 26 Z" fill={p.hide} stroke={LINE} strokeWidth={4} />
          <circle cx={222} cy={-382} r={6} fill={p.eye} stroke={LINE} strokeWidth={2} />
        </g>
      ) : (
        <g>
          <ellipse cx={186} cy={-355} rx={34} ry={17} transform="rotate(34 186 -355)" fill="#5e0c0e" stroke={LINE} strokeWidth={5} />
          <ellipse cx={186} cy={-355} rx={13} ry={7} transform="rotate(34 186 -355)" fill="#e9dccb" />
          <path d="M 170 -340 q -6 30 2 46 M 196 -330 q -2 26 -10 44" fill="none" stroke="#8c1518" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      <path d="M -160 -210 Q -166 -284 -76 -282 Q 20 -270 90 -284 Q 168 -272 158 -196 Q 144 -140 60 -146 Q -20 -132 -92 -146 Q -152 -152 -160 -210 Z" fill={p.hide} stroke={LINE} strokeWidth={6} />
      <path d="M -64 -284 H 66 L 78 -164 L 48 -148 L 22 -166 L -4 -148 L -30 -166 L -58 -150 L -78 -166 Z" fill={p.cloth} stroke={LINE} strokeWidth={5} />
      <path d="M -68 -186 L 74 -186" stroke={p.trim} strokeWidth={7} />
      {leg(-122, 0, false)}
      {leg(122, 3.1, false)}
    </g>
  );
};

/** Long-handled great blade (đại đao), along the x axis from the grip outwards. */
export const Glaive: React.FC<{glow?: boolean; uid: string}> = ({glow, uid}) => (
  <g strokeLinejoin="round">
    {glow ? <Glow id={`${uid}gl`} x={250} y={-10} r={190} color="#a848ff" opacity={0.75} /> : null}
    <line x1={-190} y1={0} x2={170} y2={0} stroke={LINE} strokeWidth={17} strokeLinecap="round" />
    <line x1={-190} y1={0} x2={170} y2={0} stroke="#6b3a22" strokeWidth={10} strokeLinecap="round" />
    <path d="M 160 -16 Q 250 -66 344 -40 Q 322 -8 330 22 Q 250 26 160 14 Z" fill={glow ? "#cdb4f2" : "#c9d1da"} stroke={LINE} strokeWidth={5} />
    <path d="M 176 6 Q 250 12 322 14" fill="none" stroke={glow ? "#8a38e0" : "#8995a3"} strokeWidth={5} />
    <path d="M 150 -20 L 172 0 L 150 20 Z" fill="#d8a93a" stroke={LINE} strokeWidth={4} />
  </g>
);
const Lance: React.FC<{uid: string; glow: boolean}> = ({uid, glow}) => (
  <g strokeLinejoin="round">
    {glow ? <Glow id={`${uid}ln`} x={260} y={0} r={170} color="#ffe27a" opacity={0.8} /> : null}
    <line x1={-200} y1={0} x2={260} y2={0} stroke={glow ? "#b57a12" : LINE} strokeWidth={15} strokeLinecap="round" />
    <line x1={-200} y1={0} x2={260} y2={0} stroke={glow ? "#ffe27a" : "#8a5a30"} strokeWidth={8} strokeLinecap="round" />
    <path d="M 252 -18 L 366 0 L 252 18 L 268 0 Z" fill={glow ? "#fffbe0" : "#c9d1da"} stroke={glow ? "#b57a12" : LINE} strokeWidth={5} />
    <path d="M 246 0 q -14 40 -34 46 q 10 -24 6 -46" fill="#e0452e" stroke="#7a1c10" strokeWidth={3} />
  </g>
);

const Rider: React.FC<FxDraw> = ({it, frame, uid, t, moving}) => {
  const p = PALS[it.v ?? "general"] ?? PALS.general;
  const pose = it.pose ?? "idle";
  const golden = it.v === "golden";
  const evil = !it.v || it.v === "general" || it.v === "pale";
  const run = moving || pose === "gallop" || pose === "flee";
  const rear = pose === "rear" ? 0.75 + 0.25 * Math.sin(frame / 8) : 0;
  const bob = run ? Math.sin(frame / 3.6) * 9 : Math.sin(frame / 22) * 3;
  const laugh = pose === "laugh" ? Math.sin(frame / 3) * 4 : 0;
  const high = pose === "raise" || pose === "rear";
  const ang = high ? -58 : pose === "slash" ? -70 + ease(t * 3.2) * 100 : pose === "block" ? -24 : pose === "thrust" ? -6 : pose === "flee" ? 150 : -76;
  const hx = pose === "thrust" ? 60 + ease(t * 3) * 60 : high ? 34 : 66;
  const hy = high ? -470 : -388;
  const talk = pose === "talk" || pose === "laugh" || pose === "command";
  const lance = golden || it.v === "blue" || it.v === "yellow";
  return (
    <g transform={`rotate(${-rear * 24} -120 -20)`} strokeLinejoin="round">
      {golden ? <Glow id={`${uid}au`} x={20} y={-330} r={520} color="#ffd84a" opacity={0.75} /> : null}
      {evil && it.v !== "pale" ? <Glow id={`${uid}au`} x={20} y={-340} r={470} color={it.glow === false ? "#8a0f18" : "#8a2bd8"} opacity={0.4} /> : null}
      <Horse p={p} frame={frame} run={run} head={!evil} rear={rear} />
      <g transform={`translate(0 ${-bob * 0.6})`}>
        <Limb d="M -20 -424 Q 40 -400 92 -330" fill={p.hide2} w={24} />
        <path d="M 90 -330 Q 120 -320 150 -300" fill="none" stroke={LINE} strokeWidth={5} />
        <path d={`M -46 -452 Q -110 -380 ${-138 + Math.sin(frame / 8) * 12} -250 Q -90 -270 -40 -262 Z`} fill={p.cloth} stroke={LINE} strokeWidth={5} />
        <path d="M -52 -456 Q 0 -474 50 -456 L 58 -322 Q 0 -300 -58 -322 Z" fill={p.plate} stroke={LINE} strokeWidth={6} />
        {[-430, -402, -374, -346].map((y) => <path key={y} d={`M -50 ${y} q 12 14 25 0 q 12 14 25 0 q 12 14 25 0 q 12 14 25 0`} fill="none" stroke={p.trim} strokeWidth={3.5} opacity={0.85} />)}
        <path d="M -60 -334 Q 0 -310 60 -334" fill="none" stroke={p.trim} strokeWidth={9} />
        <Limb d="M -6 -314 Q 44 -270 26 -196 L 40 -178" fill={p.plate} w={32} />
        <path d="M 14 -178 H 62 Q 62 -160 48 -158 H 16 Z" fill={p.hide2} stroke={LINE} strokeWidth={5} />
        {/* head: a dead general's is wrung round, face to the back */}
        <g transform={evil ? `translate(-6 ${-496 + laugh}) rotate(${-14 + laugh})` : "translate(0 -506)"}>
          <g transform={evil ? "scale(-1 1)" : undefined}>
            {evil ? <path d="M -16 40 Q 8 26 20 44" fill="none" stroke={p.skin} strokeWidth={26} strokeLinecap="round" /> : null}
            <circle cx={0} cy={0} r={52} fill={p.skin} stroke={LINE} strokeWidth={6} />
            {golden ? (
              <g fill="none" stroke="#d6a21e" strokeWidth={5} strokeLinecap="round"><path d="M 2 -6 h 14 M 28 -6 h 12" /><path d="M 10 20 Q 24 22 36 18" /></g>
            ) : (
              <g>
                <path d="M -4 -20 L 20 -8 M 48 -20 L 30 -8" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
                {evil && it.v !== "pale" ? <><Glow id={`${uid}e1`} x={10} y={2} r={34} color="#48ff8c" opacity={0.8} /><Glow id={`${uid}e2`} x={36} y={2} r={34} color="#48ff8c" opacity={0.8} /></> : null}
                <ellipse cx={10} cy={2} rx={evil ? 9 : 5} ry={6} fill={p.eye} stroke={LINE} strokeWidth={2.5} />
                <ellipse cx={36} cy={2} rx={evil ? 8 : 5} ry={6} fill={p.eye} stroke={LINE} strokeWidth={2.5} />
                {talk ? <path d={`M 4 24 Q 24 ${34 + Math.abs(Math.sin(frame / 3.4)) * 22} 42 22 Q 24 18 4 24 Z`} fill="#1a0506" stroke={LINE} strokeWidth={4} /> : <path d="M 4 28 Q 24 20 42 26" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />}
              </g>
            )}
            <path d="M -58 -8 Q -58 -72 0 -74 Q 56 -72 58 -14 Q 20 -30 -20 -22 L -34 34 L -62 30 Z" fill={p.plate} stroke={LINE} strokeWidth={6} />
            <path d="M -8 -74 L 0 -118 L 8 -74 Z" fill={p.trim} stroke={LINE} strokeWidth={4} />
            <path d={`M 0 -112 Q -40 ${-128 + Math.sin(frame / 7) * 6} -64 -88 Q -34 -98 -4 -92 Z`} fill={p.cloth} stroke={LINE} strokeWidth={4} />
          </g>
        </g>
        {it.bare || pose === "command" ? (
          <Limb d={`M 36 -436 Q 84 -410 ${pose === "command" ? "160 -450" : "70 -350"}`} fill={p.plate} w={28} />
        ) : (
          <g>
            <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>{lance ? <Lance uid={uid} glow={golden} /> : <Glaive uid={uid} glow={it.v !== "pale" && it.glow !== false} />}</g>
            <Limb d={`M 36 -436 Q ${hx * 0.5 + 44} ${(hy - 420) / 2} ${hx} ${hy}`} fill={p.plate} w={28} />
            <circle cx={hx} cy={hy} r={17} fill={p.skin} stroke={LINE} strokeWidth={5} />
          </g>
        )}
      </g>
    </g>
  );
};

/** The general's horse without its rider. pose stand | gallop */
const LoneHorse: React.FC<FxDraw> = ({it, frame, uid, moving}) => (
  <g>
    <Glow id={`${uid}lh`} x={10} y={-200} r={360} color="#8a0f18" opacity={0.45} />
    <Horse p={PALS.general} frame={frame} run={moving || it.pose === "gallop"} head={it.v === "head"} rear={0} />
  </g>
);

// ── broken soldiers ─────────────────────────────────────────────────────────
const Soldier: React.FC<{seed: number; i: number; frame: number; v: string; alive?: boolean; side?: number}> = ({seed, i, frame, v, alive, side = 0}) => {
  // 0 whole, 1 one arm, 2 one leg, 3 no head, 4 crawling half
  const kind = alive || v === "whole" ? 0 : Math.floor(rnd(seed, `so${i}`) * 5);
  const ph = rnd(seed, `sp${i}`) * 6.28;
  const step = v === "march" || v === "fight" ? Math.sin(frame / 7 + ph) : 0;
  const hop = kind === 2 && v === "march" ? -Math.abs(Math.sin(frame / 8 + ph)) * 34 : 0;
  const body = alive ? (side ? "#3a6ea8" : "#c99a2c") : "#cfd9e2";
  const plate = alive ? (side ? "#28517f" : "#99701a") : "#a9b7c5";
  const skin = alive ? "#ecdcc6" : "#e9eff3";
  const eye = alive ? LINE : "#ff2e22";
  const spear = kind !== 1 && rnd(seed, `sw${i}`) > 0.4;
  if (kind === 4) {
    const cr = Math.sin(frame / 10 + ph) * 12;
    return (
      <g strokeLinejoin="round">
        <path d="M -98 -6 q -20 -6 -34 6" stroke="#8c1518" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -96 -8 Q -80 -84 6 -92 L 26 -30 Q -30 -6 -96 -8 Z" fill={body} stroke={LINE} strokeWidth={5} />
        <Limb d={`M 6 -70 Q 50 -60 ${70 + cr} -10`} fill={skin} w={16} />
        <Limb d={`M -10 -60 Q 20 -40 ${36 - cr} -8`} fill={skin} w={16} />
        <circle cx={34} cy={-104} r={38} fill={skin} stroke={LINE} strokeWidth={5} />
        <path d="M -4 -110 Q 0 -150 36 -150 Q 72 -148 72 -112 Z" fill={plate} stroke={LINE} strokeWidth={5} />
        <circle cx={40} cy={-98} r={5} fill={eye} /><circle cx={58} cy={-98} r={5} fill={eye} />
      </g>
    );
  }
  const sx = 62 + step * 5;
  return (
    <g transform={`translate(0 ${hop})`} strokeLinejoin="round">
      <Limb d={`M -14 -150 L ${-18 + step * 26} -4`} fill={plate} w={24} />
      {kind === 2 ? <path d="M 16 -150 L 20 -104" stroke="#8c1518" strokeWidth={24} strokeLinecap="round" /> : <Limb d={`M 14 -150 L ${18 - step * 26} -4`} fill={plate} w={24} />}
      {spear ? <g><line x1={sx} y1={-20} x2={sx} y2={-420} stroke={LINE} strokeWidth={10} strokeLinecap="round" /><path d={`M ${sx - 12} -414 L ${sx} -470 L ${sx + 12} -414 Z`} fill="#b9c2cc" stroke={LINE} strokeWidth={4} /></g> : null}
      <path d="M -44 -300 Q 0 -318 44 -300 L 54 -136 Q 0 -118 -54 -136 Z" fill={body} stroke={LINE} strokeWidth={5} />
      {[-270, -236, -202, -168].map((y) => <line key={y} x1={-46} y1={y} x2={46} y2={y} stroke={plate} strokeWidth={6} />)}
      {kind === 1 ? <path d="M -46 -286 l -14 14" stroke="#8c1518" strokeWidth={22} strokeLinecap="round" /> : <Limb d={`M -42 -284 Q -70 -230 ${-62 - step * 10} -176`} fill={body} w={20} />}
      <Limb d={`M 42 -284 Q 70 -250 ${sx} -210`} fill={body} w={20} />
      {kind === 3 ? (
        <g><ellipse cx={0} cy={-308} rx={24} ry={10} fill="#5e0c0e" stroke={LINE} strokeWidth={4} /><path d="M -14 -304 q -4 26 2 40 M 10 -302 q 4 20 0 34" stroke="#8c1518" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
      ) : (
        <g>
          <circle cx={0} cy={-352} r={46} fill={skin} stroke={LINE} strokeWidth={5} />
          <path d="M -52 -350 Q -52 -408 0 -410 Q 52 -408 52 -350 Q 0 -374 -52 -350 Z" fill={plate} stroke={LINE} strokeWidth={5} />
          <circle cx={-14} cy={-342} r={alive ? 5 : 7} fill={eye} /><circle cx={18} cy={-342} r={alive ? 5 : 7} fill={eye} />
          {v === "fight" ? <path d="M -12 -322 Q 2 -308 16 -322 Q 2 -330 -12 -322 Z" fill="#3a0c0c" stroke={LINE} strokeWidth={4} /> : <path d="M -10 -320 Q 2 -326 14 -320" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />}
        </g>
      )}
    </g>
  );
};

const Army: React.FC<FxDraw> = ({it, frame, moving}) => {
  const n = it.n ?? 10;
  const w = it.w ?? 1700;
  const v = it.v ?? "march";
  const seed = it.seed ?? 7;
  const alive = v === "fight";
  return (
    <g>
      {[0, 1].map((r) => {
        const m = r ? n : Math.round(n * 1.4);
        return Array.from({length: m}, (_, i) => {
          const x = -w / 2 + ((i + 0.5) / m) * w + (rnd(seed, `ax${r}${i}`) - 0.5) * 60;
          if (it.gap && Math.abs(x) < it.gap / 2) return null;
          const k = (r ? 1 : 0.8) * (0.92 + rnd(seed, `ak${r}${i}`) * 0.14);
          const facing = alive || it.gap ? (x < 0 ? 1 : -1) : 1;
          return (
            <g key={`${r}-${i}`} transform={`translate(${x} ${r ? 0 : -54}) scale(${k * facing} ${k})`} opacity={alive || r ? 1 : 0.75}>
              <Soldier seed={seed + r * 31} i={i} frame={frame} v={v === "still" && moving ? "march" : v} alive={alive} side={x < 0 ? 1 : 0} />
            </g>
          );
        });
      })}
    </g>
  );
};

/** White figures with ember eyes: v stand (in a tree, along a road; h = height of the spread) | squat (on tiptoe before a gate) | roll */
const Whites: React.FC<FxDraw> = ({it, frame}) => {
  const n = it.n ?? 7;
  const w = it.w ?? 900;
  const h = it.h ?? 0;
  const seed = it.seed ?? 3;
  const v = it.v ?? "stand";
  return (
    <g strokeLinejoin="round">
      {Array.from({length: n}, (_, i) => {
        const x = -w / 2 + ((i + 0.5) / n) * w + (h ? (rnd(seed, `wx${i}`) - 0.5) * 70 : 0);
        if (it.gap && Math.abs(x) < it.gap / 2) return null;
        const y = -rnd(seed, `wy${i}`) * h;
        const sway = Math.sin(frame / 18 + i * 0.7) * 7;
        const laugh = it.pose === "laugh" ? Math.abs(Math.sin(frame / 3.2 + i)) * 12 : 0;
        if (v === "squat" || v === "roll")
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${v === "roll" ? (frame * 3 + i * 70) % 360 : sway * 0.6} 0 ${v === "roll" ? -90 : 0})`}>
              <path d="M -26 0 L -18 -34 M 26 0 L 18 -34" stroke={LINE} strokeWidth={17} strokeLinecap="round" />
              <path d="M -26 0 L -18 -34 M 26 0 L 18 -34" stroke="#d9e1e7" strokeWidth={10} strokeLinecap="round" />
              <path d="M -52 -40 Q -66 -120 -30 -160 H 30 Q 66 -120 52 -40 Q 0 -18 -52 -40 Z" fill="#e3e9ed" stroke={LINE} strokeWidth={5} />
              <path d="M -50 -92 Q 0 -60 50 -92" fill="none" stroke="#aeb9c2" strokeWidth={7} strokeLinecap="round" />
              <circle cx={0} cy={-190} r={42} fill="#eef2f4" stroke={LINE} strokeWidth={5} />
              <path d="M -44 -192 Q -40 -240 0 -238 Q 40 -240 44 -192 Q 20 -218 0 -214 Q -20 -218 -44 -192 Z" fill="#1c1a1d" />
              <circle cx={-15} cy={-186} r={8} fill="#ff2e22" /><circle cx={15} cy={-186} r={8} fill="#ff2e22" />
              <path d={`M -18 -168 Q 0 ${-158 + laugh} 18 -168 Q 0 -166 -18 -168 Z`} fill="#3a0c0c" stroke={LINE} strokeWidth={3} />
            </g>
          );
        return (
          <g key={i} transform={`translate(${x + sway * 0.4} ${y})`} opacity={0.92}>
            <path d={`M -30 -210 Q 0 -224 30 -210 L ${42 + sway * 0.5} -8 L 20 -20 L 0 -6 L -20 -20 L ${-42 + sway * 0.5} -8 Z`} fill="#dde5ea" stroke="#4b5560" strokeWidth={4} />
            <circle cx={0} cy={-244} r={38} fill="#e8eef1" stroke="#4b5560" strokeWidth={4} />
            <circle cx={-13} cy={-242} r={8} fill="#ff2e22" /><circle cx={13} cy={-242} r={8} fill="#ff2e22" />
          </g>
        );
      })}
    </g>
  );
};

/** Heads bobbing up behind a wall: use behind: true, y = top of the wall. */
const Heads: React.FC<FxDraw> = ({it, frame}) => {
  const n = it.n ?? 13;
  const w = it.w ?? 1900;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = -w / 2 + ((i + 0.5) / n) * w;
        if (it.gap && Math.abs(x) < it.gap / 2) return null;
        const y = Math.sin(frame / 13 + i * 0.8) * 34 - 4;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M -30 40 L -26 130 H 26 L 30 40 Z" fill="#c9d3da" stroke={LINE} strokeWidth={5} />
            <circle cx={0} cy={0} r={48} fill="#dfe6ea" stroke={LINE} strokeWidth={5} />
            <path d="M -50 0 Q -48 -56 0 -54 Q 48 -56 50 0 Q 24 -30 0 -26 Q -24 -30 -50 0 Z" fill="#1c1a1d" />
            <circle cx={-17} cy={4} r={10} fill="#ff2e22" /><circle cx={17} cy={4} r={10} fill="#ff2e22" />
            <path d="M -18 26 Q 0 38 18 26" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// ── crows ───────────────────────────────────────────────────────────────────
export const Crow: React.FC<{frame: number; ph?: number; fly?: boolean; caw?: boolean; spread?: boolean; eye?: string}> = ({frame, ph = 0, fly, caw, spread, eye = "#ff3b30"}) => {
  if (fly) {
    const up = Math.sin(frame / 3.4 + ph) * 34;
    return (
      <g strokeLinejoin="round">
        <path d={`M -6 -4 Q -40 ${-20 - up} -84 ${-6 - up} Q -48 ${4 - up * 0.3} -10 12 Z`} fill="#17151a" stroke="#050406" strokeWidth={3} />
        <path d="M -34 10 L -66 22 L -36 20 Q 0 26 26 4 Q 40 -4 44 -4 L 60 2 L 42 6 Q 30 -14 8 -8 Q -14 -6 -34 10 Z" fill="#211e25" stroke="#050406" strokeWidth={3} />
        <path d={`M 4 -4 Q 6 ${-34 - up} -26 ${-54 - up} Q -36 ${-14 - up * 0.3} -14 8 Z`} fill="#2b2730" stroke="#050406" strokeWidth={3} />
        <circle cx={34} cy={-3} r={3.4} fill={eye} />
      </g>
    );
  }
  const beak = caw ? Math.abs(Math.sin(frame / 5 + ph)) * 9 : 0;
  const bob = Math.sin(frame / 21 + ph) * 2;
  const flap = Math.sin(frame / 5 + ph) * 12;
  return (
    <g strokeLinejoin="round">
      <path d="M -4 0 V -14 M 8 0 V -14" stroke="#050406" strokeWidth={4} />
      {spread ? <path d={`M -4 -40 Q -50 ${-70 - flap} -78 -30 Q -44 -34 -10 -20 Z M 6 -40 Q 44 ${-74 - flap} 70 -34 Q 40 -34 12 -20 Z`} fill="#2b2730" stroke="#050406" strokeWidth={3} /> : null}
      <path d={`M -50 6 L -22 -30 Q -8 ${-56 + bob} 16 ${-50 + bob} Q 26 -20 6 -10 Q -14 -4 -24 -12 Z`} fill="#211e25" stroke="#050406" strokeWidth={3} />
      <path d="M -40 -4 Q -16 -34 8 -34" fill="none" stroke="#3d3844" strokeWidth={4} strokeLinecap="round" />
      <circle cx={18} cy={-56 + bob} r={16} fill="#211e25" stroke="#050406" strokeWidth={3} />
      <path d={`M 30 ${-60 + bob} L 54 ${-54 + bob - beak * 0.5} L 31 ${-52 + bob} Z`} fill="#4a4450" stroke="#050406" strokeWidth={2.5} />
      {caw ? <path d={`M 30 ${-52 + bob} L 50 ${-46 + bob + beak * 0.6} L 28 ${-46 + bob} Z`} fill="#4a4450" stroke="#050406" strokeWidth={2.5} /> : null}
      <circle cx={22} cy={-58 + bob} r={4.4} fill={eye} />
    </g>
  );
};

/** v: fly (across) | swirl (a ring) | perch | caw | spread (perched) — w × h = the area they use */
const Crows: React.FC<FxDraw> = ({it, frame}) => {
  const n = it.n ?? 14;
  const w = it.w ?? 900;
  const h = it.h ?? 220;
  const seed = it.seed ?? 5;
  const v = it.v ?? "fly";
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const r1 = rnd(seed, `cx${i}`);
        const r2 = rnd(seed, `cy${i}`);
        const k = 0.72 + rnd(seed, `ck${i}`) * 0.4;
        if (v === "perch" || v === "caw" || v === "spread") {
          const x = -w / 2 + ((i + 0.3 + r1 * 0.4) / n) * w;
          return <g key={i} transform={`translate(${x} ${-r2 * h}) scale(${(r1 > 0.5 ? -1 : 1) * k} ${k})`}><Crow frame={frame} ph={i * 1.7} caw={v !== "perch"} spread={v === "spread"} /></g>;
        }
        if (v === "swirl") {
          const a = frame / 44 + (i / n) * 6.283;
          const rr = 0.72 + r1 * 0.34;
          return <g key={i} transform={`translate(${Math.cos(a) * (w / 2) * rr} ${Math.sin(a) * (h / 2) * rr}) scale(${(Math.sin(a) > 0 ? -1 : 1) * k} ${k})`}><Crow frame={frame} ph={i * 1.3} fly /></g>;
        }
        const span = w + 300;
        const x = ((r1 * span + frame * (2 + r2 * 1.4)) % span) - span / 2;
        return <g key={i} transform={`translate(${x} ${(r2 - 0.5) * h + Math.sin(frame / 17 + i) * 12}) scale(${k})`}><Crow frame={frame} ph={i * 1.3} fly /></g>;
      })}
    </g>
  );
};

/** Tall as a ladder, thin as a twig, dark red, long green eyes. v "man" = the black shape of a man on tiptoe (pose beckon). */
const RedShade: React.FC<FxDraw> = ({it, frame, uid}) => {
  const sway = Math.sin(frame / 24) * 8;
  if (it.v === "man")
    return (
      <g>
        <Glow id={`${uid}mn`} x={0} y={-250} r={330} color="#9fb2e6" opacity={0.5} />
        <path d="M -30 4 L -22 -30 L -26 -190 M 30 4 L 22 -30 L 26 -190" fill="none" stroke="#0b0a0e" strokeWidth={26} strokeLinecap="round" />
        <path d="M -38 6 h 18 M 22 6 h 18" stroke="#3a3640" strokeWidth={7} strokeLinecap="round" />
        <path d={`M -58 -312 Q -82 -240 -72 -176 M 58 -312 Q ${it.pose === "beckon" ? `110 -300 ${104 + Math.sin(frame / 7) * 10} -350` : "82 -240 72 -176"}`} fill="none" stroke="#0f0d13" strokeWidth={24} strokeLinecap="round" />
        <path d="M -62 -322 Q 0 -350 62 -322 L 54 -160 Q 0 -146 -54 -160 Z" fill="#0f0d13" stroke="#5c6590" strokeWidth={5} />
        <circle cx={0} cy={-388} r={54} fill="#0f0d13" stroke="#5c6590" strokeWidth={5} />
        <path d="M -10 -340 L 0 -306 L 10 -340 Z" fill="#26232c" />
      </g>
    );
  return (
    <g strokeLinejoin="round">
      <Glow id={`${uid}rs`} x={0} y={-420} r={360} color="#c4141c" opacity={0.45} />
      <path d={`M -32 -620 Q -86 -470 ${-70 + sway} -290 M 32 -620 Q 90 -470 ${72 + sway} -270`} fill="none" stroke="#7c1016" strokeWidth={15} strokeLinecap="round" />
      <path d={`M ${-70 + sway} -290 l -14 40 m 14 -40 l 2 44 m -2 -44 l 16 38 M ${72 + sway} -270 l -14 40 m 14 -40 l 2 44 m -2 -44 l 16 38`} stroke="#5a0a10" strokeWidth={7} strokeLinecap="round" />
      <path d={`M -34 -650 Q ${-22 + sway} -330 -40 -6 L -14 -20 L 4 -4 L 22 -22 L 42 -6 Q ${26 + sway} -330 34 -650 Z`} fill="#7c1016" stroke="#2a0508" strokeWidth={5} />
      <ellipse cx={0} cy={-700} rx={48} ry={70} fill="#8b131a" stroke="#2a0508" strokeWidth={5} />
      {[-20, 20].map((x) => <g key={x}><Glow id={`${uid}re${x}`} x={x} y={-704} r={54} color="#38ff8e" opacity={0.8} /><path d={`M ${x - 20} -700 Q ${x} -718 ${x + 20} -704 Q ${x} -690 ${x - 20} -700 Z`} fill="#46ff96" /></g>)}
      <path d="M -24 -664 Q 0 -640 24 -664 Q 0 -652 -24 -664 Z" fill="#2a0508" />
    </g>
  );
};

const ART: Partial<Record<FxItem["k"], React.FC<FxDraw>>> = {rider: Rider, army: Army, whites: Whites, heads: Heads, crows: Crows, boy: Boy, kids: Kids, red: RedShade, coffin: Coffin, horse: LoneHorse, dogman: DogMan};

export const FxLayer: React.FC<{items?: FxItem[]; behind?: boolean; frame: number; uid: string; start: number; dur: number}> = ({items, behind = false, frame, uid, start, dur}) => (
  <>
    {(items ?? []).map((it, i) => {
      const t = Math.max(0, Math.min(1, (frame - start) / Math.max(1, dur)));
      if (it.from !== undefined && t < it.from) return null;
      const run = it.to ? it.runup : undefined;
      const leap = run ? Math.max(0, Math.min(1, (t - run.until) / Math.max(0.01, 1 - run.until) / (it.fast ? 0.6 : 1))) : 0;
      if ((Boolean(it.behind) || Boolean(it.over && leap > 0.5)) !== behind) return null;
      const moving = Boolean(it.to) && it.k !== "smoke";
      const p = moving ? (run ? leap : it.fast ? Math.min(1, t * 1.8) : t) : 0;
      const y0 = it.y ?? FEET;
      const s0 = it.s ?? 1;
      const x0 = run ? it.x + (run.x - it.x) * Math.min(1, t / run.until) : it.x;
      const x = x0 + ((it.to?.x ?? x0) - x0) * p;
      const y = y0 + ((it.to?.y ?? y0) - y0) * p - (it.arc ?? 0) * 4 * p * (1 - p);
      const s = s0 + ((it.to?.s ?? s0) - s0) * p;
      const Art = ART[it.k] ?? Thing;
      const going = moving && p < 1;
      return (
        <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * (it.flip ? -1 : 1)).toFixed(3)} ${s.toFixed(3)})`} opacity={it.o ?? 1} data-fx={it.k}>
          {it.k === "crow" ? <Crow frame={frame} fly={going || it.v === "fly"} caw={it.v === "caw"} spread={it.v === "spread"} /> : <Art it={it} frame={frame} uid={`${uid}x${i}`} t={t} moving={going} />}
        </g>
      );
    })}
  </>
);
