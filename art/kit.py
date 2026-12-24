# The shared kit for the angular models: polygon solids with sharp cut edges, one material library, a rig, GLB export and review renders.
# Nothing here makes a sphere, cylinder, torus or smooth surface. Shapes come from points placed by hand.
import bpy, bmesh, math, os, random, json, time
import numpy as np
from contextlib import contextmanager
from mathutils import Vector as V, Matrix as M, Quaternion as Q
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__))
def lin(h): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
# name: colour, metalness, roughness, glow, colour of the cut edges
LIB = dict(
    Ceramic=('#DAD3C5', 0.05, 0.38, 0, 'CeramicEdge'), CeramicEdge=('#F3EEE2', 0.05, 0.45, 0, None), Graphite=('#292B30', 0.70, 0.45, 0, 'GraphiteEdge'), GraphiteEdge=('#5B5D62', 0.75, 0.42, 0, None),
    Fabric=('#33312F', 0.0, 0.85, 0, 'FabricEdge'), FabricEdge=('#403D3A', 0.0, 0.8, 0, None), Carbon=('#141517', 0.35, 0.6, 0, 'Graphite'), Rubber=('#1E1E1F', 0.0, 0.92, 0, 'FabricEdge'),
    Orange=('#FF6100', 0.08, 0.46, 0, 'OrangeEdge'), OrangeEdge=('#FF9A52', 0.08, 0.5, 0, None), Steel=('#68635C', 0.75, 0.55, 0, 'SteelEdge'), SteelEdge=('#A39C91', 0.8, 0.45, 0, None),
    Yellow=('#F2B705', 0.05, 0.55, 0, 'Yellow'), Mark=('#1B1C1E', 0.0, 0.8, 0, None), White=('#ECE9E1', 0.05, 0.5, 0, 'CeramicEdge'), Concrete=('#6E6A66', 0.0, 0.9, 0, 'ConcreteEdge'), ConcreteEdge=('#99948D', 0.0, 0.85, 0, None), ConcreteDark=('#4A4745', 0.0, 0.9, 0, 'Concrete'),
    Crystal=('#17A9BC', 0, 0.2, 0.55, 'CrystalEdge'), CrystalDeep=('#0A7F93', 0, 0.2, 0.45, 'CrystalEdge'), CrystalLight=('#45D5E2', 0, 0.2, 0.7, 'CrystalEdge'), CrystalEdge=('#9CF6FA', 0, 0.2, 1.2, None), # the relics' blades: every facet its own shade
    Obsidian=('#0C0D11', 0.25, 0.20, 0, 'ObsidianEdge'), ObsidianEdge=('#3C414E', 0.3, 0.25, 0, None), Sign=('#B09A84', 0.0, 0.8, 0, None), Heat=('#FF7A14', 0, 0.3, 4.0, None), # the tar's black glass, painted signs, furnace channels
    Green=('#1C5B39', 0.05, 0.6, 0, 'GreenEdge'), GreenEdge=('#4E8C68', 0.05, 0.55, 0, None), Lime=('#5CFFA0', 0, 0.3, 3.0, None), # exit doors and signs
    Violet=('#A85CFF', 0, 0.3, 3.0, None), RedDim=('#8C1512', 0, 0.4, 0.8, None), RedCore=('#FFB0A0', 0, 0.3, 4.0, None), # the Jammer's and the Recall's light, the Beacon's throat, the Tether's eyes
    Rust=('#8A4A28', 0.25, 0.85, 0, 'RustEdge'), RustDark=('#5A2E1C', 0.3, 0.88, 0, 'Rust'), RustEdge=('#B8713F', 0.35, 0.75, 0, None), # the Rust Field
    Hull=('#3A3C41', 0.35, 0.52, 0, 'HullEdge'), HullEdge=('#7C7E83', 0.45, 0.48, 0, None), Sensor=('#FF3030', 0, 0.3, 3.0, None), Pale=('#F2EDE0', 0, 0.3, 1.0, None), Amber=('#FFA51E', 0, 0.3, 2.6, None), AmberDeep=('#D9780A', 0, 0.3, 1.4, None), Mint=('#38F08C', 0, 0.3, 1.25, None), MintDeep=('#1C9E78', 0, 0.3, 1.2, None), Ruby=('#C4141E', 0, 0.25, 1.0, None), RubyDeep=('#7E0A14', 0, 0.25, 0.7, None), Brass=('#C79A2E', 0.6, 0.45, 0, 'BrassEdge'), BrassEdge=('#F2D27A', 0.6, 0.4, 0, None), Worn=('#BDB5A4', 0.05, 0.5, 0, 'CeramicEdge'), # the enemies' lights, forks and dirty shells
    Vane=('#FF9A14', 0, 0.2, 0.9, None), VaneDeep=('#C96A08', 0, 0.2, 0.7, None), VaneLight=('#FFC25A', 0, 0.2, 1.0, None), VioletDeep=('#5B2BB0', 0, 0.3, 1.1, None), # the Wasp's wings, see-through in the game, and the Veil's dim strips
    Cyan=('#42F5FF', 0, 0.3, 3.0, None), Red=('#FF3030', 0, 0.3, 3.0, None), Screen=('#0A1214', 0, 0.3, 0.0, None))
def wear_image(): # one square picture for every model. red: scratches and chips, green: dirt, blue: how shiny
    p = os.path.join(HERE, '..', 'maze', 'art', 'wear.webp'); im = bpy.data.images.get('DE_wear')
    if im: return im
    if not os.path.exists(p):
        N = 1024; r = np.random.default_rng(7); f = np.fft.fftfreq(N)[:, None] ** 2 + np.fft.fftfreq(N)[None] ** 2
        def cloud(a, b): s = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * np.exp(-f * a * a) * (1 - np.exp(-f * b * b))).real; return (s - s.min()) / (s.max() - s.min())
        big, fine = cloud(60, 900), cloud(8, 90); marks = np.zeros((N, N))
        for i in range(230): # straight scratches
            x, y, a, l = r.uniform(0, N), r.uniform(0, N), r.normal(0.6, 0.7), r.uniform(6, 90) ; t = np.arange(0, l, 0.5); k = r.uniform(0.25, 1); X = (x + np.cos(a) * t).astype(int) % N; Y = (y + np.sin(a) * t).astype(int) % N; marks[Y, X] = np.maximum(marks[Y, X], k)
        for i in range(420): # chips: small slanted pieces
            x, y = r.integers(0, N, 2); w, h = r.integers(1, 6, 2); s = r.integers(-1, 2)
            for q in range(h): marks[(y + q) % N, (x + s * q + np.arange(w)) % N] = r.uniform(0.5, 1)
        im_ = np.stack([marks, np.clip((big - 0.35) * 1.6, 0, 1) * 0.75 + fine * 0.25, np.clip(fine * 0.6 + big * 0.4, 0, 1), np.ones((N, N))], -1).astype(np.float32); t = bpy.data.images.new('tmp', N, N); t.colorspace_settings.name = 'Non-Color'; t.pixels.foreach_set(im_.ravel()); sc = bpy.context.scene; o = sc.render.image_settings; was = (o.file_format, o.quality); t.file_format = 'WEBP'; t.filepath_raw = p; t.save(quality=82); bpy.data.images.remove(t)
    im = bpy.data.images.load(p); im.name = 'DE_wear'; im.colorspace_settings.name = 'Non-Color'; return im
def material(k):
    m = bpy.data.materials.get('DE_' + k)
    if m: return m
    c, metal, rough, glow, _ = LIB[k]; m = bpy.data.materials.new('DE_' + k); m.use_nodes = True; m.diffuse_color = (*lin(c), 1); n = m.node_tree; b = next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED'); col = (*lin(c), 1)
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = col
    if glow: b.inputs['Emission Color'].default_value = col; b.inputs['Emission Strength'].default_value = glow; return m
    t = n.nodes.new('ShaderNodeTexImage'); t.image = wear_image(); s = n.nodes.new('ShaderNodeSeparateColor'); a = n.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'AO'; n.links.new(t.outputs[0], s.inputs[0])
    lum = sum(col[:3]) / 3; mark = n.nodes.new('ShaderNodeMix'); mark.data_type = 'RGBA'; mark.inputs[6].default_value = col; mark.inputs[7].default_value = tuple(x * 0.35 for x in col[:3]) + (1,) if lum > 0.1 else tuple(min(1, x * 2.6 + 0.02) for x in col[:3]) + (1,); f = n.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[1].default_value = 0.55; n.links.new(s.outputs[0], f.inputs[0]); n.links.new(f.outputs[0], mark.inputs[0])
    dirt = n.nodes.new('ShaderNodeMapRange'); dirt.inputs[3].default_value = 1.0; dirt.inputs[4].default_value = 0.68; n.links.new(s.outputs[1], dirt.inputs[0]); x1 = n.nodes.new('ShaderNodeVectorMath'); x1.operation = 'MULTIPLY'; x2 = n.nodes.new('ShaderNodeVectorMath'); x2.operation = 'MULTIPLY'; n.links.new(mark.outputs[2], x1.inputs[0]); n.links.new(dirt.outputs[0], x1.inputs[1]); n.links.new(x1.outputs[0], x2.inputs[0]); n.links.new(a.outputs[0], x2.inputs[1]); n.links.new(x2.outputs[0], b.inputs['Base Color']); return m

# ---------- solids ----------
class Solid: # a bmesh with named materials on its faces
    def __init__(s, mat='Graphite'): s.b = bmesh.new(); s.mats = [mat]; s.mat = mat
    def idx(s, k):
        if k not in s.mats: s.mats.append(k)
        return s.mats.index(k)
    def clip(s, co, no): # cut everything off on the side the direction points to, and close the hole
        no = V(no).normalized(); r = bmesh.ops.bisect_plane(s.b, geom=[*s.b.verts, *s.b.edges, *s.b.faces], plane_co=V(co), plane_no=no, clear_outer=True, dist=1e-6); e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        if e: bmesh.ops.contextual_create(s.b, geom=e)
        s.b.normal_update(); return s
    def line(s, co, no): bmesh.ops.bisect_plane(s.b, geom=[*s.b.verts, *s.b.edges, *s.b.faces], plane_co=V(co), plane_no=V(no).normalized(), dist=1e-6); return s
    def paint(s, mat, where): # where(middle, direction)
        i = s.idx(mat); s.b.normal_update()
        for f in s.b.faces:
            if where(f.calc_center_median(), f.normal): f.material_index = i
        return s
    def stripe(s, mat, co, no, width, where=lambda c, n: True): # a painted band between two parallel cuts
        no = V(no).normalized(); co = V(co)
        for k in (-1, 1): s.line(co + no * k * width / 2, no)
        return s.paint(mat, lambda c, n: abs((c - co).dot(no)) < width / 2 and where(c, n))
    def inset(s, mat, where, by, deep): # a recessed panel in the faces that match
        s.b.normal_update(); fs = [f for f in s.b.faces if where(f.calc_center_median(), f.normal)]
        if not fs: return s
        r = bmesh.ops.inset_region(s.b, faces=fs, thickness=by, depth=0, use_even_offset=True); q = bmesh.ops.inset_region(s.b, faces=fs, thickness=min(by * 0.25, 0.002), depth=-deep, use_even_offset=True); i = s.idx(mat)
        for f in [*fs, *q['faces']]: f.material_index = i
        return s
    def bevel(s, w, angle=8): # flat cut edges in the lighter edge material
        if not w: return s
        s.b.normal_update(); es = [e for e in s.b.edges if len(e.link_faces) == 2 and e.link_faces[0].normal.angle(e.link_faces[1].normal, 0) > math.radians(angle)]; old = {f: f.material_index for f in s.b.faces}; near = {}
        tag = s.b.faces.layers.int.get('m') or s.b.faces.layers.int.new('m')
        for f in s.b.faces: f[tag] = f.material_index + 1
        r = bmesh.ops.bevel(s.b, geom=es, offset=w, offset_type='OFFSET', segments=1, profile=0.5, affect='EDGES', clamp_overlap=True, material=-1)
        for f in r['faces']: k = LIB[s.mats[f.material_index]][4]; f.material_index = s.idx(k) if k else f.material_index
        return s
def hull(pts, mat='Graphite', bevel=0.0025): # the solid around points placed by hand
    s = Solid(mat); vs = [s.b.verts.new(p) for p in pts]; r = bmesh.ops.convex_hull(s.b, input=vs, use_existing_faces=False); bmesh.ops.delete(s.b, geom=[v for v in s.b.verts if not v.link_faces], context='VERTS'); bmesh.ops.dissolve_limit(s.b, angle_limit=math.radians(1.2), verts=s.b.verts, edges=s.b.edges); bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.w = bevel; return s
def sym(*pts): return [q for p in pts for q in ((p[0], p[1], p[2]), (-p[0], p[1], p[2]))]
def box(c, size, mat='Graphite', bevel=0.0025, rot=(0, 0, 0), top=1.0, side=1.0, axis=2): # size: full; top and side: how much narrower the far end of the axis is
    R = M.Rotation(rot[2], 3, 'Z') @ M.Rotation(rot[1], 3, 'Y') @ M.Rotation(rot[0], 3, 'X'); a, b = [i for i in range(3) if i != axis]; P = []
    for x in (-1, 1):
        for y in (-1, 1):
            for z in (-1, 1): q = [0, 0, 0]; k = z > 0; q[axis] = z * size[axis] / 2; q[a] = x * size[a] / 2 * (top if k else 1); q[b] = y * size[b] / 2 * (side if k else 1); P.append(V(c) + R @ V(q))
    return hull(P, mat, bevel)
def cutbox(c, size, ch, mat='Graphite', bevel=0.002, rot=(0, 0, 0), axis=2): # a box whose four long corners are cut at 45 degrees
    R = M.Rotation(rot[2], 3, 'Z') @ M.Rotation(rot[1], 3, 'Y') @ M.Rotation(rot[0], 3, 'X'); a, b = [i for i in range(3) if i != axis]; P = []; x, y = size[a] / 2, size[b] / 2
    for w in (-1, 1):
        for u, v in ((x - ch, y), (x, y - ch), (x, -y + ch), (x - ch, -y), (-x + ch, -y), (-x, -y + ch), (-x, y - ch), (-x + ch, y)): q = [0, 0, 0]; q[axis] = w * size[axis] / 2; q[a] = u; q[b] = v; P.append(V(c) + R @ V(q))
    return hull(P, mat, bevel)
def prism(outline, o, u, v, h, mat='Graphite', bevel=0.0, inset=1.0): # a flat outline (may be hollow in shape) with thickness h, standing on the plane through o
    s = Solid(mat); o, u, v = V(o), V(u).normalized(), V(v).normalized(); n = u.cross(v); c = sum((V(p) for p in outline), V((0, 0))) / len(outline); lo = [s.b.verts.new(o + u * p[0] + v * p[1]) for p in outline]; hi = [s.b.verts.new(o + u * (c.x + (p[0] - c.x) * inset) + v * (c.y + (p[1] - c.y) * inset) + n * h) for p in outline]; k = len(lo)
    s.b.faces.new(lo[::-1]); s.b.faces.new(hi)
    for i in range(k): s.b.faces.new([lo[i], lo[(i + 1) % k], hi[(i + 1) % k], hi[i]])
    bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.w = bevel; return s
def loft(rings, mat='Fabric', bevel=0.0015, caps=(True, True), flip=0): # skin over rows of points; the diagonals alternate, so every fold is a flat facet
    s = Solid(mat); R = [[s.b.verts.new(p) for p in r] for r in rings]; n = len(R[0])
    for i in range(len(R) - 1):
        for j in range(n):
            a, b, c, d = R[i][j], R[i][(j + 1) % n], R[i + 1][(j + 1) % n], R[i + 1][j]
            for t in ([(a, b, c), (a, c, d)] if (i + j + flip) % 2 else [(a, b, d), (b, c, d)]): s.b.faces.new(t)
    if caps[0]: s.b.faces.new(R[0][::-1])
    if caps[1]: s.b.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); bmesh.ops.dissolve_limit(s.b, angle_limit=math.radians(2), verts=[], edges=s.b.edges); s.w = bevel; return s
def sheet(path_lo, path_hi, thick, mat='Orange', bevel=0.002, away=V((0, 0, 0)), closed=False): # a folded plate between a lower and an upper line, thickened towards a point
    s = Solid(mat); n = len(path_lo); L = [V(p) for p in path_lo]; H = [V(p) for p in path_hi]; inn = lambda p: p + (V((away[0], away[1], p.z)) - p).normalized() * thick; A, B, C, D = ([s.b.verts.new(q) for q in r] for r in (L, H, [inn(p) for p in L], [inn(p) for p in H])); f = s.b.faces.new; m = n if closed else n - 1
    for i in range(m): j = (i + 1) % n; f((A[i], A[j], B[j])); f((A[i], B[j], B[i])); f((C[j], C[i], D[i])); f((C[j], D[i], D[j])); f((B[i], B[j], D[j], D[i])); f((A[j], A[i], C[i], C[j]))
    if not closed: f((A[0], B[0], D[0], C[0])); f((B[-1], A[-1], C[-1], D[-1]))
    bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.w = bevel; return s
def strap(pts, width, thick, side, mat='Graphite', bevel=0.0015): # a flat band through points. side: the direction across it (one, or one per point)
    P = [V(p) for p in pts]; n = len(P); S = [V(side).normalized()] * n if not hasattr(side[0], '__len__') else [V(q).normalized() for q in side]; R = []
    for i, p in enumerate(P):
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized(); a = (S[i] - t * S[i].dot(t)).normalized(); o = t.cross(a); w = width[i] if hasattr(width, '__len__') else width; R.append([p + a * w / 2 + o * thick / 2, p - a * w / 2 + o * thick / 2, p - a * w / 2 - o * thick / 2, p + a * w / 2 - o * thick / 2])
    return loft(R, mat, bevel)

# ---------- the scene ----------
class Kit:
    def __init__(s, scene, clear=True):
        s.sc = bpy.data.scenes.get(scene)
        if s.sc and clear: # only ever this project's own scene
            for o in list(s.sc.collection.all_objects): bpy.data.objects.remove(o, do_unlink=True)
            for c in list(s.sc.collection.children): bpy.data.collections.remove(c)
        s.sc = s.sc or bpy.data.scenes.new(scene); s.parts = []; s.stack = [M.Identity(4)]; s.cols = {}; s.name = scene; s.rnd = random.Random(5)
    def col(s, k):
        if k not in s.cols: c = bpy.data.collections.new(k); s.sc.collection.children.link(c); s.cols[k] = c
        return s.cols[k]
    @contextmanager
    def at(s, m): s.stack.append(s.stack[-1] @ m); yield; s.stack.pop()
    def add(s, solid, name, bone, col='Runner_Armor', bevel=None, angle=8): # bone: a name, or a function that shares a point out over several
        solid.bevel(solid.w if bevel is None else bevel, angle); m = s.stack[-1]; b = solid.b; b.transform(m)
        if m.determinant() < 0: bmesh.ops.reverse_faces(b, faces=b.faces)
        bmesh.ops.triangulate(b, faces=b.faces, ngon_method='EAR_CLIP'); bad = [f for f in b.faces if f.calc_area() < 1e-11]
        if bad: bmesh.ops.delete(b, geom=bad, context='FACES_ONLY')
        b.normal_update(); uv = b.loops.layers.uv.new('UVMap'); ox, oy = s.rnd.random() * 2, s.rnd.random() * 2
        for f in b.faces:
            f.smooth = False; n = f.normal; k = max(range(3), key=lambda i: abs(n[i])); a, c = [i for i in range(3) if i != k]
            for l in f.loops: l[uv].uv = (l.vert.co[a] * 2 + ox + 4, l.vert.co[c] * 2 + oy + 4)
        me = bpy.data.meshes.new(name); b.to_mesh(me); b.free()
        for k in solid.mats: me.materials.append(material(k))
        o = bpy.data.objects.new(name, me); s.col(col).objects.link(o); co = [v.co.copy() for v in me.vertices]; W = [{bone: 1.0}] * len(co) if isinstance(bone, str) else [bone(p) for p in co]; g = {}
        for i, w in enumerate(W):
            for k, x in w.items():
                if x > 0.004:
                    if k not in g: g[k] = o.vertex_groups.new(name=k)
                    g[k].add([i], x, 'REPLACE')
        s.parts.append(o); return o
    def tris(s, parts=None): return sum(len(o.data.polygons) for o in (parts or s.parts))
    def shade(s, parts=None, rays=22, reach=0.22, ground=False): # how much light reaches every corner, kept as a colour called AO
        parts = parts or s.parts; T = []; Vs = []; n = 0
        for o in parts: Vs += [v.co for v in o.data.vertices]; T += [[i + n for i in p.vertices] for p in o.data.polygons]; n += len(o.data.vertices)
        tree = BVHTree.FromPolygons(Vs, T); i = np.arange(rays) + 0.5; z = 1 - i / rays * 0.92; r = np.sqrt(1 - z * z); a = i * 2.39996; D = [V((r[j] * math.cos(a[j]), r[j] * math.sin(a[j]), z[j])) for j in range(rays)]; tot = sum(d.z for d in D)
        for o in parts:
            me = o.data; c = me.color_attributes.get('AO') or me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER'); seen = {}; out = np.ones((len(me.loops), 4), np.float32)
            for p in me.polygons:
                nr = p.normal; rot = nr.to_track_quat('Z', 'Y').to_matrix(); ce = p.center
                for li in p.loop_indices:
                    q = me.vertices[me.loops[li].vertex_index].co; key = (round(q.x, 3), round(q.y, 3), round(q.z, 3), round(nr.x, 1), round(nr.y, 1), round(nr.z, 1))
                    if key not in seen:
                        st = q.lerp(ce, 0.12) + nr * 0.0012; hit = 0.0
                        for d in D:
                            h = tree.ray_cast(st, rot @ d, reach)
                            if h[0] is not None: hit += d.z * (1 - h[3] / reach) ** 0.7
                        seen[key] = max(0.12, 1 - hit / tot * 1.15) ** 1.15
                    out[li, :3] = seen[key]
            c.data.foreach_set('color', out.ravel())
    # one mesh for the shapes, one for what glows, one for the screen; colours, roughness and metal are kept on the corners
    def merge(s, name, parts=None, rig=None, keep=('Cyan', 'Crystal', 'Red', 'Screen'), kinds=None, kind=None): # kinds, kind: another way to sort the materials into meshes (the enemies)
        parts = parts or s.parts; made = []; groups = {}; sort = kind
        for kind in (kinds or ('Surface', *keep)):
            P, F, C, U, S, W = [], [], [], [], [], []
            for o in parts:
                me = o.data; names = [m.name[3:] for m in me.materials]; gn = [g.name for g in o.vertex_groups]; ao = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['AO'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); mw = o.matrix_world
                for p in me.polygons:
                    k = names[p.material_index]
                    if (sort(k) if sort else 'Crystal' if k.startswith('Crystal') else 'Red' if k in ('Heat', 'RedDim', 'RedCore') else 'Cyan' if k in ('Lime', 'Violet') else k if k in keep else 'Surface') != kind: continue
                    L = LIB[k]; col = lin(L[0]); f = []
                    for li in p.loop_indices:
                        v = me.vertices[me.loops[li].vertex_index]; f.append(len(P)); P.append(mw @ v.co); a = ao[li, 0] if kind == 'Surface' else 1; C.append((col[0] * a, col[1] * a, col[2] * a, 1)); U.append(uv[li]); S.append((L[2], L[1]) if kind == 'Surface' else ((o.get('cell', 31) + 0.5) / 32, 0.5)); W.append([(gn[g.group], g.weight) for g in v.groups])
                    F.append(f)
            if not F: continue
            me = bpy.data.meshes.new(f'{name}_{kind}'); me.from_pydata(P, [], F); me.materials.append(s.out(kind)); u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.array(U, np.float32).ravel() if kind != 'Screen' else s.screen_uv(P, F)); u2 = me.uv_layers.new(name='Surf'); u2.data.foreach_set('uv', np.array(S, np.float32).ravel()); c = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); c.data.foreach_set('color', np.array(C, np.float32).ravel()); me.color_attributes.active_color = c; me.color_attributes.render_color_index = 0
            o = bpy.data.objects.new(f'{name}_{kind}', me); s.col('Export').objects.link(o); g = {}
            for i, w in enumerate(W):
                t = sum(x for _, x in w) or 1
                for k, x in w:
                    if k not in g: g[k] = o.vertex_groups.new(name=k)
                    g[k].add([i], x / t, 'REPLACE')
            if rig: o.parent = rig; m = o.modifiers.new('Rig', 'ARMATURE'); m.object = rig
            o.hide_render = True; made.append(o)
        return made
    def screen_uv(s, P, F): # the screen shows a picture: x across, y up, measured in the space it was drawn in
        A = np.array(P); u, v, o = s.screen; o = np.array(o); return np.stack([(A - o) @ np.array(u), (A - o) @ np.array(v)], 1).astype(np.float32).ravel()
    def out(s, kind):
        m = bpy.data.materials.get('DE_out_' + kind)
        if not m: m = bpy.data.materials.new('DE_out_' + kind); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'; m.node_tree.links.new(a.outputs[0], b.inputs['Base Color'])
        return m
    def check(s, parts=None): # faults that would show in the game
        bad = {}
        for o in parts or s.parts:
            me = o.data; seen = set(); dup = 0
            for p in me.polygons:
                k = tuple(sorted(p.vertices)); dup += k in seen; seen.add(k)
            sm = sum(p.use_smooth for p in me.polygons); nan = sum(not all(math.isfinite(x) for x in v.co) for v in me.vertices); vol = 0
            for p in me.polygons: a, b, c = (me.vertices[i].co for i in p.vertices); vol += a.dot(b.cross(c)) / 6
            if dup or sm or nan or vol < 0 or not o.vertex_groups: bad[o.name] = dict(double=dup, smooth=sm, broken=nan, inside_out=vol < 0)
        return bad

# ---------- rig ----------
def armature(kit, name, bones): # bones: name: (parent, head, tail)
    a = bpy.data.armatures.new(name); o = bpy.data.objects.new(name, a); kit.col('Runner_Rig').objects.link(o); w = bpy.context.window; was = w.scene if w else None
    if w: w.scene = kit.sc
    with bpy.context.temp_override(scene=kit.sc, view_layer=kit.sc.view_layers[0], active_object=o, object=o, selected_objects=[o]):
        kit.sc.view_layers[0].objects.active = o; bpy.ops.object.mode_set(mode='EDIT')
        for n, (p, h, t) in bones.items(): e = a.edit_bones.new(n); e.head = h; e.tail = t; e.roll = 0; e.parent = a.edit_bones[p] if p else None
        bpy.ops.object.mode_set(mode='OBJECT')
    a.display_type = 'STICK'; return o
def bind(kit, rig, parts=None):
    for o in parts or kit.parts: o.parent = rig; m = o.modifiers.new('Rig', 'ARMATURE'); m.object = rig

# ---------- review renders ----------
VIEWS = dict(front=(0, 0), back=(180, 0), left=(90, 0), right=(-90, 0), top=(0, 90), bottom=(0, -90), front34=(35, 14), rear34=(-145, 14)) # left: the character's left side
def studio(kit, ground=True, paper='#C9C1B6'):
    sc = kit.sc; sc.world = bpy.data.worlds.get('DE_Paper') or bpy.data.worlds.new('DE_Paper'); sc.world.use_nodes = True; bg = next((x for x in sc.world.node_tree.nodes if x.type == 'BACKGROUND'), None); bg.inputs[0].default_value = (*lin(paper), 1); bg.inputs[1].default_value = 0.75
    r = sc.render; r.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 24; r.image_settings.file_format = 'PNG'; r.film_transparent = False; sc.view_settings.view_transform = 'Standard'; c = kit.col('Reference_Objects')
    for n, e, rot, size in (('key', 3.4, (52, 0, 35), 2.0), ('rim', 2.2, (62, 0, 205), 1.0), ('fill', 0.8, (70, 0, -60), 6.0)): l = bpy.data.lights.new('DE_' + n, 'SUN'); l.energy = e; l.angle = math.radians(size); o = bpy.data.objects.new('DE_' + n, l); o.rotation_euler = [math.radians(x) for x in rot]; c.objects.link(o)
    cam = bpy.data.cameras.new('DE_cam'); o = bpy.data.objects.new('DE_cam', cam); c.objects.link(o); sc.camera = o; return o
def shot(kit, path, view='front', target=(0, 0, 0.93), size=2.05, res=(700, 1000), lens=None, dist=6):
    sc = kit.sc; cam = sc.camera; a, e = (math.radians(x) for x in (VIEWS[view] if isinstance(view, str) else view)); d = V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); cam.location = V(target) + d * dist; cam.rotation_euler = (math.pi / 2 - e, 0, a); cam.data.clip_start = 0.02
    if lens: cam.data.type = 'PERSP'; cam.data.lens = lens
    else: cam.data.type = 'ORTHO'; cam.data.ortho_scale = size
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; sc.render.filepath = path; bpy.ops.render.render(write_still=True, scene=sc.name)
def grid(paths, out, cols): # joins pictures into one sheet
    ims = [bpy.data.images.load(p, check_existing=False) for p in paths]; w, h = ims[0].size; rows = -(-len(ims) // cols); A = np.ones((rows * h, cols * w, 4), np.float32)
    for i, im in enumerate(ims): a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); r, c = rows - 1 - i // cols, i % cols; A[r * h:(r + 1) * h, c * w:(c + 1) * w] = a.reshape(h, w, 4); bpy.data.images.remove(im)
    t = bpy.data.images.new('grid', cols * w, rows * h); t.pixels.foreach_set(A.ravel()); t.filepath_raw = out; t.file_format = 'PNG'; t.save(); bpy.data.images.remove(t)

# ---------- files ----------
def export(kit, objs, path, clips=False):
    os.makedirs(os.path.dirname(path), exist_ok=True); w = bpy.context.window or bpy.context.window_manager.windows[0]; was = w.scene; w.scene = kit.sc; vl = kit.sc.view_layers[0]; w.view_layer = vl; vl.update()
    with bpy.context.temp_override(window=w):
        for o in kit.sc.collection.all_objects: o.select_set(False, view_layer=vl)
        for o in objs: o.hide_set(False, view_layer=vl); o.select_set(True, view_layer=vl)
        vl.objects.active = objs[0]
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, use_active_scene=True, export_apply=False, export_yup=True, export_normals=True, export_tangents=False, export_texcoords=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_skins=True, export_animations=bool(clips), **(dict(export_animation_mode='ACTIONS', export_force_sampling=True, export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False, export_frame_step=1, export_anim_single_armature=clips != 'nla') if clips else {}))
    w.scene = was; return os.path.getsize(path)
def save(kit, path): os.makedirs(os.path.dirname(path), exist_ok=True); bpy.data.libraries.write(path, {kit.sc}, fake_user=True, compress=True)
