/** The sets. Each draws a 1920×1080 empty place; people are drawn on top, standing at DRAWN_FEET. */
import React from "react";
import {BambooFence, BambooGrove, Banana, BASE, Box, Bush, Calendar, Candle, Clock, Door, Flame, Glow, GrassTuft, Ground, HangLamp, Haystack, Hills, House, IncenseBowl, LINE, OilLamp, Palm, Path, Plant, Room, Shirt, Sky, Smoke, Table, Tree, Wardrobe, WaterJar, Window, pick, rnd} from "./kit";
import type {DrawnSpec, SetKind} from "./types";
import {RichHouseInterior, RichHouseYard} from "./richHouse";
import {Battlefield, DaTree, DinhBack, DinhInterior, DinhYard, GaoTree, GateYard, PondNghe} from "./dinhLang";

export type SetProps = {spec: DrawnSpec; frame: number; uid: string; /** Specters standing behind this set's wall (dinhLang.tsx) */ behind?: React.ReactNode};
type SetFC = React.FC<SetProps>;

const lampOn = (s: DrawnSpec) => s.time !== "day";
const dayOf = (s: DrawnSpec) => 1 + Math.floor(rnd(s.seed, "day") * 28);

/**
 * Authentic Vietnamese carved lacquer ancestor altar (Án gian thờ / Sập thờ gỗ gụ chạm khắc son thếp vàng):
 * Upturned scrolled altar cornice, gilded fretwork neck frieze, scalloped carved apron (yếm dạ cá) with central gilded
 * lotus-scroll medallion & corner filigree, stout carved cabriole legs (chân quỳ), lower offering shelf, dignified stepped
 * portrait frame standing on a carved pedestal, Bát Tràng incense bowl(s), 3 water cups on tray (kỷ chén), oil lamp,
 * brass candlesticks, ceramic chrysanthemum vase & footed fruit platter (đĩa bồng ngũ quả).
 */
export const Altar: React.FC<{x: number; w?: number; frame: number; uid: string; bowls?: number; portraits?: number}> = ({x, w = 560, frame, uid, bowls = 1, portraits = 1}) => {
  const cx = x + w / 2;
  const topY = BASE - 252;
  const frameXs = portraits >= 2 ? [cx - 78, cx + 78] : [cx];
  const gold = "#e3bc5b";
  const goldDeep = "#b88a30";
  const woodTop = "#8c3023";
  const woodMid = "#6b2118";
  const woodDark = "#491610";
  const apronW = w - 84;
  const apronX = x + 42;
  const medW = Math.min(200, Math.max(120, apronW * 0.42));

  return (
    <g>
      {/* Soft warm sacred glow radiating behind altar */}
      <Glow id={`${uid}aglow`} x={cx} y={topY - 60} r={w * 0.62} color="#ffbc5c" opacity={0.22} />

      {/* Dignified carved wooden ancestor portrait stand(s) resting directly on the altar rear (NO floating brown shelf!) */}
      {frameXs.map((fx, idx) => (
        <g key={idx}>
          {/* Carved wooden pedestal base (bệ đặt di ảnh) */}
          <path d={`M ${fx - 64} ${topY} L ${fx - 54} ${topY - 18} H ${fx + 54} L ${fx + 64} ${topY} Z`} fill={woodDark} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
          <line x1={fx - 48} y1={topY - 9} x2={fx + 48} y2={topY - 9} stroke={goldDeep} strokeWidth={2} opacity={0.8} />
          {/* Ornate stepped mahogany & gold-bevel frame */}
          <Box x={fx - 58} y={topY - 178} w={116} h={160} fill={woodDark} r={5} sw={3.4} />
          <rect x={fx - 50} y={topY - 170} width={100} height={144} rx={3} fill="none" stroke={gold} strokeWidth={3} />
          <Box x={fx - 43} y={topY - 163} w={86} h={130} fill="#ddd3bc" r={2} sw={2} />
          {/* Aged sepia oval mat & respectful ancestor silhouette */}
          <ellipse cx={fx} cy={topY - 98} rx={34} ry={52} fill="#c6b99d" stroke="#9e8f72" strokeWidth={1.6} />
          {/* Traditional Vietnamese áo dài / khăn đóng dignified elder silhouette */}
          <path d={`M ${fx - 26} ${topY - 54} C ${fx - 24} ${topY - 82} ${fx - 12} ${topY - 88} ${fx} ${topY - 88} C ${fx + 12} ${topY - 88} ${fx + 24} ${topY - 82} ${fx + 26} ${topY - 54} Q ${fx} ${topY - 46} ${fx - 26} ${topY - 54} Z`} fill="#6f6556" />
          <path d={`M ${fx - 8} ${topY - 86} Q ${fx} ${topY - 81} ${fx + 8} ${topY - 86}`} fill="none" stroke="#a69a84" strokeWidth={2} />
          <circle cx={fx} cy={topY - 110} r={17} fill="#7c7262" />
          <path d={`M ${fx - 17} ${topY - 115} Q ${fx} ${topY - 134} ${fx + 17} ${topY - 115} Q ${fx} ${topY - 120} ${fx - 17} ${topY - 115} Z`} fill="#4f473c" />
          {/* Corner brass frame ornaments */}
          {[[-52, -172], [44, -172], [-52, -32], [44, -32]].map(([ox, oy], ci) => (
            <rect key={ci} x={fx + ox} y={topY + oy} width={8} height={8} rx={1.5} fill={gold} stroke={LINE} strokeWidth={1.2} />
          ))}
        </g>
      ))}

      {/* Ground contact shadow under altar */}
      <ellipse cx={cx} cy={BASE + 4} rx={w * 0.52} ry={12} fill="#0e0705" opacity={0.38} />

      {/* Lower recessed altar storage / ritual offering shelf (Sàn dưới bàn thờ) */}
      <Box x={x + 48} y={BASE - 44} w={w - 96} h={16} fill={woodDark} r={3} sw={3} />
      <line x1={x + 56} y1={BASE - 36} x2={x + w - 56} y2={BASE - 36} stroke={goldDeep} strokeWidth={2} opacity={0.55} />

      {/* Recessed dark back shadow beneath scalloped apron */}
      <rect x={x + 44} y={topY + 46} width={w - 88} height={116} fill="#260c09" opacity={0.45} />

      {/* Stout carved cabriole legs (Chân quỳ chạm khắc đầu lân & đế sen) */}
      {[x + 16, x + w - 58].map((lx, li) => (
        <g key={li}>
          {/* Upper carved knee shoulder */}
          <path
            d={`M ${lx} ${topY + 34} H ${lx + 42} V ${topY + 96} C ${lx + 42} ${topY + 124} ${lx + 36} ${BASE - 36} ${lx + 34} ${BASE - 14} L ${lx + 40} ${BASE} H ${lx + 2} L ${lx + 8} ${BASE - 14} C ${lx + 6} ${BASE - 36} ${lx} ${topY + 124} ${lx} ${topY + 96} Z`}
            fill={woodMid}
            stroke={LINE}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          {/* Carved knee scroll & gilded vertical flute */}
          <rect x={lx + 8} y={topY + 46} width={26} height={42} rx={4} fill={woodDark} stroke={goldDeep} strokeWidth={2} />
          <path d={`M ${lx + 14} ${topY + 56} Q ${lx + 21} ${topY + 67} ${lx + 14} ${topY + 78} M ${lx + 28} ${topY + 56} Q ${lx + 21} ${topY + 67} ${lx + 28} ${topY + 78}`} fill="none" stroke={gold} strokeWidth={2} strokeLinecap="round" />
          <line x1={lx + 21} y1={topY + 98} x2={lx + 21} y2={BASE - 22} stroke={woodDark} strokeWidth={4} strokeLinecap="round" />
          <line x1={lx + 10} y1={BASE - 12} x2={lx + 32} y2={BASE - 12} stroke={goldDeep} strokeWidth={2.4} />
        </g>
      ))}

      {/* Carved scalloped front apron (Yếm bàn thờ dạ cá chạm hoa sen & hồi văn thếp vàng) */}
      <path
        d={`M ${apronX} ${topY + 44} H ${apronX + apronW} V ${topY + 132} C ${apronX + apronW - 34} ${topY + 132} ${apronX + apronW - 44} ${topY + 114} ${cx + medW * 0.56} ${topY + 118} C ${cx + medW * 0.34} ${topY + 122} ${cx + 30} ${topY + 142} ${cx} ${topY + 146} C ${cx - 30} ${topY + 142} ${cx - medW * 0.34} ${topY + 122} ${cx - medW * 0.56} ${topY + 118} C ${apronX + 44} ${topY + 114} ${apronX + 34} ${topY + 132} ${apronX} ${topY + 132} Z`}
        fill={woodMid}
        stroke={LINE}
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      {/* Gilded inner border following the apron contour */}
      <path
        d={`M ${apronX + 12} ${topY + 54} H ${apronX + apronW - 12} V ${topY + 118} C ${apronX + apronW - 44} ${topY + 118} ${cx + medW * 0.52} ${topY + 106} ${cx} ${topY + 132} C ${cx - medW * 0.52} ${topY + 106} ${apronX + 44} ${topY + 118} ${apronX + 12} ${topY + 118} Z`}
        fill={woodDark}
        stroke={goldDeep}
        strokeWidth={2.2}
      />

      {/* Central gilded lotus & scroll medallion (Chạm hoa sen & cuốn thư thếp vàng) */}
      <g transform={`translate(${cx} ${topY + 90})`}>
        {/* Gilded circular longevity / lotus halo */}
        <circle cx={0} cy={-2} r={24} fill="#571b14" stroke={gold} strokeWidth={2.8} />
        <circle cx={0} cy={-2} r={17} fill="none" stroke={goldDeep} strokeWidth={1.6} />
        {/* Stylized gilded lotus petals inside center medallion */}
        <path d="M 0 -15 Q 7 -4 0 10 Q -7 -4 0 -15 Z" fill={gold} opacity={0.9} />
        <path d="M -2 8 C -12 4 -15 -5 -10 -11 C -6 -6 -4 1 -2 8 Z" fill={gold} opacity={0.78} />
        <path d="M 2 8 C 12 4 15 -5 10 -11 C 6 -6 4 1 2 8 Z" fill={gold} opacity={0.78} />
        {/* Symmetrical gilded dragon-cloud scroll wings extending left & right */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`scale(${sd} 1)`}>
            <path d={`M 26 -4 C 42 -16 62 -16 74 -4 C 82 4 74 14 62 12 C 52 10 50 0 58 -2`} fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round" />
            <path d={`M 30 8 C 46 16 68 18 86 6 C 98 -2 108 0 112 8`} fill="none" stroke={goldDeep} strokeWidth={2.4} strokeLinecap="round" />
            <circle cx={44} cy={-6} r={2.6} fill={gold} />
          </g>
        ))}
      </g>

      {/* Corner carved gilded fretwork brackets (Hồi văn chữ Công 2 góc yếm) */}
      {[apronX + 20, apronX + apronW - 44].map((bx, bi) => (
        <g key={bi} stroke={gold} strokeWidth={2.2} fill="none" opacity={0.85}>
          <path d={`M ${bx} ${topY + 62} H ${bx + 24} V ${topY + 86} H ${bx + 8} V ${topY + 72} H ${bx + 16}`} />
        </g>
      ))}

      {/* Tiered neck frieze (Cổ bàn thờ hồi văn thếp vàng) */}
      <Box x={x + 12} y={topY + 24} w={w - 24} h={22} fill={woodDark} r={2} sw={3.2} />
      {/* Gilded fretwork dashes along neck frieze */}
      {Array.from({length: Math.max(4, Math.floor((w - 80) / 56))}, (_, i) => {
        const count = Math.max(4, Math.floor((w - 80) / 56));
        const span = w - 90;
        const fx = x + 45 + (i * span) / Math.max(1, count - 1);
        return (
          <g key={i} stroke={gold} strokeWidth={2} fill="none" opacity={0.82}>
            <rect x={fx - 14} y={topY + 30} width={28} height={10} rx={2} />
            <line x1={fx - 7} y1={topY + 35} x2={fx + 7} y2={topY + 35} />
          </g>
        );
      })}

      {/* Stepped upturned lacquered altar top with curved scrolled ends (Mặt án gian tai cuốn thư) */}
      <path
        d={`M ${x - 24} ${topY - 8} C ${x - 26} ${topY + 10} ${x - 16} ${topY + 26} ${x + 4} ${topY + 26} H ${x + w - 4} C ${x + w + 16} ${topY + 26} ${x + w + 26} ${topY + 10} ${x + w + 24} ${topY - 8} Q ${x + w + 14} ${topY - 14} ${x + w + 6} ${topY} H ${x - 6} Q ${x - 14} ${topY - 14} ${x - 24} ${topY - 8} Z`}
        fill={woodTop}
        stroke={LINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      {/* Highlight bevel & gold trim along front cornice */}
      <line x1={x - 6} y1={topY + 7} x2={x + w + 6} y2={topY + 7} stroke="#b54938" strokeWidth={3} opacity={0.7} />
      <line x1={x + 4} y1={topY + 19} x2={x + w - 4} y2={topY + 19} stroke={gold} strokeWidth={2.2} opacity={0.78} />

      {/* Flanking brass candlesticks (Chân đèn đồng) */}
      <Candle x={x + 42} y={topY} frame={frame} id={`${uid}c1`} s={0.92} />
      <Candle x={x + w - 42} y={topY} frame={frame} id={`${uid}c2`} s={0.92} />

      {/* Traditional kerosene oil lamp (Đèn dầu thờ) on left flank */}
      {w >= 460 && <OilLamp x={x + 104} y={topY} frame={frame} id={`${uid}ol`} s={0.78} />}

      {/* Bát Tràng ceramic flower vase with golden chrysanthemums on right flank */}
      {w >= 460 && (
        <g transform={`translate(${x + w - 104} ${topY})`}>
          <path d="M -14 0 L -11 -8 C -20 -20 -18 -40 -9 -48 L -12 -64 H 12 L 9 -48 C 18 -40 20 -20 11 -8 L 14 0 Z" fill="#efeae0" stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M -14 -28 Q 0 -23 14 -28" fill="none" stroke="#2f5791" strokeWidth={2.2} />
          <path d="M -3 -64 L -12 -92 M 0 -64 L 2 -98 M 4 -64 L 14 -88" stroke="#3c6e3b" strokeWidth={3} strokeLinecap="round" />
          {[[-13, -94], [2, -100], [14, -90]].map(([fx, fy], fi) => (
            <g key={fi}>
              <circle cx={fx} cy={fy} r={8} fill="#eab308" stroke={LINE} strokeWidth={1.8} />
              <circle cx={fx} cy={fy} r={3} fill="#b45309" />
            </g>
          ))}
        </g>
      )}

      {/* Bát Tràng incense bowl(s): traditional 3-bowl cluster (larger center bowl + smaller side bowls) */}
      {bowls === 3 ? (
        <>
          <IncenseBowl x={cx - 106} y={topY} frame={frame} s={0.72} />
          <IncenseBowl x={cx} y={topY} frame={frame} s={0.88} />
          <IncenseBowl x={cx + 106} y={topY} frame={frame} s={0.72} />
        </>
      ) : (
        Array.from({length: bowls}, (_, i) => {
          const gap = bowls > 1 ? Math.min(92, (w - 300) / (bowls - 1)) : 0;
          const startX = cx - ((bowls - 1) * gap) / 2;
          return <IncenseBowl key={i} x={startX + i * gap} y={topY} frame={frame} s={bowls > 4 ? 0.62 : 0.9} />;
        })
      )}

      {/* Wooden pedestal tray with 3 ceramic water offering cups (Kỷ 3 chén nước thờ) */}
      <g transform={`translate(${cx} ${topY})`}>
        <rect x={-32} y={-5} width={64} height={5} rx={2} fill={woodDark} stroke={LINE} strokeWidth={1.8} />
        {[-20, 0, 20].map((dx) => (
          <path key={dx} d={`M ${dx - 5.5} -15 L ${dx - 4} -5 H ${dx + 4} L ${dx + 5.5} -15 Z`} fill="#f4f0e4" stroke={LINE} strokeWidth={1.8} />
        ))}
      </g>

      {/* Footed fruit offering platter (Đĩa bồng ngũ quả: nải chuối xanh, bưởi vàng, quýt cam) */}
      {bowls === 1 && w >= 460 && (
        <g transform={`translate(${x + 178} ${topY})`}>
          <path d="M -16 0 L -10 -12 H 10 L 16 0 Z" fill={woodDark} stroke={LINE} strokeWidth={2.2} />
          <ellipse cx={0} cy={-14} rx={36} ry={6.5} fill={woodTop} stroke={LINE} strokeWidth={2.4} />
          <path d="M -28 -16 Q -18 -34 -4 -20 Q 10 -34 26 -16" fill="none" stroke="#598c37" strokeWidth={6} strokeLinecap="round" />
          <circle cx={-15} cy={-24} r={11.5} fill="#76a342" stroke={LINE} strokeWidth={2.2} />
          <circle cx={14} cy={-24} r={11} fill="#e69d2e" stroke={LINE} strokeWidth={2.2} />
          <circle cx={0} cy={-36} r={12.5} fill="#eab308" stroke={LINE} strokeWidth={2.2} />
          <path d="M -2 -48 Q 4 -54 9 -49" fill="none" stroke="#3f6e34" strokeWidth={2.2} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const MainRoom: SetFC = ({spec, frame, uid}) => {
  const modern = spec.era === "nay";
  const [wall, low] = pick(spec.seed, "wall", modern ? [["#c9bd9a", "#2f5d5c"], ["#d4c7ad", "#5a6b7d"], ["#cdbfa5", "#7d4b43"]] : [["#bda982", "#4f6a52"], ["#b59d78", "#6a4a38"], ["#c2ae86", "#476b6b"]]);
  const flip = rnd(spec.seed, "flip") > 0.5;
  return (
    <g>
      <Room wall={wall} low={low} floor="#7c5d49" tiles />
      <Window x={flip ? 150 : 1540} y={180} time={spec.time} frame={frame} curtain="#e4dccb" />
      <Clock x={flip ? 1330 : 590} y={200} frame={frame} />
      <Calendar x={flip ? 560 : 1360} y={220} day={dayOf(spec)} />
      {/* sofa (modern) or long wooden bench */}
      <g transform={`translate(${flip ? 1330 : 130} 0)`}>
        {modern ? (
          <g>
            <Box x={0} y={BASE - 230} w={420} h={140} fill="#7d5560" r={22} />
            <Box x={-34} y={BASE - 150} w={64} h={140} fill="#6b4650" r={18} />
            <Box x={390} y={BASE - 150} w={64} h={140} fill="#6b4650" r={18} />
            <Box x={18} y={BASE - 108} w={384} h={90} fill="#8d626d" r={14} />
            <Box x={290} y={BASE - 178} w={86} h={66} fill="#cfa85c" r={12} />
          </g>
        ) : (
          <g>
            <Box x={0} y={BASE - 250} w={440} h={26} fill="#6e4a30" />
            {[20, 110, 200, 290, 380].map((dx) => <Box key={dx} x={dx} y={BASE - 226} w={26} h={110} fill="#7a5436" />)}
            <Box x={-14} y={BASE - 116} w={468} h={34} fill="#8a603e" />
            {[6, 408].map((dx) => <Box key={dx} x={dx} y={BASE - 82} w={26} h={88} fill="#6e4a30" />)}
          </g>
        )}
      </g>
      {modern ? (
        <g transform={`translate(${flip ? 180 : 1180} 0)`}>
          <Box x={0} y={BASE - 560} w={290} h={560} fill="#6d4a33" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <Box x={14} y={BASE - 540 + r * 134} w={262} h={110} fill="#3d2a20" sw={3} />
              {Array.from({length: 9}, (_, i) => <Box key={i} x={22 + i * 27} y={BASE - 530 + r * 134 + rnd(spec.seed, `bk${r}${i}`) * 26} w={20} h={96 - rnd(spec.seed, `bk${r}${i}`) * 26} fill={pick(spec.seed, `bc${r}${i}`, ["#b4563f", "#4e7a8c", "#c9a14a", "#648a52", "#d8cdb4"])} sw={2} r={2} />)}
            </g>
          ))}
        </g>
      ) : (
        <Wardrobe x={flip ? 230 : 1210} />
      )}
      <Table x={flip ? 620 : 640} w={250} h={96} />
      <Plant x={flip ? 1840 : 1790} />
      <HangLamp x={960} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const OldRoom: SetFC = ({spec, frame, uid}) => {
  const flip = rnd(spec.seed, "flip") > 0.5;
  return (
    <g>
      <Room wall={pick(spec.seed, "w", ["#6f5439", "#665040", "#755a3c"])} floor="#80664c" planks />
      <Window x={flip ? 230 : 1450} y={230} w={220} h={240} time={spec.time} frame={frame} />
      <Shirt x={flip ? 1560 : 380} y={170} s={1.1} />
      <Path d={`M ${flip ? 1270 : 640} 190 l 66 52 h -132 Z`} fill="#d9bd7a" />
      <Clock x={flip ? 680 : 1240} y={220} r={38} frame={frame} />
      <Wardrobe x={flip ? 1580 : 90} w={230} h={500} fill="#5c3a26" />
      <g transform={`translate(${flip ? 140 : 1260} 0)`}>
        <Box x={0} y={BASE - 128} w={470} h={30} fill="#9a744c" />
        {[16, 436].map((dx) => <Box key={dx} x={dx} y={BASE - 98} w={22} h={104} fill="#79583a" />)}
        <Path d={`M 60 ${BASE - 128} q 10 -46 46 -46 q 38 0 46 46 Z`} fill="#d8d0bd" />
      </g>
      <Box x={flip ? 780 : 760} y={BASE - 70} w={70} h={76} fill="#7d8b64" r={22} />
      <HangLamp x={flip ? 1060 : 860} y={130} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

/**
 * Authentic Ancient Vietnamese Ancestral Hall & Altar (Bàn thờ cổ ngày xưa / Gian giữa nhà gỗ lim 3 gian / Từ đường):
 * Zero modern objects (no clock, no calendar, no electric bulb, no modern photo).
 * Features aged dark ironwood columns on carved blue-stone plinths (chân tảng đá xanh), timber crossbeams,
 * carved gilded hanging filigree canopy (cửa võng), blackened-cinnabar Hoành phi + curved pillar couplets (câu đối lòng máng),
 * hanging hexagonal carved wooden lanterns, 2-tiered (nhị cấp) weathered ironwood Sập thờ + lower offering table (bàn cơm cúng),
 * carved gilded wooden shrine & spirit tablet (Khám thờ & Bài vị), patinated antique bronze tripod censer (Đỉnh đồng nắp nghê),
 * pair of bronze cranes standing on tortoises (Đôi Hạc đồng cưỡi rùa), antique crackle-glaze incense bowl with curled ash (tàn hương cong),
 * brass dish oil lamps (đèn dầu đĩa đồng cổ), antique candlesticks, lacquer fruit platter, worn terracotta brick floor & sedge kneeling mat.
 */
const AncientAltarRoom: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const cx = 960;
  const topY = BASE - 246; // 580 — front tier of the 2-tiered ancient altar
  const rearY = topY - 38; // 542 — elevated rear tier (cấp hậu) holding Khám thờ, Bài vị, Đỉnh đồng & Đôi Hạc
  const sway = Math.sin(frame / 42) * 2.2;

  const wallTop = night ? "#231912" : dusk ? "#38251a" : "#4a3626";
  const wallBot = night ? "#18110c" : dusk ? "#281a12" : "#36261a";
  const woodBeam = "#2d1d14";
  const woodCol = "#3a2519";
  const woodColHi = "#523625";
  const altarTop = "#5c2017";
  const altarMid = "#441711";
  const altarDark = "#2b0e0a";
  const gold = "#cfa348";
  const goldDim = "#9c7426";
  const bronze = "#544936";
  const bronzeHi = "#8b7954";
  const bronzeDark = "#332c20";
  const skyOut = night ? "#0e1730" : dusk ? "#b85a32" : "#7cb4d4";

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}awall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
        <linearGradient id={`${uid}abrick`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? "#3d241b" : dusk ? "#5c3424" : "#754430"} />
          <stop offset="100%" stopColor={night ? "#261610" : dusk ? "#3e2217" : "#542f20"} />
        </linearGradient>
        <linearGradient id={`${uid}acol`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#21140d" />
          <stop offset="32%" stopColor={woodColHi} />
          <stop offset="68%" stopColor={woodCol} />
          <stop offset="100%" stopColor="#1c100a" />
        </linearGradient>
      </defs>

      {/* 1. AGED DARK TIMBER PLANK BACK WALL (Vách ván gỗ lim xưa) */}
      <rect x={-20} y={0} width={1960} height={BASE} fill={`url(#${uid}awall)`} />
      {Array.from({length: 20}, (_, i) => (
        <line key={i} x1={i * 100 + 18} y1={110} x2={i * 100 + 18} y2={BASE} stroke="#140c08" strokeWidth={3} opacity={0.55} />
      ))}
      {/* Warm sacred ambient glow behind ancient altar */}
      <Glow id={`${uid}ancglow`} x={cx} y={480} r={540} color="#ffad42" opacity={night ? 0.34 : 0.22} />

      {/* 2. WORN ANCIENT TERRACOTTA BRICK FLOOR (Nền gạch bát cổ 30×30) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={`url(#${uid}abrick)`} />
      <line x1={-20} y1={BASE} x2={1940} y2={BASE} stroke={LINE} strokeWidth={5} />
      <g stroke="#1f120d" strokeWidth={2.2} opacity={0.48}>
        {[854, 888, 928, 976, 1034].map((ry) => (
          <line key={ry} x1={-20} y1={ry} x2={1940} y2={ry} />
        ))}
        {Array.from({length: 23}, (_, i) => (
          <line key={i} x1={cx + (i - 11) * 98} y1={BASE} x2={cx + (i - 11) * 165} y2={1090} />
        ))}
      </g>
      {/* Warm candlelight reflection pool on the worn terracotta bricks */}
      <Glow id={`${uid}aflr`} x={cx} y={910} r={420} color="#ffb347" opacity={night ? 0.2 : 0.12} />

      {/* 3. LEFT & RIGHT WEATHERED WOODEN LATTICE WINDOWS (Cửa sổ song gỗ con tiện xưa) */}
      {[106, 1606].map((wx, wi) => (
        <g key={wi}>
          <Box x={wx} y={248} w={208} h={272} fill="#26170f" r={4} sw={4} />
          <rect x={wx + 16} y={264} width={176} height={240} fill={skyOut} />
          {night && wi === 1 && <circle cx={wx + 132} cy={322} r={22} fill="#ede6cc" opacity={0.88} />}
          {/* Turned traditional wooden balusters (song gỗ con tiện) */}
          {[42, 74, 106, 138, 170].map((dx) => (
            <line key={dx} x1={wx + dx} y1={264} x2={wx + dx} y2={504} stroke="#362115" strokeWidth={8} />
          ))}
          <line x1={wx + 16} y1={384} x2={wx + 192} y2={384} stroke="#362115" strokeWidth={10} />
          {/* Wooden lintel & sill */}
          <Box x={wx - 12} y={236} w={232} h={16} fill="#362115" r={3} sw={3} />
          <Box x={wx - 12} y={518} w={232} h={18} fill="#362115" r={3} sw={3} />
        </g>
      ))}

      {/* 4. EXPOSED ANCIENT TIMBER CEILING RAFTERS & HEAVY CROSSBEAM (Hoành kèo & Xà ngang gỗ lim) */}
      <rect x={0} y={0} width={1920} height={84} fill="#1b120c" />
      {Array.from({length: 15}, (_, i) => (
        <Box key={i} x={i * 136 + 10} y={0} w={28} h={76} fill="#322116" r={2} sw={3} />
      ))}
      <Box x={0} y={74} w={1920} h={42} fill={woodBeam} r={2} sw={4} />
      <line x1={0} y1={95} x2={1920} y2={95} stroke="#4b3222" strokeWidth={3} opacity={0.65} />

      {/* 5. CARVED GILDED HANGING FILIGREE CANOPY (Cửa võng chạm lộng thếp vàng) + HOÀNH PHI CỔ */}
      {/* Ornate ancient blackened-cinnabar Hoành phi plaque centered above altar */}
      <g>
        <Box x={672} y={28} w={576} h={94} fill={altarDark} r={5} sw={3.8} />
        <rect x={684} y={38} width={552} height={74} rx={3} fill="#4d1812" stroke={gold} strokeWidth={3} />
        <rect x={693} y={45} width={534} height={60} rx={2} fill="none" stroke={goldDim} strokeWidth={1.6} />
        {[664, 1244].map((ex) => (
          <rect key={ex} x={ex} y={40} width={12} height={70} rx={4} fill={goldDim} stroke={LINE} strokeWidth={2.4} />
        ))}
        {/* Calligraphic antique-gold glyphs (Đức Lưu Quang) */}
        <g stroke="#e6c36c" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 776 58 H 806 M 780 68 H 802 L 800 80 H 782 Z M 791 54 V 91 M 776 90 Q 791 84 806 91" />
          <path d="M 896 57 H 910 L 904 71 M 915 57 H 929 L 925 73 M 898 77 H 927 L 923 91 H 902 Z M 912 72 V 91" />
          <path d="M 1022 54 V 73 M 1009 61 L 1016 69 M 1035 61 L 1028 69 M 1005 75 H 1039 M 1016 75 Q 1014 88 1006 92 M 1028 75 V 88 Q 1028 92 1038 91" />
          <path d="M 1126 58 H 1152 M 1139 58 V 89 M 1128 72 H 1150 M 1124 89 Q 1139 83 1154 90" />
        </g>
      </g>

      {/* Ornate arched wooden Cửa võng spanning between the two central ironwood columns (x=500..1420) */}
      <g>
        <path
          d="M 500 120 H 1420 V 296 C 1368 292 1352 246 1316 244 C 1272 242 1256 206 1188 206 C 1106 206 1054 176 960 176 C 866 176 814 206 732 206 C 664 206 648 242 604 244 C 568 246 552 292 500 296 Z"
          fill="#4a1912"
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Gilded filigree scrollwork inside Cửa võng */}
        <path
          d="M 512 132 H 1408 V 278 C 1366 274 1350 232 1314 230 C 1272 228 1254 194 1186 194 C 1104 194 1054 164 960 164 C 866 164 816 194 734 194 C 666 194 648 228 606 230 C 570 232 554 274 512 278 Z"
          fill="none"
          stroke={gold}
          strokeWidth={2.8}
        />
        {/* Central carved pearl & symmetrical dragon-cloud curls */}
        <circle cx={cx} cy={146} r={11} fill="#6b2217" stroke={gold} strokeWidth={2.5} />
        <circle cx={cx} cy={146} r={4.5} fill={gold} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${cx} 146) scale(${sd} 1)`} fill="none" stroke={gold} strokeWidth={2.6} strokeLinecap="round">
            <path d="M 18 0 C 44 -14 78 -12 106 4 C 132 18 164 16 192 4" />
            <path d="M 192 4 C 228 -8 266 2 298 22 C 326 40 356 42 384 26" />
            <path d="M 384 26 C 408 42 422 72 428 112" stroke={goldDim} strokeWidth={2.4} />
            <circle cx={72} cy={-2} r={3} fill={gold} />
            <circle cx={246} cy={8} r={3} fill={gold} />
          </g>
        ))}
        {/* Hanging red silk corner tassels beneath Cửa võng drops */}
        {[534, 1386].map((tx) => (
          <g key={tx}>
            <line x1={tx} y1={288} x2={tx} y2={334} stroke={gold} strokeWidth={3} />
            <circle cx={tx} cy={312} r={5} fill={gold} stroke={LINE} strokeWidth={1.6} />
            <path d={`M ${tx - 6} 334 L ${tx} 316 L ${tx + 6} 334 Z`} fill="#9e241d" stroke={LINE} strokeWidth={1.6} />
          </g>
        ))}
      </g>

      {/* 6. MASSIVE AGED IRONWOOD COLUMNS ON CARVED BLUE-STONE PLINTHS (Cột gỗ lim & Chân tảng đá xanh) */}
      {[446, 1406].map((colX, ci) => (
        <g key={ci}>
          {/* Massive ironwood pillar */}
          <rect x={colX} y={114} width={68} height={BASE - 152} fill={`url(#${uid}acol)`} stroke={LINE} strokeWidth={3.8} />
          {/* Carved hexagonal blue-stone plinth base (Chân tảng đá xanh chạm cánh sen) */}
          <path d={`M ${colX - 18} ${BASE} L ${colX - 10} ${BASE - 24} H ${colX + 78} L ${colX + 86} ${BASE} Z`} fill="#5e6569" stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
          <path d={`M ${colX - 8} ${BASE - 24} L ${colX - 2} ${BASE - 40} H ${colX + 70} L ${colX + 76} ${BASE - 24} Z`} fill="#737b80" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
          {/* Curved pillar couplet board mounted directly onto the ironwood column (Câu đối lòng máng ốp cột) */}
          <Box x={colX + 10} y={182} w={48} h={388} fill="#461611" r={10} sw={3} />
          <rect x={colX + 16} y={192} width={36} height={368} rx={6} fill="none" stroke={gold} strokeWidth={2.2} />
          {[0, 1, 2, 3, 4, 5, 6].map((gi) => {
            const gy = 224 + gi * 48;
            const mx = colX + 34;
            const v = (gi + ci * 2) % 4;
            return (
              <g key={gi} stroke="#e6c36c" strokeWidth={2.6} strokeLinecap="round" fill="none">
                {v === 0 && <path d={`M ${mx - 8} ${gy - 7} H ${mx + 8} M ${mx} ${gy - 11} V ${gy + 9} M ${mx - 7} ${gy + 4} Q ${mx} ${gy + 1} ${mx + 8} ${gy + 7}`} />}
                {v === 1 && <path d={`M ${mx - 7} ${gy - 8} H ${mx + 7} L ${mx + 5} ${gy + 2} H ${mx - 5} Z M ${mx} ${gy + 2} V ${gy + 10} M ${mx - 8} ${gy + 10} H ${mx + 8}`} />}
                {v === 2 && <path d={`M ${mx} ${gy - 10} V ${gy + 10} M ${mx - 8} ${gy - 2} H ${mx + 8} M ${mx - 6} ${gy - 7} L ${mx - 2} ${gy - 3} M ${mx + 6} ${gy + 3} L ${mx + 2} ${gy + 8}`} />}
                {v === 3 && <path d={`M ${mx - 7} ${gy - 8} Q ${mx} ${gy - 12} ${mx + 7} ${gy - 6} M ${mx - 8} ${gy} H ${mx + 8} M ${mx - 5} ${gy} Q ${mx - 7} ${gy + 8} ${mx - 9} ${gy + 10} M ${mx + 4} ${gy} V ${gy + 9} H ${mx + 8}`} />}
              </g>
            );
          })}
        </g>
      ))}

      {/* 7. TWO HANGING ANCIENT HEXAGONAL WOODEN LANTERNS (Đèn lồng gỗ chạm cổ — thay cho bóng đèn điện!) */}
      {[296, 1624].map((lx, li) => (
        <g key={li} transform={`rotate(${sway * (li === 0 ? 1 : -1)} ${lx} 114)`}>
          <Glow id={`${uid}hlnt${li}`} x={lx} y={248} r={210} color="#ff9d3b" opacity={night ? 0.42 : 0.22} />
          <line x1={lx} y1={114} x2={lx} y2={182} stroke={goldDim} strokeWidth={4} />
          {/* Curved hexagonal wooden canopy top */}
          <path d={`M ${lx - 52} 200 Q ${lx} 174 ${lx + 52} 200 L ${lx + 42} 206 H ${lx - 42} Z`} fill="#4a1912" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
          {/* Warm oiled-silk glowing lantern body */}
          <path d={`M ${lx - 40} 206 H ${lx + 40} L ${lx + 32} 288 H ${lx - 32} Z`} fill="#e8b25a" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${lx - 20} 206 L ${lx - 16} 288 M ${lx + 20} 206 L ${lx + 16} 288`} stroke="#4a1912" strokeWidth={3.2} />
          <Flame x={lx} y={266} s={0.48} frame={frame} phase={li * 2.4} />
          {/* Bottom wooden base & crimson silk tassel */}
          <path d={`M ${lx - 38} 288 H ${lx + 38} L ${lx + 26} 298 H ${lx - 26} Z`} fill="#4a1912" stroke={LINE} strokeWidth={2.8} />
          <line x1={lx} y1={298} x2={lx} y2={352} stroke="#a6241d" strokeWidth={5} strokeLinecap="round" />
          <circle cx={lx} cy={314} r={5.5} fill={gold} stroke={LINE} strokeWidth={1.6} />
        </g>
      ))}

      {/* 8. TWO-TIERED ANCIENT ALTAR REAR OFFERINGS (CẤP HẬU — Khám thờ & Bài vị, Đỉnh đồng nắp nghê, Đôi Hạc đồng cưỡi rùa) */}
      {/* Elevated wooden rear tier plinth (Cấp hậu bàn thờ) */}
      <Box x={720} y={rearY} w={480} h={38} fill={altarDark} r={3} sw={3.2} />
      <line x1={734} y1={rearY + 12} x2={1186} y2={rearY + 12} stroke={goldDim} strokeWidth={2} opacity={0.75} />

      {/* A. CARVED GILDED WOODEN ANCESTRAL SHRINE & SPIRIT TABLET (Khám thờ & Bài vị gỗ sơn son thếp vàng — KHÔNG ảnh chụp hiện đại!) */}
      <g transform={`translate(${cx} ${rearY})`}>
        {/* Stepped lotus pedestal */}
        <path d="M -78 0 L -68 -18 H 68 L 78 0 Z" fill={altarMid} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <line x1={-60} y1={-9} x2={60} y2={-9} stroke={gold} strokeWidth={2.2} />
        {/* Carved shrine back panel & flanking gilded dragon pillars */}
        <Box x={-64} y={-174} w={128} h={156} fill={altarDark} r={4} sw={3.4} />
        <rect x={-56} y={-166} width={112} height={140} rx={2} fill="#3d140f" stroke={goldDim} strokeWidth={2.2} />
        {[-52, 42].map((px0) => (
          <rect key={px0} x={px0} y={-166} width={10} height={140} rx={2} fill={goldDim} stroke={LINE} strokeWidth={1.8} />
        ))}
        {/* Curved curved-eave miniature wooden shrine roof (Mái khám uốn đao cong cổ) */}
        <path d="M -88 -170 Q -52 -176 -38 -196 H 38 Q 52 -176 88 -170 L 76 -160 H -76 Z" fill={altarTop} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
        <path d="M -68 -192 Q -36 -202 -20 -216 H 20 Q 36 -202 68 -192 L 58 -184 H -58 Z" fill={altarMid} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <circle cx={0} cy={-222} r={7.5} fill={gold} stroke={LINE} strokeWidth={2} />
        {/* Solemn crimson-lacquered vertical Ancestor Spirit Tablet (Bài vị gỗ sơn son thếp vàng) */}
        <path d="M -26 -24 L -26 -142 Q 0 -158 26 -142 L 26 -24 Z" fill="#6b1d15" stroke={gold} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M -18 -34 V -134 Q 0 -144 18 -134 V -34 Z" fill="none" stroke={goldDim} strokeWidth={1.5} />
        {/* Vertical antique-gold calligraphy strokes on Spirit Tablet (Tổ Tiên Chi Vị) */}
        <g stroke="#f0d178" strokeWidth={2.4} strokeLinecap="round" fill="none">
          <path d="M -6 -124 H 6 M 0 -128 V -114 M -7 -114 H 7" />
          <path d="M -6 -102 H 6 M -5 -96 H 5 V -88 H -5 Z M 0 -106 V -86" />
          <path d="M -7 -76 H 7 M 0 -76 V -64 M -6 -66 Q 0 -62 6 -66" />
          <path d="M -6 -52 H 6 M 0 -55 V -42 M -7 -42 H 7" />
        </g>
      </g>

      {/* B. PAIR OF ANTIQUE BRONZE CRANES STANDING ON TORTOISES (Đôi Hạc đồng cưỡi rùa chầu hai bên đỉnh đồng!) */}
      {[-124, 124].map((dx, hi) => (
        <g key={hi} transform={`translate(${cx + dx} ${rearY}) scale(${dx < 0 ? 1 : -1} 1)`}>
          {/* Bronze tortoise base (Rùa đồng) */}
          <path d="M -28 0 C -26 -16 -12 -22 4 -22 C 18 -22 28 -14 30 0 Z" fill={bronzeDark} stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M -18 -12 Q 2 -18 20 -12" fill="none" stroke={bronzeHi} strokeWidth={2} opacity={0.7} />
          <circle cx={32} cy={-7} r={5} fill={bronze} stroke={LINE} strokeWidth={2} />
          {/* Slender bronze crane legs */}
          <path d="M -4 -20 L -6 -62 M 6 -20 L 4 -62" stroke={bronze} strokeWidth={3.4} strokeLinecap="round" />
          {/* Sculpted bronze crane body & wing */}
          <path d="M -24 -68 C -20 -88 4 -90 20 -78 C 24 -68 14 -58 -6 -58 C -18 -58 -24 -62 -24 -68 Z" fill={bronze} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M -14 -74 Q 2 -80 12 -68 Q 0 -64 -16 -68" fill="none" stroke={bronzeHi} strokeWidth={2} />
          {/* Graceful S-curved crane neck & head facing inward toward center */}
          <path d="M 14 -76 C 24 -94 14 -116 24 -126" fill="none" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
          <path d="M 14 -76 C 24 -94 14 -116 24 -126" fill="none" stroke={bronze} strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={26} cy={-128} r={6.5} fill={bronze} stroke={LINE} strokeWidth={2.2} />
          {/* Beak holding tiny bronze lotus flower stem */}
          <path d="M 32 -128 L 46 -124 L 32 -124 Z" fill={bronzeHi} stroke={LINE} strokeWidth={1.8} />
          <path d="M 42 -126 Q 48 -140 44 -152" fill="none" stroke={goldDim} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M 44 -158 Q 49 -152 44 -146 Q 39 -152 44 -158 Z" fill={gold} stroke={LINE} strokeWidth={1.4} />
        </g>
      ))}

      {/* C. ANTIQUE PATINATED BRONZE TRIPOD CENSER (Đỉnh đồng cổ nắp nghê) */}
      <g transform={`translate(${cx} ${rearY})`}>
        {/* Fragrant smoke rising gently from the pierced censer lid */}
        <Smoke x={-10} y={-92} frame={frame} h={84} phase={0.4} sw={2.2} />
        <Smoke x={10} y={-92} frame={frame} h={78} phase={2.1} sw={2} />
        {/* 3 curved bronze tripod legs */}
        <path d="M -24 -24 L -32 0 M 0 -22 V 0 M 24 -24 L 32 0" stroke={bronzeDark} strokeWidth={7} strokeLinecap="round" />
        <path d="M -24 -24 L -32 0 M 0 -22 V 0 M 24 -24 L 32 0" stroke={bronze} strokeWidth={3.5} strokeLinecap="round" />
        {/* Twin arched dragon-cloud ears (Tai mây đỉnh đồng) */}
        <path d="M -32 -44 C -48 -52 -48 -72 -32 -70 C -26 -68 -26 -58 -30 -56" fill="none" stroke={bronze} strokeWidth={6} strokeLinecap="round" />
        <path d="M 32 -44 C 48 -52 48 -72 32 -70 C 26 -68 26 -58 30 -56" fill="none" stroke={bronze} strokeWidth={6} strokeLinecap="round" />
        {/* Bulbous patinated bronze censer belly */}
        <path d="M -34 -56 C -42 -36 -28 -18 0 -18 C 28 -18 42 -36 34 -56 Z" fill={bronze} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -32 -44 Q 0 -38 32 -44" fill="none" stroke={bronzeHi} strokeWidth={2.8} />
        <path d="M -24 -32 Q 0 -26 24 -32" fill="none" stroke={bronzeDark} strokeWidth={2.4} />
        {/* Pierced dome lid & miniature seated bronze Nghê lion finial */}
        <path d="M -32 -56 C -30 -78 -14 -86 0 -86 C 14 -86 30 -78 32 -56 Z" fill={bronzeDark} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M -18 -68 H 18" stroke={bronzeHi} strokeWidth={2.2} strokeDasharray="4 4" />
        <circle cx={0} cy={-94} r={8.5} fill={bronze} stroke={LINE} strokeWidth={2.4} />
        <circle cx={0} cy={-103} r={5.5} fill={bronzeHi} stroke={LINE} strokeWidth={2} />
      </g>

      {/* 9. MAIN ANCIENT WEATHERED IRONWOOD ALTAR TABLE (SẬP THỜ / HƯƠNG ÁN GỖ LIM CỔ, x=556..1364) */}
      <g>
        <ellipse cx={cx} cy={BASE + 5} rx={425} ry={14} fill="#0c0604" opacity={0.44} />
        {/* Recessed dark underside */}
        <rect x={600} y={topY + 46} width={720} height={140} fill="#170705" opacity={0.55} />

        {/* Stout antique carved cabriole legs (Chân quỳ chạm lân gỗ lim đen) */}
        {[572, 1300].map((lx, li) => (
          <g key={li}>
            <path
              d={`M ${lx} ${topY + 34} H ${lx + 48} V ${topY + 102} C ${lx + 48} ${topY + 132} ${lx + 40} ${BASE - 36} ${lx + 38} ${BASE - 14} L ${lx + 46} ${BASE} H ${lx + 2} L ${lx + 10} ${BASE - 14} C ${lx + 8} ${BASE - 36} ${lx} ${topY + 132} ${lx} ${topY + 102} Z`}
              fill={altarMid}
              stroke={LINE}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            <rect x={lx + 9} y={topY + 48} width={30} height={46} rx={4} fill={altarDark} stroke={goldDim} strokeWidth={2} />
            <path d={`M ${lx + 16} ${topY + 58} Q ${lx + 24} ${topY + 71} ${lx + 16} ${topY + 84} M ${lx + 32} ${topY + 58} Q ${lx + 24} ${topY + 71} ${lx + 32} ${topY + 84}`} fill="none" stroke={gold} strokeWidth={2} strokeLinecap="round" />
            <line x1={lx + 12} y1={BASE - 12} x2={lx + 36} y2={BASE - 12} stroke={goldDim} strokeWidth={2.5} />
          </g>
        ))}

        {/* Deep carved scalloped front apron (Yếm sập thờ cổ dạ cá chạm rồng mây & chữ Thọ thếp vàng) */}
        <path
          d={`M 618 ${topY + 44} H 1302 V ${topY + 138} C 1256 ${topY + 138} 1244 ${topY + 116} 1140 ${topY + 120} C 1068 ${topY + 123} 1002 ${topY + 148} 960 ${topY + 154} C 918 ${topY + 148} 852 ${topY + 123} 780 ${topY + 120} C 676 ${topY + 116} 664 ${topY + 138} 618 ${topY + 138} Z`}
          fill={altarMid}
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path
          d={`M 632 ${topY + 54} H 1288 V ${topY + 124} C 1246 ${topY + 124} 1126 ${topY + 108} 960 ${topY + 140} C 794 ${topY + 108} 674 ${topY + 124} 632 ${topY + 124} Z`}
          fill={altarDark}
          stroke={goldDim}
          strokeWidth={2.2}
        />
        {/* Central antique gilded longevity & cloud medallion */}
        <g transform={`translate(${cx} ${topY + 94})`}>
          <circle cx={0} cy={-2} r={26} fill="#3a120d" stroke={gold} strokeWidth={2.8} />
          <circle cx={0} cy={-2} r={19} fill="none" stroke={goldDim} strokeWidth={1.6} />
          {/* Stylized antique Chữ Thọ (Longevity) geometric motif */}
          <path d="M -9 -10 H 9 M -7 -4 H 7 M 0 -13 V 9 M -10 2 H 10 M -6 8 H 6" stroke={gold} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`scale(${sd} 1)`} fill="none" strokeLinecap="round">
              <path d="M 30 -4 C 52 -18 82 -18 102 -4 C 114 4 102 16 86 14 C 74 12 72 0 82 -2" stroke={gold} strokeWidth={3} />
              <path d="M 34 10 C 60 20 96 22 128 8 C 154 -4 176 -2 192 10" stroke={goldDim} strokeWidth={2.4} />
              <path d="M 192 10 C 216 18 242 12 256 -4" stroke={gold} strokeWidth={2.2} />
            </g>
          ))}
        </g>

        {/* Tiered antique fretwork neck frieze */}
        <Box x={568} y={topY + 24} w={784} h={22} fill={altarDark} r={2} sw={3.2} />
        {Array.from({length: 11}, (_, i) => {
          const fx = 610 + i * 70;
          return (
            <g key={i} stroke={gold} strokeWidth={1.8} fill="none" opacity={0.75}>
              <rect x={fx - 15} y={topY + 30} width={30} height={10} rx={1.5} />
              <line x1={fx - 8} y1={topY + 35} x2={fx + 8} y2={topY + 35} />
            </g>
          );
        })}

        {/* Stepped upturned antique altar cornice */}
        <path
          d={`M 532 ${topY - 8} C 530 ${topY + 10} 540 ${topY + 26} 562 ${topY + 26} H 1358 C 1380 ${topY + 26} 1390 ${topY + 10} 1388 ${topY - 8} Q 1378 ${topY - 14} 1368 ${topY} H 552 Q 542 ${topY - 14} 532 ${topY - 8} Z`}
          fill={altarTop}
          stroke={LINE}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <line x1={556} y1={topY + 19} x2={1364} y2={topY + 19} stroke={goldDim} strokeWidth={2.2} opacity={0.8} />

        {/* 10. FRONT TIER ANCIENT OFFERINGS (CẤP TIỀN, y = topY = 580) */}
        {/* Tall antique brass candlesticks on both ends */}
        <Candle x={604} y={topY} frame={frame} id={`${uid}ac1`} s={0.96} />
        <Candle x={1316} y={topY} frame={frame} id={`${uid}ac2`} s={0.96} />

        {/* Pair of ancient open brass dish oil lamps (Đèn dầu đĩa chân đồng cổ — thời xưa chưa có bóng kính đèn hoa kỳ!) */}
        {[692, 1228].map((ox, oi) => (
          <g key={oi} transform={`translate(${ox} ${topY})`}>
            <Glow id={`${uid}adiol${oi}`} x={0} y={-54} r={100} color="#ffaa38" opacity={0.48} />
            {/* Turned antique brass foot & stem */}
            <path d="M -20 0 L -13 -9 H 13 L 20 0 Z" fill={bronzeDark} stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
            <rect x={-4.5} y={-34} width={9} height={26} rx={2} fill={bronze} stroke={LINE} strokeWidth={2.2} />
            {/* Shallow brass oil saucer holding burning twisted cotton wick (Đĩa dầu đồng cổ) */}
            <path d="M -22 -42 Q 0 -30 22 -42 L 16 -34 H -16 Z" fill={bronzeHi} stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
            <ellipse cx={0} cy={-42} rx={21} ry={4.2} fill="#b57d28" stroke={LINE} strokeWidth={2} />
            <Flame x={0} y={-44} s={0.42} frame={frame} phase={oi * 2.1 + 0.5} />
          </g>
        ))}

        {/* Antique crackle-glaze central incense bowl with years of curled ash (Bát nhang men rạn cổ đầy tàn hương cong) */}
        <g transform={`translate(${cx} ${topY})`}>
          {/* Curved incense ash curls (tàn hương cong uốn lượn đặc trưng bát nhang cổ lâu năm!) */}
          <path d="M -20 -44 C -28 -68 -16 -86 -26 -96 M 20 -44 C 28 -70 16 -88 26 -98 M -8 -44 C -14 -72 -4 -90 -10 -102" fill="none" stroke="#b8b1a3" strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
          <IncenseBowl x={0} y={0} frame={frame} s={0.94} />
        </g>

        {/* Footed red-lacquered fruit & betel platter (Mâm bồng gỗ sơn son bày chuối xanh, bưởi & trầu cau) on left */}
        <g transform={`translate(794 ${topY})`}>
          <path d="M -18 0 L -11 -14 H 11 L 18 0 Z" fill={altarDark} stroke={LINE} strokeWidth={2.4} />
          <ellipse cx={0} cy={-16} rx={40} ry={7} fill={altarTop} stroke={LINE} strokeWidth={2.4} />
          <path d="M -30 -18 Q -18 -38 -4 -22 Q 12 -38 28 -18" fill="none" stroke="#538232" strokeWidth={6.5} strokeLinecap="round" />
          <circle cx={-16} cy={-27} r={12} fill="#6b963d" stroke={LINE} strokeWidth={2.2} />
          <circle cx={15} cy={-26} r={11} fill="#d98926" stroke={LINE} strokeWidth={2.2} />
          <circle cx={0} cy={-38} r={13} fill="#d9a520" stroke={LINE} strokeWidth={2.2} />
        </g>

        {/* Antique gourd wine flask (Nậm rượu gốm cổ) & 3 wine offering cups on right */}
        <g transform={`translate(1126 ${topY})`}>
          <path d="M -12 0 C -18 -14 -16 -28 -6 -34 C -12 -42 -10 -52 -4 -56 L -5 -66 H 5 L 4 -56 C 10 -52 12 -42 6 -34 C 16 -28 18 -14 12 0 Z" fill="#dcd4c0" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M -13 -18 Q 0 -14 13 -18" fill="none" stroke="#365c96" strokeWidth={2} />
          {[24, 38, 52].map((dx) => (
            <path key={dx} d={`M ${dx - 5} -12 L ${dx - 3.5} 0 H ${dx + 3.5} L ${dx + 5} -12 Z`} fill="#e8e2d2" stroke={LINE} strokeWidth={1.8} />
          ))}
        </g>

        {/* 11. LOWER WOODEN OFFERING TABLE (BÀN CƠM CÚNG CỔ PHÍA TRƯỚC, y=BASE-108..BASE) */}
        <g transform={`translate(${cx} ${BASE})`}>
          <Box x={-168} y={-106} w={336} h={16} fill={altarTop} r={3} sw={3} />
          <Box x={-154} y={-90} w={18} h={90} fill={altarDark} r={2} sw={2.8} />
          <Box x={136} y={-90} w={18} h={90} fill={altarDark} r={2} sw={2.8} />
          <Box x={-136} y={-90} w={272} h={24} fill={altarMid} r={2} sw={2.6} />
          <line x1={-122} y1={-78} x2={122} y2={-78} stroke={goldDim} strokeWidth={2} />
          {/* Red-lacquered wooden offering tray (Mâm cúng) on lower table */}
          <ellipse cx={0} cy={-110} rx={78} ry={8} fill="#7d251b" stroke={LINE} strokeWidth={2.4} />
          <path d="M -42 -112 Q -40 -126 -28 -126 Q -16 -126 -14 -112 Z" fill="#ede6d6" stroke={LINE} strokeWidth={2} />
          <ellipse cx={10} cy={-114} rx={22} ry={5} fill="#e8e0ce" stroke={LINE} strokeWidth={2} />
          <path d="M 38 -112 Q 40 -122 50 -122 Q 60 -122 62 -112 Z" fill="#ede6d6" stroke={LINE} strokeWidth={2} />
        </g>
      </g>

      {/* 12. WOVEN SEDGE KNEELING MAT ON BRICK FLOOR (Chiếu cói viền đỏ cổ đặt trước bàn thờ) */}
      <g transform={`translate(${cx} 922)`}>
        <path d="M -250 32 L -206 -30 H 206 L 250 32 Z" fill="#bfa068" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        {/* Traditional faded crimson woven edge border */}
        <path d="M -238 24 L -199 -22 H 199 L 238 24 Z" fill="none" stroke="#8c2d23" strokeWidth={4} opacity={0.68} />
        {[-12, 0, 12].map((my) => (
          <line key={my} x1={-212 - my * 0.6} y1={my} x2={212 + my * 0.6} y2={my} stroke="#9c7e4c" strokeWidth={1.6} opacity={0.55} />
        ))}
      </g>
    </g>
  );
};

/**
 * Authentic Humble / Poor & Ordinary Rural Vietnamese Raw-Wood Altar Room (Bàn thờ gỗ mộc fullface — nhà nghèo & nhà bình thường ở Việt Nam):
 * 100% pure Vietnamese countryside authenticity — ZERO Chinese/Hong Kong red paper strips, ZERO temple lanterns,
 * ZERO red lacquer, ZERO gold leaf, ZERO bronze cranes/censers, ZERO modern clocks/calendars/electric lights.
 * Features aged ochre limewashed / clay-plaster wall with subtle incense-smoke patina, exposed wooden roof rafters & round timber posts,
 * hanging conical hat (nón lá có quai), weathered round aluminum/pewter tray (mâm nhôm cũ), earthenware rice jar (lu gạo),
 * bamboo broom (chổi rơm), Vietnamese vertical-bar wooden window (cửa sổ gỗ song dọc) showing banana leaves outside,
 * wooden bench with woven-rattan tea cozy (ấm tích ủ trà), full-face unpainted raw-wood altar table (bàn thờ gỗ mộc fullface,
 * 4 square legs, plain raw wood apron with mortise braces, lower shelf holding rolled sedge mat, incense bundle, votive paper & wood box),
 * 2 modest dark-wood framed aged sepia ancestor portraits (di ảnh ông bà truyền thần Việt Nam), 1 Bát Tràng ceramic incense bowl with curled ash,
 * 1 flickering kerosene oil lamp (đèn dầu hột vịt), clay plate of green bananas & pomelo (nải chuối xanh quả bưởi),
 * 3 stoneware water cups on a low wood tray (kỷ 3 chén), brown stoneware vase with marigolds, clay wine jug, and a worn sedge mat (chiếu cói).
 */
const RusticAltarRoom: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  const cx = 960;
  const topY = BASE - 248; // 578 — waist/chest height raw-wood tabletop
  const singlePortrait = spec.portraits === 1;

  // Aged Vietnamese countryside ochre-limewash wall (tường vôi vàng/ngà cũ nhà quê Việt Nam)
  const wallTop = night ? "#504230" : dusk ? "#876e50" : "#b59d78";
  const wallBot = night ? "#382d20" : dusk ? "#69533b" : "#917b5b";
  const earthTop = night ? "#3a2e23" : dusk ? "#69533d" : "#877057";
  const earthBot = night ? "#251d16" : dusk ? "#4d3c2b" : "#66533e";
  // Natural unpainted jackfruit / xoan raw wood palette (gỗ mộc tự nhiên Việt Nam, không sơn son thếp vàng)
  const woodHi = night ? "#946d46" : dusk ? "#b58754" : "#cc9e68";
  const woodRaw = night ? "#7c5938" : dusk ? "#9c7044" : "#b58652";
  const woodMid = night ? "#63452a" : dusk ? "#805935" : "#996e41";
  const woodDark = night ? "#47301c" : dusk ? "#5e4125" : "#704f2e";
  const woodBack = night ? "#332113" : dusk ? "#47301b" : "#573c22";
  const woodGrain = night ? "#4c341f" : "#6e4b2a";
  const bambooC = night ? "#5e5435" : "#998950";
  const skyOut = night ? "#101a36" : dusk ? "#c96a38" : "#82bee0";
  const leafOut = night ? "#1c3322" : dusk ? "#3c5e34" : "#4b7d3b";

  // Helper for dignified aged sepia Vietnamese ancestor portrait (Di ảnh truyền thần ông bà)
  const SepiaPortrait = ({x, y, female}: {x: number; y: number; female: boolean}) => (
    <g transform={`translate(${x} ${y})`}>
      {/* Wall nail & thin dark wire */}
      <circle cx={0} cy={-94} r={3.2} fill={woodDark} stroke={LINE} strokeWidth={1.6} />
      <path d="M -26 -72 L 0 -94 L 26 -72" fill="none" stroke="#5c4a38" strokeWidth={1.8} opacity={0.8} />
      {/* Subtle wall drop shadow */}
      <rect x={-55} y={-69} width={116} height={148} rx={3} fill="#140c06" opacity={0.28} />
      {/* Humble dark raw-wood portrait frame */}
      <Box x={-58} y={-74} w={116} h={148} fill={woodDark} r={3} sw={3.2} />
      <rect x={-50} y={-66} width={100} height={132} rx={1.5} fill={woodMid} stroke={LINE} strokeWidth={1.4} />
      {/* Aged cream-sepia matte paper */}
      <rect x={-44} y={-60} width={88} height={120} rx={1} fill={night ? "#9c917d" : "#cfc4ae"} stroke="#5c4d3c" strokeWidth={1.5} />
      {/* Soft inner oval studio vignette */}
      <ellipse cx={0} cy={-6} rx={34} ry={44} fill={night ? "#8a7f6c" : "#bfb39b"} opacity={0.55} />
      {/* Traditional Vietnamese elder bust in dignified charcoal-sepia ink */}
      <g>
        {/* Shoulders & traditional collared Vietnamese dark tunic (áo dài/bà ba cổ đứng) */}
        <path d="M -34 60 C -33 34 -22 22 0 22 C 22 22 33 34 34 60 Z" fill={night ? "#362e27" : "#4a4036"} stroke="#261f1a" strokeWidth={2} />
        <path d="M -7 22 L 0 32 L 7 22" fill="none" stroke={night ? "#9c917d" : "#cfc4ae"} strokeWidth={1.8} />
        {/* Neck */}
        <rect x={-6.5} y={11} width={13} height={14} rx={3} fill={night ? "#7d715f" : "#a89a84"} />
        {female ? (
          <>
            {/* Classic Vietnamese elder woman headscarf (Khăn mỏ quạ / khăn vấn truyền thống Việt Nam) */}
            <path d="M -21 -6 C -24 -28 -14 -40 0 -41 C 14 -40 24 -28 21 -6 C 19 6 12 14 0 15 C -12 14 -19 6 -21 -6 Z" fill={night ? "#302822" : "#3f352c"} stroke="#241d18" strokeWidth={1.8} />
            <ellipse cx={0} cy={-6} rx={14.5} ry={18} fill={night ? "#8c7f6c" : "#b8aa93"} stroke="#382f27" strokeWidth={1.6} />
            {/* Iconic pointed peak of khăn mỏ quạ above forehead */}
            <path d="M -15 -14 Q 0 -24 15 -14 L 0 -19 Z" fill={night ? "#302822" : "#3f352c"} />
          </>
        ) : (
          <>
            {/* Classic Vietnamese elder man with combed silver-gray hair & gentle temples */}
            <ellipse cx={0} cy={-7} rx={15.5} ry={19} fill={night ? "#8c7f6c" : "#b8aa93"} stroke="#382f27" strokeWidth={1.6} />
            <path d="M -16 -9 C -18 -24 -10 -31 0 -31 C 10 -31 18 -24 16 -9 C 15 -14 13 -19 10 -21 Q 0 -24 -10 -21 C -13 -19 -15 -14 -16 -9 Z" fill={night ? "#a89f8e" : "#cfc7b7"} />
            <path d="M -16 -9 C -18 -24 -10 -31 0 -31 C 10 -31 18 -24 16 -9" fill="none" stroke="#4a4036" strokeWidth={1.5} />
            {/* Gentle elder goatee / mustache */}
            <path d="M -6 3 Q 0 1 6 3 M -3 8 Q 0 13 3 8" fill="none" stroke="#4f453b" strokeWidth={1.7} strokeLinecap="round" />
          </>
        )}
        {/* Serene dignified eyes, nose & calm mouth */}
        <path d="M -8 -10 H -3 M 3 -10 H 8" stroke="#362d26" strokeWidth={1.7} strokeLinecap="round" />
        <circle cx={-5.5} cy={-6.5} r={1.3} fill="#261f1a" />
        <circle cx={5.5} cy={-6.5} r={1.3} fill="#261f1a" />
        <path d="M 0 -7 V -1" stroke="#52463a" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M -4 4 Q 0 6 4 4" fill="none" stroke="#3d332a" strokeWidth={1.4} strokeLinecap="round" />
      </g>
      {/* Subtle diagonal aged glass sheen */}
      <path d="M -42 -42 L -20 -60 M -42 -28 L -6 -60" stroke="#fff8e8" strokeWidth={2.5} opacity={0.14} />
    </g>
  );

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}rwall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
        <linearGradient id={`${uid}rearth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={earthTop} />
          <stop offset="100%" stopColor={earthBot} />
        </linearGradient>
        <linearGradient id={`${uid}rpost`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={woodDark} />
          <stop offset="36%" stopColor={woodRaw} />
          <stop offset="100%" stopColor={woodDark} />
        </linearGradient>
        <linearGradient id={`${uid}rbeam`} x1="0.7" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor={night ? "#d8e4ff" : dusk ? "#ffbe7a" : "#fff4d6"} stopOpacity={night ? 0.14 : 0.22} />
          <stop offset="68%" stopColor={night ? "#d8e4ff" : dusk ? "#ffbe7a" : "#fff4d6"} stopOpacity={night ? 0.05 : 0.08} />
          <stop offset="100%" stopColor={night ? "#d8e4ff" : "#fff4d6"} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${uid}rsmoke`} cx="50%" cy="62%" r="52%">
          <stop offset="0%" stopColor="#1b120b" stopOpacity={night ? 0.34 : 0.22} />
          <stop offset="100%" stopColor="#1b120b" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* 1. AGED VIETNAMESE LIMEWASHED / CLAY-PLASTER WALL (Tường vôi vàng cũ nhà quê Việt Nam) */}
      <rect x={-20} y={0} width={1960} height={BASE} fill={`url(#${uid}rwall)`} />
      {/* Subtle damp-earth lower wall patina & authentic peeled-lime patch exposing village brick */}
      <rect x={0} y={BASE - 76} width={1920} height={76} fill="#1f150d" opacity={0.14} />
      <g opacity={0.3}>
        {/* Small peeled plaster patch revealing old terracotta brick / lath */}
        <path d="M 232 544 Q 268 530 304 546 Q 312 566 296 576 Q 254 580 230 568 Z" fill={night ? "#5c3322" : "#96543a"} />
        <line x1={238} y1={556} x2={300} y2={556} stroke="#361e14" strokeWidth={1.8} />
        <line x1={238} y1={568} x2={296} y2={568} stroke="#361e14" strokeWidth={1.8} />
        <line x1={262} y1={542} x2={262} y2={556} stroke="#361e14" strokeWidth={1.8} />
        <line x1={282} y1={556} x2={282} y2={568} stroke="#361e14" strokeWidth={1.8} />
        {/* Delicate aged plaster hairline cracks */}
        <path d="M 556 218 L 548 264 L 555 302 M 1368 232 L 1378 278 L 1372 316" fill="none" stroke="#2c1f14" strokeWidth={1.8} strokeLinecap="round" />
      </g>
      {/* Authentic faint incense-smoke patina rising on the limewash wall behind the altar (Vết ám khói nhang lâu năm) */}
      <ellipse cx={cx} cy={355} rx={250} ry={175} fill={`url(#${uid}rsmoke)`} />

      {/* 2. EXPOSED WOODEN RAFTERS & CROSSBEAM OVERHEAD (Rui mè & xà gồ gỗ nhà 3 gian Việt Nam) */}
      <rect x={0} y={0} width={1920} height={94} fill={night ? "#261d14" : "#54412a"} />
      {Array.from({length: 14}, (_, i) => (
        <Box key={i} x={i * 144 + 18} y={0} w={22} h={84} fill={bambooC} r={4} sw={2.8} />
      ))}
      <Box x={0} y={76} w={1920} h={30} fill={woodDark} r={2} sw={3.8} />
      <line x1={0} y1={88} x2={1920} y2={88} stroke={woodMid} strokeWidth={2.4} opacity={0.55} />
      {/* Secondary upper timber tie-beam framing the central worship bay (Gian giữa nhà 3 gian) */}
      <Box x={450} y={154} w={1020} h={18} fill={woodMid} r={2} sw={3} />
      <line x1={460} y1={163} x2={1460} y2={163} stroke={woodGrain} strokeWidth={1.8} opacity={0.55} />

      {/* 3. HUMBLE ROUND TIMBER POSTS (Cột gỗ tròn nhà quê Việt Nam) */}
      {[432, 1446].map((px0) => (
        <g key={px0}>
          <rect x={px0} y={104} width={42} height={BASE - 104} fill={`url(#${uid}rpost)`} stroke={LINE} strokeWidth={3.6} />
          <line x1={px0 + 15} y1={128} x2={px0 + 15} y2={BASE - 24} stroke={woodGrain} strokeWidth={2} opacity={0.45} />
          <line x1={px0 + 28} y1={168} x2={px0 + 28} y2={BASE - 40} stroke={woodGrain} strokeWidth={1.5} opacity={0.35} />
          <circle cx={px0 + 21} cy={163} r={3.5} fill={woodBack} />
        </g>
      ))}

      {/* 4. PACKED-EARTH / AGED VILLAGE CEMENT FLOOR (Nền đất nện / xi măng cũ mộc mạc) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={`url(#${uid}rearth)`} />
      <Glow id={`${uid}reflr`} x={cx} y={930} r={480} color={lit ? "#ffb854" : "#b89c78"} opacity={night ? 0.25 : 0.14} />
      <line x1={-20} y1={BASE} x2={1940} y2={BASE} stroke={LINE} strokeWidth={4.5} />
      <rect x={0} y={BASE} width={1920} height={16} fill="#140c06" opacity={0.22} />

      {/* 5. LEFT BAY — 100% VIETNAMESE COUNTRYSIDE HOUSEHOLD DETAILS: NÓN LÁ, MÂM NHÔM CŨ, LU GẠO & CHỔI ĐÓT */}
      {/* Hanging Vietnamese conical hat (Nón lá có quai vải rủ) */}
      <g transform="translate(198 292)">
        <circle cx={0} cy={-56} r={4.5} fill={woodDark} stroke={LINE} strokeWidth={2} />
        <path d="M -22 24 C -28 66 28 66 22 24" fill="none" stroke={night ? "#7a3b34" : "#a34f44"} strokeWidth={3.4} strokeLinecap="round" />
        <path d="M 0 -52 L 68 20 Q 0 32 -68 20 Z" fill={night ? "#8f7a4b" : "#d4b774"} stroke={LINE} strokeWidth={3.2} strokeLinejoin="round" />
        <path d="M -48 -1 Q 0 10 48 -1 M -28 -23 Q 0 -15 28 -23" fill="none" stroke="#786132" strokeWidth={2.2} />
        <path d="M 0 -52 L -24 24 M 0 -52 L 0 26 M 0 -52 L 24 24" stroke="#8c7340" strokeWidth={1.6} opacity={0.55} />
      </g>
      {/* Hanging classic Vietnamese round aluminum tray (Cái mâm nhôm tròn cũ treo tường) */}
      <g transform="translate(338 422)">
        <circle cx={0} cy={-52} r={3.5} fill={woodDark} stroke={LINE} strokeWidth={1.8} />
        <circle cx={0} cy={0} r={49} fill={night ? "#6b6c6a" : "#adb0ac"} stroke={LINE} strokeWidth={3} />
        <circle cx={0} cy={0} r={41} fill={night ? "#5c5e5c" : "#9c9f9b"} stroke="#4a4c4a" strokeWidth={2} />
        <path d="M -24 -22 Q -6 -32 14 -24" fill="none" stroke="#e8ebe6" strokeWidth={3} strokeLinecap="round" opacity={0.35} />
      </g>
      {/* Rustic earthenware rice jar (Lu sành đựng gạo) */}
      <g transform="translate(180 826)">
        <ellipse cx={0} cy={3} rx={58} ry={10} fill="#140c06" opacity={0.28} />
        <path d="M -38 0 C -62 -28 -64 -84 -42 -114 H 42 C 64 -84 62 -28 38 0 Z" fill={night ? "#472c1e" : "#6e432c"} stroke={LINE} strokeWidth={3.4} strokeLinejoin="round" />
        <Box x={-46} y={-126} w={92} h={14} fill={woodDark} r={4} sw={3} />
        <path d="M -46 -64 Q 0 -54 46 -64" fill="none" stroke="#8c5b3e" strokeWidth={3} opacity={0.55} />
      </g>
      {/* Humble Vietnamese grass broom (Chổi đót / chổi rơm) leaning against left post */}
      <g transform="translate(384 826) rotate(8)">
        <line x1={0} y1={-204} x2={0} y2={-44} stroke={LINE} strokeWidth={11.5} strokeLinecap="round" />
        <line x1={0} y1={-204} x2={0} y2={-44} stroke={bambooC} strokeWidth={6.5} strokeLinecap="round" />
        <path d="M -6 -48 L 6 -48 L 22 0 L -22 0 Z" fill={night ? "#7d683b" : "#b89b56"} stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <line x1={-8} y1={-36} x2={8} y2={-36} stroke="#5c3a1e" strokeWidth={3.5} />
      </g>

      {/* 6. RIGHT BAY: VIETNAMESE VERTICAL-BAR WOODEN WINDOW (Cửa sổ gỗ song dọc nhìn ra tàu lá chuối) + GHẾ GỖ & ẤM TÍCH Ủ TRÀ */}
      <g>
        {/* Propped-open wooden shutter side edges */}
        <Box x={1542} y={244} w={18} h={234} fill={woodMid} r={2} sw={2.8} />
        <Box x={1788} y={244} w={18} h={234} fill={woodMid} r={2} sw={2.8} />
        {/* Main dark wood window frame */}
        <Box x={1560} y={244} w={228} h={234} fill={woodDark} r={3} sw={3.6} />
        <rect x={1576} y={260} width={196} height={202} fill={skyOut} />
        {night && <circle cx={1716} cy={312} r={21} fill="#f2ebd2" opacity={0.92} />}
        {/* Iconic tropical Vietnamese banana leaf silhouette outside the village window (Tàu lá chuối ngoài vườn) */}
        <path d="M 1576 462 C 1598 408 1648 364 1712 346 C 1692 396 1656 436 1614 462 Z" fill={leafOut} stroke={LINE} strokeWidth={2} />
        <path d="M 1582 458 Q 1644 398 1704 352" fill="none" stroke={night ? "#2d4f35" : "#6ba353"} strokeWidth={2} opacity={0.75} />
        {/* Traditional Vietnamese vertical wooden window bars (Song gỗ dọc) */}
        {[1612, 1648, 1684, 1720, 1748].map((bx) => (
          <line key={bx} x1={bx} y1={260} x2={bx} y2={462} stroke={woodMid} strokeWidth={7} />
        ))}
        {/* Single horizontal mid-rail */}
        <line x1={1576} y1={362} x2={1772} y2={362} stroke={woodDark} strokeWidth={6} />
        {/* Soft diagonal moonlight / daylight shaft falling from window */}
        <polygon points="1576,462 1772,462 1620,910 1350,910" fill={`url(#${uid}rbeam)`} />

        {/* Rustic raw-wood low bench + classic Vietnamese woven-rattan tea cozy (Ấm tích ủ trà giỏ mây) & 2 tiny teacups */}
        <g transform="translate(1676 826)">
          <Box x={-86} y={-84} w={172} h={16} fill={woodRaw} r={3} sw={3} />
          <Box x={-70} y={-68} w={15} h={68} fill={woodMid} r={2} sw={2.6} />
          <Box x={55} y={-68} w={15} h={68} fill={woodMid} r={2} sw={2.6} />
          <Box x={-56} y={-30} w={112} h={9} fill={woodDark} r={2} sw={2.2} />
          {/* Iconic Vietnamese rattan-basket insulated teapot (Giỏ ủ ấm tích quê) */}
          <g transform="translate(-22 -84)">
            <Box x={-22} y={-44} w={44} h={44} fill={night ? "#7d6033" : "#bd9651"} r={7} sw={2.6} />
            <line x1={-20} y1={-30} x2={20} y2={-30} stroke="#634821" strokeWidth={1.8} />
            <line x1={-20} y1={-16} x2={20} y2={-16} stroke="#634821" strokeWidth={1.8} />
            {/* Lid & ceramic spout poking out */}
            <path d="M -14 -44 Q 0 -54 14 -44" fill={night ? "#8a6b3a" : "#cca45e"} stroke={LINE} strokeWidth={2.2} />
            <path d="M -22 -24 L -32 -32" stroke="#d9d2c0" strokeWidth={4.5} strokeLinecap="round" />
            <path d="M -14 -44 C -14 -62 14 -62 14 -44" fill="none" stroke={woodDark} strokeWidth={2.8} />
          </g>
          {/* 2 tiny porcelain teacups on saucer */}
          <g transform="translate(36 -84)">
            <path d="M -24 -4 Q 0 1 24 -4 L 16 0 H -16 Z" fill="#825a3c" stroke={LINE} strokeWidth={1.8} />
            {[-9, 9].map((tx) => (
              <path key={tx} d={`M ${tx - 5} -15 L ${tx - 3.5} -4 H ${tx + 3.5} L ${tx + 5} -15 Z`} fill="#e3dcc8" stroke={LINE} strokeWidth={1.8} />
            ))}
          </g>
        </g>
      </g>

      {/* Warm oil-lamp halo washing across the aged ochre wall & raw-wood altar */}
      {lit && <Glow id={`${uid}roilbg`} x={cx - 48} y={topY - 76} r={460} color="#ffb347" opacity={night ? 0.38 : 0.18} />}

      {/* 7. 100% VIETNAMESE ANCESTOR PORTRAITS HUNG CLEANLY ABOVE THE RAW-WOOD ALTAR (Di ảnh ông bà truyền thần — KHÔNG giấy đỏ kiểu Tàu!) */}
      {singlePortrait ? (
        <SepiaPortrait x={cx} y={376} female={false} />
      ) : (
        <g>
          <SepiaPortrait x={cx - 86} y={388} female={false} />
          <SepiaPortrait x={cx + 86} y={388} female={true} />
        </g>
      )}

      {/* 8. FULL-FACE UNPAINTED RAW-WOOD ALTAR TABLE (BÀN THỜ GỖ MỘC FULLFACE — x=634..1286, w=652) */}
      <g>
        <ellipse cx={cx} cy={BASE + 4} rx={346} ry={13} fill="#120a05" opacity={0.36} />

        {/* Recessed darker rear legs for genuine 4-legged raw-wood table depth */}
        {[694, 1198].map((rx, ri) => (
          <rect key={ri} x={rx} y={topY + 96} width={24} height={BASE - topY - 96} fill={woodBack} stroke={LINE} strokeWidth={2.6} />
        ))}

        {/* Wide lower raw-wood plank shelf (Sàn gỗ mộc ghép ván dưới gầm bàn thờ) */}
        <Box x={672} y={BASE - 66} w={576} h={17} fill={woodMid} r={2} sw={3.2} />
        <line x1={680} y1={BASE - 58} x2={1240} y2={BASE - 58} stroke={woodGrain} strokeWidth={2} opacity={0.55} />

        {/* Humble items stored neatly on the lower wooden shelf */}
        {/* Left: Rolled spare sedge mat (Chiếu cói cuộn) */}
        <g transform={`translate(766 ${BASE - 66})`}>
          <Box x={-54} y={-28} w={108} h={28} fill="#bfa46b" r={12} sw={2.6} />
          <ellipse cx={-51} cy={-14} rx={7} ry={12} fill="#967d4c" stroke={LINE} strokeWidth={2.2} />
          <line x1={-28} y1={-27} x2={-28} y2={-1} stroke="#785334" strokeWidth={2.4} />
          <line x1={26} y1={-27} x2={26} y2={-1} stroke="#785334" strokeWidth={2.4} />
        </g>
        {/* Center: Folded yellow votive paper & tied spare bundle of red-footed Vietnamese incense sticks (Bó nhang & vàng mã) */}
        <g transform={`translate(952 ${BASE - 66})`}>
          <Box x={-52} y={-14} w={62} h={14} fill="#d6b45a" r={2} sw={2.2} />
          <line x1={-48} y1={-7} x2={6} y2={-7} stroke="#9c7a2e" strokeWidth={1.6} />
          <rect x={24} y={-15} width={58} height={15} rx={6} fill="#9e7442" stroke={LINE} strokeWidth={2.2} />
          <rect x={24} y={-15} width={16} height={15} rx={4} fill="#b83428" stroke={LINE} strokeWidth={2} />
          <line x1={54} y1={-15} x2={54} y2={0} stroke="#d4aa52" strokeWidth={3} />
        </g>
        {/* Right: Humble raw-wood keepsake box (Hộp gỗ đựng diêm / đồ thờ) */}
        <g transform={`translate(1152 ${BASE - 66})`}>
          <Box x={-52} y={-36} w={104} h={36} fill={woodRaw} r={3} sw={2.6} />
          <line x1={-48} y1={-22} x2={48} y2={-22} stroke={LINE} strokeWidth={2} />
          <rect x={-7} y={-24} width={14} height={10} rx={2} fill="#8c6d3b" stroke={LINE} strokeWidth={1.6} />
        </g>

        {/* Honest plain raw-wood front apron & carved carpenter corner braces (Yếm gỗ mộc trơn ghép ván — KHÔNG chạm rồng, KHÔNG ngăn kéo!) */}
        <Box x={684} y={topY + 26} w={552} h={74} fill={woodRaw} r={2} sw={3.4} />
        <line x1={690} y1={topY + 62} x2={1230} y2={topY + 62} stroke={woodDark} strokeWidth={2.2} opacity={0.68} />
        <path d={`M 712 ${topY + 44} Q 860 ${topY + 38} 1020 ${topY + 46} Q 1120 ${topY + 50} 1216 ${topY + 42}`} fill="none" stroke={woodGrain} strokeWidth={1.8} opacity={0.55} />
        <path d={`M 704 ${topY + 80} Q 890 ${topY + 86} 1080 ${topY + 78} Q 1160 ${topY + 74} 1220 ${topY + 82}`} fill="none" stroke={woodGrain} strokeWidth={1.7} opacity={0.5} />
        <ellipse cx={832} cy={topY + 47} rx={11} ry={4.5} fill="none" stroke={woodGrain} strokeWidth={1.6} opacity={0.55} />
        <ellipse cx={1118} cy={topY + 80} rx={9} ry={4} fill="none" stroke={woodGrain} strokeWidth={1.5} opacity={0.5} />
        <Box x={684} y={topY + 94} w={552} h={11} fill={woodDark} r={2} sw={2.6} />
        <path d={`M 684 ${topY + 105} H 726 Q 694 ${topY + 114} 684 ${topY + 142} Z`} fill={woodMid} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
        <path d={`M 1236 ${topY + 105} H 1194 Q 1226 ${topY + 114} 1236 ${topY + 142} Z`} fill={woodMid} stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />

        {/* Two front stout straight square raw-wood legs (Chân vuông gỗ mộc chắc chắn, ghép mộng) */}
        {[650, 1236].map((lx, li) => (
          <g key={li}>
            <Box x={lx} y={topY + 26} w={34} h={BASE - topY - 26} fill={woodRaw} r={2} sw={3.4} />
            <rect x={li === 0 ? lx + 24 : lx + 2} y={topY + 28} width={8} height={BASE - topY - 30} fill={woodMid} opacity={0.7} />
            <line x1={lx + 11} y1={topY + 42} x2={lx + 11} y2={BASE - 14} stroke={woodGrain} strokeWidth={2} opacity={0.52} />
            <line x1={lx + 21} y1={topY + 64} x2={lx + 21} y2={BASE - 24} stroke={woodGrain} strokeWidth={1.5} opacity={0.42} />
            <circle cx={lx + 17} cy={topY + 52} r={3.2} fill={woodBack} />
            <circle cx={lx + 17} cy={topY + 84} r={3.2} fill={woodBack} />
            <circle cx={lx + 17} cy={BASE - 58} r={3.2} fill={woodBack} />
          </g>
        ))}

        {/* Thick solid raw-wood altar tabletop plank (Mặt ván gỗ mộc dày dặn, hơi sờn cạnh) */}
        <Box x={634} y={topY} w={652} h={28} fill={woodRaw} r={4} sw={3.6} />
        <line x1={642} y1={topY + 6} x2={1278} y2={topY + 6} stroke={woodHi} strokeWidth={3} opacity={0.62} />
        <line x1={642} y1={topY + 19} x2={1278} y2={topY + 19} stroke={woodDark} strokeWidth={2.4} opacity={0.68} />

        {/* 9. 100% VIETNAMESE RUSTIC OFFERINGS ON THE RAW-WOOD ALTAR (Đồ thờ đơn sơ chân thật, y = topY = 578) */}
        {/* Far left: Clay saucer with curved green bananas hugging a golden Vietnamese pomelo (Đĩa chuối xanh quả bưởi) */}
        <g transform={`translate(696 ${topY})`}>
          <path d="M -38 -6 Q 0 2 38 -6 L 26 0 H -26 Z" fill="#825a3c" stroke={LINE} strokeWidth={2.2} />
          <path d="M -29 -8 Q -23 -32 -8 -16 Q 2 -34 15 -16 Q 25 -30 31 -8 Z" fill="#6b943c" stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M -18 -14 Q -10 -26 -2 -14 M 2 -14 Q 10 -25 18 -13" fill="none" stroke="#486926" strokeWidth={2} />
          {/* Golden pomelo (Quả bưởi vàng đặt giữa nải chuối xanh) */}
          <circle cx={2} cy={-28} r={12.5} fill="#d9a426" stroke={LINE} strokeWidth={2} />
          <path d="M 2 -40 L 4 -44" stroke="#486926" strokeWidth={2.2} strokeLinecap="round" />
        </g>

        {/* Left: Single humble flickering kerosene oil lamp (Đèn dầu hột vịt) */}
        <OilLamp x={804} y={topY} frame={frame} id={`${uid}roil`} s={0.96} on={lit} />

        {/* Center: Single Bát Tràng ceramic incense bowl with curled old incense ash (1 bát nhang Bát Tràng đầy tàn hương cong) */}
        <g transform={`translate(${cx} ${topY})`}>
          <path d="M -21 -44 C -28 -68 -17 -84 -26 -94 M 19 -44 C 27 -68 16 -86 25 -96" fill="none" stroke="#b5aea0" strokeWidth={2.2} strokeLinecap="round" opacity={0.82} />
          <IncenseBowl x={0} y={0} frame={frame} s={0.96} />
        </g>

        {/* Right-center: 3 plain stoneware water cups on a low raw-wood tray (Kỷ 3 chén nước sạch rõ nét) */}
        <g transform={`translate(1056 ${topY})`}>
          <Box x={-36} y={-7} w={72} h={7} fill={woodDark} r={2} sw={2} />
          {[-21, 0, 21].map((dx) => (
            <g key={dx}>
              <path d={`M ${dx - 7.5} -22 L ${dx - 5.5} -7 H ${dx + 5.5} L ${dx + 7.5} -22 Z`} fill="#e3dcc8" stroke={LINE} strokeWidth={2} strokeLinejoin="round" />
              <line x1={dx - 6} y1={-18} x2={dx + 6} y2={-18} stroke="#8f8672" strokeWidth={1.4} opacity={0.7} />
            </g>
          ))}
        </g>

        {/* Right: Rustic brown-glazed stoneware vase with yellow Vietnamese marigolds/chrysanthemums (Lọ sành nâu cắm hoa cúc / vạn thọ) */}
        <g transform={`translate(1152 ${topY})`}>
          <path d="M -15 0 C -22 -18 -20 -40 -10 -50 L -13 -64 H 13 L 10 -50 C 20 -40 22 -18 15 0 Z" fill="#6b442b" stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M -16 -26 Q 0 -20 16 -26" fill="none" stroke="#8f6142" strokeWidth={2.2} opacity={0.75} />
          <path d="M -3 -64 L -14 -92 M 0 -64 L 2 -98 M 4 -64 L 15 -88" stroke="#3c6b35" strokeWidth={3} strokeLinecap="round" />
          {[[-14, -94], [2, -100], [15, -90]].map(([fx, fy], fi) => (
            <g key={fi}>
              <circle cx={fx} cy={fy} r={8.5} fill="#e6a622" stroke={LINE} strokeWidth={1.8} />
              <circle cx={fx} cy={fy} r={3.5} fill="#b86514" />
            </g>
          ))}
        </g>

        {/* Far right: Simple clay rice-wine jug (Nậm rượu gạo sành quê) */}
        <g transform={`translate(1228 ${topY})`}>
          <path d="M -12 0 C -17 -14 -14 -30 -5 -36 L -7 -48 H 7 L 5 -36 C 14 -30 17 -14 12 0 Z" fill="#825638" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
          <ellipse cx={0} cy={-48} rx={7} ry={2.2} fill="#5c3a22" stroke={LINE} strokeWidth={1.6} />
        </g>
      </g>

      {/* 10. WORN HUMBLE VIETNAMESE SEDGE MAT ON FLOOR (Chiếu cói dệt tay cũ trước bàn thờ) */}
      <g transform={`translate(${cx} 922)`}>
        <path d="M -230 30 L -190 -28 H 190 L 230 30 Z" fill="#b89a64" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M -220 23 L -184 -21 H 184 L 220 23 Z" fill="none" stroke="#854534" strokeWidth={3} opacity={0.55} />
        {[-12, 0, 12].map((my) => (
          <line key={my} x1={-196 - my * 0.6} y1={my} x2={196 + my * 0.6} y2={my} stroke="#8f7344" strokeWidth={1.5} opacity={0.5} />
        ))}
      </g>
    </g>
  );
};

const AltarRoom: SetFC = ({spec, frame, uid}) => {
  // Old-times stories (era === "xua") default to the humble rustic raw-wood family altar (rich landlord / clan halls use `ancient_altar`)!
  if (spec.era === "xua") return <RusticAltarRoom spec={spec} frame={frame} uid={uid} />;
  return (
    <g>
      <Room wall={pick(spec.seed, "w", ["#6d5a41", "#5f4d3b", "#6a5544"])} low="#33231c" floor="#6e4f3d" tiles />
      {/* Carved wooden sanctuary wall wainscot moulding */}
      <line x1={0} y1={BASE - 270} x2={1920} y2={BASE - 270} stroke="#5c3926" strokeWidth={8} />
      {/* Ornate crimson-and-gold Hoành Phi plaque (Hoành phi Đức Lưu Quang) */}
      <g>
        <Box x={644} y={54} w={632} h={104} fill="#5e1b14" r={6} sw={4} />
        <rect x={656} y={66} width={608} height={80} rx={3} fill="#7a2319" stroke="#e2bc5b" strokeWidth={3.4} />
        <rect x={666} y={74} width={588} height={64} rx={2} fill="none" stroke="#c49538" strokeWidth={1.6} opacity={0.85} />
        {/* Carved scroll end-caps */}
        {[636, 1272].map((ex) => (
          <rect key={ex} x={ex} y={68} width={12} height={76} rx={5} fill="#b88a30" stroke={LINE} strokeWidth={2.4} />
        ))}
        {/* Traditional 4-character calligraphic Hán-Nôm style strokes (Đức Lưu Quang) */}
        <g stroke="#f0d178" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 744 88 H 776 M 748 99 H 772 L 770 112 H 750 Z M 760 84 V 124 M 744 122 Q 760 116 776 123" />
          <path d="M 876 87 H 890 L 884 102 M 896 87 H 910 L 906 104 M 878 108 H 908 L 904 123 H 882 Z M 893 103 V 123" />
          <path d="M 1028 84 V 104 M 1014 91 L 1021 100 M 1042 91 L 1035 100 M 1010 106 H 1046 M 1022 106 Q 1020 120 1011 124 M 1034 106 V 120 Q 1034 124 1045 123" />
          <path d="M 1146 88 H 1174 M 1160 88 V 121 M 1148 103 H 1172 M 1144 121 Q 1160 115 1176 122" />
        </g>
      </g>
      {/* Flanking vertical red-and-gold Câu Đối couplets framing the altar */}
      {[536, 1336].map((cx, ci) => (
        <g key={cx}>
          <Box x={cx} y={184} w={48} h={346} fill="#6e2018" r={5} sw={3.2} />
          <rect x={cx + 7} y={194} width={34} height={326} rx={2} fill="none" stroke="#e2bc5b" strokeWidth={2.4} />
          {[0, 1, 2, 3, 4, 5, 6].map((gi) => {
            const gy = 222 + gi * 44;
            const mx = cx + 24;
            const v = (gi + ci * 2) % 4;
            return (
              <g key={gi} stroke="#f0d178" strokeWidth={2.8} strokeLinecap="round" fill="none">
                {v === 0 && <path d={`M ${mx - 9} ${gy - 7} H ${mx + 9} M ${mx} ${gy - 11} V ${gy + 9} M ${mx - 8} ${gy + 4} Q ${mx} ${gy + 1} ${mx + 9} ${gy + 7}`} />}
                {v === 1 && <path d={`M ${mx - 8} ${gy - 8} H ${mx + 8} L ${mx + 6} ${gy + 2} H ${mx - 6} Z M ${mx} ${gy + 2} V ${gy + 10} M ${mx - 9} ${gy + 10} H ${mx + 9}`} />}
                {v === 2 && <path d={`M ${mx} ${gy - 10} V ${gy + 10} M ${mx - 9} ${gy - 2} H ${mx + 9} M ${mx - 7} ${gy - 7} L ${mx - 2} ${gy - 3} M ${mx + 7} ${gy + 3} L ${mx + 2} ${gy + 8}`} />}
                {v === 3 && <path d={`M ${mx - 8} ${gy - 8} Q ${mx} ${gy - 12} ${mx + 8} ${gy - 6} M ${mx - 9} ${gy} H ${mx + 9} M ${mx - 6} ${gy} Q ${mx - 8} ${gy + 8} ${mx - 10} ${gy + 10} M ${mx + 4} ${gy} V ${gy + 9} H ${mx + 9}`} />}
              </g>
            );
          })}
        </g>
      ))}
      <Altar x={620} w={680} frame={frame} uid={uid} bowls={3} portraits={spec.portraits} />
      <Wardrobe x={90} w={230} h={540} fill="#69301f" />
      <Window x={1580} y={190} w={210} h={330} time={spec.time} frame={frame} curtain="#d8d2c4" />
      <Calendar x={415} y={198} day={dayOf(spec)} />
      <Clock x={1470} y={208} r={40} frame={frame} />
      <Plant x={1850} />
      <HangLamp x={415} y={84} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const Bedroom: SetFC = ({spec, frame, uid}) => {
  const flip = rnd(spec.seed, "flip") > 0.5;
  const old = spec.era !== "nay";
  return (
    <g>
      <Room wall={old ? "#7a6247" : pick(spec.seed, "w", ["#9fb0a0", "#a9a7b4", "#c0ab94"])} low={old ? undefined : "#3d5a54"} floor="#7a604d" planks={old} tiles={!old} />
      <Window x={flip ? 330 : 1350} y={190} time={spec.time} frame={frame} curtain="#ddd5c2" />
      <Shirt x={flip ? 1600 : 330} y={180} fill={old ? "#6a4632" : "#5c6f86"} />
      <Clock x={flip ? 1250 : 700} y={190} r={36} frame={frame} />
      <Wardrobe x={flip ? 1600 : 70} w={220} h={470} />
      {!spec.noBed && (
        <g transform={`translate(${flip ? 180 : 1180} 0)`}>
          <Box x={0} y={BASE - 250} w={34} h={256} fill="#6e4a30" />
          <Box x={520} y={BASE - 170} w={30} h={176} fill="#6e4a30" />
          <Box x={26} y={BASE - 128} w={500} h={62} fill={old ? "#b98f5e" : "#dfe3e8"} />
          <Box x={40} y={BASE - 170} w={120} h={46} fill="#f2efe6" r={20} />
          <Box x={200} y={BASE - 146} w={330} h={76} fill={pick(spec.seed, "bl", ["#6d86a8", "#a7625a", "#7a8f66"])} r={14} />
        </g>
      )}
      <Table x={flip ? 1000 : 780} w={150} h={110} />
      <Candle x={flip ? 1075 : 855} y={BASE - 128} frame={frame} id={`${uid}c`} />
      <HangLamp x={960} y={120} frame={frame} id={`${uid}l`} on={spec.time === "dusk"} />
    </g>
  );
};

const Kitchen: SetFC = ({spec, frame, uid}) => {
  const modern = spec.era === "nay";
  return (
    <g>
      <Room wall={modern ? "#cfc8b4" : "#6b5340"} floor={modern ? "#8d8378" : "#79604a"} planks={!modern} tiles={modern} />
      {modern ? (
        <g>
          <g stroke={LINE} strokeWidth={2} opacity={0.25}>
            {Array.from({length: 6}, (_, r) => <line key={r} x1={180} y1={310 + r * 46} x2={1240} y2={310 + r * 46} />)}
            {Array.from({length: 22}, (_, i) => <line key={i} x1={180 + i * 50} y1={310} x2={180 + i * 50} y2={BASE - 240} />)}
          </g>
          <Box x={180} y={BASE - 240} w={1060} h={34} fill="#dcd8cc" />
          <Box x={190} y={BASE - 206} w={1040} h={212} fill="#8b9096" />
          {[0, 1, 2, 3].map((i) => <Box key={i} x={206 + i * 258} y={BASE - 188} w={236} h={176} fill="#9aa0a6" />)}
          <Box x={330} y={BASE - 300} w={150} h={62} fill="#4d5560" r={14} />
          <Smoke x={380} y={BASE - 306} frame={frame} />
          <Smoke x={430} y={BASE - 306} frame={frame} phase={2} />
          <Box x={960} y={BASE - 280} w={170} h={40} fill="#b9c0c8" />
          <Door x={1440} w={230} h={540} open />
        </g>
      ) : (
        <g>
          <Window x={1430} y={230} w={220} h={220} time={spec.time} frame={frame} bars />
          <Box x={260} y={BASE - 120} w={520} h={126} fill="#8a5a44" />
          {[380, 640].map((x, i) => (
            <g key={x}>
              <Glow id={`${uid}f${i}`} x={x} y={BASE - 60} r={150} color="#ff9a3c" opacity={0.55} />
              <Path d={`M ${x - 56} ${BASE - 20} v -50 q 56 -34 112 0 v 50 Z`} fill="#1c100b" />
              <path d={`M ${x - 24} ${BASE - 22} q 8 -${42 + 10 * Math.sin(frame / 4 + i)} 24 -14 q 18 -34 26 14 Z`} fill="#ff9d2e" />
              <Path d={`M ${x - 74} ${BASE - 120} q 0 -86 74 -86 q 74 0 74 86 Z`} fill="#33302e" />
              <Smoke x={x} y={BASE - 212} frame={frame} phase={i * 2} />
            </g>
          ))}
          {[1000, 1090, 1180].map((x, i) => <Path key={x} d={`M ${x} 330 q -${30 + i * 4} 50 0 96 q ${30 + i * 4} -46 0 -96 M ${x} 330 v -50`} fill="#8f8578" />)}
          <Box x={940} y={BASE - 150} w={150} h={156} fill="#9c6b48" r={52} />
          <Door x={1720} w={170} h={480} />
        </g>
      )}
      <Clock x={900} y={170} r={36} frame={frame} />
      <HangLamp x={700} y={90} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    </g>
  );
};

const Hallway: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall={pick(spec.seed, "w", ["#b3ab98", "#a89c86", "#9fa69c"])} low="#3e5a5a" floor="#6f655c" tiles />
    <Door x={260} />
    <Door x={850} open={spec.time === "night"} />
    <Door x={1440} />
    <Clock x={1230} y={190} r={36} frame={frame} />
    <Calendar x={650} y={250} day={dayOf(spec)} />
    <Plant x={1800} s={0.9} />
    <HangLamp x={640} y={80} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
  </g>
);

const Stairs: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#8b8271" low="#34504f" floor="#68594e" tiles />
    <g>
      {Array.from({length: 12}, (_, i) => <Box key={i} x={330 + i * 94} y={BASE - 52 - i * 56} w={108} h={52 + i * 56} fill={i % 2 ? "#77573d" : "#82603f"} r={2} />)}
      {Array.from({length: 7}, (_, i) => <line key={i} x1={384 + i * 188} y1={BASE - 60 - i * 112} x2={384 + i * 188} y2={BASE - 220 - i * 112} stroke={LINE} strokeWidth={8} />)}
      <line x1={350} y1={BASE - 214} x2={1580} y2={BASE - 946} stroke={LINE} strokeWidth={16} />
    </g>
    <Door x={1620} w={200} h={420} />
    <Clock x={250} y={220} r={38} frame={frame} />
    <HangLamp x={520} y={100} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
  </g>
);

const Cellar: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#241a16" floor="#3a2b20" />
    {Array.from({length: 60}, (_, i) => <ellipse key={i} cx={rnd(spec.seed, `sx${i}`) * 1920} cy={rnd(spec.seed, `sy${i}`) * 780} rx={16 + rnd(spec.seed, `sr${i}`) * 34} ry={10 + rnd(spec.seed, `sr${i}`) * 16} fill="#35261e" />)}
    {[260, 960, 1660].map((x) => <Box key={x} x={x - 22} y={-20} w={44} h={BASE + 20} fill="#4a3322" />)}
    <Box x={-60} y={96} w={2040} h={40} fill="#4a3322" />
    <Box x={560} y={360} w={420} h={18} fill="#5c4029" />
    {[600, 690, 780, 870].map((x) => <Box key={x} x={x} y={286} w={56} h={74} fill="#8e7a5e" r={18} />)}
    {[[1280, 120], [1400, 150], [1340, 250]].map(([x, h], i) => <Path key={i} d={`M ${x - 76} ${BASE} q -14 -${h} 76 -${h + 20} q 90 20 76 ${h + 20} Z`} fill="#9b8765" />)}
    <Box x={150} y={BASE - 190} w={150} h={196} fill="#6e4a30" r={44} />
    <Candle x={460} y={BASE} frame={frame} id={`${uid}c`} />
    <Glow id={`${uid}g`} x={460} y={700} r={620} opacity={0.22} />
  </g>
);

const Hospital: SetFC = ({spec, frame}) => (
  <g>
    <Room wall="#dde5e2" low="#9fbdb8" floor="#a9b2b3" tiles />
    <Door x={250} fill="#8fa8b8" />
    <Door x={1450} fill="#8fa8b8" />
    <Box x={780} y={150} w={360} h={90} fill="#b8322c" />
    <text x={960} y={213} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff" fontFamily="Be Vietnam Pro, sans-serif">{(spec.label || "CẤP CỨU").slice(0, 12).toUpperCase()}</text>
    <g>
      {/* medicine cabinet and drip stand */}
      <Box x={1190} y={BASE - 400} w={150} h={190} fill="#eef3f2" r={8} />
      <line x1={1265} y1={BASE - 396} x2={1265} y2={BASE - 214} stroke={LINE} strokeWidth={4} />
      <path d={`M 1265 ${BASE - 372} v 34 M 1248 ${BASE - 355} h 34`} stroke="#b8322c" strokeWidth={9} />
      <line x1={690} y1={BASE - 430} x2={690} y2={BASE - 6} stroke="#8794a0" strokeWidth={9} />
      <path d={`M 662 ${BASE - 426} H 718 M 660 ${BASE - 4} H 720`} stroke="#8794a0" strokeWidth={9} strokeLinecap="round" />
      <Box x={704} y={BASE - 420} w={34} h={62} fill="#dff0f5" r={8} />
    </g>
    <Clock x={620} y={190} r={40} frame={frame} />
  </g>
);

const Cafe: SetFC = ({spec, frame, uid}) => (
  <g>
    <Room wall="#a98a63" low="#6b4b36" floor="#84685a" tiles />
    <Box x={560} y={90} w={800} h={100} fill="#2f5d4f" />
    <text x={960} y={160} textAnchor="middle" fontSize={56} fontWeight={800} fill="#f6e7bf" fontFamily="Be Vietnam Pro, sans-serif">{(spec.label || "QUÁN NƯỚC").slice(0, 20).toUpperCase()}</text>
    {[310, 400].map((y) => (
      <g key={y}>
        <Box x={620} y={y} w={680} h={16} fill="#6b4630" />
        {Array.from({length: 9}, (_, i) => <Box key={i} x={645 + i * 72} y={y - 62} w={38} h={62} fill={pick(spec.seed, `b${y}${i}`, ["#7aa36a", "#c78a45", "#a24c43", "#d9d2bd"])} r={10} sw={3} />)}
      </g>
    ))}
    <Window x={140} y={240} w={270} h={280} time={spec.time} frame={frame} bars={false} />
    {[190, 1450].map((x) => (
      <g key={x}>
        <Table x={x} w={270} h={130} fill="#8b5e3c" />
        {[x - 70, x + 285].map((sx) => <Box key={sx} x={sx} y={BASE - 74} w={58} h={80} fill="#3f6fb0" />)}
        <Box x={x + 100} y={BASE - 196} w={52} h={50} fill="#d9d2bd" r={14} />
      </g>
    ))}
    <HangLamp x={430} frame={frame} id={`${uid}l`} on={lampOn(spec)} />
    <HangLamp x={1500} frame={frame} id={`${uid}l2`} on={lampOn(spec)} />
  </g>
);

const Office: SetFC = ({spec, frame}) => (
  <g>
    <Room wall="#d6d0bd" low="#6f8296" floor="#8f857a" tiles />
    {spec.plain ? (
      <g>
        {/* a wall of binders and filing cabinets instead of the blackboard */}
        {[0, 1].map((r) => (
          <g key={r}>
            <Box x={600} y={300 + r * 130} w={720} h={18} fill="#8b5e3c" />
            {Array.from({length: 15}, (_, i) => <Box key={i} x={616 + i * 46} y={214 + r * 130 + ((i * 7 + r * 3) % 4) * 5} w={38} h={86 - ((i * 7 + r * 3) % 4) * 5} fill={["#3f6f8f", "#9a4b3c", "#c9a24b", "#5c7f5a", "#6a6f7c"][(i * 3 + r) % 5]} sw={3} r={3} />)}
          </g>
        ))}
        {[760, 960].map((x) => (
          <g key={x}>
            <Box x={x} y={BASE - 250} w={180} h={256} fill="#9aa1a8" />
            {[0, 1, 2].map((r) => <g key={r}><Box x={x + 12} y={BASE - 238 + r * 80} w={156} h={70} fill="#b3b9bf" sw={3} /><Box x={x + 68} y={BASE - 210 + r * 80} w={44} h={10} fill="#5b626a" sw={2} /></g>)}
          </g>
        ))}
      </g>
    ) : (
      <g>
        <Box x={560} y={170} w={800} h={360} fill="#2d5446" />
        <Box x={540} y={526} w={840} h={20} fill="#8b5e3c" />
        {[240, 300, 360].map((y, i) => <path key={y} d={`M 640 ${y} q 90 -14 180 0 t 180 0 t ${130 - i * 40} 0`} fill="none" stroke="#e9f0ea" strokeWidth={5} opacity={0.7} />)}
      </g>
    )}
    <Window x={140} y={220} time={spec.time} frame={frame} />
    <Window x={1550} y={220} time={spec.time} frame={frame} />
    {[120, 1520].map((x) => <g key={x}><Table x={x} w={290} h={120} fill="#a77a4e" /><Box x={x + 90} y={BASE - 168} w={104} h={30} fill="#e9e4d4" /></g>)}
    <Clock x={960} y={90} r={38} frame={frame} />
  </g>
);

/** Rubber / pine rows converging to the horizon, with the road between them. */
const Rows: React.FC<{frame: number; time: string; leaf: string}> = ({time, leaf}) => (
  <g>
    {[-1, 1].map((side) =>
      Array.from({length: 11}, (_, i) => {
        const k = Math.pow(0.82, 10 - i);
        const x = 960 + side * (150 + 900 * k);
        const base = 560 + 340 * k;
        return (
          <g key={`${side}${i}`}>
            <Box x={x - 20 * k} y={base - 640 * k} w={40 * k} h={640 * k} fill={time === "night" ? "#4d5260" : "#cfc8b2"} sw={3} r={4} />
            <ellipse cx={x} cy={base - 640 * k} rx={170 * k} ry={74 * k} fill={leaf} stroke={LINE} strokeWidth={3} />
          </g>
        );
      }),
    )}
  </g>
);

const leafOf = (t: string) => (t === "night" ? "#1f3340" : t === "dusk" ? "#b9822f" : "#9cb53f");

const ForestRoad: SetFC = ({spec, frame, uid}) => (
  <g>
    <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
    <Ground y={560} fill={spec.time === "night" ? "#1d1b22" : "#8c5238"} />
    <path d="M 915 560 L 1005 560 L 1760 1090 L 160 1090 Z" fill={spec.time === "night" ? "#23252d" : "#55565c"} stroke={LINE} strokeWidth={4} />
    {Array.from({length: 7}, (_, i) => {
      const k = (((i + (frame % 60) / 60) / 7) ** 2);
      return <rect key={i} x={960 - 12 * k - 1} y={565 + 510 * k} width={24 * k + 2} height={80 * k + 3} fill="#e9e5d2" />;
    })}
    <Rows frame={frame} time={spec.time} leaf={leafOf(spec.time)} />
  </g>
);

/**
 * Authentic Vietnamese countryside village lane (Đường làng quê Việt Nam):
 * misty distant mountains, golden-green rice paddies, swaying bamboo groves & coconut palms,
 * mud-wall thatched/tiled rural cottages with kitchen smoke, rustic bamboo fences, earthen water jars,
 * haystacks, and a sunlit winding perspective dirt lane framed by lush grassy verges.
 */
const VillageRoad: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const mtnFar = night ? "#121d33" : dusk ? "#6d5f78" : "#8aa8b0";
  const mtnNear = night ? "#17273b" : dusk ? "#5d6a54" : "#7ca078";
  const paddyFar = night ? "#192b24" : dusk ? "#a88d42" : "#b8b954";
  const paddyMid = night ? "#1c3127" : dusk ? "#8b8338" : "#8ca84c";
  const verge = night ? "#1a3026" : dusk ? "#4e6d36" : "#5c8c3e";
  const vergeDark = night ? "#13241c" : dusk ? "#3b5428" : "#446e2e";
  const dirt = night ? "#33281f" : dusk ? "#a87a50" : "#c79a6b";
  const dirtLight = night ? "#423428" : dusk ? "#c69666" : "#deb888";
  const houseWall = night ? "#4c433b" : dusk ? "#c9b18a" : "#d8c39c";
  const houseRoof = night ? "#332924" : spec.era === "nay" ? "#9d4e3a" : "#8a6844";

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />

      {/* 1) Layered distant misty mountains (atmospheric depth like Vietnamese northern/midland countryside) */}
      <path
        d="M -40 580 Q 160 490 360 538 Q 560 442 780 520 Q 980 458 1190 518 Q 1410 436 1640 508 Q 1810 462 1980 530 V 640 H -40 Z"
        fill={mtnFar}
        opacity={night ? 0.9 : 0.72}
      />
      <Hills y={585} color={mtnNear} seed={spec.seed} k="h" />

      {/* 2) Golden-green rice paddy fields stretching toward the horizon */}
      <rect x={-40} y={608} width={2000} height={260} fill={paddyFar} />
      <path d="M -40 658 Q 480 644 960 662 Q 1440 676 1960 652 V 860 H -40 Z" fill={paddyMid} />
      {/* Subtle paddy dikes (bờ ruộng) */}
      <path d="M -40 638 Q 520 628 960 642 Q 1420 652 1960 634 M 420 636 L 640 735 M 1480 640 L 1260 735" fill="none" stroke={night ? "#15241e" : "#6c7c34"} strokeWidth={3} opacity={0.6} />

      {/* 3) Village skyline: swaying bamboo groves, coconut palms, thatched cottages, haystack & hearth smoke */}
      <BambooGrove x={125} y={718} s={0.82} frame={frame} night={night} />
      <Palm x={315} y={705} s={0.86} frame={frame} />
      <Haystack x={515} y={716} s={0.72} night={night} />
      <Tree x={645} y={712} s={0.74} frame={frame} leaf={night ? "#1b362f" : "#4b7f3e"} />

      <BambooGrove x={1425} y={715} s={0.86} frame={frame} night={night} />
      <Palm x={1785} y={712} s={0.9} frame={frame} />
      <Tree x={1655} y={718} s={0.78} frame={frame} leaf={night ? "#1b362f" : "#477b3c"} />

      {/* Cozy thatched/tiled mud-wall cottage on the left roadside + wispy kitchen hearth smoke */}
      <Smoke x={335} y={536} h={160} frame={frame} phase={1.2} color={night ? "#95a0b2" : "#f4eee2"} sw={5} />
      <House x={175} w={330} h={165} wall={houseWall} roof={houseRoof} thatch={spec.era !== "nay"} lit={night} base={738} />
      <Banana x={102} y={765} s={0.84} frame={frame} />
      <Banana x={522} y={752} s={0.68} frame={frame} />

      {/* Second thatched village cottage on the right side of the lane */}
      <House x={1445} w={340} h={168} wall={houseWall} roof={houseRoof} thatch={spec.era !== "nay"} lit={night} base={744} />
      <Banana x={1835} y={768} s={0.82} frame={frame} />

      {/* 4) Lush village grass banks + perspective winding dirt lane (no flat brown strip!) */}
      <rect x={-40} y={732} width={2000} height={360} fill={verge} />
      {/* Winding earthen village path widening organically toward the foreground */}
      <path
        d="M 852 732
           C 875 760 800 792 650 822
           C 460 848 160 856 -40 864
           L -40 1090 L 1960 1090 L 1960 868
           C 1750 858 1450 848 1265 820
           C 1110 790 1030 760 1052 732 Z"
        fill={dirt}
        stroke={LINE}
        strokeWidth={3.2}
      />
      {/* Warm sunlit center path & subtle earth footpaths */}
      <path
        d="M 902 734 C 912 768 855 808 740 846 C 590 890 420 936 310 1090 L 1600 1090 C 1495 942 1320 892 1175 846 C 1060 808 1002 768 1010 734 Z"
        fill={dirtLight}
        opacity={night ? 0.18 : 0.44}
      />
      {/* Soft organic sunlit patches dappled across the village dirt road */}
      {!night && [420, 760, 1140, 1490].map((sx, i) => (
        <ellipse key={sx} cx={sx} cy={925 + (i % 2) * 48} rx={125 + (i % 2) * 35} ry={22} fill="#f7dfb4" opacity={dusk ? 0.18 : 0.28} />
      ))}

      {/* Rustic bamboo fences, earthen water jars & leaning straw sheaves lining the village cottages */}
      <BambooFence x={-10} y={848} w={420} h={82} night={night} />
      <WaterJar x={442} y={848} s={0.78} night={night} />
      <WaterJar x={502} y={850} s={0.58} night={night} />

      <BambooFence x={1500} y={852} w={430} h={84} night={night} />
      <WaterJar x={1452} y={850} s={0.76} night={night} />
      {/* Leaning bamboo/straw sheaves by the right fence (like ref #5) */}
      <g transform="translate(1785 866)">
        {[-16, 0, 16].map((dx) => (
          <path key={dx} d={`M ${dx - 16} 0 L ${dx + 4} -118 L ${dx + 18} -114 L ${dx + 4} 0 Z`} fill={night ? "#5c4a32" : "#c79e54"} stroke={LINE} strokeWidth={2.4} />
        ))}
        <path d="M -24 -44 Q 6 -38 28 -46" fill="none" stroke="#6b4b28" strokeWidth={4} />
      </g>

      {/* Soft uneven grassy verges & wildflower tufts hugging the edges of the dirt lane */}
      <path d="M -40 856 Q 160 842 360 856 Q 540 842 665 858 L 620 874 Q 440 864 260 872 Q 110 866 -40 876 Z" fill={vergeDark} opacity={0.55} />
      <path d="M 1265 858 Q 1410 844 1590 856 Q 1780 844 1960 860 L 1960 878 Q 1790 868 1610 874 Q 1430 866 1305 874 Z" fill={vergeDark} opacity={0.55} />

      {/* Occasional rustic wooden utility pole for era !== "xua" */}
      {spec.era !== "xua" && (
        <g>
          <line x1={1640} y1={780} x2={1640} y2={165} stroke="#5b4b3e" strokeWidth={12} />
          <line x1={1590} y1={202} x2={1690} y2={202} stroke="#5b4b3e" strokeWidth={8} />
          <path d="M 1590 202 Q 780 330 -60 232 M 1690 202 Q 1830 245 1980 220" fill="none" stroke={LINE} strokeWidth={2.6} opacity={0.75} />
        </g>
      )}

      {/* Drifting fireflies at night */}
      {night && [260, 640, 1080, 1460].map((fx, i) => (
        <circle key={fx} cx={fx + Math.sin(frame / 28 + i * 2) * 32} cy={680 + Math.cos(frame / 22 + i) * 18} r={3.5} fill="#e8ff8c" opacity={0.35 + 0.45 * Math.sin(frame / 14 + i * 1.9)} />
      ))}

      {/* Roadside leafy shrubs & grass tufts softening the village border */}
      <Bush x={75} y={856} s={0.86} fill={night ? "#1f3a30" : "#4b7e3c"} />
      <Bush x={565} y={842} s={0.62} fill={night ? "#1c342b" : "#568a42"} />
      <Bush x={1355} y={844} s={0.64} fill={night ? "#1c342b" : "#528640"} />
      <Bush x={1865} y={860} s={0.88} fill={night ? "#1f3a30" : "#4b7e3c"} />
      {[175, 345, 595, 730, 1210, 1390, 1615, 1740].map((gx, i) => (
        <GrassTuft key={gx} x={gx} y={862 + (i % 2) * 8} s={0.85 + (i % 3) * 0.14} night={night} flower={i % 2 === 0} />
      ))}
    </g>
  );
};

const HouseFront: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const old = spec.era !== "nay";
  if ((spec.floors ?? 1) >= 4) {
    // Imposing 4-storey village villa (nhà bốn tầng) + adjacent 1-storey flat-roofed house (nhà mái bằng)
    const wall = night ? "#4a4f5e" : "#e6ddc6";
    const trim = night ? "#687082" : "#c5a975";
    const annexWall = night ? "#3f444f" : "#d4ccb8";
    const winFill = (lit: boolean) => (night ? (lit ? "#f6d378" : "#1c2335") : "#a9cad8");
    const floorH = 160;
    const bx = 420;
    const bw = 660;
    const base = BASE - 56;
    const topY = base - floorH * 4;
    return (
      <g>
        <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
        <Hills y={640} color={night ? "#152138" : "#86ad7c"} seed={spec.seed} k="h" />
        <Ground y={BASE - 70} fill={night ? "#2d2822" : "#b89670"} />
        <Tree x={160} y={760} s={1.15} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
        {/* 4-storey villa */}
        <Box x={bx} y={topY} w={bw} h={floorH * 4} fill={wall} />
        {/* Decorative crown roof / parapet */}
        <Path d={`M ${bx - 24} ${topY} L ${bx + bw / 2} ${topY - 70} L ${bx + bw + 24} ${topY} Z`} fill={night ? "#36262a" : "#9c3e2e"} />
        <Box x={bx - 18} y={topY - 6} w={bw + 36} h={22} fill={trim} />
        {/* 4 floors with balconies, railings & windows */}
        {[0, 1, 2, 3].map((fl) => {
          const fy = topY + fl * floorH;
          const isGround = fl === 3;
          return (
            <g key={fl}>
              <Box x={bx - 12} y={fy + floorH - 18} w={bw + 24} h={18} fill={trim} />
              {!isGround && (
                <>
                  {/* Balcony railing */}
                  <Box x={bx + 26} y={fy + floorH - 54} w={bw - 52} h={36} fill="none" stroke={night ? "#7d8597" : "#4b3e31"} sw={4} />
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                    <line key={r} x1={bx + 46 + r * 56} y1={fy + floorH - 54} x2={bx + 46 + r * 56} y2={fy + floorH - 18} stroke={night ? "#7d8597" : "#4b3e31"} strokeWidth={3} />
                  ))}
                  {/* 3 windows per upper floor */}
                  {[bx + 54, bx + 264, bx + 474].map((wx, wi) => (
                    <g key={wx}>
                      <Box x={wx} y={fy + 24} w={132} h={96} fill={winFill((fl + wi) % 2 === 0)} />
                      <line x1={wx + 66} y1={fy + 24} x2={wx + 66} y2={fy + 120} stroke={LINE} strokeWidth={4} />
                      <line x1={wx} y1={fy + 72} x2={wx + 132} y2={fy + 72} stroke={LINE} strokeWidth={4} />
                    </g>
                  ))}
                </>
              )}
              {isGround && (
                <>
                  {/* Wide grand front wooden double door + side windows */}
                  <Box x={bx + 240} y={fy + 18} w={180} h={142} fill="#5e3622" />
                  <line x1={bx + 330} y1={fy + 18} x2={bx + 330} y2={fy + 160} stroke={LINE} strokeWidth={5} />
                  <Box x={bx + 54} y={fy + 30} w={120} h={90} fill={winFill(true)} />
                  <Box x={bx + 486} y={fy + 30} w={120} h={90} fill={winFill(true)} />
                </>
              )}
            </g>
          );
        })}
        {/* Adjacent 1-storey flat-roofed house (nhà mái bằng của ông Nhiệm) */}
        <Box x={1150} y={base - 210} w={460} h={210} fill={annexWall} />
        <Box x={1134} y={base - 230} w={492} h={24} fill={trim} />
        <Box x={1210} y={base - 148} w={110} h={148} fill="#5e3622" />
        <Box x={1380} y={base - 142} w={160} h={84} fill={winFill(true)} />
        <line x1={1460} y1={base - 142} x2={1460} y2={base - 58} stroke={LINE} strokeWidth={4} />
        {/* Courtyard rockery (hòn non bộ) + ornamental tree */}
        <Path d={`M 240 ${base} Q 260 ${base - 90} 310 ${base - 110} Q 350 ${base - 80} 380 ${base} Z`} fill={night ? "#3a3e44" : "#787c7e"} />
        <Tree x={1740} y={770} s={0.95} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
        <Bush x={60} y={base} fill={night ? "#1f3a30" : "#5c8c41"} />
      </g>
    );
  }
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={620} color={night ? "#16223a" : "#86ad7c"} seed={spec.seed} k="h" />
      <Ground y={BASE - 70} fill={night ? "#332a22" : "#b98c62"} />
      <Tree x={250} y={760} s={1.15} frame={frame} leaf={night ? "#1d3a31" : "#4e8a45"} />
      <Banana x={1660} y={770} frame={frame} />
      <Banana x={1790} y={780} s={0.78} frame={frame} />
      <House
        x={640}
        w={660}
        h={290}
        wall={night ? "#5a5148" : pick(spec.seed, "w", ["#e0cfa8", "#cfd6c6", "#dcc3a2"])}
        roof={night ? "#3a2c2c" : old ? "#a5804f" : "#a44f3a"}
        thatch={spec.era === "xua"}
        lit={night}
        base={BASE - 56}
        oneWindow={spec.plain}
      />
      <Box x={470} y={BASE - 150} w={96} h={100} fill="#9c6b48" r={38} />
      <Plant x={1420} s={0.8} base={BASE - 50} />
      <Bush x={60} y={BASE - 56} fill={night ? "#1f3a30" : "#5c8c41"} />
    </g>
  );
};

const BackYard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Ground y={BASE - 80} fill={night ? "#4a3e34" : "#a9825e"} />
      <Box x={-60} y={430} w={2040} h={BASE - 505} fill={night ? "#6a6068" : spec.era === "xua" ? "#8d7450" : "#c08a6c"} />
      {Array.from({length: 24}, (_, i) => <line key={i} x1={i * 84} y1={430} x2={i * 84} y2={BASE - 76} stroke={LINE} strokeWidth={3} opacity={0.3} />)}
      <path d="M 380 360 Q 880 430 1380 350" fill="none" stroke={LINE} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => {
        const sw = Math.sin(frame / 25 + i) * 3;
        return <g key={i} transform={`rotate(${sw} ${540 + i * 220} 385)`}><Box x={490 + i * 220} y={386 + (i === 1 || i === 2 ? 14 : 0)} w={104} h={150} fill={pick(spec.seed, `c${i}`, ["#d9c7a8", "#7e97b5", "#c98d87", "#9db48a"])} sw={3} /></g>;
      })}
      <Banana x={150} s={1.15} frame={frame} />
      <Banana x={1780} frame={frame} />
      <Box x={1380} y={BASE - 180} w={150} h={160} fill="#9c6b48" r={50} />
      <Plant x={1620} s={0.9} base={BASE - 20} />
    </g>
  );
};

const CityStreet: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      {[[-40, 380, "#7f93a3"], [1560, 420, "#8b8f9f"]].map(([x, w, c]) => (
        <g key={String(x)}>
          <Box x={x as number} y={170} w={w as number} h={BASE - 220} fill={night ? "#262b3c" : (c as string)} />
          {Array.from({length: 12}, (_, i) => <Box key={i} x={(x as number) + 40 + (i % 3) * 112} y={220 + Math.floor(i / 3) * 128} w={72} h={82} fill={night && rnd(spec.seed, `${x}${i}`) > 0.6 ? "#ffd97f" : night ? "#151a2a" : "#cfe3ec"} sw={3} />)}
        </g>
      ))}
      <Box x={420} y={120} w={1060} h={BASE - 170} fill={night ? "#6a5a36" : pick(spec.seed, "w", ["#d9b552", "#d8c9a6", "#b9c9b4"])} />
      <Path d="M 390 124 L 1510 124 L 1440 50 L 460 50 Z" fill="#9d4a36" />
      {[500, 780, 1060, 1300].map((x) => <g key={x}><Box x={x} y={200} w={130} h={170} fill={night ? "#ffd97f" : "#cfe3ec"} /><line x1={x + 65} y1={200} x2={x + 65} y2={370} stroke={LINE} strokeWidth={5} /></g>)}
      <g stroke={LINE} strokeWidth={12} strokeLinecap="round">
        {Array.from({length: 15}, (_, i) => <line key={i} x1={720 + i * 36} y1={440 + (i % 7 === 0 ? -24 : 0)} x2={720 + i * 36} y2={BASE - 50} />)}
        <line x1={700} y1={480} x2={1240} y2={480} />
        <line x1={700} y1={BASE - 80} x2={1240} y2={BASE - 80} />
      </g>
      {[690, 1250].map((x) => <Box key={x} x={x - 26} y={420} w={52} h={BASE - 466} fill="#8d7e6c" />)}
      <Ground y={BASE - 46} fill={night ? "#33343d" : "#b7b2a8"} />
      <Bush x={560} y={BASE - 44} s={0.8} />
      <Bush x={1380} y={BASE - 44} s={0.8} />
    </g>
  );
};

const Bridge: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={600} color={night ? "#152239" : "#6f9d6a"} seed={spec.seed} k="h" />
      {[90, 330, 1580, 1830].map((x) => <Tree key={x} x={x} y={640} s={0.85} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />)}
      <rect x={-60} y={620} width={2040} height={520} fill={night ? "#16314a" : "#5b9db0"} />
      {Array.from({length: 22}, (_, i) => <line key={i} x1={((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.4) % 1980) - 30} y1={645 + (i % 6) * 22} x2={((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.4) % 1980) + 40} y2={645 + (i % 6) * 22} stroke="#d8f0f5" strokeWidth={4} opacity={0.4} />)}
      <Box x={-60} y={BASE - 20} w={2040} h={300} fill={night ? "#46444a" : "#a49c90"} r={0} />
      <line x1={-60} y1={BASE - 150} x2={1980} y2={BASE - 150} stroke={night ? "#8b8a92" : "#e5e0d4"} strokeWidth={22} />
      {Array.from({length: 18}, (_, i) => <Box key={i} x={20 + i * 112} y={BASE - 150} w={26} h={134} fill={night ? "#73727a" : "#d8d2c4"} sw={3} />)}
      <Box x={150} y={BASE - 330} w={170} h={70} fill="#2a5fae" />
      <text x={235} y={BASE - 282} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff" fontFamily="Be Vietnam Pro, sans-serif">CẦU</text>
      <line x1={235} y1={BASE - 260} x2={235} y2={BASE - 10} stroke={LINE} strokeWidth={10} />
    </g>
  );
};

const Field: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={560} color={night ? "#18263c" : "#82ac84"} seed={spec.seed} k="h" />
      <Ground y={580} fill={night ? "#1d3529" : "#93b44d"} />
      {Array.from({length: 5}, (_, r) =>
        Array.from({length: 34}, (_, i) => {
          const x = i * 60 + (r % 2) * 30;
          const y = 610 + r * 40;
          const sw = Math.sin(frame / 20 + i + r) * 4;
          return <path key={`${r}-${i}`} d={`M ${x - 10} ${y} q 6 -20 ${sw - 2} -30 M ${x} ${y} q 0 -22 ${sw + 4} -36 M ${x + 10} ${y} q -2 -18 ${sw + 10} -26`} fill="none" stroke={night ? "#3f6a45" : "#d8c65a"} strokeWidth={3} />;
        }),
      )}
      <rect x={-60} y={BASE - 20} width={2040} height={300} fill={night ? "#32281f" : "#a97c52"} />
      <Palm x={150} y={640} s={0.7} frame={frame} />
      <Palm x={1760} y={650} s={0.85} frame={frame} />
    </g>
  );
};

const Water: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={530} color={night ? "#15233a" : "#6e9b6c"} seed={spec.seed} k="h" />
      <rect x={-60} y={540} width={2040} height={300} fill={night ? "#142c45" : "#62a2b3"} />
      {Array.from({length: 34}, (_, i) => {
        const x = ((rnd(spec.seed, `wx${i}`) * 1900 + frame * (0.8 + (i % 3) * 0.4)) % 1980) - 30;
        return <line key={i} x1={x} y1={570 + (i % 9) * 22} x2={x + 60} y2={570 + (i % 9) * 22} stroke="#dff2f6" strokeWidth={4} opacity={0.35} />;
      })}
      <Ground y={BASE - 56} fill={night ? "#2d2a22" : "#a98a5c"} />
      <Banana x={130} frame={frame} />
      <Tree x={1770} y={780} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
      {[340, 420, 1420, 1500, 1560].map((x) => <path key={x} d={`M ${x} ${BASE - 50} q -8 -60 -22 -90 M ${x} ${BASE - 50} q 2 -70 12 -112 M ${x} ${BASE - 50} q 14 -46 34 -70`} fill="none" stroke={night ? "#35603f" : "#4f8a45"} strokeWidth={6} />)}
    </g>
  );
};

export const Grave: React.FC<{x: number; y: number; s?: number; frame: number; incense?: boolean}> = ({x, y, s = 1, frame, incense}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Path d="M -120 0 Q -100 -76 0 -80 Q 100 -76 120 0 Z" fill="#7e6347" />
    <Path d="M -44 -40 L -44 -150 Q 0 -196 44 -150 L 44 -40 Z" fill="#a9aaa4" />
    <line x1={-20} y1={-122} x2={20} y2={-122} stroke={LINE} strokeWidth={5} />
    <line x1={-14} y1={-96} x2={14} y2={-96} stroke={LINE} strokeWidth={5} />
    {incense && <IncenseBowl x={0} y={0} frame={frame} s={0.65} />}
  </g>
);

const Graveyard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={580} color={night ? "#152138" : "#6c926c"} seed={spec.seed} k="h" />
      <Ground y={600} fill={night ? "#22302a" : "#869a57"} />
      <Tree x={1780} y={680} s={1.25} frame={frame} leaf={night ? "#17302c" : "#4a7a45"} />
      {[[230, 660, 0.55], [520, 650, 0.5], [860, 640, 0.45], [1230, 655, 0.52], [380, 760, 0.8], [1040, 750, 0.75], [1520, 770, 0.85]].map(([x, y, s], i) => <Grave key={i} x={x} y={y} s={s} frame={frame} incense={i > 4} />)}
      <Bush x={90} y={790} fill={night ? "#1f3a30" : "#5c8c41"} />
    </g>
  );
};

const Shrine: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Hills y={620} color={night ? "#162238" : "#7aa474"} seed={spec.seed} k="h" />
      <Ground y={BASE - 76} fill={night ? "#2c261f" : "#a98560"} />
      {/* banyan */}
      <g>
        <Path d={`M 360 ${BASE - 60} Q 420 560 380 330 L 580 330 Q 530 560 640 ${BASE - 60} Z`} fill="#5d4533" />
        <g fill={night ? "#173029" : "#3f7340"} stroke={LINE} strokeWidth={4}>
          {[[200, 300, 150], [420, 190, 200], [700, 270, 170], [560, 330, 130], [300, 380, 100]].map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} />)}
        </g>
        {[180, 260, 640, 730, 800].map((x, i) => <path key={x} d={`M ${x} 360 q ${Math.sin(frame / 40 + i) * 10} 120 0 ${230 + i * 20}`} fill="none" stroke="#6b513c" strokeWidth={6} />)}
      </g>
      <g>
        <Box x={1090} y={BASE - 360} w={420} h={300} fill={night ? "#6b5a45" : "#e3d3ae"} />
        <Path d={`M 1030 ${BASE - 350} Q 1130 ${BASE - 440} 1300 ${BASE - 500} Q 1470 ${BASE - 440} 1570 ${BASE - 350} Z`} fill="#8f3b2c" />
        <Box x={1180} y={BASE - 300} w={240} h={200} fill="#241611" />
        <Glow id={`${uid}g`} x={1300} y={BASE - 150} r={230} opacity={0.5} />
        <IncenseBowl x={1300} y={BASE - 108} frame={frame} />
        <Box x={1160} y={BASE - 108} w={280} h={22} fill="#8c2f24" />
        <Box x={1060} y={BASE - 60} w={480} h={26} fill="#8d7e6c" />
      </g>
    </g>
  );
};

const FuneralTent: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Ground y={BASE - 90} fill={night ? "#352a22" : "#b28660"} />
      <Tree x={150} y={750} frame={frame} leaf={night ? "#1b3630" : "#4e8a45"} />
      {(spec.floors ?? 1) > 1 ? (
        <g>
          <House x={1290} w={560} h={300} wall={night ? "#6b6048" : "#ecd08a"} roof={night ? "#4a2a26" : "#c0472f"} lit={night} base={BASE - 330} />
          <House x={1290} w={560} h={250} wall={night ? "#6b6048" : "#ecd08a"} roof={night ? "#6b6048" : "#f3e3b8"} lit={night} base={BASE - 80} />
        </g>
      ) : (
        <House x={1230} w={500} h={250} wall={night ? "#554c44" : "#d9cba8"} roof={night ? "#352a2c" : "#8d7766"} lit={night} base={BASE - 80} />
      )}
      <Path d="M 150 250 L 1260 250 L 1310 340 L 100 340 Z" fill="#3667b5" />
      {Array.from({length: 19}, (_, i) => <path key={i} d={`M ${100 + i * 63.7} 340 q 32 52 64 0 Z`} fill={i % 2 ? "#e8e6dd" : "#3667b5"} stroke={LINE} strokeWidth={3} />)}
      {[170, 640, 1230].map((x) => <line key={x} x1={x} y1={340} x2={x} y2={BASE - 80} stroke="#c9ccd2" strokeWidth={14} />)}
      <Altar x={430} w={420} frame={frame} uid={uid} />
      {[880, 960, 1040, 1120].map((x, i) => <Box key={x} x={x} y={BASE - 166 + (i % 2) * 10} w={58} h={90} fill={i % 2 ? "#c23b34" : "#3667b5"} />)}
    </g>
  );
};

const Market: SetFC = ({spec, frame, uid}) => (
  <g>
    <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
    <Ground y={BASE - 90} fill={spec.time === "night" ? "#342c27" : "#b79672"} />
    {[90, 560, 1030, 1500].map((x, i) => {
      const c = pick(spec.seed, `a${i}`, ["#c0493d", "#3f77a8", "#d29a3a", "#548a5a"]);
      return (
        <g key={x}>
          {[x + 20, x + 350].map((px) => <line key={px} x1={px} y1={420} x2={px} y2={BASE - 80} stroke="#6b513c" strokeWidth={14} />)}
          <Path d={`M ${x - 20} 430 L ${x + 40} 320 L ${x + 330} 320 L ${x + 390} 430 Z`} fill={c} />
          {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${x - 20 + k * 68.3} 430 q 34 44 68 0 Z`} fill={k % 2 ? "#efe9dc" : c} stroke={LINE} strokeWidth={3} />)}
          <Box x={x + 10} y={BASE - 220} w={350} h={142} fill="#8b6442" />
          {Array.from({length: 7}, (_, k) => <circle key={k} cx={x + 46 + k * 46} cy={BASE - 238} r={25} fill={pick(spec.seed, `f${i}${k}`, ["#e0a23a", "#7fa84a", "#c8513f", "#e6dcc0"])} stroke={LINE} strokeWidth={3} />)}
        </g>
      );
    })}
  </g>
);

const Beach: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <rect x={-60} y={540} width={2040} height={240} fill={night ? "#122b47" : "#3f93b8"} />
      {Array.from({length: 26}, (_, i) => {
        const x = ((rnd(spec.seed, `wx${i}`) * 1900 + frame * 1.1) % 1980) - 30;
        return <path key={i} d={`M ${x} ${570 + (i % 8) * 24} q 22 -10 44 0`} fill="none" stroke="#e6f6f9" strokeWidth={4} opacity={0.5} />;
      })}
      <Ground y={BASE - 70} fill={night ? "#4a4234" : "#e3c88c"} />
      <Palm x={170} y={800} s={1.05} frame={frame} />
      <Palm x={1750} y={790} frame={frame} />
      <Palm x={1580} y={760} s={0.7} frame={frame} />
    </g>
  );
};

/** Inside a car, seen from behind the two front seats looking out the windscreen (Vietnam LHD: steering wheel on the left). */
const VehicleCab: SetFC = ({spec, frame, uid}) => {
  const steerDeg = Math.sin(frame * 0.14) * 5;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}s`} />
      <Ground y={560} fill={spec.time === "night" ? "#1b1a20" : "#8c5238"} />
      <path d="M 915 560 L 1005 560 L 1560 800 L 360 800 Z" fill={spec.time === "night" ? "#23252d" : "#55565c"} stroke={LINE} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => {
        const k = ((i + (frame % 40) / 40) / 4) ** 2;
        return <rect key={i} x={960 - 9 * k - 1} y={564 + 200 * k} width={18 * k + 2} height={36 * k + 3} fill="#e9e5d2" />;
      })}
      <Rows frame={frame} time={spec.time} leaf={leafOf(spec.time)} />
      <rect x={-60} y={-60} width={2040} height={1200} fill="#1c1a1f" opacity={0.1} />
      {/* Cabin roof, A-pillars & windshield frame */}
      <path d="M -60 -60 H 1980 V 1140 H -60 Z M 240 105 H 1680 L 1785 758 H 135 Z" fillRule="evenodd" fill="#3f3c42" />
      <Path d="M 240 105 H 1680 L 1785 758 H 135 Z" sw={14} />
      {/* Rear-view mirror & dangling red luck charm */}
      <Box x={850} y={114} w={220} h={66} fill="#252428" r={18} />
      <g transform={`rotate(${Math.sin(frame / 14) * 7} 960 180)`}>
        <line x1={960} y1={180} x2={960} y2={258} stroke="#d8b25a" strokeWidth={3} />
        <path d="M 960 252 l 22 24 -22 28 -22 -28 Z" fill="#b8322c" stroke={LINE} strokeWidth={3} />
      </g>
      {/* Full-width automotive dashboard cleanly below windshield */}
      <Box x={-60} y={DASH} w={2040} h={390} fill="#2e2b31" r={36} />
      <path d={`M 80 ${DASH + 18} H 1840`} stroke="#45414a" strokeWidth={6} strokeLinecap="round" />
      {/* Driver-side instrument cluster hood (left, Vietnam LHD) */}
      <path d={`M 435 ${DASH + 10} Q 455 ${DASH - 42} 610 ${DASH - 44} Q 765 ${DASH - 42} 785 ${DASH + 10} Z`} fill="#242227" stroke={LINE} strokeWidth={5} />
      <circle cx={555} cy={DASH - 4} r={26} fill="#14161c" stroke="#4d5260" strokeWidth={3} />
      <circle cx={665} cy={DASH - 4} r={26} fill="#14161c" stroke="#4d5260" strokeWidth={3} />
      <line x1={555} y1={DASH - 4} x2={568} y2={DASH - 18} stroke="#e0664a" strokeWidth={3} strokeLinecap="round" />
      <line x1={665} y1={DASH - 4} x2={676} y2={DASH - 14} stroke="#6bc59c" strokeWidth={3} strokeLinecap="round" />
      {/* Center radio / console & gear lever */}
      <Box x={855} y={DASH + 34} w={210} h={62} fill="#1f1d22" r={10} />
      <circle cx={890} cy={DASH + 65} r={10} fill="#3a3740" stroke={LINE} strokeWidth={2} />
      <circle cx={1030} cy={DASH + 65} r={10} fill="#3a3740" stroke={LINE} strokeWidth={2} />
      <rect x={918} y={DASH + 52} width={84} height={26} rx={4} fill="#18272e" stroke="#49545e" strokeWidth={2} />
      {/* Passenger-side glovebox */}
      <Box x={1150} y={DASH + 44} w={420} h={98} fill="#27242a" r={14} />
      <rect x={1315} y={DASH + 60} width={90} height={14} rx={5} fill="#46424c" stroke={LINE} strokeWidth={2.5} />
      {/* Driver steering wheel on LEFT (cx=610, cy=835, r=104) — directly aligned with left driver's hands! */}
      <g transform={`rotate(${steerDeg.toFixed(2)} 610 835)`}>
        <circle cx={610} cy={835} r={104} fill="none" stroke="#151419" strokeWidth={24} />
        <circle cx={610} cy={835} r={104} fill="none" stroke="#36333c" strokeWidth={5} strokeDasharray="110 550" strokeDashoffset={-30} />
        {/* 3 steering spokes + horn hub */}
        <line x1={516} y1={842} x2={704} y2={842} stroke="#19181d" strokeWidth={20} strokeLinecap="round" />
        <line x1={610} y1={845} x2={610} y2={932} stroke="#19181d" strokeWidth={20} strokeLinecap="round" />
        <circle cx={610} cy={840} r={30} fill="#1f1d24" stroke="#3c3944" strokeWidth={4} />
        <circle cx={610} cy={840} r={10} fill="#5c5866" />
      </g>
    </g>
  );
};
const DASH = 758;

/** Floating purple water hyacinths (bè lục bình tím) drifting UPSTREAM (right -> left). */
const HyacinthRaft: React.FC<{y: number; frame: number; seed: number; count?: number; night: boolean}> = ({y, frame, seed, count = 9, night}) => (
  <g>
    {Array.from({length: count}, (_, i) => {
      const span = 2240;
      const baseX = ((rnd(seed, `hx${i}`) * span - frame * (0.65 + (i % 3) * 0.18)) % span + span) % span - 160;
      const dy = (i % 4) * 26 + Math.sin(frame / 28 + i * 1.3) * 4;
      const sc = 0.72 + (i % 3) * 0.24;
      const leaf = night ? "#1b4436" : "#2e6d47";
      const flower = night ? "#8d58b8" : "#a86cd8";
      return (
        <g key={i} transform={`translate(${baseX} ${y + dy}) scale(${sc})`}>
          <ellipse cx={0} cy={8} rx={44} ry={13} fill={leaf} stroke={LINE} strokeWidth={3} />
          <ellipse cx={-22} cy={4} rx={22} ry={10} fill={night ? "#235443" : "#3a8456"} stroke={LINE} strokeWidth={2.5} />
          <ellipse cx={22} cy={6} rx={20} ry={9} fill={night ? "#15362b" : "#25583a"} stroke={LINE} strokeWidth={2.5} />
          {/* purple water hyacinth flower spike */}
          <ellipse cx={-4} cy={-10} rx={8} ry={13} fill={flower} stroke={LINE} strokeWidth={2} />
          <ellipse cx={8} cy={-7} rx={7} ry={10} fill="#b882e4" stroke={LINE} strokeWidth={2} />
          <circle cx={-4} cy={-12} r={3} fill="#f2d26b" />
        </g>
      );
    })}
  </g>
);

/** Lush Mekong nipa palm frond cluster (bụi dừa nước miền Tây uốn cong tự nhiên). */
const NipaCluster: React.FC<{x: number; y: number; s?: number; frame: number; night: boolean}> = ({x, y, s = 1, frame, night}) => {
  const sway = Math.sin(frame / 36 + x * 0.01) * 2.2;
  const c1 = night ? "#122b23" : "#255839";
  const c2 = night ? "#1c3e32" : "#34724a";
  const rib = night ? "#0b1a15" : "#1c4029";
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      {[-62, -36, -12, 14, 38, 62].map((deg, idx) => {
        const dx = deg * 4.1;
        const h = idx === 2 || idx === 3 ? 255 : idx === 1 || idx === 4 ? 225 : 185;
        return (
          <g key={deg}>
            <path
              d={`M 0 0 Q ${dx * 0.48} ${-h * 0.82} ${dx} ${-h * 0.68} Q ${dx * 0.56} ${-h * 0.45} 12 0 Z`}
              fill={idx % 2 === 0 ? c1 : c2}
              stroke={LINE}
              strokeWidth={3}
            />
            <path
              d={`M 4 -4 Q ${dx * 0.5} ${-h * 0.66} ${dx * 0.94} ${-h * 0.67}`}
              fill="none"
              stroke={rib}
              strokeWidth={3}
              opacity={0.7}
            />
          </g>
        );
      })}
      <ellipse cx={0} cy={4} rx={58} ry={16} fill={c1} stroke={LINE} strokeWidth={3} />
    </g>
  );
};

/** 1) Mekong Delta Canal (Rạch Mưng Lớn) — nipa palms, dark water, moon reflection, upstream water hyacinths, wooden jetty. */
const MekongCanal: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const waterTop = 530;
  const waterColor = blood ? "#23121b" : night ? "#0e1d2b" : dusk ? "#3a2d3a" : "#2f5f68";
  const reflColor = blood ? "#c83232" : night ? "#cfe4ff" : "#f5c57a";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}ms`} noMoon={blood} />
      {/* distant Mekong tree line */}
      <path d={`M -40 ${waterTop} Q 260 450 540 490 T 1180 475 T 1960 495 V ${waterTop + 20} H -40 Z`} fill={night ? "#0e1c1a" : dusk ? "#2d282c" : "#2d5239"} />
      {/* canal water */}
      <rect x={-40} y={waterTop} width={2000} height={360} fill={waterColor} />
      {/* shimmering moon reflection on dark water */}
      {(night || dusk || blood) && (
        <g opacity={blood ? 0.55 : 0.4}>
          {Array.from({length: 11}, (_, i) => {
            const w = 150 - i * 8 + Math.sin(frame / 16 + i) * 14;
            return <rect key={i} x={960 - w / 2} y={waterTop + 22 + i * 24} width={w} height={8} rx={4} fill={reflColor} opacity={0.65 - i * 0.04} />;
          })}
        </g>
      )}
      {/* water ripples */}
      {Array.from({length: 14}, (_, i) => {
        const x = ((i * 155 - frame * 0.9) % 2040 + 2040) % 2040 - 60;
        return <path key={i} d={`M ${x} ${waterTop + 40 + (i % 5) * 48} q 36 -8 72 0`} fill="none" stroke={reflColor} strokeWidth={3} opacity={0.22} />;
      })}
      {/* upstream floating water hyacinths — strictly inside canal water above the wooden pier */}
      <HyacinthRaft y={waterTop + 56} frame={frame} seed={spec.seed} count={9} night={night || dusk} />
      {/* nipa palms framing both banks */}
      <NipaCluster x={90} y={waterTop + 130} s={1.15} frame={frame} night={night || dusk} />
      <NipaCluster x={290} y={waterTop + 95} s={0.85} frame={frame} night={night || dusk} />
      <NipaCluster x={1820} y={waterTop + 135} s={1.2} frame={frame} night={night || dusk} />
      <NipaCluster x={1610} y={waterTop + 95} s={0.88} frame={frame} night={night || dusk} />
      {/* muddy riverbank + wooden landing planks at DRAWN_FEET */}
      <Ground y={BASE - 76} fill={night ? "#1d2420" : dusk ? "#3b3228" : "#5a4d3a"} />
      <Box x={-40} y={BASE - 36} w={2000} h={48} fill={night ? "#36271d" : "#6b4c33"} />
      {[120, 420, 720, 1020, 1320, 1620].map((px) => (
        <line key={px} x1={px} y1={BASE - 36} x2={px - 18} y2={BASE + 12} stroke={LINE} strokeWidth={4} opacity={0.5} />
      ))}
    </g>
  );
};

/** 2) Mekong Stilt House (Nhà sàn mái lá bên bến rạch của ông Sáu). */
const StiltHouse: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const waterY = 670;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}sh`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      <path d={`M -40 ${waterY} Q 340 570 760 610 T 1560 585 T 1960 610 V ${waterY + 20} H -40 Z`} fill={night ? "#0e1d1a" : "#2f533a"} />
      {/* dark canal water under the stilts */}
      <rect x={-40} y={waterY} width={2000} height={220} fill={night ? "#0d1b28" : dusk ? "#332938" : "#2c5a63"} />
      <HyacinthRaft y={waterY + 38} frame={frame} seed={spec.seed + 7} count={7} night={night || dusk} />
      {/* wooden stilts standing in the canal */}
      {[490, 660, 840, 1060, 1260, 1430].map((sx) => (
        <Box key={sx} x={sx} y={560} w={24} h={240} fill={night ? "#32231a" : "#5c3f2b"} />
      ))}
      {/* stilt house body (wooden slats + ragged thatch roof) */}
      <Box x={470} y={330} w={990} h={245} fill={night ? "#463527" : "#7c5e44"} />
      {Array.from({length: 14}, (_, i) => (
        <line key={i} x1={490 + i * 70} y1={330} x2={490 + i * 70} y2={575} stroke={LINE} strokeWidth={2.5} opacity={0.35} />
      ))}
      {/* open doorway & warm oil lamp glow inside */}
      <Box x={770} y={390} w={170} h={185} fill={night ? "#2b1d12" : "#3f2e22"} />
      <Box x={1090} y={400} w={160} h={110} fill={night ? "#c98b3c" : "#5e7a8c"} />
      {lampOn(spec) && (
        <g>
          <Glow id={`${uid}sl`} x={855} y={455} r={240} color="#ffaa4c" opacity={0.58} />
          <circle cx={855} cy={435} r={10} fill="#ffe69a" />
        </g>
      )}
      {/* tattered nipa-leaf thatch roof */}
      <Path d="M 410 345 L 540 165 H 1390 L 1525 345 Q 1340 365 1170 342 Q 960 368 760 344 Q 580 362 410 345 Z" fill={night ? "#362b21" : "#6c563b"} sw={6} />
      {[560, 720, 880, 1040, 1200, 1360].map((rx) => (
        <line key={rx} x1={rx} y1={170} x2={rx - 20} y2={342} stroke={LINE} strokeWidth={3} opacity={0.35} />
      ))}
      {/* wooden porch & ladder steps leading down to the canal dock */}
      <Box x={440} y={565} w={1040} h={26} fill={night ? "#3e2d20" : "#6e4e35"} />
      <Path d="M 790 590 L 730 855 H 950 L 910 590 Z" fill={night ? "#3b2a1e" : "#6a4c34"} />
      {[640, 695, 750, 805].map((sy) => (
        <line key={sy} x1={745} y1={sy} x2={935} y2={sy} stroke={LINE} strokeWidth={5} />
      ))}
      <NipaCluster x={140} y={760} s={1.15} frame={frame} night={night || dusk} />
      <NipaCluster x={1790} y={770} s={1.2} frame={frame} night={night || dusk} />
      {/* foreground wooden dock */}
      <Ground y={BASE - 76} fill={night ? "#2b1f17" : "#5e432d"} />
      <Box x={-40} y={BASE - 40} w={2000} h={52} fill={night ? "#3a2a1e" : "#705036"} />
    </g>
  );
};

/** 3) Inside Mekong Stilt House (vách lá nứa, mùng rách đung đưa, cửa sổ nhìn ra rạch & trăng). */
const StiltInterior: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const sway = Math.sin(frame / 28) * 6;
  return (
    <g>
      <Room wall={night ? "#463729" : "#6c563d"} low={night ? "#31241a" : "#523d2b"} floor={night ? "#3d2c1f" : "#6c4e35"} planks />
      {/* vertical bamboo/thatch wall texture */}
      {Array.from({length: 24}, (_, i) => (
        <line key={i} x1={i * 84} y1={0} x2={i * 84} y2={BASE - 80} stroke={LINE} strokeWidth={2} opacity={0.22} />
      ))}
      {/* wide wooden window looking out onto dark canal + moon */}
      <Box x={640} y={130} w={640} h={340} fill={night ? "#0f1e30" : "#5e869c"} />
      <rect x={640} y={350} width={640} height={120} fill={night ? "#0a1622" : "#2e5c66"} />
      {night && <circle cx={1120} cy={220} r={42} fill={spec.props?.includes("blood_moon") ? "#c83232" : "#e8f0ff"} opacity={0.9} />}
      <Box x={640} y={130} w={640} h={340} fill="none" stroke="#3a2618" sw={16} />
      {[800, 960, 1120].map((wx) => <line key={wx} x1={wx} y1={130} x2={wx} y2={470} stroke="#3a2618" strokeWidth={8} />)}
      {/* torn mosquito net hanging & swaying on the left */}
      <g transform={`translate(210 70) rotate(${sway * 0.25})`}>
        <Path d={`M -40 0 H 250 L ${270 + sway} 590 Q 140 540 80 610 L ${-55 + sway} 570 Z`} fill="#d8d4c8" opacity={0.42} sw={3} />
        <line x1={-40} y1={0} x2={250} y2={0} stroke="#523a28" strokeWidth={10} />
      </g>
      {/* wooden ceiling beams + horizontal bamboo trim */}
      <Box x={-40} y={0} w={2000} h={42} fill={night ? "#2b1e15" : "#4e3726"} />
      {[320, 1600].map((bx) => <Box key={bx} x={bx - 16} y={40} w={32} h={BASE - 40} fill={night ? "#332419" : "#5a402c"} />)}
      {/* low wooden tea table & detailed ceramic teapot + cups */}
      <Table x={1350} w={320} h={94} />
      <g transform={`translate(1465 ${BASE - 114})`}>
        <ellipse cx={0} cy={4} rx={26} ry={20} fill="#7e4f34" stroke={LINE} strokeWidth={3} />
        <path d="M 24 -2 Q 42 -12 40 -22" fill="none" stroke="#7e4f34" strokeWidth={7} strokeLinecap="round" />
        <path d="M -24 -4 Q -42 -4 -40 8 Q -38 18 -22 12" fill="none" stroke={LINE} strokeWidth={5} />
        <ellipse cx={0} cy={-16} rx={15} ry={6} fill="#966343" stroke={LINE} strokeWidth={3} />
        <circle cx={0} cy={-24} r={5} fill="#966343" stroke={LINE} strokeWidth={2.5} />
      </g>
      <Box x={1532} y={BASE - 114} w={22} h={20} fill="#d9d1c0" r={4} />
      <Box x={1566} y={BASE - 114} w={22} h={20} fill="#d9d1c0" r={4} />
      {/* warm oil lamp hanging from timber beam */}
      <HangLamp x={960} y={96} frame={frame} id={`${uid}si`} on={lampOn(spec)} />
    </g>
  );
};

/** 4) Khmer Pagoda & Ancient Stupas (Chùa Khmer mái cong vàng chóp nhọn + cây thốt nốt + tháp cốt). */
const KhmerPagoda: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const gold = night ? "#7c6028" : dusk ? "#b58536" : "#d8a842";
  const roof = night ? "#4a2420" : "#8f3829";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}kp`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {/* tall sugar palms (cây thốt nốt) */}
      <Palm x={170} y={840} s={1.2} frame={frame} />
      <Palm x={1750} y={850} s={1.25} frame={frame} />
      <Palm x={1560} y={810} s={0.9} frame={frame} />
      {/* Khmer pagoda main hall */}
      <Box x={560} y={460} w={800} h={390} fill={night ? "#5b4c39" : "#b89f78"} />
      {/* carved ornate columns */}
      {[620, 740, 860, 1060, 1180, 1300].map((cx) => (
        <Box key={cx} x={cx} y={460} w={28} h={390} fill={gold} />
      ))}
      <Box x={895} y={560} w={130} h={290} fill={night ? "#261a14" : "#4a2d1d"} />
      {/* tiered curved Khmer roofs with golden Naga horns & tall central spire */}
      <Path d="M 440 475 Q 540 450 610 365 H 1310 Q 1380 450 1480 475 Z" fill={roof} sw={6} />
      <Path d="M 520 375 Q 610 350 680 275 H 1240 Q 1310 350 1400 375 Z" fill={roof} sw={6} />
      <Path d="M 610 285 Q 760 220 960 155 Q 1160 220 1310 285 Z" fill={gold} sw={5} />
      {/* central golden spire (tháp nhọn) */}
      <Path d="M 940 165 L 960 45 L 980 165 Z" fill={gold} sw={4} />
      {/* ancient mossy Khmer stupa (tháp cốt) on the left */}
      <g transform="translate(270 855)">
        <Box x={-70} y={-90} w={140} h={90} fill={night ? "#3d3d38" : "#78756a"} />
        <Path d="M -52 -90 L -26 -210 L 0 -275 L 26 -210 L 52 -90 Z" fill={night ? "#464840" : "#898578"} sw={4} />
      </g>
      <Ground y={BASE - 76} fill={night ? "#2b2a26" : "#7f7256"} />
      <Box x={520} y={BASE - 76} w={880} h={34} fill={night ? "#4a4339" : "#9c8d72"} />
    </g>
  );
};

/** 5) Swamp Shrine (Miếu Âm Nương giữa bưng hoang dưới gốc cây gòn cổ thụ). */
const SwampShrine: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}ss`} noMoon={Boolean(spec.props?.includes("blood_moon"))} />
      {/* flooded marsh / reeds background */}
      <rect x={-40} y={620} width={2000} height={240} fill={night ? "#101e24" : dusk ? "#332c36" : "#3a5f5d"} />
      <NipaCluster x={150} y={760} s={1.05} frame={frame} night={night || dusk} />
      <NipaCluster x={1780} y={770} s={1.15} frame={frame} night={night || dusk} />
      {/* gnarled ancient kapok tree (cây gòn cổ thụ) on the right */}
      <g transform="translate(1410 850)">
        <Path d="M -95 0 Q -60 -220 -70 -440 L -190 -590 M -50 -410 L 20 -610 M 70 0 Q 55 -210 68 -430 L 185 -570" fill={night ? "#231c18" : "#4b392c"} sw={16} />
        <Path d="M -95 0 Q -58 -220 -68 -430 H 68 Q 55 -210 90 0 Z" fill={night ? "#2a211c" : "#554032"} sw={6} />
        <ellipse cx={-30} cy={-580} rx={270} ry={130} fill={night ? "#14261f" : "#2f5737"} stroke={LINE} strokeWidth={5} />
        <ellipse cx={120} cy={-520} rx={190} ry={105} fill={night ? "#101f19" : "#27492e"} stroke={LINE} strokeWidth={5} />
      </g>
      {/* mossy vine-covered Miếu Âm Nương */}
      <g transform="translate(650 855)">
        <Box x={-190} y={-50} w={380} h={55} fill={night ? "#3c3b36" : "#7a766b"} />
        <Box x={-155} y={-340} w={310} h={290} fill={night ? "#4a4338" : "#8b7f69"} />
        {/* moss & creeping vines */}
        <path d="M -155 -340 Q -120 -260 -130 -180 M 120 -340 Q 95 -240 135 -150" fill="none" stroke={night ? "#1d402b" : "#3a7347"} strokeWidth={12} />
        {/* inner niche with clay statue & ash bowl */}
        <Box x={-95} y={-285} w={190} h={175} fill="#1b1412" />
        <circle cx={0} cy={-218} r={20} fill="#7d6654" stroke={LINE} strokeWidth={3} />
        <Path d="M -26 -150 Q 0 -202 26 -150 Z" fill="#6b5646" sw={3} />
        <IncenseBowl x={0} y={-110} frame={frame} s={0.95} />
        {/* curved mossy tiled roof */}
        <Path d="M -230 -330 Q -120 -380 0 -465 Q 120 -380 230 -330 Z" fill={night ? "#362520" : "#6c392c"} sw={6} />
        {lampOn(spec) && <Glow id={`${uid}msl`} x={0} y={-170} r={210} color="#d94e34" opacity={0.34} />}
      </g>
      <Ground y={BASE - 76} fill={night ? "#1c241d" : "#4b5139"} />
    </g>
  );
};

// ── Highland / Ethnic Mountain & Deep Jungle helpers ─────────────────────────

/** Layered organic highland mountain range (dãy núi trùng điệp Tây Bắc / Trường Sơn + dải sương thung lũng). */
const MountainPeaks: React.FC<{night: boolean; dusk: boolean; frame: number; uid: string}> = ({night, dusk, frame, uid}) => {
  const far = night ? "#151d36" : dusk ? "#593b47" : "#62849d";
  const mid = night ? "#1b273d" : dusk ? "#442f39" : "#456b74";
  const near = night ? "#152625" : dusk ? "#2d2a2f" : "#305844";
  const mist = night ? "#9cb2d4" : dusk ? "#f2c8a4" : "#eef6fa";
  const drift = Math.sin(frame / 65) * 34;
  return (
    <g>
      {/* Distant organic layered peaks */}
      <path d="M -60 660 Q 70 360 175 295 Q 255 245 365 405 Q 485 215 610 225 Q 740 240 875 395 Q 1035 190 1180 205 Q 1335 225 1475 375 Q 1615 245 1745 255 Q 1865 270 1980 410 V 680 H -60 Z" fill={far} />
      {/* Valley mist ribbon between far & mid ridges */}
      <ellipse cx={480 + drift} cy={455} rx={520} ry={46} fill={mist} opacity={night ? 0.14 : 0.28} />
      <ellipse cx={1420 - drift * 0.8} cy={425} rx={560} ry={52} fill={mist} opacity={night ? 0.14 : 0.26} />
      {/* Mid ridge */}
      <path d="M -60 720 Q 110 420 245 395 Q 375 375 505 495 Q 665 340 810 350 Q 950 365 1085 485 Q 1245 330 1405 345 Q 1560 365 1705 470 Q 1845 365 1980 375 V 740 H -60 Z" fill={mid} />
      {/* Near forested mountain slopes */}
      <path d="M -60 790 Q 260 540 620 605 T 1340 570 T 1980 615 V 820 H -60 Z" fill={near} />
      <linearGradient id={`${uid}hm`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={mist} stopOpacity={0} />
        <stop offset="55%" stopColor={mist} stopOpacity={night ? 0.16 : 0.24} />
        <stop offset="100%" stopColor={mist} stopOpacity={0} />
      </linearGradient>
      <rect x={-60} y={480} width={2040} height={240} fill={`url(#${uid}hm)`} />
    </g>
  );
};

/** Tall highland pine / jungle conifer silhouette (cây thông / sa mộc núi cao). */
const MountainPine: React.FC<{x: number; y: number; s?: number; frame: number; fill: string}> = ({x, y, s = 1, frame, fill}) => {
  const sway = Math.sin(frame / 44 + x * 0.02) * 1.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      <Box x={-10} y={-90} w={20} h={94} fill="#3f2b1e" sw={3} />
      <Path d="M -78 -70 L 0 -175 L 78 -70 Z" fill={fill} sw={4} />
      <Path d="M -64 -138 L 0 -240 L 64 -138 Z" fill={fill} sw={4} />
      <Path d="M -46 -202 L 0 -298 L 46 -202 Z" fill={fill} sw={4} />
    </g>
  );
};

/** 6) Highland Ethnic Village (Bản làng vùng cao — núi trùng điệp, ruộng bậc thang, nhà sàn gỗ mái tranh, hàng rào tre). */
const MountainVillage: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const pineC = night ? "#122620" : dusk ? "#23362a" : "#27573b";
  const wood = night ? "#3f2e22" : "#745238";
  const roof = night ? "#32281e" : "#6b5539";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}mv`} noMoon={blood} />
      <MountainPeaks night={night} dusk={dusk} frame={frame} uid={uid} />
      {/* Terraced rice fields on the right slope (ruộng bậc thang) */}
      <g>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M ${1120 - i * 50} ${655 + i * 32} Q ${1480} ${615 + i * 32} 1980 ${655 + i * 32} V ${695 + i * 32} H ${1120 - i * 50} Z`}
            fill={night ? (i % 2 ? "#1a2e22" : "#213728") : dusk ? (i % 2 ? "#6f5b30" : "#876c36") : (i % 2 ? "#598c44" : "#73a44a")}
            stroke={LINE}
            strokeWidth={3}
          />
        ))}
      </g>
      {/* Distant smaller stilt house on upper hill */}
      <g transform="translate(1320 620) scale(0.55)">
        {[0, 120, 240, 360].map((sx) => <Box key={sx} x={sx} y={60} w={18} h={110} fill={night ? "#2d2118" : "#533926"} />)}
        <Box x={-10} y={-85} w={400} h={150} fill={wood} />
        <Path d="M -55 -75 L 45 -210 H 345 L 445 -75 Z" fill={roof} sw={5} />
        {lampOn(spec) && <Box x={150} y={-35} w={76} h={64} fill="#ffbe5c" />}
      </g>
      {/* Main highland wooden stilt house (nhà sàn vùng cao mái khau cút) on left-center */}
      <g transform="translate(310 560)">
        {/* Sturdy timber stilts */}
        {[35, 195, 360, 520, 680].map((sx) => (
          <Box key={sx} x={sx} y={135} w={24} h={145} fill={night ? "#2b1f16" : "#503725"} />
        ))}
        {/* Bamboo cross-braces under stilts */}
        <line x1={48} y1={225} x2={690} y2={225} stroke={night ? "#36271c" : "#64462f"} strokeWidth={10} />
        {/* Woven bamboo & timber wall */}
        <Box x={18} y={-68} w={704} h={210} fill={wood} />
        {Array.from({length: 12}, (_, i) => (
          <line key={i} x1={42 + i * 58} y1={-66} x2={42 + i * 58} y2={140} stroke={LINE} strokeWidth={2.5} opacity={0.32} />
        ))}
        {/* Open doorway + warm hearth light glowing inside */}
        <Box x={245} y={-8} w={132} h={150} fill={night ? "#2a1b10" : "#3a291e"} />
        <Box x={475} y={-6} w={128} h={88} fill={lampOn(spec) ? "#d8923c" : "#5e7989"} />
        {lampOn(spec) && (
          <>
            <Glow id={`${uid}mvl`} x={312} y={56} r={220} color="#ff9f3c" opacity={0.52} />
            <Glow id={`${uid}mvw`} x={538} y={38} r={140} color="#ffb34c" opacity={0.4} />
          </>
        )}
        {/* Steep thatched highland roof with crossed Thai/Tay gable horns (khau cút) */}
        <Path d="M 105 -245 L 145 -185 M 145 -245 L 105 -185" stroke={night ? "#4a3829" : "#7d5b3e"} sw={8} />
        <Path d="M 605 -245 L 645 -185 M 645 -245 L 605 -185" stroke={night ? "#4a3829" : "#7d5b3e"} sw={8} />
        <Path d="M -52 -52 L 95 -215 H 645 L 792 -52 Q 620 -36 370 -48 Q 140 -36 -52 -52 Z" fill={roof} sw={6} />
        {[120, 220, 320, 420, 520, 620].map((rx) => (
          <line key={rx} x1={rx} y1={-208} x2={rx - 18} y2={-48} stroke={LINE} strokeWidth={3} opacity={0.32} />
        ))}
        {/* Chimney smoke drifting from roof */}
        <Smoke x={520} y={-212} frame={frame} h={150} phase={1.2} />
        {/* Wooden porch deck + bamboo ladder stairs */}
        <Box x={-16} y={132} w={768} h={24} fill={night ? "#36261a" : "#64462e"} />
        <Path d="M 248 156 L 196 280 H 336 L 314 156 Z" fill={night ? "#342419" : "#5f422c"} />
        {[184, 214, 244, 270].map((sy) => (
          <line key={sy} x1={212} y1={sy} x2={326} y2={sy} stroke={LINE} strokeWidth={5} />
        ))}
      </g>
      {/* Mountain pines & bamboo fence */}
      <MountainPine x={110} y={825} s={1.25} frame={frame} fill={pineC} />
      <MountainPine x={235} y={810} s={0.92} frame={frame} fill={pineC} />
      <MountainPine x={1765} y={830} s={1.3} frame={frame} fill={pineC} />
      <MountainPine x={1615} y={808} s={0.95} frame={frame} fill={pineC} />
      {/* Low bamboo fence along the back edge */}
      <g opacity={0.85}>
        <line x1={1080} y1={772} x2={1560} y2={772} stroke={night ? "#463626" : "#866b46"} strokeWidth={8} />
        <line x1={1080} y1={804} x2={1560} y2={804} stroke={night ? "#463626" : "#866b46"} strokeWidth={8} />
        {[1110, 1185, 1260, 1335, 1410, 1485, 1545].map((fx) => (
          <line key={fx} x1={fx} y1={748} x2={fx} y2={826} stroke={night ? "#3a2c1e" : "#785d3c"} strokeWidth={10} />
        ))}
      </g>
      {/* Red-earth highland trail at BASE */}
      <Ground y={BASE - 40} fill={night ? "#26211c" : dusk ? "#4e392a" : "#7a5b3e"} />
      <Path d={`M -60 ${BASE + 12} Q 460 ${BASE - 12} 960 ${BASE + 8} T 1980 ${BASE - 4} V 1140 H -60 Z`} fill={night ? "#2d251f" : dusk ? "#5c4230" : "#8e6b49"} sw={0} />
    </g>
  );
};

/** 7) Inside Highland Stilt House (Trong nhà sàn dân tộc — vách nứa, thổ cẩm, bắp ngô treo, gùi mây, bếp lửa giữa nhà). */
const HighlandInterior: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  return (
    <g>
      <Room wall={night ? "#3c2e22" : "#644d37"} low={night ? "#2c2017" : "#4b3827"} floor={night ? "#3a291d" : "#6c4e34"} planks />
      {/* Woven split-bamboo wall texture (vách nứa đan) */}
      {Array.from({length: 26}, (_, i) => (
        <line key={i} x1={i * 76} y1={0} x2={i * 76} y2={BASE} stroke={LINE} strokeWidth={2.2} opacity={0.25} />
      ))}
      {[180, 360, 540, 720].map((wy) => (
        <line key={wy} x1={-40} y1={wy} x2={1960} y2={wy} stroke={LINE} strokeWidth={3} opacity={0.22} />
      ))}
      {/* Heavy dark timber beams & ceiling rafters */}
      <Box x={-40} y={0} w={2000} h={46} fill={night ? "#241912" : "#453020"} />
      {[210, 1710].map((bx) => <Box key={bx} x={bx - 22} y={40} w={44} h={BASE - 40} fill={night ? "#2c1f16" : "#523926"} />)}
      {/* Hanging golden dried corn cobs & dried forest herb bundles (ngô khô & bó ngải treo gác bếp) */}
      {[340, 420, 500, 1420, 1500, 1580].map((cx, i) => (
        <g key={cx} transform={`translate(${cx} 46)`}>
          <line x1={0} y1={0} x2={0} y2={48} stroke="#8f754a" strokeWidth={3} />
          {i % 2 === 0 ? (
            <>
              <ellipse cx={-8} cy={78} rx={12} ry={34} fill="#d89d34" stroke={LINE} strokeWidth={3} />
              <ellipse cx={10} cy={84} rx={11} ry={30} fill="#e5b347" stroke={LINE} strokeWidth={3} />
            </>
          ) : (
            <Path d="M 0 46 L -18 118 M 0 46 L 0 124 M 0 46 L 18 116" stroke={night ? "#3c5434" : "#567844"} sw={6} />
          )}
        </g>
      ))}
      {/* Wooden window looking out at misty mountain peaks & moon */}
      <Box x={690} y={135} w={540} h={310} fill={night ? "#0e1a32" : "#6f9cb8"} />
      <path d="M 690 445 L 790 295 L 905 375 L 1045 265 L 1230 390 V 445 Z" fill={night ? "#19263c" : "#446872"} />
      {night && <circle cx={1115} cy={210} r={34} fill={spec.props?.includes("blood_moon") ? "#c83232" : "#edf2ff"} opacity={0.92} />}
      <Box x={690} y={135} w={540} h={310} fill="none" stroke="#3b2617" sw={16} />
      {[870, 1050].map((wx) => <line key={wx} x1={wx} y1={135} x2={wx} y2={445} stroke="#3b2617" strokeWidth={8} />)}
      {/* Ethnic brocade wall tapestry (tấm thổ cẩm treo vách trái) */}
      <g transform="translate(335 205)">
        <line x1={-16} y1={0} x2={236} y2={0} stroke="#5a3b24" strokeWidth={10} />
        <Box x={0} y={6} w={220} h={310} fill="#7e2424" />
        <rect x={16} y={24} width={188} height={24} fill="#1f2d3e" />
        <rect x={16} y={266} width={188} height={24} fill="#1f2d3e" />
        {[68, 128, 188].map((dy) => (
          <g key={dy}>
            <polygon points={`110,${dy} 152,${dy + 26} 110,${dy + 52} 68,${dy + 26}`} fill="#d8a238" stroke={LINE} strokeWidth={3} />
            <polygon points={`110,${dy + 12} 130,${dy + 26} 110,${dy + 40} 90,${dy + 26}`} fill="#2c7a72" />
          </g>
        ))}
      </g>
      {/* Woven rattan back-basket (gùi mây dân tộc) hanging on right post */}
      <g transform="translate(1525 460)">
        <Path d="M -52 -85 L 52 -85 L 36 62 Q 0 76 -36 62 Z" fill="#9c7344" sw={4} />
        {[-45, -10, 25].map((gy) => <line key={gy} x1={-44} y1={gy} x2={44} y2={gy} stroke={LINE} strokeWidth={2.5} opacity={0.45} />)}
        {[-22, 0, 22].map((gx) => <line key={gx} x1={gx} y1={-84} x2={gx * 0.72} y2={64} stroke={LINE} strokeWidth={2.5} opacity={0.45} />)}
      </g>
      {/* Central highland stilt-house hearth (bếp lửa giữa nhà sàn với kiềng 3 chân & nồi đen) */}
      <g transform={`translate(960 ${BASE - 10})`}>
        <Glow id={`${uid}hh`} x={0} y={-95} r={340} color="#ff8f32" opacity={night ? 0.56 : 0.34} />
        {/* Earthen/timber hearth box */}
        <Box x={-175} y={-36} w={350} h={52} fill="#4a372a" r={8} />
        <ellipse cx={0} cy={-26} rx={138} ry={22} fill="#261c17" stroke={LINE} strokeWidth={3} />
        {/* Crossed firewood logs */}
        <Path d="M -92 -18 L 88 -42 M -86 -42 L 94 -18" stroke="#5b3922" sw={16} />
        {/* Animated crackling flames */}
        <Flame x={-26} y={-34} s={1.15} frame={frame} phase={0.4} />
        <Flame x={22} y={-32} s={1.0} frame={frame} phase={2.1} />
        <Flame x={0} y={-36} s={1.35} frame={frame} phase={1.2} />
        {/* Iron tripod & hanging smoke */}
        <Path d="M -52 -24 L -32 -96 H 32 L 52 -24" stroke="#22252c" sw={7} />
        <ellipse cx={0} cy={-114} rx={44} ry={26} fill="#252830" stroke={LINE} strokeWidth={4} />
        <Smoke x={0} y={-146} frame={frame} h={220} phase={0.7} />
      </g>
    </g>
  );
};

/** 8) Deep Ancient Jungle (Rừng già / Rừng thiêng đại ngàn Trường Sơn — cổ thụ rễ chùm, dây leo, tia sáng xuyên tán). */
const DeepJungle: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const trunk = night ? "#231a15" : "#4a3628";
  const trunkHi = night ? "#2f231c" : "#5e4633";
  const canopy1 = night ? "#0e221b" : dusk ? "#1f3224" : "#225033";
  const canopy2 = night ? "#143026" : dusk ? "#2b422d" : "#2f6a42";
  const vineSway = Math.sin(frame / 36) * 14;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}dj`} noMoon={blood} />
      {/* Misty jungle depths */}
      <rect x={-60} y={240} width={2040} height={640} fill={night ? "#0d1a18" : dusk ? "#2a2b25" : "#284c38"} opacity={0.85} />
      {/* Eerie canopy light shafts (tia trăng / nắng xiên qua tán rừng) */}
      <g opacity={night ? 0.14 : 0.22}>
        <polygon points="520,-20 710,-20 430,860 190,860" fill={night ? "#b9d4ff" : "#ffe6a3"} />
        <polygon points="1080,-20 1280,-20 1010,860 760,860" fill={night ? "#b9d4ff" : "#ffe6a3"} />
      </g>
      {/* Background distant trunks */}
      {[290, 610, 920, 1290, 1590].map((tx, i) => (
        <Box key={tx} x={tx} y={60} w={54 + (i % 3) * 18} h={780} fill={night ? "#151f1b" : "#304434"} sw={0} />
      ))}
      {/* Giant ancient rainforest trees with buttress roots on left & right */}
      <g transform="translate(150 845)">
        <Path d="M -145 10 Q -85 -150 -78 -440 L -88 -860 H 92 L 82 -420 Q 105 -150 185 10 Z" fill={trunk} sw={6} />
        <Path d="M -40 -60 Q -25 -320 -30 -760 M 32 -40 Q 26 -300 40 -740" stroke={trunkHi} sw={8} />
        <Path d="M 78 -510 Q 250 -570 430 -520" stroke={trunk} sw={26} />
      </g>
      <g transform="translate(1775 845)">
        <Path d="M -190 10 Q -110 -150 -86 -430 L -95 -860 H 115 L 105 -420 Q 130 -150 165 10 Z" fill={trunk} sw={6} />
        <Path d="M -38 -50 Q -28 -300 -35 -760 M 36 -50 Q 30 -310 42 -760" stroke={trunkHi} sw={8} />
        <Path d="M -82 -480 Q -270 -545 -450 -490" stroke={trunk} sw={26} />
      </g>
      {/* Hanging forest lianas / vines gently swaying */}
      {[410, 560, 1340, 1495].map((vx, i) => (
        <path
          key={vx}
          d={`M ${vx} 0 Q ${vx + vineSway * (i % 2 ? 1 : -1)} ${230 + (i % 2) * 70} ${vx + vineSway * 1.4 * (i % 2 ? 1 : -1)} ${430 + (i % 3) * 65}`}
          fill="none"
          stroke={night ? "#1a3526" : "#3a6840"}
          strokeWidth={8}
          strokeLinecap="round"
        />
      ))}
      {/* Dense overhead rainforest canopy */}
      <g fill={canopy1} stroke={LINE} strokeWidth={5}>
        <ellipse cx={180} cy={45} rx={360} ry={170} />
        <ellipse cx={690} cy={20} rx={340} ry={145} />
        <ellipse cx={1230} cy={25} rx={350} ry={155} />
        <ellipse cx={1750} cy={45} rx={360} ry={175} />
      </g>
      <g fill={canopy2} stroke={LINE} strokeWidth={4} opacity={0.9}>
        <ellipse cx={420} cy={-10} rx={250} ry={115} />
        <ellipse cx={970} cy={-20} rx={260} ry={110} />
        <ellipse cx={1510} cy={-5} rx={250} ry={120} />
      </g>
      {/* Mossy forest floor, wild ferns & narrow dirt trail */}
      <Bush x={290} y={825} s={1.1} fill={canopy2} />
      <Bush x={1635} y={828} s={1.15} fill={canopy2} />
      <Ground y={BASE - 40} fill={night ? "#19241c" : dusk ? "#353726" : "#445a35"} />
      <Path d={`M 560 ${BASE - 38} Q 860 ${BASE + 25} 780 1120 H 1260 Q 1120 ${BASE + 15} 1290 ${BASE - 38} Z`} fill={night ? "#2c241d" : "#6b543b"} sw={0} opacity={0.75} />
    </g>
  );
};

/** 9) Mountain Stream & Waterfall (Suối đá thác nước giữa núi rừng — vách đá, thác chảy động, tảng đá rêu). */
const MountainStream: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const waterC = night ? "#12293d" : dusk ? "#3a4559" : "#3a7d96";
  const foamC = night ? "#9ec4df" : "#e5f5fa";
  const pineC = night ? "#122620" : dusk ? "#25372a" : "#275b3d";
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}ms2`} noMoon={blood} />
      <MountainPeaks night={night} dusk={dusk} frame={frame} uid={uid} />
      {/* Sculpted rugged mossy cliff + multi-tier waterfall on center-right */}
      <Path d="M 940 710 Q 985 560 1035 450 L 1120 375 L 1225 360 L 1365 340 L 1525 365 L 1685 395 L 1850 455 L 1980 510 V 730 H 940 Z" fill={night ? "#232933" : "#565d63"} sw={5} />
      <Path d="M 1020 700 L 1085 455 L 1185 420 L 1215 700 Z M 1395 700 L 1430 410 L 1585 435 L 1665 700 Z" fill={night ? "#1b2029" : "#444c52"} sw={0} opacity={0.75} />
      {/* Cliff-top ferns & lush highland moss overhang */}
      <Bush x={1120} y={395} s={0.85} fill={pineC} />
      <Bush x={1485} y={390} s={0.95} fill={pineC} />
      <Bush x={1695} y={428} s={0.85} fill={pineC} />
      {/* Animated multi-ribbon cascading waterfall */}
      <Path d="M 1215 365 Q 1285 358 1365 365 L 1390 705 H 1190 Z" fill={night ? "#355c78" : "#7ec0d8"} sw={0} opacity={0.9} />
      <Path d="M 1245 366 L 1230 705 H 1345 L 1335 366 Z" fill={night ? "#4c7999" : "#a8dbed"} sw={0} opacity={0.65} />
      {Array.from({length: 10}, (_, i) => {
        const yOff = ((frame * 6 + i * 38) % 315);
        return <line key={i} x1={1214 + (i % 6) * 28} y1={372 + yOff} x2={1214 + (i % 6) * 28} y2={Math.min(702, 422 + yOff)} stroke={foamC} strokeWidth={5.5} strokeLinecap="round" opacity={0.8} />;
      })}
      {/* Layered billowing waterfall splash mist */}
      <ellipse cx={1290} cy={704} rx={155 + Math.sin(frame / 9) * 14} ry={30} fill={foamC} opacity={0.62} />
      <ellipse cx={1230} cy={712} rx={82} ry={20} fill={foamC} opacity={0.5} />
      <ellipse cx={1355} cy={712} rx={88} ry={20} fill={foamC} opacity={0.5} />
      {/* Flowing mountain stream band */}
      <rect x={-40} y={665} width={2000} height={155} fill={waterC} />
      {Array.from({length: 14}, (_, i) => {
        const x = ((i * 155 - frame * 2.2) % 2080 + 2080) % 2080 - 60;
        return <path key={i} d={`M ${x} ${690 + (i % 4) * 28} q 42 -9 84 0`} fill="none" stroke={foamC} strokeWidth={3.5} opacity={0.45} />;
      })}
      {/* Natural sculpted mossy stream rocks */}
      <Path d="M 175 785 Q 205 698 285 704 Q 360 708 388 785 Z" fill={night ? "#2d3438" : "#676e6a"} sw={4} />
      <Path d="M 218 718 Q 285 696 346 720" stroke={night ? "#1f422b" : "#447a47"} sw={11} />
      <Path d="M 555 772 Q 590 698 665 712 Q 722 720 742 772 Z" fill={night ? "#272e33" : "#5e6662"} sw={4} />
      <Path d="M 975 788 Q 1020 705 1098 712 Q 1168 718 1192 788 Z" fill={night ? "#2d3438" : "#676e6a"} sw={4} />
      <Path d="M 1015 724 Q 1090 704 1152 726" stroke={night ? "#1f422b" : "#447a47"} sw={10} />
      <Path d="M 1455 785 Q 1505 692 1600 702 Q 1685 712 1710 785 Z" fill={night ? "#272e33" : "#5e6662"} sw={4} />
      <Path d="M 1502 718 Q 1595 694 1665 722" stroke={night ? "#1f422b" : "#447a47"} sw={12} />
      <MountainPine x={125} y={795} s={1.15} frame={frame} fill={pineC} />
      <MountainPine x={1815} y={795} s={1.2} frame={frame} fill={pineC} />
      {/* Rocky mossy bank at BASE */}
      <Ground y={BASE - 40} fill={night ? "#222926" : dusk ? "#464236" : "#63624d"} />
    </g>
  );
};

/** 10) Mountain Cave & Sacred Cliff (Hang đá rừng sâu / Miếu đá trên núi — cửa hang tối, dây leo, đá xếp & dải vải đỏ). */
const MountainCave: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const blood = Boolean(spec.props?.includes("blood_moon"));
  const rock1 = night ? "#23252c" : dusk ? "#4d4344" : "#606368";
  const rock2 = night ? "#191c22" : dusk ? "#3b3436" : "#4d5056";
  const vineSway = Math.sin(frame / 34) * 10;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}mc`} noMoon={blood} />
      <MountainPeaks night={night} dusk={dusk} frame={frame} uid={uid} />
      {/* Massive jagged limestone mountain cliff */}
      <Path d="M -60 840 L 120 220 L 460 110 L 960 65 L 1460 135 L 1820 265 L 1980 840 Z" fill={rock1} sw={6} />
      <Path d="M 160 820 L 340 245 L 680 170 L 1260 185 L 1660 320 L 1810 820 Z" fill={rock2} sw={4} />
      {/* Pitch-dark ominous cave mouth */}
      <Path d="M 600 825 Q 585 450 755 315 Q 960 225 1165 320 Q 1335 455 1320 825 Z" fill="#0c0d12" sw={8} />
      {/* Inner depth rim & faint eerie mist inside cave */}
      <Glow id={`${uid}mcg`} x={960} y={620} r={280} color={night ? "#6a88b5" : "#9db0c4"} opacity={0.22} />
      {/* Stalactites / hanging vines across cave arch */}
      {[715, 830, 960, 1085, 1195].map((vx, i) => (
        <g key={vx}>
          <Path d={`M ${vx - 16} ${295 + (i === 2 ? -25 : 20)} L ${vx} ${365 + (i % 2) * 35} L ${vx + 16} ${295 + (i === 2 ? -25 : 20)} Z`} fill={rock2} sw={3} />
          {i % 2 === 0 && (
            <path d={`M ${vx} 310 Q ${vx + vineSway} 420 ${vx + vineSway * 1.2} 510`} fill="none" stroke={night ? "#1a3324" : "#3a653e"} strokeWidth={6} strokeLinecap="round" />
          )}
        </g>
      ))}
      {/* Sacred stone altar / stacked cairn & incense outside left cave mouth */}
      <g transform="translate(420 818)">
        <Box x={-105} y={-52} w={210} h={56} fill={night ? "#36383e" : "#76797c"} r={8} />
        <Box x={-78} y={-110} w={156} h={62} fill={night ? "#414349" : "#878a8c"} r={8} />
        <IncenseBowl x={0} y={-110} frame={frame} s={0.95} />
        {/* Red cloth strips tied to a gnarled spirit branch */}
        <Path d="M -95 -52 Q -120 -170 -75 -260" stroke="#3c281c" sw={10} />
        <path d={`M -92 -195 Q ${-112 + vineSway * 0.5} -155 ${-104 + vineSway * 0.7} -120`} stroke="#b82c2c" strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d={`M -80 -235 Q ${-58 + vineSway * 0.5} -195 ${-64 + vineSway * 0.7} -162`} stroke="#c93932" strokeWidth={8} strokeLinecap="round" fill="none" />
      </g>
      <MountainPine x={135} y={825} s={1.15} frame={frame} fill={night ? "#10211c" : "#255036"} />
      <MountainPine x={1785} y={825} s={1.2} frame={frame} fill={night ? "#10211c" : "#255036"} />
      <Ground y={BASE - 40} fill={night ? "#232428" : dusk ? "#46403c" : "#62605b"} />
    </g>
  );
};

/**
 * Detailed Vietnamese countryside house with ceramic/patterned floor tiles (ngôi nhà làng quê lót gạch men):
 * Exposed timber roof beams, limewashed walls with glazed ceramic wainscoting & floral border strip,
 * true 1-point perspective patterned ceramic tiles (gạch bông / gạch men bóng) with specular sheen,
 * open double wooden door to a bamboo-and-areca courtyard, carved mahogany ancestor cabinet & gilded plaque,
 * pendulum wall clock, Rạng Đông thermos, wooden settee, spinning wall fan, and green-barred window.
 */
const RuralTiledHouse: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  // Two authentic tile styles: patterned Vietnamese encaustic tiles (gạch bông) or glossy cream marble tiles (gạch men vân mây)
  const patterned = spec.seed % 2 === 0;

  // Atmospheric palette tuned for day / dusk / night
  const wallTop = night ? "#8f846b" : dusk ? "#cbb691" : "#e3d8bc";
  const wallBot = night ? "#7c725b" : dusk ? "#bfa67e" : "#d8caa8";
  const pillarC = night ? "#7a6f59" : dusk ? "#bda47c" : "#d4c5a0";
  const beamC = night ? "#2f1e14" : "#4b2f1d";
  const wainscotA = night ? "#6d7d74" : dusk ? "#a8b3a6" : "#c8d7cc";
  const wainscotB = night ? "#64746b" : dusk ? "#9ea99c" : "#bfd0c4";
  const borderTile = night ? "#1f3c38" : "#2f5c55";
  const borderMotif = night ? "#b89c56" : "#e3c574";
  const skyTop = night ? "#0e1938" : dusk ? "#c96236" : "#67b7e5";
  const skyBot = night ? "#1f3160" : dusk ? "#efad69" : "#cde9f7";
  const leafDark = night ? "#173322" : dusk ? "#2d4c2c" : "#2f6b36";
  const leafMid = night ? "#224731" : dusk ? "#446a35" : "#4e8f44";
  const woodDark = "#4a2a18";
  const woodMid = "#6e3e22";
  const woodLight = "#8b522f";

  // 1-point perspective floor grid (y = 826..1096, vanishing point at (960, 420))
  const VPX = 960;
  const VPY = 420;
  const rowsY = [826, 855, 890, 932, 984, 1048, 1098];
  const tileW0 = 114;
  const cols = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  const px = (c: number, y: number) => VPX + c * tileW0 * ((y - VPY) / (BASE - VPY));
  const bilerp = (
    tl: [number, number],
    tr: [number, number],
    br: [number, number],
    bl: [number, number],
    u: number,
    v: number,
  ): [number, number] => [
    (1 - v) * ((1 - u) * tl[0] + u * tr[0]) + v * ((1 - u) * bl[0] + u * br[0]),
    (1 - v) * ((1 - u) * tl[1] + u * tr[1]) + v * ((1 - u) * bl[1] + u * br[1]),
  ];
  const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const poly = (pts: [number, number][]) => pts.map(pt).join(" ");

  const sway = Math.sin(frame / 36) * 8;
  const fanRot = (frame * 14) % 360;
  const pendAng = Math.sin(frame / 22) * 14;

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
        <linearGradient id={`${uid}outsky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id={`${uid}floorgloss`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor={night ? "#9ec5ff" : dusk ? "#ffd099" : "#ffffff"} stopOpacity={night ? 0.14 : 0.28} />
          <stop offset="32%" stopColor="#ffffff" stopOpacity={0.04} />
          <stop offset="56%" stopColor="#ffe7b3" stopOpacity={lit ? 0.2 : 0.16} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0.03} />
        </linearGradient>
        <linearGradient id={`${uid}doorbeam`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={night ? "#9ec5ff" : dusk ? "#ffb469" : "#fff5cc"} stopOpacity={night ? 0.2 : dusk ? 0.28 : 0.34} />
          <stop offset="100%" stopColor={night ? "#9ec5ff" : dusk ? "#ffb469" : "#fff5cc"} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${uid}wallgloss`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.14} />
          <stop offset="45%" stopColor="#ffffff" stopOpacity={0.02} />
          <stop offset="72%" stopColor="#ffffff" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${uid}doorclip`}>
          <rect x={154} y={222} width={264} height={BASE - 222} />
        </clipPath>
        <clipPath id={`${uid}winclip`}>
          <rect x={1592} y={232} width={206} height={272} />
        </clipPath>
      </defs>

      {/* 1. UPPER PLASTER WALL + CEILING TIMBER BEAMS */}
      <rect x={-40} y={0} width={2000} height={BASE} fill={`url(#${uid}wall)`} />
      {/* Subtle vertical plaster shading & wall depth */}
      <rect x={0} y={84} width={1920} height={28} fill="#000000" opacity={0.12} />
      {/* Ceiling wood rafters & main horizontal crossbeam */}
      <rect x={0} y={0} width={1920} height={84} fill="#3a2316" />
      {Array.from({length: 13}, (_, i) => (
        <g key={i}>
          <rect x={i * 156 + 18} y={0} width={34} height={64} fill={beamC} stroke={LINE} strokeWidth={3} />
          <rect x={i * 156 + 24} y={0} width={8} height={60} fill="#6b442b" opacity={0.45} />
        </g>
      ))}
      <rect x={0} y={56} width={1920} height={32} fill={beamC} stroke={LINE} strokeWidth={4} />
      <line x1={0} y1={64} x2={1920} y2={64} stroke="#784f34" strokeWidth={3} opacity={0.45} />

      {/* 2. GLAZED CERAMIC WALL WAINSCOTING (ỐP GẠCH MEN CHÂN TƯỜNG) */}
      <rect x={0} y={556} width={1920} height={BASE - 556} fill={wainscotA} />
      {/* Individual glazed ceramic wall tiles (3 rows × 20 cols) */}
      {[0, 1, 2].map((r) => {
        const ty = 558 + r * 82;
        return Array.from({length: 20}, (_, c) => {
          const tx = c * 96;
          return (
            <g key={`wt-${r}-${c}`}>
              <rect x={tx} y={ty} width={96} height={82} fill={(r + c) % 2 === 0 ? wainscotA : wainscotB} stroke="#f1efe7" strokeWidth={2.2} opacity={0.95} />
              {/* Subtle ceramic cloud-vein glint inside wall tile */}
              <path
                d={`M ${tx + 14} ${ty + 54} Q ${tx + 46} ${ty + 32} ${tx + 82} ${ty + 46}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={2}
                opacity={0.22}
              />
            </g>
          );
        });
      })}
      {/* Specular gloss across the glazed ceramic wall */}
      <rect x={0} y={556} width={1920} height={248} fill={`url(#${uid}wallgloss)`} />
      {/* Decorative patterned border tile strip (Gạch viền chỉ hoa văn ngang) */}
      <rect x={0} y={522} width={1920} height={36} fill={borderTile} stroke={LINE} strokeWidth={3.5} />
      <line x1={0} y1={528} x2={1920} y2={528} stroke={borderMotif} strokeWidth={2} opacity={0.85} />
      <line x1={0} y1={552} x2={1920} y2={552} stroke={borderMotif} strokeWidth={2} opacity={0.85} />
      {Array.from({length: 30}, (_, i) => {
        const cx = i * 64 + 32;
        return (
          <g key={`bm-${i}`}>
            <polygon points={`${cx},531 ${cx + 14},540 ${cx},549 ${cx - 14},540`} fill={borderMotif} opacity={0.88} />
            <circle cx={cx} cy={540} r={3.6} fill={borderTile} />
            <circle cx={cx - 32} cy={540} r={3} fill={borderMotif} opacity={0.65} />
          </g>
        );
      })}
      {/* Dark ceramic skirting board (Len chân tường) */}
      <rect x={0} y={804} width={1920} height={24} fill={night ? "#342a24" : "#514036"} stroke={LINE} strokeWidth={3} />
      <line x1={0} y1={808} x2={1920} y2={808} stroke="#8f7c6e" strokeWidth={2} opacity={0.5} />

      {/* Structural side plaster pillars framing the 3-bay rural house */}
      {[14, 1842].map((x) => (
        <g key={`pil-${x}`}>
          <Box x={x} y={88} w={64} h={BASE - 88} fill={pillarC} r={2} />
          <Box x={x + 12} y={114} w={40} h={390} fill="none" stroke={LINE} sw={2.5} opacity={0.35} />
          <Box x={x - 8} y={88} w={80} h={22} fill={pillarC} r={3} />
          <Box x={x - 6} y={790} w={76} h={38} fill={night ? "#3c3029" : "#5a483d"} r={2} />
        </g>
      ))}

      {/* 3. TRUE 1-POINT PERSPECTIVE CERAMIC TILE FLOOR (NỀN LÓT GẠCH MEN CHI TIẾT) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={night ? "#7d776a" : "#d8cfb8"} />
      {rowsY.slice(0, -1).map((y0, r) => {
        const y1 = rowsY[r + 1];
        return cols.map((c) => {
          const tl: [number, number] = [px(c, y0), y0];
          const tr: [number, number] = [px(c + 1, y0), y0];
          const br: [number, number] = [px(c + 1, y1), y1];
          const bl: [number, number] = [px(c, y1), y1];
          const isBorderRunner = !patterned && (r === 0 || r === 5 || Math.abs(c) === 5);
          const alt = (r + c + 20) % 2 === 0;
          const tileBase = isBorderRunner
            ? night
              ? "#5f4938"
              : "#9c7554"
            : patterned
              ? alt
                ? night
                  ? "#8a8373"
                  : dusk
                    ? "#d8c8ab"
                    : "#ece4cf"
                : night
                  ? "#7f7869"
                  : dusk
                    ? "#cebda0"
                    : "#e2d8c0"
              : alt
                ? night
                  ? "#8e8777"
                  : "#efe7d5"
                : night
                  ? "#867f70"
                  : "#e7dec8";
          const grout = night ? "#4a453c" : "#a39883";
          const accentTeal = night ? "#2c4d4d" : "#3a6e6b";
          const accentOchre = night ? "#8d6a36" : "#c69244";
          const accentTerra = night ? "#6c392c" : "#9c4e3a";

          // Projective coordinates inside each tile for authentic Vietnamese gạch bông motif
          const center = bilerp(tl, tr, br, bl, 0.5, 0.5);
          const mTop = bilerp(tl, tr, br, bl, 0.5, 0.14);
          const mRight = bilerp(tl, tr, br, bl, 0.86, 0.5);
          const mBot = bilerp(tl, tr, br, bl, 0.5, 0.86);
          const mLeft = bilerp(tl, tr, br, bl, 0.14, 0.5);
          const iTL = bilerp(tl, tr, br, bl, 0.1, 0.1);
          const iTR = bilerp(tl, tr, br, bl, 0.9, 0.1);
          const iBR = bilerp(tl, tr, br, bl, 0.9, 0.9);
          const iBL = bilerp(tl, tr, br, bl, 0.1, 0.9);
          const pTop = bilerp(tl, tr, br, bl, 0.5, 0.27);
          const pRight = bilerp(tl, tr, br, bl, 0.73, 0.5);
          const pBot = bilerp(tl, tr, br, bl, 0.5, 0.73);
          const pLeft = bilerp(tl, tr, br, bl, 0.27, 0.5);
          const v1 = bilerp(tl, tr, br, bl, 0.18, 0.68);
          const v2 = bilerp(tl, tr, br, bl, 0.52, 0.36);
          const v3 = bilerp(tl, tr, br, bl, 0.84, 0.55);

          return (
            <g key={`ft-${r}-${c}`}>
              <polygon points={poly([tl, tr, br, bl])} fill={tileBase} stroke={grout} strokeWidth={2.2} />
              {patterned ? (
                <g opacity={night ? 0.72 : 0.86}>
                  {/* Inner framed border */}
                  <polygon points={poly([iTL, iTR, iBR, iBL])} fill="none" stroke={accentTeal} strokeWidth={1.5} opacity={0.55} />
                  {/* Classic Vietnamese 4-point diamond medallion */}
                  <polygon points={poly([mTop, mRight, mBot, mLeft])} fill={alt ? accentTeal : accentOchre} opacity={0.28} />
                  <polygon points={poly([mTop, mRight, mBot, mLeft])} fill="none" stroke={alt ? accentTeal : accentTerra} strokeWidth={1.6} opacity={0.68} />
                  {/* Inner 4-petal flower */}
                  <polygon points={poly([pTop, pRight, pBot, pLeft])} fill={alt ? accentOchre : accentTerra} opacity={0.7} />
                  <circle cx={center[0]} cy={center[1]} r={2.2 + r * 0.45} fill={tileBase} />
                  {/* Corner rosette quarter-dots */}
                  {[iTL, iTR, iBR, iBL].map((cp, ci) => (
                    <circle key={ci} cx={cp[0]} cy={cp[1]} r={1.8 + r * 0.28} fill={accentTeal} opacity={0.55} />
                  ))}
                </g>
              ) : (
                <path
                  d={`M ${v1[0].toFixed(1)} ${v1[1].toFixed(1)} Q ${v2[0].toFixed(1)} ${v2[1].toFixed(1)} ${v3[0].toFixed(1)} ${v3[1].toFixed(1)}`}
                  fill="none"
                  stroke={isBorderRunner ? "#e6c79c" : "#b8ad94"}
                  strokeWidth={2}
                  opacity={0.35}
                />
              )}
            </g>
          );
        });
      })}
      {/* Base wall-floor crisp contact line + soft floor ambient occlusion */}
      <line x1={0} y1={BASE} x2={1920} y2={BASE} stroke={LINE} strokeWidth={5} />
      <rect x={0} y={BASE} width={1920} height={20} fill="#000000" opacity={0.14} />
      {/* Glossy ceramic surface sheen + subtle inverted reflection of doorway & altar on glazed tiles! */}
      <rect x={0} y={BASE} width={1920} height={1080 - BASE} fill={`url(#${uid}floorgloss)`} />
      {/* Subtle glossy reflection of open bright doorway on ceramic floor */}
      <polygon points={`154,${BASE} 418,${BASE} 458,1080 112,1080`} fill={night ? "#5b7fb8" : dusk ? "#f2a666" : "#a8d8f0"} opacity={night ? 0.1 : 0.14} />
      {/* Subtle glossy dark wood reflection directly below ancestor cabinet & bench */}
      <polygon points={`708,${BASE} 1212,${BASE} 1255,908 665,908`} fill="#2b170d" opacity={0.1} />
      <polygon points={`1298,${BASE} 1554,${BASE} 1585,895 1272,895`} fill="#2b170d" opacity={0.08} />

      {/* 4. OPEN DOUBLE WOODEN DOOR (LEFT) WITH VIETNAMESE COURTYARD VISTA */}
      <g>
        {/* Decorative transom breeze grille above doorway (Ô bông gió gỗ & song sắt) */}
        <Box x={136} y={136} w={300} h={84} fill={woodDark} r={3} />
        <Box x={152} y={150} w={268} h={58} fill={`url(#${uid}outsky)`} r={2} sw={3} />
        {[196, 240, 286, 332, 376].map((gx) => (
          <g key={gx}>
            <line x1={gx} y1={150} x2={gx} y2={208} stroke={woodDark} strokeWidth={4} />
            <circle cx={gx} cy={179} r={9} fill="none" stroke={woodDark} strokeWidth={3} />
          </g>
        ))}
        <line x1={152} y1={179} x2={420} y2={179} stroke={woodDark} strokeWidth={3.5} />

        {/* Outer wooden door frame */}
        <Box x={136} y={214} w={300} h={BASE - 214} fill={woodDark} r={2} />
        {/* Courtyard outdoor scenery clipped cleanly inside the doorway */}
        <g clipPath={`url(#${uid}doorclip)`}>
          <rect x={154} y={222} width={264} height={BASE - 222} fill={`url(#${uid}outsky)`} />
          {night ? (
            <>
              <circle cx={352} cy={302} r={28} fill="#f4eed4" />
              <Glow id={`${uid}dmoon`} x={352} y={302} r={85} color="#a9c8ff" opacity={0.38} />
              {[[188, 265], [242, 248], [295, 276], [218, 310]].map(([sx, sy], si) => (
                <circle key={si} cx={sx} cy={sy} r={2.2} fill="#fff" opacity={0.75} />
              ))}
            </>
          ) : (
            <g opacity={dusk ? 0.55 : 0.88}>
              <ellipse cx={245} cy={285} rx={58} ry={18} fill={dusk ? "#ffd29d" : "#ffffff"} />
              <ellipse cx={340} cy={325} rx={46} ry={14} fill={dusk ? "#ffc488" : "#ffffff"} />
            </g>
          )}
          {/* Distant village tile roof with curved ridge & lush bamboo grove */}
          {[168, 182, 384, 398].map((bx, bi) => (
            <g key={`bmb-${bx}`}>
              <path d={`M ${bx} 705 Q ${bx + (bi < 2 ? -6 : 6) + sway * 0.2} 535 ${bx + sway * 0.45} 375`} stroke={bi % 2 === 0 ? leafDark : leafMid} strokeWidth={6} fill="none" />
              {[430, 490, 550].map((by) => (
                <path key={by} d={`M ${bx + sway * 0.25} ${by} Q ${bx + (bi < 2 ? 24 : -24)} ${by - 12} ${bx + (bi < 2 ? 40 : -40)} ${by + 6}`} stroke={leafMid} strokeWidth={4} strokeLinecap="round" fill="none" />
              ))}
            </g>
          ))}
          <polygon points="154,610 278,540 418,610" fill={night ? "#3b231e" : "#9c4732"} stroke={LINE} strokeWidth={3} />
          <line x1={210} y1={578} x2={346} y2={578} stroke={LINE} strokeWidth={2} opacity={0.35} />
          <line x1={182} y1={594} x2={382} y2={594} stroke={LINE} strokeWidth={2} opacity={0.35} />
          <rect x={175} y={608} width={220} height={95} fill={night ? "#5c5446" : "#d8c7a3"} stroke={LINE} strokeWidth={3} />
          <rect x={256} y={634} width={54} height={44} fill={night ? "#2d231a" : "#6e4228"} stroke={LINE} strokeWidth={2.5} />
          {/* Slender Areca palms (Hàng cau) */}
          {[206, 368].map((ax, ai) => (
            <g key={ax}>
              <path d={`M ${ax} 730 Q ${ax + (ai === 0 ? -6 : 6)} 520 ${ax + sway * 0.25} 360`} stroke={night ? "#363c30" : "#6c7258"} strokeWidth={10} fill="none" />
              {[-60, -25, 10, 45, 78].map((ang) => (
                <path
                  key={ang}
                  d={`M ${ax + sway * 0.25} 360 Q ${ax + sway * 0.4 + Math.cos((ang * Math.PI) / 180) * 54} ${342 + Math.sin((ang * Math.PI) / 180) * 28} ${ax + sway * 0.5 + Math.cos((ang * Math.PI) / 180) * 92} ${375 + Math.sin((ang * Math.PI) / 180) * 44}`}
                  stroke={leafMid}
                  strokeWidth={7}
                  strokeLinecap="round"
                  fill="none"
                />
              ))}
            </g>
          ))}
          {/* Lush green bamboo/garden foliage & brick low yard wall */}
          <ellipse cx={180} cy={675} rx={72} ry={58} fill={leafDark} stroke={LINE} strokeWidth={3} />
          <ellipse cx={395} cy={685} rx={78} ry={62} fill={leafMid} stroke={LINE} strokeWidth={3} />
          <rect x={154} y={698} width={264} height={46} fill={night ? "#4d3930" : "#a86d52"} stroke={LINE} strokeWidth={3} />
          {/* Brick red village yard (Sân gạch đỏ) */}
          <rect x={154} y={744} width={264} height={90} fill={night ? "#4c3229" : dusk ? "#9e583e" : "#ba6a4c"} />
          <line x1={154} y1={772} x2={418} y2={772} stroke={LINE} strokeWidth={2} opacity={0.35} />
          <line x1={154} y1={802} x2={418} y2={802} stroke={LINE} strokeWidth={2} opacity={0.35} />
        </g>

        {/* Two heavy wooden paneled door leaves swung open to the sides */}
        {/* Left open door leaf */}
        <polygon points={`154,222 198,248 198,${BASE - 12} 154,${BASE}`} fill={woodMid} stroke={LINE} strokeWidth={4} />
        <polygon points="164,262 188,278 188,496 164,490" fill={woodLight} stroke={LINE} strokeWidth={2.5} />
        <polygon points={`164,520 188,526 188,${BASE - 36} 164,${BASE - 24}`} fill={woodLight} stroke={LINE} strokeWidth={2.5} />
        {/* Right open door leaf */}
        <polygon points={`418,222 374,248 374,${BASE - 12} 418,${BASE}`} fill={woodMid} stroke={LINE} strokeWidth={4} />
        <polygon points="408,262 384,278 384,496 408,490" fill={woodLight} stroke={LINE} strokeWidth={2.5} />
        <polygon points={`408,520 384,526 384,${BASE - 36} 408,${BASE - 24}`} fill={woodLight} stroke={LINE} strokeWidth={2.5} />
        {/* Door threshold step (Bậc cửa gỗ) */}
        <Box x={132} y={BASE - 14} w={308} h={18} fill="#5c351e" r={2} />

        {/* Sunlight / Moonlight shaft streaming from doorway onto the glossy ceramic tiles! */}
        <polygon points={`154,${BASE} 418,${BASE} 780,1080 285,1080`} fill={`url(#${uid}doorbeam)`} />
      </g>

      {/* 5. MID-LEFT WALL: RED CALENDAR, WOODEN PENDULUM CLOCK & RẠNG ĐÔNG THERMOS */}
      <Calendar x={548} y={178} day={dayOf(spec)} s={0.95} />
      {/* Vintage wooden pendulum clock (Đồng hồ quả lắc gỗ) */}
      <g transform="translate(548 340)">
        <Box x={-46} y={-24} w={92} h={172} fill={woodDark} r={10} />
        <Box x={-38} y={-16} w={76} h={156} fill={woodMid} r={7} sw={2.5} />
        <circle cx={0} cy={22} r={30} fill="#f4efe0" stroke="#d4aa4c" strokeWidth={4} />
        <line x1={0} y1={22} x2={-11} y2={13} stroke={LINE} strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={22} x2={6} y2={4} stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        {/* Glass pendulum box */}
        <Box x={-26} y={62} w={52} h={70} fill="#261710" r={4} sw={2.5} />
        <g transform={`rotate(${pendAng.toFixed(1)} 0 64)`}>
          <line x1={0} y1={64} x2={0} y2={116} stroke="#d4aa4c" strokeWidth={3} />
          <circle cx={0} cy={116} r={10} fill="#e6be5c" stroke={LINE} strokeWidth={2} />
        </g>
      </g>
      {/* Small wooden stand with Rạng Đông red vacuum thermos & ceramic teapot */}
      <g transform={`translate(548 ${BASE})`}>
        <Box x={-62} y={-122} w={124} h={18} fill={woodMid} r={3} />
        <Box x={-52} y={-104} w={14} h={104} fill={woodDark} r={2} />
        <Box x={38} y={-104} w={14} h={104} fill={woodDark} r={2} />
        <Box x={-46} y={-44} w={92} h={10} fill={woodDark} r={2} />
        {/* Iconic Rạng Đông vacuum thermos (Phích nước Rạng Đông) */}
        <Box x={-38} y={-188} w={30} h={66} fill="#b83228" r={5} sw={3} />
        <rect x={-36} y={-172} width={26} height={14} fill="#e5c060" opacity={0.85} />
        <Box x={-34} y={-202} w={22} h={15} fill="#efe9da" r={4} sw={2.5} />
        <path d="M -8 -178 Q 4 -174 4 -158 Q 4 -144 -8 -142" fill="none" stroke="#efe9da" strokeWidth={4} />
        {/* White porcelain teapot & 2 tiny teacups */}
        <ellipse cx={24} cy={-136} rx={16} ry={13} fill="#ebe6d8" stroke={LINE} strokeWidth={2.8} />
        <path d="M 38 -142 Q 48 -142 46 -132 Q 44 -126 38 -128" fill="none" stroke="#ebe6d8" strokeWidth={3.5} />
        <circle cx={24} cy={-150} r={5} fill="#46729c" stroke={LINE} strokeWidth={2} />
      </g>

      {/* 6. CENTER BAY: GILDED PLAQUE (HOÀNH PHI), COUPLETS (CÂU ĐỐI) & CARVED ANCESTOR CABINET (TỦ THỜ) */}
      {/* Horizontal gilded plaque with authentic calligraphic strokes spaced cleanly around the center */}
      <Box x={724} y={102} w={472} h={72} fill="#7d221a" r={6} />
      <rect x={736} y={112} width={448} height={52} rx={3} fill="none" stroke="#e4bc5a" strokeWidth={3.8} />
      {[736, 1184].map((kx) => (
        <g key={`hk-${kx}`}>
          <circle cx={kx} cy={112} r={5} fill="#e4bc5a" />
          <circle cx={kx} cy={164} r={5} fill="#e4bc5a" />
        </g>
      ))}
      {/* 4 distinct stylized calligraphic Hán-Nôm motifs (Đức - Lưu - Quang - Minh) */}
      <g stroke="#ebd079" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Glyph 1 (x=796) */}
        <path d="M 780 124 L 812 124 M 784 134 L 808 134 L 806 146 L 786 146 Z M 796 120 L 796 156 M 780 155 Q 796 150 812 156" />
        {/* Glyph 2 (x=884) */}
        <path d="M 868 122 L 882 122 L 876 136 M 888 122 L 902 122 L 898 138 M 870 142 L 900 142 L 896 156 L 874 156 Z M 885 138 L 885 156" />
        {/* Glyph 3 (x=1036) */}
        <path d="M 1036 120 L 1036 138 M 1022 126 L 1029 135 M 1050 126 L 1043 135 M 1018 140 L 1054 140 M 1030 140 Q 1028 153 1019 157 M 1042 140 L 1042 153 Q 1042 157 1053 156" />
        {/* Glyph 4 (x=1124) */}
        <path d="M 1110 122 L 1138 122 M 1124 122 L 1124 154 M 1112 136 L 1136 136 M 1108 154 Q 1124 148 1140 155" />
      </g>
      {/* Vertical red-and-gold couplets (Câu đối) with varied calligraphic strokes */}
      {[648, 1230].map((cx, ci) => (
        <g key={`cd-${cx}`}>
          <Box x={cx} y={198} w={44} h={308} fill="#7d221a" r={5} />
          <rect x={cx + 7} y={208} width={30} height={288} fill="none" stroke="#e4bc5a" strokeWidth={2.4} />
          {[0, 1, 2, 3, 4, 5].map((gi) => {
            const gy = 236 + gi * 46;
            const mx = cx + 22;
            const variant = (gi + ci * 2) % 4;
            return (
              <g key={gi} stroke="#ebd079" strokeWidth={2.8} strokeLinecap="round" fill="none">
                {variant === 0 && <path d={`M ${mx - 9} ${gy - 7} L ${mx + 9} ${gy - 7} M ${mx} ${gy - 11} L ${mx} ${gy + 9} M ${mx - 8} ${gy + 4} Q ${mx} ${gy + 1} ${mx + 9} ${gy + 7}`} />}
                {variant === 1 && <path d={`M ${mx - 8} ${gy - 8} L ${mx + 8} ${gy - 8} L ${mx + 6} ${gy + 2} L ${mx - 6} ${gy + 2} Z M ${mx} ${gy + 2} L ${mx} ${gy + 10} M ${mx - 9} ${gy + 10} L ${mx + 9} ${gy + 10}`} />}
                {variant === 2 && <path d={`M ${mx} ${gy - 10} L ${mx} ${gy + 10} M ${mx - 9} ${gy - 2} L ${mx + 9} ${gy - 2} M ${mx - 7} ${gy - 7} L ${mx - 2} ${gy - 3} M ${mx + 7} ${gy + 3} L ${mx + 2} ${gy + 8}`} />}
                {variant === 3 && <path d={`M ${mx - 8} ${gy - 8} Q ${mx} ${gy - 12} ${mx + 8} ${gy - 6} M ${mx - 9} ${gy} L ${mx + 9} ${gy} M ${mx - 6} ${gy} Q ${mx - 8} ${gy + 8} ${mx - 10} ${gy + 10} M ${mx + 4} ${gy} L ${mx + 4} ${gy + 9} L ${mx + 9} ${gy + 9}`} />}
              </g>
            );
          })}
        </g>
      ))}

      {/* Ornate Carved Mahogany Ancestor Cabinet (Tủ thờ gỗ khảm trai) */}
      <g>
        {/* Portrait frame shelf */}
        <Box x={868} y={322} w={184} h={194} fill={woodDark} r={6} />
        <Box x={886} y={340} w={148} h={158} fill="#d7ceb9" r={3} sw={3} />
        <circle cx={960} cy={392} r={28} fill="#7f7668" />
        <Path d="M 918 494 Q 960 420 1002 494 Z" fill="#7f7668" sw={0} />
        {/* Cabinet body */}
        <Box x={696} y={554} w={528} h={28} fill={woodMid} r={4} />
        <Box x={712} y={582} w={496} h={204} fill={woodDark} r={3} />
        {/* 3 carved decorative cabinet panels with subtle mother-of-pearl gold-ivory inlay */}
        {[732, 898, 1064].map((px0) => (
          <g key={px0}>
            <Box x={px0} y={602} w={146} h={164} fill="#5e321c" r={4} sw={3} />
            <rect x={px0 + 14} y={616} width={118} height={136} rx={3} fill="none" stroke="#d8b566" strokeWidth={2.4} opacity={0.78} />
            <circle cx={px0 + 73} cy={684} r={24} fill="none" stroke="#e4c67a" strokeWidth={2.2} opacity={0.7} />
            <circle cx={px0 + 73} cy={684} r={8} fill="#e4c67a" opacity={0.55} />
          </g>
        ))}
        {/* Carved cabriole legs resting firmly on y = BASE */}
        <Box x={718} y={786} w={36} h={42} fill={woodDark} r={4} />
        <Box x={1166} y={786} w={36} h={42} fill={woodDark} r={4} />
        {/* Incense bowl + 2 glowing red lotus lamps + fruit tray + chrysanthemum vase */}
        <IncenseBowl x={960} y={554} frame={frame} s={0.92} />
        {[748, 1172].map((lx, li) => (
          <g key={lx}>
            <Glow id={`${uid}alamp${li}`} x={lx} y={500} r={75} color="#ff5e3a" opacity={lit ? 0.55 : 0.24} />
            <Box x={lx - 14} y={536} w={28} h={18} fill="#6b341c" r={3} sw={2.5} />
            <Path d={`M ${lx - 16} 536 Q ${lx - 22} 508 ${lx} 488 Q ${lx + 22} 508 ${lx + 16} 536 Z`} fill="#d93829" sw={3} />
            <circle cx={lx} cy={512} r={7} fill="#ffd97d" opacity={lit ? 0.95 : 0.65} />
          </g>
        ))}
        {/* Five-fruit tray (Mâm ngũ quả) */}
        <g transform="translate(838 554)">
          <Path d="M -38 -14 L 38 -14 L 24 0 L -24 0 Z" fill="#7c4724" sw={2.5} />
          <circle cx={-16} cy={-26} r={14} fill="#6c9e44" stroke={LINE} strokeWidth={2.5} />
          <circle cx={14} cy={-26} r={15} fill="#e8a532" stroke={LINE} strokeWidth={2.5} />
          <circle cx={0} cy={-44} r={14} fill="#df642b" stroke={LINE} strokeWidth={2.5} />
        </g>
        {/* Porcelain vase with yellow chrysanthemums (Bình hoa cúc vàng) */}
        <g transform="translate(1082 554)">
          <Path d="M -16 0 C -26 -24, -22 -52, -10 -70 L 10 -70 C 22 -52, 26 -24, 16 0 Z" fill="#e6e1d3" sw={3} />
          <Path d="M -14 -28 Q 0 -20 14 -28" stroke="#3c6799" sw={3} />
          {[[-14, -92], [0, -104], [14, -90], [-6, -80], [8, -82]].map(([fx, fy], fi) => (
            <g key={fi}>
              <line x1={0} y1={-68} x2={fx} y2={fy} stroke="#3c6e37" strokeWidth={3} />
              <circle cx={fx} cy={fy} r={9} fill="#f2c43d" stroke={LINE} strokeWidth={2} />
            </g>
          ))}
        </g>
      </g>

      {/* 7. MID-RIGHT: ELECTRIC WALL FAN, FAMILY PHOTO & CARVED WOODEN SETTEE (TRƯỜNG KỶ) */}
      {/* Vintage wall-mounted electric fan (Quạt treo tường điện cơ) */}
      <g transform="translate(1424 242)">
        <Box x={-16} y={36} w={32} h={46} fill="#3e7874" r={6} sw={3} />
        <line x1={-6} y1={82} x2={-6} y2={116} stroke="#e5dfd0" strokeWidth={2.5} />
        <circle cx={-6} cy={118} r={4} fill="#b83228" />
        <circle cx={0} cy={0} r={54} fill="#dce6e2" fillOpacity={0.28} stroke={LINE} strokeWidth={3.5} />
        <g transform={`rotate(${fanRot})`}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M 0 0 Q 18 -24 6 -44 Q -10 -42 -6 -16 Z" fill="#46968e" stroke={LINE} strokeWidth={2.2} transform={`rotate(${a})`} />
          ))}
        </g>
        {[0, 45, 90, 135].map((a) => (
          <line key={a} x1={-52} y1={0} x2={52} y2={0} stroke={LINE} strokeWidth={1.6} opacity={0.45} transform={`rotate(${a})`} />
        ))}
        <circle cx={0} cy={0} r={10} fill="#f4efe0" stroke={LINE} strokeWidth={3} />
      </g>
      {/* Framed family photo on wall */}
      <g transform="translate(1424 422)">
        <Box x={-56} y={-40} w={112} h={80} fill={woodMid} r={4} />
        <Box x={-46} y={-30} w={92} h={60} fill="#ded6c1" r={2} sw={2} />
        <circle cx={-16} cy={-4} r={10} fill="#7e7567" />
        <circle cx={14} cy={-6} r={11} fill="#726a5e" />
        <Path d="M -34 28 Q -16 6 2 28 M -4 28 Q 14 4 34 28" fill="#686055" sw={0} />
      </g>
      {/* Traditional carved wooden bench / settee against the back wall (Trường kỷ gỗ) */}
      <g transform={`translate(1292 ${BASE})`}>
        <Box x={6} y={-206} w={252} h={24} fill={woodMid} r={5} />
        {[24, 62, 100, 138, 176, 214].map((sx) => (
          <Box key={sx} x={sx} y={-182} w={22} h={84} fill={woodLight} r={3} sw={3} />
        ))}
        {/* Carved side armrests */}
        <Box x={-6} y={-146} w={24} h={58} fill={woodDark} r={6} />
        <Box x={246} y={-146} w={24} h={58} fill={woodDark} r={6} />
        {/* Seat plank & carved apron */}
        <Box x={-10} y={-98} w={284} h={28} fill={woodLight} r={4} />
        <Box x={10} y={-70} w={244} h={18} fill={woodDark} r={2} />
        {/* Legs resting on y = BASE */}
        <Box x={8} y={-70} w={22} h={72} fill={woodDark} r={3} />
        <Box x={234} y={-70} w={22} h={72} fill={woodDark} r={3} />
        {/* Woven brocade seat pillow */}
        <Box x={182} y={-144} w={54} h={46} fill="#b54437" r={10} sw={3} />
        <polygon points="209,-134 222,-121 209,-108 196,-121" fill="#e5c15f" />
      </g>

      {/* 8. RIGHT GREEN-BARRED WINDOW + LACE CURTAIN + CERAMIC POTTED PLANT */}
      <g>
        <Box x={1576} y={216} w={238} h={304} fill={woodDark} r={4} />
        <g clipPath={`url(#${uid}winclip)`}>
          <rect x={1592} y={232} width={206} height={272} fill={`url(#${uid}outsky)`} />
          {/* Lush banana leaf swaying outside the window */}
          <path d={`M 1815 430 Q ${1705 + sway * 0.6} 345 ${1618 + sway} 395 Q 1705 425 1815 470 Z`} fill={leafMid} stroke={LINE} strokeWidth={3} />
          <path d={`M 1575 475 Q ${1655 + sway * 0.4} 420 ${1725 + sway * 0.7} 465 L 1575 510 Z`} fill={leafDark} stroke={LINE} strokeWidth={3} />
        </g>
        {/* Signature Vietnamese jade-green iron window bars (Song sắt xanh) */}
        {[1632, 1674, 1716, 1758].map((bx) => (
          <line key={bx} x1={bx} y1={232} x2={bx} y2={504} stroke={night ? "#234a3e" : "#2f7862"} strokeWidth={6} />
        ))}
        {[316, 412].map((by) => (
          <line key={by} x1={1592} y1={by} x2={1798} y2={by} stroke={night ? "#234a3e" : "#2f7862"} strokeWidth={5} />
        ))}
        {/* Wooden windowsill */}
        <Box x={1564} y={504} w={262} h={20} fill={woodMid} r={3} />
        {/* Soft pleated floral-hemmed cream curtain fluttering on the left side of window */}
        <Path
          d={`M 1564 206 L 1664 206 C 1648 310, ${1656 + sway * 0.9} 420, ${1634 + sway * 1.1} 546 Q ${1594 + sway * 0.5} 534 1554 538 Z`}
          fill={night ? "#a8a290" : "#f3ecdc"}
          sw={3}
        />
        {/* Curtain pleats & embroidered bottom hem */}
        <path d={`M 1592 208 C 1586 320, ${1590 + sway * 0.4} 425, ${1582 + sway * 0.6} 537`} fill="none" stroke="#cfc5ae" strokeWidth={2.6} />
        <path d={`M 1624 208 C 1616 318, ${1622 + sway * 0.7} 422, ${1608 + sway * 0.9} 541`} fill="none" stroke="#cfc5ae" strokeWidth={2.6} />
        <path d={`M 1557 518 Q ${1594 + sway * 0.5} 514 ${1636 + sway * 1.0} 524`} fill="none" stroke="#c88d68" strokeWidth={3} strokeDasharray="8 6" opacity={0.8} />
        <line x1={1554} y1={206} x2={1826} y2={206} stroke={LINE} strokeWidth={6} />
        {[1572, 1600, 1628, 1656].map((rx) => (
          <circle key={rx} cx={rx} cy={206} r={5} fill="#d4aa4c" stroke={LINE} strokeWidth={2} />
        ))}
      </g>

      {/* Glazed blue-ceramic floor pot with broad tropical houseplant (right corner) */}
      <g transform={`translate(1720 ${BASE + 10})`}>
        {[-52, -26, 0, 26, 52].map((a) => (
          <path
            key={a}
            d="M 0 -76 Q 20 -150 4 -208 Q -22 -148 0 -76 Z"
            fill={a === 0 ? leafMid : leafDark}
            stroke={LINE}
            strokeWidth={3.2}
            transform={`rotate(${a + sway * 0.15} 0 -78)`}
          />
        ))}
        <Path d="M -46 -80 L 46 -80 C 42 -36, 34 -8, 28 0 L -28 0 C -34 -8, -42 -36, -46 -80 Z" fill={night ? "#26475a" : "#3a6e8c"} sw={3.5} />
        <Path d="M -40 -52 Q 0 -42 40 -52" stroke="#d8caa8" sw={3} />
        <Box x={-52} y={-88} w={104} h={14} fill={night ? "#2e5469" : "#4881a3"} r={5} sw={3} />
      </g>

      {/* 9. OVERHEAD ENAMEL HANGING LAMP WITH WARM TUNGSTEN LIGHT CONE */}
      <g transform={`rotate(${(Math.sin(frame / 55) * 1.1).toFixed(2)} 960 0)`}>
        <line x1={960} y1={84} x2={960} y2={198} stroke={LINE} strokeWidth={4} />
        <Path d="M 906 238 L 938 198 L 982 198 L 1014 238 Z" fill="#2f5c52" sw={3.8} />
        <ellipse cx={960} cy={238} rx={52} ry={10} fill="#f2ead4" stroke={LINE} strokeWidth={3} />
        <circle cx={960} cy={244} r={14} fill={lit ? "#fff1b8" : "#e5dec9"} stroke={LINE} strokeWidth={2.5} />
        {lit && (
          <>
            <Glow id={`${uid}hlamp`} x={960} y={295} r={540} color="#ffd07b" opacity={night ? 0.36 : 0.24} />
            <Glow id={`${uid}floorpool`} x={960} y={910} r={340} color="#ffe09e" opacity={night ? 0.18 : 0.12} />
          </>
        )}
      </g>
    </g>
  );
};

/**
 * Detailed outdoor Vietnamese rural house courtyard paved with glossy red ceramic tiles (sân nhà làng quê lót gạch men đỏ):
 * 3-bay tiled-roof countryside house with front veranda, 4 columns, carved wooden doors, green-barred windows,
 * 3-step red-tiled stairs, glowing veranda bulb, true 1-point perspective glossy red courtyard tiles (gạch men đỏ 40×40)
 * with anti-slip grooves, specular light sheen, bougainvillea brick garden wall & rainwater jar on the left,
 * brick flowerbed, potted marigolds, banana & areca palms on the right. Open floor y = 826..1080 (feet at y = 929).
 */
const RuralRedYard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  const sway = Math.sin(frame / 36) * 7;

  // Sky & atmospheric palette
  const skyTop = night ? "#0b1430" : dusk ? "#b8502e" : "#58aee0";
  const skyMid = night ? "#172752" : dusk ? "#e2844b" : "#9bd4f2";
  const skyBot = night ? "#253a6c" : dusk ? "#f5be79" : "#d9effa";
  const roofDark = night ? "#4a1f1a" : dusk ? "#8f3222" : "#a83d29";
  const roofLight = night ? "#612a22" : dusk ? "#ae432e" : "#c74d35";
  const wallFill = night ? "#8d8267" : dusk ? "#d8bd8e" : "#ecdcab";
  const wallShade = night ? "#6d644f" : dusk ? "#b99c6e" : "#d1be89";
  const verandaBg = night ? "#4f4739" : dusk ? "#947d5a" : "#b8a477";
  const woodDark = "#472918";
  const woodMid = "#6b3e24";
  const leafDark = night ? "#12291c" : dusk ? "#234224" : "#245c2c";
  const leafMid = night ? "#1c3b28" : dusk ? "#386030" : "#3e823a";
  const leafBright = night ? "#274e35" : dusk ? "#547c3c" : "#61a648";

  // True 1-point perspective red ceramic courtyard tile grid (y = 826..1098, VP = (960, 420))
  const VPX = 960;
  const VPY = 420;
  const rowsY = [826, 855, 890, 932, 984, 1048, 1098];
  const tileW0 = 112;
  const cols = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  const px = (c: number, y: number) => VPX + c * tileW0 * ((y - VPY) / (BASE - VPY));
  const bilerp = (
    tl: [number, number],
    tr: [number, number],
    br: [number, number],
    bl: [number, number],
    u: number,
    v: number,
  ): [number, number] => [
    (1 - v) * ((1 - u) * tl[0] + u * tr[0]) + v * ((1 - u) * bl[0] + u * br[0]),
    (1 - v) * ((1 - u) * tl[1] + u * tr[1]) + v * ((1 - u) * bl[1] + u * br[1]),
  ];
  const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const poly = (pts: [number, number][]) => pts.map(pt).join(" ");

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="58%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id={`${uid}roof`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={roofLight} />
          <stop offset="100%" stopColor={roofDark} />
        </linearGradient>
        <linearGradient id={`${uid}redgloss`} x1="0" y1="0" x2="1" y2="0.85">
          <stop offset="0%" stopColor={night ? "#8fb8ff" : dusk ? "#ffd39c" : "#ffffff"} stopOpacity={night ? 0.14 : 0.24} />
          <stop offset="38%" stopColor="#ffffff" stopOpacity={0.04} />
          <stop offset="54%" stopColor={lit ? "#ffda8e" : "#ffffff"} stopOpacity={lit ? 0.24 : 0.18} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0.02} />
        </linearGradient>
        <linearGradient id={`${uid}verandashade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b120c" stopOpacity={0.38} />
          <stop offset="35%" stopColor="#1b120c" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#1b120c" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* 1. SKY, CLOUDS / MOON & DISTANT VILLAGE TREELINE */}
      <rect x={0} y={0} width={1920} height={840} fill={`url(#${uid}sky)`} />
      {night ? (
        <g>
          <circle cx={1545} cy={135} r={46} fill="#f7f1d5" />
          <Glow id={`${uid}rmoon`} x={1545} y={135} r={160} color="#9bc0ff" opacity={0.34} />
          {[[180, 90], [340, 140], [520, 75], [760, 115], [1040, 82], [1260, 130], [1740, 92], [1835, 165], [1395, 76]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3 : 2} fill="#ffffff" opacity={0.78} />
          ))}
        </g>
      ) : (
        <g opacity={dusk ? 0.62 : 0.88}>
          <ellipse cx={310} cy={128} rx={125} ry={30} fill={dusk ? "#ffd29d" : "#ffffff"} />
          <ellipse cx={375} cy={112} rx={72} ry={24} fill={dusk ? "#ffdcb0" : "#ffffff"} />
          <ellipse cx={1485} cy={118} rx={138} ry={32} fill={dusk ? "#ffc88c" : "#ffffff"} />
          <ellipse cx={1555} cy={104} rx={78} ry={22} fill={dusk ? "#ffd8a6" : "#ffffff"} />
          {dusk && <Glow id={`${uid}dsun`} x={290} y={240} r={260} color="#ffae5c" opacity={0.42} />}
        </g>
      )}

      {/* Distant village foliage silhouette behind house */}
      <path
        d="M 0 540 Q 120 420 260 470 Q 420 385 600 450 Q 820 400 1050 455 Q 1320 390 1560 445 Q 1740 380 1920 465 L 1920 826 L 0 826 Z"
        fill={night ? "#152b20" : dusk ? "#3b5234" : "#5b8e4c"}
      />

      {/* Sculpted organic bamboo & village foliage cluster on the left behind the garden wall */}
      <g>
        {/* Layered organic tree canopy silhouette (multi-lobe hand-painted foliage, never flat ovals) */}
        <path
          d="M -20 620 L -20 430 Q 25 365 92 382 Q 148 338 216 376 Q 272 365 305 424 Q 340 448 326 518 L 310 625 Z"
          fill={leafDark}
          stroke={LINE}
          strokeWidth={3.5}
        />
        <path
          d="M 10 620 L 22 478 Q 68 424 134 446 Q 198 408 260 456 Q 312 468 308 538 L 295 622 Z"
          fill={leafMid}
          stroke={LINE}
          strokeWidth={3}
        />
        {/* Graceful arched bamboo culms with segmented nodes & wispy feathery frond clusters */}
        {[38, 72, 108, 150, 192].map((bx, i) => {
          const curveX = bx + 28 + sway * (0.45 + i * 0.12);
          const topY = 92 + (i % 3) * 42;
          return (
            <g key={`lb-${bx}`}>
              <path
                d={`M ${bx} 610 Q ${bx - 10 + i * 3} 360 ${curveX} ${topY}`}
                stroke={i % 2 === 0 ? leafDark : leafMid}
                strokeWidth={9 - (i % 2) * 2}
                strokeLinecap="round"
                fill="none"
              />
              {/* Bamboo joint rings */}
              {[220, 290, 360, 430].map((jy) => (
                <line key={jy} x1={bx + 2} y1={jy} x2={bx + 14} y2={jy - 2} stroke="#a6c478" strokeWidth={2} opacity={0.55} />
              ))}
              {/* Feathery tapered bamboo leaf sprays */}
              {[topY + 18, topY + 75, topY + 135].map((ly, li) => {
                const dir = (i + li) % 2 === 0 ? 1 : -1;
                const lx = bx + ((610 - ly) / 510) * (curveX - bx);
                return (
                  <g key={ly} transform={`translate(${lx.toFixed(1)} ${ly})`}>
                    <path d={`M 0 0 Q ${dir * 34} -18 ${dir * 66} -4 Q ${dir * 32} -4 0 0 Z`} fill={leafBright} stroke={LINE} strokeWidth={1.6} />
                    <path d={`M 0 2 Q ${dir * 38} -2 ${dir * 62} 18 Q ${dir * 26} 10 0 2 Z`} fill={leafMid} stroke={LINE} strokeWidth={1.6} />
                    <path d={`M 0 4 Q ${dir * 24} 16 ${dir * 42} 34 Q ${dir * 14} 18 0 4 Z`} fill={leafBright} stroke={LINE} strokeWidth={1.4} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>

      {/* Tall slender Areca palms (Hàng cau) & sculpted organic tropical trees on the right */}
      {[1645, 1742, 1835].map((ax, ai) => {
        const topY = 140 + ai * 34;
        const topX = ax + sway * (0.45 + ai * 0.12);
        return (
          <g key={`cau-${ax}`}>
            <path d={`M ${ax} 740 Q ${ax + (ai - 1) * 14} 450 ${topX} ${topY}`} stroke={night ? "#363b30" : "#787d63"} strokeWidth={13} fill="none" />
            {[250, 315, 380, 445, 510, 575].map((ry) => (
              <line key={ry} x1={ax - 6} y1={ry} x2={ax + 6} y2={ry} stroke={LINE} strokeWidth={2} opacity={0.35} />
            ))}
            {[-72, -36, -6, 28, 64, 102, 140, 175].map((ang) => {
              const rad = (ang * Math.PI) / 180;
              return (
                <path
                  key={ang}
                  d={`M ${topX} ${topY} Q ${topX + Math.cos(rad) * 68} ${topY - 26 + Math.sin(rad) * 34} ${topX + Math.cos(rad) * 124} ${topY + 24 + Math.sin(rad) * 58}`}
                  stroke={ang % 2 === 0 ? leafBright : leafMid}
                  strokeWidth={8}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
          </g>
        );
      })}
      {/* Sculpted multi-lobe mango & jackfruit canopy behind right side of house */}
      <path
        d="M 1575 715 Q 1555 560 1625 505 Q 1658 430 1745 438 Q 1810 388 1895 432 L 1940 465 L 1940 715 Z"
        fill={leafDark}
        stroke={LINE}
        strokeWidth={3.5}
      />
      <path
        d="M 1595 710 Q 1585 590 1648 548 Q 1692 486 1776 502 Q 1842 475 1925 524 L 1935 710 Z"
        fill={leafMid}
        stroke={LINE}
        strokeWidth={3}
      />

      {/* 2. TRADITIONAL 3-BAY VIETNAMESE COUNTRYSIDE TILED-ROOF HOUSE (NHÀ 3 GIAN MÁI NGÓI) */}
      <g>
        {/* Main red-tile pitched roof with layered roof tile rows & ornate ridge */}
        <polygon points="246,448 398,256 1502,256 1654,448" fill={`url(#${uid}roof)`} stroke={LINE} strokeWidth={5} />
        {/* Roof ridge beam & decorative ridge end caps (Bờ nóc) */}
        <Box x={386} y={240} w={1128} h={22} fill={night ? "#5c271f" : "#c7583e"} r={5} />
        <Box x={378} y={230} w={28} h={34} fill={night ? "#5c271f" : "#b84931"} r={5} />
        <Box x={1494} y={230} w={28} h={34} fill={night ? "#5c271f" : "#b84931"} r={5} />
        {/* Layered red roof tiles (6 horizontal overlapping tile courses + vertical ribs) */}
        {[286, 318, 350, 382, 414].map((ry, ri) => {
          const inset = 152 * ((448 - ry) / (448 - 256));
          const xL = 246 + inset;
          const xR = 1654 - inset;
          return (
            <g key={`rc-${ry}`}>
              <line x1={xL} y1={ry} x2={xR} y2={ry} stroke={LINE} strokeWidth={2.6} opacity={0.48} />
              {/* Subtle weathered moss patch on a few old tiles */}
              {ri === 2 && <ellipse cx={580} cy={ry - 6} rx={48} ry={8} fill="#4a6b38" opacity={0.25} />}
              {ri === 3 && <ellipse cx={1310} cy={ry - 6} rx={58} ry={9} fill="#4a6b38" opacity={0.22} />}
            </g>
          );
        })}
        {Array.from({length: 27}, (_, i) => {
          const t = (i + 1) / 28;
          const tx = 398 + t * (1502 - 398);
          const bx = 246 + t * (1654 - 246);
          return <line key={`rt-${i}`} x1={tx} y1={262} x2={bx} y2={446} stroke={LINE} strokeWidth={2.2} opacity={0.34} />;
        })}
        {/* Scalloped front terracotta roof eaves (Hàng ngói ống viền mái) & dark timber fascia board */}
        <rect x={244} y={448} width={1412} height={22} fill={woodDark} stroke={LINE} strokeWidth={4} />
        {Array.from({length: 28}, (_, i) => {
          const ex = 270 + i * 50.4;
          return <path key={`ev-${i}`} d={`M ${ex - 25} 444 Q ${ex} 462 ${ex + 25} 444`} fill={roofDark} stroke={LINE} strokeWidth={2.6} />;
        })}
        <line x1={250} y1={460} x2={1650} y2={460} stroke="#8c5433" strokeWidth={2.5} opacity={0.45} />

        {/* Recessed veranda back wall (Mặt tiền 3 gian có hiên sâu) */}
        <Box x={312} y={468} w={1276} h={314} fill={verandaBg} r={2} />
        {/* Lower glazed ceramic dado tiling along front facade wall */}
        <rect x={314} y={666} width={1272} height={114} fill={night ? "#4a5c54" : dusk ? "#8b9484" : "#9db5a7"} />
        <rect x={314} y={654} width={1272} height={14} fill={night ? "#233d38" : "#345e56"} stroke={LINE} strokeWidth={2.5} />
        {/* Veranda cast shadow from overhanging roof */}
        <rect x={314} y={468} width={1272} height={112} fill={`url(#${uid}verandashade)`} />

        {/* CENTER BAY: 4-Panel Traditional Wooden Front Door (Cửa chính gian giữa) */}
        <g>
          {/* Transom iron grille above center door */}
          <Box x={776} y={492} w={348} h={42} fill={woodDark} r={2} />
          <Box x={788} y={500} w={324} h={26} fill={night ? "#2d2419" : "#221a14"} r={2} sw={2} />
          {[834, 880, 926, 974, 1020, 1066].map((gx) => (
            <line key={gx} x1={gx} y1={500} x2={gx} y2={526} stroke="#9e7b49" strokeWidth={3} />
          ))}
          {/* Open center doorway showing warm glowing interior altar room */}
          <Box x={776} y={534} w={348} h={248} fill={woodDark} r={2} />
          <rect x={852} y={544} width={196} height={236} fill={night ? "#4a331d" : dusk ? "#59412b" : "#3a2c22"} />
          {lit && (
            <>
              <Glow id={`${uid}inglow`} x={950} y={655} r={140} color="#ffc96e" opacity={night ? 0.5 : 0.3} />
              {/* Faint warm altar silhouette visible inside the house */}
              <rect x={906} y={666} width={88} height={62} fill="#6b341c" opacity={0.7} />
              <circle cx={918} cy={656} r={5} fill="#ff663d" opacity={0.9} />
              <circle cx={982} cy={656} r={5} fill="#ff663d" opacity={0.9} />
            </>
          )}
          {/* Left & Right outer paneled wooden door leaves + folded inner leaves */}
          {[784, 1048].map((dx) => (
            <g key={`dl-${dx}`}>
              <Box x={dx} y={542} w={68} h={238} fill={woodMid} r={2} sw={3.5} />
              <Box x={dx + 10} y={556} w={48} h={84} fill="#7d4a2b" r={2} sw={2.5} />
              <Box x={dx + 10} y={656} w={48} h={108} fill="#7d4a2b" r={2} sw={2.5} />
            </g>
          ))}
        </g>

        {/* LEFT & RIGHT BAY WINDOWS (Cửa sổ gỗ song sắt xanh có mái chống) */}
        {[466, 1252].map((wx) => (
          <g key={`win-${wx}`}>
            <Box x={wx} y={530} w={182} h={154} fill={woodDark} r={3} />
            <Box x={wx + 12} y={542} w={158} h={130} fill={night ? "#43311d" : "#2f241c"} r={2} sw={2.5} />
            {lit && <rect x={wx + 14} y={544} width={154} height={126} fill="#ffb85c" opacity={night ? 0.28 : 0.14} />}
            {/* Green iron bars */}
            {[42, 79, 116, 150].map((dx) => (
              <line key={dx} x1={wx + dx} y1={542} x2={wx + dx} y2={672} stroke={night ? "#234a3f" : "#2f7a62"} strokeWidth={5} />
            ))}
            <line x1={wx + 12} y1={607} x2={wx + 170} y2={607} stroke={night ? "#234a3f" : "#2f7a62"} strokeWidth={4.5} />
            {/* Open side wooden shutters */}
            <Box x={wx - 44} y={534} w={42} h={146} fill={woodMid} r={2} sw={3} />
            <Box x={wx + 184} y={534} w={42} h={146} fill={woodMid} r={2} sw={3} />
            {/* Windowsill */}
            <Box x={wx - 8} y={680} w={198} h={14} fill={wallShade} r={2} sw={3} />
          </g>
        ))}

        {/* Small wooden bench tucked under left veranda + bamboo birdcage hanging under right veranda */}
        <g transform="translate(460 780)">
          <Box x={0} y={-56} w={175} h={14} fill={woodMid} r={3} sw={3} />
          <Box x={14} y={-42} w={14} h={42} fill={woodDark} r={2} sw={2.5} />
          <Box x={147} y={-42} w={14} h={42} fill={woodDark} r={2} sw={2.5} />
        </g>
        {/* Traditional bamboo birdcage hanging gently under the right veranda eaves (Lồng chim tre) */}
        <g transform={`translate(1458 468) rotate(${(Math.sin(frame / 44) * 2.2).toFixed(2)})`}>
          <line x1={0} y1={0} x2={0} y2={26} stroke={LINE} strokeWidth={3} />
          <path d="M -26 52 Q -26 26 0 24 Q 26 26 26 52 L 26 98 L -26 98 Z" fill="#d9c698" fillOpacity={0.22} stroke="#8c6232" strokeWidth={3.2} />
          {[-14, 0, 14].map((cx) => (
            <line key={cx} x1={cx} y1={28} x2={cx} y2={98} stroke="#8c6232" strokeWidth={2} />
          ))}
          <line x1={-26} y1={66} x2={26} y2={66} stroke="#8c6232" strokeWidth={2.4} />
          <Box x={-29} y={96} w={58} h={10} fill="#7a4c26" r={3} sw={2.5} />
          {/* Tiny silhouette songbird perched inside */}
          <ellipse cx={4} cy={78} rx={9} ry={6} fill={night ? "#4a4339" : "#61513d"} />
          <circle cx={12} cy={73} r={4.5} fill={night ? "#4a4339" : "#61513d"} />
        </g>

        {/* 4 VERANDA COLUMNS (4 cột hiên vuông có phào chỉ & chân đế ốp gạch) */}
        {[326, 706, 1146, 1526].map((cx) => (
          <g key={`col-${cx}`}>
            <Box x={cx} y={468} w={48} h={314} fill={wallFill} r={2} sw={4} />
            <rect x={cx + 34} y={470} width={12} height={310} fill={wallShade} opacity={0.65} />
            {/* Capital & column plinth */}
            <Box x={cx - 8} y={468} w={64} h={20} fill={wallFill} r={3} sw={3.5} />
            <Box x={cx - 6} y={736} w={60} h={46} fill={night ? "#5e3328" : "#9c4331"} r={2} sw={3.5} />
          </g>
        ))}

        {/* VERANDA FLOOR + 3 RED-TILED STEPS (BẬC TAM CẤP LÓT GẠCH MEN ĐỎ) */}
        <Box x={294} y={778} w={1312} h={18} fill={night ? "#6e2e24" : "#b84934"} r={2} sw={3.5} />
        <Box x={282} y={796} w={1336} h={16} fill={night ? "#5c251d" : "#a13d2a"} r={2} sw={3.5} />
        <Box x={268} y={812} w={1364} h={16} fill={night ? "#4d1f18" : "#8c3323"} r={2} sw={3.5} />
        {/* Subtle tile joints along the red steps */}
        {Array.from({length: 13}, (_, i) => {
          const sx = 360 + i * 100;
          return <line key={sx} x1={sx} y1={778} x2={sx} y2={826} stroke="#e3d3c3" strokeWidth={2} opacity={0.4} />;
        })}

        {/* Warm hanging veranda porch bulb (Đèn hiên trước) */}
        <g>
          <line x1={950} y1={468} x2={950} y2={504} stroke={LINE} strokeWidth={3.5} />
          <Path d="M 926 520 L 940 504 L 960 504 L 974 520 Z" fill="#2f5c52" sw={3} />
          <circle cx={950} cy={525} r={10} fill={lit ? "#fff3bd" : "#e6dfc8"} stroke={LINE} strokeWidth={2.5} />
          {lit && (
            <>
              <Glow id={`${uid}plamp`} x={950} y={548} r={340} color="#ffd07b" opacity={night ? 0.45 : 0.28} />
              <Glow id={`${uid}pfloor`} x={950} y={900} r={380} color="#ffcf7d" opacity={night ? 0.24 : 0.14} />
            </>
          )}
        </g>
      </g>

      {/* 3. TRUE 1-POINT PERSPECTIVE GLOSSY RED CERAMIC COURTYARD TILES (SÂN LÓT GẠCH MEN ĐỎ CHI TIẾT!) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={night ? "#5a271f" : "#9e3f2d"} />
      {rowsY.slice(0, -1).map((y0, r) => {
        const y1 = rowsY[r + 1];
        return cols.map((c) => {
          const tl: [number, number] = [px(c, y0), y0];
          const tr: [number, number] = [px(c + 1, y0), y0];
          const br: [number, number] = [px(c + 1, y1), y1];
          const bl: [number, number] = [px(c, y1), y1];
          // Natural kiln-fired tonal variation across authentic red glazed ceramic courtyard tiles
          const vHash = Math.abs((r * 7 + c * 13 + spec.seed) % 5);
          const palette = night
            ? ["#5e2921", "#662d24", "#59261e", "#6b3026", "#612b22"]
            : dusk
              ? ["#963928", "#a2402d", "#8d3424", "#a84430", "#9b3c2a"]
              : ["#ae4430", "#b84b36", "#a43e2c", "#be513b", "#ad432f"];
          const tileFill = palette[vHash];
          const grout = night ? "#3a2622" : dusk ? "#734e44" : "#c7b8a8";
          const grooveDark = night ? "#3e1914" : "#7a2a1d";
          const grooveHi = night ? "#824538" : "#d97b62";

          // Authentic Vietnamese 40x40 red courtyard ceramic tile details:
          // beveled inner perimeter + 2x2 anti-slip cross grooves + subtle center diamond/circle relief
          const iTL = bilerp(tl, tr, br, bl, 0.08, 0.08);
          const iTR = bilerp(tl, tr, br, bl, 0.92, 0.08);
          const iBR = bilerp(tl, tr, br, bl, 0.92, 0.92);
          const iBL = bilerp(tl, tr, br, bl, 0.08, 0.92);
          const tMid = bilerp(tl, tr, br, bl, 0.5, 0.08);
          const bMid = bilerp(tl, tr, br, bl, 0.5, 0.92);
          const lMid = bilerp(tl, tr, br, bl, 0.08, 0.5);
          const rMid = bilerp(tl, tr, br, bl, 0.92, 0.5);
          const dTop = bilerp(tl, tr, br, bl, 0.5, 0.34);
          const dRight = bilerp(tl, tr, br, bl, 0.66, 0.5);
          const dBot = bilerp(tl, tr, br, bl, 0.5, 0.66);
          const dLeft = bilerp(tl, tr, br, bl, 0.34, 0.5);
          // Gloss highlight streak along top-left edge of each glazed tile
          const gA = bilerp(tl, tr, br, bl, 0.14, 0.16);
          const gB = bilerp(tl, tr, br, bl, 0.78, 0.16);

          return (
            <g key={`rt-${r}-${c}`}>
              <polygon points={poly([tl, tr, br, bl])} fill={tileFill} stroke={grout} strokeWidth={2.4} />
              {/* Inner recessed tile frame */}
              <polygon points={poly([iTL, iTR, iBR, iBL])} fill="none" stroke={grooveDark} strokeWidth={1.3} opacity={0.48} />
              {/* Anti-slip 4-quadrant ceramic grooves (rãnh gạch men đỏ lát sân) */}
              <line x1={tMid[0]} y1={tMid[1]} x2={bMid[0]} y2={bMid[1]} stroke={grooveDark} strokeWidth={1.5} opacity={0.5} />
              <line x1={lMid[0]} y1={lMid[1]} x2={rMid[0]} y2={rMid[1]} stroke={grooveDark} strokeWidth={1.5} opacity={0.5} />
              {/* Subtle center diamond emboss */}
              <polygon points={poly([dTop, dRight, dBot, dLeft])} fill={grooveDark} opacity={0.14} stroke={grooveDark} strokeWidth={1.2} />
              {/* Glazed ceramic top-bevel highlight */}
              <line x1={gA[0]} y1={gA[1]} x2={gB[0]} y2={gB[1]} stroke={grooveHi} strokeWidth={1.5} opacity={night ? 0.25 : 0.42} />
            </g>
          );
        });
      })}

      {/* Ground contact shadow under house steps + glossy glazed sheen across red courtyard tiles */}
      <line x1={0} y1={BASE} x2={1920} y2={BASE} stroke={LINE} strokeWidth={4.5} />
      <rect x={260} y={BASE} width={1380} height={22} fill="#140906" opacity={0.22} />
      <rect x={0} y={BASE} width={1920} height={1080 - BASE} fill={`url(#${uid}redgloss)`} />
      {/* Subtle warm glossy reflection on the red ceramic tiles straight in front of the glowing doorway */}
      {lit && <polygon points={`845,${BASE} 1055,${BASE} 1165,1080 735,1080`} fill="#ffcf78" opacity={night ? 0.15 : 0.1} />}

      {/* 4. LEFT SIDE COURTYARD PROPS: BRICK WALL, BOUGAINVILLEA FLOWERS & EARTHENWARE WATER JAR */}
      <g>
        {/* Low weathered brick garden wall enclosing the left yard */}
        <Box x={-10} y={626} w={296} h={202} fill={night ? "#6e5c4a" : dusk ? "#b59674" : "#cfba97"} r={2} sw={4} />
        <Box x={-10} y={612} w={306} h={20} fill={night ? "#5c271f" : "#a64331"} r={3} sw={3.5} />
        {/* Exposed brick accents & moss patches on garden wall */}
        <rect x={24} y={688} width={36} height={16} fill="#9c4836" opacity={0.55} />
        <rect x={64} y={688} width={36} height={16} fill="#8a3c2d" opacity={0.5} />
        <rect x={44} y={708} width={36} height={16} fill="#9c4836" opacity={0.45} />
        <ellipse cx={120} cy={824} rx={44} ry={6} fill="#3c6634" opacity={0.42} />

        {/* Cascading organic magenta Bougainvillea vine (Giàn hoa giấy leo rủ tự nhiên trên bờ tường) */}
        <g>
          {/* Main woody creeping vine & leafy silhouette */}
          <path d={`M -4 606 Q 78 525 182 572 Q 252 604 ${274 + sway * 0.4} 674`} fill="none" stroke="#4a3122" strokeWidth={7} strokeLinecap="round" />
          <path
            d={`M -6 618 L -6 544 Q 44 504 106 522 Q 168 504 218 548 Q 262 562 ${274 + sway * 0.35} 624 Q 250 676 ${222 + sway * 0.3} 658 Q 168 626 112 630 Q 48 646 -6 618 Z`}
            fill={leafDark}
            stroke={LINE}
            strokeWidth={3}
          />
          <path
            d={`M 6 604 Q 54 532 118 544 Q 178 530 228 574 Q 258 600 ${252 + sway * 0.35} 642 Q 204 624 148 614 Q 82 624 6 604 Z`}
            fill={leafMid}
            stroke={LINE}
            strokeWidth={2.5}
          />
          {/* Rich overlapping organic bougainvillea bract clusters (petal clouds, never polka-dot circles!) */}
          {[
            [26, 562, 1.05], [64, 540, 1.15], [108, 554, 1.0], [150, 542, 1.12],
            [194, 568, 1.05], [230, 598, 0.98], [254, 636, 0.9], [78, 592, 0.92], [166, 588, 0.94],
          ].map(([fx, fy, fs], fi) => {
            const px0 = fx + sway * (0.2 + fi * 0.03);
            const c1 = night ? "#8c2250" : "#d92d72";
            const c2 = night ? "#ab3065" : "#f25596";
            const c3 = night ? "#751c43" : "#bd2061";
            return (
              <g key={`bg-${fi}`} transform={`translate(${px0.toFixed(1)} ${fy}) scale(${fs})`}>
                <path d="M -16 -2 Q -20 -16 -6 -16 Q 2 -24 12 -14 Q 22 -12 18 2 Q 20 14 6 14 Q -4 20 -14 10 Z" fill={c3} stroke={LINE} strokeWidth={2} />
                <path d="M -12 -6 Q -6 -16 4 -10 Q 14 -14 14 -2 Q 12 8 2 10 Q -10 10 -12 -6 Z" fill={c1} />
                <path d="M -6 -4 Q 0 -10 7 -4 Q 8 4 0 6 Q -6 4 -6 -4 Z" fill={c2} />
                <circle cx={0} cy={-1} r={2.2} fill="#fde68a" opacity={0.85} />
              </g>
            );
          })}
        </g>

        {/* Traditional glazed terracotta rainwater jar (Lu nước sành góc sân) + woven winnowing tray (cái nia) + broom */}
        <g transform={`translate(215 ${BASE + 12})`}>
          {/* Woven bamboo winnowing tray (Cái nia tre) leaning against left wall */}
          <ellipse cx={-122} cy={-66} rx={48} ry={66} transform="rotate(-12 -122 -66)" fill="#c9a46b" stroke={LINE} strokeWidth={3.5} />
          <ellipse cx={-122} cy={-66} rx={40} ry={58} transform="rotate(-12 -122 -66)" fill="#d9b67e" stroke="#8a6434" strokeWidth={2} />
          <path d="M -154 -84 L -94 -94 M -158 -62 L -88 -72 M -152 -40 L -90 -50 M -130 -120 L -114 -14" stroke="#9e743f" strokeWidth={1.6} opacity={0.55} />
          {/* Leaning coconut-rib yard broom behind jar */}
          <line x1={-66} y1={-160} x2={-42} y2={-6} stroke="#785232" strokeWidth={6} strokeLinecap="round" />
          <polygon points="-58,-44 -28,-44 -20,2 -68,2" fill="#9c7a48" stroke={LINE} strokeWidth={2.8} />
          {/* Earthenware jar */}
          <ellipse cx={0} cy={4} rx={58} ry={12} fill="#140906" opacity={0.28} />
          <Path
            d="M -38 -118 C -66 -86, -68 -36, -42 0 L 42 0 C 68 -36, 66 -86, 38 -118 Z"
            fill={night ? "#4d2d1f" : "#784129"}
            sw={3.8}
          />
          {/* Glazed terracotta shoulder highlight & decorative band */}
          <path d="M -52 -64 Q 0 -50 52 -64" fill="none" stroke="#a66949" strokeWidth={4} />
          <path d="M -36 -96 C -48 -74, -46 -44, -32 -16" fill="none" stroke="#c48a68" strokeWidth={5} strokeLinecap="round" opacity={0.4} />
          {/* Rim & wooden cover */}
          <Box x={-44} y={-130} w={88} h={14} fill={night ? "#3d2318" : "#613320"} r={5} sw={3.2} />
          <Box x={-48} y={-140} w={96} h={12} fill="#9c6c42" r={4} sw={3} />
          <Box x={-12} y={-148} w={24} h={10} fill="#784f2e" r={3} sw={2.5} />
        </g>
      </g>

      {/* 5. RIGHT SIDE COURTYARD PROPS: BRICK FLOWERBED, MARIGOLDS, BANANA LEAVES & KUMQUAT POT */}
      <g>
        {/* Low red-brick courtyard garden planter wall (Bồn hoa xây gạch bên phải sân) with staggered brick joints */}
        <Box x={1612} y={710} w={320} h={124} fill={night ? "#5c271f" : "#a84432"} r={3} sw={4} />
        <Box x={1604} y={698} w={332} h={18} fill={night ? "#6e3126" : "#bf523d"} r={3} sw={3.5} />
        {[742, 774, 804].map((by, bi) => (
          <g key={by}>
            <line x1={1614} y1={by} x2={1920} y2={by} stroke="#e3d3c3" strokeWidth={2} opacity={0.42} />
            {[1655, 1735, 1815, 1895].map((bx) => (
              <line key={bx} x1={bx + (bi % 2) * 38} y1={by - 32} x2={bx + (bi % 2) * 38} y2={by} stroke="#e3d3c3" strokeWidth={1.8} opacity={0.36} />
            ))}
          </g>
        ))}
        {/* Organic tropical foliage + ruffled golden marigold blooms (Hoa cúc vạn thọ & lá chuối) */}
        <g>
          {/* Broad veined banana leaves arching gracefully over the right flowerbed */}
          <path d={`M 1868 700 Q ${1770 + sway * 0.5} 558 ${1648 + sway} 596 Q 1750 644 1868 700 Z`} fill={leafBright} stroke={LINE} strokeWidth={3.4} />
          <path d={`M 1868 700 Q ${1764 + sway * 0.5} 605 ${1658 + sway * 0.9} 600`} fill="none" stroke={leafDark} strokeWidth={2.5} opacity={0.65} />
          <path d={`M 1894 700 Q ${1815 + sway * 0.4} 508 ${1720 + sway * 0.9} 516 Q 1805 592 1894 700 Z`} fill={leafMid} stroke={LINE} strokeWidth={3.4} />
          {/* Organic serrated shrub silhouette inside brick planter */}
          <path
            d="M 1622 698 Q 1632 652 1672 654 Q 1698 624 1742 644 Q 1786 618 1834 640 Q 1878 626 1918 656 L 1924 698 Z"
            fill={leafDark}
            stroke={LINE}
            strokeWidth={3}
          />
          <path
            d="M 1636 698 Q 1656 664 1702 666 Q 1742 642 1788 658 Q 1842 642 1904 670 L 1912 698 Z"
            fill={leafMid}
            stroke={LINE}
            strokeWidth={2.4}
          />
          {/* Ruffled multi-petal golden marigold blooms (Cúc vạn thọ) */}
          {[[1658, 668], [1698, 646], [1740, 662], [1784, 642], [1826, 656], [1868, 648], [1900, 668]].map(([mx, my], mi) => (
            <g key={mi} transform={`translate(${mx} ${my})`}>
              <path d="M 0 -12 Q 6 -14 8 -7 Q 15 -5 12 2 Q 14 9 6 10 Q 2 15 -4 10 Q -12 10 -12 2 Q -15 -5 -8 -7 Q -6 -14 0 -12 Z" fill={mi % 2 === 0 ? "#f5b82e" : "#e8841c"} stroke={LINE} strokeWidth={2} />
              <circle cx={0} cy={0} r={4.5} fill={mi % 2 === 0 ? "#d97706" : "#fde047"} />
            </g>
          ))}
        </g>

        {/* Potted kumquat / bonsai pot beside the right veranda steps */}
        <g transform={`translate(1568 ${BASE + 12})`}>
          <ellipse cx={0} cy={4} rx={42} ry={9} fill="#140906" opacity={0.28} />
          <path d="M 0 -64 L 0 -138 M 0 -104 L -24 -128 M 0 -114 L 26 -136" stroke="#4f311c" strokeWidth={6} strokeLinecap="round" />
          <circle cx={0} cy={-146} r={34} fill={leafMid} stroke={LINE} strokeWidth={3} />
          <circle cx={-26} cy={-124} r={24} fill={leafDark} stroke={LINE} strokeWidth={3} />
          <circle cx={26} cy={-128} r={24} fill={leafBright} stroke={LINE} strokeWidth={3} />
          {[[-12, -152], [14, -142], [-22, -120], [22, -122], [0, -132]].map(([ox, oy], oi) => (
            <circle key={oi} cx={ox} cy={oy} r={6} fill="#f29224" stroke={LINE} strokeWidth={1.8} />
          ))}
          <Path d="M -34 -68 L 34 -68 L 26 0 L -26 0 Z" fill={night ? "#2b4d61" : "#3f7494"} sw={3.5} />
          <Box x={-38} y={-76} w={76} h={12} fill={night ? "#365f78" : "#518eb3"} r={4} sw={3} />
        </g>
      </g>
    </g>
  );
};

/**
 * Detailed outdoor old-times Vietnamese mud-walled thatched house & packed-earth courtyard (làng quê nhà tranh vách đất, sân đất nện):
 * Layered straw-thatch pitched roof with bamboo ridge cross-ties, weathered straw-clay walls, rough timber posts,
 * propped bamboo-lattice windows, open plank doorway with warm oil-lamp glow inside, packed-earth yard with natural
 * soil variation, pebbles, tufts of grass, woven bamboo fence with red hibiscus, rainwater jar & bamboo gutter,
 * golden haystack (cây rơm), banana grove, stacked firewood, and free-range village chickens. Feet at y = 929.
 */
const RuralMudYard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  const sway = Math.sin(frame / 38) * 7;

  const skyTop = night ? "#0b132b" : dusk ? "#b54c2c" : "#5eaed9";
  const skyMid = night ? "#16244b" : dusk ? "#e08448" : "#a3d6f0";
  const skyBot = night ? "#253766" : dusk ? "#f2bd77" : "#dceef7";
  const thatchTop = night ? "#4a3c29" : dusk ? "#9e7b49" : "#b8955a";
  const thatchMid = night ? "#3d3121" : dusk ? "#856539" : "#9c7b46";
  const thatchDark = night ? "#2d2317" : dusk ? "#664b29" : "#785c32";
  const mudWall = night ? "#695843" : dusk ? "#b5956c" : "#c7aa7f";
  const mudShade = night ? "#524433" : dusk ? "#947753" : "#a68a62";
  const earthTop = night ? "#4a3c2f" : dusk ? "#8f6f51" : "#ab8b65";
  const earthBot = night ? "#382c22" : dusk ? "#73573d" : "#8c6e4b";
  const woodDark = "#3f2818";
  const woodMid = "#634027";
  const bambooC = night ? "#4d4c32" : "#9a8f54";
  const leafDark = night ? "#12261a" : dusk ? "#244023" : "#25592b";
  const leafMid = night ? "#1d3826" : dusk ? "#395e2f" : "#3f7d3a";
  const leafBright = night ? "#294d34" : dusk ? "#547a3c" : "#61a147";
  const strawGold = night ? "#5c4a2e" : dusk ? "#ba8c45" : "#d4a957";
  const strawShade = night ? "#42341f" : dusk ? "#8c662e" : "#a67e3a";

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="56%" stopColor={skyMid} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <linearGradient id={`${uid}earth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={earthTop} />
          <stop offset="100%" stopColor={earthBot} />
        </linearGradient>
        <linearGradient id={`${uid}thatch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={thatchTop} />
          <stop offset="62%" stopColor={thatchMid} />
          <stop offset="100%" stopColor={thatchDark} />
        </linearGradient>
        <linearGradient id={`${uid}eaveshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#140c06" stopOpacity={0.44} />
          <stop offset="45%" stopColor="#140c06" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#140c06" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* 1. SKY, CLOUDS / MOON & DISTANT VILLAGE BAMBOO BELT */}
      <rect x={0} y={0} width={1920} height={836} fill={`url(#${uid}sky)`} />
      {night ? (
        <g>
          <circle cx={340} cy={136} r={44} fill="#f5efd2" />
          <Glow id={`${uid}mmoon`} x={340} y={136} r={160} color="#9bc0ff" opacity={0.34} />
          {[[160, 82], [540, 95], [780, 74], [1080, 108], [1340, 78], [1560, 126], [1780, 86], [1220, 146]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3 : 2} fill="#ffffff" opacity={0.78} />
          ))}
        </g>
      ) : (
        <g opacity={dusk ? 0.6 : 0.86}>
          <ellipse cx={360} cy={136} rx={120} ry={28} fill={dusk ? "#ffd29e" : "#ffffff"} />
          <ellipse cx={428} cy={120} rx={68} ry={22} fill={dusk ? "#ffddb0" : "#ffffff"} />
          <ellipse cx={1470} cy={126} rx={130} ry={30} fill={dusk ? "#ffc88d" : "#ffffff"} />
          {dusk && <Glow id={`${uid}msun`} x={1520} y={240} r={260} color="#ffa959" opacity={0.4} />}
        </g>
      )}

      {/* Distant rolling village tree line & rice-field horizon haze */}
      <path
        d="M 0 550 Q 150 440 310 480 Q 490 398 700 460 Q 940 412 1180 462 Q 1420 400 1650 455 Q 1790 408 1920 465 L 1920 826 L 0 826 Z"
        fill={night ? "#14261c" : dusk ? "#3b5233" : "#5c8c4c"}
      />

      {/* Sculpted tall bamboo grove framing the left background */}
      <g>
        <path
          d="M -20 650 L -20 415 Q 35 352 108 374 Q 176 330 245 376 Q 295 390 312 470 L 305 650 Z"
          fill={leafDark}
          stroke={LINE}
          strokeWidth={3.5}
        />
        <path
          d="M 10 650 L 22 470 Q 75 412 148 438 Q 214 405 278 462 L 285 650 Z"
          fill={leafMid}
          stroke={LINE}
          strokeWidth={3}
        />
        {[34, 70, 108, 146, 188].map((bx, i) => {
          const tipX = bx + 42 + sway * (0.5 + i * 0.12);
          const tipY = 86 + (i % 3) * 44;
          return (
            <g key={`mb-${bx}`}>
              <path d={`M ${bx} 635 Q ${bx - 8 + i * 4} 345 ${tipX} ${tipY}`} stroke={i % 2 === 0 ? leafDark : leafMid} strokeWidth={9 - (i % 2) * 2} strokeLinecap="round" fill="none" />
              {[210, 290, 370, 450].map((jy) => {
                const frac = Math.max(0, Math.min(1, (635 - jy) / (635 - tipY)));
                const jx = bx + frac * (tipX - bx) - (1 - frac) * frac * 18;
                return <line key={jy} x1={jx - 5} y1={jy} x2={jx + 6} y2={jy - 2} stroke="#b3cc82" strokeWidth={2} opacity={0.55} />;
              })}
              {[tipY + 18, tipY + 78, tipY + 142].map((ly, li) => {
                const dir = (i + li) % 2 === 0 ? 1 : -1;
                const lx = bx + ((635 - ly) / 535) * (tipX - bx);
                return (
                  <g key={ly} transform={`translate(${lx.toFixed(1)} ${ly})`}>
                    <path d={`M 0 0 Q ${dir * 34} -16 ${dir * 66} -2 Q ${dir * 30} -3 0 0 Z`} fill={leafBright} stroke={LINE} strokeWidth={1.6} />
                    <path d={`M 0 3 Q ${dir * 36} 0 ${dir * 60} 20 Q ${dir * 26} 10 0 3 Z`} fill={leafMid} stroke={LINE} strokeWidth={1.5} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>

      {/* Areca palms & banana trees behind the right side of the house */}
      {[1660, 1758, 1848].map((ax, ai) => {
        const topY = 148 + ai * 36;
        const topX = ax + sway * (0.45 + ai * 0.12);
        return (
          <g key={`mcau-${ax}`}>
            <path d={`M ${ax} 750 Q ${ax + (ai - 1) * 14} 455 ${topX} ${topY}`} stroke={night ? "#363b30" : "#787d63"} strokeWidth={12} fill="none" />
            {[-70, -34, 0, 34, 70, 110, 150].map((ang) => {
              const rad = (ang * Math.PI) / 180;
              return (
                <path
                  key={ang}
                  d={`M ${topX} ${topY} Q ${topX + Math.cos(rad) * 66} ${topY - 24 + Math.sin(rad) * 32} ${topX + Math.cos(rad) * 118} ${topY + 24 + Math.sin(rad) * 54}`}
                  stroke={ang % 2 === 0 ? leafBright : leafMid}
                  strokeWidth={7.5}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
          </g>
        );
      })}
      <path
        d="M 1540 830 Q 1545 555 1625 492 Q 1685 432 1770 448 Q 1845 408 1935 452 L 1935 830 Z"
        fill={leafDark}
        stroke={LINE}
        strokeWidth={3.5}
      />
      <path
        d="M 1575 830 Q 1595 585 1668 542 Q 1735 488 1825 512 Q 1882 496 1930 538 L 1930 830 Z"
        fill={leafMid}
        stroke={LINE}
        strokeWidth={3}
      />

      {/* 2. OLD VIETNAMESE THATCHED-ROOF MUD-WALLED HOUSE (NHÀ TRANH VÁCH ĐẤT 3 GIAN) */}
      <g>
        {/* Main mud-plaster house facade (Tường đất sét trộn rơm) */}
        <Box x={338} y={482} w={1184} h={316} fill={mudWall} r={3} sw={4} />
        {/* Weathered lower earthen damp/soil band along base of mud wall */}
        <path
          d="M 340 715 Q 520 704 710 722 Q 940 702 1190 720 Q 1380 706 1520 716 L 1520 796 L 340 796 Z"
          fill={mudShade}
          opacity={0.72}
        />
        {/* Subtle exposed woven-bamboo lath patch & straw flecks on the mud wall */}
        <g opacity={0.48}>
          <rect x={422} y={642} width={58} height={36} rx={6} fill="#7d6140" />
          {[650, 660, 670].map((ly) => <line key={ly} x1={426} y1={ly} x2={476} y2={ly} stroke={woodDark} strokeWidth={2.5} />)}
          {[436, 452, 468].map((lx) => <line key={lx} x1={lx} y1={644} x2={lx} y2={676} stroke={woodDark} strokeWidth={2.5} />)}
          <path d="M 1396 588 L 1418 614 L 1410 638" fill="none" stroke={woodDark} strokeWidth={2.2} />
          <path d="M 652 548 L 664 568" fill="none" stroke={woodDark} strokeWidth={2} />
          {/* Tiny golden straw flecks embedded in clay plaster */}
          {[[402, 560], [634, 610], [748, 540], [1142, 628], [1346, 546], [1462, 662], [585, 682]].map(([fx, fy], fi) => (
            <line key={fi} x1={fx} y1={fy} x2={fx + 14} y2={fy + (fi % 2 === 0 ? 4 : -4)} stroke="#e3c888" strokeWidth={2.2} strokeLinecap="round" />
          ))}
        </g>
        {/* Deep cast shadow under the overhanging thatch eaves */}
        <rect x={340} y={482} width={1180} height={110} fill={`url(#${uid}eaveshade)`} />

        {/* CENTER BAY: Rustic Timber Plank Doorway (Cửa gỗ mộc gian giữa) */}
        <g>
          <Box x={792} y={536} w={276} h={262} fill={woodDark} r={2} />
          {/* Dark warm interior visible through open doorway + oil lamp glow at dusk/night */}
          <rect x={852} y={548} width={156} height={248} fill={night ? "#362516" : "#2e2117"} />
          {lit && (
            <>
              <Glow id={`${uid}oillamp`} x={930} y={650} r={140} color="#ffae42" opacity={night ? 0.56 : 0.32} />
              {/* Tiny glowing oil lamp flame on interior table */}
              <rect x={922} y={674} width={16} height={16} rx={4} fill="#8a5a30" />
              <ellipse cx={930} cy={664} rx={5} ry={10} fill="#ffd970" />
            </>
          )}
          {/* Two rough wooden plank door leaves swung open */}
          {[800, 1004].map((dx) => (
            <g key={`md-${dx}`}>
              <Box x={dx} y={546} w={56} h={250} fill={woodMid} r={2} sw={3.2} />
              <line x1={dx + 19} y1={548} x2={dx + 19} y2={794} stroke={LINE} strokeWidth={2.2} opacity={0.55} />
              <line x1={dx + 38} y1={548} x2={dx + 38} y2={794} stroke={LINE} strokeWidth={2.2} opacity={0.55} />
              <rect x={dx + 4} y={596} width={48} height={12} fill={woodDark} />
              <rect x={dx + 4} y={732} width={48} height={12} fill={woodDark} />
            </g>
          ))}
          {/* Hanging bamboo lantern/oil lamp under porch beam */}
          <line x1={930} y1={484} x2={930} y2={520} stroke={LINE} strokeWidth={3} />
          <Path d="M 914 528 L 922 518 L 938 518 L 946 528 Z" fill="#5c3d22" sw={2.6} />
          <ellipse cx={930} cy={538} rx={9} ry={12} fill={lit ? "#ffe184" : "#d9cfb4"} stroke={LINE} strokeWidth={2.4} />
          {lit && <Glow id={`${uid}mlamp`} x={930} y={548} r={280} color="#ffbe5c" opacity={night ? 0.44 : 0.25} />}
        </g>

        {/* LEFT & RIGHT PROPPED BAMBOO-LATTICE WINDOWS (Cửa sổ phên tre chống gậy cực kinh điển!) */}
        {[472, 1216].map((wx) => (
          <g key={`mw-${wx}`}>
            <Box x={wx} y={554} w={162} h={124} fill={woodDark} r={2} />
            <Box x={wx + 10} y={564} w={142} h={104} fill={night ? "#362617" : "#261c14"} r={2} sw={2.5} />
            {lit && <rect x={wx + 12} y={566} width={138} height={100} fill="#ffaa40" opacity={night ? 0.26 : 0.12} />}
            {/* Wooden vertical window bars */}
            {[42, 74, 106, 134].map((dx) => (
              <line key={dx} x1={wx + dx} y1={564} x2={wx + dx} y2={668} stroke={bambooC} strokeWidth={5.5} />
            ))}
            {/* Propped-up woven bamboo awning shutter held by 2 bamboo sticks (Cánh cửa sổ chống nạng tre!) */}
            <polygon points={`${wx - 6},556 ${wx + 168},556 ${wx + 186},606 ${wx - 24},606`} fill={thatchMid} stroke={LINE} strokeWidth={3.5} />
            {[24, 58, 92, 126, 152].map((dx) => (
              <line key={dx} x1={wx + dx - 8} y1={558} x2={wx + dx - 12} y2={604} stroke={LINE} strokeWidth={2} opacity={0.45} />
            ))}
            {/* Bamboo prop stick holding shutter open */}
            <line x1={wx + 12} y1={604} x2={wx + 2} y2={676} stroke={bambooC} strokeWidth={5} strokeLinecap="round" />
            <line x1={wx + 150} y1={604} x2={wx + 160} y2={676} stroke={bambooC} strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}

        {/* Bamboo daybed (Chõng tre) under left porch + shoulder pole (Đôi quang gánh) leaning on right */}
        <g transform="translate(466 796)">
          <Box x={0} y={-60} w={190} h={14} fill={bambooC} r={3} sw={3} />
          {[16, 162].map((dx) => <Box key={dx} x={dx} y={-46} w={12} h={46} fill="#7d6f3c" r={2} sw={2.5} />)}
          <line x1={16} y1={-22} x2={174} y2={-22} stroke="#7d6f3c" strokeWidth={5} />
        </g>
        <g transform="translate(1322 796)">
          {/* Leaning bamboo shoulder pole & woven basket (Quang gánh) */}
          <line x1={-34} y1={-124} x2={36} y2={-6} stroke={bambooC} strokeWidth={7} strokeLinecap="round" />
          <Path d="M 14 -38 L 76 -38 L 66 0 L 24 0 Z" fill="#b89358" sw={3} />
          <line x1={22} y1={-20} x2={68} y2={-20} stroke={LINE} strokeWidth={2} opacity={0.45} />
        </g>

        {/* 4 RUSTIC TIMBER VERANDA POSTS (4 cột gỗ xoan mộc mạc) */}
        {[350, 728, 1126, 1496].map((cx) => (
          <g key={`mp-${cx}`}>
            <path d={`M ${cx} 480 Q ${cx - 3} 635 ${cx + 2} 796 L ${cx + 28} 796 Q ${cx + 24} 635 ${cx + 26} 480 Z`} fill={woodMid} stroke={LINE} strokeWidth={3.8} />
            <path d={`M ${cx + 8} 492 L ${cx + 8} 788`} stroke="#8a5a36" strokeWidth={3} opacity={0.35} />
            {/* Stone base pad under wooden post */}
            <Box x={cx - 5} y={784} w={38} h={14} fill="#6e685f" r={4} sw={2.8} />
          </g>
        ))}

        {/* Raised packed-earth porch step edged with weathered bricks (Thềm đất nện cao 1 bậc) */}
        <Box x={312} y={796} w={1236} h={32} fill={night ? "#5c4a38" : "#9c7c58"} r={3} sw={3.8} />
        <line x1={314} y1={810} x2={1546} y2={810} stroke={LINE} strokeWidth={2.2} opacity={0.4} />
        {Array.from({length: 14}, (_, i) => (
          <line key={i} x1={390 + i * 84} y1={798} x2={390 + i * 84} y2={826} stroke={LINE} strokeWidth={2} opacity={0.32} />
        ))}

        {/* THICK LAYERED STRAW-THATCH ROOF (MÁI TRANH DÀY XẾP TẦNG & CẶP TRE KẸP NÓC) */}
        <path
          d="M 218 476 C 272 390, 342 308, 412 246 L 1448 246 C 1518 308, 1588 390, 1642 476 Q 1585 494 1522 480 Q 1455 496 1388 482 Q 1320 496 1254 482 Q 1188 498 1122 482 Q 1054 496 988 482 Q 922 496 856 482 Q 790 496 724 482 Q 656 496 590 482 Q 524 496 458 482 Q 390 496 324 480 Q 268 494 218 476 Z"
          fill={`url(#${uid}thatch)`}
          stroke={LINE}
          strokeWidth={5}
        />
        {/* 4 layered overlapping thatch courses & vertical straw grain strokes */}
        {[304, 362, 420].map((ty, ti) => {
          const inset = (476 - ty) * 0.82;
          const xL = 228 + inset;
          const xR = 1632 - inset;
          return (
            <path
              key={`tl-${ty}`}
              d={`M ${xL} ${ty} Q ${(xL + xR) * 0.35} ${ty + 10} ${(xL + xR) * 0.5} ${ty + 4} Q ${(xL + xR) * 0.72} ${ty + 11} ${xR} ${ty}`}
              fill="none"
              stroke={thatchDark}
              strokeWidth={3.5}
              opacity={0.72}
            />
          );
        })}
        {Array.from({length: 38}, (_, i) => {
          const t = (i + 0.5) / 38;
          const tx = 418 + t * (1442 - 418);
          const bx = 236 + t * (1624 - 236);
          const rStart = 256 + (i % 3) * 28;
          const rEnd = 446 + (i % 4) * 8;
          const x1 = tx + ((rStart - 246) / 230) * (bx - tx);
          const x2 = tx + ((rEnd - 246) / 230) * (bx - tx);
          return <line key={`sg-${i}`} x1={x1} y1={rStart} x2={x2} y2={rEnd} stroke={i % 3 === 0 ? strawGold : thatchDark} strokeWidth={2.4} opacity={i % 3 === 0 ? 0.38 : 0.42} />;
        })}
        {/* Rounded thatched ridge cap & bamboo storm-tie crossbars (Đòn nóc buộc tre chữ X) */}
        <Box x={396} y={232} w={1068} h={24} fill={thatchDark} r={10} sw={4} />
        {[485, 705, 930, 1155, 1375].map((kx) => (
          <g key={`xt-${kx}`} stroke={bambooC} strokeWidth={6} strokeLinecap="round">
            <line x1={kx - 16} y1={222} x2={kx + 18} y2={264} />
            <line x1={kx + 16} y1={222} x2={kx - 18} y2={264} />
          </g>
        ))}
      </g>

      {/* 3. PACKED-EARTH RURAL COURTYARD (SÂN ĐẤT NỆN LÀNG QUÊ XƯA — MỀM MẠI, TỰ NHIÊN) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={`url(#${uid}earth)`} />
      {/* Soft feathered natural packed-earth tonal gradients (no hard oval edges!) */}
      <Glow id={`${uid}ep1`} x={930} y={960} r={460} color={night ? "#5c4c3b" : dusk ? "#ab8a66" : "#c7a980"} opacity={0.34} />
      <Glow id={`${uid}ep2`} x={290} y={970} r={320} color={night ? "#2b2119" : "#6b5239"} opacity={0.28} />
      <Glow id={`${uid}ep3`} x={1620} y={965} r={340} color={night ? "#2b2119" : "#6b5239"} opacity={0.28} />
      {/* Subtle organic swept-earth broom arcs & dry soil grain */}
      <g stroke={night ? "#2c2219" : "#6e553b"} strokeWidth={2.2} fill="none" opacity={0.26} strokeLinecap="round">
        <path d="M 380 896 Q 640 882 910 902" />
        <path d="M 1010 894 Q 1280 878 1520 898" />
        <path d="M 520 968 Q 860 950 1240 974" />
        <path d="M 290 1028 Q 620 1012 960 1034" />
        <path d="M 1080 1036 Q 1380 1018 1680 1034" />
        <path d="M 410 924 L 446 932 L 468 926" />
        <path d="M 1220 902 L 1258 914 L 1288 908" />
      </g>
      {[[480, 882, 5], [612, 964, 4], [1165, 876, 5], [1310, 948, 6], [1040, 1022, 4], [392, 998, 5], [768, 916, 4], [1425, 992, 5]].map(([sx, sy, sr], si) => (
        <ellipse key={si} cx={sx} cy={sy} rx={sr * 1.5} ry={sr * 0.8} fill={night ? "#3c3229" : "#7a634b"} opacity={0.5} />
      ))}
      {/* Ground contact shadow under house step */}
      <line x1={0} y1={BASE} x2={1920} y2={BASE} stroke={LINE} strokeWidth={4} />
      <rect x={305} y={BASE} width={1250} height={18} fill="#140c06" opacity={0.24} />
      {lit && <Glow id={`${uid}earthglow`} x={930} y={910} r={390} color="#ffbe5c" opacity={night ? 0.28 : 0.16} />}

      {/* 4. LEFT SIDE: WOVEN BAMBOO FENCE, RED HIBISCUS BUSH, WATER JAR & BAMBOO GUTTER */}
      <g>
        {/* Rustic woven bamboo garden fence (Hàng rào tre mắt cáo) */}
        {[-10, 42, 94, 146, 198, 250, 302].map((fx) => (
          <Box key={`fp-${fx}`} x={fx} y={638} w={16} h={192} fill={bambooC} r={4} sw={3} />
        ))}
        {[676, 738, 796].map((fy) => (
          <Box key={`fr-${fy}`} x={-10} y={fy} w={328} h={13} fill="#8a7c45" r={3} sw={2.8} />
        ))}
        {/* Diagonal woven bamboo laths */}
        {[20, 85, 150, 215].map((fx) => (
          <g key={`fd-${fx}`} stroke={bambooC} strokeWidth={5} opacity={0.75}>
            <line x1={fx} y1={650} x2={fx + 72} y2={822} />
            <line x1={fx + 72} y1={650} x2={fx} y2={822} />
          </g>
        ))}
        {/* Wild village red hibiscus bush (Bụi hoa râm bụt đỏ bên rào tre) */}
        <path
          d="M -10 826 L -10 668 Q 34 624 88 642 Q 134 626 168 672 Q 186 716 172 826 Z"
          fill={leafDark}
          stroke={LINE}
          strokeWidth={3.2}
        />
        <path
          d="M 10 826 Q 38 672 98 674 Q 148 680 156 826 Z"
          fill={leafMid}
          stroke={LINE}
          strokeWidth={2.5}
        />
        {[[42, 688], [94, 668], [136, 704], [68, 734], [122, 756]].map(([hx, hy], hi) => (
          <g key={hi} transform={`translate(${hx} ${hy})`}>
            <path d="M 0 -11 Q 8 -14 10 -4 Q 16 2 7 9 Q 0 15 -7 9 Q -16 2 -10 -4 Q -8 -14 0 -11 Z" fill={night ? "#8f2222" : "#d9322c"} stroke={LINE} strokeWidth={2} />
            <circle cx={0} cy={0} r={3.2} fill="#facc15" />
          </g>
        ))}

        {/* Rainwater terracotta jar (Lu nước sành + gáo dừa + cỏ dại chân lu) */}
        <g transform={`translate(242 ${BASE + 14})`}>
          <ellipse cx={0} cy={4} rx={58} ry={12} fill="#140c06" opacity={0.3} />
          <Path d="M -38 -114 C -66 -82, -66 -34, -40 0 L 40 0 C 66 -34, 66 -82, 38 -114 Z" fill={night ? "#4a2c1e" : "#78422a"} sw={3.8} />
          <path d="M -50 -62 Q 0 -48 50 -62" fill="none" stroke="#a86d4d" strokeWidth={4} />
          <Box x={-44} y={-126} w={88} h={14} fill={night ? "#382116" : "#5e331f"} r={5} sw={3.2} />
          {/* Coconut shell ladle resting on wooden lid (Gáo dừa) */}
          <Box x={-46} y={-136} w={92} h={11} fill="#9c6f44" r={4} sw={2.8} />
          <path d="M -18 -136 C -18 -154, 14 -154, 14 -136 Z" fill="#59351f" stroke={LINE} strokeWidth={2.5} />
          <line x1={10} y1={-146} x2={56} y2={-166} stroke={bambooC} strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* Grass tufts along fence base */}
        {[26, 98, 172, 306].map((gx) => (
          <path key={gx} d={`M ${gx} 834 Q ${gx - 10} 808 ${gx - 16} 802 M ${gx} 834 Q ${gx} 804 ${gx + 2} 796 M ${gx} 834 Q ${gx + 10} 810 ${gx + 18} 804`} stroke={leafMid} strokeWidth={4} strokeLinecap="round" fill="none" />
        ))}
      </g>

      {/* 5. RIGHT SIDE: ICONIC GOLDEN HAYSTACK (CÂY RƠM VÀNG), STACKED FIREWOOD & VILLAGE CHICKENS */}
      <g>
        {/* Stacked firewood pile neatly beside right house wall (Đống củi khô) */}
        <g transform={`translate(1548 ${BASE + 6})`}>
          {[[0, -14], [24, -14], [48, -14], [12, -32], [36, -32], [24, -50]].map(([lx, ly], li) => (
            <g key={li}>
              <circle cx={lx} cy={ly} r={11} fill="#8c603a" stroke={LINE} strokeWidth={2.8} />
              <circle cx={lx} cy={ly} r={4.5} fill="#c49a6c" />
            </g>
          ))}
        </g>

        {/* ICONIC VIETNAMESE GOLDEN HAYSTACK (Cây rơm vàng với cọc tre cắm đỉnh!) */}
        <g transform={`translate(1748 ${BASE + 16})`}>
          <ellipse cx={0} cy={4} rx={154} ry={22} fill="#140c06" opacity={0.28} />
          {/* Central bamboo pole sticking out of haystack peak */}
          <line x1={0} y1={-328} x2={0} y2={-240} stroke={bambooC} strokeWidth={11} strokeLinecap="round" />
          {/* Haystack layered conical body */}
          <path
            d="M -134 0 C -148 -74, -126 -156, -78 -220 C -46 -262, -16 -288, 0 -296 C 16 -288, 46 -262, 78 -220 C 126 -156, 148 -74, 134 0 Q 0 18 -134 0 Z"
            fill={strawGold}
            stroke={LINE}
            strokeWidth={4.2}
          />
          {/* Shaded right flank & rustic straw layers */}
          <path
            d="M 8 -290 C 48 -258, 86 -208, 126 -110 C 142 -62, 138 -18, 132 0 Q 64 12 18 8 C 46 -74, 34 -182, 8 -290 Z"
            fill={strawShade}
            opacity={0.45}
          />
          {[-68, -138, -206].map((hy, hi) => {
            const w = 128 - hi * 30;
            return (
              <path
                key={hy}
                d={`M ${-w} ${hy} Q ${-w * 0.4} ${hy + 14} 0 ${hy + 6} Q ${w * 0.45} ${hy + 14} ${w} ${hy}`}
                fill="none"
                stroke={strawShade}
                strokeWidth={3.5}
              />
            );
          })}
          {/* Loose stray straw wisps around the haystack base */}
          {[-110, -64, -12, 46, 98].map((wx, wi) => (
            <line key={wx} x1={wx} y1={-4} x2={wx + (wi % 2 === 0 ? -24 : 26)} y2={12} stroke={strawGold} strokeWidth={3.5} strokeLinecap="round" />
          ))}
        </g>

        {/* Free-range village mother hen + 2 tiny chicks pecking near haystack (suppressed when dedicated animal props occupy right flank) */}
        {!night && !spec.props?.some((p) => p === "chicken" || p === "cow" || p === "buffalo" || p === "dog") && (
          <g transform="translate(1595 884)">
            {/* Mother hen */}
            <ellipse cx={0} cy={14} rx={22} ry={5} fill="#140c06" opacity={0.22} />
            <line x1={-5} y1={4} x2={-7} y2={14} stroke="#d97706" strokeWidth={3} />
            <line x1={5} y1={4} x2={7} y2={14} stroke="#d97706" strokeWidth={3} />
            <path d="M -22 -4 C -24 -18, -8 -22, 6 -16 C 18 -18, 26 -24, 30 -12 C 26 2, 12 8, -4 6 C -16 6, -22 2, -22 -4 Z" fill="#b86b35" stroke={LINE} strokeWidth={2.6} />
            <circle cx={-20} cy={-16} r={9} fill="#c77a3f" stroke={LINE} strokeWidth={2.4} />
            <path d="M -23 -25 Q -20 -31 -15 -25" fill="#dc2626" stroke={LINE} strokeWidth={1.6} />
            <polygon points="-28,-16 -36,-13 -28,-11" fill="#f59e0b" stroke={LINE} strokeWidth={1.6} />
            <circle cx={-22} cy={-18} r={1.8} fill="#111827" />
            {/* 2 fluffy yellow chicks */}
            {[[42, 6], [64, 12]].map(([cx, cy], ci) => (
              <g key={ci} transform={`translate(${cx} ${cy})`}>
                <circle cx={0} cy={0} r={7.5} fill="#facc15" stroke={LINE} strokeWidth={2} />
                <circle cx={-6} cy={-5} r={5} fill="#fde047" stroke={LINE} strokeWidth={1.8} />
                <polygon points="-11,-5 -15,-3 -11,-2" fill="#ea580c" />
              </g>
            ))}
          </g>
        )}

        {/* Grass tufts on right edge */}
        {[1535, 1618, 1872].map((gx) => (
          <path key={gx} d={`M ${gx} 842 Q ${gx - 8} 816 ${gx - 15} 810 M ${gx} 842 Q ${gx} 812 ${gx + 3} 805 M ${gx} 842 Q ${gx + 10} 818 ${gx + 18} 812`} stroke={leafMid} strokeWidth={4} strokeLinecap="round" fill="none" />
        ))}
      </g>
    </g>
  );
};

/**
 * Detailed interior of a traditional old Vietnamese mud-walled thatched house with packed-earth floor (trong nhà tranh vách đất):
 * Exposed bamboo rafters & golden thatch under-roof, weathered clay-straw walls, timber posts, open wooden door
 * looking out to bamboo & haystack, propped bamboo window casting daylight/moonlight onto the packed-earth floor,
 * rustic wooden ancestor table with clay incense bowl & oil lamp, bamboo bed (chõng tre), earthenware rice jar,
 * hanging conical hat & woven baskets.
 */
const RuralMudInterior: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  const sway = Math.sin(frame / 38) * 6;

  const wallTop = night ? "#695843" : dusk ? "#ab8d66" : "#bfa37a";
  const wallBot = night ? "#544534" : dusk ? "#8f7350" : "#a3875f";
  const earthTop = night ? "#47392b" : dusk ? "#826447" : "#9c7e5a";
  const earthBot = night ? "#33281e" : dusk ? "#664c34" : "#7d6142";
  const bambooC = night ? "#575234" : "#9e8f52";
  const woodDark = "#3c2617";
  const woodMid = "#613e25";
  const skyC = night ? "#121f42" : dusk ? "#db7c44" : "#86c8ea";

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}mwall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wallTop} />
          <stop offset="100%" stopColor={wallBot} />
        </linearGradient>
        <linearGradient id={`${uid}mearth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={earthTop} />
          <stop offset="100%" stopColor={earthBot} />
        </linearGradient>
        <linearGradient id={`${uid}mbeam`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={night ? "#9ec5ff" : dusk ? "#ffb469" : "#fff2bd"} stopOpacity={night ? 0.18 : 0.3} />
          <stop offset="100%" stopColor={night ? "#9ec5ff" : dusk ? "#ffb469" : "#fff2bd"} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* 1. CLAY-STRAW WALL & EXPOSED BAMBOO-THATCH CEILING */}
      <rect x={-20} y={0} width={1960} height={BASE} fill={`url(#${uid}mwall)`} />
      {/* Exposed straw thatch & bamboo ceiling rafters */}
      <rect x={0} y={0} width={1920} height={96} fill={night ? "#362b1c" : "#6e5530"} />
      {Array.from({length: 14}, (_, i) => (
        <Box key={i} x={i * 144 + 16} y={0} w={24} h={88} fill={bambooC} r={4} sw={3} />
      ))}
      <Box x={0} y={76} w={1920} h={26} fill={woodDark} r={2} sw={4} />
      {/* Structural rough wooden house posts */}
      {[54, 1834].map((px0) => (
        <Box key={px0} x={px0} y={96} w={36} h={BASE - 96} fill={woodMid} r={3} sw={4} />
      ))}
      {/* Weathered mud-wall cracks & exposed bamboo-lath texture */}
      <g opacity={0.42}>
        <rect x={1272} y={562} width={64} height={42} rx={6} fill="#6e5437" />
        {[572, 584, 596].map((ly) => <line key={ly} x1={1276} y1={ly} x2={1332} y2={ly} stroke={woodDark} strokeWidth={2.5} />)}
        {[1288, 1304, 1320].map((lx) => <line key={lx} x1={lx} y1={564} x2={lx} y2={602} stroke={woodDark} strokeWidth={2.5} />)}
        {[[465, 290], [640, 440], [1180, 270], [1420, 415], [535, 620]].map(([fx, fy], fi) => (
          <line key={fi} x1={fx} y1={fy} x2={fx + 16} y2={fy + (fi % 2 === 0 ? 5 : -4)} stroke="#e3c888" strokeWidth={2.4} strokeLinecap="round" />
        ))}
      </g>

      {/* 2. PACKED-EARTH INTERIOR FLOOR (NỀN ĐẤT NỆN TRONG NHÀ) */}
      <rect x={-20} y={BASE} width={1960} height={1080 - BASE + 20} fill={`url(#${uid}mearth)`} />
      <Glow id={`${uid}mef`} x={960} y={950} r={480} color={night ? "#5c4a38" : "#bd9e76"} opacity={0.32} />
      <line x1={0} y1={BASE} x2={1920} y2={BASE} stroke={LINE} strokeWidth={5} />
      <rect x={0} y={BASE} width={1920} height={18} fill="#140c06" opacity={0.2} />

      {/* 3. OPEN WOODEN PLANK DOORWAY (LEFT) LOOKING TO BAMBOO YARD */}
      <Box x={144} y={248} w={272} h={BASE - 248} fill={woodDark} r={2} />
      <rect x={162} y={266} width={236} height={BASE - 266} fill={skyC} />
      {night && <circle cx={332} cy={340} r={24} fill="#f5efd2" />}
      <path d={`M 162 720 L 162 560 Q 225 510 295 550 Q 355 520 398 565 L 398 720 Z`} fill={night ? "#1a3624" : "#3a7034"} />
      <rect x={162} y={718} width={236} height={BASE - 718} fill={night ? "#4a3c2f" : "#a68660"} />
      <polygon points={`162,266 204,288 204,${BASE - 10} 162,${BASE}`} fill={woodMid} stroke={LINE} strokeWidth={3.8} />
      <polygon points={`398,266 356,288 356,${BASE - 10} 398,${BASE}`} fill={woodMid} stroke={LINE} strokeWidth={3.8} />
      {/* Sunlight / Moonlight shaft onto earth floor */}
      <polygon points={`162,${BASE} 398,${BASE} 735,1080 265,1080`} fill={`url(#${uid}mbeam)`} />

      {/* 4. RUSTIC WOODEN ANCESTOR TABLE + OIL LAMP (CENTER) */}
      <Box x={722} y={562} w={476} h={24} fill={woodMid} r={3} />
      <Box x={742} y={586} w={26} h={BASE - 586} fill={woodDark} r={2} />
      <Box x={1152} y={586} w={26} h={BASE - 586} fill={woodDark} r={2} />
      <Box x={742} y={692} w={436} h={16} fill={woodDark} r={2} />
      <Box x={884} y={356} w={152} h={170} fill={woodDark} r={4} />
      <Box x={900} y={372} w={120} h={138} fill="#cec4ae" r={2} sw={2.5} />
      <circle cx={960} cy={418} r={22} fill="#7a7164" />
      <Path d="M 924 504 Q 960 442 996 504 Z" fill="#7a7164" sw={0} />
      <IncenseBowl x={960} y={562} frame={frame} s={0.94} />
      {/* Traditional kerosene oil lamp (Đèn dầu hột vịt) on altar */}
      <OilLamp x={812} y={562} frame={frame} id={`${uid}altlamp`} s={0.86} on={lit} />

      {/* Hanging conical hat (Nón lá) & woven bamboo basket on left wall */}
      <g transform="translate(556 300)">
        <polygon points="0,-54 68,26 -68,26" fill="#d9be7c" stroke={LINE} strokeWidth={3.5} />
        <line x1={-48} y1={4} x2={48} y2={4} stroke="#9e7f42" strokeWidth={2.5} />
        <line x1={-28} y1={-20} x2={28} y2={-20} stroke="#9e7f42" strokeWidth={2.5} />
      </g>
      {/* Large earthenware rice jar (Chum gạo sành) */}
      <g transform={`translate(560 ${BASE + 6})`}>
        <Path d="M -36 -112 C -62 -82, -62 -32, -38 0 L 38 0 C 62 -32, 62 -82, 36 -112 Z" fill={night ? "#4a2d1f" : "#78442c"} sw={3.6} />
        <Box x={-42} y={-124} w={84} h={14} fill={woodDark} r={4} sw={3} />
      </g>

      {/* 5. BAMBOO DAYBED (CHÕNG TRE) & BAMBOO-BARRED WINDOW (RIGHT) */}
      <g transform={`translate(1284 ${BASE})`}>
        <Box x={0} y={-106} w={340} h={20} fill={bambooC} r={4} sw={3.5} />
        <Box x={16} y={-86} w={18} h={88} fill="#7a6d3a" r={3} sw={3} />
        <Box x={306} y={-86} w={18} h={88} fill="#7a6d3a" r={3} sw={3} />
        <Box x={16} y={-40} w={308} h={12} fill="#7a6d3a" r={2} sw={2.5} />
        {/* Rolled rush mat (Chiếu cói cuộn) on bamboo daybed */}
        <Box x={228} y={-136} w={92} h={30} fill="#d9c696" r={14} sw={3} />
        <ellipse cx={228} cy={-121} rx={9} ry={14} fill="#bfa771" stroke={LINE} strokeWidth={2.6} />
      </g>
      {/* Bamboo-barred window on right wall */}
      <Box x={1560} y={248} w={218} h={224} fill={woodDark} r={3} />
      <Box x={1574} y={262} w={190} h={196} fill={skyC} r={2} sw={2.5} />
      <path d={`M 1764 405 Q ${1680 + sway * 0.6} 348 ${1602 + sway} 388 L 1764 445 Z`} fill={night ? "#1a3825" : "#44823d"} />
      {[1618, 1666, 1714].map((bx) => (
        <line key={bx} x1={bx} y1={262} x2={bx} y2={458} stroke={bambooC} strokeWidth={6} />
      ))}

      {/* Hanging warm lantern in center */}
      <HangLamp x={960} y={138} frame={frame} id={`${uid}mhl`} on={lit} />
    </g>
  );
};

/**
 * Northern Vietnamese commune village meeting hall (Nhà văn hóa thôn):
 * ochre limewash wall, glazed wainscot, crimson conference banner with gold star,
 * green-cloth chairman's table with Rạng Đông thermos & ceramic teapot, wooden benches,
 * spinning ceiling fan, and barred windows overlooking green village trees.
 */
const VillageHall: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const lit = lampOn(spec);
  const wall = night ? "#7a6f56" : dusk ? "#b59d76" : "#dfd3b2";
  const wainscot = night ? "#35494a" : dusk ? "#4c6a6a" : "#567d7b";
  const floor = night ? "#47403a" : "#7c7268";
  const wood = "#5e3b24";
  const woodHi = "#7c5032";
  const fanRot = (frame * 7) % 360;
  return (
    <g>
      <Room wall={wall} low={wainscot} floor={floor} tiles />
      {/* Flanking tall barred wooden windows looking onto village foliage */}
      <Window x={120} y={180} w={250} h={320} time={spec.time} frame={frame} bars />
      <Window x={1550} y={180} w={250} h={320} time={spec.time} frame={frame} bars />
      {/* Classic crimson velvet conference backdrop curtain (Phông nhung đỏ Nhà văn hóa thôn) */}
      <Box x={450} y={96} w={1020} h={430} fill="#7e1e1a" r={4} sw={4} />
      {[510, 610, 710, 810, 910, 1010, 1110, 1210, 1310, 1410].map((fx) => (
        <line key={fx} x1={fx} y1={102} x2={fx} y2={520} stroke="#5d1310" strokeWidth={3} opacity={0.45} />
      ))}
      <Box x={442} y={88} w={1036} h={22} fill="#5a341d" r={3} />
      {/* Gold star & slogan banner */}
      <polygon
        points="610,164 622,198 658,198 629,219 640,253 610,232 580,253 591,219 562,198 598,198"
        fill="#f2c94c"
        stroke={LINE}
        strokeWidth={2.5}
      />
      <text x={1015} y={208} textAnchor="middle" fontSize={36} fontWeight={900} fill="#f8dfa0" fontFamily="Be Vietnam Pro, sans-serif">
        NHÀ VĂN HÓA THÔN
      </text>
      <text x={1015} y={258} textAnchor="middle" fontSize={26} fontWeight={700} fill="#f4d07c" fontFamily="Be Vietnam Pro, sans-serif" opacity={0.9}>
        HỘI NGHỊ NHÂN DÂN
      </text>
      <line x1={715} y1={284} x2={1315} y2={284} stroke="#e2bd62" strokeWidth={3} opacity={0.75} />
      {/* Chairman's meeting table draped in classic green baize cloth with Rạng Đông thermos & tea set */}
      <g transform={`translate(960 ${BASE})`}>
        <Box x={-320} y={-154} w={640} h={154} fill="#256649" r={4} />
        <Box x={-326} y={-166} w={652} h={22} fill="#2e7a58" r={4} />
        <line x1={-312} y1={-144} x2={312} y2={-144} stroke="#1a4a35" strokeWidth={3} />
        {/* Rạng Đông red vacuum thermos + ceramic teapot & cups */}
        <Box x={-230} y={-230} w={28} h={64} fill="#b83228" r={5} sw={3} />
        <rect x={-228} y={-212} width={24} height={14} fill="#e5c060" opacity={0.85} />
        <Box x={-226} y={-244} w={20} h={14} fill="#efe9da" r={3} sw={2.5} />
        <ellipse cx={-166} cy={-180} rx={20} ry={14} fill="#ebe6d8" stroke={LINE} strokeWidth={2.8} />
        <Box x={-130} y={-180} w={14} h={14} fill="#f4f0e4" r={2} sw={2} />
        <Box x={-110} y={-180} w={14} h={14} fill="#f4f0e4" r={2} sw={2} />
        {/* Stack of commune meeting folders & vase of flowers */}
        <Box x={135} y={-180} w={92} h={14} fill="#d6c69e" r={2} sw={2.2} />
        <Box x={145} y={-194} w={78} h={14} fill="#b85a44" r={2} sw={2.2} />
      </g>
      {/* Long wooden villager benches on left and right edges */}
      {[120, 1460].map((bx) => (
        <g key={bx}>
          <Box x={bx} y={BASE - 106} w={340} h={22} fill={woodHi} r={4} />
          <Box x={bx + 24} y={BASE - 84} w={24} h={84} fill={wood} />
          <Box x={bx + 292} y={BASE - 84} w={24} h={84} fill={wood} />
        </g>
      ))}
      {/* Spinning ceiling fan + hanging hall lamp */}
      <g transform="translate(960 56)">
        <line x1={0} y1={-56} x2={0} y2={0} stroke={LINE} strokeWidth={8} />
        <ellipse cx={0} cy={6} rx={Math.max(18, Math.abs(Math.cos((fanRot * Math.PI) / 180)) * 180)} ry={10} fill="#467a78" stroke={LINE} strokeWidth={3} />
        <ellipse cx={0} cy={6} rx={24} ry={12} fill="#365c5b" stroke={LINE} strokeWidth={3} />
      </g>
      <Clock x={370} y={136} r={34} frame={frame} />
      <HangLamp x={520} y={48} frame={frame} id={`${uid}vhl1`} on={lit} />
      <HangLamp x={1400} y={48} frame={frame} id={`${uid}vhl2`} on={lit} />
    </g>
  );
};

/**
 * Northern Vietnamese countryside middle school yard (Sân trường THCS làng quê):
 * yellow-plastered tiled classroom block, brick courtyard, flagpole with Vietnamese flag,
 * lush bàng/phượng shade tree, and stone benches.
 */
const BambooCluster: React.FC<{x: number; y: number; s?: number; frame: number; color?: string}> = ({x, y, s = 1, frame, color = "#3a7038"}) => {
  const sw = Math.sin(frame / 30 + x) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-34, -12, 12, 34].map((dx, i) => (
        <g key={dx}>
          <path d={`M ${dx} 0 Q ${dx + sw * 0.5} -95 ${dx + sw + (i - 1.5) * 8} -185`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={dx + sw + (i - 1.5) * 10} cy={-172 - (i % 2) * 18} rx={36} ry={18} fill={color} stroke={LINE} strokeWidth={2.5} />
        </g>
      ))}
    </g>
  );
};

const GrassPatch: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = "#4e8037"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={4} strokeLinecap="round" fill="none">
    <path d="M -14 0 Q -20 -16 -28 -24 M -4 0 Q -6 -20 -10 -30 M 6 0 Q 8 -18 14 -28 M 14 0 Q 22 -14 28 -20" />
  </g>
);

const SchoolYard: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const wall = night ? "#665f44" : dusk ? "#c9a566" : "#ebd07a";
  const roof = night ? "#3a2220" : dusk ? "#7c3224" : "#a83c2a";
  const trim = night ? "#4a4435" : "#8b5c34";
  const yard = night ? "#3f3a36" : dusk ? "#8b7262" : "#b89f88";
  const winC = night ? "#1b2438" : "#9dc2d4";
  const wave = Math.sin(frame / 10) * 8;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}sy`} />
      <Hills y={580} color={night ? "#152336" : "#6c9966"} seed={spec.seed} k="syh" />
      <Ground y={640} fill={night ? "#1e3226" : "#6b8f48"} />
      {/* Background village trees & bamboo behind school */}
      <BambooCluster x={120} y={660} s={0.95} frame={frame} color={night ? "#143025" : "#44783e"} />
      <Tree x={1780} y={685} s={1.15} frame={frame} leaf={night ? "#183329" : "#3f7a3c"} />
      {/* Yellow tiled-roof school classroom building */}
      <g transform="translate(260 0)">
        <Box x={0} y={356} w={1180} h={340} fill={wall} />
        <Path d="M -38 362 L 42 238 H 1138 L 1218 362 Z" fill={roof} />
        {/* Front hallway arcade + sign */}
        <Box x={0} y={664} w={1180} h={34} fill="#8a7f74" />
        {[18, 290, 562, 834, 1132].map((cx) => (
          <Box key={cx} x={cx} y={362} w={28} h={304} fill={night ? "#5c5540" : "#dcc270"} />
        ))}
        {/* Classroom windows & double green wooden doors */}
        {[90, 632, 912].map((wx) => (
          <g key={wx}>
            <Box x={wx} y={420} w={144} h={132} fill={winC} />
            <line x1={wx + 72} y1={420} x2={wx + 72} y2={552} stroke={trim} strokeWidth={5} />
            <line x1={wx} y1={486} x2={wx + 144} y2={486} stroke={trim} strokeWidth={5} />
          </g>
        ))}
        <Box x={368} y={426} w={128} h={238} fill="#2e6b4f" />
        <line x1={432} y1={426} x2={432} y2={664} stroke={LINE} strokeWidth={4} />
        {/* School nameplate */}
        <Box x={360} y={294} w={460} h={52} fill="#1f5c3e" stroke="#f0d98c" sw={3} r={4} />
        <text x={590} y={329} textAnchor="middle" fontSize={26} fontWeight={900} fill="#f9e6a0" fontFamily="Be Vietnam Pro, sans-serif">
          TRƯỜNG THCS XÃ
        </text>
      </g>
      {/* Brick-paved school courtyard */}
      <rect x={-60} y={696} width={2040} height={420} fill={yard} />
      <line x1={-60} y1={696} x2={1980} y2={696} stroke={LINE} strokeWidth={4} />
      {[756, 822, 896, 978].map((gy) => (
        <line key={gy} x1={-60} y1={gy} x2={1980} y2={gy} stroke={LINE} strokeWidth={2} opacity={0.18} />
      ))}
      {/* Flagpole with fluttering red flag & gold star */}
      <g transform="translate(1545 724)">
        <Box x={-36} y={-28} w={72} h={30} fill="#b8b2a6" />
        <Box x={-22} y={-50} w={44} h={24} fill="#ccc6ba" />
        <line x1={0} y1={-50} x2={0} y2={-470} stroke="#e6e2d8" strokeWidth={10} />
        <line x1={0} y1={-50} x2={0} y2={-470} stroke={LINE} strokeWidth={2.5} />
        <path
          d={`M 4 -462 Q 52 ${-472 + wave} 104 ${-458 - wave * 0.6} V ${-392 - wave * 0.6} Q 52 ${-406 + wave} 4 -396 Z`}
          fill="#c82824"
          stroke={LINE}
          strokeWidth={3}
        />
        <polygon points="54,-444 59,-430 74,-430 62,-421 67,-407 54,-416 41,-407 46,-421 34,-430 49,-430" fill="#f7d24c" />
      </g>
      {/* Classic stone bench on left side */}
      <g transform={`translate(170 ${BASE - 12})`}>
        <Box x={0} y={-64} w={210} h={18} fill="#b4b0a8" r={4} />
        <Box x={18} y={-46} w={26} h={48} fill="#96928a" />
        <Box x={166} y={-46} w={26} h={48} fill="#96928a" />
      </g>
    </g>
  );
};

/**
 * Iconic 50-year-old ancient barren longan tree at the 4-way concrete dike crossroads
 * beside wide Northern Vietnamese rice fields & village bamboo groves (Cây nhãn cổ thụ giữa ngã tư đường đê).
 * Massive gnarled trunk sits cleanly on the right berm (x=1510) with an overarching ghostly branch
 * spanning above the crossroads so center characters (640..1280) stand fully clear on the concrete intersection.
 */
const LonganCrossroads: SetFC = ({spec, frame, uid}) => {
  const night = spec.time === "night";
  const dusk = spec.time === "dusk";
  const fieldC = night ? "#18281f" : dusk ? "#4e602e" : "#7ca845";
  const fieldDark = night ? "#111f19" : dusk ? "#3b4c22" : "#5e8b32";
  const roadC = night ? "#4a4e58" : dusk ? "#8b857b" : "#b9b4aa";
  const roadEdge = night ? "#30343c" : dusk ? "#69635a" : "#8f8a80";
  const trunkC = night ? "#2b1e16" : dusk ? "#422b1e" : "#563a27";
  const barkHi = night ? "#3c2a1f" : "#6e4b33";
  const leafDark = night ? "#0e221b" : dusk ? "#1f4226" : "#25572c";
  const leafMid = night ? "#153226" : dusk ? "#2d5a32" : "#347238";
  const sway = Math.sin(frame / 34) * 5;
  return (
    <g>
      <Sky time={spec.time} frame={frame} seed={spec.seed} id={`${uid}lc`} />
      <Hills y={550} color={night ? "#131f33" : dusk ? "#596a5d" : "#7ba678"} seed={spec.seed} k="lch" />
      {/* Vast Northern Vietnamese rice paddies on both sides of the dike */}
      <Ground y={592} fill={fieldC} />
      {[622, 658, 698, 742].map((fy, i) => (
        <line key={fy} x1={-60} y1={fy} x2={1980} y2={fy} stroke={fieldDark} strokeWidth={3} opacity={0.45 + i * 0.08} />
      ))}
      {/* Distant bamboo groves (Lũy tre làng Bắc Bộ) & small tiled village roofs on the horizon */}
      <BambooCluster x={165} y={620} s={1.05} frame={frame} color={night ? "#112820" : "#3a7038"} />
      <BambooCluster x={460} y={610} s={0.82} frame={frame} color={night ? "#132c22" : "#447c3f"} />
      {/* Proportionate distant countryside tiled house silhouette across the rice paddies */}
      <g transform="translate(650 612)">
        <Box x={0} y={-56} w={156} h={56} fill={night ? "#36332e" : "#d8c7a0"} sw={3} r={2} />
        <Path d="M -14 -54 L 18 -96 H 138 L 170 -54 Z" fill={night ? "#261b1c" : "#9c4632"} sw={3} />
        <Box x={24} y={-40} w={26} h={22} fill={night ? "#e8c468" : "#6c8a96"} sw={2} r={2} />
        <Box x={64} y={-42} w={28} h={42} fill={night ? "#241914" : "#6b472c"} sw={2} r={2} />
        <Box x={106} y={-40} w={26} h={22} fill={night ? "#e8c468" : "#6c8a96"} sw={2} r={2} />
      </g>
      <BambooCluster x={1080} y={606} s={0.78} frame={frame} color={night ? "#112820" : "#3f743c"} />
      {/* 4-way concrete dike crossroads (Ngã tư đường đê bê tông chia 4 hướng) */}
      {/* North-South vertical lane receding into the fields */}
      <Path d="M 855 594 L 1065 594 L 1270 792 L 650 792 Z" fill={roadC} sw={4} />
      <line x1={960} y1={604} x2={960} y2={786} stroke={roadEdge} strokeWidth={3} strokeDasharray="18 18" opacity={0.45} />
      {/* East-West main concrete dike road spanning full foreground walkable ground */}
      <rect x={-60} y={766} width={2040} height={350} fill={roadC} />
      <line x1={-60} y1={766} x2={680} y2={766} stroke={LINE} strokeWidth={4} />
      <line x1={1240} y1={766} x2={1980} y2={766} stroke={LINE} strokeWidth={4} />
      {/* Concrete expansion joints & weathered dike edges */}
      {[210, 590, 960, 1330, 1710].map((jx) => (
        <line key={jx} x1={jx} y1={768} x2={jx + (jx - 960) * 0.14} y2={1080} stroke={roadEdge} strokeWidth={2.5} opacity={0.4} />
      ))}
      {/* Grass tufts & roadside weeds along the dike edge */}
      {[120, 320, 520, 1280, 1790].map((gx, i) => (
        <GrassPatch key={gx} x={gx} y={774} s={0.9 + (i % 2) * 0.25} color={night ? "#1a3529" : "#4e8037"} />
      ))}
      {/* Raised earthen mound + authentic 50-year-old gnarled Vietnamese LONGAN TREE (Cây nhãn cổ thụ) */}
      <g transform="translate(1520 792)">
        {/* Weathered soil berm with exposed creeping surface roots */}
        <ellipse cx={0} cy={14} rx={196} ry={34} fill={night ? "#19231a" : dusk ? "#5d5034" : "#7c6745"} stroke={LINE} strokeWidth={3.5} />
        <ellipse cx={0} cy={10} rx={148} ry={22} fill={night ? "#232d21" : dusk ? "#6d5c3c" : "#8f7852"} stroke="none" />
        {/* Deep back canopy foliage clusters (layered longan leaf sprays behind branches, sky peeks through) */}
        <g transform={`translate(${(sway * 0.7).toFixed(2)} 0)`}>
          {[
            [-760, -560, 150, 74],
            [-530, -610, 195, 92],
            [-280, -640, 215, 102],
            [-30, -670, 225, 108],
            [215, -605, 195, 92],
            [-640, -495, 130, 62],
            [-145, -540, 165, 76],
            [290, -495, 145, 68],
          ].map(([cx, cy, rx, ry], ci) => (
            <path
              key={`bc${ci}`}
              d={`M ${cx - rx} ${cy + 8} Q ${cx - rx * 0.72} ${cy - ry * 0.9} ${cx - rx * 0.25} ${cy - ry * 0.75} Q ${cx} ${cy - ry * 1.15} ${cx + rx * 0.32} ${cy - ry * 0.78} Q ${cx + rx * 0.82} ${cy - ry * 0.85} ${cx + rx} ${cy + 4} Q ${cx + rx * 0.65} ${cy + ry * 0.75} ${cx} ${cy + ry * 0.52} Q ${cx - rx * 0.68} ${cy + ry * 0.72} ${cx - rx} ${cy + 8} Z`}
              fill={leafDark}
              stroke={LINE}
              strokeWidth={4}
            />
          ))}
        </g>
        {/* Massive rough-barked longan trunk with flared buttress roots (rễ bạnh xù xì) */}
        <Path
          d="M -146 18 C -98 -6 -76 -48 -68 -136 C -62 -228 -72 -320 -52 -425 C -46 -465 -54 -525 -42 -585 L 22 -585 C 34 -520 26 -460 44 -415 C 62 -322 58 -225 70 -132 C 82 -44 106 -4 152 18 Q 92 26 56 2 Q 28 24 0 4 Q -30 26 -62 2 Q -98 26 -146 18 Z"
          fill={trunkC}
          sw={4.8}
        />
        {/* Rough fissured bark grooves, gnarled knots & aged hollow */}
        <path
          d="M -42 -12 C -34 -95 -46 -210 -32 -345 M -10 -18 C -4 -120 -18 -245 -6 -410 M 24 -14 C 32 -105 20 -230 34 -370 M -78 8 C -56 -22 -48 -68 -46 -115 M 82 8 C 60 -24 52 -66 50 -110"
          fill="none"
          stroke={barkHi}
          strokeWidth={5.5}
          strokeLinecap="round"
          opacity={0.72}
        />
        <ellipse cx={-12} cy={-168} rx={15} ry={30} fill="#18100b" stroke={LINE} strokeWidth={3.2} />
        {/* Spreading multi-forked gnarled longan boughs (cành nhãn cổ thụ tỏa rộng ngoằn ngoèo) */}
        {/* Main overarching left bough reaching far over the crossroads (hanging branch) */}
        <Path
          d="M -48 -360 C -145 -398 -255 -448 -395 -434 C -530 -420 -665 -452 -835 -498 L -825 -524 C -660 -482 -528 -454 -392 -468 C -246 -482 -140 -436 -38 -406 Z"
          fill={trunkC}
          sw={4.5}
        />
        {/* Sturdy gnarled lower left fork (chạc nhãn) projecting from mid-trunk — matches authentic Vietnamese longan tree */}
        <Path
          d="M -54 -112 C -126 -112 -196 -98 -276 -80 L -268 -54 C -188 -70 -122 -78 -50 -70 Z"
          fill={trunkC}
          sw={4.2}
        />
        {/* Secondary gnarled left-upper fork */}
        <Path
          d="M -290 -454 C -365 -520 -448 -572 -548 -620 L -536 -640 C -434 -590 -350 -538 -272 -474 Z"
          fill={trunkC}
          sw={4}
        />
        {/* Secondary low twisting twig branch off the main left limb */}
        <Path
          d="M -520 -442 C -585 -492 -642 -542 -715 -578 L -706 -594 C -632 -558 -574 -508 -508 -458 Z"
          fill={trunkC}
          sw={3.6}
        />
        {/* Upper center gnarled crown forks */}
        <Path
          d="M -40 -470 C -110 -535 -182 -592 -268 -646 L -254 -664 C -166 -608 -94 -550 -24 -492 Z"
          fill={trunkC}
          sw={4.2}
        />
        <Path
          d="M 16 -465 C 76 -534 128 -590 185 -658 L 204 -644 C 146 -574 96 -518 36 -446 Z"
          fill={trunkC}
          sw={4.2}
        />
        {/* Spreading right gnarled bough */}
        <Path
          d="M 40 -372 C 138 -418 228 -446 346 -496 L 336 -522 C 216 -474 124 -448 26 -406 Z"
          fill={trunkC}
          sw={4.4}
        />
        {/* Foreground clustered pinnate longan leaf sprays (lá nhãn thuôn dài mọc thành từng tán, ZERO fruit) */}
        <g transform={`translate(${sway.toFixed(2)} 0)`}>
          {[
            [-805, -518, 128, 58],
            [-625, -562, 152, 68],
            [-435, -595, 168, 76],
            [-235, -622, 178, 82],
            [-20, -636, 185, 86],
            [175, -588, 166, 76],
            [310, -526, 134, 62],
            [-365, -470, 118, 52],
            [-710, -455, 108, 48],
            [115, -492, 128, 56],
          ].map(([cx, cy, rx, ry], ci) => (
            <g key={`fc${ci}`}>
              <path
                d={`M ${cx - rx} ${cy + 6} Q ${cx - rx * 0.72} ${cy - ry * 0.85} ${cx - rx * 0.28} ${cy - ry * 0.62} Q ${cx} ${cy - ry * 1.12} ${cx + rx * 0.3} ${cy - ry * 0.66} Q ${cx + rx * 0.78} ${cy - ry * 0.82} ${cx + rx} ${cy + 4} Q ${cx + rx * 0.62} ${cy + ry * 0.72} ${cx} ${cy + ry * 0.45} Q ${cx - rx * 0.64} ${cy + ry * 0.7} ${cx - rx} ${cy + 6} Z`}
                fill={ci % 2 === 0 ? leafMid : leafDark}
                stroke={LINE}
                strokeWidth={3.6}
              />
              {/* Pointed hanging longan leaflet tips along the canopy edge */}
              {[-0.55, -0.18, 0.22, 0.56].map((k, li) => {
                const lx = cx + rx * k;
                const ly = cy + ry * 0.36;
                return (
                  <path
                    key={li}
                    d={`M ${lx} ${ly} q ${li % 2 ? 10 : -10} 20 ${li % 2 ? 4 : -4} 34 q ${li % 2 ? -10 : 10} -14 ${li % 2 ? -4 : 4} -34 Z`}
                    fill={leafMid}
                    stroke={LINE}
                    strokeWidth={2}
                  />
                );
              })}
            </g>
          ))}
        </g>
        {/* Subtle night fireflies / eerie drifting wisps around the ancient longan tree */}
        {night &&
          [0, 1, 2, 3, 4].map((fi) => {
            const fx = -520 + fi * 155 + Math.sin(frame / 20 + fi * 1.9) * 28;
            const fy = -210 - (fi % 3) * 85 + Math.cos(frame / 24 + fi) * 22;
            const op = 0.25 + 0.55 * Math.abs(Math.sin(frame / 18 + fi * 1.3));
            return <circle key={fi} cx={fx} cy={fy} r={4.5} fill="#d8f09c" opacity={op} />;
          })}
      </g>
      {/* Distant concrete power pole along the country road when modern */}
      {spec.era !== "xua" && (
        <g opacity={0.82}>
          <line x1={230} y1={766} x2={230} y2={220} stroke="#5c564f" strokeWidth={12} />
          <line x1={186} y1={254} x2={274} y2={254} stroke="#5c564f" strokeWidth={8} />
          <path d="M 186 254 Q 62 320 -60 280 M 274 254 Q 620 356 960 296" fill="none" stroke={LINE} strokeWidth={2.5} opacity={0.65} />
        </g>
      )}
    </g>
  );
};

export const SET_ART: Record<SetKind, SetFC> = {
  main_room: MainRoom,
  old_room: OldRoom,
  rich_house_interior: RichHouseInterior,
  rural_tiled_house: RuralTiledHouse,
  rural_mud_interior: RuralMudInterior,
  altar_room: AltarRoom,
  rustic_altar: RusticAltarRoom,
  ancient_altar: AncientAltarRoom,
  bedroom: Bedroom,
  kitchen: Kitchen,
  hallway: Hallway,
  stairs: Stairs,
  cellar: Cellar,
  hospital: Hospital,
  cafe: Cafe,
  office: Office,
  village_hall: VillageHall,
  vehicle_cab: VehicleCab,
  house_front: HouseFront,
  rich_house_yard: RichHouseYard,
  rural_red_yard: RuralRedYard,
  rural_mud_yard: RuralMudYard,
  school_yard: SchoolYard,
  longan_crossroads: LonganCrossroads,
  back_yard: BackYard,
  city_street: CityStreet,
  village_road: VillageRoad,
  forest_road: ForestRoad,
  bridge: Bridge,
  field: Field,
  water: Water,
  graveyard: Graveyard,
  shrine: Shrine,
  funeral_tent: FuneralTent,
  market: Market,
  beach: Beach,
  mekong_canal: MekongCanal,
  stilt_house: StiltHouse,
  stilt_interior: StiltInterior,
  khmer_pagoda: KhmerPagoda,
  swamp_shrine: SwampShrine,
  mountain_village: MountainVillage,
  highland_interior: HighlandInterior,
  deep_jungle: DeepJungle,
  mountain_stream: MountainStream,
  mountain_cave: MountainCave,
  dinh_yard: DinhYard,
  dinh_interior: DinhInterior,
  dinh_back: DinhBack,
  pond_nghe: PondNghe,
  gao_tree: GaoTree,
  da_tree: DaTree,
  battlefield: Battlefield,
  gate_yard: GateYard,
};
