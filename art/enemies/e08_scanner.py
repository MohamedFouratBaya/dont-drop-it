# E08 Scanner: a broad, thin flying wing with a red slit in the nose and a tilting box underneath that holds a cut red lens. It is measured from the middle of its hull.
from unit import *
ALT = 1.65
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .1)), Body=('Root', (0, 0, 0), (0, 0, .1)), Hatch=('Body', (0, .17, .118), (0, .10, .128)), Mount=('Body', (0, -.03, -.062), (0, -.03, -.09)), Pod=('Mount', (0, -.005, -.092), (0, -.12, -.12)), LidU=('Pod', (0, -.150, -.062), (0, -.17, -.062)), LidD=('Pod', (0, -.150, -.162), (0, -.17, -.162)), Lens=('Pod', (0, -.13, -.112), (0, -.17, -.112)))
    for t, s in (('L', 1), ('R', -1)): B.update({'Wing_' + t: ('Body', (.150 * s, 0, .005), (.25 * s, 0, .005)), 'Tip_' + t: ('Wing_' + t, (.385 * s, .0, .002), (.5 * s, .0, .002)), 'Flap_' + t: ('Wing_' + t, (.26 * s, .125, .008), (.26 * s, .19, .008)), 'Vane_' + t: ('Body', (.09 * s, .245, .02), (.09 * s, .29, .02))})
    B['Sensor'] = ('Body', (0, -.31, -.012), (0, -.35, -.012)); B['Weak'] = ('Pod', (0, -.165, -.112), (0, -.2, -.112)); B['ToolTip'] = ('Pod', (0, -.17, -.112), (0, -.21, -.112)); B['GroundFX'] = ('Root', (0, 0, -.16), (0, 0, -.12)); return B
def wing(x): # the wing's cross section at x: front, back, top, bottom
    k = max(0, (x - .15) / .47); return -.225 + .085 * k, .215 - .275 * k ** .9, .052 - .044 * k, -.038 + .032 * k
def slab(a, b, front=0.0, back=1.0): # a piece of the wing between two distances and two shares of its depth
    P = []
    for x in (a, b):
        f, r, t, d = wing(x); y0, y1 = f + (r - f) * front, f + (r - f) * back; m = lambda y: 1 - abs((y - f) / (r - f) - .42) * (1.25 if y > f + .42 * (r - f) else 1.9); kink = f + (r - f) * .42; ys = [y0, y1] + ([kink] if y0 < kink < y1 else [])
        for y in ys: h = max(.09, m(y)); P += [(x, y, t * h), (x, y, d * h)]
    return P
def build(u):
    A = u.add; D = not u.lite
    # hull: a graphite tub, an ivory back, a nose frame around the red slit
    A(hull(sym((.150, -.215, .028), (.150, .205, .028), (.150, -.215, -.036), (.150, .205, -.036), (.095, -.235, -.066), (.095, .235, -.066), (.110, .250, .030), (.11, -.24, .03)), 'Hull', .005), 'Tub', 'Body')
    A(hull(sym((.112, -.245, .034), (.118, .205, .034), (.070, -.150, .092), (.066, .150, .118), (.086, .228, .046), (.058, .205, .108), (.082, -.250, .040)), 'Ceramic', .006).line((0, .028, 0), (0, 1, 0)).line((0, .0, 0), (0, 1, 0)).line((0, -.135, 0), (0, 1, 0)).line((.055, 0, 0), (1, 0, 0)).line((-.055, 0, 0), (1, 0, 0)), 'Back', 'Body'); back = u.last
    A(hull(sym((.052, .035, .120), (.044, .060, .135), (.044, .155, .135), (.052, .185, .117), (.062, .035, .098), (.062, .19, .100)), 'Ceramic', .004), 'Hatch', 'Hatch')
    if D:
        for s in (1, -1): A(box((s * .0655, -.045, .099), (.005, .17, .008), 'Worn', .001, rot=(.09, 0, 0)), f'BackRail{s}', 'Body')
        A(box((0, .11, .137), (.05, .055, .006), 'Carbon', .001), 'HatchPanel', 'Hatch')
    A(hull(sym((.142, -.235, .034), (.142, -.235, -.052), (.128, -.300, .020), (.128, -.300, -.044), (.112, -.235, .040), (.112, -.235, -.060)), 'Hull', .005).inset('Carbon', lambda c, n: n.y < -.9, .011, .016), 'Nose', 'Body'); nose = u.last
    A(box((0, -.293, -.012), (.205, .010, .012), 'Sensor', 0), 'Slit', 'Body', 0)
    for s in (-1, 1): A(box((0, -.2935, -.012 + s * .0135), (.222, .012, .006), 'Steel', .001), f'SlitRail{s}', 'Body')
    u.mark(back, (0, -.045, .2), (0, 0, -1), (0, 1, 0), word('E08', .070), 'Mark', 'Id', 'Body'); u.mark(back, (0, -.105, .2), (0, 0, -1), (0, 1, 0), word('SCANNER', .019), 'Mark', 'IdName', 'Body'); u.hazard(back, (0, -.180, .2), (0, 0, -1), (0, 1, 0), .11, .018, 6, 'HazBack', 'Body')
    # the back end: three outlets with moving vanes
    A(box((0, .238, .010), (.082, .040, .044), 'Hull', .004).inset('Carbon', lambda c, n: n.y > .9, .006, .018), 'OutMid', 'Body')
    if D: [A(box((0, .247, .010 + q * .011), (.066, .012, .003), 'Steel', 0), f'OutMidSlat{q}', 'Body') for q in (-1, 0, 1)]
    # underneath
    A(hull(sym((.060, -.17, -.064), (.060, .17, -.064), (.046, -.15, -.080), (.046, .15, -.080)), 'Hull', .003), 'Keel', 'Body')
    if D: A(box((0, .10, -.082), (.062, .09, .006), 'Carbon', .001), 'KeelPanel', 'Body'); [A(box((s * .038, .10, -.084), (.008, .10, .006), 'Steel', .001), f'KeelRail{s}', 'Body') for s in (1, -1)]
    A(cutbox((0, -.03, -.078), (.105, .105, .020), .022, 'Steel', .003), 'MountRing', 'Mount'); [A(side([(-.065, -.076), (.020, -.076), (.012, -.112), (-.022, -.118)], s * .056 - .006, s * .056 + .006, 'Hull', .002), f'MountCheek{s}', 'Mount') for s in (1, -1)]
    # the scanning box: open in front, a cut lens inside, two lids
    A(side([(-.148, -.056), (.030, -.072), (.055, -.105), (.030, -.150), (-.148, -.168)], -.049, .049, 'Hull', .005).inset('Carbon', lambda c, n: n.y < -.9, .009, .03), 'PodShell', 'Pod'); pod = u.last; axle(u, (0, -.005, -.092), .017, .128, 'Orange', 'Pod', 'PodAxle')
    A(hull([(x * .032, -.128, -.112 + z * .042) for x in (-1, 1) for z in (-1, 1)] + [(x * .014, -.158, -.112 + z * .018) for x in (-1, 1) for z in (-1, 1)], 'Ruby', .002).paint('RubyDeep', lambda c, n: n.z < -.3).paint('Sensor', lambda c, n: n.y < -.98), 'LensStone', 'Lens', 1)
    for n, z, q in (('LidU', -.060, -1), ('LidD', -.164, 1)): A(hull(sym((.046, -.146, z), (.046, -.178, z + q * .004), (.040, -.172, z + q * .014), (.046, -.146, z + q * .010)), 'Steel', .002), n + 'Plate', n)
    for s in (1, -1): u.hazard(pod, (s * .2, -.07, -.112), (-s, 0, 0), (0, 0, 1), .10, .050, 4, f'HazPod{s}', 'Pod', 1.0 * s)
    if D: A(box((0, .046, -.112), (.05, .03, .040), 'Carbon', .003), 'PodBack', 'Pod'); A(beam((.03, .05, -.108), (.03, .05, -.07), [(0, .010, .010, .002), (1, .010, .010, .002)], 'Orange', .001), 'PodWire', 'Pod')
    def wings(s):
        A(hull(slab(.140, .380, 0, .74), 'Hull', .004), 'WingIn_', 'Wing_'); wi = u.last; A(hull(slab(.150, .37, .755, 1), 'Hull', .003), 'FlapPlate_', 'Flap_'); A(hull(slab(.386, .62, 0, 1), 'Hull', .003), 'WingTip_', 'Tip_'); wt = u.last
        A(beam((.383, -.12, .006), (.383, .075, .006), [(0, .016, .030, .004), (1, .016, .030, .004)], 'Steel', .002), 'TipHinge_', 'Wing_')
        A(hull([(.128, -.205, .034), (.128, .15, .046), (.205, -.17, .036), (.205, .13, .040), (.140, -.13, .062), (.140, .11, .066), (.185, -.10, .054), (.185, .09, .056)], 'Hull', .004), 'Fairing_', 'Wing_')
        grille(u, (.228, .015, .038), .060, .078, 5 if D else 0, 'Intake_', 'Wing_', 'Steel', .014)
        for lo, hi, n in ((.41, .447, 'A'), (.468, .505, 'B')): # two yellow bands that follow the slant of the wing
            for sg, look, tag in ((1, (0, 0, -1), 'Top'), (-1, (0, 0, 1), 'Low')):
                if tag == 'Low' and u.lite: continue
                for part, a, b in (('f', .10, .40), ('r', .44, .90)):
                    q = []; S_ = lambda x, k: (x, wing(x)[0] + (wing(x)[1] - wing(x)[0]) * k)
                    sh = lambda k: (k - .4) * -.07; q = [S_(lo + sh(a), a), S_(hi + sh(a), a), S_(hi + sh(b), b), S_(lo + sh(b), b)]; cx, cy = sum(p[0] for p in q) / 4, sum(p[1] for p in q) / 4; u.mark(wt, (cx, cy, sg * .1), look, (0, 1, 0), [[((x - cx) * sg * s if False else (x - cx) * (1 if sg > 0 else -1) * u.side, y - cy) for x, y in q]], 'Yellow', f'HazTip{n}{part}{tag}_', 'Tip_')
        A(box((.132, .236, .010), (.098, .036, .044), 'Hull', .004).inset('Carbon', lambda c, n: n.y > .9, .006, .02), 'Outlet_', 'Body'); [A(box((.092 + q * .040, .250, .010), (.004, .026, .032), 'Steel', 0), f'VanePlate{q}_', 'Vane_') for q in range(3)]
        A(box((.132, -.268, -.012), (.006, .030, .030), 'Yellow', .001), 'NoseTag_', 'Body')
        if D:
            for n, (x0, x1, a, b) in enumerate(((.285, .365, .10, .38), (.285, .365, .46, .70), (.545, .595, .2, .75))):
                q = [(x, wing(x)[0] + (wing(x)[1] - wing(x)[0]) * k) for x, k in ((x0, a), (x1, a), (x1, b), (x0, b))]; hgt = lambda x, k: wing(x)[2] * max(.09, 1 - abs(k - .42) * (1.25 if k > .42 else 1.9)); z = [hgt(x, k) for x, k in ((x0, a), (x1, a), (x1, b), (x0, b))]
                A(hull([(p[0], p[1], h) for p, h in zip(q, z)] + [(p[0] + (.32 - p[0]) * .08 if n < 2 else p[0], p[1] * .97, h + .005) for p, h in zip(q, z)], 'Hull', .0015), f'Panel{n}_', 'Tip_' if n == 2 else 'Wing_')
            for x, y in ((.175, -.16), (.175, .145), (.36, -.10), (.36, .04)): A(box((x, y, .050 - (x - .175) * .12), (.010, .010, .006), 'HullEdge', 0), f'Bolt{int(x * 1000)}{int(abs(y) * 1000)}_', 'Wing_')
        if D: A(beam((.16, -.13, -.036), (.34, -.09, -.026), [(0, .022, .012, .003), (1, .014, .008, .002)], 'Steel', .001, across=(0, 1, 0)), 'WingRib_', 'Wing_'); A(box((.27, .04, -.030), (.07, .06, .010), 'Carbon', .002), 'WingHatch_', 'Wing_')
    u.both(wings)
def clips(u):
    B = both; u.stride = dict(Patrol=6.2, Chase=3.1) # metres in one loop: a flyer beats in time, not in steps
    shut = dict(LidU=(34, 0, 0), LidD=(-34, 0, 0))
    def hover(q, k=1.0): return {**B(Tip_=(0, (5 * S(q * 2) + 2) * k, 0), Flap_=(8 * S(q * 3 + .2) * k, 0, 0), Vane_=(0, 0, 14 * S(q * 4))), 'Body': (2 * S(q), 1.8 * S(q - .2), 1.2 * S(q * 2), .012 * S(q), 0, .045 * S(q * 2)), 'Mount': (0, 0, 20 * S(q)), 'Pod': (8 + 4 * S(q * 2 - .1), 0, 0), 'Hatch': (2 + 2 * S(q * 2), 0, 0), **shut}
    u.cyc('Idle', 90, hover)
    def fly(lean, k, sweep): return lambda q: {**hover(q, k), 'Body': (lean + 1.5 * S(q * 2), 2.5 * S(q), 2 * S(q - .1), .02 * S(q), 0, .035 * S(q * 2)), 'Flap_L': (-lean * .8 + 7 * S(q * 2 + .1), 0, 0), 'Flap_R': (-lean * .8 + 7 * S(q * 2 + .35), 0, 0), 'Mount': (0, 0, sweep * S(q)), 'Pod': (14 - lean * .5, 0, 0)}
    u.cyc('Patrol', 60, fly(7, 1, 34)); u.cyc('Chase', 30, fly(17, 1.6, 10))
    bank = lambda q: {'Body': (0, -12 + S(q), 4, 0, 0, .008 * S(q)), 'Tip_L': (0, 12 + 2 * S(q * 2), 0), 'Tip_R': (0, 9 + 2 * S(q * 2), 0), 'Flap_L': (16, 0, 0), 'Flap_R': (-18, 0, 0), 'Vane_L': (0, 0, 18), 'Vane_R': (0, 0, 18), 'Mount': (0, 10, 14)}
    u.cyc('BankL', 30, lambda q: mir(bank(q))); u.cyc('BankR', 30, bank) # leaning into a turn: added to the flight
    st = lambda **k: {**B(Tip_=(0, 2, 0)), 'Pod': (8, 0, 0), **shut, **k}
    look = lambda y, x=0, z=0: st(Body=(3 + x, -y * .12, y * .45, 0, 0, z), Mount=(0, 0, y * .75), Pod=(20 + x, 0, 0), LidU=(-10, 0, 0), LidD=(10, 0, 0), Flap_L=(y * .2, 0, 0), Flap_R=(-y * .2, 0, 0))
    u.seq('Investigate', 60, [(0, look(0)), (12, look(50, 8, -.03)), (18, look(54, 0)), (36, look(-50, 8, -.03)), (42, look(-54, 0)), (54, look(0, 14, .02)), (60, look(0))], loop=True, lag={'Mount': 2, 'Pod': 3}, over=lambda f: B(Tip_=(0, 4 * S(f / 30), 0), Vane_=(0, 0, 12 * S(f / 15))))
    u.seq('Alert', 12, [(0, st()), (3, st(Mount=(0, 0, 0), Pod=(-8, 0, 0), LidU=(-30, 0, 0), LidD=(30, 0, 0)), 'o3'), (7, st(Body=(-14, 0, 0, 0, .04, .05), Pod=(24, 0, 0), LidU=(-30, 0, 0), LidD=(30, 0, 0), Tip_L=(0, -18, 0), Tip_R=(0, 18, 0), Flap_L=(-24, 0, 0), Flap_R=(-24, 0, 0), Hatch=(26, 0, 0)), 'o'), (12, st(Body=(6, 0, 0), LidU=(0, 0, 0), LidD=(0, 0, 0)))])
    # Witness grid: the box tips down 32 degrees and opens, sweeps twice, folds away
    ready = st(Body=(-5, 0, 0, 0, .02, .02), Pod=(32, 0, 0), LidU=(-46, 0, 0), LidD=(46, 0, 0), Lens=(0, 0, 0, 0, -.014, 0), Tip_L=(0, -14, 0), Tip_R=(0, 14, 0), Hatch=(30, 0, 0)); sw = lambda y: {**ready, 'Mount': (0, 0, y), 'Body': (-4, -y * .10, y * .18, 0, .01, .015)}
    u.seq('Action', 108, [(0, st()), (5, st(Body=(6, 0, 0, 0, 0, -.03), Pod=(-6, 0, 0)), 'io'), (9, st(Pod=(18, 0, 0), LidU=(-20, 0, 0), LidD=(20, 0, 0), Tip_L=(0, -8, 0), Tip_R=(0, 8, 0)), 'o'), (14, {**ready, 'Pod': (37, 0, 0)}, 'o'), (17, ready), (18, ready), (33, sw(34)), (50, sw(-34)), (64, sw(24)), (78, sw(0)), (81, {**ready, 'Pod': (22, 0, 0), 'Hatch': (44, 0, 0)}, 'o3'), (94, st(Body=(8, 0, 0, 0, 0, -.03), Pod=(-4, 0, 0), Hatch=(34, 0, 0))), (108, st())], over=lambda f: {**B(Flap_=(6 * S(f / 12), 0, 0), Vane_=(0, 0, 16 * S(f / 9))), 'Lens': (0, (90 * S((f - 18) / 60) if 18 < f < 78 else 0), 0)}); u.event('Action', Warn=0, Lock=18, ActiveOn=18, ActiveOff=78, Ready=108)
    u.seq('Hit', 6, [(0, {}), (2, B(Body=(-9, 12, 6, .02, .04, .01), Tip_=(0, -16, 0), Pod=(12, 0, 0), Mount=(0, 0, 14)), 'o3'), (6, {})])
    tum = st(Body=(16, 24, 14, .04, .05, -.16), Mount=(0, 14, -24), Pod=(30, 0, 0), Tip_L=(0, 26, 0), Tip_R=(0, 6, 0), Flap_L=(26, 0, 0), Flap_R=(-22, 0, 0))
    u.seq('Stagger', 18, [(0, st()), (3, st(Body=(-26, -18, -10, 0, .10, .03), Tip_L=(0, -26, 0), Tip_R=(0, 26, 0), Pod=(-14, 0, 0), Flap_L=(-28, 0, 0), Flap_R=(-28, 0, 0)), 'o3'), (9, tum), (13, st(Body=(-6, -12, -4, 0, .02, -.08), Mount=(0, 0, 12))), (18, st())], lag={'Tip': .8, 'Mount': 1})
    sag = st(Body=(13, 9, 0, 0, 0, -.10), Mount=(0, 6, 10), Pod=(34, 0, 0), Tip_L=(0, 16, 0), Tip_R=(0, -10, 0), LidU=(10, 0, 0), LidD=(-26, 0, 0))
    def flicker(f): j = 1 if f % 20 < 6 else .2; return {'Body': (3 * S(f / 30), 5 * S(f / 60) + 3 * j * S(f / 6), 4 * S(f / 60), 0, 0, .05 * S(f / 30)), 'Flap_L': (20 * j * S(f / 5), 0, 0), 'Flap_R': (-16 * j * S(f / 4), 0, 0), 'Tip_L': (0, 8 * j * S(f / 6), 0), 'Pod': (6 * j * S(f / 5), 0, 0)}
    u.seq('Disabled', 60, [(0, sag), (60, sag)], loop=True, over=flicker)
    # running down: tips over, loses height, lands on a wing and skids. Death: the lens bursts, it spins and drops flat on its back
    H = ['Body', 'Wing', 'Tip', 'Flap', 'Pod', 'Mount', 'Lid', 'Lens', 'Hatch', 'Vane']; lie = lambda p, z=.004: u.drop(p, H, z)
    w1 = lie(st(Body=(10, 38, 12, .05, -.10, -1.4), Tip_L=(0, -24, 0), Tip_R=(0, 0, 0), Pod=(4, 0, 0))); w2 = lie(st(Body=(4, 10, 20, .05, -.26, -1.4), Tip_L=(0, -10, 0), Tip_R=(0, 4, 0), Pod=(-14, 0, 0), Mount=(0, 0, 16))); w3 = lie(st(Body=(7, 13, 27, .05, -.34, -1.4), Tip_L=(0, -13, 0), Tip_R=(0, 10, 0), Pod=(-6, 0, 0), Mount=(0, 0, 22), LidU=(40, 0, 0), LidD=(-40, 0, 0), Flap_L=(20, 0, 0), Flap_R=(26, 0, 0)))
    up = lambda p, z: {**p, 'Body': (*p['Body'][:5], p['Body'][5] + z)}
    u.seq('Shutdown', 45, [(0, st()), (5, st(Body=(-6, 6, 0, 0, 0, .03), Flap_L=(-14, 0, 0), Flap_R=(12, 0, 0)), 'o'), (12, st(Body=(12, 26, 6, .02, -.03, -.22), Tip_L=(0, 20, 0), Tip_R=(0, -14, 0), Pod=(26, 0, 0)), 'i'), (22, w1, 'i'), (26, up(w2, .05), 'o'), (30, w2, 'i'), (39, w3, 'o'), (45, w3)], lag={'Pod': 1})
    f1 = lie(st(Body=(-30, 160, 60, .08, .20, -1.4), Tip_L=(0, 24, 0), Tip_R=(0, -28, 0), Pod=(20, 0, 0))); f2 = lie(st(Body=(4, 182, 96, .10, .30, -1.4), Tip_L=(0, 18, 0), Tip_R=(0, -30, 0), Pod=(-34, 0, 0), Mount=(0, 0, -30), Hatch=(60, 0, 0), LidD=(50, 0, 0), Flap_L=(-24, 0, 0)))
    u.seq('Death', 45, [(0, st()), (3, st(Body=(-24, 30, -10, .02, .12, .06), Tip_L=(0, -30, 0), Tip_R=(0, 34, 0), Pod=(-24, 0, 0), LidU=(-50, 0, 0), LidD=(50, 0, 0)), 'o3'), (12, st(Body=(-40, 96, 20, .05, .18, -.30), Tip_L=(0, -20, 0), Tip_R=(0, -20, 0), Pod=(30, 0, 0)), 'l'), (21, f1, 'i'), (25, up(f2, .09), 'o'), (30, f2, 'i'), (39, {**f2, 'Body': (*f2['Body'][:2], 100, *f2['Body'][3:])}, 'o'), (45, {**f2, 'Body': (*f2['Body'][:2], 100, *f2['Body'][3:])})])
VIEW = dict(target=(0, 0, -.02), size=1.35, res=(760, 480))
LOOK = (0, -.05, -.78); WIDE = 2.4; ANGLE = (38, 12)
SHEET = [('Idle', 20), ('Patrol', 15), ('Chase', 8), ('BankL', 5), ('Investigate', 14), ('Alert', 7), ('Action', 17), ('Action', 33), ('Action', 50), ('Action', 81), ('Stagger', 9), ('Disabled', 8), ('Shutdown', 12), ('Shutdown', 45), ('Death', 12), ('Death', 45)]
