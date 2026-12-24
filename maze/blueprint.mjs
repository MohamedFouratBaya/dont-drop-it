// What the Architect's plan and the Oracle's map say about a maze. No drawing in here, only numbers, so it can be tested without a browser.
import { CELL, DIRS, TRAPS, WEAPONS, HUNG, MID, JAM, DARK, HUSH, PULL, BLAST, Sim, distances, inside, mountOf, pathTo, solvable, spin, wallAt, jammed } from './rules.mjs';
const mid = (c) => (c + 0.5) * CELL, W = 1.8, H = CELL / 2;

// ---------- the picture sheet of the real models: maze/art/items.webp, made by art/items.mjs ----------
export const ITEMS = [...Object.keys(TRAPS), 'rift', ...WEAPONS.map((w) => w.id)], ROW = 10;
export const picAt = (k) => { const i = ITEMS.indexOf(k), rows = Math.ceil(ITEMS.length / ROW); return i < 0 ? null : [i % ROW / (ROW - 1) * 100, rows > 1 ? (i / ROW | 0) / (rows - 1) * 100 : 0, rows]; };

// ---------- where a trap sees the Runner, and where it hurts ----------
// In the trap's own space: a runs along the passage, b away from the wall that carries it. box: [a from, a to, b from, b to]. ring: [a, b, radius, do walls stop it].
const box = (a0, a1, b0 = -W, b1 = W) => ({ box: [a0, a1, b0, b1] }), ring = (a, b, r, walls = true) => ({ ring: [a, b, r, walls] }), far = (cells) => ({ lane: cells });
export const ZONES = {
  laser: [box(-0.3, 0.3)], redline: [box(-0.3, 0.3)], blade: [null, box(-0.45, 0.45)], turret: [ring(0, 0, 15), ring(0, 0, 15)], mine: [ring(0, 0, 1.35), ring(0, 0, 2.8)], gas: [null, ring(0, 0, 2.1)], gate: [null, box(H - 0.25, H + 0.25)], tesla: [ring(0, 0, 3.3), ring(0, 0, 3.5)], saw: [null, box(-1.6, 1.6, -0.68, 0.68)], cryo: [null, ring(0, 0, 1.7)],
  sweep: [null, box(-1.6, 1.6)], crusher: [box(-1.5, 1.5), box(-0.55, 0.55)], press: [box(-1.95, 1.15), box(-1.85, 1.05)], darts: [far(4), far(4)], gale: [null, far(3.4)],
  mimic: [ring(-0.35, -1.18, 1.6), ring(-0.35, -1.18, 1.6)], falseexit: [box(-1.75, 0.85, -W, 0.35), box(-1.75, 0.85, -W, 0.1)], turncoat: [null, null], echo: [ring(-0.35, -0.3, 9.5), null], blind: [box(H - 3, H + 3), box(H - 0.3, H + 0.3)],
  jammer: [ring(MID, -1.1, JAM - 1, false), ring(MID, -1.1, JAM, false)], tether: [box(MID - 0.2, MID + 0.2), ring(MID, 0, 2.2)], stasis: [box(MID - 0.95, MID + 0.95, -0.95, 0.95)], lockdown: [box(H - 3, H + 3), box(H - 0.3, H + 0.3)], siren: [ring(MID, -0.35, CELL * 2.2), null], recall: [box(-0.85 + MID, 0.85 + MID, -0.85, 0.85)],
  blackout: [ring(MID, -0.4, DARK - 4, false), ring(MID, -0.4, DARK, false)], gravity: [null, ring(MID, -0.9, PULL, false)], mirror: [ring(MID, -0.8, 9), box(MID - 1.3, MID + 1.3, -W, -0.82)], leech: [ring(MID, 0, 4.2), ring(MID, 0, 4.2)], silence: [ring(MID, -1, HUSH - 1.5, false), ring(MID, -1, HUSH, false)], rhythm: [null, box(-1.47, 1.47, -1.47, 1.47)], rust: [box(MID - 2.2, MID + 2.2), box(MID - 2.2, MID + 2.2)], nest: [ring(MID, -0.4, 7.5), null], reverse: [null, box(H - 0.3, H + 0.3)], phantom: [ring(MID, -1, 9.5, false), null], shift: [null, box(-H - 0.25, -H + 0.25), box(H - 0.25, H + 0.25)], countdown: [ring(MID, -0.6, 2.5, false), ring(MID, -0.2, BLAST)],
};
for (const k of ['spikes', 'flame', 'tar', 'drop', 'vise', 'kick', 'ghostwalk']) { const [A, L] = TRAPS[k].foot, b = box(-L, L, -A, A); ZONES[k] = k === 'flame' || k === 'tar' || k === 'ghostwalk' ? [null, b] : [b, b]; }

const eyes = (m) => ({ m, gates: new Map(), folds: new Map(), seals: [], open: false, shut: Sim.prototype.shut });
const reach = (m, x, z, dx, dz, l) => Math.min(l, Sim.prototype.ray.call(eyes(m), x, z, dx, dz, l));
export function zonesOf(m, t) { // [{ kind: 'see' or 'hit', at: [x, z, x, z, …] }], outlines in metres on the floor of the maze
  const def = ZONES[t.k]; if (!def) return []; const X = mid(t.x), Z = mid(t.z), hung = HUNG.includes(t.k), [on, flip] = hung ? mountOf(m, t) : [t.d + 3 & 3, 0], ax = DIRS[t.d & 3];
  // What hangs on a wall is measured from that wall. The others are measured along the way they face.
  const out = (a, b) => { if (!hung) return [X + ax[0] * a - ax[1] * b, Z + ax[1] * a + ax[0] * b]; const [q, w] = spin(on, flip ? -a : a, b); return [X + q, Z + w]; }, list = [];
  def.forEach((s, i) => { if (!s) return; const kind = i ? 'hit' : 'see'; let at;
    if (s.box) { const [a0, a1, b0, b1] = s.box; at = [out(a0, b0), out(a1, b0), out(a1, b1), out(a0, b1)].flat(); }
    else if (s.lane) { let n = 1, x = t.x, z = t.z; while (n < 5 && !wallAt(m, x, z, t.d) && inside(m, x + ax[0], z + ax[1])) { x += ax[0]; z += ax[1]; n++; } const l = Math.min(s.lane * CELL, (n - 0.5) * CELL), p = (a, b) => [X + ax[0] * a - ax[1] * b, Z + ax[1] * a + ax[0] * b]; at = [p(-0.9, -W), p(l, -W), p(l, W), p(-0.9, W)].flat(); }
    else { const [a, b, r, walls] = s.ring, [x, z] = out(a, b), n = 64; at = []; for (let j = 0; j < n; j++) { const q = j / n * Math.PI * 2, dx = Math.sin(q), dz = Math.cos(q), l = walls ? reach(m, x, z, dx, dz, r) : r; at.push(x + dx * l, z + dz * l); } }
    list.push({ kind, at }); });
  return list;
}
// The rhythm of a trap: [what it does, seconds] in order. Empty when it has none.
const PLAIN = { laser: [['Hurts', 0.3], ['Rests', 1.4]], redline: [['Warns', 0.8], ['Burns', 1.4], ['Rests', 1.4]], mine: [['Beeps', 0.5], ['Explodes', 0.3]], tesla: [['Hums', 0.95], ['Strikes', 0.3], ['Rests', 1.7]], cryo: [['Blows', 1.3], ['Rests', 3.3]], turret: [['Aims', 0.72], ['Fires', 0.4], ['Rests', 1.05]] };
export function beatOf(k) { const T = TRAPS[k]; if (PLAIN[k]) return PLAIN[k]; if (!T?.cat || k === 'gravity' || k === 'rhythm') return []; return [['Warns', T.warn], ['Works', T.up], ['Rests', T.rest]].filter(([, s]) => s > 0); }

// ---------- is the maze fair, and how hard is the way through it? ----------
const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
export function survey(m) {
  const from = (c) => distances(m, c.x, c.z), at = (d, c) => d[c.z * m.n + c.x], s = from(m.start), locks = m.nodes.map((c) => at(s, c) >= 0), exit = at(s, m.exit) >= 0, ok = solvable(m), D = m.nodes.map(from);
  let best = null; if (ok) for (const o of orders) { const n = at(s, m.nodes[o[0]]) + at(D[o[0]], m.nodes[o[1]]) + at(D[o[1]], m.nodes[o[2]]) + at(D[o[2]], m.exit); if (!best || n < best.n) best = { n, o }; }
  const way = []; if (best) { let c = m.start; for (const q of [...best.o.map((i) => m.nodes[i]), m.exit]) { way.push(...pathTo(m, c.x, c.z, q.x, q.z)); c = q; } }
  const on = new Set(); for (let i = 0; i < way.length; i += 2) on.add(way[i + 1] * m.n + way[i]);
  let shut = 0, ends = 0; for (let i = 0; i < m.n * m.n; i++) { if (s[i] < 0) shut++; let w = 0; for (let d = 0; d < 4; d++) if (wallAt(m, i % m.n, i / m.n | 0, d)) w++; if (w === 3) ends++; }
  return { ok, exit, locks, steps: best ? best.n : -1, metres: best ? best.n * CELL : -1, way: [m.start.x, m.start.z, ...way], ends, shut, onWay: m.things.filter((t) => TRAPS[t.k] && on.has(t.z * m.n + t.x)).length, traps: m.things.filter((t) => TRAPS[t.k]).length };
}

// ---------- the Oracle's line to the Runner ----------
export function signal(s) { // 0 cut off, 5 clear
  if (!s) return 5; if (s.p.link > 0) return 5; if (jammed(s)) return 0; let v = 5;
  for (const t of s.traps) if (t.k === 'jammer' && t.hp > 0 && !(t.stun > 0)) { const d = Math.hypot(mid(t.x) - s.p.x, mid(t.z) - s.p.z); if (t.st === 1 && d < JAM) v = Math.min(v, 1); else if (d < JAM * 2) v = Math.min(v, d < JAM ? 3 : 4); }
  return s.dark > 0 ? Math.min(v, 2) : v;
}
export function legs(m, x, z, tx, tz) { // the way to a mark as straight pieces: only the corners, in metres
  const a = Math.max(0, Math.min(m.n - 1, Math.floor(x / CELL))), b = Math.max(0, Math.min(m.n - 1, Math.floor(z / CELL))), c = Math.floor(tx / CELL), d = Math.floor(tz / CELL); if (!inside(m, c, d)) return [];
  const p = pathTo(m, a, b, c, d); if (!p.length) return []; const all = [a, b, ...p], out = [mid(a), mid(b)]; for (let i = 2; i + 3 < all.length; i += 2) if ((all[i] - all[i - 2]) !== (all[i + 2] - all[i]) || (all[i + 1] - all[i - 1]) !== (all[i + 3] - all[i + 1])) out.push(mid(all[i]), mid(all[i + 1])); out.push(mid(c), mid(d)); return out;
}
export const doorState = (s) => (s.open ? ['Open', 4] : s.exit.on ? (s.exit.n >= 3 ? ['Opening', 3] : [`Bars released: ${s.exit.n} of 3`, 2]) : s.sealed.every(Boolean) ? ['Has power, not connected', 1] : ['No power', 0]);
export const objective = (s, oracle) => { if (s.training) return ''; const open = s.sealed.filter(Boolean).length, lit = s.lit.filter(Boolean).length; if (s.open) return 'Run through the final door'; if (s.exit.on && s.exit.n === 1 && oracle && s.exit.read < 3) return 'Send the signs from the terminal to the Oracle'; if (s.exit.on) return `Hold out at the final door: ${s.exit.n} of 3 bars released`; if (open === 3) return 'Connect the final door'; if (lit < 3) return `Wake the locks: ${lit} of 3`; const wait = 3 - open; return wait > 1 ? (oracle ? `The Oracle is opening the locks: ${open} of 3` : `Wait for the locks to open: ${open} of 3`) : oracle ? 'The Oracle is opening the last lock' : 'Wait for the last lock to open'; };
