"use client";

import { motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { FullScreenLoader, useAuthGuard } from "@/components/layout/AppShell";
import { Player, type PlayerResult } from "@/components/lesson/Player";
import { AnswerReview, ResultStats } from "@/components/lesson/Results";
import { Confetti } from "@/components/ui/Confetti";
import { Sarman } from "@/components/ui/Sarman";
import { LESSON_BY_ID, LESSONS, UNIT_BY_ID, UNITS } from "@/content/curriculum";
import { useT } from "@/i18n";
import { checkpointUnlocked, lessonUnlocked, LEVELS, levelUnlocked, unitUnlocked } from "@/lib/progress";
import { useStore, useUser } from "@/lib/store";
import { LootFound } from "@/components/ui/TreasureBag";
import { lootGained, markFreshChest, stopLoot, treasureOf, type Loot } from "@/lib/treasure";

/** Minimum first-try accuracy needed to complete a lesson. */
const LESSON_PASS = 0.6;

export default function LessonPage() {
  const ok = useAuthGuard();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useUser();
  const { t, loc } = useT();
  const completeLesson = useStore((s) => s.completeLesson);
  const [result, setResult] = useState<{ r: PlayerResult; score: number; passed: boolean; xp: number; loot: Loot } | null>(null);
  const [run, setRun] = useState(0);
  const lesson = LESSON_BY_ID[id];

  const onFinish = useCallback(
    (r: PlayerResult) => {
      if (!lesson) return;
      const score = r.graded ? r.correct / r.graded : 1;
      const passed = score >= LESSON_PASS;
      const s0 = useStore.getState();
      const d0 = s0.currentId ? s0.data[s0.currentId] : undefined;
      const before = d0?.xp ?? 0;
      const wasDone = !!d0?.lessons[lesson.id]?.completed;
      const loot0 = d0 ? treasureOf(d0) : undefined;
      if (passed) completeLesson(lesson.id, score, lesson.xp);
      const s = useStore.getState();
      const d1 = s.currentId ? s.data[s.currentId] : undefined;
      const after = d1?.xp ?? 0;
      if (passed && !wasDone) markFreshChest(lesson.id);
      setResult({ r, score, passed, xp: after - before, loot: lootGained(loot0 ?? treasureOf(d1!), d1 ? treasureOf(d1) : loot0!) });
      window.scrollTo(0, 0);
    },
    [lesson, completeLesson],
  );

  if (!ok || !user) return <FullScreenLoader />;

  if (!lesson) {
    return (
      <div className="paper page-panel grid place-items-center p-6 text-center">
        <div>
          <h1 className="h-display text-3xl">{t("notFound.title")}</h1>
          <Link href="/learn" className="btn-primary mt-6">
            {t("lesson.backToMap")}
          </Link>
        </div>
      </div>
    );
  }

  if (!lessonUnlocked(user, lesson)) {
    const lockUnit = UNIT_BY_ID[lesson.unit];
    const prevUnit = UNITS.find((u) => u.level === lockUnit.level && u.order === lockUnit.order - 1);
    const hint = !levelUnlocked(user, lockUnit.level)
      ? t("learn.levelLocked", { level: LEVELS[LEVELS.indexOf(lockUnit.level) - 1] ?? lockUnit.level })
      : !unitUnlocked(user, lockUnit) && prevUnit
        ? t("learn.unlockHint", { name: loc(prevUnit.destination) })
        : t("learn.prevLessonFirst");
    return (
      <main className="paper page-panel grid place-items-center p-6 text-center">
        <div className="card max-w-md p-8">
          <Sarman mood="sleep" size={120} className="mx-auto" />
          <h1 className="h-display mt-4 text-2xl">{loc(lesson.title)}</h1>
          <p className="mt-2 text-muted">{hint}</p>
          <Link href="/learn" className="btn-primary mt-6">
            {t("lesson.backToMap")}
          </Link>
        </div>
      </main>
    );
  }

  if (result) {
    const unit = UNIT_BY_ID[lesson.unit];
    const idx = unit.lessons.indexOf(lesson.id);
    const nextInUnit = unit.lessons[idx + 1] ? LESSON_BY_ID[unit.lessons[idx + 1]] : undefined;
    const cpReady = !nextInUnit && checkpointUnlocked(user, unit) && !user.tests[unit.checkpoint]?.passed;
    const nextAny = LESSONS.find((l) => !user.lessons[l.id]?.completed && lessonUnlocked(user, l));
    const wrong = result.r.exercises.filter((e) => e.id in result.r.firstTry && !result.r.firstTry[e.id]);
    return (
      <div className="paper page-panel px-4 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          {result.passed && <Confetti />}
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="text-center">
            <div className="mx-auto w-fit">
              <Sarman mood={result.passed ? "cheer" : "think"} size={150} sound />
            </div>
            <h1 className="h-display mt-4 text-3xl sm:text-4xl">{result.passed ? t("lesson.completeTitle") : t("lesson.almost")}</h1>
            <p className="mt-1 text-muted">
              {lesson.emoji} {loc(lesson.title)}
            </p>
          </motion.div>

          <ResultStats score={result.score} xp={result.xp} seconds={result.r.seconds} passed={result.passed} />
          {result.passed && <LootFound loot={result.loot} stop={stopLoot(user, lesson.id)} total={treasureOf(user)} />}

          {!result.passed && <p className="rounded-2xl bg-gold-soft p-4 text-sm text-ink">{t("lesson.notPassedHint", { pct: Math.round(LESSON_PASS * 100) })}</p>}
          {result.passed && !nextInUnit && <p className="rounded-2xl bg-good-soft p-4 text-center font-semibold text-good">✅ {t("lesson.unitDone")}</p>}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {!result.passed ? (
              <button type="button" className="btn-primary flex-1" onClick={() => (setResult(null), setRun((x) => x + 1))}>
                <RotateCcw size={16} /> {t("lesson.retryLesson")}
              </button>
            ) : cpReady ? (
              <Link href={`/exam/${unit.checkpoint}`} className="btn-accent flex-1">
                {t("lesson.checkpointNow")} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            ) : nextAny ? (
              <Link href={`/lesson/${nextAny.id}`} className="btn-primary flex-1" onClick={() => setResult(null)}>
                {t("lesson.nextLesson")}: {loc(nextAny.title)} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            ) : null}
            {result.passed && (
              <button type="button" className="btn-ghost" onClick={() => (setResult(null), setRun((x) => x + 1))}>
                <RotateCcw size={16} /> {t("lesson.again")}
              </button>
            )}
            <button type="button" className="btn-ghost" onClick={() => router.push("/learn")}>
              {t("lesson.backToMap")}
            </button>
          </div>

          {wrong.length > 0 && (
            <div className="card p-5">
              <h2 className="h-display mb-3 text-xl">{t("lesson.mistakesToReview")}</h2>
              <AnswerReview result={{ ...result.r, exercises: wrong }} />
            </div>
          )}
        </div>
      </div>
    );
  }

  return <Player key={`${lesson.id}-${run}`} steps={lesson.steps} mode="lesson" source={lesson.id} objectives={lesson.objectives} title={loc(lesson.title)} onExit={() => router.push("/learn")} onFinish={onFinish} />;
}
