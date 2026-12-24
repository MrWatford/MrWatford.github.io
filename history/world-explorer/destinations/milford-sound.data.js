// Milford Sound / Piopiotahi, New Zealand: facts, viewpoints, fiord steps, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-22.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  milford: { short: 'Milford Sound', title: 'Milford Sound', publisher: 'Wikipedia', url: WP('Milford_Sound'), note: '15 km long; greatest depth 291 m; two permanent waterfalls; rain, names, wildlife, tree avalanches, Captain Cook, and the dark layer of fresh water. Not used for the time spans it gives.' },
  mitre: { short: 'Mitre Peak', title: 'Mitre Peak', publisher: 'Wikipedia', url: WP('Mitre_Peak'), note: 'Height 1,683 m on the New Zealand topographic map (other sources say 1,690 or 1,692 m); how it got its name.' },
  bowen: { short: 'Bowen Falls', title: 'Bowen Falls', publisher: 'Wikipedia', url: WP('Bowen_Falls'), note: '162 m; one of just two permanent waterfalls that drop into the fiord; named after Lady Bowen.' },
  tour: { short: 'Southern Discoveries', title: 'Milford Sound', publisher: 'Southern Discoveries', url: 'https://www.southerndiscoveries.co.nz/milford-sound/', note: 'New waterfalls can appear within minutes of rain; fur seals and bottlenose dolphins live here all year; Milford Sound is a fiord, not a sound.' },
  sound: { short: 'Sound (geography)', title: 'Sound (geography)', publisher: 'Wikipedia', url: WP('Sound_(geography)'), note: 'Many sounds are river valleys flooded by the sea. One carved by a glacier is more properly called a fiord.' },
  fjord: { short: 'Fjord', title: 'Fjord', publisher: 'Wikipedia', url: WP('Fjord'), note: 'A glacier cuts a U-shaped valley and the sea floods it; there is usually a shallow sill at the mouth.' },
  park: { short: 'Fiordland National Park', title: 'Fiordland National Park', publisher: 'Wikipedia', url: WP('Fiordland_National_Park'), note: 'The largest of New Zealand’s 13 national parks, 12,607 square km; beech forest clinging to steep valley sides; World Heritage.' },
  doc: { short: 'NZ Dept. of Conservation', title: 'Fiordland National Park', publisher: 'New Zealand Department of Conservation', url: 'https://www.doc.govt.nz/parks-and-recreation/places-to-go/fiordland/places/fiordland-national-park/', note: 'Māori traveled to Anita Bay for takiwai, a see-through kind of greenstone.' },
  seal: { short: 'New Zealand fur seal', title: 'Arctocephalus forsteri', publisher: 'Wikipedia', url: WP('Arctocephalus_forsteri'), note: 'Two layers of fur; males can dive to about 380 m.' },
  penguin: { short: 'Fiordland penguin', title: 'Fiordland penguin', publisher: 'Wikipedia', url: WP('Fiordland_penguin'), note: 'About 55 cm long; a broad yellow crest; nests on steep slopes covered by rainforest.' },
  coral: { short: 'Black coral', title: 'Black coral', publisher: 'Wikipedia', url: WP('Black_coral'), note: 'Rarely black when alive. Only the skeleton is dark.' },
  tunnel: { short: 'Homer Tunnel', title: 'Homer Tunnel', publisher: 'Wikipedia', url: WP('Homer_Tunnel'), note: 'About 1.2 km long; work began in 1935 and it opened in 1953.' },
  aig: { short: 'Answers in Genesis', title: 'Ice Age', publisher: 'Answers in Genesis', url: 'https://answersingenesis.org/environmental-science/ice-age/', note: 'Creation scientists teach one Ice Age that began soon after the Flood.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of all the land above the sea in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Coastline, waterfalls, forests, ice, rivers and buildings', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-22. Stirling Falls is mapped as 151 m and Bowen Falls as 162 m.' },
};

export const STEPS = [
  { n: 'Ice fills the valley', k: 'Step 1', t: 'A glacier, a huge river of ice, slides down from the mountains toward the sea. Rocks frozen into the ice scrape the floor and the walls. How deep this ice was is our estimate.' },
  { n: 'The ice melts away', k: 'Step 2', t: 'The ice is gone. It leaves a deep U-shaped valley with a flat floor and steep walls. Here the fiord is drained so you can see it. Each blue line is 50 meters deeper than the last.' },
  { n: 'The sea moves in', k: 'Step 3', t: 'Seawater floods the valley. Now it is a fiord. The steep walls you see above the water keep going down, to a greatest depth of 291 meters.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

/** the underwater viewpoint */
export const DIVE = 6;
export const VIEWPOINTS = [
  { name: 'Mitre Peak', short: 'A mountain that stands in the sea', kicker: 'On the shore at Milford', hour: 9.6,
    view: view([4893, 4.6, 5372], [3700, 165, 4270]),
    art: ART('<path d="M0 62h60l40-20 44-36 22 22 16-6 40 40h98"/><path d="M100 70l44 16 22-10 16 3 40-9" stroke-dasharray="4 5"/><path d="M0 66h320"/>'),
    body: [
      'You are at the end of Milford Sound, in the southwest corner of New Zealand. The Māori name is Piopiotahi. It comes from the piopio, a songbird that is now extinct.',
      'The sharp mountain is Mitre Peak. It rises 1,683 meters (5,522 feet) almost straight out of the water. A mitre is a tall, pointed hat worn by bishops.',
      'This place is part of Fiordland National Park, the largest national park in New Zealand.',
    ],
    stat: [['1,683 m', 'height of Mitre Peak'], ['15 km', 'length of the fiord']],
    look: 'the mountain’s reflection. The water is calm because high walls block much of the wind.',
    sources: ['milford', 'mitre', 'park', 'tilezen'] },
  { name: 'The Whole Fiord', short: 'A crack in the mountains, full of sea', kicker: 'High above the harbor', hour: 11,
    view: view([4700, 1500, 5700], [1500, 150, 600]),
    art: ART('<path d="M20 86c60-10 60-30 110-36s60-20 120-34 40-10 70-10M70 90c50-16 70-20 110-26s70-16 140-34"/><path d="M0 50l30-26 24 14 30-30 40 30"/>'),
    body: [
      'From up here you can follow the water all the way to the Tasman Sea. The fiord is 15 kilometers (9 miles) long and less than 2 kilometers wide.',
      'It is called a “sound,” but that name is a mistake. Many sounds are river valleys that the sea has flooded. A valley carved by a glacier and then flooded is a fiord (say “FEE-ord”).',
      'You can also spell it fjord. New Zealand uses “fiord.” Press “How a fiord forms” to watch the steps.',
    ],
    stat: [['15 km', 'long'], ['1.94 km', 'widest part'], ['291 m', 'deepest part']],
    look: 'where the fiord bends. Would a sailor out at sea know it was here?',
    sources: ['milford', 'sound', 'fjord'] },
  { name: 'Lady Bowen Falls', short: 'The tallest permanent waterfall here', kicker: 'Beside the harbor', hour: 15,
    view: view([4860, 14, 4660], [5150, 80, 4808]),
    art: ART('<path d="M0 20h120c16 0 20 6 24 12M200 12h120M144 32c10-14 40-20 56-20"/><path d="M150 32c-4 20 2 36-4 52M160 28c2 22-4 38 2 56M172 24c4 22-2 40 4 60"/><path d="M110 86c20-8 80-8 110 0"/>'),
    body: [
      'Lady Bowen Falls drops 162 meters (531 feet). That is about three times as high as Niagara Falls.',
      'Only two waterfalls pour into Milford Sound all year long. This is one, and Stirling Falls is the other.',
      'The Bowen River starts among higher peaks. It crosses a small valley that hangs above the fiord, and then it runs out of land.',
    ],
    stat: [['162 m', 'height of the falls'], ['2', 'waterfalls that never stop']],
    look: 'the notch at the top, where the river leaves its valley.',
    sources: ['bowen', 'milford', 'osm'] },
  { name: 'Stirling Falls', short: 'Boats nose right up to the spray', kicker: 'Between the Lion and the Elephant', hour: 12,
    view: view([800, 9, -1080], [896, 74, -1392]),
    art: ART('<path d="M0 10c60 6 90 0 130 14M190 20c40-14 80-8 130-14"/><path d="M130 24c10 8 50 6 60-4M146 28v56M158 28c4 20-2 36 2 56M172 26v58"/><path d="M60 84h40l8-8h24l6 8"/>'),
    body: [
      'Stirling Falls is 151 meters (495 feet) high. The two mountains beside it are called the Lion and the Elephant because of their shapes.',
      'Milford Sound gets about 6,400 millimeters (252 inches) of rain a year. That is one of the wettest places in the world where people live. It rains on about half of all days.',
      'Press “After rain.” Dozens of new waterfalls appear on walls that were dry. Some are close to a thousand meters long. They fade soon after the rain stops.',
    ],
    stat: [['151 m', 'height of the falls'], ['about 6,400 mm', 'rain in a year']],
    look: 'the white patch where the water lands. Boat captains bring visitors in close enough to get wet.',
    sources: ['milford', 'tour', 'osm'] },
  { name: 'Forest on a Cliff', short: 'Trees that hold hands', kicker: 'Below Mitre Peak', hour: 10,
    view: view([1180, 40, 1010], [760, 230, 1290]),
    art: ART('<path d="M60 88V10M60 20c30-6 34 10 20 14M60 44c36-8 42 12 24 16M60 66c30-4 34 10 18 14"/><path d="M80 30c10 14 10 20 6 30M88 58c8 10 6 16 2 22"/><path d="M200 88l14-40 16 12 12-30 20 58"/>'),
    body: [
      'How can a forest grow on a wall? Mosses take hold on bare rock first. Trees such as silver beech root in the moss, and their roots tangle together.',
      'Sometimes heavy rain makes one tree lose its grip. It can pull down the trees below it. This is called a tree avalanche.',
      'Bare stripes on the walls show where trees have fallen. Plants slowly grow back, starting with moss.',
    ],
    look: 'a dark, bare stripe between two patches of forest.',
    sources: ['milford', 'park'] },
  { name: 'Seal Rock', short: 'A sunny spot for fur seals', kicker: 'At Copper Point', hour: 9.8,
    view: view([-658.5, 3.5, -1060], [-665.5, 1.5, -1047.5]),
    art: ART('<path d="M40 84c20-24 60-30 90-30 10-14 24-18 34-10 4 8-4 14-14 14 40 2 70 12 90 26z"/><circle cx="156" cy="46" r="1.6"/><path d="M200 60l30-14 40 14 50 6"/>'),
    body: [
      'New Zealand fur seals live here all year. They have two layers of fur, which help keep them warm in cold water. Males can dive to about 380 meters, deeper than this fiord.',
      'Bottlenose dolphins live here too. They are the southernmost wild group of bottlenose dolphins in the world.',
      'The Fiordland penguin, or tawaki, is only about 55 centimeters (22 inches) long. It has yellow eyebrow feathers, and it nests in the rainforest, not on ice.',
    ],
    stat: [['about 380 m', 'how deep a male fur seal can dive'], ['55 cm', 'length of a Fiordland penguin']],
    look: 'three kinds of animals: seals, penguins and dolphins. Look out over the water, too.',
    sources: ['tour', 'milford', 'seal', 'penguin'] },
  { name: 'Under the Surface', short: 'Deep-sea coral in shallow water', kicker: 'Harrison Cove, about 10 m down', hour: 12.4,
    view: view([3489.5, -9.6, 690], [3481, -9.9, 676]),
    art: ART('<path d="M0 10c40 6 80-6 120 0s80-6 200 0"/><path d="M120 88V50M120 62l-22-20M120 56l18-24M98 42l-10-14M98 42l4-18M138 32l-6-14M138 32l14-12M220 88V58M220 68l-16-16M220 62l16-20"/><path d="M260 40c10-8 20-8 28 0-8 8-18 8-28 0zM256 34v12"/>'),
    body: [
      'Rain washes through the forest and turns brown, like tea. This fresh water is lighter than salt water, so it floats on top of the sea and blocks the sunlight.',
      'It is so dim down here that animals from the deep ocean can live close to the surface. Black coral grows here only about 10 meters down.',
      'Black coral looks like a small white tree. Only the skeleton inside is dark. Each branch is covered with tiny animals called polyps.',
    ],
    stat: [['10 m', 'how shallow black coral can live here']],
    look: 'the glowing brown-green ceiling. That is the surface of the sea, seen from below.',
    sources: ['milford', 'coral', 'fjord'] },
  { name: 'The Hidden Door', short: 'Why Captain Cook sailed past', kicker: 'Near the open sea', hour: 16.6,
    view: view([-5150, 170, -5650], [-2900, 60, -2250]),
    art: ART('<path d="M0 60l40-30 40 20 50-40 26 52M320 62l-50-44-40 26-30-30-34 48"/><path d="M0 64h320M150 74h30l6-8h-42zM166 66V48l12 12"/>'),
    body: [
      'Turn around and look back. From the sea, the walls overlap, and the fiord looks like a small bay. Captain James Cook sailed past it and never went in.',
      'Sailors also feared getting trapped. If the wind blew the wrong way between these cliffs, a sailing ship might not get out again.',
      'Māori already knew this place well. They came here for greenstone, a hard, beautiful stone used for tools and jewelry.',
      'By land, the mountains are the problem. The only road goes through the Homer Tunnel. Work on it began in 1935, and it opened in 1953.',
    ],
    stat: [['1.2 km', 'length of the Homer Tunnel'], ['1953', 'the tunnel opened']],
    look: 'how the cliffs seem to close behind you.',
    sources: ['milford', 'doc', 'tunnel'] },
];

export const QUIZ = [
  { q: 'What makes Milford Sound a fiord?', c: ['A river cut it and dried up', 'A glacier carved the valley, and then the sea flooded it', 'A volcano sank there', 'People dug it for ships'], a: 1, why: 'Ice carved a deep U-shaped valley. When the ice melted, seawater moved in.' },
  { q: 'Why can deep-sea coral live only 10 meters down here?', c: ['The water is warm', 'The fiord is only 10 meters deep', 'Dark fresh water on top blocks the sunlight', 'Divers planted it'], a: 2, why: 'Rainwater stained by the forest floats on the salt water and makes it dim below, like the deep ocean.' },
  { q: 'What happens on the cliffs after heavy rain?', c: ['Dozens of new waterfalls appear', 'The two big waterfalls stop', 'The cliffs turn white with salt', 'Nothing changes'], a: 0, why: 'Rain runs off the steep rock right away. The new waterfalls fade soon after the rain stops.' },
];

export const OBJECTIVE = 'Explain how ice and the sea made a fiord, compare what is above the water with what is below it, and observe how rain changes the land.';
export const SUMMARY = [
  'Milford Sound, or Piopiotahi, is on the southwest coast of New Zealand’s South Island, in Fiordland National Park.',
  'It is really a fiord: a U-shaped valley carved by a glacier and then flooded by the sea.',
  'It is 15 kilometers long, and its deepest part is 291 meters down.',
  'Mitre Peak rises 1,683 meters almost straight out of the water.',
  'Lady Bowen Falls (162 m) and Stirling Falls (151 m) run all year. Dozens more appear after rain.',
  'Milford Sound gets about 6,400 millimeters of rain a year.',
  'Rainwater stained brown by the forest floats on the salt water and blocks light, so black coral can live just 10 meters down.',
  'Fur seals, bottlenose dolphins and Fiordland penguins live here. The only road comes through the Homer Tunnel, opened in 1953.',
];
export const VOCAB = [
  ['Fiord', 'a deep, narrow arm of the sea in a valley carved by a glacier; also spelled fjord'], ['Sound', 'a long arm of the sea; many are flooded river valleys'], ['Glacier', 'a large mass of ice that slowly flows downhill'], ['U-shaped valley', 'a valley with a flat floor and steep sides, shaped by ice'],
  ['Permanent waterfall', 'a waterfall that flows all year'], ['Temporary waterfall', 'a waterfall that runs only after rain'], ['Tree avalanche', 'a slide that starts when trees lose their grip on a steep slope'], ['Rainforest', 'a thick forest in a place with a lot of rain; it can be cool or hot'], ['Polyp', 'a tiny animal; many of them together make up a coral'],
];
export const RELATED = [
  { href: '../country.html?id=new-zealand', title: 'New Zealand', note: 'Country profile, people, land and water.' },
  { href: 'swiss-alps.html', title: 'The Swiss Alps', note: 'Compare another U-shaped valley, one that the sea never reached.' },
  { href: 'victoria-falls.html', title: 'Victoria Falls', note: 'Compare a wide river waterfall with the tall, thin ones here.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Sea floor, plants and animals added',
  realText: 'The shape and height of the land come from public elevation data (Mapzen/Tilezen terrain tiles). The coastline, main waterfalls, rivers, ice, buildings and most forest areas are placed from OpenStreetMap. The rain waterfalls follow the real gullies: we let the computer pour water on the land and trace where it ran.',
  reconText: 'We did not have a free survey of the sea floor. Its shape is our model, built from the published greatest depth (291 m) and the usual U shape of a fiord. The ice in “How a fiord forms” is a model too, and nobody measured its height. Every tree, the boat, the animals, coral, clouds, rain, light and sound are our own. Which gullies run, and how strongly, changes from storm to storm. Rock, ground and leaf surfaces use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Milford Sound! Drag to look around and pick a viewpoint below. Try “After rain” and “Take the boat,” too.',
  'viewpoint:0': 'Notice the calm water. What do you see in it?',
  'viewpoint:1': 'Press “How a fiord forms” and choose Step 1. What fills the valley?',
  'viewpoint:3': 'Press “After rain.” How many new waterfalls can you count?',
  'viewpoint:4': 'Which grows on bare rock first: moss or trees?',
  'viewpoint:5': 'Watch the water for dolphins. They jump every few seconds.',
  'viewpoint:6': 'You are under the sea now. Look up!',
  'viewpoint:7': 'If you were Captain Cook, would you have sailed in?',
  'task:parts': 'Labels help here. You can turn them on in Settings.',
  'task:deep': 'Open “How a fiord forms” and choose Step 2 to drain the water. Then count the blue lines.',
  'task:rain': 'Press “After rain” first. Then look for thin white lines on the cliffs.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
