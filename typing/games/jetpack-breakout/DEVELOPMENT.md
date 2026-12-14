# Jetpack Breakout development

## Current build

Classic Breakout enters the Robotics Division around 200 m, Biological Research around 650 m, the Cryogenic Laboratory around 1,100 m, the Reactor Core around 1,550 m, Maximum Security around 2,000 m, the Aerospace Hangar around 2,450 m, the Underground Transit Network around 2,900 m, the Experimental Defense Division around 3,350 m, and Classified Technology around 3,800 m. The route returns to the Prototype Laboratory around 4,250 m. Each later lap starts in the Prototype Laboratory and visits the other nine sectors in a seed-dependent order. All ten sectors have eight modular room layouts.

### Phase 1 foundation

- [x] Standalone site structure and Arcade cabinet, with original in-engine thumbnail and return link.
- [x] Local WebGL renderer, slightly angled side camera, title lab display, and streaming Prototype Laboratory modules.
- [x] Original articulated Jett Walker prototype, Overdrive pack, locomotion and flight poses, exhaust and electrical crash.
- [x] 120 Hz flight simulation with gravity, thrust, momentum, floor and ceiling constraints, and speed limits.
- [x] Space, mouse and touch inputs, pause and focus-loss handling, results, and quick restart.
- [x] Three height patterns of a single energy zapper category, seeded coin formations, collision and distance tracking.
- [x] Versioned local best, totals and settings, with validation, prototype schema migration, and in-session fallback for blocked storage.
- [x] Low, Medium, High, Ultra and Auto graphics settings, adaptive resolution in Auto, reduced motion, reduced flashing, stronger hazard profile, volume, diagnostics and WebGL error handling.
- [ ] Final rigged character, authored environment assets and cinematic-quality presentation. See [asset specifications](docs/ASSET_PIPELINE.md).

### Phase 2 world construction

- [x] Stream all ten sector kits along a continuous floor and ceiling, with a light blend and current-sector label at each boundary.
- [x] Build three prototype Robotics room configurations with animated assembly arms, conveyors, cargo, and shared corridor connectors.
- [x] Add a rotating energy zapper variant and a vertically patrolling drone with distinct silhouettes and fixed-step motion. Both teach a safe route through nearby coin trails.
- [x] Build four Biological Research layouts with planted trellises, glass specimen tanks, a nutrient reservoir, and animated foliage.
- [x] Add timed steam vents that signal a burst with an amber indicator and warning vapor. Coin arches trace a permanent upper route.
- [x] Build four Cryogenic Laboratory layouts with frost plates, prototype pods, compressors, ice formations, and moving cold vapor.
- [x] Add ceiling-mounted cryogenic blasts with charge meters, dashed guides, downward growth, a permanent lower route, and an ice-slide crash.
- [x] Build four Reactor Core layouts with rotating containment rings, capacitor banks, glowing conduits, and a maintenance platform.
- [x] Add timed electrical floor panels with amber charge indicators, visible arc height and width, an overhead coin trail, and a distinct crash.
- [x] Build four Maximum Security layouts with armored walls, restricted vaults, monitoring stations, sentry racks, and moving surveillance cameras.
- [x] Add timed blast doors with amber countdown lamps, dashed warnings, three permanent opening heights, coin trails and an impact reaction.
- [x] Build four Aerospace Hangar layouts with two shuttle stands, a rocket scaffold, turbine test stands, maintenance crews, and hangar doors.
- [x] Add single, paired, and sweeping laser barriers with dashed amber warnings, bright live beams, and a jetpack-short crash.
- [x] Build four Underground Transit Network layouts with an express platform, freight carts, a moving elevator, a maintenance bridge, and passing maglev trains on the background track.
- [x] Add overhead and floor-mounted freight presses with warning markers, precisely timed strokes, permanent coin-guided escape lanes, and a crush reaction.
- [x] Build four Experimental Defense Division layouts with armored test rooms, sentinel prototypes, a demonstration rover, moving targets, and holographic displays.
- [x] Add fictional training interceptors with upper and lower lanes, directional and audio warnings, an exhaust trail, and an impact reaction.
- [x] Build four Classified Technology layouts with rotating portals, floating test objects, containment pods, and experimental consoles.
- [x] Add visually distinct low- and heavy-gravity anomalies, advance warnings, safe lanes around the cores, and a jetpack-failure reaction.
- [x] Verify seeded layouts, hazard colliders and sustained play across all ten sectors with a simulated one-button pilot.
- [x] Build 80 modular room layouts and stream eight unique layouts per full sector visit.
- [x] Shuffle the nine sectors after the Prototype Laboratory on each later lap, with hazards, sector labels, lighting, and background trains following the same route.
- [x] Add straight trails, vertical columns, zigzags, and diamonds on later laps. The final coin marks a clear route past the obstacle.
- [ ] Test long-session rendering and frame pacing across actual target devices.

### Phase 3 vehicles and transformations

- [x] Add Titan Mech and seeded prototype crates, with the first crate on the runway into Robotics.
- [x] Animate the orange exoskeleton unfolding around Jett. Use articulated legs and pistons, cockpit boarding, booster flames, mechanical footsteps, heavy landings, and a decorative breakaway marker.
- [x] Give Titan a rocket-assisted takeoff, heavier fall, its own flight limits and collider, clearance markers, and more time between newly generated obstacles while mounted.
- [x] Destroy the mech on impact and return Jett to the jetpack at a clear height. End recovery once the grace period has elapsed and Jett has passed the impact hazard.
- [x] Add a rotatable Titan preview and its discovery and ride statistics to the Vehicle Hangar.
- [x] Add Velocity Bike with a blue prototype crate, banking chassis, seated riding pose, twin blue rocket trails, and its own mount and ejection effects.
- [x] Give Velocity 18% faster forward travel, quick climbs, a hover glide, a compact collider with nose and tail coverage, and spacing adjusted for its higher speed.
- [x] Let players select Titan and Velocity in the Hangar and track each record independently. Retain existing Titan records.
- [x] Add Mecha Dragon with an articulated wing and tail rig, synchronized wingbeat lift, slow gliding descent, decorative fire, a longer collider, and a rotatable Hangar preview with separate statistics.
- [x] Add Alien Prototype with a jade crate, rotating saucer rings, green propulsion, press-to-reverse hovering, and a separate Hangar record.
- [x] Add Gravity Suit with a violet crate, floor and ceiling locomotion, gravity reversal with momentum, rotating colliders, distortion effects, downward ejection from the ceiling, and its own Hangar record.
- [x] Add Robo-Rex with an olive crate, rideable cockpit, mechanical jaws and tail, heavy footsteps and landings, one press per jump, and a separate Hangar record. Adapt gate openings and coin trails for ground running and jumping.
- [ ] Add the six remaining vehicles and their Hangar profiles after the current progression work.

### Phase 4 equipment and progression

- [x] Award Classic XP across 50 levels and nine ranks. Promotions include an animated insignia, audio, and coin rewards. Level 50 starts a repeatable coin reward every 10,000 XP.
- [x] Save three active missions with separate progress and replacement. The 121 objectives cover distance, coins, vehicle rides, hazard clearance, close calls, sector exploration, equipment, classified discoveries, Emergency Escape, and Daily Breakout.
- [x] Track 63 trophies. The Trophy Room displays category completion, progress, rewards and unlock dates.
- [x] Add the Pilot Profile and lifetime statistics to the main menu and results. Migrate existing browser saves with the recorded best and coins as the known starting totals.
- [x] Build the Jetpack Workshop with 40 original procedural models, six technology collections, rank clearance, earned-coin purchases, an owned filter, rotation, and exhaust tests.
- [x] Save the equipped jetpack for title and Classic flight, with original exhaust effects and synthesized engine profiles. Display new Workshop availability in promotion results.
- [x] Build the Character Locker with 30 outfits, shared coin purchases, saved ownership and equip state, and rotating standing and flight previews. Jett previews outfits with the equipped jetpack and wears them in Classic. Promotions show newly available outfits.
- [x] Build the Gadget Laboratory with 15 abilities, original icons, level unlocks, earned-coin purchases, and two validated equipment slots. Apply the saved loadout in Classic and list any coin bonuses in the results.
- [x] Add JSON save download, validated restore with a before-and-after review, and confirmed progress reset. Reset keeps settings. A replaced save retires older running or paused games in other tabs.
- [x] Add 12 equipment objectives and seven Equipment trophies. Ownership progress uses the current inventory. Loadout trials count the gear actually used in a completed run. Ownership objectives pay once per save.
- [x] Award 5 XP for each clean close call in Classic, with the jetpack or in a vehicle. Show the reward during flight and in results, track lifetime totals in the Pilot Profile, and add three missions and the Close Call trophy.

### Phase 5 special experiences

- [x] Add eight seeded rare rooms with separate research files and first-time coin and XP rewards. The rooms appear along the Classic course and use the standard flight controls and hazard lanes.
- [x] Add gilded coins to the Golden Vault, prism coins and violet lighting to the Rift, and a temporary exhaust and descent change to the Ultimate Prototype. Sector 00 includes original props inspired by games in the Arcade.
- [x] Add Classified Files with masked entries, schematics, encounter counts and dated file excerpts. Save these records with the Classic run and include them in backups. Add two missions and three trophies for discovery progress.
- [x] Offer a 12-second Emergency Escape after every Classic crash. Add four seeded ring layouts, combo scoring, a separate 3D emergency tunnel, and launch, pause, or skip controls.
- [x] Save escape coins and XP once on completion, award a perfect clear bonus and trophy, and add an Escape Drill mission and a Pilot Profile record.
- [x] Add Daily Breakout with a versioned UTC day seed, fixed equipment, distance, coin and clearance objectives, and a reset countdown.
- [x] Save a separate Daily personal best and attempt history. Pay the first successful clear per UTC date and add Daily Duty and Daily Champion progression.

### Phase 6 cinematic production

- [x] Stage the first Classic launch in the 3D laboratory with a containment display, lab staff, a security warning, and a breakable wall. Blend the camera into gameplay at the course origin after 17 seconds.
- [x] Offer a 1.65-second repeat launch, skip controls, and a direct start under reduced motion. Remember that the first opening was completed or skipped with the browser save.
- [x] Give the major hazards separate crash reactions with frozen scoring and a skip control. Add physical drone fragments, steam vapor, electrical arcs, and a distinct gravity malfunction pose. Animate results entry and accent personal bests.
- [x] Compose eight procedural music arrangements for the menu, opening, flight, pursuit, vehicles, discoveries, Emergency Escape, and results. Add musical accents for vehicle pickup, achievements, and rank promotions.
- [x] Save independent music and effects levels. Start playback after interaction and fade music on pause or focus loss. Add captioned security calls and cues for footsteps, propulsion shutdown, hazard activation, purchases, and unlocks.
- [x] Build a separate Vehicle Hangar bay with an inspection platform, drag rotation, manual controls, and side-by-side vehicle records. Reuse the six playable models and return them to the facility scene when inspection ends.
- [x] Add Jett's visor adjustment, landing recovery, personal-best fist pump, and promotion salute. The results portrait uses the flown loadout and offers a still pose under reduced motion.
- [x] Refine Jett's face, aviator lenses, flight harness, gloves, and boots. Bind the sleeve and trouser meshes to two bones per limb for smooth elbows and knees across the existing poses and outfit attachments.
- [x] Rebuild the Classic Rocket with exposed feed lines, cooling ribs, paired turbines, and moving exhaust nozzles. Show ignition through nozzle extension and brighter core lighting.

## Repository and architecture

The Arcade is the site entry for free-time games. Existing standalone games live under `typing/games/` and use relative links, local assets and, in several cases, vendored Three.js. This game has its own renderer, save key and local engine copy. The sole edit outside its directory adds the Arcade cabinet. No Git metadata was present in the supplied workspace, so the existing files were treated as the local baseline.

- `course.js` owns deterministic generation, layout constraints and speed progression. `run.js` owns simulation and gameplay collisions, with an independent fixed 120 Hz clock.
- `vehicles.js` defines the vehicle catalog, colliders, controls and clearance targets. Separate model modules build the vehicles for gameplay and Hangar inspection. `vehicle-pickups.js` pools crates and clearance markers. The simulation adapts new obstacle spacing to the mounted vehicle and keeps enough course ahead after ejection. For Robo-Rex, new doors, presses, laser patterns and coin trails match its jump limits. `input.js` queues distinct presses until a physics tick consumes them, and clears them when a run pauses or loses focus.
- `sectors.js` defines the introductory sector sequence, per-lap shuffles, per-visit room order, and lighting transitions. `facility.js` creates each sector layout on demand, reuses up to 80 room models, and attaches at most six adjacent rooms. All kits share the same floor, ceiling and corridor connectors.
- `hazards.js` supplies common timing and geometry to simulation and rendering. Classic uses the same live shapes with a 0.22-unit margin for close calls, then confirms the pass at the usual clearance marker. Rotating barriers and drones leave upper and lower escape routes. Steam vents and electrical panels leave upper routes. Cryogenic blasts leave a lower route. Blast doors preserve a permanent opening. Lasers collide along live beam spans, freight presses collide at the head and platen, and interceptors keep their weave in one lane. Gravity anomalies ease into and out of a vertical acceleration change at their boundaries. Only the core collides.
- `main.js` coordinates loading, title, gameplay, pause, crash, results, profile, settings, and failure states. `progression.js` holds the XP curve, objectives and rewards. `progression-ui.js` renders pilot stats, active missions, trophies and the run payout.
- `view.js` owns the Three.js scene and visual interpolation. Lab bays and hazards are recycled, and each pooled hazard slot builds a visual variant when it first appears. Coin meshes and repeated static structure use instancing. Particles use a bounded pool, and the renderer disposes its resources when the page closes.
- `jetpacks.js` defines Workshop stock and prices. `jetpack-model.js` builds native meshes using shared chassis families and item-specific proportions, materials, details and propulsion. `outfits.js` defines Locker stock. `outfit-model.js` fits clothing and accessories to Jett's existing joints and leaves the jetpack attachment on the same rig. Equipment previews share the game canvas, with a separate scene and camera from Classic.
- `gadgets.js` defines gadget capabilities, eligibility and compatibility. The fixed-step simulation applies gadget effects. Crate and cache additions preserve the course's seed and hazard sequence. Cache and multiplier bonuses credit the wallet at the end of the run alongside the existing reward commit.
- `discoveries.js` determines rare room placement from a separate seed stream and defines the research catalog and rewards. `discovery-rooms.js` builds up to eight reusable room models. The simulation records encounters and pickups, and `classified-files.js` renders the records from the saved run history.
- `emergency-escape.js` advances its ring course on the existing fixed-step clock while Classic distance stays frozen. `emergency-view.js` reuses the game renderer for its separate tunnel and backup thruster. The save commits Classic as soon as Jett crashes and settles the escape under the same save lock only if the originating run is still eligible.
- `daily-breakout.js` derives the course and objective from the same version and UTC date for every player. A run keeps its start date through settlement. `daily-board.js` updates the midnight countdown and displays up to 365 played dates. Daily attempts update separate records and use the shared save lock to guard first-clear awards across tabs.
- Saves use local storage. Each Classic crash commits the run record, mission progress, trophy unlocks, XP and coins in one write before the results display. Where supported, Web Locks serialize spending and earnings across tabs. Each purchase saves the balance and ownership together.
- `save-manager.js` presents backup download, import review and confirmation. `save.js` validates versioned backups and supports legacy browser records. Confirmed replacements share the save lock, verify the reviewed data, and advance the local save generation. A failing replacement write leaves the current save intact.

## Verification

- Forty-six Node tests cover flight limits, fixed-step movement, coin pickup, room and sector variety, timed hazards, wingbeat timing, distinct input presses, saucer reversals, floor and ceiling running, single-press jumps, vehicle ejection, both gravity modes, and saves. Base course validation checked 96,000 obstacles. Each vehicle had a clear route for 2,640 vehicle-spaced obstacles at sampled phases. Simulated riders crossed all ten sectors on every vehicle, including more than 20,000 m during one Robo-Rex ride.
- Local Chrome 158 on macOS exercised the Arcade launch and artwork, 3D rendering and a forced WebGL fallback, keyboard, mouse, emulated touch and touch cancellation, focus-loss pause, graphics presets, settings, crash, results, restart and persistence. Inspected captures at 1280 × 800 and emulated 390 × 844. An initial route test identified a coin trail too close to the lower zapper, and the corrected route passed the course and browser tests.
- The Cryogenic Chrome smoke run cleared an active blast. A later blast froze Jett at 1,291 m. The results screen preserved that distance and stored the completed run once. Inspected separate 1280 × 800 captures of the cryogenic room and freeze.
- Chrome crossed all four sector boundaries, cleared an active floor panel, and struck a second panel at 1,801 m. Verified the cause of the crash, the final distance, and one saved run. Inspected separate 1280 × 800 captures of the floor warning and active discharge, including a pass with normal motion enabled.
- Chrome crossed five sector boundaries, cleared a closed door through its lower passage, and hit a later door at 2,288 m. Verified the crash result and that the run was saved once. Inspected 1280 × 800 captures of the warning, closed door, impact and corrected monitor surfaces.
- Chrome crossed six sector boundaries, flew over a live laser, and hit a sweeping beam at 2,729 m. Verified that the impact ended the run at that distance and saved it once. Inspected 1280 × 800 captures of the shuttle, rocket, warning beam, and laser impact.
- Chrome crossed seven sector boundaries, passed below the extended overhead press, and hit a rising press at 3,227 m. Verified the result cause, the exact distance, and a single save. Inspected normal-motion captures of the maglev cars, the amber press warning, and the impact.
- Chrome crossed eight sector boundaries, showed both incoming warnings, flew over a lower interceptor, and hit an upper interceptor at 3,716 m. Verified the result cause, the final distance, and that the run was saved once. Inspected full-size captures of both lanes and the impact.
- Chrome crossed all ten sectors, showed both gravity modes and their warnings, passed both cores, and continued into the Prototype Laboratory at about 4,250 m with the distance and coins intact. A later zapper ended the run at 4,454 m, which was saved once. Inspected captures of both gravity effects and the return to the lab.
- The accelerated five-lap Chrome stream reached 22,252 m, covered all 80 layouts, and checked four different later sector orders. With all three pickups present, Low held at 129 geometries and 26 textures after the first lap, with a 95th-percentile frame interval of about 17 ms. The normal desktop playthrough sampled 60 FPS across all ten sectors on the same setup.
- The Titan Chrome run collected the prototype near 180 m, landed, boosted, and ejected at the Robotics barrier around 215 m. Jett continued after recovery. The run ended around 380 m and recorded one ride and its coins. The desktop and emulated phone Hangar displayed the saved statistics and a rotatable model.
- Chrome collected Velocity near 421 m, banked into a climb, and ejected around 468 m. The same run continued past 500 m and saved a separate Bike ride without changing Titan's record. Inspected the in-flight boost and ejection and both desktop and emulated phone Hangar layouts.
- Chrome picked up Mecha Dragon near 780 m, flapped and ejected around 826 m, then continued on the jetpack past 1,000 m. The Hangar saved its ride separately and kept the prior vehicle records. Inspected capture frames for flight, ejection, and the Hangar on desktop and an emulated phone.
- A second accelerated Chrome stream piloted Mecha Dragon from pickup to 22,252 m across all 80 layouts. The mounted run held at 131 geometries and 25 textures after the first lap, with a 95th-percentile frame interval of about 17 ms on Low.
- Chrome picked up Alien Prototype near 970 m. Space, mouse, and touch each changed the direction once. Key repeat and release left the selected direction in place. The saucer ejected around 1,018 m, the jetpack continued past 1,200 m, and the Hangar saved the ride independently. Inspected the body, cockpit and controls at desktop and emulated phone widths.
- The full Chrome smoke test piloted Alien Prototype across all 80 layouts to 22,252 m. On Low, WebGL held at 129 geometries and 26 textures after the second lap, with a 95th-percentile frame interval of about 17 ms.
- Chrome collected Gravity Suit around 1,170 m, recorded two ceiling landings and a return to the floor, and ejected downward from the ceiling around 1,455 m. Jett continued on the jetpack past 1,700 m. The Gravity Suit Hangar page recorded that ride and its collected coins separately.
- The full Chrome smoke test piloted Gravity Suit on both surfaces across all 80 layouts to 22,252 m. On Low, WebGL held at 127 geometries and 27 textures after the second lap, with a 95th-percentile frame interval of about 17 ms.
- Chrome picked up Robo-Rex near 1,580 m and cleared a Reactor Core floor surge with one press. Key repeat and holding Space produced no additional jump after landing. A later barrier ejected Jett near 1,731 m, and the run continued past 1,900 m before recording the 150 m Rex ride separately in the Hangar.
- A separate simulation started Robo-Rex mounted on 100 seeded courses. Its jump-marker pilot survived 400 simulated seconds on each course. Another set of 25 seeds per timing offset passed at both edges of the HUD jump window and at two points inside it.
- The full Chrome smoke test piloted Robo-Rex across all 80 layouts to 22,252 m, with 49 jumps. On Low, WebGL held at 127 geometries and 28 textures after the first lap, with a 95th-percentile frame interval of about 17 ms.
- The progression build passed 51 Node tests and both Chrome smoke modes. The focused check completed a Classic flight, replaced a completed mission, promoted the pilot to Cadet, and confirmed the exact payout and saved profile after reload. Inspected the resulting desktop profile, Mission Control, promotion, and emulated phone Trophy Room. The full gameplay check continued through all six vehicles and five laps.
- The Workshop build passed 54 Node tests and all three Chrome smoke modes. Chrome rendered every pack and its exhaust, verified rank requirements and saved equipment, and charged just once when two tabs bought the same pack concurrently. The full gameplay check completed five laps at 130 geometries and 28 textures with a 17 ms 95th-percentile frame interval on Low.
- The Locker build passed 56 Node tests and four Chrome smoke modes. Chrome rendered all 30 outfits in both poses, confirmed rotation and the shared coin balance, and flew a Classic run with the purchased Mechanic outfit and previously equipped Twin Thruster after reloading. Inspected desktop and emulated phone captures and checked the main menu at 320 px wide. The full gameplay check cleared all six vehicles and five streamed laps with stable WebGL resources.
- The Gadget Laboratory build passed 64 Node tests and five Chrome smoke modes. Simulated all 102 compatible gadget pairs with bounded payouts and finite run state. Chrome checked the icons, two-slot loadout, purchase persistence, and automatic shield activation during a Classic run. The full gameplay check reached 22,252 m across five laps with stable WebGL resources.
- The save management build passed 70 Node tests and six Chrome smoke modes. A temporary Chrome profile downloaded and restored a JSON backup, preserved settings on reset, rejected unsupported files, and cancelled an older paused run after replacement from another tab. The full Classic regression reached 22,252 m over five laps with stable WebGL resources.
- Equipment progression passed 75 Node tests and seven Chrome smoke modes. The equipment check bought and equipped a Twin Thruster, showed immediate ownership progress, then completed a live shield trial and awarded the First Upgrade and Fully Equipped trophies. Tests also verified earlier mission positions and that ownership claims survive backup and reload. The five-lap Classic regression passed with stable WebGL resources.
- Classified discoveries passed 79 Node tests, the focused Chrome discovery check, and the full Classic Chrome regression. The Vault flight recovered the ledger, verified its reward and saved record, and displayed the unlocked excerpt on an emulated phone. Chrome rendered all eight rare rooms. The base course streamed five laps to 22,252 m with 131 geometries, 28 textures, and a 17 ms 95th-percentile frame interval on Low.
- Emergency Escape passed 83 Node tests and the focused Chrome check. Simulated pilots cleared all nine rings on each of the four layouts. Chrome checked launch, skip, paused timing, touch steering, fixed Classic distance, and refresh after collecting a ring. The first five-lap Classic regression with Emergency Escape also passed.
- Daily Breakout passed 88 Node tests and the focused Chrome check. A separate simulation cleared 7,305 daily objectives. Chrome checked a successful flight and first-clear payout, saved history after reload, a repeat spanning midnight, and the reset countdown on an open board. The progression, save backup, and five-lap Classic regression checks also passed.
- The opening and crash pass cleared 88 Node tests, the focused cinematic and Daily Chrome checks, and the five-lap Classic regression. Chrome verified both opening lengths, persistence after reload, Space-to-thrust handoff, reduced motion, and frozen scoring through a skipped crash. Inspected the containment, lockdown, breach, and zapper collision captures.
- The audio pass cleared 89 Node tests, the focused soundtrack, cinematic and backup Chrome checks, and the five-lap Classic regression. Chrome measured separate live music and effects signals, confirmed both sliders persist, and checked that pausing fades the score and the vehicle accent. The soundtrack check rendered all eight arrangements and captured the captioned Titan pickup on an emulated phone.
- The Hangar and celebration pass cleared 89 Node tests, the focused Hangar and progression Chrome checks, and the five-lap Classic regression through 22,252 m. Chrome inspected all six vehicles, rotated with buttons, mouse, and emulated touch at 320 px, and checked animated and reduced-motion results portraits with the original saved outcomes.
- The flight gear pass cleared 90 Node tests. Chrome checked the revised models on the title screen, in both Locker poses, in the Workshop ignition preview, and during touch flight at 390 px. The Locker, Workshop, cinematic, and Hangar regression checks also passed. The full Classic regression reached 22,252 m across five laps, with stable WebGL resources and a 17 ms 95th-percentile frame interval on Low.
- The close-call pass cleared 93 Node tests, including active and idle lasers, mounted clearance, protection and ejection, one-time rewards, and backup restore. Chrome checked a live close call, the XP breakdown, mission and trophy rewards, and the lifetime total after reload. Progression, Daily, and save backup also passed from a project-prefixed local URL. The full Classic regression launched from the prefixed Arcade and streamed five laps to 22,252 m with 150 geometries and 33 textures stable after lap two. The 95th-percentile frame interval was 17 ms on Low.
- The early-access candidate passed 94 Node tests and all 15 Chrome 158 smoke modes from a project-prefixed local URL, including the full Classic regression through 22,252 m. The Low preset held at 150 geometries, 33 textures, and a 17 ms 95th-percentile frame interval in the streamed laps. Edge 159 passed the flight gear and close-call checks. WebKit 26 passed the Arcade round trip, WebGL flight, saved settings and records, Daily, Escape, and an emulated iPhone's layout and touch navigation.
- Sustained frame pacing and GPU memory on actual Chromebooks and phones still need verification. The desktop Safari app and Firefox still need a successful run. Both Firefox test builds exited before loading the game on this host.

## Early access and full release

- [ ] Finish Jett's full-body rig and animation transitions, then polish the visible lab materials, machinery, scientist reactions, and vehicle boarding and ejection animations. See [asset specifications](docs/ASSET_PIPELINE.md).
- [x] Add an independent, saved reduced-flashing option. Steady the blast door and press warning lights, floor surge and zapper arcs, the opening alarm, and propulsion effects. Keep the active and high-contrast hazard cues.
- [ ] Complete the browser and device matrix in desktop Safari, Firefox, and on an actual classroom Chromebook, iPhone, and Android phone. Verify keyboard, mouse and touch controls, fullscreen, focus-loss pause, audio, graphics presets, equipment, saves, both game modes, and Emergency Escape.
- [ ] Measure long-session frame pacing and memory across sectors on actual target hardware. Fix release-critical issues from the device checks.
- [x] Prepare the early-access Arcade card for the six playable vehicles and both game modes.
- [x] Scope the early-access release to `typing/games/jetpack-breakout/` and the new [Arcade cabinet](../../../arcade/index.html). GitHub Pages serves the website from `main`.
- [ ] Verify the public Arcade launch, game assets, browser saves, and return link on GitHub Pages.

The early-access release includes six playable vehicles. Aero Armor, Wrecking Pod, Phantom Glider, Thunder Tank, Spider Bot, and Nano Swarm remain part of the original twelve-vehicle target, including models, handling and collision tuning, animations, and Hangar profiles.
