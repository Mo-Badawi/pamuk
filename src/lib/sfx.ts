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
 * A synthesised meow: a buzzy source pitched "mi-AA-ow", shaped by two formant
 * filters that glide from "ee" to "a" to "oo", with a touch of vibrato.
 */
export function meow(kind: MeowKind = "happy", at = 0) {
  const c = audio();
  if (!c || !master) return;
  const t0 = c.currentTime + at;
  const p = { happy: 1.15, sad: 0.82, curious: 1.3, hello: 1 }[kind] * (0.96 + Math.random() * 0.08);
  const dur = { happy: 0.5, sad: 0.75, curious: 0.42, hello: 0.6 }[kind];

  const o = c.createOscillator();
  o.type = "sawtooth";
  const f = o.frequency;
  if (kind === "sad") {
    f.setValueAtTime(620 * p, t0);
    f.linearRampToValueAtTime(680 * p, t0 + dur * 0.2);
    f.exponentialRampToValueAtTime(380 * p, t0 + dur);
  } else if (kind === "curious") {
    f.setValueAtTime(480 * p, t0);
    f.exponentialRampToValueAtTime(820 * p, t0 + dur);
  } else {
    f.setValueAtTime(520 * p, t0);
    f.linearRampToValueAtTime(820 * p, t0 + dur * 0.32);
    f.exponentialRampToValueAtTime(460 * p, t0 + dur);
  }
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 6.5;
  lfoGain.gain.value = 14 * p;
  lfo.connect(lfoGain).connect(f);

  const out = c.createGain();
  env(out, t0, 0.17, 0.05, dur * 0.45, dur * 0.5);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3800;

  // formants "ee" → "a" → "oo"
  const formant = (from: number, mid: number, to: number, gain: number) => {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 5;
    bp.frequency.setValueAtTime(from, t0);
    bp.frequency.linearRampToValueAtTime(mid, t0 + dur * 0.35);
    bp.frequency.linearRampToValueAtTime(to, t0 + dur);
    const g = c.createGain();
    g.gain.value = gain;
    o.connect(bp).connect(g).connect(lp);
  };
  formant(500, 1000, 620, 1.6);
  formant(2200, 1500, 950, 0.9);
  lp.connect(out).connect(master);

  o.start(t0);
  lfo.start(t0);
  o.stop(t0 + dur + 0.1);
  lfo.stop(t0 + dur + 0.1);
}

/** A short rolling "mrrp?" — the friendly trill cats make when greeting. */
export function mrrp(at = 0) {
  const c = audio();
  if (!c || !master) return;
  const t0 = c.currentTime + at;
  const dur = 0.28;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(380, t0);
  o.frequency.exponentialRampToValueAtTime(640, t0 + dur);
  // the rolled "rr": fast amplitude flutter
  const am = c.createGain();
  am.gain.value = 0.5;
  const flutter = c.createOscillator();
  const fg = c.createGain();
  flutter.frequency.value = 28;
  fg.gain.value = 0.5;
  flutter.connect(fg).connect(am.gain);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 3;
  bp.frequency.setValueAtTime(700, t0);
  bp.frequency.linearRampToValueAtTime(1100, t0 + dur);
  const out = c.createGain();
  env(out, t0, 0.25, 0.03, dur * 0.5, dur * 0.4);
  o.connect(am).connect(bp).connect(out).connect(master);
  o.start(t0);
  flutter.start(t0);
  o.stop(t0 + dur + 0.05);
  flutter.stop(t0 + dur + 0.05);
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
