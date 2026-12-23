"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Brain, Clock, Flame, GraduationCap, MessagesSquare, Target, Trophy, Wrench } from "lucide-react";
import Link from "next/link";
import { Scene } from "@/components/illustrations/Scenes";
import { AudioButton, Illustration, Pill, ProgressBar, ProgressRing, SectionTitle, Tr } from "@/components/ui/primitives";
import { VoiceNotice } from "@/components/ui/VoiceNotice";
import { ACHIEVEMENTS, CHALLENGES } from "@/content/achievements";
import { LESSONS, UNIT_BY_ID } from "@/content/curriculum";
import { SCENARIOS } from "@/content/scenarios";
import { useT } from "@/i18n";
import { formatDuration, weekKey } from "@/lib/dates";
import {
  dueCards,
  effectiveStreak,
  lessonUnlocked,
  lessonsCompleted,
  currentLevel,
  finalId,
  nextStep,
  overallProgress,
  todayXP,
  totalSeconds,
  weakTags,
  weeklyActivity,
  wordsLearned,
} from "@/lib/progress";
import { useStore, useUser } from "@/lib/store";
import { greetingPhrase } from "@/lib/sarman-voice";
import { Sarman } from "@/components/ui/Sarman";
import { TreasureBag } from "@/components/ui/TreasureBag";
import { takeShowTreasureBag, treasureOf } from "@/lib/treasure";
import { useEffect } from "react";

function WeekChart() {
  const user = useUser()!;
  const { t, locale, num } = useT();
  const data = weeklyActivity(user);
  const max = Math.max(user.profile.dailyGoal, ...data.map((d) => d.xp));
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar" : locale === "tr" ? "tr-TR" : "en-GB", { weekday: "short" });
  // Arabic has no short weekday names; use the conventional one-letter forms on narrow screens.
  const narrow = new Intl.DateTimeFormat("ar", { weekday: "narrow" });
  return (
    <div className="card p-5">
      <SectionTitle>{t("dashboard.weeklyActivity")}</SectionTitle>
      <div className="relative flex h-40 items-end gap-2" role="img" aria-label={data.map((d) => `${d.day}: ${d.xp} XP`).join(", ")}>
        <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-good/50" style={{ bottom: `${(user.profile.dailyGoal / max) * 100}%` }}>
          <span className="absolute -top-5 end-0 text-[10px] font-bold text-good">
            <Target size={10} className="inline" /> {num(user.profile.dailyGoal)}
          </span>
        </div>
        {data.map((d, i) => {
          const [y, m, dd] = d.day.split("-").map(Number);
          const isToday = i === data.length - 1;
          return (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-semibold tabular-nums text-muted">{d.xp ? num(d.xp) : ""}</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(d.xp ? 4 : 2, (d.xp / max) * 100)}%` }}
                transition={{ delay: i * 0.05, type: "spring", stiffness: 90, damping: 16 }}
                className={clsx("w-full max-w-10 rounded-t-lg", d.xp >= user.profile.dailyGoal ? "bg-good" : d.xp ? "bg-brand" : "bg-surface-2")}
              />
              <span className={clsx("max-w-full truncate text-xs", isToday ? "font-bold text-ink" : "text-muted")}>
                {locale === "ar" ? (
                  <>
                    <span className="sm:hidden">{narrow.format(new Date(y, m - 1, dd))}</span>
                    <span className="hidden sm:inline">{fmt.format(new Date(y, m - 1, dd))}</span>
                  </>
                ) : (
                  fmt.format(new Date(y, m - 1, dd))
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const user = useUser()!;
  const { t, loc, num, pct, locale } = useT();
  const claim = useStore((s) => s.claimChallenge);
  // Came from the simit button in the top bar: scroll to the treasure bag.
  useEffect(() => {
    if (!takeShowTreasureBag()) return;
    const t = setTimeout(() => document.getElementById("treasure")?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    return () => clearTimeout(t);
  }, []);
  // Same clock as Sarman's spoken greeting (morning / afternoon / evening / night).
  const greeting = greetingPhrase();
  const greetTr = greeting.tr.replace(/!$/, "");
  const greetMeaning = (locale === "ar" ? greeting.ar : greeting.en).replace(/[!！]$/, "");
  const step = nextStep(user);
  const progress = overallProgress(user);
  const level = currentLevel(user);
  const streak = effectiveStreak(user);
  const today = todayXP(user);
  const due = dueCards(user).length;
  const weak = weakTags(user)[0];
  const openMistakes = user.mistakes.length;
  const upcoming = LESSONS.filter((l) => !user.lessons[l.id]?.completed).slice(0, 4);
  const recent = ACHIEVEMENTS.filter((a) => user.achievements[a.id]).sort((a, b) => user.achievements[b.id] - user.achievements[a.id]).slice(0, 3);
  const scenario = SCENARIOS.find((s) => !user.scenarios[s.id]?.completed);
  const wk = weekKey();
  const noProgress = lessonsCompleted(user) === 0 && !user.tests["placement"];

  const recs: { href: string; icon: typeof Brain; title: string; body: string; tone: string }[] = [];
  if (due) recs.push({ href: "/review", icon: Brain, title: t("dashboard.dueCards", { n: num(due) }), body: t("dashboard.dueCardsBody"), tone: "bg-accent-soft text-accent" });
  if (weak?.topic) recs.push({ href: `/grammar/${weak.topic.id}`, icon: GraduationCap, title: t("dashboard.weakSpot", { topic: loc(weak.topic.title) }), body: t("dashboard.weakSpotBody", { pct: Math.round(weak.acc * 100) }), tone: "bg-gold-soft text-gold-ink" });
  if (openMistakes) recs.push({ href: "/practice?mode=mistakes", icon: Wrench, title: t("dashboard.mistakesRec", { n: num(openMistakes) }), body: t("dashboard.mistakesRecBody"), tone: "bg-bad-soft text-bad" });
  if (noProgress) recs.push({ href: "/exam/placement", icon: Target, title: t("dashboard.placementRec"), body: t("dashboard.placementRecBody"), tone: "bg-brand-soft text-brand" });
  if (scenario && lessonsCompleted(user) >= 3) recs.push({ href: `/real-life/${scenario.id}`, icon: MessagesSquare, title: t("dashboard.scenarioRec"), body: loc(scenario.title), tone: "bg-brand-soft text-brand" });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Sarman mood="wave" size={84} greet greetBubble={false} className="shrink-0 max-sm:-ms-1 max-sm:scale-90" />
        <div className="min-w-0">
        <h1 className="h-display flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[1.65rem] leading-tight sm:gap-x-3 sm:text-4xl">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <Tr>{greetTr}</Tr>
            {locale === "ar" ? "، " : ", "}
            <bdi>{user.profile.name}</bdi>!
          </span>
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
          <span className="inline-flex items-center gap-2 rounded-xl bg-surface-2 py-0.5 pe-2.5 ps-0.5 text-sm">
            <AudioButton text={greetTr} size="sm" />
            {locale !== "tr" && (
              <span>
                <Tr className="font-semibold">{greetTr}</Tr> = {greetMeaning}
              </span>
            )}
          </span>
          <span>{t("dashboard.subtitle")}</span>
        </div>
        </div>
      </div>
      <VoiceNotice />

      {/* Continue learning */}
      <div className="card overflow-hidden lg:grid lg:grid-cols-[1.2fr_1fr]">
        {step.kind === "lesson" ? (
          <Scene scene={UNIT_BY_ID[step.lesson.unit].scene} className="h-44 lg:h-full" />
        ) : step.kind === "checkpoint" ? (
          <Scene scene={step.unit.scene} className="h-44 lg:h-full" />
        ) : (
          <div className="pattern-iznik grid h-44 place-items-center bg-gold-soft lg:h-full">
            <span className="text-7xl">🎓</span>
          </div>
        )}
        <div className="flex flex-col justify-center gap-3 p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">{t("dashboard.continueLearning")}</p>
          {step.kind === "lesson" && (
            <>
              <h2 className="h-display text-2xl">
                {step.lesson.emoji} {loc(step.lesson.title)}
              </h2>
              <p className="text-muted">
                {loc(UNIT_BY_ID[step.lesson.unit].destination)} · {loc(step.lesson.subtitle)}
              </p>
              <Link href={`/lesson/${step.lesson.id}`} className="btn-primary mt-2 w-fit px-8">
                {t("common.start")} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            </>
          )}
          {step.kind === "checkpoint" && (
            <>
              <h2 className="h-display text-2xl">{t("dashboard.nextCheckpoint")}</h2>
              <p className="text-muted">{loc(step.unit.destination)}</p>
              <Link href={`/exam/${step.unit.checkpoint}`} className="btn-accent mt-2 w-fit px-8">
                {t("lesson.checkpointNow")}
              </Link>
            </>
          )}
          {step.kind === "final" && (
            <>
              <h2 className="h-display text-2xl">{t("dashboard.nextFinal", { level: step.level })}</h2>
              <Link href={`/exam/${finalId(step.level)}`} className="btn-accent mt-2 w-fit px-8">
                {t("tests.start")}
              </Link>
            </>
          )}
          {step.kind === "done" && <h2 className="h-display text-2xl">{t("dashboard.allDone", { level: step.level })}</h2>}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-4 p-4">
          <ProgressRing value={progress} size={60}>
            <span className="text-sm font-bold">{level}</span>
          </ProgressRing>
          <div>
            <p className="text-xs text-muted">{t("dashboard.overall", { level })}</p>
            <p className="text-xl font-bold">{pct(progress)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-4">
          <ProgressRing value={today / user.profile.dailyGoal} size={60} tone="good">
            <Target size={20} className="text-good" />
          </ProgressRing>
          <div>
            <p className="text-xs text-muted">{t("dashboard.dailyGoal")}</p>
            <p className="text-xl font-bold">
              {num(today)}/{num(user.profile.dailyGoal)}
            </p>
            {today >= user.profile.dailyGoal && <p className="text-xs font-semibold text-good">{t("dashboard.goalReached")}</p>}
          </div>
        </div>
        <div className="card flex items-center gap-4 p-4">
          <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-accent-soft">
            <Flame size={28} className={clsx("text-accent", streak && "fill-accent")} />
          </span>
          <div>
            <p className="text-xs text-muted">{t("dashboard.streak")}</p>
            <p className="text-xl font-bold">{t("dashboard.streakDays", { n: num(streak) })}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-4">
          <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-brand-soft">
            <Clock size={26} className="text-brand" />
          </span>
          <div>
            <p className="text-xs text-muted">{t("dashboard.studyTime")}</p>
            <p className="text-xl font-bold">{formatDuration(totalSeconds(user), locale)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <WeekChart />
          <div id="treasure" className="scroll-mt-28">
            <TreasureBag loot={treasureOf(user)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Link href="/vocabulary" className="card p-4 transition hover:shadow-lift">
              <BookOpen size={20} className="mb-2 text-brand" />
              <p className="text-2xl font-bold">{num(wordsLearned(user))}</p>
              <p className="text-xs text-muted">{t("dashboard.vocabLearned")}</p>
            </Link>
            <Link href="/learn" className="card p-4 transition hover:shadow-lift">
              <GraduationCap size={20} className="mb-2 text-brand" />
              <p className="text-2xl font-bold">
                {num(lessonsCompleted(user))}/{num(LESSONS.length)}
              </p>
              <p className="text-xs text-muted">{t("dashboard.lessonsDone")}</p>
            </Link>
            <Link href="/achievements" className="card p-4 transition hover:shadow-lift">
              <Trophy size={20} className="mb-2 text-gold-ink" />
              <p className="text-2xl font-bold">
                {num(Object.keys(user.achievements).length)}/{num(ACHIEVEMENTS.length)}
              </p>
              <p className="text-xs text-muted">{t("dashboard.achievements")}</p>
            </Link>
          </div>

          <div className="card p-5">
            <SectionTitle>{t("dashboard.weeklyChallenges")}</SectionTitle>
            <div className="space-y-4">
              {CHALLENGES.map((c) => {
                const v = c.value(user);
                const done = v >= c.target;
                const claimed = !!user.challengesClaimed[`${wk}:${c.id}`];
                return (
                  <div key={c.id} className="flex items-center gap-3">
                    <span className="text-2xl">{c.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex justify-between gap-2 text-sm">
                        <span className="font-semibold">{loc(c.title)}</span>
                        <span className="tabular-nums text-muted">
                          {num(Math.min(v, c.target))}/{num(c.target)}
                        </span>
                      </div>
                      <ProgressBar value={v / c.target} tone={done ? "good" : "brand"} label={loc(c.title)} />
                    </div>
                    {claimed ? (
                      <Pill tone="good">{t("dashboard.claimed")}</Pill>
                    ) : (
                      <button type="button" disabled={!done} onClick={() => claim(c.id)} className="btn-soft h-9 min-h-0 shrink-0 px-3 text-xs">
                        {t("dashboard.claim", { n: c.bonus })}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <div className="card p-5">
            <SectionTitle>{t("dashboard.recommended")}</SectionTitle>
            {recs.length ? (
              <div className="space-y-2">
                {recs.map((r) => (
                  <Link key={r.href} href={r.href} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-surface-2">
                    <span className={clsx("grid h-11 w-11 shrink-0 place-items-center rounded-xl", r.tone)}>
                      <r.icon size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{r.title}</span>
                      <span className="block truncate text-sm text-muted">{r.body}</span>
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">{t("dashboard.noRecs")}</p>
            )}
          </div>

          <div className="card p-5">
            <SectionTitle action={<Link href="/learn" className="-my-2 -me-2 inline-flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-brand hover:bg-brand-soft">{t("nav.learn")}</Link>}>{t("dashboard.upcoming")}</SectionTitle>
            <div className="space-y-2">
              {upcoming.map((l) => {
                const unlocked = lessonUnlocked(user, l);
                return (
                  <Link key={l.id} href={unlocked ? `/lesson/${l.id}` : "/learn"} className={clsx("flex items-center gap-3 rounded-xl p-2 transition hover:bg-surface-2", !unlocked && "text-muted [&_*]:!text-muted")}>
                    <Illustration emoji={l.emoji} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{loc(l.title)}</span>
                      <span className="block truncate text-xs text-muted">{loc(UNIT_BY_ID[l.unit].destination)}</span>
                    </span>
                    {!unlocked && <span className="text-xs">🔒</span>}
                  </Link>
                );
              })}
              {!upcoming.length && <p className="text-sm text-muted">{t("dashboard.allDone", { level })}</p>}
            </div>
          </div>

          {recent.length > 0 && (
            <div className="card p-5">
              <SectionTitle>{t("dashboard.recentAchievements")}</SectionTitle>
              <div className="space-y-2">
                {recent.map((a) => (
                  <div key={a.id} className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-soft text-xl">{a.emoji}</span>
                    <span className="font-semibold">{loc(a.title)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
