/**
 * Code-drawn scenery for long stories: no generated pictures. A scene is plain data (which set, what time, which
 * props), chosen per narration line from the storyboard (scripts/lib/drawn_bg.ts) and drawn by DrawnScene.tsx.
 * This file has no React so the studio scripts can import the lists.
 */
export const SETS = [
  // indoors
  "main_room", // the family's front room
  "old_room", // old wooden-plank house
  "rural_tiled_house", // ngôi nhà làng quê Việt Nam lót gạch men bóng / gạch bông & ốp gạch chân tường
  "rural_mud_interior", // bên trong ngôi nhà tranh vách đất nền đất nện làng quê xưa
  "altar_room", // ancestor / incense altar (modern/mid-century; auto-uses rustic raw-wood altar when era="xua")
  "rustic_altar", // bàn thờ gỗ mộc đơn sơ nhà nghèo / nhà nông bình thường ngày xưa (gỗ mộc, vách đất/ván gỗ, đèn dầu hột vịt, bát nhang gốm, mâm chuối trầu cau)
  "ancient_altar", // bàn thờ cổ nhà giàu / địa chủ / từ đường / nhà thờ họ (cột gỗ lim, cửa võng, bài vị son thếp vàng, đỉnh đồng hạc chầu, đèn lồng cổ)
  "bedroom",
  "kitchen",
  "hallway", // corridor with doors
  "stairs",
  "cellar", // storage / pit / dark space
  "hospital",
  "cafe", // tea stall, eatery, shop
  "office", // office, classroom
  "village_hall", // nhà văn hóa thôn / phòng họp xã có phông đỏ sao vàng & bàn họp
  "vehicle_cab", // seen from inside, through the windscreen
  // outdoors
  "house_front", // country house with a yard
  "rural_red_yard", // sân trước ngôi nhà làng quê Việt Nam lót gạch men đỏ bóng, mái ngói, hàng hiên, hàng cau & giàn hoa giấy
  "rural_mud_yard", // sân đất nện trước ngôi nhà tranh vách đất làng quê xưa có cây rơm, rào tre, cửa chống nạng & lu nước
  "school_yard", // sân trường làng quê Bắc Bộ: dãy lớp tường vàng mái ngói đỏ, cột cờ, cây bàng
  "longan_crossroads", // ngã tư đường đê bê tông cạnh ruộng lúa với cây nhãn cổ thụ 50 năm tuổi không quả đứng sừng sững
  "back_yard",
  "city_street", // town houses and an iron gate
  "village_road",
  "forest_road", // road through rubber / pine forest
  "bridge",
  "field",
  "water", // river, pond
  "graveyard",
  "shrine", // roadside shrine, temple under a banyan
  "funeral_tent",
  "market",
  "beach",
  // Mekong Delta / Southern river horror sets
  "mekong_canal", // Rạch Mưng Lớn with nipa palms & upstream water hyacinths
  "stilt_house", // wooden stilt house with thatch roof over the canal
  "stilt_interior", // inside a Mekong stilt house (thatch walls, mosquito net, canal view)
  "khmer_pagoda", // Khmer temple with tiered curved spires & sugar palms
  "swamp_shrine", // mossy Miếu Âm Nương under a gnarled kapok tree beside flooded marsh
  // Highland / Ethnic Mountain & Deep Jungle sets (Tây Bắc, Trường Sơn, Tây Nguyên)
  "mountain_village", // bản làng vùng cao: dãy núi sương mù, ruộng bậc thang, nhà sàn gỗ mái tranh trên sườn đồi
  "highland_interior", // trong nhà sàn dân tộc: vách nứa, thổ cẩm, bắp ngô treo, gùi mây, bếp lửa giữa nhà
  "deep_jungle", // rừng già / rừng thiêng đại ngàn: cổ thụ rễ chùm, dây leo, tán rừng rậm, sương núi
  "mountain_stream", // suối đá & thác nước giữa núi rừng sương mù
  "mountain_cave", // hang đá rừng sâu / vách núi thiêng / miếu đá cột vải đỏ
] as const;
export type SetKind = (typeof SETS)[number];

export const INDOOR_SETS: ReadonlySet<SetKind> = new Set<SetKind>([
  "main_room", "old_room", "rural_tiled_house", "rural_mud_interior", "altar_room", "rustic_altar", "ancient_altar", "bedroom", "kitchen", "hallway", "stairs", "cellar", "hospital", "cafe", "office", "village_hall", "vehicle_cab", "stilt_interior", "highland_interior",
]);

/** Close-up of one thing, shown instead of the set (a line about an object, nobody on stage). */
export const INSERTS = [
  "phone", "letter", "notice", "photo", "padlock", "key", "incense", "oil_lamp", "door", "clock", "calendar", "money",
  "knife", "box", "shirt", "fire", "map", "button", "bowl",
] as const;
export type InsertKind = (typeof INSERTS)[number];

/** Extra things standing in a set because the story mentions them. */
export const PROPS = [
  "van", "bus", "truck", "motorbike", "coffin", "twin_coffins", "talisman_coffins", "grave", "dark_figure", "dark_row",
  "flames", "altar", "boat", "banyan", "well", "lantern", "sign", "rain", "fog", "boxes", "bubbles",
  "speakers", "trung_bird", "hex_circle", "hex_circle_burning", "red_altar_glow", "eerie_green", "wood_pile", "high_window_beam",
  "hyacinths", "blood_moon", "spirit_mirror",
  "campfire", "bamboo_torch", "spirit_totem", "agarwood_tree", "gui_basket",
  "pig", "cow", "buffalo", "dog", "cat", "chicken", "duck",
  "cradle", "torch_drop", "mixer", // banana-sheath cradle with a living baby in it (on the boat when there is one)
] as const;
export type PropKind = (typeof PROPS)[number];

export type DrawnSpec = {
  set: SetKind;
  time: "day" | "dusk" | "night";
  era: "xua" | "cu" | "nay";
  /** Stable per place: the same place always gets the same colours and arrangement. */
  seed: number;
  props?: PropKind[];
  insert?: InsertKind;
  /** Short words written on a sign, paper or phone screen (from the story). */
  label?: string;
  /** Somebody lies in bed: the figure brings its own bed, the set draws none. */
  noBed?: boolean;
  /** Office without the blackboard (a counter, a police post); house front without its right window (a see-through ghost stands there). */
  plain?: boolean;
  /** Multi-storey villa override (e.g. 4 for Ông Đảm's 4-storey house + annex). */
  floors?: number;
  /** Number of portrait frames on the ancestor altar (default 1; e.g. 2 for mother+sister or Lệ+Đức). */
  portraits?: number;
  /** Auto-drawn 1920×1080 2D vector backdrop SVG when no built-in set matches the story's exact location. */
  customSvg?: string;
  /** Short description of the custom auto-drawn location (for debugging/cache). */
  customLabel?: string;
};

/** Ground line of every set, as drawn in a 1920×1080 frame (matches the wide stickman stage). */
export const DRAWN_W = 1920;
export const DRAWN_H = 1080;
export const DRAWN_FEET = 929;
