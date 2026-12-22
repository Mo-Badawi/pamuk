"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

// İznik glazes + gold: turquoise, tulip red, cobalt, saffron, emerald, pink
const COLORS = ["#19a2ad", "#d6323e", "#2452c4", "#f0a818", "#1f9a5a", "#d64882"];

/** A one-off burst of tulip petals and tile chips, falling from the top. */
export function Confetti({ count = 46 }: { count?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * 100,
        drift: (Math.random() - 0.5) * 160,
        delay: Math.random() * 0.35,
        dur: 1.8 + Math.random() * 1.4,
        rot: (Math.random() - 0.5) * 720,
        size: 7 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        petal: i % 3 === 0,
      })),
    [count],
  );
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block"
          style={{ left: `${b.x}%`, width: b.size, height: b.petal ? b.size * 1.4 : b.size * 0.6, background: b.color, borderRadius: b.petal ? "50% 50% 50% 50% / 70% 70% 30% 30%" : 2 }}
          initial={{ y: -30, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: "105vh", x: b.drift, rotate: b.rot, opacity: [1, 1, 0.9, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: [0.2, 0.6, 0.4, 1] }}
        />
      ))}
    </div>
  );
}
