// The Runner's suit and everything made with it: the whole body as the others see it, the arms in first person, the Lance, the wrist screen and the Redline.
// The shapes and movements come out of Blender (art/make.py, then art/pack.mjs). Everything here has flat sides and hard edges.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { TEN, fileOf } from './enemy.mjs';
import { later } from './models.mjs';
import { WEAPONS, LANCE, SWITCHBACK, BREACH, THREAD, SPLITTER, ANCHOR, moveOf, RED, redAt, HIGH } from './rules.mjs';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k), near = (rate, dt) => 1 - Math.exp(-rate * dt); export const files = {};

// ---------- materials ----------
let wear = null, skin = null, sleeve = null;
// Colour and shade are stored in the points. The picture adds scratches, dirt and shine, the same way as in Blender.
const surface = () => {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.name = 'suit'; m.onBeforeCompile = (sh) => {
    sh.uniforms.wear = { value: wear }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; varying vec2 vRm, vWear;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRm = rm; vWear = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D wear; varying vec2 vRm, vWear;').replace('#include <color_fragment>', '#include <color_fragment>\nvec3 w_ = texture2D(wear, vWear).rgb; vec3 c_ = diffuseColor.rgb; float l_ = dot(c_, vec3(.3333)); vec3 m_ = mix(min(c_ * 2.6 + .02, vec3(1.)), c_ * .35, step(.1, l_)); diffuseColor.rgb = mix(c_, m_, w_.r * .55) * mix(1., .68, w_.g);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vRm.x + (w_.b - .5) * .22 + w_.g * .1, .08, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRm.y;');
  }; return m;
};
// Lights that can be dimmed one by one: every piece knows its number.
export const lamps = (color, strong, cells = new Float32Array(32).fill(1)) => { const m = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(strong) }); m.name = 'suit lamps'; m.userData.cells = cells; m.onBeforeCompile = (sh) => { sh.uniforms.cells = { value: cells }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; uniform float cells[32]; varying float vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOn = cells[int(rm.x * 32.)];'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOn;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vOn;'); }; return m; };
// Crystal: every facet has its own colour in the points, shines by itself and can be dimmed like the lamps.
export const gem = (cells) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.1 }); m.name = 'suit crystal'; m.onBeforeCompile = (sh) => { sh.uniforms.cells = { value: cells }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; uniform float cells[32]; varying float vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOn = cells[int(rm.x * 32.)];'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOn;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (.1 + pow(dot(diffuseColor.rgb, vec3(.3333)), 2.) * .95) * vOn;'); }; return m; };
function dress(root, { cyan, red, screen, crystal, cloth = skin } = {}) { root.traverse((o) => { if (!o.isMesh) return; const k = o.userData.kind; o.material = k === 'Cyan' ? cyan : k === 'Red' ? red : k === 'Screen' ? screen : k === 'Crystal' ? crystal : cloth; o.castShadow = k === 'Surface'; o.receiveShadow = k === 'Surface'; o.frustumCulled = false; }); return root; }
export const coat = () => skin;
export const plate = (tint, gloss = 1) => { const m = surface(); m.color.set(tint); m.roughness = gloss; return m; }; // the same material in another shade, for the building
const FOE = TEN;
const SOON = new Set(['redline', 'wall', 'trick', 'control', 'extra', 'gear', 'ticker', 'effigy', 'warden', 'stalker', 'suture', 'turnkey', 'veil']); // not in the menu, so these come while it is open
export async function load(v = '', tell = () => {}, soon = false) {
  const get = async (name) => { for (let i = 0; ; i++) try { const r = await fetch(`/maze/art/${name}?v=${v}`); if (!r.ok) throw new Error(`${name} did not load`); return r; } catch (e) { if (i > 1) throw Object.assign(e, { art: true }); await new Promise((r) => setTimeout(r, 700)); } }, L = new GLTFLoader(); let n = 0;
  await Promise.all([['runner', 'runner_r01'], ['arms', 'runner_first_person'], ['lance', 'weapon_lance'], ['redline', 'trap_redline'], ['floor', 'trap_floor'], ['wall', 'trap_wall'], ['trick', 'trap_trick'], ['control', 'trap_control'], ['extra', 'trap_extra'], ['ability', 'ability_set'], ['escape', 'escape_door'], ['station', 'station'], ...['switchback', 'breach', 'thread', 'splitter', 'anchor'].map((k) => [k, 'weapon_' + k]), ['gear', 'enemy_gear'], ...FOE.map((k) => [k, fileOf(k)])].filter(([k]) => SOON.has(k) === soon).map(async ([k, f]) => {
    const g = await L.parseAsync(await (await get(f + '.glb')).arrayBuffer(), ''); g.scene.updateMatrixWorld(true); files[k] = g; tell(++n / (19 + FOE.length - SOON.size)); g.scene.traverse((o) => {
      if (!o.isMesh) return; o.userData.kind = o.material.name.replace('DE_out_', ''); const q = o.geometry, a = q.attributes, box = q.userData.box; if (box) { const P = a.position, p = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { p[i * 3] = box[0] + P.getX(i) * box[3] / 65535; p[i * 3 + 1] = box[1] + P.getY(i) * box[3] / 65535; p[i * 3 + 2] = box[2] + P.getZ(i) * box[3] / 65535; } q.setAttribute('position', new T.BufferAttribute(p, 3)); q.boundingBox = q.boundingSphere = null; } const [u0, v0, su, sv] = o.userData.uv || q.userData.uv, uv = new Float32Array(a.uv.count * 2); for (let i = 0; i < a.uv.count; i++) { uv[i * 2] = u0 + a.uv.getX(i) * su; uv[i * 2 + 1] = v0 + a.uv.getY(i) * sv; } q.setAttribute('uv', new T.BufferAttribute(uv, 2)); q.setAttribute('rm', a.uv1); q.deleteAttribute('uv1'); });
  }).concat(soon ? [] : (async () => { const pic = async (n) => createImageBitmap(await (await get(n)).blob(), { colorSpaceConversion: 'none' }), im = await pic('wear.half.webp'); wear = new T.Texture(im); wear.wrapS = wear.wrapT = T.RepeatWrapping; wear.anisotropy = 4; wear.generateMipmaps = true; wear.minFilter = T.LinearMipmapLinearFilter; wear.needsUpdate = true; later(wear, 'wear.webp', pic); tell(++n / (19 + FOE.length - SOON.size)); })())); if (soon) return; skin = surface(); skin.color.setScalar(0.86); sleeve = surface(); sleeve.color.setScalar(0.5); // the arms are lit by their own, stronger lights
  for (const c of files.runner.animations) if (c.name.startsWith('Hand_')) { const m = POSES[c.name.slice(5)] = {}; for (const t of c.tracks) { const [b, what] = t.name.split('.'); if (what === 'quaternion' && FINGER.test(b)) m[b] = new T.Quaternion().fromArray(t.values).normalize(); } }
  for (const c of files.runner.animations) CLIPS[c.name] = c;
}
const POSES = {}, CLIPS = {}, FINGER = /^(thumb|index|middle|ring|little)\d_[LR]$/, LEGS = /^(root|pelvis|thigh|shin|foot|toe)/;

// ---------- the wrist screen ----------
// What the Oracle can say: the words for the ear and the note line, the words on the screen, and the colour.
export const CALLS = [['Go left', 'LEFT', '#5df2ff'], ['Go right', 'RIGHT', '#5df2ff'], ['Straight on', 'FORWARD', '#5df2ff'], ['Turn back', 'BACK', '#5df2ff'], ['Stop!', 'STOP', '#ff3a30'], ['Danger!', 'DANGER', '#ff3a30'], ['Trap ahead', 'TRAP', '#ff7a1a'], ['Enemy near', 'ENEMY', '#ff3a30'], ['Clear', 'SAFE', '#4dff8a'], ['Signal lost', 'NO SIGNAL', '#b07aff'], ['The exit is open', 'EXIT OPEN', '#4dff8a'], ['Signal jammed', 'JAMMED', '#b07aff']];
export const LOST = 9, OPEN = 10, JAMMED = 11;
const W = 256, H = 284, poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
// Every sign is drawn from straight pieces, around the middle of the screen.
export function glyph(g, i, t = 0) {
  const chev = (x) => poly(g, x + 26, -62, x + 58, -62, x + 4, 0, x + 58, 62, x + 26, 62, x - 28, 0), turn = (a, f) => { g.save(); g.rotate(a); f(); g.restore(); };
  if (i < 3) { const s = Math.sin(t * 6) * 4; turn([0, PI, PI / 2][i], () => { chev(-44 - s); chev(12 - s); }); }
  if (i === 3) { poly(g, -58, -22, -18, -66, -18, -38, 58, -38, 58, 50, -20, 50, -20, 22, 28, 22, 28, -8, -18, -8, -18, 22); }
  if (i === 4) for (const x of [-44, 12]) g.fillRect(x, -58, 32, 116);
  if (i === 5) { poly(g, 0, -70, 74, 58, -74, 58); g.fillStyle = '#0a0d10'; poly(g, -9, -26, 9, -26, 6, 18, -6, 18); g.fillRect(-8, 28, 16, 16); }
  if (i === 6) for (const a of [PI / 4, -PI / 4]) turn(a, () => g.fillRect(-74, -14, 148, 28));
  if (i === 7) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.save(); g.scale(a, b); g.fillRect(28, 50, 38, 14); g.fillRect(52, 24, 14, 40); g.restore(); } poly(g, 0, -28, 26, 0, 0, 28, -26, 0); }
  if (i === 8) { g.fillRect(-58, -44, 116, 88); g.fillStyle = '#0a0d10'; poly(g, -34, 0, -20, -14, -7, 0, 22, -28, 36, -14, -7, 27); }
  if (i === 9 || i === 11) for (let y = -62; y < 62; y += 15) { const w = 40 + ((y * 7 + (t * 12 | 0) * 37) % 90 + 90) % 90; g.fillRect(-w / 2 + ((y * 3 + (t * 12 | 0) * 19) % 40), y, w, 9); }
  if (i === 10) { g.fillRect(-46, -8, 92, 68); g.fillRect(-46, -66, 16, 44); g.fillRect(-46, -66, 74, 16); g.fillRect(12, -66, 16, 30); g.fillStyle = '#0a0d10'; g.fillRect(-7, 12, 14, 28); }
}
export class Screen {
  constructor() { const c = document.createElement('canvas'); c.width = W; c.height = H; this.g = c.getContext('2d'); this.old = document.createElement('canvas'); this.old.width = W; this.old.height = H; this.map = new T.CanvasTexture(c); this.map.colorSpace = T.SRGBColorSpace; this.map.flipY = false; this.map.anisotropy = 8; this.mat = new T.MeshBasicMaterial({ map: this.map, color: new T.Color(1.5, 1.5, 1.5) }); this.clear(); }
  clear() { this.now = -1; this.age = 9; this.life = 0; this.lead = null; this.hp = 100; this.lost = 0; this.next = 0; this.t = 0; }
  show(i, life = 5) { this.old.getContext('2d').drawImage(this.map.image, 0, 0); this.now = i; this.age = 0; this.life = life; this.next = 0; }
  // lead: which way the Oracle's marker is, as an angle from straight ahead
  update(dt, { hp = 100, lead = null, far = 0, lost = 0, ready = null } = {}) {
    if (ready) this.ready = ready;
    this.t += dt; this.age += dt; if (lost !== this.lost) { this.lost = lost; this.show(lost === 2 ? JAMMED : lost ? LOST : -1, lost ? 1e9 : 0); } if (this.now >= 0 && this.now !== LOST && this.now !== JAMMED && (this.life -= dt) <= 0) this.show(-1); Object.assign(this, { hp, lead, far }); if ((this.next -= dt) > 0) return; this.next = this.age < 0.4 ? 0 : 0.09; this.draw();
  }
  draw() {
    const g = this.g, t = this.t, i = this.now, c = i >= 0 ? CALLS[i][2] : '#5df2ff'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#04090c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(93,242,255,.07)'; for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 2);
    g.fillStyle = c; for (const [x, y] of [[10, 10], [W - 34, 10], [10, H - 14], [W - 34, H - 14]]) g.fillRect(x, y, 24, 4); for (const [x, y] of [[10, 10], [W - 14, 10], [10, H - 34], [W - 14, H - 34]]) g.fillRect(x, y, 4, 24);
    g.font = '800 34px Archivo, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(W / 2, 112);
    if (i >= 0) { if (i === 5 || i === 7) g.globalAlpha = t * 5 % 1 < 0.6 ? 1 : 0.45; glyph(g, i, t); }
    else if (this.lead !== null) { g.rotate(this.lead); g.fillStyle = '#5df2ff'; poly(g, 0, -72, 52, -4, 52, 34, 0, -28, -52, 34, -52, -4); g.globalAlpha = 0.5; poly(g, 0, -10, 52, 58, 52, 78, 0, 20, -52, 78, -52, 58); }
    else for (let k = 0; k < 4; k++) { g.globalAlpha = 0.25 + 0.5 * (((t * 2 | 0) + k) % 4 === 0); g.save(); g.rotate(k * PI / 2); g.fillRect(-26, -58, 52, 12); g.restore(); } g.restore();
    if (this.ready) for (let k = 0; k < 3; k++) { const v = this.ready[k] || 0; g.fillStyle = 'rgba(93,242,255,.16)'; g.fillRect(52 + k * 53, 14, 46, 9); g.fillStyle = v >= 1 ? '#5df2ff' : '#ff8a2a'; g.fillRect(52 + k * 53, 14, 46 * Math.min(1, v), 9); } // the three abilities
    g.fillStyle = c; g.fillText(i >= 0 ? CALLS[i][1] : this.lead !== null ? `${Math.round(this.far)} M` : 'ORACLE', W / 2, 216); for (let k = 0; k < 10; k++) { g.fillStyle = k < this.hp / 10 ? (this.hp < 35 ? '#ff3a30' : c) : 'rgba(255,255,255,.14)'; g.fillRect(28 + k * 20.4, 244, 16, 12); }
    if (i === JAMMED) for (let k = 0; k < 7; k++) { // strips of the picture slip sideways and lose their colour
      const y = Math.random() * H | 0, h = 5 + Math.random() * 26 | 0, o = (Math.random() - 0.5) * 90; g.drawImage(this.map.image, 0, y, W, h, o, y, W, h); if (k < 4) { g.globalAlpha = 0.35 + Math.random() * 0.5; g.fillStyle = k % 2 ? '#a050ff' : '#e6d4ff'; g.fillRect(Math.random() * W, y, 20 + Math.random() * 110, 3 + Math.random() * 7); g.globalAlpha = 1; }
    }
    // the old picture leaves in blocks
    if (this.age < 0.34) { const n = 7, a = this.age / 0.34; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = ((x * 5 + y * 11 + (x * y) % 3 * 7) % 17) / 17; if (o < a) { if (o > a - 0.16) { g.fillStyle = c; g.globalAlpha = 0.65; g.fillRect(x * W / n, y * H / n, W / n - 3, H / n - 3); g.globalAlpha = 1; } continue; } const w = W / n, h = H / n; g.drawImage(this.old, x * w, y * h, w, h, x * w, y * h, w, h); } } this.map.needsUpdate = true;
  }
}

// ---------- the whole body ----------
const split = new Map(), part = (name, up) => { const k = name + up; if (!split.has(k)) { const c = CLIPS[name]; split.set(k, new T.AnimationClip(k, c.duration, c.tracks.filter((t) => LEGS.test(t.name) !== up))); } return split.get(k); };
const PACE = { Walk_Forward: 1.75, Walk_Backward: 1.45, Walk_Left: 1.4, Walk_Right: 1.4, Run_Forward: 5.1, Sprint: 7.7 }, STAND = ['Idle_Breathing', 'Idle_Alert', 'Idle_LowHealth', 'Jump_Air', 'Menu_Stand'];
class Body {
  constructor(g) {
    this.g = g; this.cyan = lamps(0x42f5ff, 2.2); this.screen = new Screen(); this.rig = dress(clone(files.runner.scene), { cyan: this.cyan, screen: this.screen.mat }); g.add(this.rig); this.b = {}; this.rig.traverse((o) => { if (o.isBone) this.b[o.name] = o; }); this.mix = new T.AnimationMixer(this.rig); this.w = new Map(); this.stride = 0; this.v = [0, 0]; this.hold = 0; this.shot = null; this.lift = [0, 0]; this.turn = 0;
  }
  act(name, up) { const k = name + up; if (!this.w.has(k)) { const a = this.mix.clipAction(part(name, up)); a.play(); a.weight = 0; this.w.set(k, { a, w: 0, name, up }); } return this.w.get(k); }
  // One movement on top of the others: arms and back only, or everything.
  play(name, { full = false, rate = 1, keep = false } = {}) { this.shot = { name, full, rate, keep, t: 0, len: CLIPS[name].duration }; }
  update(p, dt, menu = false) {
    const s = this, x = s.g.position.x / (menu ? 1 : 1), z = s.g.position.z; if (menu) s.v = [0, 0]; else { const dx = x - (s.x ?? x), dz = z - (s.z ?? z), sin = Math.sin(p.yaw), cos = Math.cos(p.yaw); if (dt > 0 && Math.hypot(dx, dz) < 2) { const f = (-dx * sin - dz * cos) / dt, r = (dx * cos - dz * sin) / dt, k = near(14, dt); s.v[0] += (f - s.v[0]) * k; s.v[1] += (r - s.v[1]) * k; } s.x = x; s.z = z; }
    const [f, r] = s.v, v = Math.hypot(f, r), air = !menu && p.y > 0.08 && !(p.vy === 0), want = {}, add = (k, w) => { want[k] = (want[k] || 0) + w; }, go = clamp((v - 0.25) / 0.9, 0, 1);
    if (menu) add('Menu_Stand', 1); else if (air) add('Jump_Air', 1); else { add(p.hp < 30 ? 'Idle_LowHealth' : p.aim > 0.3 || p.w === LANCE && p.focus > 0 ? 'Idle_Alert' : 'Idle_Breathing', 1 - go); if (go) { const fw = Math.max(0, f) / (Math.abs(f) + Math.abs(r) || 1), bw = Math.max(0, -f) / (Math.abs(f) + Math.abs(r) || 1), side = 1 - fw - bw, fast = clamp((v - 3) / 1.6, 0, 1), top = clamp((v - 6) / 1.2, 0, 1); add('Walk_Forward', go * fw * (1 - fast)); add('Run_Forward', go * fw * fast * (1 - top)); add('Sprint', go * fw * fast * top); add('Walk_Backward', go * bw); add(r < 0 ? 'Walk_Left' : 'Walk_Right', go * side); } }
    let pace = 0, sum = 0; for (const k in want) if (PACE[k]) { pace += want[k] * PACE[k] * CLIPS[k].duration; sum += want[k]; } if (sum) s.stride = (s.stride + v * dt / (pace / sum)) % 1;
    const relic = WEAPONS[p.w].relic, armed = menu || p.blade > 0 ? 0 : relic ? 1 : p.w === LANCE ? (p.focus > 0 || p.lb > 0 || s.fired > 0 ? 1 : 0) : 0.92; s.fired = Math.max(0, (s.fired || 0) - dt); s.hold += (armed - s.hold) * near(12, dt); const grip = relic ? HOLDS[p.w](p) : p.w === LANCE ? 'Aim_Lance' : 'Aim_Rifle'; s.moves(p);
    let on = 0, all = 0; const q = s.shot; if (q) { q.t += dt * q.rate; const left = q.len - q.t; on = q.keep ? Math.min(1, q.t * 9) : clamp(Math.min(q.t * (q.sharp ? 40 : 14), left * 8), 0, 1); if (left <= 0 && !q.keep) s.shot = null; all = q.full ? on : 0; }
    const goal = new Map(); for (const k in want) { goal.set(k + false, [k, false, want[k] * (1 - all)]); goal.set(k + true, [k, true, want[k] * (1 - s.hold) * (1 - on)]); } const more = (k, up, w) => { if (w > 0.001) { const o = goal.get(k + up); goal.set(k + up, [k, up, (o?.[2] || 0) + w]); } }; more(grip, true, s.hold * (1 - on)); if (q) { more(q.name, true, on); if (q.full) more(q.name, false, on); }
    for (const [k, [name, up]] of goal) if (!s.w.has(k)) s.act(name, up); for (const [k, o] of s.w) { const to = goal.get(k)?.[2] || 0, sharp = q?.name === o.name; o.w += (to - o.w) * (sharp ? 1 : near(12, dt)); if (o.w < 0.002 && !to) o.w = 0; o.a.enabled = o.w > 0; o.a.weight = o.w; if (PACE[o.name]) o.a.time = s.stride * o.a.getClip().duration; else if (sharp) o.a.time = clamp(q.t, 0, q.len - 0.001); else if (o.name === 'Bow_Draw') o.a.time = clamp(p.draw, 0, 0.999) * o.a.getClip().duration; else if (STAND.includes(o.name)) o.a.time = (o.a.time + dt) % o.a.getClip().duration; }
    s.mix.update(0); const pitch = menu ? 0 : clamp(p.pitch || 0, -1, 1); if (pitch) { s.b.spine2.rotateX(-pitch * 0.25); s.b.chest.rotateX(-pitch * 0.3 * (0.4 + s.hold * 0.6)); s.b.neck.rotateX(-pitch * 0.25); } if (s.look) { s.b.neck.rotateY(s.look[0] * 0.4); s.b.head.rotateY(s.look[0] * 0.6); s.b.head.rotateX(s.look[1]); }
    this.power(p, dt); if (!s.gun === (p.w !== LANCE) || s.gunK !== p.w) s.arm(p.w); if (s.gun) { s.gun.visible = !menu && !(p.blade > 0) && !(p.w === SWITCHBACK && p.away); if (relic) { s.gun.userData.act(p, dt); if (p.w === THREAD) s.gun.userData.string(p.draw > 0 ? s.nock() : null); } } if (s.lance) s.lance.visible = p.w === LANCE;
  }
  // The movement that belongs to what the weapon is doing. It follows the clock of the attack, so the blade is where the damage is.
  moves(p) {
    const n = !WEAPONS[p.w].relic ? '' : p.act ? { [SWITCHBACK]: ['Throw_1', 'Throw_1'], [BREACH]: ['Fist_Punch', 'Fist_Slam'], [THREAD]: ['Bow_Release', 'Bow_Release'], [SPLITTER]: [`Blade_${(p.n || 0) + 1}`, 'Blade_Divide'], [ANCHOR]: ['Hook_Fire', 'Hook_Fire'] }[p.w][p.act - 1] : p.parry > 0 && p.w === SPLITTER ? 'Blade_Parry' : '', q = this.shot;
    if (!n) return; if (q?.name !== n || (p.act && p.at < q.at - 0.1)) { this.play(n, { full: n === 'Fist_Slam', rate: p.act ? CLIPS[n].duration / moveOf(p.w, p.act, p.n || 0).len : 1 }); this.shot.sharp = true; } if (p.act) { this.shot.at = p.at; this.shot.t = Math.max(this.shot.t, p.at * this.shot.rate - 0.02); }
  }
  nock() { const o = this.b.weapon_R; o.updateWorldMatrix(true, false); return this.gun.worldToLocal(V().setFromMatrixPosition(o.matrixWorld)); } // the drawing hand, seen from the bow
  power(p, dt) { const c = this.cyan.userData.cells, load = p.lb > 0 ? 1 : (p.focus || 0) / 0.65, ammo = p.ammo && p.w === LANCE ? p.ammo[LANCE][0] / WEAPONS[LANCE].mag : 1; for (let i = 0; i < 3; i++) c[4 + i] = p.hot > 0 ? 0.15 : ammo > i / 3 ? 1 + load * 1.2 : 0.18; for (let i = 0; i < 3; i++) { const v = this.news?.ready?.[i] ?? 1; c[8 + i] = v >= 1 ? 1.15 : 0.1 + v * 0.3; } c[12] = c[13] = p.hot > 0 ? 0.2 : 0.8 + load * 2.4 + (this.fired > 0 ? this.fired * 3 : 0) + (p.drive > 0 ? 1.6 : 0); this.screen.update(dt, { hp: p.hp, ...this.news }); }
  arm(k) { this.gunK = k; if (this.gun) this.gun.removeFromParent(); this.gun = null; if (k !== LANCE && this.gunOf) { this.gun = this.gunOf(k); if (WEAPONS[k].relic) { this.gun.quaternion.setFromEuler(new T.Euler(0, PI, 0)).multiply(new T.Quaternion().setFromEuler(k === SPLITTER ? new T.Euler(-LEAN, 0, 0) : k === SWITCHBACK || k === BREACH ? new T.Euler(0, 0, -PI / 2) : new T.Euler())); this.gun.position.set(0, 0, 0); this.b[k === THREAD ? 'weapon_L' : 'weapon_R'].add(this.gun); } else { this.gun.rotation.set(0, PI, 0); this.gun.position.set(0, 0.03, -0.05); this.b.weapon_R.add(this.gun); } } if (!this.lance) { this.lance = glove(this.b, this.cyan); this.rig.add(this.lance); } }
  palm() { const o = this.b.emitter_R; o.updateWorldMatrix(true, false); return V().setFromMatrixPosition(o.matrixWorld); }
}
const LEAN = 50 * PI / 180, HOLDS = { [SWITCHBACK]: (p) => (p.away ? 'Hold_Wait' : 'Hold_Switchback'), [BREACH]: () => 'Hold_Fist', [THREAD]: (p) => (p.draw > 0 ? 'Bow_Draw' : 'Hold_Bow'), [SPLITTER]: () => 'Hold_Blade', [ANCHOR]: () => 'Hook_Aim' };
// The Lance is worn over the hand: its shapes follow the same bones.
function glove(bones, cyan, cloth) { const g = new T.Group(); files.lance.scene.traverse((o) => { if (!o.isSkinnedMesh) return; const m = new T.SkinnedMesh(o.geometry, null); m.userData.kind = o.userData.kind; m.bind(new T.Skeleton(o.skeleton.bones.map((b) => bones[b.name]), o.skeleton.boneInverses), new T.Matrix4()); g.add(m); }); return dress(g, { cyan, cloth }); }
export function runner(gunOf) { const g = new T.Group(), b = g.userData.body = new Body(g); b.gunOf = gunOf; b.arm(LANCE); return g; }
export const walk = (g, p, dt, menu) => g.userData.body.update(p, dt, menu);
export const idle = () => ({ yaw: 0, pitch: 0, y: 0, hp: 100, w: LANCE, focus: 0, lb: 0, hot: 0, aim: 0, blade: 0 });

// ---------- the arms in first person ----------
const X_ = V(), Y_ = V(), Z_ = V(), M_ = new T.Matrix4(), basis = (x, y, out = new T.Quaternion()) => { Y_.copy(y).normalize(); X_.copy(x).addScaledVector(Y_, -x.dot(Y_)).normalize(); Z_.crossVectors(X_, Y_); return out.setFromRotationMatrix(M_.makeBasis(X_, Y_, Z_)); };
// A hand is told where its wrist is, where the fingers point, and which way the palm looks.
export const hand = (side, wrist, fingers, palm, pose, pole) => ({ w: wrist.clone(), q: basis(palm.clone().multiplyScalar(side), fingers), pose, pole: pole || V(side * 0.75, -0.75, 0.35) }); // side: 1 right, -1 left
const SIZE = 0.8, PALM = 0.03 * SIZE, GRIP = 0.082 * SIZE; // from the wrist to the middle of a closed hand
export const gripping = (side, at, fingers, palm, pose, pole) => { const f = fingers.clone().normalize(), n = palm.clone().normalize(); return hand(side, at.clone().addScaledVector(f, -GRIP).addScaledVector(n, -PALM), f, n, pose, pole); };
export class Arms {
  constructor() {
    this.g = new T.Group(); this.cyan = lamps(0x42f5ff, 1.7); this.screen = new Screen(); this.rig = dress(clone(files.arms.scene), { cyan: this.cyan, screen: this.screen.mat, cloth: sleeve }); this.rig.rotation.y = PI; this.rig.position.set(0, -1.63, 0.03); this.g.add(this.rig); this.b = {}; this.rig.traverse((o) => { o.castShadow = false; if (o.isBone) this.b[o.name] = o; }); this.lance = glove(this.b, this.cyan, sleeve); this.lance.traverse((o) => { o.castShadow = false; }); this.rig.add(this.lance); this.g.scale.setScalar(SIZE); this.g.updateMatrixWorld(true);
    this.side = [1, -1].map((s) => { const t = s > 0 ? '_R' : '_L', up = this.b['upperarm' + t]; return { s, t, up, fore: this.b['forearm' + t], hand: this.b['hand' + t], root: V().setFromMatrixPosition(up.matrixWorld), back: up.parent.matrixWorld.clone().invert(), turn: up.parent.getWorldQuaternion(new T.Quaternion()).invert(), key: '', k: 1, from: null, now: null, bones: Object.keys(POSES.Open).filter((b) => b.endsWith(t)) }; });
  }
  // key names what the hand is doing. When it changes, the hand travels from wherever it is to the new place.
  move(i, key, goal, dt, time = 0.22) {
    const a = this.side[i]; if (a.key !== key) { a.key = key; a.from = a.now && { w: a.now.w.clone(), q: a.now.q.clone(), pole: a.now.pole.clone(), f: a.bones.map((b) => this.b[b].quaternion.clone()) }; a.k = a.from ? 0 : 1; a.time = time; } a.k = Math.min(1, a.k + dt / a.time); const k = soft(a.k), F = POSES[goal.pose] || POSES.Relaxed;
    if (a.k < 1) { goal.w.lerpVectors(a.from.w, goal.w, k); goal.q.slerpQuaternions(a.from.q, goal.q, k); goal.pole.lerpVectors(a.from.pole, goal.pole, k); } a.now = goal; a.bones.forEach((b, n) => { const to = F[b]; if (!to) return; if (a.k < 1) this.b[b].quaternion.slerpQuaternions(a.from.f[n], to, k); else this.b[b].quaternion.copy(to); }); this.reach(a, goal);
  }
  reach(a, { w, q, pole }) { // two bones and a bend: shoulder, elbow, wrist
    const A = 0.292 * SIZE, B = 0.262 * SIZE, S = a.root.clone(), d = w.clone().sub(S); let l = d.length(); const most = (A + B) * 0.985; if (l > most) { S.addScaledVector(d, (l - most) / l); d.copy(w).sub(S); l = most; } l = Math.max(l, 0.12); d.normalize(); const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), c = clamp((A * A + l * l - B * B) / (2 * A * l), -1, 1), E = S.clone().addScaledVector(d, A * c).addScaledVector(p, A * Math.sqrt(1 - c * c));
    const u = E.clone().sub(S), f = w.clone().sub(E), across = V().crossVectors(u, p); const qu = basis(across.lengthSq() > 1e-9 ? across : X_.set(1, 0, 0), u), qf = basis(V(1, 0, 0).applyQuaternion(q), f); a.up.position.copy(S).applyMatrix4(a.back); a.up.quaternion.copy(a.turn).multiply(qu); a.fore.quaternion.copy(qu.invert()).multiply(qf); a.hand.quaternion.copy(qf.invert()).multiply(q);
  }
  palm() { this.g.updateMatrixWorld(true); return V().setFromMatrixPosition(this.b.emitter_R.matrixWorld); }
}

// ---------- the Redline and the passage it stands in ----------
export const set = (name, mats, file = 'redline') => { const g = new T.Group(); files[file].scene.traverse((o) => { if (o.isMesh && o.name.startsWith(name + '_')) { const m = new T.Mesh(o.geometry); m.userData.kind = o.userData.kind; g.add(m); } }); if (!g.children.length) throw Object.assign(new Error(`There is no ${name}`), { art: true }); return dress(g, mats); };
export const decor = (name) => { const g = set(name); g.userData.moves = true; return g; };
const glow = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
export function redline() {
  const g = new T.Group(), u = g.userData, red = lamps(0xff2a22, 2.6); u.cells = red.userData.cells; g.add(set('Redline', { red }));
  u.boxes = [0, PI].map((r) => { const o = new T.Group(); o.rotation.y = r; const a = set('Fuse', { red }), b = set('FuseBroken', { red }); b.visible = false; o.add(a, b); g.add(o); return [a, b]; });
  u.beams = RED.map((y) => { const o = new T.Group(); o.position.y = y; for (const [w, c, a] of [[0.016, new T.Color(3.4, 2.4, 2.2), 1], [0.05, new T.Color(2.2, 0.12, 0.08), 0.75], [0.15, new T.Color(0.7, 0.03, 0.02), 0.4]]) { const m = new T.Mesh(new T.BoxGeometry(3.0, w, w), glow(c, a)); m.renderOrder = 6; o.add(m); } g.add(o); return o; });
  u.floor = new T.Mesh(new T.PlaneGeometry(3.3, 1.5).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float o; varying vec2 u; void main(){ float d = 1. - abs(u.y * 2. - 1.); gl_FragColor = vec4(vec3(1., .07, .04) * d * d * o, 1.); }' })); u.floor.position.y = 0.022; g.add(u.floor); return g;
}
export function redlineMove(g, state, t, dt, view, top) { // state: { hp, stun } or nothing in the editor
  const u = g.userData, T0 = u.at, dead = state && !(state.hp > 0), off = state?.stun > 0, [mode, mask, s] = dead || off ? [0, 0, 1] : redAt(t, T0), c = u.cells; u.boxes.forEach(([a, b]) => { a.visible = !dead; b.visible = dead; });
  const base = dead ? 0.03 : off ? 0.1 : mode === 0 ? 0.22 : mode === 1 ? (s * 7 % 1 < 0.5 ? 0.3 : 0.6 + s * 0.6) : mode === 2 ? 1 : 0.7 - s; for (let i = 0; i < 32; i++) c[i] = base; for (let i = 0; i < 3; i++) { const on = mode === 2 && mask >> i & 1; c[16 + i] = on ? 1.6 : base; const b = u.beams[i], k = on ? 1 : 0; b.visible = on || (mode === 1 && s > 0.5); b.scale.y = b.scale.z = on ? (0.9 + Math.random() * 0.2) * (top ? 2.6 : 1) : 0.22; }
  u.floor.material.uniforms.o.value = mode === 2 && mask ? 0.75 + Math.random() * 0.12 : base * 0.18; u.lit = mode === 2 && mask ? 1 : 0;
}

// ---------- the beam of the Lance: a white core, two square sleeves and pieces flying along it ----------
export class Ray {
  constructor(put) {
    const box = new T.BoxGeometry(1, 1, 1); this.parts = [[0.011, new T.Color(4.2, 5, 5.2), 1], [0.032, new T.Color(0.35, 2.2, 2.6), 0.8], [0.085, new T.Color(0.02, 0.4, 0.55), 0.6]].map(([w, c, o]) => { const m = put(new T.Mesh(box, glow(c, o)), 8); m.userData.w = w; return m; });
    this.bits = put(new T.InstancedMesh(box, glow(new T.Color(0.6, 2.6, 3), 0.9), 40), 9); this.end = put(new T.Group(), 9); this.end.userData.parts = [0, 1, 2, 3, 4].map((i) => { const m = new T.Mesh(box, glow(new T.Color(1.4, 3.4, 3.8), 0.9)); m.frustumCulled = false; this.end.add(m); return m; }); this.gate = put(new T.Mesh(new T.ShapeGeometry((() => { const s = new T.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map((p) => new T.Vector2(...p))); s.holes.push(new T.Path([[-0.78, -0.78], [0.78, -0.78], [0.78, 0.78], [-0.78, 0.78]].map((p) => new T.Vector2(...p)))); return s; })()), glow(new T.Color(0.8, 2.6, 3), 0.9)), 9); this.o = new T.Object3D(); this.pop = 0;
  }
  off() { for (const m of [...this.parts, this.bits, this.end]) m.visible = false; }
  hide() { this.off(); this.gate.visible = false; this.pop = 0; }
  flash(at, to, size) { this.pop = 1; this.gate.position.copy(at); this.gate.lookAt(to); this.size = size; }
  update(dt) { this.pop = Math.max(0, this.pop - dt * 9); this.gate.visible = this.pop > 0; if (this.pop) { this.gate.scale.setScalar(this.size * (1.6 - this.pop)); this.gate.material.opacity = this.pop; } }
  draw(a, b, k, t) {
    const l = a.distanceTo(b), o = this.o; for (const m of this.parts) { m.visible = true; m.position.copy(a).lerp(b, 0.5); m.lookAt(b); m.rotateZ(PI / 4 * (m.userData.w > 0.05 ? 1 : 0)); const w = m.userData.w * k * (0.88 + Math.random() * 0.24); m.scale.set(w, w, l); }
    const n = Math.min(40, Math.ceil(l * 3)); this.bits.visible = true; this.bits.count = n; for (let i = 0; i < n; i++) { const f = ((i * 0.618 + t * (1.6 + i % 5 * 0.35)) % 1), r = (0.03 + (i % 4) * 0.014) * k, q = i * 2.4 + t * 9; o.position.copy(a).lerp(b, f); o.lookAt(b); o.translateX(Math.cos(q) * r); o.translateY(Math.sin(q) * r); o.scale.set(0.006 * k, 0.006 * k, 0.05 + i % 3 * 0.05); o.updateMatrix(); this.bits.setMatrixAt(i, o.matrix); } this.bits.instanceMatrix.needsUpdate = true;
    this.end.visible = true; this.end.position.copy(b); this.end.lookAt(a); this.end.userData.parts.forEach((m, i) => { m.rotation.z = i * 1.26 + (t * 14 | 0); m.scale.set(0.02 * k, (0.16 + Math.random() * 0.3) * k, 0.02 * k); m.position.set(0, 0, 0.03); });
  }
}

// ---------- the relics ----------
// They all point along -z with the middle of the holding hand at 0, 0, 0. act(p, dt) moves their parts with what the Runner is doing.
const ENDS = [V(0, 0.545, 0.158), V(0, -0.469, 0.158)], HEAD = V(0, 0.073, -0.15), HINGE = V(0, 0.109, -0.162);
const TIPS = { [SWITCHBACK]: [0, 0, -0.16], [BREACH]: [0, 0.03, -0.12], [THREAD]: [0.02, 0.05, -0.2], [SPLITTER]: [0, 0.9, 0], [ANCHOR]: [0, 0.073, -0.24] };
const line = (mat, w) => { const m = new T.Mesh(new T.BoxGeometry(w, w, 1), mat); m.userData.kind = 'Cyan'; m.span = (a, b) => { m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(Z1, X_.copy(b).sub(a).normalize()); m.scale.z = Math.max(0.001, a.distanceTo(b)); }; return m; }, Z1 = V(0, 0, 1);
export function relic(k, cloth) {
  const g = new T.Group(), u = g.userData, id = WEAPONS[k].id, cells = u.cells = new Float32Array(32).fill(1), cyan = lamps(0x42f5ff, 1.9, cells), crystal = gem(cells), mats = { cyan, crystal, cloth }, _ = cloth && crystal.color.setScalar(0.42), get = (n) => { const o = set(n, mats, id); o.name = n; return o; };
  Object.assign(u, { relic: k, moves: true, glow: { emissiveIntensity: 0 }, warm: 0, tip: TIPS[k], sight: [0, 0.08, 0], eye: 0.4, right: [0, 0, 0, 0], left: [0, 0, 0, 0], mag: new T.Group(), fire: new T.Group(), t: 0, k: 0, act() {} });
  const pivot = (o, at) => { const q = new T.Group(); q.position.copy(at); o.position.copy(at).negate(); q.add(o); return q; }, ease = (n, to, rate, dt) => { u[n] = (u[n] || 0) + (to - (u[n] || 0)) * near(rate, dt); return u[n]; }, ready = (p) => (p.sec ? 1 - clamp(p.sec[k] / WEAPONS[k].wait, 0, 1) : 1);
  if (k === SWITCHBACK) { g.add(get('Switchback')); u.act = (p, dt) => { u.t += dt; const m = p.marks?.length || 0; cells[20] = 0.85 + Math.sin(u.t * 2.2) * 0.12 + ease('m', m * 0.5 + (p.act ? 0.8 : 0), 14, dt); cells[21] = m ? (u.t * 6 % 1 < 0.5 ? 1.6 : 0.5) : ready(p) >= 1 ? 1 : 0.25; }; }
  if (k === BREACH) { const kn = get('Knuckles'), L = pivot(get('PanelL'), V(-0.088, 0, 0.098)), R = pivot(get('PanelR'), V(0.088, 0, 0.098)); g.add(get('Breach'), kn, L, R); u.act = (p, dt) => { u.t += dt; const m = p.act ? moveOf(k, p.act) : null, wind = m && p.at < m.at ? p.at / m.at : 0, hit = m && p.at >= m.at ? Math.max(0, 1 - (p.at - m.at) * 5) : 0, o = ease('o', wind ? 1 : hit ? 0.7 : 0, 16, dt); L.rotation.y = -o * 0.75; R.rotation.y = o * 0.75; kn.position.z = o * 0.012 - ease('h', hit, 40, dt) * 0.03; const r = ready(p); for (let i = 0; i < 3; i++) cells[20 + i] = (r >= 1 ? 0.9 + Math.sin(u.t * 2 - i) * 0.1 : r > i / 3 ? 0.55 : 0.12) + wind * 1.3 + hit * 2; }; }
  if (k === THREAD) {
    const up = pivot(get('Upper'), V(0, 0.13, 0)), lo = pivot(get('Lower'), V(0, -0.11, 0)), a = line(cyan, 0.0032), b = line(cyan, 0.0032), arrow = new T.Group(), shaft = line(new T.MeshBasicMaterial({ color: new T.Color(0.9, 3.2, 3.6) }), 0.0055), point = new T.Mesh(new T.OctahedronGeometry(0.02).scale(0.6, 0.6, 2.4), shaft.material); shaft.userData.kind = point.userData.kind = 'Cyan'; for (const m of [a, b]) { const at = m.geometry.attributes.position.count; m.geometry.setAttribute('rm', new T.Float32BufferAttribute(new Float32Array(at * 2).fill(25.5 / 32), 2)); } arrow.add(shaft, point); g.add(get('Thread'), up, lo, a, b, arrow); const e = [V(), V()], n = V(0, 0.04, 0.158), rest = V(0, 0.04, 0.158), front = V();
    u.string = (at) => { up.updateMatrix(); lo.updateMatrix(); e[0].copy(ENDS[0]).add(up.children[0].position).applyMatrix4(up.matrix); e[1].copy(ENDS[1]).add(lo.children[0].position).applyMatrix4(lo.matrix); if (at) n.copy(at); else { n.copy(rest); n.z += Math.sin(u.t * 90) * 0.03 * (u.twang || 0); } a.span(e[0], n); b.span(e[1], n); arrow.visible = !!at; if (at) { front.set(0.012, 0.05, -0.17); shaft.span(n, front); point.position.copy(front); point.quaternion.copy(shaft.quaternion); } };
    u.act = (p, dt) => { u.t += dt; u.twang = Math.max(0, (u.twang || 0) - dt * 4); if (p.act && p.at < 0.05) u.twang = 1; const d = p.draw || 0, f = ease('f', d, d ? 30 : 60, dt); up.rotation.x = f * 0.2; lo.rotation.x = -f * 0.2; const r = ready(p); cells[22] = 0.7 + d * 1.7 + (p.alt && d ? 0.7 : 0); cells[23] = r >= 1 ? cells[22] : 0.15 + r * 0.4; cells[24] = 1 + d; cells[25] = 0.8 + d * 1.2; u.string(null); }; u.string(null);
  }
  if (k === SPLITTER) { g.add(get('Splitter'), get('Blade')); u.act = (p, dt) => { u.t += dt; cells[20] = 0.62 + ready(p) * 0.25 + Math.sin(u.t * 1.8) * 0.06 + ease('m', p.parry > 0 ? 1.2 : p.act ? 0.9 : 0, 18, dt); }; u.edge = [V(0, 0.2, -0.02), V(0, 0.9, -0.05)]; }
  if (k === ANCHOR) {
    const head = u.head = new T.Group(), claws = [0, 1, 2].map((i) => { const c = pivot(get('Claw'), HINGE.clone()), r = new T.Group(); c.position.sub(HEAD); r.rotation.z = i * PI * 2 / 3; r.add(c); head.add(r); return c; }), h = get('Head'); h.position.copy(HEAD).negate(); head.add(h); head.position.copy(HEAD); g.add(get('Grip'), head);
    u.claws = (o) => { for (const c of claws) c.rotation.x = o; }; u.act = (p, dt, out = false) => { u.t += dt; head.visible = !out; u.claws(ease('o', out ? 0.45 : p.act && p.at < moveOf(k, p.act).at ? 0.5 : -0.12, 24, dt)); const r = ready(p); for (let i = 0; i < 3; i++) cells[4 + i] = r > (i + 0.02) / 3 || r >= 1 ? 1 : 0.12; cells[20] = 0.8 + Math.sin(u.t * 2) * 0.1 + (p.act ? 1 : 0); cells[21] = 1; }; u.claws(-0.12);
  }
  g.add(u.mag, u.fire); g.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); return g;
}
export const inner = () => sleeve; // for things in the Runner's own hands, which are lit more strongly
let mountLamp = null; export const mount = () => set('Mount', { cyan: mountLamp ||= lamps(0x42f5ff, 1.6) }, 'anchor');
// What a fast edge leaves behind: a strip between where it was and where it is, in straight pieces.
export class Trail {
  constructor(n = 9, c = new T.Color(0.35, 1.7, 2.1)) { this.n = n; this.at = []; const q = new T.BufferGeometry(); this.pos = new Float32Array(n * 6); this.col = new Float32Array(n * 6); q.setAttribute('position', new T.BufferAttribute(this.pos, 3)); q.setAttribute('color', new T.BufferAttribute(this.col, 3)); const ix = []; for (let i = 0; i + 1 < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); q.setIndex(ix); this.c = c; this.mesh = new T.Mesh(q, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; }
  step(a, b, dt, life = 0.13) { for (const q of this.at) q.t += dt; this.at = this.at.filter((q) => q.t < life); if (a) this.at.unshift({ a, b, t: 0 }); this.at.length = Math.min(this.at.length, this.n); this.mesh.visible = this.at.length > 1; if (!this.mesh.visible) return; for (let i = 0; i < this.n; i++) { const q = this.at[Math.min(i, this.at.length - 1)], k = i < this.at.length ? (1 - q.t / life) ** 1.5 : 0; q.a.toArray(this.pos, i * 6); q.b.toArray(this.pos, i * 6 + 3); for (let j = 0; j < 3; j++) { const v = [this.c.r, this.c.g, this.c.b][j]; this.col[i * 6 + j] = v * k * 0.15; this.col[i * 6 + 3 + j] = v * k; } } for (const n of ['position', 'color']) this.mesh.geometry.attributes[n].needsUpdate = true; }
}
export { HIGH };
