"use client";
import { sfxEnabled } from "./sfx";
import { ttsSupported, turkishVoices } from "./speech";

/**
 * Pamuk talks in Turkish: short, natural phrases spoken with the device's
 * Turkish voice, a little higher and brighter than normal speech.
 *
 * Without a Turkish voice Pamuk stays quiet (another language's voice would
 * mispronounce the Turkish); the speech bubble still shows the words.
 * Follows the "Sound effects" setting.
 */
export type Phrase = { tr: string; en: string; ar: string };
export type PamukLine = "correct" | "wrong" | "combo" | "pass" | "retry" | "hello" | "pet" | "achievement";

const LINES: Record<PamukLine, Phrase[]> = {
  correct: [
    { tr: "Aferin!", en: "Well done!", ar: "أحسنت!" },
    { tr: "Çok iyi!", en: "Very good!", ar: "جيد جدًا!" },
    { tr: "Harika!", en: "Great!", ar: "رائع!" },
    { tr: "Mükemmel!", en: "Perfect!", ar: "ممتاز!" },
    { tr: "Süper!", en: "Super!", ar: "سوبر!" },
    { tr: "Bravo!", en: "Bravo!", ar: "برافو!" },
    { tr: "Doğru!", en: "Correct!", ar: "صحيح!" },
    { tr: "Çok güzel!", en: "Very nice!", ar: "جميل جدًا!" },
  ],
  wrong: [
    { tr: "Olsun, devam!", en: "No worries, keep going!", ar: "لا بأس، تابع!" },
    { tr: "Neredeyse!", en: "Almost!", ar: "تقريبًا!" },
    { tr: "Bir daha dene!", en: "Try again!", ar: "حاول مرة أخرى!" },
    { tr: "Üzülme!", en: "Don't be sad!", ar: "لا تحزن!" },
  ],
  combo: [
    { tr: "Muhteşemsin!", en: "You're amazing!", ar: "أنت مذهل!" },
    { tr: "Harikasın!", en: "You're great!", ar: "أنت رائع!" },
    { tr: "Durmak yok!", en: "No stopping now!", ar: "لا توقف الآن!" },
    { tr: "Çok başarılısın!", en: "You're doing so well!", ar: "أنت ناجح جدًا!" },
  ],
  pass: [
    { tr: "Tebrikler!", en: "Congratulations!", ar: "تهانينا!" },
    { tr: "Çok güzel iş çıkardın!", en: "You did a great job!", ar: "قمت بعمل رائع!" },
    { tr: "Yaşasın!", en: "Hooray!", ar: "مرحى!" },
  ],
  retry: [
    { tr: "Biraz daha pratik yapalım.", en: "Let's practise a bit more.", ar: "لنتدرّب أكثر قليلًا." },
    { tr: "Hadi, tekrar deneyelim!", en: "Come on, let's try again!", ar: "هيا، لنحاول مجددًا!" },
  ],
  hello: [
    { tr: "Merhaba!", en: "Hello!", ar: "مرحبًا!" },
    { tr: "Selam!", en: "Hi!", ar: "أهلًا!" },
    { tr: "Nasılsın?", en: "How are you?", ar: "كيف حالك؟" },
    { tr: "Hadi öğrenelim!", en: "Let's learn!", ar: "هيا نتعلّم!" },
    { tr: "Miyav!", en: "Meow!", ar: "مياو!" },
    { tr: "Hoş geldin!", en: "Welcome!", ar: "أهلًا بك!" },
  ],
  pet: [
    { tr: "Çok tatlısın!", en: "You're so sweet!", ar: "أنت لطيف جدًا!" },
    { tr: "Teşekkürler!", en: "Thank you!", ar: "شكرًا!" },
    { tr: "Seni seviyorum!", en: "I love you!", ar: "أحبك!" },
  ],
  achievement: [
    { tr: "Tebrikler!", en: "Congratulations!", ar: "تهانينا!" },
    { tr: "Yaşasın!", en: "Hooray!", ar: "مرحى!" },
    { tr: "Bravo sana!", en: "Bravo to you!", ar: "برافو عليك!" },
  ],
};

/** The time-of-day greeting (same buckets as the dashboard heading). */
export function greetingPhrase(d = new Date()): Phrase {
  const h = d.getHours();
  if (h >= 5 && h < 12) return { tr: "Günaydın!", en: "Good morning!", ar: "صباح الخير!" };
  if (h >= 12 && h < 18) return { tr: "İyi günler!", en: "Good afternoon!", ar: "نهارك سعيد!" };
  if (h >= 18 && h < 23) return { tr: "İyi akşamlar!", en: "Good evening!", ar: "مساء الخير!" };
  return { tr: "İyi geceler!", en: "Good night!", ar: "تصبح على خير!" };
}

const last: Partial<Record<PamukLine, string>> = {};

/** A random phrase of this kind, never the same one twice in a row. */
export function pickLine(kind: PamukLine): Phrase {
  const all = LINES[kind];
  const pool = all.length > 1 ? all.filter((p) => p.tr !== last[kind]) : all;
  const p = pool[Math.floor(Math.random() * pool.length)];
  last[kind] = p.tr;
  return p;
}

let voiceURI: string | undefined;
/** Use the learner's chosen Turkish voice. */
export function setPamukVoice(uri?: string) {
  voiceURI = uri;
}

let talking = false;
let waiting: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Browsers only allow speech after the person has interacted with the page. */
function hasActivation() {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return !ua || ua.hasBeenActive;
}

function onFirstGesture() {
  window.removeEventListener("pointerdown", onFirstGesture, true);
  window.removeEventListener("keydown", onFirstGesture, true);
  const run = waiting;
  waiting = null;
  run?.();
}

/** Say a phrase out loud. */
export function pamukSpeak(p: Phrase, { delay = 0 }: { delay?: number } = {}) {
  if (typeof window === "undefined" || !sfxEnabled() || !ttsSupported()) return;
  const run = () => {
    if (!sfxEnabled()) return;
    const voices = turkishVoices();
    if (!voices.length) return;
    const synth = window.speechSynthesis;
    // Never talk over the lesson's own audio. If Pamuk is mid-sentence, his
    // next line waits its turn (at most one waiting line).
    if (synth.speaking || synth.pending) {
      if (!talking || synth.pending) return;
    }
    const u = new SpeechSynthesisUtterance(p.tr);
    u.lang = "tr-TR";
    u.pitch = 1.45;
    u.rate = 1;
    u.volume = 1;
    u.voice = voices.find((v) => v.voiceURI === voiceURI) ?? voices.find((v) => /google|natural|neural|premium|enhanced/i.test(v.name)) ?? voices[0];
    u.onend = u.onerror = () => {
      talking = synth.speaking || synth.pending;
    };
    talking = true;
    synth.speak(u);
  };
  clearTimeout(timer);
  const go = () => (delay ? (timer = setTimeout(run, delay * 1000)) : run());
  if (hasActivation()) go();
  else {
    // Wait for the first tap or key press, then say it.
    waiting = go;
    window.addEventListener("pointerdown", onFirstGesture, true);
    window.addEventListener("keydown", onFirstGesture, true);
  }
}

/** Pick a phrase of this kind, say it, and return it (for a speech bubble). */
export function pamukSay(kind: PamukLine, opts?: { delay?: number }): Phrase {
  const p = pickLine(kind);
  pamukSpeak(p, opts);
  return p;
}
