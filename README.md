# Don't Drop It

A co-op carrying game for the browser. Two to four movers haul one of fourteen awkward things, from a piano to a cat in a taxi, across forty levels in six worlds, six bonus levels in a theatre and a warehouse, a three-stop party set, a daily job, or through an endless run of random courses. Play alone with a bot, with up to four people on one keyboard, or online.

- `npm install`, then `npm start`: runs the game and its online rooms on port 5173 (or `PORT`)
- `npm test`: computer players run every level with every crew and cargo (`node test.js 3` for just level 4, `node test.js endless 20` for random courses)

`levels.js` lists the levels, `sim.js` holds the rules and physics, `worlds.js` how each dimension looks, `stages.js` the theatre, the warehouse and their machines, `looks.js` clothes and cargo drawings, `net.js` the rooms, `audio.js` the sound, and `index.html` the drawing and menus.

# Dead End

A 3D maze game for one to three people, on the same site at `/maze/`. The Architect builds a maze against the clock, the Runner fights through it in first person, and the Oracle guides from above and solves the locks. The computer fills any empty role.

The Runner carries three weapons out of six and three abilities out of twelve. The Architect can draw the route an enemy walks. Rounds pay coins, which buy weapons, abilities, traps and Oracle tools in the shop. Coins and purchases are kept in the browser.

- `node maze/test.mjs 12`: a computer Runner plays twelve random mazes
- `node maze/puzzles.test.mjs`, `node maze/helpers.test.mjs 1 4`, `node maze/sound.test.mjs`: the locks, the computer roles, which sounds may be heard
- `node maze/audit.mjs`: checks every model and style against the art rules

`maze/rules.mjs` holds the maze, traps, enemies, weapons and the fight, `view.mjs` draws it with three.js, `effects.mjs` the beam, stasis, shockwaves and route arrows, `models.mjs` loads the models and moves them, `surfaces.mjs` the walls and floors, `locks.mjs` the rules of the lock puzzles, `puzzles.mjs` draws them, `helpers.mjs` the computer Oracle and Architect, `escape.mjs` the final door, `layout.mjs` where the pieces of the building go, `station.mjs` draws them, `sound.mjs` the music and effects, `ui.css` and `ui.mjs` the look and the shared controls, `blueprint.mjs` what the Architect and the Oracle are told about a maze, `drafting.mjs` the lines drawn over it, and `main.mjs` the rooms, menus and controls.

The models are sculpted by scripts in `art/`, which need [Blender](https://www.blender.org/download/) 5.2. `sh art/run.sh brute` makes one of them again (`DRAFT=4 sh art/run.sh brute` for a quick look), and `art/groups.py` lists them all. The results go to `maze/art`, so playing or hosting the game does not need Blender. After changing anything in `maze/art`, run `node maze/pack.mjs`: it makes the smaller files in `maze/pack` that browsers download. The audit fails if they are out of date.

The Runner is built from polygons in `art/hero.py`, measured from two reference pictures. Those pictures are not in the repository: to make the Runner or the hands again, put them in `art/ref` as `head.webp` and `body.webp`. Nothing in either game is round: `facet` in `art/sculpt.py`, `flat` in `maze/models.mjs` and the drawing helpers in `index.html` take care of that.
