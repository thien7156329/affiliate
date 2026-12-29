/**
 * Deterministic story-world / region classifier & cast-role trait inference.
 * Shared across storyboard generation (story_beats.ts), drawn scenery (drawn_bg.ts),
 * and AI backdrop / visual direction prompts (ai_studio.ts) so scenes and characters
 * ALWAYS match the actual setting and roles of the story.
 */
import type {SetKind} from "../../src/shared/figures/scenery/types";

export type StoryWorld = "highland" | "mekong" | "modern_urban" | "lowland";
export type StoryEra = "xua" | "cu" | "nay";

/** Accent-stripped lowercase text padded with single spaces for safe whole-word matching. */
export const plainWords = (s: string): string =>
  ` ${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/** Accent-preserving lowercase text padded with single spaces for safe Vietnamese whole-word matching. */
export const markedWords = (s: string): string =>
  ` ${s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

export const hasWord = (paddedText: string, alts: string): boolean =>
  new RegExp(` (?:${alts})(?= )`, "u").test(paddedText);

const countMatches = (paddedText: string, alts: string): number => {
  const m = paddedText.match(new RegExp(` (?:${alts})(?= )`, "gu"));
  return m ? m.length : 0;
};

export type StoryWorldInfo = {
  world: StoryWorld;
  /** True when the story strongly features deep jungle / agarwood hunting / mountain caves. */
  heavyJungle: boolean;
  /** True when medical / hospital / doctor scenes appear in the story. */
  hasHospital: boolean;
  /** True when police / forest rangers / local cadres appear in the story. */
  hasOfficials: boolean;
  defaultIndoorSet: (era: StoryEra) => SetKind;
  defaultOutdoorSet: (era: StoryEra) => SetKind;
  /** Concise Vietnamese guidance injected into storyboard prompts. */
  promptSummaryVi: string;
  /** Adaptive English backdrop tone for AI-generated backdrops (Shorts 9:16 & segment fixes). */
  spiritToneEn: string;
};

const HIGHLAND_PAT =
  "ban lang|vung cao|mien nui|tay bac|tay nguyen|vung dong bac|truong son|dai ngan|ruong bac thang|dan toc|nguoi mong|h mong|nguoi dao|nguoi thai|nguoi tay|nguoi nung|nguoi muong|nguoi e de|ba na|gia rai|gia lang|thay mo|truong ban|tim tram|tram huong|cay do bau|phu tram|rung gia|rung thieng|rung sau|nui rung|suoi rung|suoi da|hang da|chiec gui|cai gui|khan pieu|tho cam|bep lua nha san|nha trinh tuong|kiem lam|bien phong|ban muong|deo cao|son la|ha giang|lao cai|yen bai|tinh lai chau|dien bien|cao bang|lang son|kon tum|gia lai|dak lak|lam dong|hoa binh|cao nguyen moc chau|sa pa|sapa|suon nui|vach nui|dinh nui|ban xa|dau ban|cuoi ban";
/** Red River delta village: "gió Đông Bắc", "hướng Đông Bắc" and the like must never turn these stories into highland ones. */
const LOWLAND_PAT =
  "dinh lang|san dinh|cong dinh|trong dinh|gian tho dinh|ao nghe|ao dinh|ao lang|luy tre|cay da|cay gao|cong lang|dau lang|hai duong|hung yen|thai binh|nam dinh|bac ninh|ha nam|hai phong";
const JUNGLE_PAT =
  "rung gia|rung sau|rung thieng|dai ngan|truong son|tim tram|cay do bau|phu tram|di rung|lac rung|san thu|rung cam|rung ma|hang da|suoi rung|thac nuoc";
const MEKONG_PAT =
  "mien tay|song cuu long|rach mung|luc binh|xuong ba la|chua khmer|su cu|mieu am nuong|ben rach|van khe|can tho|ca mau|an giang|kien giang|dong thap|ben tre|long an|tra vinh|soc trang|bac lieu|vinh long|tien giang|hau giang|miet vuon|miet duoi|muong vuon|con dat|chay xuong|cheo xuong|ghe bau";
const MODERN_URBAN_PAT =
  "chung cu|can ho|van phong|cong ty|phong tro|sai gon|tp hcm|thanh pho|facetime|zalo|facebook|camera an ninh|o to|xe hoi|taxi|grab|cao toc|khach san|trung tam thuong mai|dai hoc|quan mot|quan ba|quan bay|quan muoi|benh vien|phong cap cuu|nha xac|toa nha|thang may|chung cu cu";
const HOSPITAL_PAT =
  "benh vien|phong cap cuu|khoa cap cuu|phong benh|giuong benh|tram xa|phong kham|nha xac|bac si|y ta|dieu duong|phong mo|xe cuu thuong";
const OFFICIALS_PAT =
  "cong an|canh sat|dieu tra vien|don cong an|can bo|kiem lam|tram kiem lam|bien phong|don bien phong|uy ban|chu tich xa|truong thon|truong ban|bi thu|thanh tra|dan quan|bo doi";

export const detectStoryWorld = (topic: string, lines: string[]): StoryWorldInfo => {
  const topicP = plainWords(topic);
  const bodyP = plainWords(lines.join(" "));

  const score = (pat: string) => countMatches(topicP, pat) * 3 + countMatches(bodyP, pat);
  const highlandScore = score(HIGHLAND_PAT);
  const lowlandScore = score(LOWLAND_PAT);
  const jungleScore = score(JUNGLE_PAT);
  const mekongScore = score(MEKONG_PAT);
  const urbanScore = score(MODERN_URBAN_PAT);
  const hasHospital = score(HOSPITAL_PAT) >= 2;
  const hasOfficials = score(OFFICIALS_PAT) >= 1;

  let world: StoryWorld = "lowland";
  if (highlandScore >= 3 && highlandScore >= mekongScore && highlandScore >= urbanScore && highlandScore > lowlandScore) {
    world = "highland";
  } else if (mekongScore >= 3 && mekongScore >= urbanScore) {
    world = "mekong";
  } else if (urbanScore >= 4 && highlandScore < 3 && mekongScore < 3) {
    world = "modern_urban";
  }

  const heavyJungle = world === "highland" && jungleScore >= 3 && countMatches(`${topicP}${bodyP}`, "ban lang|nha san|dau ban|cuoi ban|truong ban|gia lang") === 0;

  const defaultIndoorSet = (era: StoryEra): SetKind => {
    if (world === "highland") return "highland_interior";
    if (world === "mekong") return "stilt_interior";
    if (world === "modern_urban") return "main_room";
    return era === "xua" ? "old_room" : "main_room";
  };

  const defaultOutdoorSet = (_era: StoryEra): SetKind => {
    if (world === "highland") return heavyJungle ? "deep_jungle" : "mountain_village";
    if (world === "mekong") return "stilt_house";
    if (world === "modern_urban") return "city_street";
    return "house_front";
  };

  const promptSummaryVi =
    world === "highland"
      ? `BỐI CẢNH CHỦ ĐẠO: VÙNG CAO / NÚI RỪNG DÂN TỘC VIỆT NAM.
  • Trong nhà bản làng / nhà sàn / bếp lửa → ưu tiên set "highland_interior" (KHÔNG chọn "old_room" hay "stilt_interior" trừ khi truyện chuyển xuống đồng bằng).
  • Ngoài trời bản làng / sườn núi → "mountain_village"; rừng sâu / đi rừng / tìm trầm → "deep_jungle"; suối thác → "mountain_stream"; hang đá / vách núi → "mountain_cave"; đường đèo → "forest_road"; đồn công an / trụ sở ủy ban → "office"; bệnh viện / trạm xá → "hospital".
  • Trang phục dân bản vùng cao → "ao_tho_cam" (nam/nữ thổ cẩm), "ao_cham_nu" (phụ nữ áo chàm), "ao_thay_mo" (thầy mo / già làng), "ao_di_rung" (thợ rừng / tìm trầm). Đám đông dân bản → crowd "highland".
  • Cán bộ / kiểm lâm / biên phòng → "ao_can_bo"; công an / cảnh sát → "ao_cong_an"; chủ tịch xã / trưởng bản / bí thư → "ao_dai_can"; bác sĩ / y tá → "doctor_coat". Đám đông đoàn cán bộ / công an → crowd "cadre".`
      : world === "mekong"
        ? `BỐI CẢNH CHỦ ĐẠO: MIỀN TÂY SÔNG NƯỚC NAM BỘ.
  • Trong nhà sàn / nhà vách lá bên rạch → "stilt_interior"; ngoài nhà sàn / bến rạch → "stilt_house"; sông rạch lục bình → "mekong_canal"; chùa Khmer → "khmer_pagoda"; miếu hoang giữa bưng → "swamp_shrine".
  • Trang phục dân quê Nam Bộ → "ao_ba_ba" / "ao_khan_ran" (già làng/chức sắc → "ao_the"); công an → "ao_cong_an"; cán bộ → "ao_can_bo"; bác sĩ → "doctor_coat".`
        : world === "modern_urban"
          ? `BỐI CẢNH CHỦ ĐẠO: ĐỜI NAY / ĐÔ THỊ – HIỆN ĐẠI.
  • Trong nhà / căn hộ / phòng trọ → "main_room" / "bedroom" / "hallway" / "stairs"; bệnh viện / phòng khám / cấp cứu → "hospital"; văn phòng / trụ sở / đồn công an → "office"; phố xá / hẻm → "city_street"; trong ô tô → "vehicle_cab".
  • Trang phục đời nay → "office_shirt" / "hoodie" / "ao_caro" / "ao_khoac" / "ao_do_bo" (phụ nữ ở nhà); bác sĩ / y tá → "doctor_coat"; công an → "ao_cong_an"; cán bộ → "ao_can_bo"; ông bà lớn tuổi vẫn mặc đồ truyền thống ("ao_ba_ba" / "ao_nau_song") trừ khi là bác sĩ/công an.`
          : `BỐI CẢNH CHỦ ĐẠO: LÀNG QUÊ VIỆT NAM (${hasOfficials ? "có cán bộ/công an" : ""}${hasOfficials && hasHospital ? ", " : ""}${hasHospital ? "có bệnh viện/bác sĩ" : ""}${!hasOfficials && !hasHospital ? "truyền thống" : ""}).
  • Chọn "set" khớp 100% câu chuyện (nhà gỗ xưa → "old_room", nhà thường → "main_room", sân → "house_front", vườn → "back_yard", đường làng → "village_road", ngõ gạch/cổng làng → "brick_lane", đình làng → "communal_house", giếng làng → "village_well", đầm sen → "lotus_pond", bến đò → "river_ferry", quán nước → "tea_stall", vườn rau → "veggie_garden", sân phơi thóc → "harvest_yard", miếu/chùa → "shrine", nghĩa địa → "graveyard", bệnh viện → "hospital", trụ sở/đồn công an → "office").
  • Nếu có bác sĩ/y tá → "doctor_coat"; công an → "ao_cong_an"; cán bộ/kiểm lâm → "ao_can_bo"; chủ tịch xã/trưởng thôn → "ao_dai_can"; thầy cúng → "ao_thay_cung"; sư thầy → "ao_nau_song".`;

  const spiritToneEn =
    world === "highland"
      ? "SETTING WORLD: Vietnamese mountain highlands & ethnic minority villages (Tây Bắc / Trường Sơn / Tây Nguyên — misty jagged mountain peaks, terraced hillsides, wooden/bamboo stilt houses with hearth fires and brocade textiles, dense ancient jungle, rocky mountain streams, stone caves, bamboo torches, dirt mountain trails). Match the story's exact location per beat: if a line happens at a commune police post, forestry station, or rural clinic/hospital, draw THAT exact Vietnamese rural office/station/clinic honestly. Eerie, atmospheric lighting for spooky beats; calmer dawn/morning mist for reflective beats. NEVER draw abstract sci-fi labs, brain diagrams, charts, or studio sets."
      : world === "mekong"
        ? "SETTING WORLD: Mekong Delta river countryside of southern Vietnam (winding muddy canals lined with nipa palms and floating water hyacinths, wooden stilt houses with palm-thatch roofs over water, wooden sampans, mossy riverside shrines, Khmer pagodas, oil lamps, humid night mist). If a line moves to a hospital, police station, or town street, draw that exact Vietnamese place honestly. Eerie, atmospheric lighting; NEVER draw abstract sci-fi labs, brain diagrams, charts, or presenter studios."
        : world === "modern_urban"
          ? "SETTING WORLD: Present-day Vietnam (urban apartments, narrow city alleys, modern family homes, hospitals/clinics, police stations, offices, highways, street eateries — matching every line literally). Eerie, moody cinematic lighting for unsettling beats; realistic daylight/fluorescent lighting for hospital/office/morning beats. NEVER draw abstract sci-fi labs, brain diagrams, charts, or presenter studios."
          : "SETTING WORLD: Vietnamese countryside village (rice fields, bamboo hedges, old wooden or tiled-roof houses, banyan trees, village shrines, brick yards, dirt lanes, oil lamps for old-times stories; simple brick houses and rural roads for 1970s–90s/modern village stories). IMPORTANT: whenever a line actually takes place in a hospital/clinic, commune office, police station, city street, or mountain forest, draw THAT exact place literally — NEVER force a bamboo village onto a hospital, police office, or forest line. Eerie atmospheric lighting for spooky beats, calmer dawn/morning light for resolution beats. NEVER draw abstract sci-fi labs, brain diagrams, charts, or presenter studios.";

  return {
    world,
    heavyJungle,
    hasHospital,
    hasOfficials,
    defaultIndoorSet,
    defaultOutdoorSet,
    promptSummaryVi,
    spiritToneEn,
  };
};

export type InferredTraits = {
  age?: "child" | "teen" | "adult" | "middle" | "elder";
  gender?: "m" | "f";
  outfit?: string;
  ghost?: boolean;
  /** True when the role's outfit is a strong professional/cultural lock (e.g. doctor, police, shaman, cadre). */
  lockedOutfit?: boolean;
};

const GENERIC_OUTFITS = new Set(["", "none", "ao_ba_ba", "office_shirt", "hoodie"]);
const OUTSIDER_PAT =
  "nha bao|phong vien|du khach|khach du lich|phuot thu|sinh vien|ky su|giao vien|co giao|thay giao|tai xe|lai xe|thuong lai|khach la|nguoi thanh pho|nguoi duoi xuoi|doanh nhan|giam doc";

/**
 * Deterministic role-name inference (safe whole-word Vietnamese matching).
 * Used both for cast members the AI forgot and to guard/upgrade generic outfits so characters match the story.
 */
export const inferRoleTraits = (
  name: string,
  world: StoryWorld,
  era: StoryEra,
  existing?: {age?: "child" | "teen" | "adult" | "middle" | "elder"; gender?: "m" | "f"; outfit?: string},
): InferredTraits => {
  const m = markedWords(name);
  const p = plainWords(name);

  const ghost = hasWord(m, "ma|ma nữ|hồn ma|hồn|vong|vong linh|oán hồn|quỷ");

  // Age inference (accent-preserving so "ba" = father vs "bà" = grandmother, and "dì/chú/mẹ/bác" = middle-aged vs "cháu/anh/chị" = teen/adult!)
  let age: InferredTraits["age"] = existing?.age;
  const isElderName = hasWord(m, "ông|bà|cụ|lão|ngoại|nội|già làng|sư cụ|sư ông|bác già|ông già|bà già|cụ ông|cụ bà") && !hasWord(m, "ông chủ|bà chủ|ông chủ trẻ|bà chủ trẻ|bà xã|bà bầu");
  const isChildName = hasWord(m, "bé|cu|nhóc|thằng bé|con bé|đứa bé|em bé|cháu nhỏ|cháu bé|chú tiểu|út nhỏ|thằng nhỏ|con nhỏ");
  const isYoungMissOrBoy = hasWord(m, "cô bé|cô gái|cô dâu|cô nàng|cô nhỏ|cậu bé|cậu học trò|cậu nhỏ|cậu trai");
  const isMiddleName =
    !isElderName &&
    !isChildName &&
    !isYoungMissOrBoy &&
    (hasWord(m, "dì|thím|mợ|mẹ|má|u|bầm|chú|bác|ba|bố|cha|tía|cô|cậu|trung niên|trưởng thôn|trưởng bản|chủ tịch|ông chủ|bà chủ")) &&
    !hasWord(m, "ông chủ trẻ|bà chủ trẻ|bác sĩ trẻ");
  const isTeenName =
    !isElderName &&
    !isChildName &&
    !isMiddleName &&
    hasWord(m, "cậu bé|cô bé|học sinh|sinh viên|thiếu nữ|chàng trai trẻ|cô gái trẻ|cháu gái|cháu trai|cháu lớn|em gái|em trai");
  if (!age) {
    if (isElderName) age = "elder";
    else if (isChildName) age = "child";
    else if (isMiddleName) age = "middle";
    else if (isTeenName) age = "teen";
  } else if (age === "adult" && isMiddleName) {
    // Upgrade AI's generic "adult" to distinct "middle" when Vietnamese kinship title clearly marks middle-aged (Dì / Cô / Mẹ / Chú / Bác / Bố)!
    age = "middle";
  }

  // Gender inference
  let gender: InferredTraits["gender"] = existing?.gender;
  const isFemaleName = hasWord(
    m,
    "bà|mẹ|má|u|bầm|chị|cô|dì|thím|mợ|nữ|gái|vợ|con dâu|cô dâu|bà đồng|ni cô|vãi|sư cô|y tá|nương|mị|lan|hoa|mai|hương|hạnh|lệ|ngọc|trang|thảo|linh|nhung|phương|tuyết|hồng|oanh|yến|vy|nhi|nga|thu|hà|thúy|thủy|diệp|quyên|trinh|loan|chi|hiền|tâm|mây|sương|đào|cúc|trúc|phượng",
  );
  const isMaleName = hasWord(
    m,
    "ông|ba|bố|cha|tía|chú|bác|cậu|anh|nam|trai|chồng|con rể|chú rể|thầy|lão|già làng|trưởng bản|trưởng thôn|chủ tịch|cu|thằng|sư ông|sư cụ|hòa thượng|chú tiểu|hùng|minh|tuấn|dũng|hải|sơn|nam|tùng|bình|long|đức|hoàng|phong|cường|khánh|thắng|trung|thành|lâm|huy|quân|quang|vinh|tài|lộc|phúc|kiên|hiếu|khang|thịnh|páo|sùng|chư|phủ|vừ|lầu|tráng|giàng|mùa|thào",
  );
  if (!gender) {
    if (isFemaleName && !isMaleName) gender = "f";
    else if (isMaleName && !isFemaleName) gender = "m";
  }
  const effGender: "m" | "f" = gender ?? "m";
  const effAge = age ?? "adult";

  // Strong role-specific outfit locks (always win over generic defaults)
  let outfit: string | undefined;
  let lockedOutfit = false;

  if (hasWord(p, "cong an|canh sat|dieu tra vien|thieu uy|trung uy|dai uy|thuong uy|thieu ta|trung ta|dai ta|doi truong dieu tra|truong cong an")) {
    outfit = "ao_cong_an";
    lockedOutfit = true;
  } else if (hasWord(p, "chu tich xa|chu tich huyen|pho chu tich|bi thu|truong thon|truong ban|thanh tra|can bo dia phuong")) {
    outfit = "ao_dai_can";
    lockedOutfit = true;
  } else if (hasWord(p, "can bo|kiem lam|bien phong|bo doi|dan quan|chien si|tram truong")) {
    outfit = "ao_can_bo";
    lockedOutfit = true;
  } else if (hasWord(p, "bac si|y ta|dieu duong|y si|duoc si|bac sy|thay thuoc benh vien")) {
    outfit = "doctor_coat";
    lockedOutfit = true;
  } else if (hasWord(p, "thay mo|gia lang|thay ngai")) {
    outfit = "ao_thay_mo";
    lockedOutfit = true;
  } else if (hasWord(p, "thay cung|thay phap|thay boi|ba dong|phap su|dao si")) {
    outfit = "ao_thay_cung";
    lockedOutfit = true;
  } else if (hasWord(p, "su thay|su cu|su co|su ong|hoa thuong|nha su|chu tieu|ni co|vai chua")) {
    outfit = "ao_nau_song";
    lockedOutfit = true;
  } else if (hasWord(p, "tim tram|phu tram|tho rung|tho san|di rung|tieu phu")) {
    outfit = "ao_di_rung";
    lockedOutfit = true;
  } else if (hasWord(p, "de tang|tang chu")) {
    outfit = "ao_tang";
    lockedOutfit = true;
  } else if (hasWord(p, "shipper|giao hang|xe om")) {
    outfit = "ao_giao_hang";
    lockedOutfit = true;
  } else if (hasWord(p, "cong nhan|tho ho|tho xay")) {
    outfit = "ao_cong_nhan";
    lockedOutfit = true;
  } else if (era !== "xua" && hasWord(p, "hoc sinh|hoc tro")) {
    outfit = "ao_hoc_sinh";
    lockedOutfit = true;
  } else if (hasWord(p, "lien chi")) {
    outfit = "ao_tu_than";
    lockedOutfit = true;
  } else if (hasWord(p, "an may|an xin|hanh khat")) {
    outfit = "ao_va";
    lockedOutfit = true;
  } else if (hasWord(p, "dan toc|vung cao|nguoi mong|h mong|nguoi dao|nguoi thai|nguoi tay|nguoi muong|nguoi ban|dan ban")) {
    outfit = effGender === "f" ? "ao_cham_nu" : "ao_tho_cam";
    lockedOutfit = true;
  }

  // World-based default when AI omitted outfit OR gave a generic lowland/modern shirt to a local highland villager
  const curOutfit = existing?.outfit ?? "";
  if (!outfit) {
    if (world === "highland" && !hasWord(p, OUTSIDER_PAT) && GENERIC_OUTFITS.has(curOutfit)) {
      if (effAge === "elder" && effGender === "m" && hasWord(p, "gia|lao|cu|ong")) {
        outfit = "ao_thay_mo";
      } else {
        outfit = effGender === "f" ? "ao_cham_nu" : "ao_tho_cam";
      }
    } else if (!curOutfit) {
      if (era === "nay" && world === "modern_urban" && effAge !== "elder") {
        outfit = "office_shirt";
      } else if (effAge === "elder" && effGender === "m" && era === "xua") {
        outfit = "ao_the";
      } else {
        outfit = "ao_ba_ba";
      }
    }
  }

  return {
    ...(age ? {age} : {}),
    ...(gender ? {gender} : {}),
    ...(outfit ? {outfit} : {}),
    ...(ghost ? {ghost: true} : {}),
    ...(lockedOutfit ? {lockedOutfit: true} : {}),
  };
};

export type InferredCrowdAge = "young" | "elder" | "child";

const CROWD_YOUNG_PAT =
  "nhom ban|dam ban|ban be|may dua ban|tui ban|ban hoc|ban cung lop|sinh vien|nhom sinh vien|dam thanh nien|nhom thanh nien|thanh nien trong lang|thanh nien ban|may anh em tre|cac ban tre|nhung nguoi tre|dong nghiep|nhom phuot|doan phuot|dam hoc tro|hoc sinh cap ba|hoc sinh cap 3|nhom ban tre|dam con trai tre|may co gai tre|hoi ban|lu ban";
const CROWD_ELDER_PAT =
  "cac cu|may cu|cac cu gia|dam cu gia|bo lao|cac bo lao|hoi nguoi cao tuoi|hoi phu lao|cac ong ba gia|may ong lao|may ba lao|cac bac truong lao|nhung nguoi gia|cac gia lang|may ong cu|may ba cu";
const CROWD_CHILD_PAT =
  "lu tre|dam tre|may dua nho|may dua tre|bon tre|tre con trong lang|tre em|dam con nit|lu con nit|hoc sinh tieu hoc|may em nho|cac em nho";

/**
 * Deterministic crowd age-group inference from Vietnamese narration text.
 * Returns undefined when the text mentions mixed ages (e.g. both young and elders together) so mixed crowds stay mixed.
 */
export const inferCrowdAgeFromText = (text: string): InferredCrowdAge | undefined => {
  const p = plainWords(text);
  const young = hasWord(p, CROWD_YOUNG_PAT);
  const elder = hasWord(p, CROWD_ELDER_PAT);
  const child = hasWord(p, CROWD_CHILD_PAT);
  const hits = Number(young) + Number(elder) + Number(child);
  if (hits !== 1) return undefined; // mixed or unspecified → let mixed crowd stand
  if (young) return "young";
  if (elder) return "elder";
  if (child) return "child";
  return undefined;
};
