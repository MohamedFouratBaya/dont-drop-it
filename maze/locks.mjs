// The logic of the Oracle's locks, without a screen. Every lock is built from the round's number, so both computers know the same one.
// For every kind: a generator, a way to tell whether an answer opens it, and an answer that does (for the tests and the computer Oracle).
import { rng } from './rules.mjs';
export const KINDS = ['core', 'mirrors', 'rings', 'cipher', 'circuit', 'plan', 'order', 'tuner'];
export const NAMES = { core: 'Reactor core', mirrors: 'Mirrors', rings: 'Vault rings', cipher: 'Four signs', circuit: 'Power routes', plan: 'Torn floor plan', order: 'Security sequence', tuner: 'Two signals' };
const seedOf = (seed, i) => rng(seed * 31 + i * 7 + 5), mix = (r, list) => { const a = [...list]; for (let k = a.length - 1; k > 0; k--) { const j = r() * (k + 1) | 0; [a[k], a[j]] = [a[j], a[k]]; } return a; }, whole = (a, n, lo, hi) => Array.isArray(a) && a.length === n && a.every((v) => Number.isInteger(v) && v >= lo && v <= hi);
export const kindOf = (seed, i) => mix(rng(seed * 13 + 3), KINDS)[i % KINDS.length]; // three different kinds in a round
export const isCode = (seed, i) => kindOf(seed, i) === 'cipher';

// ---------- light through mirrors ----------
export const N = 6, D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const turn = (d, up) => (up ? [1, 0, 3, 2] : [3, 2, 1, 0])[d]; // up: a mirror like /
export function mirrorsOf(r) {
  let path, row, end; for (let tries = 0; ; tries++) { // a path of light that never crosses itself
    path = new Map(); end = undefined; const used = new Set(); let x = -1, y = row = r() * N | 0, d = 1, ok = true, bends = 0;
    while (ok) { const far = 1 + (r() * 3 | 0); for (let i = 0; i < far && ok; i++) { x += D[d][0]; y += D[d][1]; const k = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || used.has(k)) { ok = false; break; } used.add(k); } if (!ok) break; if (bends >= 6 || (bends >= 5 && r() < 0.5)) { end = y * N + x; break; } const up = r() < 0.5; path.set(y * N + x, up); d = turn(d, up); bends++; }
    if (ok && end !== undefined && !path.has(end)) { path.used = used; break; }
    if (tries > 4000) { row = 0; path = new Map([[N - 1, false]]); path.used = new Set([...Array(N).keys(), 2 * N - 1]); end = 2 * N - 1; break; }
  }
  const cells = Array.from({ length: N * N }, (_, i) => (path.has(i) ? path.get(i) : !path.used.has(i) && r() < 0.42 ? r() < 0.5 : null)), list = [...path.keys()], key = [...cells], q = { cells, row, end, key };
  for (let i = 0; i < 40; i++) { for (const k of list) if (r() < 0.55) cells[k] = !cells[k]; if (!light(q)[1]) break; } if (light(q)[1]) cells[list[0]] = !cells[list[0]]; return q;
}
export function light({ cells, row, end }, now = cells) { // the drawn way of the light, and whether it reaches the crystal
  const far = N * 100, lim = (v) => Math.max(0, Math.min(far, v * 100 + 50)), seen = new Set(); let x = -1, y = row, d = 1, s = `M0 ${row * 100 + 50}`;
  for (let i = 0; i < 90; i++) { x += D[d][0]; y += D[d][1]; if (x < 0 || y < 0 || x >= N || y >= N) return [s + `L${lim(x)} ${lim(y)}`, false]; s += `L${lim(x)} ${lim(y)}`; const k = y * N + x; if (k === end) return [s, true]; if (seen.has(k + ',' + d)) break; seen.add(k + ',' + d); if (now[k] !== null) d = turn(d, now[k]); } return [s, false];
}

// ---------- rings that drag each other along ----------
export const TEETH = 8; export const push = (at, i, s) => { for (const k of [i, i + 1]) if (k < at.length) at[k] = (at[k] + s % TEETH + TEETH) % TEETH; };
export function ringsOf(r) { const at = [0, 0, 0, 0]; while (at.filter((v) => !v).length > 1) for (let i = 0; i < 4; i++) push(at, i, r() * TEETH | 0); return at; }

// ---------- signs the Runner can see ----------
export const SIGNS = [['Triangle', 'M50 12L88 80H12Z'], ['Crossed square', 'M14 14H86V86H14ZM50 34V66M34 50H66'], ['Gate', 'M20 14V86M80 14V86M20 50H80'], ['Diamond', 'M50 10L90 50L50 90L10 50ZM50 36L64 50L50 64L36 50Z'], ['Star', 'M50 8L62 40H92L68 60L78 92L50 72L22 92L32 60L8 40H38Z'], ['Hourglass', 'M14 22H86L14 78H86Z'], ['Fork', 'M50 90V34M50 34L22 12M50 34L78 12M26 62H74'], ['Arrows', 'M18 14L54 50L18 86M48 14L84 50L48 86'], ['Hook', 'M14 14H86V86H34V36H64V64']];
export function codeOf(seed, i, n = 4) { return mix(seedOf(seed, i), SIGNS.keys()).slice(0, n); }

// ---------- power through turning tiles ----------
export const W = 4; const spin = (m, t) => ((m << t) | (m >> (4 - t))) & 15; // bits: 1 north, 2 east, 4 south, 8 west
export function circuitOf(r) { for (;;) { const q = net(r); if (q.lamps.length > 2) return q; } }
function net(r) {
  const tiles = Array(W * W).fill(0), from = (r() * W | 0) * W, open = [from], got = new Set(open);
  while (got.size < W * W) { const k = open[r() < 0.7 ? open.length - 1 : r() * open.length | 0], x = k % W, y = k / W | 0, ways = [0, 1, 2, 3].filter((d) => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < W && b < W && !got.has(b * W + a); }); if (!ways.length || (k === from && tiles[k] && ways.length < 2 && r() < 0.5 && open.length > 1)) { if (!ways.length) open.splice(open.indexOf(k), 1); continue; }
    const d = ways[r() * ways.length | 0], to = (y + D[d][1]) * W + x + D[d][0]; tiles[k] |= 1 << d; tiles[to] |= 1 << (d + 2 & 3); got.add(to); open.push(to); }
  const lamps = tiles.map((m, k) => (k !== from && [1, 2, 4, 8].includes(m) ? k : -1)).filter((k) => k >= 0), q = { tiles, from, lamps, turns: null, key: Array(W * W).fill(0) };
  do { q.start = tiles.map(() => r() * 4 | 0); } while (lamps.filter((k) => power(q, q.start).has(k)).length > lamps.length / 3); return q;
}
export function power({ tiles, from }, turns) { // every tile the current reaches
  const m = tiles.map((v, k) => spin(v, turns[k] & 3)), on = new Set([from]), todo = [from];
  while (todo.length) { const k = todo.pop(), x = k % W, y = k / W | 0; for (let d = 0; d < 4; d++) { const a = x + D[d][0], b = y + D[d][1], to = b * W + a; if (!(m[k] >> d & 1) || a < 0 || b < 0 || a >= W || b >= W || on.has(to) || !(m[to] >> (d + 2 & 3) & 1)) continue; on.add(to); todo.push(to); } } return on;
}

// ---------- a floor plan in nine pieces ----------
export function planOf(r) { // every side of a piece is 0 (outer wall) or the place where a corridor leaves: 1, 2 or 3
  const across = Array.from({ length: 6 }, () => 1 + (r() * 3 | 0)), down = Array.from({ length: 6 }, () => 1 + (r() * 3 | 0));
  const pieces = Array.from({ length: 9 }, (_, k) => { const x = k % 3, y = k / 3 | 0; return [y ? down[(y - 1) * 3 + x] : 0, x < 2 ? across[y * 2 + x] : 0, y < 2 ? down[y * 3 + x] : 0, x ? across[y * 2 + x - 1] : 0]; });
  const q = { pieces, key: [...Array(9).keys()] }; do { q.start = mix(r, q.key); } while (joins(q, q.start).size > 4); return q;
}
export function joins({ pieces }, at) { // the joins that fit, as 'cell,side'. Twelve of them make the plan
  const ok = new Set(), rim = (k) => [k < 3, k % 3 === 2, k > 5, k % 3 === 0].every((edge, d) => edge === !pieces[at[k]][d]);
  for (let k = 0; k < 9; k++) for (const d of [1, 2]) { if (d === 1 ? k % 3 === 2 : k > 5) continue; const to = d === 1 ? k + 1 : k + 3, a = pieces[at[k]][d]; if (a && a === pieces[at[to]][d + 2 & 3] && rim(k) && rim(to)) ok.add(k + ',' + d); } return ok;
}

// ---------- a sequence that keeps to the rules ----------
export const SHAPES = [0, 1, 2, 3, 4]; // the first five signs
export const RULES = { first: ['comes first', (a) => a === 0], last: ['comes last', (a) => a === 4], next: ['comes right before', (a, b) => b === a + 1], before: ['comes somewhere before', (a, b) => a < b], gap: ['has one place between it and', (a, b) => Math.abs(a - b) === 2], apart: ['never touches', (a, b) => Math.abs(a - b) > 1] };
export const obeys = ([k, a, b], list) => RULES[k][1](list.indexOf(a), list.indexOf(b));
const every = (l) => (l.length < 2 ? [l] : l.flatMap((v, i) => every([...l.slice(0, i), ...l.slice(i + 1)]).map((q) => [v, ...q]))), ALL = every(SHAPES);
export function orderOf(r) {
  const key = mix(r, SHAPES), all = []; for (const k in RULES) for (const a of SHAPES) { if (RULES[k][1].length < 2) { if (obeys([k, a], key)) all.push([k, a]); } else for (const b of SHAPES) if (a !== b && obeys([k, a, b], key) && !(['gap', 'apart'].includes(k) && a > b)) all.push([k, a, b]); }
  let rules = [], left = ALL; const pool = mix(r, all.filter(([k]) => !(k === 'first' || k === 'last') || r() < 0.4)); for (const q of [...pool, ...all]) { const n = left.filter((l) => obeys(q, l)); if (n.length < left.length) { rules.push(q); left = n; } if (left.length === 1) break; }
  for (const q of [...rules]) { const less = rules.filter((o) => o !== q); if (ALL.filter((l) => less.every((o) => obeys(o, l))).length === 1) rules = less; } // none that says nothing new
  let start; do { start = mix(r, SHAPES); } while (rules.filter((q) => obeys(q, start)).length > rules.length / 2); return { key, rules, start };
}

// ---------- square waves ----------
export const WAVE = { width: [1, 5], height: [1, 4], shift: [0, 7] }, LONG = 16; // a wave repeats after eight columns
export const level = ([w, h, s], x) => (((x - s) % 8 + 8) % 8 < w ? h : 0);
export const alike = (a, b) => { let n = 0; for (let x = 0; x < 8; x++) n += level(a, x) === level(b, x); return n; };
const wave = (r) => Object.values(WAVE).map(([lo, hi]) => lo + (r() * (hi - lo + 1) | 0));
export function tunerOf(r, n = 2) { return Array.from({ length: n }, () => { const key = wave(r); let start; do start = wave(r); while (start.some((v, i) => v === key[i])); return { key, start }; }); }

// ---------- the final door: three different steps ----------
export function doorOf(seed) { const r = rng(seed * 31 + 977), order = []; while (order.length < 4) { const k = r() * 9 | 0; if (k !== order.at(-1)) order.push(k); } return { order, signs: mix(r, SIGNS.keys()).slice(0, 3), wave: tunerOf(r, 1)[0] }; }

// Does this answer open the lock? The computer that runs the round asks this before it believes anyone.
const same = (a, b) => Array.isArray(a) && a.length === b.length && b.every((v, i) => v === a[i]), waves = (list, a) => Array.isArray(a) && a.length === list.length && list.every((q, i) => same(a[i], q.key));
export function fits(seed, i, a, kind = kindOf(seed, i)) {
  const r = seedOf(seed, i);
  switch (kind) {
    case 'core': return a === 5;
    case 'mirrors': { const q = mirrorsOf(r); return Array.isArray(a) && a.length === N * N && q.cells.every((c, k) => (c === null ? a[k] === null : typeof a[k] === 'boolean')) && light(q, a)[1]; }
    case 'rings': { if (!whole(a, 4, -99999, 99999)) return false; const at = ringsOf(r); a.forEach((s, k) => push(at, k, s)); return at.every((v) => !v); }
    case 'cipher': return same(a, codeOf(seed, i));
    case 'circuit': { const q = circuitOf(r); if (!whole(a, W * W, 0, 3)) return false; const on = power(q, a); return q.lamps.every((k) => on.has(k)); }
    case 'plan': return whole(a, 9, 0, 8) && new Set(a).size === 9 && joins(planOf(r), a).size === 12;
    case 'order': return whole(a, 5, 0, 4) && new Set(a).size === 5 && orderOf(r).rules.every((q) => obeys(q, a));
    case 'tuner': return waves(tunerOf(r), a);
  } return false;
}
export const fitsDoor = (seed, n, a) => { const q = doorOf(seed); return n === 0 ? same(a, q.order) : n === 1 ? same(a, q.signs) : n === 2 && same(a, q.wave.key); };
export function answer(seed, i, kind = kindOf(seed, i)) { // one answer that opens it
  const r = seedOf(seed, i); switch (kind) {
    case 'core': return 5; case 'mirrors': return mirrorsOf(r).key; case 'cipher': return codeOf(seed, i); case 'circuit': return circuitOf(r).key; case 'plan': return planOf(r).key; case 'order': return orderOf(r).key; case 'tuner': return tunerOf(r).map((q) => q.key);
    case 'rings': { const at = ringsOf(r); return at.map((_, k) => { const s = (TEETH - at[k]) % TEETH; push(at, k, s); return s; }); }
  }
}
export const answerDoor = (seed, n) => { const q = doorOf(seed); return [q.order, q.signs, q.wave.key][n]; };
