# T07 and T09 to T12, the wall traps: Press, Cleaver, Volley, Crosswind and Sweeper. (T08 is the Redline.)
# The passage is 3.5 m wide and here it runs along x. The wall that carries the trap and its white box is y = 1.75, the other one y = -1.75. The game turns or mirrors the whole thing.
# The white box itself comes from floor.py and stands at the same place.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from floor import stripes, lamp, white, BOX, B, C
KINDS = ('press', 'cleaver', 'volley', 'crosswind', 'sweeper')
def many(k, name, items, bevel=0.010): # (middle, size, material)
    for i, (c, s, m) in enumerate(items): k.add(box(c, s, m, bevel), f'{name}{i}', B, C)
def pillar(k): # carries the white box
    x, y, z = BOX; n = 'pillar'
    many(k, n, [((1.12, 1.655, 0.36), (0.54, 0.19, 0.72), 'ConcreteDark'), ((1.12, 1.665, 1.03), (0.52, 0.17, 0.60), 'ConcreteDark'), ((1.12, 1.655, 1.68), (0.54, 0.19, 0.68), 'ConcreteDark'), ((1.12, 1.635, 2.07), (0.60, 0.25, 0.10), 'Concrete'), ((1.12, 1.615, 0.06), (0.60, 0.28, 0.12), 'Concrete')])
    stripes(k, n + '_low', (0.88, 1.556, 0.15), (1, 0, 0), (0, 0, 1), 0.48, 0.44, thick=-0.004); stripes(k, n + '_high', (0.88, 1.556, 1.42), (1, 0, 0), (0, 0, 1), 0.48, 0.54, thick=-0.004)
    k.add(box((x, 1.50, z), (0.17, 0.18, 0.30), 'Graphite', 0.004), n + '_mount', B, C); k.add(box((x, 1.45, z + 0.275), (0.31, 0.26, 0.055), 'Concrete', 0.008), n + '_hood', B, C); k.add(box((x, 1.53, z + 0.36), (0.11, 0.08, 0.12), 'Steel', 0.005), n + '_clip', B, C)

# ---------- 07 Press ----------
FACE, PUSH, MID, WIDE = 0.95, 1.94, -0.41, 2.40 # where its front waits, how far it comes, its middle and width along the passage
SPOTS = [(x, z) for x in (-1.22, 0.40) for z in (0.52, 1.38)]
def press_base(k):
    n = 'pbase'; many(k, n, [((MID, 1.655, 2.02), (2.52, 0.19, 0.24), 'ConcreteDark'), ((-1.60, 1.655, 0.95), (0.16, 0.19, 1.90), 'ConcreteDark'), ((0.76, 1.655, 0.95), (0.16, 0.19, 1.90), 'ConcreteDark'), ((-1.02, 1.62, 2.18), (1.28, 0.26, 0.12), 'Concrete'), ((0.23, 1.62, 2.16), (1.18, 0.26, 0.10), 'Concrete'), ((MID, 1.735, 0.95), (2.2, 0.03, 1.90), 'Mark')], 0.012)
    for i, (x, z) in enumerate(SPOTS): many(k, f'psleeve{i}', [((x, 1.63, z), (0.42, 0.22, 0.42), 'Graphite'), ((x, 1.55, z), (0.36, 0.10, 0.36), 'Steel')], 0.008)
    for i, x in enumerate((-1.60, 0.76)): lamp(k, box((x, 1.552, 1.72), (0.09, 0.012, 0.14), 'Red', 0), f'pbase_lamp{i}', 17)
    stripes(k, 'pfloor_a', (-1.60, -1.60, 0.013), (1, 0, 0), (0, 1, 0), WIDE - 0.02, 0.26, step=0.42, thick=0.003); stripes(k, 'pfloor_b', (-1.60, 0.42, 0.013), (1, 0, 0), (0, 1, 0), WIDE - 0.02, 0.26, step=0.42, thick=0.003)
def press_wall(k):
    n = 'pwall'; w = 2.02
    for i, (a, b, d, m) in enumerate(((0.08, 0.60, 0.00, 'ConcreteDark'), (0.615, 1.17, 0.02, 'ConcreteDark'), (1.185, 1.80, 0.00, 'ConcreteDark'))): k.add(box((MID, (FACE + d + 1.43) / 2, (a + b) / 2), (w, 1.43 - FACE - d, b - a), m, 0.014), f'{n}{i}', B, C)
    for i, x in enumerate((-0.92, -0.08)): k.add(box((x, FACE - 0.001, 1.49), (0.012, 0.006, 0.60), 'Mark', 0), f'{n}_seam{i}', B, C)
    stripes(k, n + '_mark', (MID - w / 2 + 0.03, FACE + 0.018, 0.65), (1, 0, 0), (0, 0, 1), w - 0.06, 0.48, step=0.44, thick=-0.005)
    for s in (1, -1): # the plates at both ends with a column of red teeth
        x = MID + s * (WIDE / 2 - 0.075); k.add(cutbox((x, 1.17, 0.95), (0.15, 0.56, 1.80), 0.04, 'Concrete', 0.012), f'{n}_end{s}', B, C); k.add(box((x - s * 0.105, FACE - 0.012, 0.95), (0.055, 0.03, 1.72), 'Carbon', 0.003), f'{n}_slot{s}', B, C)
        lamp(k, box((x - s * 0.085, FACE - 0.030, 0.95), (0.012, 0.012, 1.68), 'Red', 0), f'{n}_line{s}', 17)
        for i in range(11): z = 0.17 + i * 0.156; lamp(k, hull([(x - s * 0.08, FACE + 0.0, z - 0.065), (x - s * 0.08, FACE + 0.0, z + 0.065), (x - s * 0.19, FACE + 0.0, z), (x - s * 0.08, FACE - 0.06, z - 0.055), (x - s * 0.08, FACE - 0.06, z + 0.055), (x - s * 0.165, FACE - 0.075, z)], 'Red', 0), f'{n}_tooth{s}{i}', 17)
        for z in (0.40, 1.50): k.add(box((x + s * 0.078, 1.17, z), (0.02, 0.30, 0.34), 'Graphite', 0.004), f'{n}_plate{s}{z}', B, C)
    for i, (x, z) in enumerate(SPOTS): k.add(box((x, 1.445, z), (0.30, 0.05, 0.30), 'Steel', 0.006), f'{n}_foot{i}', B, C)
def beams(k, name, w, mat): # one stage of the telescope: the shifted stages always overlap
    for i, (x, z) in enumerate(SPOTS): k.add(box((x, 1.81, z), (w, 0.72, w), mat, 0.008), f'{name}{i}', B, C); k.add(box((x, 1.49, z), (w + 0.025, 0.06, w + 0.025), 'Graphite', 0.004), f'{name}_ring{i}', B, C)

# ---------- 09 Cleaver ----------
FALL = 1.70; RODS = (-0.86, 0, 0.86)
def cleaver_frame(k):
    n = 'cframe'
    for s in (1, -1):
        many(k, f'{n}{s}', [((0, s * 1.60, 0.62), (0.66, 0.30, 1.24), 'ConcreteDark'), ((0, s * 1.61, 1.87), (0.62, 0.28, 1.24), 'ConcreteDark'), ((0, s * 1.56, 2.86), (0.78, 0.38, 0.72), 'Concrete'), ((0, s * 1.58, 0.09), (0.78, 0.34, 0.18), 'Concrete')], 0.014)
        k.add(box((0, s * 1.445, 1.36), (0.24, 0.02, 2.30), 'Carbon', 0.002), f'{n}_rail{s}', B, C)
        for q in (1, -1): k.add(box((q * 0.155, s * 1.435, 1.36), (0.045, 0.05, 2.30), 'Steel', 0.005), f'{n}_guide{s}{q}', B, C); lamp(k, box((q * 0.336, s * 1.60, 2.36), (0.014, 0.10, 0.10), 'Red', 0), f'{n}_lamp{s}{q}', 17)
        for q in (1, -1): stripes(k, f'{n}_mark{s}{q}', (q * 0.330, s * 1.60 - 0.12, 0.26), (0, 1, 0), (0, 0, 1), 0.24, 0.94, thick=0.004 * q, step=0.30)
    for i, (a, b, x) in enumerate(((-1.38, -0.44, 0.60), (-0.43, 0.43, 0.68), (0.44, 1.38, 0.60))): k.add(box((0, (a + b) / 2, 3.17), (x, b - a, 0.40), 'ConcreteDark', 0.014), f'{n}_beam{i}', B, C)
    for y in RODS: many(k, f'{n}_sleeve{y}', [((0, y, 2.985), (0.40, 0.36, 0.09), 'Graphite')], 0.008)
    for q in (1, -1): lamp(k, box((q * 0.24, 0, 2.962), (0.03, 2.60, 0.02), 'Red', 0), f'{n}_glow{q}', 18)
def cleaver_blade(k):
    n = 'cblade'; k.add(hull([(x, y, z) for y in (-1.37, 1.37) for x, z in ((-0.19, 2.12), (0.19, 2.12), (0.19, 2.76), (0.13, 2.82), (-0.13, 2.82), (-0.19, 2.76), (0.10, 1.98), (-0.10, 1.98))], 'ConcreteDark', 0.014), n, B, C)
    for s in (1, -1):
        k.add(box((0, s * 1.35, 2.58), (0.30, 0.10, 0.52), 'Concrete', 0.010), f'{n}_horn{s}', B, C); stripes(k, f'{n}_mark{s}', (s * 0.190, -1.27, 2.15), (0, 1, 0), (0, 0, 1), 2.54, 0.34, step=0.44, thick=0.005 * s)
        for i, y in enumerate((-0.46, 0.46)): k.add(box((s * 0.1905, y, 2.63), (0.004, 0.012, 0.24), 'Mark', 0), f'{n}_seam{s}{i}', B, C)
    lamp(k, box((0, 0, 1.975), (0.15, 2.60, 0.022), 'Red', 0), n + '_edge', 17)
    for i in range(9): y = -1.16 + i * 0.29; lamp(k, hull([(a, y + b, 1.968) for a in (-0.075, 0.075) for b in (-0.135, 0.135)] + [(0, y, 1.74)], 'Red', 0), f'{n}_tooth{i}', 17)
    for y in RODS: many(k, f'{n}_shoe{y}', [((0, y, 2.80), (0.48, 0.34, 0.20), 'Concrete'), ((0, y, 2.90), (0.32, 0.28, 0.06), 'Steel')], 0.010)
def rods(k, name, w, mat):
    for i, y in enumerate(RODS): k.add(box((0, y, 3.07), (w, w, 0.62), mat, 0.006), f'{name}{i}', B, C)

# ---------- 10 Volley and 11 Crosswind ----------
COLS, ROWS, FRONT = (1.42, 0.96), (0.43, 0.93, 1.43), -1.00 # the six openings, all facing along the passage
def tubes(k, n, t, deep, mat, wide=0.225, high=0.235):
    for i, y in enumerate(COLS):
        for j, z in enumerate(ROWS):
            f = f'{n}{i}{j}'; x0 = FRONT - deep; xm = (FRONT + x0) / 2 + 0.02 * ((i + j) % 2)
            many(k, f, [((xm, y, z + high - t / 2), (deep, wide * 2, t), mat), ((xm, y, z - high + t / 2), (deep, wide * 2, t), mat), ((xm, y + wide - t / 2, z), (deep, t, high * 2 - t * 2), mat), ((xm, y - wide + t / 2, z), (deep, t, high * 2 - t * 2), mat)], 0.008)
def bank(k, n): # what both have in common: plinth, back, cap
    many(k, n, [((-1.38, 1.22, 0.09), (0.70, 0.98, 0.18), 'ConcreteDark'), ((-1.60, 1.20, 0.94), (0.26, 0.94, 1.52), 'ConcreteDark'), ((-1.36, 1.44, 1.73), (0.76, 0.52, 0.13), 'Concrete'), ((-1.38, 0.96, 1.72), (0.70, 0.42, 0.10), 'Concrete'), ((-1.38, 1.735, 0.95), (0.80, 0.05, 1.86), 'ConcreteDark')], 0.012)
    stripes(k, n + '_side', (-1.70, 0.728, 0.24), (1, 0, 0), (0, 0, 1), 0.24, 1.30, step=0.34, thick=-0.004); stripes(k, n + '_back', (-1.731, 0.78, 0.98), (0, 1, 0), (0, 0, 1), 0.80, 0.42, step=0.34, thick=-0.004)
    k.add(box((-0.78, 1.735, 0.80), (0.36, 0.05, 1.40), 'ConcreteDark', 0.010), n + '_plate', B, C); stripes(k, n + '_mark', (-0.93, 1.709, 0.20), (1, 0, 0), (0, 0, 1), 0.30, 1.16, step=0.34, thick=-0.004)
def volley(k):
    bank(k, 'vbank'); tubes(k, 'vtube', 0.065, 0.50, 'Concrete'); c = 17
    for i, y in enumerate(COLS):
        for j, z in enumerate(ROWS):
            lamp(k, box((-1.36, y, z), (0.02, 0.33, 0.35), 'Red', 0), f'vglow{i}{j}', c); lamp(k, box((-1.20, y, z - 0.166), (0.34, 0.30, 0.010), 'Red', 0), f'vfloor{i}{j}', c); c += 1
            k.add(box((-1.27, y, z - 0.09), (0.18, 0.09, 0.09), 'Graphite', 0.006), f'vgun{i}{j}', B, C)
            for s in (1, -1): lamp(k, box((-1.16, y + s * 0.155, z), (0.26, 0.008, 0.30), 'Red', 0), f'vside{i}{j}{s}', c - 1); k.add(box((-0.992, y + s * 0.19, z), (0.05, 0.05, 0.20), 'Graphite', 0.004), f'vlatch{i}{j}{s}', B, C)
def crosswind(k):
    bank(k, 'wbank'); tubes(k, 'wtube', 0.045, 0.52, 'Concrete')
    for i, y in enumerate(COLS):
        for j, z in enumerate(ROWS): k.add(box((-1.462, y, z), (0.02, 0.36, 0.38), 'Mark', 0), f'wdark{i}{j}', B, C); [k.add(box((-1.012, y + s * 0.19, z + q * 0.20), (0.03, 0.04, 0.04), 'Steel', 0.003), f'wbolt{i}{j}{s}{q}', B, C) for s in (1, -1) for q in (1, -1)]
    lamp(k, box((-0.995, 1.19, 1.735), (0.02, 0.66, 0.030), 'Red', 0), 'wlamp', 17)
def vanes(k, low): # flat blades, one behind the other
    for i, y in enumerate(COLS):
        for j, z in enumerate(ROWS):
            for q in range(3): k.add(box((-1.12 - 0.10 * (low + q % 2), y, z + (q - 1) * 0.115 + 0.03 * low), (0.15, 0.345, 0.014), 'Steel' if low else 'Graphite', 0.003, rot=(0, 0.45 if low else -0.35, 0)), f'vane{low}{i}{j}{q}', B, C)

# ---------- 12 Sweeper ----------
RAIL = (-1.66, 0.80)
def sweeper_rail(k):
    n = 'srail'; m = sum(RAIL) / 2; w = RAIL[1] - RAIL[0]
    k.add(box((m, 1.725, 1.00), (w, 0.05, 0.52), 'ConcreteDark', 0.010), n + '_plate', B, C)
    for i, z in enumerate((0.86, 1.12)): k.add(box((m, 1.62, z), (w, 0.08, 0.075), 'Steel', 0.008), f'{n}{i}', B, C)
    for i, x in enumerate(RAIL): k.add(cutbox((x + (0.09 if i == 0 else -0.09), 1.62, 0.99), (0.18, 0.24, 0.50), 0.03, 'Concrete', 0.012), f'{n}_end{i}', B, C); lamp(k, box((x + (0.09 if i == 0 else -0.09), 1.496, 0.99), (0.07, 0.010, 0.20), 'Red', 0), f'{n}_lamp{i}', 18 + i)
    for i, x in enumerate((-1.0, -0.1)): k.add(box((x, 1.655, 0.99), (0.07, 0.08, 0.40), 'Graphite', 0.006), f'{n}_tie{i}', B, C)
def sweeper_car(k):
    n = 'scar'; many(k, n, [((0, 1.46, 0.98), (0.50, 0.26, 0.56), 'ConcreteDark'), ((0, 1.44, 1.29), (0.40, 0.22, 0.09), 'Concrete'), ((0, 1.40, 0.56), (0.42, 0.30, 0.34), 'ConcreteDark')], 0.012)
    for s in (1, -1): k.add(box((s * 0.27, 1.52, 0.99), (0.06, 0.22, 0.42), 'Steel', 0.006), f'{n}_jaw{s}', B, C)
    stripes(k, n + '_mark', (-0.19, 1.247, 0.42), (1, 0, 0), (0, 0, 1), 0.38, 0.28, step=0.26, thick=-0.004)
    for i, (a, b) in enumerate(((0.36, 1.24), (-0.54, 0.35), (-1.50, -0.55))): k.add(hull([(x, y, z) for y in (a, b) for x, z in ((-0.17, 0.32), (0.17, 0.32), (0.17, 0.48), (0.11, 0.55), (-0.11, 0.55), (-0.17, 0.48))], 'ConcreteDark', 0.010), f'{n}_bar{i}', B, C)
    k.add(box((0, -1.53, 0.42), (0.40, 0.10, 0.30), 'Concrete', 0.010), n + '_tip', B, C)
    for s in (1, -1): stripes(k, f'{n}_line{s}', (s * 0.170, -1.45, 0.335), (0, 1, 0), (0, 0, 1), 2.66, 0.13, step=0.30, thick=0.004 * s); lamp(k, box((s * 0.155, -0.12, 0.312), (0.022, 2.72, 0.018), 'Red', 0), f'{n}_glow{s}', 17)
    for i in range(12): y = -1.38 + i * 0.230; lamp(k, hull([(a, y + b, 0.305) for a in (-0.13, 0.13) for b in (-0.105, 0.105)] + [(0, y, 0.07)], 'Red', 0), f'{n}_tooth{i}', 17)

SETS = dict(Pillar=pillar, PressBase=press_base, PressWall=press_wall, PressA=lambda k: beams(k, 'stagea', 0.18, 'Steel'), PressB=lambda k: beams(k, 'stageb', 0.235, 'ConcreteDark'), PressC=lambda k: beams(k, 'stagec', 0.29, 'Graphite'),
    CleaverFrame=cleaver_frame, CleaverBlade=cleaver_blade, RodA=lambda k: rods(k, 'roda', 0.13, 'Steel'), RodB=lambda k: rods(k, 'rodb', 0.18, 'ConcreteDark'), RodC=lambda k: rods(k, 'rodc', 0.23, 'Graphite'),
    Volley=volley, Crosswind=crosswind, VanesA=lambda k: vanes(k, 0), VanesB=lambda k: vanes(k, 1), SweeperRail=sweeper_rail, SweeperCar=sweeper_car)
SHOW = dict(press=('PressBase', 'PressWall', 'PressA', 'PressB', 'PressC'), cleaver=('CleaverFrame', 'CleaverBlade', 'RodA', 'RodB', 'RodC'), volley=('Volley',), crosswind=('Crosswind', 'VanesA', 'VanesB'), sweeper=('SweeperRail', 'SweeperCar'))
def build(scene):
    k = Kit(scene); k.set = {}
    for name, f in dict(SETS, Box=white).items(): n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    return k
MOVES = dict(PressWall=(0, -0.8, 0), PressA=(0, -0.8, 0), PressB=(0, -0.8 * 2 / 3, 0), PressC=(0, -0.8 / 3, 0), CleaverBlade=(0, 0, -0.72), RodA=(0, 0, -0.72), RodB=(0, 0, -0.48), RodC=(0, 0, -0.24), SweeperCar=(-0.30, 0, 0))
def pose(k, on=True): # at work, for the pictures
    for n, d in MOVES.items():
        for o in k.set[n]: o.matrix_world = M.Translation(d) if on else M.Identity(4)
