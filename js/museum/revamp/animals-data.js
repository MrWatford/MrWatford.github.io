/* Animal Kingdom wing data: the Trail Cam Expedition habitats and animals,
   the extra photos and sources this wing uses, and the gallery groups.
   Facts are written in our own words from the listed sources (checked December 6, 2026).
   x = spot in the expedition world drawn by animals-trail-cam.js (each habitat is 1200 wide).
   h = height above the ground (or depth below the pond surface for water animals). */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "an-white-tailed-deer": ["White-tailed deer", "A white-tailed deer doe with big ears peeking out from green leaves in the woods", "U.S. Fish and Wildlife Service, Midwest Region", "https://commons.wikimedia.org/wiki/File:White-tailed_deer_(51465100785).jpg", "Public domain", null],
    "an-great-horned-owl": ["Great horned owl", "A great horned owl with yellow eyes and ear tufts perched on a tree stump among leafy branches", "Paul Danese", "https://commons.wikimedia.org/wiki/File:20260808_great_horned_owl_cedar_hill_cemetery_PD03701.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "an-raccoon": ["Raccoon", "A gray raccoon with a black mask sitting on sand at the edge of green bushes", "Carlos Delgado", "https://commons.wikimedia.org/wiki/File:Procyon_lotor_-_04.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "an-banana-slug": ["Banana slug", "A bright yellow banana slug crawling up the bark of a redwood tree", "Diablanco", "https://commons.wikimedia.org/wiki/File:Banana_slug_on_redwood.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "an-desert-tortoise": ["Desert tortoise", "A desert tortoise with a high, brown shell walking across sandy ground", "Robb Hannawacker, Joshua Tree National Park", "https://commons.wikimedia.org/wiki/File:Desert_tortoise_(Gopherus_agassizii).jpg", "Public domain", null],
    "an-bark-scorpion": ["Arizona bark scorpion", "A pale yellow-tan bark scorpion on reddish desert soil with its tail curled up", "Gary M. Stolz, U.S. Fish and Wildlife Service", "https://commons.wikimedia.org/wiki/File:Arizona_bark_scorpion_centruroides_sculpturatus.jpg", "Public domain", null],
    "an-scorpion-uv": ["Bark scorpion under a black light", "A bark scorpion glowing bright blue under ultraviolet light on a dark tree trunk", "Therringshaw", "https://commons.wikimedia.org/wiki/File:Arizona_Bark_Scorpion_under_blacklight.jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"],
    "an-roadrunner": ["Greater roadrunner", "A streaky brown greater roadrunner with a long beak standing on rocks in the desert", "Gordon Leggett", "https://commons.wikimedia.org/wiki/File:2025-02-02_02_Greater_roadrunner_(Geococcyx_californianus)_-_AZ_USA.jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"],
    "an-largemouth-bass": ["Largemouth bass", "A greenish largemouth bass swimming near the bottom of dark water", "U.S. Fish and Wildlife Service, Mountain-Prairie Region", "https://commons.wikimedia.org/wiki/File:Largemouth_Bass_(Micropterus_salmoides)_June_2023.jpg", "Public domain", null],
    "an-beaver": ["North American beaver", "A wet brown beaver at the edge of a stream beside dry grass and a chewed stick", "Glacier National Park (NPS)", "https://commons.wikimedia.org/wiki/File:North_American_beaver_(Castor_canadensis)_(46677957975).jpg", "Public domain", null],
    "an-great-blue-heron": ["Great blue heron", "A tall gray-blue great blue heron wading and hunting in shallow blue water", "Frank Schulenburg", "https://commons.wikimedia.org/wiki/File:Great_Blue_Heron_(Ardea_herodias),_hunting.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "an-arctic-fox": ["Arctic fox in winter", "A white arctic fox curled up in the snow between snow-covered boulders", "Keith Morehouse", "https://commons.wikimedia.org/wiki/File:Alopex_lagopus_coiled_up_in_snow.jpg", "Public domain", null],
    "an-polar-bear": ["Polar bear", "A polar bear leaping from one piece of sea ice to another", "Arturo de Frias Marques", "https://commons.wikimedia.org/wiki/File:Polar_Bear_AdF.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "an-prairie-dog": ["Black-tailed prairie dog", "A tan prairie dog nibbling food at the edge of its burrow in dry grass", "Acroterion", "https://commons.wikimedia.org/wiki/File:Prairie_dog_Theodore_Roosevelt_NP_ND1.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "an-earthworm": ["Earthworm", "A pinkish earthworm stretched out on damp soil", "Jochem Kühnen", "https://commons.wikimedia.org/wiki/File:Aporrectodea_rosea_(Gelderland,_Netherlands).jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "odwc-deer": ["White-tailed Deer", "Oklahoma Department of Wildlife Conservation", "https://www.wildlifedepartment.com/wildlife/field-guide/mammals/white-tailed-deer"],
    "nps-whsa-owl": ["Great Horned Owl", "National Park Service (White Sands)", "https://www.nps.gov/whsa/learn/nature/great-horned-owl.htm"],
    "nwf-raccoon": ["Raccoon", "National Wildlife Federation", "https://www.nwf.org/Educational-Resources/Wildlife-Guide/Mammals/Raccoon"],
    "nps-muwo-slug": ["Banana Slug", "National Park Service (Muir Woods)", "https://www.nps.gov/muwo/learn/nature/banana-slug.htm"],
    "nps-moja-tortoise": ["Desert Tortoise", "National Park Service (Mojave National Preserve)", "https://www.nps.gov/moja/learn/nature/desert-tortoise.htm"],
    "nps-grca-scorpion": ["Bark Scorpion", "National Park Service (Grand Canyon)", "https://www.nps.gov/grca/learn/nature/bark-scorpion.htm"],
    "nps-whsa-roadrunner": ["Greater Roadrunner", "National Park Service (White Sands)", "https://www.nps.gov/whsa/learn/nature/roadrunner.htm"],
    "nps-whsa-tracks": ["Wildlife Tracks", "National Park Service (White Sands)", "https://www.nps.gov/whsa/learn/nature/wildlife-tracks.htm"],
    "odwc-bass": ["Largemouth Bass", "Oklahoma Department of Wildlife Conservation", "https://www.wildlifedepartment.com/wildlife/field-guide/fish/bass-largemouth"],
    "nps-prwi-beaver": ["Beaver", "National Park Service (Prince William Forest Park)", "https://www.nps.gov/prwi/learn/nature/beaver.htm"],
    "nps-bith-heron": ["Great Blue Heron", "National Park Service (Big Thicket)", "https://www.nps.gov/bith/learn/nature/great-blue-heron.htm"],
    "adfg-arctic-fox": ["Arctic Fox Species Profile", "Alaska Department of Fish and Game", "https://www.adfg.alaska.gov/index.cfm?adfg=arcticfox.main"],
    "adfg-polar-bear": ["Polar Bear Species Profile", "Alaska Department of Fish and Game", "https://www.adfg.alaska.gov/index.cfm?adfg=polarbear.main"],
    "nps-prairie-dogs": ["Black-tailed Prairie Dogs", "National Park Service", "https://www.nps.gov/articles/000/black-tailed-prairie-dogs.htm"],
    "mdc-garden-spider": ["Black-and-Yellow Garden Spider", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/black-and-yellow-garden-spider"],
    "uiuc-worm-breathe": ["How I Breathe (The Adventures of Herman the Worm)", "University of Illinois Extension", "https://web.extension.illinois.edu/worms/anatomy/anatomy10.html"],
    "uiuc-worm-facts": ["Worm Facts (The Adventures of Herman the Worm)", "University of Illinois Extension", "https://web.extension.illinois.edu/worms/facts/"],
    "nps-acad-owls": ["Owls", "National Park Service (Acadia)", "https://www.nps.gov/acad/learn/nature/owls.htm"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- animal groups (ids match the old exhibit ids, e.g. animals.html#group-mammals) ---- */
  const groups = [
    { id: "mammal", name: "Mammals", one: "Mammal", exhibit: "group-mammals", color: "#a65a1e" },
    { id: "bird", name: "Birds", one: "Bird", exhibit: "group-birds", color: "#2b6fb0" },
    { id: "reptile", name: "Reptiles", one: "Reptile", exhibit: "group-reptiles", color: "#5b8a26" },
    { id: "amphibian", name: "Amphibians", one: "Amphibian", exhibit: "group-amphibians", color: "#16907a" },
    { id: "fish", name: "Fish", one: "Fish", exhibit: "group-fish", color: "#1d5c99" },
    { id: "arthropod", name: "Arthropods", one: "Arthropod", exhibit: "group-arthropods", color: "#b8352a" },
    { id: "invertebrate", name: "Other invertebrates", one: "Other invertebrate", exhibit: "group-other-invertebrates", color: "#7d3f9e" }
  ];

  /* ---- habitats (each 1200 wide, left to right) ---- */
  const habitats = [
    { id: "forest", name: "Forest", x0: 0, x1: 1200, color: "#2e6b34",
      say: "The forest! Look for tracks, feathers, and holes in trees." },
    { id: "pond", name: "Pond", x0: 1200, x1: 2400, color: "#1f7895", pond: [1560, 2040],
      say: "The pond. Some animals here live under the water. Drop a camera into the pond to make it an underwater camera." },
    { id: "grassland", name: "Grassland", x0: 2400, x1: 3600, color: "#9a7f1c",
      say: "Wide-open grassland. Watch the ground closely. Lots of small animals live down low." },
    { id: "desert", name: "Desert", x0: 3600, x1: 4800, color: "#b8661f",
      say: "The desert. Most desert animals come out at night, when it's cooler." },
    { id: "arctic", name: "Arctic", x0: 4800, x1: 6000, color: "#4f86b3",
      say: "Brr! The Arctic. Fresh snow is perfect for reading tracks." }
  ];

  /* ---- the expedition animals ----
     time: hour on the trail-camera clock (24 = midnight, 30 = 6 AM next day)
     near: how close a camera must be (small animals need a close camera)
     fs / ms: drawing size in the footage / on the map */
  const animals = [
    // Forest
    { id: "white-tailed-deer", name: "White-tailed deer", sci: "Odocoileus virginianus", group: "mammal", hab: "forest",
      x: 330, h: 40, time: 20.2, motion: "walk", fs: 2.6, ms: 1, photo: "an-white-tailed-deer",
      sign: { kind: "trail", text: "A narrow trail worn through the brush, and a young tree with its bark rubbed off." },
      facts: ["When a white-tailed deer is alarmed, it holds its tail straight up like a flag and flashes the white underside.", "Big ears pick up the sounds of predators, and a sharp nose catches faint scents. It can run about 40 mph and is a good swimmer.", "It eats green plants in summer, acorns and nuts in fall, and twigs, buds, and bark in winter."],
      sources: ["odwc-deer"], say: "A white-tailed deer, out at dusk to feed. Deer are easiest to spot early and late in the day." },
    { id: "raccoon", name: "Raccoon", sci: "Procyon lotor", group: "mammal", hab: "forest",
      x: 520, h: 18, time: 23.4, nocturnal: true, motion: "walk", fs: 3.6, ms: 1, photo: "an-raccoon",
      sign: { kind: "trash", text: "Little hand-shaped paw prints all around a tipped-over trash can at the campsite." },
      facts: ["Raccoons are nocturnal. They go looking for food at night.", "Their nimble front paws work almost like hands. They can grab nuts, fruit, and even garbage can lids.", "They eat almost anything: insects, nuts, berries, bird eggs, small animals, and trash."],
      sources: ["nwf-raccoon"], say: "A masked bandit! Raccoons are nocturnal, so night is their busy time." },
    { id: "great-horned-owl", name: "Great horned owl", sci: "Bubo virginianus", group: "bird", hab: "forest",
      x: 668, h: 172, time: 25.1, nocturnal: true, motion: "perch", fs: 3.4, ms: 1, photo: "an-great-horned-owl",
      sign: { kind: "feather", text: "A big striped feather lying under the tallest oak. Something perches high in that tree." },
      facts: ["Its large yellow eyes see well in dim light, and its hearing is excellent. It hunts mostly at night.", "It hunts from a perch, waiting, then swooping down. Its talons squeeze with about 300 pounds of force per square inch.", "Its wings stretch about 44 inches (112 cm) across, and its \"horns\" are really ear tufts made of feathers."],
      sources: ["nps-whsa-owl"], say: "A great horned owl, up on the oak branch! Good thing you aimed high." },
    { id: "bat", name: "Bat", sci: "order Chiroptera", group: "mammal", hab: "forest",
      x: 900, h: 222, time: 21.6, nocturnal: true, motion: "fly", fs: 4.2, ms: 1.1, photo: "bat",
      sign: { kind: "hollow", text: "A hollow tree with a dark opening high up the trunk. Something sleeps in there all day." },
      facts: ["Bats are the only mammals that can truly fly. A bat's wing is built on the same bones as a hand.", "Insect-eating bats hunt in the dark with echolocation: they make high-pitched calls and listen for the echoes.", "One bat can eat about half its body weight in insects in a single night."],
      sources: ["sdz-bat"], say: "A bat, zipping after bugs in the dark. It finds them using sound!" },
    { id: "banana-slug", name: "Banana slug", sci: "Ariolimax", group: "invertebrate", detail: "mollusk", hab: "forest",
      x: 1080, h: 4, near: 125, time: 26.3, nocturnal: true, camo: true, motion: "creep", fs: 5.5, ms: 1, photo: "an-banana-slug",
      sign: { kind: "slime", text: "A shiny trail of slime across a fallen log, right at ground level." },
      facts: ["Its yellow, spotted body looks like a banana and helps it blend in with fallen leaves.", "It breathes through a tiny hole on the side of its head that leads to its one lung.", "Slime keeps its body moist, and it numbs the mouth of any animal that tries to eat it.", "It helps the forest by eating dead plants and animals."],
      sources: ["nps-muwo-slug"], say: "A banana slug! It almost disappears against the leaves. That's camouflage." },
    // Pond
    { id: "frog", name: "American bullfrog", sci: "Lithobates catesbeianus", group: "amphibian", hab: "pond",
      x: 1470, h: 6, near: 220, time: 22.4, nocturnal: true, motion: "hop", fs: 4.2, ms: 1, photo: "frog",
      sign: { kind: "calls", text: "Deep \"jug-o-rum!\" calls coming from the edge of the pond." },
      facts: ["The bullfrog is the largest frog in the U.S. It can grow 8 inches (20 cm) long and weigh over a pound.", "It can take in oxygen through its skin, so its skin must stay wet.", "Its big eyes sit on top of its head and give it a wide view, because it can't turn its head side to side.", "Only males croak. The deep call sounds like \"jug-o-rum!\""],
      sources: ["nps-bullfrog"], say: "A bullfrog! An amphibian. It spent its first winters as a tadpole in this pond." },
    { id: "great-blue-heron", name: "Great blue heron", sci: "Ardea herodias", group: "bird", hab: "pond",
      x: 1530, h: 48, time: 29.9, motion: "wade", fs: 2.4, ms: 1, photo: "an-great-blue-heron",
      sign: { kind: "bigprints", text: "Big bird footprints in the mud where the water is shallow." },
      facts: ["It's the largest heron in North America.", "It stands very still in the water, then spears fish and frogs with its long, sharp beak.", "To cool off on a hot day, it opens its mouth and flutters its throat muscles."],
      sources: ["nps-bith-heron"], say: "A great blue heron, fishing at sunrise. Talk about patience!" },
    { id: "largemouth-bass", name: "Largemouth bass", sci: "Micropterus salmoides", group: "fish", hab: "pond",
      x: 1800, h: 38, water: true, near: 260, time: 27.2, motion: "swim", fs: 3.4, ms: 1, photo: "an-largemouth-bass",
      sign: { kind: "nest", text: "A round, fanned-out nest on the shallow pond bottom. Only a camera under the water could see who made it." },
      facts: ["Like all fish, it breathes with gills.", "The hinge of its big mouth reaches back behind its eye.", "In spring, the male fans out a nest near shore and guards the eggs until the babies leave.", "It hunts crayfish, insects, frogs, and other fish."],
      sources: ["odwc-bass", "ox-fishes"], say: "Underwater footage! A largemouth bass, guarding its patch of the pond." },
    { id: "beaver", name: "North American beaver", sci: "Castor canadensis", group: "mammal", hab: "pond",
      x: 2160, h: 14, time: 24.2, nocturnal: true, motion: "walk", fs: 3.2, ms: 1, photo: "an-beaver",
      sign: { kind: "stumps", text: "Pointed tree stumps covered in chisel-shaped tooth marks." },
      facts: ["Its front teeth never stop growing, so it gnaws wood to keep them trimmed. It can chew through a 5-inch tree in about five minutes.", "It is nocturnal and does not hibernate. It keeps working on its dam and lodge all winter.", "Webbed back feet push it through the water, and its flat tail steers like a rudder. A tail slap warns other beavers of danger."],
      sources: ["nps-prwi-beaver"], say: "A beaver, working the night shift. It's the biggest rodent in North America!" },
    // Grassland
    { id: "prairie-dog", name: "Black-tailed prairie dog", sci: "Cynomys ludovicianus", group: "mammal", hab: "grassland",
      x: 2720, h: 10, time: 32.4, motion: "pop", fs: 4.4, ms: 1, photo: "an-prairie-dog",
      sign: { kind: "mounds", text: "Cone-shaped dirt mounds around burrow holes." },
      facts: ["Prairie dogs live in \"towns\" of burrows. Cone-shaped mounds at the doors keep water out and work as lookouts.", "When danger comes, a prairie dog runs to its mound and gives short yips to warn the others. They have at least 11 different calls.", "They eat mostly grasses and other plants."],
      sources: ["nps-prairie-dogs"], say: "A prairie dog, standing guard on its mound in the morning sun." },
    { id: "honey-bee", name: "Honey bee", sci: "Apis mellifera", group: "arthropod", detail: "insect", hab: "grassland",
      x: 3010, h: 26, near: 145, time: 34.6, motion: "buzz", fs: 9, ms: 1, photo: "honey-bee",
      sign: { kind: "flowers", text: "A patch of wildflowers with a soft buzzing sound." },
      facts: ["Honey bees gather nectar and pollen from flowers. They are busiest around the middle of the day.", "About one bite in three of the American diet depends on honey bees pollinating crops.", "Honey bees are not native to the Americas. Colonists brought them from Europe."],
      sources: ["ars-honey-bees", "ox-arthropods"], say: "A honey bee on the flowers. An insect: six legs and three body parts!" },
    { id: "garden-spider", name: "Garden spider", sci: "Argiope aurantia", group: "arthropod", detail: "arachnid", hab: "grassland",
      x: 3250, h: 46, near: 145, time: 30.6, motion: "web", fs: 8, ms: 1, photo: "garden-spider",
      sign: { kind: "web", text: "A round web with a zigzag ribbon of silk down the middle." },
      facts: ["The female spins a round web about 2 feet across, with a zigzag band of silk down the middle.", "When an insect hits the web, she shakes it to tangle the prey, then wraps it in silk.", "Her papery egg sacs can hold more than 1,000 eggs.", "Spiders have eight legs and no antennae, so they are arachnids, not insects."],
      sources: ["mdc-garden-spider", "nps-everglades-bugs"], say: "A garden spider fixing her web. Eight legs, so she's an arachnid, not an insect." },
    { id: "earthworm", name: "Earthworm", sci: "family Lumbricidae", group: "invertebrate", detail: "segmented worm", hab: "grassland",
      x: 3460, h: 0, near: 115, time: 25.8, nocturnal: true, motion: "worm", fs: 5.5, ms: 1, photo: "an-earthworm",
      sign: { kind: "soil", text: "Little holes and crumbly, freshly turned soil." },
      facts: ["Earthworms have no lungs. They breathe through their skin, which has to stay wet.", "They have no eyes, but the front of the body can sense light, and they move away from it.", "Their tunnels mix deep soil with topsoil. One acre of land can hold over a million earthworms."],
      sources: ["uiuc-worm-breathe", "uiuc-worm-facts"], say: "An earthworm! No backbone, no legs, no eyes, and it breathes through its skin." },
    // Desert
    { id: "leopard-gecko", name: "Leopard gecko", sci: "Eublepharis macularius", group: "reptile", hab: "desert",
      x: 3820, h: 4, near: 135, time: 20.6, motion: "creep", fs: 5.5, ms: 1, photo: "leopard-gecko",
      sign: { kind: "crevice", text: "Tiny clawed footprints leading to a crack under the rocks." },
      facts: ["It hides in burrows or shade during the heat of the day and is most active at dawn and dusk.", "Unlike many geckos, it has eyelids that can close.", "Each toe ends in a tiny claw. It has no sticky toe pads, so it can't climb smooth walls.", "If it loses its tail, it can grow a new one."],
      sources: ["sdz-leopard-gecko"], say: "A leopard gecko, out at dusk. A reptile, with dry, scaly skin." },
    { id: "desert-tortoise", name: "Desert tortoise", sci: "Gopherus agassizii", group: "reptile", hab: "desert",
      x: 4060, h: 10, time: 30.2, motion: "slow", fs: 3.6, ms: 1, photo: "an-desert-tortoise",
      sign: { kind: "burrow", text: "A wide burrow dug under a desert shrub." },
      facts: ["Desert tortoises spend about 95% of their lives in burrows.", "Its bladder stores water. An adult can go more than a year without drinking fresh water.", "It eats grasses and wildflowers.", "It is a threatened species, and it's against the law to collect one."],
      sources: ["nps-moja-tortoise"], say: "A desert tortoise, crawling out of its burrow at sunrise." },
    { id: "bark-scorpion", name: "Arizona bark scorpion", sci: "Centruroides sculpturatus", group: "arthropod", detail: "arachnid", hab: "desert",
      x: 4320, h: 3, near: 125, time: 23.8, nocturnal: true, motion: "creep", fs: 6.5, ms: 1, uv: true, photo: "an-bark-scorpion", extra: "an-scorpion-uv",
      sign: { kind: "streambed", text: "Tiny tracks crossing the trail beside a dry streambed." },
      facts: ["Bark scorpions are nocturnal, so they are usually seen only at night.", "Under ultraviolet (black) light, its body glows a bright bluish color.", "A mother carries up to 30 babies on her back for up to three weeks.", "It's the most venomous scorpion in North America. Watch it, but never touch it!"],
      sources: ["nps-grca-scorpion"], say: "A bark scorpion! Our camera's UV lamp makes it glow blue. Never pick one up!" },
    { id: "roadrunner", name: "Greater roadrunner", sci: "Geococcyx californianus", group: "bird", hab: "desert",
      x: 4600, h: 22, time: 32.9, motion: "run", fs: 3.2, ms: 1, photo: "an-roadrunner",
      sign: { kind: "xprints", text: "X-shaped footprints racing across the sand." },
      facts: ["It can run about 20 mph. It can fly short distances but mostly hunts on the ground.", "Two toes point forward and two point back, so its footprint makes an X.", "It eats almost any animal it can catch: mice, lizards, scorpions, and even rattlesnakes.", "Black skin under its feathers helps it warm up on cool days."],
      sources: ["nps-whsa-roadrunner", "nps-whsa-tracks"], say: "Zoom! A greater roadrunner. Those X-shaped tracks gave it away." },
    // Arctic
    { id: "arctic-fox", name: "Arctic fox", sci: "Vulpes lagopus", group: "mammal", hab: "arctic",
      x: 5120, h: 12, time: 26.9, nocturnal: true, camo: true, motion: "walk", fs: 3.6, ms: 1, photo: "an-arctic-fox",
      sign: { kind: "den", text: "Small fox tracks leading to a den dug into a south-facing bank." },
      facts: ["White arctic foxes have a full white winter coat by November. In summer, their fur is short and brown on top.", "It digs dens 6 to 12 feet long into sandy banks, usually facing south.", "In winter, many travel onto the sea ice to eat the leftovers of seals that polar bears have killed.", "When food is plentiful, it hides extra food among boulders and in its den."],
      sources: ["adfg-arctic-fox"], say: "Look closely: that white fox almost disappears against the snow!" },
    { id: "snowy-owl", name: "Snowy owl", sci: "Bubo scandiacus", group: "bird", hab: "arctic",
      x: 5450, h: 96, time: 33.6, motion: "perch", fs: 3.4, ms: 1, photo: "snowy-owl",
      sign: { kind: "lookout", text: "A tall boulder with a white feather at its base. A good lookout spot, up high." },
      facts: ["In summer, snowy owls live on the Arctic tundra, where they hunt rodents and raise their young.", "Where the summer sun barely sets, they hunt in daylight as well as at night.", "They perch on high rocks or trees to get a better view.", "In winter, some fly south into Canada and the northern United States."],
      sources: ["nps-acad-owls"], say: "A snowy owl, keeping watch from its lookout rock." },
    { id: "polar-bear", name: "Polar bear", sci: "Ursus maritimus", group: "mammal", hab: "arctic",
      x: 5800, h: 34, time: 22.9, motion: "walk", fs: 2.2, ms: 1, photo: "an-polar-bear",
      sign: { kind: "breathhole", text: "Huge footprints on the sea ice beside a seal's breathing hole." },
      facts: ["Adult males usually weigh 600 to 1,200 pounds and can be 8 to 10 feet long.", "Big feet help it swim and walk on thin ice, and fur covers most of the bottoms of its feet.", "It hunts ringed seals by waiting beside their breathing holes in the ice.", "Water-repellent guard hairs cover a thick, dense undercoat."],
      sources: ["adfg-polar-bear"], say: "A polar bear! The biggest animal on our whole expedition." }
  ];

  /* ocean animals from the museum's animal records (shown in the gallery, not on the expedition) */
  const alsoInGallery = ["blue-whale", "penguin", "white-shark", "octopus", "sea-star"];

  window.TRAIL_CAM = { groups, habitats, animals, alsoInGallery,
    extraSources: ["ox-mammals", "ox-birds", "ox-reptiles", "ox-amphibians", "ox-fishes", "ox-arthropods", "ox-invertebrates", "ox-molluscs", "ox-echinoderms"] };
}());
