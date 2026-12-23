/**
 * Sound effects, synthesised live with the Web Audio API (no audio files, so they
 * also work in the single-file build and offline). Includes Pamuk's voice: meows,
 * a trilling "mrrp" and a purr.
 *
 * Everything is a no-op when the learner turned sound effects off (see setSfxEnabled,
 * kept in sync with the user's settings by <Providers>), or when audio is unavailable.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let noise: AudioBuffer | null = null;

export function setSfxEnabled(on: boolean) {
  enabled = on;
}

function audio(): AudioContext | null {
  if (!enabled || typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // A gentle compressor keeps overlapping sounds from clipping.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function env(g: GainNode, t0: number, peak: number, attack: number, hold: number, release: number) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.setValueAtTime(peak, t0 + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
}

function tone(freq: number, at: number, { type = "sine" as OscillatorType, vol = 0.12, dur = 0.18, slideTo = 0 } = {}) {
  const c = audio();
  if (!c || !master) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env(g, t0, vol, 0.012, dur * 0.25, dur * 0.75);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noiseBuffer(c: AudioContext) {
  if (noise) return noise;
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}

// ---------------------------------------------------------------- UI sounds

/** Correct answer: a bright two-note "ding" with a sparkle on top. */
export function sfxCorrect() {
  tone(784, 0, { vol: 0.13, dur: 0.16 });
  tone(1175, 0.08, { vol: 0.13, dur: 0.28 });
  tone(2349, 0.12, { vol: 0.03, dur: 0.2 });
}

/** Wrong answer: a soft, low "bonk" — never harsh. */
export function sfxWrong() {
  tone(330, 0, { type: "triangle", vol: 0.12, dur: 0.16, slideTo: 300 });
  tone(247, 0.12, { type: "triangle", vol: 0.12, dur: 0.3, slideTo: 220 });
}

/** A tiny pop for tapping an option or tile. */
export function sfxTap() {
  tone(520, 0, { vol: 0.05, dur: 0.06, slideTo: 340 });
}

/** Combo streak: a rising arpeggio that climbs higher the longer the streak. */
export function sfxCombo(n: number) {
  const base = 523 * Math.pow(2, Math.min(n - 3, 7) / 12);
  [1, 1.26, 1.5, 2].forEach((m, i) => tone(base * m, i * 0.06, { type: "triangle", vol: 0.09, dur: 0.16 }));
}

/** Lesson complete / achievement: a little fanfare. */
export function sfxFanfare() {
  const n = [523, 659, 784, 1047];
  n.forEach((f, i) => tone(f, i * 0.11, { type: "triangle", vol: 0.12, dur: i === 3 ? 0.5 : 0.16 }));
  tone(1568, 0.44, { vol: 0.05, dur: 0.5 });
  [2093, 2637, 3136].forEach((f, i) => tone(f, 0.55 + i * 0.07, { vol: 0.025, dur: 0.18 }));
}

/** Unlock / achievement toast: a magical shimmer. */
export function sfxShimmer() {
  [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, { vol: 0.05, dur: 0.3 }));
}

// ---------------------------------------------------------------- Pamuk's voice

export type MeowKind = "happy" | "sad" | "curious" | "hello";

/**
 * Pamuk's voice is rendered sample by sample (additive synthesis) rather than
 * with buzzy oscillators, so it sounds like a kitten and not a robot:
 *  - a sweet tone made mostly of the fundamental with a few soft harmonics,
 *    shaped by moving vowel formants ("m" → "i" → "a" → "o"),
 *  - the mouth opens at the start (a nasal "m") and closes at the end,
 *  - natural pitch drift and a late, gentle vibrato,
 *  - a breath of air on top.
 */
interface Voice {
  dur: number;
  /** pitch contour as [time 0..1, Hz] points */
  pitch: [number, number][];
  /** vowel path as [time 0..1, F1, F2] points */
  vowel: [number, number, number][];
  /** amplitude flutter (the rolled "rr" of a trill), Hz and depth */
  trill?: [number, number];
  vol: number;
}

const VOICES: Record<MeowKind | "mrrp", Voice> = {
  // a bright, short "mew!"
  happy: {
    dur: 0.42,
    pitch: [[0, 820], [0.28, 1180], [0.6, 1080], [1, 860]],
    vowel: [[0, 300, 2200], [0.25, 650, 1900], [0.6, 900, 1500], [1, 520, 1000]],
    vol: 0.17,
  },
  // a friendly "mi-aaow" greeting
  hello: {
    dur: 0.62,
    pitch: [[0, 700], [0.22, 1020], [0.45, 1100], [0.75, 900], [1, 720]],
    vowel: [[0, 280, 2300], [0.2, 520, 2000], [0.5, 950, 1450], [0.8, 650, 1050], [1, 420, 850]],
    vol: 0.17,
  },
  // a questioning "mew?" that rises at the end
  curious: {
    dur: 0.38,
    pitch: [[0, 760], [0.5, 900], [1, 1320]],
    vowel: [[0, 300, 2200], [0.4, 600, 2000], [1, 700, 1800]],
    vol: 0.15,
  },
  // a soft, falling "meeww…"
  sad: {
    dur: 0.78,
    pitch: [[0, 900], [0.2, 980], [0.6, 820], [1, 600]],
    vowel: [[0, 300, 2200], [0.3, 600, 1800], [0.7, 700, 1300], [1, 420, 850]],
    vol: 0.13,
  },
  // a rolling "mrrp?"
  mrrp: {
    dur: 0.3,
    pitch: [[0, 560], [0.6, 700], [1, 980]],
    vowel: [[0, 300, 1100], [0.5, 520, 1300], [1, 750, 1700]],
    trill: [30, 0.75],
    vol: 0.15,
  },
};

function curve(points: number[][], t: number, col: number): number {
  if (t <= points[0][0]) return points[0][col];
  for (let i = 1; i < points.length; i++) {
    if (t <= points[i][0]) {
      const [t0, t1] = [points[i - 1][0], points[i][0]];
      const u = (t - t0) / (t1 - t0);
      const e = u * u * (3 - 2 * u); // smoothstep: no corners in the contour
      return points[i - 1][col] + (points[i][col] - points[i - 1][col]) * e;
    }
  }
  return points[points.length - 1][col];
}

/** Render one voice into samples. Each call varies a little, like a real cat. */
function renderVoice(v: Voice, rate: number): Float32Array {
  const tune = 0.94 + Math.random() * 0.12;
  const stretch = 0.92 + Math.random() * 0.16;
  const dur = v.dur * stretch;
  const n = Math.floor(dur * rate);
  const out = new Float32Array(n);
  const H = 10;
  const amps = new Float32Array(H + 1);
  let phase = 0;
  let drift = 0;
  let breath = 0;
  const vibStart = 0.45;
  const vibRate = 5 + Math.random() * 1.5;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    if (i % 32 === 0) {
      // slow random pitch drift, smoothed
      drift += ((Math.random() - 0.5) * 0.004 - drift * 0.02);
      const f0 = curve(v.pitch, t, 1) * tune;
      const F1 = curve(v.vowel, t, 1);
      const F2 = curve(v.vowel, t, 2);
      // the mouth: closed ("m") for the first ~12%, closing again at the very end
      const open = Math.min(1, t / 0.12) * Math.min(1, (1 - t) / 0.18 + 0.25);
      for (let k = 1; k <= H; k++) {
        const f = k * f0;
        const res = 1 / (1 + ((f - F1) / 260) ** 2) + 0.55 / (1 + ((f - F2) / 380) ** 2);
        const tilt = 1 / Math.pow(k, 1.6);
        // closed mouth lets only the fundamental through (a hummed "m")
        amps[k] = (k === 1 ? 1 : open * open) * tilt * (0.35 + res) * (f < rate / 2.2 ? 1 : 0);
      }
    }
    const vib = t > vibStart ? Math.sin(2 * Math.PI * vibRate * (i / rate)) * 0.012 * Math.min(1, (t - vibStart) / 0.2) : 0;
    const f0 = curve(v.pitch, t, 1) * tune * (1 + drift + vib);
    phase += (2 * Math.PI * f0) / rate;
    let x = 0;
    for (let k = 1; k <= H; k++) if (amps[k]) x += amps[k] * Math.sin(k * phase);
    // soft breath: high-passed noise riding on the voice
    const r = Math.random() * 2 - 1;
    breath = r - breath * 0.6;
    x += breath * 0.035;
    // envelope: soft onset, gentle swell, tapered end
    const envA = Math.min(1, t / 0.08);
    const envR = Math.min(1, (1 - t) / 0.3);
    let amp = envA * envA * (3 - 2 * envA) * Math.pow(envR, 1.3) * (0.85 + 0.15 * Math.sin(Math.PI * t));
    if (v.trill) {
      // the "rr" fades out smoothly (no click) as the trill opens into "p?"
      const depth = v.trill[1] * Math.max(0, Math.min(1, (0.72 - t) / 0.2));
      amp *= 1 - depth * (0.5 + 0.5 * Math.sin(2 * Math.PI * v.trill[0] * (i / rate)));
    }
    out[i] = x * amp;
  }
  // normalise
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const g = peak ? v.vol / peak : 0;
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

function speakVoice(v: Voice, at: number) {
  const c = audio();
  if (!c || !master) return;
  const data = renderVoice(v, c.sampleRate);
  const buf = c.createBuffer(1, data.length, c.sampleRate);
  buf.getChannelData(0).set(data);
  const src = c.createBufferSource();
  src.buffer = buf;
  // a little warmth: tame the very top end
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 7000;
  src.connect(lp).connect(master);
  src.start(c.currentTime + at);
}

/** A cute kitten meow. */
export function meow(kind: MeowKind = "happy", at = 0) {
  speakVoice(VOICES[kind], at);
}

/** A short rolling "mrrp?" — the friendly trill cats make when greeting. */
export function mrrp(at = 0) {
  speakVoice(VOICES.mrrp, at);
}

/** A soft purr: low filtered noise pulsing about 25 times a second. */
export function purr(seconds = 1.6, at = 0) {
  const c = audio();
  if (!c || !master) return;
  const t0 = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 260;
  const pulse = c.createGain();
  pulse.gain.value = 0.5;
  const lfo = c.createOscillator();
  const lg = c.createGain();
  lfo.frequency.value = 25;
  lg.gain.value = 0.5;
  lfo.connect(lg).connect(pulse.gain);
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t0);
  out.gain.exponentialRampToValueAtTime(0.5, t0 + 0.25);
  out.gain.setValueAtTime(0.5, t0 + seconds - 0.4);
  out.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(lp).connect(pulse).connect(out).connect(master);
  src.start(t0);
  lfo.start(t0);
  src.stop(t0 + seconds + 0.05);
  lfo.stop(t0 + seconds + 0.05);
}

/** Pamuk reacts to being tapped: a random meow or trill. */
export function pamukTapSound() {
  const r = Math.random();
  if (r < 0.4) meow("happy");
  else if (r < 0.7) mrrp();
  else meow("curious");
}
