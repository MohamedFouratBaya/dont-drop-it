// How the control traps look and move: Jammer, Tether, Stasis, Lockdown, Beacon and Recall. The shapes come from art/traps/control.py.
// They use the same space as the wall traps: the wall that carries them is at z = -1.75 and the passage runs along x. Wall.place puts them there.
import * as T from 'three';
import { set, lamps } from './suit.mjs';
import { light } from './trick.mjs';
import { MID } from './rules.mjs';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k), near = (rate, dt) => 1 - Math.exp(-rate * dt), keep = (m) => { m.userData.keep = true; m.castShadow = false; m.receiveShadow = false; return m; }, chance = (a) => { const v = Math.sin(a * 127.1) * 43758.5; return v - Math.floor(v); };
const FIX = { jammer: ['Jammer', 'BoardJammer'], tether: ['TetherA', 'TetherB', 'BoardTether'], stasis: ['StasisBase', 'BoardStasis'], lockdown: ['LockFrame', 'BoardLockdown'], siren: ['BeaconArm', 'BoardBeacon'], recall: ['RecallPad', 'BoardRecall'] };
const GLOW = { jammer: 0xa050ff, recall: 0xa050ff, stasis: 0x42f5ff, lockdown: 0x35ff8c }, NOSHADE = /^(Board|Pillar|Box|RecallPad|StasisBase|Strand)/, BARS = [-1.23, -0.82, -0.41, 0, 0.41, 0.82, 1.23], ORDER = [2, 5, 0, 3, 6, 1, 4], REST = [0, 0.84, 1.68], UP = 2.5, SHREDS = 22, RISE = 14, DASHES = 24;

// Flat light: square outlines and small pieces, all of them straight
let outline = null, shred = null; const M4 = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Z = new T.Vector3(), E = new T.Euler();
const square = () => { if (outline) return outline; const s = new T.Shape([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => new T.Vector2(x, y))); s.holes.push(new T.Path([[-0.46, -0.46], [-0.46, 0.46], [0.46, 0.46], [0.46, -0.46]].map(([x, y]) => new T.Vector2(x, y)))); return outline = new T.ShapeGeometry(s); };
const beam = (c, k = 1, o = 0.8) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
const pieces = (n, c, k, o) => { shred ||= new T.BoxGeometry(1, 1, 1); const m = keep(new T.InstancedMesh(shred, beam(c, k, o), n)); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, M4.makeScale(0, 0, 0)); return m; };
const lay = (m, i, x, y, z, a, b, c, turn = 0) => m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, turn, 0)), Z.set(a, b, c)));

export function make(k) {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.4), c = u.cells = red.userData.cells, glow = GLOW[k] ? lamps(GLOW[k], 2.3, c) : red; u.control = k; u.go = 0;
  const part = (name, file = 'control', into = g, mats = { red, cyan: glow }) => { const s = set(name, mats, file); s.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; o.castShadow &&= !NOSHADE.test(name); }); into.add(s); return s; };
  FIX[k].forEach((n) => part(n)); u.back = [part('Pillar', 'wall'), u.box = part('Box', 'floor'), u.broken = part('BoxBroken', 'floor')]; u.broken.visible = false;
  if (k === 'jammer') g.add(u.noise = pieces(SHREDS, 0xa860ff, 1.8, 0.75));
  if (k === 'tether') u.strands = [part('Strand'), part('Strand')];
  if (k === 'stasis') { const m = light(); u.light = m.uniforms; u.cage = part('Cage', 'control', g, { cyan: m, crystal: m }); u.cage.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.renderOrder = 4; } }); }
  if (k === 'lockdown') { u.gate = new T.Group(); u.gate.position.x = 2; u.gate.rotation.y = -PI / 2; g.add(u.gate); u.bars = [0, 1, 2].map((n) => { const list = []; set('Bar' + n, { red, cyan: glow }, 'control').traverse((o) => { if (!o.isMesh) return; const m = new T.InstancedMesh(o.geometry, o.material, 7); m.userData.keep = true; m.castShadow = !n; m.receiveShadow = true; m.frustumCulled = false; u.gate.add(m); list.push(m); }); return list; }); }
  if (k === 'siren') { u.horn = new T.Group(); u.horn.position.set(MID, 1.98, -1.24); const s = part('Horn', 'control', u.horn); s.position.set(-MID, -1.98, 1.24); g.add(u.horn); u.waves = Array.from({ length: 5 }, () => { const w = keep(new T.Mesh(square(), beam(0xff3020, 1.6, 0))); w.visible = false; u.horn.add(w); return w; }); }
  if (k === 'recall') { u.rings = [0, 1, 2].map(() => { const w = keep(new T.Mesh(square(), beam(0xa860ff, 1.7, 0))); w.rotation.x = -PI / 2; g.add(w); return w; }); g.add(u.rise = pieces(RISE, 0xb070ff, 1.7, 0.8)); g.add(u.dash = pieces(DASHES, 0xb070ff, 2, 1)); u.dash.material.depthTest = false; u.dash.material.fog = false; u.dash.renderOrder = 9; u.dash.visible = false; }
  return g;
}
const reach = (s, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01; s.position.set(...a); s.rotation.set(0, Math.atan2(-dz, dx), Math.asin(dy / l), 'YZX'); s.scale.set(l, 1, 1); }; // lays a strand from one point to another

// s: what the rules say about it, or nothing while the Architect plans. who: the Runner in this trap's own space. mate: the other pad, the same way
export function move(g, s, t, dt, real, { who = null, mate = null } = {}) {
  const first = g.userData.st === undefined; if (first) dt = 9; const u = g.userData, k = u.control, c = u.cells, plan = !s, dead = s && !(s.hp > 0), off = s?.stun > 0, idle = dead || off, st = idle ? 0 : s?.st || 0, warn = st === 1, on = st === 2, rest = st === 3, step = dt < 9 ? dt : 0, blink = real * 9 % 1 < 0.55 ? 1 : 0.35;
  u.box.visible = !dead; u.broken.visible = !!dead; u.age = st === u.st ? (u.age || 0) + step : 0; u.st = st; c[16] = dead ? 0 : off ? 0.1 : warn ? blink * 1.2 : on ? 1.3 : 0.5; const low = dead ? 0.02 : off ? 0.06 : 0; for (let i = 17; i < 32; i++) c[i] = low || 0.3;
  if (k === 'jammer') {
    const f = plan ? 0.8 : on ? 1 : warn ? clamp(u.age) * 0.6 : rest ? 0.05 : 0.18; for (let i = 0; i < 4; i++) c[17 + i] = low || (on ? (chance((real * 17 | 0) + i * 9.3) < 0.22 ? 0.1 : 1.15) : warn ? (u.age * 4 > i ? blink : 0.12) : f); c[21] = low || (on ? 0.8 + Math.sin(real * 20) * 0.4 : f);
    u.noise.visible = !idle && (on || warn || plan); if (u.noise.visible) { for (let i = 0; i < SHREDS; i++) { const beat = Math.floor(real * (9 + i % 5) + i * 0.37), r = (j) => chance(beat * 1.7 + i * 7.1 + j * 3.3), here = r(0) < f * 0.75, y = 0.5 + r(1) * 1.9; lay(u.noise, i, MID + (r(2) - 0.5) * 1.35, y, -1.12 + (r(3) - 0.5) * 1.0, here ? 0.12 + r(4) * 0.55 : 0, here ? 0.012 + r(5) * 0.035 : 0, here ? 0.012 : 0); } u.noise.instanceMatrix.needsUpdate = true; }
  }
  if (k === 'tether') {
    const tied = on && who, live = plan || (!idle && !rest); c[17] = c[18] = low || (live ? 1.1 + Math.sin(real * 7) * 0.12 : 0.15); c[19] = low || (tied ? 0.8 : 0.5 + Math.sin(real * 23) * 0.1); const to = tied ? [who[0], who[1] + 0.8, who[2]] : [MID, 0.78, 0], flick = Math.floor(real * (tied ? 22 : 9)) % 2 ? 1 : -1;
    u.go += ((live ? 1 : 0) - u.go) * near(rest || idle ? 30 : 9, dt); u.strands.forEach((q, i) => { q.visible = u.go > 0.03; if (!q.visible) return; const a = [MID, 0.78, i ? 1.2 : -1.2], b = to.map((v, j) => a[j] + (v - a[j]) * soft(clamp(u.go))); reach(q, a, b); q.scale.y = flick * (tied ? 1.5 : 0.9 + Math.sin(real * 13 + i) * 0.25); });
  }
  if (k === 'stasis') {
    const up = plan ? 1 : on ? 1 : 0; u.go = plan ? 1 : clamp(u.go + step * (up ? 6 : -4)); for (let i = 0; i < 4; i++) c[17 + i] = low || (warn ? blink * 1.3 : on ? 1.1 : rest ? 0.12 : 0.5 + 0.35 * (((real * 2.5 | 0) + i) % 4 === 0)); c[21] = low || (warn || on || plan ? 1.1 : rest ? 0.1 : 0.4);
    u.cage.visible = u.go > 0.02; if (u.cage.visible) { u.cage.scale.y = Math.max(0.01, soft(u.go)); u.light.t.value = real; u.light.o.value = plan ? 0.35 : 0.5; u.light.n.value = on ? 0.5 * Math.max(0, 1 - u.age * 4) : plan ? 0 : 1 - u.go; }
  }
  if (k === 'lockdown') { // the same speeds as in the rules, so what you see is what stops you
    const was = u.go; u.go = plan ? 0.62 : clamp(u.go + step * (on ? 3.5 : -1.1)); u.hit = on && was < 1 && u.go >= 1; c[17] = low || (on || plan ? 1.2 : warn ? blink * 1.3 : 0.45); c[18] = low || (warn ? (u.age * 9 % 1 < 0.6 ? 1.3 : 0.2) : on ? 0.9 : 0.12); c[21] = low || (on ? blink * 1.2 : 0.3);
    if (was !== u.go || first || warn || u.shook) { u.shook = warn; for (let i = 0; i < 7; i++) { const p = clamp(u.go * 1.5 - ORDER[i] * 0.083), foot = UP * (1 - p * p) + (warn ? Math.abs(Math.sin(real * 47 + i * 2)) * 0.02 : 0); REST.forEach((h, n) => { M4.makeTranslation(BARS[i], Math.max(h, foot), 0); for (const m of u.bars[n]) m.setMatrixAt(i, M4); }); } for (const l of u.bars) for (const m of l) m.instanceMatrix.needsUpdate = true; }
  }
  if (k === 'siren') {
    const see = who && (warn || on) ? clamp(Math.atan2(who[0] - MID, Math.max(0.3, who[2] + 1.24)), -0.75, 0.75) : idle ? 0 : Math.sin(real * 0.8 + g.position.x) * 0.3; u.horn.rotation.y += (see - u.horn.rotation.y) * near(warn || on ? 12 : 3, dt); u.horn.rotation.x += ((dead ? 0.42 : 0) + (on ? Math.sin(real * 70) * 0.012 : 0) - u.horn.rotation.x) * near(18, dt);
    for (let i = 0; i < 3; i++) c[17 + i] = low || (on ? (((real * 8 | 0) + i) % 3 === 0 ? 1.4 : 0.35) : warn ? (u.age * 5 > 2 - i ? 1.2 : 0.15) : rest ? 0.12 : 0.45); c[20] = low || (on ? 0.9 : warn ? 0.4 : 0.12);
    u.waves.forEach((w, i) => { const a = plan ? (real * 0.5 + i / 5) % 1 : (u.age * 1.5 + 1 - i / 5) % 1, here = plan ? i < 3 : on && u.age * 1.5 > i / 5; w.visible = here; if (!here) return; w.position.z = 0.76 + a * 2.1; w.scale.setScalar(0.9 + a * 1.7); w.material.opacity = (1 - a) * 0.8; });
  }
  if (k === 'recall') {
    const f = plan ? 0.6 : warn ? 1 : rest ? clamp(1 - u.age * 1.4) : idle ? 0 : 0.28, ready = !idle && !rest; for (let i = 0; i < 3; i++) c[17 + i] = low || (warn ? 1.3 : ready ? 0.55 + 0.35 * (((real * 3 | 0) + i) % 3 === 0) : 0.06); c[20] = low || (ready ? 0.9 : blink * 0.2);
    u.rings.forEach((w, i) => { const a = (real * (warn ? 1.8 : 0.45) + i / 3) % 1; w.visible = f > 0.02; w.position.set(MID, 0.14 + a * (rest ? 2.1 : 0.4 + f * 1.3), 0); w.scale.setScalar(1.02 - i * 0.26); w.material.opacity = (1 - a) * f; }); u.rise.visible = f > 0.02; if (u.rise.visible) { for (let i = 0; i < RISE; i++) { const a = (real * (0.35 + chance(i) * 0.5) * (warn || rest ? 2.2 : 1) + chance(i + 40)) % 1, w = 0.035 + chance(i + 9) * 0.09, q = (1 - a) * Math.min(1, a * 6) * Math.min(1, f + 0.35); lay(u.rise, i, MID + (chance(i + 3) - 0.5) * 1.15, 0.15 + a * 1.9, (chance(i + 5) - 0.5) * 1.15, w * q, w * q, w * q * 0.25, chance(i + 7) * 3 + real * 0.8); } u.rise.instanceMatrix.needsUpdate = true; }
    u.dash.visible = !!mate; if (mate) { const dx = mate[0] - MID, dz = mate[2], l = Math.hypot(dx, dz), n = Math.min(DASHES, Math.max(3, Math.round(l / 1.1))), a = Math.atan2(-dz, dx); for (let i = 0; i < DASHES; i++) { const p = (i + real * 0.6 % 1) / n; lay(u.dash, i, MID + dx * p, 3.5, dz * p, i < n && p < 1 ? 0.5 : 0, 0.02, i < n && p < 1 ? 0.16 : 0, a); } u.dash.instanceMatrix.needsUpdate = true; }
  }
}
