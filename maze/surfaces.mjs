// Concrete, sandstone, hedge, ice and so on, worked out pixel by pixel: colour, bumps, roughness and glow.
import * as T from 'three';
import { generate, wallAt } from './rules.mjs';
const S = 512, PI2 = Math.PI * 2, hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const mix = (a, b, t) => a + (b - a) * t, cl = (v) => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
function cloud(u, v, f, s) { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (m, n) => hash(((m % f) + f) % f, ((n % f) + f) % f, s); return mix(mix(h(i, j), h(i + 1, j), p), mix(h(i, j + 1), h(i + 1, j + 1), p), q); }
const fbm = (u, v, f, s, o = 5) => { let a = 0.5, r = 0, t = 0; for (let i = 0; i < o; i++) { r += a * cloud(u, v, f, s + i); t += a; a *= 0.5; f *= 2; } return r / t; };
function cells(u, v, f, s) { // distance to the nearest and second nearest point: cracks, pebbles and leaves
  const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let n = -1; n < 2; n++) for (let m = -1; m < 2; m++) { const p = ((i + m) % f + f) % f, q = ((j + n) % f + f) % f, d = Math.hypot(i + m + hash(p, q, s) - x, j + n + hash(p, q, s + 9) - y); if (d < a) { b = a; a = d; id = hash(p, q, s + 3); } else if (d < b) b = d; }
  return [a, b, id];
}
const joint = (v, n, w) => { const k = ((v * n) % 1 + 1) % 1, d = Math.min(k, 1 - k) / n; return 1 - sm(w * 0.4, w, d); };
const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255], blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// Each returns [colour, height, roughness, glow]
const RECIPES = {
  concrete(u, v) { const n = fbm(u, v, 5, 1), fine = fbm(u, v, 48, 9, 3), streak = fbm(u, v * 0.25, 20, 4, 3) * sm(0.35, 1, v), seam = Math.max(joint(v, 2, 0.007), joint(u, 1, 0.006)); let hole = 0; for (const x of [0.16, 0.84]) for (const y of [0.25, 0.75]) hole = Math.max(hole, 1 - sm(0.011, 0.016, Math.hypot(u - x, v - y))); const pits = sm(0.8, 0.9, cloud(u, v, 110, 7)) * 0.3; return [blend(blend(rgb(0x8c979e), rgb(0xaab4b9), n), rgb(0x59646b), cl(streak * 0.55 + seam * 0.5 + hole * 0.8 + pits * 0.3)), n * 0.25 + fine * 0.12 - seam * 0.7 - hole - pits * 0.35, 0.78 + fine * 0.2, 0]; },
  slab(u, v) { const n = fbm(u, v, 6, 21), fine = fbm(u, v, 60, 29, 3), seam = Math.max(joint(u, 2, 0.006), joint(v, 2, 0.006)), wet = sm(0.52, 0.7, fbm(u, v, 3, 33)); return [blend(blend(rgb(0x5f6a71), rgb(0x7f8a90), n), rgb(0x3c464c), cl(seam * 0.8 + wet * 0.5)), n * 0.12 + fine * 0.1 * (1 - wet) - seam * 0.6, mix(0.82, 0.24, wet), 0]; },
  sandstone(u, v) { const row = Math.floor(v * 5), uu = u * 2.5 + (row % 2) * 0.5, k = hash(((Math.floor(uu * 2) % 5) + 5) % 5, row, 5), wob = (fbm(u, v, 9, 3) - 0.5) * 0.012, seam = Math.max(joint(v + wob, 5, 0.011), joint(u + (row % 2) * 0.1 + wob, 5, 0.011)), n = fbm(u, v, 8, 11), worn = sm(0.6, 0.8, fbm(u, v, 14, 17)); return [blend(blend(rgb(0xa88455), rgb(0xd3b382), cl(n * 0.7 + k * 0.4)), rgb(0x5d4327), cl(seam * 0.85 + worn * 0.25)), n * 0.4 + k * 0.18 - seam - worn * 0.25, 0.9, 0]; },
  sand(u, v) { const n = fbm(u, v, 5, 41), g = fbm(u, v, 90, 42, 2), tile = Math.max(joint(u, 3, 0.008), joint(v, 3, 0.008)) * (1 - sm(0.45, 0.62, n)); return [blend(blend(rgb(0x9c7a4c), rgb(0xc4a06c), n), rgb(0x5c4429), tile * 0.8), n * 0.3 + g * 0.16 - tile * 0.5, 0.95, 0]; },
  metal(u, v) { const px = Math.floor(u * 2), py = Math.floor(v * 3), seam = Math.max(joint(u, 2, 0.007), joint(v, 3, 0.008)), n = fbm(u, v, 7, 51), brush = fbm(u * 0.1, v, 90, 52, 2), bolt = ((a, b) => 1 - sm(0.045, 0.06, Math.hypot(Math.min(a, 1 - a) - 0.09, (Math.min(b, 1 - b) - 0.12) * 0.7)))(u * 2 % 1, v * 3 % 1), strip = v > 0.625 && v < 0.655 ? 1 : 0; return [blend(blend(rgb(0x252b3c), rgb(0x3b435a), n * 0.6 + hash(px, py, 5) * 0.4), rgb(0x10131d), seam), brush * 0.1 + hash(px, py, 6) * 0.2 - seam * 0.8 + bolt * 0.5 - strip * 0.4, 0.34 + n * 0.25, strip]; },
  grid(u, v) { const seam = Math.max(joint(u, 2, 0.006), joint(v, 2, 0.006)), n = fbm(u, v, 9, 61), dots = 1 - sm(0.012, 0.016, Math.hypot((u * 16 % 1 - 0.5) / 16, (v * 16 % 1 - 0.5) / 16)); return [blend(rgb(0x1c2130), rgb(0x2b3246), n), dots * 0.2 - seam * 0.6, 0.22 + n * 0.3, seam * 0.75]; },
  hedge(u, v) { const [a, b, id] = cells(u, v, 46, 71), [c, , id2] = cells(u, v, 88, 75), deep = fbm(u, v, 7, 73), leaf = 1 - a, h = leaf * 0.8 + deep * 0.7 + (1 - c) * 0.3, dark = sm(0.75, 1.35, h); return [blend(rgb(0x0b1c0d), blend(blend(rgb(0x2b5a24), rgb(0x5b8c36), id), rgb(0x86a845), id2 * 0.35), dark * (0.55 + (b - a) * 0.6)), h, 0.8, 0]; },
  gravel(u, v) { const [a, b, id] = cells(u, v, 30, 81), moss = sm(0.5, 0.68, fbm(u, v, 4, 83)), k = blend(blend(rgb(0x6d6a60), rgb(0x9a958a), id), rgb(0x2b2a26), 1 - sm(0.02, 0.22, b - a)); return [blend(k, rgb(0x3b5a2a), moss * 0.75), (1 - a) * 0.6 * (1 - moss * 0.6) + fbm(u, v, 40, 84, 2) * 0.3, 0.93, 0]; },
  ice(u, v) { const [a, b] = cells(u, v, 5, 91), [c, d] = cells(u, v, 13, 95), crack = 1 - sm(0.0, 0.035, b - a), thin = (1 - sm(0, 0.03, d - c)) * 0.5, n = fbm(u, v, 5, 93), snow = sm(0.75, 0.95, v + (n - 0.5) * 0.35); return [blend(blend(blend(rgb(0x4d86ad), rgb(0x9fd0e6), n), rgb(0xe8f7ff), cl(crack * 0.8 + thin * 0.5)), rgb(0xf5fbff), snow), n * 0.4 + a * 0.3 + snow * 0.4 - crack * 0.3, mix(0.12 + n * 0.2, 0.9, snow), 0]; },
  snow(u, v) { const n = fbm(u, v, 5, 101), f = fbm(u, v, 70, 103, 2), bare = sm(0.6, 0.72, fbm(u, v, 4, 107)); return [blend(blend(rgb(0xc4d9e6), rgb(0xf2f8fc), n), rgb(0x79aac8), bare * 0.7), n * 0.7 + f * 0.12 - bare * 0.25, mix(0.95, 0.18, bare), 0]; },
  basalt(u, v) { const [a, b, id] = cells(u, v, 6, 111), n = fbm(u, v, 9, 113), crack = 1 - sm(0.015, 0.09, b - a + (n - 0.5) * 0.05), hot = crack * sm(0.42, 0.62, fbm(u, v, 3, 117)); return [blend(blend(rgb(0x241f22), rgb(0x4a4144), n * 0.7 + id * 0.3), rgb(0x090607), crack), n * 0.5 + id * 0.35 - crack, 0.86, hot]; },
  cinder(u, v) { const [a, b, id] = cells(u, v, 9, 121), n = fbm(u, v, 10, 123), crack = 1 - sm(0.01, 0.07, b - a), hot = crack * sm(0.55, 0.7, fbm(u, v, 3, 127)); return [blend(blend(rgb(0x2a2426), rgb(0x51474a), n * 0.6 + id * 0.4), rgb(0x0b0708), crack * 0.9), n * 0.4 + id * 0.15 - crack * 0.8, 0.9, hot]; },
};
const canvas = (d, srgb) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S); im.data.set(d); x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
function bumps(H, strong) { const N = new Uint8ClampedArray(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = (H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S]) * strong, b = (H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x]) * strong, l = Math.hypot(a, b, 1), i = (y * S + x) * 4; N[i] = (-a / l * 0.5 + 0.5) * 255; N[i + 1] = (b / l * 0.5 + 0.5) * 255; N[i + 2] = (1 / l * 0.5 + 0.5) * 255; N[i + 3] = 255; } return canvas(N); }
const made = new Map();
export function surface(kind, { glow = 0xffffff, strong = 5, metal = 0 } = {}) {
  if (made.has(kind)) return made.get(kind);
  const C = new Uint8ClampedArray(S * S * 4), Q = C.slice(), E = C.slice(), H = new Float32Array(S * S), f = RECIPES[kind]; let lit = false;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [c, h, r, e] = f(x / S, 1 - y / S), i = (y * S + x) * 4; C[i] = c[0]; C[i + 1] = c[1]; C[i + 2] = c[2]; H[y * S + x] = h; Q[i + 1] = r * 255; Q[i] = Q[i + 2] = metal * 255; E[i] = E[i + 1] = E[i + 2] = e * 255; if (e) lit = true; C[i + 3] = Q[i + 3] = E[i + 3] = 255; }
  const m = new T.MeshStandardMaterial({ map: canvas(C, true), normalMap: bumps(H, strong), roughnessMap: canvas(Q), metalness: metal, roughness: 1 }); if (lit) { m.emissiveMap = canvas(E, true); m.emissive = new T.Color(glow); m.emissiveIntensity = 2.2; }
  made.set(kind, m); return m;
}
const grains = new Map(); export function grain(kind) { // fine patterns for the models: [brightness or colour, height, roughness]
  if (grains.has(kind)) return grains.get(kind);
  const f = {
    metal: (u, v) => { const n = fbm(u, v, 6, 201), fine = fbm(u, v, 80, 203, 2), rub = sm(0.6, 0.78, fbm(u, v, 9, 207)), scratch = sm(0.83, 0.93, cloud(u + v * 0.12, v, 190, 205) * 0.4 + cloud(u * 1, v, 14, 206) * 0.7); return [0.74 + n * 0.16 + rub * 0.14 + scratch * 0.1, fine * 0.5 - scratch * 0.5, 0.95 - rub * 0.36 - scratch * 0.2 + (fine - 0.5) * 0.25]; },
    rubber: (u, v) => { const a = Math.abs(((u + v) * 14) % 1 - 0.5) * 2, b = Math.abs((((u - v) * 14) % 1 + 1) % 1 - 0.5) * 2, h = Math.min(a, b); return [0.7 + h * 0.4, sm(0.05, 0.4, h), 0.95 - h * 0.2]; },
    wood: (u, v) => { const w = v + (fbm(u, v, 3, 221) - 0.5) * 0.22, n = 0.5 + 0.5 * Math.sin(w * PI2 * 9), fine = fbm(u * 0.25, v, 60, 223, 3), pore = sm(0.72, 0.85, cloud(u * 0.25, v, 120, 225)); return [0.5 + n * 0.3 + fine * 0.35 - pore * 0.3, -pore * 0.6 + fine * 0.2, 0.75 + n * 0.12]; },
    cloth: (u, v) => { const a = Math.sin(u * PI2 * 48), b = Math.sin(v * PI2 * 48), w = Math.sin((u + v) * PI2 * 24) > 0 ? a : b; return [0.82 + w * 0.12 + fbm(u, v, 8, 231) * 0.15, w * 0.4, 0.95]; },
    leather: (u, v) => { const [a, b] = cells(u, v, 30, 241), n = fbm(u, v, 5, 243), fold = sm(0, 0.22, b - a); return [0.7 + fold * 0.2 + n * 0.2, fold * 0.5, 0.95 - fold * 0.28]; },
  }[kind], C = new Uint8ClampedArray(S * S * 4), Q = C.slice(), H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [c, h, r] = f(x / S, y / S), i = (y * S + x) * 4; C[i] = C[i + 1] = C[i + 2] = c * 255; Q[i + 1] = r * 255; Q[i + 2] = 255; H[y * S + x] = h; C[i + 3] = Q[i + 3] = 255; }
  const out = { map: canvas(C, true), normalMap: bumps(H, 2.5), roughnessMap: canvas(Q) }; grains.set(kind, out); return out;
}
let relief_; export function relief() { // the great hall around the maze is covered in a maze of its own
  if (relief_) return relief_; const m = generate(16, 4242, 0.2), H = new Float32Array(S * S).fill(0), k = S / 16;
  for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) for (let d = 0; d < 4; d++) if (wallAt(m, x, z, d)) { const [a, b, w, h] = [[x, z, 1, 0.24], [x + 0.76, z, 0.24, 1], [x, z + 0.76, 1, 0.24], [x, z, 0.24, 1]][d]; for (let j = b * k | 0; j < (b + h) * k; j++) for (let i = a * k | 0; i < (a + w) * k; i++) H[Math.min(S - 1, j) * S + Math.min(S - 1, i)] = 1; }
  const C = new Uint8ClampedArray(S * S * 4); for (let i = 0; i < S * S; i++) { const v = mix(70, 205, H[i]) + (hash(i % S, i / S | 0, 3) - 0.5) * 16; C[i * 4] = C[i * 4 + 1] = C[i * 4 + 2] = v; C[i * 4 + 3] = 255; }
  relief_ = [canvas(C, true), bumps(H, 2.5)]; return relief_;
}
