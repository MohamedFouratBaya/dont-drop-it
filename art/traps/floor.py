# T01 to T06, the floor traps: Needle Bed, Drop Tile, Vise, Kick Plate, Tar Grid and Heat Seam.
# The passage is 3.5 m wide and runs along y. The floor is z = 0 and the game cuts a hole in it, so shafts really go down.
# Every trap is a slab in the floor (its middle is 0, 0) and a control panel that stands against a wall. The panel is made for the wall at y = 1.75; the game turns it.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
KINDS = ('spikes', 'drop', 'vise', 'kick', 'tar', 'flame')
HOLE = dict(spikes=(1.32, 1.22), drop=(1.32, 1.22), kick=(1.24, 1.16), tar=(1.32, 1.22), flame=(1.32, 1.22)) # half the size of the opening
OUTER = (1.66, 1.56); B = 't'; C = 'Traps'
def cut(P, x0, x1, y0, y1): # keep what lies inside a rectangle
    for ax, lim, sg in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        Q = []
        for a, c in zip(P, P[1:] + P[:1]):
            i, o = (a[ax] - lim) * sg >= 0, (c[ax] - lim) * sg >= 0
            if i: Q.append(a)
            if i != o: t = (lim - a[ax]) / (c[ax] - a[ax]); Q.append((a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t))
        P = Q
        if len(P) < 3: return None
    return P
def within(P, K): # keep what lies inside a shape without dents, its corners given against the clock
    for a, b in zip(K, K[1:] + K[:1]):
        side = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); Q = []
        for p, q in zip(P, P[1:] + P[:1]):
            i, o = side(p), side(q)
            if i >= 0: Q.append(p)
            if (i >= 0) != (o >= 0): t = i / (i - o); Q.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        P = Q
        if len(P) < 3: return None
    return P
def stripes(k, name, o, u, v, w, h, step=0.20, thick=0.004, mat='Yellow'): # slanted bars inside a rectangle w by h that starts at o
    i = 0; x = -h
    while x < w:
        P = cut([(x, 0), (x + step * 0.52, 0), (x + step * 0.52 + h, h), (x + h, h)], 0, w, 0, h)
        if P: k.add(prism(P, o, u, v, thick, mat), f'{name}{i}', B, C)
        x += step; i += 1
def rim(k, n, hx, hy): # worn blocks around the opening
    X, Y = OUTER; r = k.rnd; xs = [-X, -0.92, -0.05, 0.80, X]; i = 0
    for s in (1, -1):
        for a, b in zip(xs, xs[1:]):
            z = 0.026 + r.random() * 0.012; y0, y1 = sorted((s * (hy + 0.004), s * Y)); k.add(box(((a + b) / 2, (y0 + y1) / 2, z / 2 - 0.06), (b - a - 0.012, y1 - y0, z + 0.12), 'ConcreteDark', 0.010), f'{n}_rim{i}', B, C); i += 1
            if a == -X or b == X: w = 0.52; x0 = a + 0.10 if a == -X else b - 0.10 - w; stripes(k, f'{n}_mark{i}', (x0, y0 + 0.05, z), (1, 0, 0), (0, 1, 0), w, y1 - y0 - 0.10)
        ys = [-hy, -0.36 + 0.1 * s, 0.42, hy]
        for a, b in zip(ys, ys[1:]): z = 0.022 + r.random() * 0.016; x0, x1 = sorted((s * (hx + 0.004), s * X)); k.add(box(((x0 + x1) / 2, (a + b) / 2, z / 2 - 0.06), (x1 - x0, b - a - 0.012, z + 0.12), 'ConcreteDark', 0.010), f'{n}_rim{i}', B, C); i += 1
def shaft(k, n, hx, hy, deep, mat='Carbon', floor='Mark'):
    t = 0.05
    for s in (1, -1): k.add(box((s * (hx + t / 2), 0, -deep / 2 - 0.02), (t, hy * 2 + t * 2, deep), mat, 0), f'{n}_sideX{s}', B, C); k.add(box((0, s * (hy + t / 2), -deep / 2 - 0.02), (hx * 2, t, deep), mat, 0), f'{n}_sideY{s}', B, C)
    k.add(box((0, 0, -deep - 0.04), (hx * 2 + 0.1, hy * 2 + 0.1, 0.04), floor, 0), f'{n}_bottom', B, C)
def lamp(k, solid, name, cell): o = k.add(solid, name, B, C); o['cell'] = cell; return o

# ---------- the control panel ----------
BOX = (1.12, 1.39, 0.98) # the middle of the white box
def cross(k, o, u, v, a, w, name): # the black X on any side
    for i, s in enumerate((1, -1)): k.add(prism([(a - w, s * (a + w) - s * 0), (a + w, s * (a - w)), (-a + w, s * (-a - w)), (-a - w, s * (-a + w))] if s > 0 else [(-a - w, a - w), (-a + w, a + w), (a + w, -a + w), (a - w, -a - w)], o, u, v, 0.0016 + i * 0.0004, 'Mark'), f'{name}{i}', B, C)
def white(k, broken=False):
    x, y, z = BOX
    if not broken:
        k.add(cutbox((x, y, z), (0.25, 0.13, 0.36), 0.018, 'White', 0.007, axis=1), 'box', B, C); cross(k, (x, y - 0.0652, z - 0.01), (1, 0, 0), (0, 0, 1), 0.058, 0.016, 'box_x')
        for s in (1, -1): cross(k, (x + s * 0.1252, y, z - 0.01), (0, s, 0), (0, 0, 1), 0.036, 0.011, f'box_y{s}')
        lamp(k, box((x, y - 0.005, z + 0.215), (0.21, 0.11, 0.055), 'Red', 0), 'box_lamp', 16)
    else:
        k.add(hull([(x + a, y + 0.06, z + b) for a, b in ((-0.12, -0.18), (0.12, -0.17), (0.12, -0.03), (0.02, 0.04), (-0.12, -0.05))] + [(x + a, y - 0.05, z + b) for a, b in ((-0.115, -0.17), (0.11, -0.16), (0.11, -0.05), (-0.11, -0.08))], 'White', 0.005), 'rest', B, C)
        k.add(hull([(x + a, y + 0.06, z + b) for a, b in ((-0.12, 0.18), (-0.02, 0.175), (-0.07, 0.07), (-0.12, 0.04))] + [(x + a, y - 0.03, z + b) for a, b in ((-0.115, 0.17), (-0.04, 0.165), (-0.112, 0.06))], 'White', 0.005), 'rest2', B, C)
        for i, (a, d) in enumerate(((0.05, 0.10), (0.08, 0.05), (0.02, 0.13))): k.add(strap([(x + a, y + 0.06, z + d + 0.05), (x + a + 0.012, y - 0.03, z + d), (x + a - 0.01, y - 0.06, z + d - 0.05)], 0.010, 0.008, (1, 0, 0), 'Orange' if i == 1 else 'Carbon', 0.001), f'wire{i}', B, C)
        k.add(box((x, y + 0.02, z + 0.215), (0.21, 0.07, 0.05), 'Carbon', 0.003), 'dead_lamp', B, C)
def zig(x, s=1, w=0.075): L = [(x, -0.26), (x - 0.07, -0.13), (x + 0.03, 0.0), (x - 0.05, 0.13), (x + 0.03, 0.26)]; return L + [(a + w, b) for a, b in L[::-1]]
def arrow(s, w=0.055, a=0.10, b=0.42): return [(s * a, -w), (s * (b - 0.15), -w), (s * (b - 0.15), -0.13), (s * b, 0), (s * (b - 0.15), 0.13), (s * (b - 0.15), w), (s * a, w)]
SIGNS = dict(
    spikes=[[(x - 0.16, -0.2), (x, -0.2), (x + 0.16, 0.2), (x, 0.2)] for x in (-0.10, 0.17)],
    drop=[[(-0.27, -0.33), (-0.235, -0.33), (-0.235, 0.33), (-0.27, 0.33)], [(0.235, -0.33), (0.27, -0.33), (0.27, 0.33), (0.235, 0.33)], [(-0.235, -0.33), (0.235, -0.33), (0.235, -0.295), (-0.235, -0.295)], [(-0.235, 0.295), (0.235, 0.295), (0.235, 0.33), (-0.235, 0.33)], [(-0.05, 0.2), (-0.05, -0.04), (-0.13, -0.04), (0, -0.2), (0.13, -0.04), (0.05, -0.04), (0.05, 0.2)]],
    vise=[arrow(-1), arrow(1), [(-0.018, -0.2), (0.018, -0.2), (0.018, 0.2), (-0.018, 0.2)]],
    kick=[[(x, -0.18), (x + 0.11, -0.18), (x + 0.22, 0), (x + 0.11, 0.18), (x, 0.18), (x + 0.11, 0)] for x in (-0.33, -0.12, 0.09)],
    tar=[[(-0.36, -0.2), (-0.41, -0.06), (-0.22, -0.10), (-0.26, 0.13), (-0.09, -0.04), (0.01, 0.27), (0.09, -0.03), (0.25, 0.15), (0.21, -0.09), (0.41, -0.03), (0.34, -0.2)]],
    flame=[zig(-0.23), zig(-0.04), zig(0.15)])
def panel(k, kind):
    n = 'panel_' + kind; x, y, z = BOX; low = kind == 'vise'; r = k.rnd
    # the narrow block that carries the white box, with its pipe, its hood and the post below it
    k.add(cutbox((1.12, 1.645, 0.69), (0.52, 0.21, 1.38), 0.03, 'ConcreteDark', 0.012), n + '_block', B, C); k.add(box((1.12, 1.60, 1.42), (0.54, 0.30, 0.10), 'Concrete', 0.012), n + '_top', B, C); k.add(box((1.12, 1.60, 0.13), (0.54, 0.30, 0.26), 'ConcreteDark', 0.012), n + '_foot', B, C)
    k.add(box((x, 1.47, z), (0.17, 0.16, 0.30), 'Graphite', 0.004), n + '_mount', B, C); k.add(box((x, 1.43, z + 0.275), (0.31, 0.26, 0.055), 'Concrete', 0.008), n + '_hood', B, C); k.add(box((x, 1.46, 0.51), (0.055, 0.05, 0.58), 'Steel', 0.005), n + '_post', B, C)
    for a, b, i in (((0.905, 1.515, 1.03), (0.045, 0.05, 0.66), 0), ((0.945, 1.515, 0.72), (0.12, 0.05, 0.045), 1), ((0.945, 1.515, 1.34), (0.12, 0.05, 0.045), 2)): k.add(box(a, b, 'Steel', 0.004), f'{n}_pipe{i}', B, C)
    if low: # the jaws take the wall, so the sign hangs above them
        k.add(cutbox((0, 1.715, 1.86), (1.10, 0.07, 0.56), 0.06, 'ConcreteDark', 0.010, axis=1), n + '_plate', B, C); at = (0, 1.679, 1.86)
        for a in (-0.49, 0.49): k.add(box((a, 1.672, 1.86), (0.035, 0.03, 0.10), 'Steel', 0.004), f'{n}_bolt{a > 0}', B, C)
    else:
        k.add(hull([(a, b, c) for b in (1.46, 1.75) for a, c in ((-0.92, 0), (0.80, 0), (0.80, 1.62), (-0.92, 1.62))], 'ConcreteDark', 0.016), n + '_main', B, C); k.add(box((-0.06, 1.60, 1.665), (1.76, 0.32, 0.085), 'Concrete', 0.014), n + '_cap', B, C)
        k.add(hull([(a, b, c) for b in (1.54, 1.75) for a, c in ((-1.34, 0), (-0.93, 0), (-0.93, 1.42), (-1.02, 1.42), (-1.34, 1.06))], 'ConcreteDark', 0.014), n + '_shoulder', B, C); at = (-0.06, 1.458, 1.06)
        for a in (-0.40, 0.34): k.add(box((a, 1.4595, 0.36), (0.012, 0.005, 0.72), 'Mark', 0), f'{n}_seam{a > 0}', B, C)
        k.add(box((-0.06, 1.445, 0.10), (1.74, 0.05, 0.20), 'ConcreteDark', 0.012), n + '_skirt', B, C)
    for i, P in enumerate(SIGNS[kind]): k.add(prism(P, at, (1, 0, 0), (0, 0, 1), 0.004, 'Yellow' if kind == 'spikes' else 'Sign'), f'{n}_sign{i}', B, C)

# ---------- 01 Needle Bed ----------
ROWS = [-0.96, -0.48, 0, 0.48, 0.96]
def needles(k):
    hx, hy = HOLE['spikes']; rim(k, 'bed', hx, hy); shaft(k, 'bed', hx, hy, 1.32)
    for i, y in enumerate((-1.165, -0.72, -0.24, 0.24, 0.72, 1.165)): w = 0.11 if abs(y) > 1 else 0.17; k.add(box((0, y, -0.05), (hx * 2, w, 0.10), 'Steel' if i % 2 else 'Graphite', 0.008), f'bed_strip{i}', B, C)
    for i, y in enumerate(ROWS):
        for s in (1, -1): lamp(k, box((0, y + s * 0.147, -0.032), (hx * 2 - 0.02, 0.018, 0.030), 'Red', 0), f'bed_seam{i}{s}', 17 + i)
def spike(k, name, x, y, h, tw):
    r = k.rnd; a = 0.142; q = [(a, tw), (-tw, a), (-a, -tw), (tw, -a)]; tip = (x + r.uniform(-0.02, 0.02), y + r.uniform(-0.015, 0.015), h)
    k.add(hull([(x + u * 0.82, y + v * 0.82, -0.06) for u, v in q] + [(x + u, y + v, 0.15) for u, v in q] + [(x + u * 0.42, y + v * 0.42, h * 0.60) for u, v in q] + [tip], 'Steel', 0.005), name, B, C)
def needle(k, odd):
    for i, y in enumerate(ROWS):
        if i % 2 != odd: continue
        k.add(box((0, y, -0.11), (2.5, 0.15, 0.10), 'Carbon', 0.005), f'carriage{i}', B, C)
        for j in range(5): spike(k, f'needle{i}{j}', -1.02 + j * 0.51 + (0.06 if i % 2 else -0.06), y, 1.04 - 0.20 * k.rnd.random(), 0.02)

# ---------- 02 Drop Tile ----------
HINGE = (1.20, -0.06) # y, z
def tile(k):
    hx, hy = HOLE['drop']; rim(k, 'tile', hx, hy); shaft(k, 'tile', hx, hy, 3.4); k.add(box((0, 0, -0.27), (0.14, hy * 2, 0.22), 'ConcreteDark', 0.010), 'tile_beam', B, C)
    for s in (1, -1):
        c = s * 0.69
        for i, (a, b) in enumerate((((c, hy - 0.02, -0.26), (1.18, 0.03, 0.05)), ((c, -hy + 0.02, -0.26), (1.18, 0.03, 0.05)), ((s * (hx - 0.02), 0, -0.26), (0.03, 2.30, 0.05)))): lamp(k, box(a, b, 'Red', 0), f'tile_lamp{s}{i}', 17)
        for z in (-0.9, -1.6, -2.3):
            for q in (1, -1): k.add(box((c, q * (hy - 0.03), z), (1.20, 0.06, 0.08), 'Graphite', 0.006), f'tile_rib{s}{z}{q}', B, C)
def lid(k, s):
    c = s * 0.665; n = f'lid{s}'; k.add(box((c, 0, -0.065), (1.27, 2.40, 0.10), 'ConcreteDark', 0.010), n, B, C)
    for a, b, i in (((c, -1.10, -0.004), (1.25, 0.19, 0.030), 0), ((c, 1.12, -0.004), (1.25, 0.14, 0.030), 1), ((c - 0.575, 0.02, -0.004), (0.10, 2.05, 0.030), 2), ((c + 0.575, 0.02, -0.004), (0.10, 2.05, 0.030), 3)): k.add(box(a, b, 'Graphite', 0.005), f'{n}_frame{i}', B, C)
    stripes(k, n + '_top', (c - 0.60, -1.175, 0.011), (1, 0, 0), (0, 1, 0), 1.20, 0.15); stripes(k, n + '_edge', (c - 0.60, -1.2005, -0.108), (1, 0, 0), (0, 0, 1), 1.20, 0.085)
    for a, b, i in (((c, -1.08, -0.130), (1.22, 0.14, 0.05), 0), ((c, 1.0, -0.130), (1.22, 0.14, 0.05), 1), ((c - 0.55, 0, -0.130), (0.11, 2.0, 0.05), 2), ((c + 0.55, 0, -0.130), (0.11, 2.0, 0.05), 3)): k.add(box(a, b, 'Graphite', 0.006), f'{n}_under{i}', B, C)
    for a in (-0.4, 0.4): k.add(box((c + a, 1.19, -0.06), (0.20, 0.05, 0.10), 'Steel', 0.006), f'{n}_hinge{a > 0}', B, C)
OPEN = math.radians(52)
def struts(k): # hold the lids up while the Architect plans
    for s in (1, -1):
        for a in (-0.42, 0.42):
            x = s * 0.665 + a; d = 1.55; p, q = V((x, -0.10, -0.42)), V((x, HINGE[0] - d * math.cos(OPEN) - 0.02, HINGE[1] + d * math.sin(OPEN) - 0.165)); m = p.lerp(q, 0.55); f = f'strut{s}{a > 0}'
            k.add(strap([p, m], 0.085, 0.085, (1, 0, 0), 'Graphite', 0.006), f + 'a', B, C); lamp(k, strap([m, q], 0.05, 0.05, (1, 0, 0), 'Red', 0), f + 'b', 17); k.add(box(q, (0.13, 0.10, 0.10), 'Steel', 0.006), f + 'c', B, C); k.add(box(p, (0.14, 0.14, 0.10), 'Steel', 0.006), f + 'd', B, C)

# ---------- 03 Vise ----------
FACE, SHUT = 1.04, 0.64 # where the inner side of a jaw waits, and how far it slides
def bench(k):
    rim(k, 'bench', 1.32, 1.22); i = 0
    for a, b in ((-1.32, -0.45), (-0.45, 0.45), (0.45, 1.32)):
        for c, d in ((-1.22, -0.62), (-0.44, 0.44), (0.62, 1.22)): k.add(box(((a + b) / 2, (c + d) / 2, -0.05), (b - a - 0.01, d - c - 0.008, 0.11), 'ConcreteDark', 0.008), f'bench_floor{i}', B, C); i += 1
    for s in (1, -1): k.add(box((0, s * 0.53, -0.055), (2.64, 0.17, 0.06), 'Carbon', 0), f'track_bed{s}', B, C); [k.add(box((0, s * 0.53 + o, -0.015), (2.64, 0.035, 0.06), 'Steel', 0.004), f'track{s}{o}', B, C) for o in (-0.065, 0.065)]
    for s in (1, -1):
        k.add(cutbox((s * 1.715, 0, 0.66), (0.07, 1.70, 1.32), 0.10, 'Graphite', 0.010, axis=0), f'bench_wall{s}', B, C)
        for y in (0.56, -0.56): lamp(k, box((s * 1.676, y, 1.20), (0.012, 0.26, 0.030), 'Red', 0), f'bench_lamp{s}{y}', 16)
def jaw(k, s):
    with k.at(M.Identity(4) if s > 0 else M.Scale(-1, 4, (1, 0, 0))):
        n = f'jaw{s}'; k.add(cutbox((FACE + 0.09, 0, 0.68), (0.18, 1.60, 1.26), 0.10, 'ConcreteDark', 0.014, axis=0), n + '_face', B, C)
        k.add(hull([(x, y, z) for y in (-0.70, 0.70) for x, z in ((1.22, 0.07), (1.64, 0.07), (1.64, 0.74), (1.50, 1.06), (1.22, 1.18))], 'Concrete', 0.014), n + '_body', B, C); k.add(box((1.34, 0, 0.055), (0.62, 1.52, 0.07), 'Graphite', 0.008), n + '_sled', B, C); k.add(box((1.33, 0, 1.18), (0.16, 0.9, 0.10), 'Graphite', 0.010), n + '_ridge', B, C)
        for q in (1, -1):
            with k.at(M.Identity(4) if q > 0 else M.Scale(-1, 4, (0, 1, 0))):
                f = f'{n}{q}'; P = [(1.255, 0.14), (1.605, 0.14), (1.605, 0.70), (1.49, 0.98), (1.255, 1.08)]; k.add(prism(P, (0, 0.700, 0), (1, 0, 0), (0, 0, 1), -0.010, 'Carbon'), f + '_plate', B, C); i = 0; z = -0.1
                while z < 1.1:
                    Q = within([(1.255, z), (1.605, z + 0.35), (1.605, z + 0.47), (1.255, z + 0.12)], P)
                    if Q: k.add(prism(Q, (0, 0.710, 0), (1, 0, 0), (0, 0, 1), -0.004, 'Yellow'), f'{f}_stripe{i}', B, C)
                    z += 0.24; i += 1
        for i in range(4):
            for j in range(5): y, z = -0.60 + i * 0.40, 0.22 + j * 0.225; lamp(k, hull([(FACE + 0.004, y + a, z + b) for a in (-0.062, 0.062) for b in (-0.066, 0.066)] + [(FACE - 0.15, y, z + 0.012)], 'Red', 0), f'{n}_tooth{i}{j}', 17)
        for y in (-0.36, 0.36): k.add(box((1.87, y, 0.46), (0.52, 0.11, 0.11), 'Steel', 0.006), f'{n}_arm{y > 0}', B, C)
def arm(k, s):
    for y in (-0.36, 0.36): k.add(box((s * 1.88, y, 0.46), (0.56, 0.17, 0.17), 'Graphite', 0.008), f'sleeve{s}{y > 0}', B, C)

# ---------- 04 Kick Plate ----------
KICK = (-1.12, -0.05); LIFT = math.radians(27)
def well(k):
    hx, hy = HOLE['kick']; rim(k, 'well', hx, hy); shaft(k, 'well', hx, hy, 0.52)
    for x in (-0.72, 0.72): k.add(box((x, 0.74, -0.44), (0.34, 0.40, 0.18), 'Graphite', 0.010), f'well_block{x > 0}', B, C); lamp(k, box((x, 0.52, -0.44), (0.26, 0.02, 0.06), 'Red', 0), f'well_lamp{x > 0}', 17)
    lamp(k, box((0, hy - 0.015, -0.20), (2.0, 0.03, 0.05), 'Red', 0), 'well_back', 17); k.add(box((0, -1.12, -0.10), (2.3, 0.07, 0.10), 'Steel', 0.006), 'well_hinge', B, C)
def plate(k):
    k.add(box((0, 0, -0.05), (2.44, 2.26, 0.115), 'ConcreteDark', 0.014), 'plate', B, C)
    for x in (-1.16, 1.16): k.add(box((x, 0, 0.010), (0.09, 2.22, 0.020), 'Graphite', 0.004), f'plate_edge{x > 0}', B, C)
    for i, y in enumerate((-0.98, -0.32, 0.34)):
        o = [(-0.86, 0), (0, 0.40), (0.86, 0), (0.86, 0.22), (0, 0.62), (-0.86, 0.22)]; k.add(prism([(a, b + y) for a, b in o], (0, 0, 0.0075), (1, 0, 0), (0, 1, 0), 0.006, 'Yellow'), f'chevron{i}', B, C)
    for y in (-0.6, 0.1, 0.8): k.add(box((0, y, -0.125), (2.2, 0.12, 0.05), 'Graphite', 0.006), f'plate_rib{y}', B, C)
def lifts(k): # as they stand when the plate is up
    for x in (-0.72, 0.72):
        top = (0.74 + 1.12) * math.tan(LIFT) - 0.13; k.add(box((x, 0.74, -0.10), (0.20, 0.20, 0.56), 'Graphite', 0.008), f'lift_a{x > 0}', B, C); k.add(box((x, 0.74, 0.30), (0.14, 0.14, 0.40), 'Steel', 0.006), f'lift_b{x > 0}', B, C); lamp(k, box((x, 0.74, (0.49 + top) / 2), (0.095, 0.095, top - 0.49), 'Red', 0), f'lift_c{x > 0}', 17); k.add(box((x, 0.74, 0.185), (0.24, 0.24, 0.05), 'Steel', 0.006), f'lift_d{x > 0}', B, C)

# ---------- 05 Tar Grid ----------
def shard(k, name, x, y, z, h, r, lean=(0, 0)): # a splinter of black glass
    R = k.rnd; n = 5; t = R.random() * 6; r *= 1.4; ring = [(math.cos(t + i * 6.283 / n) * r * R.uniform(0.6, 1.2), math.sin(t + i * 6.283 / n) * r * R.uniform(0.6, 1.2)) for i in range(n)]; lx, ly = lean
    k.add(hull([(x + a * 0.8, y + b * 0.8, z) for a, b in ring] + [(x + a + lx * 0.35, y + b + ly * 0.35, z + h * R.uniform(0.34, 0.74)) for a, b in ring] + [(x + lx + a * 0.16, y + ly + b * 0.16, z + h) for a, b in ring[:2]], 'Obsidian', 0.004), name, B, C)
def grate(k):
    hx, hy = HOLE['tar']; rim(k, 'grate', hx, hy); shaft(k, 'grate', hx, hy, 0.55)
    for i, x in enumerate((-hx + 0.04, -0.66, 0, 0.66, hx - 0.04)): k.add(box((x, 0, -0.065), (0.085, hy * 2, 0.13), 'Steel', 0.008), f'grate_x{i}', B, C)
    for i, y in enumerate((-hy + 0.04, -0.61, 0, 0.61, hy - 0.04)): k.add(box((0, y, -0.072), (hx * 2, 0.085, 0.13), 'Steel', 0.008), f'grate_y{i}', B, C)
    for i in range(16): a, b = -0.99 + i % 4 * 0.66, -0.915 + i // 4 * 0.61; r = k.rnd; k.add(hull([(a + u * 0.36, b + v * 0.34, -0.50) for u in (-1, 1) for v in (-1, 1)] + [(a + u * r.uniform(0.1, 0.34), b + v * r.uniform(0.1, 0.32), r.uniform(-0.36, -0.20)) for u in (-1, 1) for v in (-1, 1)], 'Obsidian', 0.004), f'pool{i}', B, C)
def shards(k):
    r = k.rnd; n = 0
    for x, y, h, w, l in ((-1.02, 0.92, 0.86, 0.13, (-0.03, 0.04)), (-0.80, 0.72, 0.42, 0.10, (0.06, -0.02)), (-1.16, 0.62, 0.34, 0.09, (-0.05, 0)), (0.98, 0.30, 0.92, 0.15, (0.04, 0.05)), (0.74, 0.16, 0.50, 0.11, (-0.05, 0)), (1.16, 0.02, 0.44, 0.10, (0.05, -0.04)), (0.92, -0.94, 0.78, 0.13, (0.02, -0.05)), (1.14, -0.74, 0.40, 0.09, (0.05, 0)), (0.66, -0.80, 0.34, 0.09, (-0.05, 0)), (0.24, 0.32, 0.34, 0.10, (0, 0.03)), (0.40, 0.90, 0.36, 0.10, (0.03, 0.02)), (-0.32, -0.32, 0.30, 0.09, (-0.03, 0)), (-0.98, -0.30, 0.38, 0.10, (-0.04, 0)), (-0.34, 0.92, 0.26, 0.09, (0, 0.03)), (-0.96, -0.94, 0.30, 0.09, (-0.03, -0.03)), (0.30, -0.34, 0.24, 0.08, (0.02, 0)), (-0.30, -0.92, 0.26, 0.08, (0.02, 0))):
        shard(k, f'shard{n}', x, y, -0.24, h + 0.24, w, l); n += 1
        if h > 0.32:
            for j in range(2): t = r.random() * 6; shard(k, f'shard{n}', x + math.cos(t) * w * 1.3, y + math.sin(t) * w * 1.3, -0.24, h * r.uniform(0.35, 0.55) + 0.24, w * 0.55, (math.cos(t) * 0.05, math.sin(t) * 0.05)); n += 1
    for x, y, dx, dy in ((1.36, 0.10, 1, -0.3), (0.98, -1.28, 0.2, -1), (-1.32, 0.86, -1, 0.2), (0.30, 1.28, 0.2, 1)): # it creeps over the edge
        for j in range(3): a, b = x + dx * j * 0.09, y + dy * j * 0.09; s = 0.15 - j * 0.035; k.add(hull([(a + s * math.cos(q + j), b + s * math.sin(q + j) * 0.8, 0.0) for q in (0, 1.2, 2.5, 3.8, 5.1)] + [(a + s * 0.3, b, 0.10 - j * 0.02), (a - s * 0.4, b + s * 0.3, 0.075 - j * 0.015), (a, b - s * 0.4, 0.065)], 'Obsidian', 0.003), f'creep{n}', B, C); n += 1
def cling(k): # around the Runner's feet
    for i in range(9): t = i * 0.698 + 0.2; d = 0.21 + 0.05 * (i % 2); shard(k, f'cling{i}', math.cos(t) * d, math.sin(t) * d * 1.05, 0.0, (0.40, 0.24, 0.32)[i % 3], 0.055, (-math.cos(t) * 0.07, -math.sin(t) * 0.07))

# ---------- 06 Heat Seam ----------
def seam(k):
    hx, hy = HOLE['flame']; rim(k, 'seam', hx, hy); shaft(k, 'seam', hx, hy, 0.20); r = k.rnd; n = 0
    for i in range(7): y = -1.05 + i * 0.35; lamp(k, box((0, y, -0.045), (hx * 2, 0.352, 0.03), 'Heat', 0), f'heat{i}', 17 + i)
    for j in range(8): # slats: long ones that start at one side, short ones across the gap, always shifted against the row before
        y = -1.16 + j * 0.332; e = 0.16 if j % 2 else -0.22; a = e + (r.random() - 0.5) * 0.24; g = 0.20
        for x0, x1, z, w in ((-hx, a - 0.42, 0.010, 0.17), (a - 0.42 + g * (j % 2), a + 0.40, 0.032, 0.12), (a + 0.40 + g * (1 - j % 2), hx, 0.016, 0.17)):
            if x1 - x0 < 0.12: continue
            sg = 1 if n % 2 else -1; P = [(x0, y - w / 2), (x1, y - w / 2 * (0.55 if x1 < hx else 1)), (x1, y + w / 2), (x0, y + w / 2 * (0.6 if x0 > -hx else 1))]; k.add(hull([(p, q, zz) for p, q in P for zz in (-0.07, z)], 'Steel' if j % 3 == 1 else 'ConcreteDark', 0.008), f'slat{n}', B, C); n += 1

SETS = dict(Bed=needles, NeedleA=lambda k: needle(k, 0), NeedleB=lambda k: needle(k, 1), Tile=tile, LidA=lambda k: lid(k, -1), LidB=lambda k: lid(k, 1), Struts=struts, Bench=bench, JawL=lambda k: jaw(k, -1), JawR=lambda k: jaw(k, 1), ArmL=lambda k: arm(k, -1), ArmR=lambda k: arm(k, 1), Well=well, Plate=plate, Lifts=lifts, Grate=grate, Shards=shards, Cling=cling, Seam=seam, Box=white, BoxBroken=lambda k: white(k, True), **{'Panel' + q.title(): (lambda q: lambda k: panel(k, q))(q) for q in KINDS})
SHOW = dict(spikes=('Bed', 'NeedleA', 'NeedleB'), drop=('Tile', 'LidA', 'LidB', 'Struts'), vise=('Bench', 'JawL', 'JawR', 'ArmL', 'ArmR'), kick=('Well', 'Plate', 'Lifts'), tar=('Grate', 'Shards'), flame=('Seam',))
def build(scene):
    k = Kit(scene); k.set = {}
    for name, f in SETS.items(): n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    return k
def pose(k, on=True): # moving parts as they look at work, for the pictures
    def turn(name, y, z, a):
        m = M.Translation((0, y, z)) @ M.Rotation(a, 4, 'X') @ M.Translation((0, -y, -z))
        for o in k.set[name]: o.matrix_world = m if on else M.Identity(4)
    for n in ('LidA', 'LidB'): turn(n, *HINGE, -OPEN)
    turn('Plate', *KICK, LIFT)
    for n, d in (('JawL', 0.34), ('JawR', -0.34), ('ArmL', 0.17), ('ArmR', -0.17)):
        for o in k.set[n]: o.matrix_world = M.Translation((d, 0, 0)) if on else M.Identity(4)
