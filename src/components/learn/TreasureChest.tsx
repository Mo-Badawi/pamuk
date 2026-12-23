"use client";

import clsx from "clsx";
import { useId } from "react";

export type StopState = "completed" | "current" | "unlocked" | "locked";

/** Wood and metal for the chests. Checkpoints and finals get the royal (crimson and gold) chest. */
const WOOD = { body: "#a5642c", lid: "#bb773a", dark: "#5a3313", inside: "#3d200b" };
const ROYAL = { body: "#9b2433", lid: "#b23040", dark: "#561019", inside: "#2e070c" };
const GOLD = { fill: "#f0b429", deep: "#a86d06", shine: "#ffe08a" };

/**
 * A treasure chest for one stop on the map: closed with a padlock while locked,
 * closed and sparkling when it is the next stop, open and full of gold once done.
 * `badge` (the lesson's emoji or an icon) sits on the chest's medallion.
 */
export function TreasureChest({ state, badge, big, royal, glow }: { state: StopState; badge: React.ReactNode; big?: boolean; royal?: boolean; glow?: string }) {
  const id = useId().replace(/:/g, "");
  const w = royal ? ROYAL : WOOD;
  const open = state === "completed";
  const locked = state === "locked";
  const size = big ? "h-[6.5rem] w-[7.25rem]" : "h-[5.25rem] w-[5.85rem]";
  return (
    <span className={clsx("relative block", size, state === "current" && "animate-bob motion-reduce:animate-none")}>
      {state === "current" && (
        <span aria-hidden className="absolute inset-x-1 bottom-0 h-1/2 rounded-full opacity-60 blur-xl" style={{ background: glow ?? "rgb(var(--gold))" }} />
      )}
      <svg viewBox="0 0 100 90" aria-hidden className={clsx("relative h-full w-full overflow-visible drop-shadow-[0_3px_0_rgb(0_0_0/0.18)]", locked && "opacity-70 grayscale-[0.85]")}>
        <defs>
          <clipPath id={`c${id}`}>
            <path d="M10 42 V32 C10 14 26 8 50 8 C74 8 90 14 90 32 V42 Z M10 40 H90 V76 Q90 80 86 80 H14 Q10 80 10 76 Z" />
          </clipPath>
          <radialGradient id={`g${id}`} cx="50%" cy="60%" r="60%">
            <stop offset="0" stopColor={GOLD.shine} stopOpacity="0.95" />
            <stop offset="1" stopColor={GOLD.shine} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="85" rx="38" ry="4.5" fill="#000" opacity="0.16" />

        {open && (
          <>
            {/* light from the gold, then the lid thrown back */}
            <ellipse cx="50" cy="30" rx="46" ry="30" fill={`url(#g${id})`} />
            <path d="M14 41 L19 9 C34 2 66 2 81 9 L86 41 Z" fill={w.inside} stroke={w.dark} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M19 9 C34 2 66 2 81 9" fill="none" stroke={GOLD.fill} strokeWidth="4" strokeLinecap="round" />
            {/* coins, a gem and a pearl string */}
            <g stroke={GOLD.deep} strokeWidth="1.4">
              {[
                [26, 37], [36, 33], [47, 35], [58, 32], [69, 35], [76, 39], [31, 40], [42, 39], [53, 39], [64, 40],
              ].map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="6" ry="4.2" fill={i % 3 ? GOLD.fill : GOLD.shine} />
              ))}
            </g>
            <path d="M50 22 L57 29 L50 37 L43 29 Z" fill="#e0344a" stroke="#7d1020" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M50 22 L53 29 L50 37" fill="#ff8a96" opacity="0.6" />
          </>
        )}

        <g clipPath={`url(#c${id})`}>
          {!open && <path d="M10 42 V32 C10 14 26 8 50 8 C74 8 90 14 90 32 V42 Z" fill={w.lid} />}
          {!open && <path d="M12 25 C30 18 70 18 88 25" fill="none" stroke={w.dark} strokeOpacity="0.35" strokeWidth="1.6" />}
          <rect x="10" y="40" width="80" height="40" fill={w.body} />
          <path d="M10 60 H90" stroke={w.dark} strokeOpacity="0.3" strokeWidth="1.6" />
          {/* metal bands */}
          <rect x="21" y={open ? 40 : 6} width="8" height="80" fill={GOLD.fill} stroke={GOLD.deep} strokeWidth="1.4" />
          <rect x="71" y={open ? 40 : 6} width="8" height="80" fill={GOLD.fill} stroke={GOLD.deep} strokeWidth="1.4" />
          {royal && [16, 84].map((x) => [48, 58, 68].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={GOLD.shine} />))}
        </g>
        <path d="M10 42 V32 C10 14 26 8 50 8 C74 8 90 14 90 32 V42" fill="none" stroke={open ? "none" : w.dark} strokeWidth="2.5" />
        <path d="M10 40 H90 V76 Q90 80 86 80 H14 Q10 80 10 76 Z" fill="none" stroke={w.dark} strokeWidth="2.5" strokeLinejoin="round" />
        {/* rim between lid and body */}
        <rect x="7" y="37" width="86" height="7" rx="3" fill={GOLD.fill} stroke={GOLD.deep} strokeWidth="1.6" />
        <path d="M11 39 H89" stroke={GOLD.shine} strokeWidth="1.2" opacity="0.8" />
        {/* medallion */}
        <circle cx="50" cy="57" r="14.5" fill={open ? "rgb(var(--good))" : locked ? "#8b8f99" : GOLD.shine} stroke={open ? "rgb(var(--good-ink))" : GOLD.deep} strokeWidth="2.2" />

        {state === "current" &&
          [
            [8, 14, 0], [92, 20, 0.5], [84, 2, 1], [15, 62, 1.4],
          ].map(([x, y, d], i) => (
            <path key={i} d={`M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4} Z`} fill={GOLD.shine} stroke={GOLD.deep} strokeWidth="0.8" className="origin-center animate-[twinkle_1.8s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box]" style={{ animationDelay: `${d}s` }} />
          ))}
      </svg>
      {/* badge on the medallion: lesson emoji / icon */}
      <span aria-hidden className={clsx("absolute left-1/2 top-[63.3%] grid -translate-x-1/2 -translate-y-1/2 place-items-center leading-none", big ? "text-[1.6rem]" : "text-[1.3rem]", locked && "opacity-80")}>
        {badge}
      </span>
    </span>
  );
}
