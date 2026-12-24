# What the ten enemies share: a rig of stiff parts, legs whose feet stay on the floor, clips at 30 pictures a second, painted marks and the review sheets.
# Metres, z up, facing -y, the unit's own left is +x. Turns are in degrees around the axes of the standing body, seen from the parent.
import json
import kit
from kit import *
FPS = 30; rad = math.radians; TAU = math.tau
RX = lambda a: M.Rotation(rad(a), 4, 'X'); RY = lambda a: M.Rotation(rad(a), 4, 'Y'); RZ = lambda a: M.Rotation(rad(a), 4, 'Z'); TR = lambda p: M.Translation(V(p)); FLIP = M.Scale(-1, 4, (1, 0, 0))
S = lambda a: math.sin(a * TAU); C = lambda a: math.cos(a * TAU); clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
def soft(k): k = clamp(k); return k * k * (3 - 2 * k)
EASE = dict(io=soft, i=lambda k: k * k, o=lambda k: 1 - (1 - k) ** 2, o3=lambda k: 1 - (1 - k) ** 3, i3=lambda k: k ** 3, l=lambda k: k, hold=lambda k: 0.0, snap=lambda k: soft(k * 2.5))
# ---------- shapes ----------
def side(outline, x0, x1, mat='Graphite', bevel=0.004, inset=1.0): # an outline seen from the side, (y, z), with thickness in x. inset: how much smaller the outer face is
    return prism(outline, (x0, 0, 0), (0, 1, 0), (0, 0, 1), x1 - x0, mat, bevel, inset)
def front(outline, y0, y1, mat='Graphite', bevel=0.004, inset=1.0): return prism(outline, (0, y0, 0), (-1, 0, 0), (0, 0, 1), y1 - y0, mat, bevel, inset) # (-x, z), thickness towards +y
def flat(outline, z0, z1, mat='Graphite', bevel=0.004, inset=1.0): return prism(outline, (0, 0, z0), (1, 0, 0), (0, 1, 0), z1 - z0, mat, bevel, inset)
def beam(a, b, secs, mat='Graphite', bevel=0.004, across=(1, 0, 0), caps=(True, True)): # a limb from a to b. secs: (how far 0..1, width, depth, cut corner, shift across, shift deep)
    a, b = V(a), V(b); d = b - a; t = d.normalized(); x = (V(across) - t * V(across).dot(t)).normalized(); y = t.cross(x); R = []
    for q in secs:
        k, w, h, c = q[:4]; ox, oy = (q[4:] + (0, 0))[:2] if len(q) > 4 else (0, 0); o = a + d * k + x * ox + y * oy; w /= 2; h /= 2; c = min(c, w * 0.9, h * 0.9); R.append([o + x * u + y * v for u, v in ((w - c, h), (w, h - c), (w, -h + c), (w - c, -h), (-w + c, -h), (-w, -h + c), (-w, h - c), (-w + c, h))])
    return loft(R, mat, bevel, caps)
def faces(polys, mat): # painted marks: flat pieces without a back
    s = Solid(mat)
    for p in polys: s.b.faces.new([s.b.verts.new(q) for q in p])
    s.w = 0; return s
SEG = dict(a=[(0, 1), (1, 1), (.72, .84), (.28, .84)], g=[(.12, .58), (.88, .58), (.88, .42), (.12, .42)], d=[(0, 0), (.28, .16), (.72, .16), (1, 0)], f=[(0, .97), (.25, .82), (.25, .53), (0, .53)], b=[(1, .97), (1, .53), (.75, .53), (.75, .82)], e=[(0, .47), (.25, .47), (.25, .18), (0, .03)], c=[(1, .47), (1, .03), (.75, .18), (.75, .47)], i=[(.36, 0), (.64, 0), (.64, 1), (.14, 1), (.14, .83), (.36, .83)], n=[(0, .97), (.3, .97), (1, .03), (.7, .03)], r=[(.4, .44), (.7, .44), (1, 0), (.7, 0)])
CHAR = {'0': 'abcdef', '1': 'i', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgecd', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', 'E': 'afged', 'S': 'afgcd', 'C': 'afed', 'A': 'abcefg', 'N': 'febcn', 'R': 'abefgr'}
def cut2(poly, a, b): # keeps what lies to the left of a line
    out = []; n = len(poly); g = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    for i in range(n):
        p, q = poly[i], poly[(i + 1) % n]; u, v = g(p), g(q)
        if u >= 0: out.append(p)
        if (u > 0) != (v > 0) and abs(u - v) > 1e-12: k = u / (u - v); out.append((p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k))
    return out
def slashes(w, h, n, lean=1.0, fill=0.5): # n slanted stripes that fill a box, cut off at its edge
    R = []; step = (w + h * abs(lean)) / n
    for i in range(n):
        x = -w / 2 - (h * lean if lean > 0 else 0) + step * (i + 0.25); p = [(x, -h / 2), (x + step * fill, -h / 2), (x + step * fill + h * lean, h / 2), (x + h * lean, h / 2)]
        if lean < 0: p = p
        for a, b in (((-w / 2, h / 2), (-w / 2, -h / 2)), ((w / 2, -h / 2), (w / 2, h / 2))): p = cut2(p, a, b) if len(p) > 2 else p
        if len(p) > 2: R.append(p)
    return R
def word(t, h, gap=0.22, wide=0.56): # stencil letters around the middle
    w = h * wide; P = []; n = len(t); full = n * w + (n - 1) * h * gap
    for i, ch in enumerate(t):
        x = -full / 2 + i * (w + h * gap)
        for s in CHAR[ch]: P.append([(x + u * w, (v - 0.5) * h) for u, v in SEG[s]])
    return P

# ---------- the unit ----------
class Unit:
    def __init__(s, id, name, bones, legs=(), lite=False, k=None):
        s.id = id; s.name = name; s.B = bones; s.legs = list(legs); s.lite = lite; s.k = k or Kit(f'DEAD_END_{id}_{name.upper()}'); s.clips = {}; s.events = {}; s.par = {n: b[0] for n, b in bones.items()}; s.order = list(bones); s.rest = {n: V(b[1]) for n, b in bones.items()}; s.pull = 0; s.side = 1; s.m = None; s.pts = None; s.alt = 0 # alt: how high the middle of a flying unit is above the floor
        s.leg_of = {}; [s.leg_of.__setitem__(l['bones'][0], l) for l in s.legs]; s.members = {b for l in s.legs for b in l['bones']}
    # parts. A name ending in _ gets L or R, and is made on both sides by s.both()
    def add(s, solid, name, bone, cell=31):
        if s.lite: solid.w = 0
        t = ('L' if s.side > 0 else 'R'); name = name + t if name.endswith('_') else name; bone = bone + t if isinstance(bone, str) and bone.endswith('_') else bone; assert not isinstance(bone, str) or bone in s.B, bone
        o = s.k.add(solid, f'{s.id}_{name}' + ('_lite' if s.lite else ''), bone, s.id + '_Parts'); o['cell'] = cell; s.last = o; return o
    def both(s, f):
        for q in (1, -1):
            s.side = q
            with s.k.at(M.Identity(4) if q > 0 else FLIP): f(q)
        s.side = 1
    def hit(s, o, p, d): # where a ray from p along d meets a part: place and direction of the surface
        m = o.data; key = o.name; s.tree = getattr(s, 'tree', {}); s.tree[key] = s.tree.get(key) or BVHTree.FromPolygons([v.co for v in m.vertices], [list(q.vertices) for q in m.polygons]); d = V(d).normalized(); h = s.tree[key].ray_cast(V(p) - d * 2, d); return h
    def mark(s, on, at, look, up, polys, mat, name, bone, lift=0.0016, turn=0): # paints flat shapes on a part. at: a place, look: the direction of the brush, up: what is up on the picture
        if s.lite and mat == 'Mark': return
        m = s.k.stack[-1]; r3 = m.to_3x3(); at = m @ V(at); look = (r3 @ V(look)).normalized(); up = r3 @ V(up); h = s.hit(on, at, look)
        if h[0] is None: print('  no surface for', s.id, name); return
        n = h[1].normalized(); v = (up - n * up.dot(n)).normalized(); u = v.cross(n); polys = [p if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) > 0 else p[::-1] for p in polys]; a = rad(turn); u, v = u * math.cos(a) + v * math.sin(a), v * math.cos(a) - u * math.sin(a); o = h[0] + n * lift; s.k.stack.append(M.Identity(4)); q = s.add(faces([[o + u * x + v * y for x, y in p] for p in polys], mat), name, bone); s.k.stack.pop(); return q
    def hazard(s, on, at, look, up, w, h, n, name, bone, lean=1.0, base=True, fill=0.5, turn=0):
        if base: s.mark(on, at, look, up, [[(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]], 'Yellow', name + 'Ground', bone, 0.0012, turn)
        s.mark(on, at, look, up, slashes(w, h, n, lean, fill), 'Carbon' if base else 'Yellow', name, bone, 0.002, turn)
    # ---------- movement ----------
    def solve(s, p): # the pose as one matrix for each bone: where the standing body goes
        D = {None: M.Identity(4)}; done = set()
        for n in s.order:
            if n in done: continue
            pa = D[s.par[n]]
            if n in s.leg_of: s.leg(s.leg_of[n], p, D, pa); done |= set(s.leg_of[n]['bones']); continue
            c = p.get(n); h = s.rest[n]; c = c and (*c, *([0] * 6))[:6]
            D[n] = pa if c is None else pa @ TR(h + V(c[3:6])) @ RZ(c[2]) @ RY(c[1]) @ RX(c[0]) @ TR(-h)
        for n in s.members: # extra turns on top of the solved legs, such as toes
            pass
        return D
    def leg(s, l, p, D, pa): # bones: upper, lower, (hock,) foot. channel: x, y, z from where the foot stands, toe down, turned out, hock leaning back
        b = l['bones']; P = [s.rest[n] for n in b]; x, y, z, pitch, yaw, hk = (*p.get(l['name'], ()), *([0] * 6))[:6]; foot = P[-1]; sg = 1 if foot.x >= 0 else -1; A = foot + V((x, y, z)); piv = V(l.get('ball', (foot.x, foot.y, 0))) - foot; heel = V(l.get('heel', (foot.x, foot.y, 0))) - foot; turn = RZ(yaw * sg); pv = piv if pitch > 0 else heel
        F = turn @ RX(pitch) if l.get('swing', 'x') == 'x' else turn @ M.Rotation(rad(pitch), 4, V(l['swing'])); A = A + (turn.to_3x3() @ pv - F.to_3x3() @ pv) if l.get('roll', True) else A
        hip = pa @ P[0]; h3 = len(b) == 4; Rm = turn @ RX(hk + pitch * 0.35) if h3 else None; aim = A + Rm.to_3x3() @ (P[2] - P[3]) if h3 else A; end = P[2]
        l1, l2 = (P[1] - P[0]).length, (end - P[1]).length; d = aim - hip; L = d.length; lim = clamp(L, abs(l1 - l2) * 1.02 + 0.01, (l1 + l2) * 0.9985); s.pull = max(s.pull, abs(L - lim)); d.normalize(); aim2 = hip + d * lim; A = A + (aim2 - aim)
        rp = P[1] - (P[0] + (end - P[0]) * ((P[1] - P[0]).dot(end - P[0]) / (end - P[0]).length_squared)); rp.normalize(); pole = (pa.to_3x3() @ rp).lerp(turn.to_3x3() @ rp, 0.6); po = p.get(l['name'] + '.pole'); pole = pole + V(po[:3]) if po else pole; pole = (pole - d * pole.dot(d)).normalized(); c = (l1 * l1 + lim * lim - l2 * l2) / (2 * l1 * lim); kn = hip + d * (l1 * c) + pole * (l1 * math.sqrt(max(0, 1 - c * c)))
        def seg(a, b_, a2, b2): f = lambda u, q: M((u, (q - u * q.dot(u)).normalized(), u.cross((q - u * q.dot(u)).normalized()))).transposed(); return (f((b2 - a2).normalized(), pole) @ f((b_ - a).normalized(), rp).inverted()).to_4x4()
        D[b[0]] = TR(hip) @ seg(P[0], P[1], hip, kn) @ TR(-P[0]); D[b[1]] = TR(kn) @ seg(P[1], end, kn, aim2) @ TR(-P[1])
        if h3: D[b[2]] = TR(aim2) @ Rm @ TR(-P[2])
        D[b[-1]] = TR(A) @ F @ TR(-foot)
    def basis(s, p): # for the bones in Blender: turn and shift in their own axes
        D = s.solve(p); o = {}
        for n in s.order: B = s.k.rig.data.bones[n].matrix_local; m = B.inverted() @ D[s.par[n]].inverted() @ D[n] @ B; o[n] = (m.to_translation(), m.to_quaternion())
        return o
    def seq(s, name, N, keys, loop=False, lag=None, over=None, base=None): # keys: (picture, pose, ease). lag: how many pictures a part follows late. over(f): small extra movement on top
        base = base or {}; K = []
        for q in keys: f, p = q[0], {**base, **q[1]}; K.append((f, {a: tuple((*v, *([0] * 6))[:6]) for a, v in p.items()}, q[2] if len(q) > 2 else 'io'))
        K.sort(key=lambda q: q[0]); names = {a for q in K for a in q[1]}; Z = (0,) * 6; lag = lag or {}
        def at(f):
            o = {}
            for a in names:
                g = f - next((v for q, v in lag.items() if a.startswith(q)), 0); g = g % N if loop else max(K[0][0], g)
                if g <= K[0][0]: o[a] = K[0][1].get(a, Z); continue
                for (f0, p0, _), (f1, p1, e) in zip(K, K[1:]):
                    if g <= f1: k = EASE[e]((g - f0) / (f1 - f0)); u, v = p0.get(a, Z), p1.get(a, Z); o[a] = tuple(i + (j - i) * k for i, j in zip(u, v)); break
                else: o[a] = K[-1][1].get(a, Z)
            for a, v in (over(f) if over else {}).items(): v = (*v, *([0] * 6))[:6]; o[a] = tuple(i + j for i, j in zip(o.get(a, Z), v))
            return o
        s.clips[name] = (N, at, loop); return at
    def cyc(s, name, N, f): s.clips[name] = (N, lambda i: {a: tuple((*v, *([0] * 6))[:6]) for a, v in f(i / N).items()}, True) # f(0..1)
    def event(s, name, **k): s.events[name] = k
    def finish(s, rays=20): # rig, shading, one mesh, all clips
        k = s.k; k.rig = armature(k, s.id + '_Rig', s.B); bad = {n: v for n, v in k.check([o for o in k.parts if not o.name.split('_', 1)[1].startswith(('Mark', 'Id', 'Haz'))]).items()}; full = [o for o in k.parts if not o.name.endswith('_lite')]; lite = [o for o in k.parts if o.name.endswith('_lite')]; k.shade(full, rays=rays, reach=0.2)
        if lite: k.shade(lite, rays=10, reach=0.2)
        kinds = lambda n: 'Glass' if n.startswith('Vane') else 'Glow' if LIB[n][3] else 'Surface'; m = k.merge(s.name, full, k.rig, kinds=('Surface', 'Glow', 'Glass'), kind=kinds); m += k.merge(s.name + 'Lite', lite, k.rig, kinds=('Surface', 'Glow', 'Glass'), kind=kinds) if lite else []; bind(k, k.rig)
        for o in lite: o.hide_render = True
        s.full, s.meshes, s.bad = full, m, bad; studio(k); return bad
    def bake(s, only=None):
        rig = s.k.rig; ad = rig.animation_data_create(); s.k.sc.render.fps = FPS; info = {}
        for t in list(ad.nla_tracks): ad.nla_tracks.remove(t)
        for n, (N, f, loop) in s.clips.items():
            s.pull = 0; an = f'{s.id}_{n}'; old = bpy.data.actions.get(an); old and bpy.data.actions.remove(old); a = bpy.data.actions.new(an); a.use_fake_user = True; ad.action = a; rot = {b: [] for b in s.order}; pos = {b: [] for b in s.order}
            for i in range(N + 1):
                for b, (t, q) in s.basis(f(i % N if loop else i)).items(): w = rot[b][-1] if rot[b] else None; q = -q if w and sum(x * y for x, y in zip(w, q)) < 0 else q; rot[b].append(tuple(q)); pos[b].append(tuple(t))
            slot = a.slots.new(id_type='OBJECT', name=rig.name); ad.action_slot = slot; bag = a.layers.new('Layer').strips.new(type='KEYFRAME').channelbag(slot, ensure=True); moving = 0
            for d, path in ((rot, 'rotation_quaternion'), (pos, 'location')):
                for b, arr in d.items():
                    A = np.array(arr, np.float32); r = np.array((1, 0, 0, 0) if path[0] == 'r' else (0, 0, 0))
                    if np.abs(A - r).max() < 2e-5: continue
                    moving += np.ptp(A, axis=0).max() > 1e-4
                    for j in range(A.shape[1]): c = bag.fcurves.new(f'pose.bones["{b}"].{path}', index=j, group_name=b); c.keyframe_points.add(len(A)); c.keyframe_points.foreach_set('co', np.stack([np.arange(len(A), dtype=np.float32), A[:, j]], 1).ravel()); c.keyframe_points.foreach_set('interpolation', np.full(len(A), 1, np.int32)); c.update()
            a.use_frame_range = True; a.frame_start = 0; a.frame_end = N; a.use_cyclic = loop; ad.action = None; tr = ad.nla_tracks.new(); tr.name = an; st = tr.strips.new(an, 0, a); tr.mute = True; info[n] = dict(frames=N, seconds=round(N / FPS, 3), loop=loop, moving=int(moving), slip=round(s.pull, 4), **({'events': s.events[n]} if n in s.events else {}))
        for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'
        return info
    def pose(s, clip, f):
        for b, (t, q) in s.basis(s.clips[clip][1](f)).items() if clip else ((b, (V((0, 0, 0)), Q())) for b in s.order): x = s.k.rig.pose.bones[b]; x.rotation_mode = 'QUATERNION'; x.location = t; x.rotation_quaternion = q
        s.k.sc.view_layers[0].update()
    def size(s): P = np.array([v.co for o in s.full for v in o.data.vertices]); return [round(float(x), 3) for x in (*np.ptp(P, axis=0), *P.min(0), *P.max(0))]
    # ---------- checks and pictures ----------
    def measure(s): s.clips[''] = (0, lambda f: {}, False); s.low(''); del s.clips['']
    def place(s, p, bone, at, rot): # puts one bone at a place in the world, turned by (x, y, z) degrees, wherever its parent is
        p = dict(p); D = s.solve(p); m = D[s.par[bone]].inverted() @ TR(at) @ RZ(rot[2]) @ RY(rot[1]) @ RX(rot[0]); e = m.to_euler('XYZ'); t = m.to_translation() - s.rest[bone]; p[bone] = (*(math.degrees(a) for a in e), *t); return p
    def low(s, name): # the lowest point of the body in a clip and the picture it happens in
        if not s.pts: s.pts = {}; [s.pts.setdefault(o.vertex_groups[0].name, []).extend(v.co for v in o.data.vertices) for o in s.full]; s.pts = {b: np.c_[np.array(p), np.ones(len(p))] for b, p in s.pts.items()}
        N, f, _ = s.clips[name]; best = (9, 0, '')
        for i in range(N + 1):
            D = s.solve(f(i))
            for b, p in s.pts.items(): z = float((p @ np.array(D[b])[2]).min()) + s.alt; best = min(best, (round(z, 3), i, b))
        return best
    def lowest(s, p, bones=None): # how far down these bones reach in a pose
        s.pts or s.low(next(iter(s.clips))) ; D = s.solve(p); return min(float((q @ np.array(D[b])[2]).min()) for b, q in s.pts.items() if not bones or b.startswith(tuple(bones))) + s.alt
    def touch(s, p, bone, i, chain, z=0.004, span=95): # turns one joint until what hangs on it just rests on the floor
        p = dict(p); v = list((*p.get(bone, ()), *([0] * 6))[:6]); best = None
        for d in sorted(range(-span, span + 1), key=abs):
            w = v[:]; w[i] += d; e = abs(s.lowest({**p, bone: tuple(w)}, chain) - z)
            if best is None or e < best[0] - 1e-4: best = (e, w)
            if e < 0.008: break
        p[bone] = tuple(best[1]); return p
    def drop(s, p, chain, z=0.004, bone='Body'): # lowers (or lifts) the body until these parts lie on the floor
        p = dict(p); v = list((*p.get(bone, ()), *([0] * 6))[:6])
        for _ in range(3): v[5] -= s.lowest({**p, bone: tuple(v)}, chain) - z
        p[bone] = tuple(v); return p
    def strip(s, path, shots, view='front34', target=None, size=2.6, res=(420, 460), cols=None, ground=False): # shots: (clip, picture)
        d = os.path.dirname(path); os.makedirs(d, exist_ok=True); ps = []; g = None
        for o in s.k.parts: o.hide_render = o.name.endswith('_lite')
        if ground: g = s.floor()
        for i, q in enumerate(shots): s.pose(q[0], q[1]); p = os.path.join(d, f'_{i}.png'); shot(s.k, p, q[2] if len(q) > 2 else view, target=target or (0, 0, 0.9), size=size, res=res); ps.append(p)
        s.pose(None, 0); grid(ps, path, cols or len(ps)); [os.remove(p) for p in ps]
        if g: bpy.data.objects.remove(g, do_unlink=True)
    def floor(s): me = bpy.data.meshes.new('ground'); me.from_pydata([(-5, -5, -s.alt), (5, -5, -s.alt), (5, 5, -s.alt), (-5, 5, -s.alt)], [], [(0, 1, 2, 3)]); me.materials.append(material('Concrete')); o = bpy.data.objects.new('ground', me); s.k.col('Reference_Objects').objects.link(o); return o
def both(**k): # a pose where a name ending in _ goes for both sides, mirrored
    o = {}
    for a, v in k.items():
        if a.endswith('_'): v = (*v, *([0] * 6))[:6]; o[a + 'L'] = v; o[a + 'R'] = other(a, v)
        else: o[a] = v
    return o
def other(a, v): v = (*v, *([0] * 6))[:6]; return (-v[0], *v[1:]) if a.startswith('foot') and not a.endswith('pole') else (v[0], -v[1], -v[2], -v[3], v[4], v[5])
def mir(p): return {(a[:-1] + dict(L='R', R='L')[a[-1]] if a.endswith(('_L', '_R')) else a): other(a, v) for a, v in p.items()}
def step(u, stride, duty, lift, toe=22, heel=10, hock=0, x=0, out=0): # one foot in a walk, u from 0 to 1, down at 0. stride: metres for the whole cycle
    u %= 1; half = stride * duty / 2
    if u < duty: k = u / duty; return (x, -half + 2 * half * k, 0, -heel * max(0, 1 - k * 4) + toe * max(0, (k - 0.6) / 0.4) ** 1.5, out, hock * (2 * k - 1))
    k = (u - duty) / (1 - duty); e = soft(k); return (x, half - 2 * half * e, lift * math.sin(math.pi * k) ** 1.2, toe * (1 - k) ** 1.5 * (1 + k) - heel * k * k, out, hock * (1 - 2 * e) + hock * 0.8 * math.sin(math.pi * k))
def axle(k, p, r, w, mat='Steel', bone=None, name='Axle_', n=6): # a six-sided joint across the body
    a = [math.tau * (i + 0.5) / n for i in range(n)]; return k.add(side([(p[1] + r * math.cos(q), p[2] + r * math.sin(q)) for q in a], p[0] - w / 2, p[0] + w / 2, mat, 0.003), name, bone)

def grille(u, c, w, d, n, name, bone, mat='Carbon', deep=.012, rot=0): # a sunk grille: a dark bed, a frame and slanted slats
    x, y, z = c; R = lambda p: (x + p[0] * math.cos(rot) - p[1] * math.sin(rot), y + p[0] * math.sin(rot) + p[1] * math.cos(rot), z + p[2]); u.add(box(c, (w, d, deep), 'Rubber', 0, rot=(0, 0, rot)), name + 'Bed', bone)
    for i, (a, b, e, f) in enumerate(((0, -d / 2, w + .012, .008), (0, d / 2, w + .012, .008), (-w / 2, 0, .008, d), (w / 2, 0, .008, d))): u.add(box(R((a, b, deep * .5)), (e, f, deep * .9), 'HullEdge', .0015, rot=(0, 0, rot)), f'{name}Frame{i}', bone)
    for i in range(n): u.add(box(R((-w / 2 + w * (i + .5) / n, 0, deep * .45)), (w / n * .42, d * .94, .004), mat, 0, rot=(0, .6, rot)), f'{name}Slat{i}', bone)
