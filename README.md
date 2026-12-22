# Don't Drop It

A co-op carrying game for the browser. Two to four movers haul a piano, a sleeping bear or a wedding cake across fifteen levels of rooftops.

- `npm install`, then `npm start`: runs the game and its online rooms on port 5173 (or `PORT`)
- `npm test`: computer players run every level with every crew and cargo (`node test.js 3` for just level 4)

`levels.js` lists the levels, `sim.js` holds the rules and physics, `net.js` the rooms, `audio.js` the sound, and `index.html` the drawing and menus.
