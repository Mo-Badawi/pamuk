"use client";

import clsx from "clsx";
import { useId } from "react";

/**
 * Pamuk ("cotton"), the Turkish Academy mascot: a Van cat — white fur, auburn
 * patches on the head and a ringed auburn tail, one blue and one amber eye —
 * wearing a nazar (evil-eye) bead on his collar.
 */
export type PamukMood = "happy" | "cheer" | "wave" | "think" | "sad" | "sleep";

const INK = "#3b3452";
const FUR = "#fffdf8";
const AUBURN = "#d9772f";
const PINK = "#f4a7b4";

export function Pamuk({ mood = "happy", size = 120, className, title }: { mood?: PamukMood; size?: number; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  const closedEyes = mood === "cheer" || mood === "sleep";
  return (
    <svg
      viewBox="0 0 120 124"
      width={size}
      height={(size * 124) / 120}
      className={clsx("shrink-0 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <clipPath id={`head-${id}`}>
          <ellipse cx="60" cy="52" rx="33" ry="29" />
        </clipPath>
      </defs>

      {/* tail with auburn rings */}
      <g className={mood === "cheer" || mood === "wave" ? "origin-[92px_100px] animate-[tail_1.2s_ease-in-out_infinite]" : undefined}>
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={FUR} strokeWidth="10" strokeLinecap="round" />
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={AUBURN} strokeWidth="10" strokeLinecap="round" strokeDasharray="7 6" />
      </g>

      {/* body */}
      <ellipse cx="60" cy="96" rx="30" ry="24" fill={FUR} stroke={INK} strokeWidth="3" />
      <ellipse cx="60" cy="101" rx="16" ry="13" fill="#f6efe4" />

      {/* arms / paws */}
      {mood === "cheer" ? (
        <>
          <path d="M36 88 C26 78 24 66 28 58" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M36 88 C26 78 24 66 28 58" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
          <path d="M84 88 C94 78 96 66 92 58" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M84 88 C94 78 96 66 92 58" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
        </>
      ) : mood === "wave" ? (
        <>
          <g className="origin-[86px_90px] animate-[wave_1s_ease-in-out_infinite]">
            <path d="M84 90 C96 84 100 72 98 62" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
            <path d="M84 90 C96 84 100 72 98 62" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
          </g>
          <ellipse cx="46" cy="115" rx="9" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
        </>
      ) : mood === "think" ? (
        <>
          <path d="M42 100 C48 88 54 80 58 76" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M42 100 C48 88 54 80 58 76" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="74" cy="115" rx="9" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
        </>
      ) : (
        <>
          <ellipse cx="46" cy="115" rx="9" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
          <ellipse cx="74" cy="115" rx="9" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
        </>
      )}

      {/* collar with a nazar bead */}
      <path d="M38 75 Q60 86 82 75" fill="none" stroke="#d6323e" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="82" r="6.5" fill="#1d4fb8" stroke={INK} strokeWidth="1.6" />
      <circle cx="60" cy="82" r="4.2" fill="#ffffff" />
      <circle cx="60" cy="82" r="2.8" fill="#4fb6e8" />
      <circle cx="60" cy="82" r="1.4" fill="#10204a" />

      {/* ears */}
      <g transform={mood === "sad" ? "rotate(-14 38 34)" : undefined}>
        <path d="M30 40 L28 12 L52 28 Z" fill={AUBURN} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M33 34 L32 19 L45 28 Z" fill={PINK} />
      </g>
      <g transform={mood === "sad" ? "rotate(14 82 34)" : undefined}>
        <path d="M90 40 L92 12 L68 28 Z" fill={AUBURN} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M87 34 L88 19 L75 28 Z" fill={PINK} />
      </g>

      {/* head */}
      <ellipse cx="60" cy="52" rx="33" ry="29" fill={FUR} />
      <g clipPath={`url(#head-${id})`}>
        {/* the Van cat's split auburn cap, with a white blaze down the middle */}
        <path d="M20 20 H56 C54 30 52 36 46 40 C36 42 28 40 20 36 Z" fill={AUBURN} />
        <path d="M100 20 H64 C66 30 68 36 74 40 C84 42 92 40 100 36 Z" fill={AUBURN} />
      </g>
      <ellipse cx="60" cy="52" rx="33" ry="29" fill="none" stroke={INK} strokeWidth="3" />

      {/* eyes: one blue, one amber */}
      {closedEyes ? (
        mood === "sleep" ? (
          <>
            <path d="M40 54 Q47 59 54 54" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <path d="M66 54 Q73 59 80 54" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M40 55 Q47 46 54 55" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M66 55 Q73 46 80 55" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          </>
        )
      ) : (
        <g className={mood === "happy" || mood === "wave" ? "origin-[60px_52px] animate-blink" : undefined}>
          <ellipse cx="47" cy={mood === "think" ? 50 : 52} rx="7.5" ry={mood === "sad" ? 7 : 8.5} fill="#3da5e0" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="73" cy={mood === "think" ? 50 : 52} rx="7.5" ry={mood === "sad" ? 7 : 8.5} fill="#f2a22c" stroke={INK} strokeWidth="2.4" />
          <ellipse cx={mood === "think" ? 49 : 47} cy={mood === "think" ? 48 : 53} rx="3.4" ry="4.8" fill="#1d1830" />
          <ellipse cx={mood === "think" ? 75 : 73} cy={mood === "think" ? 48 : 53} rx="3.4" ry="4.8" fill="#1d1830" />
          <circle cx={mood === "think" ? 47.5 : 45.5} cy={mood === "think" ? 46 : 50.5} r="1.7" fill="#fff" />
          <circle cx={mood === "think" ? 73.5 : 71.5} cy={mood === "think" ? 46 : 50.5} r="1.7" fill="#fff" />
          {mood === "sad" && (
            <>
              <path d="M39 45 Q46 39 53 40" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
              <path d="M81 45 Q74 39 67 40" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* cheeks */}
      <circle cx="37" cy="63" r="5" fill={PINK} opacity="0.55" />
      <circle cx="83" cy="63" r="5" fill={PINK} opacity="0.55" />

      {/* nose + mouth */}
      <path d="M56.5 61 H63.5 L60 65 Z" fill="#e8798c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      {mood === "sad" ? (
        <path d="M53 72 Q60 67 67 72" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      ) : mood === "cheer" ? (
        <path d="M52 67 Q60 80 68 67 Z" fill="#c2405a" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      ) : mood === "sleep" ? (
        <circle cx="60" cy="69" r="2.2" fill="none" stroke={INK} strokeWidth="2" />
      ) : (
        <path d="M52 67 Q56 71 60 67 Q64 71 68 67" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* whiskers */}
      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.75">
        <path d="M30 60 L18 58 M30 65 L18 67" />
        <path d="M90 60 L102 58 M90 65 L102 67" />
      </g>

      {mood === "think" && (
        <g fill="#9aa3bd">
          <circle cx="100" cy="30" r="3" />
          <circle cx="107" cy="20" r="4.2" />
          <circle cx="112" cy="8" r="5.4" />
        </g>
      )}
      {mood === "sleep" && (
        <text x="92" y="22" fontSize="16" fontWeight="900" fill="#7d8bb5" fontFamily="system-ui">
          z<tspan fontSize="11" dy="-8">z</tspan>
        </text>
      )}
      {mood === "cheer" && (
        <g fill="#f0a818">
          <path d="M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
          <path d="M104 36 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
        </g>
      )}
    </svg>
  );
}

/** Pamuk with a speech bubble. */
export function PamukSays({ mood = "happy", size = 96, children, className }: { mood?: PamukMood; size?: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("flex items-end gap-3", className)}>
      <Pamuk mood={mood} size={size} />
      <div className="relative mb-6 rounded-2xl border-2 border-line bg-surface px-4 py-3 font-bold shadow-edge">
        <span aria-hidden className="absolute -start-2 bottom-4 h-4 w-4 rotate-45 border-b-2 border-s-2 border-line bg-surface rtl:-rotate-45" />
        {children}
      </div>
    </div>
  );
}
