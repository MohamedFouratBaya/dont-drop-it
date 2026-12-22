// Plays the level with computer players only: node test.js
const { Game, CARGO, DT } = require('./sim.js');
const only = process.argv[2]; // "node test.js piano" tests just that cargo; add any second word for details
for (const cargo of Object.keys(CARGO).filter((c) => !only || c === only)) for (const n of ['solo', 2, 3, 4]) {
  // solo: player 1 is steered like a person would, player 2 is the bot partner
  const solo = n === 'solo';
  const g = new Game(solo ? { players: 2, bots: [1], cargo } : { players: n, cargo, auto: true });
  const steer = () => { if (solo) { g.auto = true; g.players[0].in = g.think(g.players[0]); g.auto = false; } }; const log = {}; let far = 0, nan = false;
  g.hurt = (function (h) { return function (d) { this.took = (this.took || 0) + d; if (this.took < 1e9) { const s = this.health; h.call(this, d); this.health = Math.max(this.health, 1); this.state = this.state === 'smashed' ? 'play' : this.state; } }; })(g.hurt);
  while (g.state === 'play' && g.time < 180) { steer(); g.step(); far = Math.max(far, g.obj.x); if (Number.isNaN(g.obj.x)) { nan = true; break; }
    for (const e of g.events) { const k = e.type; log[k] = (log[k] || 0) + 1; if (process.argv[3] && 'hit ball pit slip'.includes(k)) console.log(`   ${g.time.toFixed(1)}s ${k} x=${e.x | 0} ${e.v.toFixed(1)}`); } g.events.length = 0; }
  console.log(cargo, n, g.state, `${g.time.toFixed(0)}s far=${far | 0} damage=${(g.took || 0).toFixed(0)}`, nan ? 'NaN!' : '', JSON.stringify(log));
}
