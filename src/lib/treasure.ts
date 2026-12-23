/**
 * Treasure: Turkish treats and keepsakes found in the chests on the map.
 * Worked out from progress (nothing extra is saved), so it is the same on
 * every device and grows when a lesson is replayed with a better score.
 *
 * - lesson: simit by accuracy (1–3), plus a glass of çay for a perfect lesson
 * - every 3 perfect lessons: a Turkish tea set (çaydanlık and glasses)
 * - checkpoint passed: 2 çay + a piece of lokum + 3 simit; with 90 %+ also a lokum box
 * - level final passed: Turkish coffee, a tray of baklava, a nazar bead + 5 simit; with 90 %+ also a Turkish carpet
 */
import { L } from "@/content/builders";
import { LESSONS, UNITS } from "@/content/curriculum";
import type { L10n } from "@/content/types";
import type { UserData } from "./model";
import { finalId, LEVELS } from "./progress";

export const TREASURE_KINDS = ["simit", "cay", "lokum", "kahve", "baklava", "nazar", "caySeti", "lokumKutusu", "hali"] as const;
export type TreasureKind = (typeof TREASURE_KINDS)[number];
export type Loot = Record<TreasureKind, number>;

export const TREASURE_NAMES: Record<TreasureKind, { tr: string; name: L10n }> = {
  simit: { tr: "simit", name: L("sesame bread ring", "خبز السميط", "susamlı simit") },
  cay: { tr: "çay", name: L("glass of tea", "كأس شاي", "ince belli bardakta çay") },
  lokum: { tr: "lokum", name: L("Turkish delight", "حلقوم", "lokum") },
  kahve: { tr: "Türk kahvesi", name: L("Turkish coffee", "قهوة تركية", "Türk kahvesi") },
  baklava: { tr: "baklava", name: L("tray of baklava", "صينية بقلاوة", "tepsi baklava") },
  nazar: { tr: "nazar boncuğu", name: L("evil-eye bead", "خرزة العين", "nazar boncuğu") },
  caySeti: { tr: "çay takımı", name: L("Turkish tea set", "طقم شاي تركي", "çaydanlık ve bardaklarıyla çay takımı") },
  lokumKutusu: { tr: "lokum kutusu", name: L("box of Turkish delight", "علبة حلقوم", "bir kutu lokum") },
  hali: { tr: "Türk halısı", name: L("Turkish carpet", "سجادة تركية", "el dokuması Türk halısı") },
};

export const emptyLoot = (): Loot => ({ simit: 0, cay: 0, lokum: 0, kahve: 0, baklava: 0, nazar: 0, caySeti: 0, lokumKutusu: 0, hali: 0 });

export function lessonLoot(best: number, perfect?: boolean): Loot {
  const l = emptyLoot();
  l.simit = best >= 0.9 ? 3 : best >= 0.7 ? 2 : 1;
  if (perfect) l.cay = 1;
  return l;
}
export const checkpointLoot = (best = 0): Loot => ({ ...emptyLoot(), simit: 3, cay: 2, lokum: 1, lokumKutusu: best >= 0.9 ? 1 : 0 });
export const finalLoot = (best = 0): Loot => ({ ...emptyLoot(), simit: 5, kahve: 1, baklava: 1, nazar: 1, hali: best >= 0.9 ? 1 : 0 });
/** Perfect lessons needed for one tea set. */
export const PERFECTS_PER_SET = 3;

const CHECKPOINTS = new Set(UNITS.map((u) => u.checkpoint));
const FINALS = new Set(LEVELS.map(finalId));

function add(a: Loot, b: Loot) {
  for (const k of TREASURE_KINDS) a[k] += b[k];
}

/** Loot from one stop on the map (lesson id, checkpoint id or final id); empty if not done. */
export function stopLoot(d: UserData, id: string): Loot {
  const lp = d.lessons[id];
  if (lp?.completed) return lessonLoot(lp.best, lp.perfect);
  if (d.tests[id]?.passed) {
    if (CHECKPOINTS.has(id)) return checkpointLoot(d.tests[id].best);
    if (FINALS.has(id)) return finalLoot(d.tests[id].best);
  }
  return emptyLoot();
}

/** Everything found so far. */
export function treasureOf(d: UserData): Loot {
  const total = emptyLoot();
  for (const l of LESSONS) if (d.lessons[l.id]?.completed) add(total, stopLoot(d, l.id));
  for (const id of [...CHECKPOINTS, ...FINALS]) if (d.tests[id]?.passed) add(total, stopLoot(d, id));
  const perfects = LESSONS.filter((l) => d.lessons[l.id]?.completed && d.lessons[l.id]?.perfect).length;
  total.caySeti = Math.floor(perfects / PERFECTS_PER_SET);
  return total;
}

/** What changed between two snapshots (only gains). */
export function lootGained(before: Loot, after: Loot): Loot {
  const g = emptyLoot();
  for (const k of TREASURE_KINDS) g[k] = Math.max(0, after[k] - before[k]);
  return g;
}
export const lootCount = (l: Loot) => TREASURE_KINDS.reduce((n, k) => n + l[k], 0);

/* Chests to open with an animation the next time the map is shown (this device). */
const FRESH = "sarman-fresh-chests";
export function markFreshChest(id: string) {
  try {
    const s = new Set<string>(JSON.parse(localStorage.getItem(FRESH) || "[]"));
    s.add(id);
    localStorage.setItem(FRESH, JSON.stringify([...s]));
  } catch {}
}
export function freshChests(): Set<string> {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(FRESH) || "[]"));
  } catch {
    return new Set();
  }
}
export function chestOpened(id: string) {
  try {
    const s = freshChests();
    s.delete(id);
    localStorage.setItem(FRESH, JSON.stringify([...s]));
  } catch {}
}

/* "Show me my treasure": the simit button opens the dashboard scrolled to the bag.
   (No "#treasure" in the link: the single-file site already uses the # for its pages.) */
const SHOW_BAG = "sarman-show-bag";
export function showTreasureBag() {
  try {
    sessionStorage.setItem(SHOW_BAG, "1");
  } catch {}
  // Already on the dashboard: no new page will pick the flag up, so scroll once the link has done its thing.
  setTimeout(() => {
    const el = document.getElementById("treasure");
    if (el && takeShowTreasureBag()) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 300);
}
export function takeShowTreasureBag(): boolean {
  try {
    const v = sessionStorage.getItem(SHOW_BAG) === "1";
    sessionStorage.removeItem(SHOW_BAG);
    return v;
  } catch {
    return false;
  }
}
