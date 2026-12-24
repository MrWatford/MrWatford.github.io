// The Panama Canal: facts, viewpoints, lock steps, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-23.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  canal: { short: 'Panama Canal', title: 'Panama Canal', publisher: 'Wikipedia', url: WP('Panama_Canal'), note: '82 km long. Gatun Lake is about 26 m above the sea. Opened August 15, 1914. About 200 million liters of fresh water for each ship. Panama took full control on December 31, 1999. Deaths during building: about 5,600 in the United States period; more than 22,000 estimated in the French period.' },
  locks: { short: 'Panama Canal locks', title: 'Panama Canal locks', publisher: 'Wikipedia', url: WP('Panama_Canal_locks'), note: 'Chambers 33.53 m wide and 320 m long. Water moves by gravity through tunnels in the walls. Gate leaves are 2.13 m thick and 19.81 m wide; the heaviest weighs 662 tons (metric). A chamber can fill in as little as ten minutes. How the towing locomotives work.' },
  expansion: { short: 'Panama Canal expansion', title: 'Panama Canal expansion project', publisher: 'Wikipedia', url: WP('Panama_Canal_expansion_project'), note: 'New locks opened June 26, 2016. Chambers 427 m long and 55 m wide. Water-saving basins reuse about 60% of the water.' },
  cut: { short: 'Culebra Cut', title: 'Culebra Cut', publisher: 'Wikipedia', url: WP('Culebra_Cut'), note: '12.6 km long. The lowest point of the ridge was 64 m above the sea and was dug down to 12 m. Landslides. About 6,000 workers were digging here at one time.' },
  gatun: { short: 'Gatun Lake', title: 'Gatun Lake', publisher: 'Wikipedia', url: WP('Gatun_Lake'), note: 'Made in 1913 by damming the Chagres River. It also gives drinking water to Panama City and Colón.' },
  centennial: { short: 'Centennial Bridge', title: 'Centennial Bridge, Panama', publisher: 'Wikipedia', url: WP('Centennial_Bridge,_Panama'), note: 'Opened in 2004. Two towers, each 184 m tall. Main span 420 m; the road is 80 m above the water.' },
  centStruct: { short: 'Structurae: Centennial Bridge', title: 'Centennial Bridge (2004)', publisher: 'Structurae', url: 'https://structurae.net/en/structures/centennial-bridge-2004', note: 'Two towers hold one row of cables along the middle of the road.' },
  americas: { short: 'Bridge of the Americas', title: 'Bridge of the Americas', publisher: 'Wikipedia', url: WP('Bridge_of_the_Americas'), note: 'Opened October 12, 1962. 1,654 m long. 61.3 m of room for ships at high tide. Highest point 117 m.' },
  ancon: { short: 'Ancón Hill', title: 'Ancon Hill', publisher: 'Wikipedia', url: WP('Ancon_Hill'), note: '199 m high, with a large flag of Panama on top.' },
  climate: { short: 'Panama City climate', title: 'Panama City', publisher: 'Wikipedia', url: WP('Panama_City'), note: 'About 1,900 mm of rain in a year. A rainy season and a shorter dry season.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of all the land in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Locks, gates, water, forests, roads, bridges, buildings and hills', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-23. More than 20,000 buildings come from this map.' },
};

export const STEPS = [
  { n: 'Drive in', k: 'Step 1', t: 'The ship moves in from the ocean side with its own engines. The silver machines on the walls are called mules. Their cables keep the ship in the middle.' },
  { n: 'Close the gates', k: 'Step 2', t: 'Huge steel gates swing shut behind the ship. They meet in a V shape that points at the high water. The high water pushes them tightly together.' },
  { n: 'Let the water in', k: 'Step 3', t: 'We cut the lock open so you can look inside. Water runs downhill through tunnels in the walls and comes up through holes in the floor. The ship floats up. No pumps are needed!' },
  { n: 'Open and go', k: 'Step 4', t: 'Now the water is the same height on both sides of the next gates, so they can open. The ship moves on into the next chamber.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
/** The three sets of locks: a point on the center line and the direction ships go up. at(lock, across, along, height) -> world position. */
export const LOCKS = { mir: [377.2, -172.3, -0.6949, -0.7191], ped: [-1890.9, -2397.7, -0.7437, -0.6685], coc: [678.4, 1507.3, -0.6152, -0.7884] };
export const at = (k, x, s, y) => { const [ox, oz, ux, uz] = LOCKS[k]; return [ox + ux * s + uz * x, y, oz + uz * s - ux * x]; };
const M = (x, s, y) => at('mir', x, s, y), P = (x, s, y) => at('ped', x, s, y), C = (x, s, y) => at('coc', x, s, y);
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;
const SHIP = '<path d="M70 58h170l12-12H92l-6-14H70z"/><path d="M104 46V28h22v18M130 46V32h22v14M156 46V26h22v20M182 46V32h22v14"/>';

export const VIEWPOINTS = [
  { name: 'Miraflores Locks', short: 'A staircase made of water', kicker: 'The Pacific end of the canal', hour: 8.6,
    view: view(M(-84, -520, 88), M(-14, 0, 2)),
    art: ART(`<path d="M10 78h90V60h90V42h120"/><path d="M100 60V48M190 42V30"/><path d="M30 78v-8h40l6-8"/>`),
    body: [
      'The Panama Canal is a shortcut for ships. It cuts across the country of Panama and joins the Atlantic Ocean and the Pacific Ocean. It is 82 kilometers (51 miles) long.',
      'Before the canal opened in 1914, ships had to sail all the way around South America.',
      'The middle of the canal is higher than the sea. So ships need a kind of elevator. That is what these locks are. Each lock lifts a ship with water.',
    ],
    stat: [['82 km', 'length of the canal'], ['1914', 'year it opened']],
    look: 'the water. Can you see that it is higher on one side of a gate than on the other?',
    sources: ['canal', 'locks', 'osm'] },
  { name: 'Beside the Ship', short: 'It barely fits!', kicker: 'On the lock wall at Miraflores', hour: 9.2,
    view: view(M(-60, -52, 13.2), M(-32, -130, 16)),
    art: ART(SHIP),
    body: [
      'Each chamber is a giant concrete box. It is 33.5 meters (110 feet) wide and 320 meters (1,050 feet) long. Big ships fit with less than a meter to spare on each side!',
      'The silver machines on the tracks are towing locomotives. People call them mules. They do not pull the ship along. Their cables keep it in the middle and help it stop.',
      'A very big ship uses eight mules.',
    ],
    stat: [['33.5 m', 'width of a chamber'], ['8', 'mules for a big ship']],
    look: 'the gap between the ship and the wall.',
    sources: ['locks'] },
  { name: 'The Giant Gates', short: 'Steel doors as tall as a building', kicker: 'The sea gates at Miraflores', hour: 9.4,
    view: view(M(-3.6, -423, 14.6), M(-25.5, -340, 3)),
    art: ART('<path d="M60 86V10M260 86V10M60 20l100 14 100-14M60 86l100-6 100 6"/><path d="M160 34v46M60 36l100 12 100-12M60 54l100 8 100-8M60 70l100 4 100-4"/>'),
    body: [
      'Each gate has two steel doors. One door is about 20 meters (65 feet) wide and 2 meters (7 feet) thick. The heaviest weighs 662 metric tons.',
      'When the doors close, they make a V. The V points toward the high water. The harder the water pushes, the tighter the doors shut.',
      'The tallest gates are here at Miraflores, because tides make the Pacific Ocean rise and fall a lot.',
    ],
    stat: [['about 2 m', 'thickness of a gate'], ['662 t', 'weight of the heaviest door']],
    look: 'the walkway on top of the gates. Workers can cross here when they are closed.',
    sources: ['locks'] },
  { name: 'One More Step', short: 'Up to the level of the lake', kicker: 'Pedro Miguel Locks', hour: 10,
    view: view(P(-230, -470, 120), P(-4, 40, 24)),
    art: ART('<path d="M0 66h150V40h170"/><path d="M150 40V26"/><path d="M60 66v-8h44l6-8M200 40v-8h50l6-8"/>'),
    body: [
      'Miraflores has two steps. After it comes a small lake, and then this lock, called Pedro Miguel. It has one more step.',
      'Now the ship is about 26 meters (85 feet) above the ocean. That is as high as an eight-story building!',
      'The ship stays at this height across the middle of Panama. At the other end, three steps take it back down to the sea.',
    ],
    stat: [['26 m', 'height above the sea'], ['3 up, 3 down', 'steps in one trip']],
    look: 'a ship going the other way. It is being lowered while others are lifted.',
    sources: ['locks', 'canal'] },
  { name: 'The Culebra Cut', short: 'A path cut through a mountain ridge', kicker: 'Below the Centennial Bridge', hour: 8.4,
    view: view([-3700, 66, -3480], [-4430, 92, -4030]),
    art: ART('<path d="M0 30c40 4 70 12 90 40h140c20-28 50-36 90-40"/><path d="M110 74V6M210 74V6M20 44h280M110 8L40 44M110 8l50 36M110 18L66 44M110 18l32 26M210 8l-50 36M210 8l70 36M210 18l-32 26M210 18l44 26"/>'),
    body: [
      'A ridge of hills stood in the way of the canal. Workers dug a path 12.6 kilometers (7.8 miles) long right through it. It is called the Culebra Cut.',
      'It was hard and dangerous work. Rain turned the clay to mud, and whole hillsides slid down into the cut.',
      'Accidents and diseases like yellow fever and malaria killed many workers: about 5,600 while the United States was building, and perhaps 22,000 when France tried first. Many of them came from islands in the Caribbean.',
      'The bridge is the Centennial Bridge. Its two towers are 184 meters (604 feet) tall.',
    ],
    stat: [['12.6 km', 'length of the cut'], ['about 6,000', 'people digging here at one time']],
    look: 'the steps in the hillsides. They help stop landslides.',
    sources: ['cut', 'canal', 'centennial', 'centStruct'] },
  { name: 'The Bigger Locks', short: 'New locks that save water', kicker: 'Cocolí Locks, opened in 2016', hour: 9.6,
    view: view([1212.5, 150, 1509.1], [688.8, 15, 1423.1]),
    art: ART('<path d="M14 26h292v20H14zM110 26v20M208 26v20"/><path d="M14 54h84v8H14zM14 65h84v8H14zM14 76h84v8H14zM112 54h84v8h-84zM112 65h84v8h-84zM112 76h84v8h-84zM210 54h84v8h-84zM210 65h84v8h-84zM210 76h84v8h-84z"/>'),
    body: [
      'Ships kept getting bigger, and many could not fit in the old locks. So Panama built new ones. They opened on June 26, 2016.',
      'These chambers are 427 meters (1,400 feet) long and 55 meters (180 feet) wide. Their gates roll sideways like sliding doors.',
      'The nine pools beside the locks save water. They store water from the chambers and use it again. About 60 percent of the water is used more than once.',
    ],
    stat: [['55 m', 'width of a new chamber'], ['about 60%', 'of the water is reused']],
    look: 'the pools. How many are next to each chamber?',
    sources: ['expansion', 'osm'] },
  { name: 'Bridge of the Americas', short: 'The gate to the Pacific', kicker: 'Where the canal meets the sea', hour: 8.8,
    view: view([3890, 20, 6200], [3440, 62, 5740]),
    art: ART('<path d="M0 50h320"/><path d="M80 66c20-34 50-52 80-52s60 18 80 52"/><path d="M80 66c26-24 50-38 80-38s54 14 80 38M100 48v2M120 32v18M140 24v26M160 20v30M180 24v26M200 32v18"/><path d="M80 66v22M240 66v22"/>'),
    body: [
      'Ships from the Pacific Ocean pass under this bridge to enter the canal. It opened in 1962 and is 1,654 meters (about one mile) long.',
      'There must be room for tall ships. At high tide, there are still 61 meters (201 feet) between the water and the bridge.',
      'North America and South America are joined by the narrow land of Panama. The canal cuts across it, and bridges like this one connect the two sides again.',
    ],
    stat: [['1962', 'year it opened'], ['61 m', 'room for ships at high tide']],
    look: 'ships waiting in the bay for their turn.',
    sources: ['americas', 'canal'] },
  { name: 'The City by the Canal', short: 'Towers beside the sea', kicker: 'Ancón Hill, 199 m', hour: 15.9,
    view: view([5042, 217, 4070], [8000, 72, 2180]),
    art: ART('<path d="M0 78h320"/><path d="M120 78V40h14v38M140 78V24h16v54M162 78V34h12v44M180 78V12h16v66M202 78V30h14v48M222 78V20h14v58M242 78V42h16v36M264 78V34h14v44"/><path d="M40 78V14M40 14l34 8-34 10"/>'),
    body: [
      'This is Panama City, the capital of Panama. Ancón Hill, where you are standing, is 199 meters (654 feet) high. A huge flag of Panama flies here.',
      'For most of the 1900s, the United States ran the canal and the land around it. At noon on December 31, 1999, Panama took over the whole canal.',
      'The canal needs rain. Every ship uses about 200 million liters (52 million gallons) of fresh water from Gatun Lake. People in Panama City and Colón drink water from that lake, too.',
    ],
    stat: [['1999', 'Panama took full control'], ['200 million liters', 'fresh water for each ship']],
    look: 'the difference between the dry season and the rainy season. Try both buttons.',
    sources: ['ancon', 'canal', 'gatun', 'climate'] },
];

export const QUIZ = [
  { q: 'What lifts a ship in a lock?', c: ['A crane', 'Water that flows in under it', 'The mules', 'Strong wind'], a: 1, why: 'Water runs downhill into the chamber, and the ship floats up with it.' },
  { q: 'What does a mule do?', c: ['Keeps the ship in the middle', 'Opens the gates', 'Fills the chamber', 'Digs the canal'], a: 0, why: 'Cables from the mules hold the ship steady between the walls. The ship uses its own engines to move ahead.' },
  { q: 'Why do people want to save the water in Gatun Lake?', c: ['It is salty', 'Ships need it, and people drink it', 'It is too deep', 'It is only for fish'], a: 1, why: 'Each ship uses about 200 million liters, and the same lake gives drinking water to two cities.' },
];

export const OBJECTIVE = 'Explain how a lock uses water and gravity to lift a ship, measure how high a ship is lifted, and describe how the canal changed the land and connects two oceans.';
export const SUMMARY = [
  'The Panama Canal is a shortcut between the Atlantic Ocean and the Pacific Ocean. It is 82 kilometers (51 miles) long.',
  'It opened on August 15, 1914.',
  'Locks lift ships about 26 meters (85 feet) up to Gatun Lake and lower them again on the other side.',
  'Gravity moves the water. It runs downhill through tunnels, so no pumps are needed to fill a chamber.',
  'Towing locomotives called mules keep big ships in the middle of the old locks.',
  'Workers dug the Culebra Cut through a ridge. Landslides, accidents and disease made the work deadly.',
  'Bigger locks opened in 2016. Their side pools reuse about 60 percent of the water.',
  'Panama has had full control of the canal since December 31, 1999.',
];
export const VOCAB = [
  ['Canal', 'a waterway that people dig'], ['Lock', 'a chamber with gates that lifts or lowers ships with water'], ['Chamber', 'the big box inside a lock where the ship waits'], ['Mitre gate', 'two doors that close in a V shape'],
  ['Mule', 'a towing locomotive that keeps a ship steady with cables'], ['Isthmus', 'a narrow strip of land that joins two larger lands'], ['Gravity', 'the pull that makes water run downhill'], ['Culvert', 'a tunnel that carries water'], ['Landslide', 'rock and soil that slide down a slope'],
];
export const RELATED = [
  { href: '../country.html?id=panama', title: 'Panama', note: 'Country profile, people, land and water.' },
  { href: 'milford-sound.html', title: 'Milford Sound', note: 'Compare a waterway people dug with one that ice carved.' },
  { href: 'great-wall.html', title: 'The Great Wall', note: 'Compare two giant building projects.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Ships, machines and the inside of the lock are our models',
  realText: 'The shape and height of the land come from public elevation data (Mapzen/Tilezen terrain tiles). The locks, gates, water-saving pools, bridges, forests, roads and more than 20,000 buildings are placed from OpenStreetMap.',
  reconText: 'We modeled the gates, mules, control house, visitor center, bridges and cranes from their published sizes, so small details are our own. The ships are made up and do not belong to a real company. The cut-open lock is a simple drawing: the real tunnels have more branches. Time runs much faster here; a real trip through the canal takes many hours. The sea stays at one height here, but the real tide goes up and down. Building heights are partly estimates. Trees, clouds, rain, light and sound are our own. Rock and ground surfaces use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Panama Canal! Drag to look around. Then press “Lift the ship” to see how a lock works.',
  'viewpoint:0': 'Which way is up? Look for the higher water.',
  'viewpoint:1': 'How close is the ship to the wall?',
  'viewpoint:2': 'Why do the gates make a V and not a flat wall?',
  'viewpoint:3': 'How many steps up has the ship made now?',
  'viewpoint:4': 'Imagine this place before the digging. Where was the top of the ridge?',
  'viewpoint:5': 'Count the pools beside one chamber.',
  'viewpoint:6': 'Would a taller ship still fit under the bridge?',
  'viewpoint:7': 'Press Rainy season. Why is rain good for the canal?',
  'task:parts': 'Look on the center wall between the two lanes.',
  'task:measure': 'Press “Ride a ship.” Watch the number in the box at the bottom.',
  'task:lift': 'Press “Lift the ship” and go through all four steps.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
