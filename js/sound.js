/* Короткі звуки через Web Audio, без жодних файлів. */
(function () {
  let ctx = null, on = false;
  function ensure() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(f0, f1, at, dur, type, vol) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(at, dur, freq, vol) {
    const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur);
    const b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  }
  const FX = {
    barrier() { tone(620, 180, 0, 0.38, "triangle", 0.2); noise(0.36, 0.12, 1400, 0.35); tone(140, 90, 0.36, 0.16, "sine", 0.35); },
    horn() { tone(415, 415, 0, 0.14, "square", 0.06); tone(415, 415, 0.22, 0.2, "square", 0.06); },
    boom() { noise(0, 0.35, 700, 0.5); tone(170, 45, 0, 0.4, "sine", 0.5); tone(300, 760, 0.12, 0.3, "triangle", 0.12); },
    sigh() { noise(0, 1.1, 520, 0.16); },
    drip() { tone(900, 500, 0, 0.14, "sine", 0.12); tone(760, 400, 0.4, 0.14, "sine", 0.1); },
    draw() { [523, 587, 659, 784, 880].forEach((f, i) => tone(f, f, i * 0.16, 0.25, "triangle", 0.12)); },
    bell() { [[1047, 0], [1568, 0.12], [2093, 0.24]].forEach(([f, t]) => tone(f, f, t, 0.9, "sine", 0.17)); },
    party() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * 0.15, 0.4, "triangle", 0.17)); }
  };
  window.Sound = {
    set(v) { on = v; if (on) ensure(); },
    unlock() { if (on) ensure(); },
    play(n) { if (on && ctx && ctx.state === "running") FX[n](); },
    // чи чекає браузер на клік у вкладці екрана, щоб дозволити звук
    blocked() { return on && (!ctx || ctx.state !== "running"); }
  };
})();
