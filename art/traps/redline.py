# T08 Redline: two posts of dark concrete and steel with three red beams between them, and the white box with a black X that switches it off.
# The passage is 3.5 m wide, runs along y, and its walls stand at x = -1.75 and x = 1.75.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
BEAMS = (0.42, 1.02, 1.62)
def hazard(k, name, x, y0, y1, z0, z1, side, mat='Yellow', step=0.16, bone='r', col='Traps', out=1): # slanted stripes on a plane that faces along x
    i = 0; z = z0 - (y1 - y0)
    while z < z1:
        P = [(y0, z), (y1, z + (y1 - y0)), (y1, z + (y1 - y0) + step * 0.5), (y0, z + step * 0.5)]; Q = []
        for lim, sg in ((z0, 1), (z1, -1)): # keep only what lies inside the panel
            Q = []; 
            for (a, b), (c, d) in zip(P, P[1:] + P[:1]):
                if (b - lim) * sg >= 0: Q.append((a, b))
                if ((b - lim) * sg >= 0) != ((d - lim) * sg >= 0): t = (lim - b) / (d - b); Q.append((a + (c - a) * t, lim))
            P = Q
            if len(P) < 3: break
        if len(P) >= 3: k.add(prism(P, (x, 0, 0), (0, 1, 0), (0, 0, 1), 0.004 * side, mat), f'{name}{i}', bone, col)
        z += step; i += 1
def post(k, s): # s: which wall it stands at
    n = 'LR'[s < 0]; r = 'redline'; c = 'Traps'
    with k.at(M.Identity(4) if s > 0 else M.Scale(-1, 4, (1, 0, 0))):
        k.add(cutbox((1.60, 0, 1.06), (0.32, 0.56, 2.12), 0.06, 'ConcreteDark', 0.010), f'post{n}', r, c); k.add(cutbox((1.59, 0, 0.09), (0.40, 0.70, 0.18), 0.05, 'Concrete', 0.012), f'post_foot{n}', r, c); k.add(cutbox((1.59, 0, 2.13), (0.40, 0.66, 0.16), 0.06, 'Concrete', 0.012), f'post_head{n}', r, c)
        k.add(box((1.605, 0, 2.235), (0.24, 0.36, 0.06), 'Graphite', 0.006), f'post_cap{n}', r, c); k.add(box((1.430, 0, 1.06), (0.050, 0.24, 1.72), 'Graphite', 0.007), f'post_rail{n}', r, c)
        for y in (0.150, -0.150): k.add(box((1.428, y, 1.06), (0.030, 0.035, 1.80), 'Steel', 0.004), f'post_edge{n}{"ab"[y > 0]}', r, c)
        for i, z in enumerate(BEAMS): # a recessed square lens in a heavy frame
            for y, zz, a, b in ((0, 0.066, 0.170, 0.034), (0, -0.066, 0.170, 0.034), (0.066, 0, 0.034, 0.10), (-0.066, 0, 0.034, 0.10)): k.add(box((1.385, y, z + zz), (0.060, a, b), 'Graphite', 0.004), f'lens_frame{n}{i}{"ab"[y > 0]}{"ab"[zz > 0]}', r, c)
            k.add(box((1.398, 0, z), (0.02, 0.098, 0.098), 'Carbon', 0.002), f'lens_back{n}{i}', r, c); o = k.add(hull([(1.390, y, z + v) for y in (-0.036, 0.036) for v in (-0.036, 0.036)] + [(1.372, y, z + v) for y in (-0.018, 0.018) for v in (-0.018, 0.018)], 'Red', 0), f'lens{n}{i}', r, c); o['cell'] = 16 + i
            o = k.add(box((1.412, 0.152, z), (0.012, 0.018, 0.075), 'Red', 0), f'lamp{n}{i}', r, c); o['cell'] = 16 + i
        for y in (1, -1):
            with k.at(M.Identity(4) if y > 0 else M.Scale(-1, 4, (0, 1, 0))):
                w = Solid('Carbon'); w = box((1.60, 0.282, 1.20), (0.20, 0.012, 1.30), 'Carbon', 0.003); k.add(w, f'panel{n}{"ab"[y > 0]}', r, c)
                q = 0.16; z = 0.62 - q
                for i in range(9): # yellow stripes on the faces you see when you come closer
                    z0 = 0.60 + i * 0.145 - 0.10; P = [(1.51, z0), (1.69, z0 + 0.18), (1.69, z0 + 0.252), (1.51, z0 + 0.072)]
                    P = [(a, min(1.83, max(0.57, b))) for a, b in P]
                    if len({p[1] for p in P}) > 2: k.add(prism(P, (0, 0.288, 0), (1, 0, 0), (0, 0, 1), -0.003, 'Yellow'), f'stripe{n}{"ab"[y > 0]}{i}', r, c)
                k.add(box((1.60, 0.300, 0.36), (0.15, 0.030, 0.15), 'Graphite', 0.005), f'hatch{n}{"ab"[y > 0]}', r, c)
                for i in range(3): k.add(box((1.60, 0.317, 0.32 + i * 0.04), (0.10, 0.008, 0.014), 'Steel', 0.002), f'hatch_slot{n}{"ab"[y > 0]}{i}', r, c)
        k.add(box((1.70, 0, 2.20), (0.08, 0.16, 0.30), 'Steel', 0.006), f'conduit{n}', r, c)
def cross(k, x, y, z, a, w, t, bone, name, mat='Mark'): # the black X
    for i, s in enumerate((1, -1)): d, n = V((0, s, 1)).normalized(), V((0, 1, -s)).normalized(); P = [d * a + n * w, d * a - n * w, -d * a - n * w, -d * a + n * w]; k.add(prism([(p.y, p.z) for p in P], (x, y, z), (0, 1, 0), (0, 0, 1), -t - i * 0.0004, mat), f'{name}{i}', bone, 'Interactive_Objects')
FUSE = (1.745, -0.78, 1.42)
def fuse(k, broken=False): # on the wall beside the post, 24 by 34 cm
    n = len(k.parts); x, y, z = FUSE; b = 'fuse'; c = 'Interactive_Objects'
    with k.at(M.Translation((x, y, z))):
        k.add(cutbox((-0.030, 0, 0), (0.060, 0.30, 0.42), 0.03, 'Graphite', 0.006, axis=0), 'fuse_back', b, c); k.add(box((-0.030, 0, 0.255), (0.050, 0.12, 0.10), 'Steel', 0.004), 'fuse_pipe', b, c); k.add(box((-0.022, 0, 0.62), (0.036, 0.055, 0.66), 'Graphite', 0.004), 'fuse_conduit', b, c)
        if not broken:
            k.add(cutbox((-0.076, 0, 0), (0.052, 0.235, 0.335), 0.022, 'White', 0.007, axis=0), 'fuse_box', b, c); cross(k, -0.1022, 0, 0, 0.088, 0.017, 0.0016, b, 'fuse_x')
            for s in (1, -1): k.add(box((-0.070, 0, s * 0.182), (0.040, 0.10, 0.028), 'Graphite', 0.003), f'fuse_clip{s}', b, c)
        else:
            k.add(hull([(-0.055, -0.115, -0.165), (-0.055, 0.112, -0.160), (-0.055, 0.115, -0.02), (-0.055, 0.02, 0.05), (-0.055, -0.115, -0.05), (-0.095, -0.108, -0.158), (-0.090, 0.104, -0.154), (-0.088, 0.106, -0.04), (-0.072, 0.02, 0.02), (-0.092, -0.108, -0.07)], 'White', 0.005), 'fuse_rest', b, c); k.add(hull([(-0.055, -0.115, 0.165), (-0.055, -0.02, 0.160), (-0.055, -0.07, 0.06), (-0.055, -0.115, 0.03), (-0.09, -0.108, 0.158), (-0.084, -0.03, 0.150), (-0.075, -0.112, 0.05)], 'White', 0.005), 'fuse_rest2', b, c)
            for i, (a, d) in enumerate(((0.05, 0.09), (0.07, 0.05), (0.03, 0.12))): k.add(strap([(-0.05, a, d + 0.05), (-0.085, a + 0.012, d + 0.01), (-0.105, a - 0.008, d - 0.04)], 0.010, 0.008, (0, 1, 0), 'Orange' if i == 1 else 'Carbon', 0.001), f'fuse_wire{i}', b, c)
            k.add(box((-0.060, 0.04, 0.06), (0.012, 0.08, 0.12), 'Carbon', 0.003), 'fuse_hole', b, c)
    return k.parts[n:]
def portal(k): # an angular frame across the passage, 3.4 m high
    n = len(k.parts); b = 'portal'; c = 'Environment'
    for s in (1, -1):
        with k.at(M.Identity(4) if s > 0 else M.Scale(-1, 4, (1, 0, 0))):
            t = 'ab'[s > 0]; k.add(hull([(x, y, z) for y in (-0.34, 0.34) for x, z in ((1.76, 0), (1.42, 0), (1.42, 2.36), (1.76, 2.70))], 'ConcreteDark', 0.014), 'jamb' + t, b, c); k.add(hull([(x, y, z) for y in (-0.34, 0.34) for x, z in ((1.42, 2.36), (0.72, 3.02), (0.72, 3.42), (1.76, 3.42), (1.76, 2.36))], 'Concrete', 0.014), 'brace' + t, b, c)
            k.add(box((1.60, 0, 0.12), (0.46, 0.80, 0.24), 'Concrete', 0.014), 'jamb_foot' + t, b, c); k.add(box((1.412, 0, 1.30), (0.02, 0.30, 1.90), 'Graphite', 0.004), 'jamb_panel' + t, b, c)
            for y in (1, -1):
                k.add(box((1.590, y * 0.342, 1.36), (0.24, 0.012, 1.42), 'Carbon', 0.004), f'jamb_plate{t}{"ab"[y > 0]}', b, c)
                for i in range(4): z0 = 0.74 + i * 0.32; P = [(1.49, z0), (1.69, z0 + 0.20), (1.69, z0 + 0.36), (1.49, z0 + 0.16)]; k.add(prism(P, (0, y * 0.3485, 0), (1, 0, 0), (0, 0, 1), -0.003 * y, 'Orange'), f'jamb_stripe{t}{"ab"[y > 0]}{i}', b, c)
    k.add(box((0, 0, 3.22), (1.50, 0.62, 0.40), 'ConcreteDark', 0.014), 'lintel', b, c); k.add(box((0, 0, 3.005), (1.10, 0.20, 0.05), 'Graphite', 0.006), 'lamp_case', b, c); o = k.add(box((0, 0, 2.976), (0.96, 0.09, 0.014), 'White', 0), 'lamp', b, c)
    return k.parts[n:]
def buttress(k): # a rib for long walls, with a slanted top
    n = len(k.parts); b = 'rib'; c = 'Environment'
    k.add(hull([(x, y, z) for y in (-0.22, 0.22) for x, z in ((1.76, 0), (1.52, 0), (1.52, 2.10), (1.76, 2.75))], 'ConcreteDark', 0.012), 'rib', b, c); k.add(box((1.515, 0, 1.15), (0.02, 0.24, 1.30), 'Graphite', 0.004), 'rib_panel', b, c); k.add(box((1.60, 0, 0.10), (0.34, 0.56, 0.20), 'Concrete', 0.012), 'rib_foot', b, c)
    for i in range(3): z0 = 0.66 + i * 0.30; k.add(prism([(-0.10, z0), (0.10, z0 + 0.18), (0.10, z0 + 0.32), (-0.10, z0 + 0.14)], (1.505, 0, 0), (0, 1, 0), (0, 0, 1), -0.003, 'Orange'), f'rib_stripe{i}', b, c)
    return k.parts[n:]
def build(scene='DEAD_END_REDLINE'):
    k = Kit(scene); post(k, 1); post(k, -1); k.set = dict(Redline=list(k.parts)); k.set['Fuse'] = fuse(k); k.set['FuseBroken'] = fuse(k, True); k.set['Portal'] = portal(k); k.set['Rib'] = buttress(k); return k
