# blender -b --python art/runner/look.py -- out_folder view,view [target_z size]   quick pictures while modelling
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model, time; from kit import *
a = sys.argv[sys.argv.index('--') + 1:]; t = time.time(); k = model.build(); print('faces', k.tris(), 'faults', k.check()); k.shade(rays=12); print('built', time.time() - t); studio(k); os.makedirs(a[0], exist_ok=True); ps = []
VIEWS.update(gt=(-90,10),gu=(90,-10),gf=(-20,20),gb=(-150,20),tl=(80,15),tf=(10,15),pm=(60,0),hb=(-100,0))
for v in a[1].split(','): p = f'{a[0]}/{v}.png'; f = {}; exec(a[2], globals(), f) if len(a) > 2 else None; shot(k, p, v, **f); ps.append(p)
grid(ps, f'{a[0]}/sheet.png', len(ps)); print('done', time.time() - t)
