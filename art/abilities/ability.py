# The things the abilities leave in the air: Hardlight, the step of Air Step, the volume of the Stasis Field, the planes of Parry, the squares of Rewind,
# the plates of Reconstruction, the brackets of Pulse Scan, the cracks of EMP, the signal of Oracle Link, the fins and streaks of Overdrive and the pieces of an Afterimage.
# No picture sheet exists for these. They follow section 26 of the plan. Straight edges and flat facets only.
# Front is +y, up is z. Every piece has its own middle at the origin, because the game moves, turns and scales it by itself. Cyan shines, Crystal is what one can look through.
import sys, os, math; sys.path[:0] = [os.path.dirname(os.path.dirname(os.path.abspath(__file__))), os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'traps')]
from kit import *
B, C = 'root', 'Runner_Ability'
def cut(w, h, c, d=None): # a rectangle with two cut corners, or four
    d = c if d is None else d; x, y = w / 2, h / 2; P = [(-x + c, -y), (x - d, -y), (x, -y + d), (x, y - c), (x - c, y), (-x + d, y), (-x, y - d), (-x, -y + c)]; return [p for i, p in enumerate(P) if p != P[i - 1]]
def scaled(P, by): # the same outline, moved inwards by a fixed width
    n = len(P); out = []
    for i in range(n):
        a, b, c = V(P[i - 1]), V(P[i]), V(P[(i + 1) % n]); u, v = (b - a).normalized(), (c - b).normalized(); nu, nv = V((-u.y, u.x)), V((-v.y, v.x)); m = (nu + nv); m = m / max(0.2, m.dot(nu)); out.append(tuple(b + m * by))
    return out
def put(k, solid, name, bevel=0): return k.add(solid, name, B, C, bevel)
def ring(k, P, w, name, o=(0, 0, 0), u=(1, 0, 0), v=(0, 0, 1), t=0.014, mat='Cyan', skip=()): # a flat frame of light, one straight bar for each side
    q = scaled(P, w); n = len(P)
    for i in range(n):
        if i not in skip: j = (i + 1) % n; put(k, prism([P[i], P[j], q[j], q[i]], o, u, v, t, mat), f'{name}{i}')
def bar(k, a, b, w, name, o=(0, 0, 0), u=(1, 0, 0), v=(0, 0, 1), t=0.014, mat='Cyan', end=1.0): # a bar between two points, pointed when end is small
    a, b = V(a), V(b); d = (b - a).normalized(); s = V((-d.y, d.x)) * w / 2; put(k, prism([tuple(a - s), tuple(b - s * end), tuple(b + s * end), tuple(a + s)], o, u, v, t, mat), name)

# ---------- A05 Hardlight: five panels in three layers ----------
LEAVES = [(0, 0.80, 1.74, 1.06), (0.66, 0.60, 1.52, 1.04), (-0.66, 0.60, 1.52, 1.04), (1.22, 0.44, 1.18, 1.00), (-1.22, 0.44, 1.18, 1.00)] # turned by, width, height, how far out
def leaf(k, part):
    for i, (a, w, h, r) in enumerate(LEAVES):
        with k.at(M.Rotation(-a, 4, 'Z') @ M.Translation((0, r, 0))):
            P = cut(w, h, 0.13, 0.05); s = 1 if a >= 0 else -1
            if part == 'frame':
                ring(k, P, 0.020, f'g_frame{i}_', t=-0.018)
                for z in (-h * 0.25, h * 0.25): bar(k, (-w / 2 + 0.03, z), (w / 2 - 0.03, z + s * 0.09), 0.010, f'g_rib{i}{z > 0}', t=-0.010)
            if part == 'back': put(k, prism(scaled(P, 0.022), (0, -0.05, 0), (1, 0, 0), (0, 0, 1), -0.010, 'CrystalDeep'), f'g_back{i}')
            if part == 'front': # shorter plates that float before the panel, with a step cut out of them
                x, y = w * 0.36, h * 0.36; Q0 = [(-x, -y), (x * 0.3, -y), (x * 0.3, -y * 0.62), (x, -y * 0.62), (x, y), (-x * 0.3, y), (-x * 0.3, y * 0.62), (-x, y * 0.62)]; put(k, prism(Q0, (0, 0.07, 0), (1, 0, 0), (0, 0, 1), -0.012, 'Crystal'), f'g_front{i}'); ring(k, Q0, 0.012, f'g_front_rim{i}_', (0, 0.076, 0), t=-0.012)
def guard_frame(k): leaf(k, 'frame')
def guard_back(k): leaf(k, 'back')
def guard_front(k): leaf(k, 'front')

# ---------- A03 Air Step: a square of light that breaks into nine pieces ----------
CUTS = [[(-0.5, -0.5), (-0.14, -0.5), (-0.20, -0.16), (-0.5, -0.22)], [(-0.14, -0.5), (0.22, -0.5), (0.13, -0.19), (-0.20, -0.16)], [(0.22, -0.5), (0.5, -0.5), (0.5, -0.11), (0.13, -0.19)],
    [(-0.5, -0.22), (-0.20, -0.16), (-0.13, 0.17), (-0.5, 0.10)], [(-0.20, -0.16), (0.13, -0.19), (0.19, 0.14), (-0.13, 0.17)], [(0.13, -0.19), (0.5, -0.11), (0.5, 0.20), (0.19, 0.14)],
    [(-0.5, 0.10), (-0.13, 0.17), (-0.18, 0.5), (-0.5, 0.5)], [(-0.13, 0.17), (0.19, 0.14), (0.15, 0.5), (-0.18, 0.5)], [(0.19, 0.14), (0.5, 0.20), (0.5, 0.5), (0.15, 0.5)]]
def step(i):
    def make(k):
        P = CUTS[i]; m = sum((V(p) for p in P), V((0, 0))) / 4; q = [tuple(V(p) - m) for p in P]; put(k, prism(scaled(q, 0.012), (0, 0, 0), (1, 0, 0), (0, 1, 0), -0.034, 'CrystalLight' if i % 2 else 'Crystal', inset=0.9), f's_plate{i}'); ring(k, q, 0.012, f's_rim{i}_', (0, 0, 0.004), (1, 0, 0), (0, 1, 0), 0.008)
    return make

# ---------- A06 Stasis Field: a volume with eight corners, one metre across ----------
WALL = cut(1, 1, 0.22)
def cage(k):
    for z in (0, 0.5, 1): ring(k, WALL, 0.006 if z == 0.5 else 0.010, f'c_ring{z}_', (0, 0, z), (1, 0, 0), (0, 1, 0), 0.006)
    for i, p in enumerate(WALL): put(k, box((p[0] * 0.995, p[1] * 0.995, 0.5), (0.008, 0.008, 1), 'Cyan', 0), f'c_post{i}')
    for i, p in enumerate(WALL):
        a, b = V((*p, 0)), V((*WALL[(i + 1) % 8], 0)); u = (b - a).normalized(); l = (b - a).length; o = (a + b) / 2; w = l * 0.30 # a bracket on every side
        for s in (1, -1):
            for t in (1, -1): put(k, prism([(s * w, t * 0.34), (s * w, t * 0.20), (s * (w - 0.008), t * 0.20), (s * (w - 0.008), t * 0.332), (s * (w - 0.07), t * 0.332), (s * (w - 0.07), t * 0.34)], o + V((0, 0, 0.5)), u, (0, 0, 1), 0.004, 'Cyan'), f'c_mark{i}{s}{t}')
def cage_wall(k):
    for i, p in enumerate(WALL): a, b = V((*p, 0)), V((*WALL[(i + 1) % 8], 0)); u = (b - a).normalized(); l = (b - a).length; put(k, prism([(-l / 2, -0.5), (l / 2, -0.5), (l / 2, 0.5), (-l / 2, 0.5)], (a + b) / 2 + V((0, 0, 0.5)), u, (0, 0, 1), 0.002, 'CrystalDeep'), f'c_wall{i}')

# ---------- A08 Parry: two planes that cross ----------
def parry(k):
    for i, a in enumerate((0.62, -0.62)):
        with k.at(M.Rotation(a, 4, 'Y') @ M.Rotation(0.16 * (1 - 2 * i), 4, 'X')):
            P = [(-0.115, -0.60), (0.03, -0.72), (0.115, -0.52), (0.085, 0.46), (0.0, 0.78), (-0.085, 0.50)]; ring(k, P, 0.014, f'p_rim{i}_', (0, 0.02 * i, 0), t=0.012); bar(k, (0, -0.55), (0.005, 0.62), 0.016, f'p_spine{i}', (0, 0.02 * i + 0.006, 0), t=0.012, end=0.2)
            for j, z in enumerate((-0.30, -0.02, 0.26)): bar(k, (-0.085, z), (0.080, z + 0.11), 0.009, f'p_tooth{i}{j}', (0, 0.02 * i + 0.003, 0), t=0.010)
def parry_glass(k):
    for i, a in enumerate((0.62, -0.62)):
        with k.at(M.Rotation(a, 4, 'Y') @ M.Rotation(0.16 * (1 - 2 * i), 4, 'X')): put(k, prism([(-0.10, -0.58), (0.03, -0.69), (0.10, -0.50), (0.072, 0.45), (0, 0.72), (-0.072, 0.48)], (0, 0.02 * i + 0.004, 0), (1, 0, 0), (0, 0, 1), 0.004, 'Crystal'), f'p_glass{i}')

# ---------- A04 Rewind: three squares, each open at another corner, with an arrow that points back ----------
def rewind(i):
    r = (0.50, 0.37, 0.25)[i]
    def make(k):
        P = [(-r, -r), (r, -r), (r, r), (-r, r)]; w = 0.030 - i * 0.004; q = scaled(P, w)
        for j in range(4):
            a, b, c, d = V(P[j]), V(P[(j + 1) % 4]), V(q[(j + 1) % 4]), V(q[j])
            if j == i: b, c = a.lerp(b, 0.58), d.lerp(c, 0.58)
            put(k, prism([tuple(p) for p in (a, b, c, d)], (0, 0, 0), (1, 0, 0), (0, 0, 1), 0.012, 'Cyan'), f'r_{i}{j}')
        with k.at(M.Rotation(-math.pi / 2 * i, 4, 'Y')): put(k, prism([(0.16 * r + 0.10, -r + w / 2 - 0.075), (0.16 * r + 0.10, -r + w / 2 + 0.075), (0.16 * r + 0.005, -r + w / 2)][::-1], (0, 0, 0), (1, 0, 0), (0, 0, 1), 0.012, 'Cyan'), f'r_tip{i}')
        for j in range(8 - i * 2): t = (j + 0.5) / (8 - i * 2) * 2 * r - r; put(k, box((t, 0.006, r - w - 0.022), (0.010, 0.010, 0.022), 'Cyan', 0), f'r_mark{i}{j}')
    return make

# ---------- A07 Reconstruction: pieces of ivory armor that fly to the suit ----------
PLATES = [[(-0.09, -0.05), (0.03, -0.08), (0.10, 0.0), (0.05, 0.07), (-0.07, 0.05)], [(-0.05, -0.10), (0.06, -0.06), (0.05, 0.09), (-0.03, 0.08)], [(-0.08, -0.03), (0.08, -0.05), (0.02, 0.09)], [(-0.10, -0.03), (0.09, -0.045), (0.11, 0.02), (-0.06, 0.045)]]
def plate(i):
    def make(k): P = PLATES[i]; put(k, prism(P, (0, -0.012, 0), (1, 0, 0), (0, 0, 1), 0.026, 'Ceramic', inset=0.78), f'm_plate{i}', 0.002); ring(k, [(x * 1.12, y * 1.12) for x, y in P], 0.006, f'm_rim{i}_', (0, 0.012, 0), t=0.006); bar(k, V(P[0]) * 0.5, V(P[2]) * 0.5, 0.010, f'm_line{i}', (0, -0.030, 0), t=0.010, mat='Orange')
    return make

# ---------- A09 Pulse Scan: a corner of the frame around whatever it finds ----------
def corner(k):
    for i, a in enumerate(((1, 0, 0), (0, 1, 0), (0, 0, 1))): c = [0.018 * (j != i) / 2 + (0.15 if j == i else 0) for j in range(3)]; put(k, box(c, [0.30 if j == i else 0.018 for j in range(3)], 'Cyan', 0), f'q_arm{i}')
    put(k, hull([(0, 0, 0), (0.075, 0, 0), (0, 0.075, 0), (0, 0, 0.075)], 'Cyan', 0), 'q_tip')

# ---------- A10 EMP: three cracks that run over floor and walls, one metre long ----------
CRACKS = [[(0, 0), (0.17, 0.05), (0.24, -0.06), (0.46, 0.02), (0.55, 0.10), (0.78, 0.03), (1, 0.08)], [(0, 0), (0.13, -0.07), (0.33, -0.01), (0.40, -0.12), (0.66, -0.05), (0.73, 0.05), (1, -0.02)], [(0, 0), (0.22, 0.03), (0.29, 0.13), (0.52, 0.07), (0.61, -0.04), (0.84, 0.0), (1, -0.07)]]
TWIGS = [[(3, 0.20, -0.13), (4, 0.16, 0.15)], [(2, 0.15, 0.15), (4, 0.22, -0.12)], [(2, 0.12, 0.13), (4, 0.18, -0.12)]]
def crack(i):
    def make(k):
        L = CRACKS[i]
        for j in range(6): w = 0.034 * (1 - j / 7); bar(k, L[j], L[j + 1], w, f'e_{i}{j}', (0, 0, 0), (1, 0, 0), (0, 1, 0), 0.012, 'Violet', 1 - 1 / (7 - j))
        for j, dx, dy in TWIGS[i]: a = V(L[j]); b = a + V((dx * 0.55, dy * 0.4)); bar(k, a, b, 0.018, f'e_twig{i}{j}', (0, 0, 0), (1, 0, 0), (0, 1, 0), 0.010, 'Violet', 0.7); bar(k, b, a + V((dx, dy)), 0.012, f'e_tip{i}{j}', (0, 0, 0), (1, 0, 0), (0, 1, 0), 0.010, 'Violet', 0.1)
    return make

# ---------- A12 Oracle Link: a mast of light and three frames that climb it ----------
def signal(k):
    put(k, box((0, 0, 0.42), (0.022, 0.022, 0.84), 'Cyan', 0), 'l_mast'); put(k, hull([(0, 0, 1.02), (0.07, 0, 0.92), (-0.07, 0, 0.92), (0, 0.07, 0.92), (0, -0.07, 0.92), (0, 0, 0.84)], 'CrystalLight', 0), 'l_eye')
    for i, z in enumerate((0.20, 0.42, 0.64)):
        for s in (1, -1): put(k, box((s * (0.09 + i * 0.035), 0, z), (0.10 + i * 0.05, 0.014, 0.030), 'Cyan', 0), f'l_bar{i}{s}')
def signal_frame(k): ring(k, cut(1, 1, 0.12, 0.0), 0.030, 'l_frame_', (0, 0, 0), (1, 0, 0), (0, 1, 0), 0.012, skip=(1, 5)); [put(k, box((x, y, 0.006), (0.09, 0.09, 0.012), 'Cyan', 0), f'l_pad{x}{y}') for x, y in ((0.42, -0.42), (-0.42, 0.42))]

# ---------- A02 Overdrive: a fin for each boot and the back, and a streak ----------
def fin(k):
    for s in (1, -1): put(k, hull([(s * 0.050, -0.02, 0), (s * 0.066, -0.02, 0), (s * 0.055, -0.30, 0.10), (s * 0.075, -0.05, 0.13), (s * 0.060, -0.05, 0.14)], 'Heat', 0), f'd_fin{s}')
    put(k, hull([(-0.030, -0.06, 0.02), (0.030, -0.06, 0.02), (0, -0.40, 0.045), (-0.020, -0.06, 0.07), (0.020, -0.06, 0.07)], 'Heat', 0), 'd_tail')
def streak(k): put(k, hull([(-0.5, 0, 0), (0.36, 0.030, 0), (0.5, 0, 0), (0.36, -0.030, 0), (0.30, 0, 0.022), (0.30, 0, -0.022)], 'Heat', 0), 'd_streak')

# ---------- A01 and A11: the pieces an image falls apart into ----------
def shard(i):
    def make(k): P = [[(-0.10, -0.17), (0.09, -0.12), (0.12, 0.10), (-0.05, 0.18)], [(-0.12, -0.05), (0.02, -0.16), (0.13, 0.02), (0.01, 0.15)], [(-0.06, -0.20), (0.06, -0.15), (0.05, 0.20), (-0.04, 0.16)]][i]; put(k, prism(scaled(P, 0.008), (0, 0, 0), (1, 0, 0), (0, 0, 1), 0.004, 'Crystal'), f'a_glass{i}'); ring(k, P, 0.008, f'a_rim{i}_', (0, -0.002, 0), t=0.008)
    return make
SETS = dict(GuardFrame=guard_frame, GuardBack=guard_back, GuardFront=guard_front, **{f'Step{i}': step(i) for i in range(9)}, Cage=cage, Wallfield=cage_wall, Parry=parry, Glass=parry_glass, **{f'Rewind{i}': rewind(i) for i in range(3)}, **{f'Plate{i}': plate(i) for i in range(4)}, Corner=corner, **{f'Crack{i}': crack(i) for i in range(3)}, Signal=signal, Linkring=signal_frame, Fin=fin, Streak=streak, **{f'Shard{i}': shard(i) for i in range(3)})
def build(scene):
    k = Kit(scene); k.set = {}
    for name, f in SETS.items(): n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    return k
# How the pieces are laid out for the pictures: (name, place, turned by, size)
T_ = lambda *a: M.Translation(a); R_ = lambda a, ax='Z': M.Rotation(a, 4, ax); mid = [sum((V(p) for p in P), V((0, 0))) / 4 for P in CUTS]
SHOW = dict(hardlight=[(n, T_(0, 0, 1)) for n in ('GuardFrame', 'GuardBack', 'GuardFront')], airstep=[(f'Step{i}', T_(m.x * 1.25, m.y * 1.25, 0.5 + (0.06 if i % 2 else 0))) for i, m in enumerate(mid)], stasis=[('Cage', M.Scale(2, 4)), ('Wallfield', M.Scale(2, 4))], parry=[('Parry', T_(0, 0, 0.8)), ('Glass', T_(0, 0, 0.8))], rewind=[(f'Rewind{i}', T_(0, i * 0.15, 0.7)) for i in range(3)],
    reconstruction=[(f'Plate{i}', T_(i * 0.32 - 0.48, 0, 0.3)) for i in range(4)], scan=[('Corner', T_(0, 0, 0.1))], emp=[(f'Crack{i}', T_(0, 0, 0.05) @ R_(i * 2.1)) for i in range(3)], link=[('Signal', T_(0, 0, 0.1)), ('Linkring', T_(0, 0, 0.35)), ('Linkring', T_(0, 0, 0.35))], overdrive=[('Fin', T_(0, 0, 0.1)), ('Streak', T_(0.45, 0, 0.3))], afterimage=[(f'Shard{i}', T_(i * 0.36 - 0.36, 0, 0.4)) for i in range(3)])
FRAME = dict(hardlight=(1.0, 2.6), airstep=(0.5, 1.9), stasis=(1.0, 3.2), parry=(0.8, 1.9), rewind=(0.7, 1.5), reconstruction=(0.3, 1.5), scan=(0.25, 0.6), emp=(0.05, 2.4), link=(0.55, 1.5), overdrive=(0.2, 1.4), afterimage=(0.4, 1.3))
