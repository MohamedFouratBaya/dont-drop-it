// All levels. Each one is a list of buildings and gaps from left to right.
//   R(width, y, ...things)   a building with its roof at height y (smaller = higher). Wide ones get a flag.
//   gap(width)               empty space. Teams can jump about 130.
//   lift(width, travel)      platform moving sideways across a gap; hoist(width, fromY, toY) moves up and down
//   tile(width, y)           crumbles a moment after someone steps on it, then grows back
// Things on a roof, placed from its left edge: crate(x, w, h), sign(x, w, clearance), belt(x, w, push),
//   pad(x, w, power) trampoline, ball(x, length, swing, speed), wind(x, w, force), ICE makes the roof slippery.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Levels = make();
})(this, function () {
  const R = (w, y, ...items) => ({ t: 'roof', w, y, items }), gap = (w) => ({ t: 'gap', w });
  const lift = (w, travel, speed = 0.9) => ({ t: 'lift', w, travel, speed }), hoist = (w, y0, y1, speed = 0.8) => ({ t: 'hoist', w, y0, y1, speed });
  const tile = (w, y) => ({ t: 'tile', w, y });
  const crate = (x, w, h) => ({ t: 'crate', x, w, h }), sign = (x, w, clear = 215) => ({ t: 'sign', x, w, clear }), belt = (x, w, push) => ({ t: 'belt', x, w, push });
  const pad = (x, w = 260, power = 900) => ({ t: 'pad', x, w, power }), ball = (x, len = 405, amp = 0.95, speed = 1.9) => ({ t: 'ball', x, len, amp, speed });
  const wind = (x, w, force) => ({ t: 'wind', x, w, force }), ICE = { t: 'ice' };

  const LIST = [
    { name: 'First shift', look: 'day', map: [R(1500, 600, crate(1100, 150, 40)), gap(80), R(900, 600, crate(450, 160, 45)), gap(100), R(1400, 590)] },
    { name: 'Mind the gap', look: 'day', map: [R(1200, 600), gap(90), R(420, 590), gap(110), R(700, 570, crate(380, 120, 45)), gap(120), R(300, 560), gap(110), R(300, 580), gap(125), R(1300, 560)] },
    { name: 'Low clearance', look: 'dusk', map: [R(1700, 600, sign(1000, 380, 215), crate(1140, 100, 28)), gap(90), R(1300, 580, sign(320, 300, 210), sign(760, 300, 200), crate(860, 90, 28)), gap(100), R(1500, 580, crate(300, 130, 45), sign(560, 260, 205))] },
    { name: 'Going up', look: 'day', map: [R(1300, 700, crate(950, 120, 45), crate(1070, 140, 90)), gap(12), hoist(320, 700, 480), gap(12), R(800, 480, crate(350, 140, 45)), gap(12), hoist(320, 480, 270), gap(12), R(700, 270), gap(110), R(400, 400), gap(100), R(1300, 520)] },
    { name: 'Thin ice', look: 'snow', map: [R(1400, 600, ICE), gap(80), R(800, 600, ICE, crate(380, 140, 40)), gap(95), R(420, 580, ICE), gap(95), R(800, 560, ICE, sign(340, 280, 220)), gap(100), R(1400, 560, ICE, crate(420, 150, 40))] },
    { name: 'Bounce house', look: 'dusk', map: [R(1240, 640, pad(1000, 240, 820)), R(800, 550, pad(560, 240, 820)), R(760, 460), gap(90), R(760, 500, pad(300, 220, 700)), gap(100), R(800, 480, pad(560, 240, 820)), R(1300, 390)] },
    { name: "Don't look down", look: 'day', map: [R(1200, 600), gap(60), tile(280, 600), gap(60), R(560, 590), gap(60), tile(260, 580), gap(60), tile(260, 565), gap(60), R(600, 560, crate(260, 120, 30)), gap(65), tile(280, 550), gap(65), tile(280, 570), gap(65), R(1300, 560)] },
    { name: 'Blowing a gale', look: 'storm', map: [R(1500, 600, wind(900, 600, -900)), gap(85), R(800, 600, wind(100, 600, -1100), crate(420, 130, 40)), gap(90), R(420, 580), gap(90), R(800, 570, wind(150, 620, 1000)), gap(90), R(1400, 560, wind(200, 500, -1000))] },
    { name: 'Wrecking crew', look: 'dusk', map: [R(1700, 600, ball(1200, 420, 0.9, 1.7)), gap(95), R(1100, 580, ball(380, 400, 1, 2), ball(760, 400, 1, 1.6)), gap(100), R(420, 570), gap(100), R(1700, 560, ball(420, 420, 1.05, 1.8), crate(760, 130, 45))] },
    { name: 'Assembly line', look: 'day', map: [R(1700, 600, belt(900, 420, -130), crate(1430, 120, 40)), gap(90), R(1000, 590, belt(120, 320, 150), belt(520, 360, -150)), gap(100), R(420, 580), gap(95), R(1600, 570, belt(140, 420, -160), sign(300, 260, 235), crate(720, 130, 45))] },
    { name: 'The grand tour', look: 'day', map: [R(1300, 600, crate(1000, 150, 45)), gap(100), R(700, 600, crate(270, 110, 45), crate(380, 130, 90)), gap(120), R(880, 560, sign(290, 360, 215), crate(430, 100, 28)), lift(270, 540), R(910, 560, ball(460)), gap(110), R(180, 540), gap(100), R(180, 505), gap(100), R(1500, 540, belt(240, 300, -120), crate(700, 130, 45))] },
    { name: 'Frozen lifts', look: 'snow', map: [R(1300, 640, ICE), lift(320, 520, 0.75), R(700, 640, ICE), gap(12), hoist(330, 640, 440, 0.7), gap(12), R(800, 440, ICE, crate(360, 140, 40)), lift(320, 500, 0.75), R(1300, 440, ICE)] },
    { name: 'Loose tiles', look: 'storm', map: [R(1200, 600), gap(60), tile(300, 600), gap(60), R(620, 590, wind(60, 500, -900)), gap(60), tile(280, 575), gap(60), tile(280, 560), gap(60), R(800, 550, ball(400, 400, 0.95, 1.7)), gap(65), tile(280, 550), gap(65), R(1300, 540, wind(100, 450, 900))] },
    { name: 'Night shift', look: 'night', map: [R(1500, 620, crate(1000, 130, 45), crate(1130, 140, 90)), gap(95), R(760, 620, pad(520, 240, 820)), R(900, 550, sign(330, 300, 235)), lift(400, 540, 0.65), R(900, 550, ball(480, 400, 0.9, 1.6)), gap(60), tile(300, 540), gap(60), R(900, 530, belt(200, 360, -140)), gap(12), hoist(340, 530, 370, 0.65), gap(12), R(1300, 370)] },
    { name: 'The last delivery', look: 'night', map: [R(1500, 620, belt(900, 360, -130)), gap(95), R(700, 610, ICE, crate(350, 130, 40)), gap(65), tile(280, 600), gap(65), R(800, 590, ball(400, 400, 0.85, 1.5)), lift(400, 540, 0.65), R(760, 590, pad(520, 240, 820)), R(1000, 520, wind(150, 600, -650), crate(520, 120, 40)), gap(12), hoist(340, 520, 350, 0.65), gap(12), R(900, 350, sign(320, 320, 230), crate(450, 90, 28)), gap(100), R(420, 390), gap(65), tile(280, 420), gap(65), R(1600, 480, ball(440, 420, 0.9, 1.6), crate(800, 130, 45))] },
  ];

  function make(id) {
    const L = LIST[id] || LIST[0], out = { solids: [], balls: [], winds: [], checkpoints: [150], look: L.look };
    let x = -400, prev = 600, low = 0, end = 0;
    L.map.forEach((s, n) => {
      if (s.t === 'gap') { x += s.w; return; }
      if (s.t === 'lift') { // s.travel is the whole gap; the platform stops 15 short of each side
        const a = x + 15, b = x + s.travel - 15 - s.w; out.solids.push({ kind: 'lift', x: a, y: prev, w: s.w, h: 26, x0: a, x1: b, speed: s.speed, vx: 0 }); x += s.travel; return;
      }
      if (s.t === 'hoist') { out.solids.push({ kind: 'hoist', x, y: s.y0, w: s.w, h: 26, y0: s.y0, y1: s.y1, speed: s.speed }); x += s.w; return; }
      if (s.t === 'tile') { out.solids.push({ kind: 'tile', x, y: s.y, w: s.w, h: 24, y0: s.y, c: 0 }); x += s.w; return; }
      const has = (t) => s.items.some((i) => i.t === t);
      out.solids.push({ kind: 'roof', x, y: s.y, w: s.w, h: 1100, ice: has('ice') });
      if (n && s.w >= 500 && L.map[n - 1].t !== 'roof') out.checkpoints.push(x + 100);
      for (const i of s.items) {
        const at = x + (i.x || 0);
        if (i.t === 'crate') out.solids.push({ kind: 'crate', x: at, y: s.y - i.h, w: i.w, h: i.h, ice: false });
        if (i.t === 'sign') out.solids.push({ kind: 'sign', x: at, y: s.y - i.clear - 60, w: i.w, h: 60 });
        if (i.t === 'belt') out.solids.push({ kind: 'belt', x: at, y: s.y - 14, w: i.w, h: 14, push: i.push });
        if (i.t === 'pad') out.solids.push({ kind: 'pad', x: at, y: s.y - 18, w: i.w, h: 18, power: i.power });
        if (i.t === 'ball') out.balls.push({ px: at, py: s.y - 115 - i.len, len: i.len, r: 38, amp: i.amp, speed: i.speed });
        if (i.t === 'wind') out.winds.push({ x: at, w: i.w, y: s.y, force: i.force });
      }
      x += s.w; prev = s.y; low = Math.max(low, s.y); end = s.y;
    });
    return Object.assign(out, { goal: x - 440, goalY: end, pit: low + 550 });
  }
  return { LIST, make };
});
