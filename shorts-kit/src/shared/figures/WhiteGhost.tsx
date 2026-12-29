/**
 * The ghost of a woman in white: long white dress, black hair down to the ground, back turned or facing us.
 * Drawn from the line's `ghost` field (see GhostBeat in staging.ts), so she needs no cast slot. Story people must never
 * be frightened of an empty spot: whenever the line says she is there, she is in the picture.
 * Origin = the floor under her; about 470 px tall at k = 1 (a grown-up of the cast).
 */
import React from "react";
import type {GhostBeat} from "./staging";

const OUT = "#1E1714";
const HAIR = "#15110F";
const DRESS = "#EEF0EC";
const FOLD = "#B9BFBC";
const SKIN = "#E6E8E3";

const ease = (k: number) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

const Arm: React.FC<{d: string; hand: [number, number]}> = ({d, hand}) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={d} stroke={OUT} strokeWidth={33} />
    <path d={d} stroke={DRESS} strokeWidth={25} />
    <circle cx={hand[0]} cy={hand[1]} r={12} fill={SKIN} stroke={OUT} strokeWidth={4} />
  </g>
);

const Face: React.FC<{face: GhostBeat["face"]; frame: number; speak: boolean}> = ({face = "terror", frame, speak}) => {
  if (face === "blank") return <ellipse cx={0} cy={-392} rx={47} ry={55} fill="#0A0808" />;
  const open = speak ? 5 + 6 * Math.abs(Math.sin(frame / 4)) : 0;
  return (
    <g>
      <ellipse cx={0} cy={-392} rx={48} ry={56} fill={SKIN} stroke={OUT} strokeWidth={4} />
      <ellipse cx={-18} cy={-400} rx={12} ry={15} fill="#0A0808" />
      <ellipse cx={18} cy={-400} rx={12} ry={15} fill="#0A0808" />
      {face === "smile" ? (
        <path d="M -20 -366 Q 0 -350 20 -366" fill="none" stroke="#8E1B18" strokeWidth={5} strokeLinecap="round" />
      ) : (
        <g>
          <path d={`M -9 -360 Q -11 -322 0 -308 Q 11 -322 9 -360 Z`} fill="#B3221E" stroke="#5E100E" strokeWidth={3} />
          <ellipse cx={0} cy={-364} rx={20} ry={8 + open} fill="#8E1B18" stroke="#5E100E" strokeWidth={3} />
          <path d="M -7 -360 L 7 -360 L 6 -340 Q 0 -334 -6 -340 Z" fill="#C32B26" />
        </g>
      )}
    </g>
  );
};

/** Hair hanging in strands; `len` = where the tips are (0 = the floor) */
const hairPath = (half: number, tip: number, sway: number) =>
  `M ${-half} -396 Q ${-half} -462 0 -464 Q ${half} -462 ${half} -396 L ${half + 6 + sway * 0.5} ${tip - 60} L ${half - 8 + sway} ${tip} L ${half * 0.55 + sway * 0.8} ${tip - 26} L ${half * 0.2 + sway} ${tip + 2} L ${-half * 0.2 + sway * 0.8} ${tip - 22} L ${-half * 0.55 + sway} ${tip} L ${-half + 6 + sway * 0.8} ${tip - 30} L ${-half - 6 + sway * 0.5} ${tip - 60} Z`;

const Standing: React.FC<{g: GhostBeat; frame: number}> = ({g, frame}) => {
  const sway = Math.sin(frame / 26) * 5;
  const hem = Math.sin(frame / 21) * 6;
  const back = g.view === "back";
  return (
    <g strokeLinejoin="round">
      {!back ? <path d={hairPath(60, -120, sway)} fill={HAIR} stroke={OUT} strokeWidth={4} /> : null}
      <path
        d={`M -36 -330 Q 0 -346 36 -330 Q 52 -240 ${74 + hem} -26 L ${44 + hem} -12 L ${18 + hem} -26 L ${-10 + hem} -10 L ${-40 + hem} -26 L ${-72 + hem} -14 Q -52 -240 -36 -330 Z`}
        fill={DRESS}
        stroke={OUT}
        strokeWidth={5}
      />
      <path d={`M -16 -240 Q -24 -140 ${-30 + hem} -40 M 18 -236 Q 26 -140 ${32 + hem} -44`} fill="none" stroke={FOLD} strokeWidth={4} strokeLinecap="round" />
      {g.pose === "point" ? (
        <Arm d="M -36 -308 Q -90 -300 -150 -306" hand={[-160, -306]} />
      ) : g.pose === "offer" ? (
        <>
          <Arm d="M -34 -306 Q -74 -262 -112 -236" hand={[-120, -232]} />
          <g transform="translate(-134 -244)">
            <ellipse cx={0} cy={8} rx={44} ry={11} fill="#F4F1E6" stroke={OUT} strokeWidth={4} />
            {[-20, 0, 20].map((x) => <ellipse key={x} cx={x} cy={-3} rx={14} ry={11} fill="#D99632" stroke="#7A4A12" strokeWidth={3} />)}
          </g>
        </>
      ) : (
        <Arm d="M -38 -306 Q -58 -240 -56 -186" hand={[-56, -176]} />
      )}
      {g.pose === "wave" ? (
        <Arm d={`M 36 -308 Q 84 -316 ${100 + Math.sin(frame / 9) * 12} -372`} hand={[102 + Math.sin(frame / 9) * 14, -384]} />
      ) : (
        <Arm d="M 38 -306 Q 58 -240 56 -186" hand={[56, -176]} />
      )}
      {back ? (
        <g>
          <path d={hairPath(56, -4, sway)} fill={HAIR} stroke={OUT} strokeWidth={4} />
          <path d={`M -22 -430 Q -30 -240 ${-24 + sway} -60 M 6 -444 Q 4 -240 ${6 + sway} -50 M 30 -426 Q 36 -240 ${30 + sway} -66`} fill="none" stroke="#3A322E" strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <Face face={g.face} frame={frame} speak={Boolean(g.speak)} />
          <path d={`M 0 -462 Q -58 -456 -60 -380 Q -62 -260 ${-54 + sway * 0.5} -170 L ${-38 + sway * 0.5} -190 Q -44 -300 -40 -390 Q -34 -430 0 -440 Q 34 -430 40 -390 Q 44 -300 ${38 + sway * 0.5} -190 L ${54 + sway * 0.5} -170 Q 62 -260 60 -380 Q 58 -456 0 -462 Z`} fill={HAIR} stroke={OUT} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** Sitting (on a branch, or on the toilet of the café): seen from the front, legs hanging */
const Sitting: React.FC<{g: GhostBeat; frame: number}> = ({g, frame}) => {
  const swing = g.pose === "branch" ? Math.sin(frame / 22) * 12 : 0;
  return (
    <g>
      {[-20, 20].map((x) => (
        <g key={x} strokeLinecap="round">
          <line x1={x} y1={-120} x2={x + swing} y2={-24} stroke={OUT} strokeWidth={24} />
          <line x1={x} y1={-120} x2={x + swing} y2={-24} stroke={SKIN} strokeWidth={16} />
        </g>
      ))}
      <g transform="translate(0 95)">
        <path d={hairPath(60, -150, swing * 0.4)} fill={HAIR} stroke={OUT} strokeWidth={4} />
        <path d="M -36 -330 Q 0 -346 36 -330 L 62 -196 Q 0 -176 -62 -196 Z" fill={DRESS} stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        <Arm d="M -38 -306 Q -62 -260 -50 -214" hand={[-48, -206]} />
        {g.pose === "sit_wave" ? (
          <Arm d={`M 36 -308 Q 84 -316 ${100 + Math.sin(frame / 9) * 12} -372`} hand={[102 + Math.sin(frame / 9) * 14, -384]} />
        ) : (
          <Arm d="M 38 -306 Q 62 -260 50 -214" hand={[48, -206]} />
        )}
        <Face face={g.face} frame={frame} speak={Boolean(g.speak)} />
        <path d="M 0 -462 Q -58 -456 -60 -380 Q -62 -280 -54 -210 L -38 -230 Q -44 -310 -40 -390 Q -34 -430 0 -440 Q 34 -430 40 -390 Q 44 -310 38 -230 L 54 -210 Q 62 -280 60 -380 Q 58 -456 0 -462 Z" fill={HAIR} stroke={OUT} strokeWidth={3} />
      </g>
    </g>
  );
};

/** The open door of the washroom with the toilet she sits on */
const Washroom: React.FC = () => (
  <g>
    <rect x={-122} y={-548} width={244} height={548} fill="#0E0C0D" stroke={OUT} strokeWidth={6} />
    <rect x={-112} y={-538} width={224} height={538} fill="#2C3A3C" />
    <path d="M 122 -548 L 176 -520 V 26 L 122 0 Z" fill="#5A3322" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-52} y={-210} width={104} height={84} rx={8} fill="#DDE3E1" stroke={OUT} strokeWidth={5} />
    <path d="M -58 -112 H 58 Q 54 -46 28 -36 L 34 -8 H -34 L -28 -36 Q -54 -46 -58 -112 Z" fill="#F1F4F2" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

export const WhiteGhost: React.FC<{
  ghost: GhostBeat;
  before?: GhostBeat;
  after?: GhostBeat;
  floorY: number;
  sec: number;
  dur: number;
  frame: number;
}> = ({ghost: g, before, after, floorY, sec, dur, frame}) => {
  // she glides from where she was on the line before; `to` = she goes on moving during this line
  const from = {x: before?.to?.x ?? before?.x ?? g.x, y: before?.to?.y ?? before?.y ?? g.y ?? 0, k: before?.k ?? g.k ?? 1};
  const goal = {x: g.x, y: g.y ?? 0, k: g.k ?? 1};
  const a = before ? ease(sec / Math.min(1.1, dur * 0.6)) : 1;
  let x = from.x + (goal.x - from.x) * a;
  let y = from.y + (goal.y - from.y) * a;
  const k = from.k + (goal.k - from.k) * a;
  if (g.to) {
    const p = g.even ? Math.max(0, Math.min(1, sec / Math.max(0.1, dur))) : ease(sec / Math.max(0.6, dur * (g.fast ? 0.25 : 0.95)));
    x += (g.to.x - x) * p;
    y += ((g.to.y ?? 0) - y) * p;
  }
  const seated = g.pose === "branch" || g.pose === "sit" || g.pose === "sit_wave";
  const opacity = Math.min(before ? 1 : ease(sec / 0.7), after ? 1 : ease((dur - sec) / 0.7));
  // turning round: narrow to a sliver, then open facing the other way
  const turnT = before && before.view !== g.view && !seated ? Math.min(1, sec / 1.1) : 1;
  const shown: GhostBeat = turnT < 0.5 && before ? {...g, view: before.view, face: before.face, pose: undefined} : g;
  const sq = turnT < 1 ? Math.max(0.06, Math.abs(Math.cos(turnT * Math.PI))) : 1;
  const hover = seated ? 0 : Math.sin(frame / 24) * 4;
  return (
    <g opacity={opacity} data-ghost="1">
      {g.washroom ? <g transform={`translate(${x} ${floorY - 98})`}><Washroom /></g> : null}
      {!seated && y > -40 ? <ellipse cx={x} cy={floorY} rx={70 * k} ry={11 * k} fill="#000" opacity={0.28} /> : null}
      <g transform={`translate(${x} ${floorY + y + hover - (g.washroom ? 98 : 0)}) scale(${(k * (g.flip ? -1 : 1) * sq).toFixed(3)} ${k.toFixed(3)}) rotate(${g.lean ?? 0})`}>
        {seated ? <Sitting g={shown} frame={frame} /> : <Standing g={shown} frame={frame} />}
      </g>
    </g>
  );
};
