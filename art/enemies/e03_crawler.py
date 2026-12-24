# E03 Crawler: a knee-high cable robot. A flat diamond of ivory and graphite on four splayed pointed legs, a battery with a white X on top and two orange clamps under a red slit.
from unit import *
P4 = dict(F=(V((.165, -.105, .172)), V((.318, -.262, .232)), V((.378, -.345, .085)), V((.415, -.398, 0))), H=(V((.165, .250, .172)), V((.318, .372, .232)), V((.378, .432, .085)), V((.415, .470, 0))))
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .1)), Body=('Root', (0, .08, .20), (0, .08, .28)), Battery=('Body', (0, .06, .315), (0, .06, .37)), Eye=('Body', (0, -.24, .215), (0, -.29, .215)), Hatch=('Body', (0, .405, .30), (0, .405, .20)))
    for t, s in (('L', 1), ('R', -1)):
        f = lambda p: (p[0] * s, p[1], p[2])
        for n, (a, b, c, d) in P4.items(): B[f'Hip{n}_{t}'] = ('Body', f(a), f(b)); B[f'Knee{n}_{t}'] = (f'Hip{n}_{t}', f(b), f(c)); B[f'Tip{n}_{t}'] = (f'Knee{n}_{t}', f(c), f(d))
        B[f'Jaw_{t}'] = ('Body', f((.078, -.245, .130)), f((.078, -.36, .130))); B[f'JawUp_{t}'] = (f'Jaw_{t}', f((.078, -.325, .155)), f((.078, -.46, .160))); B[f'JawLow_{t}'] = (f'Jaw_{t}', f((.078, -.325, .105)), f((.078, -.46, .100))); B[f'Latch_{t}'] = ('Battery', f((.122, .06, .335)), f((.15, .06, .335)))
    B['Sensor'] = ('Eye', (0, -.29, .215), (0, -.34, .215)); B['Weak'] = ('Battery', (0, .06, .385), (0, .06, .42)); B['GroundFX'] = ('Root', (0, -.1, 0), (0, -.1, .1))
    for t, s in (('L', 1), ('R', -1)): B['ToolTip_' + t] = ('Jaw_' + t, (.078 * s, -.48, .13), (.078 * s, -.52, .13))
    return B
def build(u):
    A = u.add; D = not u.lite
    # hull: a dark core, then ivory plates on the four slopes
    A(hull(sym((.085, -.262, .245), (.095, -.262, .165), (.345, .06, .235), (.335, .13, .195), (.105, .425, .245), (.115, .425, .165), (.23, .03, .152), (.10, -.18, .150), (.10, .36, .150)), 'Carbon', .005), 'Core', 'Body')
    A(hull(sym((.075, -.235, .275), (.13, -.03, .312), (.14, .25, .315), (.085, .39, .285), (.17, .08, .300), (.10, -.262, .245), (.20, .10, .270), (.11, .41, .255)), 'Hull', .005), 'Deck', 'Body')
    A(hull(sym((.070, -.255, .285), (.108, -.265, .262), (.095, -.05, .322), (.05, -.05, .328), (.115, -.22, .262)), 'Hull', .004), 'Brow', 'Body'); A(hull(sym((.055, -.272, .278), (.092, -.292, .255), (.098, -.288, .240), (.085, -.23, .285), (.10, -.23, .240)), 'Hull', .004), 'Visor', 'Body')
    A(hull(sym((.085, -.268, .190), (.095, -.262, .160), (.075, -.20, .195), (.09, -.18, .140), (.055, -.24, .142)), 'Hull', .004), 'Chin', 'Body'); A(box((0, -.262, .215), (.165, .022, .046), 'Rubber', .002), 'EyeBed', 'Body'); A(box((0, -.276, .216), (.118, .010, .018), 'Sensor', 0), 'Slit', 'Eye', 0)
    A(hull(sym((.085, .425, .280), (.092, .445, .265), (.092, .445, .180), (.08, .425, .160), (.085, .39, .285), (.08, .39, .158)), 'Hull', .004), 'RearFrame', 'Body'); A(hull(sym((.060, .452, .262), (.060, .452, .185), (.060, .435, .268), (.060, .435, .18)), 'Steel', .003), 'RearHatch', 'Hatch')
    if D:
        for i in range(3): A(box((0, .456, .205 + i * .022), (.095, .006, .009), 'Carbon', .001), f'HatchSlat{i}', 'Hatch')
    def shell(s):
        # front slope with the warning paint, side corner, rear slope
        a = A(hull([(.105, -.262, .262), (.120, -.055, .312), (.200, .050, .298), (.352, .058, .252), (.350, .050, .232), (.110, -.268, .238), (.12, -.20, .235), (.20, .03, .250)], 'Ceramic', .005), 'PlateF_', 'Body'); u.hazard(a, (.170, -.115, .270), (-.45, .55, -.8), (-.35, .30, .8), .150, .075, 4, 'HazPlate_', 'Body', 1.0); u.mark(a, (.275, .000, .260), (-.45, .55, -.8), (-.35, .30, .8), word(u.id, .036), 'Mark', 'Id_', 'Body')
        A(hull([(.205, .065, .298), (.200, .150, .300), (.352, .070, .254), (.345, .135, .250), (.360, .072, .222), (.350, .140, .215), (.20, .08, .25), (.20, .14, .25)], 'Hull', .005), 'PlateC_', 'Body')
        A(hull([(.150, .255, .312), (.202, .162, .299), (.342, .148, .248), (.115, .405, .280), (.122, .425, .240), (.338, .150, .222), (.20, .16, .25), (.12, .37, .24)], 'Ceramic', .005), 'PlateH_', 'Body')
        A(hull([(.110, -.240, .228), (.345, .045, .222), (.31, .05, .172), (.11, -.215, .165), (.10, -.18, .22), (.25, .06, .22), (.10, -.18, .165), (.24, .06, .165)], 'Hull', .004), 'SkirtF_', 'Body'); A(hull([(.340, .150, .215), (.122, .415, .232), (.305, .148, .172), (.12, .390, .165), (.24, .13, .22), (.10, .36, .22), (.24, .13, .165), (.10, .36, .165)], 'Hull', .004), 'SkirtH_', 'Body')
        if D:
            A(hull([(.215, .215, .300), (.270, .205, .283), (.185, .275, .302), (.225, .290, .283), (.215, .215, .275), (.27, .205, .268), (.185, .275, .272), (.225, .29, .268)], 'Carbon', .002), 'Vent_', 'Body')
            for i in range(2): A(strap([V((.118, .115 + i * .030, .338)), V((.165 + i * .020, .130 + i * .03, .352 + i * .004)), V((.178 + i * .020, .240, .342)), V((.130 + i * .012, .330, .330)), V((.060, .372, .300))], .015, .015, V((0, 0, 1)), 'Yellow' if i else 'Rubber', .0015), f'Cable{i}_', 'Body')
        # battery clamps
        A(cutbox((.118, -.020, .345), (.040, .052, .062), .008, 'Hull', .003), 'ClampF_', 'Battery'); A(cutbox((.118, .150, .345), (.040, .052, .062), .008, 'Hull', .003), 'ClampH_', 'Battery'); A(box((.128, .064, .342), (.020, .080, .034), 'Steel', .003), 'BatteryLatch_', 'Latch_')
        # clamps: an arm with a hinge and two orange fingers above each other
        A(cutbox((.078, -.262, .130), (.070, .060, .076), .010, 'Carbon', .003), 'JawRoot_', 'Jaw_'); A(hull([(.050, -.27, .160), (.106, -.27, .160), (.050, -.27, .100), (.106, -.27, .100), (.054, -.345, .156), (.102, -.345, .156), (.054, -.345, .104), (.102, -.345, .104)], 'Hull', .003), 'JawArm_', 'Jaw_'); axle(u, (.078, -.325, .130), .022, .066, 'Steel', 'Jaw_', 'JawAxle_')
        A(hull([(.044, -.300, .196), (.112, -.300, .196), (.040, -.315, .152), (.116, -.315, .152), (.044, -.395, .200), (.110, -.395, .200), (.046, -.395, .150), (.108, -.395, .150), (.054, -.478, .186), (.100, -.478, .186), (.056, -.480, .152), (.098, -.480, .152)], 'Orange', .004), 'FingerUp_', 'JawUp_'); A(hull([(.046, -.312, .108), (.110, -.312, .108), (.046, -.318, .072), (.110, -.318, .072), (.046, -.395, .108), (.108, -.395, .108), (.050, -.395, .064), (.104, -.395, .064), (.056, -.476, .106), (.098, -.476, .106), (.058, -.470, .078), (.096, -.470, .078)], 'Orange', .004), 'FingerLow_', 'JawLow_')
        if D:
            for i in range(3): A(box((.078, -.405 - i * .024, .148), (.040, .012, .010), 'Carbon', 0), f'ToothUp{i}_', 'JawUp_'); A(box((.078, -.405 - i * .024, .111), (.040, .012, .010), 'Carbon', 0), f'ToothLow{i}_', 'JawLow_')
            A(box((.078, -.350, .199), (.034, .050, .008), 'Carbon', .001), 'FingerPad_', 'JawUp_')
        for n in 'FH': leg(n)
    def leg(n):
        a, b, c, d = P4[n]; g = -1 if n == 'F' else 1; o = (b - a).normalized(); x = V((-o.y, o.x, 0)).normalized()
        A(hull([a + V(q) for q in ((-.055, -.045, .035), (.045, -.040, .035), (-.055, .045, .035), (.045, .040, .035), (-.05, -.04, -.030), (.035, -.035, -.030), (-.05, .04, -.030), (.035, .035, -.030))], 'Hull', .004), f'HipBlock{n}_', 'Body')
        ax = lambda p, r, w, bn, nm, m='Steel': A(prism([(r * math.cos(math.tau * (i + .5) / 6), r * math.sin(math.tau * (i + .5) / 6)) for i in range(6)], p + x * w / 2, o * 1.0, V((0, 0, 1)), w, m, .002), nm, bn)
        ax(a, .030, .078, f'Hip{n}_', f'HipAxle{n}_'); A(beam(a, b, [(.02, .040, .044, .008), (.16, .054, .062, .012), (.80, .046, .052, .010), (.98, .034, .040, .008)], 'Hull', .003, across=x), f'Thigh{n}_', f'Hip{n}_')
        if D: A(beam(a, b, [(.18, .062, .020, .004, 0, -.034), (.72, .056, .018, .004, 0, -.028)], 'Steel', .002, across=x), f'ThighRod{n}_', f'Hip{n}_')
        ax(b, .027, .066, f'Knee{n}_', f'KneeAxle{n}_'); A(beam(b - (c - b) * .20, c, [(0, .034, .030, .008), (.16, .060, .062, .014), (.42, .066, .070, .016), (.84, .054, .056, .012), (1.0, .046, .046, .010)], 'Ceramic', .004, across=x), f'Shin{n}_', f'Knee{n}_')
        if D: A(beam(b + o * .020, c + o * .022, [(.10, .040, .020, .004), (.75, .032, .018, .004)], 'Hull', .002, across=x), f'ShinRidge{n}_', f'Knee{n}_')
        A(beam(c - (d - c) * .12, d, [(0, .054, .054, .012), (.30, .050, .052, .012), (1.0, .006, .006, .001)], 'Hull', .003, across=x), f'Spike{n}_', f'Tip{n}_')
    u.both(shell)
    # battery: a square box, its plate and the X are the weak point
    A(cutbox((0, .064, .338), (.215, .225, .050), .016, 'Carbon', .003), 'BatteryBox', 'Battery'); A(box((0, .064, .368), (.200, .210, .018), 'Steel', .003), 'BatteryLid', 'Battery')
    w = .020; X = lambda r: [(r * .72 - w, -r), (r, -r), (r, -r * .72 - w * .2), (w * 1.0, 0), (r, r * .72 + w * .2), (r, r), (r * .72 - w, r), (0, w * 1.15), (-(r * .72 - w), r), (-r, r), (-r, r * .72 + w * .2), (-w, 0), (-r, -r * .72 - w * .2), (-r, -r), (-(r * .72 - w), -r), (0, -w * 1.15)]
    A(flat([(x, y + .064) for x, y in X(.086)], .3765, .3895, 'Pale', 0), 'Cross', 'Battery', 1)
    A(cutbox((0, .235, .322), (.060, .110, .050), .010, 'Hull', .003), 'CableBox', 'Body')
    if D: # belly: crossed plates
        A(cutbox((0, .08, .152), (.13, .46, .016), .02, 'Hull', .003), 'BellyLong', 'Body'); A(cutbox((0, .08, .154), (.36, .16, .016), .02, 'Hull', .003), 'BellyWide', 'Body'); A(cutbox((0, .08, .147), (.09, .15, .012), .01, 'Steel', .002), 'BellyLock', 'Body')
def legs(): return [dict(name=f'foot{n}_{t}', bones=[f'{b}{n}_{t}' for b in ('Hip', 'Knee', 'Tip')], ball=(P4[n][3].x * s, P4[n][3].y, 0), heel=(P4[n][3].x * s, P4[n][3].y, 0)) for n in 'FH' for t, s in (('L', 1), ('R', -1))]
def clips(u):
    u.measure()
    def safe(p): # near the floor the clamps slide up along the nose
        p = dict(p)
        for _ in range(3):
            d = .006 - u.lowest(p, ['Jaw'])
            if d <= 0: break
            for t in 'LR': v = list((*p.get('Jaw_' + t, ()), *([0] * 6))[:6]); v[5] = min(.075, v[5] + d); v[0] -= 5; p['Jaw_' + t] = tuple(v)
        return p
    B = both; jaw = lambda out, gap: B(Jaw_=(0, 0, out), JawUp_=(-gap, 0, 0), JawLow_=(gap, 0, 0)); st = {'Body': (0, 0, 0, 0, 0, -.012), **B(footF_=(0, .02, 0), footH_=(0, -.02, 0)), **jaw(4, 3)}; G = lambda **k: safe({**st, **k})
    HIGH = ('footF_L', 'footF_R', 'footH_L', 'footH_R')
    def tap(f, at, n): k = clamp((f - at) / 8); return .035 * math.sin(math.pi * k) # one leg feels the floor
    def idle(q):
        o = {**st, 'Body': (1.5 * S(q), 1.2 * S(q - .2), 2 * S(q), .006 * S(q), .004 * S(q * 2), -.012 - .006 * C(q * 2)), 'Eye': (0, 0, 0, .006 * S(q), 0, 0), **B(Jaw_=(0, 0, 4 + 3 * S(q * 3)), JawUp_=(-3 - 3 * max(0, S(q * 4)), 0, 0), JawLow_=(3 + 3 * max(0, S(q * 4 - .1)), 0, 0)), 'Battery': (0, 0, 0, 0, 0, .002 * S(q * 2)), 'Hatch': (3 * max(0, S(q * 2)), 0, 0)}
        for n, a, y in (('footF_L', 18, .02), ('footH_R', 48, -.02), ('footF_R', 66, .02)): h = tap(q * 90, a, n); o[n] = (0, y - h * .4 * (1 if n[4] == 'F' else -1), h, h * 300)
        return o
    u.cyc('Idle', 90, idle)
    def trot(stride, duty, lift, lean, drop, bob, spread):
        def f(q):
            o = {**st}
            for n, h, y in (('footF_L', 0, .045), ('footH_R', 0, -.045), ('footF_R', .5, .045), ('footH_L', .5, -.045)): x = step(q + h, stride, duty, lift, 0, 0); s = 1 if n[-1] == 'L' else -1; o[n] = (s * spread * (1 if x[2] < .002 else 1 + x[2] * 3), x[1] + y, x[2], (18 if n[4] == 'F' else -18) * x[2] / lift, 0)
            b = C(2 * q - duty); w = C(q - duty / 2); o['Body'] = (lean + 1.5 * S(2 * q), 3 * w, 3.5 * S(q), .010 * w, 0, -.02 - drop - bob * b); o['Battery'] = (0, 0, 0, 0, 0, .0035 * max(0, b)); o['Hatch'] = (5 * max(0, b), 0, 0); o.update(jaw(5 + 3 * S(q * 2), 5 + 3 * S(q * 2 + .2))); return safe(o)
        return f
    u.cyc('Patrol', 18, trot(.42, .54, .070, 0, .004, .009, -.02)); u.cyc('Chase', 12, trot(.72, .34, .085, 5, .020, .014, -.01)); u.stride = dict(Patrol=.42, Chase=.72)
    look = lambda y, x=0, z=0: G(Body=(x, -y * .12, y * .55, 0, 0, z), Eye=(0, 0, 0, y * -.0004, 0, 0), **jaw(12, 12))
    u.seq('Investigate', 60, [(0, look(0)), (12, look(34, -7, .01)), (18, look(36, 6, -.02)), (36, look(-34, -7, .01)), (42, look(-36, 6, -.02)), (54, look(0, -12, .02)), (60, look(0))], loop=True, lag={'Jaw': 2}, over=lambda f: {**B(JawUp_=(-5 * abs(S(f / 12)), 0, 0), JawLow_=(5 * abs(S(f / 12)), 0, 0)), 'footF_L': (0, -tap(f, 20, 0) * .5, tap(f, 20, 0), 0), 'footF_R': (0, -tap(f, 44, 0) * .5, tap(f, 44, 0), 0)})
    u.seq('Alert', 12, [(0, G()), (3, G(Body=(-10, 0, 0, 0, .01, .01), Eye=(0, 0, 0, 0, -.006, .004)), 'o3'), (7, G(Body=(-15, 0, 0, 0, .03, .035), footF_L=(.015, -.02, .05, 16), footF_R=(-.015, -.02, .05, 16), **jaw(26, 24), Battery=(0, 0, 0, 0, 0, .012)), 'o'), (12, G(Body=(4, 0, 0, 0, 0, -.045), **jaw(12, 8)))])
    # Snap clamp: folds down to 0.23 m, jumps (the game lifts it 0.42 m on the way), closes on picture 21 to 23, lands and springs back
    low = lambda k, j: G(Body=(1 * k, 0, 0, 0, .05 * k, -.012 - .124 * k), Battery=(0, 0, 0, 0, 0, -.024 * k), footF_L=(-.03 * k, .06 * k + .02, 0), footF_R=(.03 * k, .06 * k + .02, 0), footH_L=(-.03 * k, -.07 * k - .02, 0), footH_R=(.03 * k, -.07 * k - .02, 0), **jaw(6 + 26 * k, 6 + 18 * k))
    push = G(Body=(-16, 0, 0, 0, -.05, .035), footF_L=(0, .10, .10, -20), footF_R=(0, .10, .10, -20), footH_L=(0, .02, 0, 0), footH_R=(0, .02, 0, 0), **jaw(38, 30)); air = G(Body=(-6, 0, 0, 0, 0, 0), footF_L=(.03, -.03, .09, 34), footF_R=(-.03, -.03, .09, 34), footH_L=(.03, .10, .05, -40), footH_R=(-.03, .10, .05, -40), **jaw(40, 32)); bite = G(Body=(16, 0, 0, 0, -.03, .01), footF_L=(.02, .05, .11, 10), footF_R=(-.02, .05, .11, 10), footH_L=(.02, .06, .10, -50), footH_R=(-.02, .06, .10, -50), Battery=(0, 0, 0, 0, 0, -.004), **jaw(-10, -9))
    land = G(Body=(7, 0, 0, 0, 0, -.105), footF_L=(.03, -.01, 0), footF_R=(-.03, -.01, 0), footH_L=(.03, 0, 0), footH_R=(-.03, 0, 0), **jaw(-9, -8)); back = G(Body=(-9, 0, 0, 0, .05, .01), footF_L=(0, .06, .05, 12), footF_R=(0, .06, .05, 12), footH_L=(0, .02, 0), footH_R=(0, .02, 0), **jaw(14, 14))
    u.seq('Action', 48, [(0, G()), (5, low(.6, .4)), (8, low(.75, .6)), (12, low(1, 1), 'o'), (14, low(1.05, 1)), (15, push, 'i'), (18, air, 'o'), (20, {**air, **jaw(44, 36)}), (22, bite, 'i'), (24, land, 'o'), (28, safe({**land, 'Body': (3, 0, 0, 0, 0, -.06)})), (32, back, 'o'), (37, G(Body=(4, 0, 0, 0, .02, -.05), **jaw(2, 2)), 'i'), (48, G())], over=lambda f: {'Body': (0, 1.2 * S(f * .27), 0, 0, 0, 0)} if 8 < f < 14 else {}); u.event('Action', Warn=0, Flash=[4, 10], Lock=15, ActiveOn=15, Contact=21, Closed=23, ActiveOff=24, Ready=48)
    u.seq('Hit', 6, [(0, {}), (2, {'Body': (-6, 5, 5, 0, .02, -.03), 'Battery': (0, 0, 0, 0, 0, .008), **B(Jaw_=(0, 0, 12), JawUp_=(-12, 0, 0))}, 'o3'), (6, {})])
    dz = G(Body=(6, 12, 10, .03, 0, -.075), footF_L=(.03, .02, 0), footH_R=(-.03, .03, .04, -14), **jaw(20, 4))
    u.seq('Stagger', 18, [(0, G()), (3, G(Body=(-16, -10, -10, 0, .05, .015), footF_L=(.01, -.03, .08, 24), footF_R=(0, 0, .05, 16), **jaw(34, 26)), 'o3'), (9, dz), (13, G(Body=(-2, -7, -4, -.02, 0, -.05), footH_L=(.02, 0, .03, -10), **jaw(4, 12))), (18, G())], lag={'Jaw': 1})
    lim = G(Body=(5, 9, 0, .02, 0, -.10), footF_L=(.03, .02, 0), footH_L=(.03, 0, 0), footF_R=(-.01, .04, 0), **jaw(22, 2))
    def shake(f): j = 1 if f % 20 < 6 else .12; return {'Body': (2 * j * S(f / 5), 2 * j * S(f / 4), 1.5 * S(f / 60), 0, 0, .008 * S(f / 30)), 'footH_R': (0, 0, .03 * j * abs(S(f / 10)), 0), 'Jaw_L': (0, 0, 9 * j * S(f / 5)), 'Jaw_R': (0, 0, 7 * j * S(f / 4)), 'JawUp_L': (-12 * j * abs(S(f / 5)), 0, 0), 'Battery': (0, 0, 0, 0, 0, .004 * j * abs(S(f / 5)))}
    u.seq('Disabled', 60, [(0, lim), (60, lim)], loop=True, over=shake)
    # running down: the legs fold in as opposite pairs. Death: flipped on its back, the legs curl
    fold = lambda a, b, z, **k: G(Body=(0, k.get('y', 0), 0, 0, 0, z), footF_L=(-.10 * a, .10 * a + .02, .015 * a, 0), footH_R=(.10 * a, -.10 * a - .02, .015 * a, 0), footF_R=(.10 * b, .10 * b + .02, .015 * b, 0), footH_L=(-.10 * b, -.10 * b - .02, .015 * b, 0), **jaw(4 + 8 * a, 8 * (1 - b)))
    u.seq('Shutdown', 45, [(0, G()), (5, G(Body=(-4, 0, 0, 0, 0, .012), **jaw(16, 14)), 'o'), (16, fold(1, 0, -.065, y=5), 'i'), (19, fold(1, 0, -.055, y=5), 'o'), (28, fold(1, 1, -.126), 'i'), (31, fold(1, 1, -.118), 'o'), (35, fold(1, 1, -.127), 'i'), (39, safe({**fold(1, 1, -.127), 'Eye': (0, 0, 0, 0, .004, 0), **jaw(-6, -4)})), (45, safe({**fold(1, 1, -.127), 'Eye': (0, 0, 0, 0, .004, 0), **jaw(-6, -4)}))])
    LG = lambda up, i: dict(footF_L=(-.07 * i, .06 * i, up, 0), footF_R=(.07 * i, .06 * i, up, 0), footH_L=(-.07 * i, -.06 * i, up, 0), footH_R=(.07 * i, -.06 * i, up, 0)); H = ['Body', 'Battery']
    def curl(a, b, j): return {**B(HipF_=(0, 0, 0)), **jaw(j, j)}
    def flip(roll, z, y=.10, tz=0): return G(Body=(0, roll, tz, .10, y, z), **jaw(18, 20))
    def onback(roll, tz, k): # feet in the frame of the rolled body, so that the legs curl over the belly
        p = u.drop(flip(roll, 0, .16, tz), H); D = u.solve({'Body': p['Body']})['Body']; o = dict(p)
        for n in 'FH':
            for t, s in (('L', 1), ('R', -1)): c = P4[n][2]; r = V((c.x * s, c.y, c.z)); w = D @ V((c.x * s * (1 - .30 * k), .08 + (c.y - .08) * (1 - .30 * k), c.z - .10 * k + .03)); d = w - r; o[f'foot{n}_{t}'] = (d.x, d.y, d.z); m = D.to_3x3(); o[f'foot{n}_{t}.pole'] = tuple((m @ V((0, 0, 1))) * 2)
        return o
    down, curled = onback(172, 24, .3), onback(178, 30, 1); mid = onback(95, 12, 0); mid['Body'] = (*mid['Body'][:5], .16); up = lambda p, z: {a: ((*v[:5], v[5] + z) if a == 'Body' else (v[0], v[1], v[2] + z, *v[3:]) if a.startswith('foot') and not a.endswith('pole') else v) for a, v in p.items()}
    mid = up(onback(95, 12, 0), .14)
    u.seq('Death', 45, [(0, G()), (3, G(Body=(-12, 24, 6, .02, .04, .05), footF_L=(0, -.02, .10, 20), footH_L=(0, 0, .08, -14), **jaw(36, 28)), 'o3'), (9, mid, 'l'), (18, down, 'i'), (21, up(down, .045), 'o'), (25, down, 'i'), (39, curled, 'io'), (45, curled)], over=lambda f: {n: (0, 0, .012 * S(f / 5) * clamp((34 - f) / 10)) for n in HIGH} if f > 18 else {})
VIEW = dict(target=(0, .0, .19), size=1.45, res=(700, 480))
SHEET = [('Idle', 0), ('Patrol', 0), ('Patrol', 5), ('Chase', 2), ('Investigate', 14), ('Alert', 7), ('Action', 12), ('Action', 15), ('Action', 18), ('Action', 22), ('Action', 26), ('Disabled', 8), ('Shutdown', 16), ('Shutdown', 45), ('Death', 9), ('Death', 45)]
WIDE = 1.35; LOOK = (0, 0, .2); ANGLE = (34, 22)
