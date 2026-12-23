"use client";

import clsx from "clsx";
import { useLayoutEffect, useRef, useState } from "react";

type Pt = [number, number];

/** Smooth trail through the points: each hop leaves and arrives vertically. */
function trail(pts: Pt[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const k = (y1 - y0) * 0.55;
    d += ` C${x0.toFixed(1)} ${(y0 + k).toFixed(1)} ${x1.toFixed(1)} ${(y1 - k).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

/**
 * Parchment treasure map behind a unit's stops. Children mark each stop's chest with
 * data-stop="completed|current|unlocked|locked"; the dotted route is drawn through them,
 * gold up to the furthest stop reached.
 */
export function TreasureMap({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState({ all: "", done: "", w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const calc = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
        const pts: Pt[] = stops.map((n) => {
          const b = n.getBoundingClientRect();
          return [b.left + b.width / 2 - r.left, b.top + b.height * 0.55 - r.top];
        });
        let reached = -1;
        stops.forEach((n, i) => {
          if (n.dataset.stop !== "locked") reached = i;
        });
        setPaths({ all: trail(pts), done: reached > 0 ? trail(pts.slice(0, reached + 1)) : "", w: r.width, h: r.height });
      });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    el.querySelectorAll("[data-stop]").forEach((n) => ro.observe(n));
    const t = setTimeout(calc, 600); // after the stops' entrance animation
    return () => {
      ro.disconnect();
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  });

  return (
    <div ref={ref} className={clsx("map-paper relative overflow-hidden rounded-[2rem] px-3 pb-8 pt-10", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-2.5 rounded-[1.6rem] border-2 border-dashed border-[rgb(var(--map-ink)/0.22)]" />
      <MapArt />
      {paths.w > 0 && (
        <svg aria-hidden className="pointer-events-none absolute inset-0" width={paths.w} height={paths.h}>
          <path d={paths.all} fill="none" stroke="rgb(var(--map-ink))" strokeOpacity="0.1" strokeWidth="16" strokeLinecap="round" />
          <path d={paths.all} fill="none" stroke="rgb(var(--map-ink))" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 13" />
          {paths.done && <path d={paths.done} fill="none" stroke="rgb(var(--gold))" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 13" />}
        </svg>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Map drawings in the margins: compass rose, hills, palms, waves, a little ship. */
function MapArt() {
  const ink = "rgb(var(--map-ink))";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 text-[rgb(var(--map-ink))]">
      {/* compass rose */}
      <svg viewBox="0 0 60 60" className="absolute end-5 top-5 h-14 w-14 opacity-45 sm:h-20 sm:w-20">
        <circle cx="30" cy="30" r="22" fill="none" stroke={ink} strokeWidth="1.2" />
        <circle cx="30" cy="30" r="17" fill="none" stroke={ink} strokeWidth="0.8" strokeDasharray="1.5 2.5" />
        <path d="M30 4 L34 30 L30 56 L26 30 Z" fill={ink} opacity="0.75" />
        <path d="M4 30 L30 26 L56 30 L30 34 Z" fill={ink} opacity="0.45" />
        <path d="M30 4 L34 30 L26 30 Z" fill="rgb(var(--accent))" opacity="0.9" />
        <text x="30" y="3" textAnchor="middle" fontSize="7" fontWeight="800" fill={ink}>
          K
        </text>
      </svg>
      {/* hills */}
      <svg viewBox="0 0 90 40" className="absolute start-3 top-[22%] w-20 opacity-40 sm:start-8 sm:w-28">
        <path d="M2 38 L24 8 L36 24 L50 4 L74 38" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M24 8 L20 18 M50 4 L46 16 M50 4 L56 14" stroke={ink} strokeWidth="1.2" />
        <path d="M60 38 L74 20 L88 38" fill="none" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {/* palms / cypress trees */}
      <svg viewBox="0 0 60 50" className="absolute end-3 top-[48%] w-16 opacity-40 sm:end-8 sm:w-24">
        <path d="M14 48 C14 34 16 22 14 10 M14 10 C8 8 3 11 1 15 M14 10 C20 7 26 9 29 13 M14 10 C10 5 10 1 13 0 M14 10 C18 5 22 3 25 4" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M42 48 C36 38 38 20 42 8 C46 20 48 38 42 48 Z" fill="none" stroke={ink} strokeWidth="1.4" />
        <path d="M4 48 H56" stroke={ink} strokeWidth="1.2" />
      </svg>
      {/* waves and a ship */}
      <svg viewBox="0 0 120 50" className="absolute bottom-6 start-3 w-24 opacity-40 sm:start-8 sm:w-32">
        <path d="M2 40 q8 -6 16 0 t16 0 t16 0 M10 48 q8 -6 16 0 t16 0" fill="none" stroke="rgb(var(--map-sea))" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M66 34 H104 L98 42 H72 Z" fill="none" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M85 34 V8 M85 10 L100 28 H85 M85 12 L72 28 H85" fill="none" stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M60 46 q8 -6 16 0 t16 0 t16 0" fill="none" stroke="rgb(var(--map-sea))" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {/* a sea monster's coil, top start, small */}
      <svg viewBox="0 0 60 24" className="absolute start-6 top-6 hidden w-16 opacity-35 sm:block">
        <path d="M2 18 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0" fill="none" stroke="rgb(var(--map-sea))" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {/* wide screens: a mosque on the shore, a Cappadocia balloon, a tulip */}
      <svg viewBox="0 0 110 60" className="absolute bottom-[30%] start-6 hidden w-36 opacity-40 md:block">
        <path d="M30 56 V40 Q55 14 80 40 V56 Z M44 40 Q55 30 66 40 M55 22 V16 M53 16 h4" fill="none" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 56 V18 L18 10 L20 18 V56 M90 56 V18 L92 10 L94 18 V56 M14 30 h8 M88 30 h8" fill="none" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M4 56 H106" stroke={ink} strokeWidth="1.2" />
      </svg>
      <svg viewBox="0 0 40 56" className="absolute end-10 top-[24%] hidden w-12 opacity-45 md:block">
        <path d="M20 2 C8 2 2 11 2 20 C2 30 12 36 15 42 H25 C28 36 38 30 38 20 C38 11 32 2 20 2 Z" fill="none" stroke={ink} strokeWidth="1.6" />
        <path d="M20 2 C14 10 14 32 15 42 M20 2 C26 10 26 32 25 42" fill="none" stroke="rgb(var(--accent))" strokeWidth="1.2" opacity="0.8" />
        <path d="M15 42 L16 47 M25 42 L24 47" stroke={ink} strokeWidth="1.2" />
        <rect x="15" y="47" width="10" height="7" rx="1.5" fill="none" stroke={ink} strokeWidth="1.4" />
      </svg>
      <svg viewBox="0 0 30 44" className="absolute end-14 top-[72%] hidden w-9 opacity-45 md:block">
        <path d="M15 42 V20 M15 30 C10 26 6 27 4 30 M15 34 C20 30 24 31 26 34" fill="none" stroke="rgb(var(--good))" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15 21 C8 21 6 13 7 5 L11 9 L15 3 L19 9 L23 5 C24 13 22 21 15 21 Z" fill="none" stroke="rgb(var(--accent))" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {/* the X near the end of the route */}
      <svg viewBox="0 0 20 20" className="absolute bottom-10 end-10 w-6 opacity-55 sm:end-16">
        <path d="M3 3 L17 17 M17 3 L3 17" stroke="rgb(var(--accent))" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
