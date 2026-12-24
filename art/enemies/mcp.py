# What Blender MCP runs: exec this file after setting IDS (and FILES_TOO). Gives back a short report instead of printing.
import traceback, contextlib, io, os
P = 'C:/Users/msi/Documents/DontDropIt/art/enemies/make_enemies.py'
def go(id, **k):
    g = {'__name__': 'make', '__file__': P}; buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf): exec(compile(open(P, encoding='utf-8').read(), P, 'exec'), g); u, r = g['make'](id, **k)
        return dict(g['brief'](r), out=buf.getvalue()[-600:])
    except Exception: return dict(err="\n".join(l[:300] for l in traceback.format_exc().splitlines() if "~~" not in l)[-1500:], out=buf.getvalue()[-500:])
