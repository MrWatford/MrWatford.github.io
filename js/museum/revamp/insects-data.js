/* Insects & Arachnids wing data: the Backyard Bug Hunt animals, the photo
   gallery, and the extra photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 5, 2026).
   Where each animal hides in the yard is set in insects-bug-hunt.js. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "bug-monarch": ["Monarch butterfly", "An orange-and-black monarch butterfly with white-dotted wing edges resting on a purple passionflower", "Thomas Bresson", "https://commons.wikimedia.org/wiki/File:Danaus_plexippus_(7).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "bug-lady-beetle": ["Seven-spotted lady beetle", "A shiny red lady beetle with seven black spots crawling on a green plant", "Charles J. Sharp", "https://commons.wikimedia.org/wiki/File:Seven-spotted_lady_beetle_(Coccinella_septempunctata)_Prince%27s_Island.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bug-ant": ["Worker ant", "Close-up of a reddish-brown Formica worker ant standing on a light surface", "Alex Wild", "https://commons.wikimedia.org/wiki/File:Formica_integroides_worker_ant.jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "bug-grasshopper": ["Differential grasshopper", "A large olive-yellow differential grasshopper with a black herringbone pattern on its big back legs", "Juan Carlos Fonseca Mata", "https://commons.wikimedia.org/wiki/File:Chapul%C3%ADn_diferencial_-_Melanoplus_differentialis.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bug-dragonfly": ["Common green darner", "A common green darner dragonfly with a green thorax, blue abdomen, and four clear wings spread flat", "Eugene Zelenko", "https://commons.wikimedia.org/wiki/File:Anax_junius-Male-3.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bug-mantis": ["Carolina mantis", "A gray-brown Carolina mantis standing on a twig with its spiny front legs folded", "Kaldari", "https://commons.wikimedia.org/wiki/File:Stagmomantis_carolina_Kaldari_05_cropped.jpg", "Public domain", null],
    "bug-firefly": ["Eastern firefly", "A slim dark firefly with a pink-and-yellow shield behind its head, resting on a green leaf", "Celari817", "https://commons.wikimedia.org/wiki/File:Eastern_firefly_(Photinus_pyralis),_June_2025,_Virginia.jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"],
    "bug-luna-moth": ["Luna moth", "A pale green luna moth with long curving tails and small eyespots, resting on leaves", "Abigail Staffelbach", "https://commons.wikimedia.org/wiki/File:Luna_Moth_(Actias_luna)_on_foliage.jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "bug-cricket": ["Fall field cricket", "A shiny black fall field cricket with long antennae standing on the ground", "Ryan Hodnett", "https://commons.wikimedia.org/wiki/File:Fall_Field_Cricket_(Gryllus_pennsylvanicus)_-_Kitchener,_Ontario_2018-06-28.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bug-wolf-spider": ["Wolf spider with babies", "A brown wolf spider in dry grass, its back covered with a crowd of baby spiders", "PAvdK", "https://commons.wikimedia.org/wiki/File:Wolfspin_met_jongen.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "bug-pill-bug": ["Pill bug rolling up", "Four photos of a gray pill bug: rolled into a ball, then slowly uncurling until it walks on its legs", "Alvesgaspar", "https://commons.wikimedia.org/wiki/File:Woodlouse_poster.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "bug-centipede": ["House centipede", "A pale house centipede with many long striped legs and long antennae on a light surface", "Holger Krisp", "https://commons.wikimedia.org/wiki/File:Spinnenl%C3%A4ufer_Scutigera_coleoptrata.jpg", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "mdc-honeybee": ["Honeybee", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/honeybee"],
    "mdc-monarch": ["Monarch", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/monarch"],
    "usfs-monarch": ["Monarch Butterfly Biology", "USDA Forest Service", "https://www.fs.usda.gov/wildflowers/pollinators/Monarch_Butterfly/biology/index.shtml"],
    "mdc-lady-beetles": ["Lady Beetles (Ladybird Beetles; Ladybugs)", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/lady-beetles-ladybird-beetles-ladybugs"],
    "mdc-ants": ["Ants", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/ants"],
    "mdc-grasshoppers": ["Short-Horned Grasshoppers", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/short-horned-grasshoppers"],
    "mdc-dragonflies": ["Dragonflies", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/dragonflies"],
    "mdc-mantids": ["Mantids (Mantises)", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/mantids-mantises"],
    "mdc-garden-spider": ["Black-and-Yellow Garden Spider", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/black-yellow-garden-spider"],
    "uconn-fireflies": ["Fireflies", "UConn Extension Bug Week (University of Connecticut)", "https://bugs.uconn.edu/2021/07/30/fireflies/"],
    "mdc-luna-moth": ["Luna Moth", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/luna-moth"],
    "wsu-crickets": ["Why do crickets make sound?", "Ask Dr. Universe, Washington State University", "https://askdruniverse.wsu.edu/2023/06/01/crickets-make-sound/"],
    "mdc-wolf-spiders": ["Wolf Spiders", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/wolf-spiders"],
    "mdc-isopods": ["Pillbugs and Sowbugs (Land Isopods)", "Missouri Department of Conservation", "https://mdc.mo.gov/discover-nature/field-guide/pillbugs-sowbugs-land-isopods"],
    "uky-sowbugs": ["Sowbugs & Pillbugs", "University of Kentucky Entomology", "https://entomology.mgcafe.uky.edu/ef439"],
    "caes-centipede": ["House Centipede (Scutigera coleoptrata)", "The Connecticut Agricultural Experiment Station", "https://portal.ct.gov/-/media/caes/documents/publications/fact_sheets/entomology/house_centipede_scutigera.pdf"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- animal groups ---- */
  const groups = {
    insect: { name: "Insect", legs: "6 legs", color: "#3f7d20" },
    arachnid: { name: "Arachnid", legs: "8 legs", color: "#6a4c93" },
    crustacean: { name: "Crustacean", legs: "14 legs", color: "#3d6a8a" },
    centipede: { name: "Centipede", legs: "30 legs", color: "#9a5b21" }
  };

  /* ---- the animals in the Backyard Bug Hunt ---- */
  const bugs = [
    { id: "honey-bee", name: "Honey bee", sci: "Apis mellifera", group: "insect", when: "day", where: "flower bed", photo: "honey-bee",
      facts: ["Every worker bee in a hive is a female. Each colony has just one queen, and her main job is laying eggs.",
        "Workers carry pollen home in basket-like spots on their back legs.",
        "Back at the hive, bees turn flower nectar into honey.",
        "A worker's stinger is barbed, so she can only sting once."],
      sources: ["mdc-honeybee"], clue: "Wait quietly by the pink coneflowers in the daytime.",
      say: "A honey bee! As it visits flowers, it carries pollen from one flower to the next. That helps the plants make seeds." },
    { id: "monarch", name: "Monarch butterfly", sci: "Danaus plexippus", group: "insect", when: "day", where: "flower bed", photo: "bug-monarch",
      facts: ["Monarch caterpillars eat only milkweed. Milkweed makes monarchs taste bad or even poisonous to many predators.",
        "Their bright orange and black colors warn predators to stay away.",
        "In the fall, many monarchs fly to Mexico for the winter. That trip can be 2,000 to 3,000 miles!",
        "A monarch grows in four stages: egg, caterpillar, chrysalis, and adult."],
      sources: ["mdc-monarch", "usfs-monarch"], clue: "Wait quietly by the tall milkweed plants in the daytime.",
      say: "A monarch butterfly landed on the milkweed! Monarchs lay their eggs on milkweed, the only plant their caterpillars eat." },
    { id: "lady-beetle", name: "Lady beetle", sci: "family Coccinellidae", group: "insect", when: "day", where: "rose bush", photo: "bug-lady-beetle",
      facts: ["Lady beetles are beetles, not true bugs. That is why scientists like the name \"lady beetle\" better than \"ladybug.\"",
        "Most kinds eat aphids, tiny insects that suck the juice out of garden plants.",
        "Its hard, shell-like front wings are called elytra. They meet in a straight line down its back.",
        "Lady beetle larvae look like tiny, bristly lizards with six legs, and they eat aphids too."],
      sources: ["mdc-lady-beetles"], clue: "Rustle the leaves of the rose bush in the daytime.",
      say: "A lady beetle! Gardeners love them because they eat aphids that hurt plants." },
    { id: "ant", name: "Ant", sci: "family Formicidae", group: "insect", when: "both", where: "under a rock", photo: "bug-ant",
      facts: ["Ants have bent, elbow-shaped antennae and a skinny waist.",
        "Most ants you see are workers. The queen stays in the nest laying eggs.",
        "Ants \"talk\" mostly with smells. Workers lay scent trails and follow them home using their antennae.",
        "Many kinds dig tunnels underground, and some nest under rocks or in rotting wood."],
      sources: ["mdc-ants"], clue: "Flip over the big flat rock.",
      say: "Ants! You uncovered part of their nest. Look how busy the workers are!" },
    { id: "grasshopper", name: "Grasshopper", sci: "family Acrididae", group: "insect", when: "day", where: "tall grass", photo: "bug-grasshopper",
      facts: ["Its big back legs are built for jumping.",
        "Short-horned grasshoppers have antennae shorter than half their body.",
        "Almost all grasshoppers eat leaves.",
        "Most are green, tan, or brown, so they blend in. Some have bright wings that only show when they fly."],
      sources: ["mdc-grasshoppers"], clue: "Rustle the tall grass in the daytime.",
      say: "A grasshopper! Look at those huge back legs. They work like springs." },
    { id: "dragonfly", name: "Dragonfly", sci: "Anax junius (common green darner)", group: "insect", when: "day", where: "pond edge", photo: "bug-dragonfly",
      facts: ["Its huge eyes cover almost its whole head.",
        "It catches flying insects like mosquitoes in midair, holding its legs like a little basket.",
        "Young dragonflies (nymphs) live underwater and grab food with jaws that shoot forward.",
        "Dragonflies cannot sting."],
      sources: ["mdc-dragonflies"], clue: "Wait quietly by the cattails at the pond in the daytime.",
      say: "A dragonfly! It's one of the best fliers in the insect world, and it eats mosquitoes." },
    { id: "mantis", name: "Praying mantis", sci: "Stagmomantis carolina (Carolina mantis)", group: "insect", when: "day", where: "oak tree twig", photo: "bug-mantis",
      facts: ["Its spiny front legs are built for grabbing prey.",
        "It is an ambush hunter. It waits perfectly still, then strikes fast.",
        "A mantis can swivel its triangle-shaped head to look around.",
        "Females lay eggs inside a tough, foamy case that protects them all winter."],
      sources: ["mdc-mantids"], clue: "Watch the low leafy twig on the oak tree, and hold very still.",
      say: "A praying mantis! Its green and brown colors help it blend in with the leaves while it waits for prey." },
    { id: "firefly", name: "Firefly", sci: "Photinus pyralis (big dipper firefly)", group: "insect", when: "night", where: "over the lawn at night", photo: "bug-firefly",
      facts: ["Fireflies are beetles, not flies.",
        "They make light with chemicals inside their bodies. The light is cool, not hot.",
        "They flash mostly to find mates. Male big dipper fireflies swoop up in a J shape as they flash.",
        "Firefly larvae glow too. They hunt snails, earthworms, and other insects."],
      sources: ["uconn-fireflies"], clue: "At night, follow a blinking light over the lawn or the pond.",
      say: "A firefly! That glow is cold light made inside its body. Amazing design!" },
    { id: "luna-moth", name: "Luna moth", sci: "Actias luna", group: "insect", when: "night", where: "porch light", photo: "bug-luna-moth",
      facts: ["Its wings are about 3 to 4¼ inches across, with long tails and an eyespot on each wing.",
        "Adult luna moths don't eat at all. They live only about a week.",
        "Males find females at night by smelling with their big, feathery antennae.",
        "Its caterpillars eat the leaves of trees like walnut, hickory, and sweet gum."],
      sources: ["mdc-luna-moth"], clue: "At night, turn on the porch light and wait.",
      say: "A luna moth came to the porch light! Look at those long tails and feathery antennae." },
    { id: "cricket", name: "Field cricket", sci: "Gryllus pennsylvanicus (fall field cricket)", group: "insect", when: "night", where: "tall grass at night", photo: "bug-cricket",
      facts: ["Only adult males chirp.",
        "A cricket chirps by rubbing a bumpy ridge on one wing against the edge of the other wing, not with its legs.",
        "Its ears are on its front legs!",
        "Males sing to attract a mate and to warn other males away."],
      sources: ["wsu-crickets"], clue: "At night, creep slowly toward the chirping in the tall grass.",
      say: "A field cricket! That chirp comes from its wings rubbing together." },
    { id: "garden-spider", name: "Garden spider", sci: "Argiope aurantia", group: "arachnid", when: "both", where: "web by the rose bush", photo: "garden-spider",
      facts: ["Females build round webs about 2 feet across, with a zigzag band of silk down the middle.",
        "It rests head-down in the center of its web.",
        "When something bothers it, the spider shakes its web. That makes it harder for a predator to aim at.",
        "It catches mostly insects, such as grasshoppers, and wraps them in silk."],
      sources: ["mdc-garden-spider", "nps-everglades-bugs"], clue: "Look closely at the big web next to the rose bush, and move slowly.",
      say: "A garden spider! Count the legs: eight, not six. Spiders are arachnids, not insects." },
    { id: "wolf-spider", name: "Wolf spider", sci: "family Lycosidae", group: "arachnid", when: "night", where: "lawn by the oak tree", photo: "bug-wolf-spider",
      facts: ["Wolf spiders don't build webs to catch food. They chase down their prey.",
        "At night, a flashlight held beside your head makes their eyes shine back, like a cat's eyes.",
        "A mother carries her egg sac on the back end of her body. After the babies hatch, they ride on her back for up to two weeks or more.",
        "It has eight eyes: a row of four small eyes below four bigger ones."],
      sources: ["mdc-wolf-spiders"], clue: "At night, sweep the flashlight over the ground near the oak tree.",
      say: "A wolf spider, and she's carrying babies on her back! Those shiny eyes gave her away." },
    { id: "pill-bug", name: "Pill bug", sci: "Armadillidium vulgare", group: "crustacean", when: "both", where: "under the log", photo: "bug-pill-bug",
      facts: ["A pill bug is not an insect. It is a crustacean, related to crabs, crayfish, and shrimp.",
        "It breathes with gills that must stay damp. That's why it hides under logs and rocks.",
        "It has 7 pairs of legs: 14 in all.",
        "It can roll into a ball to protect itself and hold in water.",
        "It eats dead leaves, rotting wood, and fungi."],
      sources: ["mdc-isopods", "uky-sowbugs"], clue: "Roll the old log over.",
      say: "A pill bug! Even though people call it a bug, it's really a crustacean, like a tiny land shrimp." },
    { id: "centipede", name: "House centipede", sci: "Scutigera coleoptrata", group: "centipede", when: "both", where: "under the log", photo: "bug-centipede",
      facts: ["A centipede has one pair of legs on each body segment. The house centipede has 15 pairs: 30 legs.",
        "Its long antennae look like its legs, so a predator can't easily tell which end is the front.",
        "A pair of pincer-like legs under its mouth can inject venom into its prey.",
        "It hunts insects, spiders, and other small animals at night, and it runs very fast."],
      sources: ["caes-centipede", "nps-everglades-bugs"], clue: "Look under the old log, then move very slowly. It is fast!",
      say: "A house centipede! Thirty legs, but it's not an insect. Centipedes have one pair of legs on every body segment." }
  ];

  /* ---- photo gallery (old exhibit ids are kept so lobby links still work) ---- */
  const gallery = [
    { id: "insect-body", bug: "lady-beetle" },
    { id: "honeybee-features", bug: "honey-bee" },
    { id: "spider-body", bug: "garden-spider" },
    { id: "monarch-exhibit", bug: "monarch" },
    { id: "firefly-exhibit", bug: "firefly" },
    { id: "luna-moth-exhibit", bug: "luna-moth" },
    { id: "mantis-exhibit", bug: "mantis" },
    { id: "dragonfly-exhibit", bug: "dragonfly" },
    { id: "grasshopper-exhibit", bug: "grasshopper" },
    { id: "cricket-exhibit", bug: "cricket" },
    { id: "ant-exhibit", bug: "ant" },
    { id: "wolf-spider-exhibit", bug: "wolf-spider" },
    { id: "pill-bug-exhibit", bug: "pill-bug" },
    { id: "centipede-exhibit", bug: "centipede" }
  ];

  window.BUG_HUNT = { bugs, groups, gallery, extraSources: ["nps-everglades-bugs"] };
}());
