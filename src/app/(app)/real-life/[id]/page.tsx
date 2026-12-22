"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Drama, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { InlineQuiz } from "@/components/exercises/InlineQuiz";
import { ScenarioScene } from "@/components/illustrations/Scenes";
import { DialogueBlock } from "@/components/lesson/Teach";
import { AudioButton, Illustration, Pill, Tr } from "@/components/ui/primitives";
import { VoiceNotice } from "@/components/ui/VoiceNotice";
import { SCENARIO_BY_ID, SCENARIOS } from "@/content/scenarios";
import { LEVELS, levelUnlocked } from "@/lib/progress";
import type { Scenario } from "@/content/types";
import { VOCAB_BY_ID } from "@/content/vocabulary";
import { useT } from "@/i18n";
import { shuffle } from "@/lib/random";
import { chime, speak, stopSpeaking } from "@/lib/speech";
import { useStore, useUser } from "@/lib/store";

function RolePlay({ s, onDone }: { s: Scenario; onDone: () => void }) {
  const user = useUser()!;
  const { t, loc, gloss } = useT();
  const [role, setRole] = useState<string | null>(null);
  const [pos, setPos] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const names = Object.fromEntries(s.roles.map((r) => [r.id, r.name]));
  const line = s.lines[pos];
  const myTurn = !!role && !!line && line.speaker === role;

  const options = useMemo(() => {
    if (!myTurn) return [];
    const same = s.lines.filter((l) => l.speaker === role && l.tr !== line.tr).map((l) => l.tr);
    const other = SCENARIOS.filter((x) => x.id !== s.id).flatMap((x) => x.lines.map((l) => l.tr));
    const distract = [...shuffle(same), ...shuffle(other)].filter((x, i, a) => x !== line.tr && a.indexOf(x) === i).slice(0, 2);
    return shuffle([line.tr, ...distract]);
  }, [myTurn, pos, role]); // eslint-disable-line react-hooks/exhaustive-deps

  // Partner lines play automatically, then the dialogue moves on.
  useEffect(() => {
    if (!role || !line || line.speaker === role) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setPos((p) => p + 1);
    };
    const timer = setTimeout(go, 1200 + line.tr.length * 90);
    speak(line.tr, { rate: user.settings.ttsRate, voiceURI: user.settings.voiceURI, onEnd: () => setTimeout(go, 500) });
    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, [role, pos]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (role && pos >= s.lines.length && !finished) {
      setFinished(true);
      if (user.settings.sfx) chime("level");
      onDone();
    }
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [pos, role]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => stopSpeaking(), []);

  if (!role) {
    return (
      <div>
        <p className="mb-3 font-semibold">{t("realLife.chooseRole")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {s.roles.map((r) => (
            <button key={r.id} type="button" onClick={() => setRole(r.id)} className="card flex items-center gap-3 p-4 text-start transition hover:border-brand hover:shadow-lift">
              <Drama className="text-brand" /> <span className="font-bold">{loc(r.label)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  function pick(o: string, i: number) {
    if (o === line.tr) {
      setWrong(null);
      if (user.settings.sfx) chime("good");
      speak(line.tr, { rate: user.settings.ttsRate, voiceURI: user.settings.voiceURI });
      setPos((p) => p + 1);
    } else {
      setWrong(i);
      if (user.settings.sfx) chime("bad");
    }
  }

  return (
    <div>
      <div className="space-y-3">
        {s.lines.slice(0, pos).map((l, i) => {
          const mine = l.speaker === role;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx("flex", mine ? "justify-end" : "justify-start")}>
              <div className={clsx("max-w-[88%] rounded-2xl px-4 py-3", mine ? "rounded-ee-md bg-brand text-white dark:text-bg" : "rounded-es-md bg-surface-2")}>
                <p className="text-xs font-bold opacity-90">{names[l.speaker]}</p>
                <div className="flex items-center gap-2">
                  <Tr className="font-semibold">{l.tr}</Tr>
                  <AudioButton text={l.tr} size="sm" />
                </div>
                <p className="mt-0.5 text-sm opacity-90">{gloss(l.gloss)}</p>
              </div>
            </motion.div>
          );
        })}
        {line && !myTurn && (
          <p className="animate-pulse text-sm text-muted motion-reduce:animate-none">{t("realLife.partnerSays", { name: names[line.speaker] })}</p>
        )}
      </div>
      <AnimatePresence>
        {myTurn && (
          <motion.div key={pos} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl border-2 border-brand/30 bg-brand-soft p-4">
            <p className="mb-1 font-bold text-brand">{t("realLife.yourTurn")}</p>
            <p className="mb-3 text-sm text-muted">💬 {gloss(line.gloss)}</p>
            <div className="space-y-2">
              {options.map((o, i) => (
                <button key={o} type="button" onClick={() => pick(o, i)} className={clsx("w-full rounded-xl border-2 bg-surface px-4 py-3 text-start font-semibold transition hover:border-brand", wrong === i ? "animate-shake border-bad bg-bad-soft" : "border-line")}>
                  <Tr>{o}</Tr>
                </button>
              ))}
            </div>
            {wrong !== null && <p className="mt-2 text-sm text-bad">{t("ex.incorrect")} — {t("common.tryAgain")}</p>}
          </motion.div>
        )}
      </AnimatePresence>
      {finished && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-good-soft p-4">
          <CheckCircle2 className="text-good" />
          <span className="font-bold text-good">{t("realLife.roleplayDone")}</span>
          <button
            type="button"
            className="btn-ghost ms-auto"
            onClick={() => {
              setRole(null);
              setPos(0);
              setFinished(false);
            }}
          >
            <RotateCcw size={16} /> {t("realLife.restart")}
          </button>
        </div>
      )}
      <div ref={bottom} />
    </div>
  );
}

export default function ScenarioPage() {
  const { id } = useParams<{ id: string }>();
  const user = useUser()!;
  const { t, loc, gloss, td } = useT();
  const completeScenario = useStore((s) => s.completeScenario);
  const [tab, setTab] = useState<"dialogue" | "quiz" | "roleplay">("dialogue");
  const [quizResult, setQuizResult] = useState<{ c: number; n: number } | null>(null);
  const [quizRun, setQuizRun] = useState(0);
  const s = SCENARIO_BY_ID[id];
  if (!s) {
    return (
      <div className="card p-8 text-center">
        <p className="h-display text-2xl">{t("notFound.title")}</p>
        <Link href="/real-life" className="btn-primary mt-4">
          {t("realLife.title")}
        </Link>
      </div>
    );
  }
  if (!levelUnlocked(user, s.level)) {
    const prev = LEVELS[LEVELS.indexOf(s.level) - 1];
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-5xl">🔒</p>
        <h1 className="h-display mt-3 text-2xl">{loc(s.title)}</h1>
        <p className="mt-2 text-muted">{t("learn.levelLocked", { level: prev ?? s.level })}</p>
        <Link href="/real-life" className="btn-primary mt-5">
          {t("realLife.title")}
        </Link>
      </div>
    );
  }
  const names = Object.fromEntries(s.roles.map((r) => [r.id, r.name]));
  const done = user.scenarios[s.id]?.completed;
  const TABS = [
    { id: "dialogue", label: t("realLife.transcript") },
    { id: "quiz", label: t("realLife.comprehension") },
    { id: "roleplay", label: t("realLife.roleplay") },
  ] as const;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/real-life" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
        <ArrowLeft size={16} className="rtl:rotate-180" /> {t("realLife.title")}
      </Link>
      <div className="card overflow-hidden">
        <ScenarioScene scene={s.scene} emoji={s.emoji} className="h-40" />
        <div className="p-5">
          <div className="mb-1 flex flex-wrap gap-2">
            <Pill tone="brand">{t("realLife.level", { l: s.level })}</Pill>
            {done && (
              <Pill tone="good">
                <CheckCircle2 size={12} /> {t("realLife.completed")}
              </Pill>
            )}
          </div>
          <h1 className="h-display text-3xl">{loc(s.title)}</h1>
          <p className="mt-2 text-muted">
            <span className="font-semibold text-ink">{t("realLife.setting")}: </span>
            {loc(s.setting)}
          </p>
        </div>
      </div>
      <VoiceNotice compact />

      <div role="tablist" className="flex gap-1 rounded-2xl bg-surface-2 p-1">
        {TABS.map((x) => (
          <button key={x.id} role="tab" type="button" aria-selected={tab === x.id} onClick={() => (stopSpeaking(), setTab(x.id))} className={clsx("flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition", tab === x.id ? "bg-surface shadow-card" : "text-muted")}>
            {x.label}
          </button>
        ))}
      </div>

      {tab === "dialogue" && (
        <div className="space-y-6">
          <p className="text-sm text-muted">{t("realLife.listenFirst")}</p>
          <div className="card p-5">
            <DialogueBlock lines={s.lines.map((l) => ({ ...l, speaker: names[l.speaker] }))} meSpeaker={names[s.roles[0].id]} />
            <div className="mt-3 flex flex-wrap gap-2">
              {Array.from(new Set(s.lines.map((l) => l.register).filter(Boolean))).map((r) => (
                <Pill key={r} tone={r === "formal" ? "brand" : "accent"}>
                  {td(`realLife.register.${r}`)}
                </Pill>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <h2 className="h-display mb-3 text-xl">{t("realLife.expressions")}</h2>
            <ul className="space-y-2">
              {s.expressions.map((e) => (
                <li key={e.tr} className="flex items-center gap-3 rounded-xl bg-surface-2/70 px-3 py-2">
                  <AudioButton text={e.tr} size="sm" />
                  <span className="min-w-0 flex-1">
                    <Tr className="font-semibold">{e.tr}</Tr>
                    <span className="block text-sm text-muted">{gloss(e.gloss)}</span>
                  </span>
                  <Pill tone={e.register === "formal" ? "brand" : e.register === "informal" ? "accent" : "muted"}>{td(`realLife.register.${e.register}`)}</Pill>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <h2 className="h-display mb-3 text-xl">{t("realLife.vocabulary")}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {s.vocab.map((vid) => {
                const w = VOCAB_BY_ID[vid];
                if (!w) return null;
                return (
                  <div key={vid} className="flex items-center gap-2 rounded-xl bg-surface-2/70 p-2">
                    <span className="text-2xl">{w.emoji}</span>
                    <span className="min-w-0">
                      <Tr className="block truncate font-semibold">{w.tr}</Tr>
                      <span className="block truncate text-xs text-muted">{gloss(w.gloss)}</span>
                    </span>
                    <AudioButton text={w.tr} size="sm" className="ms-auto" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border border-gold/30 bg-gold-soft p-5">
            <p className="mb-1 font-bold">🧿 {t("realLife.culture")}</p>
            <p className="text-sm leading-relaxed">{loc(s.culture)}</p>
          </div>
          <button type="button" className="btn-primary w-full" onClick={() => setTab("quiz")}>
            {t("realLife.comprehension")} →
          </button>
        </div>
      )}

      {tab === "quiz" && (
        <div className="card p-5 pb-8">
          {quizResult ? (
            <div className="text-center">
              <Illustration emoji={quizResult.c === quizResult.n ? "🎉" : "👍"} size="lg" className="mx-auto" />
              <p className="mt-3 text-2xl font-bold">
                {quizResult.c}/{quizResult.n}
              </p>
              <p className="font-semibold text-good">{t("realLife.completed")}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-primary" onClick={() => setTab("roleplay")}>
                  🎭 {t("realLife.roleplay")}
                </button>
                <button type="button" className="btn-ghost" onClick={() => (setQuizResult(null), setQuizRun((x) => x + 1))}>
                  <RotateCcw size={16} /> {t("realLife.restart")}
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">{t("realLife.answerQuestions")}</p>
              <InlineQuiz
                key={quizRun}
                exercises={s.questions}
                source={`scenario:${s.id}`}
                onDone={(c, n) => {
                  setQuizResult({ c, n });
                  completeScenario(s.id, false);
                }}
              />
            </>
          )}
        </div>
      )}

      {tab === "roleplay" && (
        <div className="card p-5">
          <RolePlay s={s} onDone={() => completeScenario(s.id, true)} />
        </div>
      )}
    </div>
  );
}
