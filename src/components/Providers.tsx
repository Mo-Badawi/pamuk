"use client";

import { setSarmanEnabled, setSarmanOwnVoice, setSarmanStyle, setSarmanVoice, setSarmanVolume } from "@/lib/sarman-voice";
import { MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { RTL } from "@/i18n";
import { cloudEnabled, cloudUser } from "@/lib/cloud";
import { setSfxEnabled, setSfxVolume } from "@/lib/sfx";
import { pullSync, useStore, useUser } from "@/lib/store";
import { Toaster } from "./ui/Toaster";

/** True once persisted state has been loaded from storage (client only). */
export function useHydrated(): boolean {
  const [h, setH] = useState(false);
  useEffect(() => {
    const p = useStore.persist;
    if (p.hasHydrated()) setH(true);
    const unsub = p.onFinishHydration(() => setH(true));
    return unsub;
  }, []);
  return h;
}

function DocumentSync() {
  const { locale, theme } = useStore((s) => s.prefs);
  const hydrated = useHydrated();
  useEffect(() => {
    void useStore.persist.rehydrate();
    // Another tab saved: reload from storage, so this tab never writes stale
    // data over progress made there.
    const onStorage = (e: StorageEvent) => {
      if (e.key === useStore.persist.getOptions().name) void useStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!hydrated) return; // keep the attributes set by the boot script until saved prefs are loaded
    const el = document.documentElement;
    el.lang = locale;
    el.dir = RTL[locale] ? "rtl" : "ltr";
  }, [locale, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, hydrated]);
  return null;
}

/** Keep the sound-effects switch in step with the signed-in learner's setting. */
function SfxSync() {
  const user = useUser();
  const on = user?.settings.sfx ?? true;
  const voice = user?.settings.voiceURI;
  const sarman = user?.settings.pamuk ?? true;
  const volume = user?.settings.volume ?? 1;
  const style = user?.settings.pamukStyle;
  const own = user?.settings.pamukVoiceURI;
  useEffect(() => setSfxEnabled(on), [on]);
  useEffect(() => setSarmanStyle(style), [style]);
  useEffect(() => setSarmanOwnVoice(own), [own]);
  useEffect(() => setSarmanVoice(voice), [voice]);
  useEffect(() => setSarmanEnabled(sarman), [sarman]);
  useEffect(() => {
    setSfxVolume(volume);
    setSarmanVolume(volume);
  }, [volume]);
  return null;
}

/** Cloud accounts: check the session and pull progress saved on other devices. */
function CloudSync() {
  const hydrated = useHydrated();
  const started = useRef(false);
  useEffect(() => {
    if (!cloudEnabled || !hydrated || started.current) return;
    started.current = true;
    void (async () => {
      const st = useStore.getState();
      const id = st.currentId;
      if (!id || !st.accounts[id]?.cloud) return;
      const u = await cloudUser();
      if (!u || u.id !== id) {
        useStore.setState({ sync: { status: "signedOut" } });
        return;
      }
      await pullSync();
    })();
  }, [hydrated]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <DocumentSync />
      <SfxSync />
      <CloudSync />
      {children}
      <Toaster />
    </MotionConfig>
  );
}
