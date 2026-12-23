"use client";

import { motion } from "framer-motion";
import { ArrowRight, AudioLines, BrainCircuit, Eye, Languages, MapPinned, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useHydrated } from "@/components/Providers";
import { Scene } from "@/components/illustrations/Scenes";
import { Skyline } from "@/components/illustrations/Skyline";
import { Sarman } from "@/components/ui/Sarman";
import { AudioButton, LanguageSwitcher, Logo, ThemeToggle, Tr } from "@/components/ui/primitives";
import { LEVEL_INFO, ROADMAP, UNITS } from "@/content/curriculum";
import { useT } from "@/i18n";
import { useUser } from "@/lib/store";

const DEMO = [
  { piece: "ev", en: "house", ar: "بيت" },
  { piece: "ler", en: "houses", ar: "بيوت" },
  { piece: "im", en: "my houses", ar: "بيوتي" },
  { piece: "de", en: "in my houses", ar: "في بيوتي" },
];

function AgglutinationDemo() {
  const { t, locale } = useT();
  const [n, setN] = useState(1);
  const word = DEMO.slice(0, n).map((d) => d.piece).join("");
  const meaning = locale === "ar" ? DEMO[n - 1].ar : DEMO[n - 1].en;
  const colors = ["bg-surface-2 text-ink", "bg-accent-soft text-accent", "bg-gold-soft text-gold-ink", "bg-brand-soft text-brand"];
  return (
    <div className="card relative overflow-hidden p-6">
      <button type="button" onClick={() => setN((x) => (x >= DEMO.length ? 1 : x + 1))} className="mt-4 flex w-full flex-wrap items-center justify-center gap-1.5 py-4" dir="ltr" lang="tr" aria-label={t("landing.demoCaption")}>
        {DEMO.slice(0, n).map((d, i) => (
          <motion.span key={d.piece} layout initial={{ y: -24, opacity: 0, scale: 0.7 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 20 }} className={`tile3d rounded-2xl px-3.5 py-2.5 text-3xl font-extrabold sm:text-4xl ${colors[i]}`}>
            {d.piece}
          </motion.span>
        ))}
      </button>
      <div className="flex items-center justify-center gap-3">
        <Tr className="text-xl font-semibold">{word}</Tr>
        <AudioButton text={word} size="sm" />
        <span className="text-muted">= {meaning}</span>
      </div>
    </div>
  );
}

const FEATURE_TONES = ["bg-brand-soft text-brand-ink dark:text-brand", "bg-accent-soft text-accent-ink dark:text-accent", "bg-cobalt-soft text-cobalt-ink dark:text-cobalt", "bg-gold-soft text-gold-ink", "bg-good-soft text-good-ink dark:text-good", "bg-pink-soft text-pink-ink dark:text-pink"];

export default function Landing() {
  const { t, loc } = useT();
  const user = useUser();
  const hydrated = useHydrated();
  const signedIn = hydrated && !!user;
  const features = [
    { icon: Languages, t: t("landing.f1t"), d: t("landing.f1d") },
    { icon: AudioLines, t: t("landing.f2t"), d: t("landing.f2d") },
    { icon: Eye, t: t("landing.f3t"), d: t("landing.f3d") },
    { icon: BrainCircuit, t: t("landing.f4t"), d: t("landing.f4d") },
    { icon: MapPinned, t: t("landing.f5t"), d: t("landing.f5d") },
    { icon: ShieldCheck, t: t("landing.f6t"), d: t("landing.f6d") },
  ];
  const startHref = signedIn ? "/dashboard" : "/auth?mode=register";

  return (
    <main className="paper page-panel overflow-clip">
      <header className="sticky top-0 z-30 border-b-2 border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Logo />
          <div className="ms-auto flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <ThemeToggle />
            <Link href={signedIn ? "/dashboard" : "/auth"} className="btn-ghost hidden min-h-10 px-4 sm:inline-flex">
              {signedIn ? t("nav.dashboard") : t("auth.login")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero: Istanbul from the water, with Sarman on the quay */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative order-2 lg:order-1">
          <div className="overflow-hidden rounded-[2rem] border-2 border-line shadow-edge">
            <Skyline />
          </div>
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, type: "spring", stiffness: 220, damping: 14 }} className="absolute -bottom-8 start-2 sm:-bottom-10 sm:start-6">
            <Sarman mood="wave" size={196} className="scale-[0.78] sm:scale-100 ltr:origin-bottom-left rtl:origin-bottom-right" />
          </motion.div>
        </motion.div>
        <div className="order-1 text-center lg:order-2 lg:text-start">
          <p className="chip mb-5 border-brand/30 text-brand">{t("landing.eyebrow")}</p>
          <h1 className="h-display text-4xl leading-[1.08] sm:text-5xl lg:text-[3.5rem]">{t("landing.title")}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted lg:mx-0">{t("landing.subtitle")}</p>
          <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3 lg:mx-0">
            <Link href={startHref} className="btn-primary h-14 text-base">
              {signedIn ? t("dashboard.continueLearning") : t("landing.ctaStart")} <ArrowRight size={18} className="rtl:rotate-180" />
            </Link>
            {!signedIn && (
              <Link href="/auth" className="btn-ghost h-14 text-base">
                {t("landing.ctaLogin")}
              </Link>
            )}
          </div>
          <LanguageSwitcher className="mx-auto mt-6 sm:hidden" />
        </div>
      </section>

      {/* Turkish words click together */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 lg:grid-cols-2">
        <div className="text-center lg:text-start">
          <h2 className="h-display text-3xl text-brand sm:text-4xl">{t("landing.demoTitle")}</h2>
          <p className="mt-3 text-lg text-muted">{t("landing.demoCaption")}</p>
        </div>
        <AgglutinationDemo />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="h-display mb-8 text-center text-3xl sm:text-4xl">{t("landing.featuresTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card p-6">
              <span className={`mb-4 grid h-14 w-14 place-items-center rounded-2xl ${FEATURE_TONES[i % FEATURE_TONES.length]}`}>
                <f.icon size={26} strokeWidth={2.4} />
              </span>
              <h3 className="mb-1.5 text-lg font-extrabold">{f.t}</h3>
              <p className="text-sm leading-relaxed text-muted">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Postcards from the journey */}
      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="h-display text-center text-3xl sm:text-4xl">{t("landing.pathTitle")}</h2>
          <p className="mb-8 mt-2 text-center text-muted">{t("landing.pathSubtitle")}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UNITS.filter((u) => u.order === 1).map((u, i) => (
              <motion.div key={u.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="card overflow-hidden">
                <Scene scene={u.scene} className="h-32" />
                <div className="p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-brand">
                    {u.level} · {LEVEL_INFO[u.level] ? loc(LEVEL_INFO[u.level]!.title) : ""}
                  </p>
                  <h3 className="h-display text-xl">{loc(u.destination)}</h3>
                  <p className="mt-1 text-sm text-muted">{LEVEL_INFO[u.level] ? loc(LEVEL_INFO[u.level]!.summary) : loc(u.title)}</p>
                </div>
              </motion.div>
            ))}
          </div>
          {ROADMAP.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {ROADMAP.map((r) => (
                <span key={r.level} className="chip">
                  {r.level} · {loc(r.title)} — {t("learn.inDevelopment")}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h2 className="h-display text-3xl">{t("landing.honestTitle")}</h2>
        <p className="mt-4 leading-relaxed text-muted">{t("landing.honestBody")}</p>
      </section>

      {/* Final call to action */}
      <section className="mx-4 mb-10 overflow-hidden rounded-[2rem] bg-brand px-6 py-10 text-center text-white sm:mx-auto sm:max-w-4xl dark:text-[rgb(var(--bg))]">
        <Sarman mood="cheer" size={160} className="mx-auto" />
        <h2 className="h-display mt-3 text-3xl sm:text-4xl">{t("landing.title")}</h2>
        <Link href={startHref} className="btn mt-6 h-14 bg-white px-10 text-base text-brand-ink [--edge:var(--brand-ink)] hover:brightness-95 dark:bg-[rgb(var(--bg))] dark:text-brand">
          {signedIn ? t("dashboard.continueLearning") : t("landing.ctaStart")}
        </Link>
      </section>

      <footer className="border-t-2 border-line py-8 text-center text-sm text-muted">{t("landing.footer")}</footer>
    </main>
  );
}
