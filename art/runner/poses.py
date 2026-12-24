# blender -b --python art/runner/poses.py -- out.png columns clip@share[:view] ...   looks at moments of the clips
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim; from anim import *
a = sys.argv[sys.argv.index('--') + 1:]; k = build(); k.shade(rays=6); bind(k, k.rig); studio(k); ps = []; tmp = a[0][:-4]; os.makedirs(tmp, exist_ok=True); k.sc.eevee.taa_render_samples = 8
for i, q in enumerate(a[2:]):
    n, r = q.split('@'); u, *v = r.split(':'); T, f, _ = CL[n]; apply(k.rig, f(float(u) * T)); k.sc.view_layers[0].update(); v = v[0] if v else 'front34'; v = tuple(map(float, v.split(','))) if ',' in v else v; p = f'{tmp}/{i}.png'; shot(k, p, v, target=(0, 0, 0.93), size=float(os.environ.get('SIZE', 2.5)), res=(440, 520)); ps.append(p)
grid(ps, a[0], int(a[1])); print('poses', len(ps))
