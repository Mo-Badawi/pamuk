"use client";
import { sfxCorrect, sfxFanfare, sfxWrong } from "./sfx";

/**
 * Audio services.
 *
 * Pronunciation uses the browser's Web Speech API with a Turkish (tr-TR) voice.
 * Quality depends on the voices installed on the learner's device; we detect
 * whether a Turkish voice exists and tell the learner honestly if it doesn't.
 *
 * Future integration: swap `speak()` for pre-recorded native-speaker audio or a
 * cloud neural TTS by implementing the same function signature (see README).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export const ttsSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

let cachedVoices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();

function loadVoices() {
  if (!ttsSupported()) return;
  cachedVoices = window.speechSynthesis.getVoices();
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined" && ttsSupported()) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  // Safari never fires "voiceschanged" and fills the list a moment after load.
  [300, 1200, 3000].forEach((ms) => setTimeout(() => !cachedVoices.length && loadVoices(), ms));
}

export function turkishVoices(): SpeechSynthesisVoice[] {
  if (!cachedVoices.length && ttsSupported()) cachedVoices = window.speechSynthesis.getVoices();
  return cachedVoices.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("tr"));
}

export function useTurkishVoices(): { voices: SpeechSynthesisVoice[]; ready: boolean; supported: boolean } {
  const voices = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cachedVoices,
    () => cachedVoices,
  );
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadVoices();
    // iPhones can take a few seconds to list their voices: don't warn too early.
    const t = setTimeout(() => setReady(true), 3500);
    return () => clearTimeout(t);
  }, []);
  return {
    voices: voices.filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("tr")),
    ready: ready || voices.length > 0,
    supported: ttsSupported(),
  };
}

export interface SpeakOptions {
  rate?: number;
  voiceURI?: string;
  onEnd?: () => void;
}

export function speak(text: string, opts: SpeakOptions = {}): void {
  if (!ttsSupported()) {
    opts.onEnd?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "tr-TR";
  u.rate = opts.rate ?? 0.9;
  const voices = turkishVoices();
  const chosen = voices.find((v) => v.voiceURI === opts.voiceURI) ?? voices.find((v) => /google|natural|neural|premium|enhanced/i.test(v.name)) ?? voices[0];
  if (chosen) u.voice = chosen;
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onEnd?.();
  synth.speak(u);
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/* ───────────────────────── Speech recognition ───────────────────────── */

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function getRecognition(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognizeOnce(lang = "tr-TR"): { promise: Promise<string[]>; stop: () => void } {
  const Ctor = getRecognition();
  if (!Ctor) return { promise: Promise.reject(new Error("unsupported")), stop: () => {} };
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  const promise = new Promise<string[]>((resolve, reject) => {
    let done = false;
    rec.onresult = (e) => {
      done = true;
      const alts = Array.from(e.results[0] ?? []).map((a) => a.transcript);
      resolve(alts);
    };
    rec.onerror = (e) => {
      done = true;
      reject(new Error(e.error));
    };
    rec.onend = () => {
      if (!done) resolve([]);
    };
    rec.start();
  });
  return { promise, stop: () => rec.stop() };
}

/* ───────────────────────── Recording (MediaRecorder) ───────────────────────── */

export type RecorderState = "idle" | "recording" | "ready" | "denied" | "unsupported";

export function useRecorder() {
  const [state, setState] = useState<RecorderState>("idle");
  const [url, setUrl] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const stream = useRef<MediaStream | null>(null);
  // Release the microphone and the recording if the component goes away mid-recording.
  useEffect(
    () => () => {
      if (rec.current && rec.current.state !== "inactive") {
        rec.current.onstop = null;
        rec.current.stop();
      }
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  async function start() {
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setState("unsupported");
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = media;
      const mr = new MediaRecorder(media);
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = () => {
        media.getTracks().forEach((t) => t.stop());
        stream.current = null;
        const blob = new Blob(chunks.current, { type: mr.mimeType || "audio/webm" });
        setUrl(URL.createObjectURL(blob));
        setState("ready");
      };
      rec.current = mr;
      mr.start();
      setState("recording");
    } catch {
      setState("denied");
    }
  }

  function stop() {
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
  }

  function play() {
    if (url) void new Audio(url).play();
  }

  return { state, url, start, stop, play };
}

/* ───────────────────────── Feedback sounds ───────────────────────── */

export function chime(kind: "good" | "bad" | "level") {
  if (kind === "good") sfxCorrect();
  else if (kind === "bad") sfxWrong();
  else sfxFanfare();
}
