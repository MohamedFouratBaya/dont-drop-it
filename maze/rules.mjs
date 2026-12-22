// Dead End: the maze, the traps, the enemies and the fight. No drawing here, so it also runs in Node for tests.
// The maze is a grid of square cells. Walls stand on the lines between cells:
//   h[z * n + x]        the wall on the north side of cell (x, z), for z from 0 to n
//   v[z * (n + 1) + x]  the wall on the west side of cell (x, z), for x from 0 to n
// 0 is open, 1 a wall, 2 a phantom wall that looks real but can be walked through.
export const CELL = 4, WALL = 0.5, HIGH = 3.4, DT = 1 / 60;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // north, east, south, west

// ---------- what the Architect can place ----------
export const TRAPS = {
  laser: { name: 'Tripwire', cost: 2, turn: true, about: 'A faint laser at ankle height. Hurts anyone who does not jump it.' },
  sweep: { name: 'Sweeper', cost: 3, about: 'A bright beam that spins around the cell. Jump as it passes.' },
  spikes: { name: 'Spikes', cost: 2, about: 'Hidden in the floor. They shoot up a moment after someone steps on them.' },
  flame: { name: 'Flame vent', cost: 3, about: 'Fire bursts from the floor, stops, then bursts again.' },
  blade: { name: 'Pendulum', cost: 3, turn: true, about: 'A heavy axe that swings across the corridor.' },
  turret: { name: 'Turret', cost: 4, about: 'Shoots the Runner on sight. Can be destroyed.' },
  mine: { name: 'Mine', cost: 2, about: 'Beeps, then explodes. Hurts enemies too, and can be shot.' },
  gas: { name: 'Gas leak', cost: 3, about: 'A cloud that chokes anyone who stays in it.' },
  tar: { name: 'Tar', cost: 1, about: 'Slows the Runner to a crawl.' },
  gate: { name: 'Gate', cost: 2, turn: true, about: 'A steel gate that opens and closes by itself.' },
  recall: { name: 'Recall pad', cost: 5, max: 1, about: 'Sends the Runner back to the start. Works once.' },
};
export const ENEMIES = {
  skitter: { name: 'Skitter', cap: 1, hp: 40, speed: 4.5, r: 0.5, h: 0.95, dmg: 8, range: 1.5, wait: 0.9, wind: 0.28, about: 'Fast, weak and always in a hurry.' },
  seeker: { name: 'Seeker', cap: 1, hp: 55, speed: 3, r: 0.5, h: 2.1, low: 1.1, dmg: 10, range: 15, wait: 1.9, wind: 0.5, about: 'Floats at a distance and fires slow bolts.' },
  brute: { name: 'Brute', cap: 2, hp: 230, speed: 2.3, r: 0.75, h: 2.5, dmg: 32, range: 2.4, wait: 1.7, wind: 0.75, about: 'Slow, armoured and hits like a truck.' },
};
export const RIFT = { name: 'Rift', cap: 3, count: 3, about: 'Opens when the Runner comes close and lets three Skitters through.' };
export const WEAPONS = [
  { id: 'arc', name: 'Arclight', about: 'Coil rifle. Hold to fire.', dmg: 13, rate: 0.105, mag: 32, spare: 128, reload: 1.6, spread: 0.016, pellets: 1, reach: 60, auto: true, kick: 0.011, sight: 0.17, steady: 0.2 },
  { id: 'maul', name: 'Mauler', about: 'Eight-bolt scattergun. Best up close.', dmg: 11, rate: 0.78, mag: 6, spare: 24, reload: 2.1, spread: 0.075, pellets: 8, reach: 18, kick: 0.05, sight: 0.2, steady: 0.62 },
  { id: 'needle', name: 'Needle', about: 'Rail pistol. One bolt goes through everything in line.', dmg: 78, rate: 0.95, mag: 4, spare: 16, reload: 1.9, spread: 0, pellets: 1, reach: 90, through: true, kick: 0.04, sight: 0.24, steady: 1 },
];
// sight: seconds to bring the weapon up to the eye; steady: how much of the spread is left once it is there
export const SIZES = { small: 9, medium: 12, large: 15 };
export const THEMES = ['monolith', 'temple', 'neon', 'garden', 'frost', 'inferno'];
export const OPTIONS = { // what the host can choose
  build: [60, 120, 180, 300], run: [180, 300, 480, 720], size: Object.keys(SIZES), enemies: [6, 12, 18, 24], traps: [15, 25, 40, 60], lives: [1, 3, 5], theme: THEMES,
};
export const DEFAULTS = { build: 180, run: 480, size: 'medium', enemies: 12, traps: 25, lives: 3, theme: 'monolith' };
export const cleanSet = (s) => Object.fromEntries(Object.entries(OPTIONS).map(([k, list]) => [k, list.includes(s?.[k]) ? s[k] : DEFAULTS[k]]));

export const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- the maze ----------
export function empty(n) {
  const m = { n, h: new Array(n * (n + 1)).fill(0), v: new Array(n * (n + 1)).fill(0), start: { x: n >> 1, z: n - 1 }, exit: { x: n >> 1, z: 0, d: 0 }, nodes: [{ x: 1, z: n >> 1 }, { x: n - 2, z: n >> 1 }, { x: n >> 1, z: n >> 2 }], things: [] };
  for (let i = 0; i < n; i++) { m.h[i] = m.h[n * n + i] = 1; m.v[i * (n + 1)] = m.v[i * (n + 1) + n] = 1; }
  return m;
}
export const inside = (m, x, z) => x >= 0 && z >= 0 && x < m.n && z < m.n;
export const edge = (m, x, z, d) => (d === 0 ? ['h', z * m.n + x] : d === 2 ? ['h', (z + 1) * m.n + x] : d === 3 ? ['v', z * (m.n + 1) + x] : ['v', z * (m.n + 1) + x + 1]);
export const wallAt = (m, x, z, d) => { const [k, i] = edge(m, x, z, d); return m[k][i]; };
export const rim = (m, x, z, d) => !inside(m, x + DIRS[d][0], z + DIRS[d][1]);
export function distances(m, x, z, closed) { // steps to every cell; closed(x, z, d) can block more edges
  const dist = new Int16Array(m.n * m.n).fill(-1), queue = [z * m.n + x]; dist[queue[0]] = 0;
  for (let q = 0; q < queue.length; q++) {
    const c = queue[q], cx = c % m.n, cz = c / m.n | 0;
    for (let d = 0; d < 4; d++) {
      const nx = cx + DIRS[d][0], nz = cz + DIRS[d][1], i = nz * m.n + nx;
      if (!inside(m, nx, nz) || dist[i] >= 0 || wallAt(m, cx, cz, d) || closed?.(cx, cz, d)) continue;
      dist[i] = dist[c] + 1; queue.push(i);
    }
  }
  return dist;
}
// The Runner must always be able to reach the exit and all three locks without walking through a phantom wall.
export function solvable(m) { const d = distances(m, m.start.x, m.start.z), at = (c) => d[c.z * m.n + c.x] >= 0; return at(m.exit) && m.nodes.every(at); }
export const thingAt = (m, x, z) => m.things.find((t) => t.x === x && t.z === z);
export function taken(m, x, z) { return (m.start.x === x && m.start.z === z) || (m.exit.x === x && m.exit.z === z) || m.nodes.some((c) => c.x === x && c.z === z) || !!thingAt(m, x, z); }
export const spent = (m) => m.things.reduce((a, t) => a + (TRAPS[t.k]?.cost || 0), 0);
export const crowd = (m) => m.things.reduce((a, t) => a + (ENEMIES[t.k]?.cap || (t.k === 'rift' ? RIFT.cap : 0)), 0);
export function canPlace(m, set, k, x, z) { // returns why not, or ''
  if (!inside(m, x, z)) return 'Place it inside the maze';
  if (taken(m, x, z)) return 'That cell is taken';
  if (Math.abs(x - m.start.x) + Math.abs(z - m.start.z) < 2) return 'Too close to the start';
  if (TRAPS[k]) { if (spent(m) + TRAPS[k].cost > set.traps) return 'Not enough trap points left'; if (TRAPS[k].max && m.things.filter((t) => t.k === k).length >= TRAPS[k].max) return 'Only one of these per maze'; }
  const cap = ENEMIES[k]?.cap || (k === 'rift' ? RIFT.cap : 0); if (cap && crowd(m) + cap > set.enemies) return 'The enemy limit is reached';
  return '';
}

// A maze made by the computer: used when nobody is the Architect, and as a starting point for one.
export function generate(n, seed, loops = 0.14) {
  const r = rng(seed), m = empty(n); m.h.fill(1); m.v.fill(1);
  const seen = new Set(), stack = [[r() * n | 0, r() * n | 0]]; seen.add(stack[0][1] * n + stack[0][0]);
  while (stack.length) {
    const [x, z] = stack.at(-1), ways = [0, 1, 2, 3].filter((d) => inside(m, x + DIRS[d][0], z + DIRS[d][1]) && !seen.has((z + DIRS[d][1]) * n + x + DIRS[d][0]));
    if (!ways.length) { stack.pop(); continue; }
    const d = ways[r() * ways.length | 0], [k, i] = edge(m, x, z, d); m[k][i] = 0; seen.add((z + DIRS[d][1]) * n + x + DIRS[d][0]); stack.push([x + DIRS[d][0], z + DIRS[d][1]]);
  }
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) for (const d of [1, 2]) if (!rim(m, x, z, d) && r() < loops) { const [k, i] = edge(m, x, z, d); m[k][i] = 0; }
  const d = distances(m, m.start.x, m.start.z), far = [...d.keys()].sort((a, b) => d[b] - d[a]), nodes = [];
  m.exit = { x: r() * n | 0, z: 0, d: 0 };
  for (const c of far) { const x = c % n, z = c / n | 0; if (nodes.length < 3 && !taken({ ...m, nodes }, x, z) && nodes.every((q) => Math.abs(q.x - x) + Math.abs(q.z - z) >= n * 0.5)) nodes.push({ x, z }); }
  for (const c of far) { const x = c % n, z = c / n | 0; if (nodes.length < 3 && !taken({ ...m, nodes }, x, z)) nodes.push({ x, z }); }
  m.nodes = nodes; return m;
}
export function populate(m, set, seed) { // spend whatever is left on traps and enemies, spread over the maze
  const r = rng(seed + 77), tk = Object.keys(TRAPS), open = (x, z, d) => !wallAt(m, x, z, d);
  for (let tries = 0; tries < 900 && (spent(m) < set.traps || crowd(m) < set.enemies); tries++) {
    const x = r() * m.n | 0, z = r() * m.n | 0, foe = r() < 0.45, k = foe ? ['skitter', 'skitter', 'seeker', 'seeker', 'brute', 'rift'][r() * 6 | 0] : tk[r() * tk.length | 0];
    if (canPlace(m, set, k, x, z) || (foe && Math.abs(x - m.start.x) + Math.abs(z - m.start.z) < 5)) continue;
    const ns = open(x, z, 0) && open(x, z, 2), ew = open(x, z, 1) && open(x, z, 3); let d = r() * 4 | 0;
    if (k === 'laser' || k === 'blade') { if (ns === ew) continue; d = ns ? 0 : 1; }
    if (k === 'gate') { if (rim(m, x, z, d) || !open(x, z, d)) continue; }
    if (ENEMIES[k]) { const ways = [0, 1, 2, 3].filter((q) => open(x, z, q)); d = ways[r() * ways.length | 0] ?? 0; }
    m.things.push({ k, x, z, d });
  }
  return m;
}
// Mazes arrive from another computer: rebuild them from checked numbers only.
export function cleanMaze(a, n, set) {
  const m = empty(n), int = (v, hi) => Number.isInteger(v) && v >= 0 && v < hi, cell = (c) => c && int(c.x, n) && int(c.z, n);
  for (const k of ['h', 'v']) if (Array.isArray(a?.[k]) && a[k].length === m[k].length) a[k].forEach((q, i) => { const edge = k === 'h' ? i < n || i >= n * n : i % (n + 1) === 0 || i % (n + 1) === n; m[k][i] = edge ? 1 : q === 1 || q === 2 ? q : 0; });
  if (cell(a?.start)) m.start = { x: a.start.x, z: a.start.z };
  if (cell(a?.exit) && int(a.exit.d, 4) && rim(m, a.exit.x, a.exit.z, a.exit.d)) m.exit = { x: a.exit.x, z: a.exit.z, d: a.exit.d };
  if (Array.isArray(a?.nodes) && a.nodes.length === 3 && a.nodes.every(cell)) m.nodes = a.nodes.map((c) => ({ x: c.x, z: c.z }));
  for (const t of Array.isArray(a?.things) ? a.things.slice(0, 300) : []) if (cell(t) && int(t.d, 4) && (Object.hasOwn(TRAPS, t.k) || Object.hasOwn(ENEMIES, t.k) || t.k === 'rift') && !canPlace(m, set, t.k, t.x, t.z)) m.things.push({ k: t.k, x: t.x, z: t.z, d: t.d });
  return m;
}

// ---------- the run ----------
const mid = (c) => (c + 0.5) * CELL, cellOf = (v) => Math.floor(v / CELL), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const gateShut = (t, g) => (t + g.x * 1.7 + g.z * 2.3) % 6 > 3.6;
export const flameOn = (t, g) => (t + g.x * 1.3 + g.z * 0.7) % 4 < 1.4;
export const bladeAt = (t, g) => Math.sin(t * 2.1 + g.x + g.z) * 1.05; // angle
export const sweepAt = (t, g) => t * 1.7 + g.x;
export const HOLD = 1.1; // seconds to hold a lock

export class Sim {
  constructor(maze, set, seed = 1, { oracle = true, training = false } = {}) {
    Object.assign(this, { m: maze, set, oracle, training, r: rng(seed), t: 0, left: set.run, state: 'run', events: [], bolts: [], nextId: 1, open: false, dark: 0, frenzy: 0, kills: 0, taken: 0, sealed: [false, false, false], lit: [false, false, false], auto: [0, 0, 0] });
    this.traps = maze.things.filter((t) => TRAPS[t.k]).map((t, i) => ({ ...t, i, st: 0, at: 0, hp: t.k === 'turret' ? 60 : 1, seen: 0, stun: 0 }));
    this.rifts = maze.things.filter((t) => t.k === 'rift').map((t) => ({ ...t, left: RIFT.count, at: 0, on: false }));
    this.gates = new Map(); for (const g of this.traps) if (g.k === 'gate') this.gates.set(edge(maze, g.x, g.z, g.d).join(), g);
    const [k, i] = edge(maze, maze.exit.x, maze.exit.z, maze.exit.d); this.door = k + ',' + i;
    this.enemies = maze.things.filter((t) => ENEMIES[t.k]).map((t) => this.make(t.k, mid(t.x), mid(t.z), t.d));
    this.items = this.scatter(); this.drops = [];
    this.p = { hp: 100, lives: set.lives, stamina: 1, w: 0, ammo: WEAPONS.map((w) => [w.mag, w.spare]), cool: 0, reload: 0, hold: 0, slow: 0, blade: 0, bloom: 0, aim: 0, in: {}, step: 0, safe: 0 };
    this.back = { ...maze.start }; this.toStart();
  }
  make(k, x, z, d = 0) { const e = ENEMIES[k]; return { id: this.nextId++, k, x, z, hp: e.hp, yaw: Math.atan2(DIRS[d][0], DIRS[d][1]), d, hunt: 0, wind: 0, wait: 0.6, stun: 0, hurt: 0, walk: 0 }; }
  scatter() { // first aid and ammunition in the corners the Architect left free
    const r = this.r, n = this.m.n, out = []; const want = this.training ? 2 : Math.round(n * 0.75);
    for (let i = 0; i < 400 && out.length < want; i++) { const x = r() * n | 0, z = r() * n | 0; if (taken(this.m, x, z) || out.some((q) => Math.abs(q.x - x) + Math.abs(q.z - z) < 3)) continue; out.push({ k: out.length % 5 < 2 ? 'health' : 'ammo', x, z, got: false }); }
    return out;
  }
  toStart() { // face down the longest way out of the cell
    const p = this.p, c = this.back, ways = [0, 1, 2, 3].map((d) => { let k = 0; while (k < this.m.n && !wallAt(this.m, c.x + DIRS[d][0] * k, c.z + DIRS[d][1] * k, d)) k++; return k; }), d = ways.indexOf(Math.max(...ways));
    Object.assign(p, { x: mid(c.x), z: mid(c.z), y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.atan2(-DIRS[d][0], -DIRS[d][1]), pitch: 0, safe: 2.5 });
  }
  emit(k, x = 0, z = 0, v = 0) { this.events.push([k, Math.round(x * 100) / 100, Math.round(z * 100) / 100, typeof v === 'number' ? Math.round(v * 100) / 100 : v]); }
  shut(k, i, ghosts) { // is this edge closed right now? ghosts: phantom walls count too
    const w = this.m[k][i]; if (w === 1) return !(this.open && k + ',' + i === this.door); if (w === 2) return ghosts;
    const g = this.gates.get(k + ',' + i); return !!g && !g.stun && gateShut(this.t, g);
  }

  // How far a straight line gets before a wall. dx, dz is a unit direction.
  ray(x, z, dx, dz, max, ghosts = true) {
    let cx = cellOf(x), cz = cellOf(z); const n = this.m.n, sx = Math.sign(dx), sz = Math.sign(dz);
    let tx = sx ? ((cx + (sx > 0 ? 1 : 0)) * CELL - x) / dx : Infinity, tz = sz ? ((cz + (sz > 0 ? 1 : 0)) * CELL - z) / dz : Infinity;
    for (let i = 0; i < n * 3; i++) {
      if (!inside(this.m, cx, cz)) return Math.min(max, tx, tz);
      if (Math.min(tx, tz) > max) return max;
      if (tx < tz) { if (this.shut('v', cz * (n + 1) + cx + (sx > 0 ? 1 : 0), ghosts)) return Math.max(0, tx - WALL / 2 / Math.abs(dx)); cx += sx; tx += CELL / Math.abs(dx); }
      else { if (this.shut('h', (cz + (sz > 0 ? 1 : 0)) * n + cx, ghosts)) return Math.max(0, tz - WALL / 2 / Math.abs(dz)); cz += sz; tz += CELL / Math.abs(dz); }
    }
    return max;
  }
  sees(ax, az, bx, bz, max = 24) { const d = Math.hypot(bx - ax, bz - az); return d < 0.01 || (d < max && this.ray(ax, az, (bx - ax) / d, (bz - az) / d, d) >= d - 0.05); }

  bump(o, r, ghosts) { // push a circle out of the walls around it
    const n = this.m.n, cx = cellOf(o.x), cz = cellOf(o.z), W = WALL / 2; let hit = false;
    const push = (x0, z0, x1, z1) => {
      const qx = clamp(o.x, x0, x1), qz = clamp(o.z, z0, z1), dx = o.x - qx, dz = o.z - qz, d = Math.hypot(dx, dz); if (d >= r) return; hit = true;
      if (d > 1e-6) { o.x = qx + dx / d * r; o.z = qz + dz / d * r; return; }
      const a = [o.x - x0 + r, x1 - o.x + r, o.z - z0 + r, z1 - o.z + r], i = a.indexOf(Math.min(...a)); if (i === 0) o.x = x0 - r; else if (i === 1) o.x = x1 + r; else if (i === 2) o.z = z0 - r; else o.z = z1 + r;
    };
    for (let z = Math.max(0, cz - 1); z <= Math.min(n - 1, cz + 1); z++) for (let x = Math.max(0, cx - 1); x <= Math.min(n - 1, cx + 1); x++) {
      if (this.shut('h', z * n + x, ghosts)) push(x * CELL - W, z * CELL - W, (x + 1) * CELL + W, z * CELL + W);
      if (z === n - 1 && this.shut('h', n * n + x, ghosts)) push(x * CELL - W, n * CELL - W, (x + 1) * CELL + W, n * CELL + W);
      if (this.shut('v', z * (n + 1) + x, ghosts)) push(x * CELL - W, z * CELL - W, x * CELL + W, (z + 1) * CELL + W);
      if (x === n - 1 && this.shut('v', z * (n + 1) + n, ghosts)) push(n * CELL - W, z * CELL - W, n * CELL + W, (z + 1) * CELL + W);
    }
    for (const c of this.m.nodes) if (!this.training) { const dx = o.x - mid(c.x), dz = o.z - mid(c.z), d = Math.hypot(dx, dz), R = r + 0.5; if (d < R && d > 1e-6) { o.x += dx / d * (R - d) - dz / d * 0.02; o.z += dz / d * (R - d) + dx / d * 0.02; } } // slides around it
    return hit;
  }

  hurt(v, x = this.p.x, z = this.p.z, why = '') {
    const p = this.p; if (p.safe > 0 || this.state !== 'run') return;
    p.hp -= v; this.taken += v; this.emit('hurt', x, z, v); if (p.hp > 0) return;
    if (this.training) { p.hp = 100; return; }
    p.lives--; this.emit('died', p.x, p.z, why);
    if (p.lives <= 0) { p.hp = 0; this.finish('lost', 'The Runner ran out of lives'); return; }
    p.hp = 100; p.reload = 0; p.ammo.forEach((a, i) => { a[0] = WEAPONS[i].mag; a[1] = Math.max(a[1], WEAPONS[i].spare >> 1); }); this.toStart(); for (const e of this.enemies) e.hunt = 0;
  }
  finish(state, why) { if (this.state === 'run') { this.state = state; this.why = why; this.emit(state, this.p.x, this.p.z); } }
  hitEnemy(e, v, head) {
    e.hp -= v; e.hurt = 0.12; e.hunt = Math.max(e.hunt, 9); this.emit('hit', e.x, e.z, head ? 1 : 0);
    if (e.hp <= 0) { this.enemies = this.enemies.filter((q) => q !== e); this.kills++; this.emit('kill', e.x, e.z, e.k); if (this.r() < 0.3) this.drops.push({ k: this.r() < 0.4 ? 'health' : 'ammo', x: e.x, z: e.z }); if (this.training) this.enemies.push(this.make(e.k, mid(this.r() * this.m.n | 0), mid(this.r() * this.m.n | 0))); }
  }
  explode(x, z, reach = 2.8, v = 42) {
    this.emit('boom', x, z); const d = Math.hypot(this.p.x - x, this.p.z - z); if (d < reach && this.sees(x, z, this.p.x, this.p.z)) this.hurt(v * (1 - d / reach * 0.6), x, z, 'mine');
    for (const e of [...this.enemies]) { const q = Math.hypot(e.x - x, e.z - z); if (q < reach) this.hitEnemy(e, 90 * (1 - q / reach * 0.5)); }
    for (const t of this.traps) if (t.k === 'mine' && t.st < 2 && Math.hypot(mid(t.x) - x, mid(t.z) - z) < reach && Math.hypot(mid(t.x) - x, mid(t.z) - z) > 0.1) { t.st = 1; t.at = Math.min(t.at || 0.15, 0.15); }
  }

  fire() {
    const p = this.p, w = WEAPONS[p.w]; if (p.cool > 0 || p.reload > 0 || p.blade > 0) return;
    if (!p.ammo[p.w][0]) { this.reload(); if (!p.reload) { this.emit('dry', p.x, p.z); p.cool = 0.35; } return; }
    p.ammo[p.w][0]--; p.cool = w.rate; const ends = [], spread = w.spread * (1 + p.bloom) * (1 - (p.aim || 0) * (1 - w.steady)) * (Math.hypot(p.vx, p.vz) > 6 ? 1.6 : 1);
    for (let i = 0; i < w.pellets; i++) {
      const yaw = p.yaw + (this.r() - 0.5) * 2 * spread, pitch = p.pitch + (this.r() - 0.5) * 2 * spread, dx = -Math.sin(yaw), dz = -Math.cos(yaw), c = Math.cos(pitch), up = Math.sin(pitch), eye = p.y + 1.62;
      let far = this.ray(p.x, p.z, dx, dz, w.reach) / Math.max(0.05, c); if (up < 0) far = Math.min(far, -eye / up);
      const marks = [];
      const test = (o, x, z, r, low, high) => { const ox = x - p.x, oz = z - p.z, t = ox * dx + oz * dz; if (t < 0.1) return; const off = Math.abs(ox * dz - oz * dx); if (off > r) return; const s = Math.max(0.05, t - Math.sqrt(r * r - off * off) * 0.8) / c, y = eye + up * s; if (s < far && y > low && y < high) marks.push({ s, o, head: y > low + (high - low) * 0.74 }); };
      for (const e of this.enemies) { const k = ENEMIES[e.k]; test(e, e.x, e.z, k.r * 1.1, k.low || 0, k.h); }
      for (const t of this.traps) { if (t.k === 'mine' && t.st < 2) test(t, mid(t.x), mid(t.z), 0.45, 0, 0.4); if (t.k === 'turret' && t.hp > 0) test(t, mid(t.x), mid(t.z), 0.5, 0, 1.6); }
      marks.sort((a, b) => a.s - b.s);
      for (const q of marks) {
        const v = w.dmg * (w.id === 'maul' ? clamp(1.35 - q.s / 16, 0.35, 1) : 1) * (q.head && q.o.id ? 1.6 : 1);
        if (q.o.id) { if (q.o.hp > 0) this.hitEnemy(q.o, v, q.head); } else if (q.o.k === 'mine') { q.o.st = 1; q.o.at = 0.02; } else { q.o.hp -= v; this.emit('hit', mid(q.o.x), mid(q.o.z), 0); if (q.o.hp <= 0) this.emit('boom', mid(q.o.x), mid(q.o.z)); }
        if (!w.through) { far = q.s; break; }
      }
      ends.push([p.x + dx * c * far, eye + up * far, p.z + dz * c * far].map((q) => Math.round(q * 100) / 100));
    }
    p.bloom = Math.min(1.6, p.bloom + (w.auto ? 0.16 : 0)); this.emit('shot', p.x, p.z, [p.w, ends]);
    for (const e of this.enemies) if (Math.hypot(e.x - p.x, e.z - p.z) < 11 && this.near(e) < 5) e.hunt = Math.max(e.hunt, 5); // they hear it
  }
  reload() { const p = this.p, w = WEAPONS[p.w], a = p.ammo[p.w]; if (p.reload > 0 || a[0] === w.mag || !a[1]) return; p.reload = w.reload; this.emit('reload', p.x, p.z, p.w); }
  slash() { // the blade needs no ammunition
    const p = this.p; if (p.blade > 0) return; p.blade = 0.55; p.reload = 0; this.emit('slash', p.x, p.z);
    for (const e of [...this.enemies]) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d < 2.5 && (d < 0.8 || (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.55) && this.sees(p.x, p.z, e.x, e.z)) { this.hitEnemy(e, 45); e.x += dx / (d || 1) * 0.5; e.z += dz / (d || 1) * 0.5; e.wind = 0; } }
    for (const t of this.traps) if (t.k === 'turret' && t.hp > 0 && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 2.3) { t.hp -= 45; this.emit('hit', mid(t.x), mid(t.z), 0); if (t.hp <= 0) this.emit('boom', mid(t.x), mid(t.z)); }
  }
  near(e) { return this.flow?.[cellOf(e.z) * this.m.n + cellOf(e.x)] ?? 99; }

  // ---------- help from above, trouble from the Architect ----------
  power(k, x = 0, z = 0) {
    if (this.state !== 'run') return; const wx = mid(x), wz = mid(z), ok = inside(this.m, x, z);
    if (k === 'scan') { for (const t of this.traps) if (Math.hypot(mid(t.x) - this.p.x, mid(t.z) - this.p.z) < CELL * 3.6) t.seen = 9; this.emit('scan', this.p.x, this.p.z); }
    if (k === 'supply' && ok) { this.drops.push({ k: 'health', x: wx - 0.6, z: wz }, { k: 'ammo', x: wx + 0.6, z: wz }); this.emit('supply', wx, wz); }
    if (k === 'pulse' && ok) { for (const e of this.enemies) if (Math.hypot(e.x - wx, e.z - wz) < CELL * 2.2) { e.stun = 5; e.wind = 0; } for (const t of this.traps) if (Math.hypot(mid(t.x) - wx, mid(t.z) - wz) < CELL * 2.2) t.stun = 6; this.emit('pulse', wx, wz); }
    if (k === 'dark') { this.dark = 9; this.emit('dark'); }
    if (k === 'frenzy') { this.frenzy = 9; this.emit('frenzy'); }
    if (k === 'ambush' && ok && Math.hypot(wx - this.p.x, wz - this.p.z) > CELL * 2.2) { const e = this.make('skitter', wx, wz); e.hunt = 12; this.enemies.push(e); this.emit('rift', wx, wz); }
  }
  seal(i) { // the Oracle solved a lock
    if (!this.lit[i] || this.sealed[i]) return; this.sealed[i] = true; this.emit('seal', mid(this.m.nodes[i].x), mid(this.m.nodes[i].z), i);
    if (this.sealed.every(Boolean)) { this.open = true; this.emit('open', mid(this.m.exit.x), mid(this.m.exit.z)); }
  }

  step() {
    if (this.state !== 'run') return; const p = this.p, i = p.in, was = this.t;
    this.t += DT; if (!this.training) this.left -= DT; this.dark = Math.max(0, this.dark - DT); this.frenzy = Math.max(0, this.frenzy - DT);
    if (this.left <= 0) { this.left = 0; this.finish('lost', 'Time ran out'); return; }
    // --- the Runner
    for (const k of ['cool', 'blade', 'safe', 'slow']) p[k] = Math.max(0, p[k] - DT); p.bloom = Math.max(0, p.bloom - DT * 2.4);
    if (p.reload > 0 && (p.reload -= DT) <= 0) { const w = WEAPONS[p.w], a = p.ammo[p.w], k = Math.min(w.mag - a[0], a[1]); a[0] += k; a[1] -= k; p.reload = 0; }
    if (Number.isInteger(i.w) && i.w !== p.w && WEAPONS[i.w]) { p.w = i.w; p.reload = 0; p.cool = 0.32; p.aim = 0; this.emit('swap', p.x, p.z, p.w); }
    let fx = i.x || 0, fz = i.z || 0; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const up = i.aim && !p.reload && !p.blade ? 1 : -1; p.aim = clamp((p.aim || 0) + up * DT / WEAPONS[p.w].sight, 0, 1);
    const dash = i.run && !i.aim && l > 0.2 && fz < 0.3 && p.stamina > 0 && !p.slow && !p.tired, speed = (dash ? 7.7 : 5.1 - p.aim * 1.7) * (p.slow ? 0.42 : 1); p.dash = dash;
    p.stamina = clamp(p.stamina + (dash ? -DT / 4.5 : DT / 5), 0, 1); if (p.stamina <= 0) p.tired = true; if (p.stamina > 0.25) p.tired = false;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), wx = (fx * c + fz * s) * speed, wz = (-fx * s + fz * c) * speed, k = 1 - Math.exp(-(p.y > 0 ? 3.5 : l ? 14 : 18) * DT);
    p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; p.x += p.vx * DT; p.z += p.vz * DT;
    if (i.jump && p.y === 0 && !p.held) { p.vy = 5.3; this.emit('jump', p.x, p.z); } p.held = i.jump;
    if (p.vy || p.y) { p.vy -= 15.5 * DT; p.y += p.vy * DT; if (p.y <= 0) { p.y = 0; if (p.vy < -2) this.emit('land', p.x, p.z); p.vy = 0; } }
    this.bump(p, 0.36, false);
    if (p.y === 0) { p.step += Math.hypot(p.vx, p.vz) * DT; if (p.step > (dash ? 2.6 : 2.1)) { p.step = 0; this.emit('step', p.x, p.z); } }
    if (i.fire && (WEAPONS[p.w].auto || !p.trig)) this.fire(); p.trig = i.fire; if (i.reload) this.reload(); if (i.slash) this.slash();
    // where everyone has to go to reach the Runner
    const cx = clamp(cellOf(p.x), 0, this.m.n - 1), cz = clamp(cellOf(p.z), 0, this.m.n - 1); if (this.at !== cz * this.m.n + cx) { this.at = cz * this.m.n + cx; this.flow = distances(this.m, cx, cz); }
    // --- locks and the way out
    let holding = false;
    if (!this.training) this.m.nodes.forEach((n, q) => {
      const d = Math.hypot(mid(n.x) - p.x, mid(n.z) - p.z);
      if (!this.lit[q] && d < 2 && i.use) { holding = true; p.hold += DT; if (p.hold >= HOLD) { p.hold = 0; this.lit[q] = true; this.auto[q] = 0; this.back = { x: n.x, z: n.z }; const ways = [0, 1, 2, 3].find((w) => !wallAt(this.m, n.x, n.z, w)); this.back = { x: n.x + DIRS[ways][0], z: n.z + DIRS[ways][1] }; this.emit('lit', mid(n.x), mid(n.z), q); for (const e of this.enemies) if (this.near(e) < 8) e.hunt = Math.max(e.hunt, 10); } }
      if (this.lit[q] && !this.sealed[q] && !this.oracle && (this.auto[q] += DT) > 14) this.seal(q); // nobody up there: it opens by itself, slowly
    });
    if (!holding) p.hold = Math.max(0, p.hold - DT * 3);
    if (this.open && !inside(this.m, cellOf(p.x), cellOf(p.z))) { this.finish('won', 'The Runner got out'); return; }
    for (const list of [this.items, this.drops]) for (const q of list) if (!q.got) {
      const qx = list === this.items ? mid(q.x) : q.x, qz = list === this.items ? mid(q.z) : q.z; if (Math.hypot(qx - p.x, qz - p.z) > 1.1) continue;
      if (q.k === 'health') { if (p.hp >= 100) continue; p.hp = Math.min(100, p.hp + 35); } else { if (p.ammo.every((a, w) => a[1] >= WEAPONS[w].spare)) continue; p.ammo.forEach((a, w) => { a[1] = Math.min(WEAPONS[w].spare, a[1] + Math.ceil(WEAPONS[w].spare * 0.35)); }); }
      q.got = true; q.back = this.training ? 8 : 0; this.emit('pick', qx, qz, q.k);
    } else if (q.back && (q.back -= DT) <= 0) q.got = false;
    this.drops = this.drops.filter((q) => !q.got);
    for (const t of this.traps) this.trap(t, was);
    for (const q of this.rifts) if (q.left) { q.at -= DT; const d = this.flow[q.z * this.m.n + q.x]; if (!q.on && d >= 0 && d <= 5) { q.on = true; q.at = 1; this.emit('rift', mid(q.x), mid(q.z)); } if (q.on && q.at <= 0) { q.at = 3; q.left--; const e = this.make('skitter', mid(q.x), mid(q.z), q.d); e.hunt = 14; this.enemies.push(e); this.emit('spawn', e.x, e.z); } }
    for (const e of this.enemies) this.think(e);
    for (const b of this.bolts) {
      b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT; b.life -= DT; const bx = cellOf(b.x), bz = cellOf(b.z);
      if (Math.hypot(b.x - p.x, b.z - p.z) < 0.5 && b.y > p.y && b.y < p.y + 1.85) { b.life = 0; this.hurt(b.v, b.x, b.z, 'bolt'); }
      else if (b.y < 0 || b.y > HIGH + 1 || this.ray(b.x, b.z, b.vx / b.s, b.vz / b.s, b.s * DT * 1.5) < b.s * DT || !inside(this.m, bx, bz)) { b.life = 0; this.emit('spark', b.x, b.z, b.y); }
    }
    this.bolts = this.bolts.filter((b) => b.life > 0);
  }

  bolt(x, y, z, v, speed) { const p = this.p, dx = p.x + p.vx * 0.18 - x, dy = p.y + 1.1 - y, dz = p.z + p.vz * 0.18 - z, d = Math.hypot(dx, dy, dz) || 1, s = speed / d; this.bolts.push({ id: this.nextId++, x, y, z, vx: dx * s, vy: dy * s, vz: dz * s, s: speed, v, life: 4 }); this.emit('bolt', x, z); }

  trap(t) {
    const p = this.p, x = mid(t.x), z = mid(t.z), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); t.seen = Math.max(0, t.seen - DT); t.at = Math.max(0, t.at - DT);
    if (t.stun > 0) { t.stun = Math.max(0, t.stun - DT); return; }
    const inCell = Math.abs(dx) < CELL / 2 && Math.abs(dz) < CELL / 2;
    if (t.k === 'laser') { const off = t.d % 2 ? dx : dz, was = t.was; t.was = Math.sign(off) || 1; if (inCell && !t.at && p.y < 0.4 && (Math.abs(off) < 0.3 || (was && was !== t.was && Math.abs(off) < 0.6))) { t.at = 1.4; t.seen = 3; this.hurt(22, x, z, 'laser'); this.emit('zap', x, z); for (const e of this.enemies) if (this.near(e) < 6) e.hunt = Math.max(e.hunt, 8); } }
    if (t.k === 'sweep' && d < 1.95 && d > 0.3 && !t.at && p.y < 0.4) { const a = sweepAt(this.t, t), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); if (off < 0.28) { t.at = 0.9; this.hurt(20, x, z, 'laser'); this.emit('zap', x, z); } }
    if (t.k === 'spikes') { const on = Math.abs(dx) < 1.4 && Math.abs(dz) < 1.4 && p.y < 0.9; if (!t.st && on && p.y < 0.2) { t.st = 1; t.at = 0.42; this.emit('click', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; t.at = 1.1; this.emit('spikes', x, z); if (on) this.hurt(28, x, z, 'spikes'); } else if (t.st === 2) { if (on && t.at > 0.9 && !p.safe) p.slow = 0.3; if (!t.at) { t.st = 3; t.at = 1.6; } } else if (t.st === 3 && !t.at) t.st = 0; }
    if (t.k === 'flame') { const on = flameOn(this.t, t); if (on && !t.was && d < 26) this.emit('flame', x, z); t.was = on; if (on && d < 1.15 && !t.at) { t.at = 0.25; this.hurt(7, x, z, 'flame'); } }
    if (t.k === 'blade' && inCell && !t.at) { const off = Math.sin(bladeAt(this.t, t)) * 2.1, across = t.d % 2 ? dz : dx, along = t.d % 2 ? dx : dz; if (Math.abs(along) < 0.45 && Math.abs(across - off) < 0.7) { t.at = 0.9; this.hurt(30, x, z, 'blade'); this.emit('slashed', x, z); } }
    if (t.k === 'turret' && t.hp > 0) { const sight = d < 15 && this.sees(x, z, p.x, p.z); t.yaw = sight ? Math.atan2(dx, dz) : (t.yaw || 0) + DT * 0.6; if (!sight) t.st = Math.max(0, t.st - DT); else { if (!t.st) this.emit('lock', x, z); t.st = Math.min(1, t.st + DT * 1.4); if (t.st >= 1 && !t.at) { t.at = 0.42; this.bolt(x + dx / d * 0.7, 1.25, z + dz / d * 0.7, 6, 15); } } }
    if (t.k === 'mine') { if (!t.st && d < 1.35 && p.y < 0.5) { t.st = 1; t.at = 0.5; this.emit('beep', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; this.explode(x, z); } }
    if (t.k === 'gas' && d < 2.1 && !t.at) { t.at = 0.5; this.hurt(4, x, z, 'gas'); }
    if (t.k === 'tar' && Math.abs(dx) < 1.6 && Math.abs(dz) < 1.6 && p.y < 0.1) p.slow = 0.15;
    if (t.k === 'recall' && !t.st && d < 1.1 && p.y < 0.4) { t.st = 1; const b = this.back; this.back = this.m.start; this.emit('recall', x, z); this.toStart(); this.back = b; }
  }

  think(e) {
    const p = this.p, K = ENEMIES[e.k], dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.01; e.hurt = Math.max(0, e.hurt - DT); e.wait = Math.max(0, e.wait - DT);
    if (e.stun > 0) { e.stun = Math.max(0, e.stun - DT); return; }
    const sight = this.sees(e.x, e.z, p.x, p.z, 22) && p.safe <= 0, front = Math.cos(turn(e.yaw, Math.atan2(dx, dz)));
    if (sight && (front > -0.2 || d < 6)) { if (!e.hunt) this.emit('spot', e.x, e.z, e.k); e.hunt = 7; } else e.hunt = Math.max(0, e.hunt - DT);
    const mad = this.frenzy > 0 && this.near(e) < 14, go = K.speed * (mad ? 1.35 : 1) * (this.training ? 0.6 : 1); let tx = 0, tz = 0, v = 0;
    if (e.wind > 0) { // about to strike: this is the moment to step back
      e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, DT * 5); if ((e.wind -= DT) <= 0) {
        e.wind = 0; e.wait = K.wait; if (e.k === 'seeker') { if (sight) this.bolt(e.x + dx / d * 0.6, 1.6, e.z + dz / d * 0.6, K.dmg, 11); } else { this.emit('strike', e.x, e.z, e.k); if (d < K.range + 0.35 && sight && p.y < 1.3 && Math.cos(turn(e.yaw, Math.atan2(dx, dz))) > 0.3) this.hurt(K.dmg, e.x, e.z, e.k); }
      } return;
    }
    if (e.hunt > 0 || mad) {
      if (sight && d < K.range && !e.wait) { e.wind = K.wind; this.emit('wind', e.x, e.z, e.k); return; }
      if (sight && e.k === 'seeker') { const back = d < 6 ? -1 : d > 11 ? 1 : 0; tx = dx / d * back + dz / d * Math.sin(this.t * 0.7 + e.id) * 0.8; tz = dz / d * back - dx / d * Math.sin(this.t * 0.7 + e.id) * 0.8; v = go * 0.8; }
      else if (sight && !(this.m.v.includes(2) || this.m.h.includes(2)) && this.clear(e, p, K.r)) { tx = dx / d; tz = dz / d; v = d > K.range * 0.7 ? go : 0; }
      else { const q = this.next(e); if (q) { tx = q[0] - e.x; tz = q[1] - e.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; v = sight && d < K.range * 0.7 ? 0 : go; } }
    } else { // walk up and down the way it was placed
      const cx = cellOf(e.x), cz = cellOf(e.z), [ax, az] = DIRS[e.d], g = this.gates.get(edge(this.m, cx, cz, e.d).join());
      const stop = wallAt(this.m, cx, cz, e.d) || g || !inside(this.m, cx + ax, cz + az), past = (e.x - mid(cx)) * ax + (e.z - mid(cz)) * az >= 0;
      if (stop && past) { e.d = (e.d + 2) % 4; e.wait = 1; } else if (!e.wait) { tx = ax + (ax ? 0 : (mid(cx) - e.x) * 0.8); tz = az + (az ? 0 : (mid(cz) - e.z) * 0.8); v = go * 0.42; }
      if (e.wait) e.yaw += DT * 0.8;
    }
    for (const q of this.enemies) if (q !== e) { const ox = e.x - q.x, oz = e.z - q.z, o = Math.hypot(ox, oz), r = K.r + ENEMIES[q.k].r; if (o < r && o > 0.001) { e.x += ox / o * (r - o) * 0.2; e.z += oz / o * (r - o) * 0.2; } }
    if (v) { const l = Math.hypot(tx, tz) || 1; e.x += tx / l * v * DT; e.z += tz / l * v * DT; e.walk += v * DT; e.yaw += turn(e.yaw, sight && e.k === 'seeker' ? Math.atan2(dx, dz) : Math.atan2(tx, tz)) * Math.min(1, DT * 9); }
    if (d < K.r + 0.4 && d > 0.01) { e.x -= dx / d * (K.r + 0.4 - d); e.z -= dz / d * (K.r + 0.4 - d); }
    this.bump(e, Math.min(0.6, K.r), true);
  }
  clear(e, p, r) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1, ox = -dz / d * r, oz = dx / d * r; return this.sees(e.x + ox, e.z + oz, p.x + ox, p.z + oz) && this.sees(e.x - ox, e.z - oz, p.x - ox, p.z - oz); }
  next(e, flow = this.flow) { // the middle of the next cell on the way
    const n = this.m.n, cx = cellOf(e.x), cz = cellOf(e.z); if (!inside(this.m, cx, cz)) return null; const here = flow[cz * n + cx]; if (here <= 0) return here === 0 ? [this.p.x, this.p.z] : null;
    for (let d = 0; d < 4; d++) { const x = cx + DIRS[d][0], z = cz + DIRS[d][1]; if (inside(this.m, x, z) && !wallAt(this.m, cx, cz, d) && flow[z * n + x] === here - 1) { const [k, i] = edge(this.m, cx, cz, d); if (this.shut(k, i, true)) return [mid(cx), mid(cz)]; // wait at a closed gate
      const ax = DIRS[d][0], az = DIRS[d][1], side = ax ? e.z - mid(cz) : e.x - mid(cx); return Math.abs(side) > 0.9 ? [mid(cx) + ax, mid(cz) + az] : [mid(x), mid(z)]; } }
    return null;
  }

  // ---------- for the people watching ----------
  save() {
    const r = (v) => Math.round(v * 100) / 100, p = this.p;
    return { t: r(this.t), l: r(this.left), p: [r(p.x), r(p.y), r(p.z), r(p.yaw), r(p.pitch), Math.ceil(p.hp), p.lives, p.w, p.reload > 0 ? 1 : 0, r(p.hold)], e: this.enemies.map((e) => [e.id, Object.keys(ENEMIES).indexOf(e.k), r(e.x), r(e.z), r(e.yaw), Math.ceil(e.hp), r(e.wind), r(e.stun), e.hunt > 0 ? 1 : 0]),
      q: this.traps.filter((t) => t.st || t.seen || t.stun || t.hp <= 0 || t.k === 'turret').map((t) => [t.i, r(t.st), r(t.seen), r(t.stun), Math.ceil(t.hp), r(t.yaw || 0)]), b: this.bolts.map((b) => [b.id, r(b.x), r(b.y), r(b.z)]),
      i: this.items.map((q) => (q.got ? 1 : 0)).join(''), d: this.drops.map((q) => [q.k === 'health' ? 1 : 0, r(q.x), r(q.z)]), s: [this.lit, this.sealed].map((a) => a.map(Number)), o: this.open ? 1 : 0, k: [r(this.dark), r(this.frenzy), this.kills] };
  }
  load(s) { // positions glide towards these in the view
    const ok = (a, l) => Array.isArray(a) && a.length === l && a.every(Number.isFinite); if (!s || !Number.isFinite(s.t) || !ok(s.p, 10) || !Array.isArray(s.e) || s.e.length > 120 || !s.e.every((a) => ok(a, 9))) return false;
    const p = this.p; if (Math.abs(this.t - s.t) > 0.25) this.t = s.t; else this.t += (s.t - this.t) * 0.1; this.left = +s.l || 0; [p.nx, p.y, p.nz, p.nyaw, p.pitch, p.hp, p.lives, p.w, p.reload, p.hold] = s.p; if (Math.hypot(p.nx - p.x, p.nz - p.z) > 6) { p.x = p.nx; p.z = p.nz; }
    const old = new Map(this.enemies.map((e) => [e.id, e])); this.enemies = s.e.map(([id, k, x, z, yaw, hp, wind, stun, hunt]) => { const e = old.get(id) || { id, k: Object.keys(ENEMIES)[k] || 'skitter', x, z, yaw, walk: 0, hurt: 0 }; if (hp < e.hp) e.hurt = 0.12; return Object.assign(e, { nx: x, nz: z, nyaw: yaw, hp, wind, stun, hunt }); });
    const live = new Map((s.q || []).map((a) => [a[0], a])); for (const t of this.traps) { const a = live.get(t.i) || [0, 0, 0, 0, t.k === 'turret' ? 60 : 1, t.yaw || 0]; [, t.st, t.seen, t.stun, t.hp, t.yaw] = a; }
    const flying = new Map(this.bolts.map((b) => [b.id, b])); this.bolts = (s.b || []).slice(0, 80).filter((a) => ok(a, 4)).map(([id, x, y, z]) => Object.assign(flying.get(id) || { id, x, y, z }, { nx: x, ny: y, nz: z }));
    this.items.forEach((q, i) => { q.got = s.i?.[i] === '1'; }); this.drops = (s.d || []).slice(0, 60).filter((a) => ok(a, 3)).map(([k, x, z]) => ({ k: k ? 'health' : 'ammo', x, z }));
    if (Array.isArray(s.s)) { this.lit = [0, 1, 2].map((i) => !!s.s[0]?.[i]); this.sealed = [0, 1, 2].map((i) => !!s.s[1]?.[i]); } this.open = !!s.o; [this.dark, this.frenzy, this.kills] = (s.k || [0, 0, 0]).map(Number); return true;
  }
  glide(dt, k = 1 - Math.exp(-14 * dt)) { // move everything between two messages; k is how much of the way
    const p = this.p; this.t += dt; if (p.nx !== undefined) { const ox = p.x, oz = p.z; p.x += (p.nx - p.x) * k; p.z += (p.nz - p.z) * k; p.yaw += turn(p.yaw, p.nyaw) * k; if (dt > 0) { p.vx = (p.x - ox) / dt; p.vz = (p.z - oz) / dt; } }
    for (const e of this.enemies) { const ox = e.x, oz = e.z; e.hurt = Math.max(0, e.hurt - dt); if (Math.hypot(e.nx - e.x, e.nz - e.z) > 5) { e.x = e.nx; e.z = e.nz; } e.x += (e.nx - e.x) * k; e.z += (e.nz - e.z) * k; e.yaw += turn(e.yaw, e.nyaw) * k; e.walk += Math.hypot(e.x - ox, e.z - oz); }
    for (const b of this.bolts) { b.x += (b.nx - b.x) * k; b.y += (b.ny - b.y) * k; b.z += (b.nz - b.z) * k; }
  }
}

// A computer Runner for the tests: walks to each lock, shoots what it sees, jumps lasers it runs into.
export function bot(sim) {
  const p = sim.p, m = sim.m, i = { x: 0, z: 0 }; const todo = m.nodes.findIndex((_, q) => !sim.lit[q]), goal = todo >= 0 ? m.nodes[todo] : m.exit, key = todo + ',' + sim.open;
  if (sim.botKey !== key) { sim.botKey = key; sim.botFlow = distances(m, goal.x, goal.z); }
  let foe = null, best = 14; for (const e of sim.enemies) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < best && sim.sees(p.x, p.z, e.x, e.z)) { best = d; foe = e; } }
  let look = null, walk = null; const here = sim.botFlow[cellOf(p.z) * m.n + cellOf(p.x)];
  if (here > 0) walk = sim.next(p, sim.botFlow); else if (todo >= 0) { i.use = true; const g = [mid(goal.x), mid(goal.z)]; if (Math.hypot(g[0] - p.x, g[1] - p.z) > 1.6) walk = g; } else if (sim.open) walk = [mid(goal.x) + DIRS[goal.d][0] * CELL * 1.2, mid(goal.z) + DIRS[goal.d][1] * CELL * 1.2];
  if (foe) { const K = ENEMIES[foe.k]; look = Math.atan2(p.x - foe.x, p.z - foe.z); const y = ((K.low || 0) + K.h) / 2; p.pitch = Math.atan2(y - 1.62, best); i.w = best < 6 ? 1 : 0; if (!p.ammo[i.w][0] && !p.ammo[i.w][1]) i.w = 1 - i.w; if (best < 2.4) i.slash = true; }
  else if (walk) look = Math.atan2(p.x - walk[0], p.z - walk[1]);
  if (look !== null) p.yaw += clamp(turn(p.yaw, look), -0.09, 0.09); if (foe) i.fire = Math.abs(turn(p.yaw, look)) < 0.08 && (sim.t * 60 | 0) % 8 !== 0;
  if (walk && !(foe && best < 9 && ENEMIES[foe.k].speed > 2.5)) { const a = Math.atan2(walk[0] - p.x, walk[1] - p.z), rel = a - p.yaw; i.x = Math.sin(rel); i.z = Math.cos(rel); } else if (foe && best < 4) { i.z = 1; }
  const near = sim.traps.find((t) => ['laser', 'sweep', 'mine', 'spikes'].includes(t.k) && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 1.5); if (near) i.jump = (sim.t * 60 | 0) % 40 < 4;
  if (!foe && p.ammo[p.w][0] < WEAPONS[p.w].mag * 0.5) i.reload = true;
  return i;
}
