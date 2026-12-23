# Models made of polygons that are placed by hand or measured from pictures: no spheres, capsules or rounded boxes.
from sculpt import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
MATS = {}; MNAMES = []
def surf(name, fn): MATS[name] = len(MNAMES); MNAMES.append(fn)
def fwd(P, x=0, y=0, z=0, rx=0, ry=0, rz=0): return np.asarray(P, F) @ rotm(rx, ry, rz).T + np.array([x, y, z], F) # moves and turns points, the opposite of at()
def unit(v): v = np.asarray(v, F); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Poly:
    def __init__(s): s.V = []; s.T = []; s.M = []; s.A = []; s.n = 0
    def add(s, V, T, mat, A=None, turn=True):
        V = np.asarray(V, F).reshape(-1, 3); T = np.asarray(T, np.int64).reshape(-1, 3); A = np.zeros((len(V), 4), F) if A is None else np.asarray(A, F)
        if turn: # faces must look outwards
            C = V.mean(0); a, b, c = (V[T[:, i]] - C for i in range(3))
            if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() < 0: T = T[:, ::-1]
        s.V.append(V); s.T.append(T + s.n); s.M.append(np.full(len(T), MATS[mat])); s.A.append(A); s.n += len(V); return s
    def loft(s, rings, mat, cap0=True, cap1=True, A=None): # skin over a row of polygons that all have the same number of corners
        R = np.asarray(rings, F); k, n = R.shape[:2]; V = R.reshape(-1, 3); i = np.arange(n); j = (i + 1) % n; T = []
        for r in range(k - 1): a, b, c, d = r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i; T += [np.stack([a, b, c], 1), np.stack([a, c, d], 1)] if r % 2 else [np.stack([a, b, d], 1), np.stack([b, c, d], 1)]
        A = np.zeros((k * n, 4), F) if A is None else np.repeat(np.asarray(A, F)[:, None], n, 1).reshape(-1, 4); extra = []; Ax = []
        for on, r in ((cap0, 0), (cap1, k - 1)):
            if on: c = k * n + len(extra); extra.append(R[r].mean(0)); Ax.append(A[r * n]); T.append(np.stack([np.full(n, c), r * n + (j if r == 0 else i), r * n + (i if r == 0 else j)], 1))
        if extra: V = np.concatenate([V, extra]); A = np.concatenate([A, Ax])
        return s.add(V, np.concatenate(T), mat, A)
    def block(s, c, h, mat, bev=0.0, rx=0, ry=0, rz=0): # a box with cut corners
        x, y, z = h; b = min(bev, min(h) * 0.9); o = [(-x + b, -y), (x - b, -y), (x, -y + b), (x, y - b), (x - b, y), (-x + b, y), (-x, y - b), (-x, -y + b)] if b else [(-x, -y), (x, -y), (x, y), (-x, y)]; rings = [[(u * k, v * k, w) for u, v in o] for w, k in (((-z, 1 - b / min(x, y)), (-z + b, 1), (z - b, 1), (z, 1 - b / min(x, y))) if b else ((-z, 1), (z, 1)))]
        return s.loft([fwd(r, *c, rx, ry, rz) for r in rings], mat)
    def moved(s, *a, flip=False):
        o = Poly(); o.n = s.n; o.V = [fwd(v * (np.array([-1, 1, 1], F) if flip else 1), *a) for v in s.V]; o.T = [t[:, ::-1] if flip else t for t in s.T]; o.M = list(s.M); o.A = list(s.A); return o
    def join(s, o): s.V += o.V; s.T += [t + s.n for t in o.T]; s.M += o.M; s.A += o.A; s.n += o.n; return s
    def arrays(s): return np.concatenate(s.V).astype(F), np.concatenate(s.T), np.concatenate(s.M), np.concatenate(s.A).astype(F)

def frames(P, hint): # at every point of a path: along, and two directions across it
    P = np.asarray(P, F); t = unit(np.gradient(P, axis=0)); u = np.asarray(hint, F)[None] - t * (t @ np.asarray(hint, F))[:, None]; u = unit(u); return t, u, np.cross(t, u)
def gon(n, turn=0.5, sq=2.0): a = (np.arange(n) + turn) * 2 * np.pi / n; c, s = np.cos(a), np.sin(a); r = (np.abs(c) ** sq + np.abs(s) ** sq) ** (-1 / sq); return np.stack([c * r, s * r], 1).astype(F)
def tube(P, R, hint, n=8, sq=2.0): # R: one radius per point, or two (along the hint, across it)
    P = np.asarray(P, F); R = np.asarray(R, F); R = np.stack([R, R], 1) if R.ndim == 1 else R; t, u, v = frames(P, hint); g = gon(n, 0.5, sq); return P[:, None] + u[:, None] * (g[None, :, 0] * R[:, :1])[..., None] + v[:, None] * (g[None, :, 1] * R[:, 1:])[..., None]
def corners(V, T, angle=0.75): # every corner's direction. Edges sharper than the angle stay hard
    a, b, c = (V[T[:, i]] for i in range(3)); fn = np.cross(b - a, c - a); area = np.linalg.norm(fn, axis=1, keepdims=True); un = fn / np.maximum(area, 1e-12); _, w = np.unique(np.round(V * 20000).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1); at_ = [[] for _ in range(w.max() + 1)]
    for t, q in enumerate(T):
        for v in q: at_[w[v]].append(t)
    N = np.zeros((len(T), 3, 3), F)
    for t, q in enumerate(T):
        for k, v in enumerate(q): L = at_[w[v]]; ok = un[L] @ un[t] > angle; N[t, k] = fn[L][ok].sum(0)
    return unit(N)
class Hit: pass
def dirs(n): i = np.arange(n) + 0.5; z = 1 - i / n; r = np.sqrt(1 - z * z); a = i * 2.39996; return np.stack([r * np.cos(a), r * np.sin(a), z], 1)
def hidden(V, T, N, far=0.16, count=28): # how open every corner is to the light around it
    tree = BVHTree.FromPolygons(V.tolist(), T.tolist()); key = np.concatenate([np.round(V[T].reshape(-1, 3) * 5000), np.round(N.reshape(-1, 3) * 4)], 1).astype(np.int64); K, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); P = V[T].reshape(-1, 3)[first]; n = N.reshape(-1, 3)[first]; D = dirs(count); t = unit(np.cross(n, np.where(np.abs(n[:, 1:2]) < 0.9, [[0, 1, 0]], [[1, 0, 0]]))); b = np.cross(n, t); out = np.zeros(len(P), F)
    for i in range(len(P)):
        o = Vector(P[i] + n[i] * 0.0025); s = 0.0
        for d in D: h = tree.ray_cast(o, Vector(t[i] * d[0] + b[i] * d[1] + n[i] * d[2]), far)[3]; s += 1 if h is None else h / far * 0.8
        out[i] = s / count
    return cl(out[back.reshape(-1)].reshape(-1, 3) * 1.08)
def _mesh(s, name, poly, weight=1.0, angle=0.75, glow=None):
    V, T, m, A = poly.arrays(); keep = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-10; T, m = T[keep], m[keep]; me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], T.tolist()); me.update(); assert len(me.polygons) == len(T); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob['w'] = weight; N = corners(V, T, angle); s.pieces.append(dict(name=name, ob=ob, glow=glow, N=N, A=A[T], ao=hidden(V, T, N), mat=m)); print(f'  {name}: {len(T)} faces', flush=True)
Group.mesh = _mesh
def paint(q, D): # D: place 3, direction 3, extras 4, openness 1, material 1
    C = np.zeros((len(D), 3), F); O = np.zeros((len(D), 3), F); S = np.ones((len(D), 3), F); mt = np.round(D[:, 11]).astype(int); ao = cl(D[:, 10]); ao = np.where(mt == MATS['eye'], 0.95, np.where(mt == MATS['skin'], 0.72 + 0.28 * ao, ao)).astype(F) # the pictures already hold the soft shade of the face
    for k in np.unique(mt):
        i = mt == k; h = Hit(); h.p = D[i, :3]; h.n = unit(D[i, 3:6]); h.a = D[i, 6:10]; h.ao = ao[i]; h.edge = np.zeros(i.sum(), F); h.cave = h.edge; h.piece = q['name']; r = MNAMES[k](h); C[i] = r[0]; S[i, 1] = r[1]; S[i, 2] = r[2]; O[i] = unit(h.n + r[3]) if len(r) > 3 else h.n
    S[:, 0] = 0.35 + 0.65 * ao; return cl(C * (0.55 + 0.45 * ao)[:, None]), O * F(0.5) + F(0.5), cl(S)
