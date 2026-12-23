# The Runner, measured from the reference pictures in art/ref (head.webp and body.webp, which stay on this computer).
# art/ref/face.json holds 478 points on the face in the front view. The skin, eyes and clothes take their colours from the pictures.
from poly import *
import json
REF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ref')
def picture(n): i = bpy.data.images.load(os.path.join(REF, n)); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.empty(w * h * 4, F); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1, :, :3].copy()
def look_at(I, x, y): # colours of a picture between its dots
    h, w = I.shape[:2]; x = np.clip(x, 0, w - 1.01); y = np.clip(y, 0, h - 1.01); a, b = x.astype(int), y.astype(int); u, v = (x - a)[:, None].astype(F), (y - b)[:, None].astype(F); return (I[b, a] * (1 - u) + I[b, a + 1] * u) * (1 - v) + (I[b + 1, a] * (1 - u) + I[b + 1, a + 1] * u) * v
def fill(I, ok): # colours for the places that are missing, from what is around them
    if min(I.shape[:2]) < 3: return np.where(ok[..., None], I, I[ok].mean(0) if ok.any() else 0.5)
    h, w = I.shape[:2]; H, W = (h + 1) // 2, (w + 1) // 2; a = np.zeros((H, W, 3), F); k = np.zeros((H, W), F)
    for dy in (0, 1):
        for dx in (0, 1): p = I[dy::2, dx::2]; m = ok[dy::2, dx::2]; a[:p.shape[0], :p.shape[1]] += p * m[..., None]; k[:p.shape[0], :p.shape[1]] += m
    small = fill(a / np.maximum(k, 1e-6)[..., None], k > 0); y, x = np.mgrid[0:h, 0:w]; up = look_at(small, (x.ravel() - 0.5) / 2, (y.ravel() - 0.5) / 2).reshape(h, w, 3); return np.where(ok[..., None], I, up)
def grow(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
def blur(I, n):
    for _ in range(n): I = (I * 2 + np.roll(I, 1, 0) + np.roll(I, -1, 0) + np.roll(I, 1, 1) + np.roll(I, -1, 1)) / 6
    return I
HEAD, BODY = picture('head.webp'), picture('body.webp'); FACE = np.array(json.load(open(os.path.join(REF, 'face.json')))['front'], F); EDGES = np.array(json.load(open(os.path.join(REF, 'face.json')))['tris'])
K = 0.0009; CX = 140.5
def place(p): p = np.asarray(p, F); return np.stack([(p[..., 0] - CX) * K, 1.82 - (p[..., 1] - 4) * K, (100 - p[..., 2]) * K - 0.01], -1) # from the front picture to metres
def back_to(P): return P[:, 0] / K + CX, 4 + (1.82 - P[:, 1]) / K, 100 - (P[:, 2] + 0.01) / K
def side_y(y): return np.interp(y, [4, 150, 194, 215, 266, 300], [8, 147.6, 184, 205, 251, 292]) # the same height in the picture from the left
def skinlike(I): return ((I[..., 0] - I[..., 2]) > 0.075) & (I.mean(-1) > 0.26)
yy, xx = np.mgrid[0:345, 0:276]; FR = HEAD[:345, :276]; keep = ((xx > 84) & (xx < 197) & (yy > 163) & (yy < 258)) | ((xx > 90) & (xx < 191) & (yy > 131) & (yy < 164) & ~((xx > 129) & (xx < 152) & (yy < 151))) | ((xx > 116) & (xx < 166) & (yy > 180) & (yy < 207)) | ((xx > 108) & (xx < 174) & (yy > 208) & (yy < 243)); FRONT = fill(FR, ~grow(~skinlike(FR), 2) | (keep & (FR.mean(-1) > 0.0)))
SD = HEAD[:345, 276:548]; SIDE = fill(SD, ~grow(~skinlike(SD), 2)); SMOOTH = blur(FRONT, 14)
m0 = FRONT[185:215, 82:100].mean((0, 1)); m1 = SIDE[172:200, 345 - 276:372 - 276].mean((0, 1)); SIDE = SIDE * (m0 / m1) ** 0.75
def closeup(): # the large picture of the eyes, lined up with the front view
    I = HEAD[657:826, 1238:1521]; best = (-9,); y, x = np.mgrid[142:192, 92:190]; T = FRONT[142:192, 92:190].mean(-1); T = (T - T.mean()) / T.std()
    for k in np.arange(1.95, 2.4, 0.03):
        for ox in np.arange(50, 104, 2.0):
            for oy in np.arange(18, 44, 2.0):
                S = look_at(I, (x.ravel() - 105.7) * k + ox, (y.ravel() - 150.3) * k + oy).mean(-1); S = (S - S.mean()) / max(S.std(), 1e-6); r = float((S * T.ravel()).mean())
                if r > best[0]: best = (r, k, ox, oy)
    print('close-up fits', best, flush=True); return I, best
EYES, FIT = closeup()
GAIN = 1.3
def skin(h):
    p = h.p; n = h.n; x, y, z = back_to(p); sx = 310 - 276 + (z + 33.8); sy = side_y(y); f = sm(0.28, 0.62, n[:, 2]) * sm(268, 258, y); f = np.maximum(f, sm(46, 34, np.abs(x - CX)) * sm(204, 210, y) * sm(248, 240, y) * (n[:, 2] > 0)); a = look_at(FRONT, x, y); b = look_at(SIDE, sx, sy)
    if FIT[0] > 0.6: # sharper around the eyes and nose
        u, v = (x - 105.7) * FIT[1] + FIT[2], (y - 150.3) * FIT[1] + FIT[3]; e = look_at(EYES, u, v); w = sm(26, 44, u) * sm(264, 246, u) * sm(4, 16, v) * sm(165, 140, v); dark = look_at(FR, x, y).mean(-1) < 0.2; low = look_at(SMOOTH, x, y); a = mix(a, e * F((FRONT[165:185, 95:185].mean() / e.mean()) if False else EG), (w * sm(140, 143, y) * (1 - sm(127, 130, x) * sm(154, 151, x) * sm(154, 150, y)))[:, None])
    c = mix(b, a, f[:, None]); e = 1.1; L = lambda X, Y: look_at(FRONT, X, Y).mean(-1); gx = (L(x + e, y) - L(x - e, y)) * f; gy = (L(x, y - e) - L(x, y + e)) * f; g = noise(p, 900, 5) - 0.5; g2 = noise(p, 340, 6) - 0.5
    bump = np.stack([-gx * 1.6, -gy * 1.6, gx * 0], 1) + (g * 0.10 + g2 * 0.06)[:, None] * np.stack([noise(p, 700, 7) - 0.5, noise(p, 700, 8) - 0.5, noise(p, 700, 9) - 0.5], 1) * 2; return cl(c * F(GAIN) * (1 + g2 * 0.05)[:, None]), F(0.5) + g2 * 0.12, np.zeros(len(p), F), bump
EG = float(FRONT[160:190, 95:185].mean() / look_at(EYES, *(np.mgrid[95:185, 160:190].reshape(2, -1).astype(F) * FIT[1] + np.array([[FIT[2] - 105.7 * FIT[1]], [FIT[3] - 150.3 * FIT[1]]], F))).mean())
def eye(h): c, r, m, b = skin(h); return cl(c * 1.4), F(0.26) + r * 0, m, b * 0
TONE = FRONT[180:240, 85:200].reshape(-1, 3).mean(0) * GAIN
def hand(h): # a: redness, how pale (nails), direction along the arm
    p = h.p; n = fbm(p, 55, 4, 31); g = noise(p, 800, 5) - 0.5; v = np.abs(fbm(p, 34, 3, 77) - 0.5); c = np.broadcast_to(TONE, (len(p), 3)) * (0.86 + n * 0.26 + g * 0.05)[:, None]; c = blend(c, TONE * np.array([1.0, 0.72, 0.66], F), cl(h.a[:, 0]) * 0.26); c = blend(c, TONE * np.array([0.8, 0.88, 0.98], F), sm(0.035, 0.0, v) * 0.16); crease = np.stack([noise(p, [420, 420, 420], s) - 0.5 for s in (3, 4, 5)], 1) * 0.16; return c, 0.52 + g * 0.1, np.zeros(len(p), F), crease
def nail(h): return np.broadcast_to(TONE * np.array([1.1, 0.98, 0.95], F), (len(h.p), 3)) * 1.0, np.full(len(h.p), 0.28, F), np.zeros(len(h.p), F)
S2 = 0.002813
def cloth(base, seed, side=0.0, gain=1.15): # black cotton. The creases come from the picture of the whole body
    B = BODY; G = blur(B, 2); base = np.array(base, F)
    def f(h):
        p = h.p + ORIGIN.get(h.piece, 0); n = h.n; X = [(124.5 + p[:, 0] / S2, n[:, 2]), (509.7 - p[:, 0] / S2, -n[:, 2])] + ([(319.3 + p[:, 2] / S2, np.abs(n[:, 0]))] if side else []); y = 695 - p[:, 1] / S2; c = np.broadcast_to(base, (len(p), 3)).copy(); bump = np.zeros((len(p), 3), F)
        for i, (x, k) in enumerate(X):
            w = sm(0.35, 0.75, k); l = look_at(G, x, y).mean(-1); pic = look_at(G, x, y); ok = w * (l < 0.24) * sm(0.045, 0.02, pic[:, 0] - pic[:, 2]); d = 1.0; gx = look_at(G, x + d, y).mean(-1) - look_at(G, x - d, y).mean(-1); gy = look_at(G, x, y - d).mean(-1) - look_at(G, x, y + d).mean(-1); c = mix(c, look_at(B, x, y) * F(gain), (ok * 0.75)[:, None]); s = 1 if i == 0 else -1; bump += (np.stack([-gx * s, -gy, gx * 0], 1) if i < 2 else np.stack([gx * 0, -gy, -gx], 1)) * (ok * 9)[:, None]
        w = np.sin((p[:, 0] + p[:, 1]) * 1300) * np.sin((p[:, 2] - p[:, 1]) * 1300); g = fbm(p, 14, 4, seed); c = c * (0.86 + g * 0.28 + w * 0.09)[:, None]; r = np.abs(noise(p, [11, 20, 11], seed + 5) - 0.5); bump += np.stack([noise(p, [16, 24, 16], seed + i) - 0.5 for i in range(3)], 1) * 0.35; return blend(c, base * 0.35, cl((1 - h.ao) * 0.7)), np.full(len(p), 0.9, F), np.zeros(len(p), F), bump
    return f
ORIGIN = {}
def plain(color, rough, met=0.0, amount=0.1, fine=60): c0 = rgb(color); return lambda h: (tint(c0, 1 - amount + amount * 2 * fbm(h.p, fine, 4, 9)), np.full(len(h.p), rough, F), np.full(len(h.p), met, F))
surf('skin', skin); surf('eye', eye); surf('hand', hand); surf('nail', nail); surf('tee', cloth((0.1, 0.098, 0.105), 21)); surf('denim', cloth((0.104, 0.102, 0.105), 51, 1)); surf('silver', plain(0xc9ccd0, 0.24, 1, 0.12)); surf('white', plain(0xc2c1be, 0.7, 0, 0.05)); surf('grey', plain(0x9b9b9d, 0.7, 0, 0.06)); surf('sole', plain(0xc9c7c1, 0.8, 0, 0.1)); surf('scalp', plain(0x14100f, 0.85, 0, 0.3, 200)); surf('stitch', plain(0x3a383a, 0.9))

# ---------- the head ----------
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
EYE = ([33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]); UP = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308]; DOWN = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308]
def outward(P, T, C): a, b, c = (P[T[:, i]] for i in range(3)); s = np.einsum('ij,ij->i', np.cross(b - a, c - a), (a + b + c) / 3 - C); return np.where(s[:, None] < 0, T[:, ::-1], T)
def head():
    o = Poly(); L = FACE.copy(); C = np.array([CX, 165, 95], F); T = EDGES.reshape(-1, 3, 2)[:, :, 0]
    for lid in EYE: L[lid, 2] += np.interp(np.arange(16), [0, 8, 15], [1.5, 0.5, 1.0]) # eyelids sit in, the eyeball between them
    T = outward(L * [1, 1, 1], T, C); P = L[:468]
    # one round of finer polygons, pulled towards the curve that the neighbours describe
    V, T = finer(P, T); o.add(place(V), flipz(T), 'skin', turn=False)
    lip = [(UP[i], UP[i + 1], DOWN[i + 1], DOWN[i]) for i in range(10)]; Q = L[UP + DOWN].copy(); Q[:, 2] += 2.2; T2 = np.array([t for i in range(10) for t in ((i, i + 1, 11 + i + 1), (i, 11 + i + 1, 11 + i))]); o.add(place(Q), flipz(outward(Q, T2, C)), 'skin', turn=False)
    for k, lid in enumerate(EYE):
        R = L[lid]; c = R.mean(0); iris = L[468 + 5 * k]; m = np.array([iris[0], iris[1], c[2] - 2.6], F); mid = R * 0.5 + m * 0.5; mid[:, 2] -= 0.9; Q = np.concatenate([R + [0, 0, 1.2], mid, m[None]]); n = 16; i = np.arange(n); j = (i + 1) % n; T3 = np.concatenate([np.stack([i, j, n + j], 1), np.stack([i, n + j, n + i], 1), np.stack([n + i, n + j, 0 * i + 2 * n], 1)]); o.add(place(Q), flipz(outward(Q, T3, C)), 'eye', turn=False)
    # from the edge of the face to the back of the skull
    B = L[OVAL]; n = len(B); E = np.zeros((n, 3), F); Z = np.zeros((n, 3), F)
    for q, (x, y, z) in enumerate(B):
        a = np.arctan2(168 - y, x - CX); up = y < 168; E[q] = (CX + (77 if up else 66) * np.cos(a) * (1 if up else 1), 168 - (138 if up else 62) * np.sin(a), 96); Z[q] = (CX + 40 * np.cos(a), 146 - (70 if up else 34) * np.sin(a), 156)
    rings = [B]
    for t in (0.2, 0.42, 0.66, 1.0): w = B + (E - B) * t; b = np.sin(t * np.pi) * 4.0; d = w - C; d[:, 2] = 0; rings.append(w + unit(d) * b)
    rings += [E + (Z - E) * 0.5 + unit((E - C) * [1, 1, 0]) * 7, Z]; R = np.array(rings); k = len(R); V = R.reshape(-1, 3); i = np.arange(n); j = (i + 1) % n; T4 = np.concatenate([np.concatenate([np.stack([r * n + i, r * n + j, (r + 1) * n + j], 1), np.stack([r * n + i, (r + 1) * n + j, (r + 1) * n + i], 1)]) for r in range(k - 1)] + [np.stack([(k - 1) * n + i, (k - 1) * n + j, 0 * i + k * n], 1)]); V = np.concatenate([V, [[CX, 146, 162]]]); o.add(place(V), flipz(outward(V, T4, C)), 'skin', turn=False)
    # the neck, from the pictures: height, front, back, half as wide
    rows = [(150, 72, 140, 46), (182, 66, 140, 48), (212, 62, 142, 51), (236, 50, 146, 57), (252, 47, 150, 60.5), (264, 47, 154, 61), (276, 49, 164, 63), (288, 53, 172, 72), (300, 58, 178, 88), (316, 62, 182, 104)]; g = gon(20, 0.5, 2.15); o.loft([place(np.stack([CX + g[:, 0] * w, np.full(20, y) + (g[:, 1] * 6), (f + b) / 2 - g[:, 1] * (b - f) / 2], 1)) for y, f, b, w in rows], 'skin', False, False)
    for s in (-1, 1): ear(o, s)
    return o
def flipz(T): return T
def finer(V, T):
    e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); U, inv, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True); inv = inv.reshape(-1); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, T[:, i], f)
    N = unit(N); a, b = U[:, 0], U[:, 1]; M_ = (V[a] + V[b]) / 2; d = V[b] - V[a]; push = (np.einsum('ij,ij->i', d, N[b])[:, None] * N[b] - np.einsum('ij,ij->i', d, N[a])[:, None] * N[a]) / 8; M_ = M_ - np.where((cnt > 1)[:, None], push, 0) * 0.9; n = len(T); k = len(V); ab, bc, ca = inv[:n] + k, inv[n:2 * n] + k, inv[2 * n:] + k; a, b, c = T.T; return np.concatenate([V, M_]), np.concatenate([np.stack(q, 1) for q in ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca))])
EAR = [(421.9, 147.5), (425, 137), (433, 130.5), (442.3, 128.7), (450, 132.5), (454, 140.3), (454, 150), (451, 159.6), (446.5, 168), (440.8, 175), (433, 181), (426.3, 182.9), (421.5, 178.5), (419.5, 169), (420.5, 158)]
def ear(o, s):
    q = np.array(EAR, F); n = len(q); y = np.interp(q[:, 1], [130, 183], [135, 193]); z = q[:, 0] - 310 - 33.8; c = np.array([z.mean() - 1, y.mean() - 1]); P = np.stack([z, y], 1); lean = 6 + (z - z.min()) / (z.max() - z.min()) * 17; rings = []
    for k, h in ((0.78, -12), (0.98, -4), (1.0, 0), (0.9, 1.6), (0.8, -1.2), (0.66, -4.5), (0.55, -3.0), (0.42, -8.0), (0.2, -10.5)): w = c + (P - c) * k; l = 6 + (w[:, 0] - z.min()) / (z.max() - z.min()) * 17; rings.append(np.stack([CX + s * (69 + l + h), w[:, 1], w[:, 0]], 1))
    o.loft([place(r) for r in rings], 'skin', False, True)

# ---------- hair: flat strands with cut-out ends, over a dark scalp ----------
ROWS = np.array([4, 16, 32, 48, 64, 80, 96, 112, 128, 144, 160, 176, 192, 208, 226], F); WIDE = np.array([22, 58, 80, 92, 102, 106, 108, 110, 108, 106, 100, 95, 90, 86, 78], F); BEFORE = np.array([45, 24, -4, -26, -36, -40, -46, -46, -38, -28, -20, -10, 0, 10, 20], F); BEHIND = np.array([92, 112, 140, 160, 170, 180, 184, 189, 189, 188, 187, 184, 180, 176, 170], F)
def shell(a, y, k=1.0): # a point on the outside of the hair: angle from the front, and height
    w, f, b = (np.interp(y, ROWS, t) for t in (WIDE, BEFORE, BEHIND)); c, s = np.cos(a), np.sin(a); d = np.where(c > 0, 95 - f, b - 95); r = (np.abs(s / w) ** 2.2 + np.abs(c / d) ** 2.2) ** (-1 / 2.2) * k; return np.stack([CX + s * r, y + 0 * r, 95 - c * r], -1)
def crown(z): return np.interp(z, [-10, 20, 50, 90, 125, 155], [40, 20, 11, 9, 13, 30])
def hair():
    rng = np.random.default_rng(12); V, N, U, T = [], [], [], []; count = 0; R = np.radians; pick = rng.uniform
    def strand(P, w, col, lift, taper=0.5):
        nonlocal count
        P = np.asarray(P, F); m = len(P); t = np.linspace(0, 1, m); d = unit(np.gradient(P, axis=0)); out = P - np.array([CX, 104, 95], F); out[:, 1] *= 0.9; out = unit(out); a = unit(np.cross(d, out)); up = unit(np.cross(a, d)); up *= np.sign(np.einsum('ij,ij->i', up, out))[:, None]; ww = (w * np.interp(t, [0, 0.2, 0.6, 1], [0.7, 1, 0.95, taper]))[:, None]; tw = pick(-0.5, 0.5) * np.sin(t * 3 + pick(0, 6))[:, None]; e = unit(a + up * tw); L = P - e * ww / 2; Q = P + e * ww / 2; M_ = P + up * lift * w * 0.22; v = np.stack([L, M_, Q], 1).reshape(-1, 3); g = pick(-0.22, 0.22); nn = np.stack([unit(up + out * 0.5 - a * 0.8), unit(up + out * 0.5 + a * g), unit(up + out * 0.5 + a * 0.8)], 1).reshape(-1, 3); u0 = col / 8
        uv = np.stack([np.tile([u0 + 0.004, u0 + 0.0625, u0 + 0.121], m), np.repeat(1 - t * 0.985 - 0.005, 3)], 1); V.append(place(v)); nn = nn * [1, -1, -1]; N.append(nn); U.append(uv); W = place(v)
        for i in range(m - 1):
            for q in range(2):
                a_, b_ = i * 3 + q, i * 3 + q + 1
                for z in ((a_, b_, b_ + 3), (a_, b_ + 3, a_ + 3)): z = z if np.dot(np.cross(W[z[1]] - W[z[0]], W[z[2]] - W[z[0]]), nn[z[0]]) > 0 else z[::-1]; T.append(tuple(count + k for k in z))
        count += m * 3
    def lock(d0, y0, d1, y1, k0, k1, w, s, curl=7.0, flick=0.0, part=None, m=9): # angles in degrees from the front, on side s
        t = np.linspace(0, 1, m); ph = pick(0, 6.3); turn = pick(0.75, 1.25) * 2 * np.pi; y = y0 + (y1 - y0) * t + np.sin(t * turn + ph) * 2.0 * t; y = np.maximum(y, 14); d = d0 + (d1 - d0) * sm(0, 1, t) ** 0.9 + (np.sin(t * turn + ph) - np.sin(ph)) * curl * (0.25 + 0.75 * t); k = k0 + (k1 - k0) * t ** 0.8 + np.sin(t * np.pi) * pick(0.02, 0.06) + np.sin(t * turn * 1.3 + ph) * 0.022 + flick * t ** 3; P = shell(R(d) * s, y, k)
        if part is not None: r = np.stack([np.full(m, CX + s * 1.0), np.full(m, crown(part) + 4.0), np.full(m, part)], 1); e = sm(0, 0.5, t)[:, None]; P = r * (1 - e) + P * e; P[:, 1] = np.maximum(P[:, 1] - np.sin(np.clip(t / 0.5, 0, 1) * np.pi) * pick(3, 7), crown(P[:, 2]) - 7)
        strand(P, w * pick(0.8, 1.25), int(rng.integers(0, 8)), pick(0.7, 1.3))
    ends = lambda d: np.interp(d, [0, 4, 8, 14, 20, 28, 40, 60, 75, 84, 100, 112, 125, 180], [64, 78, 110, 136, 142, 148, 156, 170, 178, 158, 156, 194, 232, 244]) # how far down the hair reaches
    for s in (-1, 1):
        for y0, y1, many, k0, k1, w in ((24, 100, 20, 0.9, 1.0, 24), (46, 128, 24, 0.9, 1.0, 23), (76, 156, 24, 0.87, 1.0, 21), (104, 184, 22, 0.83, 0.98, 19), (136, 212, 19, 0.78, 0.95, 17), (168, 246, 20, 0.76, 0.9, 16)): # row over row, like tiles
            for i in range(many):
                d = 26 + (i + pick(0, 1)) / many * 156; e = ends(d); b = min(y1 + pick(-12, 12), e + pick(-14, 7) + 9 * np.sin(d * 0.42 + s)); a = b - (y1 - y0) * pick(0.85, 1.2)
                if y0 > e - 14: continue
                back = np.interp(d, [26, 50, 80, 130, 180], [2, 14, 26, 16, 0]); lock(d - back + pick(-8, 8), a, d + pick(-8, 8), b, k0, k1 + pick(-0.05, 0.06), w * pick(0.75, 1.25), s, 7.5, pick(-0.06, 0.2), None, 12)
        for i in range(46): d = 16 + (i + pick(0, 1)) / 46 * 164; b = min(ends(d), pick(80, 140)); z = np.interp(d, [0, 40, 90, 140, 180], [12, 22, 66, 118, 142]) + pick(-9, 9); lock(d * 0.86, 16, d + pick(-6, 6), b, 0.95, pick(0.98, 1.06), 24, s, 10, pick(-0.04, 0.12), z, 13) # over the top, from the parting
        for i in range(38): d = 6 + ((i + pick(0, 1)) / 38) ** 1.15 * 50; lock(max(2, d * 0.45), 22, d + pick(-3, 3), ends(d) + pick(-22, 5) + 9 * np.sin(d * 0.6 + s), 0.95, pick(0.86, 0.99), pick(10, 17), s, 6, pick(-0.1, 0.03), pick(4, 24), 13) # the fringe
        for i in range(44): d = 30 + pick(0, 150); b = min(ends(d) + 6, pick(60, 226)); lock(d - pick(4, 24), b - pick(45, 70), d + pick(-12, 12), b, 0.97, pick(1.02, 1.12), pick(8, 14), s, 8, pick(-0.02, 0.12), None, 12) # loose locks that stick out
        for i in range(9): d = 64 + pick(0, 18); lock(d - 8, 88, d, pick(160, 186), 0.84, pick(0.74, 0.86), 9, s, 4) # beside the ears
    m, n = 34, 9; hang = lambda d: np.interp(d, [0, 25, 45, 62, 78, 90, 112, 130, 180], [58, 72, 92, 118, 146, 138, 168, 206, 216]); a = np.linspace(-np.pi, np.pi, m + 1)[:-1]; D = np.degrees(np.abs(a)); G = np.array([shell(a, 16 + (hang(D) - 16) * t, 0.86 if t < 0.95 else 0.76) for t in np.linspace(0, 1, n)]); q = G.reshape(-1, 3); nn = unit(q - np.array([CX, 100, 95], F)) * [1, -1, -1]; i = np.arange(m); j = (i + 1) % m; b = count; V.append(place(np.concatenate([q, [[CX, 11, 80]]]))); N.append(np.concatenate([nn, [[0, 1, 0]]]).astype(F)); U.append(np.tile(np.array([[0.999, 0.001]], F), (len(q) + 1, 1)))
    for r in range(n - 1): T.extend(np.concatenate([np.stack([b + r * m + i, b + (r + 1) * m + j, b + r * m + j], 1), np.stack([b + r * m + i, b + (r + 1) * m + i, b + (r + 1) * m + j], 1)]).tolist())
    T.extend(np.stack([b + i, b + j, 0 * i + b + m * n], 1).tolist()); return np.concatenate(V), unit(np.concatenate(N)), np.concatenate(U).astype(F), np.array(T)
def strands(): # one picture with eight different locks of hair, and a solid dark corner for the scalp
    W, H = 1024, 1024; rng = np.random.default_rng(5); C = np.zeros((H, W, 3), F); A = np.zeros((H, W), F); base = np.array([0.054, 0.045, 0.043], F); t = np.linspace(0, 1, H).astype(F); r = np.arange(H)
    for c in range(8):
        cx = (c + 0.5) * 128; many = 60; own = rng.uniform(0.6, 1.4); tips = rng.uniform(-0.55, 0.55, rng.integers(2, 4)); arc = rng.uniform(-10, 10)
        for i in rng.permutation(many):
            u = (i + 0.5) / many * 2 - 1; g = np.argmin(np.abs(tips - u)); ln_ = 1 - abs(u - tips[g]) * rng.uniform(0.12, 0.4) - rng.uniform(0, 0.05) - 0.07 * g; k_ = cl(t / ln_) ** 2.4; x = cx + (u * (1 - k_) + tips[g] * k_) * 56 + arc * np.sin(t * np.pi) + np.sin(t * 7 + g * 2) * 2.5; th = 3.6 * np.clip((ln_ - t) / 0.3, 0, 1) ** 0.6 + 0.3; tone = base * own * rng.uniform(0.3, 1.5) * (1 if rng.random() > 0.12 else 2.0)
            for dx in range(-4, 5): X = np.round(x).astype(int) + dx; k = cl(th / 2 + 0.7 - np.abs(X - x)) * (t < ln_); X = np.clip(X, c * 128 + 1, c * 128 + 125); shade = (1 - np.abs(X - x) / 4.5)[:, None]; C[r, X] = C[r, X] * (1 - k[:, None]) + tone * (0.7 + 0.5 * shade) * k[:, None]; A[r, X] = np.maximum(A[r, X], k)
    C *= np.interp(t, [0, 0.15, 0.35, 0.5, 0.7, 1], [0.2, 0.32, 1.1, 1.9, 0.9, 0.6])[:, None, None]; C = fill(C, A > 0.05); C[-8:, -8:] = [0.045, 0.037, 0.035]; A[-8:, -8:] = 1; return C, A
def save_hair(out):
    C, A = strands(); H, W = A.shape; im = bpy.data.images.new('hair', W, H, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'; D = np.concatenate([cl(C), A[..., None]], 2)[::-1].astype(F); im.pixels.foreach_set(D.ravel()); f = bpy.context.scene.render.image_settings; f.file_format = 'WEBP'; f.color_mode = 'RGBA'; f.quality = 88; p = os.path.join(out, 'hair-c.webp'); im.filepath_raw = p; im.file_format = 'WEBP'; im.save(filepath=p, quality=88)
    V, N, U, T = hair(); V = V - np.array(HEADPIVOT, F); lo, hi = V.min(0), V.max(0); sc = (hi - lo).max(); B = np.zeros(len(V), dtype=[('p', '<u2', 4), ('n', 'i1', 4), ('uv', '<u2', 2)]); B['p'][:, :3] = np.round((V - lo) / sc * 65535); B['n'][:, :3] = np.round(N * 127); B['uv'] = np.round(cl(U) * 65535); I = T.reshape(-1).astype('<u2'); b = B.tobytes() + I.tobytes(); b += bytes(-len(b) % 4); h = json.dumps({'hair': dict(at=0, v=len(V), i=len(I), lo=[round(float(x), 5) for x in lo], s=round(float(sc), 6))}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(out, 'hair.bin'), 'wb').write(struct.pack('<I', len(h)) + h + b); print(f'hair: {len(T)} faces', flush=True)
HEADPIVOT = (0, 1.69, 0.012)

# ---------- clothes ----------
def around(rows, n=20, sq=2.3, tilt=0.0): # rows: height, half as wide, front, back, and the middle if it is not 0
    g = gon(n, 0.5, sq); out = []
    for r in rows: y, w, f, b = r[:4]; x = r[4] if len(r) > 4 else 0; k = r[5] if len(r) > 5 else tilt; z = (f + b) / 2 + g[:, 1] * (f - b) / 2; out.append(np.stack([x + g[:, 0] * w, y + z * k, z], 1))
    return np.array(out, F)
def dense(rows, m): r = np.array([list(q) + [0.0] * (6 - len(q)) for q in rows], F); t = np.linspace(0, len(r) - 1, (len(r) - 1) * m + 1); return np.stack([np.interp(t, np.arange(len(r)), r[:, i]) for i in range(6)], 1)
def crease(R, seed, a, f=(9, 16, 9)): P = R.reshape(-1, 3); c = R.mean(1, keepdims=True); d = unit((R - c) * [1, 0, 1]); k = (np.abs(noise(P, list(f), seed) - 0.5) * -2 + 0.55).reshape(R.shape[:2]); return R + d * (k * a)[..., None]
def torso():
    o = Poly(); tee = [(1.566, 0.074, 0.056, -0.078, 0, -0.28), (1.556, 0.083, 0.06, -0.086, 0, -0.28), (1.54, 0.115, 0.066, -0.096, 0, -0.18), (1.52, 0.158, 0.072, -0.104, 0, -0.08), (1.488, 0.2, 0.082, -0.112), (1.43, 0.198, 0.104, -0.124), (1.37, 0.18, 0.118, -0.13), (1.25, 0.163, 0.124, -0.132), (1.12, 0.166, 0.122, -0.128), (1.045, 0.176, 0.125, -0.126), (1.012, 0.172, 0.119, -0.12)]; R = around(dense(tee, 3), 28); R[7:] = crease(R[7:], 3, 0.011); hem = R[-1]; inner = hem * [0.94, 1, 0.94]; o.loft(np.concatenate([around([(1.552, 0.069, 0.05, -0.072, 0, -0.28)], 28), R, [inner, inner * [0.97, 1, 0.97] + [0, 0.05, 0]]]), 'tee', False, False)
    o.loft(crease(around(dense([(1.06, 0.15, 0.1, -0.1), (0.98, 0.166, 0.112, -0.104), (0.9, 0.18, 0.118, -0.108), (0.84, 0.184, 0.114, -0.106), (0.79, 0.17, 0.098, -0.092), (0.765, 0.12, 0.06, -0.06)], 2), 24), 8, 0.007), 'denim', False, True)
    # the chain and its cross
    P = []
    for t in np.linspace(-1, 1, 75): a = t * 2.05; y = np.interp(abs(t), [0, 0.35, 0.7, 1], [1.452, 1.497, 1.556, 1.578]); w = np.interp(abs(t), [0, 0.35, 0.7, 1], [0.0, 0.05, 0.073, 0.056]) * np.sign(t); z = np.interp(abs(t), [0, 0.35, 0.7, 1], [0.107, 0.093, 0.045, -0.03]); P.append((w, y, z))
    P = np.array(P, F); d = unit(np.gradient(P, axis=0))
    for i in range(len(P)): link(o, P[i], d[i], (0, 0.35, 1), i % 2, 0.0021)
    c = np.array([0, 1.435, 0.1125], F); o.block(c + [0, -0.006, 0], (0.0024, 0.0185, 0.0016), 'silver', 0.0008); o.block(c, (0.0118, 0.0024, 0.0016), 'silver', 0.0008); [o.block(c + q, (0.0034, 0.0034, 0.0021), 'silver', 0.001, 0, 0, 0.785) for q in ((-0.012, 0, 0), (0.012, 0, 0), (0, -0.025, 0), (0, 0.012, 0))]; return o
def link(o, p, d, up, turn, r): # one flat link of a chain, a cut square with its own shine
    d = unit(d); u = unit(np.cross(d, unit(up))); v = np.cross(u, d); u, v = (u, v) if turn else (unit(u + v * 0.9), unit(v - u * 0.9)); g = [(-1.35, -0.5), (-0.7, -1), (0.7, -1), (1.35, -0.5), (1.35, 0.5), (0.7, 1), (-0.7, 1), (-1.35, 0.5)]; o.loft([[p + d * r * a * k + u * r * b * k + v * r * h for a, b in g] for h, k in ((-0.55, 0.8), (0, 1), (0.55, 0.8))], 'silver')
def leg(rows, m, seed, a): return crease(around([(y, (o_ - i) / 2, f, b, (o_ + i) / 2) for y, i, o_, f, b in np.array([[np.interp(t, np.arange(len(rows)), [r[k] for r in rows]) for k in range(5)] for t in np.linspace(0, len(rows) - 1, (len(rows) - 1) * m + 1)])], 20, 2.5), seed, a)
def thigh():
    o = Poly(); o.loft(leg([(0.985, 0.012, 0.166, 0.105, -0.098), (0.9, 0.008, 0.186, 0.116, -0.107), (0.8, 0.012, 0.195, 0.118, -0.108), (0.7, 0.03, 0.198, 0.112, -0.11), (0.6, 0.045, 0.196, 0.1, -0.111), (0.5, 0.05, 0.195, 0.088, -0.112), (0.46, 0.056, 0.188, 0.08, -0.104)], 3, 14, 0.010), 'denim')
    def pad(y0, y1, z0, z1, x0, x1, cut): b = 0.007; ring = lambda x, k: [(x, y0 + k, z0 + cut + k), (x, y0 + k, z1 - cut - k), (x, y0 + cut + k, z1 - k), (x, y1 - k, z1 - k), (x, y1 - k, z0 + k), (x, y0 + cut + k, z0 + k)]; o.loft([ring(x0, 0), ring(x1 - b, 0), ring(x1, b)], 'denim', False)
    pad(0.55, 0.785, -0.09, 0.085, 0.17, 0.2165, 0.016); pad(0.728, 0.796, -0.094, 0.089, 0.17, 0.2245, 0.012); [o.block((0.2235, 0.752, z), (0.0035, 0.006, 0.006), 'stitch', 0.0015) for z in (-0.065, 0.06)]; o.block((0.2165, 0.635, -0.003), (0.0022, 0.085, 0.013), 'denim', 0.001); return o
def shin():
    o = Poly(); R = leg([(0.545, 0.056, 0.188, 0.082, -0.104), (0.49, 0.05, 0.195, 0.086, -0.112), (0.4, 0.05, 0.195, 0.076, -0.117), (0.3, 0.048, 0.2, 0.068, -0.123), (0.2, 0.049, 0.211, 0.068, -0.13), (0.125, 0.054, 0.217, 0.068, -0.129), (0.085, 0.058, 0.205, 0.066, -0.122), (0.058, 0.063, 0.194, 0.06, -0.116)], 3, 33, 0.012); R[12:] = crease(R[12:], 41, 0.014, (7, 34, 7)); e = R[-1]; c = e.mean(0); o.loft(np.concatenate([R, [c + (e - c) * 0.9, c + (e - c) * 0.86 + [0, 0.05, 0]]]), 'denim', True, True); return o
def shoe(): # a white leather trainer in panels
    o = Poly(); out = [(-0.030, -0.106), (-0.042, -0.085), (-0.041, -0.03), (-0.043, 0.03), (-0.052, 0.085), (-0.046, 0.128), (-0.022, 0.152), (0.012, 0.155), (0.038, 0.136), (0.050, 0.095), (0.046, 0.035), (0.040, -0.03), (0.041, -0.082), (0.028, -0.106)]; q = np.array(out, F); c = q.mean(0); ring = lambda y, k, f=lambda z: 0: np.stack([c[0] + (q[:, 0] - c[0]) * k, y + np.array([f(z) for z in q[:, 1]], F), c[1] + (q[:, 1] - c[1]) * (1 - (1 - k) * 0.5)], 1); toe = lambda z: max(0, z - 0.09) * 0.16
    o.loft([ring(0.0, 0.95, toe), ring(0.006, 1.0, toe), ring(0.026, 1.03, toe), ring(0.031, 1.0, toe)], 'sole'); o.loft([ring(0.013, 1.036, toe), ring(0.018, 1.036, toe)], 'grey', False, False)
    st = [(-0.1, 0.03, 0.03, 0.082), (-0.085, 0.037, 0.03, 0.1), (-0.045, 0.037, 0.03, 0.098), (0.0, 0.039, 0.03, 0.096), (0.03, 0.041, 0.03, 0.09), (0.06, 0.045, 0.03, 0.074), (0.095, 0.047, 0.034, 0.06), (0.125, 0.041, 0.036, 0.054), (0.146, 0.026, 0.038, 0.047)]; prof = lambda z, w, a, b, x=0: [(x - w, a, z), (x - w * 1.02, a + (b - a) * 0.35, z), (x - w * 0.8, a + (b - a) * 0.72, z), (x - w * 0.42, b, z), (x + w * 0.42, b, z), (x + w * 0.8, a + (b - a) * 0.72, z), (x + w * 1.02, a + (b - a) * 0.35, z), (x + w, a, z)]; o.loft([prof(*s) for s in st], 'white')
    for s in (-1, 1): # overlays: heel, side stripe, toe guard
        o.loft([[(s * (0.0385 + k), 0.034, -0.098), (s * (0.0385 + k), 0.034, -0.052), (s * (0.036 + k), 0.066, -0.062), (s * (0.0325 + k), 0.078, -0.098)] for k in (0, 0.0035)], 'grey'); o.loft([[(s * (0.041 + k), 0.036, -0.03), (s * (0.044 + k), 0.036, 0.0), (s * (0.036 + k), 0.074, 0.03), (s * (0.034 + k), 0.077, 0.012)] for k in (0, 0.0035)], 'grey'); o.loft([[(s * (0.047 + k), 0.036, 0.06), (s * (0.047 + k), 0.036, 0.11), (s * (0.041 + k), 0.052, 0.11), (s * (0.042 + k), 0.058, 0.06)] for k in (0, 0.003)], 'white')
    for i in range(5): z = 0.012 + i * 0.0135; y = np.interp(z, [0, 0.03, 0.06, 0.095], [0.098, 0.093, 0.077, 0.063]); o.block((0, y, z), (0.0205, 0.0017, 0.0033), 'sole', 0.0008, 0.25 + i * 0.06)
    o.block((0, 0.098, -0.012), (0.017, 0.012, 0.006), 'white', 0.003, -0.4); return o

# ---------- arms and hands ----------
def finger(o, P, r0, r1, hint, nail_=None): # joints a little wider than what lies between them
    P = np.asarray(P, F); pts, R, red = [], [], []; k = len(P)
    for i in range(k - 1):
        a, b = P[i], P[i + 1]; ra = r0 + (r1 - r0) * i / (k - 1); rb = r0 + (r1 - r0) * (i + 1) / (k - 1); last = i == k - 2
        for t, w, c in ((0.0, 1.04, 1.0), (0.22, 0.98, 0.35), (0.6, 0.93, 0.1)) + (((0.86, 0.95, 0.5), (1.0, 0.72, 0.7), (1.07, 0.34, 0.7)) if last else ((0.86, 1.0, 0.6),)): pts.append(a + (b - a) * t); R.append((ra + (rb - ra) * min(t, 1)) * w); red.append((c, 0, 0, 0))
    G = tube(pts, np.stack([np.array(R) * 0.98, np.array(R)], 1), hint, 8, 2.4); o.loft(G, 'hand', True, True, red)
    if nail_ is not None: d = unit(P[-1] - P[-2]); n = unit(np.asarray(nail_, F) - d * float(np.dot(nail_, d))); s = np.cross(d, n); e = P[-1] - d * r1 * 0.15; g = [(-0.75, -0.55), (-0.3, -0.75), (0.5, -0.68), (0.95, -0.32), (0.95, 0.32), (0.5, 0.68), (-0.3, 0.75), (-0.75, 0.55)]; o.loft([[e + d * r1 * a * k_ + s * r1 * b * k_ + n * r1 * h * (1 - abs(b) * 0.25) for a, b in g] for h, k_ in ((0.7, 1.0), (0.99, 0.95), (1.04, 0.8))], 'nail')
def slabs(o, st, hint_axis, mat='hand', red=None): # a palm: (centre, half across, half thick) polygons in a row
    P = np.array([s[0] for s in st], F); o.loft(tube(P, [(s[1], s[2]) for s in st], hint_axis, 12, 2.7), mat, True, True, red); return o
def bracelet(o, c, d, up, a, b):
    d = unit(d); u = unit(np.asarray(up, F) - d * float(np.dot(up, d))); v = np.cross(d, u); n = 30; Q = np.array([np.asarray(c, F) + u * a * np.cos(t) + v * b * np.sin(t) + d * 0.004 * np.cos(t) for t in np.arange(n) * 2 * np.pi / n], F)
    for i in range(n): link(o, Q[i], Q[(i + 1) % n] - Q[i - 1], Q[i] - np.asarray(c, F), i % 2, 0.0034)
def right_hand(): # wrapped around a grip that stands at the middle, one finger on the trigger
    o = Poly(); slabs(o, [((0.034, -0.002, -0.006), 0.036, 0.0085), ((0.031, -0.002, 0.008), 0.041, 0.0135), ((0.025, -0.002, 0.026), 0.0425, 0.017), ((0.019, -0.002, 0.045), 0.039, 0.0185), ((0.0155, -0.0085, 0.057), 0.0325, 0.019), ((0.0145, -0.019, 0.068), 0.0262, 0.019), ((0.014, -0.027, 0.077), 0.024, 0.0175)], (0, 1, 0))
    for i in range(3): y = 0.018 - i * 0.0222; k = 1 - i * 0.06; finger(o, [(0.034, y, 0.014), (0.0365 * k, y, -0.028), (0.006, y - 0.001, -0.0455), (-0.026, y - 0.002, -0.027)], 0.0108, 0.0086, (0, 1, 0), (-0.6, 0, -1))
    finger(o, [(0.033, 0.040, 0.012), (0.035, 0.051, -0.03), (0.013, 0.0525, -0.058)], 0.0108, 0.0082, (0, 1, 0), (0.7, 0, -0.7)); finger(o, [(0.014, 0.016, 0.056), (-0.014, 0.042, 0.037), (-0.031, 0.043, -0.006)], 0.0148, 0.0098, (0, 1, 0), (-0.8, 0.5, 0)); return o
def left_hand(w): # cupped under something that is w to each side
    o = Poly(); slabs(o, [((0.004, -0.013, -0.046), w * 0.8, 0.009), ((0.004, -0.0145, -0.03), w * 0.95, 0.0125), ((0.0, -0.015, 0.0), w * 0.98, 0.0145), ((-0.004, -0.0165, 0.03), w * 0.92, 0.0165), ((-0.0105, -0.0215, 0.052), 0.029, 0.0185), ((-0.013, -0.0255, 0.068), 0.0262, 0.019), ((-0.016, -0.03, 0.08), 0.024, 0.0175)], (1, 0, 0))
    for i in range(4): z = -0.036 + i * 0.0222; k = 0.9 if i in (0, 3) else 1; finger(o, [(w * 0.45, -0.0165, z), (w + 0.011, 0.004, z), (w + 0.0075, 0.034 * k, z + 0.002)], 0.0111, 0.0086, (0, 0, 1), (1, 0.1, 0))
    finger(o, [(-w * 0.55, -0.014, 0.034), (-w - 0.011, 0.008, 0.009), (-w - 0.0075, 0.036, -0.02)], 0.0145, 0.0098, (0, 0, 1), (-1, 0.1, 0)); return o
def knife_hand():
    o = Poly(); slabs(o, [((0.012, 0.0215, -0.022), 0.02, 0.0105), ((0.013, 0.0215, 0.0), 0.0255, 0.013), ((0.0135, 0.021, 0.03), 0.027, 0.0145), ((0.0125, 0.007, 0.054), 0.0265, 0.018), ((0.012, -0.0045, 0.068), 0.0262, 0.019), ((0.012, -0.008, 0.08), 0.024, 0.0175)], (1, 0, 0))
    for i in range(4): Z = -0.02 + i * 0.0222; finger(o, [(0.022, 0.017, Z), (0.0305, -0.011, Z), (-0.004, -0.0265, Z), (-0.0265, -0.006, Z)], 0.0109, 0.0088, (0, 0, 1), (-1, -0.2, 0))
    finger(o, [(0.004, 0.022, 0.045), (-0.02, 0.018, 0.012), (-0.017, 0.013, -0.022)], 0.0142, 0.0096, (0, 0, 1), (-1, 0.4, 0)); return o
def rest_hand(): # hanging down and half closed. The wrist is at 0
    o = Poly(); slabs(o, [((0, 0.012, 0), 0.0225, 0.0165), ((0, -0.012, 0.001), 0.027, 0.0155), ((0.001, -0.045, 0.004), 0.037, 0.0145), ((0.002, -0.078, 0.007), 0.0385, 0.0125), ((0.002, -0.09, 0.008), 0.0345, 0.009)], (0, 0, 1))
    for i in range(4): z = 0.0335 - i * 0.0205; l = (0.92, 1.03, 0.98, 0.78)[i]; finger(o, [(0.001, -0.078, z + 0.004), (0.001, -0.116 * (0.96 + l * 0.05), z + 0.006), (-0.009, -0.116 - 0.026 * l, z + 0.007), (-0.0235, -0.116 - 0.043 * l, z + 0.007)], 0.0102, 0.0078, (0, 0, 1), (1, -0.4, 0))
    finger(o, [(-0.004, -0.03, 0.03), (-0.013, -0.066, 0.05), (-0.017, -0.1, 0.05)], 0.0138, 0.0092, (1, 0, 0), (0.2, 0, 1)); return o
def limb(o, P, R, up, step=3): # one skin over a bent row of points: shoulder, elbow, wrist
    P, R = np.asarray(P, F), np.asarray(R, F); t = np.linspace(0, len(P) - 1, (len(P) - 1) * step + 1); i = np.arange(len(P)); Q = np.stack([np.interp(t, i, P[:, k]) for k in range(3)], 1); W = np.stack([np.interp(t, i, R[:, k]) for k in range(2)], 1); Q[1:-1] = (Q[:-2] + Q[1:-1] * 2 + Q[2:]) / 4; o.loft(tube(Q, W, up, 14, 2.15), 'hand', True, True)
def arm(o, a, b, w, up): a, b, w = (np.asarray(q, F) for q in (a, b, w)); limb(o, [a + (b - a) * 0.3, a + (b - a) * 0.65, b + (a - b) * 0.12, b + (w - b) * 0.1, b + (w - b) * 0.28, b + (w - b) * 0.62, b + (w - b) * 0.9, w], [(0.05, 0.048), (0.05, 0.047), (0.044, 0.042), (0.045, 0.042), (0.0465, 0.041), (0.037, 0.031), (0.0285, 0.0205), (0.0275, 0.0195)], up)
def sleeve(o, a, b, up, seed, inn): # the short sleeve of the shirt, open at the end
    a, b, inn = np.asarray(a, F), np.asarray(b, F), np.asarray(inn, F); T_ = np.linspace(-0.2, 0.76, 15); t = [-0.2, -0.08, 0.06, 0.25, 0.5, 0.76]; r = [0.03, 0.054, 0.066, 0.074, 0.08, 0.085]; P = [a + (b - a) * max(k, -0.06) + inn * max(0, 0.32 - k) ** 1.4 * 0.17 for k in T_]; R = crease(tube(P, [(np.interp(k, t, r), np.interp(k, t, r) * 0.94) for k in T_], up, 16, 2.2), seed, 0.008); c = R[-1].mean(0); o.loft(np.concatenate([R, [c + (R[-1] - c) * 0.93, c + (R[-1] - c) * 0.84 - (b - a) * 0.2]]), 'tee', True, True); return o
ARM = [((-0.2, 0.045, -0.014), (-0.245, -0.165, 0.1), (-0.075, -0.115, 0.3)), ((0.2, 0.045, -0.014), (0.205, -0.135, 0.19), (0.02, -0.085, 0.545))]
def arms(): # holding a rifle
    o = Poly(); g = (-0.05, -0.035, 0.42, 0, np.pi, 0); rh = right_hand().moved(0, -0.098, 0.088, -0.28).moved(*g); lh = left_hand(0.034).moved(0, -0.04, -0.2).moved(*g); ends = [fwd(fwd([(0.014, -0.019, 0.066)], 0, -0.098, 0.088, -0.28), *g)[0], fwd(fwd([(-0.013, -0.0255, 0.068)], 0, -0.04, -0.2), *g)[0]]; o.join(rh).join(lh)
    for i, (a, b, c) in enumerate(ARM): a, b = np.array(a, F), np.array(b, F); w = ends[i]; arm(o, a, b, w, (0, 1, 0.2)); sleeve(o, a, b, (0, 1, 0.2), 61 + i, (1 - 2 * i, 0.15, 0)); d = w - b; bracelet(o, b + d * 0.9, d, (0, 1, 0), 0.033, 0.026)
    return o
def side_arm():
    o = Poly(); a, b, c = np.array((0.004, -0.012, -0.014), F), np.array((0.034, -0.27, -0.022), F), np.array((0.026, -0.5, 0.035), F); arm(o, a, b, c, (0, 0, 1)); sleeve(o, a, b, (0, 0, 1), 71, (-1, 0.15, 0)); bracelet(o, b + (c - b) * 0.92, c - b, (0, 0, 1), 0.033, 0.026); o.join(rest_hand().moved(0.026, -0.505, 0.036, -0.12)); return o
def first_arm(): # what the player sees: from the wrist back along +z
    o = Poly(); limb(o, [(0, 0, 0.0), (0, 0, 0.03), (0, 0, 0.1), (0, 0, 0.185), (0, 0, 0.24), (0, 0, 0.29), (0, 0, 0.45)], [(0.0275, 0.0195), (0.0285, 0.0205), (0.036, 0.03), (0.0465, 0.041), (0.046, 0.042), (0.044, 0.042), (0.05, 0.05)], (1, 0, 0)); bracelet(o, (0, 0, 0.032), (0, 0, 1), (1, 0, 0), 0.0335, 0.0262); return o

def runner(out=None):
    g = Group('runner', 2048); hip = 0.92
    def put(name, o, x, y, z, w, angle=0.75): ORIGIN[name] = np.array([x, y, z], F); g.mesh(name, o.moved(-x, -y, -z), w, angle)
    HEADN[:] = [1]; ORIGIN['head'] = 0; ORIGIN['side'] = np.array([0.2, 1.46, 0], F); ORIGIN['arms'] = np.array([0, 1.34, 0], F); g.mesh('head', headless(head()), 2.6, 0.5); put('torso', torso(), 0, hip, 0, 0.9); g.mesh('arms', arms(), 0.9); g.mesh('side', side_arm(), 0.9); put('thigh', thigh(), 0.105, hip, 0, 0.75); put('shin', shin(), 0.105, 0.49, 0, 0.75); g.mesh('shoe', shoe().moved(0.02, -0.09, -0.005, 0, 0.14), 1.0); return g
HEADN = []
def headless(o): return o.moved(-HEADPIVOT[0], -HEADPIVOT[1], -HEADPIVOT[2])
_skin = skin
def skin_at(fn): return lambda h: fn(moved_hit(h))
def moved_hit(h): q = Hit(); q.__dict__.update(h.__dict__); q.p = h.p + np.array(HEADPIVOT, F); return q
MNAMES[MATS['skin']] = skin_at(skin); MNAMES[MATS['eye']] = skin_at(eye)
