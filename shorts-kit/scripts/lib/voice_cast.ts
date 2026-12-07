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
export const BLENDS: {name: string; gender: "female" | "male"; age: Age; a: string; b: string; weight: number; about: string}[] = [
  {name: "Bà Ngoại Nam Bộ", gender: "female", age: "elder", a: "Kim Thanh", b: "Thục Đoan", weight: 0.55, about: "Nữ lớn tuổi miền Nam"},
  {name: "Má Nam Bộ", gender: "female", age: "adult", a: "Thục Đoan", b: "Kim Thanh", weight: 0.65, about: "Nữ trung niên miền Nam"},
  {name: "Chị Nam Bộ", gender: "female", age: "young", a: "Mỹ Duyên", b: "Thùy Dung", weight: 0.65, about: "Nữ trẻ miền Nam"},
  {name: "Bé Gái Nam Bộ", gender: "female", age: "child", a: "Thùy Dung", b: "Mỹ Duyên", weight: 0.6, about: "Bé gái miền Nam"},
  {name: "Ông Ngoại Nam Bộ", gender: "male", age: "elder", a: "Đức Trí", b: "Thái Sơn", weight: 0.6, about: "Nam lớn tuổi miền Nam"},
  {name: "Chú Nam Bộ", gender: "male", age: "adult", a: "Thái Sơn", b: "Đức Trí", weight: 0.65, about: "Nam trung niên miền Nam"},
  {name: "Anh Trai Nam Bộ", gender: "male", age: "young", a: "Adam", b: "Minh Triết", weight: 0.6, about: "Nam trẻ miền Nam"},
  {name: "Cu Tí Nam Bộ", gender: "male", age: "child", a: "Minh Triết", b: "Adam", weight: 0.6, about: "Bé trai miền Nam"},
];

/** Story-suited presets per region and gender, best storytellers first. */
const POOL: Record<Region, Record<Gender, string[]>> = {
  bac: {
    m: ["Thiện Minh", "Thiền Tâm Đức", "Thanh Bình", "Anh Khôi", "Hải Đăng", "Quốc Tuấn", "Mạnh Dũng", "Xuân Vĩnh", "Phạm Tuyên"],
    f: ["Ngọc Linh", "Quỳnh Anh", "Trúc Ly", "Ngọc Huyền", "Đoan Trang", "Mai Anh"],
  },
  nam: {
    m: ["Thái Sơn", "Đức Trí", "Minh Triết", "Adam"],
    f: ["Thục Đoan", "Mỹ Duyên", "Kim Thanh", "Thùy Dung", "Mai Bé Phương"],
  },
  trung: {
    m: ["Quang Sơn", "Thái Sơn", "Đức Trí"],
    f: ["Ngọc Trân", "Thục Đoan", "Mỹ Duyên"],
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
const GHOST = words("ma|vong|hồn|quỷ|bóng|giọng lạ|tiếng lạ|người lạ mặt|oan hồn|âm binh");

const TAG = /^\s*\{([^}]{1,40})\}\s*/;

/** "{Má} Con ơi…" → {role: "Má", text: "Con ơi…"}; plain narration → role null. */
export const splitRole = (line: string): {role: string | null; text: string} => {
  const m = line.match(TAG);
  return m ? {role: m[1].trim(), text: line.slice(m[0].length).trim()} : {role: null, text: line};
};

/** Role → {voice, fx}. Distinct voices per role, never the narrator's; ghosts get the ghost effect. */
const ELDER = words("ông|bà|cụ|lão|già|ngoại|nội");
const CHILD = words("bé|con nít|thằng nhỏ|cháu|em bé|đứa nhỏ|nhóc|cu|tí|tèo");

const YOUNG = words("anh|chị|em|cô gái|chàng|con gái|con trai|út");

/** The mixed voice made for this kind of character (Southern narrator only). */
const blendFor = (role: string, gender: Gender, used: Set<string>): string | undefined => {
  const age: Age = CHILD.test(role) ? "child" : ELDER.test(role) ? "elder" : YOUNG.test(role) ? "young" : "adult";
  return BLENDS.find((b) => b.age === age && b.gender === (gender === "f" ? "female" : "male") && !used.has(b.name))?.name;
};

export const castVoices = (
  roles: string[],
  narrator: string,
  genderOf: Record<string, string> = {},
): Record<string, {voice: string; fx?: "ghost" | "elder" | "child"}> => {
  const region = regionOf(narrator);
  const used = new Set<string>([narrator]);
  const out: Record<string, {voice: string; fx?: "ghost" | "elder" | "child"}> = {};
  for (const role of [...new Set(roles)]) {
    const ghost = GHOST.test(role);
    const known = genderOf[role] ?? Object.entries(genderOf).find(([n]) => n.toLowerCase() === role.toLowerCase())?.[1];
    const gender: Gender = FEMALE.test(role) ? "f" : MALE.test(role) ? "m" : known === "f" || known === "m" ? known : ghost ? "f" : "m";
    const pool = POOL[region][gender];
    const voice = (region === "nam" ? blendFor(role, gender, used) : undefined) ?? pool.find((v) => !used.has(v)) ?? pool[used.size % pool.length];
    used.add(voice);
    out[role] = ghost ? {voice, fx: "ghost"} : ELDER.test(role) ? {voice, fx: "elder"} : CHILD.test(role) ? {voice, fx: "child"} : {voice};
  }
  return out;
};
