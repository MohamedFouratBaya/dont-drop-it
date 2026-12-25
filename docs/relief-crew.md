# The relief crew: progress checklist

Built from `Dont_Drop_It_Claude.md`. Published as 0.19.0. The cargos, patches and both bonus worlds were redrawn after comparing them with the three picture sheets. Kept on purpose: the background parcels are duller than on the sheet, because the brief asks for it, and the crowd stands behind the movers, because the bank lifts them instead of blocking them.

## Improvements

- [x] 1 First job: `index.html` (coach), `levels.js` (`FIRST`), `sim.js` (`safe`). Someone who only holds right still finishes; the rescue counts for every kick timing tried from 0.45 s on.
- [x] 2 Also saved by: `sim.js` `watch()`, `index.html` `savedBy()`
- [x] 3 Three stops, reroll, receipts, Ready for guests
- [x] 4 Jump countdown: E, `/`, O, Numpad 9, controller Y, touch 3 2 1
- [x] 5 Today's job: 14 jobs by UTC date. Four combinations were impossible or nearly so and were replaced
- [x] 6 Challenge link `?job=1-<level>-<cargo>[-<rule>]`
- [x] 7 Last four seconds
- [x] 8 Swap ends
- [x] 9 Lost property and chest patches
- [x] 10 Pass the van
- [x] Five cargos: drawers, chandelier, pop-up book, cat taxi, accordion
- [x] Levels 41 to 46: `levels.js`, `sim.js`, `stages.js`
- [x] Less motion, sound captions

## Tests

| Check | Result |
| --- | --- |
| Old rules against new, 40 levels and 20 endless courses | 240 of 240 runs identical |
| Levels 41 to 46, 14 cargos, solo and crews of 2, 3, 4 (`node test.js 40` to `45`) | 336 of 336 delivered |
| Levels 1 to 40, same (`npm test`) | 2137 of 2240 delivered by computer players |
| Endless, 320 courses with all cargos (`node test.js endless 8 1`) | 300 of 320 delivered |
| Extra large courses, 14 cargos | new cargos do as well as the old ones |
| Two windows online: shared set, Ready, countdown, stage 41, guest leaving, replay | pass, after fixing the guest seeing the wrong cargo at stop 2 |
| Old save with 120 stars and 120 goals, coins | kept |
| Stars at 80, 45 and 44 percent, reset at 1 percent, storage blocked | 3, 2 and 1 stars, ends the run, playable |
| Touch at 844 by 390, phone at 390 by 844, simulated controller, remapped key | pass |

## Not tested

- People playing it: the three playtest questions in the brief
- A real controller and a real phone
- The new sounds by ear: they run without errors
- A slow host during a stamp, a guest reconnecting during a countdown
- Online with three or four windows

Pictures are in `docs/relief-crew/`.
