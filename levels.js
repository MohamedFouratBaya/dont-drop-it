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
  // More for the other dimensions.
  //   plat(width, y) thin floating platform; sink(width, y) goes down while someone stands on it
  //   blink(width, y, phase) vanishes and comes back; wheel(width, radius, count, speed) platforms on a big turning wheel
  //   warp(distance) a portal near the end of the building before it leads to the start of the one after it
  //   fire/laser(x, width, period, on, phase) burns the cargo while it's on; rise(x, w, height) lifts everyone
  //   meteor(x, period, phase), spin(x, height, length, speed), roll(x, length, period, phase), mine(x, height), ghost(x, height, reach)
  //   tape(x, height) repairs the cargo; GOO is sticky
  const plat = (w, y) => ({ t: 'plat', w, y }), sink = (w, y) => ({ t: 'sink', w, y }), blink = (w, y, ph = 0, period = 5.2, on = 3.7) => ({ t: 'blink', w, y, ph, period, on });
  const wheel = (w, r, n = 3, speed = 0.5) => ({ t: 'wheel', w, r, n, speed }), warp = (w) => ({ t: 'warp', w });
  const fire = (x, w = 80, period = 4.4, on = 1.3, ph = 0) => ({ t: 'zone', type: 'fire', x, w, period, on, ph }), laser = (x, w = 36, period = 4.2, on = 1.4, ph = 0) => ({ t: 'zone', type: 'laser', x, w, period, on, ph });
  const rise = (x, w = 330, h = 420) => ({ t: 'rise', x, w, h }), tape = (x, h = 60) => ({ t: 'tape', x, h });
  const meteor = (x, period = 3, ph = 0) => ({ t: 'mover', type: 'fall', x, period, ph }), spin = (x, h = 330, len = 150, speed = 1.5) => ({ t: 'mover', type: 'spin', x, h, len, speed });
  const roll = (x, len, period = 3.4, ph = 0) => ({ t: 'mover', type: 'roll', x, len, period, ph }), mine = (x, h = 210, speed = 1.2) => ({ t: 'mover', type: 'mine', x, h, speed }), ghost = (x, h = 230, reach = 240, speed = 0.8) => ({ t: 'mover', type: 'ghost', x, h, reach, speed });
  const GOO = { t: 'goo' };
  // The bonus worlds put their own flags, coins and machines where they want them.
  //   mark(x) stand still here and the curtain opens; scales(x) someone on both plates; press(x) hold the cargo level under it
  //   curtain(x), gate(x) shut until the machine before them on the same building is done; bank(x, w, phase) a cardboard crowd that stands up
  //   seesaw(width, y, degrees, deck) tips towards the weight; tracks(width, y) two floors that slide apart; pit(width, depth) a gap with a safe floor in it
  const mark = (x) => ({ t: 'machine', type: 'mark', x }), scales = (x) => ({ t: 'machine', type: 'scales', x }), press = (x) => ({ t: 'machine', type: 'press', x }), bank = (x, w, ph) => ({ t: 'machine', type: 'bank', x, w, ph });
  const curtain = (x) => ({ t: 'door', kind: 'curtain', x, w: 44 }), gate = (x) => ({ t: 'door', kind: 'gate', x, w: 34 });
  const seesaw = (w, y, max = 9, deck = 0) => ({ t: 'seesaw', w, y, max, deck }), tracks = (w, y) => ({ t: 'tracks', w, y }), pit = (w, deep) => ({ t: 'pit', w, deep });
  const flag = (x) => ({ t: 'flag', x }), coin4 = (x) => ({ t: 'coins', x }), gem = (x, h = 215) => ({ t: 'gem', x, h });
  const PLANK = 20, BAY = 470; // width of one strip of a seesaw; a bay is long enough for the longest cargo and a slow crew

  // Each dimension has its own physics. reach: how far computer players dare to jump. deep: how far below the lowest floor you're lost.
  const WORLDS = {
    city: { name: 'City', grav: 1, reach: 160, deep: 550, about: 'Rooftops, cranes and bad weather' },
    hell: { name: 'Hell', grav: 1, reach: 160, deep: 330, about: 'Fire, sinking rocks and falling meteors' },
    space: { name: 'Space', grav: 0.5, reach: 290, deep: 650, thick: 90, about: 'Low gravity, lasers and wormholes' },
    sea: { name: 'Deep sea', grav: 0.55, drag: 0.7, run: 0.9, reach: 240, deep: 600, about: 'Bubbles, currents and mines' },
    candy: { name: 'Candy land', grav: 0.85, reach: 180, deep: 420, about: 'Jelly, caramel and rolling gumballs' },
    dream: { name: 'Nightmare', grav: 0.9, reach: 170, deep: 600, thick: 130, about: 'Ghosts, darkness and vanishing floors' },
    stage: { name: 'Backstage Panic', grav: 1, reach: 160, deep: 550, bonus: true, about: 'Curtains, seesaws and a restless audience' },
    depot: { name: 'Parcel Panic', grav: 1, reach: 160, deep: 550, bonus: true, about: 'Scales, label presses and floors that split' },
  };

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

    { world: 'hell', name: 'Welcome to hell', map: [R(1400, 600, fire(950)), gap(60), sink(330, 600), gap(60), R(1100, 600, fire(330), fire(780, 80, 4.4, 1.3, 2)), gap(90), R(500, 580, tape(250)), gap(60), sink(330, 580), gap(60), R(1400, 580, fire(420), crate(700, 130, 40))] },
    { world: 'hell', name: 'Sinking feeling', map: [R(1200, 600), gap(60), sink(320, 600), gap(60), sink(320, 590), gap(60), sink(320, 580), gap(60), R(560, 570, tape(300, 130)), gap(60), sink(300, 560), gap(60), plat(300, 530), gap(60), sink(300, 520), gap(60), R(900, 520, fire(420)), gap(60), sink(320, 520), gap(60), sink(320, 540), gap(60), R(1300, 540)] },
    { world: 'hell', name: 'Meteor shower', map: [R(1900, 600, meteor(900, 3.2), meteor(1300, 3.2, 1.5)), gap(90), R(1300, 580, meteor(300, 3), fire(620), meteor(950, 3, 1.2)), gap(60), sink(320, 580), gap(60), R(1500, 570, meteor(250, 3.4), tape(520), meteor(700, 3.4, 1.1), meteor(1150, 3.4, 2.2)), gap(90), R(1300, 560, fire(400, 80, 4.4, 1.3, 1))] },
    { world: 'hell', name: "Devil's clock", map: [R(1700, 620, spin(1150)), wheel(310, 210), R(1100, 620, spin(500, 340, 160, -1.4)), gap(90), R(420, 600, tape(200)), gap(12), hoist(330, 600, 400, 0.65), gap(12), R(1500, 400, spin(450), fire(950)), gap(90), R(1300, 420, spin(420, 340, 150, 1.7))] },
    { world: 'hell', name: 'Outrun the inferno', chase: 105, map: [R(1500, 600, crate(1000, 130, 40)), gap(60), sink(330, 600), gap(60), R(1300, 590, fire(450), crate(850, 140, 45)), gap(90), plat(320, 570), gap(80), plat(320, 550), gap(80), R(1300, 550, meteor(400, 3.4), tape(650), fire(950)), gap(60), sink(320, 550), gap(60), R(1000, 550, spin(500)), gap(90), R(1500, 540, crate(400, 130, 45), meteor(800, 3.4))] },

    { world: 'space', name: 'One small step', map: [R(1200, 600), gap(170), R(500, 580), gap(160), plat(360, 540), gap(160), plat(360, 480), gap(160), R(900, 440, crate(400, 150, 80), tape(475, 170)), gap(170), plat(360, 520), gap(170), R(1400, 560, crate(400, 150, 80))] },
    { world: 'space', name: 'Laser hall', map: [R(1900, 600, laser(850), laser(1350, 36, 4.2, 1.4, 2)), gap(160), R(1500, 580, laser(400), crate(720, 130, 80), laser(1080, 36, 4.2, 1.4, 1)), gap(160), plat(380, 540), gap(160), R(1900, 540, laser(400), tape(660), laser(900, 36, 4.2, 1.4, 1.4), laser(1350, 36, 4.2, 1.4, 2.8))] },
    { world: 'space', name: 'Wormholes', map: [R(1500, 600, crate(750, 140, 80)), warp(1400), R(1500, 300, laser(800)), warp(1500), R(1300, 800, meteor(750, 3.6)), gap(190), R(1000, 760, tape(420)), warp(1300), R(1200, 420), gap(200), plat(380, 420), gap(190), R(1400, 440, laser(420))] },
    { world: 'space', name: 'In orbit', map: [R(1300, 600), wheel(400, 230, 3, 0.45), R(800, 600, tape(400)), lift(400, 600, 0.6), R(700, 600), gap(12), hoist(420, 600, 330, 0.6), gap(12), R(900, 330, laser(450)), wheel(400, 230, 3, 0.45), R(1400, 330, meteor(450, 3.6))] },
    { world: 'space', name: 'Black hole', chase: 110, map: [R(1500, 600, crate(1000, 130, 80)), gap(190), R(1000, 580, laser(480)), gap(190), plat(380, 540), gap(190), plat(380, 500), gap(190), R(1300, 500, meteor(450, 3.4), tape(700), laser(950)), warp(1300), R(1300, 700, crate(720, 130, 80)), gap(200), plat(380, 660), gap(200), R(1500, 640, meteor(400, 3.4), meteor(800, 3.4, 1.7))] },

    { world: 'sea', name: 'First dive', map: [R(1500, 700, wind(700, 400, 500), rise(1165, 330, 400)), R(900, 420, wind(300, 400, -450)), gap(170), R(500, 440, tape(250, 140)), gap(180), R(900, 460, crate(420, 150, 80)), gap(170), R(1100, 640, rise(765, 330, 420)), R(1300, 360)] },
    { world: 'sea', name: 'Jellyfish field', map: [R(1300, 650, pad(1020, 260, 780)), R(800, 500, pad(520, 260, 760)), R(800, 350, tape(400)), gap(190), R(800, 520), gap(180), R(800, 560, pad(520, 260, 800)), R(700, 410, wind(150, 400, 450)), gap(190), R(1400, 460, crate(420, 150, 80))] },
    { world: 'sea', name: 'Minefield', map: [R(1800, 600, mine(850, 270), mine(1300, 280, 1.6)), gap(170), R(1100, 580, mine(520, 270, 1.4)), gap(180), plat(380, 560), gap(180), R(1100, 540, tape(250), mine(600, 280, 1.8)), gap(170), R(1600, 540, mine(400, 270), crate(720, 140, 80), mine(1050, 280, 1.5))] },
    { world: 'sea', name: 'The big current', map: [R(1500, 600, wind(700, 500, -450)), gap(110), tile(330, 600), gap(110), tile(330, 590), gap(110), R(1000, 580, wind(200, 600, 500)), wheel(400, 220, 3, 0.36), R(900, 580, tape(300), rise(565, 330, 440)), R(1000, 300, wind(200, 600, -450)), gap(170), R(1400, 360, wind(200, 500, 500), mine(750, 280))] },
    { world: 'sea', name: "Something's behind you", chase: 95, map: [R(1500, 600, crate(1000, 140, 70)), gap(170), R(1000, 580, mine(520, 280)), gap(170), plat(380, 560), gap(170), R(1000, 580, rise(665, 330, 420)), R(900, 330, tape(450)), gap(180), R(1100, 440, wind(300, 500, 600), mine(700, 300)), gap(120), tile(340, 460), gap(110), R(1600, 480, crate(420, 150, 80), mine(900, 290))] },

    { world: 'candy', name: 'Sugar rush', map: [R(1500, 620, pad(700, 240, 520), pad(1100, 240, 640)), gap(100), R(1000, 600, pad(400, 260, 560)), gap(110), plat(320, 570), gap(100), plat(320, 540), gap(100), R(800, 530, tape(400, 150), pad(520, 240, 780)), R(1400, 430, pad(450, 240, 520))] },
    { world: 'candy', name: 'Gumball alley', map: [R(2100, 600, roll(700, 1300, 4.2)), gap(100), R(1300, 590, roll(250, 950, 3.6, 1), tape(1150)), gap(110), R(420, 570), gap(110), R(2000, 560, roll(300, 1100, 3.8))] },
    { world: 'candy', name: 'Sticky situation', map: [R(1500, 600, crate(1000, 140, 40)), gap(90), R(900, 600, GOO), gap(70), R(420, 590), gap(100), R(1000, 580, GOO, sign(420, 300, 230)), gap(70), sink(330, 580), gap(70), R(800, 570, GOO, tape(400)), lift(340, 540, 0.7), R(1400, 570, crate(420, 140, 45))] },
    { world: 'candy', name: 'Lollipop wheels', map: [R(1300, 620), wheel(370, 210, 3, 0.48), R(700, 620, tape(350)), gap(60), plat(300, 610), gap(60), tile(300, 600), gap(60), R(700, 590), wheel(360, 150, 2, 0.6), R(800, 590, pad(500, 260, 780)), R(1400, 490, crate(450, 140, 45))] },
    { world: 'candy', name: 'Layer cake', map: [R(1300, 760, pad(1030, 240, 780)), R(760, 660, pad(500, 240, 780)), R(760, 560, crate(350, 130, 45), tape(415, 110)), gap(12), hoist(330, 560, 330, 0.65), gap(12), R(1200, 330, roll(250, 800, 4)), gap(100), R(700, 350, GOO), gap(70), tile(320, 350), gap(70), R(760, 350, pad(500, 240, 780)), R(1300, 250)] },

    { world: 'dream', name: 'Now you see it', map: [R(1200, 600), gap(70), blink(340, 600), gap(70), R(500, 590), gap(70), blink(340, 580, 1.4), gap(70), blink(340, 570, 0), gap(70), R(700, 560, tape(350)), gap(70), blink(340, 550), gap(70), plat(320, 540), gap(70), blink(340, 530, 2), gap(70), R(1300, 530)] },
    { world: 'dream', name: 'Ghost town', map: [R(1900, 600, ghost(1000)), gap(100), R(1300, 590, ghost(450, 240, 260, 1), crate(850, 140, 45)), gap(70), blink(340, 580), gap(70), R(1200, 570, tape(250), ghost(650, 230, 300, 0.9)), gap(100), R(1500, 560, ghost(420, 240, 240, 1.1), ghost(850, 260, 260, 0.8))] },
    { world: 'dream', name: 'Lights out', dark: true, map: [R(1500, 600, crate(1000, 140, 45)), gap(100), R(700, 590), gap(70), tile(300, 580), gap(70), R(900, 570, sign(320, 320, 220), tape(750)), gap(110), R(420, 550), gap(110), R(900, 540, crate(380, 120, 45), crate(500, 140, 90)), lift(340, 540, 0.65), R(1400, 540, ghost(500))] },
    { world: 'dream', name: 'The clocktower', map: [R(1700, 640, spin(1150, 340, 150, 1.4)), gap(12), hoist(330, 640, 430, 0.65), gap(12), R(1000, 430, spin(500, 340, 160, -1.6)), gap(80), blink(340, 420), gap(80), R(700, 420, tape(350)), wheel(320, 210, 3, 0.5), R(900, 420, ghost(450)), gap(80), blink(340, 410, 1.5), gap(80), R(1300, 400, spin(450, 340, 150, 1.8))] },
    { world: 'dream', name: "Don't look back", dark: true, chase: 100, map: [R(1500, 600, crate(1000, 140, 45)), gap(100), R(900, 590, ghost(450)), gap(80), plat(320, 580), gap(80), plat(320, 560), gap(80), R(1300, 560, crate(500, 140, 45), tape(720)), warp(1200), R(1300, 760, ghost(800)), gap(70), tile(320, 750), gap(70), R(900, 740, spin(450)), gap(100), R(1500, 730, crate(420, 140, 45))] },

    // Bonus levels. New ones go at the end: a level's place in this list is its number in saved links and online rooms.
    { world: 'stage', name: 'Curtain Call', map: [R(2500, 600, coin4(720), mark(1200), curtain(1470), tape(1640), flag(1960)), gap(90), R(2300, 590, gem(-45), coin4(250), mark(850), curtain(1120))] },
    { world: 'stage', name: 'Seesaw Stage', map: [R(1300, 600, coin4(760)), seesaw(BAY * 2, 600, 3.4, 130), R(1150, 600, tape(160), flag(420)), gap(90), seesaw(BAY * 2, 595), R(1500, 640, gem(-985))] },
    { world: 'stage', name: 'Standing Ovation', map: [R(6000, 600, coin4(740), bank(1300, BAY, 0), tape(2000), flag(2300), bank(2800, BAY, 1.7), gem(3035, 235), bank(3900, BAY, 3.4))] },
    { world: 'depot', name: 'Weigh In', map: [R(2500, 600, coin4(720), scales(1200), gate(1480), tape(1640), flag(1960)), gap(90), R(2300, 590, gem(-45), coin4(250), scales(850), gate(1130))] },
    { world: 'depot', name: 'Label Press', map: [R(2400, 600, coin4(720), press(1250), tape(1560), flag(1860)), gap(95), R(2300, 580, gem(-47), press(880), gate(1180))] },
    { world: 'depot', name: 'Split Sorter', map: [R(1300, 600, coin4(760)), tracks(BAY * 2, 600), R(2500, 600, tape(140), flag(400), press(1000), gate(1290), gem(1650, 235)), tracks(BAY * 2, 600), R(1500, 600)] },
  ];
  const MAIN = 40; // the levels that count for the 120 stars and 120 goals
  // The first job: thirty seconds of practice. Nothing breaks, nothing is saved. It isn't in the list, so it has its own number.
  const TRAINING = -1, FIRST = { name: 'First job', world: 'city', look: 'day', safe: true, par: 30, map: [R(1250, 600), pit(64, 28), R(700, 600, flag(170)), pit(130, 165), R(1500, 600, flag(130))] };
  // Seconds to beat for the time goal: a little slower than a good computer crew.
  const PAR = [11, 14, 14, 27, 16, 23, 17, 18, 26, 19, 46, 27, 24, 28, 40, 19, 25, 27, 46, 29, 24, 28, 28, 29, 41, 26, 50, 27, 30, 39, 25, 27, 32, 36, 39, 24, 23, 30, 36, 28, 17, 20, 20, 17, 17, 25];
  LIST.forEach((l, i) => { l.world ??= 'city'; l.look ??= l.world; l.par = PAR[i]; });

  // ---------- endless mode: courses put together from a number, so every computer builds the same one ----------
  const TWISTS = {
    moon: ['Moon gravity', 'Everything falls slower'], ice: ['Freshly mopped', 'Every roof is slippery'], gale: ['Windy day', 'It never stops blowing'], rush: ['Rush hour', 'Something is right behind you'],
    dark: ['Power cut', 'Hope you like the dark'], heavy: ['Extra heavy', 'Someone packed rocks'], wide: ['Extra large', 'The cargo grew'],
  };
  const GEN = 100000, stageId = (seed, stage) => GEN + (seed % 9000) * 100 + Math.min(99, stage), made = new Map();
  function course(id) {
    const stage = (id - GEN) % 100 || 1, seed = (id - GEN) / 100 | 0;
    const dice = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const r = dice(seed * 131 + stage * 7919), int = (a, b) => a + Math.floor(r() * (b - a + 1)), any = (a) => a[Math.floor(r() * a.length)];
    const mix = dice(seed), rest = Object.keys(WORLDS).filter((k) => !WORLDS[k].bonus).slice(1); for (let i = rest.length - 1; i > 0; i--) { const k = Math.floor(mix() * (i + 1)); [rest[i], rest[k]] = [rest[k], rest[i]]; }
    const world = ['city', ...rest][(stage - 1) % 6], G = { city: [80, 105], hell: [70, 92], space: [140, 175], sea: [140, 168], candy: [80, 105], dream: [75, 98] }[world], g = () => gap(int(...G)), floaty = world === 'space' || world === 'sea';
    let y = 600, icy = false; const map = [R(1300, y)], bits = 3 + Math.min(4, stage >> 1), tapeAt = int(0, bits - 1);
    const cross = { // ways to the next building
      gap: () => { map.push(g()); y += any([-20, -10, 0, 10, 20]); }, down: () => { map.push(g()); y += 90; },
      plats: () => { map.push(g(), plat(340, y - 10), g(), plat(340, y - 20), g()); y -= 20; },
      tiles: () => { const k = floaty ? 105 : 60; map.push(gap(k), tile(310, y), gap(k), tile(310, y), gap(k)); },
      sinks: () => map.push(gap(60), sink(330, y), gap(60), sink(330, y), gap(60)), blinks: () => map.push(gap(70), blink(340, y), gap(70), plat(320, y), gap(70), blink(340, y, 1.5), gap(70)),
      lift: () => map.push(floaty ? lift(400, 600, 0.6) : lift(360, 540, 0.65)), up: () => { map.push(gap(12), hoist(340, y, y - 170, 0.65), gap(12)); y -= 170; },
      warp: () => { map.push(warp(1300)); y = int(40, 62) * 10; },
    };
    const extra = { city: ['tiles', 'plats'], hell: ['sinks', 'sinks', 'plats'], space: ['warp', 'plats'], sea: ['plats', 'tiles'], candy: ['sinks', 'plats', 'tiles'], dream: ['blinks', 'blinks', 'warp'] }[world];
    const things = { // obstacles, by world
      city: [(x) => crate(x, 130, 45), (x) => ball(x, 405, 0.9, 1.6), (x) => sign(x - 100, 300, 230), (x) => belt(x - 150, 340, any([-140, 140])), (x) => wind(x - 230, 480, any([-850, 850]))],
      hell: [(x) => fire(x, 80, 4.4, 1.3, int(0, 4)), (x) => meteor(x, 3.4, int(0, 3)), (x) => spin(x, 340, 150, any([-1.5, 1.5])), (x) => crate(x, 130, 40)],
      space: [(x) => laser(x, 36, 4.2, 1.4, int(0, 4)), (x) => crate(x, 130, 80), (x) => meteor(x, 3.6, int(0, 3))],
      sea: [(x) => mine(x, 285, 1.4), (x) => wind(x - 230, 480, any([-450, 450])), (x) => crate(x, 140, 70)],
      candy: [(x) => pad(x - 120, 240, 540), (x) => crate(x, 140, 45), (x) => tape(x, 150), (x) => spin(x, 340, 140, 1.3)],
      dream: [(x) => ghost(x, 245, 240, 0.9), (x) => crate(x, 140, 45), (x) => spin(x, 340, 150, any([-1.4, 1.4]))],
    }[world];
    for (let i = 0; i < bits; i++) {
      const ways = ['gap', 'lift', ...extra, ...extra]; if (y > 520) ways.push('up', 'up'); if (y < 540) ways.push('down', 'down');
      cross[any(ways)](); const w = int(11, 15) * 100, items = [], slots = w > 1300 ? [430, 900] : [int(43, 60) * 10];
      for (const x of slots) if (r() < 0.55 + stage * 0.07) items.push(any(things)(x));
      if (i === tapeAt) items.push(tape(w - 260));
      if (world === 'candy' && r() < 0.2) items.push(GOO); if (world === 'city' && r() < 0.15) items.push(ICE);
      map.push(R(w, y, ...items));
    }
    map.push(g(), R(1300, y));
    let twist = stage > 1 && r() < 0.65 ? any(Object.keys(TWISTS)) : ''; if (floaty && twist === 'moon') twist = 'heavy';
    return { name: 'Delivery ' + stage, world, look: world === 'city' ? any(['day', 'dusk', 'storm', 'night']) : world, map, twist, stage, dark: twist === 'dark', chase: twist === 'rush' ? 90 : 0 };
  }
  function info(id) {
    if (id === TRAINING) return FIRST;
    if (!(id >= GEN && id < GEN + 900000)) return LIST[id];
    if (!made.has(id)) { if (made.size > 20) made.clear(); made.set(id, course(id)); }
    return made.get(id);
  }

  // Coins: rows along the roofs, and now and then a gem down in a gap for someone brave enough to hang there.
  function coins(out) {
    if (out.placed) return out.placed.sort((a, b) => a.x - b.x);
    const list = [], roofs = out.solids.filter((s) => s.kind === 'roof'); let k = 0;
    for (const s of roofs) for (let x = Math.max(s.x + 170, 560); x < Math.min(s.x + s.w - 170, out.goal - 150); x += 640, k++) for (let i = 0; i < 3; i++) {
      const at = x + i * 62, top = Math.min(s.y, ...out.solids.filter((q) => ['crate', 'pad', 'belt'].includes(q.kind) && at > q.x - 20 && at < q.x + q.w + 20).map((q) => q.y));
      if (at < s.x + s.w - 60) list.push({ x: at, y: top - (k % 3 === 1 ? 135 + (i === 1 ? 22 : 0) : 42) });
    }
    let n = 0; for (let i = 1; i < roofs.length; i++) { const a = roofs[i - 1], b = roofs[i], w = b.x - a.x - a.w; if (w > 60 && w < 200 && n++ % 2 === 0) list.push({ x: a.x + a.w + w / 2, y: Math.max(a.y, b.y) + 62, gem: true }); }
    return list.sort((a, b) => a.x - b.x);
  }

  function make(id) {
    const L = info(id) || LIST[0], K = WORLDS[L.world], out = { solids: [], balls: [], winds: [], zones: [], portals: [], tapes: [], machines: [], checkpoints: [150], safe: !!L.safe, placed: K.bonus || L.safe ? [] : null, look: L.look, world: L.world, twist: L.twist || '', dark: !!L.dark, chaseSpeed: L.chase || 0, grav: K.grav * (L.twist === 'moon' ? 0.65 : 1), drag: K.drag || 0, run: K.run || 1, reach: K.reach };
    let from = null, x = -400, prev = 600, low = 0, end = 0;
    L.map.forEach((s, n) => {
      if (s.t === 'gap') { x += s.w; return; }
      if (s.t === 'lift') { // s.travel is the whole gap; the platform stops 15 short of each side
        const a = x + 15, b = x + s.travel - 15 - s.w; out.solids.push({ kind: 'lift', x: a, y: prev, w: s.w, h: 26, x0: a, x1: b, speed: s.speed, vx: 0 }); x += s.travel; return;
      }
      if (s.t === 'hoist') { out.solids.push({ kind: 'hoist', x, y: s.y0, w: s.w, h: 26, y0: s.y0, y1: s.y1, speed: s.speed }); x += s.w; return; }
      if (s.t === 'tile') { out.solids.push({ kind: 'tile', x, y: s.y, w: s.w, h: 24, y0: s.y, c: 0 }); x += s.w; return; }
      if (s.t === 'plat') { out.solids.push({ kind: 'plat', x, y: s.y, w: s.w, h: 26 }); x += s.w; prev = s.y; return; }
      if (s.t === 'sink') { out.solids.push({ kind: 'sink', x, y: s.y, w: s.w, h: 60, y0: s.y, c: 0 }); x += s.w; return; }
      if (s.t === 'blink') { out.solids.push({ kind: 'blink', x, y: s.y, w: s.w, h: 26, y0: s.y, period: s.period, on: s.on, ph: s.ph }); x += s.w; return; }
      if (s.t === 'wheel') {
        const cx = x + 12 + s.r + s.w / 2; for (let i = 0; i < s.n; i++) out.solids.push({ kind: 'wheel', x: cx, y: prev, w: s.w, h: 26, cx, cy: prev, r: s.r, a: i * Math.PI * 2 / s.n, speed: s.speed, vx: 0 });
        x += s.r * 2 + s.w + 24; return;
      }
      if (s.t === 'pit') { out.solids.push({ kind: 'deck', x: x - 30, y: prev + s.deep, w: s.w + 60, h: 60, deep: s.deep }); x += s.w; return; }
      if (s.t === 'seesaw') { // many narrow strips, so feet and cargo can stand on a slope
        const m = { type: 'seesaw', x: x + s.w / 2, y: s.y, w: s.w, max: s.max * Math.PI / 180, deck: s.deck, c: 0, d: 0 }; out.machines.push(m);
        for (let q = 0; q < s.w; q += PLANK) out.solids.push({ kind: 'plank', x: x + q, y: s.y, w: PLANK, h: 24, m, off: q + PLANK / 2 - s.w / 2 });
        if (s.deck) out.solids.push({ kind: 'deck', x: x - 30, y: s.y + s.deck, w: s.w + 60, h: 60 });
        x += s.w; prev = s.y; return;
      }
      if (s.t === 'tracks') {
        const m = { type: 'tracks', x: x + s.w / 2, y: s.y, w: s.w, c: 0, d: 0 }; out.machines.push(m);
        for (const k of [-1, 1]) out.solids.push({ kind: 'slab', x: k < 0 ? x : m.x, y: s.y, w: s.w / 2, h: 200, x0: k < 0 ? x : m.x, m, k, vx: 0 });
        out.solids.push({ kind: 'hatch', x: m.x - 34, y: s.y, w: 68, h: 130, y0: s.y, m }); x += s.w; prev = s.y; return;
      }
      if (s.t === 'warp') { from = { x: x - 250, y: prev }; x += s.w; return; }
      const has = (t) => s.items.some((i) => i.t === t);
      out.solids.push({ kind: 'roof', x, y: s.y, w: s.w, h: K.thick || 1100, ice: has('ice') || L.twist === 'ice', slow: has('goo') });
      if (L.twist === 'gale' && n) out.winds.push({ x, w: s.w, y: s.y, force: L.stage % 2 ? 420 : -420 });
      if (from) { out.portals.push({ ...from, tx: x + 330, ty: s.y }); from = null; }
      if (n && !out.placed && s.w >= 500 && L.map[n - 1].t !== 'roof') out.checkpoints.push(x + (L.map[n - 1].t === 'warp' ? 330 : 100));
      for (const i of s.items) {
        const at = x + (i.x || 0);
        if (i.t === 'crate') out.solids.push({ kind: 'crate', x: at, y: s.y - i.h, w: i.w, h: i.h, ice: false });
        if (i.t === 'sign') out.solids.push({ kind: 'sign', x: at, y: s.y - i.clear - 60, w: i.w, h: 60 });
        if (i.t === 'belt') out.solids.push({ kind: 'belt', x: at, y: s.y - 14, w: i.w, h: 14, push: i.push });
        if (i.t === 'pad') out.solids.push({ kind: 'pad', x: at, y: s.y - 18, w: i.w, h: 18, power: i.power });
        if (i.t === 'ball') out.balls.push({ px: at, py: s.y - 115 - i.len, len: i.len, r: 38, amp: i.amp, speed: i.speed });
        if (i.t === 'mover') {
          if (i.type === 'spin') for (const k of [0.45, 1]) for (const a of [0, Math.PI]) out.balls.push({ type: 'spin', px: at, py: s.y - i.h - 40, len: i.len * k, a, r: 22, speed: i.speed, end: k === 1 });
          if (i.type === 'fall') out.balls.push({ type: 'fall', px: at, py: s.y, r: 30, period: i.period, ph: i.ph });
          if (i.type === 'roll') out.balls.push({ type: 'roll', px: at, py: s.y - 24, len: i.len, r: 24, period: i.period, ph: i.ph }, { type: 'roll', px: at, py: s.y - 24, len: i.len, r: 24, period: i.period, ph: i.ph + i.period / 2 });
          if (i.type === 'mine') out.balls.push({ type: 'mine', px: at, py: s.y - i.h, floor: s.y, r: 30, speed: i.speed });
          if (i.type === 'ghost') out.balls.push({ type: 'ghost', px: at, py: s.y - i.h, len: i.reach, r: 32, speed: i.speed });
        }
        if (i.t === 'machine') { const m = { type: i.type, x: at, y: s.y, w: i.w || 0, ph: i.ph || 0, c: 0, d: 0 }; out.machines.push(m); if (i.type === 'bank') out.solids.push({ kind: 'bank', x: at, y: s.y + 1, w: i.w, h: 40, y0: s.y, m }); }
        if (i.t === 'door') out.solids.push({ kind: i.kind, x: at, y: s.y - 620, w: i.w, h: 620, y0: s.y - 620, m: out.machines.at(-1) });
        if (i.t === 'flag') out.checkpoints.push(at);
        if (i.t === 'coins') for (let k = 0; k < 4; k++) out.placed.push({ x: at + k * 62, y: s.y - 42 });
        if (i.t === 'gem') out.placed.push({ x: at, y: s.y - i.h, gem: true });
        if (i.t === 'zone') out.zones.push({ type: i.type, x: at, w: i.w, y: s.y, h: i.type === 'laser' ? 520 : 330, period: i.period, on: i.on, ph: i.ph });
        if (i.t === 'rise') out.winds.push({ x: at, w: i.w, y: s.y, h: i.h, force: 0, up: 1 });
        if (i.t === 'tape') out.tapes.push({ x: at, y: s.y - i.h });
        if (i.t === 'wind') out.winds.push({ x: at, w: i.w, y: s.y, force: i.force });
      }
      x += s.w; prev = s.y; low = Math.max(low, s.y); end = s.y;
    });
    Object.assign(out, { goal: x - 440, goalY: end, pit: low + K.deep, brink: low + Math.max(100, K.deep - 450) });
    out.coins = coins(out); return out;
  }
  return { LIST, MAIN, TRAINING, WORLDS, TWISTS, info, stageId, make };
});
