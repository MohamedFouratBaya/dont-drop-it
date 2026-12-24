# Dead End: final report, 24 December 2026

Version 0.17.0. Phases 0 to 12 of `DEAD_END_MASTER_PLAN.md` are done and published.

Version 0.18.0 loads faster and adds a Lowest picture quality for weak computers. Measurements are at the end of `TEST_RESULTS.md`.

## Speed

Measured on one computer: GTX 1070 Ti, Chromium in the desktop app, 1366 x 768 unless stated.

| What | Before | Now |
| --- | --- | --- |
| Pause when a round starts | 244 to 559 ms the first time, up to 330 ms later | 37 to 71 ms, measured in four starts as the Runner, Architect and Oracle |
| Pause when leaving a round | not measured | 51 to 58 ms |
| Files loaded, compressed | 125 files, 21.9 MB | 115 files, 19.9 MB |
| Time until the menu, local server | 6.7 s | 7.2 s. It now prepares more while loading |
| One picture as the Runner, card at full speed | 1.9 ms on High | 2.0 ms on High, 3.8 ms on Ultra |
| Draw calls and triangles as the Runner | about 180 and 260,000 | same |
| Longest pause while playing | | 18 ms in 78 s of one computer round, 27 ms in nine short rounds |
| Frame rate | | about 17.7 ms per frame, which is also the pace of an empty page in this browser |

- The pauses came from materials that were thrown away after every round and prepared again.
- Nine short rounds in a row, ended by the test, with changing roles: shapes, pictures and memory do not grow. Pictures grow once for each new theme.
- Low, Medium, High and Ultra. On the first visit the game measures itself and chooses Low, Medium or High. Low also uses two lamps instead of five, from the next start on.

## Checks

| Check | Result |
| --- | --- |
| `node maze/audit.mjs` (new) | 28 models: no broken numbers, empty shapes, missing materials, inward faces or smooth shading. No round corners. All enemies, weapons and the Runner are inside the triangle limits |
| Screen sizes 1280 x 720, 1366 x 768, 1600 x 900, 1920 x 1080 and 2560 x 1440 | Runner and Oracle displays: nothing off screen, no overlaps after a 3 pixel correction. The Architect display was looked at in 1366 x 768 only, the menus were checked in 1280 x 720 |
| Pictures of play | `screenshots/`: Runner start, a fight, charging the Lance, Architect, Oracle, final puzzle, open exit, corridor, victory, shop, lobby. The ones with a display are small, 555 x 312 |
| All 45 traps seen by the Runner | Visible, on the ground, facing the right way: `screenshots/traps-1.jpg` to `traps-4.jpg` |
| All 11 enemies | `screenshots/enemies.jpg` |
| 32 computer rounds with one life, the most enemies and traps, all sizes | 27 won, 5 lost, none stuck, nothing piles up |
| All other tests, and the other game | Pass, see `TEST_RESULTS.md` |

## Corrected in phase 12

- Wall lamps burned a round white patch into the wall. Frozen Vault and Containment were much too bright.
- The final corridor was lost in green light, and the marker beam hid the door.
- The objective could not be read on bright walls, and the display showed through the result screen.
- The Runner's own torch burned a white patch into any wall closer than about 3 m. It now dims near walls.
- The Oracle's large words were pale blue on pale walls. They have a dark background now.
- The computer Runner parried bolts that flew past and lunges that could not reach it. In a forced test, 40 of 40 useless parries against Stalker and Wasp are gone. Brute: 4 of 4 hit. Hunter: 41 of 64 hit. It rarely uses Parry in normal rounds.
- The old Runner's body, hair and gauntlet were still loaded though nothing used them. The files are still in `maze/art`.

## Remaining work

- Nobody has listened to the sounds. They were only measured.
- Not tested: separate computers, three people at once, integrated graphics, other browsers, a full round played by a person.
- Crouching, starting and stopping a sprint, and dashes and hits by direction have movements but no use in the game.
- The five older guns and the ten older traps keep their old models. The plan's 36 traps and six weapons are new.
- No shimmering air over heat. An enemy waits at a shut Reverse Gate instead of going around.
- Extra, wall, deception and control traps and the ability shapes were made with Blender in the background, not through Blender MCP.
- No automated tests yet for shop progress, saved loadouts and loading of files. The nine round restarts were checked in the browser, not by a test in the project.
- Afterimage costs one frame of about 30 ms the first time.
