// Don't Drop It: game rules and physics. No drawing here, so it can also run in Node for tests.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./levels.js'));
  else root.Sim = make(root.Levels);
})(this, function (Levels) {
  const DT = 1 / 240, G = 1900;
  // Movement feel. Speeds are pixels per second; the *_G values are gravity in each part of a jump.
  const RUN = 310, JUMP = 640, JUMP_HOLD = 0.07, KICK = 610;
  const START = 4200, TURN = 6500, STOP = 5200, DRAGGED = 500, AIR = 3000;
  const RISE_G = 1750, CUT_G = 4200, TOP_G = 1150, FALL_G = 2500, MAX_FALL = 1150;
  const COYOTE = 0.1, EARLY = 0.13; // jump still works this long after a ledge, or before landing
  const SLACK = 14, STEP = 30; // arm slack before you feel a tug; ledges you walk straight up
  const GRIP_K = 600, GRIP_C = 16, HANG_LIMIT = 3, REACH = 95;
  const PW = 28, PH = 46;

  // m: weight, frag: how easily it breaks, bounce: how much it bounces, sail: how hard wind pushes it
  // quirk: what makes it awkward (see quirks() below)
  const CARGO = {
    piano: { name: 'Piano', w: 170, h: 84, m: 0.9, frag: 1, bounce: 0.12 },
    bear: { name: 'Sleeping bear', w: 180, h: 70, m: 1.05, frag: 0.6, bounce: 0.5 },
    cake: { name: 'Wedding cake', w: 132, h: 118, m: 0.6, frag: 1.3, bounce: 0.02 },
    tank: { name: 'Fish tank', w: 166, h: 92, m: 1, frag: 1.15, bounce: 0.05, quirk: 'leak' },
    washer: { name: 'Washing machine', w: 128, h: 112, m: 1.05, frag: 0.7, bounce: 0.15, quirk: 'shake' },
    balloon: { name: 'Dino balloon', w: 180, h: 110, m: 0.4, frag: 1, bounce: 0.6, sail: 1.7, float: 0.3, quirk: 'float' },
    fireworks: { name: 'Fireworks', w: 150, h: 84, m: 0.75, frag: 0.9, bounce: 0.1, quirk: 'bang' },
    statue: { name: 'Gold statue', w: 150, h: 122, m: 1.35, frag: 0.55, bounce: 0 },
    cow: { name: 'Nervous cow', w: 178, h: 96, m: 1.1, frag: 0.65, bounce: 0.3, quirk: 'kick' },
    drawers: { name: 'Runaway drawers', w: 160, h: 104, m: 1.15, frag: 0.85, bounce: 0.08, quirk: 'slide' },
    lamp: { name: 'Shy chandelier', w: 156, h: 112, m: 0.8, frag: 1.22, bounce: 0.04, quirk: 'swing' },
    book: { name: 'Pop-up book', w: 168, h: 58, m: 0.72, frag: 1.05, bounce: 0.2, quirk: 'popup' },
    cat: { name: 'Cat taxi', w: 164, h: 92, m: 0.96, frag: 0.9, bounce: 0.15, quirk: 'cat' },
    squeeze: { name: 'The accordion', w: 156, h: 88, m: 0.88, frag: 0.82, bounce: 0.3, quirk: 'squeeze' },
  };

  // Endless mode upgrades. A game gets a list with how many of each the crew has.
  const PERKS = ['shoes', 'springs', 'wrap', 'grip', 'chute', 'tape', 'magnet', 'steady', 'tips'];

  // Everything that changes during play, so a game can be sent to other computers and restored.
  const PF = ['x', 'y', 'vx', 'vy', 'grip', 'ramp', 'hang', 'ground', 'hold', 'jWas', 'gWas', 'coyote', 'early', 'kick', 'tired', 'rising', 'carry', 'face', 'walk', 'blame', 'falls', 'slips', 'pushing', 'skid', 'alone', 'solo', 'ice', 'slow', 'bot', 'coins', 'cWas', 'jt', 'lt', 'air', 'stand', 'resT', 'resSup', 'resOk', 'resMax'];
  const FLAGS = new Set(['ground', 'rising', 'pushing', 'skid', 'ice', 'slow', 'bot']);
  const OF = ['x', 'y', 'vx', 'vy', 'a', 'va', 'flip', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']; // s0 to s7: what a fussy cargo is up to, see quirks()
  const GF = ['t', 'time', 'health', 'check', 'hitCool', 'drops', 'chase', 'got', 'callT', 'callBy', 'saves', 'saver', 'saved', 'saveLeft', 'syncs', 'syncBest', 'syncT', 'rec', 'nB', 'tB', 'nJ', 'tJ', 'nK', 'nL', 'nC'];
  const STATES = ['play', 'won', 'smashed'];
  const num = (v) => Math.round((Number(v) || 0) * 1000) / 1000;
  const CALL_LEAD = 0.12, CALL = 0.9, CALL_REST = 2; // the jump call: a short lead for slow connections, the count itself, the pause after it
  const DEG = Math.PI / 180, TOWER = 60, DRAWER = 0.22; // how far the book pops up, and how far a drawer slides (part of the width)
  const BANK = [0.85, 0.3, 0.65, 0.3, 3.1], BANK_T = BANK.reduce((a, b) => a + b), BANK_H = PH * 0.45; // audience: flash, rise, cheer, sit, rest
  const SPLIT = [0.8, 0.65, 0.55, 0.8, 1.4], SPLIT_T = SPLIT.reduce((a, b) => a + b); // sliding floors: arrows, open, hold, close, rest
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const bankUp = (t) => { let k = t % BANK_T - BANK[0]; if (k < 0) return 0; if (k < BANK[1]) return ease(k / BANK[1]); k -= BANK[1] + BANK[2]; return k < 0 ? 1 : ease(1 - k / BANK[3]); };
  const splitAt = (c) => { let k = c - SPLIT[0]; if (k < 0) return 0; if (k < SPLIT[1]) return ease(k / SPLIT[1]); k -= SPLIT[1] + SPLIT[2]; return k < 0 ? 1 : ease(1 - k / SPLIT[3]); };
  const TILE_HOLD = 1.1, TILE_BACK = 4; // seconds a tile holds after the first step, and until it's back
  const between = (a, b, s, t) => a + (b - a) * (0.5 - 0.5 * Math.max(-1, Math.min(1, 1.5 * Math.cos(t * s.speed)))); // waits at each side

  class Game {
    constructor({ players = 2, bots = [], cargo = 'piano', auto = false, level = 0, perks = [], health = 100, mirror = false } = {}) {
      Object.assign(this, Levels.make(level)); this.level = level; this.tiles = this.solids.filter((s) => s.kind === 'tile' || s.kind === 'sink');
      this.n = players; this.auto = auto; this.cargo = cargo; this.mirror = !!mirror;
      this.perks = Object.fromEntries(PERKS.map((k, i) => [k, Math.max(0, Math.min(9, perks?.[i] | 0))])); this.hangLimit = HANG_LIMIT + this.perks.grip * 1.2; this.coins.forEach((q) => { q.got = false; });
      const c = CARGO[cargo];
      this.obj = { w: c.w * (1 + 0.3 * (players - 2)) * (this.twist === 'wide' ? 1.2 : 1), h: c.h, m: c.m * (this.twist === 'heavy' ? 1.25 : 1), frag: c.frag, bounce: c.bounce, sail: c.sail || 1, float: c.float || 1, quirk: c.quirk };
      this.obj.I = this.obj.m * (this.obj.w ** 2 + this.obj.h ** 2) / 12 * 1.3;
      this.players = Array.from({ length: players }, (_, i) => ({
        i, bot: bots.includes(i), in: { l: 0, r: 0, j: 0, g: 0 }, blame: 0, falls: 0, slips: 0, coins: 0, hangTime: 0, face: 1, walk: 0,
      }));
      this.t = 0; this.time = 0; this.health = Math.max(1, Math.min(100, Number(health) || 100)); this.check = 0; this.state = 'play'; this.events = []; this.hitCool = 0; this.drops = 0; this.got = 0; // got: which tape rolls are used up
      this.callT = -9; this.callBy = -1; // who counted down to a jump, and when
      this.saves = 0; this.saver = this.saved = -1; this.saveLeft = 9; this.syncs = 0; this.syncBest = 9; this.syncT = 0; // the best rescue, and the best landing together
      this.rec = this.nB = this.nJ = this.nK = this.nL = this.nC = 0; this.tB = this.tJ = -9; // recoveries, bounces, jumps, knocks, let-gos, calls
      this.spawn();
    }

    spawn() {
      this.chase = this.checkpoints[this.check] - 850;
      const x = this.checkpoints[this.check], y = this.floorAt(x);
      const o = this.obj;
      Object.assign(o, { x, y: y - PH - 8 - o.h / 2, vx: 0, vy: 0, a: 0, va: 0, flip: false, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0 });
      for (const m of this.machines) { if (!m.d || m.type === 'seesaw') m.c = m.d = 0; if (m.type === 'tracks') m.c = 0; }
      for (const p of this.players) {
        const s = this.mirror ? this.n - 1 - p.i : p.i;
        Object.assign(p, { jt: -9, lt: -9, air: 0, stand: 0, resT: 0, resSup: 0, resOk: 0, resMax: 0, cWas: 1 });
        Object.assign(p, { x: x + this.slotX(s), y, vx: 0, vy: 0, grip: s, ramp: 1, hang: 0, ground: true, hold: 0, jWas: 1, gWas: 1 });
      }
    }

    // which coins are gone, 30 to a number
    purse() { const a = []; this.coins.forEach((q, i) => { a[i / 30 | 0] = (a[i / 30 | 0] || 0) | (q.got ? 1 << i % 30 : 0); }); return a; }
    save() {
      return [GF.map((k) => num(this[k])).concat(STATES.indexOf(this.state), this.tiles.map((s) => num(s.c)), this.machines.flatMap((m) => [num(m.c), num(m.d)]), this.purse()), OF.map((k) => num(this.obj[k])),
        ...this.players.map((p) => PF.map((k) => num(p[k])).concat(p.in.l | p.in.r << 1 | p.in.j << 2 | p.in.g << 3 | (p.in.c || 0) << 4, num(p.in.s || 1)))];
    }
    // Data from another computer: anything that isn't the right shape is ignored.
    load(d) {
      if (!Array.isArray(d) || d.length !== this.n + 2 || !d.every((a) => Array.isArray(a) && a.every(Number.isFinite))) return false;
      if (d[0].length !== GF.length + 1 + this.tiles.length + this.machines.length * 2 + Math.ceil(this.coins.length / 30) || d[1].length !== OF.length || d.slice(2).some((a) => a.length !== PF.length + 2)) return false;
      GF.forEach((k, i) => { this[k] = d[0][i]; }); this.state = STATES[d[0][GF.length]] || 'play';
      OF.forEach((k, i) => { this.obj[k] = d[1][i]; }); this.obj.flip = !!this.obj.flip;
      this.players.forEach((p, n) => {
        const a = d[n + 2]; PF.forEach((k, i) => { p[k] = FLAGS.has(k) ? !!a[i] : a[i]; });
        const b = a[PF.length]; p.in = { l: b & 1, r: b >> 1 & 1, j: b >> 2 & 1, g: b >> 3 & 1, c: b >> 4 & 1, s: a[PF.length + 1] };
      });
      this.tiles.forEach((s, i) => { s.c = d[0][GF.length + 1 + i]; });
      const at = GF.length + 1 + this.tiles.length; this.machines.forEach((m, i) => { m.c = d[0][at + i * 2]; m.d = d[0][at + i * 2 + 1]; });
      this.coins.forEach((q, i) => { q.got = !!(d[0][at + this.machines.length * 2 + (i / 30 | 0)] >> i % 30 & 1); });
      this.moveSolids();
      return true;
    }

    moveSolids(dt) {
      for (const s of this.solids) {
        if (s.kind === 'lift') { const nx = between(s.x0, s.x1, s, this.t); s.vx = dt ? (nx - s.x) / dt : s.vx; s.x = nx; }
        if (s.kind === 'hoist') s.y = between(s.y0, s.y1, s, this.t);
        if (s.kind === 'sink') { if (dt) s.c = Math.max(0, Math.min(500, s.c + (s.on ? 62 : -80) * dt)); s.on = false; s.y = s.y0 + s.c; }
        if (s.kind === 'blink') { const k = (this.t + s.ph) % s.period; s.left = s.on - k; s.y = s.left > 0 ? s.y0 : s.y0 + 5000; s.soon = s.left < 1; }
        if (s.kind === 'wheel') { const a = s.a + this.t * s.speed; s.x = s.cx + Math.cos(a) * s.r - s.w / 2; s.y = s.cy + Math.sin(a) * s.r; s.vx = -Math.sin(a) * s.r * s.speed; }
        if (s.kind === 'curtain' || s.kind === 'gate') s.y = s.m.d >= (s.m.type === 'press' ? 0.6 : 0.001) ? s.y0 + 5000 : s.y0; // out of the way at once; only the drawing slides
        if (s.kind === 'plank') s.y = s.m.y + s.off * Math.tan(s.m.c);
        if (s.kind === 'bank') { const k = bankUp(this.t + s.m.ph); s.y = s.y0 + (k > 0 ? -BANK_H * k : 1); }
        if (s.kind === 'slab') { const g = this.split() / 2; s.x = s.x0 + s.k * g * splitAt(s.m.c); s.vx = s.m.c ? s.k * g * (splitAt(s.m.c) - splitAt(Math.max(0, s.m.c - DT))) / DT : 0; }
        if (s.kind === 'hatch') { const k = s.m.c - SPLIT[0] - SPLIT[1]; s.y = s.y0 + 58 * (k < 0.2 ? splitAt(s.m.c) : 1 - ease((k - 0.2) / 0.33)); } // it lifts you out before the floors close
        if (s.kind === 'tile') { if (s.c && dt) s.c += dt; if (s.c > TILE_BACK) s.c = 0; s.y = s.c > TILE_HOLD ? s.y0 + 5000 : s.y0; }
      }
    }

    split() { return Math.min(this.obj.w * 0.25, 36); } // how far the sliding floors go: never more than half of what your arms allow
    plates(m) { const a = this.obj.w * 0.42; return [m.x - a, m.x + a]; } // the two scales sit under the outside movers
    get plate() { return Math.max(32, this.obj.w * 0.2); }

    // The bonus worlds' machines. c is a timer (or a seesaw's angle), d is how long ago it was done.
    machinery() {
      const o = this.obj, held = this.players.some((p) => p.grip >= 0), tilt = Math.abs(Math.atan2(Math.sin(o.a), Math.cos(o.a)));
      for (const m of this.machines) {
        if (m.type === 'bank') { if (this.t > DT * 2 && Math.abs(o.x - m.x - m.w / 2) < 900) { const a = (this.t + m.ph) % BANK_T, b = (this.t - DT + m.ph) % BANK_T; if (b > a) this.emit('cue', m.x + m.w / 2, m.y); if (a >= BANK[0] && b < BANK[0]) this.emit('cheer', m.x + m.w / 2, m.y); } continue; }
        if (m.type === 'seesaw') {
          let sum = 0; for (const p of this.players) if (p.ground && Math.abs(p.x - m.x) < m.w / 2 && Math.abs(p.y - m.y - (p.x - m.x) * Math.tan(m.c)) < 8) sum += (p.x - m.x) / (m.w / 2);
          const want = Math.max(-1, Math.min(1, sum / this.n * 1.5)) * m.max; m.c += (want - m.c) * (1 - Math.exp(-2.4 * DT)); continue;
        }
        if (m.type === 'tracks') {
          if (m.c) { m.c += DT; if (m.c > SPLIT_T) m.c = 0; continue; }
          const on = (k) => this.players.some((p) => p.ground && Math.abs(p.y - m.y) < 6 && (p.x - m.x) * k > 0 && (p.x - m.x) * k < m.w / 2);
          if (on(-1) && on(1)) { m.c = DT; this.emit('split', m.x, m.y); } continue;
        }
        if (m.d) { m.d = Math.min(9, m.d + DT); continue; }
        let ok = false, need = 0.55;
        if (m.type === 'mark') ok = held && Math.abs(o.x - m.x) < 62 && Math.abs(o.vx) < 0.15 * RUN * this.run;
        if (m.type === 'press') { need = 0.45; ok = held && Math.abs(o.x - m.x) < 62 && tilt < 10 * DEG; }
        if (m.type === 'scales') { need = 0.35; ok = this.plates(m).every((x) => this.players.some((p) => p.ground && Math.abs(p.x - x) < this.plate && Math.abs(p.y - m.y) < 6)); }
        const was = Math.floor(m.c / need * 3); m.c = ok ? m.c + DT : Math.max(0, m.c - DT * 2);
        if (ok && Math.floor(m.c / need * 3) > was && m.c < need) this.emit('tick', m.x, m.y, was);
        if (m.c >= need) { m.c = need; m.d = DT; this.emit(m.type === 'press' ? 'stamp' : m.type === 'mark' ? 'curtain' : 'gate', m.x, m.y); }
      }
    }
    get labels() { return this.machines.reduce((a, m) => a + (m.type === 'press' && m.d ? 1 : 0), 0); }

    hot(z, t = this.t) { return (t + z.ph) % z.period < z.on; } // is this fire or laser on?

    floorAt(x) { return Math.min(...this.solids.filter((s) => s.kind === 'roof' && x > s.x && x < s.x + s.w).map((s) => s.y)); }
    slotX(s) { return (-0.42 + 0.84 * s / (this.n - 1)) * this.obj.w * (this.obj.quirk === 'squeeze' ? 1 + this.obj.s0 : 1); }
    anchor(s) {
      const o = this.obj, f = o.flip ? -1 : 1, lx = this.slotX(s) * f, ly = o.h / 2 * f;
      const c = Math.cos(o.a), n = Math.sin(o.a);
      return { rx: lx * c - ly * n, ry: lx * n + ly * c };
    }
    emit(type, x, y, v = 0, who = -1) { this.events.push({ type, x, y, v, who }); }

    freeAnchor(p) {
      let best = null;
      for (let s = 0; s < this.n; s++) {
        if (this.players.some((q) => q.grip === s)) continue;
        const a = this.anchor(s), d = Math.hypot(this.obj.x + a.rx - p.x, this.obj.y + a.ry - (p.y - PH / 2));
        if (!best || d < best.d) best = { s, d, x: this.obj.x + a.rx };
      }
      return best;
    }

    toggleGrip(p) {
      if (p.grip >= 0) { p.grip = -1; this.nL++; this.emit('letgo', p.x, p.y - PH, 0, p.i); return; }
      if (p.tired > 0) return; // just slipped: no instant re-grab
      if (!this.players.some((q) => q.grip >= 0)) this.obj.flip = Math.cos(this.obj.a) < 0;
      const a = this.freeAnchor(p);
      if (a && a.d < REACH) { p.grip = a.s; p.ramp = 0; p.hang = 0; this.emit('grab', p.x, p.y - PH, 0, p.i); }
    }

    damage(v, x, y, src) {
      if (this.hitCool > 0 || v < 150) return;
      this.hitCool = 0.22;
      const d = Math.min(45, (v - 150) * 0.045 * this.obj.frag) * 0.85 ** this.perks.wrap;
      this.hurt(d); this.nK++; this.emit(src, x, y, d);
      if (this.obj.quirk === 'bang' && d > 5) { // a hard knock sets off a rocket
        this.obj.vy -= 330; this.obj.va += (x < this.obj.x ? 1 : -1) * 0.7; this.emit('bang', x, y, d);
      }
    }
    hurt(d) {
      if (this.safe) return; // practice: nothing breaks
      this.health = Math.max(0, this.health - d);
      // Whoever wasn't pulling their weight gets most of the blame.
      const w = this.players.map((p) => 0.25 + (p.grip < 0 ? 2 : 0) + (p.ground ? 0 : 0.9) + p.hang);
      const sum = w.reduce((a, b) => a + b, 0);
      this.players.forEach((p, i) => { p.blame += d * w[i] / sum; });
      if (this.health <= 0 && this.state === 'play') { this.state = 'smashed'; this.emit('smash', this.obj.x, this.obj.y); }
    }

    quirks() { // the cargo's own bad habits; returns extra turning force
      const o = this.obj, tilt = Math.atan2(Math.sin(o.a), Math.cos(o.a));
      if (o.quirk === 'shake') { // spin cycle: a few seconds of rattling, then a rest
        const k = Math.max(0, Math.sin(this.t * 0.9)); o.vx += Math.sin(this.t * 41) * 900 * k * DT; return Math.sin(this.t * 34) * 26 * k * o.I;
      }
      if (o.quirk === 'kick') { // every few seconds the cow has had enough
        const n = Math.floor(this.t / 3.6); if (n !== Math.floor((this.t - DT) / 3.6)) { o.vy -= 210; o.va += n % 2 ? 0.9 : -0.9; this.emit('moo', o.x, o.y); }
      }
      if (o.quirk === 'leak' && Math.abs(tilt) > 0.5 && this.players.some((p) => p.grip >= 0)) this.hurt(3.5 * DT); // water pours out when it tips
      return this[o.quirk] ? this[o.quirk](o, tilt) : 0;
    }

    // Drawers. Stop dead from a run and one slides out the way you were going. Hold it level and it goes back in.
    // s0 how far out, s1 which way, s2 when you last ran, s3 stage (0 shut, 1 rattling, 2 out, 3 closing), s4 timer, s5 which drawer, s6 has hit a wall, s7 time held level
    slide(o, tilt) {
      const run = RUN * this.run, v = Math.abs(o.vx);
      if (!o.s3) {
        if (v > 0.65 * run) { o.s2 = this.t; o.s1 = Math.sign(o.vx); }
        else if (o.s2 > 0 && this.t - o.s2 < 0.25 && v < 0.2 * run) { o.s3 = 1; o.s4 = 0; this.emit('rattle', o.x, o.y); }
      } else if (o.s3 === 1) { o.s4 += DT; if (o.s4 > 0.2) { o.s3 = 2; o.s6 = o.s7 = 0; this.emit('slide', o.x + o.s1 * o.w / 2, o.y); } }
      else if (o.s3 === 2) {
        o.s0 = Math.min(1, o.s0 + DT / 0.35); o.s7 = Math.abs(tilt) < 8 * DEG && o.s0 === 1 ? o.s7 + DT : 0; if (o.s7 > 0.55) o.s3 = 3;
        const lx = o.s1 * o.w * (0.5 + DRAWER * o.s0), ly = [-0.24, 0.05, 0.33][o.s5] * o.h, c = Math.cos(o.a), n = Math.sin(o.a), x = o.x + lx * c - ly * n, y = o.y + lx * n + ly * c;
        if (!o.s6 && o.s0 > 0.3 && this.solids.some((s) => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h)) { o.s6 = 1; o.s3 = 3; o.vx -= o.s1 * 90; this.damage(240, x, y, 'hit'); }
      } else { o.s0 = Math.max(0, o.s0 - DT / 0.35); if (!o.s0) { o.s3 = 0; o.s2 = 0; o.s5 = (o.s5 + 1) % 3; this.emit('shut', o.x, o.y); } }
      return o.s1 * o.s0 * o.w * 0.06 * o.m * G * this.grav * Math.cos(tilt);
    }
    // Chandelier. Its crystals swing when you speed up or stop. Turn back at the wrong moment and they knock together.
    // s0 angle, s1 its speed, s2 smoothed speed of the cargo, s3 has knocked, s4 has tinkled
    swing(o, tilt) {
      const pull = (o.vx - o.s2) / 0.05; o.s2 += pull * DT;
      o.s1 += (-33 * o.s0 - 1.1 * o.s1 - pull * 0.0033) * DT; o.s0 += o.s1 * DT; const k = Math.abs(o.s0);
      if (k > 26 * DEG) { o.s0 = Math.sign(o.s0) * 26 * DEG; o.s1 *= -0.2; }
      if (k > 13 * DEG && !o.s4) { o.s4 = 1; this.emit('tinkle', o.x, o.y); }
      if (k > 20 * DEG && !o.s3) { o.s3 = 1; this.hurt(3); this.emit('clink', o.x, o.y + o.h * 0.2); }
      if (k < 8 * DEG) o.s3 = o.s4 = 0;
      return Math.sin(o.s0) * o.w * 0.05 * o.m * G * this.grav;
    }
    // Pop-up book. Jump together and a castle unfolds and carries you like a parachute. It folds when you land.
    // s0 how far open, s1 stage (0 shut, 1 open, 2 folding), s2 has bent under something, s3 time everyone has stood
    popup(o) {
      const held = this.players.filter((p) => p.grip >= 0), last = Math.max(...held.map((p) => p.jt));
      if (!o.s1 && held.length > 1 && held.every((p) => !p.ground) && this.t - last < 0.06 && last - Math.min(...held.map((p) => p.jt)) < 0.18) { o.s1 = 1; o.s2 = o.s3 = 0; this.emit('rustle', o.x, o.y - o.h / 2); }
      if (o.s1 === 1) {
        o.s0 = Math.min(1, o.s0 + DT / 0.35); o.s3 = held.length && held.every((p) => p.ground) ? o.s3 + DT : 0; if (o.s3 > 0.08) o.s1 = 2;
        const up = o.h / 2 + TOWER * o.s0, x = o.x + Math.sin(o.a) * up, y = o.y - Math.cos(o.a) * up;
        if (!o.s2 && o.s0 > 0.25 && this.solids.some((s) => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h)) { o.s2 = 1; o.s1 = 2; o.vy += 90; this.emit('bend', x, y); } // one soft bump, never stuck
      } else if (o.s1 === 2) { o.s0 = Math.max(0, o.s0 - DT / (o.s2 ? 0.12 : 0.4)); if (!o.s0) o.s1 = 0; }
      return 0;
    }
    // Cat. Whoever picks something up gets its attention: it looks, then runs to that end, and its weight goes with it.
    // s0 where it is (-1 left, 1 right), s1 which end it wants, s2 time since it noticed
    cat(o, tilt) {
      if (o.s2) {
        o.s2 += DT; const k = o.s2; o.s0 = o.s1 * (k < 0.45 ? 0 : k < 1.05 ? ease((k - 0.45) / 0.6) : k < 2.45 ? 1 : ease(1 - (k - 2.45) / 0.6)); if (k > 3.05) o.s0 = o.s2 = 0;
      }
      return o.s0 * 0.12 * o.w * o.m * G * this.grav * Math.cos(tilt);
    }
    noticed(p, x) { // the cat saw a pickup
      const o = this.obj; if (o.quirk !== 'cat' || o.s2) return;
      const lx = ((p ? p.x : x) - o.x) * Math.cos(o.a); o.s1 = lx < 0 ? -1 : 1; o.s2 = DT; this.emit('meow', o.x, o.y);
    }
    // Accordion. It stretches with the two people at the ends. Too far apart and it hisses, then pulls them together.
    // s0 how stretched, s1 how long it has hissed, s2 has pulled
    squeeze(o) {
      const a = this.players.find((p) => p.grip === 0), b = this.players.find((p) => p.grip === this.n - 1), long = a && b ? Math.abs(a.x - b.x) / (0.84 * o.w) : 1;
      o.s0 += (Math.max(-0.15, Math.min(0.15, long - 1)) - o.s0) * 6 * DT;
      if (long > 1.1 && !o.s2) {
        if (!o.s1) this.emit('hiss', o.x, o.y); o.s1 += DT;
        if (o.s1 > 0.35) { o.s1 = 0; o.s2 = 1; const k = Math.sign(b.x - a.x); a.vx += k * 170; b.vx -= k * 170; this.emit('honk', o.x, o.y); }
      } else if (long <= 1.1) o.s1 = 0;
      if (long < 0.98) o.s2 = 0;
      return 0;
    }

    // Keeps score of the good moments: rescues, and landing together.
    watch(p, was) {
      const mates = () => this.players.reduce((a, q) => a | (q !== p && q.grip >= 0 && q.stand > 0.1 ? 1 << q.i : 0), 0);
      p.stand = p.grip >= 0 && (p.ground || p.air < 0.12) ? p.stand + DT : 0;
      if (p.ground && !was && p.air > 0.25 && p.grip >= 0) {
        p.lt = this.t; const all = this.players.filter((q) => q.grip >= 0), first = Math.min(...all.map((q) => q.lt));
        if (all.length > 1 && first > this.syncT && this.t - first < 0.12) { this.syncs++; this.syncBest = Math.min(this.syncBest, this.t - first); this.syncT = this.t; }
      }
      p.air = p.ground ? 0 : p.air + DT;
      if (p.grip < 0) { p.resT = 0; return; }
      if (!p.resT) { if (p.hang >= 0.45 && !p.ground) { const m = mates(); if (m) { p.resT = 0.45; p.resSup = m; p.resOk = 0; p.resMax = p.hang; } } return; }
      p.resT += DT; p.resSup &= mates(); p.resMax = Math.max(p.resMax, p.hang);
      if (!p.resSup || p.resT > 3.5) { p.resT = p.ground || p.hang < 0.05 ? 0 : p.resSup ? 99 : 0; return; } // 99: took too long, wait until this dangle is over
      p.resOk = p.ground ? p.resOk + DT : 0;
      if (p.resOk >= 0.4) {
        const by = this.players.filter((q) => p.resSup >> q.i & 1).sort((a, b) => b.stand - a.stand || a.i - b.i)[0], left = Math.max(0, this.hangLimit - p.resMax);
        this.saves++; if (left < this.saveLeft) { this.saveLeft = left; this.saver = by.i; this.saved = p.i; } p.resT = 0; this.emit('save', p.x, p.y, left, p.i);
      }
    }

    reset() { if (this.state === 'play') { this.hurt(10); if (this.state === 'play') { if (this.check) this.rec++; this.spawn(); } } }

    think(p) { // computer partner: keeps its place under the cargo, jumps gaps and steps
      const inp = { l: 0, r: 0, j: 0, g: 0 };
      const floor = (x) => this.solids.some((s) => !s.soon && x > s.x && x < s.x + s.w && s.y >= p.y - 20 && s.y < p.y + 150);
      let target = p.x;
      if (p.grip < 0) {
        const a = this.freeAnchor(p);
        if (a) {
          target = a.x;
          if (!p.ground && !floor(p.x)) { const m = this.players.find((q) => q !== p && q.ground); if (m) target = m.x; } if (a.d < REACH * 0.8) inp.g = p.gWas ? 0 : 1;
          else if (p.ground && Math.abs(a.x - p.x) < 40 && a.d < 260) inp.j = p.jWas ? 0 : 1; // too high: jump for it
        }
      } else if (this.auto) {
        const m = this.machines.find((q) => !q.d && ['mark', 'press', 'scales'].includes(q.type) && this.obj.x < q.x + 250 && this.obj.x > q.x - 420); // something to do here first
        if (this.players.every((q) => q.grip >= 0)) target = m ? m.x + this.slotX(p.grip) * (this.obj.flip ? -1 : 1) : p.x + 200;
        else if (p.ground) { // a partner let go: bring the free end back over solid floor
          const a = this.freeAnchor(p);
          if (a && !floor(a.x)) target = p.x + Math.sign(p.x - a.x) * 60;
        }
      } else {
        const lead = this.players.find((q) => !q.bot && q.grip >= 0);
        if (lead) target = lead.x + this.slotX(p.grip) * (this.obj.flip ? -1 : 1) - this.slotX(lead.grip) * (this.obj.flip ? -1 : 1);
      }
      if (!this.auto && p.ground && this.players.some((q) => !q.bot && q.grip >= 0 && q.rising)) inp.j = 1; // jump together
      const low = p.grip >= 0 && p.ground && this.players.find((q) => q !== p && q.hang > 0.5 && !q.ground && q.y > p.y + 15);
      if (low) target = this.safe ? p.x : p.x + (Math.sign(p.x - low.x) || 1) * 60; // haul a hanging partner away from the gap
      // holding it alone gets nowhere: put it down so everyone can grab again
      p.alone = p.grip >= 0 && !this.players.some((q) => q !== p && q.grip >= 0) ? (p.alone || 0) + DT : 0;
      if (p.alone > 2.5) { inp.g = 1; p.alone = 0; }
      if (p.grip >= 0 && !p.ground && p.hang > 0.3) { // hanging: climb towards whoever has their feet on something
        const m = this.players.find((q) => q !== p && q.ground && q.grip >= 0); if (m) target = m.x;
      }
      let dir = Math.abs(target - p.x) > 10 ? Math.sign(target - p.x) : 0;
      const boss = !this.auto && !low && p.hang < 0.3 && p.grip >= 0 && this.players.find((q) => !q.bot && q.grip >= 0);
      if (boss) {
        const go = (boss.in.r ? 1 : 0) - (boss.in.l ? 1 : 0), off = target - p.x;
        if (go && Math.abs(off) < 70) { dir = go; inp.s = Math.max(0.5, Math.min(1.3, (boss.in.s || 1) + off * go / 90)); } // match your speed
        else if (dir) inp.s = Math.max(0.2, Math.min(1.2, Math.abs(off) / 60));
      }
      if (dir && p.ground) {
        const ax = p.x + dir * 30;
        const wall = this.solids.find((s) => ax > s.x && ax < s.x + s.w && s.y < p.y - STEP && s.y + s.h > p.y - PH);
        const under = this.solids.some((s) => !s.soon && ax > s.x && ax < s.x + s.w && s.y >= p.y - STEP && s.y < p.y + 150);
        if (wall && p.y - wall.y > 110 / this.grav) dir = 0; // far too high: wait for the lift
        else if (wall) inp.j = 1;
        else if (!under) {
          const land = this.solids.some((s) => {
            const edge = dir > 0 ? s.x - p.x : p.x - (s.x + s.w);
            return !s.soon && edge > 0 && edge < this.reach && s.y > p.y - 95 / this.grav && s.y < p.y + 150;
          });
          if (land) inp.j = 1; else dir = 0;
        }
      }
      if (dir > 0 && p.ground && this.zones.length) { // wait for the fire or laser ahead to stop, with time to get everyone through
        const front = this.obj.x + this.obj.w / 2, z = this.zones.find((q) => front > q.x - 90 && front < q.x + 15);
        if (z && [0, 0.4, 0.8, 1.2, 1.6].some((d) => this.hot(z, this.t + d))) dir = 0;
      }
      if (dir > 0 && p.ground) { // wait for a vanishing platform to be freshly back
        const front = Math.max(this.obj.x + this.obj.w / 2, p.x + 20), z = this.solids.find((q) => q.kind === 'blink' && front > q.x - 200 && front < q.x + 10);
        if (z && z.left < 1.9) dir = 0;
      }
      if (p.ground && this.balls.some((b) => b.type === 'roll' && b.x > p.x && b.x - p.x < 105 && Math.abs(b.y - p.y) < 40)) inp.j = 1;
      if (!p.ground && p.jWas && p.hang < 0.3) inp.j = boss ? boss.in.j || p.solo : 1; // hold the jump as long as you do
      if (p.ground) p.solo = inp.j && !(boss && boss.in.j) ? 1 : 0; // the bot's own jump, not a copy of yours
      if (p.hang > 0.45 && p.kick <= 0 && !p.jWas) inp.j = 1;
      if (boss && p.ground && boss.ground && !(boss.in.l || boss.in.r)) { // you stand on one scale: take the other
        const m = this.machines.find((q) => q.type === 'scales' && !q.d && Math.abs(q.x - this.obj.x) < 200), [a, b] = m ? this.plates(m) : [];
        if (m) { const x = Math.abs(boss.x - a) < this.plate ? b : Math.abs(boss.x - b) < this.plate ? a : p.x; if (Math.abs(x - target) < this.obj.w * 0.3) { dir = Math.abs(x - p.x) > 8 ? Math.sign(x - p.x) : 0; inp.s = 0.5; } }
      }
      if (this.safe && p.grip >= 0 && p.ground && this.players.some((q) => !q.bot && q.grip >= 0 && ((!q.ground && !q.rising && q.air > 0.1 && q.y > p.y + 6) || (q.resT > 0 && q.resT < 3.5)))) { dir = 0; inp.j = 0; } // first job: dig in and hold on
      if (dir < 0) inp.l = 1; if (dir > 0) inp.r = 1;
      return inp;
    }

    step() {
      if (this.state !== 'play') return;
      const o = this.obj;
      this.t += DT; this.time += DT; this.hitCool -= DT;

      if (this.machines.length) this.machinery();
      this.moveSolids(DT);

      const leap = JUMP * (1 + 0.05 * this.perks.springs), g = this.grav, lifted = (x, y) => this.winds.some((z) => z.up && x > z.x && x < z.x + z.w && y > z.y - z.h && y < z.y + 20);
      let fx = 0, fy = o.m * G * g * o.float, tq = this.quirks();
      if (this.state !== 'play') return;
      if (lifted(o.x, o.y + o.h / 2)) fy -= o.m * (G * g * o.float + (o.vy > -230 ? 500 : -200)); // rising bubbles or hot air
      const breeze = (x) => { let a = 0; for (const z of this.winds) if (x > z.x && x < z.x + z.w) a += z.force * (0.65 + 0.35 * Math.sin(this.t * 1.4)); return a; };
      fx += breeze(o.x) * o.m * o.sail;
      for (const p of this.players) {
        const inp = p.bot || this.auto ? this.think(p) : p.in;
        if (inp.g && !p.gWas) this.toggleGrip(p);
        if (inp.c && !p.cWas && this.t > this.callT + CALL + CALL_REST) { this.callT = this.t + CALL_LEAD; this.callBy = p.i; this.nC++; this.emit('call', p.x, p.y, 0, p.i); } // count down to a jump; nobody jumps by itself
        p.cWas = inp.c ? 1 : 0;
        p.gWas = inp.g; p.tired = Math.max(0, (p.tired || 0) - DT);

        const push = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * (inp.s || 1), belt = p.ground ? p.carry || 0 : 0;
        p.blown = breeze(p.x) * (p.ground ? 0.1 : 0.12) * (p.ground && p.ice ? 1.4 : 1); // wind: you drift back when standing and walk slower into it
        const want = push * RUN * this.run * (1 + 0.07 * this.perks.shoes) * (p.slow && p.ground ? 0.55 : 1) + belt + p.blown, rel = p.vx - belt;
        // Standing still while holding on, you get pulled along instead of digging your heels in.
        const towed = !push && p.grip >= 0 && this.players.some((q) => q !== p && q.pushing);
        const rate = !p.ground ? (push ? AIR : 600) : towed ? DRAGGED : !push ? STOP : rel * push < 0 ? TURN : START;
        if (p.ground && push && rel * push < -150 && !p.skid) this.emit('skid', p.x, p.y, 0, p.i);
        p.skid = p.ground && push && rel * push < -20; p.pushing = push !== 0;
        const acc = rate * (p.ground && p.ice && !towed ? 0.28 : 1) * DT;
        p.vx += Math.max(-acc, Math.min(acc, want - p.vx));
        if (inp.r !== inp.l) p.face = inp.r ? 1 : -1;
        p.walk += (Math.abs(p.vx - (p.carry || 0) - p.blown) > 20 ? Math.abs(p.vx - (p.carry || 0) - p.blown) : 0) * DT;

        p.early = inp.j && !p.jWas ? EARLY : (p.early || 0) - DT;
        p.coyote = p.ground ? COYOTE : (p.coyote || 0) - DT;
        if (p.early > 0 && p.coyote > 0) { p.vy = -leap; p.hold = p.slow ? 0 : JUMP_HOLD; p.coyote = p.early = 0; p.ground = false; p.rising = true; p.jt = this.t; if (this.t - this.tJ > 0.25) this.nJ++; this.tJ = this.t; this.emit('jump', p.x, p.y, 0, p.i); }
        // hanging in a gap: jump kicks you back up
        p.kick = (p.kick || 0) - DT;
        if (inp.j && !p.jWas && p.hang > 0.25 && p.kick <= 0 && this.players.some((q) => q.ground && q.grip >= 0)) { p.vy = -KICK; p.hold = 0.07; p.kick = 0.45; p.early = 0; this.emit('kick', p.x, p.y, 0, p.i); }
        if (p.hold > 0) { if (inp.j) { p.vy = -leap; p.hold -= DT; } else p.hold = 0; }
        p.jWas = inp.j;

        // Let go early for a short hop. Hangs a moment at the top, then drops fast.
        if (p.vy >= 0 || p.ground) p.rising = false;
        const fall = ((this.obj.quirk === 'float' || (this.obj.quirk === 'popup' && this.obj.s0 > 0.5)) && p.grip >= 0 && !p.ground ? 0.8 : 1) * (p.ground || p.hang > 0.15 ? G : Math.abs(p.vy) < 90 && inp.j ? TOP_G : p.vy > 0 ? FALL_G : p.rising && !inp.j ? CUT_G : RISE_G);
        if (!p.ground) p.vx += breeze(p.x) * 0.6 * DT; // in the air it carries you further
        const up = lifted(p.x, p.y);
        if (up) p.vy += (p.vy > -230 ? -500 : 200) * DT; else p.vy = Math.min(MAX_FALL * Math.sqrt(g), p.vy + fall * g * DT);
        if (this.drag && !p.ground) p.vy *= 1 - this.drag * DT;
        if (p.grip >= 0) {
          p.ramp = Math.min(1, p.ramp + DT / 0.5);
          const a = this.anchor(p.grip);
          const dx = o.x + a.rx - p.x, dy = o.y + a.ry - (p.y - PH - 8);
          const dvx = o.vx - o.va * a.ry - p.vx, dvy = o.vy + o.va * a.rx - p.vy;
          const tug = Math.sign(dx) * Math.max(0, Math.abs(dx) - SLACK), loose = tug ? 1 : 0.35;
          let gx = (GRIP_K * tug + 70 * (dx - tug) + GRIP_C * loose * dvx) * p.ramp, gy = (GRIP_K * dy + GRIP_C * dvy) * p.ramp;
          const mag = Math.hypot(gx, gy); if (mag > 9000) { gx *= 9000 / mag; gy *= 9000 / mag; }
          // The cargo feels the full pull; a jumping carrier feels less of it, so jumps stay snappy.
          p.vx += gx * DT; p.vy += gy * (p.rising && gy > 0 ? 0.45 : 1) * DT;
          fx -= gx; fy -= gy; tq -= a.rx * gy - a.ry * gx;
          p.hang = p.ground || up ? Math.max(0, p.hang - DT * 3) : (dy < -1 ? p.hang + DT : p.hang);
          if (p.hang > 0.5) p.hangTime += DT;
          if ((p.ramp === 1 && Math.hypot(dx, dy) > 72 + this.perks.grip * 12) || p.hang > this.hangLimit) {
            p.grip = -1; p.hang = 0; p.tired = 0.7; p.slips++; this.emit('slip', p.x, p.y - PH, 0, p.i);
          }
        } else p.hang = 0;
      }

      if (!this.players.some((p) => p.grip >= 0)) { // nobody holding: roll onto the nearest flat side
        const rest = Math.round(o.a / Math.PI) * Math.PI;
        tq += Math.max(-1, Math.min(1, (rest - o.a) * 4)) * o.I * 14;
      }
      if (this.players.filter((p) => p.grip >= 0).length > 1) { // two or more carriers steady it a little
        const up = o.flip ? Math.PI : 0, off = Math.atan2(Math.sin(o.a - up), Math.cos(o.a - up));
        const k = 1 + 0.5 * this.perks.steady; tq -= (off * 30 + o.va * 5) * k * o.I;
      }
      o.vx += fx / o.m * DT; o.vy += fy / o.m * DT; o.va += tq / o.I * DT;
      o.va *= 1 - 0.9 * DT; o.vx *= 1 - (0.15 + this.drag) * DT; o.vy *= 1 - this.drag * DT;
      o.x += o.vx * DT; o.y += o.vy * DT; o.a += o.va * DT;
      this.cargoHits();
      for (const p of this.players) { const was = p.ground; this.movePlayer(p); this.watch(p, was); }
      this.swingBalls();
      for (const z of this.zones) if (this.hot(z)) {
        if (o.x + o.w * 0.42 > z.x && o.x - o.w * 0.42 < z.x + z.w && o.y > z.y - z.h && o.y < z.y) this.damage(z.type === 'laser' ? 290 : 260, Math.max(z.x, Math.min(z.x + z.w, o.x)), o.y, 'burn');
        if (z.type === 'fire') for (const p of this.players) if (p.ground && p.x > z.x - 8 && p.x < z.x + z.w + 8 && Math.abs(p.y - z.y) < 30) { p.vy = -330; p.ground = false; p.rising = false; this.emit('hop', p.x, p.y, 0, p.i); }
      }
      this.tapes.forEach((q, i) => {
        if (this.got >> i & 1 || !this.players.some((p) => Math.hypot(p.x - q.x, p.y - PH / 2 - q.y) < 48)) return;
        this.got |= 1 << i; this.health = Math.min(100, this.health + 15 + 10 * this.perks.tape); this.noticed(null, q.x); this.emit('tape', q.x, q.y);
      });
      const near = 44 + 45 * this.perks.magnet;
      for (const q of this.coins) if (!q.got && Math.abs(q.x - o.x) < 700) {
        let p = this.players.find((k) => Math.abs(k.x - q.x) < near && Math.abs(k.y - PH / 2 - q.y) < near + 8);
        if (!p && Math.abs(o.x - q.x) < o.w / 2 && Math.abs(o.y - q.y) < o.h / 2 + 8) p = this.players.reduce((a, b) => (Math.abs(b.x - q.x) < Math.abs(a.x - q.x) ? b : a)); // the cargo swept it up
        if (p) { q.got = true; p.coins = (p.coins || 0) + (q.gem ? 5 : 1); this.noticed(p, q.x); this.emit(q.gem ? 'gem' : 'coin', q.x, q.y, 0, p.i); }
      }
      for (const q of this.portals) if (Math.abs(o.x - q.x) < 30 && o.y < q.y && o.y > q.y - 330) { // the whole team goes through together
        const dx = q.tx - q.x, dy = q.ty - q.y; o.x += dx; o.y += dy;
        for (const p of this.players) { p.x = q.tx + Math.max(-220, Math.min(220, p.x - q.x)); p.y = Math.min(p.y + dy, q.ty); }
        this.emit('portal', q.tx, q.ty - 120);
      }
      let caught = false;
      if (this.chaseSpeed) { // something is coming from behind; it never falls too far back
        this.chase = Math.max(this.chase + this.chaseSpeed * DT, o.x - 1000); caught = o.x - o.w / 2 < this.chase;
      }

      for (const p of this.players) if ((p.y > this.pit || (this.chaseSpeed && p.x < this.chase)) && p.grip < 0) {
        const mate = this.players.find((q) => q !== p && q.ground && q.y < this.pit);
        if (mate) {
          p.falls++; p.blame += 6; this.emit('fall', p.x, this.pit - 200, 0, p.i);
          Object.assign(p, { x: mate.x, y: mate.y - 130, vx: 0, vy: 0, ground: false });
        }
      }
      if (caught || o.y > this.pit || this.players.every((p) => p.y > this.pit)) {
        this.drops++; this.emit('pit', o.x, this.brink);
        for (const p of this.players) if (p.y > this.brink) p.falls++;
        this.hurt(18 * 0.55 ** this.perks.chute); if (this.state === 'play') { if (this.check) this.rec++; this.spawn(); }
      }
      if (this.safe) { // first job: whoever lands on the catch deck is put back, and the second time past the gap, so nobody can get stuck
        const down = this.players.some((p) => p.ground && this.solids.some((s) => s.deep > 60 && Math.abs(p.y - s.y) < 4)); this.sunk = down ? (this.sunk || 0) + DT : 0;
        if (this.sunk > 1.4) { this.sunk = 0; this.missed = (this.missed || 0) + 1; if (this.missed > 1) this.check = Math.min(this.check + 1, this.checkpoints.length - 1); this.spawn(); this.emit('again', o.x, o.y, this.missed); }
      }
      const next = this.checkpoints[this.check + 1];
      if (next && o.x > next && o.y < this.floorAt(next) - (this.safe ? 20 : 0)) { this.check++; this.emit('check', next, o.y); }
      if (o.x > this.goal && this.players.some((p) => p.grip >= 0 && p.ground)) { this.state = 'won'; this.emit('win', o.x, o.y); }
    }

    movePlayer(p) {
      const hit = (s) => p.x + PW / 2 > s.x && p.x - PW / 2 < s.x + s.w && p.y > s.y && p.y - PH < s.y + s.h;
      p.x += p.vx * DT;
      for (const s of this.solids) if (hit(s) && p.y - s.y > 6) {
        const up = p.y - s.y; // low ledge, or a jump that only just missed: step onto it
        if (up <= STEP && p.vy > -60 && !this.solids.some((q) => q !== s && p.x + PW / 2 > q.x && p.x - PW / 2 < q.x + q.w && s.y > q.y && s.y - PH < q.y + q.h)) {
          p.y = s.y; p.vy = 0; p.ground = true; p.stepped = (p.stepped || 0) + up; continue;
        }
        const left = p.x < s.x + s.w / 2;
        p.x = left ? s.x - PW / 2 : s.x + s.w + PW / 2;
        if (left ? p.vx > 0 : p.vx < 0) p.vx = 0;
      }
      const was = p.ground, v = p.vy;
      p.y += p.vy * DT; p.ground = false; p.carry = 0;
      for (const s of this.solids) if (hit(s)) {
        if (p.vy >= 0 && p.y - s.y < 16) { 
          p.y = s.y; p.ice = !!s.ice; p.slow = !!s.slow; if (s.kind === 'sink') s.on = true; p.carry = s.vx || s.push || 0;
          if (s.kind === 'tile' && !s.c) { s.c = DT; this.emit('crack', s.x + s.w / 2, s.y); }
          if (s.kind === 'pad') { p.vy = -s.power; p.rising = false; p.coyote = p.hold = 0; if (this.t - this.tB > 0.7) this.nB++; this.tB = this.t; this.emit('boing', p.x, p.y, 0, p.i); } else { p.vy = 0; p.ground = true; }
        }
        else if (p.vy < 0 && s.y + s.h - (p.y - PH) < 16) { p.y = s.y + s.h + PH; p.vy = 0; p.hold = 0; }
      }
      // keep feet on the floor between tiny steps so "ground" doesn't flicker
      if (!p.ground && was && p.vy >= 0) for (const s of this.solids) {
        if (p.x + PW / 2 > s.x && p.x - PW / 2 < s.x + s.w && Math.abs(p.y - s.y) < 1.5) { p.ground = true; p.carry = s.vx || s.push || 0; }
      }
      if (!p.ground && was && p.vy >= 0) for (const s of this.solids) if (s.kind === 'plank' && p.x > s.x && p.x <= s.x + s.w && s.y >= p.y && s.y - p.y < 9) { p.y = s.y; p.vy = 0; p.ground = true; p.carry = 0; } // walk down a slope without floating
      if (p.ground && !was && v > 260) this.emit('land', p.x, p.y, v, p.i);
    }

    // pushes the cargo out of a surface. nx,ny points away from the surface; depth is the overlap.
    pushCargo(px, py, nx, ny, depth, svx, src, svy = 0) {
      const o = this.obj, rx = px - o.x, ry = py - o.y;
      o.x += nx * depth * 0.5; o.y += ny * depth * 0.5;
      const vx = o.vx - o.va * ry - svx, vy = o.vy + o.va * rx - svy, vn = vx * nx + vy * ny;
      if (vn >= 0) return;
      const rn = rx * ny - ry * nx, k = 1 / o.m + rn * rn / o.I;
      const j = -(1 + (vn < -120 ? o.bounce : 0)) * vn / k;
      const tx = -ny, ty = nx, vt = vx * tx + vy * ty, rt = rx * ty - ry * tx;
      const jt = Math.max(-0.45 * j, Math.min(0.45 * j, -vt / (1 / o.m + rt * rt / o.I)));
      const ix = nx * j + tx * jt, iy = ny * j + ty * jt;
      o.vx += ix / o.m; o.vy += iy / o.m; o.va += (rx * iy - ry * ix) / o.I;
      if (src !== 'soft') this.damage(-vn, px, py, src);
    }

    cargoHits() {
      const o = this.obj, hw = o.w / 2, hh = o.h / 2, R = Math.hypot(hw, hh);
      const near = this.solids.filter((s) => o.x + R > s.x && o.x - R < s.x + s.w && o.y + R > s.y && o.y - R < s.y + s.h);
      if (!near.length) return;
      const pts = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
      for (const s of near) {
        for (const [ux, uy] of pts) {
          const c = Math.cos(o.a), n = Math.sin(o.a), x = o.x + ux * hw * c - uy * hh * n, y = o.y + ux * hw * n + uy * hh * c;
          const l = x - s.x, r = s.x + s.w - x, u = y - s.y, d = s.y + s.h - y;
          if (l <= 0 || r <= 0 || u <= 0 || d <= 0) continue;
          const m = Math.min(l, r, u, d);
          if (m === u) this.pushCargo(x, y, 0, -1, u, s.vx || 0, 'hit');
          else if (m === d) this.pushCargo(x, y, 0, 1, d, 0, 'hit');
          else if (m === l) this.pushCargo(x, y, -1, 0, l, 0, s.kind === 'curtain' ? 'soft' : 'hit');
          else this.pushCargo(x, y, 1, 0, r, 0, 'hit');
        }
        for (const [x, y] of [[s.x, s.y], [s.x + s.w, s.y], [s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]) {
          const c = Math.cos(o.a), n = Math.sin(o.a), dx = x - o.x, dy = y - o.y, lx = dx * c + dy * n, ly = -dx * n + dy * c;
          const ex = hw - Math.abs(lx), ey = hh - Math.abs(ly);
          if (ex <= 0 || ey <= 0) continue;
          const [ax, ay, dep] = ex < ey ? [-Math.sign(lx), 0, ex] : [0, -Math.sign(ly), ey];
          this.pushCargo(x, y, ax * c - ay * n, ax * n + ay * c, dep, s.vx || 0, 'hit');
        }
      }
    }

    // Everything that moves on a fixed path depends only on the time, so all computers agree on where it is.
    ballAt(b, t) {
      if (b.type === 'spin') { const a = b.a + t * b.speed; return [b.px + Math.sin(a) * b.len, b.py + Math.cos(a) * b.len]; }
      if (b.type === 'fall') { const k = (t + b.ph) % b.period / b.period; return [b.px + (1 - k) * 160, b.py - 900 + k * 900]; }
      if (b.type === 'roll') return [b.px + b.len * (1 - (t + b.ph) % b.period / b.period), b.py];
      if (b.type === 'mine') return [b.px, b.py + Math.sin(t * b.speed) * 60];
      if (b.type === 'ghost') return [b.px + Math.sin(t * b.speed) * b.len, b.py + Math.sin(t * b.speed * 2.3) * 60];
      const a = b.amp * Math.sin(t * b.speed); return [b.px + Math.sin(a) * b.len, b.py + Math.cos(a) * b.len];
    }
    swingBalls() {
      const o = this.obj;
      for (const b of this.balls) {
        const [x, y] = this.ballAt(b, this.t), [x0, y0] = this.ballAt(b, this.t - DT); b.x = x; b.y = y;
        let bvx = (x - x0) / DT, bvy = (y - y0) / DT; if (Math.hypot(bvx, bvy) > 3000) bvx = bvy = 0; // jumped back to its start
        if (!b.type) bvy = 0;
        const c = Math.cos(o.a), n = Math.sin(o.a), dx = b.x - o.x, dy = b.y - o.y;
        const lx = Math.max(-o.w / 2, Math.min(o.w / 2, dx * c + dy * n)), ly = Math.max(-o.h / 2, Math.min(o.h / 2, -dx * n + dy * c));
        const qx = o.x + lx * c - ly * n, qy = o.y + lx * n + ly * c, d = Math.hypot(qx - b.x, qy - b.y);
        if (d < b.r && d > 0) {
          if (b.type === 'mine') { if (this.hitCool <= 0) { this.damage(430, qx, qy, 'boom'); o.vy -= 120; } }
          else if (b.type === 'ghost') this.damage(260, qx, qy, 'boo'); // passes straight through
          else this.pushCargo(qx, qy, (qx - b.x) / d, (qy - b.y) / d, b.r - d, bvx * (b.type ? 0.35 : 0.6), 'ball', bvy * 0.35);
        }
        if (b.type !== 'ghost' && b.type !== 'mine') for (const p of this.players) {
          const ex = p.x - b.x, ey = p.y - PH / 2 - b.y;
          if (Math.hypot(ex, ey) < b.r + (b.type ? 12 : 18)) p.vx = b.type === 'fall' ? Math.sign(ex) * 160 : bvx * 0.6;
        }
      }
    }
  }
  return { Game, CARGO, PERKS, DT, PW, PH, HANG_LIMIT, CALL, BANK, BANK_T, BANK_H, SPLIT, splitAt, bankUp, TOWER, DRAWER };
});
