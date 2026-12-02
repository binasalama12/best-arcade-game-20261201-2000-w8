// audio.js — procedural WebAudio blips: bounce, break, boon, descent warning, game over.
export function makeAudio() {
  let ctx = null;
  function ensure() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function beep(freq, dur, type, vol, slide) {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.05, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    bounce() { beep(220, 0.05, 'square', 0.03); },
    breakCell(core) { beep(core ? 880 : 520, 0.09, 'sawtooth', 0.05, core ? 500 : 160); },
    boon() { beep(660, 0.12, 'triangle', 0.06, 330); },
    warn() { beep(140, 0.14, 'square', 0.06, -40); },
    lose() { beep(320, 0.22, 'sawtooth', 0.06, -220); },
    over() { beep(392, 0.5, 'triangle', 0.07, -300); },
  };
}
