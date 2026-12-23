"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { CheckCircle2, Lightbulb, RotateCcw, XCircle } from "lucide-react";
import { useMemo } from "react";
import type { Exercise } from "@/content/types";
import { useT } from "@/i18n";
import { ArrangeView, ChoiceView, DialogueView, FillView, ListenView, MatchView, SpeakView, SuffixView, TranslateView, TypeView } from "./kinds";
import { type AnswerInfo, type Status, optText } from "./shared";
import { Sarman } from "../ui/Sarman";
import { Tr } from "../ui/primitives";

export function ExerciseView(props: { ex: Exercise; status: Status; onAnswer: (correct: boolean, info?: AnswerInfo) => void; reveal: boolean }) {
  const { ex } = props;
  switch (ex.kind) {
    case "choice":
      return <ChoiceView {...props} ex={ex} />;
    case "listen":
      return <ListenView {...props} ex={ex} />;
    case "match":
      return <MatchView {...props} ex={ex} />;
    case "fill":
      return <FillView {...props} ex={ex} />;
    case "arrange":
      return <ArrangeView {...props} ex={ex} />;
    case "translate":
      return <TranslateView {...props} ex={ex} />;
    case "type":
      return <TypeView {...props} ex={ex} />;
    case "suffix":
      return <SuffixView {...props} ex={ex} />;
    case "dialogue":
      return <DialogueView {...props} ex={ex} />;
    case "speak":
      return <SpeakView {...props} ex={ex} />;
  }
}

/** Human-readable correct answer for feedback and test review. */
export function useCorrectAnswer() {
  const { loc, gloss } = useT();
  return (ex: Exercise): string => {
    switch (ex.kind) {
      case "choice":
      case "listen":
        return optText(ex.options[ex.answer], loc, gloss);
      case "fill":
        return ex.sentence.replace("___", ex.options[ex.answer]).replace(/\s+([?.!,])/g, "$1");
      case "arrange":
        return ex.words.join(" ");
      case "translate":
      case "type":
        return ex.accept[0];
      case "suffix":
        return ex.root + ex.slots.map((s) => (s.answer === "—" ? "" : s.answer)).join("");
      case "dialogue":
        return ex.options[ex.answer];
      case "match":
        return ex.pairs.map((p) => `${optText(p.left, loc, gloss)} = ${optText(p.right, loc, gloss)}`).join(" · ");
      case "speak":
        return ex.tr;
    }
  };
}

/** Feedback after an answer: praise, or the correct answer + the rule, with retry. */
export function FeedbackPanel({ ex, correct, info, combo = 0, onContinue, onRetry }: { ex: Exercise; correct: boolean; info?: AnswerInfo; combo?: number; onContinue: () => void; onRetry?: () => void }) {
  const { t, loc, list } = useT();
  const answer = useCorrectAnswer()(ex);
  const praise = useMemo(() => {
    const l = list("ex.correct");
    return l[Math.floor(Math.random() * l.length)];
  }, [list]);

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={clsx("fixed inset-x-0 bottom-0 z-40 border-t-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4", correct ? "border-good/50 bg-good-soft" : "border-bad/50 bg-bad-soft")}
      role="status"
      aria-live="assertive"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="hidden sm:block">
            <Sarman mood={correct ? "cheer" : "sad"} size={76} />
          </motion.div>
          <div className="min-w-0 flex-1">
            <p className={clsx("flex items-center gap-2 text-xl font-extrabold", correct ? "text-good-ink dark:text-good" : "text-bad-ink dark:text-bad")}>
              {correct ? <CheckCircle2 size={24} strokeWidth={2.6} /> : <XCircle size={24} strokeWidth={2.6} />}
              {correct ? (info?.accent ? t("ex.accent", { answer: info.accent }) : praise) : t("ex.incorrect")}
            </p>
            {correct && combo >= 3 && <p className="mt-1 text-sm font-extrabold text-gold-ink">🔥 {t("ex.combo", { n: combo })}</p>}
            {!correct && ex.kind !== "match" && (
              <p className="mt-1.5 text-ink">
                <span className="font-bold">{t("common.correctAnswer")}: </span>
                <Tr className="font-extrabold">{answer}</Tr>
              </p>
            )}
            <p className="mt-1.5 flex items-start gap-2 text-sm text-ink/85">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-gold-ink" />
              <span>{loc(ex.explain)}</span>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          {!correct && onRetry && (
            <button type="button" className="btn-ghost" onClick={onRetry}>
              <RotateCcw size={16} /> {t("common.tryAgain")}
            </button>
          )}
          <button type="button" autoFocus className={clsx("flex-1 px-10 sm:flex-none", correct ? "btn-good" : "btn-bad")} onClick={onContinue}>
            {t("common.continue")}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
