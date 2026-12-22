// All sound is made here from oscillators and noise: no files. Music follows the theme, and gets busier as things heat up.
let ac = null, master, fx, music, wet, hiss; const vol = { music: 0.5, fx: 0.8 }, R = Math.random;
export const state = { theme: 'monolith', heat: 0, scene: 'menu', x: 0, z: 0, yaw: 0, top: false };
export function start() {
  if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
  master = ac.createDynamicsCompressor(); master.connect(ac.destination); fx = ac.createGain(); music = ac.createGain(); fx.connect(master); music.connect(master);
  const n = ac.sampleRate * 2; hiss = ac.createBuffer(1, n, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
  const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (R() * 2 - 1) * (1 - i / q.length) ** 3; }
  wet = ac.createConvolver(); wet.buffer = ir; const w = ac.createGain(); w.gain.value = 0.32; wet.connect(w); w.connect(master); setVol({}); next = ac.currentTime + 0.1; setInterval(play, 40);
}
export function setVol(v) { Object.assign(vol, v); if (ac) { fx.gain.value = vol.fx; music.gain.value = vol.music * 0.8; } }
function out(at, to = fx, echo = 0.25) { // where a sound comes from, relative to the listener
  const g = ac.createGain(); let v = 1; const p = ac.createStereoPanner();
  if (at) { const dx = at[0] - state.x, dz = at[1] - state.z, d = Math.hypot(dx, dz); v = state.top ? 0.5 : 1 / (1 + (d / 7) ** 2); p.pan.value = state.top ? 0 : Math.max(-0.85, Math.min(0.85, (dx * Math.cos(state.yaw) - dz * Math.sin(state.yaw)) / (d + 1.5))); }
  g.gain.value = v; g.connect(p); p.connect(to); if (echo) { const e = ac.createGain(); e.gain.value = echo; p.connect(e); e.connect(wet); } return g;
}
function tone(o, f, len, { type = 'sine', v = 0.2, to = 0, a = 0.004, at = 0, lp = 0, q = 1 } = {}) {
  const t = ac.currentTime + at, s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + len); let k = s; if (lp) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; b.Q.value = q; s.connect(b); k = b; } k.connect(g); g.connect(o); s.start(t); s.stop(t + len + 0.03);
}
function noise(o, len, { v = 0.3, f = 1000, to = 0, q = 0.8, type = 'bandpass', a = 0.002, at = 0 } = {}) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(o); s.start(t, R()); s.stop(t + len + 0.03);
}
const S = {
  click(o) { tone(o, 620, 0.05, { type: 'triangle', v: 0.12 }); }, tick(o) { noise(o, 0.03, { v: 0.25, f: 2600, q: 3 }); }, no(o) { tone(o, 180, 0.28, { type: 'sawtooth', v: 0.12, to: 110, lp: 900 }); }, pad(o, i) { tone(o, 262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12), 0.4, { type: 'triangle', v: 0.2 }); },
  solved(o) { [523, 659, 784, 1047].forEach((f, i) => tone(o, f, 0.5, { type: 'triangle', v: 0.14, at: i * 0.08 })); }, wall(o) { noise(o, 0.12, { v: 0.4, f: 420, to: 160 }); tone(o, 110, 0.1, { v: 0.25, to: 60 }); }, place(o) { noise(o, 0.07, { v: 0.3, f: 1500 }); tone(o, 240, 0.1, { type: 'triangle', v: 0.15, to: 380 }); }, erase(o) { noise(o, 0.12, { v: 0.2, f: 800, to: 300 }); },
  gun(o, w) {
    if (w === 0) { tone(o, 1500 + R() * 200, 0.09, { type: 'sawtooth', v: 0.13, to: 190, lp: 5000 }); noise(o, 0.07, { v: 0.4, f: 2400, to: 700 }); tone(o, 130, 0.07, { v: 0.4, to: 55 }); }
    if (w === 1) { noise(o, 0.38, { v: 0.95, f: 1300, to: 130, q: 0.5 }); tone(o, 105, 0.26, { v: 0.85, to: 34 }); noise(o, 0.09, { v: 0.25, f: 2100, q: 2, at: 0.36 }); noise(o, 0.07, { v: 0.25, f: 1500, q: 2, at: 0.5 }); }
    if (w === 2) { tone(o, 2900, 0.45, { type: 'sawtooth', v: 0.15, to: 90, lp: 6000 }); tone(o, 75, 0.35, { v: 0.6, to: 28 }); noise(o, 0.3, { v: 0.45, f: 5000, to: 600 }); }
  },
  dry(o) { noise(o, 0.03, { v: 0.3, f: 3200, q: 4 }); }, reload(o, w) { for (const [at, f] of [[0.1, 1300], [0.55, 700], [0.95, 1700], [1.25, 2300]]) noise(o, 0.06, { v: 0.32, f: f + w * 150, q: 3, at }); }, swap(o) { noise(o, 0.09, { v: 0.2, f: 1100, to: 2200, q: 2 }); }, slash(o) { noise(o, 0.2, { v: 0.35, f: 900, to: 4200, q: 1.2, a: 0.03 }); tone(o, 900, 0.22, { v: 0.05, to: 2100 }); },
  hit(o, head) { noise(o, 0.05, { v: 0.35, f: 1900, q: 2 }); tone(o, head ? 1900 : 1100, 0.07, { type: 'triangle', v: head ? 0.2 : 0.1 }); }, kill(o) { noise(o, 0.4, { v: 0.55, f: 1500, to: 120 }); tone(o, 320, 0.45, { type: 'sawtooth', v: 0.18, to: 40, lp: 1400 }); for (let i = 0; i < 4; i++) noise(o, 0.05, { v: 0.2, f: 1500 + R() * 2500, q: 5, at: 0.1 + R() * 0.3 }); },
  hurt(o) { tone(o, 160, 0.22, { type: 'sawtooth', v: 0.3, to: 70, lp: 700 }); noise(o, 0.13, { v: 0.4, f: 500 }); }, died(o) { tone(o, 220, 1.3, { type: 'sawtooth', v: 0.25, to: 36, lp: 900 }); noise(o, 0.9, { v: 0.4, f: 500, to: 70 }); },
  step(o) { noise(o, 0.07, { v: 0.13, f: 260 + R() * 160, q: 1 }); noise(o, 0.03, { v: 0.05, f: 1900 }); }, jump(o) { noise(o, 0.12, { v: 0.1, f: 500, to: 900 }); }, land(o) { noise(o, 0.12, { v: 0.25, f: 240, to: 110 }); },
  boom(o) { noise(o, 0.9, { v: 1, f: 900, to: 60, q: 0.4 }); tone(o, 90, 0.7, { v: 0.9, to: 24 }); }, bolt(o) { tone(o, 700, 0.22, { type: 'square', v: 0.09, to: 240, lp: 2200 }); }, spark(o) { noise(o, 0.06, { v: 0.12, f: 3500 }); }, zap(o) { tone(o, 1500, 0.25, { type: 'sawtooth', v: 0.16, to: 140, lp: 4000 }); noise(o, 0.16, { v: 0.35, f: 5200, q: 2 }); },
  beep(o) { for (let i = 0; i < 4; i++) tone(o, 1650, 0.06, { type: 'square', v: 0.12, at: i * 0.12 }); }, lock(o) { tone(o, 880, 0.1, { type: 'square', v: 0.09 }); tone(o, 1175, 0.14, { type: 'square', v: 0.09, at: 0.12 }); }, spikes(o) { noise(o, 0.16, { v: 0.6, f: 4200, to: 1400, q: 2.5 }); tone(o, 1250, 0.35, { type: 'triangle', v: 0.1, to: 1180 }); }, flame(o) { noise(o, 1.4, { v: 0.45, f: 300, to: 750, q: 0.5, a: 0.08 }); }, slashed(o) { noise(o, 0.2, { v: 0.5, f: 3000, to: 700 }); },
  recall(o) { for (let i = 0; i < 8; i++) tone(o, 900 / 1.2 ** i, 0.3, { type: 'triangle', v: 0.14, at: i * 0.05 }); noise(o, 0.8, { v: 0.2, f: 4000, to: 200 }); }, wind(o, k) { if (k === 'brute') tone(o, 65, 0.7, { type: 'sawtooth', v: 0.4, to: 120, lp: 500, a: 0.2 }); else if (k === 'seeker') tone(o, 400, 0.45, { v: 0.1, to: 1300, a: 0.2 }); else noise(o, 0.2, { v: 0.25, f: 2800, to: 5200, q: 5 }); }, strike(o, k) { if (k === 'brute') { noise(o, 0.5, { v: 0.9, f: 300, to: 60, q: 0.5 }); tone(o, 60, 0.5, { v: 0.9, to: 26 }); } else noise(o, 0.12, { v: 0.35, f: 1900, to: 700, q: 2 }); },
  spot(o, k) { if (k === 'brute') { tone(o, 80, 1, { type: 'sawtooth', v: 0.35, to: 48, lp: 420, a: 0.1 }); } else if (k === 'seeker') { tone(o, 1200, 0.12, { v: 0.12 }); tone(o, 1600, 0.2, { v: 0.12, at: 0.13 }); } else for (let i = 0; i < 6; i++) noise(o, 0.03, { v: 0.35, f: 2400 + R() * 2600, q: 7, at: i * 0.05 }); },
  rift(o) { tone(o, 55, 1.4, { type: 'sawtooth', v: 0.3, to: 210, lp: 900, a: 0.4 }); noise(o, 1.4, { v: 0.3, f: 300, to: 3200, a: 0.5 }); }, spawn(o) { noise(o, 0.3, { v: 0.35, f: 1800, to: 300 }); }, pick(o) { [660, 990].forEach((f, i) => tone(o, f, 0.16, { type: 'triangle', v: 0.16, at: i * 0.07 })); },
  lit(o) { [220, 277, 330, 440].forEach((f, i) => tone(o, f, 1.2, { type: 'sawtooth', v: 0.06, at: i * 0.1, lp: 1800 })); }, seal(o) { noise(o, 0.35, { v: 0.6, f: 350, to: 100 }); [392, 523, 659].forEach((f, i) => tone(o, f, 0.9, { type: 'triangle', v: 0.15, at: 0.12 + i * 0.09 })); }, open(o) { noise(o, 2.4, { v: 0.7, f: 110, to: 260, q: 0.6, a: 0.4 }); [131, 196, 262, 392, 523].forEach((f, i) => tone(o, f, 2.4, { type: 'sawtooth', v: 0.07, at: i * 0.13, lp: 2400 })); },
  scan(o) { tone(o, 500, 0.7, { v: 0.14, to: 1900 }); tone(o, 1900, 0.7, { v: 0.07, at: 0.15, to: 500 }); }, pulse(o) { tone(o, 140, 0.8, { type: 'square', v: 0.15, to: 30, lp: 900 }); noise(o, 0.6, { v: 0.35, f: 6000, to: 300 }); }, supply(o) { [440, 660, 880].forEach((f, i) => tone(o, f, 0.3, { type: 'triangle', v: 0.14, at: i * 0.09 })); }, ping(o) { tone(o, 1319, 0.5, { v: 0.2 }); tone(o, 1760, 0.6, { v: 0.12, at: 0.09 }); }, call(o) { tone(o, 740, 0.12, { type: 'triangle', v: 0.2 }); tone(o, 988, 0.2, { type: 'triangle', v: 0.2, at: 0.1 }); },
  dark(o) { tone(o, 400, 1.2, { type: 'sawtooth', v: 0.2, to: 30, lp: 1200 }); }, frenzy(o) { for (let i = 0; i < 3; i++) tone(o, 196, 0.35, { type: 'sawtooth', v: 0.16, to: 294, lp: 1500, at: i * 0.38 }); }, clock(o) { noise(o, 0.03, { v: 0.35, f: 1800, q: 6 }); }, begin(o) { tone(o, 49, 2.2, { type: 'sawtooth', v: 0.4, lp: 420 }); noise(o, 1.6, { v: 0.5, f: 130, to: 400 }); tone(o, 98, 1.6, { type: 'sawtooth', v: 0.2, lp: 900, at: 0.12 }); },
  won(o) { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(o, f, 1.5, { type: 'triangle', v: 0.13, at: i * 0.11 })); }, lost(o) { [220, 208, 165, 110].forEach((f, i) => tone(o, f, 1.4, { type: 'sawtooth', v: 0.1, at: i * 0.24, lp: 900 })); },
};
export function sfx(k, a, at) { if (ac && ac.state === 'running' && S[k]) S[k](out(at, fx, at ? 0.3 : 0.1), a); }

// ---------- music ----------
const TUNES = { // beats a minute, root note, scale, chords, sound of the high part, drum style
  monolith: [92, 38, [0, 2, 3, 5, 7, 8, 10], [0, 5, 3, 4], 'triangle', 'machine'], temple: [84, 40, [0, 1, 4, 5, 7, 8, 10], [0, 1, 0, 6], 'triangle', 'hand'], neon: [112, 36, [0, 2, 3, 5, 7, 9, 10], [0, 3, 6, 4], 'sawtooth', 'machine'],
  garden: [76, 41, [0, 2, 3, 5, 7, 8, 11], [0, 3, 4, 0], 'sine', 'hand'], frost: [80, 43, [0, 2, 4, 6, 7, 9, 11], [0, 1, 4, 5], 'sine', 'soft'], inferno: [104, 34, [0, 1, 3, 5, 6, 8, 10], [0, 1, 4, 1], 'square', 'machine'],
};
let next = 0, step = 0, warm = 0; const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function play() {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.12) {
    const [bpm, root, scale, chords, lead, kit] = TUNES[state.theme] || TUNES.monolith, len = 60 / bpm / 4, at = Math.max(0, next - ac.currentTime), s = step % 16, bar = step >> 4, note = (k, o = 0) => hz(root + 12 * o + scale[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7)), ch = chords[(bar >> 1) % 4], run = state.scene === 'run';
    const goal = run ? 0.35 + state.heat * 0.65 : state.scene === 'build' ? 0.3 : 0.12; warm += (goal - warm) * 0.05;
    if (step % 32 === 0) for (const k of [0, 2, 4]) for (const d of [0.997, 1.003]) tone(music, note(ch + k, 1) * d, len * 34, { type: 'sawtooth', v: 0.026, lp: 420 + warm * 900, a: len * 9, at });
    if (s % 8 === 0) tone(music, note(ch, 0), len * 7, { type: 'triangle', v: 0.2, at, lp: 500 });
    if (warm > 0.2) { if (kit === 'machine' ? s % 4 === 0 : s === 0 || s === 6 || s === 10) { tone(music, 125, 0.16, { v: 0.42 * Math.min(1, warm + 0.3), to: 38, at }); noise(music, 0.02, { v: 0.1, f: 2500, at }); } if (kit === 'hand' && [3, 4, 11, 14].includes(s)) tone(music, 240 + (s % 3) * 60, 0.11, { v: 0.15, to: 170, at }); }
    if (warm > 0.38) { if (s === 4 || s === 12) noise(music, 0.15, { v: 0.2, f: kit === 'soft' ? 3500 : 1700, q: 0.6, at }); if (s % 2 === 0) noise(music, 0.03, { v: 0.05 + (s % 4 ? 0.04 : 0), f: 8500, type: 'highpass', at }); tone(music, note(ch + (s % 8 === 6 ? 4 : 0), s % 4 === 2 ? 1 : 0), len * 0.9, { type: 'sawtooth', v: 0.09 + warm * 0.05, lp: 340 + warm * 900, q: 5, at }); }
    if (warm > 0.55 && s % 2 === 0) tone(music, note(ch + [0, 2, 4, 6, 7, 6, 4, 2][s >> 1], 3), len * 2.4, { type: lead, v: lead === 'sine' ? 0.07 : 0.03, lp: 2600, at });
    if (warm <= 0.55 && [0, 6, 11].includes(s) && R() < 0.42) { const o = out(null, music, 0.8); tone(o, note(ch + [0, 2, 4, 6][R() * 4 | 0], 3), 1.7, { type: lead === 'sawtooth' ? 'triangle' : lead, v: 0.055, at, a: 0.02 }); }
    if (warm > 0.8 && s === 0 && bar % 2 === 0) tone(music, note(ch, 2), len * 14, { type: 'sawtooth', v: 0.05, to: note(ch, 2) * 1.06, lp: 1300, a: len * 5, at });
    step++; next += len;
  }
}
