// The computer's part in a round: it checks what the others ask for, plays the Oracle or the Architect when nobody does, and listens to a human Oracle when it plays the Runner.
import { TOOLS, TRAPS, TROUBLE, AMBUSHES, ENERGY, CHARGES, WEAPONS, CELL, DIRS, distances, wallAt, inside, jammed, rng } from './rules.mjs';
const mid = (c) => (c + 0.5) * CELL, cellOf = (v) => Math.floor(v / CELL), far = (a, b, x, z) => Math.hypot(a - x, b - z);
export const LEFT = 0, RIGHT = 1, AHEAD = 2, BACK = 3, STOP = 4, DANGER = 5, TRAP = 6, ENEMY = 7, CLEAR = 8;

// ---------- may they do that now? ----------
// The computer that runs the round keeps its own count. A little slack covers the way the messages take.
export class Permit {
  constructor(now = 0, late = false) { this.ready = Object.fromEntries(Object.keys(TOOLS).map((k) => [k, late ? now : now + TOOLS[k].first])); this.energy = late ? 100 : ENERGY; this.ambushes = AMBUSHES; this.at = now; }
  take(role, k, now, kit) {
    if (role === 'oracle') { if (!Object.hasOwn(TOOLS, k) || !kit.tools.includes(k) || now < this.ready[k] - 1.2) return false; this.ready[k] = Math.max(now, this.ready[k]) + TOOLS[k].wait; return true; }
    if (role !== 'architect' || !Object.hasOwn(TROUBLE, k) || (k === 'mortar' && !kit.mortar) || (k === 'ambush' && this.ambushes < 1)) return false;
    this.energy = Math.min(100, this.energy + Math.max(0, now - this.at) * CHARGES); this.at = now; const cost = TROUBLE[k][1]; if (this.energy < cost - 4) return false; this.energy -= cost; if (k === 'ambush') this.ambushes--; return true;
  }
}

// ---------- the way ahead ----------
export function route(sim, max = 99) { // cells from the Runner to the next thing to do, with its place at the end
  const m = sim.m, n = m.n, p = sim.p, x = Math.max(0, Math.min(n - 1, cellOf(p.x))), z = Math.max(0, Math.min(n - 1, cellOf(p.z))); let best = null;
  const ends = m.nodes.map((q, i) => ({ ...q, i })).filter((q) => !sim.lit[q.i]); if (!ends.length) ends.push({ ...m.exit, i: 3 });
  for (const q of ends) { const f = distances(m, q.x, q.z), d = f[z * n + x]; if (d >= 0 && (!best || d < best.d)) best = { q, f, d }; } if (!best) return null;
  const cells = [[x, z]]; let a = x, b = z; while (best.f[b * n + a] > 0 && cells.length < max) { const d = [0, 1, 2, 3].find((q) => inside(m, a + DIRS[q][0], b + DIRS[q][1]) && !wallAt(m, a, b, q) && best.f[(b + DIRS[q][1]) * n + a + DIRS[q][0]] === best.f[b * n + a] - 1); if (d === undefined) break; a += DIRS[d][0]; b += DIRS[d][1]; cells.push([a, b]); }
  return { goal: best.q, cells, open: sim.m.nodes.length };
}
export const side = (p, dx, dz) => { const ahead = -(dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)), right = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw); return Math.abs(ahead) >= Math.abs(right) ? (ahead >= 0 ? AHEAD : BACK) : right > 0 ? RIGHT : LEFT; };
const HARM = new Set(Object.keys(TRAPS).filter((k) => TRAPS[k].dmg > 0 || ['laser', 'redline', 'blade', 'turret', 'mine', 'gas', 'tesla', 'saw', 'cryo', 'tar', 'tether', 'stasis'].includes(k)));

// ---------- the computer Oracle ----------
// It sees what a human Oracle sees on the map. It marks the next goal, says where to turn, warns, and uses its three tools. It never talks over a jammer.
export class Guide {
  constructor(kit) { this.tools = kit.tools; this.last = -9; this.said = {}; this.warned = new Map(); this.goal = ''; this.markAt = -99; this.cell = ''; this.next = 0; this.busy = false; }
  step(sim, permit, kit) { // gives back what it does now: ['call', i], ['ping', kind, x, z, id], ['act', tool, x, z]
    const t = sim.t, p = sim.p, out = []; if (t < this.next || sim.state !== 'run') return out; this.next = t + 0.25; const R = route(sim); if (!R) return out;
    const use = (k, x = 0, z = 0) => { if (this.tools.includes(k) && permit.take('oracle', k, t, kit)) { out.push(['act', k, x, z]); return true; } return false; }, near = sim.enemies.filter((e) => e.hunt > 0 && !(e.stun > 1) && far(e.x, e.z, p.x, p.z) < 9);
    // --- tools go through even when the line is cut
    if (p.hp < 45) use('heal'); if (p.hp < 30 && near.length) use('ward'); if (near.length > 1 && p.hp < 80) use('pulse', cellOf(near[0].x), cellOf(near[0].z)) || use('smite', cellOf(near[0].x), cellOf(near[0].z));
    const W = p.guns.reduce((a, w) => a + (p.ammo[w][0] + p.ammo[w][1]) / (WEAPONS[w].mag + WEAPONS[w].spare), 0) / p.guns.length, spot = R.cells[Math.min(2, R.cells.length - 1)]; if (t > 25 && (p.hp < 50 || W < 0.3) && !sim.drops.some((d) => far(d.x, d.z, p.x, p.z) < CELL * 3)) use('supply', ...spot); if (!near.length && R.cells.length > 9) use('surge');
    if (t > 6 && R.cells.slice(1, 4).some(([x, z]) => sim.traps.some((q) => q.x === x && q.z === z && q.hp > 0 && !(q.seen > 0)))) use('scan');
    if (jammed(sim) || sim.dark > 0 || t < 1.5) return out; // cut off, or blind: a human Oracle has lost the Runner now too
    const say = (i, gap, key = i) => { if (t - this.last < 1.8 || t - (this.said[key] ?? -99) < gap) return false; this.last = t; this.said[key] = t; out.push(['call', i]); return true; }, warn = (key, gap) => { if (t - (this.warned.get(key) ?? -99) < gap) return false; this.warned.set(key, t); return true; };
    // --- first what can hurt
    const foe = near.concat(sim.enemies.filter((e) => !(e.hunt > 0) && R.cells.slice(1, 4).some(([x, z]) => x === cellOf(e.x) && z === cellOf(e.z)))).find((e) => t - (this.warned.get('e' + e.id) ?? -99) > 16); if (foe && say(ENEMY, 5)) { warn('e' + foe.id, 0); this.busy = true; out.push(['ping', 'enemy', foe.x, foe.z, foe.id]); return out; }
    if (R.cells.length > 1) { const trap = sim.traps.find((q) => q.hp > 0 && !(q.stun > 1) && HARM.has(q.k) && R.cells.slice(1, 3).some(([x, z]) => q.x === x && q.z === z) && t - (this.warned.get('t' + q.i) ?? -99) > 15); if (trap && say(TRAP, 3)) { warn('t' + trap.i, 0); out.push(['ping', 'danger', mid(trap.x), mid(trap.z), 0]); return out; } }
    if (this.busy && !near.length) { if (say(CLEAR, 12)) { this.busy = false; return out; } }
    // --- then the way
    const key = R.goal.i + ''; if (key !== this.goal || t - this.markAt > 25) { this.goal = key; this.markAt = t; out.push(['ping', 'goal', mid(R.goal.x), mid(R.goal.z), 0]); }
    if (R.cells.length > 1 && !near.length) { const [[x, z], [a, b]] = R.cells, ways = [0, 1, 2, 3].filter((d) => !wallAt(sim.m, x, z, d) && inside(sim.m, x + DIRS[d][0], z + DIRS[d][1])).length, w = side(p, a - x, b - z), here = `${x},${z},${key}`; if (here !== this.cell && far(p.x, p.z, mid(x), mid(z)) < 1.7 && (ways > 2 || w === BACK)) { if (t - this.last > 1.8 && (w !== AHEAD || ways > 2)) { this.cell = here; say(w, w === BACK ? 5 : w === AHEAD ? 5 : 1.5); } } }
    return out;
  }
  ask(sim) { const R = route(sim); this.markAt = -99; this.cell = ''; this.last = -9; if (!R || R.cells.length < 2) return []; const [[x, z], [a, b]] = R.cells; this.last = sim.t; return [['call', side(sim.p, a - x, b - z)], ['ping', 'goal', mid(R.goal.x), mid(R.goal.z), 0]]; }
}

// ---------- the computer Architect ----------
// After building it keeps making trouble, with the energy a human has, but slower, and it lets go of a Runner who is nearly down.
export class Trouble {
  constructor(seed) { this.r = rng(seed ^ 0x51ab); this.next = 38 + this.r() * 14; }
  step(sim, permit, kit) {
    const t = sim.t, p = sim.p; if (t < this.next || sim.state !== 'run') return []; const near = sim.enemies.filter((e) => e.hunt > 0 && far(e.x, e.z, p.x, p.z) < 12).length;
    if (p.hp < 45 || p.safe > 0 || near > 2) { this.next = t + 6; return []; }
    const n = sim.m.n, x = cellOf(p.x), z = cellOf(p.z), all = []; if (near < 2 && inside(sim.m, x, z)) { const f = distances(sim.m, x, z), spots = []; f.forEach((d, k) => { if (d >= 3 && d <= 5 && far(mid(k % n), mid(k / n | 0), p.x, p.z) > CELL * 2.4) spots.push(k); }); if (spots.length) { const k = spots[this.r() * spots.length | 0]; all.push(['ambush', k % n, k / n | 0]); } }
    if (!(sim.dark > 0)) all.push(['dark', 0, 0]); if (near === 1 && p.hp > 70) all.push(['frenzy', 0, 0]); const R = route(sim, 6); if (R?.cells.slice(1).some(([a, b]) => sim.traps.some((q) => q.x === a && q.z === b && q.hp > 0))) all.push(['over', 0, 0]);
    const pick = all.length && all[this.r() * all.length | 0]; if (!pick || !permit.take('architect', pick[0], t, kit)) { this.next = t + 5; return []; } this.next = t + 34 + this.r() * 22; return [['act', ...pick]];
  }
}

// ---------- the computer Runner listens ----------
export function heed(sim, kind, a, b) { // a call or a mark from a human Oracle. Gives back what the Runner says to it
  if (kind === 'call') { if (a === STOP) { sim.waitTill = sim.t + 3; return 'The Runner waits'; } if (a !== DANGER && a !== TRAP && a !== ENEMY) sim.waitTill = 0; return ''; }
  const i = sim.m.nodes.findIndex((q, k) => !sim.lit[k] && far(mid(q.x), mid(q.z), a, b) < CELL * 0.8); if (i < 0) return ''; sim.wish = i; sim.waitTill = 0; return `The Runner goes for lock ${i + 1}`;
}
