// Runs the game and its online rooms: npm install, then npm start.
// People on the same Wi-Fi can open http://<your computer's address>:5173
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PORT = process.env.SERVER_PORT || process.env.PORT || 5173, HOST = process.env.HOST || '0.0.0.0';
const FILES = { 'index.html': 'text/html', 'levels.js': 'text/javascript', 'sim.js': 'text/javascript', 'worlds.js': 'text/javascript', 'looks.js': 'text/javascript', 'net.js': 'text/javascript', 'audio.js': 'text/javascript' };

// Everyone in a room must run the same version, or their levels and physics won't match.
const BUILD = crypto.createHash('sha256').update(Object.keys(FILES).map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('')).digest('hex').slice(0, 12);

const web = require('http').createServer((q, r) => {
  const name = q.url.split('?')[0].slice(1) || 'index.html';
  if (!Object.hasOwn(FILES, name)) { r.writeHead(404); r.end('Not found'); return; }
  fs.readFile(path.join(__dirname, name), (e, d) => { r.writeHead(e ? 500 : 200, { 'Content-Type': FILES[name] + '; charset=utf-8', 'Cache-Control': 'no-cache' }); r.end(e ? 'Error' : name === 'index.html' ? d.toString().replace('__BUILD__', BUILD) : d); });
});

const rooms = new Map(); // code -> Map(socket -> { id, card })
new WebSocketServer({ server: web, maxPayload: 8192 }).on('connection', (ws) => {
  let room, code, me; ws.alive = true;
  const tell = (m) => { const s = JSON.stringify(m); for (const o of room.keys()) if (o !== ws && o.readyState === 1 && o.bufferedAmount < 100000) o.send(s); };
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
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
  const beat = setInterval(() => { if (!ws.alive) { ws.terminate(); return; } ws.alive = false; ws.ping(); }, 15000);
  ws.on('close', () => clearInterval(beat));
});
web.listen(PORT, HOST, () => console.log(`Don't Drop It is running on port ${PORT}. On this computer: http://localhost:${PORT}`));
