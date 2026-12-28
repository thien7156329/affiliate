import React from "react";

const LOOK_INK = "#241A16";

/** Village bicycle (elders) or electric bike, wheels on y = 0, front to the right. Colour = the owner's slot. */
export const BikeArt: React.FC<{isPedalBicycle: boolean; slot: number; wheelDeg: number; pedAng: number; bikeBob: number; eerie?: boolean; ink?: string}> = ({ink: INK = LOOK_INK, isPedalBicycle, slot, wheelDeg, pedAng, bikeBob, eerie}) => {
          const frameColors = ["#2B5B84", "#9E3632", "#2C6B5C", "#3A4860", "#6B4570"];
          const frameC = frameColors[slot % frameColors.length];
          const pedCx = 12;
          const pedCy = -34;
          const pedR = 11;
          const pxNear = isPedalBicycle ? pedCx + Math.cos(pedAng) * pedR : 24;
          const pyNear = isPedalBicycle ? pedCy + Math.sin(pedAng) * pedR : -30;
          const pxFar = isPedalBicycle ? pedCx + Math.cos(pedAng + Math.PI) * pedR : 8;
          const pyFar = isPedalBicycle ? pedCy + Math.sin(pedAng + Math.PI) * pedR : -37;
          const renderWheel = (wx: number, wy: number) => (
            <g transform={`translate(${wx} ${wy})`}>
              <circle cx={0} cy={0} r={33} fill="#1E2026" stroke={INK} strokeWidth={3.4} />
              <circle cx={0} cy={0} r={22} fill="#D8DEE6" stroke={INK} strokeWidth={2.4} />
              <g transform={`rotate(${wheelDeg.toFixed(1)})`}>
                {[0, 30, 60, 90, 120, 150].map((deg) => (
                  <line
                    key={deg}
                    x1={Math.cos((deg * Math.PI) / 180) * -20.5}
                    y1={Math.sin((deg * Math.PI) / 180) * -20.5}
                    x2={Math.cos((deg * Math.PI) / 180) * 20.5}
                    y2={Math.sin((deg * Math.PI) / 180) * 20.5}
                    stroke="#64748B"
                    strokeWidth={1.6}
                  />
                ))}
              </g>
              <circle cx={0} cy={0} r={6} fill="#475569" stroke={INK} strokeWidth={2} />
            </g>
          );
          return (
            <g transform={`translate(0 ${bikeBob.toFixed(1)})`}>
              {/* Full-size 33u wheels touching exact ground y = 0 */}
              {renderWheel(-56, -33)}
              {renderWheel(66, -33)}
              {/* Rear splash fender + elevated rear passenger rack / pillion cushion */}
              <path d="M -88 -38 A 36 36 0 0 1 -24 -46" fill="none" stroke={frameC} strokeWidth={6} strokeLinecap="round" />
              <rect x={-78} y={-84} width={44} height={9} rx={4} fill="#252830" stroke={INK} strokeWidth={2.4} />
              <line x1={-66} y1={-75} x2={-56} y2={-33} stroke="#383E4A" strokeWidth={4.2} />
              <line x1={-40} y1={-75} x2={-56} y2={-33} stroke="#383E4A" strokeWidth={3.5} />
              {isPedalBicycle ? (
                /* Tall classic Vietnamese village bicycle (xe đạp thường — Ông Hoá) */
                <g>
                  <path d="M -56 -33 L -12 -82 L 48 -108 L 12 -34 Z" fill="none" stroke={frameC} strokeWidth={6} strokeLinejoin="round" />
                  <line x1={-12} y1={-82} x2={12} y2={-34} stroke={frameC} strokeWidth={6} />
                  <line x1={48} y1={-108} x2={66} y2={-33} stroke={frameC} strokeWidth={6} />
                  {/* Chain guard & sprocket */}
                  <line x1={-56} y1={-33} x2={12} y2={-34} stroke="#334155" strokeWidth={4} />
                  <circle cx={pedCx} cy={pedCy} r={10} fill="#94A3B8" stroke={INK} strokeWidth={2.2} />
                </g>
              ) : (
                /* Tall authentic Vietnamese Electric Bike (xe đạp điện — full height, battery box, footrest deck, pedals, basket & headlight!) */
                <g>
                  {/* Rear chainstay & step-through tubular frame */}
                  <path d="M -56 -33 L -12 -78 L 12 -34 L 44 -38 L 52 -118" fill="none" stroke={frameC} strokeWidth={8} strokeLinejoin="round" />
                  <line x1={-56} y1={-33} x2={12} y2={-34} stroke="#334155" strokeWidth={5} />
                  {/* Telescopic front shock fork */}
                  <line x1={46} y1={-110} x2={66} y2={-33} stroke="#334155" strokeWidth={6.5} strokeLinecap="round" />
                  <line x1={52} y1={-84} x2={60} y2={-54} stroke="#CBD5E1" strokeWidth={3.5} strokeLinecap="round" />
                  {/* Full-height vertical battery box cleanly under saddle */}
                  <rect x={-26} y={-78} width={34} height={44} rx={6} fill="#2B303A" stroke={INK} strokeWidth={2.8} />
                  <rect x={-21} y={-69} width={24} height={11} rx={2.5} fill={frameC} stroke="none" />
                  <line x1={-19} y1={-49} x2={1} y2={-49} stroke="#64748B" strokeWidth={2} />
                  {/* Raised footrest floorboard deck (sàn để chân) */}
                  <rect x={12} y={-40} width={36} height={9} rx={3.5} fill="#23262E" stroke={INK} strokeWidth={2.6} />
                  <line x1={17} y1={-35.5} x2={43} y2={-35.5} stroke="#64748B" strokeWidth={1.6} />
                  {/* Crank sprocket + pedal arm + rubber pedals (bàn đạp trợ lực xe đạp điện!) */}
                  <circle cx={pedCx} cy={pedCy} r={9.5} fill="#94A3B8" stroke={INK} strokeWidth={2.2} />
                  {/* Front splash fender */}
                  <path d="M 38 -48 A 36 36 0 0 1 94 -34" fill="none" stroke={frameC} strokeWidth={6} strokeLinecap="round" />
                  {/* Front wire shopping basket (giỏ xe đạp điện) */}
                  <path d="M 60 -126 L 94 -126 L 89 -90 L 63 -90 Z" fill="rgba(30,41,59,0.28)" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
                  <line x1={61} y1={-114} x2={92} y2={-114} stroke={INK} strokeWidth={1.6} />
                  <line x1={62} y1={-102} x2={91} y2={-102} stroke={INK} strokeWidth={1.6} />
                  <line x1={77} y1={-126} x2={76} y2={-90} stroke={INK} strokeWidth={1.6} />
                  {/* Round e-bike headlight */}
                  <ellipse cx={76} cy={-134} rx={9} ry={7.5} fill="#FEF08A" stroke={INK} strokeWidth={2.6} />
                  {eerie && <polygon points="85,-141 160,-160 160,-108 85,-127" fill="rgba(254, 240, 138, 0.22)" stroke="none" />}
                </g>
              )}
              {/* Far pedal crank + rubber pedal block */}
              <line x1={pedCx} y1={pedCy} x2={pxFar} y2={pyFar} stroke="#475569" strokeWidth={3.6} strokeLinecap="round" />
              <rect x={pxFar - 8} y={pyFar - 3} width={16} height={6} rx={2} fill="#1E2026" stroke={INK} strokeWidth={2} />
              {/* Near pedal crank + rubber pedal block (bàn đạp để chân rõ ràng!) */}
              <line x1={pedCx} y1={pedCy} x2={pxNear} y2={pyNear} stroke="#94A3B8" strokeWidth={4} strokeLinecap="round" />
              <rect x={pxNear - 9} y={pyNear - 3} width={18} height={6.5} rx={2} fill="#1E2026" stroke={INK} strokeWidth={2.2} />
              <circle cx={pedCx} cy={pedCy} r={3.5} fill="#334155" stroke={INK} strokeWidth={1.6} />
              {/* Elevated padded saddle seat right under rider's hips (y = -84) */}
              <path d="M -28 -82 Q -6 -91 16 -82 Q 8 -73 -24 -73 Z" fill="#1F2229" stroke={INK} strokeWidth={2.8} />
              {/* Tall steering stem + curved handlebars right at rider's hands (y = -136) */}
              <line x1={52} y1={-114} x2={48} y2={-138} stroke="#CBD5E1" strokeWidth={6} strokeLinecap="round" />
              <path d="M 38 -138 Q 52 -141 64 -133" fill="none" stroke="#1E2026" strokeWidth={6.5} strokeLinecap="round" />
              {/* Rearview mirror */}
              <line x1={55} y1={-138} x2={60} y2={-150} stroke="#475569" strokeWidth={2.4} />
              <ellipse cx={61} cy={-152} rx={6} ry={4} fill="#334155" stroke={INK} strokeWidth={2} />
            </g>
          );
};

/** A bike without its rider: parked, thrown down on the road, or flung into the field. Stays where it is for as long as the line says so. */
export type LooseBikePose = {
  /** px in the 1920 px wide picture */
  x: number;
  /** px above the ground (negative = up, e.g. in the field behind the road) */
  y?: number;
  /** degrees it is turned (90 = nose down) */
  rot?: number;
  /** 1 = lies flat on its side, 0 = stands */
  lie?: number;
  /** size against the people, 1 = same */
  k?: number;
};
export type LooseBike = LooseBikePose & {
  /** whose bike: its colour, and bicycle or e-bike */
  of: "left" | "right" | "third" | "fourth" | "fifth" | "sixth" | "seventh";
  flip?: boolean;
  /** stuck in the ground: grass and mud hide its lower end */
  sunk?: boolean;
  /** where it is at the start of the line; it goes from there `at` seconds into the line, for `dur` seconds, flying `up` px high */
  from?: LooseBikePose & {at?: number; dur?: number; up?: number};
};

export const LooseBikeArt: React.FC<{bike: LooseBike; slot: number; pedal: boolean; floorY: number; scale: number; sec: number}> = ({bike, slot, pedal, floorY, scale, sec}) => {
  const {from} = bike;
  const t = from ? Math.max(0, Math.min(1, (sec - (from.at ?? 0)) / Math.max(0.05, from.dur ?? 0.8))) : 1;
  const mix = (a: number, b: number) => a + (b - a) * t;
  const x = mix(from?.x ?? bike.x, bike.x);
  const y = mix(from?.y ?? 0, bike.y ?? 0) - (from?.up ?? 0) * 4 * t * (1 - t);
  const rot = mix(from?.rot ?? 0, bike.rot ?? 0);
  const lie = mix(from?.lie ?? 0, bike.lie ?? 0);
  const k = scale * mix(from?.k ?? 1, bike.k ?? 1);
  // the wheels go on turning for a moment after the fall
  const since = Math.max(0, sec - (from?.at ?? 0));
  const spin = from ? 520 * (1 - Math.exp(-since * 0.9)) : 520;
  const dir = bike.flip ? -1 : 1;
  const landed = t >= 1;
  return (
    <g>
      {!bike.sunk && <ellipse cx={x} cy={floorY + (bike.y ?? 0) + 4} rx={100 * k} ry={(9 + 7 * lie) * k} fill="rgba(22, 14, 10, 0.26)" />}
      <g transform={`translate(${x.toFixed(1)} ${(floorY + y).toFixed(1)}) scale(${(k * dir).toFixed(3)} ${k.toFixed(3)})`} strokeLinecap="round" strokeLinejoin="round">
        <g transform={`skewX(${(-24 * lie).toFixed(1)}) scale(1 ${(1 - 0.52 * lie).toFixed(3)}) translate(0 -70) rotate(${rot.toFixed(1)}) translate(0 70)`}>
          <BikeArt isPedalBicycle={pedal} slot={slot} wheelDeg={spin} pedAng={0.6} bikeBob={0} />
        </g>
      </g>
      {bike.sunk && landed && (
        <g transform={`translate(${bike.x} ${floorY + (bike.y ?? 0)}) scale(${k.toFixed(3)})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M -78 34 Q -70 4 -40 10 Q -18 -10 8 6 Q 34 -8 52 10 Q 78 6 84 34 Z" fill="#6B4A2E" stroke={LOOK_INK} strokeWidth={2.6} />
          {[-84, -66, -46, -28, -8, 12, 30, 50, 70, 88].map((gx, i) => (
            <path key={gx} d={`M ${gx - 7} 36 Q ${gx - 6} 12 ${gx - 12} ${-4 - (i % 3) * 7} Q ${gx} 8 ${gx + 1} 30 Q ${gx + 3} 8 ${gx + 11} ${-8 - ((i + 1) % 3) * 6} Q ${gx + 8} 14 ${gx + 8} 36 Z`} fill={i % 2 ? "#5E8F34" : "#74A640"} stroke={LOOK_INK} strokeWidth={2} />
          ))}
        </g>
      )}
    </g>
  );
};
