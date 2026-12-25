// What the movers wear, and how each kind of cargo looks.
// A look is a small object of numbers, one per part, so it can be saved and sent to friends.
const Looks = ((make) => ({ make }))(({ ctx, box, disc, line, rnd, calm }) => {
  const COLORS = [['Red', '#e8402c', '#b32718'], ['Blue', '#2d5fe0', '#1e43a8'], ['Yellow', '#ffd21f', '#d9a400'], ['Pink', '#f58ac0', '#cc5c97'], ['Green', '#3fae4f', '#2a7f39'], ['Orange', '#ff8a1f', '#c9630a'], ['Purple', '#8a4fd8', '#6433a8'], ['Teal', '#1fb5a5', '#12867a'], ['White', '#f4f2ee', '#c4c0ba'], ['Black', '#3a3a46', '#24242e'], ['Lime', '#a6d62b', '#7ba312'], ['Brown', '#9a6238', '#6f4322']];
  const SKINS = ['#f2b48c', '#ffd9b8', '#d9935f', '#a8683f', '#7a4629', '#53301f', '#8fd16a', '#8fc7f0'];
  const HATS = ['Cap', 'None', 'Beanie', 'Hard hat', 'Top hat', 'Crown', 'Cowboy hat', 'Chef hat', 'Wizard hat', 'Viking helmet', 'Propeller cap', 'Headphones', 'Halo', 'Devil horns', 'Party hat', 'Space helmet', 'Cat ears', 'Mohawk', 'Traffic cone', 'Duck', 'Pumpkin', 'Unicorn horn', 'TV head', 'Hair on fire'];
  const FACES = ['Nothing', 'Glasses', 'Sunglasses', 'Moustache', 'Beard', 'Eye patch', 'Clown nose', 'Bandit mask', 'Monocle', 'Blush', '3D glasses', 'Heart glasses', 'Robot visor'];
  const OUTFITS = ['Plain', 'Stripes', 'Overalls', 'Safety vest', 'Suit', 'Superhero', 'Skeleton', 'Dots', 'Hawaiian', 'Football 10', 'Pirate', 'Robot', 'Bee', 'Rainbow', 'Galaxy', 'Solid gold'];
  const BACKS = ['Nothing', 'Cape', 'Backpack', 'Jetpack', 'Angel wings', 'Bat wings', 'Balloon', 'Fox tail', 'Sword', 'Turtle shell', 'Wind-up key', 'Boombox', 'Butterfly wings', 'Rainbow cape'];
  // Chest patches from the lost property desk. They are earned, never bought.
  const PATCHES = ['No patch', 'Helping hand', 'Lightning bolt', 'Red flag', 'Big heart'];
  // These have to be bought with coins.
  const PRICE = { 'Traffic cone': 40, Duck: 70, Pumpkin: 100, 'Unicorn horn': 150, 'TV head': 250, 'Hair on fire': 400, '3D glasses': 40, 'Heart glasses': 80, 'Robot visor': 160, Bee: 80, Rainbow: 150, Galaxy: 250, 'Solid gold': 500, 'Wind-up key': 60, Boombox: 120, 'Butterfly wings': 200, 'Rainbow cape': 300 };
  const PARTS = { hat: HATS, face: FACES, outfit: OUTFITS, back: BACKS, patch: PATCHES }, SIZE = { color: COLORS.length, skin: SKINS.length, hat: HATS.length, face: FACES.length, outfit: OUTFITS.length, back: BACKS.length, patch: PATCHES.length }, KEYS = Object.keys(SIZE);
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
    const c = COLORS[l.color], fl = calm() ? 0 : Math.sin(t * 9) * (2 + move * 4), g = ctx();
    if (l.back === 1) poly(l.color === 0 ? '#2d5fe0' : '#d8203a', [-6, -36], [6, -36], [-12 - move * 8, -8 + fl * 0.5], [-24 - move * 14, -10 + fl], [-18 - move * 8, -24]);
    if (l.back === 2) { box('#8a5a34', -26, -37, 15, 26, 6); box('#b88150', -26, -26, 12, 13, 4); box('#ffd21f', -22, -22, 4, 4, 1); }
    if (l.back === 3) { for (const x of [-26, -18]) { box('#b9c2cc', x, -38, 9, 24, 4); box('#e8402c', x, -38, 9, 6, 3); if (move > 0.3 || !calm()) poly('#ff9b3d', [x, -14], [x + 9, -14], [x + 4.5, -6 + (calm() ? 0 : Math.sin(t * 40 + x) * 4) + move * 8]); } }
    if (l.back === 4) for (const k of [0, 1]) for (let i = 0; i < 3; i++) { g.save(); g.translate(-9, -31); g.rotate(-0.5 + i * 0.42 + fl * 0.05 + k * 0.15); oval(k ? '#dfe5ea' : '#fff', -15, 0, 15 - i * 2, 5.5); g.restore(); }
    if (l.back === 5) { const f = fl * 0.6; poly('#3b2a5c', [-8, -34], [-36, -48 + f], [-32, -34 + f], [-38, -24 + f], [-27, -25 + f], [-26, -14 + f], [-16, -20], [-8, -18]); line('#6b4f9e', 2, [-9, -32], [-34, -46 + f]); line('#6b4f9e', 2, [-9, -28], [-36, -25 + f]); }
    if (l.back === 6) { const x = -22 - move * 12, y = -82 + fl * 0.5; line('#ffffffcc', 1.6, [-10, -30], [x * 0.8, -52], [x, y + 13]); oval(c[1] === '#e8402c' ? '#59c8ff' : '#e8402c', x, y, 12, 14.5); oval('#ffffff88', x - 4, y - 5, 3, 4); }
    if (l.back === 7) { g.save(); g.translate(-10, -14); g.rotate(fl * 0.06); oval('#ff8a1f', -14, -7, 16, 7.5); oval('#fff', -26, -9, 6, 5); g.restore(); }
    if (l.back === 8) { g.save(); g.translate(-8, -28); g.rotate(-0.75); box('#dfe5ea', -3, -2, 6, 36, 2); box('#ffd21f', -9, -6, 18, 5, 2); box('#8a5a34', -2.5, -17, 5, 12, 2); g.restore(); }
    if (l.back === 9) { oval('#2f7a4a', -14, -24, 11, 15); for (const [x, y] of [[-17, -30], [-19, -21], [-15, -14]]) disc('#59b06f', x, y, 3.4); }
    if (l.back === 10) { g.save(); g.translate(-15, -24); box('#b9c2cc', -9, -2.5, 11, 5, 2); g.translate(-14, 0); g.scale(1, calm() ? 1 : Math.cos(t * 3)); g.strokeStyle = '#ffd21f'; g.lineWidth = 4.5; for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * 7, 6, 0, 7); g.stroke(); } g.restore(); }
    if (l.back === 11) { const k = calm() ? 0 : Math.abs(Math.sin(t * 8)) * 1.5; box('#3a3a46', -36, -38, 26, 20, 4); box('#8d99a8', -32, -43, 18, 3, 1); for (const x of [-30, -17]) { disc('#b9c2cc', x, -27, 5 + k * 0.5); disc('#e8402c', x, -27, 2.4 + k * 0.4); } }
    if (l.back === 12) { const f = calm() ? 1 : 0.75 + Math.sin(t * 7) * 0.25; g.save(); g.translate(-8, -28); g.scale(f, 1); for (const [q, x, y, a, b] of [['#ff6fae', -17, -12, 15, 11], ['#8a4fd8', -14, 9, 12, 9], ['#ffd21f', -18, -12, 8, 5], ['#59c8ff', -15, 9, 6, 4]]) oval(q, x, y, a, b); g.restore(); }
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
    if (l.patch) { g.save(); g.translate(5, -25); g.scale(0.115, 0.115); stamp(l.patch); g.restore(); }
  }
  function stamp(i, got = true) { // one patch, about 100 wide, centred on 0,0
    const c = (q) => (got ? q : '#ffffff2e'), W = c('#fff7e2');
    poly(got ? INK : '#ffffff40', [-50, -50], [50, -50], [50, 50], [-50, 50]); poly(got ? ['', '#d8263a', '#2a62c9', '#2f9560', '#f0609e'][i] : '#ffffff14', [-42, -42], [42, -42], [42, 42], [-42, 42]);
    if (i === 1) poly(W, [-16, 32], [-22, 12], [-32, -2], [-26, -8], [-17, 0], [-17, -26], [-9, -26], [-8, -6], [-6, -34], [2, -34], [3, -6], [6, -32], [14, -30], [13, -4], [18, -22], [25, -20], [23, 12], [16, 32]);
    if (i === 2) poly(c('#ffd21f'), [10, -36], [-24, 6], [-4, 6], [-10, 36], [24, -8], [4, -8]);
    if (i === 3) { poly(W, [-24, -34], [-16, -34], [-16, 36], [-24, 36]); poly(c('#ff7d92'), [-16, -32], [32, -12], [-16, 8]); }
    if (i === 4) poly(W, [0, 34], [-32, 2], [-32, -16], [-20, -28], [-10, -28], [0, -18], [10, -28], [20, -28], [32, -16], [32, 2]);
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
    if (h === 22) { box('#4a3a34', -17, -58, 34, 30, 5); box('#8ff0dc', -13, -54, 22, 22, 4); const b = !calm() && t % 3 < 0.15 ? 1 : 4; box(INK, -7, -47, 3, b, 1); box(INK, 1, -47, 3, b, 1); line(INK, 2, [-7, -39], [-2, -36.500], [4, -39]); disc('#ffd21f', 13, -50, 2); disc('#e8402c', 13, -43, 2); line('#4a3a34', 2, [-3, -58], [-10, -70]); line('#4a3a34', 2, [2, -58], [9, -70]); }
    if (h === 23) for (const [q, k] of [['#ff4a1f', 1], ['#ff9b3d', 0.7], ['#ffe27a', 0.4]]) for (let i = -2; i < 3; i++) { const j = calm() ? 0 : Math.sin(t * 13 + i * 2) * 4; poly(q, [i * 5 * k - 5, -48], [i * 5 * k + 5, -48], [i * 5 * k + j * k, -50 - (24 - Math.abs(i) * 5) * k - j]); }
    if (h === 0) { box(c, -13, -55, 26, 11, 6); box(d, 3, -48, 16, 5, 2); }
    if (h === 2) { oval(c, 0, -47, 13, 12, Math.PI, 0); box(d, -13.5, -50, 27, 6, 3); disc('#fff', 0, -60, 4.5); }
    if (h === 3) { oval('#ffd21f', 0, -47, 14, 12, Math.PI, 0); box('#d9a400', -3, -59, 6, 11, 2); box('#ffd21f', -16, -49, 34, 4, 2); }
    if (h === 4) { box('#24242e', -10, -72, 20, 24, 2); box(c, -10, -54, 20, 5); box('#24242e', -17, -50, 34, 4, 2); }
    if (h === 5) { poly('#ffc21f', [-12, -48], [-13, -62], [-6, -55], [0, -65], [6, -55], [13, -62], [12, -48]); disc('#e8402c', 0, -52, 2.2); disc('#59c8ff', -7, -51.5, 1.7); disc('#59c8ff', 7, -51.5, 1.7); }
    if (h === 6) { oval('#a8683f', 0, -49, 22, 4.5); box('#a8683f', -10, -62, 20, 13, 6); box('#5e371e', -10, -53, 20, 3); }
    if (h === 7) { box('#fff', -11, -56, 22, 9, 2); for (const [x, y, r] of [[-8, -61, 7], [0, -65, 8], [8, -61, 7]]) disc('#fff', x, y, r); box('#dcd8d0', -11, -50, 22, 3); }
    if (h === 8) { poly('#5b3fb8', [-13, -48], [-5, -80], [2, -72], [13, -48]); oval('#4a319a', 0, -48, 19, 4); for (const [x, y] of [[-4, -57], [4, -54], [-3, -68]]) disc('#ffd21f', x, y, 1.9); }
    if (h === 9) { oval('#9aa4b4', 0, -47, 13, 12, Math.PI, 0); box('#6f7888', -14, -50, 28, 4, 2); for (const s of [-1, 1]) poly('#fff3d6', [s * 11, -52], [s * 21, -55], [s * 22, -69], [s * 15, -59], [s * 9, -58]); }
    if (h === 10) { oval('#e8402c', 0, -47, 13, 11, Math.PI, 0); oval('#ffd21f', 0, -47, 5, 11, Math.PI, 0); box('#2d5fe0', 3, -49, 16, 4, 2); line(INK, 2, [0, -58], [0, -64]); const k = calm() ? 13 : Math.cos(t * 16) * 15; line('#59d08a', 4, [-k, -65], [k, -65]); }
    if (h === 11) { g.strokeStyle = '#24242e'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, -42, 14, Math.PI, 0); g.stroke(); oval(c, -12, -40, 4.5, 7); oval(c, 13, -40, 3.5, 7); }
    if (h === 12) { g.strokeStyle = '#ffe27a'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, -62 + (calm() ? 0 : Math.sin(t * 3)), 12, 4, 0, 0, 7); g.stroke(); }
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
      const top = -h / 2 + 20 + n, s = Math.max(-0.6, Math.min(0.6, -tilt)) * w * 0.4, q = calm() ? 0 : Math.sin(t * 5) * 3; poly('#2fa8dcdd', [-w / 2, top - s + q], [w / 2, top + s - q], [w / 2, h / 2], [-w / 2, h / 2]); box('#e2c583', -w / 2, h / 2 - 20, w, 12); line('#3fae4f', 5, [-w * 0.3, h / 2 - 18], [-w * 0.32, h / 2 - 34], [-w * 0.28, h / 2 - 48]); line('#3fae4f', 5, [w * 0.33, h / 2 - 18], [w * 0.31, h / 2 - 38]);
      for (let i = 0; i < 3; i++) { const u = (calm() ? 0 : t * (0.5 + i * 0.13)) + i * 2.2, x = Math.sin(u) * w * 0.32, d = Math.cos(u) > 0 ? 1 : -1, y = h * (0.02 + i * 0.09) + n * 0.4, c = ['#ff8a1f', '#ffd21f', '#ff6fae'][i]; poly(c, [x - d * 8, y], [x - d * 19, y - 7], [x - d * 19, y + 7]); oval(c, x, y, 12, 7.5); disc('#fff', x + d * 6, y - 2, 2.6); disc(INK, x + d * 6.8, y - 2, 1.4); } g.restore();
      box('#4a5568', -w / 2, -h / 2, w, 11, 4); box('#4a5568', -w / 2, h / 2 - 11, w, 11, 4); box('#4a5568', -w / 2, -h / 2, 6, h, 3); box('#4a5568', w / 2 - 6, -h / 2, 6, h, 3); line('#ffffffaa', 4, [-w / 2 + 18, -h / 2 + 20], [-w / 2 + 18, h / 2 - 32]);
    },
    washer(w, h, health, t) {
      const g = ctx(), r = Math.min(w, h) * 0.31; box('#eef2f5', -w / 2, -h / 2, w, h, 8); box('#cfd7de', w / 2 - 12, -h / 2 + 4, 12, h - 8, 5); box('#d9e0e6', -w / 2, -h / 2, w, 22, 8); disc('#36213f', w / 2 - 28, -h / 2 + 11, 7); line('#fff', 2, [w / 2 - 28, -h / 2 + 11], [w / 2 - 25, -h / 2 + 6]); for (let i = 0; i < 3; i++) disc(['#59d08a', '#ffd21f', '#e8402c'][i], -w / 2 + 16 + i * 13, -h / 2 + 11, 4);
      disc(bolt, 0, 10, r + 7); disc('#23405e', 0, 10, r); g.save(); g.beginPath(); g.arc(0, 10, r, 0, 7); g.clip(); g.translate(0, 10); g.rotate(calm() ? 0 : t * 7); for (let i = 0; i < 5; i++) { g.rotate(1.26); oval(['#ff6fae', '#ffd21f', '#59c8ff', '#fff', '#59d08a'][i], r * 0.55, 0, r * 0.4, r * 0.24); } g.restore(); g.globalAlpha = 0.4; oval('#fff', -r * 0.35, 10 - r * 0.4, r * 0.3, r * 0.16); g.globalAlpha = 1;
    },
    balloon(w, h, health, t) {
      const b = calm() ? 0 : Math.sin(t * 2.4) * 2, k = 1 - (100 - health) / 420, g = ctx(); g.save(); g.scale(k, k); oval('#4fc46a', -w * 0.06, h * 0.08, w * 0.33, h * 0.33); poly('#4fc46a', [-w * 0.3, 0], [-w * 0.5, -h * 0.12 + b], [-w * 0.28, h * 0.26]); oval('#4fc46a', w * 0.27, -h * 0.2 + b, w * 0.17, h * 0.24); poly('#4fc46a', [w * 0.08, -h * 0.2], [w * 0.36, -h * 0.05], [w * 0.16, h * 0.24]); oval('#4fc46a', w * 0.38, -h * 0.13 + b, w * 0.11, h * 0.13);
      oval('#b8f0a8', -w * 0.03, h * 0.18, w * 0.22, h * 0.2); for (const x of [-0.24, -0.02, 0.12]) box('#3aa355', w * x, h * 0.3, w * 0.1, h * 0.19, 7); for (let i = 0; i < 5; i++) poly('#ff8a1f', [-w * 0.32 + i * w * 0.11, -h * 0.2 + Math.abs(i - 2) * 5], [-w * 0.26 + i * w * 0.11, -h * 0.43 + Math.abs(i - 2) * 8], [-w * 0.2 + i * w * 0.11, -h * 0.2 + Math.abs(i - 2) * 5]);
      disc('#fff', w * 0.3, -h * 0.24 + b, 7); disc(INK, w * 0.32, -h * 0.24 + b, 3.6); line(INK, 2.5, [w * 0.34, -h * 0.07 + b], [w * 0.42, -h * 0.05 + b], [w * 0.47, -h * 0.1 + b]); oval('#ffffff88', -w * 0.15, -h * 0.08, w * 0.08, h * 0.05); g.restore();
    },
    fireworks(w, h, health, t) {
      const n = Math.max(3, Math.round(w / 32)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n, c = ['#e8402c', '#2d9fe0', '#ffd21f', '#8a4fd8', '#3fae4f'][i % 5]; line('#8a5a34', 3, [x, 0], [x, h / 2 - 6]); box(c, x - 8, -h / 2 + 12, 16, 36, 3); box('#ffffffcc', x - 8, -h / 2 + 22, 16, 5); box('#ffffffcc', x - 8, -h / 2 + 34, 16, 5); poly('#fff', [x - 11, -h / 2 + 13], [x + 11, -h / 2 + 13], [x, -h / 2 - 4]); }
      box('#b5733d', -w / 2, 2, w, h / 2 - 2, 4); box('#d9935a', -w / 2, 2, w, 7, 3); box('#7d4a22', -w / 2, h / 2 - 7, w, 7, 3); const g = ctx(); g.fillStyle = '#ffd21f'; g.font = '19px "Bowlby One",Impact'; g.textAlign = 'center'; g.fillText('DO NOT SHAKE', 0, h / 2 - 12, w - 20); if (health < 60 && !calm()) disc(Math.sin(t * 40) > 0 ? '#ffd35a' : '#ff7a18', w / 2 - 14, -4, 5);
    },
    statue(w, h) {
      const g = '#ffc93a', d = '#d99a12', hi = '#fff0a8'; box('#e9e4dc', -w / 2, h / 2 - 28, w, 28, 3); box('#c7c0b4', -w / 2, h / 2 - 8, w, 8, 2); box(d, -34, h / 2 - 22, 68, 15, 2); const q = ctx(); q.fillStyle = '#fff'; q.font = '12px "Bowlby One",Impact'; q.textAlign = 'center'; q.fillText('MY BOSS', 0, h / 2 - 10);
      poly(g, [-40, h / 2 - 28], [-30, h * 0.02], [30, h * 0.02], [40, h / 2 - 28]); poly(d, [16, h * 0.02], [30, h * 0.02], [40, h / 2 - 28], [22, h / 2 - 28]); line(g, 13, [-26, h * 0.06], [-46, -h * 0.12], [-52, -h * 0.34]); line(g, 13, [26, h * 0.06], [40, h * 0.18], [22, h * 0.26]); disc(g, -53, -h * 0.38, 9); disc(g, 0, -h * 0.17, 23); disc(d, 7, -h * 0.13, 15); disc(g, 1, -h * 0.17, 19); box(d, -14, -h * 0.2, 11, 4, 2); box(d, 4, -h * 0.2, 11, 4, 2); line(d, 3, [-7, -h * 0.06], [0, -h * 0.035], [8, -h * 0.06]); poly(g, [-20, -h * 0.28], [-22, -h * 0.47], [-9, -h * 0.37], [0, -h * 0.5], [9, -h * 0.37], [22, -h * 0.47], [20, -h * 0.28]); line(hi, 4, [-12, -h * 0.25], [-16, -h * 0.16]);
    },
    cow(w, h, health, t) {
      const hx = w / 2 - 27, k = (t % 3.6) < 0.35 && !calm() ? -9 : 0; line('#fff', 5, [-w / 2 + 14, -h * 0.12], [-w / 2 - 2, h * 0.02], [-w / 2 + 2, h * 0.2]); disc('#2b2230', -w / 2 + 2, h * 0.22, 6); for (const x of [-w / 2 + 24, -w / 2 + 48, w / 2 - 78, w / 2 - 56]) { box('#f3eee8', x, h * 0.18 + (x < 0 ? k : 0), 14, h * 0.32, 4); box('#2b2230', x, h / 2 - 10 + (x < 0 ? k : 0), 14, 10, 3); }
      box('#fbf7f2', -w / 2 + 8, -h * 0.34, w - 52, h * 0.62, 26); const g = ctx(); g.save(); g.beginPath(); g.roundRect(-w / 2 + 8, -h * 0.34, w - 52, h * 0.62, 26); g.clip(); oval('#2b2230', -w * 0.24, -h * 0.2, 27, 19); oval('#2b2230', w * 0.06, h * 0.06, 21, 16); oval('#2b2230', -w * 0.06, h * 0.22, 15, 11); g.restore(); oval('#ff9cb8', -w * 0.12, h * 0.3, 15, 8);
      for (const s of [-1, 1]) { oval('#2b2230', hx + s * 23, -h * 0.26, 10, 6); poly('#ffe9b8', [hx + s * 8, -h * 0.36], [hx + s * 17, -h * 0.35], [hx + s * 17, -h * 0.5]); } box('#fbf7f2', hx - 18, -h * 0.4, 36, 48, 15); oval('#ffb3c4', hx, h * 0.03, 20, 12); disc('#b8607a', hx - 7, h * 0.02, 3); disc('#b8607a', hx + 7, h * 0.02, 3); const wide = health < 60 || k ? 6.5 : 5; for (const s of [-8, 8]) { disc('#fff', hx + s, -h * 0.2, wide); disc('#2b2230', hx + s + 1, -h * 0.2, 2.6); } line('#e8402c', 4, [hx - 15, h * 0.17], [hx + 13, h * 0.17]); disc('#ffd21f', hx, h * 0.22, 6);
    },
  };
  // The late arrivals. s is the cargo itself (s0 to s7 say what it is doing, see quirks() in sim.js), or a stand-in for a menu picture.
  const ol = (c, ...pts) => { poly(c, ...pts); line(INK, 3.5, ...pts, pts[0], pts[1]); }; // a flat shape with a plum outline
  Object.assign(cargo, {
    drawers(w, h, health, t, tilt, s) { // two small drawers over two long ones
      const j = s.s3 === 1 && !calm() ? Math.sin(t * 70) * 3 : 0, top = -h / 2, dir = s.s1 || 1, row = (h - 30) / 3, on = s.s5 || 0, out = dir * (s.s0 || 0) * w * 0.22, x0 = -w / 2 + 11, iw = w - 22;
      const face = (x, y, bw, open) => { ol(open ? '#d98f4c' : '#c47a3c', [x, y], [x + bw, y], [x + bw, y + row - 3], [x, y + row - 3]); box('#e8ab69', x + 2, y + 2, bw - 4, 3); box(INK, x + bw / 2 - 8, y + row / 2 - 5, 16, 7); };
      ol('#a3622e', [-w / 2 + 5, top + 6], [w / 2 - 5, top + 6], [w / 2 - 5, h / 2 - 6], [-w / 2 + 5, h / 2 - 6]);
      const all = [[x0, 0, iw / 2 - 1], [x0 + iw / 2 + 1, 0, iw / 2 - 1], [x0, 1, iw], [x0, 2, iw]], pick = on ? on + 1 : dir > 0 ? 1 : 0; // on top, the drawer on the side it was heading for
      all.forEach(([x, r, bw], i) => { if (i !== pick) face(x, top + 15 + r * row, bw); });
      { const [x, r, bw] = all[pick], y = top + 15 + r * row; if (Math.abs(out) > 2) { box('#3a1c0e', x, y, bw, row - 3); poly('#59c8ff', [x + bw * 0.4 + out, y + 3], [x + bw * 0.5 + out, y - 8], [x + bw * 0.62 + out, y + 3]); } face(x + out + j, y, bw, 1); }
      ol('#d98f4c', [-w / 2, top], [w / 2, top], [w / 2, top + 13], [-w / 2, top + 13]); box('#f0b878', -w / 2 + 2, top + 2, w - 4, 3); ol('#d98f4c', [-w / 2, h / 2 - 13], [w / 2, h / 2 - 13], [w / 2, h / 2 - 1], [-w / 2, h / 2 - 1]);
      if ((s.s3 === 1 || (s.s0 > 0.05 && s.s0 < 0.95))) for (let i = 0; i < 3; i++) box('#fff', dir * (w / 2 + 14) + (dir < 0 ? -18 + i * 5 : -i * 5) + out * 0.7, top + 20 + on * row + i * 8, 18, 3.500);
    },
    lamp(w, h, health, t, tilt, s) { // a gold frame in steps, with crystals that point up and hang from their tips
      const a = calm() ? (s.s0 || 0) * 0.5 : s.s0 || 0, g = ctx(), top = -h / 2, G = '#ffc91f', bar = (x, y, bw, bh) => { ol(G, [x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]); box('#ffe98a', x + 2, y + 2, bw - 4, 3); };
      const gem = (x, y, u, k = 1) => { g.save(); g.translate(x, y); g.rotate(-a * k + tilt * -0.4); line(INK, 5, [0, 0], [0, 7]); line(G, 2, [0, 0], [0, 7]); ol('#cdeefa', [0, 6], [u, 6 + u * 1.5], [-u, 6 + u * 1.5]); poly('#fff', [0, 10], [0, 4 + u * 1.5], [-u + 5, 4 + u * 1.5]); g.restore(); };
      for (const q of [-1, 1]) { line(INK, 10, [q * w * 0.4, top + 40], [q * w * 0.4, h / 2 - 8]); line('#d99a12', 5, [q * w * 0.4, top + 40], [q * w * 0.4, h / 2 - 8]); bar(q * w * 0.4 - 15, h / 2 - 10, 30, 9); } // the two handles
      for (const q of [-1, 1]) line(INK, 9, [q * w * 0.2, top + 24], [q * w * 0.2, top + 40]), line(G, 4, [q * w * 0.2, top + 24], [q * w * 0.2, top + 40]);
      bar(-7, top + 6, 14, 34); bar(-17, top, 34, 10); bar(-w * 0.32, top + 17, w * 0.64, 11); for (const q of [-1, 1]) bar(q * w * 0.33 - w * 0.17, top + 33, w * 0.34, 11);
      gem(0, top + 40, 25, 1.1); for (const q of [-1, 1]) { gem(q * w * 0.23, top + 43, 18, 1.15); gem(q * w * 0.47, top + 43, 14, 0.8); }
      bar(-w * 0.2, top + 35, w * 0.4, 11);
      if (s.s3) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) line('#fff', 4, [q * (w / 2 + 10 + i * 3), top + 44 + i * 13], [q * (w / 2 + 22 + i * 3), top + 38 + i * 15]);
    },
    book(w, h, health, t, tilt, s) { // lies open and flat; the paper castle is folded down until everyone jumps
      const k = s.s0 || 0, g = ctx(), y0 = h / 2 - 25, hi = 34 + (window.Sim ? Sim.TOWER : 60) * k, W = '#fff7e2', P = '#f58ac0';
      ol('#d8263a', [-w / 2, h / 2 - 15], [0, h / 2 - 9], [w / 2, h / 2 - 15], [w / 2, h / 2 - 3], [8, h / 2 - 1], [-8, h / 2 - 1], [-w / 2, h / 2 - 3]);
      g.save(); g.translate(0, y0 + 8); if (s.s2) g.transform(1, 0, -0.5, 1, 0, 0); g.scale(1, hi / 104);
      for (const q of [-1, 1]) { ol('#58b84f', [q * 74, 0], [q * 74, -14], [q * 62, -14], [q * 62, -25], [q * 44, -25], [q * 44, 0]); ol(W, [q * 28, 0], [q * 28, -55], [q * 56, -55], [q * 56, 0]); ol(P, [q * 23, -55], [q * 42, -80], [q * 61, -55]); box(INK, q * 42 - 4, -45, 8, 13); line(INK, 3, [q * 42, -80], [q * 42, -96]); ol('#ffd21f', [q * 42, -96], [q * 42 + 15, -96], [q * 42 + 15, -87], [q * 42, -87]); }
      ol(W, [-30, 0], [-30, -38], [-23, -38], [-23, -31], [-15, -31], [-15, -68], [15, -68], [15, -31], [23, -31], [23, -38], [30, -38], [30, 0]); ol(P, [-20, -68], [0, -93], [20, -68]); line(INK, 3, [0, -93], [0, -107]); ol('#ffd21f', [0, -107], [16, -107], [16, -98], [0, -98]); box(INK, -5, -58, 10, 14); ol('#a678d8', [-11, 0], [-11, -18], [-5, -26], [5, -26], [11, -18], [11, 0]); g.restore();
      for (const q of [-1, 1]) { ol(W, [0, y0 + 9], [q * (w / 2 - 6), y0 - 1], [q * (w / 2 - 3), h / 2 - 14], [0, h / 2 - 8]); line('#d9c49a', 2, [q * 6, y0 + 14], [q * (w / 2 - 8), y0 + 5]); }
      ol('#b01a2c', [-9, h / 2 - 9], [9, h / 2 - 9], [9, h / 2 + 1], [-9, h / 2 + 1]);
    },
    cat(w, h, health, t, tilt, s) { // a long pet carrier, cut open so you can see the passenger
      const g = ctx(), k = s.s0 || 0, c = s.s2 || 0, watch = c > 0 && c < 0.45, run = (c > 0.45 && c < 1.05) || c > 2.45, d = run && c > 2.45 ? -(s.s1 || 1) : s.s1 || 1, top = -h / 2 + 15, T = '#3cc4b0', x = k * w * 0.2, y = h / 2 - 15, st = run && !calm() ? Math.sin(t * 34) * 7 : 0, O = '#ff9a2e', D = '#d96a12';
      ol('#1f9c8c', [-31, top + 3], [-31, top - 10], [-26, top - 15], [26, top - 15], [31, top - 10], [31, top + 3], [21, top + 3], [21, top - 6], [-21, top - 6], [-21, top + 3]);
      ol(T, [-w / 2, top + 11], [-w / 2 + 11, top], [w / 2 - 11, top], [w / 2, top + 11], [w / 2, h / 2 - 12], [w / 2 - 11, h / 2 - 1], [-w / 2 + 11, h / 2 - 1], [-w / 2, h / 2 - 12]); poly('#8ff0dc', [-w / 2 + 3, top + 12], [-w / 2 + 12, top + 3], [w / 2 - 12, top + 3], [w / 2 - 9, top + 7], [-w / 2 + 14, top + 7]);
      for (const q of [-1, 1]) for (let i = 0; i < 3; i++) box(INK, q * (w / 2 - 16) - 9 + i * 7, top + 18, 4, h - 52);
      const bx = w / 2 - 31; ol('#155f68', [-bx, top + 10], [bx, top + 10], [bx, h / 2 - 11], [-bx, h / 2 - 11]); poly('#1d7480', [-bx + 3, top + 13], [bx * 0.2, top + 13], [-bx * 0.3, h / 2 - 13], [-bx + 3, h / 2 - 13]);
      if (run) for (let i = 0; i < 3; i++) box('#fff', x - d * (52 + i * 5) - (d > 0 ? 0 : 18), y - 30 + i * 9, 18, 3);
      g.save(); g.translate(x, y); g.scale(d * 0.86, 0.86);
      ol(D, [-24, -20], [-40, -22 - (watch ? 14 : 0)], [-44, -34], [-30, -34], [-22, -28]); for (const [q, z] of [[-19, 1], [-10, -1], [9, -1], [18, 1]]) poly(q < 0 ? D : O, [q - 4, -9], [q + 4, -9], [q + 4 + st * z, 3], [q - 4 + st * z, 3]);
      ol(O, [-26, -28], [14, -28], [18, -8], [-26, -8]); for (const q of [-18, -8, 2]) box(D, q, -27, 5, 12); const hy = watch ? -36 : -27;
      ol(O, [8, hy + 14], [8, hy - 18], [15, hy - 18], [17, hy - 11], [27, hy - 11], [29, hy - 18], [36, hy - 18], [36, hy + 14]); box('#ffd9a8', 21, hy + 4, 14, 8);
      if (c) { line(INK, 3, [14, hy - 7], [19, hy - 4]); line(INK, 3, [33, hy - 7], [28, hy - 4]); box(INK, 15, hy - 2, 5, watch ? 7 : 5); box(INK, 28, hy - 2, 5, watch ? 7 : 5); } else { box(INK, 14, hy, 7, 3); box(INK, 27, hy, 7, 3); } box(INK, 25, hy + 5, 5, 3); g.restore();
      if (watch) { box(INK, x + d * 20 - 5, top - 38, 10, 28); box('#fff', x + d * 20 - 3, top - 36, 6, 14); box('#fff', x + d * 20 - 3, top - 18, 6, 5); }
    },
    squeeze(w, h, health, t, tilt, s) { // keys on the left, buttons on the right, paper in between
      const L = w * (1 + (s.s0 || 0)), cap = w * 0.22, top = -h / 2, a = -L / 2 + cap - 3, b = L / 2 - cap + 3, n = 5, u = (b - a) / n, hiss = s.s1 > 0, j = hiss && !calm() ? Math.sin(t * 60) * 1.5 : 0, up = [], dn = [];
      for (let i = 0; i <= n * 2; i++) { const x = a + i * u / 2; up.push([x, top + (i % 2 ? -3 : 9) + j]); dn.unshift([x, h / 2 - (i % 2 ? -1 : 11)]); } ol('#fff0cf', ...up, ...dn);
      for (let i = 0; i < n; i++) { const x = a + i * u; poly('#e3c795', [x + u / 2, top - 1 + j], [x + u, top + 11 + j], [x + u, h / 2 - 13], [x + u / 2, h / 2 - 1]); } line(INK, 3.500, ...up); line(INK, 3.500, ...dn);
      ol('#d8263a', [-L / 2, top + 7], [-L / 2 + 7, top], [a + 3, top], [a + 3, h / 2], [-L / 2 + 7, h / 2], [-L / 2, h / 2 - 7]); ol('#d8263a', [b - 3, top], [L / 2 - 7, top], [L / 2, top + 7], [L / 2, h / 2 - 7], [L / 2 - 7, h / 2], [b - 3, h / 2]); box('#a8162a', a - 5, top + 3, 6, h - 6); box('#a8162a', b - 1, top + 3, 6, h - 6);
      const kh = (h - 22) / 5; for (let i = 0; i < 5; i++) { ol('#fff', [-L / 2 + 5, top + 11 + i * kh], [-L / 2 + 23, top + 11 + i * kh], [-L / 2 + 23, top + 11 + (i + 1) * kh], [-L / 2 + 5, top + 11 + (i + 1) * kh]); if (i % 3 !== 2) box(INK, -L / 2 + 5, top + 8 + (i + 1) * kh, 11, 6); }
      for (let i = 0; i < 6; i++) box('#ffd21f', b + 8 + (i % 2) * 11, top + 16 + (i >> 1) * 20, 7, 11);
      if (hiss) for (const q of [-1, 1]) for (let i = -1; i < 2; i++) line('#fff', 5, [q * (L / 2 + 10), i * 17], [q * (L / 2 + 22), i * 23]);
    },
  });
  return { stamp, COLORS, SKINS, PARTS, PRICE, KEYS, pack, unpack, random, back, body, face, hat, cargo };
});
