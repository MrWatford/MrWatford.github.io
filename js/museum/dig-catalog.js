(function () {
  "use strict";
  const art = "../../images/science/museum/excavation/";
  const sources = {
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
    choices.splice(index % 3, 0, name);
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
    mountain: ["#7a7978", 1.38, 820, [["trilobite",.29,.32,.34,.16],["ammonite",.72,.62,-.18,.21]]]
  };
  const additions = {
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
