// The final escape door as everyone sees it. The rules say how far it is (sim.exit); the parts and the lights follow. The shapes come from art/doors/escape.py.
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { files, coat } from './suit.mjs';
const SLIDE = 1.70, PULL = 1.78, GRIP = 0.42, DROP = 1.42, SIDES = [['L', -1], ['R', 1]]; // the same numbers as in Blender
const C = (h, k) => new T.Color(h).multiplyScalar(k), RED = C(0xff2a22, 2.1), GREEN = C(0x35ff8c, 1.7), CYAN = C(0x42f5ff, 1.9), AMBER = C(0xffa51e, 2.1), WHITE = C(0xfff1d8, 0.95), LIGHT = C(0xe9f6ff, 1.7), OFF = C(0x1a2226, 1);
const soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const paint = (hues) => { // lights whose colours change one by one: every piece knows its number
  const m = new T.MeshBasicMaterial(); m.name = 'escape lights'; m.customProgramCacheKey = () => 'escape lights'; m.onBeforeCompile = (sh) => { sh.uniforms.hues = { value: hues }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; uniform vec3 hues[32]; varying vec3 vHue;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHue = hues[int(rm.x * 32.)];'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHue;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vHue;'); }; return m;
};
// The bones keep the axes of Blender: x across, y outwards, z up.
export function make() {
  const g = clone(files.escape.scene), u = g.userData = { hues: Array.from({ length: 32 }, () => OFF.clone()), bars: [0, 0, 0], bones: {} }, light = paint(u.hues);
  g.traverse((o) => { if (o.isBone) u.bones[o.name] = { o, p: o.position.clone(), q: o.quaternion.clone() }; if (!o.isMesh) return; const lit = o.userData.kind === 'Cyan'; o.material = lit ? light : coat(); o.castShadow = o.receiveShadow = !lit; o.boundingSphere = new T.Sphere(new T.Vector3(0, 2.2, -3.6), 8); }); return g;
}
export function pose(g, sim, t, dt) {
  const u = g.userData, { hues: H, bones: B } = u, e = sim?.exit, way = e?.way || 0, on = !!e?.on, sealed = sim?.sealed || [], power = sealed.length === 3 && sealed.every(Boolean) || on, put = (i, c, k = 1) => H[i].lerp(paintOf.copy(c).multiplyScalar(k), Math.min(1, dt * 12)), beat = 0.5 + 0.5 * Math.sin(t * 7), slow = 0.55 + 0.45 * Math.sin(t * 2.4);
  const go = (n, x, up = 0) => { const b = B[n]; b.o.position.set(b.p.x + x, b.p.y, b.p.z + up); };
  for (let i = 0; i < 3; i++) { // the highest bar goes first
    const free = (e?.n || 0) > 2 - i; u.bars[i] = free ? Math.min(1, u.bars[i] + dt / 1.15) : 0; if (way > 1.2) u.bars[i] = 1; const k = u.bars[i], out = soft((k - 0.28) / 0.72); for (const [q, s] of SIDES) go(`Bar${q}${i}`, s * PULL * out);
    B[`Key${i}`].o.quaternion.copy(B[`Key${i}`].q).multiply(turn.setFromAxisAngle(front, Math.PI / 2 * soft(k / 0.26))); put(i, free ? GREEN : on ? AMBER : RED, free ? 1 : on ? 0.5 + beat * 0.5 : 0.85); put(4 + i, sealed[i] || on ? GREEN : RED, sealed[i] || on ? 0.5 : 0.7);
    for (const [q, s] of SIDES) go(`Panel${q}${i}`, s * SLIDE * soft((way - 1.3 - (2 - i) * 0.13) / 1.35));
  }
  const grip = soft((way - 0.95) / 0.4), shut = soft((way - 2.35) / 1.05); for (const [q, s] of SIDES) for (let i = 0; i < 2; i++) go(`Magnet${q}${i}`, s * GRIP * grip); go('ShutUp', 0, DROP * shut); go('ShutLow', 0, -DROP * shut);
  const open = !!sim?.open, all = (e?.n || 0) > 2; put(3, open ? GREEN : all ? AMBER : on ? CYAN : power ? AMBER : RED, all && !open ? 0.3 + beat : on && !all || power && !on ? slow : 0.9); put(13, open ? GREEN : WHITE, open ? 0.42 : power ? 1 : 0.55); put(14, grip > 0.5 ? OFF : RED, 0.9); put(15, AMBER, all ? 0.4 + beat : 0.4); put(23, all && !open ? AMBER : open ? GREEN : power ? AMBER : RED, all && !open ? 0.2 + 1.2 * beat : power && !open ? slow : 0.6);
  for (let i = 0; i < 4; i++) put(8 + i, on ? CYAN : OFF, on ? 0.65 + 0.5 * Math.max(0, Math.sin(t * 6 - i * 1.3)) : 1); put(12, open ? GREEN : on ? CYAN : power ? AMBER : OFF, power && !on ? 0.35 + beat * 0.9 : 0.9);
  for (let i = 0; i < 6; i++) put(16 + i, way > 2.2 + i * 0.16 ? LIGHT : OFF, way > 2.2 + i * 0.16 ? 0.6 + 0.25 * Math.max(0, Math.sin(t * 5 - i * 0.9)) : 1); put(22, way > 3 ? GREEN : OFF, 0.62);
}
const paintOf = new T.Color(), turn = new T.Quaternion(), front = new T.Vector3(0, 1, 0);
