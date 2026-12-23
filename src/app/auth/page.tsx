"use client";

import { Info } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useHydrated } from "@/components/Providers";
import { LanguageSwitcher, Logo, ThemeToggle } from "@/components/ui/primitives";
import { useT } from "@/i18n";
import { cloudEnabled, cloudRequestReset, googleSignInMode } from "@/lib/cloud";
import { useAccount, useStore, useUser } from "@/lib/store";
import { Sarman } from "@/components/ui/Sarman";

type Mode = "login" | "register" | "forgot";

function AuthForm() {
  const { t } = useT();
  const params = useSearchParams();
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useUser();
  const account = useAccount();
  const register = useStore((s) => s.register);
  const login = useStore((s) => s.login);
  const loginWithGoogle = useStore((s) => s.loginWithGoogle);
  const finishGoogleRedirect = useStore((s) => s.finishGoogleRedirect);
  const guest = useStore((s) => s.continueAsGuest);
  const pushToast = useStore((s) => s.pushToast);
  const initial = params.get("mode");
  const [mode, setMode] = useState<Mode>(initial === "register" || initial === "forgot" ? initial : "login");
  // A guest turning their progress into an account (cloud only).
  const upgrade = cloudEnabled && params.get("upgrade") === "1" && !!account?.guest;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // The page can stay mounted while ?mode= changes.
  useEffect(() => {
    if (initial === "register" || initial === "forgot" || initial === "login") {
      setMode(initial);
      setError(null);
      setInfo(null);
    }
  }, [initial]);

  useEffect(() => {
    if (hydrated && user && !upgrade) router.replace(user.profile.onboarded ? "/dashboard" : "/onboarding");
  }, [hydrated, user, router, upgrade]);

  // Coming back from Google's page (redirect sign-in in the installed Android app).
  useEffect(() => {
    if (!hydrated || !cloudEnabled) return;
    let alive = true;
    void finishGoogleRedirect().then((r) => {
      if (!alive || !r) return;
      if (r === "ok") {
        if (upgrade) router.replace("/dashboard");
      } else if (r !== "cancelled") fail(r);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const go = (m: Mode) => (setMode(m), setError(null), setInfo(null));
  const fail = (r: string) =>
    setError(
      r === "exists" ? t(cloudEnabled ? "auth.errExistsCloud" : "auth.errExists") : r === "wrong" ? t("auth.errWrong") : r === "offline" ? t("auth.errOffline") : t("auth.errServer"),
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === "register" && !name.trim()) return setError(t("auth.errName"));
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(t("auth.errEmail"));
    if (mode === "forgot") {
      setBusy(true);
      const r = await cloudRequestReset(email.trim().toLowerCase());
      setBusy(false);
      return r === "ok" ? setInfo(t("auth.forgotSent")) : setError(t("auth.errOffline"));
    }
    if (password.length < 6) return setError(t("auth.errPassword"));
    setBusy(true);
    const r = mode === "register" ? await register(name, email, password) : await login(email, password);
    setBusy(false);
    if (r === "ok") {
      if (upgrade) router.replace("/dashboard");
      return;
    }
    fail(r);
  }

  async function google() {
    setError(null);
    setInfo(null);
    if (googleSignInMode() === "unavailable") {
      // iPhone home-screen app: Google's sign-in can't finish here (see cloud.ts) — say what works instead.
      setInfo(t("auth.googleIosApp"));
      return;
    }
    setBusy(true);
    const r = await loginWithGoogle();
    if (r === "redirecting") return; // the page is leaving for Google
    setBusy(false);
    if (r === "ok") {
      if (upgrade) router.replace("/dashboard");
      return;
    }
    if (r !== "cancelled") fail(r);
  }

  const title = mode === "login" ? t("auth.loginTitle") : mode === "register" ? (upgrade ? t("auth.upgradeTitle") : t("auth.registerTitle")) : t("auth.forgotTitle");

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="fixed end-4 top-4 flex gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex justify-center">
          <Logo />
        </Link>
        <div aria-hidden className="relative z-10 -mb-4 flex justify-center">
          <Sarman mood={mode === "register" ? "cheer" : "wave"} size={92} />
        </div>
        <div className="card p-6 sm:p-8">
          <>
              <h1 className="h-display mb-6 text-center text-3xl">{title}</h1>
              {upgrade && mode === "register" && <p className="-mt-3 mb-5 text-center text-sm text-muted">{t("auth.upgradeNote")}</p>}
              <form onSubmit={submit} className="space-y-4" noValidate>
                {mode === "register" && (
                  <div>
                    <label className="label" htmlFor="name">
                      {t("auth.name")}
                    </label>
                    <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </div>
                )}
                {(
                  <div>
                    <label className="label" htmlFor="email">
                      {t("auth.email")}
                    </label>
                    <input id="email" type="email" dir="ltr" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </div>
                )}
                {mode !== "forgot" && (
                  <div>
                    <label className="label" htmlFor="password">
                      {t("auth.password")}
                    </label>
                    <input id="password" type="password" dir="ltr" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                  </div>
                )}
                {error && (
                  <p className="rounded-xl bg-bad-soft px-3 py-2 text-sm font-medium text-bad" role="alert">
                    {error}
                  </p>
                )}
                {info && (
                  <p className="rounded-xl bg-good-soft px-3 py-2 text-sm font-medium text-good" role="status">
                    {info}
                  </p>
                )}
                <button type="submit" className="btn-primary w-full" disabled={busy}>
                  {mode === "login" ? t("auth.login") : mode === "register" ? t("auth.register") : t("auth.forgotSend")}
                </button>
              </form>
              {mode === "login" && cloudEnabled && (
                <button type="button" className="mt-3 w-full text-center text-sm text-muted hover:text-ink" onClick={() => go("forgot")}>
                  {t("auth.forgot")}
                </button>
              )}
              {(mode === "login" || mode === "register") && !upgrade && (
                <button type="button" className="mt-4 w-full text-center text-sm font-semibold text-brand" onClick={() => go(mode === "login" ? "register" : "login")}>
                  {mode === "login" ? t("auth.toRegister") : t("auth.toLogin")}
                </button>
              )}
              {mode === "forgot" && (
                <button type="button" className="mt-4 w-full text-center text-sm font-semibold text-brand" onClick={() => go("login")}>
                  {t("auth.backToLogin")}
                </button>
              )}

              {cloudEnabled && (mode === "login" || mode === "register") && (
                <>
                  <div className="my-5 flex items-center gap-3 text-xs text-muted">
                    <span className="h-px flex-1 bg-line" /> {t("common.or")} <span className="h-px flex-1 bg-line" />
                  </div>
                  <button type="button" className="btn-ghost w-full" disabled={busy} onClick={google} data-testid="google">
                    <GoogleMark /> {t("auth.google")}
                  </button>
                </>
              )}
              {(mode === "login" || mode === "register") && !upgrade && (
                <>
                  <div className="my-6 flex items-center gap-3 text-xs text-muted">
                    <span className="h-px flex-1 bg-line" /> {t("common.or")} <span className="h-px flex-1 bg-line" />
                  </div>
                  <div className="flex gap-2">
                    <input className="input" placeholder={t("auth.guestName")} value={guestName} onChange={(e) => setGuestName(e.target.value)} aria-label={t("auth.guestName")} />
                    <button type="button" className="btn-ghost shrink-0" onClick={() => guest(guestName)}>
                      {t("auth.guest")}
                    </button>
                  </div>
                </>
              )}
              <p className="mt-6 flex gap-2 rounded-xl bg-surface-2 p-3 text-xs text-muted">
                <Info size={14} className="mt-0.5 shrink-0" /> {cloudEnabled ? t("auth.cloudNote") : t("auth.localNote")}
              </p>
          </>
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}
