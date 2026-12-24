"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { useT } from "@/i18n";
import { lootCount, TREASURE_KINDS, TREASURE_NAMES, type Loot } from "@/lib/treasure";
import { TreasureIcon } from "./TreasureIcon";

/** The whole collection: one tile per treasure with its count. */
export function TreasureBag({ loot, className }: { loot: Loot; className?: string }) {
  const { t, num, loc } = useT();
  return (
    <div className={clsx("card p-5", className)}>
      <div className="mb-3 flex items-center gap-2">
        <TreasureIcon kind="simit" size={26} />
        <h2 className="h-display text-xl">{t("treasure.title")}</h2>
      </div>
      {lootCount(loot) === 0 && <p className="mb-3 text-sm text-muted">{t("treasure.empty")}</p>}
      <ul className="grid grid-cols-3 gap-2 min-[520px]:grid-cols-5 xl:grid-cols-9">
        {TREASURE_KINDS.map((k) => (
          <li key={k} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-line bg-surface-2 p-2 text-center" title={loc(TREASURE_NAMES[k].name)}>
            <TreasureIcon kind={k} size={34} className={clsx(!loot[k] && "opacity-40 grayscale")} />
            <span className="text-lg font-extrabold leading-none">{num(loot[k])}</span>
            <span lang="tr" className="text-[11px] font-semibold leading-tight text-muted">
              {TREASURE_NAMES[k].tr}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">{t("treasure.how")}</p>
    </div>
  );
}

/** Tiny row of icons with counts (map stops, bag totals). */
export function LootChips({ loot, size = 18, className }: { loot: Loot; size?: number; className?: string }) {
  const { num, loc } = useT();
  const kinds = TREASURE_KINDS.filter((k) => loot[k]);
  if (!kinds.length) return null;
  return (
    <span className={clsx("inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1", className)}>
      {kinds.map((k) => (
        <span key={k} className="inline-flex items-center gap-0.5 text-xs font-extrabold" title={loc(TREASURE_NAMES[k].name)}>
          <TreasureIcon kind={k} size={size} />
          <span>×{num(loot[k])}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * Results-screen box after a passed lesson or exam: what was found (popping in one by one),
 * or, on a replay that found nothing new, what this chest holds; then the whole bag so far.
 */
export function LootFound({ loot, stop, total }: { loot: Loot; stop?: Loot; total?: Loot }) {
  const { t, num } = useT();
  const fresh = lootCount(loot) > 0;
  const show = fresh ? loot : stop;
  if (!show || !lootCount(show)) return null;
  let i = 0;
  return (
    <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }} className="tile3d rounded-3xl border-2 border-gold/60 bg-gold-soft p-4 text-center [--edge:var(--gold-deep)]" data-testid="loot">
      <p className="text-xs font-extrabold uppercase tracking-wide text-gold-ink">{fresh ? t("treasure.found") : t("treasure.already")}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {TREASURE_KINDS.filter((k) => show[k]).map((k) => {
          const n = show[k];
          return (
            <span key={k} className={clsx("flex items-center gap-1", !fresh && "opacity-80")}>
              <span className="flex -space-x-3 rtl:space-x-reverse">
                {Array.from({ length: Math.min(n, 5) }, (_, j) => (
                  <motion.span key={j} initial={fresh ? { scale: 0, rotate: -40, y: -18 } : false} animate={{ scale: 1, rotate: 0, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.7 + 0.12 * i++ }}>
                    <TreasureIcon kind={k} size={36} className="drop-shadow" />
                  </motion.span>
                ))}
              </span>
              <span lang="tr" className="text-sm font-extrabold text-gold-ink">
                {fresh ? "+" : ""}
                {num(n)} {TREASURE_NAMES[k].tr}
              </span>
            </span>
          );
        })}
      </div>
      {!fresh && <p className="mt-2 text-xs text-gold-ink">{t("treasure.alreadyHint")}</p>}
      {total && lootCount(total) > 0 && (
        <div className="mt-3 border-t border-gold/40 pt-3 text-gold-ink">
          <p className="mb-1 text-[11px] font-extrabold uppercase tracking-wide">{t("treasure.yourBag")}</p>
          <LootChips loot={total} size={20} />
        </div>
      )}
    </motion.div>
  );
}
