// Every model in the game: weapons, enemies, traps, the Runner, the locks and the final door. The shapes come from art/, and move here.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CELL, WALL, HIGH, DIRS, ENEMIES } from './rules.mjs';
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
];
export function weapon(k, held = true) {
  const g = new T.Group(), u = g.userData, q = GUNS[k], { hot } = q, n = `gun${k}.`, glow = mat(hot, 0.3, 0, 1.9), glass = mat(q.glass, 0.08, 0, 0, { transparent: true, opacity: 0.1, depthWrite: false }); Object.assign(u, { moves: false, glow, warm: glow.emissiveIntensity, tip: q.tip, sight: q.sight, eye: q.eye });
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
export function blade() { const g = new T.Group(); add(g, piece('hands.knife'), piece('hands.knifehand'), mesh(rbox(0.0032, 0.0045, 0.31, 0.001), mat(0x9fe8ff, 0.2, 0, 4), 0, 0.0075, -0.24), sleeve(false, 0.012, -0.004, 0.05, 0.14, 0, 0)); return bakeParts(g); }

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
export function enemy(k) {
  const g = new T.Group(), u = g.userData, P = (n, ...at) => piece(`${k}.${n}`, null, ...at), G = (n, m, ...at) => piece(`${k}.${n}`, HOT[m](), ...at);
  if (k === 'skitter') { // a clockwork spider
    const b = u.body = part(new T.Group(), 0, 0.5, 0), tail = u.tail = P('tail', 0, 0, -0.04); u.jaws = []; u.legs = []; add(tail, G('vents', 'eye')); add(b, P('body'), G('eyes', 'eye'), tail); g.add(b);
    for (const s of [-1, 1]) { const j = P('jaw', s * 0.075, -0.02, 0.29); b.add(j); u.jaws.push([j, s]); }
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, r = i >> 1, hip = P('hip', s * 0.15, 0.5, 0.2 - r * 0.125), knee = P('knee', 0, 0, 0.42, 1.75); hip.rotation.order = 'YXZ'; hip.add(knee); g.add(hip); u.legs.push([hip, s * (PI / 2 + (r - 1.6) * 0.47), r, knee]); }
  }
  if (k === 'seeker') { // a floating eye in two turning rings
    const b = u.body = part(new T.Group(), 0, 1.6, 0); u.eye = part(add(new T.Group(), mesh(gem(0.12), HOT.amber()), mesh(gem(0.05), mat(0x2a0f00, 0.1), 0, 0, 0.09)), 0, 0, 0.24); u.rings = [add(P('ring0'), G('ringlights', 'amber')), P('ring1')]; add(b, P('body'), G('lights', 'amber'), G('jet', 'blue'), u.eye, ...u.rings); g.add(b);
  }
  if (k === 'brute') { // an armoured statue with a furnace inside
    const b = u.body = part(new T.Group(), 0, 1.12, 0), h = u.head = P('head', 0, 1.09, 0.13); u.legs = []; u.arms = []; h.add(G('eyes', 'fire')); add(b, P('body'), G('core', 'fire'), h);
    for (const s of [-1, 1]) { const [a, e] = limb(k, s, 0.63, 0.79, [['arm'], ['fore', 0.06, -0.52]]); e.add(G('band', 'fire')); b.add(a); u.arms.push([a, e, s]); const l = limb(k, s, 0.23, 1.1, [['thigh'], ['shin', 0, -0.5], ['foot', 0, -0.5]]); g.add(l[0]); u.legs.push(l); } g.add(b);
  }
  if (k === 'ticker') { // a rolling bomb
    const b = u.body = part(new T.Group(), 0, 0.42, 0); add(b, P('body'), G('heat', 'fire')); u.alarm = part(add(new T.Group(), mesh(gem(0.338), mat(0xff3a18, 0.5, 0, 6))), 0, 0, 0); u.alarm.visible = false; b.add(u.alarm); g.add(b);
  }
  if (k === 'effigy') { // a pale statue, frozen in the middle of a step
    const b = u.body = P('body', 0, 0.98, 0), h = u.head = P('head', 0, 0.76, 0.02); u.legs = []; u.arms = []; for (const s of [-1, 1]) h.add(mesh(gem(0.0085), HOT.eye(), s * 0.031, 0.047, 0.062)); b.add(h);
    for (const s of [-1, 1]) { const [a, e] = limb(k, s, 0.235, 0.5, [['arm'], ['fore', 0, -0.34]]); b.add(a); u.arms.push([a, e, s]); const l = limb(k, s, 0.1, 0.94, [['thigh'], ['shin', 0, -0.45], ['foot', 0, -0.44]]); g.add(l[0]); u.legs.push(l); } g.add(b);
  }
  if (k === 'warden') { // a guard behind a tower shield
    const b = u.body = P('body', 0, 1.0, 0), h = u.head = P('head', 0, 0.8, 0.02); u.legs = []; u.arms = []; u.cape = []; h.add(G('visor', 'blue')); b.add(h); let from = b; for (let i = 0; i < 3; i++) { const c = P('cape' + i, 0, i ? -0.27 : 0.2, i ? 0 : -0.262); from.add(c); u.cape.push(c); from = c; }
    for (const s of [-1, 1]) { const [a, e] = limb(k, s, 0.36, 0.56, [['arm'], ['fore', 0, -0.34]]); if (s > 0) e.add(P('mace')); b.add(a); u.arms.push([a, e, s]); const l = limb(k, s, 0.14, 0.98, [['thigh'], ['shin', 0, -0.46], ['foot', 0, -0.42]]); g.add(l[0]); u.legs.push(l); } g.add(b);
    u.shield = add(P('shield', 0, 1.05, 0.55), G('runes', 'blue')); g.add(u.shield);
  }
  return bakeParts(g);
}
const mix = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k);
const STANCES = [[-1.5, 0.35, -1.15, 0.2, 0.28], [-0.35, 0.9, -2.5, 0.5, -0.3], [-2.1, 1.0, -1.8, 0.9, 0.12], [-1.3, 0.1, -0.2, 1.5, 0.45]]; // the Effigy is never seen moving, only standing differently
const REST = { hit: 0, flinch: 0, alert: 0, sleep: 0 }, WIND = Object.fromEntries(Object.entries(ENEMIES).map(([k, v]) => [k, [0, v.wind, v.wind2, 1]])), TAU = PI * 2, lim = (v, a, b) => Math.max(a, Math.min(b, v)), wrapA = (v) => Math.atan2(Math.sin(v), Math.cos(v));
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
// Where a spider puts its feet: on the floor, one at a time, and they stay there until the body has moved on.
const L1 = 0.42, L2 = 0.735;
function spiderLegs(g, u, a, e, y, put3) {
  const size = g.scale.x || 1, s = Math.sin(g.rotation.y), c = Math.cos(g.rotation.y), lively = a.dt > 0 && size > 0.9, X = g.position.x, Z = g.position.z; a.feet ||= []; const busy = [0, 0]; a.feet.forEach((f, i) => { if (f.k < 1) busy[(i + (i >> 1)) % 2]++; });
  u.legs.forEach(([hip, yaw, r, knee], i) => {
    const bx = Math.sign(yaw) * 0.15, bz = 0.2 - r * 0.125, reach = [0.74, 0.62, 0.64, 0.8][r], rx = bx + Math.sin(yaw) * reach, rz = bz + Math.cos(yaw) * reach; let lx = rx, lz = rz, ly = 0.01;
    if (lively) {
      const lead = 0.11, wx = X + (rx * c + rz * s) * size + ((a.r || 0) * c + (a.f || 0) * s) * lead, wz = Z + (rz * c - rx * s) * size + ((a.f || 0) * c - (a.r || 0) * s) * lead; let f = a.feet[i]; if (!f || Math.hypot(f.x - wx, f.z - wz) > 1.7 * size) f = a.feet[i] = { x: wx, z: wz, k: 1 };
      const grp = (i + r) % 2, off = Math.hypot(f.x - wx, f.z - wz) / size; if (f.k >= 1 && (off > 0.5 || (off > 0.17 && !busy[1 - grp]))) { Object.assign(f, { fx: f.x, fz: f.z, k: 0 }); busy[grp]++; } if (f.k < 1) { f.k = Math.min(1, f.k + a.dt / lim(0.17 - (a.v || 0) * 0.018, 0.075, 0.17)); const k = soft(f.k); f.x = f.fx + (wx - f.fx) * k; f.z = f.fz + (wz - f.fz) * k; ly += Math.sin(f.k * PI) * 0.17; }
      const dx = (f.x - X) / size, dz = (f.z - Z) / size; lx = dx * c - dz * s; lz = dx * s + dz * c; ly -= (e.y || 0) / size;
    }
    const q = put3?.(i, r, Math.sign(yaw), lx, ly, lz); if (q) [lx, ly, lz] = q; hip.position.set(bx + u.body.position.x, y, bz + u.body.position.z); const dx = lx - hip.position.x, dz = lz - hip.position.z, dy = ly - y, R = Math.hypot(dx, dz), D = lim(Math.hypot(R, dy), 0.36, L1 + L2 - 0.01), up = Math.atan2(-dy, R) - Math.acos(lim((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)); hip.rotation.set(up, Math.atan2(dx, dz), 0); knee.rotation.x = PI - Math.acos(lim((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  });
}
// Every enemy in motion. a.hit: just struck; a.flinch: just got hurt; a.alert: just noticed the Runner; a.sleep: lying in wait. All run from 1 to 0 except sleep.
export function pose(g, k, e, t, a = { ...REST }) {
  const u = g.userData, w = e.wind > 0 ? soft(lim(1 - e.wind / (WIND[k][e.act] || WIND[k][1]), 0, 1)) : 0, two = e.act === 2, go = e.go > 0, id = e.id || 1, S = Math.sin, dizzy = ease(a, 'dz', e.stun > 0 ? 1 : 0, 9), hit = soft(a.hit), al = S(Math.min(1, a.alert) * PI), b = u.body, fl = a.flinch * (a.side || 1), push = lim((a.push || 0) * 0.02, -0.22, 0.22), roll = lim((a.turn || 0) * (a.v || 0) * -0.02, -0.25, 0.25), look = a.look || 0;
  if (k === 'skitter') {
    const leap = go && two, air = ease(a, 'air', leap ? 1 : 0, 26), y = ease(a, 'low', mix(0.5, 0.2, a.sleep) - w * (two ? 0.24 : 0.05) - dizzy * 0.16 + al * 0.14 - hit * 0.06, 22) + S(t * 2.6 + id) * 0.012 + S((a.ph = (a.ph || 0) + (a.gone || 0) * 9)) * 0.012;
    b.position.set(S(t * 27) * 0.02 * w, y, ease(a, 'lunge', w * (two ? -0.24 : -0.16) + hit * 0.32 - a.flinch * 0.2, 30)); bend(b, (two ? w * 0.16 : -w * 0.5) - al * 0.55 + hit * 0.42 - air * 0.4 - a.flinch * 0.3 - push * 0.8, look * 0.28 * (1 - w) + fl * 0.35, roll * 1.4 + fl * 0.25 + dizzy * S(t * 9) * 0.14, a, 24);
    const lag = a.tailV = (a.tailV || 0) + ((-(a.turn || 0) * 0.09 - (a.tail || 0)) * 90 - (a.tailV || 0) * 9) * Math.min(0.03, a.dt || 0); a.tail = (a.tail || 0) + lag * Math.min(0.03, a.dt || 0); bend(u.tail, -w * (two ? 0.5 : 0.25) + hit * 0.35 + S(t * 2.1 + id) * 0.05 + push * 1.2 - air * 0.3, a.tail, 0, a, 16); u.jaws.forEach(([j, s]) => bend(j, -0.15 - w * 0.75 - al * 0.6 + hit * 0.7 + S(t * 5 + id + s) * 0.07 * (1 - w), s * (w * 0.55 + al * 0.4 + 0.05), 0, a, 26));
    spiderLegs(g, u, a, e, y, (i, r, s, x, yy, z) => { if (air > 0.02) { x = mix(x, s * (r === 0 ? 0.32 : 0.62), air); z = mix(z, [0.95, 0.35, -0.35, -0.85][r], air); yy = mix(yy, y - (r === 0 ? -0.1 : 0.28), air); } if (dizzy > 0.02) { yy += Math.max(0, S(t * 19 + i * 2.1)) * 0.14 * dizzy; x += S(t * 23 + i) * 0.05 * dizzy; } const up = r === 0 ? Math.max(two ? 0 : w, al, hit * 0.4) : r === 1 ? Math.max(two ? 0 : w * 0.25, al * 0.4) : 0; if (up > 0.01) { x = mix(x, s * (0.42 - hit * 0.25), up); z = mix(z, 0.72 + hit * 0.45, up); yy = mix(yy, 0.95 + S(t * 24 + i) * 0.03 - hit * 0.8, up); } return [x, yy, z]; });
  }
  if (k === 'seeker') {
    const drift = [lim((a.f || 0) * 0.1 + push * 2, -0.5, 0.5), lim(-(a.r || 0) * 0.12, -0.6, 0.6)], blink = S(t * 0.7 + id * 5) > 0.992 || (a.flinch > 0.4); b.position.set(S(t * 0.8 + id) * 0.05, 1.6 + S(t * 1.9 + id) * 0.09 - dizzy * 0.55 - a.sleep * 0.85, ease(a, 'kick', hit * -0.34 - a.flinch * 0.25 - w * 0.08, 26)); bend(b, drift[0] - a.flinch * 0.45 - hit * 0.4 + a.sleep * 0.6 + S(t * 0.9 + id) * 0.05, al * 0.45 * S(t * 30) + fl * 0.6, drift[1] + S(t * 1.3 + id) * 0.06 + dizzy * S(t * 5) * 0.7, a, 13);
    const dart = Math.floor(t * 2.3 + id * 0.7), glance = e.hunt > 0 ? 0 : 1; bend(u.eye, S(dart * 3.7) * 0.22 * glance, look * 0.8 + S(dart * 5.1) * 0.35 * glance, 0, a, 24); u.eye.scale.setScalar(ease(a, 'iris', (1 + w * 0.55 + hit * 0.25) * (1 - a.sleep * 0.7) * (blink ? 0.3 : 1), 30));
    a.spin = (a.spin ?? t) + (a.dt || 0) * (1.2 + (two ? 16 : 11) * w + al * 6) * (1 - a.sleep * 0.8) * (1 - dizzy * 0.7); const open = ease(a, 'open', 1 + w * (two ? 0.35 : 0.14) + al * 0.4 + hit * 0.25, 18); u.rings[0].rotation.set(a.spin * 0.9 + w * 2, a.spin * 0.55, 0); u.rings[1].rotation.set(-a.spin * 0.5 - drift[0], 0, a.spin); u.rings.forEach((r) => r.scale.setScalar(open));
  }
  if (k === 'brute') {
    const run = ease(a, 'run', go && two ? 1 : 0, 9), slam = two ? 0 : w, brace = two ? w : 0, paw = brace > 0.1 ? Math.max(0, S(t * 9)) : 0, q = gait(u, a, { hip: 1.1, thigh: 0.5, shin: 0.5, sole: 0.095, cycle: mix(1.95, 3.5, run), down: mix(0.64, 0.4, run), lift: mix(0.15, 0.3, run), wide: 0.03, crouch: ease(a, 'cr', 0.03 + hit * 0.26 + brace * 0.16 + dizzy * 0.14 + a.sleep * 0.06 - slam * 0.03, 18), plant: [[slam * -0.12 + hit * 0.3 + brace * 0.32, 0], [slam * 0.1 - hit * 0.22 - brace * (0.3 + paw * 0.26), brace * paw * 0.1]] }), breath = S(t * 1.6 + id) * 0.018;
    b.position.set(q.sway, 1.12 - q.low + q.bob, hit * 0.1 - brace * 0.08 - slam * 0.1); bend(b, 0.08 - slam * 0.45 + hit * 0.72 + run * 0.62 + brace * 0.4 - al * 0.32 - a.flinch * 0.1 + dizzy * 0.35 + push * 1.3 + breath, q.sw * -0.16 + brace * 0.3 + fl * 0.16, q.roll + roll + fl * 0.08 + dizzy * S(t * 3) * 0.1, a, 14);
    u.arms.forEach(([m, f, s], i) => { const z = i ? q.late : -q.late; let x = z * mix(-0.5, -0.95, run) - 0.1 + breath * 1.5, o = s * (0.12 + Math.abs(q.roll) * 0.5), f1 = -0.36 - Math.max(0, z) * 0.35 - run * 0.7; if (slam) { x = mix(x, -2.95, slam); o = s * (0.12 + slam * 0.14); f1 = -0.38 - slam * 0.55; } if (hit) { x = mix(x, -0.72, hit); f1 = mix(f1, -0.12, hit); } if (al) { x = mix(x, -0.5, al); o = s * mix(0.1, 1.2, al); f1 = mix(f1, -1.3, al); } if (brace) { x = mix(x, 0.7, brace); f1 = -0.38 - brace * 0.95; } if (dizzy) { x = mix(x, -0.3 + S(t * 3 + i) * 0.1, dizzy); f1 = mix(f1, -0.18, dizzy); } bend(m, x, 0, o, a, hit ? 38 : 15); bend(f, f1, 0, 0, a, hit ? 38 : 11); });
    bend(u.head, -al * 0.5 + dizzy * 0.5 + a.sleep * 0.6 - run * 0.5 - brace * 0.3 + slam * 0.3 - hit * 0.45, look * 0.75 + q.sw * 0.1, dizzy * S(t * 4) * 0.25 - roll, a, 12);
  }
  if (k === 'ticker') { const v = e.walk * 3.2, drop = Math.abs(S(v)), sq = 1 - (1 - drop) ** 3 * 0.14 * Math.min(1, (a.v || 0) / 2), shake = w * 0.05; b.rotation.set(e.walk / 0.33, 0, S(e.walk * 2) * 0.22 + roll); b.position.set(S(t * 71) * shake, mix(0.4, 0.34, a.sleep) - (1 - sq) * 0.32 + drop * 0.09 * Math.min(1, (a.v || 0) / 2) + al * 0.4 + a.flinch * 0.12, S(t * 83) * shake - a.flinch * 0.1); b.scale.setScalar(1 + w * 0.28 + S(t * 40) * w * 0.05); u.alarm.visible = w > 0 && S(t * (22 + w * 45)) > -0.1; }
  if (k === 'effigy') {
    if (a.dt > 0 && e.hunt > 0 && !(a.gone > 0.001) && !w && !hit && !al && a.set) { b.rotation.z += (fl * 0.1 - (a.fz || 0)); a.fz = fl * 0.1; return; } a.set = 1; a.fz = 0; // looked at: not a finger moves
    const s = STANCES[(Math.floor(e.walk / 0.9) + id) % 4], n = STANCES[(Math.floor(e.walk / 0.9) + id + 1) % 4], f = soft(e.walk / 0.9 % 1), q = s.map((v, i) => mix(v, n[i], f)), weep = e.hunt <= 0; if (weep) { q[0] = q[2] = -2.35; q[1] = q[3] = 1.9; q[4] = 0.3; } // weeping into its hands until something wakes it
    a.gaitM = weep ? a.gaitM : 1; const st = gait(u, a, { hip: 0.94, thigh: 0.45, shin: 0.44, sole: 0.045, cycle: 1.75, down: 0.6, lift: 0.13, crouch: hit * 0.12 + w * 0.05 });
    b.position.set(st.sway, 0.98 - st.low + st.bob, hit * 0.2); bend(b, 0.14 + w * -0.2 + hit * 0.5 + (weep ? S(t * 3.1) * 0.03 + 0.12 : 0), st.sw * -0.2, st.roll + fl * 0.1, a, 30); bend(u.head, weep ? 0.55 + S(t * 3.1 + 0.5) * 0.05 : -0.12, q[4] * 0.6 + (weep ? 0 : look * 0.5), q[4] * 0.45, a, 30); u.arms.forEach(([m, l, o], i) => { let x = q[i * 2], y = -q[i * 2 + 1]; if (w || hit) { x = mix(mix(x, -2.8, w), -0.9, hit); y = mix(y, -0.3, Math.max(w, hit)); } bend(m, x, 0, o * (weep ? -0.22 : 0.16), a, 30); bend(l, y, 0, 0, a, 30); });
  }
  if (k === 'warden') {
    const held = e.sh === undefined || e.sh > 0, guard = held && !w && !hit && dizzy < 0.3 ? 1 : 0, q = ease(a, 'gd', guard, 10), st = gait(u, a, { hip: 0.98, thigh: 0.46, shin: 0.42, sole: 0.1, cycle: 1.45, down: 0.66, lift: 0.11, wide: 0.035, crouch: ease(a, 'cr', 0.05 + q * 0.035 + hit * 0.1 + dizzy * 0.12 + a.sleep * 0.04, 14), plant: [[0.11 + hit * -0.1, 0], [-0.13 + hit * 0.28 - w * 0.1, 0]] }), breath = S(t * 1.8 + id) * 0.014;
    b.position.set(st.sway, 0.98 - st.low + st.bob, hit * 0.12 - w * 0.06); bend(b, 0.1 - w * 0.22 + hit * 0.42 - al * 0.2 + dizzy * 0.32 - a.flinch * 0.12 + push + breath, w * 0.75 - hit * 0.85 + st.sw * -0.12 + q * -0.18 + fl * 0.12, st.roll + roll + dizzy * S(t * 3.5) * 0.1, a, 17); bend(u.head, dizzy * 0.4 + a.sleep * 0.5 + q * 0.08, look * 0.7 - w * 0.5 + q * 0.16, S(t * 0.7 + id) * 0.04, a, 12);
    u.arms.forEach(([m, l, s]) => { if (s < 0) { bend(m, -0.75 * q - 0.1 + breath, 0, -0.1 - (1 - q) * 0.35, a, 14); bend(l, -0.8, 0, 0, a, 14); } else { bend(m, mix(mix(-0.22 - st.late * 0.3 + breath, -2.6, w), -0.55, hit), 0, 0.14 + w * 0.45 - hit * 0.6, a, hit ? 40 : 15); bend(l, mix(-0.75, mix(-1.15, -0.12, hit), Math.max(w, hit)), 0, 0, a, hit ? 40 : 13); } });
    u.shield.visible = held; u.shield.position.set(mix(-0.55, -0.12, q) + st.sway * 0.6, 1.05 - st.low + st.bob * 1.6 - dizzy * 0.25 + breath, mix(0.25, 0.55, q) - a.flinch * 0.1); bend(u.shield, -0.06 * q - a.flinch * 0.12, mix(-1.05, 0, q), dizzy * 0.35 + st.roll * 0.6, a, 16);
    a.fall = ease(a, 'fall', lim((a.f || 0) * 0.16 + hit * 0.3, -0.12, 0.75), 4); u.cape.forEach((c, i) => bend(c, a.fall * (0.55 + i * 0.25) + S(t * 2.4 + id - i * 0.9) * (0.02 + a.fall * 0.09), lim((a.turn || 0) * -0.03, -0.12, 0.12), S(t * 1.7 - i) * 0.02, a, 9 - i * 2));
  }
}
// What is left of an enemy falls down. s: seconds since it was destroyed. Returns false once it is over.
export function fall(g, k, s, dt) {
  const u = g.userData, b = u.body, d = Math.min(1, s / 0.45), p = d * d, end = { skitter: 2, seeker: 2.2, brute: 3.2, effigy: 2.4, warden: 2.8, ticker: 0 }[k]; if (s >= end) return false; const sink = Math.max(0, s - end + 0.7) / 0.7;
  if (k === 'skitter') { const q = Math.sin(Math.min(1, s / 0.5) * PI); g.position.y = q * 0.7 - sink * 0.4; g.rotation.z = Math.min(1, s / 0.45) * PI * 0.96; if (s > 0.4) g.position.y += 0.52 * Math.min(1, (s - 0.4) * 8) + Math.sin(Math.min(1, (s - 0.4) * 5) * PI) * 0.1; else g.position.y += 0.52 * s / 0.4; u.legs.forEach(([h], i) => { h.rotation.x += (0.62 + Math.sin(s * 26 + i * 2) * 0.16 * Math.max(0, 1 - s * 0.8) - h.rotation.x) * Math.min(1, dt * 7); }); }
  if (k === 'seeker') { u.vy = (u.vy || 1.4) - 11 * dt; b.position.y += u.vy * dt; if (b.position.y < 0.32) { b.position.y = 0.32; u.vy = Math.abs(u.vy) > 1.2 ? -u.vy * 0.42 : 0; } b.rotation.x += dt * 5 * Math.max(0, 1 - s); b.rotation.z += dt * 3 * Math.max(0, 1 - s); u.eye.scale.setScalar(Math.max(0.05, 1 - s * 2) * (Math.sin(s * 70) > 0 ? 1 : 0.4)); u.rings.forEach((r, i) => { r.rotation.x += dt * (4 + i * 3) * Math.max(0, 1.2 - s); r.scale.setScalar(1 + Math.min(0.5, s * 0.5) * (i + 1) * 0.5); r.position.set((i ? 1 : -1) * Math.min(0.7, s * 1.4), -Math.min(0.25, s * 0.5), 0); }); g.position.y = -sink * 0.7; }
  if (k === 'brute') { const kneel = soft(Math.min(1, s / 0.5)), drop = Math.max(0, Math.min(1, (s - 0.6) / 0.45)) ** 2; u.legs.forEach(([l, q]) => { l.rotation.x = mix(l.rotation.x, 0.15 + drop * 0.2, kneel); q.rotation.x = mix(q.rotation.x, 1.55 - drop * 0.4, kneel); l.position.y = mix(1.1, 0.66, kneel) - drop * 0.36; }); b.position.y = mix(1.12, 0.68, kneel) - drop * 0.36; b.rotation.x = mix(b.rotation.x, 0.3, kneel * 0.3) + drop * 0.35; if (drop) b.rotation.x = Math.min(1.45, 0.3 + drop * 1.15); u.arms.forEach(([m, f, q]) => { m.rotation.x = mix(m.rotation.x, 0.2 - drop * 1.6, dt * 8); m.rotation.z = q * 0.25; f.rotation.x = mix(f.rotation.x, -0.15, dt * 8); }); u.head.rotation.x = 0.5 * (1 - drop); g.position.y = -sink * 0.95; }
  if (k === 'effigy') { u.bits ||= [...u.legs.map(([l]) => l), ...u.arms.map(([m]) => m), u.head, b].map((o, i) => { const v = o === b ? [0, 1, -0.6] : [Math.sin(i * 2.4) * 1.5, 1.5 + i % 3, Math.cos(i * 2.4) * 1.5]; if (o.parent !== g) g.attach(o); return [o, v, i]; }); for (const [o, v, i] of u.bits) { v[1] -= 10 * dt; o.position.x += v[0] * dt; o.position.y += v[1] * dt; o.position.z += v[2] * dt; const low = 0.1 + i % 3 * 0.03; if (o.position.y < low) { o.position.y = low; v[1] *= -0.25; v[0] *= 0.6; v[2] *= 0.6; } else { o.rotation.x += dt * (3 + i); o.rotation.z += dt * (i % 2 ? 4 : -4); } } g.position.y = -sink * 0.5; }
  if (k === 'warden') { const q = Math.min(1, s / 0.75) ** 2; g.rotation.x = -q * 1.5; g.position.y = q * 0.14 + (s > 0.75 ? Math.sin(Math.min(1, (s - 0.75) * 4) * PI) * 0.06 : 0) - sink * 0.6; u.arms.forEach(([m, , o]) => { m.rotation.x = mix(m.rotation.x, -0.2, dt * 6); m.rotation.z = o * (0.2 + q * 0.8); }); u.legs.forEach(([l, m], i) => { l.rotation.x = mix(l.rotation.x, i ? -0.25 : 0.05, dt * 6); m.rotation.x = mix(m.rotation.x, 0.3, dt * 6); }); u.shield.visible = false; }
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
  if (k === 'sweep') { add(g, P('sweep'), G('machines.sweepglow', red)); u.arm = hold(0, 0.3, 0); add(u.arm, P('arm', 0, 0.05, 0), beam(3.8, 0.028, 0xff3a20, 0.95)); }
  if (k === 'spikes') { g.add(P('plate')); u.up = hold(0, -1.2, 0); const at = []; for (let x = -3; x < 4; x++) for (let z = -3; z < 4; z++) at.push([x * 0.39, z * 0.39, 0.95 + ((x * 7 + z * 3 + 40) % 3) * 0.06]); u.up.add(many('machines.spike', at)); }
  if (k === 'flame') add(g, P('flame'), G('machines.flameglow', mat(0xff7a22, 0.5, 0, 1.6)));
  if (k === 'blade') { g.add(W('mount')); u.swing = hold(0, HIGH - 0.15, 0); u.swing.add(W('axe')); }
  if (k === 'turret') { g.add(P('turret')); u.head = hold(0, 1.12, 0); u.aim = beam(1, 0.007, 0xff2a20, 0.5); u.aim.rotation.set(PI / 2, 0, 0); add(u.head, P('head'), G('machines.eye', red), u.aim); }
  if (k === 'mine') { g.add(P('mine')); u.eye = hold(0, 0.18, 0); u.eye.add(mesh(gem(0.036), red)); }
  if (k === 'gas') add(g, P('gas'), G('machines.gasglow', mat(0x8dff4a, 0.5, 0, 1.4)));
  if (k === 'gate') { const z = -CELL / 2; for (const s of [-1, 1]) { const a = W('post', 0, 0, z); a.scale.x = s; g.add(a); } g.add(W('beam', 0, 0, z)); u.door = hold(0, 0, z); u.door.add(W('gate')); u.lamp = hold(0, HIGH - 0.1, z + 0.35); u.lamp.add(mesh(gem(0.07), red)); }
  if (k === 'tesla') { g.add(P('tesla')); u.top = hold(0, 1.6, 0); add(u.top, P('teslatop'), mesh(gem(0.12), hotM(0xbfe8ff, 0x7fc8ff, 0.6), 0, 0.12, 0)); }
  if (k === 'crusher') { add(g, W('cpost'), W('ctop'), W('floor')); u.slab = hold(0, HIGH - 0.7, 0); u.slab.add(W('slab')); }
  if (k === 'darts') add(g, W('idol'), G('works.idoleyes', hotM(0xff7a30, 0xff5a18, 0.8)));
  if (k === 'saw') { g.add(W('track')); u.car = hold(0, 0.14, 0); u.disc = part(new T.Group()); add(u.disc, W('disc'), G('works.discglow', red)); u.car.add(u.disc); }
  if (k === 'gale') { g.add(W('gale')); u.fans = [-1, 1].map((s) => { const h = hold(s * 0.8, 2.42, -1.42), f = W('fan', 0, 0, 0.05); h.rotation.x = 0.38; f.add(part(mesh(gem(0.055), mat(0x66d6ff, 0.35, 0, 2)), 0, 0, 0.09)); h.add(W('house'), f); return f; }); }
  if (k === 'cryo') add(g, W('cryo'), G('works.ice', mat(0x9fe8ff, 0.15, 0.1, 1.2)));
  if (k === 'siren') { g.add(P('siren')); u.top = hold(0, 1.72, 0); add(u.top, P('sirentop'), mesh(cyl(0.07, 0.08, 0.13, 6), hotM(0xff4a30, 0xff2a18, 0.7), 0, 0.19, 0)); }
  if (k === 'mimic') { u.bait = part(item('health')); g.add(u.bait); }
  if (k === 'recall') add(g, W('recall'), G('works.recallglow', mat(0x9a6bff, 0.4, 0, 2.6)));
  if (k === 'rift') { u.ring = hold(0, 1.35, 0); u.hole = part(new T.Mesh(octagon(0.87), new T.MeshBasicMaterial({ color: 0x3a0716, transparent: true, opacity: 0.85, side: T.DoubleSide }))); add(u.ring, W('ring'), G('works.ringglow', mat(0xff3d6e, 0.4, 0, 3.4)), u.hole); g.add(W('riftbase')); }
  if (k === 'tar') { const pts = []; for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2, r = 1.45 + Math.sin(a * 3) * 0.13 + Math.sin(a * 5 + 1) * 0.12; pts.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } add(g, mesh(new T.ShapeGeometry(new T.Shape(pts)), mat(0x07080a, 0.08, 0.2), 0, 0.022, 0, -PI / 2)); for (let i = 0; i < 6; i++) { const b = mesh(cyl(0.05 + i % 3 * 0.03, 0.1 + i % 3 * 0.05, 0.08, 6), mat(0x07080a, 0.08, 0.2), Math.sin(i * 2.4) * 0.8, 0.02, Math.cos(i * 1.9) * 0.8); b.scale.y = 0.4; g.add(b); } }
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
