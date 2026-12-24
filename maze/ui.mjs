// The controls every screen of Dead End is made of. Square, keyboard friendly, and nothing left to the browser's own look.
import { picAt } from './blueprint.mjs';
export const el = (tag, text = '', css = '') => { const e = document.createElement(tag); e.textContent = text; e.className = css; return e; };
const NS = 'http://www.w3.org/2000/svg';
export const glyph = (d, box = 24) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', `0 0 ${box} ${box}`); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); p.setAttribute('fill-rule', 'evenodd'); s.append(p); return s; };
export const MARKS = { // straight lines only
  architect: 'M2 2H22V22H2ZM4 4V10H8V4ZM10 4V8H20V4ZM10 10V12H4V20H8V14H12V10ZM14 10V20H20V10ZM10 16V20H12V16Z', runner: 'M3 3H10L19 12L10 21H3L12 12ZM15 3H20V7ZM15 21V17L20 21Z', oracle: 'M12 3L23 12L12 21L1 12ZM12 6L5 12L12 18L19 12ZM10 10H14V14H10Z',
  select: 'M4 2L20 12L13 13.5L17 21L13.5 22.5L10 15L4 20Z', wall: 'M2 4H22V10H2ZM2 11.5H11V20H2ZM12.5 11.5H22V20H12.5Z', falsewall: 'M2 4H8V6H4V10H2ZM16 4H22V10H20V6H16ZM2 14H4V18H8V20H2ZM20 14H22V20H16V18H20ZM10 4H14V6H10ZM10 18H14V20H10ZM9 11H15V13H9Z', erase: 'M4 2L12 10L20 2L22 4L14 12L22 20L20 22L12 14L4 22L2 20L10 12L2 4Z',
  undo: 'M9 4V8H21V20H8V17H18V11H9V15L2 9.5Z', redo: 'M15 4V8H3V20H16V17H6V11H15V15L22 9.5Z', left: 'M12 3L4 9L12 15V11H19V21H22V8H12Z', right: 'M12 3L20 9L12 15V11H5V21H2V8H12Z', plus: 'M10 3H14V10H21V14H14V21H10V14H3V10H10Z', minus: 'M3 10H21V14H3Z', fit: 'M2 2H9V5H5V9H2ZM15 2H22V9H19V5H15ZM2 15H5V19H9V22H2ZM19 15H22V22H15V19H19Z', grid: 'M2 2H22V22H2ZM4.5 4.5V11H11V4.5ZM13 4.5V11H19.5V4.5ZM4.5 13V19.5H11V13ZM13 13V19.5H19.5V13Z', plan: 'M2 6L12 1L22 6V18L12 23L2 18ZM4 7.6V16.8L11 20.3V11.1ZM13 11.1V20.3L20 16.8V7.6ZM12 3.2L6 6.2L12 9.3L18 6.2Z', way: 'M2 20V13H9V6H17V2L23 7.5L17 13V9H12V16H5V20Z', follow: 'M12 1L16 8H8ZM12 23L8 16H16ZM1 12L8 8V16ZM23 12L16 16V8ZM10.5 10.5H13.5V13.5H10.5Z', clear: 'M4 3H20V6H4ZM6 8H18V22H6ZM9 11V19H11V11ZM13 11V19H15V11Z',
};
export const pic = (k, css = '') => { const at = picAt(k); if (!at) return null; const i = el('i', '', `pic ${css}`); i.style.backgroundPosition = `${at[0]}% ${at[1]}%`; i.style.backgroundSize = `1000% ${at[2] * 100}%`; return i; };
export const cells = (n, css = '') => { const e = el('div', '', `cells ${css}`); e.style.setProperty('--n', n); return e; };
export const fill = (e, v) => { const s = String(Math.round(Math.max(0, Math.min(1, v)) * 1000) / 1000); if (e.dataset.v !== s) { e.dataset.v = s; e.style.setProperty('--v', s); } };

// One value out of a list: an arrow on either side. Arrow keys work too.
export function stepper(name, list, now, change, off = false) {
  const box = el('div', '', 'step'), head = el('span', name, 'name'), a = el('button', '', 'nudge'), b = el('button', '', 'nudge'), say = el('output'), pips = el('span', '', 'pips'); let i = Math.max(0, list.findIndex(([v]) => v === now));
  a.type = b.type = 'button'; a.append(glyph('M16 3L7 12L16 21Z')); b.append(glyph('M8 3L17 12L8 21Z')); a.setAttribute('aria-label', `${name}: less`); b.setAttribute('aria-label', `${name}: more`); for (const _ of list) pips.append(el('i')); box.setAttribute('role', 'group'); box.setAttribute('aria-label', name);
  const draw = () => { say.textContent = list[i][1]; a.disabled = off || i === 0; b.disabled = off || i === list.length - 1; [...pips.children].forEach((p, n) => p.classList.toggle('on', n === i)); }, go = (d) => { const n = Math.max(0, Math.min(list.length - 1, i + d)); if (off || n === i) return; i = n; draw(); change(list[i][0]); };
  a.onclick = () => go(-1); b.onclick = () => go(1); box.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); go(d); } }; box.append(head, a, say, b, pips); draw(); return box;
}
// A few choices side by side.
export function choice(name, list, now, change) {
  const box = el('div', '', 'choice'), row = el('div', '', 'seg'); box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', name); row.style.setProperty('--n', list.length);
  const set = (v) => { [...row.children].forEach((b, n) => { const on = list[n][0] === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); };
  list.forEach(([v, label], n) => { const b = el('button', label); b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => { set(v); change(v); }; b.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const q = row.children[(n + d + list.length) % list.length]; q.focus(); q.click(); }; row.append(b); });
  set(now); box.append(el('span', name, 'name'), row); box.set = set; return box;
}
// "Are you sure?" Answers true or false. Escape means no.
let open = null; export const asking = () => !!open;
export function ask(title, text, yes, no = 'Cancel') {
  open?.(false); const back = document.activeElement, veil = el('div', '', 'ask'), box = el('div', '', 'room'), act = el('div', '', 'act'), y = el('button', yes, 'go'), n = el('button', no), h = el('h2', title); box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title); act.append(y, n); box.append(h, el('p', text), act); veil.append(box); document.body.append(veil); y.focus();
  return new Promise((done) => { const end = (v) => { if (open !== end) return; open = null; removeEventListener('keydown', key, true); veil.remove(); back?.focus?.({ preventScroll: true }); done(v); }, key = (e) => { e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); end(false); } else if (e.code === 'Tab') { e.preventDefault(); (document.activeElement === y ? n : y).focus(); } else if (/^Arrow(Left|Right)$/.test(e.code)) (document.activeElement === y ? n : y).focus(); }; open = end; y.onclick = () => end(true); n.onclick = () => end(false); veil.onpointerdown = (e) => { if (e.target === veil) end(false); }; addEventListener('keydown', key, true); });
}
// Hints for everything with data-tip: after a moment under the mouse, at once with the keyboard.
export function tips() {
  const box = el('div', '', 'tip'); box.hidden = true; box.setAttribute('role', 'tooltip'); document.body.append(box); let wait = 0, on = null;
  const hide = () => { clearTimeout(wait); on = null; box.hidden = true; }, show = (e) => { if (!e.isConnected) return hide(); const [text, key] = e.dataset.tip.split('|'); box.replaceChildren(el('span', text), ...(key ? [el('kbd', key)] : [])); box.hidden = false; const r = e.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight; box.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`; box.style.top = `${r.top - h - 8 > 4 ? r.top - h - 8 : r.bottom + 8}px`; };
  addEventListener('pointerover', (e) => { const t = e.target.closest?.('[data-tip]'); if (t === on) return; hide(); if (t) { on = t; wait = setTimeout(show, 380, t); } }); addEventListener('focusin', (e) => { const t = e.target.closest?.('[data-tip]'); hide(); if (t && t.matches(':focus-visible')) { on = t; show(t); } }); for (const k of ['pointerdown', 'wheel', 'keydown', 'blur']) addEventListener(k, hide, { capture: true, passive: true });
}
