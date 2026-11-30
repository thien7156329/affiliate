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
  | "long" // long straight hair, middle parting
  | "short_crop" // neat short hair with a side parting (man)
  | "spiky" // swept-up quiff (young man)
  | "topknot" // old-times man's knot on the crown
  | "bald";

export const EXTRA_HAIR: ExtraHair[] = ["pigtails", "bun_top", "bun_low", "ponytail", "braid", "long", "short_crop", "spiky", "topknot", "bald"];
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
      return [
        <path key="b" d="M -46 -18 Q -54 30 -46 66 Q -32 74 -20 66 L 20 66 Q 32 74 46 66 Q 54 30 46 -18 Q 0 -68 -46 -18 Z" fill={x.c} stroke={x.line} strokeWidth={3} strokeLinejoin="round" />,
        <g key="t">{cap(x, "M -43 -4 C -46 -54, 43 -56, 43 -4 Q 36 -28, 4 -34 L 0 -28 L -4 -34 Q -36 -28, -43 -4 Z")}</g>,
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
      return fill(`M -46 -6 C -50 -46, -26 -54, 0 -54 C 26 -54, 50 -46, 46 -6 C 48 18, 44 ${toShoulder}, 40 ${toShoulder + 28} Q 20 ${toShoulder + 38} 0 ${toShoulder + 34} Q -20 ${toShoulder + 38} -40 ${toShoulder + 28} C -44 ${toShoulder}, -48 18, -46 -6 Z`);
    case "short_crop":
    case "spiky":
      return <>{ears}{fill(shortNape)}</>;
    case "topknot":
      return <>{ears}{fill(combed)}{!x.hatOn && <circle cx={0} cy={-52} r={11} fill={x.c} stroke={x.line} strokeWidth={2.4} />}</>;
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
      ? ["none"]
      : age === "elder"
        ? gender === "f"
          ? ["none", "bun_low"]
          : ["none", "bald"]
        : gender === "f"
          ? old
            ? ["none", "bun_low", "bun_top", "braid", "long"]
            : ["none", "pigtails", "ponytail", "bun_top", "long"]
          : old
            ? ["none", "topknot", "short_crop"]
            : ["none", "short_crop", "spiky"];
  return pool[Math.floor(hash(`hair:${key}`)) % pool.length];
};
