"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { ArrowRight, Clock, ListChecks, Lock, RotateCcw, Target } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { FullScreenLoader, useAuthGuard } from "@/components/layout/AppShell";
import { Player, type PlayerResult } from "@/components/lesson/Player";
import { AnswerReview, ResultStats } from "@/components/lesson/Results";
import { Illustration, ProgressBar } from "@/components/ui/primitives";
import { LESSONS, UNIT_BY_ID, UNITS } from "@/content/curriculum";
import { grammarTest, listeningTest, vocabTest } from "@/content/exercises";
import { PLACEMENT_UNIT, TEST_BY_ID } from "@/content/tests";
import type { Exercise, Test } from "@/content/types";
import { useT } from "@/i18n";
import { checkpointUnlocked, finalUnlocked, LEVELS, lessonUnlocked, levelUnlocked } from "@/lib/progress";
import type { UserData } from "@/lib/model";
import { useStore, useUser } from "@/lib/store";
import { LootFound } from "@/components/ui/TreasureBag";
import { emptyLoot, lootGained, markFreshChest, stopLoot, treasureOf, type Loot } from "@/lib/treasure";

const XP: Record<Test["kind"], number> = { placement: 10, checkpoint: 50, final: 150, vocabulary: 30, listening: 30, reading: 30, grammar: 30 };
const PLACEMENT_UNIT_PASS = 0.75;

function lockReason(test: Test, d: UserData): "lockedCheckpoint" | "lockedFinal" | "lockedLevel" | "needWords" | null {
  if (test.kind === "checkpoint" && test.unit && !checkpointUnlocked(d, UNIT_BY_ID[test.unit])) return "lockedCheckpoint";
  if (test.kind === "final" && test.level && !finalUnlocked(d, test.level)) return "lockedFinal";
  if (test.kind === "reading" && test.level && !levelUnlocked(d, test.level)) return "lockedLevel";
  const known = Object.values(d.srs).length;
  if ((test.kind === "vocabulary" || test.kind === "listening") && known < 6) return "needWords";
  if (test.kind === "grammar" && !LESSONS.some((l) => d.lessons[l.id]?.completed)) return "needWords";
  return null;
}

function buildExercises(test: Test, d: UserData): Exercise[] {
  if (test.exercises) return test.exercises;
  const known = Object.values(d.srs).map((c) => c.id);
  const completed = LESSONS.filter((l) => d.lessons[l.id]?.completed).map((l) => l.id);
  if (test.kind === "vocabulary") return vocabTest(known);
  if (test.kind === "listening") return listeningTest(known, LESSONS.filter((l) => lessonUnlocked(d, l)).map((l) => l.id));
  if (test.kind === "grammar") return grammarTest(completed);
  return [];
}

/** Adaptive placement: stop as soon as a unit has been fully answered below the threshold — later units could not be credited anyway. */
function placementShouldStop(firstTry: Record<string, boolean>): boolean {
  return UNITS.some((u) => {
    const ids = Object.keys(PLACEMENT_UNIT).filter((e) => PLACEMENT_UNIT[e] === u.id);
    if (!ids.length || !ids.every((e) => e in firstTry)) return false;
    return ids.filter((e) => firstTry[e]).length / ids.length < PLACEMENT_UNIT_PASS;
  });
}

interface Outcome {
  r: PlayerResult;
  score: number;
  passed: boolean;
  xp: number;
  credited?: string[];
  loot: Loot;
}

export default function ExamPage() {
  const ok = useAuthGuard({ requireOnboarded: false });
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useUser();
  const { t, loc, pct, num } = useT();
  const completeTest = useStore((s) => s.completeTest);
  const applyPlacement = useStore((s) => s.applyPlacement);
  const pushToast = useStore((s) => s.pushToast);
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const test = TEST_BY_ID[id];

  const onFinish = useCallback(
    (r: PlayerResult) => {
      if (!test) return;
      const score = r.graded ? r.correct / r.graded : 0;
      const before = (() => {
        const s = useStore.getState();
        return s.currentId ? s.data[s.currentId] : undefined;
      })();
      const xpBefore = before?.xp ?? 0;
      let credited: string[] | undefined;
      let passed = score >= test.passMark;
      if (test.kind === "placement") {
        // Credit units in order while each one's items reach the threshold.
        credited = [];
        for (const u of UNITS) {
          const items = r.exercises.filter((e) => PLACEMENT_UNIT[e.id] === u.id);
          const acc = items.length ? items.filter((e) => r.firstTry[e.id]).length / items.length : 0;
          if (acc >= PLACEMENT_UNIT_PASS) credited.push(u.id);
          else break;
        }
        passed = true;
        applyPlacement(credited, score);
        if (before?.profile.onboarded === false)
          useStore.getState().update((d) => {
            d.profile.onboarded = true;
          });
      } else {
        completeTest(test.id, score, passed, XP[test.kind]);
        if (passed && !before?.tests[test.id]?.passed) markFreshChest(test.id);
        if (passed && test.kind === "checkpoint" && test.unit) {
          const idx = UNITS.findIndex((u) => u.id === test.unit);
          const next = UNITS[idx + 1];
          if (next && next.level === UNITS[idx].level && !before?.tests[test.id]?.passed) pushToast({ kind: "unlock", title: t("celebrate.unitUnlocked", { name: loc(next.destination) }), emoji: "🗺️" });
        }
        if (passed && test.kind === "final" && test.level && !before?.tests[test.id]?.passed) {
          pushToast({ kind: "unlock", title: t("celebrate.levelComplete", { level: test.level }), emoji: "🎓" });
          const nextLevel = LEVELS[LEVELS.indexOf(test.level) + 1];
          const firstUnit = nextLevel && UNITS.find((u) => u.level === nextLevel && u.order === 1);
          if (firstUnit) pushToast({ kind: "unlock", title: t("celebrate.unitUnlocked", { name: loc(firstUnit.destination) }), emoji: "🗺️" });
        }
      }
      const s = useStore.getState();
      const xpAfter = s.currentId ? s.data[s.currentId].xp : 0;
      const after = s.currentId ? s.data[s.currentId] : undefined;
      const loot = before && after ? lootGained(treasureOf(before), treasureOf(after)) : emptyLoot();
      setOutcome({ r, score, passed, xp: xpAfter - xpBefore, credited, loot });
      window.scrollTo(0, 0);
    },
    [test, applyPlacement, completeTest, pushToast, t, loc],
  );

  if (!ok || !user) return <FullScreenLoader />;

  if (!test) {
    return (
      <main className="paper page-panel grid place-items-center p-6 text-center">
        <div>
          <h1 className="h-display text-3xl">{t("notFound.title")}</h1>
          <Link href="/tests" className="btn-primary mt-6">
            {t("tests.title")}
          </Link>
        </div>
      </main>
    );
  }

  const exitTo = user.profile.onboarded ? "/tests" : "/onboarding";

  if (outcome) {
    const { r, score, passed, credited } = outcome;
    const isPlacement = test.kind === "placement";
    const unit = test.unit ? UNIT_BY_ID[test.unit] : undefined;
    const nextUnit = unit ? UNITS.find((u) => u.level === unit.level && u.order === unit.order + 1) : undefined;
    return (
      <main className="paper page-panel px-4 py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
            <div className="mx-auto w-fit">
              <Illustration emoji={isPlacement ? "🧭" : passed ? (test.kind === "final" ? "🎓" : "🏅") : "📘"} size="xl" />
            </div>
            <p className="mt-3 text-sm font-semibold text-muted">{loc(test.title)}</p>
            <h1 className="h-display mt-1 text-3xl sm:text-4xl">{isPlacement ? t("tests.placementResult") : passed ? t("tests.resultPass") : t("tests.resultFail")}</h1>
            <p className="mt-1 text-lg">{t("tests.resultScore", { pct: Math.round(score * 100) })}</p>
            {!isPlacement && <p className="text-sm text-muted">{t("tests.passNeeded", { pct: Math.round(test.passMark * 100) })}</p>}
          </motion.div>

          <ResultStats score={score} xp={outcome.xp} seconds={r.seconds} passed={passed} />
          {passed && user && test && <LootFound loot={outcome.loot} stop={stopLoot(user, test.id)} total={treasureOf(user)} />}

          {isPlacement && (
            <div className="card p-5">
              {credited && credited.length ? (
                <p className="font-semibold">{credited.length === UNITS.length ? t("tests.placementAll") : t("tests.placementCredited", { units: credited.map((u) => loc(UNIT_BY_ID[u].destination)).join(" · ") })}</p>
              ) : (
                <p className="font-semibold">{t("tests.placementNone")}</p>
              )}
              <div className="mt-4 space-y-2">
                {UNITS.filter((u) => r.exercises.some((e) => PLACEMENT_UNIT[e.id] === u.id && e.id in r.firstTry)).map((u) => {
                  const items = r.exercises.filter((e) => PLACEMENT_UNIT[e.id] === u.id);
                  const acc = items.length ? items.filter((e) => r.firstTry[e.id]).length / items.length : 0;
                  return (
                    <div key={u.id} className="flex items-center gap-3 text-sm">
                      <span className="w-36 shrink-0 font-semibold">
                        <span className="me-1 text-xs text-muted">{u.level}</span> {loc(u.destination)}
                      </span>
                      <ProgressBar value={acc} tone={credited?.includes(u.id) ? "good" : "accent"} />
                      <span className="w-12 text-end tabular-nums">{pct(acc)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {isPlacement ? (
              <Link href="/learn" className="btn-primary flex-1">
                {t("nav.learn")} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            ) : passed && nextUnit && test.kind === "checkpoint" ? (
              <Link href="/learn" className="btn-primary flex-1">
                {t("tests.unlockedNext")} {loc(nextUnit.destination)} <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            ) : !passed ? (
              <>
                <button type="button" className="btn-primary flex-1" onClick={() => (setOutcome(null), setExercises(null))}>
                  <RotateCcw size={16} /> {t("common.retake")}
                </button>
                {user.mistakes.length > 0 && (
                  <Link href="/practice?mode=mistakes" className="btn-soft flex-1">
                    {t("review.practiseMistakes", { n: num(Math.min(12, user.mistakes.length)) })}
                  </Link>
                )}
              </>
            ) : null}
            <button type="button" className="btn-ghost" onClick={() => router.push(isPlacement ? "/dashboard" : "/tests")}>
              {isPlacement ? t("nav.dashboard") : t("tests.title")}
            </button>
          </div>

          <div className="card p-5">
            <h2 className="h-display mb-3 text-xl">{t("tests.reviewAnswers")}</h2>
            <AnswerReview result={r} />
          </div>
        </div>
      </main>
    );
  }

  if (exercises) {
    return <Player key={id} steps={exercises.map((ex) => ({ kind: "exercise", ex }))} mode="test" source={test.id} title={loc(test.title)} onExit={() => (setExercises(null), router.push(exitTo))} onFinish={onFinish} shouldStop={test.kind === "placement" ? placementShouldStop : undefined} />;
  }

  const reason = lockReason(test, user);
  const count = test.exercises?.length ?? (test.kind === "vocabulary" ? 15 : 12);
  const best = user.tests[test.id];
  return (
    <main className="paper page-panel grid place-items-center px-4 py-10">
      <div className="card w-full max-w-lg p-6 text-center sm:p-8">
        <div className="mx-auto w-fit">
          <Illustration emoji={reason ? "🔒" : test.kind === "placement" ? "🧭" : test.kind === "final" ? "🎓" : test.kind === "checkpoint" ? "🚩" : "📝"} size="xl" />
        </div>
        <h1 className="h-display mt-4 text-3xl">{loc(test.title)}</h1>
        <p className="mt-2 text-muted">{loc(test.description)}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
          <span className="chip">
            <ListChecks size={14} /> {t("tests.questions", { n: num(count) })}
          </span>
          <span className="chip">
            <Clock size={14} /> {t("tests.duration", { n: num(test.minutes) })}
          </span>
          {test.kind !== "placement" && (
            <span className="chip">
              <Target size={14} /> {t("tests.passMark", { pct: Math.round(test.passMark * 100) })}
            </span>
          )}
        </div>
        {best && <p className="mt-3 text-sm font-semibold text-muted">{t("tests.best", { pct: Math.round(best.best * 100) })}</p>}
        {reason ? (
          <p className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-surface-2 p-3 text-sm">
            <Lock size={14} /> {t(`tests.${reason}`)}
          </p>
        ) : (
          <button type="button" className={clsx("mt-6 w-full", test.kind === "checkpoint" || test.kind === "final" ? "btn-accent" : "btn-primary")} onClick={() => setExercises(buildExercises(test, user))}>
            {t("tests.start")}
          </button>
        )}
        <button type="button" className="btn-ghost mt-3 w-full" onClick={() => router.push(exitTo)}>
          {t("common.back")}
        </button>
      </div>
    </main>
  );
}
