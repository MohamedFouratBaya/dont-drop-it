// Where the pieces of the building go. Worked out from the maze alone, so every player sees the same building. Nothing here changes the rules: no piece is thicker than 0.14 m.
import { CELL, WALL, HIGH, DIRS, TRAPS, wallAt, inside, edge, grapples, gapsOf } from './rules.mjs';
export const BLOCK = 3; // cells along one side of a sector
export const hash = (a, b, c = 0, d = 0) => { let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 3, 1274126177) ^ Math.imul(d + 5, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const sector = (x, z) => 'ABCDEFGH'[x / BLOCK | 0] + ((z / BLOCK | 0) + 1); // B2: second column, second row, the same on the wall, on the floor and on the Oracle's map
const mid = (c) => (c + 0.5) * CELL, IN = CELL / 2 - WALL / 2, TURN = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
export const lamped = (k, x, z) => (x * 7 + z * 13 + (k === 'h' ? 3 : 0)) % 6 === 0; // these walls carry a lamp
// The way from a wall piece's front into the passage. d: the side of the cell the wall is on.
const spot = (x, z, d) => ({ x: mid(x) + DIRS[d][0] * IN, z: mid(z) + DIRS[d][1] * IN, r: Math.atan2(-DIRS[d][0], -DIRS[d][1]) });
// kit: { piece: weight }, dense: how many of the free walls carry something, over: how many straight passages have a beam above them
export function layout(m, { kit = {}, dense = 0.4, over = 0.3, posts = 0.4 } = {}) {
  const out = [], n = m.n, busy = new Set(), key = (x, z) => z * n + x, cell = (x, z) => busy.has(key(x, z)), traps = m.things.filter((t) => TRAPS[t.k] || t.k === 'rift'), gaps = new Set(traps.flatMap((t) => gapsOf(m, t)));
  for (const t of traps) busy.add(key(t.x, t.z)); for (const q of m.nodes) busy.add(key(q.x, q.z)); busy.add(key(m.exit.x, m.exit.z)); for (const [, x, z] of m.decor || []) busy.add(key(x, z));
  const near = (x, z) => traps.some((t) => Math.abs(t.x - x) + Math.abs(t.z - z) === 1), hooks = new Set(grapples(m).map((q) => key(q.cx, q.cz) * 4 + q.d)), total = Object.values(kit).reduce((a, b) => a + b, 0), had = new Map();
  const choose = (h, not) => { let k = h * total; for (const [name, w] of Object.entries(kit)) if ((k -= w) <= 0 && name !== not) return name; return Object.keys(kit).find((q) => q !== not); };
  const start = m.start, face = [0, 1, 2, 3].filter((d) => wallAt(m, start.x, start.z, d) === 1), bay = face.find((d) => !lamped(...wallKey(m, start.x, start.z, d))) ?? face[0];
  if (!cell(start.x, start.z)) { out.push({ k: 'Dock', x: mid(start.x), z: mid(start.z), r: 0 }); if (bay !== undefined) out.push({ k: 'Bay', ...spot(start.x, start.z, bay), c: [start.x, start.z, bay] }); }
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) {
    if (cell(x, z)) continue; const shut = [0, 1, 2, 3].filter((d) => wallAt(m, x, z, d)), home = x === start.x && z === start.z;
    for (const d of shut) {
      if ((home && d === bay) || wallAt(m, x, z, d) !== 1 || hooks.has(key(x, z) * 4 + d) || lamped(...wallKey(m, x, z, d)) || gaps.has(edge(m, x, z, d).join())) continue;
      const h = hash(x, z, d, 1), left = d + 3 & 3, right = d + 1 & 3, to = (q) => (!wallAt(m, x, z, q) && inside(m, x + DIRS[q][0], z + DIRS[q][1]) && sector(x + DIRS[q][0], z + DIRS[q][1]) !== sector(x, z) ? sector(x + DIRS[q][0], z + DIRS[q][1]) : ''), at = { ...spot(x, z, d), c: [x, z, d] }, a = to(left), b = to(right);
      const beside = [had.get(`${x + DIRS[left][0]},${z + DIRS[left][1]},${d}`), had.get(`${x + DIRS[right][0]},${z + DIRS[right][1]},${d}`)], put = (k, more) => { out.push({ k, ...at, ...more }); had.set(`${x},${z},${d}`, k); };
      if (shut.length === 3 && !shut.includes(d + 2 & 3)) { put('Barrier'); continue; } // the end of a dead end
      if ((a || b) && !beside.includes('Sign') && had.get(`${x},${z},${d + 2 & 3}`) !== 'Sign' && h < 0.62) { put('Sign', { here: sector(x, z), left: a, right: b }); continue; } // where one sector meets the next
      if (near(x, z) && h < 0.34) { put(h < 0.17 ? 'Electric' : 'Broken'); continue; } // machines have a fuse box nearby, and leave marks
      if (total && h < dense) put(choose(hash(x, z, d, 2), beside[0] || beside[1])); else if (h > 0.955) out.push({ k: 'Mark', ...at, text: `R-${String(1 + hash(x, z, d, 3) * 98 | 0).padStart(2, '0')}` }); // a Runner who was here before
    }
    const way = shut.length === 2 && shut[0] + 2 === shut[1] ? shut[0] + 1 & 3 : -1; // which way a straight passage runs
    if (way >= 0 && !home && hash(x, z, 9) < over && !had.get(`g${x - DIRS[way][0]},${z - DIRS[way][1]}`)) { out.push({ k: 'Gantry', x: mid(x), z: mid(z), r: TURN[way], light: true }); had.set(`g${x},${z}`, 1); had.set(`g${x + DIRS[way][0]},${z + DIRS[way][1]}`, 1); }
    else if (!home && hash(x, z, 8) < 0.13) out.push({ k: 'Grate', x: mid(x), z: mid(z), r: way >= 0 ? TURN[way] : 0 });
  }
  for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) { // irons around some of the posts
    if (hash(x, z, 7) > posts) continue; const cells = [[x - 1, z - 1], [x, z - 1], [x - 1, z], [x, z]].filter(([a, b]) => inside(m, a, b)); if (cells.some(([a, b]) => cell(a, b)) || !cells.length) continue;
    const arms = [x < n && m.h[z * n + x], x > 0 && m.h[z * n + x - 1], z < n && m.v[z * (n + 1) + x], z > 0 && m.v[(z - 1) * (n + 1) + x]]; if (arms.some((q) => q === 2) || !arms.some(Boolean)) continue; out.push({ k: 'Column', x: x * CELL, z: z * CELL, r: 0 });
  }
  for (let bz = 0; bz * BLOCK < n; bz++) for (let bx = 0; bx * BLOCK < n; bx++) { // the name of every sector, painted on its floor
    const c = [bx * BLOCK + 1, bz * BLOCK + 1], q = []; for (let z = bz * BLOCK; z < Math.min(n, bz * BLOCK + BLOCK); z++) for (let x = bx * BLOCK; x < Math.min(n, bx * BLOCK + BLOCK); x++) if (!cell(x, z) && !(x === start.x && z === start.z)) q.push([x, z]);
    q.sort((a, b) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) - Math.abs(b[0] - c[0]) - Math.abs(b[1] - c[1])); if (q[0]) { out.push({ k: 'Floor', x: mid(q[0][0]), z: mid(q[0][1]), r: 0, text: sector(...q[0]) }); const i = out.findIndex((o) => o.k === 'Grate' && o.x === mid(q[0][0]) && o.z === mid(q[0][1])); if (i >= 0) out.splice(i, 1); }
  }
  return out;
}
// The same number for a wall as in View.refresh: which grid it is in, and where.
function wallKey(m, x, z, d) { const [k, i] = edge(m, x, z, d), w = k === 'h' ? m.n : m.n + 1; return [k, i % w, i / w | 0]; }
export { HIGH };
