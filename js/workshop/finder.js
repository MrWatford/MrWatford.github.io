/* Project Discovery Lab — project-aware planning and recommendation.
 * Metadata reviewed against the 125-project catalog and real materials list.
 * Columns: canonical ID | maximum elapsed hours for a single-session project
 * (0 if inherently multi-day) | conservative calendar days | styles | resource tags
 * | schedule caveat. Times are planning classifications, never science-fair deadlines.
 * C: craft/reused materials, K: everyday kitchen/food, P: seeds/soil/plants,
 * S: scale or volume-based equivalent (see actual instructions), T: thermometer,
 * D: camera/device-dependent measurements or approved app, F: fan,
 * E: low-voltage components, M: multimeter/ammeter, G: magnets, U: syringes/tubing,
 * L: optical equipment, R: calibrated spring scale, Q: pulleys, H: cooling/freezing,
 * X: specialty supplies, O: outdoor/sun conditions.
 */
(function () {
  "use strict";
  const rows = `
paper-towel-absorbency|1|1|experiment,measure|C,K,S|
paper-airplane-wing-width|2|1|experiment,build,measure|C|Needs a long approved indoor testing space and a helper.
light-seedling-growth|0|24|grow,experiment|P,C,L|Allow time for sprouting before the light treatments.
water-seed-germination|0|7|grow,experiment|P,K,C|
ramp-height-toy-car|1|1|experiment,measure|C,X|A toy car that rolls straight is needed.
ice-cube-insulation|3|1|experiment,measure|K,C,S,H|Prepare equal ice cubes first.
water-temperature-dissolving|1.5|1|experiment,measure|K,T,H|
surface-color-warming|2|1|experiment,measure|C,K,T,O|Requires a sunny location; allow for weather.
pendulum-length|1|1|experiment,measure|C|Arrange a helper and stable support.
soil-drainage|0|3|experiment,measure|P,C,K|Allow 1–2 days to air-dry soil.
rubber-band-pitch|1|1|experiment,measure|C|
drops-on-a-penny|1|1|experiment,measure|K,C,U|
salt-seed-germination|0|7|grow,experiment|P,K,C|
soil-type-plant-growth|0|28|grow,experiment|P,C,K|Growth varies; plan about four weeks.
water-filter-materials|2|1|experiment,build|P,K,C,X|Check availability of aquarium activated charcoal.
electromagnet-coils|2|1|experiment,build|C,E|
fruit-battery|1.5|1|experiment,measure|K,E,M|
paper-bridge-strength|1.5|1|build,measure|C|
parachute-size|2|1|build,measure|C|Arrange a helper and safe drop height.
salt-ice-melting|3|1|experiment,measure|K,S,H|
evaporation-surface-area|0|7|grow,measure,experiment|K,S|
crystal-growth-cooling|0|3|grow,experiment|K,X,H,D|Plan drying/cooling and adult help for hot water.
balloon-rocket-payload|2|1|build,experiment,measure|C|
wind-evaporation|0|3|experiment,measure|F,K,S,T|Multiple three-hour fan runs; allow separate sessions.
solar-panel-angle|2|2|experiment,measure|E,M,C,O|Requires clear midday sun; schedule may slip with weather.
wind-turbine-blades|5|2|build,measure|E,M,C,F|
earthquake-model-buildings|6|3|build,measure|C|Allow adhesive to dry if you use it.
soil-erosion-ground-cover|0|26|grow,build,experiment|P,C,S|Grow grass before the test and dry the collected sediment afterward.
automated-plant-watering|0|16|build,grow,measure|P,E,U|Teacher-approved microcontroller and sensors; allow time to build, program and monitor.
solar-oven-insulation|5|4|build,measure|C,K,T,O|Tests need clear sunny days; weather affects schedule.
water-wheel|6|2|build,measure|C,K|
model-house-insulation|7|3|build,measure|C,T,K|Include assembly and repeated one-hour tests.
cantilever-beam|3|1|build,measure|C|
sound-reducing-materials|3|1|build,measure|C,D|Two approved measurement devices and a quiet room.
water-storage-temperature|0|4|experiment,measure|K,T,O|Models sit overnight before each test; allow weather delays.
series-parallel-circuits|2|1|build,measure|E,M|
elephant-toothpaste-yeast|2.5|1|experiment,measure|K,X|Use only the teacher-approved 3% peroxide and required goggles.
lava-lamp-tablet|1.5|1|experiment,measure|K,X|
slime-stretch|3|1|experiment,measure|K,C,S|Check saline ingredient label and goggles.
balloon-race-car|3|1|build,measure|C,X|A hand balloon pump and long smooth approved floor are needed.
fizzy-volcano|2.5|2|build,experiment|C,K|If using paint or clay, allow drying time; tape/paper can avoid that delay.
bubble-glycerin|0|2|experiment,measure|K,X|Solutions need a full 24-hour rest.
oobleck-flow|2|1|experiment,measure|K,S,C|
shell-free-egg-osmosis|0|4|grow,experiment,measure|K,S|Allow shell removal plus soaking, and follow raw egg safety.
invisible-ink-cabbage|2|1|experiment,explore|K,C,D|Adult prepares cabbage indicator.
marker-chromatography|2.5|1|experiment,explore,measure|K,C|
dancing-raisins|0|2|experiment,measure|K|Prepare flat water 24 hours before testing.
walking-water-bridges|3|1|experiment,measure|K,C|
gummy-bear-salt|0|2|grow,experiment,measure|K,S|Allow the full soaking interval.
ice-cream-salt|3|1|experiment,measure|K,S,T,H|Requires ice and a below-freezing thermometer.
straw-rocket-fins|1.5|1|build,measure|C|Use teacher-approved testing space and a helper.
marble-coaster-loop|4|1|build,measure|C,X|Adult cuts foam pipe insulation; arrange approved space.
mini-hovercraft|3.5|1|build,measure|C,S,X|Adult prepares holes; needs a balloon pump.
crayon-water-resistance|1.5|1|experiment,measure|C,U|
crater-drop-height|1.5|1|experiment,explore,measure|P,X|Needs clean play sand, a golf ball or similar ball and goggles.
magnetic-maze|1.5|1|build,measure|C,G|
bath-bomb-fizz|0|2|build,experiment,measure|K,S,T,X|Tablets must dry overnight; use goggles.
static-butterfly|1|1|build,explore|C|
balloon-in-bottle|1|1|build,experiment|C,X|A hand pump is needed; adult prepares bottle holes.
cartesian-diver|1.5|1|build,experiment,measure|U,E,T,C|
candy-color-race|1|1|experiment,measure|K,T|
milk-color-soap|1.5|1|experiment,measure|K,U,D,T|
water-xylophone|1|1|build,measure|K,D|
straw-oboe|1.5|1|build,measure|C,D|
spinning-sprinkler|2|1|build,measure|C,K,X|Check access to a small fishing swivel.
hydraulic-lift|2.5|1|build,measure|C,U|Use needle-free syringes and teacher-approved equipment.
mini-catapult|2|1|build,measure|C|Use only specified soft pom-poms and safety goggles.
paper-helicopter|1|1|build,measure|C|
green-roof-model|3|1|build,experiment,measure|P,K,C,X|This estimate is for the standard model, not the optional plant-growth extension.
seed-dispersal-flyers|2|1|build,measure|C,F,S|
potato-osmosis|3.5|1|experiment,measure|K,S|Adult handles knife.
apple-browning|3|1|experiment,measure|K,D|Adult handles knife.
yeast-balloon|2.5|1|experiment,measure|K,S,T,C|
diy-periscope|2.5|1|build,explore,measure|C,L|
domino-chain|1.5|1|experiment,measure|X|Needs 28 identical dominoes; a stopwatch is an alternative to video.
aluminum-foil-boats|1|1|build,measure|K,S|
disappearing-coin|0.5|1|experiment,explore,measure|K,C|Arrange a helper.
plant-transpiration-bags|6.75|2|grow,experiment,measure|P,S,O|Needs a full sunny day, not just one afternoon.
magnet-cardboard-distance|0.75|1|experiment,measure|G,C|
chalk-weathering|0|4|experiment,measure|C,S|Allow samples to dry before weighing.
cup-telephone-strings|0.75|1|build,measure|C|Needs a partner and quiet 6 m test space.
sundial-shadows|6|2|build,explore,measure|C,O|Requires readings throughout a sunny day, plus compass.
ramp-friction-angle|0.75|1|experiment,measure|C|
floating-egg-salt|0.5|1|experiment,measure|K|
sunscreen-uv-beads|0.75|2|experiment,measure|X,O|Requires UV beads and sunlight; plan for changing weather.
spoon-heat-conduction|0.75|1|experiment,measure|K,T|Adult supervises hot water.
shock-absorber-clay|1|1|experiment,measure|C,S|
soil-pore-space|0.75|1|experiment,measure|P,K|
shadow-size-distance|0.5|1|experiment,explore,measure|C,L|Needs a dark room.
lung-model|2|1|build,explore,measure|C|
ocean-currents-model|3|1|build,explore,measure|K,T,H,U|Chill water and let tank settle before testing.
eye-model-lens|2|1|build,explore,measure|C,L|Needs a dark room.
tsunami-barriers|3|1|build,measure|K,P,C|
glacier-erosion|0|2|build,experiment,measure|K,P,H,C|Freeze model glaciers overnight.
heart-pump-model|2|1|build,explore,measure|C,K,D|
mars-rover-wheels|8|3|build,measure|C,E,S,P,X|Needs teacher-approved motors and adult help for assembly.
weather-station|0|17|build,grow,measure|C,T,O,D|Build instruments before 14 days of outdoor readings.
robotic-hand|6|3|build,measure|C,S|Allow extra time for adult-assisted glue and adjustment.
light-spectrometer|4|2|build,explore,measure|C,L|Arrange several actual light source types and adult cutting.
seismograph-model|5|2|build,measure|C,S,D|Needs a sturdy approved testing table.
pencil-eraser-battle|1|1|experiment,measure|C|
sticky-tape-showdown|1|1|experiment,measure|C|
pinecone-weather-mystery|0|2|grow,experiment,measure|P,C|
rubber-band-stretch-lab|0.85|1|experiment,measure|C|
sandcastle-challenge|1.5|1|build,experiment,measure|P,K,C|
celery-color-lab|5|2|grow,experiment,measure|K,C|Observations span four hours after setup, not just one short session.
homemade-salad-dressing-lab|1.5|1|experiment,measure|K|
orange-juice-challenge|1|1|experiment,measure|K,S,X|Borrow scale and manual juicer; adult handles knife.
settling-soil-showdown|0|2|experiment,measure|P,K,C|Observe for up to 24 hours.
the-tipping-point|1|1|build,measure|C|
sand-mountain-mystery|0.75|1|experiment,measure|P,C|
shopping-bag-challenge|1|1|build,measure|C|
paper-funnel-challenge|1|1|build,measure|K,C|
knot-strength-challenge|1|1|experiment,measure|C|
siphon-tube-diameter|2|1|experiment,measure|K,U|
pulley-supporting-rope|2|1|build,measure|C,Q,R|Borrow both pulleys and a calibrated spring scale from your teacher.
natural-dye-washfastness|0|3|experiment,measure|K,C|Dry the samples overnight both before and after washing.
homemade-glue-bond|0|2|build,experiment,measure|K,C|Allow the full 24-hour drying time.
bottle-water-clock-consistency|3|1|build,measure|C,K|Adult prepares caps and stable holder.
roller-diameter-force|2|1|experiment,measure|C,R|Borrow a calibrated spring scale.
weaving-thread-spacing|4|1|build,measure|C|
mechanical-motion-machine|6|2|build,explore,measure|C|Includes construction, testing, and glue curing.
hand-powered-conveyor-belt|7|3|build,measure|C|Allow time for adhesive to cure and repeated tests.
gravity-marble-sorter|6|3|build,measure|C,X|Check availability of two different marble sizes; include adhesive curing.
working-canal-lock|7|3|build,measure|C,K|Allow sealant curing if needed and test for leaks before timed trials.
`.trim().split("\n");
  const planning = Object.freeze(Object.fromEntries(rows.map(row => {
    const [id,hours,days,styles,resources,note] = row.split("|");
    return [id,Object.freeze({hours:Number(hours),days:Number(days),styles:styles.split(","),resources:resources.split(","),note})];
  })));
  const themes = [
    ["plants","Plants","Seeds, roots, growing"],
    ["motion","Forces & motion","Speed, balance, force"],
    ["chemistry","Chemistry","Mixing and reactions"],
    ["heat","Heat & energy","Temperature, insulation"],
    ["electricity","Electricity & magnetism","Circuits and fields"],
    ["engineering","Engineering & structures","Models and machines"],
    ["earth","Earth & environment","Soils, rocks, habitats"],
    ["water","Water & weather","Flow, rain, evaporation"],
    ["sound","Sound","Pitch and vibrations"],
    ["materials","Materials","Strength and properties"],
    ["light","Light & optics","Shadows, color, lenses"],
    ["biology","Biology & food science","Living things and nutrients"]
  ];
  const styles = [
    ["build","Build a model or machine","Make something that works","engineering"],
    ["experiment","Hands-on experiments","Change one thing and see what happens","chemistry"],
    ["measure","Measure and test","Compare, count, time or weigh","materials"],
    ["grow","Grow or observe over time","Watch how something changes","plants"],
    ["explore","Explore a science idea","Make a principle easier to see","light"]
  ];
  const resources = [
    ["C","Craft & reused materials","Paper, tape, cardboard, scissors, string, etc."],
    ["K","Household / kitchen items","Cups, food ingredients, water, etc."],
    ["P","Plants, soil or outdoor samples","Seeds, potting soil, sand and gravel"],
    ["S","Scale / precise measuring tools","Borrow the gram scale or guide-approved equivalent"],
    ["T","Thermometers","The guide may require a certain range or probe type"],
    ["D","Approved device or app","For required camera, frequency meter or timing tasks"],
    ["F","Fan","An accessible fan with a protective grille"],
    ["E","Low-voltage or electrical supplies","Wire, battery holder, motor or educational kit as applicable"],
    ["M","Multimeter / circuit meter","Teacher-approved voltage or current meter"],
    ["G","Classroom magnet","Teacher-approved magnet, not tiny powerful magnets"],
    ["U","Droppers, tubing or syringes","Only guide-approved needle-free equipment"],
    ["L","Light or optical equipment","Lamp, lens, mirrors, flashlight or multiple light sources"],
    ["R","Calibrated spring scale","For measuring forces, not a kitchen scale"],
    ["Q","Classroom pulleys","Fixed and movable pulleys with safe supports"],
    ["H","Refrigerator, freezer or ice","Check the project's cooling requirements"],
    ["X","Other project-specific supplies","See the required list; e.g. a toy car, UV beads or special ingredients"],
    ["O","Sunny / outdoor test site","Some investigations also depend on good weather"]
  ];
  const themesBy = Object.fromEntries(themes.map(x=>[x[0],x[1]]));
  const stylesBy = Object.fromEntries(styles.map(x=>[x[0],x[1]]));
  const resourcesBy = Object.fromEntries(resources.map(x=>[x[0],x[1]]));
  const steps = ["Interests","Project style","Budget","Time","Difficulty","Supplies"];
  const budgets = [
    ["5","Up to $5","Use what you have or buy only a few basics"],
    ["10","Up to $10","A small supplies budget"],
    ["20","Up to $20","Some additional supplies"],
    ["40","Up to $40","More materials or specialized equipment"],
    ["more","More than $40","No strict maximum selected"],
    ["any","Flexible / unsure","Show the published estimates"]
  ];
  const times = [
    ["session","One work session","Around four hours or less, including waits"],
    ["7","Several days","Up to one week"],
    ["14","One to two weeks","Up to 14 days"],
    ["35","Several weeks","Up to five weeks"],
    ["any","Flexible / unsure","Show the original time estimate"]
  ];
  const defaults = () => ({themes:[],style:"any",budget:"any",time:"any",difficulty:"any",resources:{},unavailableText:""});
  function validAnswers(a) {
    a=a&&typeof a==="object"?a:{};
    const include=(arr,key)=>arr.some(x=>x[0]===key);
    return {
      themes:Array.isArray(a.themes)?[...new Set(a.themes.filter(k=>include(themes,k)))]:[],
      style:a.style==="any"||include(styles,a.style)?a.style:"any",
      budget:include(budgets,String(a.budget))?String(a.budget):"any",
      time:include(times,String(a.time))?String(a.time):"any",
      difficulty:["Easy","Medium","Hard","any"].includes(a.difficulty)?a.difficulty:"any",
      resources:Object.fromEntries(Object.entries(a.resources&&typeof a.resources==="object"?a.resources:{}).filter(([k,v])=>include(resources,k)&&["yes","no"].includes(v))),
      unavailableText:typeof a.unavailableText==="string"?a.unavailableText.slice(0,200):""
    };
  }
  function costLabel(range) {
    if (!Array.isArray(range)||!Number.isFinite(range[0])||!Number.isFinite(range[1])) return "Not listed";
    return range[0]===range[1]?"$"+range[0]:"$"+range[0]+"–$"+range[1];
  }
  function classify(project, answers, ranges) {
    const meta=planning[project.id];
    if (!meta) return {project,score:-1000,blockers:["Planning details not yet available."],reasons:[],unknown:[],meta:null};
    const a=validAnswers(answers), range=ranges[project.id], blockers=[], reasons=[], unknown=[];
    const interest=a.themes.filter(t=>project.themes.includes(t));
    const style=a.style==="any" || meta.styles.includes(a.style);
    let score=0;
    // Strict caps, time and difficulty are gates; no "close enough" result is slipped in.
    // Preferences score meaningfully: 9 per matching topic, 8 style, 2 per known resource.
    // If constraints are absent, affordability and manageable time break ties, not fake grades.
    if(a.themes.length) {
      if(interest.length){score+=9*interest.length;reasons.push("Explores "+interest.map(t=>themesBy[t]).join(" and ")+".");}
      else blockers.push("Not in the science interests you selected.");
    }
    if(a.style!=="any") {
      if(style){score+=8;reasons.push("Includes the kind of work you chose: "+stylesBy[a.style].toLowerCase()+".");}
      else blockers.push("Uses a different project style from your choice.");
    }
    const cap=Number(a.budget);
    if(Number.isFinite(cap)&&a.budget!=="any") {
      if(!range) blockers.push("Supply cost has not been verified.");
      else if(range[1]<=cap){score+=5;reasons.push("The full estimated supply range ("+costLabel(range)+") fits your $"+cap+" limit.");}
      else if(range[0]<=cap) blockers.push("Only the low end of the estimate ("+costLabel(range)+") fits your $"+cap+" limit; confirm actual supplies and cost first.");
      else blockers.push("Estimated supplies ("+costLabel(range)+") exceed your $"+cap+" limit.");
    } else if(range) {
      // Mild affordability preference, without pretending the student set a ceiling.
      score+=Math.max(0,3-range[1]/20);
      if(a.budget==="any") reasons.push("Published supply estimate: "+costLabel(range)+".");
    }
    if(a.time==="session") {
      if(meta.days===1&&meta.hours>0&&meta.hours<=4){score+=5;reasons.push("The standard investigation can fit one session (plan up to "+meta.hours+" hours).");}
      else blockers.push("Allow "+calendarText(meta)+" rather than a single short session.");
    } else if(a.time!=="any") {
      if(meta.days<=Number(a.time)){score+=5;reasons.push("Planned calendar time fits the time you selected.");}
      else blockers.push("Allow "+calendarText(meta)+"; that exceeds your selected time.");
    } else score+=Math.max(0,2-meta.days/14);
    if(a.difficulty!=="any") {
      if(project.difficulty===a.difficulty){score+=4;reasons.push("Matches your "+a.difficulty.toLowerCase()+" challenge level.");}
      else blockers.push("The guide rates this "+project.difficulty.toLowerCase()+", not "+a.difficulty.toLowerCase()+".");
    }
    const known=meta.resources.filter(k=>a.resources[k]==="yes"), unavailable=meta.resources.filter(k=>a.resources[k]==="no");
    if(known.length){score+=Math.min(known.length,5)*2;reasons.push("You said you can access "+known.map(k=>resourcesBy[k]).join(", ")+".");}
    unavailable.forEach(k=>blockers.push("You marked "+resourcesBy[k].toLowerCase()+" as unavailable. Check the guide and ask your teacher before choosing."));
    meta.resources.filter(k=>!a.resources[k]).forEach(k=>unknown.push(resourcesBy[k]));
    // Optional exact-item unavailability is a conservative material text check, in
    // addition to curated categories. It never assumes that an unmentioned item exists.
    const noText=a.unavailableText.split(/[,;\n]/).map(s=>s.trim().toLowerCase()).filter(s=>s.length>=3);
    const materialText=project.materials.join(" | ").toLowerCase();
    noText.forEach(term=>{
      if(materialText.includes(term)) blockers.push('The materials guide mentions "'+term+'"; you said you cannot get it. Confirm any documented alternative with your teacher.');
    });
    if(!reasons.length) reasons.push("A teacher-approved project from the current catalog. Check the supplies and time before choosing.");
    return {project,meta,range,score,blockers,reasons,unknown,known,interest,style};
  }
  function calendarText(m) {
    if(m.days===1&&m.hours<=4) return "one session (up to "+m.hours+" h)";
    if(m.days===1) return "a longer session (up to "+m.hours+" h)";
    return "up to "+m.days+" days";
  }
  function rank(projects,answers,ranges) {
    const list=projects.map(p=>classify(p,answers,ranges));
    const ordered=(xs)=>xs.sort((a,b)=>b.score-a.score||((a.range||[0,999])[1]-(b.range||[0,999])[1])||a.project.title.localeCompare(b.project.title));
    const pool=ordered(list.filter(x=>!x.blockers.length));
    // Diversify close results, without changing eligibility or hiding candidates.
    const matches=[], remaining=pool.slice();
    while(remaining.length) {
      const seen=new Set(matches.slice(-4).map(x=>x.project.themes[0]));
      const first=remaining[0];
      const idx=remaining.findIndex(x=>first.score-x.score<=1.25&&!seen.has(x.project.themes[0]));
      matches.push(remaining.splice(idx<0?0:idx,1)[0]);
    }
    const near=list.filter(x=>x.blockers.length).sort((a,b)=>a.blockers.length-b.blockers.length||b.score-a.score||a.project.title.localeCompare(b.project.title));
    return {matches,near,total:list.length};
  }
  const marks = {
    plants:'<path d="M34 48V23" stroke="#2d7043" stroke-width="3"/><path d="M34 31Q17 35 16 17Q29 17 34 31M34 25Q37 9 52 12Q51 26 34 25" fill="#61ad72" stroke="#2d7043" stroke-width="1.5"/><path d="M21 43h26l-5 12H26z" fill="#c98a4b" stroke="#825b38"/><path d="M19 42h30v5H19z" fill="#ba6e42"/>',
    motion:'<path d="M9 52h50L13 22z" fill="#d2b18e" stroke="#856243" stroke-width="2"/><circle cx="32" cy="30" r="9" fill="#ecb444" stroke="#775f27" stroke-width="2"/><path d="M43 43l15 8-3-7m-4 8 7-1" fill="none" stroke="#2d7043" stroke-width="2"/>',
    chemistry:'<path d="M24 8h18v5l-4 6v9l16 24H12l16-24v-9l-4-6z" fill="#e9f4f8" stroke="#6e9ba5" stroke-width="2"/><path d="M20 41h26l7 11H13z" fill="#77caac" stroke="#2e8f6a" stroke-width="1"/><circle cx="30" cy="39" r="3" fill="#d0f2e3"/><circle cx="40" cy="45" r="2" fill="#d0f2e3"/><circle cx="35" cy="33" r="2" fill="#54ad83"/>',
    heat:'<rect x="28" y="9" width="10" height="35" rx="5" fill="#fffaf0" stroke="#8e9a98" stroke-width="2"/><circle cx="33" cy="44" r="12" fill="#e77251" stroke="#a24539" stroke-width="2"/><rect x="30" y="20" width="6" height="26" rx="3" fill="#d6513d"/><path d="M42 14h7m-7 8h4m-4 8h7m-7 8h4" stroke="#85684b" stroke-width="2"/><path d="M15 12q-8 8 0 15m5-12q-5 5 0 10" fill="none" stroke="#e7ad4f" stroke-width="2" stroke-linecap="round"/>',
    electricity:'<rect x="9" y="17" width="18" height="35" rx="4" fill="#36483d"/><rect x="14" y="12" width="8" height="5" rx="1" fill="#a7b6a8"/><rect x="9" y="17" width="18" height="10" fill="#e2bd55"/><path d="M18 12V6h31v14M18 52v4h31V42" fill="none" stroke="#b47d4f" stroke-width="2"/><circle cx="49" cy="30" r="11" fill="#ffe6a5" stroke="#c69b45" stroke-width="2"/><path d="M44 29l5 7 5-7m-8 10h6" stroke="#9c7832" fill="none" stroke-width="2"/>',
    engineering:'<path d="M8 44h52v10H8z" fill="#ae7c52"/><path d="M12 44L22 17l11 27 11-27 12 27M12 44h44M22 17h22" fill="none" stroke="#b47d48" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="17" r="4" fill="#e5c29c"/><circle cx="44" cy="17" r="4" fill="#e5c29c"/><rect x="26" y="39" width="14" height="6" rx="1" fill="#f3cc6a"/>',
    earth:'<path d="M8 26h52v28H8z" fill="#bf895a" stroke="#92633f" stroke-width="1.5"/><path d="M8 29q12 8 26 0t26 0v10H8z" fill="#886044"/><path d="M8 43q10-6 19 0t33 0v11H8z" fill="#dfbe8f"/><path d="M8 26q26-14 52 0" fill="#70ac65" stroke="#457d4b" stroke-width="2"/><circle cx="17" cy="39" r="2" fill="#efca98"/><circle cx="45" cy="48" r="2.5" fill="#a9754f"/>',
    water:'<path d="M10 21q2-10 11-9q5-10 15-6q9 0 11 10q12-2 12 8H10z" fill="#dfe9ed" stroke="#85a7ab" stroke-width="2"/><path d="M18 30l-3 8m15-9-3 8m15-9-3 8m14-7-3 8" stroke="#5098bc" stroke-width="3" stroke-linecap="round"/><path d="M8 44q8-5 16 0t16 0t20 0v10H8z" fill="#7fbad2" stroke="#4a91ac" stroke-width="2"/>',
    sound:'<rect x="9" y="20" width="21" height="27" rx="4" fill="#42594a"/><path d="M30 25l13-10v37L30 42z" fill="#8fa7ae" stroke="#344d50" stroke-width="2"/><path d="M46 25q10 7 0 14m6-20q17 13 0 26" fill="none" stroke="#4c9987" stroke-width="2.5" stroke-linecap="round"/>',
    materials:'<path d="M8 42l26-11 26 11-26 12z" fill="#bea688" stroke="#7f6851" stroke-width="1.5"/><path d="M8 35l26-11 26 11-26 12z" fill="#77a9bd" stroke="#476e86" stroke-width="1.5"/><path d="M8 28l26-11 26 11-26 12z" fill="#fae3ac" stroke="#aa8b55" stroke-width="1.5"/><path d="M18 26l15-6 15 6-15 7z" fill="#fff7dc"/>',
    light:'<path d="M6 23h13l6 14H6z" fill="#3e6956" stroke="#254835"/><path d="M25 29l27-12v33L25 36z" fill="#ffe5a1" stroke="#e9b84b" stroke-dasharray="4 3"/><ellipse cx="42" cy="33" rx="6" ry="20" fill="#d3edf2" fill-opacity=".9" stroke="#759ba2" stroke-width="2"/><path d="M44 28l12 5-12 5" stroke="#dca630" stroke-width="2" fill="none"/>',
    biology:'<g stroke="#526755" stroke-width="1.5"><path d="M21 46h33v8H14z" fill="#6b9b79"/><path d="M35 46V24q0-9 10-9h3v8q-7 0-7 6v17z" fill="#87b497"/><rect x="22" y="9" width="10" height="27" rx="3" transform="rotate(-23 27 22)" fill="#d6dfdc"/><path d="M12 38h21v5H12z" fill="#e8c57b"/></g><circle cx="23" cy="35" r="5" fill="#7fc5ca" fill-opacity=".9"/>',
    budget:'<ellipse cx="25" cy="47" rx="17" ry="6" fill="#ad7d39"/><path d="M8 39h34v8H8z" fill="#c89945"/><ellipse cx="25" cy="39" rx="17" ry="6" fill="#f2cf78" stroke="#b38d42"/><ellipse cx="44" cy="35" rx="13" ry="19" transform="rotate(22 44 35)" fill="#e1b64e" stroke="#ac7833" stroke-width="2"/><path d="M47 23l-6 23m8-18q-10-8-13 1t10 9q4 6-5 7" stroke="#ad7933" stroke-width="2" stroke-linecap="round" fill="none"/>',
    clock:'<rect x="27" y="6" width="12" height="7" rx="2" fill="#c7c5b7" stroke="#7c897e"/><circle cx="33" cy="34" r="23" fill="#f8fbf1" stroke="#386d52" stroke-width="4"/><circle cx="33" cy="34" r="17" fill="#f4edda" stroke="#b5c3af"/><path d="M33 34V20m0 14 11 6" stroke="#3c6050" stroke-width="2.5" stroke-linecap="round"/><path d="M33 14v5m0 30v5M13 34h5m30 0h5" stroke="#6f8e79" stroke-width="2"/>',
    easy:'<path d="M12 53h43v-5H12z" fill="#ab8c61"/><path d="M16 48V32h10v16" fill="#60ab75" stroke="#447854"/><path d="M30 48V21h10v27M44 48V10h10v38" stroke="#94a68e" fill="#dfe8d8" stroke-width="1.5" stroke-dasharray="3 2"/>',
    medium:'<path d="M12 53h43v-5H12z" fill="#ab8c61"/><path d="M16 48V32h10v16M30 48V21h10v27" fill="#e1b54f" stroke="#a87b32"/><path d="M44 48V10h10v38" stroke="#94a68e" fill="#dfe8d8" stroke-width="1.5" stroke-dasharray="3 2"/>',
    hard:'<path d="M12 53h43v-5H12z" fill="#ab8c61"/><path d="M16 48V32h10v16M30 48V21h10v27M44 48V10h10v38" fill="#c87558" stroke="#9d493c"/><path d="M47 6l3-4 3 4" stroke="#e2a64d" stroke-width="2" fill="none"/>',
    any:'<path d="M35 8L55 29 35 52 15 29z" fill="#efd18c" stroke="#b38945" stroke-width="2"/><circle cx="35" cy="29" r="14" fill="#fff6d6" stroke="#a88039"/><path d="M30 24q1-7 8-5t3 8q-6 3-6 8m0 6h.1" fill="none" stroke="#46745a" stroke-width="3" stroke-linecap="round"/>'
  };
  function icon(key){return '<svg viewBox="0 0 68 60" aria-hidden="true" class="wsf-icon"><ellipse cx="34" cy="54" rx="29" ry="4" fill="#20452e" opacity=".09"/>'+ (marks[key]||marks.any)+'</svg>';}
  // A purpose-designed vector vignette: tabletop project catalog, compass and instrument shelf.
  function heroArt(){return '<svg viewBox="0 0 344 132" role="img" aria-label="Discovery lab: project cards, notebook, a compass, beaker and microscope" class="wsf-hero-art"><rect x="1" y="1" width="342" height="130" rx="15" fill="#f3edda"/><path d="M14 6v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86m30-86v86" stroke="#efe3c5" stroke-width="2"/><rect x="3" y="87" width="338" height="9" fill="#578868"/><rect x="3" y="96" width="338" height="31" fill="#cb9159"/><path d="M3 99h338" stroke="#755139" stroke-width="3"/><path d="M10 111q65 6 120-2m65 7q68-8 128 0" stroke="#af7947" fill="none"/><g transform="translate(15 9) scale(.9)">'+marks.plants+'</g><g transform="translate(6 52)"><rect x="2" y="3" width="71" height="38" rx="3" fill="#f8f1de" stroke="#8a7659"/><path d="M14 3v38m11-33h37m-37 9h32m-32 9h36" stroke="#c6ad7c" stroke-width="2"/><circle cx="5" cy="13" r="3" fill="#7c9e8a"/><circle cx="5" cy="24" r="3" fill="#7c9e8a"/><circle cx="5" cy="35" r="3" fill="#7c9e8a"/></g><g transform="translate(92 19) rotate(-9 42 36)"><rect width="84" height="72" rx="7" fill="#fffcef" stroke="#b7995b" stroke-width="2"/><rect x="6" y="6" width="72" height="12" rx="4" fill="#578868"/><g transform="translate(16 16) scale(.68)">'+marks.earth+'</g><path d="M12 60h61m-61 5h39" stroke="#c8b999" stroke-width="2"/></g><g transform="translate(144 18) rotate(8 42 36)"><rect width="84" height="72" rx="7" fill="#fffcef" stroke="#b7995b" stroke-width="2"/><rect x="6" y="6" width="72" height="12" rx="4" fill="#578868"/><g transform="translate(16 16) scale(.68)">'+marks.chemistry+'</g><path d="M12 60h61m-61 5h39" stroke="#c8b999" stroke-width="2"/></g><g transform="translate(209 59)"><circle cx="30" cy="31" r="26" fill="#b78f43" stroke="#725933" stroke-width="2"/><circle cx="30" cy="31" r="21" fill="#fff8df" stroke="#d8bf85"/><g class="wsf-needle"><path d="M30 15l5 17-5 15-5-15z" fill="#92b3a1" stroke="#47775a"/><path d="M30 15l5 17h-10z" fill="#b95849"/></g><circle cx="30" cy="31" r="2" fill="#6a623f"/><path d="M30 12v5m0 31v4M11 31h5m28 0h5" stroke="#96865a"/></g><g transform="translate(266 36) scale(1.05)">'+marks.biology+'</g><path d="M11 104h21m237 11h44" stroke="#f0bb80" stroke-width="2" stroke-linecap="round"/></svg>';}
  const normalizeSaved=s=>{
    s=s&&typeof s==="object"?s:{};
    const validIds=(v,max)=>Array.isArray(v)?[...new Set(v.filter(id=>typeof id==="string"&&Object.hasOwn(planning,id)))].slice(0,max):[];
    return {answers:validAnswers(s.answers),step:Number.isInteger(s.step)&&s.step>=0&&s.step<=5?s.step:0,finished:!!s.finished,offset:Number.isInteger(s.offset)&&s.offset>=0&&s.offset<=125?s.offset:0,shortlist:validIds(s.shortlist,125),compare:validIds(s.compare,3),showSaved:!!s.showSaved,showResourceMore:!!s.showResourceMore};
  };
  function render(ctx) {
    const e=ctx.escape, state=ctx.state, sanitized=normalizeSaved(state);
    Object.assign(state,sanitized);
    const persist=()=>ctx.save(), data=()=>rank(ctx.projects,state.answers,ctx.budgets);
    const isIn=(arr,k)=>arr.includes(k);
    const press=(bool)=>bool?' aria-pressed="true"':' aria-pressed="false"';
    const option=(key,label,description,graphic,selected)=>'<button type="button" class="wsf-choice'+(selected?' is-chosen':'')+'" data-choice="'+e(key)+'"'+press(selected)+'>'+icon(graphic)+'<span><strong>'+e(label)+'</strong><small>'+e(description)+'</small></span><i aria-hidden="true" class="wsf-check">'+(selected?'✓':'')+'</i></button>';
    const questionHeads=["Which science topics interest you?","What kind of project do you enjoy?","What can you spend on supplies?","How much time do you have?","How challenging should it be?","What supplies could you use?"];
    const questionNotes=["Choose any topics you like. Leave all blank if you aren't sure.","Choose the type of hands-on work that sounds most fun.","This is a rough ceiling, not a purchase or an official requirement. Estimates assume some common tools can be reused or borrowed; board, printing, tax and shipping are not included.","Choose how much calendar time you can allow for the investigation, not just your active work time.","A harder investigation is not automatically a better grade. Choose a project you can do carefully and safely.","Optional. Mark resources you can access or cannot obtain. Unanswered items stay unknown. Check exact supplies in the original project guide."];
    function quizHTML(){
      const a=state.answers, n=state.step;
      let content="";
      if(n===0) content=themes.map(([k,t,d])=>option(k,t,d,k,isIn(a.themes,k))).join("")+option("any","Not sure yet","Show all fields of science","any",!a.themes.length);
      if(n===1) content=styles.map(([k,t,d,g])=>option(k,t,d,g,a.style===k)).join("")+option("any","I'm undecided","Show a mix of project styles","any",a.style==="any");
      if(n===2) content=budgets.map(([k,t,d])=>option(k,t,d,k==="any"?"any":"budget",a.budget===k)).join("");
      if(n===3) content=times.map(([k,t,d])=>option(k,t,d,k==="any"?"any":"clock",a.time===k)).join("");
      if(n===4) content=[["Easy","Easy","A straightforward investigation","easy"],["Medium","Medium","A little more setup and testing","medium"],["Hard","Hard","An involved build or experiment","hard"],["any","Any difficulty","Recommend all challenge levels","any"]].map(([k,t,d,g])=>option(k,t,d,g,a.difficulty===k)).join("");
      if(n===5) {
        const core=["C","K","P","S","T","D"];
        // Keep the common resource questions short. Reveal the most relevant specialized
        // items from the student's project pool, and keep all other items optional.
        const unfiltered=rank(ctx.projects,{...a,resources:{},unavailableText:""},ctx.budgets).matches;
        const pool=unfiltered.length?unfiltered:ctx.projects.map(project=>({project,meta:planning[project.id]}));
        const counts=Object.fromEntries(resources.map(([k])=>[k,pool.filter(p=>p.meta?.resources.includes(k)).length]));
        const extra=resources.filter(([k])=>!core.includes(k)).sort((a,b)=>counts[b[0]]-counts[a[0]]).slice(0,2).filter(([k])=>counts[k]>0).map(([k])=>k);
        const visible=new Set([...core,...extra]);
        const resourceCard=([k,t,d])=>'<div class="wsf-resource"><div><strong>'+e(t)+'</strong><small>'+e(d)+'</small></div><div class="wsf-toggle" role="group" aria-label="'+e(t)+'"><button type="button" data-resource="'+k+'" data-value="yes"'+press(a.resources[k]==="yes")+'>Can access</button><button type="button" data-resource="'+k+'" data-value="no"'+press(a.resources[k]==="no")+'>Can’t get</button></div></div>';
        content='<div class="wsf-resource-help"><b>Can access</b> = have it or know you can borrow it. <b>Can’t get</b> = rule projects out if they need it. Not sure? Leave it blank. Common reusable tools can often be borrowed, but ask first.</div><div class="wsf-resource-grid">'+resources.filter(([k])=>visible.has(k)).map(resourceCard).join("")+'</div><details class="wsf-more-resources"'+(state.showResourceMore?' open':'')+'><summary>More equipment and locations (optional)</summary><div class="wsf-resource-grid">'+resources.filter(([k])=>!visible.has(k)).map(resourceCard).join("")+'</div></details><label class="wsf-extra" for="wsf-unavailable">Any specific required items you cannot get? (Optional, e.g., turmeric, UV beads)<input id="wsf-unavailable" type="text" maxlength="200" value="'+e(a.unavailableText)+'" placeholder="Separate items with commas" autocomplete="off"><small>We also check exact words against the materials lists, including alternatives mentioned in the guide.</small></label>';
      }
      return '<section class="wsf-quiz"><header class="wsf-quiz-head"><div><div class="wsf-step-label">Step '+(n+1)+' of 6 · '+steps[n]+'</div><h2 id="wsf-heading" tabindex="-1">'+questionHeads[n]+'</h2><p>'+questionNotes[n]+'</p></div>'+(n===0?heroArt():'')+'</header><div class="'+(n===5?'wsf-resource-wrap':'wsf-grid')+'">'+content+'</div><div class="wsf-actions"><button type="button" class="wsf-btn secondary" data-action="back"'+(n===0?' disabled':'')+'>← Back</button><div class="wsf-rightactions"><button type="button" class="wsf-btn ghost" data-action="skip">Skip / not sure</button><button type="button" class="wsf-btn primary" data-action="next">'+(n===5?'Find my projects →':'Next →')+'</button></div></div></section>';
    }
    function tags(item) {
      const p=item.project;
      return '<div class="wsf-metrics"><span class="wsf-difficulty '+e(p.difficulty.toLowerCase())+'">'+e(p.difficulty)+'</span><span class="wsf-cost">'+e(costLabel(item.range))+'</span><span class="wsf-calendar">'+e(item.meta?calendarText(item.meta):"Check time")+'</span></div>';
    }
    function card(item,near=false) {
      const p=item.project;
      const reason=near?item.blockers:item.reasons;
      const label=near?"Why this doesn't fit":"Why this fits you";
      return '<article class="wsf-result-card'+(near?' near':'')+'"><div class="wsf-project-art pc-art">'+ctx.art(p)+'</div><div class="wsf-result-body">'+tags(item)+'<h3>'+e(p.title)+'</h3><p class="wsf-summary">'+e(p.summary)+'</p><dl class="wsf-facts"><div><dt>Hands-on work</dt><dd>'+e(p.time.active)+'</dd></div><div><dt>Waiting / growing</dt><dd>'+e(p.time.waiting)+'</dd></div></dl><p class="wsf-supplies"><b>Key supplies:</b> '+e(p.supplies)+'</p>'+(item.meta&&item.meta.note?'<p class="wsf-caveat">'+e(item.meta.note)+'</p>':'')+'<div class="wsf-why"><strong>'+label+'</strong><ul>'+reason.slice(0,3).map(r=>'<li>'+e(r)+'</li>').join("")+'</ul>'+(reason.length>3?'<details class="wsf-more-reasons"><summary>'+e(near?'Other mismatches':'More match details')+'</summary><ul>'+reason.slice(3).map(r=>'<li>'+e(r)+'</li>').join("")+'</ul></details>':'')+'</div>'+(item.unknown.length?'<details class="wsf-verify"><summary>Resources to confirm ('+item.unknown.length+')</summary><p>'+e(item.unknown.join(" · "))+'</p><small>Not confirmed; read the exact quantities, alternatives and safety notes in the guide.</small></details>':'')+'<div class="wsf-card-actions"><a class="wsf-btn primary" href="project-center.html#project-'+encodeURIComponent(p.id)+'">View full project →</a><button class="wsf-btn secondary" type="button" data-action="compare" data-id="'+e(p.id)+'"'+press(isIn(state.compare,p.id))+'>'+(isIn(state.compare,p.id)?'✓ Comparing':'Compare')+'</button><button type="button" class="wsf-btn secondary wsf-shortlist" data-action="favorite" data-id="'+e(p.id)+'"'+press(isIn(state.shortlist,p.id))+'>'+(isIn(state.shortlist,p.id)?'★ Saved':'☆ Save')+'</button></div><details class="wsf-tool-links"><summary>Open a project tool</summary><div><button type="button" data-tool="data" data-id="'+e(p.id)+'">Data & graph studio</button><button type="button" data-tool="rescue" data-id="'+e(p.id)+'">Rescue station</button><button type="button" data-tool="research" data-id="'+e(p.id)+'">Research & writing</button><a href="board-studio.html?project='+encodeURIComponent(p.id)+'&amp;from=project">Board Studio</a></div></details></div></article>';
    }
    function compareHTML() {
      const picks=state.compare.map(id=>ctx.projects.find(p=>p.id===id)).filter(Boolean);
      if(!picks.length) return '<section class="wsf-compare-empty"><h3>Compare your favorites</h3><p>Select Compare on up to three project cards to line up costs, time, difficulty and supplies.</p></section>';
      const lines=[
        ["Difficulty",p=>p.difficulty],
        ["Supply estimate",p=>costLabel(ctx.budgets[p.id])],
        ["Hands-on work",p=>p.time.active],
        ["Waiting / growing",p=>p.time.waiting],
        ["Calendar plan",p=>calendarText(planning[p.id])],
        ["Key supplies",p=>p.supplies],
        ["Schedule note",p=>planning[p.id].note||"See the guide for exact procedure and safety."]
      ];
      return '<section class="wsf-compare"><header><div><h3>Compare '+picks.length+' of 3</h3><p>'+ (picks.length<2?'Pick one more project to compare.':'Use the same facts for each project.')+'</p></div><button type="button" class="wsf-btn ghost" data-action="clearcompare">Clear comparison</button></header><div class="wsf-compare-grid" role="table" aria-label="Project comparison" style="--wsf-picks:'+picks.length+'"><div class="wsf-compare-row wsf-compare-titles" role="row"><span class="wsf-compare-label" role="columnheader">Project</span>'+picks.map(p=>'<div role="columnheader"><a href="project-center.html#project-'+encodeURIComponent(p.id)+'">'+e(p.title)+'</a><button type="button" data-action="compare" data-id="'+e(p.id)+'" aria-label="Remove '+e(p.title)+' from comparison">Remove</button></div>').join("")+'</div>'+lines.map(([title,get])=>'<div class="wsf-compare-row" role="row"><span class="wsf-compare-label" role="rowheader">'+e(title)+'</span>'+picks.map(p=>'<div role="cell">'+e(get(p))+'</div>').join("")+'</div>').join("")+'</div></section>';
    }
    function shortlistHTML() {
      const picks=state.shortlist.map(id=>ctx.projects.find(p=>p.id===id)).filter(Boolean);
      return '<details class="wsf-saved"'+(picks.length&&state.showSaved?' open':'')+'><summary>My shortlist ('+picks.length+')</summary>'+(picks.length?'<ul>'+picks.map(p=>'<li><a href="project-center.html#project-'+encodeURIComponent(p.id)+'">'+e(p.title)+'</a> <span>'+e(costLabel(ctx.budgets[p.id]))+'</span><button type="button" data-action="compare" data-id="'+e(p.id)+'"'+press(isIn(state.compare,p.id))+'>'+(isIn(state.compare,p.id)?'Comparing':'Compare')+'</button><button type="button" data-action="favorite" data-id="'+e(p.id)+'" aria-label="Remove '+e(p.title)+' from shortlist">Remove</button></li>').join("")+'</ul>':'<p>Save projects you want to talk over with your teacher or family.</p>')+'</details>';
    }
    function answersHTML(){
      const a=state.answers;
      const choices=[a.themes.length?a.themes.map(k=>themesBy[k]).join(", "):"Any topic",a.style==="any"?"Any kind":stylesBy[a.style],budgets.find(x=>x[0]===a.budget)[1],times.find(x=>x[0]===a.time)[1],a.difficulty==="any"?"Any difficulty":a.difficulty,Object.keys(a.resources).length+" resource answers"];
      return '<div class="wsf-answer-summary" aria-label="Your quiz answers">'+choices.map((v,i)=>'<button type="button" data-editstep="'+i+'"><span>'+steps[i]+'</span><b>'+e(v)+'</b><small>Change</small></button>').join("")+'</div>';
    }
    function resultsHTML(){
      const r=data();if(state.offset>=r.matches.length)state.offset=0;
      const page=r.matches.slice(state.offset,state.offset+5);
      return '<section class="wsf-results"><header class="wsf-results-head"><div><div class="wsf-step-label">Discovery complete · '+r.total+' projects checked</div><h2 id="wsf-heading" tabindex="-1">'+(page.length?(r.matches.length===1?'Your project match':'Your personalized matches'):'No exact match yet')+'</h2><p>'+ (page.length?'We found '+r.matches.length+' project'+(r.matches.length===1?'':'s')+' consistent with the answers you gave. Check each guide to confirm supplies and timing.':'None of the approved projects meet every preference and constraint you gave. You can change an answer or review clearly labeled near matches.')+'</p></div><button class="wsf-btn secondary" type="button" data-action="retake">Retake quiz</button></header>'+answersHTML()+shortlistHTML()+compareHTML()+(page.length?'<div class="wsf-results-intro"><p><b>Showing '+(state.offset+1)+'–'+Math.min(state.offset+5,r.matches.length)+' of '+r.matches.length+'</b> consistent matches</p><small>Ranked by matching topics and project style, confirmed resources, and stated constraints. Costs are estimates; no score predicts grades.</small></div><div class="wsf-results-grid">'+page.map(x=>card(x)).join("")+'</div><nav class="wsf-page-actions" aria-label="Result pages"><button type="button" class="wsf-btn secondary" data-action="previouspage"'+(state.offset===0?' disabled':'')+'>← Previous matches</button><button type="button" class="wsf-btn secondary" data-action="nextpage"'+(state.offset+5>=r.matches.length?' disabled':'')+'>More matches →</button></nav>':'<div class="wsf-none"><svg viewBox="0 0 68 60" class="wsf-icon" aria-hidden="true">'+marks.any+'</svg><div><h3>Try changing just one answer</h3><p>Start with interest, difficulty or style. Never choose a project you cannot safely afford, complete or get supplies for.</p></div></div>')+(r.near.length?'<details class="wsf-near"'+(page.length?'':' open')+'><summary>Nearby ideas that do not meet all your answers</summary><p>These projects are <strong>not exact matches</strong>. They may need more time, a higher budget, different interests or an unavailable supply. Read the reason on each card and intentionally revise only constraints you truly can change.</p><div class="wsf-results-grid">'+r.near.slice(0,3).map(x=>card(x,true)).join("")+'</div></details>':'')+'<aside class="wsf-reminder"><b>Teacher approval still matters.</b> Pick only from the existing Science Project Center. The project-choice milestone on the current roadmap is January 22. This tool helps you plan; it does not approve a choice.</aside></section>';
    }
    function draw(focus=false,key=null) {
      const progress=state.finished?6:state.step+1;
      ctx.root.innerHTML='<div class="ws-finder"><div class="wsf-progress-wrap"><div class="wsf-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="6" aria-valuenow="'+progress+'"><div style="width:'+100*progress/6+'%"></div></div><div class="wsf-stepnav" aria-label="Quiz steps">'+steps.map((s,i)=>'<button type="button" data-editstep="'+i+'" class="'+(state.finished||i<state.step?'done':i===state.step?'current':'')+'"'+(!state.finished&&i>state.step?' disabled':'')+(i===state.step&&!state.finished?' aria-current="step"':'')+'><span>'+(state.finished||i<state.step?'✓':i+1)+'</span><small>'+s+'</small></button>').join("")+'</div></div>'+(state.finished?resultsHTML():quizHTML())+'</div>';
      const wrap=ctx.root.querySelector(".ws-finder");
      wrap.addEventListener("click",onClick);
      const saved=wrap.querySelector(".wsf-saved");if(saved)saved.addEventListener("toggle",()=>{state.showSaved=saved.open;persist();});
      const more=wrap.querySelector(".wsf-more-resources");if(more)more.addEventListener("toggle",()=>{state.showResourceMore=more.open;persist();});
      wrap.addEventListener("input",evt=>{if(evt.target.id==="wsf-unavailable"){state.answers.unavailableText=evt.target.value.slice(0,200);persist();}});
      if(focus) {
        const heading=wrap.querySelector("#wsf-heading");
        if(heading){heading.focus({preventScroll:true});heading.scrollIntoView({block:"nearest"});}
      } else if(key) {
        const target=Array.from(wrap.querySelectorAll("button")).find(b=>b.dataset.choice===key.choice&&key.choice!==undefined || b.dataset.resource===key.resource&&b.dataset.value===key.value&&key.resource!==undefined || b.dataset.action===key.action&&b.dataset.id===key.id&&key.action!==undefined);
        if(target)target.focus({preventScroll:true});
      }
    }
    function onClick(evt) {
      const button=evt.target.closest("button");if(!button||button.disabled)return;
      const d=button.dataset;
      if(d.choice!==undefined) {
        const a=state.answers, k=d.choice;
        if(state.step===0){a.themes=k==="any"?[]:isIn(a.themes,k)?a.themes.filter(t=>t!==k):[...a.themes,k];}
        if(state.step===1)a.style=k;
        if(state.step===2)a.budget=k;
        if(state.step===3)a.time=k;
        if(state.step===4)a.difficulty=k;
        persist();draw(false,{choice:k});return;
      }
      if(d.resource){
        const r=state.answers.resources;
        if(r[d.resource]===d.value) delete r[d.resource]; else r[d.resource]=d.value;
        persist();draw(false,{resource:d.resource,value:d.value});return;
      }
      if(d.editstep!==undefined) {state.finished=false;state.step=Number(d.editstep);state.offset=0;persist();draw(true);return;}
      if(d.tool&&d.id){ctx.go(d.tool,d.id);return;}
      if(d.action==="retake"){state.finished=false;state.offset=0;state.step=0;persist();draw(true);return;}
      if(d.action==="skip"){
        const a=state.answers, n=state.step;
        if(n===0)a.themes=[];
        if(n===1)a.style="any";if(n===2)a.budget="any";if(n===3)a.time="any";if(n===4)a.difficulty="any";
        if(n===5){a.resources={};a.unavailableText="";}
      }
      if(d.action==="next"||d.action==="skip"){
        if(state.step===5){state.finished=true;state.offset=0;}else state.step++;
        persist();draw(true);return;
      }
      if(d.action==="back"){state.step=Math.max(0,state.step-1);persist();draw(true);return;}
      if(d.action==="favorite"&&planning[d.id]) {
        const saved=isIn(state.shortlist,d.id);
        state.shortlist=saved?state.shortlist.filter(id=>id!==d.id):[...state.shortlist,d.id];
        persist();ctx.notify(saved?"Removed from shortlist.":"Saved to your shortlist.");
        draw(false,{action:"favorite",id:d.id});return;
      }
      if(d.action==="compare"&&planning[d.id]) {
        const selected=isIn(state.compare,d.id);
        if(!selected&&state.compare.length===3){ctx.notify("Compare up to three projects. Remove one first.");return;}
        state.compare=selected?state.compare.filter(id=>id!==d.id):[...state.compare,d.id];
        persist();ctx.notify(selected?"Removed from comparison.":"Added to comparison.");
        draw(false,{action:"compare",id:d.id});return;
      }
      if(d.action==="clearcompare"){state.compare=[];persist();draw(true);return;}
      if(d.action==="nextpage"){state.offset+=5;persist();draw(true);return;}
      if(d.action==="previouspage"){state.offset=Math.max(0,state.offset-5);persist();draw(true);}
    }
    draw();
  }
  const api={render,validateState:normalizeSaved,planning,rank,classify,validAnswers,defaults,calendarText,resourceKeys:resources.map(x=>x[0]),themeKeys:themes.map(x=>x[0])};
  Workshop.tools.finder=api;
})();
