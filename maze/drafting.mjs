// Lines and areas drawn over the maze for the people who look from above: the Architect's plan and the Oracle's map.
import * as T from 'three';
import { CELL, WALL, HIGH, edge } from './rules.mjs';
import { zonesOf } from './blueprint.mjs';
const mid = (c) => (c + 0.5) * CELL, flat = (c, opacity, more = {}) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthTest: false, depthWrite: false, fog: false, side: T.DoubleSide, toneMapped: false, ...more });
// A set of flat pieces that are filled again whenever they change.
class Strips {
  constructor(scene, color, opacity, order) { this.at = []; this.g = new T.BufferGeometry(); this.o = new T.Mesh(this.g, flat(color, opacity)); this.o.frustumCulled = false; this.o.renderOrder = order; this.o.visible = false; scene.add(this.o); }
  begin() { this.at.length = 0; return this; }
  tri(...p) { for (let i = 0; i < 6; i += 2) this.at.push(p[i], this.y ?? 0.2, p[i + 1]); }
  quad(a, b, c, d, e, f, g, h) { this.tri(a, b, c, d, e, f); this.tri(a, b, e, f, g, h); }
  bar(ax, az, bx, bz, w) { const l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l, e = w / 2; ax -= ux * e; az -= uz * e; bx += ux * e; bz += uz * e; this.quad(ax - uz * e, az + ux * e, bx - uz * e, bz + ux * e, bx + uz * e, bz - ux * e, ax + uz * e, az - ux * e); }
  fan(p) { let x = 0, z = 0; const n = p.length / 2; for (let i = 0; i < p.length; i += 2) { x += p[i] / n; z += p[i + 1] / n; } for (let i = 0; i < p.length; i += 2) this.tri(x, z, p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length]); }
  loop(p, w) { for (let i = 0; i < p.length; i += 2) this.bar(p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length], w); }
  corners(x, z, h, l, w) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.bar(x + a * h, z + b * h, x + a * (h - l), z + b * h, w); this.bar(x + a * h, z + b * h, x + a * h, z + b * (h - l), w); } }
  end() { const n = this.at.length; let a = this.g.attributes.position; if (!a || a.array.length < n) { this.g.dispose(); a = new T.BufferAttribute(new Float32Array(Math.max(180, Math.ceil(n / 2) * 3)), 3); a.setUsage(T.DynamicDrawUsage); this.g.setAttribute('position', a); } a.array.set(this.at); a.needsUpdate = true; this.g.setDrawRange(0, n / 3); this.o.visible = n > 0; }
  hide() { this.o.visible = false; }
}
export class Drafting {
  constructor(scene) {
    this.scene = scene; const s = (c, o, n) => new Strips(scene, c, o, n); this.see = s(0xffb000, 0.16, 5); this.hit = s(0xff3a24, 0.3, 6); this.see.o.material.depthTest = this.hit.o.material.depthTest = true; /* they lie on the floor, under the models */ this.seeEdge = s(0xffb000, 0.9, 7); this.hitEdge = s(0xff5a40, 1, 7); this.pickBox = s(0xf0a63c, 1, 11); this.wayLine = s(0x67b7c9, 0.75, 6); this.lead = s(0x38c4d8, 0.95, 8); this.runner = s(0xdde4e4, 1, 12); this.runnerIn = s(0x0c1216, 0.75, 11); this.all = [this.see, this.hit, this.seeEdge, this.hitEdge, this.pickBox, this.wayLine, this.lead, this.runner, this.runnerIn];
  }
  clear() { for (const q of this.all) q.hide(); this.key = this.led = ''; if (this.frame) { this.frame.removeFromParent(); this.frame.geometry.dispose(); this.frame.material.dispose(); this.frame = null; } }
  zones(m, t) { // amber: where it notices the Runner, red: where it hurts
    const key = t ? `${t.k} ${t.x} ${t.z} ${t.d} ${m.h.join('')}${m.v.join('')}` : ''; if (key === this.key) return; this.key = key; const list = t ? zonesOf(m, t) : [];
    for (const [f, l, k, y] of [[this.see, this.seeEdge, 'see', 0.17], [this.hit, this.hitEdge, 'hit', 0.19]]) { f.begin(); l.begin(); f.y = y; l.y = y + 0.02; for (const z of list) if (z.kind === k) { f.fan(z.at); l.loop(z.at, 0.09); } f.end(); l.end(); }
  }
  select(t, now = 0) { const s = this.pickBox.begin(); s.y = 0.26; if (t) s.corners(mid(t.x), mid(t.z), CELL * 0.46 + Math.sin(now * 5) * 0.06, 1, 0.2); s.end(); }
  way(p) { const s = this.wayLine.begin(); s.y = 0.15; if (p) for (let i = 2; i < p.length; i += 2) s.bar(mid(p[i - 2]), mid(p[i - 1]), mid(p[i]), mid(p[i + 1]), 0.3); s.end(); }
  guide(p) { // the Oracle's route: straight cyan pieces and a square where it ends
    const s = this.lead.begin(); s.y = 0.2; if (p?.length >= 4) { let left = 0; for (let i = 2; i < p.length; i += 2) { const [a, b, c, d] = [p[i - 2], p[i - 1], p[i], p[i + 1]], l = Math.hypot(c - a, d - b), ux = (c - a) / (l || 1), uz = (d - b) / (l || 1); for (let q = left; q < l; q += 1.5) { const e = Math.min(l, q + 0.95); s.bar(a + ux * q, b + uz * q, a + ux * e, b + uz * e, 0.34); } left = Math.max(0, (Math.ceil((l - left) / 1.5) * 1.5 + left) - l); } s.corners(p.at(-2), p.at(-1), 1.35, 0.9, 0.26); } s.end();
  }
  man(p, big = 1) { // where the Runner is and which way they look: a square and a triangle
    const s = this.runner.begin(), k = this.runnerIn.begin(); s.y = 0.3; k.y = 0.28; if (p) { const dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), at = (f, r) => [p.x + dx * f - dz * r, p.z + dz * f + dx * r]; s.corners(p.x, p.z, 1.5 * big, 0.75 * big, 0.2 * big); s.tri(...at(3.5 * big, 0), ...at(1.95 * big, 0.95 * big), ...at(1.95 * big, -0.95 * big)); k.tri(...at(4 * big, 0), ...at(1.7 * big, 1.4 * big), ...at(1.7 * big, -1.4 * big)); } s.end(); k.end();
  }
  wire(m, on, tall = 1) { // the walls as lines, like a technical drawing. Phantom walls are violet
    if (this.frame) { this.frame.removeFromParent(); this.frame.geometry.dispose(); this.frame.material.dispose(); this.frame = null; } if (!on) return;
    const n = m.n, at = [], col = [], door = edge(m, m.exit.x, m.exit.z, m.exit.d).join(), A = new T.Color(0xc9e2ec), B = new T.Color(0xb892ff), line = (c, ...p) => { at.push(...p); col.push(c.r, c.g, c.b, c.r, c.g, c.b); };
    for (const k of ['h', 'v']) for (let i = 0; i < n * (n + 1); i++) { const v = m[k][i]; if (!v || `${k},${i}` === door) continue; const w = k === 'h' ? n : n + 1, x = i % w, z = i / w | 0, c = v === 2 ? B : A, e = WALL / 2, [x0, x1, z0, z1] = k === 'h' ? [x * CELL + e, (x + 1) * CELL - e, z * CELL - e, z * CELL + e] : [x * CELL - e, x * CELL + e, z * CELL + e, (z + 1) * CELL - e]; for (const y of [0.06, HIGH]) { line(c, x0, y, z0, x1, y, z0); line(c, x0, y, z1, x1, y, z1); line(c, x0, y, z0, x0, y, z1); line(c, x1, y, z0, x1, y, z1); } for (const [a, b] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) line(c, a, 0.06, b, a, HIGH, b); if (v === 2) line(c, x0, HIGH, z0, x1, HIGH, z1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); this.frame = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); this.frame.frustumCulled = false; this.frame.scale.y = tall; this.scene.add(this.frame);
  }
}
