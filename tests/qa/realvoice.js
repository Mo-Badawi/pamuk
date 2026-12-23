// A realistic speechSynthesis stand-in: utterances take time, queue, can be
// interrupted, are refused unless the first one comes from a real user gesture
// (like Safari: a finger touching DOWN does not count, only lifting it, a
// click or a key), and the voice list appears late without "voiceschanged".
module.exports = (OPTS) => {
  const log = (window.__speech = { done: [], interrupted: [], refused: [], started: [] });
  const voice = { name: 'Yelda', lang: 'tr-TR', voiceURI: 'com.apple.voice.Yelda', localService: true, default: false };
  const male = { name: 'Tolga', lang: 'tr-TR', voiceURI: 'com.apple.voice.Tolga', localService: true, default: false };
  const en = { name: 'Samantha', lang: 'en-US', voiceURI: 'sam' };
  let voices = [];
  // Tolga is listed first, so the lessons use him and Sarman should pick Yelda.
  setTimeout(() => (voices = OPTS.noTurkish ? [en] : OPTS.oneVoice ? [voice, en] : [male, voice, en]), 600);
  // Transient user activation, as browsers grant it.
  let until = 0; let unlocked = false;
  // ignoreFirstTap: the browser refuses everything during the first tap (older iOS quirks).
  let firstTapDone = !OPTS.ignoreFirstTap;
  const grant = () => firstTapDone && (until = performance.now() + 1000);
  addEventListener('click', () => !firstTapDone && setTimeout(() => (firstTapDone = true), 0), true);
  ['touchend', 'click', 'keydown', 'mousedown'].forEach((ev) => addEventListener(ev, grant, true));
  addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && grant(), true);
  class U { constructor(t) { this.text = t; this.volume = 1; this.pitch = 1; this.rate = 1; } }
  window.SpeechSynthesisUtterance = U;
  const q = []; let cur = null; let t = null;
  const next = () => {
    cur = q.shift() || null;
    if (!cur) return;
    log.started.push(cur.text); cur.onstart && cur.onstart({});
    const ms = 400 + cur.text.length * 45;
    t = setTimeout(() => { const u = cur; log.done.push({ text: u.text, pitch: u.pitch, rate: u.rate, volume: u.volume, voice: u.voice && u.voice.name, lang: u.lang }); u.onend && u.onend({}); next(); }, ms);
  };
  const synth = {
    get speaking() { return !!cur; }, get pending() { return q.length > 0; }, paused: false,
    getVoices: () => voices.slice(),
    addEventListener() {}, resume() {}, pause() {},
    speak(u) { if (!unlocked && performance.now() > until) { log.refused.push(u.text); u.onerror && u.onerror({ error: 'not-allowed' }); return; } unlocked = true; q.push(u); if (!cur) next(); },
    cancel() { clearTimeout(t); [cur, ...q].filter(Boolean).forEach((u) => { log.interrupted.push(u.text); u.onerror && u.onerror({ error: 'interrupted' }); }); q.length = 0; cur = null; },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // count Web Audio sounds (sound effects)
  const AC = window.AudioContext; window.__osc = 0;
  if (AC) { const o = AC.prototype.createOscillator; AC.prototype.createOscillator = function () { window.__osc++; return o.call(this); }; }
};
