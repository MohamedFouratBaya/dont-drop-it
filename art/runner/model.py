# R-01 Pathfinder, measured from the turnaround sheet (1 pixel there is 2.4 mm). Metres, z up, looking towards -y, the character's left is +x.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kit import *
def D(v): return V(v).normalized()
def smooth(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
SH = V((0.192, 0.02, 1.475)); UP = D((0.242, 0.0, -0.970)); LU = 0.292; EL = SH + UP * LU; FO = D((0.115, -0.30, -0.945)); LF = 0.262; WR = EL + FO * LF
HIP = V((0.098, 0.0, 0.945)); KN = V((0.142, -0.022, 0.52)); AN = V((0.172, 0.022, 0.105)); TOE_OUT = math.radians(10)
def frame(o, down, back=(0, 1, 0)): z = -D(down); x = V(back).cross(z).normalized(); y = z.cross(x); return M((( x.x, y.x, z.x, o[0]), (x.y, y.y, z.y, o[1]), (x.z, y.z, z.z, o[2]), (0, 0, 0, 1)))
MIR = M.Scale(-1, 4, (1, 0, 0)); side = lambda s: M.Identity(4) if s > 0 else MIR; tag = lambda s: '_L' if s > 0 else '_R'
F_UP, F_FO, F_HA, F_TH, F_SH = frame(SH, UP), frame(EL, FO), frame(WR, FO), frame(HIP, KN - HIP), frame(KN, AN - KN); F_FT = M.Translation((AN.x, AN.y, 0)) @ M.Rotation(TOE_OUT, 4, 'Z')
FING = dict(index=(-0.0305, -0.0925, 0.080, 0.0185), middle=(-0.0098, -0.0985, 0.088, 0.019), ring=(0.0112, -0.0955, 0.081, 0.0185), little=(0.031, -0.0845, 0.064, 0.0165)); SEG = (0.44, 0.31, 0.25)
TH0 = V((-0.010, -0.030, -0.028)); THD = [D((-0.42, -0.62, -0.66)), D((-0.40, -0.42, -0.82)), D((-0.36, -0.30, -0.88))]; THL = (0.040, 0.034, 0.030)
def thumb(): p = [TH0]; [p.append(p[-1] + d * l) for d, l in zip(THD, THL)]; return p

def bones():
    B = dict(root=(None, (0, 0, 0), (0, 0.15, 0)), pelvis=('root', (0, 0.01, 0.95), (0, 0.01, 1.05)), spine1=('pelvis', (0, 0.01, 1.05), (0, 0.01, 1.15)), spine2=('spine1', (0, 0.01, 1.15), (0, 0.005, 1.24)), spine3=('spine2', (0, 0.005, 1.24), (0, 0.005, 1.33)), chest=('spine3', (0, 0.005, 1.33), (0, 0.01, 1.53)), neck=('chest', (0, 0.012, 1.55), (0, 0.005, 1.65)), head=('neck', (0, 0.005, 1.65), (0, 0.005, 1.85)), pack=('chest', (0, 0.13, 1.33), (0, 0.2, 1.33)), packvent=('pack', (0, 0.19, 1.50), (0, 0.21, 1.53)))
    for s in (1, -1):
        t, m = tag(s), side(s); W = lambda f, *p: tuple(m @ (f @ V(p))); up = lambda p: tuple(m @ p)
        B.update({'clavicle' + t: ('chest', up(V((0.03, 0.015, 1.50))), up(SH)), 'upperarm' + t: ('clavicle' + t, up(SH), up(EL)), 'shoulder' + t: ('clavicle' + t, up(SH), up(SH + V((0.06, 0, 0.02)))), 'forearm' + t: ('upperarm' + t, up(EL), up(WR)), 'hand' + t: ('forearm' + t, up(WR), W(F_HA, 0, 0, -0.095))})
        p = thumb()
        for i in range(3): B[f'thumb{i + 1}{t}'] = ('hand' + t if i == 0 else f'thumb{i}{t}', W(F_HA, *p[i]), W(F_HA, *p[i + 1]))
        for n, (y, z, l, w) in FING.items():
            for i in range(3): z1 = z - l * SEG[i]; B[f'{n}{i + 1}{t}'] = ('hand' + t if i == 0 else f'{n}{i}{t}', W(F_HA, 0, y, z), W(F_HA, 0, y, z1)); z = z1
        B['weapon' + t] = ('hand' + t, W(F_HA, -0.03, 0, -0.06), W(F_HA, -0.03, -0.06, -0.06)); B.update({'thigh' + t: ('pelvis', up(HIP), up(KN)), 'shin' + t: ('thigh' + t, up(KN), up(AN)), 'foot' + t: ('shin' + t, up(AN), W(F_FT, 0, -0.10, 0.03)), 'toe' + t: ('foot' + t, W(F_FT, 0, -0.10, 0.03), W(F_FT, 0, -0.19, 0.03))})
    W = lambda f, *p: tuple(MIR @ (f @ V(p))); B.update(emitter_R=('hand_R', W(F_HA, -0.018, 0, -0.052), W(F_HA, -0.06, 0, -0.052)), panel_a=('forearm_R', W(F_FO, 0.03, -0.05, -0.06), W(F_FO, 0.03, -0.05, -0.12)), panel_b=('forearm_R', W(F_FO, 0.03, 0.05, -0.06), W(F_FO, 0.03, 0.05, -0.12)), module_R=('forearm_R', W(F_FO, 0, 0, -0.20), W(F_FO, 0, 0, -0.25)), terminal_L=('forearm_L', tuple(F_FO @ V((0.05, 0, -0.205))), tuple(F_FO @ V((0.09, 0, -0.205)))))
    return B

def ring(f, z, rx, ry, cx=0, cy=0, n=9, k=None, j=0.0, turn=0.0): # a row of points around a limb; j: how uneven the cloth is
    P = []
    for i in range(n): a = (i + turn) / n * math.tau; q = 1 + (k.rnd.uniform(-j, j) if j else 0); P.append(f @ V((cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q, z + (k.rnd.uniform(-j, j) * 0.09 if j else 0))))
    return P
def oct_(z, x, y, ch, cx=0, cy=0): return [V((cx + a * x, cy + b * y, z)) for a, b in ((1, 1 - ch), (1 - ch, 1), (-1 + ch, 1), (-1, 1 - ch), (-1, -1 + ch), (-1 + ch, -1), (1 - ch, -1), (1, -1 + ch))]

def helmet(k):
    P = lambda b=0: sym((0.050, -0.172, 1.722), (0.052, -0.034, 1.818), (0.054, 0.072, 1.850), (0.090, 0.022, 1.768), (0.090, -0.040, 1.742), (0.084, 0.092, 1.742), (0.066, 0.110, 1.727), (0.066, 0.040, 1.668), (0.086, 0.020, 1.695), (0.086, -0.045, 1.692), (0.030, -0.137, 1.602), (0.042, -0.163, 1.683), (0.070, -0.022, 1.640), (0.064, -0.120, 1.722))
    lo, hi = V((0, -0.170, 1.683)), V((0, -0.172, 1.7215)); n = V((0, -0.20, 1)); n2 = V((0, -0.22, 1))
    crown = hull(P(), 'Ceramic', 0.0022).clip(hi, -n2); crown.stripe('Orange', (0, 0, 1.8), (1, 0, 0), 0.034, lambda c, m: m.z > 0.25 or m.y > 0.2 and c.z > 1.735); k.add(crown, 'helmet_crown', 'head')
    jaw = hull(P(), 'Ceramic', 0.0022).clip(lo, n); jaw.line((0, 0, 1.62), (0, 0.25, 1)); k.add(jaw, 'helmet_jaw', 'head')
    mid = hull(P(), 'Ceramic', 0.0018).clip(lo, -n).clip(hi, n2); rear = mid; rear.clip((0, -0.043, 1.7), (0, -1, 0)); k.add(rear, 'helmet_side', 'head')
    dark = hull([V((p[0] * 0.93, p[1] + 0.006 if p[1] < -0.1 else p[1] * 0.9 - 0.003, p[2])) for p in P()], 'Carbon', 0.001).clip(lo + V((0, 0, -0.004)), -n).clip(hi + V((0, 0, 0.004)), n2); k.add(dark, 'visor_housing', 'head')
    # the light: a narrow band that bends round the corners of the face, a little deeper in the middle
    fr = lambda x, y, z, d: V((x, y, z)); up, dn = [], []
    for x, y, z in ((-0.0815, -0.066, 1.7235), (-0.044, -0.1665, 1.7065), (-0.034, -0.1668, 1.7015), (0.034, -0.1668, 1.7015), (0.044, -0.1665, 1.7065), (0.0815, -0.066, 1.7235)): up.append((x, y, z + 0.0052)); dn.append((x, y, z - 0.0052))
    o = k.add(sheet(dn, up, 0.006, 'Cyan', 0, away=(0, 0.02, 0)), 'visor', 'head'); o['cell'] = 0
    for s in (1, -1):
        with k.at(side(s)): # radio on each side, vents at the back, a service mark
            k.add(cutbox((0.0905, 0.035, 1.722), (0.012, 0.046, 0.040), 0.010, 'Graphite', 0.0018, axis=0), 'radio' + tag(s), 'head'); k.add(box((0.097, 0.035, 1.722), (0.004, 0.022, 0.010), 'Orange', 0.001), 'radio_tab' + tag(s), 'head')
            k.add(box((0.0895, -0.012, 1.722), (0.006, 0.026, 0.004), 'Mark', 0.0008), 'side_slot' + tag(s), 'head')
            for i in range(3): k.add(box((0.030, 0.099 - i * 0.015, 1.7175 - i * 0.01265), (0.040, 0.0085, 0.0045), 'Carbon', 0.001, rot=(math.radians(40), 0, 0)), f'vent{i}' + tag(s), 'head')
    # the guard around the neck, in three rings
    for i, (z, r, y, b) in enumerate(((1.545, 0.062, 0.010, 'neck'), (1.587, 0.057, 0.006, 'neck'), (1.627, 0.053, 0.002, 'neck'), (1.664, 0.051, 0.0, 'head'))): k.add(loft([oct_(z - 0.021, r, r * 1.08, 0.42, 0, y), oct_(z + 0.006, r * 1.05, r * 1.12, 0.42, 0, y), oct_(z + 0.018, r * 0.95, r * 1.02, 0.42, 0, y)], 'Graphite' if i % 2 else 'Carbon', 0.0015), f'neck{i}', b)
    lo = [(0.023, -0.104, 1.500), (0.074, -0.084, 1.518), (0.094, 0.004, 1.545), (0.066, 0.080, 1.568)]; hi = [(0.025, -0.120, 1.578), (0.090, -0.084, 1.606), (0.107, 0.012, 1.624), (0.074, 0.094, 1.642)]; mirror = lambda L: [(-x, y, z) for x, y, z in L]
    k.add(sheet(lo + mirror(lo)[::-1], hi + mirror(hi)[::-1], 0.010, 'Orange', 0.0022, away=(0, 0.01, 0)), 'collar', 'chest')

def torso(k):
    def w(p): # the cloth bends with the back
        z = p.z; L = [('pelvis', 1.0), ('spine1', 1.09), ('spine2', 1.17), ('spine3', 1.26), ('chest', 1.35)]; o = {}
        if z <= L[0][1]: return dict(pelvis=1.0)
        for (a, x), (b, y) in zip(L, L[1:]):
            if z < y: t = smooth(x, y, z); return {a: 1 - t, b: t}
        c = smooth(0.10, 0.17, abs(p.x)) * 0.75 * smooth(1.36, 1.46, z); return {'chest': 1 - c, 'clavicle' + tag(p.x): c}
    R = []
    for z, x, f, b in ((1.075, 0.137, -0.098, 0.103), (1.130, 0.136, -0.104, 0.099), (1.185, 0.126, -0.104, 0.098), (1.25, 0.142, -0.116, 0.110), (1.34, 0.156, -0.118, 0.118), (1.43, 0.166, -0.110, 0.124), (1.50, 0.148, -0.080, 0.110), (1.548, 0.094, -0.056, 0.080), (1.562, 0.060, -0.046, 0.062)):
        c, d = (f + b) / 2, (b - f) / 2; R.append([V((math.cos(a) * x * q, c + math.sin(a) * d * q, z)) for i in range(10) for a in [(i + 0.5) / 10 * math.tau] for q in [1.05 + (k.rnd.uniform(-0.03, 0.03))]])
    k.add(loft(R, 'Fabric', 0.0016), 'undersuit_torso', w, 'Runner')
    k.add(hull(sym((0.118, -0.092, 1.522), (0.108, -0.160, 1.394), (0.086, -0.172, 1.386), (0.148, -0.088, 1.348), (0.134, -0.080, 1.452), (0.080, -0.153, 1.190), (0.126, -0.112, 1.292), (0.112, -0.060, 1.500), (0.136, -0.058, 1.36), (0.076, -0.118, 1.196), (0.118, -0.082, 1.300)) + [(0, -0.172, 1.386)], 'Ceramic', 0.0028).stripe('Orange', (0.017, -0.15, 1.368), (1, 0, -1), 0.034, lambda c, n: n.y < -0.2), 'breastplate', 'chest')
    def on(o, x, z): h = tree.ray_cast(V((x, -0.4, z)), V((0, 1, 0))); return h[0], h[1]
    bp = k.parts[-1]; tree = BVHTree.FromPolygons([v.co for v in bp.data.vertices], [list(p.vertices) for p in bp.data.polygons])
    def mark(name, quad, mat='Mark'): # painted marks lie on the plate
        s = Solid(mat); vs = []; 
        for x, z in quad: p, n = on(bp, x, z); vs.append(s.b.verts.new(p + n * 0.0010))
        f = s.b.faces.new(vs); f.normal_update()
        if f.normal.y > 0: f.normal_flip()
        k.add(s, name, 'chest', bevel=0)
    x0, z0, r, t = -0.074, 1.462, 0.0205, 0.0032; q = lambda a, b, c, d: [(x0 + a, z0 + b), (x0 + c, z0 + b), (x0 + c, z0 + d), (x0 + a, z0 + d)]
    for i, b in enumerate((q(-r, -r, r, -r + t), q(-r, r - t, r, r), q(-r, -r, -r + t, r), q(r - t, -r, r, r))): mark(f'mark_box{i}', b)
    e = r - 0.006; g = 0.0024
    for i, s in enumerate((1, -1)): mark(f'mark_x{i}', [(x0 - e, z0 - s * (e) - g), (x0 - e + 0.0001, z0 - s * e + g), (x0 + e, z0 + s * e + g), (x0 + e, z0 + s * e - g)])
    for i in range(3): mark(f'mark_bar{i}', [(0.047 + i * 0.0125, 1.232), (0.0535 + i * 0.0125, 1.232), (0.0535 + i * 0.0125, 1.281), (0.047 + i * 0.0125, 1.281)])
    for i in range(2): mark(f'chest_vent{i}', [(-0.034 + i * 0.013, 1.208), (-0.027 + i * 0.013, 1.208), (-0.027 + i * 0.013, 1.236), (-0.034 + i * 0.013, 1.236)])
    for s in (1, -1):
        with k.at(side(s)):
            t = tag(s)
            for i, (z, x, b) in enumerate(((1.232, 0.134, 'spine3'), (1.192, 0.130, 'spine2'), (1.152, 0.133, 'spine1'))): # guards for the belly, one above the other
                k.add(hull([(x - 0.030, -0.121, z + 0.017), (x - 0.034, -0.119, z - 0.015), (x + 0.014, -0.062, z + 0.018), (x + 0.012, -0.060, z - 0.017), (x + 0.012, 0.035, z + 0.014), (x + 0.010, 0.035, z - 0.013), (x - 0.045, -0.095, z + 0.017), (x - 0.03, 0.02, z), (x - 0.045, -0.095, z - 0.015)], 'Graphite', 0.002), f'belly{i}' + t, b)
            # harness: over the shoulder to the pack
            P = [(0.126, -0.090, 1.318), (0.137, -0.106, 1.375), (0.134, -0.104, 1.44), (0.129, -0.086, 1.50), (0.122, -0.048, 1.538), (0.114, 0.004, 1.556), (0.108, 0.060, 1.545), (0.106, 0.106, 1.505), (0.106, 0.130, 1.44)]
            k.add(strap(P, 0.036, 0.013, [(1, 0.35, 0.15)] * 2 + [(1, 0.2, 0.1)] * 7, 'Carbon', 0.0018), 'harness' + t, 'chest')
            for i, (p, r) in enumerate((((0.137, -0.113, 1.435), 6), ((0.127, -0.071, 1.527), 52), ((0.107, 0.092, 1.538), 142))): R = (math.radians(r), 0, math.radians(8)); k.add(cutbox(p, (0.045, 0.018, 0.043), 0.006, 'Graphite', 0.0022, rot=R, axis=1), f'buckle{i}' + t, 'chest'); q = V(p) + (M.Rotation(R[2], 3, 'Z') @ M.Rotation(R[0], 3, 'X')) @ V((0, -0.0095, 0)); k.add(box(q, (0.025, 0.006, 0.022), 'Carbon', 0.0012, rot=R), f'buckle_in{i}' + t, 'chest')
            k.add(strap([(0.126, -0.088, 1.322), (0.150, -0.030, 1.29), (0.146, 0.05, 1.275), (0.108, 0.115, 1.27)], 0.026, 0.009, (0, 0.1, 1), 'Carbon'), 'harness_low' + t, 'chest')

def pack(k):
    c = 'Runner_Armor'; Y = 0.172
    k.add(cutbox((0, Y, 1.352), (0.212, 0.090, 0.318), 0.026, 'Graphite', 0.004, axis=1), 'pack_case', 'pack')
    k.add(cutbox((0, Y + 0.044, 1.352), (0.160, 0.016, 0.268), 0.012, 'Graphite', 0.003, axis=1), 'pack_lid', 'pack')
    for i in range(3): z = 1.424 - i * 0.031; k.add(box((0, Y + 0.0515, z), (0.076, 0.005, 0.020), 'Carbon', 0.001), f'cell_frame{i}', 'pack'); o = k.add(box((0, Y + 0.0545, z), (0.066, 0.003, 0.0125), 'Cyan', 0), f'cell{i}', 'pack'); o['cell'] = 8 + i
    for i in range(4): x = 0.018 + i * 0.0125; y = Y + 0.0523; k.add(prism([(x, 0), (x + 0.006, 0), (x + 0.0185, 0.024), (x + 0.0125, 0.024)], (0, y + 0.0009, 1.232), (1, 0, 0), (0, 0, 1), -0.0009, 'Ceramic'), f'pack_hazard{i}', 'pack')
    k.add(strap([(-0.052, Y - 0.02, 1.505), (-0.046, Y - 0.02, 1.536), (0.046, Y - 0.02, 1.536), (0.052, Y - 0.02, 1.505)], 0.018, 0.011, (0, 1, 0), 'Carbon'), 'pack_handle', 'pack')
    k.add(cutbox((0, Y - 0.004, 1.516), (0.128, 0.060, 0.022), 0.010, 'Carbon', 0.002, axis=2), 'pack_top', 'packvent')
    for i in range(5): k.add(box((-0.044 + i * 0.022, Y + 0.004, 1.5285), (0.011, 0.040, 0.004), 'Graphite', 0.0008), f'pack_fin{i}', 'packvent')
    for s in (1, -1):
        with k.at(side(s)):
            t = tag(s); k.add(cutbox((0.108, Y - 0.004, 1.345), (0.016, 0.034, 0.262), 0.006, 'Carbon', 0.002), 'pack_rail' + t, 'pack')
            for i in range(3): o = k.add(box((0.1078, Y + 0.0275, 1.424 - i * 0.031), (0.003, 0.018, 0.0125), 'Cyan', 0), f'cell_side{i}' + t, 'pack'); o['cell'] = 8 + i
            for i, z in enumerate((1.44, 1.355, 1.255)): k.add(box((0.110, Y - 0.050, z), (0.030, 0.030, 0.030), 'Graphite', 0.0025), f'pack_bracket{i}' + t, 'pack')
            for i in range(4): k.add(box((0.107, Y + 0.020, 1.300 - i * 0.012), (0.004, 0.030, 0.005), 'Carbon', 0.0008), f'pack_slot{i}' + t, 'pack')
            k.add(box((0.117, Y - 0.004, 1.462), (0.008, 0.020, 0.028), 'Orange', 0.0015), 'pack_tab' + t, 'pack')

def waist(k):
    def w(p): return dict(pelvis=1.0) if p.z < 1.02 else {'pelvis': 1 - 0.5 * smooth(1.02, 1.12, p.z), 'spine1': 0.5 * smooth(1.02, 1.12, p.z)}
    def hips(p): # the cloth of the seat follows both legs
        o = w(p); s = tag(p.x); a = smooth(0.985, 0.87, p.z) * 0.62 * smooth(0.0, 0.09, abs(p.x)); o = {q: v * (1 - a) for q, v in o.items()}; o['thigh' + s] = a; return o
    R = []
    for z, x, f, b in ((0.868, 0.022, -0.034, 0.044), (0.905, 0.088, -0.088, 0.102), (0.950, 0.160, -0.112, 0.134), (1.015, 0.160, -0.108, 0.126), (1.09, 0.138, -0.100, 0.104)):
        c, d = (f + b) / 2, (b - f) / 2; R.append([V((math.cos(a) * x * q, c + math.sin(a) * d * q, z)) for i in range(10) for a in [(i + 0.5) / 10 * math.tau] for q in [1.03 + k.rnd.uniform(-0.03, 0.03)]])
    k.add(loft(R, 'Fabric', 0.0016), 'undersuit_hips', hips, 'Runner')
    B = lambda z, g: [V((x * g, (y - 0.003) * g + 0.003, z)) for x, y in ((0.150, -0.050), (0.150, 0.056), (0.110, 0.106), (-0.110, 0.106), (-0.150, 0.056), (-0.150, -0.050), (-0.112, -0.104), (0.112, -0.104))]
    k.add(loft([B(1.080, 1.0), B(1.084, 1.035), B(1.128, 1.035), B(1.132, 1.0)], 'Carbon', 0.0015), 'belt', 'pelvis')
    k.add(cutbox((0, -0.112, 1.106), (0.074, 0.022, 0.058), 0.008, 'Graphite', 0.003, axis=1), 'belt_buckle', 'pelvis'); k.add(box((0, -0.1235, 1.106), (0.044, 0.006, 0.032), 'Carbon', 0.0015), 'belt_buckle_in', 'pelvis'); k.add(box((0, -0.127, 1.118), (0.022, 0.004, 0.006), 'Steel', 0.001), 'belt_catch', 'pelvis')
    for x, y, r, i in ((0.073, -0.112, 0, 0), (-0.073, -0.112, 0, 1), (0.080, 0.112, 0, 2), (-0.080, 0.112, 0, 3), (0.158, 0.0, 90, 4), (-0.158, 0.0, 90, 5)): k.add(cutbox((x, y, 1.106), (0.030, 0.018, 0.066), 0.005, 'Graphite', 0.0022, rot=(0, 0, math.radians(r)), axis=1), f'belt_loop{i}', 'pelvis')
    k.add(box((0.138, 0.083, 1.098), (0.040, 0.046, 0.066), 'Graphite', 0.003, rot=(0, 0, math.radians(-50))), 'pouch_service', 'pelvis'); k.add(box((0.150, 0.096, 1.125), (0.046, 0.022, 0.016), 'Carbon', 0.002, rot=(0, 0, math.radians(-50))), 'pouch_service_lid', 'pelvis')
    for i in range(3): k.add(cutbox((-0.128 - i * 0.0075, 0.092 - i * 0.0155, 1.104), (0.013, 0.015, 0.048), 0.003, 'Steel', 0.0015, rot=(0, 0, math.radians(25))), f'cartridge{i}', 'pelvis')
    for s in (1, -1):
        with k.at(side(s)): t = tag(s); k.add(strap([(0.074, -0.114, 1.075), (0.088, -0.120, 1.030), (0.135, -0.106, 0.985), (0.172, -0.058, 0.950), (0.182, 0.0, 0.945)], 0.034, 0.010, (0.5, 0.4, 0.8), 'Graphite', 0.0018), 'hip_strap' + t, 'pelvis'); k.add(strap([(0.080, 0.118, 1.075), (0.095, 0.130, 1.030), (0.140, 0.122, 0.985), (0.172, 0.068, 0.950), (0.182, 0.005, 0.945)], 0.034, 0.010, (0.5, -0.4, 0.8), 'Graphite', 0.0018), 'hip_strap_back' + t, 'pelvis')

def leg(k, s):
    t = tag(s); I = M.Identity(4); mid = D(KN - HIP) + D(AN - KN)
    with k.at(side(s)):
        def w(p): # knees bend over a hand's width of cloth
            p = V((abs(p.x), p.y, p.z)); a = smooth(-0.05, 0.05, (p - KN).dot(mid.normalized())); h = smooth(-0.055, 0.075, (p - HIP).dot(D(KN - HIP))); return {'pelvis': (1 - a) * (1 - h), 'thigh' + t: (1 - a) * h, 'shin' + t: a}
        T = [(0.045, 0.074, 0.094, 0.002, 0.008), (-0.035, 0.099, 0.114, -0.004, 0.006), (-0.150, 0.092, 0.103, 0, 0.002), (-0.262, 0.079, 0.088, 0, 0), (-0.318, 0.094, 0.100, 0.004, -0.004), (-0.362, 0.068, 0.076, 0, 0), (-0.412, 0.088, 0.090, 0, -0.006)]
        S = [(-0.030, 0.066, 0.072, 0, 0.004), (-0.082, 0.083, 0.088, 0, 0.012), (-0.140, 0.064, 0.074, 0, 0.018), (-0.205, 0.068, 0.072, 0, 0.012), (-0.290, 0.048, 0.053, 0, 0.004), (-0.392, 0.046, 0.049, 0, 0)]
        k.add(loft([ring(F_TH, z, x, y, cx, cy, 8, k, 0.075, i % 2 * 0.5 + 0.1) for i, (z, x, y, cx, cy) in enumerate(T)] + [ring(F_SH, z, x, y, cx, cy, 8, k, 0.075, (i + 1) % 2 * 0.5 + 0.1) for i, (z, x, y, cx, cy) in enumerate(S)], 'Fabric', 0.0018), 'undersuit_leg' + t, w, 'Runner')
        with k.at(F_TH):
            b = 'thigh' + t; k.add(loft([oct_(z, 0.092 * g, 0.103 * g, 0.45, 0, 0.001) for z, g in ((-0.236, 0.94), (-0.232, 0.985), (-0.196, 1.01), (-0.192, 0.97))], 'Carbon', 0.0018), 'thigh_strap' + t, b); k.add(loft([oct_(z, 0.092 * g, 0.105 * g, 0.45, 0, 0.002) for z, g in ((-0.150, 0.98), (-0.147, 1.015), (-0.127, 1.03), (-0.124, 1.0))], 'Carbon', 0.0015), 'thigh_strap2' + t, b)
            k.add(cutbox((0.112, -0.004, -0.222), (0.046, 0.094, 0.180), 0.010, 'Carbon', 0.003), 'thigh_pouch' + t, b); k.add(cutbox((0.114, -0.004, -0.150), (0.054, 0.102, 0.050), 0.011, 'Graphite', 0.003), 'thigh_pouch_lid' + t, b); k.add(box((0.1425, -0.004, -0.168), (0.007, 0.026, 0.062), 'Orange', 0.0016), 'thigh_tab' + t, b); k.add(box((0.143, -0.004, -0.136), (0.010, 0.034, 0.016), 'Graphite', 0.0018), 'thigh_tab_clip' + t, b); k.add(box((0.104, -0.004, -0.112), (0.030, 0.056, 0.030), 'Graphite', 0.0025), 'thigh_mount' + t, b)
            k.add(box((0.1355, 0.028, -0.250), (0.004, 0.020, 0.070), 'Graphite', 0.001), 'pouch_rib' + t, b); k.add(box((0.060, -0.079, -0.216), (0.030, 0.016, 0.040), 'Graphite', 0.002, rot=(0, 0, math.radians(38))), 'strap_buckle' + t, b)
        with k.at(F_SH):
            b = 'shin' + t; A = M.Rotation(math.radians(26), 4, 'Z') # the plate looks forwards and outwards
            with k.at(A):
                k.add(hull(sym((0.026, -0.094, -0.030), (0.052, -0.076, -0.082), (0.030, -0.066, -0.262), (0.022, -0.074, -0.026), (0.047, -0.056, -0.082), (0.026, -0.050, -0.260)) + [(0, -0.107, -0.085), (0, -0.099, -0.034), (0, -0.075, -0.262)], 'Ceramic', 0.0030), 'shin_plate' + t, b)
                pl = k.parts[-1]; tree = BVHTree.FromPolygons([v.co for v in pl.data.vertices], [list(p.vertices) for p in pl.data.polygons]); W = k.stack[-1]
                for i in range(3):
                    z = -0.088 - i * 0.0135; sol = Solid('Mark'); vs = []
                    for x, q in ((0.008, z - 0.010), (0.008, z - 0.0035), (0.036, z + 0.0165), (0.036, z + 0.010)): o, d = W @ V((x, -0.3, q)), W.to_3x3() @ V((0, 1, 0)); h = tree.ray_cast(o, d); vs.append(sol.b.verts.new(W.inverted() @ (h[0] - d * 0.0011)))
                    f = sol.b.faces.new(vs if s > 0 else vs); f.normal_update(); f.normal.y > 0 and f.normal_flip(); k.add(sol, f'shin_mark{i}' + t, b, bevel=0)
                k.add(hull(sym((0.030, -0.090, 0.034), (0.044, -0.080, 0.004), (0.026, -0.092, -0.028), (0.024, -0.070, 0.040), (0.040, -0.062, 0.0), (0.024, -0.070, -0.030)) + [(0, -0.101, 0.004)], 'Graphite', 0.0025), 'knee_guard' + t, b); k.add(hull(sym((0.016, -0.0985, 0.022), (0.024, -0.093, 0.004), (0.014, -0.0985, -0.016), (0.014, -0.085, 0.020), (0.02, -0.085, 0.0)) + [(0, -0.1055, 0.004)], 'Carbon', 0.0018), 'knee_guard_in' + t, b)
            k.add(loft([oct_(z, 0.056 * g, 0.061 * g, 0.42, 0, 0.004) for z, g in ((-0.305, 0.95), (-0.300, 1.0), (-0.276, 1.03), (-0.272, 0.98))], 'Carbon', 0.0015), 'shin_strap' + t, b)
            for x in (0.055, -0.055): k.add(box((x, -0.012, -0.290), (0.018, 0.034, 0.044), 'Graphite', 0.0022), f'shin_clip{"ab"[x > 0]}' + t, b)
        with k.at(F_FT):
            b = 'foot' + t; q = 'toe' + t
            k.add(loft([oct_(z, 0.058 * g, 0.064 * g, 0.42, 0, 0.004) for z, g in ((0.128, 0.92), (0.133, 1.0), (0.166, 1.05), (0.172, 0.98))], 'Graphite', 0.002), 'ankle_band' + t, b); k.add(box((0, -0.066, 0.150), (0.022, 0.012, 0.050), 'Orange', 0.0018), 'ankle_tab' + t, b)
            for x in (1, -1): k.add(cutbox((x * 0.060, 0.006, 0.146), (0.016, 0.040, 0.054), 0.006, 'Graphite', 0.002, axis=0), f'ankle_guard{"ab"[x > 0]}' + t, b); k.add(box((x * 0.061, 0.046, 0.092), (0.012, 0.018, 0.066), 'Steel', 0.002, rot=(math.radians(12), 0, 0)), f'damper{"ab"[x > 0]}' + t, b)
            k.add(hull(sym((0.046, 0.066, 0.138), (0.044, -0.034, 0.136), (0.054, 0.090, 0.095), (0.058, 0.092, 0.044), (0.064, -0.020, 0.044), (0.066, -0.118, 0.044), (0.050, -0.128, 0.082), (0.028, -0.052, 0.128)), 'Graphite', 0.0028), 'boot' + t, b)
            k.add(hull(sym((0.062, -0.096, 0.044), (0.064, -0.150, 0.044), (0.050, -0.186, 0.044), (0.050, -0.100, 0.084), (0.050, -0.150, 0.070), (0.040, -0.180, 0.056)), 'Graphite', 0.002), 'boot_toe' + t, q)
            k.add(hull(sym((0.060, 0.102, 0.048), (0.052, 0.102, 0.092), (0.066, 0.030, 0.048), (0.060, 0.050, 0.080)), 'Carbon', 0.0025), 'heel_guard' + t, b)
            for x in (1, -1): # a split toe with a pale cap on each half, and blocks of tread underneath
                n = 'ab'[x > 0]; k.add(hull([(x * a, y, z) for a, y, z in ((0.007, -0.205, 0.054), (0.050, -0.196, 0.054), (0.066, -0.160, 0.054), (0.066, -0.118, 0.054), (0.007, -0.118, 0.054), (0.007, -0.197, 0.080), (0.046, -0.189, 0.080), (0.061, -0.156, 0.080), (0.061, -0.122, 0.082), (0.007, -0.122, 0.086))], 'Ceramic', 0.0024), f'toe_cap{n}' + t, q)
                k.add(hull([(x * a, y, z) for a, y, z in ((0.006, -0.214, 0.053), (0.054, -0.205, 0.053), (0.074, -0.160, 0.053), (0.074, -0.112, 0.053), (0.006, -0.112, 0.053), (0.006, -0.206, 0.012), (0.050, -0.198, 0.012), (0.068, -0.158, 0.012), (0.068, -0.112, 0.012), (0.006, -0.112, 0.012))], 'Rubber', 0.0026), f'sole_toe{n}' + t, q)
                k.add(hull([(x * a, y, z) for a, y, z in ((0.010, -0.205, 0.013), (0.047, -0.194, 0.013), (0.052, -0.165, 0.013), (0.010, -0.165, 0.013), (0.013, -0.201, 0), (0.044, -0.191, 0), (0.048, -0.168, 0), (0.013, -0.168, 0))], 'Rubber', 0.0012), f'tread_a{n}' + t, q); k.add(box((x * 0.037, -0.138, 0.0065), (0.056, 0.042, 0.013), 'Rubber', 0.0018), f'tread_b{n}' + t, q)
                for i, (y, wd, x0) in enumerate(((-0.020, 0.050, 0.030), (0.014, 0.044, 0.027), (0.050, 0.048, 0.029), (0.084, 0.044, 0.028))): k.add(box((x * x0, y, 0.0065), (wd, 0.030, 0.013), 'Rubber', 0.0016), f'tread{i}{n}' + t, b)
            k.add(hull(sym((0.072, -0.108, 0.052), (0.063, -0.030, 0.050), (0.068, 0.030, 0.050), (0.060, 0.110, 0.052), (0.066, -0.108, 0.012), (0.054, -0.030, 0.014), (0.060, 0.030, 0.012), (0.053, 0.103, 0.012)), 'Rubber', 0.0026), 'sole' + t, b)
            k.add(box((0, -0.075, 0.0065), (0.128, 0.052, 0.013), 'Rubber', 0.0018), 'tread_bar' + t, b)
            for i in range(5): x = -0.050 + i * 0.022; k.add(prism([(x, -0.094), (x + 0.008, -0.094), (x + 0.020, -0.058), (x + 0.012, -0.058)][::-1], (0, 0, -0.0002), (1, 0, 0), (0, 1, 0), 0.003, 'Steel'), f'tread_slash{i}' + t, b)
            k.add(box((0.0, 0.1045, 0.070), (0.020, 0.008, 0.022), 'Orange', 0.0015), 'heel_tab' + t, b)

def finger(k, t, n, y, z, l, w, armour, relic=False):
    for i in range(3):
        L = l * SEG[i]; b = f'{n}{i + 1}{t}'; g = w * (1 - i * 0.07); c = z - L / 2; h = g * 1.04; e = 0.0028
        k.add(cutbox((0, y, z - 0.001), (h * 0.72, g * 0.74, 0.011), g * 0.16, 'Carbon', 0.0008), f'{n}_joint{i}{t}', b, 'Runner_Hands', angle=20)
        P = [(x * h / 2 * q, y + v * g / 2 * q, zz) for zz, q in ((z - e, 0.90), (z - e - 0.004, 1.0), (c, 1.0), (z - L + e * 0.4, 0.88 if i < 2 else 0.70)) for x, v in ((1, 0.62), (0.62, 1), (-0.62, 1), (-1, 0.62), (-1, -0.62), (-0.62, -1), (0.62, -1), (1, -0.62))]
        k.add(hull(P, 'Graphite' if not armour else 'Carbon', 0.0009), f'{n}{i}{t}', b, 'Runner_Hands', angle=14)
        if armour: # a pale plate over the back of every joint
            x0 = h / 2; a = 0.0045 if relic else 0.003; s = 0.60 if relic else 0.50; k.add(hull([(x0 - 0.005, y - g * s, z - e - 0.002), (x0 - 0.005, y + g * s, z - e - 0.002), (x0 - 0.005, y - g * s * 0.92, z - L + 0.004), (x0 - 0.005, y + g * s * 0.92, z - L + 0.004), (x0 + a, y - g * 0.30, z - e - 0.004), (x0 + a, y + g * 0.30, z - e - 0.004), (x0 + a * (0.9 if i < 2 else 0.2), y - g * 0.26, z - L + 0.006), (x0 + a * (0.9 if i < 2 else 0.2), y + g * 0.26, z - L + 0.006)], 'Ceramic', 0.0010), f'{n}_plate{i}{t}', b, 'Runner_Hands')
        z -= L
def thumbs(k, t, armour, relic=False, big=1.0):
    p = thumb()
    for i in range(3):
        d = THD[i]; f = M.Translation(p[i]) @ frame((0, 0, 0), d, (0.75, -0.6, 0.2)).to_3x3().to_4x4(); L = THL[i]; g = (0.029, 0.0215, 0.0195)[i] * big; b = f'thumb{i + 1}{t}'
        with k.at(f):
            k.add(hull([(x * g / 2 * q, v * g / 2 * q, zz) for zz, q in ((0.004 if i else 0.012, 0.86), (-0.004, 1.0), (-L * 0.6, 1.0), (-L + 0.002, 0.82 if i < 2 else 0.66)) for x, v in ((1, 0.6), (0.6, 1), (-0.6, 1), (-1, 0.6), (-1, -0.6), (-0.6, -1), (0.6, -1), (1, -0.6))], 'Graphite' if not armour else 'Carbon', 0.0011), f'thumb{i}{t}', b, 'Runner_Hands', angle=14)
            if i: k.add(box((0, 0, 0.001), (g * 0.74, g * 0.74, 0.010), 'Carbon', 0.0008), f'thumb_joint{i}{t}', b, 'Runner_Hands')
            if armour: a = g / 2; k.add(hull([(sx * g * 0.42, a - 0.004, zz) for sx in (1, -1) for zz in (-0.003, -L + 0.005)] + [(sx * g * 0.28, a + (0.0045 if relic else 0.003), zz) for sx in (1, -1) for zz in (-0.006, -L + 0.008)], 'Ceramic', 0.001), f'thumb_plate{i}{t}', b, 'Runner_Hands')
OUT = ((-0.030, 0.002), (0.030, 0.002), (0.041, -0.030), (0.0435, -0.058), (0.039, -0.084), (0.012, -0.0965), (-0.011, -0.0995), (-0.040, -0.0935), (-0.041, -0.050))
def hand(k, s, armour):
    t = tag(s); b = 'hand' + t; c = 'Runner_Hands'; lay = lambda x, q, cy=0, cz=-0.05: [(x, cy + (y - cy) * q, cz + (z - cz) * q) for y, z in OUT]
    with k.at(side(s) @ F_HA):
        k.add(hull(lay(-0.0150, 0.80) + lay(-0.0085, 1.0) + lay(0.0075, 1.0) + lay(0.0145, 0.80), 'Graphite', 0.0013), 'palm' + t, b, c)
        k.add(hull([(-0.0215, -0.022, -0.020), (-0.0205, -0.034, -0.046), (-0.016, -0.012, -0.014), (-0.018, -0.014, -0.034), (-0.004, -0.044, -0.040), (0.004, -0.034, -0.014), (-0.004, -0.024, -0.008), (-0.012, -0.040, -0.052)], 'Graphite', 0.0012), 'thumb_heel' + t, 'thumb1' + t if False else b, c); k.add(hull([(-0.0195, 0.012, -0.012), (-0.0195, 0.020, -0.050), (-0.014, 0.038, -0.030), (-0.013, 0.040, -0.060), (-0.012, 0.006, -0.010), (-0.013, 0.010, -0.055), (-0.004, 0.034, -0.012), (-0.004, 0.040, -0.062)], 'Graphite', 0.0012), 'little_heel' + t, b, c)
        k.add(loft([oct_(z, x, y, 0.42) for z, x, y in ((0.026, 0.027, 0.034), (0.020, 0.029, 0.036), (0.004, 0.0285, 0.0355), (-0.002, 0.025, 0.033))], 'Carbon', 0.0012), 'wrist' + t, b, c)
        for n, (y, z, l, w) in FING.items(): finger(k, t, n, y, z, l, w, armour); k.add(hull([(x, y + v * w * q, z + zz) for x, q, zz in ((0.0165, 0.30, 0.004), (0.0165, 0.24, 0.018), (0.010, 0.48, -0.003), (0.010, 0.42, 0.026)) for v in (1, -1)], 'Ceramic' if armour else 'Graphite', 0.0009), f'knuckle_{n}{t}', b, c)
        thumbs(k, t, armour)
        if armour:
            k.add(hull([(x, y * q, z) for x, q in ((0.0125, 1.0), (0.0185, 0.80)) for y, z in ((-0.031, -0.014), (0.031, -0.014), (0.037, -0.040), (0.033, -0.064), (-0.034, -0.068), (-0.036, -0.040))], 'Ceramic', 0.0014).stripe('Orange', (0.018, 0.026, -0.04), (0, 1, 0.35), 0.009, lambda c_, n: n.length > 0), 'hand_plate' + t, b, c)
            k.add(cutbox((-0.0165, 0.001, -0.056), (0.008, 0.046, 0.034), 0.005, 'Carbon', 0.0012, axis=0), 'emitter_frame' + t, b, c); o = k.add(hull([(x, y, z) for x, q in ((-0.0195, 1.0), (-0.0222, 0.62)) for y in (0.001 - 0.0175 * q, 0.001 + 0.0175 * q) for z in (-0.056 - 0.011 * q, -0.056 + 0.011 * q)], 'Cyan', 0), 'emitter' + t, 'emitter_R', c); o['cell'] = 12

def arm(k, s, fp=False):
    t = tag(s); right = s < 0; mid = (UP + FO).normalized()
    def w(p):
        p = V((p.x * s, p.y, p.z)); e = smooth(-0.045, 0.045, (p - EL).dot(mid)); h = smooth(-0.075, 0.025, (p - SH).dot(D((0.85, 0, -0.5)))); return {'clavicle' + t: (1 - h) * (1 - e), 'upperarm' + t: h * (1 - e), 'forearm' + t: e}
    U = [(0.074, 0.030, 0.042, -0.052, 0), (0.048, 0.062, 0.066, -0.020, 0), (-0.018, 0.076, 0.082, -0.002, 0.002), (-0.105, 0.066, 0.070, 0, 0), (-0.140, 0.052, 0.057, 0, 0), (-0.190, 0.069, 0.070, 0.002, 0.004), (-0.235, 0.050, 0.055, 0, 0), (-0.278, 0.061, 0.064, 0, 0.008)]; L = [(-0.030, 0.049, 0.054, 0, 0.004), (-0.080, 0.050 if right else 0.060, 0.052 if right else 0.062, 0, 0)] + ([] if right else [(-0.130, 0.044, 0.048, 0, 0), (-0.172, 0.039, 0.042, 0, 0)])
    with k.at(side(s)):
        k.add(loft([ring(F_UP, z, x, y, cx, cy, 8, k, 0.065, i % 2 * 0.5 + 0.15) for i, (z, x, y, cx, cy) in enumerate(U)] + [ring(F_FO, z, x, y, cx, cy, 8, k, 0.065, i % 2 * 0.5 + 0.15) for i, (z, x, y, cx, cy) in enumerate(L)], 'Fabric', 0.0016), 'undersuit_arm' + t, w, 'Runner')
        if not fp:
            with k.at(F_UP): # two flat plates over the shoulder
                b = 'shoulder' + t; k.add(hull([(0.020, -0.050, 0.070), (0.020, 0.050, 0.070), (0.066, -0.052, 0.034), (0.066, 0.052, 0.034), (0.086, -0.040, -0.020), (0.086, 0.040, -0.020), (0.082, -0.030, -0.052), (0.082, 0.030, -0.052), (0.070, -0.038, -0.050), (0.070, 0.038, -0.050), (0.012, -0.044, 0.058), (0.012, 0.044, 0.058), (0.056, -0.056, 0.0), (0.056, 0.056, 0.0)], 'Graphite', 0.0030), 'shoulder_plate' + t, b); k.add(hull([(0.074, -0.034, -0.040), (0.074, 0.034, -0.040), (0.088, -0.028, -0.046), (0.088, 0.028, -0.046), (0.080, -0.022, -0.098), (0.080, 0.022, -0.098), (0.066, -0.024, -0.098), (0.066, 0.024, -0.098)], 'Carbon', 0.0025), 'shoulder_plate_low' + t, b); k.add(box((0.0775, 0, 0.010), (0.006, 0.030, 0.010), 'Orange' if right else 'Steel', 0.0012, rot=(0, math.radians(22), 0)), 'shoulder_mark' + t, b)
            with k.at(F_FO): k.add(hull(sym((0.026, 0.060, 0.034), (0.034, 0.066, -0.010), (0.020, 0.058, -0.050), (0.022, 0.074, 0.022), (0.026, 0.078, -0.010), (0.014, 0.068, -0.042)), 'Graphite', 0.0025), 'elbow_guard' + t, 'forearm' + t)
    (gauntlet if right else terminal)(k, s, fp); hand(k, s, right)
def tube(z0, z1, a, b, thick, mat, bevel=0.002, ch=0.42): # an open sleeve with eight flat sides
    s = Solid(mat); R = [[s.b.verts.new(p) for p in oct_(z, *q, ch)] for z, q in ((z0, a), (z1, b), (z1, (b[0] - thick, b[1] - thick)), (z0, (a[0] - thick, a[1] - thick)))]
    for i in range(4):
        for j in range(8): s.b.faces.new((R[i][j], R[i][(j + 1) % 8], R[(i + 1) % 4][(j + 1) % 8], R[(i + 1) % 4][j]))
    bmesh.ops.recalc_face_normals(s.b, faces=s.b.faces); s.w = bevel; return s
def gauntlet(k, s, fp):
    b = 'forearm_R'; c = 'Runner_Armor'
    with k.at(side(s) @ F_FO):
        k.add(loft([oct_(z, x, y, 0.42) for z, x, y in ((-0.030, 0.053, 0.057), (-0.120, 0.050, 0.053), (-0.196, 0.043, 0.045), (-0.200, 0.036, 0.040), (-0.236, 0.033, 0.038))], 'Graphite', 0.0018), 'gauntlet_frame', b, c)
        k.add(tube(-0.004, -0.050, (0.072, 0.074), (0.066, 0.068), 0.008, 'Ceramic', 0.0025), 'gauntlet_collar', b, c); k.add(tube(-0.049, -0.056, (0.060, 0.062), (0.060, 0.062), 0.006, 'Carbon', 0.001), 'gauntlet_gap', b, c)
        shell = lambda: hull([(p.x, p.y, p.z) for z, x, y in ((-0.056, 0.0655, 0.0675), (-0.066, 0.0690, 0.0715), (-0.120, 0.0660, 0.0685), (-0.186, 0.0560, 0.0575)) for p in oct_(z, x, y, 0.42)], 'Ceramic', 0.0025).clip((-0.034, 0, 0), (-1, 0, 0))
        for n, g in (('a', -1), ('b', 1)): sh = shell().clip((0, g * 0.0016, 0), (0, -g, 0)); sh.stripe('Orange', (0.010, 0, -0.128), (-0.50, 0, 0.86), 0.027, lambda c_, m, g=g: m.y * g > 0.12); k.add(sh, 'gauntlet_shell_' + n, 'panel_' + n, c)
        k.add(hull([(x, y, z) for x, yy, z0, z1 in ((0.050, 0.030, -0.066, -0.176), (0.0745, 0.026, -0.070, -0.150), (0.066, 0.024, -0.070, -0.174)) for y in (yy, -yy) for z in (z0, z1)], 'Graphite', 0.0022), 'gauntlet_panel', b, c)
        for i in range(3): z = -0.086 - i * 0.0225; k.add(box((0.0738, 0, z), (0.0050, 0.037, 0.0140), 'Carbon', 0.0008), f'charge_frame{i}', b, c); o = k.add(box((0.0760, 0, z), (0.0026, 0.031, 0.0088), 'Cyan', 0), f'charge{i}', b, c); o['cell'] = 4 + i
        for y in (0.033, -0.033): k.add(box((0.0668, y, -0.118), (0.010, 0.007, 0.112), 'Steel', 0.0015, rot=(0, math.radians(-4), 0)), f'gauntlet_rail{"ab"[y > 0]}', b, c)
        k.add(tube(-0.192, -0.224, (0.0530, 0.0545), (0.0475, 0.0500), 0.007, 'Ceramic', 0.0022), 'gauntlet_wrist', b, c); k.add(box((0.0535, 0, -0.207), (0.007, 0.024, 0.018), 'Orange', 0.0014, rot=(0, math.radians(-9), 0)), 'gauntlet_wrist_tab', b, c)
        k.add(tube(-0.228, -0.250, (0.0400, 0.0430), (0.0370, 0.0405), 0.005, 'Carbon', 0.0014), 'gauntlet_cuff', b, c)
        for i in range(6): k.add(box((-0.0455 + (i * 0.0008), 0, -0.072 - i * 0.0185), (0.022, 0.052, 0.0055), 'Steel', 0.0010), f'cooling_fin{i}', b, c)
        k.add(cutbox((-0.0435, 0, -0.205), (0.014, 0.034, 0.030), 0.006, 'Graphite', 0.0018, axis=0), 'weapon_mount', b, c); k.add(box((-0.0515, 0, -0.205), (0.005, 0.016, 0.014), 'Carbon', 0.0010), 'weapon_mount_in', b, c)
        for y in (1, -1): k.add(box((0.012, y * 0.0725, -0.026), (0.026, 0.008, 0.022), 'Graphite', 0.0018), f'gauntlet_lock{"ab"[y > 0]}', b, c); o = k.add(box((0.045, y * 0.0195, -0.128), (0.003, 0.004, 0.09), 'Cyan', 0), f'gauntlet_core{"ab"[y > 0]}', b, c); o['cell'] = 7
def terminal(k, s, fp):
    b = 'terminal_L'; c = 'Runner_Armor'; z = -0.206; f = side(s) @ F_FO
    with k.at(f):
        k.add(tube(-0.158, -0.180, (0.0435, 0.0465), (0.0425, 0.0455), 0.006, 'Carbon', 0.0016), 'cuff_L', 'forearm_L', c); k.add(loft([oct_(q, 0.0335, 0.0365, 0.42) for q in (-0.165, -0.240)], 'Fabric', 0.001), 'under_sleeve_L', 'forearm_L', c)
        for y in (1, -1): k.add(cutbox((0.010, y * 0.0445, z), (0.050, 0.017, 0.044), 0.008, 'Graphite', 0.0022, axis=1), f'terminal_link{"ab"[y > 0]}', 'forearm_L', c)
        k.add(cutbox((-0.034, 0, z), (0.014, 0.066, 0.036), 0.006, 'Carbon', 0.0018, axis=0), 'terminal_strap', 'forearm_L', c); k.add(box((-0.0425, 0, z), (0.006, 0.024, 0.026), 'Steel', 0.0012), 'terminal_clasp', 'forearm_L', c)
        k.add(hull([(x, y * g, z + q) for x, yy, zz in ((0.026, 0.041, 0.029), (0.047, 0.041, 0.034), (0.058, 0.031, 0.0285)) for y in (yy, -yy) for g in (1,) for q in (zz, -zz)], 'Orange', 0.0026).inset('Carbon', lambda c_, n: n.x > 0.95, 0.0058, 0.0035), 'terminal_case', b, c)
        for y in (1, -1): k.add(hull([(x, y * q, z + g) for x, q in ((0.004, 0.0455), (0.030, 0.0470), (0.030, 0.038), (0.004, 0.040)) for g in (0.016, -0.016)], 'Orange', 0.0018), f'terminal_arm{"ab"[y > 0]}', b, c)
        k.add(box((0.043, 0, z + 0.0345), (0.012, 0.034, 0.003), 'Carbon', 0.0008), 'terminal_slot', b, c); k.add(box((0.043, 0.0405, z - 0.006), (0.008, 0.004, 0.012), 'Steel', 0.0008), 'terminal_key', b, c)
        x, h, g = 0.0552, 0.0245, 0.0220; sc = Solid('Screen'); sc.b.faces.new([sc.b.verts.new(p) for p in ((x, -h, z - g), (x, h, z - g), (x, h, z + g), (x, -h, z + g))]); sc.b.normal_update(); [q.normal_flip() for q in sc.b.faces if q.normal.x < 0]; k.add(sc, 'terminal_screen', b, c, bevel=0)
        R = k.stack[-1]; k.screen = (tuple(R.to_3x3() @ V((0, 0, -1)) / (2 * g)), tuple(R.to_3x3() @ V((0, 1, 0)) / (2 * h)), tuple(R @ V((x, -h, z + g))))

def build(scene='DEAD_END_RUNNER'):
    k = Kit(scene); helmet(k); torso(k); pack(k); waist(k)
    for s in (1, -1): leg(k, s); arm(k, s)
    k.rig = armature(k, 'R01_Rig', bones()); return k
