// Pictures of the real trap and weapon models for the menus: maze/art/items.webp, ten to a row, in the order of TRAPS, the Rift, then WEAPONS.
// 1. node serve.js   2. node art/items.mjs   3. open /maze/ and run in the console:
//    (await import('http://localhost:5199/items.browser.js')).bake()
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), to = path.join(here, '../maze/art/items.webp');
http.createServer((q, a) => {
  a.setHeader('Access-Control-Allow-Origin', '*'); if (q.method === 'POST' && q.url === '/items.webp') { const b = []; let n = 0; q.on('data', (d) => { n += d.length; if (n > 8e6) q.destroy(); else b.push(d); }); q.on('end', () => { fs.writeFileSync(to, Buffer.concat(b)); a.end('saved'); console.log('saved', n); }); return; }
  a.setHeader('Content-Type', 'text/javascript'); a.setHeader('Cache-Control', 'no-store'); a.end(fs.readFileSync(path.join(here, 'items.browser.js')));
}).listen(5199, '127.0.0.1', () => console.log('ready on 5199'));
