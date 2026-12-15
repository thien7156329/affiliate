/**
 * A family meal set placed between the cast: "floor" = a round tray (mâm) of rice and dishes on a woven mat (chiếu),
 * people sit cross-legged around it; "table" = a wooden table with the same dishes, people sit on chairs (sit_eat).
 * Drawn in the stage frame: x = centre, y = the floor line the cast stands on, scale = the cast's scale.
 */
import React from "react";

const OUT = "#111827";

const Dishes: React.FC<{y: number; w: number}> = ({y, w}) => (
  <g>
    {/* rice pot */}
    <path d={`M ${-w * 0.62} ${y} Q ${-w * 0.62} ${y - 30} ${-w * 0.42} ${y - 32} Q ${-w * 0.22} ${y - 30} ${-w * 0.22} ${y} Z`} fill="#6B4226" stroke={OUT} strokeWidth={3} />
    <ellipse cx={-w * 0.42} cy={y - 32} rx={w * 0.2} ry={6} fill="#F8F5EE" stroke={OUT} strokeWidth={2.6} />
    {/* fish plate */}
    <ellipse cx={0} cy={y - 4} rx={w * 0.22} ry={8} fill="#F3EFE6" stroke={OUT} strokeWidth={2.8} />
    <path d={`M ${-w * 0.14} ${y - 8} Q 0 ${y - 20} ${w * 0.12} ${y - 8} L ${w * 0.18} ${y - 14} L ${w * 0.18} ${y - 2} L ${w * 0.12} ${y - 8} Q 0 ${y + 2} ${-w * 0.14} ${y - 8} Z`} fill="#D08C40" stroke={OUT} strokeWidth={2.2} />
    {/* soup bowl + vegetables */}
    <path d={`M ${w * 0.26} ${y - 14} Q ${w * 0.28} ${y + 2} ${w * 0.42} ${y + 2} Q ${w * 0.56} ${y + 2} ${w * 0.58} ${y - 14} Z`} fill="#E8E2D0" stroke={OUT} strokeWidth={2.8} />
    <ellipse cx={w * 0.42} cy={y - 14} rx={w * 0.16} ry={5} fill="#7FA35B" stroke={OUT} strokeWidth={2.2} />
    {/* small bowls + chopsticks */}
    {[-0.16, 0.66].map((k) => (
      <g key={k}>
        <path d={`M ${w * k - 10} ${y - 6} Q ${w * k - 9} ${y + 4} ${w * k} ${y + 4} Q ${w * k + 9} ${y + 4} ${w * k + 10} ${y - 6} Z`} fill="#F3EFE6" stroke={OUT} strokeWidth={2.4} />
        <path d={`M ${w * k - 6} ${y - 10} L ${w * k + 16} ${y - 16}`} stroke="#8B5A2B" strokeWidth={2.4} />
      </g>
    ))}
  </g>
);

export type SetPieceKind = "meal_floor" | "meal_table" | "tea_floor" | "tea_table" | "altar";
export const SET_PIECES: SetPieceKind[] = ["meal_floor", "meal_table", "tea_floor", "tea_table", "altar"];

/** Ready-made props for common moments, placed between the cast on the floor line. */
export const SetPiece: React.FC<{kind: SetPieceKind; x: number; y: number; scale: number; frame?: number}> = ({kind, x, y, scale, frame = 0}) => {
  if (kind === "meal_floor" || kind === "meal_table") return <MealSet kind={kind === "meal_floor" ? "floor" : "table"} x={x} y={y} scale={scale} />;
  return (
    <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
      {kind === "tea_table" ? (
        <>
          {/* rustic wooden tea table between seated characters: warm clay teapot, two small ceramic cups, gentle steam */}
          <ellipse cx={0} cy={4} rx={88} ry={10} fill="rgba(15, 23, 42, 0.25)" stroke="none" />
          <rect x={-72} y={-62} width={11} height={62} rx={2} fill="#5A3720" stroke={OUT} strokeWidth={3} />
          <rect x={61} y={-62} width={11} height={62} rx={2} fill="#5A3720" stroke={OUT} strokeWidth={3} />
          <rect x={-64} y={-24} width={128} height={8} rx={2} fill="#4E2F1B" stroke={OUT} strokeWidth={2.4} />
          <rect x={-82} y={-76} width={164} height={15} rx={5} fill="#8B5A2B" stroke={OUT} strokeWidth={3.2} />
          <path d="M -70 -68 H 70" stroke="#6B4226" strokeWidth={2.2} />
          {/* tray + teapot */}
          <rect x={-48} y={-84} width={96} height={8} rx={3} fill="#6B341C" stroke={OUT} strokeWidth={2.4} />
          <path d="M -22 -84 Q -26 -108 -6 -110 Q 14 -108 10 -84 Z" fill="#8C4A32" stroke={OUT} strokeWidth={2.8} />
          <path d="M 10 -95 Q 22 -99 24 -106" fill="none" stroke={OUT} strokeWidth={2.8} />
          <path d="M -22 -99 Q -33 -99 -31 -90" fill="none" stroke={OUT} strokeWidth={2.8} />
          <ellipse cx={-6} cy={-110} rx={8} ry={3} fill="#8C4A32" stroke={OUT} strokeWidth={2.2} />
          {/* two ceramic teacups */}
          {[-38, 30].map((cx) => (
            <path key={cx} d={`M ${cx - 6} -94 L ${cx - 4} -84 L ${cx + 4} -84 L ${cx + 6} -94 Z`} fill="#F3EFE6" stroke={OUT} strokeWidth={2.2} />
          ))}
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-10 + k * 8} -114 q ${3 + Math.sin(frame * 0.06 + k) * 2.5} -10 0 -18`} fill="none" stroke="rgba(230,230,230,0.48)" strokeWidth={2} />
          ))}
        </>
      ) : kind === "tea_floor" ? (
        <>
          {/* mat + low tea tray: teapot and small cups */}
          <path d="M -130 6 L -104 -12 L 104 -12 L 130 6 Z" fill="#D9B77A" stroke={OUT} strokeWidth={3} />
          <path d="M -110 -2 H 110" stroke="#B8935A" strokeWidth={2} />
          <rect x={-56} y={-28} width={112} height={14} rx={5} fill="#7A3B22" stroke={OUT} strokeWidth={3} />
          <path d="M -26 -28 Q -30 -54 -8 -56 Q 14 -54 10 -28 Z" fill="#5B7F9E" stroke={OUT} strokeWidth={3} />
          <path d="M 10 -40 Q 24 -44 26 -52" fill="none" stroke={OUT} strokeWidth={3} />
          <path d="M -26 -44 Q -38 -44 -36 -34" fill="none" stroke={OUT} strokeWidth={3} />
          <ellipse cx={-9} cy={-56} rx={8} ry={3} fill="#5B7F9E" stroke={OUT} strokeWidth={2.4} />
          {[24, 40].map((cx) => (
            <path key={cx} d={`M ${cx - 6} -38 L ${cx - 4} -28 L ${cx + 4} -28 L ${cx + 6} -38 Z`} fill="#F3EFE6" stroke={OUT} strokeWidth={2.2} />
          ))}
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-14 + k * 8} -60 q ${4 + Math.sin(frame * 0.08 + k) * 3} -10 0 -20`} fill="none" stroke="rgba(230,230,230,0.6)" strokeWidth={2.4} />
          ))}
        </>
      ) : (
        <>
          {/* ancestor altar: tall wooden cabinet, portrait frame, incense bowl with smoke, two candles, fruit plate */}
          <rect x={-90} y={-150} width={180} height={150} rx={6} fill="#6B2E1E" stroke={OUT} strokeWidth={3.4} />
          <rect x={-100} y={-162} width={200} height={16} rx={5} fill="#8B3A22" stroke={OUT} strokeWidth={3.4} />
          <path d="M -70 -40 H 70 M -70 -80 H 70" stroke="#4A1F14" strokeWidth={2.4} />
          <rect x={-18} y={-232} width={36} height={46} rx={3} fill="#E8E2D0" stroke="#C9A646" strokeWidth={4} />
          <circle cx={0} cy={-214} r={8} fill="#9CA3AF" stroke={OUT} strokeWidth={1.6} />
          <path d="M -10 -194 Q 0 -202 10 -194" fill="#9CA3AF" stroke={OUT} strokeWidth={1.6} />
          <path d="M -16 -162 Q -16 -176 0 -177 Q 16 -176 16 -162 Z" fill="#B88A3E" stroke={OUT} strokeWidth={2.8} />
          {[-6, 0, 6].map((ix) => (
            <g key={ix}>
              <path d={`M ${ix} -176 L ${ix * 1.6} -200`} stroke="#9B2C2C" strokeWidth={2.2} />
              <circle cx={ix * 1.6} cy={-201} r={2.4} fill="#FB923C" stroke="none" />
              <path d={`M ${ix * 1.6} -204 q ${5 + Math.sin(frame * 0.07 + ix) * 4} -14 0 -28`} fill="none" stroke="rgba(220,220,220,0.5)" strokeWidth={2} />
            </g>
          ))}
          {[-68, 68].map((cx) => (
            <g key={cx}>
              <rect x={cx - 5} y={-196} width={10} height={34} fill="#F3E3C0" stroke={OUT} strokeWidth={2.4} />
              <path d={`M ${cx} -198 q ${-4 + Math.sin(frame * 0.3 + cx) * 1.5} -8 0 -14 q 4 6 0 14 Z`} fill="#FBBF24" stroke="#F97316" strokeWidth={1.6} />
            </g>
          ))}
          <ellipse cx={42} cy={-164} rx={18} ry={5} fill="#E8E2D0" stroke={OUT} strokeWidth={2.4} />
          {[34, 44, 50].map((fx, k) => (
            <circle key={fx} cx={fx} cy={-172 - (k === 1 ? 6 : 0)} r={7} fill={["#F59E0B", "#84CC16", "#EF4444"][k]} stroke={OUT} strokeWidth={2} />
          ))}
        </>
      )}
    </g>
  );
};

export const MealSet: React.FC<{kind: "floor" | "table"; x: number; y: number; scale: number}> = ({kind, x, y, scale}) => (
  <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
    {kind === "floor" ? (
      <>
        {/* woven mat */}
        <path d="M -150 6 L -120 -14 L 120 -14 L 150 6 Z" fill="#D9B77A" stroke={OUT} strokeWidth={3} />
        <path d="M -128 -4 H 128 M -96 -14 L -116 6 M -40 -14 L -46 6 M 40 -14 L 46 6 M 96 -14 L 116 6" stroke="#B8935A" strokeWidth={2} />
        {/* low round tray (mâm) on short legs */}
        <ellipse cx={0} cy={-18} rx={78} ry={11} fill="#7A3B22" stroke={OUT} strokeWidth={3} />
        <ellipse cx={0} cy={-24} rx={78} ry={11} fill="#9C4A2A" stroke={OUT} strokeWidth={3} />
        <Dishes y={-26} w={70} />
      </>
    ) : (
      <>
        {/* wooden table at the seated people's chest height */}
        <rect x={-92} y={-76} width={184} height={14} rx={5} fill="#8B5A2B" stroke={OUT} strokeWidth={3.4} />
        <rect x={-80} y={-62} width={12} height={62} fill="#6B4226" stroke={OUT} strokeWidth={3} />
        <rect x={68} y={-62} width={12} height={62} fill="#6B4226" stroke={OUT} strokeWidth={3} />
        <Dishes y={-78} w={78} />
      </>
    )}
  </g>
);
