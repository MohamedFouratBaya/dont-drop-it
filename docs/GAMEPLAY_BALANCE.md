# Gameplay balance

| Thing | Values |
| --- | --- |
| Lance pulse | 18 damage, one every 0.19 s, 24 charge, 0.5 degrees of spread |
| Lance beam | Charges for 0.65 s, uses charge while on. Running empty overheats it for 1.4 s |
| Lance recharge | 11 charge a second, 7 while overheated |
| Switchback (120 coins) | 35 on the way out and again on the way back. Second: marks up to 3 enemies and bounces between them, ready after 6 s |
| Breach (240 coins) | 85 a punch, one every 0.82 s. Second: ground slam, stuns and jams traps, ready after 9 s |
| Thread (200 coins) | Up to 75 at full draw (0.85 s). Second: goes through everyone in line, ready after 7 s |
| Splitter (free) | 45, 45, 70 in a row. Second: flying cut, ready after 6 s. The blade key parries |
| Anchor (160 coins) | 25. Second: pulls small enemies, or the Runner to a wall mount, ready after 5 s |
| Changing weapon | Waits for the end of an attack, then takes about 0.3 s. Waiting times go on while a weapon is put away |
| Ready-made sets | Speedrunner, Destroyer, Strategist, Trickster. They only equip what is owned |
| Redline | 7 s cycle: 1 s warning, 4 s burning, 0.4 s cooling, 1.6 s resting. Three patterns, picked by position |
| Redline beams | At 0.42, 1.02 and 1.62 m, 26 damage |
| Redline cost | 3 trap points. Needs a wall on both sides |
| Fuse | 36 health, one on each side. Shooting either switches the trap off for good |

Computer Runner, 12 random mazes: 12 of 12 escaped, about 74 s on average. These are not numbers from real players.

Computer Runner with relics only: 4 of 4 mazes escaped, in each of three runs.

## Floor traps

All numbers are in `TRAPS` in `maze/rules.mjs`. Overloading shortens warnings and rests and raises damage by 1.4 times.

| Trap | Points | Warning | Acts | Rest | Damage | Way past it |
| --- | --- | --- | --- | --- | --- | --- |
| Needle Bed | 2 | 0.55 s | 1.1 s | 1.6 s | 28, enemies 55 | Jump, step off in time |
| Drop Tile | 4 | 0.6 s | 2.2 s | 3 s | 22, enemies 80. Climbs out where they came from | Keep moving, ledge at the wall, jump |
| Vise | 3 | 0.75 s | Holds up to 3 s | 2.6 s | 14, enemies 40 | Run through. Caught: each press of jump takes off 0.5 s |
| Kick Plate | 3 | 0.38 s | 0.5 s | 1.8 s | 6, enemies 15. Throws more than 4 m | Jump, go round the edge |
| Tar Grid | 1 | none | Clings 1.4 s after leaving | none | none, 42 percent speed, no sprint | Jump |
| Heat Seam | 3 | 1.2 s | 1.4 s | 1.4 s | 7 every 0.25 s, enemies 9 | Cross while dark, jump |

Shooting the white box (36 health) ends any of them for good. A trap without a wall next to it has no box. After a Vise the Runner cannot be held or slowed for 3 s. The Vise needs a wall on both sides, the Kick Plate an open way ahead.

| Wall trap | Points | Warning | Acts | Rest | Damage | Way past it |
| --- | --- | --- | --- | --- | --- | --- |
| Press | 4 | 0.8 s | 0.95 s | 2.2 s | 40, enemies 110 | Run through while it strains, wait until it goes back |
| Cleaver | 4 | 0.55 s | 0.9 s, blocks the way | 1.9 s | 45, enemies 120 | Wait for it to rise, run straight through |
| Volley | 3 | 0.7 s | Three pairs of bolts, 0.17 s apart | 2.4 s | 9 a bolt | Stand at the other wall close to it, get behind it |
| Crosswind | 3, costs 160 coins | 0.6 s | 3.4 s | 2 s | none, blows along the passage and away from its wall | Cross while it is still, jump |
| Sweeper | 3 | Stops at both ends | Always | none | 20, enemies 35 | Jump. A jump clears the bar for 0.48 s, the bar needs about 0.3 s |

The Press needs a wall behind it and one opposite, the Cleaver one on both sides, the others one beside them. The Volley and the Crosswind also need an open way ahead. Nobody can jump under the Cleaver.

## Deception traps

| Trap | Points | Warning | Acts | Rest | Damage | Way past it |
| --- | --- | --- | --- | --- | --- | --- |
| False Exit | 3 | 0.75 s, doors swing open | 0.9 s | 3.4 s | 30 and a short slow | Step back. The Oracle sees a red cross on it. The real exit is in the outer wall |
| Mimic Cache | 3 | 0.5 s, rattles | 1.3 s | 6 s | 14, and one Skitter the first time | Red line under the lid, real supplies never lie on a box |
| Ghost Walk | 4 | 0.7 s flicker for each panel | 1.3 s gone | 3.2 s | 20, enemies 80 | Cross right after the last panel returns, or jump |
| Turncoat | 1 | Tells the truth for 6 s | Lies for 8 s | none | none | Arrows flicker while it lies. The Oracle's wrist signals never do |
| Echo | 2 | 0.8 s | Figure runs for up to 5 s | 7 s | none, its touch alerts enemies nearby | One shot breaks it, or leave its sight |
| Blind Wall | 3 | 0.6 s, slot glows | 3.2 s | 6 s | none | Run through or wait. It always opens again and never shuts on anyone |

Shooting the white box (36 health) ends any of them. A Ghost Walk without its box stays solid. None has a price: every Architect has them.

## Control traps

| Trap | Points | Warning | Acts | Rest | Effect | Way past it |
| --- | --- | --- | --- | --- | --- | --- |
| Jammer | 4 | 1 s | 8 s | 6 s | Within 10 m the Oracle's marks and calls don't get through | Wait, get 10 m away, or an Oracle pulse |
| Tether | 2 | none, the strand is always visible | up to 3.5 s | 4 s | Ties whoever walks into it to both posts | Jump. Tied: shoot a red anchor |
| Stasis | 3 | 0.32 s | up to 3 s | 4 s | Holds the Runner. Nothing can hurt them inside | Sprint or jump over. Caught: press jump again and again |
| Lockdown | 3 | 0.6 s | 7 s | 6 s | Shuts the passage, for enemies too | Run through, or hold the use key for 1 s |
| Beacon | 3 | 0.6 s | 2.8 s | 11 s | Calls every enemy nearby | Stay out of sight or pass as a ghost |
| Recall | 3 each, two at most | 0.3 s | at once | 12 s, both pads | Takes the Runner to the other pad, or to the start | Walk around, jump or sprint across |

Shooting the white box (36 health) ends any of them. None does damage. Only the Beacon has a price (180 coins, as the Siren had).

## Extra traps

| Trap | Points | Warning | Acts | Rest | Effect | Way past it |
| --- | --- | --- | --- | --- | --- | --- |
| Blackout | 3 | 1.1 s | 8 s | 9 s | No light within 14 m, only red strips | Follow the strips or wait |
| Gravity Shift | 3 | 0.9 s | 4.5 s light, 4.5 s heavy | 2.5 s between | Long jumps, then no sprint and hardly a jump | Cross in between |
| Mirror Hall | 2 | 0.8 s | 8 s | 5 s | A false passage. Running into it: 8 damage and thrown back. Shots bounce off | White lines between the parts, or the Oracle's map |
| Battery Leech | 3 | 0.7 s | 4 s | 6 s | Drains Beam, Lance and abilities within 4.2 m | Run through. Shooting the box gives everything back |
| Silence | 3 | 0.8 s | 6 s | 7 s | The nine loud abilities don't start within 8.5 m | Quiet abilities and weapons work |
| Pulse Floor | 3 | 0.8 s, one beat | 0.36 s per beat | none | 12 damage on a plate that strikes, 20 to enemies | Dark plates, or jump on the beat |
| Rust Field | 2 | 0.7 s | 3.5 s | 5 s | Half as much damage again for 3 to 10 s. Eats enemy shields too | Sprint through, or heal |
| Hunter Nest | 5, two at most | 0.9 s | 2.4 s | 16 s | Three Hunters (16 health each), three times | Ghost, or shoot the box before it opens |
| Reverse Gate | 2, four at most | 0.45 s | while the Runner is behind it | none | Lets through in one direction. Barbs: 6 damage | Another way always exists |
| Phantom Ping | 2 | 0.8 s | 9 s | 8 s | A false mark that leads away from the goal | It flickers, is torn and shows no distance |
| Shifting Corridor | 4, three at most | 1.2 s | 7 s | none | One of two ends is always shut | Wait for it to change. It never rises under anyone |
| Countdown | 3 | 5 s | at once | 8 s | 55 damage within 4.8 m, 140 to enemies | Leave the red square or get behind a wall |

Shooting the white box (36 health) ends any of them. A maze is refused if a Reverse Gate would leave the Runner without a way to a lock, to the exit or back.

## Abilities

The Runner brings three. Keys can be changed in the settings. A press that cannot work shakes the box, clicks, and says why.

| Ability | Coins | Ready again | Lasts | Effect | Ends early or refuses |
| --- | --- | --- | --- | --- | --- |
| Phase Dash | free | 6 s | at once | 4 m where the Runner walks | Stops at walls |
| Overdrive | 120 | 18 s | 5 s | 40 percent faster | Death |
| Air Step | 100 | 8 s | at once | Second jump off a square of light | Only in the air |
| Rewind | 200 | 30 s | at once | Back to a valid place about 3 s ago. Health stays | Refuses without such a place |
| Hardlight | 160 | 16 s | 5 s | Takes 120 damage from the front | Breaks at 120 |
| Stasis Field | free | 22 s, 12 s at the start of a round | 5 s | Enemies, shots and traps within 8 m run at a quarter of their speed | Stays where it was opened |
| Reconstruction | 180 | 30 s | 3 s | 30 health, never above 100 | Refuses at full health |
| Parry | 120 | 5 s, 2 s after a success | a moment | Shots fly back, attackers are stunned | Red and torn when it misses |
| Pulse Scan | 140 | 15 s | 7 s | Frames traps up to 4 cells down open passages | Walls stop it |
| EMP | 180 | 25 s | 6 s | Switches off 25 electronic kinds of trap within 9 m | Mechanical traps go on |
| Afterimage | 200 | 20 s | up to 7 s | Enemies go after a moving image, which bursts | Bursts early when it is reached |
| Oracle Link | 100 | 35 s | 8 s | Undoes jamming and brings back the Oracle's marks of the last 30 s | Without an Oracle it marks the next lock |

## Enemies

The Architect has 180 credits. One Turnkey or Veil per quarter of the maze. This replaces older enemy numbers in this file.

| Enemy | Credits | Health | Speed, m/s | Damage | Reach, m | Hits from / until / ends, s | Rest, s | Weak part, 1.75 times damage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E01 Stalker | 45 | 90 | 4.9 | 22 | 3.4 | 0.70 / 1.00 / 2.00 | 4 | the amber latch on its spine |
| E02 Brute | 95 | 260 | 1.6 | 36 | 2.5 | 1.20 / 1.40 / 3.00 | 7 | the heat fins on its back |
| E03 Crawler | 20 | 42 | 3.6 | 10 | 2.1 | 0.50 / 0.80 / 1.60 | 5 | the X battery on its back |
| E04 Warden | 70 | 165 + 90 | 2.1 | 18 | 1.65 | 0.80 / 1.00 / 2.10 | 5 | the orange relay on its right elbow |
| E05 Mimic | 65 | 105 | 3.2 | 20 | 3.6 | 1.00 / 1.30 / 2.50 | 6 | the core inside its split helmet |
| E06 Suture | 50 | 65 | 2.4 | none | 4 | 0.80 / 3.80 / 4.80 | 9 | the orange cell at its hip |
| E07 Turnkey | 60 | 125 | 1.9 | none | 2.8 | 1.20 / 1.70 / 2.90 | 12 | the empty socket on its chest |
| E08 Scanner | 30 | 50 | 3.1 | none | 6 | 0.60 / 2.60 / 3.60 | 8 | the lens under its belly |
| E09 Wasp | 40 | 58 | 4.3 | 16 | 4.5 | 0.70 / 1.10 / 2.30 | 5 | the amber cell in its tail |
| E10 Veil | 55 | 85 | 1.8 | none | 3 | 1.00 / 4.00 / 5.50 | 12 | the violet relay in the middle |

At most two harmful wind-ups at once, and at least 0.6 s between two blows.

## Final escape door

| Step | Value |
| --- | --- |
| Power | When all three locks are open |
| Connect | Hold Use for 1.1 s within 1.5 m of the terminal. Enemies within 12 m come, and the Runner starts again from here after a fall |
| Bars with an Oracle | Three steps: repeat the order, enter the signs the Runner sends from the terminal, match the signal |
| Bars without an Oracle | One every 5 s |
| Opening | 3.4 s after the last bar |
| Out | 5 m into the corridor |

## Locks and computer roles

| Rule | Value |
| --- | --- |
| Lock puzzles | 8 kinds, 3 different ones in a round |
| Sending a sign | Hold Use for 0.6 s each |
| Computer Architect | First act after 38 s or more, then every 34 to 56 s |
| Same sound | At most four times in 0.35 s |
