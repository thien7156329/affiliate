/** What is inside the frames: portraits that look at you, family photos, village paintings, certificates. Used on walls, altars and in the photo close-up. */
import React, {useId} from "react";
import {MirrorCtx} from "./kit";

type Tone = "sepia" | "grey" | "colour";
export type Who = "ong" | "ba" | "bo" | "me" | "trai" | "gai";
type Pal = {ink: string; skin: string; sh: string; lip: string; dark: string; white: string; silver: string; cloth: string; cloth2: string; paper: string; glow: string; eye: string};
const PAL: Record<Tone, Pal> = {
  sepia: {ink: "#35261b", skin: "#e2cda8", sh: "#b08e63", lip: "#a06b4c", dark: "#46352a", white: "#f6ecd6", silver: "#c3b69f", cloth: "#64503d", cloth2: "#8c7355", paper: "#cdb88f", glow: "#eddfbf", eye: "#4d3524"},
  grey: {ink: "#26231f", skin: "#d9d2c4", sh: "#9b9284", lip: "#87786c", dark: "#3b3733", white: "#f3efe6", silver: "#bdb7ac", cloth: "#4b4742", cloth2: "#77716a", paper: "#a9a293", glow: "#ddd7ca", eye: "#38322c"},
  colour: {ink: "#33231a", skin: "#f0cba4", sh: "#cf9467", lip: "#c4604e", dark: "#2f2420", white: "#fbf6ea", silver: "#cfcac0", cloth: "#4f6d8c", cloth2: "#b8584c", paper: "#9fb6b0", glow: "#dfe7d6", eye: "#4a2f1f"},
};
const useUid = (p: string) => `${p}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** Head-and-shoulders portrait in a 100 × 130 box: x -50…50, y 0…130. `calm` = altar portrait: composed, no smile. */
export const Bust: React.FC<{who: Who; tone?: Tone; calm?: boolean; hat?: boolean; backdrop?: boolean}> = ({who, tone = "sepia", calm, hat, backdrop = true}) => {
  const id = useUid("bu");
  const c = PAL[tone];
  const old = who === "ong" || who === "ba", woman = who === "ba" || who === "me" || who === "gai", kid = who === "trai" || who === "gai";
  const hair = old ? c.silver : c.dark;
  const cloth = who === "ong" || who === "ba" ? c.dark : who === "me" || who === "gai" ? c.cloth2 : who === "trai" ? c.white : c.cloth;
  const my = 68, sm = calm ? 1.2 : 4.4;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <radialGradient id={`${id}g`} cx="0.42" cy="0.36" r="0.75"><stop offset="0" stopColor={c.glow} /><stop offset="1" stopColor={c.paper} /></radialGradient>
      {backdrop && <rect x={-50} y={0} width={100} height={130} fill={`url(#${id}g)`} />}
      {/* hair behind the head */}
      {(who === "me" || who === "gai") && <path d="M -27 46 C -34 72 -31 88 -24 98 H 24 C 31 88 34 72 27 46 Z" fill={c.dark} stroke={c.ink} strokeWidth={1.8} />}
      {/* shoulders and clothes */}
      <path d={kid ? "M -36 132 C -35 104 -22 93 -9 90 H 9 C 22 93 35 104 36 132 Z" : "M -45 132 C -44 102 -28 92 -10 88 H 10 C 28 92 44 102 45 132 Z"} fill={cloth} stroke={c.ink} strokeWidth={2} />
      <path d={kid ? "M 14 93 C 26 97 33 108 34 131 H 23 C 23 114 20 102 14 93 Z" : "M 14 92 C 28 96 38 106 41 132 H 27 C 27 114 22 101 14 92 Z"} fill={c.ink} opacity={0.2} />
      <path d="M -8 76 V 90 Q 0 98 8 90 V 76 Z" fill={c.sh} stroke={c.ink} strokeWidth={1.6} />
      {(who === "ong" || who === "ba") && <g><path d="M -10 86 Q 0 97 10 86 L 12 93 Q 0 104 -12 93 Z" fill={c.dark} stroke={c.ink} strokeWidth={1.5} /><path d="M 1 99 Q 12 106 20 120 L 22 131" fill="none" stroke={c.silver} strokeWidth={1.1} opacity={0.7} />{[[8, 103], [17, 114]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.7} fill={c.silver} stroke={c.ink} strokeWidth={0.6} />)}</g>}
      {(who === "bo" || who === "trai") && <g><path d="M -9 87 L 0 99 L -11 107 L -17 91 Z M 9 87 L 0 99 L 11 107 L 17 91 Z" fill={c.white} stroke={c.ink} strokeWidth={1.5} /><path d="M 0 100 V 131" stroke={c.ink} strokeWidth={1.2} opacity={0.6} />{[110, 122].map((y) => <circle key={y} cx={0} cy={y} r={1.5} fill={c.ink} />)}</g>}
      {(who === "me" || who === "gai") && <path d="M -11 88 Q 0 103 11 88 L 15 91 Q 0 111 -15 91 Z" fill={c.white} stroke={c.ink} strokeWidth={1.4} />}
      {/* head */}
      {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 25.5} cy={56} rx={4.4} ry={6.6} fill={d > 0 ? c.sh : c.skin} stroke={c.ink} strokeWidth={1.6} />{woman && !kid && <circle cx={d * 26} cy={64} r={1.7} fill={c.white} stroke={c.ink} strokeWidth={0.7} />}</g>)}
      <path d={old ? "M -25 50 C -26 28 -14 22 0 22 C 14 22 26 28 25 50 C 25 66 15 81 0 82 C -15 81 -25 66 -25 50 Z" : "M -25 50 C -26 28 -14 22 0 22 C 14 22 26 28 25 50 C 25 68 13 80 0 80 C -13 80 -25 68 -25 50 Z"} fill={c.skin} stroke={c.ink} strokeWidth={2} />
      {/* soft light from the left */}
      <path d="M 12 24 C 22 30 25.500 40 25 50 C 25 67 14 80 1 81 C 13 72 20 58 12 24 Z" fill={c.sh} opacity={0.38} />
      <ellipse cx={-14} cy={61} rx={6} ry={3.6} fill={tone === "colour" ? "#e8836c" : c.sh} opacity={0.3} /><ellipse cx={14} cy={61} rx={6} ry={3.6} fill={tone === "colour" ? "#e8836c" : c.sh} opacity={0.4} />
      {/* eyes that look at you */}
      {[-10, 10].map((x) => (
        <g key={x}>
          <path d={`M ${x - 6} 52 Q ${x} ${old ? 46.6 : 45} ${x + 6} 52 Q ${x} 56.500 ${x - 6} 52 Z`} fill={c.white} />
          <circle cx={x} cy={50.8} r={kid ? 3.9 : 3.3} fill={c.eye} /><circle cx={x} cy={50.8} r={1.6} fill={c.ink} /><circle cx={x - 1.2} cy={49.5} r={1.1} fill="#fff" />
          <path d={`M ${x - 6.6} 52 Q ${x} ${old ? 45.4 : 43.8} ${x + 6.6} 51.500`} fill="none" stroke={c.ink} strokeWidth={old ? 1.7 : 2} />
          {woman && !old && <path d={`M ${x + Math.sign(x) * 5.6} 50 l ${Math.sign(x) * 2.6} -1.800`} stroke={c.ink} strokeWidth={1.3} />}
          {!kid && <path d={`M ${x - 5} 55.200 Q ${x} 57.400 ${x + 5} 55.200`} fill="none" stroke={c.sh} strokeWidth={1.1} />}
          <path d={`M ${x - 7} ${old ? 42.5 : 41.5} Q ${x} ${woman ? 37.5 : 37} ${x + 7} ${old ? 42.5 : 41.5}`} fill="none" stroke={old ? c.silver : c.dark} strokeWidth={woman || kid ? 1.6 : 2.8} />
          {old && <path d={`M ${x - 7} 42.500 Q ${x} 37.800 ${x + 7} 42.500`} fill="none" stroke={c.ink} strokeWidth={0.7} opacity={0.6} />}
        </g>
      ))}
      <path d={kid ? "M -2 61 Q 0.500 63 3 61" : "M 1.500 52 Q 4.600 60 1 62.500 Q -1.500 63.400 -3.500 61.800"} fill="none" stroke={c.sh} strokeWidth={1.7} />
      <path d={`M -8 ${my} Q 0 ${my + sm} 8 ${my}`} fill="none" stroke={c.ink} strokeWidth={1.7} /><path d={`M -4.500 ${my + sm * 0.5 + 1.8} Q 0 ${my + sm * 0.5 + 4.6} 4.500 ${my + sm * 0.5 + 1.8}`} fill={c.lip} opacity={0.6} />
      {!calm && !kid && <path d={`M -10 ${my - 1.6} q -1.400 1 -1 2.600 M 10 ${my - 1.6} q 1.400 1 1 2.600`} fill="none" stroke={c.sh} strokeWidth={1.2} />}
      {old && <path d="M -9 31.500 Q 0 29.500 9 31.500 M -7 35 Q 0 33.400 7 35 M -18.500 50 l -3.400 -1.600 M -18.500 53 l -3.600 0.600 M 18.500 50 l 3.400 -1.600 M 18.500 53 l 3.600 0.600 M -8.500 61 Q -12.500 65 -11.500 71 M 8.500 61 Q 12.500 65 11.500 71" fill="none" stroke={c.sh} strokeWidth={1.2} />}
      {/* hair, turban, beard */}
      {who === "ong" && <g>
        <path d="M -26 38 C -28 14 -14 9 0 9 C 14 9 28 14 26 38 Q 0 22 -26 38 Z" fill={c.dark} stroke={c.ink} strokeWidth={1.8} />
        <path d="M -26 32 Q 0 15 26 32 M -24.500 25.500 Q 0 10 24.500 25.500 M -20 18.500 Q 0 7.500 20 18.500" fill="none" stroke={c.silver} strokeWidth={1} opacity={0.5} />
        <path d="M -8 66 Q -3 63.500 0 65.500 Q 3 63.500 8 66 Q 4 67.500 0 67 Q -4 67.500 -8 66 Z" fill={c.silver} stroke={c.ink} strokeWidth={0.8} />
        <path d="M -5 74 Q 0 77 5 74 Q 6 88 0.500 97 Q -6 88 -5 74 Z" fill={c.silver} stroke={c.ink} strokeWidth={1} /><path d="M -1.500 78 Q -2 87 0 93 M 2 78 Q 2.500 85 1 91" fill="none" stroke={c.ink} strokeWidth={0.6} opacity={0.5} />
      </g>}
      {who === "ba" && !hat && <g>
        <path d="M -25.500 50 C -31 20 -14 11 0 11 C 14 11 31 20 25.500 50 C 22 36 12 28 0 25 C -12 28 -22 36 -25.500 50 Z" fill={hair} stroke={c.ink} strokeWidth={1.8} />
        <path d="M 0 25 V 12 M -5 25 C -16 28 -22 36 -24 44 M -7 20 C -18 22 -24 30 -26 38 M 5 25 C 16 28 22 36 24 44 M 7 20 C 18 22 24 30 26 38" fill="none" stroke={c.ink} strokeWidth={0.8} opacity={0.5} />
        <path d="M -27 31 C -28 8 -12 3 0 3 C 12 3 28 8 27 31 C 20 17 10 13 0 13 C -10 13 -20 17 -27 31 Z" fill={c.dark} stroke={c.ink} strokeWidth={1.8} /><path d="M -20 14 l 5 5 M -9 6.500 l 3 7 M 4 4.500 l -1 8 M 15 9 l -5 6 M 23 18 l -6 3" stroke={c.silver} strokeWidth={0.9} opacity={0.55} />
      </g>}
      {who === "bo" && <g><path d="M -26 48 C -30 20 -16 11 2 11 C 20 11 30 22 26 48 C 24 42 23 37 20 33 C 8 35 -6 32 -13 26 C -16 33 -23 38 -26 48 Z" fill={hair} stroke={c.ink} strokeWidth={1.8} /><path d="M -13 25 Q 2 14 19 21 M -8 27 Q 6 20 21 28" fill="none" stroke={c.silver} strokeWidth={1.2} opacity={0.5} /></g>}
      {who === "me" && <g><path d="M -26.500 54 C -31 20 -14 10 0 10 C 14 10 31 20 26.500 54 C 24 38 14 30 -3 24 C -14 30 -23 38 -26.500 54 Z" fill={hair} stroke={c.ink} strokeWidth={1.8} /><path d="M -4 23 C -16 25 -23 34 -25 44 M 0 18 C 14 20 23 30 25 42" fill="none" stroke={c.silver} strokeWidth={1.1} opacity={0.45} /></g>}
      {who === "trai" && <path d="M -26 47 C -30 20 -14 12 0 12 C 14 12 30 20 26 47 L 20 35 L 13 39 L 7 33 L 0 38 L -7 33 L -13 39 L -20 35 Z" fill={hair} stroke={c.ink} strokeWidth={1.8} />}
      {who === "gai" && <g><path d="M -26.500 50 C -30 18 -14 11 0 11 C 14 11 30 18 26.500 50 L 22 37 Q 0 41 -22 37 Z" fill={hair} stroke={c.ink} strokeWidth={1.8} /><path d="M 14 14 l 10 -6 l 1 9 l 8 3 l -9 4 Z" fill={c.lip} stroke={c.ink} strokeWidth={1.2} /></g>}
      {hat && <g><path d="M -22 36 C -22 62 -12 82 -3 87 M 22 36 C 22 62 12 82 3 87" fill="none" stroke={c.lip} strokeWidth={1.7} opacity={0.75} /><path d="M -46 38 Q -18 20 0 -2 Q 18 20 46 38 Q 0 48 -46 38 Z" fill={c.glow} stroke={c.ink} strokeWidth={2} /><path d="M 0 -2 Q 18 20 46 38 Q 30 43 12 43.500 Z" fill={c.sh} opacity={0.35} /><path d="M -33 29 Q 0 38 33 29 M -20 18 Q 0 24 20 18 M -9 8 Q 0 11 9 8 M 0 -2 L -20 41 M 0 -2 L 20 41" fill="none" stroke={c.sh} strokeWidth={1.1} /></g>}
    </g>
  );
};

/** Small person of a group photo; (x, y) = middle of the chest line */
const Mini: React.FC<{x: number; y: number; s?: number; who: Who; cloth: string; c: Pal}> = ({x, y, s = 1, who, cloth, c}) => {
  const old = who === "ong" || who === "ba", woman = who === "ba" || who === "me" || who === "gai"; const hair = old ? c.silver : c.dark;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {(who === "me" || who === "gai") && <path d="M -10 -18 Q -13 -4 -8 0 H 8 Q 13 -4 10 -18 Z" fill={hair} stroke={c.ink} strokeWidth={1} />}
      <path d="M -15 40 C -16 10 -12 1 -4 -1 H 4 C 12 1 16 10 15 40 Z" fill={cloth} stroke={c.ink} strokeWidth={1.3} />
      <path d="M 5 0 C 12 2 15.500 11 15 40 H 9 C 10 20 9 8 5 0 Z" fill={c.ink} opacity={0.18} />
      <path d="M -4 -2 L 0 5 L 4 -2" fill={c.white} stroke={c.ink} strokeWidth={0.9} />
      <circle cx={0} cy={-13} r={10.6} fill={c.skin} stroke={c.ink} strokeWidth={1.3} />
      <path d="M 5 -22 A 10.600 10.600 0 0 1 2 -2.800 Q 9 -10 5 -22 Z" fill={c.sh} opacity={0.4} />
      <path d={who === "bo" || who === "trai" ? "M -10.800 -12 C -12 -26 -5 -27 1 -27 C 9 -27 12 -21 10.800 -12 L 8 -18 Q 0 -17 -5 -21 Z" : who === "ong" ? "M -10.800 -13 C -11 -19 -9 -21 -7.500 -22 Q -9 -16 -10.800 -13 Z M 10.800 -13 C 11 -19 9 -21 7.500 -22 Q 9 -16 10.800 -13 Z" : "M -10.900 -10 C -13 -26 -5 -27 0 -27 C 5 -27 13 -26 10.900 -10 Q 8 -19 0 -21.500 Q -8 -19 -10.900 -10 Z"} fill={hair} stroke={c.ink} strokeWidth={1} />
      <circle cx={-3.8} cy={-12} r={1.35} fill={c.ink} /><circle cx={3.8} cy={-12} r={1.35} fill={c.ink} />
      <path d="M -6 -15.500 q 2 -1.500 4 -0.300 M 2 -15.800 q 2 -1.200 4 0.300" fill="none" stroke={old ? c.sh : c.ink} strokeWidth={0.8} />
      <circle cx={-6.6} cy={-8.6} r={1.9} fill={c.lip} opacity={0.35} /><circle cx={6.6} cy={-8.6} r={1.9} fill={c.lip} opacity={0.35} />
      <path d="M -3.400 -7.800 Q 0 -4.600 3.400 -7.800" fill="none" stroke={c.ink} strokeWidth={1.1} />
      {who === "ong" && <path d="M -2 -4.400 Q 0 4 2 -4.400 Z" fill={c.silver} stroke={c.ink} strokeWidth={0.6} />}
      {woman && !old && <circle cx={8.5} cy={-20.500} r={1.9} fill={c.lip} />}
    </g>
  );
};

/** Family in a photo studio: grandparents seated in front, parents behind, children between. Box 132 × 88 from (0, 0). */
const FamilyPhoto: React.FC<{tone: Tone; n: number}> = ({tone, n}) => {
  const c = PAL[tone];
  return (
    <g>
      <rect width={132} height={88} fill={c.paper} />
      {/* painted studio curtain and a balustrade */}
      <ellipse cx={62} cy={36} rx={52} ry={40} fill={c.glow} opacity={0.75} />
      <path d="M 0 0 H 24 Q 18 34 4 58 L 0 60 Z M 132 0 H 108 Q 114 34 128 58 L 132 60 Z" fill={c.cloth2} opacity={0.75} /><path d="M 7 0 Q 7 30 1 50 M 15 0 Q 13 28 4 50 M 125 0 Q 125 30 131 50 M 117 0 Q 119 28 128 50" fill="none" stroke={c.ink} strokeWidth={0.9} opacity={0.4} />
      <rect x={0} y={74} width={132} height={14} fill={c.sh} opacity={0.55} />
      <Mini who="bo" x={46} y={39} s={0.95} cloth={c.white} c={c} /><Mini who="me" x={84} y={41} s={0.92} cloth={c.cloth2} c={c} />
      {n > 5 && <Mini who="trai" x={65} y={43} s={0.78} cloth={c.cloth} c={c} />}
      <Mini who="ong" x={27} y={56} cloth={c.dark} c={c} /><Mini who="ba" x={104} y={56} cloth={c.cloth} c={c} />
      <Mini who="gai" x={56} y={65} s={0.74} cloth={c.lip} c={c} /><Mini who="trai" x={77} y={67} s={0.7} cloth={c.white} c={c} />
    </g>
  );
};
/** Wedding photo: he in a suit, she in a white áo dài with a turban and flowers. Box 74 × 94 */
const CouplePhoto: React.FC<{tone: Tone}> = ({tone}) => {
  const c = PAL[tone];
  return (
    <g>
      <rect width={74} height={94} fill={c.paper} /><ellipse cx={36} cy={42} rx={34} ry={42} fill={c.glow} opacity={0.8} />
      <g transform="translate(25 48) scale(1.22)"><Mini who="bo" x={0} y={0} cloth={c.dark} c={c} /></g>
      <g transform="translate(50 53) scale(1.16)"><Mini who="me" x={0} y={0} cloth={c.white} c={c} /><path d="M -12 -20 Q 0 -31 12 -20 Q 0 -25 -12 -20 Z" fill={c.lip} stroke={c.ink} strokeWidth={0.9} /></g>
      {[[37, 80, 5], [44, 77, 5.500], [51, 80, 5], [41, 84, 4.500], [48, 85, 4.500]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? c.white : c.lip} stroke={c.ink} strokeWidth={0.9} />)}
    </g>
  );
};

/* ── village paintings, box 180 × 106 ── */
const INK = "#33261c";
const LakeBoat: React.FC<{id: string}> = ({id}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a45e" /><stop offset="0.6" stopColor="#fbdc9a" /><stop offset="1" stopColor="#fdeec4" /></linearGradient>
    <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3cf8d" /><stop offset="1" stopColor="#4d8a92" /></linearGradient>
    <rect width={180} height={66} fill={`url(#${id}s)`} /><circle cx={122} cy={40} r={12} fill="#fff4cf" /><circle cx={122} cy={40} r={18} fill="#fff4cf" opacity={0.3} />
    <path d="M 0 60 L 18 34 L 30 46 L 48 20 L 66 44 L 78 36 L 98 62 Z" fill="#a98aa0" opacity={0.75} /><path d="M 84 66 L 108 48 L 126 58 L 148 32 L 180 60 V 68 H 84 Z" fill="#85788f" opacity={0.7} /><path d="M 0 66 V 52 Q 16 46 30 54 T 66 58 T 100 66 Z" fill="#5d7c70" />
    <rect y={65} width={180} height={41} fill={`url(#${id}w)`} /><path d="M 108 70 H 138 M 112 75 H 132 M 104 81 H 142 M 116 87 H 130" stroke="#fff4cf" strokeWidth={1.8} opacity={0.8} />
    <path d="M 40 81 Q 62 92 88 80 Q 82 91 64 91 Q 46 91 40 81 Z" fill="#5c3a22" stroke={INK} strokeWidth={1.3} /><path d="M 68 82 C 67 74 70 71 73 71 C 77 71 79 75 78 82 Z" fill="#7a3b2a" stroke={INK} strokeWidth={1.1} /><circle cx={73.5} cy={67.5} r={3.4} fill="#e8bf94" stroke={INK} strokeWidth={0.9} /><path d="M 66 67 L 73.500 59.500 L 81 67 Q 73.500 69.500 66 67 Z" fill="#ecd38c" stroke={INK} strokeWidth={1.1} /><path d="M 78 75 L 94 96" stroke={INK} strokeWidth={1.6} />
    <path d="M 46 95 H 84 M 54 99 H 74" stroke="#274f58" strokeWidth={1.5} opacity={0.55} />
    <path d="M 6 106 Q 8 86 3 74 M 11 106 Q 13 90 14 78 M 17 106 Q 20 94 26 86 M 172 106 Q 172 90 177 80 M 166 106 Q 163 94 158 88" fill="none" stroke="#2f5a3c" strokeWidth={2.2} /><ellipse cx={14} cy={76} rx={1.8} ry={5} fill="#7a4a24" />
    <path d="M 84 22 q 4 -4 7 0 q 3 -4 7 0 M 100 14 q 3 -3 5 0 q 2 -3 5 0 M 70 14 q 3 -3 5 0 q 2 -3 5 0" fill="none" stroke={INK} strokeWidth={1.3} />
  </g>
);
const FluteBoy: React.FC = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <rect width={180} height={106} fill="#cfe8ea" /><circle cx={34} cy={22} r={9} fill="#ffd978" />
    <path d="M 0 52 Q 30 34 62 48 T 126 44 T 180 50 V 70 H 0 Z" fill="#8bb6a2" /><rect y={58} width={180} height={48} fill="#b9ca5c" /><path d="M 0 74 Q 60 64 180 76 V 106 H 0 Z" fill="#7fae49" />
    <path d="M 0 65 Q 80 60 180 66 M 24 62 L 6 76 M 70 61 L 66 72 M 118 62 L 130 74" stroke="#5f8a38" strokeWidth={1.3} fill="none" opacity={0.7} />
    {/* banyan and a far roof */}
    <path d="M 148 84 C 152 66 150 56 146 46 H 160 C 158 58 160 70 168 84 Z" fill="#7a5234" stroke={INK} strokeWidth={1.3} /><path d="M 120 40 C 112 26 126 14 138 18 C 144 4 166 4 170 16 C 184 18 188 34 178 42 C 170 52 156 46 150 48 C 140 54 124 50 120 40 Z" fill="#4c8a48" stroke={INK} strokeWidth={1.4} /><path d="M 130 28 q 6 -8 14 -4 M 150 18 q 8 -6 14 0 M 140 40 q 8 -5 14 0" fill="none" stroke="#a7cf6c" strokeWidth={2.4} />
    <path d="M 82 56 L 88 48 H 106 L 112 56 Z" fill="#b9573c" stroke={INK} strokeWidth={1} /><rect x={86} y={56} width={22} height={7} fill="#efdcae" stroke={INK} strokeWidth={0.9} />
    {/* kite */}
    <path d="M 60 12 L 70 18 L 62 26 L 54 19 Z" fill="#d8503c" stroke={INK} strokeWidth={1} /><path d="M 62 26 q -6 5 -1 9 M 61 24 Q 72 40 70 50" fill="none" stroke={INK} strokeWidth={0.8} />
    {/* buffalo */}
    <path d="M 40 72 C 38 62 50 60 62 61 C 78 58 92 60 94 70 C 95 78 92 82 91 96 H 85 L 84 84 C 76 87 64 87 57 84 L 56 96 H 50 L 48 82 C 42 80 40 77 40 72 Z" fill="#5f5a5c" stroke={INK} strokeWidth={1.5} />
    <path d="M 42 64 C 34 60 25 64 22 72 C 20 79 25 82 30 79 C 36 80 42 76 44 70 Z" fill="#6d6769" stroke={INK} strokeWidth={1.4} /><path d="M 32 63 C 24 60 20 53 24 48 M 40 62 C 44 56 44 51 40 46" fill="none" stroke={INK} strokeWidth={3} /><path d="M 32 63 C 24 60 20 53 24 48 M 40 62 C 44 56 44 51 40 46" fill="none" stroke="#d9cdb0" strokeWidth={1.4} /><circle cx={31} cy={70} r={1.3} fill={INK} /><path d="M 94 68 Q 101 76 97 86" fill="none" stroke={INK} strokeWidth={1.6} />
    {/* boy with a flute */}
    <path d="M 60 62 C 58 50 62 45 67 45 C 73 45 76 51 75 62 Z" fill="#b8453a" stroke={INK} strokeWidth={1.2} /><path d="M 72 60 Q 80 62 78 74" fill="none" stroke={INK} strokeWidth={5} /><path d="M 72 60 Q 80 62 78 74" fill="none" stroke="#e8bf94" strokeWidth={3} />
    <circle cx={66} cy={38} r={6.4} fill="#efc79c" stroke={INK} strokeWidth={1.2} /><path d="M 60 36 C 60 28 72 28 72.500 36 Q 66 32 60 36 Z" fill={INK} /><path d="M 62 37.500 q 1.500 -1.200 3 0" fill="none" stroke={INK} strokeWidth={0.9} /><path d="M 48 44 L 66 41.500" stroke="#c99a4a" strokeWidth={2.2} /><path d="M 68 50 L 56 43.500" stroke="#efc79c" strokeWidth={2.4} />
    <path d="M 10 100 l -3 -9 M 14 100 l 0 -11 M 18 100 l 4 -9 M 120 100 l -3 -8 M 124 100 l 1 -10 M 128 100 l 4 -8" stroke="#3f7434" strokeWidth={1.6} /><circle cx={16} cy={88} r={1.7} fill="#fff3b0" /><circle cx={125} cy={89} r={1.7} fill="#f7b2c4" />
  </g>
);
const CarpMoon: React.FC = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {/* Đông Hồ print: carp looking at the moon, on shell paper */}
    <rect width={180} height={106} fill="#efd9a0" />{Array.from({length: 26}, (_, i) => <path key={i} d={`M ${(i * 47) % 176} ${(i * 31) % 102} l 7 2`} stroke="#fff3cf" strokeWidth={1.2} opacity={0.7} />)}
    <circle cx={148} cy={22} r={11} fill="#fff8dc" stroke={INK} strokeWidth={1.5} />
    <path d="M 40 70 C 48 40 82 26 112 38 C 128 44 134 54 131 62 C 122 74 92 70 74 78 C 62 83 54 86 44 84 C 40 80 38 76 40 70 Z" fill="#c8452f" stroke={INK} strokeWidth={2} />
    <path d="M 58 80 C 80 66 110 72 130 62 C 122 76 92 72 74 79 Z" fill="#f3e0a8" stroke={INK} strokeWidth={1} />
    <path d="M 44 74 C 30 66 24 52 14 52 C 18 64 20 70 18 78 C 14 88 10 92 10 98 C 24 98 36 92 46 82 Z" fill="#3f7a55" stroke={INK} strokeWidth={1.8} /><path d="M 38 74 L 20 58 M 38 78 L 22 76 M 40 81 L 16 94" stroke={INK} strokeWidth={1.1} />
    <path d="M 74 38 C 80 22 98 20 108 24 C 104 30 104 34 106 36 Z" fill="#3f7a55" stroke={INK} strokeWidth={1.6} /><path d="M 84 34 L 90 24 M 94 34 L 100 25" stroke={INK} strokeWidth={1} />
    <path d="M 92 71 Q 92 84 82 88 Q 80 78 84 72 Z" fill="#e6a53a" stroke={INK} strokeWidth={1.4} />
    {[[58, 62], [68, 54], [80, 48], [66, 68], [78, 61], [91, 55], [92, 44], [102, 50], [89, 66], [101, 61]].map(([x, y]) => <path key={`${x}${y}`} d={`M ${x} ${y - 5} q -8 5 0 10`} fill="none" stroke="#f6d36a" strokeWidth={1.8} />)}
    <path d="M 112 39 Q 104 52 112 67" fill="none" stroke={INK} strokeWidth={1.6} /><circle cx={121} cy={50} r={4.2} fill="#fff8dc" stroke={INK} strokeWidth={1.4} /><circle cx={122} cy={49.5} r={1.9} fill={INK} /><path d="M 131 60 q 5 2 7 7 M 128 63 q 3 4 2 8" fill="none" stroke={INK} strokeWidth={1.3} />
    <path d="M 104 96 q 10 -6 20 0 t 20 0 t 20 0 M 112 103 q 10 -6 20 0 t 20 0" fill="none" stroke="#3b6f86" strokeWidth={2} /><ellipse cx={150} cy={86} rx={9} ry={3.4} fill="#fff8dc" stroke="#3b6f86" strokeWidth={1.2} />
    <path d="M 168 106 C 164 88 174 74 166 60 M 176 106 C 172 92 180 84 176 72" fill="none" stroke="#3f7a55" strokeWidth={3} /><path d="M 167 76 q -9 -2 -11 -9 q 10 0 11 9 M 168 90 q 8 -3 9 -10 q -9 1 -9 10" fill="#5f9a5c" stroke={INK} strokeWidth={0.9} />
  </g>
);
const RiverVillage: React.FC = () => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <rect width={180} height={106} fill="#bfe0ea" /><path d="M 20 18 q 8 -9 17 -2 q 10 -6 14 4 H 20 Z M 112 14 q 7 -7 14 -1 q 8 -4 11 4 H 112 Z" fill="#fff" />
    <path d="M 0 48 Q 40 28 84 46 T 180 40 V 62 H 0 Z" fill="#94b9a8" /><path d="M 0 56 Q 60 48 180 56 V 106 H 0 Z" fill="#79a84c" /><path d="M 104 58 C 90 68 130 74 112 84 C 98 92 78 96 70 106 H 180 V 92 C 160 86 158 80 146 74 C 134 68 128 64 128 58 Z" fill="#6fb0c4" stroke={INK} strokeWidth={1.1} /><path d="M 118 78 h 14 M 104 94 h 20 M 134 90 h 18" stroke="#dff3f4" strokeWidth={1.5} />
    <rect x={26} y={56} width={46} height={24} fill="#ecd7a5" stroke={INK} strokeWidth={1.4} /><path d="M 16 58 L 30 36 H 68 L 82 58 Q 49 64 16 58 Z" fill="#b8894a" stroke={INK} strokeWidth={1.5} /><path d="M 30 42 L 24 57 M 40 38 L 37 59 M 50 38 V 60 M 60 38 L 63 59 M 68 42 L 74 57" stroke="#7a5426" strokeWidth={1.1} /><rect x={43} y={62} width={11} height={18} fill="#5c3822" stroke={INK} strokeWidth={1} /><rect x={31} y={63} width={8} height={8} fill="#4d5a5c" stroke={INK} strokeWidth={0.9} /><rect x={59} y={63} width={8} height={8} fill="#4d5a5c" stroke={INK} strokeWidth={0.9} />
    <path d="M 66 34 q 4 -6 0 -11 q -4 -6 1 -11" fill="none" stroke="#fff" strokeWidth={2} opacity={0.8} />
    <path d="M 14 86 Q 10 56 16 26" fill="none" stroke={INK} strokeWidth={5} /><path d="M 14 86 Q 10 56 16 26" fill="none" stroke="#9a7750" strokeWidth={3} />{[[-16, -4], [-13, 8], [15, -5], [16, 7], [1, -13]].map(([x, y], i) => <path key={i} d={`M 16 26 Q ${16 + x * 0.6} ${26 + y - 6} ${16 + x} ${26 + y} Q ${16 + x * 0.5} ${26 + y * 0.6 + 2} 16 26 Z`} fill="#4c8a48" stroke={INK} strokeWidth={1.1} />)}
    <path d="M 92 72 Q 118 56 146 70" fill="none" stroke={INK} strokeWidth={4.6} /><path d="M 92 72 Q 118 56 146 70" fill="none" stroke="#c39a5c" strokeWidth={2.6} /><path d="M 100 70 V 80 M 137 67 V 79 M 92 64 Q 118 48 146 62" fill="none" stroke={INK} strokeWidth={1.3} />
    <path d="M 115 62 L 113 52 Q 118 46 122 52 L 121 62 Z" fill="#7d4f86" stroke={INK} strokeWidth={1} /><circle cx={118} cy={45.5} r={3} fill="#efc79c" stroke={INK} strokeWidth={0.9} /><path d="M 111 45 L 118 38 L 125 45 Q 118 47 111 45 Z" fill="#ecd38c" stroke={INK} strokeWidth={1} />
    {[[122, 97], [137, 100], [150, 97]].map(([x, y]) => <g key={x}><path d={`M ${x - 5} ${y} q 5 5 10 -1 q -3 -3 -6 -1 Z`} fill="#fff" stroke={INK} strokeWidth={0.9} /><circle cx={x - 5} cy={y - 3} r={2} fill="#fff" stroke={INK} strokeWidth={0.8} /><path d={`M ${x - 7} ${y - 3} l -2.500 0.800`} stroke="#e08a2c" strokeWidth={1.4} /></g>)}
    <path d="M 160 84 C 158 74 162 66 160 58 M 168 86 C 168 74 172 70 172 60" stroke="#5d7d3a" strokeWidth={2.2} fill="none" /><path d="M 150 58 C 146 48 156 42 162 46 C 168 40 180 46 178 56 C 176 64 156 66 150 58 Z" fill="#4c8a48" stroke={INK} strokeWidth={1.2} />
  </g>
);
const Certificate: React.FC = () => (
  <g strokeLinecap="round">
    <rect width={132} height={88} fill="#fdf5dc" /><rect x={4} y={4} width={124} height={80} fill="none" stroke="#c23a2c" strokeWidth={2} /><rect x={7.5} y={7.5} width={117} height={73} fill="none" stroke="#d9a63c" strokeWidth={1.2} />
    {[[8, 8, 0], [124, 8, 90], [124, 80, 180], [8, 80, 270]].map(([x, y, r]) => <path key={r} transform={`translate(${x} ${y}) rotate(${r})`} d="M 0 12 Q 1 1 12 0 Q 8 4 9 9 Q 4 8 0 12 Z" fill="#d9a63c" />)}
    <path d="M 66 11 l 2 4.300 l 4.700 0.500 l -3.500 3.200 l 1 4.600 l -4.200 -2.400 l -4.200 2.400 l 1 -4.600 l -3.500 -3.200 l 4.700 -0.500 Z" fill="#d8372a" />
    <text x={66} y={38} textAnchor="middle" fontSize={14.5} fontWeight={800} fill="#c23a2c" fontFamily="Georgia, 'Times New Roman', serif">GIẤY KHEN</text>
    <path d="M 30 47 H 102 M 22 55 H 110 M 22 62 H 84" stroke="#5a4634" strokeWidth={1.4} opacity={0.6} />
    <circle cx={101} cy={69} r={8} fill="none" stroke="#d8372a" strokeWidth={1.6} /><circle cx={101} cy={69} r={4} fill="#d8372a" opacity={0.55} /><path d="M 88 74 q 6 -11 9 -3 t 7 -1 t 9 -2" fill="none" stroke="#27407c" strokeWidth={1.4} />
    <path d="M 24 76 q 3 -8 6 0 q 6 -5 4 2 q -7 4 -14 0 q -2 -6 4 -2 Z" fill="#e88aa0" stroke="#a4465c" strokeWidth={0.8} />
  </g>
);

const PAINTINGS = [LakeBoat, FluteBoy, RiverVillage, CarpMoon] as const;
export type PictureKind = "photo" | "family" | "paper" | "landscape";
const BOX: Record<PictureKind, [number, number]> = {photo: [74, 94], family: [132, 88], paper: [132, 88], landscape: [180, 106]};

/** The picture itself, filling w × h from (x, y); the same `pick` always gives the same picture. */
export const Picture: React.FC<{kind: PictureKind; x: number; y: number; w: number; h: number; pick?: number; time?: string; old?: boolean}> = ({kind, x, y, w, h, pick = 0, time = "day", old}) => {
  const id = useUid("pic");
  const mirrored = React.useContext(MirrorCtx) && kind === "paper";
  const [bw, bh] = BOX[kind];
  const k = Math.max(w / bw, h / bh);
  const n = Math.abs(Math.round(pick));
  const tone: Tone = old ? "sepia" : (["sepia", "colour", "sepia"] as const)[n % 3];
  const Paint = old ? (n % 2 ? CarpMoon : LakeBoat) : PAINTINGS[n % PAINTINGS.length];
  return (
    <g>
      <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${id}c)`}>
        <g transform={`translate(${x + (w - bw * k) / 2} ${y + (h - bh * k) / 2}) scale(${k})${mirrored ? ` translate(${bw} 0) scale(-1 1)` : ""}`}>
          {kind === "landscape" ? <Paint id={id} /> : kind === "paper" ? <Certificate /> : kind === "family" ? <FamilyPhoto tone={tone} n={5 + (n % 2)} /> : n % 3 === 0 ? <CouplePhoto tone={tone} /> : <g transform="translate(37 0) scale(0.74)"><Bust who={n % 3 === 1 ? "ba" : "me"} tone={tone} /></g>}
        </g>
        {time !== "day" && <rect x={x} y={y} width={w} height={h} fill={time === "night" ? "#141a2c" : "#7a4420"} opacity={time === "night" ? 0.45 : 0.18} />}
        <path d={`M ${x} ${y + h * 0.42} L ${x + w * 0.3} ${y} H ${x + w * 0.42} L ${x} ${y + h * 0.62} Z`} fill="#fff" opacity={time === "night" ? 0.05 : 0.12} />
      </g>
    </g>
  );
};
