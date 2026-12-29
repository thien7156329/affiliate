/**
 * Extra hair styles for the story body (head-local coordinates: head centre at 0,0, radius 42, the face side is +x
 * in profile, the back of the head is −x). Each style has a part drawn BEHIND the head circle (long hair, buns,
 * tails peeking out) and a part drawn ON the head (cap, fringe), plus a seen-from-behind version.
 */
import React from "react";

export type ExtraHair =
  | "pigtails" // two ponytails tied on both sides of the head (young woman / girl)
  | "bun_top" // hair pulled up into a high bun
  | "bun_low" // hair combed back into a low bun at the nape (old-times / mature woman)
  | "ponytail"
  | "braid" // one long braid down the back
  | "long" // long hair, side-swept fringe, ends flicking outward
  | "short_crop" // neat short hair with a side parting (man)
  | "topknot" // old-times man's knot on the crown
  | "bald"
  // children
  | "ba_chom" // đầu ba chỏm: shaved head with three little tufts (old-times boy)
  | "trai_dao" // chỏm trái đào: shaved head, one peach-shaped tuft at the front (little boy)
  | "mai_ngo" // bob to the jaw with straight blunt bangs (little girl)
  | "space_buns" // two small buns on top (little girl)
  | "top_tuft" // little fountain tuft tied on top with a bow (little girl)
  | "wavy_lob" // shoulder-length, big side-swept fringe, ends flicking out at the shoulders (young woman)
  | "tousled" // soft messy short hair with locks over the forehead (little / young boy)
  | "headband_tail" // headband + ponytail at the back (little girl)
  // middle-aged women (Dì / Cô / Mợ / Thím / Mẹ / Má)
  | "curl_bob" // voluminous classic permed chin-length bob (tóc uốn phồng ngang cằm trung niên)
  | "chignon_clip" // neat swept-back twist held with a claw hair clip (búi kẹp càng cua trung niên)
  | "parted_shoulder" // mature neat side-parted collarbone hair tucked cleanly behind ear
  // middle-aged men (Chú / Bác / Bố / Ba / Cậu)
  | "slick_part" // classic 7/3 slicked side-parted hair with exposed forehead & subtle temple silver
  | "receding_neat" // mature high-forehead hairline with neat trimmed crown & subtle temple grey
  | "buzz_cut" // crisp close-cropped uncle / farmer / cadre buzz cut (đầu đinh / húi cua)
  // young adults / teens (Thanh niên nam & nữ)
  | "wolf_bob" // airy feathered layered shoulder bob with wispy curtain bangs (nữ trẻ)
  | "half_up" // long hair tied half-up with a cloth ribbon bow (nữ trẻ)
  | "comma_hair" // trendy inward-curling parted comma bangs (nam thanh niên)
  | "undercut_quiff"; // tapered sides with stylish swept-up front quiff (nam thanh niên)

export const EXTRA_HAIR: ExtraHair[] = [
  "pigtails",
  "bun_top",
  "bun_low",
  "ponytail",
  "braid",
  "long",
  "short_crop",
  "topknot",
  "bald",
  "ba_chom",
  "trai_dao",
  "mai_ngo",
  "space_buns",
  "top_tuft",
  "wavy_lob",
  "tousled",
  "headband_tail",
  "curl_bob",
  "chignon_clip",
  "parted_shoulder",
  "slick_part",
  "receding_neat",
  "buzz_cut",
  "wolf_bob",
  "half_up",
  "comma_hair",
  "undercut_quiff",
];
export const isExtraHair = (h: string): h is ExtraHair => (EXTRA_HAIR as string[]).includes(h);

type Ctx = {c: string; line: string; strand: string; side: boolean; hatOn: boolean; mature?: boolean};

/** hair colour set: warm storybook tones matching `#241A16` ink — young women warm espresso, middle-aged richer deep chestnut/charcoal, men soft ink-black, elders luminous warm silver */
export const hairColours = (grey: boolean, female: boolean, mature = false) => {
  const c = grey
    ? female
      ? "#EBE6DC"
      : "#DFDAD0"
    : mature
      ? female
        ? "#261A15"
        : "#211C1B"
      : female
        ? "#2E1F18"
        : "#1E1918";
  return {
    c,
    line: grey ? "#4A4139" : "#241A16",
    strand: grey ? "#BCB3A4" : mature ? "#5C514B" : female ? "#543C30" : "#3E3633",
    mature,
  };
};

const cap = (x: Ctx, d: string) => <path d={d} fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />;
// Glossy arched storybook crown highlight ribbon + delicate cheek-framing wisps (inspired by chibi/storybook sheets!)
const sheen = (x: Ctx, y = -35) => (
  <path
    d={`M -22 ${(y + 4).toFixed(1)} Q -6 ${(y - 4).toFixed(1)} 10 ${(y - 2).toFixed(1)} M 16 ${y.toFixed(1)} Q 25 ${(y + 3).toFixed(1)} 30 ${(y + 9).toFixed(1)}`}
    fill="none"
    stroke="#FFF6EA"
    strokeWidth={2.4}
    strokeLinecap="round"
    opacity={x.c === "#EBE6DC" || x.c === "#DFDAD0" ? 0.38 : 0.22}
  />
);
const cheekWisps = (x: Ctx) => (
  <g>
    <path d="M -41 -6 C -46 6, -42 18, -36 25 C -38 15, -38 5, -36 -5 Z" fill={x.c} stroke={x.line} strokeWidth={2} strokeLinejoin="round" />
    <path d="M 41 -6 C 46 6, 42 18, 36 25 C 38 15, 38 5, 36 -5 Z" fill={x.c} stroke={x.line} strokeWidth={2} strokeLinejoin="round" />
  </g>
);
// a sleek, naturally parted cap hugging the head contour cleanly (not overly tall/puffy!)
const BACK_CAP = "M -42.5 2 C -45 -40, -22 -46.5, 1 -46.5 C 24 -46.5, 45 -38, 42.5 -3 Q 34 -21, 12 -26.5 Q 3 -22, -5 -27.5 Q -29 -23.5, -42.5 2 Z";
// Layered fluffy storybook front bangs (parted softly with tapered locks — warm & expressive!)
const FLUFFY_BANGS = "M -42.5 0 C -46 -44, -22 -50, 0 -50 C 24 -50, 46 -42, 42.5 -2 Q 37 -18, 28 -23 L 22 -14 Q 16 -24, 6 -27 L 0 -17 Q -6 -25, -14 -27 L -21 -15 Q -32 -20, -42.5 0 Z";

/** Front / profile view: [behind the head, on the head]. */
export const hairFront = (style: ExtraHair, x: Ctx): [React.ReactNode, React.ReactNode] => {
  switch (style) {
    case "pigtails": {
      // Fluffy storybook twin-tails tied with cute ribbons + layered bangs & cheek wisps (Image 8 Row 3 Col 2)
      const tail = (sd: number) => (
        <g key={sd}>
          <path d={`M ${sd * 36} -22 C ${sd * 68} -16, ${sd * 68} 22, ${sd * 52} 50 Q ${sd * 44} 58 ${sd * 40} 48 C ${sd * 48} 24, ${sd * 48} -2, ${sd * 32} -12 Z`} fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />
          <path d={`M ${sd * 48} -8 C ${sd * 58} 10, ${sd * 56} 28, ${sd * 47} 44`} fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
          {/* Cute ribbon bow */}
          <path d={`M ${sd * 38} -18 L ${sd * 49} -26 L ${sd * 47} -14 Z M ${sd * 38} -18 L ${sd * 29} -26 L ${sd * 31} -14 Z`} fill="#D94854" stroke={x.line} strokeWidth={1.5} strokeLinejoin="round" />
          <circle cx={sd * 39} cy={-18} r={3.6} fill="#F47280" stroke={x.line} strokeWidth={1.4} />
        </g>
      );
      return [
        <g key="b">{tail(-1)}{tail(1)}</g>,
        <g key="t">
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -37)}
        </g>,
      ];
    }
    case "bun_top":
      // High messy-chic bun with decorative wooden hairpin & cheek-framing wisps (Image 6 right & Image 9 center!)
      return [
        null,
        <g key="t">
          {!x.hatOn && (
            <g>
              <path d="M -22 -48 L 22 -58" stroke="#6E442A" strokeWidth={3.2} strokeLinecap="round" />
              <circle cx={24} cy={-58.5} r={3.2} fill="#C97B4B" stroke={x.line} strokeWidth={1.4} />
              <ellipse cx={0} cy={-53} rx={17} ry={14.5} fill={x.c} stroke={x.line} strokeWidth={2.5} />
              <path d="M -10 -56 Q 0 -62 10 -55 M -8 -48 Q 0 -45 9 -49" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
            </g>
          )}
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -36)}
        </g>,
      ];
    case "bun_low":
      return [
        x.side ? (
          <g key="b">
            {/* Subtle wooden hairpin (trâm cài gỗ mộc Việt Nam) tucked diagonally through grandma's bun */}
            <path d="M -52 -6 L -30 28" stroke="#5C3824" strokeWidth={3.4} strokeLinecap="round" />
            <circle cx={-53} cy={-7} r={3.4} fill="#8C5230" stroke="#241A16" strokeWidth={1.6} />
            {/* Sculpted coiled low chignon bun (búi tóc củ tỏi sau gáy) */}
            <ellipse cx={-42} cy={12} rx={15} ry={16.5} fill={x.c} stroke={x.line} strokeWidth={2.6} />
            <path d="M -51 6 Q -42 2 -34 10 M -49 16 Q -40 13 -33 20" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
            {/* Neat dark cloth hair-tie collar */}
            <path d="M -33 1 Q -29 12 -33 23" fill="none" stroke="#3D2B22" strokeWidth={3.6} strokeLinecap="round" />
          </g>
        ) : null,
        <g key="t">
          {cap(x, BACK_CAP)}
          {/* Delicate combed silver hair strands & soft crown sheen sweeping toward the nape */}
          <path d="M -28 -32 Q -10 -40 14 -38" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.34} />
          <path d="M -32 -20 Q -12 -32 16 -32 M -37 -8 Q -21 -22 -6 -26 M 24 -34 Q 33 -25 37 -12" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
        </g>,
      ];
    case "ponytail":
      return [
        <g key="b">
          <path d="M -32 -30 C -64 -26, -68 14, -52 52 Q -44 60 -39 48 C -48 20, -44 -6, -26 -18 Z" fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M -46 -12 C -56 8, -54 28, -46 44" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
        </g>,
        <g key="t">
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -37)}
          <path d="M -37 -26 L -47 -32 L -45 -21 Z" fill="#C9414B" stroke={x.line} strokeWidth={1.4} strokeLinejoin="round" />
          <circle cx={-38} cy={-26} r={4.6} fill="#E0525E" stroke={x.line} strokeWidth={1.5} />
        </g>,
      ];
    case "braid":
      // Thick glossy woven storybook braid + fluffy parted bangs & face-framing wisps (Image 7!)
      return [
        <g key="b">
          {/* Soft loose back-hair cushion behind shoulders */}
          <path d="M -44 -8 C -50 14, -52 38, -46 58 Q -38 62 -32 52 C -34 32, -34 10, -34 -6 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} opacity={0.85} />
          {/* Interlocking woven braid plaits */}
          {[0, 1, 2, 3, 4].map((i) => {
            const bx = -40 - i * 1.4;
            const by = 4 + i * 14.5;
            const r = 9.5 - i * 0.65;
            return (
              <g key={i}>
                <ellipse cx={bx} cy={by} rx={r} ry={8.8} fill={x.c} stroke={x.line} strokeWidth={2.3} />
                <path d={`M ${bx - r * 0.55} ${by - 3.5} Q ${bx} ${by + 2.5} ${bx + r * 0.55} ${by - 1.5}`} fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
              </g>
            );
          })}
          {/* Soft flared braid tassel + ribbon tie */}
          <path d="M -48 74 C -54 84, -46 92, -42 86 C -41 80, -44 76, -48 74 Z" fill={x.c} stroke={x.line} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={-47} cy={74} r={4.2} fill="#C9414B" stroke={x.line} strokeWidth={1.4} />
        </g>,
        <g key="t">
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -37)}
        </g>,
      ];
    case "long":
      // Flowing glossy long storybook hair with feathered ends, soft side-swept bangs & crown sheen (Image 8 Row 4 Col 4!)
      return [
        <g key="b">
          <path d="M -44 -20 C -55 10, -52 40, -62 64 C -53 69, -45 62, -40 69 C -35 65, -28 71, -18 73 L 18 73 C 28 71, 35 65, 40 69 C 45 62, 53 69, 62 64 C 52 40, 55 10, 44 -20 Q 0 -64 -44 -20 Z" fill={x.c} stroke={x.line} strokeWidth={2.9} strokeLinejoin="round" />
          <path d="M -48 16 Q -50 40 -52 58 M 48 16 Q 50 40 52 58" fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
        </g>,
        <g key="t">
          {cap(x, "M -44 6 C -49 -40, -28 -52, -8 -51 C 20 -53, 47 -38, 44 6 Q 41 -10 32 -16 L 26 -10 Q 16 -20, 4 -26 L -4 -17 Q -10 -28, -16 -36 C -24 -22, -35 -12, -44 6 Z")}
          <path d="M -6 -43 C 8 -34, 22 -24, 34 -18" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
          {sheen(x, -38)}
        </g>,
      ];
    case "short_crop":
      // Handsome layered storybook short hair with textured front bangs & neat sideburns (Image 6 left & Image 8 Row 1 Col 5!)
      return [
        null,
        <g key="t">
          {cap(x, "M -42 -2 C -46 -42, -24 -51, 0 -51 C 24 -51, 46 -40, 42 -4 L 38 -15 L 31 -12 Q 25 -22, 16 -26 L 11 -16 Q 4 -25, -4 -27 L -12 -16 Q -20 -25, -26 -24 L -32 -14 Q -38 -14, -42 -2 Z")}
          <path d="M -16 -30 Q -12 -39 -6 -43 M 12 -30 Q 17 -38 23 -40" fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
          {sheen(x, -38)}
        </g>,
      ];
    case "topknot":
      return [
        null,
        <g key="t">
          {!x.hatOn && <circle cx={-4} cy={-52} r={11} fill={x.c} stroke={x.line} strokeWidth={2.4} />}
          {cap(x, BACK_CAP)}
          {!x.hatOn && <path d="M -14 -46 Q -4 -42 6 -46" fill="none" stroke="#8B5E3C" strokeWidth={3} strokeLinecap="round" />}
        </g>,
      ];
    case "ba_chom": {
      // shaved scalp (a faint shade) + three curly tufts: one on the crown, one above each ear
      const tuft = (cx: number, cy: number, rot: number) => (
        <path key={`${cx}`} transform={`translate(${cx} ${cy}) rotate(${rot})`} d="M -7 6 C -12 -4, -8 -16, 2 -20 C -2 -12, 8 -10, 7 0 C 6 6, -2 9, -7 6 Z" fill={x.c} stroke={x.line} strokeWidth={2} strokeLinejoin="round" />
      );
      return [
        null,
        <g key="t">
          {tuft(0, -44, 0)}
          <g transform="translate(-33 -22) scale(0.7)">{tuft(0, 0, -120)}</g>
          <g transform="translate(33 -22) scale(0.7)">{tuft(0, 0, 120)}</g>
        </g>,
      ];
    }
    case "trai_dao":
      // shaved scalp + one peach-shaped tuft at the front of the crown
      return [
        null,
        <g key="t">
          <path d="M -14 -37 C -10 -49, 16 -52, 26 -40 C 18 -33, 4 -31, -14 -37 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} strokeLinejoin="round" />
        </g>,
      ];
    case "mai_ngo":
      // Fluffy storybook bob with airy feathered bangs, cute inward cheek-curls & crown sheen (Image 9 & Image 10 Poppy!)
      return [
        <path key="b" d="M -46 -12 C -53 6, -52 24, -44 32 Q -38 34 -34 29 L 34 29 Q 38 34 44 32 C 52 24, 53 6, 46 -12 Q 0 -56 -46 -12 Z" fill={x.c} stroke={x.line} strokeWidth={2.8} strokeLinejoin="round" />,
        <g key="t">
          {cap(x, "M -44 6 C -50 -46, 46 -50, 44 6 L 39 8 L 36 -14 L 28 -18 L 22 -12 L 12 -19 L 4 -12 L -5 -19 L -14 -12 L -24 -18 L -34 -14 L -39 8 Z")}
          <path d="M -22 -18 L -22 -28 M -6 -19 L -6 -30 M 10 -19 L 10 -30 M 24 -18 L 24 -28" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
          {sheen(x, -34)}
        </g>,
      ];
    case "space_buns":
      return [
        null,
        <g key="t">
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <circle cx={sd * 26} cy={-46} r={12.5} fill={x.c} stroke={x.line} strokeWidth={2.4} />
              <path d={`M ${sd * 20} -48 Q ${sd * 26} -53 ${sd * 32} -47`} fill="none" stroke={x.strand} strokeWidth={1.6} strokeLinecap="round" />
              <rect x={sd * 26 - 6.5} y={-37} width={13} height={4.2} rx={2} fill="#E11D48" stroke={x.line} strokeWidth={1.2} />
            </g>
          ))}
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -36)}
        </g>,
      ];
    case "top_tuft":
      return [
        null,
        <g key="t">
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -36)}
          {/* little fountain of hair sprouting from a bow on the crown */}
          <path d="M 0 -47 C -14 -55, -18 -65, -10 -69 C -6 -61, -2 -57, 0 -51 C 2 -57, 6 -63, 12 -69 C 18 -63, 14 -55, 0 -47 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M -9 -49 L -1 -45 L -9 -41 Z M 9 -49 L 1 -45 L 9 -41 Z" fill="#E11D48" stroke={x.line} strokeWidth={1.4} strokeLinejoin="round" />
        </g>,
      ];
    case "wavy_lob":
      // Layered wavy shoulder-length storybook hair (Poppy / young woman — Image 8 Row 2 Col 4 & Image 10!)
      return [
        <g key="b">
          <path d="M -46 -14 C -57 6, -54 28, -60 46 C -51 52, -43 44, -37 50 C -32 46, -28 46, -22 46 L 22 46 C 28 46, 32 46, 37 50 C 43 44, 51 52, 60 46 C 54 28, 57 6, 46 -14 Q 0 -60 -46 -14 Z" fill={x.c} stroke={x.line} strokeWidth={2.8} strokeLinejoin="round" />
          <path d="M -50 12 Q -52 28 -48 40 M 50 12 Q 52 28 48 40" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
        </g>,
        <g key="t">
          {cap(x, "M 44 6 C 49 -38, 28 -52, 8 -51 C -20 -53, -48 -38, -44 6 Q -41 -12 -32 -18 L -24 -14 Q -14 -24, -2 -29 L 6 -20 Q 12 -30, 18 -37 C 26 -24, 36 -12, 44 6 Z")}
          <path d="M 4 -44 C -10 -35, -22 -26, -34 -20" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
          {sheen(x, -38)}
        </g>,
      ];
    case "tousled":
      // Clean soft storybook boy/young-man hair with smooth crown & wispy forehead locks (no lumpy crown spikes)
      return [
        null,
        <g key="t">
          {cap(x, "M -43 -2 C -47 -40, -25 -52, 0 -52 C 25 -52, 47 -40, 43 -2 L 38 -14 L 31 -9 L 25 -22 L 16 -14 L 9 -25 L 0 -15 L -9 -26 L -17 -15 L -25 -24 L -31 -13 L -38 -16 Z")}
          {sheen(x, -39)}
        </g>,
      ];
    case "headband_tail":
      return [
        <g key="b">
          <path d="M -36 2 C -60 4, -66 26, -56 42 Q -50 38 -46 32 C -50 22, -46 12, -32 10 Z" fill={x.c} stroke={x.line} strokeWidth={2.4} strokeLinejoin="round" />
          <circle cx={-38} cy={6} r={5} fill="#F472B6" stroke={x.line} strokeWidth={1.6} />
        </g>,
        <g key="t">
          {cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}
          <path d="M -40 -18 Q 0 -54 40 -18" fill="none" stroke="#F472B6" strokeWidth={6} strokeLinecap="round" />
        </g>,
      ];
    case "curl_bob":
      // Classic Vietnamese middle-aged permed chin-length bob (tóc uốn phồng ngang cằm — Dì / Cô / Mẹ!)
      return [
        <g key="b">
          <path
            d="M -45 -12 C -56 2, -57 22, -48 34 C -42 39, -35 36, -30 33 L 30 33 C 35 36, 42 39, 48 34 C 57 22, 56 2, 45 -12 Q 0 -54 -45 -12 Z"
            fill={x.c}
            stroke={x.line}
            strokeWidth={2.7}
            strokeLinejoin="round"
          />
          <path
            d="M -49 10 C -54 17, -50 26, -42 29 M -46 2 C -50 8, -48 16, -42 20 M 49 10 C 54 17, 50 26, 42 29"
            fill="none"
            stroke={x.strand}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </g>,
        <g key="t">
          {cap(
            x,
            "M -44 4 C -50 -36, -26 -50, 2 -50 C 28 -50, 49 -36, 44 2 C 40 -14, 28 -25, 10 -27 C -4 -28, -16 -34, -22 -24 C -30 -18, -39 -10, -44 4 Z",
          )}
          <path d="M -20 -34 C -4 -40, 16 -36, 30 -24" fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
          {x.mature && (
            <path d="M -39 -8 Q -32 -16 -24 -20" fill="none" stroke="#B7AEA2" strokeWidth={1.6} strokeLinecap="round" opacity={0.78} />
          )}
          {sheen(x, -38)}
        </g>,
      ];
    case "chignon_clip":
      // Mature Vietnamese woman's neat swept twist held by a tortoiseshell claw hair clip (búi kẹp càng cua — Dì / Thím / Mợ!)
      return [
        x.side ? (
          <g key="b">
            {/* Soft twisted low chignon at nape */}
            <ellipse cx={-42} cy={6} rx={12.5} ry={17} fill={x.c} stroke={x.line} strokeWidth={2.5} />
            <path d="M -48 -2 Q -41 4 -44 15 M -42 -6 Q -36 3 -39 14" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
            {/* Iconic amber/tortoiseshell claw hair clip (kẹp càng cua) */}
            <path
              d="M -36 -9 C -46 -11, -51 -2, -50 9 C -49 18, -42 22, -35 18 C -32 10, -32 -1, -36 -9 Z"
              fill="#A65529"
              stroke={x.line}
              strokeWidth={2.0}
              strokeLinejoin="round"
            />
            <path d="M -47 0 L -38 -1 M -48 6 L -38 5 M -47 12 L -38 11" stroke="#E5B77B" strokeWidth={1.5} strokeLinecap="round" />
          </g>
        ) : (
          <g key="b">
            <path d="M -42 2 C -48 10, -46 20, -38 22 L 38 22 C 46 20, 48 10, 42 2 Z" fill={x.c} stroke={x.line} strokeWidth={2.3} />
          </g>
        ),
        <g key="t">
          {cap(
            x,
            "M -43 2 C -46 -38, -22 -47, 2 -47 C 26 -47, 46 -37, 43 -2 Q 35 -21, 14 -27 Q 4 -24, -6 -29 Q -28 -25, -43 2 Z",
          )}
          <path d="M -28 -24 Q -8 -34 18 -31 M -35 -10 Q -18 -23 2 -26" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
          {x.mature && (
            <path d="M -37 -4 Q -29 -14 -18 -20" fill="none" stroke="#BDB4A8" strokeWidth={1.55} strokeLinecap="round" opacity={0.74} />
          )}
          {sheen(x, -35)}
        </g>,
      ];
    case "parted_shoulder":
      // Mature composed side-parted collarbone hair tucked neatly behind ear (Mẹ / Cô / Chị lớn trung niên)
      return [
        <g key="b">
          <path
            d="M -44 -14 C -52 8, -50 32, -44 50 Q -34 55 -24 51 L 24 51 Q 34 55 44 50 C 50 32, 52 8, 44 -14 Q 0 -56 -44 -14 Z"
            fill={x.c}
            stroke={x.line}
            strokeWidth={2.7}
            strokeLinejoin="round"
          />
          <path d="M -45 14 Q -46 32 -42 46 M 45 14 Q 46 32 42 46" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
        </g>,
        <g key="t">
          {cap(
            x,
            "M -43 4 C -47 -38, -24 -49, 4 -49 C 28 -49, 47 -37, 43 4 Q 37 -14, 20 -24 C 10 -29, 2 -35, -6 -28 C -18 -20, -34 -12, -43 4 Z",
          )}
          <path d="M -4 -38 C 12 -32, 26 -22, 36 -10" fill="none" stroke={x.strand} strokeWidth={1.85} strokeLinecap="round" />
          {sheen(x, -37)}
        </g>,
      ];
    case "slick_part":
      // Classic Vietnamese middle-aged man's lush 7/3 combed side-part hair (Chú / Bác / Bố — ngôi 7/3 chải bồng gọn gàng, điểm bạc mai!)
      return [
        null,
        <g key="t">
          {cap(
            x,
            "M -43 0 C -47 -39, -24 -51, 4 -51 C 28 -51, 46 -38, 43 -4 Q 37 -20, 22 -24 C 8 -27, -4 -26, -15 -23 L -19 -33 Q -30 -24, -37 -14 L -43 0 Z",
          )}
          <path d="M -16 -34 C 2 -42, 22 -38, 35 -24 M -14 -27 C 4 -33, 20 -31, 33 -19" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
          {/* Tasteful silver temple wisp for middle-aged uncle/dad */}
          <path d="M -41 -5 Q -36 -13 -30 -16 M 40 -10 Q 36 -17 32 -20" fill="none" stroke="#C4BCB0" strokeWidth={1.9} strokeLinecap="round" opacity={0.84} />
          {sheen(x, -40)}
        </g>,
      ];
    case "receding_neat":
      // Mature 45–55 man's slightly high-forehead M-hairline with full neat crown (Chú / Bác trung niên — phân biệt rõ với cụ ông hói!)
      return [
        null,
        <g key="t">
          {cap(
            x,
            "M -42 0 C -45 -32, -28 -46, 0 -46 C 28 -46, 44 -32, 41 -5 Q 37 -20, 30 -23 C 27 -31, 18 -37, 8 -34 C 0 -32, -8 -34, -16 -36 C -26 -32, -33 -22, -37 -12 L -42 0 Z",
          )}
          <path d="M -18 -36 Q 0 -42 18 -36" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
          <path d="M -40 -6 Q -35 -14 -31 -18 M 39 -10 Q 36 -16 33 -19" fill="none" stroke="#C4BCB0" strokeWidth={2.0} strokeLinecap="round" opacity={0.85} />
        </g>,
      ];
    case "buzz_cut":
      // Crisp close-cropped rural/cadre uncle buzz cut (tóc húi cua / đầu đinh gọn — Chú / Bác nông dân, thợ, cán bộ!)
      return [
        null,
        <g key="t">
          {cap(
            x,
            "M -41 -6 C -43 -36, -22 -45, 0 -45 C 22 -45, 43 -36, 41 -6 Q 35 -23, 20 -28 Q 0 -32, -20 -28 Q -35 -23, -41 -6 Z",
          )}
          {/* Subtle cropped texture strokes */}
          <path
            d="M -22 -34 l 3 -3 M -8 -38 l 2 -3.5 M 8 -38 l -2 -3.5 M 22 -34 l -3 -3 M -32 -22 l 3 -2 M 32 -22 l -3 -2"
            fill="none"
            stroke={x.strand}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>,
      ];
    case "wolf_bob":
      // Trendy airy layered shoulder bob with wispy curtain bangs (Thanh niên nữ / Chị / Em gái trẻ trung!)
      return [
        <g key="b">
          <path
            d="M -45 -12 C -54 6, -54 26, -58 42 C -50 46, -42 38, -36 44 C -28 40, -22 42, -16 42 L 16 42 C 22 42, 28 40, 36 44 C 42 38, 50 46, 58 42 C 54 26, 54 6, 45 -12 Q 0 -58 -45 -12 Z"
            fill={x.c}
            stroke={x.line}
            strokeWidth={2.7}
            strokeLinejoin="round"
          />
          <path d="M -48 14 C -52 24, -52 32, -54 38 M 48 14 C 52 24, 52 32, 54 38" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
        </g>,
        <g key="t">
          {cheekWisps(x)}
          {cap(
            x,
            "M -44 4 C -48 -42, -24 -51, 0 -51 C 24 -51, 48 -42, 44 4 Q 38 -12, 28 -18 L 22 -10 Q 12 -22, 2 -30 C -4 -22, -12 -18, -20 -10 L -26 -19 Q -36 -14, -44 4 Z",
          )}
          {sheen(x, -38)}
        </g>,
      ];
    case "half_up":
      // Youthful long flowing hair tied half-up with a cloth ribbon bow (Thiếu nữ / Cháu gái / Bạn trẻ!)
      return [
        <g key="b">
          {/* Flowing lower long hair */}
          <path
            d="M -44 -18 C -54 10, -52 38, -58 64 C -48 68, -40 62, -32 68 L 32 68 C 40 62, 48 68, 58 64 C 52 38, 54 10, 44 -18 Q 0 -60 -44 -18 Z"
            fill={x.c}
            stroke={x.line}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          {/* Cascading half-up back tail + cute ribbon bow (side view) */}
          {x.side && (
            <g>
              <path d="M -32 -22 C -58 -16, -64 12, -54 38 Q -47 42 -43 32 C -48 12, -44 -4, -28 -14 Z" fill={x.c} stroke={x.line} strokeWidth={2.4} strokeLinejoin="round" />
              <path d="M -37 -20 L -48 -28 L -46 -15 Z M -37 -20 L -28 -28 L -30 -15 Z" fill="#2A9D8F" stroke={x.line} strokeWidth={1.4} strokeLinejoin="round" />
              <circle cx={-37} cy={-20} r={3.8} fill="#4CC3B4" stroke={x.line} strokeWidth={1.4} />
            </g>
          )}
        </g>,
        <g key="t">
          {cheekWisps(x)}
          {cap(x, FLUFFY_BANGS)}
          {sheen(x, -37)}
        </g>,
      ];
    case "comma_hair":
      // Trendy Vietnamese young man's parted comma bangs (Tóc mái dấu phẩy — Anh / Em trai / Sinh viên!)
      return [
        null,
        <g key="t">
          {cap(
            x,
            "M -43 -2 C -48 -42, -24 -53, 0 -53 C 26 -53, 48 -42, 43 -4 L 38 -15 C 32 -25, 22 -27, 14 -16 C 17 -26, 12 -34, 4 -34 C -4 -34, -12 -24, -16 -14 C -22 -24, -30 -24, -36 -14 L -43 -2 Z",
          )}
          <path d="M 4 -36 C 14 -34, 24 -28, 30 -18 M -4 -36 C -16 -34, -26 -26, -32 -16" fill="none" stroke={x.strand} strokeWidth={1.85} strokeLinecap="round" />
          {sheen(x, -40)}
        </g>,
      ];
    case "undercut_quiff":
      // Energetic modern young man's tapered undercut with swept-up front quiff (Nam thanh niên năng động!)
      return [
        null,
        <g key="t">
          {cap(
            x,
            "M -41 -6 C -44 -34, -30 -48, -10 -52 C 6 -56, 28 -55, 38 -42 C 45 -33, 44 -20, 41 -8 Q 35 -20, 26 -24 C 14 -27, -2 -26, -18 -24 L -32 -16 L -41 -6 Z",
          )}
          <path d="M -10 -44 C 6 -48, 22 -46, 33 -36 M -20 -34 C -4 -38, 14 -38, 28 -30" fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
          {sheen(x, -43)}
        </g>,
      ];
    case "bald":
      // Dignified Vietnamese elder grandpa hair: smooth balding crown with soft layered silver tufts wrapping the temples & back of head
      return [
        null,
        x.side ? (
          <g key="t">
            {/* Soft back-crown & temple silver hair framing the ear (3/4 profile facing +x) */}
            <path
              d="M -42 8 C -48 -4, -46 -22, -33 -30 C -25 -27, -23 -18, -28 -10 C -24 -6, -24 2, -29 6 C -33 10, -39 10, -42 8 Z"
              fill={x.c}
              stroke={x.line}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path d="M -41 -14 Q -34 -18 -30 -10 M -42 -2 Q -36 -4 -31 2" fill="none" stroke={x.strand} strokeWidth={1.7} strokeLinecap="round" />
            {/* Small far-temple silver wisp on +x edge */}
            <path
              d="M 41 -4 C 44 -14, 41 -23, 35 -26 C 33 -19, 34 -10, 36 -3 Z"
              fill={x.c}
              stroke={x.line}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g key="t">
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <path
                  d={`M ${sd * 42} 7 C ${sd * 48} -4, ${sd * 46} -20, ${sd * 36} -26 C ${sd * 32} -18, ${sd * 33} -6, ${sd * 34} 5 C ${sd * 37} 9, ${sd * 40} 9, ${sd * 42} 7 Z`}
                  fill={x.c}
                  stroke={x.line}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
                <path d={`M ${sd * 42} -10 Q ${sd * 38} -12 ${sd * 36} -4`} fill="none" stroke={x.strand} strokeWidth={1.6} strokeLinecap="round" />
              </g>
            ))}
          </g>
        ),
      ];
  }
};

/** Seen from behind: the whole back of the head. `toShoulder` = distance from the head centre to the shoulders. */
export const hairBack = (style: ExtraHair, x: Ctx, toShoulder: number, ears: React.ReactNode): React.ReactNode => {
  const shortNape = "M -44 4 C -47 -36, -24 -46, 0 -46 C 24 -46, 47 -36, 44 4 Q 42 22 32 30 Q 22 24 12 31 Q 0 26 -12 31 Q -22 24 -32 30 Q -42 22 -44 4 Z";
  const combed = "M -43 2 C -46 -36, -24 -46.5, 0 -46.5 C 24 -46.5, 46 -36, 43 2 Q 40 24 0 28 Q -40 24 -43 2 Z";
  const fill = (d: string) => <path d={d} fill={x.c} stroke={x.line} strokeWidth={3} strokeLinejoin="round" />;
  switch (style) {
    case "pigtails":
      return (
        <>
          {ears}
          {fill(combed)}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path d={`M ${sd * 30} -12 C ${sd * 58} -6, ${sd * 58} ${toShoulder * 0.7}, ${sd * 44} ${toShoulder + 14} Q ${sd * 38} ${toShoulder + 20} ${sd * 36} ${toShoulder + 12} C ${sd * 44} ${toShoulder * 0.6}, ${sd * 42} 4, ${sd * 26} -4 Z`} fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />
              <circle cx={sd * 34} cy={-10} r={5.5} fill="#C0392B" stroke={x.line} strokeWidth={1.6} />
            </g>
          ))}
        </>
      );
    case "bun_top":
      return <>{ears}{fill(combed)}{!x.hatOn && <circle cx={0} cy={-54} r={15} fill={x.c} stroke={x.line} strokeWidth={2.6} />}</>;
    case "bun_low":
      return (
        <>
          {ears}
          {fill(combed)}
          <path d={x.hatOn ? "M -33 -12 Q -24 14 -8 26 M -17 -14 Q -13 8 -4 20 M 0 -14 V 18 M 17 -14 Q 13 8 4 20 M 33 -12 Q 24 14 8 26" : "M -30 -24 Q -14 -4 -6 10 M 0 -46 L 0 4 M 30 -24 Q 14 -4 6 10"} fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
          {/* Wooden hairpin & sculpted coiled low bun; under a hat it sits at the nape, or bun + pin read as a face mask */}
          <g transform={x.hatOn ? "translate(0 17)" : undefined}>
            <path d="M -24 22 L 24 8" stroke="#5C3824" strokeWidth={3.6} strokeLinecap="round" />
            <circle cx={26} cy={7} r={3.5} fill="#8C5230" stroke="#241A16" strokeWidth={1.6} />
            <ellipse cx={0} cy={16} rx={17} ry={15.5} fill={x.c} stroke={x.line} strokeWidth={2.8} />
            <path d="M -10 12 Q 0 7 10 12 M -8 20 Q 0 17 8 20" fill="none" stroke={x.strand} strokeWidth={1.9} strokeLinecap="round" />
          </g>
        </>
      );
    case "ponytail":
      return (
        <>
          {ears}
          {fill(combed)}
          <path d={`M -8 -4 Q -14 ${toShoulder * 0.6} -4 ${toShoulder + 20} Q 4 ${toShoulder + 26} 8 ${toShoulder + 18} Q 14 ${toShoulder * 0.6} 8 -4 Z`} fill={x.c} stroke={x.line} strokeWidth={2.6} />
          <circle cx={0} cy={-2} r={6} fill="#C0392B" stroke={x.line} strokeWidth={1.6} />
        </>
      );
    case "braid":
      return (
        <>
          {ears}
          {fill(combed)}
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={0} cy={22 + i * 15} rx={9 - i * 0.6} ry={9} fill={x.c} stroke={x.line} strokeWidth={2.2} />
          ))}
        </>
      );
    case "long":
      return fill(`M -45 -6 C -49 -46, -26 -54, 0 -54 C 26 -54, 49 -46, 45 -6 C 46 18, 42 ${toShoulder - 4}, 54 ${toShoulder + 18} C 46 ${toShoulder + 22}, 40 ${toShoulder + 16}, 34 ${toShoulder + 22} Q 17 ${toShoulder + 16} 0 ${toShoulder + 20} Q -17 ${toShoulder + 16} -34 ${toShoulder + 22} C -40 ${toShoulder + 16}, -46 ${toShoulder + 22}, -54 ${toShoulder + 18} C -42 ${toShoulder - 4}, -46 18, -45 -6 Z`);
    case "short_crop":
      return <>{ears}{fill(shortNape)}</>;
    case "topknot":
      return <>{ears}{fill(combed)}{!x.hatOn && <circle cx={0} cy={-52} r={11} fill={x.c} stroke={x.line} strokeWidth={2.4} />}</>;
    case "ba_chom":
    case "trai_dao": {
      const tuft = (cx: number, cy: number, rot: number) => (
        <path key={`${cx}`} transform={`translate(${cx} ${cy}) rotate(${rot})`} d="M -7 6 C -12 -4, -8 -16, 2 -20 C -2 -12, 8 -10, 7 0 C 6 6, -2 9, -7 6 Z" fill={x.c} stroke={x.line} strokeWidth={2} strokeLinejoin="round" />
      );
      return (
        <>
          {ears}
          {style === "ba_chom" ? <>{tuft(0, -46, 0)}<g transform="translate(-34 -20) scale(0.7)">{tuft(0, 0, -120)}</g><g transform="translate(34 -20) scale(0.7)">{tuft(0, 0, 120)}</g></> : <path d="M -14 -37 C -10 -49, 16 -52, 26 -40 C 18 -33, 4 -31, -14 -37 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} strokeLinejoin="round" />}
        </>
      );
    }
    case "mai_ngo":
      return fill("M -47 -6 C -50 -46, -26 -54, 0 -54 C 26 -54, 50 -46, 47 -6 Q 48 20 44 30 L -44 30 Q -48 20 -47 -6 Z");
    case "space_buns":
      return (
        <>
          {ears}
          {fill(combed)}
          {[-1, 1].map((sd) => <circle key={sd} cx={sd * 26} cy={-46} r={12} fill={x.c} stroke={x.line} strokeWidth={2.4} />)}
        </>
      );
    case "top_tuft":
      return (
        <>
          {ears}
          {fill(combed)}
          <path d="M 0 -48 C -14 -56, -18 -66, -10 -70 C -6 -62, -2 -58, 0 -52 C 2 -58, 6 -64, 12 -70 C 18 -64, 14 -56, 0 -48 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} />
          <path d="M -9 -50 L -1 -46 L -9 -42 Z M 9 -50 L 1 -46 L 9 -42 Z" fill="#E11D48" stroke={x.line} strokeWidth={1.4} />
        </>
      );
    case "wavy_lob":
      return fill(`M -46 -6 C -50 -46, -26 -54, 0 -54 C 26 -54, 50 -46, 46 -6 C 48 18, 48 ${toShoulder - 6}, 58 ${toShoulder + 4} C 50 ${toShoulder + 10}, 44 ${toShoulder + 4}, 36 ${toShoulder + 8} Q 18 ${toShoulder + 2} 0 ${toShoulder + 6} Q -18 ${toShoulder + 2} -36 ${toShoulder + 8} C -44 ${toShoulder + 4}, -50 ${toShoulder + 10}, -58 ${toShoulder + 4} C -48 ${toShoulder - 6}, -48 18, -46 -6 Z`);
    case "tousled":
      return <>{ears}{fill(shortNape)}</>;
    case "headband_tail":
      return (
        <>
          {ears}
          {fill(combed)}
          <path d="M -40 -18 Q 0 -54 40 -18" fill="none" stroke="#F472B6" strokeWidth={6} strokeLinecap="round" />
          <path d={`M -7 2 Q -12 ${toShoulder * 0.5} -3 ${toShoulder} Q 4 ${toShoulder + 6} 7 ${toShoulder - 2} Q 12 ${toShoulder * 0.5} 7 2 Z`} fill={x.c} stroke={x.line} strokeWidth={2.4} />
          <circle cx={0} cy={4} r={5} fill="#F472B6" stroke={x.line} strokeWidth={1.6} />
        </>
      );
    case "curl_bob":
      return fill("M -46 -6 C -52 -44, -26 -52, 0 -52 C 26 -52, 52 -44, 46 -6 C 54 10, 54 26, 44 35 Q 24 40 0 36 Q -24 40 -44 35 C -54 26, -54 10, -46 -6 Z");
    case "chignon_clip":
      return (
        <>
          {ears}
          {fill(combed)}
          <ellipse cx={0} cy={12} rx={15} ry={14} fill={x.c} stroke={x.line} strokeWidth={2.5} />
          <rect x={-16} y={4} width={32} height={13} rx={5} fill="#A65529" stroke={x.line} strokeWidth={2.0} />
          <path d="M -10 8 L -10 14 M 0 7 L 0 15 M 10 8 L 10 14" stroke="#E5B77B" strokeWidth={1.5} strokeLinecap="round" />
        </>
      );
    case "parted_shoulder":
      return fill(`M -45 -6 C -49 -44, -24 -52, 0 -52 C 24 -52, 49 -44, 45 -6 C 48 16, 46 ${toShoulder - 4}, 42 ${toShoulder + 8} Q 0 ${toShoulder + 12} -42 ${toShoulder + 8} C -46 ${toShoulder - 4}, -48 16, -45 -6 Z`);
    case "slick_part":
    case "receding_neat":
    case "buzz_cut":
    case "comma_hair":
    case "undercut_quiff":
      return <>{ears}{fill(shortNape)}</>;
    case "wolf_bob":
      return fill(`M -46 -6 C -50 -46, -26 -54, 0 -54 C 26 -54, 50 -46, 46 -6 C 50 16, 52 ${toShoulder - 8}, 58 ${toShoulder + 2} C 48 ${toShoulder + 8}, 40 ${toShoulder + 2}, 32 ${toShoulder + 6} Q 0 ${toShoulder + 2} -32 ${toShoulder + 6} C -40 ${toShoulder + 2}, -48 ${toShoulder + 8}, -58 ${toShoulder + 2} C -52 ${toShoulder - 8}, -50 16, -46 -6 Z`);
    case "half_up":
      return (
        <>
          {fill(`M -45 -6 C -49 -46, -26 -54, 0 -54 C 26 -54, 49 -46, 45 -6 C 46 18, 44 ${toShoulder - 2}, 52 ${toShoulder + 16} Q 0 ${toShoulder + 22} -52 ${toShoulder + 16} C -44 ${toShoulder - 2}, -46 18, -45 -6 Z`)}
          <path d={`M -10 -12 Q -14 ${toShoulder * 0.45} -6 ${toShoulder + 4} Q 0 ${toShoulder + 10} 6 ${toShoulder + 4} Q 14 ${toShoulder * 0.45} 10 -12 Z`} fill={x.c} stroke={x.line} strokeWidth={2.4} />
          <path d="M -12 -14 L 0 -9 L -12 -4 Z M 12 -14 L 0 -9 L 12 -4 Z" fill="#2A9D8F" stroke={x.line} strokeWidth={1.4} strokeLinejoin="round" />
          <circle cx={0} cy={-9} r={4.2} fill="#4CC3B4" stroke={x.line} strokeWidth={1.4} />
        </>
      );
    case "bald":
      // Natural back view of balding grandpa: smooth crown on top, soft gently arched silver hair wrapping the back & nape (convex top arch, never mask-like!)
      return (
        <>
          {ears}
          <path
            d="M -42 -2 C -38 -18, -22 -24, 0 -22 C 22 -24, 38 -18, 42 -2 C 42 14, 34 29, 20 33 Q 0 36 -20 33 C -34 29, -42 14, -42 -2 Z"
            fill={x.c}
            stroke={x.line}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path
            d="M -28 -10 Q -24 10 -18 26 M -10 -14 Q -10 10 -8 29 M 10 -14 Q 10 10 8 29 M 28 -10 Q 24 10 18 26"
            fill="none"
            stroke={x.strand}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </>
      );
  }
};

const OLD_TIMES = /^ao_|royal_robe/;

/**
 * Strictly separated hair pools per age tier & gender so middle-aged aunts/uncles (Dì/Cô/Mẹ/Chú/Bác)
 * NEVER share identical hairstyles with young adults/nieces/nephews (Chị/Em/Cháu/Anh)!
 */
export const hairPoolFor = (age: string, gender: string | undefined, oldTimes: boolean): (ExtraHair | "none")[] => {
  if (age === "child") {
    return gender === "f"
      ? oldTimes
        ? ["mai_ngo", "space_buns", "top_tuft", "pigtails"]
        : ["headband_tail", "mai_ngo", "space_buns", "top_tuft", "pigtails"]
      : oldTimes
        ? ["ba_chom", "trai_dao", "tousled"]
        : ["tousled", "trai_dao", "short_crop"];
  }
  if (age === "elder") {
    return gender === "f" ? ["bun_low", "none"] : ["bald"];
  }
  if (age === "middle") {
    // Trung niên (35–55 tuổi): Dì, Cô, Mợ, Thím, Mẹ, Chú, Bác, Bố — mature distinct silhouettes ONLY!
    return gender === "f"
      ? oldTimes
        ? ["bun_low", "chignon_clip", "curl_bob", "parted_shoulder"]
        : ["curl_bob", "chignon_clip", "parted_shoulder", "bun_low"]
      : oldTimes
        ? ["slick_part", "buzz_cut", "receding_neat", "topknot"]
        : ["slick_part", "receding_neat", "buzz_cut", "short_crop"];
  }
  // Thanh niên / thiếu niên ("teen" | "adult"): youthful vibrant styles — ZERO overlap with middle-aged!
  return gender === "f"
    ? oldTimes
      ? ["braid", "half_up", "ponytail", "long", "bun_top"]
      : ["wolf_bob", "half_up", "ponytail", "wavy_lob", "long", "pigtails", "bun_top"]
    : oldTimes
      ? ["short_crop", "tousled", "comma_hair", "topknot"]
      : ["comma_hair", "undercut_quiff", "tousled", "short_crop"];
};

/** Pick a hair style for a person from their name (same name → same hair all video). "none" = the age/gender default. */
export const autoHair = (key: string | undefined, hash: (k: string) => number, age: string, gender: string | undefined, outfit: string): ExtraHair | "none" => {
  if (!key) return "none";
  const pool = hairPoolFor(age, gender, OLD_TIMES.test(outfit));
  return pool[Math.floor(hash(`hair:${key}`)) % pool.length];
};
