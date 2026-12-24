// The building around the maze: wall sections, cabinets, windows, beams with lights, irons, grates, signs and paint. Shapes: art/environment/station.py. Where they go: layout.mjs.
// Every kind of piece is drawn in one go, however often it appears. The paint of all signs is one more.
import * as T from 'three';
import { files, plate } from './suit.mjs';
import { layout } from './layout.mjs';
import { HIGH } from './rules.mjs';
const MOST = 260, QUIET = new Set(['Panel', 'PanelB', 'Broken', 'Vent', 'Electric', 'Lockers', 'Hatch', 'Window', 'Monitor', 'Rack', 'Core', 'Furnace', 'Barrier', 'Strip', 'Sign', 'Bay', 'Dock', 'Grate']); // flat against something: no shadow
const CHARS = 'ABCDEFGH0123456789R-<>', COLS = 8, ROWS = 4;
let atlas = null; function letters() { // white shapes on nothing, coloured by the points
  if (atlas) return atlas; const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'), w = 128, h = 160; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px Archivo, "Arial Narrow", sans-serif';
  [...CHARS].forEach((q, i) => { g.save(); g.translate((i % COLS + 0.5) * w, ((i / COLS | 0) + 0.5) * h); if (q === '<' || q === '>') { if (q === '>') g.scale(-1, 1); g.beginPath(); for (const [x, y] of [[-52, 0], [4, -56], [4, -20], [52, -20], [52, 20], [4, 20], [4, 56]]) g.lineTo(x, y); g.fill(); } else { const k = Math.min(1, 112 / g.measureText(q).width); g.scale(k, 1); g.fillText(q, 0, 8); } g.restore(); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return atlas = t;
}
class Paint { // many short words in one shape
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; this.v = new T.Vector3(); this.t = new T.Color(); }
  word(text, m, x, y, high, color, side = 0) { // m: where the board is; x, y: middle (side 0), left (1) or right (-1) end of the word on it
    const w = high * 0.66, long = text.length * w, from = side ? (side > 0 ? x : x - long) : x - long / 2; this.t.set(color);
    [...text].forEach((q, j) => { const k = CHARS.indexOf(q), a = from + j * w, n = this.p.length / 3, U = k % COLS / COLS, V = 1 - (k / COLS | 0) / ROWS; if (k < 0) return; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { this.v.set(a + s * high * 0.8 - high * 0.07, y - high / 2 + t * high, 0).applyMatrix4(m); this.p.push(this.v.x, this.v.y, this.v.z); this.u.push(U + s / COLS, V - (1 - t) / ROWS); this.c.push(this.t.r, this.t.g, this.t.b); } this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); });
  }
  geometry() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
let shapes = null; const pieces = () => { if (!shapes) { shapes = {}; files.station.scene.traverse((o) => { if (o.isMesh) (shapes[o.name.slice(0, o.name.lastIndexOf('_'))] ||= []).push([o.geometry, o.userData.kind]); }); } return shapes; };
const shaft = () => { const g = new T.CylinderGeometry(0.9, 1.55, HIGH + 0.15, 4, 1, true, Math.PI / 4).scale(1.35, 1, 0.5).translate(0, (HIGH + 0.15) / 2, 0); return g; }; // light that falls from a beam: four flat sides
export class Station {
  constructor(L) {
    this.L = L; this.root = new T.Group(); this.over = new T.Group(); this.root.add(this.over); this.sets = {}; this.base = new T.Color(L.light ?? L.lamp[1]); this.hot = new T.Color(L.warn ?? 0xff3a28); this.skin = plate(L.tone ?? 0xffffff, L.gloss ?? 1);
    this.lamp = new T.MeshBasicMaterial({ color: this.base }); this.red = new T.MeshBasicMaterial({ color: this.hot }); this.paint = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ map: letters(), vertexColors: true, alphaTest: 0.5, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.paint.frustumCulled = false; this.paint.receiveShadow = true; this.paint.visible = false; this.root.add(this.paint);
    this.beam = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: this.base.clone() }, o: { value: 0.1 } }, vertexShader: 'varying float v, far; void main(){ v = uv.y; vec4 q = modelViewMatrix * instanceMatrix * vec4(position, 1.); far = smoothstep(1.2, 4., -q.z) * smoothstep(34., 14., -q.z); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 c; uniform float o; varying float v, far; void main(){ gl_FragColor = vec4(c * o * v * v * far, 1.); }' });
    this.fall = new T.InstancedMesh(shaft(), this.beam, 80); this.fall.count = 0; this.fall.frustumCulled = false; this.over.add(this.fall);
    if (L.holo) { this.holo = new T.InstancedMesh(new T.BoxGeometry(0.26, 0.26, 0.26, 2, 2, 2), new T.MeshBasicMaterial({ color: this.base, wireframe: true, transparent: true, opacity: 0.55, depthWrite: false }), 40); this.holo.count = 0; this.holo.frustumCulled = false; this.over.add(this.holo); } this.ghosts = [];
  }
  kind(k) { if (this.sets[k]) return this.sets[k]; const list = pieces()[k]; if (!list) throw Object.assign(new Error(`There is no ${k}`), { art: true }); return this.sets[k] = list.map(([g, what]) => { const q = new T.InstancedMesh(g, what === 'Cyan' ? this.lamp : what === 'Red' ? this.red : this.skin, MOST); q.count = 0; q.frustumCulled = false; q.userData.keep = true; q.receiveShadow = what === 'Surface'; q.castShadow = what === 'Surface' && !QUIET.has(k); (k === 'Gantry' ? this.over : this.root).add(q); return q; }); }
  // Puts everything in its place and says where light falls from above.
  place(m) {
    const list = layout(m, this.L), o = new T.Object3D(), lights = [], ink = new Paint(), pale = 0xf0ece2; let falls = 0; for (const s of Object.values(this.sets)) for (const q of s) q.count = 0; this.ghosts = [];
    for (const q of list) {
      o.position.set(q.x, 0, q.z); o.rotation.set(0, q.r, 0); o.updateMatrix();
      if (q.k === 'Floor') { const f = new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(q.x, 0.022, q.z); ink.word(q.text, f, 0, 0, 1.5, this.L.mark ?? 0xd8d4ca); continue; }
      const face = (deep) => o.matrix.clone().multiply(new T.Matrix4().makeTranslation(0, 0, deep));
      if (q.k === 'Mark') { ink.word(q.text, face(0.006), 0, 1.45, 0.34, 0xff6100); continue; }
      if (q.k === 'Sign') { const f = face(0.0645); ink.word(q.here, f, q.left || q.right ? -0.40 : 0, 2.30, 0.56, pale); const rows = [q.left && ['<' + q.left], q.right && [q.right + '>']].filter(Boolean); rows.forEach(([w], i) => ink.word(w, f, 0.42, 2.30 + (rows.length > 1 ? (i ? -0.16 : 0.16) : 0), 0.27, 0xff7a20)); }
      for (const s of this.kind(q.k)) if (s.count < MOST) s.setMatrixAt(s.count++, o.matrix);
      if (q.light) { lights.push(new T.Vector3(q.x, 3.2, q.z)); if (falls < 80) this.fall.setMatrixAt(falls++, o.matrix); } if (this.holo && q.k === 'Monitor' && this.ghosts.length < 40) this.ghosts.push([q.x + Math.sin(q.r) * 0.34, q.z + Math.cos(q.r) * 0.34]);
    }
    for (const s of Object.values(this.sets)) for (const q of s) { q.instanceMatrix.needsUpdate = true; q.visible = q.count > 0; } this.fall.count = falls; this.fall.instanceMatrix.needsUpdate = true; if (this.holo) this.holo.count = this.ghosts.length;
    this.paint.geometry.dispose(); this.paint.geometry = ink.geometry(); this.paint.visible = ink.p.length > 0; this.list = list; return lights;
  }
  // above: seen from inside, so beams overhead may be there. dark: how much of the light is on. The reactor's power is not steady.
  update(t, dark, above, quality = 2) {
    this.over.visible = above; let k = dark * (this.L.strong ?? 1.5); if (this.L.fault) { const s = Math.sin(t * 0.7) * Math.sin(t * 1.9 + 1); if (s > 0.86) k *= t * 17 % 1 < 0.5 ? 0.35 : 0.9; } this.power = k / (dark * (this.L.strong ?? 1.5) || 1);
    this.lamp.color.copy(this.base).multiplyScalar(k); this.red.color.copy(this.hot).multiplyScalar(dark * (this.L.warn_ ?? 1.6)); this.fall.visible = quality > 0; this.beam.uniforms.o.value = (this.L.shaft ?? 0.1) * k;
    if (this.holo && above) { const o = Station.tmp ||= new T.Object3D(); this.ghosts.forEach(([x, z], i) => { o.position.set(x, 1.72 + Math.sin(t * 1.3 + i) * 0.03, z); o.rotation.set(t * 0.4 + i, t * 0.7, 0); o.updateMatrix(); this.holo.setMatrixAt(i, o.matrix); }); this.holo.instanceMatrix.needsUpdate = true; }
  }
  free() { this.skin.dispose(); this.lamp.dispose(); this.red.dispose(); this.beam.dispose(); this.paint.geometry.dispose(); this.paint.material.dispose(); this.fall.geometry.dispose(); this.holo?.geometry.dispose(); this.holo?.material.dispose(); for (const s of Object.values(this.sets)) for (const q of s) q.dispose(); }
}
