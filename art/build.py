# blender -b --python art/build.py -- <group> [<group> ...]   Makes the files in maze/art. With no names, makes them all.
import sys, os
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
if os.environ.get("ONLY"): import sculpt; _p = sculpt.Group.piece; sculpt.Group.piece = lambda s, n, *a, **k: _p(s, n, *a, **k) if n in os.environ["ONLY"].split(",") else None # for a quick look at single pieces, somewhere else than maze/art
import groups
names = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = os.environ.get("OUT") or os.path.join(here, "..", "maze", "art"); os.makedirs(out, exist_ok=True)
for n in names or groups.ALL: groups.ALL[n]().bake(out)
