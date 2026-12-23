// Dead End: menus, rooms, the Architect's editor, and what each of the three players sees and does.
// The Runner's computer works out the run and tells the others about it. The host's computer keeps the room.
import { CELL, DIRS, TRAPS, ENEMIES, RIFT, WEAPONS, SIZES, THEMES, OPTIONS, DEFAULTS, DT, HOLD, ORDERS, POWERS, TOOLS, MORTAR, BEAM, cleanKit, priceOf, earned, pathTo, trimRoute, isLoop, cleanSet, cleanMaze, empty, inside, edge, wallAt, rim, solvable, taken, thingAt, spent, crowd, canPlace, generate, populate, Sim, bot } from './rules.mjs';
import { load } from './models.mjs';
import { View, LOOKS, PINGS } from './view.mjs';
import { puzzle, kindOf, NAMES, isCode, codeOf, sign } from './puzzles.mjs';
import * as Sound from './sound.mjs';
const $ = (id) => document.getElementById(id), { sfx } = Sound, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mid = (c) => (c + 0.5) * CELL, any = () => Math.random() * 1e9 | 0;
const el = (tag, text = '', css = '') => { const e = document.createElement(tag); e.textContent = text; e.className = css; return e; };
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem('deadend-' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('deadend-' + k, JSON.stringify(v)); } catch { /* private window */ } } };
const parts = ['runner', 'hands', 'gauntlet', 'gun0', 'gun1', 'gun2', 'gun3', 'gun4', 'gun5', 'skitter', 'seeker', 'brute', 'ticker', 'effigy', 'warden', 'machines', 'works', 'props'];
await load(parts, document.querySelector('meta[name=build]').content, (k) => { $('load').textContent = `Carving the statues… ${Math.round(k * 100)}%`; }); $('load').textContent = 'Pouring the concrete…';
const prefs = { music: 0.5, fx: 0.8, mouse: 1, quality: 2, ...store.get('prefs') }, view = new View($('c')); view.setQuality(prefs.quality); Sound.setVol({ music: prefs.music, fx: prefs.fx });
const ROLES = { architect: ['The Architect', 'Builds the maze against the clock, then makes trouble.', 'Empty: the computer builds'], runner: ['The Runner', 'Fights through the maze in first person.', 'Empty: the computer runs'], oracle: ['The Oracle', 'Guides from above and solves the locks.', 'Empty: locks open slowly'] };
// ---------- money and equipment, kept in this browser ----------
const wallet = { coins: 150, owned: [], ...store.get('wallet') }; if (!Number.isFinite(wallet.coins)) wallet.coins = 0; if (!Array.isArray(wallet.owned)) wallet.owned = [];
const has = (id) => !priceOf(id) || wallet.owned.includes(id), mine_ = (k) => cleanKit({ powers: k?.powers?.filter?.(has), guns: k?.guns?.filter?.(has), tools: k?.tools?.filter?.(has), mortar: has('mortar') }); let kit = mine_(store.get('kit'));
const keep = () => { store.set('wallet', wallet); store.set('kit', kit); if (net && room) { if (isHost()) { room.kits[net.id] = kit; share(); } else post({ t: 'kit', kit }, net.host); } }, kitOf = (role) => cleanKit(room.kits[room.roles[role]]);
const CALLS = ['Go left', 'Go right', 'Straight on', 'Stop!', 'Behind you!', 'Run!'];

// ---------- the room ----------
let net = null, room = null, scene = '', sim = null, paused = false, noteLeft = 0;
const fresh = () => ({ phase: 'lobby', set: cleanSet(store.get('set')), roles: { architect: null, runner: null, oracle: null }, left: 0, round: 0, seed: 1, wins: {}, result: null, maze: null, kits: {} });
const isHost = () => !!net && net.host === net.id, myRole = () => Object.keys(ROLES).find((r) => room?.roles[r] === net?.id) || null, boss = () => room.roles.runner || net.host, amBoss = () => boss() === net.id, alone = () => !net?.ws;
const post = (m, to) => { if (net?.ws?.readyState === 1) net.ws.send(JSON.stringify({ m, ...(to ? { to } : {}) })); };
const tell = (id, m) => { if (id === net.id) got(net.id, m); else if (id) post(m, id); };
function share(full) { if (!isHost()) return; const { maze, ...rest } = room; post({ t: 'room', room: full ? { ...rest, maze } : rest }); apply(); }
function seat() { // everyone present gets a role while there are any left
  for (const r in room.roles) if (room.roles[r] && !net.peers.has(room.roles[r])) room.roles[r] = null;
  for (const id of net.peers.keys()) if (!Object.values(room.roles).includes(id)) { const r = ['runner', 'architect', 'oracle'].find((k) => !room.roles[k]); if (r) room.roles[r] = id; }
}
function connect(code, make) {
  const name = $('name').value.trim() || 'Player'; store.set('name', name); $('say').textContent = 'Connecting…'; let mine; try { mine = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/maze-rooms`); } catch { $('say').textContent = 'Could not connect. Check your internet and try again.'; return; }
  let open = false, why = ''; mine.onopen = () => mine.send(JSON.stringify({ join: code, make, name, v: document.querySelector('meta[name=build]').content }));
  mine.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.no) { why = { old: 'The game was updated. Reload the page to get the new version.', none: 'No room has that code. Check it with your friend.', taken: 'taken', full: 'That room already has three people.' }[m.no]; return; }
    if (m.you) { open = true; $('say').textContent = ''; net = { ws: mine, id: m.you, host: m.host, code, peers: new Map(m.peers) }; room = fresh(); scene = ''; if (isHost()) { room.kits[net.id] = kit; seat(); share(true); } else post({ t: 'kit', kit }, net.host); apply(); return; }
    if (!net || net.ws !== mine) return;
    if (m.in) { net.peers.set(m.in, m.name); if (isHost()) { seat(); share(true); } note(`${m.name} joined`); drawLobby(); }
    if (m.out) { const gone = net.peers.get(m.out), had = Object.keys(ROLES).find((r) => room.roles[r] === m.out); net.peers.delete(m.out); net.host = m.host; if (isHost()) left(had); note(`${gone || 'Someone'} left`); drawLobby(); }
    if (m.m) got(m.f, m.m);
  };
  mine.onclose = () => { if (why === 'taken') { connect(newCode(), true); return; } if (!open) { $('say').textContent = why || 'Could not connect. Check your internet and try again.'; return; } if (net?.ws === mine) { quit(); show('online'); $('say').textContent = 'The connection was lost. Join again with the same code.'; } };
}
const newCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random() * 24 | 0]).join('');
function left(role) { // the host tidies up after someone leaves
  seat(); if (role === 'runner' && room.phase === 'run') { room.phase = 'lobby'; room.result = null; } else if (role === 'architect' && room.phase === 'build' && !room.roles.architect) { begin(); return; } share(true);
}
function begin() { // from building to running
  const n = SIZES[room.set.size], seed = any(); let m = room.maze && cleanMaze(room.maze, n, room.set); if (!m || !solvable(m)) m = populate(generate(n, seed), room.set, seed); Object.assign(room, { maze: m, seed, phase: 'run', left: 0, result: null }); share(true);
}
function start(swap) {
  if (swap) { const r = room.roles, order = ['runner', 'architect', 'oracle'], ids = order.map((k) => r[k]).filter(Boolean); if (ids.length > 1) { const used = order.filter((k) => r[k]), next = {}; used.forEach((k, i) => { next[k] = ids[(i + ids.length - 1) % ids.length]; }); Object.assign(r, next); } else { const k = order.find((q) => r[q]), to = order[(order.indexOf(k) + 1) % 3]; r[to] = r[k]; r[k] = null; } }
  room.round++; room.maze = null; room.result = null; if (room.roles.architect) { room.phase = 'build'; room.left = room.set.build; share(true); } else begin();
}
function got(f, m) {
  if (!room || !m || typeof m !== 'object') return; const by = (r) => room.roles[r] === f;
  if (m.t === 'room' && f === net.host && m.room) { const q = m.room, ids = (v) => (net.peers.has(v) ? v : null); if (!['lobby', 'build', 'run', 'end'].includes(q.phase)) return; const set = cleanSet(q.set); room = { phase: q.phase, set, roles: { architect: ids(q.roles?.architect), runner: ids(q.roles?.runner), oracle: ids(q.roles?.oracle) }, left: +q.left || 0, round: q.round | 0, seed: q.seed | 0, wins: q.wins || {}, kits: Object.fromEntries(Object.entries(q.kits || {}).filter(([id]) => net.peers.has(id)).map(([id, k]) => [id, cleanKit(k)])), result: q.result || null, maze: q.maze === undefined ? room.maze : q.maze && cleanMaze(q.maze, SIZES[set.size], set) }; apply(); }
  if (m.t === 'kit' && isHost()) { room.kits[f] = cleanKit(m.kit); share(); }
  if (m.t === 'role' && isHost() && room.phase === 'lobby' && Object.hasOwn(ROLES, m.r)) { const mine = Object.keys(ROLES).find((r) => by(r)), other = room.roles[m.r]; if (mine) room.roles[mine] = other; if (mine || !other) room.roles[m.r] = f; share(); }
  if (m.t === 'maze' && by('architect') && room.phase === 'build') { room.maze = cleanMaze(m.maze, SIZES[room.set.size], room.set); if (myRole() === 'oracle') view.refresh({ ...room.maze, things: [] }); if (m.done && isHost()) begin(); }
  if (m.t === 's' && f === boss() && sim && !amBoss() && scene.startsWith('run')) { if (Number.isFinite(m.s?.t) && m.s.t > (tape.at(-1)?.s.t ?? heading)) tape.push(m); }
  if (m.t === 'act' && amBoss() && sim && (by('oracle') ? kitOf('oracle').tools : by('architect') ? ['dark', 'frenzy', 'ambush', 'over', ...(kitOf('architect').mortar ? ['mortar'] : [])] : []).includes(m.k)) sim.power(m.k, m.x | 0, m.z | 0);
  if (m.t === 'solve' && amBoss() && sim && by('oracle')) sim.seal(m.i | 0);
  if (m.t === 'ping' && by('oracle') && Number.isFinite(m.x) && Number.isFinite(m.z) && ['go', 'goal', 'loot', 'danger', 'enemy'].includes(m.k) && sim) { view.ping(m.x, m.z, m.k, m.id | 0); sfx('ping', m.k, [m.x, m.z]); }
  if (m.t === 'call' && by('oracle') && CALLS[m.i]) { shout(CALLS[m.i]); sfx('call'); } if (m.t === 'ask' && by('runner')) { shout('Which way?'); sfx('call'); if (sim) view.ping(sim.p.x, sim.p.z, 'ask'); }
  if (m.t === 'over' && isHost() && f === boss() && room.phase === 'run') { const won = m.state === 'won'; room.phase = 'end'; room.result = { won, why: String(m.why || '').slice(0, 60), time: +m.time || 0, kills: m.kills | 0, hurt: m.hurt | 0, locks: m.locks | 0 }; for (const r of won ? ['runner', 'oracle'] : ['architect']) if (room.roles[r]) room.wins[room.roles[r]] = (room.wins[room.roles[r]] || 0) + 1; share(); }
}
function apply() { const key = `${room.phase} ${room.round} ${myRole()}`; if (sim) sim.oracle = !!room.roles.oracle; if (key === scene) { if (room.phase === 'lobby') drawLobby(); return; } scene = key; enter(); }
function quit() { const n = net; net = null; room = null; scene = ''; sim = null; demo = null; n?.ws?.close(); document.exitPointerLock?.(); title(); show('home'); }

// ---------- sheets ----------
const SHEETS = ['home', 'online', 'lobby', 'help', 'settings', 'pause', 'end', 'shop']; let sheet = 'home', before = 'home';
function show(s) { if (s !== 'shop' && demo) { demo = null; view.stand = null; if (!sim) title(); } if (s === 'help' || s === 'settings') before = sheet; sheet = s; for (const k of SHEETS) $(k).hidden = k !== s; $('hud').hidden = !scene || scene.startsWith('lobby') || ['home', 'online', 'shop'].includes(s); paused = !!s; for (const k in keys) keys[k] = false; fire = false; if (s) { document.exitPointerLock?.(); $(s).querySelector('button.go:not(:disabled), button')?.focus({ preventScroll: true }); } else $('c').focus(); }
let staged = ''; function title(theme = room?.set.theme || store.get('set')?.theme || 'monolith') { if (demo || (staged === theme && view.mode === 'show')) return; staged = theme; view.stage(generate(13, 77, 0.1), theme); Object.assign(Sound.state, { theme, scene: 'menu', top: true, heat: 0 }); }
const note = (s, secs = 3.5) => { $('note').textContent = s; noteLeft = secs; if (room?.phase === 'lobby') $('lobbySay').textContent = s; };
const shout = (s) => { const e = $('shout'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
const LABEL = { build: ['Building time', (v) => `${v / 60} min`], run: ['Time to escape', (v) => `${v / 60} min`], size: ['Maze size', (v) => `${v[0].toUpperCase() + v.slice(1)}, ${SIZES[v]} × ${SIZES[v]}`], enemies: ['Enemy limit', String], traps: ['Trap points', String], lives: ['Runner lives', String] };
function drawLobby() {
  if (!room || room.phase !== 'lobby') return; const host = isHost(), mine = myRole(); $('lobbyName').textContent = alone() ? 'Play alone' : 'Your room'; $('codeBox').hidden = alone(); $('codeText').textContent = net.code || '';
  $('roles').replaceChildren(...Object.entries(ROLES).map(([r, [name, about, gap]]) => { const b = el('button', '', r === mine ? 'mine' : ''), id = room.roles[r]; b.dataset.r = r; b.setAttribute('aria-pressed', 'false'); b.append(el('h3', name), el('span', about), el('b', id ? (id === net.id ? (alone() ? 'You' : `${net.peers.get(id)} (you)`) : net.peers.get(id)) : gap)); b.onclick = () => { sfx('click'); tell(net.host, { t: 'role', r }); }; return b; }));
  $('opts').replaceChildren(...Object.entries(LABEL).map(([k, [name, f]]) => { const l = el('label', name, 'f'), s = el('select'); s.disabled = !host; for (const v of OPTIONS[k]) { const o = el('option', f(v)); o.value = v; o.selected = v === room.set[k]; s.append(o); } s.onchange = () => { room.set[k] = OPTIONS[k][s.selectedIndex]; store.set('set', room.set); share(); }; l.append(s); return l; }));
  $('themes').replaceChildren(...THEMES.map((t) => { const b = el('button', LOOKS[t].name), hex = (c) => '#' + c.toString(16).padStart(6, '0'); b.style.background = `linear-gradient(${hex(LOOKS[t].sky[0])},${hex(LOOKS[t].sky[1])} 34%,${hex(LOOKS[t].cap || 0x3f7a34)} 34% 52%,#26363f 52%)`; b.disabled = !host && t !== room.set.theme; b.setAttribute('aria-pressed', t === room.set.theme); b.onclick = () => { if (!host) return; sfx('click'); room.set.theme = t; store.set('set', room.set); share(); }; return b; }));
  $('bStart').disabled = !host; $('bStart').textContent = host ? 'Start' : 'Waiting for the host to start'; title(room.set.theme);
}

// ---------- changing phase ----------
let maze = null, cool = {}, energy = 50, ambushes = 0, aim = null, puz = -1, sendIn = 0, events = [], overSent = false, seen = null, lead = 0, clockWas = 0;
function enter() {
  demo = null; view.stand = null; if (room.phase !== 'end') paid = false; const role = myRole(), { phase, set } = room, n = SIZES[set.size]; aim = null; puz = -1; $('puz').hidden = true; $('deck').replaceChildren(); $('pins').replaceChildren(); $('shout').className = ''; $('note').textContent = '';
  if (phase === 'lobby') { sim = null; show('lobby'); drawLobby(); return; }
  if (phase === 'end') { ending(); return; }
  staged = ''; view.role = role || 'oracle'; view.squash = 1; Object.assign(Sound.state, { theme: set.theme, scene: phase, heat: 0 }); lead = 0; const eyes = role === 'runner';
  if (phase === 'build') {
    sim = null; if (eyes) { const seed = any(), m = generate(6, seed, 0.55); m.things = []; for (const k of ['skitter', 'seeker', 'brute', 'ticker', 'effigy', 'warden']) { const [x, z] = [any() % 6, any() % 6]; if (!canPlace(m, { traps: 9, enemies: 12 }, k, x, z)) m.things.push({ k, x, z, d: 0, o: 0 }); } sim = new Sim(m, { ...set, enemies: 9, traps: 9 }, seed, { training: true, kit }); view.build(m, set.theme); note('The Architect is building. Try your weapons and powers in here.', 8); }
    else { maze = room.maze ? cleanMaze(room.maze, n, set) : empty(n); view.build(role === 'architect' ? maze : { ...maze, things: [] }, set.theme); view.squash = 0.4; }
    if (role === 'architect') { undo = []; tool = 'wall'; drawTools(); view.fit(254, 0); view.top.d *= 1.12; view.top.z += view.top.d * 0.045; } else if (!eyes) { view.fit(0, 340); practise(); note('Walls go up as the Architect builds. Practise the locks meanwhile.', 8); }
  } else {
    maze = room.maze; sim = new Sim(maze, set, room.seed, { oracle: !!room.roles.oracle, kit: room.roles.runner ? kitOf('runner') : luck(room.seed) }); view.build(maze, set.theme); view.rise = 0; if (!eyes) view.squash = 0.55; events = []; overSent = false; tape = []; heading = -1; clock = 0; behind = 0.16; seen = new Set(); acts = role === 'oracle' ? Object.fromEntries(kitOf('oracle').tools.map((k, i) => [k, [TOOLS[k].name, 'QWE'[i], TOOLS[k].wait]])) : role === 'architect' ? { dark: ['Blackout', '1', 45], frenzy: ['Frenzy', '2', 40], ambush: ['Ambush', '3', 30], over: ['Overload traps', '4', 35], ...(kitOf('architect').mortar ? { mortar: ['Mortar', '5', 25] } : {}) } : {}; cool = Object.fromEntries(Object.keys(TOOLS).map((k) => [k, TOOLS[k].first])); energy = 40; ambushes = 3; if (!eyes) deck(role); sfx('begin');
    note({ runner: 'Wake the three locks, then get out', oracle: 'Click the map to lead the Runner. Click an enemy to track it. Right-click warns of danger', architect: 'They are in. Make it hurt' }[role] || 'You are watching this run', role === 'oracle' ? 10 : 6);
  }
  view.mode = eyes ? 'eyes' : 'top'; view.top.tilt = phase === 'build' ? 1.32 : 1.2; view.grid.visible = phase === 'build' && !eyes; Sound.state.top = !eyes; $('runnerHud').hidden = !eyes; $('locks').hidden = phase === 'build'; $('map').hidden = phase === 'build' || !!room.roles.oracle; $('tools').hidden = $('under').hidden = !(phase === 'build' && role === 'architect'); if (eyes) belt(); show(''); if (eyes) lockMouse();
}
function ending() { const r = room.result || {}, good = myRole() === 'architect' ? !r.won : r.won; document.exitPointerLock?.(); setTimeout(() => { if (room?.phase !== 'end') return; show('end'); $('endName').textContent = r.won ? 'Escaped' : 'Dead end'; $('endWhy').textContent = `${r.why}.`; sfx(good ? 'won' : 'lost'); const role = myRole(); if (role && !paid) { paid = true; gain = earned(role, { time: r.time || 0, won: !!r.won, hurt: r.hurt || 0, locks: r.locks || 0, kills: r.kills || 0 }); wallet.coins += gain; store.set('wallet', wallet); } $('gain').textContent = role ? `You earned ${gain} coins and now have ${wallet.coins}.` : ''; $('endStats').replaceChildren(...[['Time', time(r.time)], ['Enemies destroyed', r.kills], ['Damage taken', r.hurt], ['Locks opened', `${r.locks} of 3`]].flatMap(([a, b]) => [el('dt', a), el('dd', String(b))]));
  $('score').textContent = alone() ? '' : 'Rounds won: ' + [...net.peers].map(([id, name]) => `${name} ${room.wins[id] | 0}`).join(', '); $('endAct').hidden = !isHost(); $('bSwap').textContent = net.peers.size > 1 ? 'Swap roles and go again' : 'Play the next role'; $('endWait').textContent = isHost() ? '' : 'Waiting for the host to choose what is next.'; }, 1300); $('note').textContent = r.won ? 'The Runner is out' : r.why || ''; noteLeft = 9; }
const time = (s) => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };

// ---------- the Architect's editor ----------
let tool = 'wall', rot = 0, order = 0, undo = [], stroke = null, hover = null, syncIn = 0, dirty = false;
const WALLS = { wall: ['Wall', 'Drag along the grid lines. Start on a wall to take it down.'], phantom: ['Phantom wall', 'Looks like a wall, but the Runner can walk through it.'], move: ['Move', 'Drag the start, the exit, a lock or anything you placed.'], erase: ['Erase', 'Drag over walls and traps. The right mouse button does this too.'] };
const FOES = { ...ENEMIES, rift: RIFT }, about = (k) => WALLS[k]?.[1] || (TRAPS[k] || FOES[k]).about + (TRAPS[k]?.turn || FOES[k] ? ' R turns it.' : '') + (ENEMIES[k] ? ` ${ORDERS[order][0]}: ${ORDERS[order][1]}` : '');
function drawTools() {
  const set = room.set, box = $('tools'), put = (name, right, list) => { const s = el('section'), h = el('h3', name), g = el('div', '', 'pick'); if (right) h.append(el('span', right)); if (name === 'Traps') list = list.filter(([k]) => has(k)); for (const [k, label, cost, no] of list) { const b = el('button', label); if (cost) b.append(el('small', String(cost))); b.disabled = !!no; b.setAttribute('aria-pressed', k === tool); b.onclick = () => { tool = k; rot = 0; order = 0; sfx('click'); drawTools(); }; b.onmouseenter = () => { $('about').textContent = about(k); }; g.append(b); } s.append(h, g); return s; }, at = box.scrollTop;
  box.replaceChildren(put('Build', '', Object.entries(WALLS).map(([k, v]) => [k, v[0]])), put('Traps', `${set.traps - spent(maze)} points left`, Object.entries(TRAPS).map(([k, v]) => [k, v.name, v.cost, spent(maze) + v.cost > set.traps])), put('Enemies', `${set.enemies - crowd(maze)} left`, Object.entries(FOES).map(([k, v]) => [k, v.name, v.cap, crowd(maze) + v.cap > set.enemies && !(ENEMIES[k] && maze.things.some((t) => t.k === k))]))); box.scrollTop = at; $('about').textContent = about(tool);
  $('orders').hidden = !ENEMIES[tool]; $('orders').replaceChildren(...ORDERS.map(([name], i) => { const b = el('button', name); b.setAttribute('aria-pressed', i === order); b.onclick = () => { order = i; sfx('click'); drawTools(); }; return b; }));
  const act = (name, f, go) => { const b = el('button', name, go ? 'go' : ''); b.onclick = () => { f(); b.blur(); }; return b; };
  $('moves').replaceChildren(act('Undo', back), act('Make a maze for me', () => { remember(); const g = generate(maze.n, any(), 0.12), keep = maze.things; maze = { ...g, things: [] }; for (const t of keep) if (!canPlace(maze, set, t.k, t.x, t.z)) maze.things.push(t); changed(); }), act('Fill in traps and enemies', () => { remember(); populate(maze, set, any(), Object.keys(TRAPS).filter(has)); changed(); }), act('Clear', () => { remember(); maze = empty(maze.n); changed(); }), act('Finished, let them in', () => { tell(net.host, { t: 'maze', maze, done: true }); }, true));
}
const remember = () => { undo.push(JSON.stringify(maze)); if (undo.length > 60) undo.shift(); };
function back() { if (!undo.length) return; maze = JSON.parse(undo.pop()); sfx('erase'); changed(); }
function changed(tools = true) { for (const t of maze.things) if (t.o === 4 && t.r && stroke?.t !== t) { t.r = trimRoute(maze, t.r, t.x, t.z); if (!t.r) { delete t.r; t.o = 0; } } view.refresh(maze); dirty = true; if (tools) drawTools(); }
function near(px, py) { // the edge and the cell under the mouse
  const q = view.pick(px, py); if (!q) return null; const gx = q[0] / CELL, gz = q[1] / CELL, x = Math.floor(gx), z = Math.floor(gz), n = maze.n; if (gx < -0.4 || gz < -0.4 || gx > n + 0.4 || gz > n + 0.4) return null;
  const vx = Math.round(gx), hz = Math.round(gz), dv = Math.abs(gx - vx), dh = Math.abs(gz - hz), d = dv < dh ? (vx > gx ? 1 : 3) : (hz > gz ? 2 : 0); const e = dv < dh ? ['v', vx, clamp(z, 0, n - 1)] : ['h', clamp(x, 0, n - 1), hz], along = dv < dh ? gz - z : gx - x;
  return { gx, gz, x, z, d, edge: e, close: Math.min(dv, dh) < 0.3 && along > 0.16 && along < 0.84, rim: e[0] === 'v' ? e[1] <= 0 || e[1] >= n : e[2] <= 0 || e[2] >= n, i: e[0] === 'v' ? e[2] * (n + 1) + e[1] : e[2] * n + e[1] };
}
function facing(k, q) { // turn things the way that makes sense there
  const open = (d) => inside(maze, q.x, q.z) && !wallAt(maze, q.x, q.z, d); if (k === 'gate') return (q.d + rot) % 4; if (k === 'darts') { const far = [0, 1, 2, 3].map((d) => { let i = 0; while (i < 5 && inside(maze, q.x + DIRS[d][0] * i, q.z + DIRS[d][1] * i) && !wallAt(maze, q.x + DIRS[d][0] * i, q.z + DIRS[d][1] * i, d)) i++; return i; }); return (far.indexOf(Math.max(...far)) + rot) % 4; } if (k === 'laser' || k === 'blade') return ((open(0) || open(2)) && !(open(1) || open(3)) ? 0 : (open(1) || open(3)) && !(open(0) || open(2)) ? 1 : 0) + rot & 1; if (FOES[k]) { const w = [0, 1, 2, 3].map((d) => (d + rot) % 4); return w.find(open) ?? w[0]; } return 0;
}
const grabbed = (q) => { const is = (c) => c.x === q.x && c.z === q.z; if (is(maze.start)) return ['start']; if (is(maze.exit)) return ['exit']; const i = maze.nodes.findIndex(is); if (i >= 0) return ['node', i]; const t = thingAt(maze, q.x, q.z); return t ? ['thing', maze.things.indexOf(t)] : null; };
function setWall(q, v) { const [k] = q.edge, was = maze[k][q.i]; if (q.rim || was === v) return false; maze[k][q.i] = v; if (v && !solvable(maze)) { maze[k][q.i] = was; note('The Runner needs a real way to every lock and the exit', 2.5); return false; } if (v) maze.things = maze.things.filter((t) => t.k !== 'gate' || edge(maze, t.x, t.z, t.d).join() !== `${k},${q.i}`); return true; }
function erase(q) { let hit = false; if (q.close && maze[q.edge[0]][q.i]) hit = setWall(q, 0); else if (!q.close) { const t = thingAt(maze, q.x, q.z); if (t) { maze.things.splice(maze.things.indexOf(t), 1); hit = true; } } if (hit) { sfx('erase'); changed(); } }
function brush(q) {
  if (!q || !stroke) return; if (stroke.k === 'erase') { erase(q); return; }
  if (stroke.k === 'wall') { if (!q.close) return; const [k] = q.edge; stroke.v ??= maze[k][q.i] === stroke.to ? 0 : stroke.to; if (setWall(q, stroke.v)) { sfx(stroke.v ? 'wall' : 'erase'); changed(false); } return; }
  if (stroke.k === 'route') { walkTo(stroke.t, q.x, q.z); return; }
  if (stroke.k === 'move' && stroke.grab && inside(maze, q.x, q.z)) {
    const [what, i] = stroke.grab, copy = JSON.parse(JSON.stringify(maze)); let spot = what === 'exit' ? copy.exit : what === 'start' ? copy.start : what === 'node' ? copy.nodes[i] : copy.things[i]; if (spot.x === q.x && spot.z === q.z && what !== 'exit') return;
    if (what === 'exit') { const d = [q.d, 0, 1, 2, 3].find((w) => rim(maze, q.x, q.z, w)); if (d === undefined || (spot.x === q.x && spot.z === q.z && spot.d === d)) return; spot.d = d; } if (taken(maze, q.x, q.z) && !(spot.x === q.x && spot.z === q.z)) return; spot.x = q.x; spot.z = q.z; if (stroke.r0) { const to = pathTo(copy, q.x, q.z, stroke.r0[0], stroke.r0[1]), r = [q.x, q.z, ...to, ...stroke.r0.slice(2)]; for (let j = 4; j + 1 < r.length; j += 2) if (r[j] === r[j - 4] && r[j + 1] === r[j - 3]) { r.splice(j - 2, 4); j = Math.max(2, j - 4); } if (r.length > 2) spot.r = r.slice(0, 120); }
    if (!solvable(copy) || copy.things.some((t) => Math.abs(t.x - copy.start.x) + Math.abs(t.z - copy.start.z) < 2)) return; maze = copy; sfx('tick'); changed(false);
  }
}
// The route tool: the path follows the mouse, takes the corridors if the mouse jumps, and shrinks when you go back.
function walkTo(t, x, z, end) {
  if (!inside(maze, x, z)) return; const r = t.r, X = r.at(-2), Z = r.at(-1); if (x === X && z === Z) return; let i = r.length - 2; while (i >= 0 && !(r[i] === x && r[i + 1] === z)) i -= 2; if (i >= 0) r.length = i + 2; else { const to = pathTo(maze, X, Z, x, z); if (!to.length || (to.length > 10 && !end)) return; if (r.length + to.length > 120) { note('A route can be 60 cells long', 2); return; } if (maze.exit.x === x && maze.exit.z === z) return; r.push(...to); }
  sfx('tick'); view.routes(maze); dirty = true; const n = r.length / 2; note(isLoop(maze, r) ? `${n} cells, walking in a circle` : `${n} cells, there and back`, 3);
}
function press(q, right) {
  if (!q) return; remember(); if (right || tool === 'erase') { stroke = { k: 'erase' }; brush(q); return; } if (tool === 'wall' || tool === 'phantom') { stroke = { k: 'wall', to: tool === 'wall' ? 1 : 2 }; brush(q); return; } if (tool === 'move') { const g = grabbed(q); stroke = { k: 'move', grab: g, r0: g?.[0] === 'thing' ? maze.things[g[1]].r?.slice() : null }; return; }
  const t = inside(maze, q.x, q.z) && thingAt(maze, q.x, q.z); if (t && ENEMIES[t.k] && ENEMIES[tool] && order === 4) { t.o = 4; t.r = [t.x, t.z]; stroke = { k: 'route', t }; view.routes(maze); return; } if (t?.k === tool && ENEMIES[tool] && t.o !== order) { t.o = order; delete t.r; sfx('tick'); note(`${ENEMIES[tool].name}: ${ORDERS[order][0].toLowerCase()}`, 2); changed(); return; } if (t?.k === tool) { t.d = (t.d + 1) % 4; if (t.k === 'gate' && (rim(maze, t.x, t.z, t.d) || wallAt(maze, t.x, t.z, t.d))) t.d = (t.d + 1) % 4; sfx('tick'); changed(); return; } const why = placing(q); if (why) { note(why, 2.2); sfx('no'); undo.pop(); return; } maze.things.push({ k: tool, x: q.x, z: q.z, d: facing(tool, q), ...(ENEMIES[tool] ? { o: order } : {}) }); sfx('place'); if (order === 4 && ENEMIES[tool]) { const t = maze.things.at(-1); t.r = [t.x, t.z]; stroke = { k: 'route', t }; note('Keep the button down and drag along the path it should walk', 4); } changed(stroke?.k !== 'route');
}
function placing(q) { const why = canPlace(maze, room.set, tool, q.x, q.z); if (why) return why; if (tool === 'gate') { const d = facing('gate', q); if (rim(maze, q.x, q.z, d) || wallAt(maze, q.x, q.z, d)) return 'A gate needs a gap between two cells'; } return ''; }
function hint() { const q = hover; if (!q || !editing()) { view.point(null); return; } if (tool === 'wall' || tool === 'phantom') view.point(q.close ? { edge: q.edge, ok: !q.rim } : null); else if (!inside(maze, q.x, q.z)) view.point(null); else if (tool === 'erase') view.point(q.close && !q.rim && maze[q.edge[0]][q.i] ? { edge: q.edge, ok: false } : { x: q.x, z: q.z, ok: false }); else if (tool === 'move') view.point({ x: q.x, z: q.z, ok: !!(stroke?.grab || grabbed(q)) }); else view.point({ x: q.x, z: q.z, ok: !placing(q), d: TRAPS[tool]?.turn || FOES[tool] ? facing(tool, q) : -1 }); }
const editing = () => room?.phase === 'build' && myRole() === 'architect' && !sheet;

// ---------- the Oracle and the Architect during a run ----------
let acts = {}; const helping = () => Object.keys(acts).length > 0, luck = (seed) => { let s = seed >>> 0; const all = Object.keys(POWERS).map((k) => [s = (s * 1103515245 + 12345) >>> 0, k]).sort((a, b) => a[0] - b[0]); return cleanKit({ powers: all.slice(0, 3).map((q) => q[1]) }); }; // a computer Runner brings something different every time
function deck(role) {
  if (!helping()) return; const row = el('div', '', role); for (const [k, [name, key]] of Object.entries(acts)) { const b = el('button', `${name} `, 'tool'); b.append(el('kbd', key), el('i')); b.dataset.k = k; b.onclick = () => { use(k); b.blur(); }; row.append(b); } const cam = el('button', 'Follow the Runner '); cam.append(el('kbd', 'C')); cam.onclick = () => { camera(); cam.blur(); }; row.append(cam); $('deck').append(row);
  if (role === 'oracle') { const say = el('div'); CALLS.forEach((c, i) => { const b = el('button', `${c} `, 'call'); b.append(el('kbd', String(i + 1))); b.onclick = () => { call(i); b.blur(); }; say.append(b); }); $('deck').append(say); }
}
const camera = () => { view.mode = view.mode === 'top' ? 'chase' : 'top'; view.squash = view.mode === 'top' ? 0.55 : 1; aim = null; }, call = (i) => { if (performance.now() < (call.at || 0)) return; call.at = performance.now() + 500; shout(CALLS[i]); sfx('call'); tell(room.roles.runner, { t: 'call', i }); };
const ready = (k) => (myRole() === 'oracle' ? !(cool[k] > 0) : energy >= acts[k][2] && (k !== 'ambush' || ambushes > 0));
function use(k) { if (!ready(k)) { sfx('no'); return; } if (!TOOLS[k]?.aim && k !== 'ambush' && k !== 'mortar') { act(k); return; } aim = aim === k ? null : k; view.mode = 'top'; view.squash = 0.55; note(aim ? 'Click where you want it' : '', 4); }
function act(k, x = 0, z = 0) { if (myRole() === 'oracle') cool[k] = acts[k][2]; else { energy -= acts[k][2]; if (k === 'ambush') ambushes--; } tell(boss(), { t: 'act', k, x, z }); aim = null; }
function clickMap(q) { const x = Math.floor(q[0] / CELL), z = Math.floor(q[1] / CELL); if (!inside(maze, x, z)) return; if (aim) { if (aim === 'ambush' && Math.hypot(mid(x) - sim.p.x, mid(z) - sim.p.z) < CELL * 2.4) { note('Too close to the Runner', 2); return; } act(aim, x, z); return; } if (myRole() === 'oracle') mark(q, false); }
const point = (k, x, z, id = 0) => { if (performance.now() < (point.at || 0)) return; point.at = performance.now() + 180; view.ping(x, z, k, id); sfx('ping', k); tell(room.roles.runner, { t: 'ping', k, x, z, id }); };
function mark(q, danger) { // what did the Oracle click on?
  const x = Math.floor(q[0] / CELL), z = Math.floor(q[1] / CELL); if (!sim || !inside(maze, x, z)) return; const near = (a, b, r) => Math.hypot(a - q[0], b - q[1]) < r; if (danger) { point('danger', q[0], q[1]); return; }
  const foe = sim.enemies.filter((e) => near(e.x, e.z, 1.9)).sort((a, b) => Math.hypot(a.x - q[0], a.z - q[1]) - Math.hypot(b.x - q[0], b.z - q[1]))[0]; if (foe) { point('enemy', foe.x, foe.z, foe.id); return; }
  if (sim.traps.some((t) => t.x === x && t.z === z && t.seen > 0)) { point('danger', mid(x), mid(z)); return; } if (maze.nodes.some((n) => n.x === x && n.z === z) || (maze.exit.x === x && maze.exit.z === z)) { point('goal', mid(x), mid(z)); return; }
  const item = [...sim.items.filter((i) => !i.got).map((i) => [mid(i.x), mid(i.z)]), ...sim.drops.map((d) => [d.x, d.z])].find((i) => near(...i, 1.6)); if (item) { point('loot', ...item); return; } point('go', q[0], q[1]);
}
function practise() { let i = 0; const next = () => { if (room?.phase !== 'build' || myRole() !== 'oracle') return; $('puz').hidden = false; $('puz').firstElementChild.textContent = `Practice: ${NAMES[kindOf(0, i)]}`; puzzle($('puz').lastElementChild, (any() & 0xffffff) * 4, i, () => { i++; next(); }, sfx); }; next(); }
function puzzles() { // open the panel for the first lock that waits for an answer
  if (myRole() !== 'oracle' || room.phase !== 'run') return; const i = sim.lit.findIndex((v, k) => v && !sim.sealed[k] && !(sim.sent?.[k] > sim.t - 3)); if (i === puz) return; puz = i; $('puz').hidden = i < 0; if (i < 0) return;
  $('puz').firstElementChild.textContent = `Lock ${i + 1}: ${NAMES[kindOf(room.seed, i)]}`; puzzle($('puz').lastElementChild, room.seed, i, () => { (sim.sent ||= [])[i] = sim.t; tell(boss(), { t: 'solve', i }); $('puz').hidden = true; }, sfx, !!room.roles.runner && room.roles.runner !== net.id);
}

// ---------- watching ----------
// Messages arrive unevenly, so the watchers run a fraction of a second behind and play them back at a steady pace.
let tape = [], heading = -1, clock = 0, behind = 0.16;
function watch(dt) {
  if (!tape.length && heading < 0) return; const newest = tape.at(-1)?.s.t ?? heading, lag = newest - clock; if (heading < 0 || lag > 1.5) { clock = Math.max(0, newest - behind); while (tape.length > 1 && tape[1].s.t <= clock) for (const e of tape.shift().ev || []) if (e?.[0] !== 'step' && e?.[0] !== 'shot') tellOf(e); }
  behind = Math.max(0.14, behind - dt * 0.004); clock += dt * (1 + clamp((lag - behind) * 1.2, -0.2, 0.35));
  while (tape.length && (heading < 0 || clock >= heading)) { if (sim.fed) sim.glide(0, 1); const m = tape.shift(); if (!sim.load(m.s)) continue; heading = m.s.t; if (!sim.fed) { sim.fed = true; sim.glide(0, 1); } for (const e of Array.isArray(m.ev) ? m.ev.slice(0, 90) : []) tellOf(e); }
  if (clock > heading && !tape.length) { clock = heading; behind = Math.min(0.5, behind + dt * 0.5); } // ran out: stay a little further behind from now on
  const rest = heading - clock + dt; sim.glide(dt, rest > 0 ? clamp(dt / rest, 0, 1) : 1); sim.t = clock;
}
const tellOf = (e) => { if (Array.isArray(e)) happened(e); };
// The rules move in steps of 1/60 s and the screen has its own pace: draw everything in between two steps, then put it back.
const movers = () => [sim.p, ...sim.enemies, ...sim.bolts], keep_ = () => { for (const o of movers()) { o.px = o.x; o.py = o.y; o.pz = o.z; } };
function between(f) { const k = clamp(lead / DT, 0, 1), list = movers().filter((o) => o.px !== undefined && Math.hypot(o.x - o.px, o.z - o.pz) < 2), keep = list.map((o) => [o.x, o.y, o.z]); for (const o of list) { o.x = o.px + (o.x - o.px) * k; o.z = o.pz + (o.z - o.pz) * k; if (o.y !== undefined) o.y = o.py + (o.y - o.py) * k; } f(); list.forEach((o, i) => { [o.x, o.y, o.z] = keep[i]; if (o.y === undefined) delete o.y; }); }

// ---------- what happens during the run ----------
const FAR = new Set(['wave', 'chain', 'guard', 'mend', 'heal', 'surge', 'ghost', 'decoy', 'drone', 'dshot', 'swarm', 'ward', 'step', 'jump', 'land', 'swap', 'dry', 'reload', 'slash', 'hurt', 'dark', 'frenzy', 'died', 'over', 'charge', 'beam', 'blink', 'still']);
let hurtAt = 0, hurtFrom = 0, markAt = 0;
function happened(e) {
  const [k, x, z, v] = e, eyes = myRole() === 'runner'; view.event(e, sim); if (k === 'won' || k === 'lost') return; if (k === 'shot') sfx('gun', v[0], eyes ? null : [x, z]); else if (!(k === 'step' && !eyes)) sfx(k, v, eyes && FAR.has(k) ? null : [x, z]);
  if (eyes && k === 'hurt') { hurtAt = Math.min(1, 0.35 + v / 45); hurtFrom = Math.atan2(x - sim.p.x, -(z - sim.p.z)); $('from').hidden = Math.hypot(x - sim.p.x, z - sim.p.z) < 0.3; } if (eyes && (k === 'hit' || k === 'kill')) { markAt = 1; $('mark').classList.toggle('head', !!v); }
  const left3 = 3 - sim.sealed.filter(Boolean).length; if (k === 'died') note(sim.p.lives > 0 ? `The Runner fell. ${sim.p.lives} ${sim.p.lives === 1 ? 'life' : 'lives'} left` : 'The Runner fell'); if (k === 'lit') note(eyes ? (room.roles.oracle ? 'Lock awake. The Oracle is working on it' : 'Lock awake. It opens in 14 seconds') : myRole() === 'oracle' ? 'A lock is awake. Solve it' : 'They woke a lock'); if (k === 'seal') note(left3 ? `Lock open. ${left3} to go` : 'Every lock is open'); if (k === 'open') { note('The way out is open', 6); shout('Get out!'); } if (k === 'dark') note('Blackout'); if (k === 'frenzy') note('The enemies are in a frenzy'); if (k === 'over') note('The traps are overloaded'); if (k === 'recall') note('Recalled to the start'); if (k === 'supply' && eyes) note('Supplies dropped'); if (eyes && ['heal', 'surge', 'ward'].includes(k) && k !== 'ward') note(k === 'heal' ? 'The Oracle healed you' : 'Surge: faster, and everything recharges', 3); if (eyes && k === 'guard' && v) note('The Oracle is shielding you', 3); if (k === 'siren') note(eyes ? 'A siren. They all heard it' : 'A siren went off'); if (eyes && k === 'shell') note('Incoming. Move', 2); if (k === 'rift') note('A rift is opening');
}

// ---------- keys and mouse ----------
const keys = {}; let fire = false, tap = false, sight = false, look = [0, 0], want = -1, dragMap = null; const K = (...c) => c.some((k) => keys[k]);
// Some browsers can't capture the mouse at all. Only then does the view follow the visible pointer, and keep turning while it rests near the left or right edge.
let free = false, ptr = 0, asking = false; async function lockMouse(click, again = true) {
  const c = $('c'); if (document.pointerLockElement || asking) return; asking = true; let bad = null;
  try { if (!c.requestPointerLock) throw new DOMException('', 'WrongDocumentError'); try { await c.requestPointerLock({ unadjustedMovement: true }); } catch (e) { if (e.name !== 'NotSupportedError') throw e; await c.requestPointerLock(); } } catch (e) { bad = e; } asking = false; if (!bad) return;
  if (click && bad.name === 'WrongDocumentError') { if (!free) note('Your browser keeps the pointer visible. Rest it near an edge to keep turning', 6); free = true; return; }
  if (click && again) setTimeout(() => { if (running()) lockMouse(true, false); }, 1400); else if (!free) note('Click the game to look around', 5); // browsers refuse for about a second after Escape
}
// Browsers sometimes report one huge false movement, often the opposite way, when they put the hidden pointer back in the middle. Leave those out.
const hand = { x: 0, y: 0, at: 0, skipped: false }; function steady(mx, my, now) {
  const old = now - hand.at > 120, x = old ? 0 : hand.x, y = old ? 0 : hand.y, jump = Math.hypot(mx - x, my - y); hand.at = now;
  if (!hand.skipped && jump > 110 && jump > 4 * Math.hypot(x, y)) { hand.skipped = true; return false; } hand.skipped = false; hand.x = mx; hand.y = my; return true;
}
document.addEventListener('pointerlockerror', () => {}); const aiming = () => running() && (free || !!document.pointerLockElement);
const running = () => !!sim && !sheet && myRole() === 'runner' && ['build', 'run'].includes(room.phase);
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input, select')) { if (e.key === 'Enter' && e.target.id === 'code') $('bJoin').click(); return; } if (sheet) { if (e.code === 'Escape') { if (sheet === 'pause') resume(); else if (sheet === 'shop') leaveShop(); else if (['help', 'settings'].includes(sheet)) show(before); } return; } if (e.ctrlKey && e.code === 'KeyZ' && editing()) { back(); e.preventDefault(); return; } if (e.metaKey || e.altKey || (e.ctrlKey && !running())) return;
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) || (running() && /^(Key|Digit)/.test(e.code))) if (!(e.code === 'Tab' || (e.code === 'Space' && !running()))) e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'Escape') { show('pause'); return; } if (!room) return; const d = /^Digit([1-6])$/.exec(e.code)?.[1], role = myRole();
  if (running()) { if (d <= 3) want = sim.p.guns[d - 1]; if (e.code === 'KeyT' && room.phase === 'run' && room.roles.oracle) { tell(room.roles.oracle, { t: 'ask' }); note('You asked for directions', 2); } return; } if (editing() && e.code === 'KeyR') { rot = (rot + 1) % 4; sfx('tick'); } if (editing() && e.code === 'KeyT' && ENEMIES[tool]) { order = (order + 1) % ORDERS.length; sfx('tick'); drawTools(); }
  if (room.phase === 'run' && helping()) { const hit = Object.entries(acts).find(([, v]) => e.code === (/\d/.test(v[1]) ? 'Digit' : 'Key') + v[1]); if (hit) use(hit[0]); else if (e.code === 'KeyC') camera(); else if (role === 'oracle' && d) call(d - 1); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; fire = sight = false; });
const c = $('c'), xy = (e) => [e.clientX, e.clientY]; c.addEventListener('contextmenu', (e) => e.preventDefault());
c.addEventListener('pointerdown', (e) => { Sound.start(); if (running() || sheet) return; c.setPointerCapture(e.pointerId); if (e.button === 1) { dragMap = xy(e); e.preventDefault(); return; } if (editing()) { hover = near(...xy(e)); press(hover, e.button === 2); hint(); } else if (room?.phase === 'run' && sim && view.mode === 'top') { const q = view.pick(...xy(e)); if (q && e.button === 0) clickMap(q); else if (q && e.button === 2) { if (aim) { aim = null; note(''); } else if (myRole() === 'oracle') mark(q, true); } } });
// Pointer events only report the first button that goes down, and the Runner shoots while the right one is held. Mouse events report every button.
c.addEventListener('mousedown', (e) => { if (!running()) return; if (e.button === 1) e.preventDefault(); if (!aiming()) { lockMouse(true); return; } if (e.button === 0) fire = tap = true; if (e.button === 1) keys.KeyF = true; if (e.button === 2) sight = true; });
addEventListener('mouseup', (e) => { if (e.button === 0) fire = false; if (e.button === 1) keys.KeyF = false; if (e.button === 2) sight = false; });
c.addEventListener('pointermove', (e) => { ptr = e.clientX / innerWidth * 2 - 1; if (aiming()) { const p = sim.p, k = 0.0021 * prefs.mouse * view.zoom(), mx = clamp(e.movementX, -300, 300), my = clamp(e.movementY, -300, 300); if (!steady(mx, my, performance.now())) return; p.yaw -= mx * k; p.pitch = clamp(p.pitch - my * k, -1.45, 1.45); look[0] += mx; look[1] += my; return; } if (dragMap) { const f = view.top.d / view.h * 0.9; view.top.x -= (e.clientX - dragMap[0]) * f; view.top.z -= (e.clientY - dragMap[1]) * f; dragMap = xy(e); return; } if (!editing()) return; const to = xy(e), from = c.last || to; if (stroke) { const steps = Math.min(60, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 6)); for (let i = 1; i <= steps; i++) brush(near(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps)); } c.last = to; hover = near(...to); hint(); });
addEventListener('pointerup', () => { dragMap = null; if (stroke) { if (stroke.k === 'route') { const t = stroke.t; if (hover) walkTo(t, hover.x, hover.z, true); if (t.r.length < 4) { delete t.r; t.o = 0; note('No route drawn, so it patrols. Press on it and drag to draw one', 4); } stroke = null; changed(false); } if (undo.at(-1) === JSON.stringify(maze)) undo.pop(); stroke = null; if (editing()) drawTools(); } });
c.addEventListener('wheel', (e) => { e.preventDefault(); if (aiming()) want = sim.p.guns[(sim.p.guns.indexOf(sim.p.w) + (e.deltaY > 0 ? 1 : 2)) % 3]; else if (view.mode === 'top') view.top.d = clamp(view.top.d * (e.deltaY > 0 ? 1.1 : 0.9), 18, 110); }, { passive: false });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { free = false; hand.at = 0; hand.skipped = false; } else { fire = sight = false; if (running()) show('pause'); } }); addEventListener('resize', () => view.size(innerWidth, innerHeight));
const resume = () => { show(''); if (running()) lockMouse(true); };

// ---------- the Runner's display ----------
const text = (e, s) => { if (e.textContent !== s) e.textContent = s; }; const bars = $('body').querySelectorAll('.bar i'), SLOTS = ['Q', 'C', 'G']; let gunList = [];
function belt() { // what the Runner brought: three weapons, three abilities
  $('guns').lastElementChild.replaceChildren(...sim.p.guns.map((w, i) => el('li', `${i + 1} ${WEAPONS[w].name}`))); gunList = [...$('guns').querySelectorAll('li')]; $('powers').replaceChildren(...sim.p.powers.map((k, i) => { const d = el('div', '', k); d.append(el('kbd', SLOTS[i]), POWERS[k].name); return d; }));
}
function hud(dt) {
  const role = myRole(), run = room.phase === 'run', left = room.phase === 'build' ? room.left : sim?.left ?? 0; text($('clock'), time(left)); $('clock').classList.toggle('late', left < 20); const s = Math.ceil(left); if (s !== clockWas) { clockWas = s; if (s <= 10 && s > 0 && !paused && ['build', 'run'].includes(room.phase)) sfx('clock'); }
  if (noteLeft > 0 && (noteLeft -= dt) <= 0) $('note').textContent = ''; if (sim) $('locks').querySelectorAll('i').forEach((q, i) => { q.className = sim.sealed[i] ? 'done' : sim.lit[i] ? 'lit' : ''; }); if (sim) $('locks').setAttribute('aria-label', `${sim.sealed.filter(Boolean).length} of 3 locks open`);
  if (run && helping()) for (const b of $('deck').querySelectorAll('.tool')) { const k = b.dataset.k, full = acts[k][2]; b.disabled = !ready(k); b.setAttribute('aria-pressed', aim === k); b.querySelector('i').style.transform = `scaleX(${clamp(role === 'oracle' ? 1 - cool[k] / full : energy / full, 0, 1)})`; if (k === 'ambush') text(b.querySelector('kbd'), `3, ${ambushes} left`); }
  if (role !== 'runner' || !sim) return; const p = sim.p, a = p.ammo[p.w]; text($('hp').firstElementChild, String(Math.ceil(p.hp))); text($('lives'), sim.training ? 'Training' : `${p.lives} ${p.lives === 1 ? 'life' : 'lives'}`); bars[0].style.transform = `scaleX(${p.hp / 100})`; bars[0].style.background = p.hp < 35 ? '#ff6a4d' : ''; bars[1].style.transform = `scaleX(${p.stamina})`;
  const am = p.reload > 0 ? 'Reloading' : `${a[0]}|${a[1]}`; if ($('ammo').dataset.v !== am) { $('ammo').dataset.v = am; $('ammo').replaceChildren(p.reload > 0 ? el('small', 'Reloading') : String(a[0]), p.reload > 0 ? '' : el('small', ` / ${a[1]}`)); } gunList.forEach((q, i) => q.classList.toggle('on', p.guns[i] === p.w));
  $('cross').style.setProperty('--g', `${6 + WEAPONS[p.w].spread * 190 * (1 + p.bloom) + (p.dash ? 8 : 0)}px`); $('cross').style.setProperty('--a', clamp(1 - (p.aim || 0) * 1.7, 0, 1)); const scope = p.w === 2 && p.aim > 0.82 && !sheet; if ($('scope').hidden === scope) $('scope').hidden = !scope; markAt = Math.max(0, markAt - dt * 5); $('mark').style.opacity = markAt; hurtAt = Math.max(0, hurtAt - dt * 1.6); $('hurt').style.opacity = Math.max(hurtAt, p.hp < 30 ? 0.4 + Math.sin(performance.now() / 200) * 0.1 : 0); $('from').style.opacity = hurtAt; $('from').style.transform = `rotate(${hurtFrom + p.yaw}rad)`;
  $('powers').querySelectorAll('div').forEach((b, i) => { const k = p.powers[i], on = k === 'beam' ? p.charge > 0 || p.beam > 0 : k === 'still' ? sim.still > 0 : k === 'hole' || k === 'decoy' ? sim.spells.some((q) => q.k === k) : p[k] > 0, v = k === 'beam' ? (p.beam > 0 ? p.beam / BEAM : p.fuel) : 1 - p.wait[k] / (sim.training ? Math.min(8, POWERS[k].wait) : POWERS[k].wait), full = v >= 1; b.style.setProperty('--v', clamp(v, 0, 1)); if (full && !b.classList.contains('ready') && b.dataset.seen) sfx('ready'); b.dataset.seen = 1; b.classList.toggle('ready', full); b.classList.toggle('on', on); });
  const coded = run && room.roles.oracle && room.roles.oracle !== net.id ? sim.lit.findIndex((v, i) => v && !sim.sealed[i]) : -1, show4 = coded >= 0 && isCode(room.seed, coded); if ($('signs').hidden === show4) $('signs').hidden = !show4; if (show4 && $('signs').dataset.i !== `${room.seed} ${coded}`) { $('signs').dataset.i = `${room.seed} ${coded}`; $('signs').lastElementChild.replaceChildren(...codeOf(room.seed, coded).map(sign)); }
  const lock = run ? sim.m.nodes.findIndex((n, i) => !sim.lit[i] && Math.hypot(mid(n.x) - p.x, mid(n.z) - p.z) < 2) : -1; $('use').hidden = lock < 0; if (lock >= 0) { text($('use').firstElementChild, 'Hold E to wake the lock'); $('use').querySelector('i').style.transform = `scaleX(${Math.min(1, p.hold / HOLD)})`; }
  const pins = view.pings.filter((q) => q.kind !== 'pulse' && q.kind !== 'ask'), box = $('pins'); while (box.children.length > pins.length) box.lastChild.remove(); pins.forEach((q, i) => {
    let e = box.children[i]; if (!e) { e = box.appendChild(el('div', '', 'pin')); e.append(el('i'), el('b'), el('span')); } const [c, name] = PINGS[q.kind], d = Math.hypot(q.x - p.x, q.z - p.z), W = innerWidth, H = innerHeight; if (e.dataset.k !== q.kind) { e.dataset.k = q.kind; e.style.color = '#' + c.toString(16).padStart(6, '0'); }
    let [x, y, ok] = view.spot(q.x, q.id ? 3.2 : 2.5, q.z); const out = !ok || x < 70 || x > W - 70 || y < 90 || y > H - 130; if (out) { let a = x - W / 2, b = y - H / 2; if (!ok) { a = -a; b = Math.abs(b) + 40; } const s = Math.min((W / 2 - 74) / Math.max(1, Math.abs(a)), (H / 2 - 130) / Math.max(1, Math.abs(b))); x = W / 2 + a * s; y = H / 2 + b * s; e.firstChild.style.transform = `rotate(${Math.atan2(b, a)}rad)`; }
    e.classList.toggle('out', out); text(e.children[1], q.id ? ENEMIES[sim.enemies.find((f) => f.id === q.id)?.k]?.name || name : name); text(e.lastChild, `${Math.round(d)} m`); e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; e.style.opacity = d < 2.6 ? 0 : clamp(q.life, 0, 1); });
  if (run && !room.roles.oracle) chart();
}
function chart() { // with nobody up there, the Runner draws a map
  const m = sim.m, n = m.n, p = sim.p, cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL), g = $('map').getContext('2d'), S = 352 / n; if (inside(m, cx, cz)) for (let d = 0; d < 4; d++) for (let k = 0; k < 5; k++) { const x = cx + DIRS[d][0] * k, z = cz + DIRS[d][1] * k; seen.add(z * n + x); if (wallAt(m, x, z, d)) break; }
  g.clearRect(0, 0, 352, 352); g.fillStyle = 'rgba(169,183,191,.22)'; for (const i of seen) g.fillRect(i % n * S, (i / n | 0) * S, S, S); g.strokeStyle = '#eef1ee'; g.lineWidth = 3; g.beginPath(); for (const i of seen) { const x = i % n, z = i / n | 0; for (let d = 0; d < 4; d++) if (wallAt(m, x, z, d)) { const [a, b, u, v] = [[0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 1, 1], [0, 0, 0, 1]][d]; g.moveTo((x + a) * S, (z + b) * S); g.lineTo((x + u) * S, (z + v) * S); } } g.stroke();
  m.nodes.forEach((q, i) => { g.fillStyle = sim.sealed[i] ? '#9dffb0' : sim.lit[i] ? '#67b7c9' : '#f0a63c'; g.beginPath(); g.arc((q.x + 0.5) * S, (q.z + 0.5) * S, S * 0.24, 0, 7); g.fill(); }); if (sim.open) { g.fillStyle = '#fff'; g.fillRect((m.exit.x + 0.2) * S, (m.exit.z + 0.2) * S, S * 0.6, S * 0.6); } g.save(); g.translate(p.x / CELL * S, p.z / CELL * S); g.rotate(-p.yaw); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(-7, 8); g.fill(); g.restore();
}

// ---------- the clock ----------
function update(dt) {
  if (!room) return; const { phase } = room, role = myRole(), stop = alone() && paused; if (stop) return;
  if (phase === 'build') { room.left = Math.max(0, room.left - dt); if (role === 'architect' && dirty && (syncIn -= dt) <= 0) { dirty = false; syncIn = 0.15; room.maze = maze; post({ t: 'maze', maze }); } if (isHost() && room.left <= 0) { if (role === 'architect') room.maze = maze; begin(); return; } if (isHost() && (sendIn -= dt) <= 0) { sendIn = 5; const { maze: _, ...rest } = room; post({ t: 'room', room: rest }); } }
  if (!sim) return; const mine = role === 'runner' || (phase === 'run' && amBoss());
  if (mine && phase !== 'end') {
    const p = sim.p; if (role === 'runner') { const on = !sheet; p.in = { x: on ? K('KeyD', 'ArrowRight') - K('KeyA', 'ArrowLeft') : 0, z: on ? K('KeyS', 'ArrowDown') - K('KeyW', 'ArrowUp') : 0, run: on && K('ShiftLeft', 'ShiftRight'), jump: on && K('Space'), fire: on && (fire || tap), aim: on && sight, reload: on && K('KeyR'), slash: on && K('KeyF', 'KeyV'), use: on && K('KeyE'), ...Object.fromEntries(p.powers.map((k, i) => [k, on && K('Key' + SLOTS[i])])), w: want >= 0 ? want : undefined }; want = -1; tap = false; }
    if (free && aiming() && Math.abs(ptr) > 0.72) p.yaw -= Math.sign(ptr) * (Math.abs(ptr) - 0.72) * 9 * dt;
    for (lead = Math.min(lead + dt, 1.2); lead >= DT; lead -= DT) { if (role !== 'runner') p.in = bot(sim); keep_(); sim.step(); p.in.w = undefined; }
    const ev = sim.events.splice(0); for (const e of ev) happened(e); if (phase === 'run') { for (const e of ev) if (events.length < 80 || e[0] !== 'step') events.push(e); if ((sendIn -= dt) <= 0) { sendIn = 0.066; post({ t: 's', s: sim.save(), ev: events.slice(0, 80) }); events = events.slice(80); } if (sim.state !== 'run' && !overSent) { overSent = true; post({ t: 's', s: sim.save(), ev: events }); tell(net.host, { t: 'over', state: sim.state, why: sim.why, time: sim.t, kills: sim.kills, hurt: Math.round(sim.taken), locks: sim.sealed.filter(Boolean).length }); } }
  } else if (phase === 'run') watch(dt); if (!room || !sim) return;
  if (phase === 'run') { for (const k in cool) cool[k] = Math.max(0, cool[k] - dt); energy = Math.min(100, energy + dt * 2.4); puzzles(); } const p = sim.p; let heat = 0; for (const e of sim.enemies) if (e.hunt > 0) heat += clamp(1.2 - Math.hypot(e.x - p.x, e.z - p.z) / 20, 0, 1) * (e.k === 'brute' ? 0.7 : 0.4); Object.assign(Sound.state, { x: p.x, z: p.z, yaw: p.yaw, heat: Math.min(1, heat + (sim.left < 30 && !sim.training ? 0.5 : 0) + (sim.open ? 0.4 : 0)) });
  if (view.mode === 'top' && !sheet) { const s = dt * view.top.d * 0.5; view.top.x += (K('ArrowRight') - K('ArrowLeft')) * s; view.top.z += (K('ArrowDown') - K('ArrowUp')) * s; }
}
let last = performance.now(), drawn = last;
function frame(now) { requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, 1.2); last = now; drawn = now; update(dt); if (!view.L) return; if (demo) { act_(Math.min(dt, 0.1)); view.draw(demo.sim, Math.min(dt, 0.1), {}); return; } const shown = room && room.phase !== 'lobby' ? sim : null, paint = () => view.draw(shown, Math.min(dt, 0.1), { look }); if (shown && (myRole() === 'runner' || amBoss())) between(paint); else paint(); look = [0, 0]; if (room && room.phase !== 'lobby') hud(dt); }
setInterval(() => { const now = performance.now(); if (now - drawn > 220) { const dt = clamp((now - last) / 1000, 0, 1.2); last = now; update(dt); } }, 100); // a hidden tab gets no frames, but the others still need the run to go on

// ---------- the shop: everything is shown live before you buy it ----------
let demo = null, shelf = 'powers', chosen = 'beam', slot = 0, shopFrom = 'home', paid = false, gain = 0;
const SHELVES = { powers: ['Abilities', 'The Runner brings three.', Object.entries(POWERS)], guns: ['Weapons', 'The Runner brings three.', WEAPONS.map((w) => [w.id, w])], tools: ['Oracle', 'The Oracle brings three.', Object.entries(TOOLS)], traps: ['Architect', 'Once bought, you can always build with it.', [...Object.entries(TRAPS).filter(([, t]) => t.price), ['mortar', MORTAR]]] }, KEYS = { powers: SLOTS, guns: ['1', '2', '3'], tools: ['Q', 'W', 'E'] };
const thing = (id) => SHELVES[shelf][2].find(([k]) => k === id)[1];
function openShop(from) { shopFrom = from; show('shop'); pickItem(shelf === 'traps' ? 'saw' : kit[shelf][0]); }
function leaveShop() { show(shopFrom); if (shopFrom === 'lobby') drawLobby(); if (shopFrom === 'home') purse(); }
const purse = () => { const s = [...kit.guns.map((id) => WEAPONS.find((w) => w.id === id).name)].join(', '), p = kit.powers.map((k) => POWERS[k].name).join(', '); $('purse').replaceChildren(el('b', `${wallet.coins} coins`), el('span', s), el('span', p)); };
function pickItem(id) { chosen = id; drawShop(); play(); }
function drawShop() {
  const [, line, list] = SHELVES[shelf], q = thing(chosen), mineNow = has(chosen), slots = kit[shelf]; $('coins').textContent = `${wallet.coins} coins`;
  $('shelves').replaceChildren(...Object.entries(SHELVES).map(([k, [name]]) => { const b = el('button', name); b.setAttribute('aria-pressed', k === shelf); b.onclick = () => { sfx('click'); shelf = k; slot = 0; pickItem(k === 'traps' ? 'saw' : kit[k][0]); $('shelves').querySelector('[aria-pressed=true]').focus(); }; return b; })); $('shelfSay').textContent = line;
  $('slots').hidden = !slots; if (slots) $('slots').replaceChildren(...slots.map((id, i) => { const b = el('button'); b.append(el('kbd', KEYS[shelf][i]), el('span', thing(id).name)); b.setAttribute('aria-pressed', i === slot); b.setAttribute('aria-label', `Slot ${KEYS[shelf][i]}: ${thing(id).name}`); b.onclick = () => { slot = i; sfx('tick'); drawShop(); }; return b; }));
  const at = $('goods').scrollTop; $('goods').replaceChildren(...list.map(([id, it]) => { const own = has(id), i = slots ? slots.indexOf(id) : -1, b = el('button', '', own ? 'own' : ''); b.append(el('span', it.name), el('small', i >= 0 ? KEYS[shelf][i] : own ? '' : String(it.price))); b.dataset.id = id; b.setAttribute('aria-pressed', id === chosen); b.onclick = () => { sfx('click'); pickItem(id); $('goods').querySelector(`[data-id=${id}]`).focus(); }; b.ondblclick = () => $('bTake').click(); return b; })); $('goods').scrollTop = at;
  $('itemName').textContent = q.name; const facts = shelf === 'guns' ? ` ${q.dmg * q.pellets} damage a shot, ${q.mag} shots before reloading.` : q.wait ? ` Ready again after ${q.wait} seconds.` : q.cost ? ` Costs ${q.cost} trap points to place.` : ''; $('itemAbout').textContent = q.about + facts;
  const b = $('bTake'), here = slots?.[slot] === chosen; b.disabled = mineNow ? !slots || here : wallet.coins < q.price; b.textContent = mineNow ? (!slots ? 'Yours' : here ? `In slot ${KEYS[shelf][slot]}` : `Put in slot ${KEYS[shelf][slot]}`) : wallet.coins < q.price ? `${q.price - wallet.coins} coins short` : `Buy for ${q.price} coins`;
}
function take() {
  const q = thing(chosen), slots = kit[shelf]; if (!has(chosen)) { if (wallet.coins < q.price) return; wallet.coins -= q.price; wallet.owned.push(chosen); sfx('buy'); kit = mine_(kit); } else if (slots) { const was = slots.indexOf(chosen); if (was >= 0) slots[was] = slots[slot]; slots[slot] = chosen; slot = (slot + 1) % 3; sfx('swap'); } keep(); drawShop();
}
// A small arena where the chosen thing is used over and over.
const arena = generate(7, 5); for (const k of ['h', 'v']) arena[k] = arena[k].map((_, i) => { const w = k === 'h' ? 7 : 8, x = i % w, z = i / w | 0; return (k === 'h' ? z === 0 || z === 7 : x === 0 || x === 7) ? 1 : 0; });
function play() {
  const trap = TRAPS[chosen], tool = TOOLS[chosen], gun = WEAPONS.findIndex((w) => w.id === chosen), first = demo?.id !== chosen, things = trap ? [{ k: chosen, x: 3, z: 3, d: chosen === 'gale' ? 2 : chosen === 'saw' ? 1 : 0 }] : chosen === 'scan' ? [{ k: 'laser', x: 3, z: 3, d: 0 }, { k: 'spikes', x: 2, z: 2, d: 0 }] : [], theme = room?.set.theme || store.get('set')?.theme || 'monolith', key = theme + JSON.stringify(things), m = { ...arena, things };
  const s = new Sim(m, cleanSet(DEFAULTS), any(), { training: true, kit: { powers: [chosen], guns: [chosen] } }), p = s.p; s.enemies = []; s.nextId = 1 + (any() % 1e6) * 100; Object.assign(p, { x: mid(3), z: mid(trap ? 5 : 4) + 1, yaw: 0, pitch: 0, hp: chosen === 'mend' || chosen === 'heal' ? 30 : 100, lives: 9, safe: 0, fuel: 1, w: Math.max(0, gun) }); if (gun < 0) p.w = 0; for (const k in p.wait) p.wait[k] = 0;
  const foes = trap ? (chosen === 'siren' ? [['skitter', 1.2, 0.6], ['brute', 5, 0.7]] : []) : ['mend', 'heal', 'surge', 'scan', 'supply'].includes(chosen) ? [] : chosen === 'mortar' ? [] : ['guard', 'ward'].includes(chosen) ? [['seeker', 2.6, 1], ['seeker', 3.9, 0.7]] : [['brute', 3, 1.1], ['skitter', 2, 1.6], ['skitter', 4, 1.7], ['warden', 4.4, 0.9]]; for (const [k, x, z] of foes) { const e = s.make(k, mid(x), mid(z), 2); e.yaw = 0; s.enemies.push(e); }
  if (view.arena !== key || view.mode !== 'demo') { staged = ''; view.role = 'architect'; view.squash = 1; view.build(m, theme); view.rise = 1; view.arena = key; } else { view.foes.forEach((g) => view.live.remove(g)); view.foes.clear(); view.fallen.forEach((q) => view.live.remove(q.g)); view.fallen = []; view.fxs.clear(); } view.mode = 'demo'; view.stand = { x: mid(3), z: mid(3) }; Object.assign(Sound.state, { x: mid(3), z: mid(4), top: true, scene: 'menu', heat: 0 });
  demo = { id: chosen, sim: s, t: 0, lead: 0, loud: first, trap: !!trap, tool: !!tool || chosen === 'mortar', gun: gun >= 0, long: chosen === 'drone' || chosen === 'ghost' ? 7.5 : trap ? 7 : 5.6, done: false };
}
function act_(dt) {
  const d = demo, s = d.sim, p = s.p; d.t += dt; for (d.lead = Math.min(d.lead + dt, 0.2); d.lead >= DT; d.lead -= DT) {
    const go = d.t > 0.9, near = s.enemies.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], in_ = {}; p.hp = Math.max(p.hp, 30); if (near && !d.trap) { const w = Math.atan2(-(near.x - p.x), -(near.z - p.z)); p.yaw += Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)) * 0.12; p.pitch = Math.atan2(ENEMIES[near.k].h * 0.6 - 1.62, Math.hypot(near.x - p.x, near.z - p.z)); }
    if (d.trap) in_.z = d.t > 0.8 && d.t < (d.id === 'gale' ? 9 : 2.6) ? -1 : 0; else if (d.gun) { in_.fire = go && !!near && d.t < 4.6; in_.aim = go; } else if (d.tool) { if (go && !d.done) { d.done = true; s.power(d.id, 3, d.id === 'supply' ? 3 : d.id === 'mortar' ? 2 : 1); } } else if (d.t > 0.9 && d.t < 1.05) in_[d.id] = true; if ((d.id === 'surge' && go) || d.id === 'supply') in_.z = d.t > 1.2 && d.t < 2 ? -1 : 0;
    p.in = in_; s.step();
  }
  for (const e of s.events.splice(0)) { view.event(e, s); if (d.loud && !['won', 'lost', 'step', 'over'].includes(e[0])) { if (e[0] === 'shot') sfx('gun', e[3][0]); else sfx(e[0], e[3], [e[1], e[2]]); } } if (d.t > d.long) play();
}

// ---------- buttons ----------
const on = (id, f) => $(id).addEventListener('click', () => { Sound.start(); sfx('click'); f(); });
on('bOnline', () => show('online')); on('bAlone', () => { net = { ws: null, id: 'me', host: 'me', code: '', peers: new Map([['me', 'You']]) }; room = fresh(); room.kits.me = kit; seat(); scene = ''; apply(); }); for (const [a, b] of [['bHelp', 'help'], ['bHelp2', 'help'], ['bSet', 'settings'], ['bSet2', 'settings']]) on(a, () => show(b)); document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => show(before))); document.querySelectorAll('[data-to]').forEach((b) => b.addEventListener('click', () => show(b.dataset.to)));
on('bHost', () => connect(newCode(), true)); on('bJoin', () => { const v = $('code').value.trim().toUpperCase(); if (/^[A-Z]{4}$/.test(v)) connect(v, false); else $('say').textContent = 'A room code is four letters.'; }); on('bLeave', quit); on('bQuit', quit); on('bStart', () => { if (isHost()) start(false); }); on('bAgain', () => start(false)); on('bSwap', () => start(true)); on('bRoom', () => { room.phase = 'lobby'; room.maze = null; share(true); }); on('bResume', resume); on('bFull', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); });
on('bCopy', () => { const link = `${location.origin}/maze/?room=${net.code}`; (navigator.clipboard?.writeText(link) || Promise.reject()).then(() => note('Invite link copied'), () => note(`Send your friends this link: ${link}`)); });
for (const [id, k] of [['sMusic', 'music'], ['sFx', 'fx'], ['sMouse', 'mouse'], ['sQuality', 'quality']]) { $(id).value = prefs[k]; $(id).addEventListener('input', () => { prefs[k] = +$(id).value; store.set('prefs', prefs); Sound.start(); if (k === 'quality') { view.scale = 1; view.settled = false; view.pace = null; view.setQuality(prefs.quality); } else Sound.setVol({ music: prefs.music, fx: prefs.fx }); }); $(id).addEventListener('change', () => { if (k === 'fx') sfx('pick'); }); }
on('bShop', () => openShop('home')); on('bShop2', () => openShop('lobby')); on('bShop3', () => openShop('end')); on('bTake', take); on('bShopOut', leaveShop); purse();
for (const b of $('home').querySelectorAll('nav button, nav a')) for (const w of ['pointerenter', 'focus']) b.addEventListener(w, () => { const n = b.closest('nav'), r = b.getBoundingClientRect(), o = n.getBoundingClientRect(); n.style.setProperty('--y', `${r.top - o.top + r.height / 2}px`); }); // the line beside the menu turns towards the choice
addEventListener('pointermove', (e) => { if (view.mode === 'show') { view.mouse ||= [0, 0, 0, 0]; view.mouse[0] = e.clientX / innerWidth * 2 - 1; view.mouse[1] = e.clientY / innerHeight * 2 - 1; } });
$('name').value = store.get('name') || ''; view.size(innerWidth, innerHeight); title(); await view.warm(); $('load').hidden = true; if (/swiftshader|basic render|llvmpipe|software/i.test(view.chip())) { $('slow').hidden = false; } show('home'); const link = new URLSearchParams(location.search).get('room'); if (/^[A-Za-z]{4}$/.test(link || '')) { show('online'); $('code').value = link.toUpperCase(); $('say').textContent = 'Enter your name, then press Join.'; } requestAnimationFrame(frame);
window.DE = { get sim() { return sim; }, get room() { return room; }, get net() { return net; }, get maze() { return maze; }, get demo() { return demo; }, actDemo: act_, wallet, get kit() { return kit; }, pickItem, view, keys, bot, near }; // for tests
