# Asset manifest

Statuses: Pending, In progress, Modeled, Animated, Integrated, Tested, Verified, Blocked. Verified means rendered from all sides, looked at, and seen working in the game.

| Asset | File in `maze/art/` | Blender source | Script | Triangles | Materials | Skeleton | Attachment points | Used for | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Runner R-01 | `runner_r01.glb` | `art/runner/runner_r01.blend` | `art/runner/model.py`, `anim.py` | 33,350 | 3 (surface, cyan, screen) | 65 bones, 81 clips | `weapon_R`, `weapon_L`, `terminal_L`, `panel_a`, `panel_b` | Everyone who sees the Runner, menu, shop | Verified (model). See the animation manifest for clips |
| First-person arms | `runner_first_person.glb` | `art/weapons/weapon_lance.blend` | `art/runner/model.py` | 14,957 | 3 (surface, cyan, screen) | 48 bones | Left wrist screen, right palm | What the Runner sees | Verified |
| Lance gauntlet | `weapon_lance.glb` | `art/weapons/weapon_lance.blend` | `art/weapons/lance.py` | 6,460 | 2 (surface, cyan) | 48 bones | Palm | Weapon 7, first person and on the body | Verified |
| Switchback | `weapon_switchback.glb` | `art/weapons/weapon_switchback.blend` | `art/weapons/relics.py` | 3,557 | 3 | none | Grip | Weapon 8, first person and on the body | Verified |
| Breach | `weapon_breach.glb` | `art/weapons/weapon_breach.blend` | `art/weapons/relics.py` | 3,441 | 2 | none | Grip | Weapon 9, first person and on the body | Verified |
| Thread | `weapon_thread.glb` | `art/weapons/weapon_thread.blend` | `art/weapons/relics.py` | 4,483 | 3 | none | Grip | Weapon 10, first person and on the body | Verified |
| Splitter | `weapon_splitter.glb` | `art/weapons/weapon_splitter.blend` | `art/weapons/relics.py` | 2,612 | 2 | none | Grip | Weapon 11, first person and on the body | Verified |
| Anchor, with its wall mount | `weapon_anchor.glb` | `art/weapons/weapon_anchor.blend` | `art/weapons/relics.py` | 4,163 | 3 | none | Grip | Weapon 12, and the marked points on walls, first person and on the body | Verified |
| T08 Redline | `trap_redline.glb` | `art/traps/trap_redline.blend` | `art/traps/redline.py` | 3,752 | 2 (surface, red) | none | none | Trap | Verified |
| Fuse box, whole / broken | `trap_redline.glb` | same | same | 384 / 568 | 1 | none | none | Switches the Redline off | Verified |
| Portal, wall rib | `trap_redline.glb` | same | same | 844 / 168 | 1 | none | none | Test corridor | Verified |
| T01 Needle Bed (Bed, NeedleA, NeedleB) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 3,000, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| T02 Drop Tile (Tile, LidA, LidB, Struts) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 3,376, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| T03 Vise (Bench, JawL, JawR, ArmL, ArmR) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 3,004, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| T04 Kick Plate (Well, Plate, Lifts) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 1,680, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| T05 Tar Grid (Grate, Shards, Cling) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 7,135, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| T06 Heat Seam (Seam) | `trap_floor.glb` | `art/traps/trap_floor.blend` | `art/traps/floor.py` | 2,008, without its panel | 2 (surface, lamps) | none | none | Trap | Verified |
| Control panels of T01 to T06, white box whole / broken | `trap_floor.glb` | same | same | 680 to 764 each, 176 / 372 | 2 | none | none | Switches the trap off | Verified |
| T07 Press (PressBase, PressWall, PressA, PressB, PressC) | `trap_wall.glb` | `art/traps/trap_wall.blend` | `art/traps/wall.py` | 2,904, without its pillar | 2 (surface, lamps) | none | none | Trap | Verified |
| T09 Cleaver (CleaverFrame, CleaverBlade, RodA, RodB, RodC) | `trap_wall.glb` | `art/traps/trap_wall.blend` | `art/traps/wall.py` | 2,258, without its pillar | 2 (surface, lamps) | none | none | Trap | Verified |
| T10 Volley (Volley) | `trap_wall.glb` | `art/traps/trap_wall.blend` | `art/traps/wall.py` | 2,564, without its pillar | 2 (surface, lamps) | none | none | Trap | Verified |
| T11 Crosswind (Crosswind, VanesA, VanesB) | `trap_wall.glb` | `art/traps/trap_wall.blend` | `art/traps/wall.py` | 4,208, without its pillar | 2 (surface, lamps) | none | none | Trap | Verified |
| T12 Sweeper (SweeperRail, SweeperCar) | `trap_wall.glb` | `art/traps/trap_wall.blend` | `art/traps/wall.py` | 1,264, without its pillar | 2 (surface, lamps) | none | none | Trap | Verified |
| Pillar for the white box of T07 and T09 to T12 (Pillar) | `trap_wall.glb` | same | same | 484, the box comes from `trap_floor.glb` | 1 | none | none | Carries the box | Verified |
| T13 False Exit (ExitFrame, ExitDoorL, ExitDoorR, ExitBiteL, ExitBiteR) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 2,468 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T14 Mimic Cache (Cache, CacheLid, CacheArm) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 1,580 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T15 Ghost Walk (Walk, Span0 to Span3) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 1,652 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T16 Turncoat (Turncoat, TopL, TopR, LowL, LowR) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 1,228 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T17 Echo (EchoBase and the figure: FigBody, arms, legs) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 2,076 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T18 Blind Wall (BlindFloor, 4 x Leaf0, 3 x Link0) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 3,288 | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| Wall signs of T14 to T18 (Board...) | `trap_trick.glb` | `art/traps/trap_trick.blend` | `art/traps/trick.py` | 228 to 408 each | 2 (surface, lamps), light shader for T15 and T17 | none | none | Trap | Verified |
| T19 Jammer | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 1,740 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T20 Tether (TetherA, TetherB, Strand) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 1,348 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T21 Stasis (StasisBase, Cage) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 1,448 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T22 Lockdown (LockFrame, 7 each of Bar0, Bar1, Bar2) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 4,368 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T23 Beacon (BeaconArm, Horn) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 1,276 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T24 Recall (RecallPad, one per pad) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 704 | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| Wall signs of T19 to T24 (Board...) | `trap_control.glb` | `art/traps/trap_control.blend` | `art/traps/control.py` | 276 to 324 each | 2 (surface, lamps), light shader for T21 | none | none | Trap | Verified |
| T25 Blackout (Breaker) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 2,372 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T26 Gravity Shift (GravA, GravB, GravCore) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 2,112 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T27 Mirror Hall (3 MirrorLeaf) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 1,950 with sign | 2 (surface, lamps), picture shader | none | none | Trap | Verified |
| T28 Battery Leech (ClawA, ClawB) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 2,060 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T29 Silence (DampA, DampB, DampC) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 1,996 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T30 Pulse Floor (Metronome, MetArm) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 2,896 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T31 Rust Field (RustBar) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 1,496 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T32 Hunter Nest (3 NestDoor) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 2,376 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T33 Reverse Gate (2 RevLeaf) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 3,344 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T34 Phantom Ping (PhaHead) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 1,216 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| T35 Shifting Corridor (2 ShiftFrame, 8 Module) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 5,808 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| Abilities A01 to A12 (Hardlight 3, Air Step 9, Stasis 2, Parry 2, Rewind 3, Reconstruction 4, scan corner, EMP 3, Oracle Link 2, Overdrive 2, fragments 3) | `ability_set.glb` | `art/abilities/ability_set.blend` | `art/abilities/ability.py` | 4,870 | light, two light shaders, surface | none | by code | The Runner's abilities | Verified |
| T36 Countdown | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 1,988 with sign | 2 (surface, lamps) | none | none | Trap | Verified |
| Hunter (HunterBody, 4 HunterLeg) | `trap_extra.glb` | `art/traps/trap_extra.blend` | `art/traps/extra.py` | 660 | 2 (surface, lamps) | none | by code | Enemy | Verified |
| Wear texture | `wear.webp` | none | `art/pack.mjs` | none | none | none | none | Scratches and dirt on the above | Integrated |

Renders from every side are in `art/previews/` on the computer they were made on; git ignores all but four pictures from the game. Raw exports go to `art/raw/`, which git ignores.

Older models (`*.bin` with `.webp` textures: five guns, other traps, props) are still in use until later phases replace them. They have not been rebuilt to the new sheets.

| Still to make | Phase | Status |
| --- | --- | --- |
| Replacements for the older `*.bin` models still in use | later | Pending |

## Final escape door

`art/doors/escape.py` → `maze/art/escape_door.glb` (22,708 triangles, 594 parts, 22 bones, two drawn meshes, 2.87 MB, about 0.57 MB compressed). Frame with the EXIT sign and one light per maze lock, terminal, three locking bars with keys, four magnets, six door panels, two safety shutters, 8 m corridor with two extraction terminals. Looked at from eight sides and in four steps of opening. It replaces `props.frame`, `props.door` and `props.doorlamp`, which are still in the old file but no longer drawn.

## Enemies

Scripts and Blender files in `art/enemies/`, game files `maze/art/enemy_<name>.glb`. `enemy_gear.glb` is the lock a Turnkey leaves. `portraits.webp` holds the Architect's ten pictures.

| Enemy | Triangles near | Triangles far | Materials | Bones | Clips | File |
| --- | --- | --- | --- | --- | --- | --- |
| Brute | 9,973 | 2,210 | 2 | 39 | 11 | 1683KB |
| Crawler | 7,843 | 1,698 | 2 | 30 | 11 | 1325KB |
| Mimic | 10,460 | 2,842 | 2 | 40 | 12 | 1800KB |
| Scanner | 4,096 | 862 | 2 | 20 | 13 | 707KB |
| Stalker | 10,734 | 2,604 | 2 | 41 | 12 | 1843KB |
| Suture | 10,327 | 2,308 | 2 | 39 | 14 | 1736KB |
| Turnkey | 9,207 | 1,794 | 2 | 59 | 13 | 1501KB |
| Veil | 5,622 | 1,338 | 2 | 20 | 13 | 1023KB |
| Warden | 11,361 | 2,363 | 2 | 35 | 12 | 1836KB |
| Wasp | 3,416 | 768 | 3 | 25 | 13 | 667KB |

The old enemy models are no longer loaded. Their files are still in `maze/art/`.

## Building kit

`art/environment/station.py` -> `maze/art/station.glb` (20 pieces, 18,004 triangles together, 1.88 MB, about 0.44 MB compressed). No piece on a wall is thicker than 0.14 m, so walls collide as before.

| Piece | Triangles | Where it goes |
| --- | --- | --- |
| Panel, PanelB, Strip, Vent, Lockers, Hatch, Window, Monitor, Rack, Core, Furnace | 236 to 2,080 | Free walls. Which ones depends on the theme |
| Electric, Broken | 1,312 and 964 | Also beside traps: a hint for a Runner who looks |
| Barrier | 440 | The end wall of a dead end |
| Sign | 268 | Where two sectors meet, with the name of this one and an arrow to the next |
| Dock, Bay | 364 and 696 | Where the Runner starts |
| Column | 688 | Around some of the posts |
| Gantry | 976 | Over straight passages, with a lamp. Hidden when seen from above |
| Grate | 716 | In the floor |

Checked for faults in Blender and looked at in one view each, not from all eight sides.

## Interface pictures

`maze/art/items.webp`: 58 pictures of 192 x 192 pixels, 284 KB, taken from the finished models with `art/items.mjs` and `art/items.browser.js`. The order is every trap, the Rift, then every weapon. All 58 were looked at.
