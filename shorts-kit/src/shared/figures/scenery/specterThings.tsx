/** The children, funeral things, offerings and light effects of specters.tsx (same rules: origin = the ground under the item). */
import React from "react";
import {DogArt} from "./animals";
import {Flame, Glow, LINE, Smoke, rnd} from "./kit";
import {ease, Glaive, Limb, type FxDraw} from "./specters";

const FEET = 929;

/** A small boy (≈ 300 px). v: thuy (drowned, grey, wet) | lam (sea-blue clothes) | hanh (possessed)
 *  pose: stand | backrun | hop | sing | held | wave | half (out of the water) | shoo; face: coal | green | white | up | shut | cry | sad; mouth: grin | tongue | fang | shut */
export const Boy: React.FC<FxDraw> = ({it, frame, uid, moving}) => {
  const v = it.v ?? "thuy";
  const pose = it.pose ?? "stand";
  if (v === "coat") // a child wrapped in a raincoat on somebody's back
    return (
      <g strokeLinejoin="round">
        <Limb d="M 6 -60 L 40 -14" fill="#4b4038" w={18} />
        <path d="M -44 -50 Q -58 -190 -30 -236 Q 0 -300 44 -262 Q 78 -220 74 -140 Q 74 -80 56 -46 Q 6 -30 -44 -50 Z" fill="#5f7f5a" stroke={LINE} strokeWidth={5.5} />
        <path d="M -14 -240 Q 16 -200 10 -60 M 44 -236 Q 58 -160 46 -64" fill="none" stroke="#41593e" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  const skin = v === "thuy" ? "#a9bcc4" : v === "lam" ? "#cfd8dc" : "#e6d8c6";
  const shirt = v === "thuy" ? "#53656e" : v === "lam" ? "#2f7fc0" : "#c9893a";
  const pants = v === "thuy" ? "#39464d" : v === "lam" ? "#215c8e" : "#4b4038";
  const c = frame / 4;
  const oneLeg = pose === "hop" || pose === "sing";
  const hop = oneLeg ? -Math.abs(Math.sin(frame / 9)) * 46 : 0;
  const st = pose === "backrun" || (moving && pose === "stand") ? Math.sin(c) * 40 : 0;
  const wv = Math.sin(frame / 7) * 18;
  const legs = oneLeg
    ? ["M -12 -96 L -14 -4", "M 14 -96 L 44 -66 L 18 -40"]
    : pose === "held"
      ? [`M -12 -96 L ${-30 + Math.sin(c) * 14} -10`, `M 14 -96 L ${36 + Math.cos(c) * 14} -14`]
      : [`M -12 -96 L ${-16 + st} ${-4 - Math.max(0, st) * 0.4}`, `M 14 -96 L ${18 - st} ${-4 - Math.max(0, -st) * 0.4}`];
  const arms =
    pose === "wave" || pose === "half"
      ? ["M -32 -186 Q -56 -150 -52 -112", `M 32 -186 Q 70 -190 ${84 + wv} -250`]
      : pose === "shoo"
        ? [`M -32 -186 Q -76 -190 ${-92 - wv} -214`, `M 32 -186 Q 76 -190 ${92 + wv} -214`]
        : pose === "backrun"
          ? [`M -32 -186 Q -80 ${-160 + wv} -104 ${-200 - wv}`, `M 32 -186 Q 82 ${-150 - wv} 108 ${-176 + wv}`]
          : oneLeg
            ? [`M -32 -186 Q -70 -190 -96 ${-196 + wv * 0.5}`, `M 32 -186 Q 70 -190 96 ${-196 - wv * 0.5}`]
            : ["M -32 -186 Q -54 -150 -50 -110", "M 32 -186 Q 54 -150 50 -110"];
  const face = it.face ?? (v === "hanh" ? "white" : v === "lam" ? "sad" : "coal");
  const up = face === "up";
  const weep = face === "shut" || face === "cry" || face === "sad";
  const open = it.mouth === "grin" || (!it.mouth && !weep);
  return (
    <g transform={`translate(0 ${hop}) scale(0.86)`} strokeLinejoin="round">
      {v !== "hanh" && pose !== "half" && pose !== "held" ? <ellipse cx={0} cy={4 - hop} rx={52} ry={8} fill="#3c5a68" opacity={0.45} /> : null}
      {pose === "half" ? null : legs.map((d) => <Limb key={d} d={d} fill={pants} w={20} />)}
      <path d="M -36 -204 Q 0 -218 36 -204 L 40 -88 Q 0 -76 -40 -88 Z" fill={shirt} stroke={LINE} strokeWidth={5} />
      {v === "thuy" ? <path d="M -24 -188 q 6 40 -2 80 M 4 -190 q -6 50 4 86 M 26 -186 q -4 40 2 76" fill="none" stroke="#33434b" strokeWidth={3} /> : null}
      {arms.map((d) => <Limb key={d} d={d} fill={skin} w={16} />)}
      <g transform={`translate(0 -254) rotate(${up ? -18 : pose === "sing" ? Math.sin(frame / 9) * 8 : (it.tilt ?? 0)})`}>
        <circle cx={0} cy={0} r={58} fill={skin} stroke={LINE} strokeWidth={5.5} />
        <path d="M -60 -4 Q -60 -66 0 -66 Q 60 -66 60 -4 L 44 -20 L 30 -8 L 14 -24 L -4 -8 L -20 -24 L -36 -8 L -46 -20 Z" fill="#1d1a1c" stroke={LINE} strokeWidth={4} />
        {[-20, 20].map((x) => (
          <g key={x}>
            {face === "coal" ? <ellipse cx={x} cy={6} rx={13} ry={15} fill="#08070a" /> : null}
            {face === "green" ? <><Glow id={`${uid}g${x}`} x={x} y={6} r={44} color="#2bff9a" opacity={0.9} /><ellipse cx={x} cy={6} rx={13} ry={10} fill="#19e08a" stroke={LINE} strokeWidth={3} /></> : null}
            {face === "white" || up ? <><ellipse cx={x} cy={up ? -4 : 6} rx={14} ry={13} fill="#fff" stroke={LINE} strokeWidth={3} /><path d={`M ${x - 11} ${up ? -6 : 4} q 8 4 10 -4 M ${x + 10} ${up ? 0 : 10} q -8 -4 -8 4`} stroke="#c4201c" strokeWidth={2} fill="none" /></> : null}
            {face === "sad" ? <circle cx={x} cy={6} r={6} fill={LINE} /> : null}
          </g>
        ))}
        {face === "shut" || face === "cry" ? <path d="M -32 6 q 12 9 24 0 M 8 6 q 12 9 24 0" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" /> : null}
        {face === "sad" ? <path d="M -34 -14 l 18 -6 M 34 -14 l -18 -6" stroke={LINE} strokeWidth={4} strokeLinecap="round" /> : null}
        {weep ? <path d={`M -24 16 q -3 ${10 + (frame % 24) * 0.4} 0 ${20 + (frame % 24) * 0.5} M 24 16 q 3 ${10 + ((frame + 9) % 24) * 0.4} 0 ${20 + ((frame + 9) % 24) * 0.5}`} fill="none" stroke="#6fb6e6" strokeWidth={6} strokeLinecap="round" /> : null}
        {open ? <path d={`M -26 30 Q 0 ${50 + Math.abs(Math.sin(frame / 4)) * 8} 26 30 Q 0 36 -26 30 Z`} fill="#3a0c0c" stroke={LINE} strokeWidth={4} /> : <path d="M -14 38 Q 0 28 14 38" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />}
        {it.mouth === "tongue" ? <path d={`M -8 38 Q ${Math.sin(frame / 5) * 8} 66 2 84 Q 14 66 12 38 Z`} fill="#c2404a" stroke={LINE} strokeWidth={3} /> : null}
        {it.mouth === "fang" ? <path d="M -20 32 L -14 76 L -6 34 Z M 6 34 L 14 76 L 20 32 Z" fill="#fff" stroke={LINE} strokeWidth={3} /> : null}
      </g>
      {v === "thuy" && pose !== "half" ? <path d={`M -34 -86 v ${10 + (frame % 26)} M 30 -86 v ${10 + ((frame + 12) % 26)} M -50 -100 v ${8 + ((frame + 6) % 30)}`} stroke="#8fc7e0" strokeWidth={4} strokeLinecap="round" opacity={0.8} /> : null}
    </g>
  );
};

/** Little ghosts crawling, their cords knotted together, banknotes in their fists. */
export const Kids: React.FC<FxDraw> = ({it, frame}) => {
  const n = it.n ?? 5;
  const w = it.w ?? 760;
  return (
    <g>
      <path d={`M ${-w / 2 + w / n / 2} -40 ${Array.from({length: n - 1}, (_, i) => `q ${w / n / 2} ${(i % 2 ? -60 : 44) + Math.sin(frame / 14 + i) * 12} ${w / n} 0`).join(" ")}`} fill="none" stroke="#7a2c36" strokeWidth={12} strokeLinecap="round" />
      {Array.from({length: n}, (_, i) => {
        const c = Math.sin(frame / 8 + i * 1.5) * 9;
        return (
          <g key={i} transform={`translate(${-w / 2 + ((i + 0.5) / n) * w} ${i % 2 ? -14 : 0}) scale(${i % 2 ? -1 : 1} 1)`}>
            <Limb d={`M -44 -46 L ${-58 + c} -4`} fill="#b9a7b4" w={15} />
            <Limb d={`M 24 -46 L ${36 - c} -4`} fill="#b9a7b4" w={15} />
            <ellipse cx={-12} cy={-56} rx={52} ry={28} fill="#c9b6c2" stroke={LINE} strokeWidth={5} />
            <circle cx={50} cy={-86} r={44} fill="#d6c6cf" stroke={LINE} strokeWidth={5} />
            <ellipse cx={38} cy={-86} rx={8} ry={11} fill="#120b10" /><ellipse cx={64} cy={-86} rx={8} ry={11} fill="#120b10" />
            <path d={`M 34 -62 Q 50 ${-50 + Math.abs(c)} 68 -62 Z`} fill="#3a0c0c" stroke={LINE} strokeWidth={3} />
            <g transform={`translate(${36 - c} -8) rotate(-12)`}><rect x={-4} y={-24} width={44} height={22} rx={3} fill="#c8372f" stroke={LINE} strokeWidth={3} /><circle cx={18} cy={-13} r={6} fill="#f0b9a8" /></g>
          </g>
        );
      })}
    </g>
  );
};

const CoffinBox: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -230 0 L -244 -66 Q -120 -96 20 -96 Q 170 -96 244 -72 L 226 0 Z" fill="#a02a20" stroke={LINE} strokeWidth={6} />
    <path d="M -248 -66 Q -120 -128 20 -128 Q 170 -124 252 -72 Q 130 -94 20 -94 Q -110 -94 -248 -66 Z" fill="#c03a2c" stroke={LINE} strokeWidth={6} />
    <path d="M -214 -20 Q 0 -44 214 -20" fill="none" stroke="#e0b04a" strokeWidth={6} />
    <circle cx={0} cy={-58} r={20} fill="none" stroke="#e0b04a" strokeWidth={6} />
  </g>
);

/** Three burning sticks; burnt = how many pixels are already gone. */
const Sticks: React.FC<{frame: number; burnt?: number; h?: number}> = ({frame, burnt = 0, h = 110}) => (
  <g>
    {[-1, 0, 1].map((i) => (
      <g key={i}>
        <line x1={i * 10} y1={0} x2={i * 16} y2={-h + burnt} stroke="#a5352a" strokeWidth={5} />
        <circle cx={i * 16} cy={-h - 2 + burnt} r={5} fill="#ff8a3a" />
        <Smoke x={i * 16} y={-h - 6 + burnt} frame={frame} h={130} phase={i + 1} />
      </g>
    ))}
  </g>
);

/** v: carried (on poles at shoulder height; pose low | heavy) | head (same, incense at the left end) | hearse (pose empty) */
export const Coffin: React.FC<FxDraw> = ({it, frame, moving}) => {
  if (it.v === "hearse")
    return (
      <g strokeLinejoin="round">
        {[-190, 190].map((x) => (
          <g key={x}>
            <circle cx={x} cy={-50} r={50} fill="#3a2a20" stroke={LINE} strokeWidth={6} />
            {[0, 60, 120].map((a) => <line key={a} x1={-44} y1={0} x2={44} y2={0} transform={`translate(${x} -50) rotate(${(a + (moving ? frame * 6.7 : 0)).toFixed(1)})`} stroke="#c9a25a" strokeWidth={5} />)}
            <circle cx={x} cy={-50} r={14} fill="#c9a25a" stroke={LINE} strokeWidth={4} />
          </g>
        ))}
        <rect x={-300} y={-120} width={600} height={34} rx={6} fill="#8c2f24" stroke={LINE} strokeWidth={6} />
        {it.pose === "empty" ? null : <g transform="translate(0 -122)"><CoffinBox /></g>}
        {[-280, 280].map((x) => <rect key={x} x={x - 9} y={-400} width={18} height={290} fill="#c9962f" stroke={LINE} strokeWidth={5} />)}
        <path d={`M -330 -396 ${"q 15 34 30 0 q 15 34 30 0 ".repeat(11)}Z`} fill="#f1e6c8" stroke={LINE} strokeWidth={4} />
        <path d="M -344 -396 Q -290 -424 -250 -470 H 250 Q 290 -424 344 -396 Z" fill="#b3302a" stroke={LINE} strokeWidth={6} />
        <path d="M -250 -470 Q 0 -506 250 -470" fill="none" stroke="#e0b04a" strokeWidth={9} />
      </g>
    );
  const shake = it.pose === "heavy" ? Math.sin(frame / 2.4) * 3 : 0;
  return (
    <g transform={`translate(${shake} ${it.pose === "low" ? 150 : 0})`}>
      <rect x={-330} y={-318} width={660} height={18} rx={8} fill="#6b4a2c" stroke={LINE} strokeWidth={5} />
      <g transform="translate(0 -318)"><CoffinBox /></g>
      {it.incense ? <g transform={`translate(${it.v === "head" ? -190 : 200} -400)`}><Sticks frame={frame} burnt={it.n ?? 0} /></g> : null}
    </g>
  );
};

/** A possessed grown man on all fours like a dog, looking left. pose crawl | ram (head against the trunk) | eat | hood (sits tied up, black cloth over the head) */
export const DogMan: React.FC<FxDraw> = ({it, frame}) => {
  const pose = it.pose ?? "crawl";
  const skin = "#ecdcc6";
  const shirt = "#6d7f5a";
  const pants = "#2f2b33";
  if (pose === "hood") {
    const w = Math.sin(frame / 6) * 5;
    return (
      <g strokeLinejoin="round">
        <Limb d="M 10 -40 L -76 -30 L -112 -8" fill={pants} w={40} />
        <Limb d="M 26 -40 L -40 -18 L -88 -4" fill={pants} w={40} />
        <g transform={`rotate(${w} 20 -30)`}>
          <path d="M -36 -214 Q 20 -238 72 -210 L 82 -24 Q 20 -8 -40 -24 Z" fill={shirt} stroke={LINE} strokeWidth={6} />
          {[-176, -146, -116].map((y) => <g key={y} fill="none"><path d={`M -42 ${y} Q 20 ${y + 18} 78 ${y}`} stroke={LINE} strokeWidth={16} /><path d={`M -42 ${y} Q 20 ${y + 18} 78 ${y}`} stroke="#d0a860" strokeWidth={9} /></g>)}
          <path d={`M -50 -196 Q -62 -330 18 -334 Q 98 -330 88 -196 Q 60 -176 18 -190 Q -20 -176 -50 -196 Z`} fill="#1d1a20" stroke={LINE} strokeWidth={6} />
          <path d="M -26 -300 Q -34 -250 -24 -206 M 56 -304 Q 66 -250 58 -204" fill="none" stroke="#3b3642" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
    );
  }
  const ram = pose === "ram" ? Math.max(0, Math.sin(frame / 5)) * 46 : 0;
  const c = Math.sin(frame / 9) * (pose === "crawl" ? 8 : 3);
  const headY = pose === "eat" ? -84 + Math.abs(Math.sin(frame / 6)) * 12 : -196 + Math.sin(frame / 11) * 6;
  return (
    <g transform={`translate(${-ram} 0)`} strokeLinejoin="round">
      <ellipse cx={0} cy={3} rx={190} ry={16} fill="#000" opacity={0.22} />
      <Limb d={`M 108 -150 L ${64 + c} -20 L 168 -10`} fill="#221f26" w={36} />
      <Limb d={`M -86 -170 L ${-70 - c} -90 L ${-84 - c} -8`} fill="#d8c6ae" w={24} />
      <path d="M -120 -206 Q 0 -236 128 -196 Q 158 -160 138 -118 Q 20 -96 -96 -126 Q -142 -160 -120 -206 Z" fill={shirt} stroke={LINE} strokeWidth={6} />
      <path d="M 70 -212 Q 158 -200 150 -126 Q 118 -104 72 -110 Z" fill={pants} stroke={LINE} strokeWidth={6} />
      <Limb d={`M 126 -140 L ${98 - c} -18 L 196 -8`} fill={pants} w={38} />
      <Limb d={`M -104 -166 L ${-118 + c} -84 L ${-110 + c} -8`} fill={skin} w={26} />
      <path d={`M ${-132 + c} -6 h 34`} stroke={LINE} strokeWidth={12} strokeLinecap="round" />
      <g transform={`translate(-168 ${headY}) rotate(${pose === "eat" ? -24 : -4})`}>
        <circle r={66} fill={skin} stroke={LINE} strokeWidth={6} />
        <path d="M -48 -46 Q -10 -86 44 -58 Q 76 -34 66 14 L 48 -8 L 34 -30 L 8 -24 L -14 -42 L -34 -28 Z" fill="#1d1a1c" stroke={LINE} strokeWidth={4} />
        {[-40, -4].map((x) => <g key={x}><ellipse cx={x} cy={-4} rx={13} ry={12} fill="#fff" stroke={LINE} strokeWidth={3} /><circle cx={x - 4} cy={-2} r={5} fill="#b3201c" /></g>)}
        <path d="M -58 -24 l 22 8 M 10 -26 l -20 9" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
        <path d={`M -52 22 Q -24 ${38 + Math.abs(Math.sin(frame / 5)) * 14} 8 22 Q -22 14 -52 22 Z`} fill="#3a0c0c" stroke={LINE} strokeWidth={4} />
        <path d="M -40 22 l 4 12 l 6 -12 M -14 20 l 4 13 l 7 -11" fill="#fff" stroke={LINE} strokeWidth={2.5} />
        {it.v === "blood" ? <path d="M -34 -52 q -6 30 2 52 M -10 -56 q 6 26 -2 46 M 12 -50 q 6 40 0 66" fill="none" stroke="#a3161b" strokeWidth={8} strokeLinecap="round" /> : null}
      </g>
      {pose === "eat" ? <path d="M -236 -40 q -26 -16 -14 -34 q 14 0 18 16 q 26 -26 54 -8 q 16 22 -8 34 Z" fill="#d99032" stroke={LINE} strokeWidth={5} /> : null}
    </g>
  );
};

/** A long-haired girl on a branch, back of the hair to us. pose ears | face | up | point */
const Girl: React.FC<FxDraw> = ({it, frame}) => {
  const up = it.pose === "up";
  const sw = up ? 0 : Math.sin(frame / 14) * 16;
  const arms =
    it.pose === "face"
      ? ["M -36 -188 Q -72 -170 -24 -226", "M 36 -188 Q 72 -170 24 -226"]
      : up
        ? ["M -36 -188 Q -60 -150 -54 -100", "M 36 -188 Q 60 -150 54 -100"]
        : it.pose === "point"
          ? ["M -36 -188 Q -60 -150 -54 -100", "M 36 -188 Q 90 -190 150 -150"]
          : ["M -36 -188 Q -94 -190 -58 -246", "M 36 -188 Q 94 -190 58 -246"];
  const legs = up ? ["M -14 -110 L -16 -4", "M 14 -110 L 16 -4"] : [`M -18 -70 L -20 10 L ${-22 + sw} 92`, `M 18 -70 L 20 10 L ${18 + sw} 92`];
  const hx = it.pose === "face" ? 20 : 56;
  return (
    <g strokeLinejoin="round">
      {legs.map((d) => <Limb key={d} d={d} fill="#33303a" />)}
      <g transform={`translate(0 ${(up ? -40 : 0) + Math.sin(frame / 4) * 2})`}>
        <path d="M -38 -198 Q 0 -212 38 -198 L 46 -56 Q 0 -42 -46 -56 Z" fill="#d98aa0" stroke={LINE} strokeWidth={5} />
        {arms.map((d) => <Limb key={d} d={d} fill="#d98aa0" w={18} />)}
        <circle cx={0} cy={-246} r={52} fill="#ecdcc6" stroke={LINE} strokeWidth={5} />
        <path d={`M 0 -304 Q -66 -300 -64 -236 Q -66 -140 ${-52 + sw * 0.2} -92 L -30 -110 L -12 -88 L 6 -108 L 26 -88 L ${50 + sw * 0.2} -98 Q 66 -150 64 -236 Q 66 -300 0 -304 Z`} fill="#17141a" stroke={LINE} strokeWidth={4} />
        <path d="M -24 -286 Q -36 -200 -28 -120 M 10 -292 Q 6 -200 10 -116 M 36 -276 Q 44 -200 36 -124" fill="none" stroke="#37323c" strokeWidth={4} strokeLinecap="round" />
        {!it.pose || it.pose === "face" || it.pose === "ears" ? [-1, 1].map((d) => <circle key={d} cx={d * hx} cy={-240} r={15} fill="#ecdcc6" stroke={LINE} strokeWidth={4} />) : null}
      </g>
    </g>
  );
};

const HowlingDog: React.FC<{frame: number}> = ({frame}) => (
  <g strokeLinejoin="round">
    <ellipse cx={0} cy={3} rx={86} ry={13} fill="#000" opacity={0.28} />
    <path d="M -78 -6 Q -112 -30 -102 -62 Q -88 -40 -66 -26 Z" fill="#d99848" stroke={LINE} strokeWidth={5} />
    <path d="M -80 -4 Q -84 -74 -34 -96 Q 0 -124 14 -168 L 62 -150 Q 64 -88 42 -60 L 44 -4 H 18 L 16 -46 L -14 -34 L -6 -4 Z" fill="#d99848" stroke={LINE} strokeWidth={5.5} />
    <path d="M 34 -140 Q 40 -88 20 -58" fill="none" stroke="#f5e3c0" strokeWidth={14} strokeLinecap="round" />
    <path d="M -2 -204 L -30 -196 L -4 -178 Z" fill="#b57830" stroke={LINE} strokeWidth={4} />
    <path d={`M 10 -160 Q -10 -190 8 -214 Q 24 -228 42 -218 L 88 -262 Q 100 -262 98 -250 L 78 -216 L 96 ${-226 + Math.sin(frame / 9) * 4} Q 98 -212 82 -204 L 62 -148 Z`} fill="#d99848" stroke={LINE} strokeWidth={5.5} />
    <path d="M 10 -158 Q 36 -142 62 -148" fill="none" stroke="#b92d26" strokeWidth={9} />
    <circle cx={94} cy={-258} r={7} fill="#1b1819" />
    <path d="M 34 -204 q 8 -8 16 -2" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
    <path d={`M 40 -196 q -4 18 -2 ${20 + (frame % 26)}`} fill="none" stroke="#6fc4f2" strokeWidth={7} strokeLinecap="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${112 + i * 26 + (frame % 20)} ${-284 - i * 20 - (frame % 20) * 0.7} q 18 6 18 26`} fill="none" stroke="#f2ead8" strokeWidth={5} strokeLinecap="round" opacity={0.75 - i * 0.2} />)}
  </g>
);

const Tray: React.FC<{v?: string}> = ({v}) => (
  <g strokeLinejoin="round" stroke={LINE} strokeWidth={5}>
    <ellipse cx={0} cy={0} rx={150} ry={24} fill="#b3302a" />
    <ellipse cx={0} cy={-8} rx={138} ry={18} fill="#d9583f" stroke="none" />
    {v === "toys" ? (
      <g>
        <rect x={-92} y={-76} width={52} height={28} rx={6} fill="#bfe0ee" /><rect x={-110} y={-52} width={92} height={34} rx={8} fill="#2f7fc0" />
        <circle cx={-92} cy={-16} r={12} fill="#222" /><circle cx={-38} cy={-16} r={12} fill="#222" />
        <path d="M 20 -52 H 60 L 72 -10 H 8 Z" fill="#e58aa8" /><circle cx={40} cy={-74} r={22} fill="#f3d9c0" />
        <circle cx={32} cy={-76} r={3} fill={LINE} stroke="none" /><circle cx={48} cy={-76} r={3} fill={LINE} stroke="none" />
        <circle cx={94} cy={-14} r={9} fill="#3fae62" /><circle cx={114} cy={-14} r={9} fill="#e0b04a" /><circle cx={104} cy={-28} r={9} fill="#5a8ed8" />
      </g>
    ) : (
      <g>
        <path d="M -108 -44 q -26 -18 -12 -34 q 14 -2 20 20" fill="#d99032" /><path d="M -112 -14 Q -116 -72 -64 -78 Q -20 -78 -16 -20 Z" fill="#d99032" />
        <path d="M 104 -44 q 26 -16 14 -36 q -16 0 -22 18" fill="#c67a28" /><path d="M 18 -16 Q 14 -66 66 -70 Q 112 -66 110 -16 Z" fill="#c67a28" />
        <path d="M -22 -10 H 24 Q 22 14 0 14 Q -20 14 -22 -10 Z" fill="#f2efe6" />
      </g>
    )}
  </g>
);

export const Thing: React.FC<FxDraw> = (props) => {
  const {it, frame, uid, t} = props;
  switch (it.k) {
    case "dog":
      return it.v === "howl" ? <HowlingDog frame={frame} /> : <g transform="scale(1.5)"><DogArt frame={frame} night={false} seed={1} /></g>;
    case "girl":
      return <Girl {...props} />;
    case "blade":
      return <g transform={`rotate(${it.v === "float" ? -14 + Math.sin(frame / 12) * 4 : 0}) scale(1.5)`}><Glaive uid={uid} glow /></g>;
    case "smoke": {
      // thick incense smoke pulled from (x, y) to `to`
      const tx = (it.to?.x ?? it.x + 400) - it.x;
      const ty = (it.to?.y ?? it.y ?? FEET) - (it.y ?? FEET);
      return (
        <g fill="none" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => {
            const wv = Math.sin(frame / 13 + i * 1.3) * 46;
            return <path key={i} d={`M 0 ${i * 8 - 16} C ${tx * 0.3} ${ty * 0.1 - 70 + wv}, ${tx * 0.62} ${ty * 0.9 + 40 - wv}, ${tx} ${ty + i * 10 - 20}`} stroke="#e4e6ea" strokeWidth={34 - i * 5} strokeDasharray="150 26" strokeDashoffset={-frame * 7 - i * 40} opacity={0.34 - i * 0.04} />;
          })}
        </g>
      );
    }
    case "cloud":
      return (
        <g>
          {Array.from({length: it.n ?? 9}, (_, i) => {
            const a = frame / 40 + i * 0.7;
            return <ellipse key={i} cx={Math.cos(a) * (it.w ?? 300) * 0.4} cy={-50 - (i % 3) * 34 + Math.sin(a * 1.3) * 16} rx={110} ry={42} fill={it.v === "black" ? "#17151c" : "#e7e9ec"} opacity={it.v === "black" ? 0.42 : 0.24} />;
          })}
        </g>
      );
    case "flag": {
      const wv = Math.sin(frame / 5) * 8;
      return (
        <g transform={`rotate(${it.v === "spin" ? frame * 5 : Math.sin(frame / 20) * 6})`}>
          <Glow id={`${uid}fg`} x={0} y={0} r={210} color="#ffe27a" opacity={0.7} />
          <line x1={0} y1={-46} x2={0} y2={70} stroke={LINE} strokeWidth={12} strokeLinecap="round" />
          <line x1={0} y1={-46} x2={0} y2={70} stroke="#8a5a30" strokeWidth={6} strokeLinecap="round" />
          <path d={`M 0 -46 Q 40 ${-60 + wv} 78 -40 L 70 -18 L 88 4 Q 40 ${-10 + wv} 0 8 Z`} fill="#d83a2c" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
          <text x={38} y={-12} fontSize={32} fontWeight={700} textAnchor="middle" fill="#ffe27a" fontFamily="'Noto Serif CJK SC','SimSun','MS Mincho',serif">令</text>
        </g>
      );
    }
    case "slash": {
      const x0 = -420 + ease(t * 3) * 200;
      return <path d={`M ${x0} -40 Q 0 -230 420 30 Q 0 -170 ${x0} -40 Z`} fill="#d9b8ff" stroke="#8a38e0" strokeWidth={5} opacity={Math.max(0, 0.95 - t * 2.4)} />;
    }
    case "tray":
      return <g><Tray v={it.v} />{it.incense ? <g transform="translate(0 -10)"><Sticks frame={frame} burnt={it.n ?? 0} /></g> : null}</g>;
    case "joss": { // incense stuck in the ground: v "bundle", otherwise one stick; n = part burnt away (0-100)
      const h = 150 * (1 - Math.min(100, it.n ?? 0) / 115);
      const sticks = it.v === "bundle" ? [-3, -2, -1, 0, 1, 2, 3] : [0];
      return (
        <g strokeLinecap="round">
          <path d="M -34 4 Q -20 -14 0 -15 Q 22 -14 36 4 Z" fill="#4a3a2c" stroke={LINE} strokeWidth={4} />
          {sticks.map((i) => (
            <g key={i}>
              <line x1={i * 4} y1={-10} x2={i * 9} y2={-10 - h} stroke={LINE} strokeWidth={10} />
              <line x1={i * 4} y1={-10} x2={i * 9} y2={-10 - h} stroke="#c2472f" strokeWidth={6} />
              <circle cx={i * 9} cy={-12 - h} r={6} fill="#ff8a3a" />
            </g>
          ))}
          <Glow id={`${uid}jo`} x={0} y={-12 - h} r={70} color="#ff922e" opacity={0.5} />
          {(it.n ?? 0) < 100 ? <Smoke x={0} y={-20 - h} frame={frame} h={150} phase={it.x} /> : null}
        </g>
      );
    }
    case "votive":
      return (
        <g>
          <Glow id={`${uid}vo`} x={0} y={-50} r={210} color="#ff922e" opacity={0.55} />
          <path d="M -70 0 Q -60 -34 0 -36 Q 62 -34 72 0 Z" fill="#4a403c" stroke={LINE} strokeWidth={5} />
          {[-44, -8, 34].map((x, i) => <rect key={x} x={x - 20} y={-50 - i * 5} width={40} height={24} rx={3} fill={["#e8c24a", "#d8563a", "#f0d98a"][i]} stroke={LINE} strokeWidth={3} transform={`rotate(${i * 18 - 16} ${x} -40)`} />)}
          <Flame x={-26} y={-30} s={1.5} frame={frame} phase={0.4} /><Flame x={22} y={-32} s={1.9} frame={frame} phase={2} />
          <Smoke x={0} y={-110} frame={frame} h={190} color="#bdb6ae" />
        </g>
      );
    case "banana": // three sticks stuck in a piece of banana trunk
      return (
        <g>
          <path d="M -64 0 V -52 H 64 V 0 Z" fill="#a9c27a" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -40 -50 V -2 M -8 -50 V -2 M 26 -50 V -2" stroke="#7f9a55" strokeWidth={5} />
          <g transform="translate(0 -52)"><Sticks frame={frame} burnt={it.n ?? 0} /></g>
        </g>
      );
    case "grave":
      return (
        <g strokeLinejoin="round">
          <path d="M 180 -20 V -230 Q 210 -262 240 -230 V 0 Z" fill="#b9b2a4" stroke={LINE} strokeWidth={6} />
          <path d="M -240 6 Q -200 -120 0 -132 Q 200 -120 240 6 Z" fill="#7a5a3c" stroke={LINE} strokeWidth={6} />
          <path d="M -180 -20 Q -120 -80 0 -96" fill="none" stroke="#94714e" strokeWidth={8} strokeLinecap="round" />
          {[-140, -20, 100].map((x, i) => (
            <g key={x} transform={`translate(${x} ${-104 - (i === 1 ? 26 : 0)})`}>
              <circle r={54} fill="none" stroke={LINE} strokeWidth={34} /><circle r={54} fill="none" stroke="#4d7f43" strokeWidth={26} />
              {[0, 1, 2, 3, 4, 5, 6].map((a) => <circle key={a} cx={54 * Math.cos(a * 0.9)} cy={54 * Math.sin(a * 0.9)} r={12} fill={a % 2 ? "#f3f0e6" : "#e8c24a"} stroke={LINE} strokeWidth={3} />)}
            </g>
          ))}
        </g>
      );
    case "hand": // a black arm out of the water, holding on
      return (
        <g>
          {[0, 40].map((o) => { const q = (frame * 1.4 + o) % 80; return <ellipse key={o} cx={0} cy={2} rx={60 + q} ry={12 + q * 0.18} fill="none" stroke="#bfe0d0" strokeWidth={4} opacity={1 - q / 80} />; })}
          <path d="M -20 8 Q -26 -60 -6 -110 L 26 -104 Q 26 -50 24 8 Z" fill="#0d0f12" stroke="#2b3238" strokeWidth={4} />
          <path d="M -6 -108 L -30 -142 M 4 -112 L -6 -156 M 14 -112 L 18 -156 M 24 -104 L 44 -138" stroke="#0d0f12" strokeWidth={13} strokeLinecap="round" />
        </g>
      );
    case "splash":
      return (
        <g fill="none" stroke="#d6f0ee" strokeLinecap="round">
          {Array.from({length: 11}, (_, i) => {
            const q = ((frame + i * 7) % 34) / 34;
            const a = -2.7 + (i / 10) * 2.2;
            return <path key={i} d={`M ${Math.cos(a) * 60 * (0.5 + q)} ${Math.sin(a) * 90 * (0.3 + q)} l ${Math.cos(a) * 32} ${Math.sin(a) * 42}`} strokeWidth={8} opacity={1 - q} />;
          })}
          {[0, 50, 100].map((o) => { const q = (frame * 2 + o) % 150; return <ellipse key={o} cx={0} cy={4} rx={50 + q} ry={(50 + q) * 0.2} strokeWidth={5} opacity={1 - q / 150} />; })}
        </g>
      );
    case "flash": { // lightning (default) or one burst of light
      const steps = [0.75, 0.2, 0.6, 0.45, 0.3, 0.16, 0.08];
      const o = it.v === "burst" || it.v === "gold" ? Math.max(0, 1 - Math.abs(t - 0.45) * 2.6) : (steps[Math.floor((frame % 110) / 2.75)] ?? 0);
      return <rect x={-3000} y={-3000} width={6000} height={6000} fill={it.v === "gold" ? "#ffe9a0" : "#eef4ff"} opacity={o} />;
    }
    case "stones":
      return (
        <g>
          {Array.from({length: 12}, (_, i) => {
            const q = ((frame * 1.6 + i * 23) % 100) / 100;
            return <path key={i} d="M -13 -8 L 2 -14 L 14 -3 L 8 12 L -10 10 Z" transform={`translate(${-800 + i * 145 + q * 60} ${-300 + q * q * 330}) rotate(${frame * 6 + i * 40})`} fill="#8d8478" stroke={LINE} strokeWidth={4} opacity={q > 0.94 ? 0 : 1} />;
          })}
        </g>
      );
    case "knock":
      return <g fill="none" stroke="#fff3d6" strokeWidth={9} strokeLinecap="round" opacity={frame % 34 < 20 ? 0.9 : 0}>{[-1, 1].map((d) => <path key={d} d={`M ${d * 150} -330 q ${d * 34} 34 0 76 M ${d * 196} -360 q ${d * 52} 60 0 134`} />)}</g>;
    case "ladder":
      return (
        <g transform={`rotate(${it.v === "lean" ? 12 : 0})`}>
          {[18, 10].map((w) => <path key={w} d="M -34 0 L -26 -520 M 34 0 L 26 -520" stroke={w === 18 ? LINE : "#c79a55"} strokeWidth={w} />)}
          {Array.from({length: 9}, (_, i) => <line key={i} x1={-32} y1={-40 - i * 54} x2={32} y2={-40 - i * 54} stroke="#8a6230" strokeWidth={10} />)}
        </g>
      );
    case "head": // a severed head; v open = red eyes
      return (
        <g>
          <circle cx={0} cy={-44} r={46} fill="#dfe6ea" stroke={LINE} strokeWidth={5} />
          <path d="M -48 -46 Q -46 -96 0 -94 Q 46 -96 48 -46 Q 0 -68 -48 -46 Z" fill="#6d7884" stroke={LINE} strokeWidth={5} />
          {it.v === "open" ? <><circle cx={-16} cy={-38} r={9} fill="#ff2e22" /><circle cx={16} cy={-38} r={9} fill="#ff2e22" /></> : <path d="M -26 -38 h 18 M 8 -38 h 18" stroke={LINE} strokeWidth={5} strokeLinecap="round" />}
          <path d="M -12 -16 Q 0 -22 12 -16" fill="none" stroke={LINE} strokeWidth={4} /><path d="M -30 -2 q 30 14 60 0" fill="none" stroke="#8c1518" strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    case "eyes":
      return (
        <g fill="#ff2e22">
          {Array.from({length: it.n ?? 24}, (_, i) => {
            if ((frame + i * 17) % 130 < 5) return null;
            return <g key={i} transform={`translate(${(rnd(it.seed ?? 4, `ex${i}`) - 0.5) * (it.w ?? 1600)} ${-rnd(it.seed ?? 4, `ey${i}`) * (it.h ?? 260)})`}><circle cx={-9} cy={0} r={6} /><circle cx={9} cy={0} r={6} /></g>;
          })}
        </g>
      );
    default:
      return null;
  }
};
