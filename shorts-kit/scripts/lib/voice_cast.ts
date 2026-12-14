/**
 * Multi-voice stories: give every character a fixed VieNeu preset voice, all from the narrator's region
 * (Bắc / Nam / Trung) so a video never mixes accents.
 *
 * Script convention (scriptwriter): a character's spoken line is its own sentence starting with "{Role}",
 * e.g. "{Má} Con ơi, đừng ra vườn." — ghosts/spirits: "{Ma}" / "{Vong nữ}" / "{Giọng lạ}" (read with the ghost effect).
 */
type Region = "bac" | "nam" | "trung";
type Gender = "m" | "f";

type Age = "elder" | "adult" | "young" | "child";
/** Southern character voices mixed from built-in presets (scripts/voice-blend.ts writes them). */
export const BLENDS: { name: string; gender: "female" | "male"; age: Age; a: string; b: string; weight: number; about: string }[] = [
  { name: "Bà Ngoại Nam Bộ", gender: "female", age: "elder", a: "Kim Thanh", b: "Thục Đoan", weight: 0.55, about: "Nữ lớn tuổi miền Nam" },
  { name: "Má Nam Bộ", gender: "female", age: "adult", a: "Thục Đoan", b: "Kim Thanh", weight: 0.65, about: "Nữ trung niên miền Nam" },
  { name: "Chị Nam Bộ", gender: "female", age: "young", a: "Mỹ Duyên", b: "Thùy Dung", weight: 0.65, about: "Nữ trẻ miền Nam" },
  { name: "Bé Gái Nam Bộ", gender: "female", age: "child", a: "Thùy Dung", b: "Mỹ Duyên", weight: 0.6, about: "Bé gái miền Nam" },
  { name: "Ông Ngoại Nam Bộ", gender: "male", age: "elder", a: "Đức Trí", b: "Thái Sơn", weight: 0.6, about: "Nam lớn tuổi miền Nam" },
  { name: "Chú Nam Bộ", gender: "male", age: "adult", a: "Thái Sơn", b: "Đức Trí", weight: 0.65, about: "Nam trung niên miền Nam" },
  { name: "Anh Trai Nam Bộ", gender: "male", age: "young", a: "Adam", b: "Thái Sơn", weight: 0.65, about: "Nam trẻ miền Nam" },
  { name: "Cu Tí Nam Bộ", gender: "male", age: "child", a: "Adam", b: "Đức Trí", weight: 0.7, about: "Bé trai miền Nam" },
];

/** Story-suited presets per region and gender, best storytellers first. */
const POOL: Record<Region, Record<Gender, string[]>> = {
  bac: {
    m: ["Tấn Phát", "Thiện Minh", "Thiền Tâm Đức", "Minh Khang", "Hoàng Long", "Quốc Bảo", "Hữu Nghĩa", "Thanh Bình", "Anh Khôi", "Hải Đăng", "Quốc Tuấn", "Mạnh Dũng"],
    f: ["Bích Ngọc", "Minh Thư", "Lan Anh", "Ngọc Linh", "Ngọc Hà", "Thanh Thảo", "Quỳnh Anh", "Trúc Ly", "Ngọc Huyền", "Đoan Trang", "Mai Anh"],
  },
  nam: {
    m: ["Ông Tư Nam Bộ", "Tấn Phát", "Minh Khang", "Hoàng Long", "Đức Trí", "Hữu Nghĩa", "Quốc Bảo", "Quang Sơn", "Thiền Tâm Đức", "Adam"],
    f: ["Bích Ngọc", "Minh Thư", "Lan Anh", "Thục Đoan", "Út Tiền Giang", "Kim Thanh", "Mỹ Duyên", "Ngọc Hà", "Thanh Thảo", "Thùy Dung", "Mai Bé Phương"],
  },
  trung: {
    m: ["Tấn Phát", "Cố Đô Huế", "Quang Sơn", "Minh Khang", "Đức Trí", "Hữu Nghĩa"],
    f: ["Bích Ngọc", "Minh Thư", "Lan Anh", "Ngọc Trân", "Thục Đoan", "Mỹ Duyên"],
  },
};

export const regionOf = (voice: string): Region => {
  if (BLENDS.some((b) => b.name === voice)) return "nam";
  for (const r of Object.keys(POOL) as Region[]) if ([...POOL[r].m, ...POOL[r].f].includes(voice)) return r;
  return "nam";
};

/** Whole-word match that works with Vietnamese letters (JS \\b only knows ASCII). */
const words = (alts: string) => new RegExp(`(?:^|[\\s,.:;!?-])(?:${alts})(?=$|[\\s,.:;!?-])`, "iu");

const FEMALE = words("má|mẹ|bà|cô|dì|chị|thím|mợ|vợ|con gái|bé gái|cô gái|nàng|nữ|em gái|o");
const MALE = words("ba|bố|cha|tía|ông|chú|bác|cậu|anh|thầy|chồng|con trai|lão|thằng|nam|dượng");
const GHOST = words("ma|vong|hồn|quỷ|bóng|giọng lạ|giọng u ám|tiếng lạ|người lạ mặt|oan hồn|âm binh|áo đỏ");

const TAG = /^\s*\{([^}]{1,40})\}\s*/;

/** "{Má} Con ơi…" → {role: "Má", text: "Con ơi…"}; plain narration → role null. */
export const splitRole = (line: string): { role: string | null; text: string } => {
  const m = line.match(TAG);
  return m ? { role: m[1].trim(), text: line.slice(m[0].length).trim() } : { role: null, text: line };
};

/** Role → {voice, fx}. Distinct voices per role, never the narrator's; ghosts get the ghost effect. */
const ELDER = words("ông|bà|cụ|lão|già|ngoại|nội");
const CHILD = words("bé|con nít|thằng nhỏ|cháu|em bé|đứa nhỏ|nhóc|cu|tí|tèo");

const YOUNG = words("anh|chị|em|cô gái|chàng|con gái|con trai|út|cậu|nàng");
const ADULT_MID = words("má|mẹ|chú|bác|ba|bố|cha|tía|cô|dì|thím|mợ|thầy|sư|dượng");

/** Curated clean voice rosters per role age & gender (NO asetrate/tremolo warp, only user-approved voices). */
const ROLE_POOLS_NAM: Record<Gender, Record<Age, string[]>> = {
  m: {
    elder: ["Ông Tư Nam Bộ", "Ông Ngoại Nam Bộ", "Thiền Tâm Đức", "Đức Trí", "Tấn Phát"],
    adult: ["Tấn Phát", "Chú Nam Bộ", "Đức Trí", "Quang Sơn", "Minh Khang", "Hữu Nghĩa"],
    young: ["Minh Khang", "Hoàng Long", "Tấn Phát", "Quốc Bảo", "Adam"],
    child: ["Minh Khang", "Quốc Bảo", "Adam"],
  },
  f: {
    elder: ["Bà Ngoại Trầm Ấm", "Cụ Bà Trầm Sâu", "Bà Ngoại Nam Bộ", "Kim Thanh", "Bích Ngọc", "Má Nam Bộ"],
    adult: ["Má Nam Bộ", "Bích Ngọc", "Lan Anh", "Thục Đoan", "Minh Thư"],
    young: ["Minh Thư", "Chị Nam Bộ", "Lan Anh", "Bích Ngọc", "Mỹ Duyên"],
    child: ["Mai Bé Phương", "Thùy Dung", "Minh Thư"],
  },
};

export const castVoices = (
  roles: string[],
  narrator: string,
  genderOf: Record<string, string> = {},
): Record<string, { voice: string; fx?: "ghost" | "elder" | "child" }> => {
  const region = regionOf(narrator);
  const used = new Set<string>([narrator]);
  const out: Record<string, { voice: string; fx?: "ghost" | "elder" | "child" }> = {};
  for (const role of [...new Set(roles)]) {
    const ghost = GHOST.test(role);
    const known = genderOf[role] ?? Object.entries(genderOf).find(([n]) => n.toLowerCase() === role.toLowerCase())?.[1];
    const gender: Gender = FEMALE.test(role) ? "f" : MALE.test(role) ? "m" : known === "f" || known === "m" ? known : ghost ? "f" : "m";
    // Ghosts like "Bà áo đỏ" are adult spirits, not frail grandmas, unless explicitly "cụ"/"ngoại"/"lão".
    const age: Age = CHILD.test(role)
      ? "child"
      : (!ghost && ELDER.test(role)) || words("cụ|lão|ngoại|nội|già").test(role)
        ? "elder"
        : YOUNG.test(role)
          ? "young"
          : ADULT_MID.test(role)
            ? "adult"
            : "adult";
    const preferred = region === "nam" ? ROLE_POOLS_NAM[gender][age] : POOL[region][gender];
    const fallback = POOL[region][gender];
    const voice = preferred.find((v) => !used.has(v)) ?? fallback.find((v) => !used.has(v)) ?? fallback[used.size % fallback.length];
    used.add(voice);
    // Never apply asetrate elder/child fx; only gentle clean echo for ghosts.
    out[role] = ghost ? { voice, fx: "ghost" } : { voice };
  }
  return out;
};
