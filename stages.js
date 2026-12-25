// The two bonus worlds: Backstage Panic (a theatre) and Parcel Panic (a warehouse), and every machine in them.
// worlds.js calls make() with its own drawing helpers and hands the results to index.html. Straight lines and flat colours only.
const Stages = ((make) => ({ make }))(({ LOOKS, skies, grounds, poly, layer, span, seen, wrap, ctx, box, line, rnd, calm, view }) => {
  const INK = '#36213f', SUN = '#ffd21f', RED = '#e8402c', OK = '#59d08a';
  LOOKS.stage = { sky: ['#5a3a76', '#5a3a76'], far: ['#3a7d92', '#336b80'], wall: '#42275a', shade: '#372050', cap: '#ec9447', lip: '#ffc98a', crate: ['#e08a45', '#ffb877', '#a85c26'], plat: ['#ec9447', '#ffc98a'] };
  LOOKS.depot = { sky: ['#62d6c6', '#62d6c6'], far: ['#48b9ae', '#3aa79f'], wall: '#42275a', shade: '#372050', cap: '#a583d2', lip: '#e2cdfb', crate: ['#d99a55', '#f2c084', '#a86c30'], plat: ['#a583d2', '#e2cdfb'] };
  const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const text = (s, x, y, size, c = '#fff', max) => { const g = ctx(); g.fillStyle = c; g.font = `${size}px "Bowlby One",Impact`; g.textAlign = 'center'; g.fillText(s, x, y, max); };
  const ol = (c, pts, w = 4) => { poly(c, pts); line(INK, w, ...pts, pts[0], pts[1]); }, obox = (c, x, y, w, h, u = 4) => ol(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], u); // with a plum outline
  const rays = (x, y, dir, c = '#fff', k = 1) => { for (let i = 0; i < 3; i++) { const a = dir + (i - 1) * 0.62, u = Math.cos(a), v = Math.sin(a), r = 22 * k, R = 38 * k; line(INK, 11 * k, [x + u * r, y + v * r], [x + u * R, y + v * R]); line(c, 6 * k, [x + u * r, y + v * r], [x + u * R, y + v * R]); } }; // three short dashes: something just happened here
  const arrow = (c, x, y, dir, k = 1) => { const q = [[-20, -7], [2, -7], [2, -17], [22, 0], [2, 17], [2, 7], [-20, 7]], u = Math.cos(dir), v = Math.sin(dir); ol(c, q.map(([a, b]) => [x + (a * u - b * v) * k, y + (a * v + b * u) * k]), 3.5); };
  const tickMark = (x, y, s, c = OK) => poly(c, [[x - s, y], [x - s * 0.55, y - s * 0.45], [x - s * 0.15, y - s * 0.02], [x + s * 0.65, y - s * 0.85], [x + s, y - s * 0.45], [x - s * 0.12, y + s * 0.72]]);

  // ---------- backgrounds ----------
  const block = (x, y, w, h, c, win, i) => { // a stepped building made of flat cardboard
    box(c, x, y, w, h); box(c, x + w * 0.22, y - 34, w * 0.56, 36); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) if (rnd(i * 9 + r * 3 + q) > 0.35) box(win, x + w * 0.16 + q * w * 0.27, y + 22 + r * 46, 17, 19); box(win, x + w * 0.5 - 8, y - 18, 17, 17);
  };
  skies.stage = (t, K, VW, VH, cam) => {
    layer(0.06, 300, (x, i) => { for (let r = 0; r < 7; r++) line('#513269', 3, [x + (r % 2) * 150, r * VH / 7], [x + (r % 2) * 150, (r + 1) * VH / 7]); }); for (let r = 1; r < 7; r++) line('#513269', 3, [0, r * VH / 7], [VW, r * VH / 7]);
    layer(0.14, 430, (x, i) => { const y = VH * (0.62 + rnd(i) * 0.12); block(x + 20, y, 118, VH, '#336b80', '#9fa06f', i); });
    layer(0.24, 520, (x, i) => { const y = VH * (0.58 + rnd(i + 9) * 0.12); block(x + 190, y, 136, VH, '#3a8398', '#d9c673', i + 40); });
    box('#2f1b42', 0, 0, VW, VH * 0.1); layer(0.3, 170, (x) => { box('#472a60', x, VH * 0.1 - 16, 158, 10); line('#2f1b42', 7, [x + 80, 0], [x + 80, VH * 0.14]); });
    const g = ctx(), top = VH * 0.14; // lamps with warm light, in three flat steps
    layer(0.3, 340, (x) => { for (const [k, a] of [[1, 0.2], [0.72, 0.2], [0.44, 0.22]]) { g.globalAlpha = a; const h = VH * 0.3 * k; poly('#ffb765', [[x + 132, top + 18], [x + 208, top + 18], [x + 208 + h * 0.34, top + 18 + h], [x + 132 - h * 0.34, top + 18 + h]]); } g.globalAlpha = 1; poly(INK, [[x + 128, top - 8], [x + 212, top - 8], [x + 220, top + 14], [x + 120, top + 14]]); box('#ffe27a', x + 128, top + 13, 84, 9); });
    layer(0.38, 610, (x, i) => { for (const [o, k] of [[40, 0.34], [76, 0.24]]) { const s = calm() ? 0 : Math.sin(t * 0.7 + i + o) * 5, len = VH * (k + rnd(i + o) * 0.08); for (let y = 0; y < len; y += 16) box(y / 16 % 2 ? '#2a9d96' : '#3fbcb2', x + o + s * y / len, y, 9, 16); box(INK, x + o - 7 + s, len, 23, 30); box('#2a9d96', x + o - 3 + s, len + 4, 15, 22); } });
  };
  skies.depot = (t, K, VW, VH, cam) => {
    layer(0.07, 250, (x, i) => { const h = VH * (0.38 + rnd(i) * 0.24), y = VH - h; box(K.far[0], x, y, 170, h); box(K.far[0], x + 26, y - 26, 82, 28); if (i % 2) { box(K.far[0], x + 116, y - 54, 44, 32); for (const q of [120, 150]) box(K.far[0], x + q, y - 24, 6, 26); } });
    layer(0.15, 330, (x, i) => { const h = VH * (0.26 + rnd(i + 20) * 0.22), y = VH - h; box(K.far[1], x + 60, y, 210, h); box(K.far[1], x + 60, y - 34, 104, 36); });
    layer(0.42, 620, (x, i) => { // parcels waiting on their counters, a little dull so the truck stays the bright one
      const y = VH * 0.63; for (let c = 0; c < 3; c++) { const a = x + 60 + c * 92; for (const [u, v, w] of [[4, 36, 40], [46, 36, 38], [22, 70, 42]]) if (rnd(i * 13 + c * 5 + u) > 0.25 || v === 36) { box('#8f8a68', a + u, y - v, w, 35); box('#c8bb8e', a + u + 3, y - v + 3, w - 6, 32); box('#aaa078', a + u + w / 2 - 3, y - v + 3, 6, 32); } box('#7d8468', a, y, 92, VH); box('#94997a', a + 4, y + 4, 84, VH); box('#7d8468', a + 23, y + 26, 46, 44); box('#dcebdd', a + 27, y + 30, 38, 36); text('ABC'[c], a + 46, y + 58, 25, '#5a6a5c'); }
    });
    const beam = (x, w) => { box('#a34f14', x, 0, w, 58); box('#f08a2c', x + 4, 0, w - 8, 9); box('#f08a2c', x + 4, 44, w - 8, 10); for (let q = 4; q + 44 < w; q += 44) line('#f08a2c', 7, [x + q + 4, 42], [x + q + 22, 12], [x + q + 42, 42]); };
    layer(0.42, 620, (x, i) => { box('#a34f14', x + 400, 50, 38, VH); box('#f08a2c', x + 404, 50, 24, VH); box('#a34f14', x + 390, 58, 58, 12); beam(x + 280, 300); });
    layer(0.42, 620, (x) => { box(INK, x + 150, 0, 8, 66); poly(INK, [[x + 124, 62], [x + 184, 62], [x + 196, 90], [x + 112, 90]]); box('#efe3a4', x + 114, 88, 80, 9); });
  };
  grounds.stage = (s, t, K) => {
    const { x, y, w, h } = s; box(K.wall, x, y, w, h); span(s, 150, (q) => { if (q + 146 <= x + w) { box(K.shade, q + 8, y + 40, 134, 92); line('#4c2e66', 5, [q + 14, y + 126], [q + 136, y + 46]); } if (q + 150 <= x + w) box('#4c2e66', q + 146, y + 26, 8, h); }); box('#4c2e66', x, y + 136, w, 9);
    box(K.cap, x, y, w, 27); box(K.lip, x, y + 2, w, 5); box('#c26c2a', x, y + 21, w, 6); span(s, 84, (q) => { if (q > x) box('#a85c26', q, y + 6, 3, 18); }); line(INK, 5, [x, y + h], [x, y], [x + w, y], [x + w, y + h]); line(INK, 4, [x, y + 29], [x + w, y + 29]);
  };
  grounds.depot = (s, t, K) => {
    const { x, y, w, h } = s; box(K.wall, x, y, w, h); for (let r = 0; r < 3; r++) span(s, 66, (q, i) => { if (q + 48 <= x + w) box(rnd(i * 3 + r * 17) > 0.55 ? '#ffe594' : '#2a1739', q + 20, y + 44 + r * 62, 27, 27); });
    box(K.cap, x, y, w, 18); box(K.lip, x, y + 2, w, 5); line(INK, 5, [x, y + h], [x, y], [x + w, y], [x + w, y + h]); line(INK, 4, [x, y + 20], [x + w, y + 20]);
  };

  // ---------- things you stand on or bump into ----------
  function solid(s, t, game) { // true when it's one of ours
    const { x, y, w, h, m } = s, g = ctx();
    if (s.kind === 'plank' || s.kind === 'hatch') return true; // drawn with their machine
    if (s.kind === 'deck') { // a net between two bars, over a floor
      box('#1b7f7a', x, y, w, h); box('#8ff0dc', x, y, w, 5); g.save(); g.beginPath(); g.rect(x, y + 5, w, 34); g.clip(); for (let q = -40; q < w + 40; q += 22) { line('#8ff0dc', 2.5, [x + q, y + 4], [x + q + 40, y + 44]); line('#8ff0dc', 2.5, [x + q + 40, y + 4], [x + q, y + 44]); } g.restore(); box('#135c58', x, y + 38, w, 6); return true;
    }
    if (s.kind === 'curtain') { // two halves; open, each is tied back with a gold band
      const k = ease(m.d / 0.4), foot = s.y0 + h, top = foot - 372, mid = x + w / 2, sway = calm() ? 0 : Math.sin(t * 2.2) * 3 * (1 - k), L = (a, b) => a + (b - a) * k;
      for (const e of [-1, 1]) { const at = (u) => { const o = L(92, 158), a = L(-1, 62), b = L(0, 112), c = L(0, 98); return [[a + (o - a) * u, top], [b + (o - b) * u, top + 232], [c + (o - c) * u + (u < 1 ? sway : 0), foot]]; }, out = [...at(0), ...at(1).reverse()].map(([a, b]) => [mid + e * a, b]); poly('#e02f45', out);
        for (let i = 0; i < 4; i++) poly('#a81a33', [...at(i / 4 + 0.13), ...at(i / 4 + 0.22).reverse()].map(([a, b]) => [mid + e * a, b])); line(INK, 5, ...out, out[0], out[1]); if (k > 0.75) { const [a, b] = [mid + e * 106, mid + e * 164]; obox(SUN, Math.min(a, b), top + 222, 58, 18); } }
      for (const q of [-150, 146]) box(INK, mid + q, top - 900, 5, 900); const v = [[mid - 176, top - 22], [mid + 176, top - 22]]; for (let i = 0; i <= 8; i++) v.push([mid + 176 - i * 44, top + (i % 2 ? 30 : 18)]); ol('#c4233b', v, 5); for (let i = 1; i < 8; i++) line('#8f142b', 5, [mid - 176 + i * 44, top - 18], [mid - 176 + i * 44, top + 16]); box('#ff6b7c', mid - 173, top - 19, 346, 5);
      if (k > 0.1 && m.d < 1.6) rays(mid, top + 96, -Math.PI / 2, SUN); return true;
    }
    if (s.kind === 'gate') { // a frame with a shutter that rolls up
      const k = ease((m.d - (m.type === 'press' ? 0.6 : 0)) / 0.55), foot = s.y0 + h, top = foot - 390, H = 362, b = foot - (H - 58) * k, a = x - 34, W = w + 68; ctx().save(); ctx().beginPath(); ctx().rect(a, top + 24, W, b - top - 24); ctx().clip(); box(SUN, a, top, W, 400); for (let q = b + 30; q > top - W; q -= 54) poly(INK, [[a, q], [a + W, q - W * 0.7], [a + W, q - W * 0.7 + 26], [a, q + 26]]); ctx().restore(); line(INK, 6, [a, b], [a + W, b]);
      for (const q of [a - 18, a + W]) { obox('#8d8aa6', q, top, 18, 390); for (let i = 0; i < 3; i++) poly(i % 2 ? INK : SUN, [[q + 2, foot - 26 - i * 22], [q + 16, foot - 38 - i * 22], [q + 16, foot - 16 - i * 22], [q + 2, foot - 4 - i * 22]]); } obox('#8d8aa6', a - 26, top - 4, W + 52, 28); for (const q of [a - 14, a + W + 4]) box('#6b6885', q, top - 900, 10, 896);
      if (k > 0.25) { if (k < 1 || m.d < 2.4) { for (const q of [-30, 0, 30]) arrow('#59e03a', x + w / 2 + q, b + 40, -Math.PI / 2, 0.7); rays(x + w / 2, top - 8, -Math.PI / 2, '#59e03a'); } } return true;
    }
    if (s.kind === 'bank') return true;
    if (s.kind === 'slab') {
      const c = m.c, warn = c > 0 && c < 0.8, go = warn && (calm() || Math.sin(t * 22) > -0.2), [a, b] = s.k > 0 ? ['#35d6dc', '#1fa6b5'] : ['#ffa52e', '#e87a14']; box('#42275a', x, y + 40, w, h - 40); g.save(); g.beginPath(); g.rect(x, y, w, 42); g.clip(); box(a, x, y, w, 42); span(s, 44, (q) => poly(b, [[q, y + 42], [q + 22, y + 42], [q + 52, y], [q + 30, y]])); g.restore(); box('#ffffff90', x, y + 3, w, 4); line(INK, 5, [x, y], [x + w, y], [x + w, y + 42], [x, y + 42], [x, y], [x + w, y]);
      const n = Math.max(1, Math.round(w / 235)); for (let i = 0; i < n; i++) arrow(go ? SUN : '#fff', x + w * (i + 0.5) / n, y + 22, s.k > 0 ? 0 : Math.PI, 0.95); if (warn || (c > 0.8 && c < 1.4)) rays(s.k > 0 ? x + 8 : x + w - 8, y - 12, -Math.PI / 2 + s.k * 0.5);
      return true;
    }
    return false;
  }
  const lamps = (m, k, y, c = SUN) => { for (let i = 0; i < 3; i++) { box(INK, m.x - 50 + i * 36, y, 28, 28); box(m.d ? OK : k > (i + 0.01) / 3 ? c : '#ffffff30', m.x - 46 + i * 36, y + 4, 20, 20); } if (m.d) tickMark(m.x + 74, y + 15, 14); };
  // What each machine is waiting for is written on the front of the floor, under everyone's feet, where nothing covers it.
  function machines(game, t) {
    const g = ctx(), o = game.obj;
    for (const m of game.machines) {
      if (!seen(m.type === 'bank' ? m.x + m.w / 2 : m.x, (m.w || 0) / 2 + 300)) continue;
      if (m.type === 'mark') {
        for (let i = 0; i < 6; i++) poly(i % 2 ? INK : SUN, [[m.x - 62 + i * 22, m.y], [m.x - 40 + i * 22, m.y], [m.x - 48 + i * 22, m.y + 18], [m.x - 70 + i * 22, m.y + 18]]);
        lamps(m, m.c / 0.55, m.y + 34); obox('#fff', m.x - 84, m.y + 70, 168, 26); text(m.d ? 'Curtain up' : 'Stand still', m.x, m.y + 89, 17, INK);
      }
      if (m.type === 'scales' || m.type === 'press') box('#42275a', m.x - 118, m.y + 24, 236, 112); // no lit windows behind the instructions
      if (m.type === 'scales') {
        const load = { statue: 1, drawers: 0.86, cow: 0.8, bear: 0.74, washer: 0.74, tank: 0.68, cat: 0.64, piano: 0.6 }[game.cargo] || 0.4;
        game.plates(m).forEach((x, i) => {
          const a = game.plate, on = game.players.some((p) => p.ground && Math.abs(p.x - x) < a && Math.abs(p.y - m.y) < 6), dn = on && !m.d ? 4 : 0;
          obox(SUN, x - a - 6, m.y + 1 + dn, a * 2 + 12, 24); box(INK, x - a + 1, m.y + 7 + dn, a * 2 - 2, 13); box(on || m.d ? '#59e03a' : '#fff', x - a + 4, m.y + 9 + dn, a * 2 - 8, 9); if (on || (m.d && m.d < 1)) rays(x + (i ? 1 : -1) * (a + 12), m.y - 6, i ? -0.8 : -Math.PI + 0.8, '#59e03a', 0.9); poly(INK, [[x - 30, m.y + 27], [x + 30, m.y + 27], [x + 24, m.y + 74], [x - 24, m.y + 74]]); box('#e4fff5', x - 19, m.y + 31, 38, 23);
          const k = on ? load : 0, n = (x + i) * 0 + -1 + k * 2 + (on && !calm() && !m.d ? Math.sin(t * 24) * 0.06 : 0); line(RED, 4, [x, m.y + 52], [x + n * 13, m.y + 36]); if (m.d) tickMark(x, m.y + 63, 8);
        });
        obox('#fff', m.x - 92, m.y + 84, 184, 26); text(m.d ? 'Weighed' : 'One on each plate', m.x, m.y + 103, 15, INK, 172);
      }
      if (m.type === 'press') {
        const mine = Math.abs(o.x - m.x) < 130, top = o.y - o.h / 2 - (game.cargo === 'book' ? 60 * o.s0 : 0) - Math.abs(Math.sin(o.a)) * o.w * 0.35, rest = m.y - 400, k = m.d ? (m.d < 0.12 ? 1 : 1 - ease((m.d - 0.12) / 0.48)) : ease(m.c / 0.45) * 0.86, y = rest + (Math.max(rest + 60, Math.min(m.y - 100, top)) - rest) * (mine ? k : 0);
        for (let i = 0; i < 6; i++) poly(i % 2 ? INK : SUN, [[m.x - 62 + i * 22, m.y], [m.x - 40 + i * 22, m.y], [m.x - 48 + i * 22, m.y + 17], [m.x - 70 + i * 22, m.y + 17]]);
        for (const q of [-150, 126]) { obox('#f08a2c', m.x + q, rest - 40, 24, 116); obox('#6b6885', m.x + q - 8, rest + 76, 40, 9); } obox('#a8283c', m.x - 40, rest - 900, 80, y - rest + 862); obox('#c4384a', m.x - 54, y - 62, 108, 30); obox('#ee4a5c', m.x - 84, y - 34, 168, 34); box('#ff8f98', m.x - 80, y - 30, 160, 5); obox('#f08a2c', m.x - 170, rest - 76, 340, 44);
        if (!m.d && k < 0.9) for (const [q, u] of [[-58, 0.7], [0, 1], [58, 0.7]]) arrow('#fff', m.x + q, y + 26 + (calm() ? 0 : Math.sin(t * 5) * 5), Math.PI / 2, u); if (m.d && m.d < 0.7) for (const e of [-1, 1]) rays(m.x + e * (o.w / 2 + 8), o.y, e > 0 ? 0 : Math.PI, SUN); else if (m.c > 0.05 && !m.d) for (const e of [-1, 1]) rays(m.x + e * (o.w / 2 + 8), o.y - 10, e > 0 ? -0.3 : Math.PI + 0.3);
        text(m.d ? 'OK' : 'LABELS', m.x, rest - 46, 22, m.d ? '#1d5c2f' : INK); lamps(m, m.c / 0.45, m.y + 40); obox('#fff', m.x - 96, m.y + 76, 192, 26); text(m.d ? 'Stamped' : 'Middle, and level', m.x, m.y + 95, 16, INK);
      }
      if (m.type === 'seesaw') {
        const base = m.deck ? m.y + m.deck : m.y + 620; if (!m.deck) { box(INK, m.x - 58, m.y + 128, 116, base - m.y); box('#5a3a76', m.x - 53, m.y + 128, 106, base - m.y); for (let y = m.y + 134; y < m.y + 600; y += 90) line(INK, 5, [m.x - 53, y], [m.x + 53, y + 90], [m.x + 53, y], [m.x - 53, y + 90]); } ol(SUN, [[m.x, m.y + 14], [m.x + 76, m.y + 130], [m.x - 76, m.y + 130]], 6); poly('#fff0a8', [[m.x, m.y + 30], [m.x + 7, m.y + 42], [m.x - 50, m.y + 124], [m.x - 62, m.y + 124]]);
        g.save(); g.translate(m.x, m.y); g.rotate(m.c); obox('#ec9447', -m.w / 2, 1, m.w, 24, 5); box('#ffc98a', -m.w / 2 + 2, 3, m.w - 4, 5); for (let q = -m.w / 2 + 70; q < m.w / 2 - 60; q += 70) box('#a85c26', q, 8, 3, 15);
        for (const e of [-1, 1]) for (let i = 0; i < 3; i++) box(i % 2 ? '#fff' : RED, e * (m.w / 2 - 10 - i * 20) - 10, 5, 20, 14); poly(INK, [[-12, 24], [12, 24], [0, 6]]); g.restore();
      }
      if (m.type === 'bank') { // people cut out of cardboard, pushing their seats up from below
        const clock = (game.t + m.ph) % Sim.BANK_T, up = Sim.bankUp(game.t + m.ph), y = m.y - Sim.BANK_H * up, warn = clock < Sim.BANK[0], g2 = Math.min(1, up * 3);
        // cut-outs with their arms up, behind the crew; they duck out of sight between cheers
        g.save(); g.beginPath(); g.rect(m.x - 40, y - 190, m.w + 80, 192); g.clip(); const lift = 118 * (1 - ease(up)), n = Math.max(1, Math.round(m.w / 205));
        for (let i = 0; i < n; i++) { const q = m.x + m.w * (i + 0.5) / n, wave = calm() ? 0 : Math.sin(t * (up > 0.9 ? 14 : 2) + i * 2) * (up > 0.9 ? 5 : 1), Y = y + lift + wave; g.save(); g.translate(q, Y); const crowd = [];
          for (const [dx, dy, k] of [[-36, 0, 0.9], [36, 0, 0.9], [0, -20, 1]]) { const p = [[-26, 26], [-24, -30], [-46, -54], [-38, -82], [-24, -78], [-28, -58], [-13, -44], [-15, -66], [-9, -74], [9, -74], [15, -66], [13, -44], [28, -58], [24, -78], [38, -82], [46, -54], [24, -30], [26, 26]].map(([a, b]) => [dx + a * k, dy + b * k]); crowd.push(p); } for (const p of crowd) line('#ffe0a0', 13, ...p, p[0], p[1]); for (const p of crowd) { poly('#3b2150', p); line('#3b2150', 3, ...p, p[0], p[1]); } g.restore(); if (up > 0.6) for (const e of [-1, 1]) rays(q + e * 62, y - 104 + wave, -Math.PI / 2 + e * 0.6, SUN, 0.8); }
        g.restore(); obox('#42275a', m.x, y + 1, m.w, m.y + 58 - y, 5); box('#ec9447', m.x + 2, y + 1, m.w - 4, 8);
        for (let q = m.x + 16; q < m.x + m.w - 30; q += 42) { const on = warn && (calm() || Math.sin(t * 20 + q) > -0.3); box(INK, q - 3, y + 15, 32, 28); box(on ? '#fff' : up ? SUN : '#a8873a', q, y + 18, 26, 22); if (on || up) box('#fff3b0', q + 4, y + 22, 12, 8); }
        if (warn) { box(INK, m.x + m.w / 2 - 84, m.y + 104, 168, 28); text('They are getting up', m.x + m.w / 2, m.y + 124, 14, SUN, 156); }
      }
      if (m.type === 'tracks') { const k = Sim.splitAt(m.c), a = game.split() * k; if (k > 0.02) { const s = game.solids.find((q) => q.kind === 'hatch' && q.m === m); box(INK, m.x - a / 2, m.y, a, 130); box('#d67a3a', m.x - a / 2, s.y, a, 12); } else line(INK, 3, [m.x, m.y + 5], [m.x, m.y + 54]); }
    }
  }
  function label(w, h, n) { // printed by the press, a little crooked, small enough for any cargo
    const g = ctx(); for (let k = 0; k < n; k++) { g.save(); g.translate(k ? w * 0.2 : -w * 0.2, h * (k ? 0.02 : 0.1)); g.rotate(k ? 0.12 : -0.1); box(INK, -25, -17, 50, 34); box('#fff', -22, -14, 44, 28); for (let i = 0; i < 6; i++) box(INK, -17 + i * 4, -9, i % 3 === 1 ? 1.2 : 2.6, 18); box(INK, 8, -7, 11, 13); box('#fff', 11, -4, 5, 7); g.restore(); }
  }
  return { solid, machines, label };
});
