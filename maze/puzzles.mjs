// The Oracle's locks. Each one is built from a number and calls done() once it is solved.
import { rng } from './rules.mjs';
const el = (tag, css = '', text = '') => { const e = document.createElement(tag); e.className = css; e.textContent = text; return e; };

function circuit(box, r, done, sfx) { // turn the pieces until power runs from left to right
  const N = 5, grid = [], D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let row = r() * N | 0; const first = row, path = new Map(); let x = 0, y = row, from = 3;
  while (x < N) { // a wandering path to the right edge
    const ways = [1, 1]; if (y > 0 && from !== 0) ways.push(0); if (y < N - 1 && from !== 2) ways.push(2); const d = ways[r() * ways.length | 0]; path.set(y * N + x, [from, d]); if (d === 1) { x++; from = 3; } else { y += D[d][1]; from = (d + 2) % 4; } if (x === N) row = y;
  }
  for (let i = 0; i < N * N; i++) { const p = path.get(i), ends = p || (r() < 0.45 ? [0, 2] : r() < 0.7 ? [0, 1] : [0, 1, 2]); grid.push({ ends: ends.map((e) => (e + 2) % 4 === ends[0] && !p ? e : e), spin: 1 + (r() * 3 | 0) }); }
  const board = el('div', 'circuit'); box.append(el('p', '', 'Turn the pieces so the current gets from the left side to the right.'), board);
  const at = (i) => grid[i].ends.map((e) => (e + grid[i].spin) % 4), buttons = [];
  function flow() { const lit = new Set(), q = [first * N]; if (at(q[0]).includes(3)) lit.add(q[0]); else q.pop(); while (q.length) { const i = q.pop(); for (const d of at(i)) { const nx = i % N + D[d][0], ny = (i / N | 0) + D[d][1], k = ny * N + nx; if (nx < 0 || ny < 0 || nx >= N || ny >= N || lit.has(k) || !at(k).includes((d + 2) % 4)) continue; lit.add(k); q.push(k); } } return lit; }
  function show() { const lit = flow(); buttons.forEach((b, i) => { b.classList.toggle('lit', lit.has(i)); b.firstChild.style.transform = `rotate(${grid[i].spin * 90}deg)`; }); const last = row * N + N - 1; if (lit.has(last) && at(last).includes(1)) { board.classList.add('solved'); done(); } }
  grid.forEach((c, i) => { const b = el('button'); b.setAttribute('aria-label', `Piece ${i % N + 1}, ${(i / N | 0) + 1}`); b.innerHTML = `<svg viewBox="-50 -50 100 100"><path d="${c.ends.map((e) => `M0 0L${D[e][0] * 50} ${D[e][1] * 50}`).join('')}"/><circle r="9"/></svg>`; if (i === first * N) b.classList.add('in'); if (i === row * N + N - 1) b.classList.add('out'); b.addEventListener('click', () => { if (board.classList.contains('solved')) return; c.spin++; sfx('tick'); show(); }); buttons.push(b); board.append(b); }); show();
}

function signal(box, r, done, sfx) { // match the wave
  const want = [1 + (r() * 9 | 0), 1 + (r() * 9 | 0), r() * 10 | 0], have = want.map((v) => (v + 3 + (r() * 4 | 0)) % 10), c = el('canvas', 'wave'); c.width = 420; c.height = 170; let ok = false;
  box.append(el('p', '', 'Tune your signal until it covers the pale one.'), c); const g = c.getContext('2d');
  const draw = () => { g.clearRect(0, 0, 420, 170); for (const [v, col, w] of [[want, '#a9b7bf', 9], [have, '#5fd0e2', 3]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= 420; x += 3) { const y = 85 + Math.sin(x / 420 * (3 + v[1] * 1.6) + v[2] * 0.628) * (12 + v[0] * 6.5); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
  ['Height', 'Speed', 'Shift'].forEach((name, i) => { const l = el('label', 'dial', name), s = el('input'); s.type = 'range'; s.min = 0; s.max = 9; s.step = 1; s.value = have[i]; s.addEventListener('input', () => { if (ok) return; have[i] = +s.value; sfx('tick'); draw(); }); s.addEventListener('change', () => { if (!ok && have.every((v, k) => v === want[k])) { ok = true; done(); } }); l.append(s); box.append(l); }); draw();
}

function memory(box, r, done, sfx) { // repeat the pattern
  const seq = Array.from({ length: 5 }, () => r() * 9 | 0), pads = el('div', 'pads'), note = el('p', '', 'Watch the pattern, then repeat it.'); let len = 3, at = 0, busy = true, over = false; box.append(note, pads);
  const list = Array.from({ length: 9 }, (_, i) => { const b = el('button'); b.setAttribute('aria-label', `Pad ${i + 1}`); b.addEventListener('click', () => { if (busy || over) return; flash(i); if (i !== seq[at]) { note.textContent = 'Wrong pad. Watch again.'; sfx('no'); return play(900); } if (++at === len) { if (len === seq.length) { over = true; done(); return; } len++; note.textContent = 'Good. One more this time.'; play(800); } }); pads.append(b); return b; });
  const flash = (i) => { list[i].classList.add('on'); sfx('pad', i); setTimeout(() => list[i].classList.remove('on'), 260); };
  function play(after) { busy = true; at = 0; for (let k = 0; k < len; k++) setTimeout(() => { if (pads.isConnected) flash(seq[k]); }, after + k * 480); setTimeout(() => { busy = false; }, after + len * 480); } play(700);
}
const KINDS = [circuit, signal, memory];
export const NAMES = ['Circuit', 'Signal', 'Memory'];
export const kindOf = (seed, i) => (seed + i) % 3;
export function puzzle(box, seed, i, done, sfx) { box.replaceChildren(); let over = false; KINDS[kindOf(seed, i)](box, rng(seed * 31 + i * 7 + 5), () => { if (over) return; over = true; sfx('solved'); setTimeout(done, 450); }, sfx); }
