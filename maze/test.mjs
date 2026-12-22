// A computer Runner plays random mazes: node maze/test.mjs [how many] [first seed]
import { Sim, WEAPONS, bot, generate, populate, solvable, cleanMaze, spent, crowd, SIZES, OPTIONS, DEFAULTS, cleanSet } from './rules.mjs';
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
// aiming has to come up, tighten the shots, slow the Runner down and drop again for a reload
for (const [w, W] of WEAPONS.entries()) {
  const maze = { ...generate(9, 5), h: Array(90).fill(0), v: Array(90).fill(0) }, wide = (aim) => { const g = new Sim(maze, cleanSet({ ...DEFAULTS, enemies: 6, lives: 5 }), 7, { training: true }); g.enemies = []; g.p.w = w; let most = 0; for (let i = 0; i < 400; i++) { g.p.in = { aim, z: -1, run: true }; g.p.ammo[w][0] = W.mag; g.p.hp = 100; g.step(); if (i === 60) { if ((g.p.aim === 1) !== aim) throw Error(`${W.name}: aim is ${g.p.aim}`); if (aim && g.p.dash) throw Error('sprinting while aiming'); } g.events.length = 0; } g.toStart(); g.p.pitch = 0; g.p.vx = g.p.vz = 0; for (let i = 0; i < 300; i++) { g.p.cool = g.p.bloom = 0; g.p.ammo[w][0] = W.mag; g.events.length = 0; g.fire(); for (const e of g.events) if (e[0] === 'shot') for (const [x, , z] of e[3][1]) { const a = Math.atan2(-(x - g.p.x), -(z - g.p.z)) - g.p.yaw; if (Math.hypot(x - g.p.x, z - g.p.z) > 1) most = Math.max(most, Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))); } } g.p.ammo[w][0] = 0; g.reload(); g.p.in = { aim }; for (let i = 0; i < 40; i++) g.step(); if (g.p.aim) throw Error('aiming during a reload'); return most; };
  const hip = wide(false), eye = wide(true); if (W.spread && !hip) throw Error('no spread measured'); if (W.spread && eye > hip * (W.steady + 0.12)) throw Error(`${W.name}: aiming does not help, ${eye} against ${hip}`); console.log(`${W.name}: spread ${(hip * 57.3).toFixed(1)} degrees from the hip, ${(eye * 57.3).toFixed(1)} aimed`);
}
console.log(`${won}/${n} escaped, avg ${won ? time / won | 0 : '-'}s, ${kills} kills, largest message ${big}, slowest step ${slow.toFixed(3)} ms, deaths ${JSON.stringify(why)}`);
