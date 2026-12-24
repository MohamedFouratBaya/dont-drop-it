// Makes the small files that players download out of maze/art, into maze/pack. Run it after changing any model or picture:
//   node maze/pack.mjs
//   node maze/pack.mjs check     says whether maze/pack still belongs to maze/art, and changes nothing
// Models: the same shapes, stored in a tighter way, then compressed (brotli). Pictures: also a version of half the size.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), ART = path.join(here, 'art'), OUT = path.join(here, 'pack'), USED = /\.(glb|bin|webp)$/;
const RULE = 2, sum = (f) => crypto.createHash('sha256').update(String(RULE)).update(fs.readFileSync(path.join(ART, f))).digest('hex').slice(0, 16), SPARE = /^(brute|effigy|gauntlet|hair|runner|seeker|skitter|ticker|warden)\.bin$/ /* older models that nothing loads */, names = fs.readdirSync(ART).filter((f) => USED.test(f) && !SPARE.test(f));
const listAt = path.join(OUT, 'list.json'), old = fs.existsSync(listAt) ? JSON.parse(fs.readFileSync(listAt)) : {}, small = (f) => f.replace('.webp', '.half.webp'), outOf = (f) => (f.endsWith('.webp') ? small(f) : f + '.br');
const stale = names.filter((f) => old[f] !== sum(f) || !fs.existsSync(path.join(OUT, outOf(f))));
if (process.argv[2] === 'check') { const extra = Object.keys(old).filter((f) => !names.includes(f)); if (stale.length || extra.length) { console.log('maze/pack is out of date, run node maze/pack.mjs:', [...stale, ...extra].join(', ')); process.exit(1); } console.log(`${names.length} packed files belong to the models`); process.exit(0); }

const sharp = (await import('sharp')).default, SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
// Same triangles in the same order. Corners that are the same are stored once, places as 16-bit steps inside a box (suit.mjs turns them back), and each kind of list lies together.
function model(b) {
  const jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(28 + jl), V = j.bufferViews;
  if ((j.images || []).some((i) => i.bufferView != null) || j.accessors.some((a) => a.sparse)) throw new Error('a model with pictures or sparse data inside');
  const A = j.accessors.map((a) => { const v = V[a.bufferView], w = SIZE[a.componentType] * N[a.type], from = (v.byteOffset || 0) + (a.byteOffset || 0), step = v.byteStride || w, d = Buffer.alloc(a.count * step); for (let i = 0; i < a.count; i++) bin.copy(d, i * step, from + i * step, from + i * step + w); return { a, d, step, uses: 0, rank: 9 }; });
  const prims = j.meshes.flatMap((m) => m.primitives), RANK = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'TEXCOORD_1', 'COLOR_0', 'JOINTS_0', 'WEIGHTS_0']; for (const p of prims) for (const i of [p.indices, ...Object.values(p.attributes)]) A[i].uses++;
  for (const p of prims) {
    const at = Object.entries(p.attributes), I = A[p.indices], P = A[p.attributes.POSITION], n = P.a.count; if (I.uses > 1 || at.some(([, i]) => A[i].uses > 1) || P.a.componentType !== 5126 || (p.mode ?? 4) !== 4) throw new Error('a model built in a way this does not know');
    const lo = P.a.min, size = Math.max(...P.a.max.map((h, i) => h - lo[i])) || 1, q = Buffer.alloc(n * 8); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q.writeUInt16LE(Math.min(65535, Math.max(0, Math.round((P.d.readFloatLE(i * P.step + k * 4) - lo[k]) / size * 65535))), i * 8 + k * 2);
    Object.assign(P, { d: q, step: 8 }); P.a.componentType = 5123; P.a.min = [0, 0, 0]; P.a.max = [65535, 65535, 65535]; p.extras = { ...p.extras, box: [...lo, size] };
    for (const [k, mask] of [['COLOR_0', 0xffe0], ['TEXCOORD_0', 0xfff8]]) { const c = A[p.attributes[k]]; if (c?.a.componentType === 5123) for (let i = 0; i < c.d.length; i += 2) { const v = c.d.readUInt16LE(i); if (v < 65535) c.d.writeUInt16LE(v & mask, i); } } // finer steps than anyone can see
    const rows = at.map(([, i]) => A[i]), seen = new Map(), first = [], to = [], long = I.a.componentType === 5125; for (let i = 0; i < I.a.count; i++) { const v = long ? I.d.readUInt32LE(i * 4) : I.a.componentType === 5123 ? I.d.readUInt16LE(i * 2) : I.d[i], key = rows.map((r) => r.d.toString('latin1', v * r.step, v * r.step + r.step)).join(); let k = seen.get(key); if (k === undefined) { seen.set(key, k = first.length); first.push(v); } to.push(k); }
    for (const [k, i] of at) { const r = A[i], d = Buffer.alloc(first.length * r.step); first.forEach((v, m) => r.d.copy(d, m * r.step, v * r.step, v * r.step + r.step)); r.d = d; r.a.count = first.length; r.rank = RANK.indexOf(k); r.corner = true; }
    const wide = first.length > 65535; I.d = Buffer.from((wide ? Uint32Array : Uint16Array).from(to).buffer); I.step = wide ? 4 : 2; I.a.componentType = wide ? 5125 : 5123; I.rank = 7; delete I.a.min; delete I.a.max;
  }
  for (const c of j.animations || []) for (const s of c.samplers) { const r = A[s.output]; if (r.a.componentType === 5126 && r.rank === 9) { r.rank = 8; for (let i = 0; i < r.d.length; i += 4) r.d.writeFloatLE(Math.round(r.d.readFloatLE(i) * 32768) / 32768, i); } }
  const views = [], chunks = []; let at = 0; for (const r of [...A].sort((x, y) => x.rank - y.rank)) { r.a.bufferView = views.length; delete r.a.byteOffset; views.push({ buffer: 0, byteOffset: at, byteLength: r.d.length, ...(r.corner ? { byteStride: r.step } : {}) }); chunks.push(r.d); at += r.d.length; const gap = -at & 3; if (gap) { chunks.push(Buffer.alloc(gap)); at += gap; } }
  j.bufferViews = views; j.buffers = [{ byteLength: at }]; let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]); const h = Buffer.alloc(20), k = Buffer.alloc(8);
  h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + t.length + at, 8); h.writeUInt32LE(t.length, 12); h.writeUInt32LE(0x4e4f534a, 16); k.writeUInt32LE(at, 0); k.writeUInt32LE(0x004e4942, 4); return Buffer.concat([h, t, k, ...chunks]);
}
const C = zlib.constants, squeeze = (d) => new Promise((ok, no) => zlib.brotliCompress(d, { params: { [C.BROTLI_PARAM_QUALITY]: 11, [C.BROTLI_PARAM_LGWIN]: 22, [C.BROTLI_PARAM_SIZE_HINT]: d.length } }, (e, r) => (e ? no(e) : ok(r))));
fs.mkdirSync(OUT, { recursive: true }); let was = 0, now = 0;
await Promise.all(stale.map(async (f) => {
  const d = fs.readFileSync(path.join(ART, f)); let r; if (f.endsWith('.webp')) { const { width } = await sharp(d).metadata(); r = await sharp(d).resize({ width: width >> 1 }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer(); } else r = await squeeze(f.endsWith('.glb') ? model(d) : d);
  fs.writeFileSync(path.join(OUT, outOf(f)), r); was += d.length; now += r.length;
}));
fs.writeFileSync(listAt, JSON.stringify(Object.fromEntries(names.map((f) => [f, sum(f)])), null, 1) + '\n'); const keep = new Set(['list.json', ...names.map(outOf)]); for (const f of fs.readdirSync(OUT)) if (/\.(br|half\.webp)$/.test(f) && !keep.has(f)) fs.unlinkSync(path.join(OUT, f));
console.log(`${stale.length} files packed: ${(was / 1e6).toFixed(1)} MB became ${(now / 1e6).toFixed(1)} MB`);
