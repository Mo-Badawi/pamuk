"use client";

import clsx from "clsx";
import { Cloud, CloudOff, Download, LogOut, Play, RotateCcw, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/ui/primitives";
import { VoiceNotice } from "@/components/ui/VoiceNotice";
import type { Locale, NativeLanguage } from "@/content/types";
import { useT } from "@/i18n";
import type { ThemePref } from "@/lib/model";
import { chime, speak, useTurkishVoices } from "@/lib/speech";
import { type SarmanStyle, type Phrase, sarmanSpeak, sarmanVoiceChoice, pickLine, setSarmanEnabled, setSarmanOwnVoice, setSarmanStyle } from "@/lib/sarman-voice";
import { Sarman } from "@/components/ui/Sarman";
import { SARMAN_CLIPS } from "@/lib/sarman-clips";
import { cloudEnabled } from "@/lib/cloud";
import { useAccount, useStore, useUser } from "@/lib/store";

function Row({ label, children, htmlFor, hint }: { label: string; children: React.ReactNode; htmlFor?: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-2 border-b border-line py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="font-semibold">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      </div>
      <div className="sm:w-72">{children}</div>
    </div>
  );
}

function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-surface-2 p-1">
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)} className={clsx("flex-1 rounded-lg px-2 py-1.5 text-sm font-semibold transition", value === o.v ? "bg-surface text-ink shadow-card ring-1 ring-brand/50" : "text-muted hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function SettingsPage() {
  const user = useUser()!;
  const account = useAccount();
  const router = useRouter();
  const { t, date, pct, locale } = useT();
  const prefs = useStore((s) => s.prefs);
  const setLocale = useStore((s) => s.setLocale);
  const setTheme = useStore((s) => s.setTheme);
  const update = useStore((s) => s.update);
  const resetProgress = useStore((s) => s.resetProgress);
  const logout = useStore((s) => s.logout);
  const deleteAccount = useStore((s) => s.deleteAccount);
  const sync = useStore((s) => s.sync);
  const [deleting, setDeleting] = useState(false);
  const pushToast = useStore((s) => s.pushToast);
  const { voices, supported } = useTurkishVoices();
  const [name, setName] = useState(user.profile.name);
  const [heard, setHeard] = useState<Phrase | null>(null);

  function exportData() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: "sarman", version: 1, data: user }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `turkish-academy-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={t("settings.title")} emoji="⚙️" />

      <section className="card px-5">
        <h2 className="h-display pt-5 text-xl">{t("settings.profile")}</h2>
        <Row label={t("settings.name")} htmlFor="name">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const n = name.trim();
              if (!n) return;
              update((d) => {
                d.profile.name = n;
              });
              pushToast({ kind: "info", title: t("settings.saved"), emoji: "✅" });
            }}
          >
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            <button type="submit" className="btn-soft shrink-0" disabled={!name.trim() || name.trim() === user.profile.name}>
              {t("common.save")}
            </button>
          </form>
        </Row>
        <Row label={t("settings.native")}>
          <Segmented<NativeLanguage>
            value={user.profile.native}
            options={[
              { v: "ar", label: "العربية" },
              { v: "en", label: "English" },
              { v: "other", label: t("onboarding.nativeOther") },
            ]}
            onChange={(v) =>
              update((d) => {
                d.profile.native = v;
              })
            }
          />
        </Row>
        <Row label={t("settings.uiLang")}>
          <Segmented<Locale>
            value={prefs.locale}
            options={[
              { v: "ar", label: "العربية" },
              { v: "en", label: "English" },
              { v: "tr", label: "Türkçe" },
            ]}
            onChange={setLocale}
          />
        </Row>
        <Row label={t("settings.theme")}>
          <Segmented<ThemePref>
            value={prefs.theme}
            options={[
              { v: "light", label: t("theme.light") },
              { v: "dark", label: t("theme.dark") },
              { v: "system", label: t("theme.system") },
            ]}
            onChange={setTheme}
          />
        </Row>
        <Row label={t("settings.goal")}>
          <Segmented<number>
            value={user.profile.dailyGoal}
            options={[10, 20, 30, 50].map((v) => ({ v, label: String(v) }))}
            onChange={(v) =>
              update((d) => {
                d.profile.dailyGoal = v;
              })
            }
          />
        </Row>
        <p className="pb-4 text-xs text-muted">{t("settings.motion")}</p>
      </section>

      <section className="card px-5">
        <h2 className="h-display pt-5 text-xl">{t("settings.audio")}</h2>
        <div className="pt-3">
          <VoiceNotice />
        </div>
        <Row label={`${t("settings.ttsRate")} (${user.settings.ttsRate.toFixed(2)}×)`} htmlFor="rate">
          <input
            id="rate"
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={user.settings.ttsRate}
            onChange={(e) =>
              update((d) => {
                d.settings.ttsRate = Number(e.target.value);
              })
            }
            className="h-8 w-full cursor-pointer accent-[rgb(var(--brand))]"
          />
        </Row>
        <Row label={t("settings.voice")} htmlFor="voice">
          {supported && voices.length ? (
            <select
              id="voice"
              className="input"
              value={user.settings.voiceURI ?? ""}
              onChange={(e) =>
                update((d) => {
                  d.settings.voiceURI = e.target.value || undefined;
                })
              }
            >
              <option value="">{t("settings.voiceAuto")}</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-muted">{t("settings.noVoices")}</p>
          )}
        </Row>
        <Row label={t("settings.test")}>
          <button type="button" className="btn-soft w-full" onClick={() => speak("Merhaba! Türkçe öğreniyorum. Çok güzel!", { rate: user.settings.ttsRate, voiceURI: user.settings.voiceURI })}>
            <Play size={16} /> Merhaba! Türkçe öğreniyorum.
          </button>
        </Row>
        <Row label={t("settings.sfx")} hint={t("settings.sfxHint")}>
          <Segmented<"on" | "off">
            value={user.settings.sfx ? "on" : "off"}
            options={[
              { v: "on", label: t("settings.on") },
              { v: "off", label: t("settings.off") },
            ]}
            onChange={(v) => {
              update((d) => {
                d.settings.sfx = v === "on";
              });
              if (v === "on") setTimeout(() => chime("good"), 50);
            }}
          />
        </Row>
        <Row label={t("settings.sarman")} hint={t("settings.sarmanHint")}>
          <Segmented<"on" | "off">
            value={(user.settings.pamuk ?? true) ? "on" : "off"}
            options={[
              { v: "on", label: t("settings.on") },
              { v: "off", label: t("settings.off") },
            ]}
            onChange={(v) => {
              update((d) => {
                d.settings.pamuk = v === "on";
              });
              if (v === "on") {
                setSarmanEnabled(true);
                sarmanSpeak(pickLine("hello"));
              }
            }}
          />
        </Row>
        <Row label={t("settings.sarmanStyle")} hint={t("settings.sarmanStyleHint")}>
          <Segmented<SarmanStyle>
            value={user.settings.pamukStyle ?? "kitten"}
            options={[
              { v: "kitten", label: t("settings.styleKitten") },
              { v: "girl", label: t("settings.styleGirl") },
              { v: "natural", label: t("settings.styleNatural") },
            ]}
            onChange={(v) => {
              update((d) => {
                d.settings.pamukStyle = v;
              });
              // Apply now so the sample already uses the new style.
              setSarmanStyle(v);
              const p = pickLine("hello");
              setHeard(p);
              sarmanSpeak(p);
            }}
          />
        </Row>
        {voices.length > 1 && !SARMAN_CLIPS.length && (
          <Row label={t("settings.sarmanVoice")} hint={t("settings.sarmanVoiceHint")} htmlFor="sarman-voice">
            <select
              id="sarman-voice"
              className="input"
              value={user.settings.pamukVoiceURI ?? ""}
              onChange={(e) => {
                const uri = e.target.value || undefined;
                update((d) => {
                  d.settings.pamukVoiceURI = uri;
                });
                setSarmanOwnVoice(uri);
                const p = pickLine("hello");
                setHeard(p);
                sarmanSpeak(p);
              }}
            >
              <option value="">{t("settings.sarmanVoiceAuto")}</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          </Row>
        )}
        <Row label={`${t("settings.volume")} (${pct(user.settings.volume ?? 1)})`} htmlFor="volume">
          <input
            id="volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={user.settings.volume ?? 1}
            onChange={(e) =>
              update((d) => {
                d.settings.volume = Number(e.target.value);
              })
            }
            className="h-8 w-full cursor-pointer accent-[rgb(var(--brand))]"
          />
        </Row>
        <Row label={t("settings.testSarman")}>
          <div className="space-y-2">
            <button
              type="button"
              data-test-sarman
              className="btn-soft flex w-full items-center gap-2"
              disabled={!(user.settings.pamuk ?? true)}
              onClick={() => {
                const p = pickLine("correct");
                setHeard(p);
                sarmanSpeak(p);
              }}
            >
              <Sarman mood="cheer" size={34} interactive={false} still />
              <span className="flex-1 text-start">
                <span lang="tr" className="font-bold">
                  {heard ? heard.tr : "Aferin!"}
                </span>{" "}
                <span className="text-sm text-muted">{heard ? (locale === "ar" ? heard.ar : heard.en) : ""}</span>
              </span>
              <Play size={16} />
            </button>
            <p className="text-xs text-muted" data-voice-status>
              {SARMAN_CLIPS.length ? t("settings.sarmanRecorded") : voices.length ? t("settings.sarmanUses", { voice: sarmanVoiceChoice()?.name ?? voices[0].name }) : t("settings.sarmanDefault")}
            </p>
          </div>
        </Row>
        <p className="pb-4 text-xs text-muted">{t("settings.iosHint")}</p>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="h-display text-xl">{t("settings.account")}</h2>
        <p className="text-sm">
          <span className="font-semibold">{account?.cloud ? t("settings.cloudAccount") : account?.guest ? t("settings.guestAccount") : t("settings.localAccount")}</span>
          {account?.email && (
            <span className="text-muted" dir="ltr">
              {" "}
              · {account.email}
            </span>
          )}
        </p>
        <p className="text-sm text-muted">{t("settings.memberSince", { date: date(user.profile.startedAt) })}</p>
        {account?.cloud ? (
          <p data-testid="sync-status" data-status={sync.status} className={clsx("flex items-center gap-2 text-sm", sync.status === "offline" || sync.status === "signedOut" ? "text-bad" : "text-muted")}>
            {sync.status === "offline" || sync.status === "signedOut" ? <CloudOff size={16} /> : <Cloud size={16} />}
            {sync.status === "saving"
              ? t("settings.syncSaving")
              : sync.status === "offline"
                ? t("settings.syncOffline")
                : sync.status === "signedOut"
                  ? t("settings.syncSignedOut")
                  : sync.at
                    ? t("settings.syncSynced", { time: new Date(sync.at).toLocaleTimeString(document.documentElement.lang || undefined, { hour: "2-digit", minute: "2-digit" }) })
                    : t("auth.cloudNote")}
          </p>
        ) : (
          <p className="text-xs text-muted">{t("auth.localNote")}</p>
        )}
        {cloudEnabled && account?.guest && (
          <button type="button" className="btn-primary" onClick={() => router.push("/auth?mode=register&upgrade=1")}>
            <UserPlus size={16} /> {t("settings.upgrade")}
          </button>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={exportData}>
            <Download size={16} /> {t("settings.export")}
          </button>
          <button
            type="button"
            className="btn-ghost text-bad"
            onClick={() => {
              if (!confirm(t("settings.resetConfirm"))) return;
              resetProgress();
              pushToast({ kind: "info", title: t("settings.resetDone"), emoji: "🧹" });
            }}
          >
            <RotateCcw size={16} /> {t("settings.reset")}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              await logout();
              router.replace("/");
            }}
          >
            <LogOut size={16} /> {t("nav.logout")}
          </button>
          {account && !account.guest && (
            <button
              type="button"
              className="btn-ghost text-bad"
              disabled={deleting}
              onClick={async () => {
                if (!confirm(t("settings.deleteConfirm"))) return;
                setDeleting(true);
                const r = await deleteAccount(() => window.prompt(t("settings.deletePassword")));
                setDeleting(false);
                if (r === "cancelled") return;
                if (r !== "ok") return pushToast({ kind: "info", title: t(r === "wrong" ? "settings.deleteWrong" : "settings.deleteFailed"), emoji: "⚠️" });
                pushToast({ kind: "info", title: t("settings.deleted"), emoji: "👋" });
                router.replace("/");
              }}
            >
              <Trash2 size={16} /> {t("settings.deleteAccount")}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
