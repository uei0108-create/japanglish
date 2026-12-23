// 効果音。音源ファイルは使わず、その場で合成する。
(function () {
  let ctx = null, mute = false;
  function ready() {
    if (mute) return null;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, at, dur, vol) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(f0, f1, at, dur, vol, q = 1) {
    const t = ctx.currentTime + at, len = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(ctx.destination);
    s.start(t);
  }
  const tick = (at, v = 0.2) => { noise(3200, 2400, at, 0.035, v, 5); tone('square', 900, 700, at, 0.03, v * 0.25); };
  const bass = (f, at, dur = 0.24, v = 0.3) => { tone('triangle', f, f * 0.99, at, dur, v); tone('sine', f / 2, f / 2, at, dur, v * 0.7); };
  const vibe = (f, at, v = 0.12) => { tone('sine', f, f, at, 0.7, v); tone('sine', f * 4, f * 4, at, 0.12, v * 0.35); };
  const S = {
    next: () => { tick(0); tick(0.09); tick(0.16); },
    ok: () => { bass(110, 0); bass(147, 0.16); vibe(587, 0.16); vibe(880, 0.3); },
    huh: () => { tone('triangle', 260, 190, 0, 0.18, 0.2); },
    over: () => { [220, 208, 196, 147].forEach((f, i) => bass(f, i * 0.28, i === 3 ? 1 : 0.26, 0.3)); },
    // 風切り、めり込む音、刀身のびよよんという揺れ
    cut: () => { noise(7000, 1200, 0, 0.12, 0.5, 0.8); noise(500, 160, 0.11, 0.12, 0.7, 1); tone('square', 190, 60, 0.11, 0.16, 0.25); for (let i = 0; i < 9; i++) tone('triangle', i % 2 ? 330 - i * 9 : 210 - i * 5, i % 2 ? 210 : 330, 0.3 + i * 0.09, 0.09, 0.22 * (1 - i / 10)); },
    // 通信機の雑音、爆発、耳鳴り
    boom: () => { tone('square', 1800, 2600, 0, 0.09, 0.08); tone('square', 1800, 2600, 0.12, 0.09, 0.08); noise(1800, 60, 0.24, 0.9, 1, 0.5); noise(300, 40, 0.24, 1.2, 1, 0.7); tone('sine', 120, 28, 0.24, 0.8, 0.6); tone('sine', 3100, 3000, 0.7, 1, 0.04); },
    clear: () => { [110, 110, 131, 147, 165, 147, 131].forEach((f, i) => bass(f, i * 0.17)); [659, 784, 988].forEach((f, i) => vibe(f, 0.68 + i * 0.17)); bass(110, 1.36, 0.8, 0.4); vibe(1319, 1.36); },
  };
  window.Sound = {
    play: n => { if (ready()) S[n](); },
    setMute: m => { mute = m; },
  };
})();
