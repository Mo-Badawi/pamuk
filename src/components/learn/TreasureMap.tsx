"use client";

import clsx from "clsx";
import { useLayoutEffect, useRef, useState } from "react";
import { CITY_MAPS, CityDrawing, type CityMap } from "./CityArt";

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
export function TreasureMap({ children, className, scene, city }: { children: React.ReactNode; className?: string; scene: string; city: string }) {
  const cm = CITY_MAPS[scene] ?? CITY_MAPS.istanbul;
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
      <MapArt cm={cm} city={city} />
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

const SEA: Record<string, string> = {
  bottom: "M0 100 V87 C10 82 20 90 33 85 C47 80 58 89 72 84 C84 80 92 86 100 82 V100 Z",
  end: "M100 0 H90 C84 10 93 22 87 34 C81 46 91 58 85 70 C80 82 89 91 87 100 H100 Z",
  start: "M0 0 H10 C16 10 7 22 13 34 C19 46 9 58 15 70 C20 82 11 91 13 100 H0 Z",
  lake: "M0 100 V80 C8 72 24 74 30 84 C35 92 28 100 20 100 Z",
};

/** The city's map: sea or river, contour lines, its landmarks, a name banner, compass and X. */
function MapArt({ cm, city }: { cm: CityMap; city: string }) {
  const ink = "rgb(var(--map-ink))";
  const seaEnd = cm.sea === "end";
  const slot = "absolute w-[4.6rem] opacity-50 sm:w-28 md:w-32";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 text-[rgb(var(--map-ink))]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full rtl:-scale-x-100">
        {/* contour lines of the land */}
        <g fill="none" stroke={ink} strokeOpacity="0.16" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
          {[
            [18, 30, 12, 9],
            [82, 62, 12, 8],
          ].map(([cx, cy, rx, ry]) => [1, 0.66, 0.33].map((k) => <ellipse key={`${cx}${k}`} cx={cx} cy={cy} rx={rx * k} ry={ry * k} vectorEffect="non-scaling-stroke" />))}
        </g>
        {cm.river && <path d="M0 38 C18 46 26 30 46 42 C64 53 76 44 100 58" fill="none" stroke="rgb(var(--map-sea))" strokeOpacity="0.28" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        {cm.sea && (
          <>
            <path d={SEA[cm.sea]} fill="rgb(var(--map-sea))" fillOpacity="0.2" />
            <path d={SEA[cm.sea].replace(/ [VH]100 Z$| H0 Z$| H100 Z$/, "")} fill="none" stroke="rgb(var(--map-sea))" strokeOpacity="0.55" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {cm.snow && <div className="map-snow absolute inset-0" />}

      {/* city name on a ribbon */}
      <div className="absolute start-4 top-4 max-w-[38%] sm:start-6 sm:top-5">
        <span className="map-ribbon inline-block truncate rounded-md px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--map-paper))] sm:text-sm">📍 {city}</span>
      </div>

      {/* compass rose */}
      <svg viewBox="0 0 60 60" className={clsx("absolute top-4 h-12 w-12 opacity-50 sm:h-16 sm:w-16", seaEnd ? "end-[12%]" : "end-4 sm:end-6")}>
        <circle cx="30" cy="30" r="22" fill="none" stroke={ink} strokeWidth="1.2" />
        <circle cx="30" cy="30" r="17" fill="none" stroke={ink} strokeWidth="0.8" strokeDasharray="1.5 2.5" />
        <path d="M30 4 L34 30 L30 56 L26 30 Z" fill={ink} opacity="0.75" />
        <path d="M4 30 L30 26 L56 30 L30 34 Z" fill={ink} opacity="0.45" />
        <path d="M30 4 L34 30 L26 30 Z" fill="rgb(var(--accent))" opacity="0.9" />
      </svg>

      {/* the city's landmarks */}
      <CityDrawing name={cm.art[0]} className={clsx(slot, "start-2 top-[15%] sm:start-6", cm.sea === "start" && "start-[9%] sm:start-[10%]")} />
      <CityDrawing name={cm.art[1]} className={clsx(slot, "end-2 top-[33%] sm:end-6", seaEnd && "end-[9%] sm:end-[10%]")} />
      <CityDrawing name={cm.art[2]} className={clsx(slot, "start-2 top-[54%] sm:start-6", cm.sea === "start" && "start-[9%] sm:start-[10%]")} />
      <CityDrawing name={cm.art[3]} className={clsx(slot, "end-2 top-[70%] hidden sm:block sm:end-6", seaEnd && "sm:end-[10%]")} />

      {/* the X */}
      <svg viewBox="0 0 20 20" className={clsx("absolute end-10 w-6 opacity-60 sm:end-16", cm.sea === "bottom" ? "bottom-[16%]" : "bottom-10")}>
        <path d="M3 3 L17 17 M17 3 L3 17" stroke="rgb(var(--accent))" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
