// The Oracle's locks on the screen. What is right and what is wrong is in locks.mjs; every lock hands its answer to done().
import { rng } from './rules.mjs';
import * as L from './locks.mjs';
import { NAMES as TITLES, kindOf, isCode, codeOf, SIGNS, KINDS } from './locks.mjs';
export { kindOf, isCode, codeOf };
const el = (tag, css = '', text = '') => { const e = document.createElement(tag); e.className = css; e.textContent = text; return e; };
const NS = 'http://www.w3.org/2000/svg', svg = (tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; }, TAU = Math.PI * 2;
const EIGHTH = Math.PI / 4, on = (r, t) => { const k = r * 1.04 * Math.cos(EIGHTH / 2) / Math.cos(((t % EIGHTH) + EIGHTH) % EIGHTH - EIGHTH / 2); return `${(Math.sin(t) * k).toFixed(2)} ${(-Math.cos(t) * k).toFixed(2)}`; }; // a spot on an octagon
const arc = (r, a, b) => { let d = 'M' + on(r, a); for (let c = Math.floor(a / EIGHTH + 1) * EIGHTH; c < b; c += EIGHTH) d += 'L' + on(r, c); return d + 'L' + on(r, b); }, loop = (r) => arc(r, 0, Math.PI * 2) + 'Z';

function core(box, r, done, sfx) { // stop the needle on the bright part, five times
  const pic = svg('svg', { viewBox: '-100 -100 200 200', class: 'dialface' }), track = svg('path', { d: loop(78), class: 'track' }), goal = svg('path', { class: 'goal' }), needle = svg('path', { d: 'M0 -40V-94', class: 'needle' }), heart = svg('path', { d: loop(26), class: 'heart' }), b = el('button', 'wide', 'Stop the needle'), dots = el('div', 'dots'); pic.append(track, goal, heart, needle); b.append(el('kbd', '', 'Space')); for (let i = 0; i < 5; i++) dots.append(el('i'));
  let n = 0, a = r() * TAU, dir = 1, at = 0, half = 0, over = false, was = performance.now(); const next = () => { at = (a + dir * (1.6 + r() * 2.6) + TAU) % TAU; half = 0.34 - n * 0.04; goal.setAttribute('d', arc(78, at - half, at + half)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i < n)); heart.style.opacity = 0.25 + n * 0.15; };
  const stop = () => { if (over) return; const off = Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))); if (off <= half + 0.05) { n++; dir = -dir; sfx('pad', n + 2); pic.classList.remove('miss'); if (n === 5) { over = true; next(); pic.classList.add('solved'); done(5); return; } } else { n = Math.max(0, n - 1); sfx('no'); pic.classList.remove('miss'); void pic.getBoundingClientRect(); pic.classList.add('miss'); } next(); };
  const spin = (now) => { if (over || !pic.isConnected) return; const dt = Math.min(0.05, (now - was) / 1000); was = now; a = (a + dir * dt * (2 + n * 0.42) + TAU) % TAU; needle.setAttribute('transform', `rotate(${a * 360 / TAU})`); requestAnimationFrame(spin); };
  box.append(el('p', '', 'Stop the needle inside the bright part five times. A miss costs one.'), pic, dots, b); pic.addEventListener('pointerdown', stop); b.addEventListener('click', stop); next(); requestAnimationFrame(spin); b.focus({ preventScroll: true });
}

function mirrors(box, r, done, sfx) { // turn the mirrors until the light reaches the crystal
  const q = L.mirrorsOf(r), { cells } = q, N = L.N; let over = false; const board = el('div', 'mirrors'), pic = svg('svg', { viewBox: `0 0 ${N * 100} ${N * 100}` }), glow = svg('path', { class: 'glow' }), ray = svg('path', { class: 'ray' }); pic.append(glow, ray);
  const show = () => { const [s, hit] = L.light(q); glow.setAttribute('d', s); ray.setAttribute('d', s); board.classList.toggle('solved', hit); if (hit && !over) { over = true; done([...cells]); } };
  cells.forEach((c, i) => { const m = c !== null, b = el(m ? 'button' : 'span', i === q.end ? 'end' : ''); if (m) { const bar = el('i'), set = () => { bar.style.transform = `rotate(${cells[i] ? -45 : 45}deg)`; }; set(); b.append(bar); b.setAttribute('aria-label', `Mirror ${i % N + 1}, ${(i / N | 0) + 1}`); b.addEventListener('click', () => { if (over) return; cells[i] = !cells[i]; set(); sfx('tick'); show(); }); } board.append(b); }); board.append(pic); board.style.setProperty('--row', q.row); box.append(el('p', '', 'Turn the mirrors until the light reaches the crystal.'), board); show();
}

function rings(box, r, done, sfx) { // line the gaps up; every ring drags the next one along
  const N = 4, at = L.ringsOf(r), told = [0, 0, 0, 0]; let over = false;
  const pic = svg('svg', { viewBox: '-100 -100 200 200', class: 'dialface' }), beam = svg('path', { class: 'beam' }), real = at.map((v) => v * 45), parts = [], rows = el('div', 'turns'); pic.append(svg('path', { d: 'M0 -99L-6 -92H6Z', class: 'tip' }), beam, svg('path', { d: loop(9), class: 'heart' }));
  for (let i = 0; i < N; i++) { const R = 84 - i * 18, g = svg('g'); g.append(svg('path', { d: arc(R, 0.32, TAU - 0.32), class: 'hoop' }), svg('path', { d: arc(R, 0.32, 0.5), class: 'lip' }), svg('path', { d: arc(R, TAU - 0.5, TAU - 0.32), class: 'lip' })); pic.append(g); parts.push(g); }
  const names = [], show = () => { parts.forEach((g, i) => { g.style.transform = `rotate(${real[i]}deg)`; g.classList.toggle('ok', !at[i]); if (names[i]) names[i].dataset.ok = +!at[i]; }); let k = N - 1; while (k >= 0 && !at[k]) k--; beam.setAttribute('d', `M0 -9V${k < 0 ? -96 : -(84 - k * 18 - 5)}`); if (k < 0 && !over) { over = true; pic.classList.add('solved'); done([...told]); } };
  ['Outer', 'Second', 'Third', 'Inner'].forEach((name, i) => { const go = (s) => { if (over) return; L.push(at, i, s); told[i] += s; real[i] += s * 45; if (i + 1 < N) real[i + 1] += s * 45; sfx('tick'); show(); }, w = el('div'), a = el('button', '', '↺'), b = el('button', '', '↻'); a.setAttribute('aria-label', `Turn the ${name.toLowerCase()} ring left`); b.setAttribute('aria-label', `Turn the ${name.toLowerCase()} ring right`); a.addEventListener('click', () => go(-1)); b.addEventListener('click', () => go(1)); w.append(a, names[i] = el('span', 'mark', name), b); rows.append(w); });
  box.append(el('p', '', 'Bring every gap to the top. Each ring drags the next one inside it along, so begin with the outer ring.'), pic, rows); show();
}

function circuit(box, r, done, sfx) { // turn the tiles until every lamp has power
  const q = L.circuitOf(r), W = L.W, turns = [...q.start], real = [...turns]; let over = false; const board = el('div', 'circuit'), tell = el('p', 'tally'), parts = [];
  const show = () => { const on = L.power(q, turns), n = q.lamps.filter((k) => on.has(k)).length; parts.forEach((b, k) => { b.classList.toggle('on', on.has(k)); b.firstChild.style.transform = `rotate(${real[k] * 90}deg)`; }); tell.textContent = `${n} of ${q.lamps.length} lamps lit`; if (n === q.lamps.length && !over) { over = true; board.classList.add('solved'); done([...turns]); } };
  q.tiles.forEach((m, k) => { const b = el('button'), lamp = q.lamps.includes(k), s = svg('svg', { viewBox: '0 0 100 100' }); s.append(svg('path', { d: ['M50 50V0', 'M50 50H100', 'M50 50V100', 'M50 50H0'].filter((_, d) => m >> d & 1).join(''), class: 'wire' }), svg('path', { d: k === q.from ? 'M22 22H78V78H22Z' : lamp ? 'M50 20L80 50L50 80L20 50Z' : 'M40 40H60V60H40Z', class: k === q.from ? 'feed' : lamp ? 'lamp' : 'knot' })); b.append(s); if (k === q.from) b.className = 'from'; b.setAttribute('aria-label', `${k === q.from ? 'Power source' : lamp ? 'Lamp' : 'Wire'}, row ${(k / W | 0) + 1}, column ${k % W + 1}`); b.addEventListener('click', () => { if (over) return; turns[k] = turns[k] + 1 & 3; real[k]++; sfx('tick'); show(); }); parts.push(b); board.append(b); });
  box.append(el('p', '', 'Turn the tiles until power runs from the square to every diamond.'), board, tell); show();
}

function plan(box, r, done, sfx) { // put the nine pieces of a floor plan back together
  const q = L.planOf(r), at = [...q.start]; let over = false, held = -1; const board = el('div', 'plan'), tell = el('p', 'tally'), spots = at.map((_, k) => { const b = el('button'); b.addEventListener('click', () => pick(k)); board.append(b); return b; });
  const draw = (sides) => { const s = svg('svg', { viewBox: '0 0 90 90' }), o = (v) => v * 30 - 15; let d = ''; sides.forEach((v, k) => { if (!v) return; const c = o(v); d += [`M${c} 0V15H45V45`, `M90 ${c}H75V45H45`, `M${c} 90V75H45V45`, `M0 ${c}H15V45H45`][k]; }); s.append(svg('path', { d, class: 'way' }), svg('path', { d: 'M34 34H56V56H34Z', class: 'hub' })); sides.forEach((v, k) => { if (!v) s.append(svg('path', { d: ['M0 3H90', 'M87 0V90', 'M0 87H90', 'M3 0V90'][k], class: 'rim' })); }); return s; };
  const show = () => { const ok = L.joins(q, at); spots.forEach((b, k) => { b.replaceChildren(draw(q.pieces[at[k]])); b.classList.toggle('held', k === held); b.setAttribute('aria-label', `Piece ${k + 1}${k === held ? ', picked up' : ''}`); if (ok.has(k + ',1')) b.append(el('i', 'east')); if (ok.has(k + ',2')) b.append(el('i', 'south')); }); tell.textContent = `${ok.size} of 12 joins fit`; if (ok.size === 12 && !over) { over = true; board.classList.add('solved'); done([...at]); } };
  const pick = (k) => { if (over) return; if (held < 0) { held = k; sfx('click'); } else { if (held !== k) { [at[held], at[k]] = [at[k], at[held]]; sfx('clack'); } held = -1; } show(); };
  box.append(el('p', '', 'Click two pieces to swap them. Corridors have to meet, and thick walls belong on the outside.'), board, tell); show();
}

const shape = (i) => { const s = svg('svg', { viewBox: '0 0 100 100', class: 'sign' }); s.append(svg('path', { d: SIGNS[i][1] })); return s; };
function order(box, r, done, sfx) { // five signs in a row that keeps to every rule
  const q = L.orderOf(r), at = [...q.start]; let over = false, held = -1; const row = el('div', 'row5'), list = el('ul', 'rules'), tell = el('p', 'tally'), spots = at.map((_, k) => { const b = el('button'); b.addEventListener('click', () => pick(k)); row.append(b); return b; });
  const lines = q.rules.map((q) => { const li = el('li', 'mark'); li.append(shape(q[1]), el('span', '', L.RULES[q[0]][0])); if (q[2] !== undefined) li.append(shape(q[2])); list.append(li); return li; });
  const show = () => { let n = 0; spots.forEach((b, k) => { b.replaceChildren(shape(at[k])); b.classList.toggle('held', k === held); b.setAttribute('aria-label', `Place ${k + 1}: ${SIGNS[at[k]][0]}`); }); q.rules.forEach((rule, i) => { const ok = L.obeys(rule, at); n += ok; lines[i].dataset.ok = +ok; }); tell.textContent = `${n} of ${lines.length} rules kept`; if (n === lines.length && !over) { over = true; row.classList.add('solved'); done([...at]); } };
  const pick = (k) => { if (over) return; if (held < 0) { held = k; sfx('click'); } else { if (held !== k) { [at[held], at[k]] = [at[k], at[held]]; sfx('clack'); } held = -1; } show(); };
  box.append(el('p', '', 'Click two signs to swap them until the row keeps to every rule.'), row, list, tell); show();
}

function bands(box, list, done, sfx, title) { // bring your square wave onto the one that comes in
  const got = []; let n = 0, now = [...list[0].start], over = false; const pic = svg('svg', { viewBox: '0 0 320 130', class: 'wave' }), theirs = svg('path', { class: 'theirs' }), mine = svg('path', { class: 'mine' }), fit = el('div', 'fit'), rows = el('div', 'turns'), tell = el('p', 'tally'); for (let i = 0; i < 8; i++) fit.append(el('i')); pic.append(theirs, mine);
  const line = (w) => { let d = ''; for (let x = 0; x < 16; x++) { const y = 122 - L.level(w, x) * 28; d += `${x ? 'L' : 'M'}${x * 20} ${y}H${x * 20 + 20}`; } return d; };
  const show = () => { const { key } = list[n]; theirs.setAttribute('d', line(key) + 'V130H0Z'); mine.setAttribute('d', line(now)); [...fit.children].forEach((e, x) => e.classList.toggle('on', L.level(key, x) === L.level(now, x))); tell.textContent = `${title(n)}: ${L.alike(key, now)} of 8 columns match`; if (key.some((v, i) => v !== now[i]) || over) return; got.push([...now]); if (n + 1 === list.length) { over = true; pic.classList.add('solved'); done(got); return; } n++; now = [...list[n].start]; sfx('pad', 4); setTimeout(show, 350); };
  [['Width', 'width'], ['Height', 'height'], ['Position', 'shift']].forEach(([name, k], i) => { const [lo, hi] = L.WAVE[k], go = (s) => { if (over) return; const v = now[i] + s; now[i] = k === 'shift' ? (v + 8) % 8 : Math.max(lo, Math.min(hi, v)); sfx('tick'); show(); }, w = el('div'), a = el('button', '', k === 'shift' ? '←' : '−'), b = el('button', '', k === 'shift' ? '→' : '+'); a.setAttribute('aria-label', `${name} down`); b.setAttribute('aria-label', `${name} up`); a.addEventListener('click', () => go(-1)); b.addEventListener('click', () => go(1)); w.append(a, el('span', '', name), b); rows.append(w); });
  box.append(pic, fit, rows, tell); show();
}
function tuner(box, r, done, sfx) { box.append(el('p', '', 'Shape your line until it lies on the filled signal. There are two signals.')); bands(box, L.tunerOf(r), done, sfx, (n) => `Signal ${n + 1} of 2`); }

// The Runner sees signs on the lock or on the terminal. Holding the use key there sends them up one by one; without a Runner who can answer they show by themselves.
export const sign = shape;
function signs(box, code, r, done, sfx, { runner, heard }, where) {
  const word = ['', '', '', 'three', 'four'][code.length], row = el('div', 'code'), pad = el('div', 'signs'), note = el('p', '', runner ? `The Runner sees ${word} signs on the ${where} and can send them to you. Press them in order.` : `Signs appear one by one. Press the ${word} in order.`); let at = 0, own = 0, over = false; const slots = code.map(() => el('span')); row.style.setProperty('--n', code.length); row.append(...slots); box.append(note, row, pad);
  const known = () => Math.max(own, Math.min(code.length, heard?.() || 0)), draw = () => slots.forEach((s, k) => { s.className = k < at ? 'got' : k < known() ? 'hint' : ''; s.replaceChildren(...(k < at || k < known() ? [sign(code[k])] : [el('b', '', String(k + 1))])); });
  for (const k of [...SIGNS.keys()].map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1])) { const b = el('button'); b.setAttribute('aria-label', SIGNS[k][0]); b.dataset.tip = SIGNS[k][0]; b.append(sign(k)); b.addEventListener('click', () => { if (over) return; if (code[at] === k) { at++; sfx('pad', at + 2); draw(); if (at === code.length) { over = true; row.classList.add('solved'); done([...code]); } } else { at = 0; sfx('no'); note.textContent = 'Wrong sign. Begin again with the first one.'; draw(); } }); pad.append(b); }
  let was = 0; const look = setInterval(() => { if (over || !row.isConnected) { clearInterval(look); return; } if (known() > was) { was = known(); sfx('ping', 'go'); draw(); } }, 120), hint = () => { if (over || !row.isConnected) return; own++; if (own < code.length) setTimeout(hint, runner ? 9000 : 1500); }; setTimeout(hint, runner ? 18000 : 700); draw(); // no answer from below? the signs slowly show by themselves
}
function cipher(box, r, done, sfx, { seed, i, ...opt }) { signs(box, codeOf(seed, i), r, done, sfx, opt, 'lock'); }
const MAKE = { core, mirrors, rings, cipher, circuit, plan, order, tuner };
export const nameOf = (seed, i) => TITLES[kindOf(seed, i)], kindName = (k) => TITLES[k]; export { KINDS };
export function puzzle(box, seed, i, done, sfx, opt = {}) { box.replaceChildren(); let over = false; MAKE[opt.kind || kindOf(seed, i)](box, rng(seed * 31 + i * 7 + 5), (a) => { if (over) return; over = true; sfx('solved'); setTimeout(() => done(a), 650); }, sfx, { seed, i, ...opt }); }

// The final door: an authorization in three steps, and each one lets a bar go. Repeat the order, get the signs from the Runner at the terminal, match the signal.
export const STEPS = ['Repeat the order', 'Signs from the terminal', 'Match the signal'];
export function release(box, seed, from, step, sfx, opt = {}) {
  const q = L.doorOf(seed), stages = el('ol', 'stages'), body = el('div'); box.replaceChildren(stages, body); for (const s of STEPS) stages.append(el('li', '', s)); let n = from;
  const next = () => { [...stages.children].forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'now' : ''; }); body.replaceChildren(); if (n > 2) { body.append(el('p', '', 'All three bars are free. The door is opening.')); sfx('solved'); return; } const at = n, ok = (a) => { if (n !== at) return; sfx('pad', 6); step(at, a); n++; setTimeout(next, 450); }; if (n === 0) echo(body, q.order, ok, sfx); if (n === 1) signs(body, q.signs, rng(seed + 9), ok, sfx, opt, 'terminal'); if (n === 2) { body.append(el('p', '', 'Shape your line until it lies on the filled signal.')); bands(body, [q.wave], ([a]) => ok(a), sfx, () => 'Signal'); } }; next();
}
function echo(box, L, done, sfx) { // squares light up in an order and have to be pressed in the same order
  const pad = el('div', 'relay'), dots = el('div', 'dots'); let at = 0, busy = true, run = 0; for (const _ of L) dots.append(el('i')); const cells = Array.from({ length: 9 }, (_, i) => { const b = el('button', '', String(i + 1)); b.setAttribute('aria-label', `Square ${i + 1}`); b.addEventListener('click', () => press(i)); pad.append(b); return b; });
  const show = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < at)), flash = (i, css, ms) => { cells[i].classList.add(css); setTimeout(() => cells[i].classList.remove(css), ms); }, live = (id) => id === run && pad.isConnected;
  const play = (wait = 500) => { const id = ++run; busy = true; at = 0; show(); pad.classList.add('watch'); L.forEach((k, i) => setTimeout(() => { if (!live(id)) return; flash(k, 'lit', 300); sfx('pad', k); }, wait + i * 430)); setTimeout(() => { if (live(id)) { busy = false; pad.classList.remove('watch'); } }, wait + L.length * 430); };
  const press = (i) => { if (busy) return; if (L[at] !== i) { flash(i, 'bad', 300); sfx('no'); play(700); return; } flash(i, 'good', 180); sfx('pad', i); at++; show(); if (at === L.length) { busy = true; run++; pad.classList.add('solved'); done([...L]); } };
  const key = (e) => { if (!pad.isConnected) { removeEventListener('keydown', key, true); return; } const k = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]; if (!k || e.repeat || pad.closest('[hidden]')) return; e.preventDefault(); e.stopImmediatePropagation(); press(k - 1); }; addEventListener('keydown', key, true);
  box.append(el('p', '', 'Watch the order, then press the same squares.'), dots, pad); play();
}
