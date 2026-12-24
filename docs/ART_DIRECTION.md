# Art direction

The reference sheets and the master plan decide. In short:

- Flat facets, hard edges and visible bevels. No smooth round shapes, no `border-radius`.
- Colours: graphite and black cloth, ivory armour, orange for the Runner and hazards, cyan for energy and the Oracle, red only for danger, green only for safe.
- White box with a black X means "shoot this". White chevrons on the floor show the Oracle's directions.
- Every mesh is made from polygons by `art/kit.py`: cut, bevelled, checked for open edges and faulty faces, then shaded.
- Wear comes from one shared texture, so all new assets match.

Rebuild headless with `blender -b --python-exit-code 1 --python art/make.py -- runner` (or `arms`, `traps`; add `renders` for pictures), then `node art/pack.mjs`. In an open Blender, the script only touches its own scenes named `DEAD_END_*`.

## Known exceptions

A search of the code still finds rounder shapes in older effects and models (`maze/effects.mjs`, `maze/models.mjs`, and the Architect's start ring in `maze/view.mjs`). Most have 3 to 8 sides. They should go when their phase comes.
