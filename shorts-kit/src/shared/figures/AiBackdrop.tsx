/**
 * AI-drawn backdrop layer for the stickman stage: one image per beat (≈ 2 narration lines), slow camera drift,
 * cross-fades on the line where the beat starts, and a scrim so figures, cards and captions stay readable.
 * Sits BETWEEN the preset setting (kept as fallback underneath) and the figures.
 */
import React from "react";
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import type {Voice} from "../timings";
import {DrawnScene} from "./scenery/DrawnScene";
import {INDOOR_SETS, type DrawnSpec, type PropKind} from "./scenery/types";

/** ONLY ghost/shadow apparition props (`dark_figure`, `dark_row`) may appear/vanish mid-scene; ALL physical objects are pre-rendered across the room stretch! */
const EPHEMERAL_SCENE_PROPS: ReadonlySet<PropKind> = new Set<PropKind>([
  "dark_figure",
  "dark_row",
]);

export type AiBackdropItem = {
  /** Global index into voice.lines where this backdrop starts. */
  line: number;
  /** A walk that lasts longer than one shot: this picture starts part-way through the line (0..1). */
  at?: number;
  /** Path under public/; null = keep the preset setting for this beat. */
  src: string | null;
  /** Measured ground line of the picture (fraction of its height): moved onto the stage floor so feet touch the ground. */
  floor?: number;
  /** Code-drawn scene (long stories): drawn by the kit instead of a picture; its ground already sits on the stage floor. */
  scene?: DrawnSpec;
};

/** Scale + vertical offset that puts the picture's ground line `f` on the stage floor `g`, still covering the frame
 *  (and pushing the bottom-right corner — Gemini's watermark — at least 4 % off-frame). */
export const fitToFloor = (f: number, g: number) => {
  // ≥ 9 % of the picture hangs below the frame so the bottom-right watermark never shows
  const s = Math.min(1.9, Math.max(1.14, g / Math.max(0.05, f), (1.09 - g) / Math.max(0.05, 1 - f)));
  return {s, top: g - f * s};
};

const FADE = 14;

/** Second at which a backdrop cuts in (shared with the stage, so the walker restarts exactly on the cut). */
export const backdropCutSec = (it: {line: number; at?: number}, voice: Voice) => {
  const l = voice.lines[it.line];
  const start = (l?.start ?? 0) - 0.15;
  return it.at && l ? start + it.at * (l.end - l.start) : start;
};

export const AiBackdrop: React.FC<{items: AiBackdropItem[]; voice: Voice; dim?: number; still?: boolean; stageFloor?: number}> = ({
  items,
  voice,
  dim = 0.32,
  still = false,
  stageFloor,
}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const timed = React.useMemo(() => {
    const normalizeSpec = (s?: DrawnSpec): DrawnSpec | undefined => {
      if (!s) return s;
      // Strip redundant "altar" prop on sets that already render an altar, and "rain" on indoor sets
      const props = s.props
        ? s.props.filter(
            (p) =>
              !(p === "altar" && (s.set === "altar_room" || s.set === "rustic_altar" || s.set === "ancient_altar" || s.set === "funeral_tent")) &&
              !(p === "rain" && INDOOR_SETS.has(s.set)),
          )
        : undefined;
      return {...s, props: props?.length ? [...new Set(props)].sort() : undefined};
    };
    const specKey = (it: AiBackdropItem) => (it.scene ? JSON.stringify(normalizeSpec(it.scene)) : `img:${it.src ?? ""}`);
    const roomKeyOf = (it: AiBackdropItem) =>
      it.scene && !it.scene.insert ? `${it.scene.set}|${it.scene.seed}|${it.scene.time}|${it.scene.customSvg ?? ""}` : null;
    const sorted = [...items].sort((a, b) => a.line - b.line || (a.at ?? 0) - (b.at ?? 0)).map((raw) => (raw.scene ? {...raw, scene: normalizeSpec(raw.scene)} : raw));

    // Render-time continuity guard (also fixes already-generated backdrops.json!):
    // Within any contiguous same-room stretch (even bridging brief insert cutaways), pre-render the union of
    // static environmental props & bedroom noBed state from the FIRST item of that stretch to the LAST item
    // so objects NEVER fade in/out mid-scene!
    const roomGroups: number[][] = [];
    let curGroup: number[] = [];
    let curKey: string | null = null;
    for (let i = 0; i < sorted.length; i++) {
      const it = sorted[i];
      if (it.scene?.insert) {
        let nextNonInsert = i + 1;
        while (nextNonInsert < sorted.length && sorted[nextNonInsert].scene?.insert) nextNonInsert++;
        if (!curGroup.length || nextNonInsert >= sorted.length || roomKeyOf(sorted[nextNonInsert]) !== curKey) {
          if (curGroup.length) {
            roomGroups.push(curGroup);
            curGroup = [];
            curKey = null;
          }
        }
        continue;
      }
      const rk = roomKeyOf(it);
      if (rk && curGroup.length && rk === curKey) {
        curGroup.push(i);
      } else {
        if (curGroup.length) roomGroups.push(curGroup);
        curGroup = rk ? [i] : [];
        curKey = rk;
      }
    }
    if (curGroup.length) roomGroups.push(curGroup);

    const stabilized = sorted.map((it) => (it.scene ? {...it, scene: {...it.scene}} : it));
    for (const grp of roomGroups) {
      if (grp.length < 2) continue;
      const staticSet = new Set<PropKind>();
      let hasAnyEphemeral = false;
      let anyNoBed = false;
      for (const idx of grp) {
        const sc = stabilized[idx].scene!;
        if (sc.set === "bedroom" && sc.noBed) anyNoBed = true;
        for (const p of sc.props ?? []) {
          if (EPHEMERAL_SCENE_PROPS.has(p)) hasAnyEphemeral = true;
          else staticSet.add(p);
        }
      }
      const staticProps = [...staticSet].slice(0, hasAnyEphemeral ? 3 : 4);
      for (const idx of grp) {
        const sc = stabilized[idx].scene!;
        const ephem = (sc.props ?? []).filter((p) => EPHEMERAL_SCENE_PROPS.has(p));
        const merged = [...new Set<PropKind>([...staticProps, ...ephem])];
        const cleaned = merged.includes("dark_row") ? merged.filter((p) => p !== "dark_figure") : merged;
        const nextProps = cleaned.slice(0, 4).sort();
        stabilized[idx] = {
          ...stabilized[idx],
          scene: {
            ...sc,
            props: nextProps.length ? nextProps : undefined,
            ...(anyNoBed && sc.set === "bedroom" ? {noBed: true} : {}),
          },
        };
      }
    }

    // Merge adjacent identical backdrops so the same room/altar NEVER cross-fades onto itself and flickers
    const deduped: AiBackdropItem[] = [];
    for (const it of stabilized) {
      const prev = deduped[deduped.length - 1];
      if (prev && specKey(prev) === specKey(it)) continue;
      deduped.push(it);
    }
    let motionGroup = 0;
    return deduped.map((it, i) => {
      const prev = deduped[i - 1];
      const sameRoom = Boolean(
        prev?.scene && it.scene && !prev.scene.insert && !it.scene.insert &&
        prev.scene.set === it.scene.set && prev.scene.seed === it.scene.seed,
      );
      if (i > 0 && !sameRoom) motionGroup++;
      const from = i === 0 ? 0 : Math.max(0, Math.round(backdropCutSec(it, voice) * fps));
      const next = deduped[i + 1];
      const to = next ? Math.max(from + 1, Math.round(backdropCutSec(next, voice) * fps)) : durationInFrames;
      return {...it, from, to, k: i, mv: motionGroup % 3, sameRoom};
    });
  }, [items, voice, fps, durationInFrames]);

  const hasDrawnScene = React.useMemo(() => items.some((i) => i.scene), [items]);

  return (
    <AbsoluteFill style={{overflow: "hidden"}}>
      {timed.map((b) => {
        if ((!b.src && !b.scene) || f < b.from - 1 || f > b.to + FADE) return null;
        const inW = b.k === 0 ? 1 : Math.min(1, Math.max(0, (f - b.from) / FADE));
        const t = Math.min(1, Math.max(0, (f - b.from) / Math.max(1, b.to - b.from)));
        // alternate push-in / drift so consecutive distinct places move differently, while same-room updates stay steady
        const mv = b.mv;
        const transform = still
          ? "none"
          : mv === 0
            ? `scale(${1.12 + 0.07 * t})`
            : mv === 1
              ? `scale(1.16) translateX(${-2.5 + 5 * t}%)`
              : `scale(1.16) translateX(${2.5 - 5 * t}%)`;
        // Lock drawn-scene scale strictly to 1.0 so the backdrop NEVER slides independently underneath standing
        // characters' feet (all gentle camera drift lives in StoryCamera, which moves backdrop + cast TOGETHER as one world!).
        const drawnScale = 1;
        return (
          <AbsoluteFill key={`${b.line}-${b.at ?? 0}-${b.src}`} style={{opacity: inW}}>
            {b.scene ? (
              <AbsoluteFill style={{transform: drawnScale === 1 ? undefined : `scale(${drawnScale})`, transformOrigin: "50% 86%"}}>
                <DrawnScene spec={b.scene} start={b.from} dur={b.to - b.from} />
              </AbsoluteFill>
            ) : (
            // 112 % box anchored top-left crops the bottom-right corner (Gemini watermark)
            <AbsoluteFill style={{transform, transformOrigin: "45% 45%"}}>
              {(() => {
                // measured ground → stage floor; otherwise the old 112 % top-left crop
                const fit = b.floor && stageFloor ? fitToFloor(b.floor, stageFloor) : null;
                const s = fit?.s ?? 1.12;
                const top = fit ? `${fit.top * 100}%` : 0;
                const left = fit ? `${-(s - 1) * 30}%` : 0; // most of the extra width hangs off the RIGHT edge
                return (
                  <Img
                    src={staticFile(b.src as string)}
                    style={{position: "absolute", left, top, width: `${s * 100}%`, height: `${s * 100}%`, objectFit: "cover"}}
                  />
                );
              })()}
            </AbsoluteFill>
            )}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill
        style={{
          // drawn scenes carry their own light: only a soft band under the captions
          background: hasDrawnScene
            ? "linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 82%, rgba(0,0,0,0.45) 100%)"
            : `linear-gradient(180deg, rgba(0,0,0,${dim + 0.15}) 0%, rgba(0,0,0,${dim * 0.5}) 35%, rgba(0,0,0,${dim * 0.6}) 70%, rgba(0,0,0,${dim + 0.2}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
