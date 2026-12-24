// Every model in the game: weapons, enemies, traps, the Runner, the locks and the final door. The shapes come from art/, and move here.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CELL, WALL, HIGH, DIRS, ENEMIES } from './rules.mjs';
import { set, lamps } from './suit.mjs';
let slit = null; // the light in the eyes of every Hunter
const PI = Math.PI, mats = new Map();
export const mat = (color, rough = 0.6, metal = 0, glow = 0, extra) => { const k = [color, rough, metal, glow, JSON.stringify(extra || 0)].join(); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...(glow ? { emissive: color, emissiveIntensity: glow * 0.42 } : {}), ...extra })); return mats.get(k); };
const put = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const mesh = (g, m, ...at) => put(new T.Mesh(g, m), ...at);
// Every shape has flat sides and hard edges. Nothing here may be round.
const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); g.setIndex([...Array(g.attributes.position.count).keys()]); return g; }, rbox = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 6) => flat(new T.CylinderGeometry(a, b, h, n)), gem = (r) => flat(r > 0.06 ? new T.IcosahedronGeometry(r, 0) : new T.OctahedronGeometry(r)), octagon = (r) => new T.CircleGeometry(r, 8, PI / 8);
const add = (g, ...list) => { g.add(...list); return g; };
// Joins everything that doesn't move by itself into one mesh per material, so there is less to draw.
export function bake(group, shadow = true) {
  group.updateMatrixWorld(true); const by = new Map(), inv = group.matrixWorld.clone().invert(), gone = [];
  const walk = (o) => { for (const c of o.children) { if (c.userData.moves) continue; if (c.isMesh) { const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(inv.clone().multiply(c.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); (by.get(c.material) || by.set(c.material, []).get(c.material)).push(g); gone.push(c); } walk(c); } }; walk(group);
  for (const c of gone) { for (const k of [...c.children]) if (k.userData.moves) group.attach(k); c.removeFromParent(); } for (const [m, list] of by) { const o = new T.Mesh(mergeGeometries(list), m); o.castShadow = shadow && !m.transparent; o.receiveShadow = !m.transparent; group.add(o); } return group;
}
// ---------- sculpted pieces ----------
// Made by art/build.py in Blender. Every group is one file of shapes and three textures: colour, which way the surface faces, and how rough or metallic it is.
const art = new Map();
export async function load(names, v = '', tell = () => {}) {
  let got = 0; const get = async (url) => { for (let i = 0; ; i++) try { const r = await fetch(url); if (!r.ok) throw new Error(`${url} did not load`); return r; } catch (e) { if (i > 1) throw Object.assign(e, { art: true }); await new Promise((r) => setTimeout(r, 700)); } }, done = (x) => { tell(++got / names.length / 4); return x; };
  await Promise.all(names.map(async (n) => {
    const flat = n === 'hair'; // strands cut out of one picture
    const at = (f) => `/maze/art/${n}${f}?v=${v}`, pic = async (f, srgb) => { const r = await get(at(f)), t = new T.Texture(await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); t.flipY = false; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return done(t); };
    const [raw, map, normalMap, s] = await Promise.all([get(at('.bin')).then((r) => r.arrayBuffer()).then(done), pic('-c.webp', true), flat ? done() : pic('-n.webp'), flat ? done() : pic('-s.webp')]), h = new Uint32Array(raw, 0, 1)[0], list = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, h))), skin = flat ? new T.MeshStandardMaterial({ map, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.82, metalness: 0 }) : new T.MeshStandardMaterial({ map, normalMap, normalMapType: T.ObjectSpaceNormalMap, roughnessMap: s, metalnessMap: s, aoMap: s, roughness: 1, metalness: 1 }); skin.name = n;
    for (const [name, q] of Object.entries(list)) {
      const o = 4 + h + q.at, P = new Uint16Array(raw, o, q.v * 8), N = new Int8Array(raw, o, q.v * 16), p = new Float32Array(q.v * 3), nn = new Float32Array(q.v * 3), uv = new Float32Array(q.v * 2), g = new T.BufferGeometry();
      for (let i = 0; i < q.v; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = q.lo[k] + P[i * 8 + k] / 65535 * q.s; nn[i * 3 + k] = N[i * 16 + 8 + k] / 127; } uv[i * 2] = P[i * 8 + 6] / 65535; uv[i * 2 + 1] = P[i * 8 + 7] / 65535; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(new (q.v < 65536 ? Uint16Array : Uint32Array)(raw.slice(o + q.v * 16, o + q.v * 16 + q.i * (q.v < 65536 ? 2 : 4))), 1)); art.set(`${n}.${name}`, [g, q.glow ? null : skin]);
    }
  }));
}
export const piece = (name, glow, ...at) => { const q = art.get(name); if (!q) throw new Error(`There is no piece called ${name}`); const o = put(new T.Mesh(q[0], q[1] || glow), ...at); o.castShadow = !!q[1]; o.receiveShadow = !!q[1]; o.userData.moves = true; return o; };
const part = (g, ...at) => { g.userData.moves = true; return put(g, ...at); };

// ---------- weapons: pointing down -z, held at the origin ----------
// sight is the point the eye looks through when aiming, and eye how far the face is behind it.
const leftHand = (w, ...at) => { const h = piece('hands.left', null, ...at); h.scale.x = w / 0.034; return h; }, sleeve = (left, ...at) => { const h = piece('hands.sleeve', null, ...at); if (left) h.scale.x = -1; return h; };
// Where things sit on each gun. tip: the muzzle. sight and eye: see above. mag: the part that comes out on a reload. right: the grip and its angle. left: the other hand and how wide the thing is that it holds.
const GUNS = [
  { hot: 0x5fe0ff, glass: 0x6fd8ff, tip: [0, 0.0125, -0.67], sight: [0, 0.114, -0.029], eye: 0.17, mag: [0, -0.07, -0.1], right: [0, -0.098, 0.088, -0.28], left: [0, -0.04, -0.33, 0.034] }, // Arclight
  { hot: 0xff8a2a, glass: 0x000000, tip: [0, 0.024, -0.69], sight: [0, 0.1, 0.03], eye: 0.23, mag: [0, -0.048, -0.105], right: [0, -0.096, 0.128, -0.35] }, // Mauler
  { hot: 0xc9ff5a, glass: 0x9fd06a, tip: [0, 0.012, -0.56], sight: [0, 0.092, 0.073], eye: 0.1, mag: [0.041, 0.016, 0], right: [0, -0.092, 0.075, -0.25] }, // Needle
  { hot: 0xff5fb0, glass: 0xff9fd0, tip: [0, 0.016, -0.38], sight: [0, 0.088, 0.06], eye: 0.2, mag: [0, -0.035, -0.055], right: [0, -0.076, 0.06, -0.24], left: [0, -0.036, -0.14, 0.034] }, // Hornet
  { hot: 0xff5a2a, glass: 0xffa080, tip: [0, 0.02, -0.62], sight: [0, 0.116, 0.02], eye: 0.22, mag: [0, -0.03, -0.14], right: [0, -0.094, 0.115, -0.3], left: [0, -0.052, -0.34, 0.034] }, // Volcano
  { hot: 0xff9a30, glass: 0xffc080, tip: [0, 0.018, -0.58], sight: [0, 0.086, 0.05], eye: 0.2, mag: [0, -0.078, -0.1], right: [0, -0.09, 0.1, -0.26], left: [0, -0.016, -0.3, 0.032] }, // Furnace
  { hot: 0x7ff2ff, tip: [0, 0, 0], sight: [0, 0, 0], eye: 0.4, mag: [0, 0, 0], right: [0, 0, 0, 0], left: [0, 0, 0, 0] }, // the Lance is worn, not held: see suit.mjs
];
export function weapon(k, held = true) {
  if (k === 6) { const g = new T.Group(), q = GUNS[k]; Object.assign(g.userData, { glow: mat(q.hot, 0.3, 0, 1), warm: 1, tip: q.tip, sight: q.sight, eye: q.eye, right: q.right, left: q.left, mag: new T.Group(), fire: new T.Group() }); g.add(g.userData.mag, g.userData.fire); return g; }
  const g = new T.Group(), u = g.userData, q = GUNS[k], { hot } = q, n = `gun${k}.`, glow = mat(hot, 0.3, 0, 1.9), glass = mat(q.glass, 0.08, 0, 0, { transparent: true, opacity: 0.1, depthWrite: false }); Object.assign(u, { moves: false, glow, warm: glow.emissiveIntensity, tip: q.tip, sight: q.sight, eye: q.eye, right: q.right, left: q.left || (k === 1 ? [0, -0.041, -0.36, 0.042] : [-0.004, -0.02, -0.12, 0.03]) });
  u.mag = piece(n + 'mag', null, ...q.mag); if (art.has(n + 'magglow')) u.mag.add(piece(n + 'magglow', glow)); add(g, piece(n + 'body'), piece(n + 'glow', glow), u.mag);
  if (k === 0) { u.dot = part(mesh(octagon(0.0015), new T.MeshBasicMaterial({ color: new T.Color(1.3, 0.01, 0.01) })), 0, 0.114, -0.073); add(g, u.dot, mesh(octagon(0.0247), glass, 0, 0.114, -0.074)); }
  if (k === 1) { u.pump = piece(n + 'pump', null, 0, -0.018, -0.36); g.add(u.pump, mesh(gem(0.0042), mat(0xffa030, 0.4, 0, 5), 0, 0.1, -0.632)); if (held) u.pump.add(leftHand(0.042, 0, -0.023, 0), sleeve(true, -0.008, -0.045, 0.06, 0.42, -0.55, 0)); }
  if (k === 2) { add(g, mesh(octagon(0.0152), mat(0x16261a, 0.08, 0.6), 0, 0.092, 0.0722), mesh(octagon(0.0202), mat(0x24402c, 0.05, 0.7), 0, 0.092, -0.1876, 0, PI)); if (held) g.add(leftHand(0.03, -0.004, -0.165, 0.09), sleeve(true, -0.012, -0.185, 0.15, 0.35, -0.5, 0)); }
  if (k >= 3) g.add(mesh(gem(0.0034), glow, 0, q.sight[1], [-0.1, -0.52, -0.13][k - 3]));
  if (held) { const [x, y, z, r] = q.right; g.add(piece('hands.right', null, x, y, z, r), sleeve(false, x + 0.014, y - 0.018, z + 0.055, 0.42, 0.16, 0)); if (q.left) { const [a, b, c, w] = q.left; g.add(leftHand(w, a, b, c), sleeve(true, a - 0.012, b - 0.024, c + 0.062, 0.36, -0.56, 0)); } }
  u.fire = part(new T.Group(), ...u.tip); const flame = new T.MeshBasicMaterial({ color: new T.Color(hot).multiplyScalar(3), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, map: spark() }); for (let i = 0; i < 3; i++) u.fire.add(put(new T.Mesh(new T.PlaneGeometry(i ? 0.34 : 0.26, i ? 0.13 : 0.26), flame), 0, 0, i ? -0.13 : 0, 0, i ? PI / 2 : 0, i === 2 ? PI / 2 : 0));
  const done = bakeParts(g); u.fire.visible = false; done.add(u.fire); return done;
}
let spark_; const spark = () => { if (spark_) return spark_; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * PI * 2 / 9 + (i % 2) * 0.2); x.scale(1, 0.16); const l = 62 - (i % 3) * 14, f = x.createRadialGradient(l / 2, 0, 0, l / 2, 0, l / 2); f.addColorStop(0, 'rgba(255,255,255,.75)'); f.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = f; x.fillRect(0, -64, 64, 128); x.restore(); } const f = x.createRadialGradient(0, 0, 0, 0, 0, 30); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = f; x.fillRect(-64, -64, 128, 128); spark_ = new T.CanvasTexture(c); spark_.colorSpace = T.SRGBColorSpace; return spark_; };
function bakeParts(g, shadow = true) { g.traverse((o) => { if (o !== g && o.userData.moves && o.isGroup) bake(o, shadow); }); return bake(g, shadow); }
export function blade() { const g = new T.Group(); add(g, piece('hands.knife'), mesh(rbox(0.0032, 0.0045, 0.31, 0.001), mat(0x9fe8ff, 0.2, 0, 4), 0, 0.0075, -0.24)); return bakeParts(g); }

// ---------- people and enemies: standing on y 0, facing +z ----------
// The left hand with a gauntlet over it, palm forward: the beam and the stasis field come out of it.
export function gauntlet() {
  const g = new T.Group(), glow = g.userData.glow = new T.MeshStandardMaterial({ color: 0xbfeeff, emissive: 0x8fe0ff, emissiveIntensity: 1.2 }), eye = mesh(octagon(0.0232), glow, 0, 0, -0.0222, 0, PI, 0); eye.userData.moves = true; add(g, piece('gauntlet.hand'), piece('gauntlet.lights', glow), eye); return bakeParts(g);
}
export const headOnly = () => add(new T.Group(), piece('runner.head'), piece('hair.hair'));
const head = () => part(add(new T.Group(), piece('runner.head'), piece('hair.hair')), 0, 0.77, 0.012);
export function runner() { // a young man with messy black hair, in a black shirt and cargo trousers
  const g = new T.Group(), u = g.userData, top = piece('runner.torso', 0, 0, 0.92, 0), h = head(), arms = piece('runner.arms', 0, 0, 0.42, 0), gun = weapon(0, false); Object.assign(u, { top, head: h, arms, legs: [] }); put(gun, -0.05, -0.035, 0.42, 0, PI, 0); add(arms, gun); add(g, add(top, h, arms));
  for (const s of [-1, 1]) { const l = piece('runner.thigh', 0, s * 0.105, 0.92, 0), k = piece('runner.shin', 0, 0, -0.43, 0), f = piece('runner.shoe', 0, 0, -0.4, 0); if (s < 0) l.scale.x = -1; add(g, add(l, add(k, f))); u.legs.push([l, k, f]); }
  return bakeParts(g);
}
const HOT = { eye: () => mat(0xff3a2a, 0.3, 0, 5), amber: () => mat(0xffa02a, 0.2, 0, 5), blue: () => mat(0x59d8ff, 0.3, 0, 4), fire: () => mat(0xff5a1a, 0.4, 0, 4.5) };
// A pair of limbs made of sculpted parts: [name, height] from the shoulder or hip down. The left one is the right one in a mirror.
const limb = (n, s, x, y, list, flip = true) => { const out = []; let from = null; for (const [name, dx, dy] of list) { const o = part(new T.Group(), from ? s * dx : s * x, from ? dy : y, 0), q = piece(`${n}.${name}`); if (s < 0 && flip) q.scale.x = -1; o.add(q); from?.add(o); from = o; out.push(o); } return out; };
export function enemy(k) { // only the Hunter: the ten enemies are in foe.mjs
  const g = new T.Group(), u = g.userData, P = (n, ...at) => piece(`${k}.${n}`, null, ...at), G = (n, m, ...at) => piece(`${k}.${n}`, HOT[m](), ...at);
  if (k === 'hunter') { // the small machine out of a Hunter Nest: a wedge on four legs. Its shapes come from art/traps/extra.py
    slit ||= lamps(0xff2a22, 2.6); const b = u.body = new T.Group(), from = (n) => set(n, { red: slit }, 'extra'); b.add(from('HunterBody')); g.add(b); u.legs = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, f]) => { const l = new T.Group(); l.position.set(s * 0.12, 0.26, f * 0.13); l.rotation.order = 'YZX'; l.add(from('HunterLeg')); g.add(l); return [l, s, f]; });
  }
  return bakeParts(g);
}
const mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
const REST = { hit: 0, flinch: 0, alert: 0, sleep: 0 }, WIND = Object.fromEntries(Object.entries(ENEMIES).map(([k, v]) => [k, [0, v.wind || 1, v.wind2 || 1, 1]])), TAU = PI * 2, lim = (v, a, b) => Math.max(a, Math.min(b, v)), wrapA = (v) => Math.atan2(Math.sin(v), Math.cos(v));
// What a body feels between two pictures: how fast it goes, which way, whether it speeds up or turns, and where the Runner is.
export function sense(a, e, dt, p) {
  a.dt = dt; if (!(dt > 0)) return a; const ox = a.x ?? e.x, oz = a.z ?? e.z, dx = e.x - ox, dz = e.z - oz, s = Math.sin(e.yaw), c = Math.cos(e.yaw), jump = Math.hypot(dx, dz) > 2, f = jump ? 0 : (dx * s + dz * c) / dt, r = jump ? 0 : (dx * c - dz * s) / dt, k = 1 - Math.exp(-11 * dt), was = a.f || 0;
  a.f = was + (f - was) * k; a.r = (a.r || 0) + (r - (a.r || 0)) * k; a.v = Math.hypot(a.f, a.r); a.push = (a.push || 0) + (lim((a.f - was) / dt, -14, 14) - (a.push || 0)) * Math.min(1, dt * 7); const w = wrapA(e.yaw - (a.yaw ?? e.yaw)) / dt; a.turn = (a.turn || 0) + (lim(w, -7, 7) - (a.turn || 0)) * Math.min(1, dt * 8); a.gone = jump ? 0 : Math.hypot(dx, dz); Object.assign(a, { x: e.x, z: e.z, yaw: e.yaw });
  const want = p && e.hunt > 0 ? lim(wrapA(Math.atan2(p.x - e.x, p.z - e.z) - e.yaw), -1.1, 1.1) : Math.sin((e.id || 1) * 7 + Math.floor((a.clock = (a.clock || 0) + dt) / 1.9 + (e.id || 0) * 0.37) * 2.4) * 0.55; a.look = (a.look || 0) + (want - (a.look || 0)) * Math.min(1, dt * (e.hunt > 0 ? 9 : 5)); return a;
}
// Turn a joint towards an angle. Muscles need a moment, so nothing snaps.
const bend = (o, x, y, z, a, rate = 20) => { const k = a.dt > 0 ? 1 - Math.exp(-rate * a.dt) : 1, r = o.rotation; r.set(r.x + (x - r.x) * k, r.y + (y - r.y) * k, r.z + (z - r.z) * k); }, ease = (a, k, v, rate) => (a[k] = a[k] === undefined || !(a.dt > 0) ? v : a[k] + (v - a[k]) * (1 - Math.exp(-rate * a.dt)));
// Two legs that carry a body. Each foot stays where it is on the floor while it bears weight, then swings to the next spot.
// hip, thigh, shin, sole: lengths. cycle: metres for two steps. down: share of the cycle a foot is on the floor.
function gait(u, a, { hip, thigh, shin, sole, cycle, down = 0.62, lift = 0.12, crouch = 0, wide = 0, plant = null, lean = 0 }) {
  a.ph = (a.ph ?? 0.15) + (a.gone || 0) / cycle; const m = ease(a, 'gaitM', a.dt > 0 ? lim((a.v || 0) / 0.7, 0, 1) : 0, 9), back = ease(a, 'fw', (a.v || 0) > 0.3 ? a.f / a.v : 1, 8), sideways = ease(a, 'sd', (a.v || 0) > 0.3 ? a.r / a.v : 0, 8), S = cycle * down * m, low = crouch + m * hip * 0.045; let ph = a.ph;
  u.legs.forEach(([l, q, f], i) => {
    const c = (((ph + i * 0.5) % 1) + 1) % 1, s = i ? 1 : -1; let step, y = 0, toe = 0; if (c < down) { step = 0.5 - c / down; toe = c < 0.1 ? -(0.1 - c) * 3 : c > down - 0.16 ? (c - down + 0.16) * 3.4 : 0; } else { const k = (c - down) / (1 - down); step = -0.5 + soft(k); y = Math.sin(k * PI) ** 0.8 * lift * m; toe = mix(0.55, -0.3, Math.min(1, k * 1.25)); }
    let z = step * S * back + (1 - m) * (i ? -0.05 : 0.05) * hip, x = step * S * sideways + s * wide; if (plant) { z += plant[i][0]; y += plant[i][1]; } toe *= m * back; const heel = Math.max(0, toe) * 0.1; y += heel;
    const drop = Math.max(0.05, hip - low - sole - y), side = Math.hypot(drop, x), D = lim(Math.hypot(side, z), Math.abs(thigh - shin) + 0.03, thigh + shin - 0.004), hipA = Math.atan2(z, side) + Math.acos(lim((thigh * thigh + D * D - shin * shin) / (2 * thigh * D), -1, 1)), kneeA = PI - Math.acos(lim((thigh * thigh + shin * shin - D * D) / (2 * thigh * shin), -1, 1));
    l.position.y = hip - low; l.rotation.set(-hipA, 0, Math.atan2(x, drop)); q.rotation.set(kneeA, 0, 0); f.rotation.set(hipA - kneeA + toe, 0, -Math.atan2(x, drop));
  });
  const w = TAU * ph; return { m, low, bob: (-Math.cos(2 * (w - TAU * down / 2)) * -0.5 - 0.5) * -hip * 0.032 * m, sway: -Math.cos(w - TAU * down / 2) * hip * 0.035 * m, sw: Math.cos(w) * m * back, late: Math.cos(w - 0.6) * m * back, roll: Math.cos(w - TAU * down / 2) * 0.05 * m };
}
// Every enemy in motion. a.hit: just struck; a.flinch: just got hurt; a.alert: just noticed the Runner; a.sleep: lying in wait. All run from 1 to 0 except sleep.
export function pose(g, k, e, t, a = { ...REST }) {
  const u = g.userData, w = e.wind > 0 ? soft(lim(1 - e.wind / (WIND[k][e.act] || WIND[k][1]), 0, 1)) : 0, two = e.act === 2, go = e.go > 0, id = e.id || 1, S = Math.sin, dizzy = ease(a, 'dz', e.stun > 0 ? 1 : 0, 9), hit = soft(a.hit), al = S(Math.min(1, a.alert) * PI), b = u.body, fl = a.flinch * (a.side || 1), push = lim((a.push || 0) * 0.02, -0.22, 0.22), roll = lim((a.turn || 0) * (a.v || 0) * -0.02, -0.25, 0.25), look = a.look || 0;
  if (k === 'hunter') {
    a.ph = (a.ph || 0) + (a.gone || 0) * 9; const run = lim((a.v || 0) / 2, 0, 1); b.position.set(S(t * 41) * 0.012 * w, S(a.ph * 2) * 0.018 * run - w * 0.07 - dizzy * 0.08 + al * 0.07 + hit * 0.10, hit * 0.24 - w * 0.10); bend(b, w * -0.22 + hit * 0.45 - al * 0.3 - push, look * 0.3 + fl * 0.4, roll * 1.5 + dizzy * S(t * 11) * 0.2, a, 26);
    u.legs.forEach(([l, s, f], i) => { const p = a.ph + (i === 0 || i === 3 ? 0 : PI), up = Math.max(0, S(p)) * 0.55 * run + Math.max(0, S(t * 21 + i * 2)) * 0.4 * dizzy + (f > 0 ? hit * 0.7 + al * 0.5 : 0); l.rotation.set(0, (s > 0 ? 0 : PI) - s * f * 0.5 + Math.cos(p) * 0.42 * run * s, up); });
  }
}
// What is left of an enemy falls down. s: seconds since it was destroyed. Returns false once it is over.
export function fall(g, k, s, dt) {
  const u = g.userData, b = u.body, d = Math.min(1, s / 0.45), p = d * d, end = 1.6; if (s >= end) return false; const sink = Math.max(0, s - end + 0.7) / 0.7;
  if (k === 'hunter') { g.position.y = Math.sin(Math.min(1, s / 0.4) * PI) * 0.5 + 0.42 * Math.min(1, s / 0.4) - sink * 0.6; g.rotation.z = Math.min(1, s / 0.4) * PI; u.legs.forEach(([l], i) => { l.rotation.z += (0.9 + Math.sin(s * 30 + i * 2) * 0.2 * Math.max(0, 1 - s) - l.rotation.z) * Math.min(1, dt * 9); }); }
  return true;
}
export function walk(g, p, t, dt) { // the Runner, as the others see them
  const u = g.userData, a = u.an ||= { ...REST }; sense(a, { x: p.x, z: p.z, yaw: p.yaw + PI, hunt: 0, id: 3 }, dt); const run = ease(a, 'run', lim((a.v - 4.6) / 2.4, 0, 1), 6), air = ease(a, 'air', p.y > 0.08 ? 1 : 0, 14), s = gait(u, a, { hip: 0.92, thigh: 0.43, shin: 0.4, sole: 0.085, cycle: mix(2.1, 3.3, run), down: mix(0.56, 0.36, run), lift: mix(0.14, 0.26, run), crouch: 0.02 + (p.aim || 0) * 0.05, plant: [[air * 0.2, air * 0.26], [air * -0.16, air * 0.16]] });
  u.top.position.set(s.sway, 0.92 - s.low + s.bob, 0); bend(u.top, 0.05 + run * 0.2 + lim((a.push || 0) * 0.02, -0.15, 0.2) + Math.sin(t * 1.5) * 0.01, s.sw * -0.1, s.roll * 0.7 + lim((a.turn || 0) * a.v * -0.012, -0.16, 0.16), a, 14); bend(u.arms, -(p.pitch || 0) * 0.8 + Math.sin(t * 1.4) * 0.015 + run * 0.25 - s.late * 0.05, s.sw * 0.08, 0, a, 14); bend(u.head, -(p.pitch || 0) * 0.5 - run * 0.12, s.sw * 0.08, 0, a, 14);
}
export function drone() { const g = new T.Group(), P = (n, m, ...at) => piece('machines.' + n, m, ...at); add(g, P('drone'), P('droneeye', mat(0x6fe2f5, 0.3, 0, 4))); g.userData.fans = [-1, 1].map((s) => { const f = P('dronefan', null, s * 0.25, 0.042, 0); g.add(f); return f; }); return g; }
export function rocket() { return bakeParts(add(new T.Group(), piece('machines.rocket'), mesh(gem(0.03), mat(0xffb050, 0.4, 0, 8), 0, 0, -0.12))); }
export function shell() { return bakeParts(add(new T.Group(), piece('machines.shell'), mesh(flat(new T.ConeGeometry(0.13, 0.36, 5)), mat(0xff5520, 0.4, 0, 4), 0, -0.5, 0, PI))); }

// ---------- traps ----------
const grid = new Map(); // the same piece many times over, as one shape
const many = (name, spots, ...at) => { const o = piece(name, null, ...at); o.geometry = grid.get(name) || grid.set(name, mergeGeometries(spots.map(([x, z, tall]) => o.geometry.clone().scale(1, tall, 1).translate(x, 0, z)))).get(name); return o; };
export function trap(k) {
  const g = new T.Group(), u = g.userData, red = mat(0xff2f2a, 0.4, 0, 5), H = CELL / 2 - WALL / 2, P = (n, ...at) => piece('machines.' + n, null, ...at), W = (n, ...at) => piece('works.' + n, null, ...at), G = (n, m, ...at) => piece(n, m, ...at), hold = (x = 0, y = 0, z = 0) => { const o = part(new T.Group(), x, y, z); g.add(o); return o; }, hotM = (color, emissive, emissiveIntensity) => (u.hot = new T.MeshStandardMaterial({ color, emissive, emissiveIntensity })); const beam = (l, r, c, o) => { const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false }); m.color.multiplyScalar(3); const b = new T.Mesh(cyl(r, r, l, 6), m); b.rotation.z = PI / 2; b.userData.moves = true; return b; };
  if (k === 'laser') { for (const s of [-1, 1]) { const a = P('laser'), e = G('machines.lasereye', red); a.scale.x = e.scale.x = s; g.add(a, e); } u.beam = beam(H * 2, 0.013, 0xff2a20, 0.2); u.beam.position.y = 0.33; g.add(u.beam); }
  if (k === 'blade') { g.add(W('mount')); u.swing = hold(0, HIGH - 0.15, 0); u.swing.add(W('axe')); }
  if (k === 'turret') { g.add(P('turret')); u.head = hold(0, 1.12, 0); u.aim = beam(1, 0.007, 0xff2a20, 0.5); u.aim.rotation.set(PI / 2, 0, 0); add(u.head, P('head'), G('machines.eye', red), u.aim); }
  if (k === 'mine') { g.add(P('mine')); u.eye = hold(0, 0.18, 0); u.eye.add(mesh(gem(0.036), red)); }
  if (k === 'gas') add(g, P('gas'), G('machines.gasglow', mat(0x8dff4a, 0.5, 0, 1.4)));
  if (k === 'gate') { const z = -CELL / 2; for (const s of [-1, 1]) { const a = W('post', 0, 0, z); a.scale.x = s; g.add(a); } g.add(W('beam', 0, 0, z)); u.door = hold(0, 0, z); u.door.add(W('gate')); u.lamp = hold(0, HIGH - 0.1, z + 0.35); u.lamp.add(mesh(gem(0.07), red)); }
  if (k === 'tesla') { g.add(P('tesla')); u.top = hold(0, 1.6, 0); add(u.top, P('teslatop'), mesh(gem(0.12), hotM(0xbfe8ff, 0x7fc8ff, 0.6), 0, 0.12, 0)); }
  if (k === 'saw') { g.add(W('track')); u.car = hold(0, 0.14, 0); u.disc = part(new T.Group()); add(u.disc, W('disc'), G('works.discglow', red)); u.car.add(u.disc); }
  if (k === 'cryo') add(g, W('cryo'), G('works.ice', mat(0x9fe8ff, 0.15, 0.1, 1.2)));
  if (k === 'rift') { u.ring = hold(0, 1.35, 0); u.hole = part(new T.Mesh(octagon(0.87), new T.MeshBasicMaterial({ color: 0x3a0716, transparent: true, opacity: 0.85, side: T.DoubleSide }))); add(u.ring, W('ring'), G('works.ringglow', mat(0xff3d6e, 0.4, 0, 3.4)), u.hole); g.add(W('riftbase')); }
  return bakeParts(g);
}

// ---------- the locks, the way out and supplies ----------
export function lock() {
  const g = new T.Group(), u = g.userData; u.glow = new T.MeshStandardMaterial({ color: 0xffb040, emissive: 0xffb040, emissiveIntensity: 1.5 }); u.glow.name = Math.random() + ''; add(g, piece('props.lock'), piece('props.lockglow', u.glow));
  u.core = piece('props.core', u.glow, 0, 1.5, 0); u.rings = [0, 1].map((i) => { const r = piece('props.ring' + i, null, 0, 1.5, 0); r.add(part(mesh(gem(0.028), u.glow), [0.27, 0.36][i], 0, 0)); g.add(r); return r; }); g.add(u.core); return g;
}
export function door() {
  const g = new T.Group(), u = g.userData; g.add(piece('props.frame')); u.slab = part(new T.Group()); u.slab.add(piece('props.door')); g.add(u.slab);
  u.lamps = [0, 1, 2].map((i) => { const m = new T.MeshStandardMaterial({ color: 0xff5a3a, emissive: 0xff5a3a, emissiveIntensity: 1.3 }), a = i * 2.094 + PI / 2; u.slab.add(piece('props.doorlamp', m, Math.cos(a) * 0.4, 1.75 + Math.sin(a) * 0.4, 0)); return m; }); return g;
}
export function item(k) { const g = new T.Group(); g.add(piece('props.' + (k === 'health' ? 'health' : 'ammo'))); if (k !== 'health') g.add(piece('props.ammoglow', mat(0x5fe0ff, 0.3, 0, 2.4))); return g; }
export const lamp = { // the lights on the walls, by theme: [geometry, metal part, glowing part]
  bar: () => [mergeGeometries([rbox(0.14, 0.62, 0.09).translate(0, 0, 0.03)]), mergeGeometries([rbox(0.06, 0.52, 0.03).translate(0, 0, 0.085)])],
  torch: () => [mergeGeometries([flat(new T.ConeGeometry(0.13, 0.42, 5)).rotateX(PI).translate(0, -0.12, 0.2), new T.BoxGeometry(0.06, 0.06, 0.2).translate(0, -0.1, 0.09)].map((g) => g.toNonIndexed())), gem(0.09).scale(1, 1.5, 1).translate(0, 0.16, 0.2)],
  lantern: () => [mergeGeometries([cyl(0.13, 0.13, 0.03, 6).translate(0, 0.16, 0.22), cyl(0.13, 0.13, 0.03, 6).translate(0, -0.16, 0.22), new T.BoxGeometry(0.03, 0.03, 0.24).translate(0, 0.22, 0.11)].map((g) => g.toNonIndexed())), cyl(0.085, 0.085, 0.28, 8).translate(0, 0, 0.22)],
  crystal: () => [mergeGeometries([new T.BoxGeometry(0.2, 0.08, 0.12).translate(0, -0.12, 0.05).toNonIndexed()]), mergeGeometries([new T.OctahedronGeometry(0.13).scale(0.7, 1.9, 0.7).translate(0, 0.1, 0.13), new T.OctahedronGeometry(0.09).scale(0.7, 1.8, 0.7).rotateZ(0.5).translate(-0.1, 0.02, 0.11), new T.OctahedronGeometry(0.09).scale(0.7, 1.8, 0.7).rotateZ(-0.5).translate(0.1, 0.02, 0.11)])],
};
export { DIRS };
