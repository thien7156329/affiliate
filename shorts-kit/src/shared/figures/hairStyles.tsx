/**
 * Extra hair styles for the story body (head-local coordinates: head centre at 0,0, radius 42, the face side is +x
 * in profile, the back of the head is −x). Each style has a part drawn BEHIND the head circle (long hair, buns,
 * tails peeking out) and a part drawn ON the head (cap, fringe), plus a seen-from-behind version.
 */
import React from "react";

export type ExtraHair =
  | "pigtails" // two ponytails tied on both sides of the head (young woman / girl)
  | "bun_top" // hair pulled up into a high bun
  | "bun_low" // hair combed back into a low bun at the nape (old-times woman)
  | "ponytail"
  | "braid" // one long braid down the back
  | "long" // long hair, side-swept fringe, ends flicking outward
  | "short_crop" // neat short hair with a side parting (man)
  | "spiky" // swept-up quiff (young man)
  | "topknot" // old-times man's knot on the crown
  | "bald"
  // children
  | "ba_chom" // đầu ba chỏm: shaved head with three little tufts (old-times boy)
  | "trai_dao" // chỏm trái đào: shaved head, one peach-shaped tuft at the front (little boy)
  | "mai_ngo" // bob to the jaw with straight blunt bangs (little girl)
  | "space_buns" // two small buns on top (little girl)
  | "top_tuft" // little fountain tuft tied on top with a bow (little girl)
  | "wavy_lob" // shoulder-length, big side-swept fringe, ends flicking out at the shoulders (young mum)
  | "tousled" // soft messy short hair with locks over the forehead (little / young boy)
  | "headband_tail"; // headband + ponytail at the back (little girl)

export const EXTRA_HAIR: ExtraHair[] = ["pigtails", "bun_top", "bun_low", "ponytail", "braid", "long", "short_crop", "spiky", "topknot", "bald", "ba_chom", "trai_dao", "mai_ngo", "space_buns", "top_tuft", "wavy_lob", "tousled", "headband_tail"];
export const isExtraHair = (h: string): h is ExtraHair => (EXTRA_HAIR as string[]).includes(h);

type Ctx = {c: string; line: string; strand: string; side: boolean; hatOn: boolean};

/** hair colour set: young women dark brown, men black, elders grey */
export const hairColours = (grey: boolean, female: boolean) => {
  const c = grey ? (female ? "#E5E7EB" : "#D1D5DB") : female ? "#2A1D17" : "#111827";
  return {c, line: grey ? "#6B7280" : "#0B0F17", strand: grey ? "#B8BDC4" : female ? "#4A3A30" : "#2B3442"};
};

const cap = (x: Ctx, d: string) => <path d={d} fill={x.c} stroke={x.line} strokeWidth={2.5} strokeLinejoin="round" />;
// a neat cap combed back, hairline just above the brows
const BACK_CAP = "M -42 -4 C -46 -52, 42 -56, 42 -4 Q 36 -26, 0 -32 Q -36 -26, -42 -4 Z";

/** Front / profile view: [behind the head, on the head]. */
export const hairFront = (style: ExtraHair, x: Ctx): [React.ReactNode, React.ReactNode] => {
  switch (style) {
    case "pigtails": {
      // a tail tied above each ear, falling to the shoulders, small red ties
      const tail = (sd: number) => (
        <g key={sd}>
          <path d={`M ${sd * 38} -20 C ${sd * 64} -14, ${sd * 64} 24, ${sd * 50} 50 Q ${sd * 44} 56 ${sd * 42} 48 C ${sd * 50} 22, ${sd * 50} -2, ${sd * 34} -12 Z`} fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />
          <circle cx={sd * 42} cy={-16} r={5.5} fill="#C0392B" stroke={x.line} strokeWidth={1.6} />
        </g>
      );
      return [
        <g key="b">{tail(-1)}{tail(1)}</g>,
        <g key="t">{cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}</g>,
      ];
    }
    case "bun_top":
      return [
        null,
        <g key="t">
          {!x.hatOn && <circle cx={0} cy={-54} r={15} fill={x.c} stroke={x.line} strokeWidth={2.5} />}
          {cap(x, BACK_CAP)}
          <path d="M -24 -38 Q -8 -46 0 -46 M 24 -38 Q 8 -46 0 -46" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
        </g>,
      ];
    case "bun_low":
      return [
        x.side ? <circle key="b" cx={-40} cy={12} r={15} fill={x.c} stroke={x.line} strokeWidth={2.6} /> : null,
        <g key="t">
          {cap(x, BACK_CAP)}
        </g>,
      ];
    case "ponytail":
      return [
        <path key="b" d="M -34 -30 C -62 -24, -64 16, -50 52 Q -44 58 -40 50 C -50 18, -46 -8, -28 -20 Z" fill={x.c} stroke={x.line} strokeWidth={2.6} strokeLinejoin="round" />,
        <g key="t">
          {cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}
          <circle cx={-38} cy={-26} r={5} fill="#C0392B" stroke={x.line} strokeWidth={1.6} />
        </g>,
      ];
    case "braid":
      return [
        <g key="b">
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={-40 - i * 1.5} cy={2 + i * 15} rx={9 - i * 0.6} ry={9} fill={x.c} stroke={x.line} strokeWidth={2.2} />
          ))}
          <circle cx={-47} cy={76} r={4} fill="#C0392B" stroke={x.line} strokeWidth={1.4} />
        </g>,
        <g key="t">{cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}</g>,
      ];
    case "long":
      // sleek, smooth long Vietnamese hair falling neatly past the shoulders (tucked cleanly under hats when worn)
      return [
        <path
          key="b"
          d={
            x.hatOn
              ? "M -42 -12 C -46 14, -46 42, -42 66 Q -22 72 0 70 Q 22 72 42 66 C 46 42, 46 14, 42 -12 Q 0 -30 -42 -12 Z"
              : "M -43 -14 C -48 14, -47 42, -44 68 Q -22 74 0 72 Q 22 74 44 68 C 47 42, 48 14, 43 -14 Q 0 -52 -43 -14 Z"
          }
          fill={x.c}
          stroke={x.line}
          strokeWidth={3}
          strokeLinejoin="round"
        />,
        x.hatOn ? (
          <g key="t">
            {cap(x, "M -42 -4 C -44 -32, 44 -32, 42 -4 Q 34 -20, 12 -24 Q 0 -21, -12 -24 Q -34 -20, -42 -4 Z")}
          </g>
        ) : (
          <g key="t">
            {cap(x, "M -43 0 C -46 -44, -22 -50, 0 -50 C 24 -50, 46 -44, 43 0 Q 38 -14, 24 -20 C 12 -24, 2 -28, -6 -36 C -16 -24, -30 -16, -43 0 Z")}
            <path d="M -20 -38 Q 0 -44 22 -36" fill="none" stroke={x.strand} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        ),
      ];
    case "short_crop":
      return [
        null,
        <g key="t">
          {cap(x, "M -41 -8 C -45 -52, 41 -56, 42 -8 Q 38 -22, 30 -26 Q 0 -32, -18 -30 L -22 -24 Q -34 -22, -41 -8 Z")}
          <path d="M -18 -31 Q -15 -38 -11 -42" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
        </g>,
      ];
    case "spiky":
      // swept-up quiff: soft rounded volume at the front of the crown (young man)
      return [
        null,
        <g key="t">
          {cap(x, "M -41 -8 C -46 -38, -32 -52, -14 -54 C -10 -64, 6 -68, 12 -58 C 22 -68, 40 -60, 36 -46 C 46 -38, 46 -22, 42 -8 Q 34 -24, 0 -28 Q -30 -26, -41 -8 Z")}
          <path d="M -6 -50 Q 4 -58 14 -54 M 16 -50 Q 26 -54 32 -46" fill="none" stroke={x.strand} strokeWidth={2.2} strokeLinecap="round" />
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
      // rounded bob to the jaw + straight blunt bangs across the forehead
      return [
        <path key="b" d="M -45 -14 C -50 4, -50 20, -44 28 L 44 28 C 50 20, 50 4, 45 -14 Q 0 -60 -45 -14 Z" fill={x.c} stroke={x.line} strokeWidth={3} strokeLinejoin="round" />,
        <g key="t">
          {cap(x, "M -44 4 C -50 -52, 46 -56, 44 4 L 40 4 L 38 -16 Q 0 -20 -38 -16 L -40 4 Z")}
          <path d="M -24 -17 L -24 -28 M -8 -18 L -8 -30 M 8 -18 L 8 -30 M 24 -17 L 24 -28" fill="none" stroke={x.strand} strokeWidth={1.8} strokeLinecap="round" />
        </g>,
      ];
    case "space_buns":
      return [
        null,
        <g key="t">
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <circle cx={sd * 26} cy={-46} r={12} fill={x.c} stroke={x.line} strokeWidth={2.4} />
              <rect x={sd * 26 - 6} y={-37} width={12} height={4} rx={2} fill="#E11D48" />
            </g>
          ))}
          {cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}
        </g>,
      ];
    case "top_tuft":
      return [
        null,
        <g key="t">
          {cap(x, "M -42 -4 C -46 -52, 42 -56, 43 -6 Q 34 -24, 8 -30 Q 0 -24, -8 -30 Q -34 -26, -42 -4 Z")}
          {/* little fountain of hair sprouting from a bow on the crown */}
          <path d="M 0 -48 C -14 -56, -18 -66, -10 -70 C -6 -62, -2 -58, 0 -52 C 2 -58, 6 -64, 12 -70 C 18 -64, 14 -56, 0 -48 Z" fill={x.c} stroke={x.line} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M -9 -50 L -1 -46 L -9 -42 Z M 9 -50 L 1 -46 L 9 -42 Z" fill="#E11D48" stroke={x.line} strokeWidth={1.4} strokeLinejoin="round" />
        </g>,
      ];
    case "wavy_lob":
      // neat shoulder-length bob with gentle inward curve (no frizzy flares, tucks cleanly under hats)
      return [
        <path
          key="b"
          d={
            x.hatOn
              ? "M -42 -12 C -46 8, -46 28, -42 46 Q -20 52 0 50 Q 20 52 42 46 C 46 28, 46 8, 42 -12 Q 0 -28 -42 -12 Z"
              : "M -43 -14 C -48 8, -47 28, -44 46 Q -22 52 0 50 Q 22 52 44 46 C 47 28, 48 8, 43 -14 Q 0 -52 -43 -14 Z"
          }
          fill={x.c}
          stroke={x.line}
          strokeWidth={3}
          strokeLinejoin="round"
        />,
        x.hatOn ? (
          <g key="t">
            {cap(x, "M -42 -4 C -44 -32, 44 -32, 42 -4 Q 34 -20, 12 -24 Q 0 -21, -12 -24 Q -34 -20, -42 -4 Z")}
          </g>
        ) : (
          <g key="t">
            {cap(x, "M 43 0 C 46 -44, 22 -50, 0 -50 C -24 -50, -46 -44, -43 0 Q -38 -14, -24 -20 C -12 -24, -2 -28, 6 -36 C 16 -24, 30 -16, 43 0 Z")}
            <path d="M 20 -38 Q 0 -44 -22 -36" fill="none" stroke={x.strand} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        ),
      ];
    case "tousled":
      // clean soft layered boy/young-man hair (no messy jagged spikes)
      return [
        null,
        <g key="t">
          {cap(x, "M -42 -6 C -45 -48, 45 -50, 42 -6 Q 34 -20, 22 -24 Q 10 -18, 0 -26 Q -12 -18, -24 -24 Q -36 -20, -42 -6 Z")}
          <path d="M -16 -36 Q 0 -44 18 -36" fill="none" stroke={x.strand} strokeWidth={2} strokeLinecap="round" />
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
    case "bald":
      // only a thin fringe of hair over the ears
      return [null, <g key="t">{cap(x, "M -43 4 Q -46 -14 -38 -22 Q -36 -8 -34 4 Z")}{cap(x, "M 43 4 Q 46 -14 38 -22 Q 36 -8 34 4 Z")}</g>];
  }
};

/** Seen from behind: the whole back of the head. `toShoulder` = distance from the head centre to the shoulders. */
export const hairBack = (style: ExtraHair, x: Ctx, toShoulder: number, ears: React.ReactNode): React.ReactNode => {
  const shortNape = "M -44 4 C -48 -40, -24 -51, 0 -51 C 24 -51, 48 -40, 44 4 Q 42 22 32 30 Q 22 24 12 31 Q 0 26 -12 31 Q -22 24 -32 30 Q -42 22 -44 4 Z";
  const combed = "M -44 2 C -48 -40, -24 -51, 0 -51 C 24 -51, 48 -40, 44 2 Q 40 24 0 28 Q -40 24 -44 2 Z";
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
      return <>{ears}{fill(combed)}<circle cx={0} cy={16} r={16} fill={x.c} stroke={x.line} strokeWidth={2.8} /></>;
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
    case "spiky":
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
    case "bald":
      return <>{ears}{fill("M -44 4 Q -40 22 0 26 Q 40 22 44 4 Q 30 14 0 15 Q -30 14 -44 4 Z")}</>;
  }
};

const OLD_TIMES = /^ao_|royal_robe/;
/** Pick a hair style for a person from their name (same name → same hair all video). "none" = the age/gender default. */
export const autoHair = (key: string | undefined, hash: (k: string) => number, age: string, gender: string | undefined, outfit: string): ExtraHair | "none" => {
  if (!key) return "none";
  const old = OLD_TIMES.test(outfit);
  const pool: (ExtraHair | "none")[] =
    age === "child"
      ? gender === "f"
        ? old
          ? ["none", "mai_ngo", "space_buns", "top_tuft", "pigtails"]
          : ["headband_tail", "mai_ngo", "space_buns", "top_tuft", "pigtails"]
        : old
          ? ["none", "ba_chom", "trai_dao"]
          : ["tousled", "trai_dao", "short_crop"]
      : age === "elder"
        ? gender === "f"
          ? ["none", "bun_low"]
          : ["bald"] // grandpas: always the bald look (thin grey sides + beard) when no hat
        : gender === "f"
          ? old
            ? ["long", "bun_low", "bun_top", "braid"]
            : ["long", "wavy_lob", "pigtails", "ponytail", "bun_top"]
          : old
            ? ["none", "topknot", "short_crop"]
            : ["none", "short_crop", "spiky"];
  return pool[Math.floor(hash(`hair:${key}`)) % pool.length];
};
