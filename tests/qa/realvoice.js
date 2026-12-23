// A realistic speechSynthesis stand-in: utterances take time, queue, can be
// interrupted, are refused before the first user gesture, and the voice list
// appears late without a "voiceschanged" event (like iOS Safari).
module.exports = (OPTS) => {
  const log = (window.__speech = { done: [], interrupted: [], refused: [], started: [] });
  const voice = { name: 'Yelda', lang: 'tr-TR', voiceURI: 'com.apple.voice.Yelda', localService: true, default: false };
  let voices = [];
  setTimeout(() => (voices = OPTS.noTurkish ? [{ name: 'Samantha', lang: 'en-US', voiceURI: 'sam' }] : [voice, { name: 'Samantha', lang: 'en-US', voiceURI: 'sam' }]), 600);
  let active = false;
  addEventListener('pointerdown', () => (active = true), true);
  addEventListener('keydown', () => (active = true), true);
  class U { constructor(t) { this.text = t; this.volume = 1; this.pitch = 1; this.rate = 1; } }
  window.SpeechSynthesisUtterance = U;
  const q = []; let cur = null; let t = null;
  const next = () => {
    cur = q.shift() || null;
    if (!cur) return;
    log.started.push(cur.text);
    const ms = 400 + cur.text.length * 45;
    t = setTimeout(() => { const u = cur; log.done.push({ text: u.text, pitch: u.pitch, volume: u.volume, voice: u.voice && u.voice.name, lang: u.lang }); u.onend && u.onend({}); next(); }, ms);
  };
  const synth = {
    get speaking() { return !!cur; }, get pending() { return q.length > 0; }, paused: false,
    getVoices: () => voices.slice(),
    addEventListener() {}, resume() {}, pause() {},
    speak(u) { if (!active) { log.refused.push(u.text); u.onerror && u.onerror({ error: 'not-allowed' }); return; } q.push(u); if (!cur) next(); },
    cancel() { clearTimeout(t); [cur, ...q].filter(Boolean).forEach((u) => { log.interrupted.push(u.text); u.onerror && u.onerror({ error: 'interrupted' }); }); q.length = 0; cur = null; },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // count Web Audio sounds (sound effects)
  const AC = window.AudioContext; window.__osc = 0;
  if (AC) { const o = AC.prototype.createOscillator; AC.prototype.createOscillator = function () { window.__osc++; return o.call(this); }; }
};
