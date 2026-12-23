# A small sculpting kit that runs inside Blender. Shapes are distance fields: they can be blended, carved and engraved.
# Each piece becomes a light mesh, and everything finer than the mesh is baked into three textures: colour, normals, surface.
import bpy, json, struct, os, sys, time
import numpy as np, openvdb
from concurrent.futures import ThreadPoolExecutor
POOL = ThreadPoolExecutor(max(1, int(os.environ.get('THREADS') or min(8, (os.cpu_count() or 4) - 2))))
F = np.float32
R2 = F(0.70710678)

def ln(*a): return np.sqrt(sum(x * x for x in a))
def facet(*a): # like ln, but circles come out as octagons and balls with 26 flat sides, because nothing in the game may be round
    a = [np.abs(x) for x in a]
    if len(a) == 2: return np.maximum(np.maximum(a[0], a[1]), (a[0] + a[1]) * R2) * F(1.04)
    x, y, z = a; return np.maximum(np.maximum(np.maximum(np.maximum(x, y), z), np.maximum(np.maximum(x + y, y + z), x + z) * R2), (x + y + z) * F(0.57735)) * F(1.05)
def cl(x, a=0.0, b=1.0): return np.clip(x, a, b)
def sm(a, b, x): t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def rotm(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return (np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])).astype(F) # same order as three.js: XYZ
def at(p, x=0, y=0, z=0, rx=0, ry=0, rz=0): # the point as seen from a shape that was moved and turned
    q = p - np.array([x, y, z], F); return q @ rotm(rx, ry, rz) if rx or ry or rz else q
def flip(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q # both sides at once
def ring_of(p, n, axis=1, turn=0.0): # folds a circle of n copies onto one, which sits on +x (axis y or z) or +y (axis x)
    a, b = [(1, 2), (0, 2), (0, 1)][axis]; ang = np.arctan2(p[:, b], p[:, a]) - turn; st = 2 * np.pi / n; k = np.round(ang / st); ang = ang - k * st; r = ln(p[:, a], p[:, b]); q = p.copy(); q[:, a] = r * np.cos(ang); q[:, b] = r * np.sin(ang); return q

# ---------- shapes ----------
def sph(p, r, x=0, y=0, z=0): return facet(p[:, 0] - F(x), p[:, 1] - F(y), p[:, 2] - F(z)) - F(r)
def ell(p, rx, ry, rz, x=0, y=0, z=0):
    a, b, c = (p[:, 0] - F(x)) / F(rx), (p[:, 1] - F(y)) / F(ry), (p[:, 2] - F(z)) / F(rz); k = facet(a, b, c); return k * (k - 1) / np.maximum(ln(a / F(rx), b / F(ry), c / F(rz)), F(1e-6))
def cap(p, a, b, ra, rb=None): # a rod whose ends can differ
    a = np.array(a, F); b = np.array(b, F); rb = ra if rb is None else rb; ba = b - a; pa = p - a; h = cl((pa @ ba) / (ba @ ba)); q = pa - h[:, None] * ba; return facet(q[:, 0], q[:, 1], q[:, 2]) - (F(ra) + F(rb - ra) * h)
def rope(p, pts, ra, rb=None): # a bent rod through several points
    rb = ra if rb is None else rb; n = len(pts) - 1; d = None
    for i in range(n): e = cap(p, pts[i], pts[i + 1], mix(ra, rb, i / n), mix(ra, rb, (i + 1) / n)); d = e if d is None else np.minimum(d, e)
    return d
def ropes(p, many, reach=0.045): # lots of bent rods: [(points, start radius, end radius)]. Only the ones close to these points are measured; further away than reach is all the same
    lo, hi = p.min(0), p.max(0); d = np.full(len(p), reach, F); far = []
    for pts, ra, rb in many: q = np.array(pts, F); r = max(ra, rb); a, b = q.min(0) - r, q.max(0) + r; far.append(float(np.linalg.norm(np.maximum(np.maximum(a - hi, lo - b), 0))))
    for i in np.argsort(far):
        if far[i] < d.max(): d = np.minimum(d, rope(p, *many[i]))
    return d
def curve(pts, n=16): # a smooth line through the points
    P = np.array([pts[0], *pts, pts[-1]], float); out = []; m = len(pts) - 1
    for i in range(n + 1): t = i / n * m; k = min(int(t), m - 1); f = t - k; a, b, c, d = P[k], P[k + 1], P[k + 2], P[k + 3]; out.append(0.5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return [tuple(v) for v in out]
def box(p, w, h, d, ch=0.0, r=0.0): # half sizes; ch cuts the edges off, r cuts them off too, more softly
    q = np.abs(p) - np.array([w, h, d], F)
    ch = max(ch, r * 0.75)
    e = q.max(1)
    if ch: x, y, z = q.T; e = np.maximum(e, (np.maximum(np.maximum(x + y, y + z), x + z) + F(ch)) * R2)
    return e
def join(a, b, ch=0.0): e = np.maximum(a, b); return np.maximum(e, (a + b + F(ch)) * R2) if ch else e # where both are, with the edge cut off
def cyl(p, r, h, axis=1, ch=0.0, r2=None): # half height; r2 is the radius at the far end
    a, b = [(1, 2), (0, 2), (0, 1)][axis]; w = p[:, axis]; rr = F(r) if r2 is None else F(r) + F(r2 - r) * cl((w + F(h)) / F(2 * h)); s = 1.0 if r2 is None else F(1 / np.hypot(1, (r2 - r) / (2 * h))); return join((facet(p[:, a], p[:, b]) - rr) * s, np.abs(w) - F(h), ch)
def tube(p, r, t, h, axis=2, ch=0.0): a, b = [(1, 2), (0, 2), (0, 1)][axis]; return join(np.abs(facet(p[:, a], p[:, b]) - F(r)) - F(t), np.abs(p[:, axis]) - F(h), ch)
def tor(p, R, r, axis=1): a, b = [(1, 2), (0, 2), (0, 1)][axis]; return facet(facet(p[:, a], p[:, b]) - F(R), p[:, axis]) - F(r)
def ngon(p, n, r, h, axis=1, ch=0.0, turn=0.0): a, b = [(1, 2), (0, 2), (0, 1)][axis]; q = ring_of(p, n, axis, turn); return join(q[:, a] - F(r), np.abs(q[:, axis]) - F(h), ch)
def poly(u, v, pts): # distance to a flat outline
    P = np.array(pts, F); d = np.full(len(u), 1e9, F); s = np.ones(len(u), bool); n = len(P)
    for i in range(n):
        a, b = P[i], P[i - 1]; ex, ey = b - a; wx, wy = u - a[0], v - a[1]; t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1 = v >= a[1]; c2 = v < b[1]; c3 = ex * wy > ey * wx; s ^= (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
    return np.where(s, 1, -1).astype(F) * np.sqrt(d)
def slab(p, pts, h, plane='zy', ch=0.0): # an outline with thickness. zy: seen from the side
    ax = {'x': 0, 'y': 1, 'z': 2}; u, v = ax[plane[0]], ax[plane[1]]; w = 3 - u - v; return join(poly(p[:, u], p[:, v], pts), np.abs(p[:, w]) - F(h), ch)
def turned(p, pts, axis=1): a, b = [(1, 2), (0, 2), (0, 1)][axis]; return poly(ln(p[:, a], p[:, b]), p[:, axis], pts) # an outline spun around an axis: [radius, height]
def cut_by(p, planes): # a block with flat sides: (direction, distance)
    d = None
    for n, o in planes: n = np.array(n, F); n /= np.linalg.norm(n); e = p @ n - F(o); d = e if d is None else np.maximum(d, e)
    return d

# ---------- noise ----------
def _h(x, y, z, s): n = (x.astype(np.uint32) * np.uint32(374761393) + y.astype(np.uint32) * np.uint32(668265263) + z.astype(np.uint32) * np.uint32(2147483647) + np.uint32(s * 1274126177 & 0xffffffff)); n = (n ^ (n >> np.uint32(13))) * np.uint32(1274126177); n ^= n >> np.uint32(16); return (n & np.uint32(0xffff)).astype(F) / F(65535)
def noise(p, f, seed=0):
    q = p * np.asarray(f, F) + F(1000); i = np.floor(q); t = q - i; t = t * t * (3 - 2 * t); i = i.astype(np.int64); X, Y, Z = i.T; out = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): out = out + _h(X + a, Y + b, Z + c, seed) * (t[:, 0] if a else 1 - t[:, 0]) * (t[:, 1] if b else 1 - t[:, 1]) * (t[:, 2] if c else 1 - t[:, 2])
    return out
def fbm(p, f, o=4, seed=0): # layers of noise, each finer and fainter
    f = np.asarray(f, F); s = 0; a = 0.5; t = 0
    for i in range(o): s = s + noise(p, f, seed + i) * F(a); t += a; a *= 0.5; f = f * F(2.03)
    return s / F(t)

# ---------- the clay ----------
class Clay:
    def __init__(s, p, fine=False): s.p = p; s.fine = fine; s.d = np.full(len(p), 10, F); s.m = np.zeros(len(p), np.uint8)
    def add(s, d, m, k=0.0):
        d = d.astype(F); near = d < s.d
        if k: h = cl(0.5 + 0.5 * (s.d - d) / F(k)); s.d = mix(s.d, d, h) - F(k) * h * (1 - h)
        else: s.d = np.minimum(s.d, d)
        s.m = np.where(near, np.uint8(M[m]), s.m); return s
    def cut(s, d, m=None, k=0.0):
        e = -d.astype(F)
        if m: s.m = np.where(e > s.d, np.uint8(M[m]), s.m)
        if k: h = cl(0.5 - 0.5 * (s.d - e) / F(k)); s.d = mix(s.d, e, h) + F(k) * h * (1 - h)
        else: s.d = np.maximum(s.d, e)
        return s
    def line(s, d, w=0.002, deep=0.003, m=None): # engrave where another shape's skin passes through
        e = np.minimum(s.d + F(deep), F(w) - np.abs(d));
        if m: s.m = np.where(e > s.d, np.uint8(M[m]), s.m)
        s.d = np.maximum(s.d, e); return s
    def dent(s, d, deep, m=None, ch=0.0): # lower the surface inside a region, edges stay crisp
        e = np.minimum(s.d + F(deep), -d - F(ch));
        if m: s.m = np.where(e > s.d, np.uint8(M[m]), s.m)
        s.d = np.maximum(s.d, e); return s
    def over(s, region, thick, m, ch=0.0, k=0.0, base=None): # a plate, strap or cloth that follows the surface below
        return s.add(join((s.d if base is None else base) - F(thick), region, ch or thick * 0.5), m, k)
    def paint(s, region, m): s.m = np.where((region < 0), np.uint8(M[m]), s.m); return s
    def push(s, amount): s.d = s.d - amount.astype(F); return s

# ---------- surfaces: colour (0-1, as seen), roughness, metal ----------
M = {}; LOOKS = []
def look(name, fn): M[name] = len(LOOKS); LOOKS.append(fn)
class Spot: # what a surface knows about each point: place, direction, how hidden (ao), how sharp (edge), how deep (cave)
    pass
def rgb(h): return np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], F)
def tint(c, k): return np.asarray(c, F)[None, :] * k[:, None] if np.ndim(c) == 1 else c * k[:, None]
def blend(a, b, t): return a + (np.asarray(b, F) - a) * t[:, None]
def metal(color, bare=0x9aa2a8, rough=0.42, met=0.85, wear=1.0, dirt=1.0, scale=1.0, rust=0.0, paint=False):
    c0, c1 = rgb(color), rgb(bare)
    def f(q):
        n = fbm(q.p, 9 * scale, 5, 11); g = fbm(q.p, 60 * scale, 3, 23); s = noise(q.p, np.array([260, 26, 90], F) * scale, 31); sc = sm(0.93, 0.985, s) * sm(0.4, 0.65, n)
        e = cl(sm(0.12, 0.5, q.edge * wear + (n - 0.5) * 0.55 * wear) + sc * 0.4 * wear); grime = cl((1 - q.ao) * 1.2 + sm(0.5, 0.78, n) * 0.35) * dirt
        c = tint(c0, 0.8 + n * 0.3 + g * 0.12); c = blend(c, c1, e); c = blend(c, rgb(0x15120f), cl(grime * 0.62)); r = rough + (g - 0.5) * 0.18 + grime * 0.3 - e * 0.12; mt = np.full(len(n), met, F)
        if paint: mt = mix(F(met), F(0.9), e)
        if rust: k = sm(0.52, 0.7, fbm(q.p, 14 * scale, 5, 47) * 0.8 + (1 - q.ao) * 0.35) * rust; c = blend(c, blend(np.broadcast_to(rgb(0x6b3216), c.shape), rgb(0x2e1509), g), k); r = mix(r, 0.92, k); mt = mt * (1 - k * 0.85)
        return c, r, mt * (1 - cl(grime * 0.35))
    return f
def matte(color, dark=None, rough=0.8, scale=1.0, amount=0.25, edge=0.1, met=0.0, fine=120):
    c0 = rgb(color); c1 = rgb(dark) if dark is not None else c0 * 0.35
    def f(q): n = fbm(q.p, 11 * scale, 5, 61); g = noise(q.p, fine * scale, 67); c = tint(c0, 1 - amount / 2 + n * amount + (g - 0.5) * amount * 0.5 + q.edge * edge); return blend(c, c1, cl((1 - q.ao) * 1.0)), np.full(len(n), rough, F) + (n - 0.5) * 0.2, np.full(len(n), met, F)
    return f

# ---------- from clay to a light mesh ----------
def solid(fn, lo, hi, vox):
    lo = np.array(lo, F) - 4 * vox; n = np.ceil((np.array(hi, F) + 4 * vox - lo) / (vox * 4)).astype(int); B = 4
    ax = [lo[i] + (np.arange(n[i]) + 0.375) * vox * B + 0 for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(F); c = ev(fn, G)
    act = np.abs(c) < vox * B * 1.9; full = np.repeat(np.repeat(np.repeat(c.reshape(n), B, 0), B, 1), B, 2); I = np.argwhere(act.reshape(n)); o = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3); J = (I[:, None, :] * B + o[None]).reshape(-1, 3); v = ev(fn, lo + J.astype(F) * F(vox)); full[J[:, 0], J[:, 1], J[:, 2]] = v
    full = np.clip(full, -vox * 6, vox * 6); full[[0, -1]] = vox * 6; full[:, [0, -1]] = vox * 6; full[:, :, [0, -1]] = vox * 6; g = openvdb.FloatGrid(vox * 6); g.copyFromArray(full.astype(np.float64)); P, Q = g.convertToQuads(0.0); return P.astype(F) * F(vox) + lo, Q
def ev(fn, P, fine=False, parts=False):
    out = np.empty(len(P), F); ms = np.empty(len(P), np.uint8)
    if not len(P): return (out, ms) if parts else out
    K = int(np.clip(np.sqrt(len(P) / 6000), 10, 24)); q = np.floor((P - P.min(0)) / max(float((P.max(0) - P.min(0)).max()), 1e-6) * (K - 0.01)).astype(np.int64); order = np.argsort(q[:, 0] * K * K + q[:, 1] * K + q[:, 2], kind='stable'); n = 16384 if len(P) < 400000 else 8192 # neighbours are measured together
    def one(i): w = order[i:i + n]; c = Clay(P[w].astype(F), fine); fn(c); out[w] = c.d; ms[w] = c.m
    list(POOL.map(one, range(0, len(P), n)))
    return (out, ms) if parts else out
TET = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F) / np.sqrt(3).astype(F)
def grad(fn, P, e, fine=False): g = sum(ev(fn, P + TET[i] * F(e), fine)[:, None] * TET[i] for i in range(4)); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def clean(): bpy.ops.wm.read_factory_settings(use_empty=True)
def body(name, P, Q, tris, weight):
    me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], Q.tolist()); me.update(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); now = len(Q) * 2
    if tris < now: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tris / now; m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); new = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = new; ob['w'] = weight; return ob

class Group: # models that share one set of textures
    def __init__(s, name, size=1024): s.name = name; s.size = size // int(os.environ.get('DRAFT') or 1); s.pieces = []; clean()
    def piece(s, name, fn, lo, hi, tris, vox, weight=1.0, glow=None):
        t = time.time(); P, Q = solid(fn, lo, hi, vox); ob = body(name, P, Q, tris, weight); me = ob.data; V = np.empty(len(me.vertices) * 3, F); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
        for _ in range(2): V -= grad(fn, V, vox * 0.5) * cl(ev(fn, V), -vox, vox)[:, None] * F(0.9)
        me.vertices.foreach_set('co', V.ravel()); me.update(); s.pieces.append(dict(name=name, fn=fn, ob=ob, vox=vox, glow=glow)); print(f'  {name}: {len(Q) * 2} -> {len(me.polygons)} faces, {time.time() - t:.1f}s', flush=True)
    def unwrap(s):
        skin = [q for q in s.pieces if not q['glow']]
        for q in skin:
            ob = q['ob']; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0, area_weight=0.6, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
            me = ob.data; n = len(me.loops); uv = np.empty(n * 2, F); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); V = np.empty(len(me.vertices) * 3, F); me.vertices.foreach_get('co', V); T = V.reshape(-1, 3)[vi].reshape(-1, 3, 3); U = uv.reshape(-1, 3, 2); a3 = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1).sum(); e, f = U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]; a2 = np.abs(e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]).sum(); uv *= np.sqrt(a3 / max(a2, 1e-12)) * ob['w']; me.uv_layers.active.data.foreach_set('uv', uv.ravel())
        bpy.ops.object.select_all(action='DESELECT')
        for q in skin: q['ob'].select_set(True)
        if skin: bpy.context.view_layer.objects.active = skin[0]['ob']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=2.6 / s.size); bpy.ops.object.mode_set(mode='OBJECT')
    def bake(s, out):
        t = time.time(); s.unwrap(); N = s.size; C = np.zeros((N * N, 3), F); C[:] = 0.3; O = np.zeros((N * N, 3), F); O[:] = 0.5; S = np.ones((N * N, 3), F); done = np.zeros(N * N, bool); head = {}; blob = []; at_ = 0
        for q in s.pieces:
            me = q['ob'].data; fn = q.get('fn'); n = len(me.loops); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); V = np.empty(len(me.vertices) * 3, F); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); uv = np.zeros((n, 2), F)
            if not q['glow']: u = np.empty(n * 2, F); me.uv_layers.active.data.foreach_get('uv', u); uv = u.reshape(-1, 2)
            NV = grad(fn, V, q['vox']) if fn else None; key = np.concatenate([vi[:, None].astype(np.int64), np.round(uv * 65535).astype(np.int64)] + ([] if fn else [np.round(q['N'].reshape(-1, 3) * 60).astype(np.int64)]), 1); K, first, idx = np.unique(key, axis=0, return_index=True, return_inverse=True); idx = idx.reshape(-1); v = V[K[:, 0]]; nv = NV[K[:, 0]] if fn else q['N'].reshape(-1, 3)[first]; lo, hi = v.min(0), v.max(0); sc = (hi - lo).max()
            A = np.zeros(len(v), dtype=[('p', '<u2', 4), ('n', 'i1', 4), ('uv', '<u2', 2)]); A['p'][:, :3] = np.round((v - lo) / sc * 65535); A['n'][:, :3] = np.round(nv * 127); A['uv'] = np.round(cl(uv[first]) * 65535); I = idx.astype('<u2' if len(v) < 65536 else '<u4'); b = A.tobytes() + I.tobytes(); b += bytes(-len(b) % 4); head[q['name']] = dict(at=at_, v=len(v), i=len(I), lo=[round(float(x), 5) for x in lo], s=round(float(sc), 6), **({'glow': q['glow']} if q['glow'] else {})); blob.append(b); at_ += len(b)
            if q['glow']: continue
            X = V[vi].reshape(-1, 3, 3); X = X if fn else np.concatenate([X, q['N'], q['A'], q['ao'][..., None], np.repeat(q['mat'][:, None, None], 3, 1)], 2).astype(F); U = uv.reshape(-1, 3, 2) * N - 0.5; px = []; ps = []
            for j in range(len(U)): # which spot of the surface each dot of the texture shows
                a, b_, c = U[j]; den = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
                if abs(den) < 1e-9: continue
                x0, y0 = np.floor(U[j].min(0) - 1.5).astype(int); x1, y1 = np.ceil(U[j].max(0) + 1.5).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, N - 1), min(y1, N - 1); gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); gx, gy = gx.ravel(), gy.ravel()
                l0 = ((b_[1] - c[1]) * (gx - c[0]) + (c[0] - b_[0]) * (gy - c[1])) / den; l1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; l2 = 1 - l0 - l1; big = max(np.abs(b_ - a).max(), np.abs(c - a).max(), np.abs(c - b_).max()); tol = -min(1.8 / max(abs(den) / big, 1e-3), 4); ok = np.minimum(np.minimum(l0, l1), l2) >= tol; inside = np.minimum(np.minimum(l0, l1), l2) >= -1e-4
                if ok.any(): w = np.stack([l0, l1, l2], 1)[ok]; px.append(np.stack([gy[ok] * N + gx[ok], inside[ok]], 1)); ps.append(w @ X[j])
            if not px: raise SystemExit(f"{q['name']} has no texture: {np.isnan(V).sum()} broken corners, uv {np.nanmin(uv)} to {np.nanmax(uv)}")
            px = np.concatenate(px); ps = np.concatenate(ps).astype(F); order = np.argsort(px[:, 1], kind='stable'); px, ps = px[order], ps[order]; _, last = np.unique(px[::-1, 0], return_index=True); keep = len(px) - 1 - last; px, ps = px[keep], ps[keep]; ok = ~done[px[:, 0]] | (px[:, 1] == 1); px, ps = px[ok], ps[ok]; done[px[:, 0]] |= px[:, 1] == 1
            c, o, r = s.shade(q, ps) if fn else __import__('poly').paint(q, ps); C[px[:, 0]] = c; O[px[:, 0]] = o; S[px[:, 0]] = r
        for _ in range(7): # let the colours run a little past the edges, so no seams show
            A = done.reshape(N, N); w = np.zeros((N, N), F); acc = [np.zeros((N, N, 3), F) for _ in range(3)]
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                B_ = np.roll(A, (dy, dx), (0, 1)); w += B_
                for j, D in enumerate((C, O, S)): acc[j] += np.roll(D.reshape(N, N, 3), (dy, dx), (0, 1)) * B_[..., None]
            new = (~A) & (w > 0); idx = new.ravel()
            for j, D in enumerate((C, O, S)): D[idx] = (acc[j][new] / w[new][:, None])
            done |= idx
        for nm, D, srgb in (('c', C, True), ('n', O, False), ('s', S, False)): save(os.path.join(out, f'{s.name}-{nm}.webp'), D if nm != 's' else D.reshape(N // 2, 2, N // 2, 2, 3).mean((1, 3)).reshape(-1, 3), N if nm != 's' else N // 2, {'c': 82, 'n': 84, 's': 80}[nm]) # roughness and shade need less detail
        h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(out, f'{s.name}.bin'), 'wb').write(struct.pack('<I', len(h)) + h + b''.join(blob)); print(f'{s.name}: baked in {time.time() - t:.0f}s, {sum(len(q['ob'].data.polygons) for q in s.pieces)} faces', flush=True)
    def shade(s, q, P):
        fn, v = q['fn'], q['vox']; d = ev(fn, P, True); P = P - grad(fn, P, v * 0.6, True) * cl(d, -v * 2, v * 2)[:, None]; n = grad(fn, P, v * 0.45, True); d, m = ev(fn, P, True, True); size = v * 100
        a = np.zeros(len(P), F); W = 0
        for k, w in ((0.03, 1.0), (0.08, 0.8), (0.2, 0.55)): h = F(k * size); a += cl(ev(fn, P + n * h) / h) * F(w); W += w
        t = np.cross(n, np.where(np.abs(n[:, 1:2]) < 0.9, np.array([[0, 1, 0]], F), np.array([[1, 0, 0]], F))); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-6); b = np.cross(n, t); h = F(0.1 * size)
        for i in range(5): g = i * 2 * np.pi / 5; u = n * F(0.62) + (t * F(np.cos(g)) + b * F(np.sin(g))) * F(0.78); a += cl(ev(fn, P + u * h) / (h * F(0.62))) * F(0.5); W += 0.5
        z = Spot(); z.p, z.n, z.ao = P, n, cl(a / F(W)) ** F(1.2); e = v * 1.5; c = sum(ev(fn, P + TET[i] * F(e)) for i in range(4)) / F(4 * e); z.edge = cl(c * F(3.2)); z.cave = cl(-c * F(3.2)); C = np.zeros((len(P), 3), F); S = np.ones((len(P), 3), F)
        for k in np.unique(m):
            if k == M.get('skin'): z.ao[m == k] = 0.68 + 0.32 * z.ao[m == k] # hair next to the skin measures too close, which would leave a dark patch
            i = m == k; y = Spot(); y.__dict__.update({w: x[i] for w, x in z.__dict__.items()}); c, r, mt = LOOKS[k](y); C[i] = c; S[i, 1] = r; S[i, 2] = mt
        S[:, 0] = z.ao; C *= (0.45 + 0.55 * z.ao)[:, None]; return cl(C), n * F(0.5) + F(0.5), cl(S)
def save(path, D, N, q):
    im = bpy.data.images.new('t', N, N, alpha=False); im.colorspace_settings.name = 'Non-Color'; A = np.ones((N * N, 4), F); A[:, :3] = D; im.pixels.foreach_set(A.ravel()); sc = bpy.context.scene; f = sc.render.image_settings; f.file_format = 'WEBP'; f.color_mode = 'RGB'; f.quality = q; sc.view_settings.view_transform = 'Raw' if 'Raw' in [x.name for x in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Standard'; im.filepath_raw = path; im.file_format = 'WEBP'; im.save(filepath=path, quality=q); bpy.data.images.remove(im)
