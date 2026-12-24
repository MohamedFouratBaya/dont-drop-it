// How the ten enemies think, move and attack. Everything here runs once per tick on the Runner's computer; the others only see the result.
// mood: 0 on patrol, 1 going to look at a sound, 2 has just noticed something, 3 after the Runner, 4 searching the last place, 5 on the way back.
// act: 0 no attack, 1 winding up, 2 active, 3 recovering. ct: ticks since the attack began, so a frame of the card is two ticks. Nothing here depends on how fast the picture is drawn.
import { CELL, DIRS, DT, HIGH, TRAPS, inside, edge, wallAt, distances, oneWay, against, isLoop, hushed, jammed } from './rules.mjs';
import { FOES, SEAL, FAN, SCAN, FPS, GUARD, frame, fanAt } from './enemy.mjs';
const T = 60 / FPS, mid = (c) => (c + 0.5) * CELL, cellOf = (v) => Math.floor(v / CELL), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const SIGHT = 9, KEEP = 13, HALF = Math.cos(50 * Math.PI / 180), HEAR = 7, ONSET = [2, 0.4]; // metres, half of the 100 degrees it sees
const fly = (k) => !!FOES[k]?.fly;
export const grounded = (e) => !fly(e.k) && !e.y;

// ---------- what it notices ----------
function notice(s, e, K, d, to) {
  const p = s.prey, r = s.p, gone = p.safe > 0 || p.ghost > 0, dark = s.dark > 0 || s.black, hot = e.mood >= 2 && e.mood < 5, lazy = e.o === 3 && !e.mood, max = (hot ? KEEP : SIGHT) * (dark ? 0.5 : 1);
  if (e.hunt > (e.known || 0) + 0.05) { e.lx = p.x; e.lz = p.z; if (e.mood < 2 || e.mood > 3) wake(s, e); e.hunt = Math.max(e.hunt, 5); } else if (!(e.hunt > 0) && hot) { e.mood = 5; stop(s, e, 0); } // someone else woke it (a shot, a hit, an alarm), or made it forget
  const see = !gone && d < (lazy ? CELL * 1.7 : max) && (lazy || d < 1.6 || Math.cos(turn(e.yaw, to)) > (hot ? -0.1 : HALF)) && s.sees(e.x, e.z, p.x, p.z, max + 1);
  if (see) { e.lx = p.x; e.lz = p.z; e.hunt = 6; if (!hot) wake(s, e); else if (e.mood === 4) e.mood = 3; }
  else if (r.dash && !r.y && !gone && p === r && !hushed(s) && e.mood !== 2 && Math.hypot(r.x - e.x, r.z - e.z) < HEAR && !(lazy && d > CELL) && steps(s, e, r) * CELL <= HEAR + 1) { e.lx = r.x; e.lz = r.z; if (e.mood === 0 || e.mood === 5 || e.mood === 4) { if (e.mood !== 4) s.emit('cue', e.x, e.z, e.k + ':heard'); e.mood = hot ? 3 : 1; e.goal = -1; } }
  if (e.mood >= 2 && e.mood < 5 && !see) e.hunt = Math.max(0.01, e.hunt - DT); e.known = e.hunt; return see;
}
const steps = (s, e, p) => { const n = s.m.n; return p === s.prey ? s.near(e) : distances(s.m, clamp(cellOf(p.x), 0, n - 1), clamp(cellOf(p.z), 0, n - 1))[cellOf(e.z) * n + cellOf(e.x)]; };
function wake(s, e) { if (e.act) { e.mood = 3; return; } const first = e.mood < 2 || e.mood > 4; e.mood = 2; e.mt = 0.4; e.goal = -1; if (first && !(e.k === 'effigy' && !e.n)) s.emit('spot', e.x, e.z, e.k); }
export function alarm(s, e, x, z) { if (e.stun > 0 || e.act || (e.mood > 0 && e.mood < 5)) return false; e.lx = x; e.lz = z; e.mood = 1; e.goal = -1; return true; } // told to look somewhere; it does not learn where the Runner is now

// ---------- walking and flying ----------
const closedFor = (s, e) => (x, z, d) => { const q = edge(s.m, x, z, d).join(), f = s.folds.get(q); if (s.seals.some((l) => l.key === q) || (f && f.slide > 0.6) || (e.bar === q && e.barred > 0)) return true; const X = x + DIRS[d][0], Z = z + DIRS[d][1]; return (e.k === 'brute' && (s.narrow(X, Z) || s.narrow(x, z))) || (e.k === 'veil' && s.last(x, z)); }; // x, z is nearer to the goal
function travel(s, e, x, z, speed) { // one step on the way to a point, through the maze; false when there is no way
  const n = s.m.n, gx = clamp(cellOf(x), 0, n - 1), gz = clamp(cellOf(z), 0, n - 1), cx = cellOf(e.x), cz = cellOf(e.z), key = gz * n + gx; let q;
  if (gx === cx && gz === cz) q = [x, z]; else {
    if (e.goal !== key || e.doors !== s.doors) { e.goal = key; e.doors = s.doors; e.flow = distances(s.m, gx, gz, closedFor(s, e)); }
    if (!(e.flow[cz * n + cx] > 0) && e.barred > 0) { e.barred = 0; e.patient = 3; e.flow = distances(s.m, gx, gz, closedFor(s, e)); } if (!(e.flow[cz * n + cx] > 0)) return false; q = s.next(e, e.flow, (a, b, d) => closedFor(s, e)(a + DIRS[d][0], b + DIRS[d][1], d + 2 & 3)); if (!q) return false;
    if (e.flow[cz * n + cx] === 1 && s.clear(e, { x, z }, FOES[e.k].r)) q = [x, z];
  }
  const dx = q[0] - e.x, dz = q[1] - e.z, d = Math.hypot(dx, dz); if (d < 0.12) { // it waits at something shut, and after a moment looks for another way round
    if (q[0] === mid(cx) && q[1] === mid(cz) && !(e.patient > 0) && (e.held = (e.held || 0) + DT) > 0.6) { const w = [0, 1, 2, 3].find((i) => { const X = cx + DIRS[i][0], Z = cz + DIRS[i][1]; return inside(s.m, X, Z) && !wallAt(s.m, cx, cz, i) && e.flow?.[Z * n + X] === e.flow?.[cz * n + cx] - 1; }); if (w !== undefined) { e.bar = edge(s.m, cx, cz, w).join(); e.barred = 4; e.goal = -1; } e.held = 0; }
    step(s, e, 0, 0, 0); return true; } e.held = 0; step(s, e, dx / d, dz / d, Math.min(speed, d * 4 + 0.3)); return true;
}
// Moves with its own weight: it speeds up, slows down and turns at the rate of its card. Walkers slow down to turn, flyers may slide sideways while they look at something.
function step(s, e, tx, tz, speed, face = null) {
  const K = FOES[e.k]; const way = face ?? (speed > 0.05 ? Math.atan2(tx, tz) : null); if (way !== null) spin(e, K, way, K.fly ? 1.4 : 1);
  const off = way === null ? 1 : Math.cos(turn(e.yaw, Math.atan2(tx, tz))), v = speed * (face !== null || K.fly ? 1 : off < 0.2 ? 0.06 : off), ax = tx * v - (e.vx || 0), az = tz * v - (e.vz || 0), l = Math.hypot(ax, az), m = Math.min(l, K.acc * DT); if (l > 1e-6) { e.vx = (e.vx || 0) + ax / l * m; e.vz = (e.vz || 0) + az / l * m; }
  shove(s, e, e.vx * DT, e.vz * DT); const now = Math.hypot(e.vx, e.vz), went = Math.hypot(e.x - e.ox, e.z - e.oz); if (speed > 0.3 && now > 0.3 && went < now * DT * 0.3) { e.stuck = (e.stuck || 0) + DT; if (e.stuck > 0.6) { e.stuck = 0; const cx = cellOf(e.x), cz = cellOf(e.z), d = Math.abs(tx) > Math.abs(tz) ? (tx > 0 ? 1 : 3) : tz > 0 ? 2 : 0; if (inside(s.m, cx, cz)) e.bar = edge(s.m, cx, cz, d).join(); e.barred = 4; e.goal = -1; e.vx = e.vz = 0; e.blocked = true; } } else e.stuck = 0;
}
const spin = (e, K, way, k = 1) => { const t = turn(e.yaw, way), m = K.turn * DT * k * (s2(e) ? 1.2 : 1); e.yaw += clamp(t, -m, m); }, s2 = (e) => e.mood === 3 && e.k !== 'warden';
function shove(s, e, dx, dz) { const K = FOES[e.k]; e.ox = e.x; e.oz = e.z; e.x += dx; e.z += dz; apart(s, e, K); const hit = s.bump(e, Math.min(0.6, K.r), true); e.walk += Math.hypot(e.x - e.ox, e.z - e.oz); return hit; }
function apart(s, e, K) {
  const p = s.prey, ox = e.x - p.x, oz = e.z - p.z, o = Math.hypot(ox, oz); if (o < K.near && o > 0.01 && !(p.y > 1)) { e.x += ox / o * (K.near - o); e.z += oz / o * (K.near - o); }
  for (const q of s.enemies) if (q !== e && fly(q.k) === fly(e.k)) { const x = e.x - q.x, z = e.z - q.z, d = Math.hypot(x, z), r = K.r + FOES[q.k].r + (K.fly ? 0.7 : 0.05); if (d < r && d > 0.001) { e.x += x / d * (r - d) * 0.2; e.z += z / d * (r - d) * 0.2; } }
}
function height(s, e, K) { // flyers keep their height, dip with a stagger, and duck under whatever hangs lower. The middle of the hull never goes above 1.75 metres
  if (!K.fly) { if (e.act !== 2 && e.y > 0) e.y = Math.max(0, e.y - DT * 4); return; } let want = K.fly + Math.sin(s.t * 1.9 + e.id) * K.bob; if (e.act === 2 && K.dive) want = K.dive; else if (e.act === 3 && K.dive) want = K.fly - 0.2 * (1 - clamp((frame(e) - 33) / 20, 0, 1)); if (e.stun > 0) want = K.fly - 0.35;
  want = clamp(want, 0.2 + K.h, Math.min(1.75, HIGH - 0.15 - K.h)); const up = (want - e.y) * Math.min(1, DT * (e.act === 2 ? 14 : 4)); e.y = clamp(e.y + clamp(up, -4 * DT, 2.5 * DT), 0.2 + K.h, 1.75);
}
const roamer = (s, e, w) => { const cx = cellOf(e.x), cz = cellOf(e.z); return !wallAt(s.m, cx, cz, w) && inside(s.m, cx + DIRS[w][0], cz + DIRS[w][1]) && !s.gates.has(edge(s.m, cx, cz, w).join()) && !closedFor(s, e)(cx + DIRS[w][0], cz + DIRS[w][1], w + 2 & 3); };
function patrol(s, e, K, v) {
  if (e.o === 4 && e.r) { const q = goalOf(s, e); if (e.wait > 0) { step(s, e, 0, 0, 0); return; } if (!travel(s, e, q[0], q[1], v)) { e.way = -e.way; e.leg = clamp(e.leg + e.way, 0, e.r.length / 2 - 1); step(s, e, 0, 0, 0); } return; }
  if (e.o === 1 || e.o === 3) { if (Math.hypot(e.hx - e.x, e.hz - e.z) > 0.4) { travel(s, e, e.hx, e.hz, v); return; } step(s, e, 0, 0, 0, e.o === 1 ? Math.atan2(DIRS[e.d][0], DIRS[e.d][1]) + Math.sin(s.t * 0.6 + e.id) * 0.9 : e.yaw); return; }
  const cx = cellOf(e.x), cz = cellOf(e.z), at = cz * s.m.n + cx, past = (e.x - mid(cx)) * DIRS[e.d][0] + (e.z - mid(cz)) * DIRS[e.d][1] >= 0;
  if (e.o === 2 && past && e.cell !== at) { e.cell = at; const ways = [0, 1, 2, 3].filter((w) => roamer(s, e, w) && w !== (e.d + 2) % 4); if (ways.length) e.d = ways[s.r() * ways.length | 0]; }
  if (e.wait > 0) { step(s, e, 0, 0, 0); return; } const [ax, az] = DIRS[e.d]; if ((past && !roamer(s, e, e.d)) || e.blocked) { e.blocked = false; e.d = (e.d + 2) % 4; e.wait = 1; step(s, e, 0, 0, 0); return; }
  const tx = ax + (ax ? 0 : clamp((mid(cx) - e.x) * 0.8, -0.6, 0.6)), tz = az + (az ? 0 : clamp((mid(cz) - e.z) * 0.8, -0.6, 0.6)), l = Math.hypot(tx, tz); step(s, e, tx / l, tz / l, v);
}
function goalOf(s, e) { const r = e.r, n = r.length / 2; e.ring ??= isLoop(s.m, r); if (Math.hypot(mid(r[e.leg * 2]) - e.x, mid(r[e.leg * 2 + 1]) - e.z) < 0.4) { if (e.ring) e.leg = (e.leg + 1) % n; else { if (e.leg + e.way < 0 || e.leg + e.way >= n) { e.way = -e.way; e.wait = 0.9; } e.leg += e.way; } } return [mid(r[e.leg * 2]), mid(r[e.leg * 2 + 1])]; }

// ---------- attacks ----------
const harmful = (s, but) => s.enemies.filter((q) => q !== but && q.act > 0 && q.act < 3 && FOES[q.k]?.dmg);
function free(s, e, K) { // at most two at once, and never two blows within 0.6 seconds of each other
  if (!K.dmg) return true; const list = harmful(s, e); if (list.filter((q) => q.act === 1).length >= 2) return false; const a = K.beat[0] / FPS, b = K.beat[1] / FPS;
  return list.every((q) => { const B = FOES[q.k].beat, t = q.ct * DT; return a - (B[1] / FPS - t) >= 0.6 || (B[0] / FPS - t) - b >= 0.6; });
}
function begin(s, e, K, dir, more = {}) { if (!free(s, e, K)) return false; Object.assign(e, { cast: ++s.casts, ct: 0, at: 0, act: 1, wind: K.beat[0] / FPS, go: 0, did: false, dir, ax: s.prey.x, az: s.prey.z, vx: 0, vz: 0, ...more }); s.emit('wind', e.x, e.z, e.k); return true; }
export function stop(s, e, rest = 1) { if (e.act > 0 && FOES[e.k].code) { e.cool = Math.max(e.cool || 0, FOES[e.k].wait * rest); if (rest) s.emit('cut off', e.x, e.z, e.k); } e.act = e.wind = e.go = e.at = e.ct = 0; e.link = e.k === 'turnkey' ? e.link : 0; if (!fly(e.k) && e.y > 0.6) e.y = 0.6; }
const hits = (s, e, K, tall = 1.3) => { if (e.did) return; e.did = true; s.harm(K.dmg, e.x, e.z, e.k); s.emit('strike', e.x, e.z, e.k); return true; };
const local = (e, p) => { const dx = p.x - e.x, dz = p.z - e.z, S = Math.sin(e.dir), C = Math.cos(e.dir); return [dx * S + dz * C, -dx * C + dz * S]; }; // how far ahead and how far to its right
function strike(s, e, K, see) {
  const p = s.prey, was = e.ct, pass = (f) => was < f * T && e.ct >= f * T; e.ct++; e.at = e.ct * DT; const f = e.ct / T, [A, B, C] = K.beat, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.01, to = Math.atan2(dx, dz), sight = () => s.sees(e.x, e.z, p.x, p.z, 12) && !(p.safe > 0);
  if (f < K.lock && !['suture', 'turnkey', 'veil'].includes(e.k)) { spin(e, K, to, e.k === 'brute' || e.k === 'warden' ? 1 : 1.3); e.dir = e.yaw; if (see) { e.ax = p.x; e.az = p.z; } } if (pass(K.lock)) { if (K.dmg) e.dir = e.yaw; s.emit('cue', e.x, e.z, e.k + ':lock'); }
  const slide = (from, to_, far) => { if (f <= from || f > to_ + 1e-6 || e.halt) return; const l = far / ((to_ - from) * T), x = e.x, z = e.z; shove(s, e, Math.sin(e.dir) * l, Math.cos(e.dir) * l); const went = (e.x - x) * Math.sin(e.dir) + (e.z - z) * Math.cos(e.dir); if (went < l * 0.45) { e.halt = true; s.emit('cue', e.x, e.z, e.k + ':wall'); } }; if (pass(1)) e.halt = false;
  if (f < A) e.act = 1; else if (f < B) { if (e.act === 1) s.emit('cue', e.x, e.z, e.k + ':on'); e.act = 2; } else if (f < C) e.act = 3;
  e.wind = e.act === 1 ? (A - f) / FPS + 1e-3 : 0; e.go = e.act === 2 ? (B - f) / FPS + 1e-3 : 0;
  ({
    stalker() { // twenty-six tenths straight ahead, one hook after the other
      if (pass(9) || pass(15)) s.emit('cue', e.x, e.z, 'stalker:click'); if (f < K.lock || pass(K.lock)) { const far = Math.min(2.6, s.ray(e.x, e.z, Math.sin(e.dir), Math.cos(e.dir), 3)); e.ax = e.x + Math.sin(e.dir) * far; e.az = e.z + Math.cos(e.dir) * far; }
      slide(A, B, 2.6); if (e.act === 2) { const [a, b] = local(e, p); if (a > -0.3 && a < 1.25 && Math.abs(b) < 0.72 && p.y < 1.5 && sight()) hits(s, e, K); }
    },
    brute() {
      if (pass(A)) { const [a, b] = local(e, p), x = e.x + Math.sin(e.dir) * 1.3, z = e.z + Math.cos(e.dir) * 1.3; s.emit('quake', x, z, 1); if (a > -0.2 && a < 3.05 && Math.abs(b) < 0.9 + 0.2 && sight() && (a < 1.75 ? p.y < 1.6 : p.y < 0.3)) hits(s, e, K); } if (pass(42)) s.emit('cue', e.x, e.z, 'brute:vent');
    },
    skitter() {
      if (pass(4) || pass(10)) s.emit('cue', e.x, e.z, 'skitter:flash'); if (f > A && f <= B) { e.y = Math.sin((f - A) / (B - A) * Math.PI) * 0.42; if (f <= A + 7) slide(A, A + 7, clamp(Math.hypot(e.ax - e.x0, e.az - e.z0) - 0.55, 0.3, 1.75)); } if (pass(A)) { e.x0 = e.x; e.z0 = e.z; s.emit('leap', e.x, e.z); }
      if (f >= 21 && f <= 23 && !e.did) { const [a, b] = local(e, p); if (a > -0.2 && a < 1.05 && Math.abs(b) < 0.6 && p.y < e.y + 0.55 && sight() && hits(s, e, K) && p === s.p && !(p.clamp > 0) && !p.grip && !p.safe) p.clamp = 1.2; } if (pass(23)) s.emit('cue', e.x, e.z, 'skitter:snap');
      if (f > B && f <= B + 6 && !e.did) shove(s, e, -Math.sin(e.dir) * 0.4 / (6 * T), -Math.cos(e.dir) * 0.4 / (6 * T));
    },
    warden() {
      if (e.act === 2 && !e.did) { const q = -42.5 + 85 * clamp((f - A) / 5, 0, 1), [a, b] = local(e, p), g = Math.atan2(-b, a) * 180 / Math.PI; if (d < K.range + 0.4 && g > -50 && g < Math.max(-20, q + 12) && a > 0 && p.y < 1.5 && sight() && hits(s, e, K) && p === s.p && !p.safe && !p.grip && !p.pit) push(s, p, dx / d, dz / d, 0.45); }
    },
    effigy() {
      if (pass(6)) { e.n = 1; s.emit('cue', e.x, e.z, 'effigy:open'); } if (f >= 34 && f <= 38 && !e.did) { const far = 0.7 + 2.9 * clamp((f - 30) / 5, 0, 1), [a, b] = local(e, p); if (a > 0 && a < far + 0.35 && Math.abs(b) < 0.22 + 0.34 && p.y < 1.4 && sight()) hits(s, e, K); }
    },
    ticker() {
      for (const q of [3, 9, 15]) if (pass(q)) s.emit('cue', e.x, e.z, 'ticker:chirp'); slide(A, B, 4); if (e.act === 2 && !e.halt) { const [a, b] = local(e, p); if (a > -0.3 && a < 1.05 && Math.abs(b) < 0.62 && p.y < e.y + 0.2 && sight()) hits(s, e, K); }
    },
    seeker() {
      if (e.act === 2) { const g = Math.abs(turn(fanAt(e), to)), lit = d < SCAN && g < FAN && sight() && !(p.ghost > 0); e.n = lit ? e.n + DT : 0; if (e.n >= 0.65 && !e.did) { e.did = true; s.witness = { x: p.x, z: p.z, life: 4 }; s.emit('witness', p.x, p.z, e.id); s.enemies.filter((q) => q !== e && FOES[q.k]?.code && q.k !== 'suture').map((q) => [steps(s, q, p), q]).filter(([l]) => l >= 0 && l <= 7).sort((a, b) => a[0] - b[0]).reduce((n, [, q]) => n + (n < 2 && alarm(s, q, p.x, p.z) ? 1 : 0), 0); } } else e.n = 0;
      if (e.act !== 1 || f < 6) return;
    },
    suture() {
      const a = s.enemies.find((q) => q.id === e.link), near = a && (() => { const x = a.x - e.x, z = a.z - e.z, l = Math.hypot(x, z) || 1, t = clamp(((s.p.x - e.x) * x + (s.p.z - e.z) * z) / l, 0, l); return Math.hypot(e.x + x / l * t - s.p.x, e.z + z / l * t - s.p.z) < 0.4 && s.p.y < 1.2; })();
      if (e.act < 3 && (!a || a.hp >= FOES[a.k].hp || Math.hypot(a.x - e.x, a.z - e.z) > 5 || !s.sees(e.x, e.z, a.x, a.z) || (near && e.act === 2))) { e.ct = Math.max(e.ct, B * T); e.act = 3; e.wind = e.go = 0; e.link = 0; s.emit('cue', e.x, e.z, 'suture:cut'); return; } if (a) { spin(e, K, Math.atan2(a.x - e.x, a.z - e.z)); e.ax = a.x; e.az = a.z; }
      if (a && [54, 84, 114].some(pass) && e.n < K.carts) { e.n++; a.hp = Math.min(FOES[a.k].hp, a.hp + K.heal); s.emit('mended', a.x, a.z, e.n); } if (pass(114)) e.link = 0;
    },
    turnkey() {
      spin(e, K, Math.atan2(e.ax - e.x, e.az - e.z)); if (pass(B)) { if (legal(s, e.gate, true)) { const id = s.nextId++; s.seals.push({ id, key: e.gate, x: e.ax, z: e.az, side: +(e.gate[0] === 'v'), hp: SEAL.hp, life: SEAL.life, owner: e.id }); e.link = id; s.doors++; s.emit('sealed', e.ax, e.az); } else s.emit('cue', e.x, e.z, 'turnkey:refused'); }
    },
    veil() { e.yaw += clamp(turn(e.yaw, e.dir), -K.turn * DT, K.turn * DT); if (e.act < 3 && jammed(s)) { e.ct = Math.max(e.ct, B * T); e.act = 3; e.wind = e.go = 0; } },
  })[e.k]();
  if (e.ct >= C * T) { e.act = e.wind = e.go = e.at = e.ct = 0; e.cool = K.wait; if (e.k !== 'suture' && e.k !== 'effigy') e.n = e.k === 'stalker' ? 1 - e.n : 0; if (e.k !== 'turnkey') e.link = 0; s.emit('cue', e.x, e.z, e.k + ':ready'); }
}
function push(s, p, x, z, far) { const l = Math.min(far, Math.max(0, s.ray(p.x, p.z, x, z, far + 0.4) - 0.36)), X = p.x + x * l, Z = p.z + z * l, t = s.traps.find((q) => q.x === cellOf(X) && q.z === cellOf(Z) && TRAPS[q.k]); if (l < 0.05 || t) return; p.vx += x * l * 14; p.vz += z * l * 14; }

// ---------- which passage may the Turnkey shut? ----------
// Never the last way: with every gate and moving wall shut at once, the Runner must still reach every lock, the start and the exit.
export function legal(s, key, late) {
  const m = s.m, p = s.p, n = m.n, [k, i_] = key.split(','), i = +i_; if (m[k][i] || s.gates.has(key) || s.folds.has(key) || s.seals.some((q) => q.key === key) || key === s.door) return false;
  const x = k === 'h' ? i % n : i % (n + 1), z = k === 'h' ? i / n | 0 : i / (n + 1) | 0, ex = k === 'h' ? mid(x) : x * CELL, ez = k === 'h' ? z * CELL : mid(z); if (Math.hypot(p.x - ex, p.z - ez) < (late ? 0.9 : 1.6) || s.enemies.some((q) => Math.abs(q.x - ex) < 0.9 && Math.abs(q.z - ez) < 0.9)) return false;
  for (const [a, b] of k === 'h' ? [[x, z - 1], [x, z]] : [[x - 1, z], [x, z]]) if (!inside(m, a, b) || (m.exit.x === a && m.exit.z === b)) return false;
  const one = oneWay(s.gates1()), seals = s.seals.map((q) => q.key), all = new Set([...seals, ...s.gates.keys(), ...[...s.folds.entries()].filter(([, t]) => t.k !== 'reverse').map(([q]) => q)]), gates = s.gates1(), back = against(gates);
  return [all, new Set([...seals, ...s.gates.keys()]), new Set(seals)].every((bars) => { const shut = (a, b, q) => { const w = edge(m, a, b, q).join(); return w === key || bars.has(w); };
  const there = distances(m, clamp(cellOf(p.x), 0, n - 1), clamp(cellOf(p.z), 0, n - 1), (a, b, q) => shut(a, b, q) || one(a, b, q)); if (![m.exit, m.start, ...m.nodes].every((c) => there[c.z * n + c.x] >= 0)) return false;
  if (!gates.length) return true; const home = distances(m, m.start.x, m.start.z, (a, b, q) => shut(a, b, q) || back(a, b, q)); return there.every((v, i) => v < 0 || home[i] >= 0); // behind a Reverse Gate there must be a way back too
  }); // whether the moving walls happen to be shut or open
}
function passage(s, e) { // the nearest one it may shut, best of all one the Runner could take
  const n = s.m.n, cx = cellOf(e.x), cz = cellOf(e.z), out = []; for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) if (inside(s.m, x, z)) for (const d of [1, 2]) { const q = edge(s.m, x, z, d).join(), ex = mid(x) + (d === 1 ? CELL / 2 : 0), ez = mid(z) + (d === 2 ? CELL / 2 : 0), l = Math.hypot(ex - e.x, ez - e.z); if (l > FOES.turnkey.range || l < 0.9 || !s.sees(e.x, e.z, ex, ez)) continue; out.push([l + Math.hypot(ex - s.prey.x, ez - s.prey.z) * 0.6, q, ex, ez]); }
  return out.sort((a, b) => a[0] - b[0]).find((q) => legal(s, q[1]));
}
function lane(s, e) { // where the Veil hangs its curtain: the middle of the nearest open edge between it and the Runner
  const cx = cellOf(e.x), cz = cellOf(e.z), out = []; for (let d = 0; d < 4; d++) { if (wallAt(s.m, cx, cz, d) || !inside(s.m, cx + DIRS[d][0], cz + DIRS[d][1])) continue; const x = mid(cx) + DIRS[d][0] * CELL / 2, z = mid(cz) + DIRS[d][1] * CELL / 2, l = Math.hypot(x - e.x, z - e.z); if (l <= 3 && !s.last(cx + DIRS[d][0], cz + DIRS[d][1])) out.push([Math.hypot(x - e.lx, z - e.lz), x, z, Math.atan2(DIRS[d][0], DIRS[d][1])]); } return out.sort((a, b) => a[0] - b[0])[0];
}

// ---------- one tick ----------
export function think(s, e) {
  const K = FOES[e.k], p = s.prey, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.01, to = Math.atan2(dx, dz); for (const q of ['hurt', 'wait', 'barred', 'patient']) e[q] = Math.max(0, (e[q] || 0) - DT); if (e.open > 0 && (e.open -= DT) <= 0) { e.open = 0; e.sh = K.shield; s.emit('cue', e.x, e.z, 'warden:guard'); }
  if (K.shield && !(e.sh > 0) && !e.open) e.open = 4; if (!e.act) e.cool = Math.max(0, (e.cool || 0) - DT); height(s, e, K);
  if ((e.act === 1 && !(e.wind > 0)) || (e.act === 2 && !(e.go > 0)) || (e.act && e.stun > 0)) stop(s, e); // something outside interrupted it
  if (e.stun > 0) { e.stun = Math.max(0, e.stun - DT); e.vx = e.vz = 0; return; }
  const see = notice(s, e, K, d, to), mad = s.frenzy > 0 && s.near(e) >= 0 && s.near(e) < 14, go = K.speed * (mad ? 1.35 : 1) * (s.training ? 0.6 : 1), calm = go * (K.speed > 3 ? 0.42 : 0.62), l = Math.hypot(e.lx - e.x, e.lz - e.z);
  if (mad && e.mood < 2 && !e.act) { e.lx = p.x; e.lz = p.z; e.hunt = e.known = 5; wake(s, e); }
  if (e.act) { strike(s, e, K, see); return; }
  if (e.hail > 0) { e.hail = Math.max(0, e.hail - DT); step(s, e, 0, 0, 0, to); return; }
  if (e.k === 'suture' && aid(s, e, K, go, see)) return;
  if (e.k === 'turnkey') { const q = e.link && s.seals.find((t) => t.id === e.link); if (e.link && !q) e.link = 0; }
  if (e.mood === 2) { step(s, e, 0, 0, 0, Math.atan2(e.lx - e.x, e.lz - e.z)); if ((e.mt -= DT) <= 0) e.mood = 3; return; }
  if (e.mood === 0) { patrol(s, e, K, calm); return; }
  if (e.mood === 5) { const q = e.o === 4 && e.r ? goalOf(s, e) : e.o === 2 ? [e.x, e.z] : [e.hx, e.hz]; if (Math.hypot(q[0] - e.x, q[1] - e.z) < 0.5 || !travel(s, e, q[0], q[1], calm)) { e.mood = 0; e.hunt = e.known = 0; e.goal = -1; } return; }
  if (e.mood === 4) { step(s, e, 0, 0, 0); if ((e.mt -= DT) <= 0) { e.mood = 5; e.hunt = e.known = 0; } return; }
  const search = (t = 3) => { e.mood = 4; e.mt = t; e.goal = -1; e.vx = e.vz = 0; };
  if (e.mood === 1) { if (e.k === 'stalker' && l > 1.5 && l < CELL * 1.6 && !s.sees(e.x, e.z, e.lx, e.lz)) { search(5); s.emit('cue', e.x, e.z, 'stalker:lurk'); return; } if (l < 1 || (see && l < 2) || !travel(s, e, e.lx, e.lz, go * 0.66)) search(); return; } // the Stalker stops one corner away and listens
  // after the Runner
  if (!see) { if (l < 0.8 || !travel(s, e, e.lx, e.lz, go)) search(); return; }
  const open = s.clear(e, p, Math.min(0.4, K.r)), ready = !(e.cool > 0) && !(p.safe > 0), walk = (v = go) => { if (!travel(s, e, p.x, p.z, v)) step(s, e, 0, 0, 0, to); }, hold = (near, far, side = 0) => { const v = d < near ? -1 : d > far ? 1 : 0, x = dx / d * v + dz / d * side, z = dz / d * v - dx / d * side, m = Math.hypot(x, z); step(s, e, m ? x / m : 0, m ? z / m : 0, m ? go * 0.7 : 0, to); }, faced = Math.abs(turn(e.yaw, to)) < 0.6;
  ({
    stalker() { if (ready && d < K.range && open && faced && begin(s, e, K, to)) return; if (!ready && d < 4.2) hold(3.2, 4.4, e.id % 2 ? 0.8 : -0.8); else walk(); },
    brute() { if (ready && d < K.range && open && faced && begin(s, e, K, to)) return; if (d < 1.6) hold(0, 9); else walk(); },
    skitter() { if (ready && d < K.range && open && faced && begin(s, e, K, to)) return; const w = Math.sin(s.t * 1.7 + e.id * 2); if (!ready && d < 3.6) hold(2.4, 3.6, w > 0 ? 1 : -1); else if (open && d < 6 && d > 2) { const a = to + (e.id % 2 ? 0.55 : -0.55); step(s, e, Math.sin(a), Math.cos(a), go); } else walk(); }, // from the side
    warden() { if (ready && d < K.range && open && faced && begin(s, e, K, to)) return; if (d < K.range * 0.8) hold(0, 9); else walk(); },
    effigy() { if (!e.n && !e.waved && d > K.range + 0.6) { e.waved = 1; e.hail = 1.5; s.emit('cue', e.x, e.z, 'effigy:hello'); return; } if (ready && d < K.range - 0.2 && open && faced && begin(s, e, K, to)) return; if (!ready && d < 4.5) hold(3.4, 4.6); else walk(e.n ? go : go * 0.6); },
    ticker() { if (ready && d < K.range && d > 1.5 && open && faced && begin(s, e, K, to)) return; if (open && d < 6) hold(ready ? 2.6 : 3.4, ready ? 4 : 5, Math.sin(s.t * 1.4 + e.id) > 0 ? 1 : -1); else walk(); },
    seeker() { if (ready && d < K.range - 0.4 && faced && begin(s, e, K, to)) return; if (open && d < 7) hold(3.4, 5.2, Math.sin(s.t * 0.7 + e.id) * 0.7); else walk(); },
    suture() { hide(s, e, go); },
    turnkey() { if (ready && !e.link && (e.think = (e.think || 0) - 1) <= 0) { e.think = 20; const q = passage(s, e); if (q && begin(s, e, K, Math.atan2(q[2] - e.x, q[3] - e.z), { gate: q[1], ax: q[2], az: q[3] })) return; } if (!ready || d < 3) hide(s, e, go); else walk(go * 0.8); },
    veil() { if (ready && !jammed(s) && !(p.link > 0) && d < SIGHT) { const q = lane(s, e); if (q && begin(s, e, K, q[3], { ax: q[1], az: q[2] })) return; } if (d < 4) hold(3, 9); else step(s, e, 0, 0, 0, to); },
  })[e.k]();
}
function aid(s, e, K, go, see) { // the Suture looks after the nearest damaged machine
  if (e.n >= K.carts) return false; const list = s.enemies.filter((q) => q !== e && FOES[q.k]?.code && q.k !== 'suture' && q.hp > 0 && q.hp < FOES[q.k].hp && Math.hypot(q.x - e.x, q.z - e.z) < 14).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)), a = list[0]; if (!a) return false;
  const d = Math.hypot(a.x - e.x, a.z - e.z), ok = d < K.range && s.sees(e.x, e.z, a.x, a.z); if (!(e.cool > 0) && ok && Math.abs(turn(e.yaw, Math.atan2(a.x - e.x, a.z - e.z))) < 0.7) return begin(s, e, K, e.yaw, { link: a.id, ax: a.x, az: a.z }); if (d < 2.5 && ok) { step(s, e, 0, 0, 0, Math.atan2(a.x - e.x, a.z - e.z)); return true; } return travel(s, e, a.x, a.z, go);
}
function hide(s, e, go) { // the neighbouring cell that is furthest from the last place it saw the Runner
  const n = s.m.n, cx = cellOf(e.x), cz = cellOf(e.z), f = distances(s.m, clamp(cellOf(e.lx), 0, n - 1), clamp(cellOf(e.lz), 0, n - 1)); let best = [cx, cz], far = f[cz * n + cx] + (s.sees(e.x, e.z, e.lx, e.lz) ? 0 : 1.5);
  for (let d = 0; d < 4; d++) { const x = cx + DIRS[d][0], z = cz + DIRS[d][1]; if (!roamer(s, e, d)) continue; const v = f[z * n + x] + (s.sees(mid(x), mid(z), e.lx, e.lz) ? 0 : 1.5); if (v > far) { far = v; best = [x, z]; } } travel(s, e, mid(best[0]), mid(best[1]), go);
}
// How much of a frontal blow the guard takes: it covers 50 degrees to either side and is aside while the baton swings.
export const guarded = (e, x, z) => e.sh > 0 && !(e.stun > 0) && !(e.act > 0 && frame(e) < 57) && Math.abs(turn(e.yaw, Math.atan2(x - e.x, z - e.z))) < GUARD;
