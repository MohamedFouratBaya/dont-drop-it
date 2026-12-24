# T25 to T36, the extra traps: Blackout, Gravity Shift, Mirror Hall, Battery Leech, Silence, Pulse Floor, Rust Field, Hunter Nest, Reverse Gate, Phantom Ping, Shifting Corridor and Countdown.
# No picture sheet exists for these. They follow the written plan and the shapes of the other three groups: worn concrete, graphite, hazard stripes, painted signs and the white box.
# The wall that carries the white box is y = 1.75 and the passage runs along x, as in trick.py. The Reverse Gate stands on the line x = 2, the Shifting Corridor on x = 2 and x = -2.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from floor import stripes, lamp, white, B, C
from wall import pillar, many
from trick import sign, rect, corners, ACROSS
from control import frame, stroke, X
KINDS = ('blackout', 'gravity', 'mirror', 'leech', 'silence', 'pulse', 'rust', 'nest', 'reverse', 'phantom', 'shift', 'countdown')
BOLT = [(0.06, 0.24), (-0.13, -0.03), (-0.02, -0.03), (-0.06, -0.24), (0.13, 0.05), (0.02, 0.05)]
def up(x, s=1, w=0.05): return [(x - w, -0.17 * s), (x + w, -0.17 * s), (x + w, 0.03 * s), (x + 0.12, 0.03 * s), (x, 0.18 * s), (x - 0.12, 0.03 * s), (x - w, 0.03 * s)][::1 if s > 0 else -1]
def chevron(x, s=1, h=0.17): return [(x - s * 0.06, -h), (x - s * 0.01, -h), (x + s * 0.09, 0), (x - s * 0.01, h), (x - s * 0.06, h), (x + s * 0.04, 0)][::1 if s > 0 else -1]
DIAMOND = [(0, 0.20), (-0.13, 0), (0, -0.20), (0.13, 0)]
BOARDS = dict(blackout=corners(0.32, 0.28) + [BOLT], gravity=[up(-0.15), up(0.15, -1), rect(0, 0.27, 0.56, 0.022), rect(0, -0.27, 0.56, 0.022)], mirror=[rect(0, 0, 0.022, 0.56), chevron(-0.20, -1), chevron(0.20, 1)], leech=[rect(-0.04, 0, 0.44, 0.022 + 0.24), rect(0.22, 0, 0.05, 0.12)],
    silence=frame(0.20, 0.028, -0.20) + [stroke((0.02, 0.16), (0.30, -0.16), 0.03), stroke((0.30, 0.16), (0.02, -0.16), 0.03)], pulse=[rect((i - 1) * 0.18, (j - 1) * 0.18, 0.145, 0.145) for i in range(3) for j in range(3) if (i + j) % 2 == 0] + [q for i in range(3) for j in range(3) if (i + j) % 2 for q in [[(a, b + (j - 1) * 0.18) for a, b in P] for P in frame(0.125, 0.018, (i - 1) * 0.18)]],
    rust=[[(-0.20, 0.24), (-0.20, -0.02), (-0.09, -0.12), (-0.03, -0.24), (-0.03, 0.24)], [(0.03, 0.24), (0.03, -0.08), (0.10, 0.02), (0.20, -0.10), (0.20, 0.24)]], nest=frame(0.50, 0.026) + [rect(0, 0.02, 0.18, 0.09), stroke((-0.09, 0.00), (-0.19, -0.13), 0.02), stroke((0.09, 0.00), (0.19, -0.13), 0.02), stroke((-0.05, -0.02), (-0.07, -0.15), 0.02), stroke((0.05, -0.02), (0.07, -0.15), 0.02)],
    reverse=[chevron(-0.20), chevron(-0.03), rect(0.20, 0, 0.045, 0.46)], phantom=[stroke(DIAMOND[i], DIAMOND[(i + 1) % 4]) for i in range(4)] + [rect(-0.27, 0.10, 0.12, 0.02), rect(0.27, -0.06, 0.14, 0.02), rect(0.24, 0.13, 0.08, 0.02), rect(-0.25, -0.12, 0.08, 0.02)], shift=[rect(-0.24, 0, 0.09, 0.48), rect(0.24, 0.17, 0.09, 0.14), rect(0.24, -0.17, 0.09, 0.14), [(-0.13, 0.02), (-0.13, -0.02), (0.03, -0.02), (0.03, -0.08), (0.14, 0), (0.03, 0.08), (0.03, 0.02)]], countdown=corners(0.32, 0.28) + [rect(-0.12, 0.15, 0.15, 0.028), rect(0.12, 0, 0.15, 0.028), rect(-0.12, -0.15, 0.15, 0.028), rect(-0.055, 0.075, 0.028, 0.12), rect(-0.055, -0.075, 0.028, 0.12), rect(-0.185, 0.075, 0.028, 0.12), rect(-0.185, -0.075, 0.028, 0.12), rect(0.055, 0.075, 0.028, 0.12), rect(0.185, -0.075, 0.028, 0.12), rect(0.12, 0.15, 0.15, 0.028), rect(0.12, -0.15, 0.15, 0.028)])
def board(k, kind): # always above the white box: most of these machines cover the rest of the wall
    x, w = dict(mirror=(1.37, 0.60), silence=(1.29, 0.80)).get(kind, (1.12, 0.86)); z = 2.42; s = min(1, w / 0.78); k.add(cutbox((x, 1.715, z), (w, 0.07, 0.80), 0.05, 'ConcreteDark', 0.010, axis=1), f'board_{kind}', B, C); sign(k, f'board_{kind}_sign', [[(a * s, b * s) for a, b in q] for q in BOARDS[kind]], (x, 1.679, z), mat='Sign')
    for a in (0.06 - w / 2, w / 2 - 0.06): k.add(box((x + a, 1.676, z), (0.035, 0.03, 0.10), 'Steel', 0.004), f'board_{kind}_bolt{a > 0}', B, C)
def outline(k, name, w, at, u, v, t, mat, cell, size=0.03, x=0): # a square of light on any surface
    for i, P in enumerate(frame(w, size, x)): lamp(k, prism(P, at, u, v, t, mat), f'{name}{i}', cell)

# ---------- 25 Blackout ----------
def blackout(k): # a transformer over the passage. Its lamps are the last light that is left
    n = 'black'; many(k, n + '_arm', [((X, 1.62, 1.30), (0.56, 0.26, 2.60), 'ConcreteDark'), ((X, 1.58, 0.14), (0.86, 0.34, 0.28), 'Concrete'), ((X - 0.40, 1.62, 2.45), (0.20, 0.24, 0.90), 'Graphite'), ((X + 0.40, 1.62, 2.45), (0.20, 0.24, 0.90), 'Graphite')], 0.014)
    k.add(hull([(X + a, y, z) for a in (-0.78, 0.78) for y, z in ((1.74, 2.62), (1.74, 3.34), (-0.62, 3.34), (-0.92, 3.16), (-0.92, 2.86), (-0.62, 2.62))], 'Graphite', 0.016), n + '_case', B, C)
    for i, y in enumerate((1.38, 0.86, 0.34, -0.18)): k.add(box((X, y, 2.98), (1.72, 0.13, 0.80), 'Steel' if i % 2 else 'ConcreteDark', 0.012), f'{n}_rib{i}', B, C)
    for s in (1, -1): # hazard bands and louvres on both long sides
        stripes(k, f'{n}_mark{s}', (X + s * 0.782, -0.10, 2.70), (0, 1, 0), (0, 0, 1), 0.38, 0.50, step=0.22, thick=0.004 * s)
        for j in range(4): k.add(box((X + s * 0.785, 0.60, 2.78 + j * 0.13), (0.03, 0.34, 0.05), 'Steel', 0.004, rot=(0, s * 0.5, 0)), f'{n}_vent{s}{j}', B, C)
        for j in range(3): w = 0.20 - j * 0.045; k.add(box((X + s * 0.42, -0.46, 3.38 + j * 0.09), (w, w, 0.10), 'Ceramic' if j % 2 == 0 else 'Graphite', 0.008), f'{n}_ins{s}{j}', B, C)
        lamp(k, box((X + s * 0.50, 0.30, 2.605), (0.10, 1.70, 0.035), 'Cyan', 0), f'{n}_tube{s}', 17 if s > 0 else 18); many(k, f'{n}_cage{s}', [((X + s * 0.50, y, 2.590), (0.17, 0.035, 0.07), 'Steel') for y in (1.10, 0.57, 0.03, -0.50)], 0.004)
        lamp(k, box((X + s * 0.292, 1.60, 1.40), (0.03, 0.10, 1.70), 'Red', 0), f'{n}_strip{s}', 20)
    lamp(k, box((X, -0.925, 3.01), (1.10, 0.03, 0.12), 'Red', 0), n + '_nose', 20); k.add(box((X, 0.30, 2.60), (0.46, 1.30, 0.07), 'Carbon', 0.006), n + '_belly', B, C); outline(k, n + '_core', 0.30, (X, 0.30, 2.563), (1, 0, 0), (0, -1, 0), 0.006, 'Red', 19)
    k.add(box((X, 1.45, 1.36), (0.46, 0.10, 0.82), 'Graphite', 0.012), n + '_plate', B, C); stripes(k, n + '_low', (X - 0.22, 1.3995, 0.99), (1, 0, 0), (0, 0, 1), 0.44, 0.13, step=0.15, thick=-0.004)
    for s in (1, -1): many(k, f'{n}_jaw{s}', [((X + s * 0.13, 1.375, 1.64), (0.05, 0.07, 0.16), 'Steel'), ((X + s * 0.13, 1.375, 1.22), (0.05, 0.07, 0.12), 'Steel')], 0.004)
def breaker(k): # the big switch; it turns around its lower end
    many(k, 'brk', [((X - 0.13, 1.345, 1.42), (0.028, 0.05, 0.48), 'Orange'), ((X + 0.13, 1.345, 1.42), (0.028, 0.05, 0.48), 'Orange'), ((X, 1.335, 1.68), (0.40, 0.07, 0.07), 'Yellow'), ((X, 1.35, 1.22), (0.32, 0.06, 0.05), 'Graphite')], 0.006)

# ---------- 26 Gravity Shift ----------
GY = 0.92 # how far from the middle its projector stands
def octa(r, c=0.4142): return [(r, r * c), (r * c, r), (-r * c, r), (-r, r * c), (-r, -r * c), (-r * c, -r), (r * c, -r), (r, -r * c)]
def grav_base(k):
    n = 'grav'
    for i, (r, z0, z1, m) in enumerate(((0.80, 0, 0.16, 'ConcreteDark'), (0.66, 0.16, 0.30, 'Concrete'), (0.50, 0.30, 0.42, 'Graphite'))): k.add(prism(octa(r), (X, GY, z0), (1, 0, 0), (0, 1, 0), z1 - z0, m, 0.014, 0.95), f'{n}_step{i}', B, C)
    for i in range(4): # four claws that lean over the middle
        with k.at(M.Translation((X, GY, 0)) @ M.Rotation(math.pi / 4 + i * math.pi / 2, 4, 'Z')):
            k.add(hull([(x, y, z) for y in (-0.10, 0.10) for x, z in ((0.44, 0.24), (0.76, 0.24), (0.90, 0.86), (0.72, 0.78))], 'ConcreteDark', 0.012), f'{n}_claw{i}', B, C); k.add(hull([(x, y, z) for y in (-0.075, 0.075) for x, z in ((0.71, 0.80), (0.90, 0.86), (0.66, 1.58), (0.60, 1.50))], 'Graphite', 0.010), f'{n}_tine{i}', B, C)
            k.add(box((0.80, 0, 0.82), (0.26, 0.24, 0.10), 'Steel', 0.008, rot=(0, -0.24, 0)), f'{n}_joint{i}', B, C); lamp(k, hull([(x, y, z) for y in (-0.03, 0.03) for x, z in ((0.700, 0.90), (0.730, 0.90), (0.620, 1.46), (0.600, 1.42))], 'Cyan', 0), f'{n}_line{i}', 17 + i)
    lamp(k, box((X, GY, 0.425), (0.34, 0.34, 0.03), 'Cyan', 0), n + '_eye', 21); outline(k, n + '_ring', 0.62, (X, GY, 0.421), (1, 0, 0), (0, 1, 0), 0.006, 'Cyan', 21)
    stripes(k, n + '_mark', (X - 0.31, GY - 0.800, 0.02), (1, 0, 0), (0, 0.24, 1), 0.62, 0.12, step=0.16, thick=-0.006)
    for s in (1, -1): k.add(box((X + s * 0.34, 1.62, 0.55), (0.16, 0.26, 1.10), 'Graphite', 0.010), f'{n}_duct{s}', B, C)
def grav_frame(k, i): # square frames around the core, one inside the other. Their middle is at 0
    r, w = (0.44, 0.31)[i], (0.075, 0.060)[i]
    for j, (a, b, c, d) in enumerate(((0, r, 2 * r + w, w), (0, -r, 2 * r + w, w), (r, 0, w, 2 * r - w), (-r, 0, w, 2 * r - w))): k.add(box((a, b, 0), (c, d, w), 'Graphite' if i else 'Steel', 0.010), f'gframe{i}{j}', B, C); lamp(k, box((a, b, 0), (c * 0.62, d + 0.006, 0.018) if d == w else (c + 0.006, d * 0.62, 0.018), 'Cyan', 0), f'gframe{i}_lit{j}', 22)
def grav_core(k): k.add(hull([(0.15, 0, 0), (-0.15, 0, 0), (0, 0.15, 0), (0, -0.15, 0), (0, 0, 0.27), (0, 0, -0.27)], 'Crystal', 0.007), 'gcore', B, C)

# ---------- 27 Mirror Hall ----------
MIR = [(-1.21, 0), (-0.35, 1), (0.51, 2)] # the middle of its three leaves
def mirror_frame(k):
    n = 'mir'; many(k, n, [((X, 1.70, 1.46), (2.72, 0.10, 2.80), 'Carbon'), ((X, 1.52, 0.13), (2.80, 0.46, 0.26), 'ConcreteDark'), ((X, 1.52, 2.93), (2.80, 0.46, 0.24), 'ConcreteDark'), ((X, 1.50, 3.11), (2.50, 0.36, 0.12), 'Concrete')], 0.014)
    for i in range(4): x = X + (i - 1.5) * 0.86; k.add(box((x, 1.56, 1.53), (0.085, 0.36, 2.56), 'Graphite', 0.010), f'{n}_post{i}', B, C); [k.add(box((x, 1.36, z), (0.13, 0.07, 0.20), 'Steel', 0.008), f'{n}_clip{i}{j}', B, C) for j, z in enumerate((0.45, 1.53, 2.62))]
    stripes(k, n + '_mark', (X - 1.30, 1.2895, 0.05), (1, 0, 0), (0, 0, 1), 2.60, 0.16, step=0.24, thick=-0.004)
    for i, (x, _) in enumerate(MIR): lamp(k, box((x, 1.285, 2.93), (0.52, 0.03, 0.05), 'Cyan', 0), f'{n}_lamp{i}', 17 + i)
def mirror_leaf(k): # one leaf around its own axis: steel in front, glass behind. The game puts the picture on the glass
    k.add(box((0, 0, 0), (0.74, 0.055, 2.50), 'Graphite', 0.008), 'leaf', B, C); k.add(box((0, 0.034, 0), (0.66, 0.016, 2.40), 'Obsidian', 0.004), 'leaf_glass', B, C)
    for j, z in enumerate((-0.84, 0, 0.84)): k.add(hull([(a, y, z + c) for a, y, c in ((-0.33, -0.028, -0.38), (0.33, -0.028, -0.38), (-0.33, -0.028, 0.38), (0.33, -0.028, 0.38), (-0.20, -0.085, -0.24), (0.20, -0.085, -0.24), (-0.20, -0.085, 0.24), (0.20, -0.085, 0.24))], 'Steel' if j == 1 else 'ConcreteDark', 0.008), f'leaf_plate{j}', B, C)

# ---------- 28 Battery Leech ----------
def leech(k, s): # s: 1 the terminal at the wall with the white box, -1 the one opposite
    n = f'leech{s}'; f = lambda y: s * y
    many(k, n, [((X, f(1.55), 0.12), (1.04, 0.42, 0.24), 'ConcreteDark'), ((X, f(1.60), 1.16), (0.86, 0.30, 1.84), 'Graphite'), ((X, f(1.56), 2.14), (0.98, 0.40, 0.20), 'ConcreteDark')], 0.014)
    for q in (1, -1): many(k, f'{n}_side{q}', [((X + q * 0.41, f(1.46), 1.14), (0.12, 0.18, 1.72), 'Concrete')], 0.012); k.add(box((X + q * 0.29, f(1.62), 2.55), (0.12, 0.16, 0.66), 'Graphite', 0.008), f'{n}_duct{q}', B, C)
    for i in range(4): # the battery: four cells that fill from below
        z = 1.22 + i * 0.205; k.add(box((X, f(1.445), z), (0.62, 0.05, 0.175), 'Steel', 0.006), f'{n}_cell{i}', B, C); lamp(k, box((X, f(1.415), z), (0.50, 0.03, 0.105), 'Cyan', 0), f'{n}_level{i}', 17 + i)
    k.add(box((X, f(1.44), 0.70), (0.64, 0.05, 0.52), 'Carbon', 0.006), n + '_mouth', B, C); stripes(k, n + '_mark', (X - 0.45, f(1.3395), 0.04), (1, 0, 0), (0, 0, 1), 0.90, 0.16, step=0.18, thick=-0.004 * s)
def leech_claw(k, s): # three flat prongs that come out of the terminal
    f = lambda y: s * y; k.add(box((X, f(1.40), 0.70), (0.52, 0.09, 0.42), 'Graphite', 0.010), f'claw{s}', B, C)
    for i, z in enumerate((0.56, 0.70, 0.84)): k.add(hull([(X + a * w, f(y), z + c) for a in (-1, 1) for c in (-0.022, 0.022) for y, w in ((1.38, 0.21), (1.20, 0.21), (1.13, 0.13))], 'Steel', 0.006), f'claw{s}_prong{i}', B, C); lamp(k, box((X, f(1.118), z), (0.22, 0.030, 0.03), 'Cyan', 0), f'claw{s}_tip{i}', 21)

# ---------- 29 Silence ----------
def silence(k): # a wall of sound-swallowing wedges around a mute horn
    n = 'sil'; many(k, n, [((X, 1.66, 1.42), (2.34, 0.18, 2.24), 'Graphite'), ((X, 1.52, 0.15), (2.40, 0.46, 0.30), 'ConcreteDark'), ((X, 1.56, 2.62), (2.40, 0.38, 0.18), 'ConcreteDark')], 0.014); W = 0.45
    for i in range(5):
        for j in range(5):
            if 1 <= i <= 3 and 1 <= j <= 3: continue
            x, z = X + (i - 2) * W, 1.42 + (j - 2) * 0.435; a, b = (0.215, 0.03) if (i + j) % 2 else (0.03, 0.208); k.add(hull([(x + p * 0.215, 1.575, z + q * 0.208) for p in (-1, 1) for q in (-1, 1)] + [(x + p * a, 1.27, z + q * b) for p in (-1, 1) for q in (-1, 1)], 'Fabric', 0.006), f'{n}_wedge{i}{j}', B, C)
    k.add(box((X, 1.50, 1.42), (1.34, 0.20, 1.29), 'ConcreteDark', 0.014), n + '_box', B, C); k.add(box((X, 1.395, 1.42), (1.16, 0.02, 1.11), 'Carbon', 0.004), n + '_well', B, C)
    for a, b, c, d in ((0, 0.60, 1.34, 0.09), (0, -0.60, 1.34, 0.09), (0.625, 0, 0.09, 1.11), (-0.625, 0, 0.09, 1.11)): k.add(box((X + a, 1.36, 1.42 + b), (c, 0.10, d), 'Graphite', 0.010), f'{n}_rim{a}{b}', B, C)
    outline(k, n + '_ring', 1.04, (X, 1.384, 1.42), (1, 0, 0), (0, 0, 1), 0.006, 'Violet', 17); stripes(k, n + '_mark', (X - 1.14, 1.2895, 0.06), (1, 0, 0), (0, 0, 1), 2.28, 0.18, step=0.24, thick=-0.004)
    for s in (1, -1): k.add(box((X + s * 1.12, 1.58, 2.86), (0.12, 0.16, 0.34), 'Graphite', 0.008), f'{n}_pipe{s}', B, C)
def damper(k, i): # square plates in front of each other; they pump without a sound
    r, y, m = ((0.42, 1.33, 'Graphite'), (0.29, 1.24, 'Steel'), (0.16, 1.15, 'Graphite'))[i]; k.add(hull([(X + p * r * u, yy, 1.42 + q * r * u) for p in (-1, 1) for q in (-1, 1) for yy, u in ((y + 0.045, 1), (y - 0.01, 1), (y - 0.045, 0.80))], m, 0.010), f'damp{i}', B, C)
    if i < 2: outline(k, f'damp{i}_ring', r * 1.52, (X, y - 0.0455, 1.42), (1, 0, 0), (0, 0, 1), -0.005, 'Violet', 18 + i, 0.022)
    else: [lamp(k, prism([(a, b) for a, b in stroke((-0.075, 0.075 * s), (0.075, -0.075 * s), 0.035)], (X, y - 0.0465 - 0.0005 * s, 1.42), (1, 0, 0), (0, 0, 1), -0.006, 'Violet'), f'damp_x{s}', 20) for s in (1, -1)]

# ---------- 30 Pulse Floor ----------
PF = [-0.98, 0, 0.98] # the middle of the rows, along and across
def pulse_floor(k):
    n = 'pf'; k.add(box((0, 0, 0.004), (3.02, 3.02, 0.028), 'Carbon', 0.004), n + '_bed', B, C)
    for s in (1, -1): k.add(box((0, s * 1.56, 0.016), (3.24, 0.13, 0.06), 'Graphite', 0.008), f'{n}_rimx{s}', B, C); k.add(box((s * 1.56, 0, 0.016), (0.13, 3.0, 0.06), 'Graphite', 0.008), f'{n}_rimy{s}', B, C); stripes(k, f'{n}_mark{s}', (s * 1.56 - 0.05, -1.40, 0.0465), (1, 0, 0), (0, 1, 0), 0.10, 2.80, step=0.20, thick=0.003)
    for i, x in enumerate(PF):
        for j, y in enumerate(PF):
            q = i * 3 + j; k.add(cutbox((x, y, 0.026), (0.90, 0.90, 0.030), 0.09, 'ConcreteDark' if q % 2 else 'Concrete', 0.010), f'{n}_tile{q}', B, C)
            outline(k, f'{n}_lit{q}', 0.62, (x, y, 0.0412), (1, 0, 0), (0, 1, 0), 0.004, 'Cyan', 17 + q, 0.05); lamp(k, box((x, y, 0.043), (0.16, 0.16, 0.006), 'Cyan', 0), f'{n}_dot{q}', 17 + q)
def metronome(k): # shows the rhythm: four squares of light and a swinging arm
    n = 'met'; x = -0.95; k.add(hull([(x + a * w, y, z) for a in (-1, 1) for z, w, d in ((0.05, 0.46, 0.34), (0.26, 0.46, 0.34), (1.84, 0.24, 0.20), (1.98, 0.14, 0.16)) for y in (1.75, 1.75 - d)], 'ConcreteDark', 0.014), n, B, C)
    k.add(hull([(x + a * w, y, z) for a in (-1, 1) for z, w, d in ((0.56, 0.29, 0.315), (1.70, 0.15, 0.225)) for y in (1.75 - d + 0.02, 1.75 - d - 0.02)], 'Carbon', 0.006), n + '_face', B, C)
    for i in range(4): lamp(k, box((x - 0.27 + i * 0.18, 1.395, 0.40), (0.13, 0.05, 0.13), 'Cyan', 0), f'{n}_beat{i}', 26 + i)
    k.add(box((x, 1.40, 0.16), (0.80, 0.05, 0.17), 'Graphite', 0.008), n + '_foot', B, C); stripes(k, n + '_mark', (x - 0.38, 1.3745, 0.09), (1, 0, 0), (0, 0, 1), 0.76, 0.14, step=0.18, thick=-0.004)
def met_arm(k): many(k, 'marm', [((0, 0, 0.56), (0.045, 0.03, 1.14), 'Steel'), ((0, 0, 0), (0.14, 0.05, 0.14), 'Graphite')], 0.006); k.add(hull([(a, y, z) for y in (-0.035, 0.035) for a, z in ((-0.11, 0.84), (0.11, 0.84), (-0.07, 0.62), (0.07, 0.62))], 'Orange', 0.008), 'marm_weight', B, C) # turns around 0

# ---------- 31 Rust Field ----------
def rust(k): # a hopper full of corrosion over a row of nozzles
    n = 'rust'; many(k, n, [((X, 1.50, 0.14), (1.72, 0.50, 0.28), 'ConcreteDark')], 0.014)
    k.add(hull([(X + a * w, y, z) for a in (-1, 1) for z, w, d in ((1.20, 0.34, 0.42), (1.92, 0.84, 0.86), (2.46, 0.84, 0.86)) for y in (1.74, 1.74 - d)], 'Rust', 0.016), n + '_hopper', B, C)
    for s in (1, -1):
        k.add(box((X + s * 0.66, 1.56, 1.02), (0.15, 0.20, 1.60), 'Graphite', 0.010), f'{n}_leg{s}', B, C); k.add(box((X + s * 0.88, 1.32, 2.19), (0.10, 0.16, 0.62), 'RustDark', 0.010), f'{n}_rib{s}', B, C); k.add(box((X + s * 0.30, 0.87, 2.19), (0.14, 0.07, 0.62), 'RustDark', 0.010), f'{n}_front{s}', B, C)
    many(k, n + '_rim', [((X, 0.90, 2.48), (1.84, 0.14, 0.13), 'RustDark'), ((X + 0.87, 1.36, 2.48), (0.12, 0.80, 0.13), 'RustDark'), ((X - 0.87, 1.36, 2.48), (0.12, 0.80, 0.13), 'RustDark')], 0.010)
    R = k.rnd
    for i in range(9): x, z = X + R.uniform(-0.70, 0.70), R.uniform(1.98, 2.36); w = R.uniform(0.05, 0.13); h = R.uniform(0.3, 1.4); k.add(prism([(-w, -w * h), (w * 0.9, -w * h * 0.7), (w * 0.55, w * h), (-w * 0.35, w * h * 0.6)], (x, 0.8795, z), (1, 0, 0), (0, 0, 1), -0.006, 'RustDark', 0), f'{n}_flake{i}', B, C) # peeling plates
    k.add(hull([(X + a * 0.52, y, z) for a in (-1, 1) for y, z in ((1.68, 0.86), (1.68, 1.24), (1.24, 1.24), (1.10, 1.08), (1.10, 0.86))], 'Graphite', 0.012), n + '_pump', B, C); stripes(k, n + '_mark', (X - 0.46, 1.0995, 0.90), (1, 0, 0), (0, 0, 1), 0.92, 0.15, step=0.18, thick=-0.004)
    for i in range(3): lamp(k, box((X - 0.26 + i * 0.26, 1.235, 0.66), (0.17, 0.03, 0.10), 'Heat', 0), f'{n}_lamp{i}', 17 + i); 
    many(k, n + '_panel', [((X, 1.36, 0.60), (0.92, 0.24, 0.42), 'Carbon'), ((X, 1.54, 0.60), (1.24, 0.14, 0.12), 'Steel')] + [((X + s * 0.70, 1.27, 1.02), (0.07, 0.46, 0.11), 'Steel') for s in (1, -1)], 0.010)
def rust_bar(k): # the row of nozzles, turns around its own length: 0 is its axis
    k.add(box((0, 0, 0), (1.62, 0.17, 0.17), 'Steel', 0.012), 'rbar', B, C)
    for i in range(5): x = (i - 2) * 0.34; k.add(hull([(x + a * w, y, b * w * 0.7) for a in (-1, 1) for b in (-1, 1) for y, w in ((-0.06, 0.07), (-0.15, 0.07), (-0.27, 0.115))], 'RustDark' if i % 2 else 'Graphite', 0.008), f'rbar_noz{i}', B, C); lamp(k, box((x, -0.262, 0), (0.15, 0.022, 0.09), 'Heat', 0), f'rbar_lit{i}', 20)

# ---------- 32 Hunter Nest ----------
DOORS = [X - 0.62, X, X + 0.62]
def nest(k): # a transport container with three kennels
    n = 'nest'; y0 = 0.80; k.add(box((X, 1.71, 0.96), (2.04, 0.08, 1.64), 'Graphite', 0.012), n + '_back', B, C); many(k, n, [((X, 1.27, 0.09), (2.10, 0.96, 0.18), 'ConcreteDark'), ((X, 1.26, 1.54), (2.04, 0.94, 0.52), 'Graphite')], 0.014)
    for i in range(4): x = X + (i - 1.5) * 0.62 * 1.04; k.add(box((x, 1.26, 0.74), (0.115, 0.92, 1.12), 'Graphite', 0.010), f'{n}_wall{i}', B, C)
    for i, x in enumerate(DOORS): k.add(box((x, 1.36, 0.72), (0.53, 0.60, 1.08), 'Mark', 0), f'{n}_dark{i}', B, C); [lamp(k, box((x + q * 0.075, 1.050, 0.52), (0.05, 0.02, 0.028), 'Red', 0), f'{n}_eye{i}{q}', 20 + i) for q in (1, -1)]; lamp(k, box((x, 0.786, 1.42), (0.34, 0.03, 0.075), 'Red', 0), f'{n}_lamp{i}', 17 + i)
    for s in (1, -1):
        for z in (0.12, 1.78): k.add(box((X + s * 0.98, y0 + 0.04, z), (0.20, 0.20, 0.22), 'Steel', 0.012), f'{n}_corner{s}{z}', B, C)
        for j in range(4): k.add(box((X + s * 1.035, 1.02 + j * 0.19, 0.96), (0.06, 0.09, 1.42), 'ConcreteDark', 0.010), f'{n}_ridge{s}{j}', B, C)
    stripes(k, n + '_mark', (X - 0.86, 0.7895, 1.57), (1, 0, 0), (0, 0, 1), 1.72, 0.18, step=0.24, thick=-0.004)
    for j in range(5): k.add(box((X - 0.80 + j * 0.40, 1.24, 1.825), (0.10, 0.84, 0.07), 'ConcreteDark', 0.008), f'{n}_top{j}', B, C)
    many(k, n + '_unit', [((X - 0.45, 1.42, 2.02), (0.62, 0.44, 0.34), 'ConcreteDark'), ((X + 0.45, 1.46, 1.96), (0.42, 0.36, 0.22), 'Steel')], 0.012)
    k.add(hull([(X + a, y, z) for a in (-0.92, 0.92) for y, z in ((0.82, 0), (0.82, 0.13), (0.52, 0.0), (0.52, 0.012))], 'Steel', 0.004), n + '_ramp', B, C)
def nest_door(k): # one door, its upper edge at 0; it sinks into the floor
  with k.at(M.Translation((0, -0.835, -1.25))):
    k.add(box((0, 0.835, 0.72), (0.52, 0.05, 1.06), 'Steel', 0.008), 'ndoor', B, C)
    for j in range(4): k.add(box((0, 0.805, 0.32 + j * 0.26), (0.44, 0.03, 0.15), 'ConcreteDark' if j % 2 else 'Graphite', 0.006), f'ndoor_bar{j}', B, C)
def hunter_body(k): # the small machine that lives inside: a wedge with one red slit. It looks along -y
    n = 'hun'; k.add(hull([(a * w, y, z) for a in (-1, 1) for y, w, z in ((-0.30, 0.055, 0.24), (-0.30, 0.055, 0.28), (-0.10, 0.17, 0.19), (0.24, 0.13, 0.22), (-0.06, 0.12, 0.40), (0.20, 0.09, 0.36))], 'Graphite', 0.010), n, B, C)
    k.add(hull([(a * w, y, z) for a in (-1, 1) for y, w, z in ((-0.10, 0.10, 0.385), (0.18, 0.075, 0.345), (-0.02, 0.05, 0.475), (0.14, 0.04, 0.44))], 'Orange', 0.008), n + '_fin', B, C); k.add(box((0, 0.24, 0.30), (0.14, 0.10, 0.10), 'Steel', 0.008), n + '_tail', B, C)
    for s in (1, -1): lamp(k, hull([(s * x, y, z) for x, y, z in ((0.020, -0.268, 0.300), (0.115, -0.120, 0.345), (0.020, -0.262, 0.325), (0.110, -0.112, 0.368), (0.020, -0.235, 0.300), (0.110, -0.09, 0.345))], 'Red', 0), f'{n}_eye{s}', 17); k.add(hull([(s * (0.055 + a), -0.29 + b, z) for a in (-0.014, 0.014) for b, z in ((0, 0.25), (0.05, 0.25), (-0.10, 0.17))], 'Steel', 0.003), f'{n}_fang{s}', B, C)
def hunter_leg(k): # hip at 0, goes out along x
    k.add(hull([(x, y * w, z + c * 0.022) for x, w, z in ((0, 0.035, 0), (0.20, 0.026, 0.10)) for y in (-1, 1) for c in (-1, 1)], 'Steel', 0.005), 'hleg', B, C); k.add(hull([(0.17, -0.030, 0.13), (0.17, 0.030, 0.13), (0.24, -0.026, 0.12), (0.24, 0.026, 0.12), (0.18, 0, 0.06), (0.315, -0.008, -0.26), (0.315, 0.008, -0.26), (0.30, 0, -0.26)], 'Graphite', 0.005), 'hleg_shin', B, C)

# ---------- 33 Reverse Gate ----------
def rev_frame(k): # like a fish trap: the leaves give way in one direction only (towards +x)
    n = 'rev'
    with k.at(ACROSS): # x across the passage, y the way it lets the Runner go
        for s in (1, -1):
            many(k, f'{n}_post{s}', [((s * 1.60, 0, 0.20), (0.32, 0.86, 0.40), 'ConcreteDark'), ((s * 1.625, 0, 1.50), (0.25, 0.60, 2.40), 'ConcreteDark'), ((s * 1.47, 0, 1.36), (0.10, 0.24, 2.10), 'Steel')], 0.014)
            for q in (1, -1): stripes(k, f'{n}_mark{s}{q}', (s * 1.62 - 0.11, q * 0.301, 0.46), (1, 0, 0), (0, 0, 1), 0.22, 0.50, step=0.16, thick=-0.004 * q); lamp(k, box((s * 1.62, q * 0.305, 1.62), (0.10, 0.03, 1.10), 'Lime' if q < 0 else 'Red', 0), f'{n}_side{s}{q}', 18 if q < 0 else 19)
            for j, z in enumerate((0.52, 1.36, 2.20)): k.add(box((s * 1.47, 0, z), (0.18, 0.32, 0.12), 'Graphite', 0.008), f'{n}_hinge{s}{j}', B, C)
        many(k, n + '_beam', [((0, 0, 2.94), (3.44, 0.66, 0.48), 'ConcreteDark'), ((0, 0, 3.24), (3.10, 0.50, 0.12), 'Concrete'), ((0, 0, 2.66), (2.76, 0.30, 0.08), 'Graphite')], 0.014)
        for q in (1, -1): k.add(box((0, q * 0.335, 2.94), (2.30, 0.03, 0.34), 'Carbon', 0.006), f'{n}_field{q}', B, C)
        for i in range(5): lamp(k, prism([((i - 2) * 0.42 + b * 0.70, a * 1.1 - 0.02) for a, b in chevron(0, 1, 0.17)][::-1], (0, -0.351, 2.94), (1, 0, 0), (0, 0, 1), -0.006, 'Lime'), f'{n}_go{i}', 18) # points up: go on
        for i in (-1, 0, 1):
            for s in (1, -1): lamp(k, prism(stroke((i * 0.70 - 0.11, 0.11 * s), (i * 0.70 + 0.11, -0.11 * s), 0.045), (0, 0.351 + 0.001 * s, 2.94), (1, 0, 0), (0, 0, 1), 0.006, 'Red'), f'{n}_no{i}{s}', 19)
        k.add(box((0, 0, 0.008), (2.80, 0.80, 0.020), 'Carbon', 0.004), n + '_sill', B, C)
        for i in range(3): P = [(b * 1.6 + (i - 1) * 0.85, a * 1.8 - 0.02) for a, b in chevron(0, 1, 0.17)]; lamp(k, prism(P[::-1], (0, 0, 0.0185), (1, 0, 0), (0, 1, 0), 0.004, 'Lime'), f'{n}_way{i}', 18)
def rev_leaf(k): # one leaf: its hinge at 0, it reaches along +x. Slanted spikes on the side that says no (+y)
    n = 'rleaf'; many(k, n, [((0.06, 0, 1.36), (0.09, 0.09, 2.06), 'Graphite')], 0.008); L = 1.45
    for j in range(6): z = 0.46 + j * 0.36; k.add(hull([(x, y, z + c * h) for x, h in ((0.06, 0.075), (L, 0.045)) for y in (-0.028, 0.028) for c in (-1, 1)], 'Steel' if j % 2 else 'Graphite', 0.008), f'{n}_bar{j}', B, C); [k.add(hull([(x + a, 0.026, z + c) for a in (-0.05, 0.05) for c in (-0.030, 0.030)] + [(x + 0.07, 0.17, z)], 'Orange', 0.004), f'{n}_barb{j}{x}', B, C) for x in (0.45, 0.80, 1.15)]
    for x in (0.62, 1.38): k.add(box((x, -0.030, 1.36), (0.07, 0.03, 1.98), 'Graphite', 0.006), f'{n}_brace{x}', B, C)

# ---------- 34 Phantom Ping ----------
PY, PZ = 1.10, 1.32 # the turning head
def phantom(k):
    n = 'pha'; k.add(prism([(-0.62, 0.60), (0.62, 0.60), (0.62, -0.18), (0.30, -0.58), (-0.30, -0.58), (-0.62, -0.18)], (X, PY, 0), (1, 0, 0), (0, 1, 0), 0.22, 'ConcreteDark', 0.014, 0.93), n + '_foot', B, C); k.add(hull([(X + a * w, PY + b * w, z) for a in (-1, 1) for b in (-1, 1) for z, w in ((0.20, 0.33), (0.86, 0.17), (1.12, 0.21))], 'Graphite', 0.012), n + '_stem', B, C)
    for i in range(3):
        with k.at(M.Translation((X, PY, 0)) @ M.Rotation(math.radians((-90, 30, 150)[i]), 4, 'Z')): k.add(hull([(x, y, z) for y in (-0.055, 0.055) for x, z in ((0.20, 0.72), (0.18, 0.98), (0.56, 0.20), (0.44, 0.20))], 'Steel', 0.008), f'{n}_leg{i}', B, C); lamp(k, box((0.345, 0, 0.30), (0.02, 0.24, 0.05), 'Violet', 0), f'{n}_lit{i}', 17 + i)
    many(k, n + '_wall', [((X, 1.64, 1.10), (0.44, 0.22, 1.90), 'ConcreteDark'), ((X, 1.42, 0.98), (0.12, 0.40, 0.10), 'Graphite')], 0.012); stripes(k, n + '_mark', (X - 0.21, 1.5295, 1.72), (1, 0, 0), (0, 0, 1), 0.42, 0.26, step=0.18, thick=-0.004)
def pha_head(k): # the projector turns around 0: a tilted box with three lenses in a row, and two counterfeit aerials
    n = 'phead'; k.add(box((0, 0, -0.16), (0.20, 0.20, 0.14), 'Graphite', 0.008), n + '_neck', B, C); k.add(box((0, 0, -0.10), (0.34, 0.34, 0.08), 'Steel', 0.008), n + '_plate', B, C); R = M.Rotation(-0.42, 4, 'X')
    with k.at(R):
        k.add(hull([(a * w, y, z) for a in (-1, 1) for y, w, u, v in ((0.36, 0.26, -0.02, 0.22), (0.10, 0.36, -0.06, 0.34), (-0.34, 0.36, -0.06, 0.34)) for z in (u, v)], 'ConcreteDark', 0.012), n, B, C); k.add(box((0, -0.36, 0.14), (0.80, 0.08, 0.46), 'Graphite', 0.010), n + '_front', B, C)
        for i in range(3): x = (i - 1) * 0.235; k.add(box((x, -0.42, 0.14), (0.20, 0.10, 0.30), 'Steel', 0.010), f'{n}_eye{i}', B, C); lamp(k, prism([(p * 0.50, q * 0.56) for p, q in DIAMOND], (x, -0.472, 0.14), (1, 0, 0), (0, 0, 1), -0.008, 'Violet'), f'{n}_lens{i}', 20 + i)
        for s in (1, -1): k.add(hull([(s * (0.40 + a), 0.05 + b, z) for a in (-0.018, 0.018) for b in (-0.05, 0.05) for z in (0.06, 0.30)] + [(s * 0.46, 0.18, 0.92)], 'Graphite', 0.006), f'{n}_fin{s}', B, C); lamp(k, box((s * 0.375, 0.10, 0.20), (0.02, 0.28, 0.035), 'Violet', 0), f'{n}_line{s}', 23)

# ---------- 35 Shifting Corridor ----------
MOD = [-1.275, -0.425, 0.425, 1.275]
def shift_frame(k): # one of its two ends, around x = 0; the game puts it at both
    n = 'shf'
    with k.at(M.Translation((-2, 0, 0)) @ ACROSS):
        for s in (1, -1): many(k, f'{n}_post{s}', [((s * 1.70, 0, 1.60), (0.12, 0.74, 3.20), 'Graphite'), ((s * 1.68, 0.30, 1.60), (0.18, 0.12, 3.24), 'Steel'), ((s * 1.68, -0.30, 1.60), (0.18, 0.12, 3.24), 'Steel')], 0.012)
        for q in (1, -1):
            k.add(box((0, q * 0.315, 0.010), (3.40, 0.17, 0.040), 'Graphite', 0.006), f'{n}_lip{q}', B, C); stripes(k, f'{n}_mark{q}', (-1.60, q * 0.315 - 0.07, 0.0305), (1, 0, 0), (0, 1, 0), 3.20, 0.14, step=0.24, thick=0.003)
            for i, x in enumerate(MOD): lamp(k, box((x, q * 0.420, 0.012), (0.56, 0.030, 0.018), 'Red', 0), f'{n}_lit{i}{q}', 17)
        k.add(box((0, 0, 0.004), (3.30, 0.46, 0.012), 'Mark', 0), n + '_slot', B, C)
def module(k): # one block of the wall, its foot at 0
    n = 'mod'; k.add(box((0, 0, 1.45), (0.80, 0.40, 2.90), 'ConcreteDark', 0.018), n, B, C)
    for q in (1, -1):
        for j, (z, h) in enumerate(((0.55, 0.74), (1.45, 0.74), (2.32, 0.68))): k.add(hull([(a * w, q * y, z + c * h / 2 * u) for a in (-1, 1) for c in (-1, 1) for y, w, u in ((0.198, 0.33, 1), (0.226, 0.29, 0.90))], 'Concrete' if j == 1 else 'Graphite', 0.008), f'{n}_plate{q}{j}', B, C)
        stripes(k, f'{n}_mark{q}', (-0.40, q * 0.2015, 2.76), (1, 0, 0), (0, 0, 1), 0.80, 0.12, step=0.20, thick=-0.004 * q)
    k.add(box((0, 0, 2.91), (0.70, 0.30, 0.05), 'Steel', 0.008), n + '_cap', B, C)
def shift_panel(k): # shows which end is shut
    n = 'shp'; many(k, n, [((X, 1.66, 1.30), (1.10, 0.18, 0.66), 'Graphite'), ((X, 1.66, 0.50), (0.22, 0.16, 1.00), 'ConcreteDark'), ((X, 1.60, 0.07), (0.60, 0.30, 0.14), 'ConcreteDark')], 0.012); k.add(box((X, 1.565, 1.30), (0.96, 0.02, 0.52), 'Carbon', 0.004), n + '_field', B, C)
    for s in (1, -1): lamp(k, box((X + s * 0.38, 1.552, 1.30), (0.07, 0.016, 0.42), 'Red', 0), f'{n}_end{s}', 18 if s > 0 else 19); lamp(k, box((X, 1.552, 1.30 + s * 0.20), (0.56, 0.016, 0.022), 'Lime', 0), f'{n}_line{s}', 21); lamp(k, prism(chevron(s * 0.12, s, 0.10), (X, 1.555, 1.30), (1, 0, 0), (0, 0, 1), -0.008, 'Lime'), f'{n}_go{s}', 21)

# ---------- 36 Countdown ----------
CDY = 0.98
SEG = [(0, 1, 1), (1, 0.5, 0), (1, -0.5, 0), (0, -1, 1), (-1, -0.5, 0), (-1, 0.5, 0), (0, 0, 1)] # a to g: x, z, lies flat
def countdown(k):
    n = 'cd'; k.add(prism([(-0.95, 0.70), (0.95, 0.70), (0.95, -0.46), (0.74, -0.68), (-0.74, -0.68), (-0.95, -0.46)], (X, CDY, 0), (1, 0, 0), (0, 1, 0), 0.10, 'ConcreteDark', 0.012, 0.97), n + '_slab', B, C)
    lo, hi = CDY - 0.40, CDY - 0.06; k.add(hull([(X + a, y, z) for a in (-0.70, 0.70) for y, z in ((lo, 0.10), (lo, 0.20), (hi, 0.92), (CDY + 0.18, 0.92), (CDY + 0.26, 0.10))], 'Graphite', 0.014), n + '_case', B, C)
    sl = math.atan2(hi - lo, 0.72); u = V((0, math.sin(sl), math.cos(sl))); no = V((0, -math.cos(sl), math.sin(sl))); at = V((X, (lo + hi) / 2, 0.56)) # the slanted screen
    F = M.Translation(at) @ M(((1, 0, 0, 0), (0, -no.y, u.y, 0), (0, -no.z, u.z, 0), (0, 0, 0, 1)))
    with k.at(F): # x across, z up along the slope, -y out of it
        k.add(box((0, -0.004, 0.0), (1.14, 0.03, 0.62), 'Mark', 0), n + '_screen', B, C)
        for a, b, c, d in ((0, 0.335, 1.26, 0.06), (0, -0.335, 1.26, 0.06), (0.60, 0, 0.06, 0.62), (-0.60, 0, 0.06, 0.62)): k.add(box((a, -0.018, b), (c, 0.07, d), 'Steel', 0.008), f'{n}_rim{a}{b}', B, C)
        for d, ox in enumerate((-0.27, 0.27)):
            for i, (a, b, flat) in enumerate(SEG): W, H = 0.15, 0.225; lamp(k, cutbox((ox + a * W, -0.021, b * H), (0.225, 0.012, 0.060) if flat else (0.060, 0.012, 0.165), 0.018, 'Red', 0, axis=1), f'{n}_seg{d}{i}', 17 + d * 7 + i)
        lamp(k, box((0, -0.021, -0.225), (0.05, 0.012, 0.05), 'Red', 0), n + '_dot', 16)
    for i in range(4): # the charge behind it
        x = X - 0.51 + i * 0.34; k.add(cutbox((x, CDY + 0.46, 0.52), (0.30, 0.34, 0.84), 0.05, 'Orange' if i % 2 else 'Yellow', 0.012), f'{n}_charge{i}', B, C); k.add(box((x, CDY + 0.46, 0.97), (0.16, 0.18, 0.08), 'Steel', 0.008), f'{n}_cap{i}', B, C)
    many(k, n + '_strap', [((X, CDY + 0.46, 0.34), (1.44, 0.38, 0.09), 'Graphite'), ((X, CDY + 0.46, 0.74), (1.44, 0.38, 0.09), 'Graphite')], 0.008); stripes(k, n + '_mark', (X - 0.70, CDY - 0.665, 0.012), (1, 0, 0), (0, 0.10, 1), 1.40, 0.076, step=0.17, thick=-0.006)
    for s in (1, -1): k.add(box((X + s * 0.83, CDY - 0.10, 0.30), (0.16, 0.50, 0.40), 'ConcreteDark', 0.012), f'{n}_lug{s}', B, C); lamp(k, box((X + s * 0.83, CDY - 0.10, 0.51), (0.08, 0.36, 0.03), 'Red', 0), f'{n}_warn{s}', 16)

SETS = dict(Blackout=blackout, Breaker=breaker, GravBase=grav_base, GravA=lambda k: grav_frame(k, 0), GravB=lambda k: grav_frame(k, 1), GravCore=grav_core, MirrorFrame=mirror_frame, MirrorLeaf=mirror_leaf, LeechA=lambda k: leech(k, 1), LeechB=lambda k: leech(k, -1), ClawA=lambda k: leech_claw(k, 1), ClawB=lambda k: leech_claw(k, -1),
    Silence=silence, DampA=lambda k: damper(k, 0), DampB=lambda k: damper(k, 1), DampC=lambda k: damper(k, 2), PulseFloor=pulse_floor, Metronome=metronome, MetArm=met_arm, Rust=rust, RustBar=rust_bar, Nest=nest, NestDoor=nest_door, HunterBody=hunter_body, HunterLeg=hunter_leg, RevFrame=rev_frame, RevLeaf=rev_leaf, Phantom=phantom, PhaHead=pha_head, ShiftFrame=shift_frame, Module=module, ShiftPanel=shift_panel, Countdown=countdown,
    **{'Board' + q.title(): (lambda q: lambda k: board(k, q))(q) for q in BOARDS})
turn, move = lambda a, ax='Z': M.Rotation(a, 4, ax), lambda *p: M.Translation(p)
HUNT = [(X - 0.62, 0.28, 0.2), (X + 0.5, -0.35, -0.5)]
def legs(x, y, a): return [move(x, y, 0) @ turn(a) @ (move(s * 0.12, q * 0.13, 0.26) @ turn(s * q * 0.45) @ (M.Identity(4) if s > 0 else M.Diagonal((-1, 1, 1, 1)))) for s in (1, -1) for q in (1, -1)]
# copies that are only made for the pictures: name: (part, where)
COPY = dict(**{f'Mir{i}': ('MirrorLeaf', move(x, 1.46, 1.53) @ turn((0.35, 1.2, math.pi + 0.25)[i])) for i, (x, _) in enumerate(MIR)}, **{f'Door{i}': ('NestDoor', move(x, 0.835, 1.25 - (1.08, 0, 0.5)[i])) for i, x in enumerate(DOORS)}, **{f'Hunt{i}': ('HunterBody', move(x, y, 0) @ turn(a)) for i, (x, y, a) in enumerate(HUNT)}, **{f'Leg{i}{j}': ('HunterLeg', m) for i, h in enumerate(HUNT) for j, m in enumerate(legs(*h))},
    RevL=('RevLeaf', ACROSS @ move(-1.47, 0, 0) @ turn(0.16)), RevR=('RevLeaf', ACROSS @ M.Diagonal((-1, 1, 1, 1)) @ move(-1.47, 0, 0) @ turn(0.16)), EndA=('ShiftFrame', move(2, 0, 0)), EndB=('ShiftFrame', move(-2, 0, 0)), **{f'Mod{i}': ('Module', move(2, 0, 0) @ move(-2, 0, 0) @ ACROSS @ move(y, 0, (0, -0.35, -0.9, -1.7)[i])) for i, y in enumerate(MOD)})
SHOW = dict(blackout=('Blackout', 'Breaker'), gravity=('GravBase', 'GravA', 'GravB', 'GravCore'), mirror=('MirrorFrame', 'Mir0', 'Mir1', 'Mir2'), leech=('LeechA', 'LeechB', 'ClawA', 'ClawB'), silence=('Silence', 'DampA', 'DampB', 'DampC'), pulse=('PulseFloor', 'Metronome', 'MetArm'), rust=('Rust', 'RustBar'), nest=('Nest', 'Door0', 'Door1', 'Door2', *[n for n in COPY if n[:4] == 'Hunt' or n[:3] == 'Leg']),
    reverse=('RevFrame', 'RevL', 'RevR'), phantom=('Phantom', 'PhaHead'), shift=('EndA', 'EndB', 'Mod0', 'Mod1', 'Mod2', 'Mod3', 'ShiftPanel'), countdown=('Countdown',)); SHOW = {q: (*v, 'Board' + q.title()) for q, v in SHOW.items()}
def build(scene, only=None): # only: build no more than some pictures need
    k = Kit(scene); k.set = {}; want = None if not only else {n for q in only for n in SHOW[q]}
    for name, f in dict(SETS, Pillar=pillar, Box=white).items():
        if want and name not in want and name not in ('Pillar', 'Box'): continue
        n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    for name, (part, _) in COPY.items():
        if want and name not in want: continue
        n = len(k.parts); SETS[part](k); k.set[name] = k.parts[n:]
    return k
POSES = dict(GravA=move(X, GY, 1.16) @ turn(0.5, 'X') @ turn(0.25, 'Y'), GravB=move(X, GY, 1.16) @ turn(-0.7, 'Y') @ turn(0.3, 'X'), GravCore=move(X, GY, 1.16), MetArm=move(-0.95, 1.40, 0.62) @ turn(0.30, 'Y'), RustBar=move(X, 0.98, 1.02) @ turn(0.35, 'X'), PhaHead=move(X, PY, PZ) @ turn(0.35), **{n: m for n, (_, m) in COPY.items()})
def pose(k, on=True): # at work, for the pictures
    for n, m in POSES.items():
        for o in k.set.get(n, ()): o.matrix_world = m if on else M.Identity(4)
