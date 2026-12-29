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
import { INSERTS, PROPS, SETS } from "../../src/shared/figures/scenery/types";
import {
  sanitizeHexColor,
  sanitizeInlineSvg,
} from "../../src/shared/figures/sanitizeSvg";
import {
  detectStoryWorld,
  inferCrowdAgeFromText,
  inferRoleTraits,
  type StoryWorld,
} from "./story_world";
import { BUILT_IN_HOLD_PROPS } from "./custom_props";

type RunPrompt = (prompt: string, timeoutSec: number) => Promise<string | null>;
type Log = (s: string) => void;

export type Era = "xua" | "cu" | "nay";
export type CastMember = {
  name: string;
  age: "child" | "teen" | "adult" | "middle" | "elder";
  gender: "m" | "f";
  outfit?: string;
  hair?: string;
  ghost?: boolean;
  /** Headwear the story itself gives this person ("bà cụ đội nón lá"): worn in every outdoor scene. */
  hat?: string;
  /** Optional AI-drawn costume base colour (#RRGGBB) when no built-in outfit fits the character. */
  customOutfitColor?: string;
  /** Optional AI-drawn torso costume SVG (local box x:-24..24, y:-34..34, single quotes only). */
  customOutfitSvg?: string;
  /** Optional AI-drawn headwear SVG (local box x:-40..40, y:-52..6, single quotes only). */
  customHatSvg?: string;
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
  "lie", // lying in bed ALIVE: asleep, sick, resting (NEVER use for dead!)
  "wake", // startled awake in bed
  "bow", // joined hands, vái (to a person, an altar, a grave)
  "kneel", // kneeling, praying
  "kneel_bow", // kneels down and bows to the floor
  "fall", // falls down on the floor
  "flee", // runs away from someone who is after them
  "chase", // runs after someone
  "sink", // falls or is dragged INTO water and goes under
  "corpse", // DEAD body (outdoors/floor → lie_ground bare ground; died in bed indoors → dead_bed motionless with pale sheet & dangling arm)
  "sweep",
  "wash",
  "hoe",
  "carry", // carrying a shoulder pole with two buckets — ONLY when the line says "gánh nước / gánh hàng…"
  "cook",
  "phone_call",
  "read_phone",
  "look_down", // bends to look at something on the ground
  "cry",
  "scared",
  "hanging", // hanged figure suspended by rope (horror / tragedy)
  "reach_up", // reaches both hands high overhead (e.g. looping cloth/rope over a high tree branch)
  "climb", // climbs up a tree trunk, ledge or wall
  "lift_heavy", // bends, squats, and hoists a heavy weight/object overhead
  "heave_throw", // picks up a heavy rock/object and slams/throws it down
  "carry_putdown", // lifts a heavy bundle, carries it leaning back, and puts it down
  "leap_joy", // joyful leaping jump in the air
  "crouch_crawl", // lowers smoothly to hands-and-knees crawling/sneaking low forward
  "knockback_fall", // struck/thrown backward violently onto the ground
  "get_up", // pushes off the floor and rises back up from lying down
  "cheer_victory", // energetic celebratory jump and triumphant TA-DA pose
  "pickup_inspect", // crouches to pick up an object from the floor and inspects it closely
  "startle_jump", // sudden terrified jump backward shielding face
  "push_shove", // braces and forcefully shoves/pushes a heavy door or person
  "crawl_scramble", // sits/scrambles backward on the ground in terror
  "collapse_faint", // dizzy clutching head, buckles to knees and collapses fainted on floor
  "dig_chop", // raises both arms high overhead and chops/digs forcefully downward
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
  crowd?:
    | "village"
    | "funeral"
    | "market"
    | "highland"
    | "cadre"
    | "friends"
    | "elders"
    | "kids"
    | "festival"
    | null;
  crowdAge?: "young" | "adult" | "elder" | "child" | "mixed" | null;
  /** Who sits down somewhere in this stretch outdoors: their bench stands there the whole time (filled in by code). */
  seats?: string[];
  /** The line itself tells of laughter: smiles are kept even in a ghost story. */
  cheer?: boolean;
  see?: string; // what the picture must show for this line (objects, marks), English, for the background
  empty?: boolean; // a line about scenery / a letter / a sound: no one on stage
  set?: string; // code-drawn set of this place (long stories), one of SETS
  props?: string[]; // things the line puts in the set, from PROPS
  /** Custom ground/stage objects NOT in PROPS (short Vietnamese names; auto-drawn as 2D SVG props & cached). */
  customProps?: string[];
  hold?: Record<string, string>; // who has what in their hand: built-in StickProp ("oil_lamp", "axe", "book"...) OR short Vietnamese name of any custom handheld object ("bùa giấy vàng", "hũ cốt", "con dao"...)
  insert?: string | null; // close-up of one object when nobody is on stage, one of INSERTS
  stumble?: boolean; // the one fleeing falls at the end of the line
};
export type Storyboard = {
  era: Era;
  world?: StoryWorld;
  cast: CastMember[];
  beats: Beat[];
  /** Auto-drawn & cached 2D SVG markup keyed by custom handheld prop label from `beats[].hold`. */
  handPropSvgs?: Record<string, string>;
};

const OUTFITS = new Set([
  "ao_ba_ba",
  "ao_the",
  "ao_tang",
  "ao_thay_cung",
  "ao_nau_song",
  "ao_va",
  "ao_yem",
  "ao_tho_cam",
  "ao_cham_nu",
  "ao_thay_mo",
  "ao_di_rung",
  "ao_can_bo",
  "ao_cong_an",
  "ao_dai_can",
  "office_shirt",
  "hoodie",
  "teacher_shirt",
  "doctor_coat",
  "uniform",
  "vendor_apron",
  "ao_khan_ran",
  "ao_gi_le",
  "ao_hoc_sinh",
  "ao_tu_than",
  "ao_giao_hang",
  "ao_cong_nhan",
  "ao_len",
  "ao_khoac",
  "ao_do_bo",
  "ao_caro",
  "ao_tap_de",
]);
const HAIRS = new Set([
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
]);
const castHairPool = (age: CastMember["age"], gender: CastMember["gender"], oldTimes: boolean): string[] => {
  if (age === "child") {
    return gender === "f"
      ? oldTimes
        ? ["mai_ngo", "space_buns", "top_tuft", "pigtails"]
        : ["headband_tail", "mai_ngo", "space_buns", "top_tuft", "pigtails"]
      : oldTimes
        ? ["ba_chom", "trai_dao", "tousled"]
        : ["tousled", "trai_dao", "short_crop"];
  }
  if (age === "elder") return gender === "f" ? ["bun_low"] : ["bald"];
  if (age === "middle") {
    return gender === "f"
      ? oldTimes
        ? ["bun_low", "chignon_clip", "curl_bob", "parted_shoulder"]
        : ["curl_bob", "chignon_clip", "parted_shoulder", "bun_low"]
      : oldTimes
        ? ["slick_part", "buzz_cut", "receding_neat", "topknot"]
        : ["slick_part", "receding_neat", "buzz_cut", "short_crop"];
  }
  return gender === "f"
    ? oldTimes
      ? ["braid", "half_up", "ponytail", "long", "bun_top"]
      : ["wolf_bob", "half_up", "ponytail", "wavy_lob", "long", "pigtails", "bun_top"]
    : oldTimes
      ? ["short_crop", "tousled", "comma_hair", "topknot"]
      : ["comma_hair", "undercut_quiff", "tousled", "short_crop"];
};
const MOODS = new Set(["serious", "sad", "shock", "confused", "scheming", "happy", "angry", "cry", "shy", "sleepy", "tired", "celebrate", "love"]);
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
const splitRole = (t: string): { role: string | null; text: string } => {
  const m = /^\s*\{([^}]+)\}\s*(.*)$/s.exec(t);
  return m ? { role: m[1].trim(), text: m[2] } : { role: null, text: t };
};

const castPrompt = (
  topic: string,
  lines: string[],
  worldSummary: string,
) => `Bạn đọc một câu chuyện tiếng Việt sẽ được dựng thành phim hoạt hình người que.
${worldSummary}

Liệt kê NHÂN VẬT THẬT trong truyện (không có người dẫn chuyện, không bịa thêm người). Với mỗi người:
- "name": tên vai ngắn đúng như truyện gọi ("Bà Tư", "Út Lan", "Cu Tí", "Già làng A Páo", "Công an xã", "Bác sĩ Hùng", "Hồn ma ông Hai" nếu là người đã khuất hiện về)
- "age": child (trẻ nhỏ 5–12) | teen (thiếu niên / cháu lớn / học sinh 13–19) | adult (thanh niên 20–34: anh, chị, bạn trẻ, con dâu/rể) | middle (TRUNG NIÊN 35–55: dì, cô, mợ, thím, mẹ, má, chú, bác, bố, ba, cậu — PHẢI tách rõ middle với teen/adult để dì cháu / chú cháu không bị trùng mặt!) | elder (người già 60+: ông, bà, cụ, lão) ; "gender": m | f
- "outfit": một trong ${[...OUTFITS].join(", ")} (KHỚP 100% bối cảnh & vai diễn:
  • vùng cao / dân tộc / núi rừng → ao_tho_cam (nam/nữ thổ cẩm), ao_cham_nu (phụ nữ áo chàm), ao_di_rung (thợ rừng / tìm trầm), ao_thay_mo (thầy mo / già làng vùng cao);
  • công an / cảnh sát / điều tra viên → ao_cong_an; cán bộ xã / kiểm lâm / biên phòng → ao_can_bo; chủ tịch xã / trưởng thôn / trưởng bản / bí thư → ao_dai_can;
  • bác sĩ / y tá → doctor_coat; thầy cúng / bà đồng → ao_thay_cung; sư thầy / ni cô → ao_nau_song; để tang → ao_tang;
  • làng quê đồng bằng xưa / miền Tây → ao_ba_ba / ao_the / ao_va / ao_yem;
  • ĐỔI ĐỒ CHO ĐA DẠNG (đừng cho cả làng mặc ao_ba_ba): nông dân miền Tây → ao_khan_ran (bà ba + khăn rằn); đàn ông lao động / đánh cá / gánh hàng ngày xưa → ao_gi_le; phụ nữ Bắc xưa đi hội / liền chị / cô gái làng → ao_tu_than; người nấu bếp / nội trợ → ao_tap_de; học sinh (cu / nay) → ao_hoc_sinh; shipper / xe ôm → ao_giao_hang; công nhân / thợ hồ → ao_cong_nhan; mẹ, cô, bà mùa lạnh → ao_len;
  • truyện đời nay / thành phố → office_shirt / hoodie / ao_caro / ao_khoac, phụ nữ ở nhà → ao_do_bo; ông bà lớn tuổi LUÔN mặc đồ truyền thống hoặc đồ vùng cao trừ khi là bác sĩ/công an)
- "hair" (tuỳ chọn): ${[...HAIRS].join(", ")}
- TỰ VẼ TRANG PHỤC / MŨ KHI KHÔNG CÓ SẴN (tuỳ chọn — CHỈ thêm khi vai có trang phục/mũ đặc thù không có trong danh sách trên, vd lính cứu hỏa, bệnh nhân áo sọc bệnh viện, cha xứ, thợ lặn, thợ rèn…):
  • "customOutfitColor": mã màu hex áo chính ("#DC2626", "#38BDF8"…)
  • "customOutfitSvg": thẻ SVG 2D (CHỈ dùng dấu nháy đơn '...', khung tọa độ x từ -24 đến 24, y từ -34 đến 34, gốc 0,0 là giữa thân áo) vẽ chi tiết cổ áo/cúc/túi/dải phản quang/huy hiệu
  • "customHatSvg": thẻ SVG 2D (CHỈ dùng dấu nháy đơn '...', khung x từ -40 đến 40, y từ -52 đến 6, gốc 0,0 là tâm đầu, đỉnh đầu ở y=-32) vẽ mũ/nón/khăn đặc thù
Và "era": "xua" (ngày xưa, chưa có điện) | "cu" (thập niên 70–90 ở quê) | "nay" (có điện thoại, xe máy, bệnh viện, công an hiện đại, đời nay). Mặc định "xua" nếu truyện không nói.
Trả về DUY NHẤT JSON: {"era": "...", "cast": [{"name": "...", "age": "...", "gender": "...", "outfit": "...", "hair": "..."}]}

TÊN TRUYỆN / Ý TƯỞNG: ${topic.slice(0, 300)}
TRUYỆN:
${lines
  .map((l, i) => `${i + 1}. ${l}`)
  .join("\n")
  .slice(0, 24000)}`;

const beatsPrompt = (
  cast: CastMember[],
  era: Era,
  worldSummary: string,
  lines: { i: number; text: string; role: string | null }[],
  before: Beat[],
) => `Bạn là trợ lý đạo diễn, ghi BẢNG PHÂN CẢNH cho phim hoạt hình người que từ một câu chuyện (lời người kể).
${worldSummary}
Với MỖI câu bên dưới, ghi đúng sự thật trong câu (không bịa, không thêm việc truyện không nói):
- "place": mã nơi chốn ngắn, KHÔNG DẤU, giữ NGUYÊN mã mỗi lần truyện quay lại nơi đó (vd "nha_ba_tu_gian_giua", "vuon_sau", "duong_lang")
- "where": nơi đó trông thế nào (vài chữ tiếng Việt), "time": day | dusk | night, "indoor": true/false
- "present": tên những người ĐANG CÓ MẶT ở cảnh của câu này (lấy đúng tên trong danh sách nhân vật).
  QUY TẮC LIỀN MẠCH NHÂN VẬT (TUYỆT ĐỐI KHÔNG NHẢY RA GIỮA CHỪNG / CHỚP ẨN HIỆN):
  • Trong CÙNG MỘT NƠI CHỐN liên tục, mọi NGƯỜI SỐNG đã ở trong cảnh PHẢI có mặt NGAY TỪ CÂU ĐẦU của nơi đó và GIỮ NGUYÊN cho tới khi CHUYỂN CẢNH sang nơi khác (KHÔNG bỏ bớt người nghe khi người kia nói, KHÔNG để người sống tự dưng hiện ra giữa chừng!).
  • CHỈ cho người sống vào/ra giữa cảnh khi truyện thực sự kể họ đẩy cửa bước vào (act: "arrive") hoặc bỏ đi ra khỏi phòng (act: "leave" / "flee").
  • RIÊNG BÓNG MA / HỒN MA là ngoại lệ duy nhất: được phép hiện ra và tan biến đúng câu truyện kể.
  • Chỉ đặt "empty": true và "present": [] khi câu đó là cảnh quay cận đồ vật ("insert") hoặc cả phân đoạn là cảnh thiên nhiên không có ai.
- "speaker": tên người nói nếu câu là lời thoại của người đó (câu có {Tên vai} ở đầu là lời của vai đó), còn lại null
- "act": mỗi người có mặt đang làm gì, CHỈ chọn trong: ${ACTIVITIES.join(", ")}
  (đang ăn cơm → eat; ngồi uống trà → tea; ngồi nói chuyện / ngồi nghe → sit; ĐANG SỐNG ngủ / ốm nằm trên giường → lie; giật mình tỉnh dậy → wake; ĐÃ CHẾT / tắt thở / xác chết nằm trên giường hoặc dưới đất / ngoài trời → corpse (PHẢI tách bạch rõ: ngủ còn sống = lie, đã chết / xác = corpse, TUYỆT ĐỐI KHÔNG dùng lie cho người đã chết!); treo cổ / xác treo lơ lửng → hanging; chắp tay vái → bow; quỳ khấn → kneel; quỳ lạy rạp xuống → kneel_bow; ngã → fall; trúng đòn văng ngửa / bị hất văng → knockback_fall; lồm cồm chống tay đứng dậy → get_up; choáng váng khuỵu gối ngất xỉu → collapse_faint; giật bắn mình nhảy lùi → startle_jump; ngã ngồi lết lùi sợ hãi → crawl_scramble; cúi thấp bò tới rình mò → crouch_crawl; cúi nhặt vật soi xét → pickup_inspect; nâng vật nặng qua đầu → lift_heavy; bê chồng đồ nặng đặt xuống → carry_putdown; nhấc đá quăng đập → heave_throw; xô đẩy / đẩy cửa nặng → push_shove; bổ củi / đào đất / chặt cây → dig_chop; nhảy bật vui sướng → leap_joy; ăn mừng chiến thắng → cheer_victory; đi đường → travel; bị đuổi đánh / bỏ chạy → flee, người đuổi theo → chase; rơi / bị kéo chìm XUỐNG NƯỚC → sink; đi vào / lại gần → arrive; bỏ đi → leave; người đang đứng nói → talk; người đang đứng nghe → stand).
  LUẬT DÀN CẢNH (người xem đã góp ý, KHÔNG được lặp lại lỗi):
  · carry = GÁNH HAI XÔ bằng đòn gánh, CHỈ dùng khi câu nói gánh nước / gánh hàng. Bưng, bê, xách, cầm rìu, cầm cưa, bế người → KHÔNG dùng carry.
  · Nhiều người phụ việc nhà (dọn mâm, nấu cơm, dọn dẹp): MỖI NGƯỜI MỘT VIỆC KHÁC NHAU (sweep, wash, cook, carry_putdown, stand…), không để cả nhóm làm cùng một động tác.
  · Đi xe: từ lúc lên xe tới lúc truyện nói xuống xe, dùng "travel" khi xe chạy và "stand" khi dừng xe nói chuyện (hình tự giữ chiếc xe). KHÔNG xen sit / crouch vào giữa chuyến đi.
  · Thăm người ốm: người ốm đang nói chuyện hoặc nghe bạn nói thì act là "talk" / "wake" (tỉnh, ngồi tựa trên giường), KHÔNG phải "lie". "lie" chỉ khi truyện nói đang ngủ hoặc mê man.
  · Người đã ngã bất tỉnh thì các câu sau vẫn nằm đó, KHÔNG đứng dậy, cho tới khi được đưa đi hoặc tỉnh lại.
  · Sợ hãi chỉ thể hiện trên NÉT MẶT: mood "shock", act giữ nguyên stand / sit. KHÔNG nhảy giật mình (startle_jump), KHÔNG lết lùi (crawl_scramble), KHÔNG ôm đầu, ôm mặt. Chỉ dùng flee khi câu kể là họ CHẠY THẬT; câu giục nhau chạy thì chưa chạy.
  · Đi đường: mọi người cùng đi phải cùng "travel" ở mọi câu trên đường, kể cả câu thoại; không để một người đứng yên cạnh người đang đi. "xua đuổi", "đánh đuổi" KHÔNG phải flee / chase.
  · Chơi cầu cơ / đánh bài / xem chung một món đồ: mọi người ngồi quây quanh món đó, act "sit" ở mọi câu của cảnh chơi (hình tự đặt bàn cầu cơ ở giữa và cận cảnh ngón tay khi con cơ chạy). Câu kể đứng dậy, thu dọn, ra về thì chuyển sang stand / leave.
  · Đi vào, đi ra: đi bộ từ tốn (arrive / leave), không chạy nếu truyện không nói chạy.
  · "Cúi gằm mặt", "nghẹn ngào", "đau lòng" là nét mặt: act giữ nguyên stand / sit, KHÔNG đổi sang crouch.
  · Ai làm hoặc nói trong câu thì phải có trong "present", kể cả vai phụ (người mẹ, hàng xóm, người giả dạng). Người đang mất tích, đã về, chưa tới thì KHÔNG ghi.
  · Bệnh nhân ở trên giường suốt cảnh (act "lie" hoặc "sit"), trừ khi truyện nói xuống giường.
  · Họp dân, đưa tang: "crowdAge" đúng tuổi; truyện nói mọi người đã về hết thì "crowd": null.
  · Quần áo được tả trong truyện ("mặc nguyên cây trắng") phải giữ đúng ở mọi câu của khoảng thời gian đó, kể cả các câu trước lời tả.
  · Đi ô tô: "set": "vehicle_cab", mọi người act "sit". "props" chỉ gồm đồ mà câu chuyện dùng tới, KHÔNG gắn motorbike chỉ vì câu có chữ "xe".
  · "present" chỉ gồm người thật sự có mặt: truyện nói "một mình" thì chỉ một người.
  QUAN TRỌNG VỀ TƯ THẾ NGỒI / NẰM / QUỲ: nếu câu trước nhân vật đang ngồi (sit / eat / tea), đang nằm (lie) hay đang quỳ (kneel), mà sang câu này họ NÓI CHUYỆN hoặc NGHE trong cùng căn phòng và truyện KHÔNG nói đứng dậy → PHẢI GIỮ NGUYÊN sit / eat / tea / lie / kneel (chỉ đặt "speaker": tên họ để mở miệng nói), KHÔNG đổi sang "talk" hay "stand"!
- "mood": mỗi người có mặt: serious | sad | shock | confused | scheming | happy | angry | cry | shy | sleepy | tired | celebrate | love
- "target": nếu có bow / kneel: altar (bàn thờ, miếu, vong linh) | grave (nghĩa địa, mộ) | person (cha mẹ, ông bà, người còn sống — KHÔNG cầm nhang, chỉ chắp tay bái/chào!) ; còn lại null
- "meal": true nếu cảnh đang có mâm cơm / bữa ăn
- "crowd": village | funeral | market | highland | cadre | friends | elders | kids | festival nếu cảnh đông người. CHỈ GẮN khi chính lời kể ở nơi đó nhắc tới nhiều người (bà con, hàng xóm, cả làng, xúm lại, đông nghịt, đám cưới, phiên chợ đông…). Truyện KHÔNG nhắc thì để null, dù là chợ, bến đò, quán nước hay sân đình: chỉ vẽ đúng các nhân vật có mặt (hội làng / lễ hội → festival, nhóm bạn trẻ / sinh viên / thanh niên / đồng nghiệp → friends, các cụ già / bô lão → elders, lũ trẻ con / học sinh nhỏ → kids, cả làng đủ lứa tuổi → village, dân bản vùng cao → highland, đoàn cán bộ/công an/kiểm lâm → cadre, đám tang → funeral, chợ → market), còn lại null
- "crowdAge" (khi có "crowd"): young (chỉ người trẻ, KHÔNG lẫn người già) | adult (trung niên/trưởng thành) | elder (chỉ người già, KHÔNG lẫn người trẻ) | child (chỉ trẻ con) | mixed (đủ lứa tuổi). BẮT BUỘC chọn khớp nội dung: bạn bè/thanh niên → "young", các cụ/bô lão → "elder", lũ trẻ → "child"!
- "see": tiếng Anh, 3–12 chữ: thứ hình nền PHẢI có ở câu này (đồ vật, dấu vết, ánh sáng) — không tả người
- "set": cảnh vẽ sẵn KHỚP ĐÚNG NƠI CHỐN & ĐÚNG indoor/outdoor, chọn trong: ${SETS.join(", ")} HOẶC **ƯU TIÊN ĐẶT "custom"** mỗi khi địa điểm thực tế trong truyện có bố cục/kiến trúc đặc thù KHÔNG KHỚP sát với các cảnh vẽ sẵn (vd xưởng nhang, chuồng heo/trại chăn nuôi, nhà máy, công trường, đồn công an, phòng hỏi cung, nhà thờ, phòng trọ chật, nhà nghỉ, ga tàu, bến phà lớn, lò gạch, trại hòm, tiệm tạp hóa, quán nhậu…) → hệ thống sẽ TỰ VẼ SVG bối cảnh 1920×1080 MỚI RIÊNG khớp 100% mô tả "where" + "see", KHÔNG ép nhét vào các phòng cũ không liên quan!
  • GIÀU NGHÈO PHẢI KHỚP TRUYỆN: truyện nói gia đình đó GIÀU (phú hộ, ông bà chủ, có xe hơi, có người làm…) → MỌI cảnh ở nhà họ dùng rich_house_interior / rich_house_yard, TUYỆT ĐỐI KHÔNG dùng old_room, rural_red_yard, back_yard; nhà nghèo → rural_mud_interior / rural_mud_yard. Giữ nguyên suốt truyện.
  • Trong nhà (indoor=true): dinh_interior (gian thờ trong đình làng), main_room (nhà hiện đại/thường), old_room (nhà gỗ xưa), rich_house_interior (phòng khách nhà giàu: đèn chùm, hoành phi, tủ chè, ghế gụ), rural_tiled_house (ngôi nhà làng quê lót gạch men/gạch bông, ốp gạch chân tường, có tủ thờ & cửa mở ra sân vườn), rural_mud_interior (bên trong nhà tranh vách đất nền đất nện xưa), highland_interior (trong nhà sàn dân tộc có bếp lửa/thổ cẩm), stilt_interior (trong nhà sàn miền Tây), rustic_altar (bàn thờ gỗ mộc đơn sơ của nhà nghèo / nhà nông bình thường ngày xưa — gỗ mộc mộc mạc, vách đất/ván gỗ, đèn dầu hột vịt, bát nhang gốm, mâm chuối), ancient_altar (bàn thờ cổ nhà giàu / địa chủ / từ đường / nhà thờ họ — cột gỗ lim, cửa võng thếp vàng, bài vị, đỉnh đồng, đôi hạc đồng), altar_room (phòng thờ/bàn thờ trung lưu/hiện đại), bedroom (buồng ngủ), kitchen (nhà bếp), hallway, stairs, cellar (hầm/kho), hospital (bệnh viện/phòng khám), cafe, office, vehicle_cab (trong xe).
  • Ngoài trời (indoor=false): dinh_yard (sân đình làng Bắc Bộ), dinh_back (cây Đề sau đình), pond_nghe (ao làng trước đình), gao_tree (cây gạo), da_tree (cây đa cổng làng), battlefield (chiến trường xưa), gate_yard (sân nhà nhìn ra cổng sắt), rich_house_yard (sân biệt thự hai tầng nhà giàu, có ô tô), mountain_village (bản làng vùng cao/nhà sàn sườn núi/ruộng bậc thang), deep_jungle (rừng già/rừng thiêng/tìm trầm/Trường Sơn), mountain_stream (suối đá/thác nước rừng), mountain_cave (hang đá/vách núi/miếu đá), rural_red_yard (sân trước nhà làng quê lót gạch men đỏ, mái ngói 3 gian, giàn hoa giấy & hàng cau), rural_mud_yard (sân đất nện trước ngôi nhà tranh vách đất xưa có cây rơm vàng, hàng rào tre, cửa chống nạng & lu nước), house_front (sân trước nhà), back_yard (vườn sau), village_road (đường làng), forest_road (đường rừng cao su/đèo), city_street, bridge, field, water (sông/ao), graveyard (nghĩa địa/mộ), shrine (miếu/chùa), communal_house (đình làng/sân đình/hội làng), village_well (giếng làng đầu xóm), lotus_pond (đầm sen/ao sen), river_ferry (bến đò ngang), tea_stall (quán nước chè gốc đa ven đường), veggie_garden (vườn rau, giàn bầu bí), harvest_yard (sân phơi thóc mùa gặt), brick_lane (ngõ gạch/cổng làng), old_town (phố cổ), funeral_tent, market, beach, mekong_canal, stilt_house, khmer_pagoda, swamp_shrine.
  (QUAN TRỌNG: cùng 1 nơi nhưng đi từ ngoài sân vào trong nhà phải đổi indoor & đổi "set" tương ứng, không giữ set ngoài trời khi đã vào nhà!)
- "props": 0–4 thứ thuộc bối cảnh này, CHỈ chọn trong: ${PROPS.join(", ")} (vật nuôi làng quê — BẮT BUỘC gắn khi câu nhắc tới: pig = con heo/lợn, cow = con bò vàng, buffalo = con trâu, dog = con chó, cat = con mèo, chicken = đàn gà trống mái con, duck = cặp vịt; đạo cụ rừng/tâm linh: campfire = đống lửa rừng, bamboo_torch = đuốc tre, spirit_totem = cột nêu/bùa vải đỏ, agarwood_tree = cây dó bầu trầm hương, gui_basket = gùi mây, dark_figure = bóng người lạ / ma, dark_row = nhiều bóng đứng hàng). QUY TẮC ĐỒ VẬT: RIÊNG bóng ma (dark_figure / dark_row) được phép hiện/ẩn giữa cảnh, còn MỌI đồ vật khác (cây đa, giếng, quan tài, xe cộ, con vật, mâm cơm "meal", đám đông "crowd"…) phải GIỮ XUYÊN SUỐT TỪ CÂU ĐẦU ĐẾN CÂU CUỐI của nơi đó, chỉ thay đổi khi CHUYỂN CẢNH!
- "customProps": 0–3 tên ngắn tiếng Việt của ĐỒ VẬT QUAN TRỌNG ĐẶT TRÊN MẶT ĐẤT/SÀN trong câu chuyện mà KHÔNG CÓ trong danh sách "props" (vd ["chum sành cổ", "rương gỗ cũ", "tượng đá"]) — hệ thống sẽ TỰ VẼ SVG đặt lên sân khấu và giữ xuyên suốt nơi đó! Không có đồ lạ thì [].
- "hold": ai ĐANG CẦM ĐỒ VẬT GÌ TRÊN TAY: dùng mã có sẵn ("oil_lamp" đèn dầu, "incense" nhang, "axe" rìu, "chainsaw" máy cưa, "crowbar" xà beng, "rattle" lục lạc, "book" sách, "phone" điện thoại, "fan" quạt, "thermos" phích nước, "water_bottle" chai nước, "bowl" bát, "wine_cup" chén rượu, "sword" kiếm, "scroll" cuộn giấy, "money" tiền) HOẶC ghi trực tiếp tên ngắn tiếng Việt cho BẤT KỲ ĐỒ CẦM TAY LẠ NÀO chưa có sẵn (vd {"Thầy cúng": "bùa giấy vàng", "Bà Tư": "hũ cốt sành", "Anh Ba": "con dao bầu", "Chị Lan": "chiếc gương soi"}) → hệ thống sẽ TỰ VẼ SVG cầm gọn trên tay nhân vật! Không ai cầm gì thì {}. Ghi ở MỌI câu từ lúc cầm tới lúc đặt xuống hoặc đưa người khác. "lantern" trong "props" CHỈ là lồng đèn giấy đỏ treo ngày hội, KHÔNG dùng cho đèn dầu cầm tay.
- "insert": CHỈ khi "empty": true và câu nói về MỘT đồ vật cần quay cận: ${INSERTS.join(", ")}; còn lại null
Giữ mạch: nơi chốn, người có mặt, đồ vật tĩnh, mâm cơm và đám đông KHÔNG chớp ẩn hiện giữa chừng trong cùng một cảnh — 1 là chuyển cảnh hẳn, 2 là render sẵn từ đầu cảnh.

THỜI ĐẠI: ${era}
NHÂN VẬT: ${cast.map((c) => `${c.name} (${c.age}, ${c.gender})`).join("; ")}
${before.length ? `NGAY TRƯỚC ĐÓ (để nối mạch): ${JSON.stringify(before.slice(-3).map(({ i, place, present, act }) => ({ i, place, present, act })))}\n` : ""}
CÁC CÂU:
${lines.map((l) => `${l.i}. ${l.role ? `{${l.role}} ` : ""}${l.text}`).join("\n")}

Trả về DUY NHẤT JSON: [{"i": <số câu>, "place": "...", "where": "...", "time": "...", "indoor": true, "present": [], "speaker": null, "act": {}, "mood": {}, "target": null, "meal": false, "crowd": null, "see": "...", "empty": false, "set": "...", "props": [], "customProps": [], "hold": {}, "insert": null}] — đủ một phần tử cho mỗi câu.`;

const checkPrompt = (
  cast: CastMember[],
  worldSummary: string,
  lines: { i: number; text: string; role: string | null }[],
  beats: Beat[],
) => `Bạn là người KIỂM TRA bảng phân cảnh của một phim hoạt hình kể chuyện. So từng câu truyện với dòng phân cảnh của nó.
${worldSummary}
Tìm những dòng SAI so với câu:
1) Nhân vật & hành động: thiếu người đang có mặt hoặc thừa người không có mặt; nhân vật bị chớp ẩn/hiện hoặc nhảy ra giữa chừng trong cùng 1 nơi chốn dù truyện không nói họ mới bước vào/rời đi (PHẢI có mặt sẵn từ câu đầu của nơi đó và giữ xuyên suốt tới khi chuyển cảnh, trừ khi thực sự arrive/leave); sai người nói; hành động không khớp động từ trong câu; nhân vật đang ngồi (sit/eat/tea) hay nằm/quỳ mà tự dưng đổi sang "talk"/"stand" khi nói chuyện dù truyện không nói đứng dậy (PHẢI giữ nguyên sit/eat/tea/lie/kneel); tránh chớp tắt "empty: true" ở câu lẻ giữa cùng 1 nơi có nhân vật (trừ cảnh quay cận "insert"); kiểm tra độ tuổi đám đông ("crowd" & "crowdAge"): nhóm bạn trẻ/thanh niên/sinh viên PHẢI dùng crowd="friends" hoặc crowdAge="young" (KHÔNG lẫn người già), nhóm các cụ/bô lão PHẢI dùng crowd="elders" hoặc crowdAge="elder" (KHÔNG lẫn người trẻ), lũ trẻ con PHẢI dùng crowd="kids" hoặc crowdAge="child", và giữ crowd/meal xuyên suốt cảnh ở nơi đó.
2) Khung cảnh, đạo cụ cầm tay & vật thể trên nền ("set", "indoor", "time", "props", "customProps", "hold"): "set" KHÔNG KHỚP nội dung câu (vd truyện ở bản làng/rừng già/hang đá/suối/bệnh viện mà lại chọn old_room hay village_road; nếu địa điểm đặc thù không có trong danh sách thì đặt "set": "custom" để hệ thống tự vẽ riêng); "indoor" trái ngược với "set" (nhân vật ở trong nhà mà set ngoài trời hoặc ngược lại); sai giờ (đêm/chiều/sáng); thiếu props quan trọng (lửa trại, đuốc, cây dó bầu, quan tài, bóng ma, hoặc con vật được nhắc tới: pig, cow, buffalo, dog, cat, chicken, duck…); thiếu "customProps" khi câu nhắc vật thể quan trọng đặt trên nền/bàn/sân mà không có trong danh sách "props" (vd ["chum sành cổ"], ["rương gỗ cũ"], ["chuông gió tre"]); thiếu "hold" khi câu nói nhân vật đang cầm/mang/rút/giơ một dụng cụ hoặc đồ vật (dùng id có sẵn nếu trùng, nếu là đồ lạ thì ghi thẳng tên tiếng Việt ngắn gọn như "bùa giấy vàng", "dao rựa", "hũ cốt gốm", "xẻng sắt", "chiếc gương đồng" để hệ thống tự vẽ SVG gắn vào tay nhân vật, và giữ suốt các câu còn cầm).
Hoạt động hợp lệ: ${ACTIVITIES.join(", ")}.
Cảnh vẽ sẵn ("set") hợp lệ: ${SETS.join(", ")}, custom.
Đạo cụ ("props") hợp lệ: ${PROPS.join(", ")} ("lantern" chỉ là lồng đèn giấy đỏ treo; đèn dầu / đèn bão cầm tay thì ghi "hold": {"Tên": "oil_lamp"} ở mọi câu người đó còn cầm).
Nhân vật: ${cast.map((c) => c.name).join(", ")}.
Chỉ trả về những dòng cần sửa, mỗi dòng gồm "i" và CHỈ các trường cần đổi (cùng định dạng). Không có gì sai → [].
Trả về DUY NHẤT JSON: [{"i": 12, "present": [...], "act": {...}, "hold": {"Tên": "..."}, "set": "...", "indoor": false, "props": [...], "customProps": [...], "why": "ngắn gọn"}]

${lines.map((l) => `CÂU ${l.i}: ${l.role ? `{${l.role}} ` : ""}${l.text}\nPHÂN CẢNH ${l.i}: ${JSON.stringify(beats.find((b) => b.i === l.i) ?? {})}`).join("\n")}`;

const cleanBeat = (
  raw: any,
  i: number,
  names: Set<string>,
  prev?: Beat,
): Beat => {
  const present = (Array.isArray(raw?.present) ? raw.present : [])
    .map(String)
    .filter((n: string) => names.has(n));
  const act: Record<string, Activity> = {};
  const mood: Record<string, string> = {};
  for (const n of present) {
    const a = raw?.act?.[n];
    act[n] = ACT_SET.has(a) ? a : "stand";
    const m = raw?.mood?.[n];
    mood[n] = MOODS.has(m) ? m : "serious";
  }
  const place =
    typeof raw?.place === "string" && raw.place.trim()
      ? raw.place
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, "_")
          .slice(0, 40)
      : (prev?.place ?? "noi_chinh");
  return {
    i,
    place,
    where:
      typeof raw?.where === "string"
        ? raw.where.slice(0, 80)
        : (prev?.where ?? ""),
    time:
      raw?.time === "day" || raw?.time === "dusk" || raw?.time === "night"
        ? raw.time
        : (prev?.time ?? "night"),
    indoor:
      typeof raw?.indoor === "boolean" ? raw.indoor : (prev?.indoor ?? true),
    present: raw?.empty ? [] : present,
    speaker:
      typeof raw?.speaker === "string" && names.has(raw.speaker)
        ? raw.speaker
        : null,
    act,
    mood,
    target:
      raw?.target === "altar" ||
      raw?.target === "grave" ||
      raw?.target === "person"
        ? raw.target
        : null,
    meal: raw?.meal === true,
    crowd:
      raw?.crowd === "village" ||
      raw?.crowd === "funeral" ||
      raw?.crowd === "market" ||
      raw?.crowd === "highland" ||
      raw?.crowd === "cadre" ||
      raw?.crowd === "friends" ||
      raw?.crowd === "elders" ||
      raw?.crowd === "kids" ||
      raw?.crowd === "festival"
        ? raw.crowd
        : null,
    crowdAge:
      raw?.crowdAge === "young" ||
      raw?.crowdAge === "adult" ||
      raw?.crowdAge === "elder" ||
      raw?.crowdAge === "child" ||
      raw?.crowdAge === "mixed"
        ? raw.crowdAge
        : null,
    see: typeof raw?.see === "string" ? raw.see.slice(0, 120) : "",
    empty: raw?.empty === true || present.length === 0,
    ...(raw?.set === "custom" || (SETS as readonly string[]).includes(raw?.set)
      ? { set: raw.set }
      : prev && prev.place === place && prev.set
        ? { set: prev.set }
        : {}),
    props: (Array.isArray(raw?.props) ? raw.props : [])
      .filter((x: any) => (PROPS as readonly string[]).includes(x))
      .slice(0, 4),
    ...(() => {
      const cp = (Array.isArray(raw?.customProps) ? raw.customProps : [])
        .filter((x: any): x is string => typeof x === "string" && x.trim().length > 1 && !(PROPS as readonly string[]).includes(x.trim()))
        .map((x: string) => x.trim().slice(0, 48))
        .slice(0, 3);
      return cp.length ? { customProps: cp } : {};
    })(),
    ...(() => {
      if (!raw?.hold || typeof raw.hold !== "object") return {};
      const entries = Object.entries(raw.hold)
        .filter(([n, v]) => present.includes(n) && typeof v === "string" && v.trim().length > 0 && v.trim() !== "none")
        .map(([n, v]) => [n, String(v).trim().slice(0, 48)] as const);
      return entries.length ? { hold: Object.fromEntries(entries) as Record<string, string> } : {};
    })(),
    insert: (INSERTS as readonly string[]).includes(raw?.insert)
      ? raw.insert
      : null,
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
  const lines = rawLines.map((t, i) => ({ i, ...splitRole(t) }));
  const worldInfo = detectStoryWorld(
    topic,
    lines.map((l) => l.text),
  );
  const castRaw = parseJson(
    await run(
      castPrompt(
        topic,
        lines.map((l) => (l.role ? `{${l.role}} ${l.text}` : l.text)),
        worldInfo.promptSummaryVi,
      ),
      240,
    ),
  );
  const era: Era =
    castRaw?.era === "cu" || castRaw?.era === "nay"
      ? castRaw.era
      : worldInfo.world === "modern_urban" || worldInfo.hasHospital
        ? "nay"
        : "xua";
  const normalizeMember = (raw: {
    name: string;
    age?: any;
    gender?: any;
    outfit?: any;
    hair?: any;
    customOutfitColor?: any;
    customOutfitSvg?: any;
    customHatSvg?: any;
  }): CastMember => {
    const name = raw.name.trim().slice(0, 40);
    const aiAge = ["child", "teen", "adult", "middle", "elder"].includes(raw.age)
      ? (raw.age as CastMember["age"])
      : undefined;
    const aiGender =
      raw.gender === "f" || raw.gender === "m"
        ? (raw.gender as CastMember["gender"])
        : undefined;
    const aiOutfit =
      typeof raw.outfit === "string" && OUTFITS.has(raw.outfit)
        ? raw.outfit
        : undefined;
    const customOutfitColor = sanitizeHexColor(raw.customOutfitColor);
    const customOutfitSvg =
      sanitizeInlineSvg(raw.customOutfitSvg, 6000) || undefined;
    const customHatSvg = sanitizeInlineSvg(raw.customHatSvg, 6000) || undefined;
    const inferred = inferRoleTraits(name, worldInfo.world, era, {
      age: aiAge,
      gender: aiGender,
      outfit: aiOutfit,
    });
    const age: CastMember["age"] =
      inferred.age === "middle" && (!aiAge || aiAge === "adult")
        ? "middle"
        : (aiAge ?? inferred.age ?? "adult");
    const gender: CastMember["gender"] = aiGender ?? inferred.gender ?? "m";
    const outfit =
      inferred.lockedOutfit && inferred.outfit
        ? inferred.outfit
        : customOutfitSvg || customOutfitColor
          ? (aiOutfit ?? "office_shirt")
          : worldInfo.world === "highland" &&
              inferred.outfit &&
              (!aiOutfit ||
                aiOutfit === "ao_ba_ba" ||
                aiOutfit === "office_shirt")
            ? inferred.outfit
            : (aiOutfit ?? inferred.outfit);
    return {
      name,
      age,
      gender,
      ...(outfit && OUTFITS.has(outfit) ? { outfit } : {}),
      ...(typeof raw.hair === "string" && HAIRS.has(raw.hair)
        ? { hair: raw.hair }
        : {}),
      ...(inferred.ghost ? { ghost: true } : {}),
      ...(customOutfitColor ? { customOutfitColor } : {}),
      ...(customOutfitSvg ? { customOutfitSvg } : {}),
      ...(customHatSvg ? { customHatSvg } : {}),
    };
  };
  const cast: CastMember[] = (Array.isArray(castRaw?.cast) ? castRaw.cast : [])
    .filter((c: any) => typeof c?.name === "string" && c.name.trim())
    .slice(0, 28)
    .map((c: any) => normalizeMember(c));
  // every speaking role is a cast member, even if the AI forgot it — with deterministic age/gender/outfit inference!
  for (const l of lines)
    if (l.role && !cast.some((c) => c.name === l.role))
      cast.push(normalizeMember({ name: l.role }));
  if (!cast.length) {
    log("[Storyboard] không nhận ra nhân vật nào → bỏ qua bảng phân cảnh");
    return null;
  }
  // Anti-duplicate hairstyle assignment across the cast so same-gender characters (especially Dì vs Cháu, Anh vs Em, Chú vs Bác) always have distinct hair silhouettes!
  const usedHairByGender: Record<CastMember["gender"], Set<string>> = {
    m: new Set<string>(),
    f: new Set<string>(),
  };
  for (const c of cast) {
    const oldTimes = !c.outfit || /^ao_|royal_robe/.test(c.outfit);
    const pool = castHairPool(c.age, c.gender, oldTimes);
    const used = usedHairByGender[c.gender];
    // Respect valid AI hair ONLY if it belongs to the right age pool (never put youthful pigtails on a middle-aged Dì!) and isn't already taken
    const validForAge = c.hair && pool.includes(c.hair);
    if (validForAge && !used.has(c.hair!)) {
      used.add(c.hair!);
    } else {
      const fresh = pool.find((h) => !used.has(h)) ?? pool[0];
      if (fresh) {
        c.hair = fresh;
        used.add(fresh);
      }
    }
  }
  log(
    `[Storyboard] bối cảnh ${worldInfo.world}, thời đại ${era}; nhân vật: ${cast.map((c) => `${c.name} (${c.age}/${c.gender}${c.outfit ? `/${c.outfit}` : ""})`).join(", ")}`,
  );
  const names = new Set(cast.map((c) => c.name));

  const beats: Beat[] = [];
  const CHUNK = 30;
  for (let s = 0; s < lines.length; s += CHUNK) {
    const part = lines.slice(s, s + CHUNK);
    const got = parseJson(
      await run(
        beatsPrompt(cast, era, worldInfo.promptSummaryVi, part, beats),
        300,
      ),
    );
    const arr: any[] = Array.isArray(got) ? got : [];
    for (const l of part) {
      const raw = arr.find((b) => Number(b?.i) === l.i);
      beats.push(cleanBeat(raw ?? {}, l.i, names, beats[beats.length - 1]));
    }
  }
  // a line spoken by a role always has that person on stage, talking — without forcing a seated/lying/kneeling character to stand!
  const SEATED_OR_LOW = new Set<Activity>([
    "sit",
    "eat",
    "tea",
    "kneel",
    "lie",
  ]);
  for (let idx = 0; idx < beats.length; idx++) {
    const b = beats[idx];
    const prev = idx > 0 ? beats[idx - 1] : undefined;
    const role = lines[b.i].role;
    if (role && names.has(role)) {
      b.speaker = role;
      if (!b.present.includes(role)) b.present.push(role);
      const prevRoleAct =
        prev && prev.place === b.place && prev.indoor === b.indoor
          ? prev.act[role]
          : undefined;
      if (!b.act[role] || b.act[role] === "stand") {
        b.act[role] =
          prevRoleAct && SEATED_OR_LOW.has(prevRoleAct)
            ? prevRoleAct === "eat"
              ? "sit"
              : prevRoleAct
            : "talk";
      }
      b.mood[role] ??= "serious";
      b.empty = false;
    }
  }

  // checking pass, in chunks
  let fixed = 0;
  for (let s = 0; s < lines.length; s += CHUNK) {
    const part = lines.slice(s, s + CHUNK);
    const got = parseJson(
      await check(
        checkPrompt(cast, worldInfo.promptSummaryVi, part, beats),
        240,
      ),
    );
    for (const c of Array.isArray(got) ? got : []) {
      const k = beats.findIndex((b) => b.i === Number(c?.i));
      if (k < 0) continue;
      beats[k] = cleanBeat(
        {
          ...beats[k],
          ...c,
          act: { ...beats[k].act, ...(c.act ?? {}) },
          mood: { ...beats[k].mood, ...(c.mood ?? {}) },
          ...(beats[k].hold || c.hold
            ? { hold: { ...(beats[k].hold ?? {}), ...(c.hold ?? {}) } }
            : {}),
        },
        beats[k].i,
        names,
        beats[k - 1],
      );
      fixed++;
      if (c?.why)
        log(
          `[Storyboard] sửa câu ${beats[k].i + 1}: ${String(c.why).slice(0, 100)}`,
        );
    }
  }
  const lamps = sortOutLamps(beats, lines.map((l) => l.text));
  if (lamps) log(`[Storyboard] ${lamps} câu: đèn dầu cầm tay, bỏ lồng đèn treo`);
  sortOutCarry(beats, lines.map((l) => l.text));
  sortOutLove(beats, lines.map((l) => l.text));
  noteHats(cast, lines.map((l) => l.text));
  const staged = stageFromText(
    beats,
    lines.map((l) => l.text),
    worldInfo.world,
  );
  dimLamps(beats, lines.map((l) => l.text));
  if (staged)
    log(
      `[Storyboard] dàn lại ${staged} câu theo lời kể (rượt đuổi, rơi xuống nước, xác ngoài trời)`,
    );
  const told = crowdOnlyWhenTold(
    beats,
    lines.map((l) => l.text),
    worldInfo.world,
  );
  if (told.dropped || told.added)
    log(`[Storyboard] đám đông theo lời kể: bỏ ở ${told.dropped} câu truyện không nhắc, thêm ở ${told.added} câu`);
  const stabilized = stabilizeStoryboardContinuity(
    beats,
    lines.map((l) => l.text),
    cast,
  );
  if (stabilized)
    log(
      `[Storyboard] khóa liền mạch ${stabilized} câu (nhân vật, mâm cơm, đám đông render sẵn từ đầu cảnh, không hiện ẩn giữa chừng)`,
    );
  log(
    `[Storyboard] ${beats.length} câu, kiểm tra sửa ${fixed} câu; ${new Set(beats.map((b) => b.place)).size} nơi chốn`,
  );
  return { era, world: worldInfo.world, cast, beats };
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
export const stageFromText = (
  beats: Beat[],
  texts: string[],
  world?: StoryWorld,
): number => {
  let n = 0;
  let cradled: {name: string; place: string} | null = null;
  // Deterministic posture continuity: once seated (sit/eat/tea), kneeling, or lying in a place,
  // stay in that posture while talking/listening unless the text explicitly says they stand up or move!
  const STAND_UP_RE =
    /(đứng dậy|đứng lên|đứng phắt|bật dậy|vùng dậy|nhổm dậy|bước tới|bước ra|bước đi|bước vào|bước xuống|đi ra|đi vào|chạy|lao tới|lao ra|rời khỏi|ra khỏi|nhảy xuống|vội chạy|xông tới)/;
  const HOLD_POSTURE = new Set<Activity>(["sit", "eat", "tea", "kneel", "lie"]);
  const PASSIVE_TALK = new Set<Activity>(["talk", "stand", "cry", "scared"]);
  for (let biIdx = 0; biIdx < beats.length; biIdx++) {
    const b = beats[biIdx];
    const prev = biIdx > 0 ? beats[biIdx - 1] : undefined;
    const t = String(texts[b.i] ?? "").toLowerCase();
    const before = JSON.stringify([
      b.present,
      b.act,
      b.stumble,
      b.meal,
      b.crowd,
      b.crowdAge,
    ]);
    // Deterministic crowd age-group & world alignment so young friends NEVER mix with elders and vice versa!
    if (b.crowd) {
      if (world === "highland" && b.crowd === "village") b.crowd = "highland";
      const windowText = [
        texts[b.i - 1] ?? "",
        texts[b.i] ?? "",
        texts[b.i + 1] ?? "",
      ].join(" ");
      const inferredCrowdAge =
        inferCrowdAgeFromText(texts[b.i] ?? "") ??
        inferCrowdAgeFromText(windowText);
      if (inferredCrowdAge === "young") {
        b.crowdAge = "young";
        if (
          b.crowd === "village" ||
          b.crowd === "market" ||
          b.crowd === "elders" ||
          b.crowd === "kids"
        )
          b.crowd = "friends";
      } else if (inferredCrowdAge === "elder") {
        b.crowdAge = "elder";
        if (
          b.crowd === "village" ||
          b.crowd === "friends" ||
          b.crowd === "kids"
        )
          b.crowd = "elders";
      } else if (inferredCrowdAge === "child") {
        b.crowdAge = "child";
        if (
          b.crowd === "village" ||
          b.crowd === "friends" ||
          b.crowd === "elders"
        )
          b.crowd = "kids";
      } else if (!b.crowdAge) {
        if (b.crowd === "friends") b.crowdAge = "young";
        else if (b.crowd === "elders") b.crowdAge = "elder";
        else if (b.crowd === "kids") b.crowdAge = "child";
      }
    }
    if (!b.present.length) {
      if (
        JSON.stringify([b.present, b.act, b.stumble, b.meal, b.crowd, b.crowdAge]) !==
        before
      )
        n++;
      continue;
    }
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
    // Keep seated/kneeling/lying characters in their posture across dialogue lines in the same place
    if (
      prev &&
      prev.place === b.place &&
      prev.indoor === b.indoor &&
      !STAND_UP_RE.test(t)
    ) {
      let keptMealSeat = false;
      for (const p of who) {
        const prevAct = prev.act[p];
        const curAct = b.act[p] ?? "stand";
        if (prevAct && HOLD_POSTURE.has(prevAct) && PASSIVE_TALK.has(curAct)) {
          b.act[p] = prevAct === "eat" && b.speaker === p ? "sit" : prevAct;
          if (prevAct === "eat" || prevAct === "tea") keptMealSeat = true;
        }
      }
      if (keptMealSeat && prev.meal && !b.meal) b.meal = true;
    }
    // no beds outdoors: whoever "lies" there is a body on the ground (UNLESS drunk/fainted alive -> collapse_faint);
    // indoors, explicitly dead/stopped-breathing -> corpse (dead_bed / lie_ground), NEVER sleeping!
    const DEAD_TEXT_RE =
      /(đã chết|chết cứng|chết ngất|tắt thở|ngừng thở|không còn thở|hết thở|qua đời|tử vong|mất mạng|xác chết|thi thể|tử thi|cái xác)/;
    const ALIVE_FAINT_RE =
      /(say khướt|say rượu|uống rượu say|ngất lịm|ngất xỉu|thôi miên|co giật|tiếng ú ớ|còn thở|nhắm chặt mắt ngất|nằm cuộn tròn)/;
    if (!b.indoor)
      for (const p of who) {
        if (b.act[p] === "lie") b.act[p] = ALIVE_FAINT_RE.test(t) ? "collapse_faint" : "corpse";
        else if (b.act[p] === "wake") b.act[p] = "scared";
      }
    if (b.indoor && DEAD_TEXT_RE.test(t))
      for (const p of who) if (b.act[p] === "lie") b.act[p] = "corpse";
    if (
      !b.indoor &&
      /(^|\s)(xác|thi thể|tử thi)(\s|[,.]|$)/.test(t) &&
      !/(treo lơ lửng|treo cổ|thắt cổ|đung đưa.*cành)/i.test(t) &&
      who.length === 1 &&
      b.act[who[0]] === "stand"
    )
      b.act[who[0]] = "corpse";
    if (
      !b.indoor &&
      who.length >= 2 &&
      /(đuổi (đánh|theo|bắt|giết|chém)|bị[^,.]{0,24}đuổi|(?<![\p{L}])rượt)/u.test(t)
    ) {
      const bi = t.indexOf(" bị ");
      const named =
        bi > 0
          ? who.find((p) => t.slice(0, bi).endsWith(p.toLowerCase()))
          : undefined;
      const victim =
        named ??
        who.find((p) => ["flee", "fall", "scared"].includes(b.act[p] ?? "")) ??
        who[0];
      const chaser = who.find((p) => p !== victim)!;
      b.act[victim] = "flee";
      b.act[chaser] = "chase";
      b.mood[victim] = "shock";
      b.stumble = /(ngã|té|vấp|trượt chân)/.test(t);
    } else {
      // sleepless = eyes open
      if (/(không|chẳng|khó)( sao| tài nào| thể| thể nào)? (ngủ|chợp mắt)( được| nổi)?|thao thức|trằn trọc/.test(t))
        for (const p of who) if (b.act[p] === "lie" && b.mood[p] !== "shock") b.mood[p] = "confused";
      // judged clause by clause: "tôi ngã ngửa ra sau, cái đèn pin rơi tõm xuống nước" drops the torch, not the man
      // indoors there is no water to fall into ("hạ giọng xuống nước nài nỉ" = gives in)
      const wet = (b.indoor ? "" : t)
        .split(/[,.;!?]/)
        .map((c) => c.trim())
        .filter((c) => INTO_WATER.test(c) || (b.set === "water" && GOES_UNDER.test(c)));
      if (wet.some((c) => !THING_FIRST.test(c))) {
        const victim =
          who.find((p) => ["sink", "fall", "scared"].includes(b.act[p] ?? "")) ??
          who[0];
        b.act[victim] = "sink";
        b.mood[victim] = "shock";
      } else {
        if (wet.length) {
          // only an object went in: nobody goes under, even if the AI said so
          for (const p of who) if (b.act[p] === "sink") b.act[p] = /(^|\s)(ngã|té)(\s|[,.]|$)/.test(t) ? "fall" : "scared";
        }
    // Never overwrite dead/hanged/sinking characters with living action cues, and prevent one-shot motions from firing twice in a row!
    const PROTECTED_ACTS = new Set<Activity>(["corpse", "hanging", "sink"]);
    const ONE_SHOT_ACTS = new Set<Activity>(["collapse_faint", "knockback_fall", "fall", "startle_jump", "get_up", "heave_throw", "lift_heavy", "leap_joy"]);
    const samePlaceAsPrev = Boolean(prev && prev.place === b.place && prev.indoor === b.indoor);
    const pickActor = (preferred: Activity[], avoidRepeat?: Activity): string | undefined => {
      const eligible = who.filter((p) => {
        if (GHOST_NAME_RE.test(p)) return false;
        const cur = b.act[p];
        if (cur && PROTECTED_ACTS.has(cur)) return false;
        if (avoidRepeat && samePlaceAsPrev && prev?.act[p] === avoidRepeat) return false;
        return true;
      });
      return eligible.find((p) => preferred.includes((b.act[p] ?? "stand") as Activity)) ?? eligible[0];
    };
    if (/(vắt ngang cành|vung lên.*cành|buộc.*dây.*cành|buộc.*khăn.*cành|trèo lên xà.*buộc)/i.test(t)) {
      const actor = pickActor(["stand", "talk", "cry"]);
      if (actor) b.act[actor] = "reach_up";
    } else if (/(trèo lên chạc|trèo lên cành|trèo lên cây|vịn thân cây trèo)/i.test(t)) {
      const actor = pickActor(["stand", "talk", "reach_up"]);
      if (actor) b.act[actor] = "climb";
    } else if (/(vùng vẫy.*(khăn|dây)|cào cấu gỡ chiếc khăn|giãy giụa.*(khăn|dây)|siết chặt.*treo lơ lửng)/i.test(t)) {
      const victim = who.find((p) => b.act[p] === "hanging" || b.act[p] === "fall" || b.act[p] === "scared") ?? who[0];
      b.act[victim] = "hanging";
      b.mood[victim] = "shock";
    } else if (/(treo cổ|thắt cổ|lủng lẳng trên xà|lơ lửng trên cành|treo lơ lửng.*cành|đung đưa.*cành|cành.*đung đưa.*(thi thể|bóng|xác))/i.test(t) && !/(chắc chắn có con ma|kể lại|nhắc tới|nói về)/i.test(t)) {
      const victim = who.find((p) => b.act[p] === "corpse" || b.act[p] === "hanging" || GHOST_NAME_RE.test(p)) ?? who[0];
      b.act[victim] = "hanging";
      b.mood[victim] = "dead";
    } else if (/(ngất xỉu|ngất lịm|khuỵu gối|khuỵu xuống|đổ gục|xỉu ngang|lả đi)/.test(t)) {
      const target = pickActor(["stand", "talk", "fall", "scared"], "collapse_faint");
      if (target) {
        b.act[target] = "collapse_faint";
        b.mood[target] = "sad";
      }
    } else if (/(văng ngửa|bị hất văng|ngã văng|đập lưng xuống|trúng đòn văng)/.test(t)) {
      const target = pickActor(["stand", "talk", "fall", "scared"], "knockback_fall");
      if (target) {
        b.act[target] = "knockback_fall";
        b.mood[target] = "shock";
      }
    } else if (/(lồm cồm|chống tay đứng dậy|gượng dậy|đứng dậy khỏi đất)/.test(t)) {
      const target = pickActor(["stand", "talk", "fall"], "get_up");
      if (target) b.act[target] = "get_up";
    } else if (/(lết lùi|bò lùi|ngồi bệt lùi|rúm ró lùi)/.test(t)) {
      const target = pickActor(["stand", "talk", "scared", "fall", "sit"]);
      if (target) {
        b.act[target] = "crawl_scramble";
        b.mood[target] = "shock";
      }
    } else if (/(bò sát đất|cúi rạp bò|trườn tới|bò lồm cồm tới|rình mò bò)/.test(t)) {
      const target = pickActor(["stand", "talk", "travel", "look_down"]);
      if (target) b.act[target] = "crouch_crawl";
    } else if (/(giật bắn mình|nhảy lùi|giật nảy người|lùi phắt lại)/.test(t)) {
      const target = pickActor(["stand", "talk", "scared"], "startle_jump");
      if (target) {
        b.act[target] = "startle_jump";
        b.mood[target] = "shock";
      }
    } else if (/(xô mạnh|đẩy mạnh|đẩy cánh cửa|húc cửa|dồn sức đẩy|xô ngã)/.test(t)) {
      const target = pickActor(["stand", "talk"]);
      if (target) b.act[target] = "push_shove";
    } else if (/(cúi nhặt|nhặt lên xem|nhặt được|cầm lên soi|soi xét)/.test(t)) {
      const target = pickActor(["stand", "talk", "look_down"]);
      if (target) b.act[target] = "pickup_inspect";
    } else if (/(bê đồ|bưng nặng|ôm chồng|đặt xuống bàn|đặt xuống đất|bê vào)/.test(t)) {
      const target = pickActor(["stand", "talk", "carry"]);
      if (target) b.act[target] = "carry_putdown";
    } else if (/(nhấc bổng|nâng vật nặng|nâng tảng|bê hòn đá|nhấc lên cao)/.test(t)) {
      const target = pickActor(["stand", "talk"], "lift_heavy");
      if (target) b.act[target] = "lift_heavy";
    } else if (/(quăng mạnh|ném tảng đá|đập mạnh xuống|quăng xuống)/.test(t)) {
      const target = pickActor(["stand", "talk"], "heave_throw");
      if (target) b.act[target] = "heave_throw";
    } else if (/(bổ củi|đào đất|đào huyệt|đào hố|chặt cây|vung rìu|vung cuốc)/.test(t)) {
      const target = pickActor(["stand", "talk", "hoe"]);
      if (target) b.act[target] = "dig_chop";
    } else if (/(nhảy cẫng|nhảy lên vui|nhảy bật vui)/.test(t)) {
      const target = pickActor(["stand", "talk"], "leap_joy");
      if (target) {
        b.act[target] = "leap_joy";
        b.mood[target] = "happy";
      }
    } else if (/(reo hò|ăn mừng|giơ tay chiến thắng|hô vang)/.test(t)) {
      const target = pickActor(["stand", "talk"]);
      if (target) {
        b.act[target] = "cheer_victory";
        b.mood[target] = "celebrate";
      }
    }
    // Deduplicate AI-generated consecutive one-shot motions in the same location (except floor-staying collapse/knockback, which StickmanStage holds cleanly at its final frame!)
    if (samePlaceAsPrev && prev) {
      for (const p of who) {
        const cur = b.act[p];
        if (cur && cur === prev.act[p] && ONE_SHOT_ACTS.has(cur) && cur !== "collapse_faint" && cur !== "knockback_fall" && cur !== "fall") {
          b.act[p] = b.speaker === p ? "talk" : "stand";
        }
      }
    }
      }
    }
    if (
      JSON.stringify([b.present, b.act, b.stumble, b.meal, b.crowd, b.crowdAge]) !== before
    )
      n++;
  }
  return n;
};

const STATIC_PRESENCE_ACTS = new Set<Activity>([
  "sit",
  "eat",
  "tea",
  "kneel",
  "lie",
  "corpse",
  "hanging",
]);
const LIVING_WALK_IN_RE =
  /(đẩy cửa bước vào|mở cửa bước vào|bước vào phòng|bước vào nhà|đi vào phòng|đi vào nhà|chạy vào nhà|chạy vào phòng|lao vào nhà|xông vào nhà|xông vào phòng|từ ngoài bước vào|từ ngoài chạy vào|từ ngoài đi vào)/iu;
const LIVING_WALK_OUT_RE =
  /(bước ra khỏi phòng|bước ra khỏi nhà|đi ra khỏi phòng|đi ra khỏi nhà|chạy ra khỏi nhà|chạy ra khỏi phòng|bỏ đi ra ngoài|quay lưng bỏ đi|đứng dậy bỏ đi|bỏ chạy khỏi)/iu;
const CROWD_DISPERSE_RE =
  /(giải tán|tản đi|tản ra|bỏ về|về hết|vắng tanh|chẳng còn ai|không còn ai|mọi người đã về)/iu;
const GHOST_NAME_RE =
  /(hồn|ma|vong|bóng đen|bóng người|cô hồn|oan hồn|linh hồn|ma nữ|bóng trắng)/iu;

const beatLocationKey = (b: Beat) => `${b.place}::${b.indoor ? "in" : "out"}::${b.time}`;

/** Group beats into contiguous location stretches (bridging brief close-up insert cutaways inside the same place). */
const groupLocationRuns = (beats: Beat[]): number[][] => {
  const runs: number[][] = [];
  let cur: number[] = [];
  let curKey = "";
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b.insert && b.empty) {
      let nextNonInsert = i + 1;
      while (nextNonInsert < beats.length && beats[nextNonInsert].insert && beats[nextNonInsert].empty) {
        nextNonInsert++;
      }
      if (!cur.length || nextNonInsert >= beats.length || beatLocationKey(beats[nextNonInsert]) !== curKey) {
        if (cur.length) {
          runs.push(cur);
          cur = [];
          curKey = "";
        }
      }
      continue;
    }
    const k = beatLocationKey(b);
    if (cur.length && k === curKey) {
      cur.push(i);
    } else {
      if (cur.length) runs.push(cur);
      cur = [i];
      curKey = k;
    }
  }
  if (cur.length) runs.push(cur);
  return runs;
};

/** Which kind of crowd belongs to a place, once the story says there is one. */
const PUBLIC_CROWD: Record<string, NonNullable<Beat["crowd"]>> = {
  market: "market",
  old_town: "market",
  funeral_tent: "funeral",
  school_yard: "kids",
  mountain_village: "highland",
};
/** Words that say many people are there. */
const PEOPLE_ROUND_RE =
  /(hàng xóm|bà con|láng giềng|làng xóm|xóm giềng|dân làng|người làng|dân bản|trai làng|cả (làng|xóm|bản|quán|sân|chợ|đình|lớp|trường|đoàn|đám)|mọi người|ai cũng|ai nấy|người người|xúm|bu (lại|quanh|kín)|tụ tập|tụ họp|quây quần|kéo (đến|tới|nhau)|đông (nghịt|người|đúc|đủ|vui|kín|khách|như|nghẹt)|tấp nập|nhộn nhịp|chen (chúc|lấn|nhau|chân)|đám (cưới|tang|ma|đông|giỗ|rước|hát|trẻ|bạn|thanh niên|người)|đưa (tang|dâu)|rước dâu|hội làng|lễ hội|phiên chợ|họp chợ|chợ (sáng|phiên|tết|đông)|khách khứa|thực khách|(bọn|lũ|đám|tụi) (trẻ|con nít|nhỏ|học trò|bạn)|nhóm (bạn|người|thanh niên)|các cụ|bô lão|đoàn (người|cán bộ|công an)|mấy (người|bà|ông|cụ|đứa|thanh niên)|những người)/;
/** Stronger: they are crowding round right now, so they are drawn even when the storyboard forgot them. */
const PACKED_RE =
  /(xúm (lại|quanh|vào|đến|tới)|bu (lại|quanh|kín)|tụ tập|tụ họp|quây quần|kéo (đến|tới) (xem|đông|chật)|đông (nghịt|người|đúc|kín|như|nghẹt)|chen (chúc|lấn))/;
const DESERTED_RE =
  /(vắng (tanh|hoe|vẻ|lặng|ngắt|người|bóng)|không (một )?(bóng|có) (người|ai)|chẳng có ai|không còn ai|một mình|hoang vắng|hiu quạnh|tĩnh mịch|im lìm|lẻ loi|bỏ hoang|trốn|rình|thì thầm|bóng ma|hồn ma|con ma|oan hồn)/;
const LONELY_ACTS = new Set<string>(["flee", "chase", "sink", "hanging", "corpse"]);

/**
 * An oil lamp is carried in the hand; the "lantern" prop is a pair of red paper lanterns hung in the picture.
 * Unless the story names paper lanterns the prop goes, and somebody walking alone outdoors gets the lamp instead.
 */
export const sortOutLamps = (beats: Beat[], texts: string[]): number => {
  if (/lồng đèn|đèn lồng/i.test(texts.join(" "))) return 0;
  let n = 0;
  for (const b of beats) {
    if (!b.props?.includes("lantern")) continue;
    b.props = b.props.filter((p) => p !== "lantern");
    n++;
    if (b.indoor || b.empty || b.present.length !== 1 || Object.keys(b.hold ?? {}).length) continue;
    b.hold = { [b.present[0]]: "oil_lamp" };
  }
  return n;
};

/** A lamp that has gone out (or is carried about in daylight) shows no flame until somebody lights it again. */
export const dimLamps = (beats: Beat[], texts: string[]): void => {
  let out = false;
  beats.forEach((b, i) => {
    const t = String(texts[b.i ?? i] ?? "").toLowerCase();
    const lit = /đèn[^.]{0,40}(cháy|sáng|bùng lên)|(thắp|châm)[^.]{0,20}đèn/.test(t) && !/tắt/.test(t);
    if (lit) out = false;
    for (const [n, v] of Object.entries(b.hold ?? {})) if (v.startsWith("oil_lamp")) b.hold![n] = out || (b.time === "day" && !lit) ? "oil_lamp_off" : "oil_lamp";
    if (/đèn[^.]{0,40}(vụt tắt|phụt tắt|tắt phụt|tắt ngấm|tắt lịm|đã tắt)/.test(t)) out = true; // from the next line on
  });
};

/** "love" draws heart eyes: only for lines about romance. A warm heart is just "happy". */
export const sortOutLove = (beats: Beat[], texts: string[]): void => {
  beats.forEach((b, i) => {
    // a line full of laughter with blank faces looks wrong
    if (/(cười nói|cười vang|cười rộn|đông vui|rộn ràng|vui vẻ|hớn hở)/.test(String(texts[b.i ?? i] ?? "").toLowerCase()) && !/(không|chẳng|chả|hết|gượng)[^,.]{0,12}(cười|vui)/.test(String(texts[b.i ?? i] ?? "").toLowerCase()))
    {
      b.cheer = true;
      for (const n of b.present) if (!b.mood[n] || b.mood[n] === "serious") b.mood[n] = "happy";
    }
    if (/yêu|phải lòng|người thương|tỏ tình|hẹn hò|tương tư|say đắm|nụ hôn/.test(String(texts[b.i ?? i] ?? "").toLowerCase())) return;
    for (const [n, m] of Object.entries(b.mood)) if (m === "love") b.mood[n] = "happy";
  });
};

/** "carry" is a shoulder pole with two buckets: only when the line says so. A basket or a bag is just walked with. */
export const sortOutCarry = (beats: Beat[], texts: string[]): number => {
  let n = 0;
  beats.forEach((b, i) => {
    const t = ` ${String(texts[b.i ?? i] ?? "").toLowerCase()}`;
    if (/gánh|quang|đòn/.test(t)) return;
    for (const p of b.present) {
      if (b.act[p] !== "carry") continue;
      b.act[p] = !b.indoor && b.present.length === 1 && !b.crowd && /[ ,](bước|đi|rảo|băng|lội)[ ,]/.test(t) ? "travel" : "stand";
      n++;
    }
  });
  return n;
};

/** The hat the story puts on somebody is how the viewer recognises them. */
export const noteHats = (cast: CastMember[], texts: string[]): void => {
  const all = texts.join(" ").toLowerCase();
  for (const c of cast) {
    const name = c.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`${name}[^.,]{0,14}đội (chiếc |cái )?nón`).test(all)) {
      c.hat = "non_la";
      delete c.customHatSvg; // the kit's own conical hat, not a rough one from the storyboard
    }
  }
};

/**
 * The stage holds up to seven people (`left`..`seventh`). When a place has more at once, the ones who speak and act
 * stay and the quietest goes for the whole stretch, so nobody important is missing and nobody pops in halfway.
 */
const fitStage = (beats: Beat[]): Beat[] => {
  const out = beats.map((b) => ({ ...b }));
  for (const run of groupLocationRuns(beats)) {
    for (;;) {
      if (Math.max(...run.map((i) => out[i].present.length)) <= 7) break;
      const weight = new Map<string, number>();
      for (const i of run) {
        const b = beats[i];
        for (const n of out[i].present) {
          const quiet = ["stand", "sit", "tea", "eat", "lie"].includes(b.act[n] ?? "stand");
          weight.set(n, (weight.get(n) ?? 0) + 0.1 + (b.speaker === n || b.act[n] === "talk" ? 3 : quiet ? 0 : 1) + (b.hold?.[n] ? 1 : 0));
        }
      }
      const least = [...weight.entries()].sort((a, b) => a[1] - b[1])[0][0];
      for (const i of run) out[i].present = out[i].present.filter((n) => n !== least);
    }
  }
  // a bench does not appear when somebody sits down and vanish when they get up
  for (const run of groupLocationRuns(out)) {
    const seats = [...new Set(run.flatMap((i) => (out[i].indoor ? [] : out[i].present.filter((n) => ["sit", "tea", "eat"].includes(out[i].act[n] ?? "")))))];
    if (seats.length) for (const i of run) out[i].seats = seats;
  }
  return out;
};

/** Poses that leave a hand free to hold the lamp; otherwise it has been put down beside them. */
const LAMP_ACTS = new Set<Activity>(["stand", "talk", "travel", "arrive", "leave", "carry", "look_down", "startle_jump", "cry", "scared"]);

/**
 * A crowd is drawn only where the story says there is one (user, 2026-12-28): the storyboard's crowd is dropped from
 * every stretch whose lines never mention people, and added where the lines say people are crowding round. One decision
 * per location stretch, so the group never pops in half-way. Returns how many lines lost and gained a crowd.
 */
export const crowdOnlyWhenTold = (beats: Beat[], texts: string[], world?: StoryWorld): { dropped: number; added: number } => {
  let dropped = 0;
  let added = 0;
  const textOf = (b: Beat) => String(texts[b.i] ?? "").toLowerCase();
  const runs = groupLocationRuns(beats);
  const inRun = new Set(runs.flat());
  for (const run of [...runs, ...beats.map((_, i) => [i]).filter(([i]) => !inRun.has(i))]) {
    const here = run.map((i) => beats[i]);
    const text = here.map(textOf).join(" ");
    if (here.some((b) => b.crowd)) {
      if (PEOPLE_ROUND_RE.test(text)) continue;
      for (const b of here) {
        if (b.crowd) dropped++;
        b.crowd = null;
        b.crowdAge = null;
      }
      continue;
    }
    if (!PACKED_RE.test(text) || DESERTED_RE.test(text) || !here.some((b) => b.present.length && !b.empty)) continue;
    if (here.some((b) => Object.values(b.act).some((a) => LONELY_ACTS.has(a)))) continue;
    if (here.some((b) => b.present.some((p) => GHOST_NAME_RE.test(p)) || b.props?.some((p) => p === "dark_figure" || p === "dark_row"))) continue;
    const kind = PUBLIC_CROWD[here.find((b) => b.set)?.set ?? ""] ?? "village";
    for (const b of here) {
      b.crowd = kind === "village" && world === "highland" ? "highland" : kind;
      added++;
    }
  }
  return { dropped, added };
};

/**
 * Enforce visual continuity across every contiguous location stretch:
 *   - Rule 1 (Scene cut): cast, meal trays, and crowds change cleanly at location cuts — NEVER blinking mid-scene.
 *   - Rule 2 (Pre-render): anyone in a location stretch is rendered from the FIRST line of that stretch through the
 *     LAST line unless the narration/beat explicitly says they arrive/enter or leave/exit mid-scene.
 */
export const stabilizeStoryboardContinuity = (
  beats: Beat[],
  texts: string[],
  cast: CastMember[] = [],
): number => {
  if (!beats.length) return 0;
  const castOrder = new Map(cast.map((c, idx) => [c.name, idx]));
  const castByName = new Map(cast.map((c) => [c.name, c]));
  const isGhost = (name: string) =>
    castByName.get(name)?.ghost === true || GHOST_NAME_RE.test(name);

  let changed = 0;
  const runs = groupLocationRuns(beats);

  for (const run of runs) {
    const L = run.length;
    if (L === 0) continue;
    const beforeSnap = run.map((idx) => {
      const b = beats[idx];
      return JSON.stringify([b.present, b.act, b.empty, b.meal, b.crowd, b.crowdAge]);
    });

    const origPresent = run.map((idx) => new Set(beats[idx].empty ? [] : beats[idx].present));
    const origAct = run.map((idx) => ({ ...beats[idx].act }));
    const origMood = run.map((idx) => ({ ...beats[idx].mood }));
    const textAt = (pos: number) => String(texts[beats[run[pos]].i] ?? "");

    const isExplicitArrival = (pos: number, name: string): boolean => {
      const act = origAct[pos][name];
      // A person already seated / lying / kneeling / dead on their first line could NOT have just walked in!
      if (act && STATIC_PRESENCE_ACTS.has(act)) return false;
      if (act === "arrive") return true;
      return LIVING_WALK_IN_RE.test(textAt(pos));
    };

    const isExplicitDeparture = (pos: number, name: string): boolean => {
      const act = origAct[pos][name];
      if (act === "leave" || act === "flee" || act === "sink") return true;
      if (act && STATIC_PRESENCE_ACTS.has(act)) return false;
      if (LIVING_WALK_OUT_RE.test(textAt(pos))) return true;
      if (pos + 1 < L && !origPresent[pos + 1].has(name) && LIVING_WALK_OUT_RE.test(textAt(pos + 1))) {
        return true;
      }
      return false;
    };

    // Rank characters appearing in this location stretch so speakers & main cast get priority within the 3 visible slots
    const appearCount = new Map<string, number>();
    const speakCount = new Map<string, number>();
    for (let pos = 0; pos < L; pos++) {
      const b = beats[run[pos]];
      for (const nm of origPresent[pos]) {
        appearCount.set(nm, (appearCount.get(nm) ?? 0) + 1);
        if (b.speaker === nm) speakCount.set(nm, (speakCount.get(nm) ?? 0) + 1);
      }
    }
    const runChars = [...appearCount.keys()].sort((a, b) => {
      const sa = (speakCount.get(a) ?? 0) > 0 ? 1 : 0;
      const sb = (speakCount.get(b) ?? 0) > 0 ? 1 : 0;
      if (sb !== sa) return sb - sa;
      const ca = appearCount.get(a) ?? 0;
      const cb = appearCount.get(b) ?? 0;
      if (cb !== ca) return cb - ca;
      return (castOrder.get(a) ?? 99) - (castOrder.get(b) ?? 99);
    });

    for (const nm of runChars) {
      // ONLY ghosts/spirits are exempt: they may appear and vanish mid-scene on their exact story beats!
      // Living characters are NEVER allowed to pop in/out mid-scene — always pre-rendered across the location stretch!
      if (isGhost(nm)) continue;

      const posList: number[] = [];
      for (let pos = 0; pos < L; pos++) if (origPresent[pos].has(nm)) posList.push(pos);
      if (!posList.length) continue;

      const firstPos = posList[0];
      const lastPos = posList[posList.length - 1];
      const enterPos = firstPos > 0 && isExplicitArrival(firstPos, nm) ? firstPos : 0;
      const exitPos = lastPos < L - 1 && isExplicitDeparture(lastPos, nm) ? lastPos : L - 1;

      const want = new Array<boolean>(L).fill(false);
      for (let p = enterPos; p <= exitPos; p++) want[p] = true;

      // Only preserve an internal absence gap if the character genuinely left AND later genuinely re-entered
      for (let k = 0; k < posList.length - 1; k++) {
        const a = posList[k];
        const bPos = posList[k + 1];
        if (bPos - a > 1 && isExplicitDeparture(a, nm) && isExplicitArrival(bPos, nm)) {
          for (let p = a + 1; p < bPos; p++) want[p] = false;
        }
      }

      for (let pos = 0; pos < L; pos++) {
        if (!want[pos]) continue;
        const beat = beats[run[pos]];
        if (beat.present.includes(nm)) {
          beat.empty = false;
          continue;
        }
        if (beat.present.length >= 7) continue;
        // Find nearest originally-present beat of this character in this run (prefer preceding, else following)
        let refPos = posList[0];
        for (const p of posList) {
          if (p <= pos) refPos = p;
          else {
            if (refPos > pos) refPos = p;
            break;
          }
        }
        const refAct = origAct[refPos][nm];
        const calmAct: Activity =
          refAct === "eat" || refAct === "tea"
            ? "sit"
            : refAct && STATIC_PRESENCE_ACTS.has(refAct)
              ? refAct
              : "stand";
        beat.present.push(nm);
        beat.act[nm] = calmAct;
        beat.mood[nm] = origMood[refPos][nm] ?? "serious";
        beat.empty = false;
      }
    }

    // Stabilize meal tray across the entire location stretch (never pop meal tray out mid-conversation!)
    const hasMeal = run.some((idx) => beats[idx].meal || Object.values(beats[idx].act).includes("eat"));
    if (hasMeal) {
      for (const idx of run) {
        if (!beats[idx].empty) beats[idx].meal = true;
      }
    }

    // Stabilize custom ground/stage props across the entire location stretch (pre-rendered from line 1, never popping in mid-scene!)
    const runCustomProps: string[] = [];
    for (const idx of run) {
      for (const cp of beats[idx].customProps ?? []) {
        if (cp && !runCustomProps.includes(cp) && runCustomProps.length < 3) runCustomProps.push(cp);
      }
    }
    if (runCustomProps.length) {
      for (const idx of run) {
        if (!beats[idx].insert) beats[idx].customProps = [...runCustomProps];
      }
    }

    // Stabilize crowd & crowdAge across the entire location stretch until explicit dispersal
    const crowdEntries = run
      .map((idx, pos) => ({ pos, crowd: beats[idx].crowd, age: beats[idx].crowdAge }))
      .filter((x) => Boolean(x.crowd));
    if (crowdEntries.length) {
      const countMap = new Map<string, number>();
      for (const e of crowdEntries) countMap.set(e.crowd!, (countMap.get(e.crowd!) ?? 0) + 1);
      const domCrowd = [...countMap.entries()].sort((a, b) => b[1] - a[1])[0][0] as NonNullable<Beat["crowd"]>;
      const ageEntries = crowdEntries.map((e) => e.age).filter(Boolean) as NonNullable<Beat["crowdAge"]>[];
      const ageMap = new Map<string, number>();
      for (const a of ageEntries) ageMap.set(a, (ageMap.get(a) ?? 0) + 1);
      const domCrowdAge =
        (ageEntries.length
          ? ([...ageMap.entries()].sort((a, b) => b[1] - a[1])[0][0] as NonNullable<Beat["crowdAge"]>)
          : domCrowd === "friends"
            ? "young"
            : domCrowd === "elders"
              ? "elder"
              : domCrowd === "kids"
                ? "child"
                : null) ?? null;
      const firstCrowdPos = crowdEntries[0].pos;
      let dispersed = false;
      for (let pos = 0; pos < L; pos++) {
        const beat = beats[run[pos]];
        if (pos > firstCrowdPos && !beat.crowd && CROWD_DISPERSE_RE.test(textAt(pos))) {
          dispersed = true;
        }
        if (!dispersed) {
          beat.crowd = domCrowd;
          if (domCrowdAge) beat.crowdAge = domCrowdAge;
        }
      }
    }

    run.forEach((idx, pos) => {
      const b = beats[idx];
      if (JSON.stringify([b.present, b.act, b.empty, b.meal, b.crowd, b.crowdAge]) !== beforeSnap[pos]) {
        changed++;
      }
    });
  }
  return changed;
};

// ───────────── step 4: beats → stage (code, deterministic) ─────────────
const MODERN =
  /(office|hospital|school|apartment|cafe|phong_kham|benh_vien|chung_cu|van_phong|truong|xe_|quan_ca_phe)/;
const OUTDOOR_BARE = /(road|duong|field|ruong|grave|nghia_dia|mo_|river|song|rach|water|forest|rung|beach|bien|bridge|cau|swamp|bung|shrine|mieu)/i;
const poseFor = (
  a: Activity,
  b: Beat,
  sb: Storyboard,
): {
  pose?: string;
  motion?: string;
  face?: string;
  move?: string;
  speak?: boolean;
  lead?: boolean;
} => {
  const floor = OUTDOOR_BARE.test(b.place) || (sb.era !== "nay" && !MODERN.test(b.place));
  switch (a) {
    case "talk":
      return { pose: "stand", speak: true };
    case "travel":
      return { pose: "travel" };
    case "arrive":
      return { pose: "stand", move: "near" };
    case "leave":
      return { pose: "stand", move: "far", face: "back" };
    case "sit":
      return { pose: floor ? "sit_floor" : "sit" };
    case "eat":
      return { pose: floor ? "sit_floor_eat" : "sit_eat" };
    case "tea":
      return { pose: "sit_floor" };
    case "lie":
    case "wake":
      return { pose: "lie_bed" };
    case "bow":
      return b.target === "altar" || b.target === "grave"
        ? { pose: "bow_back", face: "back" }
        : { pose: "bow_respect" };
    case "kneel":
      return b.target === "altar" || b.target === "grave"
        ? { pose: "kneel_back", face: "back" }
        : { pose: "kneel_pray" };
    case "kneel_bow":
      return { pose: "stand", motion: "kneel-bow" };
    case "fall":
      return { pose: "stand", motion: "fall" };
    case "flee":
      return {
        pose: "travel",
        lead: true,
        ...(b.stumble ? { motion: "fall" } : {}),
      };
    case "chase":
      return { pose: "travel" };
    case "sink":
      return { pose: "reach", motion: "sink" };
    case "corpse":
      return b.indoor &&
        /(giuong|buong_ngu|phong_ngu|benh_vien|giuong_benh|bedroom|hospital|ward)/i.test(
          `${b.place} ${b.where}`,
        )
        ? { pose: "dead_bed" }
        : { pose: "lie_ground" };
    case "sweep":
    case "wash":
    case "hoe":
      return { pose: a };
    case "carry":
      return { pose: "carry_pole" };
    case "cook":
      return { pose: "cook_toss" };
    case "phone_call":
      return { pose: "phone_call" };
    case "read_phone":
      return { pose: "check_phone" };
    case "look_down":
      return { pose: "crouch_inspect" };
    case "scared":
      return {pose: "stand"}; // fear shows on the face only (mood), never hands on the head
    case "cry":
      return {pose: "despair"};
    case "hanging":
      return {pose: "hanging"};
    case "reach_up":
      return {pose: "reach_up"};
    case "climb":
      return {pose: "climb"};
    case "lift_heavy":
      return {pose: "stand", motion: "lift-heavy"};
    case "heave_throw":
      return {pose: "stand", motion: "heave-throw"};
    case "carry_putdown":
      return {pose: "stand", motion: "carry-putdown"};
    case "leap_joy":
      return {pose: "stand", motion: "leap-joy"};
    case "crouch_crawl":
      return {pose: "stand", motion: "crouch-crawl"};
    case "knockback_fall":
      return {pose: "stand", motion: "knockback-fall"};
    case "get_up":
      return {pose: "stand", motion: "get-up"};
    case "cheer_victory":
      return {pose: "stand", motion: "cheer-victory"};
    case "pickup_inspect":
      return {pose: "stand", motion: "pickup-inspect"};
    case "startle_jump":
      return {pose: "stand", motion: "startle-jump"};
    case "push_shove":
      return {pose: "stand", motion: "push-shove"};
    case "crawl_scramble":
      return {pose: "stand", motion: "crawl-scramble"};
    case "collapse_faint":
      return {pose: "stand", motion: "collapse-faint"};
    case "dig_chop":
      return {pose: "stand", motion: "dig-chop"};
    default:
      return { pose: "stand" };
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
/** Taken off on coming into a house. */
const OUTDOOR_HATS = new Set(["non_la", "khan_ran", "mu_coi", "mu_bao_hiem", "mu_bao_ho", "mu_tai_beo"]);

export const applyStoryboard = (
  acts: any[],
  sceneLines: { id: string; count: number }[],
  board: Storyboard,
  spirit: boolean,
): any[] => {
  const sb: Storyboard = { ...board, beats: fitStage(board.beats) };
  const byName = new Map(sb.cast.map((c, k) => [c.name, { ...c, order: k }]));
  let g = 0;
  for (const sc of sceneLines) {
    const act = acts.find((a) => a.id === sc.id);
    const beats = sb.beats.slice(g, g + sc.count);
    g += sc.count;
    if (!act || !beats.length) continue;
    // Up to 7 named cast members per scene (supports full 5-kid group + both grandparents simultaneously!)
    const count = new Map<string, number>();
    for (const b of beats)
      for (const n of b.present) count.set(n, (count.get(n) ?? 0) + 1);
    const chosen = [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([n]) => n)
      .sort(
        (a, b) => (byName.get(a)?.order ?? 99) - (byName.get(b)?.order ?? 99),
      );
    const slots = ["left", "right", "third", "fourth", "fifth", "sixth", "seventh"] as const;
    const slotOf = new Map(chosen.map((n, k) => [n, slots[k]]));
    act.fromStoryboard = true; // who is on stage per line is decided here: no "stay on stage" smoothing later
    act.mode =
      chosen.length >= 3 ? "trio" : chosen.length === 2 ? "duo" : "solo";
    for (const s of slots) {
      for (const k of [
        "Age",
        "Gender",
        "Outfit",
        "Hair",
        "Hat",
        "CustomOutfitColor",
        "CustomOutfitSvg",
        "CustomHatSvg",
      ])
        delete act[`${s}${k}`];
    }
    delete act.charThird;
    delete act.charFourth;
    delete act.charFifth;
    delete act.charSixth;
    delete act.charSeventh;
    // Helper to derive appropriate headwear for any cast member in this scene
    const hatForMember = (c: CastMember & { order: number }, n: string) => {
      if (c.customHatSvg) return "none";
      if (c.hat) return c.hat;
      // counted over the whole story, so a hat never comes and goes between two chapters
      const outside = sb.beats.filter((b) => b.present.includes(n) && !b.indoor);
      const outdoorWork = outside.filter((b) => ["travel", "hoe", "carry", "sweep"].includes(b.act[n] ?? "")).length;
      const formal = beats.some(
        (b) =>
          b.present.includes(n) &&
          (b.target === "altar" || b.crowd === "funeral"),
      );
      if (c.outfit === "doctor_coat") return "none";
      if (c.outfit === "ao_thay_mo") return "khan_piau";
      if (c.outfit === "ao_cham_nu")
        return c.age === "elder" ? "khan_dao" : "khan_piau";
      if (c.outfit === "ao_tho_cam")
        return c.gender === "f"
          ? "khan_piau"
          : outdoorWork > 0
            ? "khan_ran_rung"
            : "none";
      if (c.outfit === "ao_di_rung") return "khan_ran_rung";
      if (c.outfit === "ao_giao_hang") return outdoorWork > 0 ? "mu_bao_hiem" : "none";
      if (c.outfit === "ao_cong_nhan") return outdoorWork > 0 ? "mu_bao_ho" : "none";
      if (c.outfit === "ao_tu_than") return c.age === "child" ? "none" : "khan_mo_qua";
      if (c.outfit === "ao_khan_ran" && c.gender === "m" && c.age !== "child" && outdoorWork > 0) return "khan_ran";
      if (c.outfit === "ao_cong_an") return "mu_kepi";
      if (c.outfit === "ao_can_bo")
        return outdoorWork > 0 ||
          beats.some((b) => b.present.includes(n) && !b.indoor)
          ? "mu_coi"
          : "none";
      if (c.outfit === "ao_dai_can") return outdoorWork > 0 ? "mu_coi" : "none";
      return sb.era !== "nay" && outdoorWork >= Math.max(1, outside.length / 3)
        ? "non_la"
        : formal && c.age === "elder" && c.gender === "m"
          ? "khan_dong"
          : "none";
    };
    chosen.forEach((n, k) => {
      const c = byName.get(n)!;
      const s = slots[k];
      if (s === "left") act.charLeft = n;
      else if (s === "right") act.charRight = n;
      else if (s === "third") act.charThird = n;
      else if (s === "fourth") act.charFourth = n;
      else if (s === "fifth") act.charFifth = n;
      else if (s === "sixth") act.charSixth = n;
      else act.charSeventh = n;
      act[`${s}Age`] = c.age;
      act[`${s}Gender`] = c.gender;
      if (c.outfit) act[`${s}Outfit`] = c.outfit;
      if (c.hair) act[`${s}Hair`] = c.hair;
      act[`${s}Hat`] = hatForMember(c, n);
      if (c.customOutfitColor)
        act[`${s}CustomOutfitColor`] = c.customOutfitColor;
      if (c.customOutfitSvg) act[`${s}CustomOutfitSvg`] = c.customOutfitSvg;
      if (c.customHatSvg) act[`${s}CustomHatSvg`] = c.customHatSvg;
    });
    if (!chosen.length) act.mode = "solo";
    // crowd for the scene if the story says so
    const crowds = beats.map((b) => b.crowd).filter(Boolean) as string[];
    if (crowds.length) {
      act.crowd = crowds.sort(
        (a, b) =>
          crowds.filter((x) => x === b).length -
          crowds.filter((x) => x === a).length,
      )[0];
      act.crowdCount = 6;
      const crowdAges = beats
        .map((b) => b.crowdAge)
        .filter(Boolean) as string[];
      if (crowdAges.length) {
        act.crowdAge = crowdAges.sort(
          (a, b) =>
            crowdAges.filter((x) => x === b).length -
            crowdAges.filter((x) => x === a).length,
        )[0];
      } else delete act.crowdAge;
    } else {
      delete act.crowd;
      delete act.crowdAge;
    }
    // per line: keep the director's camera / sound / cards / notes, replace the acting
    // Lock slot mapping & setPiece per contiguous location run so NO character ever swaps sides mid-room
    // and NO meal tray / tea table / altar ever flickers in or out mid-scene!
    const old: any[] = Array.isArray(act.lineBeats) ? act.lineBeats : [];
    const locRuns = groupLocationRuns(beats);
    const runIdByLine = new Array<number>(beats.length).fill(-1);
    const runSlotMap = new Map<number, Map<string, number>>();
    const runPieceMap = new Map<number, string | null>();

    const pieceForBeat = (b: Beat): string | null => {
      if (b.empty && b.insert) return null;
      const doing = Object.values(b.act);
      const floor = sb.era !== "nay" && !MODERN.test(b.place);
      const teaAllowed =
        b.indoor ||
        /(house_front|back_yard|rural_red_yard|rural_mud_yard|cafe|san_|hien_|vuon_|quan_)/i.test(
          `${b.set ?? ""} ${b.place} ${b.where}`,
        );
      if (b.meal || doing.includes("eat")) return floor ? "meal_floor" : "meal_table";
      if (doing.includes("tea") && teaAllowed) return b.indoor && floor ? "tea_floor" : "tea_table";
      if (b.target === "altar" && (doing.includes("bow") || doing.includes("kneel"))) return "altar";
      return null;
    };

    locRuns.forEach((run, rIdx) => {
      for (const li of run) runIdByLine[li] = rIdx;
      // Stable slot assignment for the entire contiguous location stretch
      const runFreq = new Map<string, number>();
      const runSpeaks = new Map<string, number>();
      for (const li of run) {
        const b = beats[li];
        const pres = b.empty ? [] : b.present;
        for (const nm of pres) {
          runFreq.set(nm, (runFreq.get(nm) ?? 0) + 1);
          if (b.speaker === nm) runSpeaks.set(nm, (runSpeaks.get(nm) ?? 0) + 1);
        }
      }
      const assigned = new Map<string, number>();
      const takenSlots = new Set<number>();
      // First pin any act-level `chosen` cast members who appear in this run to their canonical slot
      for (const nm of runFreq.keys()) {
        const ci = chosen.indexOf(nm);
        if (ci >= 0 && ci < 7) {
          assigned.set(nm, ci);
          takenSlots.add(ci);
        }
      }
      // Next pin any extra cast members in this run into remaining free slots (fixed across the whole run!)
      const extraInRun = [...runFreq.keys()]
        .filter((nm) => !assigned.has(nm))
        .sort((a, b) => {
          const sa = (runSpeaks.get(a) ?? 0) > 0 ? 1 : 0;
          const sb = (runSpeaks.get(b) ?? 0) > 0 ? 1 : 0;
          if (sb !== sa) return sb - sa;
          const fa = runFreq.get(a) ?? 0;
          const fb = runFreq.get(b) ?? 0;
          if (fb !== fa) return fb - fa;
          return (byName.get(a)?.order ?? 99) - (byName.get(b)?.order ?? 99);
        });
      for (const nm of extraInRun) {
        const free = [0, 1, 2, 3, 4, 5, 6].find((si) => !takenSlots.has(si));
        if (free !== undefined) {
          assigned.set(nm, free);
          takenSlots.add(free);
        }
      }
      runSlotMap.set(rIdx, assigned);

      // Stable setPiece across the entire contiguous location stretch (meal > tea > altar)
      const piecesInRun = run.map((li) => pieceForBeat(beats[li])).filter(Boolean) as string[];
      if (piecesInRun.length) {
        const mealP = piecesInRun.find((p) => p.startsWith("meal_"));
        const teaP = piecesInRun.find((p) => p.startsWith("tea_"));
        runPieceMap.set(rIdx, mealP ?? teaP ?? piecesInRun[0]);
      } else {
        runPieceMap.set(rIdx, null);
      }
    });

    // Resolve each line's effective present list & locked slot assignment first so we can annotate genuine mid-scene enter/exit
    const resolvedPresent: string[][] = beats.map((b, li) => {
      let presentNow = b.empty ? [] : [...b.present];
      if (
        presentNow.length === 0 &&
        !b.insert &&
        li > 0 &&
        li < beats.length - 1
      ) {
        const prevB = beats[li - 1];
        const nextB = beats[li + 1];
        if (
          prevB &&
          nextB &&
          prevB.place === b.place &&
          nextB.place === b.place &&
          prevB.indoor === b.indoor &&
          nextB.indoor === b.indoor &&
          prevB.present.length > 0 &&
          nextB.present.length > 0
        ) {
          const shared = prevB.present.filter((nm) => nextB.present.includes(nm));
          if (shared.length > 0) presentNow = shared;
        }
      }
      return presentNow;
    });

    const isGhostCast = (nm: string) =>
      byName.get(nm)?.ghost === true || GHOST_NAME_RE.test(nm);

    act.lineBeats = beats.map((b, li) => {
      const keep: any = {};
      for (const k of [
        "sfx",
        "sfxPause",
        "camera",
        "tension",
        "shadow",
        "card",
        "ambience",
        "note",
        "split",
      ])
        if (old[li]?.[k] !== undefined) keep[k] = old[li][k];

      const presentNow = resolvedPresent[li];
      const rIdx = runIdByLine[li];
      const lockedSlots = rIdx >= 0 ? runSlotMap.get(rIdx) : undefined;
      const slotAssign: (string | null)[] = [null, null, null, null, null, null, null];
      const overflow: string[] = [];
      for (const nm of presentNow) {
        const fixedIdx = lockedSlots?.get(nm);
        if (fixedIdx !== undefined && slotAssign[fixedIdx] === null) {
          slotAssign[fixedIdx] = nm;
        } else {
          const defaultIdx = chosen.indexOf(nm);
          if (defaultIdx >= 0 && defaultIdx < 7 && slotAssign[defaultIdx] === null) {
            slotAssign[defaultIdx] = nm;
          } else {
            overflow.push(nm);
          }
        }
      }
      for (const nm of overflow) {
        const freeIdx = slotAssign.indexOf(null);
        if (freeIdx >= 0) slotAssign[freeIdx] = nm;
      }

      const sameRunPrev = li > 0 && rIdx >= 0 && runIdByLine[li - 1] === rIdx;
      const sameRunNext = li < beats.length - 1 && rIdx >= 0 && runIdByLine[li + 1] === rIdx;

      slots.forEach((s, si) => {
        const n = slotAssign[si];
        if (!n) {
          keep[s] = { hidden: true }; // explicitly hide every unused slot (including third!) so no phantom figure flashes
          return;
        }
        const a = b.act[n] ?? (b.speaker === n ? "talk" : "stand");
        const bed = bedState(beats, li, n);
        const p = bed === "up" ? { pose: "sit_bed", speak: a === "talk" } : poseFor(a, b, sb);
        // Incense ONLY for altar / grave / cemetery / spirit worship (NEVER when bowing/kneeling to living parents/people!)
        const isSacredBow =
          (a === "bow" || a === "kneel") &&
          b.target !== "person" &&
          (b.target === "altar" ||
            b.target === "grave" ||
            ["altar_room", "rustic_altar", "ancient_altar", "graveyard", "shrine", "funeral_tent", "khmer_pagoda", "swamp_shrine"].includes(b.set ?? "") ||
            presentNow.some((nm) => isGhostCast(nm)));
        let mood = b.mood[n] ?? "serious";
        if (spirit && mood === "happy" && !b.cheer) mood = "serious";
        if (a === "wake") mood = "shock";
        if (a === "lie" && bed !== "up" && mood !== "shock" && mood !== "confused") mood = "sad"; // asleep / resting = eyes shut + warm Zzz (confused = lying awake)
        if (a === "corpse") mood = "dead"; // dead = pallid skin + X-slit dead eyes + zero breathing (distinct from sleeping!)
        if (["flee", "chase", "sink", "corpse"].includes(a))
          keep.camera = "wide"; // the whole action in the picture
        const isDynamicCast = chosen[si] !== n;
        const member = byName.get(n);
        // Genuine mid-scene entrance / exit inside the SAME location stretch:
        // living mobile characters walk in/out from off-screen edge; ghosts fade eerily; static corpses/hanging bodies NEVER walk in!
        const enteringMidScene = sameRunPrev && !resolvedPresent[li - 1].includes(n);
        const exitingMidScene = sameRunNext && !resolvedPresent[li + 1].includes(n);
        const isImmobileBody = a === "hanging" || a === "corpse" || a === "lie";
        const enterKind = enteringMidScene ? (isGhostCast(n) ? "fade" : isImmobileBody ? undefined : "walk") : undefined;
        const exitKind = exitingMidScene ? (isGhostCast(n) ? "fade" : isImmobileBody ? undefined : "walk") : undefined;
        const held = b.hold?.[n]?.trim();
        const heldBuiltIn =
          held && held.startsWith("oil_lamp")
            ? LAMP_ACTS.has(a)
              ? held
              : undefined
            : held && BUILT_IN_HOLD_PROPS.has(held) && held !== "none"
              ? held
              : undefined;
        const heldCustomSvg = held && !heldBuiltIn ? sb.handPropSvgs?.[held] : undefined;
        keep[s] = {
          ...(isDynamicCast && member
            ? {
                name: member.name,
                age: member.age,
                gender: member.gender,
                ...(member.outfit ? { outfit: member.outfit } : {}),
                ...(member.hair ? { hair: member.hair } : {}),
                hat: hatForMember(member, n),
                ...(member.customOutfitColor
                  ? { customOutfitColor: member.customOutfitColor }
                  : {}),
                ...(member.customOutfitSvg
                  ? { customOutfitSvg: member.customOutfitSvg }
                  : {}),
                ...(member.customHatSvg
                  ? { customHatSvg: member.customHatSvg }
                  : {}),
              }
            : {}),
          ...(p.pose ? { pose: held && a === "carry" ? "stand" : p.pose } : {}),
          ...(heldBuiltIn ? { prop: heldBuiltIn } : heldCustomSvg ? { customPropSvg: heldCustomSvg } : isSacredBow ? { prop: "incense" } : {}),
          ...(b.indoor && member && OUTDOOR_HATS.has(hatForMember(member, n)) ? { hat: "none" } : {}),
          mood,
          ...(p.motion ? { motion: p.motion } : {}),
          ...(p.lead ? { lead: true } : {}),
          ...(p.face ? { face: p.face } : {}),
          ...(p.move && !spirit ? { move: p.move } : {}),
          ...(enterKind ? { enter: enterKind } : {}),
          ...(exitKind ? { exit: exitKind } : {}),
          ...(b.speaker === n || p.speak ? { speak: true } : {}),
        };
      });
      const benches = slots.filter((_, si) => {
        const n = slotAssign[si] ?? (rIdx >= 0 ? [...(runSlotMap.get(rIdx)?.entries() ?? [])].find(([, k]) => k === si)?.[0] : undefined);
        return Boolean(n && b.seats?.includes(n));
      });
      if (benches.length && !b.insert) keep.benches = benches;
      // Pre-rendered set piece for the entire contiguous location stretch (never flickers mid-room or leaks onto other places!)
      const piece = rIdx >= 0 ? runPieceMap.get(rIdx) ?? null : pieceForBeat(b);
      if (piece && !b.insert) keep.setPiece = piece;
      // Per-line crowd & crowdAge override so indoor scenes hide crowd and young/elder/cadre crowds never mix!
      if (act.crowd || b.crowd) keep.crowd = b.crowd ?? "none";
      if (b.crowdAge) keep.crowdAge = b.crowdAge;
      return keep;
    });
    // Only promote act.setPiece when EVERY non-insert line in this act shares the exact same setPiece;
    // otherwise keep it strictly per-line so a room's meal tray NEVER leaks onto a road in the same act!
    const nonInsertBeats = act.lineBeats.filter((_: any, i: number) => !beats[i]?.insert);
    const firstPiece = nonInsertBeats[0]?.setPiece;
    if (firstPiece && nonInsertBeats.length > 0 && nonInsertBeats.every((x: any) => x.setPiece === firstPiece)) {
      act.setPiece = firstPiece;
    } else {
      delete act.setPiece;
    }
  }
  return acts;
};

/** Per global line: the background hint for the backdrop planner (same place keys, time, what must be visible). */
export const backdropHints = (sb: Storyboard): string[] =>
  sb.beats.map((b) => {
    const lying = Object.values(b.act).some((a) => a === "lie" || a === "wake");
    return `[place=${b.place}; ${b.where}; ${b.time}${b.indoor ? "; indoors" : "; outdoors"}${b.see ? `; show: ${b.see}` : ""}${lying ? "; someone lies in bed (draw NO bed)" : ""}${b.meal ? "; family meal (draw no table, the cast brings the tray)" : ""}]`;
  });
