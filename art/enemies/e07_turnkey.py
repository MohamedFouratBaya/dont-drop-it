# E07 Turnkey: a locksmith on two trapezoid tracks. A tall black mast with two unequal golden forks, and a big orange lock on its chest that it carries to a door.
from unit import *
TX, NS = .385, 18; PATH = [(-.500, .0175), (.500, .0175), (.538, .085), (.375, .372), (-.225, .372), (-.538, .100)]
SEGL = [math.dist(PATH[i], PATH[(i + 1) % 6]) for i in range(6)]; PER = sum(SEGL); PITCH = PER / NS
def along(s): # a place on the way of the tread
    s %= PER
    for i in range(6):
        if s <= SEGL[i]: a, b = PATH[i], PATH[(i + 1) % 6]; k = s / SEGL[i]; return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
        s -= SEGL[i]
    return PATH[0]
def shoe(s): a, b = along(s - PITCH * .46), along(s + PITCH * .46); return (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
S0 = [PITCH * (i + .5) for i in range(NS)]; LZ, LY = .800, -.330
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .2)), Base=('Root', (0, .02, .02), (0, .02, .18)), Body=('Base', (0, .04, .40), (0, .04, .52)), Skirt=('Body', (0, -.20, .47), (0, -.24, .34)), Torso=('Body', (0, .04, .53), (0, .04, .70)), Mast=('Torso', (0, -.02, .95), (0, -.02, 1.15)), Lens=('Mast', (0, -.155, 1.107), (0, -.20, 1.107)),
        Lift=('Mast', (0, -.03, 1.02), (0, -.03, 1.10)), Yoke=('Lift', (0, -.03, 1.195), (0, -.03, 1.28)), ForkA=('Yoke', (-.066, -.03, 1.21), (-.066, -.03, 1.40)), ForkB=('Yoke', (.066, -.03, 1.21), (.066, -.03, 1.34)), Lock=('Torso', (0, LY, LZ), (0, LY, LZ + .12)), Rear=('Torso', (0, .33, .86), (0, .33, .70)))
    for t, s in (('L', 1), ('R', -1)):
        B.update({'Track_' + t: ('Base', (TX * s, .02, .19), (TX * s, .02, .34)), 'Pad_' + t: ('Torso', (.20 * s, .04, .93), (.34 * s, .04, .93)), 'Clamp_' + t: ('Torso', (.215 * s, -.225, LZ), (.215 * s, -.33, LZ))})
        for i, q in enumerate(S0): y, z, a = shoe(q); B[f'Shoe{i}_{t}'] = ('Track_' + t, (TX * s, y, z), (TX * s, y + .05 * math.cos(rad(a)), z + .05 * math.sin(rad(a))))
    B['Sensor'] = ('Mast', (0, -.16, 1.107), (0, -.21, 1.107)); B['Weak'] = ('Torso', (0, -.26, LZ), (0, -.31, LZ)); B['ToolTip'] = ('ForkA', (-.066, -.03, 1.57), (-.066, -.03, 1.62)); B['GroundFX'] = ('Root', (0, -.4, 0), (0, -.4, .1)); return B
def lock(A, c, bone, cell=4, lite=False): # the lock itself: the same block sits on the chest and later in the door
    x, y, z = c; o = A(cutbox((x, y, z), (.340, .105, .340), .030, 'Orange', .006, axis=1), 'LockBlock', bone); A(cutbox((x, y - .056, z), (.262, .012, .262), .024, 'Orange', .003, axis=1), 'LockFace', bone)
    A(box((x, y - .061, z + .036), (.062, .006, .058), 'Rubber', 0), 'KeyholeTop', bone); A(box((x, y - .061, z - .040), (.030, .006, .100), 'Rubber', 0), 'KeyholeSlot', bone); A(box((x, y - .0595, z - .108), (.150, .010, .012), 'Amber', 0), 'LockLight', bone, cell)
    if not lite:
        for i, (a, b) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))): A(cutbox((x + a * .110, y - .062, z + b * .110 + (.006 if b < 0 else 0)), (.022, .010, .022), .006, 'Steel', .001, axis=1), f'LockBolt{i}', bone)
        for s in (1, -1): A(box((x + s * .171, y, z), (.012, .060, .150), 'Carbon', .002), f'LockSlot{s}', bone)
    return o
def build(u):
    A = u.add; D = not u.lite
    def track(s): # side plates with the tread running in the gap between them
        P = [(-.505, .022), (.505, .022), (.545, .088), (.384, .386), (-.232, .386), (-.546, .104)]
        o = A(side(P, .470, .503, 'Hull', .006, .965), 'TrackOut_', 'Track_'); A(side(P, .255, .292, 'Hull', .006), 'TrackIn_', 'Track_'); C = [(y * .93 + .0, .19 + (z - .19) * .84) for y, z in PATH]; A(side(C, .290, .480, 'Carbon', .004), 'TrackCore_', 'Track_')
        u.hazard(o, (.60, .215, .185), (-1, 0, 0), (0, 0, 1), .44, .205, 4, 'HazTrack_', 'Track_', -1.0 if s < 0 else -1.0, base=False, fill=.48)
        if D:
            A(side([(-.440, .060), (-.180, .060), (-.180, .120), (-.300, .235), (-.470, .110)], .501, .511, 'Hull', .003), 'TrackPlateA_', 'Track_'); A(side([(-.150, .060), (.0, .060), (-.03, .120), (-.150, .120)], .501, .510, 'Carbon', .002), 'TrackPlateB_', 'Track_'); A(side([(-.200, .305), (.340, .305), (.312, .360), (-.215, .360)], .499, .509, 'Hull', .003), 'TrackRail_', 'Track_')
            for i, (y, z) in enumerate(((-.40, .10), (-.23, .10), (-.17, .33), (.30, .33))): A(cutbox((.510, y, z), (.010, .022, .022), .006, 'Steel', .001, axis=0), f'TrackBolt{i}_', 'Track_')
            A(box((.250, .10, .20), (.012, .34, .09), 'Carbon', .002), 'TrackHatch_', 'Track_')
        A(cutbox((.360, .04, .395), (.150, .300, .050), .020, 'Carbon', .004), 'TrackMount_', 'Track_')
        for i, q in enumerate(S0): # planar tread plates, each its own bone
            y, z, a = shoe(q); a = rad(a); t, n = V((0, math.cos(a), math.sin(a))), V((0, math.sin(a), -math.cos(a))); c = V((TX, y, z)); w, h = .088, PITCH * .46
            pts = [c + V((x * w, 0, 0)) + t * (k * h * m) + n * d for x in (-1, 1) for k in (-1, 1) for d, m in ((-.0175, 1), (.004, 1), (.0175, .72))]; A(hull(pts, 'Hull', .002 if D else 0), f'Shoe{i}_', f'Shoe{i}_' + ('L' if u.side > 0 else 'R'))
            if D: A(hull([c + V((x * w * 1.02, 0, 0)) + t * (k * .012) + n * d for x in (-1, 1) for k in (-1, 1) for d in (.012, .0195 if abs(math.sin(a)) > .05 or math.cos(a) < 0 else .0175)], 'Steel', 0), f'ShoeBar{i}_', f'Shoe{i}_' + ('L' if u.side > 0 else 'R'))
    u.both(track)
    # the frame between the tracks
    A(hull(sym((.175, -.170, .500), (.190, .300, .500), (.205, -.200, .380), (.205, .330, .380), (.150, -.150, .200), (.150, .260, .200)), 'Hull', .007), 'Frame', 'Body'); A(hull(sym((.110, -.215, .470), (.135, -.200, .470), (.085, -.305, .400), (.120, -.215, .330), (.070, -.285, .270), (.085, -.190, .230), (.060, -.200, .47)), 'Worn', .006), 'SkirtFront', 'Skirt')
    A(hull(sym((.125, .290, .510), (.150, .300, .470), (.150, .385, .420), (.120, .400, .440), (.150, .335, .330), (.100, .270, .50), (.10, .28, .33)), 'Worn', .006), 'SkirtRear', 'Body'); D and A(box((0, .392, .430), (.120, .008, .010), 'Carbon', 0, rot=(-.4, 0, 0)), 'RearSlot', 'Body')
    def strut(s): A(hull([(.200, -.090, .600), (.200, .190, .600), (.285, -.070, .600), (.285, .170, .600), (.270, -.170, .430), (.270, .230, .430), (.420, -.150, .425), (.420, .210, .425), (.420, -.150, .408), (.27, -.17, .408), (.42, .21, .408), (.27, .23, .408)], 'Hull', .005), 'Strut_', 'Body'); D and A(cutbox((.335, -.150, .500), (.080, .060, .070), .016, 'Steel', .003, rot=(0, -.35, 0)), 'StrutPiston_', 'Body')
    u.both(strut)
    # the trunk
    A(hull(sym((.200, -.180, .990), (.200, .300, .985), (.245, -.200, .900), (.250, .345, .900), (.235, -.205, .600), (.240, .330, .620), (.190, -.170, .520), (.190, .270, .520)), 'Hull', .008), 'Trunk', 'Torso'); A(box((0, -.212, .550), (.270, .030, .085), 'Hull', .003), 'HazBar', 'Torso'); u.hazard(u.last, (0, -.4, .550), (0, 1, 0), (0, 0, 1), .262, .074, 5, 'HazChest', 'Torso', 1.0)
    # the empty socket behind the lock: what to shoot when the lock is gone
    A(cutbox((0, -.222, LZ), (.370, .050, .370), .030, 'Carbon', .004, axis=1), 'SocketRing', 'Torso'); A(cutbox((0, -.249, LZ), (.250, .008, .250), .030, 'Rubber', .001, axis=1), 'SocketBed', 'Torso')
    for n, p, q in (('A', (0, -.254, LZ), (.150, .010, .034)), ('B', (0, -.254, LZ), (.034, .010, .150))): A(box(p, q, 'Heat', 0), 'SocketCross' + n, 'Torso', 1)
    if D:
        for i, (a, b) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))): A(box((a * .082, -.252, LZ + b * .082), (.030, .012, .030), 'Steel', .002), f'SocketPin{i}', 'Torso')
    lock(A, (0, LY, LZ), 'Lock', lite=not D)
    def body(s):
        A(cutbox((.198, -.300, LZ), (.034, .110, .110), .012, 'Steel', .004), 'ClampJaw_', 'Clamp_'); A(cutbox((.224, -.240, LZ), (.044, .070, .080), .012, 'Carbon', .003), 'ClampArm_', 'Clamp_')
        A(hull([(.198, -.232, .985), (.225, -.235, .700), (.195, -.225, .610), (.300, -.215, .960), (.300, -.215, .740), (.21, -.17, .98), (.24, -.17, .62), (.30, -.16, .72)], 'Worn', .006), 'ChestPlate_', 'Torso')
        o = A(hull([(.205, -.130, 1.005), (.205, .240, 1.005), (.330, -.120, .985), (.335, .230, .985), (.430, -.150, .890), (.440, .270, .890), (.440, -.185, .800), (.445, .300, .780), (.430, -.160, .660), (.430, .260, .640), (.290, -.225, .930), (.300, -.240, .800), (.260, .345, .920), (.300, .365, .800), (.270, .330, .650), (.26, -.10, .66), (.26, .20, .65)], 'Worn', .009), 'Shoulder_', 'Pad_')
        A(side([(-.130, .700), (.200, .700), (.262, .755), (.262, .850), (.150, .890), (-.075, .890), (-.150, .800)], .428, .458, 'Hull', .004, .93), 'PadPlate_', 'Pad_'); u.hazard(u.last, (.60, .040, .795), (-1, 0, 0), (0, 0, 1), .270, .160, 2, 'HazPad_', 'Pad_', -1.0, base=False, fill=.42); D and u.mark(o, (.60, .040, .945), (-1, 0, 0), (0, 0, 1), word(u.id, .050), 'Mark', 'Id_', 'Pad_')
        A(hull([(.285, -.130, .665), (.400, -.120, .665), (.405, .190, .665), (.285, .220, .665), (.280, -.150, .560), (.385, -.140, .575), (.385, .180, .575), (.280, .210, .560), (.300, -.110, .515), (.300, .170, .515)], 'Hull', .006), 'Pod_', 'Pad_'); D and A(box((.345, -.140, .620), (.060, .018, .044), 'Steel', .002), 'PodCap_', 'Pad_'); D and A(box((.318, .04, .990), (.075, .16, .016), 'Carbon', .002, rot=(0, .22, 0)), 'PadHatch_', 'Pad_')
    u.both(body)
    A(hull(sym((.205, .330, .960), (.205, .385, .920), (.205, .400, .740), (.190, .345, .650), (.205, .310, .950), (.190, .310, .66)), 'Hull', .006), 'RearPlate', 'Rear')
    for i in range(3): A(box((0, .398 - i * .000, .880 - i * .060), (.250, .020, .026), 'Rubber', .001), f'RearVent{i}', 'Rear'); D and A(box((0, .404, .860 - i * .060), (.270, .016, .012), 'Steel', .001), f'RearLip{i}', 'Rear')
    # mast, eye slit, forks
    A(hull(sym((.160, -.200, 1.030), (.180, -.205, .975), (.175, .160, .975), (.150, .150, 1.030)), 'Hull', .005), 'MastFoot', 'Torso'); A(hull(sym((.112, -.160, 1.262), (.122, -.160, .970), (.122, -.146, 1.262), (.122, .110, .970), (.122, .045, 1.262), (.112, .095, 1.200), (.115, .06, 1.262)), 'Hull', .006), 'MastBox', 'Mast')
    A(box((0, -.163, 1.107), (.186, .012, .048), 'Rubber', .001), 'SlitBed', 'Mast'); A(box((0, -.170, 1.107), (.160, .010, .018), 'Sensor', 0), 'Slit', 'Mast', 5); A(box((0, -.173, 1.107), (.052, .012, .028), 'Sensor', 0), 'Eye', 'Lens', 0)
    if D:
        for z in (1.140, 1.074): A(box((0, -.172, z), (.196, .022, .012), 'Hull', .002), f'SlitLip{z}', 'Mast')
        for s in (1, -1): A(box((s * .124, -.03, 1.12), (.010, .060, .240), 'Carbon', .002), f'MastRail{s}', 'Mast'); A(cutbox((s * .095, -.166, 1.225), (.020, .012, .020), .005, 'Steel', .001, axis=1), f'MastBolt{s}', 'Mast')
    A(box((0, -.03, 1.263), (.176, .100, .010), 'Rubber', 0), 'MastMouth', 'Mast')
    for s in (1, -1): A(cutbox((s * .092, -.03, 1.080), (.020, .046, .320), .006, 'SteelEdge', .002), f'LiftRod{s}', 'Lift')
    A(cutbox((0, -.03, 1.205), (.196, .060, .064), .014, 'Steel', .004), 'YokeBar', 'Yoke')
    for n, x, top, w, d in (('A', -.066, 1.570, .070, .080), ('B', .066, 1.408, .062, .100)):
        A(hull([(x + a * w / 2 * k, -.03 + b * d / 2 * k, z) for z, k in ((.905, .9), (top - .014, 1), (top, .82)) for a in (-1, 1) for b in (-1, 1)], 'Yellow', .004), 'Fork' + n, 'Fork' + n)
        if D: A(box((x, -.03, top - .075), (w + .008, d + .008, .016), 'Carbon', .001), 'ForkBand' + n, 'Fork' + n); A(box((x, -.03 - d / 2, (top + 1.27) / 2 - .03), (w * .3, .006, (top - 1.27) * .45), 'Brass', 0), 'ForkGroove' + n, 'Fork' + n)
def tread(k, t): # the pose of all tread plates of one side after k plates
    o = {}
    for i, q in enumerate(S0): a, b = shoe(q), shoe(q + k * PITCH); d = (b[2] - a[2] + 180) % 360 - 180; o[f'Shoe{i}_{t}'] = (d, 0, 0, 0, b[0] - a[0], b[1] - a[1])
    return o
def clips(u):
    u.measure(); B = both; st = {'Base': (0, 0, 0), 'Body': (0, 0, 0), 'Torso': (0, 0, 0), 'Mast': (0, 0, 0), 'Lens': (0, 0, 0), 'Lift': (0, 0, 0), 'Yoke': (0, 0, 0), 'ForkA': (0, 0, 0), 'ForkB': (0, 0, 0), 'Lock': (0, 0, 0), 'Skirt': (0, 0, 0), 'Rear': (0, 0, 0), **B(Track_=(0, 0, 0), Pad_=(0, 0, 0), Clamp_=(0, 0, 0))}; G = lambda **k: {**st, **k}
    up = lambda a, b=None: {'ForkA': (0, 0, 0, 0, 0, a), 'ForkB': (0, 0, 0, 0, 0, a if b is None else b)}; pads = lambda y, z=0: B(Pad_=(0, y, 0, 0, 0, z)); lens = lambda x: (0, 0, 0, x, 0, 0); jaw = lambda a: B(Clamp_=(0, 0, a))
    TL = {t: (lambda q, t=t: tread(q, t)) for t in 'LR'}; u.cyc('TreadL', 24, TL['L']); u.cyc('TreadR', 24, TL['R'])
    # two forks that breathe in turn like the pins of a lock, and an eye that runs along its slit
    u.cyc('Idle', 90, lambda q: {**st, 'Body': (.6 * S(q * 2), 1.0 * S(q), 0, .006 * S(q), 0, -.006 - .006 * C(q * 2)), 'Torso': (.8 * S(q * 2 - .1), 1.2 * S(q - .06), 5 * S(q)), 'Mast': (0, 0, 13 * S(q - .08)), 'Lens': lens(.050 * S(q * 2)), **up(.030 * soft(abs(S(q * 1.5)) * 1.4), .045 * soft(abs(S(q * 1.5 + .25)) * 1.4)), **pads(2 * S(q * 2 - .15), .004 * S(q * 2 - .15)), 'Skirt': (2 * S(q * 2 - .2), 0, 0), 'Rear': (3 * max(0, S(q * 2 - .2)), 0, 0), 'Lock': (0, 0, 0, 0, .003 * S(q * 2), 0)})
    def roll(lean, bob, amp): # tracks stay flat, the frame rocks on them
        def f(q): return {**st, 'Body': (lean + amp * S(q), amp * .8 * S(q * 2 + .2), 0, .005 * S(q * 2), 0, -.010 + bob * S(q * 2)), 'Torso': (-lean * .3 + amp * .8 * S(q - .12), -amp * .6 * S(q * 2 + .1), 2 * S(q)), 'Mast': (-lean * .5 - amp * S(q - .2), 0, 4 * S(q)), 'Lens': lens(.03 * S(q)), **B(Track_=(.7 * S(q * 2), 0, 0, 0, 0, .006)), **up(.012 + .010 * S(q * 2 - .2), .012 + .014 * S(q * 2)), **pads(1.6 * S(q * 2 - .2), .006 * S(q * 2 - .2)), 'Skirt': (3 * S(q * 2 - .3), 0, 0), 'Lock': (0, 0, 0, 0, .003 * S(q * 4), 0), 'Rear': (2 + 2 * S(q * 2), 0, 0)}
        return f
    u.cyc('Patrol', 24, roll(2, .005, 1.1)); u.cyc('Chase', 24, roll(5, .009, 1.8)); u.stride = dict(Patrol=PITCH * 4, Chase=PITCH * 4); u.more = dict(pitch=PITCH)
    look = lambda y, x=0, l=0: G(Body=(1, 0, 0, 0, 0, -.012), Torso=(3, 0, y * .4), Mast=(x, 0, y * .75), Lens=lens(l), **up(.05, .02))
    u.seq('Investigate', 60, [(0, look(0)), (8, look(20, 0, .05)), (12, look(48, 2, .02)), (18, look(50, -3, -.03)), (36, look(-48, 2, -.02)), (42, look(-50, -3, .03)), (54, look(0, 5)), (60, look(0))], loop=True, lag={'ForkA': 3, 'ForkB': 5}, over=lambda f: {**up(.018 * S(f / 12), .024 * S(f / 12 + .5)), 'Lens': lens(.02 * S(f / 10))})
    u.seq('Alert', 12, [(0, G()), (3, G(Body=(1, 0, 0, 0, 0, -.028), **up(-.03, -.03), Lens=lens(-.05)), 'o3'), (6, G(Body=(-4, 0, 0, 0, .015, .008), Torso=(-4, 0, 0), Mast=(-5, 0, 0), **up(.17, .20), **pads(-7, .02), Lens=lens(.05), Rear=(16, 0, 0)), 'o'), (12, G(Body=(3, 0, 0, 0, -.01, -.012), Torso=(2, 0, 0), **up(.04, .02)))])
    # Borrowed lock: forks up .45 m, swing over the mast and down, take the lock off the chest, lift it and push it into the door
    lifted = lambda z, r, out=0, **m: G(**{'Lift': (0, 0, 0, 0, 0, min(z, .27)), 'Yoke': (r, 0, 0, 0, 0, 0), **up(out + max(0, z - .27), out + max(0, z - .27) + .06), **m})
    rest = lambda p, at, rot: u.place(p, 'Lock', at, rot); C1 = dict(Body=(-3, 0, 0, 0, .02, -.012), Torso=(-3, 0, 0))
    k12 = lifted(.45, 0, 0, **C1, Mast=(-3, 0, 0), **pads(-5, .015)); k20 = lifted(.30, 78, .06, Body=(1, 0, 0, 0, 0, -.018), Torso=(1, 0, 0)); k28 = lifted(.27, 122, .235, Body=(2, 0, 0, 0, 0, -.022), Torso=(2, 0, 0), **jaw(0)); k28 = rest(k28, (0, -.36, LZ), (0, 0, 0))
    k32 = rest(lifted(.27, 124, .29, Body=(2, 0, 0, 0, 0, -.022), Torso=(2, 0, 0), **jaw(32)), (0, -.47, .855), (4, 0, 0)); k36 = rest(lifted(.27, 118, .28, Body=(-1, 0, 0, 0, .012, -.018), Torso=(-1, 0, 0), **jaw(30)), (0, -.56, .945), (0, 0, 0))
    k42 = rest(lifted(.27, 116, .24, Body=(-4, 0, 0, 0, .03, -.02), Torso=(-4, 0, 0), Mast=(-2, 0, 0), **jaw(14)), (0, -.585, 1.150), (-3, 0, 0)); push = lambda y, a: rest(lifted(.27, a - 9, .27, Body=(4, 0, 0, 0, -.045, -.018), Torso=(4, 0, 0), Mast=(2, 0, 0), **jaw(0)), (0, y, 1.150), (0, 0, 0))
    k50 = push(-.80, 102); k47 = push(-.76, 103); k51 = push(-.785, 102); k54 = rest(lifted(.27, 100, .14, Body=(-3, 0, 0, 0, .035, -.02), Torso=(-3, 0, 0), Rear=(14, 0, 0)), (0, -.62, 1.13), (0, 0, 0)); k64 = rest(lifted(.27, 112, .22, **jaw(26)), (0, -.52, .92), (0, 0, 0)); k70 = rest(lifted(.27, 104, .10, **jaw(26)), (0, LY - .02, LZ), (0, 0, 0))
    u.seq('Action', 87, [(0, G()), (4, G(Body=(1, 0, 0, 0, 0, -.026), **up(-.04, -.04)), 'o'), (12, k12, 'o'), (15, k12), (22, k20), (28, k28, 'io'), (32, k32), (36, k36), (42, k42), (47, k47, 'i'), (50, k50, 'o'), (51, k51), (55, k54, 'o'), (64, k64), (70, k70), (77, lifted(.25, 20, 0)), (81, lifted(.10, 0, 0)), (84, G(**up(-.030, -.030), Body=(1, 0, 0, 0, 0, -.018)), 'i'), (87, G())], over=lambda f: {'Lens': lens(.04 * S(f / 18))}); u.event('Action', Warn=0, Raised=12, Grip=32, Lock=36, ActiveOn=36, Seal=50, ActiveOff=51, Ready=87)
    u.seq('Hit', 6, [(0, {}), (2, {'Body': (-2, 0, 0, 0, .012, -.008), 'Torso': (-3, 0, 5), 'Mast': (-5, 0, 8), 'Lens': lens(.03), **up(-.03, .02), **pads(4, 0), 'Rear': (10, 0, 0)}, 'o3'), (6, {})])
    lift = lambda t, a, z: {'Track_' + t: (a, 0, 0, 0, 0, z)}
    u.seq('Stagger', 18, [(0, G()), (3, G(Body=(-7, -5, 0, 0, .045, .012), Torso=(-6, 0, -12), Mast=(-9, 0, 20), **up(.10, -.05), **pads(-9, .02), Skirt=(-16, 0, 0), Rear=(22, 0, 0), Lock=(0, 5, 0, 0, -.015, 0), **lift('L', -5, .052), **lift('R', -2, .024)), 'o3'), (8, G(Body=(6, 5, 0, .015, -.02, -.030), Torso=(6, 4, 10), Mast=(8, 0, -16), **up(-.06, .05), **pads(5, -.008), Skirt=(10, 0, 0)), 'i'), (12, G(Body=(-1, -2, 0, 0, 0, -.006), Mast=(-2, 0, 6), **up(.02, 0))), (18, G())])
    lim = G(Body=(3, 3, 0, .008, 0, -.030), Torso=(8, 3, 8), Mast=(10, 0, 14), **up(-.10, -.03), **pads(7, -.012), Skirt=(6, 0, 0), Rear=(14, 0, 0), Lock=(0, -5, 0, 0, -.012, -.006), **jaw(9))
    def shake(f): j = 1 if f % 20 < 6 else .1; return {'Torso': (1.2 * S(f / 60), 0, 2 * j * S(f / 5)), 'Mast': (2 * j * S(f / 4), 0, 7 * j * S(f / 5)), 'Lens': lens(.05 * S(f / 6)), 'ForkA': (0, 0, 0, 0, 0, .05 * j * abs(S(f / 5))), 'ForkB': (0, 0, 0, 0, 0, .06 * j * abs(S(f / 4))), 'Rear': (10 * j * abs(S(f / 5)), 0, 0), 'Clamp_L': (0, 0, 12 * j * abs(S(f / 5))), 'Pad_R': (0, 4 * j * S(f / 4), 0)}
    u.seq('Disabled', 60, [(0, lim), (60, lim)], loop=True, over=shake)
    # running down: the forks telescope shut one after the other, the trunk sinks between the tracks
    low = G(Body=(3, 0, 0, 0, 0, -.085), Torso=(9, 0, 0), Mast=(9, 0, 0), **up(-.330, -.155), **pads(13, -.03), Skirt=(4, 0, 0), Rear=(18, 0, 0), Lens=lens(-.05))
    u.seq('Shutdown', 45, [(0, G()), (6, G(Body=(-2, 0, 0, 0, .01, .004), Mast=(-3, 0, 8), **up(.10, .10), **pads(-4, .01)), 'o'), (14, G(Body=(1, 0, 0, 0, 0, -.03), Mast=(2, 0, -6), **up(.03, -.155)), 'i'), (17, G(Body=(1, 0, 0, 0, 0, -.036), Mast=(2, 0, -4), **up(.03, -.135)), 'o'), (24, G(Body=(2, 0, 0, 0, 0, -.05), Torso=(3, 0, 0), Mast=(3, 0, 0), **up(-.330, -.155), **pads(4, -.01)), 'i'), (27, G(Body=(2, 0, 0, 0, 0, -.055), Torso=(4, 0, 0), Mast=(4, 0, 0), **up(-.305, -.155), **pads(6, -.01)), 'o'), (34, low, 'i'), (36, low | {'Body': (3, 0, 0, 0, 0, -.074)}, 'o'), (39, low, 'i'), (45, low)])
    # shot over: rears up on one track, hangs for a moment, falls on its side and loses the lock
    ALLB = ['Track', 'Shoe', 'Pad', 'Torso', 'Body', 'Mast', 'Fork']; tip = lambda a, x, **m: u.drop(G(**{'Base': (0, a, 0, x, 0, 0), **m}), ALLB, bone='Base'); side_ = dict(Torso=(3, 0, 5), Mast=(5, 7, 10), Skirt=(-14, 0, 0), Rear=(24, 0, 0), Track_R=(0, -7, 3, 0, 0, .02), **pads(4, 0))
    end = tip(97, .50, **side_, **up(.10, .16), **jaw(30)); end0 = dict(end); end = u.place(end, 'Lock', (.86, -.52, .058), (90, 0, 24)); mid = tip(28, .10, Torso=(-3, -4, -6), Mast=(-5, -7, -10), **up(.10, .02)); fly = u.place(tip(70, .36, **side_, **up(.14, .10)), 'Lock', (.76, -.46, .36), (40, 60, 12)); hop = u.place({**end0, 'Base': (0, 94, 0, .50, 0, end0['Base'][5] + .03)}, 'Lock', (.82, -.50, .16), (70, 20, 20))
    u.seq('Death', 45, [(0, G()), (3, tip(9, .03, Body=(-6, 0, 0, 0, .03, .01), Torso=(-7, 6, -14), Mast=(-9, 6, 16), **up(-.06, .08), **pads(-9, .02), Lock=(0, 0, 8, 0, -.02, 0)), 'o3'), (11, mid, 'o'), (15, tip(33, .12, Torso=(0, 3, 0), Mast=(0, 6, 4), **up(.04, .08), Lock=(0, 0, 10, 0, -.03, 0))), (21, fly, 'i'), (24, end, 'i'), (27, hop, 'o'), (31, end, 'i'), (38, end | {'Mast': (5, 10, 12), 'Rear': (34, 0, 0)}), (45, end | {'Mast': (5, 10, 12), 'Rear': (34, 0, 0)})])
def gear(k): # the lock in the door, for the game: the block and two bars that slide out to both sides
    P = {}
    def add(set_): 
        P[set_] = []
        def A(solid, name, bone=None, cell=31): o = k.add(solid, f'Seal_{set_}_{name}', 'Seal', 'Seal'); o['cell'] = cell; P[set_].append(o); return o
        return A
    A = add('SealLock'); LZ2 = 1.15; lock(A, (0, -.055, LZ2), None)
    for q in (0, 1): # seen from both sides of the door
        with k.at(M.Identity(4) if not q else M.Rotation(math.pi, 4, 'Z')):
            if q: lock(A, (0, -.055, LZ2), None)
            A(cutbox((0, -.02, LZ2 + .235), (.300, .075, .110), .02, 'Hull', .005), f'Head{q}'); A(cutbox((0, -.02, LZ2 - .235), (.300, .075, .110), .02, 'Hull', .005), f'Foot{q}')
    for s, n in ((-1, 'SealLeft'), (1, 'SealRight')):
        A = add(n)
        for i, z in enumerate((LZ2 + .235, LZ2 - .235)):
            A(cutbox((s * .74, 0, z), (1.28, .070, .076), .014, 'Yellow', .004, axis=0), f'Bar{i}'); A(cutbox((s * 1.10, 0, z), (.90, .094, .102), .018, 'Hull', .004, axis=0), f'Sleeve{i}'); A(cutbox((s * 1.52, 0, z), (.10, .150, .170), .022, 'Steel', .004, axis=0), f'Foot{i}'); A(box((s * .95, -.049, z), (.44, .008, .018), 'Amber', 0), f'LightF{i}', cell=4); A(box((s * .95, .049, z), (.44, .008, .018), 'Amber', 0), f'LightB{i}', cell=4)
            for j in range(3): A(box((s * (.36 + j * .10), 0, z), (.035, .074, .080), 'Carbon', .001), f'Mark{i}{j}')
        A(hull([(s * x, y, z) for x, y, z in ((.72, -.022, LZ2 + .19), (.80, -.022, LZ2 + .19), (.72, .022, LZ2 + .19), (.80, .022, LZ2 + .19), (1.36, -.022, LZ2 - .19), (1.44, -.022, LZ2 - .19), (1.36, .022, LZ2 - .19), (1.44, .022, LZ2 - .19))], 'Hull', .003), 'BraceA'); A(hull([(s * x, y, z) for x, y, z in ((.72, -.020, LZ2 - .19), (.80, -.020, LZ2 - .19), (.72, .020, LZ2 - .19), (.80, .020, LZ2 - .19), (1.36, -.020, LZ2 + .19), (1.44, -.020, LZ2 + .19), (1.36, .020, LZ2 + .19), (1.44, .020, LZ2 + .19))], 'Hull', .003), 'BraceB')
    return P
VIEW = dict(target=(0, .0, .79), size=1.95, res=(560, 620))
SHEET = [('Idle', 0), ('Idle', 30), ('Patrol', 6), ('Investigate', 14), ('Alert', 6), ('Action', 12), ('Action', 22), ('Action', 30), ('Action', 36), ('Action', 42), ('Action', 50), ('Action', 64), ('Stagger', 3), ('Shutdown', 45), ('Death', 12), ('Death', 45)]
WIDE = 2.5; LOOK = (0, -.1, .75); ANGLE = (-48, 12)
