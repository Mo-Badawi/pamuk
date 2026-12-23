"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { ACHIEVEMENTS } from "@/content/achievements";
import { useT } from "@/i18n";
import { sarmanSay } from "@/lib/sarman-voice";
import { sfxShimmer } from "@/lib/sfx";
import { chime } from "@/lib/speech";
import { useStore } from "@/lib/store";

export function Toaster() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  const { t, loc } = useT();

  // Chime once per new celebratory toast.
  const latestId = toasts[toasts.length - 1]?.id;
  useEffect(() => {
    const latest = toasts[toasts.length - 1];
    if (!latest) return;
    // Each sound checks its own setting (effects / Sarman's voice).
    if (latest.kind === "achievement") {
      sfxShimmer();
      sarmanSay("achievement", { delay: 0.35 });
    } else if (latest.kind === "goal") chime("level");
  }, [latestId]);

  // Each toast expires on its own timer, so a burst of toasts clears together instead of one by one.
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const live = new Set(toasts.map((x) => x.id));
    for (const toast of toasts) if (!timers.current.has(toast.id)) timers.current.set(toast.id, setTimeout(() => dismiss(toast.id), 4200));
    for (const [id, tm] of timers.current) if (!live.has(id)) (clearTimeout(tm), timers.current.delete(id));
  }, [toasts, dismiss]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex flex-col items-center gap-2 px-4 lg:top-20 lg:items-end lg:px-6" aria-live="polite">
      <AnimatePresence>
        {toasts.slice(-3).map((toast) => {
          const a = toast.achievementId ? ACHIEVEMENTS.find((x) => x.id === toast.achievementId) : undefined;
          return (
            <motion.button
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              onClick={() => dismiss(toast.id)}
              className="tile3d pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-gold/50 bg-surface px-4 py-3 text-start [--edge:var(--gold-deep)]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-2xl">{toast.emoji ?? "✨"}</span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-wide text-gold-ink">
                  {toast.kind === "achievement" ? t("achievements.newBadge") : toast.kind === "goal" ? t("dashboard.dailyGoal") : toast.kind === "unlock" ? "🗺️" : "✨"}
                </span>
                <span className="block truncate font-semibold">{a ? loc(a.title) : toast.kind === "goal" ? t("celebrate.goal") : toast.title}</span>
                {a && <span className="block truncate text-xs text-muted">{loc(a.desc)}</span>}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
