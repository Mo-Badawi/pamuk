"use client";
import { unlockAudio } from "./sfx";
import { ttsSupported, turkishVoices } from "./speech";

/**
 * Pamuk talks in Turkish: short, natural phrases spoken with the device's
 * Turkish voice, a little higher and brighter than normal speech.
 *
 * Without a listed Turkish voice the device's own voice for tr-TR is used,
 * like the lesson audio; the speech bubble always shows the words.
 * Has its own on/off switch and volume in Settings → Sounds.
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

let lessonVoiceURI: string | undefined;
let ownVoiceURI: string | undefined;
let enabled = true;
let volume = 1;

/**
 * How Pamuk sounds. He is a little cat, so by default he talks like a small
 * child: a much higher pitch and a slightly quicker pace than the lessons' voice.
 */
export type PamukStyle = "kitten" | "girl" | "natural";
export const PAMUK_STYLES: Record<PamukStyle, { pitch: number; rate: number }> = {
  kitten: { pitch: 2, rate: 1.08 },
  girl: { pitch: 1.65, rate: 1.02 },
  natural: { pitch: 1.2, rate: 0.95 },
};
let style: PamukStyle = "kitten";

/** The voice the lessons use (Pamuk prefers a different one when the device has several). */
export function setPamukVoice(uri?: string) {
  lessonVoiceURI = uri;
}
/** Pamuk's own voice, chosen in Settings (undefined = pick automatically). */
export function setPamukOwnVoice(uri?: string) {
  ownVoiceURI = uri;
}
export function setPamukStyle(s?: PamukStyle) {
  style = s && s in PAMUK_STYLES ? s : "kitten";
}
/** Pamuk's voice on or off (Settings → Sounds). */
export function setPamukEnabled(on: boolean) {
  enabled = on;
  if (!on && typeof window !== "undefined" && mine > 0 && ttsSupported()) window.speechSynthesis.cancel();
}
export const pamukEnabled = () => enabled;
export function setPamukVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
}

const FEMALE = /yelda|emel|filiz|seda|zeynep|ay[sş]e|female|woman|kad[iı]n|girl/i;
const MALE = /tolga|ahmet|cem\b|mehmet|male|man\b|erkek/i;

/** The voice the lessons fall back to when none is chosen (same rule as speech.ts). */
function lessonVoice(voices: SpeechSynthesisVoice[]) {
  return voices.find((v) => v.voiceURI === lessonVoiceURI) ?? voices.find((v) => /google|natural|neural|premium|enhanced/i.test(v.name)) ?? voices[0];
}

/**
 * The Turkish voice Pamuk uses, or undefined (the device then picks one for tr-TR).
 * Automatic choice: a female voice (it sounds most like a child when pitched up),
 * different from the lessons' voice when there is more than one.
 */
export function pamukVoiceChoice(): SpeechSynthesisVoice | undefined {
  const voices = turkishVoices();
  if (!voices.length) return undefined;
  const own = ownVoiceURI && voices.find((v) => v.voiceURI === ownVoiceURI);
  if (own) return own;
  const lesson = lessonVoice(voices);
  const score = (v: SpeechSynthesisVoice) =>
    (FEMALE.test(v.name) && !/\bmale\b/i.test(v.name) ? 4 : 0) - (MALE.test(v.name) && !FEMALE.test(v.name) ? 4 : 0) + (v !== lesson ? 2 : 0) + (/google|natural|neural|premium|enhanced|siri/i.test(v.name) ? 1 : 0) + (v.localService ? 0.5 : 0);
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}

// Utterances are kept referenced until they end: some browsers garbage-collect
// them mid-sentence and never fire "end" otherwise.
const live = new Set<SpeechSynthesisUtterance>();
let mine = 0;
let waiting: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let unlocked = false;

/** Browsers only allow speech after the person has interacted with the page. */
function hasActivation() {
  if (unlocked) return true;
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return ua ? ua.hasBeenActive : false;
}

/**
 * Events a browser accepts as permission to play sound. A finger touching down
 * (pointerdown/touchstart) does NOT count on iPhone — only lifting it does.
 */
const GESTURES = ["touchend", "click", "keydown"] as const;
/** Set once the device has actually started speaking for us. */
let speechOk = false;
/** A silent unlock line is already on its way (one tap fires touchend AND click). */
let trying = false;

/**
 * Every touch, click or key press until speech is confirmed working: unlock
 * speech (iOS needs a speak() call inside a gesture) and audio, then say
 * anything that was waiting. If the browser refused, the next tap tries again.
 */
function onGesture() {
  unlockAudio();
  if (!speechOk && !trying && ttsSupported()) {
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.onstart = u.onend = () => confirmSpeech();
      u.onerror = () => (trying = false);
      trying = true;
      window.speechSynthesis.speak(u);
    } catch {
      /* ignore */
    }
  }
  unlocked = true;
  const run = waiting;
  waiting = null;
  run?.();
}

function confirmSpeech() {
  if (speechOk) return;
  speechOk = true;
  GESTURES.forEach((ev) => window.removeEventListener(ev, onGesture, true));
}

if (typeof window !== "undefined") {
  GESTURES.forEach((ev) => window.addEventListener(ev, onGesture, { capture: true, passive: true }));
}

/** Say a phrase out loud now (used by the Settings test button too). */
function talk(p: Phrase) {
  if (!enabled || !ttsSupported()) return;
  // One line speaking and one waiting at most, so rapid taps don't pile up.
  if (mine > 1) return;
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(p.tr);
  u.lang = "tr-TR";
  const st = PAMUK_STYLES[style];
  u.pitch = st.pitch;
  u.rate = st.rate;
  u.volume = volume;
  const v = pamukVoiceChoice();
  if (v) u.voice = v;
  mine++;
  live.add(u);
  const done = () => {
    if (live.delete(u)) mine = Math.max(0, mine - 1);
  };
  u.onstart = () => confirmSpeech();
  u.onend = () => {
    confirmSpeech();
    done();
  };
  u.onerror = (e) => {
    done();
    // Refused (no gesture yet as far as the browser is concerned): say it on the next tap.
    if ((e as SpeechSynthesisErrorEvent).error === "not-allowed" && !speechOk) {
      unlocked = false;
      waiting = () => talk(p);
    }
  };
  // Safety net: some Android builds never report the end.
  setTimeout(done, 9000);
  // Chrome on Android can leave the queue paused after the app was in the background.
  if (synth.paused) synth.resume();
  // If the lesson is saying a word, Pamuk's line simply queues after it.
  synth.speak(u);
}

/** Say a phrase out loud, optionally after a short delay. */
export function pamukSpeak(p: Phrase, { delay = 0 }: { delay?: number } = {}) {
  if (typeof window === "undefined" || !enabled || !ttsSupported()) return;
  clearTimeout(timer);
  const go = () => (delay ? (timer = setTimeout(() => talk(p), delay * 1000)) : talk(p));
  if (hasActivation()) go();
  // Before the first touch the browser would refuse; say it on that touch.
  else waiting = () => talk(p);
}

/** Pick a phrase of this kind, say it, and return it (for a speech bubble). */
export function pamukSay(kind: PamukLine, opts?: { delay?: number }): Phrase {
  const p = pickLine(kind);
  pamukSpeak(p, opts);
  return p;
}
