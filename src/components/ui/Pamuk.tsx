"use client";

import clsx from "clsx";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { meow, pamukTapSound, purr } from "@/lib/sfx";

/**
 * Pamuk, the Turkish Academy mascot: a ginger tabby Istanbul cat in a red fez
 * with a black tassel and a patterned red scarf, carrying a little red book.
 */
export type PamukMood = "happy" | "cheer" | "wave" | "think" | "sad" | "sleep";

const INK = "#3d1f1c";
const ORANGE = "#f4a23c";
const ORANGE_D = "#e07c24";
const CREAM = "#fdebcf";
const PINK = "#f2a096";
const RED = "#cf3b33";
const RED_D = "#a32a25";
const PUPIL = "#2b1512";

/** A paw with pink toe beans. */
function Paw({ x, y, beans = false, rx = 6, ry = 5.5 }: { x: number; y: number; beans?: boolean; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={CREAM} stroke={INK} strokeWidth="2.4" />
      {beans && (
        <g fill={PINK}>
          <ellipse cx={x} cy={y + 1.6} rx="2.4" ry="2" />
          <circle cx={x - 3} cy={y - 2.2} r="1.15" />
          <circle cx={x} cy={y - 3.4} r="1.15" />
          <circle cx={x + 3} cy={y - 2.2} r="1.15" />
        </g>
      )}
    </g>
  );
}

/** An orange arm from the shoulder, drawn as an outlined stroke. */
function Arm({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d={d} fill="none" stroke={ORANGE} strokeWidth="6.4" strokeLinecap="round" />
    </>
  );
}

function Book() {
  return (
    <g strokeLinejoin="round">
      <path d="M65 92 L80 87.5 L82.5 105 L67.5 109.5 Z" fill={RED} stroke={INK} strokeWidth="2.3" />
      <path d="M66.2 93.6 L79.6 89.4 L80 92 L66.6 96.2 Z" fill={CREAM} stroke={INK} strokeWidth="1.3" />
      <path d="M65 92 L67.5 109.5" stroke={RED_D} strokeWidth="2.4" />
      <path d="M70 99 L78 96.6" stroke="#e8776d" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/**
 * Pamuk's head: ears, tabby face, eyes, mouth, whiskers and fez. Shared by the
 * animated mascot and the static logo.
 */
function Head({
  shown,
  clip,
  loop,
  pupils,
}: {
  shown: PamukMood;
  clip: string;
  loop: boolean;
  pupils?: { x: ReturnType<typeof useSpring>; y: ReturnType<typeof useSpring> };
}) {
  const closedEyes = shown === "cheer" || shown === "sleep";
  const look = shown === "think" ? { dx: 1.6, dy: -2 } : shown === "sad" ? { dx: 0, dy: 1.6 } : { dx: 0, dy: 0 };
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <ellipse cx="60" cy="50" rx="33" ry="28" />
        </clipPath>
      </defs>
      {/* ears */}
      <g transform={shown === "sad" ? "rotate(-16 36 36)" : undefined}>
        <g className={clsx("origin-[36px_36px]", loop && shown !== "sad" && shown !== "sleep" && "animate-[ear_5.3s_ease-in-out_infinite]")}>
          <path d="M31 39 Q25 24 27 9 Q41 13 52 25 Z" fill={ORANGE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M32.5 33 Q29.5 22 30.5 14.5 Q40 18 46 25 Z" fill={PINK} />
          <path d="M31 30 l5.5 -1.5 M31.5 35 l6 -0.5" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </g>
      <g transform={shown === "sad" ? "rotate(16 84 36)" : undefined}>
        <g className={clsx("origin-[84px_36px]", loop && shown !== "sad" && shown !== "sleep" && "animate-[ear_7.1s_ease-in-out_1.7s_infinite]")}>
          <path d="M89 39 Q95 24 93 9 Q79 13 68 25 Z" fill={ORANGE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M87.5 33 Q90.5 22 89.5 14.5 Q80 18 74 25 Z" fill={PINK} />
          <path d="M89 30 l-5.5 -1.5 M88.5 35 l-6 -0.5" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </g>

      {/* head with tabby markings and a cream muzzle */}
      <ellipse cx="60" cy="50" rx="33" ry="28" fill={ORANGE} />
      <g clipPath={`url(#${clip})`}>
        <path d="M14 58 Q28 60 37 63 Q42 55 50 47 Q56 40 60 37 Q64 40 70 47 Q78 55 83 63 Q92 60 106 58 V92 H14 Z" fill={CREAM} />
        <g stroke={ORANGE_D} strokeLinecap="round" fill="none">
          <path d="M51.5 23 Q52.5 29 54 34" strokeWidth="3.4" />
          <path d="M60 22 V35" strokeWidth="3.6" />
          <path d="M68.5 23 Q67.5 29 66 34" strokeWidth="3.4" />
          <path d="M26 48 L35 50.5 M26 54.5 L33.5 55.5" strokeWidth="3" />
          <path d="M94 48 L85 50.5 M94 54.5 L86.5 55.5" strokeWidth="3" />
          {shown !== "sad" && <path d="M40 40 Q45 37.5 50 40 M70 40 Q75 37.5 80 40" strokeWidth="2.6" />}
        </g>
      </g>
      <ellipse cx="60" cy="50" rx="33" ry="28" fill="none" stroke={INK} strokeWidth="3" />

      {/* eyes: big and round, with a cream ring */}
      {closedEyes ? (
        shown === "sleep" ? (
          <path d="M38 54 Q45 59.5 52 54 M68 54 Q75 59.5 82 54" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ) : (
          <path d="M38 56.5 Q45 46 52 56.5 M68 56.5 Q75 46 82 56.5" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
        )
      ) : (
        <g className={loop && (shown === "happy" || shown === "wave" || shown === "think") ? "origin-[60px_54px] animate-blink" : undefined}>
          <circle cx="45" cy="54" r="10.5" fill={CREAM} stroke={INK} strokeWidth="2.6" />
          <circle cx="75" cy="54" r="10.5" fill={CREAM} stroke={INK} strokeWidth="2.6" />
          <motion.g style={pupils ? { x: pupils.x, y: pupils.y } : undefined}>
            <g transform={`translate(${look.dx} ${look.dy})`}>
              <circle cx="45" cy="54" r="8.3" fill={PUPIL} />
              <circle cx="75" cy="54" r="8.3" fill={PUPIL} />
              <circle cx="48" cy="51" r="2.8" fill="#fff" />
              <circle cx="78" cy="51" r="2.8" fill="#fff" />
              <circle cx="42.8" cy="57" r="1" fill="#fff" opacity="0.8" />
              <circle cx="72.8" cy="57" r="1" fill="#fff" opacity="0.8" />
            </g>
          </motion.g>
          {shown === "sad" && <path d="M37 43 Q43 39.5 50.5 38.5 M83 43 Q77 39.5 69.5 38.5" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />}
        </g>
      )}

      {/* nose + mouth */}
      <path d="M56 61.5 Q60 59.8 64 61.5 Q62.4 65 60 66 Q57.6 65 56 61.5 Z" fill={PINK} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      {shown === "sad" ? (
        <path d="M54 72.5 Q60 67.5 66 72.5" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      ) : shown === "cheer" ? (
        <g strokeLinejoin="round">
          <path d="M52 68 Q60 81 68 68 Q60 70.5 52 68 Z" fill="#b83a4b" stroke={INK} strokeWidth="2.4" />
          <path d="M55.5 73.5 Q60 71 64.5 73.5 Q60 78.5 55.5 73.5 Z" fill="#f08a96" />
        </g>
      ) : shown === "sleep" ? (
        <path d="M57 69.5 Q60 71.5 63 69.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M51 68.5 Q55.5 73.5 60 68.5 Q64.5 73.5 69 68.5" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* whiskers */}
      <g stroke={INK} strokeWidth="1.8" strokeLinecap="round">
        <path d="M29 60 L12 58 M29 65 L13.5 68.5" />
        <path d="M91 60 L108 58 M91 65 L106.5 68.5" />
      </g>

      {/* the fez, with a swinging tassel */}
      <g transform="rotate(-3 60 24)">
        <path d="M45.5 25 L49 6 Q60 3 71 6 L74.5 25 Q60 29.5 45.5 25 Z" fill={RED} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M66.5 5.4 Q69 5.6 71 6 L74.5 25 Q71.5 26.2 68.5 26.8 Z" fill={RED_D} opacity="0.55" />
        <path d="M51.5 9.5 L49.5 21.5" stroke="#ec7466" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
        <path d="M49 6 Q60 9.6 71 6" fill="none" stroke={INK} strokeWidth="1.6" />
        <g className={clsx("origin-[60px_5px]", loop && "animate-[tassel_2.6s_ease-in-out_infinite]")}>
          <path d="M60 5 Q70 0.5 75.5 6.5 Q78.5 10.5 78.5 16" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M76.5 15.5 L80.5 15.5 L83 26 L74 26 Z" fill={INK} />
          <path d="M76 26 L75.5 29 M78.5 26 L78.5 29.5 M81 26 L81.5 29" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
}

/** The app logo: Pamuk's head in his fez. */
export function PamukHead({ className }: { className?: string }) {
  const clip = `pamuk-logo-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="8 0 104 82" className={className} aria-hidden>
      <Head shown="happy" clip={clip} loop={false} />
    </svg>
  );
}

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
  still = false,
}: {
  mood?: PamukMood;
  size?: number;
  className?: string;
  title?: string;
  /** Play Pamuk's voice when this mood appears. */
  sound?: boolean;
  /** Tap or click Pamuk for a meow; pet five times for a purr. */
  interactive?: boolean;
  /** No animation at all (logos, icons). */
  still?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  // Decided after mount, so server and client render the same markup.
  const prefersReduced = useReducedMotion();
  const [reduce, setReduce] = useState(still);
  useEffect(() => setReduce(!!prefersReduced || still), [prefersReduced, still]);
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
      {/* tail: ginger stripes and a cream tip */}
      <g className={clsx("origin-[86px_106px]", loop && (shown === "cheer" || shown === "wave" ? "animate-[tail_1.2s_ease-in-out_infinite]" : shown === "sad" ? undefined : "animate-[tail_3.2s_ease-in-out_infinite]"))}>
        <path d="M82 108 C99 109 107.5 100 106.5 89 C106 83.5 104.5 80 101.5 76.5" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
        <path d="M82 108 C99 109 107.5 100 106.5 89 C106 83.5 104.5 80 101.5 76.5" fill="none" stroke={ORANGE} strokeWidth="8" strokeLinecap="round" />
        <path d="M82 108 C99 109 107.5 100 106.5 89" fill="none" stroke={ORANGE_D} strokeWidth="8" strokeDasharray="3.5 7" strokeDashoffset="-6" />
        <path d="M106 85 C105.5 81.5 104 79 101.5 76.5" fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
      </g>

      <g className={clsx("origin-[60px_120px]", loop && (shown === "sleep" ? "animate-[breathe_3.6s_ease-in-out_infinite]" : "animate-[breathe_2.8s_ease-in-out_infinite]"))}>
        {/* body, cream belly and feet */}
        <ellipse cx="60" cy="98" rx="27" ry="21" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <ellipse cx="60" cy="102" rx="15.5" ry="14" fill={CREAM} />
        <path d="M35.5 96 L41 95.5 M35.5 102.5 L40.5 102.5 M84.5 96 L79 95.5 M84.5 102.5 L79.5 102.5" stroke={ORANGE_D} strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="47" cy="116" rx="9.5" ry="6" fill={CREAM} stroke={INK} strokeWidth="3" />
        <ellipse cx="73" cy="116" rx="9.5" ry="6" fill={CREAM} stroke={INK} strokeWidth="3" />
        <path d="M45 118.5 V115.5 M49 118.5 V115.5 M71 118.5 V115.5 M75 118.5 V115.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />

        {/* patterned red scarf */}
        <g strokeLinejoin="round">
          <path d="M38 80 L34.5 95 L41.5 94.5 L44.5 82.5 Z" fill={RED} stroke={INK} strokeWidth="2.2" />
          <path d="M35.6 95 L35 98.8 M38.2 94.8 L38.2 98.8 M40.8 94.6 L41.4 98.4" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M36 75 Q60 88 84 75 L85 81.5 Q60 95 35 81.5 Z" fill={RED} stroke={INK} strokeWidth="2.2" />
          <path d="M44 83.5 Q60 91.5 77 83 L63 100.5 Z" fill={RED} stroke={INK} strokeWidth="2.2" />
          <g fill="none" stroke="#f08a80" strokeWidth="1.1" opacity="0.75">
            <path d="M54 89 l2.2 -2.2 2.2 2.2 -2.2 2.2 Z" />
            <path d="M63 88.5 l2.2 -2.2 2.2 2.2 -2.2 2.2 Z" />
            <path d="M58.5 94 l2 -2 2 2 -2 2 Z" />
            <path d="M42 81.5 l2 -2 2 2 -2 2 Z M76 81 l2 -2 2 2 -2 2 Z" />
          </g>
        </g>
      </g>

      {/* arms (and the little red book) for each mood */}
      {shown === "cheer" ? (
        <>
          <Arm d="M40 88 C29 85 21 77 19 68" />
          <Paw x={18} y={65} beans />
          <Arm d="M80 88 C91 85 99 77 101 68" />
          <Paw x={102} y={65} beans />
        </>
      ) : (
        <>
          {shown === "wave" ? (
            <g className={clsx("origin-[40px_90px]", loop && "animate-[wave_1s_ease-in-out_infinite]")}>
              <Arm d="M40 90 C31 88 24 83 20 76" />
              <Paw x={18.5} y={72.5} beans rx={6.5} ry={7} />
            </g>
          ) : shown === "think" ? (
            <>
              <Arm d="M40 91 C40 85.5 43.5 81.5 48.5 80" />
              <Paw x={50} y={79} />
            </>
          ) : (
            <>
              <Arm d="M40 89 C37 94 38 99.5 42 103.5" />
              <Paw x={43} y={104.5} rx={5.5} ry={4.8} />
            </>
          )}
          <Arm d="M84.5 88.5 C86 94 84.5 99 80.5 102" />
          <Book />
          <Paw x={80} y={102.5} rx={5.4} ry={4.6} />
        </>
      )}

      <motion.g
        style={{ originX: "60px", originY: "80px" }}
        animate={!loop ? undefined : shown === "think" ? { rotate: [0, 7, 5, 7] } : shown === "sad" ? { rotate: [0, -5, 5, -3, 0], y: 2 } : shown === "sleep" ? { y: [1, 2.5, 1] } : { rotate: 0, y: 0 }}
        transition={shown === "think" ? { duration: 2.4, repeat: Infinity, repeatType: "mirror" } : shown === "sleep" ? { duration: 3.6, repeat: Infinity } : { duration: 0.6 }}
      >
        <Head shown={shown} clip={`head-${id}`} loop={loop} pupils={{ x: px, y: py }} />
      </motion.g>

      {shown === "think" && (
        <g fill="#9aa3bd" className={loop ? "animate-pulse" : undefined}>
          <circle cx="101" cy="34" r="3" />
          <circle cx="107" cy="24" r="4.2" />
          <circle cx="112" cy="12" r="5.4" />
        </g>
      )}
      {shown === "sleep" && (
        <motion.text
          x="98"
          y="34"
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
          <path d="M8 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
          <path d="M108 34 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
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
