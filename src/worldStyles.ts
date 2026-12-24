export const WORLD_STYLES = {
  auto: {
    label: "Story Adaptive",
    description: "arrange environment, architecture, props, and atmosphere flexibly and organically based purely on the story narrative, with zero rigid constraints",
    forbidden: "",
  },
  vn_folk: {
    label: "Vietnamese Ancient Folk (18th-19th Century Dong Ho Era)",
    description:
      "authentic 18th-19th century Northern Vietnamese countryside (red dirt village road winding around an ancient banyan tree, golden ripe rice paddies, bamboo hedges, mossy terracotta-tiled traditional wooden houses and ancestral halls); " +
      "full-length knee-to-ankle traditional Vietnamese áo ngũ thân / áo the silk robes with high mandarin collar, side cloth-knot buttons, silk waist sash, loose silk trousers, black pleated khăn đóng turban, bamboo nón lá, embroidered crimson brocade áo gấm robes; " +
      "authentic ancient folk props ONLY: wooden conical kèn bầu folk oboe/suona with flared weathered brass bell and red silk tassel, long cylindrical wooden trống cơm drum slung horizontally by a red cloth strap, scalloped-edge Vietnamese festival banners (cờ hội ngũ sắc / cờ đuôi nheo), red-and-gold lacquered wooden palanquin (kiệu bát cống), antique dark-wood tobacco pipe (tẩu thuốc cổ), carved wooden walking cane (gậy gỗ chạm), lacquered offering trays; " +
      "AGED LOOK: everything looks old and lived-in, never new — faded sun-bleached colours, weathered grey-brown wood, moss and lichen on roof tiles, cracked lime walls, dusty earth, worn frayed cloth, soft warm muted film tones; " +
      "CROWD & CAMERA MANDATE: high-angle / bird's-eye / aerial shots of weddings or processions MUST show a dense, lively crowd of 15-30+ characters stretching along the winding village road (never just 2-3 isolated figures), and ground-level shots MUST use smooth cinematic panning/tracking camera movements gliding past the characters to showcase both the Vietnamese countryside and traditional attire details",
    forbidden:
      "modern Western 3-valve brass trumpets, modern marching snare drums, T-shirts, crop tops, bare bellies, modern Western clothing, asphalt roads, concrete, electricity, neon, plastic, contemporary objects, brand-new glossy or freshly painted surfaces, saturated modern colour grading",
  },
  vn_highland: {
    label: "Vietnamese Ethnic Highland & Mountain Forest (Tây Bắc / Tây Nguyên / Trường Sơn)",
    description:
      "misty Northern & Central Highlands of Vietnam — towering layered limestone and jungle mountains, terraced hillsides, deep ancient rainforest with gnarled trees, hanging lianas, mossy mountain streams, waterfalls, rocky caves, and traditional wooden stilt houses (nhà sàn mái tranh vách nứa) with glowing indoor wood hearths and hanging dried corn; " +
      "authentic ethnic highland attire: hand-dyed dark indigo tunics and pleated skirts trimmed with crimson-gold-teal brocade embroidery (thổ cẩm H'Mông / Dao / Thái / Tây Nguyên), silver neck torques (kiềng bạc), silver butterfly clasps, embroidered khăn piêu / Red Dao wrapped turbans, rugged forest-forager tunics with woven rattan back-baskets (gùi mây), bamboo torches, and tribal wooden spirit posts",
    forbidden:
      "modern urban buildings, asphalt highways, neon signs, Western suits, T-shirts, plastic items, contemporary electronics, overly glossy synthetic fabrics",
  },
  medieval: {
    label: "Medieval",
    description: "stone castles and villages, timber interiors, torch and candle lighting, handcrafted tools, period fabrics, leather and aged metal",
    forbidden: "modern vehicles, electricity, plastic, screens, firearms, neon and contemporary architecture",
  },
  western: {
    label: "Wild West",
    description: "frontier wooden town, ranches, dusty red desert, saloon-era materials, leather, denim and warm sunset light",
    forbidden: "modern vehicles, electronics, medieval castles, futuristic technology and contemporary city architecture",
  },
  modern: {
    label: "Modern Day",
    description: "real-world modern day life, cities, everyday buildings, practical props and technology",
    forbidden: "",
  },
  wild: {
    label: "Untamed Wilderness",
    description: "pristine forests, mountains, caves and rivers, rugged organic terrain, adventurous natural lighting and minimal civilization",
    forbidden: "urban clutter, modern infrastructure, decorative fantasy technology and unrelated historical architecture",
  },
  natural: {
    label: "Gentle Natural World",
    description: "peaceful countryside, woodland, meadows and streams, organic materials, soft daylight and grounded seasonal details",
    forbidden: "neon, heavy industry, futuristic machinery and visually dominant urban architecture",
  },
  fantasy: {
    label: "Magical Fantasy",
    description: "coherent enchanted architecture, magical flora, handcrafted artifacts, luminous atmosphere and story-motivated magic",
    forbidden: "unmotivated modern brands, ordinary electronics, sci-fi machinery and inconsistent real-world technology",
  },
  scifi: {
    label: "Science Fiction Future",
    description: "coherent advanced technology, futuristic architecture, holographic interfaces, engineered materials and cinematic neon accents",
    forbidden: "unmotivated medieval tools, western props, primitive infrastructure and incompatible present-day clutter",
  },
} as const;

export type WorldStyleId = keyof typeof WORLD_STYLES;
export type VisualStyleMode = "real" | "3d" | "stickman";

export function normalizeVisualStyle(value?: string): VisualStyleMode {
  if (!value) return "real";
  const v = String(value).trim().toLowerCase();
  if (v === "3d" || v === "3d_animation" || v === "animation") return "3d";
  if (v === "stickman" || v === "2d_stickman" || v === "nguoi_que" || v === "2d") return "stickman";
  return "real";
}

export function sanitizePromptForVisualStyle(prompt: string, visualStyle?: string): string {
  const mode = normalizeVisualStyle(visualStyle);
  let cleaned = prompt || "";
  if (mode === "real") {
    cleaned = cleaned
      .replace(/\b(Pixar|Disney|DreamWorks|Studio Ghibli|Ghibli)\b-?(style)?/gi, "photorealistic live-action")
      .replace(/\b(cinematic 3D( CGI)?( animation| realism| render)?|stylized 3D( CGI animation)?|clean 3D CGI animation|3D CGI( animation)?|3D animation|3D render|chibi 3D|cartoon 3D)\b/gi, "photorealistic live-action")
      .replace(/\b(Unreal Engine 5|Octane render|3D character|3D model|animated character|cartoon character)\b/gi, "real-life live-action")
      .trim();
  } else if (mode === "stickman") {
    cleaned = cleaned
      .replace(/\b(photorealistic live-action( cinema)?|8K ARRI Alexa|real-life human actors|natural skin pores)\b/gi, "2D chibi comic marshmallow stickman animation with bold black ink outlines and flat cel-shading")
      .replace(/\b(Pixar|Disney|DreamWorks)\b-?(style)?/gi, "2D comic stickman")
      .trim();
  } else {
    cleaned = cleaned
      .replace(/\b(Pixar|Disney|DreamWorks|Studio Ghibli|Ghibli)\b-?(style)?/gi, "cinematic 3D")
      .replace(/stylized 3D( CGI animation)?/gi, "cinematic 3D")
      .replace(/clean 3D CGI animation/gi, "cinematic 3D realism")
      .trim();
  }
  return cleaned;
}

export function normalizeWorldStyle(value?: string): WorldStyleId {
  return value && value in WORLD_STYLES ? value as WorldStyleId : "auto";
}

export function buildWorldStyleDirective(value?: string): string {
  const id = normalizeWorldStyle(value);
  if (id === "auto" || !value) {
    return "Setting: Adaptively arranged based purely on the user's story narrative and director instructions without rigid constraints.";
  }
  const style = WORLD_STYLES[id];
  const forbidPart = style.forbidden ? ` STRICTLY FORBIDDEN: ${style.forbidden}.` : "";
  return `Setting Guideline: ${style.label} (${style.description}).${forbidPart} Explicit character, outfit, prop, and plot details in the prompt always take priority.`;
}

export function withWorldStyle(prompt: string, value?: string): string {
  if (!value || value === "auto" || prompt.includes("Setting:") || prompt.includes("WORLD STYLE")) {
    return prompt;
  }
  const directive = buildWorldStyleDirective(value);
  return `${directive}\n\n${prompt}`;
}
