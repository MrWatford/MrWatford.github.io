/* =========================================================
   INTERACTIVE SOLAR SYSTEM — the numbers and words
   (science/solar-system.html)
   ---------------------------------------------------------
   Numbers come from NASA's Planetary Fact Sheet (metric) and
   Sun Fact Sheet, checked December 1, 2026. Re-check them each
   school year and update SOLAR_REVIEWED.
   Rules for this page:
   • No moon counts (they change as new moons are found). List names instead.
   • No "how the solar system formed" stories.
   • null means "doesn't apply" — the page explains why in the *Note field.
   Units:
     diameterKm  – kilometers across at the equator
     gravity     – m/s² (gas and ice giants: at the 1-bar cloud level)
     rotationHrs – one spin compared to the stars, in hours (negative = spins backward)
     dayHrs      – one solar day (sunrise to sunrise), in hours
     distanceMkm – average distance in millions of km (from the Sun; the Moon: from Earth)
     orbitDays   – one trip around the Sun (the Moon: around Earth), in Earth days
     tempC       – average temperature in °C
   ========================================================= */

window.SOLAR_REVIEWED = "2026-12-01";

window.SOLAR_SOURCES = {
  "factsheet":   { title: "Planetary Fact Sheet (Metric)", publisher: "NASA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" },
  "fs-notes":    { title: "Planetary Fact Sheet Notes", publisher: "NASA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html" },
  "sun-sheet":   { title: "Sun Fact Sheet", publisher: "NASA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html" },
  "planets":     { title: "About the Planets", publisher: "NASA Science", url: "https://science.nasa.gov/solar-system/planets/" },
  "earth":       { title: "Earth Facts", publisher: "NASA Science", url: "https://science.nasa.gov/earth/facts/" },
  "neptune":     { title: "Neptune Facts", publisher: "NASA Science", url: "https://science.nasa.gov/neptune/neptune-facts/" },
  "venus":       { title: "Venus Facts", publisher: "NASA Science", url: "https://science.nasa.gov/venus/venus-facts/" },
  "jupiter":     { title: "Jupiter Facts", publisher: "NASA Science", url: "https://science.nasa.gov/jupiter/jupiter-facts/" },
  "saturn":      { title: "Saturn Facts", publisher: "NASA Science", url: "https://science.nasa.gov/saturn/facts/" },
  "mars":        { title: "Mars Facts", publisher: "NASA Science", url: "https://science.nasa.gov/mars/facts/" },
  "moonlight":   { title: "Moonlight", publisher: "NASA Science", url: "https://science.nasa.gov/moon/moonlight/" },
  "asteroids":   { title: "Asteroids", publisher: "NASA Science", url: "https://science.nasa.gov/solar-system/asteroids/" },
  "scale":       { title: "How Big Is the Solar System?", publisher: "NASA Science", url: "https://science.nasa.gov/learning-resources/how-big-is-the-solar-system/" }
};

/* Order matters: this is the order of the "Choose an object" list
   and of Previous / Next. Planets are in order outward from the Sun. */
window.SOLAR_BODIES = [
  { id: "sun", name: "The Sun", kind: "Star", art: "sun",
    overview: "The Sun is a star, not a planet. It sits at the center of our solar system, and every planet travels around it. It gives us light and warmth.",
    diameterKm: 1391400, gravity: 274.0, gravityNote: "at its visible surface (no solid ground)",
    rotationHrs: 609.12, rotationNote: "at 16° from its equator; the Sun is not solid, so different parts spin at different speeds",
    dayHrs: null, dayNote: "Doesn't apply: the Sun makes daylight, it doesn't have sunrises",
    distanceMkm: null, distanceNote: "Doesn't apply: the Sun is the center",
    orbitDays: null, orbitNote: "Doesn't apply: the planets travel around the Sun",
    tempC: null, tempNote: "Its visible surface is about 5,500 °C (5,772 kelvin)",
    moons: null, rings: false,
    sources: ["sun-sheet", "planets"] },

  { id: "mercury", name: "Mercury", kind: "Rocky planet", art: "mercury", orbitAu: 0.387,
    overview: "Mercury is the smallest planet and the closest one to the Sun. It races around the Sun faster than any other planet, but it spins very slowly.",
    diameterKm: 4879, gravity: 3.7, rotationHrs: 1407.6, dayHrs: 4222.6,
    distanceMkm: 57.9, orbitDays: 88.0, tempC: 167, tempNote: "an average of its very hot day side and very cold night side",
    moons: [], rings: false, link: "planet-poster",
    sources: ["factsheet", "fs-notes"] },

  { id: "venus", name: "Venus", kind: "Rocky planet", art: "venus", orbitAu: 0.723,
    overview: "Venus is the hottest planet. Its thick air of carbon dioxide traps heat like a blanket. It also spins backward compared to most planets, and very slowly.",
    diameterKm: 12104, gravity: 8.9, rotationHrs: -5832.5, dayHrs: 2802.0,
    distanceMkm: 108.2, orbitDays: 224.7, tempC: 464,
    moons: [], rings: false, link: "planet-poster",
    sources: ["factsheet", "venus"] },

  { id: "earth", name: "Earth", kind: "Rocky planet", art: "earth", orbitAu: 1.0,
    overview: "Earth is our home. It is the biggest of the four rocky planets, and it is the only place we know of where living things live.",
    diameterKm: 12756, gravity: 9.8, rotationHrs: 23.9, dayHrs: 24.0,
    distanceMkm: 149.6, orbitDays: 365.2, tempC: 15,
    moons: ["the Moon"], rings: false, link: "planet-poster",
    sources: ["factsheet", "earth"] },

  { id: "moon", name: "The Moon", kind: "Moon (of Earth)", art: "moon", parent: "earth",
    overview: "The Moon travels around Earth, not straight around the Sun. It makes no light of its own. Moonlight is sunlight bouncing off its surface.",
    diameterKm: 3475, gravity: 1.6, rotationHrs: 655.7, dayHrs: 708.7,
    distanceMkm: 0.384, distanceFrom: "Earth", orbitDays: 27.3, orbitsAround: "Earth",
    tempC: -20, tempNote: "an average of its very hot day side and very cold night side",
    moons: null, rings: false,
    sources: ["factsheet", "moonlight"] },

  { id: "mars", name: "Mars", kind: "Rocky planet", art: "mars", orbitAu: 1.524,
    overview: "Mars looks red because the iron in its rocks and dust has rusted. A day on Mars is only a little longer than a day on Earth.",
    diameterKm: 6792, gravity: 3.7, rotationHrs: 24.6, dayHrs: 24.7,
    distanceMkm: 228.0, orbitDays: 687.0, tempC: -65,
    moons: ["Phobos", "Deimos"], rings: false, link: "planet-poster",
    sources: ["factsheet", "mars"] },

  { id: "jupiter", name: "Jupiter", kind: "Gas giant", art: "jupiter", orbitAu: 5.20,
    overview: "Jupiter is the largest planet, about 11 times wider than Earth. It has no solid surface to stand on, and it spins faster than any other planet.",
    diameterKm: 142984, gravity: 23.1, gravityNote: "at the cloud level where the air pressure matches Earth's at sea level (1 bar)",
    rotationHrs: 9.9, dayHrs: 9.9,
    distanceMkm: 778.5, orbitDays: 4331, tempC: -110, tempNote: "at the 1-bar cloud level",
    moons: ["Io", "Europa", "Ganymede", "Callisto"], rings: true, link: "planet-poster",
    sources: ["factsheet", "fs-notes", "jupiter"] },

  { id: "saturn", name: "Saturn", kind: "Gas giant", art: "saturn", orbitAu: 9.58,
    overview: "Saturn has the brightest, widest rings of any planet. The rings are made of countless pieces of ice and rock. Like Jupiter, it has no solid surface.",
    diameterKm: 120536, gravity: 9.0, gravityNote: "at the cloud level where the air pressure matches Earth's at sea level (1 bar)",
    rotationHrs: 10.7, dayHrs: 10.7,
    distanceMkm: 1432.0, orbitDays: 10747, tempC: -140, tempNote: "at the 1-bar cloud level",
    moons: ["Titan", "Enceladus"], rings: true, link: "planet-poster",
    sources: ["factsheet", "fs-notes", "saturn"] },

  { id: "uranus", name: "Uranus", kind: "Ice giant", art: "uranus", orbitAu: 19.2,
    overview: "Uranus spins almost on its side, so its poles take turns pointing toward the Sun. It also spins backward compared to most planets.",
    diameterKm: 51118, gravity: 8.7, gravityNote: "at the cloud level where the air pressure matches Earth's at sea level (1 bar)",
    rotationHrs: -17.2, dayHrs: 17.2,
    distanceMkm: 2867.0, orbitDays: 30589, tempC: -195, tempNote: "at the 1-bar cloud level",
    moons: ["Titania", "Miranda"], rings: true, link: "planet-poster",
    sources: ["factsheet", "fs-notes", "neptune"] },

  { id: "neptune", name: "Neptune", kind: "Ice giant", art: "neptune", orbitAu: 30.1,
    overview: "Neptune is the farthest planet from the Sun, more than 30 times as far as Earth. It is dark, cold, and whipped by very fast winds.",
    diameterKm: 49528, gravity: 11.0, gravityNote: "at the cloud level where the air pressure matches Earth's at sea level (1 bar)",
    rotationHrs: 16.1, dayHrs: 16.1,
    distanceMkm: 4515.0, orbitDays: 59800, tempC: -200, tempNote: "at the 1-bar cloud level",
    moons: ["Triton"], rings: true, link: "planet-poster",
    sources: ["factsheet", "neptune"] },

  { id: "pluto", name: "Pluto", kind: "Dwarf planet", art: "pluto", orbitAu: 39.5,
    overview: "Pluto is a dwarf planet, smaller than our Moon. It travels far beyond Neptune in a region of icy objects. It spins backward, like Venus and Uranus.",
    diameterKm: 2376, gravity: 0.6, rotationHrs: -153.3, dayHrs: 153.3,
    distanceMkm: 5906.4, orbitDays: 90560, tempC: -225,
    moons: ["Charon"], rings: false,
    sources: ["factsheet", "planets"] }
];

/* Space missions. Status changes! Re-check each one before the school year
   and update "checked". type: flyby, orbiter, lander, rover, crewed. */
window.MISSION_TYPES = {
  flyby:   "Flyby: zooms past its target and keeps going, taking pictures and measurements on the way.",
  orbiter: "Orbiter: goes into orbit around its target, so it can study it for a long time.",
  lander:  "Lander: sets down on the surface and stays in one place.",
  rover:   "Rover: lands, then drives around the surface like a science lab on wheels.",
  crewed:  "Crewed: carries astronauts."
};

window.SOLAR_MISSIONS = [
  { id: "apollo-11", name: "Apollo 11", type: "crewed", target: "moon", status: "Completed", statusDate: "July 24, 1969",
    summary: "Neil Armstrong and Buzz Aldrin became the first people to walk on the Moon on July 20, 1969, while Michael Collins orbited above.",
    question: "What can people do on the Moon that a robot can't?",
    checked: "2026-12-01", url: "https://www.nasa.gov/mission/apollo-11/", publisher: "NASA" },
  { id: "artemis-2", name: "Artemis II", type: "crewed", typeNote: "flew around the Moon without landing", target: "moon", status: "Completed", statusDate: "April 10, 2026",
    summary: "Four astronauts flew around the Moon and back in about 10 days, the first crewed trip to the Moon in more than 50 years.",
    question: "Why test a trip around the Moon before trying to land?",
    checked: "2026-12-01", url: "https://www.nasa.gov/news-release/nasa-welcomes-record-setting-artemis-ii-moonfarers-back-to-earth/", publisher: "NASA" },
  { id: "perseverance", name: "Perseverance", type: "rover", target: "mars", status: "Active", statusDate: "October 2026",
    summary: "Perseverance landed in Jezero Crater on February 18, 2021. It drives across Mars studying rocks and collecting samples, and it has driven farther than any other rover.",
    question: "Why would scientists want to study rocks that formed in water?",
    checked: "2026-12-01", url: "https://science.nasa.gov/blogs/perseverance-mars-rover/2026/10/12/nasas-perseverance-sets-off-world-record-for-total-distance-driven/", publisher: "NASA Science" },
  { id: "juno", name: "Juno", type: "orbiter", target: "jupiter", status: "Active", statusDate: "still orbiting Jupiter in November 2026",
    summary: "Juno has been circling Jupiter since July 4, 2016. It studies Jupiter's clouds, its magnetic field, and moons like Io.",
    question: "Why does a looping orbit let Juno see Jupiter from many angles?",
    checked: "2026-12-01", url: "https://science.nasa.gov/mission/juno/", publisher: "NASA Science" },
  { id: "europa-clipper", name: "Europa Clipper", type: "orbiter", typeNote: "will orbit Jupiter and fly past its moon Europa many times", target: "jupiter", status: "On its way", statusDate: "arrives at Jupiter in April 2030",
    summary: "Europa Clipper launched October 14, 2024. It is headed to Jupiter to study the icy moon Europa, its surface, and the ocean scientists think lies under the ice.",
    question: "Why might it swing past Earth on the way to Jupiter?",
    checked: "2026-12-01", url: "https://science.nasa.gov/blogs/europa-clipper/2026/11/25/nasas-europa-clipper-zooming-by-earth-on-way-to-jupiters-icy-moon/", publisher: "NASA Science" },
  { id: "cassini", name: "Cassini", type: "orbiter", target: "saturn", status: "Completed", statusDate: "September 15, 2017",
    summary: "Cassini studied Saturn, its rings, and its moons for 13 years. At the end, NASA steered it into Saturn's clouds on purpose to protect moons like Titan and Enceladus.",
    question: "Why would NASA want to protect Saturn's moons from a used-up spacecraft?",
    checked: "2026-12-01", url: "https://science.nasa.gov/mission/cassini/", publisher: "NASA Science" },
  { id: "new-horizons", name: "New Horizons", type: "flyby", target: "pluto", status: "Active", statusDate: "woke from a planned rest in June 2026",
    summary: "New Horizons flew past Pluto on July 14, 2015, giving us our first close-up pictures of it. Now it is exploring the icy region beyond Neptune.",
    question: "Why can't a flyby craft stop and study Pluto for a long time?",
    checked: "2026-12-01", url: "https://science.nasa.gov/missions/new-horizons/nasas-new-horizons-spacecraft-wakes-from-hibernation-in-good-health/", publisher: "NASA Science" },
  { id: "voyager-1", name: "Voyager 1", type: "flyby", typeNote: "flew past Jupiter and Saturn, and is now beyond the planets", target: "saturn", status: "Active", statusDate: "engineers are working on a data problem that began in November 2026",
    summary: "Voyager 1 launched in 1977 and flew past Jupiter and Saturn. It is now the farthest spacecraft from Earth. Its radio signal takes about a full day to reach us.",
    question: "If a message takes a day to arrive, how long until engineers hear an answer to a command?",
    checked: "2026-12-01", url: "https://science.nasa.gov/blogs/voyager/2026/11/18/voyager-1-engineers-analyze-data-issue-ready-to-confirm-light-day/", publisher: "NASA Science" }
];
