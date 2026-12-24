// Dead End: the maze, the traps, the enemies and the fight. No drawing here, so it also runs in Node for tests.
// The maze is a grid of square cells. Walls stand on the lines between cells:
//   h[z * n + x]        the wall on the north side of cell (x, z), for z from 0 to n
//   v[z * (n + 1) + x]  the wall on the west side of cell (x, z), for x from 0 to n
// 0 is open, 1 a wall, 2 a phantom wall that looks real but can be walked through.
import { FOES, SEAL, WEAK, BUDGET, weakOf, weakSeen, sectorOf } from './enemy.mjs';
import { think as brain, stop, guarded } from './brain.mjs';
export const CELL = 4, WALL = 0.5, HIGH = 3.4, DT = 1 / 60;
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // north, east, south, west

// ---------- what the Architect can place ----------
// The floor and wall traps carry their own numbers, all in one place. Seconds: warn before it acts, up while it acts, rest before it can act again. dmg: damage, hp: what the white box
// takes, foot: half the size of the part that acts [across the passage, along it], foe: damage to enemies, lay: what it needs ('any', 'walls' on both sides, 'way' free ahead, 'across' a wall behind it and one opposite, 'rail' a wall beside it, 'bank' the same and free ahead, 'back' a wall behind it), tip: how to get past it.
export const TRAPS = {
  laser: { name: 'Tripwire', cost: 2, turn: true, about: 'A faint laser at ankle height. Hurts anyone who does not jump it.' },
  redline: { name: 'Redline', cost: 3, turn: true, about: 'Two posts with three red beams between them. They charge, burn and rest. Shooting the white box with the black X switches them off for good.' },
  sweep: { name: 'Sweeper', cat: 'wall', cost: 3, turn: true, dmg: 20, foe: 35, warn: 0.4, hp: 36, lay: 'rail', about: 'A low toothed bar on a rail. It runs up and down the passage and stops for a moment at both ends.', tip: 'Jump over the bar or shoot the white box.' },
  spikes: { name: 'Needle Bed', cat: 'floor', cost: 2, dmg: 28, foe: 55, warn: 0.55, up: 1.1, rest: 1.6, hp: 36, foot: [1.32, 1.22], lay: 'any', about: 'Red seams light up under whoever steps on it, then five rows of needles shoot up. Enemies too.', tip: 'Jump over it, step off in time or shoot the white box.' },
  flame: { name: 'Heat Seam', cat: 'floor', cost: 3, dmg: 7, foe: 9, warn: 1.2, up: 1.4, rest: 1.4, hp: 36, foot: [1.32, 1.22], lay: 'any', about: 'Furnace channels under steel slats. They glow darker, then brighter, then burn. Lights any gas next to it.', tip: 'Cross while it is dark, jump, or shoot the white box.' },
  blade: { name: 'Pendulum', cost: 3, turn: true, about: 'A heavy axe that swings across the corridor.' },
  turret: { name: 'Turret', cost: 4, about: 'Fires bursts of three at the Runner on sight. Can be destroyed.' },
  mine: { name: 'Mine', cost: 2, about: 'Beeps, then explodes. Hurts enemies too, and can be shot.' },
  gas: { name: 'Gas leak', cost: 3, about: 'A cloud that chokes anyone who stays in it. A shot or a flame makes it explode.' },
  tar: { name: 'Tar Grid', cat: 'floor', cost: 1, up: 1.4, hp: 36, foot: [1.32, 1.22], lay: 'any', about: 'Black glass grows through a grate and clings to the feet. The Runner is slow for a while, even after leaving it.', tip: 'Jump over it or shoot the white box.' },
  gate: { name: 'Gate', cost: 2, turn: true, about: 'A steel gate that opens and closes by itself.' },
  tesla: { name: 'Tesla coil', cost: 4, about: 'Hums, then throws lightning at the Runner. Step back or shoot it.' },
  crusher: { name: 'Cleaver', cat: 'wall', cost: 4, turn: true, dmg: 45, foe: 120, warn: 0.55, up: 0.9, rest: 1.9, hp: 36, lay: 'walls', about: 'A slab with red teeth hangs over the passage. It unlocks when someone comes near, falls, and blocks the way for a moment. Enemies too.', tip: 'Wait for it to fall and rise, run straight through, or shoot the white box.' },
  darts: { name: 'Volley', cat: 'wall', cost: 3, turn: true, dmg: 9, foe: 0, warn: 0.7, up: 0.5, rest: 2.4, hp: 36, lay: 'bank', about: 'Six openings that glow red, then fire six bolts along the passage, each one further from the wall than the last.', tip: 'Stay close and step to the other wall, get behind it, or shoot the white box.' },
  mimic: { name: 'Mimic Cache', cat: 'trick', cost: 3, turn: true, dmg: 14, foe: 0, warn: 0.5, up: 1.3, rest: 6, hp: 36, lay: 'back', about: 'A supply box with first aid on its lid. The lid has teeth, and the first time it opens a Skitter jumps out.', tip: 'Real supplies never lie on a box. Look for the red line under the lid, step back when it rattles, or shoot the white box.' },
  saw: { name: 'Floor saw', cost: 3, price: 140, turn: true, about: 'A saw blade that races up and down a slot in the floor. Cuts enemies too.' },
  gale: { name: 'Crosswind', cat: 'wall', cost: 3, price: 160, turn: true, dmg: 0, foe: 0, warn: 0.6, up: 3.4, rest: 2, hp: 36, lay: 'bank', about: 'Six air outlets that blow the Runner down the passage and away from their wall, into something worse if you place it well.', tip: 'Cross while it is still, jump to catch less wind, or shoot the white box.' },
  cryo: { name: 'Cryo vent', cost: 2, price: 120, about: 'Bursts of frost that freeze the legs and empty the lungs.' },
  siren: { name: 'Beacon', cat: 'control', cost: 3, price: 180, turn: true, dmg: 0, foe: 0, warn: 0.6, up: 2.8, rest: 11, hp: 36, lay: 'back', about: 'An alarm horn that watches the passage. When it sees the Runner it screams, and every enemy nearby comes running.', tip: 'Stay out of its sight, pass it as a ghost, or shoot the white box before the red squares fill up.' },
  recall: { name: 'Recall', cat: 'control', cost: 3, max: 2, turn: true, dmg: 0, foe: 0, warn: 0.3, up: 0, rest: 12, hp: 36, lay: 'back', about: 'Two pads that belong together. Whoever stands on one is taken to the other. A single pad sends the Runner back to the start.', tip: 'Walk around it, jump over it, sprint across, or shoot the white box. Both pads rest for twelve seconds after a jump.' },
  jammer: { name: 'Jammer', cat: 'control', cost: 4, turn: true, dmg: 0, foe: 0, warn: 1, up: 8, rest: 6, hp: 36, lay: 'back', about: 'Four antenna blades. When the Runner comes near they cut the line to the Oracle: no marks and no calls get through.', tip: 'It rests for six seconds after eight. Get ten metres away or shoot the white box. The Oracle can stop it with a pulse.' },
  tether: { name: 'Tether', cat: 'control', cost: 2, turn: true, dmg: 0, foe: 0, warn: 0, up: 3.5, rest: 4, hp: 36, lay: 'across', about: 'A red strand between two posts. Whoever walks into it is tied to both and cannot get away from them. Enemies are held for a moment too.', tip: 'Jump over the strand. Tied? Shoot one of the two red anchors or the white box and it lets go.' },
  stasis: { name: 'Stasis', cat: 'control', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.32, up: 1, rest: 4, hold: 3, hp: 36, lay: 'back', about: 'A platform that shuts a cube of light around whoever walks over it. Nothing can hurt them inside, but the enemies gather outside.', tip: 'Sprint across or jump over it. Caught? Press jump again and again. It never holds longer than three seconds.' },
  lockdown: { name: 'Lockdown', cat: 'control', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.6, up: 7, rest: 6, pry: 1, hp: 36, lay: 'bank', about: 'Seven bars that drop out of a steel frame at the end of the cell and lock the passage for seven seconds. Enemies too.', tip: 'Run through while the red squares glow, hold the use key at the bars for a second, or shoot the white box. It always opens again.' },
  drop: { name: 'Drop Tile', cat: 'floor', cost: 4, turn: true, dmg: 22, foe: 80, warn: 0.6, up: 2.2, rest: 3, hp: 36, foot: [1.28, 1.18], lay: 'any', about: 'Two steel lids that give way under the Runner. Whoever falls is hurt and climbs out on the side they came from.', tip: 'Keep moving, use the ledge along the wall, jump, or shoot the white box.' },
  vise: { name: 'Vise', cat: 'floor', cost: 3, turn: true, dmg: 14, foe: 40, warn: 0.75, up: 0.9, rest: 2.6, hold: 3, hp: 36, foot: [1.0, 0.8], lay: 'walls', about: 'Two toothed jaws slide in from the walls and hold the Runner until they break free.', tip: 'Run through before it shuts. Caught? Press jump again and again.' },
  kick: { name: 'Kick Plate', cat: 'floor', cost: 3, turn: true, dmg: 6, foe: 15, warn: 0.38, up: 0.5, rest: 1.8, push: 10.5, lift: 5.4, hp: 36, foot: [1.2, 1.1], lay: 'way', about: 'A ramp that throws whoever stands on it the way its arrows point. Aim it at something worse.', tip: 'Jump over it, go around the edge, or use it to fly.' },
  press: { name: 'Press', cat: 'wall', cost: 4, turn: true, dmg: 40, foe: 110, warn: 0.8, up: 0.95, rest: 2.2, hp: 36, lay: 'across', about: 'A piece of wall on telescopic beams that slams across the passage and crushes whoever is in front of it.', tip: 'Run through while it strains, wait until it goes back, or shoot the white box.' },
  falseexit: { name: 'False Exit', cat: 'trick', cost: 3, turn: true, dmg: 30, foe: 0, warn: 0.75, up: 0.9, rest: 3.4, hp: 36, lay: 'back', about: 'An emergency exit that is not one. Its doors swing open for whoever comes close, and then the teeth behind them bite.', tip: 'The real exit is in the outer wall and stays shut until all three locks are open. The Oracle sees a red cross on the false one. Back off when the doors open, or shoot the white box.' },
  ghostwalk: { name: 'Ghost Walk', cat: 'floor', cost: 4, turn: true, dmg: 20, foe: 80, warn: 0.7, up: 1.3, rest: 3.2, hp: 36, foot: [1.28, 1.18], lay: 'any', about: 'A floor made of light over a deep pit. Its four panels flicker and go out one after the other, always in the same order.', tip: 'Cross right after the last panel comes back, jump the gap, or shoot the white box: then the panels stay on.' },
  turncoat: { name: 'Turncoat', cat: 'trick', cost: 1, turn: true, dmg: 0, foe: 0, warn: 6, up: 8, hp: 36, lay: 'back', about: 'A sign that shows the way to the next lock. It tells the truth for six seconds, then it lies for eight.', tip: 'While it lies, its arrows flicker and jump. What the Oracle sends to your wrist never flickers.' },
  echo: { name: 'Echo', cat: 'trick', cost: 2, turn: true, dmg: 0, foe: 0, warn: 0.8, up: 5, rest: 7, hp: 36, lay: 'back', about: 'Projects a figure of light that runs at the Runner. If it touches them, every enemy nearby knows where they are.', tip: 'One shot breaks the figure. You can also get out of its sight or shoot the white box.' },
  blind: { name: 'Blind Wall', cat: 'trick', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.6, up: 3.2, rest: 6, hp: 36, lay: 'bank', about: 'A folding steel wall that rises out of the floor at the end of its cell and cuts the way off for three seconds. Enemies too.', tip: 'Run through while the slot glows, wait three seconds, or shoot the white box. It always folds down again.' },
  blackout: { name: 'Blackout', cat: 'extra', cost: 3, turn: true, dmg: 0, foe: 0, warn: 1.1, up: 8, rest: 9, hp: 36, lay: 'back', about: 'A transformer that hangs over the passage. When the Runner comes near it cuts every lamp within fourteen metres, and Effigies move in the dark.', tip: 'Follow the red emergency strips on the floor, wait eight seconds, or shoot the white box: the light comes back at once.' },
  gravity: { name: 'Gravity Shift', cat: 'extra', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.9, up: 4.5, rest: 2.5, hp: 36, lay: 'back', about: 'A projector that makes everything around it light, then heavy, in a fixed rhythm. Light: long, slow jumps. Heavy: no sprint and hardly a jump.', tip: 'Blue lines that rise mean light, violet ones that fall mean heavy. Cross in the calm between them, use the light part to fly over other traps, or shoot the white box.' },
  mirror: { name: 'Mirror Hall', cat: 'extra', cost: 2, turn: true, dmg: 8, foe: 0, warn: 0.8, up: 8, rest: 5, hp: 36, lay: 'back', about: 'Three steel leaves that turn around and become a passage that is not there. Whoever runs into the glass is thrown back, and shots bounce off it.', tip: 'The false passage has white lines between its three parts and no floor in front of it. The Oracle\'s map shows the wall. Don\'t shoot the glass, shoot the white box.' },
  leech: { name: 'Battery Leech', cat: 'extra', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.7, up: 4, rest: 6, hp: 36, lay: 'across', about: 'Two terminals that pull the energy out of the suit: the Beam, the Lance and every ability run down while the Runner is close.', tip: 'Get four metres away or run straight through. Shoot the white box and everything it took comes back.' },
  silence: { name: 'Silence', cat: 'extra', cost: 3, turn: true, dmg: 0, foe: 0, warn: 0.8, up: 6, rest: 7, hp: 36, lay: 'back', about: 'A machine that swallows sound. The loud abilities don\'t start near it: Beam, Phase Dash, Pulse Scan, EMP, Shockwave, Chain lightning, Missile swarm, Wingman and Black hole.', tip: 'Quiet abilities and all weapons still work, and enemies don\'t hear your shots in there. Walk on, wait six seconds, or shoot the white box.' },
  rhythm: { name: 'Pulse Floor', cat: 'extra', cost: 3, turn: true, dmg: 12, foe: 20, warn: 0.8, up: 0.36, rest: 0, hp: 36, lay: 'back', about: 'Nine plates that strike in a rhythm of four beats. A plate glows amber one beat before it strikes.', tip: 'Watch the four squares on the metronome, step on dark plates, jump on the beat, or shoot the white box.' },
  rust: { name: 'Rust Field', cat: 'extra', cost: 2, turn: true, dmg: 0, foe: 0, warn: 0.7, up: 3.5, rest: 5, hp: 36, lay: 'back', about: 'Blows corrosion across the passage. A rusted suit takes half as much damage again for up to ten seconds. It eats the shields of enemies too.', tip: 'Run through before the nozzles come up, hold back for three seconds, or shoot the white box. Healing cleans the suit.' },
  nest: { name: 'Hunter Nest', cat: 'extra', cost: 5, max: 2, turn: true, dmg: 0, foe: 0, warn: 0.9, up: 2.4, rest: 16, loads: 3, hp: 36, lay: 'back', about: 'A container with three doors. When it sees the Runner it lets three Hunters out: small, quick and fragile. It holds three loads.', tip: 'One or two hits destroy a Hunter. Sneak past as a ghost, or shoot the white box before the doors open.' },
  reverse: { name: 'Reverse Gate', cat: 'extra', cost: 2, max: 4, turn: true, dmg: 6, foe: 0, warn: 0.45, up: 0, rest: 0, hp: 36, lay: 'bank', about: 'Barbed leaves that give way in one direction only. Once the Runner is through they shut, and the way back is somewhere else.', tip: 'Green arrows: go. Red crosses: no way through. There is always another way round, and shooting the white box opens it for good.' },
  phantom: { name: 'Phantom Ping', cat: 'extra', cost: 2, turn: true, dmg: 0, foe: 0, warn: 0.8, up: 9, rest: 8, hp: 36, lay: 'back', about: 'Projects a mark into the maze that looks like one from the Oracle and leads the wrong way.', tip: 'A false mark flickers, is cut in two and shows no distance. It never appears on your wrist. Reach it or shoot the white box and it falls apart.' },
  shift: { name: 'Shifting Corridor', cat: 'extra', cost: 4, max: 3, turn: true, dmg: 0, foe: 0, warn: 1.2, up: 7, rest: 7, hp: 36, lay: 'through', about: 'Two walls of four blocks, one at either end of the cell. When one rises out of the floor the other sinks, so the way changes every few seconds.', tip: 'Step in, wait for the red strips to change sides and walk on. It never rises under anyone. Shooting the white box sinks both walls.' },
  countdown: { name: 'Countdown', cat: 'extra', cost: 3, turn: true, dmg: 55, foe: 140, warn: 5, up: 0.7, rest: 8, hp: 36, lay: 'back', about: 'A charge with a clock. It starts when the Runner comes close and goes off after five seconds, whatever they do.', tip: 'Get out of the red square or behind a corner before it reads zero, lure enemies into it, or shoot the white box to stop the clock.' },
};
export const ENEMIES = FOES; // the ten enemies and the Hunter: enemy.mjs
export const ORDERS = [['Patrol', 'Walks up and down the way it faces.'], ['Guard', 'Stays put and keeps watch.'], ['Wander', 'Takes a random turn at every corner.'], ['Lie in wait', 'Sleeps until the Runner is almost on top of it.'], ['Route', 'Hold the button and drag the path it should walk. Finish next to the start and it walks in a circle.']]; // what the Architect can tell an enemy to do
export const RIFT = { name: 'Rift', cap: 60, count: 3, about: 'Opens when the Runner comes close and lets three Crawlers through.' };
export const WEAPONS = [
  { id: 'arc', name: 'Arclight', about: 'Coil rifle. Hold to fire.', dmg: 13, rate: 0.105, mag: 32, spare: 128, reload: 1.6, spread: 0.016, pellets: 1, reach: 60, auto: true, kick: 0.011, sight: 0.17, steady: 0.2 },
  { id: 'maul', name: 'Mauler', about: 'Eight-bolt scattergun. Best up close.', dmg: 11, rate: 0.78, mag: 6, spare: 24, reload: 2.1, spread: 0.075, pellets: 8, reach: 18, kick: 0.05, sight: 0.2, steady: 0.62 },
  { id: 'needle', name: 'Needle', about: 'Rail pistol. One bolt goes through everything in line.', dmg: 78, rate: 0.95, mag: 4, spare: 16, reload: 1.9, spread: 0, pellets: 1, reach: 90, through: true, kick: 0.04, sight: 0.24, steady: 1 },
  { id: 'hornet', name: 'Hornet', price: 180, about: 'Tiny and furious. Seventeen bolts a second.', dmg: 8, rate: 0.058, mag: 42, spare: 210, reload: 1.3, spread: 0.03, pellets: 1, reach: 40, auto: true, kick: 0.007, sight: 0.14, steady: 0.35 },
  { id: 'volcano', name: 'Volcano', price: 300, about: 'Launches a shell that blows up whatever is standing around it.', dmg: 30, blast: 2.9, rate: 1.05, mag: 3, spare: 12, reload: 2.5, spread: 0, pellets: 1, reach: 60, kick: 0.06, sight: 0.24, steady: 1 },
  { id: 'furnace', name: 'Furnace', price: 240, about: 'A flamethrower. Short reach, burns straight through crowds and shields.', dmg: 5, rate: 0.05, mag: 90, spare: 270, reload: 2.2, spread: 0.09, pellets: 2, reach: 7.5, through: true, auto: true, kick: 0.004, sight: 0.2, steady: 0.7 },
  { id: 'lance', name: 'Lance', about: 'The gauntlet itself. Quick pulses from the palm; hold the right mouse button to charge a beam that cuts through trap fuses. It recharges by itself.', dmg: 18, rate: 0.19, mag: 24, spare: 0, reload: 1, spread: 0.008, pellets: 1, reach: 50, auto: true, kick: 0.012, sight: 0.4, steady: 0.4, energy: true },
  // The relics. They need no ammunition: the second attack has to recover instead (wait, in seconds).
  { id: 'switchback', name: 'Switchback', price: 120, relic: true, about: 'Throw it, and it comes back to your hand, cutting on the way out and on the way back.', second: 'Hold the right button and look at up to three enemies, then let go. It bounces from one to the next.', dmg: 35, reach: 16, wait: 6 },
  { id: 'breach', name: 'Breach', price: 240, relic: true, close: 2.4, about: 'A giant fist. One slow punch that few things survive.', second: 'The right button slams the ground: everything around you is hurt, thrown back and stunned, and traps jam.', dmg: 85, reach: 2.9, wait: 9 },
  { id: 'thread', name: 'Thread', price: 200, relic: true, about: 'A bow strung with light. Hold to draw, let go to shoot. A full draw does the most damage.', second: 'Draw with the right button for a shot that goes through everyone in line.', dmg: 75, reach: 60, wait: 7 },
  { id: 'splitter', name: 'Splitter', price: 0, relic: true, close: 2.3, about: 'A crystal sword with three cuts: across, slanting, then straight down. The blade key parries.', second: 'The right button sends a cut flying down the corridor.', dmg: 45, reach: 2.6, wait: 6 },
  { id: 'anchor', name: 'Anchor', price: 160, relic: true, about: 'A claw on a tether. Hits whatever it reaches.', second: 'The right button drags small enemies to you, or pulls you to one of the marked points on the walls.', dmg: 25, reach: 15, wait: 5 },
].map((w) => (w.relic ? { rate: 0.4, mag: 1, spare: 0, reload: 1, spread: 0, pellets: 1, kick: 0, sight: 0.2, steady: 1, ...w } : w));
export const SWITCHBACK = 7, BREACH = 8, THREAD = 9, SPLITTER = 10, ANCHOR = 11;
// How long every move of a relic takes, and when it strikes: [first attack, second attack]. The sword has three first attacks and strikes while the blade is moving.
export const MOVES = { 7: [{ len: 0.42, at: 0.16 }, { len: 0.5, at: 0.18 }], 8: [{ len: 0.82, at: 0.28 }, { len: 1.15, at: 0.55 }], 9: [{ len: 0.32, at: 0 }, { len: 0.42, at: 0 }], 10: [[{ len: 0.44, at: 0.1, to: 0.28 }, { len: 0.44, at: 0.1, to: 0.28 }, { len: 0.74, at: 0.27, to: 0.4 }], { len: 0.7, at: 0.3 }], 11: [{ len: 0.36, at: 0.09 }, { len: 0.42, at: 0.11 }] };
export const moveOf = (w, act, n = 0) => { const q = MOVES[w]?.[act - 1]; return Array.isArray(q) ? q[n] : q; };
export const FLYING = ['switchback', 'bolt', 'divide', 'hook'], DRAW = [0.85, 1.05]; // what a relic can send off, and how long a full draw takes for either shot
export const PRESETS = [ // ready-made loadouts.
  { id: 'speedrunner', name: 'Speedrunner', about: 'Never stop moving.', guns: ['lance', 'splitter', 'anchor'], powers: ['blink', 'hop', 'drive'] },
  { id: 'destroyer', name: 'Destroyer', about: 'Go through things, not around them.', guns: ['breach', 'lance', 'splitter'], powers: ['guard', 'mend', 'deflect'] },
  { id: 'strategist', name: 'Strategist', about: 'Finish it before it reaches you.', guns: ['thread', 'switchback', 'lance'], powers: ['sonar', 'emp', 'link'] },
  { id: 'trickster', name: 'Trickster', about: 'Be somewhere else.', guns: ['anchor', 'switchback', 'splitter'], powers: ['decoy', 'rewind', 'blink'] },
];
export const LANCE = 6, FOCUS = 0.65; // its place in the list, and how long the beam charges
// ---------- what each player brings along: three of each, the rest comes from the shop ----------
export const POWERS = {
  blink: { name: 'Phase Dash', price: 0, wait: 6, lasts: 0.15, about: 'Four metres in an instant, wherever you are walking. It goes through lasers and out of anything that holds you, but not through walls.' },
  drive: { name: 'Overdrive', price: 120, wait: 18, lasts: 5, about: 'For five seconds you move 40 percent faster.' },
  hop: { name: 'Air Step', price: 100, wait: 8, about: 'A second jump in the air, off a square of light. Press its key or press jump again.' },
  rewind: { name: 'Rewind', price: 200, wait: 30, about: 'Takes you back to where you stood three seconds ago, even out of a trap. Your health stays as it is.' },
  guard: { name: 'Hardlight', price: 160, wait: 16, lasts: 5, about: 'A shield of light in front of you. It lasts five seconds or until it has taken 120 damage. Your back stays open.' },
  still: { name: 'Stasis Field', price: 0, wait: 22, lasts: 5, about: 'Everything within eight metres of this spot runs at a quarter of its speed for five seconds: enemies, shots and traps. Not you.' },
  mend: { name: 'Reconstruction', price: 180, wait: 30, lasts: 3, about: 'Rebuilds your armor piece by piece: 30 health in three seconds.' },
  deflect: { name: 'Parry', price: 120, wait: 5, lasts: 0.4, about: 'Turns aside whatever hits you from the front in the next moment. Shots fly back, attackers are stunned, and it is ready again after two seconds.' },
  sonar: { name: 'Pulse Scan', price: 140, wait: 15, lasts: 7, about: 'A pulse runs four cells down every open passage and frames each trap it finds for seven seconds. Walls stop it.' },
  emp: { name: 'EMP', price: 180, wait: 25, lasts: 6, about: 'Switches off everything electronic within nine metres for six seconds. Blades, jaws and spikes don\'t care.' },
  decoy: { name: 'Afterimage', price: 200, wait: 20, lasts: 7, about: 'An image of you runs ahead. Enemies go after it, then it bursts and takes them along.' },
  link: { name: 'Oracle Link', price: 100, wait: 35, lasts: 8, about: 'For eight seconds nothing can cut your line to the Oracle, and their last marks light up again. Without an Oracle it marks the next lock.' },
  beam: { name: 'Beam', price: 0, about: 'A laser from your palm that burns through everything up to the next wall. Hits and kills charge it.' },
  wave: { name: 'Shockwave', price: 0, wait: 14, about: 'Throws every enemy around you back, stuns them and swats their shots out of the air.' },
  chain: { name: 'Chain lightning', price: 140, wait: 12, about: 'Lightning that leaps from enemy to enemy, up to five of them.' },
  ghost: { name: 'Cloak', price: 220, wait: 28, about: 'Invisible for six seconds. Enemies lose you, until you shoot.' },
  swarm: { name: 'Missile swarm', price: 260, wait: 22, about: 'Six small rockets that find their own way.' },
  drone: { name: 'Wingman', price: 280, wait: 34, about: 'A drone at your shoulder that shoots for you for twelve seconds.' },
  hole: { name: 'Black hole', price: 320, wait: 30, about: 'Drags in everything nearby, then collapses.' },
};
export const TOOLS = { // what the Oracle can bring
  scan: { name: 'Scan for traps', price: 0, wait: 14, first: 0, about: 'Shows hidden traps and phantom walls around the Runner.' },
  supply: { name: 'Drop supplies', price: 0, wait: 40, first: 15, aim: true, about: 'First aid and ammunition wherever you click.' },
  pulse: { name: 'Stun pulse', price: 0, wait: 35, first: 10, aim: true, about: 'Freezes enemies and traps where you click.' },
  heal: { name: 'Healing ray', price: 140, wait: 45, first: 15, about: 'Gives the Runner 45 health, wherever they are.' },
  surge: { name: 'Surge', price: 180, wait: 45, first: 15, about: 'For eight seconds the Runner is faster and recharges at triple speed.' },
  ward: { name: 'Ward', price: 220, wait: 50, first: 20, about: 'Nothing can hurt the Runner for four seconds.' },
  smite: { name: 'Lightning strike', price: 280, wait: 28, first: 12, aim: true, about: 'Calls lightning down on the place you click.' },
};
export const MORTAR = { name: 'Mortar', price: 240, about: 'One more trick during the run: a shell lands wherever you click. It takes a moment to fall.' };
export const TROUBLE = { dark: ['Blackout', 45], frenzy: ['Frenzy', 40], ambush: ['Ambush', 30], over: ['Overload traps', 35], mortar: ['Mortar', 25] }, AMBUSHES = 3, ENERGY = 40, CHARGES = 2.4; // the Architect's tricks during a run: energy each one costs, ambushes in a round, energy at the start and every second
export const priceOf = (id) => (POWERS[id] || TOOLS[id] || TRAPS[id] || WEAPONS.find((w) => w.id === id) || (id === 'mortar' ? MORTAR : null))?.price;
const three = (list, all, base) => [...new Set([...(Array.isArray(list) ? list : []).filter((k) => all.includes(k)), ...base])].slice(0, 3);
export const KIT = { powers: ['beam', 'blink', 'still'], guns: ['lance', 'arc', 'maul'], tools: ['scan', 'supply', 'pulse'] };
export const cleanKit = (k) => ({ powers: three(k?.powers, Object.keys(POWERS), KIT.powers), guns: three(k?.guns, WEAPONS.map((w) => w.id), KIT.guns), tools: three(k?.tools, Object.keys(TOOLS), KIT.tools), mortar: !!k?.mortar });
export const earned = (role, r) => Math.round((r.time > 60 || r.won ? 40 : 10) + (role === 'architect' ? (r.won ? 0 : 110) + Math.min(70, r.hurt * 0.15) : r.locks * 25 + (role === 'runner' ? Math.min(80, r.kills * 4) : 20) + (r.won ? 110 : 0)));
// sight: seconds to bring the weapon up to the eye; steady: how much of the spread is left once it is there
export const SIZES = { small: 9, medium: 12, large: 15 };
export const THEMES = ['monolith', 'temple', 'neon', 'garden', 'frost', 'inferno', 'foundry', 'containment', 'blacksite', 'reactor', 'archive'];
export const OPTIONS = { // what the host can choose
  build: [60, 120, 180, 300], run: [180, 300, 480, 720], size: Object.keys(SIZES), enemies: [90, 180, 270, 360, 480], traps: [15, 25, 40, 60, 90], lives: [1, 3, 5], theme: THEMES,
};
export const DEFAULTS = { build: 180, run: 480, size: 'medium', enemies: BUDGET, traps: 25, lives: 3, theme: 'monolith' };
export const cleanSet = (s) => Object.fromEntries(Object.entries(OPTIONS).map(([k, list]) => [k, list.includes(s?.[k]) ? s[k] : DEFAULTS[k]]));

export const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- the maze ----------
export function empty(n) {
  const m = { n, h: new Array(n * (n + 1)).fill(0), v: new Array(n * (n + 1)).fill(0), start: { x: n >> 1, z: n - 1 }, exit: { x: n >> 1, z: 0, d: 0 }, nodes: [{ x: 1, z: n >> 1 }, { x: n - 2, z: n >> 1 }, { x: n >> 1, z: n >> 2 }], things: [] };
  for (let i = 0; i < n; i++) { m.h[i] = m.h[n * n + i] = 1; m.v[i * (n + 1)] = m.v[i * (n + 1) + n] = 1; }
  return m;
}
export const inside = (m, x, z) => x >= 0 && z >= 0 && x < m.n && z < m.n;
export const edge = (m, x, z, d) => (d === 0 ? ['h', z * m.n + x] : d === 2 ? ['h', (z + 1) * m.n + x] : d === 3 ? ['v', z * (m.n + 1) + x] : ['v', z * (m.n + 1) + x + 1]);
export const wallAt = (m, x, z, d) => { const [k, i] = edge(m, x, z, d); return m[k][i]; };
export const rim = (m, x, z, d) => !inside(m, x + DIRS[d][0], z + DIRS[d][1]);
export function distances(m, x, z, closed) { // steps to every cell; closed(x, z, d) can block more edges
  const dist = new Int16Array(m.n * m.n).fill(-1), queue = [z * m.n + x]; dist[queue[0]] = 0;
  for (let q = 0; q < queue.length; q++) {
    const c = queue[q], cx = c % m.n, cz = c / m.n | 0;
    for (let d = 0; d < 4; d++) {
      const nx = cx + DIRS[d][0], nz = cz + DIRS[d][1], i = nz * m.n + nx;
      if (!inside(m, nx, nz) || dist[i] >= 0 || wallAt(m, cx, cz, d) || closed?.(cx, cz, d)) continue;
      dist[i] = dist[c] + 1; queue.push(i);
    }
  }
  return dist;
}
// The Runner must always be able to reach the exit and all three locks without walking through a phantom wall.
// And wherever a Reverse Gate lets them go, they must be able to come back.
export function solvable(m) { const g = m.things.filter((t) => t.k === 'reverse'), d = distances(m, m.start.x, m.start.z, g.length ? oneWay(g) : undefined), at = (c) => d[c.z * m.n + c.x] >= 0; if (!at(m.exit) || !m.nodes.every(at)) return false; if (!g.length) return true; const b = distances(m, m.start.x, m.start.z, against(g)); return d.every((v, i) => v < 0 || b[i] >= 0); }
export const oneWay = (g) => (x, z, d) => g.some((t) => x === t.x + DIRS[t.d][0] && z === t.z + DIRS[t.d][1] && d === (t.d + 2 & 3)); // for a search that walks: the steps a Reverse Gate forbids
export const against = (g) => (x, z, d) => g.some((t) => x === t.x && z === t.z && d === t.d); // the same for a search that starts at the goal
const GAPS = { gate: [0], blind: [0], lockdown: [0], reverse: [0], shift: [0, 2] }; // the edges a trap can shut, counted from the way it faces
export const gapsOf = (m, t) => (GAPS[t.k] || []).map((q) => edge(m, t.x, t.z, t.d + q & 3).join());
export const thingAt = (m, x, z) => m.things.find((t) => t.x === x && t.z === z);
export function taken(m, x, z) { return (m.start.x === x && m.start.z === z) || (m.exit.x === x && m.exit.z === z) || m.nodes.some((c) => c.x === x && c.z === z) || !!thingAt(m, x, z); }
export const spent = (m) => m.things.reduce((a, t) => a + (TRAPS[t.k]?.cost || 0), 0);
export const crowd = (m) => m.things.reduce((a, t) => a + (ENEMIES[t.k]?.cap || (t.k === 'rift' ? RIFT.cap : 0)), 0);
// A route is a list of cells, each next to the one before: [x, z, x, z, …]. Cut it off where a wall is in the way.
export function trimRoute(m, r, x, z) { if (!Array.isArray(r) || r[0] !== x || r[1] !== z) return null; const out = [x, z]; for (let i = 2; i + 1 < r.length && i < 120; i += 2) { const d = DIRS.findIndex(([a, b]) => out.at(-2) + a === r[i] && out.at(-1) + b === r[i + 1]); if (d < 0 || !inside(m, r[i], r[i + 1]) || wallAt(m, out.at(-2), out.at(-1), d)) break; out.push(r[i], r[i + 1]); } return out.length > 2 ? out : null; }
export const isLoop = (m, r) => { const d = DIRS.findIndex(([a, b]) => r.at(-2) + a === r[0] && r.at(-1) + b === r[1]); return r.length >= 8 && d >= 0 && !wallAt(m, r.at(-2), r.at(-1), d); };
export function pathTo(m, x, z, tx, tz) { const f = distances(m, tx, tz), out = []; if (f[z * m.n + x] < 0) return out; while (f[z * m.n + x] > 0) { const d = [0, 1, 2, 3].find((q) => !wallAt(m, x, z, q) && inside(m, x + DIRS[q][0], z + DIRS[q][1]) && f[(z + DIRS[q][1]) * m.n + x + DIRS[q][0]] === f[z * m.n + x] - 1); x += DIRS[d][0]; z += DIRS[d][1]; out.push(x, z); } return out; }
export function canPlace(m, set, k, x, z) { // returns why not, or ''
  if (!inside(m, x, z)) return 'Place it inside the maze'; if (ENEMIES[k]?.born) return 'Hunters only come out of a Nest';
  if (taken(m, x, z)) return 'That cell is taken';
  if (Math.abs(x - m.start.x) + Math.abs(z - m.start.z) < 2) return 'Too close to the start';
  if (TRAPS[k]) { if (spent(m) + TRAPS[k].cost > set.traps) return 'Not enough trap points left'; if (TRAPS[k].max && m.things.filter((t) => t.k === k).length >= TRAPS[k].max) return `Only ${['', 'one', 'two', 'three', 'four'][TRAPS[k].max]} of these per maze`; }
  const cap = ENEMIES[k]?.cap || (k === 'rift' ? RIFT.cap : 0); if (cap) { if (m.nodes.some((c) => Math.abs(x - c.x) + Math.abs(z - c.z) < 2)) return 'Too close to a lock'; if (crowd(m) + cap > set.enemies) return 'Not enough enemy credits left'; }
  if (ENEMIES[k]?.only && m.things.some((t) => ENEMIES[t.k]?.only && sectorOf(m.n, t.x, t.z) === sectorOf(m.n, x, z))) return 'Only one Turnkey or Veil in each quarter of the maze'; if (k === 'brute' && m.things.some((t) => t.k === 'vise' && t.x === x && t.z === z)) return 'The Brute does not fit there';
  return '';
}

// Points on the walls that the Anchor can pull the Runner to: at the end of straight passages, well apart from each other. The same maze always gets the same ones.
export function grapples(m) {
  const out = []; for (let i = 0; i < m.n * m.n; i++) for (let d = 0; d < 4; d++) {
    const x = i % m.n, z = i / m.n | 0; if (wallAt(m, x, z, d) !== 1 || (m.exit.x === x && m.exit.z === z && m.exit.d === d) || m.nodes.some((c) => c.x === x && c.z === z)) continue;
    let k = 0, ax = x, az = z; const b = d + 2 & 3; while (k < 5 && wallAt(m, ax, az, b) === 0 && inside(m, ax + DIRS[b][0], az + DIRS[b][1])) { ax += DIRS[b][0]; az += DIRS[b][1]; k++; }
    if (k >= 2 && !out.some((q) => Math.abs(q.cx - x) + Math.abs(q.cz - z) < 3)) out.push({ cx: x, cz: z, d, k, x: (x + 0.5 + DIRS[d][0] / 2) * CELL - DIRS[d][0] * WALL / 2, y: 2.35, z: (z + 0.5 + DIRS[d][1] / 2) * CELL - DIRS[d][1] * WALL / 2 });
  } return out;
}
// The posts of a Redline stand against walls: it needs a straight passage. d: the way the passage runs.
export const layOf = (m, k, x, z, d) => { const beside = () => wallAt(m, x, z, d + 1 & 3) === 1 || wallAt(m, x, z, d + 3 & 3) === 1, want = TRAPS[k]?.lay;
  if (GAPS[k]) { const mine = gapsOf(m, { k, x, z, d }); if (m.things.some((t) => GAPS[t.k] && !(t.x === x && t.z === z) && gapsOf(m, t).some((q) => mine.includes(q)))) return 'Another gate already stands in that gap'; }
  if (want === 'through' && (!beside() || wallAt(m, x, z, d) || wallAt(m, x, z, d + 2 & 3) || rim(m, x, z, d) || rim(m, x, z, d + 2 & 3))) return `The ${TRAPS[k].name} needs a wall beside it and an open way through`; if (want === 'across' && !(wallAt(m, x, z, d) === 1 && wallAt(m, x, z, d + 2 & 3) === 1)) return `A ${TRAPS[k].name} needs a wall behind it and one opposite`; if (want === 'back' && wallAt(m, x, z, d) !== 1) return `The ${TRAPS[k].name} needs a wall behind it`; if ((want === 'rail' || want === 'bank') && !beside()) return `A ${TRAPS[k].name} needs a wall beside it`; if (want === 'bank' && wallAt(m, x, z, d)) return `A ${TRAPS[k].name} needs an open way ahead`;
  const lay = k === 'redline' ? 'walls' : TRAPS[k]?.lay; return lay === 'walls' && !snug(m, x, z, d) ? `A ${TRAPS[k].name} needs a wall on both sides` : lay === 'way' && wallAt(m, x, z, d) ? `A ${TRAPS[k].name} needs an open way ahead` : ''; };
export const snug = (m, x, z, d) => wallAt(m, x, z, d + 1 & 3) === 1 && wallAt(m, x, z, d + 3 & 3) === 1;

// A maze made by the computer: used when nobody is the Architect, and as a starting point for one.
export function generate(n, seed, loops = 0.14) {
  const r = rng(seed), m = empty(n); m.h.fill(1); m.v.fill(1);
  const seen = new Set(), stack = [[r() * n | 0, r() * n | 0]]; seen.add(stack[0][1] * n + stack[0][0]);
  while (stack.length) {
    const [x, z] = stack.at(-1), ways = [0, 1, 2, 3].filter((d) => inside(m, x + DIRS[d][0], z + DIRS[d][1]) && !seen.has((z + DIRS[d][1]) * n + x + DIRS[d][0]));
    if (!ways.length) { stack.pop(); continue; }
    const d = ways[r() * ways.length | 0], [k, i] = edge(m, x, z, d); m[k][i] = 0; seen.add((z + DIRS[d][1]) * n + x + DIRS[d][0]); stack.push([x + DIRS[d][0], z + DIRS[d][1]]);
  }
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) for (const d of [1, 2]) if (!rim(m, x, z, d) && r() < loops) { const [k, i] = edge(m, x, z, d); m[k][i] = 0; }
  const d = distances(m, m.start.x, m.start.z), far = [...d.keys()].sort((a, b) => d[b] - d[a]), nodes = [];
  m.exit = { x: r() * n | 0, z: 0, d: 0 };
  for (const c of far) { const x = c % n, z = c / n | 0; if (nodes.length < 3 && !taken({ ...m, nodes }, x, z) && nodes.every((q) => Math.abs(q.x - x) + Math.abs(q.z - z) >= n * 0.5)) nodes.push({ x, z }); }
  for (const c of far) { const x = c % n, z = c / n | 0; if (nodes.length < 3 && !taken({ ...m, nodes }, x, z)) nodes.push({ x, z }); }
  m.nodes = nodes; return m;
}
const MIX = ['stalker', 'stalker', 'skitter', 'skitter', 'skitter', 'seeker', 'seeker', 'ticker', 'ticker', 'warden', 'effigy', 'suture', 'turnkey', 'veil', 'brute', 'rift'];
export function populate(m, set, seed, kinds = Object.keys(TRAPS)) { // spend whatever is left on traps and enemies, spread over the maze
  const r = rng(seed + 77), tk = kinds, open = (x, z, d) => !wallAt(m, x, z, d);
  const pair = () => kinds.includes('recall') && m.things.filter((t) => t.k === 'recall').length === 1; // one pad alone is no fun
  for (let tries = 0; tries < 900 && (spent(m) < set.traps || crowd(m) < set.enemies); tries++) {
    const x = r() * m.n | 0, z = r() * m.n | 0, foe = r() < 0.45, k = foe ? MIX[r() * MIX.length | 0] : pair() ? 'recall' : tk[r() * tk.length | 0];
    if (canPlace(m, set, k, x, z) || (foe && Math.abs(x - m.start.x) + Math.abs(z - m.start.z) < 5)) continue;
    const ns = open(x, z, 0) && open(x, z, 2), ew = open(x, z, 1) && open(x, z, 3); let d = r() * 4 | 0;
    if (k === 'laser' || k === 'blade' || k === 'saw' || k === 'redline') { if (ns === ew || (k === 'redline' && !snug(m, x, z, ns ? 0 : 1))) continue; d = ns ? 0 : 1; }
    if (k === 'gate') { if (rim(m, x, z, d) || !open(x, z, d)) continue; }
    if (k === 'vise' || k === 'drop' || k === 'ghostwalk') d = ns ? 0 : 1; if (k === 'kick') { const ways = [0, 1, 2, 3].filter((q) => open(x, z, q)); d = ways[r() * ways.length | 0] ?? 0; } if (HUNG.includes(k)) { const ways = [0, 1, 2, 3].filter((q) => !layOf(m, k, x, z, q)); if (!ways.length) continue; d = ways[r() * ways.length | 0]; if (k === 'crusher' || k === 'sweep') d %= 2; } if (layOf(m, k, x, z, d)) continue;
    if (ENEMIES[k]) { const ways = [0, 1, 2, 3].filter((q) => open(x, z, q)); d = ways[r() * ways.length | 0] ?? 0; }
    const t = { k, x, z, d }; if (ENEMIES[k]) { t.o = [0, 0, 1, 2, 2, 3, 4][r() * 7 | 0]; if (t.o === 4) { const to = pathTo(m, x, z, clamp(x + (r() * 9 | 0) - 4, 0, m.n - 1), clamp(z + (r() * 9 | 0) - 4, 0, m.n - 1)); if (to.length > 2) t.r = [x, z, ...to.slice(0, 24)]; else t.o = 0; } }
    m.things.push(t); if (k === 'reverse' && !solvable(m)) m.things.pop();
  }
  return m;
}
// Mazes arrive from another computer: rebuild them from checked numbers only.
export function cleanMaze(a, n, set) {
  const m = empty(n), int = (v, hi) => Number.isInteger(v) && v >= 0 && v < hi, cell = (c) => c && int(c.x, n) && int(c.z, n);
  for (const k of ['h', 'v']) if (Array.isArray(a?.[k]) && a[k].length === m[k].length) a[k].forEach((q, i) => { const edge = k === 'h' ? i < n || i >= n * n : i % (n + 1) === 0 || i % (n + 1) === n; m[k][i] = edge ? 1 : q === 1 || q === 2 ? q : 0; });
  if (cell(a?.start)) m.start = { x: a.start.x, z: a.start.z };
  if (cell(a?.exit) && int(a.exit.d, 4) && rim(m, a.exit.x, a.exit.z, a.exit.d)) m.exit = { x: a.exit.x, z: a.exit.z, d: a.exit.d };
  if (Array.isArray(a?.nodes) && a.nodes.length === 3 && a.nodes.every(cell)) m.nodes = a.nodes.map((c) => ({ x: c.x, z: c.z }));
  for (const t of Array.isArray(a?.things) ? a.things.slice(0, 300) : []) if (cell(t) && int(t.d, 4) && (Object.hasOwn(TRAPS, t.k) || Object.hasOwn(ENEMIES, t.k) || t.k === 'rift') && !canPlace(m, set, t.k, t.x, t.z) && !((t.k === 'reverse' || t.k === 'shift') && layOf(m, t.k, t.x, t.z, t.d))) { const q = { k: t.k, x: t.x, z: t.z, d: t.d }; if (Object.hasOwn(ENEMIES, t.k)) { const r = t.o === 4 ? trimRoute(m, t.r, t.x, t.z) : null; q.o = r ? 4 : int(t.o, 4) ? t.o : 0; if (r) q.r = r; } m.things.push(q); if (q.k === 'reverse' && !solvable(m)) m.things.pop(); }
  return m;
}

// ---------- the run ----------
const mid = (c) => (c + 0.5) * CELL, cellOf = (v) => Math.floor(v / CELL), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const own = (t, g) => t - (g.lag || 0); // a trap that stood in a Stasis Field has fallen behind the others
export const gateShut = (t, g) => (own(t, g) + g.x * 1.7 + g.z * 2.3) % 6 > 3.6;
export const flameOn = (t, g) => (own(t, g) + g.x * 1.3 + g.z * 0.7) % 4 < 1.4;
// The Heat Seam: [2 burns, 3 cools, 0 dark, 1 heats up; how far, 0 to 1]. It burns in the same moments as flameOn says.
export const heatAt = (t, g) => { const u = (own(t, g) + g.x * 1.3 + g.z * 0.7) % 4; return u < 1.4 ? [2, u / 1.4] : u < 2 ? [3, (u - 1.4) / 0.6] : u < 2.8 ? [0, 0] : [1, (u - 2.8) / 1.2]; };
export const bladeAt = (t, g) => Math.sin(own(t, g) * 2.1 + g.x + g.z) * 1.05; // angle
export const sweepAt = (t, g) => -0.42 + clamp(Math.sin(own(t, g) * 1.5 + g.x * 1.3 + g.z * 2.1) * 1.35, -1, 1) * 0.98; // where the bar is on its rail, with a stop at both ends
export const sawAt = (t, g) => Math.sin(own(t, g) * 1.9 + g.x * 2 + g.z) * 1.3; // metres from the middle
export const galeOn = (t, g) => (own(t, g) + g.x * 1.1 + g.z * 1.9) % 6 < 3.4;
// The Redline: [what it does (0 rests, 1 charges, 2 burns, 3 cools), which of the three beams are lit, seconds in that state]. Every one follows one of three patterns.
export const RED = [0.42, 1.02, 1.62], redAt = (t, g) => {
  const u = (own(t, g) + g.x * 1.1 + g.z * 0.7) % 7, kind = (g.x + g.z) % 3; if (u < 1) return [1, 0, u]; if (u >= 5.4) return [0, 0, u - 5.4]; if (u >= 5) return [3, 0, u - 5];
  return [2, kind === 0 ? 7 : kind === 1 ? [1, 2, 4, 3, 6, 7, 7][(u - 1) / 0.6 | 0] ?? 7 : (u - 1) % 1.1 < 0.68 ? 7 : 0, u - 1];
};
export const fuses = (t) => { const s = t.d % 2 ? [0.78, -1.66] : [1.66, 0.78]; return [1, -1].map((k) => [mid(t.x) + s[0] * k, 1.42, mid(t.z) + s[1] * k]); }; // one box on either side
export const FLOOR = Object.keys(TRAPS).filter((k) => TRAPS[k].cat === 'floor');
export const WALLED = Object.keys(TRAPS).filter((k) => TRAPS[k].cat === 'wall');
// A wall trap: [the wall that carries it, 1 when it is mirrored, whether that wall is there]. In its own space the wall is behind it (b = -1.75) and the passage runs along a.
export const TRICKS = Object.keys(TRAPS).filter((k) => TRAPS[k].cat === 'trick'), CONTROLS = Object.keys(TRAPS).filter((k) => TRAPS[k].cat === 'control'), EXTRAS = Object.keys(TRAPS).filter((k) => TRAPS[k].cat === 'extra'), HUNG = [...WALLED, ...TRICKS, ...CONTROLS, ...EXTRAS]; // everything that is fixed to a wall
export const GHOST = 0.28, ghostAt = (t, q) => [0, 1, 2, 3].map((i) => { const N = TRAPS.ghostwalk, all = N.warn + N.up + N.rest, s = (((own(t, q) + q.x * 1.7 + q.z * 2.9 - i * GHOST) % all) + all) % all - N.rest; return s < 0 ? 0 : s < N.warn ? 1 : 2; }); // the four panels of a Ghost Walk: 0 there, 1 flickering, 2 gone
export const ghostUnder = (t, l) => clamp(Math.floor((1.22 + (t.d % 2 ? l : -l)) / 0.61), 0, 3); // the panel under someone who is l from the middle
export const lies = (t, q) => (own(t, q) + q.x * 2.3 + q.z * 3.1) % 14 > TRAPS.turncoat.warn; // is this Turncoat lying right now?
export const mountOf = (m, t) => { const w = (q) => wallAt(m, t.x, t.z, q & 3) === 1, d = t.d; if (TRAPS[t.k].lay === 'back') { const q = [d, d + 1 & 3, d + 3 & 3, d + 2 & 3].find(w); return [q ?? d, 0, q !== undefined]; } if (TRAPS[t.k].lay === 'across') return [d + 2 & 3, 0, w(d + 2)]; if (t.k === 'crusher') return [d + 1 & 3, 0, w(d + 1)]; const l = w(d + 3), r = w(d + 1); return t.k === 'sweep' ? [r || !l ? d + 1 & 3 : d + 3 & 3, 0, l || r] : l || !r ? [d + 3 & 3, 0, l] : [d + 1 & 3, 1, r]; };
export const spin = (s, a, b) => [[a, b], [-b, a], [-a, -b], [b, -a]][s]; // from a wall trap's own space to the maze
const unspin = (s, x, z) => [[x, z], [z, -x], [-x, -z], [-z, x]][s];
export const sideOf = (m, t) => HUNG.includes(t.k) ? (([s, , ok]) => (ok ? s : -1))(mountOf(m, t)) : [t.d + 1 & 3, t.d + 3 & 3, t.d, t.d + 2 & 3].find((q) => wallAt(m, t.x, t.z, q) === 1) ?? -1; // the wall its control panel stands at
export const boxes = (t) => (t.k === 'redline' ? fuses(t) : TRAPS[t.k]?.cat && t.side >= 0 ? [[t.flip ? -1.12 : 1.12, -1.39, 0.98], ...(t.k === 'tether' ? [[MID, -1.22, 0.78], [MID, 1.22, 0.78]] : [])].map(([q, w, y]) => { const [a, b] = spin(t.side, q, w); return [mid(t.x) + a, y, mid(t.z) + b]; }) : []); // the white boxes that switch it off
export const MID = -0.35, JAM = 10; // where a control trap stands along its wall, and how far a Jammer reaches
export const jammed = (s) => !!s && !(s.p.link > 0) && s.traps.some((t) => t.k === 'jammer' && t.st === 2 && !(t.stun > 0) && t.hp > 0 && Math.hypot(mid(t.x) - s.p.x, mid(t.z) - s.p.z) < JAM); // is the line between the Oracle and the Runner cut? Both computers work it out from the same numbers
const working = (t) => t.st === 2 && !(t.stun > 0) && t.hp > 0, within = (s, k, r) => !!s && s.traps.some((t) => t.k === k && working(t) && Math.hypot(mid(t.x) - s.p.x, mid(t.z) - s.p.z) < r);
export const DARK = 14, HUSH = 8.5, PULL = 4.6, BLAST = 4.8; // how far a Blackout, a Silence, a Gravity Shift and a Countdown reach
export const blacked = (s) => within(s, 'blackout', DARK), hushed = (s) => within(s, 'silence', HUSH); // also the same on every computer
export const LOUD = ['beam', 'blink', 'sonar', 'emp', 'wave', 'chain', 'swarm', 'drone', 'hole']; // the abilities a Silence stops
// Gravity Shift: [1 light, -1 heavy, 0 calm; what comes next while it warns; how far into that part, 0 to 1]
export const gravityAt = (t, g) => { const u = (own(t, g) + g.x * 2.7 + g.z * 1.3) % 14; return u < 4.5 ? [1, 0, u / 4.5] : u < 7 ? [0, u > 6.1 ? -1 : 0, (u - 4.5) / 2.5] : u < 11.5 ? [-1, 0, (u - 7) / 4.5] : [0, u > 13.1 ? 1 : 0, (u - 11.5) / 2.5]; };
// Pulse Floor: [the plates that strike now, the ones that strike on the next beat, the number of the beat, how far into it]. Plate = 3 * (place along the passage) + (place across it), as bits. Three rhythms.
export const BEAT = 0.8, TUNES = [[0b000000111, 0b000111000, 0b111000000, 0], [0b101010101, 0, 0b010101010, 0], [0b001001001, 0b010010010, 0b100100100, 0]], rhythmAt = (t, g) => { const u = (own(t, g) + g.x * 0.8) / BEAT, n = Math.floor(u), f = u - n, q = TUNES[(g.x + g.z) % 3]; return [f < 0.45 ? q[n % 4] : 0, q[(n + 1) % 4], n, f]; };
export const cryoOn = (t, g) => (own(t, g) + g.x * 0.9 + g.z * 1.7) % 4.6 < 1.3;
export const droneAt = (p, t) => { const a = p.yaw, s = 0.72 + Math.sin(t * 1.1) * 0.06; return [p.x + Math.cos(a) * s - Math.sin(a) * 0.35, p.y + 1.95 + Math.sin(t * 2.3) * 0.07, p.z - Math.sin(a) * s - Math.cos(a) * 0.35]; };
export const SPELLS = ['hole', 'decoy', 'smite', 'mortar', 'echo', 'field']; // things that stand in the maze for a while
export const TOUGH = { turret: 60, tesla: 50, siren: 30, redline: 36, ...Object.fromEntries(Object.entries(TRAPS).filter(([, t]) => t.cat).map(([k, t]) => [k, t.hp])) }; // traps that can be shot to pieces
export const CHARGE = 0.7, BEAM = 2.6, STILL = 5, FIELD = 8, SHELL = 120, EMP = 9, SONAR = 4; // the Stasis Field: seconds and metres; what Hardlight can take; how far an EMP reaches in metres and a Pulse Scan in cells
export const ELECTRIC = ['laser', 'turret', 'mine', 'flame', 'tesla', 'redline', 'darts', 'gale', 'cryo', 'ghostwalk', 'siren', 'recall', 'jammer', 'tether', 'stasis', 'lockdown', 'turncoat', 'echo', 'blackout', 'gravity', 'leech', 'silence', 'rhythm', 'phantom', 'countdown'].filter((k) => TRAPS[k]); // what an EMP switches off. The rest works with weights, springs and gears
export const HOLD = 1.1, READ = 0.6; // seconds to hold a lock; seconds to send one sign from it to the Oracle
export const EXIT = { bars: 3, alone: 5, clear: 3.4, run: 5 }; // the final door: how many bars, seconds for each one without an Oracle, seconds until the way is clear, metres to the extraction

const SOLID = { falseexit: [-1.66, 0.76, -1.22], mimic: [-1.04, 0.34, -0.77], turncoat: [-0.79, 0.09, -0.82], echo: [-0.91, 0.21, -0.70] }; // where the deception traps stand, along the wall and away from it
const POSTS = { jammer: [[-1.1, -1.75, 0.4, -0.58]], tether: [[-0.74, -1.75, 0.04, -1.24], [-0.74, 1.24, 0.04, 1.75]], stasis: [[-1.73, -1.38, -1.33, -0.98], [-1.73, 0.98, -1.33, 1.38], [0.63, -1.38, 1.03, -0.98], [0.63, 0.98, 1.03, 1.38]], lockdown: [[1.69, -1.75, 2.31, -1.45], [1.69, 1.45, 2.31, 1.75]], siren: [[-0.85, -1.75, 0.15, -0.5]], recall: [],
  blackout: [[-0.78, -1.75, 0.08, -1.36]], gravity: [[-1.14, -1.75, 0.44, -0.16]], mirror: [[-1.75, -1.75, 1.05, -1.26]], leech: [[-0.87, -1.75, 0.17, -1.32], [-0.87, 1.32, 0.17, 1.75]], silence: [[-1.55, -1.75, 0.85, -1.12]], rhythm: [[-1.41, -1.75, -0.49, -1.4]], rust: [[-1.22, -1.75, 0.52, -0.86]], nest: [[-1.42, -1.75, 0.72, -0.78]], reverse: [[1.56, -1.75, 2.44, -1.44], [1.56, 1.44, 2.44, 1.75]], phantom: [[-0.97, -1.75, 0.27, -0.52]], shift: [[-0.9, -1.75, 0.2, -1.55]], countdown: [[-1.3, -1.75, 0.6, -0.3]] }; // the same for the control traps, as many blocks as they have
export const JAW = 1.04, GRASP = 0.64, DEEP = 3.1; // the jaws: how far from the middle they wait and how far they slide. The shaft: how deep the Runner falls

const sink = (e) => { if (!ENEMIES[e.k].fly) e.y = 0; }; // a flyer that is pushed stays in the air
export class Sim {
  constructor(maze, set, seed = 1, { oracle = true, training = false, kit = null, lesson = false } = {}) {
    Object.assign(this, { m: maze, set, oracle, training, lesson, told: 0, r: rng(seed), t: 0, left: set.run, state: 'run', events: [], bolts: [], nextId: 1, open: false, dark: 0, black: false, frenzy: 0, kills: 0, taken: 0, sealed: [false, false, false], lit: [false, false, false], litAt: [0, 0, 0], coded: [false, false, false], read: [0, 0, 0], auto: [0, 0, 0], tt: 0, over: 0, tick: 0, waves: [], spells: [], seals: [], casts: 0, doors: 0, foldsWere: 0, witness: null }); this.tight = new Set(maze.things.filter((t) => t.k === 'vise').map((t) => t.z * maze.n + t.x));
    this.traps = maze.things.filter((t) => TRAPS[t.k]).map((t, i) => ({ ...t, i, st: 0, at: 0, hp: TOUGH[t.k] || 1, seen: 0, stun: 0, slide: 0, side: TRAPS[t.k].cat ? sideOf(maze, t) : -1, ...(HUNG.includes(t.k) ? { on: mountOf(maze, t)[0], flip: mountOf(maze, t)[1] } : {}) })); this.blocks = this.traps.filter((t) => HUNG.includes(t.k) && t.k !== 'sweep' && t.k !== 'blind' && t.side >= 0); this.folds = new Map(this.traps.filter((t) => ['blind', 'lockdown', 'reverse'].includes(t.k) && t.side >= 0).map((t) => [edge(maze, t.x, t.z, t.d).join(), t])); this.pulls = this.traps.filter((t) => t.k === 'gravity' && t.side >= 0); for (const t of this.traps) if (t.k === 'shift' && t.side >= 0) { t.ends = [{ slide: 1 }, { slide: 0 }]; t.at = 3; t.ends.forEach((e, i) => this.folds.set(edge(maze, t.x, t.z, t.d + i * 2 & 3).join(), e)); } this.vises = this.traps.filter((t) => t.k === 'vise');
    this.rifts = maze.things.filter((t) => t.k === 'rift').map((t) => ({ ...t, left: RIFT.count, at: 0, on: false }));
    this.gates = new Map(); for (const g of this.traps) if (g.k === 'gate') this.gates.set(edge(maze, g.x, g.z, g.d).join(), g);
    const [k, i] = edge(maze, maze.exit.x, maze.exit.z, maze.exit.d); this.door = k + ',' + i; this.exit = { on: false, n: 0, wait: 0, way: 0, read: 0 };
    { const [dx, dz] = DIRS[maze.exit.d], x = mid(maze.exit.x) + dx * CELL / 2, z = mid(maze.exit.z) + dz * CELL / 2, put = (a0, b0, a1, b1) => { const X = [x - dz * a0 + dx * b0, x - dz * a1 + dx * b1], Z = [z + dx * a0 + dz * b0, z + dx * a1 + dz * b1]; return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; }; // a: to the right for someone who faces the door, b: outwards
      this.gap = { x, z, dx, dz, at: [x - dz * 1.1 - dx * 1.1, z + dx * 1.1 - dz * 1.1] }; this.jambs = [put(-3.4, -0.46, -1.5, 9), put(1.5, -0.46, 3.4, 9), put(1.3, -0.88, 1.75, -0.46), put(-1.6, 8.9, 1.6, 9.3)]; }
    this.enemies = maze.things.filter((t) => ENEMIES[t.k]).map((t) => this.make(t.k, mid(t.x), mid(t.z), t.d, t.o, t.r));
    this.born = new Map(this.enemies.map((e) => [e.id, { o: e.o, d: e.d, r: e.r, hx: e.hx, hz: e.hz }])); this.items = this.scatter(); this.drops = []; this.hooks = grapples(maze); this.flying = [];
    this.p = { hp: 100, lives: set.lives, stamina: 1, w: 0, ammo: WEAPONS.map((w) => [w.mag, w.spare]), cool: 0, reload: 0, hold: 0, slow: 0, blade: 0, bloom: 0, aim: 0, focus: 0, lb: 0, hot: 0, rest: 0, act: 0, at: 0, n: 0, draw: 0, alt: 0, away: 0, parry: 0, combo: 0, marks: [], sec: WEAPONS.map(() => 0), cools: WEAPONS.map(() => 0), pull: null, in: {}, step: 0, safe: 0, tar: 0, grip: 0, firm: 0, rust: 0, pit: 0, flung: 0, fuel: 0.5, charge: 0, beam: 0, blink: 0, guard: 0, ghost: 0, mend: 0, drone: 0, ward: 0, surge: 0, drive: 0, deflect: 0, link: 0, shell: 0, keys: {}, past: [], wait: Object.fromEntries(Object.keys(POWERS).map((k) => [k, k === 'still' ? 12 : 0])) }; this.equip(kit); this.p.w = this.p.guns[0]; this.prey = this.p;
    this.back = { ...maze.start }; this.toStart();
  }
  get still() { return this.spells.find((q) => q.k === 'field')?.life || 0; }
  slowed(x, z) { const q = this.spells.find((s) => s.k === 'field'); return !!q && Math.hypot(x - q.x, z - q.z) < FIELD; } // only what stands in the field is slow
  ready(k) { const p = this.p; return k === 'beam' ? (p.beam > 0 ? p.beam / BEAM : p.fuel) : 1 - p.wait[k] / (this.training ? Math.min(8, POWERS[k].wait) : POWERS[k].wait); }
  equip(kit) { const p = this.p, k = cleanKit(kit); p.powers = k.powers; p.guns = k.guns.map((id) => WEAPONS.findIndex((w) => w.id === id)); if (!p.guns.includes(p.w)) p.w = p.guns[0]; }
  make(k, x, z, d = 0, o = 0, r = null) { const e = ENEMIES[k]; return { r, leg: 1, way: 1, mood: 0, act: 0, ct: 0, at: 0, cast: 0, cool: 0, n: 0, link: 0, dir: 0, ax: x, az: z, lx: x, lz: z, hx: x, hz: z, known: 0, vx: 0, vz: 0, id: this.nextId++, k, x, y: e.fly || 0, z, hp: e.hp, sh: e.shield || 0, yaw: Math.atan2(DIRS[d][0], DIRS[d][1]), d, o, hunt: 0, wind: 0, go: 0, wait: 0.6, rest: 0.7, stun: 0, hurt: 0, walk: 0 }; }
  narrow(x, z) { return this.tight.has(z * this.m.n + x); }
  last(x, z) { return this.m.exit.x === x && this.m.exit.z === z; } // the final chamber
  scatter() { // first aid and ammunition in the corners the Architect left free
    const r = this.r, n = this.m.n, out = []; const want = this.training ? 2 : Math.round(n * 0.75);
    for (let i = 0; i < 400 && out.length < want; i++) { const x = r() * n | 0, z = r() * n | 0; if (taken(this.m, x, z) || out.some((q) => Math.abs(q.x - x) + Math.abs(q.z - z) < 3)) continue; out.push({ k: out.length % 5 < 2 ? 'health' : 'ammo', x, z, got: false }); }
    return out;
  }
  toStart() { // face down the longest way out of the cell
    const p = this.p, c = this.back, ways = [0, 1, 2, 3].map((d) => { let k = 0; while (k < this.m.n && !wallAt(this.m, c.x + DIRS[d][0] * k, c.z + DIRS[d][1] * k, d)) k++; return k; }), d = ways.indexOf(Math.max(...ways));
    Object.assign(p, { x: mid(c.x), z: mid(c.z), y: 0, vx: 0, vz: 0, vy: 0, tar: 0, grip: 0, pit: 0, flung: 0, slow: 0, past: [], yaw: Math.atan2(-DIRS[d][0], -DIRS[d][1]), pitch: 0, safe: 2.5 });
  }
  emit(k, x = 0, z = 0, v = 0) { this.events.push([k, Math.round(x * 100) / 100, Math.round(z * 100) / 100, typeof v === 'number' ? Math.round(v * 100) / 100 : v]); }
  shut(k, i, ghosts) { // is this edge closed right now? ghosts: phantom walls count too
    const w = this.m[k][i]; if (w === 1) return !(this.open && k + ',' + i === this.door); if (w === 2) return ghosts;
    const g = this.gates.get(k + ',' + i); if (g && !g.stun && gateShut(this.tt, g)) return true; const f = this.folds.get(k + ',' + i); return (!!f && f.slide > 0.6) || (this.seals.length > 0 && this.seals.some((q) => q.key === k + ',' + i));
  }

  // How far a straight line gets before a wall. dx, dz is a unit direction.
  ray(x, z, dx, dz, max, ghosts = true) {
    let cx = cellOf(x), cz = cellOf(z); const n = this.m.n, sx = Math.sign(dx), sz = Math.sign(dz);
    let tx = sx ? ((cx + (sx > 0 ? 1 : 0)) * CELL - x) / dx : Infinity, tz = sz ? ((cz + (sz > 0 ? 1 : 0)) * CELL - z) / dz : Infinity;
    for (let i = 0; i < n * 3; i++) {
      if (!inside(this.m, cx, cz)) return Math.min(max, tx, tz);
      if (Math.min(tx, tz) > max) return max;
      if (tx < tz) { if (this.shut('v', cz * (n + 1) + cx + (sx > 0 ? 1 : 0), ghosts)) return Math.max(0, tx - WALL / 2 / Math.abs(dx)); cx += sx; tx += CELL / Math.abs(dx); }
      else { if (this.shut('h', (cz + (sz > 0 ? 1 : 0)) * n + cx, ghosts)) return Math.max(0, tz - WALL / 2 / Math.abs(dz)); cz += sz; tz += CELL / Math.abs(dz); }
    }
    return max;
  }
  sees(ax, az, bx, bz, max = 24) { const d = Math.hypot(bx - ax, bz - az); return d < 0.01 || (d < max && this.ray(ax, az, (bx - ax) / d, (bz - az) / d, d) >= d - 0.05); }

  bump(o, r, ghosts) { // push a circle out of the walls around it
    const n = this.m.n, cx = cellOf(o.x), cz = cellOf(o.z), W = WALL / 2; let hit = false;
    const push = (x0, z0, x1, z1) => {
      const qx = clamp(o.x, x0, x1), qz = clamp(o.z, z0, z1), dx = o.x - qx, dz = o.z - qz, d = Math.hypot(dx, dz); if (d >= r) return; hit = true;
      if (d > 1e-6) { o.x = qx + dx / d * r; o.z = qz + dz / d * r; return; }
      const a = [o.x - x0 + r, x1 - o.x + r, o.z - z0 + r, z1 - o.z + r], i = a.indexOf(Math.min(...a)); if (i === 0) o.x = x0 - r; else if (i === 1) o.x = x1 + r; else if (i === 2) o.z = z0 - r; else o.z = z1 + r;
    };
    for (let z = Math.max(0, cz - 1); z <= Math.min(n - 1, cz + 1); z++) for (let x = Math.max(0, cx - 1); x <= Math.min(n - 1, cx + 1); x++) {
      if (this.shut('h', z * n + x, ghosts)) push(x * CELL - W, z * CELL - W, (x + 1) * CELL + W, z * CELL + W);
      if (z === n - 1 && this.shut('h', n * n + x, ghosts)) push(x * CELL - W, n * CELL - W, (x + 1) * CELL + W, n * CELL + W);
      if (this.shut('v', z * (n + 1) + x, ghosts)) push(x * CELL - W, z * CELL - W, x * CELL + W, (z + 1) * CELL + W);
      if (x === n - 1 && this.shut('v', z * (n + 1) + n, ghosts)) push(n * CELL - W, z * CELL - W, n * CELL + W, (z + 1) * CELL + W);
    }
    if (Math.abs(this.gap.x - o.x) < 11 && Math.abs(this.gap.z - o.z) < 11) for (const q of this.jambs) push(...q); // the frame of the final door, its terminal and the corridor behind it
    for (const t of this.blocks) if (Math.abs(mid(t.x) - o.x) < 2.8 && Math.abs(mid(t.z) - o.z) < 2.8) { // the solid parts of the wall traps
      const put = (a0, b0, a1, b1) => { const p = spin(t.side, t.flip ? -a0 : a0, b0), q = spin(t.side, t.flip ? -a1 : a1, b1), x = mid(t.x), z = mid(t.z); push(x + Math.min(p[0], q[0]), z + Math.min(p[1], q[1]), x + Math.max(p[0], q[0]), z + Math.max(p[1], q[1])); };
      if (t.k === 'press') put(-1.61, -1.75, 0.79, t.slide * 1.94 - 0.95); else if (t.k === 'crusher') { put(-0.33, -1.75, 0.33, -1.45); put(-0.33, 1.45, 0.33, 1.75); if (t.slide > 0.5) put(-0.2, -1.5, 0.2, 1.5); } else if (POSTS[t.k]) { for (const q of POSTS[t.k]) put(...q); if (t.k === 'stasis' && t.st === 2 && !t.grab && !(o.stun > 0)) put(-1.19, -0.84, 0.49, 0.84); } else if (SOLID[t.k]) { const [a0, a1, b1] = SOLID[t.k]; put(a0, -1.75, a1, b1); } else put(-1.74, -1.75, -1, -0.74);
    }
    for (const t of this.vises) if (Math.abs(mid(t.x) - o.x) < 2.4 && Math.abs(mid(t.z) - o.z) < 2.4 && !(o === this.p && o.grip > 0)) { const f = JAW - t.slide * GRASP, x = mid(t.x), z = mid(t.z); for (const s of [1, -1]) { const a = s > 0 ? f : -1.75, b = s > 0 ? 1.75 : -f; if (t.d % 2) push(x - 0.8, z + a, x + 0.8, z + b); else push(x + a, z - 0.8, x + b, z + 0.8); } }
    for (const c of this.m.nodes) if (!this.training) { const dx = o.x - mid(c.x), dz = o.z - mid(c.z), d = Math.hypot(dx, dz), R = r + 0.5; if (d < R && d > 1e-6) { o.x += dx / d * (R - d) - dz / d * 0.02; o.z += dz / d * (R - d) + dx / d * 0.02; } } // slides around it
    return hit;
  }

  hurt(v, x = this.p.x, z = this.p.z, why = '') {
    const p = this.p; if (p.safe > 0 || this.state !== 'run') return; if (p.ward > 0) { this.emit('ward', x, z); return; }
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), front = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / (d || 1), by = p.deflect > 0 ? 2 : p.parry > 0 ? 1 : 0;
    if (by && front > 0.2 && (ENEMIES[why] || why === 'bolt')) { // turned aside, by the ability or by the sword
      this.emit('parry', p.x - Math.sin(p.yaw) * 0.8, p.z - Math.cos(p.yaw) * 0.8, by); if (by === 1) p.sec[SPLITTER] = Math.max(0, p.sec[SPLITTER] - 2); else { p.turned = 1; p.wait.deflect = Math.min(p.wait.deflect, 2); } p.safe = Math.max(p.safe, 0.25);
      if (why === 'bolt') this.send('bolt', { dx: -Math.sin(p.yaw), dy: Math.sin(p.pitch), dz: -Math.cos(p.yaw), v: 30, s: 26, far: 30 }); else { const e = this.enemies.filter((q) => q.k === why).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (e) { e.stun = Math.max(e.stun, ENEMIES[e.k].parry || 1.8); e.wind = e.go = 0; sink(e); } } return;
    }
    if (p.guard > 0 && d > 0.2 && front > 0.15) { p.shell -= v; this.emit('ward', x, z); if (p.shell <= 0) { p.guard = p.shell = 0; this.emit('broke', p.x, p.z); } return; }
    if (p.rust > 0) v *= 1.5; p.hp -= v; this.taken += v; this.emit('hurt', x, z, v); if (p.hp > 0) return;
    if (this.training) { p.hp = 100; return; }
    p.lives--; this.emit('died', p.x, p.z, why);
    if (p.lives <= 0) { p.hp = 0; this.finish('lost', 'The Runner ran out of lives'); return; }
    this.unhand(); p.hp = 100; p.reload = p.charge = p.beam = p.blink = p.guard = p.ghost = p.mend = p.drone = p.rust = p.drive = p.deflect = p.link = p.shell = 0; p.ammo.forEach((a, i) => { a[0] = WEAPONS[i].mag; a[1] = Math.max(a[1], WEAPONS[i].spare >> 1); }); this.toStart(); for (const e of this.enemies) e.hunt = 0; p.clamp = 0;
  }
  finish(state, why) { if (this.state === 'run') { this.state = state; this.why = why; this.emit(state, this.p.x, this.p.z); } }
  hitEnemy(e, v, weak, heavy) { // weak: it was the weak part. heavy: an explosion or a blow that throws it over
    if (e.hp <= 0) return; e.hp -= v; e.hurt = 0.12; e.hunt = Math.max(e.hunt, 9); this.p.fuel = Math.min(1, this.p.fuel + (this.p.beam ? 0 : v * 0.0008)); this.emit('hit', e.x, e.z, weak ? 1 : 0);
    if (e.hp <= 0) {
      this.enemies = this.enemies.filter((q) => q !== e); this.kills++; if (!this.p.beam) this.p.fuel = Math.min(1, this.p.fuel + 0.09); this.emit('fell', e.x, e.z, [e.id, weak || heavy || v > ENEMIES[e.k].hp * 0.6 ? 1 : 0]); this.emit('kill', e.x, e.z, e.k); if (this.r() < 0.3) this.drops.push({ k: this.r() < 0.4 ? 'health' : 'ammo', x: e.x, z: e.z });
      for (const q of this.seals) if (q.owner === e.id) q.life = 0; if (this.training) this.enemies.push(this.make(e.k, mid(this.r() * this.m.n | 0), mid(this.r() * this.m.n | 0)));
    } else if (weak && e.act > 0 && e.act < 3 && ['seeker', 'veil', 'suture'].includes(e.k)) { stop(this, e); e.stun = Math.max(e.stun, 0.6); }
  }
  // A Warden's guard takes what comes from the front, unless it is aside, broken or stunned. Returns how much gets through.
  shield(e, v, pierce = 0) {
    if (e.k !== 'warden' || !guarded(e, this.p.x, this.p.z)) return v;
    e.sh -= v; e.hunt = Math.max(e.hunt, 9); this.emit('block', e.x, e.z); if (e.sh <= 0) { e.sh = 0; e.open = 4; e.stun = Math.max(e.stun, 0.9); this.emit('break', e.x, e.z); this.emit('cue', e.x, e.z, 'warden:open'); } return v * pierce;
  }
  hitSeal(q, v) { q.hp -= v; this.emit('hit', q.x, q.z, 0); } // the lock a Turnkey left on a passage
  hitTrap(t, v) { if (t.seal) { this.hitSeal(t.seal, v); return; } if (t.echo) { if (t.echo.life > 0) { t.echo.life = 0; this.emit('fade', t.echo.x, t.echo.z); } return; } if (!(t.hp > 0)) return; t.hp -= v; if (t.grab && t.k === 'tether') t.cut = 1; const spots = boxes(t); if (spots.length) { const [x, y, z] = spots.sort((a, b) => Math.hypot(a[0] - this.p.x, a[2] - this.p.z) - Math.hypot(b[0] - this.p.x, b[2] - this.p.z))[0]; this.emit(t.hp <= 0 ? 'fuse' : 'hit', x, z, t.hp <= 0 ? y : 0); return; } this.emit('hit', mid(t.x), mid(t.z), 0); if (t.hp <= 0) this.emit('boom', mid(t.x), mid(t.z)); }
  ignite(t) { if (t.st || t.stun > 0) return; t.st = 1; t.at = 9; this.explode(mid(t.x), mid(t.z), 3.1, 34); } // gas burns off, then leaks again
  explode(x, z, reach = 2.8, v = 42) {
    this.emit('boom', x, z); const d = Math.hypot(this.p.x - x, this.p.z - z); if (d < reach && this.sees(x, z, this.p.x, this.p.z)) this.hurt(v * (1 - d / reach * 0.6), x, z, 'mine'); if (this.prey !== this.p && Math.hypot(this.prey.x - x, this.prey.z - z) < reach) this.prey.hp = 0;
    for (const e of [...this.enemies]) { const q = Math.hypot(e.x - x, e.z - z); if (q < reach) this.hitEnemy(e, 90 * (1 - q / reach * 0.5), 0, 1); }
    for (const t of this.traps) if (t.k === 'mine' && t.st < 2 && Math.hypot(mid(t.x) - x, mid(t.z) - z) < reach && Math.hypot(mid(t.x) - x, mid(t.z) - z) > 0.1) { t.st = 1; t.at = Math.min(t.at || 0.15, 0.15); }
  }

  // Everything along a line from the eye, nearest first. A target counts when any part of the line inside it is at the right height.
  // Low enemies get a taller target the closer they are: at arm's length nobody should have to stare at the floor.
  cast(dx, dz, c, up, far, grow = 0) {
    const p = this.p, eye = p.y + 1.62, marks = [];
    const weak = (e) => { const w = weakOf(e); if (!w || !weakSeen(e, p.x, p.z)) return false; const ox = w[0] - p.x, oy = w[1] - eye, oz = w[2] - p.z, t = ox * dx * c + oy * up + oz * dz * c; return t > 0 && Math.hypot(ox - dx * c * t, oy - up * t, oz - dz * c * t) < w[3] + grow * 0.5; };
    const test = (o, x, z, r, low, high, more = 0) => {
      const ox = x - p.x, oz = z - p.z, t = ox * dx + oz * dz, off = Math.abs(ox * dz - oz * dx); r += grow; if (off > r) return;
      const half = Math.sqrt(r * r - off * off), side = Math.max(0, (t - half) / c), lo = low - grow, hi = high + more + grow; let a = side, b = (t + half) / c; if (b <= 0) return;
      if (Math.abs(up) > 1e-4) { const u = (lo - eye) / up, v = (hi - eye) / up; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } else if (eye < lo || eye > hi) return;
      const y = eye + up * side; if (a <= b && a < far) marks.push({ s: Math.max(0.05, a), o, head: !!o.k && !!ENEMIES[o.k] && weak(o) });
    };
    for (const e of this.enemies) { const k = ENEMIES[e.k], y = e.y || 0; test(e, e.x, e.z, k.hit || k.r * 1.1, y + (k.low || 0), y + k.h, k.h < 1.3 ? clamp(2.8 - Math.hypot(e.x - p.x, e.z - p.z), 0, 1.7) * 0.48 + (k.h < 0.6 && !k.fly ? clamp((6 - Math.hypot(e.x - p.x, e.z - p.z)) * 0.5, 0, 0.4) : 0) : 0); }
    for (const t of this.traps) { if (t.k === 'mine' && t.st < 2) test(t, mid(t.x), mid(t.z), 0.45, 0, 0.4); if (t.k === 'redline' || TRAPS[t.k].cat) { if (t.hp > 0) for (const [x, y, z] of boxes(t)) test(t, x, z, 0.24, y - 0.24, y + 0.24); } else if (TOUGH[t.k] && t.hp > 0) test(t, mid(t.x), mid(t.z), 0.5, 0, t.k === 'turret' ? 1.6 : 2.1); }
    for (const q of this.seals) test({ seal: q }, q.x, q.z, 0.34, 0.6, 1.5);
    for (const q of this.spells) if (q.k === 'echo') test({ echo: q }, q.x, q.z, 0.36, 0, 1.85);
    return marks.sort((a, b) => a.s - b.s);
  }
  burnGas(dx, dz, far) { for (const t of this.traps) if (t.k === 'gas' && !t.st) { const ox = mid(t.x) - this.p.x, oz = mid(t.z) - this.p.z, s = clamp(ox * dx + oz * dz, 0, far); if (Math.hypot(ox - dx * s, oz - dz * s) < 1.1) this.ignite(t); } }
  fire() {
    const p = this.p, w = WEAPONS[p.w]; if (p.cool > 0 || p.reload > 0 || p.blade > 0 || p.focus > 0 || p.lb > 0 || (p.hot > 0 && w.energy) || w.relic) return;
    if (!p.ammo[p.w][0]) { this.reload(); if (!p.reload) { this.emit('dry', p.x, p.z); p.cool = 0.35; } return; }
    p.ghost = 0; p.ammo[p.w][0]--; p.cool = w.rate; p.rest = 0.7; let back = false; const ends = [], spread = w.spread * (1 + p.bloom) * (1 - (p.aim || 0) * (1 - w.steady)) * (Math.hypot(p.vx, p.vz) > 6 ? 1.6 : 1);
    for (let i = 0; i < w.pellets; i++) {
      const yaw = p.yaw + (this.r() - 0.5) * 2 * spread, pitch = p.pitch + (this.r() - 0.5) * 2 * spread, dx = -Math.sin(yaw), dz = -Math.cos(yaw), c = Math.max(0.05, Math.cos(pitch)), up = Math.sin(pitch), eye = p.y + 1.62;
      let far = this.ray(p.x, p.z, dx, dz, w.reach) / c; if (up < 0) far = Math.min(far, -eye / up);
      for (const q of this.cast(dx, dz, c, up, far)) {
        let v = w.dmg * (w.id === 'maul' ? clamp(1.35 - q.s / 16, 0.35, 1) : 1) * (q.head ? WEAK : 1);
        if (q.o.id) { v = this.shield(q.o, v, w.through ? 0.5 : 0); if (v > 0) this.hitEnemy(q.o, v, q.head); } else if (q.o.k === 'mine') { q.o.st = 1; q.o.at = 0.02; } else this.hitTrap(q.o, v);
        if (!w.through) { far = q.s; break; }
      }
      if (!i && !back) back = this.reflect(p.x, p.z, dx, dz, far * c, eye + up * far); this.burnGas(dx, dz, far * c); if (w.blast) this.blast(p.x + dx * c * (far - 0.25), p.z + dz * c * (far - 0.25), w.blast, 85); ends.push([p.x + dx * c * far, eye + up * far, p.z + dz * c * far].map((q) => Math.round(q * 100) / 100));
    }
    p.bloom = Math.min(1.6, p.bloom + (w.auto ? 0.16 : 0)); this.emit('shot', p.x, p.z, [p.w, ends]);
    if (!hushed(this)) for (const e of this.enemies) if (Math.hypot(e.x - p.x, e.z - p.z) < 11 && this.near(e) < 5) e.hunt = Math.max(e.hunt, 5); // they hear it
  }
  blast(x, z, reach, v) { // an explosion that only the maze has to fear
    this.emit('burst', x, z, reach); for (const e of [...this.enemies]) { const q = Math.hypot(e.x - x, e.z - z); if (q < reach && this.sees(x, z, e.x, e.z)) { e.sh = Math.max(0, e.sh - v); this.hitEnemy(e, v * (1 - q / reach * 0.5)); } }
    for (const t of this.traps) { const q = Math.hypot(mid(t.x) - x, mid(t.z) - z); if (q > reach) continue; if (TOUGH[t.k]) this.hitTrap(t, v); if (t.k === 'mine' && t.st < 2) { t.st = 1; t.at = 0.1; } }
  }
  // ---------- the Runner's powers ----------
  beamEnd() { const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), eye = p.y + 1.62; let far = this.ray(p.x, p.z, dx, dz, 60) / c; if (up < 0) far = Math.min(far, -eye / up); return [p.x + dx * c * far, eye + up * far, p.z + dz * c * far, far]; }
  burn() { // the beam goes through everything until it meets a wall
    const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), far = this.beamEnd()[3];
    for (const q of this.cast(dx, dz, c, up, far, 0.3)) if (q.o.id) { q.o.sh = 0; q.o.wind = 0; this.hitEnemy(q.o, 17); if (!q.o.go) { q.o.x += dx * 0.06; q.o.z += dz * 0.06; } } else if (q.o.k === 'mine') { q.o.st = 1; q.o.at = 0.02; } else this.hitTrap(q.o, 17);
    this.burnGas(dx, dz, far * c);
  }
  // The Lance: its beam ends at the first enemy or wall. Letting go, or an empty cell, ends it.
  lanceEnd() { const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), eye = p.y + 1.62; let far = Math.min(50, this.ray(p.x, p.z, dx, dz, 50) / c); if (up < 0) far = Math.min(far, -eye / up); const hit = this.cast(dx, dz, c, up, far, 0.05)[0]; if (hit) far = hit.s; return [p.x + dx * c * far, eye + up * far, p.z + dz * c * far, far, hit, dx, dz, c]; }
  lance(want) {
    const p = this.p, a = p.ammo[LANCE], busy = p.charge > 0 || p.beam > 0 || p.blade > 0, on = p.w === LANCE && want && !busy && !p.hot; p.hot = Math.max(0, p.hot - DT); p.rest = Math.max(0, p.rest - DT);
    if (!p.rest && !p.focus && !p.lb && a[0] < WEAPONS[LANCE].mag) { a[2] = (a[2] || 0) + DT * (p.hot ? 7 : 11); while (a[2] >= 1) { a[2]--; a[0] = Math.min(WEAPONS[LANCE].mag, a[0] + 1); } }
    if (!on || (!a[0] && !p.lb)) { if (p.lb > 0) { this.emit('lanceoff', p.x, p.z); p.cool = 0.25; p.rest = 0.7; } p.lb = p.focus = 0; return; }
    if (!p.lb) { if (!p.focus) this.emit('focus', p.x, p.z); p.focus = Math.min(FOCUS, p.focus + DT); p.ghost = 0; if (p.focus >= FOCUS) { p.lb = DT; p.tick = 0; this.emit('lance', p.x, p.z); for (const e of this.enemies) if (this.near(e) < 5) e.hunt = Math.max(e.hunt, 5); } return; }
    p.lb += DT; a[2] = (a[2] || 0) - DT * 9; while (a[2] < 0) { a[2]++; a[0]--; }
    if ((p.tick -= DT) <= 0) { p.tick = 0.08; const [x, , z, far, hit, dx, dz, c] = this.lanceEnd(); if (hit) { if (hit.o.id) { const v = this.shield(hit.o, 10, 0.3); if (v > 0) this.hitEnemy(hit.o, hit.head ? v * WEAK : v, hit.head); } else if (hit.o.k === 'mine') { hit.o.st = 1; hit.o.at = 0.02; } else this.hitTrap(hit.o, 14); } this.burnGas(dx, dz, far * c); }
    if (a[0] <= 0) { a[0] = 0; p.lb = p.focus = 0; p.hot = 1.4; p.rest = 0.4; this.emit('overheat', p.x, p.z); }
  }
  guide() { // the lesson: what the Oracle says on the way, and where
    const p = this.p, x = cellOf(p.x), z = cellOf(p.z), [a, b] = this.traps.filter((t) => t.k === 'redline'), foe = this.enemies.length, say = (i) => { this.told++; this.saidAt = this.t; this.emit('call', p.x, p.z, i); }; if (this.t - (this.saidAt ?? -9) < 1.2) return;
    const steps = [[() => this.t > 1.2, 2], [() => z <= 7, 6], [() => a.hp <= 0 || z <= 5, 8], [() => z <= 5 && foe, 7], [() => !foe || z <= 3, 2], [() => z <= 3, 1], [() => x >= 4, 4], [() => b.hp <= 0 || x >= 6, 0]]; const s = steps[this.told]; if (s && s[0]()) say(s[1]);
    if (!this.exit.on && x >= 6) { this.exit.on = true; this.exit.n = EXIT.bars; this.emit('unbolt', this.gap.x, this.gap.z); } this.escape({});
  }
  powers(i, fx, fz) {
    const p = this.p, on = this.state === 'run', mute = hushed(this), use = (k) => { if (!i[k] || !on || !p.powers.includes(k)) return false; if (!mute || !LOUD.includes(k)) return true; if (!this.told2) { this.told2 = 40; this.emit('mute', p.x, p.z); } return false; }, did = new Set(), go = (k) => use(k) && !p.wait[k] && (p.wait[k] = Math.min(this.training ? 8 : 99, POWERS[k].wait), did.add(k), true), press = (k) => i[k] && !p.keys[k]; for (const k in p.wait) p.wait[k] = Math.max(0, p.wait[k] - DT * (p.surge > 0 ? 3 : 1)); for (const k of ['guard', 'ghost', 'mend', 'drone', 'ward', 'surge', 'drive', 'deflect', 'link']) if (p[k] > 0 && !(p[k] = Math.max(0, p[k] - DT))) { if (k === 'deflect') { if (!p.turned) this.emit('missed', p.x, p.z); } else if (POWERS[k] && k !== 'mend') this.emit('faded', p.x, p.z, k); } this.told2 = Math.max(0, (this.told2 || 0) - 1); if (!p.beam && !p.charge) p.fuel = Math.min(1, p.fuel + DT * (p.surge > 0 ? 3 : 1) / (this.training ? 8 : 55));
    if (use('beam') && p.fuel >= 1 && !p.beam && !p.charge) { p.charge = CHARGE; p.fuel = 0; p.reload = 0; did.add('beam'); this.emit('charge', p.x, p.z); }
    else if (p.charge > 0 && (p.charge -= DT) <= 0) { p.charge = 0; p.beam = BEAM; p.tick = 0; this.emit('beam', p.x, p.z); for (const e of this.enemies) if (this.near(e) < 5) e.hunt = Math.max(e.hunt, 6); }
    if (p.beam > 0) { p.beam = Math.max(0, p.beam - DT); if ((p.tick -= DT) <= 0) { p.tick = 0.08; this.burn(); } }
    if (this.tick % 6 === 0 && !p.pit && !p.grip) { p.past.push([p.x, p.z, this.t]); while (this.t - p.past[0][2] > 3.05) p.past.shift(); }
    if (go('blink')) { p.blink = 0.15; const l = Math.hypot(fx, fz), s = Math.sin(p.yaw), c = Math.cos(p.yaw), a = l > 0.2 ? fx / l : 0, b = l > 0.2 ? fz / l : -1; p.bx = a * c + b * s; p.bz = -a * s + b * c; p.safe = Math.max(p.safe, 0.32); this.emit('blink', p.x, p.z, Math.atan2(p.bx, p.bz)); }
    if (go('still')) { this.spells.push({ id: this.nextId++, k: 'field', x: p.x, z: p.z, life: STILL }); this.emit('still', p.x, p.z); }
    if (go('drive')) { p.drive = POWERS.drive.lasts; p.stamina = 1; p.tired = false; this.emit('drive', p.x, p.z); }
    if (p.y > 0.05 && !p.pit && !p.grip && p.powers.includes('hop') && !p.wait.hop && (i.hop || (i.jump && !p.held))) { i = { ...i, hop: true }; if (go('hop')) { const g = p.weight > 0 ? 6 : p.weight < 0 ? 24 : 15.5; p.vy = Math.min(p.weight < 0 ? 4 : 6, Math.sqrt(2 * g * Math.max(0.15, 1.55 - p.y))); p.held = true; this.emit('hop', p.x, p.z, p.y); } } // never so high that one could look over the walls
    if (press('rewind') && !p.wait.rewind) { const to = this.before(); if (to && go('rewind')) { const from = [p.x, p.z]; for (const t of this.traps) if (t.k === 'tether' && t.grab) t.cut = 1; if (p.grip > 0) p.grip = 1e-4; Object.assign(p, { x: to[0], z: to[1], y: 0, vx: 0, vz: 0, vy: 0, pit: 0, flung: 0, pull: null, past: [], safe: Math.max(p.safe, 0.4) }); this.emit('rewind', p.x, p.z, from.map((v) => Math.round(v * 100) / 100)); } }
    if (go('deflect')) { p.deflect = POWERS.deflect.lasts; p.turned = 0; this.emit('deflect', p.x, p.z); }
    if (go('sonar')) { const far = distances(this.m, clamp(cellOf(p.x), 0, this.m.n - 1), clamp(cellOf(p.z), 0, this.m.n - 1)), hit = this.traps.filter((t) => { const d = far[t.z * this.m.n + t.x]; return d >= 0 && d <= SONAR && t.hp > 0; }); for (const t of hit) t.seen = Math.max(t.seen, POWERS.sonar.lasts); this.emit('sonar', p.x, p.z, hit.length); }
    if (go('emp')) { const hit = this.traps.filter((t) => ELECTRIC.includes(t.k) && t.hp > 0 && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < EMP); for (const t of hit) t.stun = Math.max(t.stun, POWERS.emp.lasts); this.emit('emp', p.x, p.z, hit.map((t) => t.i)); }
    if (go('link')) { const far = distances(this.m, clamp(cellOf(p.x), 0, this.m.n - 1), clamp(cellOf(p.z), 0, this.m.n - 1)), at = (c) => far[c.z * this.m.n + c.x], to = this.m.nodes.filter((_, n) => !this.lit[n]).sort((a, b) => at(a) - at(b))[0] || this.m.exit; p.link = POWERS.link.lasts; this.emit('link', p.x, p.z, this.oracle || this.training ? 0 : [mid(to.x), mid(to.z)]); }
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), seen = (e, far) => Math.hypot(e.x - p.x, e.z - p.z) < far && this.sees(p.x, p.z, e.x, e.z);
    if (go('wave')) { this.emit('wave', p.x, p.z); for (const e of [...this.enemies]) if (seen(e, 7)) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, k = 15 * (1 - d / 12) * (e.k === 'brute' ? 0.6 : 1); e.kx = dx / d * k; e.kz = dz / d * k; e.go = e.wind = 0; sink(e); e.stun = Math.max(e.stun, 2.2); this.hitEnemy(e, 22); } this.bolts = this.bolts.filter((b) => b.mine || Math.hypot(b.x - p.x, b.z - p.z) > 7); this.waves = []; }
    if (use('chain') && !p.wait.chain) { // from the hand to the nearest enemy in view, and on from there
      const pick = (x, z, far, had, first) => this.enemies.filter((e) => !had.includes(e) && Math.hypot(e.x - x, e.z - z) < far && (!first || (-s * (e.x - x) - c * (e.z - z)) / (Math.hypot(e.x - x, e.z - z) || 1) > 0.45) && this.sees(x, z, e.x, e.z)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], hit = []; let at = pick(p.x, p.z, 15, hit, true);
      if (!at) { if (!this.idle) { this.idle = 30; this.emit('dry', p.x, p.z); } } else { go('chain'); while (at && hit.length < 5) { hit.push(at); at = pick(at.x, at.z, 7.5, hit); } this.emit('chain', p.x, p.z, hit.flatMap((e) => [e.x, (e.y || 0) + (ENEMIES[e.k].h + (ENEMIES[e.k].low || 0)) / 2, e.z]).map((v) => Math.round(v * 100) / 100)); hit.forEach((e, n) => { e.stun = Math.max(e.stun, 1.6); e.wind = e.go = 0; this.hitEnemy(e, 62 - n * 6); }); }
    } this.idle = Math.max(0, (this.idle || 0) - 1);
    if (go('guard')) { p.guard = POWERS.guard.lasts; p.shell = SHELL; this.emit('guard', p.x, p.z); } if (p.hp < 100 && go('mend')) { p.mend = POWERS.mend.lasts; this.emit('mend', p.x, p.z); } if (p.mend > 0) { p.hp = Math.min(100, p.hp + 10 * DT); p.slow = p.tar = p.rust = 0; }
    if (go('ghost')) { p.ghost = 6; this.emit('ghost', p.x, p.z); for (const e of this.enemies) { e.hunt = 0; e.wind = 0; } }
    if (go('drone')) { p.drone = 12; p.aimed = 0.5; this.emit('drone', p.x, p.z); }
    if (p.drone > 0 && (p.aimed = (p.aimed || 0) - DT) <= 0) { const [x, y, z] = droneAt(p, this.t), e = this.enemies.filter((q) => seen(q, 15)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; p.aimed = 0.2; if (e) { this.emit('dshot', x, z, [y, e.x, (e.y || 0) + (ENEMIES[e.k].h + (ENEMIES[e.k].low || 0)) / 2, e.z].map((v) => Math.round(v * 100) / 100)); const v = this.shield(e, 10); if (v > 0) this.hitEnemy(e, v); } }
    if (go('swarm')) { const list = this.enemies.filter((e) => seen(e, 24)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); this.emit('swarm', p.x, p.z); for (let n = 0; n < 6; n++) { const o = (n % 2 ? 1 : -1) * (0.3 + (n >> 1) * 0.12), a = p.yaw + (n - 2.5) * 0.16; this.bolts.push({ id: this.nextId++, mine: 1, goal: list.length ? list[n % list.length].id : 0, x: p.x + c * o, y: p.y + 1.7, z: p.z - s * o, vx: -Math.sin(a) * 9, vy: 2.6 + (n >> 1), vz: -Math.cos(a) * 9, s: 12, v: 38, life: 3.2 }); } }
    if (go('hole')) { const far = Math.min(this.ray(p.x, p.z, -s, -c, 9) - 0.9, p.pitch < -0.05 ? 1.62 / Math.tan(-p.pitch) : 9), d = Math.max(0.5, far); this.spells.push({ id: this.nextId++, k: 'hole', x: p.x - s * d, z: p.z - c * d, life: 3.4 }); this.emit('hole', p.x - s * d, p.z - c * d); }
    if (go('decoy')) { this.spells.push({ id: this.nextId++, k: 'decoy', x: p.x - s * 0.8, y: 0, z: p.z - c * 0.8, vx: -s * 4.6, vz: -c * 4.6, hp: 90, safe: 0, life: 7 }); this.emit('decoy', p.x, p.z); for (const e of this.enemies) if (e.hunt > 0) e.wind = 0; }
    for (const k of p.powers) { if (on && press(k) && !did.has(k) && !(mute && LOUD.includes(k)) && !(k === 'chain' && !p.wait.chain)) this.emit('fail', p.x, p.z, k); p.keys[k] = !!i[k]; } // too early, or there is nothing it could do
  }
  before() { // the oldest place of the last three seconds where one can still stand
    const p = this.p; for (const [x, z] of p.past) { if (Math.hypot(x - p.x, z - p.z) < 0.8 && !p.pit && !p.grip) continue; const o = { x, z }; this.bump(o, 0.36, false); if (Math.hypot(o.x - x, o.z - z) > 0.05 || !inside(this.m, cellOf(x), cellOf(z))) continue; if (this.traps.some((t) => t.hp > 0 && Math.abs(mid(t.x) - x) < 1.4 && Math.abs(mid(t.z) - z) < 1.4 && (t.k === 'drop' && t.st || t.k === 'ghostwalk' && !t.stun && ghostAt(this.tt, t).some((v) => v === 2)))) continue; return [x, z]; } return null;
  }
  reload() { const p = this.p, w = WEAPONS[p.w], a = p.ammo[p.w]; if (p.reload > 0 || a[0] === w.mag || !a[1] || w.energy) return; p.reload = w.reload; this.emit('reload', p.x, p.z, p.w); }
  slash() { // the blade needs no ammunition
    const p = this.p; if (p.w === SPLITTER) { if (!p.act && !p.parry && !p.cool) { p.parry = 0.42; p.cool = 0.75; this.emit('guardup', p.x, p.z); } return; } if (p.blade > 0 || p.act || p.draw) return; p.blade = 0.55; p.focus = p.lb = 0; p.reload = 0; this.emit('slash', p.x, p.z);
    for (const e of [...this.enemies]) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d < 2.5 && (d < 0.8 || (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.55) && this.sees(p.x, p.z, e.x, e.z)) { if (e.sh > 0) { e.stun = Math.max(e.stun, 0.8); this.emit('block', e.x, e.z); } this.hitEnemy(e, 45); e.x += dx / (d || 1) * 0.5; e.z += dz / (d || 1) * 0.5; e.wind = e.go = 0; } }
    for (const t of this.traps) if (TOUGH[t.k] && t.hp > 0 && this.reached(t, 2.3, -Math.sin(p.yaw), -Math.cos(p.yaw))) this.hitTrap(t, 45);
  }

  // ---------- the relics ----------
  strikeFoe(e, v, { push = 0, stun = 0, pierce = 0, dx = 0, dz = 0, weak = 0, guard = 1 } = {}) { let w = this.shield(e, v * guard, pierce); if (guard > 1 && w > 0) w /= guard; if (weak) w *= WEAK; if (push) { const k = e.k === 'brute' ? 0.45 : 1; e.kx = dx * push * k; e.kz = dz * push * k; e.go = 0; sink(e); } if (stun) { e.stun = Math.max(e.stun, stun); e.wind = 0; } if (w > 0) this.hitEnemy(e, w, weak, push > 8); else e.hunt = Math.max(e.hunt, 9); }
  smash(t, v) { if (t.k === 'mine') { if (t.st < 2) { t.st = 1; t.at = 0.02; } } else if (TOUGH[t.k]) this.hitTrap(t, v); }
  unhand() { const p = this.p; this.flying = this.flying.filter((b) => b.k === 'bolt' || b.k === 'divide'); p.act = p.at = p.draw = p.away = p.parry = p.combo = p.n = 0; p.pull = null; p.marks = []; } // everything back in the hand
  // Where the Runner is looking, seen from the hand. Close to an enemy the throw goes for its middle.
  sighted(reach) { const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), c = Math.max(0.05, Math.cos(p.pitch)), up = Math.sin(p.pitch), eye = p.y + 1.62; let far = Math.min(reach, this.ray(p.x, p.z, dx, dz, reach) / c); if (up < 0) far = Math.min(far, -eye / up); const q = this.cast(dx, dz, c, up, far, 0.12)[0], e = q?.o.id && q.o, K = e && ENEMIES[e.k], to = e ? q.head ? weakOf(e).slice(0, 3) : [e.x, (e.y || 0) + (K.low || 0) + (K.h - (K.low || 0)) * 0.55, e.z] : [p.x + dx * c * far, eye + up * far, p.z + dz * c * far], d = [to[0] - p.x, to[1] - p.y - 1.4, to[2] - p.z], l = Math.hypot(...d) || 1; return l < 0.6 ? [dx * c, up, dz * c] : d.map((v) => v / l); }
  send(k, q = {}) { const p = this.p, b = { id: this.nextId++, k, x: p.x, y: p.y + 1.4, z: p.z, back: 0, gone: 0, age: 0, had: [], ...q }; this.flying.push(b); return b; }
  relic(i) {
    const p = this.p, W = WEAPONS[p.w]; for (let n = 0; n < p.sec.length; n++) { p.sec[n] = Math.max(0, p.sec[n] - DT * (p.surge > 0 ? 3 : 1)); p.cools[n] = Math.max(0, p.cools[n] - DT); } p.parry = Math.max(0, p.parry - DT); if (!p.act) p.combo = Math.max(0, p.combo - DT); this.fly();
    const press = i.fire && !p.trig, second = i.aim && !p.trig2, still = p.charge > 0 || p.beam > 0 || p.blade > 0 || p.pull; p.trig2 = !!i.aim; if (!W.relic || still) { if (!p.act) p.draw = 0; p.marks = []; if (!W.relic) return; }
    if (p.act) { const m = moveOf(p.w, p.act, p.n), was = p.at; p.at += DT; if (was < (m.to || m.at) && p.at >= m.at) this.moment(m); if (p.at >= m.len) { p.act = p.at = 0; if (p.w === SPLITTER) { p.combo = 0.45; p.cool = 0; } } return; }
    if (still || p.cool > 0 || p.parry > 0) return; const go = (act) => { p.act = act; p.at = 0; p.ghost = 0; p.hits = []; if (act === 2) p.sec[p.w] = W.wait; this.emit('move', p.x, p.z, [p.w, act, p.n]); const m = moveOf(p.w, act, p.n); if (!m.at) this.moment(m); }, tired = () => { if (second) this.emit('dry', p.x, p.z); };
    if (p.w === SWITCHBACK) { if (p.away) { p.marks = []; return; } if (i.aim) { if (p.sec[p.w]) { tired(); return; } p.marks = p.marks.filter((id) => this.enemies.some((e) => e.id === id)); if (p.marks.length < 3) for (const e of this.enemies) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (!p.marks.includes(e.id) && p.marks.length < 3 && d < 20 && (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / (d || 1) > Math.cos(Math.max(0.1, Math.atan2(0.7, d))) && this.sees(p.x, p.z, e.x, e.z)) { p.marks.push(e.id); this.emit('mark', e.x, e.z, p.marks.length); } } } else if (p.marks.length) go(2); else if (press) go(1); }
    if (p.w === BREACH || p.w === ANCHOR) { if (second) { if (p.sec[p.w]) tired(); else if (!this.flying.some((b) => b.k === 'hook')) go(2); } else if (i.fire && !this.flying.some((b) => b.k === 'hook')) go(1); }
    if (p.w === SPLITTER) { if (second) { if (p.sec[p.w]) tired(); else { p.n = 0; go(2); } } else if (i.fire) { p.n = p.combo > 0 ? (p.n + 1) % 3 : 0; go(1); } }
    if (p.w === THREAD) { // hold to draw, let go to shoot
      const want = p.draw > 0 ? (p.alt ? i.aim : i.fire) : (i.aim && !p.sec[p.w]) || i.fire; if (second && p.sec[p.w] && !i.fire) tired();
      if (want) { if (!p.draw) { p.alt = i.aim && !p.sec[p.w] ? 1 : 0; this.emit('draw', p.x, p.z, p.alt); } p.draw = Math.min(1, p.draw + DT / DRAW[p.alt]); p.ghost = 0; } else if (p.draw > 0) { if (p.draw < (p.alt ? 0.45 : 0.12)) { p.draw = 0; return; } p.pow = p.draw; p.draw = 0; go(p.alt ? 2 : 1); }
    }
  }
  moment(m) { // the instant an attack lands or leaves the hand
    const p = this.p, W = WEAPONS[p.w], second = p.act === 2, first = p.at - DT < m.at, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); if (first) for (const e of this.enemies) if (this.near(e) < 4) e.hunt = Math.max(e.hunt, 5); // they hear it
    const front = (e) => { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 0.01; return [d - ENEMIES[e.k].r, (fx * dx + fz * dz) / d, dx / d, dz / d, -turn(Math.atan2(fx, fz), Math.atan2(dx, dz))]; };
    if (p.w === SWITCHBACK) { const [dx, dy, dz] = this.sighted(W.reach); p.away = 1; this.send('switchback', { dx, dy, dz, v: W.dmg, s: 19, far: W.reach, goals: second ? p.marks.slice() : null }); p.marks = []; this.emit('throw', p.x, p.z, second ? 1 : 0); }
    if (p.w === THREAD) { const [dx, dy, dz] = this.sighted(W.reach), k = p.pow || 1; this.send('bolt', { dx, dy, dz, v: second ? 60 : Math.round(12 + 63 * k * k), s: 30 + 26 * k, far: W.reach, through: second ? 1 : 0 }); this.emit('loose', p.x, p.z, second ? 2 : k); p.cool = 0.12; }
    if (p.w === ANCHOR) { let [dx, dy, dz] = this.sighted(W.reach), at = null; if (second) { at = this.grapple(); if (at) { const l = Math.hypot(at.x - p.x, at.y - p.y - 1.4, at.z - p.z); [dx, dy, dz] = [(at.x - p.x) / l, (at.y - p.y - 1.4) / l, (at.z - p.z) / l]; } } this.send('hook', { dx, dy, dz, v: W.dmg, s: 30, far: at ? 40 : W.reach, second: second ? 1 : 0, to: at }); this.emit('hook', p.x, p.z, second ? 1 : 0); }
    if (p.w === SPLITTER && second) { const [dx, dy, dz] = this.sighted(14), l = Math.hypot(dx, dz) || 1; this.send('divide', { x: p.x + fx * 0.6, z: p.z + fz * 0.6, y: p.y + 1.1, dx: dx / l, dy: 0, dz: dz / l, v: 55, s: 16, far: 14, through: 1 }); this.emit('divide', p.x, p.z); }
    if (p.w === SPLITTER && !second) { // the blade moves through the enemies one after the other
      const k = clamp((p.at - m.at) / (m.to - m.at), 0, 1), n = p.n, a = -1.25 + 2.5 * k; if (first) this.emit('swing', p.x, p.z, n);
      for (const e of [...this.enemies]) { if (p.hits.includes(e)) continue; const [d, , dx, dz, side] = front(e), met = n === 0 ? -side <= a && Math.abs(side) < 1.25 : n === 1 ? side <= a && Math.abs(side) < 1.1 : k > 0.55 && Math.abs(side) < 0.55; if ((met || d < 0.25) && d < W.reach + (n === 2 ? 0.3 : 0) && this.sees(p.x, p.z, e.x, e.z)) { p.hits.push(e); this.emit('cut', e.x, e.z, n); this.strikeFoe(e, n === 2 ? 70 : W.dmg, { weak: this.near1(e), pierce: n === 2 ? 0.5 : 0, stun: n === 2 ? 0.9 : 0.25, push: n === 2 ? 6 : 2.5, dx, dz }); } }
      if (k > 0.5) for (const t of this.traps) if (!p.hits.includes(t) && (TOUGH[t.k] || t.k === 'mine') && this.reached(t, W.reach + 0.3, fx, fz)) { p.hits.push(t); this.smash(t, W.dmg); }
    }
    if (p.w === BREACH && !second) { let any = false; for (const e of [...this.enemies]) { const [d, f, dx, dz] = front(e); if (d < W.reach - 0.4 && (f > 0.62 || d < 0.3) && this.sees(p.x, p.z, e.x, e.z)) { any = true; this.strikeFoe(e, W.dmg, { guard: 2, weak: this.near1(e), pierce: 0.4, stun: 1.1, push: 13, dx, dz }); } } for (const t of this.traps) if ((TOUGH[t.k] || t.k === 'mine') && this.reached(t, W.reach + 0.2, fx, fz)) { any = true; this.smash(t, W.dmg); } const wall = this.ray(p.x, p.z, fx, fz, 1.7); this.emit('punch', p.x + fx * Math.min(1.5, wall), p.z + fz * Math.min(1.5, wall), any ? 1 : wall < 1.6 ? 2 : 0); }
    if (p.w === BREACH && second) { const x = p.x + fx * 0.9, z = p.z + fz * 0.9; this.emit('seismic', p.x, p.z); for (const e of [...this.enemies]) { const [d, , dx, dz] = front(e); if (d < 6 && !e.y && this.sees(p.x, p.z, e.x, e.z)) { this.strikeFoe(e, 60 * (1 - d / 14), { guard: 2, pierce: 1, stun: 1.7, push: 14 * (1 - d / 11), dx, dz }); } } for (const t of this.traps) if (Math.hypot(mid(t.x) - x, mid(t.z) - z) < 6.2 && this.sees(p.x, p.z, mid(t.x), mid(t.z))) { this.smash(t, 60); if (t.k !== 'mine' && t.k !== 'gas' && t.k !== 'tar') { t.stun = Math.max(t.stun, 4); t.seen = Math.max(t.seen, 4); } } this.waves = []; }
  }
  near1(e) { const p = this.p, w = weakOf(e); if (!w || !weakSeen(e, p.x, p.z)) return 0; const dx = w[0] - p.x, dy = w[1] - p.y - 1.62, dz = w[2] - p.z, d = Math.hypot(dx, dy, dz) || 1, c = Math.cos(p.pitch); return (-Math.sin(p.yaw) * c * dx + Math.sin(p.pitch) * dy - Math.cos(p.yaw) * c * dz) / d > Math.cos(Math.atan2(w[3] + 0.14, d)) ? 1 : 0; } // is a close blow aimed at the weak part?
  reached(t, reach, fx, fz) { const p = this.p; for (const [x, z] of boxes(t).length ? boxes(t).map((f) => [f[0], f[2]]) : [[mid(t.x), mid(t.z)]]) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (t.hp > 0 && d < reach && (fx * dx + fz * dz) / (d || 1) > 0.5) return true; } return false; }
  grapple() { // the marked point the Runner is looking at, if the way there is free
    const p = this.p, c = Math.cos(p.pitch), fx = -Math.sin(p.yaw) * c, fy = Math.sin(p.pitch), fz = -Math.cos(p.yaw) * c; let best = null, most = 0.965; for (const q of this.hooks) { const dx = q.x - p.x, dy = q.y - p.y - 1.62, dz = q.z - p.z, d = Math.hypot(dx, dy, dz); if (d < 3 || d > 26) continue; const k = (dx * fx + dy * fy + dz * fz) / d; if (k > most && this.sees(p.x, p.z, mid(q.cx), mid(q.cz), 30) && this.sees(p.x, p.z, q.x - DIRS[q.d][0] * 0.2, q.z - DIRS[q.d][1] * 0.2, 30)) { most = k; best = q; } } return best;
  }
  fly() { // everything a relic has sent off
    const p = this.p; for (const b of this.flying) {
      b.age += DT; let step = b.s * DT; const home = () => { b.back = 1; b.had = []; b.goals = null; };
      if (b.k === 'hook' && b.held) { b.x = b.to.x; b.y = b.to.y; b.z = b.to.z; if (!p.pull) { b.held = 0; b.back = 1; } continue; }
      if (b.back) { // on the way back: straight when it can see the hand, otherwise along the passages
        const tx = p.x, ty = p.y + 1.25, tz = p.z, d = Math.hypot(tx - b.x, tz - b.z); step = (b.k === 'hook' ? 36 : 21 + b.age * 2) * DT; if (d < Math.max(0.7, step) || b.age > 6 || (b.k === 'hook' && b.age > 3)) { b.done = 1; if (b.k === 'switchback') { p.away = 0; if (p.w === SWITCHBACK) p.cool = Math.max(p.cool, 0.12); this.emit('catch', p.x, p.z); } continue; }
        let to = [tx, tz]; if (b.k === 'switchback' && !this.sees(b.x, b.z, p.x, p.z, 60)) { const cx = cellOf(p.x), cz = cellOf(p.z), key = cz * this.m.n + cx; if (b.key !== key) { b.key = key; b.flow = distances(this.m, clamp(cx, 0, this.m.n - 1), clamp(cz, 0, this.m.n - 1)); } to = this.next(b, b.flow) || to; } const l = Math.hypot(to[0] - b.x, to[1] - b.z) || 1; b.dx = (to[0] - b.x) / l; b.dz = (to[1] - b.z) / l; b.x += b.dx * step; b.z += b.dz * step; b.y += (ty - b.y) * Math.min(1, DT * 6);
        if (b.got) { const e = this.enemies.find((q) => q.id === b.got); if (e) { const dx = p.x - e.x, dz = p.z - e.z, l2 = Math.hypot(dx, dz) || 1; if (l2 > 1.7) { const m = Math.min(l2 - 1.6, 17 * DT); e.x += dx / l2 * m; e.z += dz / l2 * m; e.go = e.wind = 0; sink(e); this.bump(e, Math.min(0.6, ENEMIES[e.k].r), true); e.stun = Math.max(e.stun, 1.3); b.x = e.x; b.z = e.z; b.y = (e.y || 0) + (ENEMIES[e.k].low || 0) + ENEMIES[e.k].h / 2; } else { b.got = 0; this.emit('pulled', e.x, e.z); } } else b.got = 0; }
      } else {
        if (b.goals) { let e = null; while (b.goals.length && !(e = this.enemies.find((q) => q.id === b.goals[0] && this.sees(b.x, b.z, q.x, q.z, 30)))) b.goals.shift(); if (!e) { home(); continue; } const K = ENEMIES[e.k], w = weakSeen(e, b.x, b.z) && weakOf(e), d = w ? [w[0] - b.x, w[1] - b.y, w[2] - b.z] : [e.x - b.x, (e.y || 0) + (K.low || 0) + (K.h - (K.low || 0)) * 0.55 - b.y, e.z - b.z], l = Math.hypot(...d) || 1; [b.dx, b.dy, b.dz] = d.map((v) => v / l); }
        const flat = Math.hypot(b.dx, b.dz), wall = flat > 0.01 ? this.ray(b.x, b.z, b.dx / flat, b.dz / flat, step * flat + 0.3) : 9; let stop = wall < step * flat + 0.25 && !(b.to && Math.hypot(b.to.x - b.x, b.to.z - b.z) < step + 0.6); if (!stop) { b.x += b.dx * step; b.y += b.dy * step; b.z += b.dz * step; b.gone += step; } if (b.y < 0.3 || b.y > HIGH - 0.1) { if (b.k === 'bolt') stop = stop || b.y < 0.05; else b.y = clamp(b.y, 0.3, HIGH - 0.1); }
        if (b.to && Math.hypot(b.to.x - b.x, b.to.y - b.y, b.to.z - b.z) < step + 0.3) { b.held = 1; p.pull = { x: mid(b.to.cx), z: mid(b.to.cz), t: 0 }; p.vy = Math.max(p.vy, 3.4); this.emit('latch', b.to.x, b.to.z, b.to.y); continue; }
        if (stop || b.gone > b.far) { if (stop) this.emit('clang', b.x, b.z, b.y); if (b.k === 'bolt' || b.k === 'divide') { b.done = 1; continue; } home(); continue; }
      }
      const wide = b.k === 'divide' ? 1.0 : b.k === 'switchback' ? 0.5 : 0.22, prev = step; if (b.k === 'hook' && b.back) continue;
      for (const e of [...this.enemies]) { if (b.had.includes(e.id)) continue; const K = ENEMIES[e.k], ox = e.x - b.x, oz = e.z - b.z, t = clamp(-(ox * b.dx + oz * b.dz), 0, prev), d = Math.hypot(ox + b.dx * t, oz + b.dz * t), y = (e.y || 0) + (K.low || 0); if (d > (K.hit || K.r) + wide || (b.k !== 'divide' && (b.y < y - 0.3 || b.y > y + K.h + 0.3))) continue;
        b.had.push(e.id); const w = weakSeen(e, b.x - b.dx * prev, b.z - b.dz * prev) && weakOf(e), wt = w && (w[0] - b.x) * b.dx + (w[1] - b.y) * b.dy + (w[2] - b.z) * b.dz, wl = b.dx * b.dx + b.dy * b.dy + b.dz * b.dz || 1, head = w && Math.hypot(w[0] - b.x - b.dx * wt / wl, w[1] - b.y - b.dy * wt / wl, w[2] - b.z - b.dz * wt / wl) < w[3] + 0.16 ? 1 : 0; this.emit('cut', b.x, b.z, 3); const l = Math.hypot(b.dx, b.dz) || 1; this.strikeFoe(e, b.v, { weak: head, pierce: b.through ? 0.6 : 0, stun: b.k === 'divide' ? 0.6 : 0, push: b.k === 'divide' ? 4 : 0, dx: b.dx / l, dz: b.dz / l }); if (b.goals) b.goals.shift();
        if (b.k === 'hook') { if (b.second && e.hp > 0 && K.hp <= 60) { b.got = e.id; e.stun = Math.max(e.stun, 1.3); this.emit('latch', b.x, b.z, b.y); } b.back = 1; break; } if (b.k === 'bolt' && !b.through) { b.done = 1; break; } }
      if (!b.done) for (const t of this.traps) { if (b.had.includes('t' + t.i) || !(TOUGH[t.k] || t.k === 'mine') || !(t.hp > 0)) continue; for (const [x, y, z] of t.k === 'redline' || TRAPS[t.k].cat ? boxes(t) : [[mid(t.x), t.k === 'mine' ? 0.2 : 1, mid(t.z)]]) if (Math.hypot(x - b.x, z - b.z) < 0.4 + wide && Math.abs(y - b.y) < (t.k === 'redline' || TRAPS[t.k].cat ? 0.45 : 1.1)) { b.had.push('t' + t.i); this.smash(t, b.v); if (b.k === 'bolt' && !b.through) b.done = 1; if (b.k === 'hook') b.back = 1; break; } } if (b.k === 'bolt') this.burnGas(b.dx, b.dz, 0);
    }
    this.flying = this.flying.filter((b) => !b.done);
  }
  tug() { // the Anchor pulls the Runner along. Walls and closed gates still stop them.
    const p = this.p, q = p.pull; if (!q) return; q.t += DT; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), v = Math.min(17, 7 + q.t * 40); if (d < 0.5 || q.t > 2.2 || (q.t > 0.15 && Math.hypot(p.x - q.lx, p.z - q.lz) < v * DT * 0.2)) { p.pull = null; p.vx *= 0.35; p.vz *= 0.35; this.emit('letgo', p.x, p.z); return; } q.lx = p.x; q.lz = p.z; p.vx = dx / d * v; p.vz = dz / d * v; if (p.y < 0.5) p.vy = Math.max(p.vy, 1.6);
  }
  near(e) { return this.flow?.[cellOf(e.z) * this.m.n + cellOf(e.x)] ?? 99; }

  // ---------- help from above, trouble from the Architect ----------
  power(k, x = 0, z = 0) {
    if (this.state !== 'run') return; const wx = mid(x), wz = mid(z), ok = inside(this.m, x, z);
    if (k === 'scan') { for (const t of this.traps) if (Math.hypot(mid(t.x) - this.p.x, mid(t.z) - this.p.z) < CELL * 3.6) t.seen = 9; this.emit('scan', this.p.x, this.p.z); }
    if (k === 'supply' && ok) { this.drops.push({ k: 'health', x: wx - 0.6, z: wz }, { k: 'ammo', x: wx + 0.6, z: wz }); this.emit('supply', wx, wz); }
    if (k === 'pulse' && ok) { for (const e of this.enemies) if (Math.hypot(e.x - wx, e.z - wz) < CELL * 2.2) { e.stun = 5; e.wind = e.go = 0; } for (const t of this.traps) if (Math.hypot(mid(t.x) - wx, mid(t.z) - wz) < CELL * 2.2) t.stun = 6; this.emit('pulse', wx, wz); }
    if (k === 'heal') { this.p.rust = 0; this.p.hp = Math.min(100, this.p.hp + 45); this.emit('heal', this.p.x, this.p.z); } if (k === 'ward') { this.p.ward = 4; this.emit('guard', this.p.x, this.p.z, 1); } if (k === 'surge') { this.p.surge = 8; this.p.tired = false; this.p.stamina = 1; this.emit('surge', this.p.x, this.p.z); }
    if ((k === 'smite' || k === 'mortar') && ok) { this.spells.push({ id: this.nextId++, k, x: wx, z: wz, life: k === 'smite' ? 0.75 : 1.7 }); this.emit(k === 'smite' ? 'omen' : 'shell', wx, wz); }
    if (k === 'dark') { this.dark = 9; this.emit('dark'); }
    if (k === 'frenzy') { this.frenzy = 9; this.emit('frenzy'); }
    if (k === 'over') { this.over = 9; this.emit('over'); }
    if (k === 'ambush' && ok && Math.hypot(wx - this.p.x, wz - this.p.z) > CELL * 2.2) { const e = this.make('skitter', wx, wz); e.hunt = 12; this.enemies.push(e); this.emit('rift', wx, wz); }
  }
  seal(i) { // the Oracle solved a lock
    if (!this.lit[i] || this.sealed[i]) return; this.sealed[i] = true; this.emit('seal', mid(this.m.nodes[i].x), mid(this.m.nodes[i].z), i);
    if (this.sealed.every(Boolean)) this.emit('power', this.gap.x, this.gap.z);
  }
  showSign() { const p = this.p; if ((p.hold += DT) < READ) return false; p.hold = 0; return true; } // the Runner holds a sign up to the wrist camera
  release(n = this.exit.n) { // the Oracle finished a step at the final door: one bar goes
    const e = this.exit; if (!e.on || n !== e.n || e.n >= EXIT.bars) return; e.n++; e.wait = 0; this.emit('bar', this.gap.x, this.gap.z, e.n); if (e.n === EXIT.bars) this.emit('unbolt', this.gap.x, this.gap.z);
  }
  escape(i) { // the final door. Gives back whether the Runner is holding the terminal
    const e = this.exit, p = this.p, g = this.gap; let holding = false;
    if (!e.on) { if (this.sealed.every(Boolean) && i.use && Math.hypot(p.x - g.at[0], p.z - g.at[1]) < 1.5) { holding = true; p.hold += DT; if (p.hold >= HOLD) { p.hold = 0; e.on = true; this.back = { x: this.m.exit.x, z: this.m.exit.z }; this.emit('dock', g.x, g.z); for (const q of this.enemies) if (this.near(q) < 12) q.hunt = Math.max(q.hunt, 12); } } }
    else if (e.n < EXIT.bars) { if (e.n === 1 && this.oracle && e.read < 3 && i.use && Math.hypot(p.x - g.at[0], p.z - g.at[1]) < 1.5) { holding = true; if (this.showSign()) this.emit('read', g.x, g.z, ++e.read); } if (!this.oracle && (e.wait += DT) > EXIT.alone) this.release(); } // nobody up there: the bars go by themselves
    else { e.way += DT; if (!this.open && e.way >= EXIT.clear) { this.open = true; this.emit('open', g.x, g.z); } }
    return holding;
  }

  step() {
    if (this.state !== 'run') return; const p = this.p; let i = p.in; if (p.cage && !(p.grip > 0)) p.cage = 0; if (p.cage) { p.safe = Math.max(p.safe, 0.1); i = { ...i, fire: false, aim: false, slash: false, beam: false }; } // inside a Stasis nothing gets in and nothing gets out
    this.t += DT; if (!this.training) this.left -= DT; this.dark = Math.max(0, this.dark - DT); this.frenzy = Math.max(0, this.frenzy - DT); this.over = Math.max(0, this.over - DT); 
    const field = this.still > 0, turn4 = this.tick % 4 === 0, beat = (x, z) => !field || turn4 || !this.slowed(x, z), rate = DT * (this.over > 0 ? 1.7 : 1); this.tick++; this.tt += rate; if (field) for (const t of this.traps) if (this.slowed(mid(t.x), mid(t.z))) t.lag = (t.lag || 0) + rate * 0.75; // in a Stasis Field everything has a quarter of its speed
    if (this.left <= 0) { this.left = 0; this.finish('lost', 'Time ran out'); return; }
    // --- the Runner
    for (const k of ['cool', 'blade', 'safe', 'slow', 'tar', 'firm', 'flung', 'rust']) p[k] = Math.max(0, p[k] - DT); p.bloom = Math.max(0, p.bloom - DT * 2.4);
    if (p.reload > 0 && (p.reload -= DT) <= 0) { const w = WEAPONS[p.w], a = p.ammo[p.w], k = Math.min(w.mag - a[0], a[1]); a[0] += k; a[1] -= k; p.reload = 0; }
    if (Number.isInteger(i.w) && p.guns.includes(i.w)) { p.next = i.w; p.nextAt = 0.9; } p.nextAt = Math.max(0, (p.nextAt || 0) - DT); // a choice made in the middle of an attack waits for its end
    if (p.nextAt > 0 && p.next !== p.w && !p.act && !p.pull && !p.parry) { p.cools[p.w] = p.cool; p.w = p.next; p.reload = 0; p.cool = Math.max(0.32, p.cools[p.w]); p.aim = p.draw = p.combo = p.n = 0; p.marks = []; this.emit('swap', p.x, p.z, p.w); }
    this.black = blacked(this); const G = this.weigh(); p.weight = G; let fx = i.x || 0, fz = i.z || 0; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const busy = p.charge > 0 || p.beam > 0, R = WEAPONS[p.w].relic; this.lance(!!i.aim); this.relic(i); const up = i.aim && !R && !p.reload && !p.blade && !busy ? 1 : -1; p.aim = clamp((p.aim || 0) + up * DT / WEAPONS[p.w].sight, 0, 1); if (p.w === THREAD) p.aim = p.draw;
    const dash = i.run && !i.aim && l > 0.2 && fz < 0.3 && p.stamina > 0 && !p.slow && !p.tar && G >= 0 && !p.tired && !busy && !p.draw && !(p.act && p.w === BREACH), speed = (dash ? 7.7 : 5.1 - p.aim * 1.7) * (p.act && p.w === BREACH ? (p.act === 2 ? 0.25 : 0.6) : p.parry ? 0.6 : 1) * (p.slow || p.tar ? 0.42 : 1) * (G < 0 ? 0.62 : 1) * (p.beam > 0 ? 0.5 : 1) * (p.drive > 0 ? 1.4 : p.surge > 0 ? 1.35 : 1) * (p.clamp > 0 ? 0.7 : 1); p.dash = dash; p.clamp = Math.max(0, (p.clamp || 0) - DT); this.powers(i, fx, fz);
    p.stamina = clamp(p.stamina + (dash ? -DT / 4.5 : DT / 5), 0, 1); if (p.stamina <= 0) p.tired = true; if (p.stamina > 0.25) p.tired = false;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), wx = (fx * c + fz * s) * speed, wz = (-fx * s + fz * c) * speed, k = 1 - Math.exp(-(p.flung ? 0.5 : p.y > 0 ? 3.5 : l ? 14 : 18) * DT);
    p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; if (p.blink > 0) { p.blink = Math.max(0, p.blink - DT); p.vx = p.bx * (p.blink ? 27 : 6); p.vz = p.bz * (p.blink ? 27 : 6); } this.tug();
    if (p.grip > 0) { // held by a Vise: every press of the jump key loosens it
      p.grip -= DT; p.pull = null; p.vx = p.vz = 0; if (i.jump && !p.held) { p.grip -= 0.5; this.emit('wrench', p.x, p.z); } p.held = true; if (!i.jump) p.held = false; if (p.blink) p.grip = 0; if (p.grip <= 0) { p.grip = 0; p.firm = 3; this.emit('free', p.x, p.z); }
    }
    p.x += p.vx * DT; p.z += p.vz * DT;
    if (i.jump && p.y === 0 && !p.held && !p.grip && !p.pit) { p.vy = G > 0 ? 4.6 : G < 0 ? 2.5 : 5.3; this.emit('jump', p.x, p.z); } p.held = i.jump;
    if (p.pit) this.plunge(); else if (p.vy || p.y) { p.vy -= (G > 0 ? 6 : G < 0 ? 24 : 15.5) * DT; p.y += p.vy * DT; if (p.y <= 0) { p.y = 0; if (p.vy < -2) this.emit('land', p.x, p.z); p.vy = 0; } }
    this.bump(p, 0.36, false);
    if (p.y === 0) { p.step += Math.hypot(p.vx, p.vz) * DT; if (p.step > (dash ? 2.6 : 2.1)) { p.step = 0; this.emit('step', p.x, p.z); } }
    if (!busy) { if (i.fire && (WEAPONS[p.w].auto || !p.trig)) this.fire(); if (i.reload) this.reload(); if (i.slash) this.slash(); } p.trig = i.fire;
    // where everyone has to go to reach the Runner, or the hologram they take for the Runner
    this.prey = this.spells.find((q) => q.k === 'decoy') || p; const cx = clamp(cellOf(this.prey.x), 0, this.m.n - 1), cz = clamp(cellOf(this.prey.z), 0, this.m.n - 1); if (this.at !== cz * this.m.n + cx) { this.at = cz * this.m.n + cx; this.flow = distances(this.m, cx, cz); }
    // --- locks and the way out
    let holding = false;
    if (this.lesson) this.guide(); else if (!this.training) this.m.nodes.forEach((n, q) => {
      const d = Math.hypot(mid(n.x) - p.x, mid(n.z) - p.z);
      if (!this.lit[q] && d < 2 && i.use) { holding = true; p.hold += DT; if (p.hold >= HOLD) { p.hold = 0; this.lit[q] = true; this.litAt[q] = this.t; this.auto[q] = 0; this.back = { x: n.x, z: n.z }; const ways = [0, 1, 2, 3].find((w) => !wallAt(this.m, n.x, n.z, w)); this.back = { x: n.x + DIRS[ways][0], z: n.z + DIRS[ways][1] }; this.emit('lit', mid(n.x), mid(n.z), q); for (const e of this.enemies) if (this.near(e) < 8) e.hunt = Math.max(e.hunt, 10); } }
      if (this.lit[q] && !this.sealed[q] && this.oracle && this.coded[q] && this.read[q] < 4 && d < 2 && i.use) { holding = true; if (this.showSign()) { this.read[q]++; this.emit('read', mid(n.x), mid(n.z), this.read[q]); } }
      if (this.lit[q] && !this.sealed[q] && !this.oracle && (this.auto[q] += DT) > 14) this.seal(q); // nobody up there: it opens by itself, slowly
    });
    if (!this.lesson && !this.training && this.escape(i)) holding = true;
    if (!holding) p.hold = Math.max(0, p.hold - DT * 3);
    if (this.open && (p.x - this.gap.x) * this.gap.dx + (p.z - this.gap.z) * this.gap.dz > EXIT.run) { this.finish('won', 'The Runner got out'); return; }
    for (const list of [this.items, this.drops]) for (const q of list) if (!q.got) {
      const qx = list === this.items ? mid(q.x) : q.x, qz = list === this.items ? mid(q.z) : q.z; if (Math.hypot(qx - p.x, qz - p.z) > 1.1) continue;
      if (q.k === 'health') { if (p.hp >= 100) continue; p.hp = Math.min(100, p.hp + 35); } else { if (p.guns.every((w) => p.ammo[w][1] >= WEAPONS[w].spare && !p.sec[w])) continue; p.sec.fill(0); p.ammo.forEach((a, w) => { a[1] = Math.min(WEAPONS[w].spare, a[1] + Math.ceil(WEAPONS[w].spare * 0.35)); }); }
      q.got = true; q.back = this.training ? 8 : 0; this.emit('pick', qx, qz, q.k);
    } else if (q.back && (q.back -= DT) <= 0) q.got = false;
    this.drops = this.drops.filter((q) => !q.got);
    for (const t of this.traps) if (beat(mid(t.x), mid(t.z))) this.trap(t);
    for (const q of this.rifts) if (q.left && beat(mid(q.x), mid(q.z))) { q.at -= DT; const d = this.flow[q.z * this.m.n + q.x]; if (!q.on && d >= 0 && d <= 5) { q.on = true; q.at = 1; this.emit('rift', mid(q.x), mid(q.z)); } if (q.on && q.at <= 0) { q.at = 3; q.left--; const e = this.make('skitter', mid(q.x), mid(q.z), q.d); e.hunt = 14; this.enemies.push(e); this.emit('spawn', e.x, e.z); } }
    for (const e of [...this.enemies]) if (e.hp > 0 && beat(e.x, e.z)) { if (e.kx || e.kz) { e.x += e.kx * DT; e.z += e.kz * DT; const k = Math.exp(-5 * DT); e.kx *= k; e.kz *= k; if (Math.abs(e.kx) + Math.abs(e.kz) < 0.3) e.kx = e.kz = 0; this.bump(e, Math.min(0.6, ENEMIES[e.k].r), true); } if (ENEMIES[e.k].code) brain(this, e); else this.think(e); }
    if (this.witness && (this.witness.life -= DT) <= 0) this.witness = null; for (const q of this.seals) { q.life -= DT; if (q.life <= 0 || q.hp <= 0) this.emit('unsealed', q.x, q.z, q.hp <= 0 ? 1 : 0); } if (this.seals.some((q) => q.life <= 0 || q.hp <= 0)) { this.seals = this.seals.filter((q) => q.life > 0 && q.hp > 0); this.doors++; }
    { let h = 0, i = 1; for (const f of this.folds.values()) { if (f.slide > 0.6) h += i; i = i * 2 % 1000003; } if (h !== this.foldsWere) { this.foldsWere = h; this.doors++; } }
    for (const w of this.waves) if (beat(w.x, w.z)) { w.r += 7.5 * DT; const dx = p.x - w.x, dz = p.z - w.z; if (!w.hit && Math.abs(Math.hypot(dx, dz) - w.r) < 0.4 && p.y < 0.25 && this.sees(w.x, w.z, p.x, p.z)) { w.hit = true; this.hurt(14, w.x, w.z, 'quake'); } } this.waves = this.waves.filter((w) => w.r < 5.5);
    this.magic(); for (const b of this.bolts) {
      if (b.mine) { this.rocket(b); continue; } const h = DT * (field && this.slowed(b.x, b.z) ? 0.25 : 1);
      b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.life -= h; const bx = cellOf(b.x), bz = cellOf(b.z);
      if (Math.hypot(b.x - p.x, b.z - p.z) < 0.5 && b.y > p.y && b.y < p.y + 1.85) { b.life = 0; this.hurt(b.v, b.x - b.vx * 0.1, b.z - b.vz * 0.1, 'bolt'); } else if (this.prey !== p && Math.hypot(b.x - this.prey.x, b.z - this.prey.z) < 0.5) { b.life = 0; this.prey.hp -= b.v; this.emit('spark', b.x, b.z, b.y); }
      else if (b.y < 0 || b.y > HIGH + 1 || this.ray(b.x, b.z, b.vx / b.s, b.vz / b.s, b.s * h * 1.5) < b.s * h || !inside(this.m, bx, bz)) { b.life = 0; this.emit('spark', b.x, b.z, b.y); }
    }
    this.bolts = this.bolts.filter((b) => b.life > 0);
  }

  plunge() { // down the shaft of a Drop Tile, and out again on the side the Runner came from
    const p = this.p, t = this.traps[p.pit - 1], x = mid(t.x), z = mid(t.z), [a, b] = t.d % 2 ? [0.85, 0.95] : [0.95, 0.85]; p.vx *= 0.9; p.vz *= 0.9; p.pull = null; p.x = clamp(p.x, x - a, x + a); p.z = clamp(p.z, z - b, z + b); p.vy -= 15.5 * DT; p.y += p.vy * DT; if (p.y > -DEEP) return;
    const [bx, bz] = t.from || [x + DIRS[t.d][0] * 1.65, z + DIRS[t.d][1] * 1.65]; Object.assign(p, { pit: 0, x: bx, z: bz, y: 0, vx: 0, vz: 0, vy: 0, slow: 0.7, firm: Math.max(p.firm, 1.5) }); this.emit('climb', bx, bz); this.hurt(TRAPS[t.k].dmg * (this.over > 0 ? 1.4 : 1), x, z, t.k); if (p.hp > 0) p.safe = Math.max(p.safe, 0.6);
  }
  chill(v) { const p = this.p; if (p.safe > 0 || p.firm > 0) return; p.slow = Math.max(p.slow, v); if (v > 1.5) p.firm = v + 1.5; } // after a long hold or slowdown the Runner can't be caught again for a while
  rocket(b) { // turns towards its target until it hits something
    let g = this.enemies.find((e) => e.id === b.goal); if (!g) { g = this.enemies.filter((e) => Math.hypot(e.x - b.x, e.z - b.z) < 12 && this.sees(b.x, b.z, e.x, e.z)).sort((a, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(c.x - b.x, c.z - b.z))[0]; if (g) b.goal = g.id; }
    b.life -= DT; const age = 3.2 - b.life, K = g && ENEMIES[g.k], v = 9 + age * 9, to = g ? [g.x - b.x, (g.y || 0) + (K.h + (K.low || 0)) / 2 - b.y, g.z - b.z] : [b.vx, -b.y * 0.4, b.vz], l = Math.hypot(...to) || 1, k = age < 0.16 ? 0 : Math.min(1, DT * (3 + age * 14)), w = (this.r() - 0.5) * 1.4; b.vx += (to[0] / l * v - b.vx) * k + w; b.vy += (to[1] / l * v - b.vy) * k; b.vz += (to[2] / l * v - b.vz) * k - w; b.s = Math.hypot(b.vx, b.vz) || 1;
    const hit = this.enemies.some((e) => Math.hypot(e.x - b.x, e.z - b.z) < 0.75 && Math.abs(b.y - (e.y || 0) - (ENEMIES[e.k].h + (ENEMIES[e.k].low || 0)) / 2) < 1.4), wall = this.ray(b.x, b.z, b.vx / b.s, b.vz / b.s, b.s * DT * 1.5) < b.s * DT || b.y < 0.05; if (hit || wall || b.life <= 0) { b.life = 0; this.blast(b.x, b.z, 1.7, b.v); return; } b.x += b.vx * DT; b.y = Math.min(HIGH - 0.2, b.y + b.vy * DT); b.z += b.vz * DT;
  }
  magic() { // black holes, holograms and whatever is falling from the sky
    for (const q of this.spells) {
      q.life -= DT;
      if (q.k === 'hole') { for (const e of this.enemies) { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz); if (d > 8 || !this.sees(q.x, q.z, e.x, e.z)) continue; const v = Math.min(d, 7.5 * (1.15 - d / 10) * DT); e.stun = Math.max(e.stun, 0.35); e.wind = e.go = 0; if (d > 0.05) { e.x += dx / d * v - dz / d * v * 0.45; e.z += dz / d * v + dx / d * v * 0.45; } this.bump(e, Math.min(0.6, ENEMIES[e.k].r), true); } this.bolts = this.bolts.filter((b) => b.mine || Math.hypot(b.x - q.x, b.z - q.z) > 2.5); if (q.life <= 0) { this.emit('collapse', q.x, q.z); this.blast(q.x, q.z, 4.4, 160); } }
      if (q.k === 'decoy') { q.x += q.vx * DT; q.z += q.vz * DT; if (this.bump(q, 0.36, true)) q.vx = q.vz = 0; if (q.hp <= 0) q.life = 0; if (q.life <= 0) this.blast(q.x, q.z, 3.4, 80); }
      if (q.k === 'echo') this.echo(q);
      if (q.k === 'smite' && q.life <= 0) { this.emit('smite', q.x, q.z); this.blast(q.x, q.z, 3, 140); } if (q.k === 'mortar' && q.life <= 0) this.explode(q.x, q.z, 3.2, 34);
    } this.spells = this.spells.filter((q) => q.life > 0);
  }
  harm(v, x, z, why) { if (this.prey === this.p) this.hurt(v, x, z, why); else { this.prey.hp -= v; this.emit('spark', this.prey.x, this.prey.z, 1.2); } }

  bolt(x, y, z, v, speed, side = 0) { const p = this.prey, lead = p.blink ? 0 : 0.18, ax = p.x + p.vx * lead - x, dy = p.y + 1.1 - y, az = p.z + p.vz * lead - z, dx = ax * Math.cos(side) + az * Math.sin(side), dz = az * Math.cos(side) - ax * Math.sin(side), d = Math.hypot(dx, dy, dz) || 1, s = speed / d; this.bolts.push({ id: this.nextId++, x, y, z, vx: dx * s, vy: dy * s, vz: dz * s, s: speed, v, life: 4 }); this.emit('bolt', x, z); }

  dart(x, y, z, dx, dz, v) { this.bolts.push({ id: this.nextId++, x, y, z, vx: dx * 17, vy: 0, vz: dz * 17, s: 17, v, life: 2, arrow: 1 }); }
  caught(x, z, reach, v) { for (const e of [...this.enemies]) if (e.hunt > 0 && !e.y && Math.abs(e.x - x) < reach && Math.abs(e.z - z) < reach) this.hitEnemy(e, v); } // enemies that are chasing someone don't look where they step

  trap(t) {
    const p = this.p, x = mid(t.x), z = mid(t.z), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); t.seen = Math.max(0, t.seen - DT); t.at = Math.max(0, t.at - DT);
    const N = TRAPS[t.k]; if (N.cat) { // off, or switched off for good
      if (t.k === 'vise') { const shut = t.st === 2 && !t.stun && t.hp > 0; t.slide = clamp(t.slide + DT * (shut ? 9 : -1.4), 0, 1); if (t.grab && (!shut || !p.grip)) { if (p.grip > 0) { p.grip = 0; p.firm = 3; this.emit('free', p.x, p.z); } t.grab = 0; t.at = Math.min(t.at, 0.15); } }
      if (t.k === 'press' || t.k === 'crusher') { const out = t.st === 2 && !t.stun && t.hp > 0; t.slide = clamp(t.slide + DT * (out ? (t.k === 'press' ? 3.4 : 8) : -0.7), 0, 1); if (t.k === 'crusher' && p.y > 0 && p.vy > 0 && Math.abs(dx) < 1.7 && Math.abs(dz) < 1.7 && Math.abs(t.d % 2 ? dx : dz) < 0.5) p.vy = 0; } // no room to jump under the slab
      if (t.k === 'blind') t.slide = clamp(t.slide + DT * (t.st === 2 && !t.stun && t.hp > 0 ? 2.2 : -1.7), 0, 1);
      if (t.k === 'reverse') t.slide = clamp(t.slide + DT * (t.st === 2 && !t.stun && t.hp > 0 ? 4 : -2.6), 0, 1);
      if (t.k === 'shift' && t.ends) t.ends.forEach((e, n) => { e.slide = clamp(e.slide + DT * (t.st >> 1 === n && !t.stun && t.hp > 0 ? 1.7 : -1.5), 0, 1); });
      if (t.k === 'leech' && t.hp <= 0 && t.took) { p.fuel = Math.min(1, p.fuel + t.took); for (const k of p.powers) if (k !== 'beam') p.wait[k] = 0; p.ammo[LANCE][0] = WEAPONS[LANCE].mag; t.took = t.yaw = 0; this.emit('refund', p.x, p.z); }
      if (t.k === 'phantom' && t.st === 2 && t.goal && (t.hp <= 0 || t.stun > 0)) { this.emit('fizzle', mid(t.goal.x), mid(t.goal.z), t.i); t.goal = null; } if (t.k === 'countdown' && (t.hp <= 0 || t.stun > 0)) t.yaw = 0;
      if (t.k === 'lockdown') t.slide = clamp(t.slide + DT * (t.st === 2 && !t.stun && t.hp > 0 ? 3.5 : -1.1), 0, 1);
      if (t.k === 'stasis' && t.grab && (t.st !== 2 || t.stun > 0 || t.hp <= 0 || !p.grip)) { if (p.grip > 0) { p.grip = 0; p.firm = 3; this.emit('free', p.x, p.z); } t.grab = p.cage = 0; t.at = Math.min(t.at, 0.12); this.emit('shatter', p.x, p.z); }
      if (t.k === 'tether' && t.grab && (t.st !== 2 || t.stun > 0 || t.hp <= 0 || t.cut || p.blink || !t.at || Math.hypot(dx, dz) > 4)) { t.grab = t.cut = 0; p.firm = Math.max(p.firm, 3); t.st = 3; t.at = N.rest; this.emit('snap', p.x, p.z); }
      if (t.hp <= 0) { t.st = 0; return; }
    }
    if (t.stun > 0) { t.stun = Math.max(0, t.stun - DT); if (N.cat && t.st && t.k !== 'reverse' && t.k !== 'shift') { t.st = 3; t.at = N.rest || 0; } return; }
    const inCell = Math.abs(dx) < CELL / 2 && Math.abs(dz) < CELL / 2;
    const B = this.over > 0 ? 1.4 : 1, tt = this.tt; if (N.cat === 'wall') { this.wall(t, N, x, z, dx, dz, d, B); return; } if (N.cat === 'trick') { this.trick(t, N, x, z, dx, dz, B); return; } if (N.cat === 'control') { this.control(t, N, x, z, dx, dz, B); return; } if (N.cat === 'extra') { this.extra(t, N, x, z, dx, dz, B); return; } if (N.cat) { this.floor(t, N, x, z, t.d % 2 ? dz : dx, t.d % 2 ? dx : dz, d, B); return; }
    if (t.k === 'laser') { const off = t.d % 2 ? dx : dz, was = t.was; t.was = Math.sign(off) || 1; if (inCell && !t.at && p.y < 0.4 && (Math.abs(off) < 0.3 || (was && was !== t.was && Math.abs(off) < 0.6))) { t.at = 1.4 / B; t.seen = 3; this.hurt(22 * B, x, z, 'laser'); this.emit('zap', x, z); for (const e of this.enemies) if (this.near(e) < 6) e.hunt = Math.max(e.hunt, 8); } }
    if (t.k === 'redline' && t.hp > 0) {
      const [was, , ] = t.now || [0], now = t.now = redAt(tt, t), off = t.d % 2 ? dx : dz, side = Math.sign(off) || 1, crossed = t.was && side !== t.was; t.was = side; if (d < 24 && now[0] !== was) { if (now[0] === 1) this.emit('redwarn', x, z); if (now[0] === 2) this.emit('red', x, z); if (now[0] === 3) this.emit('redoff', x, z); }
      if (now[0] === 2 && now[1]) { const lit = RED.some((h, n) => now[1] >> n & 1 && h > p.y && h < p.y + 1.75); if (inCell && lit && !t.at && (Math.abs(off) < 0.24 || (crossed && Math.abs(off) < 0.6))) { t.at = 0.9; this.hurt(26 * B, x, z, 'redline'); this.emit('zap', x, z); if (!p.safe && !p.blink) { const v = -side * -3.2; if (t.d % 2) p.vx = v; else p.vz = v; } }
        for (const e of [...this.enemies]) if (e.hunt > 0 && !e.red && this.burns(e, t) && Math.abs(e.x - x) < 1.8 && Math.abs(e.z - z) < 1.8 && Math.abs(t.d % 2 ? e.x - x : e.z - z) < 0.25) { e.red = 1; this.hitEnemy(e, 45); this.emit('zap', e.x, e.z); } } else for (const e of this.enemies) e.red = 0;
    }
    if (t.k === 'blade' && !t.at) { const swing = Math.sin(bladeAt(tt, t)) * 2.1, met = (ox, oz) => Math.abs(t.d % 2 ? ox : oz) < 0.45 && Math.abs((t.d % 2 ? oz : ox) - swing) < 0.7, foe = this.enemies.find((e) => e.hunt > 0 && !e.y && met(e.x - x, e.z - z)); if (inCell && met(dx, dz)) { t.at = 0.9; this.hurt(30 * B, x, z, 'blade'); this.emit('slashed', x, z); } else if (foe) { t.at = 0.6; this.hitEnemy(foe, 50); this.emit('slashed', x, z); } }
    if (t.k === 'turret' && t.hp > 0) { const sight = d < 15 && !p.ghost && this.sees(x, z, p.x, p.z); t.yaw = sight ? Math.atan2(dx, dz) : (t.yaw || 0) + DT * 0.6; if (!sight) { t.st = Math.max(0, t.st - DT); t.n = 0; } else { if (!t.st) this.emit('lock', x, z); t.st = Math.min(1, t.st + DT * 1.4 * B); if (t.st >= 1 && !t.at) { t.n = ((t.n || 0) + 1) % 3; t.at = (t.n ? 0.13 : 1.05) / B; this.bolt(x + dx / d * 0.7, 1.25, z + dz / d * 0.7, 6 * B, 15, (this.r() - 0.5) * 0.07); } } }
    if (t.k === 'mine') { if (!t.st && d < 1.35 && p.y < 0.5) { t.st = 1; t.at = 0.5; this.emit('beep', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; this.explode(x, z); } }
    if (t.k === 'gas') { if (t.st) { if (!t.at) t.st = 0; } else if (d < 2.1 && !t.at) { t.at = 0.5; this.hurt(4 * B, x, z, 'gas'); } }
    if (t.k === 'tesla' && t.hp > 0) { const close = d < 3.3 && !p.ghost && this.sees(x, z, p.x, p.z); if (!t.st && close) { t.st = 1; t.at = 0.95 / B; this.emit('hum', x, z); } else if (t.st === 1 && !t.at) { t.st = 2; t.at = 1.7 / B; if (d < 3.5 && this.sees(x, z, p.x, p.z)) { this.emit('arc', x, z, [Math.round(p.x * 100) / 100, Math.round((p.y + 1.1) * 100) / 100, Math.round(p.z * 100) / 100]); this.hurt(18 * B, x, z, 'tesla'); this.chill(0.7); } else this.emit('arc', x, z, [x + this.r() * 2 - 1, 0.05, z + this.r() * 2 - 1]); for (const e of [...this.enemies]) if (e.hunt > 0 && Math.hypot(e.x - x, e.z - z) < 3 && this.sees(x, z, e.x, e.z)) { this.emit('arc', x, z, [e.x, 0.9, e.z]); e.stun = Math.max(e.stun, 1.5); this.hitEnemy(e, 15); } } else if (t.st === 2 && !t.at) t.st = 0; }
    if (t.k === 'saw') { const o = sawAt(tt, t), hx = t.d % 2 ? o : 0, hz = t.d % 2 ? 0 : o; if (!t.at && Math.hypot(dx - hx, dz - hz) < 0.68 && p.y < 0.55) { t.at = 0.8; this.hurt(26 * B, x + hx, z + hz, 'saw'); this.emit('slashed', x + hx, z + hz); } else if (!t.at) { const e = this.enemies.find((q) => q.hunt > 0 && !q.y && Math.hypot(q.x - x - hx, q.z - z - hz) < 0.75); if (e) { t.at = 0.5; this.hitEnemy(e, 45); this.emit('slashed', e.x, e.z); } } }
    if (t.k === 'cryo') { const on = cryoOn(tt, t); if (on && !t.was && d < 24) this.emit('cryo', x, z); t.was = on; if (on && d < 1.7 && !t.at && p.y < 1) { t.at = 1.5; this.hurt(8 * B, x, z, 'cryo'); if (!p.safe && !p.ward && !p.firm) { this.chill(2.2); p.stamina = 0; p.tired = true; } } }


  }

  // The wall traps, in their own space: a runs along the passage, b away from the wall that carries them.
  wall(t, N, x, z, dx, dz, d, B) {
    const p = this.p, own = (ox, oz) => { const [a, b] = unspin(t.on, ox, oz); return [t.flip ? -a : a, b]; }, [a, b] = own(dx, dz), go = (st, at) => { t.st = st; t.at = at; }, here = Math.abs(b) < 1.8, foes = (test) => this.enemies.filter((e) => { if (!(e.hunt > 0) || e.y) return false; const [q, w] = own(e.x - x, e.z - z); return Math.abs(w) < 1.9 && test(q, w); });
    if (t.k === 'press' || t.k === 'crusher') {
      const press = t.k === 'press', near = press ? (q) => q > -1.95 && q < 1.15 : (q) => Math.abs(q) < 1.5, under = press ? (q, w) => q > -1.85 && q < 1.05 && w > 0.5 : (q) => Math.abs(q) < 0.55;
      if (!t.st) { if (t.slide < 0.05 && ((here && near(a)) || foes(near).some((e) => this.near(e) < 5))) { go(1, N.warn / B); t.hit = 0; this.emit(press ? 'strain' : 'unlock', x, z); } return; }
      if (t.st === 1 && !t.at) { go(2, N.up); if (press) this.emit('press', x, z); }
      else if (t.st === 2 && !t.hit && t.slide >= (press ? 1 : 0.5)) { t.hit = 1; this.emit(press ? 'slam' : 'crush', x, z); if (here && under(a, b)) { this.hurt(N.dmg * B, x, z, t.k); this.chill(0.9); } for (const e of foes(under)) this.hitEnemy(e, N.foe); }
      else if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0;
      return;
    }
    if (t.k === 'sweep') {
      const o = sweepAt(this.tt, t), v = o - (t.o ?? o); t.o = o; if (Math.abs(v) > 1e-5 && Math.sign(v) !== t.way) { t.way = Math.sign(v); if (d < 16) this.emit('roll', x, z); }
      if (!t.at && here && Math.abs(a - o) < 0.28 && p.y < 0.42 && !p.pit) { t.at = 0.9; this.hurt(N.dmg * B, x, z, 'sweep'); this.emit('bash', p.x, p.z); if (!p.safe || p.safe > 0.5) { const [ex, ez] = spin(t.on, (Math.sign(a - o) || 1) * (t.flip ? -4 : 4), 0); p.vx += ex; p.vz += ez; } }
      t.foe = Math.max(0, (t.foe || 0) - DT); if (!t.foe) for (const e of foes((q) => Math.abs(q - o) < 0.4)) { t.foe = 0.6; this.hitEnemy(e, N.foe); this.emit('bash', e.x, e.z); }
      return;
    }
    const [ax, az] = DIRS[t.d], along = dx * ax + dz * az, [lx, lz] = spin(t.on, 0, 1), fx = x - ax * 0.9 - lx * 1.19, fz = z - az * 0.9 - lz * 1.19;
    if (t.k === 'gale') { const on = galeOn(this.tt, t); if (on && !t.was && d < 26) this.emit('gale', x, z); t.was = on; if (on && along > -0.95 && along < CELL * 3.4 && here && !p.blink && !p.pit && this.sees(fx, fz, p.x, p.z)) { const v = 74 * B * (1 - along / (CELL * 4.4)) * (p.y ? 0.35 : 1); p.vx += (ax * v + lx * v * 0.4) * DT; p.vz += (az * v + lz * v * 0.4) * DT; } return; }
    if (!t.st) { if (along > -0.9 && along < CELL * 4 && here && p.y < 1.6 && !p.ghost && this.sees(fx, fz, p.x, p.z)) { go(1, N.warn / B); t.n = 0; this.emit('prime', fx, fz); } }
    else if (t.st === 1 && !t.at) go(2, 0);
    else if (t.st === 2 && !t.at) { for (const c of [0, 1]) { const g = (t.n * 2 + c) * 0.055, w = 0.33 + c * 0.46, cos = Math.cos(g), sin = Math.sin(g); this.dart(x - ax * 0.9 + lx * (w - 1.75), [0.43, 0.93, 1.43][t.n], z - az * 0.9 + lz * (w - 1.75), ax * cos + lx * sin, az * cos + lz * sin, N.dmg * B); } this.emit('dart', fx, fz); t.at = 0.17; if (++t.n > 2) go(3, N.rest / B); }
    else if (t.st === 3 && !t.at) t.st = 0;
  }

  // The deception traps, in the same space as the wall traps.
  trick(t, N, x, z, dx, dz, B) {
    const p = this.p, [a0, b] = unspin(t.on, dx, dz), a = t.flip ? -a0 : a0, here = Math.abs(b) < 1.8, go = (st, at) => { t.st = st; t.at = at; }, out = (a, b) => { const [q, w] = spin(t.on, t.flip ? -a : a, b); return [x + q, z + w]; };
    if (t.k === 'turncoat') { const st = this.signs(t); if (st !== t.st) { t.st = st; if (Math.hypot(dx, dz) < 14) this.emit('flip', ...out(-0.35, -1.2)); } return; }
    if (t.k === 'falseexit') { // b under 0.35: closer to its wall than the middle of the passage
      const at = (far) => a > -1.75 && a < 0.85 && b > -1.8 && b < far;
      if (!t.st) { if (at(0.35) && !p.ghost && !p.pit) { go(1, N.warn / B); this.emit('lure', ...out(-0.45, -1.2)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('bite', ...out(-0.45, -0.9)); if (at(0.1) && !p.blink) { this.hurt(N.dmg * B, ...out(-0.45, -1.4), t.k); this.chill(0.7); } }
      else if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'mimic') {
      const q = Math.hypot(a + 0.35, b + 1.18);
      if (!t.st) { if (q < 1.6 && !p.ghost && !p.pit) { go(1, N.warn / B); this.emit('rattle', ...out(-0.35, -1.1)); } }
      else if (t.st === 1 && !t.at) { const [ex, ez] = out(-0.35, -0.2); go(2, N.up); this.emit('mimic', ...out(-0.35, -1)); if (q < 1.6 && !p.blink) this.hurt(N.dmg * B, ...out(-0.35, -1.2), t.k); if (!t.n) { t.n = 1; const e = this.make('skitter', ex, ez); e.hunt = 12; e.wait = 0.7; this.enemies.push(e); } }
      else if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'echo') {
      const [ex, ez] = out(-0.35, -0.3), far = Math.hypot(p.x - ex, p.z - ez);
      if (!t.st) { if (far < 9.5 && far > 1.6 && !p.ghost && !p.pit && this.sees(ex, ez, p.x, p.z)) { go(1, N.warn / B); this.emit('project', ex, ez); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.spells.push({ id: this.nextId++, k: 'echo', x: ex, y: 0, z: ez, vx: 0, vz: 0, hp: 1, life: N.up, by: t.i, went: 0 }); }
      else if (t.st === 2 && (!t.at || !this.spells.some((q) => q.by === t.i))) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    const s = a - CELL / 2; // the Blind Wall: how far the Runner is from its line. It never shuts on anyone, and it rests longer than it blocks
    if (!t.st) { if (here && Math.abs(s) < 3 && !p.pit) { go(1, N.warn / B); this.emit('raise', ...out(2, 0)); } }
    else if (t.st === 1 && !t.at) { if ([p, ...this.enemies].some((o) => { const [q, w] = unspin(t.on, o.x - x, o.z - z); return Math.abs(w) < 1.9 && Math.abs((t.flip ? -q : q) - CELL / 2) < 0.85; })) { t.at = 0.05; return; } go(2, N.up); t.hit = 0; }
    else if (t.st === 2) { if (!t.hit && t.slide >= 1) { t.hit = 1; this.emit('bolted', ...out(2, 0)); } if (!t.at) { go(3, N.rest); this.emit('sink', ...out(2, 0)); } } else if (t.st === 3 && !t.at) t.st = 0;
  }
  signs(t) { // where the green arrow points: 1 along the wall, 2 the other way. 2 more while it lies
    const m = this.m, key = this.lit.map(Number).join(''); if (t.key !== key) {
      t.key = key; const from = distances(m, t.x, t.z), left = m.nodes.filter((_, i) => !this.lit[i]).sort((a, b) => from[a.z * m.n + a.x] - from[b.z * m.n + b.x])[0] || m.exit, f = distances(m, left.x, left.z, against(this.gates1())), here = f[t.z * m.n + t.x], [px, pz] = spin(t.on, 1, 0), free = (d) => !wallAt(m, t.x, t.z, d) && inside(m, t.x + DIRS[d][0], t.z + DIRS[d][1]), plus = DIRS.findIndex(([a, b]) => a === px && b === pz), minus = plus + 2 & 3;
      const way = [0, 1, 2, 3].find((d) => free(d) && f[(t.z + DIRS[d][1]) * m.n + t.x + DIRS[d][0]] === here - 1); t.truth = way === plus ? 1 : way === minus ? 2 : 0; t.other = free(plus) ? 1 : 2; // neither of its two ways is right: then it only ever lies
    }
    return !t.truth ? t.other + 2 : lies(this.tt, t) ? 5 - t.truth : t.truth;
  }
  // The extra traps, in the same space as the control traps.
  extra(t, N, x, z, dx, dz, B) {
    const p = this.p, own = (ox, oz) => { const [a, b] = unspin(t.on, ox, oz); return [t.flip ? -a : a, b]; }, out = (a, b) => { const [q, w] = spin(t.on, t.flip ? -a : a, b); return [x + q, z + w]; }, go = (st, at) => { t.st = st; t.at = at; }, [a, b] = own(dx, dz), s = a - MID, here = Math.abs(b) < 1.8, away = (q, w) => { const [ex, ez] = out(q, w); return Math.hypot(p.x - ex, p.z - ez); }, on = (line) => [p, ...this.enemies].some((o) => { const [q, w] = own(o.x - x, o.z - z); return Math.abs(w) < 1.9 && Math.abs(q - line) < 0.85; });
    if (t.k === 'blackout') {
      if (!t.st) { if (away(MID, -0.4) < DARK - 4 && !p.pit) { go(1, N.warn / B); this.emit('flicker', ...out(MID, -0.4)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('blackout', ...out(MID, -0.4)); } else if (t.st === 2 && !t.at) { go(3, N.rest / B); this.emit('relight', ...out(MID, -0.4)); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'gravity') { const [m] = gravityAt(this.tt, t); if (m !== t.was) { if (away(MID, -0.9) < 16 && t.was !== undefined) this.emit(m > 0 ? 'gravup' : m < 0 ? 'gravdown' : 'gravoff', ...out(MID, -0.9)); t.was = m; } return; }
    if (t.k === 'mirror') {
      if (!t.st) { if (away(MID, -1) < 9 && !p.pit && this.sees(...out(MID, -0.8), p.x, p.z)) { go(1, N.warn / B); this.emit('unfold', ...out(MID, -1.3)); } }
      else if (t.st === 1 && !t.at) go(2, N.up);
      else if (t.st === 2) { if (b < -0.82 && Math.abs(s) < 1.3 && p.y < 2 && !p.pit) { const [ex, ez] = spin(t.on, 0, 6.5); this.emit('smack', ...out(a, -1.2)); this.hurt(N.dmg * B, ...out(a, -1.4), t.k); this.chill(0.8); if (!p.safe && !p.grip) { p.vx = ex; p.vz = ez; p.flung = 0.3; } p.blink = 0; go(3, N.rest / B); } else if (!t.at) go(3, N.rest / B); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'leech') {
      const near = away(MID, 0) < 4.2 && !p.pit && this.sees(...out(MID, 0), p.x, p.z);
      if (!t.st) { if (near && !p.ghost) { go(1, N.warn / B); this.emit('prongs', ...out(MID, 0)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('suck', ...out(MID, 0)); }
      else if (t.st === 2) { if (near && !p.ghost) { const was = t.took || 0; t.took = Math.min(0.9, was + DT * 0.24 * B); p.fuel = Math.max(0, p.fuel - DT * 0.24 * B); for (const k of p.powers) if (k !== 'beam') p.wait[k] = Math.min(POWERS[k].wait, p.wait[k] + DT * (1 + POWERS[k].wait * 0.12) * B); const c = p.ammo[LANCE]; c[2] = (c[2] || 0) - DT * 13; while (c[2] < 0) { c[2]++; c[0] = Math.max(0, c[0] - 1); } t.yaw = t.took; } if (!t.at) { go(3, N.rest / B); this.emit('unhook', ...out(MID, 0)); } } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'silence') {
      if (!t.st) { if (away(MID, -1) < HUSH - 1.5 && !p.pit) { go(1, N.warn / B); this.emit('damp', ...out(MID, -1.2)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('hush', ...out(MID, -1.2)); } else if (t.st === 2 && !t.at) { go(3, N.rest / B); this.emit('unhush', ...out(MID, -1.2)); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'rhythm') {
      const [hot, , n] = rhythmAt(this.tt, t), plate = (a, b) => (Math.abs(a) < 1.47 && Math.abs(b) < 1.47 ? Math.min(2, (a + 1.47) / 0.98 | 0) * 3 + Math.min(2, (1.47 - b) / 0.98 | 0) : -1); if (n !== t.beat) { t.beat = n; t.foe = 0; if (hot && Math.hypot(dx, dz) < 15) this.emit('thump', x, z, n % 4); }
      if (!hot) return; const q = plate(a, b); if (!t.at && q >= 0 && hot >> q & 1 && p.y < 0.2 && !p.pit && !p.blink) { t.at = 0.55; this.emit('struck', p.x, p.z); this.hurt(N.dmg * B, p.x, p.z, t.k); }
      if (!t.foe) { t.foe = 1; for (const e of [...this.enemies]) if (e.hunt > 0 && !e.y) { const q = plate(...own(e.x - x, e.z - z)); if (q >= 0 && hot >> q & 1) this.hitEnemy(e, N.foe); } } return;
    }
    if (t.k === 'rust') {
      const hit = (q, w) => Math.abs(q - MID) < 2.2 && w > -1.8 && w < 1.8;
      if (!t.st) { if (hit(a, b) && !p.pit) { go(1, N.warn / B); this.emit('spit', ...out(MID, -0.9)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('corrode', ...out(MID, -0.8)); }
      else if (t.st === 2) { if (hit(a, b) && !p.safe && !p.ward && !p.blink && !p.pit) { if (!p.rust) this.emit('rusted', p.x, p.z); p.rust = Math.min(10, Math.max(3, p.rust) + DT * 5 * B); } for (const e of this.enemies) if (e.sh > 0 && hit(...own(e.x - x, e.z - z))) { e.sh -= 70 * DT; if (e.sh <= 0) { e.sh = 0; e.stun = 1.8; this.emit('break', e.x, e.z); } } if (!t.at) go(3, N.rest / B); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'nest') { // yaw: how many loads are gone
      const used = t.yaw || 0; if (!t.st) { if (used < N.loads && away(MID, 0) < 7.5 && !p.ghost && !p.pit && this.enemies.filter((e) => e.k === 'hunter').length < 4 && this.sees(...out(MID, -0.4), p.x, p.z)) { go(1, N.warn / B); this.emit('unseal', ...out(MID, -0.8)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); t.n = 0; t.yaw = used + 1; } else if (t.st === 2) { if (t.n < 3 && t.at < N.up - 0.35 - t.n * 0.4) { const [ex, ez] = out(MID + (t.n - 1) * 0.62, -0.42), e = this.make('hunter', ex, ez); e.yaw = Math.atan2(...spin(t.on, 0, 1)); e.hunt = 14; e.wait = 0.5; this.enemies.push(e); this.emit('hatchling', ex, ez); t.n++; } if (!t.at) { go(3, N.rest / B); this.emit('reseal', ...out(MID, -0.8)); } } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'reverse') { // open for whoever stands in front of it, shut for whoever is behind it
      const q = a - CELL / 2, [ox, oz] = DIRS[t.d], f = this.flow, n = this.m.n, back = here && Math.abs(q) < 3 ? q > 0 : f && f[(t.z + oz) * n + t.x + ox] < f[t.z * n + t.x];
      if (!t.st) { if (back) { go(1, N.warn); this.emit('clack', ...out(2, 0)); } } else if (!back) { if (t.st === 2) this.emit('yield', ...out(2, 0)); go(0, 0); }
      else if (t.st === 1 && !t.at) { if (on(2)) t.at = 0.05; else go(2, 0); }
      else if (t.st === 2 && !t.at && t.slide > 0.6 && here && q > 0 && q < 0.75) { const [wx, wz] = own(p.vx, p.vz); if (wx < -0.05 || p.in.z || p.in.x) { t.at = 1.3; this.emit('barb', ...out(2, b)); this.hurt(N.dmg * B, ...out(2, b), t.k); const [ex, ez] = spin(t.on, t.flip ? -4 : 4, 0); p.vx += ex; p.vz += ez; } } return;
    }
    if (t.k === 'phantom') {
      if (!t.st) { if (away(MID, -1) < 9.5 && !p.pit) { go(1, N.warn / B); this.emit('spoof', ...out(MID, -1)); } }
      else if (t.st === 1 && !t.at) { const c = this.astray(); if (!c) { go(3, N.rest); return; } t.goal = c; go(2, N.up); this.emit('phantom', mid(c.x), mid(c.z), t.i); }
      else if (t.st === 2) { if (!t.at || (t.goal && Math.hypot(mid(t.goal.x) - p.x, mid(t.goal.z) - p.z) < 1.8)) { go(3, N.rest / B); this.emit('fizzle', ...(t.goal ? [mid(t.goal.x), mid(t.goal.z)] : [x, z]), t.i); } } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'shift') { // 0: the far end is shut, 2: the near end. 1 and 3: about to change. Before it moves it makes sure that nobody stands on the line and that the Runner keeps a way
      const close = this.near({ x, z }) <= 9 || away(0, 0) < 9; if (t.at) return;
      if (t.st % 2 === 0) { if (!close) return; go(t.st + 1, N.warn); this.emit('grind', ...out(t.st === 1 ? -2 : 2, 0)); return; }
      const line = t.st === 1 ? -2 : 2, end = t.st === 1 ? t.d + 2 & 3 : t.d; if (on(line)) { t.at = 0.1; return; } go(t.st === 1 ? 2 : 0, this.roomy(t, end) ? N.up : N.up * 0.55); this.emit('risen', ...out(line, 0)); return;
    }
    // the Countdown. yaw: what its clock shows
    if (!t.st) { if (Math.hypot(s, b + 0.6) < 2.5 && !p.pit && !p.ghost) { go(1, N.warn / B); t.sec = 9; this.emit('armed', ...out(MID, -0.6)); } t.yaw = 0; }
    else if (t.st === 1) { t.yaw = t.at; const sec = Math.ceil(t.at); if (sec !== t.sec && sec) { t.sec = sec; this.emit('count', ...out(MID, -0.6), sec); } if (!t.at) { const [ex, ez] = out(MID, -0.2); go(2, N.up); t.yaw = 0; this.emit('detonate', ex, ez); if (Math.abs(p.x - ex) < BLAST && Math.abs(p.z - ez) < BLAST && this.sees(ex, ez, p.x, p.z)) { this.hurt(N.dmg * B, ex, ez, t.k); const d = Math.hypot(p.x - ex, p.z - ez) || 1; if (!p.safe && !p.grip) { p.vx = (p.x - ex) / d * 7; p.vz = (p.z - ez) / d * 7; p.flung = 0.35; } } for (const e of [...this.enemies]) if (Math.abs(e.x - ex) < BLAST && Math.abs(e.z - ez) < BLAST && this.sees(ex, ez, e.x, e.z)) this.hitEnemy(e, N.foe); } }
    else if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0;
  }
  burns(e, t) { if (!e.y) return true; const [, lit] = redAt(this.tt, t), K = ENEMIES[e.k]; return RED.some((h, i) => lit >> i & 1 && h > e.y + (K.low || 0) - 0.05 && h < e.y + K.h + 0.05); }
  gates1() { return this.traps.filter((t) => t.k === 'reverse' && t.hp > 0 && t.side >= 0); }
  roomy(t, end) { // can the Runner still get to every sleeping lock and the exit without passing this Shifting Corridor's shut end?
    const m = this.m, [k, i] = edge(m, t.x, t.z, end), stop = oneWay(this.gates1()), p = this.p, d = distances(m, clamp(cellOf(p.x), 0, m.n - 1), clamp(cellOf(p.z), 0, m.n - 1), (x, z, q) => { const [a, b] = edge(m, x, z, q); return (a === k && b === i) || stop(x, z, q); }); return d[m.exit.z * m.n + m.exit.x] >= 0 && m.nodes.every((c, n) => this.lit[n] || d[c.z * m.n + c.x] >= 0);
  }
  astray() { // a cell a little way off that is further from where the Runner has to go
    const m = this.m, p = this.p, n = m.n, x = clamp(cellOf(p.x), 0, n - 1), z = clamp(cellOf(p.z), 0, n - 1), from = distances(m, x, z), goal = m.nodes.filter((_, i) => !this.lit[i]).sort((a, b) => from[a.z * n + a.x] - from[b.z * n + b.x])[0] || m.exit, f = distances(m, goal.x, goal.z), here = f[z * n + x]; let best = null, most = 0;
    for (let i = 0; i < n * n; i++) if (from[i] >= 3 && from[i] <= 8 && f[i] - here > most) { most = f[i] - here; best = { x: i % n, z: i / n | 0 }; } return best;
  }
  weigh() { // what the Gravity Shifts around the Runner do to them: 1 light, -1 heavy
    const p = this.p; for (const t of this.pulls) { if (!(t.hp > 0) || t.stun > 0) continue; const [m] = gravityAt(this.tt, t); if (!m) continue; const [q, w] = spin(t.on, t.flip ? -MID : MID, -0.1), x = mid(t.x) + q, z = mid(t.z) + w; if (Math.hypot(p.x - x, p.z - z) < PULL && this.sees(x, z, p.x, p.z)) return m; } return 0;
  }
  reflect(x, z, dx, dz, far, y) { // a shot that ends on the glass of a Mirror Hall comes back
    for (const t of this.traps) { if (t.k !== 'mirror' || t.st !== 2 || t.stun > 0 || !(t.hp > 0)) continue; const [a, b] = unspin(t.on, x + dx * far - mid(t.x), z + dz * far - mid(t.z)), s = (t.flip ? -a : a) - MID; if (Math.abs(s) > 1.28 || b > -1.5 || b < -2.1 || y < 0.28 || y > 2.8) continue; const [nx, nz] = spin(t.on, 0, 1), d = dx * nx + dz * nz; if (d > -0.05) continue; const w = far - 0.6; this.dart(x + dx * w, clamp(y, 0.4, 2.6), z + dz * w, dx - 2 * d * nx, dz - 2 * d * nz, 6); this.emit('glance', x + dx * w, z + dz * w, y); return true; } return false;
  }
  // The control traps, in the same space. s: how far the Runner is from the middle of the machine, along the passage.
  control(t, N, x, z, dx, dz, B) {
    const p = this.p, own = (ox, oz) => { const [a, b] = unspin(t.on, ox, oz); return [t.flip ? -a : a, b]; }, out = (a, b) => { const [q, w] = spin(t.on, t.flip ? -a : a, b); return [x + q, z + w]; }, go = (st, at) => { t.st = st; t.at = at; }, [a, b] = own(dx, dz), s = a - MID, over = (r) => Math.abs(s) < r && Math.abs(b) < r;
    if (t.k === 'jammer') {
      const far = Math.hypot(...own(p.x - out(MID, -1.1)[0], p.z - out(MID, -1.1)[1]));
      if (!t.st) { if (far < JAM - 1 && !p.pit) { go(1, N.warn / B); this.emit('tune', ...out(MID, -1.1)); } } else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('jam', ...out(MID, -1.1)); } else if (t.st === 2 && !t.at) { go(3, N.rest / B); this.emit('unjam', ...out(MID, -1.1)); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'tether') {
      const by = Math.abs(b) < 1.4 && Math.abs(a) < 2, was = t.was; t.was = by ? Math.sign(s) || 1 : 0;
      if (!t.st) {
        if (by && p.y < 0.6 && (Math.abs(s) < 0.2 || (was && was !== t.was)) && !p.blink && !p.ghost && !p.pit && !p.safe && !p.firm && !p.grip) { go(2, N.up); t.grab = 1; p.pull = null; this.emit('tie', p.x, p.z); return; }
        const e = this.enemies.find((e) => { if (!(e.hunt > 0) || e.y || e.stun > 0) return false; const [q, w] = own(e.x - x, e.z - z); return Math.abs(q - MID) < 0.25 && Math.abs(w) < 1.6; }); if (e) { e.stun = 2.5; e.wind = e.go = 0; go(3, N.rest); this.emit('snare', e.x, e.z); }
      } else if (t.st === 2 && t.grab) { const [cx, cz] = out(MID, 0), ox = p.x - cx, oz = p.z - cz, r = Math.hypot(ox, oz), ux = ox / (r || 1), uz = oz / (r || 1); if (r > 1.6) { p.vx -= ux * (r - 1.6) * 130 * DT; p.vz -= uz * (r - 1.6) * 130 * DT; } if (r > 2.2) { p.x = cx + ux * 2.2; p.z = cz + uz * 2.2; const v = p.vx * ux + p.vz * uz; if (v > 0) { p.vx -= ux * v; p.vz -= uz * v; } this.bump(p, 0.36, false); } }
      else if (!t.at) t.st = 0; return;
    }
    if (t.k === 'stasis') {
      const inside = () => this.enemies.filter((e) => { const [q, w] = own(e.x - x, e.z - z); return e.hunt > 0 && !e.y && Math.abs(q - MID) < 0.9 && Math.abs(w) < 0.9; }), open = !p.pit && !p.ghost && !p.blink && !p.firm && !p.safe && !p.grip;
      if (!t.st) { if ((over(0.95) && p.y < 0.5 && open) || inside().some((e) => !e.stun && this.near(e) < 4)) { go(1, N.warn / B); this.emit('hatch', ...out(MID, 0)); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('encase', ...out(MID, 0)); for (const e of inside()) { e.stun = Math.max(e.stun, N.hold); e.wind = e.go = 0; t.at = N.hold; } if (over(0.95) && p.y < 1.1 && open) { p.grip = N.hold; p.cage = t.grab = 1; t.at = N.hold + 1; p.y = p.vy = 0; p.pull = null; [p.x, p.z] = out(MID + clamp(s, -0.4, 0.4), clamp(b, -0.4, 0.4)); } }
      else if (t.st === 2 && !t.at) { if (!t.grab) go(3, N.rest / B); } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'lockdown') { // like the Blind Wall it never drops on anyone, and it can be opened by hand from both sides
      const q = a - CELL / 2, here = Math.abs(b) < 1.8; if (t.st !== 2) t.pry = 0;
      if (!t.st) { if (here && Math.abs(q) < 3 && !p.pit) { go(1, N.warn / B); this.emit('alert', ...out(2, 0)); } }
      else if (t.st === 1 && !t.at) { if ([p, ...this.enemies].some((o) => { const [q, w] = own(o.x - x, o.z - z); return Math.abs(w) < 1.9 && Math.abs(q - CELL / 2) < 0.85; })) { t.at = 0.05; return; } go(2, N.up); t.hit = t.pry = 0; }
      else if (t.st === 2) { if (!t.hit && t.slide >= 1) { t.hit = 1; this.emit('locked', ...out(2, 0)); } const can = t.hit && here && Math.abs(q) < 1.9; t.pry = can && p.in.use ? t.pry + DT : Math.max(0, t.pry - DT * 3); if (t.pry >= N.pry || !t.at) { this.emit(t.pry >= N.pry ? 'released' : 'lift', ...out(2, 0)); go(3, N.rest); } } else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    if (t.k === 'siren') {
      const [ex, ez] = out(MID, -0.35);
      if (!t.st) { if (Math.hypot(p.x - ex, p.z - ez) < CELL * 2.2 && !p.ghost && !p.pit && this.sees(ex, ez, p.x, p.z)) { go(1, N.warn / B); this.emit('sight', ex, ez); } }
      else if (t.st === 1 && !t.at) { go(2, N.up); this.emit('siren', ex, ez); for (const e of this.enemies) if (this.near(e) >= 0 && this.near(e) < 13) e.hunt = Math.max(e.hunt, 14); }
      else if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0; return;
    }
    const on = over(0.85); // the Recall: a pad can't send anyone again before both have rested and the Runner has stepped off
    if (t.st === 3) { if (!t.at && !over(1.2)) t.st = 0; return; } if (!on || p.y > 0.25 || p.pit || p.ghost || p.grip || p.safe) { t.st = 0; return; } if (!t.st) { go(1, N.warn / B); this.emit('kindle', ...out(MID, 0)); } else if (!t.at) this.recall(t, N);
  }
  recall(t, N) {
    const p = this.p, from = distances(this.m, t.x, t.z), mate = this.traps.find((q) => q.k === 'recall' && q !== t && q.hp > 0 && !(q.stun > 0) && q.side >= 0 && from[q.z * this.m.n + q.x] >= 0), b = this.back; this.emit('recall', p.x, p.z, mate ? 1 : 0); t.st = 3; t.at = N.rest;
    this.back = mate ? { x: mate.x, z: mate.z } : this.m.start; this.toStart(); this.back = b; p.pull = null; p.blink = 0; if (mate) { mate.st = 3; mate.at = N.rest; const [q, w] = spin(mate.on, mate.flip ? -MID : MID, 0); p.x += q; p.z += w; p.safe = 1.2; } this.emit('arrive', p.x, p.z);
  }
  echo(q) { // the figure runs at the Runner as long as it sees them
    const p = this.p, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1, v = 4.6; if (q.life <= 0) { this.emit('fade', q.x, q.z); return; }
    if (this.sees(q.x, q.z, p.x, p.z) && !p.ghost) { q.vx = dx / d * v; q.vz = dz / d * v; } const ox = q.x, oz = q.z; q.x += q.vx * DT; q.z += q.vz * DT; this.bump(q, 0.3, true); q.went += Math.hypot(q.x - ox, q.z - oz); if (q.went > 0.95) { q.went = 0; this.emit('estep', q.x, q.z); }
    if (d < 0.8 && !p.pit && !p.blink) { q.life = 0; this.emit('echoed', p.x, p.z); this.chill(0.6); for (const e of this.enemies) { const n = this.flow[cellOf(e.z) * this.m.n + cellOf(e.x)]; if (n >= 0 && n < 11) e.hunt = Math.max(e.hunt, 10); } }
  }

  // The floor traps. a: how far the Runner is from the middle across the passage, l: along it.
  floor(t, N, x, z, a, l, d, B) {
    const p = this.p, [A, L] = N.foot, over = Math.abs(a) < A && Math.abs(l) < L, down = p.y < 0.2 && !p.pit, near = () => this.enemies.filter((e) => e.hunt > 0 && !e.y && Math.abs(t.d % 2 ? e.z - z : e.x - x) < A && Math.abs(t.d % 2 ? e.x - x : e.z - z) < L);
    if (t.k === 'flame') { const [m, s] = heatAt(this.tt, t), was = t.was; t.was = m; if (m !== was && d < 26) { if (m === 1) this.emit('heat', x, z); if (m === 2) this.emit('flame', x, z); } if (m === 2 && was !== 2) for (const g of this.traps) if (g.k === 'gas' && Math.abs(g.x - t.x) + Math.abs(g.z - t.z) === 1 && this.sees(x, z, mid(g.x), mid(g.z))) this.ignite(g); if (m === 2 && !t.at) { t.at = 0.25; if (over && p.y < 0.45 && !p.pit) this.hurt(N.dmg * B, x, z, 'flame'); this.caught(x, z, 1.15, N.foe); } return; }
    if (t.k === 'tar') { if (over && p.y < 0.1 && !p.pit && !p.firm && !p.blink) { if (!p.tar) this.emit('tar', p.x, p.z); p.tar = N.up; } return; }
    if ((t.k === 'drop' || t.k === 'ghostwalk') && !over && !p.y && d < 2.6 && Math.abs(l) > L) t.from = [p.x, p.z];
    if (t.k === 'ghostwalk') {
      const at = ghostAt(this.tt, t), was = t.was || at; t.was = at; if (d < 20) { if (at[0] === 1 && was[0] === 0) this.emit('glitch', x, z); if (at[0] === 2 && was[0] === 1) this.emit('melt', x, z); if (at[3] === 0 && was[3] === 2) this.emit('restore', x, z); }
      if (over && !p.y && !p.blink && !p.pit && at[ghostUnder(t, l)] === 2) { p.pit = t.i + 1; p.vy = -1; p.grip = 0; this.emit('fall', p.x, p.z); }
      for (const e of near()) if (!t.at && at[ghostUnder(t, t.d % 2 ? e.x - x : e.z - z)] === 2) { t.at = 0.5; this.hitEnemy(e, N.foe); } return;
    }
    const go = (st, at) => { t.st = st; t.at = at; };
    if (!t.st) { if ((over && down) || (t.k !== 'vise' && t.k !== 'kick' && near().some((e) => this.near(e) < 4))) { go(1, N.warn / B); this.emit({ spikes: 'click', drop: 'creak', vise: 'ratchet', kick: 'lever' }[t.k], x, z); } return; }
    if (t.st === 1 && !t.at) {
      go(2, N.up); this.emit({ spikes: 'spikes', drop: 'drop', vise: 'vise', kick: 'kick' }[t.k], x, z); const foes = near();
      if (t.k === 'spikes' && over && p.y < 0.9) this.hurt(N.dmg * B, x, z, 'spikes');
      if (t.k === 'vise' && over && p.y < 1.1 && !p.blink && !p.safe) { this.hurt(N.dmg * B, x, z, 'vise'); if (!p.firm && this.state === 'run' && Math.abs(p.x - x) < 2 && Math.abs(p.z - z) < 2) { p.grip = N.hold; t.grab = 1; t.at = N.hold + 1; p.y = p.vy = 0; if (t.d % 2) p.z = z; else p.x = x; this.emit('grab', p.x, p.z); } }
      if (t.k === 'kick') { const [ax, az] = DIRS[t.d]; if (over && down && !p.safe && !p.grip) { p.vx = ax * N.push; p.vz = az * N.push; p.vy = N.lift; p.y = 0.02; p.flung = 0.7; p.pull = null; this.emit('flung', p.x, p.z); this.hurt(N.dmg * B, x - ax, z - az, 'kick'); } for (const e of foes) { e.kx = ax * 13; e.kz = az * 13; e.stun = Math.max(e.stun, 1); } }
      for (const e of foes) { if (t.k === 'vise') e.stun = Math.max(e.stun, 1.5); this.hitEnemy(e, N.foe); }
    }
    if (t.k === 'drop' && t.st === 2 && over && !p.y && !p.blink && !p.pit) { p.pit = t.i + 1; p.vy = -1; p.grip = 0; this.emit('fall', p.x, p.z); }
    if (t.k === 'spikes' && t.st === 2 && over && p.y < 0.6 && t.at > 0.9) this.chill(0.3);
    if (t.st === 2 && !t.at) go(3, N.rest / B); else if (t.st === 3 && !t.at) t.st = 0;
  }

  think(e) { // the little Hunters out of a Nest: straight at the Runner, a bite, a hop back
    const p = this.prey, K = ENEMIES[e.k], dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 0.01, to = Math.atan2(dx, dz); e.hurt = Math.max(0, e.hurt - DT); e.wait = Math.max(0, e.wait - DT);
    if (e.stun > 0) { e.stun = Math.max(0, e.stun - DT); e.go = 0; e.y = Math.max(0, e.y - DT * 5); return; } if (e.go > 0) { e.go -= DT; e.x += e.vx * DT; e.z += e.vz * DT; e.walk += Math.hypot(e.vx, e.vz) * DT; this.bump(e, K.r, true); this.apart(e, K); if (e.go <= 0) e.go = e.act = 0; return; }
    const sight = this.sees(e.x, e.z, p.x, p.z, 22) && p.safe <= 0 && !(p.ghost > 0); e.hunt = sight ? 7 : Math.max(0, e.hunt - DT); let tx = 0, tz = 0, v = 0;
    if (e.wind > 0) { e.yaw += turn(e.yaw, to) * Math.min(1, DT * 5); if ((e.wind -= DT) <= 0) { e.wind = 0; e.wait = K.wait; this.emit('strike', e.x, e.z, e.k); if (d < K.range + 0.35 && sight && p.y < 1.3 && Math.cos(turn(e.yaw, to)) > 0.3) this.harm(K.dmg, e.x, e.z, e.k); const s = this.r() < 0.5 ? 1 : -1; e.act = 3; e.go = 0.26; e.vx = (-dx + dz * s * 0.8) / d * 5.5; e.vz = (-dz - dx * s * 0.8) / d * 5.5; } return; }
    if (e.hunt > 0) {
      if (sight && !e.wait && d < K.range) { e.act = 1; e.wind = K.wind; this.emit('wind', e.x, e.z, e.k); return; }
      if (sight && this.clear(e, p, K.r)) { tx = dx / d; tz = dz / d; v = d > K.range * 0.7 ? K.speed : 0; } else { const q = this.next(e); if (q) { tx = q[0] - e.x; tz = q[1] - e.z; v = K.speed; } }
    }
    for (const q of this.enemies) if (q !== e) { const ox = e.x - q.x, oz = e.z - q.z, o = Math.hypot(ox, oz), r = K.r + ENEMIES[q.k].r; if (o < r && o > 0.001) { e.x += ox / o * (r - o) * 0.2; e.z += oz / o * (r - o) * 0.2; } }
    if (v) { const l = Math.hypot(tx, tz) || 1; e.x += tx / l * v * DT; e.z += tz / l * v * DT; e.walk += v * DT; e.yaw += turn(e.yaw, Math.atan2(tx, tz)) * Math.min(1, DT * 9); }
    this.apart(e, K); this.bump(e, K.r, true);
  }
  apart(e, K) { const p = this.prey, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), near = K.near || K.r + 0.4; if (d < near && d > 0.01) { e.x -= dx / d * (near - d); e.z -= dz / d * (near - d); } }
  clear(e, p, r) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1, ox = -dz / d * r, oz = dx / d * r; return this.sees(e.x + ox, e.z + oz, p.x + ox, p.z + oz) && this.sees(e.x - ox, e.z - oz, p.x - ox, p.z - oz); }
  next(e, flow = this.flow, no = null) { // the middle of the next cell on the way
    const n = this.m.n, cx = cellOf(e.x), cz = cellOf(e.z); if (!inside(this.m, cx, cz)) return null; const here = flow[cz * n + cx]; if (here <= 0) return here < 0 ? null : flow === this.flow ? [this.prey.x, this.prey.z] : [mid(cx), mid(cz)];
    for (let d = 0; d < 4; d++) { const x = cx + DIRS[d][0], z = cz + DIRS[d][1]; if (inside(this.m, x, z) && !wallAt(this.m, cx, cz, d) && flow[z * n + x] === here - 1 && !no?.(cx, cz, d)) { const [k, i] = edge(this.m, cx, cz, d); if (this.shut(k, i, true)) return [mid(cx), mid(cz)]; // wait at a closed gate
      const ax = DIRS[d][0], az = DIRS[d][1], side = ax ? e.z - mid(cz) : e.x - mid(cx); return Math.abs(side) > 0.9 ? [mid(cx) + ax, mid(cz) + az] : [mid(x), mid(z)]; } }
    return null;
  }

  // ---------- for the people watching ----------
  save() {
    const r = (v) => Math.round(v * 100) / 100, p = this.p;
    return { t: r(this.t), l: r(this.left), p: [r(p.x), r(p.y), r(p.z), r(p.yaw), r(p.pitch), Math.ceil(p.hp), p.lives, p.w, p.reload > 0 ? 1 : 0, r(p.hold), r(p.charge), r(p.beam), r(p.blink), r(p.guard), r(p.ghost), r(p.mend), r(p.drone), r(p.ward), r(p.surge), r(p.focus), r(p.lb), r(p.hot), p.act, r(p.at), p.n, r(p.draw), p.away + (p.alt ? 2 : 0) + (p.pull ? 4 : 0), r(p.parry), r(p.tar), r(p.grip), r(p.drive), r(p.deflect), r(p.link), Math.ceil(p.shell)], c: p.powers.map((k) => Math.floor(this.ready(k) * 20) / 20), f: this.flying.map((b) => [b.id, FLYING.indexOf(b.k), r(b.x), r(b.y), r(b.z), r(Math.atan2(b.dx, b.dz)), b.back + (b.through ? 2 : 0) + (b.held ? 4 : 0)]), m: p.marks, a: this.spells.map((q) => [q.id, SPELLS.indexOf(q.k), r(q.x), r(q.z), r(q.life), r(Math.atan2(q.vx || 0, q.vz || 0))]), e: this.enemies.map((e) => [e.id, Object.keys(ENEMIES).indexOf(e.k), r(e.x), r(e.z), r(e.yaw), Math.ceil(e.hp), r(e.wind), r(e.stun), e.hunt > 0 ? 1 : e.o === 3 && !e.mood ? -1 : 0, r(e.y), e.act, r(e.go), Math.ceil(e.sh), e.mood, e.cast, r(e.at), r(e.ax), r(e.az), r(e.dir), r(e.n), e.link || 0, r(e.hail || 0), r(e.open || 0)]), w: this.seals.map((q) => [q.id, +q.key.slice(2), q.side, r(q.x), r(q.z), Math.ceil(q.hp), r(q.life), q.owner]), y: this.witness ? [r(this.witness.x), r(this.witness.z), r(this.witness.life)] : 0,
      q: this.traps.filter((t) => t.st || t.seen || t.stun || t.yaw || t.lag || (TOUGH[t.k] && t.hp < TOUGH[t.k])).map((t) => [t.i, r(t.st), r(t.seen), r(t.stun), Math.ceil(t.hp), r(t.yaw || 0), r(t.lag || 0)]), b: this.bolts.map((b) => [b.id, r(b.x), r(b.y), r(b.z), b.mine || 0, b.arrow || 0]),
      i: this.items.map((q) => (q.got ? 1 : 0)).join(''), d: this.drops.map((q) => [q.k === 'health' ? 1 : 0, r(q.x), r(q.z)]), s: [this.lit, this.sealed, this.read].map((a) => a.map(Number)), o: [+this.open, +this.exit.on, this.exit.n, r(this.exit.way), this.exit.read], k: [r(this.dark), r(this.frenzy), this.kills, r(this.over), r(this.tt), r(this.p.rust)] };
  }
  load(s) { // positions glide towards these in the view
    const ok = (a, l) => Array.isArray(a) && a.length === l && a.every(Number.isFinite); if (!s || !Number.isFinite(s.t) || !ok(s.p, 34) || !Array.isArray(s.e) || s.e.length > 120 || !s.e.every((a) => ok(a, 23))) return false;
    const p = this.p; if (Math.abs(this.t - s.t) > 0.25) this.t = s.t; else this.t += (s.t - this.t) * 0.1; this.left = +s.l || 0; [p.nx, p.y, p.nz, p.nyaw, p.pitch, p.hp, p.lives, p.w, p.reload, p.hold, p.charge, p.beam, p.blink, p.guard, p.ghost, p.mend, p.drone, p.ward, p.surge, p.focus, p.lb, p.hot, p.act, p.at, p.n, p.draw, p.away, p.parry, p.tar, p.grip, p.drive, p.deflect, p.link, p.shell] = s.p; this.cells = [0, 1, 2].map((n) => clamp(+s.c?.[n] || 0, 0, 1)); if (!WEAPONS[p.w]) p.w = 0; p.alt = p.away >> 1 & 1; p.pull = p.away >> 2 & 1 ? {} : null; p.away &= 1; p.marks = Array.isArray(s.m) ? s.m.slice(0, 3).filter(Number.isFinite) : [];
    const sent = new Map(this.flying.map((b) => [b.id, b])); this.flying = (Array.isArray(s.f) ? s.f : []).slice(0, 12).filter((a) => ok(a, 7) && FLYING[a[1]]).map(([id, k, x, y, z, dir, how]) => Object.assign(sent.get(id) || { id, x, y, z }, { k: FLYING[k], nx: x, ny: y, nz: z, dx: Math.sin(dir), dz: Math.cos(dir), back: how & 1, through: how >> 1 & 1, held: how >> 2 & 1 })); if (Math.hypot(p.nx - p.x, p.nz - p.z) > 6) { p.x = p.nx; p.z = p.nz; }
    const old = new Map(this.enemies.map((e) => [e.id, e])); this.enemies = s.e.map(([id, k, x, z, yaw, hp, wind, stun, hunt, y, act, go, sh, mood, cast, at, ax, az, dir, n, link, hail, open]) => { const e = old.get(id) || { id, k: Object.keys(ENEMIES)[k] || 'skitter', x, y, z, yaw, walk: 0, hurt: 0, at: 0, cast: 0 }; if (hp < e.hp) e.hurt = 0.12; if (e.cast === cast && act && Math.abs(e.at - at) < 0.2) at = Math.max(at, e.at); return Object.assign(e, { nx: x, ny: y, nz: z, nyaw: yaw, hp, wind, stun, hunt, act, go, sh, mood, cast, at, ax, az, dir, n, link, hail, open }); });
    this.seals = (Array.isArray(s.w) ? s.w : []).slice(0, 12).filter((a) => ok(a, 8)).map(([id, i, side, x, z, hp, life, owner]) => ({ id, key: `${side ? 'v' : 'h'},${i}`, side, x, z, hp, life, owner })); this.witness = ok(s.y, 3) ? { x: s.y[0], z: s.y[1], life: s.y[2] } : null;
    const live = new Map((s.q || []).map((a) => [a[0], a])); for (const t of this.traps) { const a = live.get(t.i) || [0, 0, 0, 0, TOUGH[t.k] || 1, t.yaw || 0, 0]; [, t.st, t.seen, t.stun, t.hp, t.yaw] = a; t.lag = +a[6] || 0; }
    const flying = new Map(this.bolts.map((b) => [b.id, b])); this.bolts = (s.b || []).slice(0, 80).filter((a) => ok(a, 6)).map(([id, x, y, z, mine, arrow]) => Object.assign(flying.get(id) || { id, x, y, z, mine, arrow }, { nx: x, ny: y, nz: z }));
    const cast = new Map(this.spells.map((q) => [q.id, q])); this.spells = (Array.isArray(s.a) ? s.a : []).slice(0, 20).filter((a) => ok(a, 6) && SPELLS[a[1]]).map(([id, k, x, z, life, dir]) => Object.assign(cast.get(id) || { id, x, z }, { k: SPELLS[k], nx: x, nz: z, life, dir }));
    this.items.forEach((q, i) => { q.got = s.i?.[i] === '1'; }); this.drops = (s.d || []).slice(0, 60).filter((a) => ok(a, 3)).map(([k, x, z]) => ({ k: k ? 'health' : 'ammo', x, z }));
    if (Array.isArray(s.s)) { this.lit = [0, 1, 2].map((i) => !!s.s[0]?.[i]); this.sealed = [0, 1, 2].map((i) => !!s.s[1]?.[i]); this.read = [0, 1, 2].map((i) => clamp(s.s[2]?.[i] | 0, 0, 4)); } if (ok(s.o, 5)) { this.exit.read = clamp(s.o[4] | 0, 0, 3); this.open = !!s.o[0]; this.exit.on = !!s.o[1]; this.exit.n = clamp(s.o[2] | 0, 0, EXIT.bars); if (Math.abs(s.o[3] - this.exit.way) > 0.2) this.exit.way = s.o[3]; } const [dark, frenzy, kills, over, tt, rust] = Array.from({ length: 6 }, (_, i) => +s.k?.[i] || 0); p.rust = rust; Object.assign(this, { dark, frenzy, kills, over }); this.tt += Math.abs(tt - this.tt) > 0.25 ? tt - this.tt : (tt - this.tt) * 0.2; return true;
  }
  adopt() { // the computer that ran this round is gone: go on from the last message
    const p = this.p, n = this.m.n; if (p.nx !== undefined) { p.x = p.nx; p.z = p.nz; p.yaw = p.nyaw; delete p.nx; } Object.assign(p, { in: {}, keys: {}, y: 0, vx: 0, vz: 0, vy: 0, grip: 0, pit: 0, flung: 0, pull: null, away: 0, act: 0, draw: 0, lb: 0, focus: 0, marks: [], past: [], hold: 0, safe: Math.max(p.safe || 0, 1.5) });
    p.powers.forEach((k, i) => { const v = this.cells?.[i] ?? 1; if (k === 'beam') p.fuel = v; else p.wait[k] = (1 - v) * POWERS[k].wait; }); p.beam = p.charge = 0;
    this.enemies = this.enemies.filter((e) => ENEMIES[e.k] && e.hp > 0).map((e) => { const q = this.make(e.k, e.nx ?? e.x, e.nz ?? e.z), b = this.born.get(e.id); return Object.assign(q, b, { id: e.id, y: e.ny ?? e.y, yaw: e.nyaw ?? e.yaw, hp: e.hp, sh: e.sh, stun: Math.max(e.stun, 0.4), hunt: e.hunt > 0 ? 5 : 0, known: e.hunt > 0 ? 5 : 0, mood: e.hunt > 0 ? 3 : 0, lx: p.x, lz: p.z, walk: e.walk || 0 }); });
    this.bolts = []; this.flying = []; this.spells = []; this.waves = []; this.nextId = Math.max(0, ...this.enemies.map((e) => e.id), ...this.seals.map((q) => q.id)) + 500; this.lit.forEach((v, i) => { if (v) this.litAt[i] = this.t - 30; }); this.auto = [0, 0, 0]; this.at = -1; this.state = 'run'; this.events = [];
    const last = this.exit.on ? this.m.exit : this.m.nodes.filter((_, i) => this.lit[i]).sort((a, b) => Math.hypot(mid(a.x) - p.x, mid(a.z) - p.z) - Math.hypot(mid(b.x) - p.x, mid(b.z) - p.z))[0] || this.m.start; this.back = { x: last.x, z: last.z }; if (!p.guns.includes(p.w)) p.w = p.guns[0]; this.prey = p; this.flow = distances(this.m, clamp(cellOf(p.x), 0, n - 1), clamp(cellOf(p.z), 0, n - 1)); this.fed = false; return this;
  }
  glide(dt, k = 1 - Math.exp(-14 * dt)) { // move everything between two messages; k is how much of the way
    const p = this.p; this.t += dt; const rate = dt * (this.over > 0 ? 1.7 : 1); this.tt += rate; if (this.still > 0) for (const t of this.traps) if (this.slowed(mid(t.x), mid(t.z))) t.lag = (t.lag || 0) + rate * 0.75; if (p.nx !== undefined) { const ox = p.x, oz = p.z; p.x += (p.nx - p.x) * k; p.z += (p.nz - p.z) * k; p.yaw += turn(p.yaw, p.nyaw) * k; if (dt > 0) { p.vx = (p.x - ox) / dt; p.vz = (p.z - oz) / dt; } }
    if (this.exit.n === EXIT.bars) this.exit.way += dt;
    for (const e of this.enemies) { const ox = e.x, oz = e.z; e.hurt = Math.max(0, e.hurt - dt); if (e.act) e.at += dt * (this.slowed(e.x, e.z) ? 0.25 : 1); if (Math.hypot(e.nx - e.x, e.nz - e.z) > 5) { e.x = e.nx; e.z = e.nz; } e.x += (e.nx - e.x) * k; e.z += (e.nz - e.z) * k; e.y += (e.ny - e.y) * k; e.yaw += turn(e.yaw, e.nyaw) * k; e.walk += Math.hypot(e.x - ox, e.z - oz); }
    for (const q of this.spells) { q.x += (q.nx - q.x) * k; q.z += (q.nz - q.z) * k; q.life -= dt; }
    if (p.act) p.at += dt; for (const b of this.flying) { b.x += (b.nx - b.x) * k; b.y += (b.ny - b.y) * k; b.z += (b.nz - b.z) * k; }
    for (const b of this.bolts) { b.x += (b.nx - b.x) * k; b.y += (b.ny - b.y) * k; b.z += (b.nz - b.z) * k; }
  }
}

// The demonstration: a straight passage with a Redline, a turn the Oracle has to call, and a second Redline in another pattern.
export function corridor() {
  const m = empty(9); m.h.fill(1); m.v.fill(1); let x = 3, z = 8; const go = (d, n) => { for (; n--;) { const [k, i] = edge(m, x, z, d); m[k][i] = 0; x += DIRS[d][0]; z += DIRS[d][1]; } }; go(0, 6); go(3, 2); go(1, 5); go(0, 2);
  return Object.assign(m, { start: { x: 3, z: 8 }, exit: { x: 6, z: 0, d: 0 }, nodes: [{ x: 0, z: 0 }, { x: 8, z: 0 }, { x: 8, z: 8 }], things: [{ k: 'redline', x: 3, z: 6, d: 0 }, { k: 'skitter', x: 3, z: 3, d: 2, o: 3 }, { k: 'spikes', x: 2, z: 2, d: 0 }, { k: 'mine', x: 1, z: 2, d: 0 }, { k: 'redline', x: 5, z: 2, d: 1 }], decor: [['Portal', 3, 7.5, 0], ['Portal', 3, 4.5, 0], ['Rib', 3, 5, 0], ['Rib', 3, 3, 0], ['Portal', 3.5, 2, 1], ['Portal', 6, 0.5, 0]] });
}

// A computer Runner for the tests: walks to each lock, shoots what it sees, jumps lasers it runs into.
export function bot(sim) {
  const p = sim.p, m = sim.m, i = { x: 0, z: 0 }; const wish = sim.wish !== undefined && !sim.lit[sim.wish] ? sim.wish : -1, todo = wish >= 0 ? wish : m.nodes.findIndex((_, q) => !sim.lit[q]), goal = todo >= 0 ? m.nodes[todo] : m.exit, key = todo + ',' + sim.open;
  if (sim.botKey !== key) { sim.botKey = key; sim.botFlow = distances(m, goal.x, goal.z, against(sim.gates1())); }
  let foe = null, best = 14; for (const e of sim.enemies) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < best && sim.sees(p.x, p.z, e.x, e.z)) { best = d; foe = e; } }
  let look = null, walk = null; const here = sim.botFlow[cellOf(p.z) * m.n + cellOf(p.x)];
  if (here > 0) walk = sim.next(p, sim.botFlow, oneWay(sim.gates1())); else if (todo >= 0) { i.use = true; const g = [mid(goal.x), mid(goal.z)]; if (Math.hypot(g[0] - p.x, g[1] - p.z) > 1.6) walk = g; } else if (sim.open) walk = [sim.gap.x + sim.gap.dx * 7, sim.gap.z + sim.gap.dz * 7]; else if (!sim.exit.on) { i.use = true; if (Math.hypot(sim.gap.at[0] - p.x, sim.gap.at[1] - p.z) > 1.1) walk = sim.gap.at; }
  if (foe) { const K = ENEMIES[foe.k]; look = Math.atan2(p.x - foe.x, p.z - foe.z); const wk = weakSeen(foe, p.x, p.z) && weakOf(foe), y = wk ? wk[1] : ((K.low || 0) + K.h) / 2 + (foe.y || 0); p.pitch = Math.atan2(y - 1.62, best); const [g0, g1] = p.guns; i.w = best < 6 ? g1 : g0; if (!p.ammo[i.w][0] && !p.ammo[i.w][1]) i.w = i.w === g0 ? g1 : g0; if (best < 2.4) i.slash = true; if (best < 9 && Math.abs(turn(p.yaw, look)) < 0.3) i.beam = true; if (sim.enemies.filter((e) => e.hunt > 0 && Math.hypot(e.x - p.x, e.z - p.z) < 7).length > 2) for (const k of ['still', 'wave', 'hole', 'ghost', 'decoy', 'guard']) i[k] = true; for (const k of ['chain', 'swarm', 'drone']) i[k] = true; if (ENEMIES[foe.k].dmg && (foe.act === 2 && best < 1.9 || best < 3.2 && foe.wind > 0 && foe.wind < 0.15) || sim.bolts.some((b) => { const x = p.x - b.x, z = p.z - b.z, d = Math.hypot(x, z) || 1, on = (x * b.vx + z * b.vz) / b.s; return !b.mine && d < b.s * 0.25 && on > 0 && Math.sqrt(Math.max(0, d * d - on * on)) < 0.5 && (Math.sin(p.yaw) * x + Math.cos(p.yaw) * z) / d > 0.3; })) i.deflect = true; if (p.hp < 35) i.rewind = true; }
  else if (walk) look = Math.atan2(p.x - walk[0], p.z - walk[1]);
  if (look !== null) p.yaw += clamp(turn(p.yaw, look), -0.09, 0.09); if (foe) i.fire = Math.abs(turn(p.yaw, look)) < 0.08 && (sim.t * 60 | 0) % 8 !== 0; const W = WEAPONS[p.w]; if (foe && W.relic) { if (p.w === THREAD) i.fire = p.draw < 1 && Math.abs(turn(p.yaw, look)) < 0.3; if (W.close) { i.fire = best < W.close + 0.5; if (best > W.close * 0.8) i.z = -1; } if (p.w !== THREAD && !p.sec[p.w]) i.aim = W.close ? best < 4 : (sim.t * 2 | 0) % 2 === 0; if (p.w === SPLITTER) i.slash = foe.wind > 0 && foe.wind < 0.12; }
  if (walk && !(foe && best < 9 && ENEMIES[foe.k].speed > 2.5)) { const a = Math.atan2(walk[0] - p.x, walk[1] - p.z), rel = a - p.yaw; i.x = Math.sin(rel); i.z = Math.cos(rel); } else if (foe && best < 4 && !W.close) { i.z = 1; }
  if (p.hp < 70) i.mend = true; if (walk && here > 6) i.drive = i.sonar = true; if (jammed(sim)) i.link = true; if (sim.traps.some((t) => ELECTRIC.includes(t.k) && t.hp > 0 && !t.stun && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 5)) i.emp = true;
  const near = sim.traps.find((t) => ['laser', 'sweep', 'mine', 'spikes'].includes(t.k) && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 1.5); if (near) i.jump = (sim.t * 60 | 0) % 40 < 4;
  if (p.grip > 0) i.jump = (sim.t * 60 | 0) % 10 < 5;
  if (walk && sim.traps.some((t) => { if (!(t.k === 'drop' && t.st === 2 || t.k === 'ghostwalk' && ghostAt(sim.tt, t).some(Boolean) || t.k === 'crusher' && (t.st === 1 || t.st === 2)) || !(t.hp > 0)) return false; const [q, w] = t.d % 2 ? [p.x - mid(t.x), walk[0] - p.x] : [p.z - mid(t.z), walk[1] - p.z]; return Math.abs(q) > 1.1 && Math.abs(q) < 2 && Math.hypot(mid(t.x) - p.x, mid(t.z) - p.z) < 2.6 && -q * w > 0; })) i.x = i.z = 0;
  const red = walk && sim.traps.find((t) => { if (t.k !== 'redline' || !(t.hp > 0) || t.stun > 0) return false; const q = t.d % 2 ? p.x - mid(t.x) : p.z - mid(t.z), side = t.d % 2 ? p.z - mid(t.z) : p.x - mid(t.x), ahead = -q * ((t.d % 2 ? walk[0] - p.x : walk[1] - p.z) || 0) > 0; return Math.abs(side) < 2 && Math.abs(q) > 0.5 && Math.abs(q) < 1.9 && ahead; }); if (red) { const [on, , at] = redAt(sim.tt, red); if (on !== 0 || at > 0.9) i.x = i.z = 0; }
  if (!foe && p.ammo[p.w][0] < WEAPONS[p.w].mag * 0.5) i.reload = true;
  if (!foe && sim.t < (sim.waitTill || 0)) i.x = i.z = 0; // the Oracle said stop
  return i;
}
