# W02 to W06 from the Relics sheet. All of them point forward along +y with +z up; the middle of the gripping hand is the origin.
# Every weapon is a few named groups of shapes, so the game can move the parts: k.set[group] = shapes.
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))]
from kit import *
def pieces(k, name):
    k.set = getattr(k, 'set', {}); k.set.setdefault(name, []); n = [0]
    def add(s, cell=None): n[0] += 1; o = k.add(s, f'{name}_{n[0]}', name, name); k.set[name].append(o); (cell is not None) and o.__setitem__('cell', cell); return o
    return add
def slab(pts, h, mat='Ceramic', bevel=0.002, by=0.80, flat=0.55, put=lambda a, b, c: (a, b, c)): # a plate around the plane c = 0: thick in the middle, chamfered to its rim on both sides
    m = [sum(p[i] for p in pts) / len(pts) for i in (0, 1)]; return hull([put(*q) for x, y in pts for s in (-1, 1) for q in ((x, y, s * h * flat), (m[0] + (x - m[0]) * by, m[1] + (y - m[1]) * by, s * h))], mat, bevel)
def crystal(s, cuts, seed=1): # break the faces of a solid along straight lines and give every piece its own shade
    r = random.Random(seed)
    for co, no in cuts: s.line(co, no)
    s.b.normal_update(); ids = [s.idx(m) for m in ('Crystal', 'CrystalDeep', 'CrystalLight')]
    for f in s.b.faces: f.material_index = ids[r.choice((0, 0, 0, 1, 1, 2))]
    return s
def mark(add, o, u, v, r=0.013, w=0.0036, t=0.0009): # the four corners every relic carries
    o, u, v = V(o), V(u).normalized(), V(v).normalized(); n = u.cross(v)
    for a in (-1, 1):
        for b in (-1, 1):
            for p, q in (((r * 0.35, r), (r - w, r)), ((r - w, r), (r * 0.35, r))): add(hull([o + u * a * x + v * b * y + n * z for x in p for y in q for z in (-t, t)], 'Mark', 0))
def bars(add, o, u, v, n=3, w=0.0030, h=0.014, gap=0.0075):
    o, u, v = V(o), V(u).normalized(), V(v).normalized(); z = u.cross(v)
    for i in range(n): add(hull([o + u * (i * gap + a * w + b * 0.0016) + v * b * h + z * c for a in (0, 1) for b in (-0.5, 0.5) for c in (-0.0009, 0.0009)], 'Mark', 0))

def switchback(k):
    add = pieces(k, 'Switchback'); P = lambda s: (lambda a, b, c: (a * s, b + 0.034, c))
    for s in (-1, 1):
        p = P(s); add(slab([(0, 0.112), (0.070, 0.102), (0.102, 0.060), (0.055, 0.012), (0, 0.018)], 0.0150, 'Graphite', 0.0020, 0.9, 0.7, p)); add(slab([(0.050, 0.108), (0.244, -0.088), (0.198, -0.130), (0.040, 0.018)], 0.0150, 'Graphite', 0.0020, 0.88, 0.7, p)) # the dark body
        add(slab([(0, 0.130), (0.058, 0.120), (0.106, 0.070), (0.056, 0.026), (0, 0.040)], 0.0215, 'Ceramic', 0.0022, 0.84, 0.6, p)) # the pale middle
        add(slab([(0.080, 0.078), (0.120, 0.034), (0.236, -0.098), (0.204, -0.126), (0.058, 0.022)], 0.0200, 'Ceramic', 0.0022, 0.84, 0.6, p)); add(slab([(0.182, -0.004), (0.268, -0.098), (0.238, -0.114), (0.184, -0.052)], 0.0188, 'Ceramic', 0.0020, 0.82, 0.6, p))
        add(slab([(0.086, 0.104), (0.188, -0.006), (0.176, -0.040), (0.112, 0.036)], 0.0182, 'Graphite', 0.0016, 0.80, 0.7, p).inset('Carbon', lambda c, n: abs(n.z) > 0.95, 0.006, 0.0022))
        for i in range(2): add(box(p(0.128 + i * 0.052, -0.056 - i * 0.048, 0), (0.026, 0.010, 0.022), 'Graphite', 0.0012, rot=(0, 0, s * -0.74))) # blocks along the inner edge
        add(slab([(0.192, -0.104), (0.254, -0.080), (0.270, -0.110), (0.216, -0.144)], 0.0165, 'Graphite', 0.0018, 0.9, 0.75, p)) # the socket of the crystal
        t = hull([p(*q) for q in ((0.212, -0.128, 0.0095), (0.212, -0.128, -0.0095), (0.264, -0.098, 0.0095), (0.264, -0.098, -0.0095), (0.250, -0.146, 0.0160), (0.250, -0.146, -0.0160), (0.348, -0.262, 0))], 'Crystal', 0.0011)
        add(crystal(t, [(p(0.255, -0.150, 0), (s * 0.5, -1, 0.3)), (p(0.275, -0.175, 0), (s, -0.4, 0.5)), (p(0.290, -0.190, 0), (0.7 * s, -1, -0.4)), (p(0.260, -0.150, 0.004), (0.7 * s, 0.6, 0.8))], 3 + s), 20)
        add(slab([(0.052, 0.022), (0.072, 0.022), (0.074, -0.062), (0.054, -0.058)], 0.0135, 'Graphite', 0.0016, 0.9, 0.75, p))
    add(hull([P(1)(x, y, z) for x, y in ((0.040, 0.1285), (0.083, 0.1075), (0.036, 0.028), (0.000, 0.038)) for z in (-0.0226, 0.0226)], 'Orange', 0.0016)); add(hull([P(1)(x, y, z) for x, y in ((0.186, -0.066), (0.202, -0.052), (0.222, -0.076), (0.208, -0.090)) for z in (-0.0207, 0.0207)], 'Orange', 0.0010))
    add(cutbox((0, -0.010, 0), (0.112, 0.030, 0.027), 0.008, 'Carbon', 0.0012, axis=0))
    for i in range(6): add(cutbox((-0.040 + i * 0.016, -0.010, 0), (0.0095, 0.033, 0.030), 0.009, 'Rubber', 0.0010, axis=0))
    for z in (1, -1): mark(add, (-0.040, 0.112, z * 0.0212), (1, 0, 0), (0, z, 0), 0.0140, 0.0042, 0.0012); bars(add, (0.128, -0.002, z * 0.0200), (0.66, -0.75, 0), (0.75 * z, 0.66 * z, 0), 3, 0.0032, 0.0150, 0.0085)
    add(box((0, 0.0445, 0), (0.044, 0.010, 0.014), 'Cyan', 0), 21)

def breach(k):
    add = pieces(k, 'Breach'); kn = pieces(k, 'Knuckles')
    # the housing over the forearm: eight sides, dark at the back, with raised pale plates
    ring = lambda y, w, h, c, z=0.0: [(x * 1.0, y, z + q) for x, q in ((w - c, h), (w, h - c), (w, -h + c), (w - c, -h), (-w + c, -h), (-w, -h + c), (-w, h - c), (-w + c, h))]
    add(hull(ring(-0.300, 0.066, 0.064, 0.022) + ring(-0.262, 0.083, 0.082, 0.026), 'Graphite', 0.0025)); add(hull(ring(-0.262, 0.079, 0.078, 0.025) + ring(-0.080, 0.071, 0.066, 0.022), 'Graphite', 0.0025).inset('Carbon', lambda c, n: n.y > 0.9, 0.010, 0.004))
    add(hull([(x, y, z) for y, w, z0, z1 in ((-0.256, 0.058, 0.076, 0.093), (-0.085, 0.049, 0.062, 0.078)) for x, z in ((-w, z0), (w, z0), (-w * 0.86, z1), (w * 0.86, z1))], 'Ceramic', 0.0025))
    add(hull([(x, y, z) for y, w, z in ((-0.225, 0.030, 0.0915), (-0.150, 0.026, 0.0855)) for x in (-w, w) for z in (z - 0.004, z + 0.003)], 'Graphite', 0.0012))
    for i in range(3): add(box((0, -0.212 + i * 0.022, 0.0945 - i * 0.0018), (0.040, 0.010, 0.004), 'Carbon', 0.0008))
    for s in (-1, 1):
        add(hull([(s * x, y, z) for y, x0, x1, a in ((-0.258, 0.076, 0.094, 0.050), (-0.082, 0.066, 0.083, 0.041)) for x, z in ((x0, a * 1.15), (x0, -a), (x1, a * 0.9), (x1, -a * 0.75))], 'Ceramic', 0.0025))
        X = lambda y: 0.094 - (y + 0.258) * 0.0625
        for q in (((-0.086, -0.030), (-0.122, -0.032), (-0.172, 0.014), (-0.140, 0.036)), ((-0.172, 0.014), (-0.140, 0.036), (-0.256, 0.042), (-0.256, 0.022))): add(hull([(s * x, y, z) for y, z in q for x in (X(y) - 0.010, X(y) + 0.0022)], 'Orange', 0.0012))
        add(box((s * 0.079, -0.205, -0.056), (0.022, 0.080, 0.026), 'Graphite', 0.0022, rot=(0, 0, s * 0.06))); mark(add, (s * 0.0935, -0.222, -0.010), (0, s, 0), (0, 0, 1), 0.015, 0.0044, 0.0018)
        for i in range(3): add(box((s * 0.086, -0.226 + i * 0.022, -0.056), (0.010, 0.010, 0.016), 'Steel', 0.0010))
    add(hull([(x, y, z) for y, w in ((-0.250, 0.052), (-0.090, 0.044)) for x in (-w, w) for z in (-0.090, -0.070)], 'Graphite', 0.0025)); add(box((0, -0.170, -0.092), (0.050, 0.070, 0.008), 'Ceramic', 0.0016))
    # the wrist and the block the fingers grow out of
    add(cutbox((0, -0.066, 0), (0.118, 0.052, 0.108), 0.022, 'Carbon', 0.0020, axis=1)); add(hull([(x, y, z) for y, w, h in ((-0.058, 0.066, 0.056), (0.010, 0.080, 0.058)) for x in (-w, w) for z in (-h * 0.82, h * 0.82)] + [(x, -0.02, z) for x in (-0.055, 0.055) for z in (-0.062, 0.062)], 'Graphite', 0.0025))
    for i, x in enumerate((-0.0545, 0, 0.0545)):
        w = 0.0245; d = -0.004 * abs(i - 1)
        add(hull([(x + a * w * q, y + d, z) for a in (-1, 1) for y, z, q in ((-0.052, 0.052, 0.9), (-0.046, 0.076, 0.82), (0.022, 0.086, 0.86), (0.060, 0.074, 0.94), (0.066, 0.050, 0.98), (0.010, 0.044, 1.0))], 'Ceramic', 0.0022)) # the pale back of the finger
        add(hull([(x + a * w * 0.52, y + d, z) for a in (-1, 1) for y, z in ((-0.030, 0.0795), (0.006, 0.0850), (-0.030, 0.0840), (0.006, 0.0885))], 'Graphite' if i != 1 else 'Orange', 0.0010))
        add(hull([(x + a * w * q, y + d, z) for a in (-1, 1) for y, z, q in ((0.012, 0.046, 0.96), (0.070, 0.050, 0.90), (0.088, 0.018, 0.96), (0.086, -0.022, 0.96), (0.040, -0.026, 0.96), (0.020, 0.000, 0.96))], 'Graphite', 0.0026)); add(hull([(x + a * w * q, y + d, z) for a in (-1, 1) for y, z, q in ((0.036, -0.030, 0.94), (0.084, -0.030, 0.94), (0.078, -0.070, 0.90), (0.052, -0.084, 0.86), (0.010, -0.078, 0.90), (0.012, -0.046, 0.94))], 'Graphite', 0.0026)); add(box((x, 0.050 + d, -0.028), (0.036, 0.052, 0.010), 'Carbon', 0.0008))
        add(hull([(x + a * w * 0.86, y + d, z) for a in (-1, 1) for y, z in ((0.012, -0.050), (-0.040, -0.052), (-0.044, -0.076), (0.008, -0.084))], 'Graphite', 0.0022))
        kn(hull([(x + a * w * q, y + d, z) for a in (-1, 1) for y, z, q in ((0.064, 0.056, 0.98), (0.078, 0.058, 0.94), (0.066, 0.018, 1.0), (0.093, 0.022, 0.96))], 'Carbon', 0.0012))
        t = hull([(x + a * w * q, y + d, z) for a in (-1, 1) for y, z, q in ((0.074, 0.055, 0.82), (0.085, 0.0525, 0.70), (0.088, 0.0225, 0.86), (0.099, 0.0275, 0.74))], 'Crystal', 0.0010); kn(crystal(t, [((x, 0.09, 0.040), (0.5, 0.1, 1)), ((x + 0.004, 0.09, 0.036), (1, 0.1, -0.7)), ((x - 0.008, 0.09, 0.04), (1, 0, 0.35))], 11 + i), 20 + i)
    # the thumb lies across the front of the left side
    for q, m in ((((-0.062, -0.040, -0.006), (-0.106, -0.026, -0.010), (-0.100, 0.026, -0.022), (-0.074, 0.030, -0.018), (-0.066, -0.030, -0.052), (-0.102, -0.018, -0.052), (-0.096, 0.024, -0.060), (-0.074, 0.026, -0.058)), 'Ceramic'), (((-0.098, 0.020, -0.028), (-0.070, 0.026, -0.024), (-0.094, 0.022, -0.066), (-0.068, 0.026, -0.064), (-0.082, 0.078, -0.036), (-0.050, 0.084, -0.034), (-0.080, 0.076, -0.068), (-0.050, 0.082, -0.070)), 'Graphite'), (((-0.080, 0.074, -0.038), (-0.066, 0.100, -0.040), (-0.030, 0.108, -0.042), (-0.026, 0.092, -0.040), (-0.078, 0.074, -0.068), (-0.064, 0.098, -0.070), (-0.030, 0.106, -0.070), (-0.026, 0.092, -0.070)), 'Ceramic')): add(hull(q, m, 0.0022))
    for n, s in (('PanelL', -1), ('PanelR', 1)): # plates that fold out before a heavy blow; they lie against the housing
        p = pieces(k, n); p(hull([(s * x, y, z) for x, y, z in ((0.087, -0.088, 0.044), (0.101, -0.084, 0.032), (0.080, 0.000, 0.040), (0.095, -0.004, 0.030), (0.087, -0.088, -0.030), (0.101, -0.084, -0.020), (0.080, -0.012, -0.030), (0.095, -0.014, -0.020))], 'Ceramic', 0.0020)); p(hull([(s * x, y, z) for x in (0.094, 0.1015) for y, z in ((-0.066, 0.026), (-0.050, 0.026), (-0.038, -0.018), (-0.054, -0.018))], 'Orange', 0.0010)); p(box((s * 0.088, -0.090, 0.004), (0.012, 0.016, 0.040), 'Steel', 0.0014))

ENDS = (-0.158, 0.545, -0.469) # where the string of the Thread is fixed: how far back, how high, how low
def thread(k):
    side = lambda s: (lambda a, b, c: (c, a, b * (1 if s > 0 else -0.86))); add = pieces(k, 'Thread') # the lower half is shorter
    # the handle: a narrow pale spine with a dark grip
    add(hull([(x * q, y, z) for x in (-0.013, 0.013) for y, z, q in ((-0.013, -0.052, 1), (0.018, -0.052, 1), (0.020, 0.052, 1), (-0.012, 0.052, 1))], 'Rubber', 0.0022))
    for i in range(5): add(box((0, 0.003, -0.040 + i * 0.020), (0.031, 0.037, 0.010), 'Carbon', 0.0012, rot=(0.12, 0, 0)))
    for s in (-1, 1): p = side(s); add(slab([(-0.014, 0.050), (0.026, 0.050), (0.040, 0.090), (0.034, 0.128), (0.006, 0.120), (-0.004, 0.088)], 0.0150, 'Ceramic', 0.0018, 0.84, 0.6, p)); add(slab([(0.002, 0.100), (0.024, 0.104), (0.030, 0.150), (0.010, 0.150)], 0.0095, 'Steel', 0.0012, 0.9, 0.8, p))
    add(slab([(0.018, -0.026), (0.034, -0.018), (0.034, 0.018), (0.018, 0.026)], 0.0125, 'Orange', 0.0014, 0.84, 0.6, lambda a, b, c: (c, a, b)))
    for s in (-1, 1): # the frame the bolt is sighted through
        add(box((s * 0.023, 0.026, 0.082), (0.004, 0.010, 0.034), 'Graphite', 0.0008)); add(box((s * 0.017, 0.026, 0.099), (0.012, 0.010, 0.004), 'Graphite', 0.0006))
    for n, s in (('Upper', 1), ('Lower', -1)):
        p = side(s); L = pieces(k, n)
        L(slab([(0.000, 0.140), (0.050, 0.132), (0.078, 0.230), (0.060, 0.330), (0.010, 0.318), (0.018, 0.226)], 0.0160, 'Graphite', 0.0020, 0.86, 0.7, p)); L(slab([(0.056, 0.296), (0.040, 0.345), (-0.014, 0.440), (-0.062, 0.440), (-0.030, 0.336), (0.006, 0.290)], 0.0145, 'Graphite', 0.0020, 0.86, 0.7, p)); L(slab([(-0.014, 0.420), (-0.040, 0.470), (-0.140, 0.566), (-0.164, 0.535), (-0.110, 0.462), (-0.056, 0.410)], 0.0120, 'Graphite', 0.0016, 0.84, 0.7, p))
        L(slab([(0.030, 0.112), (0.070, 0.130), (0.122, 0.236), (0.100, 0.276), (0.052, 0.226)], 0.0210, 'Ceramic', 0.0022, 0.80, 0.55, p)); L(slab([(0.098, 0.236), (0.118, 0.252), (0.092, 0.350), (0.040, 0.408), (0.034, 0.356), (0.060, 0.296)], 0.0200, 'Ceramic', 0.0020, 0.80, 0.55, p)); L(slab([(0.056, 0.366), (0.052, 0.398), (-0.012, 0.476), (-0.072, 0.500), (-0.058, 0.452), (-0.006, 0.404)], 0.0175, 'Ceramic', 0.0018, 0.80, 0.55, p))
        L(slab([(-0.052, 0.468), (-0.098, 0.556), (-0.222, 0.640), (-0.150, 0.556), (-0.098, 0.478)], 0.0140, 'Steel' if s > 0 else 'Ceramic', 0.0016, 0.78, 0.55, p))
        L(hull([p(a, b, c) for a, b in ((0.054, 0.136), (0.074, 0.142), (0.099, 0.192), (0.076, 0.190)) for c in (-0.0216, 0.0216)], 'Orange', 0.0012)); L(hull([p(a, b, c) for a, b in (((-0.022, 0.462), (0.004, 0.462), (-0.050, 0.518), (-0.082, 0.520)) if s > 0 else ((-0.062, 0.480), (-0.034, 0.500), (-0.112, 0.590), (-0.140, 0.572))) for c in (-0.0168, 0.0168)], 'Orange', 0.0012))
        t = slab([(0.012, 0.192), (0.034, 0.186), (0.046, 0.240), (0.030, 0.306), (-0.020, 0.312), (-0.036, 0.262)], 0.0150, 'Crystal', 0.0012, 0.72, 0.4, p); L(crystal(t, [(p(0.010, 0.245, 0), p(0.3, 1, 0.2)), (p(0.008, 0.245, 0), p(1, -0.4, 0.3)), (p(0.00, 0.270, 0), p(-0.5, 1, 0.1))], 5 + s), 22 if s > 0 else 23)
        L(slab([(-0.138, 0.520), (-0.168, 0.542), (-0.168, 0.568), (-0.138, 0.562)], 0.0145, 'Carbon', 0.0012, 0.9, 0.8, p)); L(box(p(-0.160, 0.545, 0), (0.014, 0.018, 0.022), 'Cyan', 0), 24)
        for c in (-1, 1): mark(L, p(0.074, 0.318, c * 0.0197), (0, c * 0.35, s * 0.94), (0, -0.94, s * c * 0.35), 0.0125, 0.0038, 0.0014)
    add = pieces(k, 'String'); add(hull([(x, ENDS[0] + y, z) for x in (-0.0014, 0.0014) for y in (-0.0014, 0.0014) for z in ENDS[1:]], 'Cyan', 0), 25)

def splitter(k):
    add = pieces(k, 'Splitter'); s_ = lambda a, b, c: (c, a, b) # a: across the blade, b: along it, c: through it
    add(cutbox((0, 0, -0.014), (0.027, 0.034, 0.170), 0.008, 'Carbon', 0.0014)) # the grip
    for i in range(6): add(cutbox((0, 0, -0.084 + i * 0.0250), (0.032, 0.039, 0.0185), 0.0095, 'Graphite', 0.0016))
    add(hull([(x * q, y * q, z) for x in (-0.024, 0.024) for y in (-0.029, 0.029) for z, q in ((-0.146, 0.82), (-0.136, 1), (-0.110, 1), (-0.102, 0.8))], 'Ceramic', 0.0022)); add(hull([(x, y, z) for x in (-0.0252, 0.0252) for y, z in ((-0.0302, -0.136), (0.004, -0.136), (-0.010, -0.112), (-0.0302, -0.112))], 'Orange', 0.0012)); add(box((0, 0, -0.149), (0.022, 0.028, 0.008), 'Graphite', 0.0014))
    # the guard: dark block, two pale arms of different length, long pale plates that hold the blade
    add(hull([s_(a * y, z, c * x) for a in (-1, 1) for c in (-1, 1) for y, z, x in ((0.044, 0.064, 0.022), (0.060, 0.080, 0.026), (0.062, 0.128, 0.026), (0.046, 0.150, 0.022))], 'Graphite', 0.0026))
    for a, l, h in ((1, 0.116, 0.052), (-1, 0.104, 0.044)):
        add(hull([s_(a * y, z, c * x) for c in (-1, 1) for y, z, x in ((0.050, 0.076, 0.020), (l - 0.018, 0.078, 0.022), (l, 0.090, 0.018), (l, 0.090 + h, 0.018), (l - 0.020, 0.100 + h, 0.022), (l - 0.036, 0.116, 0.022), (0.050, 0.114, 0.020))], 'Ceramic', 0.0024)); add(hull([s_(a * y, z, c * 0.0245) for c in (-1, 1) for y, z in ((0.066, 0.084), (0.080, 0.084), (0.080, 0.108), (0.066, 0.108))], 'Graphite', 0.0010))
        add(hull([s_(a * y, z, c * x) for c in (-1, 1) for y, z, x in ((0.044, 0.130, 0.022), (0.074, 0.140, 0.020), (0.080, 0.196, 0.018), (0.062, 0.238, 0.015), (0.056, 0.180, 0.020))], 'Graphite', 0.0020)); add(hull([s_(a * y, z, c * x) for c in (-1, 1) for y, z, x in ((0.058, 0.150, 0.024), (0.078, 0.158, 0.022), (0.078, 0.190, 0.021), (0.060, 0.206, 0.022))], 'Ceramic' if a > 0 else 'Orange', 0.0014))
    for c in (-1, 1):
        q = lambda a, b, h: (c * h, a, b)
        add(hull([q(*p) for p in ((-0.040, 0.060, 0.020), (0.040, 0.060, 0.020), (-0.050, 0.120, 0.022), (0.052, 0.116, 0.022), (0.034, 0.190, 0.020), (0.004, 0.272, 0.018), (-0.014, 0.268, 0.018), (-0.038, 0.180, 0.020), (-0.030, 0.070, 0.033), (0.030, 0.070, 0.033), (-0.036, 0.122, 0.037), (0.038, 0.118, 0.037), (0.022, 0.186, 0.033), (-0.002, 0.250, 0.026), (-0.026, 0.178, 0.033))], 'Ceramic', 0.0024))
        add(hull([q(*p) for p in ((-0.040, 0.074, 0.0338), (-0.022, 0.066, 0.0342), (0.040, 0.112, 0.0376), (0.034, 0.132, 0.0372), (-0.040, 0.074, 0.028), (-0.022, 0.066, 0.028), (0.040, 0.112, 0.028), (0.034, 0.132, 0.028))], 'Orange', 0.0010)); mark(add, (c * 0.0352, -0.004, 0.158), (0, c, 0), (0, 0, 1), 0.0125, 0.0038, 0.0022)
        for a in (-1, 1): add(box((c * 0.029, a * 0.040, 0.098), (0.012, 0.012, 0.018), 'Steel', 0.0012))
    # the blade: straight sides, a ridge that is not in the middle, a slanting end
    b = pieces(k, 'Blade'); E = [(-0.058, 0.150), (0.058, 0.150), (0.058, 0.800), (-0.058, 0.925)]; R = [(0.012, 0.150), (0.012, 0.822)]
    t = hull([s_(a, z, c) for a, z in E for c in (-0.0035, 0.0035)] + [s_(a, z, c) for a, z in R for c in (-0.0155, 0.0155)] + [s_(-0.022, z, c) for z in (0.150, 0.862) for c in (-0.0145, 0.0145)], 'Crystal', 0.0016); r = random.Random(9); cuts = [((0, 0, z), (0, r.uniform(-1.1, 1.1), 1)) for z in (0.24, 0.31, 0.37, 0.45, 0.52, 0.58, 0.66, 0.72, 0.79)] + [((0, r.uniform(-0.03, 0.03), z), (0, 1, r.uniform(-0.5, 0.5))) for z in (0.28, 0.50, 0.70)]; b(crystal(t, cuts, 4), 20)

def anchor(k, copies=True):
    add = pieces(k, 'Grip') # what stays in the hand
    add(hull([(x, y, z) for x in (-0.014, 0.014) for y, z in ((-0.018, -0.052), (0.016, -0.052), (0.022, 0.040), (-0.014, 0.040))], 'Rubber', 0.0026))
    for i in range(4): add(box((0, 0.002 + i * 0.0012, -0.040 + i * 0.020), (0.032, 0.040, 0.011), 'Carbon', 0.0014))
    add(box((0, -0.002, -0.062), (0.036, 0.046, 0.016), 'Ceramic', 0.0020)); add(hull([(x, y, z) for y, w, a, b in ((-0.074, 0.024, 0.050, 0.092), (-0.050, 0.032, 0.040, 0.104), (0.066, 0.032, 0.042, 0.104), (0.086, 0.026, 0.050, 0.096)) for x in (-w, w) for z in (a, b)], 'Graphite', 0.0026))
    add(hull([(x, y, z) for y, w, z in ((-0.056, 0.024, 0.100), (0.056, 0.028, 0.100), (-0.046, 0.018, 0.116), (0.044, 0.021, 0.116)) for x in (-w, w)], 'Ceramic', 0.0020)); add(box((0, -0.018, 0.1165), (0.040, 0.014, 0.004), 'Orange', 0.0008))
    for s in (-1, 1): add(hull([(s * x, y, z) for x in (0.030, 0.0385) for y, z in ((-0.044, 0.052), (0.050, 0.052), (0.060, 0.074), (0.040, 0.094), (-0.044, 0.094))], 'Ceramic', 0.0016)); mark(add, (s * 0.0392, 0.000, 0.073), (0, s, 0), (0, 0, 1), 0.0110, 0.0034, 0.0012); add(box((s * 0.022, 0.026, 0.030), (0.006, 0.030, 0.020), 'Steel', 0.0010))
    for i in range(3): add(box((0, -0.0745, 0.058 + i * 0.013), (0.030, 0.004, 0.006), 'Cyan', 0), 4 + i)
    M0 = M.Translation((0, 0.150, 0.073)) # the head that flies: its middle
    with k.at(M0):
        h = pieces(k, 'Head'); hexa = lambda y, r, r2=None: [(math.sin(a) * q, y, math.cos(a) * q) for i in range(6) for a in (math.radians(i * 60 + d) for d in (-14, 14)) for q in ((r if i % 2 == 0 else (r2 or r)),)]
        h(hull(hexa(-0.060, 0.030) + hexa(-0.052, 0.036) + hexa(0.026, 0.040, 0.036) + hexa(0.040, 0.028), 'Graphite', 0.0022))
        for i in range(3):
            with k.at(M.Rotation(math.radians(60 + i * 120), 4, 'Y')): h(hull([(x, y, z) for y, w, z0, z1 in ((-0.062, 0.017, 0.030, 0.038), (-0.050, 0.021, 0.030, 0.047), (0.020, 0.025, 0.030, 0.049), (0.034, 0.020, 0.030, 0.040)) for x in (-w, w) for z in (z0, z1)], 'Ceramic', 0.0020)); mark(h, (0, -0.014, 0.0486), (1, 0, 0), (0, -1, 0), 0.0100, 0.0032, 0.0014)
            with k.at(M.Rotation(math.radians(i * 120), 4, 'Y')): h(box((0, -0.054, 0.040), (0.020, 0.022, 0.014), 'Graphite', 0.0016)); h(box((0, 0.006, 0.044), (0.030, 0.034, 0.018), 'Graphite', 0.0018))
        t = hull([(math.sin(a) * r, y, math.cos(a) * r) for y, r in ((0.036, 0.020), (0.080, 0.024), (0.096, 0.014)) for a in (math.radians(i * 60 + 10) for i in range(6))] + [(0.004, 0.118, -0.003)], 'Crystal', 0.0010); h(crystal(t, [((0, 0.070, 0), (0.4, 1, 0.3)), ((0, 0.085, 0), (-0.5, 1, 0.2)), ((0.004, 0.07, 0), (1, 0.3, 0.2))], 6), 20); h(box((0, -0.064, 0), (0.026, 0.010, 0.026), 'Cyan', 0), 21)
    # one claw, reaching out along +z from its hinge; the game places it three times
    def claw(c):
        c(hull([(x, y, z) for x in (-0.0125, 0.0125) for y, z in ((-0.012, -0.006), (0.016, -0.006), (0.014, 0.052), (-0.016, 0.050))], 'Ceramic', 0.0018)); c(box((0, 0.001, 0.0), (0.034, 0.020, 0.016), 'Steel', 0.0014)); c(box((0, -0.004, 0.044), (0.031, 0.026, 0.016), 'Graphite', 0.0016)); s = lambda a, b, h: (h * 1.35, a, b * 1.04)
        c(slab([(-0.022, 0.044), (-0.030, 0.062), (-0.006, 0.092), (0.046, 0.092), (0.098, 0.074), (0.070, 0.064), (0.022, 0.052)], 0.0150, 'Graphite', 0.0022, 0.86, 0.7, s)); c(slab([(0.066, 0.080), (0.076, 0.062), (0.104, 0.058), (0.192, 0.026), (0.110, 0.088)], 0.0120, 'Graphite', 0.0018, 0.80, 0.6, s))
        c(slab([(-0.032, 0.066), (-0.020, 0.096), (0.016, 0.112), (0.026, 0.092), (-0.004, 0.074)], 0.0185, 'Ceramic', 0.0020, 0.82, 0.6, s)); c(slab([(0.012, 0.112), (0.058, 0.108), (0.074, 0.092), (0.050, 0.080), (0.018, 0.090)], 0.0185, 'Ceramic', 0.0020, 0.82, 0.6, s)); c(slab([(0.064, 0.106), (0.112, 0.090), (0.206, 0.018), (0.112, 0.072), (0.074, 0.088)], 0.0140, 'Ceramic', 0.0018, 0.78, 0.55, s)); c(hull([s(a, b, h) for a, b in ((0.014, 0.1135), (0.034, 0.1125), (0.052, 0.082), (0.030, 0.086)) for h in (-0.0196, 0.0196)], 'Orange', 0.0012))
        t = hull([s(a, b, h) for a, b in ((0.016, 0.054), (0.030, 0.046), (0.074, 0.054), (0.108, 0.048), (0.104, 0.062), (0.066, 0.068)) for h in (-0.0065, 0.0065)], 'Crystal', 0.0010); c(crystal(t, [((0, 0.05, 0.05), (0.1, 1, 0.4)), ((0, 0.08, 0.05), (0.2, 1, -0.5))], 8), 22)
    H = (0.012, 0.036) # the hinge: forward and out from the middle of the head
    for i in range(3 if copies else 1):
        with k.at(M0 @ M.Rotation(math.radians(i * 120), 4, 'Y') @ M.Translation((0, *H))): claw(pieces(k, 'Claw' if i == 0 else 'Copy'))

    m = pieces(k, 'Mount') # the point on a wall that the Anchor can pull towards. The wall is the plane y = 0, the passage lies at -y
    m(hull([(x * q, y, z * q) for y, q in ((0.0, 1), (-0.05, 1), (-0.08, 0.88)) for x, z in ((-0.17, 0.30), (0.17, 0.30), (0.30, 0.17), (0.30, -0.17), (0.17, -0.30), (-0.17, -0.30), (-0.30, -0.17), (-0.30, 0.17))], 'Graphite', 0.007).inset('Carbon', lambda c, n: n.y < -0.95, 0.05, 0.02))
    for a in (-1, 1):
        for b in (-1, 1): m(box((a * 0.185, -0.085, b * 0.225), (0.13, 0.06, 0.05), 'Ceramic', 0.006)); m(box((a * 0.225, -0.085, b * 0.170), (0.05, 0.06, 0.13), 'Ceramic', 0.006))
    for s in (-1, 1): m(box((s * 0.115, -0.13, 0), (0.05, 0.18, 0.09), 'Steel', 0.006)); m(box((s * 0.115, -0.215, 0), (0.054, 0.03, 0.094), 'Orange', 0.004))
    m(cutbox((0, -0.19, 0), (0.24, 0.055, 0.055), 0.014, 'Steel', 0.004, axis=0)); m(box((0, -0.075, 0), (0.12, 0.03, 0.12), 'Cyan', 0), 23)

MAKE = dict(switchback=switchback, breach=breach, thread=thread, splitter=splitter, anchor=anchor)
FRAME = dict(switchback=((0, -0.03, 0), 0.78), breach=((0, -0.10, 0), 0.50), thread=((0, -0.04, 0.04), 1.66), splitter=((0, 0, 0.39), 1.52), anchor=((0, 0.10, 0.07), 0.56)) # what a picture has to show
def build(name, scene=None): k = Kit(scene or 'DEAD_END_' + name.upper()); k.set = {}; MAKE[name](k); return k
