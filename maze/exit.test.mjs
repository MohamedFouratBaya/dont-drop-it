// node maze/exit.test.mjs   the final escape door: its steps, its collision and what the watchers get
import { Sim, EXIT, HOLD, DT, CELL, DIRS, empty, cleanSet, distances, edge } from './rules.mjs';
let n = 0; const must = (v, m) => { n++; if (!v) { console.error('FAILED', m); process.exit(1); } };
const set = cleanSet ? cleanSet({}) : { size: 9, run: 400 };
for (let d = 0; d < 4; d++) for (const oracle of [true, false]) {
  const m = empty(9), name = `side ${d}, ${oracle ? 'with' : 'without'} an Oracle`; m.start = { x: 4, z: 4 }; m.exit = [{ x: 4, z: 0, d }, { x: 8, z: 4, d }, { x: 4, z: 8, d }, { x: 0, z: 4, d }][d]; m.nodes = [{ x: 1, z: -1 }, { x: 7, z: -1 }, { x: 1, z: 7 }]; m.things = [];
  const s = new Sim(m, set, 7, { oracle }), p = s.p, g = s.gap, log = [], [dx, dz] = DIRS[d], out = () => (p.x - g.x) * dx + (p.z - g.z) * dz, side = () => -(p.x - g.x) * dz + (p.z - g.z) * dx;
  const run = (sec, in_ = {}) => { for (let i = 0; i < sec / DT && s.state === 'run'; i++) { p.in = in_; s.step(); for (const e of s.events.splice(0)) log.push([e[0], s.t, e[3]]); } }, had = (k) => log.filter((e) => e[0] === k), put = (a, b) => { p.x = g.x - dz * a + dx * b; p.z = g.z + dx * a + dz * b; p.vx = p.vz = 0; }, ahead = () => { p.yaw = Math.atan2(-dx, -dz); };
  must(s.back && s.enemies.length === 0, name + ': setup'); put(1.0, -1.2); run(HOLD + 0.5, { use: true }); must(!s.exit.on, name + ': connects without power');
  s.lit = [true, true, true]; for (let i = 0; i < 3; i++) s.seal(i); must(s.events.some((e) => e[0] === 'power') && !s.open, name + ': no power, or open at once'); run(0.1);
  put(0, -3); run(HOLD + 0.5, { use: true }); must(!s.exit.on, name + ': connects from too far away'); s.release(0); must(s.exit.n === 0, name + ': a bar goes before the connection');
  put(1.0, -1.2); run(HOLD * 0.6, { use: true }); must(!s.exit.on, name + ': connects too soon'); run(1); run(HOLD + 0.1, { use: true }); must(s.exit.on && had('dock').length === 1, name + ': does not connect'); must(s.back.x === m.exit.x && s.back.z === m.exit.z, name + ': no new starting point');
  ahead(); put(0, -1.5); run(1, { z: -1 }); must(out() < -0.55, name + ': walks through the closed door ' + out());
  if (oracle) { run(EXIT.alone * 3); must(s.exit.n === 0, name + ': bars go without the Oracle'); s.release(2); must(s.exit.n === 0, name + ': a wrong step counts'); for (let i = 0; i < 3; i++) { s.release(i); s.release(i); must(s.exit.n === i + 1, name + ': a step counts twice'); run(0.3); } } else { run(EXIT.alone * 3 + 0.3); must(s.exit.n === 3, name + ': bars do not go by themselves'); }
  must(had('bar').length === 3 && had('unbolt').length === 1, name + ': wrong events'); const t0 = had('unbolt')[0][1]; run(t0 + EXIT.clear - 0.15 - s.t, { z: -1 }); must(!s.open && out() < -0.5, name + ': the way is free too soon'); must(!had('open').length, name + ': says open too soon');
  const w = new Sim(m, set, 7, { oracle }); must(w.load(JSON.parse(JSON.stringify(s.save()))) && w.exit.on && w.exit.n === 3 && Math.abs(w.exit.way - s.exit.way) < 0.02 && !w.open, name + ': the watchers see something else'); w.glide(0.1); must(w.exit.way > s.exit.way, name + ': stands still for the watchers');
  run(0.3); must(s.open && had('open').length === 1, name + ': does not open'); must(w.load(JSON.parse(JSON.stringify(s.save()))) && w.open, name + ': not open for the watchers');
  put(0, 2); for (const a of [1, -1]) { run(1.2, { x: a }); must(Math.abs(side()) < 1.2 && Math.abs(side()) > 1, name + ': the wall of the corridor ' + side()); } must(s.state === 'run', name + ': out too soon'); run(2.5, { z: -1 }); must(s.state === 'won', name + ': does not get out ' + out());
}
console.log(n, 'checks of the final door passed');
