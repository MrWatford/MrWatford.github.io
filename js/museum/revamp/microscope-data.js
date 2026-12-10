/* Microscope Lab wing data: the slides in the Microscope Workbench, the hidden
   finds on each slide, the photo gallery, and the photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 6, 2026).
   The micrographs are real photographs. Where each find sits on a slide is given as a
   fraction of the photo's width (x) and height (y). */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- photos. file paths are relative to images/science/museum/photos/ ---- */
  const BYSA3 = ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"];
  const BYSA4 = ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"];
  const BY4 = ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"];
  const BY2 = ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"];
  const CC0 = ["CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"];
  const PD = ["Public domain", null];
  const C = "https://commons.wikimedia.org/wiki/File:";
  const photos = {
    "micro-scope": ["micro-scope.jpg", "Compound light microscope", "A white compound microscope with numbered parts: eyepieces, nosepiece, objectives, focus knobs, stage, light, and condenser", "GcG", C + "Optical_microscope_nikon_alphaphot.jpg", PD],
    "micro-onion-40": ["../extension/onion-40.jpg", "Onion bulb epidermis at 40×", "Long blue-stained onion skin cells with dark lines where neighboring cell walls meet", "loganrickert (OpenFlexure)", C + "Onion_Epidermis_Cells_W.M._40x_-_104.jpg", BY2],
    "micro-onion-100": ["../extension/onion-100.jpg", "Onion scale crystals at 100×", "Rows of brownish onion scale cells, many holding a small bright crystal", "Agong1", C + "Prismatic_crystals_in_onion_scale.jpg", CC0],
    "micro-onion-400": ["../extension/onion-400.jpg", "Onion root tip at 400×", "Boxy green-walled onion root tip cells with purple nuclei; a few cells show tangled chromosomes", "Berkshire Community College Bioscience Image Library", C + "Mitotic_Stages_in_Apical_Meristem_of_Allium_Root_Tip_(23581049708).jpg", CC0],
    "micro-onion-skin": ["../specimens/slide-onion.jpg", "Unstained onion skin", "Clear, unstained onion skin cells in a round microscope view, with a black eyepiece pointer", "SaraKasa", C + "Onion_epidermis.jpg", BY4],
    "micro-elodea": ["../specimens/slide-leaf.jpg", "Elodea leaf cells", "Rows of box-shaped Elodea leaf cells packed with small green chloroplasts", "Juan Carlos Fonseca Mata", C + "Chloroplasts_-_Microscopic_view_of_Elodea_canadensis.jpg", BYSA4],
    "micro-pollen": ["../specimens/slide-pollen.jpg", "Pollen grains", "Two round, bumpy pollen grains, one orange and one yellow, in a bright microscope field", "Elatadi", C + "Flower_pollen_02.jpg", BYSA4],
    "micro-hair": ["../specimens/slide-hair.jpg", "Human hair", "A single human hair stretched straight across an orange-lit microscope field", "Чуликова", C + "%D0%A7%D0%B5%D0%BB%D0%BE%D0%B2%D0%B5%D1%87%D0%B5%D1%81%D0%BA%D0%B8%D0%B9_%D0%B2%D0%BE%D0%BB%D0%BE%D1%81_%D0%BF%D0%BE%D0%B4_%D0%BC%D0%B8%D0%BA%D1%80%D0%BE%D1%81%D0%BA%D0%BE%D0%BF%D0%BE%D0%BC.jpg", BY4],
    "micro-bee-wing": ["../specimens/slide-wing.jpg", "Honey bee wing", "A honey bee wing up close: thick orange veins and a clear membrane covered in tiny white hairs", "Josef Reischig", C + "Insect_wing_(250_06)_Honeybee_(Apis_mellifera)_wing.jpg", BYSA3],
    "micro-pond": ["../specimens/slide-pond.jpg", "Pond water with a paramecium", "A drop of pond water with brown bits of debris and one green, slipper-shaped paramecium", "Cucumberkvp", C + "Paramecium_Bursaria.jpg", PD],
    "micro-amoeba": ["micro-amoeba.jpg", "Amoeba", "A long, gray, grainy amoeba stretching out across a smooth background", "SmallRex", C + "Amoeba_proteus_locomotive_form.jpg", BYSA4],
    "micro-rotifer": ["micro-rotifer.jpg", "Rotifer", "A see-through rotifer glowing blue on a black background, with a red-orange gut and a ciliated crown", "Frank Fox (mikro-foto.de)", C + "Mikrofoto.de-Raedertier-14.jpg", ["CC BY-SA 3.0 DE", "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en"]],
    "micro-volvox": ["micro-volvox.jpg", "Volvox colony", "A clear green ball dotted with hundreds of tiny cells, with darker green daughter balls inside", "Matthew Herron", C + "Volvox_aureus.jpg", BYSA4],
    "micro-salt": ["../specimens/slide-salt.jpg", "Table salt crystals", "Chunky, clear and white salt grains in a round microscope view", "Gustamons", C + "Table_salt_under_a_microscope.jpg", CC0],
    "micro-sugar": ["../specimens/slide-sugar.jpg", "Sugar crystals", "Clear, box-shaped sugar crystals with slanted ends in a round microscope view", "Gustamons", C + "Sugar_crystals_under_a_microscope_1.jpg", CC0]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: p[0], name: p[1], alt: p[2], author: p[3], source: p[4], license: p[5][0], licenseUrl: p[5][1], changes: "resized" };
  });

  /* ---- sources ---- */
  const sources = {
    "isu-microscopes": ["Microscopes", "Idaho State University Biology", "https://www.isu.edu/biology/biolab/instructor-training/technology/microscopes/"],
    "hacc-microscopes": ["Microscopes (General Biology Lab Manual)", "Harrisburg Area Community College, via LibreTexts", "https://bio.libretexts.org/Courses/Harrisburg_Area_Community_College/BIOL_101:_General_Biology_l_-_Laboratory_Manual/01:_Labs/1.02:_Microscopes"],
    "fsu-anatomy": ["Anatomy of the Microscope", "Molecular Expressions, Florida State University", "https://micro.magnet.fsu.edu/primer/anatomy/anatomy.html"],
    "fsu-pond": ["Pond Life Digital Video Gallery", "Molecular Expressions, Florida State University", "https://micro.magnet.fsu.edu/moviegallery/pondscum.html"],
    "fsu-paramecium": ["Pond Life: Paramecium", "Molecular Expressions, Florida State University", "https://micro.magnet.fsu.edu/moviegallery/pondscum/protozoa/paramecium/index.html"],
    "fsu-amoeba": ["Pond Life: Amoeba", "Molecular Expressions, Florida State University", "https://micro.magnet.fsu.edu/moviegallery/pondscum/protozoa/amoeba/index.html"],
    "fsu-volvox": ["Pond Life: Volvox", "Molecular Expressions, Florida State University", "https://micro.magnet.fsu.edu/moviegallery/pondscum/protozoa/volvox/index.html"],
    "evident-rotifers": ["Rotifers: An Introduction to the Microscopic World of Wheel Animals", "Evident Scientific", "https://evidentscientific.com/en/insights/rotifers-an-introduction-to-the-microscopic-world-of-wheel-animals"],
    "aab-cell-parts": ["Cell Parts", "Ask A Biologist, Arizona State University", "https://askabiologist.asu.edu/cell-parts"],
    "aab-chloroplasts": ["Chlorophyll and Chloroplasts", "Ask A Biologist, Arizona State University", "https://askabiologist.asu.edu/chlorophyll-and-chloroplasts"],
    "ua-root-tips": ["Online Onion Root Tips", "The Biology Project, University of Arizona", "https://biology.arizona.edu/cell_bio/activities/cell_cycle/cell_cycle.html"],
    "usfs-pollination": ["What is Pollination?", "USDA Forest Service", "https://www.fs.usda.gov/wildflowers/pollinators/What_is_Pollination/"],
    "peerj-hair": ["The structure of people's hair", "PeerJ, via PubMed Central (NIH)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4201279/"],
    "ncsu-hymenoptera": ["Hymenoptera", "General Entomology, NC State University", "https://genent.cals.ncsu.edu/insect-identification/hymenoptera/"],
    "ash-blood": ["Blood Basics", "American Society of Hematology", "https://www.hematology.org/education/patients/blood-basics"],
    "umn-halite": ["Halite", "Common Minerals, University of Minnesota", "https://commonminerals.esci.umn.edu/minerals-g-m/halite"],
    "sugar-crystals": ["The Sweet Science of Sugar Crystals", "The Sugar Association", "https://www.sugar.org/blog/the-sweet-science-of-sugar-crystals/"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- shared fact sets (used by the notebook and the gallery) ---- */
  const F = {
    scope: ["A compound microscope uses two lenses: the objective near the slide makes a magnified image, and the eyepiece magnifies it again.",
      "Total magnification is the objective times the eyepiece. With a 10× eyepiece, the 4×, 10×, and 40× objectives give 40×, 100×, and 400×.",
      "The image is upside down and backward. Push the slide left, and the view seems to move right.",
      "Use the coarse focus knob only at low power. At high power, use only the fine focus knob, so the lens never hits the slide.",
      "The iris diaphragm under the stage controls how much light comes up through the slide. Closing it dims the light and raises the contrast."],
    onionSkin: ["Every plant cell is wrapped in a cell wall that protects and supports it. In land plants the wall is mostly cellulose.",
      "The lines you see are the walls of neighboring cells pressed together, like bricks in a wall.",
      "Plant cells have a big space in the middle, the vacuole, that holds water and stores sugars and other materials."],
    onionCrystals: ["This view was recorded at 100×: a 10× objective with a 10× eyepiece.",
      "The bright, many-sided specks are crystals sitting inside cells of an onion's dry outer scale, as the photographer describes them.",
      "Switching to a stronger objective shows a smaller part of the slide, but the details look bigger."],
    rootTip: ["A root tip keeps growing, so at any moment some of its cells are in the middle of dividing.",
      "The slice is stained so the chromosomes inside dividing cells show up.",
      "The nucleus is the cell's control center. It holds the cell's DNA.",
      "This view was recorded at 400×: a 40× objective with a 10× eyepiece."],
    elodea: ["Chloroplasts are tiny parts of plant cells that turn light energy into sugar the plant can use.",
      "Chlorophyll inside chloroplasts reflects green light. That is why leaves look green.",
      "Animal cells, including yours, have no chloroplasts.",
      "Each green-filled box is one cell, edged by its cell wall."],
    pollen: ["Pollen grains carry the male material a flower needs to make seeds.",
      "Seeds form only when pollen reaches a flower of the same kind of plant.",
      "Wind, bees, butterflies, birds, and bats carry pollen from flower to flower.",
      "On a flower's sticky stigma, a pollen grain can grow a tiny tube down toward the seed-to-be."],
    hair: ["The outside of a hair, the cuticle, is made of flat cells that overlap like scales.",
      "Most of a hair is the cortex: long, thin cells packed with keratin, a tough protein.",
      "Adult scalp hairs are about 20 to 180 micrometers wide. A micrometer is one thousandth of a millimeter.",
      "Some hairs have a loose, jumbled core called the medulla."],
    wing: ["Bees and wasps have two pairs of thin, see-through wings.",
      "A row of tiny hooks called hamuli on the hind wing grabs the front wing, so the two wings flap together as one.",
      "The scale bar in the corner of this photo is just 0.1 mm long."],
    paramecium: ["A paramecium is a slipper-shaped, single-celled living thing that is common in freshwater ponds.",
      "Its whole outside is covered with beating cilia. They ripple like tiny oars and push it through the water.",
      "It sweeps smaller living things into a funnel-shaped groove to eat them.",
      "When many paramecia crowd together, they bump into each other and bounce off like bumper cars."],
    amoeba: ["An amoeba moves by flowing. It pushes out \"false feet\" called pseudopodia and pulls itself along.",
      "Its jelly-like cytoplasm streams through its body as it moves.",
      "It eats by flowing around a bit of food and swallowing it whole. Scientists call this phagocytosis.",
      "Many kinds live freely in ponds, but a few kinds cause disease."],
    rotifer: ["Rotifers are tiny animals made of about 1,000 cells. Most are only 0.1 to 0.5 mm long.",
      "Beating cilia on the head look like spinning wheels, so people call rotifers \"wheel animals.\"",
      "The crown of cilia pulls water and food toward the mouth, and tiny jaws grind the food.",
      "Many rotifers hold on with a sticky foot, then let go and move to a new spot.",
      "Antoni van Leeuwenhoek described rotifers back in the 1600s."],
    volvox: ["A Volvox colony is a hollow ball of 500 to 60,000 cells set in a jelly-like wall.",
      "Each cell has two whip-like flagella.",
      "Smaller daughter colonies grow inside the big ball.",
      "Botanists call Volvox a green alga."],
    blood: ["Red blood cells are disks with a dip in the middle on both sides.",
      "They carry oxygen with a protein called hemoglobin, and they have no nucleus.",
      "White blood cells fight infection. They make up only about 1% of your blood.",
      "A red blood cell lasts about 120 days.",
      "Platelets are small cell pieces that help blood clot."],
    salt: ["Table salt is the mineral halite, also called sodium chloride.",
      "Halite splits along three directions at right angles, so salt grains tend to be tiny cubes.",
      "Halite is soft, only 2.5 on the Mohs hardness scale, and it dissolves easily in water."],
    sugar: ["Table sugar is sucrose, made of glucose and fructose joined together.",
      "Sugar crystals look like boxes that lean to one side, not cubes like salt.",
      "Most sugar comes from sugar beets and sugarcane.",
      "Sugar crystals form as water evaporates from a very sugary syrup."]
  };

  /* ---- the slides in the slide box ----
     note: the slideNotes id written for the Dig Kit collection (dig-workshop.js labels)
     f0: where this slide is in sharp focus (0 to 1 on the focus track)
     finds: power 0 = 4×, 1 = 10×, 2 = 40×. spots are [x, y] fractions of the photo,
     "anywhere" means any part of the slide works. */
  const slides = [
    { id: "onion", name: "Onion skin", label: "#3e7cc4", photo: "micro-onion-40", notes: ["onion", "onion-40"], f0: 0.47,
      finds: [
        { id: "onion-rows", name: "Rows of onion cells", power: 0, anywhere: true, facts: F.onionSkin, sources: ["aab-cell-parts"],
          clue: "Any spot on the onion skin works. Use the 4× objective and focus.",
          say: "Look at all those cells lined up like bricks! Each long box is one onion cell." },
        { id: "onion-wall", name: "Where cell walls meet", power: 1, spots: [[0.47, 0.39], [0.30, 0.66], [0.85, 0.20]], facts: F.onionSkin, sources: ["aab-cell-parts"],
          clue: "At 10×, put the pointer where three dark cell walls come together.",
          say: "Right where the walls meet! Every plant cell builds a wall around itself." }
      ] },
    { id: "onion-100", name: "Onion crystals", label: "#a0662a", photo: "micro-onion-100", notes: ["onion-100"], f0: 0.52,
      finds: [
        { id: "onion-crystal", name: "A bright crystal", power: 1, spots: [[0.33, 0.30], [0.50, 0.16], [0.64, 0.36], [0.92, 0.23], [0.27, 0.86]], facts: F.onionCrystals, sources: ["isu-microscopes", "hacc-microscopes"],
          clue: "At 10× or 40×, center one of the small, shiny, many-sided specks.",
          say: "See how it sparkles? That's a crystal tucked inside an onion scale cell." }
      ] },
    { id: "onion-400", name: "Onion root tip", label: "#8e3e9a", photo: "micro-onion-400", notes: ["onion-400"], f0: 0.5,
      finds: [
        { id: "root-nucleus", name: "A cell nucleus", power: 2, spots: [[0.326, 0.284], [0.22, 0.51], [0.47, 0.14], [0.70, 0.86], [0.12, 0.78]], facts: F.rootTip, sources: ["aab-cell-parts", "ua-root-tips"],
          clue: "Switch to 40× and center one round purple blob inside a cell.",
          say: "That purple ball is the nucleus, the cell's control center. It holds the cell's DNA." },
        { id: "root-dividing", name: "A dividing cell", power: 2, spots: [[0.496, 0.372], [0.596, 0.443]], facts: F.rootTip, sources: ["ua-root-tips"],
          clue: "Hunt near the middle of the slide at 40× for a cell whose purple center looks tangled and stringy instead of round.",
          say: "Wow, you caught a cell in the middle of dividing! Those tangled strands are chromosomes." }
      ] },
    { id: "leaf", name: "Elodea leaf", label: "#3f9a3a", photo: "micro-elodea", notes: ["leaf"], f0: 0.44,
      finds: [
        { id: "leaf-cells", name: "Leaf cells in a row", power: 1, anywhere: true, facts: F.elodea, sources: ["aab-cell-parts"],
          clue: "At 10×, focus anywhere on the leaf.",
          say: "Neat rows of boxes, each one a living leaf cell." },
        { id: "leaf-chloroplasts", name: "Chloroplasts", power: 2, spots: [[0.32, 0.17], [0.62, 0.42], [0.45, 0.73], [0.82, 0.62], [0.12, 0.40]], facts: F.elodea, sources: ["aab-chloroplasts", "aab-cell-parts"],
          clue: "At 40×, center a clump of the little green dots inside a cell.",
          say: "Those green dots are chloroplasts. They turn sunlight into food for the plant!" }
      ] },
    { id: "pollen", name: "Pollen", label: "#e0a419", photo: "micro-pollen", notes: ["pollen"], f0: 0.55,
      finds: [
        { id: "pollen-grain", name: "A whole pollen grain", power: 1, spots: [[0.47, 0.64], [0.35, 0.26]], facts: F.pollen, sources: ["usfs-pollination"],
          clue: "At 10×, center one of the two big round grains.",
          say: "A pollen grain! Flowers need pollen like this to make seeds." },
        { id: "pollen-bumps", name: "Bumpy pollen surface", power: 2, spots: [[0.47, 0.64], [0.40, 0.60], [0.54, 0.68], [0.33, 0.25]], facts: F.pollen, sources: ["usfs-pollination"],
          clue: "Zoom in to 40× right on top of a pollen grain.",
          say: "Look at all those bumps covering its surface! Up close, a pollen grain isn't smooth at all." }
      ] },
    { id: "hair", name: "Human hair", label: "#6b4a2e", photo: "micro-hair", notes: ["hair"], f0: 0.49,
      finds: [
        { id: "hair-shaft", name: "The hair shaft", power: 1, spots: [[0.15, 0.6], [0.35, 0.6], [0.55, 0.6], [0.75, 0.6], [0.9, 0.6]], facts: F.hair, sources: ["peerj-hair"],
          clue: "Move the slide until the long dark line runs through the pointer at 10×.",
          say: "One single hair. Most of it is the cortex, packed with a tough protein called keratin." },
        { id: "hair-edge", name: "Hair at 400×", power: 2, spots: [[0.2, 0.6], [0.4, 0.6], [0.6, 0.6], [0.8, 0.6]], facts: F.hair, sources: ["peerj-hair"],
          clue: "Stay on the hair and switch to 40×. Use only the fine knob!",
          say: "At 400× the hair looks like a thick rope. Its outer cuticle is made of overlapping scales." }
      ] },
    { id: "wing", name: "Honey bee wing", label: "#c28a10", photo: "micro-bee-wing", notes: ["wing"], f0: 0.53,
      finds: [
        { id: "wing-vein", name: "Wing veins", power: 1, spots: [[0.70, 0.41], [0.35, 0.62], [0.55, 0.70]], facts: F.wing, sources: ["ncsu-hymenoptera"],
          clue: "At 10×, center the thick orange line or the place where two lines split.",
          say: "Those orange lines are wing veins. They run all through the thin wing." },
        { id: "wing-hairs", name: "Tiny wing hairs", power: 2, spots: [[0.2, 0.22], [0.8, 0.75], [0.62, 0.12], [0.12, 0.4]], facts: F.wing, sources: ["ncsu-hymenoptera"],
          clue: "Zoom to 40× on the clear part of the wing, away from the veins.",
          say: "Look, the clear part of the wing is covered in tiny hairs!" }
      ] },
    { id: "pond", name: "Pond water", label: "#2a8f8a", photo: "micro-pond", notes: ["pond"], f0: 0.46, pond: true,
      finds: [
        { id: "paramecium", name: "Paramecium", power: 1, swimmer: "paramecium", spots: [[0.506, 0.787]], photo: "micro-pond", facts: F.paramecium, sources: ["fsu-pond", "fsu-paramecium"],
          clue: "A fast, slipper-shaped swimmer. Chase it at 10× and keep it under the pointer.",
          say: "Got the paramecium! Thousands of tiny cilia row it along like oars." },
        { id: "amoeba", name: "Amoeba", power: 1, swimmer: "amoeba", photo: "micro-amoeba", facts: F.amoeba, sources: ["fsu-pond", "fsu-amoeba"],
          clue: "A slow, blobby shape-shifter. It creeps along, so it's easy to center once you find it.",
          say: "An amoeba! It moves by flowing, pushing out false feet called pseudopodia." },
        { id: "rotifer", name: "Rotifer", power: 1, swimmer: "rotifer", photo: "micro-rotifer", facts: F.rotifer, sources: ["evident-rotifers", "fsu-pond"],
          clue: "Look for a creature with two spinning wheels on its head. It holds still, then suddenly jumps away.",
          say: "A rotifer! Those wheels are really rings of beating cilia. It's a tiny animal with about 1,000 cells." },
        { id: "volvox", name: "Volvox", power: 1, swimmer: "volvox", photo: "micro-volvox", facts: F.volvox, sources: ["fsu-pond", "fsu-volvox"],
          clue: "A rolling green ball with smaller balls inside it.",
          say: "Volvox! A whole ball of cells drifting along together, with daughter colonies inside." }
      ] },
    { id: "blood", name: "Blood film", label: "#c0392b", photo: "blood-cells", notes: ["blood"], f0: 0.5,
      finds: [
        { id: "blood-red", name: "Red blood cells", power: 2, anywhere: true, facts: F.blood, sources: ["ash-blood"],
          clue: "At 40×, focus anywhere on the pink cells.",
          say: "Red blood cells! Each pink disk carries oxygen around your body." },
        { id: "blood-white", name: "A white blood cell", power: 2, spots: [[0.374, 0.5], [0.41, 0.867], [0.854, 0.875]], facts: F.blood, sources: ["ash-blood"],
          clue: "At 40×, find one of the rare cells with a dark purple, lumpy center.",
          say: "A white blood cell! There are very few of them, but they fight germs." }
      ] },
    { id: "salt", name: "Table salt", label: "#7f8c99", photo: "micro-salt", notes: ["salt"], f0: 0.43,
      finds: [
        { id: "salt-crystal", name: "Salt grains", power: 0, spots: [[0.42, 0.2], [0.36, 0.6], [0.64, 0.55]], facts: F.salt, sources: ["umn-halite"],
          clue: "Salt grains are big. Use the 4× objective and center a chunky grain.",
          say: "Salt grains! Salt likes to break into little cubes." }
      ] },
    { id: "sugar", name: "Table sugar", label: "#d07fa8", photo: "micro-sugar", notes: ["sugar"], f0: 0.56,
      finds: [
        { id: "sugar-crystal", name: "A sugar crystal", power: 1, spots: [[0.405, 0.51], [0.61, 0.36], [0.6, 0.18], [0.3, 0.27]], facts: F.sugar, sources: ["sugar-crystals"],
          clue: "At 10×, center one clear box-shaped crystal.",
          say: "A sugar crystal. See how it leans like a tipped-over box? Salt makes cubes instead." }
      ] }
  ];

  /* ---- gallery cards. The first three fill the "recorded views" strip. ---- */
  const reference = [
    { id: "cell-walls", title: "Onion skin cell walls · 40×", tag: "Recorded at 40×", photo: "micro-onion-40", facts: F.onionSkin, sources: ["aab-cell-parts"] },
    { id: "onion-crystals", title: "Onion scale crystals · 100×", tag: "Recorded at 100×", photo: "micro-onion-100", facts: F.onionCrystals, sources: ["isu-microscopes", "hacc-microscopes"] },
    { id: "onion-root-tip", title: "Onion root tip · 400×", tag: "Recorded at 400×", photo: "micro-onion-400", facts: F.rootTip, sources: ["ua-root-tips", "aab-cell-parts"] }
  ];
  const gallery = [
    { id: "slide-optics", title: "The compound microscope", tag: "Tools", photo: "micro-scope", facts: F.scope, sources: ["isu-microscopes", "hacc-microscopes", "fsu-anatomy"] },
    { id: "onion-skin", title: "Onion skin", tag: "Plant cells", photo: "micro-onion-skin", facts: F.onionSkin, sources: ["aab-cell-parts"] },
    { id: "elodea-leaf", title: "Elodea leaf", sci: "Elodea canadensis", tag: "Plant cells", photo: "micro-elodea", facts: F.elodea, sources: ["aab-chloroplasts", "aab-cell-parts"] },
    { id: "pollen", title: "Pollen grains", tag: "Plant parts", photo: "micro-pollen", facts: F.pollen, sources: ["usfs-pollination"] },
    { id: "paramecium", title: "Paramecium", sci: "Paramecium bursaria", tag: "Pond life", photo: "micro-pond", facts: F.paramecium, sources: ["fsu-pond", "fsu-paramecium"] },
    { id: "amoeba", title: "Amoeba", sci: "Amoeba proteus", tag: "Pond life", photo: "micro-amoeba", facts: F.amoeba, sources: ["fsu-pond", "fsu-amoeba"] },
    { id: "rotifer", title: "Rotifer", sci: "phylum Rotifera", tag: "Pond life", photo: "micro-rotifer", facts: F.rotifer, sources: ["evident-rotifers", "fsu-pond"] },
    { id: "volvox", title: "Volvox", sci: "Volvox aureus", tag: "Pond life", photo: "micro-volvox", facts: F.volvox, sources: ["fsu-pond", "fsu-volvox"] },
    { id: "blood-cells", title: "Blood cells", tag: "Human body", photo: "blood-cells", facts: F.blood, sources: ["ash-blood"] },
    { id: "human-hair", title: "Human hair", tag: "Human body", photo: "micro-hair", facts: F.hair, sources: ["peerj-hair"] },
    { id: "bee-wing", title: "Honey bee wing", sci: "Apis mellifera", tag: "Insects", photo: "micro-bee-wing", facts: F.wing, sources: ["ncsu-hymenoptera"] },
    { id: "salt-crystals", title: "Table salt crystals", tag: "Crystals", photo: "micro-salt", facts: F.salt, sources: ["umn-halite"] },
    { id: "sugar-crystals", title: "Sugar crystals", tag: "Crystals", photo: "micro-sugar", facts: F.sugar, sources: ["sugar-crystals"] }
  ];
  const tagColors = { "Tools": "#35777d", "Plant cells": "#3f7d20", "Plant parts": "#b07a12", "Pond life": "#1f7f8a",
    "Human body": "#b03a2e", "Insects": "#8a5a00", "Crystals": "#5b6b7a", "Recorded at 40×": "#3e7cc4", "Recorded at 100×": "#a0662a", "Recorded at 400×": "#8e3e9a" };

  window.MICROSCOPE_LAB = { slides, facts: F, reference, gallery, tagColors };
}());
