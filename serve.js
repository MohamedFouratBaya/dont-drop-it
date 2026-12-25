// Runs both games and their online rooms: npm install, then npm start.
//   /        Don't Drop It
//   /maze/   Dead End
// People on the same Wi-Fi can open http://<your computer's address>:5173
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const PORT = process.env.SERVER_PORT || process.env.PORT || 5173, HOST = process.env.HOST || '0.0.0.0';
const JS = 'text/javascript', FILES = { 'index.html': 'text/html', 'levels.js': JS, 'sim.js': JS, 'stages.js': JS, 'worlds.js': JS, 'looks.js': JS, 'net.js': JS, 'audio.js': JS };
const MAZE = { 'maze/index.html': 'text/html', 'maze/ui.css': 'text/css', 'maze/ui.mjs': JS, 'maze/blueprint.mjs': JS, 'maze/drafting.mjs': JS, 'maze/rules.mjs': JS, 'maze/view.mjs': JS, 'maze/effects.mjs': JS, 'maze/models.mjs': JS, 'maze/suit.mjs': JS, 'maze/relics.mjs': JS, 'maze/floor.mjs': JS, 'maze/wall.mjs': JS, 'maze/trick.mjs': JS, 'maze/control.mjs': JS, 'maze/extra.mjs': JS, 'maze/ability.mjs': JS, 'maze/enemy.mjs': JS, 'maze/escape.mjs': JS, 'maze/layout.mjs': JS, 'maze/station.mjs': JS, 'maze/brain.mjs': JS, 'maze/foe.mjs': JS, 'maze/threat.mjs': JS, 'maze/surfaces.mjs': JS, 'maze/puzzles.mjs': JS, 'maze/locks.mjs': JS, 'maze/helpers.mjs': JS, 'maze/sound.mjs': JS, 'maze/main.mjs': JS };
const PACKED = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'maze/pack/list.json')))), ART = {}; // shapes and textures of the models, made small beforehand by maze/pack.mjs: address -> [type, file, compressed]
for (const f of PACKED) if (/^[a-z0-9_-]+\.webp$/.test(f)) { ART['maze/art/' + f] = ['image/webp', 'maze/art/' + f]; ART['maze/art/' + f.replace('.webp', '.half.webp')] = ['image/webp', 'maze/pack/' + f.replace('.webp', '.half.webp')]; } else if (/^[a-z0-9_-]+\.(bin|glb)$/.test(f)) ART['maze/art/' + f] = [f.endsWith('.glb') ? 'model/gltf-binary' : 'application/octet-stream', 'maze/pack/' + f + '.br', true];

// Everyone in a room must run the same version, or their levels and physics won't match.
const build = (list) => crypto.createHash('sha256').update(Object.keys(list).map((f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, f))).digest('hex')).join('')).digest('hex').slice(0, 12);
const BUILD = build(FILES), MAZE_BUILD = build({ ...MAZE, 'maze/pack/list.json': 1 }), ART_BUILD = build({ 'maze/pack/list.json': 1 });
const ETAG = `W/"${BUILD}${MAZE_BUILD}"`, AHEAD = Object.keys(MAZE).filter((f) => f.endsWith('.mjs')).map((f) => `<link rel="modulepreload" href="${f.slice(5)}">`).join('') + ['three.module.js', 'three.core.js'].map((f) => `<link rel="modulepreload" href="/three/${f}">`).join(''); // the browser asks for all the code at once instead of finding it file by file

const packed = new Map(); // the 3D library is big, so it is sent compressed
function library(name, q, r) {
  const file = path.join(__dirname, 'node_modules/three', name.startsWith('addons/') ? 'examples/jsm/' + name.slice(7) : 'build/' + name);
  const send = (d) => { const zip = /\bgzip\b/.test(q.headers['accept-encoding'] || ''); r.writeHead(200, { 'Content-Type': JS + '; charset=utf-8', 'Cache-Control': 'public, max-age=86400', Vary: 'Accept-Encoding', ...(zip ? { 'Content-Encoding': 'gzip' } : {}) }); r.end(zip ? d.zip : d.raw); };
  if (packed.has(name)) return send(packed.get(name));
  fs.readFile(file, (e, raw) => { if (e) { r.writeHead(404); r.end('Not found'); return; } zlib.gzip(raw, (bad, zip) => { if (bad) { r.writeHead(500); r.end('Error'); return; } packed.set(name, { raw, zip }); send(packed.get(name)); }); });
}
// The models' version is in their address, so a browser may keep them until they change.
const open = new Map(); // for the few that can't read brotli
function art([type, file, small], q, r) {
  const br = small && /\bbr\b/.test(q.headers['accept-encoding'] || ''), send = (d) => { r.writeHead(200, { 'Content-Type': type, 'Content-Length': d.length, 'Cache-Control': q.url.includes('?v=' + ART_BUILD) ? 'public, max-age=31536000, immutable' : 'no-cache', ...(small ? { Vary: 'Accept-Encoding' } : {}), ...(br ? { 'Content-Encoding': 'br' } : {}) }); r.end(d); }, bad = () => { r.writeHead(500); r.end('Error'); };
  if (small && !br && open.has(file)) return send(open.get(file));
  fs.readFile(path.join(__dirname, file), (e, d) => { if (e) return bad(); if (!small || br) return send(d); zlib.brotliDecompress(d, (e2, all) => { if (e2) return bad(); open.set(file, all); send(all); }); });
}
const web = require('http').createServer((q, r) => {
  let name = q.url.split('?')[0].slice(1) || 'index.html';
  if (name === 'maze') { r.writeHead(301, { Location: '/maze/' }); r.end(); return; }
  if (name === 'maze/') name = 'maze/index.html';
  const lib = /^three\/((?:three\.(?:module|core)|addons\/[a-z]+\/[A-Za-z]+)\.js)$/.exec(name); if (lib) { library(lib[1], q, r); return; }
  if (Object.hasOwn(ART, name)) { art(ART[name], q, r); return; }
  const type = Object.hasOwn(FILES, name) ? FILES[name] : Object.hasOwn(MAZE, name) ? MAZE[name] : ''; if (!type) { r.writeHead(404); r.end('Not found'); return; }
  if (q.headers['if-none-match'] === ETAG) { r.writeHead(304, { ETag: ETAG, 'Cache-Control': 'no-cache' }); r.end(); return; }
  fs.readFile(path.join(__dirname, name), (e, d) => { r.writeHead(e ? 500 : 200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache', ...(e ? {} : { ETag: ETAG }) }); r.end(e ? 'Error' : name.endsWith('.html') ? d.toString().replace('__BUILD__', name === 'index.html' ? BUILD : MAZE_BUILD).replace('__ART__', ART_BUILD).replace('<!--ahead-->', () => AHEAD) : d); });
});

const beat = (ws) => { ws.alive = true; ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => {}); const t = setInterval(() => { if (!ws.alive) { ws.terminate(); return; } ws.alive = false; ws.ping(); }, 15000); ws.on('close', () => clearInterval(t)); };

// Don't Drop It: everyone in a room shares a small "card".
const rooms = new Map(); // code -> Map(socket -> { id, card })
const cards = new WebSocketServer({ noServer: true, maxPayload: 8192 }).on('connection', (ws) => {
  let room, code, me; beat(ws);
  const tell = (m) => { const s = JSON.stringify(m); for (const o of room.keys()) if (o !== ws && o.readyState === 1 && o.bufferedAmount < 100000) o.send(s); };
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!room && typeof m?.join === 'string' && /^[A-Z]{4}$/.test(m.join)) {
      if (m.v !== BUILD) { ws.send('{"old":true}'); ws.close(); return; }
      code = m.join; const r = rooms.get(code) || new Map();
      if (r.size >= 8) { ws.send('{"full":true}'); ws.close(); return; }
      rooms.set(code, r); room = r; me = { id: crypto.randomBytes(6).toString('hex'), card: {} };
      ws.send(JSON.stringify({ you: me.id, peers: [...room.values()].map((p) => [p.id, p.card]) }));
      room.set(ws, me); tell({ id: me.id, card: {} });
    } else if (room && m?.card && typeof m.card === 'object' && !Array.isArray(m.card)) {
      const card = { ...me.card, ...m.card }; if (Object.keys(card).length > 16) return;
      me.card = card; tell({ id: me.id, card: m.card });
    }
  });
  ws.on('close', () => { if (!room) return; room.delete(ws); tell({ left: me.id }); if (!room.size) rooms.delete(code); });
});

// Dead End: messages are passed on to the other people in the room. The first person in is the host.
const mazes = new Map(); // code -> Map(id -> { ws, name })
const relay = new WebSocketServer({ noServer: true, maxPayload: 65536 }).on('connection', (ws) => {
  let room, code, id, count = 0; beat(ws); const calm = setInterval(() => { count = 0; }, 1000); ws.on('close', () => clearInterval(calm));
  const send = (o, s, loose) => { if (o.ws.readyState === 1 && (!loose || o.ws.bufferedAmount < 60000)) o.ws.send(s); };
  const all = (m) => { const s = JSON.stringify(m); for (const [k, o] of room) if (k !== id) send(o, s); };
  ws.on('message', (raw) => {
    if (++count > 200) return; let m; try { m = JSON.parse(raw); } catch { return; }
    if (!room) {
      if (typeof m?.join !== 'string' || !/^[A-Z]{4}$/.test(m.join)) return;
      const no = (why) => { ws.send(JSON.stringify({ no: why })); ws.close(); };
      if (m.v !== MAZE_BUILD) return no('old');
      const r = mazes.get(m.join); if (m.make ? r : !r) return no(m.make ? 'taken' : 'none'); if (r && r.size >= 3) return no('full');
      code = m.join; room = r || new Map(); mazes.set(code, room); id = crypto.randomBytes(5).toString('hex');
      const name = String(m.name ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14) || 'Player';
      room.set(id, { ws, name }); ws.send(JSON.stringify({ you: id, host: room.keys().next().value, peers: [...room].map(([k, o]) => [k, o.name]) })); all({ in: id, name });
    } else if (m && typeof m.m === 'object' && m.m) { const s = JSON.stringify({ f: id, m: m.m }), loose = m.m.t === 's'; for (const [k, o] of room) if (k !== id && (!m.to || m.to === k)) send(o, s, loose); }
  });
  ws.on('close', () => { if (!room) return; room.delete(id); if (!room.size) mazes.delete(code); else all({ out: id, host: room.keys().next().value }); });
});
web.on('upgrade', (q, socket, head) => { const s = q.url.split('?')[0] === '/maze-rooms' ? relay : cards; s.handleUpgrade(q, socket, head, (ws) => s.emit('connection', ws, q)); });
web.listen(PORT, HOST, () => console.log(`Running on port ${PORT}. On this computer: http://localhost:${PORT}`));
