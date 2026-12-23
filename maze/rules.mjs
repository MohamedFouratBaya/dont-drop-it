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
  sweep: { name: 'Sweeper', cost: 3, about: 'A bright beam that spins, slows down and speeds up again. Jump as it passes.' },
  spikes: { name: 'Spikes', cost: 2, about: 'Hidden in the floor. They shoot up a moment after someone steps on them, enemies included.' },
  flame: { name: 'Flame vent', cost: 3, about: 'Fire bursts from the floor, stops, then bursts again. Lights any gas next to it.' },
  blade: { name: 'Pendulum', cost: 3, turn: true, about: 'A heavy axe that swings across the corridor.' },
  turret: { name: 'Turret', cost: 4, about: 'Fires bursts of three at the Runner on sight. Can be destroyed.' },
  mine: { name: 'Mine', cost: 2, about: 'Beeps, then explodes. Hurts enemies too, and can be shot.' },
  gas: { name: 'Gas leak', cost: 3, about: 'A cloud that chokes anyone who stays in it. A shot or a flame makes it explode.' },
  tar: { name: 'Tar', cost: 1, about: 'Slows the Runner to a crawl.' },
  gate: { name: 'Gate', cost: 2, turn: true, about: 'A steel gate that opens and closes by itself.' },
  tesla: { name: 'Tesla coil', cost: 4, about: 'Hums, then throws lightning at the Runner. Step back or shoot it.' },
  crusher: { name: 'Crusher', cost: 4, about: 'A block on chains that drops on whoever stops underneath. Flattens enemies too.' },
  darts: { name: 'Dart head', cost: 3, turn: true, about: 'A stone head that spits darts down the corridor it faces.' },
  mimic: { name: 'Mimic', cost: 3, about: 'Looks like first aid. It is not first aid.' },
  saw: { name: 'Floor saw', cost: 3, price: 140, turn: true, about: 'A saw blade that races up and down a slot in the floor. Cuts enemies too.' },
  gale: { name: 'Wind tunnel', cost: 3, price: 160, turn: true, about: 'A huge fan that blows the Runner back down the corridor, or into something worse.' },
  cryo: { name: 'Cryo vent', cost: 2, price: 120, about: 'Bursts of frost that freeze the legs and empty the lungs.' },
  siren: { name: 'Siren', cost: 3, price: 180, about: 'Screams when it sees the Runner, and every enemy nearby comes running. Can be shot.' },
  recall: { name: 'Recall pad', cost: 5, max: 1, about: 'Sends the Runner back to the start. Works once.' },
};
export const ENEMIES = {
  skitter: { name: 'Skitter', cap: 1, hp: 40, speed: 4.6, r: 0.5, h: 0.95, hit: 0.68, near: 1.15, dmg: 8, range: 1.7, wait: 0.8, wind: 0.28, wind2: 0.42, about: 'Zigzags, bites, hops away and leaps at the face.' },
  seeker: { name: 'Seeker', cap: 1, hp: 55, speed: 3, r: 0.5, h: 2.1, low: 1.1, dmg: 10, range: 15, wait: 1.7, wind: 0.5, wind2: 0.8, about: 'Floats at a distance, dodges shots and fires single bolts or fans of three.' },
  brute: { name: 'Brute', cap: 2, hp: 230, speed: 2.3, r: 0.75, h: 2.5, dmg: 32, range: 2.4, wait: 1.7, wind: 0.75, wind2: 0.85, about: 'Pounds the floor, so jump the shockwave. Charges down corridors and stuns itself on walls.' },
  ticker: { name: 'Ticker', cap: 1, hp: 22, speed: 5.4, r: 0.4, h: 0.85, hit: 0.55, near: 0.8, dmg: 34, range: 1.7, wait: 1, wind: 0.6, wind2: 0.6, about: 'A rolling bomb. Shoot it while it is next to something else.' },
  effigy: { name: 'Effigy', cap: 2, hp: 120, speed: 6.2, r: 0.45, h: 2.05, dmg: 24, range: 1.7, wait: 1.1, wind: 0.22, wind2: 0.22, about: 'A statue that only moves while nobody looks at it. A blackout sets it free.' },
  warden: { name: 'Warden', cap: 2, hp: 110, speed: 2.7, r: 0.6, h: 2.1, dmg: 17, range: 2, wait: 1.4, wind: 0.5, wind2: 0.5, shield: 130, about: 'Its shield stops every shot from the front. Get behind it, or wait until it strikes.' },
};
export const ORDERS = [['Patrol', 'Walks up and down the way it faces.'], ['Guard', 'Stays put and keeps watch.'], ['Wander', 'Takes a random turn at every corner.'], ['Lie in wait', 'Sleeps until the Runner is almost on top of it.'], ['Route', 'Hold the button and drag the path it should walk. Finish next to the start and it walks in a circle.']]; // what the Architect can tell an enemy to do
export const RIFT = { name: 'Rift', cap: 3, count: 3, about: 'Opens when the Runner comes close and lets three Skitters through.' };
export const WEAPONS = [
  { id: 'arc', name: 'Arclight', about: 'Coil rifle. Hold to fire.', dmg: 13, rate: 0.105, mag: 32, spare: 128, reload: 1.6, spread: 0.016, pellets: 1, reach: 60, auto: true, kick: 0.011, sight: 0.17, steady: 0.2 },
  { id: 'maul', name: 'Mauler', about: 'Eight-bolt scattergun. Best up close.', dmg: 11, rate: 0.78, mag: 6, spare: 24, reload: 2.1, spread: 0.075, pellets: 8, reach: 18, kick: 0.05, sight: 0.2, steady: 0.62 },
  { id: 'needle', name: 'Needle', about: 'Rail pistol. One bolt goes through everything in line.', dmg: 78, rate: 0.95, mag: 4, spare: 16, reload: 1.9, spread: 0, pellets: 1, reach: 90, through: true, kick: 0.04, sight: 0.24, steady: 1 },
  { id: 'hornet', name: 'Hornet', price: 180, about: 'Tiny and furious. Seventeen bolts a second.', dmg: 8, rate: 0.058, mag: 42, spare: 210, reload: 1.3, spread: 0.03, pellets: 1, reach: 40, auto: true, kick: 0.007, sight: 0.14, steady: 0.35 },
  { id: 'volcano', name: 'Volcano', price: 300, about: 'Launches a shell that blows up whatever is standing around it.', dmg: 30, blast: 2.9, rate: 1.05, mag: 3, spare: 12, reload: 2.5, spread: 0, pellets: 1, reach: 60, kick: 0.06, sight: 0.24, steady: 1 },
  { id: 'furnace', name: 'Furnace', price: 240, about: 'A flamethrower. Short reach, burns straight through crowds and shields.', dmg: 5, rate: 0.05, mag: 90, spare: 270, reload: 2.2, spread: 0.09, pellets: 2, reach: 7.5, through: true, auto: true, kick: 0.004, sight: 0.2, steady: 0.7 },
];
// ---------- what each player brings along: three of each, the rest comes from the shop ----------
export const POWERS = {
  beam: { name: 'Beam', price: 0, about: 'A laser from your palm that burns through everything up to the next wall. Hits and kills charge it.' },
  blink: { name: 'Blink', price: 0, wait: 6, about: 'Dash several metres in an instant, straight through lasers.' },
  still: { name: 'Stasis', price: 0, wait: 40, about: 'Nearly stops time for everything but you.' },
  wave: { name: 'Shockwave', price: 0, wait: 14, about: 'Throws every enemy around you back, stuns them and swats their shots out of the air.' },
  chain: { name: 'Chain lightning', price: 140, wait: 12, about: 'Lightning that leaps from enemy to enemy, up to five of them.' },
  guard: { name: 'Hard light', price: 160, wait: 20, about: 'A glowing shield that stops everything coming from the front for five seconds.' },
  mend: { name: 'Nanites', price: 180, wait: 32, about: 'Gives back 60 health in three seconds.' },
  decoy: { name: 'Hologram', price: 200, wait: 24, about: 'A copy of you runs ahead. Enemies attack it, then it explodes.' },
  ghost: { name: 'Cloak', price: 220, wait: 28, about: 'Invisible for six seconds. Enemies lose you, until you shoot.' },
  swarm: { name: 'Missile swarm', price: 260, wait: 22, about: 'Six small rockets that find their own way.' },
  drone: { name: 'Wingman', price: 280, wait: 34, about: 'A drone at your shoulder that shoots for you for twelve seconds.' },
  hole: { name: 'Black hole', price: 320, wait: 30, about: 'Drags in everything nearby, then collapses.' },
};
export const TOOLS = { // what the Oracle can bring
  scan: { name: 'Scan for traps', price: 0, wait: 14, first: 0, about: 'Shows hidden traps and phantom walls around the Runner.' },
  supply: { name: 'Drop supplies', price: 0, wait: 40, first: 15, aim: true, about: 'First aid and ammunition wherever you click.' },
  pulse: { name: 'Stun pulse', price: 0, wait: 35, first: 10, aim: true, about: 'Freezes enemies and traps where you click.' },
  heal: { name: 'Healing ray', price: 140, wait: 45, first: 15, about: 'Gives the Runner 45 health, wherever they are.' },
  surge: { name: 'Surge', price: 180, wait: 45, first: 15, about: 'For eight seconds the Runner is faster and recharges at triple speed.' },
  ward: { name: 'Ward', price: 220, wait: 50, first: 20, about: 'Nothing can hurt the Runner for four seconds.' },
  smite: { name: 'Lightning strike', price: 280, wait: 28, first: 12, aim: true, about: 'Calls lightning down on the place you click.' },
};
export const MORTAR = { name: 'Mortar', price: 240, about: 'One more trick during the run: a shell lands wherever you click. It takes a moment to fall.' };
export const priceOf = (id) => (POWERS[id] || TOOLS[id] || TRAPS[id] || WEAPONS.find((w) => w.id === id) || (id === 'mortar' ? MORTAR : null))?.price;
const three = (list, all, base) => [...new Set([...(Array.isArray(list) ? list : []).filter((k) => all.includes(k)), ...base])].slice(0, 3);
export const KIT = { powers: ['beam', 'blink', 'still'], guns: ['arc', 'maul', 'needle'], tools: ['scan', 'supply', 'pulse'] };
export const cleanKit = (k) => ({ powers: three(k?.powers, Object.keys(POWERS), KIT.powers), guns: three(k?.guns, WEAPONS.map((w) => w.id), KIT.guns), tools: three(k?.tools, Object.keys(TOOLS), KIT.tools), mortar: !!k?.mortar });
export const earned = (role, r) => Math.round((r.time > 60 || r.won ? 40 : 10) + (role === 'architect' ? (r.won ? 0 : 110) + Math.min(70, r.hurt * 0.15) : r.locks * 25 + (role === 'runner' ? Math.min(80, r.kills * 4) : 20) + (r.won ? 110 : 0)));
// sight: seconds to bring the weapon up to the eye; steady: how much of the spread is left once it is there
export const SIZES = { small: 9, medium: 12, large: 15 };
export const THEMES = ['monolith', 'temple', 'neon', 'garden', 'frost', 'inferno'];
export const OPTIONS = { // what the host can choose
  build: [60, 120, 180, 300], run: [180, 300, 480, 720], size: Object.keys(SIZES), enemies: [6, 12, 18, 24, 32], traps: [15, 25, 40, 60, 90], lives: [1, 3, 5], theme: THEMES,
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
// A route is a list of cells, each next to the one before: [x, z, x, z, …]. Cut it off where a wall is in the way.
export function trimRoute(m, r, x, z) { if (!Array.isArray(r) || r[0] !== x || r[1] !== z) return null; const out = [x, z]; for (let i = 2; i + 1 < r.length && i < 120; i += 2) { const d = DIRS.findIndex(([a, b]) => out.at(-2) + a === r[i] && out.at(-1) + b === r[i + 1]); if (d < 0 || !inside(m, r[i], r[i + 1]) || wallAt(m, out.at(-2), out.at(-1), d)) break; out.push(r[i], r[i + 1]); } return out.length > 2 ? out : null; }
export const isLoop = (m, r) => { const d = DIRS.findIndex(([a, b]) => r.at(-2) + a === r[0] && r.at(-1) + b === r[1]); return r.length >= 8 && d >= 0 && !wallAt(m, r.at(-2), r.at(-1), d); };
export function pathTo(m, x, z, tx, tz) { const f = distances(m, tx, tz), out = []; if (f[z * m.n + x] < 0) return out; while (f[z * m.n + x] > 0) { const d = [0, 1, 2, 3].find((q) => !wallAt(m, x, z, q) && inside(m, x + DIRS[q][0], z + DIRS[q][1]) && f[(z + DIRS[q][1]) * m.n + x + DIRS[q][0]] === f[z * m.n + x] - 1); x += DIRS[d][0]; z += DIRS[d][1]; out.push(x, z); } return out; }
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
export function populate(m, set, seed, kinds = Object.keys(TRAPS)) { // spend whatever is left on traps and enemies, spread over the maze
  const r = rng(seed + 77), tk = kinds, open = (x, z, d) => !wallAt(m, x, z, d);
  for (let tries = 0; tries < 900 && (spent(m) < set.traps || crowd(m) < set.enemies); tries++) {
    const x = r() * m.n | 0, z = r() * m.n | 0, foe = r() < 0.45, k = foe ? ['skitter', 'skitter', 'skitter', 'seeker', 'seeker', 'ticker', 'ticker', 'brute', 'effigy', 'warden', 'rift'][r() * 11 | 0] : tk[r() * tk.length | 0];
    if (canPlace(m, set, k, x, z) || (foe && Math.abs(x - m.start.x) + Math.abs(z - m.start.z) < 5)) continue;
    const ns = open(x, z, 0) && open(x, z, 2), ew = open(x, z, 1) && open(x, z, 3); let d = r() * 4 | 0;
    if (k === 'laser' || k === 'blade' || k === 'saw') { if (ns === ew) continue; d = ns ? 0 : 1; }
    if (k === 'gate') { if (rim(m, x, z, d) || !open(x, z, d)) continue; }
    if (ENEMIES[k] || k === 'darts' || k === 'gale') { const ways = [0, 1, 2, 3].filter((q) => open(x, z, q)); d = ways[r() * ways.length | 0] ?? 0; }
    const t = { k, x, z, d }; if (ENEMIES[k]) { t.o = [0, 0, 1, 2, 2, 3, 4][r() * 7 | 0]; if (t.o === 4) { const to = pathTo(m, x, z, clamp(x + (r() * 9 | 0) - 4, 0, m.n - 1), clamp(z + (r() * 9 | 0) - 4, 0, m.n - 1)); if (to.length > 2) t.r = [x, z, ...to.slice(0, 24)]; else t.o = 0; } }
    m.things.push(t);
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
  for (const t of Array.isArray(a?.things) ? a.things.slice(0, 300) : []) if (cell(t) && int(t.d, 4) && (Object.hasOwn(TRAPS, t.k) || Object.hasOwn(ENEMIES, t.k) || t.k === 'rift') && !canPlace(m, set, t.k, t.x, t.z)) { const q = { k: t.k, x: t.x, z: t.z, d: t.d }; if (Object.hasOwn(ENEMIES, t.k)) { const r = t.o === 4 ? trimRoute(m, t.r, t.x, t.z) : null; q.o = r ? 4 : int(t.o, 4) ? t.o : 0; if (r) q.r = r; } m.things.push(q); }
  return m;
}

// ---------- the run ----------
const mid = (c) => (c + 0.5) * CELL, cellOf = (v) => Math.floor(v / CELL), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const gateShut = (t, g) => (t + g.x * 1.7 + g.z * 2.3) % 6 > 3.6;
export const flameOn = (t, g) => (t + g.x * 1.3 + g.z * 0.7) % 4 < 1.4;
export const bladeAt = (t, g) => Math.sin(t * 2.1 + g.x + g.z) * 1.05; // angle
export const sweepAt = (t, g) => t * 1.7 + g.x + Math.sin(t * 0.55 + g.z) * 1.9;
export const sawAt = (t, g) => Math.sin(t * 1.9 + g.x * 2 + g.z) * 1.3; // metres from the middle
export const galeOn = (t, g) => (t + g.x * 1.1 + g.z * 1.9) % 6 < 3.4;
export const cryoOn = (t, g) => (t + g.x * 0.9 + g.z * 1.7) % 4.6 < 1.3;
export const droneAt = (p, t) => { const a = p.yaw, s = 0.72 + Math.sin(t * 1.1) * 0.06; return [p.x + Math.cos(a) * s - Math.sin(a) * 0.35, p.y + 1.95 + Math.sin(t * 2.3) * 0.07, p.z - Math.sin(a) * s - Math.cos(a) * 0.35]; };
export const SPELLS = ['hole', 'decoy', 'smite', 'mortar']; // things that stand in the maze for a while
export const TOUGH = { turret: 60, tesla: 50, siren: 30 }; // traps that can be shot to pieces
export const CHARGE = 0.7, BEAM = 2.6, STILL = 4.5;
export const HOLD = 1.1; // seconds to hold a lock

export class Sim {
  constructor(maze, set, seed = 1, { oracle = true, training = false, kit = null } = {}) {
    Object.assign(this, { m: maze, set, oracle, training, r: rng(seed), t: 0, left: set.run, state: 'run', events: [], bolts: [], nextId: 1, open: false, dark: 0, frenzy: 0, kills: 0, taken: 0, sealed: [false, false, false], lit: [false, false, false], auto: [0, 0, 0], tt: 0, over: 0, still: 0, tick: 0, waves: [], spells: [] });
    this.traps = maze.things.filter((t) => TRAPS[t.k]).map((t, i) => ({ ...t, i, st: 0, at: 0, hp: TOUGH[t.k] || 1, seen: 0, stun: 0 }));
    this.rifts = maze.things.filter((t) => t.k === 'rift').map((t) => ({ ...t, left: RIFT.count, at: 0, on: false }));
    this.gates = new Map(); for (const g of this.traps) if (g.k === 'gate') this.gates.set(edge(maze, g.x, g.z, g.d).join(), g);
    const [k, i] = edge(maze, maze.exit.x, maze.exit.z, maze.exit.d); this.door = k + ',' + i;
    this.enemies = maze.things.filter((t) => ENEMIES[t.k]).map((t) => this.make(t.k, mid(t.x), mid(t.z), t.d, t.o, t.r));
    this.items = this.scatter(); this.drops = [];
    this.p = { hp: 100, lives: set.lives, stamina: 1, w: 0, ammo: WEAPONS.map((w) => [w.mag, w.spare]), cool: 0, reload: 0, hold: 0, slow: 0, blade: 0, bloom: 0, aim: 0, in: {}, step: 0, safe: 0, fuel: 0.5, charge: 0, beam: 0, blink: 0, guard: 0, ghost: 0, mend: 0, drone: 0, ward: 0, surge: 0, wait: Object.fromEntries(Object.keys(POWERS).map((k) => [k, k === 'still' ? 12 : 0])) }; this.equip(kit); this.prey = this.p;
    this.back = { ...maze.start }; this.toStart();
  }
  equip(kit) { const p = this.p, k = cleanKit(kit); p.powers = k.powers; p.guns = k.guns.map((id) => WEAPONS.findIndex((w) => w.id === id)); if (!p.guns.includes(p.w)) p.w = p.guns[0]; }
  make(k, x, z, d = 0, o = 0, r = null) { const e = ENEMIES[k]; return { r, leg: 1, way: 1, id: this.nextId++, k, x, y: 0, z, hp: e.hp, sh: e.shield || 0, yaw: Math.atan2(DIRS[d][0], DIRS[d][1]), d, o, hunt: 0, act: 0, wind: 0, go: 0, wait: 0.6, rest: 0.7, stun: 0, hurt: 0, walk: 0 }; }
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
    const g = this.gates.get(k + ',' + i); return !!g && !g.stun && gateShut(this.tt, g);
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
    const p = this.p; if (p.safe > 0 || this.state !== 'run') return; if (p.ward > 0) { this.emit('ward', x, z); return; }
    if (p.guard > 0) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > 0.2 && (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.15) { this.emit('ward', x, z); return; } }
    p.hp -= v; this.taken += v; this.emit('hurt', x, z, v); if (p.hp > 0) return;
    if (this.training) { p.hp = 100; return; }
    p.lives--; this.emit('died', p.x, p.z, why);
    if (p.lives <= 0) { p.hp = 0; this.finish('lost', 'The Runner ran out of lives'); return; }
    p.hp = 100; p.reload = p.charge = p.beam = p.blink = p.guard = p.ghost = p.mend = p.drone = 0; p.ammo.forEach((a, i) => { a[0] = WEAPONS[i].mag; a[1] = Math.max(a[1], WEAPONS[i].spare >> 1); }); this.toStart(); for (const e of this.enemies) e.hunt = 0;
  }
  finish(state, why) { if (this.state === 'run') { this.state = state; this.why = why; this.emit(state, this.p.x, this.p.z); } }
  hitEnemy(e, v, head) {
    if (e.hp <= 0) return; e.hp -= v; e.hurt = 0.12; e.hunt = Math.max(e.hunt, 9); this.p.fuel = Math.min(1, this.p.fuel + (this.p.beam ? 0 : v * 0.0008)); this.emit('hit', e.x, e.z, head ? 1 : 0);
    if (e.hp <= 0) {
      this.enemies = this.enemies.filter((q) => q !== e); this.kills++; if (!this.p.beam) this.p.fuel = Math.min(1, this.p.fuel + 0.09); this.emit('kill', e.x, e.z, e.k); if (this.r() < 0.3) this.drops.push({ k: this.r() < 0.4 ? 'health' : 'ammo', x: e.x, z: e.z });
      if (this.training) this.enemies.push(this.make(e.k, mid(this.r() * this.m.n | 0), mid(this.r() * this.m.n | 0))); if (e.k === 'ticker') this.explode(e.x, e.z, 3, ENEMIES.ticker.dmg);
    } else if (e.k === 'seeker' && !e.rest && !e.go && !e.stun && e.hunt > 0) { const dx = e.x - this.p.x, dz = e.z - this.p.z, d = Math.hypot(dx, dz) || 1, s = this.r() < 0.5 ? 7 : -7; e.act = 3; e.go = 0.28; e.wind = 0; e.vx = dz / d * s; e.vz = -dx / d * s; e.rest = 2.2; this.emit('dodge', e.x, e.z); }
  }
  // A Warden's shield takes what comes from the front, unless it is swinging or stunned. Returns how much gets through.
  shield(e, v, pierce = 0) {
    if (!(e.sh > 0) || e.stun > 0 || e.wind > 0 || Math.cos(turn(e.yaw, Math.atan2(this.p.x - e.x, this.p.z - e.z))) < 0.4) return v;
    e.sh -= v; e.hunt = Math.max(e.hunt, 9); this.emit('block', e.x, e.z); if (e.sh <= 0) { e.sh = 0; e.stun = 1.8; this.emit('break', e.x, e.z); } return v * pierce;
  }
  hitTrap(t, v) { if (!(t.hp > 0)) return; t.hp -= v; this.emit('hit', mid(t.x), mid(t.z), 0); if (t.hp <= 0) this.emit('boom', mid(t.x), mid(t.z)); }
  ignite(t) { if (t.st || t.stun > 0) return; t.st = 1; t.at = 9; this.explode(mid(t.x), mid(t.z), 3.1, 34); } // gas burns off, then leaks again
  explode(x, z, reach = 2.8, v = 42) {
    this.emit('boom', x, z); const d = Math.hypot(this.p.x - x, this.p.z - z); if (d < reach && this.sees(x, z, this.p.x, this.p.z)) this.hurt(v * (1 - d / reach * 0.6), x, z, 'mine'); if (this.prey !== this.p && Math.hypot(this.prey.x - x, this.prey.z - z) < reach) this.prey.hp = 0;
    for (const e of [...this.enemies]) { const q = Math.hypot(e.x - x, e.z - z); if (q < reach) this.hitEnemy(e, 90 * (1 - q / reach * 0.5)); }
    for (const t of this.traps) if (t.k === 'mine' && t.st < 2 && Math.hypot(mid(t.x) - x, mid(t.z) - z) < reach && Math.hypot(mid(t.x) - x, mid(t.z) - z) > 0.1) { t.st = 1; t.at = Math.min(t.at || 0.15, 0.15); }
  }

  // Everything along a line from the eye, nearest first. A target counts when any part of the line inside it is at the right height.
  // Low enemies get a taller target the closer they are: at arm's length nobody should have to stare at the floor.
  cast(dx, dz, c, up, far, grow = 0) {
    const p = this.p, eye = p.y + 1.62, marks = [];
    const test = (o, x, z, r, low, high, more = 0) => {
      const ox = x - p.x, oz = z - p.z, t = ox * dx + oz * dz, off = Math.abs(ox * dz - oz * dx); r += grow; if (off > r) return;
      const half = Math.sqrt(r * r - off * off), side = Math.max(0, (t - half) / c), lo = low - grow, hi = high + more + grow; let a = side, b = (t + half) / c; if (b <= 0) return;
      if (Math.abs(up) > 1e-4) { const u = (lo - eye) / up, v = (hi - eye) / up; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } else if (eye < lo || eye > hi) return;
      const y = eye + up * side; if (a <= b && a < far) marks.push({ s: Math.max(0.05, a), o, head: y > low + (high - low) * 0.74 && y <= high });
    };
    for (const e of this.enemies) { const k = ENEMIES[e.k], y = e.y || 0; test(e, e.x, e.z, k.hit || k.r * 1.1, y + (k.low || 0), y + k.h, k.h < 1.3 ? clamp(2.8 - Math.hypot(e.x - p.x, e.z - p.z), 0, 1.7) * 0.48 : 0); }
    for (const t of this.traps) { if (t.k === 'mine' && t.st < 2) test(t, mid(t.x), mid(t.z), 0.45, 0, 0.4); if (TOUGH[t.k] && t.hp > 0) test(t, mid(t.x), mid(t.z), 0.5, 0, t.k === 'turret' ? 1.6 : 2.1); }
    return marks.sort((a, b) => a.s - b.s);
  }
  burnGas(dx, dz, far) { for (const t of this.traps) if (t.k === 'gas' && !t.st) { const ox = mid(t.x) - this.p.x, oz = mid(t.z) - this.p.z, s = clamp(ox * dx + oz * dz, 0, far); if (Math.hypot(ox - dx * s, oz - dz * s) < 1.1) this.ignite(t); } }
  fire() {
    const p = this.p, w = WEAPONS[p.w]; if (p.cool > 0 || p.reload > 0 || p.blade > 0) return;
    if (!p.ammo[p.w][0]) { this.reload(); if (!p.reload) { this.emit('dry', p.x, p.z); p.cool = 0.35; } return; }
    p.ghost = 0; p.ammo[p.w][0]--; p.cool = w.rate; const ends = [], spread = w.spread * (1 + p.bloom) * (1 - (p.aim || 0) * (1 - w.steady)) * (Math.hypot(p.vx, p.vz) > 6 ? 1.6 : 1);
    for (let i = 0; i < w.pellets; i++) {
      const yaw = p.yaw + (this.r() - 0.5) * 2 * spread, pitch = p.pitch + (this.r() - 0.5) * 2 * spread, dx = -Math.sin(yaw), dz = -Math.cos(yaw), c = Math.max(0.05, Math.cos(pitch)), up = Math.sin(pitch), eye = p.y + 1.62;
      let far = this.ray(p.x, p.z, dx, dz, w.reach) / c; if (up < 0) far = Math.min(far, -eye / up);
      for (const q of this.cast(dx, dz, c, up, far)) {
        let v = w.dmg * (w.id === 'maul' ? clamp(1.35 - q.s / 16, 0.35, 1) : 1) * (q.head && q.o.id ? 1.6 : 1);
        if (q.o.id) { v = this.shield(q.o, v, w.through ? 0.5 : 0); if (v > 0) this.hitEnemy(q.o, v, q.head); } else if (q.o.k === 'mine') { q.o.st = 1; q.o.at = 0.02; } else this.hitTrap(q.o, v);
        if (!w.through) { far = q.s; break; }
      }
      this.burnGas(dx, dz, far * c); if (w.blast) this.blast(p.x + dx * c * (far - 0.25), p.z + dz * c * (far - 0.25), w.blast, 85); ends.push([p.x + dx * c * far, eye + up * far, p.z + dz * c * far].map((q) => Math.round(q * 100) / 100));
    }
    p.bloom = Math.min(1.6, p.bloom + (w.auto ? 0.16 : 0)); this.emit('shot', p.x, p.z, [p.w, ends]);
    for (const e of this.enemies) if (Math.hypot(e.x - p.x, e.z - p.z) < 11 && this.near(e) < 5) e.hunt = Math.max(e.hunt, 5); // they hear it
  }
  blast(x, z, reach, v) { // an explosion that only the maze has to fear
    this.emit('burst', x, z, reach); for (const e of [...this.enemies]) { const q = Math.hypot(e.x - x, e.z - z); if (q < reach && this.sees(x, z, e.x, e.z)) { e.sh = Math.max(0, e.sh - v); this.hitEnemy(e, v * (1 - q / reach * 0.5)); } }
    for (const t of this.traps) { const q = Math.hypot(mid(t.x) - x, mid(t.z) - z); if (q > reach) continue; if (TOUGH[t.k]) this.hitTrap(t, v); if (t.k === 'mine' && t.st < 2) { t.st = 1; t.at = 0.1; } }
  }
  // ---------- the Runner's powers ----------
  beamEnd() { const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), eye = p.y + 1.62; let far = this.ray(p.x, p.z, dx, dz, 60) / c; if (up < 0) far = Math.min(far, -eye / up); return [p.x + dx * c * far, eye + up * far, p.z + dz * c * far, far]; }
  burn() { // the beam goes through everything until it meets a wall
    const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), far = this.beamEnd()[3];
    for (const q of this.cast(dx, dz, c, up, far, 0.3)) if (q.o.id) { q.o.sh = 0; q.o.wind = 0; this.hitEnemy(q.o, 17); if (!q.o.go) { q.o.x += dx * 0.06; q.o.z += dz * 0.06; } } else if (q.o.k === 'mine') { q.o.st = 1; q.o.at = 0.02; } else this.hitTrap(q.o, 17);
    this.burnGas(dx, dz, far * c);
  }
  powers(i, fx, fz) {
    const p = this.p, on = this.state === 'run', use = (k) => i[k] && on && p.powers.includes(k), go = (k) => use(k) && !p.wait[k] && (p.wait[k] = Math.min(this.training ? 8 : 99, POWERS[k].wait), true); for (const k in p.wait) p.wait[k] = Math.max(0, p.wait[k] - DT * (p.surge > 0 ? 3 : 1)); for (const k of ['guard', 'ghost', 'mend', 'drone', 'ward', 'surge']) p[k] = Math.max(0, p[k] - DT); if (!p.beam && !p.charge) p.fuel = Math.min(1, p.fuel + DT * (p.surge > 0 ? 3 : 1) / (this.training ? 8 : 55));
    if (use('beam') && p.fuel >= 1 && !p.beam && !p.charge) { p.charge = CHARGE; p.fuel = 0; p.reload = 0; this.emit('charge', p.x, p.z); }
    else if (p.charge > 0 && (p.charge -= DT) <= 0) { p.charge = 0; p.beam = BEAM; p.tick = 0; this.emit('beam', p.x, p.z); for (const e of this.enemies) if (this.near(e) < 5) e.hunt = Math.max(e.hunt, 6); }
    if (p.beam > 0) { p.beam = Math.max(0, p.beam - DT); if ((p.tick -= DT) <= 0) { p.tick = 0.08; this.burn(); } }
    if (go('blink')) { p.blink = 0.15; const l = Math.hypot(fx, fz), s = Math.sin(p.yaw), c = Math.cos(p.yaw), a = l > 0.2 ? fx / l : 0, b = l > 0.2 ? fz / l : -1; p.bx = a * c + b * s; p.bz = -a * s + b * c; p.safe = Math.max(p.safe, 0.32); this.emit('blink', p.x, p.z, Math.atan2(p.bx, p.bz)); }
    if (go('still')) { this.still = STILL; this.emit('still', p.x, p.z); }
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), seen = (e, far) => Math.hypot(e.x - p.x, e.z - p.z) < far && this.sees(p.x, p.z, e.x, e.z);
    if (go('wave')) { this.emit('wave', p.x, p.z); for (const e of [...this.enemies]) if (seen(e, 7)) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, k = 15 * (1 - d / 12) * (e.k === 'brute' ? 0.6 : 1); e.kx = dx / d * k; e.kz = dz / d * k; e.go = e.wind = e.y = 0; e.stun = Math.max(e.stun, 2.2); this.hitEnemy(e, 22); } this.bolts = this.bolts.filter((b) => b.mine || Math.hypot(b.x - p.x, b.z - p.z) > 7); this.waves = []; }
    if (use('chain') && !p.wait.chain) { // from the hand to the nearest enemy in view, and on from there
      const pick = (x, z, far, had, first) => this.enemies.filter((e) => !had.includes(e) && Math.hypot(e.x - x, e.z - z) < far && (!first || (-s * (e.x - x) - c * (e.z - z)) / (Math.hypot(e.x - x, e.z - z) || 1) > 0.45) && this.sees(x, z, e.x, e.z)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], hit = []; let at = pick(p.x, p.z, 15, hit, true);
      if (!at) { if (!this.idle) { this.idle = 30; this.emit('dry', p.x, p.z); } } else { go('chain'); while (at && hit.length < 5) { hit.push(at); at = pick(at.x, at.z, 7.5, hit); } this.emit('chain', p.x, p.z, hit.flatMap((e) => [e.x, (ENEMIES[e.k].h + (ENEMIES[e.k].low || 0)) / 2, e.z]).map((v) => Math.round(v * 100) / 100)); hit.forEach((e, n) => { e.stun = Math.max(e.stun, 1.6); e.wind = e.go = 0; this.hitEnemy(e, 62 - n * 6); }); }
    } this.idle = Math.max(0, (this.idle || 0) - 1);
    if (go('guard')) { p.guard = 5; this.emit('guard', p.x, p.z); } if (go('mend')) { p.mend = 3; this.emit('mend', p.x, p.z); } if (p.mend > 0) { p.hp = Math.min(100, p.hp + 20 * DT); p.slow = 0; }
    if (go('ghost')) { p.ghost = 6; this.emit('ghost', p.x, p.z); for (const e of this.enemies) { e.hunt = 0; e.wind = 0; } }
    if (go('drone')) { p.drone = 12; p.aimed = 0.5; this.emit('drone', p.x, p.z); }
    if (p.drone > 0 && (p.aimed = (p.aimed || 0) - DT) <= 0) { const [x, y, z] = droneAt(p, this.t), e = this.enemies.filter((q) => seen(q, 15)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; p.aimed = 0.2; if (e) { this.emit('dshot', x, z, [y, e.x, (ENEMIES[e.k].h + (ENEMIES[e.k].low || 0)) / 2, e.z].map((v) => Math.round(v * 100) / 100)); const v = this.shield(e, 10); if (v > 0) this.hitEnemy(e, v); } }
    if (go('swarm')) { const list = this.enemies.filter((e) => seen(e, 24)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); this.emit('swarm', p.x, p.z); for (let n = 0; n < 6; n++) { const o = (n % 2 ? 1 : -1) * (0.3 + (n >> 1) * 0.12), a = p.yaw + (n - 2.5) * 0.16; this.bolts.push({ id: this.nextId++, mine: 1, goal: list.length ? list[n % list.length].id : 0, x: p.x + c * o, y: p.y + 1.7, z: p.z - s * o, vx: -Math.sin(a) * 9, vy: 2.6 + (n >> 1), vz: -Math.cos(a) * 9, s: 12, v: 38, life: 3.2 }); } }
    if (go('hole')) { const far = Math.min(this.ray(p.x, p.z, -s, -c, 9) - 0.9, p.pitch < -0.05 ? 1.62 / Math.tan(-p.pitch) : 9), d = Math.max(0.5, far); this.spells.push({ id: this.nextId++, k: 'hole', x: p.x - s * d, z: p.z - c * d, life: 3.4 }); this.emit('hole', p.x - s * d, p.z - c * d); }
    if (go('decoy')) { this.spells.push({ id: this.nextId++, k: 'decoy', x: p.x - s * 0.8, y: 0, z: p.z - c * 0.8, vx: -s * 4.6, vz: -c * 4.6, hp: 90, safe: 0, life: 7 }); this.emit('decoy', p.x, p.z); for (const e of this.enemies) if (e.hunt > 0) e.wind = 0; }
  }
  reload() { const p = this.p, w = WEAPONS[p.w], a = p.ammo[p.w]; if (p.reload > 0 || a[0] === w.mag || !a[1]) return; p.reload = w.reload; this.emit('reload', p.x, p.z, p.w); }
  slash() { // the blade needs no ammunition
    const p = this.p; if (p.blade > 0) return; p.blade = 0.55; p.reload = 0; this.emit('slash', p.x, p.z);
    for (const e of [...this.enemies]) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d < 2.5 && (d < 0.8 || (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.55) && this.sees(p.x, p.z, e.x, e.z)) { if (e.sh > 0) { e.stun = Math.max(e.stun, 0.8); this.emit('block', e.x, e.z); } this.hitEnemy(e, 45); e.x += dx / (d || 1) * 0.5; e.z += dz / (d || 1) * 0.5; e.wind = e.go = 0; } }
    for (const t of this.traps) if (TOUGH[t.k] && t.hp > 0 && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 2.3) this.hitTrap(t, 45);
  }
  near(e) { return this.flow?.[cellOf(e.z) * this.m.n + cellOf(e.x)] ?? 99; }

  // ---------- help from above, trouble from the Architect ----------
  power(k, x = 0, z = 0) {
    if (this.state !== 'run') return; const wx = mid(x), wz = mid(z), ok = inside(this.m, x, z);
    if (k === 'scan') { for (const t of this.traps) if (Math.hypot(mid(t.x) - this.p.x, mid(t.z) - this.p.z) < CELL * 3.6) t.seen = 9; this.emit('scan', this.p.x, this.p.z); }
    if (k === 'supply' && ok) { this.drops.push({ k: 'health', x: wx - 0.6, z: wz }, { k: 'ammo', x: wx + 0.6, z: wz }); this.emit('supply', wx, wz); }
    if (k === 'pulse' && ok) { for (const e of this.enemies) if (Math.hypot(e.x - wx, e.z - wz) < CELL * 2.2) { e.stun = 5; e.wind = e.go = 0; } for (const t of this.traps) if (Math.hypot(mid(t.x) - wx, mid(t.z) - wz) < CELL * 2.2) t.stun = 6; this.emit('pulse', wx, wz); }
    if (k === 'heal') { this.p.hp = Math.min(100, this.p.hp + 45); this.emit('heal', this.p.x, this.p.z); } if (k === 'ward') { this.p.ward = 4; this.emit('guard', this.p.x, this.p.z, 1); } if (k === 'surge') { this.p.surge = 8; this.p.tired = false; this.p.stamina = 1; this.emit('surge', this.p.x, this.p.z); }
    if ((k === 'smite' || k === 'mortar') && ok) { this.spells.push({ id: this.nextId++, k, x: wx, z: wz, life: k === 'smite' ? 0.75 : 1.7 }); this.emit(k === 'smite' ? 'omen' : 'shell', wx, wz); }
    if (k === 'dark') { this.dark = 9; this.emit('dark'); }
    if (k === 'frenzy') { this.frenzy = 9; this.emit('frenzy'); }
    if (k === 'over') { this.over = 9; this.emit('over'); }
    if (k === 'ambush' && ok && Math.hypot(wx - this.p.x, wz - this.p.z) > CELL * 2.2) { const e = this.make('skitter', wx, wz); e.hunt = 12; this.enemies.push(e); this.emit('rift', wx, wz); }
  }
  seal(i) { // the Oracle solved a lock
    if (!this.lit[i] || this.sealed[i]) return; this.sealed[i] = true; this.emit('seal', mid(this.m.nodes[i].x), mid(this.m.nodes[i].z), i);
    if (this.sealed.every(Boolean)) { this.open = true; this.emit('open', mid(this.m.exit.x), mid(this.m.exit.z)); }
  }

  step() {
    if (this.state !== 'run') return; const p = this.p, i = p.in;
    this.t += DT; if (!this.training) this.left -= DT; this.dark = Math.max(0, this.dark - DT); this.frenzy = Math.max(0, this.frenzy - DT); this.over = Math.max(0, this.over - DT); this.still = Math.max(0, this.still - DT);
    const held = this.still > 0, beat = !held || this.tick % 4 === 0; this.tick++; this.tt += DT * (held ? 0.25 : 1) * (this.over > 0 ? 1.7 : 1); // in stasis the maze runs at a quarter of its speed
    if (this.left <= 0) { this.left = 0; this.finish('lost', 'Time ran out'); return; }
    // --- the Runner
    for (const k of ['cool', 'blade', 'safe', 'slow']) p[k] = Math.max(0, p[k] - DT); p.bloom = Math.max(0, p.bloom - DT * 2.4);
    if (p.reload > 0 && (p.reload -= DT) <= 0) { const w = WEAPONS[p.w], a = p.ammo[p.w], k = Math.min(w.mag - a[0], a[1]); a[0] += k; a[1] -= k; p.reload = 0; }
    if (Number.isInteger(i.w) && i.w !== p.w && p.guns.includes(i.w)) { p.w = i.w; p.reload = 0; p.cool = 0.32; p.aim = 0; this.emit('swap', p.x, p.z, p.w); }
    let fx = i.x || 0, fz = i.z || 0; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const busy = p.charge > 0 || p.beam > 0, up = i.aim && !p.reload && !p.blade && !busy ? 1 : -1; p.aim = clamp((p.aim || 0) + up * DT / WEAPONS[p.w].sight, 0, 1);
    const dash = i.run && !i.aim && l > 0.2 && fz < 0.3 && p.stamina > 0 && !p.slow && !p.tired && !busy, speed = (dash ? 7.7 : 5.1 - p.aim * 1.7) * (p.slow ? 0.42 : 1) * (p.beam > 0 ? 0.5 : 1) * (p.surge > 0 ? 1.35 : 1); p.dash = dash; this.powers(i, fx, fz);
    p.stamina = clamp(p.stamina + (dash ? -DT / 4.5 : DT / 5), 0, 1); if (p.stamina <= 0) p.tired = true; if (p.stamina > 0.25) p.tired = false;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), wx = (fx * c + fz * s) * speed, wz = (-fx * s + fz * c) * speed, k = 1 - Math.exp(-(p.y > 0 ? 3.5 : l ? 14 : 18) * DT);
    p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; if (p.blink > 0) { p.blink = Math.max(0, p.blink - DT); p.vx = p.bx * (p.blink ? 40 : 6); p.vz = p.bz * (p.blink ? 40 : 6); } p.x += p.vx * DT; p.z += p.vz * DT;
    if (i.jump && p.y === 0 && !p.held) { p.vy = 5.3; this.emit('jump', p.x, p.z); } p.held = i.jump;
    if (p.vy || p.y) { p.vy -= 15.5 * DT; p.y += p.vy * DT; if (p.y <= 0) { p.y = 0; if (p.vy < -2) this.emit('land', p.x, p.z); p.vy = 0; } }
    this.bump(p, 0.36, false);
    if (p.y === 0) { p.step += Math.hypot(p.vx, p.vz) * DT; if (p.step > (dash ? 2.6 : 2.1)) { p.step = 0; this.emit('step', p.x, p.z); } }
    if (!busy) { if (i.fire && (WEAPONS[p.w].auto || !p.trig)) this.fire(); if (i.reload) this.reload(); if (i.slash) this.slash(); } p.trig = i.fire;
    // where everyone has to go to reach the Runner, or the hologram they take for the Runner
    this.prey = this.spells.find((q) => q.k === 'decoy') || p; const cx = clamp(cellOf(this.prey.x), 0, this.m.n - 1), cz = clamp(cellOf(this.prey.z), 0, this.m.n - 1); if (this.at !== cz * this.m.n + cx) { this.at = cz * this.m.n + cx; this.flow = distances(this.m, cx, cz); }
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
      if (q.k === 'health') { if (p.hp >= 100) continue; p.hp = Math.min(100, p.hp + 35); } else { if (p.guns.every((w) => p.ammo[w][1] >= WEAPONS[w].spare)) continue; p.ammo.forEach((a, w) => { a[1] = Math.min(WEAPONS[w].spare, a[1] + Math.ceil(WEAPONS[w].spare * 0.35)); }); }
      q.got = true; q.back = this.training ? 8 : 0; this.emit('pick', qx, qz, q.k);
    } else if (q.back && (q.back -= DT) <= 0) q.got = false;
    this.drops = this.drops.filter((q) => !q.got);
    if (beat) for (const t of this.traps) this.trap(t);
    if (beat) for (const q of this.rifts) if (q.left) { q.at -= DT; const d = this.flow[q.z * this.m.n + q.x]; if (!q.on && d >= 0 && d <= 5) { q.on = true; q.at = 1; this.emit('rift', mid(q.x), mid(q.z)); } if (q.on && q.at <= 0) { q.at = 3; q.left--; const e = this.make('skitter', mid(q.x), mid(q.z), q.d); e.hunt = 14; this.enemies.push(e); this.emit('spawn', e.x, e.z); } }
    if (beat) for (const e of [...this.enemies]) if (e.hp > 0) { if (e.kx || e.kz) { e.x += e.kx * DT; e.z += e.kz * DT; const k = Math.exp(-5 * DT); e.kx *= k; e.kz *= k; if (Math.abs(e.kx) + Math.abs(e.kz) < 0.3) e.kx = e.kz = 0; this.bump(e, Math.min(0.6, ENEMIES[e.k].r), true); } this.think(e); }
    if (beat) for (const w of this.waves) { w.r += 7.5 * DT; const dx = p.x - w.x, dz = p.z - w.z; if (!w.hit && Math.abs(Math.hypot(dx, dz) - w.r) < 0.4 && p.y < 0.25 && this.sees(w.x, w.z, p.x, p.z)) { w.hit = true; this.hurt(14, w.x, w.z, 'quake'); } } this.waves = this.waves.filter((w) => w.r < 5.5);
    this.magic(); const h = DT * (held ? 0.25 : 1); for (const b of this.bolts) {
      if (b.mine) { this.rocket(b); continue; }
      b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.life -= h; const bx = cellOf(b.x), bz = cellOf(b.z);
      if (Math.hypot(b.x - p.x, b.z - p.z) < 0.5 && b.y > p.y && b.y < p.y + 1.85) { b.life = 0; this.hurt(b.v, b.x - b.vx * 0.1, b.z - b.vz * 0.1, 'bolt'); } else if (this.prey !== p && Math.hypot(b.x - this.prey.x, b.z - this.prey.z) < 0.5) { b.life = 0; this.prey.hp -= b.v; this.emit('spark', b.x, b.z, b.y); }
      else if (b.y < 0 || b.y > HIGH + 1 || this.ray(b.x, b.z, b.vx / b.s, b.vz / b.s, b.s * h * 1.5) < b.s * h || !inside(this.m, bx, bz)) { b.life = 0; this.emit('spark', b.x, b.z, b.y); }
    }
    this.bolts = this.bolts.filter((b) => b.life > 0);
  }

  rocket(b) { // turns towards its target until it hits something
    let g = this.enemies.find((e) => e.id === b.goal); if (!g) { g = this.enemies.filter((e) => Math.hypot(e.x - b.x, e.z - b.z) < 12 && this.sees(b.x, b.z, e.x, e.z)).sort((a, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z))[0]; if (g) b.goal = g.id; }
    b.life -= DT; const age = 3.2 - b.life, K = g && ENEMIES[g.k], v = 9 + age * 9, to = g ? [g.x - b.x, (g.y || 0) + (K.h + (K.low || 0)) / 2 - b.y, g.z - b.z] : [b.vx, -b.y * 0.4, b.vz], l = Math.hypot(...to) || 1, k = age < 0.16 ? 0 : Math.min(1, DT * (3 + age * 14)), w = (this.r() - 0.5) * 1.4; b.vx += (to[0] / l * v - b.vx) * k + w; b.vy += (to[1] / l * v - b.vy) * k; b.vz += (to[2] / l * v - b.vz) * k - w; b.s = Math.hypot(b.vx, b.vz) || 1;
    const hit = this.enemies.some((e) => Math.hypot(e.x - b.x, e.z - b.z) < 0.75 && Math.abs(b.y - (e.y || 0) - ENEMIES[e.k].h / 2) < 1.4), wall = this.ray(b.x, b.z, b.vx / b.s, b.vz / b.s, b.s * DT * 1.5) < b.s * DT || b.y < 0.05; if (hit || wall || b.life <= 0) { b.life = 0; this.blast(b.x, b.z, 1.7, b.v); return; } b.x += b.vx * DT; b.y = Math.min(HIGH - 0.2, b.y + b.vy * DT); b.z += b.vz * DT;
  }
  magic() { // black holes, holograms and whatever is falling from the sky
    for (const q of this.spells) {
      q.life -= DT;
      if (q.k === 'hole') { for (const e of this.enemies) { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz); if (d > 8 || !this.sees(q.x, q.z, e.x, e.z)) continue; const v = Math.min(d, 7.5 * (1.15 - d / 10) * DT); e.stun = Math.max(e.stun, 0.35); e.wind = e.go = 0; if (d > 0.05) { e.x += dx / d * v - dz / d * v * 0.45; e.z += dz / d * v + dx / d * v * 0.45; } this.bump(e, Math.min(0.6, ENEMIES[e.k].r), true); } this.bolts = this.bolts.filter((b) => b.mine || Math.hypot(b.x - q.x, b.z - q.z) > 2.5); if (q.life <= 0) { this.emit('collapse', q.x, q.z); this.blast(q.x, q.z, 4.4, 160); } }
      if (q.k === 'decoy') { q.x += q.vx * DT; q.z += q.vz * DT; if (this.bump(q, 0.36, true)) q.vx = q.vz = 0; if (q.hp <= 0) q.life = 0; if (q.life <= 0) this.blast(q.x, q.z, 3.4, 80); }
      if (q.k === 'smite' && q.life <= 0) { this.emit('smite', q.x, q.z); this.blast(q.x, q.z, 3, 140); } if (q.k === 'mortar' && q.life <= 0) this.explode(q.x, q.z, 3.2, 34);
    } this.spells = this.spells.filter((q) => q.life > 0);
  }
  harm(v, x, z, why) { if (this.prey === this.p) this.hurt(v, x, z, why); else { this.prey.hp -= v; this.emit('spark', this.prey.x, this.prey.z, 1.2); } }

  bolt(x, y, z, v, speed, side = 0) { const p = this.prey, lead = p.blink ? 0 : 0.18, ax = p.x + p.vx * lead - x, dy = p.y + 1.1 - y, az = p.z + p.vz * lead - z, dx = ax * Math.cos(side) + az * Math.sin(side), dz = az * Math.cos(side) - ax * Math.sin(side), d = Math.hypot(dx, dy, dz) || 1, s = speed / d; this.bolts.push({ id: this.nextId++, x, y, z, vx: dx * s, vy: dy * s, vz: dz * s, s: speed, v, life: 4 }); this.emit('bolt', x, z); }

  dart(x, y, z, dx, dz) { this.bolts.push({ id: this.nextId++, x, y, z, vx: dx * 17, vy: 0, vz: dz * 17, s: 17, v: 9, life: 2 }); this.emit('dart', x, z); }
  caught(x, z, reach, v) { for (const e of [...this.enemies]) if (e.hunt > 0 && !e.y && Math.abs(e.x - x) < reach && Math.abs(e.z - z) < reach) this.hitEnemy(e, v); } // enemies that are chasing someone don't look where they step

  trap(t) {
    const p = this.p, x = mid(t.x), z = mid(t.z), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); t.seen = Math.max(0, t.seen - DT); t.at = Math.max(0, t.at - DT);
    if (t.stun > 0) { t.stun = Math.max(0, t.stun - DT); return; }
    const inCell = Math.abs(dx) < CELL / 2 && Math.abs(dz) < CELL / 2;
    const B = this.over > 0 ? 1.4 : 1, tt = this.tt;
    if (t.k === 'laser') { const off = t.d % 2 ? dx : dz, was = t.was; t.was = Math.sign(off) || 1; if (inCell && !t.at && p.y < 0.4 && (Math.abs(off) < 0.3 || (was && was !== t.was && Math.abs(off) < 0.6))) { t.at = 1.4 / B; t.seen = 3; this.hurt(22 * B, x, z, 'laser'); this.emit('zap', x, z); for (const e of this.enemies) if (this.near(e) < 6) e.hunt = Math.max(e.hunt, 8); } }
    if (t.k === 'sweep' && d < 1.95 && d > 0.3 && !t.at && p.y < 0.4) { const a = sweepAt(tt, t), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); if (off < 0.28) { t.at = 0.9; this.hurt(20 * B, x, z, 'laser'); this.emit('zap', x, z); } }
    if (t.k === 'spikes') { const on = Math.abs(dx) < 1.4 && Math.abs(dz) < 1.4 && p.y < 0.9, foe = !t.st && this.enemies.some((e) => e.hunt > 0 && !e.y && e.k !== 'seeker' && Math.abs(e.x - x) < 1.2 && Math.abs(e.z - z) < 1.2 && this.near(e) < 4); if (!t.st && ((on && p.y < 0.2) || foe)) { t.st = 1; t.at = 0.42 / B; this.emit('click', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; t.at = 1.1; this.emit('spikes', x, z); if (on) this.hurt(28 * B, x, z, 'spikes'); this.caught(x, z, 1.4, 55); } else if (t.st === 2) { if (on && t.at > 0.9 && !p.safe) p.slow = 0.3; if (!t.at) { t.st = 3; t.at = 1.6 / B; } } else if (t.st === 3 && !t.at) t.st = 0; }
    if (t.k === 'flame') { const on = flameOn(tt, t); if (on && !t.was && d < 26) this.emit('flame', x, z); if (on && !t.was) for (const g of this.traps) if (g.k === 'gas' && Math.abs(g.x - t.x) + Math.abs(g.z - t.z) === 1 && this.sees(x, z, mid(g.x), mid(g.z))) this.ignite(g); t.was = on; if (on && !t.at) { t.at = 0.25; if (d < 1.15) this.hurt(7 * B, x, z, 'flame'); this.caught(x, z, 0.95, 9); } }
    if (t.k === 'blade' && !t.at) { const swing = Math.sin(bladeAt(tt, t)) * 2.1, met = (ox, oz) => Math.abs(t.d % 2 ? ox : oz) < 0.45 && Math.abs((t.d % 2 ? oz : ox) - swing) < 0.7, foe = this.enemies.find((e) => e.hunt > 0 && !e.y && met(e.x - x, e.z - z)); if (inCell && met(dx, dz)) { t.at = 0.9; this.hurt(30 * B, x, z, 'blade'); this.emit('slashed', x, z); } else if (foe) { t.at = 0.6; this.hitEnemy(foe, 50); this.emit('slashed', x, z); } }
    if (t.k === 'turret' && t.hp > 0) { const sight = d < 15 && !p.ghost && this.sees(x, z, p.x, p.z); t.yaw = sight ? Math.atan2(dx, dz) : (t.yaw || 0) + DT * 0.6; if (!sight) { t.st = Math.max(0, t.st - DT); t.n = 0; } else { if (!t.st) this.emit('lock', x, z); t.st = Math.min(1, t.st + DT * 1.4 * B); if (t.st >= 1 && !t.at) { t.n = ((t.n || 0) + 1) % 3; t.at = (t.n ? 0.13 : 1.05) / B; this.bolt(x + dx / d * 0.7, 1.25, z + dz / d * 0.7, 6 * B, 15, (this.r() - 0.5) * 0.07); } } }
    if (t.k === 'mine') { if (!t.st && d < 1.35 && p.y < 0.5) { t.st = 1; t.at = 0.5; this.emit('beep', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; this.explode(x, z); } }
    if (t.k === 'gas') { if (t.st) { if (!t.at) t.st = 0; } else if (d < 2.1 && !t.at) { t.at = 0.5; this.hurt(4 * B, x, z, 'gas'); } }
    if (t.k === 'tesla' && t.hp > 0) { const close = d < 3.3 && !p.ghost && this.sees(x, z, p.x, p.z); if (!t.st && close) { t.st = 1; t.at = 0.95 / B; this.emit('hum', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; t.at = 1.7 / B; if (d < 3.5 && this.sees(x, z, p.x, p.z)) { this.emit('arc', x, z, [Math.round(p.x * 100) / 100, Math.round((p.y + 1.1) * 100) / 100, Math.round(p.z * 100) / 100]); this.hurt(18 * B, x, z, 'tesla'); if (!p.safe) p.slow = 0.7; } else this.emit('arc', x, z, [x + this.r() * 2 - 1, 0.05, z + this.r() * 2 - 1]); for (const e of [...this.enemies]) if (e.hunt > 0 && Math.hypot(e.x - x, e.z - z) < 3 && this.sees(x, z, e.x, e.z)) { this.emit('arc', x, z, [e.x, 0.9, e.z]); e.stun = Math.max(e.stun, 1.5); this.hitEnemy(e, 15); } } else if (t.st === 2 && !t.at) t.st = 0; }
    if (t.k === 'crusher') { const on = Math.abs(dx) < 1.35 && Math.abs(dz) < 1.35; if (!t.st && on) { t.st = 1; t.at = 0.62 / B; this.emit('rumble', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; t.at = 0.9; this.emit('crush', x, z); if (on) { this.hurt(45 * B, x, z, 'crusher'); if (!p.safe) p.slow = 0.9; } this.caught(x, z, 1.4, 150); } else if (t.st === 2 && !t.at) { t.st = 3; t.at = 1.5; } else if (t.st === 3 && !t.at) t.st = 0; }
    if (t.k === 'darts') { const [ax, az] = DIRS[t.d], along = dx * ax + dz * az, across = Math.abs(dx * az - dz * ax), fx = x - ax * 1.35, fz = z - az * 1.35; if (!t.st && !t.at && along > -1 && along < CELL * 4 && across < 0.9 && p.y < 1.4 && this.sees(fx, fz, p.x, p.z)) { t.st = 1; t.at = 0.4 / B; t.n = 0; this.emit('click', fx, fz); } else if (t.st === 1 && !t.at) { const o = (t.n - 1) * 0.42; this.dart(fx + ax * 0.45 + az * o, 1.15, fz + az * 0.45 + ax * o, ax, az); t.at = 0.12; if (++t.n > 2) { t.st = 0; t.at = 2.4 / B; } } }
    if (t.k === 'mimic' && !t.st && d < 1.35) { t.st = 1; this.emit('mimic', x, z); this.hurt(12, x, z, 'mimic'); const e = this.make('skitter', x, z); e.hunt = 12; e.wait = 0.7; this.enemies.push(e); }
    if (t.k === 'saw') { const o = sawAt(tt, t), hx = t.d % 2 ? o : 0, hz = t.d % 2 ? 0 : o; if (!t.at && Math.hypot(dx - hx, dz - hz) < 0.68 && p.y < 0.55) { t.at = 0.8; this.hurt(26 * B, x + hx, z + hz, 'saw'); this.emit('slashed', x + hx, z + hz); } else if (!t.at) { const e = this.enemies.find((q) => q.hunt > 0 && !q.y && q.k !== 'seeker' && Math.hypot(q.x - x - hx, q.z - z - hz) < 0.75); if (e) { t.at = 0.5; this.hitEnemy(e, 45); this.emit('slashed', e.x, e.z); } } }
    if (t.k === 'gale') { const on = galeOn(tt, t), [ax, az] = DIRS[t.d], along = dx * ax + dz * az, across = Math.abs(dx * az - dz * ax); if (on && !t.was && d < 26) this.emit('gale', x, z); t.was = on; if (on && along > -1.4 && along < CELL * 3.4 && across < 1.7 && !p.blink && this.sees(x, z, p.x, p.z)) { const v = 74 * B * (1 - along / (CELL * 4.4)) * (p.y ? 0.35 : 1); p.vx += ax * v * DT; p.vz += az * v * DT; } }
    if (t.k === 'cryo') { const on = cryoOn(tt, t); if (on && !t.was && d < 24) this.emit('cryo', x, z); t.was = on; if (on && d < 1.7 && !t.at && p.y < 1) { t.at = 1.5; this.hurt(8 * B, x, z, 'cryo'); if (!p.safe && !p.ward) { p.slow = 2.2; p.stamina = 0; p.tired = true; } } }
    if (t.k === 'siren' && t.hp > 0 && !t.at && d < CELL * 2.2 && !p.ghost && this.sees(x, z, p.x, p.z)) { t.at = 16 / B; t.st = 1; this.emit('siren', x, z); for (const e of this.enemies) { const n = this.flow[cellOf(e.z) * this.m.n + cellOf(e.x)]; if (n >= 0 && n < 13) e.hunt = Math.max(e.hunt, 14); } } if (t.k === 'siren' && t.st && t.at < 12) t.st = 0;
    if (t.k === 'tar' && Math.abs(dx) < 1.6 && Math.abs(dz) < 1.6 && p.y < 0.1) p.slow = 0.15;
    if (t.k === 'recall' && !t.st && d < 1.1 && p.y < 0.4) { t.st = 1; const b = this.back; this.back = this.m.start; this.emit('recall', x, z); this.toStart(); this.back = b; }
  }

  watched(e, dx, dz, d) { const p = this.p; return !this.dark && d < 26 && (Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz) / d > 0.55 && this.sees(p.x, p.z, e.x, e.z, 26); } // dx, dz: from the enemy to the Runner
  think(e) {
    const p = this.prey, K = ENEMIES[e.k], dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.01, to = Math.atan2(dx, dz); e.hurt = Math.max(0, e.hurt - DT); e.wait = Math.max(0, e.wait - DT); e.rest = Math.max(0, e.rest - DT);
    if (e.stun > 0) { e.stun = Math.max(0, e.stun - DT); e.go = 0; e.y = Math.max(0, e.y - DT * 5); return; }
    if (e.go > 0) { this.rush(e, K, dx, dz, d); return; }
    const sight = this.sees(e.x, e.z, p.x, p.z, 22) && p.safe <= 0 && !(p.ghost > 0), front = Math.cos(turn(e.yaw, to)), asleep = e.o === 3 && !e.hunt;
    if (sight && (asleep ? d < CELL * 1.7 : front > -0.2 || d < 6)) { if (!e.hunt) { this.emit('spot', e.x, e.z, e.k); e.wait = Math.max(e.wait, 0.35); } e.hunt = 7; } else e.hunt = Math.max(0, e.hunt - DT);
    if (e.k === 'effigy' && this.watched(e, dx, dz, d)) { e.wind = 0; return; } // turned to stone by a look
    const mad = this.frenzy > 0 && this.near(e) < 14, go = K.speed * (mad ? 1.35 : 1) * (K.shield && !(e.sh > 0) ? 1.5 : 1) * (this.training ? 0.6 : 1); let tx = 0, tz = 0, v = 0;
    if (e.wind > 0) { e.yaw += turn(e.yaw, to) * Math.min(1, DT * 5); if ((e.wind -= DT) <= 0) { e.wind = 0; this.strike(e, K, dx, dz, d, sight); } return; } // about to strike: this is the moment to step back
    if (e.hunt > 0 || mad) {
      const start = (act) => { e.act = act; e.wind = act === 2 ? K.wind2 : K.wind; this.emit('wind', e.x, e.z, act === 2 ? e.k + '2' : e.k); };
      if (sight && !e.wait) {
        if (e.k === 'skitter' && !e.rest && d > 2.4 && d < 5.6 && this.clear(e, p, 0.4)) return start(2);
        if (e.k === 'brute' && !e.rest && d > 4 && d < 13 && this.clear(e, p, 0.6)) return start(2);
        if (d < K.range) return start(e.k === 'seeker' && (e.shots = (e.shots || 0) + 1) % 3 === 0 ? 2 : 1);
      }
      if (sight && e.k === 'seeker') { const back = d < 6 ? -1 : d > 11 ? 1 : 0, s = Math.sin(this.t * 0.7 + e.id) * 0.8; tx = dx / d * back + dz / d * s; tz = dz / d * back - dx / d * s; v = go * 0.8; }
      else if (sight && !(this.m.v.includes(2) || this.m.h.includes(2)) && this.clear(e, p, K.r)) { const s = (e.k === 'skitter' || e.k === 'ticker') && d > 2.2 ? Math.sin(this.t * 4.5 + e.id * 2) * 0.75 : 0; tx = dx / d + dz / d * s; tz = dz / d - dx / d * s; v = d > K.range * 0.7 ? go : 0; if (e.k === 'skitter' && e.wait > 0 && d < 3.6) { const w = e.id % 2 ? 1 : -1, out = d < 3 ? -0.7 : 0; tx = dx / d * out + dz / d * w; tz = dz / d * out - dx / d * w; v = go; } } // circles until it is ready again
      else { const q = this.next(e); if (q) { tx = q[0] - e.x; tz = q[1] - e.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; v = sight && d < K.range * 0.7 ? 0 : go; } }
    } else if (e.o === 4 && e.r) { const q = this.route(e); if (q && !e.wait) { tx = q[0] - e.x; tz = q[1] - e.z; v = go * (e.k === 'effigy' ? 0.2 : 0.5); if (Math.hypot(tx, tz) < 0.05) v = 0; } else if (e.wait) e.yaw += DT * 0.8;
    } else if (e.o === 1 || e.o === 3) { if (e.o === 1) e.yaw += turn(e.yaw, Math.atan2(DIRS[e.d][0], DIRS[e.d][1]) + Math.sin(this.t * 0.6 + e.id) * 1.2) * Math.min(1, DT * 3); }
    else { // walk up and down the way it was placed, or take any turn
      const cx = cellOf(e.x), cz = cellOf(e.z), at = cz * this.m.n + cx, open = (w) => !wallAt(this.m, cx, cz, w) && inside(this.m, cx + DIRS[w][0], cz + DIRS[w][1]) && !this.gates.has(edge(this.m, cx, cz, w).join()), past = (e.x - mid(cx)) * DIRS[e.d][0] + (e.z - mid(cz)) * DIRS[e.d][1] >= 0;
      if (e.o === 2 && past && e.at !== at) { e.at = at; const ways = [0, 1, 2, 3].filter((w) => open(w) && w !== (e.d + 2) % 4); if (ways.length) e.d = ways[this.r() * ways.length | 0]; }
      const [ax, az] = DIRS[e.d]; if (!open(e.d) && past) { e.d = (e.d + 2) % 4; e.wait = 1; } else if (!e.wait) { tx = ax + (ax ? 0 : (mid(cx) - e.x) * 0.8); tz = az + (az ? 0 : (mid(cz) - e.z) * 0.8); v = go * (e.k === 'effigy' ? 0.2 : 0.42); }
      if (e.wait) e.yaw += DT * 0.8;
    }
    for (const q of this.enemies) if (q !== e) { const ox = e.x - q.x, oz = e.z - q.z, o = Math.hypot(ox, oz), r = K.r + ENEMIES[q.k].r; if (o < r && o > 0.001) { e.x += ox / o * (r - o) * 0.2; e.z += oz / o * (r - o) * 0.2; } }
    if (v) { const l = Math.hypot(tx, tz) || 1; e.x += tx / l * v * DT; e.z += tz / l * v * DT; e.walk += v * DT; }
    if (v || (sight && e.hunt > 0)) e.yaw += turn(e.yaw, (sight && (e.k === 'seeker' || e.k === 'warden')) || !v ? to : Math.atan2(tx, tz)) * Math.min(1, DT * (e.k === 'warden' ? 2.4 : 9));
    this.apart(e, K); this.bump(e, Math.min(0.6, K.r), true);
  }
  apart(e, K) { const p = this.prey, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), near = K.near || K.r + 0.4; if (d < near && d > 0.01) { e.x -= dx / d * (near - d); e.z -= dz / d * (near - d); } }
  strike(e, K, dx, dz, d, sight) { // the wind-up is over
    const p = this.prey, front = Math.cos(turn(e.yaw, Math.atan2(dx, dz))); e.wait = K.wait; e.did = false;
    if (e.act === 2) {
      if (e.k === 'skitter') { const far = clamp(d - 0.3, 1.5, 5.6); e.go = 0.44; e.vx = dx / d * far / 0.44; e.vz = dz / d * far / 0.44; e.rest = 2.5 + this.r() * 2.5; this.emit('leap', e.x, e.z); }
      if (e.k === 'brute') { e.go = 1.35; e.vx = dx / d * 8.8; e.vz = dz / d * 8.8; e.yaw = Math.atan2(dx, dz); e.rest = 5 + this.r() * 3; this.emit('rush', e.x, e.z); }
      if (e.k === 'seeker') { e.go = 0.5; e.n = 0; } return;
    }
    if (e.k === 'seeker') { if (sight) this.bolt(e.x + dx / d * 0.6, 1.6, e.z + dz / d * 0.6, K.dmg, 11); return; }
    if (e.k === 'ticker') { e.hp = 0; this.enemies = this.enemies.filter((q) => q !== e); this.explode(e.x, e.z, 3, K.dmg); if (this.training) this.enemies.push(this.make('ticker', mid(this.r() * this.m.n | 0), mid(this.r() * this.m.n | 0))); return; }
    this.emit('strike', e.x, e.z, e.k); const hit = d < K.range + 0.35 && sight && p.y < 1.3 && front > 0.3; if (hit) { this.harm(K.dmg, e.x, e.z, e.k); if (e.k === 'warden' && !p.safe) { p.vx += dx / d * 13; p.vz += dz / d * 13; } }
    if (e.k === 'brute') { this.waves.push({ x: e.x + Math.sin(e.yaw) * 0.9, z: e.z + Math.cos(e.yaw) * 0.9, r: 0.4, hit }); this.emit('quake', e.x + Math.sin(e.yaw) * 0.9, e.z + Math.cos(e.yaw) * 0.9); }
    if (e.k === 'skitter') { const s = this.r() < 0.5 ? 1 : -1; e.act = 3; e.go = 0.26; e.vx = (-dx + dz * s * 0.8) / d * 5.5; e.vz = (-dz - dx * s * 0.8) / d * 5.5; }
  }
  rush(e, K, dx, dz, d) { // leaps, charges, dodges and bursts of fire
    const p = this.prey; e.go -= DT; e.hurt = Math.max(0, e.hurt);
    if (e.k === 'seeker' && e.act === 2) { e.yaw += turn(e.yaw, Math.atan2(dx, dz)) * Math.min(1, DT * 6); if (e.n < 3 && e.go < 0.48 - e.n * 0.15) { if (this.sees(e.x, e.z, p.x, p.z)) this.bolt(e.x + dx / d * 0.6, 1.6, e.z + dz / d * 0.6, K.dmg * 0.8, 10, (e.n - 1) * 0.2); e.n++; } }
    else {
      const ox = e.x, oz = e.z, step = Math.hypot(e.vx, e.vz) * DT; e.x += e.vx * DT; e.z += e.vz * DT; e.walk += step; if (e.act === 2) this.enemies.forEach((q) => { if (q !== e && e.k === 'brute') { const l = Math.hypot(q.x - e.x, q.z - e.z); if (l < 1.2 && l > 0.01) { q.x += (q.x - e.x) / l * 0.1; q.z += (q.z - e.z) / l * 0.1; } } });
      this.bump(e, Math.min(0.6, K.r), true); const moved = Math.hypot(e.x - ox, e.z - oz);
      if (e.k === 'skitter' && e.act === 2) { e.y = Math.sin(clamp(1 - e.go / 0.44, 0, 1) * Math.PI) * 1.05; if (!e.did && d < 1.15 && p.y < e.y + 0.9) { e.did = true; this.harm(K.dmg * 1.5, e.x, e.z, 'skitter'); this.emit('strike', e.x, e.z, 'skitter'); } }
      if (e.k === 'brute') { if (!e.did && d < 1.5) { e.did = true; if (!p.safe) { p.vx += e.vx * 1.4; p.vz += e.vz * 1.4; } this.harm(28, e.x, e.z, 'brute'); this.emit('strike', e.x, e.z, 'ram'); e.go = Math.min(e.go, 0.2); } else if (moved < step * 0.4) { e.go = 0; e.stun = 2; this.emit('crash', e.x, e.z); } }
      this.apart(e, K);
    }
    if (e.go <= 0) { e.go = e.y = e.act = 0; }
  }
  route(e) { // the middle of the next cell on its route; after a chase it first walks back to it
    const r = e.r, n = r.length / 2; e.ring ??= isLoop(this.m, r); let x = r[e.leg * 2], z = r[e.leg * 2 + 1];
    if (Math.hypot(mid(x) - e.x, mid(z) - e.z) < 0.35) { if (e.ring) e.leg = (e.leg + 1) % n; else { if (e.leg + e.way < 0 || e.leg + e.way >= n) { e.way = -e.way; e.wait = 0.9; } e.leg += e.way; } x = r[e.leg * 2]; z = r[e.leg * 2 + 1]; }
    const cx = cellOf(e.x), cz = cellOf(e.z), d = DIRS.findIndex(([a, b]) => cx + a === x && cz + b === z); if ((cx === x && cz === z) || (d >= 0 && inside(this.m, cx, cz) && !wallAt(this.m, cx, cz, d) && Math.abs(DIRS[d][0] ? e.z - mid(cz) : e.x - mid(cx)) < 0.9)) return [mid(x), mid(z)];
    const key = z * this.m.n + x; if (e.goal !== key) { e.goal = key; e.flow = distances(this.m, x, z); } return this.next(e, e.flow);
  }
  clear(e, p, r) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1, ox = -dz / d * r, oz = dx / d * r; return this.sees(e.x + ox, e.z + oz, p.x + ox, p.z + oz) && this.sees(e.x - ox, e.z - oz, p.x - ox, p.z - oz); }
  next(e, flow = this.flow) { // the middle of the next cell on the way
    const n = this.m.n, cx = cellOf(e.x), cz = cellOf(e.z); if (!inside(this.m, cx, cz)) return null; const here = flow[cz * n + cx]; if (here <= 0) return here < 0 ? null : flow === this.flow ? [this.prey.x, this.prey.z] : [mid(cx), mid(cz)];
    for (let d = 0; d < 4; d++) { const x = cx + DIRS[d][0], z = cz + DIRS[d][1]; if (inside(this.m, x, z) && !wallAt(this.m, cx, cz, d) && flow[z * n + x] === here - 1) { const [k, i] = edge(this.m, cx, cz, d); if (this.shut(k, i, true)) return [mid(cx), mid(cz)]; // wait at a closed gate
      const ax = DIRS[d][0], az = DIRS[d][1], side = ax ? e.z - mid(cz) : e.x - mid(cx); return Math.abs(side) > 0.9 ? [mid(cx) + ax, mid(cz) + az] : [mid(x), mid(z)]; } }
    return null;
  }

  // ---------- for the people watching ----------
  save() {
    const r = (v) => Math.round(v * 100) / 100, p = this.p;
    return { t: r(this.t), l: r(this.left), p: [r(p.x), r(p.y), r(p.z), r(p.yaw), r(p.pitch), Math.ceil(p.hp), p.lives, p.w, p.reload > 0 ? 1 : 0, r(p.hold), r(p.charge), r(p.beam), r(p.blink), r(p.guard), r(p.ghost), r(p.mend), r(p.drone), r(p.ward), r(p.surge)], a: this.spells.map((q) => [q.id, SPELLS.indexOf(q.k), r(q.x), r(q.z), r(q.life), r(Math.atan2(q.vx || 0, q.vz || 0))]), e: this.enemies.map((e) => [e.id, Object.keys(ENEMIES).indexOf(e.k), r(e.x), r(e.z), r(e.yaw), Math.ceil(e.hp), r(e.wind), r(e.stun), e.hunt > 0 ? 1 : e.o === 3 ? -1 : 0, r(e.y), e.act, r(e.go), Math.ceil(e.sh)]),
      q: this.traps.filter((t) => t.st || t.seen || t.stun || t.hp <= 0 || TOUGH[t.k]).map((t) => [t.i, r(t.st), r(t.seen), r(t.stun), Math.ceil(t.hp), r(t.yaw || 0)]), b: this.bolts.map((b) => [b.id, r(b.x), r(b.y), r(b.z), b.mine || 0]),
      i: this.items.map((q) => (q.got ? 1 : 0)).join(''), d: this.drops.map((q) => [q.k === 'health' ? 1 : 0, r(q.x), r(q.z)]), s: [this.lit, this.sealed].map((a) => a.map(Number)), o: this.open ? 1 : 0, k: [r(this.dark), r(this.frenzy), this.kills, r(this.over), r(this.still), r(this.tt)] };
  }
  load(s) { // positions glide towards these in the view
    const ok = (a, l) => Array.isArray(a) && a.length === l && a.every(Number.isFinite); if (!s || !Number.isFinite(s.t) || !ok(s.p, 19) || !Array.isArray(s.e) || s.e.length > 120 || !s.e.every((a) => ok(a, 13))) return false;
    const p = this.p; if (Math.abs(this.t - s.t) > 0.25) this.t = s.t; else this.t += (s.t - this.t) * 0.1; this.left = +s.l || 0; [p.nx, p.y, p.nz, p.nyaw, p.pitch, p.hp, p.lives, p.w, p.reload, p.hold, p.charge, p.beam, p.blink, p.guard, p.ghost, p.mend, p.drone, p.ward, p.surge] = s.p; if (!WEAPONS[p.w]) p.w = 0; if (Math.hypot(p.nx - p.x, p.nz - p.z) > 6) { p.x = p.nx; p.z = p.nz; }
    const old = new Map(this.enemies.map((e) => [e.id, e])); this.enemies = s.e.map(([id, k, x, z, yaw, hp, wind, stun, hunt, y, act, go, sh]) => { const e = old.get(id) || { id, k: Object.keys(ENEMIES)[k] || 'skitter', x, y, z, yaw, walk: 0, hurt: 0 }; if (hp < e.hp) e.hurt = 0.12; return Object.assign(e, { nx: x, ny: y, nz: z, nyaw: yaw, hp, wind, stun, hunt, act, go, sh }); });
    const live = new Map((s.q || []).map((a) => [a[0], a])); for (const t of this.traps) { const a = live.get(t.i) || [0, 0, 0, 0, TOUGH[t.k] || 1, t.yaw || 0]; [, t.st, t.seen, t.stun, t.hp, t.yaw] = a; }
    const flying = new Map(this.bolts.map((b) => [b.id, b])); this.bolts = (s.b || []).slice(0, 80).filter((a) => ok(a, 5)).map(([id, x, y, z, mine]) => Object.assign(flying.get(id) || { id, x, y, z, mine }, { nx: x, ny: y, nz: z }));
    const cast = new Map(this.spells.map((q) => [q.id, q])); this.spells = (Array.isArray(s.a) ? s.a : []).slice(0, 20).filter((a) => ok(a, 6) && SPELLS[a[1]]).map(([id, k, x, z, life, dir]) => Object.assign(cast.get(id) || { id, x, z }, { k: SPELLS[k], nx: x, nz: z, life, dir }));
    this.items.forEach((q, i) => { q.got = s.i?.[i] === '1'; }); this.drops = (s.d || []).slice(0, 60).filter((a) => ok(a, 3)).map(([k, x, z]) => ({ k: k ? 'health' : 'ammo', x, z }));
    if (Array.isArray(s.s)) { this.lit = [0, 1, 2].map((i) => !!s.s[0]?.[i]); this.sealed = [0, 1, 2].map((i) => !!s.s[1]?.[i]); } this.open = !!s.o; const [dark, frenzy, kills, over, still, tt] = Array.from({ length: 6 }, (_, i) => +s.k?.[i] || 0); Object.assign(this, { dark, frenzy, kills, over, still }); this.tt += Math.abs(tt - this.tt) > 0.25 ? tt - this.tt : (tt - this.tt) * 0.2; return true;
  }
  glide(dt, k = 1 - Math.exp(-14 * dt)) { // move everything between two messages; k is how much of the way
    const p = this.p; this.t += dt; this.tt += dt * (this.still > 0 ? 0.25 : 1) * (this.over > 0 ? 1.7 : 1); if (p.nx !== undefined) { const ox = p.x, oz = p.z; p.x += (p.nx - p.x) * k; p.z += (p.nz - p.z) * k; p.yaw += turn(p.yaw, p.nyaw) * k; if (dt > 0) { p.vx = (p.x - ox) / dt; p.vz = (p.z - oz) / dt; } }
    for (const e of this.enemies) { const ox = e.x, oz = e.z; e.hurt = Math.max(0, e.hurt - dt); if (Math.hypot(e.nx - e.x, e.nz - e.z) > 5) { e.x = e.nx; e.z = e.nz; } e.x += (e.nx - e.x) * k; e.z += (e.nz - e.z) * k; e.y += (e.ny - e.y) * k; e.yaw += turn(e.yaw, e.nyaw) * k; e.walk += Math.hypot(e.x - ox, e.z - oz); }
    for (const q of this.spells) { q.x += (q.nx - q.x) * k; q.z += (q.nz - q.z) * k; q.life -= dt; }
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
  if (foe) { const K = ENEMIES[foe.k]; look = Math.atan2(p.x - foe.x, p.z - foe.z); const y = ((K.low || 0) + K.h) / 2 + (foe.y || 0); p.pitch = Math.atan2(y - 1.62, best); const [g0, g1] = p.guns; i.w = best < 6 ? g1 : g0; if (!p.ammo[i.w][0] && !p.ammo[i.w][1]) i.w = i.w === g0 ? g1 : g0; if (best < 2.4) i.slash = true; if (best < 9 && Math.abs(turn(p.yaw, look)) < 0.3) i.beam = true; if (sim.enemies.filter((e) => e.hunt > 0 && Math.hypot(e.x - p.x, e.z - p.z) < 7).length > 2) for (const k of ['still', 'wave', 'hole', 'ghost', 'decoy', 'guard']) i[k] = true; for (const k of ['chain', 'swarm', 'drone']) i[k] = true; if (p.hp < 45) i.mend = true; }
  else if (walk) look = Math.atan2(p.x - walk[0], p.z - walk[1]);
  if (look !== null) p.yaw += clamp(turn(p.yaw, look), -0.09, 0.09); if (foe) i.fire = Math.abs(turn(p.yaw, look)) < 0.08 && (sim.t * 60 | 0) % 8 !== 0;
  if (walk && !(foe && best < 9 && ENEMIES[foe.k].speed > 2.5)) { const a = Math.atan2(walk[0] - p.x, walk[1] - p.z), rel = a - p.yaw; i.x = Math.sin(rel); i.z = Math.cos(rel); } else if (foe && best < 4) { i.z = 1; }
  const near = sim.traps.find((t) => ['laser', 'sweep', 'mine', 'spikes'].includes(t.k) && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 1.5); if (near) i.jump = (sim.t * 60 | 0) % 40 < 4;
  if (!foe && p.ammo[p.w][0] < WEAPONS[p.w].mag * 0.5) i.reload = true;
  return i;
}
