# Animation manifest

Runner R-01: 81 clips, 30 frames a second, made by `art/runner/anim.py` and stored in `maze/art/runner_r01.glb`. The game splits clips into lower and upper body so the Runner can walk and aim at once (`Body` in `maze/suit.mjs`). First-person arms use the `Hand_` poses with two-bone arm solving (`Arms`), not full clips.

"Not looked at in game" means the code plays it and nothing failed, but nobody has judged how it looks in motion.

| Clip | Seconds | Frames | Loops | Status |
| --- | --- | --- | --- | --- |
| Idle_Breathing | 4.0 | 121 | yes | Integrated, seen in game |
| Idle_Alert | 2.4 | 73 | yes | Integrated, not looked at in game |
| Idle_LowHealth | 2.2 | 67 | yes | Integrated, not looked at in game |
| Idle_Inspect | 2.8 | 85 | no | Animated, not used yet |
| Walk_Forward | 0.85 | 27 | yes | Integrated, not looked at in game |
| Walk_Backward | 0.85 | 27 | yes | Integrated, not looked at in game |
| Walk_Left | 0.85 | 27 | yes | Integrated, not looked at in game |
| Walk_Right | 0.85 | 27 | yes | Integrated, not looked at in game |
| Run_Forward | 0.62 | 20 | yes | Integrated, seen in game |
| Sprint | 0.55 | 17 | yes | Animated, not used yet |
| Sprint_Start | 0.35 | 11 | no | Animated, not used yet |
| Sprint_Stop | 0.45 | 15 | no | Animated, not used yet |
| Crouch_Start | 0.25 | 9 | no | Animated, not used yet |
| Crouch_Idle | 2.6 | 79 | yes | Animated, not used yet |
| Crouch_Walk | 0.95 | 29 | yes | Animated, not used yet |
| Crouch_End | 0.28 | 9 | no | Animated, not used yet |
| Jump_Start | 0.3 | 10 | no | Animated, not used yet |
| Jump_Air | 0.8 | 25 | yes | Integrated, not looked at in game |
| Jump_Land | 0.3 | 10 | no | Animated, not used yet |
| Heavy_Landing | 0.75 | 23 | no | Integrated, not looked at in game |
| Dash_Forward | 0.25 | 9 | no | Integrated, not looked at in game |
| Dash_Backward | 0.25 | 9 | no | Animated, not used yet |
| Dash_Left | 0.25 | 9 | no | Animated, not used yet |
| Dash_Right | 0.25 | 9 | no | Animated, not used yet |
| Weapon_Equip | 0.4 | 13 | no | Animated, not used yet |
| Weapon_Holster | 0.4 | 13 | no | Animated, not used yet |
| Weapon_Switch | 0.35 | 11 | no | Integrated, not looked at in game |
| Palm_Charge | 0.65 | 21 | no | Integrated, not looked at in game |
| Palm_Fire | 0.3 | 10 | yes | Animated, not used yet |
| Palm_Overheat | 1.1 | 34 | no | Integrated, not looked at in game |
| Melee_Attack_01 | 0.55 | 17 | no | Integrated, not looked at in game |
| Melee_Attack_02 | 0.56 | 18 | no | Integrated, not looked at in game |
| Melee_Attack_03 | 0.75 | 23 | no | Integrated, not looked at in game |
| Block | 0.4 | 13 | no | Integrated, not looked at in game |
| Parry | 0.45 | 15 | no | Animated, not used yet |
| Interact | 0.7 | 22 | no | Integrated, not looked at in game |
| Trap_Disable | 0.8 | 25 | no | Animated, not used yet |
| Terminal_Check | 1.45 | 45 | no | Animated, not used yet |
| Oracle_Receive | 0.9 | 28 | no | Integrated, not looked at in game |
| Hit_Front | 0.25 | 9 | no | Integrated, not looked at in game |
| Hit_Back | 0.25 | 9 | no | Animated, not used yet |
| Hit_Left | 0.25 | 9 | no | Animated, not used yet |
| Hit_Right | 0.25 | 9 | no | Animated, not used yet |
| Stunned | 1.6 | 49 | yes | Animated, not used yet |
| Recover | 0.55 | 17 | no | Animated, not used yet |
| Death_01 | 1.4 | 43 | no | Integrated, not looked at in game |
| Death_02 | 1.4 | 43 | no | Animated, not used yet |
| Victory | 1.6 | 49 | no | Integrated, not looked at in game |
| Hand_Relaxed | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Open | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Fist | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Grip | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Fire | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Charge | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Reach | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Switch | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Parry | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Inspect | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Terminal | 0.033 | 2 | no | Integrated as first-person hand pose |
| Hand_Pain | 0.033 | 2 | no | Integrated as first-person hand pose |
| Aim_Lance | 0.033 | 2 | no | Integrated, seen in game |
| Aim_Rifle | 0.033 | 2 | no | Integrated, seen in game |
| Menu_Stand | 4.0 | 121 | yes | Integrated, seen in game |
| Blade_1 | 0.433 | 14 | no | Integrated, seen in game in still pictures |
| Blade_2 | 0.433 | 14 | no | Integrated, not looked at in game |
| Blade_3 | 0.733 | 23 | no | Integrated, not looked at in game |
| Blade_Divide | 0.700 | 22 | no | Integrated, not looked at in game |
| Blade_Parry | 0.433 | 14 | no | Integrated, seen in game in still pictures |
| Bow_Draw | 0.867 | 27 | no | Integrated, seen in game in still pictures |
| Bow_Release | 0.333 | 11 | no | Integrated, not looked at in game |
| Fist_Punch | 0.833 | 26 | no | Integrated, seen in game in still pictures |
| Fist_Slam | 1.133 | 35 | no | Integrated, seen in game in still pictures |
| Hold_Blade | 0.033 | 2 | yes | Integrated, seen in game in still pictures |
| Hold_Bow | 0.033 | 2 | yes | Integrated, seen in game in still pictures |
| Hold_Fist | 0.033 | 2 | yes | Integrated, seen in game in still pictures |
| Hold_Switchback | 0.033 | 2 | yes | Integrated, seen in game in still pictures |
| Hold_Wait | 0.033 | 2 | yes | Integrated, not looked at in game |
| Hook_Aim | 0.033 | 2 | yes | Integrated, seen in game in still pictures |
| Hook_Fire | 0.367 | 12 | no | Integrated, seen in game in still pictures |
| Throw_1 | 0.433 | 14 | no | Integrated, seen in game in still pictures |
| Throw_Catch | 0.300 | 10 | no | Integrated, not looked at in game |

In first person the five relics do not use these clips. `maze/relics.mjs` moves them by keyframes that follow the attack clock of the rules: rest, attack, second attack, parry, drawing, pulling, looking at the weapon, putting away and taking out. Moments of every attack were looked at in pictures.

## Floor traps

Moved by code in `maze/floor.mjs`, not by clips: needles, lids, jaws and arms, kick plate and lifts, shards, heat glow. All are in use. The Runner has no clips of their own yet for falling, being held or being thrown.

## Wall traps

Moved by code in `maze/wall.mjs`: the Press with three stages of beams, the Cleaver with three stages of rods, the Sweeper's bar, the Crosswind's vanes and air streaks, the Volley's glow and its bolts. Press and Cleaver move at the speeds the rules use, so picture and damage agree. All are in use.

## Deception traps

Moved by code in `maze/trick.mjs`: the False Exit's doors and teeth, the Mimic's lid and jaw, the Ghost Walk's panels that break up and return, the Turncoat's arrows, the Echo's figure (standing and running, hips, knees, shoulders and elbows) with rectangles of light around it, and the Blind Wall's seven plates as one linkage. The Blind Wall moves at the speed the rules use.

## Control traps

Moved by code in `maze/control.mjs`: the Jammer's flickering bands and broken strips, the Tether's zigzag strand that follows the Runner, the Stasis cube that rises and shatters, the Lockdown's seven bars of three sections each, the Beacon's horn that turns to the Runner with its square outlines, and the Recall's rising squares and pieces. The Lockdown moves at the speed the rules use. A jam also breaks up the picture on the Runner's wrist. All are in use.

## Extra traps

Moved by code in `maze/extra.mjs`: the Blackout's switch and dying tubes, the Gravity Shift's turning frames with lines that rise or fall, the Mirror Hall's three leaves that turn around, the Leech's claws and battery levels, the Silence's pumping plates with outlines that shrink into it, the Pulse Floor's plates and metronome arm, the Rust Field's nozzle bar, the nest's doors that sink into the floor, the Reverse Gate's barbed leaves, the Phantom Ping's head that looks around, the Shifting Corridor's eight blocks and the Countdown's digits. Gate leaves and wall blocks move at the speeds the rules use. The Hunter walks, winds up, strikes, flinches and falls by code in `maze/models.mjs`. All are in use.

## Abilities

Moved by code in `maze/ability.mjs`: fragments of the dash and the decoy, Overdrive's streaks and fins, the platform that holds and then shatters, Rewind's three turning squares, Hardlight's leaves that open one after the other and lose pieces as they take damage, the growing Stasis volume, plates that turn into place on the armour, Parry's two crossing planes (cyan, white on success, red on a miss), frames that run down the passages and corners around found traps, the EMP's growing cracks, and the mast and climbing frames of Oracle Link.

Clips on the Runner: Dash_Forward, Jump_Start, Dash_Backward (Rewind), Sprint_Start (Overdrive), Block, Blade_Parry, Palm_Charge (Stasis, EMP, scan), Interact (Oracle Link). In first person the hands make a gesture. Three lights on the backpack and three bars on the wrist show which abilities are ready.

## Enemies

| Enemy | Clips |
| --- | --- |
| Brute | Action, Alert, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Crawler | Action, Alert, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Mimic | Action, Alert, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger, Wave |
| Scanner | Action, Alert, BankL, BankR, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Stalker | Action, ActionB, Alert, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Suture | Action, Alert, Chase, Death, Disabled, Eject1, Eject2, Eject3, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Turnkey | Action, Alert, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger, TreadL, TreadR |
| Veil | Action, Alert, BankL, BankR, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Warden | Action, Alert, Broken, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |
| Wasp | Action, Alert, BankL, BankR, Chase, Death, Disabled, Hit, Idle, Investigate, Patrol, Shutdown, Stagger |

Steps follow the distance walked. An attack clip follows the attack's own clock, so every player sees the same moment. Tracks, cartridges and banking run beside the main clip.

## Final escape door

No clips: the parts follow the door's own clock in the rules (`sim.exit`), so every player sees the same moment. `pose()` in `art/doors/escape.py` holds the same distances for the pictures.

| Time | What moves |
| --- | --- |
| Each released bar, 1.15 s | The key turns a quarter, both halves run into the frame, its lights turn green. The highest goes first |
| 0.95 to 1.35 s after the last bar | The four magnets pull back |
| 1.3 to 2.9 s | The panels separate, the highest pair first |
| 2.35 to 3.4 s | The upper shutter rises, the lower one sinks, the corridor lights up |
| 3.4 s | The way is clear, also for the collision |
