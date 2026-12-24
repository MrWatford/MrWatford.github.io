// Grand Canyon: facts, viewpoints, layers, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-22.
export const SOURCES = {
  stats: { short: 'NPS: Park statistics', title: 'Grand Canyon National Park: Park Statistics', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/grca/learn/management/statistics.htm', note: '278 river miles long; about 1 mile deep on average; about 10 miles from rim to rim on average; river about 300 feet wide on average and about 2,400 feet above sea level at Phantom Ranch; national park since February 26, 1919.' },
  geo: { short: 'NPS: Layered rocks', title: 'Layered Paleozoic Rocks', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/articles/000/grcatime-layered-paleozoic-rock.htm', note: 'The order of the layers and how to recognize them. Used for rock descriptions only, not for the ages it gives.' },
  weather: { short: 'NPS: Weather', title: 'Grand Canyon: Weather', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/grca/learn/nature/weather.htm', note: 'Temperature rises about 5.5°F for each 1,000 feet you go down; summer highs in the 80s on the South Rim and over 100°F by the river.' },
  trail: { short: 'NPS: Bright Angel Trail', title: 'Bright Angel Trail', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/places/000/bright-angel-trail.htm', note: 'Havasupai Gardens is 4.5 miles down the trail; Plateau Point is a 12-mile round trip.' },
  tribes: { short: 'NPS: Associated Tribes', title: 'Grand Canyon: Associated Tribes', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/grca/learn/historyculture/associated-tribes.htm', note: 'Eleven tribes have ties to the canyon, including the Havasupai, Hopi, Hualapai, Navajo, Paiute, Zuni and Yavapai-Apache.' },
  gardens: { short: 'NPS: Havasupai Gardens', title: 'Indian Garden Now Officially Called Havasupai Gardens', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/grca/learn/news/indian-garden-officially-renamed-to-havasupai-gardens.htm', note: 'The Havasupai lived here until the park forced them out; the last resident, Captain Burro, was removed in 1928. Renamed in November 2022 at the tribe’s request.' },
  bridge: { short: 'NPS: 1928, A Bridge Worthy', title: '1928: A Bridge Worthy', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/articles/bridgeworthy.htm', note: 'How the Kaibab Suspension Bridge was built, including the 42 men who carried each long cable down the trail.' },
  asce: { short: 'ASCE: Kaibab Bridge', title: 'Kaibab Trail Suspension Bridge', publisher: 'American Society of Civil Engineers', url: 'https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/kaibab-trail-suspension-bridge', note: 'The bridge is 440 feet long and a National Historic Civil Engineering Landmark.' },
  powell: { short: 'NPS: Explorers', title: 'Grand Canyon: Explorers', publisher: 'U.S. National Park Service', url: 'https://www.nps.gov/grca/learn/historyculture/explorers.htm', note: 'John Wesley Powell’s 1869 river trip in four small wooden boats.' },
  strata: { short: 'Geology of the Grand Canyon area', title: 'Geology of the Grand Canyon area', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Geology_of_the_Grand_Canyon_area', note: 'Rock types, colors and thicknesses, which layers make cliffs or slopes, and why the gray Redwall looks red. Not used for the ages it gives.' },
  aig: { short: 'Answers in Genesis', title: 'Grand Canyon Facts', publisher: 'Answers in Genesis', url: 'https://answersingenesis.org/geology/grand-canyon-facts/', note: 'Creation geologists explain the layers and the carving of the canyon by the Flood described in Genesis and its aftermath.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry; U.S. data from USGS 3DEP', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of all the land in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Trails, river, bridges, roads and buildings', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Paths of the trails and river and positions of places, downloaded 2026-12-22.' },
};

// rim to river. c = color used in the layer chart
export const LAYERS = [
  { n: 'Kaibab Limestone', k: 'Limestone', shape: 'Ledges and cliffs', c: '#cdbb98', t: 'The rim you stand on. It is cream to gray, 300 to 400 feet thick, and forms ledgy cliffs. It holds fossils of sea animals, more than a mile above today’s sea level.' },
  { n: 'Toroweap Formation', k: 'Limestone and sandstone', shape: 'Slopes with a cliff between', c: '#c2a37c', t: 'Yellowish, red and gray beds. Trees and bushes often hide it, so look for a green, bushy strip just below the rim cliffs.' },
  { n: 'Coconino Sandstone', k: 'Sandstone', shape: 'Bold cliff', c: '#e6d3a8', t: 'The bright, cream-colored band that circles the canyon like a bathtub ring. In places it is up to 600 feet thick.' },
  { n: 'Hermit Formation', k: 'Shale and siltstone', shape: 'Slope', c: '#a4502f', t: 'Soft, rusty-red rock. It crumbles into a slope and washes down, staining the cliffs below it.' },
  { n: 'Supai Group', k: 'Sandstone, siltstone and limestone', shape: 'Stair steps', c: '#b9633f', t: 'A thick stack of hard and soft red beds. The hard beds stick out and the soft ones wear back, so it looks like a giant staircase.' },
  { n: 'Redwall Limestone', k: 'Limestone', shape: 'Huge cliff', c: '#c4714d', t: 'A sheer wall 400 to 800 feet thick. The rock is really gray! Red mud washing down from the layers above has painted it.' },
  { n: 'Muav Limestone', k: 'Limestone', shape: 'Ledgy cliffs', c: '#b59a72', t: 'Thin beds of gray limestone below the Redwall. The two often join into one tall cliff.' },
  { n: 'Bright Angel Shale', k: 'Shale', shape: 'Gentle slope', c: '#8f8a5e', t: 'Soft, greenish rock. It wears away easily and leaves the wide, nearly flat Tonto Platform halfway down the canyon.' },
  { n: 'Tapeats Sandstone', k: 'Sandstone', shape: 'Low cliff', c: '#96704a', t: 'A brown, ledgy cliff 100 to 325 feet thick. It forms the edge of the inner gorge.' },
  { n: 'Vishnu basement rocks', k: 'Schist and granite', shape: 'Dark, craggy gorge', c: '#4e423f', t: 'The dark rock at the bottom. It was heated, squeezed and tilted on edge, and pink granite cuts through it. The flat layers rest on top.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'The Great View', short: 'A canyon ten miles across', kicker: 'Hopi Point, South Rim', hour: 17.6,
    view: view([-3126, 2159.2, 1196], [-1560, 1560, -670]),
    art: ART('<path d="M0 22h70l8 14h26l6 16h30l8 22h20l10-20h26l8-18h30l6-14h72"/><path d="M0 34h66M0 48h96M236 36h84M226 52h94M148 74c10 8 16-6 26 2"/>'),
    body: [
      'You are standing on the South Rim in Arizona. The ground suddenly drops away, and the far rim is about 10 miles (16 km) from this one.',
      'The canyon is 278 river miles long. On average it is about 1 mile deep.',
      'The Colorado River runs along the bottom. From up here it looks like a thread, but it is about 300 feet wide.',
    ],
    stat: [['278 miles', 'length along the river (NPS)'], ['about 1 mile', 'average depth (NPS)'], ['1919', 'became a national park (NPS)']],
    look: 'the river. How many bends of it can you find?',
    sources: ['stats', 'tilezen'] },
  { name: 'Read the Layers', short: 'Cliffs, slopes and stair steps', kicker: 'Yavapai Point', hour: 15.6,
    view: view([434, 2166.4, 2240], [930, 1590, 250]),
    art: ART('<path d="M20 14h90v12h16v10h22l14 14h8v12h30l24 14h76"/><path d="M20 26h106M20 36h128M20 50h142M20 62h180"/>'),
    body: [
      'The walls are stacked like a layer cake. Each layer is a different kind of rock, and you can follow the same layer all the way around the canyon.',
      'Hard rock, such as limestone and sandstone, breaks off in blocks and leaves steep cliffs. Soft rock, such as shale, crumbles and leaves slopes.',
      'Press “Rock layers” under the title. Choose a layer, and it will light up across the whole canyon.',
    ],
    look: 'the bright cream band near the top. That is the Coconino Sandstone.',
    sources: ['geo', 'strata'] },
  { name: 'The Trail Down', short: 'Switchbacks on Bright Angel', kicker: 'Bright Angel Trail', hour: 9.4,
    view: view([-1420, 2010, 2360], [-1790, 1790, 2590]),
    art: ART('<path d="M40 12l190 10-170 12 180 12-160 12 170 12-120 12"/><path d="M250 20v60M30 16v68"/>'),
    body: [
      'How do you get down a cliff? You zigzag. Each zigzag is called a switchback. It makes the path longer but much less steep.',
      'The Bright Angel Trail follows a big crack in the rock called a fault. The rock there is broken, so it makes a natural way down through the cliffs. Native people used this route long before it had an English name.',
      'It gets hotter as you go down, about 5.5°F for every 1,000 feet. Press “Hike the trail” to try it.',
    ],
    stat: [['5.5°F', 'warmer for each 1,000 feet down (NPS)'], ['4.5 miles', 'trail to Havasupai Gardens (NPS)']],
    look: 'the pale zigzag line of the trail.',
    sources: ['trail', 'weather', 'osm'] },
  { name: 'O’Neill Butte', short: 'A tower left behind', kicker: 'Near the South Kaibab Trail', hour: 16.6,
    view: view([2820, 1912, 2440], [2660, 1745, 1517]),
    art: ART('<path d="M20 84c40 0 50-20 70-24h10V44h12V30h16V18h50v12h16v14h12v16h10c20 4 40 24 80 24"/>'),
    body: [
      'A butte (say “byoot”) is a steep hill with a small, flat top. This one was once joined to the wall behind you.',
      'Hard red beds on top act like a hat. They protect the softer rock below, while everything around them has worn away.',
      'The canyon has dozens of buttes and larger “temples.” Many were named after gods and temples from around the world.',
    ],
    look: 'the stair-step red cliffs of the Supai Group on its sides.',
    sources: ['strata', 'geo', 'osm'] },
  { name: 'Plateau Point', short: 'A flat step above the gorge', kicker: 'Tonto Platform', hour: 10.2,
    view: view([302, 1158, -926], [830, 900, -1620]),
    art: ART('<path d="M0 30h128l10 14 14 6 6 26h12l8-22 16-8 10-16h116"/><path d="M0 40h124M206 40h114"/>'),
    body: [
      'You are now more than half a mile below the rim. This wide, gentle step is called the Tonto Platform. Soft Bright Angel Shale wore back and left it.',
      'Then the land drops again into the inner gorge. Its dark rock is very different from the flat layers above.',
      'A spring waters a green spot nearby called Havasupai Gardens. Havasupai families lived and farmed there until the park forced them to leave; the last man was removed in 1928. In 2022 the place was given their name, at the tribe’s request.',
    ],
    stat: [['11', 'tribes with ties to the canyon (NPS)']],
    look: 'the sharp edge where the flat step ends and the dark gorge begins.',
    sources: ['geo', 'gardens', 'tribes'] },
  { name: 'The Colorado River', short: 'Bridges at the bottom', kicker: 'Near Phantom Ranch', hour: 11.6,
    view: view([2588, 744.5, -1646], [2790, 752, -1786]),
    art: ART('<path d="M20 30v40M300 30v40"/><path d="M20 32c80 40 200 40 280 0M20 60h280"/><path d="M60 47v13M100 57v3M220 57v3M260 47v13"/><path d="M0 82c40-8 60 6 100 0s60 6 100 0 60 6 120-2"/>'),
    body: [
      'The river is about 2,400 feet above sea level here. The rim is almost a mile higher.',
      'The dark bridge is the Kaibab Suspension Bridge, finished in 1928. It is 440 feet long. There was no road, so 42 men walked in single file with each heavy cable on their shoulders. Most or all of them were Havasupai.',
      'In 1869 John Wesley Powell led a trip down this river in four small wooden boats. No one in his group knew what was around the next bend.',
    ],
    stat: [['440 ft', 'length of the bridge (ASCE)'], ['300 ft', 'average width of the river (NPS)']],
    look: 'white water. Rapids form where side canyons have dumped boulders into the river.',
    sources: ['bridge', 'asce', 'powell', 'stats'] },
  { name: 'Temples of Stone', short: 'Zoroaster and its neighbors', kicker: 'Above the north side', hour: 16.9,
    view: view([4150, 2130, -1750], [6450, 1800, -3700]),
    art: ART('<path d="M10 84c30-4 50-24 70-30h12V40h14V28l20-16 20 16v12h14v14h12c10 4 20 20 40 24"/><path d="M200 84c10-10 20-20 30-22V46h8V36h30v10h8v16c10 2 20 12 40 22"/>'),
    body: [
      'The tall point ahead is Zoroaster Temple. Its cream-colored cap is Coconino Sandstone, the same band you saw below the South Rim.',
      'It is a leftover piece of a layer that once stretched across this whole space. Think how much rock had to be carried away to leave it standing alone.',
      'The North Rim is about 1,000 feet higher than the South Rim. Snow and rain there drain toward the canyon, so its side canyons are longer.',
    ],
    stat: [['7,000 ft', 'average height, South Rim (NPS)'], ['8,000 ft', 'average height, North Rim (NPS)']],
    look: 'the same color bands on every temple, at nearly the same heights.',
    sources: ['stats', 'strata', 'osm'] },
  { name: 'How Did It Form?', short: 'Clues in the rock', kicker: 'High above the canyon', hour: 16.2,
    view: view([-900, 3050, 4300], [700, 1300, -1400]),
    art: ART('<path d="M0 24h110c10 0 16 50 30 50h40c14 0 20-50 30-50h110"/><path d="M0 38h118M202 38h118M0 52h124M196 52h124"/><path d="M150 14c0-8 14-8 14 0s-7 8-7 14M157 34v1"/>'),
    body: [
      'Look at the clues. The layers are made of sand, mud and lime, stacked one on top of another. Later, water cut down through them. Fossils of sea animals are found even at the rim.',
      'The Bible describes a worldwide Flood in Genesis 6–8. Creation geologists see the canyon as strong evidence for it. A great flood could spread mud and sand over huge areas, bury sea creatures on land, and then carve deeply as the water drained away.',
      'They also point out that many layers meet in flat, smooth lines, with little wearing away between them. That fits layers laid down quickly, one after another. Many other scientists explain the canyon with slow changes over a much longer time.',
    ],
    look: 'how flat and straight the layers are, even where they are miles apart.',
    sources: ['aig', 'geo'] },
];
export { view };

export const QUIZ = [
  { q: 'Why does the canyon wall look like cliffs and slopes, one after another?', c: ['People cut steps into it', 'Hard rock leaves cliffs, and soft rock wears into slopes', 'Every layer is the same kind of rock', 'Ice covers the slopes'], a: 1, why: 'Limestone and sandstone are hard and stand up as cliffs. Shale is soft and crumbles into slopes.' },
  { q: 'What happens to the temperature as you hike down to the river?', c: ['It gets warmer', 'It gets colder', 'It stays the same', 'It drops below freezing'], a: 0, why: 'It warms by about 5.5°F for each 1,000 feet you go down.' },
  { q: 'The Redwall Limestone is really gray. Why does it look red?', c: ['It is painted by park rangers', 'It is hot', 'Red mud washes down from the layers above', 'Red moss covers it'], a: 2, why: 'The Hermit and Supai layers above are red. Rain washes their color down over the Redwall.' },
];

export const OBJECTIVE = 'Read rock layers and landforms from a 3D model, measure the depth of the canyon, and explain how hard and soft rock shape its walls.';
export const SUMMARY = [
  'The Grand Canyon is in northern Arizona. It is 278 river miles long, about 10 miles wide on average, and about 1 mile deep (National Park Service).',
  'The Colorado River runs along the bottom, about 2,400 feet above sea level at Phantom Ranch.',
  'Hard limestone and sandstone make cliffs. Soft shale makes slopes and the wide Tonto Platform.',
  'You can match the same rock layers from one side of the canyon to the other.',
  'It gets about 5.5°F warmer for each 1,000 feet you go down.',
  'Eleven tribes have ties to the canyon. Havasupai people lived and farmed at Havasupai Gardens until the park forced them out.',
  'Creation geologists explain the layers and the carving by the Flood in Genesis and the water that drained away after it.',
];
export const VOCAB = [
  ['Canyon', 'a deep valley with steep sides'], ['Rim', 'the top edge of a canyon'], ['Butte', 'a steep hill with a small, flat top'], ['Plateau', 'a large area of high, mostly flat land'],
  ['Erosion', 'the wearing away and moving of rock and soil by water, wind or ice'], ['Sediment', 'sand, mud and bits of rock carried and dropped by water or wind'],
  ['Limestone', 'a rock often made of shells and lime mud'], ['Shale', 'a soft rock made of hardened mud'], ['Switchback', 'a zigzag in a trail that makes a steep climb easier'],
];
export const RELATED = [
  { href: '../usa/state.html?id=arizona', title: 'Arizona (U.S. Explorer)', note: 'State facts, map and places to see.' },
  { href: '../usa/games/park-ranger.html', title: 'Park Ranger game', note: 'Find national parks on the map.' },
  { href: '../country.html?id=united-states-of-america', title: 'United States of America', note: 'Country profile, land and water.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and river', recon: 'Colors and plants added',
  realText: 'The shape and height of the canyon come from U.S. Geological Survey elevation data (through Mapzen/Tilezen terrain tiles). The trails, river, bridges, roads and buildings are placed from OpenStreetMap.',
  reconText: 'The rock colors were added by code. We placed each layer from published thicknesses, then slid it up or down until it matched the real cliffs and slopes and known spots such as Cedar Ridge and Plateau Point. A layer edge may still be off by about 100 feet or more, most of all far from the South Kaibab and Bright Angel Trails. Small ledges, rim rocks, bushes, trees, rapids, building shapes, clouds, sound and light are our own. Rock, soil and leaf surfaces use free photo textures from Poly Haven (CC0) taken at other places, and the plants are stand-ins, not the real species. Hike temperatures are estimates for a summer afternoon.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Grand Canyon! Drag to look around and pick a viewpoint below. Try “Rock layers” and “Hike the trail” too.',
  'viewpoint:1': 'Try the “Rock layers” button now. Which layer makes the tallest single cliff?',
  'viewpoint:2': 'Real hikers say: going down is optional, but coming back up is not!',
  'viewpoint:4': 'Look up. You came all the way down from that far rim.',
  'viewpoint:5': 'Remember the Ground number here. You will need it for a field task.',
  'viewpoint:7': 'What clues would you look for if you wanted to know how this canyon formed?',
  'task:landforms': 'Labels help here. You can turn them on in Settings.',
  'task:depth': 'Use the Ground number at the top of the screen. It shows how high the land is under your camera.',
  'task:rock': 'Open “Rock layers” and choose a layer to see where it is. Then click on it in the canyon.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
