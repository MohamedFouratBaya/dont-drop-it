# The building kit of the maze: what stands against walls, wraps corners, hangs over passages and lies in the floor.
# Wall pieces: the wall's face is y = 0 at floor height, the passage is at y < 0, x runs along the wall. They stay within 0.14 m of the wall, so walking feels the same with and without them.
# Column: around the middle of a post. Gantry: rests on both walls of a passage, x across. Grate, Dock: flat in the floor.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
B, C = 'env', 'Environment'
WALL = ('Panel', 'PanelB', 'Broken', 'Vent', 'Electric', 'Lockers', 'Hatch', 'Window', 'Monitor', 'Rack', 'Core', 'Furnace', 'Barrier', 'Strip', 'Sign', 'Bay'); REST = ('Column', 'Gantry', 'Grate', 'Dock')
def on(k, n, x, z, w, h, d, m, back=0.0, bevel=0.008): return k.add(box((x, -(back + d / 2), z), (w, d, h), m, bevel), n, B, C) # a block on the wall: middle, width, height, thickness
def lit(k, n, x, z, w, h, at, m='Cyan'): return k.add(box((x, -at - 0.004, z), (w, 0.012, h), m, 0), n, B, C)
def slab(k, n, x, z, w, h, d, m, back=0.0, cut=(0.12, 0, 0.12, 0), bevel=0.008): # a plate with slanted corners: upper right, lower right, lower left, upper left
    a, b, c, e = cut; X, Z = w / 2, h / 2; P = [(X, Z - a), (X, -Z + b), (X - b, -Z), (-X + c, -Z), (-X, -Z + c), (-X, Z - e), (-X + e, Z), (X - a, Z)]; Q = []
    for p in P:
        if not any(abs(p[0] - q[0]) + abs(p[1] - q[1]) < 1e-5 for q in Q): Q.append(p)
    return k.add(hull([(x + p, y, z + q) for p, q in Q for y in (-back, -back - d)], m, bevel), n, B, C)
def stripes(k, n, x, z, w, h, at, step=0.24, m='Orange'): # slanted marks, cut off at both ends
    i = 0; a = x - w / 2 - h
    while a < x + w / 2:
        P = [(a, 0), (a + step * 0.5, 0), (a + step * 0.5 + h, h), (a + h, h)]; lo, hi = x - w / 2, x + w / 2; O = []
        for j in range(4): # clip the slanted mark to the width of the band
            p, q = P[j], P[(j + 1) % 4]; O.append(p)
        def cutx(O, X, s):
            R = []
            for j in range(len(O)):
                p, q = O[j], O[(j + 1) % len(O)]; u, v = s * (p[0] - X), s * (q[0] - X)
                if u >= 0: R.append(p)
                if u * v < 0: t = u / (u - v); R.append((X, p[1] + (q[1] - p[1]) * t))
            return R
        O = cutx(O, lo, 1); O = cutx(O, hi, -1) if len(O) > 2 else O
        if len(O) > 2 and max(p[0] for p in O) - min(p[0] for p in O) > 0.01: k.add(hull([(p[0], y, z - h / 2 + p[1]) for p in O for y in (-at, -at - 0.004)], m, 0), f'{n}{i}', B, C); i += 1
        a += step
def bolts(k, n, pts, at, m='SteelEdge', s=0.045):
    for i, (x, z) in enumerate(pts): k.add(box((x, -at - 0.007, z), (s, 0.014, s), m, 0.004, rot=(0, 0.785, 0)), f'{n}{i}', B, C)
def plinth(k, n, w=3.4, m='ConcreteDark'): on(k, n + '_foot', 0, 0.13, w, 0.26, 0.12, m); on(k, n + '_foot2', 0, 0.285, w - 0.06, 0.05, 0.09, 'Graphite')
def ribs(k, n, xs, h=2.9, d=0.12, m='Hull'):
    for i, x in enumerate(xs): on(k, f'{n}_rib{i}', x, 0.31 + (h - 0.31) / 2, 0.15, h - 0.31, d, m); on(k, f'{n}_ribcap{i}', x, h + 0.03, 0.23, 0.10, 0.13, 'Graphite'); on(k, f'{n}_ribin{i}', x, 1.5, 0.05, 1.7, 0.012, 'Carbon', d - 0.004, 0)

def panel(k):
    n = 'panel'; plinth(k, n); ribs(k, n, (-1.55, 0.35, 1.55)); slab(k, n + '_a', -0.60, 1.06, 1.66, 1.42, 0.055, 'Concrete'); slab(k, n + '_b', -0.60, 2.31, 1.66, 0.98, 0.065, 'ConcreteDark', cut=(0, 0.12, 0, 0.12)); slab(k, n + '_c', 0.95, 1.40, 0.98, 2.10, 0.055, 'Concrete', cut=(0.2, 0, 0.2, 0)); on(k, n + '_d', 0.95, 2.66, 0.98, 0.32, 0.08, 'Graphite')
    for i in range(4): on(k, f'{n}_slot{i}', 0.95, 2.56 + i * 0.066, 0.76, 0.026, 0.012, 'Carbon', 0.078, 0)
    bolts(k, n + '_bolt', [(-1.34, 0.50), (0.14, 1.66), (0.14, 0.50), (-1.34, 1.66), (0.56, 2.32), (1.34, 0.46)], 0.055)
def panel_b(k): # wide bands instead of tall plates
    n = 'panelb'; plinth(k, n); ribs(k, n, (-1.55, 1.55), 2.9)
    for i, (z, h, m, cu) in enumerate(((0.72, 0.74, 'ConcreteDark', (0, 0, 0, 0)), (1.52, 0.80, 'Concrete', (0.18, 0, 0.18, 0)), (2.42, 0.94, 'Concrete', (0, 0.18, 0, 0.18)))): slab(k, f'{n}_{i}', 0, z, 2.88, h, 0.055 + 0.012 * (i == 1), m, cut=cu)
    on(k, n + '_rail', 0, 1.105, 2.90, 0.07, 0.10, 'Steel'); on(k, n + '_rail2', 0, 1.94, 2.90, 0.05, 0.09, 'Graphite'); bolts(k, n + '_bolt', [(x, z) for x in (-1.32, 1.32) for z in (0.45, 1.24, 2.10, 2.70)], 0.056)
def broken(k): # a plate has come off: bars and rubble stay in the wall, the lowest plate still holds
    n = 'broken'; plinth(k, n); ribs(k, n, (-1.55, 1.55), 2.9); on(k, n + '_hole', 0, 1.60, 2.90, 2.55, 0.010, 'Carbon', 0, 0)
    for i, P in enumerate(([(-1.45, 0.34), (-0.42, 0.34), (-0.62, 0.86), (-0.30, 1.34), (-0.74, 1.72), (-1.45, 1.58)], [(-1.45, 1.61), (-0.76, 1.75), (-0.52, 2.20), (-0.86, 2.86), (-1.45, 2.86)], [(-0.80, 2.86), (-0.47, 2.24), (0.10, 2.46), (0.66, 2.28), (0.90, 2.86)], [(0.94, 2.86), (0.70, 2.26), (0.92, 1.74), (1.45, 1.60), (1.45, 2.86)], [(1.45, 1.56), (0.90, 1.69), (0.52, 1.18), (0.74, 0.76), (0.60, 0.34), (1.45, 0.34)], [(-0.36, 0.34), (0.55, 0.34), (0.68, 0.72), (0.22, 0.60), (-0.10, 0.78), (-0.54, 0.80)])):
        o = V((sum(p[0] for p in P) / len(P), 0, sum(p[1] for p in P) / len(P))); d = (0.075, 0.06, 0.07, 0.055, 0.075, 0.06)[i]; k.add(hull([(p[0], 0, p[1]) for p in P] + [(p[0] * 0.985 + o.x * 0.015, -d, p[1] * 0.985 + o.z * 0.015) for p in P], ('Concrete', 'ConcreteDark')[i % 2], 0.007), f'{n}_piece{i}', B, C)
    for i, x in enumerate((-0.28, 0.02, 0.33)): on(k, f'{n}_bar{i}', x, 1.55, 0.032, 1.9, 0.030, 'Rust', 0.012, 0.004)
    for i, z in enumerate((1.12, 1.62, 2.06)): on(k, f'{n}_tie{i}', 0.03, z, 1.05, 0.026, 0.024, 'Rust', 0.040, 0.004)
    k.add(box((0.12, -0.085, 1.36), (0.03, 0.03, 0.42), 'RustDark', 0.004, rot=(0.25, 0.5, 0)), n + '_bent', B, C)
    for i in range(3): k.add(prism([(-0.26 + i * 0.13, 0), (-0.235 + i * 0.13, 0), (-0.075 + i * 0.13, 0.52), (-0.10 + i * 0.13, 0.50)], (-1.12, -0.076, 0.72), (1, 0, 0), (0, 0, 1), 0.003, 'Mark'), f'{n}_scratch{i}', B, C) # three claws
def vent(k):
    n = 'vent'; plinth(k, n); on(k, n + '_back', 0, 1.62, 2.30, 1.50, 0.02, 'Carbon', 0, 0)
    for i, (x, z, w, h) in enumerate(((0, 2.44, 2.62, 0.18), (0, 0.80, 2.62, 0.18), (-1.22, 1.62, 0.18, 1.50), (1.22, 1.62, 0.18, 1.50), (0, 1.62, 0.12, 1.50))): on(k, f'{n}_edge{i}', x, z, w, h, 0.12, 'Hull')
    for s in (-1, 1):
        for i in range(9): k.add(box((s * 0.595, -0.062, 0.99 + i * 0.158), (1.05, 0.13, 0.018), 'Steel', 0.003, rot=(0.72, 0, 0)), f'{n}_slat{s}{i}', B, C)
    bolts(k, n + '_bolt', [(s * 1.22, z) for s in (-1, 1) for z in (0.80, 2.44)], 0.12, s=0.06); stripes(k, n + '_mark', 0, 0.80, 2.0, 0.09, 0.12); on(k, n + '_tag', 0.95, 2.70, 0.44, 0.16, 0.03, 'White')
def electric(k): # fuses, straight pipes to the top of the wall, one status light
    n = 'elec'; plinth(k, n, 2.6); on(k, n + '_case', -0.25, 1.50, 1.30, 1.70, 0.10, 'Hull'); slab(k, n + '_door', -0.52, 1.50, 0.66, 1.54, 0.03, 'Graphite', 0.095, (0.1, 0, 0.1, 0)); on(k, n + '_in', 0.13, 1.50, 0.48, 1.50, 0.012, 'Carbon', 0.092, 0)
    for r in range(5):
        for c in range(3): on(k, f'{n}_fuse{r}{c}', -0.02 + c * 0.15, 0.96 + r * 0.24, 0.09, 0.16, 0.030, ('Ceramic', 'Ceramic', 'Orange')[(r * 2 + c) % 3 if (r + c) % 4 == 0 else 0], 0.10, 0.005)
    on(k, n + '_grip', -0.27, 1.42, 0.04, 0.26, 0.03, 'SteelEdge', 0.12, 0.004); k.add(hull([(x, y, z) for x, z in ((-0.72, 1.86), (-0.40, 1.86), (-0.56, 2.14)) for y in (-0.124, -0.129)], 'Yellow', 0), n + '_warn', B, C); [k.add(hull([(x, y, z) for x, z in P for y in (-0.128, -0.133)], 'Mark', 0), f'{n}_bolt{i}', B, C) for i, P in enumerate((((-0.54, 2.08), (-0.61, 1.965), (-0.545, 1.965)), ((-0.575, 1.995), (-0.505, 1.995), (-0.58, 1.89))))]
    for i, x in enumerate((-0.72, -0.56, 0.12, 0.28)): on(k, f'{n}_pipe{i}', x, 2.84, 0.075, 0.98, 0.075, 'Steel', 0.012, 0.012)
    on(k, n + '_clip1', -0.64, 2.90, 0.36, 0.08, 0.11, 'Graphite'); on(k, n + '_clip2', 0.20, 2.90, 0.36, 0.08, 0.11, 'Graphite'); on(k, n + '_side', 0.86, 1.36, 0.52, 0.78, 0.09, 'Steel'); on(k, n + '_link', 0.55, 1.40, 0.16, 0.10, 0.06, 'Graphite'); lit(k, n + '_on', 0.86, 1.60, 0.26, 0.05, 0.09); on(k, n + '_dial', 0.86, 1.28, 0.30, 0.26, 0.014, 'Obsidian', 0.088, 0)
def lockers(k): # emergency equipment
    n = 'lock'; plinth(k, n); on(k, n + '_top', 0, 2.46, 2.96, 0.14, 0.13, 'Hull'); on(k, n + '_back', 0, 1.35, 2.90, 2.08, 0.03, 'Carbon', 0, 0)
    for i in range(5): on(k, f'{n}_wall{i}', -1.44 + i * 0.72, 1.35, 0.05, 2.08, 0.12, 'Hull')
    for i in range(4):
        x = -1.08 + i * 0.72; m = 'Orange' if i == 2 else 'Graphite'; slab(k, f'{n}_door{i}', x, 1.36, 0.63, 2.00, 0.04, m, 0.055, (0.08, 0, 0.08, 0))
        for j in range(3): on(k, f'{n}_air{i}{j}', x, 2.10 + j * 0.07, 0.34, 0.026, 0.006, 'Carbon', 0.094, 0)
        on(k, f'{n}_grip{i}', x + 0.22, 1.30, 0.04, 0.24, 0.032, 'SteelEdge', 0.09, 0.004); on(k, f'{n}_tag{i}', x - 0.10, 1.82, 0.22, 0.13, 0.006, 'White', 0.094, 0)
        for j in range(i + 1): on(k, f'{n}_no{i}{j}', x - 0.165 + j * 0.043, 1.82, 0.018, 0.08, 0.004, 'Mark', 0.099, 0)
    for a, w, h in (('v', 0.09, 0.30), ('h', 0.30, 0.09)): on(k, n + '_cross' + a, 0.36, 1.32, w, h, 0.005 + 0.001 * (a == 'v'), 'White', 0.094, 0)
def hatch(k): # a maintenance door that has been shut for good
    n = 'hatch'; on(k, n + '_sill', 0, 0.06, 1.90, 0.12, 0.13, 'Steel'); on(k, n + '_l', -0.86, 1.36, 0.22, 2.50, 0.13, 'Hull'); on(k, n + '_r', 0.86, 1.36, 0.22, 2.50, 0.13, 'Hull'); slab(k, n + '_head', 0, 2.72, 1.94, 0.26, 0.135, 'Hull', cut=(0.12, 0, 0, 0.12)); on(k, n + '_low', 0, 0.72, 1.50, 1.20, 0.05, 'Concrete'); on(k, n + '_up', 0, 1.96, 1.50, 1.22, 0.05, 'ConcreteDark')
    slab(k, n + '_plate1', 0, 0.74, 1.18, 0.86, 0.03, 'Graphite', 0.05, (0.14, 0.14, 0.14, 0.14)); slab(k, n + '_plate2', 0, 2.06, 1.18, 0.78, 0.03, 'Graphite', 0.05, (0.14, 0.14, 0.14, 0.14)); on(k, n + '_beam', 0, 1.40, 1.56, 0.20, 0.10, 'Steel'); stripes(k, n + '_mark', 0, 1.40, 1.46, 0.13, 0.10)
    on(k, n + '_hub', 0.44, 1.40, 0.22, 0.28, 0.035, 'Graphite', 0.10); k.add(box((0.44, -0.137, 1.50), (0.06, 0.02, 0.44), 'Orange', 0.004, rot=(0, 0.35, 0)), n + '_lever', B, C); lit(k, n + '_lamp', 0, 2.72, 0.34, 0.06, 0.135, 'Red'); bolts(k, n + '_bolt', [(s * 0.86, z) for s in (-1, 1) for z in (0.36, 1.0, 1.75, 2.4)], 0.13, s=0.055)
def window(k): # somebody could watch from behind it
    n = 'win'; plinth(k, n); on(k, n + '_low', 0, 0.78, 3.10, 0.88, 0.07, 'Concrete'); on(k, n + '_glass', 0, 1.82, 2.74, 1.10, 0.03, 'Obsidian', 0, 0); on(k, n + '_sill', 0, 1.24, 3.10, 0.10, 0.14, 'Hull'); on(k, n + '_top', 0, 2.44, 3.10, 0.20, 0.13, 'Hull')
    for i, x in enumerate((-1.46, -0.52, 0.52, 1.46)): on(k, f'{n}_bar{i}', x, 1.82, 0.18 if i in (0, 3) else 0.07, 1.10, 0.12, 'Hull')
    for i in range(3): on(k, f'{n}_blind{i}', 0.99, 2.28 - i * 0.12, 0.86, 0.09, 0.02, 'Steel', 0.035, 0.004)
    lit(k, n + '_far', -0.99, 1.52, 0.60, 0.030, 0.030); lit(k, n + '_far2', 0, 1.52, 0.74, 0.030, 0.030); lit(k, n + '_far3', -0.20, 1.44, 0.22, 0.02, 0.030); on(k, n + '_crack', 0.10, 1.95, 0.012, 0.012, 0.002, 'White', 0.03, 0)
    for i, (a, l) in enumerate(((0.3, 0.34), (1.5, 0.26), (2.5, 0.30), (4.1, 0.24), (5.3, 0.36))): k.add(box((0.10 + math.cos(a) * l / 2, -0.032, 1.95 + math.sin(a) * l / 2), (l, 0.003, 0.007), 'White', 0, rot=(0, -a, 0)), f'{n}_split{i}', B, C)
    slab(k, n + '_plate', -0.9, 0.80, 1.0, 0.60, 0.02, 'ConcreteDark', 0.068, (0.1, 0, 0.1, 0)); bolts(k, n + '_bolt', [(x, 2.44) for x in (-1.3, -0.45, 0.45, 1.3)], 0.13)
def monitor(k): # a guard post nobody uses: three dead screens and one that still glows
    n = 'mon'; plinth(k, n, 2.4); on(k, n + '_back', 0, 1.62, 2.10, 1.62, 0.05, 'Hull'); on(k, n + '_desk', 0, 0.88, 1.90, 0.10, 0.14, 'Steel'); on(k, n + '_keys', -0.3, 0.945, 0.9, 0.03, 0.10, 'Carbon', 0.02, 0.003)
    for i, (x, z) in enumerate(((-0.52, 2.02), (0.52, 2.02), (-0.52, 1.34), (0.52, 1.34))):
        on(k, f'{n}_box{i}', x, z, 0.94, 0.60, 0.07, 'Graphite', 0.04); on(k, f'{n}_glass{i}', x, z, 0.80, 0.46, 0.006, 'Obsidian', 0.109, 0)
        if i == 3:
            for j, w in enumerate((0.52, 0.34, 0.60, 0.22)): lit(k, f'{n}_line{j}', x - 0.32 + w / 2, z + 0.13 - j * 0.08, w, 0.022, 0.113)
    for i, a in enumerate((0.5, 1.9, 3.6, 5.0)): k.add(box((-0.62 + math.cos(a) * 0.10, -0.117, 2.05 + math.sin(a) * 0.10), (0.20, 0.003, 0.008), 'White', 0, rot=(0, -a, 0)), f'{n}_split{i}', B, C)
    on(k, n + '_arm', 0, 2.62, 0.12, 0.38, 0.08, 'Graphite'); k.add(hull([(x, y, z) for x, z, y in ((-0.12, 2.76, -0.02), (0.12, 2.76, -0.02), (-0.12, 2.96, -0.02), (0.12, 2.96, -0.02), (-0.08, 2.72, -0.14), (0.08, 2.72, -0.14), (-0.08, 2.86, -0.14), (0.08, 2.86, -0.14))], 'Ceramic', 0.008), n + '_eye', B, C); lit(k, n + '_red', 0, 2.79, 0.05, 0.05, 0.138, 'Red')
def rack(k): # a tall cabinet full of records
    n = 'rack'; on(k, n + '_foot', 0, 0.10, 3.2, 0.20, 0.13, 'Graphite'); on(k, n + '_top', 0, 2.98, 3.2, 0.20, 0.13, 'Graphite'); on(k, n + '_back', 0, 1.54, 3.1, 2.70, 0.03, 'Carbon', 0, 0)
    for i in range(5): on(k, f'{n}_side{i}', -1.54 + i * 0.77, 1.54, 0.07, 2.70, 0.13, 'Hull')
    for c in range(4):
        x = -1.155 + c * 0.77
        for r in range(8):
            z = 0.38 + r * 0.33; gone = (c * 5 + r * 3) % 11 == 0
            if gone: continue
            on(k, f'{n}_unit{c}{r}', x, z, 0.66, 0.28, 0.075, ('Graphite', 'Hull', 'Steel')[(c + r * 2) % 3], 0.03, 0.006); on(k, f'{n}_grip{c}{r}', x - 0.22, z, 0.13, 0.05, 0.012, 'Carbon', 0.103, 0)
            if (c * 3 + r) % 4 < 2: lit(k, f'{n}_led{c}{r}', x + 0.18, z, 0.06 + 0.10 * ((c + r) % 2), 0.022, 0.104)
    for c in (0, 2): on(k, f'{n}_tag{c}', -1.155 + c * 0.77, 2.98, 0.40, 0.11, 0.008, 'White', 0.128, 0)
def core(k): # upright channels of energy behind angled ribs
    n = 'core'; on(k, n + '_foot', 0, 0.16, 3.1, 0.32, 0.13, 'Graphite'); on(k, n + '_top', 0, 2.94, 3.1, 0.28, 0.13, 'Graphite'); on(k, n + '_back', 0, 1.56, 2.9, 2.5, 0.02, 'Carbon', 0, 0)
    for i in range(4):
        x = -1.35 + i * 0.90
        k.add(hull([(x + a, y, z) for z, w in ((0.32, 0.20), (1.0, 0.13), (2.1, 0.13), (2.80, 0.20)) for a, y in ((-w, 0), (w, 0), (-w * 0.55, -0.13), (w * 0.55, -0.13))], 'Hull', 0.010), f'{n}_rib{i}', B, C)
    for i in range(3):
        x = -0.90 + i * 0.90; lit(k, f'{n}_beam{i}', x, 1.56, 0.10, 2.36, 0.028)
        for j in range(4): on(k, f'{n}_ring{i}{j}', x, 0.72 + j * 0.56, 0.46, 0.09, 0.075, 'Steel', 0.02)
        for s in (-1, 1): on(k, f'{n}_fin{i}{s}', x + s * 0.17, 1.56, 0.04, 2.3, 0.05, 'Graphite', 0.02, 0.004)
def furnace(k): # the glow of the works behind the wall
    n = 'furn'; on(k, n + '_foot', 0, 0.15, 3.0, 0.30, 0.13, 'Steel'); on(k, n + '_back', 0, 1.36, 2.2, 1.70, 0.02, 'Carbon', 0, 0); on(k, n + '_l', -1.24, 1.46, 0.34, 2.32, 0.13, 'Steel'); on(k, n + '_r', 1.24, 1.46, 0.34, 2.32, 0.13, 'Steel'); slab(k, n + '_head', 0, 2.40, 2.18, 0.42, 0.13, 'Hull', cut=(0, 0.14, 0.14, 0))
    for i in range(3): lit(k, f'{n}_heat{i}', 0, 0.74 + i * 0.52, 2.0, 0.13, 0.022, 'Heat')
    for i in range(7): on(k, f'{n}_bar{i}', -0.93 + i * 0.31, 1.26, 0.085, 1.86, 0.10, 'Graphite')
    on(k, n + '_cross', 0, 1.52, 2.14, 0.11, 0.12, 'Steel'); on(k, n + '_flue', 0, 2.90, 0.9, 0.60, 0.11, 'Hull'); bolts(k, n + '_bolt', [(s * 1.24, z) for s in (-1, 1) for z in (0.5, 1.1, 1.8, 2.4)], 0.13, s=0.08); stripes(k, n + '_mark', 0, 0.15, 2.4, 0.14, 0.13)
def barrier(k): # closes a dead end: from far away it says there is nothing here
    n = 'bar'; on(k, n + '_l', -1.35, 0.78, 0.20, 1.56, 0.12, 'Hull'); on(k, n + '_r', 1.35, 0.78, 0.20, 1.56, 0.12, 'Hull')
    for i, z in enumerate((0.62, 1.22)): on(k, f'{n}_board{i}', 0, z, 2.96, 0.34, 0.03, 'White', 0.10); stripes(k, f'{n}_mark{i}', 0, z, 2.90, 0.30, 0.13, 0.52, 'Orange')
    on(k, n + '_foot', 0, 0.08, 3.1, 0.16, 0.13, 'ConcreteDark'); on(k, n + '_plate', 0, 2.12, 0.92, 0.92, 0.04, 'Graphite'); k.add(box((0, -0.047, 2.12), (0.86, 0.014, 0.17), 'Orange', 0, rot=(0, 0.785, 0)), n + '_x1', B, C); k.add(box((0, -0.049, 2.12), (0.86, 0.014, 0.17), 'Orange', 0, rot=(0, -0.785, 0)), n + '_x2', B, C)
def strip(k): n = 'strip'; slab(k, n + '_case', 0, 2.96, 3.2, 0.24, 0.10, 'Hull', cut=(0.08, 0.08, 0.08, 0.08)); lit(k, n + '_lamp', 0, 2.95, 2.80, 0.07, 0.10); [on(k, f'{n}_clip{i}', x, 2.96, 0.08, 0.28, 0.12, 'Graphite') for i, x in enumerate((-1.0, 0, 1.0))]
def sign(k): n = 'sign'; slab(k, n + '_case', 0, 2.30, 1.70, 0.78, 0.05, 'Steel', cut=(0.12, 0, 0.12, 0)); slab(k, n + '_face', 0, 2.30, 1.60, 0.68, 0.012, 'Mark', 0.048, (0.10, 0, 0.10, 0), 0.002); on(k, n + '_rail', 0, 1.84, 1.70, 0.05, 0.09, 'Hull'); bolts(k, n + '_bolt', [(-0.80, 2.63), (0.80, 1.97)], 0.05, s=0.035)
def bay(k): # where the Runner's suit hung: straps, charging arms, a light on either side
    n = 'bay'; plinth(k, n); on(k, n + '_back', 0, 1.66, 1.30, 2.66, 0.04, 'Carbon'); slab(k, n + '_l', -1.0, 1.66, 0.70, 2.66, 0.10, 'Concrete', cut=(0, 0, 0.12, 0.2)); slab(k, n + '_r', 1.0, 1.66, 0.70, 2.66, 0.10, 'Concrete', cut=(0.2, 0.12, 0, 0)); on(k, n + '_top', 0, 3.06, 2.8, 0.16, 0.13, 'Hull')
    for s in (-1, 1): lit(k, f'{n}_light{s}', s * 0.60, 1.66, 0.05, 2.3, 0.045); k.add(box((s * 0.34, -0.09, 1.86), (0.30, 0.09, 0.12), 'Orange', 0.008, rot=(0, s * 0.4, 0)), f'{n}_arm{s}', B, C); k.add(strap([(s * 0.30, -0.06, 2.6), (s * 0.20, -0.10, 2.0), (s * 0.24, -0.09, 1.4), (s * 0.10, -0.06, 0.95)], 0.07, 0.014, (1, 0, 0), 'Fabric'), f'{n}_strap{s}', B, C)
    on(k, n + '_spine', 0, 1.7, 0.16, 1.9, 0.07, 'Steel', 0.03); on(k, n + '_foot3', 0, 0.42, 0.9, 0.12, 0.13, 'Graphite')

def column(k): # around a post
    n = 'col'
    for i, (z, h, w, m) in enumerate(((0.20, 0.40, 0.74, 'ConcreteDark'), (0.47, 0.14, 0.68, 'Graphite'), (3.02, 0.16, 0.68, 'Graphite'), (3.27, 0.36, 0.76, 'ConcreteDark'))): k.add(cutbox((0, 0, z), (w, w, h), 0.09, m, 0.010), f'{n}_ring{i}', B, C)
    for i in range(4): # corner irons, so the post shows between them
        a = i * math.pi / 2 + math.pi / 4; c, s = math.cos(a) * 0.4384, math.sin(a) * 0.4384; X, Y = (1 if c > 0 else -1), (1 if s > 0 else -1); k.add(hull([(x, y, z) for z in (0.52, 2.95) for x, y in ((X * 0.325, Y * 0.22), (X * 0.325, Y * 0.27), (X * 0.27, Y * 0.325), (X * 0.22, Y * 0.325), (X * 0.22, Y * 0.29), (X * 0.29, Y * 0.22))], 'Hull', 0.006), f'{n}_iron{i}', B, C)
    for i in range(4):
        with k.at(M.Rotation(i * math.pi / 2, 4, 'Z')): k.add(box((0, -0.383, 3.27), (0.34, 0.012, 0.10), 'Orange', 0), f'{n}_mark{i}', B, C)
def gantry(k): # a beam over the passage with a light in its belly
    n = 'gan'
    for s in (-1, 1):
        k.add(box((0, s * 0.62, 3.72), (4.5, 0.14, 0.30), 'Hull', 0.012), f'{n}_beam{s}', B, C); k.add(box((0, s * 0.62, 3.56), (4.5, 0.24, 0.04), 'Steel', 0.004), f'{n}_flange{s}', B, C); k.add(box((s * 1.98, 0, 3.52), (0.44, 1.50, 0.16), 'ConcreteDark', 0.012), f'{n}_seat{s}', B, C)
        for i in range(3): k.add(hull([(x, y, z) for y in (s * 0.60, s * 0.64) for x, z in ((-1.3 + i * 1.0, 3.40), (-1.1 + i * 1.0, 3.40), (-1.1 + i * 1.0 + 0.1, 3.56), (-1.3 + i * 1.0 - 0.1, 3.56))], 'Graphite', 0.004), f'{n}_lug{s}{i}', B, C)
    for i in range(5): k.add(box((-1.44 + i * 0.72, 0, 3.74), (0.10, 1.12, 0.16), 'Graphite', 0.006), f'{n}_rung{i}', B, C)
    k.add(box((0, 0, 3.66), (2.7, 0.62, 0.12), 'Hull', 0.010), n + '_case', B, C); k.add(box((0, 0, 3.595), (2.4, 0.34, 0.012), 'Cyan', 0), n + '_lamp', B, C)
    for i in range(7): k.add(box((-0.99 + i * 0.33, 0, 3.575), (0.03, 0.40, 0.05), 'Graphite', 0), f'{n}_grid{i}', B, C)
    for i, y in enumerate((-0.42, 0.44)): k.add(box((0, y, 3.86), (4.4, 0.10, 0.10), 'Steel', 0.010), f'{n}_pipe{i}', B, C)
def grate(k): # rain, meltwater and coolant have to go somewhere
    n = 'grate'; k.add(box((0, 0, 0.004), (1.60, 0.62, 0.008), 'Carbon', 0), n + '_deep', B, C)
    for s in (-1, 1): k.add(box((0, s * 0.31, 0.010), (1.68, 0.06, 0.020), 'Steel', 0.004), f'{n}_long{s}', B, C); k.add(box((s * 0.81, 0, 0.010), (0.06, 0.62, 0.020), 'Steel', 0.004), f'{n}_end{s}', B, C)
    for i in range(12): k.add(box((-0.715 + i * 0.13, 0, 0.011), (0.045, 0.58, 0.014), 'Hull', 0.002, rot=(0, 0, 0.30)), f'{n}_bar{i}', B, C)
def dock(k): # the plate the Runner starts from
    n = 'dock'; k.add(cutbox((0, 0, 0.006), (2.7, 2.7, 0.012), 0.36, 'Graphite', 0.003), n + '_plate', B, C)
    for i in range(4):
        with k.at(M.Rotation(i * math.pi / 2, 4, 'Z')):
            k.add(box((0, -1.12, 0.015), (1.70, 0.05, 0.012), 'Cyan', 0), f'{n}_light{i}', B, C); k.add(hull([(x, y, z) for z in (0.010, 0.022) for x, y in ((1.28, -0.95), (1.28, -0.86), (0.86, -1.28), (0.95, -1.28))], 'Orange', 0), f'{n}_corner{i}', B, C); k.add(box((0, -0.80, 0.014), (0.9, 0.16, 0.012), 'Hull', 0.002), f'{n}_tread{i}', B, C)
MAKE = dict(Panel=panel, PanelB=panel_b, Broken=broken, Vent=vent, Electric=electric, Lockers=lockers, Hatch=hatch, Window=window, Monitor=monitor, Rack=rack, Core=core, Furnace=furnace, Barrier=barrier, Strip=strip, Sign=sign, Bay=bay, Column=column, Gantry=gantry, Grate=grate, Dock=dock)
def build(scene='DEAD_END_STATION'):
    k = Kit(scene); k.set = {}
    for n, f in MAKE.items(): at = len(k.parts); f(k); k.set[n] = k.parts[at:]
    return k
