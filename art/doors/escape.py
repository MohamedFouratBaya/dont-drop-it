# The final escape door. The Runner stands on the side of -y, the way out goes along +y, x is across and 0 is the line of the outer wall.
# One rig: every part that moves by itself has a bone that lies along +y, so a shift in the game is a shift along the same axes.
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
for p in (ART, os.path.join(ART, 'traps')): p in sys.path or sys.path.insert(0, p)
from kit import *
from contextlib import contextmanager
from floor import stripes, lamp, B, C
from wall import many
from trick import rect, sign, MAN
W, TOP = 1.5, 2.8 # half the opening, and its height
BARS = (0.47, 1.40, 2.33); SEAM = (-0.17, 0.17, -0.17); SLAB = TOP / 3
SLIDE, PULL, GRIP, DROP = 1.70, 1.78, 0.42, 1.42 # how far the panels, bars, magnets and shutters travel. The game has the same numbers
BONES = {'root': (None, (0, 0, 0), (0, 0.2, 0))}
def bone_at(n, x, y, z, up='root'): BONES[n] = (up, (x, y, z), (x, y + 0.2, z))
for i in range(3):
    for s, q in ((-1, 'L'), (1, 'R')): bone_at(f'Panel{q}{i}', s * 0.75, 0.46, SLAB * (i + 0.5)); bone_at(f'Bar{q}{i}', s * 0.75, 0.12, BARS[i])
    bone_at(f'Key{i}', 0, 0.0, BARS[i], f'BarL{i}')
for s, q in ((-1, 'L'), (1, 'R')):
    for i in range(2): bone_at(f'Magnet{q}{i}', s * 1.3, 0.14, SLAB * (i + 1))
bone_at('ShutUp', 0, 1.02, 2.1); bone_at('ShutLow', 0, 1.02, 0.7)
@contextmanager
def on(k, bone):
    n = len(k.parts); yield
    for o in k.parts[n:]: o.vertex_groups[0].name = bone
def bolts(k, n, pts, y, r=0.034, mat='Steel'): [k.add(cutbox((x, y, z), (r * 2, 0.03, r * 2), r * 0.55, mat, 0.004, axis=1), f'{n}_bolt{i}', B, C) for i, (x, z) in enumerate(pts)]

def frame(k):
    n = 'frame'
    for s in (-1, 1):
        X = lambda a: s * a
        k.add(hull([(X(a), y, z) for a, y in ((W, -0.34), (W + 0.10, -0.46), (2.02, -0.46), (2.02, 0.28), (W, 0.28)) for z in (0, 3.36)], 'ConcreteDark', 0.014), f'{n}_jamb{s}', B, C)
        k.add(hull([(X(a), y, z) for a in (W - 0.02, 2.06) for y, z in ((-0.56, 0), (-0.56, 0.30), (-0.44, 0.44), (0.2, 0.44), (0.2, 0))], 'Graphite', 0.012), f'{n}_foot{s}', B, C)
        # the armour of the jamb: three plates with gaps where the bars go in
        for i, (z0, z1) in enumerate(((0.52, 1.10), (1.18, 2.00), (2.08, 2.76))):
            k.add(hull([(X(a), y, z) for z in (z0, z1) for a, y in ((W + 0.13, -0.47), (W + 0.17, -0.525), (1.98, -0.525), (2.01, -0.47))] , 'Ceramic', 0.010), f'{n}_plate{s}{i}', B, C); bolts(k, f'{n}_plate{s}{i}', [(X(a), z) for a in (1.72, 1.94) for z in (z0 + 0.07, z1 - 0.07)], -0.53, 0.022)
        stripes(k, f'{n}_haz{s}', (X(1.83) - 0.10, -0.527, 1.25), (1, 0, 0), (0, 0, 1), 0.20, 0.68, step=0.19, thick=-0.004, mat='Orange')
        for i, z in enumerate(BARS): # the mouths of the bars
            for a, b, w, h in ((0.12, 0.185, 0.44, 0.05), (0.12, -0.185, 0.44, 0.05), (-0.115, 0, 0.05, 0.42), (0.27, 0, 0.03, 0.42)): k.add(box((X(W - 0.02), a, z + b), (0.10, w, h), 'Steel', 0.006), f'{n}_mouth{s}{i}{a}{b}', B, C)
            k.add(box((X(W - 0.001), 0.10, z), (0.012, 0.36, 0.32), 'Mark', 0), f'{n}_hole{s}{i}', B, C)
            lamp(k, box((X(W + 0.062), -0.408, z), (0.075, 0.075, 0.26), 'Red', 0, rot=(0, 0, s * math.radians(50))), f'{n}_state{s}{i}', i)
        for i in range(2): k.add(box((X(W - 0.004), 0.15, SLAB * (i + 1)), (0.03, 0.30, 0.34), 'Graphite', 0.004), f'{n}_seat{s}{i}', B, C)
        # the housing the panels slide into, partly inside the wall next to it
        k.add(hull([(X(a), y, z) for a, y in ((W + 0.05, -0.20), (3.36, -0.20), (3.46, -0.10), (3.46, 0.70), (3.34, 0.82), (W + 0.05, 0.82)) for z in (0, 3.02)], 'Hull', 0.014), f'{n}_house{s}', B, C)
        for i in range(4): x = 1.86 + i * 0.44; k.add(hull([(X(x + a), y, z) for a in (-0.06, 0.06) for y, z in ((0.80, 0), (1.02, 0), (0.92, 2.5), (0.80, 2.9))], 'ConcreteDark', 0.010), f'{n}_rib{s}{i}', B, C)
        # wings over the wall
        k.add(hull([(X(a), y, z) for y in (-0.44, 0.96) for a, z in ((1.6, 3.42), (2.62, 3.42), (2.96, 3.78), (2.96, 4.10), (2.10, 4.72), (1.6, 4.72))], 'ConcreteDark', 0.018), f'{n}_wing{s}', B, C)
        k.add(hull([(X(a), y, z) for y in (-0.50, -0.43) for a, z in ((2.08, 3.52), (2.56, 3.52), (2.84, 3.82), (2.84, 4.04), (2.14, 4.56), (2.08, 4.56))], 'Ceramic', 0.010), f'{n}_wingplate{s}', B, C)
        for j in range(3): k.add(hull([(X(2.20 + a), y, z) for y in (-0.512, -0.49) for a, z in ((0, 3.66 + j * 0.17), (0.42 - j * 0.06, 3.66 + j * 0.17), (0.37 - j * 0.06, 3.73 + j * 0.17), (0, 3.73 + j * 0.17))], 'Mark', 0), f'{n}_vent{s}{j}', B, C)
        k.add(box((X(2.30), -0.30, 4.62), (0.34, 0.34, 0.16), 'Graphite', 0.010), f'{n}_beaconfoot{s}', B, C); lamp(k, box((X(2.30), -0.30, 4.79), (0.24, 0.24, 0.18), 'Amber', 0, top=0.7, side=0.7), f'{n}_beacon{s}', 23)
    # the lintel with the name on it
    k.add(hull([(x, y, z) for x in (-1.96, 1.96) for y, z in ((-0.46, TOP + 0.02), (-0.36, TOP), (1.14, TOP), (1.14, 4.62), (-0.40, 4.62), (-0.46, 4.52))], 'ConcreteDark', 0.018), n + '_lintel', B, C)
    k.add(hull([(x, y, z) for y, a in ((-0.48, 0), (-0.60, 0.05)) for x in (-1.88 + a, 1.88 - a) for z in (3.10 + a, 4.12 - a)], 'Graphite', 0.012), n + '_case', B, C)
    for x, z, w, h in ((0, 4.075, 3.70, 0.05), (0, 3.145, 3.70, 0.05), (1.835, 3.61, 0.05, 0.90), (-1.835, 3.61, 0.05, 0.90)): k.add(box((x, -0.615, z), (w, 0.07, h), 'Steel', 0.006), f'{n}_edge{x}{z}', B, C)
    E = [[(-0.24, -0.32), (0.24, -0.32), (0.24, -0.19), (-0.09, -0.19), (-0.09, -0.065), (0.17, -0.065), (0.17, 0.065), (-0.09, 0.065), (-0.09, 0.19), (0.24, 0.19), (0.24, 0.32), (-0.24, 0.32)]]
    X_ = [[(-0.28, -0.32), (-0.11, -0.32), (0, -0.13), (0.11, -0.32), (0.28, -0.32), (0.09, 0), (0.28, 0.32), (0.11, 0.32), (0, 0.13), (-0.11, 0.32), (-0.28, 0.32), (-0.09, 0)]]
    for i, (c, x) in enumerate(((E, -0.84), (X_, -0.22), ([rect(0, 0, 0.15, 0.64)], 0.24), ([[(-0.075, -0.32), (0.075, -0.32), (0.075, 0.19), (0.25, 0.19), (0.25, 0.32), (-0.25, 0.32), (-0.25, 0.19), (-0.075, 0.19)]], 0.66))):
        for P in c: lamp(k, prism(P, (x - 0.02, -0.602, 3.61), (1, 0, 0), (0, 0, 1), -0.020, 'Pale'), f'{n}_letter{i}', 13)
    k.add(box((-1.48, -0.606, 3.61), (0.56, 0.014, 0.64), 'White', 0.004), n + '_man_field', B, C); sign(k, n + '_man', MAN, (-1.48, -0.6135, 3.555), size=0.88, mat='Mark')
    # one square for each lock of the maze
    for i in range(3): x = 1.10 + i * 0.27; k.add(box((x, -0.606, 3.61), (0.23, 0.03, 0.64), 'Hull', 0.006), f'{n}_lockcase{i}', B, C); lamp(k, box((x, -0.625, 3.61), (0.15, 0.02, 0.54), 'Red', 0), f'{n}_lock{i}', 4 + i)
    k.add(box((0, -0.49, 2.965), (3.10, 0.10, 0.13), 'Graphite', 0.008), n + '_stripcase', B, C); lamp(k, box((0, -0.545, 2.965), (2.96, 0.02, 0.055), 'Red', 0), n + '_strip', 3)
    for i in range(5): k.add(box((-1.2 + i * 0.6, -0.42, 4.36), (0.46, 0.12, 0.28), 'Hull', 0.010), f'{n}_top{i}', B, C); k.add(box((-1.2 + i * 0.6, -0.485, 4.36), (0.34, 0.03, 0.05), 'Mark', 0), f'{n}_topslot{i}', B, C)
    k.add(hull([(x, y, z) for x in (-1.5, 1.5) for y, z in ((-0.2, 4.6), (0.9, 4.6), (0.75, 4.90), (0.0, 4.90))], 'Hull', 0.014), n + '_motor', B, C)
    for i in range(4): k.add(box((-1.05 + i * 0.7, 0.37, 4.93), (0.36, 0.62, 0.08), 'Graphite', 0.008), f'{n}_motorlid{i}', B, C)
    # tracks: above, below, and slots in the floor
    k.add(box((0, 0.15, 0.012), (3.24, 1.90, 0.024), 'Steel', 0.004), n + '_sill', B, C)
    for y, w in ((0.46, 0.34), (1.02, 0.20)): k.add(box((0, y, 0.0255), (3.0, w, 0.004), 'Mark', 0), f'{n}_slot{y}', B, C); k.add(box((0, y, TOP - 0.004), (3.0, w, 0.012), 'Mark', 0), f'{n}_slottop{y}', B, C)
    stripes(k, n + '_floorhaz', (-1.46, -0.62, 0.0245), (1, 0, 0), (0, 1, 0), 2.92, 0.30, step=0.24, thick=0.003, mat='Orange')
    # the cable from the terminal to the lintel: four pieces that light up one after the other
    for i, (x, z, h) in enumerate(((2.045, 1.55, 0.66), (2.045, 2.27, 0.66), (2.045, 2.92, 0.52))): k.add(box((1.70, -0.545, z), (0.095, 0.05, h + 0.03), 'Graphite', 0.006), f'{n}_duct{i}', B, C); lamp(k, box((1.70, -0.575, z), (0.040, 0.016, h - 0.08), 'Cyan', 0), f'{n}_cable{i}', 8 + i)
    k.add(box((1.62, -0.55, 3.21), (0.30, 0.10, 0.05), 'Graphite', 0.006), n + '_duct3', B, C); lamp(k, box((1.62, -0.608, 3.215), (0.24, 0.016, 0.03), 'Cyan', 0), n + '_cable3', 11)

def terminal(k):
    n = 'term'; x = 1.545
    k.add(hull([(x + a, y, z) for a in (-0.20, 0.20) for y, z in ((-0.86, 0), (-0.86, 0.12), (-0.76, 0.22), (-0.50, 0.22), (-0.50, 0))], 'ConcreteDark', 0.010), n + '_foot', B, C)
    k.add(hull([(x + a, y, z) for a in (-0.145, 0.145) for y, z in ((-0.76, 0.2), (-0.72, 0.86), (-0.50, 0.86), (-0.50, 0.2))], 'Hull', 0.010), n + '_body', B, C)
    k.add(hull([(x + a, y, z) for a in (-0.21, 0.21) for y, z in ((-0.90, 0.84), (-0.90, 0.92), (-0.62, 1.30), (-0.50, 1.30), (-0.50, 0.84))], 'Ceramic', 0.012), n + '_head', B, C)
    u, v = V((1, 0, 0)), V((0, 0.28, 0.38)).normalized(); m = V((x, -0.76, 1.11)); no = u.cross(v)
    k.add(prism(rect(0, 0.025, 0.35, 0.36), m - no * 0.004, u, v, 0.016, 'Graphite', 0.004), n + '_bezel', B, C)
    lamp(k, prism(rect(0, 0.075, 0.27, 0.20), m + no * 0.012, u, v, 0.006, 'Cyan'), n + '_screen', 12)
    for i in range(4): k.add(prism(rect(-0.105 + i * 0.07, -0.085, 0.05, 0.05), m + no * 0.012, u, v, 0.014, 'Orange' if i == 3 else 'Steel', 0.003), f'{n}_key{i}', B, C)
    for i in range(3): k.add(prism(rect(-0.05 + 0.0, 0.03 + i * 0.045, 0.12 - i * 0.03, 0.016), m + no * 0.018, u, v, 0.003, 'Mark'), f'{n}_line{i}', B, C)
    for s in (-1, 1): k.add(box((x + s * 0.225, -0.80, 1.02), (0.04, 0.10, 0.22), 'Orange', 0.006, rot=(math.radians(-36), 0, 0)), f'{n}_grip{s}', B, C)
    k.add(box((x, -0.757, 0.55), (0.18, 0.02, 0.30), 'Mark', 0), n + '_grill', B, C)
    for i in range(4): k.add(box((x, -0.765, 0.45 + i * 0.07), (0.17, 0.02, 0.025), 'Steel', 0.003, rot=(math.radians(20), 0, 0)), f'{n}_fin{i}', B, C)

def panel(k, s, i):
    n = f'panel{s}{i}'; z0, z1 = SLAB * i + 0.004, SLAB * (i + 1) - 0.004; e = SEAM[i]; z = (z0 + z1) / 2; h = z1 - z0
    a, b = (-W - 0.06, e - 0.004) if s < 0 else (e + 0.004, W + 0.06); m, w = (a + b) / 2, b - a; inner = b if s < 0 else a
    k.add(box((m, 0.47, z), (w, 0.28, h), 'Hull', 0.012), n, B, C)
    v0, v1 = (a + 0.12, b - 0.30) if s < 0 else (a + 0.30, b - 0.12); c = 0.13; y0, y1 = 0.335, 0.285 # ivory armour with cut corners
    P = [(v0 + c, z0 + 0.05), (v1 - c, z0 + 0.05), (v1, z0 + 0.05 + c), (v1, z1 - 0.05 - c), (v1 - c, z1 - 0.05), (v0 + c, z1 - 0.05), (v0, z1 - 0.05 - c), (v0, z0 + 0.05 + c)]
    k.add(hull([(x, y0, q) for x, q in P] + [(x + (0.025 if x < (v0 + v1) / 2 else -0.025), y1, q + (0.025 if q < z else -0.025)) for x, q in P], 'Ceramic', 0.008), n + '_armour', B, C)
    mx = (v0 + v1) / 2; k.add(box((mx, 0.284, z), (v1 - v0 - 0.30, 0.012, 0.47), 'Graphite', 0.004), n + '_bay', B, C)
    for j in range(5): k.add(box((v0 + 0.24 + j * (v1 - v0 - 0.48) / 4, 0.276, z), (0.055, 0.03, 0.40), 'Steel', 0.006), f'{n}_rib{j}', B, C)
    bolts(k, n, [(x, q) for x in (v0 + 0.075, v1 - 0.075) for q in (z - 0.17, z + 0.17)], 0.278, 0.026)
    # the edge at the seam: orange stripes on black
    g = inner - 0.13 if s < 0 else inner + 0.13; k.add(box((g, 0.325, z), (0.22, 0.03, h - 0.03), 'Mark', 0.005), n + '_edge', B, C)
    stripes(k, n + '_haz', (g - 0.10, 0.3095, z0 + 0.03), (1, 0, 0), (0, 0, 1), 0.20, h - 0.06, step=0.20, thick=-0.004, mat='Orange')
    k.add(box((inner - s * -0.012, 0.47, z), (0.028, 0.16, h - 0.10), 'Steel', 0.004), n + '_tongue', B, C)
    k.add(box((m, 0.62, z), (w - 0.16, 0.03, h - 0.14), 'Graphite', 0.008), n + '_back', B, C)

def bar(k, s, i):
    n = f'bar{s}{i}'; z = BARS[i]; X = lambda x: s * x
    k.add(cutbox((X(0.86), 0.12, z), (1.34, 0.20, 0.22), 0.035, 'Steel', 0.008, axis=0), n, B, C)
    k.add(box((X(0.95), 0.045, z), (0.90, 0.09, 0.13), 'Orange', 0.008), n + '_back', B, C)
    for j in range(3): k.add(box((X(0.64 + j * 0.30), 0.12, z), (0.07, 0.235, 0.255), 'Graphite', 0.008), f'{n}_ring{j}', B, C)
    # the claw: the two halves grip each other in the middle
    for q in ((1, -1) if s < 0 else (0,)): k.add(hull([(X(a), y, z + q * 0.085 + c) for y in (0.03, 0.22) for a, c in ((0.42, 0.055), (0.42, -0.055), (-0.20, -0.036), (-0.27, 0.0), (-0.20, 0.036))], 'Steel', 0.007), f'{n}_claw{q}', B, C)
    k.add(hull([(X(a), y, z + c) for a, y, h in ((0.30, 0.02, 0.15), (0.30, 0.24, 0.15), (0.50, -0.01, 0.17), (0.50, 0.24, 0.17), (0.56, 0.02, 0.14), (0.56, 0.24, 0.14)) for c in (-h, h)], 'Graphite', 0.010), n + '_fist', B, C)
    lamp(k, box((X(0.43), -0.012, z), (0.045, 0.03, 0.20), 'Red', 0), n + '_lamp', i); stripes(k, n + '_haz', (X(0.95) - 0.40, -0.001, z - 0.055), (1, 0, 0), (0, 0, 1), 0.80, 0.11, step=0.13, thick=-0.003, mat='Mark')
def key(k, i): # turns a quarter before the bar lets go
    z = BARS[i]; n = f'key{i}'; k.add(cutbox((0, -0.005, z), (0.40, 0.07, 0.40), 0.10, 'Graphite', 0.010, axis=1), n, B, C); k.add(cutbox((0, -0.05, z), (0.29, 0.04, 0.29), 0.07, 'Ceramic', 0.007, axis=1), n + '_face', B, C)
    k.add(box((0, -0.085, z), (0.34, 0.05, 0.075), 'Orange', 0.008), n + '_grip', B, C); k.add(cutbox((0, -0.112, z), (0.11, 0.02, 0.11), 0.03, 'Steel', 0.004, axis=1), n + '_hub', B, C); lamp(k, box((0, -0.074, z + 0.10), (0.08, 0.012, 0.035), 'Red', 0), n + '_mark', i)
def magnet(k, s, i):
    z = SLAB * (i + 1); n = f'mag{s}{i}'; X = lambda x: s * x
    k.add(box((X(1.34), 0.13, z), (0.34, 0.24, 0.27), 'Graphite', 0.010), n, B, C); k.add(box((X(1.165), 0.13, z), (0.05, 0.27, 0.30), 'Steel', 0.008), n + '_pole', B, C)
    for j in range(3): k.add(box((X(1.25 + j * 0.075), 0.13, z), (0.035, 0.262, 0.292), 'Orange', 0.006), f'{n}_coil{j}', B, C)
    lamp(k, box((X(1.165), -0.010, z), (0.03, 0.014, 0.20), 'Red', 0), n + '_lamp', 14)
def shutter(k, up):
    n = f'shut{up}'; z0, z1 = (1.405, 2.80) if up else (0.0, 1.395); z = (z0 + z1) / 2; k.add(box((0, 1.03, z), (3.06, 0.07, z1 - z0), 'Graphite', 0.008), n, B, C)
    for j in range(5): q = z0 + 0.16 + j * 0.27; k.add(hull([(x, y, q + a) for x in (-1.5, 1.5) for y, a in ((1.0, -0.115), (0.955, -0.07), (0.955, 0.07), (1.0, 0.115))], 'Hull', 0.007), f'{n}_slat{j}', B, C)
    e = z0 + 0.075 if up else z1 - 0.075; k.add(box((0, 0.985, e), (3.0, 0.10, 0.15), 'Mark', 0.006), n + '_lip', B, C); stripes(k, n + '_haz', (-1.48, 0.934, e - 0.065), (1, 0, 0), (0, 0, 1), 2.96, 0.13, step=0.22, thick=-0.004, mat='Orange')
    for s in (-1, 1): lamp(k, box((s * 1.0, 0.948, z), (0.30, 0.016, 0.06), 'Amber', 0), f'{n}_lamp{s}', 15)
END = 9.0 # the length of the corridor
def corridor(k):
    n = 'way'; y0, y1 = 0.82, END; m, d = (y0 + y1) / 2, y1 - y0
    for s in (-1, 1): k.add(box((s * 1.66, m + 0.15, 1.45), (0.26, d - 0.30, 2.90), 'ConcreteDark', 0.012), f'{n}_wall{s}', B, C)
    k.add(box((0, m + 0.15, 2.93), (3.58, d - 0.30, 0.22), 'ConcreteDark', 0.012), n + '_roof', B, C); k.add(box((0, (1.08 + y1) / 2, 0.010), (3.10, y1 - 1.08, 0.020), 'Hull', 0), n + '_floor', B, C)
    for i in range(6):
        y = 1.75 + i * 1.2; c = 16 + i
        for s in (-1, 1):
            k.add(hull([(s * a, y + b, z) for b in (-0.13, 0.13) for a, z in ((1.56, 0), (1.36, 0), (1.42, 2.30), (1.56, 2.30))], 'Hull', 0.008), f'{n}_rib{s}{i}', B, C); k.add(hull([(s * a, y + b, z) for b in (-0.13, 0.13) for a, z in ((1.56, 2.28), (1.42, 2.28), (0.98, 2.70), (0.98, 2.84), (1.56, 2.84))], 'Hull', 0.008), f'{n}_knee{s}{i}', B, C)
            lamp(k, box((s * 1.522, y + 0.60, 1.35), (0.02, 0.12, 1.80), 'Pale', 0), f'{n}_light{s}{i}', c)
            k.add(box((s * 1.53, y + 0.60, 0.24), (0.05, 0.86, 0.30), 'Ceramic', 0.008), f'{n}_skirt{s}{i}', B, C)
        k.add(box((0, y, 2.77), (2.0, 0.26, 0.14), 'Hull', 0.008), f'{n}_beam{i}', B, C); lamp(k, box((0, y + 0.60, 2.81), (1.10, 0.14, 0.02), 'Pale', 0), f'{n}_top{i}', c)
        lamp(k, prism([(-0.42, -0.16), (0, 0.14), (0.42, -0.16), (0.42, 0.02), (0, 0.32), (-0.42, 0.02)], (0, y + 0.45, 0.0215), (1, 0, 0), (0, 1, 0), 0.003, 'Lime'), f'{n}_arrow{i}', c)
    # the extraction terminals and the light behind them
    y = 6.2
    for s in (-1, 1):
        k.add(hull([(s * a, y + b, z) for z, w in ((0, 0.30), (0.34, 0.26), (0.42, 0.18), (2.20, 0.18), (2.36, 0.10)) for a in (1.18 - w * 0.4, 1.36) for b in (-w, w)], 'Ceramic', 0.012), f'{n}_term{s}', B, C)
        for j in range(5): k.add(box((s * 1.12, y, 0.58 + j * 0.34), (0.14, 0.30, 0.05), 'Graphite', 0.005), f'{n}_termrib{s}{j}', B, C); j < 4 and lamp(k, box((s * 1.10, y, 0.75 + j * 0.34), (0.06, 0.22, 0.22), 'Lime', 0), f'{n}_termcell{s}{j}', 22)
        lamp(k, box((0, y + s * 0.36, 0.024), (2.0, 0.05, 0.006), 'Lime', 0), f'{n}_line{s}', 22)
    lamp(k, box((0, y1 - 0.02, 1.42), (3.06, 0.03, 2.78), 'Pale', 0), n + '_end', 22); k.add(box((0, y1 + 0.08, 1.45), (3.58, 0.14, 3.10), 'ConcreteDark', 0.012), n + '_back', B, C)

LIT = ('Cyan', 'Red', 'Lime', 'Amber', 'Pale')
def build(scene='DEAD_END_ESCAPE'):
    k = Kit(scene); k.rig = armature(k, 'Escape_Rig', BONES)
    with on(k, 'root'): frame(k); terminal(k); k.front = list(k.parts); corridor(k)
    for i in range(3):
        for s, q in ((-1, 'L'), (1, 'R')):
            with on(k, f'Panel{q}{i}'): panel(k, s, i)
            with on(k, f'Bar{q}{i}'): bar(k, s, i)
        with on(k, f'Key{i}'): key(k, i)
    for s, q in ((-1, 'L'), (1, 'R')):
        for i in range(2):
            with on(k, f'Magnet{q}{i}'): magnet(k, s, i)
    for up, b in ((1, 'ShutUp'), (0, 'ShutLow')):
        with on(k, b): shutter(k, up)
    return k
def pose(k, bars=(0, 0, 0), grip=0, panels=0, shut=0): # 0 closed, 1 open: the same as in maze/escape.mjs
    P = k.rig.pose.bones
    for s, q in ((-1, 'L'), (1, 'R')):
        for i in range(3): P[f'Panel{q}{i}'].location = (s * SLIDE * panels, 0, 0); P[f'Bar{q}{i}'].location = (s * PULL * bars[i], 0, 0)
        for i in range(2): P[f'Magnet{q}{i}'].location = (s * GRIP * grip, 0, 0)
    for i in range(3): P[f'Key{i}'].rotation_mode = 'XYZ'; P[f'Key{i}'].rotation_euler = (0, math.pi / 2 * min(1, bars[i] * 4), 0)
    P['ShutUp'].location = (0, 0, DROP * shut); P['ShutLow'].location = (0, 0, -DROP * shut); k.sc.view_layers[0].update()
