# blender -b --python art/weapons/look.py -- out_folder weapon[,weapon]    quick pictures while modelling
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.dirname(H)]
import relics; from kit import *
a = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(a[0], exist_ok=True)
SEE = dict(switchback=[(-25, 55), (30, 35), (0, 89), (150, 20)], breach=[(145, 22), (-145, 25), (180, 2), (90, 5)], thread=[(-90, 4), (-55, 18), (60, 10), (180, 5)], splitter=[(90, 2), (60, 14), (-55, 20), (0, 4)], anchor=[(150, 20), (-150, 25), (90, 5), (180, 5)])
for n in a[1].split(','):
    k = relics.build(n); print(n, 'triangles', k.tris(), 'faults', k.check()); k.shade(rays=12); studio(k); t, s = relics.FRAME[n]; ps = []
    for i, v in enumerate(SEE[n]): p = f'{a[0]}/{n}{i}.png'; shot(k, p, v, target=t, size=s, res=(760, 620)); ps.append(p)
    grid(ps, f'{a[0]}/{n}.png', 2)
