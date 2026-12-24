// How the wall traps look and move: Press, Cleaver, Volley, Crosswind and Sweeper. The shapes come from art/traps/wall.py.
// In a trap's own space the wall that carries it is at z = -1.75 and the passage runs along x, the same as in the rules (a = x, b = z).
import * as T from 'three';
import { set, lamps } from './suit.mjs';
import { CELL, DIRS, WALLED, mountOf, spin, boxes, sweepAt, galeOn, inside, wallAt } from './rules.mjs';
const PI = Math.PI, TURN = [0, -PI / 2, PI, PI / 2], near = (rate, dt) => 1 - Math.exp(-rate * dt), STREAKS = 30;
const FIX = { press: ['PressBase'], crusher: ['CleaverFrame'], darts: ['Volley'], gale: ['Crosswind'], sweep: ['SweeperRail'] };
const GO = { press: [['PressWall', 1], ['PressA', 1], ['PressB', 2 / 3], ['PressC', 1 / 3]], crusher: [['CleaverBlade', 1], ['RodA', 1], ['RodB', 2 / 3], ['RodC', 1 / 3]], darts: [], gale: [['VanesA', 1], ['VanesB', -1]], sweep: [['SweeperCar', 1]] };
const STILL = new Set(['PressA', 'PressB', 'PressC', 'RodA', 'RodB', 'RodC', 'VanesA', 'VanesB', 'SweeperRail', 'Pillar', 'Box']); // too small or too hidden for a shadow
let air = null; const streaks = () => { air ||= [new T.PlaneGeometry(1, 0.034), new T.MeshBasicMaterial({ color: 0xe8f2f6, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide })]; const m = new T.InstancedMesh(air[0], air[1], STREAKS); m.frustumCulled = false; m.castShadow = false; m.userData.keep = true; return m; };

export function make(k) {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.4); u.cells = red.userData.cells; u.wall = k; u.go = 0;
  const part = (name, file = 'wall') => { const s = set(name, { red }, file); s.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; o.castShadow &&= !STILL.has(name); }); g.add(s); return s; };
  FIX[k].forEach((n) => part(n)); u.parts = GO[k].map(([n, by]) => [part(n), by]); u.back = [part('Pillar'), u.box = part('Box', 'floor'), u.broken = part('BoxBroken', 'floor')]; u.broken.visible = false;
  if (k === 'gale') { g.add(u.air = streaks()); u.lines = Array.from({ length: STREAKS }, (_, i) => ({ at: (i * 0.618) % 1, y: [0.43, 0.93, 1.43][i % 3] + ((i * 0.37) % 1 - 0.5) * 0.3, z: (i % 2 ? -1.42 : -0.96) + ((i * 0.53) % 1 - 0.5) * 0.28, long: 0.8 + (i * 0.29) % 1 * 1.1, v: 9 + (i * 0.71) % 1 * 6 })); }
  return g;
}
export function place(g, m, t) { // walls may have changed since it was put there
  const [on, flip, ok] = mountOf(m, t), u = g.userData; g.rotation.y = TURN[on]; g.scale.x = flip ? -1 : 1; u.on = on; u.flip = flip; u.mounted = ok; u.spot = boxes({ ...t, side: ok ? on : -1, flip })[0];
  const [ax, az] = DIRS[t.d]; let n = 0; while (n < 3 && inside(m, t.x + ax * n, t.z + az * n) && !wallAt(m, t.x + ax * n, t.z + az * n, t.d)) n++; u.far = n * CELL + 1.7; // how far the wind can blow
}
export const from = (g, a, b) => { const [x, z] = spin(g.userData.on, g.userData.flip ? -a : a, b); return [g.position.x + x, g.position.z + z]; };

const M4 = new T.Matrix4();
export function move(g, s, t, dt, real) { // s: what the rules say about it, or nothing while the Architect plans
  const first = g.userData.st === undefined, u = g.userData, k = u.wall, c = u.cells, plan = !s, dead = s && !(s.hp > 0), off = s?.stun > 0, idle = dead || off, st = idle ? 0 : s?.st || 0;
  u.box.visible = !dead; u.broken.visible = !!dead; u.age = st === u.st ? (u.age || 0) + dt : 0; u.st = st; const warn = st === 1, on = st === 2, blink = real * 9 % 1 < 0.55 ? 1 : 0.35;
  c[16] = dead ? 0 : off ? 0.1 : warn ? blink * 1.2 : on ? 1.3 : 0.5; for (let i = 17; i < 32; i++) c[i] = dead ? 0.02 : off ? 0.06 : plan ? 0.42 : warn ? blink : on ? 1 : st === 3 ? 0.35 : 0.16; u.hit = false;
  if (k === 'press' || k === 'crusher') { // the same speeds as in the rules, so the picture and the damage agree
    const press = k === 'press', was = u.go; u.go = plan ? (press ? 0.3 : 0.35) : Math.max(0, Math.min(1, u.go + dt * (on ? (press ? 3.4 : 8) : -0.7))); u.hit = on && was < 1 && u.go >= 1; const shake = warn ? Math.sin(real * 75) * 0.007 : 0;
    for (const [h, by] of u.parts) if (press) h.position.set(shake * by, 0, (u.go * 1.94 + (warn ? 0.03 : 0)) * by); else h.position.set(shake * by, -(u.go * 1.7 + (warn ? 0.05 : 0)) * by, 0);
  }
  if (k === 'sweep') { const to = sweepAt(t, u.at); u.v = (to - (u.last ?? to)) / Math.max(dt, 1e-3); u.last = to; if (!idle || first) u.x = first || u.x === undefined ? to : u.x + (to - u.x) * near(Math.abs(to - u.x) > 0.1 ? 9 : 60, dt); u.parts[0][0].position.x = u.x; if (!idle && !plan) for (let i = 17; i < 32; i++) c[i] = i === 17 ? 0.95 : (i === 18) === (u.v < 0) && Math.abs(u.v) > 0.05 ? 1.1 : 0.15; }
  if (k === 'darts') { for (let j = 0; j < 3; j++) for (const i of [0, 1]) c[17 + i * 3 + j] = dead ? 0.02 : off ? 0.06 : plan ? 0.42 : warn ? (u.age > j * 0.18 ? 0.95 + Math.sin(real * 50) * 0.2 : 0.16) : on ? (u.age > j * 0.17 && u.age < j * 0.17 + 0.1 ? 2.2 : 0.5) : st === 3 ? 0.10 : 0.22; }
  if (k === 'gale') {
    const blow = !idle && (plan || galeOn(t, u.at)), soon = !idle && !plan && !blow && galeOn(t + 0.6, u.at); u.blow = blow; u.go += ((blow ? 1 : 0) - u.go) * near(blow ? 7 : 3, dt); u.parts.forEach(([h, by]) => { h.position.y = by * u.go * 0.022 + (blow && !plan ? Math.sin(real * 63 + by) * 0.004 : soon ? Math.sin(real * 80) * 0.006 : 0); }); c[17] = dead ? 0 : off ? 0.1 : soon ? blink * 1.2 : blow ? 1 : 0.15;
    u.air.visible = u.go > 0.03; if (u.air.visible) { u.lines.forEach((q, i) => { q.at += dt * q.v / u.far * (0.4 + u.go * 0.6); if (q.at > 1) q.at -= 1; const l = Math.min(q.long, q.at * u.far, (1 - q.at) * u.far) * u.go, x = -0.95 + q.at * u.far, z = Math.min(1.6, q.z + q.at * u.far * 0.14); M4.makeTranslation(x, q.y, z); M4.multiply(new T.Matrix4().makeRotationY(-0.139)); M4.multiply(new T.Matrix4().makeRotationX(i % 3 ? -PI / 2.3 : 0)); M4.multiply(new T.Matrix4().makeScale(Math.max(0.001, l), 1 + q.at * 1.2, 1)); u.air.setMatrixAt(i, M4); }); u.air.instanceMatrix.needsUpdate = true; }
  }
}

// ---------- the Volley's bolts: a flat angular head with a straight trail ----------
let head = null, shine = null, tail = null, fade = null;
export function arrow() {
  if (!head) { const P = [[0, 0, 0.24], [0.085, 0, -0.1], [0, 0.038, -0.04], [-0.085, 0, -0.1], [0, -0.038, -0.04], [0, 0, -0.03]], F = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 1, 5, 2, 2, 5, 3, 3, 5, 4, 4, 5, 1]; head = new T.BufferGeometry(); head.setAttribute('position', new T.Float32BufferAttribute(F.flatMap((i) => P[i]), 3)); shine = new T.MeshBasicMaterial({ color: new T.Color(0xff4a38).multiplyScalar(2.6), side: T.DoubleSide }); tail = new T.BoxGeometry(0.018, 0.018, 1); tail.translate(0, 0, -0.5); fade = new T.MeshBasicMaterial({ color: 0xffe2da, transparent: true, opacity: 0.5, depthWrite: false }); }
  const g = new T.Group(), t = new T.Mesh(tail, fade); for (const o of [t]) o.userData.keep = true; const h = new T.Mesh(head, shine); h.userData.keep = true; g.add(h, t); g.userData.tail = t; return g;
}
export function fly(g, b) { const u = g.userData; g.visible = true; if (u.id !== b.id) { u.id = b.id; u.a = [b.x, b.z]; u.p = [b.x, b.z]; } const vx = b.vx ?? b.x - u.p[0], vz = b.vz ?? b.z - u.p[1]; g.position.set(b.x, b.y, b.z); if (Math.hypot(vx, vz) > 1e-4) g.rotation.y = Math.atan2(vx, vz); u.p = [b.x, b.z]; u.tail.scale.z = Math.max(0.01, Math.min(1.5, Math.hypot(b.x - u.a[0], b.z - u.a[1]))); }
export { WALLED };
