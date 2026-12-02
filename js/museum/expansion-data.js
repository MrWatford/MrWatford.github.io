(function () {
  "use strict";
  const newWings = [
    ["insects", "Insects & Arachnids", "#926635", "Read the evidence on wings, legs, antennae, and body regions."],
    ["birds", "Birds & Aviary", "#657c4c", "Compare birds by the shape of their wings, beaks, and feet."],
    ["fossils", "Fossil Gallery", "#ac743c", "Read clues in shells, footprints, and other remains."],
    ["microscope", "Microscope Lab", "#35777d", "Choose prepared slides, adjust the virtual microscope, and record what you see."],
    ["physical-science", "Physical Science Laboratory", "#695c96", "Change variables and compare the motion of a pendulum."],
    ["cheeto", "Cheeto’s Reptile Habitat", "#8a6545", "Explore the habitat features a classroom leopard gecko depends on."]
  ];
  newWings.forEach(([id, title, color, summary]) => {
    window.MUSEUM_WINGS.push({ id, title, page: id + ".html", color, summary, status: "open" });
  });

  const newSources = {
    "nhm-brachiosaurus": ["Brachiosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/brachiosaurus.html"],
    "nhm-spinosaurus": ["Spinosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html"],
    "nhm-ankylosaurus": ["Ankylosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html"],
    "nhm-velociraptor": ["Velociraptor", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html"],
    "si-insect": ["What Is an Insect?", "Smithsonian National Museum of Natural History", "https://naturalhistory.si.edu/education/teaching-resources/life-science/what-insect"],
    "si-arachnid": ["Insect Zoo", "Smithsonian National Museum of Natural History", "https://naturalhistory.si.edu/visit/accessibility/audio-and-visual-description/insect-zoo-audio-description-tour"],
    "si-ammonite": ["Fossil Ammonites", "Smithsonian National Museum of Natural History", "https://naturalhistory.si.edu/education/teaching-resources/paleontology/fossil-ammonites"],
    "nps-trilobite": ["Fossil Arthropods", "National Park Service", "https://www.nps.gov/articles/000/fossil-arthropods.htm"],
    "nps-petrified": ["Petrified Wood", "National Park Service", "https://www.nps.gov/pefo/learn/nature/petrified-wood.htm"],
    "cornell-eagle": ["Bald Eagle", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Bald_Eagle/id"],
    "cornell-owl": ["Snowy Owl", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Snowy_Owl/id"],
    "cornell-hummingbird": ["Ruby-throated Hummingbird", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/id"],
    "openstax-pendulum": ["Pendulums", "OpenStax University Physics", "https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums"],
    "nikon-microscope": ["Digital Image and Video Galleries", "Nikon MicroscopyU", "https://www.microscopyu.com/galleries"],
    "bscs-onion": ["Observing Red Onion Skin", "BSCS Science Learning", "https://interactives.bscs.org/ose-ms2-simulations/virtual-microscope/onion/"]
  };
  Object.entries(newSources).forEach(([id, [title, publisher, url]]) => {
    window.MUSEUM_SOURCES[id] = { title, publisher, url };
  });

  const exhibits = [
    ["dinosaurs", "brachiosaurus", "Brachiosaurus", "This plant eater held its shoulders high on unusually long forelimbs.", "Compare the length of the front and rear legs in the museum’s reference collection.", "How could a long neck change which foliage the dinosaur reached?", ["nhm-brachiosaurus"]],
    ["dinosaurs", "spinosaurus", "Spinosaurus", "Long spines extended above the back. Its long jaws held cone-shaped teeth.", "Compare these teeth with the serrated cutting teeth of Tyrannosaurus.", "What would a narrow jaw and cone-shaped teeth help an animal grasp?", ["nhm-spinosaurus"]],
    ["dinosaurs", "ankylosaurus", "Ankylosaurus", "Heavy plates protected its back and a bony club capped its tail.", "Compare armor plates with the taller plates of Stegosaurus.", "How could a stiff tail transfer force to the club?", ["nhm-ankylosaurus"]],
    ["dinosaurs", "velociraptor", "Velociraptor", "This small dinosaur had claws on its hands and a large curved claw on each second toe.", "Compare the shape of a curved claw with the broad toe of a heavier dinosaur.", "How would you distinguish a claw fossil from a pointed tooth?", ["nhm-velociraptor"]],
    ["oceans", "whale-exhibit", "Blue whale", "Blue whales breathe air and use baleen to filter prey such as krill.", "Find the animal’s blowhole area above the head in a blue whale illustration.", "How would a blue whale’s breathing differ from a shark’s?", ["noaa-blue-whale"], "a-whale"],
    ["oceans", "shark-exhibit", "White shark", "A white shark is a fish with a cartilaginous skeleton and gills.", "Compare the gill openings behind the head with a whale’s blowholes.", "Which visible clue tells you how this animal gets oxygen?", ["noaa-white-shark"], "a-shark"],
    ["oceans", "octopus-exhibit", "Octopus", "Octopuses are mollusks. An octopus has eight arms and can rapidly change its appearance.", "Look for suction cups on the arms.", "How might the ability to change appearance help an octopus avoid a predator?", ["noaa-octopus"], "a-octopus"],
    ["insects", "insect-body", "The insect body plan", "Insects have six legs attached to the thorax and a pair of antennae.", "Locate the head, thorax, and abdomen. Antennae attach to the head.", "Which region carries the wings on a winged insect?", ["si-insect"], "g-arthropod"],
    ["insects", "spider-body", "Spiders and scorpions", "Adult spiders and scorpions have four pairs of walking legs and lack antennae.", "Find the walking legs. A spider’s small pedipalps near the mouth are separate appendages.", "Which features would rule out a spider as an insect?", ["si-arachnid"], "a-spider"],
    ["insects", "honeybee-features", "Honey bee", "On the head, antennae sense chemicals and touch. Compound eyes detect changes in the scene.", "Compare the positions of the eyes and the antennae.", "How might two different sense organs help a bee find a flower?", ["si-insect", "ars-honey-bees"], "a-bee"],
    ["birds", "eagle-features", "Bald eagle", "Broad wings help this bird soar, and its talons grip prey.", "Compare the hooked beak with the hummingbird’s narrow beak.", "How could wing shape help a bird search a large area?", ["cornell-eagle"]],
    ["birds", "snowy-owl", "Snowy owl", "This Arctic bird has a round head and feathered feet.", "Compare the feet with the emperor penguin’s flippers and feet.", "Why might feathers near the toes matter in the Arctic?", ["cornell-owl"]],
    ["birds", "hummingbird", "Ruby-throated hummingbird", "A long, narrow bill can reach into tubular flowers. Its wings support hovering.", "Compare the feeding structures of the hummingbird and eagle.", "Which beak would reach farther into a narrow flower?", ["cornell-hummingbird"]],
    ["birds", "emperor-flight", "Emperor penguin", "Its stiff, flipper-like wings help it propel itself under water.", "Compare a flying bird’s outstretched wing with a penguin’s short, stiff flipper.", "How is moving through water different from flying in air?", ["aad-emperor"], "a-penguin"],
    ["fossils", "ammonite", "Ammonite", "A fossil ammonite shell can preserve a coiled series of chambers.", "Look for the coiled outline and divisions between chambers.", "What part of the original animal is easiest to observe in a shell fossil?", ["si-ammonite"]],
    ["fossils", "trilobite", "Trilobite", "A trilobite’s hard outer skeleton can preserve divisions of its body.", "Look for its head shield, repeated middle segments, and tail shield.", "Why might a hard outer skeleton leave more evidence than a soft body part?", ["nps-trilobite"]],
    ["fossils", "petrified-wood", "Petrified wood", "Minerals can preserve details of wood, including its texture and growth rings.", "Look for a pattern that would distinguish wood from an ordinary stone.", "Which details could indicate that this sample once came from a tree?", ["nps-petrified"]],
    ["microscope", "cell-walls", "Onion epidermis", "The onion’s thin epidermis shows a repeating pattern of cell boundaries.", "Look for the edges of neighboring cells.", "What can you identify from several cells that you could miss by looking at only one?", ["bscs-onion"]],
    ["microscope", "slide-optics", "Focus and illumination", "A prepared slide holds a thin sample. Focus changes which details appear sharp, and illumination changes how easily you see them.", "Compare the same field before and after an adjustment.", "Which adjustment would you try for an image that is bright but blurred?", ["nikon-microscope"]],
    ["physical-science", "pendulum-period", "Pendulum period", "The period is the time a pendulum takes to complete one full swing and return.", "Compare the same bob on two different string lengths.", "Which length gives the longer period when everything else stays the same?", ["openstax-pendulum"]],
    ["cheeto", "habitat-needs", "A leopard gecko’s habitat", "Leopard geckos use shelter and can move between different parts of their environment.", "Find shaded shelter, open ground, and the water dish in the habitat illustration.", "Why is it useful for an enclosure to provide choices?", ["sdz-leopard-gecko"], "a-gecko"],
    ["cheeto", "gecko-eyelids", "Leopard gecko eyelids", "Leopard geckos have movable eyelids that can close.", "Compare an eyelid with the clear covering around the eye of some other geckos.", "What observations help you describe this reptile’s eyes?", ["sdz-leopard-gecko"]]
  ];
  exhibits.forEach(([wing, id, title, summary, see, explain, sources, art]) => {
    window.MUSEUM_EXHIBITS.push({ wing, id, title, summary, see, explain, sources, art });
  });
  window.MUSEUM_EXHIBITS.find((item) => item.id === "dinosaur-tracks").alsoIn = ["fossils"];
  [["ammonite", "ammonite"], ["trilobite", "trilobite"]].forEach(([id, asset]) => {
    const exhibit = window.MUSEUM_EXHIBITS.find((item) => item.id === id);
    exhibit.photo = "../../images/science/museum/specimens/" + asset + ".jpg";
    exhibit.alt = "Gallery illustration of a fossil " + asset;
    exhibit.credit = "Gallery illustration";
  });

  window.MUSEUM_SEARCH_LINKS = [
    { title: "Virtual Dig Kit", wing: "fossils", href: "dig.html", summary: "Excavate across ten field sites using layered sediments and paleontology tools.", tags: "excavate excavation fossils paleontology" },
    { title: "Field journal", wing: "fossils", href: "dig.html#field-journal", summary: "Review collected fossils, measurements, and field notes.", tags: "collection discovery notes" },
    { title: "Fossil Preparation Lab", wing: "fossils", href: "dig.html#preparation", summary: "Clean, measure, and identify a collected specimen.", tags: "laboratory paleontology evidence" },
    { title: "My Museum Collection", wing: "fossils", href: "dig.html#collection", summary: "Browse fossils you have prepared, microscope notes, and achievements.", tags: "display collection reconstruction" },
    { title: "Ceratopsian Ridge", wing: "fossils", href: "dig.html?site=horned-ridge#site-briefing", summary: "Find four fossils for the Triceratops teaching mount.", tags: "dig frill horn beak jaw" },
    { title: "Stegosaur Quarry", wing: "fossils", href: "dig.html?site=plate-quarry#site-briefing", summary: "Collect the back plate, tail spike, vertebra, and skull for a Stegosaurus teaching mount.", tags: "dig spike plate reconstruction" },
    { title: "Gallery discoveries", wing: "animals", href: "animals.html#gallery-discoveries", summary: "Identify animal evidence and save discoveries to your collection.", tags: "animal bullfrog gecko evidence" },
    { title: "Recorded optical microscope views", wing: "microscope", href: "microscope.html#microscope-reference", summary: "Compare optical images recorded at 40×, 100×, and 400× and practice calibrating a measurement scale.", tags: "optical onion crystals microscopy calibration" },
    { title: "Cassini’s view of Saturn", wing: "space", href: "space.html#saturn-gallery", summary: "Explore features in the natural-color image of Saturn taken by Cassini.", tags: "rings clouds hexagon nasa" },
    { title: "Pea growth station", wing: "plants", href: "plants.html#mu-activity", summary: "Plant a seed and compare water and light conditions.", tags: "germination seed roots garden" },
    { title: "Prepared slide workbench", wing: "microscope", href: "microscope.html#mu-activity", summary: "Place a slide and adjust focus, light, and magnification.", tags: "onion leaf pollen hair blood insect pond crystals salt sugar" }
  ];

  window.MuseumDigSites = {
    badlands: { name: "Dinosaur Badlands", setting: "Exposed sedimentary layers", prompt: "Record the layer and grid location before moving a specimen. A fossil’s position can be just as informative as its shape.", evidence: "Compare a pointed tooth with an armor plate. Write down one feature that might separate the clues.", tile: 0, practice: 1 },
    tundra: { name: "Ice Age Tundra", setting: "Frozen ground", prompt: "In a cold environment, the boundary between frozen material and loose sediment matters when recording a find.", evidence: "How would you recognize a curved tusk fragment if you only saw an exposed edge?", tile: 1 },
    desert: { name: "Desert Fossil Beds", setting: "Exposed dry sediment", prompt: "Wind can move loose grains and reveal a previously covered surface. Record where each rock or fossil was exposed.", evidence: "Which details help you distinguish a buried shell from a rounded pebble?", tile: 2 },
    riverbank: { name: "Riverbank Bones", setting: "Sand, silt, and water-worn stones", prompt: "Flowing water can shift sediment and worn fragments. Document their positions before deciding whether two finds belong together.", evidence: "How could comparing two broken edges help you decide whether they once joined?", tile: 3, practice: 0 },
    caves: { name: "Canyon Caves", setting: "Protected canyon deposits", prompt: "Cave sediments can collect from many sources. Look for clear layers and keep notes about which finds came from the same layer.", evidence: "How could you describe a fragment so a teammate could recognize it later?", tile: 4, practice: 2 }
  };
})();
