"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FullScreenLoader, useAuthGuard } from "@/components/layout/AppShell";
import { Illustration, Logo, ProgressBar } from "@/components/ui/primitives";
import type { Locale, NativeLanguage } from "@/content/types";
import { useT } from "@/i18n";
import { useStore, useUser } from "@/lib/store";
import { Sarman, SarmanSays } from "@/components/ui/Sarman";

const REASONS = ["travel", "study", "work", "family", "culture", "living"] as const;
const REASON_EMOJI = { travel: "✈️", study: "🎓", work: "💼", family: "👨‍👩‍👧", culture: "🎬", living: "🏡" };
const GOALS = [
  { v: 10, k: "g10" },
  { v: 20, k: "g20" },
  { v: 30, k: "g30" },
  { v: 50, k: "g50" },
] as const;

export default function Onboarding() {
  const ok = useAuthGuard({ requireOnboarded: false });
  const user = useUser();
  const { t, td } = useT();
  const router = useRouter();
  const setLocale = useStore((s) => s.setLocale);
  const locale = useStore((s) => s.prefs.locale);
  const update = useStore((s) => s.update);
  const [step, setStep] = useState(0);
  const [native, setNative] = useState<NativeLanguage | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [goal, setGoal] = useState(20);

  if (!ok || !user) return <FullScreenLoader />;
  const STEPS = 6;

  const finish = (placement: boolean) => {
    update((d) => {
      d.profile.native = native ?? "other";
      d.profile.reason = reason ?? "";
      d.profile.dailyGoal = goal;
      d.profile.onboarded = true;
    });
    router.replace(placement ? "/exam/placement" : "/lesson/a1-alphabet");
  };

  const card = (selected: boolean) => clsx("tile3d flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-start", selected ? "border-cobalt/60 bg-cobalt-soft [--edge:var(--cobalt)]" : "border-line bg-surface hover:bg-surface-2/70");

  return (
    <main className="paper page-panel px-4 py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Logo compact />
          <ProgressBar value={(step + 1) / STEPS} />
          <span className="shrink-0 text-sm text-muted">{t("onboarding.step", { a: step + 1, b: STEPS })}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="card p-6 sm:p-8">
            {step === 0 && (
              <div className="text-center">
                <SarmanSays mood="wave" size={120} sound className="mx-auto mb-5 w-fit text-start">
                  {t("onboarding.sarmanHi")}
                </SarmanSays>
                <h1 className="h-display text-3xl">{t("onboarding.welcomeTitle")}</h1>
                <p className="mt-3 text-muted">{t("onboarding.welcomeBody")}</p>
              </div>
            )}
            {step === 1 && (
              <div>
                <div className="flex items-center gap-3"><Sarman mood="happy" size={64} /><h1 className="h-display text-2xl">{t("onboarding.uiTitle")}</h1></div>
                <p className="mb-5 mt-1 text-sm text-muted">{t("onboarding.uiBody")}</p>
                <div className="space-y-3">
                  {(["ar", "en", "tr"] as Locale[]).map((l) => (
                    <button key={l} type="button" className={card(locale === l)} onClick={() => setLocale(l)}>
                      <span className="text-2xl">{l === "ar" ? "🌙" : l === "en" ? "🔤" : "🇹🇷"}</span>
                      <span className="text-lg font-semibold">{t(`lang.${l}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <div className="flex items-center gap-3"><Sarman mood="think" size={64} /><h1 className="h-display text-2xl">{t("onboarding.nativeTitle")}</h1></div>
                <p className="mb-5 mt-1 text-sm text-muted">{t("onboarding.nativeBody")}</p>
                <div className="space-y-3">
                  {(["ar", "en", "other"] as NativeLanguage[]).map((n) => (
                    <button key={n} type="button" className={card(native === n)} onClick={() => setNative(n)}>
                      <span className="text-2xl">{n === "ar" ? "🌙" : n === "en" ? "🔤" : "🌐"}</span>
                      <span className="text-lg font-semibold">{t(n === "ar" ? "onboarding.nativeAr" : n === "en" ? "onboarding.nativeEn" : "onboarding.nativeOther")}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <div className="flex items-center gap-3 mb-5"><Sarman mood="happy" size={64} /><h1 className="h-display text-2xl">{t("onboarding.reasonTitle")}</h1></div>
                <div className="grid grid-cols-2 gap-3">
                  {REASONS.map((r) => (
                    <button key={r} type="button" className={clsx(card(reason === r), "flex-col text-center")} onClick={() => setReason(r)}>
                      <span className="text-3xl">{REASON_EMOJI[r]}</span>
                      <span className="text-sm font-semibold">{td(`onboarding.reasons.${r}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 4 && (
              <div>
                <div className="flex items-center gap-3"><Sarman mood="cheer" size={64} /><h1 className="h-display text-2xl">{t("onboarding.goalTitle")}</h1></div>
                <p className="mb-5 mt-1 text-sm text-muted">{t("onboarding.goalBody")}</p>
                <div className="space-y-3">
                  {GOALS.map((g) => (
                    <button key={g.v} type="button" className={card(goal === g.v)} onClick={() => setGoal(g.v)}>
                      <span className="text-2xl">{g.v >= 50 ? "🚀" : g.v >= 30 ? "🔥" : g.v >= 20 ? "⭐" : "🌱"}</span>
                      <span className="font-semibold">{td(`onboarding.goals.${g.k}`)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 5 && (
              <div>
                <div className="flex items-center gap-3 mb-5"><Sarman mood="think" size={64} /><h1 className="h-display text-2xl">{t("onboarding.levelTitle")}</h1></div>
                <div className="space-y-3">
                  <button type="button" className={card(false)} onClick={() => finish(false)}>
                    <Illustration emoji="🌱" size="md" />
                    <span>
                      <span className="block text-lg font-bold">{t("onboarding.levelBeginner")}</span>
                      <span className="text-sm text-muted">{t("onboarding.levelBeginnerBody")}</span>
                    </span>
                  </button>
                  <button type="button" className={card(false)} onClick={() => finish(true)}>
                    <Illustration emoji="🧭" size="md" />
                    <span>
                      <span className="block text-lg font-bold">{t("onboarding.levelPlacement")}</span>
                      <span className="text-sm text-muted">{t("onboarding.levelPlacementBody")}</span>
                    </span>
                  </button>
                </div>
              </div>
            )}
            {step < 5 && (
              <div className="mt-8 flex justify-between gap-3">
                <button type="button" className="btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
                  {t("common.back")}
                </button>
                <button type="button" className="btn-primary px-8" disabled={(step === 2 && !native) || (step === 3 && !reason)} onClick={() => setStep((s) => s + 1)}>
                  {step === 0 ? t("common.start") : t("common.next")}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
