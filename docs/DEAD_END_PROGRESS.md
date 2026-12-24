# Dead End progress

Updated 24 December 2026. Plan: `DEAD_END_MASTER_PLAN.md`. All phases (0.17.0) are committed and live.

| Phase | Status | Notes |
| --- | --- | --- |
| 0 Inspect, check Blender, baseline | Tested | Blender MCP can inspect, build and render |
| 1 Shared materials and tools | Tested | `art/kit.py`, `art/make.py`, `art/pack.mjs`, `maze/suit.mjs` |
| 2 Runner, armour, hands, rig, animations | Integrated | Model verified. 81 clips; the 18 new ones for the relics are in use, 25 older ones are not used yet |
| 3 Lance, Oracle wrist, corridor with Redline | Tested | Menu, "Test corridor" |
| 4 Five other weapons | Tested | Models, movements, both attacks, switching, loadouts, changeable keys |
| 5 The 24 primary traps | Tested | 24 of 24: floor T01 to T06, wall T07 to T12, deception T13 to T18, control T19 to T24 |
| 6 The 12 extra traps | Tested | T25 to T36, with the Hunter that the nest releases |
| 7 The twelve abilities | Tested | A01 to A12: rules, effects, sounds, signs, shop, sets, display, two browser tabs |
| 8 The ten enemies | Tested | See `ENEMY_PROGRESS.md` |
| 9 Architecture, themes, lighting, final door | Tested | Door: `art/doors/escape.py`, `maze/escape.mjs`, `maze/exit.test.mjs`. Building: `art/environment/station.py`, `maze/layout.mjs`, `maze/station.mjs`, `maze/layout.test.mjs`. Not made: heat distortion in the Foundry |
| 10 Menus and the three displays | Tested | `maze/ui.css`, `maze/ui.mjs`, `maze/blueprint.mjs`, `maze/drafting.mjs`, `maze/art/items.webp`, `maze/blueprint.test.mjs` |
| 11 Puzzles, sound, online play, computer roles | Tested, sound not heard by a person | `maze/locks.mjs`, `maze/puzzles.mjs`, `maze/helpers.mjs`, `maze/sound.mjs` and their tests |
| 12 Speed, repeated rounds, final reports | Tested on one computer | `docs/FINAL_REPORT.md`, `maze/audit.mjs`, `docs/screenshots/` |

## Corrected during review
- Phase 11: a new method in `rules.mjs` had the same name as the one that launches projectiles, so parried shots and thrown relics did nothing. `test.mjs` found it. Lines over the map had broken points when an Oracle round began.

- Phase 10: the Phantom wall tool and the Veil enemy had the same name in the editor, so the Architect could not place a Veil. Lamps shone so brightly on the wall tops that they hid the Runner on the Oracle's map.
- First-person hands were too big, the gauntlet was washed out, and the wrist screen was tilted.
- The beam and the menu lamp were too bright.
- The blade cut through the left arm and could hide behind the wrist screen.
- Ability boxes covered the health text in narrow windows.

- Phase 4: the sword could not be held at a natural angle, so it leans 50 degrees in the hand. The crystal was bleached white, the drawn bow hid a quarter of the screen, and the flying cut, punch and slam flooded it with light.
- The shop panel covered the Runner who shows the weapon. Slider knobs were round.

- Phase 5, floor group: parts glided into place when a maze loaded, the Drop Tile's warning was too faint, and the red lamps turned orange while planning.
- The Architect's power bars were frozen by a mistake from an earlier phase (a name used twice). Fixed.

- Phase 5, wall group: the Volley's glow was hidden and it looked like the Crosswind, the air streaks could hardly be seen, the Cleaver pushed the Runner out before it hit, and the Architect's list spilled over sideways.

- Phase 5, deception group: in the first renders both Turncoat arrows pointed the same way, the Echo's arms hung loose, and the Blind Wall had no real links. All corrected.
- Phase 5, control group: the Stasis grips hung beside their arms, the Tether hung on the wrong wall, its strand and the Beacon's lamp were bleached, the gate's release reached less far than its prompt, a name used twice froze the Runner's display, and "Lockdown" ran into its price in the Architect's list. All corrected.
- Phase 6: signs hid behind the white box pillar, the nest's doors poked through its back wall, the Reverse Gate's floor arrows pointed the wrong way, the Pulse Floor's strike bleached the picture, the Mirror Hall hardly threw anyone back, and "Countdown" ran into its price. The computer Runner walked against Reverse Gates and got stuck in 6 of 39 test mazes. All corrected.
- Walling up a gap now removes every trap that shuts that gap, not only the old gate.

- Phase 7: most effects were so bright that their shapes disappeared, Hardlight whitened the whole view from inside, the scan's frames ran into the walls, Reconstruction's plates were too small to see, fragments flew past the eyes as huge blocks, and the shop list was too wide. All corrected.

- When the game cannot start, it no longer always blames WebGL.

## Known gaps

- Extra traps: there is no picture sheet for them, so they were designed from the short descriptions in the plan. They were built with Blender in the background from `art/traps/extra.py`, not through Blender MCP. All are free for the Architect, so the shop has no preview of them.
- An enemy that wants to follow through a shut Reverse Gate waits there instead of looking for another way.

- Control traps: the Beacon replaces the Siren and keeps its id `siren` and its price, so purchases stay valid. Recall keeps its id. A Recall pad without a partner sends the Runner to the start. These models were built with Blender in the background from `art/traps/control.py`, not through Blender MCP.

- Deception traps: the Mimic Cache replaces the old fake first aid box. The Blind Wall stands at the end of its cell, and waits while anyone is in its way. These models were built with Blender in the background from `art/traps/trick.py`, not through Blender MCP.

- Wall traps: the Press is new. The Cleaver replaces the Crusher, the Volley the Dart head, the Crosswind the Wind tunnel, and the new Sweeper the old light beam. They keep the old ids and prices, so purchases stay valid. The Cleaver crosses the whole passage. The Crosswind blows mainly along the passage and only partly sideways, because the passage is 3.5 m wide.

- Floor traps: the Drop Tile's lids fall down in play so the Runner can fall in. The sheet shows them raised, which is how the Architect sees them while planning. Slabs lie level with the floor instead of on a pedestal. The Heat Seam has embers and flames but no shimmering air.

- The relics stand beside the older guns as weapons 8 to 12 instead of replacing them, so what players bought stays valid.
- Abilities: the plan's twelve use the old ids where one existed (blink, still, guard, mend, decoy), so purchases stay valid. The seven older abilities (Beam, Shockwave, Chain lightning, Cloak, Missile swarm, Wingman, Black hole) stay and keep their older effects. The shapes were built with Blender in the background from `art/abilities/ability.py`, not through Blender MCP.
- Afterimage stalls the picture for about 35 ms the first time it is used.
- Crouching, sprint start and stop, and directional dashes and hits have clips but no use in the game yet.
- The five older guns keep their old models, held by the new hands.
- See "Not tested" in `TEST_RESULTS.md`.

## Next concrete task

All phases are done. What is left is listed under "Remaining work" in `FINAL_REPORT.md`.
