// How each dimension looks: its sky, its ground and its obstacles. The city is drawn in index.html.
// make() gets the drawing helpers from index.html; everything returned draws at world positions unless noted.
const Worlds = ((make) => ({ make }))(({ ctx, box, disc, line, rnd, calm, view }) => {
  const LOOKS = {
    hell: { sky: ['#1c0509', '#c8371b'], far: ['#5c1414', '#360b10'], wall: '#2c161b', shade: '#190a0f', cap: '#5a3437', lip: '#c98a6b', crate: ['#5b5358', '#8a7f83', '#2f2a2e'], plat: ['#4a2a2c', '#c98a6b'], liquid: ['#ff7a18', '#ffd35a', '#b5200c'] },
    space: { sky: ['#04050f', '#251650'], far: ['#1a1747', '#120f33'], wall: '#8d99b8', shade: '#56607f', cap: '#c9d3ea', lip: '#ffffff', crate: ['#e0a93b', '#ffd98a', '#7d5a16'], plat: ['#77708c', '#b9b2cf'] },
    sea: { sky: ['#1187a8', '#04233f'], far: ['#0b5f80', '#084a68'], wall: '#1d4f63', shade: '#123a4b', cap: '#e2c583', lip: '#fff0c2', crate: ['#8a5a34', '#b88150', '#573519'], plat: ['#d9775f', '#ffb09a'] },
    candy: { sky: ['#ff9cc8', '#fff1cf'], far: ['#ffc4dd', '#f9a9cd'], wall: '#8a5233', shade: '#6d3d24', cap: '#ff6fae', lip: '#ffd3e6', crate: ['#7fd6c2', '#c4f3e8', '#3f9d89'], plat: ['#e8a75a', '#ffdca3'], liquid: ['#6b3a20', '#a5673f', '#4a2513'] },
    dream: { sky: ['#070a18', '#43306b'], far: ['#1c1838', '#120f26'], wall: '#1d2140', shade: '#13162d', cap: '#3f4a86', lip: '#8ff0dc', crate: ['#4a4470', '#7d74b0', '#27233f'], plat: ['#3f4a86', '#8ff0dc'] },
  };
  const poly = (c, pts) => { const g = ctx(); g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const seen = (x, r = 0) => { const { cam, VW } = view(); return x + r > cam.x - 40 && x - r < cam.x + VW + 40; };
  const sprites = new Map(); // each glow colour is painted once and then stamped, which is much faster than a new gradient every time
  const glow = (c, x, y, r, a = 1) => {
    let q = sprites.get(c);
    if (!q) { q = document.createElement('canvas'); q.width = q.height = 128; const p = q.getContext('2d'), k = p.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, c); k.addColorStop(1, c + '00'); p.fillStyle = k; p.fillRect(0, 0, 128, 128); sprites.set(c, q); }
    const g = ctx(); g.globalAlpha = a; g.drawImage(q, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
  };
  const wrap = (v, m) => (v % m + m) % m;
  // repeats fn across the view for a far layer: fn(screen x, index)
  const layer = (f, step, fn) => { const { cam, VW } = view(), off = cam.x * f, a = Math.floor(off / step) - 1; for (let i = a; i < a + VW / step + 3; i++) fn(i * step - off, i); };

  const skies = {
    hell(t, K, VW, VH, cam) {
      glow('#ff6a1f', VW * 0.7, VH * 0.75, VH * 0.8, 0.5);
      [[K.far[0], 0.1, 300, 0.74], [K.far[1], 0.25, 380, 0.86]].forEach(([c, f, step, base], n) => layer(f, step, (x, i) => {
        const h = VH * (0.3 + rnd(i + n * 40) * 0.25), y = VH * base, m = x + step / 2;
        poly(c, [[x - 90, VH], [m - 34, y - h], [m + 30, y - h + 10], [x + step + 90, VH]]);
        if (rnd(i + 8) > 0.45) { glow('#ff8a2a', m, y - h, 80, 0.6); line('#ff8a2a', 6, [m - 4, y - h + 6], [m + 14, y - h * 0.72], [m - 6, y - h * 0.5], [m + 22, y - h * 0.24]); }
      }));
      if (!calm()) for (let i = 0; i < 45; i++) disc(i % 3 ? '#ff9b3d' : '#ffd98a', wrap(rnd(i) * VW * 1.2 - cam.x * 0.5 + Math.sin(t + i) * 24, VW), VH - wrap(rnd(i + 60) * VH + t * (50 + rnd(i + 9) * 90), VH), 1.4 + rnd(i + 4) * 2.4);
    },
    space(t, K, VW, VH, cam) {
      glow('#b04ad8', VW * 0.25, VH * 0.35, VH * 0.6, 0.3); glow('#2b8fd8', VW * 0.85, VH * 0.75, VH * 0.6, 0.28);
      for (let i = 0; i < 150; i++) { const f = 0.02 + rnd(i + 7) * 0.08; disc(i % 9 ? '#ffffffcc' : '#ffd98a', wrap(rnd(i) * VW * 1.4 - cam.x * f, VW), wrap(rnd(i + 300) * VH - cam.y * f, VH), 0.7 + rnd(i + 5) * 1.6 + (calm() || i % 7 ? 0 : Math.sin(t * 3 + i) * 0.7)); }
      const g = ctx(), px = VW * 0.74 - cam.x * 0.02, py = VH * 0.27; // ringed planet
      g.save(); g.translate(wrap(px + 200, VW + 400) - 200, py); g.rotate(-0.35);
      const ring = (a, b) => { g.strokeStyle = '#ffd9a0'; g.lineWidth = 11; g.beginPath(); g.ellipse(0, 0, 150, 34, 0, a, b); g.stroke(); g.strokeStyle = '#c98a5a'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 128, 27, 0, a, b); g.stroke(); };
      ring(Math.PI, Math.PI * 2); disc('#e07a4e', 0, 0, 78); g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); box('#f2a06e', -80, -44, 160, 18); box('#c25d38', -80, 4, 160, 14); box('#f2a06e', -80, 34, 160, 9); disc('#0a071d66', 46, 26, 88); g.restore(); ring(0, Math.PI); g.restore();
      disc('#9aa4c8', VW * 0.18 - wrap(cam.x * 0.035, VW * 1.4) + VW * 0.3, VH * 0.17, 24); 
    },
    sea(t, K, VW, VH, cam) {
      const g = ctx(); for (let i = 0; i < 6; i++) { const x = wrap(i * VW / 5 - cam.x * 0.04, VW + 300) - 150, s = calm() ? 0 : Math.sin(t * 0.4 + i) * 30; g.globalAlpha = 0.1; poly('#d8fbff', [[x, 0], [x + 70, 0], [x + 210 + s, VH], [x - 20 + s, VH]]); } g.globalAlpha = 1;
      layer(0.12, 230, (x, i) => { const h = VH * (0.14 + rnd(i) * 0.2); poly(K.far[0], [[x - 60, VH], [x + 20, VH * 0.86 - h], [x + 110, VH * 0.9 - h * 1.2], [x + 200, VH * 0.88 - h * 0.7], [x + 300, VH]]); });
      layer(0.3, 74, (x, i) => { const h = VH * (0.12 + rnd(i + 30) * 0.4), sw = calm() ? 0 : Math.sin(t * 1.1 + i) * 16; if (rnd(i + 3) > 0.35) { const q = g; q.strokeStyle = K.far[1]; q.lineWidth = 13; q.lineCap = 'square'; q.beginPath(); q.moveTo(x, VH); q.quadraticCurveTo(x - 18, VH - h * 0.5, x + sw, VH - h); q.stroke(); } });
      for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1, x = wrap(rnd(i) * VW * 1.4 + (calm() ? 0 : t) * d * (26 + rnd(i + 2) * 40) - cam.x * 0.2, VW + 120) - 60, y = VH * (0.12 + rnd(i + 20) * 0.6), c = ['#ffb347', '#ff7a6b', '#ffe27a'][i % 3]; poly(c, [[x - d * 12, y], [x - d * 26, y - 9], [x - d * 26, y + 9]]); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 16, 9, 0, 0, 7); g.fill(); disc('#fff', x + d * 8, y - 2, 3); disc('#12324a', x + d * 9, y - 2, 1.6); }
      if (!calm()) for (let i = 0; i < 26; i++) { g.strokeStyle = '#d8fbff99'; g.lineWidth = 1.6; g.beginPath(); g.arc(wrap(rnd(i) * VW - cam.x * 0.4 + Math.sin(t * 2 + i) * 9, VW), VH - wrap(rnd(i + 90) * VH + t * (40 + rnd(i) * 40), VH), 2 + rnd(i + 5) * 5, 0, 7); g.stroke(); }
    },
    candy(t, K, VW, VH, cam) {
      disc('#fff7d9', VW * 0.78, VH * 0.22, 58);
      for (let i = 0; i < 7; i++) { const x = wrap(rnd(i) * VW * 1.7 + t * 8 - cam.x * 0.06, VW + 400) - 200, y = VH * (0.08 + rnd(i + 9) * 0.3), c = i % 2 ? '#ffffff' : '#ffd9ec'; disc(c, x, y, 26); disc(c, x + 32, y - 13, 34); disc(c, x + 70, y - 2, 28); disc(c, x + 36, y + 9, 26); }
      layer(0.12, 260, (x, i) => { const r = 120 + rnd(i) * 80; disc(i % 2 ? K.far[0] : '#ffe3a8', x + 130, VH * 0.86, r); });
      layer(0.28, 210, (x, i) => { const h = VH * (0.2 + rnd(i + 5) * 0.24), y = VH - h, r = 34 + rnd(i) * 22, c = ['#ff6fae', '#6fcfe0', '#ffb347'][wrap(i, 3)]; box('#fff', x + 96, y, 10, h); disc(c, x + 101, y, r); const g = ctx(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const q = r * a / 12.5; g.lineTo(x + 101 + Math.cos(a + i) * q, y + Math.sin(a + i) * q); } g.stroke(); });
    },
    dream(t, K, VW, VH, cam) {
      const ex = VW * 0.72, ey = VH * 0.25, lid = calm() ? 1 : Math.min(1, Math.abs(Math.sin(t * 0.35)) * 6), g = ctx(); // the moon is watching
      glow('#c9b8ff', ex, ey, 190, 0.4); disc('#e9e2ff', ex, ey, 66); g.save(); g.beginPath(); g.ellipse(ex, ey, 46, 25 * lid, 0, 0, 7); g.clip(); box('#fff', ex - 60, ey - 40, 120, 80); disc('#7a3fd0', ex - 8, ey + 4, 21); disc('#0b0716', ex - 9, ey + 5, 10); g.restore();
      for (let i = 0; i < 50; i++) disc('#ffffff88', wrap(rnd(i) * VW * 1.3 - cam.x * 0.03, VW), rnd(i + 90) * VH * 0.6, 0.8 + rnd(i + 2));
      layer(0.13, 190, (x, i) => { const h = VH * (0.25 + rnd(i) * 0.3), y = VH * 0.9; line(K.far[0], 17, [x + 60, VH], [x + 52, y - h * 0.5], [x + 78, y - h]); line(K.far[0], 9, [x + 54, y - h * 0.5], [x + 6, y - h * 0.8], [x - 8, y - h * 1.05]); line(K.far[0], 8, [x + 68, y - h * 0.7], [x + 118, y - h * 0.95], [x + 112, y - h * 1.15]); });
      layer(0.3, 120, (x, i) => { if (rnd(i + 11) < 0.35) return; const h = 60 + rnd(i) * 60, y = VH - h * 0.9 - VH * 0.05; box(K.far[1], x, y, 54, VH, 26); });
      for (let i = 0; i < 5; i++) { g.globalAlpha = 0.09; box('#b9a8ff', wrap(i * VW / 3 + (calm() ? 0 : t * (12 + i * 5)) - cam.x * 0.2, VW + 700) - 700, VH * (0.62 + i * 0.07), 700, 46, 23); } g.globalAlpha = 1;
    },
  };

  const span = (s, step, fn) => { const { cam, VW } = view(); for (let i = Math.max(0, Math.floor((cam.x - s.x - 80) / step)); i * step < s.w && s.x + i * step < cam.x + VW + 80; i++) fn(s.x + i * step, i); };
  const grounds = {
    hell(s, t, K) {
      const { x, y, w, h } = s; box(K.wall, x, y, w, h); box(K.shade, x + w - 30, y, 30, h);
      span(s, 150, (q, i) => { if (q + 120 > x + w) return; const b = calm() ? 0.8 : 0.65 + Math.sin(t * 2 + i) * 0.25, g = ctx(); g.globalAlpha = b; const o = 60 + rnd(i + x) * 90; line('#ff7a18', 5, [q + 30, y + o], [q + 58, y + o + 36], [q + 44, y + o + 78], [q + 84, y + o + 130], [q + 70, y + o + 190]); line('#ffb347', 3, [q + 58, y + o + 36], [q + 96, y + o + 52]); g.globalAlpha = 1; });
      box(K.cap, x - 6, y, w + 12, 22, 5); box(K.lip, x - 6, y, w + 12, 5, 3); span(s, 74, (q, i) => { if (q + 40 < x + w) poly(K.cap, [[q + 8, y + 20], [q + 44, y + 20], [q + 24, y + 34 + rnd(i) * 26]]); });
    },
    space(s, t, K) {
      const { x, y, w, h } = s; span(s, 260, (q, i) => { if (q + 190 > x + w) return; poly('#56607f', [[q + 90, y + h - 4], [q + 170, y + h - 4], [q + 154, y + h + 26], [q + 106, y + h + 26]]); glow('#59c8ff', q + 130, y + h + 34, 46 + (calm() ? 0 : Math.sin(t * 20 + i) * 5), 0.9); });
      box(K.wall, x, y, w, h, 16); box(K.shade, x + 6, y + h - 22, w - 12, 18, 9);
      span(s, 130, (q, i) => { if (q + 110 > x + w) return; box(K.shade, q + 124, y + 14, 3, h - 38); if (i % 2) { box('#1b2140', q + 26, y + 28, 72, 26, 13); box(rnd(i + x) > 0.4 ? '#8ff0ff' : '#ffd98a', q + 31, y + 32, 62, 18, 9); } });
      box(K.cap, x, y, w, 14, 7); box(K.lip, x + 4, y, w - 8, 4, 2);
    },
    sea(s, t, K) {
      const { x, y, w, h } = s, g = ctx(); box(K.wall, x, y, w, h); box(K.shade, x + w - 30, y, 30, h);
      span(s, 120, (q, i) => { if (q + 100 > x + w) return; disc(K.shade, q + 40 + rnd(i) * 40, y + 80 + rnd(i + 4) * 120, 16 + rnd(i + 2) * 20); disc('#2a6a80', q + 30 + rnd(i + 7) * 50, y + 230 + rnd(i + 5) * 90, 14 + rnd(i) * 12); });
      box(K.cap, x - 8, y, w + 16, 26, 10); box(K.lip, x - 8, y, w + 16, 6, 3); span(s, 46, (q) => { if (q + 40 < x + w) disc(K.cap, q + 24, y + 22, 15); });
      span(s, 210, (q, i) => { if (q + 120 > x + w) return; const c = ['#ff7a6b', '#ffb347', '#d777d0'][i % 3], a = q + 60 + rnd(i + x) * 60; g.globalAlpha = 0.85; for (const [dx, dy] of [[-15, -26], [0, -40], [15, -24]]) { line(c, 7, [a, y + 2], [a + dx * 0.5, y + dy * 0.5], [a + dx, y + dy]); disc(c, a + dx, y + dy, 5); } g.globalAlpha = 1; });
    },
    candy(s, t, K) {
      const { x, y, w, h } = s; box(K.wall, x, y, w, h); for (let r = 0; r < 5; r++) { box('#ffe9c9', x, y + 96 + r * 128, w, 22); box('#ff9cc8', x, y + 118 + r * 128, w, 9); } box('#00000022', x + w - 28, y, 28, h);
      const c = s.slow ? ['#c8791d', '#f3b65a'] : [K.cap, K.lip]; box(c[0], x - 8, y, w + 16, 26, 11);
      span(s, 42, (q, i) => { if (q + 38 < x + w) box(c[0], q + 4, y + 8, 30, 26 + rnd(i + x) * 40, 15); }); box(c[1], x - 4, y, w + 8, 6, 3);
      if (s.slow) span(s, 90, (q, i) => { const b = calm() ? 0.5 : (t * 0.7 + rnd(i)) % 1; if (q + 60 < x + w) disc('#f3b65a', q + 40, y + 12 - b * 5, 4 + b * 6); }); else span(s, 34, (q, i) => { if (q + 26 < x + w) { const g = ctx(); g.save(); g.translate(q + 14, y + 16 + rnd(i) * 8); g.rotate(rnd(i + 6) * 3); box(['#fff', '#ffe27a', '#7fd6c2', '#8a5ad8'][i % 4], -6, -2, 12, 4, 2); g.restore(); } });
    },
    dream(s, t, K) {
      const { x, y, w, h } = s; box(K.wall, x, y, w, h - 30, 12); span(s, 90, (q, i) => { if (q + 80 < x + w) poly(K.wall, [[q + 6, y + h - 36], [q + 84, y + h - 36], [q + 40 + rnd(i) * 20, y + h + 20 + rnd(i + x) * 70]]); });
      span(s, 64, (q, i) => { if (q + 64 <= x + w) for (let r = 0; r < 2; r++) if ((i + r) % 2) box(K.shade, q, y + 22 + r * 34, 64, 34); });
      box(K.cap, x - 4, y, w + 8, 16, 5); box(K.lip, x - 4, y, w + 8, 4, 2);
    },
  };
  const extra = Stages.make({ LOOKS, skies, grounds, poly, layer, span, seen, wrap, ctx, box, line, rnd, calm, view }); // the bonus worlds
  function plat(s, t, K) { // thin platforms, also the ones on wheels
    const { x, y, w, h } = s;
    if (s.look === 'space') { poly(K.plat[0], [[x, y + 4], [x + w, y + 4], [x + w * 0.88, y + 40], [x + w * 0.6, y + 58], [x + w * 0.3, y + 50], [x + w * 0.08, y + 32]]); for (let i = 0; i < 4; i++) disc('#5b5570', x + w * (0.2 + i * 0.19), y + 22 + rnd(i + w) * 14, 7); box(K.plat[1], x, y, w, 9, 4); return; }
    if (s.look === 'candy') { box(K.plat[0], x, y, w, h + 6, 14); box('#fff', x + 5, y + h - 6, w - 10, 7, 3); box(K.plat[1], x + 4, y, w - 8, 7, 4); for (let i = 0; i < w / 44 - 1; i++) disc('#b8763a', x + 30 + i * 44, y + 15, 3); return; }
    if (s.look === 'sea') { for (let i = 0; i < w / 44; i++) disc(K.plat[0], x + 22 + i * 44, y + 20, 20); box(K.plat[0], x, y, w, 24, 10); box(K.plat[1], x, y, w, 7, 4); return; }
    box(K.plat[0], x, y, w, h, 7); box(K.plat[1], x, y, w, 5, 3); for (let i = 0; i < w / 60 - 1; i++) poly(K.plat[0], [[x + 18 + i * 60, y + h - 2], [x + 58 + i * 60, y + h - 2], [x + 38 + i * 60, y + h + 14]]);
  }
  function solid(s, t, look) { // returns true when it has drawn this one
    const K = LOOKS[look], g = ctx(), { x, y, w, h } = s; s.look = look;
    if (s.kind === 'roof') { grounds[look](s, t, K); return true; }
    if (s.kind === 'plat' || s.kind === 'wheel') { plat(s, t, K); return true; }
    if (s.kind === 'sink') {
      const c = look === 'candy' ? ['#d98a45', '#ffdca3', '#a9632b'] : ['#3b2024', '#ff9b3d', '#ff7a18']; if (look === 'hell') glow('#ff7a18', x + w / 2, y + h, w * 0.6, 0.45);
      poly(c[0], [[x, y], [x + w, y], [x + w - 26, y + h - 6], [x + w * 0.6, y + h + 12], [x + 30, y + h - 4]]); line(c[2], 3, [x + w * 0.2, y + 14], [x + w * 0.3, y + 32], [x + w * 0.26, y + 48]); line(c[2], 3, [x + w * 0.7, y + 12], [x + w * 0.62, y + 34], [x + w * 0.68, y + 50]); box(c[1], x, y, w, 6, 3); return true;
    }
    if (s.kind === 'blink') {
      const on = s.left > 0, k = on ? (s.soon && !calm() ? 0.45 + 0.4 * Math.sin(t * 28) ** 2 : s.soon ? 0.5 : 1) : 0.16; g.globalAlpha = k; if (on) glow('#8ff0dc', x + w / 2, s.y0 + 12, w * 0.55, k * 0.3); g.globalAlpha = k;
      box('#2f8f86', x, s.y0, w, h, 8); box('#b8fff0', x, s.y0, w, 6, 3); for (let i = 0; i < w / 50; i++) box('#8ff0dc', x + 12 + i * 50, s.y0 + 13, 26, 5, 2); g.globalAlpha = 1;
      if (!on) { g.setLineDash([10, 9]); g.strokeStyle = '#8ff0dc88'; g.lineWidth = 2; g.strokeRect(x, s.y0, w, h); g.setLineDash([]); } return true;
    }
    if (s.kind === 'crate') { const c = K.crate; box(c[0], x, y, w, h, 5); box(c[1], x, y, w, 7, 4); if (look === 'candy') { box('#ff6fae', x + w / 2 - 9, y, 18, h); disc('#ff6fae', x + w / 2 - 11, y - 4, 9); disc('#ff6fae', x + w / 2 + 11, y - 4, 9); } else for (let i = 1; i < w / 44; i++) box(c[2], x + i * 44, y + 7, 3, h - 7); return true; }
    if (s.kind === 'pad' && look === 'sea') { // a row of jellyfish
      const n = Math.round(w / 65), u = w / n; for (let i = 0; i < n; i++) { const c = i % 2 ? '#ff9ce0' : '#c79bff', m = x + u * (i + 0.5), b = calm() ? 0 : Math.sin(t * 4 + i) * 2; g.fillStyle = c; g.beginPath(); g.ellipse(m, y + 13 + b, u * 0.52, 14, 0, Math.PI, 0); g.fill(); for (const d of [-14, 0, 14]) line(c, 4, [m + d, y + 12], [m + d + b * 2, y + 22]); disc('#fff', m - 9, y + 6 + b, 3); } return true;
    }
    if (s.kind === 'pad' && look === 'candy') { const b = calm() ? 0 : Math.sin(t * 6) * 1.5; g.globalAlpha = 0.9; box('#59d08a', x, y + b, w, h - b, 11); g.globalAlpha = 1; box('#c9ffdf', x + 9, y + 3 + b, w - 18, 4, 2); for (let i = 0; i < w / 50; i++) disc('#ffffff66', x + 22 + i * 50, y + 12, 3); return true; }
    if (s.kind === 'lift' || s.kind === 'hoist') { plat(s, t, K); for (const q of [x + 40, x + w - 40]) { disc('#36213f', q, y + h + 6, 13); disc('#ffd21f', q, y + h + 6, 6); } return true; }
    return false;
  }

  function behind(game, t) { // drawn before the ground
    const g = ctx(), hubs = new Map();
    for (const s of game.solids) if (s.kind === 'wheel' && seen(s.cx, s.r + s.w)) { const k = s.cx + ',' + s.cy; if (!hubs.has(k)) hubs.set(k, []); hubs.get(k).push(s); }
    const c = { candy: ['#ff6fae', '#fff'], sea: ['#d9775f', '#ffb09a'], hell: ['#5a3437', '#ff9b3d'], space: ['#8d99b8', '#8ff0ff'], dream: ['#3f4a86', '#8ff0dc'] }[game.world] || ['#36213f', '#ffd21f'];
    for (const list of hubs.values()) { const { cx, cy, r } = list[0]; g.strokeStyle = c[0]; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); for (const s of list) line(c[0], 9, [cx, cy], [s.x + s.w / 2, s.y + 8]); disc(c[0], cx, cy, 26); disc(c[1], cx, cy, 13); }
    for (const q of game.portals) for (const [x, y, a, b] of [[q.x, q.y, '#8a5bff', '#e0c9ff'], [q.tx, q.ty, '#ff9b3d', '#ffe3a8']]) {
      if (!seen(x, 210)) continue;
      glow(a, x, y - 150, 210, 0.55); for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? a : b; g.lineWidth = 9 - i; g.beginPath(); g.ellipse(x, y - 150, 62 - i * 10, 148 - i * 23, 0, (calm() ? 0 : t * (2 + i)) + i, (calm() ? 0 : t * (2 + i)) + i + 4.6); g.stroke(); }
    }
    for (const z of game.winds) if (z.up && seen(z.x + z.w / 2, z.w)) { // rising bubbles
      const k = g.createLinearGradient(0, z.y - z.h, 0, z.y); k.addColorStop(0, '#d8fbff00'); k.addColorStop(1, '#d8fbff55'); g.fillStyle = k; g.fillRect(z.x, z.y - z.h, z.w, z.h);
      for (let i = 0; i < 34; i++) { const v = wrap((calm() ? 0 : t * (190 + rnd(i) * 120)) + rnd(i + 40) * z.h, z.h); g.globalAlpha = Math.min(1, (z.h - v) / 90); g.strokeStyle = '#eaffff'; g.lineWidth = 2; g.beginPath(); g.arc(z.x + 12 + rnd(i + 4) * (z.w - 24) + Math.sin(t * 3 + i) * 6, z.y - v, 4 + rnd(i + 9) * 10, 0, 7); g.stroke(); } g.globalAlpha = 1;
    }
  }
  function zones(game, t) {
    const g = ctx();
    for (const z of game.zones) {
      if (!seen(z.x, 260)) continue;
      const on = game.hot(z), left = z.period - (game.t + z.ph) % z.period, soon = !on && left < 0.8;
      if (z.type === 'fire') {
        box('#190a0f', z.x - 8, z.y - 5, z.w + 16, 14, 5); box(on || soon ? '#ffd35a' : '#8a2a12', z.x, z.y - 3, z.w, 7, 3);
        if (soon) for (let i = 0; i < 5; i++) disc('#ff9b3d', z.x + 8 + rnd(i) * (z.w - 16), z.y - 10 - (calm() ? 6 : wrap(t * 120 + i * 17, 46)), 4);
        if (on) { glow('#ff7a18', z.x + z.w / 2, z.y - z.h * 0.45, z.h * 0.75, 0.6); for (const [c, k, hh] of [['#e8401c', 1, 1], ['#ff8a1f', 0.7, 0.86], ['#ffe07a', 0.38, 0.66]]) { const m = z.x + z.w / 2, a = z.w * 0.62 * k, pts = [[m - a, z.y]]; for (let i = 1; i < 8; i++) pts.push([m - a * (1 - i / 9) + (calm() ? 0 : Math.sin(t * 17 + i * 1.7) * 9 * k), z.y - z.h * hh * i / 8]); pts.push([m, z.y - z.h * hh]); for (let i = 7; i > 0; i--) pts.push([m + a * (1 - i / 9) + (calm() ? 0 : Math.sin(t * 15 + i * 2.1) * 9 * k), z.y - z.h * hh * i / 8]); pts.push([m + a, z.y]); poly(c, pts); } }
      } else {
        const m = z.x + z.w / 2, top = z.y - z.h; box('#36405f', m - 26, z.y - 12, 52, 14, 5); box('#36405f', m - 26, top - 16, 52, 20, 6); disc(on || soon ? '#ff4a5e' : '#59c8ff', m, z.y - 7, 5); disc(on || soon ? '#ff4a5e' : '#59c8ff', m, top - 6, 6);
        if (soon && (calm() || Math.sin(t * 40) > 0)) line('#ff4a5e88', 2, [m, top], [m, z.y - 12]);
        if (on) { g.globalAlpha = 0.28; box('#ff4a5e', z.x - 9, top, z.w + 18, z.h - 10); g.globalAlpha = 0.75; box('#ff4a5e', z.x + 5, top, z.w - 10, z.h - 10); g.globalAlpha = 1; box('#fff', m - 4 - (calm() ? 0 : Math.sin(t * 50) * 1.5), top, 8, z.h - 10); }
      }
    }
    game.tapes.forEach((q, i) => { if (game.got >> i & 1 || !seen(q.x, 70)) return; const y = q.y + (calm() ? 0 : Math.sin(t * 3 + i) * 6); glow('#ffe27a', q.x, y, 62, 0.7); disc('#fff', q.x, y, 22); disc('#b9c2cc', q.x, y, 19); disc('#dfe5ea', q.x, y, 14); disc('#36213f', q.x, y, 8); box('#b9c2cc', q.x + 2, y + 12, 26, 7, 1); });
  }
  function balls(game, t) {
    const g = ctx(), hell = game.world === 'hell';
    for (const b of game.balls) if (b.type === 'spin' && b.end && !b.a && seen(b.px, 220)) { const x2 = b.px * 2 - b.x, y2 = b.py * 2 - b.y; line(hell ? '#5a3437' : '#4a4470', 9, [b.x, b.y], [x2, y2]); disc(hell ? '#5a3437' : '#7d74b0', b.px, b.py, 15); disc('#ffd21f', b.px, b.py, 7); }
    for (const b of game.balls) {
      const { x, y, r } = b; if (!seen(x, 160)) continue;
      if (b.type === 'spin') { if (hell) { glow('#ff7a18', x, y, r * 2.4, 0.8); disc('#ff7a18', x, y, r); disc('#ffe07a', x, y, r * 0.55); } else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 2; poly('#cfc9ee', [[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a + 0.4) * r * 0.8, y + Math.sin(a + 0.4) * r * 0.8], [x + Math.cos(a - 0.4) * r * 0.8, y + Math.sin(a - 0.4) * r * 0.8]]); } disc('#7d74b0', x, y, r * 0.9); disc('#27233f', x, y, r * 0.35); } }
      if (b.type === 'fall') {
        const k = (game.t + b.ph) % b.period / b.period; g.globalAlpha = 0.25 + k * 0.5; g.fillStyle = hell ? '#ffd35a' : '#ff4a5e'; g.beginPath(); g.ellipse(b.px, b.py - 2, 16 + k * 28, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; // where it will land
        const c = hell ? ['#ff7a18', '#ffd35a', '#3b2024'] : ['#59c8ff', '#d8fbff', '#77708c']; poly(c[0], [[x - r * 0.9, y - 6], [x + 34, y - 128], [x + r, y + 2]]); poly(c[1], [[x - r * 0.5, y - 6], [x + 20, y - 80], [x + r * 0.6, y]]); disc(c[2], x, y, r); disc('#00000044', x - 8, y + 6, 8); disc('#00000044', x + 10, y - 7, 6);
      }
      if (b.type === 'roll') { const c = ['#ff5a8a', '#59c8ff', '#ffb347', '#8a5ad8'][Math.floor((game.t + b.ph) / b.period) % 4]; disc(c, x, y, r); g.save(); g.translate(x, y); g.rotate(x / r); disc('#ffffff99', -8, -9, 7); disc('#00000022', 8, 9, 6); g.restore(); }
      if (b.type === 'mine') { line('#0c2c3f', 4, [x, y], [b.px, b.floor]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line('#36405f', 8, [x, y], [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3]); } disc('#36405f', x, y, r); disc('#5b6890', x - 8, y - 9, 11); disc(Math.sin(t * 6) > 0 || calm() ? '#ff4a5e' : '#7a1f2c', x, y, 7); }
      if (b.type === 'ghost') { const w = calm() ? 0 : Math.sin(t * 6), d = Math.cos(game.t * b.speed) > 0 ? 1 : -1; g.globalAlpha = 0.85; glow('#d8e6ff', x, y, r * 2.2, 0.5); g.globalAlpha = 0.88; g.fillStyle = '#f2f5ff'; g.beginPath(); g.arc(x, y - 4, r, Math.PI, 0); g.lineTo(x + r, y + 30); for (let i = 1; i <= 6; i++) g.lineTo(x + r - i * r / 3, y + (i % 2 ? 40 : 28) + w * 3); g.fill(); g.globalAlpha = 1; for (const o of [-9, 11]) { g.fillStyle = '#13162d'; g.beginPath(); g.ellipse(x + o + d * 4, y - 6, 5, 8, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x + 1 + d * 4, y + 11, 6, 8, 0, 0, 7); g.fill(); }
    }
  }
  function front(game, t) { // drawn over everything in the world
    const { cam, VW, VH } = view(), g = ctx(), K = LOOKS[game.world];
    if (K?.liquid) { const top = game.pit - 105, wave = (off, c, amp, dy) => { g.fillStyle = c; g.beginPath(); g.moveTo(cam.x - 20, cam.y + VH + 40); for (let x = Math.floor(cam.x / 30) * 30 - 30; x < cam.x + VW + 60; x += 30) g.lineTo(x, top + dy + Math.sin(x / 90 + (calm() ? 0 : t * 1.4) + off) * amp); g.lineTo(cam.x + VW + 60, cam.y + VH + 40); g.fill(); }; if (cam.y + VH > top - 20) { wave(0, K.liquid[1], 8, 0); wave(0.3, K.liquid[0], 8, 9); wave(2, K.liquid[2], 10, 74); } }
    if (game.chaseSpeed) { // the thing coming from behind
      const x = game.chase, C = { hell: ['#ff7a18', '#ffd35a', '#b5200c'], space: ['#1a0b33', '#b04ad8', '#000000'], sea: ['#0a0f1f', '#3d2a5c', '#05070f'], dream: ['#0b0716', '#ff4a5e', '#000000'] }[game.world];
      if (x > cam.x - 200) { const edge = (o, a) => { const p = [[cam.x - 60, cam.y - 40]]; for (let y = cam.y - 40; y < cam.y + VH + 60; y += 36) p.push([x + o + Math.sin(y / 60 + (calm() ? 0 : t * 3) + o) * a, y]); p.push([cam.x - 60, cam.y + VH + 60]); return p; };
        g.globalAlpha = 0.6; poly(C[1], edge(26, 20)); g.globalAlpha = 1; poly(C[0], edge(6, 17)); poly(C[2], edge(-54, 15));
        for (let i = 0; i < 6; i++) { const y = cam.y + VH * (0.12 + i * 0.15), ex = x - 34 - rnd(i) * 40 + Math.sin(t * 2 + i) * 5; if (game.world === 'dream' || game.world === 'sea') { disc('#fff', ex, y, 11); disc('#ff4a5e', ex + 4, y, 5); } } }
    }
  }
  function overlay(game, t, sx, sy) { // drawn on the screen itself; sx, sy is where the cargo is
    const { VW, VH } = view(), g = ctx();
    if (game.dark) { const r = 330 + (calm() ? 0 : Math.sin(t * 9) * 5), k = g.createRadialGradient(sx + 40, sy + 30, r * 0.35, sx + 40, sy + 30, r); k.addColorStop(0, '#05060f00'); k.addColorStop(1, '#05060ff2'); g.fillStyle = k; g.fillRect(0, 0, VW, VH); }
    if (game.world === 'sea') { g.fillStyle = '#0b6f931f'; g.fillRect(0, 0, VW, VH); }
  }
  return { LOOKS, machine: extra.solid, machines: extra.machines, label: extra.label, sky: (look, t) => { const { cam, VW, VH } = view(), K = LOOKS[look], g = ctx(), k = g.createLinearGradient(0, 0, 0, VH); k.addColorStop(0, K.sky[0]); k.addColorStop(1, K.sky[1]); g.fillStyle = k; g.fillRect(0, 0, VW, VH); skies[look](t, K, VW, VH, cam); }, solid, behind, zones, balls, front, overlay };
});
