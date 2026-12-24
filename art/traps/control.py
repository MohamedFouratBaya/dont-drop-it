# T19 to T24, the control traps: Jammer, Tether, Stasis, Lockdown, Beacon and Recall.
# The wall that carries the white box is y = 1.75 and the passage runs along x, as in trick.py. The Lockdown crosses the passage on the line x = 2, the edge of the cell.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from floor import stripes, lamp, white, B, C
from wall import pillar, many
from trick import sign, rect, corners, ACROSS
KINDS = ('jammer', 'tether', 'stasis', 'lockdown', 'beacon', 'recall')
X = -0.35 # the middle of whatever stands in the cell
def frame(s, w, x=0): return [rect(x, s / 2, s + w, w), rect(x, -s / 2, s + w, w), rect(x + s / 2, 0, w, s - w), rect(x - s / 2, 0, w, s - w)] # a square outline
def stroke(a, b, w=0.022): d = V((b[0] - a[0], b[1] - a[1])).normalized() * w / 2; n = V((-d.y, d.x)); return [(a[0] - d.x - n.x, a[1] - d.y - n.y), (b[0] + d.x - n.x, b[1] + d.y - n.y), (b[0] + d.x + n.x, b[1] + d.y + n.y), (a[0] - d.x + n.x, a[1] - d.y + n.y)]
CUBE = [(0, 0.27), (0.24, 0.14), (0.24, -0.14), (0, -0.27), (-0.24, -0.14), (-0.24, 0.14)]
BOARDS = dict(jammer=corners(0.30, 0.28), tether=corners(0.30, 0.28) + [rect(0, 0, 0.10, 0.10)], stasis=[stroke(CUBE[i], CUBE[(i + 1) % 6]) for i in range(6)] + [stroke((0, 0), CUBE[i]) for i in (1, 3, 5)], lockdown=corners(0.30, 0.30) + [[(-0.035, 0.17), (-0.035, -0.03), (-0.12, -0.03), (0, -0.17), (0.12, -0.03), (0.035, -0.03), (0.035, 0.17)]],
    beacon=frame(0.52, 0.030) + frame(0.33, 0.030) + frame(0.14, 0.030), recall=frame(0.22, 0.026, -0.26) + frame(0.22, 0.026, 0.26) + [[(-0.11, 0), (-0.05, 0.06), (-0.05, 0.016), (0.05, 0.016), (0.05, 0.06), (0.11, 0), (0.05, -0.06), (0.05, -0.016), (-0.05, -0.016), (-0.05, -0.06)]])
def board(k, kind):
    x = -1.27 if kind in ('jammer', 'beacon', 'tether') else X; z = 1.92; k.add(cutbox((x, 1.715, z), (0.94, 0.07, 0.84), 0.05, 'ConcreteDark', 0.010, axis=1), f'board_{kind}', B, C); sign(k, f'board_{kind}_sign', BOARDS[kind], (x, 1.679, z), mat='Sign')
    for a in (-0.41, 0.41): k.add(box((x + a, 1.676, z), (0.035, 0.03, 0.10), 'Steel', 0.004), f'board_{kind}_bolt{a > 0}', B, C)

# ---------- 19 Jammer ----------
BLADES = [(X - 0.44, 1.44, 2.18, -1), (X + 0.44, 1.44, 2.52, 1), (X - 0.44, 0.80, 1.86, -1), (X + 0.44, 0.80, 2.06, 1)] # x, y, height, the side its tip leans to
def jam_base(k):
    n = 'jam'
    for i, (x, y, h, s) in enumerate(BLADES):
        k.add(hull([(x + a * u, y + b * u * 0.86, z) for a in (-1, 1) for b in (-1, 1) for z, u in ((0, 0.235), (0.13, 0.235), (0.34, 0.15))], 'ConcreteDark', 0.012), f'{n}_foot{i}', B, C)
        k.add(box((x, y, 0.38), (0.24, 0.20, 0.12), 'Graphite', 0.008), f'{n}_clamp{i}', B, C)
        for q in (1, -1): k.add(box((x + q * 0.205, y, 0.12), (0.09, 0.17, 0.20), 'Graphite', 0.008), f'{n}_lug{i}{q}', B, C)
        k.add(hull([(x + a, y + b, 0.40) for a in (-0.105, 0.105) for b in (-0.05, 0.05)] + [(x + s * 0.105, y + b * 0.7, h) for b in (-0.05, 0.05)] + [(x - s * 0.105, y + b, h - 0.30) for b in (-0.05, 0.05)], 'Graphite', 0.010), f'{n}_blade{i}', B, C)
        k.add(box((x, y, 0.68), (0.225, 0.115, 0.07), 'Steel', 0.006), f'{n}_ring{i}', B, C)
        for j in range(6): # the broken bands of light around the blade
            z = 0.94 + j * 0.075 + (0.13 if j > 3 else 0) + i * 0.05; w = (0.225, 0.12, 0.225, 0.15, 0.225, 0.09)[(j + i) % 6]; o = (0.225 - w) / 2 * (1 if (j + i) % 2 else -1); lamp(k, box((x + o, y, z), (w, 0.122, 0.030), 'Violet', 0), f'{n}_band{i}{j}', 17 + i)
    many(k, n + '_bar', [((X, 1.44, 0.055), (0.46, 0.14, 0.11), 'Steel'), ((X, 0.80, 0.055), (0.46, 0.14, 0.11), 'Steel'), ((X - 0.44, 1.12, 0.055), (0.14, 0.32, 0.11), 'Steel'), ((X + 0.44, 1.12, 0.055), (0.14, 0.32, 0.11), 'Steel'), ((X, 1.12, 0.045), (0.40, 0.34, 0.09), 'Graphite')], 0.008)
    for i, P in enumerate(frame(0.24, 0.026)): lamp(k, prism(P, (X, 1.12, 0.091), (1, 0, 0), (0, 1, 0), 0.006, 'Violet'), f'{n}_core{i}', 21)

# ---------- 20 Tether ----------
def post(k, s): # s: 1 the one at the wall with the white box
    y = s * 1.47; h = 1.30 if s > 0 else 1.12; n = f'post{s}'; f = y - s * 0.19
    many(k, n, [((X, y, 0.10), (0.78, 0.46, 0.20), 'ConcreteDark'), ((X, y + s * 0.02, 0.28), (0.58, 0.40, 0.18), 'ConcreteDark')], 0.012)
    k.add(hull([(X + a, y + b, 0.36) for a in (-0.21, 0.21) for b in (-0.17, 0.17)] + [(X + a, y + b, h - 0.14) for a in (-0.21, 0.21) for b in (-0.17, 0.17)] + [(X + a, y + b, h) for a in (-0.11, 0.11) for b in (-0.15, 0.15)], 'ConcreteDark', 0.014), n + '_body', B, C)
    for q in (1, -1): k.add(box((X + q * 0.235, y, 0.52), (0.07, 0.26, 0.40), 'Graphite', 0.008), f'{n}_rib{q}', B, C); stripes(k, f'{n}_mark{q}', (X + q * 0.24 - 0.12, y - s * 0.231, 0.02), (1, 0, 0), (0, 0, 1), 0.24, 0.17, step=0.13, thick=-0.004 * s)
    k.add(box((X, f, 0.78), (0.30, 0.10, 0.36), 'Graphite', 0.010), n + '_case', B, C)
    for a, b, c, d in ((0, 0.13, 0.26, 0.05), (0, -0.13, 0.26, 0.05), (0.105, 0, 0.05, 0.22), (-0.105, 0, 0.05, 0.22)): k.add(box((X + a, f - s * 0.065, 0.78 + b), (c, 0.05, d), 'Steel', 0.006), f'{n}_lip{a}{b}', B, C)
    lamp(k, box((X, f - s * 0.060, 0.78), (0.15, 0.03, 0.20), 'Red', 0), n + '_eye', 17 if s > 0 else 18); k.add(box((X, f - s * 0.085, 0.78), (0.07, 0.03, 0.10), 'RedCore', 0), n + '_core', B, C)['cell'] = 17 if s > 0 else 18
def strand(k): # one metre of it, along x. The game stretches it between two points
    N = 9; z = [0 if i in (0, N) else 0.085 * (1 if i % 2 else -1) * (0.7 + 0.3 * (i % 3)) for i in range(N + 1)]
    for i in range(N): lamp(k, hull([(i / N + a, b, z[i] + c) for a in (-0.004, 0.004) for b in (-0.011, 0.011) for c in (-0.014, 0.014)] + [((i + 1) / N + a, b, z[i + 1] + c) for a in (-0.004, 0.004) for b in (-0.011, 0.011) for c in (-0.014, 0.014)], 'Red', 0), f'strand{i}', 19)

# ---------- 21 Stasis ----------
def stasis_base(k):
    n = 'sbase'; w = 1.18
    for i, (a, b, c, d) in enumerate(((0, 0.93, 1.60, 0.30), (0, -0.93, 1.60, 0.30), (0.93, 0, 0.30, 1.56), (-0.93, 0, 0.30, 1.56))): k.add(box((X + a, b, 0.018), (c, d, 0.084), 'Graphite', 0.010), f'{n}_rim{i}', B, C)
    k.add(box((X, 0, 0.012), (1.56, 1.56, 0.05), 'ConcreteDark', 0.006), n + '_plate', B, C)
    for i, (a, b, c, d) in enumerate(((0, 0.93, 0.86, 0.10), (0, -0.93, 0.86, 0.10), (0.93, 0, 0.10, 0.86), (-0.93, 0, 0.10, 0.86))): lamp(k, box((X + a, b, 0.062), (c, d, 0.012), 'Cyan', 0), f'{n}_lamp{i}', 17 + i)
    for i, P in enumerate(frame(1.20, 0.030) + frame(0.62, 0.030)): lamp(k, prism(P, (X, 0, 0.0375), (1, 0, 0), (0, 1, 0), 0.004, 'Cyan'), f'{n}_line{i}', 21)
    for s in (1, -1):
        for q in (1, -1): # the four arms that hold the cube lean outwards
            x, y = X + s * w, q * w; k.add(hull([(x + a - s * 0.02, y + b - q * 0.02, 0) for a in (-0.20, 0.20) for b in (-0.20, 0.20)] + [(x - s * 0.06 + a, y - q * 0.06 + b, 0.98) for a in (-0.085, 0.085) for b in (-0.085, 0.085)] + [(x - s * 0.03, y - q * 0.03, 1.14)], 'ConcreteDark', 0.014), f'{n}_arm{s}{q}', B, C)
            k.add(box((x - s * 0.135, y - q * 0.135, 0.46), (0.13, 0.13, 0.72), 'Graphite', 0.010), f'{n}_grip{s}{q}', B, C); lamp(k, box((x - s * 0.135, y - q * 0.135, 0.84), (0.10, 0.10, 0.05), 'Cyan', 0), f'{n}_tip{s}{q}', 21)
            stripes(k, f'{n}_mark{s}{q}', (x + s * 0.03 - 0.14, y - q * 0.225, 0.03), (1, 0, 0), (0, -q * 0.12, 1), 0.28, 0.18, step=0.14, thick=0.004 * q)
CW, CH = 0.84, 2.16 # half the width of the cube and its height
def cage(k): # panels of light, their edges and a thin grid
    n = 'cage'; z = 0.05
    for i, (a, b, u) in enumerate(((0, CW, 0), (0, -CW, 0), (CW, 0, 1), (-CW, 0, 1))): k.add(box((X + a, b, z + CH / 2), ((0.012, CW * 2, CH) if u else (CW * 2, 0.012, CH)), 'CrystalDeep', 0), f'{n}_side{i}', B, C)
    k.add(box((X, 0, z + CH), (CW * 2, CW * 2, 0.012), 'CrystalDeep', 0), n + '_top', B, C); e = 0.026
    for s in (1, -1):
        for q in (1, -1): k.add(box((X + s * CW, q * CW, z + CH / 2), (e, e, CH), 'CrystalEdge', 0), f'{n}_post{s}{q}', B, C)
        for h in (0, CH): k.add(box((X, s * CW, z + h), (CW * 2, e, e), 'CrystalEdge', 0), f'{n}_beamx{s}{h}', B, C); k.add(box((X + s * CW, 0, z + h), (e, CW * 2, e), 'CrystalEdge', 0), f'{n}_beamy{s}{h}', B, C)
        for g in (-0.28, 0.28): k.add(box((X + g, s * CW, z + CH / 2), (0.007, 0.018, CH), 'CrystalLight', 0), f'{n}_vx{s}{g}', B, C); k.add(box((X + s * CW, g, z + CH / 2), (0.018, 0.007, CH), 'CrystalLight', 0), f'{n}_vy{s}{g}', B, C)
        for j in (1, 2, 3): h = z + CH * j / 4; k.add(box((X, s * CW, h), (CW * 2, 0.018, 0.007), 'CrystalLight', 0), f'{n}_hx{s}{j}', B, C); k.add(box((X + s * CW, 0, h), (0.018, CW * 2, 0.007), 'CrystalLight', 0), f'{n}_hy{s}{j}', B, C)

# ---------- 22 Lockdown ----------
BARS, PART, DROP = [-1.23 + i * 0.41 for i in range(7)], 0.93, (0, 0.84, 1.68) # where the bars stand, how long one of their three sections is, how high the sections start when it is shut
def lock_frame(k):
    n = 'lframe'
    with k.at(ACROSS):
        for s in (1, -1):
            many(k, f'{n}_post{s}', [((s * 1.60, 0, 0.40), (0.30, 0.62, 0.80), 'ConcreteDark'), ((s * 1.615, 0, 1.36), (0.27, 0.48, 1.12), 'ConcreteDark'), ((s * 1.59, 0, 2.18), (0.32, 0.60, 0.52), 'ConcreteDark'), ((s * 1.56, 0, 2.93), (0.38, 0.74, 0.94), 'Concrete')], 0.014)
            for q in (1, -1): # the emergency release, on both sides of the gate
                k.add(box((s * 1.595, q * 0.262, 1.28), (0.21, 0.05, 0.46), 'Graphite', 0.008), f'{n}_plate{s}{q}', B, C); k.add(box((s * 1.595, q * 0.30, 1.28), (0.13, 0.05, 0.20), 'Yellow', 0.008), f'{n}_grip{s}{q}', B, C); lamp(k, box((s * 1.595, q * 0.29, 1.45), (0.13, 0.012, 0.045), 'Lime', 0), f'{n}_free{s}{q}', 21)
        many(k, n + '_beam', [((0, 0.27, 2.98), (2.78, 0.15, 0.80), 'ConcreteDark'), ((0, -0.27, 2.98), (2.78, 0.15, 0.80), 'ConcreteDark'), ((0, 0, 3.35), (2.78, 0.42, 0.08), 'Graphite'), ((-0.62, 0, 3.41), (1.20, 0.66, 0.06), 'Concrete'), ((0.66, 0, 3.41), (1.16, 0.66, 0.06), 'Concrete')], 0.014)
        for q in (1, -1): stripes(k, f'{n}_mark{q}', (-1.33, q * 0.3455, 2.78), (1, 0, 0), (0, 0, 1), 2.66, 0.42, step=0.36, thick=-0.005 * q); many(k, f'{n}_lip{q}', [((0, q * 0.30, 2.60), (2.78, 0.12, 0.06), 'Steel')], 0.008)
        for i, x in enumerate(BARS): k.add(box((x, 0, 0.008), (0.34, 0.30, 0.020), 'Mark', 0), f'{n}_shoe{i}', B, C); [lamp(k, box((x, q * 0.19, 0.014), (0.30, 0.030, 0.014), 'Red', 0), f'{n}_spot{i}{q}', 18) for q in (1, -1)]
        for x in (-1.44, 1.44): k.add(box((x, 0, 1.30), (0.05, 0.22, 2.60), 'Carbon', 0.004), f'{n}_rail{x}', B, C)
def bar(k, i): # one section, its foot at 0. They slide into each other
    n = f'bar{i}'; w = (0.27, 0.225, 0.18)[i]; k.add(box((0, 0, PART / 2), (w, w * 0.85, PART), 'Graphite' if i % 2 else 'Steel', 0.010), n, B, C); k.add(box((0, 0, PART - 0.05), (w + 0.05, w * 0.85 + 0.05, 0.09), 'Graphite', 0.008), n + '_collar', B, C)
    for q in (1, -1): k.add(box((0, q * (w * 0.425 + 0.001), PART / 2 - 0.02), (w * 0.34, 0.008, PART - 0.24), 'Carbon', 0), f'{n}_slot{q}', B, C)
    if not i: k.add(box((0, 0, 0.10), (0.30, 0.26, 0.07), 'Graphite', 0.008), n + '_shoe', B, C); lamp(k, box((0, 0, 0.035), (0.25, 0.21, 0.06), 'Red', 0), n + '_foot', 17)

# ---------- 23 Beacon ----------
HORN = V((X, 0.98, 1.98))
def beacon_arm(k):
    n = 'barm'; many(k, n, [((X, 1.60, 1.05), (0.62, 0.30, 2.10), 'ConcreteDark'), ((X, 1.52, 2.42), (0.86, 0.46, 0.50), 'ConcreteDark'), ((X, 1.42, 2.71), (0.94, 0.66, 0.10), 'Concrete'), ((X, 1.60, 0.12), (0.80, 0.30, 0.24), 'Concrete')], 0.014)
    for s in (1, -1): k.add(box((X + s * 0.25, 1.33, 1.98), (0.09, 0.46, 0.20), 'Graphite', 0.010), f'{n}_fork{s}', B, C); k.add(hull([(X + s * 0.25 + a, y, z) for a in (-0.05, 0.05) for y, z in ((1.46, 0.95), (1.46, 1.15), (1.12, 1.62), (1.24, 1.68))], 'Graphite', 0.010), f'{n}_brace{s}', B, C)
    stripes(k, n + '_mark', (X - 0.40, 1.289, 2.24), (1, 0, 0), (0, 0, 1), 0.80, 0.30, step=0.28, thick=-0.005); stripes(k, n + '_low', (X - 0.26, 1.449, 0.30), (1, 0, 0), (0, 0, 1), 0.52, 0.40, step=0.22, thick=-0.004)
def ring4(k, name, y0, y1, a0, a1, t, mat, cell=None): # four slanted plates between a square at y0 and one at y1
    for i, (p, q) in enumerate((((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1)))):
        P = [(HORN.x + c[0] * r, y, HORN.z + c[1] * r) for y, a in ((y0, a0), (y1, a1)) for r in (a, a + t) for c in (p, q)]; o = k.add(hull(P, mat, 0.006 if cell is None else 0), f'{name}{i}', B, C)
        if cell is not None: o['cell'] = cell
def horn(k):
    n = 'horn'; F = 0.50; ring4(k, n, F, 1.06, 0.40, 0.26, 0.055, 'Graphite'); k.add(box((HORN.x, 1.13, HORN.z), (0.62, 0.16, 0.62), 'Graphite', 0.014), n + '_back', B, C); k.add(box((HORN.x, 1.24, HORN.z), (0.36, 0.10, 0.36), 'Steel', 0.010), n + '_hub', B, C)
    ring4(k, n + '_skin', F + 0.012, 1.05, 0.388, 0.248, 0.010, 'RedDim', 20); ring4(k, n + '_lip', F - 0.014, F + 0.012, 0.402, 0.402, 0.050, 'Red', 17)
    ring4(k, n + '_mid', 0.68, 1.05, 0.225, 0.17, 0.030, 'Graphite'); ring4(k, n + '_midlip', 0.664, 0.682, 0.222, 0.222, 0.036, 'Red', 18); ring4(k, n + '_in', 0.80, 1.05, 0.095, 0.085, 0.030, 'Graphite'); ring4(k, n + '_inlip', 0.784, 0.802, 0.092, 0.092, 0.036, 'Red', 19); lamp(k, box((HORN.x, 0.93, HORN.z), (0.10, 0.10, 0.10), 'Red', 0), n + '_core', 19)

# ---------- 24 Recall ----------
def recall_pad(k):
    n = 'pad'; k.add(hull([(X + a * u, b * u, z) for a in (-1, 1) for b in (-1, 1) for z, u in ((0, 0.82), (0.05, 0.82), (0.105, 0.74))], 'ConcreteDark', 0.012), n, B, C); k.add(box((X, 0, 0.100), (1.30, 1.30, 0.030), 'Graphite', 0.008), n + '_top', B, C); k.add(box((X, 0, 0.1155), (1.16, 1.16, 0.006), 'Mark', 0), n + '_field', B, C)
    for j, s in enumerate((0.94, 0.56)):
        for i, P in enumerate(frame(s, 0.085)): lamp(k, prism(P, (X, 0, 0.1185), (1, 0, 0), (0, 1, 0), 0.006, 'Violet'), f'{n}_ring{j}{i}', 17 + j)
    lamp(k, box((X, 0, 0.121), (0.17, 0.17, 0.010), 'Violet', 0), n + '_core', 19)
    for s in (1, -1):
        for q in (1, -1):
            k.add(box((X + s * 0.70, q * 0.70, 0.075), (0.30, 0.30, 0.15), 'Concrete', 0.012), f'{n}_corner{s}{q}', B, C); stripes(k, f'{n}_mark{s}{q}', (X + s * 0.70 - 0.13, q * 0.8505, 0.015), (1, 0, 0), (0, 0, 1), 0.26, 0.115, step=0.12, thick=-0.004 * q)
        k.add(box((X + s * 0.83, 0, 0.06), (0.14, 0.24, 0.12), 'Graphite', 0.008), f'{n}_plug{s}', B, C); lamp(k, box((X + s * 0.83, 0, 0.123), (0.08, 0.13, 0.012), 'Violet', 0), f'{n}_link{s}', 20)

SETS = dict(Jammer=jam_base, TetherA=lambda k: post(k, 1), TetherB=lambda k: post(k, -1), Strand=strand, StasisBase=stasis_base, Cage=cage, LockFrame=lock_frame, Bar0=lambda k: bar(k, 0), Bar1=lambda k: bar(k, 1), Bar2=lambda k: bar(k, 2), BeaconArm=beacon_arm, Horn=horn, RecallPad=recall_pad, **{'Board' + q.title(): (lambda q: lambda k: board(k, q))(q) for q in BOARDS})
SHOW = dict(jammer=('Jammer', 'BoardJammer'), tether=('TetherA', 'TetherB', 'Strand', 'BoardTether'), stasis=('StasisBase', 'Cage', 'BoardStasis'), lockdown=('LockFrame', *[f'Copy{i}' for i in range(21)], 'BoardLockdown'), beacon=('BeaconArm', 'Horn', 'BoardBeacon'), recall=('RecallPad', 'BoardRecall'))
def build(scene):
    k = Kit(scene); k.set = {}
    for name, f in dict(SETS, Pillar=pillar, Box=white).items(): n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    for i in range(21): n = len(k.parts); bar(k, i % 3); k.set[f'Copy{i}'] = k.parts[n:] # only for the pictures
    return k
def pose(k, on=True): # at work, for the pictures
    T = dict(Strand=M.Translation((X, -1.20, 0.78)) @ M.Rotation(math.pi / 2, 4, 'Z') @ M.Diagonal((2.40, 1, 1, 1)), **{f'Copy{i}': ACROSS @ M.Translation((BARS[i // 3], 0, DROP[i % 3])) for i in range(21)})
    for n, m in T.items():
        for o in k.set[n]: o.matrix_world = m if on else M.Identity(4)
