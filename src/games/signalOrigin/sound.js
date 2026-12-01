// SIGNAL / ORIGIN: silly sounds. Space is silent: there is no air to carry sound. These are here because they are
// fun, and every one is made on the spot from simple tones (no sound files). see docs/wiki/sketch-sound.md
export function createSound() {
  let ac = null, out = null, on = true, last = 0;
  const ensure = () => {
    if (ac || !on) return ac;
    try {
      ac = new AudioContext();
      out = ac.createGain(); out.gain.value = 0.18; out.connect(ac.destination);
    } catch { ac = null; }
    return ac;
  };
  // one note: a wave whose pitch slides from f0 to f1 and fades out
  function note(type, f0, f1, dur, vol = 1, at = 0) {
    const t = ac.currentTime + at;
    const o = ac.createOscillator(), gn = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(out); o.start(t); o.stop(t + dur + 0.02);
    return o;
  }
  const SOUNDS = {
    dock: () => { note('sine', 520, 780, 0.09); note('sine', 780, 1040, 0.12, 0.8, 0.09); },          // boop-beep
    pew: () => note('square', 1400, 180, 0.16, 0.35),                                                     // mass driver
    wub: () => { const o = note('sawtooth', 70, 55, 0.6, 0.5); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 7; lg.gain.value = 18; l.connect(lg).connect(o.frequency); l.start(); l.stop(ac.currentTime + 0.6); },
    zap: () => { note('triangle', 2200, 90, 0.35, 0.6); note('square', 60, 40, 0.3, 0.3, 0.05); },           // injector
    flare: () => { const o = note('sawtooth', 300, 900, 0.5, 0.25); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 11; lg.gain.value = 40; l.connect(lg).connect(o.frequency); l.start(); l.stop(ac.currentTime + 0.5); },
    pick: () => note('sine', 880, 660, 0.08, 0.6),
    whoosh: () => note('triangle', 200, 600, 0.25, 0.25),
  };
  return {
    play(kind) {
      if (!on || !ensure()) return;
      if (ac.state === 'suspended') ac.resume();
      const now = performance.now();
      if (now - last < 120) return;   // at most ~8 a second, so it never turns into noise
      last = now;
      SOUNDS[kind]?.();
    },
    get on() { return on; },
    set on(v) { on = v; if (!v && ac) { ac.close(); ac = null; } },
    wake() { if (on) ensure()?.resume(); },
    dispose() { ac?.close(); ac = null; },
  };
}
