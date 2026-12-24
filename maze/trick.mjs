// How the deception traps look and move: False Exit, Mimic Cache, Turncoat, Echo and Blind Wall, and the light the Ghost Walk is made of. The shapes come from art/traps/trick.py.
// They use the same space as the wall traps: the wall that carries them is at z = -1.75 and the passage runs along x. Wall.place puts them there.
import * as T from 'three';
import { set, lamps } from './suit.mjs';
import { item } from './models.mjs';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k), near = (rate, dt) => 1 - Math.exp(-rate * dt), keep = (m) => { m.userData.keep = true; m.castShadow = false; m.receiveShadow = false; return m; };

// Projected light: every facet keeps its own shade, with fine lines running through it. o: how bright, n: how broken it looks (0 to 1)
export const light = () => { const m = new T.ShaderMaterial({ transparent: true, uniforms: { o: { value: 1 }, n: { value: 0 }, t: { value: 0 } },
  vertexShader: 'attribute vec4 color; varying vec3 c, p, w; void main(){ c = color.rgb; p = position; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
  fragmentShader: 'uniform float o, n, t; varying vec3 c, p, w; float h(vec2 q){ return fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); } void main(){ vec2 cell = floor(vec2(p.x * 5. + p.z * 3., (p.y + p.z) * 9.)); float cut = h(cell + floor(t * 11.)); if (cut < n * .75) discard; float line = .72 + .28 * step(.4, fract((w.y + w.x + w.z) * 14. - t * 1.2)), b = .75 + .5 * dot(c, vec3(.3333)); gl_FragColor = vec4((c * 1.15 + vec3(0., .05, .07)) * line * b * (1. + n * .7), clamp(o * (.42 + .5 * dot(c, vec3(.3333))), 0., 1.)); }' }); return m; };
export const lit = (name, m = light()) => { const s = set(name, { cyan: m, crystal: m }, 'trick'); s.traverse((o) => { if (o.isMesh) { o.frustumCulled = true; o.renderOrder = 4; o.castShadow = o.receiveShadow = false; } }); s.userData.light = m.uniforms; return s; };

// ---------- the figure of light ----------
let bar = null, thin = null, cone = null, glow = null;
export function figure() {
  const g = new T.Group(), u = g.userData, m = light(), hang = (name, x, y, into, ox = 0, oy = 0) => { const h = new T.Group(), s = lit(name, m); h.position.set(x - ox, y - oy, 0); s.position.set(-x, -y, 0); h.add(s); into.add(h); return h; }; u.light = m.uniforms; u.body = new T.Group(); g.add(u.body); u.body.add(lit('FigBody', m)); u.phase = 0; u.limbs = [];
  for (const [n, s] of [['L', -1], ['R', 1]]) { const arm = hang('FigArm' + n, s * 0.235, 1.40, u.body), fore = hang('FigFore' + n, s * 0.235, 1.12, arm, s * 0.235, 1.40), leg = hang('FigThigh' + n, s * 0.095, 0.93, u.body), shin = hang('FigShin' + n, s * 0.095, 0.48, leg, s * 0.095, 0.93); u.limbs.push({ s, arm, fore, leg, shin }); }
  bar ||= new T.BoxGeometry(0.24, 0.036, 0.012); thin ||= new T.MeshBasicMaterial({ color: new T.Color(0.35, 1.5, 1.7), transparent: true, opacity: 0.75, depthWrite: false }); u.bars = Array.from({ length: 9 }, (_, i) => { const b = keep(new T.Mesh(bar, thin)); b.userData.i = i; g.add(b); return b; }); return g;
}
export function pose(g, run, dt, real, { o = 1, n = 0 } = {}) { // run: how fast it runs, in metres a second
  const u = g.userData; u.phase += dt * run * 2.35; const k = clamp(run / 4), a = u.phase; u.light.o.value = o; u.light.n.value = n; u.light.t.value = real; u.body.rotation.x = 0.2 * k; u.body.position.y = -0.05 * k + Math.abs(Math.sin(a)) * 0.05 * k;
  for (const { s, arm, fore, leg, shin } of u.limbs) { const w = Math.sin(a + (s > 0 ? PI : 0)), v = Math.cos(a + (s > 0 ? PI : 0)); leg.rotation.x = -w * 0.85 * k - 0.1 * k; shin.rotation.x = (0.25 + Math.max(0, -v) * 1.25) * k; arm.rotation.x = w * 0.9 * k + Math.sin(real * 1.3 + s) * 0.03; arm.rotation.z = s * 0.06; fore.rotation.x = -(0.12 + 1.35 * k); }
  u.bars.forEach((b, i) => { const beat = Math.floor(real * (2.2 + i * 0.13) + i * 0.37), r = (j) => { const v = Math.sin(beat * 12.7 + i * 7.1 + j * 3.3) * 4375.5; return v - Math.floor(v); }; b.visible = o > 0.15 && r(0) < 0.62; b.position.set((r(1) - 0.5) * 1.15, 0.25 + r(2) * 1.6, (r(3) - 0.5) * 0.5 - k * 0.5); b.scale.x = 0.35 + r(4) * 1.1; });
}

// ---------- the machines ----------
const FIX = { falseexit: ['ExitFrame'], mimic: ['Cache', 'BoardMimic'], turncoat: ['Turncoat', 'BoardTurncoat'], echo: ['EchoBase', 'BoardEcho'], blind: ['BlindFloor', 'BoardBlind'] }, NOSHADE = /^(Board|BlindFloor|Exit(Bite|Door)|CacheArm|EchoBase|Pillar|Box|Top|Low)/, LP = 0.702, LC = 0.3635, SHUT = 41.3 / 57.2958;
export function make(k) {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.4), c = u.cells = red.userData.cells, green = lamps(0x35ff8c, 2.2, c), cyan = lamps(0x42f5ff, 2, c); u.trick = k; u.go = 0; u.jaw = 0;
  const part = (name, file = 'trick', into = g) => { const s = set(name, { red, cyan: k === 'echo' ? cyan : green }, file); s.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; o.castShadow &&= !NOSHADE.test(name); }); into.add(s); return s; }, hang = (name, x, y, z) => { const h = new T.Group(), s = part(name, 'trick', h); h.position.set(x, y, z); s.position.set(-x, -y, -z); g.add(h); return h; };
  FIX[k].forEach((n) => part(n)); u.back = [part('Pillar', 'wall'), u.box = part('Box', 'floor'), u.broken = part('BoxBroken', 'floor')]; u.broken.visible = false;
  if (k === 'falseexit') { u.doors = [hang('ExitDoorL', -1.40, 0, -1.28), hang('ExitDoorR', 0.50, 0, -1.28)]; u.bites = [part('ExitBiteL'), part('ExitBiteR')]; const x = keep(new T.Group()), red2 = new T.MeshBasicMaterial({ color: new T.Color(3, 0.25, 0.2), fog: false, depthTest: false, transparent: true }); for (const r of [PI / 4, -PI / 4]) { const b = keep(new T.Mesh(new T.BoxGeometry(2.5, 0.05, 0.36), red2)); b.rotation.y = r; b.renderOrder = 9; x.add(b); } x.position.set(-0.45, 3.5, -1.1); x.visible = false; g.add(u.cross = x); }
  if (k === 'mimic') { u.lid = hang('CacheLid', 0, 0.52, -1.57); u.arm = part('CacheArm'); u.bait = item('health'); u.bait.traverse((o) => { o.castShadow = false; }); u.bait.position.set(-0.35, 1.12, -1.18); g.add(u.bait); }
  if (k === 'turncoat') u.arrows = ['TopR', 'TopL', 'LowR', 'LowL'].map((n) => part(n));
  if (k === 'echo') { u.fig = figure(); u.fig.position.set(-0.35, 0.325, -1.2); g.add(u.fig); cone ||= new T.CylinderGeometry(0.74, 0.47, 2.0, 4, 1, true).rotateY(PI / 4); glow ||= new T.MeshBasicMaterial({ color: 0x2fd0e0, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }); u.cone = keep(new T.Mesh(cone, glow.clone())); u.cone.position.set(-0.35, 1.32, -1.2); g.add(u.cone); }
  if (k === 'blind') { u.fold = new T.Group(); u.fold.position.x = 2; u.fold.rotation.y = -PI / 2; g.add(u.fold); u.plates = ['Leaf0', 'Link0', 'Leaf0', 'Link0', 'Leaf0', 'Link0', 'Leaf0'].map((n) => { const s = part(n, 'trick', u.fold); s.userData.link = n === 'Link0'; return s; }); }
  return g;
}
// The seven plates of the Blind Wall as one linkage: two halves that start at the side walls and meet in the middle. b: the angle of the short links
function chain(u, b, up) {
  const a = Math.asin(Math.min(1, LC * Math.sin(b) / LP)), d = LP * Math.sin(a), ca = LP * Math.cos(a), cb = LC * Math.cos(b); let x = -1.73; const put = (i, x, y, r, n) => { const m = u.plates[i]; m.position.set(x, -3.1 * (1 - soft(clamp(up * 1.5 - n * 0.16))), -y); m.rotation.y = r; };
  for (const i of [0, 1]) { put(i * 2, x, -d / 2, a, i); x += ca; put(i * 2 + 1, x, d / 2, -b, i + 0.5); x += cb; }
  x = 1.73; for (const i of [0, 1]) { x -= ca; put(6 - i * 2, x, -d / 2, a, i + 0.3); if (!i) { x -= cb; put(5, x, d / 2, -b, 0.8); } }
}

export function move(g, s, t, dt, real, { top = false, oracle = false } = {}) { // s: what the rules say about it, or nothing while the Architect plans
  const first = g.userData.st === undefined; if (first) dt = 9; const u = g.userData, k = u.trick, c = u.cells, plan = !s, dead = s && !(s.hp > 0), off = s?.stun > 0, idle = dead || off, st = idle ? 0 : s?.st || 0, warn = st === 1, on = st === 2, blink = real * 9 % 1 < 0.55 ? 1 : 0.35, odd = Math.sin(real * 1.3 + g.position.x * 1.7 + g.position.z); // odd: every trap gives itself away at its own moment
  u.box.visible = !dead; u.broken.visible = !!dead; u.age = st === u.st ? (u.age || 0) + (dt < 9 ? dt : 0) : 0; u.st = st; c[16] = dead ? 0 : off ? 0.1 : k === 'turncoat' || k === 'mimic' || k === 'falseexit' ? (warn || on ? 1.2 : 0.35) : warn ? blink * 1.2 : on ? 1.3 : 0.5; for (let i = 17; i < 32; i++) c[i] = dead ? 0.02 : off ? 0.06 : 0.16;
  if (k === 'falseexit') {
    const open = plan ? 0.5 : on || warn ? 1.12 : 0, tell = !idle && !plan && !st && odd > 0.985; u.go += (open - u.go) * near(on ? 14 : warn ? 5 : plan ? 60 : 2.2, dt); const w = u.go + (tell ? Math.abs(Math.sin(real * 34)) * 0.045 : 0); u.doors[0].rotation.y = -w; u.doors[1].rotation.y = w;
    u.jaw += ((on ? 1 : warn ? 0.12 : 0) - u.jaw) * near(on ? 30 : 4, dt); u.bites.forEach((b, i) => { b.position.set((i ? -1 : 1) * u.jaw * 0.28, 0, u.jaw * 0.98 + (warn ? Math.sin(real * 60 + i) * 0.01 : 0)); }); c[17] = dead ? 0.02 : off ? 0.1 : tell ? blink : 1; c[18] = c[19] = dead ? 0.02 : plan ? 0.8 : on ? 1.2 : warn ? 0.5 + u.go * 0.6 : 0.1 + u.go; u.cross.visible = top && oracle && !dead;
  }
  if (k === 'mimic') {
    const tell = !idle && !plan && !st && odd > 0.97; u.go += ((plan ? 0.55 : on ? 1.05 : 0) - u.go) * near(on ? 26 : plan ? 60 : 4, dt); const snap = on ? Math.max(0, Math.sin(u.age * 17)) * 0.38 : 0, shake = warn ? Math.abs(Math.sin(real * 38)) * 0.11 : tell ? Math.abs(Math.sin(real * 26)) * 0.035 : 0; u.lid.rotation.x = -(u.go - snap + shake);
    u.jaw += ((on ? 1 : plan ? 0.5 : 0) - u.jaw) * near(on ? 20 : 5, dt); u.arm.position.set(0, u.jaw * 0.34 - 0.06, u.jaw * 0.34 - snap * 0.3); u.arm.rotation.z = 0; u.arm.visible = u.jaw > 0.04; c[17] = dead ? 0.02 : on || plan ? 1 : warn ? blink : 0.2 + u.go; c[18] = dead ? 0.02 : off ? 0.06 : warn ? blink * 1.2 : tell ? 0.9 : plan ? 0.8 : 0.3;
    u.bait.visible = !idle && !on && st !== 3; u.bait.position.y = (plan ? 1.5 : 1.12) + Math.sin(real * 2.4) * 0.05; u.bait.rotation.y = real * -1.2; u.bait.scale.setScalar(top ? 1.7 : 0.9);
  }
  if (k === 'turncoat') { // steady while it tells the truth, nervous while it lies, and now and then it slips
    const lie = st > 2, slip = lie && Math.sin(real * 3.7 + g.position.x) > 0.965, show = plan ? (real % 4 < 2 ? 1 : 2) : idle || !st ? 0 : slip ? 3 - (st - 2) : st > 2 ? st - 2 : st; u.arrows.forEach((m, i) => { m.visible = !!show && (i < 2 ? (i === 0) === (show === 1) : (i === 2) === (show === 2)); });
    const n = lie ? (Math.sin(real * 23) * Math.sin(real * 7.3 + 1) > 0.55 ? 0.35 : 0.9) : 1; c[17] = idle ? 0 : n; c[18] = idle ? 0 : lie ? n * 0.95 : 0.8;
  }
  if (k === 'echo') { const here = plan ? 1 : warn ? clamp(u.age * 1.6) : !st && !idle && odd > 0.96 ? 0.35 : 0; c[17] = idle ? 0.03 : plan ? 0.8 : warn ? 0.4 + clamp(u.age) * 0.9 : on ? 0.45 : st === 3 ? 0.12 : 0.28; u.fig.visible = u.cone.visible = here > 0; if (here) { pose(u.fig, 0, dt < 9 ? dt : 0, real, { o: here, n: plan ? 0.03 : warn ? 0.75 * (1 - clamp(u.age * 1.5)) + 0.04 : 0.6 }); u.cone.material.opacity = 0.16 * here; } }
  if (k === 'blind') { // the same speeds as in the rules, so what you see is what stops you
    const was = u.go; u.go = plan ? 1 : clamp(u.go + (dt < 9 ? dt : 0) * (on ? 2.2 : -1.7)); u.hit = on && was < 1 && u.go >= 1; const b = PI / 2 + (SHUT - PI / 2) * soft(clamp((u.go - 0.3) / 0.45)); u.fold.visible = u.go > 0.004; if (u.fold.visible && (was !== u.go || first || plan)) chain(u, b, clamp(u.go / 0.5)); u.fold.position.y = warn ? Math.sin(real * 70) * 0.004 : 0;
    for (let i = 17; i < 21; i++) c[i] = dead ? 0.02 : off ? 0.06 : plan ? 0.7 : warn ? (u.age > (i - 17) * 0.07 ? blink * 1.2 : 0.16) : on ? 1 : st === 3 ? 0.3 : 0.14; c[21] = on || plan ? 1.1 : 0.4;
  }
}

// ---------- the panels of the Ghost Walk ----------
export const spans = () => [0, 1, 2, 3].map((i) => { const s = lit('Span' + i); s.userData.go = 1; return s; });
export function flow(list, now, dt, real, dead) { // now: 0 there, 1 flickering, 2 gone, for every panel
  list.forEach((s, i) => { const u = s.userData, q = dead ? 0 : now[i]; u.go = clamp(u.go + dt * (q === 2 ? -4.5 : 3.2)); const l = u.light; l.t.value = real + i; l.n.value = q === 1 ? 0.18 + 0.5 * Math.max(0, Math.sin(real * 31 + i * 2)) : 1 - u.go; l.o.value = (q === 1 ? 0.75 : 1) * soft(u.go) * (dead ? 0.8 : 1); s.position.y = -0.55 * (1 - soft(u.go)); s.visible = u.go > 0.02; });
}
