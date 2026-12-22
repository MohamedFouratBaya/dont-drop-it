// The Oracle's locks. Each one is built from a number and calls done() once it is solved.
import { rng } from './rules.mjs';
const el = (tag, css = '', text = '') => { const e = document.createElement(tag); e.className = css; e.textContent = text; return e; };
const NS = 'http://www.w3.org/2000/svg', svg = (tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; }, TAU = Math.PI * 2;
const arc = (r, a, b) => { const p = (t) => `${(Math.sin(t) * r).toFixed(2)} ${(-Math.cos(t) * r).toFixed(2)}`; return `M${p(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b)}`; };

function core(box, r, done, sfx) { // stop the needle on the bright part, five times
  const pic = svg('svg', { viewBox: '-100 -100 200 200', class: 'dialface' }), track = svg('circle', { r: 78, class: 'track' }), goal = svg('path', { class: 'goal' }), needle = svg('path', { d: 'M0 -40V-94', class: 'needle' }), heart = svg('circle', { r: 26, class: 'heart' }), b = el('button', 'wide', 'Stop the needle'), dots = el('div', 'dots'); pic.append(track, goal, heart, needle); b.append(el('kbd', '', 'Space')); for (let i = 0; i < 5; i++) dots.append(el('i'));
  let n = 0, a = r() * TAU, dir = 1, at = 0, half = 0, over = false, was = performance.now(); const next = () => { at = (a + dir * (1.6 + r() * 2.6) + TAU) % TAU; half = 0.34 - n * 0.04; goal.setAttribute('d', arc(78, at - half, at + half)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i < n)); heart.style.opacity = 0.25 + n * 0.15; };
  const stop = () => { if (over) return; const off = Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))); if (off <= half + 0.05) { n++; dir = -dir; sfx('pad', n + 2); pic.classList.remove('miss'); if (n === 5) { over = true; next(); pic.classList.add('solved'); done(); return; } } else { n = Math.max(0, n - 1); sfx('no'); pic.classList.remove('miss'); void pic.getBoundingClientRect(); pic.classList.add('miss'); } next(); };
  const spin = (now) => { if (over || !pic.isConnected) return; const dt = Math.min(0.05, (now - was) / 1000); was = now; a = (a + dir * dt * (2 + n * 0.42) + TAU) % TAU; needle.setAttribute('transform', `rotate(${a * 360 / TAU})`); requestAnimationFrame(spin); };
  box.append(el('p', '', 'Stop the needle inside the bright part five times. A miss costs one.'), pic, dots, b); pic.addEventListener('pointerdown', stop); b.addEventListener('click', stop); next(); requestAnimationFrame(spin); b.focus({ preventScroll: true });
}

function mirrors(box, r, done, sfx) { // turn the mirrors until the light reaches the crystal
  const N = 6, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], turn = (d, up) => (up ? [1, 0, 3, 2] : [3, 2, 1, 0])[d]; let path, row, end; // up: a mirror like /
  for (let tries = 0; ; tries++) { // a path of light that never crosses itself
    path = new Map(); const used = new Set(); let x = -1, y = row = r() * N | 0, d = 1, ok = true, bends = 0; while (ok) { const far = 1 + (r() * 3 | 0); for (let i = 0; i < far && ok; i++) { x += D[d][0]; y += D[d][1]; const k = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || used.has(k)) { ok = false; break; } used.add(k); } if (!ok) break; if (bends >= 6 || (bends >= 5 && r() < 0.5)) { end = y * N + x; break; } const up = r() < 0.5; path.set(y * N + x, up); d = turn(d, up); bends++; }
    if (ok && end !== undefined && !path.has(end)) { path.used = used; break; } if (tries > 4000) { row = 0; path = new Map(); path.used = new Set([...Array(N).keys()]); end = N - 1; break; }
  }
  const cells = Array.from({ length: N * N }, (_, i) => (path.has(i) ? { up: path.get(i) } : !path.used.has(i) && r() < 0.42 ? { up: r() < 0.5 } : null)), list = [...path.keys()]; let over = false;
  const board = el('div', 'mirrors'), pic = svg('svg', { viewBox: `0 0 ${N * 100} ${N * 100}` }), glow = svg('path', { class: 'glow' }), ray = svg('path', { class: 'ray' }); pic.append(glow, ray);
  const trace = () => { let x = -1, y = row, d = 1, hit = false, s = `M0 ${row * 100 + 50}`; const seen = new Set(); for (let i = 0; i < 90; i++) { x += D[d][0]; y += D[d][1]; if (x < 0 || y < 0 || x >= N || y >= N) { s += `L${Math.max(0, Math.min(N * 100, x * 100 + 50))} ${Math.max(0, Math.min(N * 100, y * 100 + 50))}`; break; } s += `L${x * 100 + 50} ${y * 100 + 50}`; const k = y * N + x; if (k === end) { hit = true; break; } if (seen.has(k + ',' + d)) break; seen.add(k + ',' + d); if (cells[k]) d = turn(d, cells[k].up); } return [s, hit]; };
  for (let i = 0; i < 40; i++) { for (const k of list) if (r() < 0.55) cells[k].up = !cells[k].up; if (!trace()[1]) break; } if (trace()[1] && list.length) cells[list[0]].up = !cells[list[0]].up;
  const show = () => { const [s, hit] = trace(); glow.setAttribute('d', s); ray.setAttribute('d', s); board.classList.toggle('solved', hit); if (hit && !over) { over = true; done(); } };
  cells.forEach((c, i) => { const b = el(c ? 'button' : 'span', i === end ? 'end' : ''); if (c) { const m = el('i'), set = () => { m.style.transform = `rotate(${c.up ? -45 : 45}deg)`; }; set(); b.append(m); b.setAttribute('aria-label', `Mirror ${i % N + 1}, ${(i / N | 0) + 1}`); b.addEventListener('click', () => { if (over) return; c.up = !c.up; set(); sfx('tick'); show(); }); } board.append(b); }); board.append(pic); board.style.setProperty('--row', row); box.append(el('p', '', 'Turn the mirrors until the light reaches the crystal.'), board); show();
}

function rings(box, r, done, sfx) { // line the gaps up; every ring drags the next one along
  const N = 4, S = 8, at = [0, 0, 0, 0]; let over = false; const push = (i, s) => { at[i] = (at[i] + s + S) % S; if (i + 1 < N) at[i + 1] = (at[i + 1] + s + S) % S; }; while (at.filter((v) => !v).length > 1) for (let i = 0; i < N; i++) push(i, r() * S | 0);
  const pic = svg('svg', { viewBox: '-100 -100 200 200', class: 'dialface' }), beam = svg('path', { class: 'beam' }), real = at.map((v) => v * 45), parts = [], rows = el('div', 'turns'); pic.append(svg('path', { d: 'M0 -99L-6 -92H6Z', class: 'tip' }), beam, svg('circle', { r: 9, class: 'heart' }));
  for (let i = 0; i < N; i++) { const R = 84 - i * 18, g = svg('g'); g.append(svg('path', { d: arc(R, 0.32, TAU - 0.32), class: 'hoop' }), svg('path', { d: arc(R, 0.32, 0.5), class: 'lip' }), svg('path', { d: arc(R, TAU - 0.5, TAU - 0.32), class: 'lip' })); pic.append(g); parts.push(g); }
  const show = () => { parts.forEach((g, i) => { g.style.transform = `rotate(${real[i]}deg)`; g.classList.toggle('ok', !at[i]); }); let k = N - 1; while (k >= 0 && !at[k]) k--; beam.setAttribute('d', `M0 -9V${k < 0 ? -96 : -(84 - k * 18 - 5)}`); if (k < 0 && !over) { over = true; pic.classList.add('solved'); done(); } };
  ['Outer', 'Second', 'Third', 'Inner'].forEach((name, i) => { const go = (s) => { if (over) return; push(i, s); real[i] += s * 45; if (i + 1 < N) real[i + 1] += s * 45; sfx('tick'); show(); }, w = el('div'), a = el('button', '', '↺'), b = el('button', '', '↻'); a.setAttribute('aria-label', `Turn the ${name.toLowerCase()} ring left`); b.setAttribute('aria-label', `Turn the ${name.toLowerCase()} ring right`); a.addEventListener('click', () => go(-1)); b.addEventListener('click', () => go(1)); w.append(a, el('span', '', name), b); rows.append(w); });
  box.append(el('p', '', 'Bring every gap to the top. Each ring drags the next one inside it along, so begin with the outer ring.'), pic, rows); show();
}

// The Runner sees four signs on the lock and has to describe them to the Oracle.
const SIGNS = ['M50 12L88 80H12Z', 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10M50 34V66M34 50H66', 'M20 14V86M80 14V86M20 50H80', 'M12 50Q50 4 88 50Q50 96 12 50M50 38A12 12 0 1 0 50 62A12 12 0 1 0 50 38', 'M50 8L62 40H92L68 60L78 92L50 72L22 92L32 60L8 40H38Z', 'M14 22H86L14 78H86', 'M50 90V34M50 34L22 12M50 34L78 12M26 62H74', 'M66 14A38 38 0 1 0 66 86A30 30 0 1 1 66 14', 'M14 14H86V86H34V36H64V64'];
export const sign = (i) => { const s = svg('svg', { viewBox: '0 0 100 100', class: 'sign' }); s.append(svg('path', { d: SIGNS[i] })); return s; };
export function codeOf(seed, i) { const r = rng(seed * 31 + i * 7 + 5), left = [...SIGNS.keys()]; return Array.from({ length: 4 }, () => left.splice(r() * left.length | 0, 1)[0]); }
function cipher(box, r, done, sfx, { seed, i, runner }) {
  const code = codeOf(seed, i), row = el('div', 'code'), pad = el('div', 'signs'), note = el('p', '', runner ? 'The Runner can see four signs on the lock. Ask what they look like and press them in order.' : 'Four signs appear one by one. Press them in order.'); let at = 0, shown = 0, over = false; const slots = code.map(() => el('span')); row.append(...slots); box.append(note, row, pad);
  const draw = () => slots.forEach((s, k) => { s.className = k < at ? 'got' : k < shown ? 'hint' : ''; s.replaceChildren(...(k < at || k < shown ? [sign(code[k])] : [])); }), order = [...SIGNS.keys()]; for (let k = order.length - 1; k > 0; k--) { const j = r() * (k + 1) | 0; [order[k], order[j]] = [order[j], order[k]]; }
  for (const k of order) { const b = el('button'); b.setAttribute('aria-label', `Sign ${k + 1}`); b.append(sign(k)); b.addEventListener('click', () => { if (over) return; if (code[at] === k) { at++; sfx('pad', at + 2); draw(); if (at === 4) { over = true; row.classList.add('solved'); done(); } } else { at = 0; sfx('no'); note.textContent = 'Wrong sign. Begin again with the first one.'; draw(); } }); pad.append(b); }
  const hint = () => { if (over || !row.isConnected) return; shown++; draw(); if (shown < 4) setTimeout(hint, runner ? 12000 : 1500); }; setTimeout(hint, runner ? 25000 : 700); draw(); // no answer from below? the lock slowly gives its signs away
}
const KINDS = [core, mirrors, rings, cipher];
export const NAMES = ['Reactor core', 'Mirrors', 'Vault rings', 'Four signs'];
export const kindOf = (seed, i) => (seed + i) % KINDS.length, isCode = (seed, i) => KINDS[kindOf(seed, i)] === cipher;
export function puzzle(box, seed, i, done, sfx, runner = false) { box.replaceChildren(); let over = false; KINDS[kindOf(seed, i)](box, rng(seed * 31 + i * 7 + 5), () => { if (over) return; over = true; sfx('solved'); setTimeout(done, 650); }, sfx, { seed, i, runner }); }
