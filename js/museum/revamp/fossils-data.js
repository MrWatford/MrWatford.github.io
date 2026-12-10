/* Fossil Gallery wing data: the Fossil Maker fossil types, the three dig
   sites, the photo gallery, and the extra photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 9, 2026).
   Creation rule: fossils form by rapid burial, and most are tied to Noah's
   Flood (Answers in Genesis). No ages, no long-timescale wording. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "fos-brachiopod": ["Fossil brachiopod", "A ribbed, rounded brachiopod shell fossil sticking out of tan limestone", "Grand Canyon National Park", "https://commons.wikimedia.org/wiki/File:21372_Grand_Canyon_Fossil_Brachiopod_in_Kaibab_Limestone_(4748989389).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "fos-fish-school": ["Knightia fossil fish", "Six small brown fossil fish lying close together on a pale slab of rock", "National Park Service", "https://commons.wikimedia.org/wiki/File:Knightia_eocaena_FBNM.JPG", "Public domain", null],
    "fos-fish-meal": ["Fish fossilized mid-meal", "A large fossil fish with a smaller fish sticking out of its mouth, set in pale rock", "Daderot", "https://commons.wikimedia.org/wiki/File:Diplomystus_eating_Knightia,_Buffalo_Museum_of_Science.jpg", "Public domain", null],
    "fos-insect": ["Fossil insect", "A brown fossil insect with long, veined wings and thin legs pressed flat in rock", "National Park Service", "https://commons.wikimedia.org/wiki/File:The_insect_fossils_from_Fossil_Lake_sometimes_show_color_patterns,_wing_venation,_and_sex-related_characteristics._Notice_the_(f19e79a0-155d-451f-673d-5431f705b221).jpg", "Public domain", null],
    "fos-leaf": ["Fossil maple-type leaf", "A large fossil leaf with pointed lobes and a long stem pressed into a gray slab", "Daderot", "https://commons.wikimedia.org/wiki/File:Acer_leaf,_Late_Early_Eocene,_Lost_Cabin_Age,_Green_River_Formation,_South_Bonanza,_Unitah_County,_Utah,_USA_-_Houston_Museum_of_Natural_Science_-_DSC01942.JPG", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "fos-leaf-flfo": ["Fossil leaf from Florissant", "A brown fossil leaf on a thin, pale piece of shale", "National Park Service", "https://commons.wikimedia.org/wiki/File:Petrified_plants_and_fossils_at_Florissant_Fossil_Beds_National_Monument,_Colorado_(4810bd98-1e07-423a-8331-22c6b530bfbe).jpg", "Public domain", null],
    "fos-bone-wall": ["The Wall of Bones", "A tall rock wall packed with jumbled dinosaur bones at Dinosaur National Monument", "Drake411", "https://commons.wikimedia.org/wiki/File:Wall_of_Bones_in_the_Quarry_Building_at_Dinosaur_National_Monument_2012.JPG", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "fos-bone-neck": ["Skull and neck bones in the rock", "A dinosaur skull and a row of neck bones still connected, set in the rock of the Wall of Bones", "Drake411", "https://commons.wikimedia.org/wiki/File:Sauropod_Skull_Articulated_Neck,_Wall_of_Bones,_Dinosaur_National_Monument,_Quarry_Building_2012.JPG", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "fos-redwood-stump": ["Petrified redwood stump", "A huge, pale petrified tree stump standing on sandy ground under pine trees", "National Park Service", "https://commons.wikimedia.org/wiki/File:Petrified_plants_and_fossils_at_Florissant_Fossil_Beds_National_Monument,_Colorado_(6581bf41-f9d9-4237-bcd6-8b2eef48bfce).jpg", "Public domain", null]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "aig-rapid-burial": ["Do Fossils Show Signs of Rapid Burial?", "Answers in Genesis", "https://answersingenesis.org/fossils/how-are-fossils-formed/do-fossils-show-signs-of-rapid-burial/"],
    "aig-layers-quick": ["Were Rock Layers and Fossils Formed Quickly?", "Answers in Genesis", "https://answersingenesis.org/geology/rock-layers/were-rock-layers-fossils-formed-quickly/"],
    "nps-brachiopods": ["Fossil Brachiopods", "National Park Service", "https://www.nps.gov/articles/000/fossil-brachiopods.htm"],
    "nps-mollusks": ["Fossil Mollusks", "National Park Service", "https://www.nps.gov/articles/000/fossil-mollusks.htm"],
    "nps-fossil-fish": ["Fossil Fish", "National Park Service (Fossil Butte)", "https://www.nps.gov/fobu/learn/nature/fossil-fish.htm"],
    "nps-fobu-fossils": ["Fossils", "National Park Service (Fossil Butte)", "https://www.nps.gov/fobu/learn/nature/fossils.htm"],
    "nps-flfo-nature": ["Natural Features & Ecosystems", "National Park Service (Florissant Fossil Beds)", "https://home.nps.gov/flfo/learn/nature/naturalfeaturesandecosystems.htm"],
    "nps-dino-quarry": ["Quarry Exhibit Hall", "National Park Service (Dinosaur National Monument)", "https://www.nps.gov/dino/planyourvisit/quarry-exhibit-hall.htm"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- the three sites in Fossil Maker ---- */
  const sites = [
    { id: "sea", name: "Sea floor", flow: "Underwater mudflow", color: "#2c6f8f", unlock: 0,
      intro: "A shallow sea floor. Shelled animals live here, and crabs and fish clean up anything left in the open.",
      tip: "Aim the mudflow right on top of the creature. A thin coat washes off, so keep pouring until the meter turns green." },
    { id: "lake", name: "Lakeshore", flow: "Flood surge of mud and ash", color: "#6a8a3a", unlock: 2,
      intro: "A quiet lakeshore with trees, insects, and fish. Birds swoop in to grab anything they find.",
      tip: "Leaves and insects are delicate. They break down fast, so bury them right away." },
    { id: "river", name: "Riverbank", flow: "River flood", color: "#9a6332", unlock: 4,
      intro: "A muddy riverbank where big animals and floating logs wash up. Big remains need a deep burial.",
      tip: "Big bones need a thick blanket of mud. Save up a surge and time it well." }
  ];

  /* ---- fossil types (each one is a page in the Fossil Log) ---- */
  const types = [
    { id: "brachiopod", name: "Brachiopod shell", kind: "Body fossil · shell", site: "sea", photo: "fos-brachiopod",
      facts: ["A brachiopod has two shells that differ in size and shape. Most clams have two matching shells.",
        "Their nickname is \"lamp shells\" because some look like old oil lamps.",
        "A ring of tiny tentacles around the mouth pulls in water and food.",
        "Brachiopods still live today, mostly in cold, deep seas."],
      sources: ["nps-brachiopods"], clue: "A shelled animal on the sea floor. Its two shells don't match.",
      say: "A brachiopod! Its shells stayed shut tight because it was buried so fast." },
    { id: "trilobite", name: "Trilobite", kind: "Body fossil · hard outer skeleton", site: "sea", photo: "trilobite",
      facts: ["A trilobite's body has three lengthwise lobes: a middle lobe with one on each side.",
        "It had a head shield, a body made of many segments, and a tail shield.",
        "Trilobites molted as they grew, so many trilobite fossils are empty, cast-off skeletons.",
        "The hard outer skeleton fossilizes well. Antennae and legs are rarely preserved."],
      sources: ["nps-trilobite"], clue: "A sea-floor crawler with a hard, segmented skeleton.",
      say: "Look at those segments! Hard skeletons like this one make great fossils." },
    { id: "ammonite", name: "Ammonite", kind: "Body fossil · coiled shell", site: "sea", photo: "ammonite",
      facts: ["An ammonite's shell is divided into separate chambers.",
        "Ammonites were close relatives of squid.",
        "Wavy seams where the chamber walls meet the shell help tell ammonites apart from nautiloids.",
        "Some ammonite fossils still have a shiny, pearly outer layer."],
      sources: ["nps-mollusks"], clue: "A swimmer with a coiled, chambered shell. It sinks to the sea floor.",
      say: "An ammonite! You can still see the coil of its chambered shell." },
    { id: "fish", name: "Fossil fish", kind: "Body fossil · whole animal", site: "lake", photo: "fos-fish-school",
      facts: ["Knightia, a small herring, is the most common fish fossil at Fossil Butte, Wyoming.",
        "Adults usually grew about 15 cm (6 in) long.",
        "Some rock layers hold as many as 100 of these fish in one square meter.",
        "The bones are usually still in place, just as they were in life, and the scales are preserved."],
      sources: ["nps-fossil-fish", "nps-fobu-fossils"], clue: "A fish that sinks to the lake bottom. It breaks down fast.",
      say: "A whole fish, fins and all! That only happens with a very quick burial." },
    { id: "fish-meal", name: "Fish caught mid-meal", kind: "Surprise · body fossil", site: "lake", photo: "fos-fish-meal", surprise: true,
      facts: ["Some fossil fish are found with another fish stuck in their mouth.",
        "Diplomystus, a fish from Fossil Butte, is often preserved this way.",
        "A fish fossilized in the middle of its meal shows how suddenly it was buried.",
        "Other Fossil Butte fish have small fish inside their stomachs."],
      sources: ["nps-fossil-fish", "aig-rapid-burial"], clue: "A surprise! Bury a hungry fish right in the middle of its meal.",
      say: "No way! It got buried in the middle of swallowing its lunch. That's how fast it happened!" },
    { id: "trackway", name: "Footprint trackway", kind: "Trace fossil", site: "lake", photo: "dinosaur-tracks",
      facts: ["Footprints are trace fossils. They show what an animal did, not just what it looked like.",
        "A row of footprints made by one animal is called a trackway.",
        "Trace fossils almost always stay right where the animal made them.",
        "Tracks in soft mud are fragile, so they must be covered before water washes them away."],
      sources: ["nps-trace", "aig-rapid-burial"], clue: "Watch for an animal walking across the soft mud. Cover its tracks gently.",
      say: "A trackway! These prints show the animal walking, step by step." },
    { id: "leaf", name: "Fossil leaf", kind: "Body fossil · plant", site: "lake", photo: "fos-leaf", extra: "fos-leaf-flfo",
      facts: ["Leaves usually shrivel and crumble soon after they fall, so a detailed fossil leaf needs a quick burial.",
        "At Florissant, Colorado, leaves and insects sank in a lake and were covered by clay, volcanic ash, and tiny algae called diatoms.",
        "Some of that rock splits as thin as paper.",
        "Fossil Butte, Wyoming, has more than 400 plant fossils, including leaves still attached to stems."],
      sources: ["aig-fossils-form", "nps-flfo-nature", "nps-fobu-fossils"], clue: "A leaf drifting down from the lakeshore trees.",
      say: "Every vein in the leaf is still there. Great job keeping it safe!" },
    { id: "insect", name: "Fossil insect", kind: "Body fossil · delicate", site: "lake", photo: "fos-insect",
      facts: ["Insect skeletons are delicate, so insect fossils are rare.",
        "Florissant Fossil Beds in Colorado has some of the best: wasps, ants, beetles, dragonflies, flies, butterflies, and moths.",
        "Fossil Butte, Wyoming, has a beetle with a zigzag pattern still on its wing.",
        "Insects in these beds were pressed flat in fine layers of mud and ash."],
      sources: ["nps-trilobite", "nps-fobu-fossils", "nps-flfo-nature"], clue: "A flying insect that falls onto the water.",
      say: "An insect fossil with its wings! Those are rare, because insects are so fragile." },
    { id: "bone", name: "Big bones", kind: "Body fossil · skeleton", site: "river", photo: "fos-bone-wall", extra: "fos-bone-neck",
      facts: ["The Wall of Bones at Dinosaur National Monument in Utah holds about 1,500 dinosaur bones, left in the rock.",
        "Bones from eight kinds of dinosaurs are in the wall, including Allosaurus, Stegosaurus, and Diplodocus.",
        "Most of the bones are loose and jumbled. A few skeletons are still connected.",
        "Some of the bones show signs that scavengers got to them."],
      sources: ["nps-dino-quarry"], clue: "A huge animal washed up on the riverbank. It needs a very deep burial.",
      say: "A giant skeleton, safe in the rock! It took a lot of mud to bury something that big." },
    { id: "wood", name: "Petrified wood", kind: "Surprise · plant turned to stone", site: "river", photo: "petrified-wood", extra: "fos-redwood-stump", surprise: true,
      facts: ["A log buried quickly in water-carried mud is cut off from oxygen, so it stops rotting.",
        "Water carrying dissolved silica soaks into the wood, and minerals replace the wood bit by bit.",
        "The result is wood made almost entirely of quartz.",
        "Iron, carbon, and manganese in the quartz give petrified wood its rainbow colors.",
        "At Florissant, a fast volcanic mudflow buried giant redwood trees, and their stumps turned to stone."],
      sources: ["nps-petrified", "nps-flfo-nature"], clue: "A surprise! Watch for something floating down the river.",
      say: "A log turned to stone! Minerals in the water replaced the wood." }
  ];

  /* ---- what Mr. Watford says while a fossil forms (Answers in Genesis) ---- */
  const forming = [
    { step: "Water and minerals seep in", text: "Water full of dissolved minerals soaks down through the mud and into the remains." },
    { step: "Layers press down", text: "More layers pile on top. The weight presses the mud and squeezes the water out." },
    { step: "The fossil hardens", text: "Minerals act like cement. The mud becomes rock, and the remains are now a fossil." },
    { step: "Erosion uncovers it", text: "Wind and water wear away the rock above, and the fossil peeks out for someone to find." }
  ];

  /* ---- photo gallery: old exhibit ids are kept so lobby search links still work ---- */
  const gallery = [
    { id: "rapid-burial", type: "fish-meal", title: "Buried in a hurry", photo: "fos-fish-meal", tag: "How fossils form",
      facts: ["Scavengers, bacteria, and oxygen quickly destroy a body left out in the open. A fossil needs a fast burial.",
        "Answers in Genesis teaches that most rock layers and fossils were laid down quickly by Noah's Flood, through events like underwater mudflows.",
        "Many fossil clams are found shut tight and packed together, a sign they were buried alive.",
        "Many rock layers sit flat on top of each other with sharp, knife-edge boundaries."],
      sources: ["aig-rapid-burial", "aig-fossils-form", "aig-layers-quick"] },
    { id: "ammonite", type: "ammonite" },
    { id: "trilobite", type: "trilobite" },
    { id: "brachiopod-exhibit", type: "brachiopod" },
    { id: "fish-exhibit", type: "fish" },
    { id: "dinosaur-tracks", type: "trackway" },
    { id: "leaf-exhibit", type: "leaf" },
    { id: "insect-exhibit", type: "insect" },
    { id: "bones-exhibit", type: "bone" },
    { id: "petrified-wood", type: "wood" }
  ];

  window.FOSSIL_MAKER = { sites, types, forming, gallery,
    extraSources: ["aig-fossils-form", "aig-rapid-burial", "aig-layers-quick"] };
}());
