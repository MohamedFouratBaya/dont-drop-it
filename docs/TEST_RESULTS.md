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

## Final escape door, 24 December 2026

| Check | Result |
| --- | --- |
| `node maze/exit.test.mjs` | 184 checks pass, for all four sides of the maze, with and without an Oracle: no connection without power or from afar, no bar twice, closed until the way is clear, walls of the corridor, same state for the watchers, the win |
| `node maze/test.mjs 0`, `4 1`, `4 5`, `4 9` | Pass, 12 of 12 computer runs escape in 81 to 96 s on average. The corridor test walks further because the win comes later |
| `node maze/enemies.test.mjs`, `node test.js` | 467 checks pass; Don't Drop It finishes with exit code 0 |
| Alone as the Runner | Whole sequence with the real Use key, to the win. Concrete and Inferno |
| Alone as the Oracle | Panel opens, a wrong square repeats the round, number keys work and do not send commands meanwhile |
| Two browser tabs in one room | Runner connects, Oracle releases the bars, both see the door open and the result. No errors |
| Test corridor | The door opens by itself at the end |
| Speed beside the open door | Usual frame 16.7 ms, 95 of 100 under 16.8 ms, without enemies |

Corrected: the beam of light hid the door, the open sign glowed too much, bars and magnets stuck out of the frame when open.

Not tested: how the sounds sound, a person playing it under attack, the door in the other four themes, separate computers.

## Building kit and themes, 24 December 2026

| Check | Result |
| --- | --- |
| `node maze/layout.test.mjs` | 375 checks pass in 120 mazes: same building for everyone, nothing on walls with a trap, lock, lamp, hook or exit, signs point the right way |
| `exit.test`, `enemies.test`, `test.mjs 0`, `4 1`, `4 5`, `4 9`, `node test.js` | Pass, 12 of 12 computer runs escape |
| Drawing one picture, 1024 x 768, GTX 1070 Ti, medium maze, no enemies | Building adds 0.8 to 1.5 ms. Usual frame 16.6 ms, 95 of 100 under 18.4 ms |
| Start of a round | Longest pause 153 ms. One pause of 2.3 s was seen while a script drew hundreds of pictures in a row, not in a normal start |
| Placing everything again while the Architect builds | 1.1 ms, once 29 ms |
| Looked at | All eleven themes as the Runner, Containment as the Oracle, Reactor as the Architect, the test corridor |

Corrected: white signs were washed out by the Runner's lamp, Blacksite was too dark and too red, Containment was too pale from above, the same sign hung on both sides of a passage, and textures, line shapes and bone tables were left behind with every new round (building fifteen mazes in a row).

Not tested: weaker graphics, two browser tabs, a person playing in the new themes, how their music sounds.

## Menus and displays, 24 December 2026

- `node maze/blueprint.test.mjs`: 3600 of 3600. It compares the trigger areas shown to the Architect with what the rules really do. All other tests were run again and pass, and so does `node test.js` for the other game.
- Looked at in the browser at 1366 x 768: main menu, lobby, shop, buying question, settings, help, result, test corridor, and a round as each role. Lobby and the three roles also at 1024 x 768, and the three roles at 1920 x 1080.
- Architect: search, categories, place, preview, select, turn, orders, delete, undo, redo, cancel, line drawing, shortest way, whole maze.
- Oracle: mark, route line, clear marks, follow, jammed signal. Runner: damage, rust, down, brackets around an enemy.
- Two browser tabs on one computer, Oracle and Runner: lobby, signal meter, marks and clearing them arrive.
- 200 frames as the Runner at 555 x 585, high quality: half took under 16.8 ms, 95 of 100 under 18.5 ms.

Not tested: weaker graphics, separate computers, a full round played by a person, buying something for real.

## Puzzles, sound, online play and computer roles, 24 December 2026

| Check | Result |
| --- | --- |
| `puzzles.test.mjs` | 8 kinds, 3000 of each, and 3000 final doors: every one can be opened |
| `helpers.test.mjs 1 4`, `60 4` | Pass. 8 of 8 computer runs escape with a computer Oracle and Architect, 8 of 8 without |
| `test.mjs 0`, `4 1`, `4 5`, `4 9` | Pass after a correction, 12 of 12 escape |
| `sound.test.mjs`, `blueprint`, `layout`, `exit`, `enemies`, `node test.js` | Pass |
| All sounds rendered and measured | 240 played. None clips. One needs an argument the probe did not give |
| Two browser tabs, one computer | Signs, refused cheating, reconnecting, a role taken over by the computer, joining late, a new round, back to the room |
| All puzzles beside the Oracle's controls | Nothing overlaps at 1280 x 720, 1366 x 768, 1600 x 900, 1920 x 1080 and 2560 x 1440. Settings and help fit at 1280 x 720, the only size measured |
| 900 frames as the Runner, 1366 x 768 | Half under 16.7 ms, 95 of 100 under 18.4 ms, longest 293 ms |

Not tested: how anything sounds to a person, separate computers, three people at once, weaker graphics.

## Speed, repeated rounds and pictures, 24 December 2026

See `FINAL_REPORT.md`. All tests were run again and pass: `puzzles`, `helpers` (two parts), `sound`, `blueprint`, `layout`, `exit`, `enemies`, `audit`, `test.mjs 0`, `4 1`, `4 5`, `4 9` and `node test.js`.

## 0.18.0, loading and weak computers

24 December 2026. Hidden Edge with an empty profile on a GTX 1070 Ti computer, local server. Weak computers were simulated, not real ones.

| Check | Result |
| --- | --- |
| First visit, 20 Mbit line | Menu after 9.8 s, everything prepared after 12.6 s. An earlier build of this version took 16.3 s, and one check of the live 0.17.0 took 52 s |
| Download before the menu / with everything | 10.8 MB / about 16 MB, with the full-size pictures arriving while the menu is open. 0.17.0 sent about 20 MB first |
| No graphics card (software drawing) | Menu after 8.8 s at 20 Mbit (was about 70 s without a line limit), 7.5 pictures a second in play (was 2.2). Slow, and the menu says so |
| Processor slowed 4 times | 29 to 51 pictures a second on Low, about 44 on Lowest |
| Processor slowed 6 times | About 23 on Low, 25 on Lowest, measured before Low was made sharper |
| Slow spell during play | Fewer pixels, then a lower quality. Goes back when that makes no difference or the spell is over, and nothing is saved. Never below 0.72 of full size outside Lowest |
| Choice on the first visit, GTX 1070 Ti | High. The live 0.17.0 chose Low in a real window and drew 236 x 249 pixels for 555 x 585 |
| Full-size pictures on High | All 32 within 2 s of the preparation |
| No WebGL 2 | A message says what to do |
| Graphics card lost and restored | A message, then the page reloads |
| Packed models against the originals | 28 models, every triangle there, largest position error 0.08 mm |
| Lowest in all 11 themes, and as Architect and Oracle | Looked at in pictures |
| Online room, Lowest at 4 times slower with High | Same Runner position and enemies |

Not tested: a real weak computer or integrated graphics, little memory, other browsers, the live site with this version.
