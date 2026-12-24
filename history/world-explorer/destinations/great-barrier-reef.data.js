// The Great Barrier Reef at Lizard Island, Australia: facts, viewpoints, parts of the reef, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-24.
import { place } from './engine/reef-site.js?v=56';
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t, AM = 'https://australian.museum/get-involved/amri/lirs/', NO = 'https://oceanservice.noaa.gov/';
export const SOURCES = {
  gbr: { short: 'Australian Museum: Great Barrier Reef', title: 'The Great Barrier Reef', publisher: 'Australian Museum', url: AM + 'great-barrier-reef/', note: 'About 2,300 km long, with about 3,400 reefs and about 300 coral cays. The largest system of coral reefs in the world.' },
  liz: { short: 'Australian Museum: Lizard Island', title: 'Location of the Lizard Island Research Station', publisher: 'Australian Museum', url: AM + 'location-lizard-island-research-station/', note: 'A granite island about 7 square km in size, 30 km from the mainland and 19 km from the outer reefs. The lagoon is about 10 m deep.' },
  lirs: { short: 'Australian Museum: Research station', title: 'About the Lizard Island Research Station', publisher: 'Australian Museum', url: AM + 'about-lirs/', note: 'Founded in 1973.' },
  coral: { short: 'NOAA: Corals are animals', title: 'Are corals animals or plants?', publisher: 'NOAA National Ocean Service', url: NO + 'facts/coral.html', note: 'Corals are animals. They catch food with tiny arms and build hard skeletons.' },
  polyp: { short: 'NOAA: What are corals?', title: 'Corals: What are corals?', publisher: 'NOAA National Ocean Service', url: NO + 'education/tutorial_corals/coral01_intro.html', note: 'Most polyps are no thicker than a nickel. They make cups of limestone.' },
  grow: { short: 'NOAA: How corals grow', title: 'Corals: How do coral reefs form?', publisher: 'NOAA National Ocean Service', url: NO + 'education/tutorial_corals/coral03_growth.html', note: 'Massive corals grow 0.3 to 2 cm a year. Branching corals can grow up to 10 cm a year.' },
  zones: { short: 'NOAA: Parts of a reef', title: 'Corals: How do coral reefs form? Zones', publisher: 'NOAA National Ocean Service', url: NO + 'education/tutorial_corals/coral04_reefs.html', note: 'The reef flat, the reef crest, the buttress zone and the seaward slope.' },
  bleach: { short: 'NOAA: Coral bleaching', title: 'What is coral bleaching?', publisher: 'NOAA National Ocean Service', url: NO + 'facts/coral_bleach.html', note: 'Warm water can make corals push out the algae in their tissues and turn white. A bleached coral is not dead, but it is under stress.' },
  cook: { short: 'Captain Cook’s journal, 1770', title: 'Captain Cook’s Journal During His First Voyage Round the World', publisher: 'Project Gutenberg (edited by W. J. L. Wharton, 1893)', url: 'https://www.gutenberg.org/cache/epub/8106/pg8106-images.html', note: 'Entries for June 11 and August 12 to 14, 1770.' },
  wiki: { short: 'Lizard Island', title: 'Lizard Island', publisher: 'Wikipedia', url: WP('Lizard_Island'), note: 'The Dingaal people and their name for the island, Jiigurru.' },
  clown: { short: 'Australian Museum: Anemones', title: 'Jellyfish, anemones and corals', publisher: 'Australian Museum', url: 'https://australian.museum/learn/animals/jellyfish/', note: 'Clownfish and anemones help each other.' },
  clam: { short: 'National Geographic: Giant clam', title: 'Giant Clam', publisher: 'National Geographic', url: 'https://www.nationalgeographic.com/animals/invertebrates/facts/giant-clam', note: 'Up to 4 feet long and more than 440 pounds. Algae in its tissues make food for it.' },
  turtle: { short: 'NOAA: Green turtle', title: 'Green Turtle', publisher: 'NOAA Fisheries', url: 'https://www.fisheries.noaa.gov/species/green-turtle', note: '3 to 4 feet long and 300 to 350 pounds. Eats mostly seagrass and algae.' },
  cod: { short: 'Potato cod', title: 'Potato grouper', publisher: 'Wikipedia', url: WP('Potato_grouper'), note: 'Up to 200 cm long and 110 kg.' },
  hole: { short: 'Cod Hole', title: 'Cod Hole', publisher: 'Wikipedia', url: WP('Cod_Hole'), note: 'A diving place on the outer reef, known for its potato cod.' },
  manta: { short: 'NOAA: Giant manta ray', title: 'Giant Manta Ray', publisher: 'NOAA Fisheries', url: 'https://www.fisheries.noaa.gov/species/giant-manta-ray', note: 'Wings up to 26 feet across. Eats plankton.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of the islands in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Coastlines, reefs, woods, beaches, buildings and tracks', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-24.' },
};

export const PARTS = [
  { n: 'Lagoon', k: 'Calm water behind the reef', t: 'The reef shelters this water, so it is calm. The floor is white sand. Coral grows in round mounds, like islands in a desert.' },
  { n: 'Reef flat', k: 'Wide and very shallow', t: 'The top of the reef is wide and flat. The water here is only a meter or two deep. Corals stay low because there is no room to grow up.' },
  { n: 'Reef crest', k: 'Where the waves break', t: 'This is the outer edge of the reef top. Waves roll in from the open sea and crash here. Look for the line of white water.' },
  { n: 'Outer slope', k: 'Down into the blue', t: 'Here the reef drops toward deep water. Ridges of coral run down the slope with sandy grooves between them. Big fish swim along it.' },
];

const view = (pos, target) => { const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz); return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI }; };
export { view };
const P = (a, s, y) => { const [x, z] = place(a, s); return [x, y, z]; };
/** Places used by both the words and the 3D scene: outward from the reef edge, along the edge */
export const AT = { clam: [-212, 9], anem: [-211.5, 11.5], diver: [-206, -2.4], boat: [-300, 1640], station: [-1625, 1372], hole: [21517, -298] };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

const PHONE = innerWidth < 700;
export const VIEWPOINTS = [
  { name: 'An Island in a Ring of Reef', short: 'Lizard Island from the air', kicker: 'High above the reef', hour: 10.2,
    view: PHONE ? view([1900, 2300, 7600], [-300, 0, 2000]) : view([2150, 1220, 5350], [-420, 0, 1550]),
    art: ART('<path d="M96 52c14-22 40-34 66-30 26 4 50 14 58 30-10 12-34 16-62 16s-52-4-62-16z"/><path d="M60 56c10-34 56-50 104-48 50 2 92 20 96 48-8 20-54 28-100 28S66 76 60 56z" stroke-dasharray="7 5"/>'),
    body: [
      'You are flying over the largest group of coral reefs in the world. The Great Barrier Reef runs along the coast of Australia for about 2,300 kilometers (1,400 miles). It is made of about 3,400 separate reefs.',
      'This is Lizard Island. The hills are granite, a very hard rock. A ring of living reef grows around the island. A reef that grows along a shore is called a fringing reef.',
      'Pale blue water is shallow. Dark blue water is deep.',
    ],
    stat: [['2,300 km', 'length of the whole reef system'], ['3,400', 'reefs, about']],
    look: 'the white line where waves break on the edge of the reef.',
    sources: ['gbr', 'liz'] },
  { name: 'Cook’s Look', short: 'A hilltop with a famous view', kicker: 'On top of the island', hour: 8.6,
    view: PHONE ? view([-17, 368, 8], [6, 364, -4]) : view([-17, 367, 8], [8, 359.5, -3]),
    art: ART('<path d="M0 84l70-40 40 14 50-42 46 34 40-10 74 44"/><path d="M160 16V4M160 4h14l-4 4 4 4h-14"/><path d="M214 22h26M252 18h22M286 22h24" stroke-dasharray="6 4"/>'),
    body: [
      'In August 1770, James Cook climbed this hill. His ship, the Endeavour, had been trapped among the reefs for weeks. In June it had even struck one and nearly sank.',
      'From up here he saw waves breaking on a long line of reefs far out to sea. He also saw gaps between them. Two days later he sailed out through a gap.',
      'He named the island after its lizards. But people already knew this place well. The Dingaal people call the island Jiigurru.',
    ],
    stat: [['Aug 12, 1770', 'day Cook climbed the hill'], ['2 days', 'until he sailed out']],
    look: 'thin white lines near the horizon. That is the outer reef.',
    sources: ['cook', 'wiki', 'lirs'] },
  { name: 'The Blue Lagoon', short: 'Water as clear as glass', kicker: 'Beside the beach', hour: 11.4,
    view: PHONE ? view([-317, 6, 1666], [-298, 3.4, 1638]) : view([-321, 4.6, 1671], [-296, 0.4, 1636]),
    art: ART('<path d="M110 44h92l-12 14h-66z"/><path d="M130 44V30h40v14"/><path d="M0 60h320"/><path d="M118 80c20-6 58-6 78 0" stroke-dasharray="4 4"/>'),
    body: [
      'The reef and three smaller islands shelter this lagoon. It is about 10 meters (33 feet) deep in the middle.',
      'Look at the shadow under the boat. The water is so clear that the boat seems to float in the air!',
      'Scientists come here from many countries. The Lizard Island Research Station opened in 1973. It is run by the Australian Museum, and its scientists study how the reef works and how to care for it.',
    ],
    stat: [['10 m', 'depth of the lagoon, about'], ['1973', 'year the station began']],
    look: 'dark spots under the water. Each one is a mound of coral.',
    sources: ['liz', 'lirs'] },
  { name: 'The Coral Garden', short: 'A city built by tiny animals', kicker: 'Under the water', hour: 11.6,
    view: PHONE ? view(P(-213, -3, -5.4), P(-200, -7.5, -4.4)) : view(P(-214.5, -2.5, -6.0), P(-200, -7.5, -6.5)),
    art: ART('<path d="M40 88V60c0-10 10-10 10-20M40 66c-8-4-10-12-10-22M56 88V66c6-4 10-10 10-22"/><path d="M110 88V56h-26c10-12 70-12 80 0h-26v32"/><path d="M200 88c0-26 56-26 56 0M210 80c4-10 14-12 18-4M232 78c4-10 14-8 18 2"/>'),
    body: [
      'Corals can look like bushes, tables or rocks. But a coral is an animal! In fact it is a crowd of tiny animals called polyps. Most polyps are no thicker than a nickel.',
      'Each polyp builds a little cup of limestone around itself. Over many years, all those cups make a reef.',
      'Tiny algae live inside the polyps and use sunlight to make food for them. Branching corals can grow up to 10 centimeters (4 inches) a year. Boulder corals grow only 2 centimeters or less.',
    ],
    stat: [['Animal', 'what a coral is'], ['10 cm', 'most a branching coral grows in a year']],
    look: 'three shapes: branches, flat tables and round boulders.',
    sources: ['coral', 'polyp', 'grow'] },
  { name: 'Reef Neighbors', short: 'A clam, a clownfish and a turtle', kicker: 'On the lagoon floor', hour: 12.2,
    view: view(P(-215.0, 7.6, -6.75), P(-210.8, 10.5, -7.95)),
    art: ART('<path d="M70 60c10-26 20-8 28-22 8 14 14-8 24 4 10-12 16 8 24-4 8 14 18-4 24 22-20 24-80 24-100 0z"/><path d="M216 70c-10-20-4-34 4-44M228 70c-4-18 0-32 6-46M240 70c2-18 6-30 14-42"/><path d="M268 40c10-8 24-8 32 0-8 8-22 8-32 0zM268 40l-8-6v12z"/>'),
    body: [
      'Giant clams can grow 4 feet (1.2 meters) long and weigh more than 440 pounds. Algae live in the clam’s colorful skin and make food for it, just as they do in coral.',
      'The orange fish are clownfish. The anemone’s stinging arms keep them safe, and the clownfish help the anemone too. God made these two very different creatures to help each other.',
      'A green sea turtle may swim by. It eats mostly seagrass and algae. A grown one weighs 300 to 350 pounds.',
    ],
    stat: [['440 lb', 'weight a giant clam can pass'], ['3–4 ft', 'length of a green turtle']],
    look: 'the clownfish. Do they ever swim far from home?',
    sources: ['clam', 'clown', 'turtle'] },
  { name: 'Where the Waves Break', short: 'The edge of the reef', kicker: 'On the reef crest', hour: 9.2,
    view: view(P(52, -92, 9.5), P(-14, 4, 0)),
    art: ART('<path d="M0 50c30 0 40-26 70-26 20 0 26 14 16 20-8 4-16-2-12-10M90 50c30 0 40-30 74-30 22 0 28 16 16 24-8 4-18-2-14-12M188 50c30 0 40-26 70-26 20 0 26 14 16 20-8 4-16-2-12-10"/><path d="M0 72h320" stroke-dasharray="10 6"/>'),
    body: [
      'Waves roll in from the open sea and crash on the edge of the reef. This edge is called the reef crest.',
      'Look at the two sides. The sea outside is rough and dark blue. The water behind the crest is calm and pale. The reef works like a long wall under the water.',
      'The Blue Lagoon you visited is behind this wall. That is why small waves are all it gets.',
    ],
    stat: [['Reef crest', 'the edge where waves break'], ['Calm', 'the water behind it']],
    look: 'where the dark blue water changes to pale blue.',
    sources: ['zones', 'liz'] },
  { name: 'The Outer Slope', short: 'Big fish and deep blue', kicker: 'Outside the reef', hour: 11.8,
    view: PHONE ? view(P(60, -66, -9.0), P(51, -44, -7.6)) : view(P(60, -66, -9.6), P(47, -38, -11.2)),
    art: ART('<path d="M0 20c60 4 80 30 100 68"/><path d="M150 40c20-14 40-16 56-4 16-12 36-10 56 4-22 2-38 6-46 12h-20c-8-6-24-10-46-12zM206 52l2 22"/><path d="M270 76c10-6 22-6 30 0-8 6-20 6-30 0z"/>'),
    body: [
      'Outside the crest the reef slopes down into deep water. Reef-building corals need warm, shallow water. Most live less than about 30 meters (100 feet) down.',
      'The big spotted fish is a potato cod. It can grow 2 meters (6.6 feet) long and weigh 110 kilograms (240 pounds).',
      'Watch for a manta ray. The largest kind can be 26 feet across. Even so, it eats plankton, some of the smallest food in the sea.',
    ],
    stat: [['2 m', 'length of a big potato cod'], ['26 ft', 'width of the largest manta rays']],
    look: 'a dark shape with wings, gliding through the blue.',
    sources: ['gbr', 'cod', 'manta', 'zones'] },
  { name: 'The Outer Reef', short: 'A wall with gaps in it', kicker: '19 kilometers from the island', hour: 9.4,
    view: PHONE ? view([13900, 2100, -1700], [18700, 620, -4500]) : view([15200, 1150, -1900], [19100, 0, -4600]),
    art: ART('<path d="M60 0c30 14 34 30 30 40-10 4-20-6-34-20M108 52c30 10 40 22 38 34-14 2-24-10-40-18"/><path d="M200 0c10 30 20 60 24 90M250 0c8 30 16 60 20 90" stroke-dasharray="6 6"/>'),
    body: [
      'These long, thin reefs stand at the edge of the open ocean. They are about 19 kilometers (12 miles) from Lizard Island. This is the line of white water Cook saw from the hilltop.',
      'Between the reefs are gaps of deep blue water. A gap like this one let the Endeavour sail out to the open sea.',
      'Farther along is Cod Hole, a place where divers go to meet potato cod.',
    ],
    stat: [['19 km', 'from Lizard Island'], ['Aug 14, 1770', 'day the Endeavour got out']],
    look: 'a gap wide enough for a sailing ship.',
    sources: ['liz', 'cook', 'hole'] },
];

export const QUIZ = [
  { q: 'What is a coral?', c: ['A kind of rock', 'A plant with hard leaves', 'A group of tiny animals', 'A shell left by a clam'], a: 2, why: 'A coral is a crowd of tiny animals called polyps. They build cups of limestone that join together into a reef.' },
  { q: 'Why did Cook climb the hill on Lizard Island?', c: ['To look for a way out through the reefs', 'To hunt for lizards', 'To find gold', 'To build a lighthouse'], a: 0, why: 'He hoped to see a way out to the open sea. From the top he saw gaps in the outer reef.' },
  { q: 'Why is the water in the lagoon so calm?', c: ['There is never any wind', 'The reef breaks the waves first', 'It is too deep for waves', 'The turtles keep it still'], a: 1, why: 'Waves crash on the reef crest, so only small ripples reach the lagoon.' },
];

export const OBJECTIVE = 'Explain what corals are and how they build a reef, name four parts of a reef, and describe what happens to coral when the water gets too warm.';
export const SUMMARY = [
  'The Great Barrier Reef in Australia is the largest group of coral reefs in the world. It is about 2,300 kilometers (1,400 miles) long.',
  'Corals are tiny animals called polyps. They build cups of limestone that form a reef.',
  'Algae live inside corals and make food for them from sunlight.',
  'When water stays too warm, corals push out their algae and turn white. This is called bleaching. Bleached coral can recover if the water cools in time.',
  'A reef has parts: the lagoon, the reef flat, the reef crest and the outer slope.',
  'Waves break on the reef crest, so the lagoon behind it stays calm.',
  'In 1770 James Cook climbed Lizard Island to look for a way out through the reefs.',
];
export const VOCAB = [
  ['Coral reef', 'a ridge in the sea built by corals'], ['Polyp', 'one tiny coral animal'], ['Limestone', 'the hard, pale stone that corals make'], ['Algae', 'tiny living things that make food from sunlight'],
  ['Fringing reef', 'a reef that grows along a shore'], ['Lagoon', 'calm, shallow water behind a reef'], ['Reef crest', 'the edge of a reef where waves break'], ['Bleaching', 'when stressed coral loses its algae and turns white'], ['Plankton', 'tiny living things that drift in the sea'],
];
export const RELATED = [
  { href: '../country.html?id=australia', title: 'Australia', note: 'Country profile, people, land and water.' },
  { href: 'milford-sound.html', title: 'Milford Sound', note: 'Dive in cold, dark water and compare.' },
  { href: 'amazon.html', title: 'The Amazon Rainforest', note: 'Compare another place full of life.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real island and reef map', recon: 'Sea floor and animals are models',
  realText: 'The shape of Lizard Island comes from public elevation data (Mapzen/Tilezen terrain tiles). The coastline, the outlines of the reefs, the woods, beaches, buildings, airstrip and tracks come from OpenStreetMap.',
  reconText: 'We had no chart of the sea floor, so the depth is our estimate. We made it from the reef outlines and from what scientists say about the parts of a reef. The coral mounds, the channel through the reef and every coral are our own work. The corals show real types, but they were not copied from real ones. On this reef you may not see a clam, a turtle, a manta ray and a potato cod on one dive! In our model, coral bleaches in seconds. In real life it takes much longer. The animals, boats, people, waves, light and sound are our own. Rock, sand and leaf pictures come from Poly Haven (CC0) and were taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Great Barrier Reef! Drag to look around. Then press “Go for a dive” to swim across the reef.',
  'viewpoint:0': 'Can you trace the edge of the reef all the way around the island?',
  'viewpoint:1': 'Look out to sea. How many gaps can you find?',
  'viewpoint:2': 'Look under the boat. Can you see the bottom?',
  'viewpoint:3': 'Try the “Too warm” button. Watch the coral.',
  'viewpoint:4': 'Why do you think the clownfish stay so close to the anemone?',
  'viewpoint:5': 'Which side is calmer? Why?',
  'viewpoint:6': 'Wait a moment. Something big may swim past.',
  'viewpoint:7': 'Where would you steer a ship to get out?',
  'task:parts': 'The lagoon is the pale water on the south side of the island.',
  'task:warm': 'Go to the Coral Garden. Press “Too warm” and watch the colors.',
  'task:zones': 'Press “Parts of the reef” and visit all four.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
