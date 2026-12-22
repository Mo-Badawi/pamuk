"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { Languages, Moon, Snail, Sun, SunMoon, Volume2 } from "lucide-react";
import { Fragment, useId, useState } from "react";
import type { Locale } from "@/content/types";
import { useT } from "@/i18n";
import { speak } from "@/lib/speech";
import { useStore, useUser } from "@/lib/store";

/** Turkish text: always LTR, Latin font, isolated from surrounding RTL text. */
export function Tr({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <bdi lang="tr" dir="ltr" className={className}>
      {children}
    </bdi>
  );
}

/** Minimal rich text: **bold** and line breaks. Bold segments are bidi-isolated. */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={clsx("space-y-2 leading-relaxed", className)}>
      {text.split("\n").map((line, i) => (
        <p key={i}>
          {line.split(/(\*\*[^*]+\*\*)/g).map((seg, j) =>
            seg.startsWith("**") ? (
              <bdi key={j} className="font-bold text-brand">
                {seg.slice(2, -2)}
              </bdi>
            ) : (
              <Fragment key={j}>{seg}</Fragment>
            ),
          )}
        </p>
      ))}
    </div>
  );
}

// İznik ceramic glazes: turquoise, cobalt, coral, saffron, emerald, tulip pink
const TILE_BG = [
  "from-[#d6efed] to-[#b8e3df] dark:from-[#0f3a40] dark:to-[#0b2a30]",
  "from-[#dfe6f8] to-[#c6d3f2] dark:from-[#1c2a5a] dark:to-[#141f44]",
  "from-[#fbe2d9] to-[#f6caba] dark:from-[#43211c] dark:to-[#321813]",
  "from-[#faefcf] to-[#f3dca0] dark:from-[#3e3114] dark:to-[#2d240e]",
  "from-[#dcf0e2] to-[#c3e4cd] dark:from-[#143a26] dark:to-[#0e2b1c]",
  "from-[#f9e1e7] to-[#f2c9d4] dark:from-[#3f1d29] dark:to-[#2e151e]",
];

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h;
}

/** Illustration tile: an emoji/number on a soft, deterministic gradient. */
export function Illustration({ emoji, size = "md", className }: { emoji: string; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const isText = /^[0-9]+$/.test(emoji);
  const dims = { sm: "h-10 w-10 text-xl rounded-xl", md: "h-16 w-16 text-3xl rounded-2xl", lg: "h-24 w-24 text-5xl rounded-3xl", xl: "h-36 w-36 text-7xl rounded-[2rem]" }[size];
  return (
    <span
      aria-hidden
      className={clsx("grid shrink-0 place-items-center bg-gradient-to-br shadow-inner", TILE_BG[hash(emoji) % TILE_BG.length], dims, className)}
    >
      <span className={clsx(isText && "font-display font-bold text-ink/80", isText && size === "xl" && "text-6xl")}>{emoji}</span>
    </span>
  );
}

export function ProgressBar({ value, className, tone = "brand", label }: { value: number; className?: string; tone?: "brand" | "gold" | "good" | "accent"; label?: string }) {
  const { t } = useT();
  const color = { brand: "bg-gradient-to-r from-brand to-cobalt", gold: "bg-gradient-to-r from-gold to-accent", good: "bg-good", accent: "bg-accent" }[tone];
  return (
    <div className={clsx("h-3.5 w-full overflow-hidden rounded-full bg-surface-2", className)} role="progressbar" aria-label={label ?? t("common.progress")} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={clsx("bar-shine h-full rounded-full", color)} initial={{ width: 0 }} animate={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} />
    </div>
  );
}

export function ProgressRing({ value, size = 64, stroke = 7, children, tone = "brand" }: { value: number; size?: number; stroke?: number; children?: React.ReactNode; tone?: "brand" | "gold" | "good" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = { brand: "stroke-brand", gold: "stroke-gold", good: "stroke-good" }[tone];
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-surface-2" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          className={clsx("fill-none", color)}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/** Plays Turkish audio with the learner's preferred voice; optional slow button. */
export function AudioButton({ text, slow = false, size = "md", label, className }: { text: string; slow?: boolean; size?: "sm" | "md" | "lg"; label?: string; className?: string }) {
  const user = useUser();
  const { t } = useT();
  const [playing, setPlaying] = useState<"n" | "s" | null>(null);
  const rate = user?.settings.ttsRate ?? 0.9;
  const play = (kind: "n" | "s") => {
    setPlaying(kind);
    speak(text, { rate: kind === "s" ? Math.max(0.45, rate * 0.6) : rate, voiceURI: user?.settings.voiceURI, onEnd: () => setPlaying(null) });
  };
  const dims = { sm: "h-9 w-9", md: "h-11 w-11", lg: "h-14 w-14" }[size];
  const icon = { sm: 16, md: 20, lg: 26 }[size];
  return (
    <span className={clsx("inline-flex items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          play("n");
        }}
        aria-label={label ?? `${t("common.listen")}: ${text}`}
        className={clsx("grid place-items-center rounded-full bg-brand text-white shadow-press transition hover:brightness-110 active:translate-y-px dark:text-bg", dims, playing === "n" && "animate-pulse")}
      >
        <Volume2 size={icon} />
      </button>
      {slow && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            play("s");
          }}
          aria-label={`${t("common.slow")}: ${text}`}
          title={t("common.slow")}
          className={clsx("grid place-items-center rounded-full border border-line bg-surface text-brand transition hover:bg-brand-soft", dims, playing === "s" && "animate-pulse")}
        >
          <Snail size={icon - 2} />
        </button>
      )}
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useT();
  const gid = `logo-tile-${useId().replace(/:/g, "")}`;
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgb(var(--brand))" />
            <stop offset="1" stopColor="rgb(var(--cobalt))" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill={`url(#${gid})`} />
        <path d="M20 6l3.6 7.2 7.9-1.6-1.6 7.9L37 23l-7.1 3.5 1.6 7.9-7.9-1.6L20 40l-3.6-7.2-7.9 1.6 1.6-7.9L3 23l7.1-3.5-1.6-7.9 7.9 1.6z" className="fill-white/15" transform="scale(.8) translate(5 0)" />
        <circle cx="17" cy="20" r="7.5" className="fill-none stroke-white" strokeWidth="2.6" />
        <path d="M25.5 15.5l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" className="fill-gold" />
      </svg>
      {!compact && <span className="font-display text-lg font-semibold tracking-tight">{t("app.name")}</span>}
    </span>
  );
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useStore((s) => s.prefs.locale);
  const setLocale = useStore((s) => s.setLocale);
  const { t } = useT();
  return (
    <label className={clsx("relative inline-flex items-center", className)}>
      <span className="sr-only">{t("lang.label")}</span>
      <Languages size={16} className="pointer-events-none absolute start-3 text-muted" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="h-10 appearance-none rounded-xl border border-line bg-surface pe-3 ps-9 text-sm font-semibold text-ink outline-none transition hover:bg-surface-2 focus:border-brand"
      >
        <option value="en">English</option>
        <option value="ar">العربية</option>
        <option value="tr">Türkçe</option>
      </select>
    </label>
  );
}

export function ThemeToggle() {
  const theme = useStore((s) => s.prefs.theme);
  const setTheme = useStore((s) => s.setTheme);
  const { t } = useT();
  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : SunMoon;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      title={`${t("theme.toggle")}: ${t(`theme.${theme}`)}`}
      aria-label={`${t("theme.toggle")}: ${t(`theme.${theme}`)}`}
      className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-ink transition hover:bg-surface-2"
    >
      <Icon size={18} />
    </button>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="h-display text-xl">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, emoji, children }: { title: string; subtitle?: string; emoji?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-4">
        {emoji && <Illustration emoji={emoji} size="md" />}
        <div>
          <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-2xl text-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </header>
  );
}

export function Pill({ children, tone = "muted", className }: { children: React.ReactNode; tone?: "muted" | "brand" | "gold" | "good" | "bad" | "accent"; className?: string }) {
  const tones = {
    muted: "bg-surface-2 text-muted",
    brand: "bg-brand-soft text-brand",
    gold: "bg-gold-soft text-gold-ink",
    good: "bg-good-soft text-good",
    bad: "bg-bad-soft text-bad",
    accent: "bg-accent-soft text-accent",
  };
  return <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold", tones[tone], className)}>{children}</span>;
}

/** "All · A1 · A2" filter chips. `value` null means all levels. */
export function LevelFilter({ levels, value, onChange }: { levels: string[]; value: string | null; onChange: (v: string | null) => void }) {
  const { t } = useT();
  const opts: (string | null)[] = [null, ...levels];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t("vocab.level")}>
      {opts.map((o) => (
        <button key={o ?? "all"} type="button" aria-pressed={value === o} className={clsx("chip", value === o && "border-brand bg-brand-soft text-brand")} onClick={() => onChange(o)}>
          {o ?? t("common.all")}
        </button>
      ))}
    </div>
  );
}
