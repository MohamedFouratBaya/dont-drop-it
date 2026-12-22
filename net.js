// Rooms for online play. Everyone in a room shares one small object ("card") with the others.
// Two ways to connect: Claude's live rooms when opened as an artifact, or serve.js when self-hosted.
const Net = (() => {
  const wait = (p, ms, msg) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(msg)), ms))]);
  const live = window.claude?.use ? window.claude.use('room').catch(() => null) : null;

  async function viaClaude(code) {
    const room = await wait(live, 15000, 'Online play did not connect. Check that you are signed in to Claude, then try again.');
    if (!room) throw new Error("Online play isn't available here. You need to be signed in to Claude and invited to this game.");
    const r = await wait(room.join('ddi-' + code.toLowerCase()), 12000, 'The room did not answer. Try again.');
    let gone = false;
    return {
      set: (card) => { if (!gone) r.presence(card).catch(() => {}); },
      peers: () => r.peers().filter((p) => p.kind === 'viewer').map((p) => ({ id: p.peer, me: p.sameTab, card: p.presence })),
      on: (change, lost) => { r.onPeers(change, () => { if (!gone) lost(); }); },
      leave: () => { gone = true; r.leave().catch(() => {}); },
    };
  }

  function viaServer(code) {
    return new Promise((ok, no) => {
      const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
      const all = new Map(); let me, change = () => {}, lost = () => {}, gone = false, out = null, timer = 0;
      const flush = () => { timer = 0; if (out && ws.readyState === 1) ws.send(JSON.stringify({ card: out })); out = null; };
      const t = setTimeout(() => { gone = true; ws.close(); no(new Error('The game server did not answer.')); }, 8000);
      ws.onopen = () => ws.send(JSON.stringify({ join: code, v: window.BUILD }));
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.old) { clearTimeout(t); gone = true; no(Object.assign(new Error('The game was updated. Refresh the page.'), { old: true })); return; }
        if (m.full) { clearTimeout(t); gone = true; no(new Error('That room is full.')); return; }
        if (m.you) {
          clearTimeout(t); me = m.you; all.set(me, {}); for (const [id, card] of m.peers) all.set(id, card);
          ok({
            set: (card) => { all.set(me, { ...all.get(me), ...card }); out = { ...out, ...card }; timer ||= setTimeout(flush, 0); },
            peers: () => [...all].map(([id, card]) => ({ id, me: id === me, card })),
            on: (c, l) => { change = c; lost = l; setTimeout(c); },
            leave: () => { gone = true; ws.close(); },
          });
        } else if (m.left) { all.delete(m.left); change(); } else if (m.id) { all.set(m.id, { ...all.get(m.id), ...m.card }); change(); }
      };
      ws.onerror = () => { clearTimeout(t); no(new Error("Couldn't reach the game server.")); };
      ws.onclose = () => { if (!gone) { gone = true; lost(); } };
    });
  }

  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  return {
    code: () => Array.from({ length: 4 }, () => LETTERS[Math.random() * LETTERS.length | 0]).join(''),
    open: (code) => {
      if (live) return viaClaude(code);
      if (location.protocol.startsWith('http')) return viaServer(code);
      return Promise.reject(new Error('Open the game from its link to play online.'));
    },
  };
})();
