"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useT } from "@/i18n";
import { useTurkishVoices } from "@/lib/speech";

const KEY = "pamuk-voice-note-hidden";

/** Honest notice when the device has no Turkish text-to-speech voice. Can be closed (remembered on this device). */
export function VoiceNotice({ compact = false }: { compact?: boolean }) {
  const { t } = useT();
  const { voices, ready, supported } = useTurkishVoices();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(KEY) === "1");
    } catch {
      setHidden(false);
    }
  }, []);
  if (hidden || !ready || (supported && voices.length > 0)) return null;
  const close = () => {
    setHidden(true);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* private mode: hide for this visit only */
    }
  };
  return (
    <div className={`mb-4 flex items-start gap-2 rounded-xl border border-gold/40 bg-gold-soft ${compact ? "px-3 py-2 text-xs" : "p-4 text-sm"}`} role="note">
      <AlertTriangle size={compact ? 14 : 18} className="mt-0.5 shrink-0 text-gold-ink" />
      <span className="flex-1">{supported ? t("tts.noVoice") : t("tts.unsupported")}</span>
      <button type="button" onClick={close} aria-label={t("common.close")} className="-m-2 grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink">
        <X size={compact ? 14 : 16} />
      </button>
    </div>
  );
}
