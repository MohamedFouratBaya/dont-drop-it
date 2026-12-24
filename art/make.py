# Builds the production models and writes everything the game and the editor need.
# headless:  blender -b --python-exit-code 1 --python art/make.py -- runner|arms|traps|floors|walls|tricks|controls|extras|abilities|switchback|breach|thread|splitter|anchor [renders]
# or in an open Blender:  exec(open('.../art/make.py').read(), {'__name__': 'make', '__file__': '.../art/make.py'}) then runner() / arms() / traps()
import sys, os, json, time
ART = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(ART); OUT = os.path.join(ROOT, 'maze', 'art'); RAW = os.path.join(ART, 'raw')
for d in ('traps', 'weapons', 'runner', 'abilities', ''): p = os.path.join(ART, d); p in sys.path or sys.path.insert(0, p)
import importlib, kit, model, anim, lance, redline, floor, wall, trick, control, extra, relics, ability
def fresh(): [importlib.reload(m) for m in (kit, model, anim, lance, redline, floor, wall, trick, control, extra, relics, ability)]
ALL8 = ('front', 'back', 'left', 'right', 'top', 'bottom', 'front34', 'rear34')
def info(name, d):
    f = os.path.join(RAW, name + '.json'); os.makedirs(RAW, exist_ok=True); json.dump(d, open(f, 'w'), indent=1); return d
def views(k, name, target, size, res=(560, 760), show=None, pose=None, only=ALL8):
    d = os.path.join(ART, 'previews', name); os.makedirs(d, exist_ok=True); keep = {o: o.hide_render for o in k.parts}; ps = []
    for o in k.parts: o.hide_render = show is not None and o not in show
    if pose: anim.apply(k.rig, pose); k.sc.view_layers[0].update()
    for v in only: p = os.path.join(d, v + '.png'); kit.shot(k, p, v, target=target, size=size, res=res); ps.append(p)
    kit.grid(ps, os.path.join(d, 'all.png'), 4)
    for o, h in keep.items(): o.hide_render = h
def runner(renders=False, rays=22):
    k = model.build('DEAD_END_RUNNER'); bad = k.check(); k.shade(rays=rays); n = k.tris(); m = k.merge('Runner', rig=k.rig); kit.bind(k, k.rig); clips = anim.bake(k); kit.studio(k)
    if renders: views(k, 'runner_r01', (0, 0, 0.93), 2.05)
    s = kit.export(k, [k.rig, *m], os.path.join(RAW, 'runner_r01.glb'), True); kit.save(k, os.path.join(ART, 'runner', 'runner_r01.blend')); return info('runner_r01', dict(triangles=n, faults=bad, parts=len(k.parts), bones=len(k.rig.data.bones), bytes=s, clips=clips))
def arms(renders=False, rays=22): # the two arms seen in first person, and the Lance that goes over the right hand
    k = kit.Kit('DEAD_END_LANCE'); B = model.bones(); names = [n for n in B if n[-2:] in ('_L', '_R') and not n.startswith(('thigh', 'shin', 'foot', 'toe')) or n in ('panel_a', 'panel_b')]
    sub = {'root': B['root'], **{n: (B[n][0] if B[n][0] in names else 'root', *B[n][1:]) for n in B if n in names}}; k.rig = kit.armature(k, 'Arms_Rig', sub)
    for s in (1, -1): model.arm(k, s, True)
    A = list(k.parts); L = lance.lance(k); bad = k.check(); k.shade(A, rays=rays); k.shade(L, rays=rays, reach=0.10); m = k.merge('Arms', A, k.rig); w = k.merge('Lance', L, k.rig); kit.bind(k, k.rig); kit.studio(k)
    if renders:
        hand = model.MIR @ (model.F_HA @ kit.V((0, 0, -0.055))); views(k, 'weapon_lance', hand, 0.34, show=L); views(k, 'runner_first_person', (0, 0, 1.12), 1.0, (900, 760), show=A)
    s = kit.export(k, [k.rig, *m], os.path.join(RAW, 'runner_first_person.glb')); s2 = kit.export(k, [k.rig, *w], os.path.join(RAW, 'weapon_lance.glb')); kit.save(k, os.path.join(ART, 'weapons', 'weapon_lance.blend'))
    return dict(arms=info('runner_first_person', dict(triangles=k.tris(A), parts=len(A), bones=len(sub), bytes=s, faults=bad)), lance=info('weapon_lance', dict(triangles=k.tris(L), parts=len(L), bytes=s2)))
def traps(renders=False, rays=22):
    k = redline.build('DEAD_END_REDLINE'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items(): k.shade(p, rays=rays, reach=0.6); objs += k.merge(n, p); t[n] = k.tris(p)
    kit.studio(k)
    if renders:
        views(k, 'trap_redline', (0, 0, 1.1), 4.3, (760, 560), show=k.set['Redline'] + k.set['Fuse'])
        views(k, 'env_portal', (0, 0, 1.7), 5.0, (760, 640), show=k.set['Portal'] + k.set['Rib'], only=('front', 'left', 'top', 'front34'))
    s = kit.export(k, objs, os.path.join(RAW, 'trap_redline.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_redline.blend')); return info('trap_redline', dict(triangles=t, faults=bad, bytes=s))
def floors(renders=False, rays=22, only=None): # T01 to T06. renders: eight views of each
    k = floor.build('DEAD_END_FLOOR'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items(): k.shade(p, rays=rays, reach=0.6); objs += k.merge(n, p); t[n] = k.tris(p)
    kit.studio(k)
    if renders:
        floor.pose(k)
        for q in only or floor.KINDS: views(k, 'trap_' + q, (0, 0.05, 0.55), 4.1, (760, 620), show=[o for n in (*floor.SHOW[q], 'Panel' + q.title(), 'Box') for o in k.set[n]])
        floor.pose(k, False)
    s = kit.export(k, objs, os.path.join(RAW, 'trap_floor.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_floor.blend')); return info('trap_floor', dict(triangles=t, faults=bad, bytes=s))
def walls(renders=False, rays=22, only=None, only8=ALL8, files=True): # T07 and T09 to T12
    k = wall.build('DEAD_END_WALL'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items():
        k.shade(p, rays=rays, reach=0.6); t[n] = k.tris(p)
        if n != 'Box' and files: objs += k.merge(n, p) # the box is already in trap_floor.glb
    kit.studio(k)
    if renders:
        wall.pose(k)
        for q in only or wall.KINDS: views(k, 'trap_' + q, (0, 0, 1.55 if q == 'cleaver' else 1.05), 4.6, (760, 620), show=[o for n in (*wall.SHOW[q], 'Pillar', 'Box') for o in k.set[n]], only=only8)
        wall.pose(k, False)
    if not files: return dict(triangles=t, faults=bad)
    s = kit.export(k, objs, os.path.join(RAW, 'trap_wall.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_wall.blend')); return info('trap_wall', dict(triangles=t, faults=bad, bytes=s))
def tricks(renders=False, rays=22, only=None, only8=ALL8, files=True): # T13 to T18
    k = trick.build('DEAD_END_TRICK'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items():
        k.shade(p, rays=rays, reach=0.6); t[n] = k.tris(p)
        if n not in ('Box', 'Pillar') and not (n[:4] in ('Leaf', 'Link') and n[4] != '0') and files: objs += k.merge(n, p) # those are already in the other files, and one plate of each kind is enough
    kit.studio(k)
    if renders:
        trick.pose(k)
        for q in only or trick.KINDS: views(k, 'trap_' + q, (0.9 if q == 'blind_wall' else 0, 0, 1.35 if q in ('false_exit', 'blind_wall') else 1.05), 4.6, (760, 620), show=[o for n in (*trick.SHOW[q], 'Pillar', 'Box') for o in k.set[n]], only=only8)
        trick.pose(k, False)
    if not files: return dict(triangles=t, faults=bad)
    s = kit.export(k, objs, os.path.join(RAW, 'trap_trick.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_trick.blend')); return info('trap_trick', dict(triangles=t, faults=bad, bytes=s))
def controls(renders=False, rays=22, only=None, only8=ALL8, files=True): # T19 to T24
    k = control.build('DEAD_END_CONTROL'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items():
        k.shade(p, rays=rays, reach=0.6); t[n] = k.tris(p)
        if n not in ('Box', 'Pillar') and n[:4] != 'Copy' and files: objs += k.merge(n, p)
    kit.studio(k)
    if renders:
        control.pose(k)
        for q in only or control.KINDS: views(k, 'trap_' + q, (0.9 if q == 'lockdown' else 0, 0, 1.45 if q == 'lockdown' else 1.05), 4.6, (760, 620), show=[o for n in (*control.SHOW[q], 'Pillar', 'Box') for o in k.set[n]], only=only8)
        control.pose(k, False)
    if not files: return dict(triangles=t, faults=bad)
    s = kit.export(k, objs, os.path.join(RAW, 'trap_control.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_control.blend')); return info('trap_control', dict(triangles=t, faults=bad, bytes=s))
def extras(renders=False, rays=22, only=None, only8=ALL8, files=True): # T25 to T36
    k = extra.build('DEAD_END_EXTRA', None if files else only); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items():
        k.shade(p, rays=rays, reach=0.6); t[n] = k.tris(p)
        if n not in ('Box', 'Pillar') and n not in extra.COPY and files: objs += k.merge(n, p)
    kit.studio(k)
    if renders:
        extra.pose(k)
        for q in only or extra.KINDS: wide = q in ('reverse', 'shift', 'blackout', 'mirror'); views(k, 'trap_' + q, (0.9 if q == 'reverse' else 0, 0, 1.7 if wide else 1.35), 6.2 if q == 'shift' else 5.4 if wide else 4.9, (760, 620), show=[o for n in (*extra.SHOW[q], 'Pillar', 'Box') for o in k.set[n]], only=only8)
        extra.pose(k, False)
    if not files: return dict(triangles=t, faults=bad)
    s = kit.export(k, objs, os.path.join(RAW, 'trap_extra.glb')); kit.save(k, os.path.join(ART, 'traps', 'trap_extra.blend')); return info('trap_extra', dict(triangles=t, faults=bad, bytes=s))
def abilities(renders=False, rays=22, only=None, only8=ALL8, files=True): # what the abilities of the Runner leave in the air
    k = ability.build('DEAD_END_ABILITY'); bad = k.check(); objs = []; t = {}
    for n, p in k.set.items():
        k.shade(p, rays=rays, reach=0.1); t[n] = k.tris(p)
        if files: objs += k.merge(n, p)
    kit.studio(k)
    if renders:
        for q in only or ability.SHOW:
            for n, m in ability.SHOW[q]:
                for o in k.set[n]: o.matrix_world = m
            z, size = ability.FRAME[q]; views(k, 'ability_' + q, (0, 0, z), size, (620, 560), show=[o for n, _ in ability.SHOW[q] for o in k.set[n]], only=only8)
            for n, _ in ability.SHOW[q]:
                for o in k.set[n]: o.matrix_world = kit.M.Identity(4)
    if not files: return dict(triangles=t, faults=bad)
    s = kit.export(k, objs, os.path.join(RAW, 'ability_set.glb')); kit.save(k, os.path.join(ART, 'abilities', 'ability_set.blend')); return info('ability_set', dict(triangles=t, faults=bad, bytes=s))
def relic(name, renders=False, rays=22): # one of the weapons W02 to W06
    k = relics.build(name); bad = k.check(); objs = []; t = {}; kit.studio(k)
    for n, p in k.set.items(): k.shade(p, rays=rays, reach=0.12); t[n] = k.tris(p); objs += [] if n == 'Copy' else k.merge(n, p) # the game makes the other claws itself
    if renders: c, s = relics.FRAME[name]; views(k, 'weapon_' + name, c, s, (480, 820) if name in ('thread', 'splitter') else (640, 560), show=[o for n, p in k.set.items() if n != 'Mount' for o in p])
    if renders and 'Mount' in k.set: views(k, 'env_mount', (0, -0.1, 0), 0.8, (500, 500), show=k.set['Mount'], only=('front', 'left', 'top', 'front34'))
    s = kit.export(k, objs, os.path.join(RAW, f'weapon_{name}.glb')); kit.save(k, os.path.join(ART, 'weapons', f'weapon_{name}.blend')); return info('weapon_' + name, dict(triangles=t, faults=bad, bytes=s))
if '--' in sys.argv and __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; t = time.time(); r = (relic(a[0], 'renders' in a) if a[0] in relics.MAKE else dict(runner=runner, arms=arms, traps=traps, floors=floors, walls=walls, tricks=tricks, controls=controls, extras=extras, abilities=abilities)[a[0]]('renders' in a)); r.pop('clips', None); print('made', a[0], round(time.time() - t), 's', json.dumps(r))
