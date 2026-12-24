// The ten enemies as everyone sees them: the models and movements out of Blender (art/enemies), driven by the state that the simulation sends.
// An attack is never played on its own clock: its picture belongs to the authoritative time e.at. Walking follows the metres walked, so no foot slides.
import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { ENEMIES } from './rules.mjs';
import { FOES, TEN, frame, weakOf } from './enemy.mjs';
import { files, coat, lamps } from './suit.mjs';
import * as M from './models.mjs';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = (rate, dt) => 1 - Math.exp(-rate * dt), CLIPS = {}, ONCE = ['Alert', 'Stagger', 'Shutdown', 'Death', 'Wave'];
const clips = (k) => CLIPS[k] ||= Object.fromEntries(files[k].animations.map((c) => { const n = c.name.slice(4); if (n === 'Hit') T.AnimationUtils.makeClipAdditive(c); return [n, c]; }));
const STRIDE = { stalker: [1.6, 2.6], seeker: [6.2, 3.1], brute: [1.24, 1.52], skitter: [0.42, 0.72], warden: [1.1, 1.36], effigy: [1.12, 1.78], suture: [0.5, 0.8], turnkey: [0.558, 0.558], ticker: [2.4, 1.72], veil: [5.4, 5.4] }; // metres in one loop: calm and fast. Written by art/enemies
const PITCH = 0.1396; // from one tread plate to the next
export const strideOf = (k) => STRIDE[k];
export class Foe {
  constructor(k) {
    const f = files[k]; this.k = k; this.K = FOES[k]; this.g = new T.Group(); this.rig = clone(f.scene); this.g.add(this.rig); this.cells = new Float32Array(32).fill(1); this.glow = lamps(0xffffff, 1.5, this.cells); this.glow.vertexColors = true; this.b = {}; this.full = []; this.lite = []; this.w = new Map(); this.phase = 0; this.t = Math.random() * 3;
    const R = new T.Sphere(new T.Vector3(0, this.K.fly ? 0 : 0.95, 0), 2.1); this.rig.traverse((o) => { if (o.isBone) this.b[o.name] = o; if (!o.isMesh) return; const kind = (o.userData.kind || o.material.name.replace('DE_out_', '')); o.material = kind === 'Glow' ? this.glow : kind === 'Glass' ? (this.glass ??= Object.assign(lamps(0xffffff, 0.95, this.cells), { vertexColors: true, transparent: true, opacity: 0.8, side: T.DoubleSide })) : coat(); o.castShadow = kind !== 'Glow'; o.receiveShadow = true; o.boundingSphere = R; o.computeBoundingSphere = () => {}; (/Lite/.test(o.name) ? this.lite : this.full).push(o); }); this.detail(true); this.mix = new T.AnimationMixer(this.rig); this.g.userData.foe = this;
  }
  detail(on) { if (this.fine === on) return; this.fine = on; for (const o of this.full) o.visible = on; for (const o of this.lite) o.visible = !on; }
  act(n) { let q = this.w.get(n); if (!q) { const c = clips(this.k)[n]; if (!c) return null; const a = this.mix.clipAction(c); if (n === 'Hit') a.blendMode = T.AdditiveAnimationBlendMode; a.play(); a.enabled = false; a.weight = 0; q = { a, w: 0, len: c.duration }; this.w.set(n, q); } return q; }
  blend(want, dt, rate = 20) { // about four frames from one movement to the next
    for (const n in want) this.act(n); const k = dt > 0 ? near(rate, dt) : 1; for (const [n, q] of this.w) { if (n === 'Hit') continue; q.w += ((want[n] || 0) - q.w) * k; if (q.w < 0.003 && !want[n]) q.w = 0; } let sum = 0; for (const [n, q] of this.w) if (n !== 'Hit') sum += q.w; for (const [n, q] of this.w) if (n !== 'Hit') { q.a.enabled = q.w > 0; q.a.weight = q.w / (sum || 1); }
  }
  // e: the enemy as sent, a: what its body feels (speed, turning), dt: seconds since the last picture
  update(e, a, dt) {
    const s = this, K = s.K, want = {}, add = (n, w) => { if (w > 0.001) want[s.act(n) ? n : 'Idle'] = (want[s.act(n) ? n : 'Idle'] || 0) + w; }, v = a.v || 0, [calm, fast] = STRIDE[s.k], asleep = e.hunt < 0; s.t += dt; let act = null;
    if (e.stun > 0) { if (!(s.stunned > 0)) { s.stunned = 0.001; s.long = e.stun > 1.4; } else s.stunned += dt; } else s.stunned = 0; if (e.mood === 2 && !(e.act > 0)) s.noticed = (s.noticed || 0) + dt; else s.noticed = 0; if (e.hail > 0) s.waved = (s.waved || 0) + dt; else s.waved = 0;
    if (s.stunned) { if (s.stunned < 0.6 || !s.long) add('Stagger', 1); else add('Disabled', 1); }
    else if (s.k === 'warden' && e.open > 0 && !(e.act > 0)) add('Broken', 1);
    else if (e.act > 0) { act = s.k === 'stalker' && e.n ? 'ActionB' : 'Action'; add(act, 1); }
    else if (s.waved) add('Wave', 1); else if (s.noticed && s.noticed < 0.42) add('Alert', 1); else if (asleep) add('Disabled', 1);
    else { const turning = K.fly ? 0 : clamp(Math.abs(a.turn || 0) * 0.35, 0, 0.6), go = clamp((v - 0.12) / 0.5, 0, 1), top = clamp((v - K.speed * 0.5) / (K.speed * 0.3), 0, 1), step = Math.max(go, turning); add(e.mood === 4 ? 'Investigate' : 'Idle', 1 - step); add('Patrol', step * (1 - top)); add('Chase', step * top); s.phase += (a.gone || 0) / (calm + (fast - calm) * top) * ((a.f || 0) < -0.2 && Math.abs(a.f) > Math.abs(a.r || 0) ? -1 : 1) + (go < 0.3 ? Math.abs(a.turn || 0) * dt * 0.22 : 0); if (K.fly) s.phase += dt * 0.12; }
    if (K.fly && clips(s.k).BankL && !s.stunned && e.act !== 2) { const q = clamp((a.turn || 0) * 0.55 + (a.r || 0) * 0.12, -1, 1); if (Math.abs(q) > 0.05) add(q > 0 ? 'BankL' : 'BankR', Math.abs(q) * 1.6); }
    s.blend(want, dt, act ? 26 : s.stunned && s.stunned < 0.2 ? 34 : 14);
    for (const [n, q] of s.w) if (q.w > 0 || want[n]) q.a.time = n.startsWith('Action') ? (want[n] ? clamp(e.at, 0, q.len - 1e-3) : q.a.time) : n === 'Stagger' ? Math.min(s.stunned || q.len, q.len - 1e-3) : n === 'Alert' ? Math.min(s.noticed || q.len, q.len - 1e-3) : n === 'Wave' ? Math.min(s.waved || q.len, q.len - 1e-3) : n === 'Patrol' || n === 'Chase' ? ((s.phase % 1) + 1) % 1 * q.len : (s.t % q.len);
    if (e.hurt > 0 && !(s.hurt > 0)) s.jolt = 0.2; s.hurt = e.hurt; s.jolt = Math.max(0, (s.jolt || 0) - dt); { const h = s.act('Hit'); if (h) { h.a.enabled = s.jolt > 0; h.a.weight = 1; h.a.time = clamp(0.2 - s.jolt, 0, h.len - 1e-3); } } s.extra(e, a, dt); s.mix.update(0); if (s.b.Lock) s.b.Lock.scale.setScalar(e.link ? 0.001 : 1);
    if (K.fly) { s.rig.rotation.z += (clamp(-(a.r || 0) * 0.05, -0.2, 0.2) - s.rig.rotation.z) * near(8, dt); s.rig.rotation.x += (clamp((a.push || 0) * 0.02, -0.14, 0.14) - s.rig.rotation.x) * near(8, dt); }
    const c = s.cells, open = weakOf(e)?.[4], hot = e.hunt > 0 || e.act > 0, blink = s.stunned ? (Math.sin(s.t * 31) > 0.2 ? 0.7 : 0.12) : asleep ? 0.22 + 0.2 * Math.max(0, Math.sin(s.t * 1.6)) : 1; c.fill(blink); c[0] = blink * (hot ? 1.35 : 0.8); c[1] = s.stunned ? 1.3 : (open && (e.act > 0 || !K.weak.when) ? 1 + (e.act > 1 ? 0.45 * Math.sin(s.t * 14) : 0) : 0.35) * (asleep ? 0.5 : 1);
    if (s.k === 'suture') for (let i = 0; i < 3; i++) c[2 + i] = i < 3 - (e.n || 0) ? blink : 0.04; if (s.k === 'skitter' && e.act === 1) { const f = frame(e); c[1] = (f > 3 && f < 7) || (f > 9 && f < 13) ? 1.3 : 0.3; }
  }
  hold(n, at) { const q = this.act(n); if (!q) return; this.w.delete(n); (this.x ||= new Map()).set(n, q); q.a.enabled = true; q.a.weight = 1; q.a.time = clamp(at, 0, q.len - 1e-3); }
  side(n, at) { const q = this.x?.get(n); if (q) q.a.time = clamp(at, 0, q.len - 1e-3); else this.hold(n, at); } // a movement of a few parts that runs beside the others
  extra(e, a, dt) {
    const s = this; if (s.k === 'turnkey') { const f = (a.gone || 0) * ((a.f || 0) < -0.2 ? -1 : 1), turn = (a.turn || 0) * dt * 0.385; s.trL = (((s.trL || 0) + (f + turn) / PITCH) % 1 + 1) % 1; s.trR = (((s.trR || 0) + (f - turn) / PITCH) % 1 + 1) % 1; s.side('TreadL', s.trL * 0.8); s.side('TreadR', s.trR * 0.8); } // each track runs as far as its side of the body moves
    if (s.k === 'suture') { s.out ||= [0, 0, 0]; for (let i = 0; i < 3; i++) { s.out[i] = (e.n || 0) > i ? s.out[i] + dt : 0; s.side('Eject' + (i + 1), s.out[i]); } } // the used cartridges fall out one by one
  }
  // Shot down: heavy blows throw it over, everything else switches it off. A flyer first settles to the height its fall was drawn for.
  fall(t, dt) { const s = this, n = s.hard ? 'Death' : 'Shutdown', q = s.act(n) || s.act('Shutdown'); if (!q) return false; s.blend({ [n]: 1 }, dt, 26); q.a.time = Math.min(t, q.len - 1e-3); for (const [m, o] of s.w) if (m === 'Hit') o.a.enabled = false; s.mix.update(0); s.rig.rotation.x *= 0.8; s.rig.rotation.z *= 0.8; if (s.K.fly) { s.y0 ??= s.g.position.y; s.g.position.y = s.y0 + (s.K.fly - s.y0) * clamp(t / 0.7, 0, 1); } const end = q.len, dark = t > end ? 0 : t > end - 0.2 ? 0.25 : Math.sin(t * 47) > -0.3 ? 0.8 : 0.1; s.cells.fill(dark); if (t > 6) s.g.position.y -= dt * 0.35; return t < 7.4; }
  still(clip = 'Idle', at = 0) { this.blend({ [clip]: 1 }, 0); const q = this.act(clip); q.a.time = clamp(at, 0, q.len - 1e-3); this.mix.update(0); }
}
export const ready = (k) => !!files[k];
export const make = (k) => (ready(k) ? new Foe(k).g : M.enemy(k));
export function pose(g, k, e, t, a) { const f = g.userData.foe; if (f) f.update(e, a || {}, a?.dt || 0); else M.pose(g, k, e, t, a); }
export const fall = (g, k, t, dt) => (g.userData.foe ? g.userData.foe.fall(t, dt) : M.fall(g, k, t, dt));
export { TEN, ENEMIES };
