/**
 * Code-drawn scenery for long stories: no generated pictures. A scene is plain data (which set, what time, which
 * props), chosen per narration line from the storyboard (scripts/lib/drawn_bg.ts) and drawn by DrawnScene.tsx.
 * This file has no React so the studio scripts can import the lists.
 */
export const SETS = [
  // indoors
  "main_room", // the family's front room
  "old_room", // old wooden-plank house
  "altar_room", // ancestor / incense altar
  "bedroom",
  "kitchen",
  "hallway", // corridor with doors
  "stairs",
  "cellar", // storage / pit / dark space
  "hospital",
  "cafe", // tea stall, eatery, shop
  "office", // office, classroom
  "vehicle_cab", // seen from inside, through the windscreen
  // outdoors
  "house_front", // country house with a yard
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
] as const;
export type SetKind = (typeof SETS)[number];

export const INDOOR_SETS: ReadonlySet<SetKind> = new Set<SetKind>([
  "main_room", "old_room", "altar_room", "bedroom", "kitchen", "hallway", "stairs", "cellar", "hospital", "cafe", "office", "vehicle_cab", "stilt_interior",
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
};

/** Ground line of every set, as drawn in a 1920×1080 frame (matches the wide stickman stage). */
export const DRAWN_W = 1920;
export const DRAWN_H = 1080;
export const DRAWN_FEET = 929;
