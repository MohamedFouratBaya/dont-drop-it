# E10 Veil: a hanging jammer. An ivory crown with a red slit, an open frame below it, a violet relay in the gap and three unequal fins that slide on their own rails.
from unit import *
ALT = 1.45; FX = .148; FINS = dict(FinC=(0, -.020, -.040, -.470), FinL=(FX, -.040, .060, -.235), FinR=(-FX, -.040, .060, -.310))
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .1)), Body=('Root', (0, 0, .20), (0, 0, .30)), Crown=('Body', (0, 0, .30), (0, 0, .42)), Lens=('Crown', (0, -.275, .245), (0, -.32, .245)), Relay=('Body', (0, -.02, .060), (0, -.02, .12)))
    for t, s in (('L', 1), ('R', -1)): B['Post_' + t] = ('Crown', (.352 * s, .06, .30), (.352 * s, .06, .44)); B['Pod_' + t] = ('Body', (.345 * s, -.04, .25), (.40 * s, -.04, .25)); B['Rail_' + t] = ('Body', (.10 * s, -.04, .085), (.20 * s, -.04, .085))
    B['RailC'] = ('Body', (0, -.02, .02), (0, -.02, -.02))
    for n, (x, y, z1, z0) in FINS.items(): B[n] = ('RailC' if n == 'FinC' else 'Rail_' + n[-1], (x, y, z1), (x, y, z1 - .1))
    B['Keel'] = ('Body', (0, .20, .26), (0, .20, .10)); B['Sensor'] = ('Crown', (0, -.29, .245), (0, -.34, .245)); B['Weak'] = ('Relay', (0, -.02, .06), (0, -.07, .06)); B['ToolTip'] = ('FinC', (0, -.02, -.47), (0, -.02, -.52)); B['GroundFX'] = ('Root', (0, 0, -.4), (0, 0, -.5)); return B
def build(u):
    A = u.add; D = not u.lite
    # crown: a bent ivory band in front, a cross of plates on top
    o = A(hull(sym((.128, -.245, .362), (.128, -.290, .345), (.128, -.292, .285), (.120, -.200, .362), (.120, -.20, .285)), 'Worn', .005), 'BandFront', 'Crown')
    def band(s):
        A(hull([(.128, -.246, .362), (.128, -.290, .345), (.128, -.292, .285), (.128, -.200, .362), (.128, -.200, .285), (.205, -.215, .440), (.205, -.250, .420), (.205, -.252, .345), (.205, -.16, .440), (.205, -.16, .345)], 'Worn', .005), 'BandBend_', 'Crown'); o = A(hull([(.205, -.216, .440), (.205, -.250, .420), (.205, -.252, .345), (.205, -.150, .440), (.205, -.150, .345), (.338, -.120, .466), (.338, -.150, .448), (.338, -.150, .380), (.338, -.050, .466), (.338, -.050, .380)], 'Worn', .005), 'BandArm_', 'Crown')
        s < 0 and u.mark(o, (.27, -.4, .400), (.0, 1, 0), (0, 0, 1), word(u.id, .036), 'Mark', 'Id_', 'Crown')
        A(hull([(.125, -.060, .440), (.125, .120, .440), (.335, -.050, .462), (.335, .075, .462), (.125, -.060, .410), (.125, .120, .410), (.335, -.050, .425), (.335, .075, .425)], 'Worn', .005), 'CrownSide_', 'Crown'); A(hull([(.125, .115, .437), (.125, .190, .437), (.330, .070, .455), (.125, .115, .412), (.125, .190, .412), (.330, .070, .430)], 'Worn', .004), 'Gusset_', 'Crown')
        A(beam((.070, .030, .418), (.345, .040, .432), [(0, .050, .030, .006), (1, .044, .030, .006)], 'Hull', .003, across=(0, 1, 0)), 'CrownRib_', 'Crown'); A(cutbox((.352, .060, .385), (.030, .056, .170), .008, 'Hull', .003), 'PostBox_', 'Post_'); D and A(box((.352, .060, .466), (.018, .036, .010), 'Steel', 0), 'PostCap_', 'Post_')
        # side pods with hazard stripes on an open frame
        o = A(hull([(.350, -.135, .335), (.350, .050, .335), (.400, -.125, .325), (.400, .040, .325), (.350, -.135, .170), (.350, .050, .170), (.405, -.125, .185), (.405, .040, .185)], 'Worn', .005), 'PodPlate_', 'Pod_'); u.hazard(o, (.6, -.042, .255), (-1, 0, 0), (0, 0, 1), .125, .110, 3, 'HazPod_', 'Pod_', 1.0, base=False, fill=.48); u.hazard(o, (.376, -.4, .255), (0, 1, 0), (0, 0, 1), .040, .110, 3, 'HazPodF_', 'Pod_', 1.0, base=False, fill=.48)
        R = lambda a, b, n, w=.036, t=.044: A(beam(a, b, [(0, w, t, .007), (1, w, t, .007)], 'Hull', .003, across=(0, 1, 0)), n, 'Body')
        R((.352, -.150, .400), (.352, -.150, .165), 'FrameA_'); R((.352, .165, .400), (.352, .165, .165), 'FrameB_'); R((.360, -.150, .175), (.285, -.150, .025), 'FrameC_'); R((.360, .165, .175), (.285, .165, .025), 'FrameD_'); R((.300, -.150, .028), (.085, -.150, .115), 'FrameE_'); R((.300, .165, .028), (.075, .165, .115), 'FrameF_'); A(beam((.352, -.165, .385), (.352, .180, .385), [(0, .036, .036, .007), (1, .036, .036, .007)], 'Hull', .003), 'FrameG_', 'Body'); A(beam((.288, -.165, .030), (.288, .180, .030), [(0, .034, .040, .007), (1, .034, .040, .007)], 'Hull', .003), 'FrameH_', 'Body')
        A(beam((.350, -.160, .385), (.110, -.215, .300), [(0, .036, .034, .007), (1, .036, .034, .007)], 'Hull', .003, across=(0, 1, 0)), 'FrameI_', 'Body'); A(beam((.350, .175, .385), (.075, .235, .300), [(0, .036, .034, .007), (1, .036, .034, .007)], 'Hull', .003, across=(0, 1, 0)), 'FrameJ_', 'Body')
        if D:
            for i, p in enumerate(((.352, -.150, .165), (.352, .165, .165), (.288, -.150, .028), (.288, .165, .028))): A(cutbox(p, (.046, .054, .046), .010, 'Steel', .003), f'Knot{i}_', 'Body')
        # rail for the outer fin: a beam below the frame with a sledge on it
        A(box((.215, -.040, .092), (.330, .020, .026), 'SteelEdge', .002), 'RailBar_', 'Body'); A(cutbox((FX, -.040, .092), (.060, .060, .050), .010, 'Steel', .003), 'Sledge_', 'Rail_')
    u.both(band)
    A(hull(sym((.110, -.284, .286), (.110, -.215, .286), (.090, -.270, .215), (.090, -.215, .215)), 'Hull', .004), 'SlitHousing', 'Crown'); A(box((0, -.282, .251), (.166, .014, .040), 'Rubber', .001), 'SlitBed', 'Crown'); A(box((0, -.288, .251), (.150, .010, .012), 'Sensor', 0), 'Slit', 'Crown', 5); A(box((0, -.291, .251), (.044, .012, .022), 'Sensor', 0), 'Eye', 'Lens', 0)
    o = A(hull(sym((.075, -.245, .425), (.075, -.060, .440), (.075, -.255, .360), (.075, -.060, .400), (.075, -.24, .36)), 'Worn', .004), 'CrownFront', 'Crown'); u.hazard(o, (0, -.21, .6), (0, 0, -1), (0, 1, 0), .110, .050, 3, 'HazTop', 'Crown', 1.0, base=False); o = A(hull(sym((.070, .120, .440), (.070, .262, .425), (.070, .120, .400), (.070, .268, .350)), 'Worn', .004), 'CrownBack', 'Crown'); u.hazard(o, (0, .215, .6), (0, 0, -1), (0, 1, 0), .105, .050, 3, 'HazTopB', 'Crown', 1.0, base=False)
    A(cutbox((0, .030, .435), (.150, .180, .070), .024, 'Hull', .005), 'Cap', 'Crown')
    if D:
        for a in (.785, -.785): A(box((0, .030, .469), (.150, .014, .006), 'Carbon', 0, rot=(0, 0, a)), f'CapCross{a}', 'Crown')
    A(hull(sym((.066, -.075, .405), (.066, .125, .405), (.066, -.075, .200), (.066, .125, .200), (.046, -.055, .165), (.046, .100, .165)), 'Hull', .005), 'Column', 'Body'); A(beam((0, -.215, .270), (0, -.06, .270), [(0, .120, .046, .010), (1, .100, .046, .010)], 'Hull', .003), 'ColumnArm', 'Body')
    A(hull(sym((.064, .150, .390), (.064, .245, .390), (.064, .150, .130), (.064, .250, .130), (.050, .160, .060), (.050, .235, .060)), 'Hull', .005), 'KeelBox', 'Keel'); D and A(cutbox((0, .250, .270), (.090, .012, .110), .012, 'Carbon', .002, axis=1), 'KeelHatch', 'Keel'); A(box((0, .135, .270), (.090, .060, .060), 'Hull', .003), 'KeelArm', 'Body')
    # the relay: a cut violet block between two rods, open on all sides
    A(hull([(0, -.020, .128), (.034, -.020, .062), (-.034, -.020, .062), (0, -.054, .062), (0, .014, .062), (.024, -.044, .062), (-.024, .004, .062), (.024, .004, .062), (-.024, -.044, .062), (0, -.020, .000)], 'Violet', .001), 'RelayCut', 'Relay', 1)
    for s in (1, -1): A(box((s * .058, -.020, .072), (.012, .022, .200), 'SteelEdge', .002), f'RelayRod{s}', 'Body'); D and A(cutbox((s * .046, -.020, .062), (.020, .016, .016), .004, 'Steel', .001), f'RelayPin{s}', 'Relay')
    A(cutbox((0, -.020, -.028), (.146, .062, .034), .010, 'Steel', .003), 'SledgeC', 'RailC')
    for i, (n, (x, y, z1, z0)) in enumerate(FINS.items()):
        w, d = (.062, .052) if n == 'FinC' else (.056, .048); A(hull([(x + a * w, y + b * d, z) for a, b, z in ((-1, -1, z1), (1, -1, z1), (-1, 1, z1), (1, 1, z1), (-1, -1, z0 + .028), (1, -1, z0 + .028), (-1, 1, z0 + (.05 if n == 'FinC' else .0)), (1, 1, z0 + (.05 if n == 'FinC' else .0)), (0, -1, z0))], 'Hull', .005), n + 'Plate', n)
        A(box((x, y - d - .001, (z1 + z0) / 2 - .004), (.020, .008, (z1 - z0) * .90), 'Rubber', 0), n + 'Groove', n); A(box((x, y - d - .004, (z1 + z0) / 2 - .004), (.009, .008, (z1 - z0) * .86), 'Violet', 0), n + 'Strip', n, 2 + i); A(box((x, y + d + .002, (z1 + z0) / 2), (.007, .008, (z1 - z0) * .6), 'VioletDeep', 0), n + 'StripB', n, 2 + i)
        if D:
            for k in (.33, .66): z = z1 + (z0 - z1) * k; A(box((x, y + .002, z), (w * 2 + .004, d * 2 - .012, .006), 'Carbon', 0), f'{n}Seam{k}', n)
            A(cutbox((x, y + d, z1 - .045), (w * 1.1, .016, .050), .008, 'Steel', .002, axis=1), n + 'Clip', n)
def clips(u):
    u.measure(); B = both; u.stride = dict(Patrol=5.4, Chase=5.4)
    fins = lambda c=0, l=0, r=0, sp=0, a=0, x=0: {'FinC': (x, 0, 0, 0, 0, c), 'FinL': (x, -a, 0, 0, 0, l), 'FinR': (x, a, 0, 0, 0, r), 'Rail_L': (0, 0, 0, sp, 0, 0), 'Rail_R': (0, 0, 0, -sp, 0, 0)}
    st = lambda **k: {'Body': (0, 0, 0), 'Crown': (0, 0, 0), 'Lens': (0, 0, 0), 'Relay': (0, 0, 0), 'Keel': (0, 0, 0), 'RailC': (0, 0, 0), **B(Post_=(0, 0, 0), Pod_=(0, 0, 0)), **fins(), **k}
    # drifts like something hung from a thread: the fins rise and sink one after another
    def drift(q, lean=0, k=1.0): w = lambda i: .035 * S(q - i / 9) * k; return {**st(), 'Body': (lean + 2.5 * S(q), 3 * S(q - .2), 5 * S(q), .02 * S(q), 0, .04 * S(q * 2)), 'Crown': (0, 0, 7 * S(q - .1)), 'Lens': (0, 0, 0, .045 * S(q * 2), 0, 0), 'Relay': (0, 0, 360 * q), **fins(w(0) - .01, w(1), w(2), .012 * S(q), 3 * S(q - .15) + 2, -lean * .7 + 5 * S(q - .25)), 'Keel': (3 * S(q - .3), 0, 0), 'RailC': (0, 0, 2 * S(q))}
    u.cyc('Idle', 90, drift); u.cyc('Patrol', 90, lambda q: drift(q, 7, 1.0)); u.cyc('Chase', 90, lambda q: drift(q, 12, 1.0))
    bank = lambda q: {**drift(q, 4), 'Body': (4, -13 + S(q), 5, 0, 0, .012 * S(q)), **fins(0, .02, -.02, .02, 0, 0), 'FinC': (0, 11, 0), 'FinL': (0, 9, 0, 0, 0, .02), 'FinR': (0, 14, 0, 0, 0, -.02)}
    u.cyc('BankL', 90, lambda q: mir(bank(q))); u.cyc('BankR', 90, bank); spin = lambda f, n: {'Relay': (0, 0, 360 * f / n)}
    look = lambda y, z=0: st(Body=(6, 0, y * .35, 0, 0, z), Crown=(6, 0, y * .6), Lens=(0, 0, 0, .05 if y > 5 else -.05 if y < -5 else 0, 0, 0), **fins(.02, -.01, .01, .02, 5, -5), RailC=(0, 0, y * .1))
    u.seq('Investigate', 60, [(0, look(0)), (12, look(46, -.05)), (18, look(50)), (36, look(-46, -.05)), (42, look(-50)), (54, look(0, .03)), (60, look(0))], loop=True, lag={'FinL': 4, 'FinR': 6, 'FinC': 5, 'RailC': 3}, over=lambda f: spin(f, 60))
    u.seq('Alert', 12, [(0, st()), (3, st(Body=(3, 0, 0, 0, 0, -.03), **fins(.05, .05, .05, -.01, -2)), 'o3'), (7, st(Body=(-9, 0, 0, 0, .03, .05), Crown=(-5, 0, 0, 0, 0, .025), **fins(-.05, -.04, -.06, .07, 15, 8), **B(Post_=(0, 0, 0, 0, 0, .05), Pod_=(0, 0, 0, .025, 0, 0))), 'o'), (12, st(Body=(3, 0, 0), **fins(.0, 0, 0, .01, 3)))], over=lambda f: spin(f, 12))
    # Static curtain: the outer fins ride out .18 m and lean, the relay speeds up, everything hums; then the fins hang limp until it is cooled
    wide = st(Body=(-4, 0, 0, 0, .02, .02), Crown=(-3, 0, 0, 0, 0, .030), **fins(-.045, -.03, -.03, .18, 27, 0), **B(Post_=(0, 0, 0, 0, 0, .06), Pod_=(0, 0, 0, .03, 0, 0)), Keel=(-10, 0, 0)); limp = st(Body=(7, 0, 0, 0, 0, -.06), Crown=(8, 0, 0, 0, 0, -.004), **fins(-.07, -.06, -.07, .015, -3, 4), Keel=(8, 0, 0))
    def hum(f): k = 1 if 30 <= f < 120 else 0; r = f * f / 60 if f < 30 else 15 + (f - 30) if f < 120 else 105 + (f - 120) - (f - 120) ** 2 / 90; return {'Relay': (0, 0, 360 * round(105 + 45 - 22.5) / 128 * r / 1), 'FinL': (0, 1.6 * k * S(f / 5), 0, 0, 0, .006 * k * S(f / 9)), 'FinR': (0, 1.6 * k * S(f / 5 + .3), 0, 0, 0, .006 * k * S(f / 9 + .3)), 'FinC': (1.5 * k * S(f / 6), 0, 0, 0, 0, .010 * k * S(f / 9 + .6)), 'Body': (.8 * k * S(f / 45), 1.2 * k * S(f / 30), 0, 0, 0, .015 * k * S(f / 45)), 'Lens': (0, 0, 0, .05 * k * S(f / 22.5), 0, 0)}
    u.seq('Action', 165, [(0, st()), (7, st(Body=(4, 0, 0, 0, 0, -.04), **fins(.05, .05, .05, -.012, -3)), 'io'), (16, st(Body=(-3, 0, 0, 0, .01, 0), **fins(-.02, -.03, .02, .13, 12), **B(Pod_=(0, 0, 0, .02, 0, 0))), 'o'), (22, {**wide, **fins(-.05, -.03, -.03, .19, 32)}, 'o'), (27, wide), (30, wide), (120, wide), (124, {**wide, **fins(-.02, 0, .01, .16, 10), 'Crown': (0, 0, 0)}, 'i'), (131, limp, 'o'), (137, {**limp, **fins(-.055, -.03, -.05, .02, 3, -3)}), (150, {**limp, 'Body': (4, 0, 0, 0, 0, -.045)}), (165, st())], over=hum); u.event('Action', Warn=0, Lock=30, ActiveOn=30, ActiveOff=120, Ready=165)
    u.seq('Hit', 6, [(0, {}), (2, {'Body': (-8, 9, 8, .02, .035, .01), 'Crown': (-4, 0, 8), 'FinL': (16, 0, 0), 'FinR': (12, 6, 0), 'FinC': (18, 0, 0), 'Keel': (10, 0, 0)}, 'o3'), (6, {})])
    u.seq('Stagger', 18, [(0, st()), (3, st(Body=(-18, -14, -10, 0, .08, .03), Crown=(-8, 0, -12, 0, 0, .04), FinL=(34, -16, 0), FinR=(26, 14, 0), FinC=(38, 0, 0), Keel=(20, 0, 0), **B(Post_=(0, 0, 0, 0, 0, .05), Pod_=(0, 0, 0, .04, 0, 0))), 'o3'), (8, st(Body=(13, 17, 12, .03, .03, -.14), Crown=(8, 0, 14), FinL=(-22, -20, 0, 0, 0, -.05), FinR=(-18, -10, 0), FinC=(-26, -14, 0, 0, 0, -.04), Keel=(-10, 0, 0))), (13, st(Body=(-5, -8, -4, 0, .01, -.06), FinL=(10, 8, 0), FinR=(8, 8, 0), FinC=(12, 8, 0))), (18, st())], lag={'Fin': 1}, over=lambda f: spin(f, 18))
    sag = st(Body=(9, 10, 0, 0, 0, -.10), Crown=(5, 0, 8), FinL=(-6, -10, 0, 0, 0, -.07), FinR=(-6, -10, 0, 0, 0, -.06), FinC=(-8, -10, 0, 0, 0, -.05))
    def flick(f): j = 1 if f % 20 < 6 else .15; return {'Body': (2 * S(f / 30), 4 * S(f / 60), 5 * S(f / 60), 0, 0, .04 * S(f / 30)), 'FinL': (7 * j * S(f / 5), 0, 0, 0, 0, .025 * j * abs(S(f / 5))), 'FinR': (6 * j * S(f / 4), 0, 0, 0, 0, .02 * j * abs(S(f / 4))), 'FinC': (5 * j * S(f / 6), 0, 0, 0, 0, .02 * j * abs(S(f / 6))), 'Lens': (0, 0, 0, .05 * S(f / 6), 0, 0), 'Post_L': (0, 0, 0, 0, 0, .04 * j * abs(S(f / 5)))}
    u.seq('Disabled', 60, [(0, sag), (60, sag)], loop=True, over=flick)
    # the fins let go one by one and fall for real, then the crown comes down
    BODY = ['Body', 'Crown', 'Relay', 'Keel', 'Pod', 'Post', 'Rail']
    def falling(name, N, body, parts): # body(f): a pose. parts: bone: (lets go, lands, place on the floor (x, y), lying angle, bounce)
        cache = {}
        def start(n, r):
            if n not in cache: D = u.solve(body(r)); m = D[n] @ TR(u.rest[n]); e = m.to_euler('XYZ'); cache[n] = (m.to_translation(), tuple(math.degrees(a) for a in e))
            return cache[n]
        def at(f):
            p = dict(body(f))
            for n, (r, l, (x, y), ang, hop) in parts.items():
                if f <= r: continue
                a, e = start(n, r); flat = V((x, y, -ALT + .058)); k = clamp((f - r) / (l - r)); q = a.lerp(flat, k); q.z = a.z + (flat.z - a.z) * k * k; t = f - l; turn = k
                if t > 0: h = max(0, S(clamp(t / 6) / 2)) * hop; q = flat + V((0, 0, h)); s = 1 + .0 * t
                p = u.place(p, n, q, tuple(e[i] + (ang[i] - e[i]) * turn + (6 * S(clamp(t / 6) / 2) if t > 0 and i == 0 else 0) for i in range(3)))
            return p
        u.clips[name] = (N, lambda i: {a: tuple((*v, *([0] * 6))[:6]) for a, v in at(i).items()}, False)
    def track(keys): # the body on its own, eased like every other clip
        u.seq('tmp', keys[-1][0], keys); f = u.clips.pop('tmp')[1]; return f
    land = lambda p: u.drop(p, BODY); up = lambda p, z: {**p, 'Body': (*p['Body'][:5], p['Body'][5] + z)}
    d1 = land(st(Body=(8, 14, 10, .0, .03, -1.45), Crown=(0, 0, 4))); d2 = land(st(Body=(3, 4, 14, 0, .04, -1.45), Crown=(3, 0, 6, 0, 0, -.010))); d3 = land(st(Body=(2, 9, 16, 0, .05, -1.45), Crown=(4, 0, 6, 0, 0, -.012), Keel=(6, 0, 0)))
    falling('Shutdown', 45, track([(0, st()), (4, st(Body=(-4, 3, 0, 0, .01, .02), **fins(.02, .02, .02, .02, 4)), 'o'), (8, st(Body=(3, -7, 3, 0, 0, -.03))), (13, st(Body=(2, 8, 5, 0, .01, -.05))), (18, st(Body=(-3, 2, 7, 0, .02, -.04))), (22, st(Body=(3, -4, 8, 0, .02, -.08)), 'o'), (32, d1, 'i'), (35, up(d2, .05), 'o'), (39, d3, 'i'), (45, d3)]), dict(FinL=(6, 19, (.52, -.12), (88, 0, 62), .05), FinR=(11, 24, (-.50, -.20), (92, 0, -40), .05), FinC=(16, 27, (.10, -.62), (90, 0, 14), .04)))
    b1 = land(st(Body=(160, 14, 60, .05, .30, -1.45), Crown=(10, 0, 0, 0, 0, .02), Keel=(20, 0, 0))); b2 = land(st(Body=(176, -8, 84, .08, .40, -1.45), Crown=(4, 6, 0, 0, 0, .03), Keel=(30, 0, 0), **B(Pod_=(0, 0, 0, .03, 0, 0))))
    falling('Death', 45, track([(0, st()), (3, st(Body=(-20, 10, -12, 0, .10, .05), Crown=(-10, 8, -10, 0, 0, .06), Keel=(24, 0, 0), **B(Pod_=(0, 0, 0, .05, 0, 0), Post_=(0, 0, 0, 0, 0, .07))), 'o3'), (10, st(Body=(40, -14, 14, .02, .18, -.10), Crown=(6, 0, 0, 0, 0, .02)), 'l'), (23, b1, 'i'), (27, up(b2, .08), 'o'), (32, b2, 'i'), (45, b2)]), dict(FinL=(3, 14, (.78, .10), (92, 0, 130), .10), FinR=(3, 16, (-.74, -.25), (88, 0, -75), .09), FinC=(5, 18, (.05, -.80), (90, 0, 200), .10)))
VIEW = dict(target=(0, 0, 0), size=1.16, res=(560, 620))
LOOK = (0, -.05, -.60); WIDE = 2.2; ANGLE = (30, 10)
SHEET = [('Idle', 0), ('Idle', 25), ('Patrol', 30), ('BankL', 5), ('Investigate', 14), ('Alert', 7), ('Action', 16), ('Action', 60), ('Action', 131), ('Stagger', 3), ('Stagger', 8), ('Shutdown', 14), ('Shutdown', 25), ('Shutdown', 45), ('Death', 10), ('Death', 45)]
