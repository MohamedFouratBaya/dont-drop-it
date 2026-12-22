// What the movers wear, and how each kind of cargo looks.
// A look is a small object of numbers, one per part, so it can be saved and sent to friends.
const Looks = ((make) => ({ make }))(({ ctx, box, disc, line, rnd, calm }) => {
  const COLORS = [['Red', '#e8402c', '#b32718'], ['Blue', '#2d5fe0', '#1e43a8'], ['Yellow', '#ffd21f', '#d9a400'], ['Pink', '#f58ac0', '#cc5c97'], ['Green', '#3fae4f', '#2a7f39'], ['Orange', '#ff8a1f', '#c9630a'], ['Purple', '#8a4fd8', '#6433a8'], ['Teal', '#1fb5a5', '#12867a'], ['White', '#f4f2ee', '#c4c0ba'], ['Black', '#3a3a46', '#24242e'], ['Lime', '#a6d62b', '#7ba312'], ['Brown', '#9a6238', '#6f4322']];
  const SKINS = ['#f2b48c', '#ffd9b8', '#d9935f', '#a8683f', '#7a4629', '#53301f', '#8fd16a', '#8fc7f0'];
  const HATS = ['Cap', 'None', 'Beanie', 'Hard hat', 'Top hat', 'Crown', 'Cowboy hat', 'Chef hat', 'Wizard hat', 'Viking helmet', 'Propeller cap', 'Headphones', 'Halo', 'Devil horns', 'Party hat', 'Space helmet', 'Cat ears', 'Mohawk', 'Traffic cone', 'Duck', 'Pumpkin', 'Unicorn horn', 'TV head', 'Hair on fire'];
  const FACES = ['Nothing', 'Glasses', 'Sunglasses', 'Moustache', 'Beard', 'Eye patch', 'Clown nose', 'Bandit mask', 'Monocle', 'Blush', '3D glasses', 'Heart glasses', 'Robot visor'];
  const OUTFITS = ['Plain', 'Stripes', 'Overalls', 'Safety vest', 'Suit', 'Superhero', 'Skeleton', 'Dots', 'Hawaiian', 'Football 10', 'Pirate', 'Robot', 'Bee', 'Rainbow', 'Galaxy', 'Solid gold'];
  const BACKS = ['Nothing', 'Cape', 'Backpack', 'Jetpack', 'Angel wings', 'Bat wings', 'Balloon', 'Fox tail', 'Sword', 'Turtle shell', 'Wind-up key', 'Boombox', 'Butterfly wings', 'Rainbow cape'];
  // These have to be bought with coins.
  const PRICE = { 'Traffic cone': 40, Duck: 70, Pumpkin: 100, 'Unicorn horn': 150, 'TV head': 250, 'Hair on fire': 400, '3D glasses': 40, 'Heart glasses': 80, 'Robot visor': 160, Bee: 80, Rainbow: 150, Galaxy: 250, 'Solid gold': 500, 'Wind-up key': 60, Boombox: 120, 'Butterfly wings': 200, 'Rainbow cape': 300 };
  const PARTS = { hat: HATS, face: FACES, outfit: OUTFITS, back: BACKS }, SIZE = { color: COLORS.length, skin: SKINS.length, hat: HATS.length, face: FACES.length, outfit: OUTFITS.length, back: BACKS.length }, KEYS = Object.keys(SIZE);
  const pack = (l) => KEYS.map((k) => l[k]);
  // Turns saved or received numbers into a safe look; anything odd becomes the default.
  const unpack = (a, color = 0) => Object.fromEntries(KEYS.map((k, i) => { const v = Array.isArray(a) ? a[i] : undefined; return [k, Number.isInteger(v) && v >= 0 && v < SIZE[k] ? v : k === 'color' ? color : 0]; }));
  const random = (owned) => Object.fromEntries(KEYS.map((k) => { let v; do v = Math.random() * SIZE[k] | 0; while (PARTS[k] && !owned(PARTS[k][v])); return [k, v]; }));
  const RAIN = ['#e8402c', '#ff8a1f', '#ffd21f', '#3fae4f', '#2d9fe0', '#8a4fd8'];
  const poly = (c, ...pts) => { const g = ctx(); g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const oval = (c, x, y, a, b, from = 0, to = 7) => { const g = ctx(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, from, to); g.fill(); };
  const INK = '#36213f';

  // All of these are drawn facing right around the mover's feet at 0,0. The body is a 28x25 box from y -36, the head a circle at y -41.
  function back(l, t, move) {
    const c = COLORS[l.color], fl = calm ? 0 : Math.sin(t * 9) * (2 + move * 4), g = ctx();
    if (l.back === 1) poly(l.color === 0 ? '#2d5fe0' : '#d8203a', [-6, -36], [6, -36], [-12 - move * 8, -8 + fl * 0.5], [-24 - move * 14, -10 + fl], [-18 - move * 8, -24]);
    if (l.back === 2) { box('#8a5a34', -26, -37, 15, 26, 6); box('#b88150', -26, -26, 12, 13, 4); box('#ffd21f', -22, -22, 4, 4, 1); }
    if (l.back === 3) { for (const x of [-26, -18]) { box('#b9c2cc', x, -38, 9, 24, 4); box('#e8402c', x, -38, 9, 6, 3); if (move > 0.3 || !calm) poly('#ff9b3d', [x, -14], [x + 9, -14], [x + 4.5, -6 + (calm ? 0 : Math.sin(t * 40 + x) * 4) + move * 8]); } }
    if (l.back === 4) for (const k of [0, 1]) for (let i = 0; i < 3; i++) { g.save(); g.translate(-9, -31); g.rotate(-0.5 + i * 0.42 + fl * 0.05 + k * 0.15); oval(k ? '#dfe5ea' : '#fff', -15, 0, 15 - i * 2, 5.5); g.restore(); }
    if (l.back === 5) { const f = fl * 0.6; poly('#3b2a5c', [-8, -34], [-36, -48 + f], [-32, -34 + f], [-38, -24 + f], [-27, -25 + f], [-26, -14 + f], [-16, -20], [-8, -18]); line('#6b4f9e', 2, [-9, -32], [-34, -46 + f]); line('#6b4f9e', 2, [-9, -28], [-36, -25 + f]); }
    if (l.back === 6) { const x = -22 - move * 12, y = -82 + fl * 0.5; line('#ffffffcc', 1.6, [-10, -30], [x * 0.8, -52], [x, y + 13]); oval(c[1] === '#e8402c' ? '#59c8ff' : '#e8402c', x, y, 12, 14.5); oval('#ffffff88', x - 4, y - 5, 3, 4); }
    if (l.back === 7) { g.save(); g.translate(-10, -14); g.rotate(fl * 0.06); oval('#ff8a1f', -14, -7, 16, 7.5); oval('#fff', -26, -9, 6, 5); g.restore(); }
    if (l.back === 8) { g.save(); g.translate(-8, -28); g.rotate(-0.75); box('#dfe5ea', -3, -2, 6, 36, 2); box('#ffd21f', -9, -6, 18, 5, 2); box('#8a5a34', -2.5, -17, 5, 12, 2); g.restore(); }
    if (l.back === 9) { oval('#2f7a4a', -14, -24, 11, 15); for (const [x, y] of [[-17, -30], [-19, -21], [-15, -14]]) disc('#59b06f', x, y, 3.4); }
    if (l.back === 10) { g.save(); g.translate(-15, -24); box('#b9c2cc', -9, -2.5, 11, 5, 2); g.translate(-14, 0); g.scale(1, calm ? 1 : Math.cos(t * 3)); g.strokeStyle = '#ffd21f'; g.lineWidth = 4.5; for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * 7, 6, 0, 7); g.stroke(); } g.restore(); }
    if (l.back === 11) { const k = calm ? 0 : Math.abs(Math.sin(t * 8)) * 1.5; box('#3a3a46', -36, -38, 26, 20, 4); box('#8d99a8', -32, -43, 18, 3, 1); for (const x of [-30, -17]) { disc('#b9c2cc', x, -27, 5 + k * 0.5); disc('#e8402c', x, -27, 2.4 + k * 0.4); } }
    if (l.back === 12) { const f = calm ? 1 : 0.75 + Math.sin(t * 7) * 0.25; g.save(); g.translate(-8, -28); g.scale(f, 1); for (const [q, x, y, a, b] of [['#ff6fae', -17, -12, 15, 11], ['#8a4fd8', -14, 9, 12, 9], ['#ffd21f', -18, -12, 8, 5], ['#59c8ff', -15, 9, 6, 4]]) oval(q, x, y, a, b); g.restore(); }
    if (l.back === 13) RAIN.forEach((q, i) => { const a = i / 6, b = (i + 1) / 6, x0 = -6 + a * 12, x1 = -6 + b * 12, e0 = -26 - move * 14 + a * 24, e1 = -26 - move * 14 + b * 24; poly(q, [x0, -36], [x1 + 0.5, -36], [e1 + 0.5, -8 + fl * (1 - b)], [e0, -8 + fl * (1 - a)]); });
  }
  function body(l) {
    const [, c, d] = COLORS[l.color], g = ctx(), o = l.outfit; g.save(); g.beginPath(); g.roundRect(-14, -36, 28, 25, 8); g.clip();
    box(c, -14, -36, 28, 25);
    if (o === 1) for (const y of [-31, -23, -15]) box('#fff', -14, y, 28, 4);
    if (o === 2) { box('#3c63a8', -14, -24, 28, 14); box('#3c63a8', -8, -31, 16, 9); box('#3c63a8', -10, -36, 4, 8); box('#3c63a8', 6, -36, 4, 8); disc('#ffd21f', -8, -29, 1.8); disc('#ffd21f', 8, -29, 1.8); box('#2c4c86', -4, -22, 9, 7, 2); }
    if (o === 3) { box('#ff8a1f', -14, -36, 28, 25); box('#e6ff4a', -14, -26, 28, 5); box('#e6ff4a', -8, -36, 4, 25); box('#e6ff4a', 5, -36, 4, 25); }
    if (o === 4) { box('#2b2b38', -14, -36, 28, 25); poly('#fff', [-6, -36], [10, -36], [2, -20]); poly(c === '#3a3a46' ? '#e8402c' : c, [0, -34], [4, -34], [5, -24], [2, -20], [-1, -24]); }
    if (o === 5) { poly('#ffd21f', [-7, -32], [9, -32], [9, -26], [1, -17], [-7, -26]); g.fillStyle = d; g.font = '10px "Bowlby One",Impact'; g.textAlign = 'center'; g.fillText('D', 1, -22); box('#ffd21f', -14, -15, 28, 3); }
    if (o === 6) { box('#1d1d26', -14, -36, 28, 25); box('#fff', 1, -34, 3, 21, 1); for (const y of [-32, -27, -22]) box('#fff', -7, y, 19, 2.6, 1); }
    if (o === 7) for (const [x, y] of [[-9, -31], [0, -28], [9, -32], [-6, -21], [4, -18], [11, -22], [-11, -14]]) disc('#ffffffdd', x, y, 2.7);
    if (o === 8) for (const [x, y, q] of [[-8, -30, '#ffe27a'], [5, -31, '#fff'], [-3, -20, '#fff'], [9, -21, '#ffe27a'], [-11, -16, '#8ff0a8']]) { for (let i = 0; i < 5; i++) disc(q, x + Math.cos(i * 1.26) * 2.8, y + Math.sin(i * 1.26) * 2.8, 1.9); disc('#e8402c', x, y, 1.3); }
    if (o === 9) { box('#fff', -14, -36, 28, 4); box('#fff', 9, -36, 5, 25); g.fillStyle = '#fff'; g.font = '14px "Bowlby One",Impact'; g.textAlign = 'center'; g.fillText('10', -1, -17); }
    if (o === 10) { for (const y of [-36, -28, -20, -12]) box('#fff', -14, y, 28, 4); box('#6f4322', -14, -36, 9, 25); box('#6f4322', 9, -36, 6, 25); box('#2b1a22', -14, -17, 28, 4); box('#ffd21f', -1, -18, 6, 6, 1); }
    if (o === 11) { box('#b9c2cc', -14, -36, 28, 25); box('#8d99a8', -14, -15, 28, 4); box(INK, -7, -32, 16, 10, 2); disc('#ff4a5e', -3, -27, 1.8); disc('#ffd21f', 1.5, -27, 1.8); disc('#59d08a', 6, -27, 1.8); }
    if (o === 12) { box('#ffd21f', -14, -36, 28, 25); for (const y of [-32, -24, -16]) box('#2b2230', -14, y, 28, 4); }
    if (o === 13) RAIN.forEach((q, i) => box(q, -14, -36 + i * 4.2, 28, 4.5));
    if (o === 14) { box('#1c1547', -14, -36, 28, 25); oval('#6a3fb8', 2, -24, 13, 5); oval('#d86fd0', 2, -24, 7, 2.5); for (let i = 0; i < 11; i++) disc('#fff', -12 + rnd(i) * 25, -35 + rnd(i + 20) * 23, 0.7 + rnd(i + 5)); }
    if (o === 15) { box('#ffc21f', -14, -36, 28, 25); poly('#fff3b0', [-12, -11], [-4, -36], [2, -36], [-6, -11]); box('#d99a12', -14, -17, 28, 3); disc('#fff', 7, -29, 2); }
    if (o < 3 || o === 5 || o === 7 || o === 8) { g.globalAlpha = 0.55; box(d, -14, -36, 7, 26); g.globalAlpha = 1; } g.restore();
  }
  function face(l) {
    const f = l.face, g = ctx();
    if (f === 1) { g.strokeStyle = INK; g.lineWidth = 1.7; for (const x of [0, 8.5]) { g.beginPath(); g.arc(x, -40, 4.6, 0, 7); g.stroke(); } line(INK, 1.7, [-12, -41], [-4.6, -40]); }
    if (f === 2) { box('#14141c', -5, -44, 9, 7, 3); box('#14141c', 5, -44, 9, 7, 3); line('#14141c', 2, [-12, -42], [6, -42]); line('#ffffff99', 1.3, [-2, -42], [0, -39]); line('#ffffff99', 1.3, [8, -42], [10, -39]); }
    if (f === 3) { oval('#4b2a18', 0.5, -33.6, 5, 2.4); oval('#4b2a18', 8, -33.6, 5, 2.4); }
    if (f === 4) { oval('#6b3d22', 3, -33, 10, 7, 0, Math.PI); box('#6b3d22', -7, -36, 20, 4, 2); box('#f7d9c4', 1, -34, 6, 2, 1); }
    if (f === 5) { line(INK, 1.8, [-11, -46], [12, -39]); disc(INK, 8.5, -40, 4.7); }
    if (f === 6) { disc('#ff2f3f', 6, -37, 4.2); disc('#ffffffaa', 4.8, -38.4, 1.2); }
    if (f === 7) { g.save(); g.beginPath(); g.arc(0, -41, 12, 0, 7); g.clip(); box(INK, -13, -45, 27, 9); g.restore(); for (const x of [0.5, 8]) { disc('#fff', x, -40, 3); disc(INK, x + 1, -40, 1.7); } }
    if (f === 8) { g.strokeStyle = '#ffd21f'; g.lineWidth = 1.7; g.beginPath(); g.arc(8, -40, 5, 0, 7); g.stroke(); line('#ffd21f', 1.2, [8, -35], [4, -26]); }
    if (f === 9) { disc('#ff7a9a99', -3.5, -36, 2.8); disc('#ff7a9a99', 10, -36, 2.6); }
  }
  function eyewear(f) {
    if (f === 10) { box('#fff', -6, -45, 21, 9, 2); box('#ff3b4e', -4, -43.500, 8, 6); box('#2fb8ff', 6, -43.500, 8, 6); line('#fff', 2, [-12, -42], [-5, -42]); }
    if (f === 11) { for (const x of [0, 9.5]) { disc('#ff3f7f', x - 2, -42, 3); disc('#ff3f7f', x + 2, -42, 3); poly('#ff3f7f', [x - 4.9, -41], [x + 4.9, -41], [x, -35]); } line('#ff3f7f', 1.8, [-12, -42], [-4, -42]); }
    if (f === 12) { box('#4a5568', -9, -46, 24, 10, 4); box('#ff3b4e', -6, -43, 20, 4, 2); disc('#fff', 7, -41, 1.8); }
  }
  function hat(l, t) {
    const [, c, d] = COLORS[l.color], h = l.hat, g = ctx(); eyewear(l.face);
    if (h === 18) { box('#d8590f', -16, -50, 32, 5, 2); poly('#ff7a1f', [-11, -50], [11, -50], [3, -78], [-3, -78]); poly('#fff', [-8, -58], [8, -58], [6, -65], [-6, -65]); }
    if (h === 19) { oval('#ffd21f', -2, -57, 13, 7.5); poly('#ffd21f', [-12, -58], [-20, -66], [-8, -63]); disc('#ffd21f', 7, -67, 7); poly('#ff8a1f', [12, -69], [21, -66], [12, -64]); disc(INK, 9, -69, 1.6); }
    if (h === 20) { oval('#ff8a1f', 0, -43, 16, 15); for (const x of [-9, 9]) oval('#e06f0c', x, -43, 4, 13); box('#3f7a2f', -2, -64, 5, 8, 2); poly('#36213f', [-3, -43], [4, -43], [0, -49]); poly('#36213f', [7, -43], [14, -43], [10, -49]); poly('#36213f', [-4, -38], [14, -38], [10, -33], [0, -33]); }
    if (h === 21) { poly('#fff', [-1, -51], [8, -50], [9, -75]); line('#ff9cc8', 2, [1, -56], [8, -58]); line('#ff9cc8', 2, [4, -63], [9, -65]); for (let i = 0; i < 4; i++) disc(RAIN[i + 2], -6 - i * 2.4, -51 + i * 5, 5); }
    if (h === 22) { box('#4a3a34', -17, -58, 34, 30, 5); box('#8ff0dc', -13, -54, 22, 22, 4); const b = !calm && t % 3 < 0.15 ? 1 : 4; box(INK, -7, -47, 3, b, 1); box(INK, 1, -47, 3, b, 1); line(INK, 2, [-7, -39], [-2, -36.500], [4, -39]); disc('#ffd21f', 13, -50, 2); disc('#e8402c', 13, -43, 2); line('#4a3a34', 2, [-3, -58], [-10, -70]); line('#4a3a34', 2, [2, -58], [9, -70]); }
    if (h === 23) for (const [q, k] of [['#ff4a1f', 1], ['#ff9b3d', 0.7], ['#ffe27a', 0.4]]) for (let i = -2; i < 3; i++) { const j = calm ? 0 : Math.sin(t * 13 + i * 2) * 4; poly(q, [i * 5 * k - 5, -48], [i * 5 * k + 5, -48], [i * 5 * k + j * k, -50 - (24 - Math.abs(i) * 5) * k - j]); }
    if (h === 0) { box(c, -13, -55, 26, 11, 6); box(d, 3, -48, 16, 5, 2); }
    if (h === 2) { oval(c, 0, -47, 13, 12, Math.PI, 0); box(d, -13.5, -50, 27, 6, 3); disc('#fff', 0, -60, 4.5); }
    if (h === 3) { oval('#ffd21f', 0, -47, 14, 12, Math.PI, 0); box('#d9a400', -3, -59, 6, 11, 2); box('#ffd21f', -16, -49, 34, 4, 2); }
    if (h === 4) { box('#24242e', -10, -72, 20, 24, 2); box(c, -10, -54, 20, 5); box('#24242e', -17, -50, 34, 4, 2); }
    if (h === 5) { poly('#ffc21f', [-12, -48], [-13, -62], [-6, -55], [0, -65], [6, -55], [13, -62], [12, -48]); disc('#e8402c', 0, -52, 2.2); disc('#59c8ff', -7, -51.5, 1.7); disc('#59c8ff', 7, -51.5, 1.7); }
    if (h === 6) { oval('#a8683f', 0, -49, 22, 4.5); box('#a8683f', -10, -62, 20, 13, 6); box('#5e371e', -10, -53, 20, 3); }
    if (h === 7) { box('#fff', -11, -56, 22, 9, 2); for (const [x, y, r] of [[-8, -61, 7], [0, -65, 8], [8, -61, 7]]) disc('#fff', x, y, r); box('#dcd8d0', -11, -50, 22, 3); }
    if (h === 8) { poly('#5b3fb8', [-13, -48], [-5, -80], [2, -72], [13, -48]); oval('#4a319a', 0, -48, 19, 4); for (const [x, y] of [[-4, -57], [4, -54], [-3, -68]]) disc('#ffd21f', x, y, 1.9); }
    if (h === 9) { oval('#9aa4b4', 0, -47, 13, 12, Math.PI, 0); box('#6f7888', -14, -50, 28, 4, 2); for (const s of [-1, 1]) poly('#fff3d6', [s * 11, -52], [s * 21, -55], [s * 22, -69], [s * 15, -59], [s * 9, -58]); }
    if (h === 10) { oval('#e8402c', 0, -47, 13, 11, Math.PI, 0); oval('#ffd21f', 0, -47, 5, 11, Math.PI, 0); box('#2d5fe0', 3, -49, 16, 4, 2); line(INK, 2, [0, -58], [0, -64]); const k = calm ? 13 : Math.cos(t * 16) * 15; line('#59d08a', 4, [-k, -65], [k, -65]); }
    if (h === 11) { g.strokeStyle = '#24242e'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, -42, 14, Math.PI, 0); g.stroke(); oval(c, -12, -40, 4.5, 7); oval(c, 13, -40, 3.5, 7); }
    if (h === 12) { g.strokeStyle = '#ffe27a'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, -62 + (calm ? 0 : Math.sin(t * 3)), 12, 4, 0, 0, 7); g.stroke(); }
    if (h === 13) for (const s of [-1, 1]) poly('#d8203a', [s * 3, -51], [s * 11, -48], [s * 14, -63]);
    if (h === 14) { poly('#ff6fae', [-10, -49], [10, -49], [0, -74]); line('#ffe27a', 3, [-6, -57], [6, -53]); disc('#ffe27a', 0, -74, 4); }
    if (h === 15) { disc('#d8fbff44', 0, -42, 18); g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, -42, 18, 0, 7); g.stroke(); line('#ffffffcc', 2.6, [7, -54], [12, -49]); box('#dfe5ea', -12, -28, 24, 5, 2); }
    if (h === 16) for (const s of [-1, 1]) { poly('#4a4038', [s * 2, -51], [s * 12, -47], [s * 11, -63]); poly('#ff9cc8', [s * 5, -52], [s * 10, -50], [s * 9.5, -58]); }
    if (h === 17) for (let i = 0; i < 6; i++) poly(i % 2 ? d : c, [-11 + i * 3.6, -49], [-3 + i * 3.6, -50], [-10 + i * 4, -67 + Math.abs(i - 3) * 2.5]);
  }

  const bolt = '#8d99a8';
  const cargo = { // centred on 0,0
    tank(w, h, health, t, tilt) {
      const g = ctx(), n = Math.floor((100 - health) / 100 * h * 0.45); g.save(); g.beginPath(); g.roundRect(-w / 2 + 5, -h / 2 + 8, w - 10, h - 18, 4); g.clip(); box('#d8f6ff66', -w / 2, -h / 2, w, h);
      const top = -h / 2 + 20 + n, s = Math.max(-0.6, Math.min(0.6, -tilt)) * w * 0.4, q = calm ? 0 : Math.sin(t * 5) * 3; poly('#2fa8dcdd', [-w / 2, top - s + q], [w / 2, top + s - q], [w / 2, h / 2], [-w / 2, h / 2]); box('#e2c583', -w / 2, h / 2 - 20, w, 12); line('#3fae4f', 5, [-w * 0.3, h / 2 - 18], [-w * 0.32, h / 2 - 34], [-w * 0.28, h / 2 - 48]); line('#3fae4f', 5, [w * 0.33, h / 2 - 18], [w * 0.31, h / 2 - 38]);
      for (let i = 0; i < 3; i++) { const u = (calm ? 0 : t * (0.5 + i * 0.13)) + i * 2.2, x = Math.sin(u) * w * 0.32, d = Math.cos(u) > 0 ? 1 : -1, y = h * (0.02 + i * 0.09) + n * 0.4, c = ['#ff8a1f', '#ffd21f', '#ff6fae'][i]; poly(c, [x - d * 8, y], [x - d * 19, y - 7], [x - d * 19, y + 7]); oval(c, x, y, 12, 7.5); disc('#fff', x + d * 6, y - 2, 2.6); disc(INK, x + d * 6.8, y - 2, 1.4); } g.restore();
      box('#4a5568', -w / 2, -h / 2, w, 11, 4); box('#4a5568', -w / 2, h / 2 - 11, w, 11, 4); box('#4a5568', -w / 2, -h / 2, 6, h, 3); box('#4a5568', w / 2 - 6, -h / 2, 6, h, 3); line('#ffffffaa', 4, [-w / 2 + 18, -h / 2 + 20], [-w / 2 + 18, h / 2 - 32]);
    },
    washer(w, h, health, t) {
      const g = ctx(), r = Math.min(w, h) * 0.31; box('#eef2f5', -w / 2, -h / 2, w, h, 8); box('#cfd7de', w / 2 - 12, -h / 2 + 4, 12, h - 8, 5); box('#d9e0e6', -w / 2, -h / 2, w, 22, 8); disc('#36213f', w / 2 - 28, -h / 2 + 11, 7); line('#fff', 2, [w / 2 - 28, -h / 2 + 11], [w / 2 - 25, -h / 2 + 6]); for (let i = 0; i < 3; i++) disc(['#59d08a', '#ffd21f', '#e8402c'][i], -w / 2 + 16 + i * 13, -h / 2 + 11, 4);
      disc(bolt, 0, 10, r + 7); disc('#23405e', 0, 10, r); g.save(); g.beginPath(); g.arc(0, 10, r, 0, 7); g.clip(); g.translate(0, 10); g.rotate(calm ? 0 : t * 7); for (let i = 0; i < 5; i++) { g.rotate(1.26); oval(['#ff6fae', '#ffd21f', '#59c8ff', '#fff', '#59d08a'][i], r * 0.55, 0, r * 0.4, r * 0.24); } g.restore(); g.globalAlpha = 0.4; oval('#fff', -r * 0.35, 10 - r * 0.4, r * 0.3, r * 0.16); g.globalAlpha = 1;
    },
    balloon(w, h, health, t) {
      const b = calm ? 0 : Math.sin(t * 2.4) * 2, k = 1 - (100 - health) / 420, g = ctx(); g.save(); g.scale(k, k); oval('#4fc46a', -w * 0.06, h * 0.08, w * 0.33, h * 0.33); poly('#4fc46a', [-w * 0.3, 0], [-w * 0.5, -h * 0.12 + b], [-w * 0.28, h * 0.26]); oval('#4fc46a', w * 0.27, -h * 0.2 + b, w * 0.17, h * 0.24); poly('#4fc46a', [w * 0.08, -h * 0.2], [w * 0.36, -h * 0.05], [w * 0.16, h * 0.24]); oval('#4fc46a', w * 0.38, -h * 0.13 + b, w * 0.11, h * 0.13);
      oval('#b8f0a8', -w * 0.03, h * 0.18, w * 0.22, h * 0.2); for (const x of [-0.24, -0.02, 0.12]) box('#3aa355', w * x, h * 0.3, w * 0.1, h * 0.19, 7); for (let i = 0; i < 5; i++) poly('#ff8a1f', [-w * 0.32 + i * w * 0.11, -h * 0.2 + Math.abs(i - 2) * 5], [-w * 0.26 + i * w * 0.11, -h * 0.43 + Math.abs(i - 2) * 8], [-w * 0.2 + i * w * 0.11, -h * 0.2 + Math.abs(i - 2) * 5]);
      disc('#fff', w * 0.3, -h * 0.24 + b, 7); disc(INK, w * 0.32, -h * 0.24 + b, 3.6); line(INK, 2.5, [w * 0.34, -h * 0.07 + b], [w * 0.42, -h * 0.05 + b], [w * 0.47, -h * 0.1 + b]); oval('#ffffff88', -w * 0.15, -h * 0.08, w * 0.08, h * 0.05); g.restore();
    },
    fireworks(w, h, health, t) {
      const n = Math.max(3, Math.round(w / 32)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n, c = ['#e8402c', '#2d9fe0', '#ffd21f', '#8a4fd8', '#3fae4f'][i % 5]; line('#8a5a34', 3, [x, 0], [x, h / 2 - 6]); box(c, x - 8, -h / 2 + 12, 16, 36, 3); box('#ffffffcc', x - 8, -h / 2 + 22, 16, 5); box('#ffffffcc', x - 8, -h / 2 + 34, 16, 5); poly('#fff', [x - 11, -h / 2 + 13], [x + 11, -h / 2 + 13], [x, -h / 2 - 4]); }
      box('#b5733d', -w / 2, 2, w, h / 2 - 2, 4); box('#d9935a', -w / 2, 2, w, 7, 3); box('#7d4a22', -w / 2, h / 2 - 7, w, 7, 3); const g = ctx(); g.fillStyle = '#ffd21f'; g.font = '19px "Bowlby One",Impact'; g.textAlign = 'center'; g.fillText('DO NOT SHAKE', 0, h / 2 - 12, w - 20); if (health < 60 && !calm) disc(Math.sin(t * 40) > 0 ? '#ffd35a' : '#ff7a18', w / 2 - 14, -4, 5);
    },
    statue(w, h) {
      const g = '#ffc93a', d = '#d99a12', hi = '#fff0a8'; box('#e9e4dc', -w / 2, h / 2 - 28, w, 28, 3); box('#c7c0b4', -w / 2, h / 2 - 8, w, 8, 2); box(d, -34, h / 2 - 22, 68, 15, 2); const q = ctx(); q.fillStyle = '#fff'; q.font = '12px "Bowlby One",Impact'; q.textAlign = 'center'; q.fillText('MY BOSS', 0, h / 2 - 10);
      poly(g, [-40, h / 2 - 28], [-30, h * 0.02], [30, h * 0.02], [40, h / 2 - 28]); poly(d, [16, h * 0.02], [30, h * 0.02], [40, h / 2 - 28], [22, h / 2 - 28]); line(g, 13, [-26, h * 0.06], [-46, -h * 0.12], [-52, -h * 0.34]); line(g, 13, [26, h * 0.06], [40, h * 0.18], [22, h * 0.26]); disc(g, -53, -h * 0.38, 9); disc(g, 0, -h * 0.17, 23); disc(d, 7, -h * 0.13, 15); disc(g, 1, -h * 0.17, 19); box(d, -14, -h * 0.2, 11, 4, 2); box(d, 4, -h * 0.2, 11, 4, 2); line(d, 3, [-7, -h * 0.06], [0, -h * 0.035], [8, -h * 0.06]); poly(g, [-20, -h * 0.28], [-22, -h * 0.47], [-9, -h * 0.37], [0, -h * 0.5], [9, -h * 0.37], [22, -h * 0.47], [20, -h * 0.28]); line(hi, 4, [-12, -h * 0.25], [-16, -h * 0.16]);
    },
    cow(w, h, health, t) {
      const hx = w / 2 - 27, k = (t % 3.6) < 0.35 && !calm ? -9 : 0; line('#fff', 5, [-w / 2 + 14, -h * 0.12], [-w / 2 - 2, h * 0.02], [-w / 2 + 2, h * 0.2]); disc('#2b2230', -w / 2 + 2, h * 0.22, 6); for (const x of [-w / 2 + 24, -w / 2 + 48, w / 2 - 78, w / 2 - 56]) { box('#f3eee8', x, h * 0.18 + (x < 0 ? k : 0), 14, h * 0.32, 4); box('#2b2230', x, h / 2 - 10 + (x < 0 ? k : 0), 14, 10, 3); }
      box('#fbf7f2', -w / 2 + 8, -h * 0.34, w - 52, h * 0.62, 26); const g = ctx(); g.save(); g.beginPath(); g.roundRect(-w / 2 + 8, -h * 0.34, w - 52, h * 0.62, 26); g.clip(); oval('#2b2230', -w * 0.24, -h * 0.2, 27, 19); oval('#2b2230', w * 0.06, h * 0.06, 21, 16); oval('#2b2230', -w * 0.06, h * 0.22, 15, 11); g.restore(); oval('#ff9cb8', -w * 0.12, h * 0.3, 15, 8);
      for (const s of [-1, 1]) { oval('#2b2230', hx + s * 23, -h * 0.26, 10, 6); poly('#ffe9b8', [hx + s * 8, -h * 0.36], [hx + s * 17, -h * 0.35], [hx + s * 17, -h * 0.5]); } box('#fbf7f2', hx - 18, -h * 0.4, 36, 48, 15); oval('#ffb3c4', hx, h * 0.03, 20, 12); disc('#b8607a', hx - 7, h * 0.02, 3); disc('#b8607a', hx + 7, h * 0.02, 3); const wide = health < 60 || k ? 6.5 : 5; for (const s of [-8, 8]) { disc('#fff', hx + s, -h * 0.2, wide); disc('#2b2230', hx + s + 1, -h * 0.2, 2.6); } line('#e8402c', 4, [hx - 15, h * 0.17], [hx + 13, h * 0.17]); disc('#ffd21f', hx, h * 0.22, 6);
    },
  };
  return { COLORS, SKINS, PARTS, PRICE, KEYS, pack, unpack, random, back, body, face, hat, cargo };
});
