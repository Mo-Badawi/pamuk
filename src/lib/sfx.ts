/**
 * Sound effects, synthesised live with the Web Audio API (no audio files, so they
 * also work in the single-file build and offline). Includes Sarman's voice: meows,
 * a trilling "mrrp" and a purr.
 *
 * Everything is a no-op when the learner turned sound effects off (see setSfxEnabled,
 * kept in sync with the user's settings by <Providers>), or when audio is unavailable.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let noise: AudioBuffer | null = null;

let volume = 1;

export function setSfxEnabled(on: boolean) {
  enabled = on;
}

/** Overall loudness of sound effects (0–1). */
export function setSfxVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
  if (master) master.gain.value = 0.9 * volume;
}

/**
 * Phones only start audio inside a tap. Called on the first touch anywhere:
 * creates the audio engine and plays a silent sound so later effects work.
 */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  const was = enabled;
  enabled = true;
  const c = audio();
  enabled = was;
  if (!c) return;
  try {
    const b = c.createBuffer(1, 1, 22050);
    const src = c.createBufferSource();
    src.buffer = b;
    src.connect(c.destination);
    src.start(0);
  } catch {
    /* ignore */
  }
}

export const sfxEnabled = () => enabled;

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
      master.gain.value = 0.9 * volume;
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

/** A chest creaking open, then the gold glittering. */
export function sfxChest() {
  tone(140, 0, { type: "triangle", vol: 0.08, dur: 0.28, slideTo: 210 });
  tone(196, 0.18, { type: "triangle", vol: 0.07, dur: 0.18, slideTo: 260 });
  [1319, 1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.34 + i * 0.06, { vol: 0.045, dur: 0.32 }));
}
