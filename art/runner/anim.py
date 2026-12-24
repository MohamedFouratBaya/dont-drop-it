# The Runner's movements. A pose is a short list of numbers; legs are solved so the feet stay on the floor, then every frame is stored on the bones.
# Angles in degrees. Arms: f forwards, a away from the body, t turn of the whole arm, e elbow, w turn of the forearm, h wrist towards the palm, c shoulder up.
# Feet: x, y, z from where they stand, p heel up (or toes up when negative), w turned outwards. fl, fr: how far thumb, index, middle, ring and little finger are closed.
from model import *
FPS = 30; rad = math.radians
BASE = dict(hx=0, hy=0, hz=-0.012, hp=0, hw=0, hr=0, sp=2, sw=0, sr=0, np=0, nw=0, nr=0, **{s + k: v for s in 'lr' for k, v in dict(f=4, a=3, t=0, e=16, w=0, h=6, c=0).items()}, **{s + k: 0 for s in 'LR' for k in 'xyzpw'}, fl=(.35, .3, .38, .45, .5), fr=(.35, .3, .38, .45, .5), sl=0.1, sr_=0.1, ga=0, vent=0, bz=0)
BASE.update(rt=28, rw=18, lt=8)
HANDS = dict(Relaxed=(.35, .3, .38, .45, .5), Open=(0, 0, 0, 0, 0), Fist=(.95, 1, 1, 1, 1), Grip=(.8, .62, .9, .92, .92), Fire=(-.15, -.12, -.12, -.12, -.12), Charge=(.1, .16, .1, .12, .2), Reach=(.1, .08, .12, .2, .3), Switch=(.7, .04, .85, .95, 1), Parry=(.2, .4, .42, .44, .46), Inspect=(.3, .12, .2, .34, .5), Terminal=(.5, .1, .7, .8, .85), Pain=(.5, .6, .4, .62, .3))
def mixp(a, b, k): return {q: tuple(x + (y - x) * k for x, y in zip(a[q], b[q])) if isinstance(a[q], tuple) else a[q] + (b[q] - a[q]) * k for q in a}
def P(base=None, **k): o = dict(base or BASE); assert all(q in o for q in k), k; o.update(k); return o
RX = lambda a: M.Rotation(rad(a), 3, 'X'); RY = lambda a: M.Rotation(rad(a), 3, 'Y'); RZ = lambda a: M.Rotation(rad(a), 3, 'Z'); X3 = M.Scale(-1, 3, (1, 0, 0))
REST = {n: (V(h), V(t)) for n, (p, h, t) in bones().items()}; PAR = {n: p for n, (p, _, _) in bones().items()}
def basis(a, pole): a = a.normalized(); q = (pole - a * pole.dot(a)).normalized(); r = a.cross(q); return M((a, q, r)).transposed()
def arm_(p, s, S): # one arm, from the collarbone to the hand
    R = {}; t = tag(S); g = lambda k: p[s + k]; m = lambda q: q if S > 0 else X3 @ q @ X3; U = F_UP.to_3x3(); F = F_FO.to_3x3(); H = F_HA.to_3x3(); loc_ = lambda f, q: f @ q @ f.inverted()
    lift = max(0, g('f') - 70) * 0.18 + max(0, g('a') - 40) * 0.25 + g('c'); R['clavicle' + t] = m(RY(-lift) @ RZ(-min(16, max(0, g('f')) * 0.12))); up = RX(-g('f')) @ RY(-g('a')) @ loc_(U, RZ(-g('t'))); R['upperarm' + t] = m(up); q = up.to_quaternion(); R['shoulder' + t] = m(Q().slerp(q, 0.6).to_matrix())
    R['forearm' + t] = m(loc_(U, RX(-g('e'))) @ loc_(F, RZ(-g('w')))); R['hand' + t] = m(loc_(H, RY(g('h')))); return R
def solve(p): # a pose becomes one turn per bone, in the axes of the standing body, seen from its parent
    R = {}; loc = V((p['hx'], p['hy'], p['hz'])); hip = V((0, 0.01, 0.95)); Dp = RZ(p['hw']) @ RX(p['hp']) @ RY(p['hr']); R['pelvis'] = Dp
    for n, k in (('spine1', 0.2), ('spine2', 0.27), ('spine3', 0.28), ('chest', 0.25)): R[n] = RZ(p['sw'] * k) @ RX(p['sp'] * k) @ RY(p['sr'] * k)
    R['neck'] = RZ(p['nw'] * 0.4) @ RX(p['np'] * 0.4) @ RY(p['nr'] * 0.4); R['head'] = RZ(p['nw'] * 0.6) @ RX(p['np'] * 0.6) @ RY(p['nr'] * 0.6)
    for s, S in (('l', 1), ('r', -1)):
        t = tag(S); m = lambda q: q if S > 0 else X3 @ q @ X3
        R.update(arm_(p, s, S)); H = F_HA.to_3x3(); loc_ = lambda f, q: f @ q @ f.inverted(); f = p['f' + s]; sp = p['sl' if S > 0 else 'sr_']
        for n, c, y in zip(('index', 'middle', 'ring', 'little'), f[1:], (-1, -0.25, 0.45, 1)):
            for i, a in enumerate((72, 88, 58)): R[f'{n}{i + 1}{t}'] = m(loc_(H, (RX(y * 9 * sp) if i == 0 else M.Identity(3)) @ RY(c * a)))
        for i, a in enumerate((26, 44, 52)): R[f'thumb{i + 1}{t}'] = m(loc_(H, M.Rotation(rad(f[0] * a), 3, V((0.62, 0.62, -0.48)) if i == 0 else V((0.55, 0.45, -0.70)))))
        # the leg: hip and foot are known, the knee has to be found
        G = 'L' if S > 0 else 'R'; q = lambda k: p[G + k]; hj = hip + loc + Dp @ (m(HIP) - hip); fr = RZ(q('w') * S) @ RX(q('p')); an = m(AN); fo = V((an.x, an.y, 0)); toe = m(M.Rotation(TOE_OUT, 3, 'Z')) @ V((0, -0.12 if q('p') > 0 else 0.09, 0.0)); piv = fo + toe; w = V((q('x'), q('y'), q('z'))); A = w + fo + RZ(q('w') * S) @ (toe + RX(q('p')) @ (an - piv)) if True else None
        l1, l2 = (KN - HIP).length, (AN - KN).length; d = A - hj; L = min(max(d.length, 0.2), (l1 + l2) * 0.9995); d.normalize(); A = hj + d * L; pole = Dp @ RZ(q('w') * S) @ m(RZ(12)) @ V((0, -1, 0)); pole = (pole - d * pole.dot(d)); pole = pole.normalized() if pole.length > 0.05 else Dp @ V((0, 0, 1)); c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L); kn = hj + d * (l1 * c) + pole * (l1 * math.sqrt(max(0, 1 - c * c))); rp = V((0, -1, 0))
        rest = lambda a, b: basis(m(b) - m(a), rp); hinge = lambda a: basis(a, pole); Dt = hinge(kn - hj) @ rest(HIP, KN).inverted(); Ds = hinge(A - kn) @ rest(KN, AN).inverted(); R['thigh' + t] = Dp.inverted() @ Dt; R['shin' + t] = Dt.inverted() @ Ds; R['foot' + t] = Ds.inverted() @ fr; R['toe' + t] = RX(-min(38, max(0, q('p'))) * max(0, 1 - q('z') / 0.12))
    g = p['ga']; R['packvent'] = RX(p['vent'] * 28); off = {'panel_a': V((-0.007 * g, -0.012 * g, 0)), 'panel_b': V((-0.007 * g, 0.012 * g, 0))}; Fm = X3 @ F_FO.to_3x3() @ X3
    for n, k in (('panel_a', 1), ('panel_b', -1)): R[n] = Fm @ RZ(g * 9 * k) @ Fm.inverted(); off[n] = Fm @ off[n]
    off['pelvis'] = loc; off['root'] = V((0, 0, p['bz'])); return R, off
# ---------- the clips ----------
CL = {}
def keys(name, *ks, loop=False, ease=True): # (time, pose) pairs
    def f(t):
        for (a, x), (b, y) in zip(ks, ks[1:]):
            if t <= b: k = (t - a) / (b - a); return mixp(x, y, k * k * (3 - 2 * k) if ease else k)
        return ks[-1][1]
    CL[name] = (ks[-1][0], f, loop)
def cycle(name, T, f): CL[name] = (T, lambda t: f(t / T), True)
S = lambda a: math.sin(a * math.tau); C = lambda a: math.cos(a * math.tau)
READY = P(hz=-0.055, hy=0.0, hw=-14, sw=8, sp=7, Lx=0.02, Ly=-0.10, Rx=-0.02, Ry=0.12, Rp=8, Rw=12, lf=18, le=62, la=10, lt=20, rf=24, re=58, ra=10, rt=30, fl=HANDS['Reach'], fr=HANDS['Charge'], np=-3, nw=6)
LANCE = P(READY, rf=80, ra=6, rt=70, re=10, rw=12, rh=-62, rc=2, fr=HANDS['Fire'], sr_=0.8, sw=20, lf=26, le=84, la=8, nw=-8)
RIFLE = P(READY, rf=42, ra=8, rt=30, re=78, rw=62, rh=0, fr=HANDS['Grip'], lf=62, la=-8, lt=0, le=46, lw=50, lh=0, fl=HANDS['Grip'], sw=16, nw=-6)
FPS_ = None
def gait(T, speed, duty, way=(0, -1), lift=0.10, drop=0.03, bounce=0.02, lean=4, swing=22, elbow=30, kick=0.0, base=None, twist=7, wide=0.0, toe=26):
    b = base or BASE; run = duty < 0.5; half = speed * T * duty / 2
    def f(u):
        p = dict(b); fwd = -way[1]
        for G, o in (('L', 0.0), ('R', 0.5)):
            c = (u + o) % 1; s = 1 if G == 'L' else -1
            if c < duty: k = c / duty; d = 1 - 2 * k; z = 0; q = -14 * max(0, 1 - k * 5) * fwd + toe * max(0, (k - 0.62) / 0.38) * (1 if fwd >= 0 else 0.4)
            else: # lifted: the heel comes up behind, then the leg reaches out
                k = (c - duty) / (1 - duty); e = k * k * (3 - 2 * k); over = 0.5 * half * math.sin(k * math.pi * 2) * (0.28 if run else 0.10); d = -1 + 2 * e; d -= over / half * (1 if k < 0.5 else 0.6); z = lift * math.sin(math.pi * min(1, k * 1.02)) ** 1.3 + kick * math.sin(math.pi * min(1, k / 0.62)) ** 2 * (k < 0.62); q = (toe + (kick * 160)) * max(0, 1 - k * 1.7) - 14 * max(0, (k - 0.6) / 0.4) * fwd
            p[G + 'x'] += way[0] * half * d + s * (wide - 0.05 * (1 if run else 0.4)); p[G + 'y'] += way[1] * half * d; p[G + 'z'] += z; p[G + 'p'] += q; p[G + 'w'] += -6
        a = C(u - duty * 0.5 + 0.0); ph = 2 * u - duty; p['hz'] += -drop + bounce * (-C(ph) if run else C(ph - 1) * -1); p['hx'] += 0.018 * C(u - duty / 2) * (0.6 if run else 1); p['hw'] += -twist * S(u + 0.25 - duty / 2) * fwd; p['sw'] += twist * 1.7 * S(u + 0.25 - duty / 2) * fwd; p['hr'] += -3 * C(u - duty / 2); p['sr'] += 3.5 * C(u - duty / 2); p['hp'] += lean * 0.45; p['sp'] += lean * 0.7 + 1.5 * C(ph); p['np'] += -lean * 0.8
        w = S(u + 0.25 - duty / 2) * fwd; w = w if abs(fwd) > 0.1 else S(u) * 0.35
        p['lf'] += -swing * w; p['rf'] += swing * w; p['le'] += elbow - 14 * w * (swing / 30); p['re'] += elbow + 14 * w * (swing / 30); p['lc'] += 2; p['vent'] = 0.3 if run else 0; return p
    return f
FIST = dict(fl=(.6, .7, .75, .8, .85), fr=(.6, .7, .75, .8, .85))
cycle('Idle_Breathing', 4.0, lambda u: P(hz=-0.014 - 0.003 * C(u), hx=0.008 * S(u), hr=0.8 * S(u), sp=2 - 1.6 * S(u - 0.05), sr=-1.0 * S(u), np=1.2 * S(u - 0.1), nw=3 * S(u), la=4 + 1.2 * S(u - 0.08), ra=4 + 1.2 * S(u - 0.08), lf=4 + 1.2 * S(u - 0.15), rf=5 - 1.0 * S(u - 0.15), le=17 + 1.5 * S(u - 0.2), re=20 + 1.5 * S(u - 0.2), lc=0.9 * S(u - 0.05), rc=0.9 * S(u - 0.05), Lx=0.004, Rx=-0.004, fl=tuple(x + 0.05 * S(u - 0.1 * i) for i, x in enumerate(HANDS['Relaxed'])), fr=tuple(x + 0.05 * S(u - 0.1 * i) for i, x in enumerate(HANDS['Relaxed']))))
cycle('Idle_Alert', 2.4, lambda u: P(READY, hz=READY['hz'] - 0.006 * C(u), sp=7 - 1.5 * S(u), nw=6 + 13 * S(u), np=-3 + 1.5 * C(u), lf=18 + 2 * S(u - 0.1), rf=24 + 2 * S(u - 0.15), hx=0.012 * S(u), le=62 + 2 * S(u), re=58 + 2 * S(u)))
cycle('Idle_LowHealth', 2.2, lambda u: P(hz=-0.075 - 0.010 * C(u), hp=10, sp=24 - 4 * S(u), hr=4, sr=-6, np=6 - 6 * S(u - 0.1), nr=-5, lf=30, la=-2, le=92, lt=38, lw=30, lh=20, fl=HANDS['Pain'], rf=14 - 3 * S(u), re=14, ra=7, rc=-3, lc=3 * S(u), Lx=0.02, Ly=-0.06, Ry=0.07, Rp=4, fr=HANDS['Relaxed']))
insp = P(rf=48, ra=-2, rt=44, re=80, rw=-14, rh=-8, sp=7, np=20, nw=-14, lf=34, la=-6, lt=34, le=88, lw=10, lh=4, fl=HANDS['Inspect'], fr=HANDS['Open'], hz=-0.02); keys('Idle_Inspect', (0, P()), (0.5, insp), (1.1, P(insp, rw=52, fr=HANDS['Fist'], ga=1)), (1.6, P(insp, rw=40, fr=HANDS['Open'], sr_=1, ga=1)), (2.2, P(insp, rw=-10, nw=-10)), (2.8, P()))
cycle('Walk_Forward', 0.85, gait(0.85, 1.75, 0.60, lift=0.085)); cycle('Walk_Backward', 0.85, gait(0.85, 1.45, 0.62, way=(0, 1), lift=0.07, lean=-2, swing=14)); cycle('Walk_Left', 0.85, gait(0.85, 1.25, 0.60, way=(1, 0), lift=0.07, lean=3, swing=8, twist=3, wide=0.03, toe=12)); cycle('Walk_Right', 0.85, gait(0.85, 1.25, 0.60, way=(-1, 0), lift=0.07, lean=3, swing=8, twist=3, wide=0.03, toe=12))
RUN = P(**FIST, la=6, ra=6, lt=14, rt=24, hz=-0.03)
cycle('Run_Forward', 0.62, gait(0.62, 5.1, 0.30, lift=0.13, kick=0.20, drop=0.035, bounce=0.034, lean=13, swing=42, elbow=62, base=RUN, twist=9, toe=34)); cycle('Sprint', 0.55, gait(0.55, 7.7, 0.24, lift=0.17, kick=0.27, drop=0.045, bounce=0.040, lean=22, swing=58, elbow=72, base=RUN, twist=11, toe=38))
s0 = CL['Sprint'][1]; keys('Sprint_Start', (0, P(READY)), (0.12, P(READY, hz=-0.13, hp=16, sp=20, np=-20, lf=-30, le=70, rf=46, re=80)), (0.35, s0(0.0))); keys('Sprint_Stop', (0, s0(0)), (0.16, P(hz=-0.12, hy=0.07, hp=-12, sp=8, np=4, Ly=-0.34, Lp=-16, Ry=0.05, Rp=14, lf=34, le=40, la=20, rf=30, re=44, ra=20)), (0.45, P(READY)))
CR = P(READY, hz=-0.34, hy=0.03, hp=14, sp=20, np=-24, Ly=-0.17, Ry=0.21, Rp=40, lf=34, rf=38, le=74, re=66)
keys('Crouch_Start', (0, P(READY)), (0.25, CR)); cycle('Crouch_Idle', 2.6, lambda u: P(CR, hz=CR['hz'] - 0.006 * C(u), sp=20 - 2 * S(u), nw=8 * S(u))); CB = P(hz=-0.31, hp=16, sp=20, np=-24, lf=26, rf=30, le=46, re=42, la=8, ra=8, fl=HANDS['Reach'], fr=HANDS['Charge']); cycle('Crouch_Walk', 0.95, gait(0.95, 1.5, 0.62, lift=0.08, drop=0.0, bounce=0.012, lean=3, swing=12, elbow=8, base=CB)); keys('Crouch_End', (0, CR), (0.28, P(READY)))
JD = P(READY, hz=-0.19, hp=18, sp=18, np=-18, lf=-28, rf=-24, le=34, re=34, la=14, ra=14, Ly=-0.04, Ry=0.06, Lp=6, Rp=10); JU = P(hz=0.02, hp=4, sp=0, np=-4, lf=52, rf=44, le=56, re=60, la=22, ra=22, Lz=-0.01, Ly=0.05, Lp=48, Ry=-0.16, Rz=0.20, Rp=24, **FIST); JA = P(hz=0.0, hp=10, sp=8, np=-6, lf=34, rf=28, le=44, re=48, la=34, ra=34, Ly=-0.13, Lz=0.24, Lp=20, Ry=0.18, Rz=0.16, Rp=42, **FIST)
keys('Jump_Start', (0, P(READY)), (0.15, JD), (0.30, JU)); cycle('Jump_Air', 0.8, lambda u: P(JA, lf=34 + 5 * S(u), rf=28 - 5 * S(u), la=34 + 4 * C(u), ra=34 + 4 * C(u), Lz=0.24 + 0.02 * S(u))); JL = P(JD, hz=-0.17, lf=22, rf=20, la=30, ra=30, le=40, re=40); keys('Jump_Land', (0, P(JA, Lz=0.03, Rz=0.03, Lp=14, Rp=18, Ry=0.06, Ly=-0.08)), (0.09, JL), (0.30, P(READY)))
HL = P(hz=-0.43, hy=0.03, hp=32, sp=30, np=-34, Ly=-0.22, Lw=6, Ry=0.24, Rp=54, lf=-34, la=34, le=22, rf=62, ra=2, re=6, rt=10, rh=-40, fr=HANDS['Open'], fl=HANDS['Reach'], sw=10); keys('Heavy_Landing', (0, P(JA, Lz=0.03, Rz=0.03, Lp=14, Rp=18)), (0.10, HL), (0.32, P(HL, hz=-0.41, sp=26)), (0.75, P(READY)))
keys('Dash_Forward', (0, P(READY)), (0.06, P(hz=-0.18, hp=34, sp=20, np=-40, lf=-52, rf=-48, le=16, re=16, la=14, ra=14, Ly=-0.36, Ry=0.46, Rp=54, **FIST, vent=1)), (0.17, P(hz=-0.16, hp=32, sp=18, np=-38, lf=-56, rf=-50, le=12, re=12, la=16, ra=16, Ly=-0.38, Ry=0.48, Rp=56, **FIST, vent=1)), (0.25, P(READY)))
keys('Dash_Backward', (0, P(READY)), (0.06, P(hz=-0.17, hp=-14, sp=12, np=6, lf=58, rf=62, le=30, re=26, la=10, ra=10, Ly=-0.40, Lp=-12, Ry=0.30, Rp=28, vent=1)), (0.17, P(hz=-0.16, hp=-12, sp=12, np=6, lf=60, rf=64, le=28, re=24, la=10, ra=10, Ly=-0.42, Lp=-12, Ry=0.28, Rp=28, vent=1)), (0.25, P(READY)))
for n, d in (('Left', 1), ('Right', -1)): far, near = ('L', 'R') if d > 0 else ('R', 'L'); dp = P(hz=-0.19, hr=20 * d, sr=8 * d, nr=-18 * d, sp=12, la=34, ra=34, lf=14, rf=14, le=38, re=38, **{far + 'x': 0.26 * d, near + 'x': -0.24 * d, near + 'p': 26}, vent=1); keys('Dash_' + n, (0, P(READY)), (0.06, dp), (0.17, dp), (0.25, P(READY)))
HOLS = P(READY, rf=-22, ra=12, re=54, rt=-8, sw=-6, fr=HANDS['Reach']); keys('Weapon_Equip', (0, HOLS), (0.14, P(HOLS, fr=HANDS['Grip'])), (0.40, RIFLE)); keys('Weapon_Holster', (0, RIFLE), (0.26, P(HOLS, fr=HANDS['Grip'])), (0.40, P(READY))); keys('Weapon_Switch', (0, RIFLE), (0.15, P(HOLS, fr=HANDS['Grip'])), (0.20, P(HOLS, fr=HANDS['Reach'])), (0.35, RIFLE))
CH = P(LANCE, hz=-0.085, rf=70, re=34, rh=-40, fr=HANDS['Charge'], ga=1, vent=0.5, sw=6, lf=48, le=70, lt=10, lh=-10, fl=HANDS['Reach'], hy=0.02); keys('Palm_Charge', (0, P(READY)), (0.22, P(CH, ga=0.2)), (0.65, CH)); kick = P(LANCE, ga=1, vent=1, rf=84, re=22, rh=-68, hy=0.035, hz=-0.08, sp=2, fr=(-.2, -.2, -.2, -.2, -.2)); cycle('Palm_Fire', 0.30, lambda u: mixp(P(LANCE, ga=1, vent=1, hz=-0.08), kick, 0.5 + 0.5 * S(u))); keys('Palm_Overheat', (0, P(LANCE, ga=1, vent=1)), (0.18, P(READY, rf=40, re=74, rh=20, rt=10, rw=20, fr=HANDS['Pain'], ga=1.3, vent=1, np=16, nw=-14)), (0.42, P(READY, rf=20, ra=22, re=44, rh=26, fr=HANDS['Relaxed'], ga=1, vent=1, np=14, nw=-16)), (0.60, P(READY, rf=24, ra=18, re=50, rh=-14, fr=HANDS['Open'], ga=1, vent=1, np=12)), (1.1, P(READY)))
keys('Melee_Attack_01', (0, P(READY)), (0.12, P(READY, hw=-34, sw=-22, rf=-14, re=104, ra=16, fr=HANDS['Fist'], lf=42, le=74, hy=0.03)), (0.24, P(READY, hw=12, sw=34, hy=-0.09, hz=-0.09, hp=8, rf=88, re=8, ra=-4, rt=20, rw=46, rh=0, rc=4, fr=HANDS['Fist'], lf=6, le=98, Rp=34, np=-10, nw=-26)), (0.32, P(READY, hw=12, sw=36, hy=-0.09, hz=-0.09, hp=8, rf=86, re=12, ra=-4, rt=20, rw=46, rh=0, rc=4, fr=HANDS['Fist'], lf=6, le=98, Rp=34, np=-10, nw=-26)), (0.55, P(READY)))
keys('Melee_Attack_02', (0, P(READY)), (0.13, P(READY, hw=22, sw=26, lf=26, la=52, le=74, lt=10, fl=HANDS['Fist'], rf=44, re=92)), (0.26, P(READY, hw=-34, sw=-40, hy=-0.05, lf=78, la=-22, le=62, lt=0, fl=HANDS['Fist'], rf=20, re=104, Lw=-14, Lp=22, nw=40)), (0.34, P(READY, hw=-36, sw=-42, hy=-0.05, lf=76, la=-28, le=66, lt=0, fl=HANDS['Fist'], rf=20, re=104, Lw=-14, Lp=22, nw=40)), (0.56, P(READY)))
keys('Melee_Attack_03', (0, P(READY)), (0.20, P(READY, hz=0.0, hp=-10, sp=-16, np=12, rf=168, ra=14, re=62, fr=HANDS['Fist'], lf=128, la=14, le=74, fl=HANDS['Fist'], hy=0.03, Rp=26, ga=1)), (0.34, P(READY, hz=-0.24, hp=30, sp=34, np=-28, rf=62, ra=-4, re=12, fr=HANDS['Fist'], lf=52, la=-4, le=26, fl=HANDS['Fist'], hy=-0.06, Ly=-0.24, Ry=0.22, Rp=36, ga=1)), (0.46, P(READY, hz=-0.23, hp=28, sp=32, np=-26, rf=60, ra=-4, re=14, fr=HANDS['Fist'], lf=52, la=-4, le=26, fl=HANDS['Fist'], hy=-0.06, Ly=-0.24, Ry=0.22, Rp=36)), (0.75, P(READY)))
BL = P(READY, hz=-0.10, rf=74, ra=-16, re=98, rt=6, rw=36, fr=HANDS['Fist'], lf=52, la=0, le=104, fl=HANDS['Fist'], sp=14, np=6, hw=-22, sw=20); keys('Block', (0, P(READY)), (0.12, BL), (0.40, P(BL, hz=-0.105)), loop=False); keys('Parry', (0, P(READY)), (0.08, P(BL, sw=0)), (0.18, P(READY, rf=70, ra=54, re=34, rt=20, rh=-30, fr=HANDS['Parry'], hw=-6, sw=-26, hy=-0.04, nw=14, ga=1)), (0.45, P(READY)))
keys('Interact', (0, P()), (0.25, P(hz=-0.03, sp=9, lf=66, le=34, la=-4, lw=60, fl=HANDS['Switch'], np=8, nw=6, hw=-8)), (0.40, P(hz=-0.035, sp=11, lf=72, le=24, la=-4, lw=60, fl=HANDS['Switch'], np=8, nw=6, hw=-10)), (0.70, P())); keys('Trap_Disable', (0, P(READY)), (0.22, P(READY, hz=-0.20, hp=12, sp=16, np=4, lf=70, le=30, la=-6, lw=20, fl=HANDS['Reach'], rf=60, re=52, ra=-4, fr=HANDS['Reach'])), (0.42, P(READY, hz=-0.20, hp=12, sp=16, np=4, lf=66, le=40, la=-6, lw=70, fl=HANDS['Grip'], rf=62, re=46, ra=-4, rw=-10, fr=HANDS['Switch'])), (0.56, P(READY, hz=-0.17, hp=6, sp=8, np=4, lf=50, le=76, la=6, lw=70, fl=HANDS['Grip'], rf=60, re=50, fr=HANDS['Switch'])), (0.80, P(READY)))
TC = P(lf=50, la=-10, lt=-34, le=92, lw=-34, lh=0, sp=7, np=24, nw=14, rf=12, re=40, fl=HANDS['Relaxed'], hz=-0.02); keys('Terminal_Check', (0, P()), (0.30, TC), (1.10, P(TC, np=26, nw=12)), (1.45, P())); keys('Oracle_Receive', (0, P()), (0.16, P(TC, lf=42, le=84)), (0.30, P(TC, nw=16)), (0.62, P(TC, np=20)), (0.90, P()))
keys('Hit_Front', (0, P(READY)), (0.07, P(READY, hy=0.06, hp=-9, sp=-14, np=22, lf=34, rf=38, la=24, ra=24, Ry=0.20, fr=HANDS['Pain'], fl=HANDS['Pain'])), (0.25, P(READY))); keys('Hit_Back', (0, P(READY)), (0.07, P(READY, hy=-0.07, hp=12, sp=-8, np=-20, lf=-18, rf=-16, la=22, ra=22, Ly=-0.20, fr=HANDS['Pain'], fl=HANDS['Pain'])), (0.25, P(READY))); keys('Hit_Left', (0, P(READY)), (0.07, P(READY, hx=-0.06, hr=-8, sr=-15, sw=-14, nr=12, la=26, fl=HANDS['Pain'])), (0.25, P(READY))); keys('Hit_Right', (0, P(READY)), (0.07, P(READY, hx=0.06, hr=8, sr=15, sw=24, nr=-12, ra=26, fr=HANDS['Pain'])), (0.25, P(READY)))
cycle('Stunned', 1.6, lambda u: P(hz=-0.09, hp=8, sp=18, np=22, sr=7 * S(u), hr=3 * S(u - 0.1), nr=12 * S(u - 0.15), nw=10 * C(u), hx=0.02 * S(u), lf=22 + 4 * S(u), rf=20 - 4 * S(u), le=22, re=20, la=8, ra=8, Lx=0.05, Rx=-0.05, Lw=4, Rw=6)); keys('Recover', (0, P(hz=-0.09, hp=8, sp=18, np=22, lf=22, rf=20, le=22, re=20, la=8, ra=8, Lx=0.05, Rx=-0.05)), (0.18, P(hz=-0.07, sp=10, np=-8, nw=-20, nr=6, lf=40, le=80, fl=HANDS['Fist'], fr=HANDS['Fist'])), (0.32, P(hz=-0.05, sp=6, nw=18, np=-6, **FIST)), (0.55, P(READY)))
kn = P(hz=-0.47, hp=6, sp=26, np=30, Ly=0.30, Ry=0.34, Lz=0.0, Rz=0.0, Lp=74, Rp=74, lf=14, rf=12, le=12, re=10, fl=HANDS['Relaxed']); fall = P(hz=-0.765, hy=-0.30, hp=86, sp=2, np=-12, nw=34, Ly=0.70, Lz=0.02, Lp=84, Ry=0.66, Rz=0.02, Rp=80, Rw=16, lf=168, la=30, le=26, rf=-4, ra=24, re=8, hw=5, lh=0, rh=0, rt=0, rw=0); keys('Death_01', (0, P(READY)), (0.18, P(READY, hy=0.05, hp=-8, sp=-14, np=20, la=22, ra=22, lf=30, rf=30)), (0.62, kn), (0.78, P(kn, hz=-0.50, sp=32)), (1.18, fall), (1.40, P(fall, hz=-0.77)))
back = P(hz=-0.725, hy=0.34, hp=-82, sp=-6, np=14, nw=-26, Ly=-0.42, Lz=0.02, Lp=-36, Ry=-0.16, Rz=0.0, Rp=6, Rw=14, lf=-8, la=58, le=20, rf=-6, ra=46, re=34, fr=HANDS['Open']); keys('Death_02', (0, P(READY)), (0.14, P(READY, hy=0.08, hz=-0.03, hp=-18, sp=-20, np=26, lf=52, rf=60, la=30, ra=30, Lz=0.06, Ly=-0.16)), (0.55, P(hz=-0.46, hy=0.24, hp=-34, sp=-2, np=22, lf=54, rf=50, la=40, ra=40, le=30, re=30, Ly=-0.30, Ry=-0.10, Lp=-10)), (0.95, back), (1.10, P(back, hz=-0.70, np=8)), (1.40, back))
VI = P(hz=-0.01, sp=-5, np=-8, rf=150, ra=16, re=30, rt=0, fr=HANDS['Fist'], lf=8, la=14, le=52, fl=HANDS['Fist'], Lx=0.05, Rx=-0.05, ga=1); keys('Victory', (0, P()), (0.24, P(hz=-0.10, sp=14, rf=20, re=100, fr=HANDS['Fist'], lf=20, le=70, fl=HANDS['Fist'])), (0.50, VI), (0.80, P(VI, rf=144, re=42)), (1.05, VI), (1.6, P(VI, hz=-0.016, sp=-4)))
for n, h in HANDS.items(): keys('Hand_' + n, (0, P(fl=h, fr=h, sl=1 if n in ('Open', 'Fire') else 0.1, sr_=1 if n in ('Open', 'Fire') else 0.1)), (1 / 30, P(fl=h, fr=h, sl=1 if n in ('Open', 'Fire') else 0.1, sr_=1 if n in ('Open', 'Fire') else 0.1)))
keys('Aim_Lance', (0, LANCE), (1 / 30, LANCE)); keys('Aim_Rifle', (0, RIFLE), (1 / 30, RIFLE)); st = P(hw=-16, sw=10, nw=10, np=-3, hz=-0.02, hr=2, Lx=0.03, Ly=-0.06, Lw=6, Rx=-0.04, Ry=0.06, Rw=8, rf=16, ra=9, re=50, rt=22, rw=16, fr=HANDS['Charge'], la=8, le=24, lf=6); cycle('Menu_Stand', 4.0, lambda u: P(st, sp=1 - 1.5 * S(u), hz=-0.02 - 0.003 * C(u), re=50 + 3 * S(u - 0.1), rf=16 + 1.5 * S(u), la=8 + S(u), nw=10 + 4 * S(u), lc=0.8 * S(u), rc=0.8 * S(u)))
# ---------- holding the relics ----------
# These poses are described by the weapon: where it is (right, up and forward from the chest, in metres), where it points and which side is up.
# The arm is then found by trying small turns of its joints until the hand is there. "miss" keeps how far off every hand ended up.
import numpy as np
miss = {}; AXIS = {t: bpy.types.Bone.MatrixFromAxisRoll(REST['weapon' + t][1] - REST['weapon' + t][0], 0) for t in ('_L', '_R')}
W3 = lambda v: V((-v[0], -v[2], v[1])); LIMIT = np.array(((-60, 178), (-40, 110), (-95, 95), (2, 142), (-100, 100), (-72, 72)), float); JOINTS = 'fatewh'
LEAN = 50 # the sword leans forward in the hand by this much. The game holds it the same way (see suit.mjs)
def grip(name, p, S, at, fwd, up, flat=False, weight=0.16, lean=0): # flat: worn or held with the palm down, so the thumb points to the weapon's left
    s = 'l' if S > 0 else 'r'; t = tag(S); D = M.Identity(3); x = V((0, 0, 0)); spine = {'pelvis': RZ(p['hw']) @ RX(p['hp']) @ RY(p['hr'])}; last = None
    for n, k in (('spine1', 0.2), ('spine2', 0.27), ('spine3', 0.28), ('chest', 0.25)): spine[n] = RZ(p['sw'] * k) @ RX(p['sp'] * k) @ RY(p['sr'] * k)
    for n in ('pelvis', 'spine1', 'spine2', 'spine3', 'chest'): x = x + D @ (REST[n][0] - REST[last][0]) if last else REST[n][0] + V((p['hx'], p['hy'], p['hz'])); D = D @ spine[n]; last = n
    f = W3(fwd).normalized(); u = W3(up); u = (u - f * u.dot(f)).normalized(); goal = V((0, 0, 1.45 + p['hz'] * 0.6)) + W3(at)
    if flat: u = u.cross(f)
    if lean: f, u = f * math.cos(rad(lean)) + u * math.sin(rad(lean)), u * math.cos(rad(lean)) - f * math.sin(rad(lean))
    def where(q):
        R = arm_({**p, **{s + j: v for j, v in zip(JOINTS, q)}}, s, S); A = D; c = x; w = 'chest'
        for n in ('clavicle', 'upperarm', 'forearm', 'hand'): c = c + A @ (REST[n + t][0] - REST[w][0]); A = A @ R[n + t]; w = n + t
        c = c + A @ (REST['weapon' + t][0] - REST[w][0]); B = A @ AXIS[t]; return np.array([*(c - goal), *((B.col[2] - f) * weight), *((B.col[1] - u) * weight)])
    best = None
    for start in ((40, 15, 20, 70, 20, 0), (80, 10, 40, 20, 40, -10), (20, 40, -30, 90, -40, 10), (110, 20, 0, 50, 0, 0), (0, 30, 40, 60, 60, 0)):
        q = np.array(start, float); e = where(q); lam = 1e-4
        for _ in range(45):
            J = np.stack([(where(q + d) - e) / 1.0 for d in np.eye(6)], 1); step = np.linalg.solve(J.T @ J + lam * np.eye(6) * 1e-2, -J.T @ e - 1e-9 * (q - np.array(start))); n = np.clip(q + np.clip(step, -25, 25), LIMIT[:, 0], LIMIT[:, 1]); en = where(n)
            if en @ en < e @ e: small = e @ e - en @ en < 1e-9; q, e, lam = n, en, max(lam * 0.4, 1e-7)
            else: small = False; lam *= 6
            if small or lam > 1e4: break
        if best is None or e @ e < best[1] @ best[1] - 1e-7: best = (q, e)
    q, e = best; miss[name] = (round(float(np.linalg.norm(e[:3])) * 100, 1), round(float(math.degrees(np.linalg.norm(e[3:]) / weight / 1.41))))
    return {**p, **{s + j: float(v) for j, v in zip(JOINTS, q)}, 'f' + s: HANDS['Grip']}
HOLD = P(READY, sw=4, hw=-8)
def R_(n, at, fwd, up, base=None, lean=LEAN, **k): return grip(n, P(base or HOLD, **k), -1, at, fwd, up, lean=lean)
def F_(n, at, fwd, up, base=None, **k): return grip(n, P(base or HOLD, **k), -1, at, fwd, up, True)
def L_(n, p, at, fwd, up, fl='Grip', lean=0): return {**grip(n + ' left', p, 1, at, fwd, up, lean=lean), 'fl': HANDS[fl]}
still_ = lambda n, p: keys(n, (0, p), (1 / 30, p))
# the sword: up is the way the blade points, forward the edge that cuts
B0 = R_('blade', (0.27, -0.27, 0.27), (0, -0.55, 0.8), (-0.12, 0.8, 0.55)); still_('Hold_Blade', B0)
keys('Blade_1', (0, B0), (0.10, R_('cut 1 back', (0.40, -0.02, 0.10), (-0.1, 0, 1), (0.95, 0.25, -0.1), sw=-34)), (0.19, R_('cut 1 mid', (0.14, -0.04, 0.50), (-1, 0, 0), (0.05, 0.05, 1), sw=0, Ly=-0.12)), (0.28, R_('cut 1 end', (-0.10, -0.08, 0.40), (-0.35, 0, -0.9), (-0.9, 0, 0.35), sw=30, Ly=-0.14)), (0.44, R_('cut 1 rest', (-0.04, -0.14, 0.36), (-0.35, -0.1, -0.7), (-0.75, 0.35, 0.5), sw=20)))
keys('Blade_2', (0, R_('cut 2 start', (-0.04, 0.0, 0.36), (0.2, -0.3, 0.9), (-0.85, 0.5, 0.1), sw=24)), (0.10, R_('cut 2 back', (-0.06, 0.14, 0.36), (0.3, -0.3, 0.8), (-0.75, 0.65, 0), sw=32)), (0.19, R_('cut 2 mid', (0.16, -0.02, 0.50), (0.95, -0.35, 0), (0, 0.1, 1), sw=2)), (0.28, R_('cut 2 end', (0.42, -0.26, 0.24), (0.3, -0.3, -0.85), (0.85, -0.3, 0.3), sw=-28)), (0.44, B0))
two = lambda n, at, fwd, up, **k: (lambda p: L_(n, p, tuple(a - b * 0.11 for a, b in zip(at, V(up).normalized())), fwd, up, lean=LEAN))(R_(n, at, fwd, up, **k))
keys('Blade_3', (0, B0), (0.24, two('cut 3 up', (0.06, 0.40, 0.16), (0, 0.8, 0.6), (0, 0.6, -0.75), sp=-10, hz=-0.02, np=8)), (0.34, two('cut 3 mid', (0.04, 0.12, 0.50), (0, -0.7, 0.7), (0, 0.7, 0.7), sp=12, hz=-0.10)), (0.40, two('cut 3 down', (0.03, -0.24, 0.46), (0, -0.95, -0.35), (0, -0.35, 0.95), sp=26, hz=-0.20, np=-18, Ly=-0.20, Ry=0.20, Rp=30)), (0.52, two('cut 3 stay', (0.03, -0.25, 0.45), (0, -0.95, -0.35), (0, -0.35, 0.95), sp=26, hz=-0.20, np=-18, Ly=-0.20, Ry=0.20, Rp=30)), (0.74, B0))
keys('Blade_Divide', (0, B0), (0.22, R_('divide back', (0.40, -0.16, 0.0), (0.2, 0, 1), (0.85, -0.1, -0.5), sw=-46, hz=-0.12, nw=24)), (0.31, R_('divide mid', (0.14, -0.02, 0.52), (-1, 0.1, 0), (0.05, 0, 1), sw=0, hz=-0.12, Ly=-0.18, Ry=0.18, Rp=26)), (0.40, R_('divide end', (-0.12, 0.06, 0.38), (-0.35, 0.1, -0.9), (-0.9, 0.2, 0.3), sw=36, hz=-0.12, Ly=-0.18, Ry=0.18, Rp=26)), (0.70, B0))
PA = R_('parry', (0.14, 0.06, 0.40), (0.05, 0.1, 1), (-0.93, 0.35, 0)); keys('Blade_Parry', (0, B0), (0.07, PA), (0.30, PA), (0.42, B0))
# the bow is in the left hand; the right one draws
W0 = L_('bow', P(HOLD, rf=10, re=34, fr=HANDS['Charge']), (-0.26, -0.26, 0.28), (-0.1, -0.35, 0.9), (0.4, 0.85, 0.3)); still_('Hold_Bow', W0)
def bow(n, z, sw, fr='Terminal'): p = P(READY, sw=sw, hw=-14, nw=-sw * 0.8 + 8, sp=3, np=0, Ly=-0.14, Ry=0.14); p = L_(n, p, (-0.05, 0.10, 0.50), (0, 0, 1), (0.1, 1, 0)); return {**grip(n + ' string', p, -1, (0.02 + (0.46 - z) * 0.16, 0.11, z), (-0.35, 0, 0.93), (-0.1, 1, 0)), 'fr': HANDS[fr]}
D0 = bow('nock', 0.32, -18); D1 = bow('drawn', 0.03, -40); keys('Bow_Draw', (0, D0), (0.85, D1), ease=False); keys('Bow_Release', (0, D1), (0.05, {**bow('let go', -0.02, -42, 'Open')}), (0.18, bow('let go 2', -0.02, -40, 'Open')), (0.32, W0))
# the Switchback, held by the bar inside it
S0 = F_('throwing', (0.32, -0.34, 0.14), (-0.1, -0.15, 0.95), (0.85, 0.5, 0)); still_('Hold_Switchback', S0); S1 = F_('hand empty', (0.24, -0.16, 0.36), (0, 0.4, 0.9), (0.5, 0.8, -0.3)); S1['fr'] = HANDS['Reach']; still_('Hold_Wait', S1)
end = F_('follow', (-0.10, -0.14, 0.40), (-0.7, -0.1, 0.7), (0.1, 0.95, 0)); end['fr'] = HANDS['Open']; keys('Throw_1', (0, S0), (0.09, F_('wind up', (0.40, 0.06, 0.02), (0.7, 0.2, 0.6), (0.1, 0.95, -0.1), sw=-36)), (0.16, F_('let fly', (0.08, 0.04, 0.54), (-0.2, 0, 1), (0.1, 1, 0), sw=20, Ly=-0.14)), (0.26, {**end, 'sw': 30}), (0.42, S1))
keys('Throw_Catch', (0, S1), (0.05, F_('catch', (0.22, 0.02, 0.44), (0, 0.2, 1), (0.6, 0.75, 0))), (0.13, F_('give', (0.34, -0.10, 0.16), (0.2, 0.1, 0.95), (0.75, 0.6, 0), sw=-14)), (0.30, S0))
# the Breach is worn over the hand
G = lambda n, at, fwd, up, **k: L_(n, F_(n, at, fwd, up, **k), (-0.15, -0.10, 0.32), (0.25, 0.45, 0.85), (0.5, 0.8, -0.2), 'Fist'); C0 = G('fist', (0.25, -0.20, 0.30), (-0.12, 0.12, 1), (0.25, 0.95, 0)); still_('Hold_Fist', C0)
hit = G('punch', (0.03, 0.02, 0.58), (-0.05, 0, 1), (0.1, 1, 0), sw=34, hw=6, hz=-0.12, hy=-0.08, Ly=-0.20, Ry=0.24, Rp=36, nw=-24); keys('Fist_Punch', (0, C0), (0.19, G('punch back', (0.36, -0.10, 0.0), (0, 0.1, 1), (0.35, 0.9, 0), sw=-34, hz=-0.10, nw=20)), (0.28, hit), (0.44, hit), (0.82, C0))
up_ = F_('slam up', (0.14, 0.46, 0.16), (0, 0.95, -0.25), (0, 0.2, 0.95), sp=-14, hz=0.0, np=10, lf=110, la=24, le=60, fl=HANDS['Fist']); dn = F_('slam', (0.06, -0.62, 0.38), (0, -1, 0.1), (0, 0.1, 1), hz=-0.40, hp=26, sp=34, np=-24, Ly=-0.24, Lw=6, Ry=0.24, Rp=54, lf=-30, la=36, le=24); keys('Fist_Slam', (0, C0), (0.36, up_), (0.46, up_), (0.55, dn), (0.80, dn), (1.15, C0))
# the Anchor is a launcher: one hand on the grip, the other under it
hook = lambda n, z, y=0.0: L_(n, R_(n, (0.10, -0.05 + y, z), (0, y * 2, 1), (0, 1, 0), sw=6, lean=0), (0.04, -0.13 + y, z - 0.01), (0.55, 0.35, 0.75), (-0.5, 0.2, 0.6), 'Reach'); H0 = hook('launcher', 0.42); still_('Hook_Aim', H0); keys('Hook_Fire', (0, H0), (0.09, H0), (0.13, hook('kick', 0.33, 0.06)), (0.36, H0))
EXTRA = [n for n in CL if n.startswith(('Hand_', 'Aim_', 'Menu_'))]
FINGERS = [n for n in REST if n[:-3] in ('thumb', 'index', 'middle', 'ring', 'little')]

def apply(rig, p):
    R, off = solve(p)
    for b in rig.pose.bones:
        r = b.bone.matrix_local.to_3x3(); b.rotation_mode = 'QUATERNION'; q = (r.inverted() @ R.get(b.name, M.Identity(3)) @ r).to_quaternion(); b.rotation_quaternion = q; b.location = r.inverted() @ off.get(b.name, V((0, 0, 0)))
def bake(k, names=None): # every clip becomes an action of its own on the rig
    rig = k.rig; rig.animation_data_create(); info = {}; MOVES = ('pelvis', 'panel_a', 'panel_b'); k.sc.render.fps = FPS
    for n, (T, f, loop) in CL.items():
        if names and n not in names: continue
        N = max(1, round(T * FPS)); old = bpy.data.actions.get(n); old and bpy.data.actions.remove(old); a = bpy.data.actions.new(n); a.use_fake_user = True; rig.animation_data.action = a; only = FINGERS if n.startswith('Hand_') else None; data = {b.name: [] for b in rig.pose.bones if not only or b.name in only}; pos = {b: [] for b in MOVES}; last = {}
        for i in range(N + 1):
            R, off = solve(f(min(T, i / N * T)))
            for b in rig.pose.bones:
                if b.name not in data: continue
                r = b.bone.matrix_local.to_3x3(); q = (r.inverted() @ R.get(b.name, M.Identity(3)) @ r).to_quaternion(); w = last.get(b.name); q = -q if w and w.dot(q) < 0 else q; last[b.name] = q; data[b.name].append(tuple(q))
                if b.name in MOVES: pos[b.name].append(tuple(r.inverted() @ off[b.name]))
        slot = a.slots.new(id_type='OBJECT', name=rig.name); rig.animation_data.action_slot = slot; st = a.layers.new('Layer').strips.new(type='KEYFRAME'); bag = st.channelbag(slot, ensure=True)
        def put(path, arr, group):
            A = np.array(arr, np.float32)
            for j in range(A.shape[1]):
                c = bag.fcurves.new(path, index=j, group_name=group); v = A[:, j]; fr = np.arange(len(v), dtype=np.float32)
                if np.ptp(v) < 1e-5: v = v[[0, -1]]; fr = fr[[0, -1]]
                c.keyframe_points.add(len(v)); c.keyframe_points.foreach_set('co', np.stack([fr, v], 1).ravel()); c.keyframe_points.foreach_set('interpolation', np.full(len(v), 1, np.int32)); c.update()
        for b, q in data.items(): put(f'pose.bones["{b}"].rotation_quaternion', q, b)
        if not only: [put(f'pose.bones["{b}"].location', q, b) for b, q in pos.items()]
        a.use_frame_range = True; a.frame_start = 0; a.frame_end = N; a.use_cyclic = loop; info[n] = dict(seconds=round(T, 3), frames=N + 1, loop=loop, bones=len(data))
    for b in rig.pose.bones: b.rotation_mode = 'QUATERNION'
    rig.animation_data.action = None; return info
