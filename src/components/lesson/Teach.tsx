"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { Languages, Plus, RotateCcw, Sparkles, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { ALPHABET } from "@/content/alphabet";
import type { Example, L10n, TeachStep } from "@/content/types";
import { getVocab } from "@/content/vocabulary";
import { useT } from "@/i18n";
import { speak } from "@/lib/speech";
import { useStore, useUser } from "@/lib/store";
import { AudioButton, Illustration, RichText, Tr } from "../ui/primitives";

const PART_COLORS: Record<NonNullable<Example["parts"]>[number]["role"], string> = {
  root: "text-ink",
  suffix: "text-accent",
  buffer: "text-gold-ink",
  subject: "text-brand",
  object: "text-gold-ink",
  verb: "text-accent",
  q: "text-[#7c5cd6] dark:text-[#b7a2ff]",
};

export function ExampleRow({ ex }: { ex: Example }) {
  const { gloss } = useT();
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface-2/70 px-4 py-3">
      <AudioButton text={ex.tr} size="sm" />
      <div className="min-w-0">
        <p className="text-lg font-semibold" lang="tr" dir="ltr">
          {ex.parts ? ex.parts.map((p, i) => <span key={i} className={PART_COLORS[p.role]}>{p.t}</span>) : ex.tr}
        </p>
        <p className="text-sm text-muted">{gloss(ex.gloss)}</p>
      </div>
    </div>
  );
}

/** Note tailored to the learner's native language. */
export function CompareNote({ compare }: { compare?: { ar?: L10n; en?: L10n } }) {
  const user = useUser();
  const { t, loc } = useT();
  if (!compare) return null;
  const native = user?.profile.native ?? "other";
  const notes: { label: string; text: L10n }[] = [];
  if ((native === "ar" || native === "other") && compare.ar) notes.push({ label: t("lesson.forArabic"), text: compare.ar });
  if ((native === "en" || native === "other") && compare.en) notes.push({ label: t("lesson.forEnglish"), text: compare.en });
  if (!notes.length) return null;
  return (
    <div className="space-y-3">
      {notes.map((n) => (
        <div key={n.label} className="rounded-2xl border border-brand/25 bg-brand-soft p-4">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand">
            <Languages size={14} /> {n.label}
          </p>
          <p className="text-sm leading-relaxed">{loc(n.text)}</p>
        </div>
      ))}
    </div>
  );
}

function VocabCard({ id }: { id: string }) {
  const w = getVocab(id);
  const { gloss, t, loc } = useT();
  const [flipped, setFlipped] = useState(false);
  return (
    <button type="button" onClick={() => setFlipped((f) => !f)} className="card group relative min-h-[13.5rem] overflow-hidden p-4 text-start transition hover:shadow-lift" aria-pressed={flipped}>
      <AnimatePresence mode="wait" initial={false}>
        {!flipped ? (
          <motion.div key="front" initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 90, opacity: 0 }} transition={{ duration: 0.22 }} className="flex h-full flex-col items-center gap-3 text-center">
            <Illustration emoji={w.emoji} size="lg" />
            <div className="flex items-center gap-2">
              <Tr className="text-xl font-bold">{w.tr}</Tr>
              <AudioButton text={w.tr} size="sm" slow />
            </div>
            <p className="font-medium text-muted">{gloss(w.gloss)}</p>
          </motion.div>
        ) : (
          <motion.div key="back" initial={{ rotateY: -90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 90, opacity: 0 }} transition={{ duration: 0.22 }} className="flex h-full flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("lesson.example")}</p>
            {w.example ? (
              <>
                <div className="flex items-center gap-2">
                  <Tr className="text-lg font-semibold">{w.example.tr}</Tr>
                  <AudioButton text={w.example.tr} size="sm" />
                </div>
                <p className="text-sm text-muted">{gloss(w.example.gloss)}</p>
              </>
            ) : (
              <p className="text-sm">
                <Tr className="font-semibold">{w.tr}</Tr> — {gloss(w.gloss)}
              </p>
            )}
            {w.note && <p className="mt-1 rounded-lg bg-gold-soft px-2 py-1 text-xs">{loc(w.note)}</p>}
            {w.related && (
              <p className="mt-auto text-xs text-muted">
                {t("lesson.related")}:{" "}
                {w.related.map((r) => (
                  <Tr key={r} className="me-1 font-semibold text-ink">
                    {getVocab(r).tr}
                  </Tr>
                ))}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

function SuffixDemo({ step }: { step: Extract<TeachStep, { kind: "suffixDemo" }> }) {
  const { t, loc, gloss } = useT();
  const user = useUser();
  const [n, setN] = useState(0);
  const word = step.root + step.steps.slice(0, n).map((s) => s.suffix).join("");
  const current = n === 0 ? step.rootGloss : step.steps[n - 1].gloss;
  useEffect(() => {
    if (n > 0) speak(word, { rate: user?.settings.ttsRate, voiceURI: user?.settings.voiceURI });
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="card p-6">
      <div className="flex min-h-24 flex-wrap items-center justify-center gap-1.5" dir="ltr" lang="tr">
        <motion.span layout className="rounded-2xl bg-surface-2 px-4 py-3 text-4xl font-bold">
          {step.root}
        </motion.span>
        <AnimatePresence>
          {step.steps.slice(0, n).map((s, i) => (
            <motion.span
              key={s.suffix + i}
              layout
              initial={{ y: -30, opacity: 0, scale: 0.6 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 380, damping: 20 }}
              className={clsx("rounded-2xl px-4 py-3 text-4xl font-bold", ["bg-accent-soft text-accent", "bg-gold-soft text-gold-ink", "bg-brand-soft text-brand"][i % 3])}
            >
              {s.suffix}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <Tr className="text-2xl font-semibold">{word}</Tr>
        <AudioButton text={word} size="sm" />
        <span className="text-muted">= {gloss(current)}</span>
      </div>
      <AnimatePresence mode="wait">
        {n > 0 && (
          <motion.p key={n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-3 max-w-lg text-center text-sm text-muted">
            <Sparkles size={14} className="me-1 inline text-gold-ink" />
            {loc(step.steps[n - 1].note)}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="mt-5 flex justify-center gap-3">
        {n < step.steps.length ? (
          <button type="button" className="btn-accent" onClick={() => setN((x) => x + 1)}>
            <Plus size={16} /> {t("lesson.addSuffix")} <Tr>-{step.steps[n].suffix}</Tr>
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setN(0)}>
            <RotateCcw size={16} /> {t("lesson.resetDemo")}
          </button>
        )}
      </div>
    </div>
  );
}

function AlphabetBoard() {
  const { t, loc, gloss } = useT();
  const user = useUser();
  const [sel, setSel] = useState(ALPHABET[3]);
  return (
    <div>
      <p className="mb-3 text-sm text-muted">{t("lesson.alphabetHint")}</p>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-10" dir="ltr">
        {ALPHABET.map((l) => (
          <button
            key={l.upper}
            type="button"
            onClick={() => {
              setSel(l);
              speak(l.word, { rate: user?.settings.ttsRate, voiceURI: user?.settings.voiceURI });
            }}
            className={clsx("relative aspect-square rounded-xl border-2 text-center text-xl font-bold transition", sel.upper === l.upper ? "border-brand bg-brand text-white dark:text-bg" : l.tricky ? "border-accent/40 bg-accent-soft text-accent hover:border-accent" : "border-line bg-surface hover:border-brand/50")}
            lang="tr"
          >
            {l.upper}
            <span className="text-sm font-semibold opacity-70">{l.lower}</span>
            {l.tricky && <Star size={10} className="absolute end-1 top-1 fill-current" />}
          </button>
        ))}
      </div>
      <motion.div key={sel.upper} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card mt-4 flex items-center gap-4 p-4">
        <Illustration emoji={sel.emoji} size="lg" />
        <div className="min-w-0">
          <p className="text-3xl font-bold" lang="tr" dir="ltr">
            {sel.upper} {sel.lower}
          </p>
          <p className="text-sm">{loc(sel.sound)}</p>
          <div className="mt-1 flex items-center gap-2">
            <Tr className="text-lg font-semibold text-brand">{sel.word}</Tr>
            <span className="text-sm text-muted">— {gloss(sel.gloss)}</span>
            <AudioButton text={sel.word} size="sm" slow />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function DialogueBlock({ lines, meSpeaker }: { lines: { speaker: string; tr: string; gloss: { en: string; ar: string } }[]; meSpeaker?: string }) {
  const { t, gloss } = useT();
  const user = useUser();
  const [showTr, setShowTr] = useState(true);
  const [playing, setPlaying] = useState<number | null>(null);
  const speakers = Array.from(new Set(lines.map((l) => l.speaker)));
  const me = meSpeaker ?? speakers[1];

  function playFrom(i: number) {
    if (i >= lines.length) return setPlaying(null);
    setPlaying(i);
    speak(lines[i].tr, { rate: user?.settings.ttsRate, voiceURI: user?.settings.voiceURI, onEnd: () => setTimeout(() => playFrom(i + 1), 350) });
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className="btn-soft" onClick={() => playFrom(0)}>
          ▶ {t("realLife.playAll")}
        </button>
        <button type="button" className="btn-ghost" onClick={() => setShowTr((v) => !v)}>
          {showTr ? t("common.hideTranslation") : t("common.showTranslation")}
        </button>
      </div>
      <div className="space-y-3">
        {lines.map((line, i) => {
          const mine = line.speaker === me;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className={clsx("flex", mine ? "justify-end" : "justify-start")}>
              <div className={clsx("max-w-[88%] rounded-2xl px-4 py-3 transition", mine ? "rounded-ee-md bg-brand text-white dark:text-bg" : "rounded-es-md bg-surface-2", playing === i && "ring-4 ring-gold/60")}>
                <p className="mb-0.5 text-xs font-bold opacity-90">{line.speaker}</p>
                <div className="flex items-center gap-2">
                  <Tr className="text-lg font-semibold">{line.tr}</Tr>
                  <AudioButton text={line.tr} size="sm" />
                </div>
                {showTr && <p className="mt-1 text-sm opacity-90">{gloss(line.gloss)}</p>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function TeachView({ step, objectives }: { step: TeachStep; objectives?: L10n[] }) {
  const { t, loc } = useT();
  const introduce = useStore((s) => s.introduceWords);
  useEffect(() => {
    if (step.kind === "vocab") introduce(step.items);
  }, [step, introduce]);

  switch (step.kind) {
    case "intro":
      return (
        <div className="text-center">
          <motion.div initial={{ scale: 0.6, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200 }} className="mx-auto mb-5 w-fit">
            <Illustration emoji={step.scene} size="xl" />
          </motion.div>
          <h2 className="h-display mb-3 text-3xl">{loc(step.title)}</h2>
          <p className="mx-auto max-w-xl leading-relaxed text-muted">{loc(step.text)}</p>
          {objectives && (
            <div className="card mx-auto mt-6 max-w-xl p-5 text-start">
              <p className="mb-2 text-sm font-bold uppercase tracking-wide text-brand">{t("lesson.objectives")}</p>
              <ul className="space-y-2">
                {objectives.map((o, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-good-soft text-xs text-good">✓</span>
                    <span>{loc(o)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    case "vocab":
      return (
        <div>
          <h2 className="h-display mb-1 text-2xl">{loc(step.title)}</h2>
          <p className="mb-5 text-sm text-muted">{t("lesson.tapToFlip")}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {step.items.map((id) => (
              <VocabCard key={id} id={id} />
            ))}
          </div>
        </div>
      );
    case "explain":
      return (
        <div className="space-y-5">
          <h2 className="h-display text-2xl">{loc(step.title)}</h2>
          <RichText text={loc(step.body)} className="text-[1.05rem]" />
          {step.table && (
            <div className="overflow-x-auto rounded-2xl border border-line">
              <table className="w-full text-sm">
                <thead className="bg-surface-2">
                  <tr>
                    {step.table.head.map((h, i) =>
                      loc(h) ? (
                        <th key={i} scope="col" className="px-3 py-2.5 text-start font-bold">
                          {loc(h)}
                        </th>
                      ) : (
                        <td key={i} />
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {step.table.rows.map((r, i) => (
                    <tr key={i} className="border-t border-line">
                      {r.map((c, j) => (
                        <td key={j} className={clsx("px-3 py-2.5", j === 0 ? "font-bold text-brand" : "font-medium")} lang={/[؀-ۿ]/.test(c) ? "ar" : "tr"} dir="auto">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {step.examples && (
            <div className="grid gap-2 sm:grid-cols-2">
              {step.examples.map((e, i) => (
                <ExampleRow key={i} ex={e} />
              ))}
            </div>
          )}
          <CompareNote compare={step.compare} />
        </div>
      );
    case "suffixDemo":
      return (
        <div>
          <h2 className="h-display mb-4 text-2xl">{loc(step.title)}</h2>
          <SuffixDemo step={step} />
        </div>
      );
    case "alphabet":
      return (
        <div>
          <h2 className="h-display mb-2 text-2xl">{loc(step.title)}</h2>
          <AlphabetBoard />
        </div>
      );
    case "culture":
      return (
        <div className="card overflow-hidden">
          <div className="pattern-iznik flex items-center gap-4 bg-gold-soft/60 p-5">
            <Illustration emoji={step.emoji} size="lg" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gold-ink">{t("lesson.culture")}</p>
              <h2 className="h-display text-2xl">{loc(step.title)}</h2>
            </div>
          </div>
          <p className="p-5 leading-relaxed">{loc(step.body)}</p>
        </div>
      );
    case "dialogue":
      return (
        <div>
          <h2 className="h-display mb-4 text-2xl">{loc(step.title)}</h2>
          <DialogueBlock lines={step.lines} />
        </div>
      );
  }
}
