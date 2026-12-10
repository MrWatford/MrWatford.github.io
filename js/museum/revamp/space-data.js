/* Space & Planetarium wing data: the Lander Missions worlds, the features
   students scan with the rover, the photo gallery, and the extra photos and
   sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 5, 2026).
   Gravity numbers come from NASA's Planetary Fact Sheet (the same values used in
   js/discovery/solar-data.js). Titan's gravity is worked out from the mass and
   radius in NASA's Saturnian Satellite Fact Sheet.
   School rule: measurements, missions, and descriptions only. No ages or
   formation stories. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (real photographs; radar map marked as such) ---- */
  const photos = {
    "moon-tycho": ["Tycho crater from orbit", "Looking straight down on Tycho, a big round crater on the Moon with a mountain peak in the middle", "NASA / GSFC / Arizona State University (Lunar Reconnaissance Orbiter)", "https://commons.wikimedia.org/wiki/File:LRO_WAC_Tycho_crater_mosaic.jpg", "Public domain", null],
    "moon-bootprint": ["Apollo 11 bootprint", "A single astronaut bootprint pressed into fine gray Moon dust", "NASA / Buzz Aldrin", "https://commons.wikimedia.org/wiki/File:Apollo_11_bootprint.jpg", "Public domain", null],
    "moon-full": ["The full Moon", "The full Moon photographed through a telescope, showing bright highlands, dark plains, and craters", "Gregory H. Revera", "https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "mars-olympus-mons": ["Olympus Mons", "The giant volcano Olympus Mons seen from above, with a ring of cliffs around its wide base and a crater at its top", "NASA (Viking orbiter), edited by Seddon", "https://commons.wikimedia.org/wiki/File:Olympus_Mons_alt.jpg", "Public domain", null],
    "mars-valles-marineris": ["Valles Marineris", "A globe view of Mars with the long canyon system Valles Marineris stretching across the middle", "NASA / USGS (Viking 1 orbiter mosaic)", "https://commons.wikimedia.org/wiki/File:Mars_Valles_Marineris.jpeg", "Public domain", null],
    "mars-rover-tracks": ["Curiosity's tracks", "Black-and-white view of zigzag wheel tracks crossing pebbly Martian ground, taken by the Curiosity rover", "NASA / JPL-Caltech", "https://commons.wikimedia.org/wiki/File:Curiosity_Rover%27s_tracks_on_Mars-Sol_16.jpg", "Public domain", null],
    "mercury-caloris": ["Caloris Basin (false color)", "A false-color view of Mercury where the huge round Caloris Basin shows up in orange", "NASA / JHU APL / Arizona State University / Carnegie Institution of Washington (MESSENGER)", "https://commons.wikimedia.org/wiki/File:PIA10359_Caloris_Basin_-_in_Color!.jpg", "Public domain", null],
    "mercury-hokusai": ["Hokusai crater", "A large crater on Mercury with steep walls and peaks in its middle, seen at a low angle by MESSENGER", "NASA / JHU APL / Carnegie Institution of Washington (MESSENGER)", "https://commons.wikimedia.org/wiki/File:Crater_Hokusai,_Mercury,_MESSENGER.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "titan-huygens-surface": ["Titan's surface from Huygens", "Orange ground scattered with rounded pebbles, photographed by the Huygens probe after it landed on Titan", "ESA / NASA / JPL / University of Arizona", "https://commons.wikimedia.org/wiki/File:Huygens_surface_color.jpg", "Public domain", null],
    "titan-lakes": ["Titan's lakes (radar map)", "A radar map of Titan's north pole. Dark blue patches are lakes and seas; the colors were added", "NASA / JPL-Caltech / USGS (Cassini radar)", "https://commons.wikimedia.org/wiki/File:PIA10008_Seas_and_Lakes_on_Titan.jpg", "Public domain", null],
    "saturn-cassini-view": ["Saturn from Cassini", "Saturn and its wide, bright rings in a natural-color view made from Cassini images", "NASA / JPL-Caltech / Space Science Institute / Cornell", "https://science.nasa.gov/photojournal/jewel-of-the-solar-system/", "Public domain (NASA)", null, "resized"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "nasa-moon-facts": ["Moon Facts", "NASA Science", "https://science.nasa.gov/moon/facts/"],
    "nasa-why-craters": ["Why Study Moon Craters?", "NASA Science", "https://science.nasa.gov/moon/lunar-craters/why-study-craters/"],
    "nasa-apollo-footprint": ["Apollo Footprint", "NASA Science", "https://science.nasa.gov/photojournal/apollo-footprint/"],
    "nasa-mars-facts": ["Mars Facts", "NASA Science", "https://science.nasa.gov/mars/facts/"],
    "nasa-curiosity": ["Mars Science Laboratory: Curiosity Rover", "NASA Science", "https://science.nasa.gov/mission/msl-curiosity/"],
    "nasa-mercury-facts": ["Mercury Facts", "NASA Science", "https://science.nasa.gov/mercury/facts/"],
    "nasa-messenger": ["MESSENGER", "NASA Science", "https://science.nasa.gov/mission/messenger/"],
    "nasa-hokusai": ["Hi, Hokusai!", "NASA Science", "https://science.nasa.gov/photojournal/hi-hokusai/"],
    "nasa-huygens": ["Ten Years Ago, Huygens Probe Lands on Surface of Titan", "NASA", "https://www.nasa.gov/image-article/ten-years-ago-huygens-probe-lands-surface-of-titan/"],
    "nasa-titan-pebbles": ["Titan's Pebbles", "NASA Science", "https://science.nasa.gov/photojournal/titans-pebbles/"],
    "nasa-saturn-sats": ["Saturnian Satellite Fact Sheet", "NASA", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html"],
    "nasa-saturn-facts": ["Saturn Facts", "NASA Science", "https://science.nasa.gov/saturn/facts/"],
    "nasa-cassini": ["Cassini", "NASA Science", "https://science.nasa.gov/mission/cassini/"],
    "nasa-jewel": ["Jewel of the Solar System", "NASA Science", "https://science.nasa.gov/photojournal/jewel-of-the-solar-system/"],
    "nasa-venus-facts": ["Venus Facts", "NASA Science", "https://science.nasa.gov/venus/venus-facts/"],
    "nasa-jupiter-facts": ["Jupiter Facts", "NASA Science", "https://science.nasa.gov/jupiter/jupiter-facts/"],
    "nasa-uranus-facts": ["Uranus Facts", "NASA Science", "https://science.nasa.gov/uranus/facts/"],
    "nasa-neptune-facts": ["Neptune Facts", "NASA Science", "https://science.nasa.gov/neptune/neptune-facts/"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });
  // already in museum-data.js, but keep the wing working if that file changes
  if (!S["nasa-factsheet"]) S["nasa-factsheet"] = { title: "Planetary Fact Sheet", publisher: "NASA", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" };

  /* ---- the worlds you land on ----
     g: surface gravity in m/s². air: how thick the air is (0 = none).
     chute: how much a parachute slows you (0 = it can't open). Positions are in meters. */
  const SOL = {};
  (window.SOLAR_BODIES || []).forEach(function (b) { SOL[b.id] = b; });
  function grav(id, fallback) { return SOL[id] && SOL[id].gravity ? SOL[id].gravity : fallback; }

  const worlds = [
    { id: "earth", name: "Earth", place: "Flight school training pad", g: grav("earth", 9.8), color: "#2f7fc1",
      air: 0.004, chute: 0, wind: 0, startAlt: 55, startX: -18, startVx: 1.2, fuel: 16, safeV: 4, padHalf: 9,
      left: -120, right: 120, training: true,
      gNote: "Earth's pull is our measuring stick: 1× Earth.",
      intro: "Welcome to flight school! Hold ⬆ or Space to fire the engine. Let go to fall. Land gently on the yellow pad.",
      sources: ["nasa-factsheet"] },
    { id: "moon", name: "The Moon", place: "A gray, cratered plain", g: grav("moon", 1.6), color: "#8a8f99",
      air: 0, chute: 0, wind: 0, startAlt: 120, startX: -70, startVx: 5, fuel: 9, safeV: 3, padHalf: 8,
      left: -190, right: 190,
      gNote: "The Moon's gravity is about one-sixth of Earth's.",
      intro: "The Moon! Its gravity is only about one-sixth of Earth's, so you'll fall slowly. Tiny taps on the engine go a long way.",
      sources: ["nasa-factsheet", "nasa-moon-facts"] },
    { id: "mars", name: "Mars", place: "Red, dusty ground with thin air", g: grav("mars", 3.7), color: "#c1502e",
      air: 0.0012, chute: 0.011, wind: 0.35, startAlt: 150, startX: 60, startVx: -4, fuel: 10, safeV: 3, padHalf: 8,
      left: -190, right: 175,
      gNote: "About 38% of Earth's pull. Mars has air, but it is very thin.",
      intro: "Mars has air, but it's thin. Open the parachute (P) and watch: it helps a little, but you'll still need the engine.",
      sources: ["nasa-factsheet", "nasa-mars-facts"] },
    { id: "mercury", name: "Mercury", place: "Close to a giant, blazing Sun", g: grav("mercury", 3.7), color: "#9c7b5b",
      air: 0, chute: 0, wind: 0, startAlt: 130, startX: -80, startVx: 7, fuel: 9, safeV: 3, padHalf: 7,
      left: -180, right: 185,
      gNote: "The same pull as Mars, about 38% of Earth's, but with no air at all.",
      intro: "Mercury, closest planet to the Sun. Look how big the Sun is from here! No air means no parachute. Engine only.",
      sources: ["nasa-factsheet", "nasa-mercury-facts"] },
    { id: "titan", name: "Titan", place: "Saturn's moon under thick orange haze", g: 1.35, color: "#c98a2b",
      air: 0.01, chute: 0.06, wind: 0.12, startAlt: 130, startX: -40, startVx: 2, fuel: 6, safeV: 3, padHalf: 8,
      left: -170, right: 180,
      gNote: "About 14% of Earth's pull, with air thicker than Earth's.",
      intro: "Titan, Saturn's biggest moon. Its air is thicker than Earth's and its gravity is weak, so a parachute works great. Press P! (Press P again to let it go.)",
      sources: ["nasa-saturn-sats", "nasa-titan"] }
  ];

  /* ---- features the rover scans (x = meters from the landing pad) ---- */
  const features = [
    // The Moon
    { id: "moon-mare", world: "moon", x: -95, kind: "mare", name: "Dark lava plain", photo: "moon-full",
      beacon: "Dark plain",
      facts: ["The dark patches you can see on the Moon from Earth are wide basins that filled with lava, which hardened into dark rock.",
        "Gravity on the Moon's surface is about one-sixth of Earth's. That's why astronauts seemed to bounce when they walked.",
        "The Moon is about 384,400 km (238,855 miles) from Earth on average."],
      sources: ["nasa-moon-facts"], say: "Look how your rover floats over the bumps. Low gravity!" },
    { id: "moon-bootprint", world: "moon", x: 58, kind: "bootprint", name: "Apollo 11 bootprint", photo: "moon-bootprint",
      beacon: "Footprints",
      facts: ["Buzz Aldrin photographed this bootprint during the Apollo 11 moonwalk on July 20, 1969.",
        "The Moon has no air, so there is no wind or rain to sweep footprints away.",
        "Astronauts left equipment, American flags, and even a camera behind on the Moon."],
      sources: ["nasa-apollo-footprint", "nasa-why-craters", "nasa-moon-facts"], say: "Footprints! With no wind or rain on the Moon, nothing sweeps them away." },
    { id: "moon-tycho", world: "moon", x: 138, kind: "crater", name: "Tycho crater", photo: "moon-tycho",
      beacon: "Big crater",
      facts: ["Tycho crater is more than 85 km (52 miles) wide.",
        "Craters are left behind when asteroids, meteoroids, and comets crash into the Moon's surface.",
        "This photo looks straight down from NASA's Lunar Reconnaissance Orbiter. Look for the mountain peak in the middle."],
      sources: ["nasa-moon-facts"] },
    // Mars
    { id: "mars-rover-tracks", world: "mars", x: -70, kind: "tracks", name: "Curiosity rover tracks", photo: "mars-rover-tracks",
      beacon: "Wheel tracks",
      facts: ["NASA's Curiosity rover landed in Gale Crater on Mars on August 6, 2012.",
        "Curiosity is about the size of a small SUV: about 3 m (10 ft) long and 2 m (7 ft) tall.",
        "It is climbing the slope of Mount Sharp, looking for clues about whether Mars could ever support tiny living things."],
      sources: ["nasa-curiosity"], say: "Wheel tracks! A real rover named Curiosity has been driving on Mars since 2012." },
    { id: "mars-olympus-mons", world: "mars", x: -150, kind: "lookout", name: "Olympus Mons", photo: "mars-olympus-mons",
      beacon: "Volcano lookout",
      facts: ["Olympus Mons is a giant volcano more than 25 miles (40 km) tall, much taller than Mount Everest's 8,848 m.",
        "Its base covers an area about the size of the state of Arizona.",
        "This view was made from pictures taken by NASA's Viking orbiter."],
      sources: ["nasa-mars-facts"], say: "See that low, wide mountain on the horizon? It's a volcano far taller than Mount Everest." },
    { id: "mars-valles-marineris", world: "mars", x: 158, kind: "canyon", name: "Valles Marineris", photo: "mars-valles-marineris",
      beacon: "Canyon edge",
      facts: ["Valles Marineris is a canyon system about 3,870 km (2,400 miles) long and up to 9.3 km (5.8 miles) deep.",
        "It is more than 10 times longer and wider than the Grand Canyon.",
        "Mars looks red because the iron in its rocks, soil, and dust has rusted."],
      sources: ["nasa-mars-facts"], say: "Careful at the edge! This canyon is more than 10 times longer than the Grand Canyon." },
    // Mercury
    { id: "mercury-hokusai", world: "mercury", x: -110, kind: "rays", name: "Hokusai crater", photo: "mercury-hokusai",
      beacon: "Bright rays",
      facts: ["Hokusai crater is 114 km (71 miles) wide.",
        "Bright streaks called rays spread out from it for more than 1,000 km across Mercury.",
        "Craters on Mercury are named after famous artists, musicians, and authors."],
      sources: ["nasa-hokusai", "nasa-mercury-facts"], say: "Those white streaks are rays of material thrown out when the crater was made." },
    { id: "mercury-caloris", world: "mercury", x: 120, kind: "basin", name: "Caloris Basin", photo: "mercury-caloris",
      beacon: "Basin rim",
      facts: ["Caloris is a huge impact basin about 1,550 km (960 miles) across.",
        "NASA's MESSENGER was the first spacecraft to orbit Mercury. It studied the planet from 2011 to 2015.",
        "This photo uses false color, so different kinds of rock show up as different colors."],
      sources: ["nasa-mercury-facts", "nasa-messenger"], say: "Those far-off mountains are the rim of a basin about 1,550 km across!" },
    // Titan
    { id: "titan-huygens-surface", world: "titan", x: 55, kind: "pebbles", name: "Huygens landing site", photo: "titan-huygens-surface",
      beacon: "Pebbles",
      facts: ["The Huygens probe took this photo on Titan's surface on January 14, 2005.",
        "Huygens floated down under parachutes for more than two hours before it landed.",
        "It was the first landing ever on a moon in the outer solar system."],
      sources: ["nasa-huygens", "nasa-titan-pebbles"], say: "Pebbles, just like the real photo from the Huygens probe!" },
    { id: "titan-haze", world: "titan", x: -80, kind: "haze", name: "Titan's orange haze", photo: "titan",
      beacon: "Air sampler",
      facts: ["Titan's air is mostly nitrogen (about 95 percent) with some methane (about 5 percent).",
        "The air pressure on Titan's surface is about 60 percent greater than on Earth.",
        "A thick orange haze hides Titan's surface from ordinary cameras."],
      sources: ["nasa-titan"] },
    { id: "titan-lakes", world: "titan", x: 150, kind: "lake", name: "Methane lakes", photo: "titan-lakes",
      beacon: "Lake shore",
      facts: ["Titan's lakes and seas are filled with liquid methane and ethane, not water.",
        "This is a radar map made by NASA's Cassini spacecraft. The colors were added: dark blue shows lakes.",
        "Titan is Saturn's largest moon. It is even bigger than the planet Mercury."],
      sources: ["nasa-titan", "nasa-cassini"], say: "A lake! But it's not water. It's liquid methane, far too cold for us." }
  ];

  /* ---- photo gallery ---- */
  const gallery = [
    { id: "rocky-planets", title: "The rocky planets", tag: "Mercury · Venus · Earth · Mars", tagColor: "#2f7fc1", photo: "earth",
      facts: ["Mercury, Venus, Earth, and Mars are the four planets closest to the Sun. They are made of rock and metal.",
        "Earth is the biggest of the four rocky planets.",
        "Rocky planets have solid ground, so spacecraft can land on them and rovers can drive across them."],
      sources: ["nasa-planets", "nasa-factsheet"] },
    { id: "planet-mercury", title: "Mercury", tag: "Rocky planet", tagColor: "#9c7b5b", photo: "mercury", extra: "mercury-hokusai",
      facts: ["Mercury is the smallest planet and the closest one to the Sun.",
        "From Mercury's surface, the Sun would look more than three times as big as it does from Earth.",
        "Days reach about 430 °C (800 °F), and nights drop to about −180 °C (−290 °F)."],
      sources: ["nasa-mercury-facts"] },
    { id: "planet-venus", title: "Venus", tag: "Rocky planet", tagColor: "#c49a3a", photo: "venus",
      facts: ["Venus is the hottest planet, about 467 °C (872 °F). Its thick carbon dioxide air traps heat.",
        "Its clouds are made of sulfuric acid.",
        "Venus spins backward and very slowly. One day there is longer than its whole year."],
      sources: ["nasa-venus-facts"] },
    { id: "planet-mars", title: "Mars", tag: "Rocky planet", tagColor: "#c1502e", photo: "mars", extra: "mars-valles-marineris",
      facts: ["Mars looks red because the iron in its rocks and dust has rusted.",
        "Its gravity is 3.7 m/s², a bit more than one-third of Earth's.",
        "Its thin air is mostly carbon dioxide, nitrogen, and argon. Dust storms sometimes cover much of the planet."],
      sources: ["nasa-mars-facts", "nasa-factsheet"] },
    { id: "giant-planets", title: "The giant planets", tag: "Jupiter · Saturn · Uranus · Neptune", tagColor: "#b0703a", photo: "jupiter",
      facts: ["Jupiter and Saturn are gas giants. Uranus and Neptune are ice giants. None has solid ground to land on.",
        "Jupiter is the largest planet, about 11 times wider than Earth. Its Great Red Spot is a storm bigger than Earth.",
        "Jupiter spins faster than any other planet: one day lasts about 10 hours."],
      sources: ["nasa-planets", "nasa-jupiter-facts"] },
    { id: "saturn-gallery", title: "Cassini’s view of Saturn", tag: "Gas giant", tagColor: "#b8923f", photo: "saturn-cassini-view",
      facts: ["Saturn is about 9 times wider than Earth.",
        "Its rings are made of countless chunks of ice and rock, and the main rings are usually only about 10 m (30 ft) thick.",
        "A six-sided jet stream about 30,000 km wide swirls around its north pole.",
        "The Cassini spacecraft arrived at Saturn in 2004 and studied it until September 15, 2017."],
      sources: ["nasa-saturn-facts", "nasa-jewel"] },
    { id: "planet-uranus", title: "Uranus", tag: "Ice giant", tagColor: "#3f9aa6", photo: "uranus",
      facts: ["Uranus is tipped so far over that it spins on its side.",
        "It is one of just two planets that spin backward. Venus is the other.",
        "Methane gas in its air soaks up red light, which gives it a blue-green color."],
      sources: ["nasa-uranus-facts"] },
    { id: "planet-neptune", title: "Neptune", tag: "Ice giant", tagColor: "#2f56b0", photo: "neptune",
      facts: ["Neptune is the farthest planet, more than 30 times as far from the Sun as Earth.",
        "It is the windiest planet. Winds can blow faster than 2,000 km/h (1,200 mph).",
        "Voyager 2 became the first spacecraft to fly past Neptune, in 1989."],
      sources: ["nasa-neptune-facts"] },
    { id: "moons", title: "Amazing moons", tag: "Moons", tagColor: "#6a5aa8", photo: "ganymede", extra: "europa",
      facts: ["Ganymede, a moon of Jupiter, is the largest moon in our solar system. It is even bigger than the planet Mercury.",
        "Titan, Saturn's largest moon, has a thick atmosphere and lakes of liquid methane.",
        "Europa, a moon of Jupiter, has an icy shell, and scientists think a salty ocean lies beneath it."],
      sources: ["nasa-ganymede", "nasa-titan", "nasa-europa"] },
    { id: "earths-moon", title: "Earth’s Moon", tag: "Moon of Earth", tagColor: "#6f7480", photo: "moon-full", extra: "moon-tycho",
      facts: ["The Moon is less than a third as wide as Earth.",
        "It is about 384,400 km (238,855 miles) away on average.",
        "Its air is so thin that it is called an exosphere. You could not breathe it."],
      sources: ["nasa-moon-facts"] },
    { id: "titan-moon", title: "Titan", tag: "Moon of Saturn", tagColor: "#c98a2b", photo: "titan", extra: "titan-huygens-surface",
      facts: ["Titan is Saturn's largest moon and the second-largest moon in the solar system.",
        "It is wrapped in a thick, orange haze. Its air is mostly nitrogen.",
        "Its gravity is about 1.35 m/s², roughly one-seventh of Earth's (worked out from NASA's fact sheet numbers)."],
      sources: ["nasa-titan", "nasa-saturn-sats"] },
    { id: "space-telescopes", title: "Space telescopes", tag: "Hubble · Webb", tagColor: "#314e9b", photo: "hubble", extra: "webb",
      facts: ["Telescopes in space see more clearly than telescopes on the ground because Earth's air doesn't blur their view.",
        "The Hubble Space Telescope was launched in 1990 and orbits Earth.",
        "The James Webb Space Telescope was launched on December 25, 2021. It sees mostly infrared light and works about 1.5 million km (1 million miles) from Earth."],
      sources: ["nasa-hubble", "nasa-webb"] }
  ];

  window.SPACE_LANDER = { worlds, features, gallery,
    extraSources: ["nasa-factsheet", "nasa-saturn-sats", "nasa-planets"] };
}());
