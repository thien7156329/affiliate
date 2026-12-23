/**
 * Storyboard: ONE source of truth for "who is where, doing what" on every narration line of a story video.
 *
 *   1. cast      — the AI lists the people of the story once (name, age, gender, era-appropriate clothes, hair).
 *   2. beats     — the AI reads the story line by line and writes plain facts: place, time, who is present, who
 *                  speaks, what each one is doing (from a short fixed list), the mood. No pose names, no rendering.
 *   3. check     — a second pass compares every beat with its line and corrects the ones that do not match.
 *   4. apply     — CODE (not the AI) turns the beats into the stage: characters per scene, poses, set pieces,
 *                  hats, sitting on the floor or a chair… so the rules hold every time instead of depending on a prompt.
 * The backgrounds read the same beats (place + time + what must be visible), so picture and acting agree.
 * Saved as src/videos/<id>/beats.json.
 */
import {INSERTS, PROPS, SETS} from "../../src/shared/figures/scenery/types";

type RunPrompt = (prompt: string, timeoutSec: number) => Promise<string | null>;
type Log = (s: string) => void;

export type Era = "xua" | "cu" | "nay";
export type CastMember = {
  name: string;
  age: "child" | "teen" | "adult" | "elder";
  gender: "m" | "f";
  outfit?: string;
  hair?: string;
  ghost?: boolean;
};
export const ACTIVITIES = [
  "stand", // just there, listening, watching
  "talk", // speaking (the line is this person's words, or the narrator tells what they say)
  "travel", // walking somewhere along a road / path
  "arrive", // walks in, comes closer
  "leave", // walks away
  "sit", // sitting (floor or chair decided by code)
  "eat", // eating a meal
  "tea", // drinking tea
  "lie", // lying in bed: asleep, sick, resting
  "wake", // startled awake in bed
  "bow", // joined hands, vái (to a person, an altar, a grave)
  "kneel", // kneeling, praying
  "kneel_bow", // kneels down and bows to the floor
  "fall", // falls down on the floor
  "flee", // runs away from someone who is after them
  "chase", // runs after someone
  "sink", // falls or is dragged INTO water and goes under
  "corpse", // a dead body lying on the bare ground (no bed, no blanket)
  "sweep",
  "wash",
  "hoe",
  "carry", // carrying a shoulder pole
  "cook",
  "phone_call",
  "read_phone",
  "look_down", // bends to look at something on the ground
  "cry",
  "scared",
] as const;
export type Activity = (typeof ACTIVITIES)[number];
export type Beat = {
  i: number;
  place: string; // short stable key, same words every time the story is in that place ("nha_ong_tu_buong_trong")
  where: string; // how the place looks, a few words ("buồng ngủ nhà gỗ, đèn dầu")
  time: "day" | "dusk" | "night";
  indoor: boolean;
  present: string[]; // cast names on stage in this line
  speaker?: string | null; // cast name whose words this line is; null = narrator
  act: Record<string, Activity>; // what each present person is doing
  mood: Record<string, string>; // serious | sad | shock | confused | scheming | happy
  target?: "altar" | "grave" | "person" | null; // what a bow / kneel is directed at
  meal?: boolean; // a family meal is on stage
  crowd?: "village" | "funeral" | "market" | null;
  see?: string; // what the picture must show for this line (objects, marks), English, for the background
  empty?: boolean; // a line about scenery / a letter / a sound: no one on stage
  set?: string; // code-drawn set of this place (long stories), one of SETS
  props?: string[]; // things the line puts in the set, from PROPS
  insert?: string | null; // close-up of one object when nobody is on stage, one of INSERTS
  stumble?: boolean; // the one fleeing falls at the end of the line
};
export type Storyboard = { era: Era; cast: CastMember[]; beats: Beat[] };

const OUTFITS = new Set(["ao_ba_ba", "ao_the", "ao_tang", "ao_thay_cung", "ao_nau_song", "ao_va", "ao_yem", "office_shirt", "hoodie", "teacher_shirt", "doctor_coat", "uniform", "vendor_apron"]);
const HAIRS = new Set(["pigtails", "bun_top", "bun_low", "ponytail", "braid", "long", "short_crop", "spiky", "topknot", "bald", "ba_chom", "trai_dao", "mai_ngo", "space_buns", "top_tuft", "wavy_lob", "tousled", "headband_tail"]);
const MOODS = new Set(["serious", "sad", "shock", "confused", "scheming", "happy"]);
const ACT_SET = new Set<string>(ACTIVITIES);

const parseJson = (raw: string | null): any => {
  if (!raw) return null;
  const s = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const m = s.match(/[[{][\s\S]*[\]}]/);
  try {
    return m ? JSON.parse(m[0]) : null;
  } catch {
    return null;
  }
};

/** Strip the "{Role}" speaker tag the spirit scripts use, keep the role. */
const splitRole = (t: string): {role: string | null; text: string} => {
  const m = /^\s*\{([^}]+)\}\s*(.*)$/s.exec(t);
  return m ? {role: m[1].trim(), text: m[2]} : {role: null, text: t};
};

const castPrompt = (topic: string, lines: string[]) => `Bạn đọc một câu chuyện tiếng Việt sẽ được dựng thành phim hoạt hình người que.
Liệt kê NHÂN VẬT THẬT trong truyện (không có người dẫn chuyện, không bịa thêm người). Với mỗi người:
- "name": tên vai ngắn đúng như truyện gọi ("Bà Tư", "Út Lan", "Cu Tí", "Hồn ma ông Hai" nếu là người đã khuất hiện về)
- "age": child | teen | adult | elder ; "gender": m | f
- "outfit": một trong ${[...OUTFITS].join(", ")} (đúng thời đại và vai: ngày xưa → ao_ba_ba / ao_the / ao_nau_song / ao_va / ao_yem; thầy cúng → ao_thay_cung; để tang → ao_tang; ông bà LUÔN đồ xưa; truyện đời nay → office_shirt / hoodie…)
- "hair" (tuỳ chọn): ${[...HAIRS].join(", ")}
Và "era": "xua" (ngày xưa, chưa có điện) | "cu" (thập niên 70–90 ở quê) | "nay" (có điện thoại, xe máy, đời nay). Mặc định "xua" nếu truyện không nói.
Trả về DUY NHẤT JSON: {"era": "...", "cast": [{"name": "...", "age": "...", "gender": "...", "outfit": "...", "hair": "..."}]}

TÊN TRUYỆN / Ý TƯỞNG: ${topic.slice(0, 300)}
TRUYỆN:
${lines.map((l, i) => `${i + 1}. ${l}`).join("\n").slice(0, 24000)}`;

const beatsPrompt = (cast: CastMember[], era: Era, lines: {i: number; text: string; role: string | null}[], before: Beat[]) => `Bạn là trợ lý đạo diễn, ghi BẢNG PHÂN CẢNH cho phim hoạt hình người que từ một câu chuyện (lời người kể).
Với MỖI câu bên dưới, ghi đúng sự thật trong câu (không bịa, không thêm việc truyện không nói):
- "place": mã nơi chốn ngắn, KHÔNG DẤU, giữ NGUYÊN mã mỗi lần truyện quay lại nơi đó (vd "nha_ba_tu_gian_giua", "vuon_sau", "duong_lang")
- "where": nơi đó trông thế nào (vài chữ tiếng Việt), "time": day | dusk | night, "indoor": true/false
- "present": tên những người ĐANG CÓ MẶT ở cảnh của câu này (lấy đúng tên trong danh sách nhân vật). Ai có mặt trong việc đang kể thì phải có. Câu tả cảnh vật, đọc thư, tiếng động, việc ở nơi khác → "empty": true và "present": [].
- "speaker": tên người nói nếu câu là lời thoại của người đó (câu có {Tên vai} ở đầu là lời của vai đó), còn lại null
- "act": mỗi người có mặt đang làm gì, CHỈ chọn trong: ${ACTIVITIES.join(", ")}
  (đang ăn cơm → eat; ngồi uống trà → tea; ngủ / ốm nằm → lie; giật mình tỉnh dậy → wake; chắp tay vái → bow; quỳ khấn → kneel; quỳ lạy rạp xuống → kneel_bow; ngã → fall; đi đường → travel; bị đuổi đánh / bỏ chạy → flee, người đuổi theo → chase; rơi / bị kéo chìm XUỐNG NƯỚC → sink; xác chết nằm ngoài trời / dạt vào bờ → corpse (KHÔNG phải lie; "như người ngủ" chỉ là ví von); đi vào / lại gần → arrive; bỏ đi → leave; người đang nói → talk; người đang nghe / đứng đó → stand)
- "mood": mỗi người có mặt: serious | sad | shock | confused | scheming | happy
- "target": nếu có bow / kneel: altar (bàn thờ, miếu) | grave (mộ) | person ; còn lại null
- "meal": true nếu cảnh đang có mâm cơm / bữa ăn
- "crowd": village | funeral | market nếu cảnh đông người (cả làng, đám tang, chợ), còn lại null
- "see": tiếng Anh, 3–12 chữ: thứ hình nền PHẢI có ở câu này (đồ vật, dấu vết, ánh sáng) — không tả người
- "set": cảnh vẽ sẵn hợp nhất với nơi chốn, CHỈ chọn trong: ${SETS.join(", ")} (cùng "place" → cùng "set")
- "props": 0–3 thứ câu này làm xuất hiện trong cảnh, CHỈ chọn trong: ${PROPS.join(", ")} (dark_figure = bóng người lạ / ma, dark_row = nhiều bóng đứng hàng)
- "insert": CHỈ khi "empty": true và câu nói về MỘT đồ vật cần quay cận: ${INSERTS.join(", ")}; còn lại null
Giữ mạch: nơi chốn và người có mặt không đổi nếu truyện không nói đã chuyển; một việc kéo dài nhiều câu thì giữ nguyên.

THỜI ĐẠI: ${era}
NHÂN VẬT: ${cast.map((c) => `${c.name} (${c.age}, ${c.gender})`).join("; ")}
${before.length ? `NGAY TRƯỚC ĐÓ (để nối mạch): ${JSON.stringify(before.slice(-3).map(({i, place, present, act}) => ({i, place, present, act})))}\n` : ""}
CÁC CÂU:
${lines.map((l) => `${l.i}. ${l.role ? `{${l.role}} ` : ""}${l.text}`).join("\n")}

Trả về DUY NHẤT JSON: [{"i": <số câu>, "place": "...", "where": "...", "time": "...", "indoor": true, "present": [], "speaker": null, "act": {}, "mood": {}, "target": null, "meal": false, "crowd": null, "see": "...", "empty": false, "set": "...", "props": [], "insert": null}] — đủ một phần tử cho mỗi câu.`;

const checkPrompt = (cast: CastMember[], lines: {i: number; text: string; role: string | null}[], beats: Beat[]) => `Bạn là người KIỂM TRA bảng phân cảnh của một phim hoạt hình kể chuyện. So từng câu truyện với dòng phân cảnh của nó.
Tìm những dòng SAI so với câu: thiếu người đang có mặt hoặc thừa người không có mặt; sai người nói; hành động không khớp động từ trong câu (vd truyện nói đang ăn mà ghi stand); nhảy nơi chốn vô lý hoặc đổi mã "place" cho cùng một nơi; sai giờ (truyện nói tối mà ghi day); đặt người lên cảnh ở câu chỉ tả cảnh vật / đọc thư.
Hoạt động hợp lệ: ${ACTIVITIES.join(", ")}. Nhân vật: ${cast.map((c) => c.name).join(", ")}.
Chỉ trả về những dòng cần sửa, mỗi dòng gồm "i" và CHỈ các trường cần đổi (cùng định dạng). Không có gì sai → [].
Trả về DUY NHẤT JSON: [{"i": 12, "present": [...], "act": {...}, "why": "ngắn gọn"}]

${lines.map((l) => `CÂU ${l.i}: ${l.role ? `{${l.role}} ` : ""}${l.text}\nPHÂN CẢNH ${l.i}: ${JSON.stringify(beats.find((b) => b.i === l.i) ?? {})}`).join("\n")}`;

const cleanBeat = (raw: any, i: number, names: Set<string>, prev?: Beat): Beat => {
  const present = (Array.isArray(raw?.present) ? raw.present : []).map(String).filter((n: string) => names.has(n));
  const act: Record<string, Activity> = {};
  const mood: Record<string, string> = {};
  for (const n of present) {
    const a = raw?.act?.[n];
    act[n] = ACT_SET.has(a) ? a : "stand";
    const m = raw?.mood?.[n];
    mood[n] = MOODS.has(m) ? m : "serious";
  }
  const place = typeof raw?.place === "string" && raw.place.trim() ? raw.place.trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_").slice(0, 40) : prev?.place ?? "noi_chinh";
  return {
    i,
    place,
    where: typeof raw?.where === "string" ? raw.where.slice(0, 80) : prev?.where ?? "",
    time: raw?.time === "day" || raw?.time === "dusk" || raw?.time === "night" ? raw.time : prev?.time ?? "night",
    indoor: typeof raw?.indoor === "boolean" ? raw.indoor : prev?.indoor ?? true,
    present: raw?.empty ? [] : present,
    speaker: typeof raw?.speaker === "string" && names.has(raw.speaker) ? raw.speaker : null,
    act,
    mood,
    target: raw?.target === "altar" || raw?.target === "grave" || raw?.target === "person" ? raw.target : null,
    meal: raw?.meal === true,
    crowd: raw?.crowd === "village" || raw?.crowd === "funeral" || raw?.crowd === "market" ? raw.crowd : null,
    see: typeof raw?.see === "string" ? raw.see.slice(0, 120) : "",
    empty: raw?.empty === true || present.length === 0,
    ...((SETS as readonly string[]).includes(raw?.set) ? {set: raw.set} : prev && prev.place === place && prev.set ? {set: prev.set} : {}),
    props: (Array.isArray(raw?.props) ? raw.props : []).filter((x: any) => (PROPS as readonly string[]).includes(x)).slice(0, 3),
    insert: (INSERTS as readonly string[]).includes(raw?.insert) ? raw.insert : null,
  };
};

/** Steps 1–3: cast, beats (in chunks, each knowing the end of the previous one), one checking pass. */
export const buildStoryboard = async (
  rawLines: string[],
  topic: string,
  run: RunPrompt,
  check: RunPrompt,
  log: Log,
): Promise<Storyboard | null> => {
  const lines = rawLines.map((t, i) => ({i, ...splitRole(t)}));
  const castRaw = parseJson(await run(castPrompt(topic, lines.map((l) => (l.role ? `{${l.role}} ${l.text}` : l.text))), 240));
  const era: Era = castRaw?.era === "cu" || castRaw?.era === "nay" ? castRaw.era : "xua";
  const cast: CastMember[] = (Array.isArray(castRaw?.cast) ? castRaw.cast : [])
    .filter((c: any) => typeof c?.name === "string" && c.name.trim())
    .slice(0, 28)
    .map((c: any) => ({
      name: c.name.trim().slice(0, 40),
      age: ["child", "teen", "adult", "elder"].includes(c.age) ? c.age : "adult",
      gender: c.gender === "f" ? "f" : "m",
      ...(OUTFITS.has(c.outfit) ? {outfit: c.outfit} : {}),
      ...(HAIRS.has(c.hair) ? {hair: c.hair} : {}),
      ...(/(^|\s)(ma|hồn|vong|quỷ)(\s|$)/i.test(c.name) ? {ghost: true} : {}),
    }));
  // every speaking role is a cast member, even if the AI forgot it — infer age/gender cleanly from Vietnamese role/name
  const fRe = /(?:^|[\s-])(má|mẹ|bà|cô|dì|chị|thím|mợ|vợ|nữ|lan|vân|bích|ngọc|linh|hương|hoa|mai|nhung|thảo|trang|huyền|hà|thư|dung|phượng|hiền|hạnh|vy|nhi|nga|yến|oanh|liên|hồng|đào|sương|lệ|hằng|quỳnh|tuyền|my|trâm|thủy|thúy|ngân|diễm|kiều|duyên|sen|nguyệt)(?=$|[\s-])/iu;
  const eRe = /(?:^|[\s-])(ông|bà|cụ|lão|ngoại|nội|già)(?=$|[\s-])/iu;
  const cRe = /(?:^|[\s-])(bé|nhóc|cu|tí|tèo|cháu)(?=$|[\s-])/iu;
  for (const l of lines) {
    if (l.role && !cast.some((c) => c.name === l.role)) {
      const gender: "m" | "f" = fRe.test(l.role) ? "f" : "m";
      const age: CastMember["age"] = cRe.test(l.role) ? "child" : eRe.test(l.role) ? "elder" : "adult";
      const outfit = /thầy cúng|pháp sư|đạo sĩ/i.test(l.role) ? "ao_thay_cung" : age === "elder" ? (gender === "f" ? "ao_ba_ba" : "ao_nau_song") : undefined;
      cast.push({name: l.role, age, gender, ...(outfit ? {outfit} : {})});
    }
  }
  if (!cast.length) {
    log("[Storyboard] không nhận ra nhân vật nào → bỏ qua bảng phân cảnh");
    return null;
  }
  log(`[Storyboard] thời đại ${era}; nhân vật: ${cast.map((c) => `${c.name} (${c.age}/${c.gender}${c.outfit ? `/${c.outfit}` : ""})`).join(", ")}`);
  const names = new Set(cast.map((c) => c.name));

  const beats: Beat[] = [];
  const CHUNK = 30;
  for (let s = 0; s < lines.length; s += CHUNK) {
    const part = lines.slice(s, s + CHUNK);
    const got = parseJson(await run(beatsPrompt(cast, era, part, beats), 300));
    const arr: any[] = Array.isArray(got) ? got : [];
    for (const l of part) {
      const raw = arr.find((b) => Number(b?.i) === l.i);
      beats.push(cleanBeat(raw ?? {}, l.i, names, beats[beats.length - 1]));
    }
  }
  // a line spoken by a role always has that person on stage, talking
  for (const b of beats) {
    const role = lines[b.i].role;
    if (role && names.has(role)) {
      b.speaker = role;
      if (!b.present.includes(role)) b.present.push(role);
      b.act[role] = b.act[role] && b.act[role] !== "stand" ? b.act[role] : "talk";
      b.mood[role] ??= "serious";
      b.empty = false;
    }
  }

  // checking pass, in chunks
  let fixed = 0;
  for (let s = 0; s < lines.length; s += CHUNK) {
    const part = lines.slice(s, s + CHUNK);
    const got = parseJson(await check(checkPrompt(cast, part, beats), 240));
    for (const c of Array.isArray(got) ? got : []) {
      const k = beats.findIndex((b) => b.i === Number(c?.i));
      if (k < 0) continue;
      beats[k] = cleanBeat({...beats[k], ...c, act: {...beats[k].act, ...(c.act ?? {})}, mood: {...beats[k].mood, ...(c.mood ?? {})}}, beats[k].i, names, beats[k - 1]);
      fixed++;
      if (c?.why) log(`[Storyboard] sửa câu ${beats[k].i + 1}: ${String(c.why).slice(0, 100)}`);
    }
  }
  const staged = stageFromText(beats, lines.map((l) => l.text));
  if (staged) log(`[Storyboard] dàn lại ${staged} câu theo lời kể (rượt đuổi, rơi xuống nước, xác ngoài trời)`);
  log(`[Storyboard] ${beats.length} câu, kiểm tra sửa ${fixed} câu; ${new Set(beats.map((b) => b.place)).size} nơi chốn`);
  return {era, cast, beats};
};

const INTO_WATER = /(kéo|lôi|dìm|rơi|rớt|ngã|té|nhảy|lao|trượt|chìm)[^,.]{0,30}(xuống (dưới )?(sông|nước|ao|hồ|giếng|suối)|dưới (sông|nước))/;
const IN_CRADLE = /trong (cái |chiếc )?nôi(\s|[,.]|$)/;
const GOES_UNDER = /(kéo tuột|chìm nghỉm|chìm dần|chìm xuống)/;
/** A clause whose subject is an object (vehicles excluded: whoever rides in them goes in too). */
const THING_FIRST = /^(?:(?:và|rồi|thì|còn|làm|khiến)\s+)*(?:(?:cái|chiếc|cây|hòn|viên|cục|tấm|bọc|gói)\s+(?!xe|thuyền|ghe|xuồng|đò|tàu)|(?:đèn|điện thoại|dép|giày|nón|mũ|dao|gương)(?:\s|$))/;

/**
 * Physical actions the AI tends to flatten, read straight from the narration (rules in docs/HANDOFF.md):
 * a body outdoors lies on the bare ground; someone chased runs IN FRONT of the chaser; going into the water is shown.
 */
export const stageFromText = (beats: Beat[], texts: string[]): number => {
  let n = 0;
  let cradled: {name: string; place: string} | null = null;
  for (const b of beats) {
    const t = String(texts[b.i] ?? "").toLowerCase();
    if (!b.present.length) continue;
    const before = JSON.stringify([b.present, b.act, b.stumble]);
    // a baby in a cradle is alive: the cradle prop draws it, so it is never laid on the ground as a figure
    const lies = (p: string) => ["lie", "wake", "corpse"].includes(b.act[p] ?? "");
    const baby = IN_CRADLE.test(t)
      ? b.present.find(lies)
      : b.present.find((p) => cradled?.name === p && cradled.place === b.place && lies(p));
    if (baby) {
      cradled = {name: baby, place: b.place};
      b.present = b.present.filter((p) => p !== baby);
      delete b.act[baby];
      delete b.mood[baby];
      b.props = [...new Set(["cradle", ...(b.props ?? [])])];
      b.empty = b.present.length === 0;
    }
    const who = b.present;
    if (!who.length) {
      n++;
      continue;
    }
    // no beds outdoors: whoever "lies" there is a body on the ground; whoever wakes up there is alive and on their feet
    if (!b.indoor)
      for (const p of who) {
        if (b.act[p] === "lie") b.act[p] = "corpse";
        else if (b.act[p] === "wake") b.act[p] = "scared";
      }
    if (!b.indoor && /(^|\s)(xác|thi thể|tử thi)(\s|[,.]|$)/.test(t) && who.length === 1 && b.act[who[0]] === "stand") b.act[who[0]] = "corpse";
    if (!b.indoor && who.length >= 2 && /(đuổi (đánh|theo|bắt|giết|chém)|bị[^,.]{0,24}đuổi|rượt)/.test(t)) {
      const bi = t.indexOf(" bị ");
      const named = bi > 0 ? who.find((p) => t.slice(0, bi).endsWith(p.toLowerCase())) : undefined;
      const victim = named ?? who.find((p) => ["flee", "fall", "scared"].includes(b.act[p] ?? "")) ?? who[0];
      const chaser = who.find((p) => p !== victim)!;
      b.act[victim] = "flee";
      b.act[chaser] = "chase";
      b.mood[victim] = "shock";
      b.stumble = /(ngã|té|vấp|trượt chân)/.test(t);
    } else {
      // judged clause by clause: "tôi ngã ngửa ra sau, cái đèn pin rơi tõm xuống nước" drops the torch, not the man
      // sleepless = eyes open
    if (/(không|chẳng|khó)( sao| tài nào| thể| thể nào)? (ngủ|chợp mắt)( được| nổi)?|thao thức|trằn trọc/.test(t)) for (const n of who) if (b.act[n] === "lie" && b.mood[n] !== "shock") b.mood[n] = "confused";
    // indoors there is no water to fall into ("hạ giọng xuống nước nài nỉ" = gives in)
      const wet = (b.indoor ? "" : t).split(/[,.;!?]/).map((c) => c.trim()).filter((c) => INTO_WATER.test(c) || (b.set === "water" && GOES_UNDER.test(c)));
      if (wet.some((c) => !THING_FIRST.test(c))) {
        const victim = who.find((p) => ["sink", "fall", "scared"].includes(b.act[p] ?? "")) ?? who[0];
        b.act[victim] = "sink";
        b.mood[victim] = "shock";
      } else if (wet.length) {
        // only an object went in: nobody goes under, even if the AI said so
        for (const p of who) if (b.act[p] === "sink") b.act[p] = /(^|\s)(ngã|té)(\s|[,.]|$)/.test(t) ? "fall" : "scared";
      }
    }
    if (JSON.stringify([b.present, b.act, b.stumble]) !== before) n++;
  }
  return n;
};

// ───────────── step 4: beats → stage (code, deterministic) ─────────────
const MODERN = /(office|hospital|school|apartment|cafe|phong_kham|benh_vien|chung_cu|van_phong|truong|xe_|quan_ca_phe)/;
const OUTDOOR_BARE = /(road|duong|field|ruong|grave|nghia_dia|mo_|river|song|rach|water|forest|rung|beach|bien|bridge|cau|swamp|bung|shrine|mieu)/i;
const poseFor = (a: Activity, b: Beat, sb: Storyboard): {pose?: string; motion?: string; face?: string; move?: string; speak?: boolean; lead?: boolean} => {
  const floor = OUTDOOR_BARE.test(b.place) || (sb.era !== "nay" && !MODERN.test(b.place));
  switch (a) {
    case "talk":
      return {pose: "stand", speak: true};
    case "travel":
      return {pose: "travel"};
    case "arrive":
      return {pose: "stand", move: "near"};
    case "leave":
      return {pose: "stand", move: "far", face: "back"};
    case "sit":
      return {pose: floor ? "sit_floor" : "sit"};
    case "eat":
      return {pose: floor ? "sit_floor_eat" : "sit_eat"};
    case "tea":
      return {pose: "sit_floor"};
    case "lie":
    case "wake":
      return {pose: "lie_bed"};
    case "bow":
      return b.target === "altar" || b.target === "grave" ? {pose: "bow_back", face: "back"} : {pose: "bow_respect"};
    case "kneel":
      return b.target === "altar" || b.target === "grave" ? {pose: "kneel_back", face: "back"} : {pose: "kneel_pray"};
    case "kneel_bow":
      return {pose: "stand", motion: "kneel-bow"};
    case "fall":
      return {pose: "stand", motion: "fall"};
    case "flee":
      return {pose: "travel", lead: true, ...(b.stumble ? {motion: "fall"} : {})};
    case "chase":
      return {pose: "travel"};
    case "sink":
      return {pose: "reach", motion: "sink"};
    case "corpse":
      return {pose: "lie_ground"};
    case "sweep":
    case "wash":
    case "hoe":
      return {pose: a};
    case "carry":
      return {pose: "carry_pole"};
    case "cook":
      return {pose: "cook_toss"};
    case "phone_call":
      return {pose: "phone_call"};
    case "read_phone":
      return {pose: "check_phone"};
    case "look_down":
      return {pose: "crouch_inspect"};
    default:
      return {pose: "stand"};
  }
};

/** Is `n` in bed on beat `k`, and sitting up in it? Talking or crying from the bed = sitting up, never lying asleep. */
export const bedState = (beats: Beat[], k: number, n: string): "lying" | "up" | null => {
  const here = (j: number) => beats[j]?.place === beats[k].place && beats[j].present.includes(n);
  const lies = (j: number) => ["lie", "wake"].includes(beats[j].act[n] ?? "");
  const voiced = (j: number) => here(j) && (beats[j].speaker === n || ["talk", "cry"].includes(beats[j].act[n] ?? ""));
  if (lies(k)) {
    if (voiced(k)) return "up";
    // a silent line in the middle of the conversation: stays up
    return (voiced(k - 1) || voiced(k - 2)) && (voiced(k + 1) || voiced(k + 2)) ? "up" : "lying";
  }
  if (!voiced(k)) return null;
  let j = k;
  while (j > 0 && here(j - 1) && !lies(j) && voiced(j)) j--;
  return here(j) && lies(j) ? "up" : null;
};

/**
 * Write the storyboard into the acts: who stands on which side in each scene (and with what age / clothes / hair /
 * hat), and per line the pose, mood, speaking, set piece and crowd. Camera, sound, cards, notes and shadows the
 * director AI chose for a line are kept.
 */
export const applyStoryboard = (acts: any[], sceneLines: {id: string; count: number}[], sb: Storyboard, spirit: boolean): any[] => {
  const byName = new Map(sb.cast.map((c, k) => [c.name, {...c, order: k}]));
  let g = 0;
  for (const sc of sceneLines) {
    const act = acts.find((a) => a.id === sc.id);
    const beats = sb.beats.slice(g, g + sc.count);
    g += sc.count;
    if (!act || !beats.length) continue;
    // the up-to-three people most present in this scene; sides follow the story order (stable across scenes)
    const count = new Map<string, number>();
    for (const b of beats) for (const n of b.present) count.set(n, (count.get(n) ?? 0) + 1);
    const chosen = [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([n]) => n)
      .sort((a, b) => (byName.get(a)?.order ?? 99) - (byName.get(b)?.order ?? 99));
    const slots = ["left", "right", "third"] as const;
    const slotOf = new Map(chosen.map((n, k) => [n, slots[k]]));
    act.fromStoryboard = true; // who is on stage per line is decided here: no "stay on stage" smoothing later
    act.mode = chosen.length >= 3 ? "trio" : chosen.length === 2 ? "duo" : "solo";
    for (const s of slots) {
      for (const k of ["Age", "Gender", "Outfit", "Hair", "Hat"]) delete act[`${s}${k}`];
    }
    delete act.charThird;
    chosen.forEach((n, k) => {
      const c = byName.get(n)!;
      const s = slots[k];
      if (s === "left") act.charLeft = n;
      else if (s === "right") act.charRight = n;
      else act.charThird = n;
      act[`${s}Age`] = c.age;
      act[`${s}Gender`] = c.gender;
      if (c.outfit) act[`${s}Outfit`] = c.outfit;
      if (c.hair) act[`${s}Hair`] = c.hair;
      // hats from what the scene is: out on the road / fields in old times → nón lá; formal at an altar → khăn đóng
      const outdoorWork = beats.filter((b) => b.present.includes(n) && !b.indoor && ["travel", "hoe", "carry", "sweep"].includes(b.act[n] ?? "")).length;
      const formal = beats.some((b) => b.present.includes(n) && (b.target === "altar" || b.crowd === "funeral"));
      act[`${s}Hat`] = sb.era !== "nay" && outdoorWork >= Math.max(1, beats.length / 3) ? "non_la" : formal && c.age === "elder" && c.gender === "m" ? "khan_dong" : "none";
    });
    if (!chosen.length) act.mode = "solo";
    // crowd for the scene if the story says so
    const crowds = beats.map((b) => b.crowd).filter(Boolean) as string[];
    if (crowds.length) {
      act.crowd = crowds.sort((a, b) => crowds.filter((x) => x === b).length - crowds.filter((x) => x === a).length)[0];
      act.crowdCount = 9;
    } else delete act.crowd;
    // per line: keep the director's camera / sound / cards / notes, replace the acting
    const old: any[] = Array.isArray(act.lineBeats) ? act.lineBeats : [];
    act.lineBeats = beats.map((b, li) => {
      const keep: any = {};
      for (const k of ["sfx", "sfxPause", "camera", "tension", "shadow", "card", "ambience", "note"]) if (old[li]?.[k] !== undefined) keep[k] = old[li][k];
      for (const s of slots) {
        const n = chosen[slots.indexOf(s)];
        if (!n) {
          if (s !== "third") keep[s] = {hidden: true}; // nobody in this slot: never a default figure
          continue;
        }
        if (!b.present.includes(n)) {
          keep[s] = {hidden: true};
          continue;
        }
        const a = b.act[n] ?? "stand";
        const bed = bedState(beats, li, n);
        const p = bed === "up" ? {pose: "sit_bed", speak: a === "talk"} : poseFor(a, b, sb);
        let mood = b.mood[n] ?? "serious";
        if (spirit && (mood === "happy")) mood = "serious";
        if (a === "wake") mood = "shock";
        if (a === "lie" && bed !== "up" && mood !== "shock" && mood !== "confused") mood = "sad"; // asleep / resting = eyes shut (confused = lying awake)
        if (a === "corpse") mood = "sad";
        if (["flee", "chase", "sink", "corpse"].includes(a)) keep.camera = "wide"; // the whole action in the picture
        keep[s] = {
          ...(p.pose ? {pose: p.pose} : {}),
          mood,
          ...(p.motion ? {motion: p.motion} : {}),
          ...(p.lead ? {lead: true} : {}),
          ...(p.face ? {face: p.face} : {}),
          ...(p.move && !spirit ? {move: p.move} : {}),
          ...(b.speaker === n || p.speak ? {speak: true} : {}),
        };
      }
      // set piece for this line: a meal, a tea tray, an altar
      const doing = Object.values(b.act);
      const floor = sb.era !== "nay" && !MODERN.test(b.place);
      const piece = b.meal || doing.includes("eat") ? (floor ? "meal_floor" : "meal_table") : doing.includes("tea") ? "tea_floor" : b.target === "altar" && (doing.includes("bow") || doing.includes("kneel")) ? "altar" : null;
      if (piece) keep.setPiece = piece;
      return keep;
    });
    // a set piece shared by most lines of the scene becomes the scene's own (people gather round it)
    const pieces = act.lineBeats.map((x: any) => x.setPiece).filter(Boolean);
    if (pieces.length && pieces.length >= act.lineBeats.length / 2) act.setPiece = pieces[0];
    else delete act.setPiece;
  }
  return acts;
};

/** Per global line: the background hint for the backdrop planner (same place keys, time, what must be visible). */
export const backdropHints = (sb: Storyboard): string[] =>
  sb.beats.map((b) => {
    const lying = Object.values(b.act).some((a) => a === "lie" || a === "wake");
    return `[place=${b.place}; ${b.where}; ${b.time}${b.indoor ? "; indoors" : "; outdoors"}${b.see ? `; show: ${b.see}` : ""}${lying ? "; someone lies in bed (draw NO bed)" : ""}${b.meal ? "; family meal (draw no table, the cast brings the tray)" : ""}]`;
  });
