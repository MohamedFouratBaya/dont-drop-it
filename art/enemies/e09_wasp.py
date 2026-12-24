# E09 Wasp: a small dive attacker. A pointed body with a hooked nose, four amber blades in an X that beat on their own hinges, and a tail that opens to cool the amber cell inside.
from unit import *
ALT = 1.30; HU, TU = V((.062, .030, .052)), V((.408, .285, .322)); HD, TD = V((.062, .020, -.046)), V((.408, .275, -.296)); BEND = .52
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .1)), Body=('Root', (0, 0, 0), (0, 0, .1)), Head=('Body', (0, -.235, -.005), (0, -.33, -.01)), Hook=('Head', (0, -.345, -.045), (0, -.42, -.10)), Fin=('Body', (0, .055, .075), (0, .0, .125)), Tail=('Body', (0, .185, .0), (0, .30, .0)), Cell=('Tail', (0, .330, .0), (0, .42, .0)))
    for t, s in (('L', 1), ('R', -1)):
        f = lambda p: (p[0] * s, p[1], p[2])
        for n, h, e in (('U', HU, TU), ('D', HD, TD)): m = h.lerp(e, BEND); B[f'Wing{n}_{t}'] = ('Body', f(h), f(m)); B[f'Tip{n}_{t}'] = (f'Wing{n}_{t}', f(m), f(e))
        B['Plate_' + t] = ('Body', f((.045, -.03, .07)), f((.11, -.03, .02))); B['Petal_' + t] = ('Tail', f((.046, .325, 0)), f((.046, .40, 0)))
    B['PetalTop'] = ('Tail', (0, .325, .040), (0, .40, .040)); B['PetalLow'] = ('Tail', (0, .325, -.044), (0, .40, -.044))
    B['Sensor'] = ('Head', (0, -.36, -.02), (0, -.41, -.02)); B['Weak'] = ('Cell', (0, .42, 0), (0, .47, 0)); B['ToolTip'] = ('Hook', (0, -.445, -.165), (0, -.46, -.21)); B['GroundFX'] = ('Root', (0, 0, -.2), (0, 0, -.3)); return B
def build(u):
    A = u.add; D = not u.lite
    # body: a long keeled hull in stepped plates
    A(hull(sym((.050, -.240, .048), (.078, -.200, -.010), (.040, -.235, -.052), (.062, -.02, .078), (.108, -.02, .0), (.066, -.02, -.076), (.055, .150, .070), (.090, .150, .0), (.058, .150, -.070), (.046, .190, .055), (.070, .195, .0), (.045, .190, -.055)), 'Hull', .005), 'BodyCore', 'Body')
    A(hull(sym((.028, -.215, .066), (.036, .0, .094), (.034, .170, .082), (.020, -.245, .050), (.045, .0, .07), (.040, .175, .06), (.03, -.21, .045)), 'Hull', .004), 'Spine', 'Body'); A(hull(sym((.040, -.170, -.068), (.052, -.03, -.094), (.040, .130, -.086), (.055, -.15, -.05), (.066, .0, -.06), (.055, .14, -.055)), 'Hull', .004), 'Keel', 'Body')
    A(hull(sym((.010, -.045, .150), (.014, .045, .100), (.022, -.075, .080), (.026, .075, .082), (.010, .005, .152), (.02, .06, .075)), 'Hull', .003), 'FinBlade', 'Fin'); D and A(box((0, .052, .092), (.034, .050, .018), 'Steel', .002), 'FinFoot', 'Fin')
    if D: A(box((0, .02, -.093), (.040, .110, .010), 'Carbon', .001), 'BellyHatch', 'Body'); A(box((0, .13, .083), (.040, .050, .010), 'Carbon', .001), 'BackHatch', 'Body')
    def flank(s):
        o = A(hull([(.040, -.235, .062), (.088, -.225, -.004), (.070, -.215, -.030), (.052, -.030, .092), (.118, -.040, .020), (.116, -.055, -.022), (.050, .040, .082), (.104, .030, .022), (.03, -.2, .05), (.06, -.05, -.01), (.05, .02, .04)], 'Worn', .004), 'ShoulderPlate_', 'Plate_'); D and u.mark(o, (.16, -.100, .046), (-1, 0, -.62), (0, 0, 1), word(u.id, .030), 'Mark', 'Id_', 'Plate_'); D and u.mark(o, (.15, -.180, .010), (-1, .3, -.2), (0, 0, 1), [[(-.018, -.014), (.018, -.014), (.006, .014)]], 'Yellow', 'Tick_', 'Plate_')
        o = A(hull([(.070, .045, .058), (.106, .040, .004), (.088, .045, -.040), (.062, .165, .056), (.096, .160, .004), (.076, .165, -.040), (.04, .05, .0), (.04, .16, .0)], 'Hull', .004), 'Flank_', 'Body'); u.hazard(o, (.16, .100, .024), (-1, 0, -.4), (0, 0, 1), .105, .036, 4, 'HazFlank_', 'Body', 1.1, base=False, fill=.5)
        if D:
            for i in range(3): A(box((.096, -.030 + i * .020, -.036), (.022, .011, .030), 'Steel', .001, rot=(0, .35, 0)), f'Gill{i}_', 'Body')
            A(cutbox((.072, .172, .012), (.030, .040, .046), .008, 'Carbon', .002), 'TailLug_', 'Body')
    u.both(flank)
    # head: wedge with a slit on each side and the hook below
    A(hull(sym((.040, -.232, .050), (.066, -.232, -.004), (.030, -.300, .034), (.052, -.300, -.012), (.007, -.440, -.044), (.010, -.405, -.052), (.036, -.250, -.028), (.034, -.300, -.030)), 'Hull', .004), 'HeadTop', 'Head'); A(hull(sym((.040, -.232, -.022), (.034, -.300, -.034), (.030, -.232, -.066), (.022, -.330, -.060), (.014, -.375, -.050), (.02, -.300, -.076)), 'Carbon', .003), 'JawBlock', 'Head')
    def eye(s): A(hull([(.0545, -.255, -.010), (.0540, -.255, -.026), (.040, -.322, -.018), (.036, -.322, -.032), (.030, -.255, -.010), (.03, -.255, -.026), (.02, -.31, -.018), (.02, -.31, -.03)], 'Rubber', 0), 'EyeBed_', 'Head'); A(hull([(.0580, -.262, -.0135), (.0570, -.262, -.0235), (.0440, -.316, -.0200), (.0415, -.316, -.0285), (.04, -.262, -.0135), (.04, -.262, -.0235), (.03, -.316, -.02), (.03, -.316, -.0285)], 'Sensor', 0), 'Eye_', 'Head', 0)
    u.both(eye); A(box((0, -.392, -.054), (.010, .036, .012), 'Sensor', 0), 'NoseLight', 'Head', 0)
    A(hull(sym((.018, -.330, -.040), (.014, -.400, -.052), (.016, -.335, -.075), (.010, -.418, -.095), (.010, -.385, -.105)), 'Hull', .002), 'HookRoot', 'Hook'); A(hull(sym((.010, -.415, -.088), (.009, -.385, -.100), (.0015, -.445, -.178), (.006, -.430, -.125)), 'SteelEdge', .001), 'HookPoint', 'Hook')
    # four blades: every facet its own shade of amber
    def wing(s):
        for n, h, e in (('U', HU, TU), ('D', HD, TD)):
            d = (e - h); L = d.length; l = d.normalized(); up = V((0, 0, 1 if n == 'U' else -1)); c = V((-.30, 1, 0)); c = (c - l * c.dot(l)).normalized(); w = l.cross(c).normalized(); P = lambda k, x, z=0: h + d * k + c * x + w * z
            r0, m1, m2, tip = P(.10, 0), (P(BEND, .0, .010), P(BEND, .0, -.010)), (P(.30, 0, .008), P(.30, 0, -.008)), e; fa, fb = P(.56, -.068), P(.56, .062); ia, ib = P(BEND, -.066), P(BEND, .060); ra, rb = P(.09, -.012), P(.09, .012)
            A(hull([ra, r0, *m2, *m1, ia, P(.32, -.044)], 'Vane', 0), f'Blade{n}A_', f'Wing{n}_', 8); A(hull([rb, r0, *m2, *m1, ib, P(.32, .040)], 'VaneDeep', 0), f'Blade{n}B_', f'Wing{n}_', 8)
            A(hull([*m1, ia, fa, tip, P(.74, 0, .006), P(.74, 0, -.006)], 'VaneLight', 0), f'Blade{n}C_', f'Tip{n}_', 8); A(hull([*m1, ib, fb, tip, P(.74, 0, .006), P(.74, 0, -.006)], 'Vane', 0), f'Blade{n}D_', f'Tip{n}_', 8)
            A(beam(h - l * .012, h + d * .20, [(0, .034, .036, .006), (.45, .034, .030, .006), (1, .012, .012, .002)], 'Hull', .002, across=c), f'WingRoot{n}_', f'Wing{n}_')
            if D: A(beam(h + d * .16, h + d * .50, [(0, .007, .024, .001), (1, .003, .022, .001)], 'Steel', 0, across=c), f'WingSpar{n}_', f'Wing{n}_')
            A(prism([(.026 * math.cos(math.tau * (i + .5) / 6), .026 * math.sin(math.tau * (i + .5) / 6)) for i in range(6)], h + V((-.012, -.022, 0)), (1, 0, 0), (0, 0, 1), .044, 'Steel', .002), f'Hinge{n}_', 'Body')
    u.both(wing)
    # tail: a sleeve, four petals and the cell they hide
    A(hull(sym((.044, .180, .050), (.064, .180, .0), (.044, .180, -.052), (.036, .335, .040), (.050, .335, .0), (.036, .335, -.044)), 'Hull', .004), 'TailSleeve', 'Tail'); D and A(hull(sym((.030, .200, .060), (.024, .315, .050), (.034, .2, .045), (.03, .32, .035)), 'Carbon', .002), 'TailRidge', 'Tail')
    A(cutbox((0, .372, -.002), (.056, .090, .058), .012, 'Heat', 0, axis=1), 'CellBlock', 'Cell', 1); A(hull(sym((.022, .416, .022), (.022, .416, -.026), (.010, .440, .008), (.010, .440, -.012)), 'Amber', 0), 'CellTip', 'Cell', 1)
    if D:
        for i in range(2): A(cutbox((0, .356 + i * .030, -.002), (.062, .006, .064), .013, 'Steel', .001, axis=1), f'CellRib{i}', 'Cell')
    def petal(s): A(hull([(.040, .322, .026), (.058, .322, .0), (.040, .322, -.030), (.033, .425, .018), (.044, .425, .0), (.033, .425, -.022), (.034, .33, .02), (.034, .33, -.024), (.030, .42, .012), (.030, .42, -.016)], 'Hull', .002), 'PetalPlate_', 'Petal_'); D and A(box((.054, .365, 0), (.006, .050, .012), 'Steel', 0, rot=(0, 0, .13)), 'PetalRib_', 'Petal_')
    u.both(petal); A(hull(sym((.032, .322, .034), (.026, .322, .050), (.026, .425, .026), (.020, .425, .036), (.03, .33, .032), (.024, .42, .024)), 'Hull', .002), 'PetalTopPlate', 'PetalTop'); A(hull(sym((.032, .322, -.038), (.026, .322, -.054), (.026, .425, -.030), (.020, .425, -.040), (.03, .33, -.036), (.024, .42, -.028)), 'Hull', .002), 'PetalLowPlate', 'PetalLow')
def clips(u):
    u.measure(); B = both; u.stride = dict(Patrol=2.4, Chase=1.72)
    W = lambda u_=0, d_=0, su=0, sd=0, t=0: B(WingU_=(0, -u_, su), WingD_=(0, d_, sd), TipU_=(0, -t, 0), TipD_=(0, t, 0)) # up and down of each pair, swept back, tips bent
    petals = lambda a: {'Petal_L': (0, 0, -a), 'Petal_R': (0, 0, a), 'PetalTop': (a, 0, 0), 'PetalLow': (-a, 0, 0), 'Cell': (0, 0, 0, 0, a * .0006, 0)}
    def beat(q, a=18, su=0, bias=0): v = S(q); l = S(q - .16); return {'WingU_L': (5 * C(q), -a * v - bias, su), 'WingU_R': (5 * C(q), a * v + bias, -su), 'WingD_L': (-5 * C(q), -a * v + bias, su), 'WingD_R': (-5 * C(q), a * v - bias, -su), 'TipU_L': (0, -8 * l, 0), 'TipU_R': (0, 8 * l, 0), 'TipD_L': (0, -8 * l, 0), 'TipD_R': (0, 8 * l, 0)}
    # nervous hover: the body jerks to a new spot, the hook opens and shuts
    def idle(q): j = soft((q - .20) * 16) - soft((q - .45) * 16); k = soft((q - .62) * 16) - soft((q - .86) * 16); return {**beat(q * 8), 'Body': (3 * S(q * 2) + 4 * j, 5 * S(q) - 8 * k, 14 * j - 16 * k, .018 * j - .02 * k, .01 * S(q * 2), .055 * S(q * 2) + .008 * S(q * 8 - .2)), 'Head': (6 * S(q * 2 - .1), 0, 14 * j - 14 * k), 'Hook': (14 * abs(S(q * 4)) * (j + k) - 3, 0, 0), 'Tail': (6 * S(q * 2 - .2), 0, -8 * j + 9 * k), **petals(5 + 5 * S(q * 2)), 'Fin': (4 * S(q * 2 - .1), 0, 0)}
    u.cyc('Idle', 90, idle)
    def fly(n, lean, a, su): return lambda q: {**beat(q * n, a, su), 'Body': (lean + 2 * S(q), 5 * S(q), 3 * S(q - .1), .014 * S(q), 0, .016 * S(q * n - .2) + .015 * S(q)), 'Head': (-lean * .6 + 2 * S(q), 0, -3 * S(q)), 'Hook': (-6, 0, 0), 'Tail': (-lean * .4 + 5 * S(q - .2), 0, 5 * S(q - .25)), **petals(6), 'Fin': (-4, 0, 0)}
    u.cyc('Patrol', 24, fly(2, 9, 18, 6)); u.cyc('Chase', 12, fly(1, 20, 18, 16))
    bank = lambda q: {**beat(q * 2, 18, 4), 'Body': (6, -30 + 2 * S(q), 6, 0, 0, .012 * S(q * 2)), 'Head': (0, 10, 10), 'Tail': (0, 0, 14), 'Hook': (-4, 0, 0), **petals(8)}
    u.cyc('BankL', 24, lambda q: mir(bank(q))); u.cyc('BankR', 24, bank)
    st = lambda **k: {'Body': (0, 0, 0), 'Head': (0, 0, 0), 'Hook': (-3, 0, 0), 'Tail': (0, 0, 0), 'Fin': (0, 0, 0), **W(), **petals(5), **k}; buzz = lambda f: beat(f / 12, 18)
    look = lambda y, x=0, z=0: st(Body=(8 + x, -y * .3, y * .55, 0, 0, z), Head=(6, 0, y * .7), Hook=(10, 0, 0), Tail=(-8, 0, -y * .25))
    u.seq('Investigate', 60, [(0, look(0)), (12, look(46, 6, -.05)), (18, look(50, -4, -.02)), (36, look(-46, 6, -.05)), (42, look(-50, -4, -.02)), (54, look(0, 12, .03)), (60, look(0))], loop=True, lag={'Tail': 3}, over=lambda f: {**buzz(f), 'Hook': (9 * S(f / 10), 0, 0)})
    u.seq('Alert', 12, [(0, st()), (3, st(Body=(8, 0, 0, 0, -.02, -.03), Head=(-14, 0, 0), **W(-10, -10, 8, 8)), 'o3'), (6, st(Body=(-20, 0, 0, 0, .06, .07), Head=(16, 0, 0), Hook=(26, 0, 0), Tail=(20, 0, 0), Fin=(-14, 0, 0), **W(16, 16, -14, -14, 10), **petals(26)), 'o'), (12, st(Body=(9, 0, 0), Head=(-4, 0, 0)))], over=lambda f: {k: tuple(x * .5 for x in v) for k, v in beat(f / 6, 18).items()})
    # Needle dive: three chirps with the blades splayed, a straight dive with everything folded back, then nose up with the tail wide open
    splay = lambda k, x=0: st(Body=(-12 * k, x, 0, 0, .07 * k, .05 * k), Head=(10 * k, 0, 0), Hook=(20 * k, 0, 0), Tail=(12 * k, 0, 0), Fin=(-10 * k, 0, 0), **W(12 * k, 12 * k, -20 * k, -20 * k, 8 * k), **petals(4)); tick = lambda k, x: {**splay(k, x), 'Hook': (34, 0, 0), 'Head': (16 * k, 0, 0), **W(20 * k, 20 * k, -24 * k, -24 * k, 14 * k)}
    dive = st(Body=(4, 0, 0, 0, -.05, 0), Head=(-4, 0, 0), Hook=(-16, 0, 0), Tail=(-3, 0, 0), Fin=(14, 0, 0), **W(-27, -25, 27, 27, -6), **petals(0)); brake = st(Body=(-34, 0, 0, 0, .03, .03), Head=(20, 0, 0), Hook=(8, 0, 0), Tail=(-10, 0, 0), Fin=(-16, 0, 0), **W(12, 12, -28, -28, 12), **petals(42)); cool = lambda x, z=0: st(Body=(-28, x, 0, 0, .02, z), Head=(17, 0, 0), Tail=(-12, 0, 0), **W(4, 4, -8, -8), **petals(40))
    act = lambda f: {k: tuple(x * (.16 if f < 21 else 0 if f < 33 else min(1, (f - 33) / 8) * .9) for x in v) for k, v in beat(f / (6 if f < 21 else 12), 18).items()}
    u.seq('Action', 69, [(0, st()), (3, tick(.6, 0), 'o3'), (6, splay(.6, 0)), (9, tick(.8, 5), 'o3'), (12, splay(.8, 0)), (15, tick(1, -5), 'o3'), (18, splay(1.08, 0)), (20, splay(1.1, 0)), (23, dive, 'i'), (32, {**dive, 'Body': (5, 0, 0, 0, -.06, 0)}), (36, brake, 'o'), (40, cool(0, .02)), (48, cool(6, -.03)), (57, cool(-5, -.01)), (63, st(Body=(-10, 0, 0), Tail=(-4, 0, 0), **petals(24))), (66, st(Body=(3, 0, 0), **petals(-1)), 'i'), (69, st())], over=act); u.event('Action', Warn=0, Chirp=[3, 9, 15], Lock=15, ActiveOn=21, ActiveOff=33, Exposed=[33, 69], Ready=69)
    u.seq('Hit', 6, [(0, {}), (2, {'Body': (-10, 16, 12, .03, .04, .012), 'Head': (14, 0, -12), 'Tail': (12, 0, 16), 'WingU_L': (0, -20, 0), 'WingD_R': (0, -16, 0), 'Hook': (16, 0, 0)}, 'o3'), (6, {})])
    u.seq('Stagger', 18, [(0, st()), (3, st(Body=(-30, -24, -16, 0, .10, .04), Head=(24, 0, 20), Tail=(24, 0, 18), Hook=(30, 0, 0), WingU_L=(0, -26, 0), WingU_R=(0, -14, 0), WingD_L=(0, 24, 0), WingD_R=(0, 10, 0), **petals(30)), 'o3'), (8, st(Body=(22, 40, 20, .05, .06, -.18), Head=(-10, 0, -20), Tail=(-14, 0, -16), WingU_L=(0, 20, 16), WingU_R=(0, -22, 0), WingD_L=(0, -10, 0), WingD_R=(0, 26, 10), **petals(16))), (13, st(Body=(-8, -14, -6, 0, .02, -.08), Head=(6, 0, 8))), (18, st())], lag={'Tail': 1})
    sag = st(Body=(16, 16, 6, 0, 0, -.12), Head=(18, 0, 12), Hook=(16, 0, 0), Tail=(-22, 0, -10), WingU_L=(0, 16, 12), WingU_R=(0, 6, -8), WingD_L=(0, -4, 8), WingD_R=(0, -14, -14), **petals(24))
    def flicker(f): j = 1 if f % 20 < 7 else .25; b = beat(f / 6, 14 * j); return {**b, 'Body': (4 * S(f / 30), 7 * S(f / 60) + 3 * j * S(f / 5), 5 * S(f / 60), 0, 0, .05 * S(f / 30)), 'Hook': (14 * j * S(f / 5), 0, 0), 'Tail': (8 * j * S(f / 6), 0, 0), 'Head': (0, 0, 8 * j * S(f / 5))}
    u.seq('Disabled', 60, [(0, sag), (60, sag)], loop=True, over=flicker)
    # running down: the blades fold one after another, it slides to a stop on its keel. Death: loses the beat, corkscrews into the floor and ends on its back
    lie = lambda p, z=.004: u.drop(p, None, z); raised = lambda p, z: {**p, 'Body': (*p['Body'][:5], p['Body'][5] + z)}
    fold = lambda a, b, c, d: {'WingU_L': (0, 28 * a, 30 * a), 'WingU_R': (0, -28 * b, -30 * b), 'WingD_L': (0, -36 * c, 30 * c), 'WingD_R': (0, 36 * d, -30 * d)}
    g1 = lie(st(Body=(14, 12, 6, .02, -.12, -1.3), Head=(-10, 0, 0), Tail=(8, 0, 0), **fold(1, .4, 1, 1), **petals(8))); g2 = lie(st(Body=(-9, -9, 14, .03, -.30, -1.3), Head=(6, 0, 6), Tail=(-6, 0, -6), **fold(1, .8, 1, 1), **petals(14))); g3 = lie(st(Body=(-12, 7, 24, .04, -.42, -1.3), Head=(10, 0, 12), Hook=(18, 0, 0), Tail=(-3, 0, -12), **fold(.8, 1.0, 1, 1.05), **petals(20)))
    u.seq('Shutdown', 45, [(0, st()), (4, st(Body=(-10, -8, 0, 0, .03, .03), Head=(12, 0, 0), **fold(0, 0, .8, 0)), 'o'), (10, st(Body=(16, 14, 4, .01, -.02, -.20), **fold(.1, 0, 1, .9), Tail=(-8, 0, 0))), (15, st(Body=(24, -6, 5, .01, -.06, -.62), **fold(.9, .1, 1, 1), Tail=(12, 0, 0)), 'l'), (21, g1, 'i'), (24, raised(g2, .06), 'o'), (28, g2, 'i'), (39, g3, 'o'), (45, g3)], over=lambda f: {k: tuple(x * max(0, 1 - f / 14) * .7 for x in v) for k, v in beat(f / 8, 18).items()})
    BODY = ['Body', 'Head', 'Hook', 'Fin', 'Tail', 'Cell', 'Plate', 'Petal']
    def lain(p): # rests on its body, the blades just touch the floor
        p = u.drop(p, BODY)
        for t in 'LR':
            for n in 'UD': p = u.touch(p, f'Wing{n}_{t}', 1, [f'Wing{n}_{t}', f'Tip{n}_{t}'], span=80)
        return p
    wreck = dict(WingU_L=(0, 10, 40), WingU_R=(0, 26, -18), WingD_L=(10, -30, 22), WingD_R=(0, -6, -46)); h1 = lie(st(Body=(20, 500, 40, .06, .22, -1.3), Head=(-20, 0, 0), Tail=(20, 0, 10), **wreck, **petals(30))); h2 = lain(st(Body=(-6, 546, 92, .12, .40, -1.3), Head=(24, 0, 26), Hook=(40, 0, 0), Tail=(-26, 0, -24), **wreck, **petals(50))); h3 = lain(st(Body=(-6, 541, 118, .13, .46, -1.3), Head=(26, 0, 30), Hook=(40, 0, 0), Tail=(-28, 0, -26), **wreck, **petals(50)))
    u.seq('Death', 45, [(0, st()), (3, st(Body=(-30, 40, -14, .02, .14, .05), Head=(26, 0, 20), Tail=(26, 0, 18), Hook=(40, 0, 0), WingU_L=(0, -26, 0), WingD_R=(0, 30, 0), **petals(46)), 'o3'), (9, st(Body=(30, 190, 0, .03, .16, -.18), Head=(-10, 0, 0), WingU_L=(0, 10, 30), WingU_R=(0, 20, 0), WingD_R=(0, 0, -30), **petals(30)), 'l'), (18, h1, 'l'), (22, raised(h2, .14), 'o'), (27, h2, 'i'), (30, raised(h3, .02), 'o'), (34, h3, 'i'), (45, h3)])
VIEW = dict(target=(0, 0, .0), size=1.12, res=(620, 620))
LOOK = (0, -.05, -.60); WIDE = 2.0; ANGLE = (-52, 14)
SHEET = [('Idle', 0), ('Idle', 3), ('Patrol', 3), ('Chase', 9), ('BankL', 5), ('Alert', 6), ('Action', 9), ('Action', 20), ('Action', 28), ('Action', 36), ('Action', 50), ('Stagger', 8), ('Disabled', 8), ('Shutdown', 15), ('Shutdown', 45), ('Death', 45)]
