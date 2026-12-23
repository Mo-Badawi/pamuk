"use client";

import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { TreasureIcon } from "@/components/ui/TreasureIcon";
import { sfxChest } from "@/lib/sfx";
import { TREASURE_KINDS, type Loot } from "@/lib/treasure";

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
export function TreasureChest({
  state,
  badge,
  doneBadge,
  big,
  royal,
  glow,
  opening,
  loot,
  onOpened,
}: {
  state: StopState;
  badge: React.ReactNode;
  /** shown on the medallion once open */
  doneBadge?: React.ReactNode;
  big?: boolean;
  royal?: boolean;
  glow?: string;
  /** just finished: start closed, then open with an animation when scrolled into view */
  opening?: boolean;
  loot?: Loot;
  onOpened?: () => void;
}) {
  const id = useId().replace(/:/g, "");
  const w = royal ? ROYAL : WOOD;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const [phase, setPhase] = useState<"shut" | "opening" | "open">(opening ? "shut" : "open");
  useEffect(() => {
    if (!opening) return;
    ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [opening]);
  useEffect(() => {
    if (!opening || !inView || phase !== "shut") return;
    const a = setTimeout(() => {
      setPhase("opening");
      sfxChest();
    }, 650);
    return () => clearTimeout(a);
  }, [opening, inView, phase]);
  useEffect(() => {
    if (phase !== "opening") return;
    const b = setTimeout(() => {
      setPhase("open");
      onOpened?.();
    }, 2200);
    return () => clearTimeout(b);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  const animating = phase === "opening";
  const open = state === "completed" && phase !== "shut";
  const locked = state === "locked";
  const size = big ? "h-[6.5rem] w-[7.25rem]" : "h-[5.25rem] w-[5.85rem]";
  return (
    <span ref={ref} className={clsx("relative block", size, (state === "current" || phase === "shut") && "animate-bob motion-reduce:animate-none")}>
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
          <motion.g initial={animating ? { opacity: 0, scale: 0.3, y: 18 } : false} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 13, delay: 0.25 }} style={{ originX: 0.5, originY: 1 }}>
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
          </motion.g>
        )}
        {animating && (
          /* the closed lid flying up and away */
          <motion.path d="M10 42 V32 C10 14 26 8 50 8 C74 8 90 14 90 32 V42 Z" fill={w.lid} stroke={w.dark} strokeWidth="2.5" initial={{ y: 0, rotate: 0, opacity: 1 }} animate={{ y: -34, rotate: -24, opacity: 0 }} transition={{ duration: 0.55, ease: "easeOut" }} style={{ originX: 0, originY: 1 }} />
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
      {/* badge on the medallion: lesson emoji / icon, a check once open */}
      <span aria-hidden className={clsx("absolute left-1/2 top-[63.3%] grid -translate-x-1/2 -translate-y-1/2 place-items-center leading-none", big ? "text-[1.6rem]" : "text-[1.3rem]", locked && "opacity-80")}>
        {open && doneBadge ? (
          <motion.span key="done" initial={animating ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.5 }}>
            {doneBadge}
          </motion.span>
        ) : (
          badge
        )}
      </span>
      {animating && loot && <Burst loot={loot} />}
    </span>
  );
}

/** The treasure flying out of a chest as it opens. */
function Burst({ loot }: { loot: Loot }) {
  const items: string[] = [];
  for (const k of TREASURE_KINDS) for (let i = 0; i < Math.min(loot[k], 4); i++) items.push(k);
  while (items.length < 6) items.push("simit"); // a lot of simit
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-[40%] z-20">
      {items.slice(0, 9).map((k, i, all) => {
        const a = (-150 + (120 * i) / Math.max(1, all.length - 1)) * (Math.PI / 180);
        const r = 70 + (i % 3) * 16;
        return (
          <motion.span
            key={i}
            className="absolute -left-4 -top-4"
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 0, rotate: 0 }}
            animate={{ x: [0, Math.cos(a) * r, Math.cos(a) * r * 1.15], y: [0, Math.sin(a) * r, Math.sin(a) * r + 46], scale: [0.3, 1.15, 0.9], opacity: [0, 1, 0], rotate: [0, 160, 260] }}
            transition={{ duration: 1.5, delay: 0.3 + i * 0.05, ease: "easeOut", times: [0, 0.45, 1] }}
          >
            <TreasureIcon kind={k as (typeof TREASURE_KINDS)[number]} size={32} />
          </motion.span>
        );
      })}
    </span>
  );
}
