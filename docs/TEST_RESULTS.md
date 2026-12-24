# Test results

23 December 2026, Windows 10, GTX 1070 Ti.

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes | 12 of 12 escaped, slowest game step about 0.5 ms with four suites running at once |
| New checks in it: Lance beam, overheat, recharge; Redline states, burning, fuses in both directions; the corridor from start to exit; saving and loading during it | Pass |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Don't Drop It opens in the browser | Yes, no errors |
| Corridor in the browser, driven by a script | Escaped in 11.4 s, both fuses shot, exit opened, no damage |
| "Run it again" | Works |
| Two browser tabs in one online room, Runner and Oracle | All nine Oracle commands arrived in order |
| Placing a Redline as Architect | Works north-south and east-west |
| Rebuild through Blender MCP in the open Blender 5.2.2 | Runner, arms, Lance and Redline came out the same size as the headless build, no geometry faults, other scenes untouched |

## Phase 4

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 983 bytes, slowest game step 0.223 ms. Includes checks of every relic attack, switching, sets, saving and loading |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Every relic at rest and during its attacks | Looked at in pictures, first and third person |
| Two browser tabs in one room | All five relics, throws, flying cut, tether, slam and wall pull arrived at the Oracle. No errors |
| Ready-made set with something missing | Equips the rest, names what is missing, coins unchanged |
| Changing keys | Works, swaps a key that is in use, refuses movement keys |
| Rounded corners on the page | None |

## Phase 5, floor group

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 831 bytes, slowest game step 0.233 ms |
| New checks in it, both ways round | Warning, action, release and way past each trap, shooting every box, where the Vise and Kick Plate may stand, the same state on another computer |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Eight views of each model | Looked at, no geometry faults |
| Every trap in the game | Looked at in pictures at rest, warning, acting and planning, in the monolith theme. Needle Bed also in neon and inferno |
| Placing all six as Architect with the mouse events of the page | Works, right direction and cost |
| Two browser tabs in one room, Architect and Runner | Same order of states for the five traps that react to a step, fall, grip and tar, about 50 to 150 ms apart |
| Rounded corners on the page | None |

## Speed

Phase 5, 300 frames walking over all six floor traps in one passage at 1024 x 768: 4.5 to 4.7 ms middle, 7.3 to 7.6 ms at 95 percent, 38.6 ms slowest. The same passage empty: 4.2 to 4.3, 6.6 to 6.9 and 33.1 ms. 138 draw calls and 113,013 triangles against 79 and 77,811.

Phase 4, 840 frames while using all six relics at 1024 x 768: first person 6.4 ms middle, 9.1 ms at 95 percent, 9.9 ms slowest; from outside 6.0, 8.7 and 31.9 ms. About 101 draw calls and 73,607 triangles. An earlier run had one 872 ms frame while the test suites were running on the same computer. It did not come back.

Phase 3:

One frame of the corridor at 1024 x 768: 8.6 ms (middle value), 13.5 ms (95 percent of frames are faster), 29.4 ms (slowest of 40). 128 draw calls and 86,529 triangles. The new models add 8.7 MB to the download.

The page itself ran at 30 frames a second, because the browser pane was hidden and limited. So 60 frames a second in a normal window is likely but not measured.

## Not tested

- A person playing with mouse and keyboard, and how the new sounds actually sound.
- Large mazes full of new models, repeated full rounds, slower computers, Firefox and Safari.
- Three real players on separate computers.

## Phase 5, wall group

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 948 bytes, slowest game step 0.499 ms |
| Wall trap checks | Every trap in every way it can stand, with one wall or two: warning, hit, way past it, shooting the box, same state on a second computer |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Models from eight sides | Looked at, no geometry faults |
| In the game | Rest, warning, action, box destroyed, mirrored, planning view. One trap in each of the other five themes |
| Placing as Architect | Press, Cleaver, Volley and Sweeper placed and turned with the mouse events of the page, wrong places refused with a reason |
| Two browser tabs in one room | Same order of events, health and bolts, 23 to 74 ms apart. The Crosswind was not part of this round, only of the automatic check |
| Speed, 1024 x 768, GTX 1070 Ti | Five traps 4.6 ms median, 7.6 ms p95, 39.6 ms longest. Empty corridor 4.2, 7.1 and 96 ms |

Not tested: a person playing with mouse and keyboard, how the sounds sound, other browsers, separate computers.

## Phase 5, deception group

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 1001 bytes, slowest game step 0.477 ms |
| Deception trap checks | Both passages and every way they can stand: warning, action, way past it, shooting the box, same state on a second computer |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Models from eight sides | Looked at, no visible faults |
| In the game | Rest, warning and action of all six. Destroyed: False Exit and Ghost Walk. Other themes: temple, garden, neon, frost, inferno, not every trap in every theme. Mirrored: Blind Wall. Red cross in the Oracle's view |
| Placing as Architect | All six placed with the mouse events of the page |
| Two browser tabs in one room | Same states in the same order, 0.2 to 0.6 s apart with both tabs hidden. All six acted on the Runner or the way |
| Speed, 1024 x 768, GTX 1070 Ti | Corridor with all six 4.5 to 4.7 ms median, 7.4 to 7.6 ms p95, 52 ms longest. Empty corridor 4.0 to 4.1, 6.4 to 6.5 and 255 ms |

Not tested: a person playing with mouse and keyboard, how the sounds sound, other browsers, separate computers.

## Phase 5, control group

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 886 bytes, slowest game step 0.670 ms with five test programs running at once (0.237 ms in an earlier, lighter run) |
| Control trap checks | Both passages and both ways they can stand: warning, effect, way past it, shooting the box, same state on a second computer. 39 mazes with a pair of Recall pads |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Models from eight sides | Looked at, no visible faults |
| In the game | Rest, action and destroyed for all six. Warning: Jammer, Lockdown, Beacon and Recall; the short one of Stasis only by the automatic check. Other themes: temple, neon, garden, frost, not every trap in every theme. Mirrored: Lockdown and Recall |
| Placing as Architect | Jammer, Tether, Stasis, Lockdown and both Recall pads with the mouse events of the page. Not the Beacon, which the test account does not own |
| Two browser tabs in one room | Same states in the same order, up to 0.3 s apart. All but the Beacon. While jammed, the Oracle's buttons are off and a call by key is refused |
| Shop | The Beacon's preview runs and its enemies come. Coins unchanged |
| Speed, 1024 x 768, GTX 1070 Ti, average of 240 frames, three rounds | All six 2.8 to 3.2 ms, empty corridor 2.2 to 2.3 ms |

Not tested: a person playing with mouse and keyboard, how the sounds sound, other browsers, separate computers. In the two-tab test, the Tether and Lockdown prompts were checked in still pictures because the tabs were hidden.

## Phase 6, extra traps

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 919 bytes, slowest game step 0.292 ms (0.624 ms with five test programs at once) |
| Extra trap checks | Both passages and both ways they can stand: warning, effect, way past it, shooting the box, same state on a second computer |
| Ways through | 39 mazes with 156 Reverse Gates and 117 Shifting Corridors: the computer Runner solved all of them |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Models from eight sides | Looked at. Some were corrected afterwards and then seen in the game, not from all eight sides again |
| In the game | Action and destroyed for all twelve, warning for most. Other themes: Mirror Hall in three, six more traps in one theme each. Mirrored: Countdown |
| Placing as Architect | All twelve with the mouse events of the page. The Phantom Ping first drew phantom walls, because both tools had the same id. Corrected. 125 Reverse Gates accepted, 9 refused for having no way back |
| Two browser tabs in one room | Same states in the same order for the ten that keep one, 59 ms apart on average, 119 ms at most. Gravity Shift and Pulse Floor follow the shared clock |
| Speed, average of 200 frames | Six at once 2.2 and 2.6 ms, empty corridor 2.2 ms |

Not tested: a person playing with mouse and keyboard, how the sounds sound (including the muffled sound in a Silence), other browsers, separate computers.

## Phase 7, abilities

| Check | Result |
| --- | --- |
| `node maze/test.mjs`, 12 mazes in three parts | 12 of 12 escaped, largest message 943 bytes, slowest game step 0.609 ms with eight test programs at once |
| Each ability | Effect, cooldown, end, refusal and same state on a second computer |
| Combinations | All 66 pairs of the twelve, pressed at random among enemies and traps: nothing breaks, health stays at 100 or less, nobody leaves the maze, cooldowns agree on both computers |
| Ready-made sets | 16 of 16 mazes won by the computer Runner |
| `node test.js` (Don't Drop It) | Finishes without failure |
| Shapes from three sides | Looked at in Blender renders |
| In the game | All twelve from outside and through the Runner's eyes in the concrete theme. Combinations in temple, neon, frost and garden |
| Shop | All twelve previews start and show the effect. Nothing was bought |
| Two browser tabs in one room | Oracle Link, EMP and Afterimage reach the Oracle's screen, with cooldowns. The Oracle's mark comes back on the Runner's side. The other nine only by the automatic check |
| Speed, 1024 x 768, GTX 1070 Ti, 60 frames, four rounds | Nine abilities at once 3.3 to 3.8 ms, none 2.2 to 2.5 ms |

Not tested: a person playing with mouse and keyboard, how the sounds sound, other browsers, separate computers.

## Enemies, 24 December 2026

| Check | Result |
| --- | --- |
| `node maze/enemies.test.mjs` | 467 checks pass: phase changes to the tick, one hit per cast, rests, staggers, walls, stepping aside, late joiners, flying height, Suture's 24 health, Veil's curtain, credits, 30, 60 and 120 pictures a second, 124 moving clips |
| Turnkey | 1341 possible locks in 60 mazes, none cuts the Runner off. The first version did in 6 cases behind a Reverse Gate; fixed |
| Six enemies around one Runner, 40 s | Never more than 2 wind-ups at once, closest blows 0.73 s apart |
| `node maze/test.mjs 0`, `4 1`, `4 5`, `4 9` | Pass, 12 of 12 computer runs escape. Expectations about the old enemies were updated |
| Four loadouts, four mazes each | 16 of 16 escape |
| `node test.js` (Don't Drop It) | Finishes with exit code 0 |
| Two browser tabs in one room, all ten at once | Same number of attacks and every phase seen on both sides, no errors |
| Weak parts against the models | Within the radius of the part. Exception: the Warden's elbow is up to 0.36 m off for a few frames of the swing |
| In the game | Attacks, walking, shutdown and the Oracle's map looked at for all ten, in the concrete theme |
| Speed, 1024 x 768, GTX 1070 Ti, ten enemies | Usual frame 16.6 ms, 95 of 100 under 21 ms. First appearance used to stall up to 350 ms in drawing; shaders are now prepared while loading |
| Loading | 7 to 12 s with one tab, 34 s once with other work on the computer |

Not tested: a person playing against them with mouse and keyboard, how the sounds sound, flyers passing a laser or a closing door, the four example encounters played out (only their cost), other themes for most enemies, separate computers. Single longer gaps between frames were seen without any work by the page; the cause was not found.
