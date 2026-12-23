# DEAD END — COMPLETE GAME ASSET AND GAMEPLAY PRODUCTION DIRECTIVE

You are acting as the lead game developer, senior technical artist,
3D environment artist, character artist, animation director, gameplay
engineer, sound designer and UI/UX designer for my game DEAD END.

Repository:
https://github.com/MohamedFouratBaya/dont-drop-it

Your objective is to substantially improve the existing DEAD END game
and implement the complete asset collection, gameplay features,
animations, visual effects and systems described in this document.

This is an implementation assignment.

Do not limit your response to explanations, recommendations,
pseudocode, planning documents or descriptions of what could be done.

You must inspect the existing project, create the required assets,
write the necessary code, integrate everything into the actual game,
test the results and correct problems that you discover.

Use Blender MCP for production 3D modeling.

I will provide visual reference images alongside this prompt.
Treat those images as the primary visual references for the Runner,
weapons, traps, materials and first-person perspective.

Maintain visual consistency across every asset.

============================================================
01. PROJECT INSPECTION AND EXISTING ARCHITECTURE
============================================================

Before implementing anything, inspect the complete repository.

Read all relevant project instructions and existing documentation.

Inspect the current implementation of:

- maze/rules.mjs
- maze/view.mjs
- maze/effects.mjs
- maze/models.mjs
- maze/surfaces.mjs
- maze/puzzles.mjs
- maze/sound.mjs
- maze/main.mjs
- maze/test.mjs
- maze/art/
- art/hero.py
- art/sculpt.py
- art/groups.py
- art/run.sh
- Existing HTML and CSS files
- Existing asset generation scripts
- Existing networking and synchronization logic
- Existing shop and progression systems

Verify the actual paths before making changes.

Understand the current rendering pipeline, game loop, coordinate
system, model scale, collision dimensions, animation system,
asset loading system and multiplayer architecture.

Preserve working functionality.

Do not delete or replace unrelated parts of the repository.

Do not break the other game included in the repository.

Do not discard existing functionality simply because rebuilding it
from scratch seems easier.

Identify reusable systems and improve them.

Preserve existing player progression and purchases.

When changing saved data structures, implement migrations and
backward-compatible defaults.

Identify which features already exist, which require improvement
and which are completely missing.

Create and maintain a local development checklist:

docs/DEAD_END_PROGRESS.md

Track every requested asset and feature individually.

Use these statuses:

- Pending
- In progress
- Modeled
- Animated
- Integrated
- Tested
- Verified
- Blocked

Never mark an asset as verified without inspecting and testing it.

Do not stop after producing the checklist. Continue implementation.

============================================================
02. CORE GAME CONCEPT
============================================================

DEAD END is an asymmetric multiplayer survival maze game featuring
three distinct roles.

THE ARCHITECT

The Architect constructs a dangerous maze before the round begins.

The Architect can:

- Create maze walls.
- Design corridors.
- Create intersections.
- Choose where traps are placed.
- Rotate trap orientations.
- Place enemies.
- Configure enemy patrol routes.
- Create deceptive routes.
- Manage a construction budget.
- Inspect the completed maze.
- Validate that the maze is playable.
- Observe the Runner during the round.
- Use available Architect interactions permitted by the game rules.

THE RUNNER

The Runner enters the maze in first person.

The Runner must:

- Navigate through the environment.
- Communicate with the Oracle.
- Fight enemies.
- Avoid, disable or destroy traps.
- Manage health.
- Manage energy.
- Choose weapons.
- Choose abilities.
- Adapt to the Architect's layout.
- Reach the final exit.
- Survive while the Oracle solves the final puzzle.

THE ORACLE

The Oracle observes the labyrinth from an elevated tactical view.

The Oracle must:

- Guide the Runner.
- Identify dangerous areas.
- Provide directional instructions.
- Warn the Runner about enemies.
- Warn the Runner about traps.
- Analyze the maze.
- Maintain communication.
- Solve the final puzzle.
- Unlock the final escape door.

The experience should create tension, communication, deception,
mechanical skill and strategic decision-making.

Every role must feel important and enjoyable.

Maintain compatibility with computer-controlled roles when there
are fewer than three human players.

============================================================
03. ABSOLUTE ART DIRECTION RESTRICTIONS
============================================================

THE FOLLOWING RULES ARE MANDATORY THROUGHOUT THE ENTIRE PROJECT.

SMOOTH PRIMITIVES ARE STRICTLY PROHIBITED.

Do not use smooth primitives for any visible asset.

Do not use:

- SphereGeometry
- CapsuleGeometry
- CylinderGeometry
- TorusGeometry
- RoundedBoxGeometry
- Smooth UV spheres
- Smooth cylinders
- Smooth cones
- Smooth capsules
- Smooth tubes
- Smooth mechanical joints
- Rounded armor pieces
- Rounded weapon components
- Circular energy effects
- Circular loading indicators
- Circular avatars
- Rounded interface panels
- Subdivision surface smoothing
- Automatically smoothed faces
- Rounded bevels
- Unnecessary curved geometry

Do not substitute a low-segment cylinder for a properly designed
mechanical component.

Create custom polygonal geometry through intentional vertex,
edge and face construction.

Use:

- Custom polygon meshes.
- Explicit planar surfaces.
- Sharp silhouette changes.
- Hard surface modeling.
- Flat shading.
- Angular cutouts.
- Triangular reinforcement.
- Planar chamfers.
- Geometric intersections.
- Recessed panels.
- Rectangular mechanical joints.
- Angular armor layering.
- Faceted anatomical forms.
- Deliberately constructed topology.

Favor angular directions such as:

15 degrees
30 degrees
45 degrees
60 degrees
90 degrees

Use these as design directions while preserving convincing
anatomical proportions and functional movement.

Mathematical rotations may remain continuous during animation.

Invisible collision helpers may use appropriate collision
mathematics where necessary, but no prohibited visible geometry
may appear in the final game.

Do not create everything from basic cubes.

The final result should resemble professionally designed,
faceted, industrial science-fiction assets.

Avoid Minecraft-like characters.

Avoid Roblox default proportions.

Avoid childish cartoon anatomy.

Avoid randomly assembled geometric clutter.

Avoid overly simple low-poly placeholders.

Avoid generating detail through random objects placed on surfaces.

Every visible component must have an identifiable purpose.

============================================================
04. VISUAL IDENTITY
============================================================

The intended visual identity combines:

- Industrial brutalism.
- Neo-brutalist graphic design.
- Swiss grid layouts.
- Faceted anatomical realism.
- Hard surface science fiction.
- Experimental research facilities.
- Mechanical survival equipment.
- Oppressive concrete architecture.
- Controlled cinematic lighting.
- Restrained futuristic technology.

The environment should feel like a massive experimental facility
created to test human survival.

The Runner should look like specialized survival equipment has
been engineered around a realistic human body.

The Architect's machinery should feel heavy and dangerous.

The Oracle's technology should feel precise and analytical.

Use consistent materials and colors.

GLOBAL MATERIAL PALETTE

Carbon black       #141517
Graphite           #292B30
Ceramic ivory      #DAD3C5
Industrial orange  #FF6100
Energy cyan        #42F5FF
Damaged metal      #68635C
Warning red        #FF3030
Signal violet      #A855F7
Hazard yellow      #F2B705

ROLE IDENTITIES

Architect:
Red, black, dark steel, warning markings and mechanical details.

Runner:
Ivory ceramic, graphite armor, orange identification markings
and cyan energy equipment.

Oracle:
Cyan, white, dark translucent geometry, wireframes and
technical diagrams.

Maintain a restrained color distribution.

Most surfaces should remain neutral.

Use bright colors to communicate gameplay information.

Do not cover everything in excessive neon lighting.

============================================================
05. BLENDER MCP PRODUCTION REQUIREMENTS
============================================================

Connect to the available Blender MCP server.

Inspect the Blender scene before modifying it.

Verify the installed Blender version and compatibility with
the existing asset generation pipeline.

Work in a dedicated project scene or dedicated asset file.

Preserve unrelated Blender work and unsaved user content.

Use Blender MCP to construct the production models.

Prefer reproducible Blender Python scripts using bpy and bmesh.

Use explicit vertex coordinates and custom face topology.

Use separate named collections for:

- Runner
- Runner_Armor
- Runner_Hands
- Runner_Rig
- Weapons
- Traps
- Enemies
- Environment
- Interactive_Objects
- VFX_Meshes
- Reference_Objects

Create reusable functions for:

- Constructing custom polygon meshes.
- Extruding angular surfaces.
- Creating mechanical cutouts.
- Generating segmented armor.
- Assigning materials.
- Generating sharp planar chamfers.
- Setting pivots.
- Creating armatures.
- Creating animation actions.
- Exporting GLB assets.
- Rendering reference views.
- Counting geometry.
- Checking mesh integrity.

All final assets must have:

- Correct scale.
- Correct orientation.
- Meaningful names.
- Predictable origins.
- Applied transforms where appropriate.
- Correct normals.
- Flat visible surface shading.
- Clean topology.
- Appropriate UV coordinates.
- Consistent material naming.
- Efficient geometry.
- Functional animation pivots.
- No unintended floating geometry.
- No accidental duplicate faces.
- No obvious z-fighting.
- No unintended clipping.

Save editable Blender source files.

Save reproducible generation scripts.

Export optimized GLB models for Three.js.

Reuse the repository's existing asset pipeline whenever practical.

If Blender MCP is unavailable, explicitly report the connection
problem, create the reproducible modeling scripts and continue
working on independent implementation tasks.

Do not pretend that a Blender operation was executed when it was not.

Do not silently replace missing production models with permanent
primitive placeholders.

============================================================
06. MANDATORY VISUAL REVIEW PROCESS
============================================================

For each major asset:

1. Inspect the supplied visual reference.
2. Analyze its silhouette and proportions.
3. Create the initial mesh.
4. Construct secondary mechanical and anatomical forms.
5. Add functional details.
6. Assign materials.
7. Render multiple views.
8. Inspect the actual rendered images.
9. Compare them against the reference.
10. Identify visual weaknesses.
11. Correct the mesh.
12. Repeat until the visual quality is convincing.
13. Export the asset.
14. Inspect it inside the game.
15. Correct scale and lighting discrepancies.

Render the following views for major assets:

- Front
- Back
- Left
- Right
- Top
- Bottom
- Front three-quarter
- Rear three-quarter
- Relevant gameplay perspective

Use consistent orthographic cameras for turnaround references.

Use perspective cameras for actual gameplay previews.

Do not assume an asset looks good because its generation script
completed without errors.

Actually inspect the resulting images.

Check the appearance of every model at gameplay distance.

Create a visual review directory containing reference renders.

============================================================
07. THE RUNNER — R-01 PATHFINDER
============================================================

Create the complete playable Runner character.

Use the provided Runner turnaround image as the primary design
reference.

The character must have realistic adult human proportions with
an athletic, agile build.

Height:
Approximately 1.85 meters, adapted to the existing world scale.

The Runner must appear capable of sprinting, climbing, dodging,
fighting and surviving mechanical hazards.

Maintain realistic shoulder width, limb lengths, hand sizes,
foot proportions and joint positions.

Avoid exaggerated superhero proportions.

The armor should follow the anatomical structure underneath.

Construct a complete character from all directions.

HELMET

Create an enclosed angular helmet.

Features:

- Ivory ceramic exterior.
- Central orange stripe running across the crown.
- Narrow cyan horizontal illuminated visor.
- Recessed black visor housing.
- Angular cheek protection.
- Faceted jaw protection.
- Rear ventilation panels.
- Side communication modules.
- Segmented neck connection.
- Angular forehead planes.
- Small maintenance markings.
- Restrained surface scratches.

No exposed face.

No spherical skull mesh.

Create the helmet using manually designed planar surfaces.

The helmet must look convincing from profile, rear and overhead.

NECK

Construct a flexible segmented graphite neck guard.

Add a distinctive raised orange collar.

Separate the collar from the head so the helmet can rotate
without visibly clipping through armor.

TORSO

Create an anatomically shaped tactical undersuit.

Add:

- Multi-plane upper chest protection.
- Ivory ceramic breastplate.
- Orange diagonal identification stripe.
- Segmented abdominal protection.
- Rear attachment rails.
- Black shoulder harness.
- Recessed maintenance panel.
- Small identification markings.
- Rectangular armor connections.
- Functional ventilation slits.
- Subtle material wear.

Keep the waist flexible enough for bending and twisting.

SHOULDERS

Use layered graphite armor with angular upper surfaces.

Avoid oversized shoulder pads.

Allow the shoulder armor to move with the upper arms.

Prevent intersections when raising weapons or extending the hands.

RIGHT ARM

The right arm is the primary combat interface.

Create a modular energy gauntlet featuring:

- Heavy graphite structural frame.
- Ivory exterior armor plates.
- Orange diagonal identifying stripe.
- Three rectangular cyan charge indicators.
- Mechanical locking rails.
- Retractable armor components.
- Rectangular palm emitter.
- Cooling fins.
- Segmented wrist protection.
- Individual finger armor.
- A functional attachment point for weapon modules.

The gauntlet must visibly respond to charging, firing,
cooldowns and ability activation.

LEFT ARM

Create a slimmer tactical forearm.

Add an Oracle communication terminal.

The terminal must have:

- Orange angular protective housing.
- Black recessed display.
- Cyan directional chevrons.
- Dynamic symbols.
- Connection status.
- Warning states.
- Glitching signal-loss states.
- Rectangular notification indicators.

The terminal must receive actual gameplay information.

HANDS

Create two detailed articulated hands.

Each hand must have five correctly positioned fingers.

Construct separate finger segments.

Create convincing knuckle transitions.

Use angular planar anatomy.

Ensure the thumb has a functional position and rotation.

Include individual finger bones and appropriate skin weights.

Create hand poses for:

- Relaxed idle.
- Open palm.
- Closed fist.
- Weapon gripping.
- Laser firing.
- Charging.
- Reaching.
- Activating switches.
- Parrying.
- Inspecting equipment.
- Holding the wrist terminal.
- Receiving damage.

BACKPACK

Create a compact rectangular energy reactor.

Features:

- Reinforced graphite casing.
- Three illuminated cyan energy cells.
- Angular side rails.
- Recessed cooling panels.
- Orange safety tabs.
- Mechanical attachment brackets.
- Subtle warning markings.
- Visible connection to the torso harness.

The three energy cells should display actual ability availability
where appropriate.

The backpack must remain readable from the Oracle's elevated view.

WAIST

Create a modular tactical belt.

Include:

- Angular belt buckle.
- Small utility compartments.
- Equipment mounting points.
- Energy cartridge storage.
- Flexible waist protection.
- Asymmetrical maintenance pouch.

LEGS

Create anatomically convincing thighs, knees and calves.

Use:

- Graphite technical fabric.
- Segmented tactical panels.
- Angular thigh protection.
- Two functional storage straps.
- Small orange release tabs.
- Layered knee guards.
- Ivory shin plates.
- Mechanical ankle protection.
- Faceted fabric folds.

BOOTS

Create reinforced industrial running boots.

Add:

- Angular toe protection.
- Layered heel support.
- Segmented soles.
- Visible tread patterns.
- Ankle reinforcement.
- Mechanical impact absorbers.
- Orange identification markings.

Create detailed undersides.

Make sure the feet contact the ground correctly.

============================================================
08. CHARACTER RIGGING
============================================================

Create a complete functional skeletal rig.

Include appropriate bones for:

- Root
- Pelvis
- Lower spine
- Middle spine
- Upper spine
- Chest
- Neck
- Head
- Left and right clavicles
- Upper arms
- Forearms
- Hands
- Individual fingers
- Thighs
- Shins
- Feet
- Toes
- Shoulder armor
- Gauntlet panels
- Palm emitter
- Backpack components
- Weapon attachment sockets
- Wrist terminal

Use appropriate constraints and inverse kinematics in Blender
where useful.

Bake required animations for GLB compatibility.

Prevent unwanted deformation of rigid armor pieces.

Use rigid bone attachment for mechanical components where
appropriate.

Use properly weighted deformation for the undersuit.

Test extreme poses.

Check:

- Shoulder deformation.
- Elbow movement.
- Finger articulation.
- Wrist alignment.
- Knee bending.
- Foot placement.
- Weapon grip alignment.
- Armor intersections.
- Backpack clipping.

============================================================
09. REQUIRED RUNNER ANIMATIONS
============================================================

Produce actual animation clips.

Do not leave animation names connected to empty actions.

Create:

Idle_Breathing
Idle_Alert
Idle_LowHealth
Idle_Inspect
Walk_Forward
Walk_Backward
Walk_Left
Walk_Right
Run_Forward
Sprint
Sprint_Start
Sprint_Stop
Crouch_Start
Crouch_Idle
Crouch_Walk
Crouch_End
Jump_Start
Jump_Air
Jump_Land
Heavy_Landing
Dash_Forward
Dash_Backward
Dash_Left
Dash_Right
Weapon_Equip
Weapon_Holster
Weapon_Switch
Palm_Charge
Palm_Fire
Palm_Overheat
Melee_Attack_01
Melee_Attack_02
Melee_Attack_03
Block
Parry
Interact
Trap_Disable
Terminal_Check
Oracle_Receive
Hit_Front
Hit_Back
Hit_Left
Hit_Right
Stunned
Recover
Death_01
Death_02
Victory

Suggested timing:

Idle breathing: 4 seconds.
Walking cycle: 0.85 seconds.
Sprint cycle: 0.55 seconds.
Jump anticipation: 0.15 seconds.
Landing: 0.30 seconds.
Dash: 0.25 seconds.
Weapon equip: 0.40 seconds.
Weapon switch: 0.35 seconds.
Palm charge: 0.65 seconds.
Trap interaction: 0.80 seconds.
Damage response: 0.25 seconds.
Death collapse: 1.40 seconds.

Make timing adjustable to actual gameplay.

Implement clean state transitions.

Avoid foot sliding.

Avoid snapping between poses.

Blend upper body and lower body animation when appropriate.

Make directional movement compatible with combat.

Ensure AI-controlled and remote Runners display appropriate
animations.

============================================================
10. FIRST-PERSON VIEWMODEL
============================================================

Create dedicated first-person arms and hands using the same
visual design as the full character.

Use the provided first-person reference image.

The first-person model must be detailed because it will occupy
a significant portion of the screen.

RIGHT SIDE

Display the gauntlet and active weapon.

LEFT SIDE

Display the Oracle communication terminal.

Create natural movement for:

- Breathing.
- Walking.
- Sprinting.
- Jumping.
- Landing.
- Looking around.
- Aiming.
- Charging.
- Attacking.
- Switching weapons.
- Receiving damage.
- Checking the terminal.

Implement:

- Controlled weapon sway.
- Subtle camera recoil.
- Responsive hand movement.
- Movement-dependent arm positions.
- Sprint lowering.
- Landing compression.
- Smooth equipment transitions.
- Independent viewmodel positioning.
- Wall clipping prevention.

Avoid excessive camera shaking.

Provide reduced camera motion settings.

Avoid blocking the center of the screen.

Ensure first-person animation events match actual gameplay events.

The palm beam should visually originate from the palm emitter.

The effect should travel toward the actual target determined
by gameplay targeting.

Keep first-person visual effects synchronized with remote
third-person animations.

============================================================
11. ORACLE WRIST COMMUNICATION
============================================================

Implement a functional dynamic wrist display.

The display should communicate Oracle commands.

Commands:

LEFT
Two cyan left-facing chevrons.

RIGHT
Two cyan right-facing chevrons.

FORWARD
Two cyan forward chevrons.

BACK
Reverse direction arrow.

STOP
Two red horizontal warning bars.

DANGER
Angular red warning symbol.

TRAP
Orange X symbol.

ENEMY
Red targeting brackets.

SAFE
Green rectangular confirmation mark.

SIGNAL LOST
Fragmented violet glitch patterns.

EXIT OPEN
Green unlocking animation.

Implement corresponding short audio signals.

Use rectangular fragments during transitions.

Allow the Oracle to place temporary directional markers on
valid maze surfaces.

Project double chevrons onto the floor.

Ensure that markers:

- Follow the correct world orientation.
- Never float above unrelated geometry.
- Disappear after their intended duration.
- Respect maze walls.
- Do not reveal hidden information improperly.
- Remain readable against dark and light surfaces.

============================================================
12. COMPLETE TRAP SYSTEM
============================================================

Use the four provided trap reference sheets.

Create 24 fully modeled primary traps and 12 additional traps.

Every trap must include:

- Unique model.
- Unique recognizable silhouette.
- Valid placement footprint.
- Defined orientation.
- Dormant state.
- Armed state.
- Warning state.
- Activation animation.
- Active gameplay behavior.
- Recovery animation.
- Cooldown state.
- Disabled state.
- Destruction state where applicable.
- Sound effects.
- Gameplay counterplay.
- Architect preview.
- Relevant Oracle representation.
- Appropriate collision logic.
- Multiplayer synchronization.

Avoid creating traps that only exist visually.

Create reusable trap machinery components.

Standard components include:

- Graphite steel housing.
- Recessed rectangular panels.
- Yellow hazard stripes.
- Red activation lights.
- Angular mechanical rails.
- Rectangular telescoping supports.
- Warning symbols.
- White control fuses marked with a black X.

White X control fuses are destructible gameplay weak points.

Place them where players can reasonably see and interact with them.

Use readable activation warnings.

Avoid unavoidable instant deaths.

============================================================
13. FLOOR TRAPS
============================================================

T01 — NEEDLE BED
Cost: 30

Create a recessed floor panel containing rows of angular
triangular spikes.

Create separate moving spike assemblies.

Include mechanical floor slots and warning lights.

Animation:

- Floor sensor activates.
- Red seams illuminate.
- Mechanical locking sound.
- Spikes rise rapidly.
- Spikes remain extended briefly.
- Spikes retract.
- Cooling lights switch off.

Counterplay:
Jump, time movement or destroy the control fuse.

T02 — DROP TILE
Cost: 45

Create a segmented floor with two angular opening doors.

Include:

- Hinged floor panels.
- Interior shaft.
- Warning markings.
- Recessed mechanical supports.
- Dark interior surfaces.

The collision surface must change when the doors open.

Provide a recoverable failure state or balanced fall consequence.

T03 — VISE
Cost: 40

Create two opposing mechanical jaws that slide inward along
rectangular tracks.

Include angular teeth and warning lights.

Temporarily immobilize the Runner when caught.

Provide an escape interaction.

T04 — KICK PLATE
Cost: 35

Create a hinged floor ramp.

Include telescoping rectangular lifting supports.

Display large yellow directional chevrons.

Allow the Architect to configure the launch direction.

Animate the physical ramp before applying movement.

T05 — TAR GRID
Cost: 25

Create a recessed grate containing dark crystalline angular
material.

Generate irregular sharp fragments emerging through the grid.

Apply a temporary movement reduction of approximately 60%.

Animate fragments forming around the Runner's feet.

T06 — HEAT SEAM
Cost: 35

Create alternating furnace channels beneath metal floor slats.

Animate heat building from dark orange to bright orange.

Add controlled heat distortion where performance allows.

Apply damage only during the active phase.

============================================================
14. WALL TRAPS
============================================================

T07 — PRESS
Cost: 55

Create a large industrial crushing wall.

Use multiple rectangular telescoping beams.

Add reinforced steel surfaces, red warning teeth and hazard
markings.

Animate extension, impact, hold and retraction.

Synchronize the damaging area with the actual moving wall.

T08 — REDLINE
Cost: 40

Create opposing rectangular emitter pylons.

Generate parallel red energy lines using rectangular beam
geometry.

Add recessed emitters, individual activation lights and a
destructible control panel.

Allow activation patterns and timing variations.

T09 — CLEAVER
Cost: 45

Create overhead industrial machinery containing a descending
angular mechanical slab.

Include rail supports and red warning illumination.

Animate unlocking, descent, impact and return.

T10 — VOLLEY
Cost: 35

Create a wall-mounted array of rectangular energy emitters.

Fire stylized fictional energy projectiles.

Use angular projectiles and straight geometric trails.

Implement clear preparation and firing phases.

T11 — CROSSWIND
Cost: 30

Create a bank of rectangular industrial air outlets.

Use layered planar vanes.

Display straight translucent air streaks.

Push the Runner laterally while active.

T12 — SWEEPER
Cost: 30

Create a low moving mechanical barrier connected to a rail.

Include angular warning surfaces and red illuminated edges.

Animate its movement across the corridor.

Allow the Runner to jump over it.

============================================================
15. DECEPTION TRAPS
============================================================

T13 — FALSE EXIT
Cost: 60

Create a convincing false escape door.

Include green emergency signage and industrial locking panels.

When activated, reveal hidden red mechanical sections.

Ensure the Oracle can distinguish the false exit through
appropriate gameplay information.

T14 — MIMIC CACHE
Cost: 40

Create an ivory industrial supply container.

Inside it, conceal an angular mechanical trap.

Animate the lid opening and internal machinery deploying.

Provide subtle clues that skilled players can recognize.

T15 — GHOST WALK
Cost: 50

Create a projected holographic floor above a recessed pit.

Use translucent rectangular panels and digital fragments.

Animate projection failure and restoration.

T16 — TURNCOAT
Cost: 25

Create directional signs capable of displaying misleading
directions.

Use angular arrow graphics.

Create subtle interference clues.

Keep genuine Oracle wrist communication visually distinguishable.

T17 — ECHO
Cost: 35

Create a small angular projection platform.

Generate an animated faceted holographic humanoid decoy.

Include fragmented rectangular afterimages.

The decoy should create believable movement and audio.

T18 — BLIND WALL
Cost: 45

Create a folding industrial wall emerging from the floor.

Use separate articulated metal sections.

Animate mechanical unfolding, locking and collapsing.

Ensure temporary obstruction cannot permanently prevent escape.

============================================================
16. CONTROL TRAPS
============================================================

T19 — JAMMER
Cost: 65

Create four vertical angular antenna blades.

Use violet interference effects.

Implement temporary disruption of Oracle communication.

Animate signal corruption on the Runner's wrist.

Display appropriate status information to the Oracle.

T20 — TETHER
Cost: 40

Create two angular anchor posts.

Connect them using a segmented zigzag energy strand.

Restrict movement when triggered.

Provide breakable energy anchors.

T21 — STASIS
Cost: 60

Create an angular containment platform.

Deploy translucent cubic containment panels.

Temporarily immobilize the Runner.

Provide a balanced maximum duration and escape interaction.

T22 — LOCKDOWN
Cost: 55

Create an overhead industrial gate with descending rectangular
bars.

Animate each section mechanically.

Implement emergency release and timed reopening.

T23 — BEACON
Cost: 30

Create an alarm module with nested angular speaker openings.

Generate rectangular expanding visual signals.

Attract nearby enemies using the actual AI perception system.

T24 — RECALL
Cost: 75

Create paired violet teleportation platforms.

Use concentric square outlines and rising polygon fragments.

Allow valid paired placement.

Teleport the Runner to a previously validated location.

Prevent infinite teleport loops.

Prevent teleporting into walls or unavoidable hazards.

============================================================
17. ADDITIONAL TRAPS
============================================================

Create the following additional functional traps after completing
the primary collection.

T25 — BLACKOUT

Industrial overhead power module.

Temporarily disables corridor lighting.

Use emergency strips where necessary for readability.

T26 — GRAVITY SHIFT

Angular floor-mounted gravity projector.

Temporarily changes jump height and movement characteristics.

T27 — MIRROR HALL

Large segmented reflective wall panels.

Creates misleading corridor reflections or projections.

T28 — BATTERY LEECH

Rectangular energy extraction terminals.

Temporarily drains ability energy.

T29 — SILENCE

Sound suppression machinery.

Temporarily disrupts selected ability functions.

T30 — PULSE FLOOR

Geometric floor panels activating in rhythmic patterns.

Provide visible timing information.

T31 — RUST FIELD

Industrial degradation field.

Temporarily reduces armor effectiveness.

T32 — HUNTER NEST

Mechanical deployment container.

Releases small angular robotic enemies.

T33 — REVERSE GATE

Directional mechanical gate.

Allows movement through one direction.

Validate that an escape route remains possible.

T34 — PHANTOM PING

Counterfeit navigation projector.

Generates misleading environmental guidance.

Preserve readable differences between genuine and false signals.

T35 — SHIFTING CORRIDOR

Modular moving wall structure.

Changes selected corridor connections.

Perform reachability validation before applying changes.

T36 — COUNTDOWN

Floor-mounted countdown device.

Displays a segmented rectangular timer.

Requires leaving its area before activation.

============================================================
18. TRAP BALANCING AND VALIDATION
============================================================

Create a centralized trap configuration system.

Store balance parameters in editable data.

Include:

- ID
- Name
- Category
- Placement cost
- Damage
- Activation delay
- Duration
- Cooldown
- Trigger distance
- Detection rules
- Placement footprint
- Orientation rules
- Destructible health
- Counterplay
- Interaction tags
- Maximum placement count

Validate every placement.

Prevent:

- Overlapping incompatible machinery.
- Unreachable exits.
- Fully blocked spawn positions.
- Inescapable immobilization chains.
- Endless teleportation.
- Unavoidable permanent lockdowns.
- Trap mechanisms intersecting neighboring walls.
- Trap activation through unrelated walls.
- Player spawning inside active machinery.
- Unfair automatic death sequences.

Support combinations such as:

Tar Grid + Press.
Crosswind + Drop Tile.
Jammer + Turncoat.
Beacon + Lockdown.
Blackout + Echo.
Kick Plate + Redline.

Combinations must preserve meaningful counterplay.

Use a shared crowd-control resistance or immunity window to
prevent unfair repeated immobilization where needed.

============================================================
19. WEAPON SYSTEM — RELICS
============================================================

Create six original fictional energy-based weapons.

Use the provided RELICS image as the main visual reference.

Each weapon must have:

- Detailed Blender model.
- First-person representation.
- Third-person representation.
- Correct grip placement.
- Equipment attachment point.
- Equip animation.
- Holster animation.
- Idle animation.
- Primary attack.
- Secondary attack.
- Recovery animation.
- Inspect animation.
- Energy or cooldown feedback.
- Unique sound.
- Unique visual effects.
- Inventory preview.
- Correct gameplay collision and targeting.
- Multiplayer synchronization.

Allow the Runner to equip three weapons from the available six.

Allow switching between equipped weapons during gameplay.

Support keyboard selection and scroll wheel selection.

Make controls configurable.

Prevent weapon switching exploits.

Maintain visible continuity during weapon changes.

============================================================
20. W01 — LANCE
============================================================

Signature palm-mounted energy gauntlet.

Construct:

- Individual armored finger segments.
- Rectangular cyan palm energy crystal.
- Angular ceramic palm protection.
- Recessed graphite mechanical frame.
- Three charge indicators.
- Retractable forearm armor.
- Rectangular cooling vents.
- Orange identification markings.

Primary attack:
Rapid energy pulses.

Initial suggested damage:
18 per successful pulse.

Secondary attack:
Charged continuous energy beam.

The beam can disable destructible trap fuses and damage enemies.

Animation:

1. Fingers extend.
2. Palm rotates toward target.
3. Armor panels separate.
4. Cyan charge indicators activate sequentially.
5. Palm crystal brightens.
6. Energy beam appears.
7. Fingers respond to recoil.
8. Beam disappears.
9. Cooling panels retract.

Create an angular beam with a bright white-cyan core,
cyan rectangular outer layers and small geometric fragments.

Avoid circular muzzle flashes.

============================================================
21. W02 — SWITCHBACK
============================================================

Create an angular returning energy boomerang.

Features:

- Two cyan crystalline tips.
- Ivory ceramic central frame.
- Graphite understructure.
- Orange identification stripe.
- Central hand grip.
- Sharp asymmetric mechanical detailing.

Primary attack:
Throwable returning weapon.

Suggested damage:
35 per valid hit.

Secondary attack:
Rebound between up to three eligible marked enemies.

Implement a visible returning trajectory.

Animate the hand catching the returning weapon.

Prevent accidental repeated damage from the same collision.

============================================================
22. W03 — BREACH
============================================================

Create a heavy mechanical combat fist.

Features:

- Three illuminated cyan knuckle plates.
- Reinforced articulated fingers.
- Graphite mechanical armature.
- Heavy ivory armor.
- Rectangular impact components.
- Orange identification markings.
- Deployable reinforcement panels.

Primary attack:
Heavy close-range impact.

Suggested damage:
85.

Secondary attack:
Seismic Break.

The Runner slams the ground.

Create expanding angular ground fractures and a square shockwave.

Push nearby enemies away.

Damage compatible trap mechanisms.

Include strong anticipation and recovery animations.

============================================================
23. W04 — THREAD
============================================================

Create a futuristic energy bow.

Features:

- Upper and lower angular floating limbs.
- Ivory exterior.
- Graphite structural frame.
- Orange identification stripe.
- Cyan energy string.
- Rectangular aiming brackets.
- Forming energy projectile.

Primary attack:
Charged precision energy projectile.

Suggested maximum damage:
75.

Secondary attack:
Piercing Thread.

Release a charged fictional energy projectile capable of
passing through multiple enemies.

Animate both hands.

Animate draw tension.

Animate the limbs responding to stored energy.

Display charge visually without excessive HUD clutter.

============================================================
24. W05 — SPLITTER
============================================================

Create a crystalline energy sword.

Features:

- Translucent cyan faceted blade.
- Straight rectangular blade surfaces.
- Internal fractured energy patterns.
- Reinforced graphite grip.
- Angular ceramic guard.
- Orange details.
- Mechanical locking components.

Primary attack:
Three-hit melee combination.

Suggested base damage:
45.

Secondary attack:
Divide.

Release a traveling angular energy slash.

Create separate attack animations for:

- Horizontal slash.
- Diagonal slash.
- Heavy downward attack.
- Special attack.
- Recovery.
- Parry.

Synchronize damage windows with visible blade movement.

============================================================
25. W06 — ANCHOR
============================================================

Create a futuristic three-pronged energy grappling device.

Features:

- Three independent angular claws.
- Floating mechanical segments.
- Cyan energy core.
- Graphite central structure.
- Rectangular segmented energy tether.
- Ivory exterior panels.
- Orange markings.

Primary attack:
Launch the energy anchor.

Suggested damage:
25.

Secondary attack:
Extraction.

Pull lightweight enemies toward the Runner.

Pull the Runner toward valid designated grapple points.

Animate:

- Claws opening.
- Energy connection.
- Anchor flight.
- Attachment.
- Tether tension.
- Retraction.
- Mechanical reset.

Prevent movement through walls.

Validate destination clearance.

Prevent access to unintended areas.

============================================================
26. ABILITY SYSTEM
============================================================

Create twelve functional abilities.

Allow selection of three abilities before the round.

Use configurable input bindings.

Display ability readiness through rectangular HUD indicators
and Runner equipment lights.

All cooldowns must be synchronized with actual gameplay.

Use the following values as initial balance targets.

A01 — PHASE DASH

Cooldown: 6 seconds.

Move approximately four meters rapidly in the selected direction.

Use cyan fragmented afterimages.

Prevent passing through solid walls or escaping the maze.

A02 — OVERDRIVE

Cooldown: 18 seconds.

Increase movement speed by 40% for five seconds.

Create orange geometric speed streaks.

Animate additional boot and reactor illumination.

A03 — AIR STEP

Cooldown: 8 seconds.

Allow a second jump while airborne.

Create a temporary square energy platform beneath the feet.

Shatter the platform into rectangular fragments.

A04 — REWIND

Cooldown: 30 seconds.

Return the Runner to a valid location occupied approximately
three seconds earlier.

Record recent movement history.

Validate the historical position before returning.

Define resource and health restoration separately.

Default to restoring position only.

A05 — HARDLIGHT

Cooldown: 16 seconds.

Deploy a directional rectangular energy shield.

Build the shield using layered transparent polygon panels.

Block eligible incoming attacks.

Define shield health and duration.

A06 — STASIS FIELD

Cooldown: 22 seconds.

Temporarily slow nearby enemies and compatible moving traps.

Use a translucent angular containment volume.

Avoid modifying unrelated global game timing.

A07 — RECONSTRUCTION

Cooldown: 30 seconds.

Gradually restore 30 health.

Animate small ivory geometric repair fragments connecting
to damaged armor.

Clamp health to the maximum.

A08 — PARRY

Cooldown: 5 seconds.

Create a short timing window that deflects eligible attacks.

Use intersecting angular cyan light planes.

Provide clear successful and unsuccessful feedback.

A09 — PULSE SCAN

Cooldown: 15 seconds.

Reveal nearby traps for a limited duration.

Use expanding rectangular wireframe boundaries.

Outline relevant mechanisms.

Respect maze visibility and gameplay rules.

A10 — EMP

Cooldown: 25 seconds.

Temporarily disable compatible electronic traps.

Use violet angular electrical fractures.

Do not disable mechanically independent traps unless explicitly
configured.

A11 — AFTERIMAGE

Cooldown: 20 seconds.

Create a moving holographic Runner decoy.

Use fragmented cyan polygon surfaces.

Allow eligible enemies to investigate the decoy.

A12 — ORACLE LINK

Cooldown: 35 seconds.

Temporarily restore disrupted communication.

Reveal recent valid Oracle markers.

Use animated rectangular signal indicators.

Ensure all abilities have:

- Activation feedback.
- Appropriate animation.
- Audio.
- Active duration.
- Cooldown.
- Failure feedback.
- Multiplayer synchronization.
- Clear cancellation rules.
- Appropriate AI behavior.

============================================================
27. LOADOUT SYSTEM
============================================================

Create a complete pre-round loadout interface.

Allow the Runner to select:

- Three weapons.
- Three abilities.

Display each item with:

- Actual rendered asset preview.
- Name.
- Description.
- Damage or effect.
- Cooldown.
- Category.
- Equipped state.
- Unlock requirements.
- Relevant controls.

Create recommended presets.

SPEEDRUNNER

Weapons:
Lance, Splitter, Anchor.

Abilities:
Phase Dash, Air Step, Overdrive.

DESTROYER

Weapons:
Breach, Lance, Splitter.

Abilities:
Hardlight, Reconstruction, Parry.

STRATEGIST

Weapons:
Thread, Switchback, Lance.

Abilities:
Pulse Scan, EMP, Oracle Link.

TRICKSTER

Weapons:
Anchor, Switchback, Splitter.

Abilities:
Afterimage, Rewind, Phase Dash.

Preserve existing shop ownership.

Prevent selecting locked equipment without buying it.

Allow the player to inspect the entire collection.

Save valid loadouts.

Allow weapon switching during gameplay.

Where compatible with existing game rules, implement designated
equipment terminals for changing the active loadout during a round.

============================================================
28. ENEMY VISUAL AND GAMEPLAY IMPROVEMENTS
============================================================

Inspect existing enemy types.

Preserve their functional identities.

Improve their models, movement, animations, sounds and behavior
using the same angular industrial design language.

Where appropriate, expand the roster with original enemies.

E01 — THE STALKER

Lean humanoid mechanical hunter.

Long angular limbs.

Forward-leaning posture.

Narrow red sensor strip.

Fast pursuit behavior.

Uses corners and investigates sounds.

E02 — THE BRUTE

Heavy industrial containment unit.

Massive angular torso.

Reinforced fists.

Thick rectangular shoulder machinery.

Slow movement and clearly telegraphed heavy attacks.

E03 — THE CRAWLER

Low-profile four-legged maintenance machine.

Sharp articulated mechanical legs.

Moves quickly across the floor.

Uses short attack bursts.

E04 — THE WARDEN

Armored corridor guardian.

Carries a large rectangular defensive barrier.

Protects important maze positions.

E05 — THE SCANNER

Floating angular reconnaissance drone.

Construct it from a faceted central body and independent
rectangular stabilizer panels.

Projects a visible red detection volume.

Alerts nearby enemies.

E06 — THE MIMIC

A distorted mechanical imitation of the Runner.

Uses broken movement patterns and misleading sounds.

Ensure the player can identify it through visual and audio cues.

Create animations appropriate to each enemy:

Idle.
Patrol.
Suspicious.
Investigate.
Alert.
Chase.
Attack preparation.
Attack.
Recovery.
Take damage.
Stun.
Death.
Mechanical shutdown.

Implement appropriate pathfinding.

Respect walls, movable obstacles and closed gates.

Do not allow enemies to see through solid walls.

Create hearing and investigation behavior.

Respect Architect-created patrol routes.

Avoid enemies constantly overlapping each other.

Provide recovery behavior for stuck AI.

============================================================
29. MAZE ENVIRONMENT ART
============================================================

Improve the complete maze environment.

Create modular industrial architectural assets.

Include:

- Concrete wall sections.
- Reinforced corners.
- Wall intersections.
- Floor panels.
- Ceiling panels.
- Door frames.
- Industrial support columns.
- Recessed lighting strips.
- Angular ventilation panels.
- Electrical maintenance panels.
- Equipment storage units.
- Drainage grates.
- Directional signs.
- Warning signs.
- Sector markings.
- Maintenance doors.
- Observation windows.
- Industrial barriers.
- Final escape chamber.
- Spawn chamber.

Everything must have an architectural or gameplay purpose.

Do not place meaningless stairs.

Do not create stairs leading nowhere.

Do not place random boxes in corridors.

Do not obstruct navigation with decorative objects.

Keep collision consistent with the visible environment.

Create multiple modular variations to avoid repetitive walls.

Use restrained environmental storytelling.

Examples:

- Scratches near active trap mechanisms.
- Damaged wall sections.
- Former Runner identification markings.
- Emergency equipment storage.
- Sector numbers painted on concrete.
- Mechanical access panels near corresponding machinery.
- Inactive surveillance terminals.
- Failed experimental equipment.

Use floor and wall markings to help players remember locations.

============================================================
30. ENVIRONMENT THEMES
============================================================

Create modular visual themes that can share the same gameplay
architecture.

SECTOR 01 — THE FOUNDRY

Dark industrial steel.
Orange furnace illumination.
Heavy machinery.
Heat distortion.
Large structural supports.

SECTOR 02 — CONTAINMENT

Ivory facility panels.
Red emergency markings.
Observation windows.
Sterile experimental equipment.
Controlled white lighting.

SECTOR 03 — BLACKSITE

Graphite surfaces.
Low lighting.
Sparse emergency strips.
Heavy security machinery.
Damaged communication infrastructure.

SECTOR 04 — THE REACTOR

Cyan energy channels.
Exposed angular reactor geometry.
Vertical energy panels.
Dark metal structures.
Electrical disruptions.

SECTOR 05 — THE ARCHIVE

Tall industrial data cabinets.
White identification markings.
Wireframe projections.
Geometric information displays.
Abandoned research equipment.

Each theme must retain consistent collision dimensions and
recognizable gameplay assets.

============================================================
31. THE FINAL ESCAPE DOOR
============================================================

Create a large memorable final door.

The door should feel like the central objective of the game.

Features:

- Large reinforced angular steel frame.
- Multiple independently moving locking mechanisms.
- Rectangular magnetic anchor systems.
- Large central segmented door panels.
- Orange safety markings.
- Red locked indicators.
- Cyan Oracle connection indicators.
- Green unlocked indicators.
- Recessed mechanical tracks.
- Large exit identification.
- Emergency control terminal.

Create an actual mechanical unlocking sequence.

Sequence:

1. Runner arrives at the final chamber.
2. Oracle receives puzzle access.
3. Connection indicators illuminate.
4. Puzzle progress activates locking segments.
5. Individual locks retract.
6. Warning lights change state.
7. Central panels separate.
8. Secondary safety doors retract.
9. Escape corridor becomes visible.
10. Runner reaches extraction.

Create corresponding mechanical audio.

Ensure geometry, collision and game state remain synchronized.

============================================================
32. ORACLE PUZZLE SYSTEM
============================================================

Improve existing puzzles and create additional varieties.

Use angular, grid-based interfaces.

Puzzle examples:

- Connect power routes across a grid.
- Restore interrupted signal paths.
- Match geometric symbols.
- Rotate angular circuit sections.
- Reconstruct a fragmented floor plan.
- Arrange security sequences.
- Coordinate timed locking mechanisms.
- Identify matching Runner and Oracle information.
- Align rectangular transmission frequencies.
- Solve a multi-stage escape authorization sequence.

Every generated puzzle must be solvable.

Include puzzle validation.

Use deterministic seeds where appropriate.

Provide clear progress feedback.

Do not rely exclusively on color recognition.

Use symbols, shape orientation and text.

During the final puzzle, keep the Runner involved through
survival, interaction or communication.

Avoid excessive waiting.

============================================================
33. USER INTERFACE DESIGN
============================================================

Redesign the interface using:

- Neo-brutalism.
- Swiss grid typography.
- Industrial technical documentation.
- Angular graphics.
- Square borders.
- High contrast.
- Strong alignment.
- Controlled negative space.
- Restrained animation.

STRICTLY PROHIBITED:

- border-radius greater than zero.
- rounded utility classes.
- rounded buttons.
- rounded cards.
- circular avatars.
- circular health bars.
- circular loading spinners.
- circular ability icons.
- pill-shaped buttons.
- soft bubbly interface components.

Apply the following global CSS within the DEAD END application.

*,
*::before,
*::after {
    border-radius: 0px !important;
}

Ensure third-party components follow the same rules.

Do not apply unrelated global changes to the separate game
in the repository.

Use meaningful typography hierarchy.

Suggested typography:

- Condensed industrial uppercase headings.
- Readable geometric sans-serif body text.
- Monospaced numerical information.

Create a consistent design system with reusable variables.

Style all:

- Main menu.
- Lobby.
- Role selection.
- Settings.
- Loadout selection.
- Shop.
- Weapon inspection.
- Ability selection.
- Trap selection.
- Architect controls.
- Oracle controls.
- Runner HUD.
- Pause menu.
- Death screen.
- Victory screen.
- Round statistics.
- Notifications.
- Tooltips.
- Confirmation dialogs.
- Loading screens.

No default browser-looking controls.

Ensure responsive layout across common desktop resolutions.

============================================================
34. RUNNER HUD
============================================================

Keep the HUD minimal and readable.

BOTTOM LEFT

- Health represented by segmented rectangular bars.
- Armor indicators.
- Energy information.
- Connection status.

BOTTOM CENTER

- Three ability slots.
- Rectangular cooldown fills.
- Key bindings.
- Remaining duration indicators.

BOTTOM RIGHT

- Equipped weapon.
- Weapon energy.
- Current weapon mode.
- Three weapon selection slots.

TOP CENTER

- Round timer.
- Current objective.
- Important warnings.

CENTER

- Minimal angular crosshair.
- Square targeting brackets.
- Interaction prompts.
- Appropriate hit confirmation.

Avoid permanent oversized interface elements.

Use wrist information instead of duplicating every Oracle command.

Use restrained damage effects.

============================================================
35. ARCHITECT INTERFACE
============================================================

Create a professional maze construction interface.

Include:

- Modular grid.
- Snap placement.
- Valid placement previews.
- Invalid placement feedback.
- Rotation controls.
- Selection outlines.
- Undo.
- Redo.
- Delete.
- Construction budget.
- Remaining construction time.
- Trap categories.
- Enemy categories.
- Search and filtering.
- Patrol route editor.
- Maze validation.
- Spawn and exit indicators.
- Cost preview.
- Trap effect preview.
- Trigger area preview.
- Activation direction.
- Reachability feedback.
- Camera navigation.
- Optional grid overlay.
- Clear placement cancellation.

Use actual asset previews.

Provide distinguishable wireframe and material preview modes.

Avoid interface elements obscuring the construction area.

============================================================
36. ORACLE INTERFACE
============================================================

Create a tactical top-down view.

Include:

- Runner position.
- Runner orientation.
- Relevant maze walls.
- Selected route.
- Communication controls.
- Enemy information permitted by game rules.
- Trap information permitted by game rules.
- Temporary markers.
- Signal strength.
- Puzzle access.
- Emergency commands.
- Final door status.
- Camera zoom.
- Camera panning.

Use square position markers.

Use triangular directional indicators.

Use straight route segments.

Use clear cyan and white information graphics.

Present disrupted communication through controlled interference
effects without making the interface unusable.

============================================================
37. MATERIALS AND LIGHTING
============================================================

Implement a consistent PBR material system.

Suggested initial material parameters:

Ceramic armor:
Metalness 0.05.
Roughness 0.38.

Graphite structural metal:
Metalness 0.70.
Roughness 0.45.

Dark technical fabric:
Metalness 0.00.
Roughness 0.85.

Industrial steel:
Metalness 0.75.
Roughness 0.55.

Adjust based on actual lighting and rendering results.

Create:

- Ceramic surfaces.
- Painted metal.
- Dark structural metal.
- Concrete.
- Technical fabric.
- Glass-like planar panels.
- Energy crystals.
- Emissive warning surfaces.
- Hazard markings.
- Surface scratches.
- Edge wear.
- Recessed material transitions.

Avoid excessive procedural noise.

Avoid making every surface glossy.

Avoid uniform roughness.

Use lighting to communicate danger and direction.

Lighting features:

- Recessed rectangular ceiling lights.
- Local warning illumination.
- Controlled emissive effects.
- Contact shadows.
- Directional light shafts where appropriate.
- Subtle ambient occlusion where performance allows.
- Controlled bloom.
- Distance atmospheric effects.
- Emergency lighting.

Keep important enemies and hazards visible.

Do not use darkness to hide unfinished assets.

============================================================
38. VISUAL EFFECTS
============================================================

Create reusable angular VFX systems.

Include:

- Energy pulses.
- Palm beams.
- Rectangular sparks.
- Polygon debris.
- Mechanical impact fragments.
- Geometric dust particles.
- Electrical fractures.
- Angular shockwaves.
- Dash afterimages.
- Fragmented holograms.
- Rectangular shields.
- Trap activation warnings.
- Enemy shutdown fragments.
- Energy crystal charging.
- Teleportation fragments.
- Oracle floor arrows.

Do not use circular particles.

Do not use circular shockwaves.

Use custom polygonal meshes, straight strips, rectangular planes
and angular particle textures.

Create effect pooling.

Avoid excessive runtime allocation.

Ensure effects expire and clean themselves up properly.

============================================================
39. AUDIO DESIGN
============================================================

Improve the existing game audio system.

Use original audio, properly licensed resources or procedural
sound design.

Create distinct sounds for:

Runner:

- Footsteps on concrete.
- Footsteps on metal.
- Sprinting.
- Armor movement.
- Landing.
- Breathing.
- Low-health breathing.
- Gauntlet charging.
- Weapon switching.
- Wrist communication.
- Damage feedback.

Traps:

- Mechanical preparation.
- Warning signal.
- Activation.
- Impact.
- Retraction.
- Electrical shutdown.
- Fuse destruction.
- Alarm activation.
- Teleportation.
- Signal disruption.

Enemies:

- Idle mechanical sounds.
- Movement.
- Investigation.
- Detection.
- Chasing.
- Attack preparation.
- Attack impact.
- Damage.
- Shutdown.

Environment:

- Distant machinery.
- Electrical interference.
- Structural movement.
- Ventilation.
- Reactor hum.
- Emergency systems.
- Distant mechanical impacts.

Oracle:

- Directional notifications.
- Emergency warning.
- Signal interruption.
- Puzzle input.
- Puzzle success.
- Puzzle error.
- Door unlocking.

Use positional audio where appropriate.

Implement distance attenuation.

Prevent excessive overlapping sounds.

Provide separate volume controls for music, effects,
communication and ambient audio.

Create an adaptive musical atmosphere that responds to danger.

============================================================
40. MULTIPLAYER AND GAMEPLAY CORRECTNESS
============================================================

Preserve the existing multiplayer architecture.

Synchronize:

- Character position.
- Character orientation.
- Character animation state.
- Equipped weapon.
- Weapon activation.
- Ability activation.
- Damage.
- Health.
- Trap state.
- Enemy state.
- Oracle communication.
- Puzzle progress.
- Door state.
- Round completion.

Keep gameplay authority consistent with the existing architecture.

Validate important gameplay actions at the authoritative layer.

Prevent clients from independently deciding incompatible results.

Avoid duplicate damage events.

Avoid repeated ability activation during cooldown.

Handle:

- Joining.
- Leaving.
- Role assignment.
- Disconnection.
- Reconnection where supported.
- AI replacement.
- Round restart.
- Returning to lobby.
- Late asset loading.

Ensure selected equipment remains valid throughout these transitions.

============================================================
41. PERFORMANCE OPTIMIZATION
============================================================

This is a browser-based Three.js game.

Maintain visual quality without making it unplayable on
integrated graphics hardware.

Initial triangle budget targets:

Runner full body:
20,000 to 35,000 triangles.

First-person arms:
12,000 to 20,000 triangles.

Individual weapon:
4,000 to 12,000 triangles.

Basic trap:
500 to 2,000 triangles.

Complex trap:
2,000 to 5,000 triangles.

Standard enemy:
8,000 to 15,000 triangles.

Boss or exceptional enemy:
25,000 to 45,000 triangles.

These are starting targets.

Measure actual performance before changing visual quality.

Implement where appropriate:

- Shared materials.
- Shared geometry.
- Instanced repeated environmental components.
- Mesh reuse.
- Texture atlases.
- Efficient model loading.
- GLB compression where supported.
- Frustum culling.
- Distance-based detail levels.
- Object pooling.
- Particle limits.
- Adaptive effect complexity.
- Shadow quality settings.
- Selective dynamic lighting.
- Efficient animation updates.
- Proper resource disposal.

Avoid creating new geometries and materials every frame.

Avoid hundreds of independent dynamic lights.

Avoid unnecessary transparent surface layers.

Avoid unbounded arrays of effect objects.

Avoid memory leaks when restarting rounds.

Create graphics presets:

LOW
MEDIUM
HIGH
ULTRA

Preserve the faceted art direction across all quality levels.

Target smooth gameplay at 60 FPS on appropriate hardware.

Provide a reduced-cost mode targeting stable playable performance
on integrated graphics.

Measure performance rather than claiming untested results.

============================================================
42. ASSET ORGANIZATION
============================================================

Use the existing repository conventions where possible.

Maintain a logical organization similar to:

art/
    runner/
    weapons/
    traps/
    enemies/
    environment/
    materials/
    animations/
    exports/
    references/
    previews/

maze/art/
    runner/
    weapons/
    traps/
    enemies/
    environment/
    effects/

docs/
    DEAD_END_PROGRESS.md
    ASSET_MANIFEST.md
    ART_DIRECTION.md
    ANIMATION_MANIFEST.md
    GAMEPLAY_BALANCE.md
    TEST_RESULTS.md

Adapt these directories to the existing architecture.

Use predictable filenames.

Examples:

runner_r01.glb
runner_first_person.glb
weapon_lance.glb
weapon_switchback.glb
weapon_breach.glb
weapon_thread.glb
weapon_splitter.glb
weapon_anchor.glb
trap_needle_bed.glb
trap_drop_tile.glb
trap_vise.glb
enemy_stalker.glb
enemy_brute.glb
door_final_escape.glb

Create an asset manifest containing:

- Asset ID.
- File location.
- Source file.
- Generation script.
- Triangle count.
- Material count.
- Animation clips.
- Attachment sockets.
- Gameplay usage.
- Current verification status.

============================================================
43. IMPLEMENTATION PHASES
============================================================

Execute the project in manageable phases.

PHASE 0

Inspect repository.
Check existing functionality.
Check Blender MCP.
Record baseline behavior.
Create implementation checklist.

PHASE 1

Create shared material library.
Create reusable polygon modeling functions.
Create export and render utilities.
Establish asset loading conventions.

PHASE 2

Create the complete Runner.
Create armor.
Create helmet.
Create hands.
Create the rig.
Create first-person arms.
Create Runner animations.

PHASE 3

Create Lance.
Implement palm beam.
Create Oracle wrist communication.
Integrate actual first-person gameplay.

At this stage, create a playable quality benchmark containing
the Runner, Lance, one corridor and the Redline trap.

Inspect it visually.

Improve the quality of this benchmark before expanding the rest
of the collection.

PHASE 4

Create the remaining five weapons.
Create weapon animations.
Implement weapon switching.
Implement loadouts.

PHASE 5

Create and integrate the 24 primary traps.

Work in groups of six.

Render, inspect and test each group before proceeding.

PHASE 6

Create and integrate the 12 additional traps.

PHASE 7

Implement the twelve abilities.
Implement cooldowns.
Implement visual effects.
Test combinations.

PHASE 8

Improve enemies.
Create missing enemy assets.
Improve enemy AI.
Implement animations and audio.

PHASE 9

Improve maze architecture.
Implement environment variations.
Create lighting.
Create final escape door.

PHASE 10

Implement Architect interface.
Implement Oracle interface.
Implement Runner HUD.
Implement shop and loadout improvements.
Implement menu design.

PHASE 11

Improve puzzles.
Integrate audio.
Verify multiplayer synchronization.
Verify computer-controlled roles.

PHASE 12

Optimize rendering.
Test repeated rounds.
Inspect visual quality.
Correct animation problems.
Correct gameplay problems.
Produce final verification reports.

Complete as much as possible during each working session.

Do not repeatedly ask for approval for routine implementation
decisions.

If the session context becomes limited, save accurate progress
in the checklist and record the next concrete implementation task.

Do not restart completed work in later sessions.

============================================================
44. TESTING REQUIREMENTS
============================================================

Run existing project tests.

Inspect available scripts and use the correct commands.

Where supported, run:

node maze/test.mjs 12

Add automated tests for:

- Valid maze generation.
- Exit accessibility.
- Trap placement.
- Trap rotation.
- Trap activation.
- Damage timing.
- Trap destruction.
- Weapon switching.
- Weapon cooldowns.
- Ability cooldowns.
- Energy limits.
- Character health.
- Enemy navigation.
- Oracle communication.
- Puzzle solvability.
- Door unlocking.
- Shop progression.
- Saved loadouts.
- Multiplayer state consistency.
- Round restart.
- Asset loading.

Create tests for edge cases.

Test the game in an actual browser when available.

Inspect the browser console.

Correct runtime errors.

Check for missing textures.

Check for missing models.

Check for invisible meshes.

Check for incorrectly oriented objects.

Check for incorrect object scales.

Check for animation clips that exist but contain no movement.

Check for incorrect hand placement.

Check for floating feet.

Check for clipping through walls.

Check for broken equipment switching.

Check for incorrectly positioned visual effects.

Check for traps that damage the Runner before visible activation.

Check for UI overlapping at:

1280x720
1366x768
1600x900
1920x1080
2560x1440

Capture gameplay screenshots from:

- Runner starting perspective.
- Runner using Lance.
- Runner charging a weapon.
- Runner receiving Oracle guidance.
- Runner encountering each trap category.
- Runner fighting an enemy.
- Architect constructing a maze.
- Oracle guiding the Runner.
- Loadout selection.
- Shop.
- Final puzzle.
- Exit unlocking.
- Victory screen.

Actually inspect these screenshots.

Correct visible problems before marking the associated feature
as complete.

============================================================
45. AUTOMATED ART DIRECTION AUDIT
============================================================

Create a development audit for prohibited geometry and styling.

Check relevant project code for prohibited visible primitive
construction.

Check CSS for:

- Nonzero border-radius declarations.
- Rounded utility classes.
- Circular interface components.
- Pill-shaped buttons.

Inspect Blender assets for unintended smooth face shading.

Check generated asset geometry for:

- Invalid numerical values.
- Empty meshes.
- Missing materials.
- Inverted normals.
- Excessive geometry.
- Missing required animation clips.
- Incorrect scale.
- Invalid attachment transforms.

Account for legitimate invisible collision mathematics and
unrelated dependencies.

Do not alter unrelated applications or library source code
just to satisfy the audit.

Document remaining exceptions accurately.

============================================================
46. FINAL QUALITY STANDARD
============================================================

The finished project must feel like a cohesive, intentionally
designed multiplayer game.

Avoid:

- Placeholder models.
- Unfinished animations.
- Static weapons during attacks.
- Generic primitive-based characters.
- Random decorative clutter.
- Meaningless environmental geometry.
- Excessive glowing surfaces.
- Unreadable visual effects.
- Inconsistent art styles.
- Duplicate trap models with only color changes.
- Empty interface buttons.
- Fake functionality.
- Unreachable maze sections.
- Broken enemy pathfinding.
- Objects floating above the floor.
- Unresponsive controls.
- Unverified claims of completion.

Every implemented feature should work in the actual game.

Every major asset should have a recognizable silhouette.

Every interactive object should communicate its purpose.

Every animation should correspond to an actual gameplay action.

Every trap should have fair counterplay.

Every role should have a distinct visual and gameplay identity.

============================================================
47. FINAL DELIVERABLES
============================================================

Provide:

1. Updated playable project source code.
2. Editable Blender source assets.
3. Reproducible Blender Python generation scripts.
4. Optimized GLB game models.
5. Complete Runner model.
6. Complete first-person viewmodel.
7. Functional character rig.
8. Actual animation clips.
9. Six complete weapons.
10. Thirty-six functional traps.
11. Twelve functional abilities.
12. Improved enemy models and behavior.
13. Improved modular maze environments.
14. Functional Oracle communication.
15. Improved Architect interface.
16. Improved Oracle interface.
17. Complete Runner HUD.
18. Updated menus and loadouts.
19. Functional final escape sequence.
20. Integrated audio.
21. Visual preview renders.
22. Gameplay screenshots.
23. Asset manifest.
24. Performance measurements where available.
25. Test results.
26. Accurate remaining-work checklist.

At the end of each substantial development phase, briefly report:

- What was implemented.
- Which files were created or modified.
- Which assets were modeled.
- Which animations were created.
- What was tested.
- Which issues were discovered and corrected.
- What remains unfinished.
- Which phase you are proceeding to next.

Continue working after providing progress updates.

Do not claim that an asset is complete simply because a file exists.

Do not claim that the game is fully tested unless tests were
actually performed.

Do not commit or push changes externally unless I request it.

BEGIN NOW.

Inspect the existing repository, verify Blender MCP connectivity,
study the supplied reference images and begin implementing the
project in the order specified above.