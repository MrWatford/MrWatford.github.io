// Iceland's south coast: facts, viewpoints, volcano steps, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-24.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  skoga: { short: 'Skógafoss', title: 'Skógafoss', publisher: 'Wikipedia', url: WP('Sk%C3%B3gafoss'), note: 'About 60 m tall and 25 m wide, on cliffs that once stood by the sea; the coast is now about 5 km away. Not used for time spans.' },
  turf: { short: 'Skógar Museum', title: 'Buildings', publisher: 'Skógar Museum', url: 'https://www.skogasafn.is/skogar-museum/buildings/', note: 'Farm buildings of turf and stone moved here from nearby; much of the timber was driftwood.' },
  turf2: { short: 'UNESCO tentative list', title: 'The Turf House Tradition', publisher: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/tentativelists/5589/', note: 'A wooden frame wrapped in a thick cover of turf that keeps heat in.' },
  sol: { short: 'Katla Geopark: Sólheimajökull', title: 'Sólheimajökull', publisher: 'Katla UNESCO Global Geopark', url: 'https://www.katlageopark.com/geosites/mainly-geology/solheimajoekull/', note: 'The front moved back about 977 m from 1930 to 1969, forward 495 m until 1995, and then back again; by 2010 the ice was 120–150 m thinner than in 1960.' },
  myr: { short: 'Mýrdalsjökull', title: 'Mýrdalsjökull', publisher: 'Wikipedia', url: WP('M%C3%BDrdalsj%C3%B6kull'), note: 'Ice cap of about 590 square km that covers the volcano Katla. Not used for time spans.' },
  katla: { short: 'Katla (volcano)', title: 'Katla (volcano)', publisher: 'Wikipedia', url: WP('Katla_(volcano)'), note: 'Peak 1,512 m; last large eruption in 1918; ice hundreds of meters thick fills the caldera.' },
  flood: { short: 'Annals of Glaciology', title: 'The jökulhlaup from Katla in 1918', publisher: 'Annals of Glaciology, Cambridge University Press', url: 'https://www.cambridge.org/core/journals/annals-of-glaciology/article/jokulhlaup-from-katla-in-1918/6209392C96BF5A987B1E2E697B044C3E', note: 'The flood began on 12 October 1918. Its peak is estimated at more than 300,000 cubic meters of water each second.' },
  eyja: { short: '2010 eruptions', title: '2010 eruptions of Eyjafjallajökull', publisher: 'Wikipedia', url: WP('2010_eruptions_of_Eyjafjallaj%C3%B6kull'), note: 'The summit eruption began on 14 April 2010 under about 200 m of ice; about 107,000 flights were canceled over eight days. Peak 1,651 m.' },
  dyr: { short: 'Visit South Iceland: Dyrhólaey', title: 'Dyrhólaey', publisher: 'Visit South Iceland', url: 'https://www.south.is/en/travel-info/newsblog/visiting-dyrholaey-what-to-know-before-you-go', note: 'A headland about 120 m high that was once an island, with a sea arch and a lighthouse finished in 1927.' },
  puffin: { short: 'Visit Iceland: puffins', title: 'Puffins in Iceland', publisher: 'Visit Iceland', url: 'https://www.visiticeland.com/article/meet-the-peculiar-puffins-in-iceland/', note: 'More than half of all Atlantic puffins nest in Iceland.' },
  puffin2: { short: 'National Geographic', title: 'Atlantic Puffin', publisher: 'National Geographic', url: 'https://www.nationalgeographic.com/animals/birds/facts/atlantic-puffin', note: 'About 10 inches tall; wings beat up to 400 times a minute; top speed about 55 miles an hour; the beak is brightest in the breeding season.' },
  reyn: { short: 'Reynisfjara', title: 'Reynisfjara', publisher: 'Wikipedia', url: WP('Reynisfjara'), note: 'Black beach with basalt columns; sudden powerful waves; in February 2026 storms wore away much of the beach and part of the columns fell.' },
  warn: { short: 'Visit Iceland: beach safety', title: 'Warning: Reynisfjara black sand beach is dangerous', publisher: 'Visit Iceland', url: 'https://www.visiticeland.com/article/reynisfjara-black-sand-beach-is-dangerous/', note: 'Sudden strong waves; yellow and red warning lights tell visitors which part of the beach to stay out of.' },
  stacks: { short: 'Reynisdrangar', title: 'Reynisdrangar', publisher: 'Wikipedia', url: WP('Reynisdrangar'), note: 'Basalt sea stacks that rise 66 m above the sea.' },
  column: { short: 'U.S. Geological Survey', title: 'Columnar jointing provides clues to cooling history of lava flows', publisher: 'U.S. Geological Survey', url: 'https://www.usgs.gov/observatories/hvo/news/volcano-watch-columnar-jointing-provides-clues-cooling-history-lava-flows', note: 'Lava shrinks as it cools. Cracks that meet at equal angles make six-sided columns.' },
  aurora: { short: 'NASA', title: 'Auroras', publisher: 'NASA Science', url: 'https://science.nasa.gov/sun/auroras/', note: 'Particles from space hit gases high in the air and make them glow; oxygen gives green light about 100–200 km up.' },
  aurora2: { short: 'Visit Iceland: northern lights', title: 'The Northern lights in Iceland', publisher: 'Visit Iceland', url: 'https://www.visiticeland.com/article/northern-lights-in-iceland/', note: 'They can be seen on clear nights from about September to April. Summer nights are too bright.' },
  plane: { short: '1973 plane landing', title: '1973 Sólheimasandur Douglas C-117D crash', publisher: 'Wikipedia', url: WP('1973_S%C3%B3lheimasandur_Douglas_C-117D_crash'), note: 'A United States Navy C-117D came down on 21 November 1973 after ice stopped its engines. All seven people lived.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of the land, from the ArcticDEM and EU-DEM surveys.' },
  osm: { short: 'OpenStreetMap', title: 'Coastline, glaciers, rivers, fields, roads and buildings', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-24.' },
};

export const STEPS = [
  { n: 'Ice hides a volcano', k: 'Step 1', t: 'The land is cut open so you can look inside. The blue layer is ice. Under the big ice cap on the right is the volcano Katla. Its ice is hundreds of meters thick.' },
  { n: 'Heat melts the ice', k: 'Step 2', t: 'Hot melted rock, called magma, pushes up. It melts the ice from below. Water collects in a dark blue pocket under the ice.' },
  { n: 'A flood bursts out', k: 'Step 3', t: 'The water lifts the ice and races away underneath it. Icelanders call this a jökulhlaup (YUR-kul-hloip), a glacier flood. In 1918, Katla’s flood carried more than 300,000 cubic meters of water each second.' },
  { n: 'Steam and ash', k: 'Step 4', t: 'Magma meets water and ice. The water flashes into steam and breaks the magma into tiny bits of ash. A dark cloud climbs high into the sky.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'Skógafoss', short: 'A river jumps off an old sea cliff', kicker: 'In front of the pool', hour: 10.6,
    view: view([-8533, 50, -1738], [-8501, 50, -1884]),
    art: ART('<path d="M0 18h120l6 8M320 14H196l-6 12"/><path d="M130 24v52M142 22v56M154 24v54M166 22v56M178 24v52"/><path d="M90 84c30-12 110-12 140 0"/><path d="M60 84c10-50 50-70 90-60" stroke-dasharray="3 4"/>'),
    body: [
      'Foss is the Icelandic word for waterfall. Skógafoss is about 60 meters (197 feet) high and 25 meters (82 feet) wide.',
      'Long ago the sea reached the foot of this cliff. Now the shore is about 5 kilometers (3 miles) away.',
      'On sunny days the spray makes a rainbow. You see it only when the sun is behind you.',
    ],
    stat: [['60 m', 'height of the falls'], ['25 m', 'width of the falls']],
    look: 'the rainbow. Drag to look around and see where the sun must be.',
    sources: ['skoga', 'osm'] },
  { name: 'Turf Houses', short: 'Homes with grass for a roof', kicker: 'Skógar Museum', hour: 11,
    view: view([-7583, 33.4, -1208], [-7595, 34.4, -1236]),
    art: ART('<path d="M20 80V52l30-26 30 26v28M80 52l30-26 30 26v28M140 52l30-26 30 26v28M200 52l30-26 30 26v28"/><path d="M42 80V60h16v20M102 80V60h16v20M162 80V60h16v20M222 80V60h16v20"/><path d="M10 52c14-20 26-32 40-36s180-4 200 6"/>'),
    body: [
      'Iceland had few big trees. So people built houses with a small wooden frame and wrapped it in stone and turf. Turf is grass with its roots and soil.',
      'Thick turf walls held in the heat. Grass kept growing on the roofs. Much of the wood was driftwood that washed up on beaches.',
      'These old farm buildings were moved here from nearby farms so that visitors can step inside.',
    ],
    look: 'the stones near the bottom of the walls and the turf above them. Why put stone at the bottom?',
    sources: ['turf', 'turf2'] },
  { name: 'Sólheimajökull', short: 'A river of ice, striped with ash', kicker: 'At the edge of the glacier', hour: 12,
    view: view([-1030, 113, -2330], [-660, 117, -2580]),
    art: ART('<path d="M320 10C230 16 190 34 150 50S80 66 40 72"/><path d="M320 50c-60 4-110 16-150 26"/><path d="M230 24l10 34M200 32l8 32M170 42l8 28M140 52l6 22M112 60l4 16"/><path d="M0 84h110l16-6"/>'),
    body: [
      'Jökull (YUR-kutl) means glacier. This one slides slowly down from the big ice cap behind it.',
      'The black stripes are volcanic ash. Eruptions dropped ash on the snow, and new snow buried it.',
      'Scientists measure the front of the ice. It moved back about 977 meters from 1930 to 1969. Then it moved forward 495 meters, until 1995. Since then it has been shrinking again.',
    ],
    stat: [['495 m', 'forward, 1969 to 1995'], ['120–150 m', 'thinner in 2010 than in 1960']],
    look: 'deep blue cracks called crevasses.',
    sources: ['sol'] },
  { name: 'Mýrdalsjökull', short: 'An ice cap on top of a volcano', kicker: 'In the air near Katla', hour: 17.4,
    view: view([3400, 1750, -3900], [10800, 1090, -12000]),
    art: ART('<path d="M0 70c60-4 80-36 150-40s110 26 170 34"/><path d="M110 40c20 12 80 12 100 0" stroke-dasharray="4 4"/><path d="M140 88c10-20 30-20 40 0M160 72V50" /><path d="M0 88h320"/>'),
    body: [
      'This smooth white hill is an ice cap. It covers about 590 square kilometers. If it were a square, each side would be about 24 kilometers (15 miles) long.',
      'Hidden below is Katla, one of Iceland’s largest volcanoes. Its last big eruption was in 1918.',
      'Press “Look under the ice” to cut the land open and see what happens when a volcano wakes up under a glacier.',
    ],
    stat: [['590 sq km', 'area of the ice cap'], ['1918', 'last big eruption of Katla']],
    look: 'round dips in the ice. Heat from below can make the ice sink.',
    sources: ['myr', 'katla', 'flood'] },
  { name: 'Eyjafjallajökull', short: 'The volcano that stopped airplanes', kicker: 'Above the crater', hour: 16,
    view: view([-12650, 1840, -11350], [-13950, 1440, -12950]),
    art: ART('<path d="M0 80l90-46 20 8c20 10 60 10 80 0l20-8 110 46"/><path d="M130 40c-10-14 6-20 2-32M160 44c-8-16 10-22 4-38M188 38c-6-12 10-16 6-30"/><path d="M244 20l30 6-10 6zM258 23l-12-10"/>'),
    body: [
      'Say it like this: AY-ya-fyat-la-yur-kutl. It means “island mountain glacier.”',
      'On April 14, 2010, it erupted under about 200 meters of ice. Hot rock met ice, and a cloud of fine ash rose into the sky.',
      'Ash can stop jet engines. For eight days, about 107,000 flights in Europe were canceled. People far from Iceland were stuck in airports.',
    ],
    stat: [['1,651 m', 'height'], ['107,000', 'flights canceled in 8 days']],
    look: 'dark ash and rock in the bowl at the top. That is the crater.',
    sources: ['eyja'] },
  { name: 'Dyrhólaey Arch', short: 'A doorway cut by waves', kicker: 'Low over the water', hour: 15.4,
    view: view([10890, 34, 13085], [10622, 27, 12905]),
    art: ART('<path d="M0 30h120c30 0 40 2 60 6v0h70c14 2 20 20 22 44"/><path d="M176 80c0-34 14-46 34-46s30 14 30 46"/><path d="M0 80h176M240 80h80"/><path d="M20 86c20-4 40 4 60 0s40 4 60 0 100 4 160 0"/>'),
    body: [
      'Dyrhólaey (DEER-ho-la-ay) means “door hill island.” It was an island once. Sand filled in the space behind it and joined it to the land.',
      'Waves pound both sides of a narrow point. They cut in where the rock is weakest until a hole breaks through. Boats can sail under this arch when the sea is calm.',
      'The lighthouse on top was finished in 1927. The headland is about 120 meters (390 feet) high.',
    ],
    stat: [['120 m', 'height of the headland'], ['1927', 'lighthouse finished']],
    look: 'rocks standing alone in the sea. One day this arch may fall and leave a rock like that.',
    sources: ['dyr', 'osm'] },
  { name: 'Puffin Cliff', short: 'Small birds with big beaks', kicker: 'On the grass at Dyrhólaey', hour: 17.6,
    view: view([10511, 0, 12605], [10513.4, -0.72, 12612.6]),
    art: ART('<path d="M0 60h150c10 4 14 14 16 30"/><path d="M70 60c-8-12-8-30 6-34 14 0 18 12 16 34M78 26c-2-10 14-14 18-4l12 4-12 6M80 60v6M88 60v6"/><path d="M220 30l24 8 26-10-22 16zM270 60l18 6 18-8-16 12z"/>'),
    body: [
      'More than half of all Atlantic puffins in the world nest in Iceland. They come to land in spring to raise one chick, and they leave in late summer.',
      'A puffin is only about 25 centimeters (10 inches) tall. It beats its wings up to 400 times a minute and can fly about 88 kilometers (55 miles) an hour.',
      'The bright part of the beak falls off after summer. In winter puffins live far out on the ocean.',
    ],
    stat: [['25 cm', 'height of a puffin'], ['400', 'wing beats in a minute']],
    look: 'puffins flying past the cliff. Press “Fly like a puffin” to follow one!',
    sources: ['puffin', 'puffin2', 'dyr'] },
  { name: 'Reynisfjara', short: 'Black sand and stone columns', kicker: 'On the beach', hour: 14.2,
    view: view([14712, 5.4, 12440], [14890, 13, 12529]),
    art: ART('<path d="M0 84V20h12v64M12 84V28h12v56M24 84V14h12v70M36 84V34h12v50M48 84V44h12v40M60 84V56h12v28M72 84V66h12v18"/><path d="M200 84l12-46 8 20 6-30 14 56M258 84l8-26 8 26"/><path d="M90 84h230"/>'),
    body: [
      'Why is the sand black? It is lava that waves have ground into tiny pieces.',
      'The wall is made of basalt columns. When thick lava cools, it shrinks and cracks. The cracks spread down and leave tall columns, many with six sides.',
      'The rocks in the sea are called Reynisdrangar. They stand 66 meters (217 feet) high.',
      'This beach is beautiful but dangerous. Sudden strong waves rush far up the sand and have killed visitors. People must stay well back and obey the warning lights.',
    ],
    stat: [['66 m', 'height of the sea stacks'], ['6', 'sides on many columns']],
    look: 'a cave with columns hanging from its roof.',
    sources: ['reyn', 'warn', 'column', 'stacks'] },
];

export const QUIZ = [
  { q: 'What happens when a volcano erupts under a glacier?', c: ['The ice puts it out', 'Ice melts, a flood rushes out, and steam and ash rise', 'The glacier slides uphill', 'Nothing changes'], a: 1, why: 'Heat melts the ice. The water bursts out as a glacier flood, and hot rock meeting water makes steam and ash.' },
  { q: 'How did the stone columns at Reynisfjara form?', c: ['Builders carved them', 'Waves stacked them', 'Lava shrank and cracked as it cooled', 'They grew like trees'], a: 2, why: 'Cooling lava shrinks. Cracks spread through it and leave tall columns, many with six sides.' },
  { q: 'What makes the northern lights glow?', c: ['Particles from space hitting gases high in the air', 'Light from volcanoes', 'Moonlight on the ice', 'City lights'], a: 0, why: 'Charged particles hit gases high above Earth. Oxygen gives off the green light.' },
];
export const OBJECTIVE = 'Explain how fire and ice work together under a glacier, and use the land to see how waves, lava and ice shaped Iceland’s south coast.';
export const SUMMARY = [
  'Iceland is an island country in the North Atlantic with many volcanoes and glaciers.',
  'Skógafoss is about 60 meters high. It falls over a cliff that once stood by the sea, about 5 kilometers from today’s shore.',
  'Because big trees were scarce, Icelanders built warm houses of wood, stone and turf.',
  'The ice cap Mýrdalsjökull hides the volcano Katla. When it erupts, melting ice can cause a glacier flood, or jökulhlaup.',
  'In 2010, ash from Eyjafjallajökull canceled about 107,000 flights in eight days.',
  'Waves cut the arch at Dyrhólaey and left the 66-meter Reynisdrangar stacks standing in the sea.',
  'Black sand is ground-up lava. Basalt columns form when lava shrinks and cracks as it cools.',
  'More than half of the world’s Atlantic puffins nest in Iceland. Northern lights show on clear, dark nights from about September to April.',
];
export const VOCAB = [
  ['Glacier', 'a large mass of ice that slowly flows downhill'], ['Ice cap', 'a dome of ice that covers the land below it'], ['Jökulhlaup', 'a sudden flood of water from a glacier (YUR-kul-hloip)'], ['Magma', 'melted rock under the ground'], ['Ash', 'tiny bits of rock and glass blown out of a volcano'],
  ['Crevasse', 'a deep crack in a glacier'], ['Basalt', 'a dark rock made from cooled lava'], ['Sea stack', 'a tall rock left standing in the sea'], ['Turf', 'grass with its roots and soil, cut in blocks'], ['Aurora', 'glowing light high in the sky near the poles; also called northern lights'],
];
export const RELATED = [
  { href: '../country.html?id=iceland', title: 'Iceland', note: 'Country profile, people, land and water.' },
  { href: 'mount-fuji.html', title: 'Mount Fuji', note: 'Compare a volcano with no ice cap. You can look inside that one, too.' },
  { href: 'milford-sound.html', title: 'Milford Sound', note: 'See a valley that a glacier carved and the sea filled.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Inside of the volcano is a model',
  realText: 'The shape and height of the land come from public elevation data (ArcticDEM and EU-DEM, through Mapzen/Tilezen terrain tiles). The coastline, glaciers, rivers, fields, roads, buildings and the outlines of the sea rocks are placed from OpenStreetMap.',
  reconText: 'Nobody can see under the ice, so the ice depth, magma and flood in “Look under the ice” are our model, based on published descriptions. The strip of land at the shore was missing from the height data, so we rebuilt it from the mapped coastline. We shaped the waterfall cliff, the arch, the sea stacks and the columns by hand. The round dips on the ice cap are placed by us. We also fixed a few mistakes in the height survey. Storms in February 2026 washed away much of the sand at Reynisfjara and knocked down some columns. Much of the sand came back later. Our beach shows it before the storms. Waves, animals, people, turf houses, plane, clouds, light and sound are our own. Rock, ground and grass surfaces use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Iceland! Drag to look around and pick a viewpoint below. Try “Northern lights” and “Fly like a puffin,” too.',
  'viewpoint:0': 'Can you find the rainbow? Where is the sun?',
  'viewpoint:1': 'Would a grass roof keep you warm?',
  'viewpoint:2': 'What do you think made the black stripes?',
  'viewpoint:3': 'Press “Look under the ice” and choose Step 1.',
  'viewpoint:4': 'Why would ash in the sky stop airplanes?',
  'viewpoint:5': 'Which side of the arch do the waves hit?',
  'viewpoint:6': 'Watch the edge of the cliff. Puffins fly by!',
  'viewpoint:7': 'Count the sides of one column.',
  'task:parts': 'Labels help here. You can turn them on in Settings.',
  'task:flood': 'Open “Look under the ice” and choose all four steps.',
  'task:shore': 'Press “Fly like a puffin.” Then use “Jump to” and choose Skógafoss.',
  taskDone: 'Nice work! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
