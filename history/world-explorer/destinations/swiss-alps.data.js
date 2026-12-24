// Swiss Alps (Lauterbrunnen Valley): facts, viewpoints, height zones, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-22.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  town: { short: 'Lauterbrunnen Tourism', title: 'Holidays Among 72 Waterfalls', publisher: 'Lauterbrunnen Tourismus', url: 'https://lauterbrunnen.swiss/en/', note: 'The valley’s own tourist office counts 72 waterfalls.' },
  valley: { short: 'Lauterbrunnen', title: 'Lauterbrunnen', publisher: 'Wikipedia', url: WP('Lauterbrunnen'), note: 'Staubbach Falls 297 m; cliffs up to 1,000 m; valley rarely more than 1 km wide; Goethe’s poem; the name of the village.' },
  murrenbach: { short: 'Mürrenbach Falls', title: 'Mürrenbach Falls', publisher: 'Wikipedia', url: WP('M%C3%BCrrenbach_Falls'), note: 'Total height 417 m; considered the highest waterfall in Switzerland in a 2009 study. Other ways of measuring give other answers.' },
  trum: { short: 'Trümmelbach Falls', title: 'Trümmelbachfälle', publisher: 'Trümmelbachfälle (in German)', url: 'https://truemmelbachfaelle.ch/', note: 'Ten glacier waterfalls inside the mountain; up to 20,000 liters a second; drains the glacier walls of the Eiger, Mönch and Jungfrau.' },
  wab: { short: 'Wengernalp Railway', title: 'Wengernalp Railway', publisher: 'Wikipedia', url: WP('Wengernalp_Railway'), note: 'Opened in 1893; 19.11 km from Lauterbrunnen over Kleine Scheidegg to Grindelwald; the longest continuous rack railway; Kleine Scheidegg is 2,061 m high.' },
  joch: { short: 'Jungfrau Railways', title: 'Jungfraujoch: Top of Europe', publisher: 'Jungfrau Railways', url: 'https://www.jungfrau.ch/en-gb/jungfraujoch-top-of-europe/', note: 'Highest railway station in Europe, 3,454 m, reached since 1912 through the Eiger and the Mönch.' },
  eiger: { short: 'Eiger', title: 'Eiger', publisher: 'Wikipedia', url: WP('Eiger'), note: 'Height 3,967 m; north face nearly 1,800 m; first climbed August 11, 1858; north face first climbed July 24, 1938; Mönch 4,107 m.' },
  jung: { short: 'Jungfrau', title: 'Jungfrau', publisher: 'Wikipedia', url: WP('Jungfrau'), note: 'Height 4,158 m; first climbed August 3, 1811.' },
  wengen: { short: 'Wengen', title: 'Wengen', publisher: 'Wikipedia', url: WP('Wengen'), note: 'Height 1,274 m; no public road; car-free except for a few service vehicles.' },
  murren: { short: 'Mürren', title: 'Mürren', publisher: 'Wikipedia', url: WP('M%C3%BCrren'), note: 'Height 1,638 m; cannot be reached by public road.' },
  pasture: { short: 'UNESCO: Alpine pasture season', title: 'Alpine pasture season', publisher: 'UNESCO Intangible Cultural Heritage', url: 'https://ich.unesco.org/en/RL/alpine-pasture-season-01966', note: 'Animals are taken to high pastures between May and October, and the milk becomes cheese. Listed in 2023.' },
  aletsch: { short: 'Jungfrau-Aletsch area', title: 'Jungfrau-Aletsch protected area', publisher: 'Wikipedia', url: WP('Jungfrau-Aletsch_protected_area'), note: 'World Heritage site in 2001, made larger in 2007; the Aletsch Glacier is 23 km long, the largest and longest in the Alps; heights of the forest belts.' },
  ice: { short: 'Swiss Academies: Glaciers 2026', title: 'Swiss glaciers lose a further five per cent of their volume', publisher: 'Swiss Academy of Sciences (SCNAT), October 1, 2026', url: 'https://www.scnat.ch/en/uuid/i/d69913b3-4be2-5655-b64d-5b0e200ecb3c-Swiss_glaciers_lose_a_further_five_per_cent_of_their_volume', note: 'Swiss glaciers lost almost 20 percent of their ice in five years.' },
  lapse: { short: 'UCAR: Air and altitude', title: 'Change in the Atmosphere with Altitude', publisher: 'UCAR Center for Science Education', url: 'https://scied.ucar.edu/learning-zone/atmosphere/change-atmosphere-altitude', note: 'On average, air cools 6.5°C for each 1,000 meters you go up.' },
  trees: { short: 'Tree line', title: 'Tree line', publisher: 'Wikipedia', url: WP('Tree_line'), note: 'The tree line in the Swiss Alps is at about 2,200 m.' },
  snow: { short: 'Alps', title: 'Alps', publisher: 'Wikipedia', url: WP('Alps'), note: 'Permanent snow starts at 2,400 to 3,000 m in the Alps.' },
  u: { short: 'U-shaped valley', title: 'U-shaped valley', publisher: 'Wikipedia', url: WP('U-shaped_valley'), note: 'How glaciers leave steep sides and a flat floor. Not used for the time spans it gives.' },
  aig: { short: 'Answers in Genesis', title: 'The Ice Age', publisher: 'Answers in Genesis', url: 'https://answersingenesis.org/environmental-science/ice-age/', note: 'Creation scientists teach one Ice Age that began soon after the Flood.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of all the land in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Buildings, railways, roads, rivers, forests and glaciers', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Positions of about 4,000 buildings, the railways, streams, woods and ice, downloaded 2026-12-22.' },
};

// valley to summit; the limits match ZONES in engine/alps.js. c = colour in the chart
export const HEIGHT_ZONES = [
  { n: 'Valley floor', k: 'below about 1,000 m', c: '#9cc35a', t: 'The warmest zone. Villages, roads, hay meadows and leafy trees are down here by the river.' },
  { n: 'Mountain forest', k: 'about 1,000 to 1,900 m', c: '#2f6b3a', dk: 1, t: 'Leafy trees fade out, and dark evergreen spruce trees take over. Their needles and drooping branches shed snow well. Farmers cleared the bright patches for hay.' },
  { n: 'High pasture', k: 'about 1,900 to 2,300 m', c: '#c2c46a', t: 'Too cold for most trees. Short, tough grass and wildflowers grow in the brief summer, and cows come up to eat them.' },
  { n: 'Rock and scree', k: 'about 2,300 to 2,900 m', c: '#a59c8d', t: 'Mostly bare rock. Frost cracks pieces off the cliffs, and they pile up in loose slopes called scree.' },
  { n: 'Snow and ice', k: 'above about 2,900 m', c: '#e4eef5', t: 'Snow lasts all year. It packs down into ice, and the ice slowly slides downhill as glaciers.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'The Valley of Waterfalls', short: 'Village, cliffs and snowy peaks', kicker: 'Above Lauterbrunnen', hour: 13.4,
    view: view([-1540, 1120, -3420], [-860, 1262, -1500]),
    art: ART('<path d="M0 60l40-20 30 8 40-36 22 18 14-10 30 34 40-14 30 12 74-24"/><path d="M196 44v34M90 82l10-8 10 8v6H90zM130 82l10-8 10 8v6h-20z"/>'),
    body: [
      'Welcome to the Lauterbrunnen Valley in Switzerland. You can see almost every part of the Alps from here: river, village, forest, cliffs, pasture, and snow.',
      'The local tourist office counts 72 waterfalls in this valley. The cliffs beside the river are up to 1,000 meters (3,300 feet) high.',
      'The white peak on the left is the Jungfrau (say “YOONG-frow”). It is 4,158 meters high, more than 3 kilometers above the village.',
    ],
    stat: [['72', 'waterfalls (Lauterbrunnen Tourism)'], ['4,158 m', 'height of the Jungfrau'], ['up to 1,000 m', 'height of the cliffs']],
    look: 'the thin white line of a waterfall on the dark cliff.',
    sources: ['town', 'valley', 'jung', 'tilezen'] },
  { name: 'Staubbach Falls', short: 'Water that turns to spray', kicker: 'At the edge of the village', hour: 10.8,
    view: view([-1580, 850, -1780], [-1860, 1010, -1650]),
    art: ART('<path d="M20 20c60-10 90 4 130 0s90-8 150 2"/><path d="M158 22c2 20-4 40 0 60M164 22c-2 24 6 40 4 60"/><path d="M140 84c10-8 40-8 52 0"/>'),
    body: [
      'A stream runs across the high meadow, reaches the edge, and simply falls. It drops 297 meters (974 feet), almost as tall as the Eiffel Tower.',
      'The water falls so far that wind pulls it apart into mist. “Staub” is the German word for dust, and “Bach” means stream.',
      'The German poet Goethe stayed nearby. Watching this water gave him the idea for a famous poem.',
    ],
    stat: [['297 m', 'height of the falls']],
    look: 'how the falls start as a narrow stream and end as a cloud. Try “Winter,” too.',
    sources: ['valley', 'osm'] },
  { name: 'A Valley Shaped by Ice', short: 'Flat floor, steep walls', kicker: 'Looking up the valley', hour: 12.5,
    view: view([-1780, 1410, -3150], [-1740, 960, -300]),
    art: ART('<path d="M10 14h70c14 0 12 60 40 62h80c28-2 26-62 40-62h70"/><path d="M150 76c6-14 10-24 24-40"/><path d="M118 40h84M124 52h72" stroke-dasharray="4 5"/>'),
    body: [
      'Look at the shape. The floor is wide and flat, and the walls go almost straight up. Geographers call this a U-shaped valley. Rivers by themselves usually cut valleys shaped like a V.',
      'Glaciers make the U. A glacier is a huge, slow river of ice. As it slides, it drags rocks along and scrapes the floor and sides of the valley.',
      'Smaller side valleys were not cut as deeply. They were left hanging high on the walls, so their streams now fall off the edge as waterfalls.',
      'Many creation scientists believe there was one Ice Age, which began soon after the Flood described in Genesis. Far more of the Alps was under ice then than today.',
    ],
    look: 'the letter U. Trace it with your finger from one cliff, across the floor, to the other.',
    sources: ['u', 'aig', 'valley'] },
  { name: 'Wengen', short: 'A village without a road', kicker: 'On a sunny terrace', hour: 14.5,
    view: view([-560, 1385, -3900], [-60, 1470, -2500]),
    art: ART('<path d="M40 60l26-20 26 20v22H40zM120 54l30-22 30 22v28h-60zM210 62l24-18 24 18v20h-48z"/><path d="M36 60h60M114 54h72M206 62h56M140 82V66h18v16"/>'),
    body: [
      'Wengen sits on a shelf 1,274 meters high, far above the valley floor. No public road goes there. People, groceries and furniture all come up by train.',
      'The wooden houses are called chalets. Wide roofs keep snow away from the walls, and a stone base keeps the wood off the wet ground.',
      'The railway opened in 1893. It climbs so steeply that a toothed wheel under the train grips a toothed rail in the middle of the track. Press “Ride the train” to try it.',
    ],
    stat: [['1893', 'the railway opened'], ['19 km', 'length of the whole line']],
    look: 'a green and yellow train. The railway runs right past the village.',
    sources: ['wengen', 'wab', 'osm'] },
  { name: 'Mürren', short: 'Living on the edge', kicker: 'On top of the western cliff', hour: 11,
    view: view([-1430, 1690, 2250], [-2560, 1560, 1600]),
    art: ART('<path d="M0 34h196l6 50M0 34c40-6 60-4 100-2"/><path d="M60 34V22l10-8 10 8v12M96 34V24l9-7 9 7v10M130 34V22l10-8 10 8v12"/><path d="M182 34c4 16 0 30 4 50"/>'),
    body: [
      'Mürren stands 1,638 meters high, right above the cliffs. Like Wengen, it has no public road. You get there by cable car and train.',
      'Below the village, the Mürrenbach Falls tumble 417 meters. One study called them the highest waterfall in Switzerland. It depends on how you measure: some waterfalls drop in one leap, and others bounce down in steps.',
      'Why live up here? The shelf is sunny and grassy, which is good for hay and cows. Today visitors come to hike and ski.',
    ],
    stat: [['1,638 m', 'height of Mürren'], ['417 m', 'height of the Mürrenbach Falls']],
    look: 'where the meadow stops and the cliff begins.',
    sources: ['murren', 'murrenbach', 'osm'] },
  { name: 'The High Pasture', short: 'Cows, flowers and a mountain pass', kicker: 'Kleine Scheidegg', hour: 16,
    view: view([2010, 2183.3, -1560], [3720, 2350, -260]),
    art: ART('<path d="M0 66c60-20 100-20 160-8s100 4 160-12"/><path d="M60 40l50-30 40 26 34-22 50 34"/><path d="M120 74h26l6-5v9l-6 2v8M124 76v12M206 72h22l6-5v9l-6 2v7M210 74v11"/>'),
    body: [
      'You are above most of the trees now. Kleine Scheidegg is a mountain pass 2,061 meters high. A pass is a low place where you can cross between mountains.',
      'It is colder up here. On average, air cools about 6.5°C (12°F) for every 1,000 meters you climb.',
      'Between May and October, farmers bring cows, sheep and goats up to pastures like this one. They turn the milk into cheese, then walk the animals back down before winter. In 2023 UNESCO added this tradition to its list of the world’s living heritage.',
    ],
    stat: [['2,061 m', 'height of the pass'], ['6.5°C', 'cooler for each 1,000 m up (UCAR)']],
    look: 'cows and wildflowers. Then look up at the three great peaks.',
    sources: ['wab', 'lapse', 'pasture'] },
  { name: 'The Eiger', short: 'The great north wall', kicker: 'Facing the north side', hour: 17.8,
    view: view([3700, 2450, -2300], [5100, 3010, -500]),
    art: ART('<path d="M30 84L150 8l24 10 20 26 40 14 60 26"/><path d="M150 8c-6 30-30 50-40 76M162 14c0 30-8 46-10 70M174 18c6 26 10 40 12 66"/>'),
    body: [
      'The Eiger (say “EYE-ger”) is 3,967 meters high. Its dark north wall is nearly 1,800 meters tall, about as high as four Empire State Buildings.',
      'Climbers reached the top in 1858 by an easier side. No one climbed this north wall until 1938, because of falling rock, ice and sudden storms.',
      'A train runs inside this mountain! Its tunnel goes through the Eiger and the Mönch to the Jungfraujoch, 3,454 meters high. That is the highest railway station in Europe.',
    ],
    stat: [['nearly 1,800 m', 'height of the north face'], ['1938', 'north face first climbed'], ['3,454 m', 'Jungfraujoch station']],
    look: 'the low saddle to the right of the Mönch. The station is there.',
    sources: ['eiger', 'joch'] },
  { name: 'Rivers of Ice', short: 'Glaciers of the Jungfrau', kicker: 'High above Wengernalp', hour: 13,
    view: view([1300, 2750, -300], [3020, 3080, 2850]),
    art: ART('<path d="M20 60L90 14l30 20 44-26 50 34 30-12 60 34"/><path d="M130 38c10 16-6 24 4 44M176 34c-6 18 14 26 8 50"/><path d="M136 52h40M134 62h48M138 72h46"/>'),
    body: [
      'More snow falls up here than melts. Year after year it packs down into ice, and the ice begins to flow. Deep cracks, called crevasses, open where it bends over a steep place.',
      'Behind this ridge is the Aletsch Glacier. It is 23 kilometers long, the longest in the Alps. This area became a World Heritage site in 2001.',
      'The ice is shrinking. Swiss scientists reported in 2026 that the country’s glaciers had lost almost 20 percent of their ice in just five years. Many rivers in Europe depend on water from the mountains, so people watch the ice closely.',
    ],
    stat: [['23 km', 'length of the Aletsch Glacier'], ['almost 20%', 'Swiss glacier ice lost in five years (SCNAT, 2026)']],
    look: 'blue cracks in the ice.',
    sources: ['aletsch', 'ice', 'u'] },
];
export { view };

export const QUIZ = [
  { q: 'What shaped this valley into a U, with a flat floor and steep walls?', c: ['Waves from the sea', 'People digging for stone', 'A glacier sliding through it', 'A volcano'], a: 2, why: 'Moving ice drags rocks along and scrapes the floor and sides, leaving a U shape.' },
  { q: 'You ride from the valley up to the high pasture. How does the air change?', c: ['It gets colder', 'It gets warmer', 'It stays the same', 'It gets saltier'], a: 0, why: 'On average, air cools about 6.5°C for every 1,000 meters you go up.' },
  { q: 'Why do farmers take cows up the mountain in summer?', c: ['To keep them away from the trains', 'To eat the fresh grass of the high pastures', 'To drink from the glacier', 'To sell them at the summit'], a: 1, why: 'The high grass grows only in the short summer. The cows eat it, and the milk becomes cheese.' },
];

export const OBJECTIVE = 'Identify glacial landforms in a 3D model, measure how height changes along a mountain railway, and explain why plants and life change as you go up.';
export const SUMMARY = [
  'The Lauterbrunnen Valley is in the Bernese Alps of Switzerland. The tourist office counts 72 waterfalls there.',
  'It is a U-shaped valley: a flat floor between steep cliffs, shaped by moving glacier ice.',
  'Staubbach Falls drops 297 meters. Its water spreads into spray as it falls.',
  'Life changes with height: valley meadows, then forest, then high pasture, then bare rock, then snow and ice.',
  'Air cools about 6.5°C for every 1,000 meters you go up, on average.',
  'The Wengernalp Railway opened in 1893. A toothed rail lets the train climb to Kleine Scheidegg, 2,061 meters high.',
  'Animals graze on the high pastures between May and October, and their milk is made into cheese.',
  'The Eiger (3,967 m), Mönch (4,107 m) and Jungfrau (4,158 m) stand above the valley. Swiss glaciers lost almost 20 percent of their ice in the five years before October 2026.',
];
export const VOCAB = [
  ['Glacier', 'a large mass of ice that slowly flows downhill'], ['U-shaped valley', 'a valley with a flat floor and steep sides, shaped by ice'], ['Crevasse', 'a deep crack in a glacier'], ['Tree line', 'the height above which it is too cold for trees'],
  ['Alpine pasture', 'high mountain grassland where animals graze in summer'], ['Pass', 'a low place where people can cross between mountains'], ['Scree', 'loose, broken rock lying on a slope'], ['Chalet', 'a wooden mountain house with a wide roof'], ['Rack railway', 'a railway with a toothed rail that helps trains climb steep slopes'],
];
export const RELATED = [
  { href: '../country.html?id=switzerland', title: 'Switzerland', note: 'Country profile, people, land and water.' },
  { href: 'grand-canyon.html', title: 'The Grand Canyon', note: 'Compare a canyon cut by water with a valley shaped by ice.' },
  { href: 'machu-picchu.html', title: 'Machu Picchu', note: 'Another place where people built high in the mountains.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Trees and details added',
  realText: 'The shape and height of the mountains come from public elevation data (Mapzen/Tilezen terrain tiles). About 4,000 buildings, the railways, roads, river, main waterfalls, forests, meadows and glaciers are placed from OpenStreetMap.',
  reconText: 'The map tells us where a building or forest is, not what each one looks like. The style of the houses and churches, every single tree, the cows, flowers, rocks, trains, clouds, sound and light are our own. We sharpened the cliffs and added small gullies, because the height data is too smooth to show them. The lines between height zones are rounded. Real zones are uneven and depend on sun and shade. Rock, grass, snow and wood surfaces use free photo textures from Poly Haven (CC0) taken at other places. Temperatures on the train are estimates.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Swiss Alps! Drag to look around and pick a viewpoint below. Try “Winter,” “Height zones” and “Ride the train,” too.',
  'viewpoint:1': 'Switch to winter. What happens to the waterfall?',
  'viewpoint:2': 'Which letter does this valley look like: U or V?',
  'viewpoint:3': 'Everything in this village came up by train. How would you move a piano here?',
  'viewpoint:5': 'Remember the Ground number here. You will need it for a field task.',
  'viewpoint:6': 'Can you believe there is a railway inside that mountain?',
  'viewpoint:7': 'Compare the ice with the snow. Which one has cracks?',
  'task:landforms': 'Labels help here. You can turn them on in Settings.',
  'task:climb': 'The train controls show the height as you ride. Jump from the bottom station to the top one.',
  'task:zones': 'Open “Height zones” and choose one to see where it is. Then click it on the mountain.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
