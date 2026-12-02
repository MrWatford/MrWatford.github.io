(function () {
  "use strict";
  const art = "../../images/science/museum/excavation/";
  const sources = {
    triceratops: ["Triceratops · Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html"],
    stegosaurus: ["Major Groups of Dinosaurs · National Park Service", "https://www.nps.gov/subjects/fossils/major-groups-of-dinosaurs.htm"],
    body: ["Body Fossils · National Park Service", "https://www.nps.gov/subjects/fossils/body-fossils.htm"],
    trace: ["Trace Fossils · National Park Service", "https://www.nps.gov/subjects/fossils/trace-fossils.htm"],
    tyrannosaur: ["Tyrannosaurus · Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html"],
    anatomy: ["Dinosaur Bones · American Museum of Natural History", "https://www.amnh.org/dinosaurs/dinosaur-bones"],
    eggs: ["Fossil Identification · American Museum of Natural History", "https://www.amnh.org/research/paleontology/fossil-identification"],
    mammoth: ["Mammoths · National Park Service", "https://www.nps.gov/subjects/fossils/what-is-a-fossil.htm"],
    ammonite: ["Fossil Ammonites · Smithsonian", "https://naturalhistory.si.edu/education/teaching-resources/paleontology/fossil-ammonites"],
    trilobite: ["Fossil Arthropods · National Park Service", "https://www.nps.gov/articles/000/fossil-arthropods.htm"],
    wood: ["Petrified Wood · National Park Service", "https://www.nps.gov/pefo/learn/nature/petrified-wood.htm"],
    fish: ["Deep Time Fossil List · Smithsonian", "https://naturalhistory.si.edu/visit/virtual-tour/current-exhibits/deep-time-virtual-tour-fossil-list"]
  };
  const catalog = {
    "tri-frill": ["Triceratops frill fragment", "Vertebrate body fossil", "The curved slab opens like a fan and has a scalloped margin.", "The frill sits at the back of the skull. It is a bony structure, distinct from the brow horns.", 47, ["Stegosaurus back plate", "Dinosaur rib fragment"], "triceratops"],
    "tri-horn": ["Triceratops brow horn core", "Vertebrate body fossil", "A long taper rises from a thick base. Compare the base with a detached tooth.", "The brow horn cores projected from above the eyes. The fossil preserves the bony core.", 51, ["Stegosaurus tail spike", "Serrated dinosaur tooth"], "triceratops"],
    "tri-beak": ["Triceratops beak bone", "Vertebrate body fossil", "Find the stout pointed edge at the front. The piece lacks a tooth row.", "The rostral bone supported the beak used to crop vegetation.", 16, ["Tyrannosaur lower jaw", "Mammoth molar"], "triceratops"],
    "tri-jaw": ["Triceratops cheek-tooth jaw fragment", "Vertebrate body fossil", "Compare the closely packed cheek teeth and their worn chewing surfaces.", "Triceratops had batteries of cheek teeth for shearing plant material.", 32, ["Triceratops brow horn core", "Dinosaur vertebra"], "triceratops"],
    "stego-plate": ["Stegosaurus back plate", "Vertebrate body fossil", "Look for a broad attachment edge and a tall, flattened blade.", "The plates were arranged along the back and were separate from the vertebrae.", 39, ["Triceratops frill fragment", "Fossilized leaf impression"], "stegosaurus"],
    "stego-spike": ["Stegosaurus tail spike", "Vertebrate body fossil", "A long pointed shaft tapers away from a broad knobby base.", "Pairs of spikes projected from near the tail tip. Their position makes them distinct from the upright back plates.", 42, ["Triceratops brow horn core", "Mammoth tusk fragment"], "stegosaurus"],
    "stego-skull": ["Stegosaurus skull fragment", "Vertebrate body fossil", "The low, narrow skull has a small opening for the eye and lacks large brow horns.", "A narrow skull and small teeth differ from the massive skull of a large meat-eater.", 23, ["Tyrannosaur skull fragment", "Triceratops cheek-tooth jaw fragment"], "stegosaurus"],
    "stego-tail": ["Stegosaurus tail vertebra", "Vertebrate body fossil", "Look for a short vertebral body and a small bony arch.", "The bones of the tail formed a connected spine. Compare a tail vertebra with one positioned nearer the shoulders.", 15, ["Stegosaurus back plate", "Dinosaur femur fragment"], "stegosaurus"],
    skull: ["Tyrannosaur skull fragment", "Vertebrate body fossil", "Look for a massive upper jaw, an opening in the skull and pointed cutting teeth.", "Skull openings and tooth shapes help paleontologists compare large meat-eating dinosaurs.", 64, ["Triceratops frill fragment", "Mammoth lower jaw"], "tyrannosaur"],
    jaw: ["Tyrannosaur lower jaw", "Vertebrate body fossil", "Look for a curved row of teeth on the upper edge of a long, deep lower bone.", "The lower jaw held teeth in place and transmitted force to the bite.", 57, ["Vertebra", "Petrified wood fragment"], "tyrannosaur"],
    vertebra: ["Dinosaur vertebra", "Vertebrate body fossil", "A thick body and a bony arch leave a passage for the spinal cord.", "The shape of a vertebra can help locate it along the spine. This example represents a vertebra in the teaching mount.", 23, ["Dinosaur femur", "Eggshell fragment"], "anatomy"],
    femur: ["Dinosaur femur fragment", "Vertebrate body fossil", "Look for a heavy shaft and a rounded joint end.", "The femur is the upper hindlimb bone. Its joints and size help researchers study movement.", 48, ["Dinosaur rib fragment", "Mammoth tusk fragment"], "anatomy"],
    tooth: ["Serrated dinosaur tooth", "Vertebrate body fossil", "A pointed crown has a fine saw-like edge.", "Serrations are evidence that a tooth cut food. An isolated tooth alone may be insufficient to identify a species.", 9, ["Mammoth molar", "Dinosaur claw"], "tyrannosaur"],
    claw: ["Dinosaur claw", "Vertebrate body fossil", "Look for a strongly curved outline and a wider attachment end. The cutting serrations of a tooth are absent.", "Shape can help connect a claw to a digit and suggest how it was used.", 14, ["Serrated dinosaur tooth", "Fossil shell"], "anatomy"],
    rib: ["Dinosaur rib fragment", "Vertebrate body fossil", "A long, gently curved shaft narrows toward one end.", "Ribs provide evidence about the chest and protect the space occupied by internal organs.", 34, ["Dinosaur vertebra", "Dinosaur claw"], "anatomy"],
    egg: ["Fossil eggshell fragment", "Vertebrate body fossil", "The thin fragment curves and has a textured outer surface.", "Eggshell microstructure and surface patterns help scientists compare fossil eggs.", 6, ["Fossil leaf impression", "Dinosaur tooth"], "eggs"],
    tusk: ["Mammoth tusk fragment", "Vertebrate body fossil", "The piece is tapered and curved. A broken end can expose a layered ivory structure.", "A tusk is an elongated incisor. Curvature and internal structure can aid identification.", 38, ["Dinosaur rib", "Mammoth molar"], "mammoth"],
    molar: ["Mammoth molar", "Vertebrate body fossil", "Look for a flat chewing surface with repeated parallel ridges.", "The broad ridged chewing surface was suited to processing tough plants.", 20, ["Tyrannosaur tooth", "Trilobite"], "mammoth"],
    print: ["Three-toed dinosaur track", "Trace fossil", "Three toe impressions join at a single heel area.", "A track preserves evidence of activity. The shape of one print rarely identifies the trackmaker’s exact species.", 29, ["Fossil fish", "Dinosaur femur"], "trace"],
    wood: ["Petrified wood", "Plant body fossil", "Look for woody grain and curved growth rings in a stone-like piece.", "Minerals can preserve wood tissue and its growth structure.", 25, ["Mammoth molar", "Fossil fern impression"], "wood"],
    ammonite: ["Ammonite", "Marine invertebrate body fossil", "Look for a spiral coil and repeated chamber lines.", "Chambered shells can preserve evidence of how an extinct marine cephalopod grew.", 16, ["Trilobite", "Fossil fish"], "ammonite"],
    trilobite: ["Trilobite", "Marine invertebrate body fossil", "Look for a broad head shield, repeated sections and a tail shield.", "The hard outer covering preserved the segmented shape of this marine arthropod.", 11, ["Ammonite", "Fossil leaf impression"], "trilobite"],
    fish: ["Fossil fish", "Marine vertebrate body fossil", "Look for a backbone, a head at one end and fin rays.", "Delicate bones can retain the outline of a fish when the sediment preserves enough detail.", 31, ["Three-toed dinosaur track", "Trilobite"], "fish"],
    fern: ["Fossil fern impression", "Plant body fossil", "Repeated paired leaflets branch from a central stem.", "An impression records the shape of a plant even when the original plant material is gone.", 23, ["Petrified wood", "Fossil fish"], "body"]
  };
  const specimens = Object.fromEntries(Object.entries(catalog).map(([id, item], index) => {
    const [name, type, clue, significance, cm, alternatives, source] = item;
    const choices = [...alternatives];
    const previousIndex = index < 8 ? index : index - 8;
    choices.splice(previousIndex % 3, 0, name);
    return [id, { id, name, type, clue, significance, cm, choices, source: sources[source], image: art + "fossil-" + id + ".png" }];
  }));

  const base = window.MuseumDigSites;
  const configurations = {
    badlands: ["#bc773e", 1, 750, [["skull",.52,.48,-.17,.30],["tooth",.20,.27,.19,.115],["vertebra",.80,.72,.36,.14]]],
    tundra: ["#7a9ba8", 1.34, 400, [["tusk",.35,.43,-.36,.25],["molar",.74,.61,.19,.18]]],
    desert: ["#c8a570", .86, 960, [["print",.37,.43,.13,.23],["egg",.69,.68,-.35,.14]]],
    riverbank: ["#835736", .97, 580, [["jaw",.38,.43,-.22,.26],["rib",.72,.71,.35,.19]]],
    caves: ["#675749", 1.28, 485, [["femur",.60,.44,-.40,.25],["claw",.25,.65,.43,.15]]],
    seabed: ["#6c8270", 1.15, 660, [["ammonite",.25,.46,-.3,.19],["trilobite",.54,.67,.18,.15],["fish",.76,.26,.1,.24]]],
    forest: ["#664b37", .90, 1040, [["wood",.33,.65,.24,.23],["fern",.64,.34,-.16,.21]]],
    mountain: ["#7a7978", 1.38, 820, [["trilobite",.29,.32,.34,.16],["ammonite",.72,.62,-.18,.21]]],
    "horned-ridge": ["#aa7150", .99, 710, [["tri-frill",.24,.28,.13,.22],["tri-horn",.72,.25,-.22,.19],["tri-beak",.24,.74,.3,.17],["tri-jaw",.73,.72,.18,.22]]],
    "plate-quarry": ["#9b8971", 1.15, 845, [["stego-skull",.22,.28,-.1,.22],["stego-plate",.72,.25,.18,.23],["stego-tail",.24,.72,.34,.16],["stego-spike",.74,.70,-.23,.21]]]
  };
  const additions = {
    "horned-ridge": { name: "Ceratopsian Ridge", setting: "Layered lowland siltstone", prompt: "Excavate four training pieces from a Triceratops skull. Record the features that distinguish a horn, beak, frill, and jaw." },
    "plate-quarry": { name: "Stegosaur Quarry", setting: "Sandstone quarry", prompt: "Recover four pieces for the Stegosaurus mount. Look for differences between bones positioned on the back and near the tail." },
    seabed: { name: "Ancient Seabed", setting: "Marine shale", prompt: "Split layers in the model carefully. Record which features support a marine origin." },
    forest: { name: "Fossil Forest", setting: "Buried plant deposits", prompt: "Use a soft brush near plant impressions. Record any repeated patterns that help you recognize a plant." },
    mountain: { name: "Mountain Discovery", setting: "Uplifted sedimentary rock", prompt: "Compare the exposed layers. A marine fossil in a mountain is evidence about the rock’s earlier setting." }
  };
  const sites = Object.fromEntries(Object.entries(configurations).map(([key, [tone, hardness, sound, finds]]) => [key, {
    ...base[key], ...additions[key], key, tone, hardness, sound, finds,
    texture: art + "soil-" + key + ".jpg",
    image: key in additions ? art + "site-" + key + ".jpg" : "../../images/science/museum/environments/site-" + key + ".jpg"
  }]));

  const tools = {
    brush: ["Brush", "Sweeps loose soil and gently cleans exposed fossils.", 7.4, 310, 75],
    trowel: ["Trowel", "Moves loose soil quickly. Switch to a fine tool near an exposed specimen.", 10.6, 410, 70],
    pick: ["Pick", "Breaks compact sediment away from a visible specimen.", 8.0, 305, 130],
    chisel: ["Precision chisel", "Works through compact layers in a smaller, controlled area.", 6.8, 250, 160],
    air: ["Air blower", "Clears fine dust once the compact layer is removed.", 8.8, 385, 390],
    lens: ["Magnifier", "Move over the tray to view the work area at higher magnification."],
    measure: ["Measuring tool", "Records the simulated longest dimension of a sufficiently exposed specimen."],
    collect: ["Collection tool", "Lifts a clean, sufficiently exposed specimen and records its survey location."]
  };
  window.DigCatalog = { art, sites, specimens, tools };
})();
