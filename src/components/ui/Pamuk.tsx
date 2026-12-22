"use client";

import clsx from "clsx";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { meow, pamukTapSound, purr } from "@/lib/sfx";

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

/** How Pamuk moves when a mood starts (and when tapped). */
const ENTRANCE: Record<PamukMood, { y?: number[]; rotate?: number[]; scaleY?: number[]; scaleX?: number[] }> = {
  cheer: { y: [0, -22, 0, -9, 0], scaleY: [1, 1.06, 0.9, 1.03, 1], scaleX: [1, 0.96, 1.08, 0.98, 1] },
  happy: { y: [0, -6, 0], scaleY: [1, 1.03, 1] },
  wave: { y: [0, -8, 0], rotate: [0, -3, 0] },
  sad: { y: [0, 3, 0], scaleY: [1, 0.95, 1] },
  think: { rotate: [0, -3, 0] },
  sleep: {},
};

const HEART_COLORS = ["#e23d55", "#f06c8f", "#f0a818"];

export function Pamuk({
  mood = "happy",
  size = 120,
  className,
  title,
  sound,
  interactive = true,
}: {
  mood?: PamukMood;
  size?: number;
  className?: string;
  title?: string;
  /** Play Pamuk's voice when this mood appears. */
  sound?: boolean;
  /** Tap or click Pamuk for a meow; pet five times for a purr. */
  interactive?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const [tapMood, setTapMood] = useState<PamukMood | null>(null);
  const [jump, setJump] = useState(0);
  const [hearts, setHearts] = useState<{ k: number; x: number; c: string }[]>([]);
  const pets = useRef<number[]>([]);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown: PamukMood = tapMood ?? mood;
  const closedEyes = shown === "cheer" || shown === "sleep";

  // Pupils follow the pointer a little.
  const wrap = useRef<HTMLSpanElement>(null);
  const px = useSpring(0, { stiffness: 180, damping: 18 });
  const py = useSpring(0, { stiffness: 180, damping: 18 });
  useEffect(() => {
    if (reduce || closedEyes) {
      px.set(0);
      py.set(0);
      return;
    }
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = wrap.current?.getBoundingClientRect();
        if (!r || !r.width) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.42);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 220);
        px.set((dx / d) * 2.6 * k);
        py.set((dy / d) * 2.2 * k);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce, closedEyes, px, py]);

  // Pamuk's voice when the mood appears.
  useEffect(() => {
    if (!sound) return;
    if (mood === "cheer") {
      meow("happy", 0.15);
      purr(1.4, 0.75);
    } else if (mood === "sad") meow("sad", 0.25);
    else if (mood === "wave") meow("hello", 0.1);
    else if (mood === "think") meow("curious", 0.1);
  }, [mood, sound]);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  function onTap(e: React.PointerEvent) {
    if (!interactive) return;
    e.stopPropagation();
    const now = Date.now();
    pets.current = [...pets.current.filter((t) => now - t < 2500), now];
    const petted = pets.current.length >= 5;
    if (petted) {
      pets.current = [];
      purr(2);
    } else pamukTapSound();
    setJump((j) => j + 1);
    setTapMood("cheer");
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTapMood(null), petted ? 2000 : 900);
    const n = petted ? 6 : 1;
    const fresh = Array.from({ length: n }, (_, i) => ({ k: now + i, x: (Math.random() - 0.5) * size * 0.7, c: HEART_COLORS[(now + i) % HEART_COLORS.length] }));
    setHearts((h) => [...h.slice(-8), ...fresh]);
  }

  const loop = !reduce;
  const controls = useAnimationControls();
  useEffect(() => {
    if (reduce) return;
    void controls.start({ ...ENTRANCE[jump ? "cheer" : mood], transition: { duration: jump ? 0.6 : 0.7, ease: "easeOut" } });
  }, [mood, jump, reduce, controls]);

  return (
    <motion.span
      ref={wrap}
      className={clsx("relative block shrink-0 select-none", interactive && "cursor-pointer touch-manipulation", className)}
      style={{ width: size, height: (size * 124) / 120, originY: 1 }}
      animate={controls}
      onPointerDown={interactive ? onTap : undefined}
      data-pamuk={shown}
    >
    <svg
      viewBox="0 0 120 124"
      width={size}
      height={(size * 124) / 120}
      className="block overflow-visible"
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
      <g className={clsx("origin-[88px_104px]", loop && (shown === "cheer" || shown === "wave" ? "animate-[tail_1.2s_ease-in-out_infinite]" : shown === "sad" ? undefined : "animate-[tail_3.2s_ease-in-out_infinite]"))}>
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={FUR} strokeWidth="10" strokeLinecap="round" />
        <path d="M86 104 C108 102 112 80 100 70" fill="none" stroke={AUBURN} strokeWidth="10" strokeLinecap="round" strokeDasharray="7 6" />
      </g>

      <g className={clsx("origin-[60px_120px]", loop && (shown === "sleep" ? "animate-[breathe_3.6s_ease-in-out_infinite]" : "animate-[breathe_2.8s_ease-in-out_infinite]"))}>
      {/* body */}
      <ellipse cx="60" cy="96" rx="30" ry="24" fill={FUR} stroke={INK} strokeWidth="3" />
      <ellipse cx="60" cy="101" rx="16" ry="13" fill="#f6efe4" />

      {/* arms / paws */}
      {shown === "cheer" ? (
        <>
          <path d="M36 88 C26 78 24 66 28 58" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M36 88 C26 78 24 66 28 58" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
          <path d="M84 88 C94 78 96 66 92 58" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M84 88 C94 78 96 66 92 58" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
        </>
      ) : shown === "wave" ? (
        <>
          <g className="origin-[86px_90px] animate-[wave_1s_ease-in-out_infinite]">
            <path d="M84 90 C96 84 100 72 98 62" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
            <path d="M84 90 C96 84 100 72 98 62" fill="none" stroke={FUR} strokeWidth="6" strokeLinecap="round" />
          </g>
          <ellipse cx="46" cy="115" rx="9" ry="6" fill={FUR} stroke={INK} strokeWidth="3" />
        </>
      ) : shown === "think" ? (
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

      </g>

      <motion.g
        style={{ originX: "60px", originY: "80px" }}
        animate={!loop ? undefined : shown === "think" ? { rotate: [0, 7, 5, 7] } : shown === "sad" ? { rotate: [0, -5, 5, -3, 0], y: 2 } : shown === "sleep" ? { y: [1, 2.5, 1] } : { rotate: 0, y: 0 }}
        transition={shown === "think" ? { duration: 2.4, repeat: Infinity, repeatType: "mirror" } : shown === "sleep" ? { duration: 3.6, repeat: Infinity } : { duration: 0.6 }}
      >
      {/* ears */}
      <g transform={shown === "sad" ? "rotate(-14 38 34)" : undefined}>
        <g className={clsx("origin-[36px_38px]", loop && shown !== "sad" && shown !== "sleep" && "animate-[ear_5.3s_ease-in-out_infinite]")}>
        <path d="M30 40 L28 12 L52 28 Z" fill={AUBURN} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M33 34 L32 19 L45 28 Z" fill={PINK} />
        </g>
      </g>
      <g transform={shown === "sad" ? "rotate(14 82 34)" : undefined}>
        <g className={clsx("origin-[84px_38px]", loop && shown !== "sad" && shown !== "sleep" && "animate-[ear_7.1s_ease-in-out_1.7s_infinite]")}>
        <path d="M90 40 L92 12 L68 28 Z" fill={AUBURN} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M87 34 L88 19 L75 28 Z" fill={PINK} />
        </g>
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
        shown === "sleep" ? (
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
        <g className={loop && (shown === "happy" || shown === "wave" || shown === "think") ? "origin-[60px_52px] animate-blink" : undefined}>
          <ellipse cx="47" cy={shown === "think" ? 50 : 52} rx="7.5" ry={shown === "sad" ? 7 : 8.5} fill="#3da5e0" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="73" cy={shown === "think" ? 50 : 52} rx="7.5" ry={shown === "sad" ? 7 : 8.5} fill="#f2a22c" stroke={INK} strokeWidth="2.4" />
          <motion.g style={{ x: px, y: py }}>
          <ellipse cx={shown === "think" ? 49 : 47} cy={shown === "think" ? 48 : 53} rx="3.4" ry="4.8" fill="#1d1830" />
          <ellipse cx={shown === "think" ? 75 : 73} cy={shown === "think" ? 48 : 53} rx="3.4" ry="4.8" fill="#1d1830" />
          <circle cx={shown === "think" ? 47.5 : 45.5} cy={shown === "think" ? 46 : 50.5} r="1.7" fill="#fff" />
          <circle cx={shown === "think" ? 73.5 : 71.5} cy={shown === "think" ? 46 : 50.5} r="1.7" fill="#fff" />
          </motion.g>
          {shown === "sad" && (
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
      {shown === "sad" ? (
        <path d="M53 72 Q60 67 67 72" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      ) : shown === "cheer" ? (
        <path d="M52 67 Q60 80 68 67 Z" fill="#c2405a" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      ) : shown === "sleep" ? (
        <circle cx="60" cy="69" r="2.2" fill="none" stroke={INK} strokeWidth="2" />
      ) : (
        <path d="M52 67 Q56 71 60 67 Q64 71 68 67" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* whiskers */}
      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.75">
        <path d="M30 60 L18 58 M30 65 L18 67" />
        <path d="M90 60 L102 58 M90 65 L102 67" />
      </g>

      </motion.g>

      {shown === "think" && (
        <g fill="#9aa3bd" className={loop ? "animate-pulse" : undefined}>
          <circle cx="100" cy="30" r="3" />
          <circle cx="107" cy="20" r="4.2" />
          <circle cx="112" cy="8" r="5.4" />
        </g>
      )}
      {shown === "sleep" && (
        <motion.text
          x="92"
          y="22"
          fontSize="16"
          fontWeight="900"
          fill="#7d8bb5"
          fontFamily="system-ui"
          animate={loop ? { y: [4, -6], opacity: [0, 1, 0] } : undefined}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        >
          z<tspan fontSize="11" dy="-8">z</tspan>
        </motion.text>
      )}
      {shown === "cheer" && (
        <g fill="#f0a818" className={loop ? "origin-center animate-[twinkle_1.1s_ease-in-out_infinite] [transform-box:fill-box]" : undefined}>
          <path d="M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
          <path d="M104 36 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
        </g>
      )}
    </svg>
    <AnimatePresence>
      {hearts.map((h) => (
        <motion.span
          key={h.k}
          aria-hidden
          className="pointer-events-none absolute start-1/2 top-[18%] text-2xl drop-shadow-sm"
          style={{ color: h.c }}
          initial={{ opacity: 0, y: 0, x: h.x, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], y: -size * 0.55, scale: 1.1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          onAnimationComplete={() => setHearts((all) => all.filter((x) => x.k !== h.k))}
        >
          ♥
        </motion.span>
      ))}
    </AnimatePresence>
    </motion.span>
  );
}

/** Pamuk with a speech bubble. */
export function PamukSays({ mood = "happy", size = 96, children, className, sound }: { mood?: PamukMood; size?: number; children: React.ReactNode; className?: string; sound?: boolean }) {
  return (
    <div className={clsx("flex items-end gap-3", className)}>
      <Pamuk mood={mood} size={size} sound={sound} />
      <div className="relative mb-6 rounded-2xl border-2 border-line bg-surface px-4 py-3 font-bold shadow-edge">
        <span aria-hidden className="absolute -start-2 bottom-4 h-4 w-4 rotate-45 border-b-2 border-s-2 border-line bg-surface rtl:-rotate-45" />
        {children}
      </div>
    </div>
  );
}
