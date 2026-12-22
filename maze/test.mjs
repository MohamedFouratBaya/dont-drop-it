// A computer Runner plays random mazes: node maze/test.mjs [how many] [first seed]
import { Sim, bot, generate, populate, solvable, cleanMaze, spent, crowd, SIZES, OPTIONS, DEFAULTS, cleanSet } from './rules.mjs';
const n = +process.argv[2] || 12, from = +process.argv[3] || 1, why = {}; let won = 0, time = 0, kills = 0, big = 0, slow = 0;
for (let s = from; s < from + n; s++) {
  const size = OPTIONS.size[s % 3], set = cleanSet({ ...DEFAULTS, size, enemies: OPTIONS.enemies[s % 4], traps: OPTIONS.traps[(s >> 1) % 4], lives: 5, run: 720 }), maze = populate(generate(SIZES[size], s), set, s);
  if (!solvable(maze)) throw Error('no way out in maze ' + s); if (spent(maze) > set.traps || crowd(maze) > set.enemies) throw Error('over the limit in maze ' + s);
  const copy = cleanMaze(JSON.parse(JSON.stringify(maze)), maze.n, set); if (JSON.stringify(copy) !== JSON.stringify(maze)) throw Error('maze ' + s + ' changed on the way');
  const g = new Sim(maze, set, s, { oracle: false }), v = new Sim(copy, set, s, { oracle: false }), t0 = performance.now(); let steps = 0;
  while (g.state === 'run') {
    g.p.in = bot(g); g.step(); steps++; if (!Number.isFinite(g.p.x + g.p.z) || g.enemies.some((e) => !Number.isFinite(e.x + e.z))) throw Error('NaN in maze ' + s);
    for (const e of g.events) if (e[0] === 'hurt') why.damage = (why.damage || 0) + e[3]; else if (e[0] === 'died') why[e[3]] = (why[e[3]] || 0) + 1; g.events.length = 0;
    if (steps % 6 === 0) { const m = JSON.stringify(g.save()); big = Math.max(big, m.length); if (!v.load(JSON.parse(m))) throw Error('message refused'); v.glide(0.1); }
  }
  slow = Math.max(slow, (performance.now() - t0) / steps); if (g.state === 'won') { won++; time += g.t; } else console.log(`  maze ${s} (${size}): ${g.why} at ${g.t | 0}s, locks ${g.lit.filter(Boolean).length}, at ${g.p.x / 4 | 0},${g.p.z / 4 | 0}`); kills += g.kills;
}
console.log(`${won}/${n} escaped, avg ${won ? time / won | 0 : '-'}s, ${kills} kills, largest message ${big}, slowest step ${slow.toFixed(3)} ms, deaths ${JSON.stringify(why)}`);
