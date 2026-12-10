/* Aquatic Life wing data: ocean zones, the Deep Dive creatures, the photo
   gallery, and the extra photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 5, 2026).
   Positions (x) are spots in the dive world drawn by ocean-dive.js. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "green-sea-turtle": ["Green sea turtle", "A green sea turtle swimming with its flippers spread over a coral reef", "National Marine Sanctuaries", "https://commons.wikimedia.org/wiki/File:Green_Sea_Turtle_(37640310591).jpg", "Public domain", null],
    "moon-jelly": ["Moon jellies", "Many see-through moon jellies, each with four ring shapes in its bell, drifting in blue water", "MartinThoma", "https://commons.wikimedia.org/wiki/File:Aurelia-aurita-3.jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "lanternfish": ["Lanternfish", "Two small dark lanternfish with shiny blue light spots along their sides", "NOAA/OER", "https://commons.wikimedia.org/wiki/File:Lanternfish_by_NOAA.jpg", "Public domain", null],
    "vampire-squid": ["Young vampire squid", "A young reddish-brown vampire squid with ear-like fins floating in dark blue water", "National Marine Sanctuaries (NOAA/MBARI)", "https://commons.wikimedia.org/wiki/File:MBNMS_-_Juvenile_Vampire_Squid_(27667875204).jpg", "Public domain", null],
    "sperm-whale": ["Sperm whale and calf", "A mother sperm whale and her calf swimming side by side in deep blue water", "Gabriel Barathieu", "https://commons.wikimedia.org/wiki/File:Mother_and_baby_sperm_whale.jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"],
    "atolla-jelly": ["Atolla jellyfish", "A deep-red Atolla jellyfish with a ring-shaped bell against a black background", "NOAA Ocean Explorer (Edith A. Widder, NOAA-OE)", "https://commons.wikimedia.org/wiki/File:Atolla_wyvillei_(Operation_Deep_Scope_2004).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"],
    "gulper-eel": ["Pelican (gulper) eel", "Close-up of a pelican eel's head with its huge, thin lower jaw hanging open", "David Shale (from Poulsen et al. 2018)", "https://commons.wikimedia.org/wiki/File:Eurypharynx_head.png", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"],
    "tube-worms": ["Giant tube worms", "Giant tube worms with white tubes and red tips clustered on rocks at a hydrothermal vent", "C. Van Dover (OAR/NURP; College of William & Mary)", "https://commons.wikimedia.org/wiki/File:Nur04505.jpg", "Public domain", null],
    "sea-cucumber": ["Swimming sea cucumber", "A see-through pinkish swimming sea cucumber floating above the pale sea floor", "NOAA Okeanos Explorer", "https://commons.wikimedia.org/wiki/File:Enypniastes_eximia_Puerto_Rico.jpg", "Public domain", null],
    "dumbo-octopus": ["Dumbo octopus", "A pale purple dumbo octopus with ear-like fins swimming in dark water", "NOAA Okeanos Explorer", "https://commons.wikimedia.org/wiki/File:Dumbo-hires_(cropped).jpg", "Public domain", null],
    "tripod-fish": ["Tripod fish", "A tripod fish standing on long, stilt-like fin rays above a sandy sea floor", "NOAA Okeanos Explorer Program, INDEX-SATAL 2010, NOAA/OER", "https://commons.wikimedia.org/wiki/File:Tripod_fish1.jpg", "Public domain", null],
    "hadal-snailfish": ["Mariana snailfish", "Pale snailfish gathered around a baited camera on the deep trench floor", "Gerringer, Linley, Jamieson, Goetze & Drazen", "https://commons.wikimedia.org/wiki/File:Pseudoliparis_swirei.png", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0", "cropped and resized"],
    "brittle-star": ["Deep-sea brittle star", "A brittle star stretching five long, thin arms across a dark rocky sea floor", "NOAA Photo Library", "https://commons.wikimedia.org/wiki/File:Ophiuridae_(24856688487).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "noaa-green-turtle": ["Green Turtle", "NOAA Fisheries", "https://www.fisheries.noaa.gov/species/green-turtle"],
    "mba-moon-jelly": ["Moon Jelly", "Monterey Bay Aquarium", "https://www.montereybayaquarium.org/animals/animals-a-to-z/moon-jelly"],
    "am-lanternfish": ["Classification, Diversity and Biology of Lanternfishes", "Australian Museum", "https://australian.museum/learn/animals/fishes/classification-diversity-and-biology-of-lanternfishes/"],
    "mbari-vampire-squid": ["Vampire Squid", "MBARI", "https://www.mbari.org/animal/vampire-squid/"],
    "noaa-sperm-whale": ["Sperm Whale", "NOAA Fisheries", "https://www.fisheries.noaa.gov/species/sperm-whale"],
    "mbari-atolla": ["Deep-sea Crown Jelly", "MBARI", "https://www.mbari.org/animal/deep-sea-crown-jelly/"],
    "am-pelican-eel": ["Pelican Eel", "Australian Museum", "https://australian.museum/learn/animals/fishes/pelican-eel-eurypharynx-pelecanoides/"],
    "mbari-tubeworm": ["Giant Tubeworm", "MBARI", "https://www.mbari.org/animal/giant-tubeworm/"],
    "noaa-headless-chicken": ["What Is a Headless Chicken Monster?", "NOAA Ocean Exploration", "https://oceanexplorer.noaa.gov/ocean-fact/what-is-a-headless-chicken-monster/"],
    "noaa-cephalopods": ["How Are Cephalopods Adapted to the Dark, Deep World Below 1,000 Meters?", "NOAA Ocean Exploration", "https://oceanexplorer.noaa.gov/expedition-feature/19biolum-background-cephalopods/"],
    "am-spiderfish": ["Spiderfishes (Bathypterois)", "Australian Museum", "https://australian.museum/learn/animals/fishes/spiderfish-bathypterois-sp/"],
    "noaa-deepest-fish": ["What Is the Deepest-Living Fish?", "NOAA Ocean Exploration", "https://oceanexplorer.noaa.gov/ocean-fact/what-is-the-deepest-living-fish/"],
    "mba-brittle-star": ["Deep Sea Brittle Star", "Monterey Bay Aquarium", "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/deep-sea-brittle-star"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- ocean zones ---- */
  const zones = [
    { id: "sunlight", name: "Sunlight zone", short: "Sunlight", from: 0, range: "0 – 200 m", color: "#2f9fd3",
      fact: "Sunlight reaches this layer, so algae can make food here. Most of the ocean animals you know live here." },
    { id: "twilight", name: "Twilight zone", short: "Twilight", from: 200, range: "200 – 1,000 m", color: "#2a5d9c",
      fact: "Only a faint blue glow reaches this deep. That is not enough light for algae to make food.",
      say: "See how dim it's getting? Turn the lights off for a second and look for tiny glowing fish." },
    { id: "midnight", name: "Midnight zone", short: "Midnight", from: 1000, range: "1,000 – 4,000 m", color: "#1b2d60",
      fact: "No sunlight at all. The only light here is made by living things. The water is very cold all year.",
      say: "Total darkness! Any light you see out there now is made by an animal." },
    { id: "abyssal", name: "Abyssal zone", short: "Abyss", from: 4000, range: "4,000 – 6,000 m", color: "#161c43",
      fact: "Near-freezing, pitch-black water over a wide, muddy sea floor. Food drifts down from far above as \"marine snow.\"",
      say: "Feel that creak? The water presses on us harder every meter. Let's check the sea floor." },
    { id: "hadal", name: "Hadal zone", short: "Hadal", from: 6000, range: "6,000 – 10,935 m", color: "#0d0d22",
      fact: "The deep trenches. The deepest known spot, the Challenger Deep, is about 10,935 m down.",
      say: "We're inside the trench now. Keep going down to touch the very bottom!" }
  ];

  /* ---- creatures you can photograph on the dive ---- */
  const creatures = [
    // Sunlight zone
    { id: "green-sea-turtle", name: "Green sea turtle", sci: "Chelonia mydas", zone: "sunlight", range: "shallow coastal water",
      move: "swim", x: [80, 900], depth: [8, 30], speed: 34, breathe: 26, clear: 30, photo: "green-sea-turtle",
      facts: ["Adults are mostly plant eaters. They graze on seagrass and algae.", "The \"green\" in the name comes from the color of its fat, not its shell.", "Adults can travel hundreds or even thousands of miles between feeding areas and nesting beaches."],
      sources: ["noaa-green-turtle"], clue: "It swims near the reef and comes up for air.", say: "A green sea turtle! It needs to come up to breathe air, just like us." },
    { id: "moon-jelly", name: "Moon jelly", sci: "Aurelia", zone: "sunlight", range: "open water near the surface",
      move: "drift", count: 3, x: [600, 1500], depth: [15, 80], bob: 26, photo: "moon-jelly",
      facts: ["Short tentacles sweep tiny plankton onto a sticky layer around the edge of its bell.", "The see-through bell can grow to about 60 cm (2 ft) across.", "Look for the four ring shapes inside the bell."],
      sources: ["mba-moon-jelly"], clue: "A see-through drifter floating in open water, not far from the surface." },
    { id: "blue-whale", name: "Blue whale", sci: "Balaenoptera musculus", zone: "sunlight", range: "open ocean",
      move: "swim", x: [700, 1900], depth: [40, 100], speed: 28, breathe: 22, clear: 60, reach: 270, photo: "blue-whale",
      facts: ["The blue whale is the largest animal on Earth.", "It breathes air through blowholes on top of its head. Watch for its spout at the surface!", "It has no teeth. Baleen plates strain tiny krill out of huge gulps of water."],
      sources: ["noaa-blue-whale"], clue: "The biggest animal on the planet. Watch for a spout at the surface.", say: "Whoa! The biggest animal on Earth, and it eats some of the tiniest!" },
    { id: "white-shark", name: "White shark", sci: "Carcharodon carcharias", zone: "sunlight", range: "coastal and open water",
      move: "swim", x: [600, 2000], depth: [70, 170], speed: 56, bob: 30, photo: "white-shark",
      facts: ["A white shark is a fish. It gets oxygen from the water using its gills.", "Its skeleton is made of cartilage, the same bendy material in your nose and ears.", "Count the gill slits behind its head."],
      sources: ["noaa-white-shark"], clue: "A fast swimmer cruising a little deeper in the sunlight zone." },
    { id: "octopus", name: "Common octopus", sci: "Octopus vulgaris", zone: "sunlight", range: "rocky reefs",
      move: "floor", x: [250, 250], depth: [30, 30], lift: 2, photo: "octopus",
      facts: ["An octopus can change its color and skin texture in a flash to blend in.", "It has three hearts: two pump blood to its gills, and one pumps it to the rest of its body.", "Each of its eight arms is lined with suckers that can grip and taste."],
      sources: ["noaa-octopus"], clue: "Something on the reef is a master of disguise. Get close and hold still.", say: "Got it! When we moved, it blended right into the reef." },
    { id: "sea-star", name: "Sea star", sci: "Asteroidea", zone: "sunlight", range: "reefs and rocky shores",
      move: "floor", x: [160, 160], depth: [30, 30], lift: 1, photo: "sea-star",
      facts: ["Sea stars are not fish. They have no gills, scales, or fins.", "Instead of blood, a sea star pumps seawater through its body.", "Hundreds of tiny tube feet underneath help it crawl and hold on."],
      sources: ["noaa-starfish"], clue: "Look along the reef floor for an animal shaped like a star." },
    { id: "coral-reef", name: "Coral reef", zone: "sunlight", range: "warm, shallow water",
      move: "fixed", x: [360, 360], depth: [30, 30], lift: 20, reach: 250, photo: "coral-reef",
      facts: ["Coral may look like rocks or plants, but corals are animals.", "A reef is built by huge numbers of tiny coral animals called polyps living together.", "Reefs give shelter to fish, sea stars, octopuses, and many more."],
      sources: ["noaa-coral"], clue: "Right below the ship, the colorful sea floor is alive." },
    { id: "kelp-forest", name: "Kelp forest", zone: "sunlight", range: "cool water near coasts",
      move: "fixed", x: [2300, 2300], depth: [30, 30], lift: 120, reach: 260, photo: "kelp-forest",
      facts: ["Kelp looks like a plant, but it is a large brown algae.", "Kelp forests grow in cool, nutrient-rich water near coasts.", "Kelp needs sunlight, so these forests only grow in fairly shallow water."],
      sources: ["noaa-kelp"], clue: "Far to the east, an underwater \"forest\" sways in the current." },
    // Twilight zone
    { id: "lanternfish", name: "Lanternfish", zone: "twilight", range: "about 200 – 1,000 m",
      move: "swim", x: [300, 1600], depth: [350, 650], speed: 40, bob: 60, glow: true, glowR: 70, photo: "lanternfish",
      facts: ["Rows of light organs along their sides glow, which is how they got their name.", "Many swim up into the top 200 m at night to feed, then sink back down.", "So many animals eat them that they are a key link in the ocean food web."],
      sources: ["am-lanternfish"], clue: "A school of small fish with glowing dots. Easier to spot with the lights off!", say: "Lanternfish! Those blue dots are lights their bodies make." },
    { id: "vampire-squid", name: "Vampire squid", sci: "Vampyroteuthis infernalis", zone: "twilight", range: "about 600 – 900 m",
      move: "swim", x: [700, 1500], depth: [700, 900], speed: 16, bob: 30, glow: true, glowAt: [-22, 0], glowR: 34, photo: "vampire-squid",
      facts: ["Despite its name, it eats \"marine snow,\" tiny bits that drift down from above.", "It has no ink. When threatened, it flips its webbed arms over itself, and its arm tips glow blue.", "It lives where the water has very little oxygen."],
      sources: ["mbari-vampire-squid"], clue: "A dark red animal with a cape and ear-like fins, deep in the twilight zone." },
    { id: "sperm-whale", name: "Sperm whale", sci: "Physeter macrocephalus", zone: "twilight", range: "dives to about 600 m and deeper",
      move: "swim", x: [600, 2000], depth: [400, 800], speed: 30, bob: 50, clear: 60, reach: 270, photo: "sperm-whale",
      facts: ["It dives deep to hunt squid and fish, and a dive can last about 45 minutes.", "Adult males can grow to about 16 m (52 ft) long.", "Like all whales, it must swim back to the surface to breathe air."],
      sources: ["noaa-sperm-whale"], clue: "A huge air-breather with a giant square head, hunting far below the surface. You'll need your lights.", say: "A sperm whale, hunting way down here on one breath of air!" },
    // Midnight zone
    { id: "anglerfish", name: "Deep-sea anglerfish", zone: "midnight", range: "midnight zone",
      move: "swim", x: [900, 1900], depth: [1300, 1800], speed: 14, bob: 40, glow: true, glowAt: [40, -30], glowR: 52, photo: "anglerfish",
      facts: ["A glowing lure dangles over its mouth to attract food in the dark.", "In most anglerfish, the light comes from bacteria living inside the lure.", "Light made by living things is called bioluminescence."],
      sources: ["noaa-midnight-fish", "noaa-biolum"], clue: "A tiny light bobbing in the dark. Follow it!", say: "That little light is a trap! It's an anglerfish lure." },
    { id: "atolla-jelly", name: "Atolla jellyfish", sci: "Atolla", zone: "midnight", range: "about 500 – 5,000 m",
      move: "drift", x: [1250, 1250], depth: [1500, 1700], bob: 40, glow: true, glowR: 46, photo: "atolla-jelly",
      facts: ["Red light doesn't reach the deep sea, so its red color looks black and helps it hide.", "When attacked, it flashes spinning blue lights like a burglar alarm.", "That alarm may call in a bigger predator that scares the attacker away."],
      sources: ["mbari-atolla"], clue: "Turn your lights off near it and watch it set off its \"burglar alarm.\"", say: "Did you see that ring of light spin? That's its alarm system!" },
    { id: "gulper-eel", name: "Gulper eel", sci: "Eurypharynx pelecanoides", zone: "midnight", range: "about 500 – 3,000 m",
      move: "swim", x: [1100, 1900], depth: [2000, 2500], speed: 18, bob: 40, glow: true, glowAt: [-122, 0], glowR: 30, photo: "gulper-eel",
      facts: ["Its jaws are enormous compared with its thin, whip-like body.", "It eats mostly small shrimp-like animals, plus fish and squid.", "The tip of its tail has a glowing light."],
      sources: ["am-pelican-eel"], clue: "Look for a pink light on the end of a long, skinny tail." },
    { id: "hydrothermal-vent", name: "Hydrothermal vent", zone: "midnight", range: "on the sea floor, about 2,500 m here",
      move: "fixed", x: [905, 905], depth: [2500, 2500], lift: 30, reach: 240, photo: "hydrothermal-vent",
      facts: ["A hydrothermal vent is a hot spring on the sea floor.", "It shoots out heated water full of minerals, which can look like black smoke.", "Tiny microbes here make food from chemicals instead of sunlight."],
      sources: ["noaa-vents", "noaa-light"], clue: "Something on the underwater ridge is smoking.", say: "A black smoker! That water is heated deep inside the Earth." },
    { id: "tube-worms", name: "Giant tube worms", sci: "Riftia pachyptila", zone: "midnight", range: "about 1,900 – 3,600 m",
      move: "floor", x: [960, 960], depth: [2500, 2500], lift: 0, photo: "tube-worms",
      facts: ["They have no mouth and don't eat. Bacteria living inside them make food from the vent's chemicals.", "They can grow about 2 m (6 ft) long.", "Their bright red tips work like gills."],
      sources: ["mbari-tubeworm"], clue: "Life crowds around the smoking vent. Look for red tips.", say: "Tube worms! They pull their red tips in if we get too close." },
    { id: "dumbo-octopus", name: "Dumbo octopus", sci: "Grimpoteuthis", zone: "midnight", range: "down to about 4,000 m",
      move: "drift", x: [1700, 1700], depth: [3200, 3500], bob: 50, photo: "dumbo-octopus",
      facts: ["It swims by flapping two big fins that look like ears.", "It has no ink sac.", "It is one of the deepest-living octopuses known."],
      sources: ["noaa-cephalopods"], clue: "An octopus with \"ears,\" floating near the bottom of the midnight zone." },
    // Abyssal zone
    { id: "sea-cucumber", name: "Swimming sea cucumber", sci: "Enypniastes eximia", zone: "abyssal", range: "deep sea floor",
      move: "floor", x: [1230, 1230], depth: [5000, 5000], lift: 2, photo: "sea-cucumber",
      facts: ["Its nickname is the \"headless chicken monster.\"", "It can pulse fin-like flaps to lift off the sea floor and swim.", "It sinks back down and scoops up marine snow from the mud."],
      sources: ["noaa-headless-chicken"], clue: "A see-through pink animal resting on the abyssal plain." },
    { id: "tripod-fish", name: "Tripod fish", sci: "Bathypterois", zone: "abyssal", range: "about 1,000 – 6,000 m",
      move: "floor", x: [1810, 1810], depth: [4800, 4800], lift: 0, photo: "tripod-fish",
      facts: ["It stands on three long fin rays, like a camera tripod, above the soft mud.", "Its eyes are tiny. Long front fins feel the water and steer food toward its mouth.", "It faces the current and waits for small animals to drift by."],
      sources: ["am-spiderfish"], clue: "A fish standing on stilts on the sea floor east of the trench." },
    { id: "brittle-star", name: "Brittle star", zone: "abyssal", range: "deep sea floor",
      move: "floor", x: [1150, 1150], depth: [4700, 4700], lift: 2, photo: "brittle-star",
      facts: ["Its arms can be 5 to 8 times as long as its small center disc is wide.", "Some brittle stars filter food from the water, and some hunt by smell.", "It wiggles its long arms like a snake to move."],
      sources: ["mba-brittle-star"], clue: "Long wiggly arms on the abyssal floor, west of the trench." },
    // Hadal zone
    { id: "hadal-snailfish", name: "Hadal snailfish", zone: "hadal", range: "down to about 8,300 m",
      move: "swim", x: [1430, 1580], depth: [7400, 8200], speed: 12, bob: 50, clear: 30, photo: "hadal-snailfish",
      facts: ["The deepest fish ever confirmed is a snailfish, seen 8,336 m down.", "Snailfish are shaped a bit like tadpoles, with big heads and no scales.", "Their bodies can handle crushing water pressure."],
      sources: ["noaa-deepest-fish"], clue: "A pale fish swimming deep inside the trench.", say: "A snailfish! These are the deepest fish anyone has ever found." }
  ];

  /* ---- photo gallery (real photos + facts) ---- */
  const gallery = [
    { id: "coral-reef", creature: "coral-reef" },
    { id: "kelp-forest", creature: "kelp-forest" },
    { id: "whale-exhibit", creature: "blue-whale" },
    { id: "shark-exhibit", creature: "white-shark" },
    { id: "octopus-exhibit", creature: "octopus", extra: "octopus-arms" },
    { id: "anglerfish", creature: "anglerfish" },
    { id: "hydrothermal-vent", creature: "hydrothermal-vent" },
    { id: "tube-worms-exhibit", creature: "tube-worms" },
    { id: "vampire-squid-exhibit", creature: "vampire-squid" },
    { id: "dumbo-octopus-exhibit", creature: "dumbo-octopus" },
    { id: "sea-cucumber-exhibit", creature: "sea-cucumber" },
    { id: "snailfish-exhibit", creature: "hadal-snailfish" }
  ];

  window.OCEAN_DIVE = { zones, creatures, gallery,
    extraSources: ["noaa-zones", "noaa-pressure", "noaa-deep"] };
}());
