# Don't Drop It

A co-op carrying game for the browser. Two to four movers haul one of nine awkward things, from a piano to a nervous cow, across forty levels in six worlds, or through an endless run of random courses. Play alone with a bot, with up to four people on one keyboard, or online.

- `npm install`, then `npm start`: runs the game and its online rooms on port 5173 (or `PORT`)
- `npm test`: computer players run every level with every crew and cargo (`node test.js 3` for just level 4, `node test.js endless 20` for random courses)

`levels.js` lists the levels, `sim.js` holds the rules and physics, `worlds.js` how each dimension looks, `looks.js` clothes and cargo drawings, `net.js` the rooms, `audio.js` the sound, and `index.html` the drawing and menus.
