/* Birds & Aviary wing data: the aviary birds, the Beak Buffet feeding
   stations and tools, the Flight School courses, the photo gallery, and the
   extra photos and sources this wing uses.
   Facts are written in our own words from the listed sources (checked December 6, 2026).
   The game itself lives in birds-beaks-wings.js. */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- new photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "bird-cardinal": ["Northern cardinal (male)", "A bright red male northern cardinal with a black face and a thick orange-red bill, perched on a branch", "Rhododendrites", "https://commons.wikimedia.org/wiki/File:Northern_cardinal_in_CP_(02003).jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bird-heron": ["Great blue heron with a fish", "A gray great blue heron holding a small fish crosswise in its long, pointed yellow bill above green water", "Paul Danese", "https://commons.wikimedia.org/wiki/File:20240614_great_blue_heron_with_fish_beaver_brook_open_space_PD200748.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "bird-woodpecker": ["Pileated woodpecker", "A black pileated woodpecker with a flaming red crest and white face stripes clinging to the side of a tree trunk", "Andy Reago & Chrissy McClarren", "https://commons.wikimedia.org/wiki/File:Pileated_Woodpecker_(26378150815).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "bird-curlew": ["Long-billed curlew with a sand crab", "A speckled brown long-billed curlew on a beach holding a sand crab at the tip of its very long, downcurved bill", "Mike Baird", "https://commons.wikimedia.org/wiki/File:Long-billed_Curlew_eating_sand_crab.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "bird-flamingo": ["American flamingos", "A flock of pink American flamingos with long necks and legs standing on grass beside a pond", "Cliff (Arlington, Virginia)", "https://commons.wikimedia.org/wiki/File:American_Flamingo_(Phoeniconais_ruber_ruber)_(2854221603).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "bird-swift": ["Chimney swift in flight", "A small dark chimney swift flying across a blue sky with its long, narrow, curved wings raised", "Andrew C", "https://commons.wikimedia.org/wiki/File:Chimney_Swift_(Chaetura_pelagica)_(14568670961).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0", "cropped and resized"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- new sources ---- */
  const sources = {
    "cornell-hummingbird-life": ["Ruby-throated Hummingbird Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/lifehistory"],
    "cornell-hummingbird-over": ["Ruby-throated Hummingbird Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Ruby-throated_Hummingbird/overview"],
    "cornell-cardinal": ["Northern Cardinal Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Northern_Cardinal/overview"],
    "cornell-cardinal-life": ["Northern Cardinal Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Northern_Cardinal/lifehistory"],
    "cornell-cardinal-id": ["Northern Cardinal Identification", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Northern_Cardinal/id"],
    "cornell-heron": ["Great Blue Heron Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Great_Blue_Heron/overview"],
    "cornell-heron-life": ["Great Blue Heron Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Great_Blue_Heron/lifehistory"],
    "cornell-woodpecker": ["Pileated Woodpecker Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Pileated_Woodpecker/overview"],
    "cornell-woodpecker-life": ["Pileated Woodpecker Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Pileated_Woodpecker/lifehistory"],
    "cornell-curlew": ["Long-billed Curlew Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Long-billed_Curlew/overview"],
    "cornell-curlew-life": ["Long-billed Curlew Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Long-billed_Curlew/lifehistory"],
    "cornell-flamingo-life": ["American Flamingo Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/American_Flamingo/lifehistory"],
    "cornell-eagle-id": ["Bald Eagle Identification", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Bald_Eagle/id"],
    "cornell-eagle-life": ["Bald Eagle Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Bald_Eagle/lifehistory"],
    "cornell-owl-over": ["Snowy Owl Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Snowy_Owl/overview"],
    "cornell-owl-life": ["Snowy Owl Life History", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Snowy_Owl/lifehistory"],
    "cornell-swift": ["Chimney Swift Overview", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Chimney_Swift/overview"],
    "cornell-swift-id": ["Chimney Swift Identification", "Cornell Lab of Ornithology", "https://www.allaboutbirds.org/guide/Chimney_Swift/id"],
    "audubon-owl-flight": ["The Silent Flight of Owls, Explained", "Audubon", "https://www.audubon.org/magazine/silent-flight-of-owls-explained"],
    "audubon-soaring": ["These Masters of the Sky Can Fly for Hours (or Days) While Barely Flapping", "Audubon", "https://www.audubon.org/magazine/these-masters-of-sky-can-fly-hours-or-days-while-barely-flapping"],
    "audubon-raptors": ["Raptors Background Essay", "Audubon Adventures", "https://netapp.audubon.org/AudubonAdventures/raptors_essay.htm"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- the ten aviary birds (aviary log pages) ---- */
  const birds = [
    { id: "hummingbird", name: "Ruby-throated hummingbird", sci: "Archilochus colubris", from: "beak", color: "#c2185b",
      tag: "Beak: long, thin sipping straw", photo: "hummingbird",
      facts: ["It sips nectar from red or orange tube-shaped flowers, and it also snaps up tiny insects like gnats and mosquitoes.",
        "Its wings beat about 53 times every second.",
        "It can hang perfectly still in the air, then shift up, down, sideways, or even backward."],
      sources: ["cornell-hummingbird-life", "cornell-hummingbird-over"],
      say: "A hummingbird! Its long, thin bill slides right down into a flower, just like your eyedropper." },
    { id: "cardinal", name: "Northern cardinal", sci: "Cardinalis cardinalis", from: "beak", color: "#c62828",
      tag: "Beak: short, thick seed cracker", photo: "bird-cardinal",
      facts: ["Its short, very thick bill cracks open seeds, like the black oil sunflower seeds at a bird feeder.",
        "It eats mostly seeds and fruit, but parents feed their chicks mostly insects.",
        "Few female songbirds in North America sing. The female cardinal does, often while sitting on her nest."],
      sources: ["cornell-cardinal-id", "cornell-cardinal-life", "cornell-cardinal"],
      say: "A cardinal! That thick bill is a built-in nutcracker." },
    { id: "heron", name: "Great blue heron", sci: "Ardea herodias", from: "beak", color: "#5c7a99",
      tag: "Beak: long, pointed fish grabber", photo: "bird-heron",
      facts: ["It wades slowly or stands perfectly still, watching the water for something to catch.",
        "It grabs small prey in its bill or stabs bigger fish with its dagger-like bill, then gulps them down whole.",
        "Even though it is so tall, it weighs only 5 to 6 pounds, partly because of its hollow bones."],
      sources: ["cornell-heron-life", "cornell-heron"],
      say: "A great blue heron! Long legs for wading and a long, pointed bill for grabbing fish." },
    { id: "woodpecker", name: "Pileated woodpecker", sci: "Dryocopus pileatus", from: "beak", color: "#2b2b2b",
      tag: "Beak: chisel, plus a barbed tongue", photo: "bird-woodpecker",
      facts: ["It is nearly as big as a crow, with a flaming red crest.",
        "It chisels big rectangular holes in dead wood to reach carpenter ants, its main food.",
        "A long, barbed tongue pulls beetle grubs and termites out of tunnels deep in the wood."],
      sources: ["cornell-woodpecker", "cornell-woodpecker-life"],
      say: "A pileated woodpecker! It chisels the wood, then its long tongue fishes out the bugs." },
    { id: "curlew", name: "Long-billed curlew", sci: "Numenius americanus", from: "beak", color: "#a1764a",
      tag: "Beak: extra-long, curved probe", photo: "bird-curlew",
      facts: ["It is North America's largest shorebird, with a very long, thin bill that curves downward.",
        "It pushes that bill deep into mud and sand to reach burrowing prey like worms, shrimp, and crabs.",
        "Females have longer bills than males, with more of a curve at the tip."],
      sources: ["cornell-curlew", "cornell-curlew-life"],
      say: "A long-billed curlew! Its bill reaches worms that are hiding way down deep." },
    { id: "flamingo", name: "American flamingo", sci: "Phoenicopterus ruber", from: "beak", color: "#f06292",
      tag: "Beak: bent strainer", photo: "bird-flamingo",
      facts: ["It feeds with its head upside down underwater while it walks slowly through shallow lagoons.",
        "Its big tongue pumps water through comb-like edges in its bill, which strain out tiny animals, a bit like a baleen whale.",
        "Flamingos feed in noisy flocks of hundreds or even thousands of birds."],
      sources: ["cornell-flamingo-life"],
      say: "A flamingo! It strains its food out of the water, just like your spoon strainer." },
    { id: "eagle", name: "Bald eagle", sci: "Haliaeetus leucocephalus", from: "beak", color: "#5d4037",
      tag: "Beak: long and hooked", photo: "bald-eagle",
      facts: ["It has a heavy body, a large head, and a long, hooked bill.",
        "Fish are its main food, and it often chases Ospreys until they drop their catch.",
        "Its wings stretch about 2 meters (80 inches) from tip to tip. When it soars, it holds its broad wings flat like a board."],
      sources: ["cornell-eagle-id", "cornell-eagle-life", "audubon-raptors"],
      say: "A bald eagle! A hooked beak is the perfect tool for pulling apart a big fish." },
    { id: "penguin", name: "Emperor penguin", sci: "Aptenodytes forsteri", from: "wing", color: "#263238",
      tag: "Wings: stiff swimming flippers", photo: "penguin",
      facts: ["Like all penguins, it cannot fly through the air. Its small, stiff flippers push it through the water instead.",
        "It usually hunts 150 to 250 meters deep. The deepest dive on record reached 565 meters, and the longest lasted 22 minutes.",
        "It eats fish (especially Antarctic silverfish), krill, and squid."],
      sources: ["aad-emperor"],
      say: "Welcome, emperor penguin! Its wings don't work in the air, but underwater they're amazing." },
    { id: "snowy-owl", name: "Snowy owl", sci: "Bubo scandiacus", from: "wing", color: "#90a4ae",
      tag: "Wings: big, soft, and quiet", photo: "snowy-owl",
      facts: ["Unlike most owls, it hunts in the daytime, even in the nonstop daylight of an Arctic summer.",
        "It may eat more than 1,600 lemmings in a single year. It can see and hear a vole moving under the snow, then pounce.",
        "Owl wing feathers have comb-like front edges, a velvety surface, and a soft back fringe that quiet the sound of flying."],
      sources: ["cornell-owl-over", "cornell-owl-life", "audubon-owl-flight"],
      say: "Welcome, snowy owl! Soft, fringed feathers make its wings whisper-quiet." },
    { id: "swift", name: "Chimney swift", sci: "Chaetura pelagica", from: "wing", color: "#546e7a",
      tag: "Wings: long, narrow, and curved", photo: "bird-swift",
      facts: ["It spends almost its whole life in the air, catching flying insects as it goes.",
        "It cannot perch on branches. Its long claws only cling to walls inside chimneys, hollow trees, and caves.",
        "It even takes a bath while flying: it smacks the water's surface, then bounces up and shakes off."],
      sources: ["cornell-swift", "cornell-swift-id"],
      say: "Welcome, chimney swift! Those long, narrow wings are built for speed." }
  ];

  /* ---- beak tools ---- */
  const tools = [
    { id: "dropper", name: "Eyedropper straw", short: "Eyedropper", width: 1, reach: 90 },
    { id: "pliers", name: "Nutcracker pliers", short: "Pliers", width: 3, reach: 50 },
    { id: "chopsticks", name: "Long chopsticks", short: "Chopsticks", width: 2, reach: 130 },
    { id: "chisel", name: "Chisel & sticky probe", short: "Chisel", width: 2, reach: 60 },
    { id: "tweezers", name: "Extra-long tweezers", short: "Tweezers", width: 1, reach: 210 },
    { id: "strainer", name: "Spoon strainer", short: "Strainer", width: 4, reach: 60 },
    { id: "hook", name: "Hook", short: "Hook", width: 2, reach: 60 }
  ];

  /* ---- Beak Buffet feeding stations ---- */
  const stations = [
    { id: "nectar", name: "Trumpet Flower Bar", food: "Nectar inside long, skinny flowers", tool: "dropper", bird: "hummingbird", goal: 3, unit: "flowers sipped",
      how: "Push your tool down into a flower's opening and hold it there to sip.",
      hint: "That flower tube is long and skinny. Only a long, skinny tool will fit inside it." },
    { id: "seeds", name: "Sunflower Seed Tray", food: "Hard-shelled sunflower seeds", tool: "pliers", bird: "cardinal", goal: 6, unit: "seeds cracked",
      how: "Press and hold on a seed to squeeze it.",
      hint: "These shells are hard. A short, strong tool that squeezes would crack them." },
    { id: "fish", name: "Minnow Pond", food: "Quick little fish", tool: "chopsticks", bird: "heron", goal: 4, unit: "fish caught",
      how: "Aim over the water and press to strike when a fish swims under your tool.",
      hint: "Fish are slippery and the water is deep. A long tool that pinches would grab them." },
    { id: "bark", name: "Dead Tree Log", food: "Ants and grubs in tunnels under the bark", tool: "chisel", bird: "woodpecker", goal: 4, unit: "bugs pulled out",
      how: "Tap the cracks to dig a hole, then hold your tool in the hole to pull a bug out.",
      hint: "The bugs are sealed inside hard wood. You need a tool that can chip wood away." },
    { id: "mud", name: "Mudflat", food: "Worms hiding deep in the mud", tool: "tweezers", bird: "curlew", goal: 4, unit: "worms pulled up",
      how: "Press on a worm hole, drag down to reach the worm, then pull it back up.",
      hint: "Those worms are hiding way down deep. Only a very long tool can reach them." },
    { id: "float", name: "Lagoon Soup", food: "Tiny floating shrimp and specks", tool: "strainer", bird: "flamingo", goal: 30, unit: "specks strained",
      how: "Hold down in the water and sweep your tool back and forth.",
      hint: "The food is tiny and spread out in the water. Something with holes that lets water out would catch it." },
    { id: "meat", name: "Fish Dinner Rock", food: "A big fish, too large to swallow whole", tool: "hook", bird: "eagle", goal: 5, unit: "bites pulled off",
      how: "Press on the fish to hook it, then drag away to pull off a bite.",
      hint: "This fish is too big to swallow. A sharp, curved tool could pull off bite-size pieces." }
  ];

  /* ---- Flight School courses ---- */
  const courses = [
    { id: "eagle", bird: "eagle", name: "Thermal Canyon", needs: "eagle",
      wing: "Broad, long wings held flat like a board",
      intro: "Soar across the canyon to the eagle nest. Flapping tires you out, but the shimmering columns of warm air (thermals) lift you for free. Spread your wings inside one and ride it up.",
      fact: "Many soaring birds ride thermals, columns of warm air rising from the ground, to gain height. Raptors use them to save energy.",
      keys: [["Space / ⬆", "Tap to flap · hold to spread wings and glide"], ["⬇", "Tuck and dive"], ["⬅ ➡", "Slow down / speed up"]],
      touch: "Tap to flap. Press and hold to glide. Press the bottom of the screen to dive." },
    { id: "hummingbird", bird: "hummingbird", name: "Hover Garden", needs: "hummingbird",
      wing: "Tiny wings that beat about 53 times a second",
      intro: "Sip from all six flowers. Fly right up to a flower's opening and hover there until it is empty. Your energy drains fast, so keep sipping. Watch for gusts of wind, and remember you can fly backward!",
      fact: "A hummingbird can hang still in midair and move up, down, sideways, or backward.",
      keys: [["⬅ ⬆ ⬇ ➡", "Fly in any direction (even backward)"], ["Let go", "Hover in place"]],
      touch: "Press and hold where you want to fly. Let go to hover." },
    { id: "penguin", bird: "penguin", name: "Under-Ice Dive", needs: null, wings: 1,
      wing: "Short, stiff flippers",
      intro: "Waddle to the edge of the ice and dive in. Catch 8 silverfish, come up for air when you need it, then leap onto the far ice floe. Try flapping on the ice and see what happens!",
      fact: "Penguins can't fly in the air, but their flippers work like wings underwater. Real emperors can stay under for many minutes. This game speeds that up.",
      keys: [["➡", "Waddle (on ice)"], ["⬅ ⬆ ⬇ ➡", "Swim (in water)"], ["Space", "Power stroke / flap"]],
      touch: "Press and hold where you want to swim. Tap for a power stroke." },
    { id: "owl", bird: "snowy-owl", name: "Silent Tundra", needs: null, wings: 2,
      wing: "Big wings with soft, fringed feathers",
      intro: "Lemmings are napping in the snow. Fly low over them to count them without waking them up. Owl flaps are whisper-quiet, but too many quick flaps, a fast dive, or crashing into a snowdrift makes noise. Count at least 6 of the 8.",
      fact: "Comb-like edges and a soft fringe on owl feathers quiet the air flowing over the wing.",
      keys: [["Space / ⬆", "Tap to flap · hold to glide"], ["⬇", "Dive (noisy!)"]],
      touch: "Tap to flap. Press and hold to glide." },
    { id: "swift", bird: "swift", name: "Chimney Sprint", needs: null, wings: 3,
      wing: "Long, narrow, curved wings",
      intro: "Zoom over the town at sunset and snap up 15 flying insects. Swifts can't perch, so don't touch the rooftops! Finish by dropping into the big chimney.",
      fact: "Chimney swifts catch insects in flight and cling inside chimneys instead of perching.",
      keys: [["Space / ⬆", "Hold to climb"], ["Let go", "Drop"]],
      touch: "Press and hold to climb. Let go to drop." }
  ];

  /* ---- photo gallery: old exhibit ids first so published links keep working ---- */
  const gallery = [
    { id: "eagle-features", bird: "eagle" },
    { id: "snowy-owl", bird: "snowy-owl" },
    { id: "hummingbird", bird: "hummingbird" },
    { id: "emperor-flight", bird: "penguin" },
    { id: "northern-cardinal", bird: "cardinal" },
    { id: "great-blue-heron", bird: "heron" },
    { id: "pileated-woodpecker", bird: "woodpecker" },
    { id: "long-billed-curlew", bird: "curlew" },
    { id: "american-flamingo", bird: "flamingo" },
    { id: "chimney-swift", bird: "swift" }
  ];

  window.BIRD_AVIARY = { birds, tools, stations, courses, gallery, extraSources: ["audubon-soaring", "audubon-raptors"] };
}());
