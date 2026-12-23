"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { Exercise, Opt } from "@/content/types";
import { useT } from "@/i18n";
import { Illustration, Tr } from "../ui/primitives";

export type Status = "idle" | "correct" | "wrong";

export interface AnswerInfo {
  /** Typed answer accepted despite missing Turkish letters. */
  accent?: string;
  /** What the learner answered, for test review. */
  given?: string;
  /** Speaking practice: not scored. */
  ungraded?: boolean;
}

export interface ExProps<E extends Exercise> {
  ex: E;
  status: Status;
  onAnswer: (correct: boolean, info?: AnswerInfo) => void;
  /** Test mode: no answer reveal inside the exercise. */
  reveal: boolean;
}

/** Render an option in whatever form it takes (Turkish text, gloss, UI text, picture). */
export function OptionContent({ opt, showLabel = true }: { opt: Opt; showLabel?: boolean }) {
  const { loc, gloss } = useT();
  if ("tr" in opt)
    return (
      <span className="inline-flex items-center gap-2">
        {opt.emoji && <span aria-hidden>{opt.emoji}</span>}
        <Tr className="font-semibold">{opt.tr}</Tr>
      </span>
    );
  if ("gloss" in opt) return <span className="font-semibold">{gloss(opt.gloss)}</span>;
  if ("text" in opt) return <span className="font-semibold">{loc(opt.text)}</span>;
  return (
    <span className="flex flex-col items-center gap-2">
      <Illustration emoji={opt.emoji} size="lg" />
      {showLabel && opt.label && <span className="text-sm font-semibold text-muted">{gloss(opt.label)}</span>}
    </span>
  );
}

export function optText(opt: Opt, loc: (x: import("@/content/types").L10n) => string, gloss: (g: import("@/content/types").Gloss) => string): string {
  if ("tr" in opt) return opt.tr;
  if ("gloss" in opt) return gloss(opt.gloss);
  if ("text" in opt) return loc(opt.text);
  return opt.label ? `${opt.emoji} ${gloss(opt.label)}` : opt.emoji;
}

export function Prompt({ children }: { children: React.ReactNode }) {
  return <h2 className="h-display mb-5 text-xl sm:text-2xl">{children}</h2>;
}

export function CheckButton({ disabled, onClick, label }: { disabled?: boolean; onClick: () => void; label?: string }) {
  const { t } = useT();
  return (
    <div className="mt-6 flex justify-end">
      <button type="button" className="btn-primary w-full px-10 sm:w-auto" disabled={disabled} onClick={onClick}>
        {label ?? t("common.check")}
      </button>
    </div>
  );
}

export function choiceClass(state: "idle" | "selected" | "correct" | "wrong" | "dim") {
  return clsx(
    "tile3d relative w-full rounded-2xl border-2 px-4 py-3.5 text-start font-bold disabled:cursor-default",
    state === "idle" && "border-line bg-surface [--edge:var(--line-strong)] hover:bg-surface-2/70",
    state === "selected" && "border-cobalt/60 bg-cobalt-soft text-cobalt-ink [--edge:var(--cobalt)] dark:text-cobalt",
    state === "correct" && "border-good/60 bg-good-soft text-good-ink [--edge:var(--good)] dark:text-good",
    state === "wrong" && "border-bad/60 bg-bad-soft text-bad-ink [--edge:var(--bad)] dark:text-bad",
    state === "dim" && "border-line bg-surface opacity-55 [--edge:var(--line-strong)]",
  );
}

/** Wiggle on error, pop on success. */
export function Feedbacker({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <motion.div
      key={status}
      animate={status === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : status === "correct" ? { scale: [1, 1.015, 1] } : {}}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}

const TR_KEYS = ["ç", "ğ", "ı", "İ", "ö", "ş", "ü"];

/** On-screen Turkish letters that insert at the cursor. */
export function TurkishKeys({ inputRef, value, onChange, disabled }: { inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const { t } = useT();
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-label={t("ex.turkishKeys")}>
      {TR_KEYS.map((k) => (
        <button
          key={k}
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const el = inputRef.current;
            const start = el?.selectionStart ?? value.length;
            const end = el?.selectionEnd ?? value.length;
            const next = value.slice(0, start) + k + value.slice(end);
            onChange(next);
            requestAnimationFrame(() => {
              el?.focus();
              el?.setSelectionRange(start + 1, start + 1);
            });
          }}
          className="tile3d h-11 min-w-11 rounded-xl border-2 border-line bg-surface px-2 text-lg font-extrabold [--edge:var(--line-strong)] hover:bg-brand-soft disabled:opacity-40"
          lang="tr"
        >
          {k}
        </button>
      ))}
    </div>
  );
}

export function useInputRef() {
  return useRef<HTMLInputElement>(null);
}

/**
 * A focused button inside the exercise (play audio, Check…) handles Enter itself.
 * Anything else — an option, or a button left focused from an earlier step
 * such as "Continue" — lets Enter check the answer.
 */
function ownButton(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && el.tagName === "BUTTON" && el.dataset.opt === undefined && !!el.closest("[data-ex]");
}

/** Desktop shortcuts for single-choice exercises: 1–9 pick an option, Enter checks. */
export function useChoiceKeys(order: number[], sel: number | null, setSel: (i: number) => void, check: () => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) {
        e.preventDefault();
        setSel(order[n - 1]);
      } else if (e.key === "Enter" && sel !== null && !ownButton(e.target)) {
        e.preventDefault();
        check();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
}

/** Small keyboard hint shown on desktop next to an option. */
export function KeyHint({ n }: { n: number }) {
  return (
    <span aria-hidden className="pointer-events-none absolute end-2 top-2 hidden h-6 min-w-6 place-items-center rounded-lg border-2 border-line px-1 text-[11px] font-extrabold text-muted sm:grid">
      {n}
    </span>
  );
}
