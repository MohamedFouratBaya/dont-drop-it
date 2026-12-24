# Enemy progress

Source: `DEAD_END_Enemies.md` and the ten sheets in `art/references/enemies/`. Sources: `art/enemies/*.py` (scripts) and `*.blend`. Build one: in Blender MCP `exec(open('C:/Users/msi/Documents/DontDropIt/art/enemies/mcp.py').read()); result=go('E01')`, then `node art/pack.mjs enemy_`.
Game code: `maze/enemy.mjs` (cards), `maze/brain.mjs` (behaviour), `maze/foe.mjs` (models and movement), `maze/threat.mjs` (floor warnings, links, signs).

Old kinds keep their ids: skitter = Crawler, seeker = Scanner, brute = Brute, ticker = Wasp, effigy = Mimic, warden = Warden. New ids: stalker, suture, turnkey, veil.

| Unit | Sheet viewed | Model + rig | 6 renders checked | Clips checked | GLB | In game | Runner view | Oracle view |
|---|---|---|---|---|---|---|---|---|
| E01 Stalker | yes | yes | yes | yes | yes | yes | yes | yes |
| E02 Brute | yes | yes | yes | yes | yes | yes | yes | yes |
| E03 Crawler | yes | yes | yes | yes | yes | yes | yes | yes |
| E04 Warden | yes | yes | yes | yes | yes | yes | yes | yes |
| E05 Mimic | yes | yes | yes | yes | yes | yes | yes | yes |
| E06 Suture | yes | yes | yes | yes | yes | yes | yes | yes |
| E07 Turnkey | yes | yes | yes | yes | yes | yes | yes | yes |
| E08 Scanner | yes | yes | yes | yes | yes | yes | yes | yes |
| E09 Wasp | yes | yes | yes | yes | yes | yes | yes | yes |
| E10 Veil | yes | yes | yes | yes | yes | yes | yes | yes |

All ten are built, animated, in the game and tested. Pictures from the game: `art/previews/enemy_lineup.jpg`, `enemy_walk.jpg`, `enemy_oracle.jpg`, `enemy_shutdown.jpg`. Attack poses: `poses.png` in each enemy's folder.

Checks: `node maze/enemies.test.mjs`. Results and open points: `TEST_RESULTS.md`. The weak parts in `maze/enemy.mjs` (`at` and `path`) were read off the models in motion: measure again after changing an attack clip.
