"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { FolderPlus, Heart, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AudioButton, Illustration, PageHeader, Pill, Tr } from "@/components/ui/primitives";
import { LESSONS } from "@/content/curriculum";
import type { TopicId, VocabItem } from "@/content/types";
import { TOPICS, VOCAB, VOCAB_BY_ID } from "@/content/vocabulary";
import { useT } from "@/i18n";
import { mastery, type Mastery } from "@/lib/fsrs";
import { fold } from "@/lib/turkish";
import { newId } from "@/lib/storage";
import { LEVELS } from "@/lib/progress";
import { useStore, useUser } from "@/lib/store";

const MASTERY_TONE: Record<Mastery, "muted" | "accent" | "gold" | "good"> = { new: "muted", learning: "accent", familiar: "gold", mastered: "good" };

function MasteryPill({ m }: { m: Mastery }) {
  const { td } = useT();
  return <Pill tone={MASTERY_TONE[m]}>{td(`vocab.mastery.${m}`)}</Pill>;
}

function WordDetails({ w, onClose }: { w: VocabItem; onClose: () => void }) {
  const user = useUser()!;
  const { t, gloss, loc, num, date } = useT();
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const update = useStore((s) => s.update);
  const card = user.srs[w.id];
  const fav = user.favorites.includes(w.id);
  const lessons = LESSONS.filter((l) => l.vocab.includes(w.id));
  const days = card && card.reps > 0 ? Math.round((card.due - Date.now()) / 86400000) : null;
  const correct = card?.correct ?? 0;
  const wrong = card?.incorrect ?? 0;

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal
        aria-label={t("vocab.details")}
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-6 shadow-lift sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <Illustration emoji={w.emoji} size="lg" />
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-surface-2" aria-label={t("common.close")}>
            <X size={20} />
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Tr className="text-3xl font-bold">{w.tr}</Tr>
          <AudioButton text={w.tr} />
          <AudioButton text={w.tr} slow size="sm" />
        </div>
        <p className="mt-1 text-lg text-muted">{gloss(w.gloss)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <MasteryPill m={mastery(card)} />
          <Pill>{w.level}</Pill>
          <Pill>{loc(TOPICS.find((x) => x.id === w.topic)!.title)}</Pill>
        </div>
        {w.example && (
          <div className="mt-5 rounded-2xl bg-surface-2 p-4">
            <p className="text-xs font-bold uppercase text-muted">{t("lesson.example")}</p>
            <div className="mt-1 flex items-center gap-2">
              <Tr className="text-lg font-semibold">{w.example.tr}</Tr>
              <AudioButton text={w.example.tr} size="sm" />
            </div>
            <p className="text-sm text-muted">{gloss(w.example.gloss)}</p>
          </div>
        )}
        {w.note && <p className="mt-3 rounded-xl bg-gold-soft p-3 text-sm">{loc(w.note)}</p>}
        {w.related && (
          <p className="mt-3 text-sm text-muted">
            {t("lesson.related")}:{" "}
            {w.related.map((r) => (
              <Tr key={r} className="me-2 font-semibold text-ink">
                {VOCAB_BY_ID[r]?.tr}
              </Tr>
            ))}
          </p>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-surface-2 p-3">
            <dt className="text-xs text-muted">{t("vocab.firstSeen")}</dt>
            <dd className="font-semibold">{card ? date(card.firstSeen) : "—"}</dd>
          </div>
          <div className="rounded-xl bg-surface-2 p-3">
            <dt className="text-xs text-muted">{t("vocab.nextReview")}</dt>
            <dd className="font-semibold">{days === null ? t("vocab.notStarted") : days <= 0 ? t("vocab.overdue") : t("vocab.inDays", { n: num(days) })}</dd>
          </div>
          <div className="rounded-xl bg-surface-2 p-3">
            <dt className="text-xs text-muted">{t("vocab.reviews")}</dt>
            <dd className="font-semibold">{num(card?.reps ?? 0)}</dd>
          </div>
          <div className="rounded-xl bg-good-soft p-3">
            <dt className="text-xs text-muted">{t("vocab.correctCount")}</dt>
            <dd className="font-semibold text-good">{num(correct)}</dd>
          </div>
          <div className="rounded-xl bg-bad-soft p-3">
            <dt className="text-xs text-muted">{t("vocab.wrongCount")}</dt>
            <dd className="font-semibold text-bad">{num(wrong)}</dd>
          </div>
        </dl>
        {card && card.history.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1" aria-label="history">
            {card.history.slice(-20).map((l, i) => (
              <span key={i} title={date(l.at)} className={clsx("h-3 w-3 rounded-full", l.grade === 1 ? "bg-bad" : l.grade === 2 ? "bg-gold" : "bg-good")} />
            ))}
          </div>
        )}

        {lessons.length > 0 && (
          <p className="mt-4 text-sm">
            {t("vocab.inLessons")}:{" "}
            {lessons.map((l) => (
              <Link key={l.id} href={`/lesson/${l.id}`} className="me-2 font-semibold text-brand underline-offset-2 hover:underline">
                {l.emoji} {loc(l.title)}
              </Link>
            ))}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className={clsx("btn-ghost", fav && "border-accent text-accent")} onClick={() => toggleFavorite(w.id)} aria-pressed={fav}>
            <Heart size={16} className={fav ? "fill-accent" : ""} /> {t("vocab.favorites")}
          </button>
          {!card && (
            <button type="button" className="btn-soft" onClick={() => useStore.getState().introduceWords([w.id])}>
              {t("vocab.startLearning")}
            </button>
          )}
        </div>
        {user.collections.length > 0 && (
          <div className="mt-4">
            <p className="label">{t("vocab.addTo")}</p>
            <div className="flex flex-wrap gap-2">
              {user.collections.map((c) => {
                const inC = c.words.includes(w.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={inC}
                    className={clsx("chip", inC && "border-brand bg-brand-soft text-brand")}
                    onClick={() =>
                      update((d) => {
                        const col = d.collections.find((x) => x.id === c.id);
                        if (!col) return;
                        col.words = inC ? col.words.filter((x) => x !== w.id) : [...col.words, w.id];
                      })
                    }
                  >
                    {inC ? "✓ " : "+ "}
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function WordCard({ w, onOpen }: { w: VocabItem; onOpen: () => void }) {
  const user = useUser()!;
  const { gloss, t } = useT();
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const fav = user.favorites.includes(w.id);
  return (
    <div className="card relative flex flex-col items-center gap-2 p-4 text-center transition hover:shadow-lift">
      <button type="button" onClick={() => toggleFavorite(w.id)} className="absolute end-2 top-2 grid h-9 w-9 place-items-center rounded-full hover:bg-surface-2" aria-label={t("vocab.favorites")} aria-pressed={fav}>
        <Heart size={16} className={fav ? "fill-accent text-accent" : "text-muted"} />
      </button>
      <button type="button" onClick={onOpen} className="flex flex-col items-center gap-2" aria-label={`${w.tr} — ${t("vocab.details")}`}>
        <Illustration emoji={w.emoji} size="md" />
        <Tr className="text-lg font-bold">{w.tr}</Tr>
        <span className="line-clamp-1 text-sm text-muted">{gloss(w.gloss)}</span>
      </button>
      <div className="mt-auto flex items-center gap-2">
        <AudioButton text={w.tr} size="sm" />
        <MasteryPill m={mastery(user.srs[w.id])} />
      </div>
    </div>
  );
}

type View = { kind: "all" } | { kind: "favorites" } | { kind: "collection"; id: string };

export default function VocabularyPage() {
  const user = useUser()!;
  const { t, loc, num } = useT();
  const update = useStore((s) => s.update);
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [status, setStatus] = useState<Mastery | "all">("all");
  const [level, setLevel] = useState<string>("all");
  const [view, setView] = useState<View>({ kind: "all" });
  const [open, setOpen] = useState<VocabItem | null>(null);
  const [newName, setNewName] = useState("");

  const words = useMemo(() => {
    const needle = fold(q.trim());
    let list = VOCAB;
    if (view.kind === "favorites") list = list.filter((w) => user.favorites.includes(w.id));
    if (view.kind === "collection") {
      const c = user.collections.find((x) => x.id === view.id);
      list = c ? list.filter((w) => c.words.includes(w.id)) : [];
    }
    if (topic !== "all") list = list.filter((w) => w.topic === topic);
    if (level !== "all") list = list.filter((w) => w.level === level);
    if (status !== "all") list = list.filter((w) => mastery(user.srs[w.id]) === status);
    if (needle) list = list.filter((w) => fold(w.tr).includes(needle) || fold(w.gloss.en).includes(needle) || w.gloss.ar.includes(q.trim()));
    return list;
  }, [q, topic, status, view, user, level]);

  const collection = view.kind === "collection" ? user.collections.find((c) => c.id === view.id) : undefined;

  function createCollection() {
    const name = newName.trim();
    if (!name) return;
    const id = newId();
    update((d) => {
      d.collections.push({ id, name, words: [] });
    });
    setNewName("");
    setView({ kind: "collection", id });
  }

  const counts = useMemo(() => {
    const c: Record<Mastery, number> = { new: 0, learning: 0, familiar: 0, mastered: 0 };
    for (const w of VOCAB) c[mastery(user.srs[w.id])]++;
    return c;
  }, [user.srs]);

  return (
    <div>
      <PageHeader title={t("vocab.title")} subtitle={t("vocab.subtitle")} emoji="📚">
        <Link href="/review" className="btn-primary">
          {t("vocab.study")}
        </Link>
      </PageHeader>

      <div className="mb-5 grid grid-cols-4 gap-2">
        {(Object.keys(counts) as Mastery[]).map((m) => (
          <button key={m} type="button" onClick={() => setStatus(status === m ? "all" : m)} aria-pressed={status === m} className={clsx("card p-3 text-center transition", status === m && "ring-2 ring-brand")}>
            <p className="text-xl font-bold">{num(counts[m])}</p>
            <MasteryPill m={m} />
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside aria-label={t("vocab.collections")} className="space-y-4">
          <div className="card p-3">
            <button type="button" className={clsx("flex w-full items-center justify-between rounded-xl px-3 py-2 text-start font-semibold", view.kind === "all" && "bg-brand-soft text-brand")} onClick={() => setView({ kind: "all" })}>
              {t("common.all")} <span className="text-xs text-muted">{num(VOCAB.length)}</span>
            </button>
            <button type="button" className={clsx("flex w-full items-center justify-between rounded-xl px-3 py-2 text-start font-semibold", view.kind === "favorites" && "bg-brand-soft text-brand")} onClick={() => setView({ kind: "favorites" })}>
              <span className="flex items-center gap-2">
                <Heart size={15} /> {t("vocab.favorites")}
              </span>
              <span className="text-xs text-muted">{num(user.favorites.length)}</span>
            </button>
            <p className="label mt-3 px-3">{t("vocab.collections")}</p>
            {user.collections.length === 0 && <p className="px-3 pb-2 text-xs text-muted">{t("vocab.noCollections")}</p>}
            {user.collections.map((c) => (
              <button key={c.id} type="button" className={clsx("flex w-full items-center justify-between rounded-xl px-3 py-2 text-start font-semibold", view.kind === "collection" && view.id === c.id && "bg-brand-soft text-brand")} onClick={() => setView({ kind: "collection", id: c.id })}>
                <span className="truncate">📁 {c.name}</span>
                <span className="text-xs text-muted">{num(c.words.length)}</span>
              </button>
            ))}
            <form
              className="mt-2 flex gap-2 px-1"
              onSubmit={(e) => {
                e.preventDefault();
                createCollection();
              }}
            >
              <input className="input h-10 min-h-0 text-sm" placeholder={t("vocab.collectionName")} value={newName} onChange={(e) => setNewName(e.target.value)} aria-label={t("vocab.newCollection")} maxLength={40} />
              <button type="submit" className="btn-soft h-10 min-h-0 shrink-0 px-3" disabled={!newName.trim()} aria-label={t("vocab.newCollection")}>
                <FolderPlus size={16} />
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <label className="relative min-w-0 sm:min-w-[14rem] sm:flex-1">
              <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="input ps-9" placeholder={t("vocab.search")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("vocab.search")} />
            </label>
            <select className="input sm:w-56" value={topic} onChange={(e) => setTopic(e.target.value as TopicId | "all")} aria-label={t("vocab.topic")}>
              <option value="all">
                {t("vocab.topic")}: {t("common.all")}
              </option>
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.emoji} {loc(tp.title)}
                </option>
              ))}
            </select>
            <select className="input sm:w-40" value={level} onChange={(e) => setLevel(e.target.value)} aria-label={t("vocab.level")}>
              <option value="all">
                {t("vocab.level")}: {t("common.all")}
              </option>
              {LEVELS.map((lv) => (
                <option key={lv} value={lv}>
                  {t("vocab.level")}: {lv}
                </option>
              ))}
            </select>
          </div>

          {collection && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-surface-2 p-3">
              <p className="font-semibold">📁 {collection.name}</p>
              <button
                type="button"
                className="btn-ghost h-9 min-h-0 px-3 text-sm text-bad"
                onClick={() => {
                  if (!confirm(t("vocab.removeCollection") + "?")) return;
                  update((d) => {
                    d.collections = d.collections.filter((c) => c.id !== collection.id);
                  });
                  setView({ kind: "all" });
                }}
              >
                <Trash2 size={14} /> {t("vocab.removeCollection")}
              </button>
            </div>
          )}

          <p className="mb-3 text-sm text-muted">{t("vocab.count", { n: num(words.length) })}</p>
          {words.length === 0 ? (
            <p className="card p-8 text-center text-muted">{collection ? t("vocab.empty") : t("vocab.noResults")}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {words.map((w) => (
                <WordCard key={w.id} w={w} onOpen={() => setOpen(w)} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>{open && <WordDetails w={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}
