// Every lock the game can build: does its own answer open it, does it start closed, and is it always the same for the same number?
import * as L from './locks.mjs';
import { rng } from './rules.mjs';
const count = +(process.argv[2] || 3000), bad = []; const must = (ok, s) => { if (!ok) { bad.push(s); if (bad.length < 12) console.log('BAD', s); } }, sum = {}, copy = (v) => JSON.parse(JSON.stringify(v));
const START = { mirrors: (r) => L.mirrorsOf(r).cells, rings: () => [0, 0, 0, 0], circuit: (r) => L.circuitOf(r).start, plan: (r) => L.planOf(r).start, order: (r) => L.orderOf(r).start, tuner: (r) => L.tunerOf(r).map((q) => q.start), core: () => 0, cipher: () => [] };
for (const kind of L.KINDS) { let shape = 0; for (let n = 0; n < count; n++) { const seed = n * 7919 + (n % 5) * 1e8 | 0, i = n % 3, name = `${kind} ${seed} ${i}`, a = L.answer(seed, i, kind), r = () => rng(seed * 31 + i * 7 + 5);
  must(L.fits(seed, i, a, kind), name + ': its own answer does not open it'); must(L.fits(seed, i, copy(a), kind), name + ': not after a message'); must(!L.fits(seed, i, START[kind](r()), kind), name + ': open from the start'); must(JSON.stringify(a) === JSON.stringify(L.answer(seed, i, kind)), name + ': differs the second time');
  for (const junk of [null, undefined, {}, [], 'x', 1e9, [1, 2], Array(16).fill('a'), Array(36).fill(null), { length: 4 }]) must(!L.fits(seed, i, junk, kind), `${name}: opens with ${JSON.stringify(junk)}`);
  if (kind === 'order') { const q = L.orderOf(r()); must(q.rules.length > 1 && q.rules.length < 8, `${name}: ${q.rules.length} rules`); shape += q.rules.length; }
  if (kind === 'circuit') { const q = L.circuitOf(r()); must(q.lamps.length > 1, name + ': one lamp'); shape += q.lamps.length; }
  if (kind === 'mirrors') shape += L.mirrorsOf(r()).cells.filter((c) => c !== null).length; if (kind === 'plan') shape += new Set(L.planOf(r()).pieces.map(String)).size;
} sum[kind] = +(shape / count).toFixed(1); }
const used = {}; for (let n = 0; n < count; n++) { const seed = (n * 2654435761) | 0, k = [0, 1, 2].map((i) => L.kindOf(seed, i)); must(new Set(k).size === 3, `round ${seed} repeats a kind`); for (const q of k) used[q] = (used[q] || 0) + 1; for (let s = 0; s < 3; s++) { must(L.fitsDoor(seed, s, L.answerDoor(seed, s)), `door ${seed} step ${s}`); must(!L.fitsDoor(seed, s, []) && !L.fitsDoor(seed, s, L.answerDoor(seed, s).map((v) => v + 1)) && !L.fitsDoor(seed, 3, []), `door ${seed} step ${s} opens with a wrong answer`); } must(new Set(L.doorOf(seed).signs).size === 3, `door ${seed} repeats a sign`); }
must(L.KINDS.every((k) => used[k] > count * 3 / 8 * 0.8), 'a kind is rare: ' + JSON.stringify(used));
console.log(`${L.KINDS.length} kinds, ${count} of each and ${count} final doors: ${bad.length ? bad.length + ' problems' : 'every one can be opened'}`, JSON.stringify(sum), JSON.stringify(used)); process.exit(bad.length ? 1 : 0);
