/**
 * Detailed, gently animated 2D vector Vietnamese countryside animals for DrawnScene props.
 * Each animal draws in local coordinates with (0, 0) at ground contact center, facing +x (right).
 * Placed cleanly on the left/right flanks so they never block central Stickman characters (x = 640..1280).
 */
import React from "react";
import {BASE, LINE} from "./kit";
import {INDOOR_SETS, type DrawnSpec} from "./types";

export type AnimalKind = "pig" | "cow" | "buffalo" | "dog" | "cat" | "chicken" | "duck";

type AnimalDrawProps = {
  frame: number;
  night?: boolean;
  seed?: number;
};

/** 1. Vietnamese Countryside Pig (Con heo / heo khoang hồng) — plump body, snout, floppy ears, curly wagging tail. */
export const PigArt: React.FC<AnimalDrawProps> = ({frame, night, seed = 1}) => {
  const sniff = Math.sin(frame / 18) * 3.5;
  const tailWag = Math.sin(frame / 8) * 11;
  const earBob = Math.sin(frame / 14) * 3;
  const breath = Math.sin(frame / 22) * 1.4;
  const blink = (frame + 37) % 130 < 4;

  const body = night ? "#c78e94" : "#f3b1b6";
  const bodyShade = night ? "#a87077" : "#df9299";
  const bodyHi = night ? "#d9a5aa" : "#f9cfd3";
  const snout = night ? "#d29da2" : "#f8c4c8";
  const spot = night ? "#3f383e" : "#594c52";
  const hoof = "#3d2925";
  const spotted = seed % 3 !== 0;

  return (
    <g>
      <ellipse cx={0} cy={3} rx={78} ry={13} fill="#000" opacity={0.26} />

      {/* Far legs (slightly darker rose, grounded at y = 0) */}
      <path d="M -52 -34 L -56 -7 L -43 -7 L -39 -30 Z" fill={bodyShade} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -57 -9 L -56 0 L -42 0 L -43 -9 Z" fill={hoof} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 28 -34 L 26 -7 L 39 -7 L 42 -30 Z" fill={bodyShade} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 25 -9 L 26 0 L 40 0 L 39 -9 Z" fill={hoof} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />

      {/* Curly wagging tail */}
      <g transform={`translate(-74 ${-68 + breath}) rotate(${tailWag})`}>
        <path
          d="M 2 2 C -14 -4 -22 -18 -11 -24 C -2 -28 5 -18 -4 -12 C -12 -7 -22 -12 -25 -22"
          fill="none"
          stroke={LINE}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <path
          d="M 2 2 C -14 -4 -22 -18 -11 -24 C -2 -28 5 -18 -4 -12 C -12 -7 -22 -12 -25 -22"
          fill="none"
          stroke={body}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      </g>

      {/* Plump barrel body */}
      <g transform={`translate(0 ${breath})`}>
        <path
          d="M -76 -58 C -78 -98 -28 -112 22 -108 C 56 -105 74 -84 74 -58 C 74 -30 48 -18 4 -18 C -46 -18 -74 -30 -76 -58 Z"
          fill={body}
          stroke={LINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {spotted && (
          <path
            d="M -58 -89 C -32 -107 6 -108 26 -104 C 24 -80 8 -68 -14 -72 C -32 -75 -46 -64 -62 -72 C -66 -78 -64 -84 -58 -89 Z"
            fill={spot}
            opacity={0.72}
          />
        )}
        <path d="M -38 -96 Q 6 -105 42 -92" fill="none" stroke={bodyHi} strokeWidth={5} strokeLinecap="round" opacity={0.65} />
        <path d="M -52 -26 Q 2 -16 48 -26" fill="none" stroke={bodyShade} strokeWidth={6} strokeLinecap="round" opacity={0.48} />
      </g>

      {/* Near legs seamlessly blended into belly (fill without top seam + open side ink outlines) */}
      <path d="M -41 -40 C -43 -24 -42 -12 -40 -7 L -25 -7 C -24 -16 -22 -28 -18 -38 Z" fill={body} />
      <path d="M -40 -34 C -42 -22 -42 -12 -40 -7 M -25 -7 C -24 -16 -22 -25 -20 -31" fill="none" stroke={LINE} strokeWidth={3.8} strokeLinecap="round" />
      <path d="M -41 -9 L -40 1 L -24 1 L -25 -9 Z" fill={hoof} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />

      <path d="M 38 -40 C 41 -24 43 -12 41 -7 L 56 -7 C 57 -16 57 -28 56 -40 Z" fill={body} />
      <path d="M 40 -32 C 42 -21 43 -12 41 -7 M 56 -7 C 57 -16 56 -26 55 -35" fill="none" stroke={LINE} strokeWidth={3.8} strokeLinecap="round" />
      <path d="M 40 -9 L 41 1 L 57 1 L 56 -9 Z" fill={hoof} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />

      {/* Animated sniffing head */}
      <g transform={`translate(52 ${-66 + breath}) rotate(${sniff})`}>
        <path d="M 6 -24 C 14 -44 30 -40 26 -20 Z" fill={bodyShade} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
        <ellipse cx={12} cy={-2} rx={30} ry={27} fill={body} stroke={LINE} strokeWidth={4} />
        <path d="M -2 -22 Q 16 -26 28 -16" fill="none" stroke={bodyHi} strokeWidth={4} strokeLinecap="round" opacity={0.65} />
        {/* Protruding flat pig snout */}
        <ellipse cx={41} cy={5} rx={13} ry={16} fill={snout} stroke={LINE} strokeWidth={3.8} />
        <ellipse cx={37} cy={4} rx={3.2} ry={5.2} fill={LINE} />
        <ellipse cx={46} cy={4} rx={3.2} ry={5.2} fill={LINE} />
        <ellipse cx={18} cy={8} rx={7} ry={4.5} fill="#e87a8a" opacity={0.45} />
        <path d="M 18 16 Q 28 22 36 17" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        {blink ? (
          <path d="M 14 -10 Q 19 -6 24 -10" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        ) : (
          <g>
            <circle cx={19} cy={-10} r={4.5} fill={LINE} />
            <circle cx={20.5} cy={-11.5} r={1.6} fill="#fff" />
          </g>
        )}
        <g transform={`translate(-4 -20) rotate(${earBob})`}>
          <path d="M 0 0 C -14 -20 12 -26 18 -6 C 14 4 4 6 0 0 Z" fill={body} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M 3 -4 C -3 -12 8 -14 12 -5" fill="none" stroke={bodyShade} strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

/** 2. Vietnamese Golden Cow (Con bò vàng Việt Nam) — curved horns, neck dewlap, brass cowbell, swishing tail. */
export const CowArt: React.FC<AnimalDrawProps> = ({frame, night}) => {
  const headBob = Math.sin(frame / 26) * 2.4;
  const tailSwish = Math.sin(frame / 15) * 11;
  const earTwitch = Math.sin(frame / 19) * 4;
  const blink = (frame + 12) % 120 < 4;

  const coat = night ? "#946032" : "#c9803c";
  const coatDark = night ? "#754a24" : "#a3632a";
  const coatHi = night ? "#ad7542" : "#df9a55";
  const belly = night ? "#b89f78" : "#ecd5ac";
  const muzzle = night ? "#bfa48a" : "#eed4ba";
  const horn = night ? "#bdb49e" : "#ece3cc";
  const hoof = "#322219";

  return (
    <g>
      <ellipse cx={0} cy={4} rx={116} ry={16} fill="#000" opacity={0.28} />

      {/* Swishing tail behind rump */}
      <g transform={`translate(-100 -122) rotate(${tailSwish})`}>
        <path d="M 4 0 C -18 16 -22 52 -14 82" fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
        <path d="M 4 0 C -18 16 -22 52 -14 82" fill="none" stroke={coatDark} strokeWidth={3.5} strokeLinecap="round" />
        <path d="M -14 78 C -24 90 -20 106 -11 108 C -3 106 0 92 -10 78 Z" fill="#462918" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      </g>

      {/* Far legs */}
      <path d="M -78 -72 L -88 -38 L -82 -8 L -69 -8 L -72 -38 L -58 -68 Z" fill={coatDark} stroke={LINE} strokeWidth={3.8} strokeLinejoin="round" />
      <path d="M -84 -10 L -82 0 L -68 0 L -69 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />
      <path d="M 44 -72 L 42 -36 L 44 -8 L 57 -8 L 58 -36 L 62 -70 Z" fill={coatDark} stroke={LINE} strokeWidth={3.8} strokeLinejoin="round" />
      <path d="M 43 -10 L 44 0 L 58 0 L 57 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Bovine torso with slight zebu shoulder hump (u vai bò vàng) & cream belly */}
      <path
        d="M -102 -108 C -102 -136 -74 -146 -40 -144 C -8 -142 18 -144 42 -152 C 66 -160 88 -144 92 -118 C 96 -86 78 -62 46 -60 C 12 -58 -24 -60 -58 -62 C -88 -64 -102 -80 -102 -108 Z"
        fill={coat}
        stroke={LINE}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
      <path d="M -62 -64 C -24 -56 18 -56 54 -64 C 46 -78 14 -80 -22 -78 C -46 -77 -58 -72 -62 -64 Z" fill={belly} opacity={0.85} />
      <path d="M -72 -136 C -30 -140 16 -140 52 -146" fill="none" stroke={coatHi} strokeWidth={6} strokeLinecap="round" opacity={0.55} />

      {/* Near hind leg seamlessly merged into thigh */}
      <path d="M -90 -104 C -95 -68 -84 -46 -72 -38 L -66 -8 L -52 -8 L -56 -40 C -50 -52 -46 -70 -48 -90 Z" fill={coat} />
      <path d="M -88 -90 C -92 -64 -83 -46 -72 -38 L -66 -8 M -52 -8 L -56 -40 C -50 -52 -46 -66 -48 -78" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -68 -10 L -66 2 L -51 2 L -52 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Near front leg seamlessly merged into shoulder */}
      <path d="M 52 -96 L 56 -42 L 60 -8 L 74 -8 L 74 -42 L 80 -96 Z" fill={coat} />
      <path d="M 53 -82 L 56 -42 L 60 -8 M 74 -8 L 74 -42 L 78 -84" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 59 -10 L 60 2 L 75 2 L 74 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Animated neck, dewlap, brass cowbell & head */}
      <g transform={`translate(72 -128) rotate(${headBob})`}>
        {/* Seamless neck & dewlap (no harsh vertical seam cutting across chest) */}
        <path
          d="M -22 -18 C 4 -24 22 -30 34 -26 L 38 14 C 24 30 12 44 -4 48 C -16 38 -22 14 -22 -18 Z"
          fill={coat}
        />
        <path d="M 24 14 C 16 28 6 40 -2 44 C -8 34 -8 22 4 12 Z" fill={belly} opacity={0.78} />
        <path d="M -12 -20 C 6 -25 22 -29 34 -26 M 38 14 C 24 30 12 44 -4 48" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />

        {/* Traditional red collar cord & tiny brass cowbell */}
        <path d="M -4 -14 Q 14 4 24 22" fill="none" stroke="#9e2a24" strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 18 22 L 30 22 L 33 36 L 15 36 Z" fill="#d9a738" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <circle cx={24} cy={38} r={3.2} fill="#8a611c" stroke={LINE} strokeWidth={2} />

        {/* Far curved horn & far ear */}
        <path d="M 30 -32 C 34 -56 50 -64 56 -56 C 48 -52 44 -40 42 -28 Z" fill={horn} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
        <ellipse cx={22} cy={-26} rx={15} ry={7} fill={coatDark} stroke={LINE} strokeWidth={3} transform="rotate(-24 22 -26)" />

        {/* Elongated bovine head */}
        <path
          d="M 14 -34 C 34 -42 54 -34 62 -16 L 68 8 C 66 20 50 24 38 18 L 16 4 C 8 -8 8 -24 14 -34 Z"
          fill={coat}
          stroke={LINE}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Broad cream-pink muzzle */}
        <path d="M 46 -8 C 62 -12 72 -4 72 10 C 72 22 58 26 44 20 C 36 16 36 -2 46 -8 Z" fill={muzzle} stroke={LINE} strokeWidth={3.6} />
        <ellipse cx={54} cy={4} rx={3.5} ry={5} fill="#4a2e25" transform="rotate(-18 54 4)" />
        <ellipse cx={64} cy={5} rx={3.2} ry={4.6} fill="#4a2e25" transform="rotate(14 64 5)" />
        <path d="M 48 16 Q 58 20 66 16" fill="none" stroke={LINE} strokeWidth={2.6} strokeLinecap="round" />

        {/* Near curved ivory horn */}
        <path d="M 16 -34 C 12 -58 28 -68 38 -62 C 28 -55 24 -44 26 -30 Z" fill={horn} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />

        {/* Near leaf-shaped ear */}
        <g transform={`translate(10 -24) rotate(${earTwitch})`}>
          <path d="M 0 0 C -18 -10 -26 -2 -18 8 C -10 12 -2 8 0 0 Z" fill={coat} stroke={LINE} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M -5 1 C -14 -2 -16 2 -11 5" fill="none" stroke={muzzle} strokeWidth={3} strokeLinecap="round" />
        </g>

        {blink ? (
          <path d="M 32 -14 Q 38 -10 43 -14" fill="none" stroke={LINE} strokeWidth={3.2} strokeLinecap="round" />
        ) : (
          <g>
            <circle cx={37} cy={-14} r={5} fill={LINE} />
            <circle cx={38.6} cy={-15.6} r={1.8} fill="#fff" />
          </g>
        )}
      </g>
    </g>
  );
};

/** 3. Vietnamese Water Buffalo (Con trâu đen làng quê) — wide crescent horns, stocky slate body, nose-ring rope. */
export const BuffaloArt: React.FC<AnimalDrawProps> = ({frame, night}) => {
  const headNod = Math.sin(frame / 30) * 2;
  const tailSwish = Math.sin(frame / 18 + 1) * 9;
  const blink = (frame + 64) % 140 < 4;

  const coat = night ? "#353942" : "#4f5561";
  const coatDark = night ? "#262930" : "#3a3f4a";
  const coatHi = night ? "#4a505c" : "#6c7483";
  const sock = night ? "#545963" : "#808690";
  const horn = "#23262c";
  const hoof = "#191b20";

  return (
    <g>
      <ellipse cx={0} cy={4} rx={126} ry={17} fill="#000" opacity={0.3} />

      {/* Swishing buffalo tail */}
      <g transform={`translate(-108 -118) rotate(${tailSwish})`}>
        <path d="M 4 0 C -16 14 -20 48 -14 78" fill="none" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
        <path d="M 4 0 C -16 14 -20 48 -14 78" fill="none" stroke={coatDark} strokeWidth={4} strokeLinecap="round" />
        <path d="M -14 74 C -24 88 -20 104 -10 105 C -2 103 0 88 -10 74 Z" fill="#1e2127" stroke={LINE} strokeWidth={3} />
      </g>

      {/* Heavy far legs with pale grey stockings */}
      <path d="M -82 -70 L -90 -36 L -84 -10 L -68 -10 L -70 -36 L -58 -68 Z" fill={coatDark} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -87 -26 L -84 -9 L -68 -9 L -69 -26 Z" fill={sock} stroke={LINE} strokeWidth={3} />
      <path d="M -86 -10 L -84 0 L -67 0 L -68 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      <path d="M 44 -70 L 42 -34 L 44 -10 L 60 -10 L 62 -34 L 66 -68 Z" fill={coatDark} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 43 -26 L 44 -9 L 60 -9 L 61 -26 Z" fill={sock} stroke={LINE} strokeWidth={3} />
      <path d="M 43 -10 L 44 0 L 61 0 L 60 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Heavy muscular barrel body */}
      <path
        d="M -110 -106 C -112 -140 -80 -152 -38 -150 C -2 -148 24 -156 54 -158 C 82 -159 100 -140 102 -112 C 104 -76 82 -56 46 -56 C 8 -56 -32 -56 -68 -60 C -96 -63 -108 -78 -110 -106 Z"
        fill={coat}
        stroke={LINE}
        strokeWidth={4.4}
        strokeLinejoin="round"
      />
      <path d="M -78 -138 C -30 -144 20 -148 64 -148" fill="none" stroke={coatHi} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
      <path d="M -68 -64 Q -8 -54 58 -64" fill="none" stroke={coatDark} strokeWidth={8} strokeLinecap="round" opacity={0.5} />

      {/* Near heavy hind leg seamlessly merged into hip */}
      <path d="M -94 -104 C -98 -64 -86 -42 -74 -34 L -68 -10 L -50 -10 L -54 -38 C -46 -52 -44 -70 -48 -90 Z" fill={coat} />
      <path d="M -93 -92 C -97 -62 -86 -42 -74 -34 L -68 -10 M -50 -10 L -54 -38 C -46 -52 -44 -66 -48 -78" fill="none" stroke={LINE} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -71 -26 L -68 -9 L -50 -9 L -52 -26 Z" fill={sock} stroke={LINE} strokeWidth={3} />
      <path d="M -70 -10 L -68 2 L -49 2 L -50 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Near heavy front leg seamlessly merged into shoulder */}
      <path d="M 52 -96 L 56 -38 L 60 -10 L 78 -10 L 78 -38 L 84 -96 Z" fill={coat} />
      <path d="M 53 -82 L 56 -38 L 60 -10 M 78 -10 L 78 -38 L 82 -82" fill="none" stroke={LINE} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 58 -26 L 60 -9 L 78 -9 L 78 -26 Z" fill={sock} stroke={LINE} strokeWidth={3} />
      <path d="M 59 -10 L 60 2 L 79 2 L 78 -10 Z" fill={hoof} stroke={LINE} strokeWidth={3} />

      {/* Animated head & iconic wide sweeping crescent horns */}
      <g transform={`translate(76 -124) rotate(${headNod})`}>
        {/* Seamless thick neck with Vietnamese water-buffalo pale chevron throat bands */}
        <path d="M -24 -22 L 34 -24 L 38 22 C 20 34 0 36 -18 28 Z" fill={coat} />
        <path d="M -12 -23 L 34 -24 M 38 22 C 20 34 4 36 -10 30" fill="none" stroke={LINE} strokeWidth={4.2} strokeLinecap="round" />
        <path d="M 4 22 Q 18 16 30 6 M 8 30 Q 22 24 34 15" fill="none" stroke={sock} strokeWidth={4} strokeLinecap="round" opacity={0.75} />

        {/* Far sweeping crescent horn */}
        <path d="M 28 -28 C 20 -60 2 -82 -20 -78 C -4 -70 8 -52 14 -24 Z" fill="#1b1e24" stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />

        {/* Broad flat buffalo head */}
        <path
          d="M 10 -30 C 30 -38 56 -28 68 -8 L 76 14 C 74 28 56 32 40 24 L 14 8 C 4 -4 4 -20 10 -30 Z"
          fill={coat}
          stroke={LINE}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        <path d="M 50 -4 C 66 -8 78 2 78 16 C 78 28 62 32 48 26 C 40 22 40 2 50 -4 Z" fill="#2b2f37" stroke={LINE} strokeWidth={3.6} />
        <ellipse cx={58} cy={10} rx={4} ry={5.5} fill="#14161a" transform="rotate(-16 58 10)" />
        <ellipse cx={69} cy={11} rx={3.6} ry={5} fill="#14161a" transform="rotate(14 69 11)" />
        {/* Traditional nose ring & hemp lead rope */}
        <circle cx={63} cy={24} r={6} fill="none" stroke="#c89d54" strokeWidth={3.2} />
        <path d="M 60 29 C 46 44 26 48 10 38" fill="none" stroke="#b98e4c" strokeWidth={3.5} strokeLinecap="round" />

        {/* Near ear tucked under horn */}
        <path d="M 8 -14 C -14 -16 -24 -4 -14 4 C -4 8 6 2 8 -14 Z" fill={coatDark} stroke={LINE} strokeWidth={3.4} strokeLinejoin="round" />

        {/* Signature near sweeping crescent horn (sừng trâu vòng cung) */}
        <path d="M 14 -28 C -2 -34 -34 -46 -44 -76 C -30 -54 -6 -48 22 -36 Z" fill={horn} stroke={LINE} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M -2 -36 L 2 -43 M -14 -42 L -9 -49 M -26 -52 L -20 -58" stroke="#535966" strokeWidth={2.4} strokeLinecap="round" />

        {blink ? (
          <path d="M 34 -12 Q 40 -8 46 -12" fill="none" stroke={LINE} strokeWidth={3.2} strokeLinecap="round" />
        ) : (
          <g>
            <circle cx={40} cy={-12} r={5} fill="#15171c" />
            <circle cx={41.6} cy={-13.6} r={1.8} fill="#fff" />
          </g>
        )}
      </g>
    </g>
  );
};

/** 4. Vietnamese Village Dog (Chó cỏ vàng / Chó mực ban đêm) — alert ears, curled wagging tail, red collar. */
export const DogArt: React.FC<AnimalDrawProps> = ({frame, night, seed = 1}) => {
  const blackDog = Boolean(night && seed % 2 === 0);
  const tailWag = Math.sin(frame / 5) * 16;
  const headBob = Math.sin(frame / 20) * 2.5;
  const pant = Math.sin(frame / 6) * 2.2;
  const blink = (frame + 28) % 115 < 4;

  const coat = blackDog ? "#2b2e37" : night ? "#a67335" : "#d99848";
  const coatDark = blackDog ? "#1d1f26" : night ? "#845826" : "#b57830";
  const coatHi = blackDog ? "#434857" : night ? "#bf8b4a" : "#ecaf5e";
  const cream = blackDog ? "#3d414e" : night ? "#c7b494" : "#f5e3c0";
  const browDot = "#c88d48";

  return (
    <g>
      <ellipse cx={-2} cy={3} rx={60} ry={11} fill="#000" opacity={0.26} />

      {/* Wagging curled sickle tail */}
      <g transform={`translate(-48 -72) rotate(${tailWag})`}>
        <path
          d="M 4 4 C -16 -2 -26 -24 -14 -40 C -6 -48 6 -44 4 -34 C -2 -34 -8 -24 -2 -8 Z"
          fill={coat}
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path d="M -8 -36 C -14 -28 -12 -14 -2 -4" fill="none" stroke={cream} strokeWidth={3.2} strokeLinecap="round" opacity={0.75} />
      </g>

      {/* Far legs */}
      <path d="M -42 -48 L -48 -24 L -44 -6 L -33 -6 L -34 -24 L -26 -46 Z" fill={coatDark} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      <ellipse cx={-37} cy={-2} rx={8} ry={4.5} fill={cream} stroke={LINE} strokeWidth={3} />
      <path d="M 16 -46 L 18 -6 L 29 -6 L 30 -44 Z" fill={coatDark} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      <ellipse cx={25} cy={-2} rx={8} ry={4.5} fill={cream} stroke={LINE} strokeWidth={3} />

      {/* Athletic lean village dog body */}
      <path
        d="M -52 -66 C -52 -84 -32 -88 -6 -84 C 14 -82 32 -88 42 -76 C 48 -62 42 -44 26 -42 C 6 -40 -10 -46 -26 -44 C -42 -42 -52 -52 -52 -66 Z"
        fill={coat}
        stroke={LINE}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <path d="M 16 -44 C 34 -42 46 -56 44 -72 C 36 -70 28 -60 16 -52 Z" fill={cream} />
      <path d="M -34 -78 Q 2 -82 28 -78" fill="none" stroke={coatHi} strokeWidth={4.5} strokeLinecap="round" opacity={0.5} />

      {/* Near hind leg seamlessly merged into hip */}
      <path d="M -46 -68 C -48 -44 -40 -30 -32 -24 L -28 -5 L -17 -5 L -20 -26 C -14 -36 -14 -50 -18 -64 Z" fill={coat} />
      <path d="M -45 -58 C -47 -42 -40 -30 -32 -24 L -28 -5 M -17 -5 L -20 -26 C -14 -36 -14 -46 -18 -54" fill="none" stroke={LINE} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={-21} cy={-1} rx={8.5} ry={4.5} fill={cream} stroke={LINE} strokeWidth={3} />

      {/* Near front leg seamlessly merged into shoulder */}
      <path d="M 24 -64 L 28 -5 L 39 -5 L 40 -62 Z" fill={coat} />
      <path d="M 25 -52 L 28 -5 M 39 -5 L 40 -52" fill="none" stroke={LINE} strokeWidth={3.6} strokeLinecap="round" />
      <ellipse cx={35} cy={-1} rx={8.5} ry={4.5} fill={cream} stroke={LINE} strokeWidth={3} />

      {/* Neck, red collar & alert head */}
      <g transform={`translate(34 -78) rotate(${headBob})`}>
        <path d="M -14 10 C -8 -10 -2 -22 8 -24 L 22 -14 L 14 16 Z" fill={coat} />
        <path d="M -11 2 C -7 -12 -1 -22 8 -24 M 22 -14 L 14 14" fill="none" stroke={LINE} strokeWidth={3.6} strokeLinecap="round" />
        {/* Red collar with brass tag */}
        <path d="M -10 2 Q 4 10 17 6" fill="none" stroke="#b92d26" strokeWidth={6} strokeLinecap="round" />
        <circle cx={14} cy={13} r={4.5} fill="#e0b243" stroke={LINE} strokeWidth={2.2} />

        {/* Far pointed ear */}
        <path d="M 8 -34 L 18 -56 L 26 -30 Z" fill={coatDark} stroke={LINE} strokeWidth={3.3} strokeLinejoin="round" />

        {/* Head & muzzle */}
        <path
          d="M -6 -22 C -4 -40 16 -44 28 -32 L 48 -24 C 54 -20 52 -10 44 -8 L 24 -4 C 12 2 -4 -6 -6 -22 Z"
          fill={coat}
          stroke={LINE}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path d="M 24 -16 C 34 -18 46 -18 48 -12 C 46 -8 34 -6 22 -6 Z" fill={cream} opacity={0.85} />
        <ellipse cx={48} cy={-20} rx={5.5} ry={4.2} fill="#141418" />
        <circle cx={49.5} cy={-21.5} r={1.3} fill="#fff" opacity={0.7} />
        <path d="M 30 -10 Q 38 -8 45 -11" fill="none" stroke={LINE} strokeWidth={2.6} strokeLinecap="round" />
        {!night && (
          <path d={`M 36 -9 C 37 ${1 + pant} 43 ${2 + pant} 44 -9 Z`} fill="#e56b7a" stroke={LINE} strokeWidth={2.2} />
        )}

        {/* Near pointed upright ear */}
        <path d="M -4 -30 L -2 -58 L 14 -34 Z" fill={coat} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 0 -34 L 1 -50 L 9 -35 Z" fill={blackDog ? "#473b42" : "#e5a19e"} />

        {blackDog && <ellipse cx={23} cy={-31} rx={4.2} ry={2.4} fill={browDot} />}
        {blink ? (
          <path d="M 18 -24 Q 23 -20 28 -24" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        ) : (
          <g>
            <circle cx={23} cy={-24} r={4.4} fill="#161414" />
            <circle cx={24.5} cy={-25.5} r={1.6} fill="#fff" />
          </g>
        )}
      </g>
    </g>
  );
};

/** 5. Graceful Seated Vietnamese Cat (Mèo mướp vàng / Mèo đen mắt hổ phách đêm) — S-swaying tail, whiskers. */
export const CatArt: React.FC<AnimalDrawProps> = ({frame, night, seed = 1}) => {
  const blackCat = Boolean(night && seed % 2 === 1);
  const tailSway = Math.sin(frame / 18) * 14;
  const headTilt = Math.sin(frame / 28) * 3;
  const blink = (frame + 51) % 135 < 5;

  const coat = blackCat ? "#21232b" : night ? "#b27c3d" : "#e09c4d";
  const coatDark = blackCat ? "#15171d" : night ? "#7c5021" : "#9c5e24";
  const cream = blackCat ? "#323542" : night ? "#cfc2ab" : "#f7ecd6";
  const eyeColor = blackCat ? "#f5b82e" : "#5a9a4e";
  const innerEar = blackCat ? "#473942" : "#e8a5ab";

  return (
    <g>
      <ellipse cx={-2} cy={3} rx={42} ry={9} fill="#000" opacity={0.25} />

      {/* Graceful animated S-curve tail */}
      <path
        d={`M -28 -12 C -54 -14 ${-62 + tailSway * 0.4} -48 ${-46 + tailSway} -66 C ${-36 + tailSway * 1.1} -78 ${-44 + tailSway * 1.2} -94 ${-34 + tailSway * 1.25} -96`}
        fill="none"
        stroke={LINE}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <path
        d={`M -28 -12 C -54 -14 ${-62 + tailSway * 0.4} -48 ${-46 + tailSway} -66 C ${-36 + tailSway * 1.1} -78 ${-44 + tailSway * 1.2} -94 ${-34 + tailSway * 1.25} -96`}
        fill="none"
        stroke={coat}
        strokeWidth={7.5}
        strokeLinecap="round"
      />

      {/* Seated teardrop feline body & tucked haunch */}
      <path
        d="M -32 -14 C -36 -46 -18 -76 6 -76 C 24 -76 30 -54 28 -26 L 26 -4 L -16 -4 C -26 -4 -32 -8 -32 -14 Z"
        fill={coat}
        stroke={LINE}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <path d="M -26 -14 C -26 -38 -8 -44 -2 -26 C 2 -16 -2 -6 -10 -4" fill={coat} stroke={LINE} strokeWidth={3} strokeLinecap="round" />
      {!blackCat && (
        <g stroke={coatDark} strokeWidth={4} strokeLinecap="round" opacity={0.78}>
          <path d="M -22 -52 Q -12 -50 -6 -55" fill="none" />
          <path d="M -27 -38 Q -16 -36 -10 -41" fill="none" />
          <path d="M -28 -24 Q -18 -22 -14 -26" fill="none" />
        </g>
      )}
      <path d="M 6 -66 C 18 -66 26 -54 24 -36 C 16 -34 8 -40 6 -66 Z" fill={cream} />

      {/* Two dainty vertical front legs & paws resting at y = 0 */}
      <path d="M 6 -44 L 8 -4 L 18 -4 L 18 -42" fill={coat} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
      <path d="M 18 -42 L 20 -4 L 29 -4 L 28 -40" fill={coat} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
      <ellipse cx={14} cy={-1} rx={7} ry={4} fill={cream} stroke={LINE} strokeWidth={2.8} />
      <ellipse cx={26} cy={-1} rx={7} ry={4} fill={cream} stroke={LINE} strokeWidth={2.8} />

      {/* Expressive feline head */}
      <g transform={`translate(14 -78) rotate(${headTilt})`}>
        <path d="M -16 -12 L -20 -36 L -2 -20 Z" fill={coat} stroke={LINE} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M -14 -16 L -16 -30 L -6 -20 Z" fill={innerEar} />
        <path d="M 4 -20 L 18 -36 L 20 -12 Z" fill={coat} stroke={LINE} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M 8 -19 L 15 -30 L 16 -15 Z" fill={innerEar} />

        <ellipse cx={2} cy={-2} rx={23} ry={20} fill={coat} stroke={LINE} strokeWidth={3.6} />
        {!blackCat && (
          <path d="M -5 -18 L -3 -11 M 2 -19 L 2 -10 M 9 -18 L 7 -11" stroke={coatDark} strokeWidth={2.6} strokeLinecap="round" />
        )}
        <ellipse cx={6} cy={7} rx={11} ry={6.5} fill={cream} opacity={0.9} />
        <polygon points="4,3 11,3 7.5,7.5" fill={blackCat ? "#594850" : "#e38492"} stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M 2 10 Q 5 12.5 7.5 9.5 Q 10 12.5 13 10" fill="none" stroke={LINE} strokeWidth={2.2} strokeLinecap="round" />

        {blink ? (
          <g stroke={LINE} strokeWidth={2.8} strokeLinecap="round" fill="none">
            <path d="M -9 -3 Q -4 0 0 -3" />
            <path d="M 10 -3 Q 14 0 18 -3" />
          </g>
        ) : (
          <g>
            {blackCat && (
              <>
                <circle cx={-4} cy={-3} r={10} fill="#f5b82e" opacity={0.22} />
                <circle cx={14} cy={-3} r={10} fill="#f5b82e" opacity={0.22} />
              </>
            )}
            <ellipse cx={-4} cy={-3} rx={5.2} ry={4.6} fill={eyeColor} stroke={LINE} strokeWidth={2.2} />
            <ellipse cx={-3.5} cy={-3} rx={1.6} ry={3.8} fill="#111" />
            <circle cx={-5.2} cy={-4.6} r={1.3} fill="#fff" />

            <ellipse cx={14} cy={-3} rx={5.2} ry={4.6} fill={eyeColor} stroke={LINE} strokeWidth={2.2} />
            <ellipse cx={14.5} cy={-3} rx={1.6} ry={3.8} fill="#111" />
            <circle cx={12.8} cy={-4.6} r={1.3} fill="#fff" />
          </g>
        )}

        <g stroke={blackCat ? "#9aa0ad" : LINE} strokeWidth={1.8} strokeLinecap="round" opacity={0.8}>
          <path d="M -10 5 L -28 2 M -10 8 L -28 9 M -9 11 L -25 16" />
          <path d="M 20 5 L 36 2 M 20 8 L 36 9 M 19 11 L 34 15" />
        </g>
      </g>
    </g>
  );
};

/** 6. Lively Vietnamese Chicken Flock (Đàn gà quê: gà trống oai vệ + gà mái mổ thóc + 2 gà con). */
export const ChickenFlockArt: React.FC<AnimalDrawProps> = ({frame, night}) => {
  const strut = Math.sin(frame / 18) * 3;
  const peckWave = Math.pow(Math.max(0, Math.sin(frame / 11)), 6);
  const henPitch = peckWave * 40;

  const rBody = night ? "#7f2d1c" : "#ad3d25";
  const rHackle = night ? "#b87e28" : "#e8a334";
  const rTail1 = night ? "#123630" : "#1c564b";
  const rTail2 = night ? "#1b4a41" : "#297465";
  const comb = night ? "#a62420" : "#dc2f29";
  const henBody = night ? "#9c6d35" : "#cc8f46";
  const henWing = night ? "#7f5425" : "#ab7030";
  const chickCol = night ? "#c7af3d" : "#f9db4a";
  const leg = "#e39f28";

  return (
    <g>
      {/* Scattered golden rice grains (hạt thóc) right in front of the pecking hen */}
      {[[-2, 6], [8, 9], [16, 4], [24, 9], [-12, 11]].map(([gx, gy], i) => (
        <ellipse key={i} cx={gx} cy={gy} rx={4} ry={2.2} fill="#f2cf5c" stroke={LINE} strokeWidth={1.4} transform={`rotate(${(i % 3 - 1) * 28} ${gx} ${gy})`} />
      ))}

      {/* A. PROUD ROOSTER (Gà trống, x = -60) */}
      <g transform="translate(-60 -2)">
        <ellipse cx={-2} cy={3} rx={42} ry={8} fill="#000" opacity={0.25} />
        <path d="M -8 -24 L -12 0 M -12 0 L -22 2 M -12 0 L -2 2 M -12 -6 L -18 -8" stroke={leg} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M 8 -22 L 10 1 M 10 1 L 2 3 M 10 1 L 20 3 M 10 -5 L 4 -7" stroke={leg} strokeWidth={4.5} strokeLinecap="round" />

        {/* Arching iridescent green sickle tail plumes */}
        <path d="M -26 -44 C -58 -68 -68 -96 -42 -96 C -54 -84 -42 -66 -18 -50 Z" fill={rTail1} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -28 -40 C -66 -54 -76 -78 -56 -84 C -60 -70 -46 -56 -20 -44 Z" fill={rTail2} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -24 -36 C -58 -38 -68 -54 -56 -64 C -50 -52 -38 -46 -18 -38 Z" fill={rTail1} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />

        {/* Plump chestnut rooster body */}
        <path
          d="M -30 -44 C -26 -64 4 -66 26 -54 C 36 -44 34 -26 16 -20 C -6 -16 -28 -24 -30 -44 Z"
          fill={rBody}
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path d="M -16 -46 C 0 -52 16 -46 18 -32 C 6 -26 -10 -28 -20 -38 Z" fill="#8c2d1b" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />

        {/* Golden neck hackles & proud head */}
        <g transform={`translate(20 -52) rotate(${strut})`}>
          <path d="M -10 12 C -6 -12 0 -26 12 -28 C 20 -24 18 -6 14 14 L 7 8 L 2 14 L -4 8 Z" fill={rHackle} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M 2 -32 C 0 -46 10 -46 12 -36 C 14 -46 24 -44 22 -34 C 28 -40 32 -32 24 -26 Z" fill={comb} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx={14} cy={-24} r={11.5} fill={rHackle} stroke={LINE} strokeWidth={3.2} />
          <polygon points="24,-26 36,-22 24,-18" fill="#f0b02e" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M 22 -18 C 26 -10 20 -4 16 -10 C 14 -14 18 -18 22 -18 Z" fill={comb} stroke={LINE} strokeWidth={2.2} />
          <circle cx={17} cy={-26} r={2.8} fill={LINE} />
          <circle cx={17.8} cy={-26.8} r={0.9} fill="#fff" />
        </g>
      </g>

      {/* B. PECKING MOTHER HEN (Gà mái, x = +52, facing left toward grain!) */}
      <g transform="translate(52 4) scale(-1 1)">
        <ellipse cx={-2} cy={3} rx={36} ry={7.5} fill="#000" opacity={0.24} />
        <path d="M -6 -20 L -8 0 M -8 0 L -16 2 M -8 0 L 2 2" stroke={leg} strokeWidth={4} strokeLinecap="round" />
        <path d="M 8 -18 L 10 1 M 10 1 L 2 3 M 10 1 L 18 3" stroke={leg} strokeWidth={4} strokeLinecap="round" />

        <g transform={`translate(0 -24) rotate(${henPitch})`}>
          <path d="M -22 -14 L -40 -32 L -32 -14 L -42 -16 L -24 -4 Z" fill={henWing} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
          <path
            d="M -26 -16 C -22 -34 6 -36 24 -24 C 30 -14 26 2 8 6 C -10 8 -26 0 -26 -16 Z"
            fill={henBody}
            stroke={LINE}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <path d="M -12 -18 C 2 -22 14 -16 14 -4 C 2 0 -10 -2 -16 -10 Z" fill={henWing} stroke={LINE} strokeWidth={2.6} />
          <circle cx={26} cy={-28} r={10} fill={henBody} stroke={LINE} strokeWidth={3.2} />
          <path d="M 20 -36 C 22 -43 29 -42 29 -36 C 33 -40 36 -34 31 -32 Z" fill={comb} stroke={LINE} strokeWidth={2.2} />
          <polygon points="35,-30 45,-27 35,-24" fill="#e8a428" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
          <circle cx={29} cy={-30} r={2.5} fill={LINE} />
          <circle cx={29.7} cy={-30.7} r={0.8} fill="#fff" />
        </g>
      </g>

      {/* C. TWO FLUFFY YELLOW CHICKS (Gà con lon ton — clear of hen's pecking head) */}
      {[
        {x: -10, y: 17, dir: 1, phase: 0},
        {x: 100, y: 12, dir: -1, phase: 1.7},
      ].map((c, ci) => {
        const hop = Math.abs(Math.sin(frame / 9 + c.phase)) * 3.5;
        return (
          <g key={ci} transform={`translate(${c.x} ${c.y}) scale(${c.dir} 1)`}>
            <ellipse cx={0} cy={2} rx={12} ry={3.5} fill="#000" opacity={0.22} />
            <g transform={`translate(0 ${-hop})`}>
              <path d="M -3 -6 L -4 0 M 3 -6 L 4 0" stroke="#e07b20" strokeWidth={2.6} strokeLinecap="round" />
              <ellipse cx={-2} cy={-12} rx={11} ry={9.5} fill={chickCol} stroke={LINE} strokeWidth={2.6} />
              <circle cx={8} cy={-20} r={7.5} fill={chickCol} stroke={LINE} strokeWidth={2.6} />
              <polygon points="15,-21 21,-19 15,-17" fill="#eb7d1c" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" />
              <circle cx={10.5} cy={-21.5} r={1.9} fill={LINE} />
              <path d="M -6 -13 Q -1 -16 3 -11" fill="none" stroke="#d49e26" strokeWidth={2.2} strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** 7. Charming Pair of Vietnamese Ducks (Cặp vịt bầu / vịt cỏ — vịt trống đầu xanh lục & vịt mái lông kem). */
export const DuckPairArt: React.FC<AnimalDrawProps> = ({frame, night}) => {
  const bob1 = Math.sin(frame / 12) * 2.2;
  const bob2 = Math.sin(frame / 12 + 1.8) * 2.2;
  const head1 = Math.sin(frame / 16) * 3.5;
  const head2 = Math.sin(frame / 16 + 1.6) * 3.5;

  const bill = night ? "#c97c20" : "#f29b29";
  const foot = night ? "#bd681d" : "#e57b24";
  const greenHead = night ? "#164c38" : "#1f6f50";
  const drakeBody = night ? "#b8b6ae" : "#eceae1";
  const drakeWing = night ? "#8d959e" : "#bcc4cc";
  const drakeChest = night ? "#6b3822" : "#914d2e";
  const henDuck = night ? "#c4beaf" : "#f6f0e4";
  const henWing = night ? "#998265" : "#cca97e";

  return (
    <g>
      {/* A. COMPANION HEN DUCK (Vịt mái đi sau, x = -56) */}
      <g transform={`translate(-56 ${5 + bob2})`}>
        <ellipse cx={-2} cy={3 - bob2} rx={36} ry={7.5} fill="#000" opacity={0.24} />
        <path d="M -8 -16 L -10 -1 L -20 2 L -2 2 Z" fill={foot} stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M 8 -16 L 10 -1 L 2 2 L 22 2 Z" fill={foot} stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" />

        <path
          d="M -38 -36 C -34 -20 -14 -14 14 -14 C 32 -14 38 -28 32 -42 C 22 -48 -14 -48 -38 -36 Z"
          fill={henDuck}
          stroke={LINE}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <path d="M -36 -36 L -48 -46 L -30 -44 Z" fill={henWing} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M -22 -38 C -4 -44 16 -40 20 -26 C 6 -22 -12 -24 -26 -32 Z" fill={henWing} stroke={LINE} strokeWidth={2.6} />

        {/* Seamless S-curved neck & head */}
        <g transform={`translate(24 -42) rotate(${head2})`}>
          <path d="M -8 9 C -8 -12 -2 -26 6 -28 C 14 -26 14 -8 10 9 Z" fill={henDuck} />
          <path d="M -8 4 C -8 -12 -2 -25 6 -28 M 12 -22 C 14 -12 13 -2 10 5" fill="none" stroke={LINE} strokeWidth={3.2} strokeLinecap="round" />
          <ellipse cx={8} cy={-26} rx={12} ry={10} fill={henDuck} stroke={LINE} strokeWidth={3.2} />
          <path d="M 18 -28 C 28 -28 36 -25 36 -21 C 36 -17 26 -17 17 -19 Z" fill={bill} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx={25} cy={-24} r={1.2} fill={LINE} />
          <circle cx={11} cy={-28} r={2.6} fill={LINE} />
          <circle cx={11.8} cy={-28.8} r={0.9} fill="#fff" />
        </g>
      </g>

      {/* B. LEAD DRAKE (Vịt trống đầu xanh cổ khoang trắng, x = +46) */}
      <g transform={`translate(46 ${bob1})`}>
        <ellipse cx={-2} cy={3 - bob1} rx={40} ry={8} fill="#000" opacity={0.25} />
        <path d="M -8 -17 L -10 -1 L -20 2 L -2 2 Z" fill={foot} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M 10 -17 L 12 -1 L 4 2 L 24 2 Z" fill={foot} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />

        <path
          d="M -42 -38 C -38 -20 -16 -14 14 -14 C 34 -14 42 -28 36 -44 C 24 -52 -16 -50 -42 -38 Z"
          fill={drakeBody}
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path d="M 10 -46 C 24 -48 38 -38 35 -24 C 28 -16 18 -16 12 -24 C 8 -32 8 -40 10 -46 Z" fill={drakeChest} />
        <path d="M -40 -38 C -52 -42 -56 -54 -44 -54 C -46 -46 -38 -46 -32 -44 Z" fill="#293038" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M -24 -40 C -4 -46 14 -42 18 -27 C 4 -22 -14 -24 -28 -34 Z" fill={drakeWing} stroke={LINE} strokeWidth={2.8} />

        {/* Emerald-green head & crisp white collar ring */}
        <g transform={`translate(26 -44) rotate(${head1})`}>
          <path d="M -9 8 C -9 -14 -2 -28 7 -30 C 16 -28 16 -10 11 8 Z" fill={greenHead} />
          <path d="M -9 4 C -9 -14 -2 -27 7 -30 M 14 -24 C 16 -14 14 -2 11 5" fill="none" stroke={LINE} strokeWidth={3.4} strokeLinecap="round" />
          <path d="M -8 2 Q 2 6 12 2" fill="none" stroke="#f8f6f0" strokeWidth={4.5} strokeLinecap="round" />
          <ellipse cx={9} cy={-28} rx={13} ry={10.5} fill={greenHead} stroke={LINE} strokeWidth={3.4} />
          <path d="M 1 -34 Q 9 -36 15 -32" fill="none" stroke="#3aa87d" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
          <path d="M 19 -30 C 30 -30 39 -26 39 -22 C 39 -18 28 -18 18 -20 Z" fill={bill} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
          <circle cx={27} cy={-25.5} r={1.3} fill={LINE} />
          <circle cx={12} cy={-30} r={2.8} fill={LINE} />
          <circle cx={12.8} cy={-30.8} r={0.9} fill="#fff" />
        </g>
      </g>
    </g>
  );
};

/**
 * Render an animal prop positioned cleanly on the stage flanks (never colliding with central Stickmen x=640..1280
 * or with other animals in the same scene). Large livestock are automatically suppressed indoors.
 */
export const AnimalProp: React.FC<{kind: AnimalKind; spec: DrawnSpec; frame: number}> = ({kind, spec, frame}) => {
  const indoor = INDOOR_SETS.has(spec.set);
  // Large livestock / poultry never spawn inside a bedroom/room; dogs and cats can appear both indoors & outdoors!
  if (indoor && kind !== "dog" && kind !== "cat") return null;

  const night = spec.time === "night";
  const mirrorLayout = (spec.seed & 1) === 1;

  // Harmonized 1:1 proportions with the real 16:9 long-story adult Stickman (scale = 1.75 ⇒ 416 px tall, waist ~195 px, knee ~105 px).
  // Distinct non-overlapping flank slots keep the entire central cast zone (x = 640..1280) 100% clear!
  const SLOTS: Record<AnimalKind, {x: number; y: number; faceRight: boolean; scale: number}> = {
    buffalo: {x: 265, y: BASE + 74, faceRight: true, scale: 1.44}, // ~280px tall (chest/shoulder height of adult)
    cow: {x: 1655, y: BASE + 76, faceRight: false, scale: 1.38}, // ~265px tall (Vietnamese bò vàng)
    pig: {x: 495, y: BASE + 138, faceRight: true, scale: 1.24}, // ~134px tall (knee-to-mid-thigh height)
    dog: {x: indoor ? 1555 : 1460, y: BASE + 114, faceRight: false, scale: 1.24}, // ~168px tall (mid-thigh height)
    cat: {x: indoor ? 310 : 225, y: BASE + 124, faceRight: true, scale: 1.18}, // ~134px seated ear height
    chicken: {x: 1690, y: BASE + 132, faceRight: false, scale: 1.18}, // ~113px rooster comb height
    duck: {x: 445, y: BASE + 142, faceRight: true, scale: 1.16}, // ~100px drake head height
  };

  const base = SLOTS[kind];
  const extraShift = kind === "duck" && spec.props?.includes("pig") ? -175 : 0;
  const rawX = base.x + extraShift;
  const x = mirrorLayout ? 1920 - rawX : rawX;
  const faceRight = mirrorLayout ? !base.faceRight : base.faceRight;
  const s = base.scale;

  const drawProps: AnimalDrawProps = {frame, night, seed: spec.seed};
  const art =
    kind === "pig" ? (
      <PigArt {...drawProps} />
    ) : kind === "cow" ? (
      <CowArt {...drawProps} />
    ) : kind === "buffalo" ? (
      <BuffaloArt {...drawProps} />
    ) : kind === "dog" ? (
      <DogArt {...drawProps} />
    ) : kind === "cat" ? (
      <CatArt {...drawProps} />
    ) : kind === "chicken" ? (
      <ChickenFlockArt {...drawProps} />
    ) : (
      <DuckPairArt {...drawProps} />
    );

  return <g transform={`translate(${x} ${base.y}) scale(${faceRight ? s : -s} ${s})`}>{art}</g>;
};
