/**
 * Foreground ritual & household set pieces placed between the cast on the floor line:
 * - "meal_floor" / "meal_table": authentic Vietnamese family meal (clay rice pot, fish plate, vegetable soup bowl, dipping sauce, rice bowls & chopsticks)
 * - "tea_floor" / "tea_table": terracotta teapot with curved spout, lid knob, bamboo tray, ceramic tea cups & gentle steam
 * - "altar": finely proportioned Vietnamese ancestor cabinet with Bát Tràng porcelain incense bowl, red-footed sandalwood sticks,
 *   brass candlesticks, miniature kerosene oil lamp, portrait frame & footed fruit platter.
 * Drawn in the cast's coordinate frame (x = centre, y = floor line, scale = cast scale, e.g. 1.75 in 16:9 stories).
 */
import React from "react";

const OUT = "#1E1714";

/** A rice bowl somebody has put down: tips in the rice, handles on the rim towards whoever sits on that side (never upright). */
const RiceBowl: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) scale(${x < 0 ? -1 : 1} 1)`}>
    <path d="M -9 -6 Q 0 -13 9 -6 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={1.8} />
    <path d="M -4 -7 L 17 -13 M -2 -5 L 18 -9.5" stroke="#8B5A2B" strokeWidth={1.9} />
    <path d="M -10 -6 Q -9 4 0 4 Q 9 4 10 -6 Z" fill="#F4EFE4" stroke={OUT} strokeWidth={2.2} />
    <path d="M -8 -2 Q 0 1 8 -2" fill="none" stroke="#365E99" strokeWidth={1.4} />
  </g>
);

const WineBottle: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -7 0 V -22 Q -7 -28 -3 -30 V -38 H 3 V -30 Q 7 -28 7 -22 V 0 Z" fill="#DDEBE4" stroke={OUT} strokeWidth={2.2} />
    <path d="M -5.5 -1.5 V -17 H 5.5 V -1.5 Z" fill="#F7FAF7" stroke="none" />
    <path d="M -3.5 -38 L -2.5 -45 H 2.5 L 3.5 -38 Z" fill="#A98A4E" stroke={OUT} strokeWidth={1.8} />
  </g>
);

const Dishes: React.FC<{y: number; w: number; bowls?: number; wine?: boolean}> = ({y, w, bowls = 2, wine = false}) => (
  <g>
    {wine && <WineBottle x={w * 0.17} y={y - 4} />}
    {/* Clay rice pot (Nồi cơm đất) with steamed rice mound */}
    <path d={`M ${-w * 0.64} ${y} C ${-w * 0.68} ${y - 16} ${-w * 0.62} ${y - 28} ${-w * 0.44} ${y - 30} C ${-w * 0.26} ${y - 28} ${-w * 0.2} ${y - 16} ${-w * 0.24} ${y} Z`} fill="#7A4426" stroke={OUT} strokeWidth={2.6} />
    <ellipse cx={-w * 0.44} cy={y - 29} rx={w * 0.19} ry={5} fill="#FAF7F0" stroke={OUT} strokeWidth={2.2} />
    <path d={`M ${-w * 0.56} ${y - 30} Q ${-w * 0.44} ${y - 38} ${-w * 0.32} ${y - 30}`} fill="#FAF7F0" stroke="#D6CEBC" strokeWidth={1.6} />
    {/* Braised fish plate (Đĩa cá kho / cá chiên) */}
    <ellipse cx={0} cy={y - 3} rx={w * 0.24} ry={7.5} fill="#F2EDE1" stroke={OUT} strokeWidth={2.4} />
    <ellipse cx={0} cy={y - 3} rx={w * 0.19} ry={5} fill="none" stroke="#365E99" strokeWidth={1.4} opacity={0.75} />
    <path d={`M ${-w * 0.14} ${y - 7} Q -2 ${y - 19} ${w * 0.11} ${y - 7} L ${w * 0.17} ${y - 13} L ${w * 0.17} ${y - 2} L ${w * 0.11} ${y - 7} Q -2 ${y + 2} ${-w * 0.14} ${y - 7} Z`} fill="#C97E34" stroke={OUT} strokeWidth={2} />
    {/* Morning-glory / vegetable soup bowl (Tô canh rau) */}
    <path d={`M ${w * 0.25} ${y - 15} C ${w * 0.26} ${y} ${w * 0.33} ${y + 2} ${w * 0.43} ${y + 2} C ${w * 0.53} ${y + 2} ${w * 0.6} ${y} ${w * 0.61} ${y - 15} Z`} fill="#EEE9DC" stroke={OUT} strokeWidth={2.5} />
    <path d={`M ${w * 0.29} ${y - 7} Q ${w * 0.43} ${y - 3} ${w * 0.57} ${y - 7}`} fill="none" stroke="#365E99" strokeWidth={1.8} />
    <ellipse cx={w * 0.43} cy={y - 15} rx={w * 0.18} ry={5} fill="#6F9A4B" stroke={OUT} strokeWidth={2} />
    {/* Tiny chili fish-sauce dipping bowl (Chén nước mắm ớt) */}
    <ellipse cx={-w * 0.16} cy={y + 3} rx={w * 0.08} ry={3.2} fill="#F4EFE4" stroke={OUT} strokeWidth={1.8} />
    <ellipse cx={-w * 0.16} cy={y + 2.5} rx={w * 0.055} ry={2} fill="#B8531E" />
    {/* Individual rice bowls & bamboo chopsticks */}
    {[-0.24, 0.68].slice(0, bowls).map((k) => <RiceBowl key={k} x={w * k} y={y} />)}
  </g>
);

export type SetPieceKind = "meal_floor" | "meal_table" | "tea_floor" | "tea_table" | "altar";
export const SET_PIECES: SetPieceKind[] = ["meal_floor", "meal_table", "tea_floor", "tea_table", "altar"];

/** Ready-made foreground props placed between the cast on the floor line, calibrated 1:1 to standing/seated Stickman. */
export const SetPiece: React.FC<{kind: SetPieceKind; x: number; y: number; scale: number; frame?: number; hideThermos?: boolean; /** rice bowls standing on the tray and mat (people who are not eating right now) */ bowls?: number; /** wine bottle on the tray */ wine?: boolean}> = ({kind, x, y, scale, frame = 0, hideThermos = false, bowls, wine}) => {
  if (kind === "meal_floor" || kind === "meal_table") return <MealSet kind={kind === "meal_floor" ? "floor" : "table"} x={x} y={y} scale={scale} bowls={bowls} wine={wine} />;
  return (
    <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
      {kind === "tea_table" ? (
        <>
          {/* Rustic wooden village tea table with bamboo tray, clay teapot, ceramic cups & gentle steam */}
          <ellipse cx={0} cy={4} rx={88} ry={10} fill="rgba(15, 23, 42, 0.25)" stroke="none" />
          <rect x={-72} y={-62} width={11} height={62} rx={2} fill="#5A3720" stroke={OUT} strokeWidth={2.8} />
          <rect x={61} y={-62} width={11} height={62} rx={2} fill="#5A3720" stroke={OUT} strokeWidth={2.8} />
          <rect x={-64} y={-24} width={128} height={8} rx={2} fill="#4E2F1B" stroke={OUT} strokeWidth={2.2} />
          <rect x={-82} y={-76} width={164} height={15} rx={5} fill="#8B5A2B" stroke={OUT} strokeWidth={3} />
          <path d="M -70 -68 H 70" stroke="#6B4226" strokeWidth={2} />
          {/* Iconic Vietnamese Rạng Đông red vacuum thermos (Phích nước Rạng Đông) on left side of tea table */}
          {!hideThermos && (
            <g transform="translate(-67 -76)">
              <rect x={-9} y={-32} width={18} height={32} rx={3} fill="#B83228" stroke={OUT} strokeWidth={2.2} />
              <rect x={-8} y={-22} width={16} height={8} fill="#E6BE5A" opacity={0.9} />
              <circle cx={0} cy={-18} r={2} fill="#C94532" />
              <path d="M -8 -32 L -6 -36 H 6 L 8 -32 Z" fill="#D4C7AE" stroke={OUT} strokeWidth={1.8} />
              <rect x={-6.5} y={-43} width={13} height={7} rx={2} fill="#EFE7D5" stroke={OUT} strokeWidth={2} />
              <path d="M 9 -29 C 16 -26 16 -10 9 -8" fill="none" stroke={OUT} strokeWidth={3.6} />
              <path d="M 9 -29 C 16 -26 16 -10 9 -8" fill="none" stroke="#EDE4D0" strokeWidth={1.8} />
              <rect x={-9} y={-4} width={18} height={4} rx={1.5} fill="#E8DEC8" stroke={OUT} strokeWidth={1.8} />
            </g>
          )}
          {/* Lacquered wooden tray */}
          <path d="M -44 -84 H 56 L 50 -76 H -38 Z" fill="#63301A" stroke={OUT} strokeWidth={2.4} />
          {/* Clay Bát Tràng teapot (Ấm trà đất nung) */}
          <path d="M -20 -84 C -26 -96 -22 -110 -6 -111 C 10 -110 14 -96 8 -84 Z" fill="#9A4E33" stroke={OUT} strokeWidth={2.6} />
          <path d="M -14 -102 Q -6 -106 2 -102" fill="none" stroke="#C77958" strokeWidth={2} opacity={0.75} />
          <path d="M 9 -96 C 17 -98 22 -102 24 -108" fill="none" stroke={OUT} strokeWidth={4.2} />
          <path d="M 9 -96 C 17 -98 22 -102 24 -108" fill="none" stroke="#9A4E33" strokeWidth={2} />
          <path d="M -21 -102 C -32 -103 -32 -88 -20 -90" fill="none" stroke={OUT} strokeWidth={4} />
          <path d="M -21 -102 C -32 -103 -32 -88 -20 -90" fill="none" stroke="#9A4E33" strokeWidth={1.8} />
          <ellipse cx={-6} cy={-111} rx={9} ry={3} fill="#823F28" stroke={OUT} strokeWidth={2} />
          <circle cx={-6} cy={-115} r={3} fill="#9A4E33" stroke={OUT} strokeWidth={1.8} />
          {/* Two delicate porcelain teacups with green tea */}
          {[-38, 30].map((cx) => (
            <g key={cx}>
              <path d={`M ${cx - 7} -94 L ${cx - 5} -84 H ${cx + 5} L ${cx + 7} -94 Z`} fill="#F4F0E4" stroke={OUT} strokeWidth={2} />
              <ellipse cx={cx} cy={-94} rx={6.5} ry={2} fill="#A3B96A" stroke={OUT} strokeWidth={1.4} />
              <path d={`M ${cx - 5} -89 H ${cx + 5}`} stroke="#365E99" strokeWidth={1.3} />
            </g>
          ))}
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-9 + k * 7} -119 q ${3 + Math.sin(frame * 0.06 + k) * 2.5} -9 0 -17`} fill="none" stroke="rgba(235,235,235,0.52)" strokeWidth={1.8} />
          ))}
        </>
      ) : kind === "tea_floor" ? (
        <>
          {/* Woven sedge mat (Chiếu cói) + low tea tray with clay teapot, Rạng Đông thermos & cups */}
          <path d="M -130 6 L -104 -12 L 104 -12 L 130 6 Z" fill="#D9B77A" stroke={OUT} strokeWidth={2.8} />
          <path d="M -112 -2 H 112" stroke="#B8935A" strokeWidth={2} />
          {/* Rạng Đông vacuum thermos standing on the mat beside the tray */}
          <g transform="translate(-78 -10)">
            <rect x={-9} y={-32} width={18} height={32} rx={3} fill="#B83228" stroke={OUT} strokeWidth={2.2} />
            <rect x={-8} y={-22} width={16} height={8} fill="#E6BE5A" opacity={0.9} />
            <rect x={-6.5} y={-42} width={13} height={9} rx={2} fill="#EFE7D5" stroke={OUT} strokeWidth={2} />
            <path d="M 9 -28 C 16 -25 16 -10 9 -8" fill="none" stroke={OUT} strokeWidth={3.6} />
            <path d="M 9 -28 C 16 -25 16 -10 9 -8" fill="none" stroke="#EDE4D0" strokeWidth={1.8} />
            <rect x={-9} y={-4} width={18} height={4} rx={1.5} fill="#E8DEC8" stroke={OUT} strokeWidth={1.8} />
          </g>
          <path d="M -56 -24 H 56 L 50 -14 H -50 Z" fill="#6B341C" stroke={OUT} strokeWidth={2.6} />
          {/* Teapot */}
          <path d="M -24 -24 C -30 -38 -25 -52 -9 -53 C 7 -52 12 -38 6 -24 Z" fill="#547999" stroke={OUT} strokeWidth={2.6} />
          <path d="M 7 -37 C 16 -39 21 -44 23 -50" fill="none" stroke={OUT} strokeWidth={4.2} />
          <path d="M 7 -37 C 16 -39 21 -44 23 -50" fill="none" stroke="#547999" strokeWidth={2} />
          <path d="M -25 -42 C -36 -43 -36 -28 -24 -30" fill="none" stroke={OUT} strokeWidth={4} />
          <path d="M -25 -42 C -36 -43 -36 -28 -24 -30" fill="none" stroke="#547999" strokeWidth={1.8} />
          <ellipse cx={-9} cy={-53} rx={9} ry={3} fill="#466785" stroke={OUT} strokeWidth={2} />
          <circle cx={-9} cy={-57} r={3} fill="#547999" stroke={OUT} strokeWidth={1.8} />
          {[22, 39].map((cx) => (
            <g key={cx}>
              <path d={`M ${cx - 6.5} -34 L ${cx - 4.5} -24 H ${cx + 4.5} L ${cx + 6.5} -34 Z`} fill="#F4F0E4" stroke={OUT} strokeWidth={2} />
              <ellipse cx={cx} cy={-34} rx={6} ry={1.8} fill="#A3B96A" stroke={OUT} strokeWidth={1.3} />
            </g>
          ))}
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-12 + k * 7} -61 q ${3.5 + Math.sin(frame * 0.08 + k) * 2.5} -10 0 -19`} fill="none" stroke="rgba(235,235,235,0.58)" strokeWidth={2} />
          ))}
        </>
      ) : (
        <>
          {/* Ornate Vietnamese carved lacquer ancestor altar (Án gian thờ tiền cảnh) calibrated 1:1 to Stickman */}
          <ellipse cx={0} cy={4} rx={108} ry={10} fill="rgba(15, 23, 42, 0.34)" stroke="none" />

          {/* Lower stretcher shelf (Sàn dưới bàn thờ) */}
          <rect x={-76} y={-28} width={152} height={9} rx={2} fill="#491610" stroke={OUT} strokeWidth={2.4} />

          {/* Carved cabriole legs (Chân quỳ chạm khắc) */}
          {[-90, 68].map((lx, li) => (
            <g key={li}>
              <path
                d={`M ${lx} -136 H ${lx + 22} V -96 C ${lx + 22} -74 ${lx + 18} -24 ${lx + 17} -8 L ${lx + 21} 0 H ${lx + 1} L ${lx + 5} -8 C ${lx + 4} -24 ${lx} -74 ${lx} -96 Z`}
                fill="#6B2118"
                stroke={OUT}
                strokeWidth={2.8}
              />
              <rect x={lx + 4} y={-128} width={14} height={26} rx={2.5} fill="#491610" stroke="#C49538" strokeWidth={1.5} />
              <line x1={lx + 11} y1={-94} x2={lx + 11} y2={-14} stroke="#491610" strokeWidth={2.4} />
            </g>
          ))}

          {/* Scalloped carved front apron (Yếm bàn thờ dạ cá chạm hoa sen thếp vàng) */}
          <path
            d="M -70 -132 H 70 V -72 C 52 -72 44 -82 28 -80 C 16 -78 10 -66 0 -64 C -10 -66 -16 -78 -28 -80 C -44 -82 -52 -72 -70 -72 Z"
            fill="#6B2118"
            stroke={OUT}
            strokeWidth={2.8}
          />
          <path
            d="M -62 -125 H 62 V -80 C 46 -80 34 -87 0 -72 C -34 -87 -46 -80 -62 -80 Z"
            fill="#491610"
            stroke="#B88A30"
            strokeWidth={1.7}
          />
          {/* Central gilded lotus medallion + scroll filigree */}
          <circle cx={0} cy={-102} r={14} fill="#571B14" stroke="#E3BC5B" strokeWidth={2} />
          <path d="M 0 -111 Q 4.5 -103 0 -94 Q -4.5 -103 0 -111 Z" fill="#E3BC5B" stroke="none" />
          <path d="M -1 -95 C -8 -98 -10 -104 -6 -108 C -3 -105 -2 -100 -1 -95 Z" fill="#E3BC5B" stroke="none" opacity={0.85} />
          <path d="M 1 -95 C 8 -98 10 -104 6 -108 C 3 -105 2 -100 1 -95 Z" fill="#E3BC5B" stroke="none" opacity={0.85} />
          {[-1, 1].map((sd) => (
            <path key={sd} d={`M ${sd * 16} -104 C ${sd * 28} -112 ${sd * 42} -110 ${sd * 48} -100 C ${sd * 52} -94 ${sd * 44} -90 ${sd * 36} -94`} fill="none" stroke="#E3BC5B" strokeWidth={2} />
          ))}

          {/* Tiered gilded neck frieze (Cổ bàn hồi văn) */}
          <rect x={-90} y={-144} width={180} height={14} rx={2} fill="#491610" stroke={OUT} strokeWidth={2.6} />
          {[-64, -32, 0, 32, 64].map((fx) => (
            <rect key={fx} x={fx - 9} y={-140} width={18} height={6} rx={1.5} fill="none" stroke="#E3BC5B" strokeWidth={1.3} opacity={0.85} />
          ))}

          {/* Upturned scrolled lacquered altar top (Mặt án gian tai cuốn thư) */}
          <path
            d="M -108 -162 C -110 -152 -104 -144 -92 -144 H 92 C 104 -144 110 -152 108 -162 Q 102 -166 96 -156 H -96 Q -102 -166 -108 -162 Z"
            fill="#8C3023"
            stroke={OUT}
            strokeWidth={3}
          />
          <line x1={-90} y1={-150} x2={90} y2={-150} stroke="#E3BC5B" strokeWidth={1.6} opacity={0.8} />

          {/* Dignified stepped portrait frame standing on carved pedestal (Di ảnh) */}
          <path d="M -28 -156 L -22 -165 H 22 L 28 -156 Z" fill="#491610" stroke={OUT} strokeWidth={2} />
          <rect x={-24} y={-230} width={48} height={65} rx={3} fill="#491610" stroke={OUT} strokeWidth={2.6} />
          <rect x={-20} y={-226} width={40} height={57} rx={2} fill="#DDD3BC" stroke="#E3BC5B" strokeWidth={2.2} />
          <ellipse cx={0} cy={-198} rx={15} ry={22} fill="#C6B99D" stroke="#9E8F72" strokeWidth={1.2} />
          <circle cx={0} cy={-204} r={7.5} fill="#7C7262" stroke="none" />
          <path d="M -11 -180 C -10 -191 -5 -194 0 -194 C 5 -194 10 -191 11 -180 Z" fill="#6F6556" stroke="none" />

          {/* Authentic Bát Tràng porcelain incense bowl (Bát nhang hoa sen men lam + 3 nén nhang chân đỏ thân trầm) */}
          <g transform="translate(0 -156)">
            <ellipse cx={0} cy={-20} rx={17} ry={4} fill="#C8C2B4" stroke={OUT} strokeWidth={1.6} />
            {[-6, 0, 6].map((ix, ii) => {
              const bx = ix * 0.45;
              const mx = bx + (ix - bx) * 0.32;
              const ty = -54 + Math.abs(ix) * 0.35;
              const ashY = -20 + (ty + 20) * 0.92;
              const ashX = bx + (ix - bx) * 0.92;
              return (
                <g key={ix}>
                  <line x1={bx} y1={-20} x2={mx} y2={-31} stroke="#D12D26" strokeWidth={1.8} />
                  <line x1={mx} y1={-31} x2={ashX} y2={ashY} stroke="#B8844C" strokeWidth={2} />
                  <line x1={ashX} y1={ashY} x2={ix} y2={ty} stroke="#C2BDB2" strokeWidth={1.7} />
                  <circle cx={ashX} cy={ashY} r={1.8} fill="#FF661A" stroke="none" />
                  <path d={`M ${ix} ${ty - 2} q ${4 + Math.sin(frame * 0.065 + ii * 1.6) * 3} -12 0 -24`} fill="none" stroke="rgba(226,232,240,0.48)" strokeWidth={1.6} />
                </g>
              );
            })}
            <path d="M -12 0 L -10 -4 H 10 L 12 0 Z" fill="#DCD6C8" stroke={OUT} strokeWidth={1.8} />
            <path d="M -19 -21 C -20 -10 -15 -4 -10 -4 H 10 C 15 -4 20 -10 19 -21 Z" fill="#F0ECE0" stroke={OUT} strokeWidth={2.2} />
            <path d="M -18 -17 Q 0 -13 18 -17" fill="none" stroke="#2F5791" strokeWidth={1.8} />
            <path d="M 0 -15 Q 3 -11 0 -7 Q -3 -11 0 -15 Z" fill="#3A66A6" stroke="none" />
            {/* 3 tiny water offering cups in front */}
            {[-9, 0, 9].map((cx0) => (
              <rect key={cx0} x={cx0 - 2.5} y={-5} width={5} height={5} rx={1} fill="#F4F0E4" stroke={OUT} strokeWidth={1.2} />
            ))}
          </g>

          {/* Miniature kerosene oil lamp (Đèn dầu hột vịt) on left of incense bowl */}
          <g transform="translate(-44 -156)">
            <path d="M -9 0 Q -7 -4 0 -4 Q 7 -4 9 0 Z" fill="#9A7028" stroke={OUT} strokeWidth={1.8} />
            <path d="M -5 -4 C -11 -7 -11 -16 -5 -19 H 5 C 11 -16 11 -7 5 -4 Z" fill="#DFEAE6" fillOpacity={0.7} stroke={OUT} strokeWidth={1.8} />
            <path d="M -8 -10 H 8 C 8 -6 5 -4 0 -4 C -5 -4 -8 -6 -8 -10 Z" fill="#D99A32" />
            <rect x={-5} y={-23} width={10} height={4} rx={1} fill="#C4953B" stroke={OUT} strokeWidth={1.6} />
            <path d={`M 0 -24 q ${-3 + Math.sin(frame * 0.28) * 1.2} -7 0 -12 q 3 5 0 12 Z`} fill="#FF9D2E" stroke="#F97316" strokeWidth={1.2} />
            <path d="M -5 -23 C -9 -28 -8 -36 -4 -40 L -4 -46 H 4 L 4 -40 C 8 -36 9 -28 5 -23 Z" fill="#EAF4F7" fillOpacity={0.35} stroke={OUT} strokeWidth={1.6} />
          </g>

          {/* Brass candlesticks on both ends */}
          {[-78, 78].map((cx) => (
            <g key={cx} transform={`translate(${cx} -156)`}>
              <path d="M -8 0 L -5 -4 H 5 L 8 0 Z" fill="#9A7028" stroke={OUT} strokeWidth={1.8} />
              <rect x={-2.5} y={-10} width={5} height={7} fill="#B88B36" stroke={OUT} strokeWidth={1.6} />
              <rect x={-4.5} y={-32} width={9} height={22} rx={1.5} fill="#B92D26" stroke={OUT} strokeWidth={2} />
              <path d={`M 0 -34 q ${-3.2 + Math.sin(frame * 0.3 + cx) * 1.2} -7 0 -12 q 3.2 5 0 12 Z`} fill="#FBBF24" stroke="#F97316" strokeWidth={1.4} />
            </g>
          ))}

          {/* Footed fruit offering platter (Đĩa bồng ngũ quả) on right */}
          <g transform="translate(46 -156)">
            <path d="M -8 0 L -5 -6 H 5 L 8 0 Z" fill="#491610" stroke={OUT} strokeWidth={1.8} />
            <ellipse cx={0} cy={-7} rx={19} ry={4.2} fill="#8C3023" stroke={OUT} strokeWidth={2} />
            <circle cx={-8} cy={-13} r={6.5} fill="#76A342" stroke={OUT} strokeWidth={1.8} />
            <circle cx={8} cy={-13} r={6.2} fill="#E69D2E" stroke={OUT} strokeWidth={1.8} />
            <circle cx={0} cy={-20} r={6.8} fill="#EAB308" stroke={OUT} strokeWidth={1.8} />
          </g>
        </>
      )}
    </g>
  );
};

/** Where bowls no. 3 to 6 stand: on the mat, on both sides of the tray. */
const MAT_BOWLS: [number, number][] = [[-97, -5], [97, -5], [-120, 0], [120, 0]];

export const MealSet: React.FC<{kind: "floor" | "table"; x: number; y: number; scale: number; bowls?: number; wine?: boolean}> = ({kind, x, y, scale, bowls = 2, wine}) => (
  <g transform={`translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
    {kind === "floor" ? (
      <>
        {/* Woven sedge mat (Chiếu cói) */}
        <path d="M -150 6 L -120 -14 L 120 -14 L 150 6 Z" fill="#D9B77A" stroke={OUT} strokeWidth={2.8} />
        <path d="M -128 -4 H 128 M -96 -14 L -116 6 M -40 -14 L -46 6 M 40 -14 L 46 6 M 96 -14 L 116 6" stroke="#B8935A" strokeWidth={1.8} />
        {/* Round copper/aluminum family tray (Mâm cơm) */}
        <ellipse cx={0} cy={-18} rx={78} ry={11} fill="#7A3B22" stroke={OUT} strokeWidth={2.8} />
        <ellipse cx={0} cy={-23} rx={78} ry={11} fill="#9C4A2A" stroke={OUT} strokeWidth={2.8} />
        <Dishes y={-25} w={70} bowls={bowls} wine={wine} />
        {MAT_BOWLS.slice(0, Math.max(0, bowls - 2)).map(([bx, by]) => <RiceBowl key={bx} x={bx} y={by} />)}
      </>
    ) : (
      <>
        {/* Wooden dining table at seated chest height */}
        <rect x={-92} y={-76} width={184} height={14} rx={5} fill="#8B5A2B" stroke={OUT} strokeWidth={3.2} />
        <rect x={-80} y={-62} width={12} height={62} fill="#6B4226" stroke={OUT} strokeWidth={2.8} />
        <rect x={68} y={-62} width={12} height={62} fill="#6B4226" stroke={OUT} strokeWidth={2.8} />
        <Dishes y={-78} w={78} bowls={bowls} wine={wine} />
      </>
    )}
  </g>
);
