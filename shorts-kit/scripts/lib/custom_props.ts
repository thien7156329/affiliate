/**
 * Auto-draw & persistently cache bespoke 2D SVG props for story items not in the built-in libraries:
 *   1) Handheld props (`sb.beats[].hold` → `Stickman.customPropSvg`, cached under `hand` in `public/img/custom-props/index.json`)
 *   2) Ground/stage props (`sb.beats[].customProps` → `DrawnSpec.customProps`, cached under `scene` in `public/img/custom-props/index.json`)
 *
 * Keeps the exact Vietnamese 2D storybook line style (`#241A16` / `#111827` outlines, warm tones, single-quoted SVG,
 * sanitized through `sanitizeInlineSvg`) so every story-specific object renders cleanly without manual coding.
 */
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {sanitizeInlineSvg} from "../../src/shared/figures/sanitizeSvg";
import {DRAWN_FEET, type CustomSceneProp} from "../../src/shared/figures/scenery/types";
import type {DrawnItem} from "./drawn_bg";
import type {Storyboard} from "./story_beats";
import {detectStoryWorld} from "./story_world";

const REPO = resolve(import.meta.dir, "../..");

const CUSTOM_PROPS_DIR = join(REPO, "public", "img", "custom-props");
const CUSTOM_PROPS_INDEX = join(CUSTOM_PROPS_DIR, "index.json");

/** Built-in StickProp ids that Stickman.tsx already draws natively (never need AI SVG generation). */
export const BUILT_IN_HOLD_PROPS: ReadonlySet<string> = new Set([
  "none",
  "phone",
  "money",
  "coffee",
  "laptop",
  "chart",
  "question",
  "bulb",
  "peach",
  "scroll",
  "fan",
  "sword",
  "checklist",
  "magnifier",
  "pointer",
  "gold",
  "bowl",
  "wheel",
  "book",
  "notebook",
  "megaphone",
  "soccer_ball",
  "frying_pan",
  "dumbbell",
  "microphone",
  "trophy",
  "soda_can",
  "water_bottle",
  "oil_lamp",
  "oil_lamp_off",
  "thermos",
  "incense",
  "chainsaw",
  "axe",
  "wine_cup",
  "rattle",
  "rattle_incense",
  "crowbar",
  "crowbar_up",
]);

type PropCacheEntry = {label: string; svg: string; createdAt: string};
type PropCacheFile = {
  hand: Record<string, PropCacheEntry>;
  scene: Record<string, PropCacheEntry>;
};

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const cacheKeyFor = (kind: "hand" | "scene", label: string) =>
  `${kind}_${createHash("sha1").update(plain(label)).digest("hex").slice(0, 12)}`;

const loadCache = (): PropCacheFile => {
  try {
    if (existsSync(CUSTOM_PROPS_INDEX)) {
      const raw = JSON.parse(readFileSync(CUSTOM_PROPS_INDEX, "utf8"));
      return {
        hand: raw?.hand && typeof raw.hand === "object" ? raw.hand : {},
        scene: raw?.scene && typeof raw.scene === "object" ? raw.scene : {},
      };
    }
  } catch {}
  return {hand: {}, scene: {}};
};

const saveCache = (cache: PropCacheFile) => {
  try {
    mkdirSync(CUSTOM_PROPS_DIR, {recursive: true});
    writeFileSync(CUSTOM_PROPS_INDEX, `${JSON.stringify(cache, null, 1)}\n`);
  } catch {
    /* ignore cache write failure */
  }
};

const parseJsonArray = (raw: string | null): any[] => {
  if (!raw) return [];
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const m = cleaned.match(/\[[\s\S]*\]/);
  if (!m) return [];
  try {
    return JSON.parse(m[0]);
  } catch {
    try {
      const repaired = m[0].replace(/<[^>]+>/g, (tag) => tag.replace(/\\?"/g, "'"));
      return JSON.parse(repaired);
    } catch {
      return [];
    }
  }
};

/**
 * Scan `sb.beats[].hold` for any custom handheld object NOT in `BUILT_IN_HOLD_PROPS` (e.g. bùa giấy vàng,
 * hũ cốt, con dao bầu, chiếc lược, gương soi, lồng chim, đèn pin…), reuse cached SVGs or draw missing ones
 * in one batched AI call, and populate `sb.handPropSvgs[label]`.
 */
export const synthesizeCustomHandProps = async (
  sb: Storyboard | null,
  topic: string,
  run: (prompt: string, timeoutSec: number) => Promise<string | null>,
  log?: (s: string) => void,
): Promise<void> => {
  if (!sb?.beats?.length) return;
  const uniqueLabels = new Map<string, string>(); // normalized -> display label
  const labelRefs = new Map<string, Set<string>>(); // normalized -> all exact strings used in beats.hold
  for (const b of sb.beats) {
    if (!b.hold) continue;
    for (const rawVal of Object.values(b.hold)) {
      if (typeof rawVal !== "string") continue;
      const v = rawVal.trim();
      if (!v || BUILT_IN_HOLD_PROPS.has(v)) continue;
      const norm = plain(v);
      if (!norm) continue;
      if (!uniqueLabels.has(norm)) uniqueLabels.set(norm, v);
      const set = labelRefs.get(norm) ?? new Set<string>();
      set.add(v);
      labelRefs.set(norm, set);
    }
  }
  if (!uniqueLabels.size) return;

  const cache = loadCache();
  sb.handPropSvgs = {...(sb.handPropSvgs ?? {})};
  const todo: {key: string; norm: string; label: string}[] = [];
  let reused = 0;

  for (const [norm, label] of uniqueLabels.entries()) {
    const key = cacheKeyFor("hand", label);
    const hit = cache.hand[key];
    const clean = hit?.svg ? sanitizeInlineSvg(hit.svg, 6000) : "";
    if (clean) {
      for (const exact of labelRefs.get(norm) ?? [label]) sb.handPropSvgs[exact] = clean;
      reused++;
    } else if (todo.length < 16) {
      todo.push({key, norm, label});
    }
  }

  let drawn = 0;
  if (todo.length) {
    const worldInfo = detectStoryWorld(topic, todo.map((t) => t.label));
    const prompt = `Bạn là họa sĩ đạo cụ 2D vector (SVG) cho nhân vật người que truyện kể Việt Nam.
${worldInfo.promptSummaryVi}
Hãy vẽ ${todo.length} món ĐỒ VẬT CẦM TAY dưới đây (tỷ lệ vừa vặn cầm gọn trên bàn tay nhân vật, KHÔNG vẽ người hay bàn tay):

QUY TẮC BẮT BUỘC:
1. Gốc tọa độ (0, 0) là vị trí lòng bàn tay nhân vật (bàn tay sẽ được vẽ ĐÈ LÊN TRƯỚC tại (0, 0)), nên BẮT BUỘC đặt đúng kiểu cầm theo hình dáng món đồ để vừa DÍNH SÁT TAY vừa KHÔNG BAO GIỜ bị lỗi bàn tay đâm xuyên qua thân đồ:
   - Đồ có cán / tay cầm / cổ hẹp / quai xách (dao, đuốc, gậy, lược, gương cầm tay, quạt, đèn lồng, bình rượu có cổ/quai, ấm trà): đặt phần CÁN / CỔ HẸP / QUAI (mảnh, bề rộng <= 10px) đi xuyên qua (0, 0); lưỡi/đầu hướng lên trên (y < -6) hoặc thân bình treo dưới (y > +8), KHÔNG để bụng phình đè vào (0, 0).
   - Đồ tròn / bầu / rộng không có cán (hũ cốt, bình gốm tròn, bát, chậu, hộp, quả, bọc vải, đầu lâu): đặt ĐÁY vật chạm ngay (0, -2) để toàn bộ thân vật nằm PHÍA TRÊN bàn tay (x quanh +2..+6, y từ -46 tới -1), bàn tay NÂNG ĐỠ TỪ BÊN DƯỚI — TUYỆT ĐỐI KHÔNG đặt tâm bụng vật vào (0, 0)!
   - Tờ giấy / lá bùa / bức thư / cuốn sổ: đặt mép dưới gần (0, 0) để mặt giấy vươn lên trên & hơi ra trước (y từ -48 tới +6), tay kẹp gọn ở mép dưới chứ không che giữa mặt chữ.
   Phạm vi tổng gọn trong khung x từ -34 đến +34, y từ -54 đến +34 (đồ dài như dao/đuốc/gậy ngắn có thể tới y=-62..+36).
2. Phong cách hoạt hình 2D sách truyện Việt Nam: nét viền rõ stroke='#241A16' stroke-width='2.6' (hoặc '2.2'), stroke-linejoin='round', stroke-linecap='round', màu sắc tự nhiên hài hòa, có 1–2 nét sáng/chi tiết để nhìn phát nhận ra ngay món gì (vd bùa giấy vàng có viền đỏ & nét chữ ngoằn ngoèo; hũ cốt sành nâu có nắp & dây buộc đỏ; dao bầu có cán gỗ & lưỡi xám bạc; lồng chim có nan tre & móc treo; gương soi có viền gỗ & mặt kính xanh nhạt).
3. CHỈ dùng dấu nháy đơn '...' trong thuộc tính SVG (TUYỆT ĐỐI không dùng nháy kép "..."), KHÔNG bọc thẻ <svg>, KHÔNG dùng <script>/<image>. Mỗi món khoảng 5–16 thẻ SVG sắc nét.

DANH SÁCH CẦN VẼ:
${todo.map((t, i) => `${i}. key="${t.key}" | món đồ cầm tay: "${t.label}"`).join("\n")}

Trả về DUY NHẤT JSON: [{"key": "...", "svg": "<g>...</g>"}]`;

    const arr = parseJsonArray(await run(prompt, 180).catch(() => null));
    for (let i = 0; i < todo.length; i++) {
      const req = todo[i];
      const hit = arr.find((x) => x?.key === req.key) ?? arr[i];
      const svg = sanitizeInlineSvg(hit?.svg, 6000);
      if (!svg) continue;
      for (const exact of labelRefs.get(req.norm) ?? [req.label]) sb.handPropSvgs[exact] = svg;
      cache.hand[req.key] = {label: req.label, svg, createdAt: new Date().toISOString()};
      drawn++;
    }
    if (drawn) saveCache(cache);
  }
  if (drawn || reused) {
    log?.(`[Đồ cầm tay tự vẽ] ${drawn} món vẽ SVG mới, ${reused} món lấy từ cache (${[...uniqueLabels.values()].join(", ")})`);
  }
};

/**
 * Scan `sb.beats[].customProps` for any grounded stage/scenery object NOT in built-in `PROPS` (e.g. chum sành cổ,
 * rương gỗ, tượng đá, máy bơm nước, xe rùa, chuông gió…), reuse cached SVGs or draw missing ones in one batched
 * AI call, and attach `CustomSceneProp[]` onto every matching `DrawnItem` in `items` (kept steady per backdrop).
 */
export const synthesizeCustomSceneProps = async (
  items: DrawnItem[],
  sb: Storyboard | null,
  topic: string,
  run: (prompt: string, timeoutSec: number) => Promise<string | null>,
  log?: (s: string) => void,
): Promise<DrawnItem[]> => {
  if (!items.length || !sb?.beats?.length) return items;

  // For each backdrop item, gather the union of customProps across the beat range it covers (zero mid-scene pop-in!)
  const itemProps: string[][] = items.map((it, idx) => {
    if (it.scene.insert) return [];
    const nextLine = idx + 1 < items.length ? items[idx + 1].line : sb.beats.length;
    const seen = new Map<string, string>();
    for (let li = it.line; li < Math.max(it.line + 1, nextLine); li++) {
      const list = sb.beats[li]?.customProps;
      if (!Array.isArray(list)) continue;
      for (const raw of list) {
        if (typeof raw !== "string") continue;
        const v = raw.trim();
        const norm = plain(v);
        if (norm && !seen.has(norm) && seen.size < 3) seen.set(norm, v);
      }
    }
    return [...seen.values()];
  });

  const uniqueLabels = new Map<string, string>();
  for (const list of itemProps) {
    for (const label of list) {
      const norm = plain(label);
      if (norm && !uniqueLabels.has(norm)) uniqueLabels.set(norm, label);
    }
  }
  if (!uniqueLabels.size) return items;

  const cache = loadCache();
  const svgByNorm = new Map<string, string>();
  const todo: {key: string; norm: string; label: string}[] = [];
  let reused = 0;

  for (const [norm, label] of uniqueLabels.entries()) {
    const key = cacheKeyFor("scene", label);
    const hit = cache.scene[key];
    const clean = hit?.svg ? sanitizeInlineSvg(hit.svg, 8000) : "";
    if (clean) {
      svgByNorm.set(norm, clean);
      reused++;
    } else if (todo.length < 14) {
      todo.push({key, norm, label});
    }
  }

  let drawn = 0;
  if (todo.length) {
    const worldInfo = detectStoryWorld(topic, todo.map((t) => t.label));
    const prompt = `Bạn là họa sĩ đạo cụ bối cảnh 2D vector (SVG) cho phim hoạt hình người que Việt Nam (khung 1920×1080, người lớn cao ~416px).
${worldInfo.promptSummaryVi}
Hãy vẽ ${todo.length} ĐỒ VẬT ĐẶT TRÊN SÂN KHẤU dưới đây (KHÔNG vẽ người, KHÔNG vẽ phông nền):

QUY TẮC BẮT BUỘC:
1. Gốc tọa độ (0, 0) là điểm ĐÁY GIỮA chạm mặt đất / mặt sàn. Mọi chi tiết nằm phía trên mặt đất (y âm từ -180 đến 0, x từ -95 đến +95), đúng tỉ lệ hài hòa so với người lớn cao 416px (vd chum sành cao ~115px, rương gỗ cao ~85px rộng ~145px, tượng đá cao ~165px, xe rùa cao ~95px rộng ~165px).
2. Phong cách hoạt hình 2D nét rõ: stroke='#241A16' stroke-width='3' (hoặc '2.6'), stroke-linejoin='round', stroke-linecap='round', màu sắc cổ điển/ấm áp hợp truyện làng quê Việt Nam, có 1–2 mảng tối/sáng tạo khối rõ ràng.
3. CHỈ dùng dấu nháy đơn '...' trong thuộc tính SVG (TUYỆT ĐỐI không dùng nháy kép "..."), KHÔNG bọc thẻ <svg>, KHÔNG dùng <script>/<image>. Mỗi đồ vật khoảng 6–22 thẻ SVG sắc nét.

DANH SÁCH CẦN VẼ:
${todo.map((t, i) => `${i}. key="${t.key}" | đồ vật trên sân khấu: "${t.label}"`).join("\n")}

Trả về DUY NHẤT JSON: [{"key": "...", "svg": "<g>...</g>"}]`;

    const arr = parseJsonArray(await run(prompt, 180).catch(() => null));
    for (let i = 0; i < todo.length; i++) {
      const req = todo[i];
      const hit = arr.find((x) => x?.key === req.key) ?? arr[i];
      const svg = sanitizeInlineSvg(hit?.svg, 8000);
      if (!svg) continue;
      svgByNorm.set(req.norm, svg);
      cache.scene[req.key] = {label: req.label, svg, createdAt: new Date().toISOString()};
      drawn++;
    }
    if (drawn) saveCache(cache);
  }

  // Place custom props on safe outer floor lanes (clear of up to 7 standing characters x=360..1560)
  const LANE_XS = [195, 1725, 345];
  const out = items.map((it, idx) => {
    const names = itemProps[idx];
    if (!names.length) return it;
    const customProps: CustomSceneProp[] = [];
    names.forEach((name, pi) => {
      const svg = svgByNorm.get(plain(name));
      if (!svg) return;
      // Deterministic flip of left/right lane by scene seed so props feel naturally placed per location
      const laneIdx = (pi + (it.scene.seed % 2)) % LANE_XS.length;
      customProps.push({name, svg, x: LANE_XS[laneIdx], y: DRAWN_FEET, s: 1});
    });
    if (!customProps.length) return it;
    return {...it, scene: {...it.scene, customProps}};
  });

  if (drawn || reused) {
    log?.(`[Đồ nền tự vẽ] ${drawn} đồ vật vẽ SVG mới, ${reused} món lấy từ cache (${[...uniqueLabels.values()].join(", ")})`);
  }
  return out;
};
