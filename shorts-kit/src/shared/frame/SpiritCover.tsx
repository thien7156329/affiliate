import React, {useId} from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {DrawnScene} from "../figures/scenery/DrawnScene";
import type {DrawnSpec} from "../figures/scenery/types";
import {CHANNEL_NAME, FONT} from "../theme";
import {SafeCheck} from "./SafeCheck";

export type SpiritCoverTheme = "auto" | "workshop" | "river" | "house" | "village";

type SpiritCoverProps = {
  safe?: boolean;
  wide?: boolean;
  kicker: string;
  line1: string;
  line2: string;
  line1Size?: number;
  line2Size?: number;
  scene?: DrawnSpec | null;
  img?: string | null;
  theme?: SpiritCoverTheme;
  signLabel?: string;
  brand?: string;
  seriesTag?: string;
};

/** Neutralizes sensitive/demonetization words on YouTube/Facebook thumbnails while keeping suspense intact. */
export const sanitizeCoverText = (raw: string): string => {
  let s = (raw || "").replace(/\s+/g, " ").trim();
  const rules: [RegExp, string][] = [
    [/\b(XÁC NGƯỜI|XÁC CHẾT|THI THỂ|TỬ THI)\b/gi, "OAN HỒN"],
    [/\b(TỘI ÁC|ÁN MẠNG|THẢM SÁT)\b/gi, "BÍ ẨN"],
    [/\b(GIẾT NGƯỜI|SÁT HẠI|GIẾT HẠI|GIẾT)\b/gi, "OÁN NGHIỆP"],
    [/\b(TỰ TỬ|TREO CỔ|TỰ VẪN)\b/gi, "OAN KHUẤT"],
    [/\b(MÁU ME|ĐẦM MÁU|CHẢY MÁU|MÁU)\b/gi, "ĐÊM KHUYA"],
    [/\b(CHẶT ĐẦU|CẮT CỔ|ĐÂM CHẾT)\b/gi, "RÙNG RỢN"],
    [/\b(CHẾT OAN|CHẾT THẢM|CHẾT)\b/gi, "OAN KHUẤT"],
    [/\b(QUAN TÀI|MỒ MẢ)\b/gi, "BÍ MẬT CŨ"],
  ];
  for (const [re, rep] of rules) s = s.replace(re, rep);
  return s.replace(/\s+/g, " ").trim();
};

const detectTheme = (text: string, scene?: DrawnSpec | null): Exclude<SpiritCoverTheme, "auto"> => {
  const hay = `${text} ${scene?.set ?? ""} ${scene?.label ?? ""} ${(scene?.props ?? []).join(" ")}`.toLowerCase();
  if (/xưởng|nhang|máy trộn|mixer|lò |kho |nhà máy|công xưởng/.test(hay)) return "workshop";
  if (/lục bình|sông|rạch|bến đò|xuồng|thuyền|ao |hồ |kênh|suối|biển|water|river|canal/.test(hay)) return "river";
  if (/nhà cổ|căn nhà|biệt thự|gác |phòng ngủ|bàn thờ|nhà hoang|bedroom|altar_room|main_room|old_room|house_front/.test(hay) && !/làng|xóm|miếu|đình|nghĩa trang/.test(hay)) return "house";
  return "village";
};

const hashText = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

const PALETTES = {
  workshop: {
    // Khói Nhang & Lửa Đỏ — Deep Ember Crimson & Smoky Ash
    sky0: "#050308",
    sky1: "#1A090F",
    sky2: "#2E1012",
    sky3: "#0A0609",
    moonCore: "#FFF4D2",
    moonMid: "#F59E0B",
    moonRim: "#B91C1C",
    halo: "#DC2626",
    mistA: "#CBD5E1",
    mistB: "#7F1D1D",
    wispA: "#FB923C",
    wispB: "#FDE68A",
    eyeGlow: "#FEF08A",
    line2Grad: "linear-gradient(180deg, #FEF3C7 0%, #FB923C 34%, #DC2626 76%, #7F1D1D 100%)",
    line2Glow: "rgba(234, 88, 12, 0.72)",
  },
  river: {
    // Sông Đêm & Sương Lạnh — Haunted Indigo, Crimson Lantern & Lotus Violet
    sky0: "#030610",
    sky1: "#0B1628",
    sky2: "#1C1026",
    sky3: "#050812",
    moonCore: "#F8FAFC",
    moonMid: "#CBD5E1",
    moonRim: "#475569",
    halo: "#38BDF8",
    mistA: "#93C5FD",
    mistB: "#581C87",
    wispA: "#67E8F9",
    wispB: "#F87171",
    eyeGlow: "#E0F2FE",
    line2Grad: "linear-gradient(180deg, #FEF08A 0%, #F97316 38%, #E11D48 78%, #881337 100%)",
    line2Glow: "rgba(225, 29, 72, 0.72)",
  },
  house: {
    // Nhà Cổ Đèn Dầu — Tarnished Gold, Charcoal & Flickering Blood-Amber
    sky0: "#050408",
    sky1: "#160D11",
    sky2: "#291210",
    sky3: "#080609",
    moonCore: "#FEF3C7",
    moonMid: "#D97706",
    moonRim: "#991B1B",
    halo: "#B45309",
    mistA: "#D6D3D1",
    mistB: "#7C2D12",
    wispA: "#FCD34D",
    wispB: "#F87171",
    eyeGlow: "#FEF08A",
    line2Grad: "linear-gradient(180deg, #FEF9C3 0%, #F59E0B 35%, #DC2626 78%, #7F1D1D 100%)",
    line2Glow: "rgba(217, 119, 6, 0.68)",
  },
  village: {
    // Trăng Huyết Làng Cổ — Blood Crimson Moon & Ancient Shrine
    sky0: "#040309",
    sky1: "#160713",
    sky2: "#2C0B15",
    sky3: "#0B070D",
    moonCore: "#FFF4D2",
    moonMid: "#F97316",
    moonRim: "#B91C1C",
    halo: "#DC2626",
    mistA: "#94A3B8",
    mistB: "#7F1D1D",
    wispA: "#FCA5A5",
    wispB: "#FDE68A",
    eyeGlow: "#E0F2FE",
    line2Grad: "linear-gradient(180deg, #FFF3C4 0%, #FB923C 36%, #DC2626 76%, #881337 100%)",
    line2Glow: "rgba(220, 38, 38, 0.72)",
  },
} as const;

const CornerFiligree: React.FC<{x: number; y: number; sx?: number; sy?: number}> = ({x, y, sx = 1, sy = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`} fill="none" stroke="#D4AF37" strokeOpacity={0.55} strokeLinecap="square">
    <path d="M 0 54 L 0 0 L 54 0" strokeWidth={2.4} />
    <path d="M 10 42 L 10 10 L 42 10" strokeWidth={1.5} />
    <path d="M 10 24 L 22 24 L 22 10" strokeWidth={1.5} />
    <circle cx={17} cy={17} r={2.2} fill="#DC2626" stroke="none" />
  </g>
);

const HangingLantern: React.FC<{x: number; y: number; scale?: number; id: string}> = ({x, y, scale = 1, id}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <radialGradient id={id} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFEDD5" stopOpacity={0.92} />
      <stop offset="28%" stopColor="#EF4444" stopOpacity={0.56} />
      <stop offset="68%" stopColor="#991B1B" stopOpacity={0.18} />
      <stop offset="100%" stopColor="#991B1B" stopOpacity={0} />
    </radialGradient>
    <circle cx={0} cy={22} r={115} fill={`url(#${id})`} />
    <line x1={0} y1={-16} x2={0} y2={2} stroke="#181214" strokeWidth={2.4} />
    <rect x={-9} y={2} width={18} height={5} rx={1.5} fill="#2A1215" stroke="#D4AF37" strokeWidth={1} />
    <ellipse cx={0} cy={21} rx={17} ry={20} fill="#B91C1C" stroke="#450A0A" strokeWidth={2} />
    <ellipse cx={0} cy={21} rx={10} ry={18} fill="#EF4444" opacity={0.75} />
    <ellipse cx={0} cy={21} rx={5} ry={14} fill="#FEF3C7" opacity={0.82} />
    <path d="M -7 5 Q -9 21 -7 37 M 7 5 Q 9 21 7 37" stroke="#450A0A" strokeWidth={1.2} fill="none" opacity={0.65} />
    <rect x={-8} y={39} width={16} height={5} rx={1.5} fill="#2A1215" stroke="#D4AF37" strokeWidth={1} />
    <path d="M -3 44 L -4 62 M 0 44 L 0 68 M 3 44 L 4 62" stroke="#DC2626" strokeWidth={1.6} opacity={0.85} />
  </g>
);

const CrowSilhouette: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <path
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    d="M 0 0 C -14 -14 -30 -16 -46 -6 C -30 -6 -18 2 -6 8 C -2 10 2 10 6 8 C 18 0 32 -8 48 -2 C 32 -16 14 -14 0 0 Z"
    fill="#09060D"
  />
);

/** Fan-shaped Vietnamese drying incense bundle (bó chân nhang đỏ) with glowing tips & rising smoke. */
const IncenseBundle: React.FC<{x: number; y: number; scale?: number; uid: string; lit?: boolean}> = ({x, y, scale = 1, uid, lit = true}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* Tied wooden base & red incense stick fan */}
    {Array.from({length: 19}, (_, i) => {
      const a = -34 + i * 3.8;
      const rad = (a * Math.PI) / 180;
      const tx = Math.sin(rad) * 145;
      const ty = -Math.cos(rad) * 145;
      const bx = -Math.sin(rad) * 58;
      const by = Math.cos(rad) * 58;
      return (
        <g key={i}>
          {/* Lower crimson bamboo stick */}
          <line x1={bx} y1={by} x2={tx * 0.25} y2={ty * 0.25} stroke="#991B1B" strokeWidth={3.2} strokeLinecap="round" />
          {/* Upper incense powder shaft */}
          <line x1={tx * 0.25} y1={ty * 0.25} x2={tx} y2={ty} stroke={i % 2 === 0 ? "#A16207" : "#78350F"} strokeWidth={3.6} strokeLinecap="round" />
          {/* Glowing red incense tip */}
          {lit && i % 3 === 1 && (
            <circle cx={tx} cy={ty} r={3.4} fill="#FF5500" filter={`url(#${uid}glowTiny)`} />
          )}
        </g>
      );
    })}
    {/* Binding twine knot around waist */}
    <ellipse cx={0} cy={8} rx={24} ry={7} fill="#451A03" stroke="#D4AF37" strokeWidth={1.6} />
    {/* Rising eerie smoke wisps from bundle */}
    {lit && (
      <path
        d="M -25 -150 C -45 -210, 12 -260, -18 -335 M 18 -148 C 42 -205, -14 -270, 22 -350"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.28}
        filter={`url(#${uid}blurSmoke)`}
      />
    )}
  </g>
);

/**
 * Story-Adaptive Cinematic Vietnamese Folk-Horror Cover Thumbnail (16:9 & 9:16):
 * Automatically tailors focal artwork to the story (incense workshop + mixer, moonlit hyacinth river,
 * haunted old house, or ancient village shrine), enforces policy-safe text, and displays Mây TV branding.
 */
export const SpiritCover: React.FC<SpiritCoverProps> = ({
  safe = false,
  wide = true,
  kicker,
  line1,
  line2,
  line1Size,
  line2Size,
  scene,
  img,
  theme = "auto",
  signLabel,
  brand = CHANNEL_NAME,
  seriesTag,
}) => {
  const rawUid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const uid = `sc${rawUid}`;
  const W = wide ? 1920 : 1080;
  const H = wide ? 1080 : 1920;

  const safeKicker = sanitizeCoverText(kicker);
  const safeLine1 = sanitizeCoverText(line1);
  const safeLine2 = sanitizeCoverText(line2);
  const resolvedTheme = theme === "auto" ? detectTheme(`${kicker} ${line1} ${line2}`, scene) : theme;
  const pal = PALETTES[resolvedTheme];
  const seed = hashText(`${safeKicker}|${safeLine1}|${safeLine2}`);

  const l1Size = line1Size ?? (wide ? (safeLine1.length > 15 ? 96 : 114) : safeLine1.length > 12 ? 96 : 112);
  const l2Size = line2Size ?? (wide ? (safeLine2.length > 13 ? 116 : 138) : safeLine2.length > 10 ? 114 : 136);
  const resolvedSign = (signLabel || scene?.label || "XƯỞNG NHANG").toUpperCase();
  const resolvedSeries = seriesTag ?? `${brand.toUpperCase()}  •  TRUYỆN MA TÂM LINH ĐÊM KHUYA`;

  const particles = Array.from({length: 34}, (_, i) => {
    const h = hashText(`${seed}-p-${i}`);
    const px = ((h % 94) + 3) / 100 * W;
    const py = (((Math.floor(h / 97) % 88) + 8) / 100) * H;
    const r = 1.8 + (h % 5) * 0.9;
    const hot = i % 3 !== 0;
    const op = 0.28 + ((h % 7) / 10) * 0.55;
    return {px, py, r, hot, op};
  });

  const moonX = wide ? 1485 : 780;
  const moonY = wide ? 245 : 340;
  const moonR = wide ? 162 : 140;
  const horizonY = wide ? 835 : 1440;

  return (
    <SafeCheck safe={safe} cover>
      <AbsoluteFill style={{background: pal.sky0, overflow: "hidden"}}>
        {/* Layer 1: Subtle dark-tinted story scene echo underneath */}
        {scene ? (
          <AbsoluteFill style={{opacity: 0.22, filter: "brightness(0.38) contrast(1.3) saturate(0.3)"}}>
            <DrawnScene spec={scene} frame={40} />
          </AbsoluteFill>
        ) : null}
        {img ? (
          <Img
            src={staticFile(img)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.26,
              filter: "brightness(0.42) contrast(1.25) saturate(0.38)",
              transform: "scale(1.06)",
            }}
          />
        ) : null}

        {/* Layer 2: Story-Specific Vietnamese Folk-Horror Panorama SVG */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: "absolute", inset: 0}}>
          <defs>
            <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.sky0} stopOpacity={0.93} />
              <stop offset="46%" stopColor={pal.sky1} stopOpacity={0.85} />
              <stop offset="78%" stopColor={pal.sky2} stopOpacity={0.9} />
              <stop offset="100%" stopColor={pal.sky3} stopOpacity={0.98} />
            </linearGradient>

            <radialGradient id={`${uid}moonHalo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={pal.moonCore} stopOpacity={0.55} />
              <stop offset="28%" stopColor={pal.halo} stopOpacity={0.38} />
              <stop offset="65%" stopColor={pal.halo} stopOpacity={0.12} />
              <stop offset="100%" stopColor={pal.halo} stopOpacity={0} />
            </radialGradient>

            <radialGradient id={`${uid}moonDisk`} cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor={pal.moonCore} />
              <stop offset="58%" stopColor={pal.moonMid} />
              <stop offset="100%" stopColor={pal.moonRim} />
            </radialGradient>

            <linearGradient id={`${uid}mistLow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.mistA} stopOpacity={0} />
              <stop offset="45%" stopColor={pal.mistA} stopOpacity={0.18} />
              <stop offset="78%" stopColor={pal.mistB} stopOpacity={0.34} />
              <stop offset="100%" stopColor="#040308" stopOpacity={0.95} />
            </linearGradient>

            <linearGradient id={`${uid}ghostFade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#090612" stopOpacity={0.94} />
              <stop offset="52%" stopColor="#090612" stopOpacity={0.86} />
              <stop offset="82%" stopColor="#090612" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#090612" stopOpacity={0} />
            </linearGradient>

            <linearGradient id={`${uid}redGhostFade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B080E" stopOpacity={0.92} />
              <stop offset="55%" stopColor="#7F1D1D" stopOpacity={0.78} />
              <stop offset="85%" stopColor="#450A0A" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#450A0A" stopOpacity={0} />
            </linearGradient>

            <linearGradient id={`${uid}moonBeam`} x1="0.8" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor={pal.moonCore} stopOpacity={0.14} />
              <stop offset="45%" stopColor={pal.halo} stopOpacity={0.07} />
              <stop offset="100%" stopColor={pal.halo} stopOpacity={0} />
            </linearGradient>

            <radialGradient id={`${uid}furnaceGlow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.82} />
              <stop offset="35%" stopColor="#EA580C" stopOpacity={0.5} />
              <stop offset="75%" stopColor="#991B1B" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#991B1B" stopOpacity={0} />
            </radialGradient>

            <radialGradient id={`${uid}ghostAura`} cx="50%" cy="42%" r="50%">
              <stop offset="0%" stopColor={pal.eyeGlow} stopOpacity={0.34} />
              <stop offset="55%" stopColor={pal.mistA} stopOpacity={0.12} />
              <stop offset="100%" stopColor={pal.mistA} stopOpacity={0} />
            </radialGradient>

            <radialGradient id={`${uid}titleBack`} cx="50%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#040309" stopOpacity={0.72} />
              <stop offset="60%" stopColor="#08040C" stopOpacity={0.46} />
              <stop offset="100%" stopColor="#040309" stopOpacity={0} />
            </radialGradient>

            <radialGradient id={`${uid}vig`} cx="50%" cy="48%" r="72%">
              <stop offset="44%" stopColor="#000" stopOpacity={0} />
              <stop offset="84%" stopColor="#040207" stopOpacity={0.58} />
              <stop offset="100%" stopColor="#020105" stopOpacity={0.92} />
            </radialGradient>

            <filter id={`${uid}blurSoft`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <filter id={`${uid}blurSmoke`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter id={`${uid}glowTiny`} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Haunted Midnight Sky Wash */}
          <rect x={0} y={0} width={W} height={H} fill={`url(#${uid}sky)`} />

          {/* Faint Haunted Stars */}
          {Array.from({length: 24}, (_, i) => {
            const h = hashText(`${seed}-star-${i}`);
            const sx = (h % 98) / 100 * W;
            const sy = (Math.floor(h / 73) % 34) / 100 * H;
            return <circle key={`st-${i}`} cx={sx} cy={sy} r={0.9 + (h % 3) * 0.6} fill="#F8FAFC" opacity={0.18 + (h % 5) * 0.08} />;
          })}

          {/* Giant Eerie Full Moon + Blood/Spectral Halo + Diagonal Moonbeams */}
          <circle cx={moonX} cy={moonY} r={moonR * 3.1} fill={`url(#${uid}moonHalo)`} />
          <circle cx={moonX} cy={moonY} r={moonR} fill={`url(#${uid}moonDisk)`} />
          <g opacity={0.14} fill="#1E0B10">
            <ellipse cx={moonX - moonR * 0.28} cy={moonY - moonR * 0.18} rx={moonR * 0.28} ry={moonR * 0.19} transform={`rotate(-18 ${moonX} ${moonY})`} />
            <ellipse cx={moonX + moonR * 0.24} cy={moonY + moonR * 0.22} rx={moonR * 0.22} ry={moonR * 0.14} transform={`rotate(12 ${moonX} ${moonY})`} />
            <circle cx={moonX + moonR * 0.14} cy={moonY - moonR * 0.34} r={moonR * 0.12} />
            <circle cx={moonX - moonR * 0.35} cy={moonY + moonR * 0.28} r={moonR * 0.1} />
          </g>
          <g opacity={0.82} filter={`url(#${uid}blurSoft)`}>
            <polygon points={`${moonX - 90},${moonY + 40} ${moonX + 110},${moonY + 95} ${moonX - 420},${H} ${moonX - 780},${H}`} fill={`url(#${uid}moonBeam)`} />
            <polygon points={`${moonX - 180},${moonY + 80} ${moonX - 40},${moonY + 120} ${moonX - 680},${H} ${moonX - 960},${H}`} fill={`url(#${uid}moonBeam)`} opacity={0.65} />
          </g>

          {/* Brooding Storm Clouds */}
          <g filter={`url(#${uid}blurSoft)`} opacity={0.72}>
            <ellipse cx={moonX - 175} cy={moonY + 92} rx={340} ry={46} fill="#0A0610" />
            <ellipse cx={moonX + 160} cy={moonY - 82} rx={300} ry={36} fill="#09060F" />
            <ellipse cx={W * 0.45} cy={H * 0.2} rx={520} ry={62} fill="#08050E" opacity={0.65} />
          </g>

          {/* Night Crows */}
          <CrowSilhouette x={moonX - 64} y={moonY - 26} s={0.92} rot={-12} />
          <CrowSilhouette x={moonX + 56} y={moonY + 26} s={0.68} rot={8} />
          <CrowSilhouette x={moonX - 135} y={moonY + 50} s={0.54} rot={-18} />

          {/* Distant Misty Hills */}
          <path
            d={`M 0 ${horizonY - 95} Q ${W * 0.16} ${horizonY - 205} ${W * 0.34} ${horizonY - 125} Q ${W * 0.54} ${horizonY - 190} ${W * 0.74} ${horizonY - 115} Q ${W * 0.9} ${horizonY - 170} ${W} ${horizonY - 105} L ${W} ${H} L 0 ${H} Z`}
            fill="#0D0814"
            opacity={0.84}
          />
          <path
            d={`M 0 ${horizonY - 38} Q ${W * 0.22} ${horizonY - 95} ${W * 0.45} ${horizonY - 46} Q ${W * 0.68} ${horizonY - 102} ${W * 0.88} ${horizonY - 48} L ${W} ${horizonY - 28} L ${W} ${H} L 0 ${H} Z`}
            fill="#08050E"
          />

          {/* ═══════════════════ THEME 1: OLD INCENSE WORKSHOP & POWDER MIXER ═══════════════════ */}
          {resolvedTheme === "workshop" && (
            <g>
              {/* Rolling smoke & mist behind workshop */}
              <g filter={`url(#${uid}blurSoft)`}>
                <ellipse cx={W * 0.78} cy={horizonY - 40} rx={360} ry={130} fill="#991B1B" opacity={0.28} />
                <ellipse cx={W * 0.22} cy={horizonY + 10} rx={380} ry={95} fill={pal.mistA} opacity={0.16} />
              </g>

              {/* Left Foreground: Wooden Drying Rack & Fanned Bundles of Red Incense Sticks (Bó Nhang Phơi) */}
              <g transform={`translate(${wide ? 185 : 135} ${horizonY - 18}) scale(${wide ? 1.05 : 0.82})`}>
                {/* Timber A-frame rack behind */}
                <line x1={-120} y1={90} x2={-95} y2={-220} stroke="#1B100E" strokeWidth={12} />
                <line x1={185} y1={90} x2={160} y2={-220} stroke="#1B100E" strokeWidth={12} />
                <line x1={-125} y1={-155} x2={195} y2={-155} stroke="#281611" strokeWidth={10} />
                <line x1={-115} y1={-40} x2={185} y2={-40} stroke="#281611" strokeWidth={9} />
                {/* 3 drying incense bundles with glowing red embers & curling smoke */}
                <IncenseBundle x={-45} y={-28} scale={0.95} uid={uid} lit />
                <IncenseBundle x={72} y={-14} scale={1.12} uid={uid} lit />
                <IncenseBundle x={190} y={24} scale={0.82} uid={uid} lit={false} />
              </g>

              {/* Eerie Shadowy Apparition Standing Behind the Drying Incense Rack */}
              <g transform={`translate(${wide ? 425 : 225} ${horizonY - 135}) scale(${wide ? 0.92 : 0.78})`}>
                <ellipse cx={0} cy={15} rx={88} ry={145} fill={`url(#${uid}ghostAura)`} />
                <path
                  d="M 0 -98 C -17 -98, -26 -82, -25 -64 C -24 -52, -16 -46, -12 -42 C -30 -36, -40 -16, -42 18 C -44 46, -50 96, -54 152 L 54 152 C 50 96, 44 46, 42 18 C 40 -16, 30 -36, 12 -42 C 16 -46, 24 -52, 25 -64 C 26 -82, 17 -98, 0 -98 Z"
                  fill={`url(#${uid}ghostFade)`}
                />
                <path d="M -22 -72 C -20 -92, -8 -98, 0 -98 C 8 -98, 20 -92, 22 -72" fill="none" stroke={pal.eyeGlow} strokeWidth={2} opacity={0.45} />
                <g filter={`url(#${uid}glowTiny)`}>
                  <ellipse cx={-8} cy={-70} rx={3.3} ry={1.8} fill={pal.eyeGlow} opacity={0.95} />
                  <ellipse cx={8} cy={-70} rx={3.3} ry={1.8} fill={pal.eyeGlow} opacity={0.95} />
                </g>
              </g>

              {/* Right Focal Subject: Haunted Old Incense Workshop & Glowing Powder Mixer Machine */}
              <g transform={`translate(${wide ? W - 495 : W - 360} ${horizonY - 295}) scale(${wide ? 1.04 : 0.78})`}>
                {/* Workshop roof + side walls */}
                <polygon points="-35,76 215,-48 465,76" fill="#0B060B" stroke={pal.moonMid} strokeOpacity={0.55} strokeWidth={2.4} />
                <path d="M 15 50 L 415 50 M 55 24 L 375 24 M 105 -2 L 325 -2" stroke="#2D1614" strokeWidth={2} opacity={0.75} />
                {/* Chimney venting eerie smoke */}
                <rect x={330} y={-68} width={38} height={95} fill="#0A060B" stroke="#3B1D1A" strokeWidth={2} />
                <path
                  d="M 349 -70 C 330 -128, 378 -178, 344 -235 C 324 -270, 360 -310, 336 -355"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth={16}
                  strokeLinecap="round"
                  opacity={0.22}
                  filter={`url(#${uid}blurSoft)`}
                />
                {/* Workshop main timber/brick facade */}
                <rect x={10} y={76} width={410} height={265} fill="#0D080E" stroke="#2D1819" strokeWidth={2.5} />
                {/* Open dark workshop doorway revealing ominous industrial Powder Mixer (Cỗ Máy Trộn Bột) */}
                <rect x={108} y={128} width={214} height={213} fill="#040206" stroke="#3B1D1A" strokeWidth={3} />
                {/* Eerie crimson-amber cursed glow radiating from inside the mixer vat */}
                <ellipse cx={215} cy={235} rx={125} ry={108} fill={`url(#${uid}furnaceGlow)`} />
                {/* Heavy Iron Powder-Mixer Machine Silhouette inside doorway */}
                <g transform="translate(215 268)">
                  {/* Heavy steel stand legs */}
                  <path d="M -68 72 L -56 8 L 56 8 L 68 72" fill="none" stroke="#180F14" strokeWidth={12} strokeLinejoin="round" />
                  <rect x={-72} y={56} width={144} height={14} rx={3} fill="#140C10" />
                  {/* Industrial drum vat & iron rim */}
                  <path d="M -62 -52 L 62 -52 L 50 22 L -50 22 Z" fill="#1C1116" stroke="#D97706" strokeOpacity={0.55} strokeWidth={2.4} />
                  <ellipse cx={0} cy={-52} rx={62} ry={14} fill="#2A1412" stroke="#F59E0B" strokeOpacity={0.7} strokeWidth={2.2} />
                  {/* Glowing cursed mist swirling out of the mixer drum */}
                  <ellipse cx={0} cy={-54} rx={48} ry={9} fill="#EA580C" opacity={0.72} filter={`url(#${uid}blurSmoke)`} />
                  {/* Mixing paddles / iron crank wheel on side */}
                  <circle cx={72} cy={-16} r={24} fill="none" stroke="#451A03" strokeWidth={6} />
                  <circle cx={72} cy={-16} r={24} fill="none" stroke="#D97706" strokeOpacity={0.45} strokeWidth={2} />
                  <line x1={52} y1={-16} x2={92} y2={-16} stroke="#78350F" strokeWidth={4} />
                  <line x1={72} y1={-36} x2={72} y2={4} stroke="#78350F" strokeWidth={4} />
                  {/* Rising haunted incense mist out of the vat */}
                  <path d="M -18 -58 C -36 -110, 16 -145, -10 -205 M 16 -56 C 38 -105, -12 -152, 18 -212" fill="none" stroke="#FED7AA" strokeWidth={7} strokeLinecap="round" opacity={0.34} filter={`url(#${uid}blurSmoke)`} />
                </g>

                {/* Weathered Crooked Signboard Above Workshop Door ("XƯỞNG NHANG") */}
                <g transform="translate(215 92) rotate(-2.5)">
                  <line x1={-76} y1={-22} x2={-76} y2={0} stroke="#78350F" strokeWidth={3} />
                  <line x1={76} y1={-22} x2={76} y2={0} stroke="#78350F" strokeWidth={3} />
                  <rect x={-108} y={-4} width={216} height={44} rx={4} fill="#1E1412" stroke="#D4AF37" strokeOpacity={0.78} strokeWidth={2.2} />
                  <text x={0} y={25} textAnchor="middle" fontFamily={FONT.sans} fontSize={22} fontWeight={900} letterSpacing={2} fill="#FEF3C7">
                    {resolvedSign.slice(0, 16)}
                  </text>
                </g>

                {/* Dim Crimson Work Lanterns Flanking Workshop Entrance */}
                <HangingLantern x={42} y={102} scale={0.92} id={`${uid}wkL1`} />
                <HangingLantern x={388} y={102} scale={0.92} id={`${uid}wkL2`} />
              </g>

              {/* Left Hanging Lantern Overhead */}
              <HangingLantern x={wide ? 270 : 195} y={wide ? 235 : 535} scale={wide ? 0.88 : 0.78} id={`${uid}wkTop`} />
            </g>
          )}

          {/* ═══════════════════ THEME 2: HAUNTED MOONLIT RIVER & WATER HYACINTHS ═══════════════════ */}
          {resolvedTheme === "river" && (
            <g>
              {/* Dark Moonlit River Surface Filling Bottom Third */}
              <rect x={0} y={horizonY - 35} width={W} height={H - horizonY + 35} fill="#060B18" />
              {/* Shimmering Moon Reflection on Rippling Water */}
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <ellipse
                  key={`ref-${i}`}
                  cx={moonX - i * 18}
                  cy={horizonY + 8 + i * 28}
                  rx={120 - i * 10}
                  ry={5 + i * 1.2}
                  fill={pal.moonCore}
                  opacity={0.28 - i * 0.03}
                  filter={`url(#${uid}blurSmoke)`}
                />
              ))}
              {/* Water Ripple Strokes */}
              {Array.from({length: 12}, (_, i) => (
                <line
                  key={`rip-${i}`}
                  x1={110 + (i % 4) * 440}
                  y1={horizonY + 18 + Math.floor(i / 4) * 58}
                  x2={330 + (i % 4) * 440}
                  y2={horizonY + 18 + Math.floor(i / 4) * 58}
                  stroke="#93C5FD"
                  strokeOpacity={0.14}
                  strokeWidth={2.2}
                />
              ))}

              {/* Drifting Water Hyacinth Clusters (Bụi Lục Bình Trôi Ngược) with Glowing Violet Blossoms */}
              {(wide ? [240, 560, 880, 1210, 1460] : [170, 440, 760]).map((hx, idx) => {
                const hy = horizonY + 55 + (idx % 3) * 48;
                const sc = 0.85 + (idx % 3) * 0.18;
                return (
                  <g key={`hy-${idx}`} transform={`translate(${hx} ${hy}) scale(${sc})`}>
                    <ellipse cx={0} cy={8} rx={72} ry={16} fill="#0F2922" stroke="#1E3A34" strokeWidth={2} />
                    <ellipse cx={-28} cy={0} rx={24} ry={14} fill="#163C32" />
                    <ellipse cx={16} cy={-2} rx={28} ry={15} fill="#1B473B" />
                    <ellipse cx={42} cy={4} rx={20} ry={11} fill="#13332A" />
                    {/* Eerie glowing purple water hyacinth blossom spikes */}
                    <path d="M -8 -6 Q -10 -34 -4 -44 Q 4 -34 2 -6 Z" fill="#A855F7" opacity={0.86} />
                    <path d="M 22 -4 Q 24 -28 28 -36 Q 34 -28 30 -4 Z" fill="#C084FC" opacity={0.78} />
                    <circle cx={-4} cy={-34} r={3} fill="#FDE047" />
                  </g>
                );
              })}

              {/* Right: Moored Wooden Sampan Rowboat (Xuồng Ba Lá) with Glowing Red Bow Lantern */}
              <g transform={`translate(${wide ? W - 355 : W - 260} ${horizonY + 38}) scale(${wide ? 1.05 : 0.8})`}>
                <path d="M -185 -12 Q -10 42 185 -18 L 145 34 Q 0 58 -150 32 Z" fill="#130D0D" stroke="#451A03" strokeWidth={2.5} />
                <path d="M -150 6 Q 0 32 145 4" fill="none" stroke="#78350F" strokeWidth={2} opacity={0.6} />
                {/* Bamboo pole holding red lantern at bow */}
                <line x1={-155} y1={-8} x2={-185} y2={-95} stroke="#281611" strokeWidth={5} />
                <HangingLantern x={-185} y={-88} scale={0.88} id={`${uid}boatLan`} />
              </g>

              {/* Left: Haunting Red-Robed Mist Apparition (Vong Áo Đỏ) Floating Above River Mist */}
              <g transform={`translate(${wide ? 285 : 185} ${horizonY - 120})`}>
                <ellipse cx={0} cy={15} rx={105} ry={165} fill={`url(#${uid}ghostAura)`} />
                <path
                  d="M 0 -104 C -18 -104, -27 -88, -26 -68 C -25 -56, -18 -50, -14 -46 C -32 -40, -42 -20, -45 14 C -47 36, -54 54, -62 72 C -46 72, -36 52, -32 24 C -30 62, -38 112, -48 164 L 46 164 C 36 112, 30 62, 32 24 C 36 52, 46 72, 60 70 C 52 52, 46 34, 44 14 C 42 -20, 32 -40, 14 -46 C 18 -50, 25 -56, 26 -68 C 27 -88, 18 -104, 0 -104 Z"
                  fill={`url(#${uid}redGhostFade)`}
                />
                <path d="M -22 -88 C -36 -66, -42 -26, -54 14 M 20 -88 C 34 -64, 40 -26, 48 12" fill="none" stroke="#05030B" strokeWidth={4.5} strokeLinecap="round" />
                <g filter={`url(#${uid}glowTiny)`}>
                  <ellipse cx={-8.5} cy={-74} rx={3.4} ry={1.8} fill={pal.eyeGlow} opacity={0.94} />
                  <ellipse cx={8.5} cy={-74} rx={3.4} ry={1.8} fill={pal.eyeGlow} opacity={0.94} />
                </g>
              </g>
            </g>
          )}

          {/* ═══════════════════ THEME 3 & 4: HAUNTED VILLAGE SHRINE OR ANCIENT HOUSE ═══════════════════ */}
          {(resolvedTheme === "village" || resolvedTheme === "house") && (
            <g>
              {/* Rolling Midground Fog */}
              <g filter={`url(#${uid}blurSoft)`}>
                <ellipse cx={W * 0.26} cy={horizonY - 18} rx={W * 0.34} ry={85} fill={pal.mistA} opacity={0.16} />
                <ellipse cx={W * 0.72} cy={horizonY - 8} rx={W * 0.36} ry={95} fill={pal.mistA} opacity={0.18} />
                <ellipse cx={W * 0.5} cy={horizonY + 40} rx={W * 0.48} ry={110} fill={pal.mistB} opacity={0.28} />
              </g>

              {/* Left Anchor: Gnarled Ancient Vietnamese Banyan Tree & Hanging Aerial Roots */}
              <g fill="#05040A" stroke={pal.moonRim} strokeOpacity={0.3} strokeWidth={1.6}>
                <path
                  d={
                    wide
                      ? `M -40 ${H} L -40 160 C 20 260, 75 390, 95 540 C 110 650, 155 760, 235 ${horizonY + 45} L 265 ${H} Z`
                      : `M -30 ${H} L -30 480 C 10 640, 50 860, 75 1120 C 90 1260, 130 1380, 185 ${horizonY + 40} L 210 ${H} Z`
                  }
                />
                <path
                  d={
                    wide
                      ? "M 30 340 C 125 270, 240 230, 390 210 C 480 198, 560 155, 650 110 L 635 134 C 545 182, 465 224, 370 242 C 250 266, 155 310, 75 385 Z"
                      : "M 10 660 C 95 580, 195 535, 325 510 L 315 534 C 205 562, 118 612, 45 695 Z"
                  }
                />
                <path
                  d={
                    wide
                      ? "M 55 425 C 165 395, 290 405, 425 452 L 412 468 C 285 432, 175 430, 82 464 Z"
                      : "M 25 820 C 125 790, 225 805, 330 850 L 318 866 C 220 828, 130 822, 48 854 Z"
                  }
                />
                <ellipse cx={wide ? 115 : 85} cy={wide ? 110 : 380} rx={wide ? 270 : 210} ry={wide ? 135 : 120} stroke="none" />
                <ellipse cx={wide ? 350 : 240} cy={wide ? 95 : 395} rx={wide ? 210 : 155} ry={wide ? 105 : 92} stroke="none" />
                <ellipse cx={wide ? 545 : 350} cy={wide ? 62 : 340} rx={wide ? 155 : 115} ry={wide ? 78 : 68} stroke="none" />
                {(wide ? [150, 196, 255, 318, 378, 445, 510] : [90, 145, 205, 265, 325]).map((rx, idx) => {
                  const topY = wide ? 170 + (idx % 3) * 28 : 445 + (idx % 3) * 24;
                  const botY = wide ? 450 + (idx % 4) * 65 : 790 + (idx % 4) * 70;
                  const sway = (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 3) * 6);
                  return (
                    <path
                      key={`root-${idx}`}
                      d={`M ${rx} ${topY} Q ${rx + sway} ${(topY + botY) / 2} ${rx - sway * 0.5} ${botY}`}
                      stroke={idx === 2 || idx === 3 ? "#3B1519" : "#0B0712"}
                      strokeWidth={2.8 + (idx % 3)}
                      fill="none"
                      opacity={0.9}
                    />
                  );
                })}
              </g>

              {resolvedTheme === "house" ? (
                /* Right Anchor: Haunted Ancient Tiled House with Flickering Oil-Lamp Window */
                <g transform={`translate(${wide ? W - 460 : W - 320} ${horizonY - 265}) scale(${wide ? 1.0 : 0.8})`}>
                  <polygon points="-35,96 200,-24 435,96" fill="#07040B" stroke={pal.moonMid} strokeOpacity={0.62} strokeWidth={2.2} />
                  <rect x={16} y={96} width={368} height={220} fill="#0A060E" stroke="#2D1B1C" strokeWidth={2.2} />
                  {/* Glowing oil-lamp window with shadowed figure silhouette */}
                  <rect x={54} y={145} width={88} height={96} fill="#D97706" stroke="#1E1010" strokeWidth={4} />
                  <ellipse cx={98} cy={193} rx={78} ry={78} fill={`url(#${uid}furnaceGlow)`} opacity={0.55} />
                  <line x1={98} y1={145} x2={98} y2={241} stroke="#1A0D0E" strokeWidth={4} />
                  <line x1={54} y1={193} x2={142} y2={193} stroke="#1A0D0E" strokeWidth={4} />
                  {/* Half-open dark wooden door spilling spectral mist */}
                  <rect x={176} y={138} width={96} height={178} fill="#030206" stroke="#3B1D1A" strokeWidth={3} />
                  <ellipse cx={224} cy={235} rx={45} ry={60} fill="#991B1B" opacity={0.25} filter={`url(#${uid}blurSmoke)`} />
                  {/* Dark shuttered right window */}
                  <rect x={294} y={148} width={66} height={88} fill="#050308" stroke="#291819" strokeWidth={3} />
                  <HangingLantern x={170} y={114} scale={0.9} id={`${uid}hLan1`} />
                </g>
              ) : (
                /* Right Anchor: Mossy Curved-Roof Vietnamese Shrine (Miếu Cổ) + Talisman + Lanterns */
                <g transform={`translate(${wide ? W - 365 : W - 265} ${horizonY - 220}) scale(${wide ? 1.0 : 0.84})`}>
                  <path d="M -165 235 L -160 150 Q -140 132 -120 150 L -115 235 Z" fill="#0B0712" stroke="#1E1424" strokeWidth={1.5} />
                  <path d="M -230 240 L -222 178 Q -206 164 -192 178 L -186 240 Z" fill="#0D0916" transform="rotate(-7 -208 210)" />
                  <rect x={18} y={62} width={225} height={175} fill="#08050D" stroke="#1F121D" strokeWidth={2} />
                  <path d="M 88 237 L 88 122 Q 130 92 172 122 L 172 237 Z" fill="#020105" />
                  <ellipse cx={130} cy={175} rx={34} ry={46} fill="#991B1B" opacity={0.28} filter={`url(#${uid}blurSmoke)`} />
                  <rect x={34} y={62} width={16} height={175} fill="#140911" />
                  <rect x={210} y={62} width={16} height={175} fill="#140911" />
                  <path
                    d="M -42 74 Q 16 64 46 28 L 214 28 Q 244 64 302 74 Q 252 54 226 68 L 34 68 Q 8 54 -42 74 Z"
                    fill="#07040B"
                    stroke={pal.moonMid}
                    strokeOpacity={0.58}
                    strokeWidth={2.0}
                  />
                  <path
                    d="M -6 32 Q 48 18 76 -26 L 184 -26 Q 212 18 266 32 Q 218 14 196 28 L 64 28 Q 42 14 -6 32 Z"
                    fill="#050309"
                    stroke={pal.moonMid}
                    strokeOpacity={0.7}
                    strokeWidth={2.2}
                  />
                  <g transform="translate(130 72) rotate(-3)">
                    <rect x={-9} y={0} width={18} height={42} rx={1.5} fill="#B45309" stroke="#FDE68A" strokeWidth={1} opacity={0.82} />
                    <path d="M -3 8 L 3 12 M 3 16 L -4 22 M -2 26 L 4 32 M 0 35 L 0 39" stroke="#7F1D1D" strokeWidth={1.8} strokeLinecap="round" />
                  </g>
                  <circle cx={130} cy={-36} r={9} fill="#050309" stroke={pal.moonMid} strokeOpacity={0.5} strokeWidth={1.8} />
                  <path d="M 108 214 L 152 214 L 146 237 L 114 237 Z" fill="#110B16" />
                  <circle cx={123} cy={195} r={2.5} fill="#FF4500" filter={`url(#${uid}glowTiny)`} />
                  <circle cx={130} cy={191} r={2.8} fill="#FF6B00" filter={`url(#${uid}glowTiny)`} />
                  <circle cx={137} cy={196} r={2.4} fill="#FF4500" filter={`url(#${uid}glowTiny)`} />
                  <path
                    d="M 130 188 C 115 152, 148 118, 126 78 C 108 42, 145 12, 122 -35 C 108 -68, 134 -102, 118 -140"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth={5}
                    strokeLinecap="round"
                    opacity={0.28}
                    filter={`url(#${uid}blurSmoke)`}
                  />
                  <HangingLantern x={12} y={76} scale={0.95} id={`${uid}lanR1`} />
                  <HangingLantern x={248} y={76} scale={0.95} id={`${uid}lanR2`} />
                </g>
              )}

              <HangingLantern x={wide ? 310 : 210} y={wide ? 268 : 548} scale={wide ? 0.85 : 0.78} id={`${uid}lanL1`} />

              {/* Long-Haired Apparition Dissolving Into Mist */}
              <g transform={`translate(${wide ? 295 : 185} ${horizonY - 115})`}>
                <ellipse cx={0} cy={15} rx={105} ry={165} fill={`url(#${uid}ghostAura)`} />
                <path
                  d="M 0 -104 C -18 -104, -27 -88, -26 -68 C -25 -56, -18 -50, -14 -46 C -32 -40, -42 -20, -45 14 C -47 36, -54 54, -62 72 C -46 72, -36 52, -32 24 C -30 62, -38 112, -48 164 L 46 164 C 36 112, 30 62, 32 24 C 36 52, 46 72, 60 70 C 52 52, 46 34, 44 14 C 42 -20, 32 -40, 14 -46 C 18 -50, 25 -56, 26 -68 C 27 -88, 18 -104, 0 -104 Z"
                  fill={`url(#${uid}ghostFade)`}
                />
                <path d="M -22 -88 C -36 -66, -42 -26, -54 14 M 20 -88 C 34 -64, 40 -26, 48 12" fill="none" stroke="#05030B" strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
                <path d="M -24 -76 C -22 -96, -10 -104, 0 -104 C 10 -104, 22 -96, 24 -76" fill="none" stroke={pal.eyeGlow} strokeWidth={2.0} opacity={0.45} />
                <g filter={`url(#${uid}glowTiny)`}>
                  <ellipse cx={-8.5} cy={-74} rx={3.4} ry={1.8} fill={pal.eyeGlow} opacity={0.94} />
                  <ellipse cx={8.5} cy={-74} rx={3.4} ry={1.8} fill={pal.eyeGlow} opacity={0.94} />
                </g>
              </g>
            </g>
          )}

          {/* Swirling Foreground Ground Mist Layer */}
          <rect x={0} y={horizonY - 105} width={W} height={H - horizonY + 105} fill={`url(#${uid}mistLow)`} opacity={resolvedTheme === "river" ? 0.55 : 1} />
          <g filter={`url(#${uid}blurSoft)`}>
            <ellipse cx={W * 0.18} cy={H - 55} rx={W * 0.3} ry={88} fill={pal.mistA} opacity={0.14} />
            <ellipse cx={W * 0.82} cy={H - 45} rx={W * 0.32} ry={92} fill={pal.mistA} opacity={0.14} />
            <ellipse cx={W * 0.5} cy={H - 20} rx={W * 0.45} ry={72} fill="#040207" opacity={0.78} />
          </g>

          {/* Silhouetted Bamboo / Reeds Framing Bottom Corners */}
          <g stroke="#040308" fill="#040308" opacity={0.92}>
            <path d={`M ${W - 28} ${H} Q ${W - 58} ${H - 210} ${W - 105} ${H - 420}`} strokeWidth={10} fill="none" />
            <path d={`M ${W - 72} ${H} Q ${W - 92} ${H - 170} ${W - 140} ${H - 340}`} strokeWidth={7} fill="none" />
            <path d={`M ${W - 105} ${H - 405} Q ${W - 158} ${H - 400} ${W - 196} ${H - 372} Q ${W - 148} ${H - 382} ${W - 105} ${H - 405} Z`} />
            <path d={`M 32 ${H} Q 50 ${H - 155} 96 ${H - 295}`} strokeWidth={8} fill="none" />
            <path d={`M 74 ${H} Q 102 ${H - 125} 152 ${H - 235}`} strokeWidth={6} fill="none" />
          </g>

          {/* Floating Crimson Embers & Ghostly Will-o'-the-Wisps */}
          <g>
            {particles.map((pt, i) => (
              <g key={`em-${i}`} opacity={pt.op}>
                <circle cx={pt.px} cy={pt.py} r={pt.r * 3.4} fill={pt.hot ? pal.wispA : pal.wispB} opacity={0.22} />
                <circle cx={pt.px} cy={pt.py} r={pt.r} fill={pt.hot ? pal.wispA : "#FFFFFF"} />
              </g>
            ))}
          </g>

          {/* Soft Center Radial Dark Backing for Crisp High-CTR Readability */}
          <ellipse cx={W / 2} cy={wide ? H * 0.48 : H * 0.46} rx={wide ? 670 : 490} ry={wide ? 310 : 355} fill={`url(#${uid}titleBack)`} />

          {/* Cinematic Edge Vignette */}
          <rect x={0} y={0} width={W} height={H} fill={`url(#${uid}vig)`} />

          {/* Traditional Vietnamese Folk-Horror Ornate Inner Border */}
          <rect x={28} y={28} width={W - 56} height={H - 56} fill="none" stroke="#D4AF37" strokeOpacity={0.22} strokeWidth={1.6} />
          <CornerFiligree x={40} y={40} sx={1} sy={1} />
          <CornerFiligree x={W - 40} y={40} sx={-1} sy={1} />
          <CornerFiligree x={40} y={H - 40} sx={1} sy={-1} />
          <CornerFiligree x={W - 40} y={H - 40} sx={-1} sy={-1} />
        </svg>

        {/* Top-Right Brand Watermark Badge: Mây TV */}
        {brand ? (
          <div
            style={{
              position: "absolute",
              top: wide ? 56 : 74,
              right: wide ? 72 : 66,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: wide ? "10px 26px" : "10px 24px",
              borderRadius: 999,
              background: "linear-gradient(135deg, rgba(18, 10, 18, 0.88) 0%, rgba(45, 14, 18, 0.86) 100%)",
              border: "2px solid rgba(229, 193, 88, 0.72)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.8), 0 0 20px rgba(185, 28, 28, 0.35)",
              fontFamily: FONT.sans,
            }}
          >
            <svg width={26} height={22} viewBox="0 0 28 22" style={{flexShrink: 0}}>
              <path
                d="M 7 18 H 21 C 24 18 26 15.8 26 13 C 26 10.4 24 8.4 21.4 8.2 C 20.6 4.6 17.4 2 13.5 2 C 9.4 2 6 5.2 5.7 9.2 C 3.4 9.7 2 11.6 2 13.8 C 2 16.2 4.2 18 7 18 Z"
                fill="#FEF3C7"
                stroke="#D4AF37"
                strokeWidth={1.6}
              />
            </svg>
            <span
              style={{
                color: "#FEF3C7",
                fontSize: wide ? 32 : 34,
                fontWeight: 900,
                letterSpacing: 1.5,
                textShadow: "0 2px 10px rgba(0,0,0,0.95)",
              }}
            >
              {brand}
            </span>
          </div>
        ) : null}

        {/* Layer 3: High-CTR Policy-Safe Horror Poster Typography */}
        <div
          style={{
            position: "absolute",
            left: wide ? 220 : 70,
            width: wide ? W - 440 : W - 140,
            top: wide ? 235 : 590,
            textAlign: "center",
            fontFamily: FONT.sans,
          }}
        >
          {/* Blood-Crimson & Antique-Gold Kicker Banner */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              background: "linear-gradient(90deg, rgba(127,29,29,0.18) 0%, rgba(153,27,27,0.92) 18%, rgba(185,28,28,0.96) 50%, rgba(153,27,27,0.92) 82%, rgba(127,29,29,0.18) 100%)",
              borderTop: "2px solid rgba(229,193,88,0.78)",
              borderBottom: "2px solid rgba(229,193,88,0.78)",
              padding: wide ? "11px 52px" : "10px 38px",
              color: "#FEF3C7",
              fontSize: wide ? 34 : 36,
              fontWeight: 900,
              letterSpacing: wide ? 6 : 4,
              textTransform: "uppercase",
              boxShadow: "0 10px 32px rgba(0,0,0,0.78), 0 0 28px rgba(185,28,28,0.5)",
            }}
          >
            <span style={{color: "#F59E0B", fontSize: 18}}>◆</span>
            <span>{safeKicker}</span>
            <span style={{color: "#F59E0B", fontSize: 18}}>◆</span>
          </div>

          {/* Main Title Line 1 — Crisp Bone Ivory */}
          <div
            style={{
              fontSize: l1Size,
              fontWeight: 900,
              lineHeight: 1.08,
              marginTop: wide ? 38 : 34,
              letterSpacing: -1.5,
              color: "#F8F3E8",
              WebkitTextStroke: "3px rgba(10,5,10,0.85)",
              paintOrder: "stroke fill",
              textShadow: "0 12px 34px rgba(0,0,0,0.96), 0 4px 10px rgba(0,0,0,0.95), 0 0 36px rgba(185,28,28,0.42)",
            }}
          >
            {safeLine1}
          </div>

          {/* Main Title Line 2 — Blazing Ember-Gold to Blood-Red Climax Hook */}
          <div
            style={{
              fontSize: l2Size,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: -2.5,
              marginTop: wide ? 12 : 14,
              backgroundImage: pal.line2Grad,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: `drop-shadow(0 6px 0 rgba(10,3,6,0.95)) drop-shadow(0 16px 32px rgba(0,0,0,0.96)) drop-shadow(0 0 34px ${pal.line2Glow})`,
            }}
          >
            {safeLine2}
          </div>

          {/* Crimson & Gold Horizontal Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              marginTop: wide ? 36 : 42,
              opacity: 0.9,
            }}
          >
            <div style={{width: wide ? 190 : 120, height: 2, background: "linear-gradient(90deg, transparent, #D4AF37)"}} />
            <div style={{width: 10, height: 10, transform: "rotate(45deg)", background: "#DC2626", border: "1.5px solid #FDE68A", boxShadow: "0 0 12px #EF4444"}} />
            <div style={{width: wide ? 190 : 120, height: 2, background: "linear-gradient(270deg, transparent, #D4AF37)"}} />
          </div>
        </div>

        {/* Bottom Haunted Series Tag with Brand */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: wide ? 64 : 140,
            textAlign: "center",
            fontFamily: FONT.sans,
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "8px 30px",
              borderRadius: 999,
              background: "rgba(6, 4, 10, 0.76)",
              border: "1px solid rgba(212, 175, 55, 0.46)",
              color: "#EFE5D2",
              fontSize: wide ? 22 : 24,
              fontWeight: 800,
              letterSpacing: 4.5,
              textShadow: "0 2px 10px rgba(0,0,0,0.9)",
            }}
          >
            {resolvedSeries}
          </span>
        </div>
      </AbsoluteFill>
    </SafeCheck>
  );
};
