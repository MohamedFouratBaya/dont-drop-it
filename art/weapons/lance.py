# W01 Lance: an armoured glove over the right hand. It has the bones of the Runner's hand, so it moves with every finger.
import sys, os; sys.path[:0] = [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'runner')]
from model import *
def lance(k):
    t, b, c = '_R', 'hand_R', 'Weapons'; n0 = len(k.parts)
    with k.at(MIR @ F_HA):
        # the cuff: eight sides, open towards the arm, with a dark lining
        k.add(tube(0.036, -0.004, (0.0485, 0.0525), (0.0435, 0.0480), 0.006, 'Ceramic', 0.0020), 'lance_cuff', b, c); k.add(tube(0.032, -0.010, (0.0415, 0.0455), (0.0350, 0.0410), 0.004, 'Carbon', 0.0010), 'lance_lining', b, c)
        k.add(box((0.0480, 0, 0.0155), (0.0070, 0.040, 0.032), 'Ceramic', 0.0016, rot=(0, math.radians(7), 0)), 'lance_cuff_top', b, c)
        for i, (y, z, w, h) in enumerate(((-0.0095, 0.0235, 0.007, 0.0022), (0.0095, 0.0235, 0.007, 0.0022), (-0.0095, 0.0055, 0.007, 0.0022), (0.0095, 0.0055, 0.007, 0.0022), (-0.0119, 0.0211, 0.0022, 0.007), (0.0119, 0.0211, 0.0022, 0.007), (-0.0119, 0.0079, 0.0022, 0.007), (0.0119, 0.0079, 0.0022, 0.007))): k.add(box((0.0520 + (z - 0.0155) * 0.123, y, z), (0.0012, w, h), 'Mark', 0), f'lance_mark{i}', b, c)
        for y in (1, -1): k.add(hull([(x, y * q, z) for x, q in ((0.010, 0.0535), (0.034, 0.0475), (0.012, 0.0465), (0.032, 0.0400)) for z in (0.030, 0.002)], 'Orange', 0.0014), f'lance_flash{"ab"[y > 0]}', b, c); k.add(box((-0.020, y * 0.0475, 0.016), (0.016, 0.008, 0.024), 'Graphite', 0.0016), f'lance_clamp{"ab"[y > 0]}', b, c)
        for i in range(3): z = 0.027 - i * 0.0105; k.add(box((-0.0465, 0, z), (0.006, 0.030, 0.0072), 'Carbon', 0.0008), f'lance_charge_frame{i}', b, c); o = k.add(box((-0.0497, 0, z), (0.0022, 0.024, 0.0040), 'Cyan', 0), f'lance_charge{i}', b, c); o['cell'] = 4 + i
        # the back of the hand: a long crystal in a pale frame, with plates that overlap at the sides
        k.add(hull([(x, y * q, z) for x, q in ((0.010, 1.0), (0.0195, 0.92)) for y, z in ((-0.036, -0.010), (0.036, -0.010), (0.045, -0.036), (0.043, -0.074), (0.030, -0.090), (-0.034, -0.094), (-0.0440, -0.060), (-0.042, -0.030))], 'Graphite', 0.0016), 'lance_back', b, c)
        F = [((-0.0245, -0.012), (0.0245, -0.012), (0.0165, -0.0215), (-0.0165, -0.0215)), ((-0.0265, -0.0865), (-0.0165, -0.0755), (0.0165, -0.0755), (0.0235, -0.0840)), ((-0.0265, -0.014), (-0.0175, -0.0230), (-0.0175, -0.0745), (-0.0290, -0.0855)), ((0.0265, -0.014), (0.0275, -0.0820), (0.0175, -0.0745), (0.0175, -0.0230))]
        for i, q in enumerate(F): k.add(hull([(x, *p) for p in q for x in (0.0180, 0.0262)] , 'Orange' if i == 1 else 'Ceramic', 0.0016), f'lance_frame{i}', b, c)
        k.add(box((0.0200, 0, -0.0485), (0.006, 0.034, 0.054), 'Carbon', 0.0008), 'lance_socket', b, c)
        o = k.add(hull([(x, y * q, -0.0485 + z * q2) for x, q, q2 in ((0.0215, 1.0, 1.0), (0.0258, 0.74, 0.86)) for y in (-0.0158, 0.0158) for z in (-0.0252, 0.0252)] + [(0.0282, -0.004, -0.0385), (0.0276, 0.005, -0.0600)], 'Cyan', 0), 'lance_crystal', b, c); o['cell'] = 13
        for y, q in ((1, 'a'), (-1, 'b')):
            k.add(hull([(0.0215, y * 0.0290, -0.016), (0.0225, y * 0.0300, -0.050), (0.0120, y * 0.0500, -0.024), (0.0110, y * 0.0520, -0.050), (0.0020, y * 0.0500, -0.028), (0.0020, y * 0.0510, -0.048), (0.0160, y * 0.0300, -0.014), (0.0160, y * 0.0310, -0.054)], 'Ceramic', 0.0018), f'lance_side_{q}', b, c)
            k.add(hull([(0.0225, y * 0.0305, -0.056), (0.0215, y * 0.0290, -0.080), (0.0110, y * 0.0495, -0.057), (0.0100, y * 0.0455, -0.080), (0.0010, y * 0.0480, -0.058), (0.0010, y * 0.0450, -0.078), (0.0150, y * 0.0300, -0.058), (0.0150, y * 0.0290, -0.080)], 'Ceramic' if y > 0 else 'Orange', 0.0018), f'lance_side_low_{q}', b, c)
            for i in range(3): k.add(box((-0.006, y * 0.0445, -0.022 - i * 0.0100), (0.018, 0.007, 0.0045), 'Steel', 0.0008), f'lance_vent{i}{q}', b, c)
        # the palm: where the beam comes out
        k.add(hull([(-0.0150, y, z) for y, z in ((-0.030, -0.030), (0.030, -0.030), (0.034, -0.054), (0.030, -0.084), (-0.030, -0.084), (-0.030, -0.054))] + [(-0.0235, y * 0.88, z) for y, z in ((-0.030, -0.032), (0.030, -0.032), (0.034, -0.054), (0.030, -0.081), (-0.030, -0.081), (-0.030, -0.054))], 'Ceramic', 0.0016).inset('Carbon', lambda c_, n: n.x < -0.95, 0.0068, 0.0040), 'lance_palm', b, c)
        o = k.add(hull([(x, y, z) for x, q in ((-0.0196, 1.0), (-0.0250, 0.60)) for y in (-0.0190 * q, 0.0190 * q) for z in (-0.0565 - 0.0145 * q, -0.0565 + 0.0145 * q)], 'Cyan', 0), 'lance_emitter', 'emitter_R', c); o['cell'] = 12
        for n, (y, z, l, w) in FING.items(): finger(k, t, 'x' + n, y * 1.03, z, l * 1.015, w * 1.17, True, True)
        thumbs(k, 'x' + t, True, True, 1.17)
    for o in k.parts[n0:]: # the fingers' own bones
        for g in o.vertex_groups: g.name = g.name.removeprefix('x').replace('x_R', '_R')
        o.name = o.name.replace('x_R', '_R'); 
        if o.name.startswith('x'): o.name = 'lance_' + o.name[1:]
        elif not o.name.startswith('lance'): o.name = 'lance_' + o.name
    return k.parts[n0:]
