// How the floor traps look and move: Needle Bed, Drop Tile, Vise, Kick Plate, Tar Grid, Heat Seam and Ghost Walk. The shapes come from art/traps/floor.py, the Ghost Walk's from art/traps/trick.py.
// A trap is a slab in the floor and a control panel that stands at the nearest wall. The floor itself gets a hole there, so the shafts are real.
import * as T from 'three';
import { set, lamps } from './suit.mjs';
import { spans, flow } from './trick.mjs';
import { CELL, GRASP, heatAt, ghostAt, sideOf, boxes } from './rules.mjs';
const PI = Math.PI, TURN = [0, -PI / 2, PI, PI / 2], near = (rate, dt) => 1 - Math.exp(-rate * dt);
const HOLE = { spikes: [1.4, 1.3], drop: [1.4, 1.3], vise: [1.5, 1.4], kick: [1.3, 1.22], tar: [1.4, 1.3], flame: [1.4, 1.3], ghostwalk: [1.4, 1.3] }, OPEN = 52 / 57.3, LIFT = 27 / 57.3;
const PARTS = { spikes: ['Bed'], drop: ['Tile'], vise: ['Bench'], kick: ['Well'], tar: ['Grate'], flame: ['Seam'], ghostwalk: ['Walk'] };
let deep = null; // the glow at the bottom of the Ghost Walk's pit

export function make(k) {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.4), hot = k === 'flame' ? lamps(0xff6a14, 2.6) : red; const cold = lamps(0x42f5ff, 2, red.userData.cells); u.cells = red.userData.cells; u.heat = hot.userData.cells; u.kind = k; u.go = 0;
  const part = (name, x = 0, y = 0, z = 0, shadow = true, mats = red) => { const h = new T.Group(), s = set(name, { red: mats, cyan: cold }, k === 'ghostwalk' ? 'trick' : 'floor'); h.position.set(x, y, z); s.position.set(-x, -y, -z); h.add(s); g.add(h); s.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; o.castShadow &&= shadow; }); return h; };
  for (const n of PARTS[k]) part(n, 0, 0, 0, false, hot);
  if (k === 'spikes') u.up = [part('NeedleA'), part('NeedleB')];
  if (k === 'drop') { u.lids = [part('LidA', 0, -0.06, -1.2), part('LidB', 0, -0.06, -1.2)]; u.struts = part('Struts'); }
  if (k === 'vise') { u.jaws = [part('JawL'), part('JawR')]; u.arms = [part('ArmL'), part('ArmR')]; }
  if (k === 'kick') { u.plate = part('Plate', 0, -0.05, 1.12); u.lifts = part('Lifts', 0, -0.38, 0); }
  if (k === 'ghostwalk') { g.add(...(u.spans = spans())); deep ||= [new T.PlaneGeometry(2.8, 2.6).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x0f7f8c })]; const m = new T.Mesh(...deep); m.position.y = -3.35; m.userData.keep = true; g.add(m); }
  if (k === 'tar') u.shards = part('Shards', 0, -0.24, 0);
  u.back = new T.Group(); g.add(u.back); const put = (name, file = 'floor') => { const s = set(name, { red }, file); s.traverse((o) => { if (o.isMesh) o.frustumCulled = true; }); u.back.add(s); return s; };
  if (k === 'ghostwalk') { put('Pillar', 'wall'); put('BoardWalk', 'trick'); } else put('Panel' + k[0].toUpperCase() + k.slice(1)); u.box = put('Box'); u.broken = put('BoxBroken'); u.broken.visible = false; return g;
}
export const facing = (t) => (t.k === 'kick' ? TURN[t.d] : t.d % 2 ? -PI / 2 : 0);
export function place(g, m, t) { const side = sideOf(m, t), u = g.userData; u.back.visible = side >= 0; if (side >= 0) u.back.rotation.y = TURN[side] - g.rotation.y; u.spot = boxes({ ...t, side })[0]; }

// s: what the rules say about it, or nothing while the Architect plans. Then every trap shows what it does.
export function move(g, s, t, dt, real) {
  if (g.userData.st === undefined) dt = 9; // the first time everything is simply where it belongs
  const u = g.userData, k = u.kind, c = u.cells, plan = !s, dead = s && !(s.hp > 0), off = s?.stun > 0, st = dead || off ? 0 : s?.st || 0; u.box.visible = !dead; u.broken.visible = !!dead; u.age = st === u.st ? (u.age || 0) + (dt < 9 ? dt : 0) : 0; u.st = st;
  const warn = st === 1, on = st === 2, blink = real * 9 % 1 < 0.55 ? 1 : 0.35, base = dead ? 0.02 : off ? 0.06 : plan ? 0.42 : warn ? blink : on ? 0.8 : st === 3 ? 0.35 : 0.13; c[16] = dead ? 0 : off ? 0.1 : warn ? blink * 1.2 : on ? 1.3 : 0.5; for (let i = 17; i < 32; i++) c[i] = base;
  if (k === 'spikes') { if (warn) for (let i = 0; i < 5; i++) c[17 + i] = u.age > i * 0.07 ? 1.1 : 0.13; u.up.forEach((h, i) => { const to = plan ? 0 : on ? 0 : warn ? -1.12 : -1.19; if (on && u.age < i * 0.05) return; h.position.y += (to - h.position.y) * near(on ? 34 : warn ? 14 : 5, dt); h.position.x = warn ? Math.sin(real * 70 + i) * 0.004 : 0; }); }
  if (k === 'drop') { u.struts.visible = plan; u.lids.forEach((h, i) => { const to = plan ? -OPEN : on ? 1.46 : warn ? 0.07 + Math.sin(real * 55 + i * 2) * 0.03 : 0; if (on && u.age < i * 0.06) return; h.rotation.x += (to - h.rotation.x) * near(on ? 11 : warn ? 30 : plan ? 60 : 3.2, dt); }); }
  if (k === 'vise') { u.go += ((on ? 1 : plan ? 0.35 : 0) - u.go) * near(on ? 24 : 2.4, dt); const w = u.go * GRASP + (warn ? Math.sin(real * 60) * 0.006 : 0); u.jaws.forEach((h, i) => { h.position.x = i ? -w : w; }); u.arms.forEach((h, i) => { h.position.x = (i ? -w : w) / 2; }); }
  if (k === 'kick') { u.go += ((on || plan ? 1 : warn ? -0.02 : 0) - u.go) * near(on ? 26 : plan ? 60 : 3, dt); u.plate.rotation.x = u.go * LIFT; const q = Math.max(0, u.go); u.lifts.visible = q > 0.12; u.lifts.scale.y = Math.max(0.05, (0.30 + q * 0.87) / 1.17); }
  if (k === 'ghostwalk') { const now = plan ? [0, 0, 2, 0] : off ? [0, 0, 0, 0] : ghostAt(t, u.at); u.now = now; flow(u.spans, now, dt, real, dead); for (let i = 0; i < 4; i++) c[21 + i] = dead ? 0.35 : now[i] === 1 ? blink : now[i] ? 0.12 : 0.9; c[16] = dead ? 0 : off ? 0.1 : now.includes(2) ? 1.3 : now.includes(1) ? blink * 1.2 : 0.5; }
  if (k === 'tar') { const to = dead || off ? 0.02 : 1; u.go += (to - u.go) * near(3, dt); u.shards.scale.y = Math.max(0.02, u.go * (1 + Math.sin(real * 1.3) * 0.03)); u.shards.visible = u.go > 0.05; }
  if (k === 'flame') { const [m, q] = dead || off ? [0, 0] : plan ? [1, 0.75] : heatAt(t, u.at), h = u.heat; u.mode = m; u.how = q; for (let i = 0; i < 7; i++) { const w = Math.sin(real * 7 + i * 2.1) * 0.12; h[17 + i] = m === 2 ? 1.25 + w * 1.4 : m === 1 ? 0.06 + q * q * (0.7 + w) : m === 3 ? 0.06 + (1 - q) * 0.9 : dead ? 0.01 : 0.06; } c[16] = dead ? 0 : off ? 0.1 : m === 2 ? 1.3 : m === 1 ? 0.3 + q * 0.8 : 0.35; }
}
export const cling = () => { const g = set('Cling', {}, 'floor'); g.visible = false; return g; };

// ---------- the holes in the floor ----------
export class Holes { // one point per cell: how far its opening reaches from the middle, along x and along z
  constructor() { this.u = { holes: { value: null }, many: { value: 1 } }; }
  size(n) { this.n = n; this.u.holes.value?.dispose(); const t = new T.DataTexture(new Uint8Array(n * n * 4), n, n); t.needsUpdate = true; this.u.holes.value = t; this.u.many.value = n; }
  cut(t, on) { const [a, b] = HOLE[t.k], w = facing(t) && t.d % 2 ? [b, a] : [a, b], q = this.u.holes.value, i = (t.z * this.n + t.x) * 4, v = on ? w.map((x) => Math.round(x * 100)) : [0, 0]; if (q.image.data[i] === v[0] && q.image.data[i + 1] === v[1]) return; q.image.data[i] = v[0]; q.image.data[i + 1] = v[1]; q.needsUpdate = true; }
  clear() { const q = this.u.holes.value; q.image.data.fill(0); q.needsUpdate = true; }
  into(m, all = false) { // all: nothing of it may be seen anywhere under the maze
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole = (modelMatrix * vec4(position, 1.)).xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole; uniform sampler2D holes; uniform float many;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{ vec2 c_ = vHole / ${CELL.toFixed(1)}; if (c_.x > 0. && c_.y > 0. && c_.x < many && c_.y < many) { ${all ? 'discard;' : `vec2 h_ = texture2D(holes, (floor(c_) + .5) / many).rg * 2.55, d_ = abs(fract(c_) - .5) * ${CELL.toFixed(1)}; if (d_.x < h_.x && d_.y < h_.y) discard;`} } }`); };
    m.customProgramCacheKey = () => (all ? 'holes all' : 'holes'); return m;
  }
}

// ---------- little pictures for the Architect's list, floor and wall ----------
const SIGNS = {
  blackout: 'M13 1L4 13H10L8 23L20 9H13L16 1Z', gravity: 'M2 2H22V4H2ZM2 20H22V22H2ZM7 6L11 11H8V18H6V11H3ZM17 18L13 13H16V6H18V13H21Z', mirror: 'M11 2H13V22H11ZM9 6V18H7L2 12L7 6ZM15 6V18H17L22 12L17 6ZM17.5 9L20 12L17.5 15Z', leech: 'M2 6H19V9H22V15H19V18H2ZM4 8V16H9V8Z',
  silence: 'M1 8H5L11 3V21L5 16H1ZM13.5 9L15 7.5L18 10.5L21 7.5L22.5 9L19.5 12L22.5 15L21 16.5L18 13.5L15 16.5L13.5 15L16.5 12Z', rhythm: 'M2 2H8V8H2ZM9 9H15V15H9ZM16 16H22V22H16ZM16 2H22V8H16ZM17.5 3.5V6.5H20.5V3.5ZM2 16H8V22H2ZM3.5 17.5V20.5H6.5V17.5Z', rust: 'M2 2H22V6H20L15 13H9L4 6H2ZM6 15H9V18H6ZM11 15H14V22H11ZM16 15H19V19H16Z', nest: 'M2 2H22V22H2ZM4 4V20H20V4ZM9 9H15V13H9ZM8 13L5 18H7L10 14ZM16 13L19 18H17L14 14ZM10 14H11.5V18H10ZM12.5 14H14V18H12.5Z',
  reverse: 'M2 4L9 12L2 20H5L12 12L5 4ZM9 4L16 12L9 20H12L19 12L12 4ZM20 2H22V22H20Z', phantom: 'M12 2L20 11H4ZM4 13H20L12 22ZM12 5.5L9 9H15ZM1 6H4V7.5H1ZM20 16H23V17.5H20Z', shift: 'M2 2H6V22H2ZM18 2H22V8H18ZM18 16H22V22H18ZM8 11H13V8L17 12L13 16V13H8Z', countdown: 'M2 3H22V21H2ZM4 5V19H20V5ZM6 7H11V9H8V11H11V17H6V15H9V13H6ZM13 7H18V17H13ZM15 9V15H16V9Z',
  jammer: 'M3 22V9L7 5V22ZM10 22V5L14 1V22ZM17 22V9L21 5V22ZM1 12H9V14H1ZM15 11H23V13H15ZM6 16H18V18H6Z', tether: 'M2 22V8L4 5H6L8 8V22ZM16 22V8L18 5H20L22 8V22ZM8 12L10 9L12 13L14 9L16 12V15L14 12L12 16L10 12L8 15Z', stasis: 'M12 1L21 6V18L12 23L3 18V6ZM12 3.4L6 6.7L12 10L18 6.7ZM5 8.5V16.8L11 20.2V11.8ZM19 8.5L13 11.8V20.2L19 16.8Z', lockdown: 'M2 2H22V7H2ZM4 7H6V22H4ZM8 7H10V18H8ZM12 7H14V22H12ZM16 7H18V18H16ZM20 7H22V22H20Z',
  siren: 'M2 2H22V22H2ZM5 5V19H19V5ZM7 7H17V17H7ZM9 9V15H15V9ZM11 11H13V13H11Z', recall: 'M1 6H10V15H1ZM3 8V13H8V8ZM14 9H23V18H14ZM16 11V16H21V11ZM11 3H18V1L22 4.5L18 8V6H11ZM13 21H6V23L2 19.5L6 16V18H13Z',
  press: 'M2 3H5V21H2ZM5 6H9V9H5ZM5 15H9V18H5ZM9 3H14V21H9ZM14 4L18 7L14 10ZM14 14L18 17L14 20ZM20 3H22V21H20Z', crusher: 'M2 2H22V5H2ZM2 5H5V21H2ZM19 5H22V21H19ZM11 5H13V9H11ZM7 9H17V13L15.4 17L13.7 13L12 17L10.3 13L8.6 17L7 13Z', darts: 'M2 3H7V8H2ZM2 10H7V15H2ZM2 17H7V22H2ZM9 5H17V3L22 5.5L17 8V6H9ZM9 12H17V10L22 12.5L17 15V13H9ZM9 19H17V17L22 19.5L17 22V20H9Z', gale: 'M2 3H8V21H2ZM4 5V8H6V5ZM4 10.5V13.5H6V10.5ZM4 16V19H6V16ZM10 5H22V7H10ZM10 11H18V13H10ZM10 17H22V19H10Z', sweep: 'M2 3H22V6H2ZM9 6H15V10H9ZM3 10H21V14H3ZM3 14H7.5L5.2 19ZM7.5 14H12L9.7 19ZM12 14H16.5L14.2 19ZM16.5 14H21L18.7 19Z',
  falseexit: 'M2 2H22V22H19V5H5V22H2ZM7 7L11 9L7 11ZM7 12L11 14L7 16ZM7 17L11 19L7 21ZM17 7V11L13 9ZM17 12V16L13 14ZM17 17V21L13 19Z', mimic: 'M4 3H20L22 9H2ZM3 9L5.5 13L8 9ZM9.5 9L12 13L14.5 9ZM16 9L18.5 13L21 9ZM2 14H22V22H2ZM10 16V19H14V16Z', ghostwalk: 'M2 9H7V12H2ZM9 9H12V10H10V12H9ZM14 11H15V12H12V11ZM17 9H22V12H17ZM9 15H11V17H9ZM13 14H15V16H13ZM11 19H13V21H11ZM2 13H4V22H2ZM20 13H22V22H20Z', turncoat: 'M8 3L2 7.5L8 12V9H18V6H8ZM16 12L22 16.5L16 21V18H6V15H16Z', echo: 'M4 3H9V8H4ZM3 9H10V15H9V21H7V16H6V21H4V15H3ZM14 3H16V4H14ZM18 3H19V5H18ZM14 7H16V8H14ZM13 10H14V13H13ZM19 10H20V13H19ZM14 16H15V19H14ZM18 16H19V19H18Z', blind: 'M12 1L16 5H13V8H11V5H8ZM2 10L7 12V22L2 20ZM8 12L11 10V20L8 22ZM12 10L17 12V22L12 20ZM18 12L22 10V20L18 22Z',
  spikes: 'M5 19L10 5H14L9 19ZM12 19L17 5H21L16 19Z', drop: 'M3 3H21V21H3ZM5 5V19H19V5ZM11 7H13V12H16L12 17L8 12H11Z', vise: 'M2 12L7 7V10H10V14H7V17ZM11 5H13V19H11ZM22 12L17 7V10H14V14H17V17Z', kick: 'M3 5H7L12 12L7 19H3L8 12ZM11 5H15L20 12L15 19H11L16 12Z', tar: 'M2 20L4 12L7 15L9 7L12 13L13 3L16 13L19 8L18 16L22 13L21 20Z', flame: 'M5 3H8L6 8L9 13L6 21H3L6 13L3 8ZM12 3H15L13 8L16 13L13 21H10L13 13L10 8ZM19 3H22L20 8L23 13L20 21H17L20 13L17 8Z', redline: 'M2 3H5V21H2ZM19 3H22V21H19ZM6 6H18V8H6ZM6 11H18V13H6ZM6 16H18V18H6Z',
};
Object.assign(SIGNS, { // the abilities
  blink: 'M1 5H9V7H1ZM3 11H11V13H3ZM1 17H9V19H1ZM13 3L22 12L13 21V16L17 12L13 8Z',
  drive: 'M2 19L8 5H12L6 19ZM9 19L15 5H19L13 19ZM17 19L20 12L23 12L20 19Z',
  hop: 'M12 1L19 9H15V14H9V9H5ZM3 17H21V20H3ZM6 21.5H10V23H6ZM14 21.5H18V23H14Z',
  rewind: 'M3 3H21V21H9V18H18V6H6V10H10L4.5 16L-0.5 10H3ZM11 9H13V13H16V15H11Z',
  guard: 'M4 2H20V14L12 22L4 14ZM7 5V13L12 18L17 13V5ZM9 7H15V9H11V12H9Z',
  still: 'M7 2H17L22 7V17L17 22H7L2 17V7ZM8 5L5 8V16L8 19H16L19 16V8L16 5ZM8 8H10V16H8ZM14 8H16V16H14Z',
  mend: 'M9 2H15V9H22V15H15V22H9V15H2V9H9ZM11 11H13V13H11Z',
  deflect: 'M2 2H6L12 9L18 2H22V6L15 12L22 18V22H18L12 15L6 22H2V18L9 12L2 6Z',
  sonar: 'M2 2H9V4H4V9H2ZM15 2H22V9H20V4H15ZM2 15H4V20H9V22H2ZM20 15H22V22H15V20H20ZM7 7H17V17H7ZM9 9V15H15V9Z',
  emp: 'M13 1L5 13H11L8 23L19 9H13L17 1ZM1 4L5 7L4 9L0 6ZM23 15L19 17L20 19L24 18Z',
  decoy: 'M9 1H13V6H9ZM7 7H15V14H13V23H9V14H7ZM17 3H19V6H17ZM17 8H21V13H19V21H17ZM3 9H5V14H3Z',
  link: 'M11 9H13V23H11ZM12 2L15 5L12 8L9 5ZM5 4H7V12H5ZM17 4H19V12H17ZM1 2H3V14H1ZM21 2H23V14H21ZM7 20H17V23H7Z',
  beam: 'M1 9H7V15H1ZM8 10.5H23V13.5H8ZM10 5L14 8H10ZM10 19L14 16H10Z',
  wave: 'M10 10H14V14H10ZM6 6H18V8H8V16H16V8H18V18H6ZM2 2H22V4H4V20H20V4H22V22H2Z',
  chain: 'M1 4H6V9H1ZM9 13H14V18H9ZM18 3H23V8H18ZM6 7L10 12L9 13L5 9ZM14 14L18 7L19 8L15 15ZM15 19H22V21H15Z',
  ghost: 'M9 2H15V4H11V8H9ZM15 6H17V10H15ZM5 11H8V13H7V17H5ZM16 11H19V17H17V13H16ZM9 15H11V22H9ZM13 19H15V22H13ZM11 10H13V13H11Z',
  swarm: 'M3 2L8 7H5V12H1V7H-1ZM12 2L17 7H14V14H10V7H7ZM21 2L25 7H23V12H19V7H16ZM11 16H13V22H11ZM2 14H4V19H2ZM20 14H22V19H20Z',
  drone: 'M1 4H9V6H6V9H18V6H15V4H23V6H20V11L16 17H8L4 11V6H1ZM10 11V14H14V11ZM11 18H13V22H11Z',
  hole: 'M8 1H20V4H23V16H20V7H11V4H8ZM4 8H7V17H13V20H16V23H4V20H1V8ZM10 10H14V14H10Z' });
export const icon = (k) => { if (!SIGNS[k]) return null; const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SIGNS[k]); p.setAttribute('fill-rule', 'evenodd'); s.append(p); return s; };
