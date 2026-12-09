/**
 * Story camera + grade for the stickman stage, driven per narration line by lineBeats:
 *   camera: "wide" | "closeup_left" | "closeup_right" | "closeup_center"  → eased zoom onto a character's face
 *   tension: 0..3  → darker, desaturated, sepia, heavier vignette as the story gets grim
 *   card: "Rằm tháng Bảy – 2022" → a time/place title written into the scene
 * Captions are drawn outside World, so they are never zoomed or darkened.
 */
import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import type {Voice} from "../timings";
import {loadFont} from "@remotion/google-fonts/DancingScript";
import type {StickmanSceneAct} from "./StickmanStage";

const {fontFamily: HAND} = loadFont("normal", {weights: ["500", "700"], subsets: ["latin", "latin-ext", "vietnamese"]});

/** A written thing in the story (last will, letter, poem, note left behind) shown as a handwritten page. */
export type StoryNote = {title?: string; date?: string; lines: string[]};

const NotePage: React.FC<{note: StoryNote; reveal: number; opacity: number; width: number; height: number}> = ({
  note,
  reveal,
  opacity,
  width,
  height,
}) => {
  const u = Math.min(width, height) / 1080;
  const pageW = Math.min(width * 0.62, height * 0.78);
  const pageH = Math.min(height * 0.86, pageW * 1.32);
  const shown = Math.ceil(note.lines.length * reveal);
  return (
    <AbsoluteFill style={{opacity, background: "radial-gradient(ellipse at 50% 50%, rgba(52,36,20,0.97), rgba(10,6,3,1))"}}>
      <div
        style={{
          position: "absolute",
          left: (width - pageW) / 2,
          top: (height - pageH) / 2,
          width: pageW,
          height: pageH,
          background: "#F3E7C9",
          borderRadius: 6 * u,
          boxShadow: "0 18px 60px rgba(0,0,0,0.65)",
          transform: `rotate(-1.2deg) scale(${0.96 + 0.04 * opacity})`,
          backgroundImage:
            "repeating-linear-gradient(180deg, transparent 0, transparent 52px, rgba(120,100,160,0.28) 53px, transparent 55px)," +
            "radial-gradient(ellipse at 20% 15%, rgba(140,100,40,0.25), transparent 30%)," +
            "radial-gradient(ellipse at 80% 85%, rgba(140,100,40,0.22), transparent 28%)",
          padding: `${70 * u}px ${70 * u}px ${60 * u}px ${110 * u}px`,
          boxSizing: "border-box",
          fontFamily: HAND,
          color: "#1E2A4A",
        }}
      >
        {/* red margin line */}
        <div style={{position: "absolute", left: 80 * u, top: 0, bottom: 0, width: 2, background: "rgba(200,60,60,0.45)"}} />
        {note.date ? <div style={{textAlign: "right", fontSize: 54 * u, marginBottom: 20 * u}}>{note.date}</div> : null}
        {note.title ? <div style={{fontSize: 96 * u, fontWeight: 700, marginBottom: 30 * u}}>{note.title}</div> : null}
        {note.lines.map((l, i) => (
          <div key={i} style={{fontSize: 62 * u, lineHeight: 1.55, opacity: i < shown ? 1 : 0, transition: "none"}}>
            {l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Shot sizes. Base wide overscan (1.06) gives clean headroom for cinematic pans without exposing black edges. */
const SCALE = {wide: 1.06, medium: 1.46, closeup: 1.88} as const;
// Smooth cinematic glide (~0.73 s at 30 fps) between shots instead of jarring 3-frame snaps.
const EASE = 22;

/** Face position of each slot as a fraction of the frame (portrait / landscape stage layouts). */
const TARGET = {
  // origin ≈ the character's chest, so the whole upper body stays in frame after the zoom
  portrait: {left: [0.24, 0.74], right: [0.74, 0.74], center: [0.5, 0.74]},
  landscape: {left: [0.4, 0.72], right: [0.6, 0.72], center: [0.5, 0.72]},
} as const;

type Side = "left" | "right" | "center";
type Cam = "wide" | "push" | `${"medium" | "closeup"}_${Side}`;
export const STORY_CAMERAS: Cam[] = [
  "wide", "push", "medium_left", "medium_right", "medium_center", "closeup_left", "closeup_right", "closeup_center",
];

export const StoryCamera: React.FC<{acts: StickmanSceneAct[]; voice: Voice; children: React.ReactNode}> = ({
  acts,
  voice,
  children,
}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;

  // Current global line (with a small lead so the camera lands with the word).
  let g = voice.lines.findIndex((l) => t + 0.1 >= l.start && t <= l.end + 0.35);
  if (g < 0) for (let i = voice.lines.length - 1; i >= 0; i--) if (t >= voice.lines[i].start) { g = i; break; }
  if (g < 0) g = 0;

  const beatAt = (gi: number) => {
    const line = voice.lines[gi];
    if (!line) return undefined;
    const act = acts.find((a) => a.id === line.scene);
    const idx = voice.lines.slice(0, gi).filter((l) => l.scene === line.scene).length;
    return act?.lineBeats?.[idx] as (NonNullable<StickmanSceneAct["lineBeats"]>[number] & {camera?: Cam; tension?: number; card?: string}) | undefined;
  };
  const now = beatAt(g);
  const prev = beatAt(g - 1);
  const lineStart = Math.round((voice.lines[g]?.start ?? 0) * fps);
  const k = Math.min(1, Math.max(0, (f - lineStart + 4) / EASE));
  const e = k * k * (3 - 2 * k);

  const layout = width > height ? TARGET.landscape : TARGET.portrait;
  // explicit camera, else: the speaking character gets a medium shot, else a wide shot
  const camOf = (b: typeof now): Cam => {
    const c = b?.camera as Cam | undefined;
    if (c && STORY_CAMERAS.includes(c)) return c;
    if (b?.left?.speak) return "medium_left";
    if (b?.right?.speak) return "medium_right";
    if ((b as any)?.third?.speak) return "medium_center";
    // story mode: when one character carries the line (the other is hidden or absent), frame that person, never an empty stage
    if (b?.left && !b.left.hidden && (!b.right || b.right.hidden)) return "medium_left";
    if (b?.right && !b.right.hidden && (!b.left || b.left.hidden)) return "medium_right";
    return "wide";
  };
  const lineLen = Math.max(1, Math.round(((voice.lines[g]?.end ?? 0) - (voice.lines[g]?.start ?? 0)) * fps));
  const lineP = Math.min(1, Math.max(0, (f - lineStart) / lineLen));
  const scaleOf = (c: Cam, p: number) =>
    c === "wide" ? 1 : c === "push" ? 1 + 0.1 * p : c.startsWith("medium") ? SCALE.medium : SCALE.closeup;
  const actOf = (gi: number) => acts.find((a) => a.id === voice.lines[gi]?.scene);
  const originOf = (c: Cam, gi: number): readonly number[] => {
    if (c === "wide") return [0.5, 0.5];
    if (c === "push") return layout.center;
    const side = c.split("_")[1] as Side;
    // a solo character stands in the middle of the stage, so the camera aims at the middle
    const a = actOf(gi);
    if (side === "left" && (a?.mode === "solo" || a?.charRight === "")) return layout.center;
    return layout[side];
  };
  // Sitting / kneeling / washing figures are low: a medium shot cuts them off behind the caption band
  // (a seated child then looks standing, a bow disappears). Keep those lines wide.
  const LOW = ["sit", "sit_eat", "sit_type", "kneel_back", "kneel_pray", "wash", "lie_bed", "lie_ground"];
  const keepFeet = (b: typeof now, c: Cam): Cam => {
    const low = [b?.left, b?.right, (b as any)?.third].some((p: any) => p && !p.hidden && LOW.includes(p.pose));
    const moving = [b?.left, b?.right, (b as any)?.third].some((p: any) => p && !p.hidden && (p.pose === "travel" || p.motion === "kneel-bow" || p.motion === "fall"));
    if (moving) return "wide"; // a traveller or a full bow needs the whole stage
    const crowdOfThree = [b?.left, b?.right, (b as any)?.third].filter((p: any) => p && !p.hidden).length >= 3;
    if (crowdOfThree) return "wide"; // three people: a tighter shot would cut one of them off
    // a whole bed never fits a tighter shot (a close-up cut it off), so lying lines are always wide
    if ([b?.left, b?.right, (b as any)?.third].some((p: any) => p && !p.hidden && (p.pose === "lie_bed" || p.pose === "sit_bed" || p.pose === "lie_ground"))) return "wide";
    return low && c.startsWith("medium") ? "wide" : c;
  };
  const c0 = keepFeet(prev, camOf(prev));
  const c1 = keepFeet(now, camOf(now));
  // Smooth ease-in-out for shot transitions + per-line Ken Burns pan / dolly motion
  const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const camE = easeInOut(k);
  const lpSmooth = easeInOut(lineP);

  // Alternate cinematic camera moves across wide lines: pan L->R, dolly-in, pan R->L, dolly-out
  const movePattern = g % 4;
  const wideScale =
    movePattern === 1
      ? SCALE.wide + 0.075 * lpSmooth // smooth dolly-in
      : movePattern === 3
        ? SCALE.wide + 0.07 * (1 - lpSmooth) // smooth dolly-out
        : SCALE.wide + 0.03 * lpSmooth; // gentle push during horizontal pan
  const shotScale = (c: Cam, p: number) =>
    c === "wide"
      ? wideScale
      : c === "push"
        ? SCALE.wide + 0.12 * easeInOut(p)
        : (c.startsWith("medium") ? SCALE.medium : SCALE.closeup) * (1 + 0.035 * easeInOut(p));

  const s0 = c0 === "wide" ? SCALE.wide : c0 === "push" ? SCALE.wide + 0.1 : c0.startsWith("medium") ? SCALE.medium : SCALE.closeup;
  const s1 = shotScale(c1, lineP);
  const s = s0 + (s1 - s0) * camE;

  const o0 = originOf(c0, g - 1);
  const o1 = originOf(c1, g);
  const ox = o0[0] + (o1[0] - o0[0]) * camE;
  const oy = o0[1] + (o1[1] - o0[1]) * camE;

  // Grade follows tension, smoothed between lines.
  const ten0 = Math.max(0, Math.min(3, Number(prev?.tension) || 0));
  const ten1 = Math.max(0, Math.min(3, Number(now?.tension) || 0));
  const ten = (ten0 + (ten1 - ten0) * camE) / 3;
  const filter = ten > 0.01 ? `saturate(${1 - 0.45 * ten}) brightness(${1 - 0.3 * ten}) sepia(${0.35 * ten}) contrast(${1 + 0.08 * ten})` : undefined;

  // Cinematic pan + Steadicam handheld float + Dutch tilt on high tension + stinger micro-shake
  const panDir = movePattern === 0 ? 1 : movePattern === 2 ? -1 : 0;
  const rawPanX =
    c1 === "wide" && panDir !== 0
      ? panDir * (lpSmooth - 0.5) * width * 0.038
      : c1.endsWith("_left")
        ? width * 0.012 * (lpSmooth - 0.5)
        : c1.endsWith("_right")
          ? -width * 0.012 * (lpSmooth - 0.5)
          : 0;
  const floatAmp = 3.2 + ten * 4.5;
  const floatX = Math.sin(t * 0.72) * floatAmp + Math.sin(t * 1.65) * (floatAmp * 0.35);
  const floatY = Math.cos(t * 0.58) * (floatAmp * 0.65) + Math.sin(t * 1.35) * (floatAmp * 0.25);

  // Brief impact camera shake on horror stingers / tension === 3 line starts
  const isStinger = ten1 >= 3 || (now as any)?.sfx === "stinger";
  const fSinceStart = Math.max(0, f - lineStart);
  const shakeEnv = isStinger && fSinceStart < 16 ? Math.pow(1 - fSinceStart / 16, 2) : 0;
  const shakeX = shakeEnv * Math.sin(f * 2.7) * 11;
  const shakeY = shakeEnv * Math.cos(f * 3.1) * 7;

  // Subtle Dutch angle during eerie high-tension moments (needs small extra scale headroom so corners never clip)
  const dutchDeg = ten > 0.55 ? Math.sin(t * 0.35 + g) * (ten - 0.55) * 2.2 : 0;
  const tiltPad = Math.abs(dutchDeg) > 0.05 ? 1.028 : 1;
  const finalScale = s * tiltPad;

  // Clamp total translation strictly inside overscan margin so edges NEVER show black borders
  const maxTx = Math.max(0, ((finalScale - 1) * width) * Math.min(ox, 1 - ox) - 6);
  const maxTy = Math.max(0, ((finalScale - 1) * height) * Math.min(oy, 1 - oy) - 6);
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  const tx = clamp(rawPanX + floatX + shakeX, maxTx);
  const ty = clamp(floatY + shakeY, maxTy);
  const camTransform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${finalScale.toFixed(4)}) rotate(${dutchDeg.toFixed(3)}deg)`;

  const card = now?.card;
  const lineEnd = Math.round((voice.lines[g]?.end ?? 0) * fps);
  const cardOpacity = card
    ? interpolate(f, [lineStart - 4, lineStart + 10, lineEnd + 6, lineEnd + 20], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})
    : 0;
  const u = Math.min(width, height) / 1080;

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      <AbsoluteFill style={{transform: camTransform, transformOrigin: `${ox * 100}% ${oy * 100}%`, filter}}>{children}</AbsoluteFill>
      {(() => {
        const where = (now as any)?.shadow as "left" | "right" | "back" | undefined;
        if (!where) return null;
        const was = (prev as any)?.shadow === where;
        const o = was ? 1 : interpolate(f, [lineStart, lineStart + 26], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        const h = height * (where === "back" ? 0.46 : 0.66);
        const w = h * 0.42;
        const cx = width * (where === "left" ? 0.13 : where === "right" ? 0.87 : 0.62);
        const bottom = height * (where === "back" ? 0.8 : 0.92);
        const sway = Math.sin(t * 0.9) * 6;
        const eyes = 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.7));
        return (
          <AbsoluteFill style={{opacity: o, pointerEvents: "none"}}>
            <AbsoluteFill style={{background: `radial-gradient(ellipse at ${(cx / width) * 100}% 60%, rgba(0,0,0,0.55) 0%, rgba(4,8,14,0.28) 38%, rgba(4,8,14,0.12) 100%)`}} />
            <svg width={width} height={height} style={{position: "absolute", left: 0, top: 0}}>
              <g transform={`translate(${cx + sway} ${bottom - h}) scale(${w / 100} ${h / 238})`} opacity={where === "back" ? 0.78 : 0.9}>
                <path d="M 50 4 C 20 4 18 36 20 62 C 22 92 8 130 4 176 C 2 204 -2 226 6 236 L 26 226 L 40 238 L 52 224 L 66 238 L 78 226 L 96 236 C 102 220 96 198 94 176 C 90 130 78 92 80 62 C 82 36 80 4 50 4 Z" fill="#05070C" style={{filter: "blur(2px)"}} />
                <ellipse cx={50} cy={44} rx={17} ry={22} fill="#0D121C" />
                <path d="M 33 30 C 30 70 36 100 30 128 M 67 30 C 70 70 64 100 70 128 M 46 20 C 40 50 44 78 40 96" stroke="#05070C" strokeWidth={9} fill="none" strokeLinecap="round" />
                <circle cx={44} cy={42} r={2.6} fill="#E8F4FF" opacity={eyes} style={{filter: "drop-shadow(0 0 5px #BFE3FF)"}} />
                <circle cx={57} cy={42} r={2.6} fill="#E8F4FF" opacity={eyes} style={{filter: "drop-shadow(0 0 5px #BFE3FF)"}} />
              </g>
            </svg>
          </AbsoluteFill>
        );
      })()}
      {ten > 0.01 ? (
        <AbsoluteFill
          style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) ${62 - 22 * ten}%, rgba(8,4,2,${0.35 + 0.5 * ten}) 100%)`}}
        />
      ) : null}
      {(() => {
        const note = (now as any)?.note as StoryNote | undefined;
        if (!note?.lines?.length) return null;
        const o = interpolate(f, [lineStart - 6, lineStart + 10, lineEnd + 10, lineEnd + 24], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        const reveal = Math.min(1, Math.max(0.15, (f - lineStart) / Math.max(1, (lineEnd - lineStart) * 0.85)));
        return <NotePage note={note} reveal={reveal} opacity={o} width={width} height={height} />;
      })()}
      {card ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: height * (width > height ? 0.16 : 0.055),
            textAlign: "center",
            opacity: cardOpacity,
            color: "#F8F1E3",
            // Georgia renders Vietnamese stacked accents as separate marks in headless Chrome; Times has them precomposed
            fontFamily: "'Times New Roman', serif",
            fontStyle: "italic",
            fontSize: 64 * u,
            letterSpacing: 1,
            textShadow: "0 3px 12px rgba(0,0,0,0.85)",
          }}
        >
          {card.normalize("NFC")}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
