"use client";

import clsx from "clsx";
import { AnimatePresence, type MotionValue, motion, useAnimationControls, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "@/i18n";
import { greetingPhrase, type Phrase, sarmanSay, sarmanSpeak } from "@/lib/sarman-voice";
import { SARMAN_BODY, SARMAN_PAW, SARMAN_PAW_BOX, SARMAN_TAIL, SARMAN_WRIST } from "./sarman-art";

/**
 * Sarman, the mascot of the Sarman app: a ginger tabby Istanbul cat in a red fez
 * with a black tassel and a patterned red scarf, carrying a little red book.
 *
 * Drawn from the original artwork (two layers: body and a wagging tail) with
 * live eyes painted on top, so he can look around, blink and close his eyes.
 */
export type SarmanMood = "happy" | "cheer" | "wave" | "think" | "sad" | "sleep";

// The artwork's coordinate space.
const VW = 1390;
const VH = 1732;
const ASPECT = VW / VH;

// Eye geometry, measured on the artwork.
const EYES = [
  { cx: 432, cy: 745, pupil: [450.6, 748.2], shine: [473.5, 713.3] },
  { cx: 916, cy: 745, pupil: [894.1, 748.3], shine: [871.4, 713.4] },
] as const;
const EYE_R = 101; // inside the dark ring
const PUPIL_R = 74;
const CREAM = "#fdf3e5";
const PUPIL = "#451e1e";
const LID = "#f2a238"; // the fur around the eyes
const INK = "#451e1e";

/** How Sarman moves when a mood starts (and when tapped). */
const ENTRANCE: Record<SarmanMood, { y?: number[]; rotate?: number[]; scaleY?: number[]; scaleX?: number[] }> = {
  cheer: { y: [0, -22, 0, -9, 0], scaleY: [1, 1.06, 0.9, 1.03, 1], scaleX: [1, 0.96, 1.08, 0.98, 1] },
  happy: { y: [0, -6, 0], scaleY: [1, 1.03, 1] },
  wave: { y: [0, -8, 0], rotate: [0, -3, 0] },
  sad: { y: [0, 3, 0], scaleY: [1, 0.95, 1] },
  think: { rotate: [0, -3, 0] },
  sleep: {},
};

const HEART_COLORS = ["#e23d55", "#f06c8f", "#f0a818"];

/** One eye: open (follows the pointer, blinks), happily closed, or asleep. */
function Eye({ i, shown, clip, loop, px, py }: { i: 0 | 1; shown: SarmanMood; clip: string; loop: boolean; px: MotionValue<number>; py: MotionValue<number> }) {
  const e = EYES[i];
  const look = shown === "think" ? { dx: i === 0 ? 8 : 18, dy: -22 } : shown === "sad" ? { dx: 0, dy: 16 } : { dx: 0, dy: 0 };
  if (shown === "cheer" || shown === "sleep") {
    const d =
      shown === "cheer"
        ? `M${e.cx - 72} ${e.cy + 26} Q${e.cx} ${e.cy - 74} ${e.cx + 72} ${e.cy + 26}`
        : `M${e.cx - 74} ${e.cy - 8} Q${e.cx} ${e.cy + 60} ${e.cx + 74} ${e.cy - 8}`;
    return (
      <g>
        <circle cx={e.cx} cy={e.cy} r={EYE_R + 30} fill={`url(#${clip}-lid)`} />
        <path d={d} fill="none" stroke={INK} strokeWidth="30" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g clipPath={`url(#${clip}-${i})`}>
      <circle cx={e.cx} cy={e.cy} r={EYE_R + 4} fill={CREAM} />
      <motion.g style={{ x: px, y: py }}>
        <g transform={`translate(${look.dx} ${look.dy})`}>
          <g className={clsx(loop && shown !== "sad" && "animate-blink")} style={{ transformOrigin: `${e.pupil[0]}px ${e.pupil[1]}px` }}>
            <circle cx={e.pupil[0]} cy={e.pupil[1]} r={PUPIL_R} fill={PUPIL} />
            <circle cx={e.shine[0]} cy={e.shine[1]} r="21" fill="#fff" />
            <circle cx={e.pupil[0] + (i === 0 ? -28 : 28)} cy={e.pupil[1] + 32} r="9" fill="#fff" opacity="0.75" />
          </g>
        </g>
      </motion.g>
    </g>
  );
}

export function Sarman({
  mood = "happy",
  size = 120,
  className,
  title,
  sound,
  interactive = true,
  still = false,
  greet = false,
  showBubble = true,
  greetBubble = true,
}: {
  mood?: SarmanMood;
  /** Roughly the height in px (the artwork is a little taller than wide). */
  size?: number;
  className?: string;
  title?: string;
  /** Sarman says something (in Turkish) when this mood appears. */
  sound?: boolean;
  /** Say the time-of-day greeting ("Günaydın!") once per visit. */
  greet?: boolean;
  /** Show what Sarman says in a speech bubble above him. */
  showBubble?: boolean;
  /** Show the greeting in the bubble too (off where the page already shows it). */
  greetBubble?: boolean;
  /** Tap or click Sarman to hear him talk; pet him five times for hearts. */
  interactive?: boolean;
  /** No animation at all (logos, icons). */
  still?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  // Decided after mount, so server and client render the same markup.
  const prefersReduced = useReducedMotion();
  const [reduce, setReduce] = useState(still);
  useEffect(() => setReduce(!!prefersReduced || still), [prefersReduced, still]);
  const [tapMood, setTapMood] = useState<SarmanMood | null>(null);
  const [jump, setJump] = useState(0);
  const [hearts, setHearts] = useState<{ k: number; x: number; c: string }[]>([]);
  const pets = useRef<number[]>([]);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown: SarmanMood = tapMood ?? mood;
  const closedEyes = shown === "cheer" || shown === "sleep";
  const height = Math.round(size * 1.03);
  const width = Math.round(height * ASPECT);

  // Pupils follow the pointer a little.
  const wrap = useRef<HTMLSpanElement>(null);
  const px = useSpring(0, { stiffness: 180, damping: 18 });
  const py = useSpring(0, { stiffness: 180, damping: 18 });
  const pxArt = useTransform(px, (v) => v * 9);
  const pyArt = useTransform(py, (v) => v * 9);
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
        const dy = e.clientY - (r.top + r.height * 0.43);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 220);
        px.set((dx / d) * 2.4 * k);
        py.set((dy / d) * 2.2 * k);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduce, closedEyes, px, py]);

  // What Sarman is saying: shown in a bubble and spoken in Turkish.
  const { locale } = useT();
  const [bubble, setBubble] = useState<{ p: Phrase; k: number } | null>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function show(p: Phrase, ms = 2400) {
    setBubble({ p, k: Date.now() });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setBubble(null), ms);
  }

  useEffect(() => {
    if (!sound) return;
    const kind = mood === "cheer" ? "pass" : mood === "sad" ? "wrong" : mood === "wave" ? "hello" : mood === "think" ? "retry" : null;
    if (kind) show(sarmanSay(kind, { delay: 0.2 }));
  }, [mood, sound]);

  useEffect(() => {
    if (!greet) return;
    try {
      if (sessionStorage.getItem("sarman-greeted")) return;
      sessionStorage.setItem("sarman-greeted", "1");
    } catch {
      /* private mode: greet anyway */
    }
    const p = greetingPhrase();
    const t = setTimeout(() => {
      if (greetBubble) show(p, 3600);
      setJump((j) => j + 1);
      sarmanSpeak(p);
    }, 500);
    return () => clearTimeout(t);
  }, [greet]);

  useEffect(
    () => () => {
      clearTimeout(tapTimer.current);
      clearTimeout(bubbleTimer.current);
    },
    [],
  );

  function onTap(e: React.MouseEvent) {
    if (!interactive) return;
    e.stopPropagation();
    const now = Date.now();
    pets.current = [...pets.current.filter((t) => now - t < 2500), now];
    const petted = pets.current.length >= 5;
    if (petted) pets.current = [];
    show(sarmanSay(petted ? "pet" : "hello"));
    setJump((j) => j + 1);
    setTapMood("cheer");
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTapMood(null), petted ? 2000 : 900);
    const n = petted ? 6 : 1;
    const fresh = Array.from({ length: n }, (_, i) => ({ k: now + i, x: (Math.random() - 0.5) * width * 0.7, c: HEART_COLORS[(now + i) % HEART_COLORS.length] }));
    setHearts((h) => [...h.slice(-8), ...fresh]);
  }

  const loop = !reduce;
  const controls = useAnimationControls();
  useEffect(() => {
    if (reduce) return;
    void controls.start({ ...ENTRANCE[jump ? "cheer" : mood], transition: { duration: jump ? 0.6 : 0.7, ease: "easeOut" } });
  }, [mood, jump, reduce, controls]);

  // Whole-body idle motion for each mood.
  const sway = !loop
    ? undefined
    : shown === "wave"
      ? { animate: { rotate: [-1.5, 1.5] }, transition: { duration: 0.9, repeat: Infinity, repeatType: "mirror" as const, ease: "easeInOut" as const } }
      : shown === "think"
        ? { animate: { rotate: [0, 4, 3, 4] }, transition: { duration: 2.4, repeat: Infinity, repeatType: "mirror" as const } }
        : shown === "sad"
          ? { animate: { rotate: [0, -2, 2, -1, 0], y: 18 }, transition: { duration: 0.8 } }
          : { animate: { rotate: 0, y: 0 }, transition: { duration: 0.5 } };

  return (
    <motion.span
      ref={wrap}
      className={clsx("relative block shrink-0 select-none", interactive && "cursor-pointer touch-manipulation", className)}
      style={{ width, height, originY: 1 }}
      animate={controls}
      // A full tap (finger lifted): iPhones only allow sound from that, not from touch-down.
      onClick={interactive ? onTap : undefined}
      data-sarman={shown}
    >
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        width={width}
        height={height}
        className="block overflow-visible"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        aria-label={title}
      >
        <defs>
          {EYES.map((e, i) => (
            <clipPath key={i} id={`${id}-eye-${i}`}>
              <circle cx={e.cx} cy={e.cy} r={EYE_R} />
            </clipPath>
          ))}
          {/* eyelid: solid fur colour that fades out at the rim, hiding the eye ring */}
          <radialGradient id={`${id}-eye-lid`}>
            <stop offset="0.9" stopColor={LID} />
            <stop offset="0.97" stopColor={LID} stopOpacity="0.85" />
            <stop offset="1" stopColor={LID} stopOpacity="0" />
          </radialGradient>
        </defs>
        <motion.g style={{ originX: "50%", originY: "100%" }} {...sway}>
          <g className={clsx("origin-[695px_1732px]", loop && (shown === "sleep" ? "animate-[breathe_3.6s_ease-in-out_infinite]" : "animate-[breathe_2.8s_ease-in-out_infinite]"))}>
            {/* the tail wags from its base */}
            <g className={clsx("origin-[1165px_1570px]", loop && (shown === "cheer" || shown === "wave" ? "animate-[tailArt_1.1s_ease-in-out_infinite]" : shown === "sad" ? undefined : "animate-[tailArt_3.2s_ease-in-out_infinite]"))}>
              <image href={SARMAN_TAIL} width={VW} height={VH} />
            </g>
            <image href={SARMAN_BODY} width={VW} height={VH} />
            {/* the paw waves from the wrist: all the time when waving, now and then when happy */}
            <g
              style={{ transformOrigin: `${SARMAN_WRIST.x}px ${SARMAN_WRIST.y}px` }}
              className={clsx(
                loop &&
                  (shown === "wave"
                    ? "animate-[pawWave_0.9s_ease-in-out_infinite]"
                    : shown === "cheer"
                      ? "animate-[pawWave_0.5s_ease-in-out_infinite]"
                      : shown === "happy"
                        ? "animate-[pawHi_4.5s_ease-in-out_infinite]"
                        : undefined),
              )}
            >
              <image href={SARMAN_PAW} x={SARMAN_PAW_BOX.x} y={SARMAN_PAW_BOX.y} width={SARMAN_PAW_BOX.w} height={SARMAN_PAW_BOX.h} preserveAspectRatio="none" />
            </g>
            <Eye i={0} shown={shown} clip={`${id}-eye`} loop={loop} px={pxArt} py={pyArt} />
            <Eye i={1} shown={shown} clip={`${id}-eye`} loop={loop} px={pxArt} py={pyArt} />
            {shown === "sad" && (
              <path d="M330 600 Q400 560 480 575 M1018 600 Q948 560 868 575" fill="none" stroke={INK} strokeWidth="26" strokeLinecap="round" />
            )}
          </g>
        </motion.g>

        {shown === "think" && (
          <g fill="#9aa3bd" className={loop ? "animate-pulse" : undefined}>
            <circle cx="1210" cy="300" r="34" />
            <circle cx="1290" cy="180" r="48" />
            <circle cx="1350" cy="40" r="62" />
          </g>
        )}
        {shown === "sleep" && (
          <motion.text
            x="1120"
            y="330"
            fontSize="190"
            fontWeight="900"
            fill="#7d8bb5"
            fontFamily="system-ui"
            animate={loop ? { y: [40, -60], opacity: [0, 1, 0] } : undefined}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
          >
            z<tspan fontSize="130" dy="-95">z</tspan>
          </motion.text>
        )}
        {shown === "cheer" && (
          <g fill="#f0a818" className={loop ? "origin-center animate-[twinkle_1.1s_ease-in-out_infinite] [transform-box:fill-box]" : undefined}>
            <path d="M60 330 l36 84 84 36 -84 36 -36 84 -36 -84 -84 -36 84 -36 z" />
            <path d="M1300 420 l24 60 60 24 -60 24 -24 60 -24 -60 -60 -24 60 -24 z" />
          </g>
        )}
      </svg>
      <span className="pointer-events-none absolute bottom-[92%] start-[8%] z-20">
        <AnimatePresence mode="wait">
          {bubble && showBubble && (
            <motion.span
              key={bubble.k}
              role="status"
              className="relative block w-max min-w-[5.5rem] max-w-[14rem] rounded-2xl border-2 border-line bg-surface px-3 py-1.5 text-center leading-tight shadow-edge"
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
            >
              <span lang="tr" dir="ltr" className="block font-extrabold text-brand">
                {bubble.p.tr}
              </span>
              {locale !== "tr" && <span className="block text-xs font-semibold text-muted">{locale === "ar" ? bubble.p.ar : bubble.p.en}</span>}
              <span aria-hidden className="absolute -bottom-[7px] h-3 w-3 rotate-45 border-b-2 border-e-2 border-line bg-surface" style={{ insetInlineStart: Math.max(10, width * 0.42 - 6) }} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={h.k}
            aria-hidden
            className="pointer-events-none absolute start-1/2 top-[18%] text-2xl drop-shadow-sm"
            style={{ color: h.c }}
            initial={{ opacity: 0, y: 0, x: h.x, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0], y: -height * 0.5, scale: 1.1 }}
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

/** Sarman with a speech bubble. */
export function SarmanSays({ mood = "happy", size = 96, children, className, sound }: { mood?: SarmanMood; size?: number; children: React.ReactNode; className?: string; sound?: boolean }) {
  return (
    <div className={clsx("flex items-end gap-3", className)}>
      <Sarman mood={mood} size={size} sound={sound} showBubble={false} />
      <div className="relative mb-6 rounded-2xl border-2 border-line bg-surface px-4 py-3 font-bold shadow-edge">
        <span aria-hidden className="absolute -start-2 bottom-4 h-4 w-4 rotate-45 border-b-2 border-s-2 border-line bg-surface rtl:-rotate-45" />
        {children}
      </div>
    </div>
  );
}
