import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {clamp} from "../motion/anim";
import {FONT} from "../theme";

/** End card of an episode ("CÒN TIẾP…"), shown from frame `from` to the end. Sits above the caption band. */
export const ContinueCard: React.FC<{from: number; title: string; sub: string}> = ({from, title, sub}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  if (frame < from) return null;
  const k = interpolate(frame, [from, from + Math.round(0.6 * fps)], [0, 1], clamp);
  const s = width > height ? 1 : 0.72;
  return (
    <AbsoluteFill style={{opacity: k, pointerEvents: "none"}}>
      <AbsoluteFill style={{background: "rgba(4, 6, 12, 0.62)"}} />
      <div style={{position: "absolute", left: 0, right: 0, top: height * 0.3, textAlign: "center", fontFamily: FONT.sans, color: "#FFFFFF", textShadow: "0 4px 24px #000", transform: `translateY(${(1 - k) * 24}px)`}}>
        <div style={{fontSize: (title.length > 16 ? 96 : 132) * s, fontWeight: 900, letterSpacing: 3}}>{title}</div>
        <div style={{marginTop: 26, fontSize: 56 * s, fontWeight: 700, color: "#3FD0FF"}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
