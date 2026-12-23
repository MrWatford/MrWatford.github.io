/* Three individually curated diagnostic paths per approved project. */
window.RESCUE_SCENARIOS = Object.freeze({
  "paper-towel-absorbency": [
    {
      "symptom": "Wet squares give different masses",
      "check": "Compare square sizes and the soak/drip timers",
      "recovery": "An uneven fold or extra dripping time may change water retained; cut fresh 20 cm squares, keep layers intact, soak 10 s and drip 15 s."
    },
    {
      "symptom": "Scale shows a strange or negative difference",
      "check": "Check plate tare and dry/wet labels",
      "recovery": "A wet plate or mixed row could cause an error; dry the plate, tare again, and repeat with a fresh square."
    },
    {
      "symptom": "Towel tears during lifting",
      "check": "Check the handling method",
      "recovery": "Fragile wet paper may tear when pulled; use the same gentle corner lift, note any pieces lost, and repeat only if the procedure was not followed."
    }
  ],
  "paper-airplane-wing-width": [
    {
      "symptom": "Planes turn or hit walls",
      "check": "Inspect wing symmetry and launch path",
      "recovery": "Bent wing tips or room airflow may steer a plane; straighten tips consistently, mark a clear path, record wall strikes and repeat those runs."
    },
    {
      "symptom": "Distances vary wildly",
      "check": "Check release position and throw technique",
      "recovery": "Different force or launch angle may dominate wing width; use the same thrower, shoulder height and level release, alternating planes."
    },
    {
      "symptom": "Landing mark seems wrong",
      "check": "Check first contact rather than final resting spot",
      "recovery": "Sliding after landing may add distance; have a partner mark first floor contact, measure straight from launch line, record in meters."
    }
  ],
  "light-seedling-growth": [
    {
      "symptom": "Few seedlings sprout",
      "check": "Check seed packet depth, shared initial moisture and temperature",
      "recovery": "Old seeds or dry soil may be involved; before treatments begin, ask the teacher whether to replace the entire matched set; never selectively replace plants after treatment begins."
    },
    {
      "symptom": "Plants lean or wilt",
      "check": "Check lamp position and equal watering",
      "recovery": "Unequal light distance or drying soil may affect growth; confirm 20–30 cm lamp height and the same watering schedule; log wilting rather than changing just one group."
    },
    {
      "symptom": "Height readings seem inconsistent",
      "check": "Check where the ruler starts and which plants were measured",
      "recovery": "Measuring from pot edge instead of soil may bias readings; measure from soil to stem top every three days; keep plant labels and leaf-color rubric."
    }
  ],
  "water-seed-germination": [
    {
      "symptom": "No seeds grow",
      "check": "Check whether the dry control and wetter bags are properly labeled",
      "recovery": "Seed quality or temperature might explain no germination; verify the same seed type and room location, count through the bag, and ask teacher before repeating a full set."
    },
    {
      "symptom": "Bags look very wet or cloudy",
      "check": "Check original water volume and whether condensation changed visibility",
      "recovery": "Excess water can limit oxygen or obscure roots; don't open or handle spoiled samples; ask an adult if mold is suspected and preserve observations."
    },
    {
      "symptom": "Counting roots is confusing",
      "check": "Check the 2 mm root criterion and ten starting seeds",
      "recovery": "Early swelling is not the chosen germination endpoint; record daily counts against the same 2 mm rule and divide by ten."
    }
  ],
  "ramp-height-toy-car": [
    {
      "symptom": "Car stops at ramp edge",
      "check": "Inspect the ramp-to-floor transition",
      "recovery": "A bump may absorb motion; secure the bottom edge as planned and repeat only runs affected by the setup."
    },
    {
      "symptom": "Car veers off or hits a wall",
      "check": "Check ramp straightness and clear space",
      "recovery": "A twisted ramp or changing wheel alignment might affect direction; use the same car and starting line, log obstructed runs then repeat."
    },
    {
      "symptom": "Distances jump around",
      "check": "Check release ruler and reference point",
      "recovery": "Pushing the car changes its starting speed; lift ruler straight up and measure bottom of ramp to front of stopped car."
    }
  ],
  "ice-cube-insulation": [
    {
      "symptom": "One sample starts melting early",
      "check": "Check equal initial ice mass and loading order",
      "recovery": "Warm cups or a delay can change starting conditions; use 60 g ice each and load rapidly; note any major delay and repeat a matched round."
    },
    {
      "symptom": "Measuring cup contains ice fragments",
      "check": "Check meltwater separation",
      "recovery": "Ice left in the cup may change the reading as it melts; hold ice back with the fork, read mL, rinse and dry the container between samples."
    },
    {
      "symptom": "Wrapped cups show similar results",
      "check": "Check wrap layers and same lids",
      "recovery": "Very thin layers or room airflow may limit differences; verify equal layer count and side-by-side locations, then report small differences honestly."
    }
  ],
  "water-temperature-dissolving": [
    {
      "symptom": "Sugar seems to vanish unevenly",
      "check": "Check the agreed visual endpoint",
      "recovery": "Swirling crystals may be hard to see; use the same clear cup and rule of no visible crystals on the bottom."
    },
    {
      "symptom": "Timing varies between stirs",
      "check": "Check stirring speed and tablespoon level",
      "recovery": "Unequal stirring or sugar masses change dissolving; use one level tablespoon and about one steady circle per second each trial."
    },
    {
      "symptom": "Water temperatures drift",
      "check": "Check immediately measured starting temperature",
      "recovery": "Waiting after warming may cool the sample; with adult guidance measure before adding sugar and record actual temperatures, not labels alone."
    }
  ],
  "surface-color-warming": [
    {
      "symptom": "Cups start at different temperatures",
      "check": "Check the common pitcher and fill volume",
      "recovery": "Different water sources or filling delays may bias warming; fill 150 mL each from the same pitcher and record baseline before sun exposure."
    },
    {
      "symptom": "One cup is in shade",
      "check": "Check sunlight and cup placement",
      "recovery": "Moving shadows may affect readings; log the affected interval and rotate positions on a new matched day rather than moving one mid-test."
    },
    {
      "symptom": "Temperature gains look too small",
      "check": "Check thermometer depth and four reading intervals",
      "recovery": "Probe position or changing clouds may hide differences; keep equal depth and record every 10 minutes through 40 minutes; small changes are real data."
    }
  ],
  "pendulum-length": [
    {
      "symptom": "Ten swings are difficult to count",
      "check": "Check the definition of one complete swing",
      "recovery": "Counting one-way arcs doubles the count; over and back is one swing, use a partner to count and stop at ten."
    },
    {
      "symptom": "Longer string appears faster",
      "check": "Check measured length from pivot to middle of washers",
      "recovery": "Measuring to the string knot instead of bob center or pushing may bias readings; adjust the same bob and release from 15°."
    },
    {
      "symptom": "Pendulum twists or hits support",
      "check": "Check pivot and unobstructed travel",
      "recovery": "A twisted string or strike can interrupt motion; let the weight hang still before release, record contacted trials and repeat."
    }
  ],
  "soil-drainage": [
    {
      "symptom": "Water escapes around filter",
      "check": "Inspect funnel and coffee filter seating",
      "recovery": "A torn or poorly fitted filter may let soil bypass it; use matching fresh filters, have an adult replace damaged bottles."
    },
    {
      "symptom": "Soil is packed differently",
      "check": "Check equal loose cupfuls and air-drying",
      "recovery": "Compression or initial moisture may affect drainage; measure without packing and use fresh equally air-dried samples."
    },
    {
      "symptom": "Very little collects in five minutes",
      "check": "Check pour volume and collector placement",
      "recovery": "Some soils drain slowly, or water may be trapped by the setup; confirm 200 mL, timed five-minute collection, and record low volume honestly."
    }
  ],
  "rubber-band-pitch": [
    {
      "symptom": "Tuner fails to lock on a note",
      "check": "Check quiet surroundings and microphone distance",
      "recovery": "Background sounds or weak plucks may obscure frequency; pluck the middle consistently, keep tuner distance fixed, or record relative pitch as allowed."
    },
    {
      "symptom": "Pitch shifts despite unchanged length",
      "check": "Check pencil bridge and band fit",
      "recovery": "Slipping or stretching changes tension; reposition the original bridge and mark the vibrating span; ask before replacing a broken band."
    },
    {
      "symptom": "Short and long spans sound similar",
      "check": "Check ruler endpoints and actual vibrating segment",
      "recovery": "Measuring the whole band can hide the difference; measure pencil-to-box edge and compare three plucks per chosen length."
    }
  ],
  "drops-on-a-penny": [
    {
      "symptom": "Drops spill almost immediately",
      "check": "Check the penny's dryness and level placement",
      "recovery": "Soap residue or a tilted plate may affect surface tension; rinse and dry the penny each time and lay heads up."
    },
    {
      "symptom": "Drops look different sizes",
      "check": "Check dropper position and squeeze consistency",
      "recovery": "Different drop volumes or height can change counts; hold vertical about 1 cm from penny and use steady single drops."
    },
    {
      "symptom": "Results seem to favor soapy water",
      "check": "Check labels and dropper contamination",
      "recovery": "A swapped cup or soap carried into plain water might alter comparison; rinse between mixtures and repeat genuinely compromised trials only."
    }
  ],
  "salt-seed-germination": [
    {
      "symptom": "Zero-salt seeds also fail to sprout",
      "check": "Check dry seed quality and shared conditions",
      "recovery": "Seed viability or temperature might affect every group; verify 15 mL solution and common location; consult teacher before restarting a full set."
    },
    {
      "symptom": "Roots are hard to measure",
      "check": "Check visibility through bags and ruler alignment",
      "recovery": "Curved roots or droplets can make lengths approximate; use the same agreed ruler method on day four; label unclear readings rather than guessing."
    },
    {
      "symptom": "Salt crystals remain visible",
      "check": "Check recipe and mixing before adding solution",
      "recovery": "Undissolved salt may make concentration uneven; record the deviation, ask teacher whether to remake a matched set, and stir measured mixes until dissolved before use."
    }
  ],
  "soil-type-plant-growth": [
    {
      "symptom": "Pots dry at very different rates",
      "check": "Check equal water schedule and pot sizes",
      "recovery": "Drainage may be a real soil effect; do not give one group extra water without approval; record wilting and moisture observations."
    },
    {
      "symptom": "Seedlings grow at uneven rates",
      "check": "Check soil-to-stem starting point and plant IDs",
      "recovery": "Variation is natural and plant labels can be confused; measure each individually twice weekly and retain all values."
    },
    {
      "symptom": "Some pots receive more sun",
      "check": "Check placement and rotation schedule",
      "recovery": "Window position may influence growth independently of soil; rotate pot positions consistently as directed, log missed rotations."
    }
  ],
  "water-filter-materials": [
    {
      "symptom": "Filter clogs before 100 mL",
      "check": "Check media depth and plug consistency",
      "recovery": "Fine particles can restrict flow; record “more than 10 min” if endpoint not reached; don't squeeze or force water through."
    },
    {
      "symptom": "Filtered water is still cloudy",
      "check": "Check pre-rinsed media and equal starting cloudy mix",
      "recovery": "Dirty media or settling sediment may add particles; stir starting water, rinse applicable materials, and score clarity using the X card."
    },
    {
      "symptom": "Clarity ratings disagree",
      "check": "Check viewing light and X card distance",
      "recovery": "Subjective scores may vary; use the same lighting and rating scale, ideally have a blinded partner rate; never drink filtered water."
    }
  ],
  "electromagnet-coils": [
    {
      "symptom": "Paper clips fail to lift",
      "check": "Stop and check with a teacher that approved battery circuit is disconnected and intact",
      "recovery": "An open connection or loosened coil may be involved; have teacher inspect low-voltage setup, then follow original brief energized trial method."
    },
    {
      "symptom": "Battery or wire becomes warm",
      "check": "Disconnect immediately and tell an adult",
      "recovery": "Heat can indicate excessive current; stop and let teacher assess before any further tests; don't increase voltage or contact time."
    },
    {
      "symptom": "Clip count varies",
      "check": "Check touch point and lifting motion with circuit disconnected",
      "recovery": "Different piles and lift direction may bias counts; use same shallow pile, straight lift, original brief connection timing and cooldown under supervision."
    }
  ],
  "fruit-battery": [
    {
      "symptom": "Voltage is zero or unstable",
      "check": "Check meter mode and electrode spacing with teacher",
      "recovery": "Probe contact or touching electrodes may cause unreliable readings; ensure DC volts and original 2 cm spacing under supervision."
    },
    {
      "symptom": "Meter reads negative voltage",
      "check": "Check which probe contacts copper and zinc",
      "recovery": "Reversed probes can reverse the sign; use red to copper and black to zinc, record the mistake and measure again if connected incorrectly."
    },
    {
      "symptom": "Fruit readings conflict",
      "check": "Check electrode depth, cleaning, and stabilization",
      "recovery": "Residue or unequal contact may change measurements; wipe electrodes between fruits, insert to 3 cm and wait until meter stabilizes."
    }
  ],
  "paper-bridge-strength": [
    {
      "symptom": "Bridge fails before adding pennies",
      "check": "Check gap width and equal support overlap",
      "recovery": "A poorly positioned fold or cup can cause early failure; rebuild a matched bridge if damaged before testing, note the change."
    },
    {
      "symptom": "Bridge twists during loading",
      "check": "Check cup placement and gentle additions",
      "recovery": "Off-center or dropped coins may cause unrelated twisting; place cup centrally, add pennies gradually and use same failure rule."
    },
    {
      "symptom": "A bridge holds many more coins",
      "check": "Check duplicate folds and tape amount",
      "recovery": "Different reinforcement could explain a difference; compare same sheet type and maximum tape allowance, retain genuine successes."
    }
  ],
  "parachute-size": [
    {
      "symptom": "Canopy does not open",
      "check": "Check folded material and untangled equal strings",
      "recovery": "Tangles can block deployment; untangle and hold the canopies the same way before releases at the 2 m mark."
    },
    {
      "symptom": "Stopwatch times seem inconsistent",
      "check": "Check start release and washers touching floor",
      "recovery": "Reaction time and different endpoints may affect results; use same timer, five drops each, note obstructed trials and repeat."
    },
    {
      "symptom": "Parachute drifts into furniture",
      "check": "Check safe clear indoor drop area",
      "recovery": "Air currents may carry the canopy off course; avoid vents and log any wall strike, keeping drop height and payload fixed."
    }
  ],
  "salt-ice-melting": [
    {
      "symptom": "Some bowls begin with less ice",
      "check": "Check the 100 g starting mass",
      "recovery": "Melting before loading may create unequal conditions; weigh quickly and run side by side, redo a matched round if needed."
    },
    {
      "symptom": "Salt is piled in one spot",
      "check": "Check evenly distributed measured salt",
      "recovery": "Uneven contact may change melting; distribute each measured amount consistently and log deviations without adding more during a round."
    },
    {
      "symptom": "Meltwater readings seem high",
      "check": "Check for ice pieces in measuring cup",
      "recovery": "Ice that melts after transfer may inflate data; hold ice back with fork, read mL promptly after 20 minutes."
    }
  ],
  "evaporation-surface-area": [
    {
      "symptom": "Mass readings include unexpected gains",
      "check": "Check scale position and spilled/added water",
      "recovery": "Spills or a container moved to another scale may affect data; log deviations, never silently refill; ask teacher about a matched restart if necessary."
    },
    {
      "symptom": "Containers have unequal openings",
      "check": "Check area at the actual water line",
      "recovery": "Nominal container size may not equal exposed area; measure diameter or length/width accurately and use formula in instructions."
    },
    {
      "symptom": "Water runs out early",
      "check": "Check if container was empty at scheduled weighing",
      "recovery": "This may be a valid outcome; record the day it empties, don't refill to extend observations; compare only available durations."
    }
  ],
  "crystal-growth-cooling": [
    {
      "symptom": "No crystals form",
      "check": "Check pilot timing and saturated clear solution under adult guidance",
      "recovery": "Insufficient dissolved salt or short time can limit growth; repeat the prescribed pilot with adult preparing hot solution, don't add salt to one cup mid-test."
    },
    {
      "symptom": "Crystals differ within the same cooling group",
      "check": "Check equal pour volumes and undisturbed placement",
      "recovery": "Different amounts or vibration may matter; keep matched cups still for 24 hours and record position/deviations."
    },
    {
      "symptom": "Crystals are tiny and hard to measure",
      "check": "Check ruler and selection of five largest per cup",
      "recovery": "Selecting only impressive crystals may bias results; photograph beside ruler and measure by the same rule; record fewer if actually present."
    }
  ],
  "balloon-rocket-payload": [
    {
      "symptom": "Balloon slips from straw",
      "check": "Check tape placement with balloon uninflated",
      "recovery": "Loose tape can interrupt the classroom string demonstration; keep original approved straw and attachment method, log interrupted launches."
    },
    {
      "symptom": "Payload catches on furniture",
      "check": "Check marked horizontal string course and clear path",
      "recovery": "An obstruction alters travel; note affected trial and only repeat when path is clear; do not change payload or course."
    },
    {
      "symptom": "Distances vary",
      "check": "Check start-mark alignment and balloon circumference",
      "recovery": "Different inflation or balloon wear may contribute; match original measured circumference and record any same-kind replacement."
    }
  ],
  "wind-evaporation": [
    {
      "symptom": "A dish loses water before weighing",
      "check": "Check spills and starting scale value",
      "recovery": "Spillage can look like evaporation; record it, use a fresh matched 200 mL sample for a compromised run."
    },
    {
      "symptom": "Fan settings are hard to compare",
      "check": "Check one-meter placement and session time",
      "recovery": "Different room humidity or fan distance may matter; mark the spot and run equal three-hour sessions near the same time of day."
    },
    {
      "symptom": "Little change in water mass",
      "check": "Check balance resolution and actual duration",
      "recovery": "The scale may not resolve tiny differences; report its resolution and actual mass loss, not invented changes."
    }
  ],
  "solar-panel-angle": [
    {
      "symptom": "Voltage drops suddenly",
      "check": "Check clouds and shadow falling on panel",
      "recovery": "Temporary shading may change output; note passing clouds and pause the round, repeat clear-day angle readings using same resistor under adult guidance."
    },
    {
      "symptom": "Angle readings vary",
      "check": "Check cardboard stand markings without altering circuit",
      "recovery": "Tilt or facing changes may alter light; confirm protractor marks and original sun-facing direction, wait five seconds for each reading."
    },
    {
      "symptom": "Power values seem implausible",
      "check": "Check recorded voltage and resistor value",
      "recovery": "Using millivolts as volts or wrong resistance changes calculation; use volts and ohms in V squared divided by R, record watts or mW clearly."
    }
  ],
  "wind-turbine-blades": [
    {
      "symptom": "Turbine does not rotate",
      "check": "Turn fan off and check blade clearance with adult",
      "recovery": "A blade rubbing frame or uneven angle could obstruct rotation; with adult guidance inspect original assembly and record any repair before restarting a matched trial."
    },
    {
      "symptom": "Voltage fluctuates",
      "check": "Check fan distance, angle and fixed resistor under supervision",
      "recovery": "A shifted setup or moving blade might produce unstable readings; with equipment stopped confirm distance and angles, then record at specified 20 s."
    },
    {
      "symptom": "Blade comes loose",
      "check": "Turn fan off and wait for complete stop",
      "recovery": "Loose blades can be unsafe; ask adult to inspect original mounting, never touch moving blades, note invalid run and repair before testing."
    }
  ],
  "earthquake-model-buildings": [
    {
      "symptom": "Structure breaks before loading",
      "check": "Check identical frame joints and drying",
      "recovery": "Uncured glue or damaged joints may cause premature failure; repair/rebuild the same design with teacher approval, allow equal drying, record deviation."
    },
    {
      "symptom": "Table motion varies",
      "check": "Check stoppers and metronome",
      "recovery": "Different shake distances or speed change test severity; preserve 4 cm travel and original beat, count over-and-back as one cycle."
    },
    {
      "symptom": "Model survives all cycles",
      "check": "Check stop rule and roof load",
      "recovery": "Survival is valid evidence; stop at 100 cycles and record 100+ with damage observations; don't shake harder or fabricate failure."
    }
  ],
  "soil-erosion-ground-cover": [
    {
      "symptom": "Grass has not established",
      "check": "Check actual growth and project timeline",
      "recovery": "Sparse cover may not represent planned treatment; ask teacher whether to wait or revise approved plan rather than compare an immature tray silently."
    },
    {
      "symptom": "Runoff escapes collection",
      "check": "Check notch and collection container",
      "recovery": "A misaligned tray may lose sediment; have adult correct notch/collector, log lost runoff and repeat only compromised rainfall using matched conditions."
    },
    {
      "symptom": "Sediment seems heavy because still wet",
      "check": "Check drying stage and empty dish tare",
      "recovery": "Remaining water raises mass; let sediment dry fully 1–3 days as directed and subtract dry empty dish mass."
    }
  ],
  "automated-plant-watering": [
    {
      "symptom": "Pump runs when soil seems wet",
      "check": "Stop system and ask teacher to inspect readings",
      "recovery": "Sensor placement or calibration may be responsible; teacher checks original dry/wet calibration and threshold, records changes and restarts comparable monitoring if needed."
    },
    {
      "symptom": "Reservoir level falls unexpectedly",
      "check": "Stop and check for leaks without touching electrical connections",
      "recovery": "Tubing leaks or unexpected run times may explain water loss; adult checks approved tubing/low-voltage system, record water loss separately."
    },
    {
      "symptom": "Moisture readings jump around",
      "check": "Check equal probe depth and measurement schedule with adult",
      "recovery": "Soil contact and different measurement times can add variation; use same probe placement and planned intervals; never edit readings to make graphs smoother."
    }
  ],
  "solar-oven-insulation": [
    {
      "symptom": "Oven remains cool",
      "check": "Check cloud cover and window seal",
      "recovery": "Shading or loose plastic may reduce heating; log cloud conditions and compare side-by-side trials with original reflector angle; adult handles hot parts."
    },
    {
      "symptom": "One thermometer looks out of place",
      "check": "Check probe/location once apparatus is cool",
      "recovery": "Unequal thermometer positions may cause readings to differ; let ovens cool, use same measurement spot and record deviation."
    },
    {
      "symptom": "Unexpectedly hot surface or damage",
      "check": "Stop, keep hands away and tell adult",
      "recovery": "Reflectors and heated surfaces may be hot; adult should inspect setup before resuming; never substitute flame or unsafe materials."
    }
  ],
  "water-wheel": [
    {
      "symptom": "Wheel turns but load stays down",
      "check": "Stop water and check string attachment and axle with adult",
      "recovery": "A slipping string or rubbing axle can interrupt lift; inspect original axle setup, record repair and repeat affected test."
    },
    {
      "symptom": "Lifting times vary",
      "check": "Check recorded water-flow calibration",
      "recovery": "Changing flow can affect lift speed; recheck time to fill 1 L before each set, use same outlet height and load."
    },
    {
      "symptom": "Load reaches wrong height",
      "check": "Check string marker and starting line",
      "recovery": "A winding error may change travel; unwind and use same 30 cm marker, time from water start to correct endpoint."
    }
  ],
  "model-house-insulation": [
    {
      "symptom": "Water begins at different temperatures",
      "check": "Check adult's use of common warm-water container",
      "recovery": "Uneven starting temperatures change cooling comparison; record actual baseline; let teacher decide if matched round needs repeat."
    },
    {
      "symptom": "Probe reading jumps",
      "check": "Check sealed probe position when cool",
      "recovery": "Probe may touch bottle wall or not reach middle; adult checks position once safe, record disturbed trial and retest matched conditions."
    },
    {
      "symptom": "Houses lose heat at similar rates",
      "check": "Check insulation thickness and closed lids",
      "recovery": "Gaps or differing thickness may affect result; inspect 2 cm layers and matching lids while cool; report similarly small differences if procedure was followed."
    }
  ],
  "cantilever-beam": [
    {
      "symptom": "Beam slips under books",
      "check": "Check 8 cm clamped section and marks",
      "recovery": "A slipping support changes effective overhang; restore matching 20 cm overhang with adult help and record slip as setup deviation."
    },
    {
      "symptom": "Beam bends before ten pennies",
      "check": "Check the defined failure endpoint",
      "recovery": "A weak shape might genuinely fail early; record “failed” and maximum supported coins, not an assumed ten-penny deflection."
    },
    {
      "symptom": "Deflection seems negative",
      "check": "Check ruler origin and before/after heights",
      "recovery": "Swapped readings could reverse sign; use unloaded height minus loaded height in mm and reread if a measurement was miscopied."
    }
  ],
  "sound-reducing-materials": [
    {
      "symptom": "Sound meter jumps",
      "check": "Check background noise and 50 cm position",
      "recovery": "Room talk could affect readings; measure background, hold meter at marked spot and use typical 10-second value."
    },
    {
      "symptom": "Lining seems ineffective",
      "check": "Check lid and coverage",
      "recovery": "Sound may escape gaps; ensure matching walls, floor, lid coverage, keep comfortable fixed volume, and report genuine weak effects."
    },
    {
      "symptom": "Results are louder than baseline",
      "check": "Check speaker placement and meter setting",
      "recovery": "Moving speaker or room noise may bias comparison; keep centered speaker and same tone, report actual values rather than zeroing negative reduction."
    }
  ],
  "water-storage-temperature": [
    {
      "symptom": "Boxes start at different temperature",
      "check": "Check overnight settling and four bottles each",
      "recovery": "Unequal preparation may bias comparison; let all boxes settle together overnight and record starting air temperatures."
    },
    {
      "symptom": "Probe touches a bottle",
      "check": "Check probe suspension before test",
      "recovery": "Contact with water-filled bottle may measure surface rather than air; suspend central probes, log affected measurements."
    },
    {
      "symptom": "Cooling begins at different times",
      "check": "Check the shared sun-to-shade transition",
      "recovery": "Unequal warming durations change cooling; move all boxes together after 60 minutes, record temperature every ten minutes."
    }
  ],
  "series-parallel-circuits": [
    {
      "symptom": "Bulbs will not light",
      "check": "Open switch and ask teacher to check the approved circuit diagram",
      "recovery": "A wrong connection or damaged bulb may be involved; teacher verifies original low-voltage components before continuing."
    },
    {
      "symptom": "Meter reads strangely",
      "check": "Open switch immediately",
      "recovery": "A wrong meter configuration may damage it; teacher checks DC current setting and approved series placement; never connect ammeter across a battery."
    },
    {
      "symptom": "Brightness differs between trials",
      "check": "Check the single-bulb reference and identical bulbs with teacher",
      "recovery": "Battery change or a damaged bulb may influence ratings; use consistent brightness reference, record observed differences and repeat only verified invalid builds."
    }
  ],
  "elephant-toothpaste-yeast": [
    {
      "symptom": "Foam barely rises",
      "check": "Pause and check recipe with adult",
      "recovery": "Unequal yeast soaking or an old mixture may explain low foam; adult verifies prescribed 3% peroxide and measured yeast quantities; never substitute stronger peroxide."
    },
    {
      "symptom": "Foam overflows",
      "check": "Step back, record overflow, adult handles cleanup",
      "recovery": "The container limits the height reading; original guide permits matched restart with teacher-approved taller container or smaller amounts for ALL trials."
    },
    {
      "symptom": "Peak height hard to catch",
      "check": "Check video and ruler zero",
      "recovery": "Fast foam growth can obscure peak; read replay at highest foam level with ruler zero at inside bottom; do not guess beyond container."
    }
  ],
  "lava-lamp-tablet": [
    {
      "symptom": "Tablet barely bubbles",
      "check": "Check dry tablet storage and fresh mixture",
      "recovery": "Moist tablet may react prematurely; ask adult to prepare matching dry pieces and restart affected trials with fresh mixture."
    },
    {
      "symptom": "Oil and water mix unevenly",
      "check": "Check volumes and one-minute separation",
      "recovery": "Pouring or shaking can disturb layers; use same 50 mL water and 150 mL oil and wait before adding tablet."
    },
    {
      "symptom": "Stop time is uncertain",
      "check": "Check ten-second no-new-blob rule",
      "recovery": "Rare late blobs make endpoint unclear; stop after no new blob for ten seconds and subtract ten seconds as directed."
    }
  ],
  "slime-stretch": [
    {
      "symptom": "Slime will not combine",
      "check": "Stop and ask adult to review approved recipe",
      "recovery": "Mixing or measurement differences may matter; never add extra activator to a test batch without documenting and restarting matched batches."
    },
    {
      "symptom": "Slime breaks immediately",
      "check": "Check 20 g piece and pulling rate",
      "recovery": "Fast pulling or uneven specimen shape may influence break length; use new equal-mass logs and same metronome-paced pull."
    },
    {
      "symptom": "Slime does not break within ruler",
      "check": "Check actual observation without inventing endpoint",
      "recovery": "Specimen may stretch beyond measurement range; record observed limit, ask teacher about measurement plan, avoid assigning false exact lengths."
    }
  ],
  "balloon-race-car": [
    {
      "symptom": "Car veers sideways",
      "check": "Check parallel axle holders and centered wheels",
      "recovery": "Uneven wheel alignment may cause drift; follow project's original alignment check, record repair and rerun comparable trials."
    },
    {
      "symptom": "Car sticks or balloon drags",
      "check": "Check wheel clearance with balloon empty",
      "recovery": "Rubbing wheels or dragging balloon may slow the car; inspect original clearances before re-testing and keep chassis unchanged across sizes."
    },
    {
      "symptom": "Distance varies for identical size",
      "check": "Check circumference guide and back-wheel start",
      "recovery": "Unequal inflation or pushing can alter movement; use guide, no push release, same measurement start and front endpoint."
    }
  ],
  "fizzy-volcano": [
    {
      "symptom": "Foam barely rises",
      "check": "Check level baking-soda spoon and fixed vinegar amount",
      "recovery": "Mixing quantities may differ; verify original measured ingredients and fresh clean cup while supervised; never add unsafe chemicals."
    },
    {
      "symptom": "Foam spills over",
      "check": "Keep goggles on, step back and note overflow",
      "recovery": "Peak may exceed visible ruler; record “overflowed” instead of guessing; adult handles cleanup before another run."
    },
    {
      "symptom": "Model hides the foam height",
      "check": "Check ruler visibility at cup's inside bottom",
      "recovery": "Decorations may block the measurement; use the original open window or plain test cup, not a changed reaction recipe."
    }
  ],
  "bubble-glycerin": [
    {
      "symptom": "Bubbles pop right away",
      "check": "Check clean plate and gentle technique",
      "recovery": "Dry contact area or inconsistent dome formation may matter; rewet with matching rested solution and record broken attempts."
    },
    {
      "symptom": "Domes have different sizes",
      "check": "Check the 10 cm circle",
      "recovery": "A larger dome may have a different lifetime; use the same edge target and start timing when straw is removed."
    },
    {
      "symptom": "Bubble lasts beyond limit",
      "check": "Check 300-second stopping rule",
      "recovery": "A long-lasting bubble is valid; record 300+ s and do not pretend it popped exactly at the limit."
    }
  ],
  "oobleck-flow": [
    {
      "symptom": "Mixture contains dry clumps",
      "check": "Check measured water and two-minute stirring",
      "recovery": "Clumps can change mixture flow; keep ratios fixed and use original stirring/resting routine."
    },
    {
      "symptom": "Oobleck starts at unequal locations",
      "check": "Check start line and cup height",
      "recovery": "Different placement or pour height can affect travel; use level 30 mL cup and same 2 cm pour height."
    },
    {
      "symptom": "Front keeps moving after time",
      "check": "Check 60-second endpoint",
      "recovery": "Later flow is not the same measurement; mark front at 60 seconds, clean and dry ramp, then repeat as planned."
    }
  ],
  "shell-free-egg-osmosis": [
    {
      "symptom": "Shell remains attached",
      "check": "Ask adult to check shell removal stage",
      "recovery": "Incomplete soaking may leave shell; follow original additional vinegar day for matched preparation, never puncture eggs."
    },
    {
      "symptom": "Egg leaks or breaks",
      "check": "Stop handling and alert adult",
      "recovery": "A membrane rupture makes mass comparison invalid and raw egg needs safe cleanup; note damage, don't use broken material or consume it."
    },
    {
      "symptom": "Mass results seem reversed",
      "check": "Check blotting method and formula",
      "recovery": "Excess surface liquid or swapped start/final masses may matter; blot consistently and compute (final−start)/start×100; negative values may be real."
    }
  ],
  "invisible-ink-cabbage": [
    {
      "symptom": "Message is hard to reveal",
      "check": "Check drying time and indicator preparation with adult",
      "recovery": "Damp paper or inconsistent indicator may affect visibility; use same adult-prepared cooled indicator, same drying time and brush strokes."
    },
    {
      "symptom": "Scores differ among raters",
      "check": "Check the 0–4 rule and distance",
      "recovery": "Personal judgment can differ; use specified readability criteria with shuffled paper labels and matching lighting."
    },
    {
      "symptom": "Some powder remains undissolved",
      "check": "Check measured soda and mixing",
      "recovery": "High concentration may leave solid; note that as an observation, don't secretly change the recipe to force dissolution."
    }
  ],
  "marker-chromatography": [
    {
      "symptom": "Ink washes directly into cup",
      "check": "Check water depth and ink-line height",
      "recovery": "Ink below water may dissolve into cup instead of climb paper; use 1 cm water with line 2 cm up and repeat on fresh strip."
    },
    {
      "symptom": "Color bands overlap",
      "check": "Check dot size and timing",
      "recovery": "A large dot or insufficient run can obscure bands; use same two-second dot and ten-minute rise; record what is actually distinguishable."
    },
    {
      "symptom": "Paper is dry at the top",
      "check": "Check paper touches water and solvent-front mark",
      "recovery": "Poor contact may stop water climbing; keep strip bottom touching water, mark highest water immediately at ten minutes."
    }
  ],
  "dancing-raisins": [
    {
      "symptom": "Raisins stay at bottom",
      "check": "Check freshness of carbonation and raisin size",
      "recovery": "Flat water or differing raisin surfaces may limit bubbles; confirm original fresh/flat labels with equal five raisins, keep any valid zero-trip trial."
    },
    {
      "symptom": "Raisins clump together",
      "check": "Check they were separated before dropping",
      "recovery": "Stuck raisins may affect movement; use comparable separated raisins and fresh measured cups per trial."
    },
    {
      "symptom": "Trips are difficult to count",
      "check": "Check one trip equals rise plus return",
      "recovery": "A raisin floating without returning is incomplete; use video to recount only completed trips in five minutes."
    }
  ],
  "walking-water-bridges": [
    {
      "symptom": "Water does not reach receiving cup",
      "check": "Check both strip ends touch cup bottoms",
      "recovery": "Poor contact or different bends may disrupt transfer; arrange same inverted U shape as directed, record low transfer honestly."
    },
    {
      "symptom": "Strips fall over",
      "check": "Check side-by-side touching cups and strip length",
      "recovery": "A shifting strip may change contact; stabilize cups before a matched trial, note any movement during observations."
    },
    {
      "symptom": "Collected volumes are inconsistent",
      "check": "Check initial volume and two-hour timing",
      "recovery": "Unequal start or squeezing strips into receiving cup can bias volume; lift without squeezing and measure collection at equal endpoint."
    }
  ],
  "gummy-bear-salt": [
    {
      "symptom": "Bears break when removed",
      "check": "Check gentle spoon handling",
      "recovery": "Soaked bears may be fragile; document broken samples, seek teacher advice rather than invent missing mass."
    },
    {
      "symptom": "Bears look wet on the scale",
      "check": "Check matching blotting method",
      "recovery": "Surface water can inflate mass; use one top blot as directed and weigh all three together."
    },
    {
      "symptom": "Percent change seems negative",
      "check": "Check initial and final combined masses",
      "recovery": "Osmosis may cause actual mass loss; verify arithmetic and sample labels, keep genuine negative results."
    }
  ],
  "ice-cream-salt": [
    {
      "symptom": "Inner bag leaks",
      "check": "Stop, keep sample away from mouths, ask adult",
      "recovery": "A torn bag contaminates and invalidates temperature/consistency comparison; discard with adult, note damage and restart affected trial."
    },
    {
      "symptom": "Thermometer shows unexpected high value",
      "check": "Check probe depth and twenty-second wait",
      "recovery": "Contact with inner bag may affect temperature; use the planned probe position, same reading delay."
    },
    {
      "symptom": "Hands become very cold",
      "check": "Stop and tell an adult",
      "recovery": "Ice-and-salt mixtures can be very cold; use towel as specified, do not continue while uncomfortable; preserve recorded readings."
    }
  ],
  "straw-rocket-fins": [
    {
      "symptom": "Paper model strikes obstacle",
      "check": "Check safe clear path and teacher-approved classroom test",
      "recovery": "Obstructions invalidate distance; record the issue and repeat only in original supervised safe location, never aim at people."
    },
    {
      "symptom": "Flight measurements disagree",
      "check": "Check first floor contact marker",
      "recovery": "Sliding adds distance if measured to final rest; have partner mark first contact and measure horizontal distance from launch line."
    },
    {
      "symptom": "Paper model tears",
      "check": "Stop and check with teacher",
      "recovery": "Damage changes fairness; replace only with matching approved paper model and note replacement, never substitute harder material."
    }
  ],
  "marble-coaster-loop": [
    {
      "symptom": "Marble falls before exiting",
      "check": "Check track stability with marble stopped",
      "recovery": "Loose track joints or shifting support could spoil trial; record failures and repair original taped track under adult guidance."
    },
    {
      "symptom": "Success definition is unclear",
      "check": "Check whether marble reached catch tray",
      "recovery": "A partial loop is not a success; record ✓ only if it completes loop and reaches tray."
    },
    {
      "symptom": "Several runs fail at same height",
      "check": "Check consistent release without pushing",
      "recovery": "Real failure at some heights is expected; repeat five releases from each defined mark, keep recorded failures."
    }
  ],
  "mini-hovercraft": [
    {
      "symptom": "Air leaks at cap junction",
      "check": "Stop and ask adult to check glued neck",
      "recovery": "Poor fit may cause leakage; only adult handles drilling or hot glue, use original approved caps after inspection."
    },
    {
      "symptom": "Hovercraft reaches edge",
      "check": "Check edge rule",
      "recovery": "Trial endpoint is limited by available space; record measured time and “reached edge” instead of assuming glide stopped."
    },
    {
      "symptom": "Glide times vary",
      "check": "Check inflation loop and standardized ruler motion",
      "recovery": "Different starting push or balloon size may matter; use same 50 cm sizing loop and agreed motion, time after ruler stops."
    }
  ],
  "crayon-water-resistance": [
    {
      "symptom": "Water lands outside colored area",
      "check": "Check dropper location",
      "recovery": "Uncoated paper can absorb rapidly; apply 0.2 mL centrally and use fresh square after a misplaced drop."
    },
    {
      "symptom": "Wax coverage looks patchy",
      "check": "Check stroke direction and coat count",
      "recovery": "Gaps may affect water penetration; use complete consistent coats as directed, record uneven coverage."
    },
    {
      "symptom": "Paper stays dry beyond ten minutes",
      "check": "Check 600+ endpoint",
      "recovery": "No damp spot is valid; stop at 600 s and label 600+ rather than entering invented soak time."
    }
  ],
  "crater-drop-height": [
    {
      "symptom": "Crater rim isn't round",
      "check": "Check two perpendicular measurements",
      "recovery": "Crater asymmetry is normal; average two rim-to-rim distances without touching rim."
    },
    {
      "symptom": "Ball pushes sand sideways on removal",
      "check": "Check careful lift and reset",
      "recovery": "Removing ball can disturb crater; log disturbance, repeat after leveling fresh sand."
    },
    {
      "symptom": "Crater sizes vary at same height",
      "check": "Check sand leveling and ball-bottom height",
      "recovery": "Compaction and drop reference may influence diameter; reset sand before each drop and release without push."
    }
  ],
  "magnetic-maze": [
    {
      "symptom": "Clip stalls midway",
      "check": "Check alignment and layer thickness",
      "recovery": "Magnetic attraction may weaken with distance; move magnet under the path as instructed, preserve actual fail."
    },
    {
      "symptom": "Clip leaves maze lane",
      "check": "Check success criteria and timer",
      "recovery": "A lane departure counts as failure as defined; record ✓ or ✗ and elapsed time rather than rerouting mid-trial."
    },
    {
      "symptom": "Cardboard thickness uncertain",
      "check": "Check stack measurement",
      "recovery": "Individual readings may be imprecise; measure all eight layers together and divide by eight, track added layers."
    }
  ],
  "bath-bomb-fizz": [
    {
      "symptom": "Mixture fizzes during preparation",
      "check": "Stop spraying and ask adult",
      "recovery": "Extra moisture may start reaction early; use goggles and original recipe with adult, record affected batch before deciding whether to remake."
    },
    {
      "symptom": "Tablets crumble or vary in mass",
      "check": "Check drying time and matching weight",
      "recovery": "Moisture or poor packing may cause differences; dry 24 hours and choose tablets within one gram as directed."
    },
    {
      "symptom": "Fizzing end is uncertain",
      "check": "Check five-second no-bubbles rule",
      "recovery": "Occasional bubbles may complicate timing; stop when none rise for five seconds, subtract five from watch time."
    }
  ],
  "static-butterfly": [
    {
      "symptom": "Wing barely lifts",
      "check": "Check tape hinge and charging routine",
      "recovery": "Sticky wings or weak charge may influence lift; test original tissue wing with free edge, same rub count, record zero if valid."
    },
    {
      "symptom": "Wing touches balloon",
      "check": "Check bottom-height flags",
      "recovery": "Contact makes lift reading different; label “touched” as directed, record actual distance setting without guessing height."
    },
    {
      "symptom": "Height varies between repeats",
      "check": "Check ruler view and humidity",
      "recovery": "Static charge and humidity may change from trial to trial; charge same ten strokes and let wing settle, note humidity when available."
    }
  ],
  "balloon-in-bottle": [
    {
      "symptom": "Pump nozzle leaks",
      "check": "Stop pumping and ask adult to inspect original setup",
      "recovery": "A poor seal may spoil the comparison; adult checks approved apparatus; never increase pressure or add pump strokes beyond original protocol."
    },
    {
      "symptom": "Balloon touches bottle wall",
      "check": "Stop and consult teacher",
      "recovery": "Wall contact caps width; use only original pretest guidance if teacher approves a matched restart, no pressured improvisation."
    },
    {
      "symptom": "Width is hard to read",
      "check": "Check paper ruler and eye-level view",
      "recovery": "Parallax may affect estimate; measure widest observable balloon width using outside marks, with no additional air."
    }
  ],
  "cartesian-diver": [
    {
      "symptom": "Diver fails to rise",
      "check": "Stop and consult an adult",
      "recovery": "Ballast or trapped-air amount may explain failure; adult checks original apparatus safely and records inability to rise; don't improvise pressure."
    },
    {
      "symptom": "Diver passes line too quickly to time",
      "check": "Check recorded video and reference marks",
      "recovery": "Human reaction time may limit accuracy; use video of original safe demonstration to read its crossing times, label unclear measurement."
    },
    {
      "symptom": "Bottle is damaged or leaks",
      "check": "Stop handling and tell teacher immediately",
      "recovery": "A damaged bottle is unsafe and invalidates trial; never force or attempt pressure repair; teacher decides whether to restart approved demonstration."
    }
  ],
  "candy-color-race": [
    {
      "symptom": "Color drifts toward one side",
      "check": "Check dish level and settling wait",
      "recovery": "A tilted or moving dish can create currents; level dish and wait 20 seconds before adding fresh candy."
    },
    {
      "symptom": "Color reaches opposite points unevenly",
      "check": "Check first-touch endpoint",
      "recovery": "Spread can be asymmetric; time the first visible color touching the 3 cm ring, record pattern photos."
    },
    {
      "symptom": "Color never reaches ring",
      "check": "Check five-minute time limit",
      "recovery": "Slow spread may be a real result; record more than 300 s rather than guessing an endpoint."
    }
  ],
  "milk-color-soap": [
    {
      "symptom": "Color moves before soap added",
      "check": "Check milk settling and color timing",
      "recovery": "Dish motion may produce flow; let settle as directed and record pre-existing movement before deciding to repeat affected trial."
    },
    {
      "symptom": "Soap seems to affect later samples too",
      "check": "Check rinse method",
      "recovery": "Soap residue can change subsequent trials; rinse several times with water only or use separate dishes."
    },
    {
      "symptom": "Distance hard to read",
      "check": "Check overhead video and ruler",
      "recovery": "Viewing angle or wrong frame may distort measurement; compare landing frame with five seconds later, use farthest edge."
    }
  ],
  "water-xylophone": [
    {
      "symptom": "Frequency meter jumps",
      "check": "Check quiet room and tuner distance",
      "recovery": "Background sounds or resonance can change reading; gently tap once and record settled frequency with note."
    },
    {
      "symptom": "Different glasses sound different empty",
      "check": "Check matching glass type",
      "recovery": "Wall thickness and shape affect pitch; use identical glasses or teacher-approved matched set, record differences."
    },
    {
      "symptom": "Glass cracks or chips",
      "check": "Stop, step back and tell adult",
      "recovery": "Damaged glass is unsafe; don't handle shards or continue; adult replaces equipment before a comparable restart."
    }
  ],
  "straw-oboe": [
    {
      "symptom": "Straw makes no sound",
      "check": "Check original flattened reed with teacher",
      "recovery": "Reed shape may prevent vibration; teacher can inspect the approved pattern before replacing with a matching specimen."
    },
    {
      "symptom": "Tuner reads several notes",
      "check": "Check steady tone and twenty-centimeter distance",
      "recovery": "Variable blowing or microphone placement may interfere; use stable two-second tone and record chosen settled frequency."
    },
    {
      "symptom": "Lengths look mislabeled",
      "check": "Check ruler measurement end-to-end",
      "recovery": "Wrong length labels would change group identity; measure again without shortening, correct label error and note it."
    }
  ],
  "spinning-sprinkler": [
    {
      "symptom": "Water leaks around straw",
      "check": "Stop and ask adult to inspect clay seals",
      "recovery": "Leakage changes flow; adult checks original connections, note escaped water and restart affected trial."
    },
    {
      "symptom": "Container tangles while spinning",
      "check": "Wait until motion stops",
      "recovery": "A twisted suspension may affect rotation; let it untwist fully, use same marked fill level and hang above tub."
    },
    {
      "symptom": "Turns are difficult to count",
      "check": "Check flag and video",
      "recovery": "Partial turns are not full turns; use same ten-second window and replay visible flag."
    }
  ],
  "hydraulic-lift": [
    {
      "symptom": "Water leaks or tubes come loose",
      "check": "Stop pushing and tell adult",
      "recovery": "A leak invalidates lift measurement; never force or add pressure; adult decides whether approved setup can be safely restored."
    },
    {
      "symptom": "Platform barely moves",
      "check": "Check ruler resolution and actual visible motion",
      "recovery": "Some outputs move a small amount; use original fine-scale measurement or close-up video, report no detectable movement if appropriate."
    },
    {
      "symptom": "Platform heights seem inconsistent",
      "check": "Check before/after reference marks",
      "recovery": "Different starting positions bias displacement; record height before and after each teacher-supervised trial, subtract in millimeters."
    }
  ],
  "mini-catapult": [
    {
      "symptom": "Pom-pom strikes an obstacle",
      "check": "Stop and ensure teacher-approved open test area",
      "recovery": "An obstruction makes range invalid; note the incident and only repeat the original supervised classroom activity when clear."
    },
    {
      "symptom": "First landing is difficult to see",
      "check": "Check which endpoint was marked",
      "recovery": "Rolling after landing adds distance; partner marks first floor contact from behind the safe testing area."
    },
    {
      "symptom": "Rubber band looks damaged",
      "check": "Stop and tell teacher",
      "recovery": "A worn band could snap; do not repair or adjust the device yourself; teacher decides whether a matched restart is appropriate."
    }
  ],
  "paper-helicopter": [
    {
      "symptom": "Model lands without spinning",
      "check": "Check folded rotor orientation",
      "recovery": "A damaged paper fold can affect rotation; compare original diagram, note non-spinning release and redo according to guide."
    },
    {
      "symptom": "Times are very short",
      "check": "Check shared release mark and timing endpoint",
      "recovery": "Different drop height or late timing can bias results; stand flat on floor, use agreed height, stop at contact."
    },
    {
      "symptom": "Helicopter drifts into wall",
      "check": "Check indoor airflow and clear landing area",
      "recovery": "A wall strike is not a normal descent; note and repeat that trial without changing rotor or payload."
    }
  ],
  "green-roof-model": [
    {
      "symptom": "No runoff reaches collector",
      "check": "Check drain alignment and ten-minute endpoint",
      "recovery": "Deep media may retain all water or drain may be blocked; adult checks approved drain, record “none” if valid."
    },
    {
      "symptom": "Soil depths vary within a pan",
      "check": "Check ruler at three spots",
      "recovery": "Uneven compaction alters runoff; fill to planned depth, smooth without pressing before a trial, use matched pans."
    },
    {
      "symptom": "Water misses the model",
      "check": "Check rain cup height and center placement",
      "recovery": "Changing rain placement can bias drainage; fix original 15 cm height, record lost water and repeat affected test."
    }
  ],
  "seed-dispersal-flyers": [
    {
      "symptom": "Model lands outside marked path",
      "check": "Check release location and consistent fan position",
      "recovery": "Airflow direction affects landing; preserve taped fan and release marks, log the actual landing without pushing."
    },
    {
      "symptom": "Shapes have different masses",
      "check": "Check pretest weight records",
      "recovery": "More than 0.1 g mismatch may affect flight; check matching 32 cm² shape area and use approved matched preparation."
    },
    {
      "symptom": "Model travels with fan off",
      "check": "Check fan-off baseline",
      "recovery": "Release motion or room currents may contribute; use same release with fan off and record baseline honestly."
    }
  ],
  "potato-osmosis": [
    {
      "symptom": "Pieces look unequal",
      "check": "Check original 1 × 1 × 5 cm pieces with adult",
      "recovery": "Different surface area affects exchange; ask adult to prepare matched pieces before start, avoid cutting during experiment."
    },
    {
      "symptom": "Final masses inconsistent",
      "check": "Check five-second blotting",
      "recovery": "Unequal surface water may change mass readings; use same light roll on dry paper towel."
    },
    {
      "symptom": "Pieces lose mass",
      "check": "Check percent-change calculation",
      "recovery": "Water may genuinely leave potato into salt solution; retain negative values and compare concentration groups."
    }
  ],
  "apple-browning": [
    {
      "symptom": "Some slices brown before timing",
      "check": "Check preparation order and initial photos",
      "recovery": "Cutting delay may affect baseline; work quickly under adult guidance, score actual zero-minute color and record timing delay."
    },
    {
      "symptom": "Photos look different in color",
      "check": "Check lighting and camera height",
      "recovery": "Light shifts may alter perceived browning; take all scheduled pictures from same spot with reference card."
    },
    {
      "symptom": "Scores disagree",
      "check": "Check 0–4 scale and blind second rater",
      "recovery": "Subjective scoring can vary; compare criteria, record both actual ratings then average as original guide describes."
    }
  ],
  "yeast-balloon": [
    {
      "symptom": "Balloons stay flat",
      "check": "Check yeast age and safe water temperature with adult",
      "recovery": "Old yeast or unsuitable temperature may limit inflation; record 0 if setup followed, ask teacher before any matched restart; never seal rigid containers."
    },
    {
      "symptom": "Balloon comes loose",
      "check": "Stop and tell adult",
      "recovery": "A leaking neck makes gas measurement incomplete; record deviation and adult checks original unsealed flexible balloon apparatus."
    },
    {
      "symptom": "Circumference is awkward to measure",
      "check": "Check widest location and string method",
      "recovery": "Different measuring positions may change readings; use same widest band every ten minutes, record flat balloon as zero."
    }
  ],
  "diy-periscope": [
    {
      "symptom": "Cannot see target at 45 degrees",
      "check": "Check box position and mirror alignment with adult",
      "recovery": "Misalignment may affect field of view; adult handles mirror/cutting issues, confirm fixed lower mirror and target placement."
    },
    {
      "symptom": "Crosshairs land outside grid",
      "check": "Check “off grid” rule",
      "recovery": "An angled reflection may genuinely leave grid; record off grid and whether target is visible, do not move poster."
    },
    {
      "symptom": "Angle readings disagree",
      "check": "Check pointer reset and eye position",
      "recovery": "Different viewing point or angle label can alter reading; use same small eye hole and verify angle scale with partner."
    }
  ],
  "domino-chain": [
    {
      "symptom": "Chain stops early",
      "check": "Check equal spacing marks and alignment",
      "recovery": "A wide gap or tilted domino may stop transfer; count actual number fallen, don't assign a finished time to an unfinished chain."
    },
    {
      "symptom": "Video misses final domino",
      "check": "Check full-chain side view before next run",
      "recovery": "Cropped footage prevents accurate end timing; use original slow-motion view and record unavailable timing when missing."
    },
    {
      "symptom": "Chain falls during setup",
      "check": "Check stable table and spacing template",
      "recovery": "Accidental fall isn't a controlled release; note deviation, reset without changing spacing."
    }
  ],
  "aluminum-foil-boats": [
    {
      "symptom": "Boat leaks before loading",
      "check": "Check fresh foil and level flotation",
      "recovery": "An unintended hole may spoil hull comparison; document and rebuild same hull with fresh 15 cm square."
    },
    {
      "symptom": "Boat tips with pennies unevenly placed",
      "check": "Check load distribution",
      "recovery": "Off-center loading may change failure point; add pennies one at a time, evenly, with two-second wait."
    },
    {
      "symptom": "Last coin sank boat",
      "check": "Check maximum-load definition",
      "recovery": "The sinking coin is not supported; record count just before failure and multiply by measured average penny mass."
    }
  ],
  "disappearing-coin": [
    {
      "symptom": "Coin appears before adding water",
      "check": "Check initial cup/chin positions",
      "recovery": "Changed sightline can reveal coin without refraction; reset tape marks to original barely hidden view."
    },
    {
      "symptom": "Visibility score fluctuates",
      "check": "Check unmoving eye position",
      "recovery": "Lifting chin changes line of sight; keep head steady and use the 0–4 scale at each 0.5 cm increment."
    },
    {
      "symptom": "Coin moves as water added",
      "check": "Check putty attachment",
      "recovery": "Movement changes geometry; partner pours slowly along wall, record movement and redo with fixed coin."
    }
  ],
  "plant-transpiration-bags": [
    {
      "symptom": "Bag has very little water",
      "check": "Check six-hour duration, leaf counts and seals",
      "recovery": "A small collection may be real or bag may leak; inspect loose twist ties without harming branches, log conditions."
    },
    {
      "symptom": "Water spills during removal",
      "check": "Check collection corner and closure",
      "recovery": "Lost droplets lower measured mass; note spill and avoid inventing amount; repeat matched day if teacher agrees."
    },
    {
      "symptom": "Bag weighs more from rain/dew",
      "check": "Check weather and empty control",
      "recovery": "External moisture may bias results; wipe outside dry, subtract control amount if collected; record weather."
    }
  ],
  "magnet-cardboard-distance": [
    {
      "symptom": "Chain falls suddenly",
      "check": "Check maximum-count endpoint",
      "recovery": "The falling clip was not supported; note last held number and repeat only as planned."
    },
    {
      "symptom": "Thickness is unclear",
      "check": "Check stack measurement",
      "recovery": "One thin piece is hard to measure accurately; divide measured ten-square thickness by ten, convert layer counts to mm."
    },
    {
      "symptom": "Magnet won't hold even one clip",
      "check": "Check magnet placement safely",
      "recovery": "At some distances attraction is too weak; record zero and use original nearest-layer increments to report maximum distance; keep magnets away from electronics and children."
    }
  ],
  "chalk-weathering": [
    {
      "symptom": "Pieces weigh more after soaking",
      "check": "Check drying endpoint",
      "recovery": "Remaining water raises mass; wait until weights a day apart stop changing, then record dry mass."
    },
    {
      "symptom": "Chalk breaks during handling",
      "check": "Check largest-piece recovery rule",
      "recovery": "Extra handling can fragment chalk; record largest remaining piece as specified and any loss."
    },
    {
      "symptom": "Shaking durations differ",
      "check": "Check timed start of each jar",
      "recovery": "Unequal shaking changes treatment; use shared eight-minute countdown and recorded start times, retain deviation notes."
    }
  ],
  "cup-telephone-strings": [
    {
      "symptom": "Listener cannot understand words",
      "check": "Check taut string without contact",
      "recovery": "Slack or contact may weaken transmission; hold original six-meter position and tension, record actual understood count."
    },
    {
      "symptom": "Speaker changes volume",
      "check": "Check whisper routine",
      "recovery": "Different loudness biases comparison; use same speaker/whisper and three-second word timing."
    },
    {
      "symptom": "Percent seems wrong",
      "check": "Check count and twenty-word list",
      "recovery": "A denominator other than 20 alters score; divide correct words by 20 and multiply by 100."
    }
  ],
  "sundial-shadows": [
    {
      "symptom": "Shadow is faint or absent",
      "check": "Check cloud conditions",
      "recovery": "Cloud cover can obscure tip; leave board fixed, mark measurement unavailable and note weather."
    },
    {
      "symptom": "Direction changed abruptly",
      "check": "Check north line and board position",
      "recovery": "Board movement or wrong clockwise angle reference can bias direction; record deviation and preserve actual previous marks."
    },
    {
      "symptom": "Shortest shadow occurs unexpectedly",
      "check": "Check actual time labels and gnomon verticality",
      "recovery": "Clock time and solar noon need not match; verify the 10 cm vertical gnomon and actual observations rather than forcing noon."
    }
  ],
  "ramp-friction-angle": [
    {
      "symptom": "Block starts with a jerk",
      "check": "Check gradual lift and same block face",
      "recovery": "Fast lifting may overshoot sliding threshold; lift slowly and stop at first motion."
    },
    {
      "symptom": "Surface wrinkles or moves",
      "check": "Check taped surface before trial",
      "recovery": "Movable material changes contact; secure smooth original surface, restart compromised run."
    },
    {
      "symptom": "Angles vary at same surface",
      "check": "Check protractor reference and initial block spot",
      "recovery": "Measurement position or block face may differ; use same 10 cm starting spot and record five trials."
    }
  ],
  "floating-egg-salt": [
    {
      "symptom": "Salt collects on bottom",
      "check": "Check dissolution before returning egg",
      "recovery": "Undissolved grains do not contribute uniformly; stir measured 10 g additions until clear before checking position."
    },
    {
      "symptom": "Egg cracks",
      "check": "Stop and alert adult",
      "recovery": "Raw egg contamination and altered buoyancy invalidate trial; adult cleans and replaces sample, use fresh water."
    },
    {
      "symptom": "Different eggs float at different salt amounts",
      "check": "Check same 500 mL and ten-second wait",
      "recovery": "Egg density varies naturally; record distinct thresholds for all three, don't discard differences."
    }
  ],
  "sunscreen-uv-beads": [
    {
      "symptom": "Beads remain colored before trial",
      "check": "Check return-to-white step indoors",
      "recovery": "Residual color may bias exposure rating; wait until each bead returns to white."
    },
    {
      "symptom": "One sunscreen layer looks thicker",
      "check": "Check measured 0.2 g spread over same square",
      "recovery": "Uneven application can change shielding; use same square size and even spread, record deviations."
    },
    {
      "symptom": "Ratings vary after returning to shade",
      "check": "Check immediate reading and color chart",
      "recovery": "Color fades indoors; rate immediately after equal 30-second exposure and preserve actual rating."
    }
  ],
  "spoon-heat-conduction": [
    {
      "symptom": "Butter falls before spoons enter water",
      "check": "Check equal cold dab position",
      "recovery": "Gravity or poorly placed dab changes endpoint; use matching quarter-teaspoon dabs, ask adult before restarting hot-water trial."
    },
    {
      "symptom": "Some butter never melts",
      "check": "Check 15-minute limit",
      "recovery": "Slow heat transfer is possible; record more than 900 s, not an assumed time."
    },
    {
      "symptom": "Water cools unexpectedly",
      "check": "Ask adult to verify recorded starting temperature",
      "recovery": "Different water temperature may affect comparison; adults handle hot water and repeat with fresh equal temperature, note deviations."
    }
  ],
  "shock-absorber-clay": [
    {
      "symptom": "Clay sticks to cushion",
      "check": "Check plastic-wrap layer",
      "recovery": "Sticking can deform it after impact; use identical wrap on each material and note damaged sample."
    },
    {
      "symptom": "Flat-spot width is unclear",
      "check": "Check gentle lift and mm ruler",
      "recovery": "Squeezing after impact changes shape; pick up without compression, record unclear width rather than guessing."
    },
    {
      "symptom": "Starting balls differ",
      "check": "Check 20 g clay and round shape",
      "recovery": "Different mass or width alters comparison; reform and verify each specimen before dropping from fixed mark."
    }
  ],
  "soil-pore-space": [
    {
      "symptom": "Water leaves large trapped bubbles",
      "check": "Check slow pour and sample fill level",
      "recovery": "Fast pouring may trap air; pour slowly to surface and allow bubbles to escape as instructed."
    },
    {
      "symptom": "Volume exceeds expected capacity",
      "check": "Check 200 mL mark and cylinder reading",
      "recovery": "Miscalculated subtraction or overflow may spoil result; use 200−remaining, record spill and repeat with fresh dry sample."
    },
    {
      "symptom": "Materials settle during filling",
      "check": "Check five-tap preparation",
      "recovery": "Different packing changes pore space; use original tap count before pouring and level samples consistently."
    }
  ],
  "shadow-size-distance": [
    {
      "symptom": "Shadow edges are blurry",
      "check": "Check agreed edge reading",
      "recovery": "Blur can be a valid optical observation; choose consistent edge rule and note uncertainty."
    },
    {
      "symptom": "Shadow clips off screen",
      "check": "Check fixed 100 cm screen and shape centering",
      "recovery": "Misalignment may clip measurement; keep original lens/screen placement and note when shadow cannot be measured."
    },
    {
      "symptom": "Height changes unexpectedly",
      "check": "Check object distance measured from flashlight lens",
      "recovery": "Wrong zero point changes comparison; verify tape zero and record both shadow dimensions without moving screen."
    }
  ],
  "lung-model": [
    {
      "symptom": "Balloon lungs won't inflate",
      "check": "Stop and ask adult to inspect classroom model",
      "recovery": "A loose seal or connection may affect inflation; teacher checks original apparatus; never pressurize or force."
    },
    {
      "symptom": "One balloon inflates more",
      "check": "Check matching balloon size and visual grid with teacher",
      "recovery": "Different stretching or connection may contribute; document each lung separately, retain genuine asymmetry."
    },
    {
      "symptom": "Width hard to read",
      "check": "Check grid behind balloons and pull marks",
      "recovery": "Viewing angle or mismatched reference may affect reading; measure widest observable width against same grid, record both."
    }
  ],
  "ocean-currents-model": [
    {
      "symptom": "Colored sample spreads at surface",
      "check": "Check actual sample temperature and release position",
      "recovery": "It may be less dense, or tank motion may alter flow; record sink/spread/float as observed and do not assume bottom flow."
    },
    {
      "symptom": "Tank is too colorful",
      "check": "Check visibility of front",
      "recovery": "Previous dye may obscure next run; let water settle or renew tank per guide, fill to same depth and temperature."
    },
    {
      "symptom": "Front never reaches 30 cm",
      "check": "Check two-minute limit",
      "recovery": "Failure to reach mark is valid; record not reached at two minutes, no invented time."
    }
  ],
  "eye-model-lens": [
    {
      "symptom": "Image is too blurry",
      "check": "Check lens/card orientation and room light",
      "recovery": "Misalignment or object within focal distance may prevent focus; keep directed toward original flashlight, never sun; record no focus when appropriate."
    },
    {
      "symptom": "Image appears upside down",
      "check": "Check recorded orientation",
      "recovery": "An inverted real image is expected for some positions; record it honestly rather than flipping card."
    },
    {
      "symptom": "Distances conflict",
      "check": "Check slider zero at lens and repeated refocus",
      "recovery": "Measuring from flashlight rather than lens shifts values; measure lens-to-screen at sharpest focus on each repeat."
    }
  ],
  "tsunami-barriers": [
    {
      "symptom": "Wave starts before paddle mark",
      "check": "Check start line and stop block",
      "recovery": "Unequal motion changes wave scale; reset paddle, water depth and settle before each wave."
    },
    {
      "symptom": "Houses move between runs",
      "check": "Check marked positions and rebuilt slope",
      "recovery": "Previous waves can alter conditions; return houses and sand to marked baseline before trial."
    },
    {
      "symptom": "Run-up distance is hard to catch",
      "check": "Check shoreline ruler and video",
      "recovery": "Wave may recede rapidly; use farthest visible reach, record uncertain reading separately."
    }
  ],
  "glacier-erosion": [
    {
      "symptom": "Ice melts before testing",
      "check": "Check frozen samples and trial preparation",
      "recovery": "Unequal melting changes contact; keep comparable glaciers stored frozen until needed, note delay."
    },
    {
      "symptom": "Clay grooves overlap",
      "check": "Check fresh smooth lane",
      "recovery": "Using an old lane changes starting surface; smooth clay or use fresh lane for each sample."
    },
    {
      "symptom": "Groove depth readings differ",
      "check": "Check marked toothpick and three deepest grooves",
      "recovery": "Different angles may alter depth; use vertical toothpick, record measured groove counts and depth, not imagined uniform values."
    }
  ],
  "heart-pump-model": [
    {
      "symptom": "Water flows backward",
      "check": "Check observation and valve-comparison setup with teacher",
      "recovery": "Reverse flow is relevant evidence; adult inspects original model, record valve condition and direction without modifying test."
    },
    {
      "symptom": "Pump rate becomes inconsistent",
      "check": "Check metronome beat and press depth with teacher",
      "recovery": "Changing pace or stroke depth affects flow; use original depth guide and timing, log missed beats."
    },
    {
      "symptom": "Water level changes between trials",
      "check": "Check starting line and measured output",
      "recovery": "Different starting level affects comparison; teacher-supervised reset to original marked level, record actual output for one minute."
    }
  ],
  "mars-rover-wheels": [
    {
      "symptom": "Rover stops or motor warms",
      "check": "Switch off immediately and ask adult",
      "recovery": "A stalled wheel or electrical issue can cause heat; adult checks low-voltage classroom model, no wiring improvisation."
    },
    {
      "symptom": "Course changes after wheels pass",
      "check": "Check original rock marks and sand depth",
      "recovery": "Ruts or moved rocks alter difficulty; smooth sand and reset obstacles before each run."
    },
    {
      "symptom": "Rover cannot reach finish",
      "check": "Check ten-second stuck rule",
      "recovery": "A genuine stuck run is a failure, not missing success; record stuck and distance, calculate successes out of five."
    }
  ],
  "weather-station": [
    {
      "symptom": "Rain gauge contains water from previous day",
      "check": "Check previous emptying and zero mark",
      "recovery": "Leftover rainwater may inflate next reading; record deviation, reset to original bottom-zero mark and empty after each scheduled reading."
    },
    {
      "symptom": "Wind cup stops or turns unevenly",
      "check": "Ask adult to inspect stationary instrument",
      "recovery": "Poor balance or friction may affect rotation; safely inspect original setup when weather is mild, record calm/stalled distinction rather than inventing wind speed."
    },
    {
      "symptom": "Readings disagree with official station",
      "check": "Check location, time and units",
      "recovery": "Microclimate and equipment can differ; compare official records at same approximate time, retain measured RPM and estimates separately, note differences."
    }
  ],
  "robotic-hand": [
    {
      "symptom": "One cardboard finger does not curl",
      "check": "Release all strings and check guides with adult",
      "recovery": "A bent guide or obstructed string may limit motion; ask adult about restoring original guide arrangement, log changes before a matched test."
    },
    {
      "symptom": "Cup slips immediately",
      "check": "Check grip pad labels and empty cup mass",
      "recovery": "Unmatched pad positions or an unstable start may affect grip; keep original fingertip placement and string pull mark, count slips honestly."
    },
    {
      "symptom": "Load falls before ten seconds",
      "check": "Check hold endpoint and catch tray",
      "recovery": "A partial hold doesn't meet criterion; use last total mass held for full 10 s; stop and consult teacher if support becomes unstable."
    }
  ],
  "light-spectrometer": [
    {
      "symptom": "No color bands appear",
      "check": "Check slit and approved light source with adult",
      "recovery": "Stray light or unsuitable source may obscure spectrum; use same box and fixed viewing aperture; never view Sun, lasers, or unsafe sources."
    },
    {
      "symptom": "Bands move on scale between observations",
      "check": "Check scale and device orientation",
      "recovery": "A shifted scale or disc may affect positions; confirm original positions and meter distance once equipment is safe."
    },
    {
      "symptom": "A source shows continuous colors",
      "check": "Check continuous-versus-banded description",
      "recovery": "Some lights naturally show a continuous spectrum; record actual appearance and visible band positions, don't invent narrow lines."
    }
  ],
  "seismograph-model": [
    {
      "symptom": "Quiet line wiggles strongly",
      "check": "Stop and inspect paper guide with adult",
      "recovery": "Uneven pulling or nearby motion may generate background noise; use original metronome and quiet trace, note interruptions."
    },
    {
      "symptom": "Marker tears paper or skips",
      "check": "Ask adult to inspect stationary model",
      "recovery": "Too much contact or paper drag may obscure data; adult checks original light marker contact; record invalid traces separately."
    },
    {
      "symptom": "Largest wiggle is unclear",
      "check": "Check centerline along quiet trace",
      "recovery": "A tilted reference line may bias amplitude; mark quiet centerline, measure largest wiggle in mm; do not invent unreadable peak."
    }
  ],
  "pencil-eraser-battle": [
    {
      "symptom": "Starting marks look different",
      "check": "Check reference square and identical strokes",
      "recovery": "Unequal graphite darkness changes comparison; draw same ten spaced strokes with matching pencil and pressure."
    },
    {
      "symptom": "Paper starts tearing",
      "check": "Check gentle pressure and graphite rating",
      "recovery": "Paper damage is not residual graphite; record it separately and maintain ten strokes without stronger scrubbing."
    },
    {
      "symptom": "Ratings differ with lighting",
      "check": "Check extra un-erased reference square",
      "recovery": "Shadows or lighting affect score; rate under same light using 0–5 scale, document uncertain ratings."
    }
  ],
  "sticky-tape-showdown": [
    {
      "symptom": "Tape peels before load is added",
      "check": "Check clean dry surface and contact area",
      "recovery": "Residue or inconsistent pressure may weaken attachment; apply matching 2 × 3 cm contact strips and same press/wait timing."
    },
    {
      "symptom": "Cup swings off support",
      "check": "Stop, ensure tray is directly underneath",
      "recovery": "Swinging adds force and affects measurement; keep cup no more than 3 cm above tray, add coins gently."
    },
    {
      "symptom": "Tape holds all twenty coins",
      "check": "Check safety cap and ten-second endpoint",
      "recovery": "A strong sample has reached the limit; stop at twenty, record cap reached rather than increasing load."
    }
  ],
  "pinecone-weather-mystery": [
    {
      "symptom": "Scales barely close after soaking",
      "check": "Check marked cone width and soak time",
      "recovery": "Cone condition may vary; submerge for same 30 minutes, compare each cone with its own starting diameter."
    },
    {
      "symptom": "Cone remains damp after a day",
      "check": "Check shared drying location",
      "recovery": "Dampness or low airflow may slow reopening; extend drying equally up to 48 hours as instructed, log delay."
    },
    {
      "symptom": "Widths vary for same cone",
      "check": "Check mark and perpendicular ruler position",
      "recovery": "Cone shape differs around its circumference; measure same marked point perpendicular to stem."
    }
  ],
  "rubber-band-stretch-lab": [
    {
      "symptom": "Band looks worn or may snap",
      "check": "Stop and tell adult",
      "recovery": "Damage can be unsafe; don't add more weight, record stopped trial and adult chooses approved matching replacement."
    },
    {
      "symptom": "Cup hangs lower before adding coins",
      "check": "Check unloaded cup baseline for that band",
      "recovery": "Bands may start at different lengths; subtract each band's own baseline."
    },
    {
      "symptom": "Length keeps changing after adding coins",
      "check": "Check ten-second wait",
      "recovery": "Rubber can stretch over time; use same ten-second wait at each five-coin step, stop at safety limit."
    }
  ],
  "sandcastle-challenge": [
    {
      "symptom": "Tower collapses during unmolding",
      "check": "Check zero-load outcome",
      "recovery": "A dry or weak mix may not stand; record zero as actual result if mold preparation followed procedure."
    },
    {
      "symptom": "Coins slip off uneven top",
      "check": "Check flat cap and level tray",
      "recovery": "Off-center loading may affect collapse; use same lightweight flat cap and gently center coins."
    },
    {
      "symptom": "Mix feels different between trials",
      "check": "Check measured dry sand and water plus compaction",
      "recovery": "Unequal sand/water or packing alters strength; use fresh 100 mL sand, matched water volumes and three presses per layer."
    }
  ],
  "celery-color-lab": [
    {
      "symptom": "No colored xylem visible",
      "check": "Check marked waterline and cut timing",
      "recovery": "Early sample or poor uptake may explain no visible dye; use 0 if no visible color above marked line, adult handles all cuts."
    },
    {
      "symptom": "Stalks show uneven color bands",
      "check": "Check farthest visible colored bundle",
      "recovery": "Water travels through distinct vessels; measure farthest clear color above marked waterline, also sketch cross-section."
    },
    {
      "symptom": "Water depth differs across cups",
      "check": "Check 50 mL fill and 2 cm waterline mark",
      "recovery": "Unequal submersion may affect transport; use same batch and depth before testing, log any deviations."
    }
  ],
  "homemade-salad-dressing-lab": [
    {
      "symptom": "Layer separates while shaking",
      "check": "Check matched 20 strokes in ten seconds",
      "recovery": "Different mixing energy affects emulsion; keep same room-temperature oil/vinegar quantities and shaking routine."
    },
    {
      "symptom": "Top layer is hard to identify",
      "check": "Check continuous clear oil layer of 2 mm",
      "recovery": "Small droplets are not the chosen separation endpoint; use level surface and consistent layer-depth reading."
    },
    {
      "symptom": "Mixture stays mixed beyond ten minutes",
      "check": "Check 600-second stopping rule",
      "recovery": "Long-lived emulsion is valid; record ≥600 s, distinguish completed trials from censored ones."
    }
  ],
  "orange-juice-challenge": [
    {
      "symptom": "One orange is much larger",
      "check": "Check initial whole-fruit mass",
      "recovery": "Raw volume favors larger fruit; divide measured mL by grams of whole orange before comparing."
    },
    {
      "symptom": "Pulp gets into juice measurement",
      "check": "Check consistent coarse strainer",
      "recovery": "Different pulp retention can affect volume; strain every sample using same method and rinse/dry equipment."
    },
    {
      "symptom": "One orange yields little juice",
      "check": "Check consistent pressing duration and juicer",
      "recovery": "Natural variety or pressing variation may explain it; use the same adult-cut halves and fixed duration, keep honest yield."
    }
  ],
  "settling-soil-showdown": [
    {
      "symptom": "Sediment swirls after timer starts",
      "check": "Check jar was left undisturbed",
      "recovery": "Moving a jar can resuspend soil; note disturbance and repeat with fresh measured sediment, same ten-second stir."
    },
    {
      "symptom": "Water never clears by limit",
      "check": "Check upper five-centimeter stripe criterion",
      "recovery": "Fine particles may remain suspended; record ≥600 s at ten minutes, observe layers later."
    },
    {
      "symptom": "Stripe appears clearer in some light",
      "check": "Check background and viewing position",
      "recovery": "Lighting can alter perceived visibility; use same black stripe and matched clear jars."
    }
  ],
  "the-tipping-point": [
    {
      "symptom": "Model slides instead of tips",
      "check": "Check original shared nonslip surface",
      "recovery": "Sliding is not tipping; mark invalid as guide directs and restore shared surface before repeating."
    },
    {
      "symptom": "Carton leans before test",
      "check": "Check equal central mounting",
      "recovery": "Tilt or loose weight changes center of mass; inspect matching cartons attached centrally before starting, never add unstable loads."
    },
    {
      "symptom": "Angle reading differs between observers",
      "check": "Check protractor against horizontal",
      "recovery": "Angle must be board-to-horizontal at first tipping; slow lift, use same viewpoint and record measured value."
    }
  ],
  "sand-mountain-mystery": [
    {
      "symptom": "Pile is uneven or off-center",
      "check": "Check funnel placement and tray level",
      "recovery": "An off-center pour can change slopes; pour same 100 mL steadily into centered funnel and record disturbed samples."
    },
    {
      "symptom": "Grains scatter dust",
      "check": "Stop and ask an adult",
      "recovery": "Avoid inhaling dust; teacher checks suitable approved granular material and cleanup before any repeat, don't shake dusty samples."
    },
    {
      "symptom": "Slope looks different from two sides",
      "check": "Check both perpendicular radii and slopes",
      "recovery": "Piles may not be symmetrical; average two observed slope angles as instructed, preserve individual readings."
    }
  ],
  "shopping-bag-challenge": [
    {
      "symptom": "Handle peels during initial loading",
      "check": "Check same attachment design and equal handle lengths",
      "recovery": "Weak attachment may be a genuine outcome; record first failure type and last load held five seconds."
    },
    {
      "symptom": "Paper tears before tape detaches",
      "check": "Check failure notes",
      "recovery": "The bag material can limit performance; record paper tear instead of reporting tape failure."
    },
    {
      "symptom": "Bag reaches twenty coins",
      "check": "Check safety cap",
      "recovery": "Successful hold at twenty is a valid capped result; stop, do not add more weight, keep tray directly below."
    }
  ],
  "paper-funnel-challenge": [
    {
      "symptom": "Rice jams in opening",
      "check": "Check stop rule and actual opening label",
      "recovery": "Small opening or bridging grains may cause a jam; don't shake; record jam and stop at 60 s as instructed."
    },
    {
      "symptom": "Timing differs by release hand",
      "check": "Check card removal and stopwatch start",
      "recovery": "A delay changes flow time; start as card is removed, stop when last grain falls."
    },
    {
      "symptom": "Computed flow rate seems wrong",
      "check": "Check units and completed times",
      "recovery": "Use 50 g divided by measured seconds only for completed trials; report jams separately, never estimate a made-up rate."
    }
  ],
  "knot-strength-challenge": [
    {
      "symptom": "Marks cannot be read",
      "check": "Check marked free-tail reference and 2 mm threshold",
      "recovery": "Unclear reference obscures slip; record starting marks/photo, observe without touching loaded cord."
    },
    {
      "symptom": "Knot fails suddenly",
      "check": "Stop and keep clear of low catch tray",
      "recovery": "Sudden failure differs from observed slip; record failure and coin count separately, teacher checks safe setup before continuation."
    },
    {
      "symptom": "No slip by twenty coins",
      "check": "Check safety limit and time",
      "recovery": "This is a limit outcome; record ≥20 and stop; never increase loads, attach to anyone, or test without low catch tray."
    }
  ],
  "siphon-tube-diameter": [
    {
      "symptom": "Water stops moving",
      "check": "Check visible bubbles and fixed levels",
      "recovery": "Air bubbles or outlet position may interrupt transfer; follow original water-submersion preparation with adult guidance, never start by mouth."
    },
    {
      "symptom": "Collected volume varies",
      "check": "Check source reset and outlet height",
      "recovery": "Water level difference changes flow; refill to marked line and hold outlet at fixed planned height before timing."
    },
    {
      "symptom": "Rate seems implausible",
      "check": "Check collection duration",
      "recovery": "Use measured mL collected in exactly ten seconds divided by 10; note spills or missed time as deviations."
    }
  ],
  "pulley-supporting-rope": [
    {
      "symptom": "Spring-scale readings jump",
      "check": "Check steady slow lift and scale zero",
      "recovery": "Jerky motion can increase readings; adult checks original arrangement, read steady force through five-centimeter lift."
    },
    {
      "symptom": "Pulley catches or support moves",
      "check": "Stop, lower load safely and ask adult",
      "recovery": "Friction or shifting support may cause unsafe loading; teacher inspects original model, never improvise heavier loads."
    },
    {
      "symptom": "Force reduction seems smaller than expected",
      "check": "Check movable pulley mass and supporting rope sections",
      "recovery": "Friction and pulley weight are real effects; record steady measured force and pulley mass if known, not ideal calculation as observed."
    }
  ],
  "natural-dye-washfastness": [
    {
      "symptom": "Before-wash sample has no visible color",
      "check": "Check dry sample rating",
      "recovery": "Some natural dyes may yield weak color; score honestly, record N/A when before-wash score is zero."
    },
    {
      "symptom": "Samples differ in lighting",
      "check": "Check overnight drying and white reference paper",
      "recovery": "Wet fabric looks darker and lighting changes rating; dry all before scoring in same light, use same scorer."
    },
    {
      "symptom": "Color changes after rinse",
      "check": "Check matched rinse and wash duration",
      "recovery": "Moving fabric differently or washing in reused water may affect results; use fresh equal water and prescribed movement."
    }
  ],
  "homemade-glue-bond": [
    {
      "symptom": "Overlap slides before drying",
      "check": "Check 3 cm overlap and same light book",
      "recovery": "Unmatched pressure or glue area may affect bond; restore matching preparation before trial and dry full 24 hours."
    },
    {
      "symptom": "Paper tears rather than bond opening",
      "check": "Check observed failure type",
      "recovery": "Paper strength may be limiting; record tear and last supported total mass without claiming glue broke."
    },
    {
      "symptom": "Bond holds at 200 g",
      "check": "Check upper limit and five-second hold",
      "recovery": "Stop at 200 g and note at least 200 g, keep cup just above tray; do not test heavier loads."
    }
  ],
  "bottle-water-clock-consistency": [
    {
      "symptom": "Bottle empties before calibration",
      "check": "Stop and ask adult",
      "recovery": "Opening may be unsuitable; adult follows original pretest guidance before matched calibration, record changes."
    },
    {
      "symptom": "Reading seems faster or slower than target",
      "check": "Check marked start and calibration line",
      "recovery": "Reset to actual starting level and time to mark, calculate absolute difference from 30 s."
    },
    {
      "symptom": "Water flow changes over intervals",
      "check": "Check open top and timed observation",
      "recovery": "Changing water level can alter flow rate; record actual ten-second intervals, never force equal distances."
    }
  ],
  "roller-diameter-force": [
    {
      "symptom": "Roller buckles or falls away",
      "check": "Stop pulling and ask adult to inspect",
      "recovery": "Damaged roller changes motion and force; note stopped run, use matching undamaged set before retrying."
    },
    {
      "symptom": "Spring scale jumps when book starts",
      "check": "Check zero and steady moving reading",
      "recovery": "Initial jerk differs from steady force; record steady horizontal pull within marked 15 cm path."
    },
    {
      "symptom": "Book drifts sideways",
      "check": "Check aligned four rollers perpendicular to motion",
      "recovery": "Unequal spacing changes contact; reset original four rollers to start marks and keep same book and path."
    }
  ],
  "weaving-thread-spacing": [
    {
      "symptom": "Fabric comes loose before loading",
      "check": "Check measured sample dimensions and secured ends",
      "recovery": "Unequal sample preparation can affect performance; preserve 60 × 80 mm and matched end method, remake damaged specimen as needed."
    },
    {
      "symptom": "Yarn slips between threads",
      "check": "Check record of failure type",
      "recovery": "Slipping is a real outcome as well as breakage; record which happens and last five-second supported load."
    },
    {
      "symptom": "Sample reaches 250 g",
      "check": "Check maximum-load rule",
      "recovery": "Stop at 250 g and mark limit reached; do not add more weight or raise the catch tray distance."
    }
  ],
  "mechanical-motion-machine": [
    {
      "symptom": "Follower binds or does not settle",
      "check": "Stop turning crank and ask adult to inspect",
      "recovery": "Friction or guide misalignment may alter displacement; adult checks original assembly before testing, never force crank."
    },
    {
      "symptom": "Height at 360° differs from 0°",
      "check": "Check cam slip and measurement marks with crank stopped",
      "recovery": "A non-repeating trace may reflect slippage or friction; record deviation, repair original setup safely and repeat affected run."
    },
    {
      "symptom": "Displacement seems larger than graph",
      "check": "Check peak-to-peak calculation",
      "recovery": "Subtract lowest recorded height from highest within one rotation; graph recorded 45° points only, no invented peaks."
    }
  ],
  "hand-powered-conveyor-belt": [
    {
      "symptom": "Belt stalls or wanders",
      "check": "Stop crank and keep fingers away",
      "recovery": "Sag, rubbing, or tracking may be involved; adult checks approved original setup, no forced motion; record stall as unsuccessful."
    },
    {
      "symptom": "Some cargo misses tray",
      "check": "Check starting seam and tray position",
      "recovery": "Unmatched loading or tray location may affect arrival; restore original marks before each trial, record actual blocks arriving."
    },
    {
      "symptom": "Load works only twice out of three",
      "check": "Check all-three-repeats criterion",
      "recovery": "It isn't reliably transported; record the actual fractions and use largest load successful in all three trials within five turns."
    }
  ],
  "gravity-marble-sorter": [
    {
      "symptom": "Marbles escape or jam",
      "check": "Wait until all motion stops",
      "recovery": "Gap, entry or speed may contribute; clear only stopped marbles with adult and count stuck/escaped, don't alter gap during testing."
    },
    {
      "symptom": "Correct and wrong totals do not equal twenty",
      "check": "Check each recorded release outcome",
      "recovery": "A marble may have been counted twice or omitted; reconcile actual feed record, don't invent missing outcomes."
    },
    {
      "symptom": "Sorting accuracy is low",
      "check": "Check fixed gap and mixed order before a new batch",
      "recovery": "Angle may genuinely affect performance; record low accuracy, don't change gap mid-comparison; consult teacher if original pretest failed."
    }
  ],
  "working-canal-lock": [
    {
      "symptom": "Water leaks before opening inlet",
      "check": "Stop and ask adult to inspect seals",
      "recovery": "Leakage changes starting levels; use original open-top low-water setup and leak test, note affected trial; no pressure containers."
    },
    {
      "symptom": "Levels do not equalize by 180 s",
      "check": "Check both ruler readings and 2 mm/5-second condition",
      "recovery": "An opening may be slow; record >180 s as censored, never open main gate while levels differ or invent timing."
    },
    {
      "symptom": "Boat moves during timed test",
      "check": "Check original measurement endpoint",
      "recovery": "Boat travel is a separate demonstration; time only water levels, let adult supervise gate operation after levels match, log disturbances."
    }
  ]
});
