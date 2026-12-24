// How the extra traps look and move: Blackout, Gravity Shift, Mirror Hall, Battery Leech, Silence, Pulse Floor, Rust Field, Hunter Nest, Reverse Gate, Phantom Ping, Shifting Corridor and Countdown.
// The shapes come from art/traps/extra.py. They use the same space as the wall traps: the wall that carries them is at z = -1.75 and the passage runs along x.
import * as T from 'three';
import { set, lamps, gem } from './suit.mjs';
import { MID, BLAST, gravityAt, rhythmAt } from './rules.mjs';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k), near = (rate, dt) => 1 - Math.exp(-rate * dt), keep = (m) => { m.userData.keep = true; m.castShadow = m.receiveShadow = false; return m; }, chance = (a) => { const v = Math.sin(a * 127.1) * 43758.5; return v - Math.floor(v); };
const FIX = { blackout: ['Blackout', 'BoardBlackout'], gravity: ['GravBase', 'BoardGravity'], mirror: ['MirrorFrame', 'BoardMirror'], leech: ['LeechA', 'LeechB', 'BoardLeech'], silence: ['Silence', 'BoardSilence'], rhythm: ['PulseFloor', 'Metronome', 'BoardPulse'], rust: ['Rust', 'BoardRust'], nest: ['Nest', 'BoardNest'], reverse: ['RevFrame', 'BoardReverse'], phantom: ['Phantom', 'BoardPhantom'], shift: ['ShiftPanel', 'BoardShift'], countdown: ['Countdown', 'BoardCountdown'] };
const GLOW = { gravity: 0x42f5ff, mirror: 0xdff4ff, leech: 0x42f5ff, silence: 0xa050ff, rhythm: 0x42f5ff, reverse: 0x35ff8c, phantom: 0xa050ff, shift: 0x35ff8c, blackout: 0xbfeaff }, FLAT = /^(Board|Pillar|Box|PulseFloor)/, LEAF = [-1.21, -0.35, 0.51], DOORS = [MID - 0.62, MID, MID + 0.62], MOD = [-1.275, -0.425, 0.425, 1.275], DIGITS = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111], SWAP = [0, 5, 4, 3, 2, 1, 6], STREAKS = 26, PF = [-0.98, 0, 0.98];

let outline = null, cube = null, pane = null; const M4 = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Z = new T.Vector3(), E = new T.Euler(), C = new T.Color();
const square = () => { if (outline) return outline; const s = new T.Shape([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => new T.Vector2(x, y))); s.holes.push(new T.Path([[-0.47, -0.47], [-0.47, 0.47], [0.47, 0.47], [0.47, -0.47]].map(([x, y]) => new T.Vector2(x, y)))); return outline = new T.ShapeGeometry(s); };
const beam = (c, k = 1, o = 0.8) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
const pieces = (n, c, k, o) => { cube ||= new T.BoxGeometry(1, 1, 1); const m = keep(new T.InstancedMesh(cube, beam(c, k, o), n)); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, M4.makeScale(0, 0, 0)); return m; };
const lay = (m, i, x, y, z, a, b, c, turn = 0) => m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, turn, 0)), Z.set(a, b, c)));
// The passage behind the glass of a Mirror Hall. Nothing is there: every point of the pane works out what it would see in a corridor ten metres deep.
const picture = () => new T.ShaderMaterial({ uniforms: { inv: { value: new T.Matrix4() }, wall: { value: new T.Color(0x5c6870) }, haze: { value: new T.Color(0x3f525f) }, on: { value: 1 }, t: { value: 0 } },
  vertexShader: 'uniform mat4 inv; varying vec3 vP, vC; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = (inv * w).xyz; vC = (inv * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 wall, haze; uniform float on, t; varying vec3 vP, vC;
void main(){ vec3 d = normalize(vP - vC); if (d.z > -.02) { gl_FragColor = vec4(haze * .2, 1.); return; }
  float sx = ((d.x > 0. ? 1.05 : -1.75) - vP.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), sy = ((d.y > 0. ? 3.4 : 0.) - vP.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), sz = (-11.5 - vP.z) / d.z, s = min(sx, min(sy, sz)); vec3 p = vP + d * s, c = wall;
  if (s == sy) { if (d.y > 0.) c = haze * 1.2; else { vec2 g = abs(fract(p.xz * vec2(.7, .5)) - .5); c = wall * .62 * (step(max(g.x, g.y), .485) * .5 + .5); } }
  else if (s == sx) { vec2 g = abs(fract(vec2(p.z * .5, p.y * .588)) - .5); c = wall * (d.x > 0. ? .95 : .72) * mix(.55, 1., smoothstep(0., 1.4, p.y)) * (step(max(g.x, g.y), .488) * .4 + .6); c += vec3(.75, .9, 1.) * step(abs(p.y - 2.35), .05) * step(abs(fract(p.z * .25) - .5), .16) * 1.6; }
  else c = wall * .5;
  c = mix(haze, c, exp(-s * .11)); c *= .96 + .04 * sin(vP.y * 90. + t * 5.); gl_FragColor = vec4(c * on, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

export function make(k, look = null) {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.4), c = u.cells = red.userData.cells, glow = u.glow = GLOW[k] ? lamps(GLOW[k], 2.2, c) : red, hot = k === 'rust' ? lamps(0xff8a1e, 2.4, c) : red, mats = { red: hot, cyan: glow, crystal: k === 'gravity' ? gem(c) : glow }; u.extra = k; u.go = 0;
  const part = (name, file = 'extra', into = g, m = mats) => { const s = set(name, m, file); s.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; o.castShadow &&= !FLAT.test(name); }); into.add(s); return s; };
  const joint = (name, x, y, z) => { const h = new T.Group(); h.position.set(x, y, z); part(name, 'extra', h); g.add(h); return h; }, copies = (name, n, into = g) => { const list = []; set(name, mats, 'extra').traverse((o) => { if (!o.isMesh) return; const m = new T.InstancedMesh(o.geometry, o.material, n); m.userData.keep = true; m.castShadow = o.castShadow; m.receiveShadow = true; m.frustumCulled = false; into.add(m); list.push(m); }); return list; };
  const fixed = FIX[k].map((n) => part(n)); u.board = fixed.at(-1); u.back = [part('Pillar', 'wall', g, { red }), u.box = part('Box', 'floor', g, { red }), u.broken = part('BoxBroken', 'floor', g, { red })]; u.broken.visible = false;
  if (k === 'blackout') { u.breaker = joint('Breaker', MID, 1.20, -1.36); u.breaker.children[0].position.set(-MID, -1.20, 1.36); }
  if (k === 'gravity') { u.frames = [joint('GravA', MID, 1.16, -0.92), joint('GravB', MID, 1.16, -0.92)]; u.core = joint('GravCore', MID, 1.16, -0.92); g.add(u.lines = pieces(STREAKS, 0xffffff, 1, 0.75)); }
  if (k === 'mirror') { u.pic = picture(); if (look) { u.pic.uniforms.wall.value.set(look.hall); u.pic.uniforms.haze.value.set(look.fog); } pane ||= new T.PlaneGeometry(0.7, 2.42).rotateY(PI).translate(0, 0, -0.045); u.leaves = LEAF.map((x) => { const h = joint('MirrorLeaf', x, 1.53, -1.46), m = new T.Mesh(pane, u.pic); m.userData.keep = true; h.add(m); return h; }); }
  if (k === 'leech') u.claws = [part('ClawA'), part('ClawB')];
  if (k === 'silence') { u.damp = ['DampA', 'DampB', 'DampC'].map((n) => part(n)); u.waves = Array.from({ length: 4 }, () => { const w = keep(new T.Mesh(square(), beam(0xa050ff, 1.5, 0))); g.add(w); return w; }); }
  if (k === 'rhythm') { u.arm = joint('MetArm', -0.95, 0.62, -1.40); u.hits = pieces(9, 0xffffff, 1, 0.4); for (let i = 0; i < 9; i++) u.hits.setColorAt(i, C.set(0)); g.add(u.hits); }
  if (k === 'rust') u.bar = joint('RustBar', MID, 1.02, -0.98);
  if (k === 'nest') u.doors = copies('NestDoor', 3);
  if (k === 'reverse') { u.gate = new T.Group(); u.gate.position.x = 2; u.gate.rotation.y = -PI / 2; g.add(u.gate); u.leaves = [1, -1].map((s) => { const side = new T.Group(), h = new T.Group(); side.scale.x = s; h.position.x = -1.47; part('RevLeaf', 'extra', h); side.add(h); u.gate.add(side); return h; }); }
  if (k === 'phantom') { u.head = joint('PhaHead', MID, 1.32, -1.10); u.signs = [0, 1].map((i) => { const w = keep(new T.Mesh(square(), beam(i ? 0xa050ff : 0x5fd8ee, 1.6, 0))); w.rotation.z = PI / 4; g.add(w); return w; }); }
  if (k === 'shift') { u.ends = [2, -2].map((x) => { const e = new T.Group(); e.position.x = x; const m = lamps(0xff2a22, 2.4); part('ShiftFrame', 'extra', e, { red: m }); g.add(e); return { cells: m.userData.cells, go: x > 0 ? 1 : 0 }; }); u.mods = copies('Module', 8); }
  if (k === 'countdown') { const w = u.zone = keep(new T.Mesh(square(), beam(0xff2a1a, 1.6, 0))); w.rotation.x = -PI / 2; w.position.set(MID, 0.035, -0.2); w.scale.setScalar(BLAST * 2); g.add(w); }
  return g;
}

// s: what the rules say about it, or nothing while the Architect plans
export function move(g, s, at, t, dt, real) {
  const first = g.userData.st === undefined; if (first) dt = 9; const u = g.userData, k = u.extra, c = u.cells, plan = !s, dead = s && !(s.hp > 0), off = s?.stun > 0, idle = dead || off, st = idle ? 0 : s?.st || 0, warn = st === 1, on = st === 2, rest = st === 3, step = dt < 9 ? dt : 0, blink = real * 9 % 1 < 0.55 ? 1 : 0.35, low = dead ? 0.02 : off ? 0.06 : 0;
  u.box.visible = !dead; u.broken.visible = !!dead; u.age = st === u.st ? (u.age || 0) + step : 0; u.st = st; c[16] = dead ? 0 : off ? 0.1 : warn ? blink * 1.2 : on ? 1.3 : 0.5; for (let i = 17; i < 32; i++) c[i] = low || 0.3; const ease = (to, rate) => (u.go += (to - u.go) * near(rate, dt));
  if (k === 'blackout') { // its own tubes die first; what stays is red
    const cut = on || (warn && chance(real * 14 | 0) < 0.55); c[17] = low || (cut ? 0.02 : rest ? clamp(u.age * 2) * (chance((real * 11 | 0) + 3) < 0.9 ? 1 : 0.2) : 1); c[18] = low || (cut ? 0.02 : 1); c[19] = low || (on ? 1.2 : warn ? blink * 1.3 : 0.25); c[20] = low || (on ? 0.75 + Math.sin(real * 4) * 0.3 : warn ? blink : 0.3); ease(on || dead ? 1 : warn ? 0.12 : 0, on ? 16 : 5); u.breaker.rotation.x = u.go * 2.3;
  }
  if (k === 'gravity') {
    const [m, next, f] = idle ? [0, 0, 0] : gravityAt(t, at), a = next ? (real * 8 % 1 < 0.5 ? next : 0) : m; if (u.mode !== (m || next)) { u.mode = m || next; u.glow.color.set(u.mode < 0 ? 0xa050ff : 0x42f5ff).multiplyScalar(2.2); u.lines.material.color.set(u.mode < 0 ? 0xa860ff : 0x6af4ff).multiplyScalar(1.5); }
    for (let i = 17; i < 23; i++) c[i] = low || (m ? 1.1 : a ? 0.9 : 0.25); c[0] = low || (m ? 1.4 : 0.6); u.spin = (u.spin || 0) + step * (idle ? 0 : m ? 3.4 : next ? 1.8 : 0.5) * (u.mode < 0 ? -1 : 1); u.frames[0].rotation.set(u.spin, u.spin * 0.6, 0); u.frames[1].rotation.set(-u.spin * 0.7, 0, u.spin * 1.3); u.core.rotation.y = u.spin * 1.5; ease(dead ? -0.42 : m * 0.16, 4); u.core.position.y = 1.16 + u.go + (idle ? 0 : Math.sin(real * 2) * 0.03); u.frames.forEach((q) => { q.position.y = dead ? 0.86 : 1.16; });
    u.lines.visible = plan || !!(m || next); if (u.lines.visible) { const d = m || next || 1, s2 = m ? 1 : 0.35; for (let i = 0; i < STREAKS; i++) { const p = (real * (0.25 + chance(i) * 0.3) * (m ? 1.6 : 0.8) + chance(i + 50)) % 1, y = d > 0 ? p : 1 - p, w = Math.min(1, p * 6, (1 - p) * 6) * s2, r = 0.7 + chance(i + 9) * 2.6, an = chance(i + 21) * PI * 2; lay(u.lines, i, MID + Math.cos(an) * r, 0.05 + y * 3, clamp(Math.sin(an) * r - 0.1, -1.6, 1.6), 0.018 * w, (0.18 + chance(i + 4) * 0.35) * w, 0.018 * w); } u.lines.instanceMatrix.needsUpdate = true; }
  }
  if (k === 'mirror') {
    ease(plan || on ? 1 : warn ? clamp(u.age / 0.8) * 0.92 : 0, on ? 14 : 7); u.leaves.forEach((h, i) => { h.rotation.y = PI * soft(clamp(u.go * 1.3 - i * 0.15)); }); for (let i = 0; i < 3; i++) c[17 + i] = low || (warn ? (u.age * 6 > i ? blink * 1.3 : 0.2) : on ? 0.12 : rest ? 0.1 : 0.45);
    g.updateMatrixWorld(); const f = u.pic.uniforms; f.inv.value.copy(g.matrixWorld).invert(); f.t.value = real; f.on.value = dead ? 0.15 : 1;
  }
  if (k === 'leech') {
    const took = plan ? 0.5 : (s?.yaw || 0) / 0.9; ease(on || plan ? 1 : warn ? clamp(u.age / 0.7) * 0.6 : 0, 10); u.claws.forEach((q, i) => { q.position.z = (i ? 1 : -1) * 0.27 * (1 - u.go); q.position.x = warn ? Math.sin(real * 60 + i) * 0.006 : 0; });
    for (let i = 0; i < 4; i++) c[17 + i] = low || (took * 4 > 3 - i ? 1.1 : on && real * 6 % 4 > i && real * 6 % 4 < i + 1 ? 0.6 : 0.08); c[21] = low || (on ? 0.9 + Math.sin(real * 26) * 0.4 : warn ? blink : 0.2);
  }
  if (k === 'silence') {
    ease(on || plan ? 1 : warn ? 0.6 : 0, 7); u.damp.forEach((q, i) => { q.position.z = (u.go - 1) * [0.02, 0.08, 0.14][i] + (on ? Math.sin(real * 5 - i * 0.9) * [0.015, 0.035, 0.05][i] : 0) - (dead ? [0, 0.03, 0.06][i] : 0); }); for (let i = 0; i < 4; i++) c[17 + i] = low || (on ? 0.55 + 0.6 * ((real * 4 + i | 0) % 4 === 0) : warn ? (u.age * 6 > i ? blink : 0.1) : rest ? 0.08 : 0.35);
    u.waves.forEach((w, i) => { const a = (real * 0.45 + i / 4) % 1; w.visible = on || plan; if (!w.visible) return; w.position.set(MID, 1.42, -1.0 + (1 - a) * 2.4); w.scale.setScalar(0.45 + (1 - a) * 1.9); w.material.opacity = Math.min(1, a * 3) * a * 0.6; }); // they shrink into the machine
  }
  if (k === 'rhythm') {
    const [hot, next, n, f] = idle ? [0, 0, 0, 0] : rhythmAt(t, at); for (let i = 0; i < 9; i++) { const h = hot >> i & 1, w = next >> i & 1; c[17 + i] = low || (h ? 0.8 : 0.16); const y = h ? 0.34 * (1 - f / 0.45) + 0.03 : 0.012, z = h ? 0.84 : w ? 0.30 + f * 0.5 : 0; lay(u.hits, i, PF[i / 3 | 0], 0.05 + y / 2, -PF[i % 3], z, z ? y : 0, z); u.hits.setColorAt(i, h ? C.setRGB(0.04, 0.42, 0.55) : C.setRGB(0.75, 0.27, 0.02).multiplyScalar(0.35 + f * 0.65)); }
    u.hits.instanceMatrix.needsUpdate = u.hits.instanceColor.needsUpdate = true; for (let i = 0; i < 4; i++) c[26 + i] = low || (n % 4 === i ? 1.5 - f * 0.7 : 0.12); u.arm.rotation.z = dead ? -0.62 : off ? 0 : Math.cos((n + f) * PI) * 0.36;
  }
  if (k === 'rust') { ease(on || plan ? 1 : warn ? 0.5 : 0, 7); u.bar.rotation.x = 1.25 * (1 - u.go) + (on ? Math.sin(u.age * 3.6) * 0.32 : 0); for (let i = 0; i < 3; i++) c[17 + i] = low || (warn ? (u.age * 5 > i ? blink * 1.3 : 0.1) : on ? 1.1 : rest ? 0.08 : 0.5); c[20] = low || (on ? 1.2 : warn ? blink * 0.8 : 0.12); }
  if (k === 'nest') { const left = plan ? 3 : 3 - (s.yaw || 0); ease(on || plan ? 1 : 0, on ? 9 : 5); DOORS.forEach((x, i) => { const y = -1.08 * (plan ? [1, 0, 0.45][i] : soft(clamp(u.go * 1.4 - i * 0.2))) + (warn ? Math.abs(Math.sin(real * 45 + i * 2)) * 0.03 : 0); for (const m of u.doors) m.setMatrixAt(i, M4.makeTranslation(x, y, 0)); c[17 + i] = low || (i < left ? (warn ? blink * 1.3 : on ? 1.2 : 0.6) : 0.03); c[20 + i] = low || (left > 0 || on ? (Math.sin(real * 0.9 + i * 2.1) > 0.94 ? 0.05 : warn || on ? 1.3 : 0.7) : 0.02); }); for (const m of u.doors) m.instanceMatrix.needsUpdate = true; }
  if (k === 'reverse') { const was = u.go; u.go = plan ? 0.3 : clamp(u.go + step * (on ? 4 : -2.6)); u.hit = on && was < 1 && u.go >= 1; const a = -1.32 * (1 - soft(u.go)) - (warn ? Math.sin(real * 50) * 0.02 : 0); u.leaves.forEach((h) => { h.rotation.y = a; }); c[18] = low || (on ? 0.12 : 0.6 + 0.4 * (real * 2 % 1 < 0.5)); c[19] = low || (on ? 1.2 : warn ? blink * 1.3 : 0.5); }
  if (k === 'phantom') { ease(on || plan ? 1 : warn ? 0.5 : 0, 5); u.head.rotation.y += ((dead ? 0.3 : idle ? 0 : Math.sin(real * (warn ? 7 : on ? 0.9 : 0.4)) * (on ? 0.9 : 0.5)) - u.head.rotation.y) * near(6, dt); u.head.rotation.x += ((dead ? 0.5 : 0) - u.head.rotation.x) * near(6, dt); for (let i = 0; i < 3; i++) { c[17 + i] = low || (warn || on ? 0.9 : 0.25); c[20 + i] = low || (on ? (chance((real * 13 | 0) + i * 5) < 0.2 ? 0.1 : 1.2) : warn ? (u.age * 5 > i ? 1.2 : 0.1) : rest ? 0.05 : 0.3); } c[23] = low || (on ? 1 : 0.25); u.signs.forEach((w, i) => { w.visible = on || plan; if (!w.visible) return; const cut = chance((real * 11 | 0) + i * 7); w.position.set(MID + (i ? 0.05 : -0.05) * (cut < 0.3 ? 2.4 : 1), 2.35, -0.75); w.scale.set(0.5, 0.5, 1); w.material.opacity = cut < 0.12 ? 0 : 0.65; }); }
  if (k === 'shift') { // the same speeds as in the rules
    const now = idle ? -1 : plan ? (real % 6 < 3 ? 0 : 1) : (s.st || 0) >> 1, soon = !plan && !idle && s.st % 2 === 1; let moved = first; u.rise = -1; u.ends.forEach((e, n) => { const was = e.go; e.go = first ? (dead ? 0 : now === n ? 1 : 0) : clamp(e.go + step * (now === n ? 1.7 : -1.5)); if (was !== e.go) { moved = true; u.rise = n; } for (let i = 0; i < 32; i++) e.cells[i] = low || (now === n ? 1.1 : soon ? blink * 1.4 : 0.1); });
    if (moved || soon || u.shook) { u.shook = soon; u.ends.forEach((e, n) => MOD.forEach((z, i) => { const y = -2.96 * (1 - soft(clamp(e.go * 1.36 - (n ? 3 - i : i) * 0.12))) - (soon && now === n ? Math.abs(Math.sin(real * 40 + i * 2)) * 0.02 : 0); M4.makeRotationY(PI / 2).setPosition(n ? -2 : 2, y, z); for (const m of u.mods) m.setMatrixAt(n * 4 + i, M4); })); for (const m of u.mods) m.instanceMatrix.needsUpdate = true; }
    c[18] = low || (now === 0 ? 1.2 : soon ? blink : 0.05); c[19] = low || (now === 1 ? 1.2 : soon ? blink : 0.05); c[21] = low || (soon ? blink * 1.2 : 0.7);
  }
  if (k === 'countdown') {
    u.board.scale.x = u.flip ? -1 : 1; u.board.position.x = u.flip ? 2.24 : 0; const v = Math.max(0, plan ? 5 : warn ? s.yaw || 0 : on ? 0 : 5), a = Math.min(9, v | 0), b = Math.floor(v % 1 * 10), show = u.flip ? [b, a] : [a, b], lit = low || (warn ? (v < 2 && real * 8 % 1 < 0.3 ? 0.25 : 1.3) : on ? 1.4 : 0.35);
    for (let d = 0; d < 2; d++) for (let i = 0; i < 7; i++) { const mask = rest ? 64 : DIGITS[show[d]]; c[17 + d * 7 + i] = dead ? 0.015 : mask >> (u.flip ? SWAP[i] : i) & 1 ? lit : 0.03; }
    u.zone.visible = plan || warn; u.zone.material.opacity = plan ? 0.35 : 0.3 + 0.6 * (real * (v < 2 ? 8 : 3) % 1 < 0.5);
  }
}
