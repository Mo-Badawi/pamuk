"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { Castle, Check, Lock, Star } from "lucide-react";
import Link from "next/link";
import { Scene } from "@/components/illustrations/Scenes";
import { TreasureChest } from "@/components/learn/TreasureChest";
import { TreasureMap } from "@/components/learn/TreasureMap";
import { LootChips } from "@/components/ui/TreasureBag";
import { chestOpened, freshChests, stopLoot, type Loot } from "@/lib/treasure";
import { useState } from "react";
import { Sarman } from "@/components/ui/Sarman";
import { PageHeader, Pill, ProgressBar } from "@/components/ui/primitives";
import { LESSON_BY_ID, LESSONS, LEVEL_INFO, ROADMAP, UNITS } from "@/content/curriculum";
import { useT } from "@/i18n";
import { checkpointPassed, checkpointUnlocked, finalId, finalUnlocked, LEVELS, lessonState, levelComplete, levelProgress, levelUnits, levelUnlocked, nextStep, unitCredited, unitProgress, unitUnlocked } from "@/lib/progress";
import { useUser } from "@/lib/store";

/** Horizontal offsets for the winding trail (px). */
const WIND = [0, 46, 70, 46, 0, -46, -70, -46];

/** Unit colours, cycling through İznik glazes: turquoise, tulip red, cobalt, saffron, emerald, pink. */
const UNIT_TONES = [
  { fill: "bg-brand", glow: "var(--brand)", edge: "var(--brand-ink)", text: "text-white dark:text-[rgb(var(--bg))]" },
  { fill: "bg-accent", glow: "var(--accent)", edge: "var(--accent-ink)", text: "text-white dark:text-[rgb(var(--bg))]" },
  { fill: "bg-cobalt", glow: "var(--cobalt)", edge: "var(--cobalt-ink)", text: "text-white dark:text-[rgb(var(--bg))]" },
  { fill: "bg-gold", glow: "var(--gold)", edge: "var(--gold-deep)", text: "text-[rgb(60_38_0)]" },
  { fill: "bg-good", glow: "var(--good)", edge: "var(--good-ink)", text: "text-white dark:text-[rgb(var(--bg))]" },
  { fill: "bg-pink", glow: "var(--pink)", edge: "var(--pink-ink)", text: "text-white dark:text-[rgb(var(--bg))]" },
] as const;
type Tone = (typeof UNIT_TONES)[number];

function Node({
  href,
  state,
  emoji,
  title,
  sub,
  offset,
  big,
  tone,
  startLabel,
  sarmanSide,
  royal,
  opening,
  loot,
  onOpened,
}: {
  href?: string;
  state: "completed" | "current" | "unlocked" | "locked";
  emoji: React.ReactNode;
  title: string;
  sub?: React.ReactNode;
  offset: number;
  big?: boolean;
  tone: Tone;
  startLabel?: string;
  sarmanSide?: "start" | "end";
  royal?: boolean;
  opening?: boolean;
  loot?: Loot;
  onOpened?: () => void;
}) {
  const { t } = useT();
  const chest = (
    <span data-stop={state} className="block">
      <TreasureChest
        state={state}
        big={big}
        royal={royal}
        glow={`rgb(${tone.glow})`}
        badge={state === "locked" ? <Lock size={big ? 20 : 17} strokeWidth={2.6} className="text-white" /> : emoji}
        doneBadge={<Check size={big ? 24 : 20} strokeWidth={3.5} className="text-white" />}
        opening={opening}
        loot={loot}
        onOpened={onOpened}
      />
    </span>
  );
  const body = (
    <span className="flex flex-col items-center gap-2 text-center">
      {state === "current" && startLabel && (
        <span className="relative mb-1 animate-bob rounded-xl border-2 border-line bg-surface px-3 py-1.5 text-sm font-extrabold uppercase tracking-wide text-brand shadow-edge motion-reduce:animate-none">
          {startLabel}
          <span aria-hidden className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-e-2 border-line bg-surface" />
        </span>
      )}
      {chest}
      {state === "completed" && loot && (
        <span className="rounded-full bg-[rgb(var(--map-paper)/0.9)] px-2 py-0.5 text-[rgb(var(--ink))] shadow-[0_0_0_1.5px_rgb(var(--map-ink)/0.25)]" aria-label={t("treasure.earnedHere")}>
          <LootChips loot={loot} size={16} />
        </span>
      )}
      <span className={clsx("max-w-44 rounded-lg bg-[rgb(var(--map-paper)/0.85)] px-2 py-0.5 text-sm font-extrabold leading-tight", state === "locked" && "text-muted")}>{title}</span>
      {sub}
    </span>
  );
  return (
    <div className="relative flex justify-center">
      <motion.div style={{ x: offset }} initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
        {href && state !== "locked" ? (
          <Link href={href} className="block rounded-3xl p-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30">
            {body}
          </Link>
        ) : (
          <div aria-disabled className="cursor-not-allowed p-1">
            {body}
          </div>
        )}
      </motion.div>
      {sarmanSide && (
        <div aria-hidden className={clsx("absolute top-1/2 hidden -translate-y-1/2 sm:block", sarmanSide === "end" ? "start-[calc(50%+5.5rem)]" : "end-[calc(50%+5.5rem)]")} style={{ transform: `translate(${offset}px, -50%)` }}>
          <Sarman mood="wave" size={92} />
        </div>
      )}
    </div>
  );
}

export default function LearnPage() {
  const user = useUser()!;
  const { t, loc, pct, dir } = useT();
  const step = nextStep(user);
  const flip = dir === "rtl" ? -1 : 1;
  // chests finished since the map was last shown open with an animation (one at a time, first first)
  const [fresh] = useState(() => freshChests());
  const firstFresh = [...LESSONS.map((l) => l.id), ...UNITS.flatMap((u) => [u.checkpoint]), ...LEVELS.map(finalId)].find((id) => fresh.has(id));
  const chest = (id: string, done: boolean) =>
    !done ? {} : id === firstFresh ? { opening: true, loot: stopLoot(user, id), onOpened: () => fresh.forEach((f) => chestOpened(f)) } : { loot: stopLoot(user, id) };

  return (
    <div>
      <PageHeader title={t("learn.title")} subtitle={t("learn.subtitle")} emoji="🗺️" />
      <div className="space-y-10">
        {LEVELS.map((level) => {
          const info = LEVEL_INFO[level]!;
          const lvOpen = levelUnlocked(user, level);
          const fid = finalId(level);
          const finalState = user.tests[fid]?.passed ? "completed" : finalUnlocked(user, level) ? "current" : "locked";
          const prevLevel = LEVELS[LEVELS.indexOf(level) - 1];
          return (
            <div key={level} className="space-y-10">
              <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand">{t("learn.levelLabel", { level })}</p>
                  <h2 className="h-display text-3xl">
                    {level} · {loc(info.title)}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{loc(info.summary)}</p>
                </div>
                <div className="flex min-w-40 items-center gap-3">
                  <ProgressBar value={levelProgress(user, level)} tone={levelComplete(user, level) ? "good" : "brand"} label={`${level} · ${loc(info.title)}`} />
                  <span className="text-xs font-semibold text-muted">{pct(levelProgress(user, level))}</span>
                </div>
                {!lvOpen && prevLevel && <p className="w-full rounded-xl bg-surface-2 p-3 text-sm text-muted">🔒 {t("learn.levelLocked", { level: prevLevel })}</p>}
              </header>
            {levelUnits(level).map((u) => {
              const open = unitUnlocked(user, u);
              const credited = unitCredited(user, u);
              const ui = UNITS.indexOf(u);
              const prev = UNITS[ui - 1];
              const tone = UNIT_TONES[ui % UNIT_TONES.length];
              const cpState = checkpointPassed(user, u) ? "completed" : checkpointUnlocked(user, u) ? (step.kind === "checkpoint" && step.unit.id === u.id ? "current" : "unlocked") : "locked";
              return (
                <section key={u.id} aria-labelledby={`unit-${u.id}`}>
                  <div className={clsx("tile3d relative flex items-stretch overflow-hidden rounded-3xl", open ? tone.fill : "bg-surface-2 [--edge:var(--line-strong)]")} style={open ? ({ "--edge": tone.edge } as React.CSSProperties) : undefined}>
                    <div className={clsx("min-w-0 flex-1 p-5", open ? tone.text : "text-muted")}>
                      <p className="text-xs font-extrabold uppercase tracking-wider opacity-90">
                        {u.level} · {t("learn.unit", { n: ui + 1 })} · {t("learn.lessonsCount", { n: u.lessons.length })}
                      </p>
                      <h2 id={`unit-${u.id}`} className="h-display mt-0.5 text-3xl">
                        {loc(u.destination)}
                      </h2>
                      <p className="font-bold opacity-90">{loc(u.title)}</p>
                      <div className="mt-3 flex max-w-xs items-center gap-2">
                        <div className="h-3 flex-1 overflow-hidden rounded-full bg-black/20" role="progressbar" aria-label={loc(u.title)} aria-valuenow={Math.round(unitProgress(user, u) * 100)} aria-valuemin={0} aria-valuemax={100}>
                          <div className="bar-shine h-full rounded-full bg-white/90 dark:bg-[rgb(var(--bg)/0.75)]" style={{ width: `${Math.round(unitProgress(user, u) * 100)}%` }} />
                        </div>
                        <span className="text-xs font-extrabold">{pct(unitProgress(user, u))}</span>
                      </div>
                    </div>
                    <div className="relative hidden w-48 shrink-0 sm:block">
                      <Scene scene={u.scene} className="absolute inset-0 h-full" locked={!open} />
                    </div>
                    {!open && (
                      <span className="absolute end-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
                        <Lock size={12} /> {t("common.locked")}
                      </span>
                    )}
                  </div>
                  <div className="px-1 pt-4">
                    <p className="text-sm text-muted">{loc(u.description)}</p>
                    {credited && (
                      <p className="mt-3">
                        <Pill tone="gold">⭐ {t("learn.credited")}</Pill>
                      </p>
                    )}
                    {!open && prev && prev.level === u.level && <p className="mt-3 rounded-2xl border-2 border-line bg-surface-2 p-3 text-sm font-semibold text-muted">🔒 {t("learn.unlockHint", { name: loc(prev.destination) })}</p>}

                    <TreasureMap className="mt-6" scene={u.scene} city={loc(u.destination)}>
                    <div className="relative mx-auto flex max-w-md flex-col gap-7">
                      {u.lessons.map((id, i) => {
                        const l = LESSON_BY_ID[id];
                        const st = lessonState(user, l);
                        const best = user.lessons[id]?.best;
                        const off = WIND[i % WIND.length] * flip;
                        return (
                          <Node
                            key={id}
                            href={`/lesson/${id}`}
                            state={st}
                            emoji={l.emoji}
                            title={loc(l.title)}
                            tone={tone}
                            startLabel={t("learn.start")}
                            sarmanSide={st === "current" ? (off * flip > 0 ? "start" : "end") : undefined}
                            offset={off}
                            {...chest(id, st === "completed")}
                            sub={
                              st === "completed" && best !== undefined ? (
                                <Pill tone="good">{t("learn.best", { pct: Math.round(best * 100) })}</Pill>
                              ) : st === "current" ? (
                                <Pill tone="brand">{t("common.current")}</Pill>
                              ) : null
                            }
                          />
                        );
                      })}
                      <Node
                        href={`/exam/${u.checkpoint}`}
                        state={cpState}
                        emoji={<Castle size={24} strokeWidth={2.4} className="text-[rgb(110_62_0)]" />}
                        title={t("learn.checkpoint")}
                        offset={0}
                        tone={tone}
                        startLabel={t("learn.start")}
                        sarmanSide={cpState === "current" ? "end" : undefined}
                        big
                        royal
                        {...chest(u.checkpoint, cpState === "completed")}
                        sub={
                          cpState === "locked" ? (
                            <span className="text-xs text-muted">{t("learn.checkpointHint")}</span>
                          ) : user.tests[u.checkpoint] ? (
                            <Pill tone={user.tests[u.checkpoint].passed ? "good" : "accent"}>{t("learn.best", { pct: Math.round(user.tests[u.checkpoint].best * 100) })}</Pill>
                          ) : null
                        }
                      />
                    </div>
                    </TreasureMap>
                  </div>
                </section>
              );
            })}

              <section className="card p-6 text-center">
                <Node
                  href={`/exam/${fid}`}
                  state={finalState}
                  emoji="🎓"
                  title={t("learn.finalExamLevel", { level })}
                  offset={0}
                  tone={UNIT_TONES[3]}
                  startLabel={t("learn.start")}
                  big
                  royal
                  {...chest(fid, finalState === "completed")}
                  sub={finalState === "locked" ? <span className="text-xs text-muted">{t("learn.finalHint")}</span> : user.tests[fid] ? <Pill tone={user.tests[fid].passed ? "good" : "accent"}>{t("learn.best", { pct: Math.round(user.tests[fid].best * 100) })}</Pill> : null}
                />
              </section>
            </div>
          );
        })}

        {ROADMAP.length > 0 && (
        <section>
          <h2 className="h-display text-2xl">{t("learn.roadmapTitle")}</h2>
          <p className="mb-4 mt-1 text-sm text-muted">{t("learn.roadmapNote")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROADMAP.map((r) => (
              <div key={r.level} className="card border-dashed p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-2xl font-extrabold text-muted">{r.level}</span>
                  <Pill>
                    <Star size={11} /> {t("learn.inDevelopment")}
                  </Pill>
                </div>
                <p className="font-bold">{loc(r.title)}</p>
                <p className="mb-2 text-sm text-muted">📍 {loc(r.destinations)}</p>
                <ul className="list-disc space-y-1 ps-5 text-sm text-muted">
                  {r.topics.map((tp, i) => (
                    <li key={i}>{loc(tp)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        )}
      </div>
    </div>
  );
}
