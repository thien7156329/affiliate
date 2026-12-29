/** One code-drawn background: the set (or a close-up), the story's props, then light and weather for the time of day. */
import React, {useId, useMemo} from "react";
import {useCurrentFrame} from "remotion";
import {Fog, MirrorCtx, Rain, SceneCtx} from "./kit";
import {Insert, SceneProp} from "./props";
import {SET_ART} from "./sets";
import {FxLayer} from "./specters";
import {DRAWN_FEET, DRAWN_H, DRAWN_W, INDOOR_SETS, type DrawnSpec, type PropKind, type SetKind} from "./types";
import {sanitizeInlineSvg} from "../sanitizeSvg";

/** Things a set already shows: the story prop of the same kind would stand there twice. */
const OWN_PROPS: Partial<Record<SetKind, PropKind[]>> = {shrine: ["banyan"], communal_house: ["banyan"], tea_stall: ["banyan"], village_well: ["well"]};

export const DrawnScene: React.FC<{spec: DrawnSpec; frame?: number; /** First frame of this backdrop, for one-shot props */ start?: number; /** Its length in frames (moving specters) */ dur?: number}> = ({spec, frame, start = 0, dur = 150}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const uid = `d${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const Art = SET_ART[spec.set] ?? SET_ART.main_room;
  const indoor = INDOOR_SETS.has(spec.set);
  const customBg = useMemo(() => (!spec.insert ? sanitizeInlineSvg(spec.customSvg, 18000) : ""), [spec.insert, spec.customSvg]);
  const customPropsClean = useMemo(() => {
    if (spec.insert || !spec.customProps?.length) return [];
    const defaultXs = [260, 1660, 410, 1510];
    return spec.customProps
      .map((cp, idx) => {
        const svg = sanitizeInlineSvg(cp?.svg, 8000);
        if (!svg) return null;
        return {
          key: `${cp.name || "prop"}-${idx}`,
          svg,
          x: typeof cp.x === "number" && Number.isFinite(cp.x) ? cp.x : defaultXs[idx % defaultXs.length],
          y: typeof cp.y === "number" && Number.isFinite(cp.y) ? cp.y : DRAWN_FEET,
          s: typeof cp.s === "number" && Number.isFinite(cp.s) ? Math.max(0.4, Math.min(2.2, cp.s)) : 1,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [spec.insert, spec.customProps]);
  const props = (spec.props ?? []).filter((p) => !OWN_PROPS[spec.set]?.includes(p));
  const ctx = useMemo(() => ({time: spec.time, era: spec.era, seed: spec.seed}), [spec.time, spec.era, spec.seed]);
  // Calibrated standard alpha tint (replaces CPU-heavy full-frame mixBlendMode="multiply" with equivalent look)
  const shade = spec.time === "night" ? (indoor ? {c: "#0d1226", o: 0.22} : {c: "#111b3d", o: 0.12}) : spec.time === "dusk" ? {c: "#4f200e", o: 0.16} : null;
  const fallbackSky =
    spec.time === "night"
      ? indoor
        ? "#1C1F2B"
        : "#0B1226"
      : spec.time === "dusk"
        ? indoor
          ? "#342724"
          : "#4A2724"
        : indoor
          ? "#D6CFC2"
          : "#7AB3D9";
  const fallbackFloor =
    spec.time === "night" ? "#262834" : spec.time === "dusk" ? "#453732" : indoor ? "#8D7F6E" : "#6E735A";
  return (
    <SceneCtx.Provider value={ctx}>
    <svg width="100%" height="100%" viewBox={`0 0 ${DRAWN_W} ${DRAWN_H}`} preserveAspectRatio="xMidYMid slice" style={{position: "absolute", inset: 0}}>
      {spec.insert ? (
        <Insert kind={spec.insert} spec={spec} frame={f} uid={uid} />
      ) : customBg ? (
        <>
          {/* Clean atmospheric fallback base underneath custom AI-drawn 1920×1080 vector scenery (walkable floor y=760..1080, feet at y=929) */}
          <rect x={0} y={0} width={DRAWN_W} height={765} fill={fallbackSky} />
          <rect x={0} y={760} width={DRAWN_W} height={DRAWN_H - 760} fill={fallbackFloor} />
          <line x1={0} y1={760} x2={DRAWN_W} y2={760} stroke="#111827" strokeWidth={3} opacity={0.35} />
          <g dangerouslySetInnerHTML={{__html: customBg}} />
          {props.map((p) => <SceneProp key={p} kind={p} spec={spec} frame={f} uid={`${uid}${p}`} />)}
          {customPropsClean.map((cp) => (
            <g key={cp.key} transform={`translate(${cp.x} ${cp.y}) scale(${cp.s})`}>
              <ellipse cx={0} cy={3} rx={44} ry={8} fill="#000" opacity={0.22} />
              <g dangerouslySetInnerHTML={{__html: cp.svg}} />
            </g>
          ))}
        </>
      ) : (
        <>
          <g transform={spec.flip ? `translate(${DRAWN_W} 0) scale(-1 1)` : undefined}>
            <MirrorCtx.Provider value={Boolean(spec.flip)}>
              <Art spec={spec} frame={f} uid={uid} behind={spec.fx?.some((x) => x.behind) ? <FxLayer items={spec.fx} behind frame={f} uid={`${uid}b`} start={start} dur={dur} /> : undefined} />
            </MirrorCtx.Provider>
          </g>
          {props.map((p) => <SceneProp key={p} kind={p} spec={spec} frame={p === "torch_drop" ? f - start : f} uid={`${uid}${p}`} />)}
          {customPropsClean.map((cp) => (
            <g key={cp.key} transform={`translate(${cp.x} ${cp.y}) scale(${cp.s})`}>
              <ellipse cx={0} cy={3} rx={44} ry={8} fill="#000" opacity={0.22} />
              <g dangerouslySetInnerHTML={{__html: cp.svg}} />
            </g>
          ))}
        </>
      )}
      {spec.insert ? null : <FxLayer items={spec.fx} frame={f} uid={`${uid}f`} start={start} dur={dur} />}
      {shade && !spec.insert && <rect x={0} y={0} width={DRAWN_W} height={DRAWN_H} fill={shade.c} opacity={shade.o} />}
      {props.includes("fog") && <Fog frame={f} id={`${uid}fog`} />}
      {props.includes("rain") && !indoor && <Rain frame={f} seed={spec.seed} />}
      <radialGradient id={`${uid}vg`} cx="50%" cy="52%" r="70%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={spec.time === "day" ? 0.3 : 0.44} />
      </radialGradient>
      <rect x={0} y={0} width={DRAWN_W} height={DRAWN_H} fill={`url(#${uid}vg)`} />
    </svg>
    </SceneCtx.Provider>
  );
};
