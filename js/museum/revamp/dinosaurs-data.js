/* Dinosaur Hall wing data: the skeletons in the After-Hours Dinosaur Tour flashlight
   tour, the field-guide pages they unlock, the photo gallery, and the new
   photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 9, 2026).
   Origins follow the school's biblical view (Answers in Genesis / Kids Answers).
   x = the spot in the dark hall where dinosaurs-flashlight.js draws the exhibit. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "dino-parasaurolophus": ["Parasaurolophus skeleton", "A Parasaurolophus skeleton set in a wall mount at the Royal Ontario Museum, with its long, curved crest sweeping back from the skull", "Daderot", "https://commons.wikimedia.org/wiki/File:Parasaurolophus_walkeri,_Dinosaur_Provincial_Park,_Alberta,_Canada,_Late_Cretaceous_-_Royal_Ontario_Museum_-_DSC00029.JPG", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "dino-allosaurus": ["Allosaurus skull and neck", "A cast of an Allosaurus skull with rows of pointed teeth and a curved neck, against a black background", "Jebulon", "https://commons.wikimedia.org/wiki/File:Allosaurus_fragilis_moulage_MNHN_paleontologie_1.JPG", "Public domain", null],
    "dino-pachycephalosaurus": ["Pachycephalosaurus skull", "A dark fossil Pachycephalosaurus skull with a tall, rounded dome and bumpy knobs around the back, in a museum case", "Gary Todd", "https://commons.wikimedia.org/wiki/File:Pachycephalosaurus_Skull_(35682781733).jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "dino-ankylosaurus-club": ["Ankylosaurus tail club", "A cast of a heavy, rounded Ankylosaurus tail club on the end of a stiff tail, mounted on a museum wall", "Tim Evanson", "https://commons.wikimedia.org/wiki/File:Ankylosaurus_tail_club_-_cast_-_Museum_of_the_Rockies_-_2013-07-08.jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"],
    "dino-trex-tooth": ["Tyrannosaurus tooth", "A single long, curved Tyrannosaurus tooth standing in a display case above its museum label", "Tim Evanson", "https://commons.wikimedia.org/wiki/File:T_rex_tooth_-_Garfield_County_Montana_-_Museum_of_the_Rockies_-_2013-07-08.jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "nhm-tyrannosaurus": ["Tyrannosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html"],
    "nhm-triceratops": ["Triceratops", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/triceratops.html"],
    "nhm-stegosaurus": ["Stegosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html"],
    "nhm-parasaurolophus": ["Parasaurolophus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html"],
    "nhm-allosaurus": ["Allosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/allosaurus.html"],
    "nhm-pachycephalosaurus": ["Pachycephalosaurus", "Natural History Museum", "https://www.nhm.ac.uk/discover/dino-directory/pachycephalosaurus.html"],
    "nhm-velociraptor-facts": ["Vicious Velociraptor: tales of a turkey-sized dinosaur", "Natural History Museum", "https://www.nhm.ac.uk/discover/velociraptor-facts.html"],
    "tpwd-tracks": ["Mapping Dinosaur Tracks", "Texas Parks & Wildlife", "https://tpwd.texas.gov/state-parks/dinosaur-valley/dino-tracks"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- field-guide sections ---- */
  const groups = [
    { id: "meat", name: "Meat eaters", color: "#b4442f" },
    { id: "plant", name: "Plant eaters", color: "#4f8a3c" },
    { id: "clues", name: "Clues in the hall", color: "#5a6fb0" }
  ];

  /* ---- exhibits in the dark hall (left to right) ----
     kind "skeleton": light every key bone to wake it.
     keys: named spots on the skeleton (see RIGS in dinosaurs-flashlight.js). */
  const exhibits = [
    { id: "dinosaurs-bible", kind: "plaque", group: "clues", x: 330, name: "A biblical view of dinosaurs", tag: "Hall plaque",
      photo: null,
      facts: ["God made the land animals, dinosaurs included, on Day 6, the same day He made Adam and Eve (Genesis 1:24–31). So dinosaurs and people lived at the same time.",
        "Flying creatures and sea creatures were made on Day 5. That is one reason flying and swimming reptiles are not called dinosaurs.",
        "Answers in Genesis teaches that dinosaur kinds rode on Noah's Ark. Many dinosaurs outside the Ark were buried quickly in the Flood and became fossils.",
        "Huge beds packed with buried bones fit with that kind of fast burial."],
      sources: ["aig-dinos-bible", "kids-what-dino"],
      clue: "A brass plaque by the entrance. Shine your light on it.",
      say: "Good start! Genesis tells us God made the land animals on Day 6, so dinosaurs lived alongside people." },
    { id: "triceratops", kind: "skeleton", group: "plant", x: 760, name: "Triceratops", sci: "Triceratops", tag: "Found in the USA",
      photo: "triceratops", keys: [["horns", "three horns"], ["frill", "bony frill"]],
      facts: ["About 9 m (30 ft) long and about 10,000 kg (11 tons).",
        "One horn grew over each eye and one on its nose. In life, a layer of keratin (the stuff of your fingernails) made the horns even longer than the bones.",
        "Its bony frill could be nearly 1 m (3 ft) across.",
        "A parrot-like beak snipped tough plants, and rows of teeth in the back of the jaws sliced them."],
      sources: ["nhm-triceratops"], clue: "A big skull with three horns and a shield behind its head.",
      say: "Triceratops! Those horns were even longer in life, because keratin covered the bone." },
    { id: "velociraptor", kind: "skeleton", group: "meat", x: 1230, name: "Velociraptor", sci: "Velociraptor mongoliensis", tag: "Found in Mongolia & China",
      photo: "velociraptor", keys: [["claw", "toe claw"], ["teeth", "sharp teeth"]], small: true,
      facts: ["Only about 1.8 m (6 ft) long counting its long tail, and about the size of a turkey.",
        "A curved claw on the second toe of each foot was held up off the ground while it walked.",
        "That toe claw measured more than 6.5 cm (2.5 in) around its outer edge.",
        "One famous fossil shows a Velociraptor locked in a fight with a Protoceratops."],
      sources: ["nhm-velociraptor", "nhm-velociraptor-facts"], clue: "A small skeleton on a tall stand. Aim low for its feet.",
      say: "A Velociraptor! It's way smaller than the movies show, about turkey-sized." },
    { id: "stegosaurus", kind: "skeleton", group: "plant", x: 1720, name: "Stegosaurus", sci: "Stegosaurus", tag: "Found in the USA",
      photo: "stegosaurus", keys: [["plates", "back plates"], ["spikes", "tail spikes"]],
      facts: ["About 9 m (30 ft) long. Its fossils come from the USA.",
        "The plates on its back grew in the skin, not attached to the skeleton, and stood up in two alternating rows.",
        "Its tail ended in long spikes it could swing at attackers.",
        "Its head was small for such a big body, with a brain about the size of a plum."],
      sources: ["nhm-stegosaurus"], clue: "Tall plates run along this one's back, and its tail has spikes.",
      say: "Stegosaurus! Those plates grew in its skin, so they weren't bolted to the backbone." },
    { id: "allosaurus", kind: "skeleton", group: "meat", x: 2250, name: "Allosaurus", sci: "Allosaurus fragilis", tag: "Found in the USA",
      photo: "dino-allosaurus", keys: [["horns", "eye horns"], ["hand", "three-fingered hand"]],
      facts: ["About 9.7 m (32 ft) long and about 2,700 kg (3 tons).",
        "Its dagger-like teeth had saw-like edges.",
        "Small horns stood above its eyes, and each hand had three fingers.",
        "It walked on two legs. Its fossils have been found in the USA."],
      sources: ["nhm-allosaurus"], clue: "A big two-legged hunter with little horns over its eyes. It seems to be watching you.",
      say: "Allosaurus! Look for the little horns above its eyes." },
    { id: "dinosaur-tracks", kind: "tracks", group: "clues", x: 2600, x2: 3240, name: "Fossil footprints", tag: "Trace fossil · Texas",
      photo: "dinosaur-tracks",
      facts: ["Footprints are trace fossils. They show what an animal did, and they are usually found right where it happened.",
        "At Dinosaur Valley State Park in Texas, most of the tracks are three-toed prints from two-legged meat eaters (theropods).",
        "Some long-necked sauropod prints there are about 91 cm (36 in) long.",
        "Many prints there show no toes, because the animals stepped in deep, runny mud that buried the toe marks."],
      sources: ["nps-trace", "tpwd-tracks"], clue: "Footprints on the floor lead toward the giant. Light them one at a time.",
      say: "The trail switched from three-toed prints to giant round ones. Something big walked here!" },
    { id: "brachiosaurus", kind: "skeleton", group: "plant", x: 3560, name: "Brachiosaurus", sci: "Brachiosaurus", tag: "Found in Colorado, USA",
      photo: "brachiosaurus", keys: [["legs", "long front legs"], ["head", "head (way up high!)"]],
      facts: ["About 22 m (72 ft) long and roughly 46,900 kg (52 tons).",
        "Its front legs were longer than its back legs, so its body sloped up toward its shoulders.",
        "It ate leaves high up in trees. It couldn't chew, so it swallowed plants whole.",
        "Its fossils were found in Colorado, USA."],
      sources: ["nhm-brachiosaurus"], clue: "The tallest skeleton in the hall. Aim your light way up.",
      say: "Look how high that head is! Brachiosaurus could reach leaves at the tops of trees." },
    { id: "not-dinosaurs", kind: "pair", group: "clues", x: 4080, name: "Not a dinosaur!", tag: "Flying & swimming reptiles",
      photo: "pteranodon", extra: "plesiosaur", keys: [["ptero", "Pteranodon on the ceiling"], ["plesio", "plesiosaur in the wall case"]],
      facts: ["Dinosaurs were land reptiles with hips that held their legs straight under their bodies.",
        "Pteranodon was a flying reptile called a pterosaur, not a dinosaur.",
        "Plesiosaurs were swimming reptiles, not dinosaurs.",
        "Kids Answers points out that flying and sea creatures were made on Day 5, and land animals like dinosaurs on Day 6."],
      sources: ["kids-what-dino"], clue: "Two reptiles in this corner are often mistaken for dinosaurs. One hangs from the ceiling. One swims in a wall case.",
      say: "Neither of those is a dinosaur! One flew, and one swam." },
    { id: "parasaurolophus", kind: "skeleton", group: "plant", x: 4580, name: "Parasaurolophus", sci: "Parasaurolophus walkeri", tag: "Found in Canada & USA",
      photo: "dino-parasaurolophus", keys: [["crest", "hollow crest"], ["beak", "duck-like beak"]],
      facts: ["About 9 m (30 ft) long and about 5,000 kg (5.5 tons).",
        "Its long crest was hollow. A tube ran from its nostrils up through the crest and back down.",
        "It had a duck-like beak and hundreds of teeth, with spare teeth ready to replace worn ones.",
        "It could walk on four legs or stand up on its two back legs."],
      sources: ["nhm-parasaurolophus"], clue: "A skull with a long tube-shaped crest sweeping backward.",
      say: "Parasaurolophus! Air could flow through the tube inside that crest." },
    { id: "pachycephalosaurus", kind: "skeleton", group: "plant", x: 5040, name: "Pachycephalosaurus", sci: "Pachycephalosaurus wyomingensis", tag: "Found in the USA & Canada",
      photo: "dino-pachycephalosaurus", keys: [["dome", "thick skull dome"]],
      facts: ["About 3 m (10 ft) long and about 450 kg (1,000 lb).",
        "A thick, bony dome topped its head, ringed with bumps and spikes.",
        "It walked on two legs and had a beak for cropping plants.",
        "Its fossils come from Montana, South Dakota, Wyoming, and Alberta."],
      sources: ["nhm-pachycephalosaurus"], clue: "A two-legged skeleton with a round, bony dome on its head.",
      say: "That dome of solid bone is Pachycephalosaurus's trademark!" },
    { id: "ankylosaurus", kind: "skeleton", group: "plant", x: 5520, name: "Ankylosaurus", sci: "Ankylosaurus magniventris", tag: "Found in the USA & Canada",
      photo: "ankylosaurus", extra: "dino-ankylosaurus-club", keys: [["armor", "armor plates"], ["club", "tail club"]],
      facts: ["About 8 m (26 ft) long and about 8,000 kg (9 tons).",
        "Bony plates covered its body like a suit of armor.",
        "A heavy bone club on the end of its tail could swing hard from side to side.",
        "It may have eaten about 60 kg (130 lb) of low plants a day, close to what an elephant eats."],
      sources: ["nhm-ankylosaurus"], clue: "A low, wide, armored skeleton. Check the end of its tail.",
      say: "Whoa, watch that tail club! Ankylosaurus was built like a tank." },
    { id: "spinosaurus", kind: "skeleton", group: "meat", x: 6060, name: "Spinosaurus", sci: "Spinosaurus aegyptiacus", tag: "Found in Egypt & Morocco",
      photo: "spinosaurus", keys: [["sail", "back spines"], ["snout", "long snout"]],
      facts: ["About 14 m (46 ft) long. No complete skeleton has been found, so that length is an estimate.",
        "Tall spines on its back held up a sail about 1.5 m (5 ft) high.",
        "Its narrow snout and smooth, cone-shaped teeth were good for catching fish.",
        "Its fossils were found in Egypt and Morocco."],
      sources: ["nhm-spinosaurus"], clue: "Very tall spines stick up from this one's back like a fence.",
      say: "Spinosaurus! That narrow snout was made for snatching fish." },
    { id: "tyrannosaurus", kind: "skeleton", group: "meat", x: 6700, name: "Tyrannosaurus rex", sci: "Tyrannosaurus rex", tag: "Found in the USA & Canada",
      photo: "tyrannosaurus", extra: "dino-trex-tooth", keys: [["teeth", "giant teeth"], ["arms", "tiny arms"]],
      facts: ["About 12 m (40 ft) long and 3.5 to 4 m (12 to 13 ft) tall at the hips.",
        "It had about 60 saw-edged teeth. The biggest were up to about 20 cm (8 in) long.",
        "Its bite was the strongest of any known land animal, strong enough to crunch bone.",
        "Its arms were small but very muscular. Its fossils have been found in the USA and Canada."],
      sources: ["nhm-tyrannosaurus"], clue: "The star of the hall waits at the far end, past the Spinosaurus.",
      say: "The king himself! Tyrannosaurus had about 60 saw-edged teeth." }
  ];

  /* ---- photo gallery (old exhibit ids kept so published links still work) ---- */
  const gallery = [
    { id: "tyrannosaurus", ex: "tyrannosaurus" },
    { id: "triceratops", ex: "triceratops" },
    { id: "stegosaurus", ex: "stegosaurus" },
    { id: "brachiosaurus", ex: "brachiosaurus" },
    { id: "velociraptor", ex: "velociraptor" },
    { id: "ankylosaurus", ex: "ankylosaurus" },
    { id: "spinosaurus", ex: "spinosaurus" },
    { id: "allosaurus", ex: "allosaurus" },
    { id: "parasaurolophus", ex: "parasaurolophus" },
    { id: "pachycephalosaurus", ex: "pachycephalosaurus" },
    { id: "dinosaur-tracks", ex: "dinosaur-tracks" },
    { id: "not-dinosaurs", ex: "not-dinosaurs" },
    { id: "dinosaurs-bible", ex: "dinosaurs-bible" }
  ];

  window.DINO_TOUR = { groups, exhibits, gallery, extraSources: ["nhm-velociraptor"] };
}());
