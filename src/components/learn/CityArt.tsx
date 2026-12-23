/**
 * Line drawings for the treasure maps, one set per city (unit scene).
 * Each drawing fits a 100 × 80 box; ink is currentColor (the map's ink colour),
 * a few accents use the app's palette.
 */
import { TREASURE_ART } from "@/components/ui/TreasureIcon";
import type { TreasureKind } from "@/lib/treasure";

const A = "rgb(var(--accent))"; // tulip red
const G = "rgb(var(--good))"; // green
const S = "rgb(var(--map-sea))"; // sea
const Y = "rgb(var(--gold))"; // gold
const P = "rgb(var(--pink))";
const C = "rgb(var(--cobalt))";

type Drawing = React.ReactNode;

const icon = (k: TreasureKind, x = 26, y = 12, s = 50) => (
  <svg x={x} y={y} width={s} height={s} viewBox="0 0 40 40">
    {TREASURE_ART[k]}
  </svg>
);
const waves = (y: number, x0 = 4, n = 5, c = S) => <path d={`M${x0} ${y} ${Array.from({ length: n }, () => "q5 -4 10 0").join(" ")}`} stroke={c} />;
const ground = (y = 76) => <path d={`M4 ${y} H96`} />;

const D: Record<string, Drawing> = {
  // ---- İstanbul
  mosque6: (
    <g>
      <path d="M30 70 V54 Q50 26 70 54 V70 Z M38 54 Q50 44 62 54 M22 70 V58 Q26 52 30 54 M78 70 V58 Q74 52 70 54 M50 36 V28 M48 28 h4" />
      {[8, 16, 84, 92].map((x) => (
        <path key={x} d={`M${x} 70 V30 L${x + 1.5} 22 L${x + 3} 30 V70 M${x - 1} 42 h5`} />
      ))}
      {[34, 66].map((x) => (
        <path key={x} d={`M${x - 1} 52 V38 L${x} 32 L${x + 1} 38`} />
      ))}
      {ground(70)}
    </g>
  ),
  bridge: (
    <g>
      <path d="M22 66 V20 M78 66 V20 M4 30 Q22 20 22 20 Q50 54 78 20 Q96 30 96 30 M4 48 H96" />
      {[30, 38, 46, 54, 62, 70].map((x) => (
        <path key={x} d={`M${x} 48 V${x < 50 ? 30 + (x - 22) * 0.55 : 30 + (78 - x) * 0.55}`} strokeWidth="1" />
      ))}
      {waves(66, 6, 9)}
    </g>
  ),
  ferry: (
    <g>
      <path d="M14 52 H86 L78 64 H22 Z M26 52 V42 H70 V52 M34 46 h6 M46 46 h6 M58 46 h6" />
      <path d="M48 42 V30 H56 V42" fill={A} fillOpacity="0.5" />
      <path d="M52 26 q-6 -6 0 -10 q6 -4 0 -10" stroke="currentColor" opacity="0.5" />
      {waves(72, 8, 8)}
    </g>
  ),
  simitCart: (
    <g>
      <path d="M22 34 H74 L68 24 H28 Z" fill={A} fillOpacity="0.55" />
      <path d="M26 34 V60 H70 V34 M22 60 H74" />
      <circle cx="34" cy="68" r="7" />
      <circle cx="62" cy="68" r="7" />
      {icon("simit", 30, 38, 14)}
      {icon("simit", 44, 38, 14)}
      {icon("simit", 58, 38, 14)}
    </g>
  ),
  galataTower: (
    <g>
      <path d="M38 74 V30 H62 V74 M34 30 H66 L50 6 Z M42 40 v6 M50 40 v6 M58 40 v6 M42 54 v6 M50 54 v6 M58 54 v6 M36 26 H64" />
      <path d="M34 30 H66 L50 6 Z" fill={C} fillOpacity="0.25" />
      <path d="M8 74 V60 H20 V74 M74 74 V56 H90 V74" opacity="0.7" />
      {ground(74)}
    </g>
  ),
  fishermen: (
    <g>
      <path d="M4 50 H96 M4 56 H96 M14 56 V70 M50 56 V70 M86 56 V70" />
      {[20, 42, 64].map((x) => (
        <g key={x}>
          <circle cx={x} cy="38" r="3" />
          <path d={`M${x} 41 V50 M${x} 44 L${x + 22} 18 M${x + 22} 18 V60`} strokeWidth="1.2" />
        </g>
      ))}
      {waves(74, 6, 9)}
    </g>
  ),
  tram: (
    <g>
      <path d="M14 30 H86 V62 H14 Z" fill={A} fillOpacity="0.45" />
      <path d="M20 36 H34 V48 H20 Z M42 36 H58 V48 H42 Z M66 36 H80 V48 H66 Z M50 30 L50 14 L40 8 M50 14 L60 8" />
      <circle cx="28" cy="66" r="4" />
      <circle cx="72" cy="66" r="4" />
      <path d="M4 72 H96" />
    </g>
  ),
  seagulls: (
    <g>
      <path d="M10 30 q6 -8 12 0 q6 -8 12 0 M44 18 q5 -6 10 0 q5 -6 10 0 M60 44 q6 -8 12 0 q6 -8 12 0 M24 56 q4 -5 8 0 q4 -5 8 0" />
    </g>
  ),
  // ---- Kapadokya
  balloons: (
    <g className="animate-[bob_5s_ease-in-out_infinite] motion-reduce:animate-none">
      {[
        [26, 30, 14, A],
        [62, 20, 18, Y],
        [80, 50, 10, C],
      ].map(([x, y, r, c], i) => (
        <g key={i}>
          <path d={`M${x} ${+y - +r} C${+x - +r * 1.5} ${+y - +r} ${+x - +r} ${+y + +r * 0.8} ${+x - +r * 0.3} ${+y + +r * 1.1} H${+x + +r * 0.3} C${+x + +r} ${+y + +r * 0.8} ${+x + +r * 1.5} ${+y - +r} ${x} ${+y - +r} Z`} fill={c as string} fillOpacity="0.45" />
          <path d={`M${+x - +r * 0.3} ${+y + +r * 1.1} L${+x - +r * 0.25} ${+y + +r * 1.5} H${+x + +r * 0.25} L${+x + +r * 0.3} ${+y + +r * 1.1}`} />
        </g>
      ))}
    </g>
  ),
  fairyChimneys: (
    <g>
      <path d="M10 76 L20 34 L30 76 M16 34 Q20 26 24 34 Z M40 76 L52 22 L64 76 M47 22 Q52 12 57 22 Z M70 76 L80 44 L90 76 M76 44 Q80 37 84 44 Z" />
      <path d="M50 46 h4 v6 h-4 Z M20 56 h3 v4 h-3 Z M51 60 h3 v5 h-3 Z" />
      {ground()}
    </g>
  ),
  balloonOne: (
    <g className="animate-[bob_6s_ease-in-out_infinite] motion-reduce:animate-none">
      <path d="M50 6 C24 6 28 44 44 52 H56 C72 44 76 6 50 6 Z" fill={P} fillOpacity="0.45" />
      <path d="M50 6 C42 16 42 40 46 52 M50 6 C58 16 58 40 54 52 M44 52 L45 60 H55 L56 52 M45 60 V68 H55 V60" />
    </g>
  ),
  pot: (
    <g>
      <path d="M40 14 H60 M42 14 V22 C26 30 26 62 40 70 H60 C74 62 74 30 58 22 V14" fill={A} fillOpacity="0.3" />
      <path d="M58 26 C70 22 76 32 68 40 M32 44 H68" />
      {ground(70)}
    </g>
  ),
  // ---- Ankara
  anitkabir: (
    <g>
      <path d="M8 76 H92 M14 70 H86 M20 64 H80 M24 64 V38 M76 64 V38 M20 38 H80 M18 32 H82 L80 38 M20 38" />
      {[32, 40, 48, 56, 64].map((x) => (
        <path key={x} d={`M${x} 64 V38`} />
      ))}
    </g>
  ),
  castleHill: (
    <g>
      <path d="M4 76 Q30 40 50 46 Q74 40 96 76" />
      <path d="M26 50 V34 h6 v4 h6 v-4 h6 v4 h6 v-4 h6 v4 h6 v-4 h6 V50" />
      <path d="M50 34 V14 M50 14 H66 V24 H50" />
      <path d="M50 14 H66 V24 H50 Z" fill={A} fillOpacity="0.7" stroke="none" />
    </g>
  ),
  flagTR: (
    <g>
      <path d="M22 76 V8" />
      <path d="M22 10 H84 V46 H22 Z" fill={A} fillOpacity="0.8" stroke="none" />
      <circle cx="46" cy="28" r="10" fill="#fff" stroke="none" />
      <circle cx="49" cy="28" r="8" fill={A} stroke="none" />
      <path d="M62 28 l-6.5 2.1 4 -5.6 v7 l-4 -5.6 Z" fill="#fff" stroke="none" />
      {ground()}
    </g>
  ),
  angoraCat: (
    <g>
      <path d="M28 70 C22 50 30 34 50 34 C70 34 78 50 72 70 Z M32 38 L30 20 L44 32 M68 38 L70 20 L56 32" fill="#fff" fillOpacity="0.5" />
      <circle cx="42" cy="48" r="3.4" fill={C} stroke="none" />
      <circle cx="58" cy="48" r="3.4" fill={Y} stroke="none" />
      <path d="M50 54 l-3 -3 h6 Z M50 54 v4 M44 60 q6 4 12 0 M30 54 H18 M30 58 L18 62 M70 54 H82 M70 58 L82 62" />
    </g>
  ),
  // ---- İzmir
  clockTower: (
    <g>
      <path d="M38 76 V40 H62 V76 M34 40 H66 M40 40 V26 H60 V40 M44 26 V16 H56 V26 M50 16 V8" />
      <circle cx="50" cy="33" r="5" fill={Y} fillOpacity="0.4" />
      <path d="M50 33 V30 M50 33 h2.5 M44 60 Q50 52 56 60 V76 H44 Z" />
      {ground()}
    </g>
  ),
  palm: (
    <g>
      <path d="M40 76 C42 58 44 42 42 26 M42 26 C30 20 18 24 12 32 M42 26 C54 18 68 22 74 30 M42 26 C34 14 34 6 40 2 M42 26 C50 14 58 10 66 12 M42 26 C38 30 30 40 30 46" stroke={G} />
      <path d="M72 76 C73 64 74 56 73 48 M73 48 C66 44 60 46 57 50 M73 48 C80 44 86 46 89 50 M73 48 C70 42 71 38 75 36" stroke={G} />
      {ground()}
    </g>
  ),
  sailboat: (
    <g>
      <path d="M22 58 H78 L70 68 H30 Z M50 58 V10 L76 52 H50 M48 16 L26 52 H48" />
      <path d="M50 10 L76 52 H50 Z" fill={Y} fillOpacity="0.4" stroke="none" />
      {waves(74, 8, 8)}
    </g>
  ),
  // ---- Bursa
  uludag: (
    <g>
      <path d="M4 76 L38 18 L56 44 L68 30 L96 76" />
      <path d="M30 32 L38 18 L46 30 L41 27 L37 31 Z M62 38 L68 30 L74 40 Z" fill="#fff" fillOpacity="0.8" />
      <path d="M10 70 L90 14" strokeWidth="1.2" />
      <path d="M44 46 h10 v8 h-10 Z M49 42 v4" fill={A} fillOpacity="0.5" />
    </g>
  ),
  greenDome: (
    <g>
      <path d="M26 76 V48 H74 V76 M26 48 Q50 14 74 48" fill={G} fillOpacity="0.35" />
      <path d="M50 22 V12 M46 12 h8 M40 76 V60 Q50 50 60 60 V76" />
      {ground()}
    </g>
  ),
  karagoz: (
    <g>
      <path d="M30 70 V44 C30 34 36 28 42 28 C50 28 52 22 50 16 C58 18 62 26 58 32 C64 36 66 46 62 52 L66 70 Z" fill={Y} fillOpacity="0.4" />
      <circle cx="52" cy="22" r="1.6" fill="currentColor" />
      <path d="M58 32 L74 30 M30 50 L18 44 M48 12 l4 -6 l3 6" />
      <path d="M48 70 V78 M36 70 V78" />
    </g>
  ),
  chestnut: (
    <g>
      {[
        [32, 46],
        [56, 40],
        [48, 62],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 12} ${y + 4} C${x - 12} ${y - 10} ${x + 12} ${y - 10} ${x + 12} ${y + 4} C${x + 8} ${y + 12} ${x - 8} ${y + 12} ${x - 12} ${y + 4} Z`} fill="#8a4b20" fillOpacity="0.45" />
          <path d={`M${x} ${y - 7} l-2 -4 M${x - 10} ${y + 3} H${x + 10}`} />
        </g>
      ))}
    </g>
  ),
  // ---- Safranbolu
  oldHouses: (
    <g>
      <path d="M10 76 V50 H40 V76 M6 50 L25 32 L44 50 M14 50 V34 M36 50 V34 M14 58 h8 v8 h-8 Z M28 58 h8 v8 h-8 Z" />
      <path d="M52 76 V44 H92 V76 M48 44 L72 22 L96 44 M58 52 h10 v10 h-10 Z M76 52 h10 v10 h-10 Z M68 76 V66 h8 V76" />
      <path d="M48 44 L72 22 L96 44 Z" fill={A} fillOpacity="0.35" stroke="none" />
    </g>
  ),
  saffron: (
    <g>
      {[30, 62].map((x) => (
        <g key={x}>
          <path d={`M${x} 76 V46 M${x} 46 C${x - 12} 40 ${x - 12} 22 ${x - 4} 18 C${x - 4} 28 ${x} 34 ${x} 46 C${x} 34 ${x + 4} 28 ${x + 4} 18 C${x + 12} 22 ${x + 12} 40 ${x} 46`} fill="#9b6bd6" fillOpacity="0.45" />
          <path d={`M${x} 40 L${x - 3} 28 M${x} 40 L${x + 3} 28`} stroke={A} />
        </g>
      ))}
      {ground()}
    </g>
  ),
  lokumBox: <g>{icon("lokum", 18, 6, 66)}</g>,
  stoneBridge: (
    <g>
      <path d="M4 44 H96 M4 44 V76 M96 44 V76 M18 76 V64 Q50 20 82 64 V76" />
      <path d="M10 50 h6 M84 50 h6 M30 48 v4 M70 48 v4" strokeWidth="1.2" />
      {waves(76, 22, 6)}
    </g>
  ),
  // ---- Antalya
  sunUmbrella: (
    <g>
      <circle cx="76" cy="18" r="9" fill={Y} fillOpacity="0.55" />
      <path d="M76 2 v4 M76 30 v4 M60 18 h4 M88 18 h4 M65 7 l3 3 M87 7 l-3 3" />
      <path d="M10 40 Q34 12 58 40 Z" fill={A} fillOpacity="0.45" />
      <path d="M34 26 V76 M22 40 Q24 30 34 26 M46 40 Q44 30 34 26" />
      {ground()}
    </g>
  ),
  archGate: (
    <g>
      <path d="M8 76 V30 H92 V76 M6 30 H94 M6 24 H94 V30" />
      {[22, 50, 78].map((x) => (
        <path key={x} d={`M${x - 9} 76 V52 Q${x} 38 ${x + 9} 52 V76`} />
      ))}
      <path d="M8 30 V20 H24 V30 M76 30 V20 H92 V30" />
    </g>
  ),
  turtle: (
    <g>
      <path d="M26 46 C26 26 74 26 74 46 C74 60 26 60 26 46 Z" fill={G} fillOpacity="0.35" />
      <path d="M38 34 L50 44 L62 34 M50 44 V58 M30 48 H70" strokeWidth="1.2" />
      <path d="M74 42 C82 38 90 42 88 48 C84 52 78 50 74 48 M30 34 L20 26 M70 56 L80 66 M30 56 L20 66" />
      {waves(74, 10, 8)}
    </g>
  ),
  // ---- Eskişehir
  gondola: (
    <g>
      <path d="M8 56 Q50 72 92 56 Q86 48 80 52 Q50 60 20 52 Q14 48 8 56 Z" fill={C} fillOpacity="0.3" />
      <path d="M70 52 L78 14 M78 14 l-4 2" />
      <path d="M40 46 h10 v6" />
      {waves(70, 6, 9)}
    </g>
  ),
  colorfulHouses: (
    <g>
      {[
        [6, 40, A],
        [32, 30, Y],
        [58, 42, G],
        [80, 34, C],
      ].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${x} 76 V${y} H${+x + 20} V76 Z`} fill={c as string} fillOpacity="0.4" />
          <path d={`M${+x - 2} ${y} L${+x + 10} ${+y - 12} L${+x + 22} ${y} M${+x + 5} ${+y + 8} h6 v8 h-6 Z`} />
        </g>
      ))}
    </g>
  ),
  pipe: (
    <g>
      <path d="M20 40 H60 Q66 40 66 46 V62 Q66 74 54 74 H46 Q34 74 34 62 V46" fill="#f1e6c8" fillOpacity="0.6" />
      <path d="M20 40 Q12 40 12 34 H34 V40 M42 52 q8 6 16 0" />
      <path d="M50 30 q-4 -6 2 -10 q6 -4 0 -10" opacity="0.5" />
    </g>
  ),
  // ---- Trabzon
  sumela: (
    <g>
      <path d="M4 76 L14 20 L30 10 L40 30 L36 76 M60 76 L64 26 L80 8 L96 30 V76" />
      <path d="M38 50 H64 V40 H38 Z M42 40 V34 H60 V40 M44 44 h4 v4 h-4 Z M54 44 h4 v4 h-4 Z" fill="#fff" fillOpacity="0.35" />
      <path d="M20 30 l4 6 M84 20 l-4 8" strokeWidth="1.2" />
    </g>
  ),
  hamsi: (
    <g>
      {[22, 40, 58].map((y, i) => (
        <g key={y} transform={`translate(${i * 8} 0)`}>
          <path d={`M14 ${y} Q36 ${y - 10} 66 ${y} Q36 ${y + 10} 14 ${y} Z M66 ${y} L78 ${y - 7} V${y + 7} Z`} fill={S} fillOpacity="0.35" />
          <circle cx="22" cy={y - 1} r="1.4" fill="currentColor" />
        </g>
      ))}
    </g>
  ),
  kemence: (
    <g>
      <path d="M40 72 C28 72 30 40 40 34 L46 14 H54 L60 34 C70 40 72 72 60 72 Z" fill="#a86b3a" fillOpacity="0.4" />
      <path d="M47 16 V68 M50 16 V68 M53 16 V68 M44 18 h-4 M56 18 h4 M44 24 h-4 M56 24 h4" strokeWidth="1.2" />
      <path d="M16 46 L84 30" />
    </g>
  ),
  mistyHills: (
    <g>
      <path d="M4 60 Q24 36 44 56 Q64 30 96 54" fill={G} fillOpacity="0.2" />
      <path d="M4 74 Q30 54 54 70 Q74 56 96 70" fill={G} fillOpacity="0.3" />
      <path d="M14 30 H40 M30 22 H64 M56 36 H86" opacity="0.5" />
    </g>
  ),
  // ---- Rize
  teaTerraces: (
    <g>
      <path d="M4 76 Q40 20 96 40 V76 Z" fill={G} fillOpacity="0.3" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${10 + i * 6} ${70 - i * 8} Q50 ${50 - i * 8} 92 ${62 - i * 6}`} stroke={G} />
      ))}
    </g>
  ),
  cayGlass: <g>{icon("cay", 20, 4, 64)}</g>,
  rain: (
    <g>
      <path d="M20 34 Q16 18 32 18 Q36 6 52 10 Q66 4 72 18 Q86 18 82 34 Z" fill="#fff" fillOpacity="0.35" />
      {[26, 38, 50, 62, 74].map((x, i) => (
        <path key={x} d={`M${x} ${42 + (i % 2) * 6} l-3 8`} stroke={S} />
      ))}
    </g>
  ),
  teaLeaf: (
    <g>
      <path d="M50 76 V40 M50 50 C34 50 22 36 26 20 C40 22 50 34 50 50 M50 42 C64 42 76 28 72 12 C58 14 50 26 50 42" fill={G} fillOpacity="0.35" />
      <path d="M50 50 L32 28 M50 42 L66 20" strokeWidth="1.2" />
    </g>
  ),
  // ---- Amasra / Sinop
  peninsulaCastle: (
    <g>
      <path d="M14 64 Q30 40 60 46 Q86 50 90 64" />
      <path d="M30 48 V30 h5 v4 h5 v-4 h5 v4 h5 v-4 h5 V48 M60 48 V24 h10 V48 M60 24 l5 -6 l5 6" />
      {waves(74, 6, 9)}
    </g>
  ),
  fishingBoat: (
    <g>
      <path d="M16 54 H84 L74 66 H26 Z M30 54 V40 H48 V54 M60 54 V14 M60 14 L84 50" fill={A} fillOpacity="0.25" />
      <path d="M60 20 L36 36 M60 26 L40 44" strokeWidth="1" />
      {waves(74, 8, 8)}
    </g>
  ),
  lighthouse: (
    <g>
      <path d="M40 72 L44 24 H56 L60 72 Z M42 24 H58 V16 H42 Z M46 16 L50 8 L54 16" />
      <path d="M41.5 40 H58.5 M40.5 56 H59.5" stroke={A} strokeWidth="4" />
      <path d="M58 20 L90 10 M58 20 L90 30 M42 20 L10 10 M42 20 L10 30" stroke={Y} opacity="0.7" />
      {waves(76, 6, 9)}
    </g>
  ),
  fortress: (
    <g>
      <path d="M8 76 V40 H22 V76 M78 76 V40 H92 V76 M22 50 H78 V76 M6 40 V34 h4 v3 h4 v-3 h4 v3 h4 v-3 h2 V40 M76 40 V34 h4 v3 h4 v-3 h4 v3 h4 v-3 h2 V40 M22 50 V44 h6 v3 h6 v-3 h6 v3 h6 v-3 h6 v3 h6 v-3 h6 v3 h6 v-3 V50 M42 76 V64 Q50 56 58 64 V76" />
    </g>
  ),
  dolphin: (
    <g>
      <path d="M18 58 C22 34 50 22 74 30 L84 24 L80 34 C88 40 86 46 80 46 C70 40 50 40 34 56 Z" fill={S} fillOpacity="0.35" />
      <path d="M50 32 L56 22 L60 32 M74 34 h0" />
      {waves(72, 8, 8)}
    </g>
  ),
  // ---- Gaziantep / Hatay / Urfa
  baklavaTray: <g>{icon("baklava", 18, 4, 66)}</g>,
  pistachio: (
    <g>
      {[
        [32, 40],
        [58, 34],
        [48, 58],
      ].map(([x, y], i) => (
        <g key={i} transform={`rotate(${i * 40 - 30} ${x} ${y})`}>
          <path d={`M${x - 12} ${y} C${x - 12} ${y - 10} ${x + 12} ${y - 10} ${x + 12} ${y} C${x + 12} ${y + 10} ${x - 12} ${y + 10} ${x - 12} ${y} Z`} fill="#e9d9a8" fillOpacity="0.6" />
          <path d={`M${x - 7} ${y} C${x - 7} ${y - 5} ${x + 7} ${y - 5} ${x + 7} ${y} C${x + 7} ${y + 4} ${x - 7} ${y + 4} ${x - 7} ${y} Z`} fill={G} fillOpacity="0.7" stroke="none" />
        </g>
      ))}
    </g>
  ),
  mosaic: (
    <g>
      <path d="M14 14 H86 V70 H14 Z" />
      {Array.from({ length: 24 }, (_, i) => {
        const x = 18 + (i % 6) * 11.5;
        const y = 18 + Math.floor(i / 6) * 13;
        const c = [A, Y, C, G][(i * 7) % 4];
        return <rect key={i} x={x} y={y} width="9" height="10" fill={c} fillOpacity="0.45" stroke="none" />;
      })}
    </g>
  ),
  caveChurch: (
    <g>
      <path d="M4 76 V20 Q30 6 60 14 Q86 8 96 24 V76" fill="#d9c08a" fillOpacity="0.25" />
      <path d="M30 76 V44 H70 V76 M26 44 H74 L50 30 Z M44 76 V58 Q50 50 56 58 V76 M36 50 h4 v6 h-4 Z M60 50 h4 v6 h-4 Z" />
    </g>
  ),
  olive: (
    <g>
      <path d="M14 66 Q50 50 86 18" />
      {[
        [26, 60, -30],
        [38, 54, 30],
        [50, 46, -30],
        [62, 38, 30],
        [72, 30, -30],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y - 7} rx="3.5" ry="9" transform={`rotate(${r} ${x} ${y})`} fill={G} fillOpacity="0.4" />
      ))}
      <circle cx="44" cy="62" r="4" fill="#3d4a1e" fillOpacity="0.7" />
      <circle cx="66" cy="50" r="4" fill="#3d4a1e" fillOpacity="0.7" />
    </g>
  ),
  kunefe: (
    <g>
      <ellipse cx="50" cy="52" rx="36" ry="14" fill="#c0c7cf" fillOpacity="0.4" />
      <ellipse cx="50" cy="48" rx="28" ry="10" fill="#e08a2a" fillOpacity="0.6" />
      <path d="M30 46 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0 q4 -3 8 0" stroke="#fff" opacity="0.7" />
      <circle cx="44" cy="44" r="1.8" fill={G} stroke="none" />
      <circle cx="56" cy="47" r="1.8" fill={G} stroke="none" />
      <path d="M48 36 q-4 -6 2 -10 M56 36 q-4 -6 2 -10" opacity="0.5" />
    </g>
  ),
  fishPond: (
    <g>
      <path d="M8 50 H92 V70 H8 Z" fill={S} fillOpacity="0.25" />
      <path d="M8 50 V30 Q18 22 28 30 V50 M36 50 V30 Q46 22 56 30 V50 M64 50 V30 Q74 22 84 30 V50" />
      {[
        [22, 60],
        [48, 64],
        [72, 58],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 7} ${y} Q${x} ${y - 4} ${x + 7} ${y} Q${x} ${y + 4} ${x - 7} ${y} Z M${x + 7} ${y} l4 -3 v6 Z`} fill={Y} fillOpacity="0.7" />
      ))}
    </g>
  ),
  tPillar: (
    <g>
      <path d="M22 18 H78 V32 H58 V76 H42 V32 H22 Z" fill="#d9c08a" fillOpacity="0.3" />
      <path d="M46 44 C50 40 54 44 52 48 C56 50 54 56 50 54 C46 58 44 52 46 50 Z M28 24 h10 M62 24 h10" />
      {ground()}
    </g>
  ),
  pepper: (
    <g>
      {[30, 54, 72].map((x, i) => (
        <g key={x} transform={`rotate(${i * 18 - 18} ${x} 40)`}>
          <path d={`M${x} 18 C${x + 8} 22 ${x + 8} 40 ${x + 2} 62 C${x - 2} 66 ${x - 6} 60 ${x - 6} 52 C${x - 8} 36 ${x - 6} 24 ${x} 18 Z`} fill="#b3221f" fillOpacity="0.55" />
          <path d={`M${x} 18 q2 -6 6 -8`} stroke={G} />
        </g>
      ))}
    </g>
  ),
  columns: (
    <g>
      <path d="M4 76 Q50 44 96 76" />
      <path d="M38 56 V16 M46 56 V16 M54 56 V16 M62 56 V16 M34 16 h16 M50 16 h16 M34 12 h16 M50 12 h16" />
    </g>
  ),
  // ---- Mersin / Konya / Mardin
  seaCastle: (
    <g>
      <path d="M20 66 V40 H80 V66 M20 40 V32 h6 v4 h6 v-4 h6 v4 h6 v-4 h6 v4 h6 v-4 h6 v4 h6 v-4 h6 v4 h6 V40 M44 40 V20 H56 V40 M44 20 V14 h4 v3 h4 v-3 h4 V20 M46 66 V56 Q50 50 54 56 V66" fill="#d9c08a" fillOpacity="0.2" />
      {waves(74, 6, 9)}
    </g>
  ),
  orangeTree: (
    <g>
      <path d="M48 76 V52 M48 60 L38 52 M48 56 L58 48" />
      <path d="M48 54 C20 54 18 22 38 18 C42 6 62 6 66 18 C84 22 80 54 48 54 Z" fill={G} fillOpacity="0.35" />
      {[
        [36, 32],
        [52, 24],
        [62, 38],
        [44, 44],
        [56, 46],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill="#f08c1a" stroke="none" />
      ))}
      {ground()}
    </g>
  ),
  mevlana: (
    <g>
      <path d="M38 76 V46 H62 V76 M38 46 L42 40 H58 L62 46 M42 40 L50 8 L58 40" />
      <path d="M42 40 L50 8 L58 40 Z" fill="#2aa18a" fillOpacity="0.6" />
      <path d="M46 40 L50 14 M54 40 L50 14" strokeWidth="1" />
      <path d="M14 76 V50 H38 M62 50 H86 V76 M20 50 Q26 40 32 50 M68 50 Q74 40 80 50" />
      {ground()}
    </g>
  ),
  dervish: (
    <g>
      <path d="M44 14 H56 L54 2 H46 Z" fill="#b48a5a" fillOpacity="0.6" />
      <circle cx="50" cy="20" r="6" />
      <path d="M50 26 L28 12 M50 26 L74 14 M44 28 H56 L60 44 H40 Z" />
      <path d="M40 44 Q22 62 18 76 H82 Q78 62 60 44 Z" fill="#fff" fillOpacity="0.55" />
      <path d="M32 58 Q50 66 68 58 M24 70 Q50 80 76 70" strokeWidth="1.2" />
    </g>
  ),
  wheat: (
    <g>
      {[30, 48, 66].map((x) => (
        <g key={x}>
          <path d={`M${x} 76 Q${x + 2} 50 ${x + 6} 22`} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <ellipse cx={x + 1 + i * 1.2} cy={46 - i * 7} rx="2.5" ry="5" transform={`rotate(-30 ${x + 1 + i * 1.2} ${46 - i * 7})`} fill={Y} fillOpacity="0.55" />
              <ellipse cx={x + 7 + i * 1.2} cy={44 - i * 7} rx="2.5" ry="5" transform={`rotate(30 ${x + 7 + i * 1.2} ${44 - i * 7})`} fill={Y} fillOpacity="0.55" />
            </g>
          ))}
        </g>
      ))}
    </g>
  ),
  flatbread: (
    <g>
      <path d="M6 50 Q50 30 94 50 Q50 70 6 50 Z" fill="#e2a85a" fillOpacity="0.5" />
      <path d="M16 50 Q50 38 84 50" stroke={A} strokeWidth="3" opacity="0.6" />
      <path d="M30 48 h4 M48 44 h4 M64 48 h4" stroke={G} strokeWidth="2.5" />
    </g>
  ),
  stoneHouses: (
    <g>
      <path d="M6 76 V60 H34 V76 M22 60 V46 H56 V76 M44 46 V32 H78 V76 M66 32 V20 H94 V76" fill="#d9b47a" fillOpacity="0.25" />
      <path d="M12 66 Q16 62 20 66 V70 M30 52 Q34 48 38 52 V56 M52 38 Q56 34 60 38 V42 M74 26 Q78 22 82 26 V30" />
    </g>
  ),
  arches: (
    <g>
      <path d="M6 76 V30 H94 V76 M6 30 H94 M6 24 H94" />
      {[18, 38, 58, 78].map((x) => (
        <path key={x} d={`M${x - 7} 76 V50 Q${x} 38 ${x + 7} 50 V76`} />
      ))}
      <path d="M44 24 V12 h12 V24 M50 12 V6 M47 8 h6" />
    </g>
  ),
  plain: (
    <g>
      <path d="M4 40 H96" />
      <path d="M4 50 Q30 46 50 50 T96 50 M4 60 Q30 56 50 60 T96 60 M4 70 Q30 66 50 70 T96 70" opacity="0.7" />
      <circle cx="74" cy="28" r="8" fill={Y} fillOpacity="0.45" />
    </g>
  ),
  // ---- Edirne / Çanakkale / Topkapı
  mosque4: (
    <g>
      <path d="M28 72 V52 Q50 22 72 52 V72 Z M50 32 V24 M47 24 h6 M36 52 Q50 42 64 52" />
      {[12, 20, 80, 88].map((x) => (
        <path key={x} d={`M${x - 1.5} 72 V20 L${x} 8 L${x + 1.5} 20 V72 M${x - 3} 32 h6 M${x - 3} 46 h6`} />
      ))}
      {ground(72)}
    </g>
  ),
  tulip: (
    <g>
      {[36, 62].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 76 V${36 + i * 6} M${x} ${56} C${x - 10} ${50} ${x - 16} ${54} ${x - 18} ${60} M${x} ${62} C${x + 10} ${56} ${x + 16} ${60} ${x + 18} ${66}`} stroke={G} />
          <path d={`M${x} ${38 + i * 6} C${x - 12} ${38 + i * 6} ${x - 12} ${22 + i * 6} ${x - 10} ${14 + i * 6} L${x - 4} ${20 + i * 6} L${x} ${10 + i * 6} L${x + 4} ${20 + i * 6} L${x + 10} ${14 + i * 6} C${x + 12} ${22 + i * 6} ${x + 12} ${38 + i * 6} ${x} ${38 + i * 6} Z`} fill={A} fillOpacity="0.55" />
        </g>
      ))}
    </g>
  ),
  belt: (
    <g>
      <path d="M8 34 Q50 24 92 34 V50 Q50 40 8 50 Z" fill={Y} fillOpacity="0.5" />
      <circle cx="50" cy="38" r="10" fill={Y} fillOpacity="0.6" />
      <path d="M50 30 l2.4 5 5.4 .6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -.6 Z" fill={A} stroke="none" />
    </g>
  ),
  woodHorse: (
    <g>
      <path d="M22 62 V40 H72 V62 M30 40 V30 H40 M72 40 L80 14 L92 18 L86 28 L80 30 L76 40" fill="#b07a42" fillOpacity="0.35" />
      <path d="M22 62 h56 M26 62 v6 M40 62 v6 M58 62 v6 M72 62 v6" />
      <circle cx="30" cy="72" r="4" />
      <circle cx="68" cy="72" r="4" />
      <path d="M32 46 h30 M32 54 h30" strokeWidth="1" />
    </g>
  ),
  memorial: (
    <g>
      <path d="M24 76 V30 H34 V76 M66 76 V30 H76 V76 M20 30 H80 V20 H20 Z M14 76 H86" />
      <path d="M36 76 V56 H64 V76" opacity="0.6" />
      <path d="M20 20 H80 V30 H20 Z" fill={A} fillOpacity="0.35" stroke="none" />
    </g>
  ),
  cannon: (
    <g>
      <path d="M18 46 L76 30 L80 40 L22 56 Z" fill="currentColor" fillOpacity="0.15" />
      <circle cx="40" cy="60" r="12" />
      <path d="M40 48 V72 M28 60 H52" strokeWidth="1.2" />
      <circle cx="86" cy="26" r="3" />
      <circle cx="92" cy="20" r="2" opacity="0.6" />
      {ground()}
    </g>
  ),
  palaceGate: (
    <g>
      <path d="M14 76 V34 H30 V76 M70 76 V34 H86 V76 M12 34 L22 8 L32 34 M68 34 L78 8 L88 34 M30 46 H70 V76 M42 76 V58 Q50 50 58 58 V76" />
      <path d="M12 34 L22 8 L32 34 Z M68 34 L78 8 L88 34 Z" fill={C} fillOpacity="0.35" stroke="none" />
      <path d="M30 46 L50 36 L70 46" />
    </g>
  ),
  dagger: (
    <g transform="rotate(-35 50 40)">
      <path d="M50 4 L56 30 H44 Z" fill="#cfd6de" fillOpacity="0.6" />
      <path d="M38 30 H62 M44 34 H56 V66 Q50 72 44 66 Z" fill={Y} fillOpacity="0.5" />
      {[42, 52, 62].map((y) => (
        <circle key={y} cx="50" cy={y} r="3.2" fill={G} stroke="none" />
      ))}
      <circle cx="50" cy="72" r="3" fill={G} stroke="none" />
    </g>
  ),
  kaftan: (
    <g>
      <path d="M38 10 H62 L82 24 L74 36 L66 30 V76 H34 V30 L26 36 L18 24 Z" fill={P} fillOpacity="0.35" />
      <path d="M50 10 V76 M42 40 q8 6 16 0 M42 56 q8 6 16 0" />
    </g>
  ),
  // ---- Akşehir / Kars
  hodja: (
    <g>
      <path d="M20 54 Q20 40 36 40 H66 Q74 40 76 34 L84 24 L88 30 L82 44 Q80 54 72 54 Z" fill="#9aa0a6" fillOpacity="0.35" />
      <path d="M28 54 V72 M40 54 V72 M60 54 V72 M70 54 V72 M84 24 l-2 -8 M18 46 l-8 6" />
      <path d="M44 40 V26 M44 26 C38 26 36 18 44 16 C52 18 50 26 44 26" />
      <path d="M38 16 Q44 4 52 14 Q48 12 38 16 Z" fill="#fff" fillOpacity="0.7" />
      <path d="M44 30 L32 38" />
    </g>
  ),
  kavuk: (
    <g>
      <path d="M22 50 C22 22 78 22 78 50 Z" fill="#fff" fillOpacity="0.55" />
      <path d="M26 42 Q50 30 74 42 M24 48 Q50 36 76 48 M36 28 Q50 20 64 28" />
      <path d="M40 30 C40 10 60 10 60 30" fill={A} fillOpacity="0.4" />
      <path d="M18 56 H82" />
    </g>
  ),
  lake: (
    <g>
      <ellipse cx="50" cy="52" rx="42" ry="18" fill={S} fillOpacity="0.2" />
      {waves(48, 22, 5)}
      {waves(58, 30, 4)}
      <path d="M70 34 q4 -4 8 0" />
    </g>
  ),
  snow: (
    <g>
      {[
        [24, 24, 10],
        [64, 18, 8],
        [46, 52, 12],
        [80, 56, 7],
      ].map(([x, y, r], i) => (
        <path key={i} d={`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r} M${x - r * 0.7} ${y - r * 0.7} L${x + r * 0.7} ${y + r * 0.7} M${x + r * 0.7} ${y - r * 0.7} L${x - r * 0.7} ${y + r * 0.7}`} stroke={C} />
      ))}
    </g>
  ),
  cheese: (
    <g>
      <path d="M14 40 C14 24 86 24 86 40 V58 C86 74 14 74 14 58 Z" fill={Y} fillOpacity="0.4" />
      <ellipse cx="50" cy="40" rx="36" ry="12" fill={Y} fillOpacity="0.3" />
      <path d="M50 40 L86 40 V58 L50 58" fill="#fff" fillOpacity="0.4" />
    </g>
  ),
  aniRuins: (
    <g>
      <path d="M8 76 V44 H18 V76 M18 50 Q34 30 50 50 V76 M50 76 V36 H60 V76 M66 76 V54 L74 46 L82 58 V76" />
      <path d="M30 76 V64 Q34 58 38 64 V76" />
      {ground()}
    </g>
  ),
  goose: (
    <g>
      <path d="M24 60 C24 44 46 40 60 46 C66 40 62 30 64 22 C66 14 76 14 78 20 L86 22 L78 26 C74 34 76 46 72 54 C66 64 34 68 24 60 Z" fill="#fff" fillOpacity="0.55" />
      <path d="M40 52 Q50 48 58 54 M42 66 V74 M54 66 V74" />
      <circle cx="72" cy="20" r="1.4" fill="currentColor" />
    </g>
  ),
};

export type SeaSide = "start" | "end" | "bottom" | "lake";
export interface CityMap {
  /** four drawings for the map margins (top start, upper end, middle start, lower end) */
  art: [string, string, string, string];
  sea?: SeaSide;
  river?: boolean;
  snow?: boolean;
}

/** Each unit's city gets its own map. */
export const CITY_MAPS: Record<string, CityMap> = {
  istanbul: { art: ["mosque6", "bridge", "simitCart", "ferry"], sea: "bottom" },
  cappadocia: { art: ["balloons", "fairyChimneys", "pot", "balloonOne"] },
  ankara: { art: ["anitkabir", "flagTR", "castleHill", "angoraCat"] },
  izmir: { art: ["clockTower", "sailboat", "palm", "seagulls"], sea: "end" },
  bursa: { art: ["uludag", "greenDome", "karagoz", "chestnut"], snow: true },
  village: { art: ["oldHouses", "saffron", "lokumBox", "stoneBridge"] },
  coast: { art: ["archGate", "sunUmbrella", "palm", "turtle"], sea: "bottom" },
  eskisehir: { art: ["colorfulHouses", "gondola", "tram", "pipe"], river: true },
  trabzon: { art: ["sumela", "hamsi", "kemence", "mistyHills"], sea: "end" },
  rize: { art: ["teaTerraces", "cayGlass", "teaLeaf", "rain"], sea: "end" },
  amasra: { art: ["peninsulaCastle", "fishingBoat", "stoneBridge", "seagulls"], sea: "end" },
  sinop: { art: ["fortress", "lighthouse", "dolphin", "sailboat"], sea: "end" },
  gaziantep: { art: ["fortress", "baklavaTray", "pistachio", "pot"] },
  hatay: { art: ["mosaic", "caveChurch", "kunefe", "olive"], sea: "start" },
  urfa: { art: ["fishPond", "tPillar", "pepper", "columns"] },
  mersin: { art: ["seaCastle", "orangeTree", "palm", "turtle"], sea: "bottom" },
  konya: { art: ["mevlana", "dervish", "wheat", "flatbread"] },
  mardin: { art: ["stoneHouses", "arches", "plain", "wheat"] },
  edirne: { art: ["mosque4", "tulip", "stoneBridge", "belt"], river: true },
  canakkale: { art: ["woodHorse", "memorial", "cannon", "ferry"], sea: "start" },
  topkapi: { art: ["palaceGate", "dagger", "tulip", "kaftan"], sea: "bottom" },
  aksehir: { art: ["hodja", "kavuk", "pot", "lake"], sea: "lake" },
  kars: { art: ["aniRuins", "cheese", "goose", "snow"], snow: true },
  galata: { art: ["galataTower", "fishermen", "tram", "seagulls"], sea: "bottom" },
};

export function CityDrawing({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {D[name]}
    </svg>
  );
}
