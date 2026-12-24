# Builds the enemies.  In an open Blender (also through Blender MCP): exec(open('.../art/enemies/make_enemies.py').read(), {'__name__': 'make', '__file__': '.../art/enemies/make_enemies.py'}) and then make('E01', ...)
# headless: blender -b --python-exit-code 1 --python art/enemies/make_enemies.py -- E01 [E08 ...]
import sys, os, json, time, importlib
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
for p in (ART, HERE): p in sys.path or sys.path.insert(0, p)
FILES = dict(E01='e01_stalker', E02='e02_brute', E03='e03_crawler', E04='e04_warden', E05='e05_mimic', E06='e06_suture', E07='e07_turnkey', E08='e08_scanner', E09='e09_wasp', E10='e10_veil')
ALL8 = ('front', 'back', 'left', 'right', 'top', 'bottom', 'front34', 'rear34')
def make(id, renders=ALL8, sheet=True, files=True, rays=20, extra=None):
    t = time.time(); import kit, unit; importlib.reload(kit); importlib.reload(unit); m = importlib.import_module(FILES[id]); m = importlib.reload(m); name = FILES[id][4:]; big = name.capitalize()
    u = unit.Unit(id, big, m.bones(), m.legs() if hasattr(m, 'legs') else ()); u.alt = getattr(m, 'ALT', 0); m.build(u); n = u.k.tris(); u.lite = True; m.build(u); u.lite = False; lite = u.k.tris() - n; bad = u.finish(rays); m.clips(u)
    d = os.path.join(ART, 'previews', 'enemy_' + name); os.makedirs(d, exist_ok=True); r = dict(id=id, name=big, triangles=n, distant=lite, size=u.size(), bones=len(u.B), parts=len(u.full), faults=bad, stride=getattr(u, 'stride', {}), more=getattr(u, 'more', {})); r['clips'] = u.bake(); r['lowest'] = {c: u.low(c) for c in u.clips}
    for b in u.k.parts: b.hide_render = b.name.endswith('_lite')
    u.pose(None, 0); ps = []
    for v in renders: p = os.path.join(d, v + '.png'); kit.shot(u.k, p, v, **m.VIEW); ps.append(p)
    if len(ps) > 1: kit.grid(ps, os.path.join(d, 'all.png'), 4)
    if sheet: u.strip(os.path.join(d, 'poses.png'), m.SHEET, target=getattr(m, 'LOOK', m.VIEW['target']), size=getattr(m, 'WIDE', m.VIEW['size'] * 1.18), res=(400, 400), cols=getattr(m, 'COLS', 8), ground=True, view=getattr(m, 'ANGLE', (62, 10)))
    for q in extra or []: u.strip(os.path.join(d, q['file']), q['shots'], view=q.get('view', (62, 10)), target=q.get('target', m.VIEW['target']), size=m.VIEW['size'] * q.get('zoom', 1.18), res=q.get('res', (400, 400)), cols=q.get('cols', 8), ground=True)
    if files: u.pose(None, 0); r['bytes'] = kit.export(u.k, [u.k.rig, *u.meshes], os.path.join(ART, 'raw', f'enemy_{name}.glb'), 'nla'); kit.save(u.k, os.path.join(HERE, f'{id}_{name}.blend')); json.dump(r, open(os.path.join(ART, 'raw', f'enemy_{name}.json'), 'w'), indent=1)
    r['time'] = round(time.time() - t, 1); return u, r
def gear(renders=('front34',)): # the seal the Turnkey leaves in a door: no skeleton, three pieces the game moves
    import kit, unit; importlib.reload(kit); importlib.reload(unit); import e07_turnkey as m; m = importlib.reload(m); k = kit.Kit('DEAD_END_E07_SEAL'); P = m.gear(k); bad = k.check(); objs = []; kind = lambda n: 'Glow' if kit.LIB[n][3] else 'Surface'
    for n, p in P.items(): k.shade(p, rays=20, reach=0.3); objs += k.merge(n, p, kinds=('Surface', 'Glow'), kind=kind)
    kit.studio(k); d = os.path.join(ART, 'previews', 'enemy_turnkey'); os.makedirs(d, exist_ok=True)
    for v in renders: kit.shot(k, os.path.join(d, f'seal_{v}.png'), v, target=(0, 0, 1.15), size=3.4, res=(900, 500))
    s = kit.export(k, objs, os.path.join(ART, 'raw', 'enemy_gear.glb')); kit.save(k, os.path.join(HERE, 'E07_seal.blend')); return dict(triangles=k.tris(), faults=bad, bytes=s, objects=[o.name for o in objs])
def brief(r): return dict(tri=r['triangles'], lite=r['distant'], size=r['size'], parts=r['parts'], bones=r['bones'], faults=r['faults'], time=r['time'], bytes=r.get('bytes'), clips={c: (v['frames'], v['moving'], v['slip'], r['lowest'][c]) for c, v in r['clips'].items()})
if '--' in sys.argv and __name__ == '__main__':
    for a in sys.argv[sys.argv.index('--') + 1:]: print(a, json.dumps(brief(make(a)[1])))
