// Victoria Falls (Mosi-oa-Tunya): facts, viewpoints, gorges, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-22.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  falls: { short: 'Victoria Falls', title: 'Victoria Falls', publisher: 'Wikipedia', url: WP('Victoria_Falls'), note: 'Width 1,708 m; height 108 m; names; gorge lengths; flood in April and low water in November; spray height; next line of falls; World Heritage 1989.' },
  zambia: { short: 'Zambia Tourism', title: 'Victoria Falls', publisher: 'Zambia Tourism', url: 'https://www.zambiatourism.com/destinations/waterfalls/victoria-falls/', note: 'Cracks in the basalt, softer zones, seven earlier lines of falls, and parts of the falls going dry. Not used for the ages it gives.' },
  lowwater: { short: 'Wild Horizons', title: 'Victoria Falls in Low Water Season', publisher: 'Wild Horizons', url: 'https://wildhorizons.co.za/victoria-falls-in-low-water-season-what-to-expect-oct-nov/', note: 'In low water, Devil’s Cataract and the Main Falls keep a strong flow while the Zambian side is dry in sections.' },
  afgeo: { short: 'Africa Geographic', title: 'Victoria Falls drying up? Fake news versus fact', publisher: 'Africa Geographic', url: 'https://africageographic.com/stories/victoria-falls-drying-up-fake-news-versus-fact/', note: 'The Zambian side is higher, slows the most and sometimes stops in places; some water is diverted there for a power station.' },
  mosi: { short: 'Mosi-oa-Tunya National Park', title: 'Mosi-oa-Tunya National Park', publisher: 'Wikipedia', url: WP('Mosi-oa-Tunya_National_Park'), note: 'Animals and trees on the Zambia side; elephants crossing the river in the dry season; rainforest fed by spray.' },
  vfnp: { short: 'Victoria Falls National Park', title: 'Victoria Falls National Park', publisher: 'Wikipedia', url: WP('Victoria_Falls_National_Park'), note: 'The park on the Zimbabwe side covers 23.4 square kilometers; rainforest with ferns, palms, vines and mahogany grows in the spray.' },
  zambezi: { short: 'Zambezi', title: 'Zambezi', publisher: 'Wikipedia', url: WP('Zambezi'), note: 'Length 2,574 km; six countries; ends in the Indian Ocean in Mozambique.' },
  bridge: { short: 'Victoria Falls Bridge', title: 'Victoria Falls Bridge', publisher: 'Wikipedia', url: WP('Victoria_Falls_Bridge'), note: 'Opened September 12, 1905; 198 m long; 128 m above the low-water mark; crosses the Second Gorge; carries a road, a railway and a footway; border posts at both ends.' },
  liv: { short: 'David Livingstone', title: 'David Livingstone', publisher: 'Wikipedia', url: WP('David_Livingstone'), note: 'Scottish doctor and missionary who worked to end the East African slave trade.' },
  town: { short: 'Livingstone, Zambia', title: 'Livingstone, Zambia', publisher: 'Wikipedia', url: WP('Livingstone,_Zambia'), note: 'Rainfall table: rain falls mostly from November to April and almost none from May to September. A local chief showed Livingstone the falls.' },
  savanna: { short: 'Savanna', title: 'Savanna', publisher: 'Wikipedia', url: WP('Savanna'), note: 'Grassland with trees spaced far apart; most rain falls in one season.' },
  hippo: { short: 'Hippopotamus', title: 'Hippopotamus', publisher: 'Wikipedia', url: WP('Hippopotamus'), note: 'Stays in water or mud by day and comes out at dusk to graze; an adult bull averages about 1.5 metric tons.' },
  eleph: { short: 'African bush elephant', title: 'African bush elephant', publisher: 'Wikipedia', url: WP('African_bush_elephant'), note: 'An adult eats about 150 kg of plants and drinks about 230 L of water a day.' },
  baobab: { short: 'Baobab', title: 'Adansonia digitata', publisher: 'Wikipedia', url: WP('Adansonia_digitata'), note: 'Baobabs store water in their trunks and branches.' },
  bow: { short: 'Rainbow', title: 'Rainbow', publisher: 'Wikipedia', url: WP('Rainbow'), note: 'The sun must be behind you; the bow sits about 42 degrees from the point opposite the sun.' },
  moon: { short: 'Moonbow', title: 'Moonbow', publisher: 'Wikipedia', url: WP('Moonbow'), note: 'Seen near full moon with a low, bright moon; the colors usually look white to the eye.' },
  aig: { short: 'Answers in Genesis: Volcanoes', title: 'Volcanoes: Windows Into Earth’s Past', publisher: 'Answers in Genesis', url: 'https://answersingenesis.org/geology/natural-features/volcanoes-windows-into-earths-past/', note: 'Many creation scientists connect great lava flows with the Flood. The article does not discuss Victoria Falls.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Height of the land around the falls.' },
  osm: { short: 'OpenStreetMap', title: 'River, islands, cliffs, gorges, bridge, roads and buildings', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Positions of the edge of the falls, the gorge cliffs, the river banks and islands, downloaded 2026-12-22.' },
};

// from the falls downstream; the numbers match uGorge in engine/falls.js
export const GORGES = [
  { n: 'First Gorge', k: '1,708 m wide', c: '#e8d9a0', t: 'Today’s falls drop into this crack. The river has only one way out: a gap 110 meters wide. All the water squeezes through it.' },
  { n: 'Second Gorge', k: '2.15 km long', c: '#d9bd7a', t: 'The river turns sharply at the Boiling Pot and runs west, under the bridge. This crack was once the edge of the falls.' },
  { n: 'Third Gorge', k: '1.95 km long', c: '#c49c62', t: 'Another sharp turn, and the river runs back east. Before the falls were at the Second Gorge, they were here.' },
  { n: 'Fourth Gorge', k: '2.25 km long', c: '#a87b4e', dk: 1, t: 'The river heads back west again. From above, the gorges look like a giant letter Z.' },
  { n: 'Fifth Gorge', k: '3.2 km long', c: '#86603f', dk: 1, t: 'A long, deep gorge. The farther downstream you go, the older the line of falls.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'The Smoke That Thunders', short: 'The whole falls at once', kicker: 'High above the Zambian side', hour: 15.6,
    view: view([1010, 1075, 150], [150, 842, -455]),
    art: ART('<path d="M0 34h320M10 34v44M30 34v46M52 34v42M76 34v46M100 34v44M126 34v46M152 34v42M178 34v46M204 34v44M230 34v46M256 34v42M282 34v46M306 34v44"/><path d="M60 26c10-14 26-6 34-16s26 2 40-6M170 26c12-12 24-4 36-14s30 2 40-4"/>'),
    body: [
      'You can often see this cloud from 50 kilometers (30 miles) away. It is not smoke. It is spray, thrown up by one of the greatest waterfalls on Earth.',
      'People here call it Mosi-oa-Tunya, which means “the smoke that thunders.” Its other name is Victoria Falls.',
      'The falls are 1,708 meters (over a mile) wide and 108 meters (354 feet) high. No other waterfall makes a bigger single sheet of falling water.',
      'The river is also a border. The near side is in Zambia, and the far side is in Zimbabwe.',
    ],
    stat: [['1,708 m', 'width of the falls'], ['108 m', 'height of the falls'], ['400 m', 'usual height of the spray']],
    look: 'the narrow gap on this side of the gorge. The whole river gets out through it.',
    sources: ['falls', 'tilezen', 'osm'] },
  { name: 'The Wide Zambezi', short: 'A calm river before the drop', kicker: 'Just above the edge', hour: 16.6,
    view: view([-733, 889.2, -1408], [-757, 886.4, -1240]),
    art: ART('<path d="M0 40c40-8 80 8 120 0s80 8 200-2M0 56c50-8 90 8 140 0s90 6 180-2M0 72c40-6 100 6 160 0s100 4 160-2"/><path d="M196 34c-2-14 10-20 24-18 12-8 26 2 26 18M250 22c8 0 10 8 8 18"/>'),
    body: [
      'Up here the Zambezi is wide, shallow and dotted with green islands. You would hardly guess what is coming.',
      'The river is 2,574 kilometers (1,599 miles) long. It passes through or along six countries and reaches the Indian Ocean in Mozambique.',
      'Hippos rest in the water by day and come out at dusk to eat grass. In the dry season, elephants cross the river. One adult drinks about 230 liters (61 gallons) of water a day.',
    ],
    stat: [['2,574 km', 'length of the Zambezi'], ['6', 'countries on the river'], ['230 L', 'water an elephant drinks in a day']],
    look: 'the ears and eyes of hippos just above the water.',
    sources: ['zambezi', 'hippo', 'eleph', 'mosi'] },
  { name: 'Devil’s Cataract', short: 'Where the next falls may begin', kicker: 'The western end', hour: 11.4,
    view: view([-838, 903, -606], [-722, 858, -668]),
    art: ART('<path d="M20 26h90l12 12h40l12-14h126"/><path d="M116 40c4 12-2 26 4 42M130 40c2 14 6 26 2 42M146 40c4 14 0 28 6 42M158 38c6 14 4 30 8 44"/>'),
    body: [
      'A cataract is a large, powerful waterfall. This one is on the Zimbabwe side. Its edge is the lowest part of the falls. That is why so much water rushes through here.',
      'The falls are moving! The rock is full of cracks. Rushing water breaks the weak rock along a crack and slowly eats its way upstream.',
      'Geographers think the river may already be cutting the next gorge at this spot. Someday the falls could stand farther upstream than they do now.',
    ],
    look: 'how low the edge is here. Then press “Low water” and see whether this part keeps flowing.',
    sources: ['falls', 'zambia'] },
  { name: 'Main Falls', short: 'Face to face with the water', kicker: 'On the rim path in Zimbabwe', hour: 8.3,
    view: view([-585, 897, -546], [-330, 852, -590]),
    art: ART('<path d="M0 20h230c20 0 30 6 90 4"/><path d="M14 20v60M34 20v62M56 20v60M80 20v62M106 20v60M130 20v62M156 20v60M182 20v62M208 20v60"/><path d="M190 84a70 70 0 0 1 120-20M200 84a60 60 0 0 1 104-14"/>'),
    body: [
      'You are standing on the opposite rim. The river falls into a long, narrow crack right in front of you, so you can look straight at the water from the side.',
      'April is the time of high water. By November, the river carries only about one tenth as much. Try the “High water” and “Low water” buttons.',
      'See the rainbow? To see one, the sun must be behind you. Sunlight bends and bounces inside each drop and comes back as a band of colors.',
    ],
    stat: [['April', 'month of highest water'], ['about 1/10', 'November flow compared with April'], ['42°', 'angle of a rainbow']],
    look: 'the rainbow. Move the time slider and watch it rise or sink as the sun moves.',
    sources: ['falls', 'bow'] },
  { name: 'The Rainforest', short: 'Trees that live on spray', kicker: 'Behind the rim path', hour: 10.4,
    view: view([-404, 893, -398], [-368, 893.6, -478]),
    art: ART('<path d="M40 84V40M40 40c-20 0-26-14-14-22 4-14 26-14 30 0 14 6 6 22-16 22zM120 84V34M120 34c-24 0-30-14-16-22 6-14 30-12 32 0 16 6 8 22-16 22zM210 84V44M210 44c-14-16-30-14-38-6M210 44c14-16 30-14 38-6M210 44c-6-18 0-26 8-32M210 44c-20-4-28 6-30 16M210 44c20-4 28 6 30 16"/>'),
    body: [
      'Walk a few steps from the edge and you are in a jungle. Mahogany and ebony trees, palms, ferns and vines grow here. Everything drips.',
      'This rainforest should not be here. The land all around is savanna, which gets almost no rain from May to September. But the spray keeps this strip wet.',
      'Turn on “Low water,” which shows the end of the dry season. The savanna fades to gold, but the forest stays green.',
    ],
    stat: [['23.4 km²', 'size of Victoria Falls National Park']],
    look: 'the change from thick forest to open, golden savanna just a short walk away.',
    sources: ['vfnp', 'mosi', 'town', 'savanna'] },
  { name: 'Danger Point', short: 'The eastern falls and the Knife Edge', kicker: 'At the corner of the gorge', hour: 16.4,
    view: view([398, 898, -300], [640, 852, -432]),
    art: ART('<path d="M150 24c50-6 110 0 170 4M160 26v54M182 24v58M206 24v56M230 24v58M256 26v56M282 26v56"/><path d="M0 20h70l14 62M118 82l10-50 40 6"/>'),
    body: [
      'From this corner you can look along the Eastern Cataract, on the Zambia side. In April it is a wall of white water.',
      'This side is higher, so it loses its water first. In the driest months much of the dark cliff is bare. Some river water is also sent to a power station.',
      'The Scottish missionary and doctor David Livingstone saw the falls in 1855, when local people brought him here. He told the world about them, and he worked to end the slave trade in East Africa.',
    ],
    stat: [['1855', 'Livingstone saw the falls'], ['1989', 'became a World Heritage site']],
    look: 'the Eastern Cataract in high water, and then in low water.',
    sources: ['falls', 'lowwater', 'afgeo', 'liv'] },
  { name: 'The Boiling Pot', short: 'Whirlpools and a famous bridge', kicker: 'Where the river turns', hour: 9.6,
    view: view([505, 868, -205], [250, 832, -45]),
    art: ART('<path d="M10 30h300M40 30c40 0 60 40 120 40s80-40 120-40"/><path d="M60 30v6M84 30v16M110 30v28M136 30v36M160 30v40M184 30v36M210 30v28M236 30v16M260 30v6"/><path d="M120 84c20-8 60-8 80 0M134 78c14-5 38-5 52 0"/>'),
    body: [
      'All the water of the falls pours through one gap and then slams into a wall of rock. It swirls around in a deep pool called the Boiling Pot. The water is not hot. It only looks like it is boiling.',
      'The bridge opened in 1905. It is 198 meters long and hangs 128 meters above the low-water mark. It carries a railroad, a road and a path for walkers.',
      'Zambia is on one end, and Zimbabwe is on the other. Each end has a border post.',
    ],
    stat: [['150 m', 'width of the Boiling Pot'], ['128 m', 'height of the bridge'], ['1905', 'year the bridge opened']],
    look: 'how the steel arch pushes against the rock on both sides.',
    sources: ['bridge', 'falls'] },
  { name: 'The Zigzag Gorges', short: 'A map of where the falls used to be', kicker: 'High above, looking upstream', hour: 15.2,
    view: view([-260, 1890, 2050], [-150, 840, 330]),
    art: ART('<path d="M20 14h280M296 20L30 34l262 14L26 64l120 12-10 10"/>'),
    body: [
      'Follow the river as it leaves the falls. It zigzags: west, east, and west again, at the bottom of deep gorges.',
      'The plateau is made of basalt, a dark rock that forms when lava cools. Long cracks run through it. The river wears away the weak rock in one crack until it is a gorge, and the falls stand there. Then it breaks through to the next crack upstream.',
      'So each long gorge is an old line of the falls. Scientists count seven of them.',
      'Many creation scientists connect the world’s great lava flows with the Flood in Genesis. Later, the river carved its gorges into that rock.',
    ],
    stat: [['7', 'earlier lines of the falls'], ['3.2 km', 'length of the Fifth Gorge']],
    look: 'the letter Z. Press “Old waterfalls” to light up one gorge at a time.',
    sources: ['zambia', 'falls', 'aig'] },
];

export const QUIZ = [
  { q: 'Why does the river below the falls zigzag?', c: ['People dug it that way', 'It follows long cracks in the rock, one after another', 'The wind pushes it back and forth', 'It is going around tall mountains'], a: 1, why: 'The basalt has long cracks. The river wears the weak rock out of one crack, then breaks through to the next one upstream.' },
  { q: 'Why can a rainforest grow beside the falls when the savanna around it is dry?', c: ['Spray from the falls keeps it wet', 'Farmers water it', 'It is colder there', 'It has its own lake'], a: 0, why: 'Spray falls on this strip of land even in months with almost no rain.' },
  { q: 'What happens to the falls in October and November?', c: ['They freeze', 'They are at their fullest', 'The river is low, and parts of the cliff go dry', 'They flow backward'], a: 2, why: 'Little rain falls from May to October. By November the river has only about one tenth of its April flow.' },
];

export const OBJECTIVE = 'Identify the landforms of a waterfall and its gorges in a 3D model, compare a river in its wet and dry seasons, and explain how a waterfall can move upstream.';
export const SUMMARY = [
  'Victoria Falls is on the Zambezi River, on the border of Zambia and Zimbabwe. Its local name, Mosi-oa-Tunya, means “the smoke that thunders.”',
  'It is 1,708 meters wide and 108 meters high, the largest single sheet of falling water in the world.',
  'Water is highest around April. In November the river carries only about one tenth as much, and parts of the falls go dry.',
  'The plateau is basalt, which forms when lava cools. Long cracks in the basalt guide the river.',
  'The falls move upstream. Each zigzag gorge marks an earlier line of the falls. Scientists count seven.',
  'Spray keeps a strip of rainforest green beside dry savanna.',
  'The Victoria Falls Bridge opened in 1905. It joins two countries.',
  'David Livingstone, a Scottish missionary and doctor, saw the falls in 1855, guided by local people. It became a World Heritage site in 1989.',
];
export const VOCAB = [
  ['Gorge', 'a deep, narrow valley with steep rock walls'], ['Cataract', 'a large, powerful waterfall'], ['Basalt', 'a dark rock that forms when lava cools'], ['Erosion', 'the wearing away and moving of rock and soil'], ['Plateau', 'a wide, high, mostly flat area of land'],
  ['Savanna', 'grassland with trees spaced far apart and one rainy season'], ['Rainforest', 'a thick, green forest in a place that is wet for most of the year'], ['Upstream', 'toward the place a river comes from'], ['Border', 'the line between two countries'],
];
export const RELATED = [
  { href: '../country.html?id=zambia', title: 'Zambia', note: 'Country profile, people, land and water.' },
  { href: '../country.html?id=zimbabwe', title: 'Zimbabwe', note: 'The country on the other side of the falls.' },
  { href: '../../articles/scramble-for-africa.html', title: 'The Scramble for Africa', note: 'How European countries divided Africa.' },
  { href: 'grand-canyon.html', title: 'The Grand Canyon', note: 'Compare two very different places cut by rivers.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real map and land', recon: 'Water, plants and details added',
  realText: 'The edge of the falls, the river banks, islands, gorges, cliff tops, bridge, roads and about 2,800 buildings are placed from OpenStreetMap. The height of the land comes from public elevation data (Mapzen/Tilezen terrain tiles).',
  reconText: 'The free height data is too coarse to show the narrow gorges. We carved them between the mapped cliff tops and the mapped water, using published depths, so the exact shape of each cliff is our own. The falling water, spray, river rocks, trees, animals, houses, bridge details, sound and light are also our own. “High water” and “Low water” show the pattern of a typical year, not one real day. In some dry seasons a little water still runs down the Eastern Cataract. The rainbow is drawn where the sun would really make one. Rock, sand and grass use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Mosi-oa-Tunya, the smoke that thunders! Drag to look around and pick a viewpoint below. Try “Low water,” “Old waterfalls” and “Walk the rim,” too.',
  'viewpoint:1': 'Count the hippos. Look for ears and eyes!',
  'viewpoint:2': 'Which way are the falls slowly moving: upstream or downstream?',
  'viewpoint:3': 'Move the time slider. When does the rainbow stand tallest?',
  'viewpoint:4': 'Press “Low water.” Which plants stay green?',
  'viewpoint:5': 'Try both water buttons here. You will need them for a field task.',
  'viewpoint:6': 'The arch pushes sideways into the cliffs. That is what holds the bridge up.',
  'viewpoint:7': 'Trace the zigzag with your finger, starting at the falls.',
  'task:parts': 'Labels help here. You can turn them on in Settings.',
  'task:seasons': 'Go to Danger Point first. Then press “High water,” wait a moment, and press “Low water.”',
  'task:gorges': 'Open “Old waterfalls” and choose a gorge to see where it is.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
