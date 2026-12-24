# T13 to T18, the deception traps: False Exit, Mimic Cache, Ghost Walk, Turncoat, Echo and Blind Wall.
# False Exit, Mimic Cache, Turncoat and Echo stand at the wall y = 1.75, the passage runs along x. Ghost Walk lies in the floor and its passage runs along y.
# The Blind Wall crosses the passage on the line x = 2, the edge of the cell. It is a real linkage: see chain(). The white box and its pillar come from floor.py and wall.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
from floor import stripes, lamp, white, rim, shaft, HOLE, B, C
from wall import pillar, many
KINDS = ('false_exit', 'mimic_cache', 'ghost_walk', 'turncoat', 'echo', 'blind_wall')
ARROW = [(-0.30, 0), (-0.10, 0.16), (-0.10, 0.065), (0.30, 0.065), (0.30, -0.065), (-0.10, -0.065), (-0.10, -0.16)] # points to -x
MAN = [[(0.03, 0.27), (0.13, 0.27), (0.13, 0.37), (0.03, 0.37)], [(-0.06, 0.24), (0.08, 0.24), (0.05, 0.02), (-0.07, 0.04)], [(0.05, 0.22), (0.13, 0.12), (0.22, 0.16), (0.24, 0.11), (0.12, 0.06), (0.04, 0.14)], [(-0.05, 0.24), (-0.17, 0.19), (-0.19, 0.06), (-0.14, 0.05), (-0.12, 0.15), (-0.03, 0.18)],
    [(-0.02, 0.04), (0.06, 0.04), (0.15, -0.08), (0.08, -0.23), (0.02, -0.21), (0.07, -0.08)], [(-0.07, 0.05), (0.0, 0.04), (-0.05, -0.10), (-0.21, -0.17), (-0.23, -0.12), (-0.10, -0.05)]] # the running figure of an exit sign
def sign(k, name, shapes, o, u=(1, 0, 0), v=(0, 0, 1), size=1.0, mat='White', thick=-0.004):
    for i, P in enumerate(shapes): k.add(prism([(a * size, b * size) for a, b in P], o, u, v, thick, mat), f'{name}{i}', B, C)
def rect(x, z, w, h): return [(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)]
def person(x): return [rect(x, 0.20, 0.09, 0.09), rect(x, 0.05, 0.15, 0.18), rect(x - 0.04, -0.14, 0.055, 0.18), rect(x + 0.04, -0.14, 0.055, 0.18)]
def dashed(x): return [rect(x, 0.20, 0.09, 0.025), rect(x - 0.075, 0.06, 0.022, 0.07), rect(x + 0.075, 0.06, 0.022, 0.07), rect(x - 0.075, -0.05, 0.022, 0.06), rect(x + 0.075, -0.05, 0.022, 0.06), rect(x - 0.05, -0.17, 0.022, 0.08), rect(x + 0.05, -0.17, 0.022, 0.08)]
def corners(w, h): return [r for s in (1, -1) for t in (1, -1) for r in (rect(s * (w - 0.05), t * h, 0.12, 0.022), rect(s * w, t * (h - 0.05), 0.022, 0.12))]
def turned(P): return [(-a, b) for a, b in P[::-1]]
BOARDS = dict(mimic=corners(0.36, 0.27) + [rect(0, -0.07, 0.42, 0.17), rect(0, 0.08, 0.42, 0.08), rect(0, 0.0, 0.07, 0.04)], walk=person(-0.16) + dashed(0.16), turncoat=[[(a * 0.8 - 0.05, b * 0.8 + 0.13) for a, b in ARROW], [(a * 0.8 + 0.05, b * 0.8 - 0.13) for a, b in turned(ARROW)]], echo=corners(0.36, 0.30) + person(-0.14) + dashed(0.14),
    blind=[[(-0.05, 0.12), (-0.05, 0.22), (-0.11, 0.22), (0, 0.33), (0.11, 0.22), (0.05, 0.22), (0.05, 0.12)]] + [[(x, -0.22), (x + 0.165, -0.26), (x + 0.165, 0.04 - 0.02), (x, 0.06)] for x in (-0.36, -0.18, 0.0, 0.18)])
def board(k, kind, z=1.92): # the painted plate on the wall
    x = -1.28 if kind in ('turncoat', 'echo') else -0.35; z = 1.10 if kind == 'turncoat' else z; k.add(cutbox((x, 1.715, z), (1.02, 0.07, 0.84), 0.05, 'ConcreteDark', 0.010, axis=1), f'board_{kind}', B, C); sign(k, f'board_{kind}_sign', BOARDS[kind], (x, 1.679, z), mat='Sign')
    for a in (-0.45, 0.45): k.add(box((x + a, 1.676, z), (0.035, 0.03, 0.10), 'Steel', 0.004), f'board_{kind}_bolt{a > 0}', B, C)

# ---------- 13 False Exit ----------
XL, XR, DOOR = -1.40, 0.50, 1.28 # its opening and the line of the doors
def exit_frame(k):
    m = (XL + XR) / 2; w = XR - XL; n = 'xframe'
    many(k, n, [((XL - 0.12, 1.48, 0.56), (0.25, 0.54, 1.12), 'ConcreteDark'), ((XL - 0.12, 1.49, 1.70), (0.24, 0.52, 1.14), 'ConcreteDark'), ((XR + 0.12, 1.48, 0.70), (0.25, 0.54, 1.40), 'ConcreteDark'), ((XR + 0.12, 1.49, 1.84), (0.24, 0.52, 0.86), 'ConcreteDark'), ((m - 0.45, 1.47, 2.53), (w / 2 + 0.36, 0.56, 0.52), 'ConcreteDark'), ((m + 0.60, 1.49, 2.51), (w / 2 + 0.08, 0.52, 0.48), 'ConcreteDark'), ((m, 1.46, 2.83), (w + 0.62, 0.60, 0.10), 'Concrete'), ((m, 1.72, 1.13), (w, 0.05, 2.26), 'Carbon'), ((m, 1.50, 0.02), (w, 0.48, 0.05), 'Graphite')], 0.012)
    k.add(box((m, 1.165, 2.53), (1.80, 0.07, 0.50), 'Graphite', 0.008), n + '_case', B, C); k.add(box((m, 1.124, 2.53), (1.70, 0.02, 0.42), 'Green', 0.004), n + '_sign', B, C)
    k.add(prism(rect(-0.32, 0, 0.36, 0.36), (m, 1.114, 2.53), (1, 0, 0), (0, 0, 1), -0.002, 'White'), n + '_field', B, C); sign(k, n + '_man', MAN, (m - 0.32, 1.111, 2.51), size=0.52, mat='Green'); sign(k, n + '_arrow', [turned(ARROW)], (m + 0.36, 1.114, 2.53), size=0.72)
    k.add(box((m, 1.10, 2.80), (0.62, 0.12, 0.05), 'Graphite', 0.005), n + '_lamp_case', B, C); lamp(k, box((m, 1.09, 2.768), (0.56, 0.08, 0.016), 'Lime', 0), n + '_lamp', 17)
    [lamp(k, box((m + a, 1.690, 1.13), (0.07, 0.012, 1.96), 'Red', 0), f'{n}_heart{a}', 18) for a in (-0.42, -0.14, 0.14, 0.42)]; stripes(k, n + '_mark', (XL - 0.21, 1.208, 0.55), (1, 0, 0), (0, 0, 1), 0.18, 0.62, step=0.17, thick=-0.004, mat='Sign')
    for i, z in enumerate((0.35, 0.85, 1.40, 1.95)): k.add(box((m, 1.68, z), (w, 0.03, 0.05), 'Graphite', 0.004), f'{n}_rib{i}', B, C)
def exit_door(k, s): # s: -1 the left one
    x0 = XL + 0.012 if s < 0 else (XL + XR) / 2 + 0.004; w = (XR - XL) / 2 - 0.016; m = x0 + w / 2; n = f'xdoor{s}'; y = DOOR
    k.add(box((m, y, 1.13), (w, 0.07, 2.20), 'Green', 0.010), n, B, C); f = y - 0.0355
    for i, (a, b, c, d) in enumerate(((m, 0.045, w, 0.05), (m, 2.215, w, 0.05), (x0 + 0.02, 1.13, 0.05, 2.20), (x0 + w - 0.02, 1.13, 0.05, 2.20))): k.add(box((a, y - 0.004, b), (c, 0.085, d), 'Steel', 0.006), f'{n}_edge{i}', B, C)
    stripes(k, n + '_mark', (x0 + 0.055, f - 0.001, 0.10), (1, 0, 0), (0, 0, 1), w - 0.11, 0.30, step=0.24, thick=-0.004)
    if s < 0: sign(k, n + '_man', MAN, (m, f - 0.001, 1.36), size=1.15)
    else: sign(k, n + '_arrow', [turned(ARROW)], (m, f - 0.001, 1.44), size=0.95)
    c = x0 + (w - 0.13 if s < 0 else 0.13); k.add(box((c, y - 0.055, 0.98), (0.20, 0.06, 0.34), 'Graphite', 0.006), n + '_lock', B, C); k.add(box((c, y - 0.095, 0.98), (0.11, 0.05, 0.22), 'Steel', 0.005), n + '_bolt', B, C)
    for i, z in enumerate((0.35, 1.13, 1.91)): k.add(box((x0 + (0.02 if s < 0 else w - 0.02), y + 0.045, z), (0.07, 0.05, 0.20), 'Graphite', 0.005), f'{n}_hinge{i}', B, C)
def exit_bite(k, s): # what waits behind the doors
    x = XL + 0.06 if s < 0 else XR - 0.06; n = f'xbite{s}'; t = -s
    for j, y in enumerate((1.42, 1.60)):
        k.add(box((x, y, 1.12), (0.10, 0.09, 2.10), 'Carbon', 0.006), f'{n}_rail{j}', B, C)
        for i in range(8): z = 0.20 + i * 0.262 + 0.06 * j; lamp(k, hull([(x + t * 0.045, y + a, z + b) for a in (-0.055, 0.055) for b in (-0.115, 0.115)] + [(x + t * (0.40 - 0.10 * j), y, z)], 'Red', 0), f'{n}_tooth{j}{i}', 19)

# ---------- 14 Mimic Cache ----------
MX, MY, MW, MD, MH = -0.35, 1.18, 1.36, 0.78, 0.52
def cache(k):
    n = 'cache'; t = 0.07
    many(k, n, [((MX, MY - MD / 2 + t / 2, MH / 2), (MW - 0.12, t, MH), 'White'), ((MX, MY + MD / 2 - t / 2, MH / 2), (MW - 0.12, t, MH), 'White'), ((MX - MW / 2 + t / 2, MY, MH / 2), (t, MD - 0.12, MH), 'White'), ((MX + MW / 2 - t / 2, MY, MH / 2), (t, MD - 0.12, MH), 'White'), ((MX, MY, 0.05), (MW - 0.06, MD - 0.06, 0.08), 'Mark')], 0.010)
    for s in (1, -1):
        for q in (1, -1): k.add(cutbox((MX + s * (MW / 2 - 0.05), MY + q * (MD / 2 - 0.05), MH / 2), (0.13, 0.13, MH + 0.01), 0.025, 'Graphite', 0.008), f'{n}_post{s}{q}', B, C)
        stripes(k, f'{n}_mark{s}', (MX + s * 0.40 - 0.165, MY - MD / 2 - 0.001, 0.05), (1, 0, 0), (0, 0, 1), 0.33, 0.24, step=0.17, thick=-0.004); stripes(k, f'{n}_side{s}', (MX + s * (MW / 2 + 0.001), MY - 0.26, 0.05), (0, 1, 0), (0, 0, 1), 0.26, 0.24, step=0.17, thick=0.004 * s)
        k.add(box((MX + s * 0.24, MY - MD / 2 - 0.0005, 0.40), (0.010, 0.004, 0.20), 'Mark', 0), f'{n}_seam{s}', B, C)
    k.add(box((MX, MY - MD / 2 - 0.02, 0.42), (0.24, 0.08, 0.18), 'Graphite', 0.010), n + '_latch', B, C); k.add(box((MX, MY - MD / 2 - 0.065, 0.42), (0.13, 0.03, 0.09), 'Steel', 0.005), n + '_catch', B, C)
    lamp(k, box((MX, MY, 0.10), (MW - 0.18, MD - 0.18, 0.012), 'Red', 0), n + '_glow', 17); lamp(k, box((MX, MY - MD / 2 + 0.035, MH + 0.002), (MW - 0.30, 0.02, 0.010), 'Red', 0), n + '_line', 18) # the thin line that gives it away
    for i in range(8): x = MX - 0.525 + i * 0.15; [lamp(k, hull([(x + a, MY + q * (MD / 2 - 0.075) + b, MH - 0.08) for a in (-0.062, 0.062) for b in (-0.035, 0.035)] + [(x, MY + q * (MD / 2 - 0.075), MH + 0.15)], 'Red', 0), f'{n}_tooth{i}{q}', 17) for q in (1, -1)]
def cache_lid(k):
    n = 'cachelid'; z = MH + 0.012; h = 0.32; w = MW / 2; d = MD / 2
    def ring(s0, s1, mat, name, grow): k.add(hull([(MX + x, MY + y, z + a) for x in (s0, s1) for y, a in ((-d - grow, 0), (d + grow, 0), (-d - grow, 0.16 + grow), (d + grow, 0.16 + grow), (-d + 0.17, h + grow), (d - 0.17, h + grow))], mat, 0.010), name, B, C)
    ring(-w + 0.11, w - 0.11, 'White', n, 0); ring(-w - 0.005, -w + 0.12, 'Graphite', n + '_endL', 0.008); ring(w - 0.12, w + 0.005, 'Graphite', n + '_endR', 0.008)
    k.add(box((MX, MY - d - 0.015, z + 0.10), (0.26, 0.09, 0.17), 'Graphite', 0.010), n + '_latch', B, C); k.add(box((MX, MY - d + 0.20, z + h + 0.012), (0.26, 0.24, 0.04), 'Graphite', 0.008), n + '_plate', B, C)
    for s in (1, -1): k.add(box((MX + s * 0.24, MY, z + h + 0.0005), (0.010, 0.36, 0.004), 'Mark', 0), f'{n}_seam{s}', B, C)
    lamp(k, box((MX, MY, z - 0.004), (MW - 0.20, MD - 0.18, 0.010), 'Red', 0), n + '_gum', 17)
    for i in range(7): x = MX - 0.45 + i * 0.15; [lamp(k, hull([(x + a, MY + q * (d - 0.13) + b, z) for a in (-0.062, 0.062) for b in (-0.035, 0.035)] + [(x, MY + q * (d - 0.13), z - 0.24)], 'Red', 0), f'{n}_tooth{i}{q}', 17) for q in (1, -1)]
def cache_arm(k): # folds out of the open box
    n = 'cachearm'; many(k, n, [((MX, MY, 0.26), (0.34, 0.24, 0.24), 'Graphite'), ((MX, MY, 0.36), (0.80, 0.12, 0.08), 'Steel')], 0.008)
    for s in (1, -1): k.add(box((MX + s * 0.40, MY - 0.10, 0.36), (0.10, 0.30, 0.10), 'Graphite', 0.006), f'{n}_hand{s}', B, C); lamp(k, hull([(MX + s * 0.40 + a, MY - 0.24, 0.36 + b) for a in (-0.05, 0.05) for b in (-0.05, 0.05)] + [(MX + s * 0.33, MY - 0.36, 0.36)], 'Red', 0), f'{n}_claw{s}', 17)

# ---------- 15 Ghost Walk ----------
def walk(k):
    hx, hy = HOLE['drop']; rim(k, 'walk', hx, hy); shaft(k, 'walk', hx, hy, 3.4)
    for s in (1, -1):
        for i, y in enumerate((-0.92, -0.31, 0.31, 0.92)): k.add(box((s * (hx - 0.03), y, -0.10), (0.07, 0.30, 0.10), 'Graphite', 0.006), f'walk_lens{s}{i}', B, C); lamp(k, box((s * (hx - 0.068), y, -0.10), (0.008, 0.22, 0.05), 'Cyan', 0), f'walk_light{s}{i}', 21 + i)
def span(k, i): # one of the four panels made of light
    y = -0.915 + i * 0.61; z = 0.018 + 0.012 * (i % 2); w, d = 2.46, 0.57; n = f'span{i}'; lamp(k, box((0, y, z), (w, d, 0.014), 'CrystalLight', 0), n, 17 + i)
    for j, (a, b, c, e) in enumerate(((0, -d / 2, w, 0.022), (0, d / 2, w, 0.022), (-w / 2, 0, 0.022, d), (w / 2, 0, 0.022, d), (-0.42, 0, 0.010, d), (0.42, 0, 0.010, d))): lamp(k, box((a, y + b, z + 0.004), (c, e, 0.022), 'Cyan', 0), f'{n}_edge{j}', 17 + i)

# ---------- 16 Turncoat ----------
TX, TY = -0.35, 1.22
def turncoat(k):
    n = 'turn'; many(k, n, [((TX, TY, 0.07), (0.86, 0.80, 0.14), 'ConcreteDark'), ((TX, TY, 0.25), (0.62, 0.58, 0.24), 'ConcreteDark'), ((TX, TY, 0.40), (0.40, 0.38, 0.08), 'Graphite'), ((TX, TY + 0.10, 1.35), (0.17, 0.17, 1.95), 'Steel'), ((TX, TY + 0.10, 2.36), (0.30, 0.30, 0.10), 'Concrete')], 0.012)
    for s in (1, -1): stripes(k, f'{n}_mark{s}', (TX + s * 0.20 - 0.10, TY - 0.291, 0.15), (1, 0, 0), (0, 0, 1), 0.20, 0.20, step=0.15, thick=-0.004)
def plate(k, name, at, size=1): # a sign: housing, frame and dark field. The arrows are parts of their own, one for each direction
    n = name.lower(); f = -0.10
    with k.at(at):
        k.add(box((0, 0, 0), (1.12, 0.20, 0.44), 'Graphite', 0.012), n, B, C)
        for i, (a, b, c, d) in enumerate(((0, 0.205, 1.14, 0.05), (0, -0.205, 1.14, 0.05), (0.545, 0, 0.05, 0.44), (-0.545, 0, 0.05, 0.44))): k.add(box((a, f - 0.012, b), (c, 0.05, d), 'Steel', 0.006), f'{n}_frame{i}', B, C)
        for s in (1, -1): stripes(k, f'{n}_mark{s}', (s * 0.44 - 0.07, f - 0.001, -0.17), (1, 0, 0), (0, 0, 1), 0.14, 0.34, step=0.15, thick=-0.004); stripes(k, f'{n}_end{s}', (s * 0.561, -0.08, -0.17), (0, 1, 0), (0, 0, 1), 0.16, 0.34, step=0.15, thick=0.004 * s)
        k.add(box((0, f - 0.001, 0), (0.70, 0.006, 0.35), 'Mark', 0), n + '_field', B, C)
def arrow(k, name, at, mat, right, cell):
    with k.at(at): lamp(k, prism(turned(ARROW) if right else ARROW, (0, -0.106, 0), (1, 0, 0), (0, 0, 1), -0.006, mat), name, cell)
def held(x, z, a): return M.Translation((x, TY - 0.09, z)) @ M.Rotation(a, 4, 'Z')
TOP, LOW = held(-0.43, 2.03, 0.20), held(-0.25, 1.50, -0.20)

# ---------- 17 Echo ----------
def echo_base(k):
    n = 'ebase'; many(k, n, [((TX, TY - 0.02, 0.06), (1.10, 1.00, 0.12), 'ConcreteDark'), ((TX, TY - 0.02, 0.20), (0.90, 0.82, 0.20), 'ConcreteDark')], 0.012)
    for i, (a, b, c, d) in enumerate(((0, 0.33, 0.80, 0.07), (0, -0.33, 0.80, 0.07), (0.365, 0, 0.07, 0.60), (-0.365, 0, 0.07, 0.60))): k.add(box((TX + a, TY - 0.02 + b, 0.325), (c, d, 0.06), 'Graphite', 0.006), f'{n}_rim{i}', B, C)
    lamp(k, box((TX, TY - 0.02, 0.312), (0.64, 0.58, 0.014), 'Cyan', 0), n + '_lens', 17)
    for s in (1, -1): stripes(k, f'{n}_mark{s}', (TX + s * 0.27 - 0.13, TY - 0.431, 0.115), (1, 0, 0), (0, 0, 1), 0.26, 0.17, step=0.16, thick=-0.004)
SUN = V((-0.45, -0.65, 0.6)).normalized()
def facet(k, name, rows, bevel=0.005): # rows: (height, half width, half depth, x, y). Every ring has six corners, every side its own shade of light, every edge a bright line
    q = hull([(x + a * w, y + b * d, z) for z, w, d, x, y in rows for a, b in ((-1, 0.1), (-0.5, -1), (0.5, -1), (1, 0.1), (0.5, 1), (-0.5, 1))], 'Crystal', 0)
    k.add(q.paint('CrystalDeep', lambda c, n: n.dot(SUN) < -0.15).paint('CrystalLight', lambda c, n: n.dot(SUN) > 0.45).bevel(bevel), name, B, C)
def fig_body(k):
    facet(k, 'fig_hip', [(0.86, 0.09, 0.075, 0, 0), (0.96, 0.170, 0.105, 0, 0), (1.07, 0.128, 0.088, 0, 0)]); facet(k, 'fig_chest', [(1.05, 0.126, 0.086, 0, 0), (1.24, 0.180, 0.125, 0, -0.01), (1.40, 0.262, 0.112, 0, 0.005), (1.455, 0.225, 0.090, 0, 0.01), (1.52, 0.085, 0.070, 0, 0.01)])
    facet(k, 'fig_neck', [(1.48, 0.062, 0.060, 0, 0.005), (1.57, 0.050, 0.052, 0, 0)]); facet(k, 'fig_head', [(1.545, 0.050, 0.062, 0, -0.025), (1.63, 0.088, 0.105, 0, -0.005), (1.75, 0.108, 0.128, 0, 0), (1.835, 0.080, 0.092, 0, 0.012)])
def limb(k, name, x, z0, z1, a, b, m=0.3): facet(k, name, [(z1, b * 0.9, b, x, 0), (z0 + (z1 - z0) * m, a, a * 1.12, x, 0), (z0 + 0.03, a * 0.82, a * 0.9, x, 0)]) # from the joint at z0 down to z1
def fig_arm(k, s): limb(k, 'fig_arm', s * 0.235, 1.415, 1.11, 0.064, 0.044, 0.18)
def fig_fore(k, s): limb(k, 'fig_fore', s * 0.235, 1.12, 0.86, 0.050, 0.032); k.add(hull([(s * 0.235 + a * 0.028, b, c) for a in (-1, 1) for b, c in ((-0.045, 0.88), (0.035, 0.88), (-0.050, 0.78), (0.015, 0.74), (0.030, 0.80))], 'CrystalLight', 0.004), 'fig_hand', B, C)
def fig_thigh(k, s): limb(k, 'fig_thigh', s * 0.095, 0.94, 0.47, 0.090, 0.058, 0.2)
def fig_shin(k, s): limb(k, 'fig_shin', s * 0.095, 0.49, 0.07, 0.064, 0.040); k.add(hull([(s * 0.095 + a, b, c) for a in (-0.045, 0.045) for b, c in ((0.06, 0), (-0.18, 0), (-0.16, 0.04), (-0.03, 0.105), (0.06, 0.10))], 'CrystalLight', 0.004), 'fig_foot', B, C)

# ---------- 18 Blind Wall ----------
LP, LC, TALL = 0.702, 0.3635, 3.06 # the long plates, the short links between them, the height
def chain(b): # b: the angle of the links, 41.3 degrees when it is locked, 90 when it is folded. The two halves meet in the middle: (part, x, y, angle, mirrored)
    a = math.asin(LC * math.sin(b) / LP); d = LP * math.sin(a); x = -1.73; out = []
    for i in range(2): out.append(('Leaf', x, -d / 2, a)); x += LP * math.cos(a); out.append(('Link', x, d / 2, -b)); x += LC * math.cos(b)
    x = 1.73
    for i in range(2):
        x -= LP * math.cos(a); out.append(('Leaf', x, -d / 2, a))
        if not i: x -= LC * math.cos(b); out.append(('Link', x, d / 2, -b))
    return out
ACROSS = M.Translation((2, 0, 0)) @ M.Rotation(-math.pi / 2, 4, 'Z') # its own x runs across the passage, away from the wall that carries the box
def blind_floor(k):
    n = 'bfloor'
    with k.at(ACROSS):
        for s in (1, -1):
            for i, (a, b) in enumerate(((-1.74, -0.60), (-0.59, 0.55), (0.56, 1.74))): k.add(box(((a + b) / 2, s * 0.35, 0.018), (b - a, 0.17, 0.052), 'ConcreteDark', 0.010), f'{n}_rail{s}{i}', B, C)
            for i, x in enumerate((-1.30, 0.30)): stripes(k, f'{n}_mark{s}{i}', (x, s * 0.56 - 0.10, 0.004), (1, 0, 0), (0, 1, 0), 1.0, 0.20, step=0.22, thick=0.004)
        k.add(box((0, 0, 0.004), (3.48, 0.56, 0.012), 'Mark', 0), n + '_slot', B, C)
        for i in range(4): x = -1.29 + i * 0.86; [lamp(k, box((x, s * 0.235, 0.013), (0.74, 0.035, 0.012), 'Red', 0), f'{n}_lamp{i}{s}', 17 + i) for s in (1, -1)]
def leaf(k): # a long plate. Its hinge is at x = 0
    n = 'leaf'; m = LP / 2; k.add(box((m, 0, TALL / 2), (LP - 0.10, 0.11, TALL - 0.06), 'ConcreteDark', 0.012), n, B, C); k.add(box((m, 0, TALL - 0.05), (LP - 0.02, 0.15, 0.10), 'Concrete', 0.010), n + '_cap', B, C)
    for x in (0.045, LP - 0.045): k.add(box((x, 0, TALL / 2 - 0.05), (0.055, 0.15, TALL - 0.12), 'Steel', 0.008), f'{n}_edge{x:.1f}', B, C)
    for f in (1, -1):
        for j, z in enumerate((0.72, 1.34)): k.add(prism([(-0.265, 0), (0.265, 0.36), (0.265, 0.60), (-0.265, 0.24)], (m, f * 0.0555, z), (1, 0, 0), (0, 0, 1), 0.004 * -f, 'Yellow'), f'{n}_mark{f}{j}', B, C)
        for j, z in enumerate((0.34, 2.42, 2.74)): k.add(box((m, f * 0.057, z), (0.50, 0.012, 0.045), 'Graphite', 0.004), f'{n}_rib{f}{j}', B, C)
    lamp(k, box((m, 0, 0.020), (LP - 0.16, 0.08, 0.03), 'Red', 0), n + '_glow', 21)
def link(k): # the narrow plate that folds between two long ones
    n = 'link'; m = LC / 2; k.add(box((m, 0, TALL / 2 - 0.02), (LC - 0.05, 0.05, TALL - 0.08), 'Graphite', 0.006), n, B, C); k.add(box((m, 0, TALL - 0.06), (LC - 0.03, 0.08, 0.05), 'Steel', 0.006), n + '_cap', B, C)
    for j, z in enumerate((0.45, 1.55, 2.60)): k.add(box((m, 0, z), (LC - 0.01, 0.085, 0.13), 'Steel', 0.006), f'{n}_hinge{j}', B, C)

SETS = dict(ExitFrame=exit_frame, ExitDoorL=lambda k: exit_door(k, -1), ExitDoorR=lambda k: exit_door(k, 1), ExitBiteL=lambda k: exit_bite(k, -1), ExitBiteR=lambda k: exit_bite(k, 1), Cache=cache, CacheLid=cache_lid, CacheArm=cache_arm, Walk=walk, **{f'Span{i}': (lambda i: lambda k: span(k, i))(i) for i in range(4)},
    Turncoat=lambda k: (turncoat(k), plate(k, 'TopSign', TOP), plate(k, 'LowSign', LOW)), TopL=lambda k: arrow(k, 'top_l', TOP, 'Lime', 0, 17), TopR=lambda k: arrow(k, 'top_r', TOP, 'Lime', 1, 17), LowL=lambda k: arrow(k, 'low_l', LOW, 'Red', 0, 18), LowR=lambda k: arrow(k, 'low_r', LOW, 'Red', 1, 18), EchoBase=echo_base,
    FigBody=fig_body, FigArmL=lambda k: fig_arm(k, -1), FigArmR=lambda k: fig_arm(k, 1), FigForeL=lambda k: fig_fore(k, -1), FigForeR=lambda k: fig_fore(k, 1),
    FigThighL=lambda k: fig_thigh(k, -1), FigThighR=lambda k: fig_thigh(k, 1), FigShinL=lambda k: fig_shin(k, -1), FigShinR=lambda k: fig_shin(k, 1), BlindFloor=blind_floor, **{f'Leaf{i}': leaf for i in range(4)}, **{f'Link{i}': link for i in range(3)},
    **{'Board' + q.title(): (lambda q: lambda k: board(k, q))(q) for q in BOARDS})
FIG = ('FigBody', 'FigArmL', 'FigArmR', 'FigForeL', 'FigForeR', 'FigThighL', 'FigThighR', 'FigShinL', 'FigShinR')
SHOW = dict(false_exit=('ExitFrame', 'ExitDoorL', 'ExitDoorR', 'ExitBiteL', 'ExitBiteR'), mimic_cache=('Cache', 'CacheLid', 'CacheArm', 'BoardMimic'), ghost_walk=('Walk', 'Span0', 'Span1', 'Span2', 'Span3', 'BoardWalk'), turncoat=('Turncoat', 'TopL', 'LowR', 'BoardTurncoat'), echo=('EchoBase', *FIG, 'BoardEcho'), blind_wall=('BlindFloor', 'Leaf0', 'Leaf1', 'Leaf2', 'Leaf3', 'Link0', 'Link1', 'Link2', 'BoardBlind'))
def build(scene):
    k = Kit(scene); k.set = {}
    for name, f in dict(SETS, Pillar=pillar, Box=white).items(): n = len(k.parts); f(k); k.set[name] = k.parts[n:]
    return k
def hinge(p, a, ax): return M.Translation(p) @ M.Rotation(a, 4, ax) @ M.Translation(-V(p))
def pose(k, on=True): # at work, for the pictures
    T = dict(ExitDoorL=hinge((XL, DOOR, 0), -1.05, 'Z'), ExitDoorR=hinge((XR, DOOR, 0), 1.05, 'Z'), CacheLid=hinge((0, MY + MD / 2, MH), -0.62, 'X'), CacheArm=M.Translation((0, 0, 0.30)), **{n: M.Translation((TX, TY - 0.02, 0.33)) for n in FIG}); T['Span1'] = M.Translation((0, 0, 0.10)); T['Span2'] = M.Translation((0, 0, 0.20)); T['Span3'] = M.Translation((0, 0, 0.30)); many_ = dict(Leaf=0, Link=0)
    for n, x, y, a in chain(math.radians(41.3)): T[f'{n}{many_[n]}'] = ACROSS @ M.Translation((x, y, 0)) @ M.Rotation(a, 4, 'Z'); many_[n] += 1
    for n, m in T.items():
        for o in k.set[n]: o.matrix_world = m if on else M.Identity(4)
