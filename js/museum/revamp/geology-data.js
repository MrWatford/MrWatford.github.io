/* Geology & Earth Science wing data: the Rock Detective Lab samples, the
   test results, the Rock Cycle Machine rocks, the photo gallery, and the
   extra photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 5, 2026).
   Creation rule: no ages for rocks or layers, and no long-timescale wording.
   Processes (cooling, pressure, erosion) are described without timescales. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (real photographs from Wikimedia Commons) ---- */
  const photos = {
    "geo-quartz": ["Quartz crystals", "A cluster of clear, six-sided quartz crystals with pointed tips on a black background", "JJ Harrison", "https://commons.wikimedia.org/wiki/File:Quartz,_Tibet.jpg", "CC BY-SA 2.5", "https://creativecommons.org/licenses/by-sa/2.5"],
    "geo-talc": ["Talc", "A pale green piece of talc with pearly, flaky layers, held between two fingers", "John Krygier", "https://commons.wikimedia.org/wiki/File:Talc-386100.jpg", "Public domain", null],
    "geo-magnetite": ["Magnetite crystals", "Shiny black, eight-sided magnetite crystals packed together on pale rock", "Robert M. Lavinsky", "https://commons.wikimedia.org/wiki/File:Magnetite-tuc1057c.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"],
    "geo-hematite": ["Hematite (kidney ore)", "A shiny, dark reddish-black hematite specimen with smooth rounded lumps", "James St. John", "https://commons.wikimedia.org/wiki/File:Hematite_(Florence_Mine,_near_Egremont,_England).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "geo-obsidian": ["Obsidian", "A shiny black chunk of obsidian with smooth, curved, glassy faces", "PAR (Wikimedia Commons user)", "https://commons.wikimedia.org/wiki/File:ObsidianOregon.jpg", "Public domain", null],
    "geo-quartzite": ["Quartzite", "A slab of quartzite with faint tan, gray, and pink stripes", "Siim Sepp", "https://commons.wikimedia.org/wiki/File:Quartzite.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "no changes"],
    "geo-gneiss": ["Gneiss", "A rounded piece of gneiss with wavy light and dark stripes", "Siim Sepp", "https://commons.wikimedia.org/wiki/File:Gneiss.jpg", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "no changes"],
    "geo-shale": ["Shale", "A dark gray piece of shale with thin layers along its broken edge", "U.S. Geological Survey", "https://commons.wikimedia.org/wiki/File:ShaleUSGOV.jpg", "Public domain", null, "no changes"],
    "geo-streak-test": ["Streak test on hematite", "A white streak plate between two hematite samples, one silvery and one red, each leaving a reddish-brown streak", "KarlaPanchuk", "https://commons.wikimedia.org/wiki/File:Hematite_streak_plate.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "gc-quartz": ["Quartz", "Geology.com", "https://geology.com/minerals/quartz.shtml"],
    "gc-talc": ["Talc", "Geology.com", "https://geology.com/minerals/talc.shtml"],
    "gc-magnetite": ["Magnetite", "Geology.com", "https://geology.com/minerals/magnetite.shtml"],
    "gc-hematite": ["Hematite", "Geology.com", "https://geology.com/minerals/hematite.shtml"],
    "gc-calcite": ["Calcite", "Geology.com", "https://geology.com/minerals/calcite.shtml"],
    "gc-streak": ["The Streak Test", "Geology.com", "https://geology.com/minerals/streak-test.shtml"],
    "gc-obsidian": ["Obsidian", "Geology.com", "https://geology.com/rocks/obsidian.shtml"],
    "gc-pumice": ["Pumice", "Geology.com", "https://geology.com/rocks/pumice.shtml"],
    "gc-sandstone": ["Sandstone", "Geology.com", "https://geology.com/rocks/sandstone.shtml"],
    "gc-shale": ["Shale", "Geology.com", "https://geology.com/rocks/shale.shtml"],
    "gc-slate": ["Slate", "Geology.com", "https://geology.com/rocks/slate.shtml"],
    "gc-marble": ["Marble", "Geology.com", "https://geology.com/rocks/marble.shtml"],
    "gc-quartzite": ["Quartzite", "Geology.com", "https://geology.com/rocks/quartzite.shtml"],
    "gc-gneiss": ["Gneiss", "Geology.com", "https://geology.com/rocks/gneiss.shtml"],
    "nps-make-a-cave": ["Make a Cave", "National Park Service (Wind Cave)", "https://www.nps.gov/wica/learn/education/make-a-cave.htm"],
    "natgeo-rock-cycle": ["The Rock Cycle", "National Geographic Education", "https://education.nationalgeographic.org/resource/rock-cycle/"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- rock families ---- */
  const families = {
    igneous: { name: "Igneous rock", color: "#b8422a", short: "Igneous", how: "Formed when melted rock cooled and hardened." },
    sedimentary: { name: "Sedimentary rock", color: "#9a5b14", short: "Sedimentary", how: "Formed from bits of rock, shell, or mud pressed and cemented together." },
    metamorphic: { name: "Metamorphic rock", color: "#5d447f", short: "Metamorphic", how: "Formed when heat and pressure changed another rock." },
    mineral: { name: "Mineral", color: "#21678f", short: "Mineral", how: "A natural, solid building block of rocks." }
  };

  /* ---- lab tools ---- */
  const tools = [
    { id: "lens", name: "Hand lens", key: "1", verb: "Look closely" },
    { id: "fingernail", name: "Fingernail", key: "2", verb: "Scratch test (2.5)" },
    { id: "coin", name: "Copper coin", key: "3", verb: "Scratch test (3.5)" },
    { id: "glass", name: "Glass plate", key: "4", verb: "Scratch test (5.5)" },
    { id: "nail", name: "Steel nail", key: "5", verb: "Scratch test (6.5)" },
    { id: "streak", name: "Streak plate", key: "6", verb: "Powder color" },
    { id: "vinegar", name: "Vinegar", key: "7", verb: "Fizz test" },
    { id: "water", name: "Water tank", key: "8", verb: "Float test" },
    { id: "magnet", name: "Magnet", key: "9", verb: "Magnet test" },
    { id: "scale", name: "Scale", key: "0", verb: "Weigh and feel" }
  ];

  /* ---- every rock and mineral in this wing ----
     codes: the coarse result of each test (used to cross off suspects).
     text: what the student sees on the evidence chip.
     crop: the part of the real photo that shows the rock [x, y, w, h] as fractions.
     mass: grams for the lab's same-size (10 cubic centimeter) sample; typical value, real samples vary. */
  const R = {};
  function rock(id, o) { o.id = id; R[id] = o; }

  rock("granite", { name: "Granite", family: "igneous", photo: "granite", crop: [0, 0, 1, 1], jag: 0.35, color: "#b9b2ab", powder: "#d9d4ce", mass: 27,
    codes: { lens: "crystals", fingernail: "no", coin: "no", glass: "yes", nail: "no", streak: "rock", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Big interlocking crystals: white, gray, and black", glass: "Scratches the glass plate", nail: "Steel nail skids off its hard quartz grains", streak: "Pale gray powder (streak is a mineral test)" },
    say: "Granite! Those speckles are separate crystals. They had room to grow big because the melted rock cooled slowly underground.",
    facts: ["Granite forms when melted rock cools slowly deep underground, so its crystals grow big enough to see without a magnifier.", "It is made mostly of the minerals feldspar and quartz, with a sprinkle of dark minerals.", "Its quartz and feldspar are harder than glass, so granite can scratch a glass plate.", "It is the most common rock that cooled underground in the continents."],
    sources: ["nps-igneous", "nps-mohs"] });

  rock("basalt", { name: "Basalt", family: "igneous", photo: "basalt", crop: [0.2, 0.2, 0.58, 0.52], jag: 0.45, color: "#3a3b3d", powder: "#77787a", mass: 29,
    codes: { lens: "fine", fingernail: "no", coin: "no", glass: "yes", nail: "yes", streak: "rock", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Dark, with crystals too tiny to see", glass: "Scratches the glass plate", nail: "Steel nail leaves a faint scratch", streak: "Dark gray powder (streak is a mineral test)" },
    say: "Basalt. Lava cooled so fast at the surface that its crystals stayed too tiny to see.",
    facts: ["Basalt forms when lava cools quickly at the surface, so its crystals are too small to see.", "It is the most common volcanic rock on Earth.", "It is usually dark and is often dotted with small holes left by gas bubbles."],
    sources: ["nps-igneous"] });

  rock("pumice", { name: "Pumice", family: "igneous", photo: "pumice", crop: [0.12, 0.2, 0.6, 0.6], jag: 0.25, color: "#d8c79a", powder: "#e9e0c6", mass: 6,
    codes: { lens: "holes", fingernail: "no", coin: "no", glass: "yes", nail: "crumbly", streak: "rock", vinegar: "no", water: "floats", magnet: "no", scale: "light" },
    text: { lens: "Full of tiny holes, like a frozen sponge", glass: "Its gritty edges scratch the glass", nail: "The nail grinds off crumbly bits", streak: "Whitish powder (streak is a mineral test)", water: "It FLOATS!", scale: "Only about 6 g. Super light!" },
    say: "A rock that floats! Pumice is so full of gas bubbles that it is lighter than water.",
    facts: ["Pumice forms when frothy, gas-filled lava cools so fast that the bubbles get trapped in volcanic glass.", "All those bubbles make it lighter than water, so it floats until it soaks up enough water to sink.", "Ground pumice scrubs and polishes. It is used in some bar soaps and pencil erasers."],
    sources: ["gc-pumice", "nps-igneous"] });

  rock("obsidian", { name: "Obsidian", family: "igneous", photo: "geo-obsidian", crop: [0.14, 0.18, 0.62, 0.62], jag: 0.8, color: "#141217", powder: "#cfcfd2", mass: 24,
    codes: { lens: "glassy", fingernail: "no", coin: "no", glass: "no", nail: "yes", streak: "rock", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Shiny black glass with curved, shell-like edges. No crystals at all", glass: "No clear scratch. It is about as hard as glass", nail: "Steel nail scratches it", streak: "White powder (streak is a mineral test)" },
    say: "Obsidian is natural glass! The lava cooled so fast that no crystals could form. Careful, its edges are razor sharp.",
    facts: ["Obsidian is natural volcanic glass. Its lava cooled so quickly that no crystals could form.", "It breaks with curved, shell-like surfaces and very sharp edges.", "It is about 5.5 on the Mohs scale, about as hard as window glass.", "Thin obsidian blades are used in some surgical scalpels."],
    sources: ["gc-obsidian", "nps-igneous", "nps-mohs"] });

  rock("sandstone", { name: "Sandstone", family: "sedimentary", photo: "sandstone", crop: [0.3, 0.14, 0.46, 0.64], jag: 0.3, color: "#d39a63", powder: "#e8c39b", mass: 23,
    codes: { lens: "grains", fingernail: "no", coin: "no", glass: "yes", nail: "crumbly", streak: "rock", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Rounded sand grains glued together, with stripes", glass: "Its quartz grains scratch the glass", nail: "Sand grains rub loose under the nail", streak: "Tan powder and loose grains (streak is a mineral test)" },
    say: "Sandstone. Look at the grains! It is sand that was pressed and cemented back into rock.",
    facts: ["Sandstone is made of sand-sized grains cemented together.", "Most of its grains are usually quartz.", "Iron oxide gives red sandstone its color.", "It feels rough, and its grains wear away more easily than granite."],
    sources: ["gc-sandstone", "nps-sedimentary", "nps-learning-rocks"] });

  rock("shale", { name: "Shale", family: "sedimentary", photo: "geo-shale", crop: [0.22, 0.16, 0.56, 0.58], jag: 0.6, color: "#4a4447", powder: "#8b8386", mass: 26, machineOnly: true,
    facts: ["Shale forms when mud, made of tiny silt and clay bits, is pressed together.", "It is made of many thin layers and splits easily along them.", "It is the most common sedimentary rock."],
    sources: ["gc-shale"] });

  rock("limestone", { name: "Limestone", family: "sedimentary", photo: "limestone", crop: [0.17, 0.12, 0.66, 0.4], jag: 0.3, color: "#c9c6bc", powder: "#ecebe6", mass: 26,
    codes: { lens: "grains", fingernail: "no", coin: "yes", glass: "no", nail: "yes", streak: "rock", vinegar: "fizz", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Cemented bits, with broken shell pieces mixed in", coin: "Copper coin scratches it", glass: "Too soft to scratch glass", nail: "Steel nail scratches it easily", streak: "White powder (streak is a mineral test)", vinegar: "FIZZES! Bubbles of gas" },
    say: "Limestone fizzes because vinegar dissolves its calcite and gives off carbon dioxide gas. And look for the shell pieces!",
    facts: ["Limestone is often built from the shells and skeletons of sea creatures.", "It is made mostly of the mineral calcite.", "A drop of vinegar makes it bubble as the acid dissolves it and gives off carbon dioxide gas.", "Wind Cave in South Dakota is carved in limestone."],
    sources: ["nps-sedimentary", "gc-calcite", "nps-make-a-cave", "nps-learning-rocks"] });

  rock("marble", { name: "Marble", family: "metamorphic", photo: "marble", crop: [0.05, 0.05, 0.9, 0.9], jag: 0.3, color: "#e4e2dc", powder: "#f4f3ef", mass: 27,
    codes: { lens: "crystals", fingernail: "no", coin: "yes", glass: "no", nail: "yes", streak: "rock", vinegar: "fizz", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Sparkly, sugary crystals locked together, all one color", coin: "Copper coin scratches it", glass: "Too soft to scratch glass", nail: "Steel nail scratches it easily", streak: "White powder (streak is a mineral test)", vinegar: "FIZZES! Bubbles of gas" },
    say: "Marble! It fizzes like limestone because it IS changed limestone. Heat and pressure grew those sugary crystals.",
    facts: ["Marble forms when heat and pressure change limestone.", "It is a mass of interlocking calcite crystals, so it fizzes with acid just like limestone.", "It is only about 3 on the Mohs scale, so sculptors can carve it."],
    sources: ["gc-marble", "gc-calcite", "nps-metamorphic", "nps-learning-rocks"] });

  rock("slate", { name: "Slate", family: "metamorphic", photo: "slate", crop: [0.42, 0.08, 0.5, 0.56], jag: 0.75, color: "#5d6670", powder: "#9aa1a8", mass: 28, flat: true,
    codes: { lens: "fine", fingernail: "no", coin: "no", glass: "no", nail: "yes", streak: "rock", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Smooth and gray, with flat sheets and grains too tiny to see", glass: "Too soft to scratch glass", nail: "Steel nail leaves a pale line", streak: "Gray powder (streak is a mineral test)" },
    say: "Slate. It started as shale. Pressure lined up its tiny flat minerals, so it splits into smooth sheets.",
    facts: ["Slate forms when heat and pressure change shale or mudstone.", "Its tiny flat minerals line up, so it splits into thin, flat sheets.", "People use slate for roofs, floor tiles, and old-fashioned chalkboards."],
    sources: ["gc-slate", "nps-metamorphic", "nps-learning-rocks"] });

  rock("quartzite", { name: "Quartzite", family: "metamorphic", photo: "geo-quartzite", crop: [0.12, 0.14, 0.76, 0.76], jag: 0.4, color: "#b79b86", powder: "#e6dcd2", mass: 27, machineOnly: true,
    facts: ["Quartzite forms when heat and pressure change quartz-rich sandstone.", "Its sand grains recrystallize into tightly interlocking quartz, which makes it very tough, about 7 on the Mohs scale.", "Sandstone breaks around its grains, but quartzite breaks right through them."],
    sources: ["gc-quartzite", "nps-metamorphic"] });

  rock("gneiss", { name: "Gneiss", family: "metamorphic", photo: "geo-gneiss", crop: [0.14, 0.16, 0.72, 0.62], jag: 0.3, color: "#7d7a62", powder: "#bdb9a4", mass: 27, machineOnly: true,
    facts: ["Gneiss (say \"nice\") has light and dark stripes called bands.", "Heat and pressure can change granite into gneiss. Shale can become gneiss too, by way of slate and other rocks.", "Its light bands are rich in feldspar and quartz. Its dark bands hold minerals like biotite."],
    sources: ["gc-gneiss", "nps-metamorphic", "nps-learning-rocks"] });

  rock("quartz", { name: "Quartz", family: "mineral", photo: "geo-quartz", crop: [0.3, 0.1, 0.42, 0.72], jag: 0, crystal: true, color: "#e9eef2", powder: "#ffffff", mass: 27,
    codes: { lens: "glassy", fingernail: "no", coin: "no", glass: "yes", nail: "no", streak: "none", vinegar: "no", water: "sinks", magnet: "no", scale: "normal" },
    text: { lens: "Clear, glassy, six-sided crystals with pointed tips", glass: "Scratches the glass plate easily", nail: "Steel nail can't scratch it", streak: "No streak! It scratched the plate instead" },
    say: "Quartz is so hard it scratched the streak plate instead of leaving powder. It is a 7 on the Mohs scale!",
    facts: ["Quartz is 7 on the Mohs scale. It is harder than glass and even harder than a streak plate, so it scratches the plate instead of leaving a streak.", "It is glassy and breaks along curved surfaces instead of flat ones.", "It is the most common mineral at Earth's surface and the main mineral in most sand.", "Quartz sand is a main ingredient for making glass."],
    sources: ["gc-quartz", "nps-mohs", "gc-streak"] });

  rock("talc", { name: "Talc", family: "mineral", photo: "geo-talc", crop: [0.26, 0.16, 0.56, 0.6], jag: 0.3, color: "#c7d3bf", powder: "#f5f7f1", mass: 28,
    codes: { lens: "pearly", fingernail: "yes", coin: "yes", glass: "no", nail: "yes", streak: "white", vinegar: "no", water: "sinks", magnet: "no", scale: "soapy" },
    text: { lens: "Pale green with pearly, flaky layers", fingernail: "Your FINGERNAIL scratches it!", coin: "Copper coin carves right in", glass: "Far too soft to scratch glass", nail: "Steel nail gouges it", streak: "White streak", scale: "About 28 g, and it feels soapy and greasy" },
    say: "Even a fingernail scratches talc! It is number 1 on the Mohs scale, the softest mineral of all.",
    facts: ["Talc is the softest mineral, number 1 on the Mohs scale. A fingernail can scratch it.", "It feels greasy or soapy and has a pearly shine.", "Ground talc is used in powders, paint, paper, and plastics.", "Soapstone is a rock made mostly of talc, and it is soft enough to carve."],
    sources: ["gc-talc", "nps-mohs"] });

  rock("magnetite", { name: "Magnetite", family: "mineral", photo: "geo-magnetite", crop: [0.12, 0.28, 0.76, 0.66], jag: 0.85, color: "#1c1d20", powder: "#111111", mass: 52,
    codes: { lens: "metallic", fingernail: "no", coin: "no", glass: "yes", nail: "yes", streak: "black", vinegar: "no", water: "sinks", magnet: "sticks", scale: "heavy" },
    text: { lens: "Black, shiny, metal-looking crystals with sharp points", glass: "Scratches the glass plate", nail: "Steel nail leaves a faint scratch", streak: "Black streak", magnet: "SNAPS to the magnet!", scale: "About 52 g. Heavy for its size!" },
    say: "CLACK! Magnetite is the most magnetic natural mineral on Earth.",
    facts: ["Magnetite is the most strongly magnetic natural mineral. A magnet grabs it.", "It is black with a metal-like shine and leaves a black streak.", "It is heavy for its size, about 5 times as heavy as the same amount of water.", "It is a main ore of iron."],
    sources: ["gc-magnetite"] });

  rock("hematite", { name: "Hematite", family: "mineral", photo: "geo-hematite", crop: [0.1, 0.1, 0.8, 0.62], jag: 0.1, color: "#3a2224", powder: "#9b3b2a", mass: 52,
    codes: { lens: "metallic", fingernail: "no", coin: "no", glass: "yes", nail: "yes", streak: "red", vinegar: "no", water: "sinks", magnet: "no", scale: "heavy" },
    text: { lens: "Shiny, dark, metal-looking lumps", glass: "Scratches the glass plate", nail: "Steel nail leaves a faint scratch", streak: "REDDISH-BROWN streak!", magnet: "No pull from the magnet", scale: "About 52 g. Heavy for its size!" },
    say: "It looks black and silvery, but the streak is reddish brown! The streak color is a much better clue than the outside color.",
    facts: ["Hematite can look black, silver, or red, but its streak is always reddish brown.", "It is the most important ore of iron.", "Pure hematite does not stick to a magnet, which helps tell it apart from magnetite.", "It is heavy, about 5 times as heavy as the same amount of water."],
    sources: ["gc-hematite", "gc-streak"] });

  /* default chip text for results not written above */
  const defaults = {
    fingernail: { yes: "Fingernail scratches it", no: "Fingernail can't scratch it" },
    coin: { yes: "Copper coin scratches it", no: "Copper coin can't scratch it" },
    glass: { yes: "Scratches the glass plate", no: "Can't scratch the glass plate" },
    nail: { yes: "Steel nail scratches it", no: "Steel nail can't scratch it", crumbly: "Bits crumble off under the nail" },
    vinegar: { no: "No fizz", fizz: "FIZZES! Bubbles of gas" },
    water: { sinks: "Sinks to the bottom", floats: "It FLOATS!" },
    magnet: { no: "No pull from the magnet", sticks: "SNAPS to the magnet!" }
  };

  /* the 12 mystery samples on the lab bench */
  const samples = ["granite", "basalt", "pumice", "obsidian", "sandstone", "limestone", "marble", "slate", "quartz", "talc", "magnetite", "hematite"];
  /* the 11 rocks the Rock Cycle Machine can make */
  const machineRocks = ["granite", "basalt", "pumice", "obsidian", "sandstone", "shale", "limestone", "slate", "marble", "quartzite", "gneiss"];

  /* ---- photo gallery (real photos + facts). Old exhibit ids are kept. ---- */
  const gallery = [
    { id: "granite", rock: "granite" },
    { id: "basalt", rock: "basalt" },
    { id: "pumice", rock: "pumice" },
    { id: "obsidian", rock: "obsidian" },
    { id: "sandstone", rock: "sandstone" },
    { id: "limestone", rock: "limestone" },
    { id: "shale", rock: "shale" },
    { id: "marble", rock: "marble" },
    { id: "slate", rock: "slate" },
    { id: "quartzite", rock: "quartzite" },
    { id: "gneiss", rock: "gneiss" },
    { id: "mineral-set", title: "Mineral hardness set", tag: "Minerals · Mohs scale", photo: "mineral-set", extra: "geo-streak-test",
      facts: ["The Mohs scale ranks minerals from 1 (talc, the softest) to 10 (diamond, the hardest) by how well they resist scratching.", "A harder mineral scratches a softer one.", "Handy field tools: a fingernail is about 2.5, a copper penny 3.5, a knife or glass plate 5.5, and a steel nail 6.5.", "A streak plate shows the color of a mineral's powder, which stays the same even when the outside color changes."],
      sources: ["nps-mohs", "gc-streak"] },
    { id: "quartz", rock: "quartz" },
    { id: "talc", rock: "talc" },
    { id: "magnetite", rock: "magnetite" },
    { id: "hematite", rock: "hematite", extra: "geo-streak-test" }
  ];

  window.ROCK_LAB = { families, tools, rocks: R, defaults, samples, machineRocks, gallery,
    extraSources: ["nps-rocks", "natgeo-rock-cycle"] };
}());
