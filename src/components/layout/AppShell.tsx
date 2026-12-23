"use client";

import clsx from "clsx";
import { BookOpen, Brain, ClipboardCheck, Flame, GraduationCap, Home, Map, Menu, MessagesSquare, Mic, Settings, Trophy, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { type TKey, useT } from "@/i18n";
import { dueCards, effectiveStreak, todayXP } from "@/lib/progress";
import { showTreasureBag, treasureOf } from "@/lib/treasure";
import { TreasureIcon } from "@/components/ui/TreasureIcon";
import { useStore, useUser } from "@/lib/store";
import { useHydrated } from "../Providers";
import { LanguageSwitcher, Logo, ProgressRing, ThemeToggle } from "../ui/primitives";
import { Sarman } from "@/components/ui/Sarman";

const NAV: { href: string; key: TKey; short?: TKey; icon: typeof Home; mobile?: boolean }[] = [
  { href: "/dashboard", key: "nav.dashboard", icon: Home, mobile: true },
  { href: "/learn", key: "nav.learn", short: "nav.learnShort", icon: Map, mobile: true },
  { href: "/vocabulary", key: "nav.vocabulary", icon: BookOpen },
  { href: "/grammar", key: "nav.grammar", icon: GraduationCap },
  { href: "/speaking", key: "nav.speaking", icon: Mic },
  { href: "/real-life", key: "nav.realLife", short: "nav.realLifeShort", icon: MessagesSquare, mobile: true },
  { href: "/review", key: "nav.review", icon: Brain, mobile: true },
  { href: "/tests", key: "nav.tests", icon: ClipboardCheck },
  { href: "/achievements", key: "nav.achievements", icon: Trophy },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

/** Redirects to /auth or /onboarding when needed. Renders nothing until state is hydrated. */
/** Bottom-bar tabs on phones: all five share one size, alignment and active look. */
const TAB = "group flex min-h-[3.5rem] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-xs font-semibold leading-none transition active:scale-95";
const TAB_ON = "bg-brand-soft text-brand shadow-[inset_0_-2px_0_rgb(var(--gold)/0.7)]";
const TAB_OFF = "text-muted hover:bg-surface-2 hover:text-ink";

export function useAuthGuard({ requireOnboarded = true } = {}) {
  const hydrated = useHydrated();
  const user = useUser();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace("/auth");
    else if (requireOnboarded && !user.profile.onboarded) router.replace("/onboarding");
  }, [hydrated, user, requireOnboarded, router]);
  return hydrated && !!user && (!requireOnboarded || user.profile.onboarded);
}

export function FullScreenLoader() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="flex flex-col items-center gap-3">
        <Sarman mood="happy" size={96} className="animate-bob motion-reduce:animate-none" />
        <div className="h-3 w-24 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full w-1/3 animate-[loader_1s_ease-in-out_infinite] rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
}

function Stats() {
  const user = useUser()!;
  const { t, num } = useT();
  const streak = effectiveStreak(user);
  const goal = Math.min(1, todayXP(user) / user.profile.dailyGoal);
  const simits = treasureOf(user).simit;
  return (
    <div className="flex items-center gap-2">
      <span className="chip border-accent/30 text-accent" title={t("dashboard.streak")}>
        <Flame size={14} className={streak ? "fill-accent" : ""} /> {num(streak)}
      </span>
      <span className="chip border-gold/30 text-gold-ink" title="XP">
        <Zap size={14} className="fill-gold" /> {num(user.xp)}
      </span>
      <Link href="/dashboard" onClick={showTreasureBag} className="chip min-h-9 border-[rgb(196_106_38/0.35)] text-[rgb(140_70_20)] dark:text-[rgb(230_160_95)]" title={t("treasure.title")} aria-label={`${t("treasure.simit")}: ${num(simits)}`}>
        <TreasureIcon kind="simit" size={16} /> {num(simits)}
      </Link>
      <span title={t("dashboard.dailyGoal")}>
        <ProgressRing value={goal} size={34} stroke={4} tone="good">
          <span className="text-[10px] font-bold">{Math.round(goal * 100)}</span>
        </ProgressRing>
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const ok = useAuthGuard();
  const pathname = usePathname();
  const { t } = useT();
  const user = useUser();
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!ok || !user) return <FullScreenLoader />;
  const due = dueCards(user).length;

  const link = (n: (typeof NAV)[number], compact = false) => {
    const active = pathname === n.href || pathname.startsWith(n.href + "/");
    const Icon = n.icon;
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={active ? "page" : undefined}
        title={compact && n.short ? t(n.key) : undefined}
        className={clsx(
          compact ? TAB : "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
          active ? TAB_ON : TAB_OFF,
        )}
      >
        <span className="relative">
          <Icon size={compact ? 22 : 20} strokeWidth={compact && active ? 2.4 : 2} />
          {n.href === "/review" && due > 0 && <span className="absolute -end-2 -top-1.5 rounded-full bg-accent px-1.5 text-[10px] font-bold text-white">{due > 99 ? "99+" : due}</span>}
        </span>
        <span className={clsx(compact && "max-w-[4.5rem] truncate")}>{t(compact && n.short ? n.short : n.key)}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside aria-label={t("nav.menu")} className="sticky top-0 hidden h-dvh flex-col border-e border-line bg-surface/90 px-4 pb-5 pt-0 lg:flex">
        <div className="tile-band -mx-4 mb-5" aria-hidden />
        <Link href="/dashboard" className="mb-6 px-2">
          <Logo />
        </Link>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">{NAV.map((n) => link(n))}</nav>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="mt-3 rounded-xl px-3 py-2 text-start text-sm font-semibold text-muted hover:bg-surface-2"
        >
          {t("nav.logout")}
        </button>
      </aside>

      <div className="min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/95 backdrop-blur">
          <div className="tile-band" aria-hidden />
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
            {/* The bottom bar's "More" opens the menu on phones and tablets, so the top shows the name. */}
            <Link href="/dashboard" className="-ms-1 rounded-xl px-1 lg:hidden" aria-label={t("nav.dashboard")}>
              <Logo />
            </Link>
            <div className="ms-auto flex items-center gap-2">
              <div className="hidden sm:block">
                <Stats />
              </div>
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
          <div className="flex justify-center border-t border-line/60 py-1.5 sm:hidden">
            <Stats />
          </div>
        </header>

        <div className="px-2 pb-24 pt-2 sm:px-4 sm:pt-4 lg:px-6 lg:pb-6 lg:pt-6">
          <main className="paper mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pb-10">{children}</main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-stretch gap-1 border-t border-line bg-surface/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:hidden">
        {NAV.filter((n) => n.mobile).map((n) => link(n, true))}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          className={clsx(TAB, NAV.some((n) => !n.mobile && (pathname === n.href || pathname.startsWith(n.href + "/"))) ? TAB_ON : TAB_OFF)}
        >
          <span className="relative">
            <Menu size={22} />
          </span>
          <span className="max-w-[4.5rem] truncate">{t("nav.more")}</span>
        </button>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <button className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label={t("common.close")} />
          <div className="absolute inset-y-0 start-0 flex w-72 max-w-[85%] flex-col bg-surface p-4 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-surface-2" aria-label={t("common.close")}>
                <X size={20} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">{NAV.map((n) => link(n))}</nav>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="mt-3 rounded-xl px-3 py-2 text-start text-sm font-semibold text-muted hover:bg-surface-2"
            >
              {t("nav.logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
