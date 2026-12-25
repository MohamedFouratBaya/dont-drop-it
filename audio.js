// All sound is made here in code: no audio files.
const Snd = (() => {
  let ac, fx, music, verb, duck, noiseBuf, vol = { music: 0.6, fx: 0.8 }, scene = 'menu', danger = 0, cargo = 'piano', mood = null;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), R = Math.random, any = (a) => a[R() * a.length | 0];

  function start() {
    try {
      if (ac) { ac.resume(); return; }
      ac = new AudioContext();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
      fx = ac.createGain(); music = ac.createGain(); duck = ac.createBiquadFilter(); duck.frequency.value = 18000;
      fx.connect(comp); music.connect(duck).connect(comp);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = R() * 2 - 1;
      const len = ac.sampleRate * 1.3 | 0, ir = ac.createBuffer(2, len, ac.sampleRate); // a small open-air echo
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * (1 - i / len) ** 4; }
      verb = ac.createConvolver(); verb.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.22; verb.connect(wet).connect(comp);
      fx.connect(verb); setVol(vol); next = ac.currentTime + 0.1; setInterval(play, 50);
      document.addEventListener('visibilitychange', () => { document.hidden ? ac.suspend() : ac.resume(); });
    } catch { ac = null; }
  }
  function setVol(v) { vol = { ...vol, ...v }; if (ac) { fx.gain.value = vol.fx ** 1.6; music.gain.value = vol.music ** 1.6 * 0.55; } }

  // one oscillator note with a soft attack
  function tone(f, len, { type = 'sine', v = 0.2, to = f, at = 0, a = 0.004, out = fx, pan = 0, lp = 0 } = {}) {
    if (!ac) return;
    const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + a + len);
    let e = o; if (lp) { const q = ac.createBiquadFilter(); q.frequency.value = lp; o.connect(q); e = q; }
    if (pan) { const p = ac.createStereoPanner(); p.pan.value = pan; e.connect(g).connect(p).connect(out); } else e.connect(g).connect(out);
    o.start(t); o.stop(t + a + len + 0.05);
  }
  function noise(len, { v = 0.2, f = 800, to = f, q = 0.8, type = 'bandpass', at = 0, a = 0.002, out = fx } = {}) {
    if (!ac) return;
    const t = Math.max(ac.currentTime, at || ac.currentTime), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + a + len);
    s.connect(b).connect(g).connect(out); s.start(t, R() * 0.8); s.stop(t + a + len + 0.05);
  }
  const later = (s) => (ac ? ac.currentTime + s : 0);
  function string(m, v, at) { // a struck piano string: slightly stretched harmonics that fade at different speeds
    [1, 2.002, 3.006, 4.013, 5.03].forEach((h, i) => tone(hz(m) * h * (1 + (R() - 0.5) * 0.006), 1.5 / (1 + i * 0.7), { v: v / (1 + i * 1.3), at }));
  }

  const hits = {
    piano(d) { // the lid slams and a fistful of keys rings out
      const k = Math.min(1, d / 22); tone(95, 0.22, { v: 0.35 + k * 0.4, to: 42 }); noise(0.1, { v: 0.25 + k * 0.3, f: 1400, to: 300 });
      const root = 36 + (R() * 14 | 0); for (let i = 0; i < 4 + k * 5; i++) string(root + any([0, 1, 3, 6, 7, 10, 13, 14, 18, 21, 25]), 0.07 + k * 0.06, later(i * 0.012 + R() * 0.03));
    },
    bear(d) { const k = Math.min(1, d / 16); noise(0.16, { v: 0.4, f: 260, to: 90 }); for (let i = 0; i < 3; i++) tone(120 + i * 7, 0.4 + k * 0.4, { type: 'sawtooth', v: 0.14 + k * 0.08, to: 55, a: 0.05, lp: 700, at: later(0.05 + i * 0.03) }); },
    cake(d) { noise(0.2, { v: 0.5, f: 1700, to: 200, q: 1.5 }); tone(330, 0.16, { v: 0.25, to: 70 }); for (let i = 0; i < 3; i++) noise(0.06, { v: 0.16, f: 900 + R() * 900, to: 350, q: 4, at: later(0.1 + i * 0.07) }); if (d > 10) tone(1900, 0.3, { v: 0.05, at: later(0.06) }); },
  };
  Object.assign(hits, {
    tank(d) { const k = Math.min(1, d / 20); for (let i = 0; i < 3 + k * 4; i++) tone(1900 + R() * 2400, 0.22, { v: 0.05 + k * 0.05, at: later(R() * 0.09) }); noise(0.3, { v: 0.35, f: 900, to: 260, q: 1.4 }); for (let i = 0; i < 4; i++) tone(300 + R() * 300, 0.09, { v: 0.09, to: 700 + R() * 400, at: later(0.08 + i * 0.06) }); },
    washer(d) { const k = Math.min(1, d / 20); for (const f of [140, 233, 371, 612]) tone(f * (1 + R() * 0.03), 0.4, { type: 'square', v: 0.06 + k * 0.05, lp: 1800 }); noise(0.12, { v: 0.4, f: 1500, to: 400 }); },
    balloon() { tone(520 + R() * 200, 0.16, { type: 'sawtooth', v: 0.08, to: 900 + R() * 300, lp: 2400 }); noise(0.1, { v: 0.15, f: 1500, q: 4 }); tone(130, 0.18, { v: 0.25, to: 210 }); },
    fireworks(d) { noise(0.12, { v: 0.35, f: 700, to: 200 }); if (d > 5) { tone(600, 0.35, { v: 0.14, to: 2600 }); noise(0.5, { v: 0.5, f: 2600, to: 180, at: later(0.3) }); for (let i = 0; i < 9; i++) noise(0.03, { v: 0.2, f: 3000 + R() * 3000, at: later(0.4 + R() * 0.5) }); } },
    statue(d) { const k = Math.min(1, d / 14); for (const [f, v] of [[262, 0.2], [523 * 1.19, 0.12], [262 * 5.4, 0.05]]) tone(f, 1.1, { v: v * (0.6 + k) }); tone(70, 0.2, { v: 0.5, to: 40 }); },
    cow() { noise(0.14, { v: 0.35, f: 300, to: 110 }); moo(0.3); },
  });
  Object.assign(hits, {
    drawers(d) { const k = Math.min(1, d / 18); tone(110, 0.18, { type: 'square', v: 0.16 + k * 0.12, to: 60, lp: 700 }); for (let i = 0; i < 3 + k * 3; i++) noise(0.045, { v: 0.2, f: 500 + R() * 500, q: 3, at: later(i * 0.05) }); tone(1500, 0.12, { v: 0.05, at: later(0.05) }); },
    lamp(d) { const k = Math.min(1, d / 18); for (let i = 0; i < 5 + k * 5; i++) tone(any([2093, 2349, 2793, 3136, 3520]) * (1 + R() * 0.01), 0.4, { v: 0.05 + k * 0.03, at: later(R() * 0.16) }); tone(190, 0.25, { type: 'triangle', v: 0.25, to: 150 }); },
    book() { noise(0.13, { v: 0.5, f: 320, to: 120 }); tone(95, 0.14, { v: 0.4, to: 55 }); noise(0.18, { v: 0.12, f: 3200, to: 1800, at: later(0.06) }); },
    cat(d) { noise(0.09, { v: 0.32, f: 700, to: 250 }); tone(210, 0.12, { type: 'square', v: 0.1, to: 120, lp: 900 }); meow(d > 9 ? 1.4 : 1.15, 0.22, later(0.07)); },
    squeeze(d) { const k = Math.min(1, d / 16); for (const f of [185, 233, 262, 349]) tone(f * (1 + (R() - 0.5) * 0.05), 0.35 + k * 0.3, { type: 'sawtooth', v: 0.06 + k * 0.03, to: f * 0.84, a: 0.02, lp: 1700 }); noise(0.09, { v: 0.25, f: 500, to: 200 }); },
  });
  function meow(p = 1, len = 0.4, at = 0) { tone(520 * p, len * 0.45, { type: 'sawtooth', v: 0.07, to: 860 * p, a: 0.04, lp: 1900, at }); tone(860 * p, len, { type: 'sawtooth', v: 0.07, to: 430 * p, a: 0.03, lp: 1500, at: (at || later(0)) + len * 0.4 }); }
  function moo(len = 0.9) { for (const d of [1, 1.01]) { tone(150 * d, len * 0.4, { type: 'sawtooth', v: 0.13, to: 205 * d, a: 0.06, lp: 650 }); tone(205 * d, len * 0.7, { type: 'sawtooth', v: 0.13, to: 135 * d, a: 0.05, lp: 560, at: later(len * 0.36) }); } }
  const voice = [1, 0.84, 1.22, 1.42]; // each mover has their own pitch
  const sfx = {
    jump(w = 0) { const p = voice[w]; noise(0.14, { v: 0.1, f: 500, to: 1500 }); tone(230 * p, 0.13, { type: 'triangle', v: 0.13, to: 430 * p }); },
    kick(w = 0) { const p = voice[w]; noise(0.12, { v: 0.12, f: 700, to: 1800 }); tone(300 * p, 0.09, { type: 'sawtooth', v: 0.08, to: 480 * p, lp: 1200 }); },
    land(w, v = 400) { const k = Math.min(1, v / 1000); tone(120, 0.1, { v: 0.12 + k * 0.3, to: 50 }); noise(0.07, { v: 0.08 + k * 0.14, f: 600, to: 200 }); },
    step(w = 0) { noise(0.035, { v: 0.05 + R() * 0.025, f: 700 + R() * 500 + w * 60, q: 1.4 }); },
    skid() { noise(0.2, { v: 0.12, f: 2600, to: 900, q: 2 }); },
    grab() { noise(0.05, { v: 0.2, f: 1300, q: 1.5 }); tone(330, 0.07, { type: 'triangle', v: 0.14, to: 500 }); },
    letgo() { noise(0.05, { v: 0.12, f: 900 }); tone(420, 0.09, { type: 'triangle', v: 0.1, to: 240 }); },
    slip(w = 0) { tone(900 * voice[w], 0.4, { v: 0.16, to: 240 * voice[w] }); tone(915 * voice[w], 0.4, { v: 0.1, to: 250 * voice[w] }); },
    fall(w = 0) { const p = voice[w]; for (const d of [1, 1.012]) tone(820 * p * d, 1, { type: 'triangle', v: 0.12, to: 130 * p }); tone(70, 0.25, { v: 0.4, to: 35, at: later(1.02) }); noise(0.25, { v: 0.2, f: 300, at: later(1.02) }); },
    pit() { tone(620, 0.9, { v: 0.18, to: 70 }); hits[cargo](24); },
    boing(w = 0) { tone(130 * voice[w], 0.28, { type: 'triangle', v: 0.3, to: 520 * voice[w] }); tone(65, 0.12, { v: 0.3, to: 120 }); },
    crack() { for (let i = 0; i < 4; i++) noise(0.04, { v: 0.22, f: 900 + R() * 1200, q: 3, at: later(i * 0.05 + R() * 0.03) }); },
    gust() { noise(1.6, { v: 0.12, f: 260, to: 620, q: 0.9, a: 0.7 }); },
    coin() { const p = [988, 1047, 1109][R() * 3 | 0]; tone(p, 0.07, { type: 'square', v: 0.045, lp: 4000 }); tone(p * 1.335, 0.25, { type: 'square', v: 0.045, lp: 4000, at: later(0.06) }); },
    gem() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.3, { type: 'triangle', v: 0.11, at: later(i * 0.06) })); },
    buy() { noise(0.05, { v: 0.2, f: 3000, q: 2 }); [1319, 1760].forEach((f, i) => tone(f, 0.5, { v: 0.12, at: later(0.06 + i * 0.08) })); },
    moo() { moo(); }, rumble(v = 1) { for (let i = 0; i < 5; i++) tone(62, 0.07, { type: 'square', v: 0.09 * v, lp: 260, at: later(i * 0.085) }); },
    slosh() { noise(0.35, { v: 0.12, f: 500, to: 1100, q: 2, a: 0.1 }); },
    burn() { noise(0.35, { v: 0.35, f: 700, to: 2600, q: 0.7 }); tone(140, 0.25, { type: 'sawtooth', v: 0.1, to: 60, lp: 700 }); },
    zap() { tone(1400, 0.2, { type: 'sawtooth', v: 0.12, to: 180, lp: 3500 }); noise(0.12, { v: 0.2, f: 5200, q: 2 }); },
    boom() { noise(0.7, { v: 0.6, f: 900, to: 90 }); tone(90, 0.6, { v: 0.6, to: 30 }); },
    boo() { for (const d of [1, 1.02]) tone(420 * d, 0.7, { v: 0.14, to: 210 * d, a: 0.12 }); },
    flame(v = 1) { noise(1.1, { v: 0.2 * v, f: 380, to: 900, q: 0.6, a: 0.15 }); },
    hum(v = 1) { tone(110, 1.2, { type: 'sawtooth', v: 0.07 * v, lp: 900, a: 0.03 }); tone(1760, 0.12, { v: 0.05 * v }); },
    warp() { for (let i = 0; i < 7; i++) tone(260 * 1.26 ** i, 0.25, { type: 'triangle', v: 0.13, to: 520 * 1.26 ** i, at: later(i * 0.045) }); noise(0.7, { v: 0.16, f: 300, to: 4200, q: 1.5, a: 0.2 }); },
    tape() { noise(0.22, { v: 0.3, f: 1800, to: 3800, q: 3 }); [72, 79, 88].forEach((m, i) => marimba(m, 0.22, later(0.12 + i * 0.07), fx)); },
    check() { [76, 79, 84].forEach((m, i) => marimba(m, 0.24, later(i * 0.09), fx)); },
    ball() { tone(180, 0.6, { type: 'triangle', v: 0.25, to: 170 }); tone(431, 0.5, { v: 0.12 }); tone(1130, 0.3, { v: 0.05 }); },
    whoosh(v = 0.1) { noise(0.5, { v, f: 180, to: 520, q: 1.2, a: 0.2 }); },
    creak() { tone(170 + R() * 60, 0.22, { type: 'sawtooth', v: 0.045, to: 250 + R() * 90, a: 0.05, lp: 900 }); },
    snore() { noise(0.9, { v: 0.06, f: 190, to: 330, q: 3, a: 0.5 }); noise(0.7, { v: 0.035, f: 800, to: 400, a: 0.25, at: later(1.3) }); },
    smash() { hits[cargo](40); noise(0.8, { v: 0.6, f: 2200, to: 150 }); tone(75, 0.7, { v: 0.7, to: 28 }); for (let i = 0; i < 9; i++) cargo === 'piano' ? string(30 + R() * 46 | 0, 0.1, later(0.1 + R() * 0.9)) : noise(0.08, { v: 0.2, f: 500 + R() * 1500, at: later(0.15 + R() * 0.7) }); [67, 66, 65, 64].forEach((m, i) => tone(hz(m - 12), i === 3 ? 0.9 : 0.28, { type: 'sawtooth', v: 0.09, lp: 900, a: 0.03, at: later(0.75 + i * 0.3) })); },
    win() { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach((m) => { tone(hz(m), i === 3 ? 1.1 : 0.2, { type: 'sawtooth', v: 0.07, lp: 2200, a: 0.015, at: later(i * 0.17) }); marimba(m + 12, 0.12, later(i * 0.17), fx); })); for (let i = 0; i < 40; i++) noise(0.03, { v: 0.07, f: 1100 + R() * 1400, at: later(0.6 + R() * 1.7) }); },
    chirp(n = 0) { const go = n === 3; for (const k of go ? [1, 1.5] : [1]) tone((go ? 1175 : 784) * k, go ? 0.22 : 0.09, { type: 'square', v: 0.06, lp: 3600 }); }, // the jump call
    rattle() { for (let i = 0; i < 5; i++) noise(0.03, { v: 0.22, f: 900 + (i % 2) * 500, q: 4, at: later(i * 0.04) }); },
    slide() { noise(0.32, { v: 0.24, f: 420, to: 900, q: 1.5, a: 0.03 }); tone(130, 0.1, { type: 'square', v: 0.1, lp: 500, at: later(0.33) }); }, shut() { noise(0.07, { v: 0.35, f: 380, to: 160 }); tone(120, 0.1, { v: 0.25, to: 70 }); },
    tinkle() { [2637, 3136, 2794].forEach((f, i) => tone(f, 0.25, { v: 0.035, at: later(i * 0.06) })); }, clink() { for (const f of [2093, 3322, 4186]) tone(f, 0.5, { v: 0.09 }); noise(0.03, { v: 0.2, f: 5200 }); },
    rustle() { noise(0.34, { v: 0.2, f: 2400, to: 4600, q: 0.8, a: 0.1 }); [72, 76, 79].forEach((m, i) => marimba(m, 0.1, later(0.08 + i * 0.06), fx)); }, bend() { tone(300, 0.2, { type: 'triangle', v: 0.16, to: 160 }); noise(0.1, { v: 0.2, f: 1600, to: 700 }); },
    meow() { meow(0.95 + R() * 0.2); }, hiss() { noise(0.42, { v: 0.2, f: 5200, to: 6800, q: 0.6, a: 0.12 }); }, honk() { for (const [f, at] of [[311, 0], [294 * 1.03, 0.16]]) for (const k of [1, 1.017]) tone(f * k, 0.24, { type: 'sawtooth', v: 0.11, a: 0.015, lp: 1500, at: later(at) }); },
    lamp(n = 0) { tone([523, 659, 784][n] || 523, 0.12, { type: 'triangle', v: 0.18 }); }, curtain() { noise(0.5, { v: 0.26, f: 600, to: 1500, q: 0.8, a: 0.06 }); [72, 76, 79, 84].forEach((m, i) => marimba(m, 0.16, later(0.1 + i * 0.05), fx)); },
    gate() { for (let i = 0; i < 6; i++) noise(0.03, { v: 0.2, f: 1300, q: 5, at: later(i * 0.06) }); tone(880, 0.3, { type: 'triangle', v: 0.14 }); tone(70, 0.4, { v: 0.25, to: 100 }); }, stamp() { tone(88, 0.18, { v: 0.6, to: 40 }); noise(0.09, { v: 0.45, f: 900, to: 200 }); noise(0.3, { v: 0.14, f: 3200, to: 2200, a: 0.1, at: later(0.2) }); },
    cue(v = 1) { for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, 0.08, { type: 'square', v: 0.04 * v, lp: 2500, at: later(i * 0.19) }); }, cheer(v = 1) { for (let i = 0; i < 6; i++) tone(260 + R() * 260, 0.6, { type: 'sawtooth', v: 0.03 * v, to: 420 + R() * 260, a: 0.12, lp: 1300, at: later(R() * 0.12) }); noise(0.8, { v: 0.12 * v, f: 1200, to: 1900, a: 0.2 }); },
    applause(k = 1) { for (let i = 0; i < 30 + k * 90; i++) noise(0.02, { v: 0.05 + R() * 0.07, f: 1000 + R() * 1500, at: later(R() * (1.2 + k * 1.6)) }); if (k > 0.5) sfx.cheer(1.2); }, split() { for (let i = 0; i < 3; i++) tone(520, 0.14, { type: 'square', v: 0.07, lp: 1800, at: later(i * 0.26) }); noise(0.6, { v: 0.14, f: 200, to: 420, at: later(0.8) }); },
    save() { [79, 83, 86, 91].forEach((m, i) => marimba(m, 0.22, later(i * 0.07), fx)); }, patch() { noise(0.12, { v: 0.2, f: 3400, to: 1800 }); [76, 83, 88].forEach((m, i) => marimba(m, 0.24, later(0.1 + i * 0.1), fx)); },
    count(last) { marimba(last ? 84 : 72, 0.35, 0, fx); },
    click() { marimba(79, 0.16, 0, fx); }, back() { marimba(72, 0.16, 0, fx); }, join() { marimba(76, 0.25, 0, fx); marimba(83, 0.25, later(0.09), fx); },
  };
  function hit(d) { hits[cargo](d); }

  // ---------- music: a light oom-pah for people carrying something they shouldn't ----------
  const BARS = [[48, [64, 67, 72]], [45, [61, 67, 69]], [50, [65, 69, 72]], [43, [65, 67, 71]], [48, [64, 67, 72]], [41, [65, 69, 72]], [50, [66, 69, 72]], [43, [65, 71, 74]]];
  const TUNE = [76, 0, 79, 0, 76, 0, 72, 0, 73, 0, 76, 0, 81, 0, 79, 0, 77, 0, 74, 0, 77, 81, 0, 0, 79, 0, 77, 0, 74, 0, 71, 0,
    72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 77, 0, 81, 0, 84, 0, 78, 0, 81, 0, 78, 74, 0, 0, 79, 0, 0, 71, 74, 77, 0, 0];
  // Each dimension bends the same tune: other key, major or minor, speed, sound and how muffled it is.
  const MOODS = { city: {}, hell: { shift: -5, minor: 1, speed: 1.06, lead: 'sawtooth' }, space: { shift: 2, speed: 0.84, lead: 'sine', echo: 1 }, sea: { shift: -3, speed: 0.8, cut: 1500, echo: 1 }, candy: { shift: 5, speed: 1.12 }, dream: { shift: -2, minor: 1, speed: 0.8, lead: 'triangle', echo: 1 }, stage: { shift: 7, speed: 1.16, lead: 'square' }, depot: { shift: -4, speed: 1.08, lead: 'triangle' } };
  const M = () => MOODS[mood] || MOODS.city, FLAT = { 4: 1, 9: 1, 11: 1 };
  const key = (m) => (m ? m - (M().minor && FLAT[m % 12] ? 1 : 0) + (M().shift || 0) : 0);
  let next = 0, beat = 0;
  function marimba(m, v, at, out) { tone(hz(m), 0.45, { v, at, out }); tone(hz(m) * 3.98, 0.09, { v: v * 0.35, at, out }); }
  function play() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
    const busy = scene === 'play', e8 = 60 / ((busy ? 122 + danger * 26 : 100) * (M().speed || 1)) / 2;
    while (next < ac.currentTime + 0.15) {
      const i = beat % 64, bar = BARS[i >> 3], bass = key(bar[0]), ch = bar[1].map(key), s = i % 8, round = Math.floor(beat / 64) % 4, at = next + (i % 2 ? e8 * 0.22 : 0), out = music;
      if (scene !== 'end') {
        if (s === 0 || s === 4) { tone(hz(s ? bass + 7 - (bass > 45 ? 12 : 0) : bass), 0.32, { type: 'triangle', v: 0.42, at, out }); }
        if (s === 2 || s === 6) for (const m of ch) tone(hz(m), 0.11, { type: 'triangle', v: 0.09, at, out });
        const m = key(TUNE[i]); if (m && M().lead) { if (busy ? round !== 2 : round % 2 === 0) for (const k of M().echo ? [0, 1, 2] : [0]) tone(hz(m), 0.4, { type: M().lead, v: (M().lead === 'sawtooth' ? 0.06 : 0.13) / (1 + k * 1.6), at: at + k * e8 * 1.5, out, lp: 1800 }); } else if (m && (busy ? round !== 2 : round % 2 === 0 || s % 4 === 0)) marimba(m, 0.17, at, out);
        if (busy && round === 3 && m) tone(hz(m - 12), 0.2, { type: 'square', v: 0.035, at, out, lp: 1500 });
        if (busy) { noise(0.03, { v: i % 2 ? 0.035 : 0.06, f: 7500, type: 'highpass', at, out }); if (s === 0) tone(110, 0.1, { v: 0.4, to: 45, at, out }); if (s === 4) noise(0.09, { v: 0.12, f: 1900, at, out }); }
        if (busy && danger > 0.4) tone(hz(ch[i % 3] + 12), 0.08, { type: 'sawtooth', v: 0.05 * danger, at, out, lp: 2600 });
      }
      next += e8; beat++;
    }
  }
  return {
    start, setVol, sfx, hit,
    set scene(s) { if (s === 'play' && scene !== 'play') beat = 0; scene = s; }, set danger(d) { danger = d; }, set cargo(c) { cargo = c; },
    set world(w) { if (w === mood) return; mood = w; if (ac) duck.frequency.setTargetAtTime(M().cut || 18000, ac.currentTime, 0.3); },
    muffle(on) { if (ac) duck.frequency.setTargetAtTime(on ? 500 : M().cut || 18000, ac.currentTime, 0.12); },
  };
})();
