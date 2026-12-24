// Not everything at once: which sounds are let through when many ask at the same moment.
import { allowed, busOf, names } from './sound.mjs';
let n = 0; const must = (v, m) => { n++; if (!v) { console.error('FAILED', m); process.exit(1); } };
must(allowed('estep', 1) && !allowed('estep', 1.01), 'the same sound twice at once'); must([1.05, 1.1, 1.15].every((t) => allowed('estep', t)) && !allowed('estep', 1.2) && allowed('estep', 1.6), 'five of a kind in a third of a second');
let got = 0; for (let i = 0; i < 60; i++) got += allowed('x' + i, 10 + i * 0.001); must(got === 14, `${got} sounds in one moment`); must(allowed('call', 10.06) && allowed('hurt', 10.06), 'a call from the Oracle or a wound is lost in the noise'); must(!allowed('far', 20, 50) && allowed('near', 20, 5), 'sounds from the other end of the maze');
let far = 0; for (let i = 0; i < 30; i++) far += allowed('y' + i, 30 + i * 0.001, 20); must(far === 8, `${far} far sounds in one moment`);
for (const [k, b] of [['call', 'voice'], ['ping', 'voice'], ['jam', 'voice'], ['read', 'voice'], ['thud', 'ambient'], ['groan', 'ambient'], ['step', 'fx'], ['gun', 'fx'], ['solved', 'fx']]) must(busOf(k) === b && names().includes(k), `${k} is on the wrong control`);
for (const k of ['step', 'land', 'breath', 'heart', 'charge', 'focus', 'swap', 'hurt', 'retract', 'shutdown', 'fuse', 'siren', 'recall', 'jam', 'idle', 'search', 'chase', 'wind', 'strike', 'hit', 'kill', 'thud', 'groan', 'works', 'crackle', 'vented', 'klaxon', 'pad', 'solved', 'no', 'seal', 'unlock', 'open']) must(names().includes(k), `no sound for ${k}`);
console.log(`${n} checks of the sounds passed, ${names().length} sounds`);
