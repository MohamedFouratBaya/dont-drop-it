# DEAD END / Enemy production brief
## Instructions for Claude Code
Implement all ten units in the existing DEAD END maze game. Use Blender MCP for modeling, rigging, render inspection and GLB export. These are production targets for playtesting with a 100 HP Runner. Inspect the existing maze rules, model loader, patrol editor, bots, shop, network ownership and art scripts first. Preserve stable IDs, old saves and unrelated games. Map older enemy equivalents to these designs without spawning duplicates. Add a registry and drive the simulation, editor and shop from it. The accompanying JSON is optional and mirrors the cards below.

Use art/references/enemies/E01_stalker.png through E10_veil.png if supplied. Match by printed ID if filenames differ. Use sheets for silhouettes and pose direction. Written measurements override all printed specs, including E01 and E09. Resolve inconsistent left/right views from the character's own perspective. Mirror no asymmetrical equipment. Scale all meters uniformly to the existing Runner height divided by 1.85. Size order is width × depth × height at rest, excluding attack extensions. A flyer height is the center above the local floor.

## Production rules
- All visible geometry built from custom planar meshes. Flat normals, hard seams, single planar chamfers, 15/30/45/60/90 degree design cuts. No smooth primitives, rounded bevels, circular parts or particles. Make functional recesses and layered plates. Match graphite #292B30, ivory #DAD3C5, orange #FF6100 and red sensor #FF3030. Add a stenciled ID and readable wear at contact edges. Square UI only, border-radius 0px, no rounded utilities or circular avatars.
- Blender in meters, Z up, face -Y before glTF conversion. Use the existing loader convention after export. Root at floor under center for walkers, at hull center for flyers. Bones Root > Body > functional components. Parent rigid pieces without bending them. Add named sockets Sensor, Weak, ToolTip and GroundFX. Use ToolTip.L/R for paired tools. Use actual moving bone transforms for visible effects. Export deform animation baked at 30 fps with no unapplied procedural constraints. Animate in place, simulation owns travel. Validate forward vector, contact heights, handedness and pivots in Three.js.
- Aim for 5–12k triangles per light unit, 12–22k for heavy units and 2–4 shared material slots. Build cheaper distance meshes, reuse materials, pool effects and cap transparent layers. Profile real gameplay before lowering fidelity.
- Create editable Blender sources, deterministic generation scripts, GLBs, front/back/both sides/top/bottom renders and one attack contact sheet per unit. Inspect each render and compare in a 1.85 m Runner lineup, first person corridor and Oracle overhead view. Fix clipping and missing motion. Do not claim unavailable renders or tests.

## Animation and simulation contract
Author Idle (90f looping), Locomotion (loop per card), Alert (12f), Investigate (60f loop), Action (per card), Hit (6f additive), Stagger (18f), Shutdown (45f) and any extra clips specified. Idle shifts weight toward sensor by 2 degrees. Alert snaps optic toward stimulus before body follows. Investigate scans left, right, center at f12/36/54. Hit recoils from impact direction without resetting an attack. Stagger cancels the attack, disables hitboxes and resets attachments. Shutdown cuts attack effects immediately, settles by f39, darkens by f45. Flyers descend to a valid surface during shutdown. Clear blocking collision on death. Crossfade 3–5f, keep active events exact.

Frames start at zero. Each card lists anticipation, active and recovery durations. Intervals below exclude the end frame. Key anticipation at start, midpoint and last frame. Add contact keys at active start and peak, overshoot 2f after peak, settle at recovery end. Cooldowns start when recovery ends. Mark events Warn, Lock, ActiveOn, ActiveOff, Ready in a sidecar. Evaluate elapsed authoritative time, never equality with render frames. Apply each damage event once per target and cast, even on low FPS or reconnect. Explicit contact frames override the broader active motion window. Weak parts take 1.75× damage when visible, guard interception first.

## Unit cards

### E01 / Stalker — Pursuit
Ground · 0.68 × 0.8 × 1.96 m · 90 HP · 45 Architect credits · 4.9 m/s maximum cruise

- **Silhouette** — Tall skeletal biped, forward leaning graphite sprinter, long reverse-jointed legs, two folding hooked forearm talons, single red vertical slit in wedge head, ivory spine, exposed amber back latch.
- **Build and rig** — Lean 22 degrees forward. Reverse hocks, long blade-like heels, ivory spinal plates. Shoulder to hook 1.1 m. Rig hock, heel, wrist and paired folding talons.
- **Motion and decisions** — Alternating 16f sprint, foot contacts 0/8. Investigate last audible sprint, then wait one corner away. Never predict a hidden Runner.
- **Hook dash** — 3.4 m trigger range, 22 direct damage, 4 s cooldown. Windup [0,21), active [21,30), recovery [30,60). Total 2.00 s.
- **Key poses and events** — Sink .32 m, flare elbows and double-click. Lock heading f15. Sweep 2.6 m straight, alternate leading hook. Miss ends on one knee with latch facing up. Wall hit cancels travel.
- **Weak point** — Spine latch. Sidestep at the second click. Oracle marks the landing tile. Parry causes 1 s stagger.
- **Audio and shutdown** — Dry ratchet steps, twin clicks, tearing metal. Fold onto hooks, slit goes dark.

### E02 / Brute — Area denial
Ground · 1.32 × 1.15 × 2.13 m · 260 HP · 95 Architect credits · 1.6 m/s maximum cruise

- **Silhouette** — Squat massively broad two legged demolition automaton, tiny inset red sensor head, huge asymmetric right rectangular telescoping ram fist with yellow slash stripes, short left counterweight hand, exposed orange cooling fins on back.
- **Build and rig** — Right ram 0.65 m wide, left fist half size. Low head between slab shoulders. Rig separate ram sleeves, wrist pad and four exhaust shutters.
- **Motion and decisions** — 42f heavy gait, contacts 0/21. Guard wide junctions. Never enter narrow branches. Reacquire after each slam.
- **Ram quake** — 2.5 m trigger range, 36 direct damage, 7 s cooldown. Windup [0,36), active [36,42), recovery [42,90). Total 3.00 s.
- **Key poses and events** — Lift ram 75 degrees. Paint a striped 1.8 m wide x 2.5 m deep rectangle. Lock f24. Drop on f36. Ground pulse only below .3 m, ram contact still hits. Open rear shutters f42–84.
- **Weak point** — Rear heat fins. Leave the rectangle or jump the outer pulse. Oracle calls the side lane. Thread hits exposed fins.
- **Audio and shutdown** — Low stamping pairs, hydraulic cough, slab impact. Ram sinks, knees buckle, fins vent.

### E03 / Crawler — Ambush
Ground · 0.86 × 0.96 × 0.39 m · 42 HP · 20 Architect credits · 3.6 m/s maximum cruise

- **Silhouette** — very low four-legged crab-like cable repair robot, four splayed folding pointed legs, flat diamond chassis with white X battery on top, twin horizontal orange clamp mandibles, red eye slit.
- **Build and rig** — Four splayed two-link legs, foot tips outside hull. Two hinged mandibles, white top plate. Rig each hip, knee, tip and jaw separately.
- **Motion and decisions** — 18f diagonal trot. FL+RR plant f0, FR+RL f9. Wait near grates with a visible X. Approach from the side.
- **Snap clamp** — 2.1 m trigger range, 10 direct damage, 5 s cooldown. Windup [0,15), active [15,24), recovery [24,48). Total 1.60 s.
- **Key poses and events** — Compress to .23 m. Flash top X twice. Hop .42 m high, close jaws f21–23. Apply 30% slow for 1.2 s on contact. Bounce backward .4 m on miss.
- **Weak point** — Dorsal X battery. Jump or aim down at the X. Oracle sees moving X under grating. Slow never stacks.
- **Audio and shutdown** — Ceramic tapping, spring tick, clamp snap. Legs fold inward in opposite pairs.

### E04 / Warden — Directional defense
Ground · 1.05 × 0.86 × 1.91 m · 165 HP · 70 Architect credits · 2.1 m/s maximum cruise

- **Silhouette** — Upright riot control robot on two armored legs with a single tall rectangular folding barricade shield on left arm with narrow red viewport and yellow bottom edge, short stun baton on right arm, orange elbow latch.
- **Build and rig** — Left shield 0.88 x 1.46 m with split sliding leaves. Right baton .72 m. Separate grip, leaves, visor and relay. Keep right elbow visible from front during swing.
- **Motion and decisions** — 32f measured step. Face nearest visible threat, turn at most 75 degrees/s. Shield intercepts direct frontal hits within 50 degrees either side, 90 guard HP. Break opens 4 s vulnerability.
- **Shield check** — 1.65 m trigger range, 18 direct damage, 5 s cooldown. Windup [0,24), active [24,30), recovery [30,63). Total 2.10 s.
- **Key poses and events** — Shield retracts .32 m, baton cocks 65 degrees. Lock f18. Sweep 85 degrees across front, push .45 m if safe. Guard stays open until f57.
- **Weak point** — Right elbow relay. Feint or hit elbow with Switchback. Oracle marks unshielded side. Breach deals double guard damage.
- **Audio and shutdown** — Scraping plate, capacitor chirp, low crack. Shield separates into two flat plates.

### E05 / Mimic — Deception
Ground · 0.69 × 0.72 × 1.85 m · 105 HP · 65 Architect credits · 3.2 m/s maximum cruise

- **Silhouette** — counterfeit rescue courier android in dirty ivory faceted human suit, angular white wedge helmet with orange crown stripe, cyan visor interrupted by red pixels, three red backpack bars, orange collar, elongated right arm unfolds into a segmented signal whip.
- **Build and rig** — Echo R-01 proportions. Dirty ivory shell, misplaced slash, three red back bars. Split faceplate into two hinged panels. Extend right arm with six .48 m rigid links.
- **Motion and decisions** — 36f deliberately delayed walk. Wait beside a branch. Wave once with wrong hand for 45f. Never impersonate authenticated wrist commands or player voice.
- **False rescue** — 3.6 m trigger range, 20 direct damage, 6 s cooldown. Windup [0,30), active [30,39), recovery [39,75). Total 2.50 s.
- **Key poses and events** — Split helmet 35 degrees each side. Right links fan out. Lock f21. Extend along a narrow marked line, strike f34–38, retract tip first. No damage before reveal.
- **Weak point** — Split helmet core. Read red backpack bars. Oracle sees two offset squares. Duck behind cover after reveal or punish the exposed core.
- **Audio and shutdown** — Corrupted two-note greeting, reversed clicks, cable snap. Face plates fall shut, torso slumps.

### E06 / Suture — Repair support
Ground · 0.93 × 0.9 × 1.43 m · 65 HP · 50 Architect credits · 2.4 m/s maximum cruise

- **Silhouette** — asymmetric three legged walking maintenance robot, tall narrow upright open rectangular frame torso housing stacked glowing mint green cartridges, two long delicate articulated repair arms with forked tips, small red optic, orange lower battery.
- **Build and rig** — Three pointed articulated legs spaced around open rectangular torso. Three stacked mint cartridges. Twin repair forks on sliding armatures. Rig cartridges independently.
- **Motion and decisions** — 30f tripod walk with one leg lifted every 10f. Trail damaged ally by 2.5 m. Seek cover when alone.
- **Stitch link** — 4 m trigger range, 0 direct damage, 9 s cooldown. Windup [0,24), active [24,114), recovery [114,144). Total 4.80 s.
- **Key poses and events** — Plant all feet, aim forks, draw angular mint link. Heal 8 HP each second at f54/84/114 if line remains clear. Eject one cartridge per tick. Three total per life. Stop on full health, cut link, stagger or death.
- **Weak point** — Lower orange cell. Break sight, EMP or shoot cell. Oracle highlights the link endpoint. Cannot heal another Suture, itself, traps or dead units.
- **Audio and shutdown** — Light triplet ticks, rising chord per heal. Rack drops and forks cross on shutdown.

### E07 / Turnkey — Route control
Ground · 1.03 × 1.12 × 1.57 m · 125 HP · 60 Architect credits · 1.9 m/s maximum cruise

- **Silhouette** — ground mobile maze locksmith robot on two continuous segmented trapezoid track pods without visible wheels, tall black rectangular mast with two unequal golden fork prongs, orange detachable square lock block on chest, red slit.
- **Build and rig** — Two trapezoidal tracked pods with individual planar tread shoes. Twin brass fork prongs of unequal height on sliding mast. Chest carries .34 m square lock.
- **Motion and decisions** — 24f tread travel loop tied to distance. Pivot tracks in opposition. Patrol side doors only. Retreat if no legal target.
- **Borrowed lock** — 2.8 m trigger range, 0 direct damage, 12 s cooldown. Windup [0,36), active [36,51), recovery [51,87). Total 2.90 s.
- **Key poses and events** — Show amber brackets on eligible door. Raise forks .45 m. Transfer block f36–50. Revalidate path before placement. Seal side route 5 s or until 25 HP latch breaks. Never seal the last viable path. Release on owner death.
- **Weak point** — Empty chest socket. Shoot block or take alternate route. Oracle sees amber timer and remaining route. Chest vulnerable during seal.
- **Audio and shutdown** — Track clacks, double deadbolt, descending release note. Forks telescope shut.

### E08 / Scanner — Recon
Flight center 1.65 m · 1.24 × 0.61 × 0.32 m · 50 HP · 30 Architect credits · 3.1 m/s maximum cruise

- **Silhouette** — flying low, broad thin flying wing surveillance robot, horizontal red optical slit, flat swept graphite triangular wings with yellow stripes, underslung tilting rectangular scanner lens projecting red trapezoidal grid onto floor, no legs.
- **Build and rig** — Thin swept wing with two hinged tips. Red rectangular slit and underslung scanning prism on pitch hinge. Narrow wings for door transit.
- **Motion and decisions** — 60f cruise, bank 12 degrees into turns. Sweep across junctions at walking speed. Hold altitude above floor.
- **Witness grid** — 6 m trigger range, 0 direct damage, 8 s cooldown. Windup [0,18), active [18,78), recovery [78,108). Total 3.60 s.
- **Key poses and events** — Pitch lens down 32 degrees. Cast clipped red 50 degree fan. Require .65 s continuous visible exposure. Mark last seen tile for 4 s and alert at most two nearby patrols once. No tracking through walls.
- **Weak point** — Underslung lens. Break line behind pillar. Oracle sees sweep direction. Shoot lens during scan to cancel.
- **Audio and shutdown** — Stereo ticking sweep, rising triplet on mark. Tip over, lose height, skid on wing.

### E09 / Wasp — Dive attacker
Flight center 1.3 m · 0.83 × 0.89 × 0.62 m · 58 HP · 40 Architect credits · 4.3 m/s maximum cruise

- **Silhouette** — low flying narrow vertical insectoid interceptor drone with four separate angular amber translucent blade wings in X arrangement, forward hooked nose, graphite dart shaped body, glowing orange tail cell and red sensor, no legs.
- **Build and rig** — Narrow pointed body, four articulated translucent amber vanes arranged as X. Red nose sensor. Foldable tail radiator. Each vane has its own root pivot.
- **Motion and decisions** — 12f opposing vane beat, 18 degrees excursion. Strafe between two clear lanes. Maintain separation from other flyers.
- **Needle run** — 4.5 m trigger range, 16 direct damage, 5 s cooldown. Windup [0,21), active [21,33), recovery [33,69). Total 2.30 s.
- **Key poses and events** — Splay vanes, trace amber lane, chirp three times. Lock f15. Dive straight at 10 m/s for .4 s, stop on first obstruction. Brake nose up 28 degrees. Expose tail for 1.2 s.
- **Weak point** — Amber tail cell. Sidestep on third chirp, catch with Anchor, then hit tail. Oracle sees the locked lane.
- **Audio and shutdown** — Thin buzzing, triplet, fast pass. Vanes fold unevenly before short sliding crash.

### E10 / Veil — Signal interference
Flight center 1.45 m · 0.81 × 0.58 × 0.94 m · 85 HP · 55 Architect credits · 1.8 m/s maximum cruise

- **Silhouette** — low hovering upside down black monolith jammer, three staggered hanging rectangular graphite fins with violet light lines like organ pipes, off-white angular crown with red slit, no wings no legs, open negative spaces.
- **Build and rig** — Ivory cap above three unequal hanging graphite fins. Independent sliding tracks and exposed central relay, generous negative space. No wings.
- **Motion and decisions** — 90f suspended drift. Stagger fin travel .07 m by 10f. Patrol intersections, face across corridor. Never pursue into final chamber.
- **Signal curtain** — 3 m trigger range, 0 direct damage, 12 s cooldown. Windup [0,30), active [30,120), recovery [120,165). Total 5.50 s.
- **Key poses and events** — Spread fins .18 m. Project a 2.4 m wide vertical pixel curtain anchored across a clear lane. For 3 s obscure ordinary route arrows across that plane. Keep STOP, DANGER and final puzzle usable. Collapse on relay hit.
- **Weak point** — Central violet relay. Oracle Link restores navigation. Oracle sees both curtain endpoints. Shoot central relay or walk around edge.
- **Audio and shutdown** — Three detuned square-wave notes, muffled static. Fins drop one by one and crown lands last.

## Low flight and navigation
- E08 center 1.65 m ±.05, E09 1.30 m ±.08 descending to .95 m during the dive, E10 1.45 m ±.04. Limit all centers to 1.75 m. Keep visible ground shadows. Sample floor and ceiling under full swept hull including wings. Require .15 m top clearance and .20 m bottom clearance. If impossible, brake, turn and find another route. Never rise over walls, shut doors or ceiling machinery. Bridge only marked short gaps with valid landing paths. No vertical spawn ambushes. Drones avoid floor sensors but intersect lasers at actual hull height.
- Use authored patrols validated against unit width plus .20 m margin. Brute needs a 1.52 m clear lane. Follow Patrol → Investigate → Alert → Approach → Action → Recover → Search → Return. Default sight 9 m, 100 degree full horizontal field, raycast to visible torso. Sprint audible up to 7 m by connected corridor distance. Investigate last confirmed location for 3 s, then rejoin patrol. Replan on door change or after .6 s blocked. Never use hidden player coordinates. For support units substitute legal ally, door or lane targets. Sweep moving volumes against walls and targets. Never apply damage through cover.
- E06 uses exactly three playable cartridges regardless of sheet decoration. E06 heal ticks occur after 30, 60 and 90 completed channel frames. Process final tick immediately before ActiveOff. E07 places lock on the active-to-recovery boundary after validation. Test candidate closures against all simultaneous moving walls, locked doors and the Runner's current position. Reject if no walkable escape route remains. Release expired locks even if owner despawns.
- General Lock defaults to ActiveOn unless earlier frame specified. Wasp chirps at f3/9/15. Stalker second click at f15. Stop any armed strike on death. Do not cancel damage already resolved. Assign cast ID, start tick, target or direction, phase and owner to authoritative simulation. Replicate state for late joiners. Mirror cooldowns in editor preview and bots.

## Architect and Oracle
Create square portrait previews, footprints and inline cost. Draw threat outlines and patrol arrows on valid floor only. Oracle receives readable shape markers when revealed by game rules. E01 hook, E02 hammer, E03 X, E04 split shield, E05 doubled square, E06 three bars, E07 fork, E08 swept wing, E09 four blades, E10 three uneven columns. Use spatial cues and optional captions for every warning. Duck ambience during cues. Respect reduced motion.

Start with a 180-credit encounter budget. Keep spawn and puzzle consoles free of direct placement within 5 m. Permit at most two concurrent damaging windups, stagger contact by .6 s minimum and never combine forced control with an unavoidable trap. No more than one Veil or Turnkey in a sector. Suppress Veil while a Jammer disables communication. Restrict new seals to doors outside extraction. Preserve STOP and DANGER through all enemy interference.

### Reference encounters
1. **Blind corner / 75 credits.** Scanner sweeps a T junction. Stalker waits one turn away. A broken scan should leave the hunter on patrol. Oracle calls the sweep direction.
2. **Service bay / 120.** Warden and Suture in a wide room with side cover. A flanking lane reveals the cell. Validate cover breaks the beam.
3. **Fork / 165.** Turnkey, Mimic and Wasp. Show both routes before sealing one. Delay Wasp until the Runner has space to sidestep. Test the Oracle's duplicate marker.
4. **Black aisle / 170.** Brute, Crawler and Veil. Use a wide room with two exits. Delay slam until slow expires. Danger must still arrive on wrist.

## Implementation and sign-off
Build E01 and E08 together first as a ground/flight benchmark. Then E02–E07, E09–E10. Do not stop after planning. Run existing tests and add seeded tests for each unit. At 30/60/120 render FPS and under skipped frames verify one hit per cast, exact cooldowns, correct interruption, blocked sight, legal placement, target loss, disconnection and cleanup on restart. Test active phase boundaries one tick before, at and after each event. Validate all three flyers under a low lintel, closing door and stationary laser. Check E06 cannot restore over 24 total HP. Check E07 never traps the Runner even during simultaneous door events. Test E10 with Oracle Link, STOP, DANGER and puzzle. Verify each exported animation has changing transforms. Show screenshots, asset paths, measured costs and failed tests. Label untested work explicitly.
