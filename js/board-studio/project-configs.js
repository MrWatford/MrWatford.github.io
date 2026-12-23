/* =========================================================
   Science Fair Board Studio — per-project board configs
   One entry for each project in js/project-center-data.js (same ids, same order).

     template      best board template id (see BUILD-SPEC.md)
     altTemplates  two more templates that also fit
     palette       name + primary/secondary/accent/paper/ink colors (#rrggbb)
     motif         a few words describing the visual theme
     art           4–6 illustration ids from art-a/art-b/art-c, most specific first
     photos        ideas for photos of the student's OWN setup and process
     graphs        graph ideas; the first one is the recommended graph
     vocab         research words for Background Research
     tips          short coaching for each board section (never answers)

   Check with:  node tools/check-board-configs.mjs
   ========================================================= */

export const PROJECT_CONFIGS = {
  "paper-towel-absorbency": {
    template: "lab-notebook",
    altTemplates: ["classic", "minimalist"],
    palette: { name: "Fresh Absorbent Blue", primary: "#2f6fc4", secondary: "#9cc7ef", accent: "#f5c431", paper: "#f6fafe", ink: "#1b2a3a" },
    motif: "water drops soaking into paper fibers",
    art: ["water-drop", "kitchen-scale", "capillary-celery", "ruler", "lab-notebook"],
    photos: [
      "Your labeled paper towel squares laid out side by side before soaking",
      "A dry square sitting on the kitchen scale with the reading visible",
      "Hands lowering a square into the shallow dish of water",
      "A wet square dripping over the dish during the timed drip",
      "Your data table on a clipboard next to the scale"
    ],
    graphs: [
      { kind: "bar", why: "Towel type is a category, so one bar per type shows the average grams of water held." },
      { kind: "table", why: "A table keeps every trial's dry mass, wet mass, and water absorbed in one place." }
    ],
    vocab: ["absorbency", "fibers", "capillary action", "ply", "mass"],
    tips: {
      question: "Name the towel types you compared and say why choosing a better towel matters at home.",
      background: "Look up how paper towels are made and what plies and textures are, then explain capillary action in your own words.",
      hypothesis: "Use If... then... because and name one towel type; base the because on what you learned about plies or texture.",
      variables: "Towel type is what you changed; grams of water absorbed is what you measured. List square size, soak time, and drip time as controls.",
      materials: "List each towel by a code letter instead of a brand name, and say the size of the squares (cm).",
      procedure: "Number every step, including how long each square soaked and dripped, so someone else could repeat it exactly.",
      data: "Show dry mass, wet mass, and water absorbed (g) for every trial, then an averages table by towel type.",
      graph: "Put towel type on the x-axis and average water absorbed (g) on the y-axis, and give the graph a title.",
      pictures: "Show the squares, the scale reading, and the soaking step; add a short caption under each photo.",
      conclusion: "Compare the averages you measured to your hypothesis, mention any trial that seemed off, and suggest one improvement.",
      sources: "List at least three sources, such as a book on materials, a science website, and a manufacturer fact sheet."
    }
  },
  "paper-airplane-wing-width": {
    template: "modern-research",
    altTemplates: ["engineering-blueprint", "bold-colorful"],
    palette: { name: "Sky Glide", primary: "#3b82c4", secondary: "#bfe0f7", accent: "#f08a3c", paper: "#f7fbff", ink: "#16283b" },
    motif: "folded paper planes gliding across a blue sky",
    art: ["paper-airplane", "wing-airflow", "ruler", "force-arrows", "clipboard-data"],
    photos: [
      "Your set of planes lined up by wing width, each with its width label",
      "A ruler measuring one wing from the center fold to the edge",
      "The tape launch line and tape measure stretched down the hallway",
      "A partner placing a sticky note at a landing spot",
      "A close-up of your folding steps on one plane"
    ],
    graphs: [
      { kind: "line", why: "Wing width is a number, so a line shows how average distance changes as width changes." },
      { kind: "scatter", why: "Plotting every throw as a dot shows how spread out the flights were." },
      { kind: "bar", why: "A bar per wing width is a simple backup if you tested only a few widths." }
    ],
    vocab: ["lift", "drag", "thrust", "gravity", "wingspan", "aerodynamics"],
    tips: {
      question: "State the one thing you changed (wing width in cm) and the one thing you measured (flight distance in m).",
      background: "Research the four forces of flight and how wing size relates to lift and drag.",
      hypothesis: "Write an If... then... because sentence about wing width and distance, using a reason from your research.",
      variables: "Wing width is independent, distance in meters is dependent. Controls include paper type, the thrower, and launch angle.",
      materials: "Include paper type and size, the tape measure length, and how you marked the launch line.",
      procedure: "Explain how you folded each plane the same way and how the same person threw every plane.",
      data: "Record all five throws for each width and the average in meters.",
      graph: "Put wing width (cm) on the x-axis and average distance (m) on the y-axis, with units on both.",
      pictures: "Include a labeled diagram of one plane showing where you measured the wing width.",
      conclusion: "Describe the pattern your averages show, whether it matched your hypothesis, and what might have changed the throws.",
      sources: "Cite sources on flight forces, such as an aviation museum site or a physics book."
    }
  },
  "light-seedling-growth": {
    template: "nature-botany",
    altTemplates: ["lab-notebook", "classic"],
    palette: { name: "Sprout Sunrise", primary: "#3f8f4a", secondary: "#cfe8b9", accent: "#f2b630", paper: "#fbfdf4", ink: "#1f3320" },
    motif: "young sprouts reaching toward lamp light",
    art: ["sunlight-plant", "seedling-pot", "plant-life-cycle", "ruler", "lab-notebook"],
    photos: [
      "All nine pots labeled by light group on Day 0",
      "The lamp setup and the cardboard cover box you used for dark hours",
      "Measuring one seedling's height with a millimeter ruler",
      "Your leaf color chart (1–4) next to a plant",
      "Your growth log open on a measuring day"
    ],
    graphs: [
      { kind: "line", why: "Height changes over days, so one line per light group shows growth over time." },
      { kind: "bar", why: "A bar graph of final average leaf count compares the light groups on the last day." }
    ],
    vocab: ["photosynthesis", "chlorophyll", "germination", "photoperiod", "seedling"],
    tips: {
      question: "Say which light durations you tested (hours per day) and which growth measurements you tracked.",
      background: "Read about photosynthesis and how plants use light, and define photoperiod in your own words.",
      hypothesis: "Name one light group and one measurement in an If... then... because statement backed by your research.",
      variables: "Hours of light is independent; height (mm), leaf count, and leaf color are dependent. List soil, water, and seed type as controls.",
      materials: "Give the seed variety, pot size, and the kind of lamp you used.",
      procedure: "Explain exactly how you timed the light hours and covered the plants for the rest of each day.",
      data: "Use the height table for Days 0 to 14 and the final-day table for leaves and color.",
      graph: "Put day on the x-axis and average height (mm) on the y-axis, with a separate colored line for each light group and a key.",
      pictures: "Take photos from the same spot and angle each measuring day so the series is easy to compare.",
      conclusion: "Describe how the groups compared in your measurements and whether that fits your hypothesis.",
      sources: "Use a gardening extension office page or a botany book along with one more reliable source."
    }
  },
  "water-seed-germination": {
    template: "nature-botany",
    altTemplates: ["lab-notebook", "minimalist"],
    palette: { name: "Damp Sprout Green", primary: "#4a9a5b", secondary: "#d6ecd0", accent: "#5aa7d6", paper: "#f8fcf6", ink: "#1d3123" },
    motif: "seeds sprouting in damp paper towels",
    art: ["seed-types", "water-drop", "seedling-pot", "magnifying-glass", "measuring-cup"],
    photos: [
      "Your five labeled zip-top bags with seeds on the paper towels",
      "Measuring water into a bag with a spoon or cup",
      "A magnifying glass over a seed while you check for a root",
      "Your daily count chart taped near the bags"
    ],
    graphs: [
      { kind: "bar", why: "One bar per water amount compares the final germination percentage." },
      { kind: "line", why: "A line per water amount shows how many seeds sprouted each day." }
    ],
    vocab: ["germination", "seed coat", "radicle", "dormancy", "imbibition"],
    tips: {
      question: "List the water amounts you used (mL) and what counted as a sprouted seed.",
      background: "Research what a seed needs to germinate and what the radicle is.",
      hypothesis: "Write an If... then... because statement about water amount and germination percentage using your research.",
      variables: "Water added (mL) is independent; germination % is dependent. Controls: seed type, towel brand, bag size, and location.",
      materials: "Give the seed variety, the number of seeds per bag, and how you measured the water.",
      procedure: "Describe how you placed the seeds and checked each bag at the same time every day.",
      data: "Count sprouted seeds each day for 7 days, then calculate germination % for each water amount.",
      graph: "Put water amount (mL) on the x-axis and germination % on the y-axis, from 0 to 100.",
      pictures: "Photograph the bags on Day 1 and later days from the same position.",
      conclusion: "Explain what your percentages show about water and germination and whether your hypothesis was supported.",
      sources: "Cite a seed packet instructions sheet, a gardening extension page, and one science reference."
    }
  },
  "ramp-height-toy-car": {
    template: "engineering-blueprint",
    altTemplates: ["modern-research", "bold-colorful"],
    palette: { name: "Racetrack Red", primary: "#c6362c", secondary: "#f4c9c3", accent: "#2f6fc4", paper: "#fdf8f6", ink: "#2a1a18" },
    motif: "a toy car rolling off a ramp with speed lines",
    art: ["toy-car-ramp", "ramp-incline", "force-arrows", "ruler", "stopwatch"],
    photos: [
      "Your ramp propped on books with the height marked",
      "Measuring ramp height from the floor to the top with a meter stick",
      "The car at the starting line held in place",
      "A tape mark where the car stopped and the tape measure laid out"
    ],
    graphs: [
      { kind: "line", why: "Ramp height is a number, so a line shows how average distance changes with height." },
      { kind: "scatter", why: "Each run as a dot shows how consistent the runs were." }
    ],
    vocab: ["potential energy", "kinetic energy", "gravity", "friction", "incline"],
    tips: {
      question: "Name the ramp heights (cm) you tested and the distance you measured after the ramp.",
      background: "Research how height relates to potential energy and how friction slows a rolling car.",
      hypothesis: "Write an If... then... because sentence linking ramp height and distance, with a reason from your research.",
      variables: "Ramp height (cm) is independent; distance traveled (cm) is dependent. Controls: same car, same ramp board, same floor, no pushing.",
      materials: "Describe the ramp board size and the floor surface.",
      procedure: "Explain how you released the car the same way every time and where you measured from.",
      data: "Record five runs per height and an average in cm.",
      graph: "Put ramp height (cm) on the x-axis and average distance (cm) on the y-axis.",
      pictures: "Add a labeled side-view diagram showing ramp height and where distance was measured.",
      conclusion: "Describe the pattern in your averages and whether it supports your hypothesis; mention any odd runs.",
      sources: "Use a physics site on energy, a textbook, and one more reliable source."
    }
  },
  "ice-cube-insulation": {
    template: "classic",
    altTemplates: ["lab-notebook", "minimalist"],
    palette: { name: "Frosty Wrap", primary: "#4fa3c7", secondary: "#d4eef7", accent: "#e0703a", paper: "#f5fbfd", ink: "#14303c" },
    motif: "ice cubes bundled in cozy wraps",
    art: ["ice-cube", "melting-ice", "insulated-cup", "measuring-cup", "stopwatch"],
    photos: [
      "Your five cups, each wrapped in a different material and labeled",
      "Weighing ice on the kitchen scale so each cup starts the same",
      "Pouring meltwater into a measuring cup while a fork holds back ice",
      "The timer set at the start of the 60 minutes"
    ],
    graphs: [
      { kind: "bar", why: "Wrapping materials are categories, so bars compare average meltwater (mL)." },
      { kind: "table", why: "A table shows all three trials for each wrapping." }
    ],
    vocab: ["insulator", "conductor", "heat transfer", "melting point", "thermal energy"],
    tips: {
      question: "List the wrapping materials and say you measured meltwater after 60 minutes.",
      background: "Research how heat moves from warm air into ice and what makes a material a good insulator.",
      hypothesis: "Pick one material for an If... then... because statement and give a reason from your research.",
      variables: "Wrapping material is independent; meltwater (mL) is dependent. Controls: ice mass, cup type, room, and time.",
      materials: "List every wrapping material and how many layers you used.",
      procedure: "Explain how you made sure each cup had the same mass of ice and how you poured off meltwater.",
      data: "Record meltwater (mL) for three trials per wrapping and average them.",
      graph: "Put wrapping material on the x-axis and average meltwater (mL) on the y-axis.",
      pictures: "Show each wrapped cup and the measuring step.",
      conclusion: "Compare your measured meltwater amounts with your hypothesis and suggest a way to improve the test.",
      sources: "Cite an energy or physics site on insulation and a reference on heat transfer."
    }
  },
  "water-temperature-dissolving": {
    template: "chemistry-lab",
    altTemplates: ["lab-notebook", "classic"],
    palette: { name: "Sugar Swirl", primary: "#8a5cc2", secondary: "#e4d6f5", accent: "#f4a259", paper: "#fbf8ff", ink: "#261c34" },
    motif: "sugar grains swirling into clear water",
    art: ["dissolving-cup", "thermometer", "molecule", "stopwatch", "measuring-cup"],
    photos: [
      "Three labeled cups of cool, room, and warm water",
      "A thermometer reading in one cup before you add sugar",
      "Pouring a level tablespoon of sugar into a cup",
      "Stirring while a partner runs the stopwatch"
    ],
    graphs: [
      { kind: "line", why: "Temperature is a number, so a line shows how dissolving time changes as temperature changes." },
      { kind: "scatter", why: "Plotting each trial shows how close your repeated times were." }
    ],
    vocab: ["solute", "solvent", "solution", "dissolve", "molecules", "kinetic energy"],
    tips: {
      question: "Say which water temperatures you tested (°C) and that you timed dissolving in seconds.",
      background: "Research what dissolving means and how water molecules move at different temperatures.",
      hypothesis: "Write an If... then... because sentence about water temperature and dissolving time using your research.",
      variables: "Water temperature is independent; dissolving time (s) is dependent. Controls: sugar amount, water volume, cup type, stirring.",
      materials: "Note the water volume and how you got cool, room, and warm water safely (no stove needed).",
      procedure: "Describe how you stirred the same way each time and how you decided the sugar was fully dissolved.",
      data: "Record the starting temperature and three timed trials for each cup, plus the average.",
      graph: "Put water temperature (°C) on the x-axis and average dissolving time (s) on the y-axis.",
      pictures: "Show the thermometer reading and the stirring step with short captions.",
      conclusion: "Explain the pattern your times show and connect it to what you learned about molecules.",
      sources: "Use a chemistry reference and an educational science site."
    }
  },
  "surface-color-warming": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "classic"],
    palette: { name: "Sunny Spectrum", primary: "#e86a2c", secondary: "#ffe1b8", accent: "#2b6cb0", paper: "#fffaf2", ink: "#2c1a0e" },
    motif: "colored cups soaking up warm sunshine",
    art: ["sun-rays", "thermometer", "heat-waves", "water-glass", "stopwatch"],
    photos: [
      "Your cups wrapped in different colors of construction paper, lined up in the sun",
      "A thermometer in one cup at the start reading",
      "Measuring the same amount of water into each cup",
      "Your timer and data sheet beside the cups"
    ],
    graphs: [
      { kind: "line", why: "Temperature over 40 minutes is change over time, so draw one line per color." },
      { kind: "bar", why: "A bar graph of average temperature change compares the colors directly." }
    ],
    vocab: ["absorption", "reflection", "radiant energy", "temperature", "wavelength"],
    tips: {
      question: "Name the paper colors and say you measured temperature change (°C) after 40 minutes.",
      background: "Research how colors absorb and reflect sunlight and what radiant energy is.",
      hypothesis: "Use If... then... because with one color and a reason from your research about absorbing light.",
      variables: "Paper color is independent; temperature change (°C) is dependent. Controls: cup type, water amount, spot, and time.",
      materials: "Say all paper came from the same pack and list the thermometers you used.",
      procedure: "Explain your reading times (every 10 minutes) and how you kept every cup in equal sunlight.",
      data: "Fill in the per-trial temperature table, then the summary table of average change.",
      graph: "Put time (min) on the x-axis and temperature (°C) on the y-axis with one colored line per paper color.",
      pictures: "Photograph the full cup lineup outdoors and a close-up of a thermometer reading.",
      conclusion: "Describe how the colors compared in your measurements and whether that supports your hypothesis.",
      sources: "Cite a light and energy page from a science site and a physical science textbook."
    }
  },
  "pendulum-length": {
    template: "modern-research",
    altTemplates: ["minimalist", "academic"],
    palette: { name: "Steady Swing Slate", primary: "#4a5d78", secondary: "#d3dbe6", accent: "#e2a72e", paper: "#f7f9fb", ink: "#1a2230" },
    motif: "a pendulum arcing back and forth",
    art: ["pendulum", "stopwatch", "ruler", "force-arrows", "clipboard-data"],
    photos: [
      "Your pendulum hanging from the pencil taped to the table edge",
      "Measuring string length from the pivot to the washers",
      "The protractor showing your release angle",
      "Your partner ready with the stopwatch"
    ],
    graphs: [
      { kind: "line", why: "String length is a number, so a line shows how swing time changes with length." },
      { kind: "scatter", why: "A scatter of every trial shows how repeatable your timing was." }
    ],
    vocab: ["period", "pendulum", "pivot", "gravity", "amplitude", "oscillation"],
    tips: {
      question: "Name the string lengths (cm) and say you timed 10 full swings.",
      background: "Look up what a pendulum's period is and how pendulums were used in clocks.",
      hypothesis: "Write an If... then... because sentence about string length and swing time using your research.",
      variables: "String length is independent; time for 10 swings is dependent. Controls: washer mass, release angle, and pivot.",
      materials: "Say how many washers you used and how you attached the pivot.",
      procedure: "Explain why you timed 10 swings and then divided by 10 to get one swing.",
      data: "Record three trials of 10 swings for each length, the average, and the time for one swing.",
      graph: "Put string length (cm) on the x-axis and time for one swing (s) on the y-axis.",
      pictures: "Include a labeled diagram showing pivot, length, and release angle.",
      conclusion: "Describe the pattern in your swing times and compare it to your hypothesis.",
      sources: "Cite a physics reference on pendulums and a source about pendulum clocks."
    }
  },
  "soil-drainage": {
    template: "earth-geology",
    altTemplates: ["lab-notebook", "classic"],
    palette: { name: "Sandy Loam", primary: "#a06b3b", secondary: "#ead6bd", accent: "#4f8fbf", paper: "#fcf8f2", ink: "#2c1e12" },
    motif: "water trickling down through soil layers",
    art: ["soil-layers", "water-filter", "water-drop", "measuring-cup", "stopwatch"],
    photos: [
      "Your three cut bottles filled with sand, potting soil, and clay soil",
      "Coffee filters set in each bottle neck before adding soil",
      "Pouring the measured water onto a soil sample",
      "Reading the collected water in a measuring cup"
    ],
    graphs: [
      { kind: "bar", why: "Soil types are categories, so bars compare average water collected (mL)." },
      { kind: "table", why: "A table shows each trial so readers can see how consistent you were." }
    ],
    vocab: ["drainage", "permeability", "porosity", "particle size", "loam"],
    tips: {
      question: "Name the soil types and say you measured water collected after 5 minutes.",
      background: "Research particle sizes in sand, silt, and clay and what permeability means.",
      hypothesis: "Write an If... then... because statement naming one soil type and a reason about particle size.",
      variables: "Soil type is independent; water collected (mL) is dependent. Controls: soil amount, water poured, bottle, and time.",
      materials: "Describe each soil and how much of it you put in each bottle.",
      procedure: "Explain how you poured the water the same way and timed exactly 5 minutes.",
      data: "Record three trials for each soil and an average in mL.",
      graph: "Put soil type on the x-axis and average water collected (mL) on the y-axis.",
      pictures: "Take a side photo of the soil in each bottle so the textures are visible.",
      conclusion: "Compare the measured drainage of each soil with your hypothesis and connect it to particle size.",
      sources: "Cite a soil science extension page and an earth science textbook."
    }
  },
  "rubber-band-pitch": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "lab-notebook"],
    palette: { name: "Twang Magenta", primary: "#b83280", secondary: "#f6d2e8", accent: "#f5c431", paper: "#fff7fb", ink: "#2d1324" },
    motif: "a plucked rubber band sending out sound waves",
    art: ["string-vibration", "sound-waves", "music-notes", "ruler", "safety-goggles"],
    photos: [
      "Your box with the rubber band stretched across it",
      "Measuring vibrating length from the pencil bridge to the box edge",
      "Plucking the band while the tuner app is open (wear safety glasses)",
      "Moving the pencil bridge to a new length"
    ],
    graphs: [
      { kind: "line", why: "Vibrating length is a number, so a line shows how frequency changes with length." },
      { kind: "scatter", why: "Each pluck as a dot shows how steady your readings were." },
      { kind: "table", why: "Without a tuner, a ranking table orders lengths from lowest to highest pitch." }
    ],
    vocab: ["pitch", "frequency", "hertz", "vibration", "wavelength"],
    tips: {
      question: "State the vibrating lengths (cm) and that pitch was measured in Hz.",
      background: "Research how vibrations make sound and what frequency and hertz mean.",
      hypothesis: "Write an If... then... because sentence about length and pitch with a reason from your research.",
      variables: "Vibrating length is independent; frequency (Hz) is dependent. Controls: same band, same tightness, same pluck strength.",
      materials: "Name the box size and the tuner app your teacher approved.",
      procedure: "Explain how you plucked the same way and where you held the tuner each time.",
      data: "Record three plucks per length, the average Hz, and whether it was higher or lower than before.",
      graph: "Put vibrating length (cm) on the x-axis and average frequency (Hz) on the y-axis.",
      pictures: "Show a labeled photo of the bridge and the length you measured.",
      conclusion: "Describe the pattern in your Hz readings and compare to your hypothesis.",
      sources: "Cite a sound and music science page and a physics book."
    }
  },
  "drops-on-a-penny": {
    template: "lab-notebook",
    altTemplates: ["chemistry-lab", "minimalist"],
    palette: { name: "Copper Droplet", primary: "#b8642e", secondary: "#f3dcc6", accent: "#3a8dc4", paper: "#fdf9f4", ink: "#2b1a10" },
    motif: "a water dome balanced on a copper coin",
    art: ["water-drop", "bubbles", "molecule", "magnifying-glass", "lab-notebook"],
    photos: [
      "Your penny on a flat plate next to the dropper",
      "The four labeled cups of soap mixtures",
      "Adding drops one at a time while you count",
      "Drying the penny with a paper towel between trials"
    ],
    graphs: [
      { kind: "bar", why: "Each soap amount gets a bar for the average number of drops held." },
      { kind: "line", why: "Soap drops are numbers, so a line can show the trend across amounts." }
    ],
    vocab: ["surface tension", "cohesion", "adhesion", "surfactant", "meniscus"],
    tips: {
      question: "List the soap amounts (drops in 50 mL) and that you counted drops until spilling.",
      background: "Research surface tension and how soap affects water molecules pulling together.",
      hypothesis: "Write an If... then... because statement about soap concentration and drop count with a reason.",
      variables: "Soap concentration is independent; drops held is dependent. Controls: same penny, same dropper, drop height.",
      materials: "Mention dropper type and how you mixed the soap solutions.",
      procedure: "Explain how you cleaned and dried the penny and held the dropper at the same height.",
      data: "Record five trials per soap amount and the average number of drops.",
      graph: "Put soap amount on the x-axis and average drops on the y-axis.",
      pictures: "Include a close-up diagram of the water dome labeled with surface tension arrows.",
      conclusion: "Describe what your counts show, compare to your hypothesis, and name one source of error.",
      sources: "Cite a chemistry site on surface tension and one more reliable reference."
    }
  },
  "salt-seed-germination": {
    template: "nature-botany",
    altTemplates: ["academic", "lab-notebook"],
    palette: { name: "Salt Marsh Sage", primary: "#5f8f6e", secondary: "#dce9df", accent: "#d9a441", paper: "#f9fbf8", ink: "#1f2d24" },
    motif: "salt crystals beside sprouting radish seeds",
    art: ["seed-types", "seedling-pot", "roots-soil", "kitchen-scale", "ruler"],
    photos: [
      "Your four labeled salt solutions in cups",
      "Measuring salt with measuring spoons",
      "Seeds spaced on damp paper towels in labeled bags",
      "Measuring a root with a millimeter ruler on Day 4"
    ],
    graphs: [
      { kind: "bar", why: "Bars compare germination % for each salt amount." },
      { kind: "bar", why: "A second bar graph compares average root length (mm) on Day 4." }
    ],
    vocab: ["salinity", "germination", "osmosis", "concentration", "radicle"],
    tips: {
      question: "Name the salt amounts per cup of water and the two things you measured.",
      background: "Research salinity in soil and how salt can affect water moving into seeds.",
      hypothesis: "Write an If... then... because statement about salt and germination using your research.",
      variables: "Salt concentration is independent; germination % and root length (mm) are dependent. Controls: seed type, towel, bag, temperature.",
      materials: "List seed variety, salt type, and how you measured it.",
      procedure: "Explain how you labeled bags and checked them every day at the same time.",
      data: "Fill in the daily sprouted count and the Day 4 root length table.",
      graph: "Make one bar graph of germination % and one of average root length, each with the salt amount on the x-axis.",
      pictures: "Photograph the bags side by side on each check day from the same spot.",
      conclusion: "Describe what your two measurements show and connect them to your research on salinity.",
      sources: "Cite an agriculture extension page on soil salt and a biology reference."
    }
  },
  "soil-type-plant-growth": {
    template: "nature-botany",
    altTemplates: ["earth-geology", "classic"],
    palette: { name: "Garden Bed Brown", primary: "#7a5634", secondary: "#e3d3bf", accent: "#5aa04f", paper: "#fbf8f3", ink: "#27190d" },
    motif: "bean plants growing in different soils",
    art: ["seedling-pot", "roots-soil", "soil-layers", "plant-life-cycle", "ruler"],
    photos: [
      "Your 12 pots labeled by soil type in rows",
      "Filling pots with each soil",
      "Watering with a measuring cup",
      "Measuring plant height with a ruler"
    ],
    graphs: [
      { kind: "line", why: "Height over weeks is change over time, so draw one line per soil type." },
      { kind: "bar", why: "A bar graph compares the final average leaf count by soil type." }
    ],
    vocab: ["nutrients", "soil texture", "drainage", "loam", "root system"],
    tips: {
      question: "Name the soil types and the growth measurements (height in cm and leaf count).",
      background: "Research what plants need from soil and how sand, clay, and potting mix differ.",
      hypothesis: "Write an If... then... because statement about one soil type and growth with a reason from research.",
      variables: "Soil type is independent; height and leaves are dependent. Controls: seed type, pot size, water, and light.",
      materials: "Describe each soil and the pot size.",
      procedure: "Explain your watering schedule and the measuring days.",
      data: "Record height twice a week for 4 weeks and the final leaf counts.",
      graph: "Put measuring day on the x-axis and average height (cm) on the y-axis with one line per soil.",
      pictures: "Take photos of all pots each week from the same spot.",
      conclusion: "Compare growth in each soil based on your measurements and your hypothesis.",
      sources: "Cite a gardening extension page and a plant science book."
    }
  },
  "water-filter-materials": {
    template: "earth-geology",
    altTemplates: ["engineering-blueprint", "lab-notebook"],
    palette: { name: "Clear Stream", primary: "#2f8a9e", secondary: "#cdeaf0", accent: "#b9853f", paper: "#f5fbfc", ink: "#122d33" },
    motif: "cloudy water passing through filter layers",
    art: ["water-filter", "soil-layers", "water-glass", "stopwatch", "measuring-cup"],
    photos: [
      "Your cut bottles, each filled with a different filter material",
      "Mixing the cloudy test water in the pitcher",
      "Pouring water into one filter while a timer runs",
      "Holding a collected cup in front of the black X card"
    ],
    graphs: [
      { kind: "bar", why: "Bars compare average clarity rating for each filter material." },
      { kind: "bar", why: "A second bar graph compares average time to collect 100 mL." }
    ],
    vocab: ["filtration", "sediment", "turbidity", "particles", "porosity"],
    tips: {
      question: "Name each filter material and the two measurements: clarity (1–5) and filtering time (s).",
      background: "Research how filtration works and how water treatment plants remove particles.",
      hypothesis: "Write an If... then... because statement about one material and clarity with a reason.",
      variables: "Filter material is independent; clarity and time are dependent. Controls: same cloudy water, same amount, same bottle.",
      materials: "List each filter material and the amount you packed into each bottle.",
      procedure: "Explain how you rated clarity using the black X card so it was fair each time.",
      data: "Record time and clarity for every trial with notes about color and particles.",
      graph: "Make two bar graphs: average clarity and average time, each with material on the x-axis.",
      pictures: "Line up collected cups in front of the X card and photograph them; never drink the water.",
      conclusion: "Describe how each material performed in your tests and note that clear water is not always safe water.",
      sources: "Cite a water utility or environmental agency page on filtration."
    }
  },
  "electromagnet-coils": {
    template: "electricity-energy",
    altTemplates: ["lab-notebook", "modern-research"],
    palette: { name: "Copper Coil Navy", primary: "#24407a", secondary: "#cdd8ee", accent: "#d97b2a", paper: "#f6f8fc", ink: "#121a2e" },
    motif: "copper wire coiled around a nail",
    art: ["electromagnet", "battery-cell", "magnet-attract", "circuit-diagram", "iron-filings"],
    photos: [
      "Your nail wrapped with 10 turns of wire",
      "Counting turns as you wrap the wire",
      "The electromagnet lifting paper clips over a tray",
      "Your clip count table"
    ],
    graphs: [
      { kind: "line", why: "Number of turns is a number, so a line shows how clips lifted changes with turns." },
      { kind: "scatter", why: "Every trial as a dot shows the spread in your results." }
    ],
    vocab: ["electromagnet", "magnetic field", "current", "coil", "core"],
    tips: {
      question: "Name the turn counts (10, 20, 30, 40) and say you counted clips lifted.",
      background: "Research how electric current makes a magnetic field and why an iron core helps.",
      hypothesis: "Write an If... then... because statement about coils and clip count with a reason.",
      variables: "Turns of wire is independent; clips lifted is dependent. Controls: same nail, battery, wire, clips.",
      materials: "Include battery voltage and wire type; connect it only briefly so the wire stays cool.",
      procedure: "Explain how long the circuit was connected for each lift and how you counted clips.",
      data: "Record clips before connecting and three trials per turn count with averages.",
      graph: "Put number of turns on the x-axis and average clips lifted on the y-axis.",
      pictures: "Include a simple circuit diagram labeling battery, wire, and nail.",
      conclusion: "Describe the pattern in your clip counts and whether it matches your hypothesis.",
      sources: "Cite a physics reference on electromagnets and one more trustworthy site."
    }
  },
  "fruit-battery": {
    template: "electricity-energy",
    altTemplates: ["chemistry-lab", "bold-colorful"],
    palette: { name: "Citrus Volt", primary: "#e0a21b", secondary: "#fbe9b4", accent: "#3a8a3e", paper: "#fffcf2", ink: "#2b220b" },
    motif: "fruit wired to a voltmeter",
    art: ["battery-cell", "circuit-diagram", "light-bulb", "molecule", "ruler"],
    photos: [
      "Your fruits lined up and labeled",
      "A zinc nail and copper strip pushed into one fruit",
      "The multimeter probes touching the metals",
      "Measuring the spacing between metals with a ruler"
    ],
    graphs: [
      { kind: "bar", why: "Fruit types are categories, so bars compare average voltage (V)." },
      { kind: "table", why: "A table shows each fruit's three readings." }
    ],
    vocab: ["electrolyte", "electrode", "voltage", "chemical energy", "circuit"],
    tips: {
      question: "Name the fruits you tested and that you measured voltage (V).",
      background: "Research electrodes and electrolytes and how a simple cell makes electricity.",
      hypothesis: "Write an If... then... because statement about one fruit and voltage using a reason.",
      variables: "Fruit type is independent; voltage is dependent. Controls: same metals, same depth, same spacing.",
      materials: "List metals, multimeter setting, and fruit types; do not eat the fruit after testing.",
      procedure: "Explain how you placed the metals at the same depth and distance in every fruit.",
      data: "Record readings for three fruits of each type and the average.",
      graph: "Put fruit type on the x-axis and average voltage (V) on the y-axis.",
      pictures: "Include a labeled diagram of the fruit cell with both metals and the meter.",
      conclusion: "Compare your average voltages and connect them to your research on electrolytes.",
      sources: "Cite a chemistry or electricity education site and a science reference."
    }
  },
  "paper-bridge-strength": {
    template: "engineering-blueprint",
    altTemplates: ["classic", "minimalist"],
    palette: { name: "Blueprint Truss", primary: "#1f5a96", secondary: "#c9dcf0", accent: "#f0b429", paper: "#f4f8fc", ink: "#0f2237" },
    motif: "folded paper beams spanning two book stacks",
    art: ["bridge-truss", "force-arrows", "balance-scale", "ruler", "blueprint-house"],
    photos: [
      "Your four bridge shapes folded and lined up",
      "A bridge spanning the gap between the two book stacks",
      "Adding pennies one at a time to the cup",
      "Measuring the gap with a ruler"
    ],
    graphs: [
      { kind: "bar", why: "Bridge shapes are categories, so bars compare average maximum load." },
      { kind: "table", why: "A table lists every bridge test and the mass in grams." }
    ],
    vocab: ["load", "compression", "tension", "beam", "truss"],
    tips: {
      question: "Name the four bridge shapes and the load you measured (pennies or grams).",
      background: "Research how folds and shapes help beams resist bending, and define compression and tension.",
      hypothesis: "Write an If... then... because statement naming a shape and a reason from your research.",
      variables: "Bridge shape is independent; maximum pennies is dependent. Controls: paper type, gap width, cup position.",
      materials: "State paper size, gap width, and how many pieces of tape each bridge got.",
      procedure: "Explain how you added pennies gently and what counted as failure.",
      data: "Record three bridges per shape, their averages, and average mass in grams.",
      graph: "Put bridge shape on the x-axis and average maximum load on the y-axis.",
      pictures: "Draw a cross-section sketch of each shape beside its photo.",
      conclusion: "Compare each shape's load using your numbers and relate it to your research.",
      sources: "Cite an engineering education site and a book on bridges."
    }
  },
  "parachute-size": {
    template: "modern-research",
    altTemplates: ["bold-colorful", "engineering-blueprint"],
    palette: { name: "Canopy Coral", primary: "#d9534f", secondary: "#f9d6d3", accent: "#3c7fb8", paper: "#fff8f7", ink: "#2d1514" },
    motif: "parachutes drifting down from a stairwell",
    art: ["parachute", "force-arrows", "stopwatch", "ruler", "hot-air-balloon"],
    photos: [
      "Your four square canopies with side lengths labeled",
      "Tying strings and washers to a canopy",
      "Holding a parachute at the marked drop height",
      "A partner timing the fall with a stopwatch"
    ],
    graphs: [
      { kind: "line", why: "Canopy area is a number, so a line shows how falling time changes with area." },
      { kind: "scatter", why: "Every drop as a dot shows how spread out your times were." }
    ],
    vocab: ["air resistance", "drag", "gravity", "surface area", "terminal velocity"],
    tips: {
      question: "Name the canopy areas (cm²) and that you timed falls in seconds.",
      background: "Research air resistance and how parachutes slow a falling object.",
      hypothesis: "Write an If... then... because statement about canopy area and falling time with a reason.",
      variables: "Canopy area is independent; falling time is dependent. Controls: string length, washers, drop height, release.",
      materials: "Describe the canopy material and the drop height; drop only from a safe, approved spot.",
      procedure: "Explain how you calculated area and released each parachute the same way.",
      data: "Record five drops per size and the average time.",
      graph: "Put canopy area (cm²) on the x-axis and average falling time (s) on the y-axis.",
      pictures: "Add a labeled force diagram showing gravity and air resistance.",
      conclusion: "Describe what your times show and compare to your hypothesis.",
      sources: "Cite a physics site on air resistance and a reference on parachute design."
    }
  },
  "salt-ice-melting": {
    template: "chemistry-lab",
    altTemplates: ["lab-notebook", "minimalist"],
    palette: { name: "Winter Road Salt", primary: "#5b7fa6", secondary: "#dbe6f2", accent: "#c4572f", paper: "#f7f9fc", ink: "#18222f" },
    motif: "salt crystals sprinkled on ice cubes",
    art: ["melting-ice", "ice-cube", "crystals-chem", "kitchen-scale", "measuring-cup"],
    photos: [
      "Your five labeled bowls with ice cubes",
      "Weighing salt on the kitchen scale",
      "Sprinkling salt evenly on the ice",
      "Pouring off meltwater while a fork holds back the ice"
    ],
    graphs: [
      { kind: "line", why: "Salt mass is a number, so a line shows how meltwater changes with salt." },
      { kind: "scatter", why: "Each trial as a dot shows how consistent your measurements were." }
    ],
    vocab: ["freezing point", "solution", "melting", "concentration", "freezing point depression"],
    tips: {
      question: "Name the salt masses (g) and say you measured meltwater (mL) after 20 minutes.",
      background: "Research why salt is spread on icy roads and what freezing point depression means.",
      hypothesis: "Write an If... then... because statement about salt amount and meltwater with a reason.",
      variables: "Salt mass is independent; meltwater is dependent. Controls: ice amount, bowl type, room, time.",
      materials: "Note how you got same-sized ice and the scale precision.",
      procedure: "Explain how you added salt and poured off water at exactly 20 minutes.",
      data: "Record three trials per salt amount and an average.",
      graph: "Put salt mass (g) on the x-axis and average meltwater (mL) on the y-axis.",
      pictures: "Show the bowl setup and the measuring step.",
      conclusion: "Describe the trend your data shows and connect it to freezing point depression.",
      sources: "Cite a chemistry education site and a transportation department page on road salt."
    }
  },
  "evaporation-surface-area": {
    template: "classic",
    altTemplates: ["lab-notebook", "ocean-explorer"],
    palette: { name: "Morning Mist", primary: "#4c8fb5", secondary: "#d6e9f3", accent: "#e8a33d", paper: "#f6fafc", ink: "#16293a" },
    motif: "wisps of water vapor rising from open containers",
    art: ["water-cycle", "water-glass", "kitchen-scale", "ruler", "sun-cloud"],
    photos: [
      "Your three containers of different widths, labeled",
      "Measuring the diameter of a container",
      "Weighing a container of water on the scale",
      "The containers in their spot away from direct heat"
    ],
    graphs: [
      { kind: "line", why: "Water lost over days is change over time, so draw one line per container." },
      { kind: "scatter", why: "Total water lost versus surface area shows the link between two measured numbers." }
    ],
    vocab: ["evaporation", "surface area", "water vapor", "water cycle", "humidity"],
    tips: {
      question: "Name the container surface areas (cm²) and that you weighed water lost each day.",
      background: "Research evaporation and its role in the water cycle.",
      hypothesis: "Write an If... then... because statement about surface area and water lost with a reason.",
      variables: "Surface area is independent; mass lost (g) is dependent. Controls: starting water, location, temperature.",
      materials: "List each container and its measured size.",
      procedure: "Explain how you calculated surface area and weighed at the same time each day.",
      data: "Record container sizes and daily masses, then calculate water lost.",
      graph: "Put day on the x-axis and total water lost (g) on the y-axis with a line per container.",
      pictures: "Photograph the setup with a ruler for scale.",
      conclusion: "Describe what your daily masses show and compare to your hypothesis.",
      sources: "Cite a weather or water cycle page from a science agency and a textbook."
    }
  },
  "crystal-growth-cooling": {
    template: "chemistry-lab",
    altTemplates: ["earth-geology", "lab-notebook"],
    palette: { name: "Epsom Crystal Teal", primary: "#2a8c8c", secondary: "#cdeeee", accent: "#9b6ad1", paper: "#f5fcfc", ink: "#0f2b2b" },
    motif: "needle-shaped crystals forming in cups",
    art: ["crystals-chem", "geode-crystals", "thermometer", "magnifying-glass", "safety-goggles"],
    photos: [
      "Your six labeled cups of Epsom salt solution",
      "Stirring Epsom salt into warm water (adult handles the hot water)",
      "The three cooling spots: fridge, counter, and wrapped cup",
      "Measuring a crystal with a millimeter ruler"
    ],
    graphs: [
      { kind: "bar", why: "Cooling conditions are categories, so bars compare average crystal length." },
      { kind: "table", why: "A table shows all five crystals measured per cup." }
    ],
    vocab: ["crystal", "saturated solution", "crystallization", "cooling rate", "solubility"],
    tips: {
      question: "Name the three cooling conditions and that you measured crystal length (mm).",
      background: "Research how crystals form from a saturated solution and what affects their size.",
      hypothesis: "Write an If... then... because statement about cooling rate and crystal size with a reason.",
      variables: "Cooling condition is independent; crystal length is dependent. Controls: solution recipe, cup type, time.",
      materials: "List the Epsom salt amount and water volume; an adult should handle hot water.",
      procedure: "Explain how you made identical solutions and placed them in each cooling spot.",
      data: "Record the five largest crystals in each cup and their average length.",
      graph: "Put cooling condition on the x-axis and average crystal length (mm) on the y-axis.",
      pictures: "Take close-up photos of crystals with a ruler next to them for scale.",
      conclusion: "Compare your crystal measurements across conditions and link to your research.",
      sources: "Cite a chemistry education site and a mineral or crystal reference book."
    }
  },
  "balloon-rocket-payload": {
    template: "outer-space",
    altTemplates: ["engineering-blueprint", "bold-colorful"],
    palette: { name: "Launch Pad Indigo", primary: "#3d3aa8", secondary: "#d7d6f5", accent: "#f2994a", paper: "#f8f8fe", ink: "#17163a" },
    motif: "a balloon rocket zooming along a string",
    art: ["rocket", "force-arrows", "projectile-path", "ruler", "kitchen-scale"],
    photos: [
      "The string stretched between two chairs with the straw on it",
      "Taping paper clips to the balloon as payload",
      "Measuring balloon size with a flexible tape",
      "Marking where the balloon stopped on the string"
    ],
    graphs: [
      { kind: "line", why: "Payload is a number, so a line shows how distance changes as payload grows." },
      { kind: "scatter", why: "Plotting each launch shows the spread at each payload." }
    ],
    vocab: ["thrust", "payload", "Newton's third law", "mass", "friction"],
    tips: {
      question: "Name the payloads (number of clips or grams) and that you measured distance (cm).",
      background: "Research Newton's third law and how rockets carry payloads.",
      hypothesis: "Write an If... then... because statement about payload and distance with a reason.",
      variables: "Payload is independent; distance traveled is dependent. Controls: balloon size, string, straw, inflation.",
      materials: "Give the string length and how you measured balloon size.",
      procedure: "Explain how you inflated each balloon to the same size before every launch.",
      data: "Record payload mass and three launches per payload with an average.",
      graph: "Put payload on the x-axis and average distance (cm) on the y-axis.",
      pictures: "Include a force diagram showing thrust and friction on the balloon.",
      conclusion: "Describe the pattern in your distances and compare to your hypothesis.",
      sources: "Cite a space agency education page and a physics reference."
    }
  },
  "wind-evaporation": {
    template: "classic",
    altTemplates: ["modern-research", "lab-notebook"],
    palette: { name: "Breezy Mint", primary: "#3c9d8a", secondary: "#d3efe9", accent: "#e98a3b", paper: "#f5fcfa", ink: "#12302a" },
    motif: "a breeze sweeping across shallow dishes",
    art: ["anemometer", "water-cycle", "kitchen-scale", "thermometer", "cloud-rain"],
    photos: [
      "Your three shallow dishes on a tray",
      "Measuring 1 m from the fan to the dishes with a meter stick",
      "Weighing a dish on the scale",
      "The thermometer reading room temperature"
    ],
    graphs: [
      { kind: "bar", why: "Fan settings are categories, so bars compare average mass lost." },
      { kind: "table", why: "A table shows room temperature and each dish's loss." }
    ],
    vocab: ["evaporation", "airflow", "humidity", "water vapor", "rate"],
    tips: {
      question: "Name the fan settings and say you weighed water lost (g) in 3 hours.",
      background: "Research how moving air affects evaporation and how this relates to weather.",
      hypothesis: "Write an If... then... because statement about fan speed and water lost with a reason.",
      variables: "Fan setting is independent; mass lost is dependent. Controls: dish type, water amount, distance, time.",
      materials: "Name the scale precision and fan settings; keep water away from the fan cord.",
      procedure: "Explain how you placed dishes at 1 m and weighed them at the start and end.",
      data: "Record room temperature and mass lost for each dish with an average.",
      graph: "Put fan setting on the x-axis and average mass lost (g) on the y-axis.",
      pictures: "Show the fan and dish setup from the side with the meter stick visible.",
      conclusion: "Compare how much water was lost at each setting and relate it to your research.",
      sources: "Cite a weather service page on evaporation and a science reference."
    }
  },
  "solar-panel-angle": {
    template: "electricity-energy",
    altTemplates: ["modern-research", "outer-space"],
    palette: { name: "Solar Noon Gold", primary: "#d99a0b", secondary: "#fbecc0", accent: "#2b5d8f", paper: "#fffbf0", ink: "#2b2108" },
    motif: "a solar panel tilted toward the sun",
    art: ["solar-panel", "sun-rays", "circuit-diagram", "compass", "clipboard-data"],
    photos: [
      "Your cardboard angle stand with the panel attached",
      "Setting the panel tilt with a protractor",
      "The multimeter connected to the panel and resistor",
      "Using a compass to face the panel the same direction"
    ],
    graphs: [
      { kind: "line", why: "Tilt angle is a number, so a line shows how voltage or power changes with angle." },
      { kind: "scatter", why: "Plotting each round shows how sunlight changes affected readings." }
    ],
    vocab: ["photovoltaic", "voltage", "power", "angle of incidence", "solar energy"],
    tips: {
      question: "Name the tilt angles (0° to 90°) and say you measured voltage (V).",
      background: "Research how solar cells change light into electricity and how the sun's angle changes during the day.",
      hypothesis: "Write an If... then... because statement about panel angle and voltage with a reason.",
      variables: "Tilt angle is independent; voltage is dependent. Controls: panel, resistor, direction faced, time of day.",
      materials: "List panel size, resistor value, and meter.",
      procedure: "Explain how you set each angle quickly so sunlight stayed about the same.",
      data: "Record three rounds per angle, the average voltage, and power in mW.",
      graph: "Put panel angle (°) on the x-axis and average voltage (V) or power (mW) on the y-axis.",
      pictures: "Include a side-view diagram showing the tilt angle and the sun's rays.",
      conclusion: "Describe the pattern in your readings and compare to your hypothesis.",
      sources: "Cite an energy department page on solar power and a science reference."
    }
  },
  "wind-turbine-blades": {
    template: "electricity-energy",
    altTemplates: ["engineering-blueprint", "modern-research"],
    palette: { name: "Turbine Breeze", primary: "#2c7fa3", secondary: "#cfe7f1", accent: "#8fc23f", paper: "#f5fafc", ink: "#10283a" },
    motif: "spinning turbine blades catching the wind",
    art: ["wind-turbine", "gears", "circuit-diagram", "anemometer", "safety-goggles"],
    photos: [
      "Your turbine hub with cardstock blades attached",
      "Setting a blade angle with a protractor",
      "The fan placed a measured distance from the turbine",
      "The multimeter clipped to the motor and resistor"
    ],
    graphs: [
      { kind: "line", why: "Blade angle is a number, so a line shows how voltage changes with angle." },
      { kind: "table", why: "A table keeps notes about wobble and speed beside each reading." }
    ],
    vocab: ["generator", "renewable energy", "blade pitch", "voltage", "kinetic energy"],
    tips: {
      question: "Name the blade angles (10° to 60°) and that you measured voltage across a resistor.",
      background: "Research how wind turbines turn moving air into electricity and what blade pitch means.",
      hypothesis: "Write an If... then... because statement about blade angle and voltage with a reason.",
      variables: "Blade angle is independent; voltage is dependent. Controls: fan setting, distance, blade size, number of blades.",
      materials: "List the motor, resistor, and blade materials; an adult runs the glue gun.",
      procedure: "Explain how you set each angle and let the turbine reach a steady speed before reading.",
      data: "Record three trials per angle, the average voltage, and notes on wobble.",
      graph: "Put blade angle (°) on the x-axis and average voltage (V) on the y-axis.",
      pictures: "Draw a diagram of one blade showing how you measured its angle.",
      conclusion: "Describe the pattern in your voltages and compare to your hypothesis.",
      sources: "Cite an energy agency page on wind power and an engineering reference."
    }
  },
  "earthquake-model-buildings": {
    template: "engineering-blueprint",
    altTemplates: ["earth-geology", "classic"],
    palette: { name: "Steady Steel Gray", primary: "#5a6b7d", secondary: "#d9dfe6", accent: "#e0662f", paper: "#f8f9fb", ink: "#1b2129" },
    motif: "straw towers with X-braces on a shake table",
    art: ["blueprint-house", "seismograph", "bridge-truss", "force-arrows", "stopwatch"],
    photos: [
      "Your three straw buildings: no braces, two-side braces, four-side braces",
      "Your shake table made from a box lid on marbles",
      "Adding the penny or clay weight to the top floor",
      "Shaking to the metronome beat"
    ],
    graphs: [
      { kind: "bar", why: "Bracing designs are categories, so bars compare average cycles before failure." },
      { kind: "table", why: "A table records how each model failed and damage notes." }
    ],
    vocab: ["cross-bracing", "seismic waves", "load", "structural engineering", "stability"],
    tips: {
      question: "Name the three bracing designs and that you counted shaking cycles before failure.",
      background: "Research how engineers design buildings to handle earthquakes and what cross-bracing does.",
      hypothesis: "Write an If... then... because statement about bracing and cycles with a reason.",
      variables: "Bracing arrangement is independent; cycles before failure is dependent. Controls: height, weight, shake distance, beat.",
      materials: "List the building materials and the shake table parts.",
      procedure: "Explain how you made every shake the same size and speed and what counted as failure.",
      data: "Record cycles before failure and a description of how each model failed.",
      graph: "Put bracing design on the x-axis and average cycles before failure on the y-axis.",
      pictures: "Video or photograph each model during shaking and add a drawing of the bracing pattern.",
      conclusion: "Compare the designs using your counts and connect to your research on bracing.",
      sources: "Cite a geological survey page on earthquakes and an engineering source."
    }
  },
  "soil-erosion-ground-cover": {
    template: "earth-geology",
    altTemplates: ["nature-botany", "lab-notebook"],
    palette: { name: "Hillside Mulch", primary: "#6f7f3a", secondary: "#e2e7c9", accent: "#a5602e", paper: "#fafbf3", ink: "#232812" },
    motif: "rain washing soil down a tilted tray",
    art: ["erosion-river", "soil-layers", "cloud-rain", "roots-soil", "kitchen-scale"],
    photos: [
      "Your three trays: bare soil, mulch, and grass",
      "The tilted trays set at the same angle on blocks",
      "Sprinkling water from the bottle with holes",
      "Drying sediment in dishes before weighing"
    ],
    graphs: [
      { kind: "bar", why: "Ground cover types are categories, so bars compare average sediment mass." },
      { kind: "table", why: "A table shows dish masses and runoff notes." }
    ],
    vocab: ["erosion", "sediment", "runoff", "ground cover", "topsoil"],
    tips: {
      question: "Name the three ground covers and that you measured dry sediment (g).",
      background: "Research how erosion happens and how plants and mulch protect soil.",
      hypothesis: "Write an If... then... because statement about ground cover and sediment with a reason.",
      variables: "Ground cover is independent; sediment mass is dependent. Controls: soil, tilt angle, rainfall amount.",
      materials: "List the soil, mulch type, and when you planted the grass.",
      procedure: "Explain how you made a standard rainfall and collected and dried the runoff.",
      data: "Record empty dish mass, dish plus sediment, and sediment mass for each trial.",
      graph: "Put ground cover on the x-axis and average sediment (g) on the y-axis.",
      pictures: "Show each tray before the rain and the runoff containers lined up.",
      conclusion: "Compare sediment amounts and relate your results to protecting farmland or yards.",
      sources: "Cite a soil conservation agency page and an earth science textbook."
    }
  },
  "automated-plant-watering": {
    template: "electricity-energy",
    altTemplates: ["nature-botany", "engineering-blueprint"],
    palette: { name: "Smart Garden Circuit", primary: "#2d7d5a", secondary: "#cde9dc", accent: "#3e6fd1", paper: "#f6fbf8", ink: "#11281d" },
    motif: "a sensor and pump caring for a potted plant",
    art: ["circuit-diagram", "seedling-pot", "water-drop", "roots-soil", "clipboard-data"],
    photos: [
      "Your two potted plants side by side with trays",
      "The moisture sensor pushed into the soil",
      "The microcontroller and pump inside a protective box",
      "Recording a moisture reading in your notebook"
    ],
    graphs: [
      { kind: "line", why: "Moisture readings change over time, so draw one line per pot." },
      { kind: "table", why: "A summary table compares highest, lowest, range, and water used." }
    ],
    vocab: ["sensor", "microcontroller", "threshold", "soil moisture", "automation"],
    tips: {
      question: "Name the two watering methods and that you measured soil moisture and water used.",
      background: "Research how moisture sensors work and how farms use automatic watering.",
      hypothesis: "Write an If... then... because statement comparing the two methods and moisture consistency.",
      variables: "Watering method is independent; moisture readings and water used are dependent. Controls: plant type, pot, light.",
      materials: "List the microcontroller, sensors, and pump; keep water away from electronics.",
      procedure: "Explain your moisture trigger level and your fixed watering schedule.",
      data: "Record readings at set times each day and fill in the summary table.",
      graph: "Put time on the x-axis and moisture reading on the y-axis with one line per pot.",
      pictures: "Include a wiring diagram of sensor, controller, and pump.",
      conclusion: "Compare the range of moisture readings and total water used, then relate them to your hypothesis.",
      sources: "Cite the microcontroller's official guide and an agriculture page on irrigation."
    }
  },
  "solar-oven-insulation": {
    template: "engineering-blueprint",
    altTemplates: ["bold-colorful", "modern-research"],
    palette: { name: "Sunbaked Terracotta", primary: "#c0582c", secondary: "#f5d6c3", accent: "#f2c12e", paper: "#fdf8f3", ink: "#2e170b" },
    motif: "a foil-lined box oven soaking up sunlight",
    art: ["solar-oven", "sun-rays", "thermometer", "heat-waves", "insulated-cup"],
    photos: [
      "Your four box ovens with different insulation linings",
      "Lining a box with foil and black paper",
      "Setting the reflector angle with a protractor",
      "Reading the oven thermometer through the plastic window"
    ],
    graphs: [
      { kind: "line", why: "Temperature every 5 minutes is change over time, so draw one line per oven." },
      { kind: "bar", why: "A bar graph compares average temperature rise by insulation." }
    ],
    vocab: ["insulation", "radiant energy", "greenhouse effect", "conduction", "reflector"],
    tips: {
      question: "Name the insulation materials and that you measured temperature (°C) every 5 minutes.",
      background: "Research how solar ovens trap the sun's energy and how insulation slows heat loss.",
      hypothesis: "Write an If... then... because statement about one insulation and temperature with a reason.",
      variables: "Insulation is independent; temperature is dependent. Controls: box size, reflector angle, time of day.",
      materials: "List the materials; an adult uses the box cutter, and use oven mitts and sunglasses.",
      procedure: "Explain how you aimed each oven and when you read the thermometers.",
      data: "Record temperatures over time and the rise summary for each day.",
      graph: "Put time (min) on the x-axis and temperature (°C) on the y-axis with one line per oven.",
      pictures: "Show a cutaway drawing of an oven with each layer labeled.",
      conclusion: "Compare temperature rises from your data and relate them to your research on insulation.",
      sources: "Cite an energy education site about solar cooking and a physics reference."
    }
  },
  "water-wheel": {
    template: "engineering-blueprint",
    altTemplates: ["ocean-explorer", "lab-notebook"],
    palette: { name: "Mill Stream", primary: "#2b6f8f", secondary: "#cfe3ec", accent: "#b9783a", paper: "#f5f9fb", ink: "#0f2633" },
    motif: "a paddle wheel turning under falling water",
    art: ["water-wheel", "pulley", "gears", "stopwatch", "measuring-cup"],
    photos: [
      "Your three paddle wheels: flat, cupped, and V-shaped",
      "The wheel mounted on its axle and stand over a tub",
      "Timing how long it takes to fill 1 L to check the flow",
      "The string and cup load being lifted 30 cm"
    ],
    graphs: [
      { kind: "bar", why: "Paddle shapes are categories, so bars compare average lifting time." },
      { kind: "table", why: "A table shows flow checks and optional power values." }
    ],
    vocab: ["hydropower", "work", "power", "efficiency", "axle"],
    tips: {
      question: "Name the three paddle shapes and that you timed lifting a 20 g load 30 cm.",
      background: "Research how water wheels were used in mills and what work and power mean.",
      hypothesis: "Write an If... then... because statement about paddle shape and lifting time with a reason.",
      variables: "Paddle shape is independent; lifting time is dependent. Controls: water flow, load, lift height, wheel size.",
      materials: "List the wheel parts and paddle materials; an adult handles hot glue.",
      procedure: "Explain how you checked the water flow was the same before each trial.",
      data: "Record flow check time and three lifting times for each shape.",
      graph: "Put paddle shape on the x-axis and average lifting time (s) on the y-axis.",
      pictures: "Include a labeled diagram of the wheel, axle, string, and load.",
      conclusion: "Compare the lifting times and explain what they suggest about paddle design.",
      sources: "Cite a history of technology source and an energy education page."
    }
  },
  "model-house-insulation": {
    template: "engineering-blueprint",
    altTemplates: ["classic", "lab-notebook"],
    palette: { name: "Cozy Cottage", primary: "#9a4f3c", secondary: "#efd8cf", accent: "#4f7fa8", paper: "#fcf8f6", ink: "#2b1712" },
    motif: "a model house keeping warmth inside",
    art: ["blueprint-house", "thermometer", "thermos", "heat-waves", "stopwatch"],
    photos: [
      "Your five shoebox houses with different linings",
      "Lining a box with foam sheets",
      "Placing the warm water bottle and probe inside a house",
      "Reading temperatures at a timed interval"
    ],
    graphs: [
      { kind: "line", why: "Water temperature over 60 minutes is change over time, so draw a line per house." },
      { kind: "bar", why: "A bar graph compares the average temperature drop by insulation." }
    ],
    vocab: ["insulation", "heat loss", "conduction", "R-value", "thermal energy"],
    tips: {
      question: "Name the insulation materials and that you measured temperature drop (°C) over 60 minutes.",
      background: "Research how home insulation works and what R-value means.",
      hypothesis: "Write an If... then... because statement about one material and temperature drop with a reason.",
      variables: "Insulation is independent; temperature drop is dependent. Controls: box size, water amount, starting temperature.",
      materials: "List each insulation and the thermometers; an adult prepares warm water and uses the box cutter.",
      procedure: "Explain how you sealed each house and when you read temperatures.",
      data: "Record temperatures over time and the drop summary for each test.",
      graph: "Put time (min) on the x-axis and water temperature (°C) on the y-axis with one line per house.",
      pictures: "Show a cutaway sketch of a house with the insulation layer labeled.",
      conclusion: "Compare the average drops and relate them to choosing home insulation.",
      sources: "Cite an energy department page on insulation and a physics reference."
    }
  },
  "cantilever-beam": {
    template: "engineering-blueprint",
    altTemplates: ["academic", "minimalist"],
    palette: { name: "Drafting Table", primary: "#33598a", secondary: "#d3deec", accent: "#e07a2e", paper: "#f6f8fb", ink: "#121d2d" },
    motif: "paper beams sticking out from a table edge",
    art: ["lever", "force-arrows", "bridge-truss", "ruler", "crane"],
    photos: [
      "Your five beam shapes lined up",
      "A beam clamped under books at the table edge",
      "The upright ruler measuring how far the beam bends",
      "Adding pennies to the hanging cup"
    ],
    graphs: [
      { kind: "bar", why: "Shapes are categories, so bars compare average deflection (mm)." },
      { kind: "bar", why: "A second bar graph compares average maximum pennies held." }
    ],
    vocab: ["cantilever", "deflection", "cross-section", "load", "stiffness"],
    tips: {
      question: "Name the five cross-section shapes and the two measurements: deflection and maximum load.",
      background: "Research cantilevers in real structures and how shape affects stiffness.",
      hypothesis: "Write an If... then... because statement about one shape and deflection with a reason.",
      variables: "Cross-section shape is independent; deflection and max pennies are dependent. Controls: paper, length, tape.",
      materials: "List paper type, beam length, and how much tape each beam used.",
      procedure: "Explain how you clamped each beam the same way and read deflection.",
      data: "Record deflection with 10 pennies, maximum pennies, and how each beam failed.",
      graph: "Make two bar graphs with shape on the x-axis: one for deflection, one for maximum load.",
      pictures: "Draw each cross-section shape next to its photo.",
      conclusion: "Compare the shapes using your two measurements and relate to real cantilevers.",
      sources: "Cite an engineering education site and a book on structures."
    }
  },
  "sound-reducing-materials": {
    template: "modern-research",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Quiet Room Plum", primary: "#6b3f8f", secondary: "#e3d5ee", accent: "#3fa58c", paper: "#faf7fc", ink: "#22142e" },
    motif: "sound waves fading through a lined box",
    art: ["sound-waves", "speaker", "ear-diagram", "music-notes", "ruler"],
    photos: [
      "Your box lined with one test material",
      "The speaker placed inside the box at the marked spot",
      "The meter app held at the marked distance",
      "Your stack of lining materials cut to size"
    ],
    graphs: [
      { kind: "bar", why: "Lining materials are categories, so bars compare average sound level (dB)." },
      { kind: "table", why: "A table shows the reduction compared with no lining." }
    ],
    vocab: ["decibel", "absorption", "acoustics", "vibration", "soundproofing"],
    tips: {
      question: "Name the lining materials and that you measured sound level (dB) outside the box.",
      background: "Research how materials absorb or reflect sound and what decibels measure.",
      hypothesis: "Write an If... then... because statement about one material and sound level with a reason.",
      variables: "Lining material is independent; sound level is dependent. Controls: tone, volume, distance, box.",
      materials: "List the box, speaker, app, and each lining; keep volume at a comfortable level.",
      procedure: "Explain how you kept the speaker, volume, and meter position the same.",
      data: "Record three trials per lining, the average dB, and reduction compared with no lining.",
      graph: "Put lining material on the x-axis and average dB or reduction on the y-axis.",
      pictures: "Include a diagram showing the speaker, box, and meter distance.",
      conclusion: "Compare the reductions you measured and connect to soundproofing in real buildings.",
      sources: "Cite an acoustics education page and a hearing health source."
    }
  },
  "water-storage-temperature": {
    template: "earth-geology",
    altTemplates: ["ocean-explorer", "academic"],
    palette: { name: "Lake Shore Teal", primary: "#2e7d86", secondary: "#cfe8ea", accent: "#e39b3b", paper: "#f5fafb", ink: "#0f2a2d" },
    motif: "water bottles holding warmth inside clear boxes",
    art: ["thermometer", "water-glass", "sun-cloud", "heat-waves", "ocean-waves"],
    photos: [
      "Your four clear boxes with 0 to 4 filled bottles",
      "Hanging a thermometer probe in a box",
      "Moving the boxes from the sunny spot to the shady spot",
      "Your timer and data sheet during a reading"
    ],
    graphs: [
      { kind: "line", why: "Air temperature over time is change over time, so draw one line per model." },
      { kind: "bar", why: "A bar graph compares average rise and average drop for each water amount." }
    ],
    vocab: ["specific heat", "thermal energy", "climate", "heat capacity", "moderate"],
    tips: {
      question: "Name the water amounts (0 to 2000 mL) and that you measured air temperature during warming and cooling.",
      background: "Research specific heat and how large lakes or oceans affect nearby temperatures.",
      hypothesis: "Write an If... then... because statement about water amount and temperature change with a reason.",
      variables: "Amount of water is independent; air temperature is dependent. Controls: box, bottle count, sun and shade times.",
      materials: "List the boxes, bottles, and thermometers.",
      procedure: "Explain how long each warming and cooling period lasted and when you read the probes.",
      data: "Record temperatures for each model over time and the summary of rise and drop.",
      graph: "Put time (min) on the x-axis and air temperature (°C) on the y-axis; mark where warming ends.",
      pictures: "Photograph the four models side by side in sun and in shade.",
      conclusion: "Compare how much each model warmed and cooled and connect to your research on climate.",
      sources: "Cite a weather agency page on climate and a physics reference on specific heat."
    }
  },
  "series-parallel-circuits": {
    template: "electricity-energy",
    altTemplates: ["academic", "lab-notebook"],
    palette: { name: "Circuit Board Green", primary: "#1f7a4d", secondary: "#c9e8d7", accent: "#f2b32a", paper: "#f5fbf7", ink: "#0d2618" },
    motif: "bulbs glowing in series and parallel loops",
    art: ["circuit-diagram", "light-bulb", "battery-cell", "switch-knife", "lightning-bolt"],
    photos: [
      "One bulb alone connected to the battery holder",
      "Two bulbs wired in series",
      "Two bulbs wired in parallel",
      "The multimeter connected to read current"
    ],
    graphs: [
      { kind: "bar", why: "Arrangements are categories, so bars compare average current (mA)." },
      { kind: "table", why: "A table pairs each current reading with its brightness rating." }
    ],
    vocab: ["series circuit", "parallel circuit", "current", "resistance", "ammeter"],
    tips: {
      question: "Name the three arrangements and that you measured current (mA) and brightness (0–5).",
      background: "Research series and parallel circuits and how current flows through each.",
      hypothesis: "Write an If... then... because statement about arrangement and current with a reason.",
      variables: "Circuit arrangement is independent; current and brightness are dependent. Controls: same bulbs, batteries, leads.",
      materials: "List the kit parts and battery type; use only the low-voltage kit.",
      procedure: "Explain how you built each circuit and connected the meter.",
      data: "Record three current readings, the average, and the brightness rating.",
      graph: "Put arrangement on the x-axis and average current on the y-axis; label bars with brightness.",
      pictures: "Draw a circuit diagram with standard symbols for each arrangement.",
      conclusion: "Compare the currents and brightness ratings you measured with your hypothesis.",
      sources: "Cite a physics textbook and an electricity education site."
    }
  },
  "elephant-toothpaste-yeast": {
    template: "chemistry-lab",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Foam Burst Berry", primary: "#c2356b", secondary: "#f7d3e1", accent: "#2f9fb3", paper: "#fff7fa", ink: "#2e0f1c" },
    motif: "a tower of foam rising from a container",
    art: ["foam-reaction", "beaker-bubbling", "molecule", "safety-goggles", "ruler"],
    photos: [
      "Your tall container on a tray with a ruler taped to the side",
      "Measuring yeast with measuring spoons",
      "Mixing yeast into lukewarm water",
      "Everyone wearing splash goggles before pouring"
    ],
    graphs: [
      { kind: "line", why: "Yeast amount is a number, so a line shows how foam height changes." },
      { kind: "bar", why: "Bars also work if you prefer to compare the four yeast amounts side by side." }
    ],
    vocab: ["catalyst", "decomposition", "hydrogen peroxide", "enzyme", "exothermic"],
    tips: {
      question: "Name the yeast amounts and that you measured maximum foam height (cm).",
      background: "Research catalysts and enzymes and how yeast speeds up the breakdown of hydrogen peroxide.",
      hypothesis: "Write an If... then... because statement about yeast amount and foam height with a reason.",
      variables: "Yeast amount is independent; foam height is dependent. Controls: peroxide amount, soap, water temperature, container.",
      materials: "List the household peroxide strength, goggles, and gloves.",
      procedure: "Explain how you poured the yeast in the same way and measured the highest foam point.",
      data: "Record three trials per yeast amount, the average, and notes about speed and warmth.",
      graph: "Put yeast amount (tsp) on the x-axis and average maximum foam height (cm) on the y-axis.",
      pictures: "Film each trial next to the ruler so you can pause at the highest point.",
      conclusion: "Describe what your heights show and connect to how catalysts work.",
      sources: "Cite a chemistry education site and a reference on enzymes."
    }
  },
  "lava-lamp-tablet": {
    template: "bold-colorful",
    altTemplates: ["chemistry-lab", "minimalist"],
    palette: { name: "Groovy Lava Orange", primary: "#e2572b", secondary: "#fcd9c6", accent: "#6a4bc4", paper: "#fff8f4", ink: "#2d130a" },
    motif: "colored blobs rising through oil",
    art: ["bubbles", "flask", "water-drop", "stopwatch", "measuring-cup"],
    photos: [
      "Your clear cup with oil layered on colored water",
      "Cutting a tablet into quarters (adult with butter knife)",
      "Measuring oil and water in a graduated cylinder",
      "Starting the stopwatch as the tablet drops in"
    ],
    graphs: [
      { kind: "bar", why: "Tablet amounts are a few set groups, so bars compare average bubbling time." },
      { kind: "table", why: "A table keeps your observations beside each time." }
    ],
    vocab: ["density", "immiscible", "carbon dioxide", "chemical reaction", "polarity"],
    tips: {
      question: "Name the tablet amounts and that you timed bubbling in seconds.",
      background: "Research density and why oil and water do not mix, and what gas the tablet makes.",
      hypothesis: "Write an If... then... because statement about tablet amount and bubbling time with a reason.",
      variables: "Tablet amount is independent; bubbling time is dependent. Controls: oil and water amounts, cup, temperature.",
      materials: "List the oil and water volumes and the tablet type.",
      procedure: "Explain exactly when you started and stopped the timer.",
      data: "Record three trials per amount, the average, and your observations.",
      graph: "Put tablet amount on the x-axis and average bubbling time (s) on the y-axis.",
      pictures: "Include a labeled diagram showing oil layer, water layer, and gas bubbles.",
      conclusion: "Describe what your times show and explain using density and gas.",
      sources: "Cite a chemistry education page on density and one more source."
    }
  },
  "slime-stretch": {
    template: "chemistry-lab",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Slime Lime", primary: "#6aa121", secondary: "#e2f2c8", accent: "#7d4cc2", paper: "#fafdf4", ink: "#1f2b0d" },
    motif: "a stretchy strand of slime over a meter stick",
    art: ["molecule", "beaker-bubbling", "ruler", "kitchen-scale", "safety-goggles"],
    photos: [
      "Three bowls of glue ready for different activator amounts",
      "Measuring activator with a needle-free syringe",
      "Weighing a slime sample on the scale",
      "Stretching slime along the taped meter stick"
    ],
    graphs: [
      { kind: "line", why: "Activator amount is a number, so a line shows how stretch length changes." },
      { kind: "table", why: "A table records texture notes for each batch." }
    ],
    vocab: ["polymer", "cross-linking", "viscosity", "activator", "elasticity"],
    tips: {
      question: "Name the activator amounts (mL) and that you measured stretch length (cm).",
      background: "Research polymers and how cross-links change how slime behaves.",
      hypothesis: "Write an If... then... because statement about activator and stretch with a reason.",
      variables: "Activator amount is independent; stretch length is dependent. Controls: glue amount, sample mass, stretch speed.",
      materials: "List glue type, saline brand code, and goggles; wash hands after.",
      procedure: "Explain how you stretched at a steady speed using the metronome.",
      data: "Record three trials per amount, the average, and texture notes.",
      graph: "Put activator amount (mL) on the x-axis and average stretch length (cm) on the y-axis.",
      pictures: "Draw a simple picture of polymer chains with and without cross-links.",
      conclusion: "Describe your stretch results and connect them to cross-linking.",
      sources: "Cite a chemistry education site on polymers."
    }
  },
  "balloon-race-car": {
    template: "engineering-blueprint",
    altTemplates: ["bold-colorful", "modern-research"],
    palette: { name: "Pit Stop Teal", primary: "#14868c", secondary: "#c9ecee", accent: "#ef5b3c", paper: "#f4fbfb", ink: "#0b2a2c" },
    motif: "a cardboard car pushed by a balloon",
    art: ["toy-car-ramp", "force-arrows", "gears", "ruler", "stopwatch"],
    photos: [
      "Your finished cardboard car with bottle-cap wheels",
      "Measuring balloon circumference with string and ruler",
      "The car at the starting line",
      "Measuring the distance to where the car stopped"
    ],
    graphs: [
      { kind: "line", why: "Balloon circumference is a number, so a line shows how distance changes." },
      { kind: "scatter", why: "Each trial as a dot shows how consistent the runs were." }
    ],
    vocab: ["thrust", "Newton's third law", "friction", "air pressure", "kinetic energy"],
    tips: {
      question: "Name the balloon circumferences (cm) and that you measured distance traveled (cm).",
      background: "Research Newton's third law and how escaping air pushes a car forward.",
      hypothesis: "Write an If... then... because statement about inflation and distance with a reason.",
      variables: "Balloon circumference is independent; distance is dependent. Controls: same car, nozzle, floor, release.",
      materials: "List car parts and the balloon pump; an adult trims skewers.",
      procedure: "Explain how you measured circumference before each release.",
      data: "Record five trials per circumference and an average.",
      graph: "Put circumference (cm) on the x-axis and average distance (cm) on the y-axis.",
      pictures: "Include a labeled drawing of your car with force arrows.",
      conclusion: "Describe the pattern in your distances and compare to your hypothesis.",
      sources: "Cite a physics reference on Newton's laws."
    }
  },
  "fizzy-volcano": {
    template: "earth-geology",
    altTemplates: ["chemistry-lab", "bold-colorful"],
    palette: { name: "Volcano Basalt", primary: "#b33f26", secondary: "#f3d0c4", accent: "#e8a32c", paper: "#fdf7f4", ink: "#2b120b" },
    motif: "a model volcano bubbling with foam",
    art: ["volcano-erupting", "volcano-cross-section", "foam-reaction", "beaker-bubbling", "safety-goggles"],
    photos: [
      "Your model volcano shell around the clear container",
      "Measuring level teaspoons of baking soda",
      "Pouring vinegar while wearing safety goggles",
      "The ruler taped to the container for reading foam height"
    ],
    graphs: [
      { kind: "line", why: "Baking soda amount is a number, so a line shows how foam height changes." },
      { kind: "bar", why: "Bars can also compare the four amounts side by side." }
    ],
    vocab: ["acid", "base", "chemical reaction", "carbon dioxide", "magma"],
    tips: {
      question: "Name the baking soda amounts and that you measured maximum foam height (cm).",
      background: "Research acid-base reactions and how real volcanoes erupt; explain how your model is different.",
      hypothesis: "Write an If... then... because statement about baking soda and foam height with a reason.",
      variables: "Baking soda amount is independent; foam height is dependent. Controls: vinegar amount, soap, container.",
      materials: "List vinegar strength, measuring tools, tray, and goggles.",
      procedure: "Explain how you poured vinegar the same way and read the highest foam point.",
      data: "Record three trials per amount, an average, and notes about leftover powder.",
      graph: "Put baking soda (tsp) on the x-axis and average maximum foam height (cm) on the y-axis.",
      pictures: "Pair a photo of your model with a labeled cross-section drawing of a real volcano.",
      conclusion: "Describe what your heights show and explain the reaction in your own words.",
      sources: "Cite a geological survey volcano page and a chemistry education site."
    }
  },
  "bubble-glycerin": {
    template: "bold-colorful",
    altTemplates: ["lab-notebook", "minimalist"],
    palette: { name: "Iridescent Bubble", primary: "#5b6fd6", secondary: "#dde2fa", accent: "#e65f9c", paper: "#f9faff", ink: "#181d3d" },
    motif: "shimmering bubble domes on a plate",
    art: ["bubbles", "water-drop", "molecule", "stopwatch", "measuring-cup"],
    photos: [
      "Your four labeled containers of bubble solution",
      "Measuring glycerin in a graduated cylinder",
      "Blowing a bubble dome on the plate with a straw",
      "Starting the stopwatch when the dome is finished"
    ],
    graphs: [
      { kind: "line", why: "Glycerin percent is a number, so a line shows how bubble lifetime changes." },
      { kind: "scatter", why: "Each bubble as a dot shows how much the lifetimes varied." }
    ],
    vocab: ["surface tension", "evaporation", "glycerin", "film", "concentration"],
    tips: {
      question: "Name the glycerin concentrations (%) and that you timed bubble lifetime (s).",
      background: "Research how bubble films form and why they pop.",
      hypothesis: "Write an If... then... because statement about glycerin and bubble lifetime with a reason.",
      variables: "Glycerin concentration is independent; lifetime is dependent. Controls: soap, water, dome size, room.",
      materials: "List soap, glycerin, and water amounts for each mix; use your own straw.",
      procedure: "Explain how you made each dome the same size and when the timer started and stopped.",
      data: "Record five trials per concentration and the average.",
      graph: "Put glycerin concentration (%) on the x-axis and average lifetime (s) on the y-axis.",
      pictures: "Photograph a dome with a ruler beside it to show size.",
      conclusion: "Describe what your lifetimes show and connect to evaporation of the film.",
      sources: "Cite a science museum page on bubbles and one more source."
    }
  },
  "oobleck-flow": {
    template: "lab-notebook",
    altTemplates: ["bold-colorful", "chemistry-lab"],
    palette: { name: "Cornstarch Cream", primary: "#c08a2e", secondary: "#f4e4c4", accent: "#3a7fb0", paper: "#fdfaf3", ink: "#2d2110" },
    motif: "goopy mixture oozing down a ramp",
    art: ["ramp-incline", "measuring-cup", "kitchen-scale", "stopwatch", "ruler"],
    photos: [
      "Three bowls of mixture labeled by water amount",
      "Weighing 100 g of cornstarch",
      "Your ramp set at the measured angle with a protractor",
      "Pouring a medicine cup of mixture at the start line"
    ],
    graphs: [
      { kind: "line", why: "Water added is a number, so a line shows how flow distance changes." },
      { kind: "table", why: "A table records how each mixture looked and felt." }
    ],
    vocab: ["non-Newtonian fluid", "viscosity", "suspension", "ratio", "shear"],
    tips: {
      question: "Name the water amounts per 100 g of cornstarch and that you measured flow distance after 60 s.",
      background: "Research non-Newtonian fluids and what viscosity means.",
      hypothesis: "Write an If... then... because statement about water ratio and flow with a reason.",
      variables: "Cornstarch-to-water ratio is independent; flow distance is dependent. Controls: ramp angle, sample size, time.",
      materials: "List amounts and the ramp angle; do not pour mixture down the drain.",
      procedure: "Explain how you poured the same amount at the start line and measured after 60 s.",
      data: "Record three trials per ratio, an average, and observations.",
      graph: "Put water per 100 g cornstarch (mL) on the x-axis and average flow distance (cm) on the y-axis.",
      pictures: "Show the ramp setup from the side with the angle visible.",
      conclusion: "Describe what your distances show and connect to viscosity.",
      sources: "Cite a physics or chemistry education page on non-Newtonian fluids."
    }
  },
  "shell-free-egg-osmosis": {
    template: "academic",
    altTemplates: ["chemistry-lab", "lab-notebook"],
    palette: { name: "Eggshell Lavender", primary: "#7a5aa8", secondary: "#e6ddf2", accent: "#d9973a", paper: "#fbf9fd", ink: "#211a2c" },
    motif: "a translucent egg in a jar of liquid",
    art: ["egg", "cell", "kitchen-scale", "water-glass", "molecule"],
    photos: [
      "Eggs soaking in vinegar in labeled jars",
      "A shell-free egg being weighed on the scale",
      "Jars of plain water and sugar solution, labeled",
      "Lifting an egg gently with a large spoon"
    ],
    graphs: [
      { kind: "bar", why: "Soaking liquids are categories, so bars compare average percent change." },
      { kind: "table", why: "A table shows each egg's starting and final mass." }
    ],
    vocab: ["osmosis", "semipermeable membrane", "concentration", "diffusion", "solution"],
    tips: {
      question: "Name the two soaking liquids and that you measured percent change in mass after 24 hours.",
      background: "Research osmosis and how water moves across a membrane.",
      hypothesis: "Write an If... then... because statement about soaking liquid and mass change with a reason.",
      variables: "Soaking liquid is independent; percent mass change is dependent. Controls: egg size, jar, volume, time.",
      materials: "List the vinegar, sugar amount, and scale precision; wash hands after handling raw egg.",
      procedure: "Explain how you removed shells and dried each egg before weighing.",
      data: "Record starting and final mass, change, percent change, and appearance for each egg.",
      graph: "Put soaking liquid on the x-axis and average percent change on the y-axis; allow negative values.",
      pictures: "Photograph eggs beside a ruler before and after soaking.",
      conclusion: "Describe what your percent changes show and explain using osmosis.",
      sources: "Cite a biology textbook and a science education site on osmosis."
    }
  },
  "invisible-ink-cabbage": {
    template: "chemistry-lab",
    altTemplates: ["bold-colorful", "minimalist"],
    palette: { name: "Cabbage Indicator Violet", primary: "#7b3fa0", secondary: "#e7d4f2", accent: "#4bb07a", paper: "#fbf8fd", ink: "#24112f" },
    motif: "secret letters appearing in purple and green",
    art: ["ph-scale", "test-tube-rack", "flask", "pencil", "magnifying-glass"],
    photos: [
      "Your four cups of baking-soda solutions, labeled",
      "Writing a message with a cotton swab",
      "Brushing cabbage indicator over a dry message",
      "Comparing a message with your 0–4 rating chart"
    ],
    graphs: [
      { kind: "bar", why: "Each baking-soda amount gets a bar for its average visibility rating." },
      { kind: "table", why: "A table records the letter color you saw for each solution." }
    ],
    vocab: ["indicator", "pH", "base", "acid", "concentration"],
    tips: {
      question: "Name the baking-soda amounts and that you rated message visibility on a 0–4 scale.",
      background: "Research pH indicators and why red cabbage changes color.",
      hypothesis: "Write an If... then... because statement about concentration and visibility with a reason.",
      variables: "Baking-soda concentration is independent; visibility rating is dependent. Controls: paper, swab, brush, indicator.",
      materials: "List amounts and that an adult made the cabbage indicator; wear an apron.",
      procedure: "Explain how you wrote the same message each time and how you rated visibility fairly.",
      data: "Record three ratings per solution, the average, and the letter color.",
      graph: "Put baking-soda amount on the x-axis and average visibility (0–4) on the y-axis.",
      pictures: "Show your rating chart with one example for each number.",
      conclusion: "Describe what your ratings show and explain using pH.",
      sources: "Cite a chemistry education site on indicators."
    }
  },
  "marker-chromatography": {
    template: "chemistry-lab",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Ink Rainbow Detective", primary: "#2f5fb3", secondary: "#d5e0f4", accent: "#e8496b", paper: "#f8faff", ink: "#111d36" },
    motif: "colored bands climbing paper strips",
    art: ["spectrum-bands", "capillary-celery", "test-tube-rack", "ruler", "magnifying-glass"],
    photos: [
      "Your filter strips with pencil start lines and marker dots",
      "Strips hanging from pencils into cups of water",
      "Measuring how far a band traveled with a ruler",
      "All strips laid side by side after drying"
    ],
    graphs: [
      { kind: "bar", why: "Markers are categories, so bars compare average number of bands." },
      { kind: "comparison", why: "Drawing each strip to scale lets readers compare band positions side by side." }
    ],
    vocab: ["chromatography", "pigment", "solvent", "capillary action", "mixture"],
    tips: {
      question: "Name the markers by letter and that you counted bands and measured how far each traveled (cm).",
      background: "Research paper chromatography and how mixtures of inks separate.",
      hypothesis: "Write an If... then... because statement comparing markers with a reason from your research.",
      variables: "Marker type is independent; number of bands and distances are dependent. Controls: paper, water depth, time.",
      materials: "Label markers A–D instead of brand names.",
      procedure: "Explain why you used pencil for the start line and how you kept the water below it.",
      data: "Record bands, colors bottom to top, and distances for each marker.",
      graph: "Put marker on the x-axis and average number of bands on the y-axis.",
      pictures: "Tape your dry strips directly on the board in order.",
      conclusion: "Describe what your strips show and explain why inks separate.",
      sources: "Cite a chemistry education site on chromatography."
    }
  },
  "dancing-raisins": {
    template: "bold-colorful",
    altTemplates: ["lab-notebook", "classic"],
    palette: { name: "Fizzy Grape", primary: "#6d3b8e", secondary: "#e3d4ee", accent: "#3fb6c9", paper: "#faf7fc", ink: "#21122c" },
    motif: "raisins rising on bubbles in clear cups",
    art: ["bubbles", "water-glass", "force-arrows", "stopwatch", "floating-boat"],
    photos: [
      "Your 12 labeled cups for each water condition",
      "Measuring water into a cup with a graduated cylinder",
      "Dropping five raisins into a cup",
      "Counting trips with a stopwatch running"
    ],
    graphs: [
      { kind: "bar", why: "Water conditions are categories, so bars compare average trips." },
      { kind: "table", why: "A table keeps cup-by-cup counts and observations." }
    ],
    vocab: ["buoyancy", "density", "carbon dioxide", "carbonation", "displacement"],
    tips: {
      question: "Name the water conditions and that you counted complete raisin trips in 5 minutes.",
      background: "Research buoyancy and how gas bubbles can lift objects.",
      hypothesis: "Write an If... then... because statement about carbonation and trips with a reason.",
      variables: "Carbonation level is independent; number of trips is dependent. Controls: raisin count, water volume, cup.",
      materials: "List the water types and how far ahead you poured them.",
      procedure: "Explain what counted as a full trip and how you counted fairly.",
      data: "Record trips for three cups per condition, the average, and observations.",
      graph: "Put water condition on the x-axis and average trips on the y-axis.",
      pictures: "Film from the side to help count trips, and add a labeled diagram.",
      conclusion: "Describe what your counts show and explain with buoyancy.",
      sources: "Cite a physics education site on buoyancy."
    }
  },
  "walking-water-bridges": {
    template: "classic",
    altTemplates: ["nature-botany", "bold-colorful"],
    palette: { name: "Rainbow Wick", primary: "#2c8ec2", secondary: "#d1e9f5", accent: "#f2a32a", paper: "#f6fbfe", ink: "#102a39" },
    motif: "colored water climbing paper-towel bridges",
    art: ["capillary-celery", "water-glass", "water-drop", "ruler", "measuring-cup"],
    photos: [
      "Paper-towel strips cut to 2, 4, and 6 cm wide",
      "Cup pairs connected by bridges on a tray",
      "Measuring colored water into a starting cup",
      "Measuring water in the receiving cup after 2 hours"
    ],
    graphs: [
      { kind: "bar", why: "Bars compare average transfer rate for each bridge width." },
      { kind: "line", why: "Bridge width is a number, so a line can also show the trend." }
    ],
    vocab: ["capillary action", "adhesion", "cohesion", "xylem", "absorption"],
    tips: {
      question: "Name the bridge widths (cm) and that you measured water collected (mL) after 2 hours.",
      background: "Research capillary action and how plants move water upward.",
      hypothesis: "Write an If... then... because statement about bridge width and water transfer with a reason.",
      variables: "Bridge width is independent; water collected is dependent. Controls: towel, bridge length, water volume, time.",
      materials: "List cups, towel type, and how you measured widths.",
      procedure: "Explain how you cut strips evenly and set them up at the same time.",
      data: "Record three trials per width, the average, and the rate in mL per hour.",
      graph: "Put bridge width (cm) on the x-axis and average rate (mL per hour) on the y-axis.",
      pictures: "Photograph the setup at the start with a ruler near the strips.",
      conclusion: "Describe your transfer rates and connect to capillary action in plants.",
      sources: "Cite a plant science page on xylem and a science education site."
    }
  },
  "gummy-bear-salt": {
    template: "academic",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Gummy Cherry", primary: "#d63a4f", secondary: "#f8d3d9", accent: "#2f9e6b", paper: "#fff8f9", ink: "#2e0e14" },
    motif: "gummy bears soaking in cups of salt water",
    art: ["gummy-bear", "kitchen-scale", "dissolving-cup", "cell", "ruler"],
    photos: [
      "Your 12 labeled cups with salt solutions",
      "Weighing three bears on the scale",
      "Measuring salt for each solution",
      "Covered cups waiting during the 18 hours"
    ],
    graphs: [
      { kind: "line", why: "Salt concentration is a number, so a line shows how percent mass change varies." },
      { kind: "bar", why: "Bars can compare the four salt groups if you prefer." }
    ],
    vocab: ["osmosis", "gel", "concentration", "solute", "percent change"],
    tips: {
      question: "Name the salt amounts per 100 mL and that you measured percent change in mass after 18 hours.",
      background: "Research osmosis and how water moves into or out of a gel.",
      hypothesis: "Write an If... then... because statement about salt and gummy bear mass with a reason.",
      variables: "Salt concentration is independent; percent mass change is dependent. Controls: bear color, water volume, time.",
      materials: "List the scale precision and salt amounts; do not eat the bears.",
      procedure: "Explain how you blotted bears dry before weighing them again.",
      data: "Record starting mass, final mass, change, and percent change for each cup.",
      graph: "Put salt (g per 100 mL) on the x-axis and average percent change on the y-axis.",
      pictures: "Photograph bears beside a ruler before and after soaking.",
      conclusion: "Describe what your percent changes show and explain with osmosis.",
      sources: "Cite a biology or chemistry education site on osmosis."
    }
  },
  "ice-cream-salt": {
    template: "lab-notebook",
    altTemplates: ["chemistry-lab", "bold-colorful"],
    palette: { name: "Vanilla Freeze", primary: "#4f7fbf", secondary: "#dce7f6", accent: "#d97a9a", paper: "#fbfcfe", ink: "#172338" },
    motif: "a bag of ice cream nestled in salty ice",
    art: ["ice-cube", "thermometer", "melting-ice", "kitchen-scale", "stopwatch"],
    photos: [
      "Weighing salt for each ice bag",
      "The inner bag of cream mixture sealed inside the ice bag",
      "Reading the thermometer probe in the ice bath",
      "Shaking the bag while wearing gloves"
    ],
    graphs: [
      { kind: "line", why: "Temperature every 2 minutes is change over time, so draw one line per salt amount." },
      { kind: "table", why: "A table records the mixture's consistency at 10 minutes." }
    ],
    vocab: ["freezing point depression", "heat transfer", "solution", "endothermic", "temperature"],
    tips: {
      question: "Name the salt amounts (g) and that you measured ice-bath temperature every 2 minutes.",
      background: "Research why salt lowers the freezing point of water and how that helps make ice cream.",
      hypothesis: "Write an If... then... because statement about salt amount and cooling with a reason.",
      variables: "Salt mass is independent; ice-bath temperature is dependent. Controls: ice mass, mixture, shaking.",
      materials: "List ice, salt, and mixture amounts; wear gloves because the bags get very cold.",
      procedure: "Explain how you shook each bag the same way and read the thermometer.",
      data: "Record temperatures over 10 minutes and consistency at the end.",
      graph: "Put time (min) on the x-axis and average temperature (°C) on the y-axis; allow values below 0 °C.",
      pictures: "Photograph the setup and thermometer readings.",
      conclusion: "Describe what your temperatures show and explain freezing point depression.",
      sources: "Cite a food science or chemistry education page."
    }
  },
  "straw-rocket-fins": {
    template: "outer-space",
    altTemplates: ["bold-colorful", "engineering-blueprint"],
    palette: { name: "Countdown Cobalt", primary: "#2546a6", secondary: "#d2dbf4", accent: "#f2c230", paper: "#f7f9ff", ink: "#0f1a3d" },
    motif: "paper rockets with fins soaring over a launch line",
    art: ["rocket", "projectile-path", "force-arrows", "ruler", "pencil"],
    photos: [
      "Your three rockets with small, medium, and large fins",
      "Rolling paper around a pencil to form the rocket body",
      "Setting the launch angle with a protractor and box",
      "A partner marking the landing spot with a sticky note"
    ],
    graphs: [
      { kind: "bar", why: "Fin sizes are categories, so bars compare average flight distance." },
      { kind: "table", why: "A table shows all five trials so you can mark the shortest and longest." }
    ],
    vocab: ["stability", "drag", "center of pressure", "trajectory", "fins"],
    tips: {
      question: "Name the three fin sizes and that you measured flight distance (cm).",
      background: "Research why rockets have fins and how fins affect stability and drag.",
      hypothesis: "Write an If... then... because statement about fin size and distance with a reason.",
      variables: "Fin size is independent; distance is dependent. Controls: body length, nose cone, launch angle, blow strength.",
      materials: "List paper, tape, and launch tools; use only your own straw.",
      procedure: "Explain how you launched at the same angle and tried to blow with the same strength.",
      data: "Record five trials per fin size and an average.",
      graph: "Put fin size on the x-axis and average distance (cm) on the y-axis; mark the shortest and longest trial.",
      pictures: "Draw your fin shapes with their measurements.",
      conclusion: "Describe what your distances show and connect to fin stability.",
      sources: "Cite a space agency rocket education page."
    }
  },
  "marble-coaster-loop": {
    template: "engineering-blueprint",
    altTemplates: ["bold-colorful", "modern-research"],
    palette: { name: "Loop-de-Loop Lime", primary: "#4f9a1f", secondary: "#dcefc9", accent: "#e2427a", paper: "#f9fdf5", ink: "#1b2c0c" },
    motif: "a marble racing around a foam track loop",
    art: ["toy-car-ramp", "projectile-path", "force-arrows", "ruler", "clipboard-data"],
    photos: [
      "Your foam track taped to the wall with the loop at the bottom",
      "Measuring release height straight up from the loop bottom",
      "Holding the marble behind the index-card starting gate",
      "Your track detail table filled in"
    ],
    graphs: [
      { kind: "bar", why: "Each release height gets a bar for successes out of 5." },
      { kind: "table", why: "A check-and-cross table shows every try at every height." }
    ],
    vocab: ["potential energy", "kinetic energy", "centripetal force", "friction", "energy conservation"],
    tips: {
      question: "State that you tested release heights in 10 cm steps and counted successful loops out of 5.",
      background: "Research how roller coasters trade height for speed and what keeps riders in a loop.",
      hypothesis: "Write an If... then... because statement about release height and loop success with a reason.",
      variables: "Release height is independent; successes out of 5 is dependent. Controls: marble, track, loop size.",
      materials: "List track pieces, the marble size, and tape.",
      procedure: "Explain how you released the marble without pushing using the index card gate.",
      data: "Record each try as success or miss, then total successes at each height.",
      graph: "Put release height (cm) on the x-axis and successes out of 5 on the y-axis.",
      pictures: "Include a labeled diagram of the track with heights marked.",
      conclusion: "Describe the lowest height that worked reliably in your tests and explain it with energy.",
      sources: "Cite a physics education site on energy and an amusement park physics source."
    }
  },
  "mini-hovercraft": {
    template: "engineering-blueprint",
    altTemplates: ["modern-research", "bold-colorful"],
    palette: { name: "Air Cushion Aqua", primary: "#1e8fa8", secondary: "#cbecf3", accent: "#f07c3a", paper: "#f4fbfd", ink: "#0b2a33" },
    motif: "a balloon hovercraft gliding on a cushion of air",
    art: ["hovercraft", "force-arrows", "stopwatch", "kitchen-scale", "ruler"],
    photos: [
      "Your hovercraft lid with the bottle top glued on",
      "The three swap-in caps with different hole sizes",
      "Measuring balloon size with string and ruler",
      "The ruler launch giving the same push each time"
    ],
    graphs: [
      { kind: "bar", why: "Opening sizes are a few set groups, so bars compare average glide time." },
      { kind: "table", why: "A table records craft mass and notes for each opening." }
    ],
    vocab: ["friction", "air pressure", "air cushion", "momentum", "lift"],
    tips: {
      question: "Name the opening diameters (mm) and that you timed glide (s).",
      background: "Research how hovercraft reduce friction using a cushion of air.",
      hypothesis: "Write an If... then... because statement about opening size and glide time with a reason.",
      variables: "Air-opening diameter is independent; glide time is dependent. Controls: balloon size, push, surface.",
      materials: "List lid size, caps, and balloons; an adult uses hot glue.",
      procedure: "Explain how you gave the same push and when you stopped the timer.",
      data: "Record three trials per opening, average, mass, and notes.",
      graph: "Put opening diameter (mm) on the x-axis and average glide time (s) on the y-axis.",
      pictures: "Include a cross-section diagram showing air flowing under the lid.",
      conclusion: "Describe what your glide times show and explain using friction.",
      sources: "Cite an engineering education page on hovercraft."
    }
  },
  "crayon-water-resistance": {
    template: "lab-notebook",
    altTemplates: ["minimalist", "classic"],
    palette: { name: "Wax Crayon Sunflower", primary: "#d1912a", secondary: "#f8e6c0", accent: "#3477b8", paper: "#fffbf2", ink: "#2c1f08" },
    motif: "blue water beading on a waxy square",
    art: ["water-drop", "pencil", "stopwatch", "ruler", "magnifying-glass"],
    photos: [
      "Your paper squares with 0, 2, 4, and 8 crayon coats",
      "Coloring coats with even strokes",
      "Placing a drop of blue water with a dropper",
      "Checking the underside of a square for a damp spot"
    ],
    graphs: [
      { kind: "line", why: "Number of coats is a number, so a line shows how soak-through time changes." },
      { kind: "table", why: "A table records drop shape and spreading." }
    ],
    vocab: ["hydrophobic", "wax", "absorption", "coating", "repellent"],
    tips: {
      question: "Name the number of coats and that you timed soak-through (s) up to 10 minutes.",
      background: "Research how wax repels water and what hydrophobic means.",
      hypothesis: "Write an If... then... because statement about coats and soak time with a reason.",
      variables: "Number of crayon coats is independent; soak-through time is dependent. Controls: paper, crayon, drop size.",
      materials: "List the paper, crayon color, and dropper.",
      procedure: "Explain how you colored each coat the same way and checked the underside.",
      data: "Record three trials per coat count, the average, and observations; write 600+ if it never soaked through.",
      graph: "Put number of coats on the x-axis and average soak-through time (s) on the y-axis.",
      pictures: "Take close-up photos of drops on each square from the side.",
      conclusion: "Describe what your times show and relate them to waterproof coatings.",
      sources: "Cite a chemistry education page on water-repelling materials."
    }
  },
  "crater-drop-height": {
    template: "outer-space",
    altTemplates: ["earth-geology", "modern-research"],
    palette: { name: "Lunar Dust", primary: "#5c5f78", secondary: "#dcdde6", accent: "#e3a33b", paper: "#f8f8fb", ink: "#1b1c28" },
    motif: "craters dotting a smooth sand surface",
    art: ["moon-phases", "planet-ringed", "projectile-path", "ruler", "safety-goggles"],
    photos: [
      "Your sand pan smoothed flat with the cardboard straightedge",
      "Holding the ball at a measured drop height above the sand",
      "Measuring crater diameter rim to rim with a ruler",
      "Loosening and smoothing sand between drops"
    ],
    graphs: [
      { kind: "line", why: "Drop height is a number, so a line shows how crater diameter changes." },
      { kind: "scatter", why: "Each trial as a dot shows how consistent your craters were." }
    ],
    vocab: ["impact", "crater", "kinetic energy", "ejecta", "rim"],
    tips: {
      question: "Name the drop heights (cm) and that you measured crater diameter (cm).",
      background: "Research impact craters on the moon and other bodies and what ejecta is.",
      hypothesis: "Write an If... then... because statement about drop height and crater size with a reason.",
      variables: "Drop height is independent; crater diameter is dependent. Controls: ball, sand, smoothing method.",
      materials: "List sand amount, pan size, and ball type; wear goggles.",
      procedure: "Explain how you smoothed the sand and measured two diameters at right angles.",
      data: "Record two diameters per trial, the average, and notes.",
      graph: "Put drop height (cm) on the x-axis and average crater diameter (cm) on the y-axis.",
      pictures: "Photograph craters from straight above with a ruler for scale.",
      conclusion: "Describe what your diameters show and connect to energy of impact.",
      sources: "Cite a space agency page on craters and a science reference."
    }
  },
  "magnetic-maze": {
    template: "bold-colorful",
    altTemplates: ["electricity-energy", "lab-notebook"],
    palette: { name: "Magnet Maze Red", primary: "#c9302c", secondary: "#f5cfcc", accent: "#2d6fbf", paper: "#fff7f6", ink: "#2c0f0d" },
    motif: "a paper clip guided through a maze by a hidden magnet",
    art: ["bar-magnet-field", "magnet-attract", "horseshoe-magnet", "iron-filings", "ruler"],
    photos: [
      "Your maze sheet resting on the cardboard layers",
      "Measuring the total thickness of the layers with a ruler",
      "Moving the magnet under the board",
      "The stopwatch during a maze run"
    ],
    graphs: [
      { kind: "bar", why: "Each barrier thickness gets a bar for successes out of 3." },
      { kind: "table", why: "A table shows success or fail and time for every trial." }
    ],
    vocab: ["magnetic field", "magnetic force", "nonmagnetic", "distance", "attraction"],
    tips: {
      question: "Name the cardboard layers (1 to 8) and that you recorded success within 60 seconds.",
      background: "Research magnetic fields and how magnetic force changes with distance.",
      hypothesis: "Write an If... then... because statement about thickness and maze success with a reason.",
      variables: "Barrier thickness is independent; success is dependent. Controls: same magnet, clip, maze.",
      materials: "List magnet type, clip type, and cardboard size.",
      procedure: "Explain how you added layers and what counted as finishing the maze.",
      data: "Record thickness and three trials per layer count with successes out of 3.",
      graph: "Put barrier thickness (mm) on the x-axis and successes out of 3 on the y-axis.",
      pictures: "Include your maze drawing and a side diagram of the layers.",
      conclusion: "Describe the greatest thickness that worked every time in your tests and relate to field strength.",
      sources: "Cite a physics education site on magnetism."
    }
  },
  "bath-bomb-fizz": {
    template: "chemistry-lab",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "Lavender Fizz", primary: "#8c5fc0", secondary: "#e8dcf6", accent: "#36a5a0", paper: "#fbf9fe", ink: "#22163a" },
    motif: "fizzing tablets dissolving in cups",
    art: ["bubbles", "foam-reaction", "thermometer", "kitchen-scale", "safety-goggles"],
    photos: [
      "Weighing baking soda and citric acid on the scale",
      "Pressing the mixture into ice-cube tray molds",
      "Three cups of cool, room, and warm water with thermometers",
      "Dropping a tablet in while the stopwatch starts"
    ],
    graphs: [
      { kind: "scatter", why: "Starting temperature and fizzing time are both measured numbers." },
      { kind: "line", why: "A line through the averages shows the overall trend." }
    ],
    vocab: ["chemical reaction", "acid", "base", "reaction rate", "carbon dioxide"],
    tips: {
      question: "Name the water temperatures (°C) and that you timed fizzing (s).",
      background: "Research how acids and bases react and how temperature affects reaction rate.",
      hypothesis: "Write an If... then... because statement about water temperature and fizzing time with a reason.",
      variables: "Starting water temperature is independent; fizzing time is dependent. Controls: tablet mass, water volume, cup.",
      materials: "List ingredient amounts; wear goggles and a dust mask when mixing powders.",
      procedure: "Explain how you made identical tablets and when the timer stopped.",
      data: "Record tablet mass, start and end temperature, and fizzing time for each trial.",
      graph: "Put average starting temperature (°C) on the x-axis and average fizzing time (s) on the y-axis.",
      pictures: "Photograph tablets on a scale to show they had the same mass.",
      conclusion: "Describe what your times show and explain using reaction rate.",
      sources: "Cite a chemistry education site on reaction rates."
    }
  },
  "static-butterfly": {
    template: "bold-colorful",
    altTemplates: ["wildlife", "electricity-energy"],
    palette: { name: "Tissue Wing Pink", primary: "#d6457c", secondary: "#f8d5e2", accent: "#f2b231", paper: "#fff7fa", ink: "#2f0f1d" },
    motif: "a tissue-paper butterfly wing lifting toward a balloon",
    art: ["butterfly", "lightning-bolt", "magnet-attract", "ruler", "force-arrows"],
    photos: [
      "Your cardboard board with the tissue butterfly taped on",
      "Rubbing the balloon with a wool cloth",
      "Holding the balloon at a measured distance above the wings",
      "The upright ruler used to read wing-tip height"
    ],
    graphs: [
      { kind: "line", why: "Balloon distance is a number, so a line shows how wing height changes." },
      { kind: "table", why: "A conditions table records humidity and other details." }
    ],
    vocab: ["static electricity", "charge", "electrons", "attraction", "humidity"],
    tips: {
      question: "Name the balloon distances (cm) and that you measured wing-tip height (cm).",
      background: "Research static electricity and how charged objects attract light objects.",
      hypothesis: "Write an If... then... because statement about distance and wing lift with a reason.",
      variables: "Distance from balloon is independent; wing-tip height is dependent. Controls: rubbing count, balloon, humidity.",
      materials: "List tissue, balloon type, and wool cloth.",
      procedure: "Explain how you charged the balloon the same way every time.",
      data: "Record three trials per distance, the average, and humidity.",
      graph: "Put balloon distance (cm) on the x-axis and average wing-tip height (cm) on the y-axis.",
      pictures: "Use a phone photo to read the wing height against the ruler.",
      conclusion: "Describe what your heights show and explain with charge.",
      sources: "Cite a physics education page on static electricity."
    }
  },
  "balloon-in-bottle": {
    template: "lab-notebook",
    altTemplates: ["modern-research", "minimalist"],
    palette: { name: "Pressure Point Teal", primary: "#2b8a84", secondary: "#cdebe8", accent: "#e0573c", paper: "#f5fbfa", ink: "#0e2a28" },
    motif: "a balloon trying to inflate inside a bottle",
    art: ["force-arrows", "bubbles", "ruler", "measuring-cup", "pencil"],
    photos: [
      "Your bottle with a balloon stretched inside its neck",
      "The four vent sizes on separate bottles or tape patches",
      "Pumping three strokes with the hand pump",
      "Measuring balloon width with a paper strip"
    ],
    graphs: [
      { kind: "bar", why: "Vent sizes are set groups, so bars compare average balloon width." },
      { kind: "table", why: "A table records opening sizes in mm and each trial." }
    ],
    vocab: ["air pressure", "volume", "gas", "vent", "compression"],
    tips: {
      question: "Name the vent sizes and that you measured balloon width (cm) after 3 pump strokes.",
      background: "Research how air takes up space and how pressure builds in a closed container.",
      hypothesis: "Write an If... then... because statement about vent size and balloon width with a reason.",
      variables: "Vent opening size is independent; balloon width is dependent. Controls: bottle, balloon, pump strokes.",
      materials: "List bottle size, balloons, and pump; an adult makes the holes.",
      procedure: "Explain how you gave full, equal pump strokes.",
      data: "Record opening size and three width trials with an average.",
      graph: "Put vent size on the x-axis and average balloon width (cm) on the y-axis.",
      pictures: "Include a diagram showing air inside and outside the balloon.",
      conclusion: "Describe what your widths show and explain with air pressure.",
      sources: "Cite a physics education site on air pressure."
    }
  },
  "cartesian-diver": {
    template: "ocean-explorer",
    altTemplates: ["lab-notebook", "modern-research"],
    palette: { name: "Deep Dive Navy", primary: "#1d4f7a", secondary: "#cbdced", accent: "#f0a53a", paper: "#f5f9fc", ink: "#0c1e2f" },
    motif: "a dropper diver sinking and rising in a bottle",
    art: ["floating-boat", "bubbles", "water-glass", "stopwatch", "kitchen-scale"],
    photos: [
      "Your pipette diver with copper wire wrapped on the stem",
      "Weighing the wire on a precise scale",
      "The bottle with the two tape lines marked",
      "Squeezing the bottle to make the diver sink"
    ],
    graphs: [
      { kind: "line", why: "Wire mass is a number, so a line shows how rise time changes." },
      { kind: "scatter", why: "Each trial as a dot shows how repeatable your timings were." }
    ],
    vocab: ["buoyancy", "density", "pressure", "compression", "Pascal's principle"],
    tips: {
      question: "Name the ballast amounts (wire mass in g) and that you timed rise time (s).",
      background: "Research buoyancy and how squeezing a bottle changes the air bubble in the diver.",
      hypothesis: "Write an If... then... because statement about ballast and rise time with a reason.",
      variables: "Ballast mass is independent; rise time is dependent. Controls: pipette, water temperature, bottle, lines.",
      materials: "List pipettes, wire, and scale precision.",
      procedure: "Explain how you started timing when you let go of the bottle.",
      data: "Record wire length, mass, three times, and an average.",
      graph: "Put wire mass (g) on the x-axis and average rise time (s) on the y-axis.",
      pictures: "Include a labeled diagram of the diver showing the air bubble.",
      conclusion: "Describe what your times show and explain using density.",
      sources: "Cite a physics education site on buoyancy."
    }
  },
  "candy-color-race": {
    template: "bold-colorful",
    altTemplates: ["chemistry-lab", "minimalist"],
    palette: { name: "Candy Rainbow Ring", primary: "#e14d8a", secondary: "#fbd7e6", accent: "#2f9bd6", paper: "#fff8fb", ink: "#2d0e1b" },
    motif: "colors spreading out from candies in a dish",
    art: ["dissolving-cup", "thermometer", "molecule", "stopwatch", "ruler"],
    photos: [
      "Your white paper with the 3 cm target ring under a dish",
      "Measuring water temperature in each dish",
      "Placing a candy in the center with tweezers",
      "Filming from above while the timer runs"
    ],
    graphs: [
      { kind: "scatter", why: "Water temperature and time are both measured, so plot one point per trial." },
      { kind: "line", why: "A line through the averages shows the overall trend." }
    ],
    vocab: ["diffusion", "dissolving", "kinetic energy", "solute", "concentration gradient"],
    tips: {
      question: "Name the water temperatures and that you timed color reaching the 3 cm ring.",
      background: "Research diffusion and how temperature changes how fast molecules move.",
      hypothesis: "Write an If... then... because statement about water temperature and spreading time with a reason.",
      variables: "Water temperature is independent; time to the ring is dependent. Controls: candy color, dish, water depth.",
      materials: "List candy color, dish size, and thermometer; do not eat the test candies.",
      procedure: "Explain how you placed each candy exactly in the center.",
      data: "Record temperature and time for each trial, plus pattern notes.",
      graph: "Put water temperature (°C) on the x-axis and time to the ring (s) on the y-axis, one point per trial.",
      pictures: "Film from straight above so you can check the time at the ring.",
      conclusion: "Describe what your times show and explain using diffusion.",
      sources: "Cite a chemistry education site on diffusion."
    }
  },
  "milk-color-soap": {
    template: "bold-colorful",
    altTemplates: ["chemistry-lab", "lab-notebook"],
    palette: { name: "Swirling Milk Splash", primary: "#e85d3c", secondary: "#fbd9cf", accent: "#3277c9", paper: "#fffaf7", ink: "#2e130b" },
    motif: "food coloring swirling across milk",
    art: ["bubbles", "molecule", "water-drop", "ruler", "measuring-cup"],
    photos: [
      "Your four labeled soap mixture cups",
      "Pouring milk into a shallow dish",
      "Adding food coloring drops along one edge",
      "The phone held above the dish to film"
    ],
    graphs: [
      { kind: "line", why: "Soap concentration is a number, so a line shows how color movement changes." },
      { kind: "table", why: "A setup table records milk temperature and dish details." }
    ],
    vocab: ["surface tension", "surfactant", "fat molecules", "concentration", "emulsion"],
    tips: {
      question: "Name the soap concentrations (%) and that you measured color movement (mm) in 5 seconds.",
      background: "Research how soap affects surface tension and fat in milk.",
      hypothesis: "Write an If... then... because statement about soap concentration and color movement with a reason.",
      variables: "Soap concentration is independent; distance moved is dependent. Controls: milk, dish, drop size, temperature.",
      materials: "List milk type, soap amount, and dropper.",
      procedure: "Explain how you dropped soap at the same spot and measured from the video.",
      data: "Record three trials per concentration and an average.",
      graph: "Put soap concentration (%) on the x-axis and average distance (mm) on the y-axis.",
      pictures: "Use still frames from your video at 0 and 5 seconds.",
      conclusion: "Describe what your distances show and explain with surface tension.",
      sources: "Cite a chemistry education page on surfactants."
    }
  },
  "water-xylophone": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "classic"],
    palette: { name: "Glass Chime Cyan", primary: "#1f9bb5", secondary: "#cdeef5", accent: "#f0647a", paper: "#f5fcfe", ink: "#0b2b33" },
    motif: "glasses of water playing a scale of notes",
    art: ["music-notes", "water-glass", "sound-waves", "tuning-fork", "measuring-cup"],
    photos: [
      "Your five glasses filled to different volumes",
      "Measuring water into a glass",
      "Tapping a glass with a wooden spoon",
      "The tuner app open near the glass"
    ],
    graphs: [
      { kind: "line", why: "Water volume is a number, so a line shows how frequency changes." },
      { kind: "table", why: "A table keeps all three taps per glass." }
    ],
    vocab: ["pitch", "frequency", "vibration", "hertz", "resonance"],
    tips: {
      question: "Name the water volumes (mL) and that you measured frequency (Hz).",
      background: "Research how vibrating objects make sound and how adding mass changes vibration.",
      hypothesis: "Write an If... then... because statement about water volume and pitch with a reason.",
      variables: "Water volume is independent; frequency is dependent. Controls: glass type, tapper, tap spot.",
      materials: "List glass type, tapper, and tuner app.",
      procedure: "Explain how you tapped in the same spot with the same strength.",
      data: "Record three taps per volume and the average Hz.",
      graph: "Put water volume (mL) on the x-axis and average frequency (Hz) on the y-axis.",
      pictures: "Photograph glasses in a row with water colored so the levels show.",
      conclusion: "Describe what your frequencies show and explain with vibration.",
      sources: "Cite a physics of music education page."
    }
  },
  "straw-oboe": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "minimalist"],
    palette: { name: "Woodwind Amber", primary: "#c7782a", secondary: "#f6e0c8", accent: "#5a4fb8", paper: "#fffaf4", ink: "#2c1a08" },
    motif: "straws of different lengths making musical notes",
    art: ["music-notes", "sound-waves", "string-vibration", "ruler", "speaker"],
    photos: [
      "Your four straws cut to 20, 16, 12, and 8 cm",
      "Flattening and cutting the reed tip",
      "Measuring a straw with a ruler",
      "Playing a straw near the tuner app"
    ],
    graphs: [
      { kind: "line", why: "Straw length is a number, so a line shows how frequency changes." },
      { kind: "table", why: "A table lists each straw's readings." }
    ],
    vocab: ["air column", "reed", "frequency", "resonance", "wavelength"],
    tips: {
      question: "Name the straw lengths (cm) and that you measured frequency (Hz).",
      background: "Research how wind instruments make sound with a vibrating air column.",
      hypothesis: "Write an If... then... because statement about straw length and frequency with a reason.",
      variables: "Straw length is independent; frequency is dependent. Controls: straw type, reed cut, blowing.",
      materials: "List straw type and tuner app; each person uses only their own straws.",
      procedure: "Explain how you cut the reed the same way and played a steady tone.",
      data: "Record readings from three straws per length and the average.",
      graph: "Put straw length (cm) on the x-axis and average frequency (Hz) on the y-axis.",
      pictures: "Draw a diagram of a straw showing the reed and the air column.",
      conclusion: "Describe what your frequencies show and compare with real instruments.",
      sources: "Cite a music science page and a physics reference."
    }
  },
  "spinning-sprinkler": {
    template: "engineering-blueprint",
    altTemplates: ["ocean-explorer", "modern-research"],
    palette: { name: "Garden Hose Green", primary: "#2f8f4e", secondary: "#cfeedb", accent: "#3a7ed1", paper: "#f6fcf8", ink: "#0f2a19" },
    motif: "water jets spinning a hanging container",
    art: ["force-arrows", "water-drop", "gears", "stopwatch", "ruler"],
    photos: [
      "Your container with bent straw nozzles sealed with clay",
      "Setting a nozzle angle with a protractor",
      "The container hanging from the broom handle over a tub",
      "Counting turns while a partner runs the stopwatch"
    ],
    graphs: [
      { kind: "line", why: "Nozzle angle is a number, so a line shows how turns change with angle." },
      { kind: "table", why: "A table records water level drop beside each trial." }
    ],
    vocab: ["Newton's third law", "torque", "rotation", "thrust", "angle"],
    tips: {
      question: "Name the nozzle angles (°) and that you counted turns in 10 seconds.",
      background: "Research Newton's third law and how spinning sprinklers work.",
      hypothesis: "Write an If... then... because statement about nozzle angle and turns with a reason.",
      variables: "Nozzle angle is independent; turns in 10 s is dependent. Controls: water level, container, straw length.",
      materials: "List container, straws, clay, and string; an adult makes the holes.",
      procedure: "Explain how you refilled to the same level before each trial.",
      data: "Record three trials per angle, the average, and water level drop.",
      graph: "Put nozzle angle (°) on the x-axis and average turns on the y-axis.",
      pictures: "Draw a top view of the nozzles showing each angle.",
      conclusion: "Describe what your counts show and explain with action and reaction.",
      sources: "Cite a physics education site on Newton's laws."
    }
  },
  "hydraulic-lift": {
    template: "engineering-blueprint",
    altTemplates: ["academic", "lab-notebook"],
    palette: { name: "Hydraulic Steel Blue", primary: "#36608f", secondary: "#d3dfec", accent: "#d9483b", paper: "#f6f9fb", ink: "#132131" },
    motif: "syringes and tubing lifting a small platform",
    art: ["crane", "lever", "pulley", "ruler", "safety-goggles"],
    photos: [
      "Your syringes connected by colored-water tubing",
      "Measuring barrel width with a ruler or calipers",
      "The upright ruler beside the output platform",
      "Pushing the input plunger a fixed distance"
    ],
    graphs: [
      { kind: "bar", why: "Syringe sizes are set groups, so bars compare average output movement." },
      { kind: "scatter", why: "Advanced: barrel width versus movement compares two measured numbers." }
    ],
    vocab: ["hydraulics", "pressure", "force", "Pascal's principle", "piston"],
    tips: {
      question: "Name the output syringe sizes and that you measured how far the platform moved (mm).",
      background: "Research hydraulics and Pascal's principle and where hydraulic lifts are used.",
      hypothesis: "Write an If... then... because statement about syringe size and movement with a reason.",
      variables: "Output syringe size is independent; output movement is dependent. Controls: input syringe, push distance, load.",
      materials: "List syringes (no needles), tubing, and load; wear splash goggles.",
      procedure: "Explain how you removed air bubbles and pushed the input the same distance each time.",
      data: "Record inside width and three trials per syringe with an average.",
      graph: "Put output syringe size on the x-axis and average movement (mm) on the y-axis.",
      pictures: "Include a diagram showing both syringes and the tubing.",
      conclusion: "Describe what your movements show and explain with pressure and area.",
      sources: "Cite an engineering education page on hydraulics."
    }
  },
  "mini-catapult": {
    template: "engineering-blueprint",
    altTemplates: ["bold-colorful", "modern-research"],
    palette: { name: "Castle Stone", primary: "#7a6a58", secondary: "#e6dfd6", accent: "#c94a36", paper: "#faf8f5", ink: "#26201a" },
    motif: "a craft-stick catapult flinging a pom-pom",
    art: ["catapult", "projectile-path", "lever", "spring-coil", "ruler"],
    photos: [
      "Your catapult built from craft sticks and rubber bands",
      "Measuring pullback distance with a small ruler",
      "The tape launch line and measured landing zone",
      "Pom-poms lined up ready to launch"
    ],
    graphs: [
      { kind: "line", why: "Pullback distance is a number, so a line shows how landing distance changes." },
      { kind: "scatter", why: "Dots for every trial show how spread out the landings were." }
    ],
    vocab: ["elastic potential energy", "lever", "projectile", "trajectory", "fulcrum"],
    tips: {
      question: "Name the pullback distances (cm) and that you measured landing distance (cm).",
      background: "Research levers and elastic energy and how catapults launch objects.",
      hypothesis: "Write an If... then... because statement about pullback and landing distance with a reason.",
      variables: "Pullback distance is independent; landing distance is dependent. Controls: pom-pom, rubber bands, launch spot.",
      materials: "List sticks, rubber bands, and soft pom-poms only; wear goggles and aim away from people.",
      procedure: "Explain how you measured pullback and released the arm the same way.",
      data: "Record five trials per pullback and an average.",
      graph: "Put pullback (cm) on the x-axis and average landing distance (cm) on the y-axis, with a dot per trial.",
      pictures: "Draw a labeled diagram of the lever arm and fulcrum.",
      conclusion: "Describe what your distances show and how spread out they were.",
      sources: "Cite a physics site on projectiles and a history source on catapults."
    }
  },
  "paper-helicopter": {
    template: "modern-research",
    altTemplates: ["nature-botany", "minimalist"],
    palette: { name: "Maple Spinner", primary: "#b5562b", secondary: "#f2d8c8", accent: "#4f8f3c", paper: "#fdf8f4", ink: "#2b1409" },
    motif: "paper rotors spinning down like maple seeds",
    art: ["helicopter-seed", "parachute", "stopwatch", "ruler", "force-arrows"],
    photos: [
      "Your four helicopters with different rotor lengths",
      "Cutting and folding a rotor along the template",
      "Weighing a helicopter on the scale",
      "Releasing a helicopter from the marked height"
    ],
    graphs: [
      { kind: "line", why: "Rotor length is a number, so a line shows how descent time changes." },
      { kind: "table", why: "A table records mass and all five trials." }
    ],
    vocab: ["air resistance", "rotor", "lift", "gravity", "descent"],
    tips: {
      question: "Name the rotor lengths (cm) and that you timed descent (s).",
      background: "Research how spinning rotors create lift and how some seeds use the same idea.",
      hypothesis: "Write an If... then... because statement about rotor length and descent time with a reason.",
      variables: "Rotor length is independent; descent time is dependent. Controls: paper, clip, drop height.",
      materials: "List paper, clips, and drop height.",
      procedure: "Explain how you released each helicopter the same way.",
      data: "Record mass, five trials, and an average for each length.",
      graph: "Put rotor length (cm) on the x-axis and average descent time (s) on the y-axis.",
      pictures: "Include your template drawing with measurements.",
      conclusion: "Describe what your times show and connect to the design of winged seeds.",
      sources: "Cite a physics site on air resistance and a botany page on seed dispersal."
    }
  },
  "green-roof-model": {
    template: "nature-botany",
    altTemplates: ["earth-geology", "engineering-blueprint"],
    palette: { name: "Living Roof Moss", primary: "#4c7f2a", secondary: "#d9e9c8", accent: "#5a8fc4", paper: "#f8fbf3", ink: "#1a2c0e" },
    motif: "a planted rooftop catching rainfall",
    art: ["green-roof", "cloud-rain", "roots-soil", "water-cycle", "measuring-cup"],
    photos: [
      "Your loaf pans filled with 0, 2, 4, and 6 cm of growing medium",
      "Measuring depth with a ruler",
      "The pinhole cup making rain over a model roof",
      "The runoff container under the roof's low edge"
    ],
    graphs: [
      { kind: "line", why: "Depth is a number, so a line shows how runoff volume changes with depth." },
      { kind: "line", why: "A second line graph shows time until runoff begins." }
    ],
    vocab: ["runoff", "stormwater", "green roof", "absorption", "drainage layer"],
    tips: {
      question: "Name the growing-medium depths (cm) and the two measurements: runoff (mL) and time to first drip (s).",
      background: "Research green roofs and how cities manage stormwater runoff.",
      hypothesis: "Write an If... then... because statement about depth and runoff with a reason.",
      variables: "Medium depth is independent; runoff and time to first drip are dependent. Controls: rain amount, slope, pan.",
      materials: "List pans, potting mix, screen, and rain cup; wear gloves.",
      procedure: "Explain how you made the same rain each time and tilted each roof the same.",
      data: "Record time to runoff, runoff volume, and percent of 500 mL for each model.",
      graph: "Make two line graphs with depth (cm) on the x-axis: one for runoff and one for time to first drip.",
      pictures: "Include a cutaway diagram of the roof layers.",
      conclusion: "Describe what your two measurements show and relate them to real buildings.",
      sources: "Cite an environmental agency page on green roofs."
    }
  },
  "seed-dispersal-flyers": {
    template: "wildlife",
    altTemplates: ["nature-botany", "engineering-blueprint"],
    palette: { name: "Meadow Breeze", primary: "#5f9a3a", secondary: "#e0efd0", accent: "#d18a2c", paper: "#fafcf6", ink: "#1f2d12" },
    motif: "winged paper seeds drifting on a breeze",
    art: ["helicopter-seed", "seed-types", "oak-tree", "wing-airflow", "ruler"],
    photos: [
      "Your four wing shapes cut with the same area",
      "Weighing a model seed on the scale",
      "The box fan at a fixed distance from the release spot",
      "Measuring landing distance with a tape measure"
    ],
    graphs: [
      { kind: "bar", why: "Wing shapes are categories, so bars compare average travel distance." },
      { kind: "comparison", why: "Lighter bars beside each shape compare fan-on and fan-off distances." }
    ],
    vocab: ["seed dispersal", "surface area", "drag", "glide", "adaptation"],
    tips: {
      question: "Name the four wing shapes and that you measured travel distance (cm) in a steady breeze.",
      background: "Research how plants spread seeds by wind and examples of winged seeds God designed.",
      hypothesis: "Write an If... then... because statement about wing shape and distance with a reason.",
      variables: "Wing shape is independent; travel distance is dependent. Controls: wing area, paper, clip, fan setting.",
      materials: "List paper, clips, and the fan setting; keep fingers away from the fan grille.",
      procedure: "Explain how you kept wing area the same and released from the same spot.",
      data: "Record mass, five trials per shape, an average, and the fan-off control.",
      graph: "Put wing shape on the x-axis and average distance (cm) on the y-axis.",
      pictures: "Pair photos of real winged seeds with your paper models.",
      conclusion: "Describe what your distances show and compare with real seeds.",
      sources: "Cite a botany source on seed dispersal and a physics page on drag."
    }
  },
  "potato-osmosis": {
    template: "academic",
    altTemplates: ["nature-botany", "lab-notebook"],
    palette: { name: "Russet Root", primary: "#8f6a3a", secondary: "#ecdfca", accent: "#4a8db8", paper: "#fcf9f4", ink: "#2a1e0f" },
    motif: "potato pieces soaking in salt water",
    art: ["potato", "cell", "kitchen-scale", "microscope", "dissolving-cup"],
    photos: [
      "Your 15 labeled cups of salt solutions",
      "An adult cutting equal potato pieces",
      "Weighing a potato piece on the scale",
      "Blotting a piece dry with a paper towel"
    ],
    graphs: [
      { kind: "line", why: "Salt concentration is a number, so a line shows percent mass change." },
      { kind: "table", why: "A table records stiff or floppy notes for each concentration." }
    ],
    vocab: ["osmosis", "cell membrane", "turgor", "concentration", "percent change"],
    tips: {
      question: "Name the salt concentrations (g per 100 mL) and that you measured percent change in mass.",
      background: "Research osmosis and how plant cells gain or lose water.",
      hypothesis: "Write an If... then... because statement about salt and potato mass with a reason.",
      variables: "Salt concentration is independent; percent mass change is dependent. Controls: potato type, piece size, time.",
      materials: "List salt amounts and scale; an adult does all cutting.",
      procedure: "Explain how you blotted each piece the same way before weighing.",
      data: "Record starting mass, final mass, change, and percent change for each piece.",
      graph: "Put salt concentration on the x-axis and average percent change on the y-axis; draw a line at 0%.",
      pictures: "Include a diagram of a plant cell showing water moving.",
      conclusion: "Describe what your percent changes show and explain with osmosis.",
      sources: "Cite a biology textbook and an education site on plant cells."
    }
  },
  "apple-browning": {
    template: "academic",
    altTemplates: ["chemistry-lab", "lab-notebook"],
    palette: { name: "Orchard Crisp", primary: "#b8352f", secondary: "#f4d2cf", accent: "#7ba634", paper: "#fdf8f6", ink: "#2c0f0d" },
    motif: "apple slices next to a lemon-juice dip",
    art: ["apple-slice", "ph-scale", "stopwatch", "measuring-cup", "molecule"],
    photos: [
      "Your five labeled dip bowls",
      "An adult slicing the apples",
      "Dipping a slice for the set time",
      "Slices on labeled plates beside the browning score card"
    ],
    graphs: [
      { kind: "line", why: "Browning score over time is change over time, so draw one line per group." },
      { kind: "table", why: "A table shows every slice's score at each time." }
    ],
    vocab: ["oxidation", "enzyme", "acid", "browning", "antioxidant"],
    tips: {
      question: "Name the lemon-juice concentrations plus the untreated group, and that you scored browning 0–4 over time.",
      background: "Research why cut apples turn brown and how acids can slow enzymes.",
      hypothesis: "Write an If... then... because statement about lemon-juice concentration and browning with a reason.",
      variables: "Lemon-juice concentration is independent; browning score is dependent. Controls: apple variety, slice size, dip time.",
      materials: "List apple variety and juice; an adult cuts the apples.",
      procedure: "Explain how you scored browning fairly using the score card.",
      data: "Record scores at 0, 15, 30, 60, and 120 minutes for each slice and average them.",
      graph: "Put time (min) on the x-axis and average browning score on the y-axis with one line per group.",
      pictures: "Photograph all slices together at each time with the same lighting.",
      conclusion: "Describe what your scores show and explain with oxidation.",
      sources: "Cite a food science extension page."
    }
  },
  "yeast-balloon": {
    template: "academic",
    altTemplates: ["chemistry-lab", "bold-colorful"],
    palette: { name: "Bakery Wheat", primary: "#b98a2f", secondary: "#f3e5c6", accent: "#8b4c9e", paper: "#fdfaf2", ink: "#2b200b" },
    motif: "balloons puffing up on bottles of yeast",
    art: ["yeast-bread", "microscope", "bubbles", "thermometer", "ruler"],
    photos: [
      "Your 12 bottles labeled by sugar amount",
      "Pouring yeast through a paper funnel",
      "Checking water temperature with a thermometer",
      "Measuring balloon circumference with a flexible tape"
    ],
    graphs: [
      { kind: "line", why: "Circumference every 10 minutes is change over time, so draw one line per sugar amount." },
      { kind: "table", why: "A table records each bottle's measurements." }
    ],
    vocab: ["fermentation", "yeast", "carbon dioxide", "respiration", "microorganism"],
    tips: {
      question: "Name the sugar amounts (g) and that you measured balloon circumference (cm) every 10 minutes.",
      background: "Research fermentation and how yeast uses sugar in baking.",
      hypothesis: "Write an If... then... because statement about sugar amount and balloon growth with a reason.",
      variables: "Sugar amount is independent; balloon circumference is dependent. Controls: yeast amount, water temperature, bottle.",
      materials: "List yeast, sugar, water temperature, and balloon type.",
      procedure: "Explain how you measured each balloon at its widest point every 10 minutes.",
      data: "Record each bottle's circumference over 60 minutes and the average per sugar amount.",
      graph: "Put time (min) on the x-axis and average circumference (cm) on the y-axis with one line per sugar amount.",
      pictures: "Photograph all bottles together at each check time.",
      conclusion: "Describe what your measurements show and explain with fermentation.",
      sources: "Cite a biology reference on yeast and a baking science source."
    }
  },
  "diy-periscope": {
    template: "modern-research",
    altTemplates: ["engineering-blueprint", "ocean-explorer"],
    palette: { name: "Submarine Sight", primary: "#2b5e6e", secondary: "#cfe2e7", accent: "#e8b231", paper: "#f6fafb", ink: "#0f2128" },
    motif: "mirrors bouncing light through a tube",
    art: ["periscope", "mirror-reflection", "flashlight-shadow", "ruler", "pencil"],
    photos: [
      "Your cardboard periscope with both mirror windows",
      "Setting the upper mirror angle with the protractor guide",
      "The tall grid poster at a measured distance",
      "Looking through the periscope at the crosshairs"
    ],
    graphs: [
      { kind: "line", why: "Mirror angle is a number, so a line shows how the grid height changes." },
      { kind: "table", why: "A table records whether the whole target was visible." }
    ],
    vocab: ["reflection", "angle of incidence", "angle of reflection", "mirror", "line of sight"],
    tips: {
      question: "Name the upper mirror angles (°) and that you recorded the grid height (cm) at the crosshairs.",
      background: "Research the law of reflection and how periscopes are used.",
      hypothesis: "Write an If... then... because statement about mirror angle and target position with a reason.",
      variables: "Upper mirror angle is independent; grid height is dependent. Controls: lower mirror, distance, eye position.",
      materials: "List tube, mirrors, and the angle guide; an adult uses the craft knife and hot glue.",
      procedure: "Explain how you set each angle and kept your eye in the same place.",
      data: "Record three trials per angle, the average, and whether the whole target was visible.",
      graph: "Put upper mirror angle (°) on the x-axis and average grid height (cm) on the y-axis.",
      pictures: "Draw a ray diagram showing light reflecting off both mirrors.",
      conclusion: "Describe what your readings show and explain with the law of reflection.",
      sources: "Cite a physics education page on reflection."
    }
  },
  "domino-chain": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "minimalist"],
    palette: { name: "Domino Ivory", primary: "#2c2c3a", secondary: "#e2e2ea", accent: "#e64b3c", paper: "#fbfaf6", ink: "#17171f" },
    motif: "a long line of falling dominoes",
    art: ["dominoes", "force-arrows", "stopwatch", "ruler", "clipboard-data"],
    photos: [
      "Your domino chain lined up along the marked paper strip",
      "Measuring spacing between dominoes with a ruler",
      "Starting the slow-motion video before tipping the first domino",
      "Your chain results table"
    ],
    graphs: [
      { kind: "line", why: "Spacing is a number, so a line shows how fall time changes." },
      { kind: "line", why: "An optional second graph shows speed (cm/s) versus spacing." }
    ],
    vocab: ["chain reaction", "potential energy", "kinetic energy", "energy transfer", "speed"],
    tips: {
      question: "Name the spacings (cm) and that you timed the whole chain falling (s).",
      background: "Research energy transfer and how one falling domino tips the next.",
      hypothesis: "Write an If... then... because statement about spacing and fall time with a reason.",
      variables: "Domino spacing is independent; fall time is dependent. Controls: number of dominoes, surface, first push.",
      materials: "List domino count, paper strips, and the video device.",
      procedure: "Explain how you marked spacing and used video to time the chain.",
      data: "Record chain length, three times per spacing, the average, and how many fell.",
      graph: "Put spacing (cm) on the x-axis and average fall time (s) on the y-axis; mark any chain that stopped.",
      pictures: "Use still frames from your slow-motion video.",
      conclusion: "Describe what your times show and explain with energy transfer.",
      sources: "Cite a physics education site on energy."
    }
  },
  "aluminum-foil-boats": {
    template: "ocean-explorer",
    altTemplates: ["engineering-blueprint", "bold-colorful"],
    palette: { name: "Harbor Silver", primary: "#3f6f8c", secondary: "#d4e2eb", accent: "#e0a13a", paper: "#f6f9fb", ink: "#132431" },
    motif: "foil boats floating with pennies aboard",
    art: ["floating-boat", "ocean-waves", "kitchen-scale", "ruler", "balance-scale"],
    photos: [
      "Your four foil hulls: raft, box, bowl, and canoe",
      "Measuring floor size and wall height with a ruler",
      "Adding pennies one at a time to a floating boat",
      "Weighing pennies on the kitchen scale"
    ],
    graphs: [
      { kind: "bar", why: "Hull shapes are categories, so bars compare average load (g)." },
      { kind: "table", why: "A table records hull sizes and each trial." }
    ],
    vocab: ["buoyancy", "displacement", "density", "hull", "Archimedes' principle"],
    tips: {
      question: "Name the four hull shapes and that you measured maximum load (pennies and grams).",
      background: "Research buoyancy and how ships made of metal can float.",
      hypothesis: "Write an If... then... because statement about hull shape and load with a reason.",
      variables: "Hull shape is independent; maximum load is dependent. Controls: foil size, water, penny placement.",
      materials: "List foil sheet size, pennies, and the water tub.",
      procedure: "Explain how you added pennies evenly and what counted as sinking.",
      data: "Record hull size, three trials per shape, average pennies, and average grams.",
      graph: "Put hull shape on the x-axis and average load (g) on the y-axis.",
      pictures: "Draw each hull shape with its measurements.",
      conclusion: "Describe what your loads show and explain with displacement.",
      sources: "Cite a physics education site on buoyancy and a ship design source."
    }
  },
  "disappearing-coin": {
    template: "minimalist",
    altTemplates: ["modern-research", "classic"],
    palette: { name: "Refraction Pearl", primary: "#4a6fa5", secondary: "#dbe4f1", accent: "#c98a2c", paper: "#fafbfd", ink: "#18233a" },
    motif: "a hidden coin appearing as water bends light",
    art: ["water-glass", "convex-lens", "mirror-reflection", "ruler", "measuring-cup"],
    photos: [
      "Your mug with the coin stuck to the bottom center",
      "The ruler marks on the inside of the mug at 0.5 cm steps",
      "Your chin rest set so the coin is just hidden by the rim",
      "A partner pouring water slowly"
    ],
    graphs: [
      { kind: "line", why: "Water depth is a number, so a line shows how the visibility rating changes; one line per trial." },
      { kind: "table", why: "A table records the minimum depth for each trial." }
    ],
    vocab: ["refraction", "light ray", "angle", "line of sight", "medium"],
    tips: {
      question: "State that you added water in 0.5 cm steps and rated coin visibility 0–4.",
      background: "Research refraction and why light bends when it moves from water into air.",
      hypothesis: "Write an If... then... because statement about water depth and visibility with a reason.",
      variables: "Water depth is independent; visibility rating is dependent. Controls: mug, coin, eye position.",
      materials: "List mug type, coin, and chin rest.",
      procedure: "Explain how you kept your head still and poured without moving the coin.",
      data: "Record ratings at each depth for three trials and the minimum depth.",
      graph: "Put water depth (cm) on the x-axis and visibility rating (0–4) on the y-axis.",
      pictures: "Draw a ray diagram showing light bending at the water surface.",
      conclusion: "Describe what your ratings show and explain with refraction.",
      sources: "Cite a physics education page on refraction."
    }
  },
  "plant-transpiration-bags": {
    template: "nature-botany",
    altTemplates: ["wildlife", "classic"],
    palette: { name: "Leafy Canopy", primary: "#3a8a3f", secondary: "#d3ebcf", accent: "#e6b52f", paper: "#f7fcf6", ink: "#142c15" },
    motif: "clear bags misting over on leafy branches",
    art: ["leaf-veins", "sunlight-plant", "water-cycle", "oak-tree", "kitchen-scale"],
    photos: [
      "Bags tied around branches in the sun",
      "Bags tied around branches in the shade",
      "Weighing a bag with its pebble before tying it on",
      "Counting leaves on a branch"
    ],
    graphs: [
      { kind: "bar", why: "Sun, shade, and empty control are categories, so bars compare average water collected." },
      { kind: "table", why: "A table records leaf counts and water per 10 leaves." }
    ],
    vocab: ["transpiration", "stomata", "water vapor", "condensation", "water cycle"],
    tips: {
      question: "Name the light conditions and that you weighed water collected (g) after 6 hours.",
      background: "Research transpiration and the tiny stomata on leaves.",
      hypothesis: "Write an If... then... because statement about sun or shade and water collected with a reason.",
      variables: "Light condition is independent; water collected is dependent. Controls: bag size, time, plant, leaf count.",
      materials: "List bag size, plant type, and scale; ask permission before using a shrub.",
      procedure: "Explain how you tied bags and removed them carefully to keep the water inside.",
      data: "Record leaf count, start and end mass, and water collected per bag.",
      graph: "Put light condition on the x-axis and average water collected (g) on the y-axis.",
      pictures: "Include a diagram of a leaf showing stomata and water vapor.",
      conclusion: "Describe what your masses show and connect to the water cycle.",
      sources: "Cite a plant science page on transpiration."
    }
  },
  "magnet-cardboard-distance": {
    template: "electricity-energy",
    altTemplates: ["bold-colorful", "lab-notebook"],
    palette: { name: "North Pole Crimson", primary: "#b52a3a", secondary: "#f2cfd4", accent: "#2b5fb0", paper: "#fdf7f8", ink: "#2b0c11" },
    motif: "a chain of paper clips hanging from a magnet",
    art: ["horseshoe-magnet", "bar-magnet-field", "magnet-attract", "iron-filings", "ruler"],
    photos: [
      "Your stack of cardboard squares with the magnet on top",
      "Measuring the stack thickness in mm",
      "A chain of paper clips hanging below the cardboard",
      "Adding one more layer of cardboard"
    ],
    graphs: [
      { kind: "line", why: "Distance in mm is a number, so a line shows how clips held changes." },
      { kind: "scatter", why: "Plotting every trial shows the spread at each distance." }
    ],
    vocab: ["magnetic force", "magnetic field", "distance", "attraction", "field lines"],
    tips: {
      question: "Name the distances (mm) set by cardboard layers and that you counted clips held.",
      background: "Research magnetic fields and how force changes with distance.",
      hypothesis: "Write an If... then... because statement about distance and clips held with a reason.",
      variables: "Distance is independent; clips held is dependent. Controls: magnet, clip type, how clips are added.",
      materials: "List magnet type, cardboard size, and clips.",
      procedure: "Explain how you added clips one at a time to build the chain.",
      data: "Record distance and three trials per layer count, then the maximum distance.",
      graph: "Put distance (mm) on the x-axis and average clips held on the y-axis.",
      pictures: "Draw magnetic field lines around your magnet.",
      conclusion: "Describe what your clip counts show and explain with field strength.",
      sources: "Cite a physics education page on magnets."
    }
  },
  "chalk-weathering": {
    template: "earth-geology",
    altTemplates: ["lab-notebook", "classic"],
    palette: { name: "Riverbed Pebble", primary: "#6e7480", secondary: "#e0e2e6", accent: "#3e8fb0", paper: "#f9f9fa", ink: "#1c1f24" },
    motif: "chalk pieces tumbling in jars of water",
    art: ["erosion-river", "rock-layers", "minerals", "kitchen-scale", "stopwatch"],
    photos: [
      "Your labeled jars with chalk pieces",
      "Weighing a chalk piece before shaking",
      "Shaking a jar to the metronome beat",
      "Chalk pieces drying on labeled plates"
    ],
    graphs: [
      { kind: "line", why: "Shaking time is a number, so a line shows how percent lost changes." },
      { kind: "table", why: "A table records starting mass, dry mass, and mass lost." }
    ],
    vocab: ["weathering", "erosion", "abrasion", "sediment", "mass"],
    tips: {
      question: "Name the shaking times (min) and that you measured mass lost (g and %).",
      background: "Research mechanical weathering and how moving water wears down rocks.",
      hypothesis: "Write an If... then... because statement about shaking time and mass lost with a reason.",
      variables: "Shaking time is independent; percent mass lost is dependent. Controls: chalk, water, jar, shaking speed.",
      materials: "List chalk type, jars, and scale.",
      procedure: "Explain how you kept the shaking speed steady and dried chalk before weighing.",
      data: "Record starting mass, dry mass, mass lost, and percent lost for each trial.",
      graph: "Put shaking time (min) on the x-axis and average percent lost on the y-axis.",
      pictures: "Photograph chalk pieces side by side with a ruler.",
      conclusion: "Describe what your measurements show and relate to rocks in rivers.",
      sources: "Cite a geological survey page on weathering."
    }
  },
  "cup-telephone-strings": {
    template: "bold-colorful",
    altTemplates: ["classic", "lab-notebook"],
    palette: { name: "Tin Can Chatter", primary: "#e07b2a", secondary: "#fbe0c8", accent: "#3a6fb0", paper: "#fffaf5", ink: "#2d1707" },
    motif: "two cups linked by a tight string",
    art: ["sound-waves", "string-vibration", "ear-diagram", "speaker", "clipboard-data"],
    photos: [
      "Your four cup phones, each with a different string",
      "Measuring 6 m of string",
      "Partners pulling the string tight in a quiet hallway",
      "Your word lists on a clipboard"
    ],
    graphs: [
      { kind: "bar", why: "String materials are categories, so bars compare average percent correct." },
      { kind: "table", why: "A table records words understood for each trial." }
    ],
    vocab: ["vibration", "medium", "sound waves", "transmission", "tension"],
    tips: {
      question: "Name the four string materials and that you measured percent of words understood.",
      background: "Research how sound travels through solids and why a tight string matters.",
      hypothesis: "Write an If... then... because statement about string material and words understood with a reason.",
      variables: "String material is independent; percent correct is dependent. Controls: cups, length, tension, voice.",
      materials: "List cups, strings, and word lists; an adult makes the holes.",
      procedure: "Explain how you kept the string tight and spoke at the same volume.",
      data: "Record words correct per trial, average, and percent.",
      graph: "Put string material on the x-axis and average percent correct on the y-axis.",
      pictures: "Include a diagram showing sound traveling from cup to string to cup.",
      conclusion: "Describe what your scores show and explain how sound moved through each string.",
      sources: "Cite a sound science education page."
    }
  },
  "sundial-shadows": {
    template: "outer-space",
    altTemplates: ["earth-geology", "classic"],
    palette: { name: "Sundial Bronze", primary: "#a8742a", secondary: "#f1e1c4", accent: "#3a64a8", paper: "#fdf9f1", ink: "#2a1d09" },
    motif: "a gnomon's shadow sweeping across a dial",
    art: ["sun-rays", "compass", "moon-phases", "ruler", "clipboard-data"],
    photos: [
      "Your sundial board with the upright gnomon",
      "Using a compass to line the board up with north",
      "Marking the shadow tip at a set time",
      "Measuring shadow length with a ruler"
    ],
    graphs: [
      { kind: "line", why: "Time of day is continuous, so a line shows how shadow length changes." },
      { kind: "line", why: "An optional second line shows shadow direction in degrees." }
    ],
    vocab: ["gnomon", "shadow", "rotation", "solar noon", "angle"],
    tips: {
      question: "State that you measured shadow length (cm) and direction (degrees) every hour.",
      background: "Research how people used sundials to tell time and why shadows move during the day.",
      hypothesis: "Write an If... then... because statement about time of day and shadow length with a reason.",
      variables: "Time of day is independent; shadow length and direction are dependent. Controls: same gnomon, spot, board position.",
      materials: "List board, gnomon height, compass, and protractor.",
      procedure: "Explain how you lined up north and marked the shadow tip each hour.",
      data: "Record clock time, shadow length, direction, and weather notes.",
      graph: "Put time of day on the x-axis and shadow length (cm) on the y-axis.",
      pictures: "Photograph the board with all your marks at the end of the day.",
      conclusion: "Describe what your measurements show and explain the sun's apparent path.",
      sources: "Cite an astronomy education page on sundials; never look directly at the sun."
    }
  },
  "ramp-friction-angle": {
    template: "modern-research",
    altTemplates: ["lab-notebook", "engineering-blueprint"],
    palette: { name: "Sandpaper Sienna", primary: "#a0522d", secondary: "#f0d9c9", accent: "#2f7d8c", paper: "#fdf8f4", ink: "#2a150a" },
    motif: "a block about to slide down a tilted board",
    art: ["ramp-incline", "force-arrows", "toy-car-ramp", "ruler", "balance-scale"],
    photos: [
      "Your board covered with one test surface",
      "The four surface materials cut to size",
      "Raising the board slowly with thin books",
      "Reading the angle with a protractor or angle app"
    ],
    graphs: [
      { kind: "bar", why: "Surfaces are categories, so bars compare average sliding angle." },
      { kind: "table", why: "A table records all five trials per surface." }
    ],
    vocab: ["friction", "static friction", "incline", "normal force", "surface texture"],
    tips: {
      question: "Name the ramp surfaces and that you measured the sliding angle (°).",
      background: "Research friction and what makes surfaces grip or slide.",
      hypothesis: "Write an If... then... because statement about surface and sliding angle with a reason.",
      variables: "Ramp surface is independent; sliding angle is dependent. Controls: block, board, how slowly you raise it.",
      materials: "List board, surfaces, block, and protractor.",
      procedure: "Explain how you raised the board slowly and read the angle the moment the block moved.",
      data: "Record five trials per surface and an average.",
      graph: "Put surface type on the x-axis and average sliding angle (°) on the y-axis.",
      pictures: "Draw a force diagram of the block on the ramp.",
      conclusion: "Describe what your angles show and explain with friction.",
      sources: "Cite a physics education site on friction."
    }
  },
  "floating-egg-salt": {
    template: "ocean-explorer",
    altTemplates: ["chemistry-lab", "minimalist"],
    palette: { name: "Salty Sea Glass", primary: "#3a8f9c", secondary: "#d2ecef", accent: "#e8b13a", paper: "#f5fbfc", ink: "#0f2b30" },
    motif: "an egg rising in salt water",
    art: ["floating-egg", "egg", "dissolving-cup", "kitchen-scale", "ocean-waves"],
    photos: [
      "Your tall glass with 500 mL of water and an egg on the bottom",
      "Weighing 10 g of salt",
      "Stirring salt in gently with a long spoon",
      "Your egg position chart"
    ],
    graphs: [
      { kind: "bar", why: "One bar per egg plus an average bar compares concentration needed to float." },
      { kind: "table", why: "A table records the egg's position after each 10 g of salt." }
    ],
    vocab: ["density", "buoyancy", "solution", "concentration", "salinity"],
    tips: {
      question: "State that you added salt 10 g at a time and recorded the egg's position.",
      background: "Research density and why things float more easily in salty water like the ocean.",
      hypothesis: "Write an If... then... because statement about salt and the egg floating with a reason.",
      variables: "Salt dissolved is independent; egg position is dependent. Controls: water volume, glass, egg handling.",
      materials: "List water volume, salt, and scale; wash hands after handling raw eggs.",
      procedure: "Explain how you stirred until the salt dissolved before checking the egg.",
      data: "Record position at each salt amount and the salt needed to rise and float.",
      graph: "Put egg number on the x-axis and concentration to float (g per 100 mL) on the y-axis, plus an average bar.",
      pictures: "Photograph the egg at each position stage from the side.",
      conclusion: "Describe what your measurements show and explain with density.",
      sources: "Cite an oceanography education page on salinity."
    }
  },
  "sunscreen-uv-beads": {
    template: "bold-colorful",
    altTemplates: ["modern-research", "lab-notebook"],
    palette: { name: "Beach Day UV", primary: "#e0a51a", secondary: "#fbecbd", accent: "#7a3fb8", paper: "#fffcf2", ink: "#2c2005" },
    motif: "color-changing beads under a bright sun",
    art: ["uv-sun", "sun-rays", "spectrum-bands", "stopwatch", "kitchen-scale"],
    photos: [
      "Your UV beads in labeled plastic sheets",
      "Spreading a weighed amount of sunscreen with a cotton swab",
      "Your colored-pencil 0–4 color chart",
      "Carrying beads from shade into sunlight with a timer"
    ],
    graphs: [
      { kind: "bar", why: "Barrier types are categories, so bars compare average color rating." },
      { kind: "table", why: "A table records each trial's rating." }
    ],
    vocab: ["ultraviolet", "SPF", "radiation", "wavelength", "absorb"],
    tips: {
      question: "Name the barrier types (plain plastic, no-SPF lotion, SPF 15, 30, 50) and that you rated bead color 0–4.",
      background: "Research ultraviolet light and what SPF numbers mean.",
      hypothesis: "Write an If... then... because statement about SPF and bead color with a reason.",
      variables: "Barrier is independent; color rating is dependent. Controls: lotion amount, time in sun, bead color.",
      materials: "List beads and sunscreens by SPF number, not brand.",
      procedure: "Explain how you used the same amount of lotion and timed 30 seconds in the sun.",
      data: "Record three ratings per barrier and the average.",
      graph: "Put barrier type on the x-axis and average color rating (0–4) on the y-axis.",
      pictures: "Show your color chart with one example of each number.",
      conclusion: "Describe what your ratings show and connect to protecting skin.",
      sources: "Cite a health agency page on sun safety and a physics page on UV."
    }
  },
  "spoon-heat-conduction": {
    template: "lab-notebook",
    altTemplates: ["classic", "chemistry-lab"],
    palette: { name: "Warm Kitchen Copper", primary: "#b45f32", secondary: "#f2d9c8", accent: "#4f86b0", paper: "#fdf8f4", ink: "#2c1609" },
    motif: "spoons standing in a warm mug with butter dabs",
    art: ["heat-waves", "thermometer", "insulated-cup", "stopwatch", "measuring-cup"],
    photos: [
      "Your metal, plastic, and wood spoons side by side",
      "Measuring butter dabs with a 1/4 teaspoon",
      "The thermometer in the warm water (adult pours)",
      "All three spoons in the mug with the timer started"
    ],
    graphs: [
      { kind: "bar", why: "Spoon materials are categories, so bars compare average melting time." },
      { kind: "table", why: "A table records water starting temperature for each trial." }
    ],
    vocab: ["conduction", "conductor", "insulator", "thermal energy", "heat transfer"],
    tips: {
      question: "Name the spoon materials and that you timed butter sliding (s).",
      background: "Research conduction and why some materials are good conductors or insulators.",
      hypothesis: "Write an If... then... because statement about spoon material and melting time with a reason.",
      variables: "Spoon material is independent; time to slide is dependent. Controls: butter amount, height on spoon, water temperature.",
      materials: "List spoons and thermometer; an adult handles the warm water.",
      procedure: "Explain how you placed butter at the same height on each spoon.",
      data: "Record water starting temperature and three trials per spoon.",
      graph: "Put spoon material on the x-axis and average melting time (s) on the y-axis.",
      pictures: "Include a diagram with arrows showing heat moving up a spoon.",
      conclusion: "Describe what your times show and explain with conduction.",
      sources: "Cite a physics education site on heat transfer."
    }
  },
  "shock-absorber-clay": {
    template: "engineering-blueprint",
    altTemplates: ["lab-notebook", "bold-colorful"],
    palette: { name: "Cushion Coral", primary: "#d1563f", secondary: "#f7d6cf", accent: "#3e8f86", paper: "#fff8f6", ink: "#2e110b" },
    motif: "a clay ball dropping onto soft cushions",
    art: ["spring-coil", "force-arrows", "ruler", "kitchen-scale", "balance-scale"],
    photos: [
      "Your cushioning materials cut to 15 × 15 cm squares",
      "Weighing and rolling identical clay balls",
      "Dropping a clay ball from the taped height",
      "Measuring the flat spot with a millimeter ruler"
    ],
    graphs: [
      { kind: "bar", why: "Cushion materials are categories, so bars compare average flat-spot width." },
      { kind: "table", why: "A table records all three trials per material." }
    ],
    vocab: ["impact", "force", "energy absorption", "cushioning", "deformation"],
    tips: {
      question: "Name the cushioning materials and that you measured flat-spot width (mm).",
      background: "Research how cushions and shock absorbers spread out the force of an impact.",
      hypothesis: "Write an If... then... because statement about cushion material and flat-spot width with a reason.",
      variables: "Cushioning material is independent; flat-spot width is dependent. Controls: clay mass, drop height, cushion size.",
      materials: "List clay, cushions, and drop height.",
      procedure: "Explain how you rolled a fresh round ball for each drop.",
      data: "Record three widths per material and the average.",
      graph: "Put cushioning material on the x-axis and average flat-spot width (mm) on the y-axis.",
      pictures: "Photograph the flattened balls in a row with a ruler.",
      conclusion: "Describe what your widths show and connect to helmets or packaging.",
      sources: "Cite an engineering page on impact protection."
    }
  },
  "soil-pore-space": {
    template: "earth-geology",
    altTemplates: ["lab-notebook", "minimalist"],
    palette: { name: "Gravel Garden", primary: "#7d6a4f", secondary: "#e8e0d2", accent: "#3f86ad", paper: "#faf8f4", ink: "#261f15" },
    motif: "water filling the gaps between grains",
    art: ["soil-layers", "minerals", "measuring-cup", "water-drop", "magnifying-glass"],
    photos: [
      "Your cups filled to the 200 mL mark with each material",
      "Marking the 200 mL line on a cup",
      "Pouring measured water into a cup of gravel",
      "A close-up of grains through a magnifying glass"
    ],
    graphs: [
      { kind: "bar", why: "Materials are categories, so bars compare average porosity (%)." },
      { kind: "table", why: "A table records water needed for each trial." }
    ],
    vocab: ["porosity", "pore space", "grain size", "groundwater", "aquifer"],
    tips: {
      question: "Name the four materials and that you measured water needed to fill the spaces (mL and %).",
      background: "Research porosity and how groundwater is stored in soil and rock.",
      hypothesis: "Write an If... then... because statement about material and porosity with a reason.",
      variables: "Material type is independent; porosity is dependent. Controls: material volume, cup, pouring method.",
      materials: "List each dry material and the measuring cup.",
      procedure: "Explain how you poured slowly until water reached the top of the material.",
      data: "Record three trials per material, the average, and porosity percent.",
      graph: "Put material on the x-axis and average porosity (%) on the y-axis.",
      pictures: "Photograph each dry material up close with a ruler.",
      conclusion: "Describe what your porosity values show and relate to groundwater.",
      sources: "Cite a geological survey page on groundwater."
    }
  },
  "shadow-size-distance": {
    template: "modern-research",
    altTemplates: ["minimalist", "bold-colorful"],
    palette: { name: "Shadow Theater", primary: "#3a3f6b", secondary: "#d9dbeb", accent: "#f2b630", paper: "#f9f9fc", ink: "#16182b" },
    motif: "a flashlight casting a growing shadow",
    art: ["flashlight-shadow", "light-bulb", "ruler", "mirror-reflection", "clipboard-data"],
    photos: [
      "Your cardboard shape standing on the craft stick",
      "The meter stick taped to the table between light and shape",
      "Moving the flashlight to a new distance",
      "Measuring the shadow on the white screen"
    ],
    graphs: [
      { kind: "line", why: "Distance is a number, so a line shows how shadow height changes." },
      { kind: "line", why: "Add a second line for shadow width." }
    ],
    vocab: ["light source", "opaque", "shadow", "umbra", "straight-line travel of light"],
    tips: {
      question: "Name the light-to-object distances (cm) and that you measured shadow height and width (cm).",
      background: "Research how light travels in straight lines and how shadows form.",
      hypothesis: "Write an If... then... because statement about distance and shadow size with a reason.",
      variables: "Light-to-object distance is independent; shadow height and width are dependent. Controls: shape, screen distance, flashlight.",
      materials: "List flashlight type, shape size, and screen.",
      procedure: "Explain how you kept the shape and screen fixed while moving only the light.",
      data: "Record three heights per distance, averages, width, and edge sharpness.",
      graph: "Put distance (cm) on the x-axis and average shadow height (cm) on the y-axis.",
      pictures: "Draw a ray diagram from the light past the shape to the screen.",
      conclusion: "Describe what your measurements show and explain with straight-line light.",
      sources: "Cite a physics education page on light and shadows."
    }
  },
  "lung-model": {
    template: "academic",
    altTemplates: ["modern-research", "classic"],
    palette: { name: "Breath of Life Rose", primary: "#c25a6e", secondary: "#f5d8de", accent: "#3f7fb0", paper: "#fdf8f9", ink: "#2d1218" },
    motif: "balloon lungs inflating inside a bottle chest",
    art: ["lungs", "respiratory-system", "stethoscope", "ruler", "heart"],
    photos: [
      "Your bottle model with two balloon lungs inside",
      "Sealing the bottle neck with modeling clay",
      "Pulling the diaphragm down a measured distance",
      "The grid paper strip behind the balloons for measuring"
    ],
    graphs: [
      { kind: "line", why: "Pull distance is a number, so a line shows how balloon width changes." },
      { kind: "table", why: "A table compares the sealed model with a leaky model." }
    ],
    vocab: ["diaphragm", "lungs", "air pressure", "inhale", "respiratory system"],
    tips: {
      question: "Name the diaphragm pull distances (cm) and that you measured balloon lung width (cm).",
      background: "Research how the diaphragm helps you breathe and how air pressure moves air into the lungs.",
      hypothesis: "Write an If... then... because statement about pull distance and lung width with a reason.",
      variables: "Diaphragm pull distance is independent; balloon width is dependent. Controls: bottle, balloons, seal.",
      materials: "List bottle size, balloons (latex-free if needed), and connector.",
      procedure: "Explain how you measured the pull distance and read width against grid paper.",
      data: "Record left and right lung widths for three trials and the average.",
      graph: "Put diaphragm pull (cm) on the x-axis and average balloon width (cm) on the y-axis.",
      pictures: "Pair a photo of your model with a labeled diagram of real lungs.",
      conclusion: "Describe what your widths show and explain how your model compares with real breathing.",
      sources: "Cite a health or anatomy education site."
    }
  },
  "ocean-currents-model": {
    template: "ocean-explorer",
    altTemplates: ["earth-geology", "modern-research"],
    palette: { name: "Deep Current Blue", primary: "#1f5e96", secondary: "#cfe0f0", accent: "#e0573f", paper: "#f5f9fc", ink: "#0c2034" },
    motif: "cold blue water sliding under warm water in a tank",
    art: ["ocean-currents", "ocean-waves", "thermometer", "fish-school", "stopwatch"],
    photos: [
      "Your clear tank filled with room-temperature water",
      "The 30 cm travel mark taped on the tank bottom",
      "Checking a colored sample's temperature",
      "Gently releasing a sample with the syringe at one end"
    ],
    graphs: [
      { kind: "bar", why: "Each sample temperature gets a bar for average travel time." },
      { kind: "line", why: "Temperature is a number, so a line can also show the trend." }
    ],
    vocab: ["density", "convection", "ocean current", "thermohaline circulation", "temperature"],
    tips: {
      question: "Name the sample temperatures (°C) and that you timed travel 30 cm along the bottom.",
      background: "Research how temperature changes water density and drives deep ocean currents.",
      hypothesis: "Write an If... then... because statement about sample temperature and travel time with a reason.",
      variables: "Sample temperature is independent; travel time is dependent. Controls: tank water, sample volume, release spot.",
      materials: "List tank size, syringe, and coloring.",
      procedure: "Explain how you released samples gently at the same spot and height.",
      data: "Record tank and sample temperature, whether it sank, three times, and an average.",
      graph: "Put sample temperature (°C) on the x-axis and average travel time (s) on the y-axis; mark samples that never reached the line.",
      pictures: "Film from the side against white paper so the colors stand out.",
      conclusion: "Describe what your times show and relate them to real ocean currents.",
      sources: "Cite an ocean agency education page on currents."
    }
  },
  "eye-model-lens": {
    template: "academic",
    altTemplates: ["modern-research", "minimalist"],
    palette: { name: "Iris Hazel", primary: "#5a7d3c", secondary: "#e0ead3", accent: "#8a4fb0", paper: "#f9fbf6", ink: "#1d2913" },
    motif: "a lens focusing an arrow onto a screen like an eye",
    art: ["eye", "convex-lens", "flashlight-shadow", "ruler", "magnifying-glass"],
    photos: [
      "Your lens, screen, and arrow target lined up on the meter stick",
      "The flashlight behind the cut-out arrow",
      "Sliding the screen to find the sharpest image",
      "Measuring image height with a ruler"
    ],
    graphs: [
      { kind: "line", why: "Object distance is a number, so a line shows how image distance changes." },
      { kind: "table", why: "A table records image height and whether it was upside down." }
    ],
    vocab: ["convex lens", "focal length", "retina", "image", "refraction"],
    tips: {
      question: "Name the object distances (cm) and that you measured image distance (cm) where the image was sharpest.",
      background: "Research how the eye's lens focuses images on the retina.",
      hypothesis: "Write an If... then... because statement about object distance and image distance with a reason.",
      variables: "Object distance is independent; image distance is dependent. Controls: lens, arrow, room darkness.",
      materials: "List lens, screen, flashlight, and meter stick.",
      procedure: "Explain how you decided when the image was sharpest.",
      data: "Record three image distances per object distance, the average, height, and orientation.",
      graph: "Put object distance (cm) on the x-axis and average image distance (cm) on the y-axis.",
      pictures: "Pair your setup photo with a labeled diagram of the human eye.",
      conclusion: "Describe what your distances show and compare your model with the real eye.",
      sources: "Cite an anatomy education page on the eye and a physics page on lenses."
    }
  },
  "tsunami-barriers": {
    template: "ocean-explorer",
    altTemplates: ["engineering-blueprint", "earth-geology"],
    palette: { name: "Coastal Defense", primary: "#1c6f8a", secondary: "#cde6ee", accent: "#d98a2b", paper: "#f4fafc", ink: "#0b2630" },
    motif: "a wave rushing toward a model shoreline",
    art: ["tsunami-wave", "ocean-waves", "coral-reef", "blueprint-house", "ruler"],
    photos: [
      "Your sloped sand beach at one end of the bin",
      "Each barrier type built in place",
      "The paddle and stopper block used to make waves",
      "Model houses lined up on the beach"
    ],
    graphs: [
      { kind: "bar", why: "Barrier types are categories, so bars compare average run-up distance." },
      { kind: "table", why: "A table records houses wet or moved for each barrier." }
    ],
    vocab: ["tsunami", "run-up", "breakwater", "seawall", "coastal engineering"],
    tips: {
      question: "Name the barrier types and that you measured wave run-up (cm).",
      background: "Research how tsunamis form and how coastal barriers protect towns.",
      hypothesis: "Write an If... then... because statement about barrier type and run-up with a reason.",
      variables: "Barrier type is independent; run-up distance is dependent. Controls: water depth, paddle push, beach slope.",
      materials: "List bin size, sand, barrier materials, and model houses.",
      procedure: "Explain how you made the same wave each time and rebuilt the beach between trials.",
      data: "Record water depth, three run-up trials, the average, and houses wet or moved.",
      graph: "Put barrier type on the x-axis and average run-up (cm) on the y-axis.",
      pictures: "Film from the side and use still frames of the wave.",
      conclusion: "Describe what your run-up distances show and connect to real coastlines.",
      sources: "Cite a weather or ocean agency page on tsunamis."
    }
  },
  "glacier-erosion": {
    template: "earth-geology",
    altTemplates: ["ocean-explorer", "lab-notebook"],
    palette: { name: "Glacial Ice Blue", primary: "#3d7fa8", secondary: "#d6e8f3", accent: "#8c6a45", paper: "#f6fafd", ink: "#122636" },
    motif: "an ice block carving grooves into clay",
    art: ["glacier", "rock-layers", "erosion-river", "ice-cube", "magnifying-glass"],
    photos: [
      "Your frozen glacier blocks with sand or gravel on the bottom",
      "The rolled clay surface between the craft-stick guides",
      "Sliding a weighted glacier across the clay",
      "Measuring a groove with a toothpick and ruler"
    ],
    graphs: [
      { kind: "bar", why: "Glacier types are categories, so bars compare average groove depth." },
      { kind: "table", why: "A table records the number of grooves too." }
    ],
    vocab: ["glacier", "erosion", "abrasion", "striations", "sediment"],
    tips: {
      question: "Name the materials frozen into the glacier bottoms and that you measured groove depth (mm).",
      background: "Research how glaciers move and scrape the land beneath them.",
      hypothesis: "Write an If... then... because statement about embedded material and groove depth with a reason.",
      variables: "Material in the glacier is independent; groove depth is dependent. Controls: weight, number of slides, clay.",
      materials: "List containers, sand, gravel, clay, and weight; use mitts for handling ice.",
      procedure: "Explain how you slid each glacier 20 times with the same weight.",
      data: "Record groove count and three depths per trial with averages.",
      graph: "Put glacier type on the x-axis and average groove depth (mm) on the y-axis.",
      pictures: "Take close-ups of the grooves with a ruler for scale.",
      conclusion: "Describe what your groove measurements show and relate them to scratched rocks found near glaciers.",
      sources: "Cite a geological survey page on glaciers."
    }
  },
  "heart-pump-model": {
    template: "academic",
    altTemplates: ["bold-colorful", "modern-research"],
    palette: { name: "Heartbeat Red", primary: "#b8232f", secondary: "#f4ccd0", accent: "#2f6fa8", paper: "#fdf7f7", ink: "#2c0a0d" },
    motif: "a jar pump pushing red water like a beating heart",
    art: ["heart", "stethoscope", "measuring-cup", "stopwatch", "lungs"],
    photos: [
      "Your jar heart with the balloon top and straws",
      "The metronome app set to a beat",
      "Pumping in time with the metronome",
      "Measuring pumped water in a measuring cup"
    ],
    graphs: [
      { kind: "line", why: "Pumping rate is a number, so a line shows how volume pumped changes." },
      { kind: "table", why: "A table records volume per beat and the no-valve comparison." }
    ],
    vocab: ["heart rate", "circulatory system", "valve", "blood vessel", "pump"],
    tips: {
      question: "Name the pumping rates (beats per minute) and that you measured water pumped in 1 minute (mL).",
      background: "Research how the heart pumps blood and how valves keep it moving one way.",
      hypothesis: "Write an If... then... because statement about pumping rate and volume with a reason.",
      variables: "Pumping rate is independent; volume per minute is dependent. Controls: press depth, jar, straws.",
      materials: "List jar, balloons, straws, and metronome app.",
      procedure: "Explain how you pressed the same depth on every beat.",
      data: "Record three trials per rate, the average, and volume per beat.",
      graph: "Put pumping rate (bpm) on the x-axis and average volume per minute (mL) on the y-axis.",
      pictures: "Pair your model photo with a labeled diagram of the real heart.",
      conclusion: "Describe what your volumes show and compare your model with the heart God designed.",
      sources: "Cite a heart health organization page and an anatomy reference."
    }
  },
  "mars-rover-wheels": {
    template: "outer-space",
    altTemplates: ["engineering-blueprint", "electricity-energy"],
    palette: { name: "Red Planet Rust", primary: "#b5442a", secondary: "#f2d2c6", accent: "#3a6fa8", paper: "#fdf7f5", ink: "#2c100a" },
    motif: "a rover rolling across sandy red terrain",
    art: ["mars-rover", "planet-ringed", "gears", "battery-cell", "stopwatch"],
    photos: [
      "Your rover chassis with motors and battery holder",
      "The four wheel sets laid out side by side",
      "Your 1 m sandy Mars course in the tray",
      "Weighing the rover on the kitchen scale"
    ],
    graphs: [
      { kind: "comparison", why: "A double bar graph shows success rate and average crossing time for each wheel design." },
      { kind: "bar", why: "Two separate bar graphs work too, one for each measurement." }
    ],
    vocab: ["traction", "terrain", "torque", "grousers", "rover"],
    tips: {
      question: "Name the four wheel designs and the two measurements: crossing time (s) and success rate out of 5.",
      background: "Research how real rovers are designed to cross rocky and sandy ground.",
      hypothesis: "Write an If... then... because statement about wheel design and success with a reason.",
      variables: "Wheel design is independent; time and success rate are dependent. Controls: rover mass, motors, battery, course.",
      materials: "List motors, battery holder, wheels, and course materials; an adult uses hot glue.",
      procedure: "Explain how you reset the course between runs and what counted as stuck.",
      data: "Record rover mass, five runs per design, success rate, and flat-floor times.",
      graph: "Put wheel design on the x-axis with one bar for success rate and one for average time.",
      pictures: "Photograph each wheel design up close.",
      conclusion: "Describe what your runs show and compare your designs with real rover wheels.",
      sources: "Cite a space agency rover page and an engineering source."
    }
  },
  "weather-station": {
    template: "earth-geology",
    altTemplates: ["modern-research", "academic"],
    palette: { name: "Forecast Sky", primary: "#2d6fb5", secondary: "#d1e2f4", accent: "#f0a830", paper: "#f6f9fd", ink: "#0f2136" },
    motif: "homemade instruments under a changing sky",
    art: ["anemometer", "rain-gauge", "thermometer", "storm-cloud", "compass", "sun-cloud"],
    photos: [
      "Your rain gauge with its millimeter scale",
      "Your cup anemometer and wind vane mounted outside",
      "Your jar barometer with the pointer and scale",
      "Writing a reading in your weather notebook"
    ],
    graphs: [
      { kind: "line", why: "Readings over 14 days are change over time; plot your temperature and the official temperature together." },
      { kind: "bar", why: "A bar graph shows daily rainfall." },
      { kind: "scatter", why: "Optional: anemometer rotations per minute versus official wind speed." }
    ],
    vocab: ["air pressure", "barometer", "anemometer", "precipitation", "forecast"],
    tips: {
      question: "State that you compared your instruments with official data over 14 days and looked at pressure and rain.",
      background: "Research how each instrument works and how meteorologists forecast weather.",
      hypothesis: "Write an If... then... because statement about air pressure changes and rain with a reason.",
      variables: "This is an observational study over time; list each measured quantity and what you kept the same, like placement.",
      materials: "List the parts of each instrument and where you mounted them.",
      procedure: "Explain your reading times each day and where you got official data.",
      data: "Use the daily log and the accuracy summary table.",
      graph: "Put date on the x-axis and temperature on the y-axis, with your readings and official readings as two lines.",
      pictures: "Show each instrument with a labeled close-up.",
      conclusion: "Describe how closely your instruments matched official data and what the pressure readings showed.",
      sources: "Cite your official weather data source and a meteorology reference."
    }
  },
  "robotic-hand": {
    template: "engineering-blueprint",
    altTemplates: ["academic", "modern-research"],
    palette: { name: "Bionic Blueprint", primary: "#2a5d8a", secondary: "#cfdeec", accent: "#e8833a", paper: "#f5f8fb", ink: "#0f2134" },
    motif: "a cardboard hand gripping a cup",
    art: ["hand-bones", "pulley", "lever", "kitchen-scale", "stopwatch"],
    photos: [
      "Your cardboard hand with straw segments and strings",
      "The four grip pad materials cut to fingertip size",
      "Adding washers to the cup load",
      "The hand lifting the cup 10 cm next to a ruler"
    ],
    graphs: [
      { kind: "bar", why: "Grip pad materials are categories, so bars compare average load held." },
      { kind: "table", why: "A table records how the cup slipped or fell." }
    ],
    vocab: ["prosthetic", "tendon", "friction", "grip", "biomedical engineering"],
    tips: {
      question: "Name the grip pad materials and that you measured the greatest load (g) held for 10 seconds.",
      background: "Research how tendons move fingers and how prosthetic hands help people.",
      hypothesis: "Write an If... then... because statement about pad material and load with a reason.",
      variables: "Grip pad material is independent; greatest load is dependent. Controls: hand, cup, lift height, hold time.",
      materials: "List cardboard, straws, string, pads, and load; an adult uses hot glue.",
      procedure: "Explain how you added load and what counted as a successful hold.",
      data: "Record three trials per material, the average, and how the cup slipped.",
      graph: "Put grip pad material on the x-axis and average load held (g) on the y-axis.",
      pictures: "Pair a photo of your hand with a diagram of real hand bones and tendons.",
      conclusion: "Describe what your loads show and connect to prosthetic design.",
      sources: "Cite a biomedical engineering education page."
    }
  },
  "light-spectrometer": {
    template: "outer-space",
    altTemplates: ["modern-research", "bold-colorful"],
    palette: { name: "Prism Night", primary: "#4b3d9e", secondary: "#dcd8f2", accent: "#e8a628", paper: "#f9f8fd", ink: "#17133a" },
    motif: "rainbow bands spreading from a slit of light",
    art: ["spectrum-bands", "prism-rainbow", "light-bulb", "telescope", "ruler"],
    photos: [
      "Your spectrometer box with the slit and disc piece",
      "The millimeter scale taped near the viewing window",
      "Aiming the spectrometer at one light source",
      "Coloring your spectrum chart with colored pencils"
    ],
    graphs: [
      { kind: "comparison", why: "A stacked spectrum chart compares the colors and bright bands of each light side by side." },
      { kind: "table", why: "A table records band positions in mm for each trial." }
    ],
    vocab: ["spectrum", "diffraction", "wavelength", "emission lines", "visible light"],
    tips: {
      question: "Name the light sources and that you recorded colors, band type, and band positions (mm).",
      background: "Research how a diffraction grating splits light and what makes spectra different.",
      hypothesis: "Write an If... then... because statement about one light source's spectrum with a reason.",
      variables: "Light source is independent; colors and band positions are dependent. Controls: spectrometer, distance, room light.",
      materials: "List box, disc piece, scale, and light sources; an adult cuts the disc; never aim it at the sun.",
      procedure: "Explain how you held the spectrometer at the same distance from each light.",
      data: "Record continuous or bands, colors, and band positions for three trials.",
      graph: "Draw a horizontal mm scale for each source and color in where its colors appear.",
      pictures: "Photograph the spectrum through the window with a phone if you can.",
      conclusion: "Describe how the spectra compared in your observations.",
      sources: "Cite a physics education page on spectra and an astronomy source on spectroscopy."
    }
  },
  "seismograph-model": {
    template: "earth-geology",
    altTemplates: ["engineering-blueprint", "modern-research"],
    palette: { name: "Fault Line Slate", primary: "#4f5b66", secondary: "#dadfe4", accent: "#d4572f", paper: "#f8f9fa", ink: "#1a1f24" },
    motif: "a pen tracing wiggles on a paper strip",
    art: ["seismograph", "rock-layers", "pendulum", "ruler", "kitchen-scale"],
    photos: [
      "Your box frame with the hanging cup and marker",
      "The paper strip feeding through the guides",
      "Measuring drop height above the table",
      "Measuring the largest wiggle from the center line"
    ],
    graphs: [
      { kind: "line", why: "Drop height is a number, so a line shows how wave amplitude changes." },
      { kind: "table", why: "A table records how long the shaking lasted." }
    ],
    vocab: ["seismograph", "amplitude", "seismic waves", "magnitude", "inertia"],
    tips: {
      question: "Name the drop heights (cm) and that you measured wave amplitude (mm).",
      background: "Research how seismographs record earthquakes and what amplitude means.",
      hypothesis: "Write an If... then... because statement about drop height and amplitude with a reason.",
      variables: "Drop height is independent; amplitude is dependent. Controls: dropped weight, drop spot, paper speed.",
      materials: "List box, cup, marker, paper roll, and weight; keep hands clear of the drop spot.",
      procedure: "Explain how you pulled paper at a steady speed and dropped the weight the same way.",
      data: "Record three amplitudes per height, the average, and shaking length in beats.",
      graph: "Put drop height (cm) on the x-axis and average amplitude (mm) on the y-axis.",
      pictures: "Tape your actual paper recordings to the board, labeled by height.",
      conclusion: "Describe what your amplitudes show and compare your model with real seismographs.",
      sources: "Cite a geological survey earthquake page."
    }
  }
};

export default PROJECT_CONFIGS;

/* Additional low-cost project configurations. Existing configurations unchanged. */
Object.assign(PROJECT_CONFIGS, {
  "pencil-eraser-battle": {
    "template": "lab-notebook",
    "altTemplates": [
      "classic",
      "minimalist"
    ],
    "palette": {
      "name": "Graphite and Sage",
      "primary": "#385943",
      "secondary": "#d8e5db",
      "accent": "#d2a143",
      "paper": "#f8fbf6",
      "ink": "#233328"
    },
    "motif": "compare eraser marks, graphite and paper texture",
    "art": [
      "project-expansion-pencil-eraser-battle",
      "pencil",
      "magnifying-glass",
      "ruler",
      "clipboard-data"
    ],
    "photos": [
      "Your labeled graphite test marks before erasing",
      "The same paper after equal strokes under unchanged lighting",
      "Your reference darkness scale beside the samples"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: eraser type on x-axis and mean remaining darkness score on y-axis. Lower means cleaner."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Eraser type",
      "yLabel": "Mean remaining darkness (0–5)",
      "series": [
        {
          "name": "Mean remaining darkness (0–5)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Rubber",
          "values": [
            ""
          ]
        },
        {
          "label": "Vinyl",
          "values": [
            ""
          ]
        },
        {
          "label": "Art gum",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "graphite",
      "abrasion",
      "friction",
      "surface texture",
      "visual rating"
    ],
    "tips": {
      "question": "State your testable question: Which eraser type removes graphite most effectively? Explain in your own words why it matters.",
      "background": "Research why graphite clings to paper and how erasers lift or abrade it. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about eraser type. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Eraser type. What you measure: Remaining graphite darkness (rating from 0 to 5). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh marks for each eraser.",
      "graph": "Bar graph: eraser type on x-axis and mean remaining darkness score on y-axis. Lower means cleaner. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Your labeled graphite test marks before erasing; The same paper after equal strokes under unchanged lighting; Your reference darkness scale beside the samples. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "sticky-tape-showdown": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Adhesion Lab",
      "primary": "#245b79",
      "secondary": "#cfe1ec",
      "accent": "#d9a62c",
      "paper": "#f5fafc",
      "ink": "#1c3040"
    },
    "motif": "equal tape strips and supported loads",
    "art": [
      "project-expansion-sticky-tape-showdown",
      "force-arrows",
      "balance-scale",
      "ruler",
      "clipboard-data"
    ],
    "photos": [
      "The test surface with equal tape strips labeled",
      "Your protected catch tray and low test loads",
      "The tape at the first sign of detachment"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: tape type on x-axis, mean number of coins held on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Tape type",
      "yLabel": "Mean coins supported",
      "series": [
        {
          "name": "Mean coins supported",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Clear",
          "values": [
            ""
          ]
        },
        {
          "label": "Masking",
          "values": [
            ""
          ]
        },
        {
          "label": "Duct",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "adhesion",
      "cohesion",
      "contact area",
      "load",
      "failure"
    ],
    "tips": {
      "question": "State your testable question: Which household tape holds the greatest load on the same surface? Explain in your own words why it matters.",
      "background": "Research adhesion to surfaces and how contact area and gradual loading affect a bond. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about type of tape. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Type of tape. What you measure: Largest number of coins held for 10 seconds before detachment (coins). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh tape strips per type.",
      "graph": "Bar graph: tape type on x-axis, mean number of coins held on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The test surface with equal tape strips labeled; Your protected catch tray and low test loads; The tape at the first sign of detachment. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "pinecone-weather-mystery": {
    "template": "nature-botany",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Pine Forest",
      "primary": "#386744",
      "secondary": "#dfd0ad",
      "accent": "#ab7542",
      "paper": "#f9f7ee",
      "ink": "#2c3b2a"
    },
    "motif": "pinecone scales, moisture and dry air",
    "art": [
      "project-expansion-pinecone-weather-mystery",
      "oak-tree",
      "leaf-veins",
      "water-drop",
      "ruler"
    ],
    "photos": [
      "Dry labeled pinecones photographed beside a ruler",
      "The moisture exposure setup",
      "The same pinecones after the measured exposure"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: moisture condition on x-axis and mean diameter (mm) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Moisture condition",
      "yLabel": "Mean diameter (mm)",
      "series": [
        {
          "name": "Mean diameter (mm)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Initially dry",
          "values": [
            ""
          ]
        },
        {
          "label": "After 30 min soaking",
          "values": [
            ""
          ]
        },
        {
          "label": "After re-drying",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "pinecone scales",
      "hygroscopic movement",
      "moisture",
      "absorption",
      "seed dispersal"
    ],
    "tips": {
      "question": "State your testable question: How does moisture exposure affect pinecone width? Explain in your own words why it matters.",
      "background": "Research how moisture changes the dimensions of pinecone tissues, without treating the cones as moving by muscles. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about exposure condition (dry, after soaking, after air drying). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Exposure condition (dry, after soaking, after air drying). What you measure: Widest pinecone diameter (mm). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Use three separate cones and three measurements per condition (one per cone).",
      "graph": "Bar graph: moisture condition on x-axis and mean diameter (mm) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Dry labeled pinecones photographed beside a ruler; The moisture exposure setup; The same pinecones after the measured exposure. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "rubber-band-stretch-lab": {
    "template": "modern-research",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Elastic Energy",
      "primary": "#2b597f",
      "secondary": "#d6e6ef",
      "accent": "#ddaa38",
      "paper": "#f5f9fb",
      "ink": "#233345"
    },
    "motif": "elastic bands, gradual weights and measuring lengths",
    "art": [
      "project-expansion-rubber-band-stretch-lab",
      "spring-coil",
      "force-arrows",
      "ruler",
      "balance-scale"
    ],
    "photos": [
      "A band measured before loading",
      "The supported band with one small load and ruler",
      "The same setup with another load within the safety limit"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: added coins on x-axis, mean extension (mm) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Added coins",
      "yLabel": "Mean extension (mm)",
      "series": [
        {
          "name": "Mean extension (mm)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "0",
          "values": [
            ""
          ]
        },
        {
          "label": "5",
          "values": [
            ""
          ]
        },
        {
          "label": "10",
          "values": [
            ""
          ]
        },
        {
          "label": "15",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "elasticity",
      "extension",
      "force",
      "load",
      "elastic limit"
    ],
    "tips": {
      "question": "State your testable question: How does attached mass affect a rubber band's extension? Explain in your own words why it matters.",
      "background": "Read about elasticity, extension and the relationship between an applied force and stretching. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about number of added identical coins. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Number of added identical coins. What you measure: Extension from unloaded cup length (mm). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three identical fresh bands, one trial per band at every load.",
      "graph": "Line graph: added coins on x-axis, mean extension (mm) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: A band measured before loading; The supported band with one small load and ruler; The same setup with another load within the safety limit. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "sandcastle-challenge": {
    "template": "earth-geology",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Sand and Sea",
      "primary": "#925b31",
      "secondary": "#ead9a9",
      "accent": "#327c90",
      "paper": "#fffaf0",
      "ink": "#3b2b1e"
    },
    "motif": "sand grains, water and model structures",
    "art": [
      "project-expansion-sandcastle-challenge",
      "soil-layers",
      "water-drop",
      "balance-scale",
      "ruler"
    ],
    "photos": [
      "The identical sand molds and measured water",
      "Equal-size towers formed from the mixtures",
      "A low load test over a tray"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: water added (mL) on x-axis and mean supported coins on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Water added (mL)",
      "yLabel": "Mean coins supported",
      "series": [
        {
          "name": "Mean coins supported",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "0",
          "values": [
            ""
          ]
        },
        {
          "label": "5",
          "values": [
            ""
          ]
        },
        {
          "label": "10",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "granular material",
      "cohesion",
      "compaction",
      "moisture content",
      "structural strength"
    ],
    "tips": {
      "question": "State your testable question: How does the amount of water affect the strength of compacted sand? Explain in your own words why it matters.",
      "background": "Research how water bridges between sand grains can change how well a compacted granular structure holds together. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about water mixed into each 100 ml batch of sand (ml). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Water mixed into each 100 mL batch of sand (mL). What you measure: Largest number of coins supported for 5 seconds (coins). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh models per water amount.",
      "graph": "Line graph: water added (mL) on x-axis and mean supported coins on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The identical sand molds and measured water; Equal-size towers formed from the mixtures; A low load test over a tray. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "celery-color-lab": {
    "template": "nature-botany",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Xylem Garden",
      "primary": "#3f8153",
      "secondary": "#d3edc5",
      "accent": "#d56342",
      "paper": "#f6fbf2",
      "ink": "#23392a"
    },
    "motif": "colored water journey along celery stalks",
    "art": [
      "project-expansion-celery-color-lab",
      "capillary-celery",
      "leaf-veins",
      "water-drop",
      "ruler"
    ],
    "photos": [
      "Labeled celery cups before the test",
      "The stalk at an observation time with measured color travel",
      "A safely prepared labeled cross section"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: time (minutes) on x-axis and mean visible dye distance (mm) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Time (min)",
      "yLabel": "Mean colored distance (mm)",
      "series": [
        {
          "name": "Mean colored distance (mm)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "0",
          "values": [
            ""
          ]
        },
        {
          "label": "120",
          "values": [
            ""
          ]
        },
        {
          "label": "240",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "xylem",
      "vascular tissue",
      "water transport",
      "capillary action",
      "cross section"
    ],
    "tips": {
      "question": "State your testable question: How does elapsed time affect the distance colored water travels through celery's xylem? Explain in your own words why it matters.",
      "background": "Explain the xylem tubes and why colored water can reveal the route that water travels through celery. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about time immersed in colored water (minutes). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Time immersed in colored water (minutes). What you measure: Farthest visible colored xylem above the waterline (mm). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Use three independently prepared celery stalks for each of three time points (0, 120, 240 minutes).",
      "graph": "Line graph: time (minutes) on x-axis and mean visible dye distance (mm) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Labeled celery cups before the test; The stalk at an observation time with measured color travel; A safely prepared labeled cross section. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "homemade-salad-dressing-lab": {
    "template": "chemistry-lab",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Kitchen Chemistry",
      "primary": "#1e776e",
      "secondary": "#c9ede3",
      "accent": "#dbaa30",
      "paper": "#fbfaf0",
      "ink": "#23433e"
    },
    "motif": "oil droplets and separated vinegar layers",
    "art": [
      "project-expansion-homemade-salad-dressing-lab",
      "molecule",
      "water-glass",
      "measuring-cup",
      "stopwatch"
    ],
    "photos": [
      "Equal oil and vinegar quantities in labeled containers",
      "Immediately after the standardized shake",
      "The visible separation at recorded times"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: ingredient on x-axis and mean separation time (s) on y-axis; annotate ≥600 s."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Ingredient",
      "yLabel": "Mean separation time (s)",
      "series": [
        {
          "name": "Mean separation time (s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "None",
          "values": [
            ""
          ]
        },
        {
          "label": "Mustard",
          "values": [
            ""
          ]
        },
        {
          "label": "Mayonnaise",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "emulsion",
      "emulsifier",
      "immiscible",
      "droplets",
      "separation"
    ],
    "tips": {
      "question": "State your testable question: Which food-safe emulsifier keeps oil and vinegar mixed for the longest time? Explain in your own words why it matters.",
      "background": "Research why oil and vinegar separate and what an emulsifier can do to help droplets stay dispersed. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about added ingredient (none, mustard, mayonnaise). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Added ingredient (none, mustard, mayonnaise). What you measure: Time to first clear continuous oil layer at least 2 mm deep (seconds). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three freshly prepared trials for each condition.",
      "graph": "Bar graph: ingredient on x-axis and mean separation time (s) on y-axis; annotate ≥600 s. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Equal oil and vinegar quantities in labeled containers; Immediately after the standardized shake; The visible separation at recorded times. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "orange-juice-challenge": {
    "template": "bold-colorful",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Citrus Grove",
      "primary": "#a95b24",
      "secondary": "#f7df9c",
      "accent": "#3c8956",
      "paper": "#fffaf1",
      "ink": "#3e2b1c"
    },
    "motif": "orange varieties, juice and mass measurements",
    "art": [
      "project-expansion-orange-juice-challenge",
      "apple-slice",
      "kitchen-scale",
      "measuring-cup",
      "clipboard-data"
    ],
    "photos": [
      "Your labeled whole oranges and scale readings",
      "A consistent juicing setup",
      "The collected juice beside its measurement marks"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: orange variety on x-axis and mean juice yield (mL/g) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Orange variety",
      "yLabel": "Mean juice yield (mL/g)",
      "series": [
        {
          "name": "Mean juice yield (mL/g)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Variety A",
          "values": [
            ""
          ]
        },
        {
          "label": "Variety B",
          "values": [
            ""
          ]
        },
        {
          "label": "Variety C (if used)",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "juice yield",
      "mass",
      "volume",
      "ratio",
      "fruit variety"
    ],
    "tips": {
      "question": "State your testable question: Which orange variety produces the most juice per gram of whole fruit? Explain in your own words why it matters.",
      "background": "Research fruit structure and why comparing yield per gram is fairer than just comparing total juice. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about orange variety. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Orange variety. What you measure: Juice yield (mL per g of whole orange). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three independent oranges per variety.",
      "graph": "Bar graph: orange variety on x-axis and mean juice yield (mL/g) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Your labeled whole oranges and scale readings; A consistent juicing setup; The collected juice beside its measurement marks. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "settling-soil-showdown": {
    "template": "earth-geology",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Sediment Layers",
      "primary": "#85613b",
      "secondary": "#e9d8c2",
      "accent": "#3f859b",
      "paper": "#faf6ef",
      "ink": "#372e25"
    },
    "motif": "cloudy sediment jars and visible settling layers",
    "art": [
      "project-expansion-settling-soil-showdown",
      "soil-layers",
      "rock-layers",
      "water-glass",
      "stopwatch"
    ],
    "photos": [
      "Teacher-approved soil samples labeled by type",
      "Matched jars just after mixing",
      "Photographs from the same position at recorded times"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: sediment type on x-axis; mean settling time (s) on y-axis. Mark any ≥600 s values."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Sediment grade",
      "yLabel": "Mean settling time (s)",
      "series": [
        {
          "name": "Mean settling time (s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Coarse sand",
          "values": [
            ""
          ]
        },
        {
          "label": "Fine sand",
          "values": [
            ""
          ]
        },
        {
          "label": "Silt-rich soil",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "sediment",
      "particle size",
      "settling",
      "suspension",
      "sedimentation"
    ],
    "tips": {
      "question": "State your testable question: How does soil particle size affect settling time in water? Explain in your own words why it matters.",
      "background": "Research why different-sized particles settle through water at different rates; discuss composition as a possible limitation. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about dry sediment grade (coarse sand, fine sand, silt-rich soil). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Dry sediment grade (coarse sand, fine sand, silt-rich soil). What you measure: Time for upper 5 cm of water to become clear enough to see a black stripe (seconds). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh jars per grade.",
      "graph": "Bar graph: sediment type on x-axis; mean settling time (s) on y-axis. Mark any ≥600 s values. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Teacher-approved soil samples labeled by type; Matched jars just after mixing; Photographs from the same position at recorded times. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "the-tipping-point": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Balance Blueprint",
      "primary": "#2e5d82",
      "secondary": "#dce9f4",
      "accent": "#d6a935",
      "paper": "#f4f9ff",
      "ink": "#1b3044"
    },
    "motif": "wide and narrow bases tilted to tipping point",
    "art": [
      "project-expansion-the-tipping-point",
      "ramp-incline",
      "force-arrows",
      "balance-scale",
      "ruler"
    ],
    "photos": [
      "The equal-height model containers side by side",
      "The adjustable platform and angle measurement",
      "The model at the first observed tip over a protected tray"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: base width (cm) on x-axis and mean tipping angle (°) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Base width (cm)",
      "yLabel": "Mean tipping angle (°)",
      "series": [
        {
          "name": "Mean tipping angle (°)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "4",
          "values": [
            ""
          ]
        },
        {
          "label": "6",
          "values": [
            ""
          ]
        },
        {
          "label": "8",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "stability",
      "center of mass",
      "base of support",
      "tipping angle",
      "torque"
    ],
    "tips": {
      "question": "State your testable question: How does base width affect the stability of a model container? Explain in your own words why it matters.",
      "background": "Research the base of support and what happens when the vertical line through an object's center of mass passes beyond its support. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about base width in direction of tilt (cm). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Base width in direction of tilt (cm). What you measure: Inclination angle at first tipping (degrees). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three trials per model; alternate models after each trial.",
      "graph": "Line graph: base width (cm) on x-axis and mean tipping angle (°) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The equal-height model containers side by side; The adjustable platform and angle measurement; The model at the first observed tip over a protected tray. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "sand-mountain-mystery": {
    "template": "earth-geology",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Grain Mountain",
      "primary": "#91633a",
      "secondary": "#ebd6b5",
      "accent": "#4d806d",
      "paper": "#fffaf1",
      "ink": "#382c22"
    },
    "motif": "dry granules cascading into different sloped piles",
    "art": [
      "project-expansion-sand-mountain-mystery",
      "minerals",
      "rock-layers",
      "ruler",
      "balance-scale"
    ],
    "photos": [
      "Your clearly labeled granular samples",
      "A side-on photograph of each measured pile",
      "The ruler marks used to measure height and base"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: grain-size grade on x-axis and mean angle of repose (°) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Grain grade",
      "yLabel": "Mean angle of repose (°)",
      "series": [
        {
          "name": "Mean angle of repose (°)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Fine sand",
          "values": [
            ""
          ]
        },
        {
          "label": "Coarse sand",
          "values": [
            ""
          ]
        },
        {
          "label": "Small gravel",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "angle of repose",
      "grain size",
      "granular flow",
      "friction",
      "slope"
    ],
    "tips": {
      "question": "State your testable question: How does grain size affect the angle of repose of a dry granular material? Explain in your own words why it matters.",
      "background": "Research why loose grains form piles and how size, grain shape and friction can influence the angle of repose. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about granular material grain-size grade. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Granular material grain-size grade. What you measure: Mean pile slope angle (degrees). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three new piles per material.",
      "graph": "Bar graph: grain-size grade on x-axis and mean angle of repose (°) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Your clearly labeled granular samples; A side-on photograph of each measured pile; The ruler marks used to measure height and base. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "shopping-bag-challenge": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Craft Engineering",
      "primary": "#805b3f",
      "secondary": "#ead6bd",
      "accent": "#33826f",
      "paper": "#fcf7ee",
      "ink": "#352b24"
    },
    "motif": "bag handles and low-load attachment tests",
    "art": [
      "project-expansion-shopping-bag-challenge",
      "force-arrows",
      "balance-scale",
      "ruler",
      "clipboard-data"
    ],
    "photos": [
      "Equal bags with labeled handle attachments",
      "The protected low-height load test",
      "A close-up of the attachment before and after testing"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: attachment design vs. mean supported coins."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Handle design",
      "yLabel": "Mean coins supported",
      "series": [
        {
          "name": "Mean coins supported",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Single tape",
          "values": [
            ""
          ]
        },
        {
          "label": "Double tape",
          "values": [
            ""
          ]
        },
        {
          "label": "Cardboard tab",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "attachment",
      "reinforcement",
      "load",
      "stress concentration",
      "material failure"
    ],
    "tips": {
      "question": "State your testable question: Which handle attachment allows an otherwise identical bag to hold the greatest small load? Explain in your own words why it matters.",
      "background": "Research how reinforcement spreads force across a larger area and how attachments can fail before the main material fails. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about handle attachment design. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Handle attachment design. What you measure: Largest number of coins held for 5 seconds (coins). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh bags per design.",
      "graph": "Bar graph: attachment design vs. mean supported coins. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Equal bags with labeled handle attachments; The protected low-height load test; A close-up of the attachment before and after testing. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "paper-funnel-challenge": {
    "template": "lab-notebook",
    "altTemplates": [
      "classic",
      "minimalist"
    ],
    "palette": {
      "name": "Rice Flow",
      "primary": "#3f6f63",
      "secondary": "#e1ebd7",
      "accent": "#c6a338",
      "paper": "#fbfaf1",
      "ink": "#293a2e"
    },
    "motif": "rice grains flowing through paper funnel openings",
    "art": [
      "project-expansion-paper-funnel-challenge",
      "stopwatch",
      "measuring-cup",
      "ruler",
      "kitchen-scale"
    ],
    "photos": [
      "The measured funnel openings",
      "Equal measured rice portions before a test",
      "The collection cup and stopwatch for a trial"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: outlet diameter (mm) vs. mean flow time (s). Annotate jams separately."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Opening diameter (mm)",
      "yLabel": "Mean flow time (s)",
      "series": [
        {
          "name": "Mean flow time (s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "10",
          "values": [
            ""
          ]
        },
        {
          "label": "15",
          "values": [
            ""
          ]
        },
        {
          "label": "20",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "granular flow",
      "opening diameter",
      "flow rate",
      "mass",
      "clogging"
    ],
    "tips": {
      "question": "State your testable question: How does funnel-opening diameter affect dry-rice flow rate? Explain in your own words why it matters.",
      "background": "Research granular flow and why an opening near the size of particles may cause blocking rather than steady flow. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about funnel opening diameter (mm). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Funnel opening diameter (mm). What you measure: Time for 50 g rice to flow through (seconds). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three trials per opening.",
      "graph": "Line graph: outlet diameter (mm) vs. mean flow time (s). Annotate jams separately. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The measured funnel openings; Equal measured rice portions before a test; The collection cup and stopwatch for a trial. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "knot-strength-challenge": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Cord and Tension",
      "primary": "#3c657d",
      "secondary": "#dde6e7",
      "accent": "#c8a869",
      "paper": "#fcfaf4",
      "ink": "#25323d"
    },
    "motif": "identical cords, labeled knots and controlled tension",
    "art": [
      "project-expansion-knot-strength-challenge",
      "force-arrows",
      "spring-coil",
      "balance-scale",
      "ruler"
    ],
    "photos": [
      "The knots tied in identical cord samples",
      "The low catch tray and test fixture",
      "Your marked cord before and after any observed slip"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: knot type vs. mean coin count at first slip; annotate capped trials."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Knot type",
      "yLabel": "Mean coins at first slip",
      "series": [
        {
          "name": "Mean coins at first slip",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Reef/square",
          "values": [
            ""
          ]
        },
        {
          "label": "Sheet bend",
          "values": [
            ""
          ]
        },
        {
          "label": "Overhand bend",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "tension",
      "friction",
      "knot slippage",
      "load",
      "cord"
    ],
    "tips": {
      "question": "State your testable question: Which simple knot resists slipping most effectively with identical cord? Explain in your own words why it matters.",
      "background": "Research how interlocking bends, tension and friction help a knot resist slipping; keep the explanation tied to your tested cord. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about knot type used to join two matching cords. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Knot type used to join two matching cords. What you measure: Added coins when first 2 mm of slip is observed (coins). Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh knots of each type.",
      "graph": "Bar graph: knot type vs. mean coin count at first slip; annotate capped trials. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The knots tied in identical cord samples; The low catch tray and test fixture; Your marked cord before and after any observed slip. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "siphon-tube-diameter": {
    "template": "modern-research",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Siphon Blue",
      "primary": "#286a8e",
      "secondary": "#c8e9f4",
      "accent": "#d9a62d",
      "paper": "#f6fbfd",
      "ink": "#203646"
    },
    "motif": "colored water moving through clear tubing",
    "art": [
      "project-expansion-siphon-tube-diameter",
      "water-drop",
      "water-glass",
      "measuring-cup",
      "stopwatch"
    ],
    "photos": [
      "Both containers with the same starting water levels",
      "The tubing and measured height difference",
      "The collection vessel showing transfer volume"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: measured inside diameter (mm) on the horizontal axis; mean transfer rate (mL/s) on the vertical axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Inside diameter (mm)",
      "yLabel": "Mean transfer rate (mL/s)",
      "series": [
        {
          "name": "Mean transfer rate (mL/s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "3 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "5 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "7 mm",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "siphon",
      "gravity",
      "height difference",
      "flow rate",
      "tube diameter"
    ],
    "tips": {
      "question": "State your testable question: How does the inside diameter of a siphon tube affect the rate of water transfer? Explain in your own words why it matters.",
      "background": "Research how a full continuous liquid column and height difference make a siphon work; do not imply suction by mouth. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about tube inside diameter (mm): 3, 5, and 7, or three actual measured diameters. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Tube inside diameter (mm): 3, 5, and 7, or three actual measured diameters. What you measure: Average water transfer rate (mL/s) during a 10-second collection. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three fresh runs per diameter, restoring the initial water level and filling the tube completely before every run.",
      "graph": "Line graph: measured inside diameter (mm) on the horizontal axis; mean transfer rate (mL/s) on the vertical axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Both containers with the same starting water levels; The tubing and measured height difference; The collection vessel showing transfer volume. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "pulley-supporting-rope": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Mechanical Advantage",
      "primary": "#2c587e",
      "secondary": "#d4e4f1",
      "accent": "#dca233",
      "paper": "#f5f9fc",
      "ink": "#263849"
    },
    "motif": "pulley wheels and supporting rope sections",
    "art": [
      "project-expansion-pulley-supporting-rope",
      "pulley",
      "force-arrows",
      "spring-coil",
      "ruler"
    ],
    "photos": [
      "The different pulley arrangements with rope sections labeled",
      "The spring scale measuring force for the same load",
      "A measured comparison of rope travel and lift height"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: arrangement on the horizontal axis and mean pulling force (N) on the vertical axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Pulley arrangement",
      "yLabel": "Mean pulling force (N)",
      "series": [
        {
          "name": "Mean pulling force (N)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Direct lift: 1 section",
          "values": [
            ""
          ]
        },
        {
          "label": "Fixed pulley: 1 section",
          "values": [
            ""
          ]
        },
        {
          "label": "Movable pulley: 2 sections",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "pulley",
      "mechanical advantage",
      "force",
      "supporting rope sections",
      "work"
    ],
    "tips": {
      "question": "State your testable question: How does the number of rope sections supporting a movable load affect the force needed to lift it? Explain in your own words why it matters.",
      "background": "Research why more supporting rope sections can reduce ideal lifting force while increasing rope travel; include friction as a limitation. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about number of supporting rope sections: 1 (direct lift), 1 (fixed pulley), or 2 (movable pulley). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Number of supporting rope sections: 1 (direct lift), 1 (fixed pulley), or 2 (movable pulley). What you measure: Pulling force (N) needed for a steady slow lift through 5 cm. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three independent steady lifts for each arrangement, returning the load to the starting mark.",
      "graph": "Bar graph: arrangement on the horizontal axis and mean pulling force (N) on the vertical axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The different pulley arrangements with rope sections labeled; The spring scale measuring force for the same load; A measured comparison of rope travel and lift height. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "natural-dye-washfastness": {
    "template": "chemistry-lab",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Natural Pigments",
      "primary": "#813746",
      "secondary": "#f2d3c4",
      "accent": "#d9ac2b",
      "paper": "#fff9f3",
      "ink": "#432f2f"
    },
    "motif": "dyed fabric swatches before and after washing",
    "art": [
      "project-expansion-natural-dye-washfastness",
      "beaker-bubbling",
      "molecule",
      "water-drop",
      "clipboard-data"
    ],
    "photos": [
      "Equal fabric swatches before dyeing",
      "The labeled dye baths and safe setup",
      "Matched before-and-after wash photographs"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: dye source on x-axis and mean percent color retention on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Dye source",
      "yLabel": "Mean color retention (%)",
      "series": [
        {
          "name": "Mean color retention (%)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Turmeric",
          "values": [
            ""
          ]
        },
        {
          "label": "Beetroot",
          "values": [
            ""
          ]
        },
        {
          "label": "Onion skins",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "pigment",
      "dye",
      "fiber",
      "colorfastness",
      "washing"
    ],
    "tips": {
      "question": "State your testable question: Which natural dye gives the most wash-resistant color on identical cotton samples? Explain in your own words why it matters.",
      "background": "Research natural pigments and why some attach or remain on fabric more effectively than others. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about dye source: turmeric, beetroot or onion skins. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Dye source: turmeric, beetroot or onion skins. What you measure: Color retention (%) = after-wash darkness score ÷ original dry darkness score × 100, using a 0–5 visual scale. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three separate cotton squares per dye; use fresh equal-volume wash solution for each sample.",
      "graph": "Bar graph: dye source on x-axis and mean percent color retention on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Equal fabric swatches before dyeing; The labeled dye baths and safe setup; Matched before-and-after wash photographs. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "homemade-glue-bond": {
    "template": "lab-notebook",
    "altTemplates": [
      "classic",
      "minimalist"
    ],
    "palette": {
      "name": "Adhesive Research",
      "primary": "#46776c",
      "secondary": "#d5eae0",
      "accent": "#d9ad39",
      "paper": "#fbfaf0",
      "ink": "#284239"
    },
    "motif": "glue samples drying and safe bond testing",
    "art": [
      "project-expansion-homemade-glue-bond",
      "molecule",
      "balance-scale",
      "ruler",
      "lab-notebook"
    ],
    "photos": [
      "Teacher-approved glue formulas and identical pieces",
      "The measured bonding area and equal drying setup",
      "The safe low-height bond test over a tray"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: formula on x-axis and mean greatest supported mass in grams on y-axis. Label any result limited by the 200 g cap."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Glue formula",
      "yLabel": "Mean supported mass (g)",
      "series": [
        {
          "name": "Mean supported mass (g)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Flour",
          "values": [
            ""
          ]
        },
        {
          "label": "Flour + cornstarch",
          "values": [
            ""
          ]
        },
        {
          "label": "Cornstarch",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "adhesion",
      "cohesion",
      "bonding area",
      "drying",
      "load"
    ],
    "tips": {
      "question": "State your testable question: Which teacher-approved homemade glue formula produces the strongest paper bond? Explain in your own words why it matters.",
      "background": "Research the difference between adhesion to a surface and cohesion inside the glue, and why drying time must be controlled. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about formula: 2 tsp flour, 1 tsp flour + 1 tsp cornstarch, or 2 tsp cornstarch, each with 2 tsp water. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Formula: 2 tsp flour, 1 tsp flour + 1 tsp cornstarch, or 2 tsp cornstarch, each with 2 tsp water. What you measure: Greatest supported load (g) for 5 seconds before bond slips or breaks; upper test limit 200 g. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three separate bonds per formula; use fresh matched strips, and stop safely at the maximum test load.",
      "graph": "Bar graph: formula on x-axis and mean greatest supported mass in grams on y-axis. Label any result limited by the 200 g cap. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Teacher-approved glue formulas and identical pieces; The measured bonding area and equal drying setup; The safe low-height bond test over a tray. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "bottle-water-clock-consistency": {
    "template": "modern-research",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Water and Time",
      "primary": "#326b8c",
      "secondary": "#d4ebf3",
      "accent": "#e5ae3b",
      "paper": "#f4fafb",
      "ink": "#26394a"
    },
    "motif": "recycled bottle water clocks and timed water marks",
    "art": [
      "project-expansion-bottle-water-clock-consistency",
      "water-drop",
      "stopwatch",
      "measuring-cup",
      "ruler"
    ],
    "photos": [
      "The labeled water-clock openings prepared by an adult",
      "The bottle height marks and stopwatch at calibration",
      "A record of repeated timing trials"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: outlet diameter (mm) on x-axis and mean absolute timing error (s) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Outlet diameter (mm)",
      "yLabel": "Mean absolute timing error (s)",
      "series": [
        {
          "name": "Mean absolute timing error (s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "1 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "2 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "3 mm",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "water clock",
      "outlet diameter",
      "flow rate",
      "calibration",
      "repeatability"
    ],
    "tips": {
      "question": "State your testable question: How does a water clock's outlet diameter affect its accuracy when measuring equal time intervals? Explain in your own words why it matters.",
      "background": "Research historical water clocks and why water pressure and flow can change as the water level drops. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about outlet hole diameter (mm), approximately 1, 2, or 3. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Outlet hole diameter (mm), approximately 1, 2, or 3. What you measure: Absolute timing error (s) for a marked 30-second interval = |measured time − 30|. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. One 30-second calibration then three independent validation runs for each clock, restoring the starting level and fully drying or draining each bottle between runs.",
      "graph": "Bar graph: outlet diameter (mm) on x-axis and mean absolute timing error (s) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The labeled water-clock openings prepared by an adult; The bottle height marks and stopwatch at calibration; A record of repeated timing trials. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "roller-diameter-force": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Rolling Motion",
      "primary": "#365d79",
      "secondary": "#d5e6ef",
      "accent": "#d39b38",
      "paper": "#f5f9fb",
      "ink": "#243644"
    },
    "motif": "a book supported by cylindrical rollers",
    "art": [
      "project-expansion-roller-diameter-force",
      "gears",
      "force-arrows",
      "spring-coil",
      "ruler"
    ],
    "photos": [
      "The measured roller diameters and identical book",
      "The level track and force-measuring setup",
      "A close view of the book traveling over a set of rollers"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: roller diameter (cm) on x-axis and mean steady pulling force (N) on y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Roller diameter (cm)",
      "yLabel": "Mean pulling force (N)",
      "series": [
        {
          "name": "Mean pulling force (N)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "1 cm",
          "values": [
            ""
          ]
        },
        {
          "label": "2 cm",
          "values": [
            ""
          ]
        },
        {
          "label": "3 cm",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "rolling resistance",
      "friction",
      "diameter",
      "force",
      "cylinder"
    ],
    "tips": {
      "question": "State your testable question: How does the diameter of cylindrical rollers affect the force needed to move the same book across a level surface? Explain in your own words why it matters.",
      "background": "Compare sliding and rolling resistance, and discuss how roller construction and a consistent test surface affect a fair comparison. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about outer roller diameter (cm): 1, 2, and 3 (or three measured values). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Outer roller diameter (cm): 1, 2, and 3 (or three measured values). What you measure: Steady horizontal pulling force (N) measured during travel. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Three independent runs per diameter; reposition rollers and book on the same marks each time.",
      "graph": "Line graph: roller diameter (cm) on x-axis and mean steady pulling force (N) on y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The measured roller diameters and identical book; The level track and force-measuring setup; A close view of the book traveling over a set of rollers. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "weaving-thread-spacing": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Woven Earth",
      "primary": "#825e45",
      "secondary": "#e7d6bd",
      "accent": "#3d8c79",
      "paper": "#fffaf2",
      "ink": "#3b2d25"
    },
    "motif": "cardboard weaving loom and equal woven samples",
    "art": [
      "project-expansion-weaving-thread-spacing",
      "ruler",
      "force-arrows",
      "balance-scale",
      "lab-notebook"
    ],
    "photos": [
      "Your cardboard loom with labeled warp and weft",
      "The equal-size woven samples with thread spacing visible",
      "The protected low-load fabric test"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: warp spacing (mm) on x-axis and mean greatest supported mass (g) on y-axis; label any samples that reached the 250 g cap."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Warp spacing (mm)",
      "yLabel": "Mean supported mass (g)",
      "series": [
        {
          "name": "Mean supported mass (g)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "5 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "10 mm",
          "values": [
            ""
          ]
        },
        {
          "label": "15 mm",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "warp",
      "weft",
      "thread spacing",
      "tensile load",
      "woven fabric"
    ],
    "tips": {
      "question": "State your testable question: How does the spacing between warp threads affect the load that an equal-sized woven fabric sample can support? Explain in your own words why it matters.",
      "background": "Research warp and weft and how spacing and interlacing can influence mechanical performance. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about warp center-to-center spacing (mm): 5, 10 and 15. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Warp center-to-center spacing (mm): 5, 10 and 15. What you measure: Maximum supported hanging mass (g) for 5 seconds before fabric structure first slips or breaks, up to 250 g. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Weave three separate samples for each spacing (nine total).",
      "graph": "Bar graph: warp spacing (mm) on x-axis and mean greatest supported mass (g) on y-axis; label any samples that reached the 250 g cap. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Your cardboard loom with labeled warp and weft; The equal-size woven samples with thread spacing visible; The protected low-load fabric test. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "mechanical-motion-machine": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Automaton Workshop",
      "primary": "#315b7d",
      "secondary": "#d7e6ed",
      "accent": "#dcad39",
      "paper": "#f5f9fb",
      "ink": "#243342"
    },
    "motif": "hand crank, camshaft and reciprocating follower",
    "art": [
      "project-expansion-mechanical-motion-machine",
      "gears",
      "lever",
      "force-arrows",
      "ruler"
    ],
    "photos": [
      "Your hand-cranked cardboard mechanism with labeled components",
      "The different cam profiles side by side",
      "Your follower height measured at marked crank positions"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: shaft angle (°) on the x-axis and mean follower height (mm) on the y-axis, with a labeled line for each cam. A second bar graph can compare average sampled displacement (mm)."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Shaft angle (°)",
      "yLabel": "Mean follower height (mm)",
      "series": [
        {
          "name": "Centered circle",
          "color": "#2e7d4a"
        },
        {
          "name": "Off-center circle",
          "color": "#2f6fc4"
        },
        {
          "name": "Rounded pear",
          "color": "#c69218"
        }
      ],
      "rows": [
        {
          "label": "0",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "45",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "90",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "135",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "180",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "225",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "270",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "315",
          "values": [
            "",
            "",
            ""
          ]
        },
        {
          "label": "360",
          "values": [
            "",
            "",
            ""
          ]
        }
      ],
      "legend": true
    },
    "vocab": [
      "cam",
      "camshaft",
      "follower",
      "rotation",
      "reciprocating motion",
      "displacement"
    ],
    "tips": {
      "question": "State your testable question: How does cam shape affect the displacement and movement pattern of a vertical follower during one full turn? Explain in your own words why it matters.",
      "background": "Research how the shape of a rotating cam controls displacement of its follower; describe only what your own measurements establish. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about shape of cam profile: centered circle, off-center circle, rounded pear. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Shape of cam profile: centered circle, off-center circle, rounded pear. What you measure: Follower height (mm) at 45° intervals and peak-to-peak displacement (maximum minus minimum height in mm) over one complete rotation. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Record 3 complete rotations for each cam, stopping every 45° from 0° to 360°.",
      "graph": "Line graph: shaft angle (°) on the x-axis and mean follower height (mm) on the y-axis, with a labeled line for each cam. A second bar graph can compare average sampled displacement (mm). Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: Your hand-cranked cardboard mechanism with labeled components; The different cam profiles side by side; Your follower height measured at marked crank positions. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "hand-powered-conveyor-belt": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Conveyor Works",
      "primary": "#305c73",
      "secondary": "#d9e7ec",
      "accent": "#dc9d31",
      "paper": "#f7fafb",
      "ink": "#243843"
    },
    "motif": "hand-powered conveyor frame and adjustable belt tension",
    "art": [
      "project-expansion-hand-powered-conveyor-belt",
      "gears",
      "force-arrows",
      "ruler",
      "stopwatch"
    ],
    "photos": [
      "The conveyor frame, hand crank and roller arrangement",
      "The belt-tension adjustment and how settings were marked",
      "Lightweight test pieces traveling along the belt"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph with belt tension setting (and measured axle spacing in cm) on the x-axis and highest reliable load (number of blocks, 0–6) on the y-axis."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Tension setting",
      "yLabel": "Highest reliable load (blocks)",
      "series": [
        {
          "name": "Highest reliable load (blocks)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "Loose",
          "values": [
            ""
          ]
        },
        {
          "label": "Gently snug",
          "values": [
            ""
          ]
        },
        {
          "label": "Firmer",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "belt tension",
      "roller",
      "friction",
      "transport",
      "slippage"
    ],
    "tips": {
      "question": "State your testable question: How does conveyor belt tension affect the amount of lightweight cargo a hand-powered conveyor can transport consistently? Explain in your own words why it matters.",
      "background": "Research how friction between the drive roller and belt allows motion to transfer and how tension may affect slippage. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about belt tension adjustment (loose, gently snug, firmer but freely moving), recorded by the movable axle position in cm. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Belt tension adjustment (loose, gently snug, firmer but freely moving), recorded by the movable axle position in cm. What you measure: Highest number of identical cargo blocks out of 6 that can all reach the catch tray within 5 drive-roller turns in all 3 trials. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. For each tension setting, test loads of 1–6 blocks in three separate trials at every load. Stop earlier if a setting jams; note that result as unsuccessful.",
      "graph": "Bar graph with belt tension setting (and measured axle spacing in cm) on the x-axis and highest reliable load (number of blocks, 0–6) on the y-axis. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The conveyor frame, hand crank and roller arrangement; The belt-tension adjustment and how settings were marked; Lightweight test pieces traveling along the belt. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "gravity-marble-sorter": {
    "template": "engineering-blueprint",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Sorting Machine",
      "primary": "#326e72",
      "secondary": "#d9eaea",
      "accent": "#efb738",
      "paper": "#f5faf9",
      "ink": "#22383a"
    },
    "motif": "gravity-fed marble sorter, ramp and separate bins",
    "art": [
      "project-expansion-gravity-marble-sorter",
      "ramp-incline",
      "force-arrows",
      "ruler",
      "clipboard-data"
    ],
    "photos": [
      "The hopper, ramp and fixed sorting openings labeled",
      "Each marble size and its intended collection bin",
      "The bins and your recorded counts after a trial"
    ],
    "graphs": [
      {
        "kind": "line",
        "why": "Line graph: measured ramp angle (°) on the x-axis and average sorting accuracy (%) on the y-axis, scaled from 0 to 100%."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Ramp angle (°)",
      "yLabel": "Mean sorting accuracy (%)",
      "series": [
        {
          "name": "Mean sorting accuracy (%)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "10",
          "values": [
            ""
          ]
        },
        {
          "label": "20",
          "values": [
            ""
          ]
        },
        {
          "label": "30",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "gravity",
      "incline",
      "sorting aperture",
      "classification",
      "accuracy"
    ],
    "tips": {
      "question": "State your testable question: How does changing the ramp angle affect sorting accuracy when the marble sizes and sorting gap remain the same? Explain in your own words why it matters.",
      "background": "Research gravity-driven motion and classification by size; explain why fixed openings and identical marble sets help isolate ramp angle. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about ramp angle: 10°, 20°, and 30° (or three measured feasible angles several degrees apart). Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Ramp angle: 10°, 20°, and 30° (or three measured feasible angles several degrees apart). What you measure: Sorting accuracy (%) = number correctly sorted into the intended bins / 20 marbles fed × 100. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Run 3 batches of 20 marbles at each angle (10 of each size per batch), using the same mixed feed order. Count every marble, including any that get stuck.",
      "graph": "Line graph: measured ramp angle (°) on the x-axis and average sorting accuracy (%) on the y-axis, scaled from 0 to 100%. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The hopper, ramp and fixed sorting openings labeled; Each marble size and its intended collection bin; The bins and your recorded counts after a trial. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  },
  "working-canal-lock": {
    "template": "ocean-explorer",
    "altTemplates": [
      "classic",
      "lab-notebook"
    ],
    "palette": {
      "name": "Canal Engineering",
      "primary": "#295f82",
      "secondary": "#c8e6ef",
      "accent": "#c8a04b",
      "paper": "#f4fafc",
      "ink": "#203544"
    },
    "motif": "canal lock with gates and changing water elevation",
    "art": [
      "project-expansion-working-canal-lock",
      "floating-boat",
      "water-drop",
      "water-cycle",
      "stopwatch"
    ],
    "photos": [
      "The high and low water bodies and central lock chamber",
      "Your measured inlet gate openings",
      "The chamber's water line and boat at recorded stages"
    ],
    "graphs": [
      {
        "kind": "bar",
        "why": "Bar graph: inlet opening height (mm) on the x-axis and average equalization time (s) on the y-axis. Mark settings with incomplete trials as >180 s or not completed rather than assigning fabricated times."
      },
      {
        "kind": "table",
        "why": "A blank table records each trial and the calculated summary without inventing measurements."
      }
    ],
    "graphSetup": {
      "xLabel": "Inlet opening height (mm)",
      "yLabel": "Mean equalization time (s)",
      "series": [
        {
          "name": "Mean equalization time (s)",
          "color": "#2e7d4a"
        }
      ],
      "rows": [
        {
          "label": "3",
          "values": [
            ""
          ]
        },
        {
          "label": "6",
          "values": [
            ""
          ]
        },
        {
          "label": "9",
          "values": [
            ""
          ]
        }
      ],
      "legend": false
    },
    "vocab": [
      "canal lock",
      "water level",
      "inlet",
      "gate opening",
      "equalization",
      "gravity flow"
    ],
    "tips": {
      "question": "State your testable question: How does the opening size of a water-inlet gate affect the time needed to equalize water levels between an upper water body and a lock chamber? Explain in your own words why it matters.",
      "background": "Research how a canal lock changes the water level in an isolated chamber to lift or lower a floating boat without a sealed pressure vessel. Define the key terms in your own words.",
      "hypothesis": "Write an If…, then…, because… prediction about exposed height of the fixed-width inlet opening (mm): 3, 6, and 9 mm, or three measured gate positions. Give a reason from your research rather than an answer from someone else.",
      "variables": "What you change: Exposed height of the fixed-width inlet opening (mm): 3, 6, and 9 mm, or three measured gate positions. What you measure: Elapsed time (s) for upper-waterway and chamber surface heights to become within 2 mm of one another and stay within 2 mm for 5 seconds. Choose the important controls from your experiment and explain why they matter.",
      "materials": "List the actual supplies and quantities you used, including measuring tools and safe substitutes.",
      "procedure": "Number your steps clearly. Include the starting setup, measurement method, safety limits, and repeated trials.",
      "data": "Use your actual blank table results, with every trial and the correct units. Never enter guessed values. Perform 3 independent filling trials for each of the 3 opening sizes. Reset all water levels between trials.",
      "graph": "Bar graph: inlet opening height (mm) on the x-axis and average equalization time (s) on the y-axis. Mark settings with incomplete trials as >180 s or not completed rather than assigning fabricated times. Use your own results, label the axes, and identify incomplete or capped trials as such.",
      "pictures": "Take your own photographs: The high and low water bodies and central lock chamber; Your measured inlet gate openings; The chamber's water line and boat at recorded stages. Add a caption to each.",
      "conclusion": "Answer your question from your own measured results, compare with your hypothesis and describe one likely source of error or improvement.",
      "sources": "Cite your reliable research sources by author or organization, title, and URL or book details."
    }
  }
});
