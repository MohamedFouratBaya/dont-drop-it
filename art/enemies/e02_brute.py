# E02 Brute: a squat demolition machine. One huge telescoping ram on its right, a small counterweight hand on its left, a red slit of a head between slab shoulders and orange fins on its back.
from unit import *
RA, RB = V((-.50, .02, 1.66)), V((-.520, -.205, .18)); AX = (RB - RA).normalized(); on = lambda k: RA.lerp(RB, k); slide = lambda d: tuple(AX * d)
HI, KN, AN = V((.185, .05, 1.10)), V((.200, -.105, .655)), V((.195, .045, .205)); LS, LE, LW = V((.47, .02, 1.66)), V((.485, .045, 1.24)), V((.485, -.075, .93))
def bones():
    B = dict(Root=(None, (0, 0, 0), (0, 0, .2)), Body=('Root', (0, .05, 1.12), (0, .05, 1.28)), Waist=('Body', (0, .05, 1.28), (0, .05, 1.40)), Chest=('Waist', (0, .05, 1.40), (0, .05, 1.75)), Head=('Chest', (0, -.22, 1.74), (0, -.42, 1.74)), Bib=('Waist', (0, -.27, 1.40), (0, -.27, 1.25)),
        RamCap=('Chest', (-.42, .02, 1.72), (-.60, .02, 1.72)), RamArm=('Chest', RA, on(.2)), RamSleeve=('RamArm', on(.36), on(.5)), RamWrist=('RamSleeve', on(.52), on(.6)), RamFist=('RamWrist', on(.60), on(.98)), RamPad=('RamWrist', on(.55) + V((-.20, 0, 0)), on(.62) + V((-.20, 0, 0))),
        ArmCap=('Chest', (.38, .02, 1.70), (.55, .02, 1.70)), ArmUpper=('Chest', LS, LE), ArmFore=('ArmUpper', LE, LW), ArmHand=('ArmFore', LW, LW + V((0, -.03, -.12))), ArmThumb=('ArmHand', (.42, -.12, .89), (.42, -.14, .80)), ArmGrip=('ArmHand', (.50, -.13, .85), (.50, -.14, .76)),
        FinCore=('Chest', (0, .33, 1.68), (0, .33, 1.95)))
    for t, s in (('L', 1), ('R', -1)):
        f = lambda p: (p[0] * s, p[1], p[2]); u = lambda n: f'{n}_{t}'
        for i in range(3): B[u(f'Fin{i + 1}')] = ('Chest', f((.075 + i * .055, .33, 1.68)), f((.075 + i * .055, .33, 1.95)))
        for i in range(2): B[u(f'Shut{i + 1}')] = ('Chest', f((.062 + i * .118, .375, 1.575)), f((.062 + i * .118, .375, 1.48)))
        B.update({u('Thigh'): ('Body', f(HI), f(KN)), u('Shin'): (u('Thigh'), f(KN), f(AN)), u('Foot'): (u('Shin'), f(AN), f((.195, -.35, .06)))})
    B['Sensor'] = ('Head', (0, -.40, 1.70), (0, -.46, 1.70)); B['Weak'] = ('FinCore', (0, .40, 1.90), (0, .5, 1.90)); B['ToolTip'] = ('RamFist', on(1), on(1.05)); B['GroundFX'] = ('Root', (0, -.4, 0), (0, -.4, .1)); return B
def build(u):
    A = u.add; D = not u.lite
    # torso: a wide wedge, thick at the collar and narrow at the waist
    A(hull(sym((.30, -.16, 1.83), (.33, .26, 1.82), (.37, -.27, 1.72), (.38, .33, 1.70), (.375, -.24, 1.56), (.37, .36, 1.56), (.21, -.20, 1.36), (.22, .27, 1.36), (.12, -.30, 1.70)), 'Hull', .010), 'Chest', 'Chest')
    A(hull(sym((.165, -.385, 1.66), (.31, -.325, 1.60), (.10, -.375, 1.40), (.215, -.30, 1.41), (.165, -.26, 1.68), (.31, -.22, 1.63), (.12, -.22, 1.37), (.23, -.20, 1.38)), 'Hull', .008), 'Breast', 'Chest'); br = u.last
    u.hazard(br, (.165, -.35, 1.515), (0, 1, 0), (0, 0, 1), .17, .135, 3, 'HazChest', 'Chest', 1.0)
    A(hull(sym((.17, -.21, 1.44), (.19, .21, 1.44), (.14, -.17, 1.24), (.16, .19, 1.24)), 'Carbon', .006), 'Waist', 'Waist')
    A(hull(sym((.145, -.345, 1.42), (.125, -.355, 1.37), (.075, -.30, 1.20), (.16, -.20, 1.42), (.085, -.20, 1.20), (.13, -.21, 1.30)), 'Ceramic', .007), 'Bib', 'Bib')
    if D:
        for i in range(3): z = 1.385 - i * .055; A(hull(sym((.17 - i * .012, .20, z), (.17 - i * .012, .27 - i * .014, z), (.16 - i * .012, .20, z - .042), (.16 - i * .012, .262 - i * .014, z - .042)), 'Hull', .004), f'BackRib{i}', 'Waist')
    A(hull(sym((.125, -.20, 1.25), (.15, .22, 1.25), (.105, -.22, 1.10), (.14, .25, 1.10), (.07, -.16, .87), (.08, .15, .87)), 'Hull', .008), 'Pelvis', 'Body'); A(hull(sym((.078, -.275, 1.215), (.085, -.255, 1.06), (.05, -.20, .89), (.078, -.18, 1.22), (.085, -.16, 1.06), (.05, -.13, .88)), 'Hull', .006), 'Codpiece', 'Body')
    A(hull(sym((.10, .24, 1.20), (.115, .295, 1.12), (.06, .20, .90), (.10, .16, 1.20), (.06, .12, .90)), 'Hull', .006), 'Rump', 'Body')
    def chest(s):
        # the ivory collar slabs that hide the head from the side
        A(hull([(.155, -.345, 1.835), (.145, -.405, 1.77), (.215, -.385, 1.565), (.335, -.31, 1.60), (.35, -.29, 1.79), (.29, -.265, 1.855), (.155, -.22, 1.85), (.20, -.25, 1.57), (.34, -.20, 1.62), (.35, -.18, 1.80), (.29, -.17, 1.86)], 'Ceramic', .008), 'Slab_', 'Chest')
        A(hull([(.17, -.17, 1.90), (.31, -.13, 1.885), (.17, .16, 1.91), (.32, .20, 1.88), (.15, -.21, 1.82), (.34, -.18, 1.80), (.15, .20, 1.80), (.35, .24, 1.79)], 'Hull', .008), 'Yoke_', 'Chest')
        A(hull([(.27, -.20, 1.58), (.385, -.17, 1.60), (.385, .18, 1.60), (.27, .24, 1.58), (.24, -.16, 1.40), (.31, -.12, 1.42), (.31, .14, 1.42), (.24, .20, 1.40)], 'Hull', .007), 'Flank_', 'Chest')
        if D:
            for i in range(3): A(box((.362 - i * .022, .02, 1.545 - i * .045), (.03, .20 - i * .02, .020), 'Steel', .003, rot=(0, .45, 0)), f'FlankVent{i}_', 'Chest')
            A(beam((.10, .24, 1.33), (.10, .20, 1.17), [(0, .036, .036, .009), (.48, .036, .036, .009), (.5, .022, .022, .005), (1, .022, .022, .005)], 'SteelEdge', .001), 'WaistRod_', 'Waist')
    u.both(chest)
    # head: a hood over a deep recess, the slit far inside
    A(hull(sym((.105, -.235, 1.925), (.130, -.415, 1.865), (.145, -.445, 1.785), (.150, -.20, 1.80), (.12, -.12, 1.90)), 'Hull', .008), 'Hood', 'Head'); A(box((0, -.335, 1.715), (.185, .10, .12), 'Rubber', .002), 'Recess', 'Head'); A(box((0, -.392, 1.712), (.115, .030, .068), 'Carbon', .004), 'SensorBed', 'Head'); A(box((0, -.411, 1.714), (.078, .016, .030), 'Sensor', 0), 'Slit', 'Head', 0)
    for s in (1, -1): A(hull([(s * .088, -.43, 1.79), (s * .125, -.42, 1.79), (s * .070, -.405, 1.655), (s * .12, -.38, 1.655), (s * .088, -.33, 1.79), (s * .125, -.32, 1.79), (s * .075, -.33, 1.655), (s * .12, -.32, 1.655)], 'Hull', .004), f'HoodPost{s}', 'Head')
    A(hull(sym((.075, -.420, 1.675), (.095, -.40, 1.63), (.075, -.33, 1.675), (.095, -.33, 1.63)), 'Hull', .004), 'Chin', 'Head')
    # the back: base of the fins, four shutters with heat behind them
    A(hull(sym((.235, .19, 1.75), (.225, .47, 1.735), (.24, .20, 1.60), (.24, .455, 1.60), (.23, .30, 1.56)), 'Hull', .007), 'FinBase', 'Chest'); A(hull(sym((.25, .30, 1.60), (.25, .372, 1.60), (.235, .30, 1.45), (.235, .372, 1.45)), 'Carbon', .004), 'ShutterBed', 'Chest')
    A(hull(sym((.215, .30, 1.445), (.215, .385, 1.445), (.12, .27, 1.27), (.12, .34, 1.27)), 'Hull', .006), 'BackPlate', 'Chest')
    fin = [(.165, 1.72), (.135, 2.09), (.160, 2.13), (.545, 2.13), (.570, 2.10), (.560, 1.76), (.520, 1.72)]
    for i, x in enumerate((-.0205, .0205)): A(side(fin, x - .010, x + .010, 'Orange', .003), f'Fin0{i}', 'FinCore')
    if D: A(box((0, .35, 1.86), (.028, .24, .20), 'Carbon', .003), 'FinHeart', 'FinCore')
    A(box((0, .33, 1.755), (.40, .30, .020), 'AmberDeep', 0), 'FinHeat', 'FinCore', 1)
    def back(s):
        for i in range(3):
            x = .075 + i * .055; A(side([(y, z - i * .012) for y, z in fin], x - .0125, x + .0125, 'Orange', .003), f'Fin{i + 1}_', f'Fin{i + 1}_')
            if D: A(side([(.205, 1.73), (.195, 1.90), (.50, 1.90), (.50, 1.73)], x + .0125, x + .024, 'Carbon', 0), f'FinSpacer{i + 1}_', f'Fin{i + 1}_')
        for i in range(2):
            x = .062 + i * .118; A(box((x, .374, 1.522), (.080, .008, .075), 'Heat', 0), f'Glow{i}_', 'Chest', 1); A(hull([(x - .052, .372, 1.585), (x + .052, .372, 1.585), (x - .052, .400, 1.578), (x + .052, .400, 1.578), (x - .050, .380, 1.468), (x + .050, .380, 1.468), (x - .050, .408, 1.474), (x + .050, .408, 1.474)], 'Hull', .004), f'Shutter{i}_', f'Shut{i + 1}_')
            if D: A(box((x, .409, 1.505), (.066, .010, .016), 'Steel', .002), f'ShutterLip{i}_', f'Shut{i + 1}_')
    u.both(back)
    # the ram: shoulder block, two sleeves that slide into each other, wrist and fist
    A(hull([(-.35, -.24, 1.88), (-.40, -.17, 1.985), (-.40, .20, 1.985), (-.35, .28, 1.88), (-.63, -.15, 1.97), (-.63, .18, 1.97), (-.715, -.21, 1.85), (-.715, .24, 1.85), (-.72, -.23, 1.62), (-.72, .24, 1.62), (-.67, -.26, 1.56), (-.67, .27, 1.56), (-.37, -.27, 1.60), (-.37, .28, 1.60), (-.42, -.23, 1.52), (-.42, .23, 1.52), (-.62, -.22, 1.49), (-.62, .23, 1.49)], 'Hull', .011), 'RamPauldron', 'RamCap'); rp = u.last
    A(hull([(-.36, -.285, 1.70), (-.50, -.292, 1.735), (-.515, -.292, 1.60), (-.38, -.28, 1.575), (-.36, -.22, 1.72), (-.50, -.22, 1.75), (-.515, -.22, 1.58), (-.38, -.22, 1.56)], 'Ceramic', .006), 'RamCollar', 'RamCap'); u.hazard(rp, (-.70, -.02, 1.74), (1, 0, 0), (0, 0, 1), .22, .15, 4, 'HazRamCap', 'RamCap', 1.0); u.mark(rp, (-.615, -.24, 1.80), (0, 1, 0), (0, 0, 1), word(u.id, .075), 'White', 'IdRam', 'RamCap')
    axle(u, (-.40, .02, 1.66), .10, .20, 'Steel', 'RamArm', 'RamAxle', 8)
    A(beam(RA, RB, [(.02, .26, .30, .05), (.34, .26, .30, .05)], 'Carbon', .006), 'RamCore', 'RamArm'); A(beam(RA, RB, [(.10, .30, .35, .06), (.17, .30, .35, .06)], 'Steel', .005), 'RamRing1', 'RamArm')
    A(beam(RA, RB, [(.205, .33, .40, .05), (.24, .365, .455, .075), (.355, .355, .445, .07), (.385, .32, .40, .05)], 'Hull', .009), 'RamBlock1', 'RamArm')
    A(beam(RA, RB, [(.22, .275, .33, .045), (.54, .275, .33, .045)], 'Steel', .005), 'Sleeve1', 'RamSleeve'); A(beam(RA, RB, [(.405, .33, .43, .05), (.435, .375, .50, .08), (.515, .37, .495, .08), (.54, .33, .44, .05)], 'Hull', .009), 'RamBlock2', 'RamSleeve')
    A(beam(RA, RB, [(.38, .235, .27, .04), (.66, .235, .27, .04)], 'SteelEdge', .004), 'Sleeve2', 'RamWrist'); A(beam(RA, RB, [(.555, .33, .47, .06), (.595, .33, .47, .06)], 'Carbon', .006), 'WristBlock', 'RamWrist')
    A(beam(RA, RB, [(.58, .32, .50, .04), (.625, .395, .60, .075), (.80, .40, .635, .06), (.955, .40, .65, .055), (1.0, .345, .58, .05)], 'Hull', .012), 'Fist', 'RamFist'); fs = u.last
    u.hazard(fs, on(.885) + V((0, -.32, 0)), (0, 1, 0), (0, 0, 1), .34, .22, 4, 'HazFist', 'RamFist', 1.0); u.hazard(fs, on(.885) + V((-.2, 0, 0)), (1, 0, 0), (0, 0, 1), .46, .20, 5, 'HazFistSide', 'RamFist', 1.0)
    A(hull([on(.53) + V(p) for p in ((-.175, -.15, 0), (-.215, -.13, .02), (-.175, .15, 0), (-.215, .13, .02), (-.175, -.13, .15), (-.21, -.11, .13), (-.175, .13, .15), (-.21, .11, .13))], 'Orange', .005), 'WristPad', 'RamPad')
    A(beam(RA, RB, [(.985, .30, .52, .04), (1.012, .28, .50, .04)], 'Steel', .004), 'FistSole', 'RamFist')
    if D:
        for i in range(3): A(beam(RA, RB, [(.655 + i * .047, .412, .24 - i * .02, .012), (.673 + i * .047, .412, .24 - i * .02, .012)], 'Carbon', .002), f'FistSlot{i}', 'RamFist')
        for s in (1, -1): A(beam(on(.14) + V((s * .10, .19, 0)), on(.48) + V((s * .10, .215, 0)), [(0, .042, .042, .01), (.5, .042, .042, .01), (.52, .024, .024, .006), (1, .024, .024, .006)], 'SteelEdge', .001), f'RamRod{s}', 'RamArm')
    # the left arm: half the size, a hand with a thumb and two blunt fingers
    A(hull([(.36, -.15, 1.80), (.40, -.11, 1.87), (.40, .15, 1.87), (.36, .19, 1.80), (.53, -.10, 1.845), (.53, .14, 1.845), (.60, -.13, 1.74), (.60, .16, 1.74), (.60, -.14, 1.56), (.60, .17, 1.56), (.39, -.17, 1.58), (.39, .18, 1.58), (.55, -.13, 1.50), (.55, .15, 1.50)], 'Hull', .008), 'ArmPauldron', 'ArmCap')
    A(hull([(.44, -.19, 1.775), (.555, -.175, 1.76), (.61, -.09, 1.72), (.615, -.09, 1.575), (.565, -.18, 1.54), (.42, -.195, 1.58), (.46, -.11, 1.80), (.55, -.09, 1.80), (.55, -.08, 1.53), (.43, -.12, 1.54)], 'Ceramic', .006), 'ArmShell', 'ArmCap')
    axle(u, (.40, .02, 1.66), .07, .14, 'Steel', 'ArmUpper', 'ArmAxle', 8); A(beam(LS, LE, [(.05, .15, .18, .035), (.40, .15, .18, .035), (.45, .19, .23, .04), (.82, .18, .22, .04), (.92, .13, .16, .03)], 'Hull', .007), 'ArmUpper', 'ArmUpper'); axle(u, LE, .062, .20, 'Steel', 'ArmFore', 'ElbowAxle')
    A(beam(LE, LW, [(.06, .16, .18, .03), (.22, .205, .25, .045), (.86, .20, .24, .045), (.98, .16, .19, .03)], 'Hull', .007), 'ArmFore', 'ArmFore'); A(hull([(.50, -.13, 1.22), (.605, -.10, 1.21), (.61, .07, 1.23), (.61, .02, 1.00), (.60, -.18, 1.01), (.50, -.195, 1.03), (.50, .08, 1.24), (.50, .03, 1.01)], 'Ceramic', .006), 'ForeShell', 'ArmFore'); A(hull([(.41, -.10, 1.24), (.55, -.10, 1.24), (.41, -.185, 1.13), (.55, -.185, 1.13), (.42, -.08, 1.12), (.54, -.08, 1.12)], 'Ceramic', .005), 'ForeTop', 'ArmFore')
    A(cutbox((.485, -.085, .885), (.155, .175, .12), .028, 'Hull', .006), 'Hand', 'ArmHand')
    for i in range(2): A(hull([(.455 + i * .062, -.165, .86), (.510 + i * .062, -.165, .86), (.455 + i * .062, -.10, .84), (.510 + i * .062, -.10, .84), (.458 + i * .062, -.165, .765), (.506 + i * .062, -.165, .765), (.458 + i * .062, -.095, .755), (.506 + i * .062, -.095, .755)], 'Hull', .004), f'Finger{i}', 'ArmGrip')
    A(hull([(.395, -.155, .90), (.430, -.155, .90), (.395, -.09, .90), (.430, -.09, .90), (.40, -.18, .80), (.43, -.18, .80), (.40, -.12, .79), (.43, -.12, .79)], 'Hull', .004), 'Thumb', 'ArmThumb')
    def leg(s):
        axle(u, (.13, HI.y, HI.z), .085, .16, 'Steel', 'Thigh_', 'HipAxle_', 8)
        A(beam(HI, KN, [(-.16, .16, .24, .04), (.05, .235, .33, .06), (.55, .235, .30, .055), (.85, .19, .22, .04), (.97, .15, .17, .03)], 'Hull', .009), 'Thigh_', 'Thigh_'); A(hull([(.20, .20, 1.17), (.305, .15, 1.15), (.31, -.10, 1.10), (.315, -.13, .90), (.305, .10, .82), (.20, .17, .85), (.20, -.12, 1.14), (.20, -.15, .88)], 'Hull', .007, ), 'ThighPlate_', 'Thigh_')
        axle(u, KN, .075, .215, 'Steel', 'Shin_', 'KneeAxle_'); A(hull([(.105, -.225, .905), (.275, -.225, .905), (.095, -.265, .77), (.29, -.265, .77), (.115, -.215, .60), (.275, -.215, .60), (.115, -.13, .915), (.265, -.13, .915), (.10, -.12, .62), (.285, -.12, .62)], 'Ceramic', .008), 'KneePad_', 'Shin_')
        A(beam(KN, AN, [(.06, .17, .20, .035), (.22, .235, .30, .05), (.72, .245, .32, .055), (.90, .20, .25, .04), (1.0, .15, .18, .03)], 'Hull', .009), 'Shin_', 'Shin_'); A(hull([(.105, -.195, .60), (.29, -.195, .60), (.092, -.215, .50), (.303, -.215, .50), (.10, -.155, .295), (.295, -.155, .295), (.11, -.10, .60), (.285, -.10, .60), (.10, -.06, .30), (.29, -.06, .30)], 'Hull', .007), 'ShinPlate_', 'Shin_'); u.hazard(u.last, (.197, -.20, .455), (0, 1, 0), (0, 0, 1), .15, .12, 3, 'HazShin_', 'Shin_', 1.0)
        A(hull([(.12, .15, .70), (.275, .15, .70), (.115, .215, .60), (.285, .215, .60), (.125, .205, .46), (.27, .205, .46), (.13, .09, .68), (.26, .09, .68), (.13, .11, .46), (.26, .11, .46)], 'Ceramic', .006), 'CalfPad_', 'Shin_')
        if D: A(beam((.197, .165, .44), (.197, .125, .20), [(0, .045, .045, .011), (.5, .045, .045, .011), (.52, .026, .026, .006), (1, .026, .026, .006)], 'SteelEdge', .001), 'ShinRod_', 'Shin_')
        axle(u, AN, .065, .19, 'Steel', 'Foot_', 'AnkleAxle_'); A(hull([(.105, .165, .235), (.285, .165, .235), (.105, -.075, .285), (.285, -.075, .285), (.085, -.14, .195), (.305, -.14, .195), (.075, .205, .10), (.315, .205, .10), (.075, .20, .02), (.315, .20, .02), (.072, -.20, .02), (.318, -.20, .02), (.075, -.20, .14), (.315, -.20, .14)], 'Hull', .009), 'Boot_', 'Foot_')
        A(hull([(.098, -.17, .20), (.292, -.17, .20), (.080, -.18, .02), (.310, -.18, .02), (.105, -.40, .135), (.285, -.40, .135), (.090, -.47, .075), (.30, -.47, .075), (.090, -.485, .02), (.30, -.485, .02)], 'Hull', .008), 'Toe_', 'Foot_'); A(cutbox((.195, -.14, .012), (.20, .56, .024), .03, 'Rubber', .003), 'Sole_', 'Foot_')
        if D: A(box((.195, -.30, .175), (.10, .11, .018), 'Steel', .003, rot=(-.28, 0, 0)), 'ToePlate_', 'Foot_')
    u.both(leg)
def legs(): return [dict(name='foot_' + t, bones=[f'{b}_{t}' for b in ('Thigh', 'Shin', 'Foot')], ball=(.195 * s, -.42, 0), heel=(.195 * s, .20, 0)) for t, s in (('L', 1), ('R', -1))]
RAM = ['RamArm', 'RamSleeve', 'RamWrist', 'RamFist', 'RamPad']; ARM = ['ArmUpper', 'ArmFore', 'ArmHand', 'ArmThumb', 'ArmGrip']
def clips(u):
    bent = lambda p, a: p | {'RamSleeve': (a, 0, 0, *p['RamSleeve'][3:]), 'RamWrist': (a, 0, 0, *p['RamWrist'][3:])} # the front of the ram folds down so that its face lands flat
    B = both; vent = lambda k: {**B(Fin1_=(0, 16 * k, 0), Fin2_=(0, 31 * k, 0), Fin3_=(0, 47 * k, 0), Shut1_=(58 * k, 0, 0), Shut2_=(66 * k, 0, 0)), 'FinCore': (0, 0, 0, 0, 0, .02 * k)}
    tel = lambda a, b=None: {'RamSleeve': (0, 0, 0, *slide(a)), 'RamWrist': (0, 0, 0, *slide(a if b is None else b))} # longer or shorter ram
    st = {'Body': (2, 0, 0, 0, 0, -.045), 'Chest': (2, 0, 0), 'RamArm': (-6, 3, 0), 'ArmUpper': (-5, -6, 0), 'ArmFore': (-14, 0, 0), 'foot_L': (.04, -.03, 0, 0, 9), 'foot_R': (-.02, .05, 0, 0, 9), **vent(0), **tel(-.03)}
    G = lambda **k: {**st, **k}
    def idle(q): return {**st, 'Body': (2 + 1.6 * S(q), 1.4 * S(q), 1.2 * S(q), .018 * S(q), 0, -.05 - .012 * C(q * 2)), 'Chest': (2 + 1.8 * S(q - .08), -1 * S(q), 2 * S(q - .1)), 'Head': (3 * S(q * 2), 0, 11 * S(q - .1)), 'RamArm': (-4 + 2.5 * S(q - .12), 3 + S(q), 0), **tel(-.03 + .012 * S(q - .2), -.03 + .018 * S(q - .25)), 'ArmUpper': (-5 + 3 * S(q - .1), -6, 0), 'ArmFore': (-14 + 4 * S(q - .2), 0, 0), 'ArmGrip': (-12 * max(0, S(q * 2)), 0, 0), 'ArmThumb': (10 * max(0, S(q * 2)), 0, 0), 'Bib': (-2 * S(q), 0, 0), **B(Shut1_=(9 + 9 * S(q * 2), 0, 0), Shut2_=(9 + 9 * S(q * 2 - .12), 0, 0), Fin3_=(0, 2 + 2 * S(q * 2), 0), Fin2_=(0, 1 + S(q * 2), 0))}
    u.cyc('Idle', 90, idle)
    # each step: the weight falls on the foot, the whole machine sinks, the ram swings late
    def walk(stride, duty, lift, lean, drop, bob, heave):
        def f(q):
            o = dict(st); a = S(q + .25 - duty / 2); w = C(q - duty / 2); hit = max(0, C(2 * q - .10)) ** 3
            for t, h in (('L', 0), ('R', .5)): x = step(q + h, stride, duty, lift, 13, 9); s = 1 if t == 'L' else -1; o['foot_' + t] = (x[0] + .035 * s, x[1] + .02, x[2], x[3], 6)
            o['Body'] = (lean * .6 + 2 * hit, 4.5 * w, 6 * a, .055 * w, 0, -drop - bob * C(2 * q - .10)); o['Waist'] = (0, -2 * w, -3 * a); o['Chest'] = (lean * .4 + 3 * hit, -4 * w, -9 * a); o['Head'] = (-lean * .7 - 4 * hit, 0, 8 * a)
            o['RamCap'] = (0, 5 * hit, 0); o['RamArm'] = (-9 - lean * .9 - heave * S(q + .25 - duty / 2 - .06), 4 + 2 * w, 0); o.update(tel(-.085 + .015 * hit, -.10 + .03 * max(0, C(2 * q - .2)) ** 3)); o['ArmUpper'] = (-6 + heave * 1.5 * S(q + .25 - duty / 2 - .04), -7, 0); o['ArmFore'] = (-26 - 10 * a, 0, 0); o['Bib'] = (-5 * hit, 0, 0); o['ArmCap'] = (0, -4 * hit, 0); o.update(B(Shut1_=(26 * hit, 0, 0), Shut2_=(26 * hit, 0, 0), Fin3_=(0, 3 * hit, 0))); return o
        return f
    u.cyc('Patrol', 42, walk(1.24, .64, .11, 5, .095, .022, 9)); u.cyc('Chase', 32, walk(1.52, .56, .13, 13, .125, .030, 13)); u.stride = dict(Patrol=1.24, Chase=1.52)
    look = lambda y, x=0: G(Body=(5, 0, y * .22, 0, 0, -.09), Waist=(0, 0, y * .15), Chest=(5, 0, y * .30), Head=(x, 0, y * .45), RamArm=(-9, 4, 0), ArmUpper=(-14, -10, 0), ArmFore=(-34, 0, 0))
    u.seq('Investigate', 60, [(0, look(0)), (12, look(42, 5)), (18, look(45, -4)), (36, look(-42, 5)), (42, look(-45, -4)), (54, look(0, 10)), (60, look(0))], loop=True, lag={'RamArm': 3, 'ArmUpper': 2, 'ArmFore': 3}, over=lambda f: {**B(Shut1_=(10 + 10 * S(f / 20), 0, 0), Shut2_=(10 + 10 * S(f / 20 - .15), 0, 0)), 'ArmGrip': (-14 * abs(S(f / 30)), 0, 0)})
    u.seq('Alert', 12, [(0, G()), (3, G(Head=(-10, 0, 0, 0, -.03, .01)), 'o3'), (7, G(Body=(-5, 0, 0, 0, .03, -.02), Chest=(-9, 0, 0), Head=(6, 0, 0, 0, -.03, .01), RamArm=(-16, 12, 0), ArmUpper=(8, -30, 0), ArmFore=(-52, 0, 0), ArmGrip=(-40, 0, 0), **vent(.35)), 'o'), (12, G(Body=(8, 0, 0, 0, 0, -.11), Chest=(6, 0, 0), Head=(-8, 0, 0), RamArm=(-10, 5, 0), ArmUpper=(-16, -12, 0), ArmFore=(-34, 0, 0)))])
    # Ram quake: sinks to load, lifts 75 degrees with a short ram, everything falls on picture 36 with the ram at full length; then it stands there and vents
    F = dict(foot_L=(.05, .23, 0, 0, 14), foot_R=(-.02, -.20, 0, 0, 4))
    load = G(**F, Body=(12, 0, -8, 0, .02, -.17), Chest=(10, 0, -10), Head=(-16, 0, 14), RamArm=(14, 5, 0), ArmUpper=(-22, -12, 0), ArmFore=(-40, 0, 0)) | tel(-.10, -.12)
    mid = G(**F, Body=(-3, -3, -10, .02, .03, -.10), Chest=(-6, -4, -12), Head=(2, 0, 18), RamCap=(-14, 6, 0), RamArm=(-42, 6, 0), ArmUpper=(12, -22, 0), ArmFore=(-48, 0, 0)) | tel(-.05, -.04)
    high = G(**F, Body=(-10, -5, -12, .03, .06, -.08), Chest=(-14, -5, -14), Head=(16, 0, 22), RamCap=(-34, 8, 0), RamArm=(-75, 6, 0), ArmUpper=(26, -32, 0), ArmFore=(-56, 0, 0)) | tel(-.09, -.10)
    peak = high | {'Body': (-13, -6, -14, .03, .08, -.06), 'RamArm': (-84, 6, 0)}
    slam = G(**F, Body=(24, 3, 8, -.02, -.12, -.30), Waist=(6, 0, 4), Chest=(16, 3, 8), Head=(-34, 0, -10), RamCap=(-20, 0, 0), RamArm=(-20, 3, 0), ArmUpper=(38, -34, 0), ArmFore=(-22, 0, 0)) | tel(.10, .11); slam = bent(slam, 13) | {'RamArm': (-105, 3, 0)}; slam = u.touch(slam, 'RamArm', 0, RAM)
    deep = slam | {'Body': (27, 3, 9, -.02, -.13, -.345), 'Head': (-24, 0, -10), 'ArmUpper': (46, -30, 0)} | tel(.05, .05); deep = bent(deep, 15); deep = u.touch(deep, 'RamArm', 0, RAM); rest = slam | {'Body': (22, 2, 6, -.02, -.10, -.27)} | tel(.07, .08); rest = bent(rest, 14); rest = u.touch(rest, 'RamArm', 0, RAM); open_ = rest | vent(1); drag = G(**F, Body=(8, 0, 2, 0, -.02, -.15), Chest=(6, 0, 2), Head=(-10, 0, 0), RamArm=(-26, 5, 0), ArmUpper=(-4, -12, 0), ArmFore=(-30, 0, 0)) | tel(-.02) | vent(.6)
    u.seq('Action', 90, [(0, G()), (8, load), (18, mid), (24, high), (30, peak), (33, peak | {'RamArm': (-78, 6, 0), 'Body': (-8, -5, -10, .02, .05, -.07)}, 'i'), (36, slam, 'i'), (38, deep, 'o'), (42, rest), (47, open_, 'o3'), (60, open_), (72, drag), (84, G() | vent(.08)), (90, G())], lag={'ArmFore': 1, 'Bib': 1}, over=lambda f: {'RamArm': (.8 * S(f * .3), 0, 0), 'Chest': (.4 * S(f * .3 + .2), 0, 0)} if 22 < f < 32 else {**B(Fin2_=(0, 2 * S(f * .22), 0), Fin3_=(0, 3 * S(f * .22 + .2), 0), Shut1_=(5 * S(f * .3), 0, 0), Shut2_=(5 * S(f * .3 + .3), 0, 0)), 'Chest': (1.2 * S((f - 46) / 12), 0, 0)} if 47 < f < 72 else {})
    u.event('Action', Warn=0, Lock=24, ActiveOn=36, Contact=36, ActiveOff=42, Vent=42, Ready=90)
    u.seq('Hit', 6, [(0, {}), (2, {'Body': (-2.5, 0, 2, 0, .015, -.01), 'Chest': (-5, 0, 4), 'Head': (6, 0, -5), 'RamArm': (-4, 0, 0), 'ArmUpper': (-8, -6, 0), 'ArmFore': (-8, 0, 0), **B(Fin3_=(0, 7, 0), Fin2_=(0, 4, 0))}, 'o3'), (6, {})])
    dz = G(Body=(12, 8, 8, .06, .04, -.20), Chest=(12, 6, 6), Head=(18, 0, -12), RamArm=(-6, -4, 0), ArmUpper=(-26, -20, 0), ArmFore=(-14, 0, 0), foot_L=(.09, .12, 0, 0, 14), foot_R=(-.03, -.12, 0, 0, 8)) | tel(-.09, -.11)
    u.seq('Stagger', 18, [(0, G()), (3, G(Body=(-10, -5, -6, 0, .08, -.07), Chest=(-13, 0, -8), Head=(14, 0, 10), RamArm=(-22, 8, 0), ArmUpper=(-40, -44, 0), ArmFore=(-20, 0, 0), foot_L=(.05, .02, 0, 0, 9), foot_R=(-.03, .15, .05, 8, 9), **vent(.4)), 'o3'), (9, dz), (13, dz | {'Body': (8, 5, 4, .04, .03, -.15), 'Head': (8, 0, 6)}), (18, G())], lag={'ArmFore': .8, 'RamSleeve': 1})
    lim = G(Body=(20, 5, 0, .03, 0, -.26), Chest=(18, 3, 4), Head=(22, 0, 8), RamArm=(-62, 3, 0), ArmUpper=(-36, -4, 0), ArmFore=(-4, 0, 0), foot_L=(.06, .08, 0, 0, 12), foot_R=(-.03, -.10, 0, 0, 10)) | tel(-.02) | vent(.25); lim = u.touch(lim, 'RamArm', 0, RAM)
    def shake(f): j = 1 if f % 20 < 5 else .12; return {'Chest': (1.2 * S(f / 60), .8 * S(f / 30), 0), 'Head': (5 * j * S(f / 5), 0, 8 * j * S(f / 4)), 'ArmFore': (12 * j * S(f / 5), 0, 0), 'ArmGrip': (-30 * j * abs(S(f / 5)), 0, 0), **B(Shut1_=(18 * j * S(f / 4), 0, 0), Shut2_=(18 * j * S(f / 5), 0, 0), Fin3_=(0, 5 * j * S(f / 5), 0), Fin2_=(0, 3 * j * S(f / 4), 0))}
    u.seq('Disabled', 60, [(0, lim), (60, lim)], loop=True, over=shake)
    # running down: the ram sinks, the knees go, the fins open for the last time. Death: thrown back, it lands on its ram side
    kneel = G(Body=(16, 4, 4, 0, .10, -.50), Waist=(6, 0, 0), Chest=(14, 4, 4), Head=(26, 0, 6), RamCap=(-10, 0, 0), RamArm=(-52, 6, 0), ArmUpper=(-24, -8, 0), ArmFore=(-6, 0, 0), foot_L=(.09, .10, 0, 30, 16), foot_R=(-.03, .02, 0, 20, 12)) | tel(-.12, -.14); kneel = u.touch(kneel, 'RamArm', 0, RAM); kneel = u.touch(kneel, 'ArmUpper', 0, ARM)
    sink = G(Body=(8, 2, 2, 0, .02, -.20), Chest=(10, 0, 0), Head=(14, 0, 8), RamArm=(-30, 4, 0), ArmUpper=(-14, -6, 0), ArmFore=(-8, 0, 0)) | tel(-.04, -.05); sink = u.touch(sink, 'RamArm', 0, RAM)
    u.seq('Shutdown', 45, [(0, G()), (5, G(Body=(-3, 0, 0, 0, .02, -.03), Head=(-8, 0, -6), RamArm=(-8, 4, 0)), 'o'), (13, sink, 'i'), (18, sink | {'Head': (8, 0, -6)}), (27, kneel, 'i'), (30, kneel | {'Body': (14, 4, 4, 0, .10, -.485), 'Head': (18, 0, 6)}, 'o'), (34, kneel | vent(.9), 'o3'), (39, kneel | vent(.75)), (45, kneel | vent(.75))], lag={'ArmFore': 1})
    H = ['Chest', 'RamCap', 'Fin', 'Head', 'Body', 'Waist', 'Shut']; down = G(Body=(-62, -34, 14, .10, .42, -.8), Chest=(-6, -6, -6), Head=(22, 0, 14), RamCap=(0, 6, 0), RamArm=(-22, 14, 0), ArmUpper=(-30, -50, 0), ArmFore=(-34, 0, 0), foot_L=(.08, -.12, 0, 0, 20), foot_R=(-.03, .04, 0, 0, 12)) | tel(.06) | vent(.5); down = u.drop(down, H); down = u.touch(down, 'RamArm', 0, RAM); down = u.touch(down, 'ArmUpper', 0, ARM); hop = down | {'Body': (*down['Body'][:5], down['Body'][5] + .05), 'Head': (8, 0, 8)}
    u.seq('Death', 45, [(0, G()), (3, G(Body=(-14, -4, -8, 0, .10, -.05), Chest=(-16, 0, -8), Head=(18, 0, 10), RamCap=(-10, 8, 0), RamArm=(-36, 14, 0), ArmUpper=(-60, -50, 0), ArmFore=(-10, 0, 0), foot_L=(.04, .02, 0, -8, 10), foot_R=(-.02, .10, 0, 0, 10), **vent(.7)), 'o3'), (12, G(Body=(-26, -14, 0, .04, .26, -.28), Chest=(-10, -4, 0), Head=(26, 0, 10), RamArm=(-50, 18, 0), ArmUpper=(-70, -56, 0), ArmFore=(-16, 0, 0), foot_L=(.08, -.06, .10, -10, 14), foot_R=(-.03, .10, 0, 0, 12)) | tel(.05) | vent(.5), 'io'), (23, down, 'i'), (26, hop, 'o'), (30, down, 'i'), (39, down | {'Head': (30, 0, 18)} | vent(.2)), (45, down | {'Head': (30, 0, 18)} | vent(.2))], lag={'ArmFore': .8})
VIEW = dict(target=(-.04, 0, 1.06), size=2.45, res=(600, 640))
SHEET = [('Idle', 0), ('Patrol', 0), ('Patrol', 12), ('Chase', 0), ('Investigate', 14), ('Alert', 7), ('Action', 8), ('Action', 24), ('Action', 36), ('Action', 50), ('Stagger', 9), ('Disabled', 8), ('Shutdown', 14), ('Shutdown', 45), ('Death', 12), ('Death', 45)]
WIDE = 3.1; LOOK = (0, -.1, .95); ANGLE = (-52, 10)
