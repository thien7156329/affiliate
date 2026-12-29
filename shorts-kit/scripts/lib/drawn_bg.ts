/**
 * Backgrounds for LONG story videos, drawn by code: no image generation at all. For every narration line this picks a
 * set, its props and (for a line about one object with nobody on stage) a close-up, from the storyboard: the AI's
 * "set" / "props" / "insert" picks when present, otherwise keywords from the place key, the description and the line.
 * The same place key always gets the same set and colours.
 */
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {DRAWN_FEET, DRAWN_H, DRAWN_W, INDOOR_SETS, INSERTS, PROPS, SETS, type DrawnSpec, type InsertKind, type PropKind, type SetKind} from "../../src/shared/figures/scenery/types";
import {sanitizeInlineSvg} from "../../src/shared/figures/sanitizeSvg";
import type {Beat, Storyboard} from "./story_beats";
import {detectStoryWorld, hasWord, markedWords, plainWords, type StoryEra, type StoryWorldInfo} from "./story_world";

const REPO = resolve(import.meta.dir, "../..");
const CUSTOM_SETS_DIR = join(REPO, "public", "img", "custom-sets");
const CUSTOM_SETS_INDEX = join(CUSTOM_SETS_DIR, "index.json");

/** Specific venues that are poorly represented by generic rooms (old_room/main_room/office/house_front/back_yard/village_road) → auto-draw custom SVG! */
const DISTINCT_CUSTOM_VENUE_PAT =
  "xuong|nha may|cong truong|nha ga|ga tau|ben xe|ben pha|ben cang|don cong an|phong hoi cung|phong giam|nha tu|toa an|tram kiem lam|chot kiem lam|don bien phong|nha tho|lop hoc|truong hoc|nha nghi|khach san|karaoke|quan bar|quan nhau|tiem vang|tiem tap hoa|ngan hang|sieu thi|san bay|tau hoa|phong mo|nha xac|phong tro|lo mo|lo gach|vuon cao su|thu vien|phong thi nghiem|nha kho lon|kho hang|chuong heo|chuong lon|chuong bo|chuong trau|chuong ga|trang trai|trai chan nuoi|trai hom|xuong go|xuong nhang|san dinh";
const GENERIC_FALLBACK_SETS = new Set<SetKind>(["old_room", "main_room", "house_front", "office", "back_yard", "village_road", "cafe"]);

export type DrawnItem = {line: number; at?: number; src: null; scene: DrawnSpec};

/**
 * What a walker passes on a longer way, starting from the set the story names. The first entry is that set itself.
 * Only neutral roadside scenery: nothing here may look like a place the story has not mentioned.
 */
const ROUTE: Partial<Record<SetKind, SetKind[]>> = {
  village_road: ["village_road", "field", "brick_lane", "lotus_pond"],
  brick_lane: ["brick_lane", "village_road", "field"],
  field: ["field", "village_road", "lotus_pond"],
  bridge: ["bridge", "village_road", "field"],
  water: ["water", "village_road", "field"],
  mekong_canal: ["mekong_canal", "village_road", "field"],
  city_street: ["city_street", "old_town"],
  forest_road: ["forest_road", "deep_jungle"],
  deep_jungle: ["deep_jungle", "mountain_stream"],
  mountain_village: ["mountain_village", "deep_jungle", "mountain_stream"],
};
const ROUTE_STOPS = new Set<SetKind>([...(Object.values(ROUTE).flat() as SetKind[]), "market", "shrine", "graveyard", "river_ferry", "communal_house", "tea_stall"]);
/** Measured on rendered videos: about 4.4 syllables a second with pauses; one walk across the frame takes about 5 s. */
const SYLLABLES_PER_SEC = 4.4;
const SHOT_SEC = 5.2;

/** Road scenery without writing: may be mirrored so the walker does not pass the same two houses again. */
const TURNABLE = new Set<SetKind>(["village_road", "field", "lotus_pond", "brick_lane"]);
const WEATHER = new Set<PropKind>(["rain", "fog", "blood_moon"]);
/** Things a walker goes past. Vehicles, ghosts, fire and the like belong to the action, so those scenes are never cut up. */
const PASSED = new Set<PropKind>(["grave", "well", "banyan", "sign", "hyacinths", "lantern", "boat", "pig", "cow", "buffalo", "dog", "cat", "chicken", "duck"]);

/** Long walks (user, 2026-12-28): cut to new scenery along the way instead of one slow walk across a single picture. */
const routeShots = (lines: string[], sb: Storyboard | null, sets: {set: SetKind; insert?: InsertKind; props: PropKind[]; key: string}[], own: PropKind[][], world: StoryWorldInfo["world"]) => {
  const shots = new Map<number, {at: number; set: SetKind; step: number; props?: PropKind[]}[]>();
  if (!sb) return shots;
  const walks = (i: number) => {
    const b = sb.beats[i];
    return Boolean(
      b && !b.indoor && !b.empty && !b.crowd && b.present.length && b.present.every((p) => b.act[p] === "travel") &&
        !sets[i].insert && ROUTE[sets[i].set] && sets[i].props.every((p) => WEATHER.has(p) || PASSED.has(p)),
    );
  };
  const secs = (i: number) => lines[i].trim().split(/\s+/).length / SYLLABLES_PER_SEC;
  for (let a = 0; a < lines.length; a++) {
    if (!walks(a)) continue;
    let b = a;
    while (b + 1 < lines.length && walks(b + 1) && sets[b + 1].key === sets[a].key) b++;
    // between rice fields, or on a dirt road, there is no brick lane
    const fields = /ruộng|đồng|đất đỏ|đường đất/.test(sb.beats.slice(a, b + 1).map((q) => q.where).join(" ").toLowerCase());
    const route = ROUTE[sets[a].set]!.filter((s, k) => !k || !fields || s !== "brick_lane");
    let step = 0;
    let shown = 0; // seconds the current shot has been up
    for (let i = a; i <= b; i++) {
      const dur = secs(i);
      const named = matchSet(LINE_WORDS, marked(lines[i]));
      const stop = named && ROUTE_STOPS.has(named) ? adaptSetToWorld(named, world, false) : null;
      const list: {at: number; set: SetKind; step: number}[] = [];
      if (i > a && (shown + dur > SHOT_SEC * 1.1 || (stop && stop !== sets[a].set))) {
        step++;
        shown = 0;
      }
      list.push({at: 0, set: step && stop ? stop : route[step % route.length], step});
      // one very long sentence: cut inside it too
      const parts = Math.min(3, Math.max(1, Math.round((shown + dur) / SHOT_SEC)));
      for (let k = 1; k < parts; k++) {
        step++;
        list.push({at: k / parts, set: route[step % route.length], step});
      }
      shown = parts > 1 ? dur / parts : shown + dur;
      shots.set(i, list);
    }
    // a well or a grave stands at one spot of the road: only in the stretch whose lines name it
    if (step > 0) {
      const seen = new Map<number, Set<PropKind>>();
      for (let i = a; i <= b; i++) for (const s of shots.get(i)!) seen.set(s.step, new Set([...(seen.get(s.step) ?? []), ...own[i]]));
      for (let i = a; i <= b; i++) for (const s of shots.get(i)!) s.props = sets[i].props.filter((p) => WEATHER.has(p) || seen.get(s.step)!.has(p));
    }
    a = b;
  }
  return shots;
};

const plain = plainWords;
const marked = markedWords;
const has = hasWord;

// [set, words without accents (place keys, English hints)] — first match wins, so the specific ones come first
const SET_WORDS: [SetKind, string][] = [
  ["vehicle_cab", "cabin|trong xe|trong buong lai|ghe lai|inside (?:the )?(?:car|van|truck|cab)|windshield|dashboard"],
  ["hospital", "benh vien|phong kham|phong benh|giuong benh|cap cuu|khoa cap cuu|phong mo|tram xa|nha xac|hospital|clinic|emergency|ward"],
  ["village_hall", "nha van hoa|hoi truong thon|hop thon|hop dan|nha van hoa thon|village hall"],
  ["school_yard", "san truong|cong truong|truong thcs|truong cap|school yard|schoolyard"],
  ["longan_crossroads", "cay nhan|goc nhan|nga tu cay nhan|nga tu goc nhan|duong de cay nhan|longan"],
  ["funeral_tent", "dam tang|rap tang|nha tang|le tang|funeral"],
  ["communal_house", "dinh lang|san dinh|mai dinh|cong dinh|hoi lang|hoi dinh|le hoi lang|communal house"],
  ["village_well", "gieng lang|gieng dau lang|gieng khoi|ben gieng lang|san gieng|village well"],
  ["lotus_pond", "dam sen|ho sen|ao sen|lotus pond"],
  ["river_ferry", "ben do|do ngang|lai do|ben song dau lang|ferry landing"],
  ["tea_stall", "quan nuoc|hang nuoc|quan che|quan tra|quan coc|quan la|tea stall"],
  ["veggie_garden", "vuon rau|luong rau|ruong rau|gian bau|gian muop|gian bi|vegetable garden"],
  ["harvest_yard", "san phoi|phoi thoc|phoi lua|dap lua|san kho|san hop tac|threshing yard"],
  ["brick_lane", "ngo gach|duong gach|loi gach|ngo lang|cong lang|brick lane|village gate"],
  ["old_town", "pho co|pho xua|khu pho cu|hoi an|old town|old quarter"],
  ["ancient_altar", "tu duong|nha tho ho|ban tho nha giau|ban tho dia chu|nha dia chu|nha phu ong|cua vong|dinh dong|hac dong|ancestral hall|rich ancient altar"],
  ["rustic_altar", "ban tho go moc|ban tho nha ngheo|ban tho don so|ban tho xua|ban tho que|ban tho co|rustic altar|poor altar|wooden altar"],
  ["altar_room", "ban tho|phong tho|gian tho|altar room|ancestor"],
  ["khmer_pagoda", "chua khmer|khmer|thap cot|chua co|pagoda"],
  ["swamp_shrine", "mieu am nuong|mieu hoang|giua bung|goc gon|cay gon"],
  ["rich_house_yard", "san nha giau|san nha phu ho|san biet thu|san nha ong ba chu|cong nha giau|rich family yard|mansion front|villa yard"],
  ["rich_house_interior", "trong nha giau|phong khach nha giau|gian chinh nha giau|gian giua nha giau|nha phu ho|biet thu|rich family drawing room|mansion interior"],
  ["rural_red_yard", "san gach do|san gach men do|san nha gach do|san lot gach do|san lot gach men do|san gach que|red tiled yard|red tile courtyard"],
  ["rural_mud_yard", "nha tranh|nha dat|vach dat|san dat|san dat nen|nha la vach dat|cay rom|mud house|thatched house|earth yard"],
  ["rural_mud_interior", "trong nha dat|trong nha tranh|trong vach dat|nen dat nen|mud interior"],
  ["rural_tiled_house", "gach men|gach bong|nha gach que|nen gach men|nha cap bon|nha cap 4|nha que lot gach|tiled house"],
  ["highland_interior", "trong nha san|bep lua nha san|bep lua giua nha|quanh bep lua|ben bep lua|nha gia lang|nha thay mo|nha ban lang|nha trinh tuong|gac bep|lan trai|choi rung|vach go vung cao|highland interior"],
  ["mountain_cave", "hang da|cua hang|vach da|vach nui|hang nui|mieu da|cave|cliff|cavern"],
  ["mountain_stream", "suoi da|thac nuoc|suoi rung|khe suoi|con suoi|dong suoi|suoi sau|dau nguon|bo suoi|mountain stream|waterfall|creek"],
  ["deep_jungle", "rung gia|rung sau|rung thieng|rung ram|rung nguyen sinh|rung cam|rung ma|khu rung|bia rung|dai ngan|truong son|tim tram|do bau|rung nui|deep jungle|rainforest|ancient forest"],
  ["mountain_village", "ban lang|ban vung cao|ban xa|vung cao|tay bac|tay nguyen|nha san nui|ruong bac thang|ban muong|ban thai|ban mong|ban dao|ban tay|ban nung|xom nui|suon nui|chan nui|trien nui|lang ban|mountain village|highland village"],
  ["stilt_interior", "vach nua|mung rach|nha ong sau|trong nha san mien tay"],
  ["stilt_house", "nha san|ben rach|san nha san|mai la"],
  ["mekong_canal", "rach mung|luc binh|van khe|miet duoi|song nuoc|xuong|ghe"],
  ["dinh_back", "sau dinh|cay de|goc de|behind the communal house"],
  ["dinh_interior", "trong dinh|gian tho dinh|gian trong dinh|hau cung|inside the communal house"],
  ["dinh_yard", "san dinh|dinh lang|cong dinh|truoc dinh|communal house"],
  ["pond_nghe", "ao nghe|ao lang|ao dinh|bo ao lang|village pond"],
  ["gao_tree", "cay gao|goc gao|kapok"],
  ["da_tree", "cay da|goc da|cong lang|dau lang|village gate|banyan"],
  ["battlefield", "chien truong|bai chien|tran danh|battlefield"],
  ["gate_yard", "cong sat|ngoai cong nha|trong san nhin ra cong|yard gate|iron gate"],
  ["graveyard", "nghia dia|bai tha ma|tha ma|nghia trang|khu mo|ngoi mo|go ma|graveyard|cemetery|tomb|graves?"],
  ["shrine", "mieu|ngoi chua|san chua|shrine|temple|pagoda"],
  ["cellar", "ham|ho dat|duoi gam|nha kho|cellar|basement|pit|storage"],
  ["stairs", "cau thang|stairs|staircase"],
  ["hallway", "hanh lang|hallway|corridor"],
  ["kitchen", "bep|nha bep|gian bep|kitchen|stove"],
  ["bedroom", "buong ngu|phong ngu|buong trong|giuong|bedroom|mosquito net"],
  ["office", "don cong an|cong an xa|cong an huyen|uy ban|tru so|phong hoi cung|phong lam viec|phong tiep dan|tram kiem lam|chot kiem lam|don bien phong|van phong|cong ty|lop hoc|truong hoc|phong hoc|police station|office|classroom|school"],
  ["cafe", "quan|tiem|cafe|coffee shop|restaurant|eatery|tea stall|shop"],
  ["market", "cho|phien cho|market"],
  ["beach", "bai bien|bo bien|beach|seaside|sea"],
  ["bridge", "cay cau|chan cau|dau cau|tren cau|bridge"],
  ["forest_road", "rung|rung cao su|quoc lo|duong deo|forest|rubber trees|highway|pine"],
  ["water", "song|bo song|ao|bo ao|suoi|kenh|rach|river|pond|lake|stream|canal"],
  ["field", "dong|ruong|canh dong|nuong|ray|field|paddy"],
  ["back_yard", "vuon|san sau|sau nha|chuong|backyard|back yard|garden"],
  ["city_street", "pho|hem|quan ba|sai gon|thanh pho|cong sat|mat tien|city|street|iron gate|alley"],
  ["village_road", "duong|loi di|ngo|dau xom|village road|path|lane"],
  ["house_front", "san|truoc nha|hien|mai hien|ngoai nha|xom|yard|porch|house exterior"],
];
// the same ideas as the line itself says them (accents kept)
const LINE_WORDS: [SetKind, string][] = [
  ["vehicle_cab", "trong cabin|ôm vô lăng|cầm lái|kiếng chiếu hậu"],
  ["hospital", "bệnh viện|phòng bệnh|phòng cấp cứu|phòng khám|giường bệnh|trạm xá|nhà xác"],
  ["funeral_tent", "đám tang|đám ma|rạp tang|nhà tang lễ"],
  ["communal_house", "đình làng|sân đình|mái đình|cổng đình|hội làng|hội đình"],
  ["village_well", "giếng làng|giếng đầu làng|giếng khơi"],
  ["lotus_pond", "đầm sen|hồ sen|ao sen"],
  ["river_ferry", "bến đò|đò ngang|lái đò"],
  ["tea_stall", "quán nước|hàng nước|quán chè|quán trà|quán cóc|quán lá"],
  ["veggie_garden", "vườn rau|luống rau|ruộng rau|giàn bầu|giàn mướp|giàn bí"],
  ["harvest_yard", "sân phơi|phơi thóc|phơi lúa|đập lúa|sân kho|sân hợp tác"],
  ["brick_lane", "ngõ gạch|đường gạch|ngõ làng|cổng làng"],
  ["old_town", "phố cổ|phố xưa|khu phố cũ|hội an"],
  ["ancient_altar", "từ đường|nhà thờ họ|nhà địa chủ|nhà phú ông|bàn thờ nhà giàu|cửa võng|đỉnh đồng|hạc đồng|khám thờ"],
  ["rustic_altar", "bàn thờ gỗ mộc|bàn thờ nhà nghèo|bàn thờ đơn sơ|bàn thờ quê|bàn thờ xưa|bàn thờ cổ|bài vị"],
  ["altar_room", "bàn thờ|phòng thờ|bát nhang|lư hương"],
  ["khmer_pagoda", "chùa khmer|sư cụ|tháp cốt|vườn chùa"],
  ["swamp_shrine", "miếu âm nương|miếu hoang|gốc gòn|cây gòn"],
  ["rich_house_yard", "nhà giàu|nhà phú hộ|biệt thự|nhà ông bà chủ"],
  ["rich_house_interior", "nhà giàu|nhà phú hộ|biệt thự|nhà ông bà chủ"],
  ["rural_red_yard", "sân gạch đỏ|sân gạch men đỏ|sân nhà gạch đỏ|sân lót gạch đỏ|sân lót gạch men đỏ|sân nhà quê lót gạch"],
  ["rural_mud_yard", "nhà tranh|nhà đất|vách đất|sân đất|sân đất nện|nhà lá vách đất|cây rơm"],
  ["rural_mud_interior", "trong nhà đất|trong nhà tranh|trong vách đất|nền đất nện"],
  ["rural_tiled_house", "gạch men|gạch bông|nền gạch men|nền gạch bông|nhà cấp bốn|nhà cấp 4|nhà quê lót gạch"],
  ["highland_interior", "trong nhà sàn|bếp lửa nhà sàn|bếp lửa giữa nhà|quanh bếp lửa|nhà già làng|nhà thầy mo|vách nứa nhà sàn|nhà trình tường|gác bếp|lán trại|bên bếp lửa"],
  ["mountain_cave", "hang đá|cửa hang|vách đá|vách núi|trong hang|miếu đá"],
  ["mountain_stream", "suối đá|thác nước|suối rừng|khe suối|bờ suối|con suối|dòng suối"],
  ["deep_jungle", "rừng già|rừng sâu|rừng thiêng|rừng rậm|rừng nguyên sinh|rừng cấm|rừng ma|khu rừng|bìa rừng|đại ngàn|trường sơn|tìm trầm|cây dó bầu|núi rừng|giữa rừng|vào rừng|lạc rừng"],
  ["mountain_village", "bản làng|vùng cao|tây bắc|tây nguyên|ruộng bậc thang|dưới bản|đầu bản|cuối bản|trên bản|lên bản|xóm núi|sườn núi|nhà sàn vùng cao"],
  ["office", "đồn công an|công an xã|ủy ban|uỷ ban|trụ sở|phòng hỏi cung|trạm kiểm lâm|chốt kiểm lâm|đồn biên phòng|văn phòng|phòng làm việc"],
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
  ["water", "bờ sông|con sông|dưới sông|bờ ao|dưới ao|con suối"],
  ["field", "ngoài đồng|cánh đồng|đám ruộng|ngoài ruộng"],
  ["market", "ngoài chợ|đi chợ|phiên chợ"],
  ["cafe", "quán cà phê|quán"],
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
  ["lantern", "paper lantern|paper lanterns|red lantern|red lanterns|hanging lanterns"],
  ["sign", "road sign|signboard"],
  ["rain", "rain|raining|rainy|storm"],
  ["fog", "fog|foggy|mist|misty"],
  ["boxes", "boxes|cartons|packing"],
  ["bubbles", "bubbles"],
  ["campfire", "campfire|bonfire|fire pit|dong lua|bep lua rung"],
  ["bamboo_torch", "torch|torches|duoc tre|ngon duoc"],
  ["spirit_totem", "totem|cot neu|bua vai do|tuong go|nha mo"],
  ["agarwood_tree", "agarwood|do bau|tram huong|cay tram|goc co thu"],
  ["gui_basket", "rattan basket|woven basket|gui may|chiec gui"],
  ["pig", "pig|pigs|pigsty|boar|swine|con heo|dan heo|bay heo|chuong heo|nuoi heo|heo nai|heo con|con lon|dan lon|bay lon|chuong lon|lon nai|lon con"],
  ["cow", "cow|cows|cattle|calf|ox|oxen|con bo|dan bo|bay bo|bo vang|bo sua|chuong bo|chan bo|con be"],
  ["buffalo", "buffalo|water buffalo|con trau|dan trau|bay trau|chan trau|chuong trau|trau cay|lung trau|con nghe"],
  ["dog", "dog|dogs|puppy|hound|barking|con cho|dan cho|bay cho|cho muc|cho vang|cho co|cho nha|cho con|cho sua|cho tru"],
  ["cat", "cat|cats|kitten|meow|con meo|dan meo|bay meo|meo den|meo mun|meo muop|meo tam the|meo hoang|meo con"],
  ["chicken", "chicken|chickens|rooster|hen|chicks|flock of chickens|con ga|dan ga|bay ga|ga trong|ga mai|ga con|chuong ga|ga gay"],
  ["duck", "duck|ducks|duckling|flock of ducks|con vit|dan vit|bay vit|chan vit|lua vit|vit bau|vit co|vit con|ao vit"],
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
  ["campfire", "đống lửa|lửa trại|nhóm lửa|đốt lửa|bếp lửa rừng"],
  ["bamboo_torch", "đuốc tre|ngọn đuốc|cầm đuốc|bó đuốc"],
  ["spirit_totem", "cột nêu|tượng gỗ|nhà mồ|dải vải đỏ|bùa rừng"],
  ["agarwood_tree", "cây dó bầu|trầm hương|tìm trầm|ngậm ngải|gốc dó"],
  ["gui_basket", "chiếc gùi|cái gùi|gùi mây|đeo gùi"],
  ["pig", "con heo|đàn heo|bầy heo|chuồng heo|nuôi heo|heo nái|heo con|heo kêu|con lợn|đàn lợn|bầy lợn|chuồng lợn|lợn nái|lợn con|lợn kêu"],
  ["cow", "con bò|đàn bò|bầy bò|bò vàng|bò sữa|chuồng bò|chăn bò|con bê|bò rống"],
  ["buffalo", "con trâu|đàn trâu|bầy trâu|chăn trâu|chuồng trâu|trâu cày|lưng trâu|con nghé|trâu đen|trâu mộng"],
  ["dog", "con chó|đàn chó|bầy chó|chó mực|chó vàng|chó cỏ|chó nhà|chó con|chó sủa|tiếng chó|chó tru|chó gầm|cậu vàng"],
  ["cat", "con mèo|đàn mèo|bầy mèo|mèo đen|mèo mun|mèo mướp|mèo tam thể|mèo hoang|mèo con|tiếng mèo|mèo kêu|mèo rừng"],
  ["chicken", "con gà|đàn gà|bầy gà|gà trống|gà mái|gà con|chuồng gà|gà gáy|tiếng gà|mổ thóc"],
  ["duck", "con vịt|đàn vịt|bầy vịt|chăn vịt|lùa vịt|vịt bầu|vịt cỏ|vịt con|ao vịt|vịt kêu"],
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
const matchSetForIndoor = (words: [SetKind, string][], text: string, indoor: boolean): SetKind | null =>
  words.find(([s, alts]) => INDOOR_SETS.has(s) === indoor && has(text, alts))?.[0] ?? null;

/** Adapt generic lowland/Mekong keyword matches when the whole story takes place in the highlands or Mekong. */
const adaptSetToWorld = (set: SetKind, world: StoryWorldInfo["world"], wantIndoor: boolean): SetKind => {
  if (world === "highland") {
    if (set === "stilt_house") return wantIndoor ? "highland_interior" : "mountain_village";
    if (set === "stilt_interior") return "highland_interior";
    if (set === "water" || set === "river_ferry" || set === "lotus_pond") return "mountain_stream";
    if (set === "communal_house" || set === "brick_lane" || set === "harvest_yard" || set === "village_well") return "mountain_village";
  }
  if (world === "mekong") {
    if (set === "highland_interior") return "stilt_interior";
    if (set === "river_ferry") return "mekong_canal";
  }
  return set;
};

/** Map a mismatched indoor/outdoor set to its closest natural counterpart (e.g. mountain_village ↔ highland_interior). */
const flipIndoorOutdoor = (set: SetKind, wantIndoor: boolean, era: StoryEra, worldInfo: StoryWorldInfo): SetKind => {
  const adapted = adaptSetToWorld(set, worldInfo.world, wantIndoor);
  if (INDOOR_SETS.has(adapted) === wantIndoor) return adapted;
  if (wantIndoor) {
    if (adapted === "mountain_village" || adapted === "deep_jungle" || adapted === "mountain_stream" || adapted === "mountain_cave") return "highland_interior";
    if (adapted === "tea_stall") return "cafe";
    if (adapted === "communal_house") return "ancient_altar";
    if (adapted === "rich_house_yard") return "rich_house_interior";
    if (adapted === "rural_red_yard") return "rural_tiled_house";
    if (adapted === "rural_mud_yard") return "rural_mud_interior";
    if (adapted === "stilt_house" || adapted === "mekong_canal") return "stilt_interior";
    if (adapted === "shrine" || adapted === "khmer_pagoda" || adapted === "swamp_shrine") return "altar_room";
    return worldInfo.defaultIndoorSet(era);
  }
  if (adapted === "highland_interior") return "mountain_village";
  if (adapted === "rich_house_interior") return "rich_house_yard";
  if (adapted === "rural_tiled_house") return "rural_red_yard";
  if (adapted === "rural_mud_interior") return "rural_mud_yard";
  if (adapted === "stilt_interior") return "stilt_house";
  if (adapted === "altar_room") return "shrine";
  if (adapted === "cafe") return "tea_stall";
  return worldInfo.defaultOutdoorSet(era);
};

/** Set of a place from the storyboard: respects indoor/outdoor polarity & story world so highland/Mekong stories NEVER drop to lowland defaults! */
const setForBeat = (b: Beat, line: string, era: StoryEra, worldInfo: StoryWorldInfo): SetKind => {
  const aiSet = b.set && (SETS as readonly string[]).includes(b.set) ? (b.set as SetKind) : null;
  if (aiSet && INDOOR_SETS.has(aiSet) === b.indoor) return adaptSetToWorld(aiSet, worldInfo.world, b.indoor);
  const foundStrict =
    matchSetForIndoor(SET_WORDS, plain(b.place), b.indoor) ??
    matchSetForIndoor(LINE_WORDS, marked(b.where), b.indoor) ??
    matchSetForIndoor(SET_WORDS, plain(`${b.where} ${b.see ?? ""}`), b.indoor) ??
    matchSetForIndoor(LINE_WORDS, marked(line), b.indoor);
  if (foundStrict) return adaptSetToWorld(foundStrict, worldInfo.world, b.indoor);
  if (aiSet) return flipIndoorOutdoor(aiSet, b.indoor, era, worldInfo);
  const foundLoose =
    matchSet(SET_WORDS, plain(b.place)) ??
    matchSet(LINE_WORDS, marked(b.where)) ??
    matchSet(SET_WORDS, plain(`${b.where} ${b.see ?? ""}`)) ??
    matchSet(LINE_WORDS, marked(line));
  if (foundLoose) return flipIndoorOutdoor(foundLoose, b.indoor, era, worldInfo);
  return b.indoor ? worldInfo.defaultIndoorSet(era) : worldInfo.defaultOutdoorSet(era);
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
 * ONLY ghost/shadow apparition props (`dark_figure`, `dark_row`) are exempt from pre-rendering and may
 * appear or vanish mid-scene! Every physical object/prop (trees, wells, coffins, vehicles, animals,
 * flames, lanterns, baskets, rain, fog, bubbles…) is pre-rendered across the ENTIRE contiguous location
 * stretch and ONLY changes on a real scene cut.
 */
export const GHOST_APPARITION_PROPS: ReadonlySet<PropKind> = new Set<PropKind>([
  "dark_figure",
  "dark_row",
]);
export const EPHEMERAL_SCENE_PROPS = GHOST_APPARITION_PROPS;
const ALTAR_BUILT_IN_SETS: ReadonlySet<SetKind> = new Set<SetKind>([
  "altar_room",
  "rustic_altar",
  "ancient_altar",
  "funeral_tent",
]);
const APPARITION_END_RE =
  /(biến mất|tan biến|không thấy đâu|chẳng thấy đâu|khuất bóng|không còn thấy)/iu;

/**
 * One drawn scene per narration line (identical neighbours are merged).
 * Continuity rules (never pop objects in/out mid-scene):
 *   1. Scene cut: objects/props only change cleanly when the location/set/time cuts (or on a close-up insert).
 *   2. Pre-render: static environmental props (trees, animals, vehicles, coffins, wells, weather…) mentioned
 *      anywhere inside a contiguous location stretch are pre-rendered from the FIRST line of that stretch to
 *      the LAST line — bridging across brief close-up inserts inside the same room/place.
 *   3. Dynamic events (flames, ghost silhouettes, bubbles) start on their cue line and persist smoothly without
 *      1-line flickers until the event ends or the scene cuts.
 * `sb` null (no storyboard): the place is read from the lines themselves and kept until a line names another one.
 */
export const planDrawnScenes = (lines: string[], sb: Storyboard | null, topic = "", route = true): DrawnItem[] => {
  const worldInfo = detectStoryWorld(topic, lines);
  const era: StoryEra = sb?.era ?? (worldInfo.world === "modern_urban" || /điện thoại|xe máy|bệnh viện|công ty/iu.test(lines.join(" ")) ? "nay" : "cu");
  const placeSet = new Map<string, SetKind>();
  let curSet: SetKind = worldInfo.defaultIndoorSet(era);
  let curTime: DrawnSpec["time"] = "night";
  let insertRun = 0;

  type RawLinePlan = {
    i: number;
    line: string;
    place: string;
    placeKey: string;
    set: SetKind;
    time: DrawnSpec["time"];
    seed: number;
    insert?: InsertKind;
    label?: string;
    noBed: boolean;
    rawProps: PropKind[];
  };

  // Pass 1: resolve per-line set, time, insert, and raw prop mentions
  const raw: RawLinePlan[] = lines.map((line, i) => {
    const b = sb?.beats[i];
    const l = marked(line);
    let place: string;
    let set = curSet;
    let time = curTime;
    let placeKey: string;
    if (b) {
      place = b.place;
      // Separate indoor vs outdoor cache keys so "nha_gia_lang" inside & outside yard NEVER lock each other!
      placeKey = `${place}::${b.indoor ? "in" : "out"}`;
      const explicitValid = b.set && (SETS as readonly string[]).includes(b.set) && INDOOR_SETS.has(b.set as SetKind) === b.indoor;
      if (explicitValid) {
        set = adaptSetToWorld(b.set as SetKind, worldInfo.world, b.indoor);
        placeSet.set(placeKey, set);
      } else {
        if (!placeSet.has(placeKey)) placeSet.set(placeKey, setForBeat(b, line, era, worldInfo));
        set = placeSet.get(placeKey)!;
      }
      time = b.time;
    } else {
      const matched = matchSet(LINE_WORDS, l);
      set = matched ? adaptSetToWorld(matched, worldInfo.world, INDOOR_SETS.has(matched)) : set;
      place = set;
      placeKey = `${place}::${INDOOR_SETS.has(set) ? "in" : "out"}`;
      if (has(l, "đêm|tối|khuya|nửa đêm")) time = "night";
      else if (has(l, "chiều|hoàng hôn|chạng vạng")) time = "dusk";
      else if (has(l, "sáng|trưa|ban ngày")) time = "day";
    }
    curSet = set;
    curTime = time;

    const lyingAlive = Boolean(b && Object.values(b.act).some((a) => a === "lie" || a === "wake"));
    const lyingDeadInBed = Boolean(
      b &&
        Object.values(b.act).some(
          (a) => a === "corpse" && b.indoor && /(giuong|buong_ngu|phong_ngu|benh_vien|bedroom|hospital)/i.test(`${b.place} ${b.where}`),
        ),
    );
    const lying = lyingAlive || lyingDeadInBed;
    // a bed never stands out in the yard: whoever lies in one is inside the house, even when the place is drawn from outside
    if (lyingAlive && !INDOOR_SETS.has(set)) {
      set =
        set === "stilt_house" || set === "mekong_canal"
          ? "stilt_interior"
          : worldInfo.world === "highland"
            ? "highland_interior"
            : era === "xua"
              ? "old_room"
              : "bedroom";
      placeKey = `${place}::in`;
    }
    // a close-up only when nobody is on stage, and never more than two lines in a row
    let insert: InsertKind | undefined;
    const nobody = b ? Boolean(b.empty) : false;
    if (nobody && insertRun < 2) {
      insert = b?.insert && (INSERTS as readonly string[]).includes(b.insert) ? (b.insert as InsertKind) : INSERT_LINE.find(([, a]) => has(l, a))?.[0];
    }
    insertRun = insert ? insertRun + 1 : 0;
    const rawProps = insert
      ? []
      : propsFor(b?.see ?? "", line, b?.props).filter((p) => {
          if (p === "altar" && ALTAR_BUILT_IN_SETS.has(set)) return false;
          if (p === "rain" && INDOOR_SETS.has(set)) return false;
          // "chẳng có một bóng người" = nobody there
          if (p === "dark_figure" && /(không|chẳng|chả|đâu)( hề)?( có| thấy)?( lấy)?( một)? (bóng người|bóng ai|ai)/.test(line.toLowerCase())) return false;
          return true;
        });
    if (time === "night" && !INDOOR_SETS.has(set) && !insert && seedOf(place) % 3 === 0 && !rawProps.includes("fog")) {
      rawProps.push("fog");
    }
    return {
      i,
      line,
      place,
      placeKey,
      set,
      time,
      seed: seedOf(place),
      insert,
      label: labelFor(insert, line),
      noBed: lying && set === "bedroom",
      rawProps,
    };
  });

  // The portrait keeps one look over neighbouring lines: with the hat the story describes, an old woman or not
  raw.forEach((r, i) => {
    if (r.insert !== "photo") return;
    if (i > 0 && raw[i - 1].insert === "photo") {
      r.label = raw[i - 1].label;
      return;
    }
    const near = lines.slice(Math.max(0, i - 1), i + 4).join(" ").toLowerCase();
    // Who is on it: the first person named after "ảnh / hình", else an old woman when one is mentioned nearby
    const named = near.normalize("NFC").match(/(?:ảnh|hình)[^.!?]{0,40}?[\s,](gia đình|cả nhà|cưới|vợ chồng|ông|bà|bố|cha|mẹ|má|vợ|chị|cô|con gái|bé gái|con trai|bé trai|đứa bé)(?=[\s,.!?"”]|$)/)?.[1];
    const who =
      named === "mẹ" || named === "má" ? (/hồi trẻ|còn trẻ|lúc trẻ|thời con gái|thanh xuân/.test(near) ? "mẹ" : "bà") : named ?? (/(^|\s)(bà|mẹ|má|ngoại)([\s,.]|$)/.test(near) ? "bà" : "");
    r.label = [/đội[^.]{0,12}nón|vành nón/.test(near) ? "nón" : "", who].filter(Boolean).join(" ") || undefined;
  });

  // Pass 2: group contiguous location stretches (bridging brief insert close-ups inside the same place)
  // and pre-render all static environmental props + noBed state across the entire stretch.
  const locKeyOf = (r: RawLinePlan) => `${r.placeKey}|${r.set}|${r.time}`;
  const runs: number[][] = [];
  let curRun: number[] = [];
  let curRunKey = "";
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    if (r.insert) {
      // Peek ahead past consecutive inserts: if we return to the same location, keep the run unbroken!
      let nextNonInsert = i + 1;
      while (nextNonInsert < raw.length && raw[nextNonInsert].insert) nextNonInsert++;
      if (!curRun.length || nextNonInsert >= raw.length || locKeyOf(raw[nextNonInsert]) !== curRunKey) {
        if (curRun.length) {
          runs.push(curRun);
          curRun = [];
          curRunKey = "";
        }
      }
      continue;
    }
    const k = locKeyOf(r);
    if (curRun.length && k === curRunKey) {
      curRun.push(i);
    } else {
      if (curRun.length) runs.push(curRun);
      curRun = [i];
      curRunKey = k;
    }
  }
  if (curRun.length) runs.push(curRun);

  const finalProps: PropKind[][] = raw.map(() => []);
  const finalNoBed: boolean[] = raw.map((r) => r.noBed);

  /** Somebody sits down ("sit"), or a crowd only stands about ("stand"), in this stretch: the set leaves out its own loose stools. */
  const seating: (DrawnSpec["seating"] | undefined)[] = raw.map(() => undefined);
  for (const run of runs) {
    const told = run.map((idx) => sb?.beats[idx]).filter((q) => q && !q.empty);
    const sat = told.some((q) => Object.values(q!.act).some((a) => a === "sit" || a === "tea" || a === "eat"));
    if (sat || told.some((q) => q!.crowd)) for (const idx of run) if (!INDOOR_SETS.has(raw[idx].set)) seating[idx] = sat ? "sit" : "stand";
    // 2a. Unify bedroom noBed across the entire contiguous bedroom stretch (no popping background bed!)
    if (run.some((idx) => raw[idx].noBed)) {
      for (const idx of run) {
        if (raw[idx].set === "bedroom") finalNoBed[idx] = true;
      }
    }

    // 2b. Pre-render ALL static environmental props mentioned anywhere in this location stretch
    const staticCount = new Map<PropKind, number>();
    const staticFirst = new Map<PropKind, number>();
    let hasAnyEphemeral = false;
    run.forEach((idx, pos) => {
      for (const p of raw[idx].rawProps) {
        if (EPHEMERAL_SCENE_PROPS.has(p)) {
          hasAnyEphemeral = true;
        } else {
          staticCount.set(p, (staticCount.get(p) ?? 0) + 1);
          if (!staticFirst.has(p)) staticFirst.set(p, pos);
        }
      }
    });
    const maxStatic = hasAnyEphemeral ? 3 : 4;
    const staticProps = [...staticCount.keys()]
      .sort((a, b) => (staticCount.get(b)! - staticCount.get(a)!) || (staticFirst.get(a)! - staticFirst.get(b)!))
      .slice(0, maxStatic);

    // 2c. ONLY ghost apparition props (dark_figure, dark_row) may appear/vanish mid-scene;
    // they start on their cue line and stay smoothly until they vanish or the location cuts.
    const activeEphemeral = new Set<PropKind>();
    run.forEach((idx) => {
      const ended = APPARITION_END_RE.test(raw[idx].line);
      const explicitGhostProps = (sb?.beats[idx]?.props ?? []).filter((p): p is PropKind =>
        GHOST_APPARITION_PROPS.has(p as PropKind),
      );
      if (ended && !explicitGhostProps.length) {
        activeEphemeral.clear();
      } else {
        const lineEphemerals = raw[idx].rawProps.filter((p) => GHOST_APPARITION_PROPS.has(p));
        for (const p of lineEphemerals) activeEphemeral.add(p);
      }
      if (activeEphemeral.has("dark_row")) activeEphemeral.delete("dark_figure");

      const combined = [...new Set<PropKind>([...staticProps, ...activeEphemeral])];
      const cleaned = combined.includes("dark_row") ? combined.filter((p) => p !== "dark_figure") : combined;
      finalProps[idx] = cleaned.slice(0, 4).sort();
    });
  }

  // Pass 3: emit deduplicated DrawnItems
  const out: DrawnItem[] = [];
  let lastKey = "";
  const passed = new Map<SetKind, number>(); // how often the walk has been through this kind of place
  const shots = route
    ? routeShots(lines, sb, raw.map((r, i) => ({set: r.set, insert: r.insert, props: finalProps[i], key: `${r.placeKey}|${r.set}|${r.time}`})), raw.map((r) => PROP_LINE.filter(([, a]) => has(marked(r.line), a)).map(([p]) => p)), worldInfo.world)
    : new Map<number, {at: number; set: SetKind; step: number; props?: PropKind[]}[]>();
  raw.forEach((r, i) => {
    const props = r.insert ? [] : finalProps[i];
    const scene: DrawnSpec = {
      set: r.set,
      time: r.time,
      era,
      seed: r.seed,
      ...(props.length ? {props} : {}),
      ...(r.insert ? {insert: r.insert} : {}),
      ...(r.label ? {label: r.label} : {}),
      ...(finalNoBed[i] ? {noBed: true} : {}),
      ...(seating[i] ? {seating: seating[i]} : {}),
    };
    for (const shot of shots.get(i) ?? [{at: 0, set: r.set, step: 0, props: undefined}]) {
      // the seed moves on with every step, so a set that comes back is another stretch of the road
      const moved: DrawnSpec = shot.step ? {...scene, set: shot.set, seed: scene.seed + shot.step * 7} : {...scene};
      if (shots.has(i) && TURNABLE.has(moved.set)) {
        const nth = shot.at === 0 && i > 0 && shots.get(i - 1)?.at(-1)?.step === shot.step ? (passed.get(moved.set) ?? 1) - 1 : (passed.get(moved.set) ?? 0);
        passed.set(moved.set, nth + 1);
        if (nth % 2) moved.flip = true;
      }
      // a plank or bamboo bridge, not the concrete one with the road sign
      if (moved.set === "bridge" && /gỗ|ván|tre|khỉ/.test(`${r.line} ${sb?.beats[i]?.where ?? ""}`.toLowerCase())) moved.era = "xua";
      const {props: _all, ...bare} = moved;
      const sc: DrawnSpec = shot.props ? {...bare, ...(shot.props.length ? {props: shot.props} : {})} : moved;
      const key = JSON.stringify(sc);
      if (key !== lastKey) out.push({line: i, ...(shot.at ? {at: shot.at} : {}), src: null, scene: sc});
      lastKey = key;
    }
  });
  return out;
};

/**
 * Auto-draw bespoke 1920×1080 2D vector scenery SVGs for any story place that doesn't match the 35 built-in sets
 * (either explicitly marked set="custom" by the storyboard AI, or a distinct venue like xưởng nhang / đồn công an /
 * công trường / phòng trọ / nhà ga that fell back to a generic room). Cached in public/img/custom-sets/index.json.
 */
export const synthesizeCustomDrawnScenes = async (
  items: DrawnItem[],
  sb: Storyboard | null,
  topic: string,
  run: (prompt: string, timeoutSec: number) => Promise<string | null>,
  log?: (s: string) => void,
  forceCustomNote?: string,
): Promise<DrawnItem[]> => {
  if (!items.length || !sb?.beats?.length) return items;
  type CustomReq = {
    cacheKey: string;
    placeKey: string;
    where: string;
    see: string;
    indoor: boolean;
    time: DrawnSpec["time"];
    era: StoryEra;
    itemIndices: number[];
  };
  const byPlace = new Map<string, CustomReq>();
  items.forEach((it, idx) => {
    if (it.scene.insert) return;
    const b = sb.beats[it.line];
    if (!b) return;
    const explicitCustom = b.set === "custom";
    const distinctVenue =
      GENERIC_FALLBACK_SETS.has(it.scene.set) &&
      has(plain(`${b.place} ${b.where} ${forceCustomNote ?? ""}`), DISTINCT_CUSTOM_VENUE_PAT);
    if (!explicitCustom && !distinctVenue) return;
    const where = (b.where || forceCustomNote || b.place).trim().slice(0, 120);
    const placeKey = `${b.place}::${b.indoor ? "in" : "out"}::${it.scene.time}`;
    // Scope custom-set cache by story topic + specific place + visual details so each distinct story draws its own bespoke layout!
    const cacheKey = createHash("sha1")
      .update(`${plain(topic).slice(0, 80)}|${plain(where)}|${plain(b.see || "").slice(0, 80)}|${b.indoor ? "in" : "out"}|${it.scene.time}|${it.scene.era}`)
      .digest("hex")
      .slice(0, 14);
    const prev = byPlace.get(placeKey);
    if (prev) {
      prev.itemIndices.push(idx);
      if (b.see && !prev.see.includes(b.see)) prev.see = `${prev.see}; ${b.see}`.slice(0, 180);
    } else if (byPlace.size < 12) {
      byPlace.set(placeKey, {
        cacheKey,
        placeKey,
        where,
        see: (b.see || "").slice(0, 180),
        indoor: b.indoor,
        time: it.scene.time,
        era: it.scene.era,
        itemIndices: [idx],
      });
    }
  });
  if (!byPlace.size) return items;

  // Read local reusable custom-set cache
  let cache: Record<string, {label: string; svg: string; createdAt: string}> = {};
  try {
    if (existsSync(CUSTOM_SETS_INDEX)) cache = JSON.parse(readFileSync(CUSTOM_SETS_INDEX, "utf8"));
  } catch {
    cache = {};
  }

  const todo: CustomReq[] = [];
  let reused = 0;
  for (const req of byPlace.values()) {
    const hit = cache[req.cacheKey];
    if (hit?.svg && sanitizeInlineSvg(hit.svg, 18000)) {
      for (const idx of req.itemIndices) {
        items[idx] = {
          ...items[idx],
          scene: {...items[idx].scene, customSvg: hit.svg, customLabel: hit.label || req.where},
        };
      }
      reused++;
    } else {
      todo.push(req);
    }
  }

  if (todo.length) {
    const worldInfo = detectStoryWorld(topic, todo.map((r) => `${r.where} ${r.see}`));
    const prompt = `Bạn là họa sĩ bối cảnh 2D vector (Remotion SVG) cho phim hoạt hình người que Việt Nam (${DRAWN_W}×${DRAWN_H}).
${worldInfo.promptSummaryVi}
Hệ thống không có sẵn preset khớp cho ${todo.length} địa điểm đặc thù dưới đây — hãy TỰ VẼ mới hoàn toàn SVG nền 2D cho từng địa điểm để KHỚP 100% bối cảnh câu chuyện!

QUY TẮC BẮT BUỘC (để nhân vật đứng vững và đẹp mắt):
1. Khung tọa độ: viewBox 0 0 ${DRAWN_W} ${DRAWN_H}.
2. ĐƯỜNG CHÂN ĐẤT, SÀN TRỐNG & TỈ LỆ HÀI HÒA: mặt sàn / đường đi nằm từ y=760 đến y=${DRAWN_H} (chân nhân vật đứng cố định ở y=${DRAWN_FEET}, chiều cao người lớn = ~416px từ y=513 đến y=929). MỌI ĐỒ VẬT & KIẾN TRÚC PHẢI ĐÚNG TỈ LỆ SO VỚI NGƯỜI CAO 416px (cửa đi cao ~480–540px, bàn/quầy cao ~135–160px, ghế cao ~95px, bậu cửa sổ cao ~460px, không vẽ đồ vật khổng lồ hoặc tí hon lệch tỉ lệ!). Dải y=760..1040 ở khoảng giữa x=280..1640 PHẢI là mặt sàn/đất phẳng thoáng để nhân vật đứng, KHÔNG vẽ bàn/tủ/vật cản lớn che chính giữa tiền cảnh.
3. KIẾN TRÚC & ĐẠO CỤ BỐI CẢNH: vẽ chi tiết đặc trưng của địa điểm ở hậu cảnh / tường sau / hai bên (y=0..760 và hai mép trái/phải x<280, x>1640): ví dụ xưởng nhang thì có giàn phơi nhang, máy trộn bột, kệ gỗ, khói nhẹ; đồn công an thì có bảng trực ban, quốc huy giản lược, cửa gỗ, bàn làm việc sát tường sau; phòng trọ thì có tường gạch cũ, quạt treo tường, gác xép; công trường thì có giàn giáo, cần cẩu, gạch cát…
4. PHONG CÁCH: hoạt hình 2D nét rõ (stroke='#111827' stroke-width='3' hoặc '4'), màu sắc phù hợp thời điểm (night = tối lạnh/đèn vàng ấm, dusk = cam tím chiều tà, day = sáng dịu). TUYỆT ĐỐI KHÔNG vẽ người/nhân vật, KHÔNG chữ to/watermark.
5. NHÁY ĐƠN TRONG SVG: bên trong chuỗi "svg" CHỈ dùng dấu nháy đơn '...' cho thuộc tính XML (vd <rect x='0' y='0' width='1920' height='760' fill='#1e293b'/>), KHÔNG dùng dấu nháy kép "...", KHÔNG bọc thẻ <svg>. Độ dài gọn ~15–35 thẻ SVG sắc nét cho mỗi cảnh.

DANH SÁCH CẦN VẼ:
${todo.map((r, i) => `${i}. key="${r.placeKey}" | nơi: "${r.where}" | ${r.indoor ? "TRONG NHÀ" : "NGOÀI TRỜI"} | giờ: ${r.time} | thời đại: ${r.era}${r.see ? ` | chi tiết: ${r.see}` : ""}`).join("\n")}

Trả về DUY NHẤT JSON: [{"key": "...", "svg": "<g>...</g>"}]`;

    const raw = await run(prompt, 240).catch(() => null);
    let arr: any[] = [];
    if (raw) {
      const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
      const m = cleaned.match(/\[[\s\S]*\]/);
      if (m) {
        try {
          arr = JSON.parse(m[0]);
        } catch {
          try {
            const repaired = m[0].replace(/<[^>]+>/g, (tag) => tag.replace(/\\?"/g, "'"));
            arr = JSON.parse(repaired);
          } catch {
            arr = [];
          }
        }
      }
    }
    let drawn = 0;
    for (const req of todo) {
      const hit = arr.find((x) => x?.key === req.placeKey) ?? arr[todo.indexOf(req)];
      const svg = sanitizeInlineSvg(hit?.svg, 18000);
      if (!svg) continue;
      for (const idx of req.itemIndices) {
        items[idx] = {
          ...items[idx],
          scene: {...items[idx].scene, customSvg: svg, customLabel: req.where},
        };
      }
      cache[req.cacheKey] = {label: req.where, svg, createdAt: new Date().toISOString()};
      drawn++;
    }
    if (drawn) {
      try {
        mkdirSync(CUSTOM_SETS_DIR, {recursive: true});
        writeFileSync(CUSTOM_SETS_INDEX, `${JSON.stringify(cache, null, 1)}\n`);
      } catch {
        /* ignore cache write failure */
      }
    }
    if (drawn || reused) {
      log?.(`[Cảnh tự vẽ riêng] ${drawn} cảnh vẽ SVG mới, ${reused} cảnh lấy từ cache (${todo.map((r) => r.where).join(", ")})`);
    }
  } else if (reused) {
    log?.(`[Cảnh tự vẽ riêng] tái sử dụng ${reused} bối cảnh SVG đã vẽ sẵn`);
  }
  return items;
};

/**
 * Fix of a finished video: the AI picks set / props / close-up again for the chosen lines, following the viewer's note.
 * Supports "set": "custom" (auto-draws a bespoke 1920×1080 SVG backdrop if no preset matches the viewer's request).
 */
export const redrawScenes = async (
  lines: string[],
  sb: Storyboard | null,
  note: string,
  run: (prompt: string, timeoutSec: number) => Promise<string | null>,
  log?: (s: string) => void,
): Promise<DrawnItem[]> => {
  const worldInfo = detectStoryWorld(note, lines);
  const prompt = `Bạn chọn bối cảnh vẽ sẵn cho một đoạn phim hoạt hình kể chuyện. Người xem yêu cầu sửa: "${note.slice(0, 600)}"
${worldInfo.promptSummaryVi}
Với từng câu, chọn:
- "set": chọn trong: ${SETS.join(", ")} HOẶC ghi "custom" nếu yêu cầu của người xem là bối cảnh đặc thù KHÔNG CÓ trong danh sách (hệ thống sẽ TỰ VẼ SVG 1920×1080 mới khớp 100%!)
  • Trong nhà: dinh_interior (gian thờ trong đình làng), main_room, old_room, rich_house_interior (phòng khách nhà giàu / phú hộ), rural_tiled_house (nhà quê lót gạch men/gạch bông), rural_mud_interior (trong nhà tranh vách đất nền đất nện), highland_interior (nhà sàn dân tộc/bếp lửa), stilt_interior (nhà sàn miền Tây), rustic_altar (bàn thờ gỗ mộc đơn sơ nhà nghèo / nhà nông bình thường ngày xưa), ancient_altar (từ đường / nhà thờ họ / bàn thờ cổ nhà giàu địa chủ có cột gỗ lim, cửa võng, đỉnh đồng hạc chầu), altar_room (phòng thờ/bàn thờ hiện đại), bedroom, kitchen, hallway, stairs, cellar, hospital (bệnh viện/trạm xá), cafe, office (văn phòng/đồn công an/ủy ban), vehicle_cab.
  • Ngoài trời: dinh_yard (sân đình làng Bắc Bộ), dinh_back (cây Đề sau đình), pond_nghe (ao làng trước đình), gao_tree (cây gạo), da_tree (cây đa cổng làng), battlefield (chiến trường xưa), gate_yard (sân nhà nhìn ra cổng sắt), rich_house_yard (sân biệt thự nhà giàu, có ô tô), rural_red_yard (sân nhà quê lót gạch men đỏ), rural_mud_yard (sân đất nện trước nhà tranh vách đất có cây rơm), mountain_village (bản làng vùng cao/sườn núi), deep_jungle (rừng già/tìm trầm), mountain_stream (suối/thác rừng), mountain_cave (hang đá/vách núi), house_front, back_yard, village_road, forest_road, city_street, bridge, field, water, graveyard, shrine, funeral_tent, market, beach, mekong_canal, stilt_house, khmer_pagoda, swamp_shrine, communal_house (đình làng), village_well (giếng làng), lotus_pond (đầm sen), river_ferry (bến đò), tea_stall (quán nước chè), veggie_garden (vườn rau), harvest_yard (sân phơi thóc), brick_lane (ngõ gạch), old_town (phố cổ).
- "where" (tuỳ chọn, khi set="custom"): mô tả ngắn tiếng Việt bối cảnh cần vẽ
- "indoor": true (trong nhà) | false (ngoài trời)
- "time": day | dusk | night
- "props": 0–4 thứ trong: ${PROPS.join(", ")} (động vật làng quê: pig=heo, cow=bò vàng, buffalo=trâu, dog=chó, cat=mèo, chicken=đàn gà, duck=cặp vịt)
- "insert": chỉ khi cần quay cận một đồ vật, trong: ${INSERTS.join(", ")}; còn lại null
CÁC CÂU:
${lines.map((l, i) => `${i}. ${l}${sb?.beats[i] ? ` [nơi: ${sb.beats[i].where}; ${sb.beats[i].time}]` : ""}`).join("\n")}
Trả về DUY NHẤT JSON: [{"i":0,"set":"...","where":"...","indoor":true,"time":"...","props":[],"insert":null}]`;
  const raw = await run(prompt, 240).catch(() => null);
  let picks: any[] = [];
  try {
    picks = JSON.parse(raw?.match(/\[[\s\S]*\]/)?.[0] ?? "[]");
  } catch {
    picks = [];
  }
  const beats: Beat[] = lines.map((_, i) => {
    const old: Beat = sb?.beats[i] ?? {i, place: "doan_sua", where: note.slice(0, 80), time: "night", indoor: true, present: [], act: {}, mood: {}};
    const p = picks.find((x) => Number(x?.i) === i) ?? {};
    const isCustom = p.set === "custom";
    const set = isCustom ? "custom" : (SETS as readonly string[]).includes(p.set) ? (p.set as SetKind) : (old.set as SetKind | undefined);
    const indoor = typeof p.indoor === "boolean" ? p.indoor : set && set !== "custom" ? INDOOR_SETS.has(set as SetKind) : old.indoor;
    return {
      ...old,
      // a new place key per chosen set + synced indoor polarity so planDrawnScenes NEVER flips the viewer's fix back!
      place: set ? `${old.place}_${set}` : old.place,
      where: typeof p.where === "string" && p.where.trim() ? p.where.trim().slice(0, 100) : isCustom ? note.slice(0, 100) : old.where,
      set,
      indoor,
      time: p.time === "day" || p.time === "dusk" || p.time === "night" ? p.time : old.time,
      props: Array.isArray(p.props) ? p.props : old.props,
      insert: p.insert ?? old.insert,
      empty: Boolean(p.insert) || old.empty,
    };
  });
  const syntheticSb: Storyboard = {era: sb?.era ?? "cu", world: sb?.world ?? worldInfo.world, cast: sb?.cast ?? [], beats};
  const planned = planDrawnScenes(lines, syntheticSb, note, false); // the viewer asked for one place: no route
  return synthesizeCustomDrawnScenes(planned, syntheticSb, note, run, log, note);
};

/** Replace lines from..to with the fresh scenes; the line after the stretch gets its old scene back. */
export const spliceScenes = (cur: DrawnItem[], fresh: DrawnItem[], from: number, to: number, total: number): DrawnItem[] => {
  const keep = cur.filter((b) => b.line < from || b.line > to);
  const after = [...cur].sort((a, b) => a.line - b.line).filter((b) => b.line <= to + 1).pop();
  if (after && to + 1 < total && !keep.some((b) => b.line === to + 1 && !b.at)) keep.push({line: to + 1, src: null, scene: after.at && after.line === to + 1 ? ([...cur].filter((b) => b.line <= to + 1 && !(b.at && b.line === to + 1)).pop() ?? after).scene : after.scene});
  return [...keep, ...fresh.map((b) => ({...b, line: b.line + from}))].sort((a, b) => a.line - b.line || (a.at ?? 0) - (b.at ?? 0));
};
