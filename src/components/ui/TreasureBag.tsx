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

/** "Treasure found!" strip on the results screens, items popping in one by one. */
export function LootFound({ loot }: { loot: Loot }) {
  const { t, num } = useT();
  if (!lootCount(loot)) return null;
  let i = 0;
  return (
    <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }} className="tile3d rounded-3xl border-2 border-gold/60 bg-gold-soft p-4 text-center [--edge:var(--gold-deep)]">
      <p className="text-xs font-extrabold uppercase tracking-wide text-gold-ink">{t("treasure.found")}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {TREASURE_KINDS.filter((k) => loot[k]).map((k) => {
          const n = loot[k];
          return (
            <span key={k} className="flex items-center gap-1">
              <span className="flex -space-x-3 rtl:space-x-reverse">
                {Array.from({ length: Math.min(n, 5) }, (_, j) => (
                  <motion.span key={j} initial={{ scale: 0, rotate: -40, y: -18 }} animate={{ scale: 1, rotate: 0, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.7 + 0.12 * i++ }}>
                    <TreasureIcon kind={k} size={36} className="drop-shadow" />
                  </motion.span>
                ))}
              </span>
              <span lang="tr" className="text-sm font-extrabold text-gold-ink">
                +{num(n)} {TREASURE_NAMES[k].tr}
              </span>
            </span>
          );
        })}
      </div>
    </motion.div>
  );
}
