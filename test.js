// Computer players run every level with every crew and cargo.
//   npm test           all levels, several at once
//   CARGO=cow,tank npm test   only these things to carry
//   node test.js endless 20   random courses for endless mode
//   node test.js 3     one level (add any second word for details)
const { Game, CARGO } = require('./sim.js'), { LIST, info, stageId } = require('./levels.js');
const LIMIT = 150; // game seconds
function run(level, cargo, n, talk) {
  const solo = n === 'solo'; // player 1 is steered like a person would, player 2 is the bot partner
  const g = new Game(solo ? { players: 2, bots: [1], cargo, level } : { players: n, cargo, level, auto: true });
  let took = 0; const hurt = g.hurt; // count the damage but keep going
  g.hurt = function (d) { took += d; hurt.call(this, d); this.health = Math.max(this.health, 1); if (this.state === 'smashed') this.state = 'play'; };
  while (g.state === 'play' && g.time < LIMIT) {
    if (solo) { g.auto = true; g.players[0].in = g.think(g.players[0]); g.auto = false; }
    g.step(); if (Number.isNaN(g.obj.x)) throw Error('NaN');
    if (talk) for (const e of g.events) if (['pit', 'fall', 'slip', 'check'].includes(e.type)) console.log('  ', g.time.toFixed(1), e.type, e.x | 0);
    g.events.length = 0;
  }
  return { coins: g.coins.filter((q) => q.got).length / g.coins.length, slips: g.players.reduce((a, p) => a + p.slips + p.falls, 0), exact: g.time, ok: g.state === 'won', time: g.time | 0, took: took | 0, x: g.obj.x | 0, goal: g.goal };
}
if (process.argv[2] === 'endless') { // random courses: node test.js endless <how many> <first seed>
  const n = +process.argv[3] || 20, from = +process.argv[4] || 1, cargos = Object.keys(CARGO), bad = []; let ok = 0, all = 0, t = 0;
  for (let s = from; s < from + n; s++) for (let stage = 1; stage <= 10; stage++) { const id = stageId(s, stage), c = cargos[(s + stage) % cargos.length], crew = ['solo', 2, 3, 4][(s * 3 + stage) % 4], r = run(id, c, crew), L = info(id); all++; if (r.ok) { ok++; t += r.time; } else bad.push(`${id} ${L.world} ${L.twist} ${c}/${crew}@${r.x}`); }
  console.log(`endless ${ok}/${all} delivered, avg ${t / ok | 0}s` + bad.map((b) => '\n  ' + b).join(''));
} else if (process.argv[2] !== undefined) {
  const L = +process.argv[2], bad = []; let ok = 0, all = 0, t = 0, d = 0;
  for (const c of process.env.CARGO ? process.env.CARGO.split(',') : Object.keys(CARGO)) for (const n of ['solo', 2, 3, 4]) { const r = run(L, c, n, process.argv[3]); all++; if (r.ok) { ok++; t += r.time; d += r.took; } else bad.push(`${c}/${n}@${r.x}`); }
  console.log(`${String(L + 1).padStart(2)} ${LIST[L].name.padEnd(18)} ${ok}/${all} delivered, avg ${ok ? t / ok | 0 : '-'}s, damage ${ok ? d / ok | 0 : '-'} ${bad.join(' ')}`);
} else {
  const { spawn } = require('child_process'), left = LIST.map((_, i) => i), out = [];
  const next = () => { const i = left.shift(); if (i === undefined) return; let s = ''; const p = spawn(process.execPath, [__filename, i]); p.stdout.on('data', (d) => { s += d; }); p.stderr.on('data', (d) => { s += d; }); p.on('close', (c) => { out[i] = s.trim(); if (c) process.exitCode = 1; next(); if (out.filter(Boolean).length === LIST.length) console.log(out.join('\n')); }); };
  for (let k = 0; k < Math.max(2, require('os').cpus().length - 2); k++) next();
}
