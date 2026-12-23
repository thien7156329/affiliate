/**
 * Backgrounds for LONG story videos, drawn by code: no image generation at all. For every narration line this picks a
 * set, its props and (for a line about one object with nobody on stage) a close-up, from the storyboard: the AI's
 * "set" / "props" / "insert" picks when present, otherwise keywords from the place key, the description and the line.
 * The same place key always gets the same set and colours.
 */
import {createHash} from "node:crypto";
import {INDOOR_SETS, INSERTS, PROPS, SETS, type DrawnSpec, type InsertKind, type PropKind, type SetKind} from "../../src/shared/figures/scenery/types";
import type {Beat, Storyboard} from "./story_beats";

export type DrawnItem = {line: number; src: null; scene: DrawnSpec};

/** Vietnamese → plain lowercase words separated by single spaces, with a space at both ends for whole-word tests. */
const plain = (s: string) => ` ${s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
/** Lowercase with the accents kept: "mả" (grave) and "má" (mum) must not be confused. */
const marked = (s: string) => ` ${s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const has = (text: string, alts: string) => new RegExp(` (?:${alts})(?= )`, "u").test(text);

// [set, words without accents (place keys, English hints)] — first match wins, so the specific ones come first
const SET_WORDS: [SetKind, string][] = [
  ["vehicle_cab", "cabin|trong xe|trong buong lai|ghe lai|inside (?:the )?(?:car|van|truck|cab)|windshield|dashboard"],
  ["hospital", "benh vien|phong kham|cap cuu|tram xa|nha xac|hospital|clinic|emergency"],
  ["funeral_tent", "dam tang|rap tang|nha tang|le tang|funeral"],
  ["altar_room", "ban tho|phong tho|gian tho|altar room|ancestor"],
  ["khmer_pagoda", "chua khmer|khmer|thap cot|chua co|pagoda"],
  ["swamp_shrine", "mieu am nuong|mieu hoang|giua bung|goc gon|cay gon"],
  ["stilt_interior", "trong nha san|vach nua|mung rach|nha ong sau"],
  ["stilt_house", "nha san|ben rach|san nha san|mai la"],
  ["mekong_canal", "rach mung|luc binh|van khe|miet duoi|song nuoc|xuong|ghe"],
  ["graveyard", "nghia dia|nghia trang|khu mo|ngoi mo|go ma|graveyard|cemetery|tomb|graves?"],
  ["shrine", "mieu|dinh lang|ngoi chua|san chua|cay da|shrine|temple|pagoda|banyan"],
  ["cellar", "ham|ho dat|duoi gam|nha kho|cellar|basement|pit|storage"],
  ["stairs", "cau thang|stairs|staircase"],
  ["hallway", "hanh lang|hallway|corridor"],
  ["kitchen", "bep|nha bep|gian bep|kitchen|stove"],
  ["bedroom", "buong ngu|phong ngu|buong trong|giuong|bedroom|mosquito net"],
  ["office", "van phong|cong ty|lop hoc|truong hoc|phong hoc|office|classroom|school"],
  ["cafe", "quan|tiem|cafe|coffee shop|restaurant|eatery|tea stall|shop"],
  ["market", "cho|phien cho|market"],
  ["beach", "bai bien|bo bien|beach|seaside|sea"],
  ["bridge", "cay cau|chan cau|dau cau|tren cau|bridge"],
  ["forest_road", "rung|rung cao su|quoc lo|duong deo|forest|rubber trees|highway|pine"],
  ["water", "song|bo song|ao|bo ao|suoi|dam sen|kenh|rach|ben do|river|pond|lake|stream|canal"],
  ["field", "dong|ruong|canh dong|nuong|ray|field|paddy"],
  ["back_yard", "vuon|san sau|sau nha|chuong|backyard|back yard|garden"],
  ["city_street", "pho|hem|quan ba|sai gon|thanh pho|cong sat|mat tien|city|street|iron gate|alley"],
  ["village_road", "duong|loi di|ngo|dau xom|village road|path|lane"],
  ["house_front", "san|truoc nha|hien|mai hien|ngoai nha|xom|yard|porch|house exterior"],
];
// the same ideas as the line itself says them (accents kept)
const LINE_WORDS: [SetKind, string][] = [
  ["vehicle_cab", "trong cabin|ôm vô lăng|cầm lái|kiếng chiếu hậu"],
  ["hospital", "bệnh viện|phòng cấp cứu|trạm xá|nhà xác"],
  ["funeral_tent", "đám tang|đám ma|rạp tang|nhà tang lễ"],
  ["altar_room", "bàn thờ|phòng thờ|bát nhang|lư hương"],
  ["khmer_pagoda", "chùa khmer|sư cụ|tháp cốt|vườn chùa"],
  ["swamp_shrine", "miếu âm nương|miếu hoang|gốc gòn|cây gòn"],
  ["stilt_house", "nhà sàn|mép sàn|bến rạch|mái lá"],
  ["mekong_canal", "rạch mưng|lục bình|bè lục bình|vạn khê"],
  ["graveyard", "nghĩa địa|nghĩa trang|ngôi mộ|nấm mộ|gò mả"],
  ["shrine", "ngôi miếu|cái miếu|miếu|ngôi chùa|cây đa"],
  ["stairs", "cầu thang"],
  ["hallway", "hành lang"],
  ["kitchen", "nhà bếp|gian bếp|dưới bếp|trong bếp|bếp lửa|nấu cơm|nấu cháo"],
  ["bedroom", "buồng ngủ|phòng ngủ|lên giường|trên giường|trùm mền"],
  ["cellar", "dưới hầm|cái hầm|nhà kho"],
  ["bridge", "cây cầu|qua cầu|chân cầu|đầu cầu"],
  ["beach", "bãi biển|bờ biển"],
  ["forest_road", "rừng cao su|rừng|quốc lộ|đường đèo"],
  ["water", "bờ sông|con sông|dưới sông|bờ ao|dưới ao|con suối|bến đò"],
  ["field", "ngoài đồng|cánh đồng|đám ruộng|ngoài ruộng"],
  ["market", "ngoài chợ|đi chợ|phiên chợ"],
  ["cafe", "quán nước|quán cà phê|quán"],
  ["back_yard", "ngoài vườn|sau vườn|sân sau|sau nhà"],
  ["house_front", "ngoài sân|trước nhà|trước hiên|ngoài hiên"],
  ["village_road", "đường làng|ngoài đường|trên đường|đầu hẻm|đầu ngõ"],
];

const PROP_PLAIN: [PropKind, string][] = [
  ["van", "van|ambulance|hearse|xe tang|xe cuu thuong"],
  ["bus", "bus|coach|xe khach"],
  ["truck", "truck|lorry|xe tai"],
  ["motorbike", "motorbike|motorcycle|scooter|xe may"],
  ["coffin", "coffin|casket|quan tai|co quan"],
  ["grave", "grave|graves|tombstone"],
  ["dark_row", "shadows in a row|row of shadows|shadow figures|silhouettes"],
  ["dark_figure", "shadow figure|dark figure|silhouette|dark shape|ghostly figure"],
  ["flames", "house fire|on fire|blaze|in flames|burning house"],
  ["altar", "altar"],
  ["boat", "boat|sampan"],
  ["cradle", "cradle"],
  ["banyan", "banyan"],
  ["well", "water well|stone well"],
  ["lantern", "lantern|lanterns"],
  ["sign", "road sign|signboard"],
  ["rain", "rain|raining|rainy|storm"],
  ["fog", "fog|foggy|mist|misty"],
  ["boxes", "boxes|cartons|packing"],
  ["bubbles", "bubbles"],
];
const PROP_LINE: [PropKind, string][] = [
  ["van", "xe tang|xe cứu thương"],
  ["bus", "xe khách|xe đò"],
  ["truck", "xe tải"],
  ["motorbike", "xe máy|xe gắn máy|chiếc honda"],
  ["coffin", "quan tài|cỗ quan|cái hòm|nắp hòm|cỗ áo"],
  ["grave", "ngôi mộ|nấm mộ|nấm mồ"],
  ["dark_row", "bảy cái bóng|những cái bóng|mấy cái bóng"],
  ["dark_figure", "bóng người|bóng đen|cái bóng|bóng ai"],
  ["flames", "bốc cháy|đang cháy|lửa cháy|cháy rụi"],
  ["boat", "chiếc ghe|con đò|chiếc xuồng"],
  ["cradle", "cái nôi|chiếc nôi|trong nôi"],
  ["banyan", "cây đa|cây đề"],
  ["well", "giếng"],
  ["lantern", "lồng đèn|đèn lồng"],
  ["rain", "trời mưa|cơn mưa|mưa lớn|mưa phùn|mưa tầm tã"],
  ["fog", "sương"],
  ["boxes", "thùng các tông|thùng giấy"],
  ["bubbles", "bọt nước|sủi bọt|bọt khí"],
  ["blood_moon", "trăng máu|trăng đỏ|trăng ngả đỏ|đỏ như máu"],
  ["hyacinths", "lục bình|hoa lục bình|bè lục bình"],
  ["spirit_mirror", "gương âm|soi gương|khlok chnam|tấm gương|mảnh vỡ"],
];

const INSERT_LINE: [InsertKind, string][] = [
  ["phone", "điện thoại|cuộc gọi"],
  ["notice", "tìm thân nhân|tờ thông báo|cáo phó"],
  ["letter", "lá thư|bức thư|tờ giấy|tờ di chúc|cuốn sổ"],
  ["photo", "tấm ảnh|tấm hình|di ảnh|bức ảnh"],
  ["padlock", "ổ khóa|ổ khoá"],
  ["key", "chìa khóa|chìa khoá"],
  ["incense", "bát nhang|nén nhang|cây nhang|lư hương"],
  ["oil_lamp", "đèn dầu|ngọn đèn"],
  ["door", "cánh cửa"],
  ["clock", "đồng hồ"],
  ["calendar", "tờ lịch"],
  ["money", "tiền|cọc bạc"],
  ["knife", "con dao"],
  ["box", "cái hộp|cái rương|cái tráp"],
  ["shirt", "cái áo|chiếc áo"],
  ["button", "nút áo"],
  ["bowl", "chén cơm|tô cháo|chén cháo"],
  ["map", "cây số"],
];

const seedOf = (key: string) => parseInt(createHash("sha1").update(key).digest("hex").slice(0, 6), 16);

const matchSet = (words: [SetKind, string][], text: string): SetKind | null => words.find(([, alts]) => has(text, alts))?.[0] ?? null;

/** Set of a place from the storyboard: AI pick → the place key → its description → what the picture must show → the line. */
const setForBeat = (b: Beat, line: string, era: string): SetKind => {
  if (b.set && (SETS as readonly string[]).includes(b.set)) return b.set as SetKind;
  const found = matchSet(SET_WORDS, plain(b.place)) ?? matchSet(LINE_WORDS, marked(b.where)) ?? matchSet(SET_WORDS, plain(`${b.where} ${b.see ?? ""}`)) ?? matchSet(LINE_WORDS, marked(line));
  const set: SetKind = found ?? (b.indoor ? "main_room" : "house_front");
  return set === "main_room" && era === "xua" ? "old_room" : set;
};

const propsFor = (see: string, line: string, picked: string[] | undefined): PropKind[] => {
  const s = plain(see);
  const l = marked(line);
  const found = [
    ...(picked ?? []).filter((p): p is PropKind => (PROPS as readonly string[]).includes(p)),
    ...PROP_PLAIN.filter(([, a]) => has(s, a)).map(([p]) => p),
    ...PROP_LINE.filter(([, a]) => has(l, a)).map(([p]) => p),
  ];
  const out = [...new Set(found)];
  const one = out.includes("dark_row") ? out.filter((p) => p !== "dark_figure") : out;
  return one.slice(0, 4);
};

const labelFor = (insert: InsertKind | undefined, line: string): string | undefined => {
  const quoted = line.match(/["“]([^"”]{2,60})["”]/)?.[1];
  if (insert === "phone") return line.match(/(?:^|\s)(Má|Mẹ|Ba|Bà|Ngoại|Nội|Anh|Chị)(?=$|[\s,.])/u)?.[1];
  if (insert === "calendar") return line.match(/ngày (\d{1,2})/iu)?.[1];
  if (insert === "map") return line.match(/[^,.]*cây số/iu)?.[0]?.trim();
  return quoted;
};

/**
 * One drawn scene per narration line (identical neighbours are merged). `sb` null (no storyboard): the place is read
 * from the lines themselves and kept until a line names another one.
 */
export const planDrawnScenes = (lines: string[], sb: Storyboard | null): DrawnItem[] => {
  const era = sb?.era ?? (/điện thoại|xe máy|bệnh viện|công ty/iu.test(lines.join(" ")) ? "nay" : "cu");
  const placeSet = new Map<string, SetKind>();
  let set: SetKind = era === "xua" ? "old_room" : "main_room";
  let time: DrawnSpec["time"] = "night";
  let insertRun = 0;
  const out: DrawnItem[] = [];
  let lastKey = "";
  lines.forEach((line, i) => {
    const b = sb?.beats[i];
    const l = marked(line);
    let place: string;
    if (b) {
      place = b.place;
      if (!placeSet.has(place)) placeSet.set(place, setForBeat(b, line, era));
      set = placeSet.get(place)!;
      time = b.time;
    } else {
      set = matchSet(LINE_WORDS, l) ?? set;
      place = set;
      if (has(l, "đêm|tối|khuya|nửa đêm")) time = "night";
      else if (has(l, "chiều|hoàng hôn|chạng vạng")) time = "dusk";
      else if (has(l, "sáng|trưa|ban ngày")) time = "day";
    }
    const lying = Boolean(b && Object.values(b.act).some((a) => a === "lie" || a === "wake"));
    // a bed never stands out in the yard: whoever lies in one is inside the house, even when the place is drawn from outside
    if (lying && !INDOOR_SETS.has(set)) set = set === "stilt_house" || set === "mekong_canal" ? "stilt_interior" : era === "xua" ? "old_room" : "bedroom";
    // a close-up only when nobody is on stage, and never more than two lines in a row
    let insert: InsertKind | undefined;
    const nobody = b ? Boolean(b.empty) : false;
    if (nobody && insertRun < 2) {
      insert = b?.insert && (INSERTS as readonly string[]).includes(b.insert) ? (b.insert as InsertKind) : INSERT_LINE.find(([, a]) => has(l, a))?.[0];
    }
    insertRun = insert ? insertRun + 1 : 0;
    const props = insert ? [] : propsFor(b?.see ?? "", line, b?.props);
    if (time === "night" && !INDOOR_SETS.has(set) && !insert && seedOf(place) % 3 === 0 && !props.includes("fog")) props.push("fog");
    const label = labelFor(insert, line);
    const scene: DrawnSpec = {
      set,
      time,
      era,
      seed: seedOf(place),
      ...(props.length ? {props} : {}),
      ...(insert ? {insert} : {}),
      ...(label ? {label} : {}),
      ...(lying && set === "bedroom" ? {noBed: true} : {}),
    };
    const key = JSON.stringify(scene);
    if (key !== lastKey) out.push({line: i, src: null, scene});
    lastKey = key;
  });
  return out;
};

/**
 * Fix of a finished video: the AI picks set / props / close-up again for the chosen lines, following the viewer's note.
 * Anything it leaves out falls back to the keyword rules.
 */
export const redrawScenes = async (
  lines: string[],
  sb: Storyboard | null,
  note: string,
  run: (prompt: string, timeoutSec: number) => Promise<string | null>,
): Promise<DrawnItem[]> => {
  const prompt = `Bạn chọn bối cảnh vẽ sẵn cho một đoạn phim hoạt hình kể chuyện. Người xem yêu cầu sửa: "${note.slice(0, 600)}"
Với từng câu, chọn:
- "set": CHỈ trong: ${SETS.join(", ")}
- "time": day | dusk | night
- "props": 0–3 thứ trong: ${PROPS.join(", ")}
- "insert": chỉ khi cần quay cận một đồ vật, trong: ${INSERTS.join(", ")}; còn lại null
CÁC CÂU:
${lines.map((l, i) => `${i}. ${l}${sb?.beats[i] ? ` [nơi: ${sb.beats[i].where}; ${sb.beats[i].time}]` : ""}`).join("\n")}
Trả về DUY NHẤT JSON: [{"i":0,"set":"...","time":"...","props":[],"insert":null}]`;
  const raw = await run(prompt, 240).catch(() => null);
  let picks: any[] = [];
  try {
    picks = JSON.parse(raw?.match(/\[[\s\S]*\]/)?.[0] ?? "[]");
  } catch {
    picks = [];
  }
  const beats: Beat[] = lines.map((_, i) => {
    const old: Beat = sb?.beats[i] ?? {i, place: "doan_sua", where: "", time: "night", indoor: true, present: [], act: {}, mood: {}};
    const p = picks.find((x) => Number(x?.i) === i) ?? {};
    const set = (SETS as readonly string[]).includes(p.set) ? (p.set as string) : old.set;
    return {
      ...old,
      // a new place key per chosen set, so the pick is not overridden by the old place's set
      place: set ? `${old.place}_${set}` : old.place,
      set,
      time: p.time === "day" || p.time === "dusk" || p.time === "night" ? p.time : old.time,
      props: Array.isArray(p.props) ? p.props : old.props,
      insert: p.insert ?? old.insert,
      empty: Boolean(p.insert) || old.empty,
    };
  });
  return planDrawnScenes(lines, {era: sb?.era ?? "cu", cast: sb?.cast ?? [], beats});
};

/** Replace lines from..to with the fresh scenes; the line after the stretch gets its old scene back. */
export const spliceScenes = (cur: DrawnItem[], fresh: DrawnItem[], from: number, to: number, total: number): DrawnItem[] => {
  const keep = cur.filter((b) => b.line < from || b.line > to);
  const after = [...cur].sort((a, b) => a.line - b.line).filter((b) => b.line <= to + 1).pop();
  if (after && to + 1 < total && !keep.some((b) => b.line === to + 1)) keep.push({...after, line: to + 1});
  return [...keep, ...fresh.map((b) => ({...b, line: b.line + from}))].sort((a, b) => a.line - b.line);
};
