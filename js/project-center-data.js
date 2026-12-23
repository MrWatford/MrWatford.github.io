/* =========================================================
   Middle School Science Project Center — project list
   Used by science/project-center.html (drawn by js/project-center.js).

   HOW TO ADD OR EDIT A PROJECT
   Copy one { ... } block below, paste it at the end of the list,
   and change the words. Keep the commas between blocks.

     id          short name for the web address (lowercase-with-dashes, must be unique)
     title       project name
     difficulty  "Easy", "Medium", or "Hard"
     category    the category shown on the card
     themes      one or more theme keys from THEMES just below (the first one sets the card icon)
     keywords    extra words that help the search box find it
     summary     one sentence for the card
     time        { active: "hands-on work", waiting: "waiting or growing time" }
     supplies    short supply list for the card
     question, investigating, materials[], safety[],
     independent, dependent, controlled[], comparison, repeat,
     procedure[], tables[ { title, cols[], rows[] } ], graph,
     questions[], extension, note (optional "good to know" limitation)
   In tables, each word in rows[] fills the first box of a blank row ("" = empty box).
   ========================================================= */

const PROJECT_THEMES = {
  plants:      { label: "Plants", icon: "🌱" },
  motion:      { label: "Forces & Motion", icon: "🚀" },
  chemistry:   { label: "Chemistry", icon: "🧪" },
  heat:        { label: "Heat & Energy", icon: "🌡️" },
  electricity: { label: "Electricity & Magnetism", icon: "⚡" },
  engineering: { label: "Engineering & Structures", icon: "🏗️" },
  earth:       { label: "Earth & Environment", icon: "🌍" },
  water:       { label: "Water & Weather", icon: "💧" },
  sound:       { label: "Sound", icon: "🔊" },
  materials:   { label: "Materials", icon: "🧻" },
  light:       { label: "Light & Optics", icon: "🔦" },
  biology:     { label: "Biology & Food Science", icon: "🔬" }
};

const PROJECTS = [

  /* ===================== EASY ===================== */

  {
    id: "paper-towel-absorbency",
    title: "Paper Towel Absorbency",
    difficulty: "Easy",
    category: "Materials Science",
    themes: ["materials"],
    keywords: ["paper towel", "absorb", "absorbency", "brands", "spill", "soak"],
    summary: "Cut same-sized squares of different paper towels and measure how much water each one holds.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "3 paper towel types, ruler, scissors, kitchen scale",
    question: "Which type of paper towel absorbs the most water?",
    investigating: "Paper towel brands are made with different thicknesses, textures, and layers. You will soak equal-sized squares of each type the same way and measure how much water each square holds.",
    materials: [
      "3 or more types or brands of paper towels (about 3 sheets of each)",
      "Ruler and pencil",
      "Scissors",
      "Kitchen scale that measures in grams (a graduated cylinder also works; see the note)",
      "Small dry plate to weigh the towels on",
      "Shallow bowl or baking dish",
      "Water (about 1 liter)",
      "Timer or stopwatch",
      "Masking tape and a marker for labels"
    ],
    safety: [
      "Wipe up spilled water right away so no one slips.",
      "Keep the scale on a dry spot away from the water bowl."
    ],
    independent: "Paper towel type",
    dependent: "Mass of water absorbed by each square, in grams (g)",
    controlled: [
      "Square size (20 cm × 20 cm)",
      "Soaking time (10 seconds)",
      "Dripping time (15 seconds)",
      "Water temperature and depth",
      "Same scale, plate, and way of lifting the square"
    ],
    comparison: "No untreated group is needed. You are comparing the towel types to each other.",
    repeat: "Test at least 3 fresh squares of each towel type (5 is even better).",
    procedure: [
      "Label each towel type with a letter (A, B, C) and write the brand names in your notebook.",
      "Measure and cut squares that are 20 cm × 20 cm. Cut at least 3 squares of each type. If a towel has two layers, keep the layers together the way it comes off the roll.",
      "Pour water into the bowl until it is about 3 cm deep.",
      "Put the dry plate on the scale and press zero (tare). Weigh one dry square and record its dry mass.",
      "Lay the square flat on the water and gently push it under. Start the timer and leave it there for 10 seconds.",
      "Lift the square by one corner and hold it over the bowl for 15 seconds so the extra water drips off.",
      "Lay the wet square on the plate on the scale and record its wet mass.",
      "Subtract: wet mass − dry mass = water absorbed. Record it.",
      "Throw away the used square. Repeat steps 4–8 with a new square, taking turns between types (A, B, C, A, B, C…) until each type has been tested at least 3 times.",
      "Find the average water absorbed for each towel type."
    ],
    tables: [
      {
        title: "Measurements",
        cols: ["Towel type & trial", "Dry mass (g)", "Wet mass (g)", "Water absorbed (g)"],
        rows: ["A – trial 1", "A – trial 2", "A – trial 3", "B – trial 1", "B – trial 2", "B – trial 3", "C – trial 1", "C – trial 2", "C – trial 3"]
      },
      {
        title: "Averages",
        cols: ["Towel type", "Average water absorbed (g)"],
        rows: ["A", "B", "C"]
      }
    ],
    graph: "Bar graph: towel type on the x-axis and average water absorbed (g) on the y-axis.",
    questions: [
      "Which towel type absorbed the most water on average? Which absorbed the least?",
      "How much did the trials of the same towel type vary? Were the differences between types bigger than the differences between trials?",
      "Did thickness or texture seem connected to your results? How could you check that?",
      "Would your answer change if you compared whole sheets instead of equal-sized squares? Why?",
      "What could have caused small errors in your measurements?"
    ],
    extension: "Hang a 2 cm × 15 cm strip of each towel with its bottom edge in water and measure how high the water climbs in 2 minutes.",
    note: "1 gram of water is about 1 milliliter, so you can report your results in either unit. To use a graduated cylinder instead of a scale: start with 100 mL of water in the bowl, soak and drip the square over the bowl, pour what is left back into the cylinder, and subtract it from 100 mL."
  },

  {
    id: "paper-airplane-wing-width",
    title: "Paper Airplane Flight Distance",
    difficulty: "Easy",
    category: "Physics / Aerodynamics",
    themes: ["motion"],
    keywords: ["paper airplane", "wings", "flight", "distance", "glide", "throw", "aerodynamics"],
    summary: "Fold the same airplane design with different wing widths and measure how far each one flies.",
    time: { active: "1–2 hours", waiting: "None" },
    supplies: "Printer paper, ruler, tape measure, masking tape",
    question: "How does wing width affect a paper airplane's flight distance?",
    investigating: "You will fold several airplanes from the same kind of paper using the same design, but make the wings different widths. Then you will throw each one the same way and measure how far it flies.",
    materials: [
      "Several sheets of the same printer paper (8.5 × 11 in)",
      "Ruler and pencil",
      "Tape measure (at least 10 m, or a meter stick)",
      "Masking tape for a launch line",
      "Sticky notes to mark landing spots",
      "A partner",
      "A long indoor space, such as a hallway or gym (with permission)"
    ],
    safety: [
      "Never throw an airplane toward anyone's face.",
      "Get permission before using a hallway or gym, and make sure the flight path is clear."
    ],
    independent: "Wing width (cm), measured from the center fold to the outer edge of a wing",
    dependent: "Flight distance (m) from the launch line to where the plane first lands",
    controlled: [
      "Paper type and size",
      "Basic airplane design and fold order",
      "Launch spot, launch height, and throwing person",
      "Indoor location with no fans or open doors"
    ],
    comparison: "No untreated group is needed. You are comparing wing widths to each other.",
    repeat: "Throw each airplane at least 5 times. Throws vary a lot, so more is better.",
    procedure: [
      "Choose one simple airplane design and practice folding it until you can fold it the same way every time.",
      "Fold 3 airplanes with wing widths of about 3 cm, 5 cm, and 7 cm. Measure each wing with a ruler and write the width on the plane.",
      "Put a strip of masking tape on the floor as the launch line.",
      "Stand with your toes on the line. Hold the plane at shoulder height and throw it gently and level, the same way every time.",
      "Your partner puts a sticky note where the plane first touches the floor.",
      "Measure from the launch line straight to the sticky note. Record the distance in meters.",
      "Throw each plane 5 times, taking turns between planes. If a plane hits a wall or a person, note it and throw again.",
      "Check each plane for bent tips between throws and gently straighten them the same way.",
      "Find the average distance for each wing width."
    ],
    tables: [
      {
        title: "Flight distances",
        cols: ["Wing width (cm)", "Throw 1 (m)", "Throw 2 (m)", "Throw 3 (m)", "Throw 4 (m)", "Throw 5 (m)", "Average (m)"],
        rows: ["", "", ""]
      }
    ],
    graph: "Because wing width is a number, make a line graph or scatterplot with wing width (cm) on the x-axis and average distance (m) on the y-axis. A bar graph also works.",
    questions: [
      "Which wing width flew farthest on average?",
      "How much did the 5 throws of the same plane vary? What might cause that?",
      "Did you see a pattern as the wings got wider, or did one width stand out?",
      "Folding different wing widths also changes the body of the plane a little. How might that affect your results?",
      "What would you change to make your throws more consistent?"
    ],
    extension: "Using your best wing width, test how adding a paper clip at the nose, middle, or tail changes flight distance.",
    note: "With one sheet of paper, wider wings leave a smaller body underneath. That means wing width is not the only thing that changes, so mention this in your conclusion."
  },

  {
    id: "light-seedling-growth",
    title: "Light and Seedling Growth",
    difficulty: "Easy",
    category: "Plant Science",
    themes: ["plants"],
    keywords: ["light", "seedlings", "plants", "growth", "lamp", "hours", "sunlight", "beans", "radish"],
    summary: "Give groups of seedlings different hours of light each day and track height, leaves, and color.",
    time: { active: "30 minutes to set up, then about 10 minutes a day", waiting: "About 3 weeks (sprouting plus 2 weeks of light treatments)" },
    supplies: "Bean or radish seeds, 9 small pots, soil, LED lamp, box",
    question: "How does daily light duration affect seedling growth?",
    investigating: "Plants use light to make food. You will grow several seedlings in each light group, give each group a different number of hours of light per day, and measure height, leaf count, and leaf color for about two weeks.",
    materials: [
      "One packet of fast-growing seeds, such as bush beans or radishes",
      "9 small identical pots or cups with drainage holes (3 per group)",
      "Potting soil (enough to fill every pot the same amount)",
      "Tray to catch water",
      "One LED desk lamp or grow light (LEDs stay cool)",
      "Large cardboard box to cover plants during their dark time",
      "Measuring cup or spoon for water",
      "Ruler with millimeter marks",
      "Masking tape and marker for labels"
    ],
    safety: [
      "Wash your hands after handling soil and seeds. Do not eat seeds; some are coated with chemicals.",
      "An adult should set up the lamp and any lamp timer. Use the lamp the normal way and keep water away from it."
    ],
    independent: "Hours of light each day (for example, 4, 8, and 12 hours)",
    dependent: "Seedling height (mm), number of leaves, and leaf color (1–4 scale)",
    controlled: [
      "Seed type and packet",
      "Pot size and amount of soil",
      "Amount of water and watering schedule",
      "Lamp type and distance from the plants",
      "Room temperature"
    ],
    comparison: "Compare the light groups to each other. The 12-hour group, which is close to a normal day, can be your baseline.",
    repeat: "Use at least 3 separate plants in each light group. Measuring one plant on five different days is not the same as testing five plants.",
    procedure: [
      "Label 9 pots: three for 4 hours, three for 8 hours, and three for 12 hours.",
      "Fill each pot with the same amount of soil. Plant 2 seeds in each pot at the depth on the packet, and water each pot with the same amount.",
      "Keep all pots together in the same place until the seeds sprout. When they sprout, gently pull out the extra seedling so each pot has one plant.",
      "Set the lamp the same height above every pot (about 20–30 cm).",
      "Each day, turn the lamp on and start the clock. When a group's hours are done, cover it with the box so it is in the dark. Keep the room otherwise dark or keep covered plants in a closet.",
      "Water every pot with the same amount on the same days.",
      "Every 3 days, measure each plant's height from the soil to the top of the stem in millimeters. Count its leaves and rate leaf color: 1 = pale yellow, 2 = light green, 3 = medium green, 4 = dark green.",
      "Write observations too, such as thin stems, drooping, or leaning.",
      "Continue for about 2 weeks after the light treatments begin. Then find the average height, leaf count, and color for each group."
    ],
    tables: [
      {
        title: "Height (mm)",
        cols: ["Plant", "Day 0", "Day 3", "Day 6", "Day 9", "Day 12", "Day 14"],
        rows: ["4 hr – plant 1", "4 hr – plant 2", "4 hr – plant 3", "8 hr – plant 1", "8 hr – plant 2", "8 hr – plant 3", "12 hr – plant 1", "12 hr – plant 2", "12 hr – plant 3"]
      },
      {
        title: "Final day",
        cols: ["Plant", "Number of leaves", "Leaf color (1–4)", "Notes (stem, posture)"],
        rows: ["4 hr – plant 1", "4 hr – plant 2", "4 hr – plant 3", "8 hr – plant 1", "8 hr – plant 2", "8 hr – plant 3", "12 hr – plant 1", "12 hr – plant 2", "12 hr – plant 3"]
      }
    ],
    graph: "Line graph: day on the x-axis and average height (mm) on the y-axis, with one line for each light group. Add a bar graph of final average leaf count.",
    questions: [
      "How did average height change over time in each light group?",
      "Did leaf count and leaf color follow the same pattern as height?",
      "Which group looked healthiest overall? What evidence besides height supports your answer?",
      "How different were the three plants in the same group?",
      "Could anything other than light have been different between the groups?"
    ],
    extension: "Keep the hours the same and test how lamp distance (10, 20, and 30 cm) affects seedling growth.",
    note: "Taller is not automatically healthier. Plants with too little light can grow tall, thin, and pale as they stretch toward light. Look at all your measurements together."
  },

  {
    id: "water-seed-germination",
    title: "Water and Seed Germination",
    difficulty: "Easy",
    category: "Plant Science",
    themes: ["plants"],
    keywords: ["seeds", "germination", "sprout", "water", "radish", "paper towel", "bag"],
    summary: "Give groups of seeds different measured amounts of water and count how many sprout.",
    time: { active: "30 minutes to set up, then 5 minutes a day", waiting: "5–7 days" },
    supplies: "Radish seeds, paper towels, zip-top bags, measuring spoons",
    question: "How does the amount of water affect seed germination?",
    investigating: "Seeds need water to sprout, but how much? You will place groups of seeds on damp paper towels with different measured amounts of water and count how many sprout over a week.",
    materials: [
      "50 or more seeds from one packet (radish seeds sprout quickly)",
      "5 or 10 paper towels of the same brand",
      "5 or 10 zip-top sandwich bags",
      "Measuring spoons (1 teaspoon is about 5 mL) or a medicine syringe",
      "Water",
      "Marker for labeling bags",
      "Magnifying glass (optional)"
    ],
    safety: [
      "Wash your hands after handling seeds, and do not eat them.",
      "If mold grows in a bag, do not open it. Ask your teacher how to throw it away."
    ],
    independent: "Amount of water added to each bag: 0, 5, 10, 20, and 30 mL",
    dependent: "Percentage of seeds that germinate (sprout a visible root) within 7 days",
    controlled: [
      "Seed type and packet",
      "Number of seeds per bag (10)",
      "Paper towel size and how it is folded",
      "Location and temperature",
      "What counts as germinated (root at least 2 mm long)"
    ],
    comparison: "The 0 mL bag is a comparison group that shows what happens with no added water.",
    repeat: "Use 10 seeds per bag. If you can, make 2 bags for each water amount (20 seeds per group).",
    procedure: [
      "Label bags: 0 mL, 5 mL, 10 mL, 20 mL, and 30 mL.",
      "Fold one paper towel the same way for each bag so it fits flat inside.",
      "Add the measured water evenly over each paper towel. The 0 mL towel stays dry.",
      "Place 10 seeds spread apart on each towel and slide it into its bag. Seal the bag, leaving a little air inside.",
      "Lay all bags flat in the same spot at room temperature, out of direct sunlight.",
      "Each day at about the same time, count the seeds that have a root at least 2 mm long. Record the count without opening the bags.",
      "Continue for 7 days.",
      "Calculate the germination percentage: (number sprouted ÷ number of seeds) × 100."
    ],
    tables: [
      {
        title: "Seeds sprouted (count each day)",
        cols: ["Water (mL)", "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7", "Germination %"],
        rows: ["0", "5", "10", "20", "30"]
      }
    ],
    graph: "Bar graph of final germination percentage for each water amount. You can also make a line graph of the number sprouted each day, one line per water amount.",
    questions: [
      "Which water amount had the highest germination percentage? The lowest?",
      "Did any amount seem to be too much water? What did those seeds look like?",
      "Did some groups sprout faster even if they ended with similar totals?",
      "If you made two bags per group, how similar were they?",
      "How might seeds in soil behave differently from seeds on a paper towel?"
    ],
    extension: "Use the best water amount and test how temperature (refrigerator, room, warm spot) affects germination."
  },

  {
    id: "ramp-height-toy-car",
    title: "Ramp Height and Toy Car Distance",
    difficulty: "Easy",
    category: "Physics / Motion",
    themes: ["motion"],
    keywords: ["ramp", "toy car", "distance", "height", "motion", "speed", "energy", "incline"],
    summary: "Release a toy car from ramps of different heights and measure how far it rolls across the floor.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Toy car, board or stiff cardboard, books, tape measure",
    question: "How does ramp height affect how far a toy car travels after leaving the ramp?",
    investigating: "You will raise one end of a ramp to different heights, let a toy car roll down without pushing it, and measure how far it rolls across the same floor.",
    materials: [
      "One small toy car that rolls straight",
      "A smooth board or stiff piece of cardboard about 1 m long",
      "Stack of books or blocks to raise the ramp",
      "Meter stick or ruler",
      "Tape measure",
      "Masking tape",
      "A smooth, open floor"
    ],
    safety: [
      "Make sure the stack of books is steady so it cannot fall.",
      "Keep the area clear so no one trips over the ramp or steps on the car."
    ],
    independent: "Ramp height (cm), measured from the floor to the top of the ramp",
    dependent: "Distance (cm) the car travels from the bottom of the ramp to where it stops",
    controlled: [
      "Same car and same ramp",
      "Same starting line on the ramp",
      "Same floor surface",
      "Car is released, never pushed"
    ],
    comparison: "No untreated group is needed. You are comparing ramp heights to each other.",
    repeat: "Do at least 5 runs at each height.",
    procedure: [
      "Put a strip of tape on the ramp near the top as the starting line.",
      "Raise the top of the ramp to 10 cm with books. Measure from the floor to the top edge of the ramp.",
      "Tape the bottom of the ramp to the floor so there is a smooth edge with no bump.",
      "Hold the car behind a ruler at the starting line. Lift the ruler straight up to release the car without pushing it.",
      "When the car stops, measure from the bottom of the ramp straight to the front of the car. Record the distance in centimeters.",
      "If the car hits a wall or falls off the side of the ramp, note it and repeat that run.",
      "Do 5 runs at 10 cm. Then repeat at 20 cm, 30 cm, and 40 cm.",
      "Find the average distance for each height."
    ],
    tables: [
      {
        title: "Distance traveled",
        cols: ["Ramp height (cm)", "Run 1 (cm)", "Run 2 (cm)", "Run 3 (cm)", "Run 4 (cm)", "Run 5 (cm)", "Average (cm)"],
        rows: ["10", "20", "30", "40"]
      }
    ],
    graph: "Line graph or scatterplot: ramp height (cm) on the x-axis and average distance (cm) on the y-axis.",
    questions: [
      "How did average distance change as the ramp got higher?",
      "Did doubling the height double the distance? Use your numbers to explain.",
      "How much did the 5 runs at the same height vary?",
      "Why is it important to release the car instead of pushing it?",
      "What could have caused the car to curve or stop early?"
    ],
    extension: "Keep the ramp at one height and compare how far the car rolls on different floor surfaces, such as tile, carpet, and wood."
  },

  {
    id: "ice-cube-insulation",
    title: "Ice Cube Insulation",
    difficulty: "Easy",
    category: "Thermal Science",
    themes: ["heat"],
    keywords: ["ice", "melting", "insulation", "wrap", "foil", "cloth", "bubble wrap", "keep cold"],
    summary: "Wrap identical cups of ice in different materials and measure how much meltwater each one makes.",
    time: { active: "About 1 hour per round", waiting: "1 hour of melting per round" },
    supplies: "Identical cups, ice cubes, foil, cloth, bubble wrap, measuring cup",
    question: "Which wrapping material slows ice melting the most?",
    investigating: "Insulation slows the movement of heat. You will wrap identical cups of ice in different materials, wait the same amount of time, and measure how much of the ice melted.",
    materials: [
      "5 identical plastic cups with lids (or cover each with the same small square of cardboard)",
      "Ice cubes from the same tray",
      "Kitchen scale (to give each cup the same amount of ice)",
      "Wrapping materials: aluminum foil, a cotton sock or cloth, bubble wrap, newspaper",
      "Tape or rubber bands",
      "Measuring cup or graduated cylinder with mL marks",
      "Fork or spoon to hold back ice while pouring",
      "Timer"
    ],
    safety: [
      "Wipe up water spills right away.",
      "Be careful of sharp edges on aluminum foil."
    ],
    independent: "Wrapping material around the cup",
    dependent: "Meltwater collected (mL) after 60 minutes",
    controlled: [
      "Identical cups and lids",
      "Same mass of ice in each cup (about 60 g)",
      "Same number of layers of each wrap",
      "Same location and starting time",
      "Same melting time"
    ],
    comparison: "Include one unwrapped cup. It shows how fast ice melts with no insulation.",
    repeat: "Repeat the whole test at least 3 times (on different days, or with 3 cups for each material at once).",
    procedure: [
      "Label the cups: foil, cloth, bubble wrap, newspaper, and unwrapped.",
      "Wrap the sides of each cup with one material, using the same number of layers. Leave the unwrapped cup bare.",
      "Weigh about 60 g of ice into each cup as quickly as you can and put on the lids.",
      "Place all cups side by side on the same table, away from sunlight and vents. Start the timer.",
      "After 60 minutes, hold the ice back with a fork and pour the meltwater from one cup into the measuring cup. Record the volume in mL.",
      "Rinse and dry the measuring cup, then do the same for each cup in the same order.",
      "Repeat the whole test at least 2 more times.",
      "Find the average meltwater for each material."
    ],
    tables: [
      {
        title: "Meltwater after 60 minutes",
        cols: ["Wrapping", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)"],
        rows: ["Unwrapped", "Aluminum foil", "Cloth", "Bubble wrap", "Newspaper"]
      }
    ],
    graph: "Bar graph: wrapping material on the x-axis and average meltwater (mL) on the y-axis.",
    questions: [
      "Which material had the least meltwater? Which had the most?",
      "How did each wrapped cup compare with the unwrapped cup?",
      "What do the materials that worked best have in common?",
      "Were your three trials similar? What might have changed between them?",
      "Why is it important for every cup to start with the same mass of ice?"
    ],
    extension: "Test whether 1, 2, or 3 layers of your best material changes the amount of meltwater."
  },

  {
    id: "water-temperature-dissolving",
    title: "Water Temperature and Dissolving",
    difficulty: "Easy",
    category: "Chemistry",
    themes: ["chemistry"],
    keywords: ["sugar", "dissolve", "temperature", "water", "warm", "cold", "solution", "stir"],
    summary: "Time how long sugar takes to dissolve in cool, room-temperature, and warm water.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Sugar, clear cups, thermometer, measuring tools, timer",
    question: "How does water temperature affect how quickly sugar dissolves?",
    investigating: "When sugar dissolves, it breaks into pieces too small to see and spreads through the water. You will time how long the same amount of sugar takes to disappear in water at different temperatures, stirring the same way every time.",
    materials: [
      "Granulated sugar",
      "Measuring tablespoon",
      "3 or more clear plastic cups of the same size",
      "Measuring cup",
      "Thermometer",
      "Cool water (from the refrigerator), room-temperature water, and warm tap water",
      "Spoon for stirring",
      "Timer or stopwatch"
    ],
    safety: [
      "Do not use boiling water. An adult should prepare the warm water and check that it is below 45 °C (113 °F).",
      "Do not taste or drink anything you use in the experiment.",
      "Use plastic cups, not glass, and wipe spills right away."
    ],
    independent: "Water temperature (cool, room temperature, warm)",
    dependent: "Time (seconds) for the sugar to completely dissolve",
    controlled: [
      "Amount of water (200 mL)",
      "Amount of sugar (1 level tablespoon)",
      "Stirring speed (about one circle per second) and spoon",
      "Same type of cup",
      "Same rule for deciding when sugar is dissolved"
    ],
    comparison: "Room-temperature water can be your baseline to compare cool and warm water against.",
    repeat: "Do at least 3 trials at each temperature, using fresh water and sugar each time.",
    procedure: [
      "Decide what “dissolved” means before you begin, such as “no crystals can be seen on the bottom when I look from the side and from below.”",
      "Measure 200 mL of cool water into a clear cup. Measure and record its temperature.",
      "Add 1 level tablespoon of sugar and start the timer at the same moment.",
      "Stir in steady circles, about one circle per second.",
      "Stop the timer when the sugar is dissolved by your rule. Record the time in seconds.",
      "Repeat with room-temperature water and with warm water, recording each starting temperature.",
      "Repeat the whole set at least 2 more times with fresh water and sugar.",
      "Find the average time for each temperature."
    ],
    tables: [
      {
        title: "Dissolving times",
        cols: ["Water", "Starting temp (°C)", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)"],
        rows: ["Cool", "Room temperature", "Warm"]
      }
    ],
    graph: "Line graph or scatterplot: water temperature (°C) on the x-axis and average dissolving time (s) on the y-axis.",
    questions: [
      "How did dissolving time change as the water got warmer?",
      "Were your trials at the same temperature close together? Why might they differ?",
      "Why was it important to stir the same way every time?",
      "Deciding when sugar is “dissolved” takes judgment. How could you make that decision more consistent?",
      "Did the water temperature change during the trial? How might that matter?"
    ],
    extension: "At room temperature, compare how quickly the same mass of granulated sugar, powdered sugar, and a sugar cube dissolves.",
    note: "Warm water may cool down a little while you stir. Record the starting temperature so you know what you actually tested."
  },

  {
    id: "surface-color-warming",
    title: "Surface Color and Warming",
    difficulty: "Easy",
    category: "Energy / Thermal Science",
    themes: ["heat"],
    keywords: ["color", "sunlight", "temperature", "black", "white", "absorb", "solar", "paper"],
    summary: "Cover identical cups of water with different colored paper and measure how much each warms in sunlight.",
    time: { active: "About 1 hour per round", waiting: "None (measure during the hour)" },
    supplies: "Identical cups, colored construction paper, thermometers, tape",
    question: "How does the color of a paper covering affect a container's temperature in sunlight?",
    investigating: "Different colors reflect and absorb different amounts of light. You will cover identical cups of water with different colors of the same kind of paper, set them in the sun together, and measure how much the water warms.",
    materials: [
      "4–5 identical clear plastic cups",
      "Construction paper from the same pack in white, black, and 2 other colors",
      "Tape",
      "Measuring cup",
      "Water",
      "Identical thermometers, one per cup (or one digital thermometer used in the same order)",
      "Timer",
      "A sunny spot outdoors or in a sunny window"
    ],
    safety: [
      "Never look directly at the sun.",
      "If you are outside, wear a hat and drink water.",
      "Use digital or alcohol thermometers, not mercury thermometers."
    ],
    independent: "Color of the paper covering",
    dependent: "Temperature change of the water (°C) after 40 minutes",
    controlled: [
      "Same paper type and thickness",
      "Identical cups and the same amount of water (150 mL)",
      "Same starting water temperature",
      "Cups placed together in the same sunlight",
      "Same type of thermometer and measuring times"
    ],
    comparison: "Add an uncovered cup to show how much the water warms with no paper covering.",
    repeat: "Repeat on at least 3 sunny days, or test 3 cups of each color at the same time. Swap the cup positions each trial.",
    procedure: [
      "Wrap the sides of each cup with one color of paper and tape it. Cut a matching paper lid with a small hole for the thermometer.",
      "Fill each cup with 150 mL of water from the same pitcher so all start at the same temperature.",
      "Put on the lids and insert a thermometer in each cup. Record the starting temperatures.",
      "Set the cups side by side in direct sunlight at the same time.",
      "Record each cup's temperature every 10 minutes for 40 minutes.",
      "Calculate the change for each cup: final temperature − starting temperature.",
      "Repeat on other days (or with more cups), moving each color to a different position.",
      "Find the average temperature change for each color."
    ],
    tables: [
      {
        title: "Temperatures for one trial (°C)",
        cols: ["Covering", "Start", "10 min", "20 min", "30 min", "40 min", "Change"],
        rows: ["White", "Black", "", "", "Uncovered"]
      },
      {
        title: "Temperature change summary",
        cols: ["Covering", "Trial 1 (°C)", "Trial 2 (°C)", "Trial 3 (°C)", "Average change (°C)"],
        rows: ["White", "Black", "", "", "Uncovered"]
      }
    ],
    graph: "Line graph: time (min) on the x-axis and temperature (°C) on the y-axis, with one line per color. Add a bar graph of average temperature change.",
    questions: [
      "Which color warmed the most? Which warmed the least?",
      "How did the covered cups compare with the uncovered cup?",
      "Did the colors change temperature at a steady rate or faster at the start?",
      "Did clouds or shade affect any trial? How did you handle it?",
      "How could your results help someone choose a color for a roof, a car, or clothing?"
    ],
    extension: "After the warming test, move the cups into the shade and measure how quickly each color cools."
  },

  {
    id: "pendulum-length",
    title: "Pendulum Length and Swing Time",
    difficulty: "Easy",
    category: "Physics / Motion",
    themes: ["motion"],
    keywords: ["pendulum", "swing", "string", "length", "period", "time", "washer"],
    summary: "Change the string length of a pendulum and time 10 complete swings.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "String, metal washers, tape, ruler, stopwatch, protractor",
    question: "How does string length affect a pendulum's swing time?",
    investigating: "A pendulum is a weight hanging from a string that swings back and forth. You will change the string length and time how long 10 complete swings take.",
    materials: [
      "Strong string (about 1.5 m)",
      "2–3 large metal washers taped together (the hanging weight)",
      "A pencil or ruler taped firmly to the edge of a table (the pivot)",
      "Masking tape",
      "Meter stick",
      "Protractor",
      "Stopwatch",
      "A partner"
    ],
    safety: [
      "Make sure the pivot is firmly taped so the pendulum cannot fall.",
      "Keep faces and feet away from the swinging weight."
    ],
    independent: "String length (cm), from the pivot to the middle of the washers",
    dependent: "Time (s) for 10 complete swings",
    controlled: [
      "Same hanging weight",
      "Same release angle (about 15°)",
      "Release without pushing",
      "Same person timing"
    ],
    comparison: "No untreated group is needed. You are comparing string lengths to each other.",
    repeat: "Do at least 3 trials for each length.",
    procedure: [
      "Tie the washers to one end of the string. Tie the other end to the pivot.",
      "Adjust the string so the length from the pivot to the middle of the washers is 20 cm.",
      "Hold a protractor at the pivot. Pull the weight to the side until the string is at 15°.",
      "Let go without pushing. Start the stopwatch at the same moment.",
      "Count complete swings. One complete swing is over and back to where it started. Stop the timer at the end of the 10th swing.",
      "Record the time. Do 3 trials at this length.",
      "Repeat with lengths of 40, 60, 80, and 100 cm.",
      "Find the average time for 10 swings, then divide by 10 to find the time for one swing."
    ],
    tables: [
      {
        title: "Swing times",
        cols: ["Length (cm)", "Trial 1: 10 swings (s)", "Trial 2: 10 swings (s)", "Trial 3: 10 swings (s)", "Average: 10 swings (s)", "Time for 1 swing (s)"],
        rows: ["20", "40", "60", "80", "100"]
      }
    ],
    graph: "Line graph or scatterplot: string length (cm) on the x-axis and time for one swing (s) on the y-axis.",
    questions: [
      "How did swing time change as the string got longer?",
      "When the length doubled, did the swing time double? Use your numbers.",
      "Why might timing 10 swings give a better result than timing just one?",
      "How close were your 3 trials at each length?",
      "What would you predict for a 120 cm string? How could you check?"
    ],
    extension: "Keep the length at 60 cm and test whether the number of washers changes the swing time."
  },

  {
    id: "soil-drainage",
    title: "Soil Drainage",
    difficulty: "Easy",
    category: "Earth Science",
    themes: ["earth"],
    keywords: ["soil", "drainage", "sand", "clay", "water", "dirt", "funnel", "earth"],
    summary: "Pour the same amount of water through different soils and measure how much drains out.",
    time: { active: "About 1 hour", waiting: "1–2 days to let soils air-dry first" },
    supplies: "3 soil types, plastic bottles, coffee filters, measuring cup",
    question: "Which soil type allows water to drain through fastest?",
    investigating: "Soils are made of particles of different sizes. You will pour the same amount of water through equal amounts of different soils and measure how much drains through in a set time.",
    materials: [
      "3 soil types, such as sand, potting soil, and clay-rich soil from outside (with permission)",
      "3 identical 2-liter plastic bottles (an adult cuts each one in half)",
      "3 coffee filters",
      "Measuring cup with mL marks",
      "Water",
      "Timer",
      "Newspaper or tray for spills"
    ],
    safety: [
      "An adult should cut the bottles.",
      "Wear gloves or wash your hands after handling soil.",
      "Do not collect soil where animals use the bathroom or where chemicals may have been sprayed."
    ],
    independent: "Soil type",
    dependent: "Water collected (mL) after 5 minutes",
    controlled: [
      "Same soil volume (1 cup, about 250 mL)",
      "Identical containers and filters",
      "Same amount of water (200 mL), poured the same way",
      "Soils equally dry at the start",
      "Same collecting time"
    ],
    comparison: "No untreated group is needed. You are comparing soil types to each other.",
    repeat: "Do at least 3 trials for each soil, using fresh soil each time.",
    procedure: [
      "Spread each soil on newspaper for 1–2 days so all soils are about equally dry.",
      "Have an adult cut each bottle in half. Turn the top half upside down into the bottom half to make a funnel and collector.",
      "Place a coffee filter inside each funnel.",
      "Measure 1 cup of soil into each funnel without packing it down.",
      "Pour 200 mL of water slowly and evenly over the soil and start the timer.",
      "After 5 minutes, lift the funnel and pour the collected water into the measuring cup. Record the amount in mL.",
      "Empty the soil and use fresh soil for each new trial.",
      "Find the average water collected for each soil."
    ],
    tables: [
      {
        title: "Water drained in 5 minutes",
        cols: ["Soil type", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)"],
        rows: ["Sand", "Potting soil", "Clay-rich soil"]
      }
    ],
    graph: "Bar graph: soil type on the x-axis and average water collected (mL) on the y-axis.",
    questions: [
      "Which soil drained the most water in 5 minutes? Which drained the least?",
      "How did the soil particles look or feel? Did that connect with your results?",
      "Where did the water go that did not drain through?",
      "How might soil drainage matter for gardens, farms, or building foundations?",
      "Were your trials consistent? What might have changed between them?"
    ],
    extension: "Mix sand and potting soil in different amounts (all sand, half and half, all soil) and test how the mixture affects drainage."
  },

  {
    id: "rubber-band-pitch",
    title: "Rubber Band Pitch",
    difficulty: "Easy",
    category: "Sound / Physics",
    themes: ["sound"],
    keywords: ["rubber band", "pitch", "sound", "vibration", "frequency", "music", "tuner"],
    summary: "Slide a bridge under a rubber band to change its vibrating length and measure the pitch.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Sturdy box, thick rubber band, pencil, ruler, tuner (if approved)",
    question: "How does the vibrating length of a rubber band affect its pitch?",
    investigating: "Sounds are made by vibrations. You will slide a pencil under a stretched rubber band to change how much of it can vibrate, pluck it, and measure or compare the pitch.",
    materials: [
      "A sturdy open box or plastic container about 30 cm long",
      "One thick rubber band that fits snugly around the box the long way",
      "A pencil to use as a bridge",
      "Ruler",
      "A teacher-approved tuner app or tuner (optional)",
      "Safety glasses"
    ],
    safety: [
      "Wear safety glasses in case the rubber band snaps.",
      "Do not overstretch the band or aim it at anyone.",
      "Only use a tuner app or device your teacher approves."
    ],
    independent: "Vibrating length (cm): the distance from the pencil bridge to the edge of the box",
    dependent: "Pitch, measured as frequency (Hz) with a tuner, or recorded as higher or lower",
    controlled: [
      "Same rubber band and box",
      "Band stays wrapped the same way (tension changed only by the bridge, not by stretching it farther)",
      "Same plucking strength and spot",
      "Same tuner position"
    ],
    comparison: "No untreated group is needed. You are comparing lengths to each other.",
    repeat: "Pluck at least 3 times at each length and record each reading.",
    procedure: [
      "Stretch the rubber band around the box the long way.",
      "Slide the pencil under the band so the part between the pencil and the box edge is 25 cm long.",
      "Pluck the middle of that part with the same strength each time.",
      "If you have a tuner, hold it the same distance away and record the frequency in hertz (Hz). Without a tuner, record whether the sound is higher or lower than the length before.",
      "Pluck 3 times and record each reading.",
      "Move the bridge to make vibrating lengths of 20, 15, 10, and 5 cm and repeat.",
      "Find the average frequency for each length."
    ],
    tables: [
      {
        title: "Pitch",
        cols: ["Vibrating length (cm)", "Pluck 1 (Hz)", "Pluck 2 (Hz)", "Pluck 3 (Hz)", "Average (Hz)", "Higher or lower than before?"],
        rows: ["25", "20", "15", "10", "5"]
      }
    ],
    graph: "Line graph or scatterplot: vibrating length (cm) on the x-axis and average frequency (Hz) on the y-axis. Without a tuner, make a chart showing the order from lowest to highest pitch.",
    questions: [
      "How did the pitch change as the vibrating length got shorter?",
      "Did the change in pitch seem steady, or bigger at some lengths?",
      "Moving the bridge may change the band's tension a little. How could that affect your results?",
      "How is this similar to how a guitar or violin player changes notes?",
      "Were your three plucks at the same length consistent?"
    ],
    extension: "Keep the vibrating length the same and compare a thin rubber band with a thick one.",
    note: "Rubber bands make quiet sounds with several tones mixed together, so a tuner may jump around. Take the reading that shows up most often."
  },

  {
    id: "drops-on-a-penny",
    title: "Drops on a Penny",
    difficulty: "Easy",
    category: "Water Science / Surface Tension",
    themes: ["water", "chemistry"],
    keywords: ["penny", "drops", "surface tension", "soap", "water", "dropper", "coin"],
    summary: "Count how many drops of water a penny can hold before it spills, with different amounts of soap mixed in.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Pennies, dropper, dish soap, small cups, paper towels",
    question: "How does adding dish soap affect the number of drops a penny can hold?",
    investigating: "Water molecules pull on each other, which lets water form a dome on top of a penny. You will mix different amounts of dish soap into water and count how many drops the penny holds before the water spills.",
    materials: [
      "One penny (and a spare)",
      "One plastic dropper or pipette",
      "Liquid dish soap",
      "4 small cups",
      "Measuring cup",
      "Water",
      "Paper towels",
      "A small flat plate to hold the penny"
    ],
    safety: [
      "Do not taste the soap water. Wash your hands if soap gets on them, and keep it away from your eyes.",
      "Wipe up spills."
    ],
    independent: "Soap concentration: 0, 1, 2, and 4 drops of dish soap in 50 mL of water",
    dependent: "Number of drops the penny holds before water spills over the edge",
    controlled: [
      "Same penny, heads side up",
      "Same dropper",
      "Same drop height (about 1 cm above the penny)",
      "Same cleaning and drying steps between trials"
    ],
    comparison: "Plain water (0 drops of soap) is the comparison group.",
    repeat: "Do at least 3 trials (5 is better) for each soap mixture.",
    procedure: [
      "Label the cups 0, 1, 2, and 4. Put 50 mL of water in each.",
      "Add that many drops of dish soap to each cup and stir gently so it does not foam.",
      "Rinse the penny with plain water, dry it with a paper towel, and lay it heads up on the plate.",
      "Fill the dropper with plain water (cup 0). Hold it straight up about 1 cm above the penny.",
      "Squeeze out one drop at a time, counting each drop, until water spills over the edge. Record the number of drops that stayed on.",
      "Clean and dry the penny the same way after every trial.",
      "Test each mixture in order from least soap to most soap. Rinse the dropper well with plain water before switching mixtures.",
      "Find the average number of drops for each mixture."
    ],
    tables: [
      {
        title: "Drops held",
        cols: ["Soap (drops in 50 mL)", "Trial 1", "Trial 2", "Trial 3", "Trial 4", "Trial 5", "Average"],
        rows: ["0 (plain water)", "1", "2", "4"]
      }
    ],
    graph: "Bar graph or line graph: soap amount on the x-axis and average number of drops on the y-axis.",
    questions: [
      "How did adding soap change the number of drops?",
      "Did more soap always make a bigger difference?",
      "Why do you think the order of testing (least soap to most soap) matters?",
      "What did the water dome look like with and without soap?",
      "What might cause trials with the same mixture to be different?"
    ],
    extension: "Use plain water and compare how many drops a penny, nickel, and quarter hold. Measure each coin's diameter too."
  },

  /* ===================== MEDIUM ===================== */

  {
    id: "salt-seed-germination",
    title: "Salt and Seed Germination",
    difficulty: "Medium",
    category: "Plant Science / Environmental Science",
    themes: ["plants", "earth"],
    keywords: ["salt", "seeds", "germination", "roots", "salty water", "radish", "sprout"],
    summary: "Water groups of seeds with different salt solutions and measure germination and early root length.",
    time: { active: "45 minutes to set up, then 10 minutes a day", waiting: "7 days" },
    supplies: "Radish seeds, table salt, paper towels, zip-top bags, ruler",
    question: "How does salt concentration affect seed germination?",
    investigating: "Salt can build up in soil near roads or in dry farmland. You will water groups of seeds with different salt solutions and measure how many sprout and how long their first roots grow.",
    materials: [
      "80 or more radish seeds from one packet",
      "Table salt",
      "Measuring spoons and a kitchen scale (if available)",
      "Measuring cup",
      "4 cups or jars for the solutions",
      "8 paper towels of the same brand",
      "8 zip-top sandwich bags",
      "Ruler with millimeter marks",
      "Marker for labels"
    ],
    safety: [
      "Wash your hands after handling seeds and salt water. Do not eat the seeds.",
      "Salt water stings cuts and eyes, so keep your hands away from your face.",
      "If mold grows in a bag, do not open it. Ask your teacher how to throw it away."
    ],
    independent: "Salt concentration of the watering solution: 0, ¼, ½, and 1 teaspoon of salt per cup (250 mL) of water",
    dependent: "Germination percentage after 7 days and root length (mm) on day 4",
    controlled: [
      "Seed type and packet",
      "10 seeds per bag",
      "Same amount of solution per bag (15 mL)",
      "Same paper towel size and fold",
      "Same location and temperature"
    ],
    comparison: "Plain water (0 teaspoons of salt) is the comparison group.",
    repeat: "Make 2 bags for each salt solution (20 seeds per group).",
    procedure: [
      "Mix each solution in a labeled cup: 250 mL of water plus 0, ¼, ½, or 1 teaspoon of salt. Stir until the salt dissolves. If you have a scale, record the grams of salt.",
      "Label 2 bags for each solution.",
      "Fold a paper towel to fit each bag. Add 15 mL of the matching solution evenly over the towel.",
      "Place 10 seeds spaced apart on each towel, slide it into the bag, and seal it with a little air inside.",
      "Lay all bags flat in the same spot at room temperature, out of direct sunlight.",
      "Each day, count the seeds with a root at least 2 mm long, without opening the bags.",
      "On day 4, measure the root length of every sprouted seed through the bag with a ruler. Record each length.",
      "On day 7, record the final count and calculate the germination percentage for each solution."
    ],
    tables: [
      {
        title: "Seeds sprouted (both bags together, out of 20)",
        cols: ["Salt per cup", "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7", "Germination %"],
        rows: ["0 tsp", "¼ tsp", "½ tsp", "1 tsp"]
      },
      {
        title: "Root length on day 4",
        cols: ["Salt per cup", "Root lengths (mm) — list each sprouted seed", "Average root length (mm)"],
        rows: ["0 tsp", "¼ tsp", "½ tsp", "1 tsp"]
      }
    ],
    graph: "Bar graph of germination percentage for each salt amount, and a second bar graph of average root length.",
    questions: [
      "How did germination percentage change as the salt amount increased?",
      "Did root length show the same pattern as germination?",
      "Were the two bags in each group similar? What might explain differences?",
      "Water can evaporate inside the bags. How might that change the salt concentration?",
      "What could your results mean for plants growing near salted roads?"
    ],
    extension: "Compare how two different kinds of seeds, such as radish and bean, respond to the same salt solutions."
  },

  {
    id: "soil-type-plant-growth",
    title: "Soil Type and Plant Growth",
    difficulty: "Medium",
    category: "Plant Science",
    themes: ["plants", "earth"],
    keywords: ["soil", "plants", "growth", "beans", "potting soil", "sand", "clay", "garden"],
    summary: "Grow the same kind of plant in different soils and track height and leaves for several weeks.",
    time: { active: "1 hour to set up, then about 15 minutes twice a week", waiting: "About 4 weeks" },
    supplies: "Bean seeds, 12 pots, 3 soil types, ruler, measuring cup",
    question: "How does soil type affect plant growth?",
    investigating: "Soils hold water and nutrients differently. You will grow several plants of the same kind in each of three soils, with everything else kept the same, and measure their growth for about four weeks.",
    materials: [
      "One packet of bush bean seeds (or another fast-growing plant)",
      "12 identical pots with drainage holes",
      "3 soil types, such as potting mix, sandy soil, and clay-rich garden soil (with permission)",
      "Trays to catch water",
      "Measuring cup",
      "Ruler",
      "Masking tape and marker",
      "A sunny window or the same grow light for all pots"
    ],
    safety: [
      "Wear gloves or wash your hands after handling soil.",
      "Get permission before digging soil, and avoid areas with animal waste or sprayed chemicals.",
      "Do not eat the seeds."
    ],
    independent: "Soil type",
    dependent: "Plant height (cm) and number of leaves",
    controlled: [
      "Same plant species and seed packet",
      "Same pot size and amount of soil",
      "Same light",
      "Same amount of water on the same schedule",
      "Same temperature"
    ],
    comparison: "Potting mix, which is made for growing plants, can be the baseline for comparing the other soils.",
    repeat: "Grow 4 separate plants in each soil. Measuring one plant many times is not the same as testing many plants.",
    procedure: [
      "Label 4 pots for each soil type.",
      "Fill each pot with the same amount of its soil.",
      "Plant 2 seeds in each pot at the same depth and water each pot with the same amount.",
      "Place all pots together in the same light. Rotate their positions every few days so no pot always gets the best spot.",
      "When seedlings appear, remove the extra one so each pot has one plant. Do this for all pots on the same day.",
      "Water every pot with the same amount on the same schedule (for example, 50 mL every other day).",
      "Twice a week, measure each plant's height from the soil to the top of the stem and count the leaves.",
      "Write observations such as leaf color, wilting, or soil that stays soggy or dries out fast.",
      "Continue for about 4 weeks. Find the average height and leaf count for each soil on each measuring day."
    ],
    tables: [
      {
        title: "Height (cm), measured twice a week",
        cols: ["Plant", "Wk 1 #1", "Wk 1 #2", "Wk 2 #1", "Wk 2 #2", "Wk 3 #1", "Wk 3 #2", "Wk 4 #1", "Wk 4 #2"],
        rows: ["Soil 1 – plant 1", "Soil 1 – plant 2", "Soil 1 – plant 3", "Soil 1 – plant 4", "Soil 2 – plant 1", "Soil 2 – plant 2", "Soil 2 – plant 3", "Soil 2 – plant 4", "Soil 3 – plant 1", "Soil 3 – plant 2", "Soil 3 – plant 3", "Soil 3 – plant 4"]
      },
      {
        title: "Leaf count on the final day",
        cols: ["Soil type", "Plant 1", "Plant 2", "Plant 3", "Plant 4", "Average"],
        rows: ["", "", ""]
      }
    ],
    graph: "Line graph: measuring day on the x-axis and average height (cm) on the y-axis, one line per soil type.",
    questions: [
      "Which soil had the tallest plants on average? Which had the most leaves?",
      "Did the differences appear right away or later?",
      "How different were the 4 plants in the same soil?",
      "The same amount of water may stay soggy in one soil and dry out fast in another. How might that be part of your results?",
      "What would you change if you did this again?"
    ],
    extension: "At the end, gently wash the roots of each plant and compare root length for each soil."
  },

  {
    id: "water-filter-materials",
    title: "Water Filter Materials",
    difficulty: "Medium",
    category: "Environmental Science / Engineering",
    themes: ["earth", "engineering", "water"],
    keywords: ["water filter", "filtration", "cloudy water", "sand", "gravel", "charcoal", "cotton", "clean water"],
    summary: "Pour cloudy water through different filter materials and rate how clear it comes out.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Plastic bottles, sand, gravel, cotton, coffee filters, clean soil",
    question: "Which filter material removes the most visible particles from cloudy water?",
    investigating: "Filters trap particles as water passes through. You will make cloudy water with clean soil, pour it through different filter materials, and rate how clear each sample is and how long it takes to filter.",
    materials: [
      "Clean soil from a bag of potting soil or garden soil (about ½ cup)",
      "Tap water (about 4 liters)",
      "Large pitcher or jar for mixing",
      "3 or more identical plastic bottles cut in half by an adult (top half becomes a funnel)",
      "Filter materials: sand, small gravel, cotton balls, coffee filters, and aquarium activated charcoal (rinsed)",
      "Measuring cup with mL marks",
      "Clear cups for collected water",
      "An index card with a thick black X drawn on it",
      "Timer",
      "Gloves"
    ],
    safety: [
      "Do not drink any test water, even if it looks clear. Clear water is not necessarily safe; these filters do not remove germs or chemicals.",
      "Use only clean soil mixed with tap water, never water from a pond, ditch, or other unknown source.",
      "An adult should cut the bottles.",
      "Wear gloves when handling charcoal and wash your hands afterward."
    ],
    independent: "Filter material",
    dependent: "Water clarity (1–5 scale) and time (s) to collect 100 mL of filtered water",
    controlled: [
      "Same cloudy water, stirred before each pour",
      "Same amount of water poured (200 mL)",
      "Same depth of filter material (about 5 cm) in identical funnels",
      "Same clarity scale, lighting, and background",
      "Same person rating clarity"
    ],
    comparison: "Save a cup of unfiltered cloudy water and rate it too. It shows the starting clarity.",
    repeat: "Do at least 3 trials for each material, using fresh material each time.",
    procedure: [
      "Mix about 2 tablespoons of clean soil into 1 liter of tap water to make cloudy water. Mix more the same way as needed.",
      "Make a clarity scale: hold a clear cup of water in front of the X card. 1 = cannot see the X, 2 = X is a faint blur, 3 = X is visible but water is cloudy, 4 = X is clear with slight cloudiness, 5 = looks as clear as tap water.",
      "Place a coffee filter or a small cotton plug in the neck of each funnel so the material cannot fall through. Use the same plug in every funnel.",
      "Add about 5 cm of one filter material to each funnel. Rinse sand, gravel, and charcoal first with tap water.",
      "Stir the cloudy water. Measure 200 mL and pour it into a funnel at a steady speed. Start the timer.",
      "Stop the timer when 100 mL has collected below. If a filter has not released 100 mL after 10 minutes, record “more than 10 min.”",
      "Pour the filtered water into a clear cup and rate its clarity using the X card. If possible, have a partner rate it without knowing which filter was used.",
      "Repeat with fresh material for each trial.",
      "Find the average clarity rating and average time for each material."
    ],
    tables: [
      {
        title: "Filter results",
        cols: ["Material", "Trial", "Time to collect 100 mL (s)", "Clarity (1–5)", "Notes (color, particles)"],
        rows: ["Unfiltered", "Sand – 1", "Sand – 2", "Sand – 3", "Gravel – 1", "Gravel – 2", "Gravel – 3", "Cotton – 1", "Cotton – 2", "Cotton – 3", "Charcoal – 1", "Charcoal – 2", "Charcoal – 3"]
      }
    ],
    graph: "Two bar graphs: average clarity rating for each material, and average filtering time for each material.",
    questions: [
      "Which material produced the clearest water? Which was fastest?",
      "Was the clearest filter also the slowest? What trade-offs did you notice?",
      "How consistent were the clarity ratings for the same material?",
      "Why is clearer water not necessarily safe to drink?",
      "How could you make the clarity rating less dependent on opinion?"
    ],
    extension: "Layer the materials in different orders inside one funnel and test which order gives the clearest water.",
    note: "The clarity scale is a judgment, so describe exactly how you rated each sample and use the same lighting every time."
  },

  {
    id: "electromagnet-coils",
    title: "Electromagnet Coil Count",
    difficulty: "Medium",
    category: "Electrical / Magnetism",
    themes: ["electricity"],
    keywords: ["electromagnet", "coils", "wire", "nail", "magnet", "paper clips", "battery", "magnetism"],
    summary: "Wrap different numbers of wire coils around a nail and count how many paper clips the electromagnet lifts.",
    time: { active: "1–2 hours", waiting: "None" },
    supplies: "Large iron nail, insulated wire, 1.5 V battery and holder, paper clips",
    question: "How does the number of wire coils affect an electromagnet's strength?",
    investigating: "Electric current flowing through a coil of wire makes a magnetic field, and an iron core makes it stronger. You will wrap different numbers of turns around the same nail and count how many paper clips it can lift.",
    materials: [
      "One large iron or steel nail or bolt (about 8 cm long)",
      "About 3 m of thin insulated (plastic-coated) copper wire",
      "One teacher-approved 1.5 V alkaline battery (D or AA) in a battery holder",
      "A box of identical small paper clips",
      "Wire strippers (adult use)",
      "Masking tape",
      "Kitchen scale (optional, to find the mass of clips)"
    ],
    safety: [
      "Use only a teacher-approved low-voltage battery and insulated wire, with an adult supervising.",
      "Connect the battery only for a few seconds at a time and disconnect between trials. The wire and battery can heat up quickly.",
      "Stop right away if the wire, battery, or holder feels warm, and let it cool.",
      "Never connect anything to a household outlet, and never use lithium or rechargeable batteries for this project.",
      "An adult should strip the wire ends. Be careful of the nail's sharp point."
    ],
    independent: "Number of turns of wire around the nail: 10, 20, 30, and 40",
    dependent: "Number of paper clips lifted (or their total mass in grams)",
    controlled: [
      "Same nail and same type of paper clips",
      "Same total length of wire in the circuit (extra wire is left unwrapped)",
      "Same battery",
      "Same connection time (about 5 seconds)",
      "Same way of dipping the nail into the clips"
    ],
    comparison: "Before each trial, touch the disconnected nail to the clips. It should lift none or almost none. This shows how much magnetism is left in the nail.",
    repeat: "Do at least 3 trials for each number of turns.",
    procedure: [
      "Have an adult strip about 2 cm of plastic off both wire ends.",
      "Wrap 10 tight turns of wire around the nail, all in the same direction. Leave the rest of the wire unwrapped so the total wire length stays the same for every test.",
      "Spread the paper clips in a shallow pile.",
      "Touch the disconnected nail to the clips and record how many it lifts (this should be 0 or very few).",
      "Connect the wire ends to the battery holder. Within 5 seconds, touch the nail tip to the pile, lift it straight up, and count the clips hanging on.",
      "Disconnect the battery right away. Record the number of clips.",
      "Wait a minute before the next trial. Do 3 trials at 10 turns.",
      "Unwrap and rewrap the nail with 20, 30, and 40 turns, repeating steps 4–7 each time. Test in a mixed order if you can, such as 30, 10, 40, 20.",
      "Find the average number of clips for each number of turns."
    ],
    tables: [
      {
        title: "Clips lifted",
        cols: ["Turns of wire", "Clips before connecting", "Trial 1 (clips)", "Trial 2 (clips)", "Trial 3 (clips)", "Average (clips)"],
        rows: ["10", "20", "30", "40"]
      }
    ],
    graph: "Line graph or scatterplot: number of turns on the x-axis and average clips lifted on the y-axis.",
    questions: [
      "How did the number of clips change as you added turns?",
      "Was the change steady, or did it level off?",
      "Did the battery seem to weaken during testing? How could that affect your results?",
      "Counting clips skips partial strength (a clip that almost sticks). How could you measure strength more exactly?",
      "Why did you keep the total wire length the same even though the number of turns changed?"
    ],
    extension: "Keep the number of turns the same and compare nails or bolts of different thicknesses.",
    note: "Changing the number of turns can also change how much current flows, because current depends on the wire's resistance and the battery. Keeping the total wire length the same helps, but a battery also weakens as you use it. Mention this limitation in your conclusion."
  },

  {
    id: "fruit-battery",
    title: "Fruit Battery Comparison",
    difficulty: "Medium",
    category: "Electrical / Chemistry",
    themes: ["electricity", "chemistry"],
    keywords: ["fruit battery", "lemon", "potato", "voltage", "multimeter", "zinc", "copper", "electricity"],
    summary: "Make simple batteries from different fruits and measure their voltage with a multimeter.",
    time: { active: "About 1½ hours", waiting: "None" },
    supplies: "Several fruits, galvanized nails, copper strips, multimeter",
    question: "How does fruit type affect a simple battery's voltage?",
    investigating: "Two different metals pushed into a juicy fruit can make a small battery. You will use the same metals in different fruits and measure the voltage of each one.",
    materials: [
      "3 each of several fruits, such as lemons, limes, oranges, and apples (a potato also works)",
      "Galvanized (zinc-coated) nails, one per test",
      "Copper strips or pieces of thick copper wire, one per test",
      "Digital multimeter (ask your teacher about borrowing one)",
      "Ruler",
      "Paper towels",
      "Masking tape and marker"
    ],
    safety: [
      "Do not eat the fruit afterward. Metal from the electrodes gets into the fruit, so throw it away.",
      "Be careful with sharp nail points. An adult can help push electrodes into firm fruit.",
      "Wash your hands when you finish."
    ],
    independent: "Fruit type",
    dependent: "Voltage (V) measured with a multimeter",
    controlled: [
      "Same kinds of metal electrodes",
      "Same distance between electrodes (2 cm)",
      "Same insertion depth (3 cm)",
      "Fruits at room temperature",
      "Same meter setting"
    ],
    comparison: "No untreated group is needed. You are comparing fruits to each other.",
    repeat: "Test at least 3 separate fruits of each type.",
    procedure: [
      "Mark a line 3 cm from the tip on each nail and copper strip so you can push them in to the same depth.",
      "Push a zinc nail and a copper strip into one fruit, 2 cm apart, up to the 3 cm mark. Do not let them touch inside.",
      "Set the multimeter to DC volts (the 20 V setting if it has one).",
      "Touch the red probe to the copper and the black probe to the zinc nail. Wait until the number settles, then record the voltage.",
      "Remove the electrodes and wipe them clean with a paper towel.",
      "Repeat with each fruit, testing 3 fruits of each type.",
      "Find the average voltage for each fruit type."
    ],
    tables: [
      {
        title: "Voltage",
        cols: ["Fruit type", "Fruit 1 (V)", "Fruit 2 (V)", "Fruit 3 (V)", "Average (V)"],
        rows: ["Lemon", "Lime", "Orange", "Apple"]
      }
    ],
    graph: "Bar graph: fruit type on the x-axis and average voltage (V) on the y-axis.",
    questions: [
      "Which fruit gave the highest average voltage? The lowest?",
      "How similar were the three fruits of the same type?",
      "Were the differences between fruits large or small compared with the differences between fruits of the same kind?",
      "What do you think the fruit does in this battery, and what do the metals do?",
      "Why might a fruit battery with a good voltage still be unable to light a regular bulb?"
    ],
    extension: "Using your best fruit, test how the distance between the electrodes (1, 2, 4, and 6 cm) affects voltage.",
    note: "Voltage alone does not show how much useful power a battery can deliver. Fruit batteries produce very little current, which is why they usually cannot run devices by themselves."
  },

  {
    id: "paper-bridge-strength",
    title: "Paper Bridge Strength",
    difficulty: "Medium",
    category: "Engineering / Structures",
    themes: ["engineering"],
    keywords: ["bridge", "paper", "strength", "load", "fold", "shape", "pennies", "structure"],
    summary: "Fold the same paper into different bridge shapes and find how many pennies each can hold across a gap.",
    time: { active: "About 1½ hours", waiting: "None" },
    supplies: "Printer paper, books, small paper cup, pennies, ruler",
    question: "How does paper bridge shape affect the load it can support?",
    investigating: "Engineers shape materials to make them stronger. You will fold identical sheets of paper into different bridge shapes, place each across the same gap, and add pennies until it fails.",
    materials: [
      "Printer paper (8.5 × 11 in), several sheets",
      "2 equal stacks of books",
      "Ruler",
      "Small paper cup",
      "About 200 pennies (or other identical small weights)",
      "Tape (2 small 2 cm pieces per bridge)",
      "Kitchen scale (optional)"
    ],
    safety: [
      "Stack the books carefully so they cannot fall on your fingers.",
      "Keep pennies away from young children."
    ],
    independent: "Bridge shape: flat sheet, zigzag (accordion) folds, U-channel, and rolled tubes",
    dependent: "Maximum number of pennies supported before the bridge fails",
    controlled: [
      "One sheet of the same paper per bridge",
      "Same amount of tape",
      "Same gap between the book stacks (20 cm)",
      "Cup placed at the center of the bridge",
      "Pennies added the same way"
    ],
    comparison: "The flat sheet is the baseline that the folded shapes are compared to.",
    repeat: "Build and test at least 3 bridges of each shape.",
    procedure: [
      "Set the two book stacks exactly 20 cm apart.",
      "Decide what “failure” means before you start, such as “the bridge touches the table or the cup falls.”",
      "Fold one sheet into the first shape. Use no more than 2 small pieces of tape.",
      "Lay the bridge across the gap so the same amount rests on each stack.",
      "Set the empty cup at the center of the bridge.",
      "Add pennies gently, 5 at a time. When the bridge starts to sag, add them 1 at a time.",
      "When the bridge fails, record the last number of pennies it held.",
      "Build 3 bridges of each shape and test them all the same way.",
      "Find the average number of pennies for each shape. You can multiply by 2.5 g to estimate the mass (one U.S. penny is about 2.5 g)."
    ],
    tables: [
      {
        title: "Maximum load",
        cols: ["Bridge shape", "Bridge 1 (pennies)", "Bridge 2 (pennies)", "Bridge 3 (pennies)", "Average (pennies)", "Average mass (g)"],
        rows: ["Flat sheet", "Zigzag", "U-channel", "Rolled tubes"]
      }
    ],
    graph: "Bar graph: bridge shape on the x-axis and average maximum load (pennies or grams) on the y-axis.",
    questions: [
      "Which shape held the most pennies on average? How did it compare with the flat sheet?",
      "How did each bridge fail? Did it bend, buckle, or tear?",
      "Why do you think some shapes were stronger with the same amount of paper?",
      "How consistent were the bridges of the same shape?",
      "Where do you see similar shapes in real bridges or buildings?"
    ],
    extension: "Use your strongest shape and test how the gap length (10, 15, 20, and 25 cm) affects the load it holds."
  },

  {
    id: "parachute-size",
    title: "Parachute Size and Falling Time",
    difficulty: "Medium",
    category: "Physics / Aerodynamics",
    themes: ["motion"],
    keywords: ["parachute", "falling", "air resistance", "drag", "canopy", "gravity", "time"],
    summary: "Make parachutes with different canopy sizes and time how long each takes to fall.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Plastic bag, string, metal washers, scissors, stopwatch",
    question: "How does parachute area affect falling time?",
    investigating: "Air pushes against a falling parachute and slows it down. You will make parachutes that are the same in every way except canopy size, drop them from the same height, and time the fall.",
    materials: [
      "Thin plastic bags or a plastic tablecloth (one material for all canopies)",
      "String",
      "Identical metal washers (the same number for each parachute)",
      "Ruler and marker",
      "Scissors",
      "Tape",
      "Stopwatch (or a teacher-approved device that records video)",
      "Masking tape to mark a drop height on a wall",
      "A partner"
    ],
    safety: [
      "Drop parachutes only while standing on the floor. No climbing on chairs, tables, or furniture, and no dropping from stairs, balconies, or elevated walkways.",
      "Plastic bags can cause suffocation. Keep them away from young children.",
      "Be careful with scissors."
    ],
    independent: "Canopy area (cm²): squares with sides of 15, 25, 35, and 45 cm",
    dependent: "Falling time (s) from release to touching the floor",
    controlled: [
      "Same canopy material and square shape",
      "Same string length (30 cm per string, 4 strings)",
      "Same attached mass (same washers)",
      "Same drop height (about 2 m, marked on a wall)",
      "Same folding and release method, indoors away from fans and vents"
    ],
    comparison: "Drop the washers alone with no parachute to see how long the mass takes to fall without a canopy.",
    repeat: "Do at least 5 drops for each parachute. Short falls are hard to time, so more trials help.",
    procedure: [
      "Cut 4 square canopies with sides of 15, 25, 35, and 45 cm. Calculate each area (side × side).",
      "Tape a 30 cm string to each corner of a canopy. Tie the 4 strings together and attach the washers.",
      "Put a strip of tape on a wall about 2 m above the floor. Stand on the floor and hold the top of the canopy even with the tape.",
      "Fold or hold each parachute the same way before release.",
      "Release it while your partner starts the stopwatch. Stop it when the washers touch the floor.",
      "Do 5 drops for each parachute and for the washers alone.",
      "If a parachute tangles or hits a wall, note it and drop again.",
      "Find the average falling time for each canopy."
    ],
    tables: [
      {
        title: "Falling times",
        cols: ["Side (cm)", "Area (cm²)", "Drop 1 (s)", "Drop 2 (s)", "Drop 3 (s)", "Drop 4 (s)", "Drop 5 (s)", "Average (s)"],
        rows: ["No parachute", "15", "25", "35", "45"]
      }
    ],
    graph: "Line graph or scatterplot: canopy area (cm²) on the x-axis and average falling time (s) on the y-axis.",
    questions: [
      "How did falling time change as the canopy area increased?",
      "Did the biggest parachute fall the most slowly? By how much compared with the washers alone?",
      "How much did your times vary for the same parachute? What caused that?",
      "Why might a short drop height make your differences harder to see?",
      "How could you time the falls more accurately?"
    ],
    extension: "Make a circle canopy and a square canopy with the same area and compare their falling times.",
    note: "A 2 m fall takes only a second or two, so reaction time matters. Video recording, if your teacher allows it, can help you time more exactly."
  },

  {
    id: "salt-ice-melting",
    title: "Salt and Ice Melting",
    difficulty: "Medium",
    category: "Chemistry / Thermal Science",
    themes: ["chemistry", "heat"],
    keywords: ["salt", "ice", "melting", "meltwater", "roads", "winter", "freezing"],
    summary: "Sprinkle different amounts of salt on equal amounts of ice and measure the meltwater after a set time.",
    time: { active: "About 1½ hours", waiting: "20 minutes of melting per round" },
    supplies: "Ice cubes, table salt, kitchen scale, bowls, measuring cup",
    question: "How does the amount of salt affect ice melting over a fixed period?",
    investigating: "Salt is spread on icy roads in winter. You will sprinkle different measured amounts of salt on equal amounts of ice and measure how much meltwater forms in the same time.",
    materials: [
      "Ice cubes from the same tray or bag",
      "Table salt",
      "Kitchen scale that measures in grams",
      "5 identical small bowls or cups",
      "Measuring cup or graduated cylinder with mL marks",
      "Fork to hold back ice while pouring",
      "Timer",
      "Paper towels"
    ],
    safety: [
      "Do not taste the salt or meltwater.",
      "Salt water stings cuts and eyes, so wash your hands when you finish.",
      "Do not hold ice in your bare hands for long."
    ],
    independent: "Mass of salt added: 0, 2, 4, 8, and 16 g",
    dependent: "Meltwater (mL) collected after 20 minutes",
    controlled: [
      "Same mass of ice in each bowl (about 100 g)",
      "Identical bowls",
      "Same starting time and melting time",
      "Same room location",
      "Salt sprinkled evenly the same way"
    ],
    comparison: "The bowl with no salt shows how much ice melts on its own in the same time.",
    repeat: "Repeat the full test at least 3 times.",
    procedure: [
      "Label the bowls 0 g, 2 g, 4 g, 8 g, and 16 g.",
      "Weigh about 100 g of ice into each bowl, working quickly.",
      "Weigh each amount of salt and sprinkle it evenly over the ice in its bowl. Start the timer when all the salt is added.",
      "Leave all bowls side by side for 20 minutes.",
      "Hold the ice back with a fork and pour the meltwater from one bowl into the measuring cup. Record the volume in mL.",
      "Rinse and dry the measuring cup and repeat for each bowl in the same order.",
      "Repeat the whole test at least 2 more times.",
      "Find the average meltwater for each salt amount."
    ],
    tables: [
      {
        title: "Meltwater after 20 minutes",
        cols: ["Salt (g)", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)"],
        rows: ["0", "2", "4", "8", "16"]
      }
    ],
    graph: "Line graph or scatterplot: salt mass (g) on the x-axis and average meltwater (mL) on the y-axis.",
    questions: [
      "How did the amount of meltwater compare with the no-salt bowl?",
      "When you doubled the salt, did the meltwater double? Use your numbers.",
      "Did your results level off at higher salt amounts?",
      "The dissolved salt adds a tiny bit to the meltwater's volume. How much might that matter?",
      "How could your results help someone decide how much salt to use on a sidewalk?"
    ],
    extension: "Use the same mass of table salt, sugar, and sand and compare which melts the most ice.",
    note: "Adding more salt does not guarantee a proportionally bigger effect. Let your data show whether the effect grows steadily or levels off."
  },

  {
    id: "evaporation-surface-area",
    title: "Evaporation and Surface Area",
    difficulty: "Medium",
    category: "Water Science",
    themes: ["water"],
    keywords: ["evaporation", "surface area", "water", "containers", "mass", "drying", "water cycle"],
    summary: "Put equal amounts of water in containers of different widths and weigh the water lost each day.",
    time: { active: "30 minutes to set up, then 5 minutes a day", waiting: "5–7 days" },
    supplies: "3 containers of different widths, kitchen scale, ruler, water",
    question: "How does exposed surface area affect evaporation?",
    investigating: "Water evaporates from its surface. You will put the same amount of water in containers with different-sized openings and weigh them each day to see how much water evaporates.",
    materials: [
      "3 containers with straight sides and different widths, such as a narrow cup, a medium bowl, and a wide baking pan (2 of each if possible)",
      "Kitchen scale that measures in grams",
      "Measuring cup",
      "Water",
      "Ruler",
      "Masking tape and marker"
    ],
    safety: [
      "Wipe up spills, and handle glass containers carefully.",
      "Place containers where pets and small children cannot drink from or knock them over."
    ],
    independent: "Exposed water surface area (cm²)",
    dependent: "Mass of water lost (g) each day",
    controlled: [
      "Same starting amount of water (200 mL)",
      "Same location, temperature, and airflow",
      "Weighed at the same time each day",
      "Same scale"
    ],
    comparison: "No untreated group is needed. You are comparing surface areas to each other.",
    repeat: "Use 2 containers of each width if possible, and record for at least 5 days.",
    procedure: [
      "Label each container.",
      "Measure the width (diameter) of each container's opening at the water line. For a round container, area = 3.14 × (diameter ÷ 2) × (diameter ÷ 2). For a rectangle, area = length × width.",
      "Pour 200 mL of room-temperature water into each container.",
      "Weigh each container with its water. Record this as the day 0 mass.",
      "Place all containers together in a spot away from windows, heaters, and vents.",
      "Weigh each container at the same time every day for 5–7 days.",
      "Calculate the water lost each day (yesterday's mass − today's mass) and the total lost so far. If a container dries out, record the day it became empty."
    ],
    tables: [
      {
        title: "Container sizes",
        cols: ["Container", "Diameter or length × width (cm)", "Surface area (cm²)"],
        rows: ["Narrow", "Medium", "Wide"]
      },
      {
        title: "Daily mass (g)",
        cols: ["Day", "Narrow", "Medium", "Wide"],
        rows: ["0", "1", "2", "3", "4", "5", "6", "7"]
      }
    ],
    graph: "Line graph: day on the x-axis and total water lost (g) on the y-axis, one line per container. You can also make a scatterplot of total water lost vs. surface area.",
    questions: [
      "Which container lost water the fastest?",
      "Was the amount lost each day steady, or did it change over time?",
      "If one container had about twice the surface area of another, did it lose about twice as much water?",
      "The narrow container also had deeper water. How might depth affect your results?",
      "Where could this idea be useful, such as drying clothes or storing water?"
    ],
    extension: "Use identical containers and compare evaporation in a sunny spot and a shady spot."
  },

  {
    id: "crystal-growth-cooling",
    title: "Crystal Growth and Cooling",
    difficulty: "Medium",
    category: "Chemistry / Crystals",
    themes: ["chemistry"],
    keywords: ["crystals", "epsom salt", "cooling", "solution", "crystal size", "chemistry"],
    summary: "Split one Epsom salt solution into cups that cool at different speeds and measure the crystals.",
    time: { active: "About 1½ hours", waiting: "1–2 days" },
    supplies: "Epsom salt, hot water (adult), identical cups, ruler, camera",
    question: "How does cooling rate affect crystal size?",
    investigating: "Crystals form when a dissolved substance comes out of a solution in an orderly pattern. You will divide one Epsom salt solution into equal portions, cool them at different speeds, and measure the crystals that form.",
    materials: [
      "Epsom salt (about 1 cup)",
      "Hot tap water or water heated by an adult",
      "Heat-safe measuring cup or pitcher",
      "Spoon for stirring",
      "6 identical clear cups (2 per cooling condition)",
      "A refrigerator, a counter, and a small foam cooler or thick towels",
      "Ruler with millimeter marks",
      "Camera or a teacher-approved device for photos",
      "Paper towels",
      "Safety glasses"
    ],
    safety: [
      "An adult should heat and pour the hot water.",
      "Wear safety glasses when the hot solution is being poured.",
      "Do not taste the Epsom salt or the solution.",
      "Wash your hands after handling crystals."
    ],
    independent: "Cooling conditions: fast (refrigerator), medium (counter), and slow (cup wrapped in towels or set in a closed foam cooler)",
    dependent: "Crystal size (mm): length of the 5 largest crystals in each cup",
    controlled: [
      "Same prepared solution, divided equally",
      "Same amount of solution in each cup",
      "Identical cups",
      "Same time before checking (24 hours)",
      "Cups not moved or bumped while cooling"
    ],
    comparison: "The counter (room temperature) cups can be the baseline for comparing faster and slower cooling.",
    repeat: "Use 2 cups for each cooling condition. If you have time, repeat the whole experiment.",
    procedure: [
      "Do a small pilot trial first to see how long your crystals take to form.",
      "An adult measures 1 cup (about 250 mL) of hot water into a heat-safe pitcher.",
      "Stir in Epsom salt a spoonful at a time until no more will dissolve and a little stays on the bottom.",
      "Pour the clear solution evenly into the 6 cups, the same amount in each. Leave any undissolved salt behind.",
      "Put 2 cups in the refrigerator, leave 2 on the counter, and put 2 wrapped in towels or inside a closed foam cooler.",
      "Leave all cups undisturbed for 24 hours.",
      "Carefully pour off the leftover liquid. Lay the crystals on a paper towel.",
      "Measure the length of the 5 largest crystals in each cup in millimeters. Photograph them next to a ruler.",
      "Find the average length of the 5 largest crystals for each cooling condition."
    ],
    tables: [
      {
        title: "Crystal lengths (mm)",
        cols: ["Condition & cup", "Crystal 1", "Crystal 2", "Crystal 3", "Crystal 4", "Crystal 5", "Average (mm)", "Notes (shape, number)"],
        rows: ["Refrigerator – cup 1", "Refrigerator – cup 2", "Counter – cup 1", "Counter – cup 2", "Insulated – cup 1", "Insulated – cup 2"]
      }
    ],
    graph: "Bar graph: cooling condition on the x-axis and average crystal length (mm) on the y-axis.",
    questions: [
      "Which cooling condition produced the largest crystals on average?",
      "Did the number of crystals or their shape change with cooling speed?",
      "How similar were the two cups in each condition?",
      "The refrigerator cups also ended colder than the others. How might that affect how much salt came out of the solution?",
      "What did your pilot trial teach you about timing?"
    ],
    extension: "Use the same cooling condition and test how the amount of Epsom salt dissolved affects crystal size.",
    note: "Crystal growth can be unpredictable, even when you follow the same steps. A pilot trial helps you choose a good waiting time, and photos help you compare crystals fairly."
  },

  {
    id: "balloon-rocket-payload",
    title: "Balloon Rocket Payload",
    difficulty: "Medium",
    category: "Physics / Engineering",
    themes: ["motion", "engineering"],
    keywords: ["balloon rocket", "payload", "string", "straw", "mass", "distance", "thrust", "force"],
    summary: "Send a balloon rocket along a string with different payloads and measure how far it travels.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Balloons, string, straw, tape, paper clips, tape measure",
    question: "How does added payload affect the distance a balloon rocket travels?",
    investigating: "Air rushing out of a balloon pushes it forward. You will attach different small masses to a balloon rocket on a string track and measure how far it travels.",
    materials: [
      "Several identical balloons (latex-free if anyone is allergic)",
      "About 5 m of smooth string or fishing line",
      "A drinking straw",
      "Masking tape",
      "Identical paper clips or small metal washers (the payload)",
      "Binder clip or clothespin to hold the balloon closed",
      "Flexible measuring tape (to measure balloon size)",
      "Long tape measure",
      "Two chairs or sturdy anchors",
      "Kitchen scale (optional, to find the payload mass)"
    ],
    safety: [
      "Set up the string where no one walks into it, and take it down when you finish.",
      "Do not overinflate balloons. Pick up popped balloon pieces right away because they are a choking hazard.",
      "Use latex-free balloons if anyone nearby has a latex allergy."
    ],
    independent: "Payload: 0, 2, 4, 6, and 8 paper clips",
    dependent: "Distance traveled (cm) along the string",
    controlled: [
      "Same balloon type and inflation size (same measured circumference)",
      "Same string, tension, and level height",
      "Same starting position",
      "Same straw length and taping method",
      "Payload attached at the same spot"
    ],
    comparison: "The rocket with no payload (0 clips) is the baseline.",
    repeat: "Do at least 3 launches for each payload.",
    procedure: [
      "Thread the string through the straw. Tie the string tightly between two chairs at the same height, about 5 m apart. Mark the knots so the tension stays the same.",
      "Put a tape mark on the string as the starting line.",
      "Blow up the balloon until its circumference is a set size (for example, 60 cm), measured with the flexible tape. Clip the neck closed.",
      "Tape the balloon to the straw the same way each time, with the opening facing the starting chair.",
      "Hang the payload from the tape under the middle of the balloon. Start with 0 clips.",
      "Line up the back of the straw with the starting mark. Remove the clip to release the balloon.",
      "Measure from the starting mark to the back of the straw where it stops. Record the distance.",
      "Do 3 launches with each payload. If a balloon wears out or pops, switch to a new one of the same kind and note it.",
      "Find the average distance for each payload."
    ],
    tables: [
      {
        title: "Distance traveled",
        cols: ["Payload (clips)", "Payload mass (g)", "Launch 1 (cm)", "Launch 2 (cm)", "Launch 3 (cm)", "Average (cm)"],
        rows: ["0", "2", "4", "6", "8"]
      }
    ],
    graph: "Line graph or scatterplot: payload (clips or grams) on the x-axis and average distance (cm) on the y-axis.",
    questions: [
      "How did distance change as you added payload?",
      "Was the change steady, or did it drop off faster at some point?",
      "How consistent were your launches with the same payload?",
      "Why is it important to inflate the balloon to the same size each time?",
      "What does your data suggest about why real rockets try to keep weight low?"
    ],
    extension: "Keep the payload at 0 and test how the angle of the string (flat, slightly uphill, steeper) affects distance."
  },

  {
    id: "wind-evaporation",
    title: "Wind and Evaporation",
    difficulty: "Medium",
    category: "Weather / Environmental Science",
    themes: ["water", "earth"],
    keywords: ["wind", "fan", "evaporation", "airflow", "weather", "drying", "water"],
    summary: "Blow air across dishes of water at different fan settings and measure how much water evaporates.",
    time: { active: "About 1 hour per session", waiting: "3 hours per fan setting" },
    supplies: "Shallow dishes, fan, kitchen scale, measuring cup",
    question: "How does airflow affect evaporation rate?",
    investigating: "Moving air carries water vapor away from a surface. You will set dishes of water in front of a fan at different settings and measure how much mass each loses in the same amount of time.",
    materials: [
      "3 identical wide, shallow dishes, such as pie pans",
      "A fan with several speed settings (plug-in or battery-powered)",
      "Kitchen scale (one that measures to 0.1 g is best)",
      "Measuring cup",
      "Water",
      "Meter stick",
      "Tray to hold the dishes",
      "Thermometer to check room temperature"
    ],
    safety: [
      "Keep water and the fan apart. Put the dishes on a tray at least 1 m from the fan and never carry water over or near it.",
      "An adult should set up and plug in a plug-in fan. Dry your hands before touching the fan's controls.",
      "Keep fingers away from the fan blades."
    ],
    independent: "Fan setting: off, low, medium, and high, at a fixed distance of 1 m",
    dependent: "Mass of water lost (g) in 3 hours",
    controlled: [
      "Identical dishes and the same amount of water (200 mL)",
      "Same fan and same distance",
      "Same room, and about the same temperature and time of day",
      "Same test length (3 hours)"
    ],
    comparison: "The fan-off setting is the comparison group.",
    repeat: "Test 3 dishes side by side for each setting. If possible, repeat each setting on another day in a mixed order.",
    procedure: [
      "Place the fan on a table and mark a spot on another surface exactly 1 m in front of it for the tray of dishes.",
      "Pour 200 mL of room-temperature water into each dish.",
      "Weigh each dish with water and record the starting mass.",
      "Set the tray with the 3 dishes side by side at the marked spot. Record the room temperature.",
      "Turn the fan to the first setting (start with off). Leave it for 3 hours.",
      "Carefully weigh each dish again and record the final mass.",
      "Calculate the mass lost: starting mass − final mass.",
      "On other sessions, repeat with low, medium, and high, at about the same time of day.",
      "Find the average mass lost for each fan setting."
    ],
    tables: [
      {
        title: "Mass lost in 3 hours",
        cols: ["Fan setting", "Room temp (°C)", "Dish 1 lost (g)", "Dish 2 lost (g)", "Dish 3 lost (g)", "Average lost (g)"],
        rows: ["Off", "Low", "Medium", "High"]
      }
    ],
    graph: "Bar graph: fan setting on the x-axis and average mass lost (g) on the y-axis.",
    questions: [
      "How did the fan setting affect how much water evaporated?",
      "How much more water evaporated on high than with the fan off?",
      "Did room temperature differ between sessions? How might that affect your results?",
      "Were the 3 dishes in the same session similar?",
      "How does this connect to why laundry dries faster on a windy day?"
    ],
    extension: "Keep the fan on one setting and test how distance from the fan (0.5, 1, and 2 m) affects evaporation."
  },

  /* ===================== HARD ===================== */

  {
    id: "solar-panel-angle",
    title: "Solar Panel Angle and Output",
    difficulty: "Hard",
    category: "Electrical / Renewable Energy",
    themes: ["electricity", "heat"],
    keywords: ["solar panel", "angle", "voltage", "power", "sun", "renewable energy", "resistor", "multimeter"],
    summary: "Tilt a small solar panel to different angles and measure its electrical output.",
    time: { active: "About 2 hours", waiting: "None (test on a clear day near midday)" },
    supplies: "Small solar panel, resistor, multimeter, protractor, cardboard stand",
    question: "How does a small solar panel's angle affect its electrical output?",
    investigating: "Solar panels turn sunlight into electricity. You will tilt a small panel to different angles toward the sun and measure the voltage across a resistor to compare its output.",
    materials: [
      "A small teacher-approved solar panel (about 5–6 V, from an educational kit)",
      "A fixed resistor your teacher chooses to match the panel (often around 100 Ω)",
      "Alligator-clip leads",
      "Digital multimeter",
      "Protractor",
      "Cardboard, tape, and a ruler to build an adjustable stand",
      "Compass or compass app (optional)",
      "Clipboard and timer"
    ],
    safety: [
      "Use only teacher-approved low-voltage equipment. Never connect the panel to an outlet, a battery, or other devices without approval.",
      "Never look directly at the sun.",
      "Panels can get hot in the sun. Touch the edges only.",
      "Wear a hat and sunscreen, and drink water when outside."
    ],
    independent: "Panel tilt angle from the ground: 0°, 15°, 30°, 45°, 60°, 75°, and 90°",
    dependent: "Voltage (V) across the resistor; power can be calculated from it",
    controlled: [
      "Same panel, resistor, and meter",
      "Panel faces the same direction (toward the sun)",
      "Clear sky and the same location",
      "All angles tested within a short period around midday",
      "Meter read after the same waiting time (5 seconds)"
    ],
    comparison: "The flat (0°) position can serve as a baseline for comparing the tilted positions.",
    repeat: "Test every angle in at least 3 rounds, switching the order each round.",
    procedure: [
      "Build a cardboard stand that lets you tilt the panel and hold it steady. Mark the angles using the protractor.",
      "Connect the resistor across the panel's two wires with alligator clips.",
      "Set the multimeter to DC volts. Connect the probes across the resistor.",
      "Go outside on a clear day near midday. Point the panel toward the sun's direction (south, in most of the United States).",
      "Set the panel at 0°, wait 5 seconds, and record the voltage.",
      "Quickly test every angle the same way. One full round should take about 5–10 minutes.",
      "Do round 2 in reverse order (90° down to 0°) and round 3 in the original order. Stop and note it if clouds pass.",
      "Find the average voltage for each angle.",
      "Optional: calculate power. Power (W) = voltage × voltage ÷ resistance. Multiply by 1000 to get milliwatts (mW)."
    ],
    tables: [
      {
        title: "Panel output",
        cols: ["Angle (°)", "Round 1 (V)", "Round 2 (V)", "Round 3 (V)", "Average (V)", "Power (mW)"],
        rows: ["0", "15", "30", "45", "60", "75", "90"]
      }
    ],
    graph: "Line graph: panel angle (°) on the x-axis and average voltage (V) or power (mW) on the y-axis.",
    questions: [
      "At which angle was the output greatest? How did output change on either side of that angle?",
      "How did the rounds compare? Did output drift as the sun moved?",
      "How might your best angle change at a different time of day or season?",
      "Why did you measure across a resistor instead of measuring the panel with nothing connected?",
      "What could have caused errors, such as clouds, shadows, or the stand slipping?"
    ],
    extension: "Repeat the test at three times of day (morning, midday, afternoon) and compare the best angle at each time."
  },

  {
    id: "wind-turbine-blades",
    title: "Wind Turbine Blade Angle",
    difficulty: "Hard",
    category: "Engineering / Renewable Energy",
    themes: ["engineering", "electricity"],
    keywords: ["wind turbine", "blades", "angle", "pitch", "fan", "voltage", "renewable energy", "motor", "generator"],
    summary: "Build a model wind turbine, change the blade angle, and measure its electrical output.",
    time: { active: "4–5 hours (including building)", waiting: "None" },
    supplies: "Small DC motor, cork hub, cardstock blades, fan, multimeter",
    question: "How does blade angle affect a model wind turbine's output?",
    investigating: "Wind turbines turn moving air into electricity. You will build a small turbine whose blades can be set at different angles, run it in front of a fan, and measure its output.",
    materials: [
      "A small DC motor from an educational kit (used as a generator)",
      "A cork or thick foam disk for the hub",
      "Cardstock and wooden skewers or craft sticks for lightweight blades",
      "Protractor",
      "A fixed resistor your teacher chooses for the motor",
      "Alligator-clip leads and a digital multimeter",
      "A sturdy stand (wood block or box) with tape or clamps",
      "A box fan or desk fan",
      "Meter stick",
      "Low-temperature glue gun (adult use) or strong tape",
      "Safety glasses"
    ],
    safety: [
      "Wear safety glasses while the turbine spins, and keep fingers and hair away from the blades.",
      "Use lightweight blades, and clamp or tape the stand so it cannot tip over.",
      "An adult should help with cutting and hot glue.",
      "An adult should set up the fan. Keep leads away from the fan and turbine blades. Never connect the motor to an outlet."
    ],
    independent: "Blade angle (°) between the blade's flat face and the turbine's spinning circle: 10°, 20°, 30°, 45°, and 60°",
    dependent: "Voltage (V) across a fixed resistor",
    controlled: [
      "Same number of blades (4), size, and material",
      "Same hub and motor",
      "Same fan setting and distance (1 m)",
      "Same resistor and meter",
      "Reading taken at the same time after starting (20 seconds)"
    ],
    comparison: "No untreated group is needed. You are comparing blade angles to each other.",
    repeat: "Do at least 3 trials for each blade angle.",
    procedure: [
      "Cut 4 identical blades from cardstock (for example, 10 cm × 4 cm) and tape each to a skewer.",
      "Push the 4 skewers into the cork hub evenly spaced. Twist each blade so it can be set to an angle.",
      "Attach the hub to the motor shaft. Mount the motor firmly on the stand so the blades face the fan.",
      "Connect the resistor across the motor's wires, then connect the multimeter (DC volts) across the resistor.",
      "Use the protractor to set every blade to 10°. Check each blade carefully.",
      "Place the turbine exactly 1 m from the fan. Turn the fan on its chosen setting and start a timer.",
      "At 20 seconds, record the voltage. Turn off the fan and let the blades stop.",
      "Do 3 trials at each angle, rechecking blade angles each time.",
      "Repeat for 20°, 30°, 45°, and 60°. Find the average voltage for each angle."
    ],
    tables: [
      {
        title: "Turbine output",
        cols: ["Blade angle (°)", "Trial 1 (V)", "Trial 2 (V)", "Trial 3 (V)", "Average (V)", "Notes (wobble, speed)"],
        rows: ["10", "20", "30", "45", "60"]
      }
    ],
    graph: "Line graph: blade angle (°) on the x-axis and average voltage (V) on the y-axis.",
    questions: [
      "Which blade angle produced the most output?",
      "What happened to the output at the smallest and largest angles? Why might that be?",
      "Did the turbine wobble or spin unevenly at any angle? How might that affect the readings?",
      "How close were your 3 trials at each angle?",
      "How is your model different from a real wind turbine?"
    ],
    extension: "Use your best angle and compare turbines with 2, 3, 4, and 6 blades."
  },

  {
    id: "earthquake-model-buildings",
    title: "Earthquake-Resistant Model Buildings",
    difficulty: "Hard",
    category: "Engineering / Earth Science",
    themes: ["engineering", "earth"],
    keywords: ["earthquake", "building", "bracing", "shake table", "structure", "engineering", "cross-bracing"],
    summary: "Build model frames with different bracing and count how many standard shakes each survives.",
    time: { active: "5–6 hours (including building)", waiting: "Glue drying time, if used" },
    supplies: "Straws or craft sticks, tape, string, box lid, marbles, pennies",
    question: "How does cross-bracing affect a model building's resistance to shaking?",
    investigating: "Engineers add diagonal braces to help buildings resist shaking. You will build identical model frames with different bracing, test them on a simple shake table using the same motion, and count how many shakes each survives.",
    materials: [
      "Drinking straws (or craft sticks) and masking tape or pipe cleaners for joints",
      "String or extra straws for braces",
      "A sturdy box lid or tray with a flat board on top (the shake table)",
      "About 20 marbles or 4 tennis balls for the board to roll on",
      "2 wooden blocks taped down as stoppers",
      "A small bag of pennies or modeling clay (about 100 g) for a roof load",
      "Ruler",
      "Metronome app approved by your teacher (or a steady count)",
      "Camera (optional, to record each test)"
    ],
    safety: [
      "Keep marbles inside the box lid so no one slips on them.",
      "An adult should help with any cutting or hot glue.",
      "Keep fingers clear of the board while shaking."
    ],
    independent: "Bracing arrangement: no braces, X-braces on 2 sides, and X-braces on all 4 sides",
    dependent: "Number of standard shaking cycles before failure (and damage observations)",
    controlled: [
      "Same frame size (3 stories, about 30 cm tall) and materials",
      "Same number of joints and amount of tape",
      "Same roof load (100 g)",
      "Same shake distance (set by the stoppers) and shaking beat",
      "Same rule for failure"
    ],
    comparison: "The frame with no braces is the comparison group.",
    repeat: "Build at least 2 models of each design (3 is better). Do not repair a model and retest it as if it were new.",
    procedure: [
      "Build the shake table: put marbles in the box lid and set the board on top. Tape two stoppers so the board can slide 4 cm left and right.",
      "Decide on failure before testing, such as “the roof load falls off, a joint breaks, or the frame leans more than 45°.”",
      "Build identical 3-story frames. Then add bracing: none, X-braces on 2 opposite sides, or X-braces on all 4 sides.",
      "Tape the roof load to the top of the first model and tape its base to the center of the board.",
      "Set the metronome to a steady beat (for example, 120 beats per minute). Slide the board from stopper to stopper on each beat. Over and back is one cycle.",
      "Count cycles until the model fails. Stop at 100 cycles and record “100+” if it survives.",
      "Write what happened: where it bent, which joints failed, and how much it swayed.",
      "Test every model the same way.",
      "Find the average cycles before failure for each design."
    ],
    tables: [
      {
        title: "Shake test results",
        cols: ["Design & model", "Cycles before failure", "How it failed / damage notes"],
        rows: ["No braces – model 1", "No braces – model 2", "No braces – model 3", "2 sides braced – model 1", "2 sides braced – model 2", "2 sides braced – model 3", "4 sides braced – model 1", "4 sides braced – model 2", "4 sides braced – model 3"]
      }
    ],
    graph: "Bar graph: bracing design on the x-axis and average cycles before failure on the y-axis.",
    questions: [
      "Which design survived the most cycles on average?",
      "Did the braced models fail in different places than the unbraced ones?",
      "How similar were models of the same design? What might explain differences?",
      "If a model reached 100+ cycles, what does that tell you, and what doesn't it tell you?",
      "How is your shake table different from a real earthquake?"
    ],
    extension: "Test whether the height of the building (2, 3, or 4 stories) affects how many cycles it survives with the same bracing.",
    note: "A model is useful for comparing designs, but it cannot show exactly how a real building would act. Real earthquakes shake in several directions with changing strength, and real buildings use different materials at a much larger size."
  },

  {
    id: "soil-erosion-ground-cover",
    title: "Soil Erosion and Ground Cover",
    difficulty: "Hard",
    category: "Environmental Science / Earth Science",
    themes: ["earth", "water", "plants"],
    keywords: ["erosion", "soil", "ground cover", "grass", "mulch", "rain", "sediment", "runoff"],
    summary: "Pour the same simulated rain on bare, mulched, and grassy soil and weigh the soil that washes away.",
    time: { active: "4–5 hours spread over several days", waiting: "2–3 weeks to grow grass, plus 1–3 days to dry each sediment sample" },
    supplies: "3 trays, soil, mulch, grass seed, watering bottle, kitchen scale",
    question: "How does ground cover affect soil erosion?",
    investigating: "Rain can wash soil away, which is called erosion. You will prepare trays of soil that are bare, covered with mulch, or covered with growing grass, sprinkle them with the same amount of simulated rain, and weigh the soil that washes off.",
    materials: [
      "3 identical shallow trays, such as disposable aluminum roasting pans (2 of each if possible)",
      "Garden soil or topsoil (the same bag or source for all trays)",
      "Grass seed (planted 2–3 weeks early)",
      "Mulch, such as wood chips or straw",
      "Blocks or books to tilt the trays to the same slope",
      "A plastic bottle with about 10 small holes poked in the cap (adult pokes holes) to make rain",
      "Measuring cup",
      "Collection containers for runoff",
      "Shallow dishes or pie tins for drying sediment",
      "Kitchen scale (one that measures to 0.1 g is best)",
      "Ruler",
      "Scissors (adult use)"
    ],
    safety: [
      "An adult should cut drain notches in the trays and poke holes in the bottle cap.",
      "Wash your hands after handling soil. Do not use soil that may contain fertilizer, pesticides, or animal waste.",
      "Do not drink the runoff water. Work outside or on a tray to keep floors dry."
    ],
    independent: "Ground cover: bare soil, mulch-covered soil, and grass-covered soil",
    dependent: "Dry mass (g) of sediment washed off after a standard rainfall",
    controlled: [
      "Same soil type and amount (filled to the same depth)",
      "Same tray size and slope (raised 10 cm at one end)",
      "Same amount of rain (1 liter) from the same height (30 cm) over the same time (about 60 seconds)",
      "Same starting soil moisture",
      "Same way of collecting and drying sediment"
    ],
    comparison: "The bare soil tray is the comparison group.",
    repeat: "Use 2 trays of each cover if possible, and repeat the rainfall on 3 separate days.",
    procedure: [
      "About 3 weeks early, fill one tray (or two) with soil and plant grass seed. Water it until the grass is thick and established.",
      "When the grass is ready, fill the other trays with soil to the same depth. Spread 2 cm of mulch over the mulch tray.",
      "Have an adult cut a small V-notch at the low end of each tray so runoff can pour out.",
      "Give each tray the same small amount of water the day before so all start equally moist.",
      "Raise the notched end's opposite side 10 cm with blocks. Place a collection container under each notch.",
      "Hold the rain bottle 30 cm above the top of the tray and sprinkle 1 liter of water evenly over about 60 seconds.",
      "Let the runoff settle for at least 1 hour. Carefully pour off the clear water on top.",
      "Weigh an empty drying dish and record its mass. Pour the muddy sediment into it, rinsing the container with a little water.",
      "Let the sediment dry completely (1–3 days, or in the sun). Weigh the dish and dry sediment.",
      "Calculate sediment mass: (dish + dry sediment) − empty dish. Repeat the rainfall on 2 more days."
    ],
    tables: [
      {
        title: "Sediment collected",
        cols: ["Cover & rainfall", "Empty dish (g)", "Dish + dry sediment (g)", "Sediment (g)", "Notes (runoff color, channels)"],
        rows: ["Bare – rain 1", "Bare – rain 2", "Bare – rain 3", "Mulch – rain 1", "Mulch – rain 2", "Mulch – rain 3", "Grass – rain 1", "Grass – rain 2", "Grass – rain 3"]
      }
    ],
    graph: "Bar graph: ground cover on the x-axis and average sediment mass (g) on the y-axis.",
    questions: [
      "Which ground cover lost the most soil? Which lost the least?",
      "Did the amount of sediment change from rain 1 to rain 3 on the same tray? Why might that happen?",
      "What did you notice about the runoff water's color and the channels in the soil?",
      "How might the grass roots or mulch protect the soil?",
      "How could these results help someone protect a garden or a hillside?"
    ],
    extension: "Use bare soil only and test how slope (5, 10, and 15 cm raise) affects erosion.",
    note: "Each rainfall washes away the loosest soil first, so later rainfalls on the same tray may lose less. Record each rainfall separately and mention this in your conclusion."
  },

  {
    id: "automated-plant-watering",
    title: "Automated Plant-Watering Model",
    difficulty: "Hard",
    category: "Electrical / Plant Science / Engineering",
    themes: ["electricity", "plants", "engineering"],
    keywords: ["automatic watering", "soil moisture", "sensor", "pump", "microcontroller", "coding", "plants", "micro:bit", "arduino"],
    summary: "Compare a moisture-triggered watering system with a fixed watering schedule to see which keeps soil moisture steadier.",
    time: { active: "4–6 hours to build and program, then 10 minutes a day", waiting: "1–2 weeks of monitoring" },
    supplies: "Low-voltage microcontroller kit, moisture sensors, small pump, 2 potted plants",
    question: "Does a moisture-triggered watering system keep soil moisture more consistent than a fixed watering schedule?",
    investigating: "Some gardens water themselves when the soil gets dry. You will build a small system that waters one plant when a sensor says the soil is dry, water a second plant on a fixed schedule, and compare how steady the soil moisture stays.",
    materials: [
      "A teacher-approved low-voltage microcontroller kit (such as a micro:bit or an Arduino-compatible kit) with a battery pack",
      "2 identical soil moisture sensors (capacitive sensors last longer in wet soil)",
      "A small low-voltage water pump module with a driver or relay board made for the kit, plus tubing",
      "A water reservoir (a jar or bottle) with mL marks",
      "2 identical potted plants of the same kind in the same soil",
      "Trays under the pots",
      "A plastic box or zip-top bag to protect the electronics",
      "Measuring cup",
      "Clipboard or a notebook for readings"
    ],
    safety: [
      "Use only a teacher-approved, low-voltage battery kit with adult supervision. Never connect anything to a household outlet.",
      "Keep all electronics in a protective box or bag, raised and away from the pots, tubing, and reservoir.",
      "Disconnect the battery pack before changing any wiring, and dry your hands before touching the electronics.",
      "Secure the tubing so it cannot spray water onto the electronics. Do not drink the reservoir water."
    ],
    independent: "Watering method: moisture-triggered (automatic) or fixed schedule",
    dependent: "Soil moisture readings at set times, and total water used (mL)",
    controlled: [
      "Same plant type, pot size, and soil",
      "Sensors at the same depth and distance from the stem",
      "Same location, light, and temperature",
      "Readings taken at the same times each day"
    ],
    comparison: "The fixed-schedule plant is the comparison group.",
    repeat: "Record readings at least 3 times a day for 1–2 weeks. If you have enough equipment, set up 2 pots for each method.",
    procedure: [
      "Calibrate the sensors: record each sensor's reading in dry soil and in soil that was just watered. Use these to decide what reading counts as “too dry” (your threshold).",
      "Insert one sensor in each pot at the same depth and the same distance from the stem.",
      "With your teacher, program the automatic system in plain steps: every 10 minutes, check the sensor; if the soil is drier than the threshold, run the pump for 2 seconds; then wait before checking again so the water can soak in.",
      "Place the pump in the reservoir and run the tubing to the automatic pot. Put the electronics in their protective box.",
      "Fill the reservoir to a marked level and record it.",
      "Water the fixed-schedule pot by hand with a set amount at the same time each day (for example, 50 mL at 8 a.m.).",
      "Record both sensors' moisture readings at the same times each day (for example, 8 a.m., 12 p.m., and 3 p.m.).",
      "Each day, record how much water left the reservoir and how much you gave the schedule pot.",
      "After 1–2 weeks, find the highest and lowest reading for each pot. The range (highest − lowest) shows how steady the moisture stayed."
    ],
    tables: [
      {
        title: "Daily readings",
        cols: ["Day & time", "Automatic pot moisture", "Schedule pot moisture", "Water used: automatic (mL)", "Water used: schedule (mL)"],
        rows: ["Day 1 – 8 a.m.", "Day 1 – 12 p.m.", "Day 1 – 3 p.m.", "Day 2 – 8 a.m.", "Day 2 – 12 p.m.", "Day 2 – 3 p.m.", "Day 3 – 8 a.m.", "Day 3 – 12 p.m.", "Day 3 – 3 p.m."]
      },
      {
        title: "Summary",
        cols: ["Watering method", "Highest reading", "Lowest reading", "Range", "Total water used (mL)"],
        rows: ["Automatic", "Fixed schedule"]
      }
    ],
    graph: "Line graph: time on the x-axis and soil moisture reading on the y-axis, with one line for each pot.",
    questions: [
      "Which pot's soil moisture had the smaller range?",
      "Which method used more water in total?",
      "Were there times when the automatic system watered too much or not enough? What might explain that?",
      "How did your threshold choice affect the results?",
      "What would you improve about the system or the measurements?"
    ],
    extension: "Run the automatic system with two different threshold settings and compare moisture ranges and water used.",
    note: "Soil moisture is the main result. The project does not need to show that either plant grew better. Sensor readings are relative numbers, so use the same sensors and positions throughout."
  },

  {
    id: "solar-oven-insulation",
    title: "Solar Oven Insulation",
    difficulty: "Hard",
    category: "Engineering / Thermal Energy",
    themes: ["heat", "engineering"],
    keywords: ["solar oven", "insulation", "temperature", "sun", "reflector", "pizza box", "thermal energy"],
    summary: "Build identical solar ovens with different insulation and track their inside temperatures in sunlight.",
    time: { active: "4–5 hours (including building)", waiting: "None (45-minute tests on clear days)" },
    supplies: "Identical pizza boxes, foil, plastic wrap, black paper, insulation materials, thermometers",
    question: "How does insulation material affect a model solar oven's temperature?",
    investigating: "A solar oven traps sunlight to heat its inside. You will build identical ovens, line each with a different insulation material, and measure how hot each one gets in the same sunlight.",
    materials: [
      "4 identical pizza boxes or shoeboxes",
      "Aluminum foil and glue stick",
      "Clear plastic wrap and tape",
      "Black construction paper",
      "Insulation materials: crumpled newspaper, foam sheets, and cotton batting (same thickness, about 2 cm)",
      "4 identical oven thermometers or digital probe thermometers",
      "Rulers or sticks to prop the reflector flaps",
      "Protractor",
      "Box cutter (adult use)",
      "Oven mitts",
      "Sunglasses"
    ],
    safety: [
      "Solar ovens can get hot inside. Use oven mitts and do not touch the foil or black paper.",
      "Never look at the sun or at bright reflections from the foil. Wear sunglasses.",
      "Use the ovens only for temperature testing, not for cooking or tasting food.",
      "An adult should do all box-cutter work. Wear a hat and drink water when outside."
    ],
    independent: "Insulation material lining the oven",
    dependent: "Internal temperature (°C) every 5 minutes",
    controlled: [
      "Same box size, window, and black floor",
      "Same reflector size and angle",
      "Same insulation thickness",
      "Ovens placed side by side, facing the sun at the same time",
      "Same thermometer type and position"
    ],
    comparison: "One oven with no added insulation is the comparison group.",
    repeat: "Test on at least 3 clear days, moving each oven to a different position each time.",
    procedure: [
      "Have an adult cut a 3-sided flap in each box lid, leaving a 3 cm border.",
      "Cover the inside of each flap with smooth foil (shiny side out) to make a reflector.",
      "Tape plastic wrap tightly over the opening under the flap to make a window.",
      "Line the inside walls and bottom of 3 boxes with one insulation material each, 2 cm thick. Leave the fourth box unlined.",
      "Cover the floor of every box with black paper.",
      "Place a thermometer in the same spot in each oven, where you can read it through the window.",
      "On a clear day near midday, set the ovens side by side facing the sun. Prop each reflector at the same angle (about 45°).",
      "Record each oven's temperature at the start and every 5 minutes for 45 minutes.",
      "Calculate each oven's temperature rise (highest − starting). Repeat on 2 more days."
    ],
    tables: [
      {
        title: "Temperatures for one day (°C)",
        cols: ["Time (min)", "No insulation", "Newspaper", "Foam", "Cotton"],
        rows: ["0", "5", "10", "15", "20", "25", "30", "35", "40", "45"]
      },
      {
        title: "Temperature rise summary",
        cols: ["Insulation", "Day 1 rise (°C)", "Day 2 rise (°C)", "Day 3 rise (°C)", "Average rise (°C)"],
        rows: ["No insulation", "Newspaper", "Foam", "Cotton"]
      }
    ],
    graph: "Line graph: time (min) on the x-axis and temperature (°C) on the y-axis, one line per oven. Add a bar graph of average temperature rise.",
    questions: [
      "Which oven reached the highest temperature? Which rose the least?",
      "How did each insulated oven compare with the oven that had no insulation?",
      "Did the ovens heat quickly at first and then level off?",
      "How did weather, such as clouds or wind, affect each day's results?",
      "What else besides insulation could improve a solar oven?"
    ],
    extension: "Use your best insulation and test how reflector angle (30°, 45°, and 60°) affects the temperature."
  },

  {
    id: "water-wheel",
    title: "Water Wheel Efficiency Investigation",
    difficulty: "Hard",
    category: "Engineering / Renewable Energy",
    themes: ["engineering", "water"],
    keywords: ["water wheel", "paddles", "lift", "power", "energy", "flowing water", "renewable energy"],
    summary: "Build a model water wheel and test how paddle shape affects how quickly it lifts a small load.",
    time: { active: "5–6 hours (including building)", waiting: "None" },
    supplies: "Plastic lids, dowel, plastic spoons or cups, string, washers, water source",
    question: "How does paddle shape affect a model water wheel's ability to lift a small load?",
    investigating: "Flowing water can turn a wheel to do work. You will build a water wheel, try different paddle shapes, and time how long each one takes to lift the same small load the same height.",
    materials: [
      "2 matching plastic lids or stiff cardboard circles (about 15 cm across)",
      "A wooden dowel or round pencil for the axle",
      "A stand made from a cardboard box or wood with notches to hold the axle",
      "Paddle materials: flat plastic or cardstock rectangles, cupped paddles (cut plastic spoons or small cups), and V-shaped folded paddles (8 of each)",
      "Hot glue (adult use) or waterproof tape",
      "String (about 50 cm) and a small cup",
      "Metal washers (to make a 20 g load)",
      "A water source with steady flow, such as a faucet set to a marked position or a large bottle with a hole near the bottom kept full",
      "A tub or sink to catch the water",
      "Measuring cup or 1 L container (to check flow rate)",
      "Ruler, stopwatch, and masking tape"
    ],
    safety: [
      "Work in a sink, a tub, or outdoors, and wipe spills right away so no one slips.",
      "An adult should help with cutting, poking holes, and hot glue.",
      "Keep water away from outlets and electronics. This project uses no electricity."
    ],
    independent: "Paddle shape: flat, cupped, and V-shaped",
    dependent: "Time (s) to lift a 20 g load through 30 cm",
    controlled: [
      "Same wheel size and number of paddles (8)",
      "Paddles about the same size",
      "Same water flow rate (checked by timing how long it takes to fill 1 L)",
      "Same fall height from the water outlet to the wheel",
      "Same load, lifting height, and axle"
    ],
    comparison: "The flat paddles can be the baseline for comparing the other shapes.",
    repeat: "Do at least 3 trials for each paddle shape.",
    procedure: [
      "Build the wheel: connect the two lids with the axle through their centers, and attach 8 flat paddles evenly between them.",
      "Set the axle in the stand's notches so the wheel spins freely over the tub.",
      "Tie one end of the string to the axle and the cup with the 20 g load to the other end. Mark the string or set a ruler to show a 30 cm lift.",
      "Set the water flow. Time how long it takes to fill 1 L and record it. Check it again before each set of trials.",
      "Position the outlet the same height above the wheel every time (for example, 15 cm).",
      "Start the water and the stopwatch at the same moment. Stop timing when the load reaches the 30 cm mark.",
      "Unwind the string and repeat for 3 trials.",
      "Replace the paddles with cupped paddles, then V-shaped paddles, and repeat.",
      "Find the average lifting time for each shape.",
      "Optional: calculate useful power. Power (W) = mass (kg) × 9.8 × height (m) ÷ time (s). For a 20 g load lifted 30 cm, that is 0.020 × 9.8 × 0.30 ÷ your time."
    ],
    tables: [
      {
        title: "Lifting times",
        cols: ["Paddle shape", "Flow check: time to fill 1 L (s)", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)", "Useful power (W, optional)"],
        rows: ["Flat", "Cupped", "V-shaped"]
      }
    ],
    graph: "Bar graph: paddle shape on the x-axis and average lifting time (s) or useful power (W) on the y-axis.",
    questions: [
      "Which paddle shape lifted the load fastest?",
      "Did the water flow stay the same throughout testing? How do you know?",
      "How did the water hit and leave each paddle shape? What did you notice?",
      "Why does faster lifting show more useful power in this test, but not exact efficiency?",
      "What could cause errors, such as friction at the axle or splashing?"
    ],
    extension: "Use your best paddle shape and test how the number of paddles (4, 8, and 12) affects lifting time.",
    note: "Lifting faster means the wheel delivered more useful power under these conditions. Finding the exact efficiency would also require measuring how much energy the falling water supplied, which this test does not do."
  },

  {
    id: "model-house-insulation",
    title: "Model House Insulation",
    difficulty: "Hard",
    category: "Engineering / Thermal Science",
    themes: ["heat", "engineering"],
    keywords: ["insulation", "house", "heat loss", "temperature", "model", "warm water", "cooling"],
    summary: "Insulate identical model houses with different materials and measure how fast a warm-water heat source cools.",
    time: { active: "4–5 hours (including building)", waiting: "1 hour per test" },
    supplies: "Identical shoeboxes, insulation materials, water bottles, thermometers",
    question: "Which insulation material best slows heat loss from a model house?",
    investigating: "Insulation helps homes stay warm by slowing heat loss. You will place identical bottles of warm water inside identical model houses lined with different materials and measure how much the water temperature drops in one hour.",
    materials: [
      "5 identical shoeboxes with lids (the model houses)",
      "5 identical small plastic water bottles with caps",
      "Insulation materials: foam sheets, cotton batting, bubble wrap, and newspaper (same thickness, about 2 cm)",
      "Digital probe thermometers, one per house if possible",
      "Modeling clay or tape to seal around the probes",
      "Warm tap water prepared by an adult (no hotter than 50 °C / 122 °F)",
      "Tape, scissors, and a box cutter (adult use)",
      "Timer"
    ],
    safety: [
      "Use warm tap water only. An adult should prepare it and check that it is no hotter than 50 °C (122 °F).",
      "No flames, candles, light bulbs, or heaters inside the models.",
      "An adult should poke holes in the caps and boxes and use the box cutter."
    ],
    independent: "Insulation material lining the house",
    dependent: "Drop in water temperature (°C) over 60 minutes",
    controlled: [
      "Identical boxes and bottles",
      "Same amount of warm water (from one batch) at the same starting temperature",
      "Same insulation thickness, covering walls, floor, and lid",
      "Same room location and testing time",
      "Same thermometer type and probe position"
    ],
    comparison: "One house with no insulation is the comparison group.",
    repeat: "Repeat the full test at least 3 times.",
    procedure: [
      "Line the inside walls, floor, and lid of 4 houses with one insulation material each, 2 cm thick. Leave the fifth house unlined.",
      "Have an adult poke a small hole in each bottle cap and in each box lid for a thermometer probe.",
      "An adult fills all bottles at the same time from one container of warm water and caps them.",
      "Push a probe through each cap so its tip sits in the middle of the water. Seal around it with clay.",
      "Set a bottle in the center of each house, run the probe through the lid, and close the lid. Record the starting temperatures.",
      "Keep all houses side by side in the same room, away from vents and sunlight.",
      "Record each temperature every 10 minutes for 60 minutes.",
      "Calculate the drop: starting temperature − temperature at 60 minutes.",
      "Repeat the whole test 2 more times, moving houses to different positions. Find the average drop for each material."
    ],
    tables: [
      {
        title: "Water temperatures for one test (°C)",
        cols: ["Time (min)", "No insulation", "Foam", "Cotton", "Bubble wrap", "Newspaper"],
        rows: ["0", "10", "20", "30", "40", "50", "60"]
      },
      {
        title: "Temperature drop summary",
        cols: ["Insulation", "Test 1 drop (°C)", "Test 2 drop (°C)", "Test 3 drop (°C)", "Average drop (°C)"],
        rows: ["No insulation", "Foam", "Cotton", "Bubble wrap", "Newspaper"]
      }
    ],
    graph: "Line graph: time (min) on the x-axis and water temperature (°C) on the y-axis, one line per house. Add a bar graph of average temperature drop.",
    questions: [
      "Which house had the smallest temperature drop? Which had the largest?",
      "How did each insulated house compare with the house with no insulation?",
      "Did the water cool faster at the beginning or the end of the hour? Why might that be?",
      "Were your three tests consistent?",
      "What features of the best material might explain its results?"
    ],
    extension: "Use your best material and test how adding a plastic-wrap “window” to the house affects heat loss.",
    note: "If you only have one thermometer, test one house at a time instead, in a mixed order, and record the room temperature for each test."
  },

  {
    id: "cantilever-beam",
    title: "Cantilever Beam Strength",
    difficulty: "Hard",
    category: "Engineering / Materials Science",
    themes: ["engineering", "materials"],
    keywords: ["beam", "cantilever", "bending", "deflection", "paper", "shape", "load", "structure"],
    summary: "Fold paper beams into different shapes, measure how much each bends under a load, and find its maximum load.",
    time: { active: "2–3 hours", waiting: "None" },
    supplies: "Cardstock or printer paper, tape, heavy books, cup, pennies, ruler",
    question: "How does the cross-sectional shape of a paper beam affect its bending?",
    investigating: "A cantilever is a beam held at one end, like a diving board or balcony. You will fold identical sheets of paper into beams with different cross-section shapes, clamp each to a table, and measure how much it bends under a load and how much it can hold.",
    materials: [
      "Cardstock or printer paper (all the same kind and size)",
      "Tape (same amount for each beam)",
      "Heavy books to clamp the beam to the table",
      "Small paper cup with a string or paper-clip hanger",
      "About 200 pennies",
      "2 rulers (one held upright to measure bending)",
      "Pencil"
    ],
    safety: [
      "Keep the clamping books firmly on the table so they cannot slide off.",
      "Keep feet clear of the falling cup and pennies."
    ],
    independent: "Beam cross-section shape: flat strip, U-channel, triangle tube, square tube, and round tube",
    dependent: "Deflection (mm) under a fixed load of 10 pennies, and maximum pennies held before failure",
    controlled: [
      "Same paper amount (one sheet per beam)",
      "Same beam length (28 cm) and tape amount",
      "Same unsupported length sticking out (20 cm)",
      "Load hung at the same spot (the beam's tip)",
      "Same rule for failure"
    ],
    comparison: "The flat strip is the baseline shape for comparison.",
    repeat: "Build and test at least 3 beams of each shape.",
    procedure: [
      "Fold or roll each sheet lengthwise into a 28 cm long beam of one shape. Use the same amount of tape on each.",
      "Lay the beam on the table so 20 cm sticks out past the edge. Clamp the other 8 cm under heavy books.",
      "Stand a ruler upright on the floor at the beam's tip. Record the height of the tip with no load.",
      "Hang the empty cup from the tip. Add 10 pennies. Record the new tip height.",
      "Deflection = height with no load − height with 10 pennies. Record it in mm. If a beam fails before 10 pennies, record “failed.”",
      "Keep adding pennies one at a time until the beam fails (it creases, buckles, or the tip drops more than 10 cm). Record the most pennies it held.",
      "Test 3 beams of each shape.",
      "Find the average deflection and average maximum load for each shape."
    ],
    tables: [
      {
        title: "Beam results",
        cols: ["Shape & beam", "Deflection with 10 pennies (mm)", "Maximum pennies", "How it failed"],
        rows: ["Flat – 1", "Flat – 2", "Flat – 3", "U-channel – 1", "U-channel – 2", "U-channel – 3", "Triangle – 1", "Triangle – 2", "Triangle – 3", "Square – 1", "Square – 2", "Square – 3", "Round – 1", "Round – 2", "Round – 3"]
      }
    ],
    graph: "Two bar graphs: shape vs. average deflection (mm), and shape vs. average maximum load (pennies).",
    questions: [
      "Which shape bent the least under 10 pennies? Which held the most pennies?",
      "Did the shape that bent least also hold the most? Why might those differ?",
      "Where did each beam fail?",
      "How consistent were beams of the same shape?",
      "Where do you see similar beam shapes in buildings, bridges, or furniture?"
    ],
    extension: "Use your best shape and test how the unsupported length (10, 15, 20, and 25 cm) affects deflection."
  },

  {
    id: "sound-reducing-materials",
    title: "Sound-Reducing Materials",
    difficulty: "Hard",
    category: "Physics / Acoustics",
    themes: ["sound", "materials"],
    keywords: ["sound", "noise", "decibels", "acoustics", "foam", "soundproof", "materials", "enclosure"],
    summary: "Line a box with different materials and measure how much sound escapes from a speaker inside.",
    time: { active: "About 3 hours", waiting: "None" },
    supplies: "Box with lid, small speaker, sound meter app, lining materials",
    question: "Which material most reduces sound measured outside a model enclosure?",
    investigating: "Some materials absorb or block sound better than others. You will place a steady sound source inside a box, line the box with different materials, and measure the sound level outside.",
    materials: [
      "A sturdy box or plastic container with a lid",
      "A small speaker or device that can play a steady tone at a set volume",
      "A teacher-approved tone generator and sound level meter app, on two separate devices",
      "Lining materials: foam, felt or thick cloth, bubble wrap, egg cartons, and cardboard (same thickness, about 2 cm)",
      "Tape and scissors",
      "Meter stick",
      "Masking tape to mark device positions",
      "A quiet room"
    ],
    safety: [
      "Keep the sound at a comfortable level. Stop if the sound hurts or your ears ring.",
      "Use only apps and devices your teacher approves.",
      "Be careful with scissors."
    ],
    independent: "Lining material inside the box",
    dependent: "Sound level outside the box (dB) on the meter app",
    controlled: [
      "Same box and lid",
      "Same sound source, frequency (1000 Hz), and volume",
      "Same speaker position inside the box",
      "Same meter device, placed 50 cm away at the same spot",
      "Same lining thickness and coverage, in the same quiet room"
    ],
    comparison: "The box with no lining is the comparison group. Also record the room's background level with the sound off.",
    repeat: "Do at least 3 trials for each material, removing and replacing the speaker each time.",
    procedure: [
      "Mark the box's position on a table with tape. Mark a spot 50 cm away for the meter device.",
      "With the sound off, record the room's background level.",
      "Set the tone to 1000 Hz at a comfortable volume. Do not change the volume for the rest of the experiment.",
      "Place the speaker in the center of the empty box and close the lid.",
      "Watch the meter for 10 seconds and record the typical reading (the number it shows most).",
      "Turn off the sound, take out the speaker, and replace it for the next trial. Do 3 trials.",
      "Line all inside walls, floor, and lid with the first material. Repeat steps 4–6.",
      "Repeat for each lining material.",
      "Find the average reading for each material. Calculate the reduction: no-lining average − material average."
    ],
    tables: [
      {
        title: "Sound levels",
        cols: ["Lining", "Trial 1 (dB)", "Trial 2 (dB)", "Trial 3 (dB)", "Average (dB)", "Reduction vs. no lining (dB)"],
        rows: ["Background (sound off)", "No lining", "Foam", "Felt or cloth", "Bubble wrap", "Egg cartons", "Cardboard"]
      }
    ],
    graph: "Bar graph: lining material on the x-axis and average sound level (dB) or reduction (dB) on the y-axis.",
    questions: [
      "Which lining reduced the sound the most?",
      "How did each lining compare with the unlined box?",
      "Were any results close to the background level? What would that mean?",
      "What do the best materials have in common, such as softness, thickness, or air pockets?",
      "Why are your app's readings good for comparing materials but not for official measurements?"
    ],
    extension: "Use your best and worst materials and compare a low tone (250 Hz) with a high tone (2000 Hz).",
    note: "Phone or tablet meter apps are not calibrated like professional sound meters. Their readings work for comparing your materials with each other, but they are not certified measurements."
  },

  {
    id: "water-storage-temperature",
    title: "Water Storage and Temperature Change",
    difficulty: "Hard",
    category: "Environmental Science / Thermal Science",
    themes: ["heat", "earth", "water"],
    keywords: ["water", "temperature", "heat capacity", "model", "warming", "cooling", "bottles", "climate"],
    summary: "Put different amounts of water inside identical model boxes and compare how their air temperatures change while warming and cooling.",
    time: { active: "About 3 hours per test day", waiting: "Models sit overnight before each test" },
    supplies: "Identical clear storage boxes, water bottles, thermometers",
    question: "How does the amount of water in identical model environments affect their temperature changes?",
    investigating: "Water can soak up and give off heat slowly. You will place different amounts of water, sealed in identical bottles, inside identical model boxes and measure how the air temperature in each box changes as it warms in the sun and cools in the shade.",
    materials: [
      "4 identical clear plastic storage boxes with lids",
      "16 identical 500 mL plastic bottles with caps (4 per box)",
      "Water",
      "4 identical digital thermometers with probes (one per box)",
      "Tape and string to hang each probe in the same spot",
      "A sunny outdoor spot and a shady spot (or indoor room)",
      "Timer"
    ],
    safety: [
      "Never look directly at the sun. Wear a hat and drink water when outside.",
      "Boxes in the sun can get warm. Handle them carefully.",
      "Keep thermometer displays dry and outside the boxes if possible."
    ],
    independent: "Amount of water inside each model: 0, 500, 1000, and 2000 mL (0, 1, 2, or 4 of the 4 bottles filled; the rest left empty and capped)",
    dependent: "Air temperature inside the model (°C) during equal warming and cooling periods",
    controlled: [
      "Identical boxes and the same number of bottles in each",
      "Same probe location (center, not touching bottles)",
      "Same starting temperature (all models and water sit together overnight)",
      "Same sun and shade exposure and timing",
      "Lids closed the same way"
    ],
    comparison: "The model with all empty bottles (0 mL) is the comparison group.",
    repeat: "Repeat on at least 3 days, moving each model to a different position each time.",
    procedure: [
      "Fill bottles with water: 0 in box A, 1 in box B, 2 in box C, and 4 in box D. Cap the empty bottles too so every box has 4 bottles.",
      "Place the bottles the same way in each box. Hang a probe in the center of each box, not touching the bottles.",
      "Leave all boxes together indoors overnight so everything starts at the same temperature.",
      "Record each box's starting air temperature.",
      "Set all boxes side by side in full sun. Record temperatures every 10 minutes for 60 minutes (warming period).",
      "Move all boxes at the same time to the shade. Record every 10 minutes for 60 more minutes (cooling period).",
      "Calculate each box's rise during warming (highest − start) and drop during cooling (highest − final).",
      "Repeat on 2 more days. Find the average rise and drop for each water amount."
    ],
    tables: [
      {
        title: "Air temperatures for one day (°C)",
        cols: ["Time (min)", "Period", "A: 0 mL", "B: 500 mL", "C: 1000 mL", "D: 2000 mL"],
        rows: ["0", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100", "110", "120"]
      },
      {
        title: "Summary",
        cols: ["Water (mL)", "Average rise while warming (°C)", "Average drop while cooling (°C)"],
        rows: ["0", "500", "1000", "2000"]
      }
    ],
    graph: "Line graph: time (min) on the x-axis and air temperature (°C) on the y-axis, one line per model. Mark where warming ends and cooling begins.",
    questions: [
      "Which model warmed the most? Which warmed the least?",
      "Which model cooled the most in the shade?",
      "Did more water always mean a smaller temperature change? Use your data.",
      "Why was it important for all models to start at the same temperature?",
      "What can this model show about water and temperature, and what can't it show about real places?"
    ],
    extension: "Compare a box with 1000 g of water to a box with 1000 g of dry sand and see which changes temperature more.",
    note: "This model shows one idea: water can slow temperature changes. It does not recreate the weather or climate of a real place."
  },

  {
    id: "series-parallel-circuits",
    title: "Series and Parallel Circuits",
    difficulty: "Hard",
    category: "Electrical / Engineering",
    themes: ["electricity", "engineering"],
    keywords: ["circuit", "series", "parallel", "bulbs", "current", "ammeter", "brightness", "electricity", "battery"],
    summary: "Connect identical bulbs in series and in parallel and measure the current and brightness.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Educational circuit kit with matched bulbs, battery holder, multimeter",
    question: "How does connecting identical bulbs in series versus parallel affect current and bulb brightness?",
    investigating: "Bulbs can be connected in one loop (series) or in separate branches (parallel). You will build both arrangements with identical bulbs and the same batteries, measure the current, and compare brightness.",
    materials: [
      "A teacher-approved low-voltage educational circuit kit",
      "2 identical (matched) small bulbs in holders, rated for your battery voltage",
      "Battery holder with 2 fresh AA batteries (3 V)",
      "Connecting leads with clips and a switch",
      "Digital multimeter or the kit's ammeter",
      "Paper and pencil for circuit diagrams"
    ],
    safety: [
      "Use only a teacher-approved low-voltage kit with adult supervision. Never use household outlets.",
      "Never connect a wire, or the ammeter, directly from one battery terminal to the other. That is a short circuit and can make the battery and wires hot.",
      "Open the switch between tests. Disconnect right away if anything gets hot or smells.",
      "Bulbs get warm. Do not touch them while they are lit."
    ],
    independent: "Circuit arrangement: one bulb alone, two bulbs in series, and two bulbs in parallel",
    dependent: "Total current from the battery (mA) and bulb brightness (0–5 rating)",
    controlled: [
      "Same batteries and battery holder",
      "Same matched bulbs and leads",
      "Same meter and setting",
      "Same room lighting when rating brightness",
      "Readings taken right after closing the switch"
    ],
    comparison: "One bulb alone is the baseline. Rate it a 3 on the brightness scale, then rate the others compared with it.",
    repeat: "Build and measure each arrangement at least 3 times, taking it apart between trials.",
    procedure: [
      "Draw a diagram of each circuit before building it, and have your teacher check it.",
      "Ammeter rule: the ammeter always goes in series. Open the circuit and connect the meter into the gap so the current flows through it. Set the meter to DC current with the teacher-chosen setting. Never connect it across a battery or across a bulb.",
      "Build the one-bulb circuit: battery → switch → ammeter → bulb → back to battery.",
      "Close the switch, record the current, and give the bulb a brightness of 3. Open the switch.",
      "Build the series circuit: battery → switch → ammeter → bulb 1 → bulb 2 → back to battery. Record the current and rate each bulb's brightness compared with the single bulb (0 = off, 5 = much brighter).",
      "Build the parallel circuit: battery → switch → ammeter → a split into two branches, one bulb on each → joining back to battery. Record the total current and rate each bulb's brightness.",
      "Take each circuit apart and rebuild it for 3 trials.",
      "Optional: with a voltmeter (not the ammeter), measure the battery voltage at the start and end to check whether it changed.",
      "Find the average current for each arrangement."
    ],
    tables: [
      {
        title: "Circuit measurements",
        cols: ["Arrangement", "Trial 1 (mA)", "Trial 2 (mA)", "Trial 3 (mA)", "Average current (mA)", "Brightness (0–5)", "Notes"],
        rows: ["One bulb", "Series (2 bulbs)", "Parallel (2 bulbs)"]
      }
    ],
    graph: "Bar graph: circuit arrangement on the x-axis and average current (mA) on the y-axis. Label each bar with its brightness rating.",
    questions: [
      "How did the total current compare in the three arrangements?",
      "How did bulb brightness compare? Did brightness match the current pattern?",
      "What happened in each circuit when one bulb was unscrewed? (Test it with the switch open first.)",
      "Brightness ratings are opinions. How could you make them more consistent?",
      "Which arrangement do you think homes use for lights, and why?"
    ],
    extension: "With your teacher's approval, add a third matched bulb and compare series and parallel again.",
    note: "Brightness ratings depend on the person rating them. Have a partner rate brightness without knowing which arrangement is connected."
  },

  /* ===================== MORE PROJECTS (37–56) =====================
     Fun, eye-catching projects. Each one turns a classic "wow" demo
     into a real experiment: change one thing, measure one result. */

  {
    id: "elephant-toothpaste-yeast",
    title: "Elephant Toothpaste: Fantastic Foam",
    difficulty: "Medium",
    category: "Chemistry / Chemical Reactions",
    themes: ["chemistry"],
    keywords: ["elephant toothpaste", "foam", "hydrogen peroxide", "peroxide", "yeast", "catalyst", "oxygen", "reaction", "bubbles"],
    summary: "Make a tower of foam with yeast and household hydrogen peroxide, then test how the amount of yeast changes how high the foam climbs.",
    time: { active: "About 2 hours", waiting: "5 minutes of yeast soaking per trial" },
    supplies: "3% hydrogen peroxide, dry yeast, dish soap, tall clear plastic containers, ruler",
    question: "How does the amount of yeast affect the maximum height of the foam?",
    investigating: "Yeast speeds up the breakdown of hydrogen peroxide into water and oxygen gas. Dish soap traps the oxygen in bubbles, making foam. Making foam once is a demonstration. In this experiment you change only the amount of yeast and measure how high the foam climbs in identical containers.",
    materials: [
      "2 bottles (16 oz / 473 mL each) of household 3% hydrogen peroxide — never a stronger kind",
      "Active dry yeast (3 packets, or a small jar)",
      "Liquid dish soap (about 60 mL)",
      "Lukewarm tap water",
      "1 tall, clear, straight-sided plastic container at least 25 cm tall and open at the top, such as a 1 L plastic graduated cylinder (use the same one for every trial)",
      "Measuring spoons (1/4, 1/2, and 1 tsp), or a kitchen scale in grams",
      "Small cups and a spoon for mixing the yeast",
      "Graduated cylinder or measuring cup (mL)",
      "Ruler or meter stick and masking tape",
      "Large plastic tray or baking pan to catch overflow",
      "Splash goggles for everyone, and gloves for cleanup",
      "Timer, and a phone or tablet to record video (very helpful)",
      "Food coloring (optional)"
    ],
    safety: [
      "An adult must supervise. Everyone nearby wears splash goggles.",
      "Use only 3% household hydrogen peroxide. Never use a stronger peroxide, and never put a lid on the container.",
      "The mixture and foam can get warm. Do not touch, play with, or taste the foam.",
      "If peroxide gets on skin or in eyes, rinse with plenty of water and tell an adult."
    ],
    independent: "Amount of dry yeast mixed into 20 mL of lukewarm water: 0, 1/4, 1/2, and 1 teaspoon",
    dependent: "Maximum foam height (cm), measured from the bottom of the container to the highest point the foam reaches",
    controlled: [
      "Peroxide volume (60 mL) and strength (3%)",
      "Dish soap (5 mL, which is 1 tsp)",
      "Water for the yeast (20 mL, lukewarm)",
      "Yeast soaking time (5 minutes) and stirring (30 seconds)",
      "Same container, rinsed and at room temperature",
      "Yeast mixture poured in all at once"
    ],
    comparison: "The 0 tsp trial (water only, no yeast) is the control. It shows what peroxide and soap do without yeast.",
    repeat: "Run at least 3 trials of each yeast amount, with fresh peroxide each time.",
    procedure: [
      "Tape a ruler or meter stick upright on the outside of the container with 0 cm at the inside bottom. Set the container in the middle of the tray.",
      "Put on goggles. Pour 60 mL of 3% hydrogen peroxide into the container. Add 5 mL (1 tsp) of dish soap and, if you like, 2 drops of food coloring. Swirl gently.",
      "In a small cup, mix this trial's yeast with 20 mL of lukewarm water. Stir for 30 seconds, then start a 5-minute timer. (For the control, use 20 mL of water with no yeast.)",
      "When the timer ends, start recording video. Pour the whole yeast mixture into the container at once and step back.",
      "Record the highest point the top of the foam reaches, to the nearest 0.5 cm. Replay the video to check the peak.",
      "If foam spills over the top, write ‘overflowed.’ If that happens often, switch to a taller container (or a smaller amount of peroxide used in every trial) and start the data over.",
      "Let the foam sit for 10 minutes. Wearing gloves, an adult rinses it down the sink with plenty of water. Rinse and dry the container.",
      "Repeat until each yeast amount has 3 trials. Mix up the order (for example, 1/2, 0, 1, 1/4…) instead of doing one amount many times in a row.",
      "Find the average maximum height for each yeast amount."
    ],
    tables: [
      {
        title: "Maximum foam height",
        cols: ["Yeast amount", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)", "Notes (speed, warmth, color)"],
        rows: ["0 tsp (control)", "1/4 tsp", "1/2 tsp", "1 tsp"]
      }
    ],
    graph: "Line graph: yeast amount (tsp) on the x-axis and average maximum foam height (cm) on the y-axis.",
    questions: [
      "How did the maximum foam height change as you used more yeast? Describe the pattern, including any place where it changed more or less.",
      "What happened in the control with no yeast? What does that tell you about the yeast's job?",
      "Besides height, did you notice differences in how fast the foam rose? How could you measure speed?",
      "How close together were your 3 trials for each amount? Which amount varied most, and why might that be?",
      "Foam height depends on bubble size and soap, not only on how much oxygen is made. How does that limit what you can conclude?"
    ],
    extension: "Keep the yeast amount the same and change the temperature of the water you mix the yeast with (cool, lukewarm, warm — never hot). Or time how long the foam takes to reach its peak.",
    note: "Reading the exact peak by eye is hard because foam moves fast. A video with the ruler in view makes the measurement much more reliable."
  },

  {
    id: "lava-lamp-tablet",
    title: "DIY Lava Lamp",
    difficulty: "Easy",
    category: "Chemistry / Density and Gas",
    themes: ["chemistry", "water"],
    keywords: ["lava lamp", "oil", "water", "density", "fizz", "effervescent", "tablet", "bubbles", "gas", "carbon dioxide", "blobs"],
    summary: "Watch colored water blobs float up through oil, then time how long the bubbling lasts with different amounts of fizzing tablet.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Vegetable oil, clear cups, food coloring, fizzing tablets, stopwatch",
    question: "How does the amount of tablet affect how long the bubbling lasts?",
    investigating: "Oil floats on water because it is less dense, and the two do not mix. A fizzing tablet makes carbon dioxide gas in the water. Gas bubbles cling to water blobs and carry them up; when the gas escapes at the top, the blobs sink again. Watching the blobs is a demonstration. In the experiment you change only the amount of tablet and time how long the bubbling lasts.",
    materials: [
      "Vegetable oil (one 48 oz / 1.4 L bottle — 150 mL per trial)",
      "Water at room temperature (about 500 mL)",
      "Food coloring",
      "1 clear plastic cup or jar that holds about 300 mL (use the same one each time)",
      "One package of effervescent (fizzing) tablets, such as antacid fizz tablets — at least 6 tablets from the same package",
      "Butter knife and cutting board (for an adult to split tablets into halves and quarters)",
      "Graduated cylinder or measuring cup (mL)",
      "Stopwatch",
      "Tray and paper towels",
      "A jar with a lid for used oil"
    ],
    safety: [
      "Fizzing tablets may be medicine. An adult keeps the package and cuts the tablets. Never put a tablet or the mixture in your mouth.",
      "Keep the cup open; never put a lid on while it fizzes.",
      "Wipe up oil spills right away, since oil makes floors slippery. Put used oil in the waste jar, not down the drain."
    ],
    independent: "Amount of tablet: 1/4 tablet, 1/2 tablet, and 1 whole tablet",
    dependent: "Bubbling time (seconds): from when the tablet drops in until the last blob leaves the bottom (bubbling counts as stopped when no new blob rises for 10 seconds)",
    controlled: [
      "Water volume (50 mL) and oil volume (150 mL)",
      "Water and oil at room temperature",
      "Same cup",
      "Same brand of tablet, from the same package",
      "Same amount of food coloring (3 drops)",
      "A fresh oil-and-water mixture for each trial"
    ],
    comparison: "No control group is needed; you compare tablet amounts to each other. Before you start, watch one cup with no tablet for a minute to see that the blobs do not move on their own.",
    repeat: "Test each tablet amount at least 3 times, each in a fresh mixture.",
    procedure: [
      "Measure 50 mL of water into the cup and add 3 drops of food coloring.",
      "Slowly pour 150 mL of oil on top. Wait 1 minute for the two layers to separate.",
      "Have an adult cut tablets into halves and quarters on the cutting board. Keep the pieces dry until you use them.",
      "Drop the tablet piece into the cup and start the stopwatch at the same moment.",
      "Watch from the side at eye level. When no new blob has left the bottom for 10 seconds, stop the watch. Subtract 10 seconds and record the bubbling time.",
      "Write observations, such as blob size and how fast the blobs rose.",
      "Pour the oil into the waste jar, rinse the cup, and set up a fresh mixture.",
      "Repeat until each amount has 3 trials, mixing up the order. Find the average bubbling time for each amount."
    ],
    tables: [
      {
        title: "Bubbling time",
        cols: ["Tablet amount", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)", "Observations"],
        rows: ["1/4 tablet", "1/2 tablet", "1 tablet"]
      }
    ],
    graph: "Bar graph: tablet amount on the x-axis and average bubbling time (s) on the y-axis.",
    questions: [
      "How did the bubbling time change with more tablet? Describe the pattern.",
      "Did the amount of tablet change anything else, such as how many blobs rose at once or how big they were?",
      "Deciding exactly when bubbling ‘stops’ takes judgment. How did the 10-second rule help? Could two people still disagree?",
      "Why did the colored water sink back down after it reached the top?",
      "Why was it important to use tablet pieces from the same package?"
    ],
    extension: "Keep the tablet amount the same and change the water temperature (cool, room temperature, and warm tap water poured by an adult).",
    note: "Hand-cut quarters are not perfectly equal. Weighing each piece on a scale that reads 0.1 g would make the amounts more exact."
  },

  {
    id: "slime-stretch",
    title: "Slime Stretch Challenge",
    difficulty: "Medium",
    category: "Chemistry / Polymers",
    themes: ["chemistry", "materials"],
    keywords: ["slime", "polymer", "glue", "activator", "stretch", "saline", "contact solution", "gooey"],
    summary: "Make small batches of glue slime with different amounts of activator and measure how far each one stretches before it breaks.",
    time: { active: "About 2 hours", waiting: "10 minutes of resting per batch" },
    supplies: "White school glue, baking soda, contact lens saline, meter stick, scale",
    question: "How does the amount of activator affect how far slime stretches before it breaks?",
    investigating: "School glue contains long, chain-shaped molecules called polymers. The activator links those chains together, turning runny glue into stretchy slime. Making one batch of slime is a demonstration. In the experiment, you make batches that differ only in the amount of activator and measure how long a piece stretches before it snaps.",
    materials: [
      "White PVA school glue (one 8 oz / 237 mL bottle — 60 mL per batch)",
      "Baking soda (about 1 tsp)",
      "Contact lens saline solution whose label lists boric acid and sodium borate (the activator — about 30 mL)",
      "Water",
      "A 10 mL medicine syringe (no needle) or measuring spoons for the activator",
      "3 small bowls and craft sticks for stirring",
      "Kitchen scale (grams)",
      "Meter stick taped flat to a table",
      "Metronome app or stopwatch",
      "Zip-top bags and a marker for labels",
      "Safety goggles; gloves for anyone with sensitive skin"
    ],
    safety: [
      "Use only this teacher-approved recipe. An adult measures the activator for each batch.",
      "Wear goggles while mixing. Keep hands away from eyes and mouth, and wash hands when you finish.",
      "Never use powdered borax directly, and never eat or taste slime.",
      "If your skin itches or turns red, stop and wash with water."
    ],
    independent: "Amount of activator (contact lens saline) per batch: 5 mL, 7.5 mL, and 10 mL",
    dependent: "Stretch length when the slime breaks (cm)",
    controlled: [
      "Glue brand and amount (60 mL)",
      "Water (30 mL) and baking soda (1/4 tsp)",
      "Stirring time (2 minutes) and kneading time (1 minute)",
      "Resting time (10 minutes in a sealed bag)",
      "Mass of each test piece (20 g) and starting length (about 5 cm)",
      "Pulling speed (about 2 cm per second) and the person pulling",
      "Room temperature"
    ],
    comparison: "No untreated group is needed. You are comparing activator amounts to each other.",
    repeat: "Test 3 fresh 20 g pieces from each batch. If you have time, make a second batch of each amount to see whether batches turn out the same.",
    procedure: [
      "Before you start, your teacher or an adult tries the recipe once and approves it.",
      "In a bowl, stir together 60 mL of glue, 30 mL of water, and 1/4 tsp of baking soda until smooth.",
      "An adult adds this batch's activator (5 mL, 7.5 mL, or 10 mL). Stir for 2 minutes, then knead with your hands for 1 minute.",
      "Seal the slime in a labeled bag and let it rest for 10 minutes. Make the other two batches the same way.",
      "Weigh out a 20 g piece and roll it into a log about 5 cm long.",
      "Hold the left end at the 0 cm mark of the meter stick. Practice pulling the right end along the stick at about 2 cm per second (with a metronome at 60 beats per minute, move 2 cm each beat).",
      "Pull until the slime breaks. A partner reads where your right hand was at the moment it broke. A video makes this easier to check.",
      "Use a new 20 g piece for each trial. Test 3 pieces from each batch, mixing up the order of the batches.",
      "Find the average stretch length for each amount. Seal leftover slime in bags for the trash, then wash hands and wipe the tables."
    ],
    tables: [
      {
        title: "Stretch length at breaking",
        cols: ["Activator amount", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)", "Texture notes"],
        rows: ["5 mL", "7.5 mL", "10 mL"]
      }
    ],
    graph: "Line graph: activator amount (mL) on the x-axis and average stretch length (cm) on the y-axis.",
    questions: [
      "How did the stretch length change as the amount of activator increased?",
      "How did the slimes feel different (sticky, stretchy, firm)? Do your texture notes match your measurements?",
      "Pulling at an exact speed by hand is hard. How might small speed changes have affected your results?",
      "How might the linked polymer chains explain your pattern? What evidence supports your idea?",
      "Would you trust your results more if you made a second batch of each amount? Why?"
    ],
    extension: "Hold a 20 g piece at the top of an upright meter stick and let it stretch down under its own weight. Time how long it takes to reach 30 cm for each activator amount.",
    note: "Glue and saline brands behave differently, so use one brand of each for the whole project. If a slime is too sticky to roll or too stiff to stretch, record that as a result instead of changing the recipe."
  },

  {
    id: "balloon-race-car",
    title: "Balloon-Powered Race Cars",
    difficulty: "Medium",
    category: "Engineering / Forces and Motion",
    themes: ["engineering", "motion"],
    keywords: ["balloon car", "race car", "wheels", "axles", "distance", "thrust", "newton", "air", "engineering"],
    summary: "Build a lightweight car powered by air rushing out of a balloon and test how inflation size changes how far it travels.",
    time: { active: "2–3 hours (including building)", waiting: "None" },
    supplies: "Cardboard, straws, skewers, bottle caps, balloons, tape measure",
    question: "How does balloon inflation affect the distance the car travels?",
    investigating: "When air rushes backward out of the balloon, the car is pushed forward. Racing the car once is a demonstration. In the experiment, you use the same car and the same type of balloon, change only how big the balloon is blown up (its circumference), and measure how far the car travels.",
    materials: [
      "Stiff cardboard rectangle, 10 cm × 20 cm (the car body)",
      "2 wooden skewers for axles (an adult snips off the sharp points)",
      "2 plastic drinking straws for axle holders, wide enough for the skewers to spin inside",
      "4 matching plastic bottle caps for wheels (an adult pokes a hole in the center of each)",
      "1 bendable straw (the nozzle)",
      "Several identical 12-inch round balloons (latex-free if anyone has a latex allergy)",
      "Balloon hand pump",
      "Masking tape and clear tape",
      "String and a ruler (or a sewing tape measure)",
      "Tape measure (at least 5 m)",
      "A long, smooth floor, used with permission (hallway or gym)"
    ],
    safety: [
      "An adult cuts the skewer tips and makes the holes in the caps.",
      "Inflate with a pump (or only your own mouth on your own car) and do not overinflate. Wear goggles in case a balloon pops.",
      "Clear the track of people before releasing the car."
    ],
    independent: "Balloon circumference before release: 40 cm, 55 cm, and 70 cm",
    dependent: "Distance traveled (cm), from the starting line to the front of the car where it stops",
    controlled: [
      "Same car, nozzle, and balloon type",
      "Same floor surface and starting line",
      "Car pointed the same direction",
      "Release method (let go without pushing)",
      "Balloon inflated the same way each time"
    ],
    comparison: "No control group is needed. You are comparing inflation sizes to each other.",
    repeat: "Run at least 3 trials at each size (5 is better). Rotate the sizes (40, 55, 70, 40, 55, 70…) so balloon wear affects every size equally.",
    procedure: [
      "Tape the two axle-holder straws across the underside of the cardboard, one near each end, so they are parallel. Trim them about 1 cm longer than the cardboard is wide.",
      "Slide a skewer through each straw. Press a bottle-cap wheel onto each end, leaving a small gap between each wheel and the straw.",
      "Tape the balloon's neck tightly around the short end of the bendable straw so no air leaks. Tape the straw on top of the car so the nozzle sticks out past the back.",
      "Give the car a gentle test push. Troubleshooting: if a wheel rubs the cardboard, slide it outward or move the straw. If the axles don't turn freely, make sure each skewer is loose inside its straw and the wheels are centered. If the car curves, line up the axles so they are parallel. If the balloon drags, raise the nozzle.",
      "Cut strings 40 cm, 55 cm, and 70 cm long and tie each into a loop guide, or use a sewing tape. Inflate the balloon through the nozzle, pinching it closed, until the guide just fits around its widest part.",
      "Set the car's back wheels on the starting line. Let go of the nozzle without pushing.",
      "Measure from the starting line to the front of the car where it stopped. Record the distance in centimeters.",
      "Repeat, rotating the sizes, until each size has at least 3 trials. Find the averages."
    ],
    tables: [
      {
        title: "Distance traveled",
        cols: ["Circumference", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Trial 4 (cm)", "Trial 5 (cm)", "Average (cm)"],
        rows: ["40 cm", "55 cm", "70 cm"]
      }
    ],
    graph: "Line graph: balloon circumference (cm) on the x-axis and average distance (cm) on the y-axis.",
    questions: [
      "How did the distance change as the balloon circumference increased?",
      "Were some trials very different from the others? What might have caused that (a curve, a bump, a slow release)?",
      "How did the car's motion look at each size, such as its speed at the start or how it slowed down?",
      "Measuring circumference with a string takes care. How exact do you think your inflation sizes were?",
      "What design change might help your car go farther? How would you test it fairly?"
    ],
    extension: "Keep the inflation the same and test a design change instead, such as wheel size, nozzle length, or pennies taped on as cargo.",
    note: "Balloons stretch a little with each use, which can change results. Rotating the sizes spreads this out evenly. If a balloon gets weak or leaks, replace it and note it in your data."
  },

  {
    id: "fizzy-volcano",
    title: "Fizzy Volcano Investigation",
    difficulty: "Easy",
    category: "Chemistry / Acids and Bases",
    themes: ["chemistry", "earth"],
    keywords: ["volcano", "baking soda", "vinegar", "foam", "eruption", "acid", "base", "fizz", "carbon dioxide"],
    summary: "Build a model volcano around a clear reaction cup and measure how high the foam rises with different amounts of baking soda.",
    time: { active: "About 2 hours (including building the volcano)", waiting: "Paint or clay drying, if used" },
    supplies: "Baking soda, vinegar, dish soap, clear straight-sided cup, ruler, tray",
    question: "How does the amount of baking soda affect the maximum foam height?",
    investigating: "Baking soda (a base) reacts with vinegar (an acid) to make carbon dioxide gas. A little dish soap traps the gas in foam that rises up the cup. One eruption is a demonstration. In the experiment, you change only the amount of baking soda and measure how high the foam rises inside the same straight-sided cup.",
    materials: [
      "White vinegar, 5% acidity (about 1 L)",
      "Baking soda (one 1 lb / 454 g box)",
      "Liquid dish soap",
      "Food coloring (optional)",
      "1 clear, straight-sided plastic container at least 15 cm tall, such as a plastic bottle with the top cut off by an adult",
      "Measuring spoons (1/4, 1/2, and 1 tsp) and a flat edge for leveling",
      "Graduated cylinder or measuring cup (mL) and a second cup for mixing",
      "Ruler and clear tape",
      "Cardboard, paper, and tape (or modeling clay) for the volcano shape",
      "Large tray or baking pan, safety goggles, paper towels",
      "Phone or tablet to record video (optional)"
    ],
    safety: [
      "Wear goggles and do every trial on a tray.",
      "Never put a lid, cork, or balloon on the reaction cup.",
      "If vinegar gets in your eyes, rinse with water and tell an adult."
    ],
    independent: "Amount of baking soda: 1/4, 1/2, 1, and 2 level teaspoons",
    dependent: "Maximum foam height (cm) inside the cup, measured from the cup's bottom",
    controlled: [
      "Vinegar volume (60 mL) and strength (5%)",
      "Dish soap (2 drops) and food coloring (2 drops)",
      "Same cup, rinsed and dried between trials",
      "Room-temperature vinegar",
      "Vinegar poured in all at once"
    ],
    comparison: "No control group is needed; you compare amounts of baking soda to each other.",
    repeat: "Run at least 3 trials of each amount.",
    procedure: [
      "Tape a ruler upright on the outside of the cup with 0 cm at the inside bottom.",
      "Build a volcano shape around the cup out of cardboard or clay, but leave an open window on the ruler side so you can see the foam. (Or take measurements with the cup alone, and add the volcano only for display.)",
      "Set the volcano on the tray and put on goggles.",
      "Measure this trial's baking soda with a level spoon (scrape off the extra with a flat edge) and pour it into the bottom of the cup.",
      "In a separate cup, mix 60 mL of vinegar with 2 drops of dish soap and 2 drops of food coloring.",
      "Start recording. Pour all of the vinegar mixture into the reaction cup at once.",
      "Record the highest point the top of the foam reaches, to the nearest 0.5 cm. If foam spills over, write ‘overflowed.’ Check for leftover powder at the bottom when the fizzing stops.",
      "Rinse and dry the cup. Repeat until each amount has 3 trials, mixing up the order.",
      "Find the average maximum foam height for each amount."
    ],
    tables: [
      {
        title: "Maximum foam height",
        cols: ["Baking soda", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)", "Leftover powder? Other notes"],
        rows: ["1/4 tsp", "1/2 tsp", "1 tsp", "2 tsp"]
      }
    ],
    graph: "Line graph: baking soda amount (tsp) on the x-axis and average maximum foam height (cm) on the y-axis.",
    questions: [
      "Describe the pattern in your graph. Did the foam height change by the same amount each time you added more baking soda?",
      "Did you see baking soda left at the bottom after the fizzing stopped? What could that tell you about the vinegar?",
      "Foam height is an indirect measurement. Besides the amount of gas, what else could affect how high the foam rises?",
      "How consistent were your trials? What could make them more consistent?",
      "How is your model like a real volcano, and how is it different?"
    ],
    extension: "Keep the baking soda the same (1 tsp) and change the volume of vinegar instead.",
    note: "Foam height is influenced by bubble size and soap, so it is not an exact measurement of how much gas was made. Also, once all the vinegar has reacted, extra baking soda has nothing left to react with."
  },

  {
    id: "bubble-glycerin",
    title: "Giant Bubble Lab",
    difficulty: "Easy",
    category: "Physics / Surface Tension",
    themes: ["materials", "water"],
    keywords: ["bubbles", "giant bubble", "glycerin", "soap", "surface tension", "bubble solution", "pop", "lifetime"],
    summary: "Mix bubble solutions with different amounts of glycerin and time how long a bubble dome lasts before it pops.",
    time: { active: "About 1.5 hours", waiting: "Solutions rest 24 hours" },
    supplies: "Dish soap, glycerin, water, drinking straws, smooth plate, stopwatch",
    question: "How does glycerin concentration affect bubble lifetime?",
    investigating: "A bubble is a thin skin of soapy water wrapped around air. It pops when part of the skin gets too thin, often because water drains down or evaporates. Glycerin is a common bubble-recipe ingredient. Blowing bubbles is a demonstration. In the experiment, you change only the glycerin concentration and time how long same-sized bubbles last.",
    materials: [
      "Liquid dish soap (about 150 mL)",
      "Glycerin from a pharmacy (one 6 fl oz / 180 mL bottle)",
      "Water (about 1.5 L; distilled water works best)",
      "4 containers with lids that hold at least 300 mL, plus labels",
      "Graduated cylinder or measuring cup (mL)",
      "A clear, smooth plastic plate or lid with a 10 cm circle drawn on paper underneath",
      "A drinking straw for each person (your bubble wand)",
      "Stopwatch",
      "Paper towels"
    ],
    safety: [
      "Bubble solution stings eyes. If it gets in them, rinse with water.",
      "Blow out through the straw only, never suck in. Use your own straw.",
      "Wipe up spills right away; soapy floors are very slippery."
    ],
    independent: "Glycerin concentration: 0%, 2.5%, 5%, and 10% (0, 7.5, 15, and 30 mL of glycerin in 300 mL of solution)",
    dependent: "Bubble lifetime (seconds), from when the bubble dome is finished until it pops",
    controlled: [
      "Total solution volume (300 mL) and dish soap (30 mL)",
      "Same type of water",
      "Resting time (24 hours, covered)",
      "Same straw, plate, and bubble size (10 cm circle)",
      "Same indoor spot, away from fans, vents, and sunny windows",
      "Plate re-wet the same way before each bubble"
    ],
    comparison: "The 0% glycerin solution is the control.",
    repeat: "Make at least 5 bubbles with each solution. Bubble lifetimes vary a lot, so more trials help.",
    procedure: [
      "Label four containers 0%, 2.5%, 5%, and 10%.",
      "Measure 30 mL of dish soap into each container. Add glycerin: 0 mL, 7.5 mL, 15 mL, or 30 mL.",
      "Add water to bring each container to a total of 300 mL (270 mL, about 262 mL, 255 mL, and 240 mL). Stir gently so you don't make foam.",
      "Cover the containers and let them rest for 24 hours in the same place.",
      "Pour a little solution on the plate and spread it over the whole circle with your fingers.",
      "Dip the end of your straw about 1 cm into the same solution. Touch the straw to the center of the plate and blow gently until the dome's edge reaches the 10 cm circle. Pull the straw away and start the stopwatch.",
      "Stop the watch when the bubble pops. If it lasts 5 minutes, stop and record ‘300+ s.’",
      "Wipe the plate dry, re-wet it with the next solution, and repeat. Rotate solutions (0%, 2.5%, 5%, 10%, 0%…) until each has at least 5 bubbles.",
      "Find the average lifetime for each solution. Note any bubble that popped right away and what you think caused it."
    ],
    tables: [
      {
        title: "Bubble lifetime",
        cols: ["Glycerin", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Trial 4 (s)", "Trial 5 (s)", "Average (s)"],
        rows: ["0%", "2.5%", "5%", "10%"]
      }
    ],
    graph: "Line graph: glycerin concentration (%) on the x-axis and average bubble lifetime (s) on the y-axis.",
    questions: [
      "How did the average bubble lifetime change as the glycerin concentration changed?",
      "Some bubbles pop early because of dust or a dry spot. How did you handle trials like that? Should any be left out? Explain your rule.",
      "How much did the lifetimes vary within one solution? Is the difference between solutions bigger than that variation?",
      "What might glycerin be doing to the bubble's skin? How could you test your idea?",
      "Would your results be the same outdoors on a windy or dry day? Why or why not?"
    ],
    extension: "Take your solutions outside on a calm day and make giant bubbles with a wand made of two sticks and a loop of cotton string. Compare how long they last.",
    note: "Air movement and humidity change bubble lifetimes, so test all solutions in the same place during the same session. Decide before you start what to do with bubbles that are bumped or pop while you are still blowing them."
  },

  {
    id: "oobleck-flow",
    title: "Oobleck Flow Test",
    difficulty: "Medium",
    category: "Materials Science / Fluids",
    themes: ["materials"],
    keywords: ["oobleck", "cornstarch", "non-newtonian", "fluid", "ramp", "flow", "viscosity", "goo"],
    summary: "Mix cornstarch and water in different ratios and measure how far each mixture flows down a ramp in one minute.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Cornstarch, water, kitchen scale, smooth board, protractor, ruler",
    question: "How does the cornstarch-to-water ratio affect how far the mixture flows down a ramp?",
    investigating: "Oobleck is tiny cornstarch grains spread through water. How much it resists flowing depends on how it is pushed: pressed or struck quickly, it resists strongly; moved slowly and gently, it flows. Squeezing oobleck in your hand is a demonstration. In the experiment, you change only the ratio of cornstarch to water and measure how far equal amounts flow down the same ramp in the same time.",
    materials: [
      "Cornstarch (one 16 oz / 454 g box)",
      "Water at room temperature",
      "Kitchen scale (grams) and a graduated cylinder (mL)",
      "3 bowls, spoons, and labels",
      "A 30 mL medicine cup (or 2 tablespoons)",
      "A smooth, waterproof ramp at least 40 cm long, such as a baking sheet or plastic cutting board",
      "Books to prop up the ramp, and a protractor or phone level app",
      "Masking tape, a marker, and a ruler",
      "Stopwatch",
      "Paper towels and a tray under the ramp"
    ],
    safety: [
      "Work over a tray and wipe spills quickly. Wet cornstarch is slippery, and dried powder makes dust.",
      "Throw used oobleck in the trash. Never pour it down a sink, where it can clog the drain.",
      "Do not eat the mixture."
    ],
    independent: "Ratio of cornstarch to water: 100 g of cornstarch mixed with 70 mL, 85 mL, or 100 mL of water",
    dependent: "Distance flowed (cm) from the start line to the front edge of the mixture after 60 seconds",
    controlled: [
      "Ramp surface, length, and angle (20°)",
      "Amount poured (30 mL) and how it is poured",
      "Stirring time (2 minutes) and waiting time (1 minute) before each pour",
      "Water temperature",
      "Ramp wiped clean and dry between trials"
    ],
    comparison: "No control group is needed; you compare the three ratios to each other.",
    repeat: "Pour at least 3 times from each mixture, stirring before each pour.",
    procedure: [
      "Prop the ramp on books at 20°. Check the angle with a protractor or phone level, and set a tray at the bottom to catch drips.",
      "Stick a strip of tape across the top of the ramp as the start line. Mark centimeters down the side of the ramp with tape and a ruler.",
      "Make three mixtures, each with 100 g of cornstarch: add 70 mL, 85 mL, or 100 mL of water. Stir each one for 2 minutes until there are no dry lumps. Label the bowls.",
      "Let a mixture sit for 1 minute, then stir it slowly for 10 seconds (cornstarch settles to the bottom).",
      "Fill the 30 mL cup level and pour it onto the ramp just below the start line, holding the cup 2 cm above the ramp. Scrape out the cup with a spoon if needed. Start the stopwatch when the cup is empty.",
      "After 60 seconds, mark the front edge of the mixture and measure its distance from the start line in centimeters.",
      "Scrape the mixture into the trash, wipe the ramp clean and dry, and repeat. Rotate the mixtures until each has 3 trials.",
      "Find the average distance for each ratio."
    ],
    tables: [
      {
        title: "Flow distance after 60 seconds",
        cols: ["Water per 100 g cornstarch", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)", "How it looked and felt"],
        rows: ["70 mL", "85 mL", "100 mL"]
      }
    ],
    graph: "Line graph: water added per 100 g of cornstarch (mL) on the x-axis and average flow distance (cm) on the y-axis.",
    questions: [
      "How did the flow distance change as the ratio changed?",
      "Did any mixture behave differently when you stirred it fast compared with slowly? Describe what you felt.",
      "On the ramp, gravity pushes the mixture only gently. Would you expect the same pattern if you struck it with a spoon? How could you test that?",
      "Why was it important to stir each mixture right before pouring?",
      "What was hardest to keep the same? How might that have affected your data?"
    ],
    extension: "Drop a marble into a cup of each mixture from the same height (10 cm) and describe whether it bounces, sinks quickly, or sinks slowly. Or keep one ratio and change the ramp angle.",
    note: "Describe oobleck carefully: it resists flow more when pushed hard or fast and flows when moved gently. Saying it ‘turns from a liquid into a solid’ is not accurate. Because cornstarch settles, the time between stirring and pouring matters."
  },

  {
    id: "shell-free-egg-osmosis",
    title: "Bouncing Egg Investigation",
    difficulty: "Medium",
    category: "Chemistry / Osmosis",
    themes: ["chemistry", "water"],
    keywords: ["bouncing egg", "naked egg", "egg", "vinegar", "membrane", "osmosis", "sugar", "mass", "shell"],
    summary: "Dissolve an egg's shell in vinegar, then measure how the shell-free egg's mass changes in water and in sugar solution.",
    time: { active: "About 2 hours over 4 days", waiting: "2–3 days to remove shells + 1 day of soaking" },
    supplies: "Raw eggs, white vinegar, sugar, jars with lids, kitchen scale",
    question: "How does the surrounding liquid affect the mass of a shell-free egg?",
    investigating: "Vinegar slowly dissolves an eggshell, leaving the egg held together by a thin membrane that water can pass through. Making a shell-free egg is a demonstration. In the experiment, you soak shell-free eggs in different liquids for the same time and measure the percent change in their mass. (‘Bouncing egg’ is just the activity's nickname. You do not need to drop or bounce the eggs.)",
    materials: [
      "1 dozen raw eggs from the same carton (6 to test, plus spares in case some break)",
      "White vinegar (about 1 gallon / 3.8 L)",
      "Granulated sugar (2 cups / about 400 g)",
      "Water",
      "8 clear jars with lids, about 500 mL (16 oz) each, plus labels",
      "Kitchen scale that reads to 0.1 g (a 1 g scale works but is less exact)",
      "Large spoon for lifting eggs, and a bowl of water",
      "Paper towels",
      "Soap, disinfecting wipes, and disposable gloves (optional)"
    ],
    safety: [
      "An adult supervises. Raw eggs can carry germs: wash hands with soap after touching eggs and clean all surfaces.",
      "Never eat the eggs or taste the liquids.",
      "Handle eggs gently over a tray; they stay raw and fragile. Throw them away in a sealed bag when you finish."
    ],
    independent: "Soaking liquid: plain water or sugar solution",
    dependent: "Percent change in egg mass after 24 hours of soaking",
    controlled: [
      "Same shell-removal method and time",
      "Same rinsing and blotting before every weighing",
      "Liquid volume (250 mL) and jar size",
      "Soaking time (24 hours)",
      "Same location and temperature (for example, all jars in a refrigerator)",
      "Eggs from the same carton"
    ],
    comparison: "The eggs in plain water are the comparison group for the eggs in sugar solution.",
    repeat: "Use at least 3 eggs in each liquid, each in its own labeled jar.",
    procedure: [
      "Day 1: Gently place each egg in its own labeled jar and cover it with vinegar. Put the lids on loosely. Bubbles will form on the shells.",
      "Day 2: Carefully pour off the old vinegar and add fresh vinegar.",
      "Day 3: Lift each egg out with a spoon. Over a bowl of water, gently rub off any leftover shell with your fingertips and rinse the egg. If a lot of shell remains, soak it one more day in fresh vinegar.",
      "Blot each egg the same way every time: set it on a paper towel, gently pat the top with another towel, and roll it once. Weigh it and record the starting mass.",
      "Make the sugar solution: stir 2 cups of sugar into 2 cups of warm water until dissolved, then let it cool to room temperature.",
      "Rinse the jars. Fill 3 jars with 250 mL of plain water and 3 jars with 250 mL of sugar solution. Put one egg in each and label the jars. Note whether any egg floats.",
      "Cover the jars and keep them in the same place for 24 hours.",
      "Day 4: Lift out each egg, blot it the same way, and weigh it. Record the final mass and how the egg looks and feels.",
      "Calculate the percent change: (final mass − starting mass) ÷ starting mass × 100. A loss is a negative number. Find the average for each liquid, then clean up as described in the safety notes."
    ],
    tables: [
      {
        title: "Egg mass",
        cols: ["Egg", "Starting mass (g)", "Final mass (g)", "Change (g)", "Percent change (%)", "Appearance"],
        rows: ["1 – water", "2 – water", "3 – water", "4 – sugar", "5 – sugar", "6 – sugar"]
      },
      {
        title: "Averages",
        cols: ["Liquid", "Average percent change (%)"],
        rows: ["Plain water", "Sugar solution"]
      }
    ],
    graph: "Bar graph: soaking liquid on the x-axis and average percent change in mass (%) on the y-axis. Your y-axis may need to include values below zero.",
    questions: [
      "How did the average percent change compare between the two liquids?",
      "Why is percent change a fairer way to compare eggs than change in grams?",
      "How did each egg's size and firmness change in each liquid?",
      "Where do you think water moved in each jar? Use the idea of a membrane in your explanation.",
      "Blotting by hand is not perfectly consistent. How much could leftover liquid on an egg affect your masses?"
    ],
    extension: "Add a third liquid, such as salt water (2 tbsp of salt in 250 mL of water) or corn syrup, or weigh the eggs every 4 hours to see how the mass changes over time.",
    note: "Eggs also gain mass while sitting in vinegar, so record the starting mass only after the shells are removed. Eggs differ in size, which is why several eggs per liquid matter."
  },

  {
    id: "invisible-ink-cabbage",
    title: "Invisible Ink Investigation",
    difficulty: "Easy",
    category: "Chemistry / Acids and Bases",
    themes: ["chemistry"],
    keywords: ["invisible ink", "secret message", "baking soda", "red cabbage", "indicator", "acid", "base", "color change", "spy"],
    summary: "Write secret messages with baking-soda solutions of different strengths and reveal them with red-cabbage indicator.",
    time: { active: "About 1.5 hours", waiting: "30 minutes of drying" },
    supplies: "Baking soda, red cabbage (indicator made by an adult), cotton swabs, white paper",
    question: "How does baking-soda concentration affect how visible the revealed message is?",
    investigating: "Red-cabbage juice is an indicator: it changes color when it touches an acid or a base. Baking soda is a base, so wherever you wrote with it, the juice turns a different color. Revealing one message is a demonstration. In the experiment, you change only the baking-soda concentration and rate how clearly each message shows up.",
    materials: [
      "Baking soda (about 2 tsp)",
      "Warm tap water",
      "4 small cups, measuring spoons, and a graduated cylinder or measuring cup (mL)",
      "Red-cabbage indicator, prepared by an adult (about 250 mL)",
      "Cotton swabs (a new one for each solution)",
      "White printer paper from one pack, cut into 12 half-sheets",
      "Pencil",
      "A paintbrush about 2–3 cm wide",
      "Phone or tablet for photos",
      "Paper towels and an apron (cabbage juice stains)"
    ],
    safety: [
      "An adult prepares the cabbage indicator, because it uses boiling water.",
      "Never use a flame, iron, or any other heat to reveal a message.",
      "Keep solutions away from eyes; rinse with water if any splashes."
    ],
    independent: "Baking-soda concentration: 0 tsp (water only), 1/4 tsp, 1/2 tsp, and 1 tsp, each in 50 mL of warm water",
    dependent: "Visibility of the revealed message, rated on a 0–4 scale and photographed",
    controlled: [
      "Paper type and size",
      "Same message, letter size, and writing method (one swab dip per letter)",
      "Drying time (30 minutes)",
      "Same indicator batch, applied with 3 brush strokes",
      "Same lighting for rating and photos",
      "Rating done 1 minute after painting"
    ],
    comparison: "The water-only message is the control.",
    repeat: "Make at least 3 messages with each solution.",
    procedure: [
      "An adult prepares the indicator: chop about 1/4 of a red cabbage, cover it with 500 mL of boiling water, let it sit 20 minutes, strain out the cabbage, and cool the purple liquid.",
      "Label 4 cups. Put 50 mL of warm water in each and stir in 0, 1/4, 1/2, or 1 tsp of baking soda. If some powder will not dissolve, write that down.",
      "On the back of each half-sheet, write the solution and trial number in pencil (for example, 1/2 tsp – 2).",
      "On the front, write SCIENCE in block letters about 3 cm tall with a cotton swab, dipping the swab once for each letter. Use a fresh swab for each solution.",
      "Let all sheets dry flat for 30 minutes.",
      "Have a partner shuffle the sheets so you can't tell which is which.",
      "Dip the brush in the indicator and paint over the whole message with 3 even strokes.",
      "After 1 minute, rate the message: 0 = nothing visible, 1 = only a few marks visible, 2 = some letters readable, 3 = all letters readable up close, 4 = all letters readable from 2 m away. Photograph each sheet in the same spot and light.",
      "Turn the sheets over to see the labels and record the ratings. Find the average rating for each concentration."
    ],
    tables: [
      {
        title: "Message visibility (0–4 scale)",
        cols: ["Baking soda in 50 mL", "Trial 1", "Trial 2", "Trial 3", "Average rating", "Color of the letters"],
        rows: ["0 tsp (water only)", "1/4 tsp", "1/2 tsp", "1 tsp"]
      }
    ],
    graph: "Bar graph: baking-soda amount on the x-axis and average visibility rating (0–4) on the y-axis.",
    questions: [
      "How did the average rating change as the concentration increased?",
      "What color did the letters turn compared with the background? What does that color tell you?",
      "What did the water-only message look like? Why was it useful to include?",
      "Ratings depend on human judgment. Did shuffling the sheets help? Would another person give the same ratings?",
      "How could you compare the messages without opinions? (Think about your photos.)"
    ],
    extension: "Try other ‘inks,’ such as lemon juice, and compare their colors with the indicator, or test one concentration on different kinds of paper.",
    note: "Visibility ratings are judgments, so use the written scale every time and ask a second person to rate the sheets without knowing their labels. Colors can change as the paper dries, so rate every sheet at the same time after painting."
  },

  {
    id: "marker-chromatography",
    title: "Marker Color Detective",
    difficulty: "Easy",
    category: "Chemistry / Chromatography",
    themes: ["chemistry"],
    keywords: ["chromatography", "marker", "ink", "colors", "coffee filter", "separate", "detective", "black marker", "dye"],
    summary: "Separate black marker ink into hidden colors and compare different brands like a detective.",
    time: { active: "About 1.5 hours", waiting: "10 minutes per run, plus drying" },
    supplies: "3–4 washable black markers, coffee filters, clear cups, pencil, ruler",
    question: "How do different water-soluble black markers compare when their inks separate on paper?",
    investigating: "Many inks are mixtures of colored dyes. As water climbs up the paper, it carries each dye a different distance, so the colors spread apart. Separating one marker is a demonstration. In the experiment, you change only the marker and measure the number of color bands and how far each one travels.",
    materials: [
      "3 or 4 washable (water-soluble) black markers of different brands, labeled A, B, C, D",
      "White basket-style coffee filters (or chromatography paper) cut into 12 or more strips, 2.5 cm × 12 cm",
      "Pencil (not pen) and ruler",
      "4 clear cups taller than 10 cm",
      "Water",
      "4 pencils or craft sticks and tape to hang the strips",
      "Timer",
      "Paper towels"
    ],
    safety: [
      "Use only washable, water-soluble markers and plain water.",
      "Wipe spills and keep wet strips off clothes; marker dyes can stain."
    ],
    independent: "Marker brand or type (A, B, C, D)",
    dependent: "Number of visible color bands, and the distance each band travels from the start line (cm)",
    controlled: [
      "Paper type and strip size",
      "Starting dot size (about 3 mm) and position (on a line 2 cm from the bottom)",
      "Water depth (1 cm)",
      "Development time (10 minutes)",
      "Same cups and room"
    ],
    comparison: "No control group is needed; you are comparing markers. Decide your rule for what counts as a band before you start.",
    repeat: "Run at least 3 strips for each marker.",
    procedure: [
      "Draw a pencil line across each strip 2 cm from the bottom. Write the marker letter and trial number at the top in pencil.",
      "Make one ink dot in the middle of the line by touching the marker tip to the paper for 2 seconds. Aim for dots about 3 mm wide.",
      "Pour water into each cup to a depth of exactly 1 cm.",
      "Tape the top of a strip to a pencil and lay the pencil across a cup so the bottom of the strip just touches the water. The ink dot must stay above the water.",
      "Start the timer. Don't bump the cups while the water climbs.",
      "After 10 minutes, lift the strip out and immediately mark the highest point the water reached with pencil.",
      "Lay the strips flat on a paper towel to dry.",
      "Count the color bands. For each band, measure from the pencil start line to the middle of the band in cm. Also measure how far the water traveled.",
      "Repeat until each marker has 3 strips, then compare."
    ],
    tables: [
      {
        title: "Marker separations",
        cols: ["Marker & trial", "Number of bands", "Colors (bottom to top)", "Distance of each band (cm)", "Water distance (cm)"],
        rows: ["A – 1", "A – 2", "A – 3", "B – 1", "B – 2", "B – 3", "C – 1", "C – 2", "C – 3", "D – 1", "D – 2", "D – 3"]
      }
    ],
    graph: "Bar graph: marker on the x-axis and average number of bands on the y-axis. You can also draw each marker's strip to scale, showing where each colored band ended up.",
    questions: [
      "Which markers separated into the most colors? Did any show only one color?",
      "Did the same color appear in more than one marker? Did it travel the same distance each time?",
      "Were the 3 strips for each marker alike? What might cause differences?",
      "Some colors blur together. How did you decide what counted as a separate band?",
      "How could chromatography help a detective figure out which marker wrote a note?"
    ],
    extension: "Calculate each band's Rf value (band distance ÷ water distance). Then write a ‘mystery note’ with one marker and challenge a partner to identify it.",
    note: "Counting bands takes judgment when colors are faint or overlap. A clear rule (for example, a band must be at least 2 mm wide and a different color from its neighbors) makes counts more consistent. Permanent markers will not separate in water."
  },
  {
    id: "dancing-raisins",
    title: "Dancing Raisins",
    difficulty: "Easy",
    category: "Physics / Buoyancy",
    themes: ["water", "motion"],
    keywords: ["raisins", "dancing", "carbonation", "sparkling water", "soda", "bubbles", "buoyancy", "float", "sink"],
    summary: "Drop raisins into sparkling water and count how many times they rise and fall in fresh and flat water.",
    time: { active: "About 1 hour", waiting: "Flat water is poured 24 hours and 2 hours ahead" },
    supplies: "Plain sparkling water, raisins, clear plastic cups, stopwatch",
    question: "How does the amount of carbonation affect the number of raisin trips?",
    investigating: "A raisin is a little denser than water, so it sinks. In sparkling water, gas bubbles stick to its wrinkly surface and act like tiny floats; at the surface, bubbles pop and the raisin sinks again. Watching raisins dance is a demonstration. In the experiment, you change how flat the water is and count complete trips.",
    materials: [
      "3 bottles (1 L each) of plain, unflavored sparkling water, all the same brand",
      "Tap water",
      "1 small box of raisins",
      "12 identical clear plastic cups (about 300 mL)",
      "Graduated cylinder or measuring cup (mL)",
      "Stopwatch, and a phone to record video (very helpful)",
      "Paper towels to cover cups loosely",
      "Masking tape and a marker for labels"
    ],
    safety: [
      "Use plastic cups so nothing breaks.",
      "Treat raisins and drinks as lab materials. Do not eat or drink them.",
      "Wipe up spills right away."
    ],
    independent: "Carbonation level, set by how the water is prepared: freshly poured, partly flat (poured 2 hours earlier), fully flat (poured 24 hours earlier), and plain tap water",
    dependent: "Number of complete trips (a raisin rises to the surface and sinks back to the bottom) made by 5 raisins in 5 minutes",
    controlled: [
      "Liquid volume (250 mL)",
      "All liquids at room temperature",
      "Same cup shape",
      "5 raisins of about the same size in each cup",
      "Same brand of sparkling water",
      "Same observation time (5 minutes)"
    ],
    comparison: "The plain tap water cups are the control. They show what raisins do with no carbonation.",
    repeat: "Test 3 cups of each condition.",
    procedure: [
      "The day before, set all of the unopened bottles on the counter so they reach room temperature.",
      "24 hours before testing: open one bottle and pour 250 mL into each of 3 labeled cups (‘fully flat’). Cover them loosely with paper towels.",
      "2 hours before testing: open a second bottle and pour 3 more cups (‘partly flat’). Cover them loosely.",
      "Sort the raisins and choose ones about the same size. Pull apart any that are stuck together.",
      "At test time, pour 3 cups of room-temperature tap water. Pour each ‘fresh’ cup from the third bottle only right before you test it, and recap the bottle tightly between pours.",
      "Drop 5 raisins into a cup and start the stopwatch. Count one trip each time a raisin reaches the surface and then returns to the bottom. Record video so you can recount.",
      "Stop counting at 5 minutes and record the total trips for that cup.",
      "Test all 12 cups, then find the average number of trips for each condition."
    ],
    tables: [
      {
        title: "Raisin trips in 5 minutes",
        cols: ["Condition", "Cup 1 (trips)", "Cup 2 (trips)", "Cup 3 (trips)", "Average (trips)", "Observations"],
        rows: ["Fresh", "Partly flat (2 hr)", "Fully flat (24 hr)", "Tap water (control)"]
      }
    ],
    graph: "Bar graph: water condition on the x-axis and average number of trips on the y-axis.",
    questions: [
      "How did the number of trips compare across the four conditions?",
      "Did you notice a pattern during the 5 minutes, such as more movement at the start or later on?",
      "You did not measure the gas in each cup directly. How sure can you be about which cups had more? Why?",
      "Counting trips for 5 raisins at once is tricky. How did video help, and what counting errors could still happen?",
      "Why do bubbles lift a raisin, and why does it sink again at the surface?"
    ],
    extension: "Try other small objects, such as popcorn kernels or uncooked pasta pieces, or compare small and large raisins in fresh sparkling water.",
    note: "Carbonation is compared by how the water was prepared, not measured exactly. Warm liquid holds less gas, so keep every cup at room temperature."
  },

  {
    id: "walking-water-bridges",
    title: "Walking Water Rainbow",
    difficulty: "Easy",
    category: "Plant and Water Science / Capillary Action",
    themes: ["water", "plants"],
    keywords: ["walking water", "rainbow", "paper towel", "capillary action", "wicking", "colors", "plants"],
    summary: "Make colored water ‘walk’ between cups on paper-towel bridges and measure how bridge width changes how much water moves.",
    time: { active: "About 1 hour", waiting: "2 hours" },
    supplies: "Paper towels, clear cups, food coloring, scissors, measuring cup",
    question: "How does bridge width affect the rate of water transfer?",
    investigating: "Water can climb up and along paper fibers because water sticks to the fibers and to itself. This is called capillary action. Watching colors travel and mix is a demonstration. In the experiment, you change only the width of the paper-towel bridge and measure how much water reaches the empty cup in a set time.",
    materials: [
      "Paper towels from one roll",
      "18 identical clear plastic cups (about 300 mL / 10 oz)",
      "Water (about 2 L) and food coloring",
      "Ruler, pencil, and scissors",
      "Graduated cylinder or measuring cup marked in mL (or a kitchen scale; 1 g of water ≈ 1 mL)",
      "Timer",
      "Tray or towels to protect the table",
      "Masking tape and a marker"
    ],
    safety: [
      "Food coloring stains clothes and skin; protect the table.",
      "Wipe up spills right away."
    ],
    independent: "Width of the paper-towel bridge: 2 cm, 4 cm, and 6 cm",
    dependent: "Volume of water collected in the receiving cup after 2 hours (mL)",
    controlled: [
      "Strip length (25 cm) and paper type, cut in the same direction",
      "Cups touching side by side",
      "Starting water: 200 mL in the giving cup, 0 mL in the receiving cup",
      "Both ends of each strip touching the cup bottoms",
      "Food coloring (5 drops per cup)",
      "Same room and same time period"
    ],
    comparison: "No control group is needed; you compare widths. You can add one pair of cups with no bridge to check that water doesn't move without one.",
    repeat: "Set up 3 separate pairs of cups for each width (9 setups in all).",
    procedure: [
      "Cut paper-towel strips 25 cm long, all in the same direction on the sheet: 3 strips 2 cm wide, 3 strips 4 cm wide, and 3 strips 6 cm wide.",
      "Label 9 pairs of cups with the width and trial number. In each pair, mark one cup ‘giving’ and one ‘receiving.’",
      "Pour 200 mL of water into each giving cup and add 5 drops of food coloring. Leave the receiving cups empty.",
      "Set each pair side by side, touching.",
      "Start the timer. Bend each strip into an upside-down U and place it so one end touches the bottom of the giving cup and the other touches the bottom of the receiving cup. Place all 9 strips within 2 minutes.",
      "Don't move the cups. Check every 30 minutes and write what you see.",
      "After 2 hours, lift each strip out without squeezing it. Pour the water from each receiving cup into the graduated cylinder and record the volume.",
      "Find the average volume collected for each width, then divide by 2 to find the average rate in mL per hour."
    ],
    tables: [
      {
        title: "Water collected after 2 hours",
        cols: ["Bridge width", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)", "Rate (mL per hour)"],
        rows: ["2 cm", "4 cm", "6 cm"]
      }
    ],
    graph: "Bar graph or line graph: bridge width (cm) on the x-axis and average transfer rate (mL per hour) on the y-axis.",
    questions: [
      "How did the transfer rate change as the bridge got wider?",
      "Some water stays soaked in the paper towel instead of reaching the cup. How might that affect your results for wide and narrow strips?",
      "Did the water keep moving the whole time? What did you notice about the water levels in the two cups?",
      "Were your 3 setups for each width similar? What might explain any differences?",
      "Plants also move water upward. How is this model like a plant, and how is it different?"
    ],
    extension: "Keep the width the same and test different papers (paper towel, napkin, coffee filter), or set one empty cup between two colored cups to make a rainbow of mixed colors.",
    note: "This models capillary movement through narrow spaces; it does not recreate every process that moves water through a plant. Run a quick practice setup first: if very little water moves in 2 hours, choose a longer fixed time (such as 4 hours) and use it for every setup."
  },

  {
    id: "gummy-bear-salt",
    title: "Grow a Gummy Bear",
    difficulty: "Easy",
    category: "Chemistry / Water Movement in Gels",
    themes: ["chemistry", "water"],
    keywords: ["gummy bear", "candy", "gel", "gelatin", "salt", "water", "grow", "osmosis", "soak", "mass"],
    summary: "Soak gummy bears in water with different amounts of salt and measure how much their mass changes.",
    time: { active: "About 1 hour over 2 days", waiting: "18 hours of soaking" },
    supplies: "Gummy bears, salt, clear cups, kitchen scale",
    question: "How does salt concentration affect the mass of a gummy bear?",
    investigating: "A gummy bear is a gel: a mesh of gelatin holding sugar and a little water. In a liquid, water can move into the gel, and some sugar can dissolve out. Watching one bear swell is a demonstration. In the experiment, you change only the amount of salt in the soaking water and measure the percent change in mass.",
    materials: [
      "1 bag of gummy bears (36 bears of the same color, if possible)",
      "Table salt (about 3 tbsp)",
      "Water",
      "12 identical clear plastic cups and labels",
      "Graduated cylinder or measuring cup (mL)",
      "Kitchen scale (one that reads 0.1 g is best)",
      "Plastic spoon and paper towels",
      "Ruler with millimeters (optional)",
      "Plastic wrap or paper towels to cover the cups"
    ],
    safety: [
      "Do not eat the experiment candy or drink the liquids.",
      "Wash hands and wipe the tables when finished."
    ],
    independent: "Salt concentration: 0 g, 2 g, 5 g, and 10 g of salt in 100 mL of water",
    dependent: "Percent change in mass of the 3 bears in each cup after 18 hours",
    controlled: [
      "Bears from the same package (same color if possible)",
      "Liquid volume (100 mL) at room temperature",
      "Soaking time (18 hours)",
      "Same blotting method before weighing",
      "Cups covered and kept in the same place"
    ],
    comparison: "Plain water (0 g of salt) is the control.",
    repeat: "Use 3 cups for each concentration with 3 bears in each cup (12 cups in all). Each cup counts as one trial.",
    procedure: [
      "Label 12 cups: 0 g, 2 g, 5 g, and 10 g, three of each.",
      "Measure 100 mL of room-temperature water into each cup. Weigh the salt for each cup and stir until it dissolves.",
      "Choose 3 bears for each cup. Weigh the 3 bears together and record their starting mass. (Optional: measure each bear's length from head to foot in mm.)",
      "Drop the bears into their cup. Cover the cups and leave them in the same place for 18 hours (for example, 3 p.m. to 9 a.m.).",
      "Gently lift the bears out with a spoon; they may be soft and fragile.",
      "Blot the same way every time: lay the bears on a paper towel, touch another paper towel on top once, then move them to the scale.",
      "Weigh the 3 bears together and record the final mass. Write down their size, shape, and color.",
      "Calculate the percent change: (final mass − starting mass) ÷ starting mass × 100.",
      "Find the average percent change for each concentration."
    ],
    tables: [
      {
        title: "Gummy bear mass (3 bears per cup)",
        cols: ["Cup", "Starting mass (g)", "Final mass (g)", "Change (g)", "Percent change (%)", "Observations"],
        rows: ["0 g – 1", "0 g – 2", "0 g – 3", "2 g – 1", "2 g – 2", "2 g – 3", "5 g – 1", "5 g – 2", "5 g – 3", "10 g – 1", "10 g – 2", "10 g – 3"]
      },
      {
        title: "Averages",
        cols: ["Salt per 100 mL", "Average percent change (%)"],
        rows: ["0 g", "2 g", "5 g", "10 g"]
      }
    ],
    graph: "Line graph: salt concentration (g per 100 mL) on the x-axis and average percent change in mass (%) on the y-axis.",
    questions: [
      "How did the percent change in mass change as the salt concentration increased?",
      "Did the soaking water look or feel different afterward (color, cloudiness, stickiness)? What might have come out of the bears?",
      "Mass can change because water moves in and because sugar dissolves out. How does that make your results harder to explain?",
      "Soft bears are hard to blot the same way every time. How might that affect your data?",
      "A gummy bear is not a living cell. Which parts of your results might be similar to what happens in cells, and which might not?"
    ],
    extension: "Weigh the bears at 2, 6, and 18 hours to see how mass changes over time, or compare sugar water with salt water.",
    note: "Gummy candy is a gel, not a living cell, and both water movement and dissolving affect its mass. If bears fall apart in a cup, note it and leave that cup out of the averages rather than guessing."
  },

  {
    id: "ice-cream-salt",
    title: "Homemade Ice Cream Lab",
    difficulty: "Medium",
    category: "Thermal Science / Freezing",
    themes: ["heat"],
    keywords: ["ice cream", "salt", "ice", "freezing", "temperature", "melting", "cold", "bag", "shake"],
    summary: "Shake a bag of ice and salt around a smaller bag of ice-cream mix and track how the amount of salt changes the temperature.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Ice, salt, zip-top freezer bags, half-and-half, sugar, digital thermometer",
    question: "How does the amount of salt added to the ice affect cooling?",
    investigating: "Salt makes ice melt at a lower temperature, so an ice-and-salt mixture can get colder than plain ice. That can pull enough heat out of a cream mixture to freeze it. Making ice cream once is a demonstration. In the experiment, you change only the mass of salt in the ice and track the ice bath's temperature over time.",
    materials: [
      "Ice cubes (about 8 kg / 18 lb in all — 600 g per trial)",
      "Table salt or rock salt (about 750 g; one 26 oz container)",
      "Half-and-half (about 1.5 L) and sugar (12 tbsp); vanilla optional",
      "12 gallon-size and 24 quart-size zip-top freezer bags",
      "Kitchen scale (grams) and measuring cups",
      "Digital thermometer with a probe that reads below −10 °C (14 °F)",
      "Winter gloves or a thick towel",
      "Timer",
      "Tray and paper towels"
    ],
    safety: [
      "Hold the bag with gloves or a towel; it gets cold enough to hurt skin.",
      "Work over a tray. Salty water can leak and sting cuts.",
      "Experimental batches are lab materials, not snacks. Any tasting must be a separate activity with clean, food-safe supplies that follows classroom allergy rules."
    ],
    independent: "Mass of salt added to 600 g of ice: 0 g, 40 g, 80 g, and 120 g",
    dependent: "Ice-bath temperature (°C) every 2 minutes for 10 minutes; optional: the inner mixture's consistency (liquid, slushy, soft, or firm)",
    controlled: [
      "Ice mass (600 g), all from the same freezer",
      "Inner mixture: 120 mL of half-and-half + 1 tbsp sugar, straight from the refrigerator",
      "Same bag sizes",
      "Shaking method (about 1 shake per second, wrapped in a towel)",
      "Thermometer placed the same way for each reading",
      "Same room"
    ],
    comparison: "The 0 g bag (ice with no salt) is the control.",
    repeat: "Run at least 3 bags for each salt amount. Working in groups lets several bags run at the same time.",
    procedure: [
      "Make an inner bag: pour 120 mL of cold half-and-half and 1 tbsp of sugar into a quart bag, squeeze out the air, and seal it. Seal it inside a second quart bag.",
      "Weigh 600 g of ice into a gallon bag. Add this trial's salt, seal the bag, and turn it over 3 times to spread the salt.",
      "Open the gallon bag, set the inner bag in the middle of the ice, and seal it again.",
      "Open one corner, push the thermometer probe into the ice (not touching the inner bag), wait 20 seconds, and record the 0-minute temperature. Close the corner.",
      "Wrap the bag in a towel and shake it about once per second for 2 minutes. Read the temperature the same way and record it. Gently squeeze the inner bag and record its consistency.",
      "Repeat step 5 until you reach 10 minutes.",
      "Take out the inner bag, rinse the salt water off the outside, and set it aside as a lab sample to throw away. Pour the salty water down a sink with plenty of water.",
      "Repeat for each salt amount until each has 3 trials, mixing up the order. Average the temperatures at each time for each salt amount."
    ],
    tables: [
      {
        title: "Ice-bath temperature (°C) — copy this table for trials 1, 2, and 3",
        cols: ["Time (min)", "0 g salt", "40 g salt", "80 g salt", "120 g salt"],
        rows: ["0", "2", "4", "6", "8", "10"]
      },
      {
        title: "Inner mixture at 10 minutes",
        cols: ["Salt amount", "Trial 1 consistency", "Trial 2 consistency", "Trial 3 consistency", "Average lowest temperature (°C)"],
        rows: ["0 g", "40 g", "80 g", "120 g"]
      }
    ],
    graph: "Line graph: time (min) on the x-axis and average ice-bath temperature (°C) on the y-axis, with one line for each salt amount. Your y-axis may need to include temperatures below 0 °C.",
    questions: [
      "How did the temperature change over time for each salt amount?",
      "Compare the lowest temperatures reached. Describe any pattern as the salt increased.",
      "Did the inner mixtures' consistency match what the temperatures showed?",
      "A reading depends on where the probe sits in the ice. How might that have affected your data?",
      "Road crews spread salt on icy roads in winter. How does that connect to your results?"
    ],
    extension: "Keep the salt mass the same and compare table salt with rock salt, or compare salt with the same mass of sugar.",
    note: "Shaking by hand varies from person to person, so have the same person shake every bag or switch people in a planned way. Check bag seams before shaking, because a leak changes the ice bath."
  },

  {
    id: "straw-rocket-fins",
    title: "Straw Rocket Launch",
    difficulty: "Easy",
    category: "Physics / Aerodynamics",
    themes: ["motion"],
    keywords: ["straw rocket", "paper rocket", "rocket", "fins", "flight", "distance", "launch", "aerodynamics"],
    summary: "Build small paper rockets, launch them from a straw, and measure how fin size changes flight distance.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Paper, tape, pencil, drinking straws, protractor, tape measure",
    question: "How does fin size affect flight distance?",
    investigating: "Fins help a rocket fly straight by keeping its nose pointed forward, but they also add mass and drag. Launching one rocket is a demonstration. In the experiment, you build rockets that are the same except for fin size, launch them the same way, and measure how far each one flies.",
    materials: [
      "Printer paper and clear tape",
      "A pencil slightly thicker than your straw (to roll the rocket bodies on)",
      "Your own plastic drinking straw (one per person; never share)",
      "Ruler and scissors",
      "Protractor, plus a small box or stack of books to build a launch guide",
      "Tape measure (at least 5 m) and masking tape",
      "Sticky notes to mark landing spots",
      "A partner"
    ],
    safety: [
      "Use only soft paper rockets, with no pins, clips, or hard tips.",
      "Never aim at people or animals. Call ‘clear!’ and check the path before each launch.",
      "Use your own straw and do not share it."
    ],
    independent: "Fin size: right-triangle fins with two 2 cm, 3 cm, or 4 cm sides (small, medium, large)",
    dependent: "Horizontal flight distance (cm) from the launch line to where the rocket first touches the floor",
    controlled: [
      "Rocket body: same paper, 10 cm × 8 cm, rolled the same way",
      "Same number of fins (3), evenly spaced",
      "Launch angle (30°) and launch height",
      "Same person launching, with one short, strong puff",
      "Same indoor space with no fans"
    ],
    comparison: "No control group is required. You may add a rocket with no fins to see how fins change the flight.",
    repeat: "Launch each rocket at least 5 times, rotating between rockets. Breath-powered launches vary, so more trials help.",
    procedure: [
      "Cut a piece of paper 10 cm × 8 cm. Roll it tightly around the pencil to make a tube 10 cm long, and tape the seam.",
      "Fold the top 1 cm of the tube over and tape it closed to make the nose. Slide the tube off the pencil and check that it slides easily on and off your straw.",
      "Make 2 more bodies the same way. Label them S, M, and L.",
      "Cut 3 right-triangle fins for each rocket (2 cm sides for S, 3 cm for M, 4 cm for L) and tape them evenly around the bottom of each tube. If you have a scale that reads 0.1 g, weigh each rocket.",
      "Tape a launch line on the floor. Set up the launch guide so the straw rests at 30°, checked with a protractor, at the same height every time.",
      "Slide a rocket onto the straw. Check that the path is clear, then blow one short, strong puff.",
      "Your partner puts a sticky note where the rocket first touches the floor. Measure the horizontal distance from the launch line in centimeters.",
      "Rotate rockets (S, M, L, S, M, L…) until each has at least 5 launches. Find the averages."
    ],
    tables: [
      {
        title: "Flight distance",
        cols: ["Fin size", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Trial 4 (cm)", "Trial 5 (cm)", "Average (cm)"],
        rows: ["Small (2 cm)", "Medium (3 cm)", "Large (4 cm)"]
      }
    ],
    graph: "Bar graph: fin size on the x-axis and average flight distance (cm) on the y-axis. Mark the shortest and longest trial on each bar to show the spread.",
    questions: [
      "How did the average distance compare for the three fin sizes?",
      "How much did distances vary for the same rocket? Was that spread bigger or smaller than the differences between rockets?",
      "Breath power is hard to keep the same. How does that limit your conclusion?",
      "Did the rockets fly differently (straight, wobbling, curving)? How might fins explain that?",
      "Bigger fins also add mass. How could you test fin size without changing mass?"
    ],
    extension: "Build a more consistent launcher: seal a straw into the cap of an empty plastic bottle with modeling clay, lay the bottle on the floor, and drop the same book onto it from the same height for each launch. Compare its spread of distances with your breath launches.",
    note: "Breath-powered launches vary from puff to puff, so expect some spread in your data. That is why rotating the rockets and launching each one 5 or more times matters."
  },

  {
    id: "marble-coaster-loop",
    title: "Marble Roller Coaster",
    difficulty: "Hard",
    category: "Engineering / Energy and Motion",
    themes: ["engineering", "motion"],
    keywords: ["marble", "roller coaster", "loop", "energy", "height", "track", "pipe insulation", "potential energy", "kinetic energy"],
    summary: "Build a foam roller-coaster track with a loop and find the lowest starting height that sends a marble around it every time.",
    time: { active: "3–4 hours (including building)", waiting: "None" },
    supplies: "Foam pipe insulation, masking tape, marble, meter stick, catch tray",
    question: "What minimum starting height allows a marble to complete a particular loop reliably?",
    investigating: "A marble released higher up starts with more stored (potential) energy, which turns into motion as it rolls down. To stay on the track at the top of a loop, it has to be moving fast enough. Sending a marble through a loop once is a demonstration. In the experiment, you change only the release height and count how many of 5 tries complete the loop.",
    materials: [
      "2 pieces of foam pipe insulation, about 1.8 m (6 ft) each, sized for 3/4-inch pipe — an adult cuts them in half the long way to make 4 U-shaped tracks",
      "Masking tape (a full roll) and painter's tape for walls",
      "One glass marble (about 16 mm)",
      "Meter stick and a tape measure",
      "Supports: a wall or door (with permission), a tall cardboard box, chairs, or books",
      "A shoebox lid or tray to catch the marble",
      "An index card to use as a starting gate",
      "Marker"
    ],
    safety: [
      "An adult cuts the foam with a sharp knife or scissors.",
      "Use a catch tray so marbles don't roll underfoot, and pick up loose marbles right away. Keep marbles away from small children.",
      "Tape to walls only with painter's tape and permission."
    ],
    independent: "Release height (cm): the height of the bottom of the marble at the start, measured straight up from the bottom of the loop, in 10 cm steps",
    dependent: "Number of successful loop completions out of 5 tries at each height",
    controlled: [
      "Loop size (about 30 cm across) and shape",
      "Track pieces, joints, and supports, with no rebuilding between heights",
      "Same marble",
      "Release method (lift the gate; never push)",
      "Same catch tray position"
    ],
    comparison: "No control group is needed; you compare release heights. A success means the marble goes all the way around the loop without falling and reaches the catch tray.",
    repeat: "Make at least 5 releases at each height.",
    procedure: [
      "Decide what ‘reliable’ means before you test (for example, 5 out of 5 successes) and write it down.",
      "Tape track pieces end to end with smooth joints. Run a finger along each joint to make sure the marble won't bump.",
      "Make a loop about 30 cm across near the bottom of the track. Shift the exit slightly to one side so the track passes beside itself, and tape the loop firmly to its support so it cannot move. Measure and record the loop's diameter.",
      "Run the ramp up from the loop and tape it to the support. Place the catch tray at the end of the track.",
      "Mark starting heights on the ramp every 10 cm, measured straight up from the bottom of the loop. Start at the height of the top of the loop and work upward.",
      "Hold the index card across the track just below a mark, rest the marble against it, and lift the card straight up. Never push the marble.",
      "Record ✓ if the marble goes all the way around and reaches the tray, or ✗ if it falls or rolls back. Do 5 releases at each height.",
      "Check the track after each try. If tape comes loose, fix it and write a note.",
      "Keep going until all 5 tries succeed, then test the next 2 heights to see if the result holds. Optional: test heights 5 cm apart near the point where success became reliable."
    ],
    tables: [
      {
        title: "Track details",
        cols: ["Measurement", "Value"],
        rows: ["Loop diameter (cm)", "Height of loop top (cm)", "Marble diameter (mm)", "Total track length (cm)"]
      },
      {
        title: "Loop results (✓ = success, ✗ = miss)",
        cols: ["Release height (cm)", "Try 1", "Try 2", "Try 3", "Try 4", "Try 5", "Successes out of 5"],
        rows: ["", "", "", "", "", "", "", ""]
      }
    ],
    graph: "Bar graph: release height (cm) on the x-axis and number of successful loops (out of 5) on the y-axis.",
    questions: [
      "At what height did the marble first complete the loop? At what height did it complete the loop every time?",
      "Compare your minimum reliable height with the height of the top of the loop. How many times higher was it?",
      "Where along the track did the marble lose energy? What evidence did you see?",
      "How might the joints, the foam, and the supports have affected your results?",
      "If you made the loop bigger, how might the minimum height change? How would you test it?"
    ],
    extension: "Build a second loop of a different size and find its minimum reliable height, or add a hill after the loop.",
    note: "Friction, bumpy joints, and a track that bends all take energy from the marble, so your minimum height depends on how your track was built. Another group's track may give a different answer."
  },

  {
    id: "mini-hovercraft",
    title: "Mini Hovercraft",
    difficulty: "Medium",
    category: "Engineering / Air Pressure and Friction",
    themes: ["engineering", "motion"],
    keywords: ["hovercraft", "balloon", "air cushion", "friction", "glide", "air pressure", "engineering"],
    summary: "Build a balloon-powered hovercraft with swap-in air holes and test how the hole size changes how long it glides.",
    time: { active: "2–3 hours (including building)", waiting: "Glue drying (about 15 minutes)" },
    supplies: "Plastic lid, plastic bottle top, bottle caps, balloons, stopwatch",
    question: "How does the air-opening size affect how long the hovercraft glides?",
    investigating: "Air escaping from the balloon flows under the base and lifts it on a thin cushion of air, which greatly reduces friction with the table. Watching it float is a demonstration. In the experiment, you change only the size of the air opening using swap-in caps, launch the same way each time, and time how long it glides.",
    materials: [
      "A stiff, smooth plastic lid about 12–15 cm across, such as from a large food container (the base; rim facing down)",
      "The top of an empty plastic water bottle (the neck with its threads), cut off by an adult",
      "3 matching flat caps that screw onto that bottle — an adult drills a center hole in each: 3 mm, 5 mm, and 7 mm",
      "Hot glue (used only by an adult) or strong waterproof tape",
      "Several identical 12-inch round balloons and a balloon pump",
      "String and a ruler for measuring balloon size",
      "Kitchen scale (grams)",
      "A ruler for launching",
      "A smooth table or tile floor at least 2 m long",
      "Stopwatch"
    ],
    safety: [
      "An adult does all cutting, drilling, and hot gluing. Students do not cut or drill.",
      "Smooth or tape any rough plastic edges. Do not use CDs or other brittle discs, which can crack into sharp pieces.",
      "Use a pump and do not overinflate. Wear goggles in case a balloon pops."
    ],
    independent: "Air-opening diameter: 3 mm, 5 mm, and 7 mm (swap-in caps)",
    dependent: "Glide time (seconds), from the end of the push until the hovercraft stops moving",
    controlled: [
      "Same base and bottle neck",
      "Balloon type and inflation (50 cm around)",
      "Same surface, clean and dry",
      "Same push: a ruler slid 10 cm forward in about 1 second",
      "Total mass of the hovercraft with each cap (see step 3)"
    ],
    comparison: "No control group is required. You may also test a cap with no hole to see how the craft slides with no air cushion.",
    repeat: "Run at least 3 glides with each cap (5 is better), rotating between caps.",
    procedure: [
      "Adult step: cut a 1.5 cm hole in the center of the lid and smooth the edges. Glue the bottle neck over the hole, threads up, so no air leaks around it. Let it dry.",
      "Adult step: drill a 3 mm, 5 mm, and 7 mm hole in the center of three matching caps. Label each cap.",
      "Weigh the hovercraft with each cap screwed on. If the masses differ by more than 1 g, add small pieces of tape to the lighter setups until they match. Record the masses.",
      "Mark a start line on the surface and lay the ruler behind it.",
      "Screw on a cap. Pump up the balloon until a 50 cm string loop just fits around it, twist the neck to hold the air in, and stretch the balloon's mouth over the cap and bottle neck (a partner helps).",
      "Set the hovercraft against the ruler at the start line. Untwist the balloon and wait 2 seconds. Then slide the ruler forward 10 cm in about 1 second and stop it.",
      "Start the stopwatch when the ruler stops, and stop it when the hovercraft stops moving. If it reaches the edge of your test area first, record that time and write ‘reached edge.’",
      "Rotate caps until each has at least 3 trials. Find the average glide time for each opening."
    ],
    tables: [
      {
        title: "Glide time",
        cols: ["Opening size", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)", "Craft mass (g)", "Notes"],
        rows: ["3 mm", "5 mm", "7 mm"]
      }
    ],
    graph: "Bar graph: opening diameter (mm) on the x-axis and average glide time (s) on the y-axis.",
    questions: [
      "How did the glide time change as the opening got bigger?",
      "The opening controls both how strong the air cushion is and how long the balloon's air lasts. How might each affect glide time?",
      "Did the hovercraft glide straight or spin? How might that affect your measurements?",
      "Deciding exactly when the craft stops takes judgment. How could video help?",
      "What design change would you test next, and how would you keep it a fair test?"
    ],
    extension: "Keep the opening the same and test base size, or add equal coins taped evenly around the edge to test mass.",
    note: "Hand pushes and balloon inflation are never perfectly equal, so expect some spread in your times. If the craft hits an edge or wall, note that trial instead of guessing how long it would have glided."
  },

  {
    id: "crayon-water-resistance",
    title: "Water-Repellent Coating Challenge",
    difficulty: "Easy",
    category: "Materials Science",
    themes: ["materials", "water"],
    keywords: ["waterproof", "water resistant", "water repellent", "crayon", "wax", "coating", "paper", "soak", "drop"],
    summary: "Rub crayon wax onto paper in different numbers of coats and time how long a water drop takes to soak through.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Printer paper, one crayon, clear cups, dropper, food coloring, stopwatch",
    question: "How does the amount of crayon wax applied to paper affect the time water takes to soak through?",
    investigating: "Paper soaks up water through tiny spaces between its fibers. Wax repels water and can cover or fill some of those spaces. Dripping water on waxy paper is a demonstration. In the experiment, you change only the number of crayon coats and time how long a standard drop takes to show through on the back. This is a water-resistance investigation, not a test of whether paper becomes completely waterproof.",
    materials: [
      "White printer paper from one pack, cut into 8 cm × 8 cm squares (12 or more)",
      "One light-colored wax crayon (white or yellow), used for every square",
      "Ruler and pencil",
      "A clear plastic cup to hold each square up so you can see its underside",
      "Tape",
      "Dropper or a 1 mL medicine syringe (no needle)",
      "Water with 1 drop of blue food coloring per 50 mL (so damp spots are easy to see)",
      "Stopwatch",
      "Flashlight (optional) and paper towels"
    ],
    safety: [
      "Do not melt crayons or use any heat.",
      "Food coloring stains; protect the table and clothes."
    ],
    independent: "Number of crayon coats on a 4 cm × 4 cm area: 0, 2, 4, and 8 coats",
    dependent: "Time (seconds) until a damp spot appears on the underside, up to a maximum of 10 minutes",
    controlled: [
      "Paper type and square size",
      "Same crayon and coated area (4 cm × 4 cm)",
      "How a coat is applied: full coverage, firm even pressure, strokes in one direction, switching direction each coat",
      "Drop volume (0.2 mL) and drop height (about 1 cm)",
      "Same water and room"
    ],
    comparison: "The uncoated (0 coats) squares are the control.",
    repeat: "Test at least 3 squares for each number of coats.",
    procedure: [
      "Draw a 4 cm × 4 cm box in the center of each paper square. In a corner, write the number of coats and the trial number in pencil.",
      "Color the box so it is completely covered once; that is one coat. Use firm, even pressure with strokes in one direction. Switch direction for each new coat (side to side, then up and down). Leave 3 squares uncoated.",
      "Tape a square flat over the mouth of the clear cup, coated side up.",
      "From about 1 cm above, place 0.2 mL of blue water in the center of the box and start the stopwatch.",
      "Watch the underside through the side of the cup (a flashlight helps). Stop the watch the moment a blue or damp spot appears underneath.",
      "If nothing shows after 10 minutes, record ‘600+ s’ and stop.",
      "Test every square once, rotating between coat numbers, until each has at least 3 trials.",
      "Find the average time for each number of coats. Count ‘600+’ as 600 and mark it in your table."
    ],
    tables: [
      {
        title: "Time to soak through",
        cols: ["Coats", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)", "Drop shape and spreading"],
        rows: ["0 (uncoated)", "2", "4", "8"]
      }
    ],
    graph: "Line graph: number of coats on the x-axis and average soak-through time (s) on the y-axis. Mark any ‘600+’ results with an upward arrow.",
    questions: [
      "How did the soak-through time change as the number of coats increased?",
      "How did the drop's shape look on each kind of square? What might that tell you?",
      "Counting coats does not measure exactly how much wax is on the paper. How could differences in pressure affect your results?",
      "Deciding when a damp spot first ‘appears’ takes judgment. How did you keep that consistent?",
      "Would you call any of your squares waterproof? Why is ‘water-resistant’ a more careful word?"
    ],
    extension: "Compare other coatings applied the same way, such as a glue stick or a candle rubbed on the paper (never lit), or test different paper types with 4 coats.",
    note: "Coated paper may hold water off for a while, but that does not prove it is completely waterproof. Because pressure varies, the same person should coat every square."
  },

  {
    id: "crater-drop-height",
    title: "Crater Creator",
    difficulty: "Medium",
    category: "Earth and Space Science / Impact Modeling",
    themes: ["earth"],
    keywords: ["crater", "impact", "meteorite", "moon", "space", "sand", "drop height", "diameter"],
    summary: "Drop a ball into a tray of fine sand from different heights and measure the craters it makes.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Play sand, deep baking pan, golf ball, meter stick, ruler",
    question: "How does drop height affect crater diameter?",
    investigating: "Impact craters form when a fast-moving object strikes a surface. In this model, a ball dropped from higher up is moving faster when it hits the sand. Dropping one ball is a demonstration. In the experiment, you change only the drop height and measure the crater's diameter.",
    materials: [
      "Fine, washed play sand (about 5 kg / 10 lb)",
      "A deep baking pan or plastic tub, at least 23 cm × 33 cm (9 × 13 in) and 6 cm deep",
      "One golf ball (or another heavy ball about 4 cm across)",
      "Meter stick and a 30 cm ruler",
      "A long, straight piece of stiff cardboard for leveling",
      "A fork for loosening the sand",
      "Safety goggles",
      "Newspaper or a larger tray under the pan"
    ],
    safety: [
      "Wear goggles. Drop the ball gently from no higher than 1 m, and keep other people back from the tray.",
      "Pour and smooth the sand slowly to avoid dust. Use washed play sand, not flour or powders.",
      "Sweep up spilled sand so no one slips."
    ],
    independent: "Drop height: 25 cm, 50 cm, 75 cm, and 100 cm, measured from the sand surface to the bottom of the ball",
    dependent: "Crater diameter (cm): the average of two rim-to-rim measurements taken at right angles",
    controlled: [
      "Same ball",
      "Same sand, sand depth (5 cm), and tray",
      "Same loosening and leveling steps before every drop",
      "Drop spot (the center of the tray)",
      "Release method (let go without pushing or spinning)"
    ],
    comparison: "No control group is required; you compare drop heights.",
    repeat: "Make at least 3 drops at each height, re-leveling the sand each time.",
    procedure: [
      "Fill the pan with sand about 5 cm deep and set it on newspaper on the floor or a low table.",
      "Before every drop, loosen the sand by stirring it with a fork, then drag the straight edge across the top of the pan to make it flat.",
      "Hold the meter stick upright beside the center of the pan. Hold the ball so its bottom is at the drop height.",
      "Let go without pushing. Lift the ball out carefully with your fingertips, touching the sand as little as possible.",
      "Lay the ruler across the top of the pan (not touching the sand) and measure the crater from rim to rim. Measure again at a right angle to the first.",
      "Average the two measurements and record it. Note any sand thrown out of the crater (ejecta) or streaks (rays).",
      "Loosen and level the sand again, then drop again. Rotate heights until each has at least 3 drops.",
      "Find the average crater diameter for each height."
    ],
    tables: [
      {
        title: "Crater diameter",
        cols: ["Drop height & trial", "Diameter 1 (cm)", "Diameter 2 (cm)", "Average diameter (cm)", "Notes"],
        rows: ["25 cm – 1", "25 cm – 2", "25 cm – 3", "50 cm – 1", "50 cm – 2", "50 cm – 3", "75 cm – 1", "75 cm – 2", "75 cm – 3", "100 cm – 1", "100 cm – 2", "100 cm – 3"]
      },
      {
        title: "Averages",
        cols: ["Drop height", "Average crater diameter (cm)"],
        rows: ["25 cm", "50 cm", "75 cm", "100 cm"]
      }
    ],
    graph: "Line graph: drop height (cm) on the x-axis and average crater diameter (cm) on the y-axis.",
    questions: [
      "How did the crater diameter change as the drop height increased? Did it grow by the same amount each time?",
      "A crater's rim is not always sharp. How did you decide where to measure?",
      "Why did you loosen and level the sand before every drop? What might happen if you skipped that?",
      "Besides diameter, what other differences did you notice between craters (depth, ejecta, rays)?",
      "How is this model like a real impact crater on the Moon, and how is it different?"
    ],
    extension: "Keep the height the same and compare balls of the same size but different masses, or measure crater depth with a toothpick and ruler.",
    note: "This is a simplified model. Real objects from space hit at far higher speeds and release much more energy, so real craters form differently from a ball landing in sand."
  },

  {
    id: "magnetic-maze",
    title: "Magnetic Maze Challenge",
    difficulty: "Medium",
    category: "Physics / Magnetism",
    themes: ["electricity"],
    keywords: ["magnet", "magnetic", "maze", "paper clip", "magnetism", "cardboard", "distance", "force"],
    summary: "Guide a paper clip through a maze with a magnet underneath, then add cardboard layers to find when the magnet can no longer move it reliably.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Large classroom magnet, steel paper clip, cardboard pieces, books, stopwatch",
    question: "How does the thickness of a nonmagnetic barrier affect the magnet's ability to move the paper clip?",
    investigating: "A magnet pulls on steel, and the pull gets weaker as the distance grows. Cardboard is not magnetic, so adding layers mainly moves the magnet farther from the clip; it does not ‘block’ magnetism. Steering a clip once is a demonstration. In the experiment, you change only the number of cardboard layers and test whether the clip can still be guided through the maze.",
    materials: [
      "One large classroom bar magnet or ceramic block magnet (not small, high-powered magnets)",
      "One standard steel paper clip (uncoated, about 3 cm long)",
      "8 identical pieces of corrugated cardboard, about 25 cm × 25 cm, cut from the same box",
      "A sheet of paper with the maze path drawn on it",
      "Two equal stacks of books to hold the board up",
      "Ruler with millimeters",
      "Stopwatch",
      "Tape and marker"
    ],
    safety: [
      "Keep the magnet away from phones, Chromebooks, and cards.",
      "Do not use small high-powered magnets; they can pinch skin and are dangerous if swallowed.",
      "Keep fingers clear when the magnet is near steel objects."
    ],
    independent: "Number of identical cardboard layers between the magnet and the clip: 1 to 8 (also record the total thickness in mm)",
    dependent: "Whether the clip completes the maze within 60 seconds (success or fail), and the greatest thickness at which every trial succeeds",
    controlled: [
      "Same magnet, held the same way with the same end up",
      "Same paper clip and maze path",
      "Magnet kept touching the underside of the board",
      "Moving speed (slow and steady) and time limit (60 seconds)",
      "Same person guiding the magnet"
    ],
    comparison: "One layer (just the maze board) is the starting condition. Each thicker barrier is compared with it.",
    repeat: "Run 3 trials at each thickness.",
    procedure: [
      "Draw a maze path on paper: a lane 2 cm wide with 3 turns, about 40 cm long, marked START and FINISH. Tape it to one cardboard piece.",
      "Stack all 8 cardboard pieces, measure the stack's thickness in mm, and divide by 8 to find the thickness of one layer.",
      "Lay the maze board across the two book stacks so you can reach underneath. The maze board is layer 1.",
      "Write your rules for success before testing: the clip must reach FINISH within 60 seconds without leaving the lane or being touched.",
      "Set the clip on START. Hold the magnet against the underside of the board below it.",
      "Start the stopwatch and slowly guide the clip along the lane. Record ✓ or ✗ and the time.",
      "Do 3 trials. Then tape one more cardboard layer under the maze board and repeat.",
      "Keep adding layers until all 3 trials fail or you have tested all 8 layers. Record the greatest thickness where all 3 trials succeeded."
    ],
    tables: [
      {
        title: "Maze results",
        cols: ["Layers", "Total thickness (mm)", "Trial 1 (✓/✗, s)", "Trial 2 (✓/✗, s)", "Trial 3 (✓/✗, s)", "Successes out of 3"],
        rows: ["1", "2", "3", "4", "5", "6", "7", "8"]
      }
    ],
    graph: "Bar graph: barrier thickness (mm) on the x-axis and number of successes (out of 3) on the y-axis.",
    questions: [
      "At what thickness did the clip first have trouble following the magnet? What did the clip do?",
      "What was the greatest thickness where every trial succeeded?",
      "Cardboard is not magnetic. Why did adding layers change your results?",
      "Moving speed and the way you hold the magnet can vary. How might that affect trials near the limit?",
      "How could you test whether the barrier's material matters, not just its thickness?"
    ],
    extension: "Replace the cardboard with equal thicknesses of other nonmagnetic materials, such as plastic or wood, or compare two different magnets.",
    note: "Near the limit, success depends partly on how carefully the magnet is moved, so the ‘greatest reliable thickness’ involves some judgment. That is why the rules for success are written down before testing."
  },

  /* ===== Projects 57–75 (added 2026-10-29) ===== */

  {
    id: "bath-bomb-fizz",
    title: "Fizzing Bath Bomb Lab",
    difficulty: "Medium",
    category: "Chemistry / Chemical Reactions",
    themes: ["chemistry", "heat"],
    keywords: ["bath bomb", "fizz", "fizzing", "tablet", "baking soda", "citric acid", "temperature", "reaction rate", "dissolve", "carbon dioxide", "bubbles"],
    summary: "Press small fizzing tablets from baking soda and citric acid, then time how long identical tablets fizz in cool, room-temperature, and warm water.",
    time: { active: "About 1 hour to make tablets + 1 hour to test", waiting: "24 hours for the tablets to dry" },
    supplies: "Baking soda, citric acid, cornstarch, spray bottle, ice-cube tray, thermometer, clear cups, stopwatch",
    question: "How does water temperature affect how long an identical tablet fizzes?",
    investigating: "When baking soda and citric acid are dry, they do not react. Once they dissolve in water, they react and give off carbon dioxide gas, which makes the bubbles. Two things happen at once: the tablet has to dissolve, and the dissolved chemicals have to react. Water temperature can affect both. Watching a tablet fizz is the demonstration. In the experiment, you change only the water temperature and time how long identical tablets keep bubbling.",
    materials: [
      "Baking soda (sodium bicarbonate), about 200 g",
      "Citric acid powder (sold with canning supplies), about 100 g",
      "Cornstarch, about 50 g",
      "Small spray bottle of water",
      "Kitchen scale that measures in grams (0.1 g is best)",
      "Large mixing bowl and a spoon",
      "Silicone ice-cube tray, or a 1-tablespoon measuring spoon for packing",
      "Wax paper and a tray for drying",
      "9 identical clear cups (about 400 mL each)",
      "Graduated cylinder or measuring cup (mL)",
      "Ice, room-temperature tap water, and warm tap water (no hotter than 40 °C)",
      "Thermometer (°C)",
      "Stopwatch, and a phone to record video (helpful)",
      "Dust mask (optional, for mixing), goggles for everyone",
      "Masking tape and marker for labels"
    ],
    safety: [
      "Wear goggles while mixing and testing. Citric acid stings if it gets in your eyes; rinse with water and tell an adult.",
      "Pour and stir the powders slowly so they do not puff into the air. Do not blow on or sniff the powders.",
      "Use warm tap water only, never boiling or stove-heated water.",
      "These tablets are experiment materials, not food and not bath or skin products. Do not taste them or use them in a bath."
    ],
    independent: "Starting water temperature: cool (about 10 °C), room temperature (about 22 °C), and warm (about 40 °C)",
    dependent: "Fizzing time (s): from the moment the tablet touches the water until no new bubbles rise from the tablet for 5 seconds in a row",
    controlled: [
      "Tablets from one batch, made the same way and the same age",
      "Tablet mass (each within 1 g of the others)",
      "Water volume (250 mL) and cup type",
      "Tablet dropped in the same way, not stirred",
      "Same 5-second rule for deciding when bubbling has stopped",
      "Same observer and same lighting"
    ],
    comparison: "Room-temperature water is the reference. Compare the cool and warm water results with it.",
    repeat: "Test 3 tablets at each temperature (9 tablets total). Make a few extra tablets in case some crumble.",
    procedure: [
      "Make the tablets (classroom recipe): with goggles on, weigh 200 g baking soda, 100 g citric acid, and 50 g cornstarch into the dry bowl. Stir gently for 1 minute until evenly mixed. Do not add any fragrance, oil, or color.",
      "Spray the mixture lightly with water, 1–2 sprays at a time, stirring after each spray. Stop when a pinch holds its shape when you squeeze it, like damp sand. If it starts to fizz, you added too much water; stir quickly and stop spraying.",
      "Pack the mixture firmly into the ice-cube tray compartments (or pack a level tablespoon, press it hard, and tap it out onto wax paper). Make at least 12 tablets.",
      "Let the tablets dry for 24 hours in a dry place. Then weigh each one, write its mass in pencil on the wax paper beside it, and choose 9 tablets that are within 1 g of each other.",
      "Prepare the water: cool water (tap water with ice, ice removed before testing), room-temperature water, and warm tap water. Pour 250 mL into a labeled cup and measure its temperature right before each trial.",
      "Gently drop one tablet into the center of the cup and start the stopwatch the moment it touches the water. Do not stir or touch the cup.",
      "Watch the tablet. When no new bubbles rise from it for 5 seconds in a row, stop the stopwatch and subtract 5 seconds. Record the fizzing time and the water temperature at the end.",
      "Use fresh water and a fresh cup for each trial. Test in a mixed order (cool, warm, room, warm, room, cool…) so that tablet age or room changes do not all fall on one group.",
      "Find the average fizzing time for each temperature."
    ],
    tables: [
      {
        title: "Fizzing times",
        cols: ["Water & trial", "Tablet mass (g)", "Start temp (°C)", "End temp (°C)", "Fizzing time (s)"],
        rows: ["Cool – trial 1", "Cool – trial 2", "Cool – trial 3", "Room – trial 1", "Room – trial 2", "Room – trial 3", "Warm – trial 1", "Warm – trial 2", "Warm – trial 3"]
      },
      {
        title: "Averages",
        cols: ["Water", "Average start temp (°C)", "Average fizzing time (s)"],
        rows: ["Cool", "Room", "Warm"]
      }
    ],
    graph: "Scatter plot or line graph: average starting water temperature (°C) on the x-axis and average fizzing time (s) on the y-axis. You can also plot all 9 trials as separate points.",
    questions: [
      "How did the average fizzing time compare across the three temperatures?",
      "How much did the 3 trials at the same temperature differ? Were the differences between temperatures larger than that?",
      "Did the water temperature change during a trial? Could that have affected the results?",
      "Your measurement includes both dissolving and reacting. Which part do you think temperature affected more, and how could you design a test to find out?",
      "Deciding when bubbling ‘stops’ takes judgment. How did the 5-second rule help? What could still make it uncertain?"
    ],
    extension: "Keep the water at room temperature and test tablet size instead (packed half-tablespoon vs. full tablespoon), or crush a tablet to see how breaking it into small pieces changes the fizzing time.",
    note: "Home-made tablets are never perfectly identical; some are packed tighter or are slightly damper than others. Weighing them and using several tablets per temperature helps. If your tablets crumble, pack them harder or spray a little more water next time."
  },

  {
    id: "static-butterfly",
    title: "Static Electricity Butterfly",
    difficulty: "Easy",
    category: "Electrical / Static Electricity",
    themes: ["electricity"],
    keywords: ["static", "static electricity", "balloon", "charge", "butterfly", "tissue paper", "electric charge", "attract", "humidity"],
    summary: "Make tissue-paper butterfly wings flap up toward a charged balloon, then measure how high the wing lifts at different distances.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Tissue paper, cardboard, round balloons, wool cloth, two rulers, tape",
    question: "How does the distance from a charged balloon affect how high a tissue-paper wing lifts?",
    investigating: "Rubbing a balloon with wool moves tiny electric charges onto the balloon. A charged balloon can pull on light, uncharged objects like tissue paper. Making the wings flutter is the demonstration. In the experiment, you change only how far the balloon is held above the wing and measure how high the wing tip rises.",
    materials: [
      "1 piece of stiff cardboard, about 30 cm × 30 cm (the ‘board’)",
      "Colored tissue paper (1 sheet is plenty)",
      "Construction paper or cardstock for the butterfly body",
      "2 round latex-free balloons, same size and brand (one stays uncharged)",
      "Wool cloth, wool sock, or wool scarf",
      "2 rulers with centimeters (one taped standing up as a height guide)",
      "A small box or block to tape the upright ruler to",
      "Clear tape and scissors",
      "Phone camera (helpful for reading the wing height)",
      "Weather app or hygrometer for humidity (optional)"
    ],
    safety: [
      "If anyone is allergic to latex, use latex-free balloons.",
      "Do not over-inflate the balloon. If one pops, pick up every piece right away; balloon pieces are a choking hazard.",
      "Rub the balloon on the wool cloth, not on another person.",
      "Keep balloons and charged objects away from Chromebook screens and phones."
    ],
    independent: "Distance from the board to the bottom of the balloon: 3, 5, 7, and 9 cm",
    dependent: "Highest wing-tip height above the board (cm) while the balloon is held in place for 5 seconds",
    controlled: [
      "Same tissue wing size (8 cm × 5 cm) and the same tape attachment",
      "Same balloon, inflated to the same size",
      "Same charging: 10 strokes in one direction on the same wool cloth",
      "Balloon held directly above the wing tip for 5 seconds",
      "Same room and same time of day (humidity matters)"
    ],
    comparison: "An uncharged balloon held at 3 cm is the control. It shows whether the wing moves just from air currents or your hand.",
    repeat: "Do 3 trials at each distance, recharging the balloon before every trial.",
    procedure: [
      "Cut a butterfly body about 8 cm long from cardstock and tape it flat in the center of the board.",
      "Cut two tissue wings, each 8 cm × 5 cm. Tape only the short inner edge of each wing to the body with a 1 cm strip of tape, so the rest of the wing can lift freely. Lay the wings flat.",
      "Tape one ruler standing straight up on the block beside the right wing tip. Mark lines at 3, 5, 7, and 9 cm with tape flags. This is your positioning guide.",
      "Inflate both balloons to the same size (measure around the middle with string). Label one ‘uncharged’ and keep it away from the cloth.",
      "Control: hold the uncharged balloon with its bottom level with the 3 cm flag, directly over the wing tip, for 5 seconds. Record the wing-tip height (0 cm if it does not lift).",
      "Charge the other balloon by rubbing it 10 times in one direction on the wool cloth.",
      "Within 3 seconds, hold the balloon with its bottom level with the 3 cm flag, directly over the wing tip, for 5 seconds. A partner reads the highest wing-tip height on the upright ruler (or takes a photo from the side). If the wing touches the balloon, record ‘touched.’",
      "Move the balloon away, let the wing settle, and recharge with 10 new strokes before the next trial.",
      "Repeat for 5, 7, and 9 cm, 3 trials each, in a mixed order. Write the humidity at the start and end if you can."
    ],
    tables: [
      {
        title: "Wing-tip height",
        cols: ["Balloon distance (cm)", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)"],
        rows: ["Uncharged at 3", "3", "5", "7", "9"]
      },
      {
        title: "Conditions",
        cols: ["Item", "Value"],
        rows: ["Humidity at start (%)", "Humidity at end (%)", "Balloon circumference (cm)"]
      }
    ],
    graph: "Line graph: balloon distance (cm) on the x-axis and average wing-tip height (cm) on the y-axis. Show the uncharged balloon as a separate point or a dashed line.",
    questions: [
      "What happened to the wing with the uncharged balloon? What does that tell you about your other results?",
      "How did the average wing-tip height change as the balloon distance changed?",
      "Was there a distance where the wing stopped lifting at all?",
      "Did later trials seem weaker than earlier ones? How might charge leaking away during a trial affect your data?",
      "Static experiments often work differently on humid days. How could you test whether humidity mattered?"
    ],
    extension: "Keep the distance the same and change the number of rubbing strokes (5, 10, 20), or compare wings made of tissue paper, printer paper, and aluminum foil of the same size.",
    note: "Charge slowly leaks off the balloon into the air, especially on humid days, so results can change from one day to the next. Hands, sleeves, and drafts can also move the wing. Record the humidity and compare results collected on the same day."
  },

  {
    id: "balloon-in-bottle",
    title: "Balloon in a Bottle",
    difficulty: "Easy",
    category: "Physics / Air Pressure",
    themes: ["motion", "materials"],
    keywords: ["balloon", "bottle", "air pressure", "vent", "hole", "pump", "inflate", "air takes up space"],
    summary: "Try to inflate a balloon inside a plastic bottle, then measure how the size of an air vent in the bottle changes how big the balloon gets.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Clear plastic bottle, balloons, small hand balloon pump, tape, hole punch, ruler",
    question: "How does the size of a bottle's air vent affect balloon inflation using the same number of pump strokes?",
    investigating: "A ‘closed’ bottle is not empty; it is full of air. When a balloon inside it starts to grow, that air has to go somewhere. With no way out, the trapped air is squeezed and pushes back on the balloon. Struggling to inflate the balloon is the demonstration. In the experiment, you change only the size of the vent opening and measure how wide the balloon gets after the same number of pump strokes.",
    materials: [
      "1 clear, smooth-sided plastic bottle, 1 to 2 liters (use this same bottle for every trial)",
      "6 identical round balloons (one is used at a time; extras are spares)",
      "1 small hand balloon pump (the kind sold for party balloons)",
      "Strong clear packing tape or duct tape",
      "Single-hole paper punch (about 6 mm) and a pushpin",
      "Ruler with centimeters and a paper strip (to make width marks on the bottle)",
      "Permanent marker",
      "Sandpaper or an emery board (for the adult)"
    ],
    safety: [
      "An adult makes the vent hole in the bottle and smooths the edges so there are no sharp points.",
      "Use only the hand pump and gentle strokes. Do not use compressed air, an electric pump, or force extra air in.",
      "Stop pumping if the balloon presses against the bottle walls or the pump becomes hard to push.",
      "Use latex-free balloons if anyone is allergic. Pick up any popped balloon pieces right away."
    ],
    independent: "Vent opening size: closed (solid tape), pinhole (about 1 mm), small (about 6 mm), and fully open (about 12 mm)",
    dependent: "Balloon width (cm) inside the bottle after 3 full pump strokes",
    controlled: [
      "Same bottle, balloon type, and pump",
      "Same number of pump strokes (3) and full, steady strokes",
      "Balloon pre-stretched the same way and fully emptied before each trial",
      "Same starting position: balloon pushed inside, its mouth stretched over the bottle opening",
      "Width measured at the widest part, at eye level"
    ],
    comparison: "The closed vent is the control. Every open vent size is compared with it.",
    repeat: "Do 3 trials for each vent size.",
    procedure: [
      "Adult step: make one round hole about 12 mm across in the side of the bottle, about 4 cm above the bottom. Smooth the edges with sandpaper.",
      "Make vent covers from pieces of tape, each 4 cm × 4 cm: one solid (closed), one with a pushpin hole (pinhole), and one with a hole-punch hole (small). ‘Fully open’ means no tape.",
      "Tape a paper ruler strip, or draw marks every 1 cm, across the outside of the bottle at its widest part so you can read the balloon width.",
      "Pre-stretch a balloon by pulling it gently 5 times. Push the balloon into the bottle and stretch its mouth back over the bottle opening.",
      "Put the solid tape cover over the vent and press it flat so it seals.",
      "Fit the pump nozzle into the balloon's mouth. Give exactly 3 full, steady strokes. Hold the nozzle in place so no air escapes.",
      "Read the balloon's widest width against the marks (eye level with the bottle) and record it.",
      "Remove the pump, let all the air out of the balloon, and replace the cover with the next vent size.",
      "Test all 4 vent sizes, then repeat the whole set 2 more times so each size has 3 trials. Try a pretest first: if 3 strokes makes the balloon touch the bottle walls with the vent fully open, use 2 strokes for every trial instead."
    ],
    tables: [
      {
        title: "Balloon width after 3 strokes",
        cols: ["Vent size", "Opening (mm)", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)"],
        rows: ["Closed", "Pinhole", "Small", "Fully open"]
      }
    ],
    graph: "Bar graph: vent size (closed, pinhole, small, fully open) on the x-axis and average balloon width (cm) on the y-axis.",
    questions: [
      "How did the balloon width with a closed vent compare with the open vents?",
      "Did the pinhole behave more like the closed vent or more like the fully open vent? What might explain that?",
      "Hold your hand near the vent while pumping. What did you feel, and what does it tell you about the air inside?",
      "Pump strokes are never exactly the same. How might that have affected your trials?",
      "Why might measuring width give a different picture than measuring the balloon's volume?"
    ],
    extension: "Keep the vent fully open and test the number of pump strokes (1 to 4), or try the same vent sizes with a larger bottle.",
    note: "A tape cover may not seal perfectly, so a little air can leak even in the ‘closed’ test. The balloon also gets harder to stretch as it grows, which affects every trial."
  },

  {
    id: "cartesian-diver",
    title: "Cartesian Diver Challenge",
    difficulty: "Medium",
    category: "Physics / Buoyancy and Pressure",
    themes: ["water", "motion"],
    keywords: ["cartesian diver", "diver", "buoyancy", "density", "pressure", "pipette", "dropper", "float", "sink", "ballast", "squeeze"],
    summary: "Build a dropper diver that sinks when you squeeze the bottle and rises when you let go, then time how fast it rises with different amounts of ballast.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Plastic transfer pipettes, 1 L plastic bottle with cap, thin copper wire, scale, stopwatch",
    question: "How does the diver's attached ballast affect its rise time?",
    investigating: "The diver floats because of the bubble of air trapped inside it. Squeezing the bottle pushes on the water, which squeezes that air bubble into a smaller space. The diver's average density goes up and it sinks. Making the diver sink is the demonstration. In the experiment, you change only the amount of ballast (wire) on the diver and time how long it takes to rise between two marks.",
    materials: [
      "3 plastic transfer pipettes (droppers), about 3 mL size",
      "1 clear 1-liter plastic bottle with a screw cap, labels removed",
      "Thin bare copper wire (about 0.5 mm thick), about 1 m",
      "Scale that measures to 0.01 g if available (or measure wire by length)",
      "Scissors and wire cutters",
      "Permanent marker and masking tape",
      "Tall glass or jar of water for testing the diver",
      "Water at room temperature, thermometer",
      "Stopwatch, and a phone camera (slow-motion video is very helpful)"
    ],
    safety: [
      "Use a plastic bottle only, never glass, and squeeze with gentle hand pressure.",
      "Cut wire ends carefully and bend them flat so they cannot poke anyone.",
      "Wipe up spilled water right away."
    ],
    independent: "Ballast on the diver: 4 levels of copper wire wrapped tightly around the stem (for example 10, 15, 20, and 25 cm of wire; record the mass in g)",
    dependent: "Rise time (s) for the diver's top to travel from the lower line to the upper line after the squeeze is released",
    controlled: [
      "Same pipette and the same trapped air (bulb filled to the same marked line)",
      "Same bottle, filled to the top, with the cap tight",
      "Water temperature (record it each time)",
      "Same release depth: diver squeezed down to the bottom and held for 2 seconds",
      "Release done the same way: let go all at once"
    ],
    comparison: "The lightest ballast that still lets the diver work is the starting condition. Each heavier level is compared with it.",
    repeat: "Do at least 3 trials at each ballast level (5 is better because rise times are short).",
    procedure: [
      "Cut the pipette stem so about 2 cm is left below the bulb.",
      "Cut 4 pieces of wire: 10, 15, 20, and 25 cm. Weigh each and record the mass. Wrap the 10 cm piece tightly around the stem near its tip and bend the end flat.",
      "Squeeze the bulb in a jar of water and let it suck up water until the bulb is about half full. Draw a line on the bulb at the water level; this line marks your trapped-air amount for every test.",
      "Float the diver in the jar. It should float with just the top of the bulb above water. If it sinks, let out a little water; if it floats too high, add a little water. Then redraw the line. Do not change it again.",
      "Pretest the heaviest wire (25 cm) with the same air amount. If the diver sinks without a squeeze, use shorter wire pieces so that every level still floats on its own.",
      "Fill the bottle to the very top with room-temperature water. Tape two lines on the outside: one 5 cm above the bottom and one 5 cm below the water surface. Measure the distance between them.",
      "Put the diver in, check the water is still filled to the top, and screw the cap on tight.",
      "Squeeze the bottle until the diver reaches the bottom. Hold it there for 2 seconds, then let go all at once. Time how long the top of the diver takes to go from the lower line to the upper line (or film it and read the time from the video).",
      "Do the trials for this ballast level, then take the diver out, check the water is still at the marked line inside the bulb, and replace the wire with the next length. Test all 4 levels."
    ],
    tables: [
      {
        title: "Rise times",
        cols: ["Wire length (cm)", "Wire mass (g)", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)"],
        rows: ["10", "15", "20", "25"]
      },
      {
        title: "Setup",
        cols: ["Item", "Value"],
        rows: ["Distance between lines (cm)", "Water temperature (°C)"]
      }
    ],
    graph: "Line graph: wire (ballast) mass in grams on the x-axis and average rise time (s) on the y-axis.",
    questions: [
      "How did the average rise time change as the ballast increased?",
      "Did any ballast level make the diver hard to control or slow to start rising? Why might that be?",
      "Your diver needs a squeeze to sink. Explain what happens to the trapped air when you squeeze and when you let go.",
      "Wire adds a little volume as well as mass. Would that matter much? Why or why not?",
      "Why did the water temperature and the line on the bulb need to stay the same?"
    ],
    extension: "Keep the ballast the same and change the amount of trapped air instead, or measure how hard you must squeeze by finding the smallest squeeze that sinks the diver.",
    note: "Rise times can be under 2 seconds, and a stopwatch adds error from reaction time. Video with a timer, or a longer bottle, gives more reliable numbers. A little water can sneak into the bulb over time, so check the line before each set."
  },

  {
    id: "candy-color-race",
    title: "Candy-Coating Color Race",
    difficulty: "Easy",
    category: "Chemistry / Dissolving and Color Movement",
    themes: ["chemistry", "heat"],
    keywords: ["candy", "skittles", "coating", "color", "dissolve", "dissolving", "temperature", "water", "rainbow", "diffusion", "sugar"],
    summary: "Watch the colored coating dissolve off a candy into water, then time how fast the color spreads in cool, room-temperature, and warm water.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Hard-coated candies of one color, clear flat dishes, white paper, thermometer, stopwatch",
    question: "How does water temperature affect the speed at which color spreads from a candy?",
    investigating: "The colored coating on many candies is mostly sugar plus food coloring. In water, the coating dissolves, and the colored, sugary water spreads out. Several things move the color: dissolving, tiny particles mixing on their own (diffusion), and slow currents as the heavier sugary water slides along the bottom. Watching the rainbow form is the demonstration. In the experiment, you change only the water temperature and time how long the color takes to reach a ring.",
    materials: [
      "1 bag of small hard-coated candies; use only one color (for example, all red)",
      "3 identical clear, flat-bottomed dishes (glass pie plates or clear plastic containers)",
      "White paper with a target ring drawn on it",
      "Compass or a cup to trace the ring, ruler",
      "Graduated cylinder or measuring cup (mL)",
      "Ice water, room-temperature water, and warm tap water (no hotter than 40 °C)",
      "Thermometer (°C)",
      "Stopwatch and a phone camera (filming from above helps)",
      "Tweezers or a spoon for placing candy"
    ],
    safety: [
      "Do not eat any candy that has been tested or handled during the lab.",
      "Use warm tap water only, not hot or boiling water.",
      "Wipe up spills right away so no one slips."
    ],
    independent: "Starting water temperature: cool (about 10 °C), room temperature (about 22 °C), and warm (about 40 °C)",
    dependent: "Time (s) for visible color to first reach the 3 cm ring",
    controlled: [
      "Same candy color and type, one candy per trial",
      "Same dish and water volume (enough for 5 mm depth)",
      "Dish on a level surface (check with a marble or level app)",
      "Candy placed at the exact center with tweezers, not dropped",
      "Same lighting and same observer"
    ],
    comparison: "Room-temperature water is the reference. Compare the cool and warm water results with it.",
    repeat: "Do 3 trials at each temperature with a fresh candy and fresh water each time.",
    procedure: [
      "On white paper, draw a small dot for the center and a circle with a 3 cm radius around it. Put the paper under the clear dish so the dot is in the center.",
      "Find the water volume that makes the water 5 mm deep in your dish. Use that same volume every time.",
      "Check that the dish sits level. Do not bump the table during a trial.",
      "Prepare the water for the first trial, pour it in, and wait 20 seconds for the water to stop moving. Record the temperature.",
      "Use tweezers to set one candy gently on the center dot. Start the stopwatch at that moment.",
      "Watch from above. Stop the stopwatch when any visible color first touches the 3 cm ring. Record the time and sketch or photograph the pattern.",
      "If no color reaches the ring within 5 minutes, record ‘more than 300 s.’",
      "Empty, rinse, and dry the dish. Repeat with a fresh candy for each temperature, in a mixed order, until each temperature has 3 trials.",
      "Find the average time for each temperature."
    ],
    tables: [
      {
        title: "Color spreading times",
        cols: ["Water & trial", "Water temp (°C)", "Time to reach 3 cm ring (s)", "Notes (pattern shape)"],
        rows: ["Cool – trial 1", "Cool – trial 2", "Cool – trial 3", "Room – trial 1", "Room – trial 2", "Room – trial 3", "Warm – trial 1", "Warm – trial 2", "Warm – trial 3"]
      },
      {
        title: "Averages",
        cols: ["Water", "Average temp (°C)", "Average time (s)"],
        rows: ["Cool", "Room", "Warm"]
      }
    ],
    graph: "Scatter plot: water temperature (°C) on the x-axis and time to reach the ring (s) on the y-axis, with one point for each trial.",
    questions: [
      "How did the average time to reach the ring compare at the three temperatures?",
      "Did the color spread evenly in all directions, or did it reach one side first? What might cause that?",
      "Which steps happen between the candy touching the water and the color reaching the ring? Which might temperature change?",
      "Why was it important to place the candy gently and keep the table still?",
      "How confident are you in your results? What would make them more reliable?"
    ],
    extension: "Keep the temperature the same and test candy color, or put candies of two colors on opposite sides and see what happens where the colors meet.",
    note: "A tiny tilt in the dish or a bump on the table can push the color one way, so check that the dish is level and test without touching it. Warm water also cools toward room temperature during a long trial."
  },

  {
    id: "milk-color-soap",
    title: "Milk Color Explosion",
    difficulty: "Easy",
    category: "Chemistry / Surface Tension",
    themes: ["chemistry", "materials"],
    keywords: ["milk", "food coloring", "dish soap", "soap", "surface tension", "color", "swirl", "fat", "concentration"],
    summary: "Make food coloring race across milk with a drop of dish soap, then film how far the color moves using soap of different strengths.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Whole milk, food coloring, dish soap, dropper, shallow dishes, ruler, phone camera",
    question: "How does dish-soap concentration affect the initial movement of food coloring?",
    investigating: "The surface of milk acts a little like a stretched skin because of surface tension. A drop of soap lowers the surface tension where it lands, so the surrounding surface pulls away and carries the food coloring with it. Soap also mixes with the fat and proteins in milk, which keeps the colors moving. No gas is produced; this is not a fizzing reaction. Watching the colors swirl is the demonstration. In the experiment, you change only the soap concentration and measure how far a color front moves in the first 5 seconds.",
    materials: [
      "About 1 liter of whole milk (same carton or same brand and date)",
      "Food coloring (one color is enough)",
      "Liquid dish soap, about 20 mL",
      "4 small labeled cups for soap mixtures",
      "Measuring spoons or a 10 mL graduated cylinder",
      "1 plastic dropper (pipette) for soap and 1 for food coloring",
      "Several identical shallow dishes (saucers or petri dishes), about 15 cm across",
      "Ruler with millimeters",
      "Phone or tablet to film from above, held steady on a stack of books",
      "Thermometer, paper towels, and a tub of rinse water"
    ],
    safety: [
      "Do not drink the milk or taste the mixtures. Pour everything down the sink when finished.",
      "Check for milk allergies in your group; anyone with a milk allergy should use gloves or record data instead.",
      "Keep soap away from your eyes. If soap gets in your eyes, rinse with water and tell an adult.",
      "Keep the phone away from the milk and wipe spills right away."
    ],
    independent: "Soap concentration in water: 0% (water only), 25%, 50%, and 100% soap",
    dependent: "Distance (mm) the color front moves away from its starting edge in the first 5 seconds after the soap drop lands",
    controlled: [
      "Milk type, depth (50 mL per dish), and temperature",
      "Same dish size and a clean dish (no soap left over)",
      "One drop of food coloring placed at the center",
      "Soap drop size (same dropper, one drop, from 2 cm above)",
      "Camera height, ruler beside the dish, and same lighting"
    ],
    comparison: "The 0% (water only) drop is the control. It shows how much the color moves just from adding a drop of liquid.",
    repeat: "Do 3 trials at each concentration, each with fresh milk.",
    procedure: [
      "Mix the soap solutions in labeled cups: 0% = 4 mL water; 25% = 1 mL soap + 3 mL water; 50% = 2 mL soap + 2 mL water; 100% = 4 mL soap. Stir gently so they do not foam.",
      "Let the milk sit out for 20 minutes so it is all the same temperature. Record that temperature.",
      "Set up the camera directly above the dish, with the ruler lying beside the dish in the picture.",
      "Pour 50 mL of milk into a clean dish and let it settle for 15 seconds.",
      "Add one drop of food coloring to the center. Wait 10 seconds and start recording video.",
      "Hold the soap dropper 2 cm above the center of the color drop and release one drop.",
      "Stop recording after 15 seconds. Later, pause the video at the moment the soap lands and again 5 seconds later. Using the ruler in the video, measure how far the color's edge moved in mm (measure the edge that moved farthest).",
      "Pour out the milk. Wash the dish with water only and rinse it several times, or use a separate dish for each concentration, because leftover soap will affect the next trial.",
      "Test the concentrations in this order: 0%, 25%, 50%, 100%. Then repeat the set 2 more times."
    ],
    tables: [
      {
        title: "Color movement in the first 5 seconds",
        cols: ["Soap concentration", "Trial 1 (mm)", "Trial 2 (mm)", "Trial 3 (mm)", "Average (mm)"],
        rows: ["0% (water)", "25%", "50%", "100%"]
      },
      {
        title: "Setup",
        cols: ["Item", "Value"],
        rows: ["Milk type", "Milk temperature (°C)", "Dish diameter (cm)"]
      }
    ],
    graph: "Line graph: soap concentration (%) on the x-axis and average distance the color moved in 5 seconds (mm) on the y-axis.",
    questions: [
      "What happened when the plain-water drop landed? How does that compare with the soap drops?",
      "How did the average distance change with soap concentration? Was the change steady, or did it level off?",
      "Which trials were most different from each other? What could have caused it (drop size, leftover soap, milk depth)?",
      "Why did the milk need to be fresh for each trial instead of adding more soap to the same dish?",
      "Explain in your own words why the colors moved, using the words surface tension and soap."
    ],
    extension: "Keep the soap concentration the same and compare whole milk, 2% milk, and skim milk, or compare cold milk with room-temperature milk.",
    note: "The first few seconds happen fast and the pattern is not perfectly even, so measuring from video is much more reliable than watching. Expect your trials to vary; that is why this experiment needs repeated trials."
  },

  {
    id: "water-xylophone",
    title: "Build a Water Xylophone",
    difficulty: "Easy",
    category: "Physics / Sound",
    themes: ["sound", "water"],
    keywords: ["xylophone", "glass", "water", "pitch", "frequency", "sound", "music", "tap", "vibration", "tuner", "hertz"],
    summary: "Tap a row of identical glasses holding different amounts of water and use a tuner app to measure the pitch of each one.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "5 identical sturdy glasses, measuring cup, wooden spoon, tray, tuner app",
    question: "How does water volume affect the pitch of a tapped glass?",
    investigating: "When you tap a glass, the glass itself vibrates and makes the sound. The water inside touches the glass and moves with it, which can change how the glass vibrates. This is different from blowing across a bottle opening, where the air inside the bottle vibrates. Playing a tune is the demonstration. In the experiment, you change only the water volume and measure the frequency (pitch) in hertz (Hz).",
    materials: [
      "5 identical sturdy drinking glasses or glass jars (about 300 mL), with no chips or cracks",
      "Measuring cup or graduated cylinder (mL)",
      "Wooden spoon, chopstick, or pencil (wood or eraser end)",
      "Large tray or towel for the glasses to sit on",
      "Phone, tablet, or Chromebook with a teacher-approved tuner app that shows frequency in Hz",
      "Ruler and masking tape",
      "Food coloring (optional, to see the water levels)"
    ],
    safety: [
      "Use sturdy, undamaged glasses. Stop and tell an adult if a glass chips or cracks.",
      "Tap gently. A gentle tap is loud enough for the tuner.",
      "Keep the glasses on a stable tray away from the table edge, and keep electronics away from the water."
    ],
    independent: "Water volume in the glass: 0, 50, 100, 150, and 200 mL",
    dependent: "Frequency of the tapped glass (Hz) shown by the tuner",
    controlled: [
      "Same type of glass and the same tapping tool",
      "Tapping spot: the outside of the glass, 1 cm below the rim",
      "Tap strength (a gentle tap from the same small height)",
      "Microphone 20 cm from the glass, in the same position",
      "Quiet room and same water temperature"
    ],
    comparison: "The empty glass (0 mL) is the starting point. Compare each water level with it.",
    repeat: "Tap and record 3 times for each water volume.",
    procedure: [
      "Place the glasses on the tray in a row. Label them 0, 50, 100, 150, and 200 mL.",
      "Measure the water into each glass. Add food coloring if you like. Check that no water is on the outside of the rim.",
      "Put a tape mark on the outside of each glass, 1 cm below the rim, to show the tapping spot.",
      "Place the device with the tuner 20 cm away from the glass you are testing, at the same height every time.",
      "Tap the glass once, gently, on the tape mark with the wooden spoon. Let it ring.",
      "Read the steady frequency in Hz (not the note name) and record it. If the reading jumps between two values, record the one it settles on and write a note.",
      "Repeat for 3 taps on that glass, then test each of the other glasses.",
      "Find the average frequency for each water volume."
    ],
    tables: [
      {
        title: "Frequency of each glass",
        cols: ["Water volume (mL)", "Tap 1 (Hz)", "Tap 2 (Hz)", "Tap 3 (Hz)", "Average (Hz)"],
        rows: ["0", "50", "100", "150", "200"]
      }
    ],
    graph: "Line graph: water volume (mL) on the x-axis and average frequency (Hz) on the y-axis.",
    questions: [
      "How did the frequency change as the water volume changed? Was the change steady?",
      "Did the 3 taps on the same glass give the same reading? What might cause small differences?",
      "Blow across the top of a bottle with water in it. How is that sound made differently from tapping a glass?",
      "Why did you tap at the same spot each time?",
      "If you wanted to tune a glass to a certain note, how could you use your graph?"
    ],
    extension: "Keep the water volume the same and compare glass, metal, and plastic cups, or compare tapping with a wooden spoon vs. a metal spoon (gently).",
    note: "Tuner apps sometimes pick up a higher overtone instead of the main tone. If a reading looks far off from the others, tap again and watch for the value it settles on. Background noise can also confuse the app, so test in a quiet room."
  },

  {
    id: "straw-oboe",
    title: "Straw Oboe Orchestra",
    difficulty: "Medium",
    category: "Physics / Sound",
    themes: ["sound"],
    keywords: ["straw", "oboe", "reed", "instrument", "pitch", "frequency", "sound", "length", "music", "tuner", "hertz"],
    summary: "Turn drinking straws into buzzing reed instruments, then measure how straw length changes the frequency of the sound.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "Plastic drinking straws (one box), scissors, ruler, marker, tuner app",
    question: "How does straw length affect sound frequency?",
    investigating: "Flattening and cutting one end of a straw makes two flaps, called a reed. When you blow, the flaps vibrate open and closed very quickly, and this makes the air inside the straw vibrate. Getting the straw to buzz is the demonstration. In the experiment, you change only the straw length and measure the frequency (Hz) of the steady tone.",
    materials: [
      "1 box of identical plastic drinking straws (straight, not bendy, all the same diameter)",
      "Scissors",
      "Ruler with centimeters and a fine marker",
      "Phone, tablet, or Chromebook with a teacher-approved tuner app that shows Hz",
      "Labels or masking tape",
      "Zip bag for each person's own straws"
    ],
    safety: [
      "Each person plays only their own straws. Never share a straw that has been in someone's mouth.",
      "Use scissors carefully and cut away from your hands.",
      "Take a break if you feel dizzy from blowing. Breathe normally between trials.",
      "Throw away used straws at the end."
    ],
    independent: "Straw length: 20, 16, 12, and 8 cm (measured from the tip of the reed to the open end)",
    dependent: "Frequency of the steady tone (Hz) shown by the tuner",
    controlled: [
      "Same box of straws (same diameter and material)",
      "Same reed shape: flattened 2 cm, cut to a point with the same angle",
      "Same player for every straw in a set",
      "Reed placed 1 cm into the mouth, lips relaxed",
      "Microphone 20 cm from the end of the straw, in a quiet room"
    ],
    comparison: "No control group is needed. You are comparing the lengths to each other.",
    repeat: "Make 3 straws at each length (12 straws per player) and play each straw at least once. If straws are limited, take 3 straws through a shortening sequence instead (see step 8).",
    procedure: [
      "Measure and cut the straws to length first: 3 straws each of 20, 16, 12, and 8 cm. Label each one.",
      "Make the reed: flatten the last 2 cm of one end by pressing it firmly between your fingers or along the edge of a ruler. Do not use your teeth.",
      "Cut the flattened end into a point: snip from each side at the same angle so the tip is about 4 mm wide. Use your first straw as a pattern for the others.",
      "Put the reed about 1 cm into your mouth, close your lips gently, and blow steadily. It may take some practice to get a buzzing tone.",
      "Hold the open end of the straw 20 cm from the tuner. Blow a steady tone for about 2 seconds and record the frequency once the reading settles.",
      "Play each of the 12 straws in a mixed order, not shortest to longest. Record each frequency.",
      "If a straw will not play, use the troubleshooting tips below, or make a replacement with the same shape.",
      "Shortening sequence (if straws are limited): play a 20 cm straw, cut 4 cm off the open end, play again, and continue to 8 cm. Do this with 3 straws."
    ],
    tables: [
      {
        title: "Frequency for each straw",
        cols: ["Length (cm)", "Straw 1 (Hz)", "Straw 2 (Hz)", "Straw 3 (Hz)", "Average (Hz)"],
        rows: ["20", "16", "12", "8"]
      }
    ],
    graph: "Line graph: straw length (cm) on the x-axis and average frequency (Hz) on the y-axis.",
    questions: [
      "How did the average frequency change as the straws got shorter? Was the change steady?",
      "Did straws of the same length give the same frequency? What might cause differences (reed shape, how hard you blew)?",
      "Sometimes blowing harder makes the pitch jump suddenly. Did that happen? How did you handle it?",
      "Why should each person play their own set of straws instead of sharing?",
      "Real oboes and clarinets are made in different lengths. How does your data help explain that?"
    ],
    extension: "Keep the length the same and test straw diameter (thin coffee straws vs. wide smoothie straws), or cut finger holes in a long straw to see how they change the note.",
    note: "Troubleshooting: if there is no sound, flatten the reed again so the flaps nearly touch, and put a little more of the reed in your mouth. If the straw only squeaks, the flaps may be stuck shut; open them slightly with a fingernail. If the reed gets soggy, make a new straw. Blowing harder can push the tone up to a higher overtone, so keep your airflow steady and gentle."
  },

  {
    id: "spinning-sprinkler",
    title: "Spinning Sprinkler",
    difficulty: "Medium",
    category: "Engineering / Forces and Motion",
    themes: ["engineering", "water", "motion"],
    keywords: ["sprinkler", "spin", "rotation", "nozzle", "water", "reaction force", "newton's third law", "action reaction", "jet", "angle"],
    summary: "Build a hanging cup sprinkler that spins as water pours out of two bent straws, then count its turns with the nozzles pointed at different angles.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Wide plastic deli container, 2 bendable straws, clay, string, fishing swivel, plastic tub, protractor",
    question: "How does nozzle direction affect rotation speed?",
    investigating: "When water shoots out of a nozzle, the water is pushed one way and the nozzle is pushed the opposite way. This push is called a reaction force. If the nozzles point sideways, the pushes can turn the container. Getting it to spin is the demonstration. In the experiment, you change only the nozzle angle and count how many turns the sprinkler makes in 10 seconds.",
    materials: [
      "1 wide, round plastic deli container, about 1 liter (no lid used)",
      "2 bendable plastic straws",
      "Modeling clay or reusable putty (to seal around straws)",
      "Strong string, about 60 cm, and a small fishing swivel",
      "A broom handle or meter stick laid across two chairs, or a sturdy hook",
      "Large plastic tub or basin to catch water (or test outside)",
      "Pitcher of water and a measuring cup",
      "Protractor, paper, and a marker (for an angle guide)",
      "Ruler and masking tape",
      "Stopwatch, and a phone camera (helpful for counting turns)",
      "Pushpin and a pencil (for the adult to make holes)"
    ],
    safety: [
      "An adult makes the holes in the container and helps assemble the sprinkler.",
      "This sprinkler uses gravity only. Never close it with a lid, squeeze it, or attach it to a hose or any pressurized container.",
      "Test over a large tub or outside. Keep water away from outlets, cords, and electronics.",
      "Wipe up any spilled water on the floor right away."
    ],
    independent: "Nozzle angle compared with the line of the arm: 0° (pointing straight out), 30°, 60°, and 90° (pointing fully sideways)",
    dependent: "Number of full turns in 10 seconds (turns per 10 s)",
    controlled: [
      "Same container, straws, and hole positions",
      "Arm length: each straw sticks out 5 cm from the container before its bend",
      "Nozzle opening (same straw ends, uncut)",
      "Water level at the start (filled to the same line) and same water temperature",
      "Same string length and swivel",
      "Both nozzles set to the same angle and in the same turning direction"
    ],
    comparison: "The 0° setting (nozzles pointing straight out, no sideways direction) is the control.",
    repeat: "Do 3 trials at each nozzle angle.",
    procedure: [
      "Adult step: use a pushpin and then a pencil tip to make two holes the size of a straw on opposite sides of the container, about 1 cm above the bottom.",
      "Push a straw through each hole so its bend is 5 cm outside the container. Seal around each straw inside and out with clay. Pour in a little water to check for leaks.",
      "Make 3 equally spaced holes near the rim and tie short strings to them, then tie the strings together to the swivel and the main string. Hang the container over the tub so it hangs level and turns freely.",
      "Draw an angle guide on paper: a straight line (the arm) with lines at 0°, 30°, 60°, and 90°. Use it to bend both straw tips to the same angle, pointing in opposite directions so they turn the cup the same way. Tape the bends so they hold.",
      "Draw a ‘fill line’ inside the container 6 cm above the straws. Put a piece of tape on the side of the container as a flag for counting turns.",
      "Hold the container still and quickly pour water up to the fill line. Let go and start the stopwatch at the same moment.",
      "Count the full turns of the tape flag in 10 seconds (or film it and count later). Also mark how far the water level dropped in those 10 seconds.",
      "Let the container stop spinning and untwist. Repeat for 3 trials, then change the nozzle angle and test again.",
      "Find the average turns in 10 seconds for each angle."
    ],
    tables: [
      {
        title: "Turns in 10 seconds",
        cols: ["Nozzle angle (°)", "Trial 1 (turns)", "Trial 2 (turns)", "Trial 3 (turns)", "Average (turns)", "Water level drop (cm)"],
        rows: ["0", "30", "60", "90"]
      }
    ],
    graph: "Line graph: nozzle angle (°) on the x-axis and average turns in 10 seconds on the y-axis.",
    questions: [
      "What happened at 0°? Why is that a useful control?",
      "How did the average number of turns change as the angle changed?",
      "The water level drops during a trial, so the water flow slows a little. How large was the drop, and how might it affect your results?",
      "Which way did the container turn compared with the direction the water shot out? Explain using the idea of a reaction force.",
      "Twisting string and friction in the swivel can slow the sprinkler. How did you try to keep those the same?"
    ],
    extension: "Keep the angle the same and test the arm length (straws sticking out 3, 5, and 8 cm), or the starting water height.",
    note: "A wide container keeps the water level, and the push of the water, nearly the same during a short 10-second test. The level still drops a little, so filling to the same line and timing the same 10 seconds keeps the trials fair. Counting partial turns is hard, so count only full turns or use video."
  },

  {
    id: "hydraulic-lift",
    title: "Hydraulic Lifting Machine",
    difficulty: "Hard",
    category: "Engineering / Hydraulics",
    themes: ["engineering", "water", "motion"],
    keywords: ["hydraulic", "hydraulics", "syringe", "lift", "platform", "pressure", "force", "fluid", "tubing", "pascal", "machine"],
    summary: "Connect needle-free syringes with water-filled tubing to lift a small platform, then measure how output syringe size changes how far it moves.",
    time: { active: "About 2.5 hours", waiting: "None" },
    supplies: "Needle-free syringes (10, 20, and 60 mL), clear plastic tubing, cardboard platform, coins, ruler",
    question: "How does the output syringe's barrel size affect the distance it moves?",
    investigating: "Water is very hard to squeeze into a smaller space. When you push the input syringe, the water pushes on the plunger of the output syringe. The same volume of water moves from one syringe to the other, but syringes of different widths turn that volume into different distances. A wider syringe can push with more force but moves a shorter distance, so the machine trades distance for force; it never makes extra energy. Lifting the platform is the demonstration. In the experiment, you change only the output syringe size and measure how far its plunger moves.",
    materials: [
      "Needle-free plastic syringes: two 10 mL, one 20 mL, and one 60 mL (from a pharmacy or science supplier)",
      "Clear vinyl tubing that fits snugly on the syringe tips (about 4–5 mm inside diameter), one 30 cm piece",
      "Water with a drop of food coloring",
      "Bowl or small tub of water for filling",
      "Cardboard square (6 cm × 6 cm) for a platform and tape",
      "Small load: 5 identical coins",
      "Ruler with millimeters, taped upright next to the output syringe",
      "Modeling clay or a block and rubber bands to hold the output syringe upright",
      "Calipers or ruler for measuring barrel width",
      "Paper towels and splash goggles"
    ],
    safety: [
      "Use only needle-free syringes.",
      "Wear goggles. Push gently; pushing hard can pop the tubing off and spray water.",
      "Use only light loads like coins. Do not stand on, sit on, or press down on the platform.",
      "Wipe up spills and keep water away from electronics."
    ],
    independent: "Output syringe size: 10 mL, 20 mL, and 60 mL (record the inside barrel width of each in mm)",
    dependent: "Distance the output plunger (platform) moves up (mm) when the input plunger moves a fixed distance",
    controlled: [
      "Same 10 mL input syringe, pushed in by the same amount (from the 8 mL mark to the 4 mL mark)",
      "Same 30 cm tubing",
      "Same platform and load (5 coins)",
      "Output plunger starting at the same position (resting at the bottom of its travel)",
      "No air bubbles in the system, and no leaks"
    ],
    comparison: "The 10 mL output syringe (the same size as the input) is the reference. Compare the 20 mL and 60 mL results with it.",
    repeat: "Do 3 trials with each output syringe, refilling and removing air between syringe changes.",
    procedure: [
      "Measure the inside width of each syringe barrel with calipers or a ruler and record it.",
      "Fill the system without air: hold the input syringe, tubing, and output syringe under water in the bowl. Draw water into the input syringe to the 8 mL mark, attach the tubing, and push water through the tubing until no bubbles come out. Attach the output syringe with its plunger pushed all the way in.",
      "Lift the system out of the water. Push the input plunger gently and watch for drips at the connections. Fix any leaks before testing.",
      "Stand the output syringe upright with clay or a block and rubber bands. Tape the cardboard platform to the top of its plunger and put the 5 coins on it.",
      "Tape the upright ruler beside the output syringe so you can read the platform height.",
      "Start with the input plunger at the 8 mL mark and the output plunger all the way down. Record the platform's starting height.",
      "Slowly push the input plunger from the 8 mL mark to the 4 mL mark. Read the new platform height. Subtract to find how far the output moved in mm.",
      "Pull the input plunger back to 8 mL so the platform returns. Repeat for 3 trials.",
      "Take the system apart, then repeat steps 2–8 with the 20 mL and then the 60 mL output syringe. Check the 60 mL syringe test with a pretest: if the platform barely moves, use a ruler with a finer scale or film it close up."
    ],
    tables: [
      {
        title: "Output movement",
        cols: ["Output syringe", "Inside width (mm)", "Trial 1 (mm)", "Trial 2 (mm)", "Trial 3 (mm)", "Average (mm)"],
        rows: ["10 mL", "20 mL", "60 mL"]
      },
      {
        title: "Input setup",
        cols: ["Item", "Value"],
        rows: ["Input plunger movement (mL)", "Input plunger movement (mm)"]
      }
    ],
    graph: "Bar graph: output syringe size on the x-axis and average output movement (mm) on the y-axis. Advanced: a scatter plot of inside barrel width (mm) vs. output movement (mm).",
    questions: [
      "How did the output movement compare for the three syringe sizes?",
      "Compare each output movement with the input movement. Which syringes moved farther than the input, and which moved less?",
      "If the same volume of water moved each time, why would different syringes move different distances?",
      "Which setup do you think would make lifting a heavier load easiest? Why does that setup move a shorter distance?",
      "How could an air bubble or a leak change your results?"
    ],
    extension: "Keep the output syringe the same and swap the input syringe instead, or build a scissor-lift platform from craft sticks and compare how many coins each setup can lift.",
    note: "Air bubbles squish when pushed, so a system with bubbles moves less than expected. Friction between the plunger and barrel also uses up some of your push, and it can be different for each syringe size."
  },

  {
    id: "mini-catapult",
    title: "Mini Catapult Accuracy Lab",
    difficulty: "Medium",
    category: "Engineering / Projectile Motion",
    themes: ["engineering", "motion"],
    keywords: ["catapult", "launcher", "craft stick", "popsicle stick", "pom-pom", "projectile", "launch", "distance", "pullback", "rubber band", "energy"],
    summary: "Build a craft-stick catapult that launches soft pom-poms, then measure how pulling the arm back farther changes how far they fly.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Jumbo craft sticks, rubber bands, plastic spoon or bottle cap, pom-poms, tape measure, ruler",
    question: "How does pullback distance affect launch distance?",
    investigating: "Pushing the launch arm down bends the sticks and stretches the rubber bands, storing energy. When you let go, that energy is turned into motion of the arm and the pom-pom. Launching a pom-pom is the demonstration. In the experiment, you change only how far the arm is pulled back and measure where the pom-pom first lands.",
    materials: [
      "9 jumbo craft sticks",
      "6 rubber bands of the same size",
      "1 plastic spoon or bottle cap (as the launch cup) and tape or glue dots",
      "5 identical soft pom-poms, about 2.5 cm across",
      "Ruler with centimeters and a small box or block (for the pullback guide)",
      "Tape measure or meter sticks (at least 5 m)",
      "Masking tape for the launch line and landing marks",
      "Goggles",
      "Phone camera for slow-motion video (helpful for spotting first landing)"
    ],
    safety: [
      "Launch only soft pom-poms. Never launch anything hard, sharp, or heavy.",
      "Never aim the catapult toward people, animals, or faces. Keep the landing area clear before every launch.",
      "Wear goggles; a rubber band or stick can snap.",
      "Pick up pom-poms only after the launcher has been released and set down."
    ],
    independent: "Pullback distance: how far the tip of the launch arm is pushed down, 1, 2, 3, and 4 cm",
    dependent: "Horizontal landing distance (cm) from the launch line to where the pom-pom first touches the floor",
    controlled: [
      "Same catapult, rubber bands, and launch cup",
      "Same pom-pom size and type",
      "Catapult taped in the same spot at the same angle",
      "Same release method: let go of the arm with one quick finger lift",
      "Same floor surface and no fans or drafts"
    ],
    comparison: "No control group is needed. You are comparing the pullback distances to each other.",
    repeat: "Do at least 3 launches at each pullback distance (5 is better).",
    procedure: [
      "Stack 7 craft sticks and wrap a rubber band tightly around each end.",
      "Put the other 2 sticks together and wrap one end with a rubber band. Spread the open end apart and slide the stack of 7 between them, near the banded end. Wrap a rubber band in an X over the joint to hold it.",
      "Tape or glue the spoon or bottle cap to the top stick near its free end. This is the launch arm.",
      "Tape the catapult to the floor behind a tape launch line, in a hallway or open area with nothing breakable nearby.",
      "Make a pullback guide: tape a ruler upright beside the launch arm's tip. Mark 1, 2, 3, and 4 cm below the arm's resting height.",
      "Put a pom-pom in the cup. Push the arm tip down to the first mark, check the area is clear, and release with one quick finger lift.",
      "A partner watches where the pom-pom first touches the floor (not where it rolls to) and puts a small tape mark there. Measure from the launch line in cm.",
      "Do 3–5 launches at each pullback distance, in a mixed order. Check the rubber bands now and then; replace one if it looks loose and note it in your data.",
      "Find the average landing distance for each pullback distance."
    ],
    tables: [
      {
        title: "Landing distances",
        cols: ["Pullback (cm)", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Trial 4 (cm)", "Trial 5 (cm)", "Average (cm)"],
        rows: ["1", "2", "3", "4"]
      }
    ],
    graph: "Line graph: pullback distance (cm) on the x-axis and average landing distance (cm) on the y-axis. Add a dot for each trial to show how spread out the landings were.",
    questions: [
      "How did the average landing distance change as the pullback distance increased?",
      "Which pullback distance gave the most consistent (least spread out) landings?",
      "Look at your graph. Did doubling the pullback double the landing distance? What does that tell you?",
      "Where does the energy that launches the pom-pom come from? Where does it go after landing?",
      "If you wanted to hit a target 1.5 m away, which pullback would you choose based on your data?"
    ],
    extension: "Keep the pullback the same and change the number of sticks in the stack (which changes the launch angle), or test pom-poms of different sizes.",
    note: "Pom-poms are light, so air pushes on them a lot, and small differences in release make them land in different spots. That is why each pullback needs several launches. Spotting the first touch is easier with slow-motion video."
  },

  {
    id: "paper-helicopter",
    title: "Paper Helicopter Drop",
    difficulty: "Easy",
    category: "Physics / Aerodynamics",
    themes: ["motion"],
    keywords: ["helicopter", "paper helicopter", "rotor", "spin", "fall", "drop", "air resistance", "descent", "whirligig"],
    summary: "Fold paper helicopters that spin as they fall, then time how rotor length changes how long they take to reach the floor.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Printer paper, scissors, ruler, small paper clips, tape measure, stopwatch",
    question: "How does rotor length affect descent time?",
    investigating: "As the helicopter falls, air pushes up on the two rotor blades. The blades are bent in opposite directions, so the push makes the helicopter spin, and the air slows its fall. Watching it spin is the demonstration. In the experiment, you change only the rotor length and time how long the helicopter takes to fall from the same height.",
    materials: [
      "4 sheets of the same printer paper",
      "Scissors and a ruler with centimeters",
      "Pencil",
      "4 identical small paper clips",
      "Tape measure and masking tape",
      "Stopwatch, and a phone for video (helpful)",
      "Kitchen scale that measures to 0.1 g or better (optional)"
    ],
    safety: [
      "Drop from a standing position on the floor. Never climb on chairs, desks, or ladders to get more height.",
      "Choose a spot away from doors and walkways so no one walks into you while you are looking up.",
      "Use scissors carefully."
    ],
    independent: "Rotor (blade) length: 5, 7, 9, and 11 cm",
    dependent: "Descent time (s) from release to touching the floor",
    controlled: [
      "Same paper type",
      "Rotor width (2.5 cm each blade)",
      "Body: 5 cm wide and 8 cm long, folded the same way",
      "Same paper-clip mass at the bottom",
      "Drop height (the same marked height on the wall)",
      "Release method: held by the body, blades flat, let go without throwing",
      "No fans or drafts"
    ],
    comparison: "No control group is needed. You are comparing rotor lengths to each other.",
    repeat: "Drop each helicopter at least 5 times. Better still, make 2 copies of each length.",
    procedure: [
      "For each helicopter, cut a strip of paper 5 cm wide. Its length is the rotor length plus 8 cm (so 13, 15, 17, and 19 cm).",
      "From the top of the strip, cut down the middle as far as the rotor length (5, 7, 9, or 11 cm). These are the two blades.",
      "On the body (the uncut 8 cm), cut 1.5 cm in from each side at the top of the body, fold both sides in to overlap, then fold the bottom up 1 cm and clip it with one paper clip.",
      "Fold one blade forward and the other backward so they make a T shape. Label each helicopter with its rotor length.",
      "If you have a scale, weigh each helicopter and record its mass.",
      "Put a tape mark on a wall at the highest height the shortest person in your group can reach while standing flat on the floor (about 1.8 m). Measure and record it.",
      "Hold the helicopter by the body with the blade tops level with the tape mark. Say ‘3, 2, 1, go,’ let go, and start the stopwatch. Stop it when the helicopter touches the floor.",
      "Repeat 5 times for each helicopter, taking turns among the lengths. If a helicopter does not spin or hits a wall, redo that trial.",
      "Find the average descent time for each rotor length."
    ],
    tables: [
      {
        title: "Descent times",
        cols: ["Rotor length (cm)", "Mass (g)", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Trial 4 (s)", "Trial 5 (s)", "Average (s)"],
        rows: ["5", "7", "9", "11"]
      }
    ],
    graph: "Line graph: rotor length (cm) on the x-axis and average descent time (s) on the y-axis.",
    questions: [
      "How did the average descent time change as the rotor length increased?",
      "Did every helicopter spin right away? How did that affect your times?",
      "Longer rotors also use more paper, so those helicopters are a little heavier. How might that extra mass affect your results?",
      "Your times are short, so a fraction of a second matters. How could you make your timing more accurate?",
      "Seeds such as maple ‘helicopters’ spin as they fall. Why might a slower fall help a seed?"
    ],
    extension: "Keep the rotor length the same and test the number of paper clips (1, 2, 3), or compare rotor widths.",
    note: "Changing rotor length also changes the paper mass a little, so rotor length is not the only difference between your helicopters. Reaction time with a stopwatch can add about 0.2 seconds of error, which is why each helicopter is dropped several times. Filming the drop beside a timer gives better times."
  },

  {
    id: "green-roof-model",
    title: "Mini Green Roof Challenge",
    difficulty: "Hard",
    category: "Environmental Science / Engineering",
    themes: ["earth", "engineering", "water", "plants"],
    keywords: ["green roof", "roof", "runoff", "stormwater", "rain", "soil", "growing medium", "drainage", "flooding", "model", "city"],
    summary: "Build tabletop model roofs with different depths of soil, ‘rain’ on them the same way, and measure how much water runs off and how fast.",
    time: { active: "About 3 hours", waiting: "None (optional: several weeks if growing plants)" },
    supplies: "12 identical foil pans, potting mix, window screen, rain cup with pinholes, measuring cups, stopwatch",
    question: "How does growing-medium depth affect runoff from a model green roof?",
    investigating: "When rain falls on an ordinary roof, most of it runs off into gutters and storm drains. A green roof has a layer of soil-like growing medium (and often plants) that can soak up and slow down some of the rain. Watching the water drain is the demonstration. In the experiment, you change only the depth of the growing medium, use the same simulated rain on every model, and measure how much water runs off and how long it takes for runoff to begin.",
    materials: [
      "12 identical disposable aluminum loaf or baking pans, about 20 cm × 15 cm",
      "Potting mix from one bag (about 12 liters), mixed well before starting",
      "Plastic window screen (enough to line 9 pans), cut to fit the pan bottoms",
      "Landscape fabric or paper towels (a filter layer) cut to fit 9 pans",
      "Pencil (for the adult to poke drain holes)",
      "Wooden block or books 3 cm tall (to set the slope)",
      "1 plastic cup with 10 pinholes in the bottom (the ‘rain cup’) and a ring stand or helper to hold it 15 cm high",
      "Measuring cup or graduated cylinder (mL) and a pitcher of water",
      "Clear container to collect runoff, placed below the drain hole",
      "Ruler, stopwatch, masking tape, marker",
      "Gloves and a large tray to work on"
    ],
    safety: [
      "Wear gloves when handling potting mix and wash hands afterward. Pour it gently and dampen it slightly so dust does not puff up.",
      "An adult pokes the drain holes in the pans.",
      "This is a tabletop model. Use only small, shallow pans on a sturdy table; never work on a real roof.",
      "Wipe up spilled water and soil right away."
    ],
    independent: "Depth of growing medium: 0 cm (bare roof), 2 cm, 4 cm, and 6 cm",
    dependent: "Runoff volume (mL) collected in 10 minutes, and time (s) from the start of the rain until the first drip of runoff",
    controlled: [
      "Same pan size and slope (3 cm block under the high end)",
      "Same drainage layers (screen + filter) in every green roof",
      "Potting mix from the same bag, mixed and used at the same time (same starting moisture)",
      "Same ‘rain’: 500 mL poured into the same rain cup held 15 cm above the center",
      "Same collection time (10 minutes)",
      "No plants, or identical plant coverage in every green roof"
    ],
    comparison: "The bare roof (an empty pan with no layers) is the control. It shows what happens without a green roof.",
    repeat: "Build 3 identical models for each depth (12 pans total) so each condition has 3 trials.",
    procedure: [
      "Adult step: poke one pencil-sized drain hole in each pan at the center of one short end, right at the bottom edge.",
      "Label pans: Bare A, B, C; 2 cm A, B, C; 4 cm A, B, C; 6 cm A, B, C.",
      "For each green roof, lay window screen on the bottom, then the filter layer on top of the screen.",
      "Mix the potting mix well. Fill each green roof pan to its depth, measuring at 3 spots with a ruler. Smooth the top without pressing it down. Leave the bare pans empty.",
      "Set the first pan on the tray with the 3 cm block under the end without the drain hole, so water flows toward the hole. Put the collection container under the hole.",
      "Hold the rain cup 15 cm above the center of the pan (a helper or ring stand). Pour 500 mL of water into the cup and start the stopwatch at the same moment.",
      "Record the time when the first drip of runoff falls from the drain hole. If no runoff comes out in 10 minutes, write ‘none.’",
      "At 10 minutes, measure the volume of water in the collection container.",
      "Test all 12 pans in a mixed order (for example 4 cm A, bare A, 6 cm A, 2 cm A, …) so each depth is tested early and late.",
      "Find the average runoff volume and average start time for each depth."
    ],
    tables: [
      {
        title: "Runoff results",
        cols: ["Model", "Time until runoff begins (s)", "Runoff in 10 min (mL)", "Runoff as % of 500 mL"],
        rows: ["Bare – A", "Bare – B", "Bare – C", "2 cm – A", "2 cm – B", "2 cm – C", "4 cm – A", "4 cm – B", "4 cm – C", "6 cm – A", "6 cm – B", "6 cm – C"]
      },
      {
        title: "Averages",
        cols: ["Depth (cm)", "Average time until runoff (s)", "Average runoff (mL)"],
        rows: ["0 (bare)", "2", "4", "6"]
      }
    ],
    graph: "Two line graphs: depth of growing medium (cm) on the x-axis, with average runoff volume (mL) on the y-axis of one, and average time until runoff begins (s) on the y-axis of the other.",
    questions: [
      "How did the bare roof compare with the green roofs for runoff volume and start time?",
      "How did runoff change as the medium got deeper? Did each extra 2 cm make the same difference?",
      "Where did the water that did not run off go? How could you measure it (hint: weigh the pans)?",
      "Your rain was 500 mL in about a minute. How might a longer or gentler rain change your results?",
      "A real roof has to hold up the weight of wet soil. Why might engineers not always choose the deepest layer?"
    ],
    extension: "Keep the depth the same and compare growing media (potting mix vs. sand vs. a mix with perlite), or plant identical grass seed in each pan and repeat the test after 3 weeks.",
    note: "A small model cannot copy everything about a real building, such as wind, sunlight drying the roof, real rain patterns, or roof size. Your rain cup also drips faster in the first seconds while it is full. The results show how depth affects runoff in your model, which is a good starting point for thinking about real roofs."
  },

  {
    id: "seed-dispersal-flyers",
    title: "Seed-Dispersal Flyers",
    difficulty: "Medium",
    category: "Plant Science / Engineering",
    themes: ["plants", "engineering", "motion"],
    keywords: ["seed", "dispersal", "wind", "wing", "flyer", "maple", "dandelion", "fan", "breeze", "shape", "glide"],
    summary: "Design paper ‘seeds’ with differently shaped wings and measure how far each one drifts in a steady breeze from a fan.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Cardstock or printer paper, small paper clips, box fan, tape measure, scale",
    question: "How does wing shape affect how far a model seed travels in a steady breeze?",
    investigating: "Many plants spread their seeds by wind. Wings, fluff, and flat shapes let air push on a seed longer as it falls, which can carry it farther from the parent plant. Your paper models explore how shape influences wind transport; they are not exact copies of real seeds. Flying the models is the demonstration. In the experiment, you change only the wing shape (keeping area and mass the same) and measure how far each model travels.",
    materials: [
      "Printer paper (same type for every model)",
      "Ruler, pencil, and scissors",
      "Compass or a round lid for tracing circles",
      "Small identical paper clips (1 per model) to act as the ‘seed’",
      "Box fan with a safety grille",
      "Tape measure (at least 5 m) and masking tape",
      "Kitchen scale that measures to 0.1 g or better"
    ],
    safety: [
      "An adult sets up and plugs in the fan and tapes down its cord so no one trips.",
      "Keep hands, hair, and paper models away from the fan blades. Never poke anything through the grille.",
      "Release models from a standing position on the floor; do not climb on furniture.",
      "Keep the walkway in front of the fan clear while models are flying."
    ],
    independent: "Wing shape (all with the same paper area of 32 cm²): rectangle (8 × 4 cm), triangle (base 8 cm, height 8 cm), circle (6.4 cm across), and two small squares (two 4 × 4 cm wings)",
    dependent: "Horizontal travel distance (cm) from the point directly below the release spot to where the model first lands",
    controlled: [
      "Paper area of each wing (32 cm²) and the same paper",
      "Total mass: one paper clip attached at the same spot (center of the wing edge closest to the floor)",
      "Release height (the same tape mark on the wall)",
      "Fan position (1 m behind the release point), fan height, and the same fan setting (low)",
      "Release method: hold by the clip, wing flat, let go without pushing"
    ],
    comparison: "Drop each model once with the fan off. This shows how far it travels without wind, so you can see what the breeze adds.",
    repeat: "Fly each shape at least 5 times with the fan on. Making 2 copies of each shape is even better.",
    procedure: [
      "Draw and cut out the four wing shapes, each with an area of 32 cm². Label each one lightly in pencil.",
      "Attach one paper clip to the edge of each wing at the same relative spot: the middle of the edge that will point toward the floor (for the two-square model, clip the two squares together at one corner).",
      "Weigh each model. If any model is more than 0.1 g different, trim or remake it so they match.",
      "Adult step: place the fan on the floor, set it to low, and tape its position. Mark a release spot 1 m in front of the fan on the floor, and a release height on a wall or upright meter stick (about 1.5 m).",
      "Lay the tape measure on the floor starting under the release spot and running away from the fan.",
      "Fan-off control: hold one model by the clip at the release height and let go. Mark and measure where it first lands. Do this once for each shape.",
      "Turn the fan on and wait 30 seconds for the air to settle into a steady flow.",
      "Release a model the same way. A partner marks where it first touches the floor. Measure the distance in cm.",
      "Fly each shape 5 times, in a mixed order (rectangle, circle, triangle, squares, …).",
      "Find the average travel distance for each shape."
    ],
    tables: [
      {
        title: "Travel distance with the fan on",
        cols: ["Wing shape", "Mass (g)", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Trial 4 (cm)", "Trial 5 (cm)", "Average (cm)"],
        rows: ["Rectangle", "Triangle", "Circle", "Two squares"]
      },
      {
        title: "Fan-off control",
        cols: ["Wing shape", "Distance with fan off (cm)"],
        rows: ["Rectangle", "Triangle", "Circle", "Two squares"]
      }
    ],
    graph: "Bar graph: wing shape on the x-axis and average travel distance (cm) on the y-axis. You can show the fan-off distances as a second, lighter bar beside each shape.",
    questions: [
      "Which wing shape traveled the farthest on average? Which traveled the shortest?",
      "Did any shape spin, flip, or glide in a special way? How might that motion have affected its distance?",
      "How much did trials of the same shape vary? Were the differences between shapes larger than that?",
      "A fan's breeze is not perfectly steady. How might gusts or uneven air have affected your results?",
      "Real seeds are much smaller and lighter. Why can't your results be applied directly to real seeds?"
    ],
    extension: "Pick your best shape and test one more change: the release height, the fan setting, or where the paper clip is attached.",
    note: "Air from a box fan is uneven: it is stronger in some spots and swirls in others. Keeping the fan and release spot exactly the same, and flying each model several times, makes your comparison fairer."
  },

  {
    id: "potato-osmosis",
    title: "Potato Water-Balance Lab",
    difficulty: "Medium",
    category: "Plant Science / Osmosis",
    themes: ["plants", "water", "chemistry"],
    keywords: ["potato", "osmosis", "salt", "salt water", "mass", "water movement", "cells", "concentration", "plant cells"],
    summary: "Soak equal potato pieces in salt solutions of different strengths and measure the percentage change in their mass.",
    time: { active: "About 1.5 hours", waiting: "2 hours of soaking" },
    supplies: "2 large potatoes, table salt, 15 clear cups, scale (0.01 g best), paper towels, ruler",
    question: "How does salt concentration affect the mass of potato pieces?",
    investigating: "Potato tissue is made of cells that hold water. Water can move in and out of the cells through their thin outer layers, a process called osmosis. The amount of salt in the water outside the cells affects which way more water moves. In this experiment, you change only the salt concentration and measure how much the mass of each potato piece changes after soaking.",
    materials: [
      "2 large raw potatoes (same kind)",
      "Table salt, about 40 g",
      "Distilled or tap water (use the same kind for all cups)",
      "15 clear plastic cups (about 250 mL), labeled",
      "Kitchen scale that measures to 0.01 g (0.1 g works if pieces are larger)",
      "Graduated cylinder or measuring cup (mL)",
      "Knife and cutting board (adult only), ruler with millimeters",
      "Paper towels",
      "Timer",
      "Thermometer (optional)"
    ],
    safety: [
      "An adult cuts all potato samples.",
      "Do not eat the potato pieces or drink the solutions. Throw everything away when finished.",
      "Wash your hands after the lab. If salt water gets in your eyes, rinse with water."
    ],
    independent: "Salt concentration: 0, 1, 2, 5, and 10 g of salt per 100 mL of water",
    dependent: "Percentage change in mass of each potato piece after 2 hours: (final − starting) ÷ starting × 100",
    controlled: [
      "Piece size (1 cm × 1 cm × 5 cm), without skin",
      "Pieces from the same potatoes, shared out evenly among the concentrations",
      "Solution volume (100 mL per cup)",
      "Water type and temperature (all cups in the same spot)",
      "Soaking time (2 hours)",
      "Blotting method before weighing (same paper towel roll for 5 seconds each side)"
    ],
    comparison: "Plain water (0 g salt) is the control.",
    repeat: "Use 3 pieces for each concentration, each in its own cup (15 cups total).",
    procedure: [
      "Make the solutions: for each concentration, stir salt into 300 mL of water until dissolved (0, 3, 6, 15, and 30 g of salt in 300 mL). Label each container.",
      "Pour 100 mL of each solution into 3 labeled cups (for example ‘5 g – A, B, C’).",
      "Adult step: peel the potatoes and cut 15 sticks, each 1 cm × 1 cm × 5 cm. Use a ruler as a guide so all pieces match. Keep the pieces covered with a damp paper towel until weighing.",
      "Mix up the pieces so that pieces from both potatoes and from different parts of each potato are spread across every concentration.",
      "Blot each piece lightly by rolling it on a dry paper towel for 5 seconds. Weigh it and record its starting mass. Put it straight into its cup.",
      "Start the timer once all pieces are in. Leave the cups in the same spot for 2 hours.",
      "After 2 hours, remove each piece, blot it the same way (5 seconds on a dry paper towel), and weigh it. Record the final mass.",
      "Calculate the percent change in mass for each piece. A gain is a positive number; a loss is negative.",
      "Gently bend one piece from each concentration and describe whether it feels stiff or floppy.",
      "Find the average percent change for each concentration."
    ],
    tables: [
      {
        title: "Potato mass",
        cols: ["Salt (g per 100 mL) & piece", "Starting mass (g)", "Final mass (g)", "Change (g)", "% change"],
        rows: ["0 – A", "0 – B", "0 – C", "1 – A", "1 – B", "1 – C", "2 – A", "2 – B", "2 – C", "5 – A", "5 – B", "5 – C", "10 – A", "10 – B", "10 – C"]
      },
      {
        title: "Averages",
        cols: ["Salt (g per 100 mL)", "Average % change", "Stiff or floppy?"],
        rows: ["0", "1", "2", "5", "10"]
      }
    ],
    graph: "Line graph: salt concentration (g per 100 mL) on the x-axis and average percent change in mass on the y-axis. Draw a line across at 0% so you can see gains and losses.",
    questions: [
      "Which concentrations led to gains in mass, and which led to losses?",
      "Use your graph to estimate the concentration where the pieces would neither gain nor lose mass. What does that point tell you about the potato cells?",
      "Why did you use percent change instead of just the change in grams?",
      "How might blotting too hard or too little change your results?",
      "How does the feel of the pieces (stiff or floppy) connect to the movement of water?"
    ],
    extension: "Keep the concentration the same and test soaking time (30 minutes, 1, 2, and 4 hours), or test sugar solutions instead of salt.",
    note: "Pieces from different potatoes, or different parts of one potato, can start with slightly different amounts of water. Sharing pieces out evenly helps. Blotting is never perfectly the same, so careful, matching blotting matters as much as careful weighing."
  },

  {
    id: "apple-browning",
    title: "Apple Browning Battle",
    difficulty: "Easy",
    category: "Food Science / Chemical Changes",
    themes: ["chemistry", "biology", "plants"],
    keywords: ["apple", "browning", "lemon juice", "lemon", "oxidation", "enzyme", "food science", "color", "acid", "fruit"],
    summary: "Dip apple slices in lemon-juice mixtures of different strengths and rate how brown they turn over two hours using a clear color scale.",
    time: { active: "About 1 hour", waiting: "2 hours of observations" },
    supplies: "2 apples of one variety, bottled lemon juice, measuring cups, plates, white index card, camera",
    question: "How does lemon-juice concentration affect apple browning?",
    investigating: "When an apple is cut, substances inside its cells mix with oxygen from the air, and the cut surface can turn brown. Lemon juice is an acid and may slow this change. In this experiment, you change only the lemon-juice concentration and rate the browning at set times using a clear scale.",
    materials: [
      "2 apples of the same variety (a variety that browns easily, such as Red Delicious or Gala)",
      "Bottled lemon juice, about 150 mL (one bottle)",
      "Water",
      "5 small bowls or cups, labeled",
      "Measuring cup or graduated cylinder (mL)",
      "Knife and cutting board (adult only), ruler",
      "15 small paper plates or one large tray, and paper towels",
      "Timer",
      "White index card with a black marker line and the words of the browning scale (your reference card)",
      "Phone or tablet camera"
    ],
    safety: [
      "An adult cuts the apples.",
      "Do not eat any tested apple slices. Throw them away when finished.",
      "Lemon juice stings in eyes and small cuts. Rinse with water if it splashes.",
      "Check for apple allergies in your group."
    ],
    independent: "Lemon-juice concentration of the dip: 0% (water only), 25%, 50%, and 100% lemon juice, plus an untreated group that is not dipped at all",
    dependent: "Browning score (0–4) at 0, 15, 30, 60, and 120 minutes",
    controlled: [
      "Apple variety, and slices shared evenly from both apples",
      "Slice thickness (1 cm)",
      "Dip time (1 minute) and draining (10 seconds on a paper towel)",
      "Same room, same lighting, and same distance from windows",
      "Photos taken from the same height beside the same reference card"
    ],
    comparison: "There are two comparison groups: untreated slices (not dipped) and water-dipped slices (0%). The water group shows how much just getting the slice wet matters.",
    repeat: "Use 3 slices per group (15 slices total).",
    procedure: [
      "Write your browning scale on the reference card before starting: 0 = same color as freshly cut; 1 = a few small tan spots or tan edges only; 2 = light tan over less than half the surface; 3 = tan or light brown over more than half; 4 = brown over most of the surface.",
      "Mix the dips in labeled bowls (100 mL each): 0% = 100 mL water; 25% = 25 mL lemon juice + 75 mL water; 50% = 50 mL + 50 mL; 100% = 100 mL lemon juice.",
      "Label 15 plates: Untreated A–C, 0% A–C, 25% A–C, 50% A–C, 100% A–C.",
      "Adult step: cut the apples crosswise into 1 cm slices, removing the seeds. Share the slices among the groups so each group gets slices from both apples and from both the top and bottom of the fruit.",
      "Work quickly: place the untreated slices on their plates right away. Dip each of the other slices in its bowl for 1 minute, drain for 10 seconds on a paper towel, and place it on its plate.",
      "Start the timer when the last slice is placed. Right away (0 minutes), photograph each group beside the reference card and score each slice.",
      "Score and photograph again at 15, 30, 60, and 120 minutes, always from the same height and in the same light.",
      "For a fairer score, have a partner who does not know which plate is which score the photos too. Use the average of the two scores.",
      "Find the average score for each group at each time."
    ],
    tables: [
      {
        title: "Browning scores (0–4)",
        cols: ["Group & slice", "0 min", "15 min", "30 min", "60 min", "120 min"],
        rows: ["Untreated – A", "Untreated – B", "Untreated – C", "0% – A", "0% – B", "0% – C", "25% – A", "25% – B", "25% – C", "50% – A", "50% – B", "50% – C", "100% – A", "100% – B", "100% – C"]
      },
      {
        title: "Average scores",
        cols: ["Group", "0 min", "15 min", "30 min", "60 min", "120 min"],
        rows: ["Untreated", "0% (water)", "25%", "50%", "100%"]
      }
    ],
    graph: "Line graph: time (minutes) on the x-axis and average browning score on the y-axis, with one line for each group.",
    questions: [
      "How did the untreated and water-dipped slices compare? What does that tell you about getting the slice wet?",
      "How did browning change as the lemon-juice concentration changed? Was there a point where more lemon juice made little difference?",
      "Did you and your partner always agree on the scores? Why are visual ratings only approximate?",
      "Why were slices from both apples shared out among every group?",
      "Lemon juice changes the taste. If you were packing apple slices for lunch, how could you use your results?"
    ],
    extension: "Keep the concentration the same and compare different apple varieties, or test other dips such as salt water or pineapple juice.",
    note: "Visual scores depend on judgment and on lighting. Writing the scale down first, using the same reference card in every photo, and having a second person score the photos make the ratings more consistent, but they are still approximate."
  },

  {
    id: "yeast-balloon",
    title: "Yeast Balloon Bakery",
    difficulty: "Medium",
    category: "Biology / Fermentation",
    themes: ["biology", "chemistry"],
    keywords: ["yeast", "balloon", "fermentation", "sugar", "carbon dioxide", "gas", "bread", "fungus", "living things", "microorganism"],
    summary: "Feed yeast different amounts of sugar in bottles with balloons on top, and measure how the balloons grow over an hour.",
    time: { active: "About 1.5 hours", waiting: "1 hour of measurements" },
    supplies: "Active dry yeast, sugar, 12 small plastic bottles, balloons, string, thermometer, funnel",
    question: "How does sugar concentration affect balloon inflation over time?",
    investigating: "Yeast is a tiny living fungus. When it has sugar and warm water, it breaks down the sugar and gives off carbon dioxide gas. This is fermentation, the same process that makes bread dough rise. The balloon catches the gas, so its size gives clues about how much gas was made. In this experiment, you change only the amount of sugar and measure the balloon's circumference every 10 minutes.",
    materials: [
      "12 identical small plastic bottles (about 500 mL) with narrow necks",
      "12 identical round balloons (latex-free if needed), pre-stretched",
      "Active dry yeast, about 36 g (about 5 packets)",
      "Granulated sugar, about 120 g",
      "Lukewarm tap water, about 35–40 °C",
      "Thermometer (°C)",
      "Measuring spoons, kitchen scale (g), and a graduated cylinder (mL)",
      "Small funnel (a paper funnel works)",
      "String and a ruler, or a flexible tape measure",
      "Masking tape and marker",
      "Timer",
      "Large tray to keep bottles together in one spot"
    ],
    safety: [
      "Never put a cap or lid on a bottle with an active mixture. Use only a stretchy balloon, which lets the bottle stay safe if a lot of gas is made.",
      "Do not eat or drink any mixture. Pour it down the sink with plenty of water when finished.",
      "Use lukewarm tap water only; check it with a thermometer.",
      "Use latex-free balloons if anyone is allergic. Remove balloons carefully, pointing the bottle away from faces."
    ],
    independent: "Amount of sugar in 100 mL of water: 0 g (no added sugar), 5 g, 10 g, and 20 g",
    dependent: "Balloon circumference (cm) at its widest point, measured every 10 minutes for 60 minutes",
    controlled: [
      "Yeast amount (3 g, about 1 teaspoon, per bottle)",
      "Water volume (100 mL) and starting temperature (35–40 °C)",
      "Same bottle shape and size",
      "Same balloon type, pre-stretched the same way",
      "Same spot in the room for all bottles",
      "Same swirling: 10 seconds right after adding the yeast"
    ],
    comparison: "The bottles with no added sugar (0 g) are the control. They show what the yeast does without sugar added.",
    repeat: "Set up 3 bottles for each sugar amount (12 bottles total).",
    procedure: [
      "Label the bottles: 0 g A–C, 5 g A–C, 10 g A–C, 20 g A–C.",
      "Pre-stretch every balloon by pulling it gently 5 times and blowing it up halfway once, then letting the air out.",
      "Using the funnel, add the right amount of sugar to each bottle.",
      "Check that the water is between 35 and 40 °C. Add 100 mL of water to each bottle and swirl until the sugar dissolves.",
      "Working quickly, add 3 g of yeast to one bottle, swirl for 10 seconds, and stretch a balloon over its neck. Do the same for each bottle. Write down the time each balloon goes on.",
      "Set all bottles together on the tray in the same spot.",
      "Every 10 minutes for 60 minutes, wrap the string around the widest part of each balloon, mark it, and measure the string length with the ruler. If a balloon is still flat, record 0.",
      "Write observations too, such as foam in the bottle.",
      "Find the average circumference for each sugar amount at each time."
    ],
    tables: [
      {
        title: "Balloon circumference (cm)",
        cols: ["Bottle", "0 min", "10 min", "20 min", "30 min", "40 min", "50 min", "60 min"],
        rows: ["0 g – A", "0 g – B", "0 g – C", "5 g – A", "5 g – B", "5 g – C", "10 g – A", "10 g – B", "10 g – C", "20 g – A", "20 g – B", "20 g – C"]
      },
      {
        title: "Average circumference (cm)",
        cols: ["Sugar (g)", "0 min", "10 min", "20 min", "30 min", "40 min", "50 min", "60 min"],
        rows: ["0", "5", "10", "20"]
      }
    ],
    graph: "Line graph: time (minutes) on the x-axis and average balloon circumference (cm) on the y-axis, with one line for each sugar amount.",
    questions: [
      "What happened in the no-sugar bottles? Why is that group useful?",
      "Which sugar amount had the largest balloons at 60 minutes? Did the same group lead the whole time?",
      "Did more sugar always mean bigger balloons? If not, what might explain it?",
      "A balloon has to stretch before it can grow, and circumference is not the same as volume. Why is circumference only an indirect measure of the gas?",
      "The water cooled during the hour. How might that have affected all of your bottles?"
    ],
    extension: "Keep the sugar the same and test water temperature (cool, lukewarm, and warm), or compare sugar with honey or flour.",
    note: "Balloon size is an indirect clue, not an exact measurement of gas volume: a balloon resists stretching at first, and some gas stays dissolved in the water. More sugar does not necessarily produce faster fermentation; very sugary water can make it harder for yeast to work. Let your data show what happened."
  },

  {
    id: "diy-periscope",
    title: "DIY Periscope Investigation",
    difficulty: "Medium",
    category: "Physics / Light and Reflection",
    themes: ["light", "engineering"],
    keywords: ["periscope", "mirror", "reflection", "light", "angle", "optics", "cardboard", "see over", "submarine"],
    summary: "Build a cardboard periscope with two small mirrors, then measure how tilting the top mirror changes where a target appears in your view.",
    time: { active: "About 2.5 hours", waiting: "None" },
    supplies: "Long cardboard box or carton, 2 small acrylic mirrors, protractor, skewer, tape, grid poster",
    question: "How does the angle of the upper mirror affect the position of a visible target?",
    investigating: "Light bounces off a mirror at the same angle that it hits it. A periscope uses two mirrors, each usually tilted at 45°, to send light down a tube and into your eye, letting you see over things. Seeing over a wall is the demonstration. In the experiment, you keep the lower mirror fixed, change only the upper mirror's angle, and measure which part of a target grid appears in the center of your view.",
    materials: [
      "1 long cardboard box or a clean, empty half-gallon milk or juice carton (about 30 cm tall)",
      "2 small acrylic (plastic) mirrors, about 5 cm × 7 cm, or glass mirrors with all edges covered in duct tape",
      "1 wooden skewer or pencil (pivot for the upper mirror)",
      "Protractor and a paper copy of a 30°–60° angle scale",
      "Duct tape, clear tape, and a hot-glue gun or strong double-sided tape (adult)",
      "Craft knife or scissors (adult)",
      "Thread or thin string (for crosshairs)",
      "Tall grid poster: 4 sheets of paper taped end to end (about 1 m tall), with a line every 2 cm labeled in cm from the bottom",
      "Tape measure, books or a box to hold the periscope steady"
    ],
    safety: [
      "Use acrylic mirrors, or cover every edge of a glass mirror with duct tape before handling.",
      "An adult cuts the windows and the pivot holes.",
      "Never point the periscope at the Sun or any bright light. Looking at the Sun through mirrors can damage your eyes.",
      "Do not walk around while looking through the periscope."
    ],
    independent: "Upper mirror angle (measured from the tube's long side): 35°, 40°, 45°, 50°, and 55°",
    dependent: "The grid line (height in cm) that appears at the center of the crosshairs, and whether the whole target can still be seen",
    controlled: [
      "Lower mirror fixed at 45°",
      "Same periscope tube size and window sizes",
      "Periscope held in the same spot by books, with the eye at the same viewing hole",
      "Target poster at the same distance (2 m) and height",
      "Same lighting"
    ],
    comparison: "45° (the usual periscope angle) is the reference setting. Compare the other angles with it.",
    repeat: "Do 3 trials at each angle. Between trials, move the mirror away and set the angle again.",
    procedure: [
      "Adult step: cut a square window about 5 cm wide near the top on one side of the box, and another near the bottom on the opposite side.",
      "Fix the lower mirror inside the bottom of the box at 45°, facing the bottom window, using the protractor and tape or glue. Look in the bottom window: you should see straight up the tube.",
      "Adult step: poke a hole through both sides of the box near the top window and push the skewer through. Tape the back of the upper mirror to the skewer so the mirror can tilt when the skewer is turned.",
      "Tape the angle scale on the outside of the box next to the skewer, and tape a paper pointer to the skewer end so you can set the angle.",
      "Tape two threads across the bottom window in a + shape to make crosshairs. Cover the window with a card that has a small eye hole in the center so your eye is always in the same spot.",
      "Tape the grid poster to a wall 2 m away, with its middle level with the top window. Set the periscope upright between books so it cannot move.",
      "Set the upper mirror to 45°. Look through the eye hole and record which grid line is at the center of the crosshairs. Put a target sticker on the poster at window height and note whether the whole sticker is visible. If the crosshairs land off the poster, record ‘off grid.’",
      "Set the mirror to each of the other angles and record the same things.",
      "Repeat the whole set 2 more times, resetting the angle each time. Have a partner check your readings if possible."
    ],
    tables: [
      {
        title: "Grid line at the crosshairs",
        cols: ["Upper mirror angle (°)", "Trial 1 (cm)", "Trial 2 (cm)", "Trial 3 (cm)", "Average (cm)", "Whole target visible? (Y/N)"],
        rows: ["35", "40", "45", "50", "55"]
      }
    ],
    graph: "Line graph: upper mirror angle (°) on the x-axis and average grid height at the crosshairs (cm) on the y-axis.",
    questions: [
      "At 45°, where was the target in your view? How did that change at the other angles?",
      "Did the grid height change by about the same amount for each 5° step?",
      "At which angles could you still see the whole target? Why might part of it disappear?",
      "How did keeping your eye at the same hole make the measurements fairer?",
      "Why do you think most periscopes are built with both mirrors at 45°?"
    ],
    extension: "Keep both mirrors at 45° and change the length of the tube, or measure how wide an area you can see (the field of view) for tubes of different widths.",
    note: "Small mistakes in setting the angle or placing your eye can shift what you see, especially at the far end of the room. Using an eye hole, a fixed stand, and repeated settings reduces that error. Cardboard can bend, so check the lower mirror is still at 45° before each set."
  },

  {
    id: "domino-chain",
    title: "Domino Chain-Reaction Challenge",
    difficulty: "Easy",
    category: "Physics / Energy Transfer",
    themes: ["motion"],
    keywords: ["domino", "dominoes", "chain reaction", "spacing", "energy", "energy transfer", "speed", "falling", "toppling"],
    summary: "Line up a row of dominoes, knock over the first one, and measure how spacing between dominoes changes how long the chain takes to fall.",
    time: { active: "About 1.5 hours", waiting: "None" },
    supplies: "28 identical dominoes, paper strip spacing templates, ruler, tape measure, phone with slow-motion video",
    question: "How does domino spacing affect the time for a chain to fall?",
    investigating: "Each domino has stored energy because it stands up tall. When one tips, it falls into the next one and starts it falling, passing the motion down the line. Watching the chain fall is the demonstration. In the experiment, you change only the spacing between dominoes, using the same number of dominoes each time, and measure how long the whole chain takes to fall and whether it finishes.",
    materials: [
      "28 identical dominoes (one standard double-six set)",
      "Ruler with millimeters and a tape measure",
      "Long strips of paper (adding-machine tape or taped-together paper) for spacing templates",
      "Masking tape",
      "Pencil",
      "Phone or tablet that can record slow-motion video (strongly recommended), or a stopwatch",
      "A smooth, flat table or floor area"
    ],
    safety: [
      "Set up the chain away from table edges so dominoes do not fall on the floor or on toes.",
      "Keep dominoes out of your mouth and pick them all up when finished.",
      "Keep the work area clear of drinks and electronics."
    ],
    independent: "Spacing between dominoes (front face to front face): 1.5, 2.0, 2.5, 3.0, 3.5, and 4.0 cm",
    dependent: "Time (s) from when the first domino starts to tip until the last domino hits the table, and whether the chain finishes (how many dominoes fell)",
    controlled: [
      "Same 28 dominoes, all standing on their short ends",
      "Same surface (same table, same spot)",
      "Straight line, dominoes centered on the template marks",
      "Same starting push: a pencil eraser pressed slowly against the top of the first domino until it tips",
      "Same camera position and timing method"
    ],
    comparison: "No control group is needed. You are comparing spacings to each other.",
    repeat: "Do 3 trials at each spacing, setting the chain up fresh each time.",
    procedure: [
      "Measure a domino's height, width, and thickness and record them.",
      "Make a spacing template for each spacing: on a paper strip, draw a line every 1.5 cm (28 lines), and label it. Make templates for 2.0, 2.5, 3.0, 3.5, and 4.0 cm too.",
      "Tape the first template down on the table at least 10 cm from any edge.",
      "Stand one domino on each line, with its front face on the line. Check that the line of dominoes is straight.",
      "Measure the actual chain length from the front face of the first domino to the front face of the last domino and record it.",
      "Set the phone to slow-motion video, positioned to see the whole chain from the side. Start recording.",
      "Slowly push the top of the first domino with a pencil eraser until it tips.",
      "Use the video to find the time from when the first domino starts to tip to when the last one hits the table. (In many video apps you can step frame by frame and read the time.) If the chain stops, count how many dominoes fell.",
      "Repeat for 3 trials at this spacing, then test the other spacings in a mixed order."
    ],
    tables: [
      {
        title: "Chain results",
        cols: ["Spacing (cm)", "Chain length (cm)", "Trial 1 time (s)", "Trial 2 time (s)", "Trial 3 time (s)", "Average time (s)", "Dominoes fallen (out of 28) in each trial"],
        rows: ["1.5", "2.0", "2.5", "3.0", "3.5", "4.0"]
      },
      {
        title: "Optional: speed",
        cols: ["Spacing (cm)", "Chain length (cm)", "Average time (s)", "Speed (cm/s) = length ÷ time"],
        rows: ["1.5", "2.0", "2.5", "3.0", "3.5", "4.0"]
      }
    ],
    graph: "Line graph: spacing (cm) on the x-axis and average fall time (s) on the y-axis. Mark any spacing where the chain did not finish. Optional: a second graph of speed (cm/s) vs. spacing.",
    questions: [
      "How did the time for the chain to fall change as the spacing changed?",
      "Was there a spacing where the chain stopped before the end? How did that compare with the domino's height?",
      "Wider spacing also makes the whole chain longer. Why is time alone not the same as speed? Use your chain lengths to compare speeds.",
      "How did slow-motion video help compared with a stopwatch?",
      "Where does the energy that knocks over each domino come from?"
    ],
    extension: "Keep the spacing the same and compare surfaces (wood table, carpet, paper), or test a chain where each domino is a little larger than the one before.",
    note: "With only 28 dominoes, the whole chain may fall in about a second, which is too fast for accurate stopwatch timing. Use slow-motion video and read times from it. Calculate speed only if you measured the actual chain length, since small placement errors add up."
  },

  /* ===== Projects 76–100 (added 2026-12-16) ===== */

  {
    id: "aluminum-foil-boats",
    title: "The Unsinkable Aluminum Boat",
    difficulty: "Easy",
    category: "Engineering / Buoyancy",
    themes: ["engineering", "water"],
    keywords: ["boat", "aluminum foil", "foil boat", "penny", "pennies", "buoyancy", "displacement", "float", "sink", "hull", "load", "cargo"],
    summary: "Fold same-sized squares of aluminum foil into different hull shapes and add pennies one at a time to see which boat carries the most before it sinks.",
    time: { active: "45–60 minutes", waiting: "None" },
    supplies: "Aluminum foil, ruler, about 200 pennies, tub of water, kitchen scale",
    question: "How does the shape of an aluminum foil boat's hull affect how many pennies it can hold before it sinks?",
    investigating: "A boat floats when it pushes aside (displaces) enough water to balance its own weight plus its cargo. The bigger the space a hull encloses below the waterline, the more water it can push aside. You will build boats from identical foil squares, change only the hull shape, and count how many pennies each one carries before water pours in.",
    materials: [
      "Aluminum foil (regular kitchen foil, all from the same roll)",
      "Ruler, pencil, and scissors",
      "About 200 pennies (or identical metal washers)",
      "A tub, sink, or baking dish filled with water at least 8 cm deep",
      "Kitchen scale that measures in grams",
      "Paper towels and a towel to dry the pennies",
      "Masking tape and a marker for labels"
    ],
    safety: [
      "Foil edges can be sharp. Fold them over and handle them gently.",
      "Wipe up spilled water right away so no one slips.",
      "Wash your hands after handling a lot of coins."
    ],
    independent: "Hull shape: flat raft, square box, round bowl, and long canoe",
    dependent: "Maximum load before sinking: number of pennies and their mass in grams (g)",
    controlled: [
      "Foil square size (15 cm × 15 cm) and the same foil roll",
      "Same type of pennies, added one at a time",
      "Where each penny is placed (spread evenly across the bottom)",
      "Same water tub, depth, and temperature",
      "Gentle placement — never drop pennies in"
    ],
    comparison: "The flat raft (a foil square with only its edges turned up about 0.5 cm) is the baseline shape. Compare every other hull to it.",
    repeat: "Build and test 3 new boats of each shape. Use fresh foil every time.",
    procedure: [
      "Measure and cut at least 12 foil squares, each 15 cm × 15 cm.",
      "Before you start, weigh 10 dry pennies on the scale and divide by 10 to find the mass of one penny. Record it.",
      "Fold one square into each hull shape. Sketch each shape in your notebook and measure its floor size and wall height in centimeters.",
      "Gently set the first boat on the water and check that it floats level.",
      "Add pennies one at a time, spreading them evenly across the bottom of the boat. Wait 2 seconds after each penny.",
      "Stop when water comes over the side or the boat sinks. The last penny that sank it does not count — record the number of pennies the boat held just before it sank.",
      "Dry the pennies and the boat area. Use a fresh foil square for every trial.",
      "Test the shapes in a mixed order (raft, box, bowl, canoe, then repeat) until each shape has 3 trials.",
      "Multiply each penny count by the mass of one penny to find the load in grams. Then find the average for each shape."
    ],
    tables: [
      {
        title: "Pennies held",
        cols: ["Hull shape", "Floor size (cm × cm)", "Wall height (cm)", "Trial 1 (pennies)", "Trial 2 (pennies)", "Trial 3 (pennies)", "Average (pennies)", "Average load (g)"],
        rows: ["Flat raft", "Square box", "Round bowl", "Long canoe"]
      }
    ],
    graph: "Bar graph: hull shape on the x-axis and average load (g) on the y-axis.",
    questions: [
      "Which hull shape carried the most pennies? Which carried the fewest?",
      "How did the floor size and wall height of the best boat compare with the others?",
      "Where did the water first come in on each boat? What does that tell you about the walls or the load placement?",
      "All the boats used the same amount of foil. Why could some hold far more than others?",
      "How do you think the shape of a real cargo ship helps it carry heavy loads?"
    ],
    extension: "Keep the best hull shape, but compare spreading the pennies out with stacking them all in the center, or test the same shape in salt water.",
    note: "Pennies made after 1982 have a mass of about 2.5 g, while older pennies are heavier. Weighing your own pennies keeps your load measurements accurate."
  },

  {
    id: "disappearing-coin",
    title: "The Disappearing Coin",
    difficulty: "Easy",
    category: "Physics / Light and Refraction",
    themes: ["light", "water"],
    keywords: ["coin", "refraction", "bending light", "water", "cup", "appear", "hidden", "optics", "illusion", "depth"],
    summary: "Hide a coin behind the rim of a cup, then add water a little at a time and measure the depth at which the coin comes back into view.",
    time: { active: "About 30 minutes", waiting: "None" },
    supplies: "Opaque mug or cup, coin, ruler, measuring cup, water, a stand to rest your chin on",
    question: "How deep must the water in a cup be before a coin hidden by the rim becomes visible?",
    investigating: "Light bends (refracts) when it passes from water into air at a slant. Bending light can reach your eye from an object that a straight line would miss. You will keep your eye in exactly the same spot, add water in small steps, and record how much of a hidden coin you can see at each depth.",
    materials: [
      "An opaque (not clear) mug or cup with straight sides, about 8–10 cm tall",
      "A coin (a penny or quarter)",
      "A small piece of poster putty or tape to hold the coin in place",
      "A ruler and a permanent marker",
      "A measuring cup or graduated cylinder",
      "Water (room temperature)",
      "A chin rest: a stack of books or a box you can rest your chin on so your eye stays in one spot",
      "A partner to pour the water"
    ],
    safety: [
      "Wipe up spills right away.",
      "Pour slowly so the coin does not move."
    ],
    independent: "Water depth in the cup, added in 0.5 cm steps",
    dependent: "How much of the coin you can see, on a 0–4 scale (0 = hidden, 1 = just the edge, 2 = about half, 3 = most of it, 4 = the whole coin)",
    controlled: [
      "Same cup and coin, fixed in the same place near the far side of the bottom",
      "Same eye position (chin on the rest, same distance and height)",
      "Same lighting in the room",
      "Water poured gently down the side so the coin never moves"
    ],
    comparison: "The empty cup (0 cm of water) is the control. With no water, the coin must be completely hidden from your viewing spot.",
    repeat: "Repeat the whole test 3 times, emptying and drying the cup each time. If you can, have a second observer repeat it from their own chin rest.",
    procedure: [
      "Use the ruler and marker to draw a scale on the inside wall of the cup, every 0.5 cm from the bottom up.",
      "Stick the coin to the bottom of the cup with a small piece of putty, close to the side farthest from you.",
      "Set the cup on the table and build a chin rest in front of it. Rest your chin and look over the rim. Slide the cup back until the rim just barely hides the coin. Mark the cup's position on the table with tape.",
      "Measure and record the distance from the chin rest to the cup and the height of your eye above the table.",
      "Keep your chin on the rest. Your partner slowly pours water down the inside wall until it reaches the 0.5 cm mark.",
      "Without moving your head, rate how much of the coin you can see (0–4). Record it.",
      "Add water in 0.5 cm steps, rating the coin each time, until you can see the whole coin.",
      "Record the first depth where you could see any part of the coin (a rating of 1 or more). This is the minimum depth.",
      "Empty and dry the cup, check the coin and cup positions, and repeat for 3 trials. Find the average minimum depth."
    ],
    tables: [
      {
        title: "Coin visibility (0–4 scale)",
        cols: ["Water depth (cm)", "Trial 1 rating", "Trial 2 rating", "Trial 3 rating"],
        rows: ["0 (empty)", "0.5", "1.0", "1.5", "2.0", "2.5", "3.0", "3.5", "4.0", "4.5", "5.0"]
      },
      {
        title: "Minimum depth to see the coin",
        cols: ["Trial", "Minimum depth (cm)"],
        rows: ["1", "2", "3", "Average"]
      }
    ],
    graph: "Line graph: water depth (cm) on the x-axis and visibility rating (0–4) on the y-axis, with one line for each trial.",
    questions: [
      "At what average depth did the coin first appear?",
      "Did the coin appear all at once or a little at a time as the water got deeper?",
      "The coin never moved. Draw a diagram showing how light from the coin could reach your eye only after water was added.",
      "Why was it important to keep your chin on the rest the whole time?",
      "Where else have you seen water make something look closer to the surface or bent, like a straw in a glass?"
    ],
    extension: "Repeat the test with salt water or vegetable oil (with adult permission) and compare the minimum depth to plain water. Different liquids bend light by different amounts.",
    note: "The rating scale depends on judgment, so decide before you start exactly what each number means and use the same observer for all trials if possible."
  },

  {
    id: "plant-transpiration-bags",
    title: "Do Plants Sweat?",
    difficulty: "Easy",
    category: "Plant Science / Transpiration",
    themes: ["plants", "water"],
    keywords: ["transpiration", "plant sweat", "leaves", "water vapor", "condensation", "plastic bag", "sun", "shade", "stomata", "tree"],
    summary: "Tie clear plastic bags around leafy branches in the sun and in the shade and weigh how much water each one collects in a day.",
    time: { active: "About 45 minutes", waiting: "About 6 hours (one sunny day)" },
    supplies: "Clear zip-top bags, twist ties, kitchen scale, a leafy shrub or tree in sun and shade",
    question: "Does a leafy branch in full sunlight give off more water than a similar branch in the shade?",
    investigating: "Plants take in water through their roots and release water vapor through tiny pores in their leaves called stomata. This is called transpiration. You will trap that water vapor in clear bags around branches in sun and shade, then weigh the water the bags collect.",
    materials: [
      "6 clear plastic zip-top bags (same size, about 1 gallon)",
      "Twist ties or soft string",
      "A healthy leafy shrub or tree with branches in full sun and other branches in the shade (or two potted plants of the same kind, one moved into shade)",
      "Kitchen scale that measures to 0.1 g (or 1 g if that is what you have)",
      "Small pebble or washer for each bag (so water collects in one corner)",
      "Masking tape and a marker",
      "Notebook and a thermometer (optional, to record air temperature)"
    ],
    safety: [
      "Get permission before using any plant, and choose one you know is not poisonous. Avoid poison ivy, poison oak, and thorny plants.",
      "Do not pull hard on the branches or break them.",
      "Plastic bags are not toys. Keep them away from young children and pets.",
      "Wear sunscreen and a hat while working outside."
    ],
    independent: "Light condition: full sun or shade",
    dependent: "Mass of water collected in each bag after 6 hours, in grams (g). 1 g of water is about 1 mL.",
    controlled: [
      "Same kind of plant (the same shrub, if possible)",
      "Branches of similar size with about the same number of leaves (count them)",
      "Same type and size of bag, closed the same way",
      "Same start and end time",
      "Same scale and the same way of drying the outside of the bag"
    ],
    comparison: "An empty bag with a pebble, closed and hung in the sun next to the sunny branch. It shows how much moisture collects from the air alone, without a plant.",
    repeat: "Bag 3 branches in the sun and 3 branches in the shade, plus the empty control bag.",
    procedure: [
      "Choose a dry, sunny day. Pick 3 sunny branches and 3 shady branches that are about the same size. Count the leaves on each one and record it.",
      "Label each bag (Sun 1, Sun 2, Sun 3, Shade 1, Shade 2, Shade 3, Empty). Put one pebble in each bag.",
      "Weigh each dry, empty bag with its pebble and twist tie, and record the starting mass.",
      "In the morning, slide each bag over the end of its branch so the leaves are inside. Close it around the stem with the twist tie, gently but snugly. Let the corner with the pebble hang lowest.",
      "Close and hang the empty control bag near the sunny branches.",
      "Record the time and the weather. Leave the bags on for 6 hours. Check them every 2 hours and write what you see on the inside of the bags.",
      "After 6 hours, carefully remove each bag without spilling. Shake the water down into the pebble corner and close the bag right away.",
      "Wipe the outside of each bag dry and weigh it with its pebble and twist tie. Subtract the starting mass to find the mass of water collected.",
      "Find the average for the sun branches and the shade branches. Subtract the control bag's amount if it collected any water."
    ],
    tables: [
      {
        title: "Water collected",
        cols: ["Bag", "Number of leaves", "Start mass (g)", "End mass (g)", "Water collected (g)"],
        rows: ["Sun 1", "Sun 2", "Sun 3", "Shade 1", "Shade 2", "Shade 3", "Empty control"]
      },
      {
        title: "Averages",
        cols: ["Condition", "Average water collected (g)", "Average water per 10 leaves (g)"],
        rows: ["Sun", "Shade"]
      }
    ],
    graph: "Bar graph: light condition (sun, shade, empty control) on the x-axis and average water collected (g) on the y-axis.",
    questions: [
      "Which branches collected more water: the sunny ones or the shady ones?",
      "How much water did the empty control bag collect? Why was it important to include it?",
      "Did branches with more leaves collect more water? How did dividing by the number of leaves make the comparison fairer?",
      "Besides sunlight, what other conditions in the sun could have increased the amount of water collected?",
      "Where does the water that a plant releases come from, and why does transpiration matter to the plant?"
    ],
    extension: "Repeat the test on a cloudy day and a sunny day, or compare plants with large, thin leaves and plants with small, waxy leaves.",
    note: "Sunny spots are also warmer, so this test cannot fully separate the effect of light from the effect of heat. Recording the air temperature in both places helps you discuss this."
  },

  {
    id: "magnet-cardboard-distance",
    title: "Magnetic Force Challenge",
    difficulty: "Easy",
    category: "Physics / Magnetism",
    themes: ["electricity", "motion"],
    keywords: ["magnet", "magnetic force", "paper clip", "distance", "cardboard", "attraction", "magnetic field", "layers", "strength"],
    summary: "Stack layers of cardboard between a magnet and a chain of paper clips and find the thickest stack the magnet can still pull through.",
    time: { active: "30–45 minutes", waiting: "None" },
    supplies: "A strong magnet, cardboard squares, paper clips, ruler",
    question: "How does the distance between a magnet and a paper clip affect how strongly the magnet pulls?",
    investigating: "A magnet's pull gets weaker as you move farther away from it. You will place more and more layers of cardboard between a magnet and some paper clips. The cardboard works as a spacer, so each layer adds a measured amount of distance. You will count how many paper clips the magnet can hold through each thickness.",
    materials: [
      "1 strong magnet (a ceramic disc or bar magnet; keep the same magnet for the whole test)",
      "20 squares of thin cardboard, about 8 cm × 8 cm (cereal-box cardboard works well)",
      "About 30 identical small steel paper clips",
      "A ruler that measures millimeters",
      "Tape",
      "A table edge or a stack of books to hold the setup"
    ],
    safety: [
      "Keep strong magnets away from phones, credit cards, computers, and anyone with a pacemaker.",
      "Do not let two strong magnets snap together near your fingers.",
      "Keep small magnets away from young children. They are dangerous if swallowed."
    ],
    independent: "Distance between the magnet and the paper clips, set by the number of cardboard layers (0, 2, 4, 6, 8, 10, 12, 15, 20 layers), measured in millimeters",
    dependent: "Number of paper clips the magnet holds in a hanging chain through the cardboard",
    controlled: [
      "Same magnet, held the same way (same side facing the cardboard)",
      "Same size and type of paper clips",
      "Same cardboard squares",
      "Clips added one at a time to the bottom of the chain, without swinging"
    ],
    comparison: "Zero layers (the paper clips touching the magnet directly) is the control. It shows the magnet's full holding strength.",
    repeat: "Do 3 trials at every thickness.",
    procedure: [
      "Stack 10 cardboard squares and measure their total thickness in millimeters. Divide by 10 to find the thickness of one square. Record it.",
      "Tape the magnet flat to the underside of a book or tabletop edge so one face points straight down.",
      "With no cardboard, hang one paper clip from the magnet, then hook more clips onto the bottom of the chain, one at a time. Stop when the chain falls. Record the most clips it held.",
      "Hold 2 cardboard squares flat against the magnet's face with a strip of tape. Repeat the paper clip chain test.",
      "Keep adding cardboard (4, 6, 8, 10, 12, 15, and 20 layers), testing each thickness 3 times.",
      "When the magnet cannot hold even one paper clip, add or remove one layer at a time to find the greatest number of layers that still holds a single clip. This is the maximum distance.",
      "Convert each number of layers to millimeters (layers × thickness of one square).",
      "Find the average number of clips held at each distance."
    ],
    tables: [
      {
        title: "Paper clips held",
        cols: ["Cardboard layers", "Distance (mm)", "Trial 1 (clips)", "Trial 2 (clips)", "Trial 3 (clips)", "Average (clips)"],
        rows: ["0", "2", "4", "6", "8", "10", "12", "15", "20"]
      },
      {
        title: "Maximum distance",
        cols: ["Greatest number of layers that still held 1 clip", "Maximum distance (mm)"],
        rows: [""]
      }
    ],
    graph: "Line graph: distance (mm) on the x-axis and average paper clips held on the y-axis.",
    questions: [
      "How did the number of paper clips held change as the distance increased?",
      "Did the pull drop by the same amount for each new layer, or did it change faster at some distances than others? Describe the shape of your graph.",
      "What was the maximum distance at which the magnet still held a paper clip?",
      "Do you think the cardboard blocked the magnetism, or was it just the distance? How could you test that?",
      "Why do refrigerator magnets hold one sheet of paper easily but slide off when you add a thick stack?"
    ],
    extension: "Repeat the test using plastic spacers or air gaps (using a stand to hold the clips) of the same thickness to see if the material matters, or compare two different magnets.",
    note: "Paper clips touching each other become weak magnets themselves, which is why a chain forms. Always hook new clips on the same gentle way so the test stays fair."
  },

  {
    id: "chalk-weathering",
    title: "Rock Weathering Simulator",
    difficulty: "Easy",
    category: "Earth Science / Weathering",
    themes: ["earth", "water"],
    keywords: ["weathering", "erosion", "chalk", "rock", "abrasion", "shaking", "rivers", "mechanical weathering", "mass", "breaking down"],
    summary: "Shake identical pieces of chalk in jars of water for different amounts of time, dry them, and measure how much mass each piece lost.",
    time: { active: "1–2 hours", waiting: "2–3 days for the chalk to dry" },
    supplies: "Sidewalk or school chalk, jars with lids, water, kitchen scale, coffee filters",
    question: "How does the length of time chalk is shaken in water affect how much of it wears away?",
    investigating: "Rocks tumbling in rivers and crashing in waves are broken down by rubbing and bumping against each other and against hard surfaces. This is called mechanical weathering, or abrasion. You will use chalk as a soft model rock, shake it in water for different lengths of time, and measure how much mass it loses.",
    materials: [
      "1 box of chalk (all the same brand and size; school chalk or sidewalk chalk)",
      "6 plastic jars or bottles with tight lids, all the same size (about 500 mL)",
      "Water",
      "Kitchen scale that measures to 0.1 g (or 1 g if that is what you have)",
      "Timer or stopwatch",
      "Coffee filters or paper towels and a strainer",
      "6 paper plates, labeled",
      "Masking tape and a marker",
      "A metronome app (optional, to keep the shaking speed steady)"
    ],
    safety: [
      "Use plastic jars, not glass, so nothing breaks if a jar is dropped.",
      "Hold the lid tightly while shaking and check that it is closed.",
      "Chalk dust can bother your eyes and nose. Weigh dry chalk gently and do not blow on it."
    ],
    independent: "Shaking time: 0, 1, 2, 4, and 8 minutes",
    dependent: "Mass lost by each chalk piece after drying, in grams (g) and as a percent of the starting mass",
    controlled: [
      "Same brand, size, and starting mass of chalk (break pieces to about the same length)",
      "Same jar type and amount of water (200 mL)",
      "Same shaking speed and motion (for example, 2 shakes per second with a metronome)",
      "Same soaking time for every piece (all pieces sit in water for 8 minutes total)",
      "Same drying place and drying time"
    ],
    comparison: "A chalk piece that soaks in water for the same total time but is never shaken (0 minutes). It shows how much chalk is lost just from getting wet, without abrasion.",
    repeat: "Test 3 pieces at each shaking time (a full test uses 15 pieces). If time is short, test one set of 5 first, then repeat it twice more.",
    procedure: [
      "Break chalk sticks so each piece is about 4 cm long. Label a paper plate for each piece.",
      "Weigh each dry piece and record its starting mass.",
      "Pour 200 mL of water into each jar and label the jars 0, 1, 2, 4, and 8 minutes.",
      "Drop one chalk piece into each jar at the same time, close the lids, and start the timer.",
      "Shake the 8-minute jar for the whole 8 minutes. Start shaking the 4-minute jar when 4 minutes are left, the 2-minute jar when 2 minutes are left, and the 1-minute jar for the last minute. A partner can help so every jar is shaken the same way. The 0-minute jar just sits.",
      "When 8 minutes are up, pour each jar through a strainer and gently lift out the largest chalk piece. Put it on its labeled plate.",
      "Let all the pieces dry indoors for 2–3 days, until their mass stops changing between two weighings a day apart.",
      "Weigh each dry piece. Subtract to find the mass lost, then divide by the starting mass and multiply by 100 to find the percent lost.",
      "Repeat with new chalk pieces until each shaking time has 3 trials. Find the averages."
    ],
    tables: [
      {
        title: "Chalk mass",
        cols: ["Shaking time (min) & trial", "Starting mass (g)", "Dry mass after (g)", "Mass lost (g)", "Percent lost (%)"],
        rows: ["0 – trial 1", "0 – trial 2", "0 – trial 3", "1 – trial 1", "1 – trial 2", "1 – trial 3", "2 – trial 1", "2 – trial 2", "2 – trial 3", "4 – trial 1", "4 – trial 2", "4 – trial 3", "8 – trial 1", "8 – trial 2", "8 – trial 3"]
      },
      {
        title: "Averages",
        cols: ["Shaking time (min)", "Average percent lost (%)"],
        rows: ["0", "1", "2", "4", "8"]
      }
    ],
    graph: "Line graph: shaking time (min) on the x-axis and average percent of mass lost (%) on the y-axis.",
    questions: [
      "How did the amount of chalk lost change as the shaking time increased?",
      "How much did the unshaken control piece lose? What caused that loss?",
      "Look at the shape of the pieces. How did their corners and edges change with more shaking?",
      "Why did you need to dry the chalk completely before weighing it?",
      "How is shaking chalk in a jar like what happens to rocks in a fast river or on a beach? How is it different?"
    ],
    extension: "Add a spoonful of small gravel to each jar and compare the mass lost with and without the gravel, or compare chalk with a harder material such as sugar cubes or soft rocks you collect.",
    note: "Chalk is a simplified model. It is much softer than most natural rock, so it wears away in minutes instead of over long periods of time. Real rocks also break down from ice, plant roots, and chemical changes."
  },

  {
    id: "cup-telephone-strings",
    title: "Cup Telephone Challenge",
    difficulty: "Easy",
    category: "Physics / Sound",
    themes: ["sound", "materials"],
    keywords: ["cup telephone", "string phone", "sound", "vibration", "string", "fishing line", "yarn", "communication", "listening", "waves"],
    summary: "Build cup telephones with different kinds of string and test what percent of a word list your partner hears correctly through each one.",
    time: { active: "About 45 minutes", waiting: "None" },
    supplies: "Paper cups, 3–4 kinds of string, paper clips, measuring tape, word cards",
    question: "Which string material carries sound best in a cup telephone?",
    investigating: "When you talk into a cup, your voice makes the bottom of the cup vibrate. A tight string carries those vibrations to the other cup, which vibrates the air near your partner's ear. You will build identical cup telephones with different strings and test how many words a listener understands through each one.",
    materials: [
      "8 identical paper cups (not waxed or foam)",
      "4 kinds of string, each cut 6 m long: cotton string, yarn, fishing line, and dental floss",
      "8 paper clips",
      "A sharp pencil or pushpin (adult help)",
      "Measuring tape",
      "Two lists of 20 short words that are not related to each other, written on cards (make several different lists)",
      "Earplug or cotton ball for the listener's other ear",
      "A partner and a quiet hallway or yard"
    ],
    safety: [
      "An adult should poke the holes in the cups.",
      "Keep strings out of walkways so no one trips, and never wrap string around a neck or hand.",
      "Fishing line can cut fingers when pulled tight. Hold the cups, not the line."
    ],
    independent: "String material: cotton string, yarn, fishing line, dental floss",
    dependent: "Percent of words the listener understands correctly (words correct ÷ 20 × 100)",
    controlled: [
      "String length (6 m between the cups)",
      "String tension (pulled straight and tight, not touching anything)",
      "Same type of cup, hole size, and paper clip knot",
      "Same speaker, speaking at a soft, steady whisper",
      "Same listener, with one ear covered",
      "Same number and kind of words, with a new word list each trial"
    ],
    comparison: "A trial with no string at all: the speaker whispers into an empty cup from the same 6 m distance. This shows how much the listener can hear through the air alone.",
    repeat: "Do 3 trials with each string, using a different word list each time.",
    procedure: [
      "Have an adult poke a small hole in the center of the bottom of each cup.",
      "For each string, thread one end through a cup from the outside and tie it to a paper clip inside so it cannot pull out. Do the same at the other end with a second cup.",
      "Label each telephone with its string type.",
      "Stand 6 m apart, measured with the tape. Pull the string straight and tight so it does not touch anything.",
      "The listener holds the cup over one ear and covers the other ear. The speaker whispers one word every 3 seconds from a word list while the listener writes down each word they hear.",
      "Count how many words the listener wrote correctly and calculate the percent.",
      "Repeat with a new word list for 3 trials with each string. Test the strings in a mixed order.",
      "Do the no-string comparison trials with the same distance and whisper.",
      "Find the average percent correct for each string."
    ],
    tables: [
      {
        title: "Words understood (out of 20)",
        cols: ["String", "Trial 1 (words)", "Trial 2 (words)", "Trial 3 (words)", "Average (words)", "Average percent correct (%)"],
        rows: ["Cotton string", "Yarn", "Fishing line", "Dental floss", "No string (comparison)"]
      }
    ],
    graph: "Bar graph: string material on the x-axis and average percent correct (%) on the y-axis.",
    questions: [
      "Which string carried the sound best? Which carried it worst?",
      "How did the cup telephones compare with whispering through the air alone?",
      "What did you notice about how stretchy or fuzzy each string was? How might that affect the vibrations?",
      "What happened if someone pinched the string or let it touch something? Why?",
      "What made this test hard to keep fair, and how did you deal with it?"
    ],
    extension: "Use the best string and test how length (2 m, 6 m, 10 m) or tension (loose, medium, tight) affects how many words get through.",
    note: "People speak at slightly different volumes even when they try not to. Whispering, using the same speaker, and mixing the order of the strings all help reduce that problem."
  },

  {
    id: "sundial-shadows",
    title: "Build Your Own Sundial",
    difficulty: "Easy",
    category: "Earth and Space Science / Sun and Shadows",
    themes: ["earth", "light"],
    keywords: ["sundial", "shadow", "sun", "earth rotation", "time", "gnomon", "compass", "direction", "noon", "astronomy", "day"],
    summary: "Build a simple sundial, then measure how the length and direction of its shadow change every hour throughout one sunny day.",
    time: { active: "About 1 hour total, spread over the day", waiting: "One sunny day (about 9 a.m. to 3 p.m.)" },
    supplies: "Stiff cardboard or a board, pencil or dowel, clay, ruler, compass, protractor",
    question: "How do the length and direction of a sundial's shadow change during one day?",
    investigating: "As Earth spins, the Sun appears to move across the sky from east to west. A stick's shadow points away from the Sun, so the shadow swings around and changes length as the day goes on. You will build a sundial, mark the tip of the shadow every hour, and measure its length and direction.",
    materials: [
      "A stiff square of cardboard or thin board, about 40 cm × 40 cm",
      "A straight pencil or wooden dowel, exactly 10 cm tall when standing (the gnomon)",
      "Modeling clay to hold the gnomon straight up",
      "A compass (or a compass app) to find north",
      "Ruler, protractor, and a fine marker",
      "Small stones or tape to keep the board from moving",
      "A flat, sunny spot that will not be shaded during the day",
      "A watch or clock"
    ],
    safety: [
      "Never look directly at the Sun, even for a second, and never look at it through anything.",
      "Wear sunscreen and a hat, and drink water if you are outside for a long time.",
      "Choose a safe spot away from traffic."
    ],
    independent: "Time of day (every hour from about 9:00 a.m. to 3:00 p.m.)",
    dependent: "Shadow length (cm) and shadow direction (degrees from north)",
    controlled: [
      "Same gnomon height (10 cm) standing straight up",
      "Board level and in the same position all day (tape its corners down)",
      "Same way of marking the very tip of the shadow",
      "Same location"
    ],
    comparison: "No separate control group is needed. Each hour is compared with the others. Your first reading at 9:00 a.m. is the starting point.",
    repeat: "Mark the shadow every hour. If you can, repeat on a second sunny day within a week, or take readings every 30 minutes for more data.",
    procedure: [
      "Push the gnomon into a ball of clay in the center of the board. Use the protractor to check that it stands straight up (90°). Measure its height (10 cm).",
      "Use the compass to draw a straight line from the gnomon toward north. Label it N. Label E, S, and W too.",
      "Set the board on a flat, sunny spot early in the day. Turn it so the N line points north. Tape or weight the corners so it cannot move.",
      "At the first reading, mark a dot at the very tip of the shadow and write the time beside it.",
      "Measure the shadow length from the base of the gnomon to the dot. Use the protractor at the base to measure the shadow's direction in degrees from the N line, going clockwise.",
      "Repeat every hour until about 3:00 p.m. Do not move the board between readings.",
      "Connect the dots with a smooth line and draw a straight line from the gnomon to each dot.",
      "Find the time when the shadow was shortest and the direction it pointed then."
    ],
    tables: [
      {
        title: "Shadow measurements",
        cols: ["Clock time", "Shadow length (cm)", "Shadow direction (degrees from north)", "Notes (clouds, etc.)"],
        rows: ["9:00 a.m.", "10:00 a.m.", "11:00 a.m.", "12:00 p.m.", "1:00 p.m.", "2:00 p.m.", "3:00 p.m."]
      }
    ],
    graph: "Line graph: time of day on the x-axis and shadow length (cm) on the y-axis. Optional: a second line graph of shadow direction (degrees) vs. time.",
    questions: [
      "When was the shadow the shortest? Was that exactly 12:00 p.m. by the clock?",
      "In which direction did the shadow point at its shortest? Why does it point that way?",
      "Did the shadow move the same number of degrees every hour? What does that tell you about how the Sun appears to move?",
      "What is actually moving: the Sun or Earth? Explain using your data.",
      "Could your sundial tell time accurately on another day of the year? What might change?"
    ],
    extension: "Repeat the readings a month later at the same times and compare the shadow lengths, or use your hourly lines to label your board as a working sundial.",
    note: "The shortest shadow happens at solar noon, when the Sun is highest. Solar noon is often not 12:00 on a clock because of time zones and daylight saving time."
  },

  {
    id: "ramp-friction-angle",
    title: "The Amazing Friction Test",
    difficulty: "Easy",
    category: "Physics / Friction",
    themes: ["motion", "materials"],
    keywords: ["friction", "static friction", "ramp", "angle", "slide", "surface", "sandpaper", "felt", "incline", "slip"],
    summary: "Cover a ramp with different surfaces and slowly raise it to find the angle at which the same block starts to slide.",
    time: { active: "About 45 minutes", waiting: "None" },
    supplies: "Smooth board, books, protractor or ruler, small block, 4 surface materials",
    question: "How does the type of surface affect the angle at which an object begins to slide down a ramp?",
    investigating: "Friction is a force that resists sliding between two surfaces. Before an object starts to move, static friction holds it in place. The steeper a ramp gets, the harder gravity pulls the object down the slope. You will find the angle where gravity finally wins on each surface. A higher angle means more friction.",
    materials: [
      "A smooth, flat board about 60 cm long (a shelf board or a stiff clipboard)",
      "4 surface materials big enough to cover the board: sandpaper, felt or cloth, wax paper, and aluminum foil",
      "Tape (or binder clips) to attach each surface",
      "A small wooden block or a sturdy closed box (the same object for every test)",
      "A protractor, or a phone angle-measuring app",
      "A ruler or meter stick",
      "A stack of thin books or a jar to raise the ramp slowly"
    ],
    safety: [
      "Keep fingers out from under the ramp when lowering it.",
      "Work on a table or the floor where the block cannot fall far."
    ],
    independent: "Ramp surface: bare board, sandpaper, felt, wax paper, aluminum foil",
    dependent: "Ramp angle (degrees) at which the block begins to slide",
    controlled: [
      "Same block, placed on the same face, at the same spot on the ramp",
      "Same ramp board and ramp length",
      "Raising the ramp slowly and steadily every time",
      "Surfaces clean and attached flat with no wrinkles"
    ],
    comparison: "The bare board with no covering is the baseline. Compare each covered surface to it.",
    repeat: "Do 5 trials on each surface.",
    procedure: [
      "Lay the board flat on a table. Tape the first surface material smoothly over the board.",
      "Place the block on the ramp, 10 cm from the top end, always on the same face.",
      "Slowly lift the top end of the board while the bottom end stays on the table. Raise it gradually so the angle increases a little at a time.",
      "Stop the moment the block starts to slide. Hold the board still at that position.",
      "Measure the angle with the protractor or angle app. If you do not have one, measure the height of the raised end and the length of the board along the table and record both.",
      "Lower the board, put the block back at its starting spot, and repeat for 5 trials.",
      "Change to the next surface and repeat. Test the bare board too.",
      "Find the average sliding angle for each surface."
    ],
    tables: [
      {
        title: "Sliding angles",
        cols: ["Surface", "Trial 1 (°)", "Trial 2 (°)", "Trial 3 (°)", "Trial 4 (°)", "Trial 5 (°)", "Average (°)"],
        rows: ["Bare board", "Sandpaper", "Felt", "Wax paper", "Aluminum foil"]
      }
    ],
    graph: "Bar graph: surface type on the x-axis and average sliding angle (°) on the y-axis.",
    questions: [
      "Which surface needed the steepest angle before the block slid? Which needed the smallest angle?",
      "What does a larger sliding angle tell you about the friction between the block and that surface?",
      "Were your 5 trials for each surface close together? What might have caused differences?",
      "Once the block started sliding, did it slow down, keep the same speed, or speed up? What does that suggest about friction while sliding compared with friction before sliding?",
      "Where would someone want high friction in real life? Where would they want low friction?"
    ],
    extension: "Keep the surface the same and test blocks covered with different materials (rubber, cloth, plastic), or add weight to the block to see if the sliding angle changes.",
    note: "Scientists compare friction using a number called the coefficient of static friction. You can calculate it from your angle: it equals the tangent of the sliding angle (use the tan button on a calculator). On the table, it also equals the raised height ÷ the horizontal distance along the table."
  },

  {
    id: "floating-egg-salt",
    title: "The Floating Egg Experiment",
    difficulty: "Easy",
    category: "Chemistry / Density",
    themes: ["chemistry", "water"],
    keywords: ["egg", "float", "salt water", "density", "buoyancy", "salt", "concentration", "sink", "solution", "dissolve"],
    summary: "Stir measured amounts of salt into water and find out how salty the water must be before a raw egg floats.",
    time: { active: "About 30 minutes", waiting: "None" },
    supplies: "Raw eggs, tall clear glass, salt, measuring spoons, kitchen scale, spoon",
    question: "How much salt must be dissolved in water to make a raw egg float?",
    investigating: "An object sinks if it is denser than the liquid around it and floats if it is less dense. A fresh egg is a little denser than tap water, so it sinks. Dissolving salt makes water denser. You will add salt in measured amounts and record the concentration at which the egg rises off the bottom and floats.",
    materials: [
      "3 raw eggs from the same carton",
      "A tall, clear glass or jar that holds at least 600 mL",
      "Measuring cup or graduated cylinder",
      "Water (room temperature)",
      "Table salt (about 150 g)",
      "Kitchen scale that measures in grams (or measuring spoons)",
      "A long spoon for stirring",
      "Paper towels"
    ],
    safety: [
      "Raw eggs can carry germs. Wash your hands with soap after touching them and wipe up any spills.",
      "Do not eat the eggs used in this experiment.",
      "Handle the eggs gently with a spoon so they do not crack."
    ],
    independent: "Amount of salt dissolved in 500 mL of water (added 10 g at a time)",
    dependent: "Egg position: sinks and lies flat, tilts or stands up on the bottom, hovers in the middle, or floats at the top",
    controlled: [
      "Same volume of water (500 mL) at room temperature",
      "Same glass",
      "Same kind of salt, fully dissolved before each check",
      "Eggs from the same carton",
      "Same way of lowering the egg in with a spoon"
    ],
    comparison: "Fresh water with no salt is the control. Record what the egg does in plain water first.",
    repeat: "Test 3 different eggs, each in a fresh glass of water.",
    procedure: [
      "Measure 500 mL of room-temperature water into the glass.",
      "Gently lower an egg into the plain water with a spoon. Record its position. This is the control.",
      "Lift the egg out with the spoon and set it on a paper towel.",
      "Weigh 10 g of salt, add it to the water, and stir until you cannot see any grains.",
      "Lower the egg back in and wait 10 seconds. Record its position using the four position words.",
      "Keep adding 10 g of salt at a time, stirring and checking the egg after each addition, until the egg floats at the top.",
      "Record the total salt added when the egg first rose off the bottom and when it first floated at the top.",
      "Calculate the concentration: grams of salt ÷ 500 mL × 100 = grams of salt per 100 mL of water.",
      "Repeat with the other two eggs in fresh water."
    ],
    tables: [
      {
        title: "Egg position as salt is added",
        cols: ["Total salt added (g)", "Egg 1 position", "Egg 2 position", "Egg 3 position"],
        rows: ["0 (control)", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100"]
      },
      {
        title: "Salt needed to float",
        cols: ["Egg", "Salt when it first rose off the bottom (g)", "Salt when it floated at the top (g)", "Concentration to float (g per 100 mL)"],
        rows: ["1", "2", "3", "Average"]
      }
    ],
    graph: "Bar graph: egg number on the x-axis and concentration needed to float (g per 100 mL) on the y-axis, with a bar for the average.",
    questions: [
      "How much salt did it take to make the eggs float on average?",
      "Did all three eggs float at the same concentration? What could explain any differences?",
      "What happened between sinking and floating? Why might an egg hover in the middle for a while?",
      "Why does adding salt change whether the egg floats, even though the egg did not change?",
      "Why do people float more easily in the ocean than in a swimming pool?"
    ],
    extension: "Compare an egg from a fresh carton with an older egg, or try sugar instead of salt and compare the amounts needed.",
    note: "An egg's density changes slightly as it ages because a small air pocket inside grows larger. That is why eggs from the same carton are used, and why your values may differ from a classmate's."
  },

  {
    id: "sunscreen-uv-beads",
    title: "Sunscreen vs. UV Radiation",
    difficulty: "Easy",
    category: "Physics / Light and Radiation",
    themes: ["light", "chemistry"],
    keywords: ["sunscreen", "uv", "ultraviolet", "uv beads", "spf", "sun", "radiation", "skin", "protection", "color change"],
    summary: "Spread different sunscreens on clear plastic over UV-sensitive beads, set them in the sun, and rate how much each bead changes color.",
    time: { active: "About 45 minutes", waiting: "None" },
    supplies: "UV-sensitive beads, clear plastic sheets, 3 sunscreens (different SPF), cotton swabs, sunny day",
    question: "How well do sunscreens with different SPF ratings block ultraviolet (UV) light from reaching UV-sensitive beads?",
    investigating: "Sunlight contains ultraviolet (UV) light, which we cannot see but which can burn skin. UV beads are white indoors and turn colorful when UV light hits them. You will cover beads with clear plastic, spread a measured layer of sunscreen on the plastic, and see how much UV gets through by rating each bead's color.",
    materials: [
      "UV-sensitive color-changing beads (about 20, all the same color)",
      "5 clear plastic sheets or zip-top bags (all the same kind), about 10 cm × 10 cm",
      "3 sunscreens with different SPF ratings (for example, SPF 15, 30, and 50), plus a moisturizing lotion with no SPF if you have one",
      "Cotton swabs",
      "Kitchen scale that measures to 0.1 g (or a measuring spoon)",
      "A sheet of dark paper and a white index card",
      "Colored pencils to make a color chart",
      "A timer",
      "A shady place and a sunny place nearby"
    ],
    safety: [
      "Never look directly at the Sun.",
      "Check that no one in your group is allergic to the sunscreens. Wash your hands after handling them.",
      "Wear sunscreen and a hat while you work outside."
    ],
    independent: "Barrier over the bead: clear plastic only, lotion with no SPF, SPF 15, SPF 30, SPF 50",
    dependent: "Bead color after 30 seconds in the sun, rated on a 0–4 color scale (0 = white, 4 = darkest color)",
    controlled: [
      "Same kind and color of bead",
      "Same plastic sheets",
      "Same amount of sunscreen (0.2 g) spread over the same area (5 cm × 5 cm)",
      "Same time in the sun (30 seconds) and same time of day",
      "Same observer rating the colors indoors right away"
    ],
    comparison: "A bead under clear plastic with nothing spread on it (untreated). It shows how dark the bead turns when almost all the UV gets through.",
    repeat: "Test 3 beads for each barrier, using a new sheet or fresh layer each trial.",
    procedure: [
      "Make a color chart: put one bead in the sun for 5 seconds, 15 seconds, and 60 seconds and draw its color each time with colored pencils. Label the colors 0 (white) to 4 (darkest).",
      "Draw a 5 cm × 5 cm square on each plastic sheet with a marker and label the sheets: untreated, no-SPF lotion, SPF 15, SPF 30, SPF 50.",
      "Weigh 0.2 g of each sunscreen or lotion and spread it evenly over its square with a cotton swab. Leave the untreated sheet bare.",
      "In the shade, set one white bead on the dark paper under the center of each square.",
      "Carry the paper and sheets into the sun together and start the timer.",
      "After 30 seconds, move everything back into the shade and immediately rate each bead using your color chart.",
      "Let the beads return to white indoors (a few minutes) before reusing them.",
      "Repeat for 3 trials and find the average rating for each barrier."
    ],
    tables: [
      {
        title: "Bead color ratings (0–4)",
        cols: ["Barrier", "Trial 1", "Trial 2", "Trial 3", "Average rating"],
        rows: ["Clear plastic only (control)", "Lotion with no SPF", "SPF 15", "SPF 30", "SPF 50"]
      }
    ],
    graph: "Bar graph: barrier type on the x-axis and average color rating (0–4) on the y-axis.",
    questions: [
      "Which barrier let the most UV light through? Which let the least?",
      "Did a higher SPF always give a lower color rating? Describe any surprises.",
      "How did the lotion with no SPF compare with the sunscreens and the untreated plastic?",
      "Why was it important to use the same amount of sunscreen over the same area?",
      "What do your results suggest about why people should reapply sunscreen and use enough of it?"
    ],
    extension: "Test whether sunscreen blocks less UV after it is rubbed with a damp cloth (like after swimming), or compare a cloudy day with a sunny day.",
    note: "This is a simplified comparison, not a real SPF test. Real SPF ratings are measured on human skin under laboratory conditions. UV beads also reach their darkest color quickly, so small differences between strong sunscreens may not show up."
  },

  {
    id: "spoon-heat-conduction",
    title: "The Heat Transfer Challenge",
    difficulty: "Easy",
    category: "Thermal Science / Conduction",
    themes: ["heat", "materials"],
    keywords: ["heat", "conduction", "conductor", "insulator", "spoon", "metal", "plastic", "wood", "butter", "melt", "thermal energy"],
    summary: "Stand metal, plastic, and wooden spoons in warm water and time how long it takes for a dab of butter on each handle to melt.",
    time: { active: "About 45 minutes", waiting: "None" },
    supplies: "Metal, plastic, and wooden spoons of similar size, butter, mug, warm water, timer",
    question: "Which spoon material conducts heat fastest: metal, plastic, or wood?",
    investigating: "Heat travels from warmer places to cooler places. In solids, it moves by conduction as fast-moving particles bump into their neighbors. Some materials (conductors) pass heat along quickly, and others (insulators) pass it slowly. You will time how long heat takes to travel up each spoon and melt a dab of butter.",
    materials: [
      "3 spoons of about the same length: stainless steel, plastic, and wood",
      "A large heat-safe mug or bowl",
      "Hot tap water or water warmed by an adult (about 60 °C — hot, not boiling)",
      "A kitchen thermometer",
      "Cold butter (or chocolate chips as a substitute)",
      "A small measuring spoon (1/4 teaspoon) to make equal butter dabs",
      "A ruler and a marker",
      "A timer or stopwatch",
      "A small plate and paper towels"
    ],
    safety: [
      "An adult must heat and pour the water. Never use boiling water.",
      "Do not touch the metal spoon until it has cooled — it can get hot.",
      "Set the mug on a stable, flat surface where it cannot be knocked over.",
      "Check for dairy allergies; use chocolate chips instead of butter if needed."
    ],
    independent: "Spoon material: metal, plastic, wood",
    dependent: "Time (seconds) until the butter dab melts enough to slide",
    controlled: [
      "Starting water temperature (about 60 °C, measured each trial)",
      "Same water depth in the mug",
      "Butter dabs of equal size placed the same distance above the water (8 cm)",
      "Spoons of similar length and thickness",
      "Same room temperature and butter straight from the refrigerator"
    ],
    comparison: "A butter dab of the same size on a plate beside the mug. It shows whether the room air alone melts the butter during the test.",
    repeat: "Do 3 trials. Let the spoons cool to room temperature and use fresh hot water each time.",
    procedure: [
      "Use the ruler to mark each spoon handle 8 cm above where the water level will be.",
      "Place equal-sized dabs of cold butter (a level 1/4 teaspoon rolled into a ball) on each mark. Put one more dab on a plate as the comparison.",
      "Have an adult fill the mug with hot water to the same depth each trial. Measure and record the water temperature.",
      "Stand all three spoons in the mug at the same time so their bowls are under water. Start the timer.",
      "Watch closely. Record the time when each butter dab slides or melts completely. If a dab has not melted after 15 minutes, record \"more than 900 s.\"",
      "Remove the spoons carefully. Let them cool, and wipe them clean.",
      "Repeat for 3 trials with fresh hot water and new butter dabs.",
      "Find the average melting time for each spoon."
    ],
    tables: [
      {
        title: "Butter melting times",
        cols: ["Spoon material", "Water start temp (°C)", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)"],
        rows: ["Metal", "Plastic", "Wood", "Plate (comparison)"]
      }
    ],
    graph: "Bar graph: spoon material on the x-axis and average melting time (s) on the y-axis.",
    questions: [
      "Which spoon melted its butter first? Which was slowest?",
      "Which materials are good conductors and which are good insulators, based on your data?",
      "Did the butter on the plate melt? How does that help you trust your results?",
      "Why do you think many cooking pots have metal bodies but plastic or wooden handles?",
      "What else could have affected your results, such as spoon thickness or water cooling down?"
    ],
    extension: "Compare spoons made of different metals (stainless steel, aluminum, copper or silver-plated) to see whether all metals conduct heat at the same rate.",
    note: "Stainless steel conducts heat more slowly than many other metals, such as aluminum or copper. Your results apply to your exact spoons, which may also differ in thickness."
  },

  {
    id: "shock-absorber-clay",
    title: "The Ultimate Shock Absorber",
    difficulty: "Easy",
    category: "Engineering / Impact and Energy",
    themes: ["engineering", "materials", "motion"],
    keywords: ["shock absorber", "cushion", "impact", "clay", "drop", "bubble wrap", "foam", "packaging", "energy", "deformation", "padding"],
    summary: "Drop identical clay balls onto different cushioning materials from the same height and measure how much each ball flattens.",
    time: { active: "About 1 hour", waiting: "None" },
    supplies: "Modeling clay, kitchen scale, meter stick, ruler, 4–5 cushioning materials",
    question: "Which cushioning material best protects an object from the force of an impact?",
    investigating: "When a falling object stops suddenly, a large force acts on it. Cushioning materials make the stop happen more gradually, which lowers that force. Soft modeling clay keeps a dent showing how hard it hit. You will drop identical clay balls onto different materials and measure the size of each flattened spot.",
    materials: [
      "Modeling clay that does not dry out (about 150 g)",
      "Kitchen scale that measures in grams",
      "Meter stick and tape",
      "A ruler that measures millimeters",
      "Cushioning materials cut to 15 cm × 15 cm: bubble wrap, a kitchen sponge, a folded towel (4 layers), craft foam, and a layer of cotton balls",
      "A hard floor or a cutting board (for the no-cushion comparison)",
      "Plastic wrap (to keep the clay clean)",
      "Notebook"
    ],
    safety: [
      "Drop the clay from a stable position. Do not stand on chairs to drop it.",
      "Keep the drop area clear so no one gets hit or trips.",
      "Wash your hands after handling modeling clay."
    ],
    independent: "Cushioning material: none (hard floor), bubble wrap, sponge, folded towel, craft foam, cotton balls",
    dependent: "Width of the flattened spot on the clay ball, in millimeters (mm)",
    controlled: [
      "Clay ball mass (20 g) and shape (rolled into a smooth ball)",
      "Drop height (1 m, measured from the bottom of the ball)",
      "Dropped, not thrown, with the same release",
      "Same thickness and size of each material",
      "Same hard floor under each material"
    ],
    comparison: "Dropping the clay ball directly onto the hard floor with no cushion. It shows the most flattening.",
    repeat: "Do 3 drops onto each material, rolling a fresh 20 g ball for each drop.",
    procedure: [
      "Weigh 20 g of clay and roll it into a smooth, round ball. Measure its starting width (diameter) in millimeters.",
      "Tape the meter stick to a wall or table leg so you can see the 1 m mark clearly.",
      "Place the first material on the hard floor below the meter stick. Lay a small square of plastic wrap on top so the clay does not stick.",
      "Hold the clay ball so its bottom is level with the 1 m mark. Let go without pushing.",
      "Pick up the ball carefully without squeezing it. Measure the width of the flat spot in millimeters.",
      "Roll a new 20 g ball for every drop (or re-roll the same clay into a perfect ball and check its mass).",
      "Repeat for 3 drops on each material, testing the materials in a mixed order.",
      "Do 3 drops onto the hard floor with no cushion.",
      "Find the average flat-spot width for each material."
    ],
    tables: [
      {
        title: "Flat spot widths",
        cols: ["Cushion material", "Trial 1 (mm)", "Trial 2 (mm)", "Trial 3 (mm)", "Average (mm)"],
        rows: ["None (hard floor)", "Bubble wrap", "Sponge", "Folded towel", "Craft foam", "Cotton balls"]
      }
    ],
    graph: "Bar graph: cushioning material on the x-axis and average flat-spot width (mm) on the y-axis.",
    questions: [
      "Which material protected the clay ball best? Which protected it least?",
      "How much did each material reduce the flattening compared with the hard floor?",
      "What did the best materials have in common? Think about how they squished or gave way on impact.",
      "Why was it important to use a fresh, round clay ball for every drop?",
      "Where are cushioning materials used to protect people or products in real life?"
    ],
    extension: "Test your best material at several thicknesses (1, 2, and 4 layers), or design a combination cushion that protects the clay even better.",
    note: "A smaller flat spot means a gentler stop. Cushions work by spreading the stop over a longer time and distance, which lowers the force on the falling object."
  },

  {
    id: "soil-pore-space",
    title: "The Invisible Air in Soil",
    difficulty: "Easy",
    category: "Earth Science / Soil",
    themes: ["earth", "water"],
    keywords: ["soil", "porosity", "pore space", "gravel", "sand", "air", "water", "groundwater", "particles", "spaces"],
    summary: "Fill cups with equal volumes of gravel, sand, and other materials and measure how much water it takes to fill the hidden spaces between the grains.",
    time: { active: "About 45 minutes", waiting: "None" },
    supplies: "Clear cups, gravel, sand, potting soil, dried beans, measuring cup or graduated cylinder",
    question: "Which material has the most open space (porosity) between its grains: gravel, sand, potting soil, or dried beans?",
    investigating: "Soil and gravel look solid, but there are tiny spaces filled with air between the grains. These spaces are called pores, and the percent of space they take up is called porosity. Pores hold water and air that plant roots need. You will measure how much water fills the pores in equal volumes of different materials.",
    materials: [
      "5 clear plastic cups, all the same size",
      "A measuring cup or graduated cylinder (marked in mL)",
      "Dry gravel or aquarium pebbles",
      "Dry sand",
      "Dry potting soil",
      "Dried beans or marbles (a large-grain comparison)",
      "Water",
      "A permanent marker and a spoon",
      "Paper towels and a tray to work on"
    ],
    safety: [
      "Wash your hands after handling soil.",
      "Work on a tray and wipe up spills so no one slips.",
      "Do not eat the dried beans."
    ],
    independent: "Type of material: gravel, sand, potting soil, dried beans",
    dependent: "Volume of water needed to fill the spaces in 200 mL of material, in mL, and porosity as a percent",
    controlled: [
      "Same volume of material in each cup (200 mL, filled to a line)",
      "Material completely dry at the start",
      "Material gently tapped down the same way (tap the cup 5 times on the table)",
      "Water poured slowly until it just reaches the top of the material",
      "Same type of cup"
    ],
    comparison: "An empty cup filled with water to the 200 mL line. It shows the volume of the cup with no material in it (100% open space).",
    repeat: "Do 3 trials for each material using fresh, dry material each time.",
    procedure: [
      "Use the measuring cup to pour 200 mL of water into one cup. Mark the water line on the outside and use it as a guide to mark the same line on all five cups. Empty and dry the cups.",
      "Fill a cup to the line with gravel. Tap it on the table 5 times and add more gravel if needed so the top is level with the line.",
      "Measure 200 mL of water in the graduated cylinder.",
      "Slowly pour water into the gravel until the water just reaches the top surface of the gravel. Pour slowly so air bubbles can escape.",
      "Read how much water is left in the cylinder. Subtract from 200 mL to find the volume of water you poured in. Record it.",
      "Calculate porosity: water poured in ÷ 200 mL × 100 = percent open space.",
      "Repeat with sand, potting soil, and dried beans.",
      "Repeat the whole test 3 times with fresh, dry material and find the averages."
    ],
    tables: [
      {
        title: "Water needed to fill the spaces (200 mL of material)",
        cols: ["Material", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)", "Porosity (%)"],
        rows: ["Gravel", "Sand", "Potting soil", "Dried beans", "Empty cup (comparison)"]
      }
    ],
    graph: "Bar graph: material on the x-axis and average porosity (%) on the y-axis.",
    questions: [
      "Which material had the highest porosity? Which had the lowest?",
      "Did the materials with bigger grains always have more open space? Use your data to explain.",
      "Some air bubbles may have stayed trapped between grains. Would that make your porosity too high or too low? Why?",
      "Potting soil and beans can soak up water into the grains themselves. How could that affect your measurement?",
      "Why is porosity important for plants, wells, and preventing floods?"
    ],
    extension: "Mix gravel and sand together in equal amounts and measure the porosity of the mixture. Predict first whether it will be higher or lower than each material alone.",
    note: "This method gives an estimate. Trapped air bubbles make porosity look lower than it really is, and materials that absorb water (such as potting soil and beans) can make it look higher. Pouring slowly and testing quickly help reduce both problems."
  },

  {
    id: "shadow-size-distance",
    title: "The Shadow Size Experiment",
    difficulty: "Easy",
    category: "Physics / Light and Shadows",
    themes: ["light"],
    keywords: ["shadow", "light", "flashlight", "distance", "size", "screen", "straight lines", "geometry", "projection", "optics"],
    summary: "Move a cardboard shape between a flashlight and a wall and measure how the shadow's height and width change with distance.",
    time: { active: "About 30 minutes", waiting: "None" },
    supplies: "Flashlight, cardboard cutout, meter stick or tape measure, wall or poster board, tape",
    question: "How does the distance between an object and a light source affect the size of the object's shadow?",
    investigating: "Light travels in straight lines. An object blocks some of those lines and makes a shadow on the screen behind it. You will keep the flashlight and the screen in the same places and move a cardboard shape between them, measuring how the shadow's size changes.",
    materials: [
      "A small, bright flashlight (an LED with a single small bulb works best)",
      "A cardboard shape exactly 10 cm tall and 6 cm wide (a rectangle or simple figure)",
      "A craft stick and clay to stand the shape upright",
      "A white wall or poster board taped upright for a screen",
      "A meter stick or tape measure taped to the table",
      "Books or a box to hold the flashlight steady",
      "A ruler and a pencil",
      "A dark room"
    ],
    safety: [
      "Do not shine the flashlight into anyone's eyes.",
      "Move carefully in the dark room, and keep cords and books out of walkways."
    ],
    independent: "Distance from the flashlight to the cardboard shape (20, 30, 40, 50, 60, 70, and 80 cm)",
    dependent: "Shadow height and width on the screen, in centimeters (cm)",
    controlled: [
      "Flashlight-to-screen distance stays 100 cm",
      "Same flashlight, height, and battery",
      "Same cardboard shape, kept facing the light straight on",
      "Shape centered on the beam at the same height",
      "Same dark room"
    ],
    comparison: "The real size of the shape (10 cm × 6 cm). Compare each shadow to it.",
    repeat: "Measure the shadow 3 times at each distance (move the shape away and back between measurements).",
    procedure: [
      "Tape the meter stick to the table with its 0 mark at the flashlight lens. Set the screen 100 cm away.",
      "Set the flashlight on books so its beam points straight at the center of the screen. Turn off the room lights.",
      "Stand the cardboard shape on its stick in clay. Place it 20 cm from the flashlight, centered in the beam and facing the light.",
      "Trace the top, bottom, and sides of the shadow lightly on the screen (or have a partner hold a ruler against it). Measure and record the height and width.",
      "Move the shape away and back to 20 cm, then measure again. Repeat for 3 measurements.",
      "Repeat at 30, 40, 50, 60, 70, and 80 cm.",
      "Find the average shadow height and width at each distance.",
      "Write down how blurry or sharp the shadow edges looked at each distance."
    ],
    tables: [
      {
        title: "Shadow size",
        cols: ["Light-to-object distance (cm)", "Height 1 (cm)", "Height 2 (cm)", "Height 3 (cm)", "Average height (cm)", "Average width (cm)", "Edges (sharp or blurry)"],
        rows: ["20", "30", "40", "50", "60", "70", "80"]
      }
    ],
    graph: "Line graph: light-to-object distance (cm) on the x-axis and average shadow height (cm) on the y-axis. Add a second line for width.",
    questions: [
      "How did the shadow's size change as the shape moved away from the flashlight and closer to the screen?",
      "Did the size change by the same amount every 10 cm? Describe the shape of your graph.",
      "At which distance was the shadow closest to the shape's real size?",
      "How did the sharpness of the shadow's edges change? Why might that happen?",
      "Draw a diagram with straight lines from the flashlight past the top and bottom of the shape to the screen. How does your diagram explain your data?"
    ],
    extension: "Multiply the average shadow height by the light-to-object distance for each row. Is the result about the same each time? Use your answer to predict the shadow size at 90 cm, then test your prediction.",
    note: "A flashlight with a large lens or several LEDs makes blurry shadow edges, which makes measuring harder. Measure to the middle of any fuzzy edge and do it the same way every time."
  },

  {
    id: "lung-model",
    title: "Build a Working Human Lung",
    difficulty: "Medium",
    category: "Human Body / Respiratory System",
    themes: ["biology", "engineering"],
    keywords: ["lung", "lungs", "breathing", "diaphragm", "respiratory system", "balloon", "air pressure", "human body", "anatomy", "model", "inhale"],
    summary: "Build a bottle-and-balloon model of the chest and measure how far the balloon lungs inflate when you pull the rubber diaphragm down different distances.",
    time: { active: "About 2 hours (including building)", waiting: "None" },
    supplies: "Plastic bottle, 3 balloons, straws or Y-connector, clay, large balloon or rubber glove, ruler",
    question: "How does the distance the diaphragm moves affect how much the model lungs inflate?",
    investigating: "When you breathe in, your diaphragm (a dome-shaped muscle under your lungs) tightens and moves down. This makes more space in your chest, so the air pressure inside drops and outside air rushes into your lungs. You will build a model chest and measure how much the balloon lungs grow when the rubber diaphragm is pulled down different distances.",
    materials: [
      "A clear, smooth-sided plastic bottle (1–2 L) with the bottom cut off (adult help)",
      "2 small balloons (the lungs) — use latex-free balloons if anyone has a latex allergy",
      "1 large balloon or a piece cut from a rubber glove (the diaphragm)",
      "A Y-shaped tube connector, or 3 flexible straws joined with tape (the windpipe and bronchi)",
      "Modeling clay (to seal the bottle's neck around the tube)",
      "Rubber bands and strong tape",
      "A short piece of string and a small bead or button (a pull handle for the diaphragm)",
      "A ruler, a strip of grid paper (1 cm squares), and a permanent marker",
      "A phone camera (optional, to photograph the balloons)"
    ],
    safety: [
      "An adult should cut the bottle. Cover the cut edge with tape so it is not sharp.",
      "Check for latex allergies before using balloons or gloves.",
      "Do not put the tubes in your mouth after others have used them."
    ],
    independent: "Distance the diaphragm is pulled down: 0, 1, 2, 3, and 4 cm",
    dependent: "Width of each balloon lung, in centimeters (measured against grid paper)",
    controlled: [
      "Same bottle model, balloons, and diaphragm",
      "Airtight seal at the neck (check the clay before each trial)",
      "Diaphragm pulled straight down from its center",
      "Measurement taken from the same viewing spot, level with the balloons",
      "Balloons stretched the same way before the test"
    ],
    comparison: "A trial with a small hole poked in the side of the bottle (taped shut again afterward). With a leak, the air pressure inside cannot drop, so this shows what happens without an airtight chest.",
    repeat: "Do 3 trials at each pull distance.",
    procedure: [
      "Have an adult cut the bottom off the bottle and tape the sharp edge.",
      "Gently blow up and release the two small balloons a few times to stretch them. Attach one to each branch of the Y-connector with rubber bands.",
      "Push the connector's single end up through the bottle's neck from the inside, so the balloons hang inside the bottle. Seal the neck all around the tube with clay so no air can leak.",
      "Cut the neck off the large balloon, stretch it over the open bottom of the bottle, and hold it tight with tape and a rubber band. Tape a string with a bead to the center of the diaphragm as a handle.",
      "Tape a strip of grid paper on the back of the bottle behind the balloons. Tape a ruler beside the bottom of the bottle to measure how far the diaphragm moves.",
      "Check the seal: pull the diaphragm down and watch the balloons grow. If they do not, fix the clay.",
      "With the diaphragm resting (0 cm), measure the width of each balloon against the grid. Record it.",
      "Pull the diaphragm down 1 cm and hold it. Measure each balloon's width again. Let go.",
      "Repeat for 2, 3, and 4 cm. Do 3 trials at each distance and find the average width.",
      "Poke a small hole in the side of the bottle, repeat the 4 cm pull once, and record what happens. Then tape the hole shut."
    ],
    tables: [
      {
        title: "Balloon lung width",
        cols: ["Diaphragm pulled down (cm)", "Left lung trial 1 (cm)", "Left lung trial 2 (cm)", "Left lung trial 3 (cm)", "Right lung trial 1 (cm)", "Right lung trial 2 (cm)", "Right lung trial 3 (cm)", "Average width (cm)"],
        rows: ["0 (resting)", "1", "2", "3", "4"]
      },
      {
        title: "Leak comparison",
        cols: ["Condition", "Diaphragm pulled down (cm)", "Average balloon width (cm)", "What you observed"],
        rows: ["Sealed bottle", "Bottle with a hole"]
      }
    ],
    graph: "Line graph: diaphragm pull distance (cm) on the x-axis and average balloon width (cm) on the y-axis.",
    questions: [
      "How did the balloon lungs change as the diaphragm was pulled down farther?",
      "Did each extra centimeter of pull make the balloons grow by the same amount?",
      "What happened when the bottle had a hole? Why did the seal matter?",
      "Which part of your model stands for the diaphragm, the windpipe (trachea), the bronchi, the lungs, and the chest? Make a labeled diagram.",
      "In what ways is this model different from real lungs and a real chest?"
    ],
    extension: "Measure the volume of air moved instead of the balloon width: connect the top tube to a soft tube leading into an upside-down, water-filled measuring cup in a tub of water, and measure how much water is pushed out when you release the diaphragm.",
    note: "Real lungs are not hollow balloons. They are spongy organs made of millions of tiny air sacs, and the ribs and chest muscles also help with breathing. The model shows only how the diaphragm changes the space and air pressure in the chest."
  },

  {
    id: "ocean-currents-model",
    title: "Ocean Currents in a Box",
    difficulty: "Medium",
    category: "Earth Science / Oceans",
    themes: ["earth", "water", "heat"],
    keywords: ["ocean currents", "density", "cold water", "warm water", "temperature", "convection", "food coloring", "sinking", "circulation", "ocean"],
    summary: "Release colored water of different temperatures into a clear tank of room-temperature water and time how fast each one flows along the bottom.",
    time: { active: "About 2 hours", waiting: "About 1 hour to chill water and let the tank settle" },
    supplies: "Clear plastic storage box, food coloring, ice, thermometer, syringe or turkey baster, ruler, timer",
    question: "How does the temperature of a water sample affect how quickly it sinks and flows along the bottom of a tank?",
    investigating: "Cold water is denser than warm water, so it sinks and slides underneath. In the ocean, cold, dense water near the poles sinks and spreads along the sea floor, helping drive deep currents around the world. You will release colored water at different temperatures into a still tank and time how fast the colored water travels along the bottom.",
    materials: [
      "A clear plastic storage box or small aquarium (at least 40 cm long)",
      "Room-temperature tap water to fill the box (let it sit for an hour so it is still and evenly warm)",
      "Blue and red food coloring",
      "4 cups for preparing water samples",
      "Ice and a refrigerator",
      "A kitchen thermometer",
      "A 60 mL needle-free syringe, turkey baster, or squeeze bottle with a short tube",
      "Masking tape, a ruler, and a marker",
      "A timer or stopwatch, and a phone to film (optional)",
      "White paper to tape behind the box so the colors show clearly"
    ],
    safety: [
      "Set the box on a sturdy table before filling it — water is heavy.",
      "Wipe up spills right away so no one slips.",
      "Food coloring stains. Wear old clothes and cover the table.",
      "An adult should handle any hot water."
    ],
    independent: "Temperature of the colored water sample: about 2 °C (ice water), 10 °C (cool), 22 °C (room temperature), and 40 °C (warm)",
    dependent: "Time (s) for the front of the colored water to travel 30 cm along the bottom of the tank (or whether it sinks at all)",
    controlled: [
      "Same tank water depth and temperature (measured before each trial)",
      "Same volume of colored water (50 mL) and same number of food coloring drops",
      "Released at the same spot and depth, at the same slow speed (over about 5 seconds)",
      "Tank water still before each trial (wait at least 5 minutes)",
      "Fresh tank water when the colors make it too cloudy to see"
    ],
    comparison: "Colored water at the same temperature as the tank (about 22 °C). It shows how the color moves by mixing alone, without a temperature difference.",
    repeat: "Do 3 trials at each temperature.",
    procedure: [
      "Tape white paper behind the box. Put a strip of tape on the side of the box along the bottom, with marks at the release spot and at 30 cm from it.",
      "Fill the box with room-temperature water to about 10 cm deep. Let it sit until still. Measure and record its temperature.",
      "Prepare 50 mL water samples: ice water (blue), cool water (blue), room-temperature water (red), and warm water (red, adult help). Add 5 drops of coloring to each and measure each temperature just before using it.",
      "Fill the syringe with the first sample. Hold its tip just under the surface at the release mark at one end of the tank.",
      "Push the sample out slowly over about 5 seconds and start the timer when you begin.",
      "Watch from the side. Record whether the color sinks, spreads, or floats, and the time when the front of the colored water reaches the 30 cm mark. If it never reaches it within 2 minutes, record that.",
      "Let the tank settle, or refill it with fresh room-temperature water if it gets too colorful.",
      "Repeat for 3 trials at each temperature in a mixed order.",
      "Find the average time for each temperature."
    ],
    tables: [
      {
        title: "Colored water travel",
        cols: ["Sample temperature (°C)", "Tank temperature (°C)", "Sinks, spreads, or floats?", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average time to 30 cm (s)"],
        rows: ["About 2 (ice water)", "About 10 (cool)", "About 22 (same as tank)", "About 40 (warm)"]
      }
    ],
    graph: "Bar graph or line graph: sample temperature (°C) on the x-axis and average time to travel 30 cm (s) on the y-axis. Mark any sample that never reached the bottom mark.",
    questions: [
      "Which water samples sank, and which stayed near the top?",
      "How did the temperature difference between the sample and the tank affect how fast the colored water moved along the bottom?",
      "What did the room-temperature comparison sample do? Why is that important?",
      "Draw a diagram of the tank showing how warm and cold water moved. How is this like currents in the real ocean?",
      "What made this test hard to keep fair, and how could you improve it?"
    ],
    extension: "Keep the temperature the same and add salt instead (0, 5, 10, and 20 g per 100 mL of colored water) to see how saltiness affects sinking. Ocean currents depend on both temperature and salt.",
    note: "Real ocean currents are also pushed by wind and steered by the shape of the coastlines and the rotation of Earth. This model shows only one cause: differences in density between warm and cold water."
  },

  {
    id: "eye-model-lens",
    title: "Build a Working Human Eye",
    difficulty: "Medium",
    category: "Human Body / Light and Lenses",
    themes: ["light", "biology"],
    keywords: ["eye", "lens", "retina", "focus", "convex lens", "magnifying glass", "image", "upside down", "vision", "human body", "optics", "focal length"],
    summary: "Use a magnifying-glass lens and a paper screen as a model eye and measure where the image comes into focus for objects at different distances.",
    time: { active: "About 2 hours", waiting: "None" },
    supplies: "Magnifying glass, white card, flashlight, arrow cutout, meter stick, clay, dark room",
    question: "How does the distance of an object from a lens affect where its sharp image forms?",
    investigating: "In your eye, the cornea and lens bend light so that a sharp, upside-down image lands on the retina at the back of the eye. A magnifying glass is a convex lens that bends light in a similar way. You will build a model eye and measure how far behind the lens the image comes into focus as the object moves closer or farther away.",
    materials: [
      "A magnifying glass (a convex lens about 5–8 cm across)",
      "A white index card or white cardboard for the screen (the retina)",
      "Modeling clay or binder clips to stand the lens and screen upright",
      "A small flashlight",
      "Black cardstock with an arrow shape cut out (about 3 cm tall), taped over the flashlight (the object)",
      "A meter stick or tape measure taped to a long table",
      "A ruler for measuring image size",
      "A dark room",
      "A large paper or plastic bowl (optional, to build a model eyeball shell for display)"
    ],
    safety: [
      "Never use a lens to look at the Sun or to focus sunlight. It can burn your eyes, skin, or start a fire.",
      "Do not shine the flashlight into anyone's eyes.",
      "Handle glass lenses carefully so they do not break."
    ],
    independent: "Distance from the arrow (object) to the lens: 30, 40, 60, 80, 120, and 200 cm",
    dependent: "Distance from the lens to the screen when the image is sharpest (image distance, cm). Also record the image height and whether it is upright or upside down.",
    controlled: [
      "Same lens (the model eye's lens)",
      "Same flashlight and arrow object",
      "Lens, object, and screen lined up at the same height on the meter stick",
      "Same dark room",
      "Same person judging sharpness"
    ],
    comparison: "A far-away object, such as a window or a lamp across the room (more than 5 m away). The image distance for a very far object is close to the lens's focal length, which is a useful reference point.",
    repeat: "Find the sharp image 3 times at each object distance. Move the screen away and back each time.",
    procedure: [
      "Find the reference point: in a room with one window, hold the lens toward the window and move the white card behind it until a sharp image of the window appears on the card. Measure the lens-to-card distance. This is about the focal length.",
      "Tape the meter stick to the table. Stand the lens upright in clay at the 0 cm mark.",
      "Turn off the room lights. Set the flashlight with the arrow cutout 30 cm in front of the lens, pointing at it.",
      "Stand the white card behind the lens. Slide it slowly back and forth until the arrow's image is as sharp as possible.",
      "Measure the distance from the lens to the card. Record it, measure the image's height, and note whether it is upside down.",
      "Move the card away and find the sharp image again for 3 measurements.",
      "Repeat with the arrow at 40, 60, 80, 120, and 200 cm from the lens.",
      "If the image will not focus at 30 cm, the object is too close for your lens. Record that and move on.",
      "Find the average image distance at each object distance."
    ],
    tables: [
      {
        title: "Where the image focuses",
        cols: ["Object distance (cm)", "Image distance 1 (cm)", "Image distance 2 (cm)", "Image distance 3 (cm)", "Average image distance (cm)", "Image height (cm)", "Upright or upside down?"],
        rows: ["30", "40", "60", "80", "120", "200", "Far window (reference)"]
      }
    ],
    graph: "Line graph: object distance (cm) on the x-axis and average image distance (cm) on the y-axis.",
    questions: [
      "As the object moved closer to the lens, how did the image distance change?",
      "Was the image upright or upside down? Your retina gets an upside-down image too. What do you think your brain does?",
      "Your retina cannot move like the screen did. How do you think a real eye focuses on things at different distances?",
      "How did the image size change as the object moved closer?",
      "Why might some people need glasses to see near objects or far objects clearly?"
    ],
    extension: "Repeat the test with a second lens that is thicker or more curved (or a clear glass ball filled with water) and compare. A thicker lens bends light more, which is similar to how your eye's lens changes shape to focus on close objects.",
    note: "Your eye focuses by changing the shape of its flexible lens instead of moving the retina. A camera focuses by moving its lens. The model shows the same light-bending idea, but your real eye is far more complex and wonderfully designed."
  },

  {
    id: "tsunami-barriers",
    title: "Tsunami Defense Challenge",
    difficulty: "Medium",
    category: "Engineering / Earth Science",
    themes: ["engineering", "earth", "water"],
    keywords: ["tsunami", "wave", "seawall", "barrier", "coast", "flood", "breakwater", "mangrove", "reef", "run-up", "natural disaster", "engineering"],
    summary: "Make waves in a long tub with a sand beach and test which coastal barrier keeps the wave from running up the beach and reaching model houses.",
    time: { active: "About 3 hours (including building)", waiting: "None" },
    supplies: "Long plastic storage bin, sand, small board, rocks, craft sticks, clay, ruler, toy blocks",
    question: "Which type of coastal barrier best reduces how far a wave runs up a model beach?",
    investigating: "A tsunami is a series of powerful waves, usually caused by an undersea earthquake, that can rush far onto land. Coastal communities use seawalls, breakwaters, reefs, and coastal forests to protect themselves. You will build a model beach, make the same wave again and again, and measure how far it runs up the beach with different barriers in place.",
    materials: [
      "A long plastic storage bin, at least 60 cm long (longer is better)",
      "Damp sand (enough to build a sloped beach at one end)",
      "Water (about 3–5 cm deep in the open-water end)",
      "A flat board or stiff plastic paddle as wide as the bin (the wave maker)",
      "A wooden block taped to the bin floor as a stop for the paddle",
      "Barrier materials: a strip of clay or a plastic ruler (seawall), a pile of pebbles (breakwater), craft sticks or straws pushed into clay (coastal forest), and small rocks placed offshore (reef)",
      "10 small toy blocks or sugar cubes (model houses)",
      "Ruler, masking tape, and a marker",
      "A phone to film from the side (optional but helpful)"
    ],
    safety: [
      "Work outside or on a floor that can get wet. Wipe up spills right away.",
      "Do not fill the bin so full that it is too heavy to move — empty it before carrying it.",
      "Wash your hands after handling sand and rocks."
    ],
    independent: "Barrier type: no barrier, seawall, rock breakwater, coastal forest, offshore reef",
    dependent: "Wave run-up distance: how far up the beach the water reaches, in centimeters (cm). Also count the model houses that get wet or move.",
    controlled: [
      "Same beach slope and shape (rebuilt and smoothed to the same marks each trial)",
      "Same water depth (measured each trial)",
      "Same wave: paddle pushed the same distance, from the same starting line to the same stop block, at the same speed",
      "Barriers placed at the same distance from the shoreline",
      "Houses placed at the same spots each trial"
    ],
    comparison: "No barrier at all. It shows how far the wave runs up the beach when nothing protects the coast.",
    repeat: "Make 3 waves for each barrier, rebuilding the beach and resetting the houses between waves.",
    procedure: [
      "Build a smooth sand slope at one end of the bin that rises from the bin floor to about 8 cm high. Mark the shoreline (where the water meets the sand) with tape on the bin's side.",
      "Tape a ruler along the side of the beach, with 0 at the shoreline, so you can measure run-up distance.",
      "Place 10 model houses in two rows on the beach at marked spots.",
      "Pour water into the other end until it is about 4 cm deep. Measure and record the depth.",
      "Set the paddle at its starting line at the open-water end. Push it smoothly forward until it hits the stop block. This makes one wave.",
      "Watch the wave (film it if you can). Mark the farthest point the water reached on the beach and measure it. Count the houses that got wet or moved.",
      "Rebuild and smooth the beach, reset the houses, and let the water settle. Make 3 waves with no barrier.",
      "Build the first barrier at a marked spot just offshore from the shoreline. Make 3 waves and record the results.",
      "Test each barrier the same way. Find the average run-up distance and houses affected for each."
    ],
    tables: [
      {
        title: "Wave run-up",
        cols: ["Barrier", "Water depth (cm)", "Run-up trial 1 (cm)", "Run-up trial 2 (cm)", "Run-up trial 3 (cm)", "Average run-up (cm)", "Average houses wet or moved"],
        rows: ["No barrier", "Seawall", "Rock breakwater", "Coastal forest", "Offshore reef"]
      }
    ],
    graph: "Bar graph: barrier type on the x-axis and average run-up distance (cm) on the y-axis.",
    questions: [
      "Which barrier reduced the run-up the most? Which helped the least?",
      "Did any barrier get damaged or knocked over? Is a strong barrier always the best one?",
      "How did each barrier change the wave as it passed? Describe what you saw in your video.",
      "Why was it important to make every wave the same way?",
      "Real tsunami waves are far longer and more powerful than your model waves. How might that change which barrier works best?"
    ],
    extension: "Combine two barriers (such as a reef and a coastal forest) to see if they protect better together, or test the best barrier with bigger waves by pushing the paddle farther.",
    note: "Real tsunami waves can be hundreds of kilometers long and travel as fast as a jet across the open ocean, so no tub model can copy them exactly. This model compares how barriers affect small waves. Engineers use much larger wave tanks and computer models to plan real coastal defenses."
  },

  {
    id: "glacier-erosion",
    title: "Glacier Engineering Lab",
    difficulty: "Medium",
    category: "Earth Science / Glaciers and Erosion",
    themes: ["earth", "water"],
    keywords: ["glacier", "ice", "erosion", "scratches", "striations", "sand", "gravel", "rock", "debris", "valley", "clay", "landforms"],
    summary: "Freeze model glaciers with clean ice, sand, or gravel on the bottom, slide them across clay, and measure the depth of the grooves each one carves.",
    time: { active: "About 2 hours", waiting: "Overnight to freeze the glaciers" },
    supplies: "Small plastic containers, water, sand, gravel, modeling clay, rolling pin, toothpick, ruler",
    question: "How does the type of rock material frozen into a glacier's bottom affect how much it erodes the ground beneath it?",
    investigating: "A glacier is a huge, slowly moving body of ice. As it moves, rocks and sand frozen into its bottom scrape and grind the ground like sandpaper, leaving grooves called striations. You will engineer model glaciers with different materials frozen into them, slide each one across a clay surface the same way, and measure the grooves they carve.",
    materials: [
      "9 small, matching plastic containers (about 8 cm × 8 cm) to freeze the glaciers in",
      "Water and a freezer",
      "Fine sand, coarse sand, and small gravel (pea gravel or aquarium gravel)",
      "Modeling clay (about 500 g) and a rolling pin",
      "A tray or baking sheet to hold the clay surface",
      "A ruler and two craft sticks taped down as guides (so each glacier follows the same path)",
      "A toothpick and a ruler that measures millimeters (for measuring groove depth)",
      "A 500 g weight to set on top of each glacier (a can of food in a plastic bag)",
      "Oven mitts or gloves for handling ice",
      "A magnifying glass (optional)"
    ],
    safety: [
      "Wear gloves or use a towel when handling ice so your fingers do not get too cold.",
      "Wipe up melted water so no one slips.",
      "Wash your hands after handling sand, gravel, and clay."
    ],
    independent: "Material frozen into the glacier's bottom: none (clean ice), fine sand, coarse sand, gravel",
    dependent: "Average groove depth in the clay after 20 slides, in millimeters (mm). Also count the number of visible grooves.",
    controlled: [
      "Same glacier size and amount of water",
      "Same amount of each material (2 spoonfuls) frozen in the bottom layer",
      "Same clay thickness (rolled to 1.5 cm) and smoothness",
      "Same weight on top (500 g) and same number of slides (20) along the same 20 cm path",
      "Same sliding speed (one slide every 2 seconds)",
      "Glaciers tested straight from the freezer"
    ],
    comparison: "A glacier of clean ice with no rock material. It shows how much erosion the ice alone causes.",
    repeat: "Make 3 glaciers of each type and test each on a fresh, smoothed section of clay.",
    procedure: [
      "Pour 2 spoonfuls of fine sand, coarse sand, or gravel into the bottom of the containers (3 of each). Leave 3 containers empty for clean-ice glaciers.",
      "Add 2 cm of water to each container, label it, and freeze it overnight. The material should be frozen into the bottom of each glacier.",
      "Roll the clay to an even 1.5 cm thickness on the tray and smooth the top. Tape two craft sticks along the clay as guides to make a lane 9 cm wide and 20 cm long.",
      "Take one glacier out of its container (run warm water over the outside of the container for a few seconds if it sticks). Place it in the lane with the material side down.",
      "Set the 500 g weight on top. Slide the glacier forward 20 cm and back again — that is one slide. Do 20 slides at a steady pace.",
      "Remove the glacier. Count the visible grooves. Measure the depth of the 3 deepest grooves by standing a toothpick in each one, marking where the clay surface meets the toothpick, and measuring that length with the ruler.",
      "Smooth the clay or move to a fresh lane. Test the other glaciers in a mixed order.",
      "Find the average groove depth for each glacier type.",
      "Look at the bottom of each glacier when you finish. Record what happened to the frozen material."
    ],
    tables: [
      {
        title: "Glacier grooves",
        cols: ["Glacier type & trial", "Number of grooves", "Groove depth 1 (mm)", "Groove depth 2 (mm)", "Groove depth 3 (mm)", "Average depth (mm)"],
        rows: ["Clean ice – 1", "Clean ice – 2", "Clean ice – 3", "Fine sand – 1", "Fine sand – 2", "Fine sand – 3", "Coarse sand – 1", "Coarse sand – 2", "Coarse sand – 3", "Gravel – 1", "Gravel – 2", "Gravel – 3"]
      },
      {
        title: "Averages",
        cols: ["Glacier type", "Average number of grooves", "Average groove depth (mm)"],
        rows: ["Clean ice", "Fine sand", "Coarse sand", "Gravel"]
      }
    ],
    graph: "Bar graph: glacier type on the x-axis and average groove depth (mm) on the y-axis.",
    questions: [
      "Which glacier carved the deepest grooves? Which carved the shallowest?",
      "How did the clean-ice glacier compare with the ones carrying rock material?",
      "How did the size of the frozen material affect the number and shape of the grooves?",
      "Real glaciers leave long scratches on bedrock. What could a geologist learn by studying those scratches?",
      "How is your model different from a real glacier, which moves on its own under its huge weight?"
    ],
    extension: "Use the gravel glacier and test how the weight on top (0 g, 500 g, and 1,000 g) affects groove depth. A thicker glacier presses down harder on the ground.",
    note: "Real glaciers move by slowly flowing under their own enormous weight, often only a few centimeters to a few meters per day. Glaciers in places like Alaska, Greenland, and the Alps still shape valleys and leave scratched rock today."
  },

  {
    id: "heart-pump-model",
    title: "Build a Working Human Heart",
    difficulty: "Medium",
    category: "Human Body / Circulatory System",
    themes: ["biology", "engineering"],
    keywords: ["heart", "pump", "valve", "blood flow", "circulatory system", "heart rate", "beats per minute", "human body", "anatomy", "model", "pulse"],
    summary: "Build a jar-and-balloon heart pump with a one-way valve and measure how much colored water it pumps at different heart rates.",
    time: { active: "About 2 hours (including building)", waiting: "None" },
    supplies: "Plastic jar, 2 large balloons, 2 bendable straws, red food coloring, measuring cup, metronome app",
    question: "How does the pumping rate (heart rate) of a model heart affect how much fluid it pumps in one minute?",
    investigating: "Your heart is a muscle that squeezes about once every second, pushing blood out through your body. One-way valves inside it keep the blood flowing in only one direction. You will build a model heart chamber with a valve, pump it at different rates, and measure how much colored water it moves in one minute.",
    materials: [
      "A plastic jar with a wide mouth (about 500 mL)",
      "2 large balloons (use latex-free balloons if anyone has a latex allergy)",
      "2 bendable plastic straws",
      "Scissors and a pushpin (adult help)",
      "Tape and rubber bands",
      "Water with red food coloring (the blood)",
      "A large bowl (the body's supply of blood)",
      "A measuring cup or graduated cylinder to catch and measure the water pumped out",
      "A metronome app (to set the beat)",
      "A timer",
      "A tray or towel to catch spills"
    ],
    safety: [
      "An adult should cut the balloons and poke the holes.",
      "Check for latex allergies before using balloons.",
      "Food coloring stains — cover the table and wear old clothes.",
      "Do not drink the colored water."
    ],
    independent: "Pumping rate: 30, 60, 90, and 120 beats per minute (set with a metronome)",
    dependent: "Volume of water pumped out in 1 minute, in milliliters (mL)",
    controlled: [
      "Same model heart, jar, and straws",
      "Same starting water level in the jar (refilled before each trial)",
      "Same press depth on each beat (press the balloon down to a mark)",
      "Same person pressing, with the same hand",
      "Outlet straw always pointed into the measuring cup at the same height"
    ],
    comparison: "The model pumped at 60 beats per minute with the valve flap removed. It shows what happens to the flow direction without a one-way valve.",
    repeat: "Do 3 one-minute trials at each pumping rate.",
    procedure: [
      "Fill the jar about three-quarters full with red water.",
      "Cut the neck off one balloon and stretch the round part tightly over the jar's mouth. Hold it with a rubber band. This is the heart muscle.",
      "Have an adult poke two small holes in the balloon, about 3 cm apart. Push one straw through each hole so they reach into the water. The holes should fit tightly around the straws.",
      "Make a valve: cut a 3 cm piece from the neck of the second balloon. Slip it over the top end of the outlet straw so it hangs past the end like a floppy flap. Water can push out through it, but air and water cannot easily flow back in.",
      "Bend both straws over the edge of the tray. Put the outlet straw (with the valve) into the measuring cup. Put the other straw (the inlet) into the bowl of red water.",
      "Mark a press depth: put a ruler beside the jar and choose how far down you will press the balloon each time (for example, 2 cm).",
      "Set the metronome to 30 beats per minute. Press the balloon down to the mark on each beat and let it spring back. Pump for exactly 1 minute.",
      "Measure and record the water pumped into the measuring cup. Pour it back into the jar so the level matches the starting line.",
      "Repeat for 3 trials at 30, 60, 90, and 120 beats per minute.",
      "Remove the valve flap and run 3 trials at 60 beats per minute. Watch which way the water moves."
    ],
    tables: [
      {
        title: "Water pumped in 1 minute",
        cols: ["Pumping rate (beats per minute)", "Trial 1 (mL)", "Trial 2 (mL)", "Trial 3 (mL)", "Average (mL)", "Average per beat (mL)"],
        rows: ["30", "60", "90", "120", "60 without valve"]
      }
    ],
    graph: "Line graph: pumping rate (beats per minute) on the x-axis and average volume pumped per minute (mL) on the y-axis. Show the no-valve result as a separate bar or point.",
    questions: [
      "How did the volume pumped per minute change as the heart rate increased?",
      "Did the amount pumped per beat stay the same at faster rates? Why might it change?",
      "What happened without the valve? What job do the valves in your real heart do?",
      "Your heart beats faster when you exercise. Use your data to explain why that helps your body.",
      "How is your model different from a real heart, which has four chambers and two sides?"
    ],
    extension: "Find your own resting pulse and your pulse after one minute of jumping jacks. Compare how your real heart rate changes with the rates you tested on your model.",
    note: "A real heart has four chambers and four valves and works as two pumps side by side: one sends blood to the lungs, and the other sends it to the rest of the body. An adult's heart pumps about 5 liters of blood every minute while resting."
  },

  {
    id: "mars-rover-wheels",
    title: "Mars Rover Challenge",
    difficulty: "Hard",
    category: "Engineering / Space Exploration",
    themes: ["engineering", "electricity", "motion"],
    keywords: ["mars", "rover", "wheels", "terrain", "motor", "space", "nasa", "robot", "traction", "sand", "rocks", "planet", "vehicle"],
    summary: "Build a battery-powered rover and test which wheel design crosses a rocky, sandy model of Mars fastest without getting stuck.",
    time: { active: "6–8 hours (including building)", waiting: "None" },
    supplies: "Cardboard or foam board, 2 small gear motors, AA battery holder with switch, wheels, bottle caps, sand, rocks",
    question: "How does wheel design affect a model rover's ability to cross rough, sandy terrain?",
    investigating: "Rovers sent to Mars must cross loose sand, rocks, and slopes with no one nearby to push them out if they get stuck. Engineers test many wheel designs on model terrain before launch. You will build a small motorized rover, give it different wheels, and measure how quickly and reliably it crosses a model Mars course.",
    materials: [
      "Stiff cardboard or foam board for the chassis (about 15 cm × 20 cm)",
      "2 small DC gear motors (the yellow \"TT\" hobby motors work well) — or a rover kit",
      "A 2 × AA or 4 × AA battery holder with an on/off switch, and batteries",
      "Hookup wire and electrical tape (or the motor kit's connectors)",
      "A free-turning caster wheel or bead for the front (if using 2 motors)",
      "Wheel sets to compare (4 sets): smooth plastic wheels, wheels wrapped with rubber bands, wheels with cardboard paddles (grousers) glued around the rim, and larger-diameter wheels made from lids",
      "Hot glue (adult use) and craft sticks",
      "A long shallow box or tray (about 1 m long) for the terrain",
      "Sand, small rocks, and gravel to build the Mars course",
      "Masking tape, a meter stick, and a stopwatch",
      "Kitchen scale"
    ],
    safety: [
      "An adult should use the hot glue gun.",
      "Never connect a battery's + and − ends directly with a wire. It can get very hot.",
      "Take batteries out when you are not testing. Do not mix old and new batteries.",
      "Keep sand out of eyes. Work outside or over a tarp."
    ],
    independent: "Wheel design: smooth, rubber-band treads, paddle grousers, large-diameter",
    dependent: "Time (s) to cross the 1 m Mars course, and whether the rover finished or got stuck (success rate out of 5)",
    controlled: [
      "Same chassis, motors, batteries (fresh), and wiring",
      "Same total rover mass (add washers to make all designs equal, and record the mass)",
      "Same terrain layout, rebuilt to the same marks each trial",
      "Same start line and straight starting direction",
      "Same number of wheels and wheel width"
    ],
    comparison: "The smooth plastic wheels on a flat, hard surface (no sand or rocks). This shows the rover's top speed when nothing slows it down. Also compare every wheel design to the smooth wheels on the Mars course.",
    repeat: "Do 5 runs with each wheel design on the Mars course.",
    procedure: [
      "Build the chassis: glue the two motors under the back of the board, one on each side, with their shafts pointing out. Add a caster or bead under the front.",
      "Mount the battery holder on top. Connect each motor to the battery holder so both wheels turn forward when the switch is on. Test it on the floor.",
      "Build the terrain: fill the tray with 3 cm of sand. Add a field of small rocks in the middle third and a gentle sand ramp near the end. Mark the rock and ramp positions with tape so you can rebuild the course the same way.",
      "Attach the smooth wheels. Weigh the rover. Add washers so that every design will have the same total mass.",
      "Run the comparison test: time the rover across 1 m of flat floor, 3 times.",
      "Set the rover at the start line of the Mars course, switch it on, and start the stopwatch. Stop timing when its front crosses the finish. If it is stuck for 10 seconds or turns into a wall, record \"stuck\" and the distance it traveled.",
      "Smooth the sand and reset the rocks after each run. Do 5 runs with each wheel design, in a mixed order.",
      "Replace the batteries with fresh ones halfway through testing.",
      "For each design, find the average time for successful runs and the success rate (finished runs out of 5)."
    ],
    tables: [
      {
        title: "Mars course runs",
        cols: ["Wheel design", "Rover mass (g)", "Run 1 (s or stuck)", "Run 2 (s or stuck)", "Run 3 (s or stuck)", "Run 4 (s or stuck)", "Run 5 (s or stuck)", "Success rate (out of 5)", "Average time of successful runs (s)"],
        rows: ["Smooth", "Rubber-band treads", "Paddle grousers", "Large-diameter"]
      },
      {
        title: "Flat floor comparison",
        cols: ["Wheel design", "Trial 1 (s)", "Trial 2 (s)", "Trial 3 (s)", "Average (s)"],
        rows: ["Smooth (flat floor)"]
      }
    ],
    graph: "Double bar graph: wheel design on the x-axis, with one bar for success rate (out of 5) and one bar for average crossing time (s). Or make two separate bar graphs.",
    questions: [
      "Which wheel design crossed the Mars course most reliably? Which was fastest?",
      "Was the fastest design also the most reliable? Which would you choose for a real Mars mission, and why?",
      "Where on the course did rovers most often get stuck: the sand, the rocks, or the ramp?",
      "Why did you keep the total mass the same for every design?",
      "Real Mars rovers are controlled from Earth with a radio delay of several minutes. How would that change the way engineers design them?"
    ],
    extension: "Build a six-wheel rover with a flexible frame (like the rocker-bogie design used on real Mars rovers) and compare it with your best four-wheel design on the same course.",
    note: "Gravity on Mars is only about 38% as strong as on Earth, and Mars dust behaves differently from beach sand, so real rovers act differently than models. NASA's rovers Curiosity and Perseverance use six aluminum wheels with grousers to grip the ground."
  },

  {
    id: "weather-station",
    title: "Build a Functioning Weather Station",
    difficulty: "Hard",
    category: "Weather / Earth Science",
    themes: ["water", "earth", "engineering"],
    keywords: ["weather", "weather station", "anemometer", "barometer", "rain gauge", "wind vane", "thermometer", "forecast", "air pressure", "wind speed", "meteorology", "instruments"],
    summary: "Build a rain gauge, anemometer, wind vane, and jar barometer, record the weather twice a day for two weeks, and compare your readings with an official weather station.",
    time: { active: "4–5 hours to build + about 10 minutes twice a day", waiting: "14 days of weather readings" },
    supplies: "Plastic bottles, paper cups, straws, pencil, pushpin, glass jar, balloon, ruler, outdoor thermometer, compass",
    question: "How closely do homemade weather instruments match official weather data, and can changes in air pressure help predict rain?",
    investigating: "Meteorologists measure temperature, air pressure, wind, and rainfall to understand and forecast the weather. You will build your own set of instruments, take careful readings twice each day for two weeks, compare them with data from an official weather station, and look for patterns, such as whether falling air pressure comes before rain.",
    materials: [
      "Rain gauge: a clear, straight-sided plastic bottle with the top cut off and turned upside down as a funnel, a ruler, and tape",
      "Anemometer: 4 small paper cups, 2 straws, a pencil with an eraser, a pushpin, and a marker",
      "Wind vane: a straw, cardstock for the tail and point, a pushpin, and a pencil with an eraser",
      "Barometer: a glass jar, a large balloon, a rubber band, a straw, tape, and an index card with a scale marked in millimeters",
      "An outdoor thermometer",
      "A compass (or compass app)",
      "A shaded post, fence, or stake to mount the instruments, and a sturdy box or stand",
      "A stopwatch and a weather notebook",
      "Internet access (with permission) to look up official readings from the National Weather Service for your town"
    ],
    safety: [
      "An adult should cut bottles and help with pushpins.",
      "Never take readings during thunderstorms or high winds. Go inside if you hear thunder.",
      "Place instruments where no one will trip on them or be poked by them.",
      "Get permission before using the internet to look up weather data."
    ],
    independent: "Time — 14 days of changing weather (this is an observational study, so you do not control the weather)",
    dependent: "Temperature (°C), rainfall (mm), wind speed (rotations per minute, then estimated km/h), wind direction, and barometer pointer position (mm on the scale)",
    controlled: [
      "Instruments in the same locations the whole time",
      "Readings at the same two times each day (for example, 7:30 a.m. and 4:00 p.m.)",
      "Same method for every reading, written in your notebook before you start",
      "Thermometer always in the shade, about 1.5 m above the ground",
      "Barometer kept indoors in a spot with steady temperature, away from windows and heaters"
    ],
    comparison: "Official readings from the nearest National Weather Service station for the same days and times. They let you check how accurate your homemade instruments are.",
    repeat: "Take readings twice a day for 14 days (28 sets of readings).",
    procedure: [
      "Build the rain gauge: cut the top off the bottle, turn it upside down inside the bottom as a funnel, and tape a ruler along the side with 0 at the flat level of the bottom water. Pour in a little water to level the bottom and mark the new 0.",
      "Build the anemometer: cross two straws and pin them through their centers to the pencil's eraser so they spin freely. Tape a cup to each straw end, all facing the same way around. Color one cup so you can count turns.",
      "Build the wind vane: cut a cardstock arrow point and a larger tail, tape them to the ends of a straw, and pin the straw at its balance point to a pencil eraser. Mount it with a compass so you can mark N, E, S, and W below it.",
      "Build the barometer: stretch a piece of balloon tightly over the jar's mouth and seal it with a rubber band. Tape a straw flat on the balloon so it points sideways. Stand an index card scale beside the straw's tip.",
      "Mount the outdoor instruments in an open spot away from buildings and trees, with the thermometer in the shade.",
      "Twice a day: read the temperature, measure rainfall (then empty the gauge), count how many times the colored cup passes in 30 seconds and double it for rotations per minute, record the wind direction, and read the barometer pointer.",
      "Write a short description of the sky (sunny, cloudy, rain) with each reading.",
      "Each evening, look up and record the official temperature, rainfall, wind speed, and air pressure for your town at about the same times.",
      "After 14 days, make graphs and compare your readings with the official data.",
      "Look for patterns, such as what the barometer did in the 12–24 hours before each rainfall."
    ],
    tables: [
      {
        title: "Daily weather log (make one row for each reading)",
        cols: ["Date & time", "Sky", "Temperature (°C)", "Official temp (°C)", "Rainfall (mm)", "Official rainfall (mm)", "Anemometer (rotations/min)", "Official wind speed (km/h)", "Wind direction", "Barometer pointer (mm)", "Official pressure (hPa)"],
        rows: ["Day 1 a.m.", "Day 1 p.m.", "Day 2 a.m.", "Day 2 p.m.", "Day 3 a.m.", "Day 3 p.m.", "Day 4 a.m.", "Day 4 p.m.", "Day 5 a.m.", "Day 5 p.m.", "Day 6 a.m.", "Day 6 p.m.", "Day 7 a.m.", "Day 7 p.m."]
      },
      {
        title: "Instrument accuracy summary",
        cols: ["Instrument", "Average difference from official data", "Notes"],
        rows: ["Thermometer", "Rain gauge", "Anemometer", "Barometer (did it rise and fall with official pressure?)"]
      }
    ],
    graph: "Line graphs over the 14 days: your temperature and the official temperature on the same graph; your barometer reading and the official pressure on separate y-axes; and a bar graph of daily rainfall. Optional: a scatter plot of anemometer rotations per minute vs. official wind speed.",
    questions: [
      "Which of your instruments matched the official data most closely? Which matched least?",
      "Did your barometer pointer rise and fall at the same times as the official air pressure?",
      "What usually happened to the air pressure before it rained? How could this help you forecast the weather?",
      "Use your anemometer data and the official wind speeds to estimate how many km/h one rotation per minute stands for.",
      "What problems did your instruments have (such as leaks, sticking, or shade), and how could you improve them?"
    ],
    extension: "Use your data to make your own forecast for the next day each evening, then score how often you were right, or build a hygrometer to measure humidity.",
    note: "A jar barometer also responds to temperature changes because warm air inside the jar expands. Keeping it indoors where the temperature stays steady makes its readings more useful. Official stations use carefully calibrated instruments placed in standard ways."
  },

  {
    id: "robotic-hand",
    title: "Robotic Prosthetic Hand",
    difficulty: "Hard",
    category: "Engineering / Biomedical Design",
    themes: ["engineering", "biology", "materials"],
    keywords: ["prosthetic", "robotic hand", "hand", "fingers", "tendons", "joints", "grip", "biomedical engineering", "string", "straws", "human body", "design"],
    summary: "Build a cardboard hand with string tendons, give its fingertips different grip pads, and measure the heaviest cup each version can lift and hold.",
    time: { active: "5–6 hours (including building)", waiting: "None" },
    supplies: "Cardboard, straws, string, tape, hot glue, rubber bands, foam, plastic cup, washers, kitchen scale",
    question: "How does the material on the fingertips of a model prosthetic hand affect how much weight it can grip and lift?",
    investigating: "Your fingers bend when muscles in your forearm pull on tendons, which work like strings running through guides along your fingers. Engineers design prosthetic hands using similar ideas, along with grip surfaces that keep objects from slipping. You will build a cardboard hand with string tendons and test which fingertip material lets it hold the heaviest load.",
    materials: [
      "Stiff cardboard (cereal box or corrugated) for the hand",
      "Plastic straws cut into short pieces (tendon guides)",
      "Strong string or fishing line (5 pieces, about 40 cm each)",
      "Hot glue (adult use) and strong tape",
      "5 small beads or rings (finger pulls for each string)",
      "A cardboard tube (the forearm)",
      "Grip pad materials, cut to fingertip size: none (bare cardboard), rubber bands, craft foam, and lines of dried hot glue",
      "A lightweight plastic cup with a string handle",
      "Metal washers or coins (the load) and a kitchen scale",
      "A ruler, a marker, and a timer"
    ],
    safety: [
      "An adult should use the hot glue gun and help with cutting thick cardboard.",
      "Fishing line can cut fingers when pulled hard. Tie it to beads or rings and pull those instead.",
      "Keep the load cup low over a table so nothing falls far."
    ],
    independent: "Fingertip grip pad material: bare cardboard, rubber bands, craft foam, hot-glue ridges",
    dependent: "Greatest load mass (g) the hand can grip, lift 10 cm, and hold for 10 seconds",
    controlled: [
      "Same hand, joints, and tendon strings for every test (only the fingertip pads change)",
      "Same cup, gripped at the same height",
      "Same pull distance on the tendons (pulled to a marked line)",
      "Same person operating the hand",
      "Grip pads the same size and placed on the same part of each finger"
    ],
    comparison: "The bare cardboard fingertips with no grip pads. Compare every pad material to them.",
    repeat: "Do 3 trials for each grip pad material.",
    procedure: [
      "Trace your own hand on cardboard and cut it out. Mark three joints on each finger and two on the thumb, in the same places as your own knuckles.",
      "Score (lightly cut) a line across each joint on the back of the hand and gently bend each joint so it folds forward.",
      "Glue short straw pieces between the joints on the palm side of each finger, lined up from the fingertip down to the wrist.",
      "Tie a string to the tip of each finger and thread it down through its straw pieces to the wrist. Attach the hand to the cardboard tube and run the strings down through the tube. Tie a bead on the end of each string.",
      "Test it: pull each string and check that its finger curls. Fix any guides that bend the wrong way. Draw a line on the tube to mark how far you will pull the strings each time.",
      "Weigh the empty cup. Set the cup on the table and position the hand around it. Pull all strings together to the marked line to grip the cup.",
      "Lift the hand 10 cm and hold for 10 seconds. If it holds, add washers (10 g at a time) and try again.",
      "Record the greatest load (cup + washers, in grams) that was held for the full 10 seconds.",
      "Attach the next grip pad material to all five fingertips and repeat. Do 3 trials for each material, in a mixed order.",
      "Find the average greatest load for each material."
    ],
    tables: [
      {
        title: "Greatest load held for 10 seconds",
        cols: ["Grip pad material", "Trial 1 (g)", "Trial 2 (g)", "Trial 3 (g)", "Average (g)", "How did the cup slip or fall?"],
        rows: ["Bare cardboard", "Rubber bands", "Craft foam", "Hot-glue ridges"]
      }
    ],
    graph: "Bar graph: grip pad material on the x-axis and average greatest load held (g) on the y-axis.",
    questions: [
      "Which grip pad material let the hand hold the heaviest load? Which held the least?",
      "When the cup fell, did it slip out of the fingers or did the fingers straighten out? What does that tell you?",
      "How do the straw guides and strings in your model work like the tendons in your own hand?",
      "What everyday tasks would be hard to do with your model hand? How could you improve it?",
      "Why do you think engineers study the human hand when designing prosthetic hands?"
    ],
    extension: "Add elastic bands on the back of each finger so the fingers spring open when you release the strings, or try connecting the strings to a servo motor controlled by a simple microcontroller (with adult help).",
    note: "Modern prosthetic hands can use small motors controlled by sensors that detect electrical signals from the muscles in a person's arm. Even so, engineers still find it very hard to match the strength, speed, and gentle touch of a real human hand."
  },

  {
    id: "light-spectrometer",
    title: "Build a Light Spectrometer",
    difficulty: "Hard",
    category: "Physics / Light and Color",
    themes: ["light", "engineering"],
    keywords: ["spectrometer", "spectroscope", "spectrum", "rainbow", "light", "color", "diffraction", "cd", "dvd", "led", "fluorescent", "wavelength"],
    summary: "Build a cardboard spectrometer with a slit and a piece of a DVD, then compare the color patterns made by different light bulbs and screens.",
    time: { active: "About 4 hours (including building)", waiting: "None" },
    supplies: "Cereal box or cardboard tube, old DVD or CD, foil, tape, black paper, ruler, several kinds of light bulbs",
    question: "How do the color spectra of different light sources compare?",
    investigating: "White light is actually a mix of many colors. A spectrometer spreads light out into its colors so you can see which ones are present. Some light sources make a smooth, continuous rainbow, while others make separate bright bands. You will build a spectrometer and compare the spectra of different lights by recording which colors appear and where they fall on a scale.",
    materials: [
      "A cereal box or a long cardboard tube (about 30 cm)",
      "An old DVD or CD you are allowed to cut (a DVD gives a wider, clearer spectrum)",
      "Scissors and a craft knife (adult use)",
      "Aluminum foil or two razor-edged pieces of black tape (to make a narrow slit)",
      "Black paper or black marker (to darken the inside of the box)",
      "Tape and glue",
      "A clear plastic scale: millimeter marks printed or drawn on a strip of clear transparency (or on thin white paper)",
      "Light sources to compare: an incandescent or halogen bulb, an LED bulb, a fluorescent or compact fluorescent (CFL) bulb, a phone or computer screen showing all white, and daylight reflected from a white sheet of paper",
      "A phone camera (optional, to photograph the spectra through the viewing hole)",
      "Colored pencils"
    ],
    safety: [
      "Never point your spectrometer at the Sun or look at the Sun. Use only daylight reflected off white paper.",
      "An adult should cut the disc and use the craft knife. Cut discs can have sharp edges.",
      "Fluorescent bulbs contain a small amount of mercury. Do not handle them or let them break; leave them in their fixtures.",
      "Do not touch hot bulbs."
    ],
    independent: "Type of light source: incandescent, LED, fluorescent, phone screen, reflected daylight",
    dependent: "Which colors appear, whether the spectrum is continuous or has separate bright bands, and the position (mm on the scale) of each bright band",
    controlled: [
      "Same spectrometer, slit width, and scale",
      "Same viewing distance from each light source (about 1 m)",
      "Same room darkness (lights off except the source being tested)",
      "Spectrometer slit lined up the same way with each source",
      "Same observer"
    ],
    comparison: "Reflected daylight is the reference spectrum. Use its colors to check that your scale lines up the same way each time you view a new source.",
    repeat: "View each source 3 times, recording the band positions each time. Have a second observer check one source.",
    procedure: [
      "With an adult, cut a piece of DVD about 2 cm × 2 cm. If using a DVD, peel apart the two layers to get the clear plastic layer, which spreads light best. Handle it by the edges.",
      "At one end of the box, cut a small window and cover it with two pieces of foil whose straight edges are almost touching, leaving a slit about 1 mm wide.",
      "At the other end, cut a viewing hole and tape the DVD piece over it at an angle (about 45°). Darken the inside of the box with black paper or marker.",
      "Look through the viewing hole toward a light. Turn the disc piece until you see a bright spectrum off to one side. Tape it in place.",
      "Tape the clear scale where you see the spectrum (inside the box beside the viewing hole) so the colors fall across the millimeter marks.",
      "Point the slit at white paper lit by daylight (never at the Sun). Draw the spectrum with colored pencils and record where violet, blue, green, yellow, orange, and red appear on the scale.",
      "Turn off the room lights. View each other light source from 1 m away. Draw its spectrum, describe it as continuous or banded, and record the position of each bright band.",
      "Repeat each viewing 3 times and photograph the spectra through the viewing hole if you can.",
      "Find the average position of each bright band for each source."
    ],
    tables: [
      {
        title: "Spectrum observations",
        cols: ["Light source", "Continuous or bright bands?", "Colors seen", "Band positions trial 1 (mm)", "Band positions trial 2 (mm)", "Band positions trial 3 (mm)", "Average band positions (mm)"],
        rows: ["Reflected daylight (reference)", "Incandescent or halogen", "LED bulb", "Fluorescent or CFL", "Phone screen (all white)"]
      }
    ],
    graph: "Make a spectrum chart: draw a horizontal scale (mm) for each light source, stacked one above another, and color in where each light's colors and bright bands appear so they can be compared side by side.",
    questions: [
      "Which light sources made a smooth, continuous rainbow? Which made separate bright bands?",
      "Did all the \"white\" lights have the same colors in them? What was different?",
      "How did the phone screen's spectrum compare with the others? What might that tell you about how a screen makes white?",
      "Why was it important to use the same slit and scale for every source?",
      "Scientists use spectra to learn what faraway stars are made of. Why would the bands in a spectrum be useful for that?"
    ],
    extension: "Calibrate your scale using a fluorescent bulb, which has a bright green band at about 546 nanometers and a blue band at about 436 nanometers. Use those to estimate the wavelengths of bands in your other sources.",
    note: "A homemade spectrometer is not as precise as a laboratory instrument. Band positions may shift if the box bends or the scale moves, so check the reference spectrum often and handle the spectrometer gently."
  },

  {
    id: "seismograph-model",
    title: "Build a Working Seismograph",
    difficulty: "Hard",
    category: "Earth Science / Earthquakes",
    themes: ["earth", "engineering", "motion"],
    keywords: ["seismograph", "seismometer", "earthquake", "vibration", "waves", "pendulum", "amplitude", "shaking", "seismic", "geology", "recording"],
    summary: "Build a box-frame seismograph with a hanging marker pen, then measure how the recorded wave height changes when you drop a weight from different heights nearby.",
    time: { active: "About 5 hours (including building)", waiting: "None" },
    supplies: "Sturdy cardboard box, string, paper cup, washers or sand, felt-tip marker, adding-machine paper roll, ruler, a heavy book",
    question: "How does the strength of a model earthquake affect the height (amplitude) of the waves recorded by a homemade seismograph?",
    investigating: "A seismograph records ground shaking. A heavy weight hangs so that it tends to stay still while the frame and paper move with the ground. A pen on the weight draws the motion as a wavy line. You will build a seismograph, make controlled \"earthquakes\" by dropping a weight from different heights onto a table, and measure the size of the recorded waves.",
    materials: [
      "A sturdy cardboard box (about 30 cm tall), with one side cut open (adult help)",
      "A paper cup filled with sand or washers (the heavy mass), about 300 g",
      "String",
      "A felt-tip marker",
      "A roll of adding-machine paper (or long strips of paper taped end to end)",
      "Two cardboard tubes or dowels (to guide the paper)",
      "A sturdy table that can be shaken safely",
      "A heavy book or a 1 kg bag of rice (the earthquake source)",
      "A meter stick and a ruler that measures millimeters",
      "Tape, scissors, a pencil, and a metronome app",
      "Kitchen scale"
    ],
    safety: [
      "An adult should cut the box.",
      "Drop the weight only onto the table, never near fingers or feet. Keep hands clear.",
      "Use a small, sturdy table and do not drop the weight from higher than 40 cm."
    ],
    independent: "Drop height of the 1 kg weight: 5, 10, 20, 30, and 40 cm",
    dependent: "Amplitude of the recorded wave: the height of the largest wiggle from the center line, in millimeters (mm)",
    controlled: [
      "Same seismograph, mass (300 g), and string length",
      "Same dropped weight (1 kg) landing at the same spot (30 cm from the seismograph)",
      "Same table and the same paper speed (pulled 2 cm per metronome beat at 60 beats per minute)",
      "Marker touching the paper with the same light pressure",
      "No one bumping the table except the dropped weight"
    ],
    comparison: "A recording with no weight dropped (a quiet table). It shows the background line your seismograph draws when the ground is still.",
    repeat: "Record 3 drops at each height.",
    procedure: [
      "Have an adult cut one large side off the box so it stands open like a frame.",
      "Poke a hole in the center of the top. Hang the sand-filled cup from a string through the hole so it hangs about 2 cm above the box floor.",
      "Poke a small hole in the bottom of the cup and push the marker through so its tip just touches the floor of the box. Adjust the string so the tip barely touches.",
      "Lay the paper strip across the floor of the box, under the marker, so it can be pulled straight through. Use tubes or dowels at each side as guides.",
      "Set the box on the table and tape it down so it moves with the table. Mark the drop spot on the table 30 cm away.",
      "Make a quiet recording: start the metronome and pull the paper 2 cm on each beat for 10 beats. This is your background line.",
      "Hold the 1 kg weight 5 cm above the drop spot. Start pulling the paper, and on the third beat let the weight drop. Keep pulling for 7 more beats.",
      "Label the recording with the drop height and trial number.",
      "Repeat 3 times at each drop height (5, 10, 20, 30, and 40 cm).",
      "For each recording, draw a straight center line through the quiet part of the trace. Measure the height of the largest wiggle above the line in millimeters. Find the average for each drop height."
    ],
    tables: [
      {
        title: "Recorded wave amplitude",
        cols: ["Drop height (cm)", "Trial 1 (mm)", "Trial 2 (mm)", "Trial 3 (mm)", "Average amplitude (mm)", "How long the shaking lasted (beats)"],
        rows: ["0 (quiet table)", "5", "10", "20", "30", "40"]
      }
    ],
    graph: "Line graph: drop height (cm) on the x-axis and average wave amplitude (mm) on the y-axis.",
    questions: [
      "How did the wave amplitude change as the drop height increased?",
      "Did doubling the drop height double the amplitude? What does the shape of your graph show?",
      "Why does the heavy cup stay fairly still while the box moves? How does that let the pen record the shaking?",
      "How did the quiet-table recording help you measure the earthquake waves?",
      "Real seismographs record earthquakes from thousands of kilometers away. What does a seismograph need to be very sensitive?"
    ],
    extension: "Keep the drop height the same and move the drop spot farther away (30, 60, 90, and 120 cm) to see how distance from the source affects the recorded amplitude, or compare your recordings with a free seismometer app on a phone resting on the table.",
    note: "Your model records mostly side-to-side shaking of the table, not real ground motion. Scientific seismographs use very heavy or electronic sensors and record motion in three directions. Earthquake magnitudes are based on carefully measured amplitudes, and each step up on the scale stands for much stronger shaking."
  }

];

/* Low-cost additions: projects 101–125. Original 100 remain unchanged. */
PROJECTS.push(...[
  {
    "id": "pencil-eraser-battle",
    "title": "Pencil Eraser Battle",
    "difficulty": "Easy",
    "category": "Materials Science",
    "themes": [
      "materials"
    ],
    "keywords": [
      "eraser",
      "graphite",
      "pencil",
      "residue",
      "rubber",
      "vinyl"
    ],
    "summary": "Compare different erasers by rating remaining graphite darkness after equal erasing strokes.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "Pencil, paper, three erasers, ruler",
    "question": "Which eraser type removes graphite most effectively?",
    "investigating": "Erasers loosen graphite particles from paper. Different eraser materials may lift graphite differently or damage the paper. A controlled rating of remaining darkness helps compare their performance.",
    "materials": [
      "Three different erasers (for example pink rubber, white vinyl and art gum)",
      "One HB pencil",
      "One sheet of printer paper per test series",
      "Ruler, index card and a timer",
      "Optional phone camera or borrowed camera for identical-light photographs"
    ],
    "safety": [
      "Do not rub erasers against skin or blow dust toward faces.",
      "Keep eraser crumbs out of food and mouths."
    ],
    "independent": "Eraser type",
    "dependent": "Remaining graphite darkness (rating from 0 to 5)",
    "controlled": [
      "Same pencil, paper, identical mark length, starting darkness, number and pace of strokes, direction, erasing pressure and lighting."
    ],
    "comparison": "Compare three eraser types against one another; keep an un-erased reference mark rated 5.",
    "repeat": "Three fresh marks for each eraser.",
    "procedure": [
      "Draw nine 2 cm squares and fill them with 10 equally spaced pencil strokes using the same pencil and pressure; make an extra reference square.",
      "Make a rating scale on paper: 0 = clean paper, 1 = faint marks, 2 = light, 3 = medium, 4 = dark, 5 = same as un-erased reference.",
      "Label three marks for each eraser. Use a fresh clean part of each eraser.",
      "With the paper held flat, erase the first mark with exactly ten one-way strokes, using the same hand and gentle pressure.",
      "Rate the leftover graphite under the same light; do not rate paper damage as graphite. Photograph each square if desired.",
      "Repeat with the other erasers and two new squares per eraser. Change the test order each round to avoid practice effects.",
      "Find the mean darkness score for each type and compare."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Eraser type",
          "Trial 1 (0–5)",
          "Trial 2 (0–5)",
          "Trial 3 (0–5)",
          "Mean (0–5)"
        ],
        "rows": [
          "Rubber",
          "Vinyl",
          "Art gum"
        ]
      }
    ],
    "graph": "Bar graph: eraser type on x-axis and mean remaining darkness score on y-axis. Lower means cleaner.",
    "questions": [
      "Which eraser left the lowest score?",
      "Were repeated measurements consistent?",
      "How could you make the darkness scale less subjective?"
    ],
    "extension": "Repeat with another pencil grade, keeping the eraser constant.",
    "note": "The rating is relative, not an instrument reading; erasing pressure and initial mark darkness can vary."
  },
  {
    "id": "sticky-tape-showdown",
    "title": "Sticky Tape Showdown",
    "difficulty": "Easy",
    "category": "Materials Science",
    "themes": [
      "materials",
      "engineering"
    ],
    "keywords": [
      "tape",
      "adhesive",
      "load",
      "attachment",
      "peel",
      "strength"
    ],
    "summary": "Measure which tape holds a standardized hanging load without detaching.",
    "time": {
      "active": "50–60 minutes",
      "waiting": "None"
    },
    "supplies": "3 tapes, smooth board, paper cup, pennies or washers",
    "question": "Which household tape holds the greatest load on the same surface?",
    "investigating": "Tape sticks because adhesive contacts a surface. This fair test compares the mass supported by equal taped areas while avoiding changes in surface texture and load direction.",
    "materials": [
      "Three household tapes of comparable width",
      "Clean smooth board or rigid plastic panel",
      "Ruler, scissors, paper strips, paper cup and string",
      "Identical pennies or washers (up to 20), shallow catch tray"
    ],
    "safety": [
      "Use small loads only (maximum 20 pennies or 60 g of washers); place cup no more than 3 cm above tray.",
      "Keep hands out of the catch tray and avoid taping anything to people."
    ],
    "independent": "Type of tape",
    "dependent": "Largest number of coins held for 10 seconds before detachment (coins)",
    "controlled": [
      "Same 2 cm × 3 cm contact area, substrate, paper strip, cup, coin type, placement, pressure, rest time and load direction."
    ],
    "comparison": "Compare equal-sized tape samples of three types.",
    "repeat": "Three fresh tape strips per type.",
    "procedure": [
      "Tape the board upright against a sturdy low box, with a catch tray beneath.",
      "Cut each tape into strips of the same width and length (trim to 2 × 3 cm contact area).",
      "Tape a fresh paper strip to the board using the designated contact area, press for 10 seconds, then wait one minute.",
      "Hang the same empty lightweight cup from the free end so it is no more than 3 cm above the tray.",
      "Add one coin, wait ten seconds, and continue until the tape detaches or 20 coins have been held. Record the last number held for ten seconds.",
      "Clean and dry the surface the same way between fresh strips. Repeat three trials per tape and average the number supported."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Tape type",
          "Trial 1 (coins)",
          "Trial 2 (coins)",
          "Trial 3 (coins)",
          "Mean (coins)"
        ],
        "rows": [
          "Clear",
          "Masking",
          "Duct"
        ]
      }
    ],
    "graph": "Bar graph: tape type on x-axis, mean number of coins held on y-axis.",
    "questions": [
      "Which tape supported the most?",
      "What happens if the surface is dirty?",
      "Which samples reached the safety cap without failing?"
    ],
    "extension": "Compare tape adhesion to two safe surfaces, with the same tape.",
    "note": "If a tape holds the full safety limit, report ≥20 coins rather than guessing its breaking load."
  },
  {
    "id": "pinecone-weather-mystery",
    "title": "Pinecone Weather Mystery",
    "difficulty": "Easy",
    "category": "Plant Science",
    "themes": [
      "plants",
      "water"
    ],
    "keywords": [
      "pinecone",
      "moisture",
      "scales",
      "humidity",
      "hygroscopic"
    ],
    "summary": "Measure how pinecone scales respond to dry and damp conditions.",
    "time": {
      "active": "30 minutes setup and 15 minutes reading",
      "waiting": "1–2 days"
    },
    "supplies": "3 pinecones, ruler, bowls, water",
    "question": "How does moisture exposure affect pinecone width?",
    "investigating": "Pinecone scales contain layers of dead plant tissue that respond differently to water. Many pinecones close as they absorb moisture and open as they dry, without needing living muscles.",
    "materials": [
      "Three mature, dry, open pinecones of similar species and size (found outdoors with permission)",
      "Ruler marked in millimeters",
      "Three shallow bowls, water, paper towels and labels"
    ],
    "safety": [
      "Choose clean cones without insects or mold. Wash hands afterward.",
      "Never heat cones; dry them at room temperature."
    ],
    "independent": "Exposure condition (dry, after soaking, after air drying)",
    "dependent": "Widest pinecone diameter (mm)",
    "controlled": [
      "Same cone orientation, ruler, soak duration, water temperature, and drying location."
    ],
    "comparison": "Each pinecone is its own initial dry comparison.",
    "repeat": "Use three separate cones and three measurements per condition (one per cone).",
    "procedure": [
      "Label three naturally dry, open pinecones A, B and C.",
      "Mark the widest point and measure each cone's diameter perpendicular to its stem with the ruler.",
      "Submerge each cone in room-temperature water for 30 minutes; observe and then measure at the marked point.",
      "Put the cones on paper towels in the same well-ventilated spot for 24 hours. If still damp, extend drying equally up to 48 hours.",
      "Measure the same points again, recording the diameter in millimeters.",
      "Compare the mean diameters before soaking, after soaking and after drying; note which scales moved."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Condition",
          "Trial 1 (mm)",
          "Trial 2 (mm)",
          "Trial 3 (mm)",
          "Mean (mm)"
        ],
        "rows": [
          "Initially dry",
          "After 30 min soaking",
          "After re-drying"
        ]
      }
    ],
    "graph": "Bar graph: moisture condition on x-axis and mean diameter (mm) on y-axis.",
    "questions": [
      "Did cone width increase or decrease?",
      "Did the scales return to their original position?",
      "Why might opening during dry weather help release seeds?"
    ],
    "extension": "Observe a fourth cone over several ordinary dry-to-damp cycles.",
    "note": "Some cones stay closed, open differently or are damaged; use mature naturally open cones."
  },
  {
    "id": "rubber-band-stretch-lab",
    "title": "Rubber Band Stretch Lab",
    "difficulty": "Easy",
    "category": "Forces and Motion",
    "themes": [
      "motion",
      "materials"
    ],
    "keywords": [
      "elasticity",
      "extension",
      "rubber band",
      "force",
      "mass",
      "stretch"
    ],
    "summary": "Measure how small added masses change a rubber band's length.",
    "time": {
      "active": "40–50 minutes",
      "waiting": "None"
    },
    "supplies": "3 matching rubber bands, ruler, paper clips, coins",
    "question": "How does attached mass affect a rubber band's extension?",
    "investigating": "A stretched elastic material pushes or pulls toward its original shape. More force can cause more extension until the material no longer rebounds normally. Measure extension, not sound or pitch.",
    "materials": [
      "Three identical new rubber bands",
      "Ruler, paper clip hook, strong tape, stable low support",
      "Small identical coins, lightweight paper cup and shallow tray"
    ],
    "safety": [
      "Wear eye protection; do not pull or snap a rubber band by hand.",
      "Stop if a band exceeds twice its starting length or looks worn; cup must remain close to the tray.",
      "Use no more than 15 pennies and never attach bands to a person."
    ],
    "independent": "Number of added identical coins",
    "dependent": "Extension from unloaded cup length (mm)",
    "controlled": [
      "Same type and nominal length of band, cup, coin type, measuring points, load dwell time and room temperature."
    ],
    "comparison": "Record original length with empty cup as zero extension.",
    "repeat": "Three identical fresh bands, one trial per band at every load.",
    "procedure": [
      "Hang the first band securely from the low support and attach the empty cup.",
      "Measure its length with only the cup attached and write this baseline.",
      "Add five coins, wait 10 seconds and measure the new length. Subtract the baseline to find extension.",
      "Repeat with 10 then 15 total coins, stopping early if the safety limit is reached. Remove the coins gently.",
      "Repeat the entire sequence with two fresh matching bands; record stopped trials separately.",
      "Average each load condition using valid trials and compare how extension changes."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Added coins",
          "Trial 1 (mm)",
          "Trial 2 (mm)",
          "Trial 3 (mm)",
          "Mean (mm)"
        ],
        "rows": [
          "0",
          "5",
          "10",
          "15"
        ]
      }
    ],
    "graph": "Line graph: added coins on x-axis, mean extension (mm) on y-axis.",
    "questions": [
      "Does extension increase steadily or unevenly?",
      "Did bands recover after unloading?",
      "Why is this not a sound investigation?"
    ],
    "extension": "Compare the extension curves of two safe band sizes under the same loads.",
    "note": "Coins provide a mass proxy for downward gravitational force. Do not use the data to infer unlimited elastic behavior."
  },
  {
    "id": "sandcastle-challenge",
    "title": "The Sandcastle Challenge",
    "difficulty": "Easy",
    "category": "Earth Science / Materials Science",
    "themes": [
      "earth",
      "materials"
    ],
    "keywords": [
      "sand",
      "castle",
      "wet sand",
      "cohesion",
      "compression",
      "load"
    ],
    "summary": "Build identical sand towers with different water amounts and compare how much lightweight load they can hold.",
    "time": {
      "active": "60–90 minutes",
      "waiting": "None"
    },
    "supplies": "Clean play sand, measuring cups, mold, water, coins, tray",
    "question": "How does the amount of water affect the strength of compacted sand?",
    "investigating": "A little water can form bridges between grains and help them cling together. Too much water can change how the grains pack. This test measures how a small sand model supports a load.",
    "materials": [
      "About 2 L of clean play sand",
      "Measuring cup and teaspoon, water",
      "One small 100 mL cup as a mold",
      "Three shallow trays, a small flat cardboard cap, 20 identical coins"
    ],
    "safety": [
      "Use clean damp or coarse play sand; avoid creating dust or blowing it.",
      "Test on a tray at floor or table level; use at most 20 small coins.",
      "Wash hands and clean spills."
    ],
    "independent": "Water mixed into each 100 mL batch of sand (mL)",
    "dependent": "Largest number of coins supported for 5 seconds (coins)",
    "controlled": [
      "Same sand, mold, sand volume, packing strokes, cap, waiting time and coins."
    ],
    "comparison": "Dry sand (0 mL) is the comparison.",
    "repeat": "Three fresh models per water amount.",
    "procedure": [
      "Measure 100 mL of the same dry sand into a bowl; add 0, 5 or 10 mL water and mix evenly.",
      "Spoon mixture into the same mold in three layers, press each layer three times with the same spoon.",
      "Invert mold onto a shallow tray; if the structure cannot stand, record 0.",
      "Set the same lightweight flat cap on top. Add one coin at a time, waiting five seconds after each.",
      "Record the largest number held for five seconds before collapse or the 20-coin cap.",
      "Build a fresh tower for each of three trials per water amount and calculate means."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Water added (mL)",
          "Trial 1 (coins)",
          "Trial 2 (coins)",
          "Trial 3 (coins)",
          "Mean (coins)"
        ],
        "rows": [
          "0",
          "5",
          "10"
        ]
      }
    ],
    "graph": "Line graph: water added (mL) on x-axis and mean supported coins on y-axis.",
    "questions": [
      "Which mixture held the greatest load?",
      "What might happen with even more water?",
      "Did all towers have the same height?"
    ],
    "extension": "Try a different grain size with the water amount fixed.",
    "note": "This is a small-model strength comparison, not evidence that natural beaches can support buildings."
  },
  {
    "id": "celery-color-lab",
    "title": "Celery Color Lab",
    "difficulty": "Easy",
    "category": "Plant Biology",
    "themes": [
      "plants",
      "biology",
      "water"
    ],
    "keywords": [
      "celery",
      "xylem",
      "plant transport",
      "vascular",
      "colored water",
      "time"
    ],
    "summary": "Trace how far colored water travels through celery stalks at different times.",
    "time": {
      "active": "30 minutes setup; 20–30 minutes observations",
      "waiting": "4 hours"
    },
    "supplies": "Celery stalks, food coloring, cups, ruler",
    "question": "How does elapsed time affect the distance colored water travels through celery's xylem?",
    "investigating": "Xylem tubes carry water through plant stems. Water movement can be driven by evaporation from leaves and cohesion between water molecules. Colored water can reveal part of the pathway.",
    "materials": [
      "Nine similar celery stalk sections about 15 cm long, with comparable leaf area",
      "Nine cups, 50 mL water per cup, same food coloring",
      "Ruler, labels, timer and paper towels",
      "Adult-operated knife and cutting board"
    ],
    "safety": [
      "An adult must prepare and slice stalks.",
      "Do not taste colored water or experimental celery; protect clothing from stains."
    ],
    "independent": "Time immersed in colored water (minutes)",
    "dependent": "Farthest visible colored xylem above the waterline (mm)",
    "controlled": [
      "Same stalk variety, stalk length and leaf area, water level, dye concentration, room light and temperature."
    ],
    "comparison": "Use one set removed immediately as the comparison.",
    "repeat": "Use three independently prepared celery stalks for each of three time points (0, 120, 240 minutes).",
    "procedure": [
      "Label three cups for each time: 0, 120, 240 minutes. Fill each with 50 mL from one evenly mixed colored-water batch.",
      "Have an adult trim nine similar stalks and mark the waterline 2 cm from each cut bottom.",
      "Stand one stalk in each cup at equal depth and start the timer.",
      "For time 0, immediately remove three stalks, blot dry, and ask an adult to split or cut the stalk along its length.",
      "Measure the farthest clearly colored xylem from the marked waterline; use 0 if none is visible above it.",
      "Repeat at 120 and 240 minutes with the other stalks. Observe cross-sections and label the colored bundles in a sketch.",
      "Calculate the mean distance for each time point."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Time (minutes)",
          "Trial 1 (mm)",
          "Trial 2 (mm)",
          "Trial 3 (mm)",
          "Mean (mm)"
        ],
        "rows": [
          "0",
          "120",
          "240"
        ]
      }
    ],
    "graph": "Line graph: time (minutes) on x-axis and mean visible dye distance (mm) on y-axis.",
    "questions": [
      "Where did the colored water appear?",
      "How did distance change with time?",
      "Why are similar stalks needed?"
    ],
    "extension": "Compare similar stalks with and without leaves over one fixed time.",
    "note": "This dye method shows a pathway but not exact water speed; the visible color may lag water movement."
  },
  {
    "id": "homemade-salad-dressing-lab",
    "title": "Homemade Salad Dressing Lab",
    "difficulty": "Easy",
    "category": "Food Science / Chemistry",
    "themes": [
      "chemistry",
      "biology"
    ],
    "keywords": [
      "emulsion",
      "oil",
      "vinegar",
      "mustard",
      "emulsifier",
      "separation"
    ],
    "summary": "Compare which common food-safe emulsifier keeps an oil-and-vinegar mixture cloudy longest.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "Up to 10 minutes per trial"
    },
    "supplies": "Oil, vinegar, mustard, mayonnaise, jars",
    "question": "Which food-safe emulsifier keeps oil and vinegar mixed for the longest time?",
    "investigating": "Oil and water-rich vinegar normally separate because their molecules interact differently. Some food ingredients can help stabilize droplets or thicken a mixture, delaying visible separation.",
    "materials": [
      "Vegetable oil and vinegar (about 90 mL each)",
      "Mustard and mayonnaise (small amounts)",
      "Three clear small reused jars with lids, teaspoons and timer",
      "Labels and paper towels"
    ],
    "safety": [
      "Do not consume any experimental mixture.",
      "Check food allergies, use small room-temperature amounts; do not shake a sealed heated mixture.",
      "Wipe slippery oil spills immediately."
    ],
    "independent": "Added ingredient (none, mustard, mayonnaise)",
    "dependent": "Time to first clear continuous oil layer at least 2 mm deep (seconds)",
    "controlled": [
      "Same jar size, oil and vinegar volumes, ingredient volume, shaking time/pace, temperature and 600 s cutoff."
    ],
    "comparison": "Oil and vinegar with no added ingredient.",
    "repeat": "Three freshly prepared trials for each condition.",
    "procedure": [
      "Prepare three jars with 10 mL oil and 10 mL vinegar each.",
      "Add no ingredient to jar A, 1 mL mustard to B, and 1 mL mayonnaise to C.",
      "Close each lid at room temperature and shake with 20 equal strokes in ten seconds.",
      "Place immediately on level surface and start the timer. Watch without moving the jar.",
      "Record the seconds until a continuous clear upper oil layer reaches 2 mm. If it has not separated at 600 seconds, record ≥600 s.",
      "Wash and dry the jars; repeat with fresh mixture twice, keeping timing the same.",
      "Compare averages of completed trials and report any cutoff values clearly."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Ingredient",
          "Trial 1 (s)",
          "Trial 2 (s)",
          "Trial 3 (s)",
          "Mean (s)"
        ],
        "rows": [
          "None",
          "Mustard",
          "Mayonnaise"
        ]
      }
    ],
    "graph": "Bar graph: ingredient on x-axis and mean separation time (s) on y-axis; annotate ≥600 s.",
    "questions": [
      "Which mixture stayed mixed longest?",
      "What did the comparison jar show?",
      "How could jar size affect the reading?"
    ],
    "extension": "Try different amounts of one ingredient.",
    "note": "Mustard and mayonnaise differ in emulsifiers, thickness and other ingredients; the test compares whole foods, not one pure chemical."
  },
  {
    "id": "orange-juice-challenge",
    "title": "The Orange Juice Challenge",
    "difficulty": "Easy",
    "category": "Food Science",
    "themes": [
      "biology",
      "materials"
    ],
    "keywords": [
      "orange",
      "juice",
      "fruit",
      "mass",
      "yield",
      "juicer"
    ],
    "summary": "Compare how much juice different orange varieties produce per gram of whole fruit.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "6–9 oranges, manual juicer, kitchen scale, measuring cup",
    "question": "Which orange variety produces the most juice per gram of whole fruit?",
    "investigating": "Orange varieties differ in peel thickness, pulp, water content and ripeness. Dividing juice volume by fruit mass allows comparison among oranges of different sizes.",
    "materials": [
      "Three oranges each of three varieties (or two clearly labeled varieties; borrow a few samples if needed)",
      "Borrowed kitchen scale in grams",
      "Manual juicer, clear measuring cup graduated in mL, bowls",
      "Adult-operated knife, cutting board, labels"
    ],
    "safety": [
      "Do not drink experimental juice; avoid citrus if allergic.",
      "An adult cuts the oranges; wash hands and clean spills."
    ],
    "independent": "Orange variety",
    "dependent": "Juice yield (mL per g of whole orange)",
    "controlled": [
      "Similar ripeness, same juicer, pressing method, pressing duration, juice collection and measuring tools."
    ],
    "comparison": "Compare the varieties to each other.",
    "repeat": "Three independent oranges per variety.",
    "procedure": [
      "Label each orange with its variety and sample number.",
      "Weigh the whole washed and dried orange in grams, recording mass.",
      "Ask an adult to cut each orange in half. Press the halves in the same juicer for the same duration (for example 30 seconds total).",
      "Pour free liquid juice through the same coarse strainer and record volume in mL.",
      "Divide juice volume by original whole-fruit mass to find mL/g.",
      "Rinse and dry the juicer before the next fruit. Repeat with three oranges of each variety.",
      "Find the mean juice yield per variety."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Variety",
          "Trial 1 (mL/g)",
          "Trial 2 (mL/g)",
          "Trial 3 (mL/g)",
          "Mean (mL/g)"
        ],
        "rows": [
          "Variety A",
          "Variety B",
          "Variety C (if used)"
        ]
      }
    ],
    "graph": "Bar graph: orange variety on x-axis and mean juice yield (mL/g) on y-axis.",
    "questions": [
      "Which variety gave the highest yield per gram?",
      "Did the biggest orange give the highest proportional yield?",
      "How might ripeness affect results?"
    ],
    "extension": "Compare three oranges of one variety at two ripeness stages without eating them.",
    "note": "Variety may be mixed with age, growing conditions and ripeness; the results describe the tested fruit."
  },
  {
    "id": "settling-soil-showdown",
    "title": "Settling Soil Showdown",
    "difficulty": "Easy",
    "category": "Earth Science",
    "themes": [
      "earth",
      "water"
    ],
    "keywords": [
      "sediment",
      "particle size",
      "settling",
      "soil",
      "layers",
      "turbidity"
    ],
    "summary": "Observe and time how coarse and fine soil particles settle in identical jars of water.",
    "time": {
      "active": "45–60 minutes setup and readings",
      "waiting": "Up to 24 hours"
    },
    "supplies": "Sand, silt-rich soil, teacher-approved soil, clear jars, water",
    "question": "How does soil particle size affect settling time in water?",
    "investigating": "Gravity draws sediment downward through water. Larger, denser grains often settle faster than fine particles. This project observes settling after disturbance rather than drainage through a filter.",
    "materials": [
      "Three teacher-approved clean soil or sediment samples, e.g. coarse sand, fine sand and silt-rich soil",
      "Nine clear recycled jars, water, 1 teaspoon measure",
      "Labels, ruler, timer and printed black stripe"
    ],
    "safety": [
      "Do not collect contaminated soil or make dust; keep samples moist.",
      "Wash hands after handling soil; do not drink jar water.",
      "Do not shake glass jars vigorously; use plastic if possible."
    ],
    "independent": "Dry sediment grade (coarse sand, fine sand, silt-rich soil)",
    "dependent": "Time for upper 5 cm of water to become clear enough to see a black stripe (seconds)",
    "controlled": [
      "Same jar, water volume, sediment volume, gentle stirring strokes, lighting, threshold and observation location."
    ],
    "comparison": "Coarse sand compared with fine sand and silt-rich soil.",
    "repeat": "Three fresh jars per grade.",
    "procedure": [
      "Set identical clear jars on a tray and fill each with 150 mL water. Mark a line 5 cm from the top of the liquid.",
      "Add one level teaspoon of one sediment type to each of three jars; repeat for the other two types.",
      "Stir a jar for exactly 10 seconds, then leave it still and start the timer.",
      "Place a black stripe behind the upper 5 cm water band. Record when the stripe becomes clearly visible through that band.",
      "Observe every 10 seconds at first and then every minute; stop timing at 10 minutes if still cloudy and record ≥600 s. Inspect later and record qualitative layers separately.",
      "Repeat for all nine jars and compare mean times for completed trials. Mark censored readings separately."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Sediment type",
          "Trial 1 (s)",
          "Trial 2 (s)",
          "Trial 3 (s)",
          "Mean (s)"
        ],
        "rows": [
          "Coarse sand",
          "Fine sand",
          "Silt-rich soil"
        ]
      }
    ],
    "graph": "Bar graph: sediment type on x-axis; mean settling time (s) on y-axis. Mark any ≥600 s values.",
    "questions": [
      "Which samples cleared fastest?",
      "What did the bottom layers look like?",
      "Why is this not a soil drainage test?"
    ],
    "extension": "Measure sediment depth after 24 hours for each sample.",
    "note": "Mixed soils differ in particle density, organic matter and shape as well as size; visual clarity is a proxy."
  },
  {
    "id": "the-tipping-point",
    "title": "The Tipping Point",
    "difficulty": "Easy",
    "category": "Physics / Engineering",
    "themes": [
      "motion",
      "engineering"
    ],
    "keywords": [
      "stability",
      "base width",
      "balance",
      "tip",
      "center of mass",
      "incline"
    ],
    "summary": "Compare the angle at which equivalent models with different base widths tip over.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "Recycled cardboard, matching containers, tape, board, protractor",
    "question": "How does base width affect the stability of a model container?",
    "investigating": "A model tips when the line of action of gravity no longer passes through its supporting base. Widening the base can make the model more resistant to tipping.",
    "materials": [
      "Three matching small empty cartons with similar height and mass",
      "Recycled cardboard for 4, 6 and 8 cm centered base plates",
      "Tape, ruler, borrowed protractor, stiff board",
      "Low catch tray and small stack of books"
    ],
    "safety": [
      "Use empty lightweight containers, never glass or heavy weights.",
      "Raise the board slowly with a spotter; keep fingers out of its hinge and side."
    ],
    "independent": "Base width in direction of tilt (cm)",
    "dependent": "Inclination angle at first tipping (degrees)",
    "controlled": [
      "Same container height, ballast if needed, centered base, base length perpendicular to tilt, mass as close as possible, surface and raising speed."
    ],
    "comparison": "Compare 4 cm, 6 cm and 8 cm widths.",
    "repeat": "Three trials per model; alternate models after each trial.",
    "procedure": [
      "Cut three base plates 4, 6 and 8 cm wide, all the same length. Fix one identical lightweight carton centrally on each plate.",
      "Keep all cartons upright and similarly weighted. Use identical light tape amounts; do not add loose materials.",
      "Place an adjustable board on a low tray. Mark one starting location and place a thin nonslip strip so the base does not slide.",
      "Set the first model on the board with base width running uphill/downhill. Slowly raise the board one end.",
      "As the model begins to tip, stop and measure the angle between board and horizontal with a protractor. If the model slides before tipping, mark that trial invalid and correct the shared surface.",
      "Lower the board, reset, and repeat for all three widths in three rounds. Average each angle."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Base width (cm)",
          "Trial 1 (°)",
          "Trial 2 (°)",
          "Trial 3 (°)",
          "Mean (°)"
        ],
        "rows": [
          "4",
          "6",
          "8"
        ]
      }
    ],
    "graph": "Line graph: base width (cm) on x-axis and mean tipping angle (°) on y-axis.",
    "questions": [
      "Which model stayed upright at the steepest angle?",
      "How did sliding interfere with a fair test?",
      "How does base size help real objects stay stable?"
    ],
    "extension": "Keep one base width fixed and compare different heights.",
    "note": "Base plates may slightly change total mass and center of mass; use thin matching cardboard and note differences."
  },
  {
    "id": "sand-mountain-mystery",
    "title": "Sand Mountain Mystery",
    "difficulty": "Easy",
    "category": "Geology / Physics",
    "themes": [
      "earth",
      "motion"
    ],
    "keywords": [
      "angle of repose",
      "grains",
      "sand",
      "pile",
      "slope",
      "granules"
    ],
    "summary": "Build small piles of dry granular materials and compare their stable slope angles.",
    "time": {
      "active": "45 minutes",
      "waiting": "None"
    },
    "supplies": "Clean coarse and fine sand or gravel, paper funnel, ruler, tray",
    "question": "How does grain size affect the angle of repose of a dry granular material?",
    "investigating": "Granules form a pile until grains roll or slide down the slope. The stable slope depends on grain size, shape, friction, dryness and packing.",
    "materials": [
      "Three teacher-approved clean dry, low-dust granular samples with distinct grain sizes (fine sand, coarse sand, small gravel)",
      "One wide-opening paper funnel or cup",
      "Measuring cup, ruler, tray, protractor, paper"
    ],
    "safety": [
      "Do not generate or inhale dust. Avoid very fine powders.",
      "Pour slowly from low height on a tray; keep small grains out of mouths and wash hands."
    ],
    "independent": "Granular material grain-size grade",
    "dependent": "Mean pile slope angle (degrees)",
    "controlled": [
      "Same 100 mL volume, pouring height, opening, tray, dry conditions and measurement method."
    ],
    "comparison": "Compare the three grain-size grades under one pouring method.",
    "repeat": "Three new piles per material.",
    "procedure": [
      "Place a tray on a level surface and set a wide-opening funnel 5 cm above the tray.",
      "Measure 100 mL of the first granular sample. Pour slowly into the funnel without shaking it, keeping the opening centered.",
      "Measure pile height and base radius along two perpendicular directions; average the two radii.",
      "Use a protractor against the pile profile to measure two sides of its slope without disturbing it; average the angles. If needed, calculate angle from height and average radius with teacher assistance.",
      "Clear the tray; repeat twice with the sample and three times with each other material.",
      "Find the mean slope angle per grain-size group."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Grain grade",
          "Trial 1 (°)",
          "Trial 2 (°)",
          "Trial 3 (°)",
          "Mean (°)"
        ],
        "rows": [
          "Fine sand",
          "Coarse sand",
          "Small gravel"
        ]
      }
    ],
    "graph": "Bar graph: grain-size grade on x-axis and mean angle of repose (°) on y-axis.",
    "questions": [
      "Which material made the steepest pile?",
      "How did particle shape affect results?",
      "Was pile height always linked to slope?"
    ],
    "extension": "Test the same sample at two controlled pouring heights.",
    "note": "Particle shape and friction may differ between materials; the investigation compares samples rather than grain size alone unless sorted from one source."
  },
  {
    "id": "shopping-bag-challenge",
    "title": "Shopping Bag Challenge",
    "difficulty": "Easy",
    "category": "Engineering / Materials Science",
    "themes": [
      "engineering",
      "materials"
    ],
    "keywords": [
      "paper bag",
      "handle",
      "reinforcement",
      "attachment",
      "load",
      "tear"
    ],
    "summary": "Measure how reinforced and unreinforced handle attachments affect paper bag capacity.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "Recycled paper bags or identical paper, string, tape, coins",
    "question": "Which handle attachment allows an otherwise identical bag to hold the greatest small load?",
    "investigating": "The load transfers through each handle attachment into the bag. Reinforcing the connection may spread force across a wider area instead of concentrating it at one weak point.",
    "materials": [
      "Nine identical handmade or reused paper bags",
      "Equal lengths of string for each handle, tape, equal size cardboard reinforcement tabs",
      "Up to 20 identical coins, ruler, low catch tray"
    ],
    "safety": [
      "Keep bag within 3 cm of tray; never lift over a person.",
      "Use only lightweight coins; stop at 20 coins. Adult helps with hole punching."
    ],
    "independent": "Handle attachment design",
    "dependent": "Largest number of coins held for 5 seconds (coins)",
    "controlled": [
      "Same bag size and material, handle length, attachment position, coin type, lift height and test time."
    ],
    "comparison": "Single tape strip attachment as comparison; compare with doubled tape and cardboard tab.",
    "repeat": "Three fresh bags per design.",
    "procedure": [
      "Prepare nine identical bags and two equal-length string handles for each.",
      "Attach handles to three bags using one tape strip per handle end; use doubled tape for three bags, and one tape strip plus a cardboard tab spread over each end for three.",
      "Place one bag just above a tray and add one coin at a time, holding bag up by both handles for five seconds per load.",
      "Record the largest number supported without a handle beginning to detach or the paper tearing. Stop at twenty coins.",
      "Repeat three times for each design with fresh bags; note what failed first.",
      "Calculate mean supported coins for each design."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Handle design",
          "Trial 1 (coins)",
          "Trial 2 (coins)",
          "Trial 3 (coins)",
          "Mean (coins)"
        ],
        "rows": [
          "Single tape",
          "Double tape",
          "Cardboard tab"
        ]
      }
    ],
    "graph": "Bar graph: attachment design vs. mean supported coins.",
    "questions": [
      "Which design held most?",
      "Where did the bags fail?",
      "How might spreading the load affect strength?"
    ],
    "extension": "Compare attachment location with one design.",
    "note": "If all bags hold twenty coins, report ≥20 and do not exceed the limit."
  },
  {
    "id": "paper-funnel-challenge",
    "title": "Paper Funnel Challenge",
    "difficulty": "Easy",
    "category": "Physics / Engineering",
    "themes": [
      "motion",
      "engineering"
    ],
    "keywords": [
      "funnel",
      "rice",
      "opening",
      "flow rate",
      "granular",
      "diameter"
    ],
    "summary": "Measure how funnel opening diameter changes the time for equal amounts of rice to pass through.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "Paper, tape, ruler, dry rice, measuring cup, timer",
    "question": "How does funnel-opening diameter affect dry-rice flow rate?",
    "investigating": "Dry rice behaves as a granular material. A narrower opening may limit the number of grains that can pass at once or cause grains to jam. Larger openings can allow more flow, but not necessarily in direct proportion to diameter.",
    "materials": [
      "Three same-size cardstock circles or sheets",
      "Tape, ruler, scissors (adult assist)",
      "150 g dry rice, borrowed kitchen scale or fixed measuring cup",
      "Collection bowl and timer"
    ],
    "safety": [
      "Keep dry rice out of mouths; do not reuse as food after testing.",
      "Pour close to a bowl and sweep up spills to avoid slipping."
    ],
    "independent": "Funnel opening diameter (mm)",
    "dependent": "Time for 50 g rice to flow through (seconds)",
    "controlled": [
      "Same funnel cone shape and material, rice mass, pour method, fill height and angle."
    ],
    "comparison": "Compare 10 mm, 15 mm and 20 mm openings.",
    "repeat": "Three trials per opening.",
    "procedure": [
      "Roll three identical paper funnels and tape them; trim each tip to make openings of 10, 15 and 20 mm, checking the diameter.",
      "Stand the first funnel above a bowl, holding the outlet shut with a card.",
      "Measure 50 g of rice and pour it into the funnel. Remove card and start the stopwatch at the same moment.",
      "Stop timing when the last rice grain falls. If it jams, do not shake; note the jam and stop at 60 seconds.",
      "Repeat three times per opening, collecting and reusing rice only for the experiment.",
      "Compute the mean time of completed trials and estimate flow rate as 50 g divided by time. Report jams separately."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Outlet diameter (mm)",
          "Trial 1 (s)",
          "Trial 2 (s)",
          "Trial 3 (s)",
          "Mean (s)"
        ],
        "rows": [
          "10",
          "15",
          "20"
        ]
      }
    ],
    "graph": "Line graph: outlet diameter (mm) vs. mean flow time (s). Annotate jams separately.",
    "questions": [
      "Which funnel passed rice fastest?",
      "Did smaller openings jam?",
      "How would larger grains affect the test?"
    ],
    "extension": "Compare two grain sizes with one funnel opening.",
    "note": "A jam is meaningful, not an exact flow time. Do not count it as a completed trial."
  },
  {
    "id": "knot-strength-challenge",
    "title": "The Knot Strength Challenge",
    "difficulty": "Easy",
    "category": "Materials Science / Engineering",
    "themes": [
      "materials",
      "engineering"
    ],
    "keywords": [
      "knot",
      "cord",
      "slipping",
      "tension",
      "friction",
      "slip"
    ],
    "summary": "Test which simple cord knot resists slipping when gentle loads are increased.",
    "time": {
      "active": "45–60 minutes",
      "waiting": "None"
    },
    "supplies": "Matching cord, paper cup, ruler, coins, tray",
    "question": "Which simple knot resists slipping most effectively with identical cord?",
    "investigating": "Friction and the way strands cross can affect how much a knot slips under a small load. This is a comparison of slippage, not a safety test for climbing or lifting objects.",
    "materials": [
      "Identical pieces of smooth craft cord, 30 cm each",
      "Ruler, marker, small lightweight cup, tape",
      "20 identical coins, sturdy low anchor, catch tray"
    ],
    "safety": [
      "Never tie cord to people or animals. No loops around any body part.",
      "Use small loads only; position cup less than 3 cm above tray. Keep face and fingers away from tensioned strings.",
      "Do not use results to judge climbing, rescue or load-bearing knots."
    ],
    "independent": "Knot type used to join two matching cords",
    "dependent": "Added coins when first 2 mm of slip is observed (coins)",
    "controlled": [
      "Same cord, knot tail length, initial tightening, load, wait time, marker location and fixture."
    ],
    "comparison": "Compare reef/square knot, sheet bend, and overhand bend with same cord.",
    "repeat": "Three fresh knots of each type.",
    "procedure": [
      "Learn each knot from a teacher-approved diagram and practice before testing. Tie together two 30 cm cords, leaving matching 4 cm tails.",
      "Secure one end to a low fixed anchor and the other to a lightweight cup just above the catch tray.",
      "Mark the free tails at the knot edge and photograph or record initial position.",
      "Add one coin at a time and wait five seconds. Record the total when either mark moves at least 2 mm relative to the knot; stop at twenty coins.",
      "If the knot fails suddenly, record the coin count and failure separately. If no slip occurs by 20 coins, report ≥20.",
      "Repeat three fresh knots per design, tightening consistently, and compare averages of observed slip counts."
    ],
    "tables": [
      {
        "title": "Trial results",
        "cols": [
          "Knot type",
          "Trial 1 (coins)",
          "Trial 2 (coins)",
          "Trial 3 (coins)",
          "Mean (coins)"
        ],
        "rows": [
          "Reef/square",
          "Sheet bend",
          "Overhand bend"
        ]
      }
    ],
    "graph": "Bar graph: knot type vs. mean coin count at first slip; annotate capped trials.",
    "questions": [
      "Which knot resisted slip most?",
      "Was failure gradual or sudden?",
      "How did consistent tying affect fairness?"
    ],
    "extension": "Compare different materials using one knot design within the same safety caps.",
    "note": "Tying skill, knot geometry and friction may all affect slip. Capped trials cannot establish an actual failure load."
  },
  {
    "id": "siphon-tube-diameter",
    "title": "The Incredible Siphon",
    "difficulty": "Medium",
    "category": "Fluid Physics",
    "themes": [
      "water",
      "motion"
    ],
    "keywords": [
      "siphon",
      "tube",
      "diameter",
      "water flow",
      "gravity",
      "transfer"
    ],
    "summary": "Compare the water flow through three clear tubes of different inside widths.",
    "time": {
      "active": "About 1–2 hours",
      "waiting": "None"
    },
    "supplies": "Clear tubing, two plastic tubs, water, measuring cup, timer",
    "question": "How does the inside diameter of a siphon tube affect the rate of water transfer?",
    "investigating": "A full tube can carry water over the lip of a container and down to a lower outlet. Gravity and the difference in height drive the flow. A wider tube may offer less resistance, but bends and air bubbles matter too. Test equal lengths and different internal diameters.",
    "materials": [
      "Three clear tubes, each 60 cm long, with inside diameters around 3, 5 and 7 mm (borrow from teacher or buy short lengths)",
      "Two reusable plastic tubs, each 1–2 L",
      "Water, about 2 L reused between trials; a drop of optional food coloring",
      "Measuring cup marked in mL (at least 250 mL)",
      "Ruler and tape; two sturdy low platforms to set the same height difference",
      "Stopwatch and shallow spill tray",
      "Three small binder clips or clean fingers to pinch each tube shut temporarily"
    ],
    "safety": [
      "Never start a siphon by sucking the tube. Fill tubes under water, close their ends, then move them.",
      "Use clean water; do not drink it. Wipe spills immediately.",
      "Set the tubs on low stable supports, away from electronics."
    ],
    "independent": "Tube inside diameter (mm): 3, 5, and 7, or three actual measured diameters",
    "dependent": "Average water transfer rate (mL/s) during a 10-second collection",
    "controlled": [
      "Tube length and material",
      "Starting source water level and outlet height (same starting vertical drop of about 20 cm)",
      "Tube path and bends",
      "Collection interval (10 seconds)",
      "Water temperature"
    ],
    "comparison": "Compare the three tube diameters; the smallest tube is the reference.",
    "repeat": "Three fresh runs per diameter, restoring the initial water level and filling the tube completely before every run.",
    "procedure": [
      "Measure and label the inside diameter of each tube; ensure lengths are equal.",
      "Place the source tub on a stable low step, and set the collection cup under the outlet about 20 cm below the marked source water surface.",
      "Fill the source to your tape line. Submerge the chosen tube until no bubbles remain; close the ends by pinching or clipping.",
      "Keep one end under the source water and lower the other above the collection cup at its fixed height. Have a partner start the stopwatch as both ends open.",
      "Collect for exactly 10 seconds, pinch the tube and read the collected volume in mL. Divide by 10 to get mL/s; record your value.",
      "Return the water to the source, refill to the tape line and repeat twice with the same tube. Repeat for every diameter.",
      "Average the three rates for each tube and compare the averages."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (mL/s)",
          "Trial 2 (mL/s)",
          "Trial 3 (mL/s)",
          "Average (mL/s)"
        ],
        "rows": [
          "3 mm",
          "5 mm",
          "7 mm"
        ]
      }
    ],
    "graph": "Line graph: measured inside diameter (mm) on the horizontal axis; mean transfer rate (mL/s) on the vertical axis.",
    "questions": [
      "Which tube moved the most water each second?",
      "Did each increase in diameter raise the flow by the same amount?",
      "How could bubbles or kinks affect your result?",
      "How did resetting the water level make the test fair?"
    ],
    "extension": "Use just one tube and compare two different outlet heights.",
    "note": "The volume of each tub should be large enough so its surface level changes very little in 10 seconds. Record actual measured tube diameters if they differ from the examples."
  },
  {
    "id": "pulley-supporting-rope",
    "title": "Homemade Pulley System",
    "difficulty": "Medium",
    "category": "Mechanical Engineering",
    "themes": [
      "engineering",
      "motion"
    ],
    "keywords": [
      "pulley",
      "mechanical advantage",
      "force",
      "rope",
      "spring scale"
    ],
    "summary": "Build simple pulley arrangements and measure the pulling force needed to lift the same load.",
    "time": {
      "active": "About 2 hours",
      "waiting": "None"
    },
    "supplies": "Borrowed pulleys and spring scale, cord, small water bottle, low support",
    "question": "How does the number of rope sections supporting a movable load affect the force needed to lift it?",
    "investigating": "A pulley changes the direction of a rope; a movable pulley can spread the load over several supporting rope sections. More sections can reduce pulling force, but the rope must move farther. Real pulleys also have friction.",
    "materials": [
      "One fixed and one movable classroom pulley, with teacher-approved low support and secure anchor",
      "2 m smooth cord that fits the pulley groove",
      "One 200 mL plastic bottle filled with water and capped (about 200–250 g)",
      "Borrowed calibrated spring scale (0–5 N or similar)",
      "Ruler, tape, and a catch tray",
      "Paper, pencil and a helper"
    ],
    "safety": [
      "Have an adult secure the support and attach each pulley. Do not mount above your head.",
      "Only raise the bottle 5–10 cm above a tray. Keep hands clear of wheels and ropes.",
      "Never attach ropes or pulleys to a person or animal."
    ],
    "independent": "Number of supporting rope sections: 1 (direct lift), 1 (fixed pulley), or 2 (movable pulley)",
    "dependent": "Pulling force (N) needed for a steady slow lift through 5 cm",
    "controlled": [
      "Same filled bottle",
      "Same rope type and pulley surfaces when applicable",
      "Same 5 cm lift, slow steady speed and scale",
      "Same starting height and anchor"
    ],
    "comparison": "Direct lift is the control. A fixed pulley changes direction but still has one supporting section; the movable pulley has two.",
    "repeat": "Three independent steady lifts for each arrangement, returning the load to the starting mark.",
    "procedure": [
      "Check that the spring scale reads zero with no load. Weigh the bottle with the scale and note its weight in newtons.",
      "Mark start and finish heights 5 cm apart. Lift directly with the scale and record the steady reading while the bottle moves evenly between marks.",
      "With adult help, run the cord over a fixed pulley, attach its end to the bottle, and pull the free end using the scale. Record the steady reading.",
      "With adult help, tie one cord end to the support, loop the rope under a movable pulley attached to the bottle, and pull the free end upward with the scale. Count the two upward rope sections supporting the movable pulley.",
      "For each arrangement lower the bottle after every trial and complete three lifts. Use the same bottle; note the movable pulley weight separately if known.",
      "Compute the mean force for each setup. Optionally measure how far your pulling hand travels for a 5 cm bottle rise."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (N)",
          "Trial 2 (N)",
          "Trial 3 (N)",
          "Average (N)"
        ],
        "rows": [
          "Direct lift: 1 section",
          "Fixed pulley: 1 section",
          "Movable pulley: 2 sections"
        ]
      }
    ],
    "graph": "Bar graph: arrangement on the horizontal axis and mean pulling force (N) on the vertical axis.",
    "questions": [
      "How does the fixed pulley compare with direct lifting?",
      "What happened when there were two supporting sections?",
      "Why might your numbers differ from ideal mechanical advantage?",
      "Why does pulling less force not mean doing less ideal work?"
    ],
    "extension": "Measure rope travel (cm) versus load travel (cm) for each setup.",
    "note": "A movable pulley itself has weight. Real friction and pulley mass affect the results, so state them as possible limitations; do not claim the expected force reduction before measuring."
  },
  {
    "id": "natural-dye-washfastness",
    "title": "Natural Fabric Dye Lab",
    "difficulty": "Medium",
    "category": "Chemistry / Materials Science",
    "themes": [
      "chemistry",
      "materials"
    ],
    "keywords": [
      "natural dye",
      "fabric",
      "turmeric",
      "beetroot",
      "onion skins",
      "wash"
    ],
    "summary": "Dye identical cotton squares using three kitchen dyes and compare how much color survives a wash.",
    "time": {
      "active": "About 2 hours",
      "waiting": "Dry overnight before and after washing"
    },
    "supplies": "Cotton scraps, turmeric, beetroot, onion skins, soap, water",
    "question": "Which natural dye gives the most wash-resistant color on identical cotton samples?",
    "investigating": "Plant materials contain colored compounds that can stick to fabric. Some wash out more readily than others. Equal-sized cotton samples and equal wash conditions let you compare the fraction of the original color that remains.",
    "materials": [
      "Nine equal squares of white cotton cloth (5 × 5 cm) plus one plain reference scrap",
      "About 2 teaspoons turmeric, 2 tablespoons grated beetroot and 2 tablespoons chopped dry onion skin",
      "Three clear cups or jars, each holding 250 mL, plus small washable bowls",
      "Water, mild dish soap, measuring cup, spoons, strainer",
      "Ruler, markers, tray, optional phone for consistent photos",
      "Adult-prepared warm water (about 40 °C), if needed"
    ],
    "safety": [
      "Adult handles warm water and prepares chopped beetroot. Wear an apron; dye can stain.",
      "Use food-safe ingredients but do not consume any samples; avoid skin contact if allergic.",
      "Wash hands and clean spills after the experiment."
    ],
    "independent": "Dye source: turmeric, beetroot or onion skins",
    "dependent": "Color retention (%) = after-wash darkness score ÷ original dry darkness score × 100, using a 0–5 visual scale",
    "controlled": [
      "Same white cotton fabric and square size",
      "Equal dye bath volume (150 mL), dyeing time (30 min) and temperature",
      "Same soap dose, water volume and wash time",
      "Same lighting and dry fabric condition for scoring"
    ],
    "comparison": "Compare all three dyes; one plain cotton reference helps define zero color.",
    "repeat": "Three separate cotton squares per dye; use fresh equal-volume wash solution for each sample.",
    "procedure": [
      "Wash and rinse all cotton squares first to remove residue. Let dry and label them by dye and trial.",
      "Put each dye ingredient in a separate cup of 150 mL warm water prepared by an adult. Stir and steep for 10 minutes, then strain. Let the baths reach the same safe temperature.",
      "Soak three cotton squares in each dye for 30 minutes, turning them at the same intervals. Rinse each in equal volumes of clean water and air dry overnight.",
      "Under the same lighting on white paper, score each dry square from 0 = no visible color to 5 = very strong color. Use the same scorer and scoring reference throughout. Photograph if possible.",
      "Wash one square in 100 mL water with 1 drop of soap for 60 seconds, moving it gently 20 times. Rinse in 100 mL clean water. Repeat using fresh wash water for each square.",
      "Dry all squares overnight. Score dry color again under the same light. Divide after-wash score by before-wash score and multiply by 100. If before score was 0 record N/A rather than dividing by 0.",
      "Average retention percentages for each dye; report N/A trials separately."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (% retention)",
          "Trial 2 (% retention)",
          "Trial 3 (% retention)",
          "Average (% retention)"
        ],
        "rows": [
          "Turmeric",
          "Beetroot",
          "Onion skins"
        ]
      }
    ],
    "graph": "Bar graph: dye source on x-axis and mean percent color retention on y-axis.",
    "questions": [
      "Which dye kept the greatest fraction of its original color?",
      "Was the darkest original color also the most wash-resistant?",
      "How could scoring by eye introduce bias?",
      "What did you do to keep washing fair?"
    ],
    "extension": "Test the strongest dye on a different fabric type (keep the same dye bath and wash).",
    "note": "The scale is a rough visual comparison, not a chemical concentration measurement. Different-colored pigments may look equally dark yet differ in brightness or saturation."
  },
  {
    "id": "homemade-glue-bond",
    "title": "Homemade Glue Challenge",
    "difficulty": "Medium",
    "category": "Chemistry / Materials Science",
    "themes": [
      "chemistry",
      "materials",
      "engineering"
    ],
    "keywords": [
      "glue",
      "adhesive",
      "bond",
      "paper",
      "paste",
      "load"
    ],
    "summary": "Make three simple flour and cornstarch glue mixtures and test the strength of equal-sized paper bonds.",
    "time": {
      "active": "About 1 hour setup + 1 hour testing",
      "waiting": "24 hours drying"
    },
    "supplies": "Flour, cornstarch, water, paper strips, clips, small washers",
    "question": "Which teacher-approved homemade glue formula produces the strongest paper bond?",
    "investigating": "An adhesive links two surfaces together. Flour and cornstarch contain starch that can form a paste with water; changing the formula may affect its thickness, drying and strength. Compare equal bond areas after equal drying times.",
    "materials": [
      "2 tablespoons plain flour, 2 tablespoons cornstarch, water; no heated ingredients needed",
      "Three labeled mixing cups and teaspoon measure",
      "18 cardstock strips, each 3 × 12 cm, cut from the same sheet",
      "Ruler and pencil; 1 mL measuring spoon or marked dropper",
      "Binder clips and lightweight paper cup with string",
      "Small washers or pennies of identical known mass, up to 200 g total",
      "Shallow tray, sturdy low support, tape and timer"
    ],
    "safety": [
      "Use cool water only and ask teacher approval for ingredients; do not eat the paste.",
      "Use fresh mixtures and discard leftover paste; do not store or grow mold.",
      "Keep hanging loads less than 5 cm above the tray, never near faces. Stop at 200 g."
    ],
    "independent": "Formula: 2 tsp flour, 1 tsp flour + 1 tsp cornstarch, or 2 tsp cornstarch, each with 2 tsp water",
    "dependent": "Greatest supported load (g) for 5 seconds before bond slips or breaks; upper test limit 200 g",
    "controlled": [
      "Same total dry ingredient volume and water volume",
      "Same paper, 3 × 3 cm overlap, amount of paste (1 mL) and drying time",
      "Same load increments, support and testing angle"
    ],
    "comparison": "Flour-only paste is the reference.",
    "repeat": "Three separate bonds per formula; use fresh matched strips, and stop safely at the maximum test load.",
    "procedure": [
      "Label nine pairs of paper strips with formula and trial. Mark a 3 cm overlap on each strip.",
      "Stir each glue formula in a labeled cup until smooth. Spread 1 mL of mixture over the marked overlap on one strip and press the other strip over it.",
      "Place the same light book on each bond for 5 minutes, then remove the book and dry flat for 24 hours.",
      "Secure the upper strip vertically to a sturdy low support with a clip. Attach a lightweight cup to the lower strip using a clip; keep the cup just above a tray.",
      "Add identical small weights in steps (about 10 g). Hold each level for 5 seconds. Record the greatest total hanging mass supported, including cup and clip, before slipping or separation.",
      "If the bond holds at 200 g, record 200 g and note at least 200 g; stop. Record if paper tears rather than glue failing.",
      "Repeat on all three separate bonds per formula, compute means and compare."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (g)",
          "Trial 2 (g)",
          "Trial 3 (g)",
          "Average (g)"
        ],
        "rows": [
          "Flour",
          "Flour + cornstarch",
          "Cornstarch"
        ]
      }
    ],
    "graph": "Bar graph: formula on x-axis and mean greatest supported mass in grams on y-axis. Label any result limited by the 200 g cap.",
    "questions": [
      "Which formula held the greatest load?",
      "Which dried texture seemed strongest?",
      "What happened when the paper itself tore?",
      "What does a sample that reached the safety limit tell you, and what does it not tell you?"
    ],
    "extension": "Compare the strongest formula with a school glue on the same paper strips.",
    "note": "Unheated starch mixes may be weak; this is a comparison, not a guarantee of strong glue. If all reach the limit or fail immediately, report that finding honestly."
  },
  {
    "id": "bottle-water-clock-consistency",
    "title": "Build a Bottle Water Clock",
    "difficulty": "Medium",
    "category": "Physics / Engineering",
    "themes": [
      "water",
      "engineering",
      "motion"
    ],
    "keywords": [
      "water clock",
      "clepsydra",
      "outlet",
      "flow",
      "calibration",
      "time"
    ],
    "summary": "Build three recycled-bottle water clocks with different outlets and test their timing consistency.",
    "time": {
      "active": "About 2–3 hours",
      "waiting": "None"
    },
    "supplies": "Three matching clear bottles, tape, water, marker, ruler, stopwatch",
    "question": "How does a water clock's outlet diameter affect its accuracy when measuring equal time intervals?",
    "investigating": "Water escapes from an opening more quickly when the water level is high. A calibrated water clock uses marked water levels to indicate time. Different outlet sizes can affect how easy it is to repeat the timing.",
    "materials": [
      "Three identical clear plastic bottles (1 L) and three spare matching caps",
      "Adult-prepared circular holes of about 1, 2 and 3 mm in caps (measure actual diameters)",
      "Three cups or tubs to catch water",
      "Ruler, waterproof marker, masking tape",
      "Water (about 1 L, reused), stopwatch, and spill tray",
      "Adult-built low stable bottle holder that keeps each bottle upright or inverted in the same orientation"
    ],
    "safety": [
      "An adult makes the holes and cuts any bottle tops. Cover sharp edges with tape.",
      "Leave a wide opening at the top so the bottles remain open to air. Never seal or pressurize them.",
      "Use only water; wipe spills immediately; keep equipment away from outlets."
    ],
    "independent": "Outlet hole diameter (mm), approximately 1, 2, or 3",
    "dependent": "Absolute timing error (s) for a marked 30-second interval = |measured time − 30|",
    "controlled": [
      "Identical bottle shape, starting water height and orientation",
      "Same water temperature, holder position and observer",
      "Same calibration time, catch container and initial water level"
    ],
    "comparison": "Compare all three calibrated clocks, smallest outlet as reference.",
    "repeat": "One 30-second calibration then three independent validation runs for each clock, restoring the starting level and fully drying or draining each bottle between runs.",
    "procedure": [
      "Ask an adult to prepare one outlet hole in each cap and a large open top for each bottle. Label the outlet diameters.",
      "Mount the bottles so their caps face down above catch cups and the open tops face up. Mark the same starting water level on all three bottles.",
      "Block the outlet gently, fill to the start mark, then remove the block and start the stopwatch together. At 30 seconds mark the water level on the bottle; this is its calibration mark. Make sure water remains in the bottle; if a bottle empties early, use a smaller hole.",
      "For a validation run, block the outlet and refill to its start mark. Start timing as the outlet opens, and stop when the water surface reaches the calibrated mark.",
      "Compute absolute timing error by subtracting 30 seconds and ignoring the sign. Record it. Repeat two more times with the same setup.",
      "Repeat calibration and three validations for each of the other bottles. Average their errors; smaller means closer to the target.",
      "Observe whether the water falls the same distance in every 10-second interval and explain why that might not happen."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (s error)",
          "Trial 2 (s error)",
          "Trial 3 (s error)",
          "Average (s error)"
        ],
        "rows": [
          "1 mm",
          "2 mm",
          "3 mm"
        ]
      }
    ],
    "graph": "Bar graph: outlet diameter (mm) on x-axis and mean absolute timing error (s) on y-axis.",
    "questions": [
      "Which outlet had the lowest average timing error?",
      "What was hardest to judge when the water level reached the mark?",
      "Why may the flow slow when the water level drops?",
      "How would a new starting level affect calibration?"
    ],
    "extension": "Calibrate three marks at 10, 20 and 30 seconds; compare their spacing.",
    "note": "Use cap holes and starting levels such that every bottle still contains water after 30 seconds. Do not assume larger or smaller holes produce less error."
  },
  {
    "id": "roller-diameter-force",
    "title": "The Mechanical Roller Challenge",
    "difficulty": "Medium",
    "category": "Forces and Motion",
    "themes": [
      "motion",
      "engineering"
    ],
    "keywords": [
      "rollers",
      "cylinder",
      "friction",
      "pull",
      "force",
      "book"
    ],
    "summary": "Test how much pulling force is required to move a book over rollers of different diameters.",
    "time": {
      "active": "About 1–2 hours",
      "waiting": "None"
    },
    "supplies": "Recycled tubes or dowels, book, string, ruler, borrowed spring scale",
    "question": "How does the diameter of cylindrical rollers affect the force needed to move the same book across a level surface?",
    "investigating": "Rolling can reduce resistance compared with sliding. Different roller diameters may change how the book and rollers move, but the result depends on the surfaces and how the rollers are made. Measure force directly rather than judging by feel.",
    "materials": [
      "Four straight, equally sized rollers per diameter (about 1, 2, and 3 cm outer diameters), of the same material if possible; use borrowed dowels or equally stiff tightly rolled paper cylinders",
      "One light hardcover book (around 300 g)",
      "Borrowed calibrated spring scale (0–5 N range)",
      "30 cm cord, tape, ruler, and marker",
      "Flat smooth table or board and a helper"
    ],
    "safety": [
      "Keep rollers and book on a low protected surface; stop before reaching the table edge.",
      "Keep fingers away from rolling contact points. Adult handles any cutting.",
      "Do not pull sharply or use a heavy load."
    ],
    "independent": "Outer roller diameter (cm): 1, 2, and 3 (or three measured values)",
    "dependent": "Steady horizontal pulling force (N) measured during travel",
    "controlled": [
      "Same book, surface, roller material/length and four rollers per set",
      "Same starting arrangement, travel distance (15 cm) and slow speed",
      "Cord pulled horizontally at book height; same scale and observer"
    ],
    "comparison": "Smallest-roller condition is reference; a direct no-roller pull can be recorded separately as an optional comparison.",
    "repeat": "Three independent runs per diameter; reposition rollers and book on the same marks each time.",
    "procedure": [
      "Measure roller diameters and label the sets. Check that each set has four matched rollers and none is crushed.",
      "Mark a 15 cm path on the flat surface. Attach the cord to the book using tape securely, and connect the scale.",
      "Zero the spring scale. Place all four rollers evenly beneath the book across its width, with their axes perpendicular to motion.",
      "Pull the scale steadily and horizontally, moving the book 15 cm. Have your partner record the steady moving force rather than initial jerk. Stop if a roller falls away or buckles; repeat the run.",
      "Return the book and the four rollers to their starting marks. Carry out three successful runs.",
      "Repeat with each diameter set, moving at the same slow pace. Compute mean force for each set."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (N)",
          "Trial 2 (N)",
          "Trial 3 (N)",
          "Average (N)"
        ],
        "rows": [
          "1 cm",
          "2 cm",
          "3 cm"
        ]
      }
    ],
    "graph": "Line graph: roller diameter (cm) on x-axis and mean steady pulling force (N) on y-axis.",
    "questions": [
      "Which diameter had the least measured force?",
      "Were the results consistent across trials?",
      "How might hollow paper rollers bending affect measurements?",
      "Why must the pulling cord remain horizontal?"
    ],
    "extension": "Compare the best roller set with sliding the book directly over the same surface.",
    "note": "This is a small-scale demonstration of rolling resistance, not a universal rule about all wheels. If using different roller materials, record that limitation."
  },
  {
    "id": "weaving-thread-spacing",
    "title": "Build a Miniature Weaving Loom",
    "difficulty": "Medium",
    "category": "Materials Science / Engineering",
    "themes": [
      "materials",
      "engineering"
    ],
    "keywords": [
      "loom",
      "weaving",
      "warp",
      "weft",
      "thread spacing",
      "fabric strength"
    ],
    "summary": "Weave equal-sized yarn samples on a cardboard loom and test how warp-thread spacing affects fabric strength.",
    "time": {
      "active": "About 3–4 hours",
      "waiting": "None"
    },
    "supplies": "Cardboard, yarn, ruler, scissors, tape, clips, small weights",
    "question": "How does the spacing between warp threads affect the load that an equal-sized woven fabric sample can support?",
    "investigating": "Fabric is made when lengthwise warp threads and crosswise weft threads interlace. Closer warp spacing may put more threads across the width to share a load. Compare samples while keeping their size, yarn and weave similar.",
    "materials": [
      "Three identical cardboard rectangles, about 12 × 15 cm",
      "One ball of the same yarn or cotton string (about 20 m)",
      "Ruler, marker, scissors and tape",
      "Blunt homemade cardboard shuttle",
      "Two broad binder clips and a small paper cup with string",
      "Identical small weights of known mass (about 10 g each; no more than 250 g)",
      "Low sturdy support and catch tray"
    ],
    "safety": [
      "An adult helps cut cardboard notches; use blunt scissors and tools.",
      "Keep test loads less than 5 cm above the tray and below 250 g.",
      "Never wrap yarn around fingers, necks or animals. Clean up loose yarn."
    ],
    "independent": "Warp center-to-center spacing (mm): 5, 10 and 15",
    "dependent": "Maximum supported hanging mass (g) for 5 seconds before fabric structure first slips or breaks, up to 250 g",
    "controlled": [
      "Same sample width (60 mm), length (80 mm), yarn and plain over-under pattern",
      "Same weft spacing (about 5 mm), edge-binding method and loom tension",
      "Same load increments, clip width, test setup and hold duration"
    ],
    "comparison": "Compare all three thread spacings; 10 mm is the reference.",
    "repeat": "Weave three separate samples for each spacing (nine total).",
    "procedure": [
      "Draw a 60 mm wide weaving area on each loom. Mark aligned notches on both ends at one spacing: 5, 10, or 15 mm. Ask adult help cutting notches.",
      "Thread the warp yarn from notch to matching notch using even gentle tension, without stretching the yarn.",
      "Use the same yarn on a flat cardboard shuttle as weft. Weave over one warp and under the next, reversing the pattern for the following row. Use a ruler to maintain 5 mm weft spacing.",
      "Continue to 80 mm length, then secure ends with the same method on every sample. Remove from the loom carefully. Make three separate samples per spacing.",
      "Clamp a broad section of the upper sample edge to the low support and the lower edge to a paper-cup load using equally wide clips. Keep the cup just above a tray.",
      "Add weights in about 10 g steps and hold for 5 seconds. Record greatest supported total hanging mass including cup and clip before yarn breaks or fabric slips apart; stop at 250 g and label limit if reached.",
      "Repeat for every sample, note failure type and calculate mean supported load for each spacing."
    ],
    "tables": [
      {
        "title": "Repeated measurements",
        "cols": [
          "Test condition",
          "Trial 1 (g)",
          "Trial 2 (g)",
          "Trial 3 (g)",
          "Average (g)"
        ],
        "rows": [
          "5 mm",
          "10 mm",
          "15 mm"
        ]
      }
    ],
    "graph": "Bar graph: warp spacing (mm) on x-axis and mean greatest supported mass (g) on y-axis; label any samples that reached the 250 g cap.",
    "questions": [
      "Which spacing held the greatest load?",
      "Did the threads break or did the weave come apart?",
      "How did thread count vary with spacing?",
      "Why would inconsistent weaving tension affect your conclusions?"
    ],
    "extension": "Compare plain weave with another simple weave while holding the warp spacing fixed.",
    "note": "Keep clip width and gripping method consistent because slipping at the clip is not necessarily fabric failure. Record censored results at the safe cap."
  },
  {
    "id": "mechanical-motion-machine",
    "title": "Build a Mechanical Motion Machine",
    "difficulty": "Hard",
    "category": "Mechanical Engineering",
    "themes": [
      "engineering",
      "motion",
      "materials"
    ],
    "keywords": [
      "automaton",
      "cam",
      "camshaft",
      "follower",
      "rotational",
      "reciprocating",
      "motion",
      "crank",
      "cardboard",
      "displacement"
    ],
    "summary": "Turn a hand crank to bring a cardboard character to life, then compare how three cam shapes change its rise, fall, and motion pattern.",
    "time": {
      "active": "4–5 hours including construction and testing",
      "waiting": "Allow glue to dry fully (about 1 hour or as directed)"
    },
    "supplies": "Recycled cardboard, paper straws, dowels, craft sticks, tape, glue, ruler",
    "question": "How does cam shape affect the displacement and movement pattern of a vertical follower during one full turn?",
    "investigating": "A cam is a rotating part with a shaped edge that pushes a follower. A follower constrained by a guide moves up and down as the edge of the cam turns. A centered circular cam produces almost no up-and-down movement, while an off-center circle smoothly raises and lowers a follower. A pear-shaped cam can rise and fall over a shorter part of a rotation. By keeping the cam thickness, shaft and follower constant, students can measure what each profile does rather than relying on how the machine looks.",
    "materials": [
      "Recycled corrugated cardboard (about 2 cereal boxes and one sturdy shoebox for frame and parts)",
      "1 blunt wooden dowel or rounded pencil, about 20 cm long, for camshaft",
      "2 paper drinking straws for shaft bearings; 1 straight 15 cm craft stick or blunt dowel for follower",
      "3 double-layer cardboard cams about 6 cm across: centered circle, off-center circle (shaft hole 0.8 cm from center), and rounded pear profile (shaft hole near rounded base)",
      "1 small cardboard disc or bottle cap for follower foot, and lightweight cardboard character",
      "White glue or strong tape, pencil, scissors and ruler with millimeters",
      "Paper protractor or printed 360-degree angle wheel (adult assists if cutting shaft holes)",
      "Large tray or sturdy low table"
    ],
    "safety": [
      "Use scissors suited to your age; an adult makes holes or uses a craft knife. Do not handle sharp dowel ends.",
      "Turn only by hand and slowly. Keep fingers, loose hair and clothing clear of the cam, crank and moving follower.",
      "Keep the model on a low stable work surface; use only a light paper character. Never motorize it."
    ],
    "independent": "Shape of cam profile: centered circle, off-center circle, rounded pear",
    "dependent": "Follower height (mm) at 45° intervals and peak-to-peak displacement (maximum minus minimum height in mm) over one complete rotation",
    "controlled": [
      "Same cardboard thickness, approximate maximum cam diameter, shaft, frame, follower, guide and character mass",
      "Same zero-angle orientation marked on each cam and angle wheel; use the same reading point on the follower",
      "Same slow hand-crank direction and vertical ruler; no extra pressure on follower",
      "Follower rests against cam by gravity; both guides remain aligned"
    ],
    "comparison": "The centered circular cam is the baseline. Its radius at the shaft stays constant; compare the motion produced by the other cams.",
    "repeat": "Record 3 complete rotations for each cam, stopping every 45° from 0° to 360°.",
    "procedure": [
      "Draw and cut matching cardboard layers for each cam. Glue each pair together. Ask an adult to prepare the shaft holes. Center the hole on the first circle, offset it 8 mm on the second, and mark one reproducible shaft position on the rounded pear shape. Smooth the edges.",
      "Make a small open-front shoebox frame. Tape straw bearings through matching holes in the two sides so a wooden shaft can rotate freely and horizontally near the bottom of the box. Fit one removable cam snugly to the shaft and keep it centered beneath the follower.",
      "Attach a short cardboard arm and blunt handle to the shaft for a hand crank. Mark a pointer on the shaft and place a paper angle wheel on the frame so the pointer can indicate 0°, 45°, 90° and the other 45° intervals.",
      "Make a smooth flat-bottomed follower from the stick and cardboard foot. Pass the stick through two aligned loose guides above the cam, so it slides vertically without tilting. Attach a lightweight cardboard character to the top. Turn slowly and check that gravity keeps the foot touching the cam without binding.",
      "Tape a ruler vertically beside the follower. Mark the same measurement point on the follower stick for every reading. Set the cam and angle pointer at 0° and record the height in millimeters.",
      "Turn the crank in the same direction to each 45° mark, stop, let the follower settle and record its height. Stop at 360° and check that it returned to its starting position. If not, check for slipped cam or guide friction and repeat the affected run.",
      "Complete three full rotations with each cam. Swap cams while the crank is stopped. Do not change the follower, measuring scale or guides.",
      "For each rotation, subtract the lowest recorded height from the highest recorded height to find sampled displacement. Calculate the average displacement of the three runs for each cam.",
      "For each cam and angle mark, average its three height readings. Graph all three profiles on the same height-versus-angle graph. Keep 360° readings separate so you can see how closely the cycle repeats."
    ],
    "tables": [
      {
        "title": "Follower position (complete a copy for each cam)",
        "cols": [
          "Shaft angle (°)",
          "Run 1 (mm)",
          "Run 2 (mm)",
          "Run 3 (mm)",
          "Average height (mm)"
        ],
        "rows": [
          "0",
          "45",
          "90",
          "135",
          "180",
          "225",
          "270",
          "315",
          "360"
        ]
      },
      {
        "title": "Sampled follower displacement (maximum height minus minimum height)",
        "cols": [
          "Cam shape",
          "Run 1 (mm)",
          "Run 2 (mm)",
          "Run 3 (mm)",
          "Average (mm)"
        ],
        "rows": [
          "Centered circle",
          "Off-center circle",
          "Rounded pear"
        ]
      }
    ],
    "graph": "Line graph: shaft angle (°) on the x-axis and mean follower height (mm) on the y-axis, with a labeled line for each cam. A second bar graph can compare average sampled displacement (mm).",
    "questions": [
      "Which profile produced the largest sampled displacement? How can you explain this using the distance from shaft to cam edge?",
      "At which angles did the follower rise most quickly? Which profile had the longest interval with little movement?",
      "Did height at 360° match 0° on each run? What would cause it to differ?",
      "Why is it important that the follower rests on the cam and slides vertically instead of tilting?",
      "Where might machines use timed up-and-down movement?"
    ],
    "extension": "Design your own rounded cam profile for a character that pauses at the top. Test its position at the same angles; compare actual graph with your prediction.",
    "note": "A cam turns rotational motion into reciprocating (back-and-forth) motion. Reading only every 45° gives sampled, not necessarily absolute maximum or minimum displacement. Cardboard flex and friction can affect results."
  },
  {
    "id": "hand-powered-conveyor-belt",
    "title": "Build a Working Conveyor Belt",
    "difficulty": "Hard",
    "category": "Mechanical Engineering",
    "themes": [
      "engineering",
      "motion",
      "materials"
    ],
    "keywords": [
      "conveyor",
      "roller",
      "belt",
      "tension",
      "friction",
      "load",
      "cardboard",
      "crank",
      "transport"
    ],
    "summary": "Construct a miniature hand-powered conveyor, adjust the belt tension, and measure how reliably it carries lightweight cargo.",
    "time": {
      "active": "4–6 hours including build and trial runs",
      "waiting": "Glue drying (about 1 hour or as directed)"
    },
    "supplies": "Recycled cardboard, 2 cardboard tube rollers, blunt dowels, fabric or paper strap, tape, ruler, foam blocks",
    "question": "How does conveyor belt tension affect the amount of lightweight cargo a hand-powered conveyor can transport consistently?",
    "investigating": "A conveyor uses an endless loop over rollers to move materials. Friction between a turning drive roller and the belt pulls the loop along. A loose belt can slip or sag; a very tight one can increase resistance. You will compare three repeatable tension settings by changing the movable roller position and counting the maximum load a belt can transport reliably with a fixed number of slow crank turns.",
    "materials": [
      "Stiff recycled cardboard for a low base (about 35 cm × 15 cm), side supports and removable roller guide",
      "2 cardboard tube rollers about 3 cm diameter and 10 cm long, with snug cardboard discs in their ends",
      "2 blunt craft dowels (15–18 cm) for roller axles and paper straws for bearings",
      "1 flexible nonstretching strip (old cotton fabric or strong kraft paper reinforced at its taped seam), about 8 cm wide and roughly 65 cm long; trim to suit your roller spacing",
      "Masking tape, white glue, scissors, ruler, marker",
      "6 identical small lightweight foam blocks or folded cardboard cubes (about 2 cm wide, under 5 g each)",
      "One sheet of paper to make three marks and a numbered crank-turn tally; shallow catch tray"
    ],
    "safety": [
      "An adult cuts slots and axle holes. Use only blunt dowels and no electrical motors.",
      "Turn the crank slowly with hands clear of roller pinch points. Never force a stuck belt; stop first and only then adjust.",
      "Use light foam/cardboard items, not metal weights. Work on a low protected surface with a catch tray."
    ],
    "independent": "Belt tension adjustment (loose, gently snug, firmer but freely moving), recorded by the movable axle position in cm",
    "dependent": "Highest number of identical cargo blocks out of 6 that can all reach the catch tray within 5 drive-roller turns in all 3 trials",
    "controlled": [
      "Same belt width, material, rollers, belt seam and surface",
      "Same cargo blocks and placement pattern, evenly spaced in marked loading positions",
      "Same slow crank-turn count, direction and rate",
      "Same starting belt seam position, horizontal base, roller alignment and stop condition",
      "Same maximum set of six blocks; no added weights"
    ],
    "comparison": "Use the gently snug belt as your reference. Compare it with a slightly looser and a slightly firmer setting; do not tighten beyond what turns easily.",
    "repeat": "For each tension setting, test loads of 1–6 blocks in three separate trials at every load. Stop earlier if a setting jams; note that result as unsuccessful.",
    "procedure": [
      "Make a low rectangular cardboard frame and mount two parallel roller axle bearings near opposite ends. Cardboard tube rollers should turn freely on blunt axles; attach one roller firmly to its axle so a cardboard handle can turn it by hand.",
      "Ask an adult to make matched short slots in the two side supports at the free-roller end. Fit sliding cardboard bearing supports into the slots. Keep the free axle square to the frame and use tape tabs to secure both supports at measured positions.",
      "Wrap the flexible strip around both rollers and tape its ends securely into a smooth loop. Turn the empty belt slowly and check that it stays centered. Put a lightweight cardboard deck beneath the upper belt run so it supports the cargo without pinching the belt.",
      "Set the movable roller to a gently snug setting. Mark its axle position (cm from fixed axle) on both sides. Mark a slightly closer position for loose and a slightly farther position for firmer, only if the crank still turns freely. Use the same belt length at all settings.",
      "Draw six evenly spaced cargo positions on the belt's top run; keep loads balanced across the width. Mark the drive roller or crank so a full rotation is easy to count. Place a shallow receiving tray immediately below the discharge end.",
      "At each tension setting, put one block at the first marked position, return the starting seam to its mark, and turn exactly five complete crank rotations at a slow consistent rate. Count how many blocks arrive correctly in the tray. Stop and mark any stall as unsuccessful; do not force it.",
      "Repeat three times at this load, then test two blocks through six blocks, adding one block at a time. Return all marks and the tray to the same starting conditions. Repeat the sequence for all three tension settings.",
      "In each cell, write how many blocks reached the tray out of the number loaded (for example, write fractions using the actual counts, not guessed values). For each setting, identify the largest tested load that arrived intact in all three trials within five turns.",
      "Graph the largest reliably transported load for each setting, and compare the actual observed slip, sag, wandering and stalls in your notebook."
    ],
    "tables": [
      {
        "title": "Cargo transport trials (copy for each tension setting; record count delivered)",
        "cols": [
          "Blocks loaded",
          "Trial 1 (#)",
          "Trial 2 (#)",
          "Trial 3 (#)",
          "All arrived in all 3 trials?",
          "Observations"
        ],
        "rows": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6"
        ]
      },
      {
        "title": "Reliable load comparison",
        "cols": [
          "Tension setting",
          "Axle spacing (cm)",
          "Largest reliable load (# blocks)",
          "Observed behavior"
        ],
        "rows": [
          "Loose",
          "Gently snug",
          "Firmer"
        ]
      }
    ],
    "graph": "Bar graph with belt tension setting (and measured axle spacing in cm) on the x-axis and highest reliable load (number of blocks, 0–6) on the y-axis.",
    "questions": [
      "Which tension setting carried the largest reliable load? Did the belt slip, sag or stall at a different setting?",
      "How does friction between the drive roller and belt help move cargo?",
      "Why might making a belt tighter increase resistance instead of always improving performance?",
      "Why is a load considered reliable only when all three trials succeed?",
      "How might conveyor engineers prevent a belt from drifting off a roller?"
    ],
    "extension": "Try covering the same drive roller with a removable thin textured sleeve. Hold tension and load constant and repeat three transport trials for comparison.",
    "note": "Axle spacing is only a repeatable proxy for tension with the same fixed-length belt, not a direct force measurement. Never compare these classroom results with industrial conveyor load ratings."
  },
  {
    "id": "gravity-marble-sorter",
    "title": "Build an Automatic Marble Sorter",
    "difficulty": "Hard",
    "category": "Engineering / Applied Physics",
    "themes": [
      "engineering",
      "motion",
      "materials"
    ],
    "keywords": [
      "gravity",
      "marbles",
      "sorter",
      "sorting",
      "ramp",
      "angle",
      "size",
      "separation",
      "hopper",
      "chute",
      "accuracy"
    ],
    "summary": "Design a gravity-powered sorting machine and find which ramp angle separates small and large marbles most accurately.",
    "time": {
      "active": "4–5 hours including construction and testing",
      "waiting": "Glue drying (about 1 hour or as directed)"
    },
    "supplies": "Recycled cardboard, 10 small and 10 large marbles, craft sticks, tape, ruler, protractor, two collection cups",
    "question": "How does changing the ramp angle affect sorting accuracy when the marble sizes and sorting gap remain the same?",
    "investigating": "A size sorter separates objects using a fixed opening: small marbles can pass through a gap that large marbles cannot enter. Gravity pulls the marbles down an inclined chute, while rail geometry guides their paths. A steep ramp can speed up marbles and make them skip openings, while a shallow ramp may not move them reliably. Your machine will compare three ramp angles using the same sorting gap and batches.",
    "materials": [
      "Recycled corrugated cardboard for a 35 cm × 12 cm ramp, sidewalls and a 10 cm enclosed feed hopper",
      "2 straight craft-stick or smooth cardboard guide rails, about 15 cm each",
      "10 small marbles (about 12 mm diameter) and 10 larger marbles (about 18 mm diameter) — verify their actual diameters with a ruler; borrowed sizes are fine if clearly different",
      "2 low collection cups or shallow cardboard bins, labeled small and large",
      "Cardboard blocks or book stacks to support the adjustable ramp; protractor or printed angle guide",
      "Tape, white glue, scissors and ruler; marker for labels",
      "Large shallow tray with raised edges to contain escaped marbles"
    ],
    "safety": [
      "Marbles are a choking and trip hazard. Do not put them in your mouth; keep them away from young children and pets, and count all marbles before and after each test. Use a shallow catch tray.",
      "An adult cuts the sorting opening and any difficult cardboard parts. Never launch marbles or test near the edge of a high surface.",
      "Keep stable supports low and hands clear of rolling marbles. Feed them one at a time without pushing."
    ],
    "independent": "Ramp angle: 10°, 20°, and 30° (or three measured feasible angles several degrees apart)",
    "dependent": "Sorting accuracy (%) = number correctly sorted into the intended bins / 20 marbles fed × 100",
    "controlled": [
      "Same 10 small and 10 large marbles, sorting opening, guide rails and track width",
      "Same release point, one marble at a time, same mixed feed order for every trial",
      "Same ramp materials and sidewalls; bins in the same positions below each exit",
      "Same rule: stuck, escaped, or wrong-bin marbles count as incorrect; wait at most 5 seconds per marble"
    ],
    "comparison": "Use the 20° ramp as the middle-angle comparison setting, or the middle of three measured feasible angles.",
    "repeat": "Run 3 batches of 20 marbles at each angle (10 of each size per batch), using the same mixed feed order. Count every marble, including any that get stuck.",
    "procedure": [
      "Measure the two marble diameters and check that all small marbles are smaller than all large ones. Choose a gap about halfway between the largest small diameter and smallest large diameter (for example, a 15 mm gap for 12 mm and 18 mm marbles).",
      "Build a low cardboard chute with tall sidewalls and an open-topped feed hopper with a simple cardboard release flap. Guide the feed to the center of the chute.",
      "Ask an adult to cut a rectangular sorting opening near the center of the ramp. Fit two smooth guide rails along the opening at your chosen gap, with a gentle funnel at its entrance. Make the opening long enough (about 10–15 cm) for small marbles to drop, while larger marbles bridge the rails and continue rolling.",
      "Put a labeled small bin directly underneath the opening and a labeled large bin at the downhill exit, safely inside a larger tray. Test each marble type by hand at 20° or your middle angle to make sure the physical gap works. Fix the gap before collecting any experimental measurements.",
      "Set the first ramp angle to 10°. Measure with a protractor relative to horizontal, and use stable low blocks to hold it. If a suggested angle is not safe or feasible, choose another measured angle before testing and use the same three angles throughout.",
      "Prepare a mixed feed order using all 20 marbles. Release each with the same flap, one at a time, without pushing. Give each marble up to 5 seconds to arrive. Record whether it reached the correct bin, reached the wrong bin, escaped or got stuck. Clear the chute only after the marble stops.",
      "After all 20 marbles, count the totals: correct small, correct large, wrong bin and stuck/escaped. They must sum to 20. Divide the number correctly sorted by 20 and multiply by 100 to find accuracy (%).",
      "Repeat three batches at that angle, resetting the bins and restoring the same mixed feed order each time. Change only the ramp angle, then repeat three batches at each of the other angles.",
      "Calculate average sorting accuracy for each angle using three trials. Graph the mean accuracy against ramp angle and describe which type of error was most common at each angle."
    ],
    "tables": [
      {
        "title": "Sorting observations (copy for each angle)",
        "cols": [
          "Trial",
          "Correct small (#)",
          "Correct large (#)",
          "Wrong bin (#)",
          "Stuck or escaped (#)",
          "Accuracy (%)"
        ],
        "rows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Sorting accuracy comparison",
        "cols": [
          "Ramp angle (°)",
          "Trial 1 (%)",
          "Trial 2 (%)",
          "Trial 3 (%)",
          "Average accuracy (%)"
        ],
        "rows": [
          "10",
          "20",
          "30"
        ]
      }
    ],
    "graph": "Line graph: measured ramp angle (°) on the x-axis and average sorting accuracy (%) on the y-axis, scaled from 0 to 100%.",
    "questions": [
      "Which angle separated the marbles most accurately? What kinds of error happened at the steepest and shallowest settings?",
      "Why must the gap stay the same while you change angle?",
      "How did gravity and track friction affect the movement of the marbles?",
      "Did your small and large marbles have similar rates of correct sorting?",
      "How could real sorting equipment handle items of nearly identical size?"
    ],
    "extension": "Choose the best angle and test a longer versus shorter sorting opening of the same width. Keep all other conditions the same and compare accuracy in three batches each.",
    "note": "This is a gravity-powered size separator, not an electronic or color sorter. If your actual marbles differ from the example diameters, choose a measured gap between their sizes. Any marble that fails to reach its correct bin within the time limit counts as incorrect."
  },
  {
    "id": "working-canal-lock",
    "title": "Build a Working Canal Lock",
    "difficulty": "Hard",
    "category": "Civil Engineering / Fluid Physics",
    "themes": [
      "engineering",
      "water",
      "motion"
    ],
    "keywords": [
      "canal",
      "lock",
      "boat",
      "water level",
      "gate",
      "sluice",
      "civil engineering",
      "flow",
      "elevation",
      "equalize",
      "gravity"
    ],
    "summary": "Make a miniature open-water canal lock that lifts a toy boat, and measure how the water-inlet opening affects leveling time.",
    "time": {
      "active": "4–6 hours including construction and testing",
      "waiting": "Sealant or tape setup (allow to dry as directed; test for leaks first)"
    },
    "supplies": "3 recycled plastic containers, waterproof tape or reusable putty, cardboard/plastic gate pieces, bottle caps, ruler, stopwatch",
    "question": "How does the opening size of a water-inlet gate affect the time needed to equalize water levels between an upper water body and a lock chamber?",
    "investigating": "A canal lock lets boats move between waterways at different elevations without a steep water slope. With the lower gate closed, water enters the lock chamber from the upper waterway through a controllable inlet. The water surfaces approach the same level, raising the boat by buoyancy; only when levels match may the upper boat gate open. Water flows from a higher free surface to a lower free surface because of gravity. This open-air model tests inlet size, not a real canal's operating pressure.",
    "materials": [
      "One long open-top plastic food-storage bin (about 36 × 12 cm or larger) with two removable watertight dividers creating three compartments",
      "Two plastic divider pieces (cut from packaging by an adult), snug reusable guide slots, waterproof tape or reusable non-toxic sealing putty",
      "One smooth plastic sliding inlet flap on the upper divider with three marks for exposed opening height: 3 mm, 6 mm and 9 mm; same opening width about 10 mm (adult makes the opening)",
      "Two removable sliding main boat gates (the dividers may lift vertically out of snug guide slots) with safe handles, and one bottle cap or small light toy boat narrow enough to pass between the guides",
      "Ruler with millimeter markings, washable marker, measuring cup, water (about 2 liters), stopwatch",
      "Shallow spill tray and towels"
    ],
    "safety": [
      "Use only open-top containers, water and gravity. Do not seal, pressurize, heat or connect anything to household wiring.",
      "An adult cuts dividers and gate openings and smooths all edges. Use non-toxic materials; never drink model water.",
      "Work on a stable low surface over a tray. Wipe spills immediately and keep electronic devices dry."
    ],
    "independent": "Exposed height of the fixed-width inlet opening (mm): 3, 6, and 9 mm, or three measured gate positions",
    "dependent": "Elapsed time (s) for upper-waterway and chamber surface heights to become within 2 mm of one another and stay within 2 mm for 5 seconds",
    "controlled": [
      "Same chamber and reservoir dimensions, inlet width, flap design, water temperature, boat mass and starting water levels",
      "Same starting level difference (e.g., upper 60 mm, chamber 20 mm, lower 20 mm), same gate timing and ruler locations",
      "Main gates and lower outlet remain closed during every measurement; same stopping rule and no leakage",
      "Same timekeeper and no stirring, blowing or pumping"
    ],
    "comparison": "The middle inlet height (6 mm) is the reference. Compare the smaller and larger openings, not whether the gate is open versus completely shut.",
    "repeat": "Perform 3 independent filling trials for each of the 3 opening sizes. Reset all water levels between trials.",
    "procedure": [
      "Place the long open-top container in a spill tray. Fit two firmly sealed removable dividers to form three compartments. Fit small guide strips along the sides to keep dividers snug and upright while allowing them to lift vertically when their adjacent water surfaces are equal.",
      "Design a small rectangular inlet near the base of the upper-to-middle divider. Have an adult make a smooth opening about 10 mm wide and at least 9 mm high; fit a snug sliding flap guided by tape tabs. Mark 3, 6 and 9 mm positions so opening width stays the same.",
      "Label each divider as a main boat gate, one at each end of the chamber. Mark and test their closed positions. They must remain watertight while closed and slide out when neighboring levels match; test this safely with equal shallow water on both sides. Test all seals by filling one compartment; adjust any leak before collecting measurements.",
      "Use rulers or taped scales at the same level reference in the upper reservoir and chamber. Mark starting heights, for instance upper 60 mm and chamber/lower 20 mm. Choose lower heights if necessary to prevent overflow, keeping the same initial difference throughout.",
      "Float a light model boat in the chamber. Confirm that the lower gate is closed and the water inlet is shut. Fill or empty compartments to the marked start levels and let waves settle.",
      "Quickly expose the first inlet height, start the timer, and observe the water flowing into the chamber. Watch both level markings without touching the boat. Stop timing at the moment the levels have been within 2 mm for five continuous seconds. If they have not reached that condition within 180 seconds, record >180 s rather than inventing an equalization time.",
      "Record the observed time and final levels, and close the inlet. Only when the levels meet the stopping condition, slowly lift the upper main gate with its handle, guide the floating bottle-cap boat into the upper canal without pushing it underwater, then lower the gate into its guides. Do not include this demonstration in timed measurement.",
      "Return the boat to the chamber when adjacent levels are equal and close the gate. Scoop water back to restore the exact initial upper, chamber and lower water heights. Repeat two more trials at the same opening; then perform three trials each at the other two opening heights.",
      "Calculate average measured equalization time at each opening size only when all three trials meet the stopping condition. For censored trials, mark >180 s and explain why the average is not calculated. Graph the completed averages and identify any incomplete settings."
    ],
    "tables": [
      {
        "title": "Inlet tests (record time to within 2 mm for 5 seconds)",
        "cols": [
          "Opening height (mm)",
          "Trial 1 (s or >180)",
          "Trial 2 (s or >180)",
          "Trial 3 (s or >180)",
          "Mean (s if all complete)"
        ],
        "rows": [
          "3",
          "6",
          "9"
        ]
      },
      {
        "title": "Initial/final level check (copy for each opening size)",
        "cols": [
          "Trial",
          "Upper start (mm)",
          "Chamber start (mm)",
          "Upper final (mm)",
          "Chamber final (mm)",
          "Observations"
        ],
        "rows": [
          "1",
          "2",
          "3"
        ]
      }
    ],
    "graph": "Bar graph: inlet opening height (mm) on the x-axis and average equalization time (s) on the y-axis. Mark settings with incomplete trials as >180 s or not completed rather than assigning fabricated times.",
    "questions": [
      "Which measured inlet setting allowed the lock chamber and upper reservoir to reach similar levels fastest?",
      "How did water flow change as the difference in water levels became smaller?",
      "Why should the lower gate remain closed while you raise the boat?",
      "Why must boat gates be opened only after the two water levels equalize?",
      "How do chamber size, leaks and surface waves affect the results of this model?"
    ],
    "extension": "Demonstrate the reverse journey: place the boat in the chamber at the upper level and close the upper gate. Use a similar small controlled lower outlet to drain the chamber into the lower reservoir. Once those water surfaces are within 2 mm for five seconds, close the outlet, lift the lower main gate, and guide the floating boat into the lower canal. Keep all containers open to the air.",
    "note": "A real lock generally uses controlled culverts or sluices to fill and drain its chamber. This model uses a simple gravity inlet; the finite upper reservoir also falls as the chamber rises. Equalization can be asymptotic, so the 2 mm and five-second criteria make it measurable. The experiment never opens the main gates against unequal water levels."
  }
]);
