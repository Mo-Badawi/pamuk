import type { TreasureKind } from "@/lib/treasure";

/** Little drawings of the Turkish treasures (simit, çay, lokum, Turkish coffee, baklava, nazar bead). */
export function TreasureIcon({ kind, size = 28, className }: { kind: TreasureKind; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className={className}>
      {TREASURE_ART[kind]}
    </svg>
  );
}

const SESAME = [
  [12, 12], [20, 8.6], [28, 12], [31.4, 20], [28, 28], [20, 31.4], [12, 28], [8.6, 20], [15.5, 9.6], [24.5, 9.6], [30.4, 15.6], [30.4, 24.4], [24.5, 30.4], [15.5, 30.4], [9.6, 24.4], [9.6, 15.6],
];

export const TREASURE_ART: Record<TreasureKind, React.ReactNode> = {
  simit: (
    <g>
      <circle cx="20" cy="20" r="13.5" fill="none" stroke="#7a3d12" strokeWidth="10.5" />
      <circle cx="20" cy="20" r="13.5" fill="none" stroke="#c46a26" strokeWidth="8" />
      <path d="M8.5 16 A13 13 0 0 1 24 7.2" fill="none" stroke="#e39a52" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {SESAME.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="1.05" ry="0.6" fill="#fbe7b8" transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
    </g>
  ),
  cay: (
    <g>
      <ellipse cx="20" cy="35" rx="13" ry="3" fill="#c92a3a" stroke="#7d1020" strokeWidth="1.2" />
      <path d="M12 5 H28 C28 11 23.5 15 23.5 20 C23.5 25 28 28 27 33 H13 C12 28 16.5 25 16.5 20 C16.5 15 12 11 12 5 Z" fill="#fff" fillOpacity="0.35" stroke="#7c8a99" strokeWidth="1.3" />
      <path d="M13.2 9 H26.8 C26 13 22.8 16 22.8 20 C22.8 25 27 28 26.2 32.2 H13.8 C13 28 17.2 25 17.2 20 C17.2 16 14 13 13.2 9 Z" fill="#b8321a" />
      <path d="M15 10.5 C16.5 14 18 16 18 19" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
      <path d="M17 2 q1.5 -1.5 0 -3 M22 2.5 q1.5 -1.5 0 -3" fill="none" stroke="#9aa5b1" strokeWidth="1" opacity="0.7" transform="translate(0 2)" />
    </g>
  ),
  lokum: (
    <g>
      <path d="M6 20 L14 14 L24 18 L16 25 Z" fill="#ffd1df" />
      <path d="M6 20 V28 L16 33 V25 Z" fill="#f07aa0" />
      <path d="M16 25 L24 18 V26 L16 33 Z" fill="#d9507d" />
      <path d="M17 15 L25 9 L35 13 L27 20 Z" fill="#e8ffd9" />
      <path d="M17 15 V22 L27 27 V20 Z" fill="#7fc65a" />
      <path d="M27 20 L35 13 V20 L27 27 Z" fill="#5aa23a" />
      {[[10, 19], [14, 17], [18, 20], [22, 13], [27, 12], [30, 15]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.9" fill="#fff" />
      ))}
    </g>
  ),
  kahve: (
    <g>
      <ellipse cx="19" cy="34" rx="14" ry="3.2" fill="#b9934a" stroke="#7a5a1d" strokeWidth="1.2" />
      <path d="M9 14 H29 L27 30 Q26 33 23 33 H15 Q12 33 11 30 Z" fill="#f7f1e3" stroke="#8a6d3b" strokeWidth="1.3" />
      <path d="M10.5 20 H27.6" stroke="#2b7fa0" strokeWidth="2" />
      <path d="M11.3 25 H26.9" stroke="#c9a227" strokeWidth="1.4" />
      <path d="M29 17 C34 17 34 25 28 25" fill="none" stroke="#8a6d3b" strokeWidth="1.8" />
      <ellipse cx="19" cy="14" rx="10" ry="2.2" fill="#5a3415" stroke="#8a6d3b" strokeWidth="1.1" />
      <path d="M15 8 q2 -2 0 -4 M20 9 q2 -2 0 -4 M25 8 q2 -2 0 -4" fill="none" stroke="#a7a7a7" strokeWidth="1" opacity="0.7" />
    </g>
  ),
  baklava: (
    <g>
      <ellipse cx="20" cy="30" rx="17" ry="6" fill="#c0c7cf" stroke="#7b8590" strokeWidth="1.2" />
      {[[20, 17], [11, 24], [29, 24], [20, 28]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y - 6} L${x + 7} ${y} L${x} ${y + 4} L${x - 7} ${y} Z`} fill="#e2a33b" stroke="#9a6412" strokeWidth="1" />
          <path d={`M${x - 7} ${y} L${x} ${y + 4} L${x + 7} ${y} V${y + 2} L${x} ${y + 6} L${x - 7} ${y + 2} Z`} fill="#b87418" />
          <circle cx={x} cy={y - 1} r="1.6" fill="#5fa83a" />
        </g>
      ))}
    </g>
  ),
  nazar: (
    <g>
      <circle cx="20" cy="20" r="15" fill="#1d4fb8" stroke="#123076" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="10" fill="#fff" />
      <circle cx="20" cy="20" r="6.5" fill="#55b8f0" />
      <circle cx="20" cy="20" r="3.4" fill="#0d1b3a" />
      <circle cx="14" cy="12" r="2.4" fill="#fff" opacity="0.6" />
    </g>
  ),
  caySeti: (
    <g>
      <ellipse cx="20" cy="35.5" rx="18" ry="3.2" fill="#c9a227" stroke="#7a5a10" strokeWidth="1.1" />
      {/* çaydanlık: big water pot with the small tea pot on top */}
      <path d="M6 33 C4 25 7 19 14 19 C21 19 24 25 22 33 Z" fill="#d8dde3" stroke="#6e7a86" strokeWidth="1.2" />
      <path d="M22 26 L27 21" stroke="#6e7a86" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 19 C7 13 9 10 14 10 C19 10 21 13 20 19 Z" fill="#c92a3a" stroke="#7d1020" strokeWidth="1.1" />
      <path d="M20 14 L24 11" stroke="#7d1020" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="14" cy="8.6" r="1.6" fill="#7d1020" />
      <path d="M9 24 h10" stroke="#fff" strokeWidth="1" opacity="0.7" />
      {/* two tulip glasses */}
      {[29, 35].map((x) => (
        <g key={x}>
          <path d={`M${x - 3} 23 H${x + 3} C${x + 3} 26 ${x + 1} 27 ${x + 1} 29 C${x + 1} 31 ${x + 3} 32 ${x + 2.6} 34 H${x - 2.6} C${x - 3} 32 ${x - 1} 31 ${x - 1} 29 C${x - 1} 27 ${x - 3} 26 ${x - 3} 23 Z`} fill="#b8321a" stroke="#7c8a99" strokeWidth="0.8" />
        </g>
      ))}
    </g>
  ),
  lokumKutusu: (
    <g>
      <path d="M4 14 L20 8 L36 14 L20 20 Z" fill="#f6c6d6" stroke="#8a2d52" strokeWidth="1.1" />
      <path d="M4 14 V30 L20 37 V20 Z" fill="#c2306a" stroke="#8a2d52" strokeWidth="1.1" />
      <path d="M20 20 L36 14 V30 L20 37 Z" fill="#9c1f52" stroke="#8a2d52" strokeWidth="1.1" />
      <path d="M8 20 l4 1.8 M8 25 l4 1.8 M26 22 l4 -1.8 M26 27 l4 -1.8" stroke="#f0b429" strokeWidth="1.3" strokeLinecap="round" />
      {[[11, 13, "#ffd1df"], [17, 11, "#e8ffd9"], [23, 13, "#fff3c4"], [17, 15.5, "#ffd1df"], [23, 9.5, "#ffd1df"], [29, 12, "#e8ffd9"]].map(([x, y, c], i) => (
        <path key={i} d={`M${x as number - 3} ${y} l3 -1.4 l3 1.4 l-3 1.4 Z`} fill={c as string} stroke="#c9a7b4" strokeWidth="0.5" />
      ))}
      <path d="M4 14 L20 8 L36 14" fill="none" stroke="#f0b429" strokeWidth="1.2" />
    </g>
  ),
  hali: (
    <g>
      <path d="M8 4 v-2 M12 4 v-2 M16 4 v-2 M20 4 v-2 M24 4 v-2 M28 4 v-2 M32 4 v-2 M8 36 v2 M12 36 v2 M16 36 v2 M20 36 v2 M24 36 v2 M28 36 v2 M32 36 v2" stroke="#e9dcc0" strokeWidth="1" />
      <rect x="6" y="4" width="28" height="32" rx="1.5" fill="#1f3f8a" />
      <rect x="9" y="7" width="22" height="26" fill="#b3221f" />
      <path d="M20 10 L28 20 L20 30 L12 20 Z" fill="#1f3f8a" stroke="#f0b429" strokeWidth="1.1" />
      <path d="M20 15 L24 20 L20 25 L16 20 Z" fill="#f0b429" />
      <circle cx="20" cy="20" r="1.5" fill="#b3221f" />
      {[[11.5, 9.5], [28.5, 9.5], [11.5, 30.5], [28.5, 30.5]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 2} l2 2 l-2 2 l-2 -2 Z`} fill="#f0b429" />
      ))}
      <path d="M7.5 6 h25 M7.5 34 h25" stroke="#f0b429" strokeWidth="0.8" strokeDasharray="1.5 1.5" />
    </g>
  ),
};
