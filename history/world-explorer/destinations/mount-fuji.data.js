// Mount Fuji, Japan: facts, viewpoints, volcano steps, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-23.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  fuji: { short: 'Mount Fuji', title: 'Mount Fuji', publisher: 'Wikipedia', url: WP('Mount_Fuji'), note: 'Height 3,776 m; active stratovolcano; about 100 km southwest of Tokyo; snow for about five months a year; three volcano stages; World Heritage in 2013. We do not use the ages it gives.' },
  hoei: { short: 'Hōei eruption', title: 'Hōei eruption', publisher: 'Wikipedia', url: WP('H%C5%8Dei_eruption'), note: 'Began December 16, 1707. Ash fell on Edo (now Tokyo), almost 100 km away. No lava flow. Three new vents. A great earthquake came 49 days earlier.' },
  jma: { short: 'Japan Meteorological Agency', title: 'Fujisan: record of eruptions and volcano watch', publisher: 'Japan Meteorological Agency (in Japanese)', url: 'https://www.data.jma.go.jp/vois/data/tokyo/314_Fujisan/314_history.html', note: 'The 1707–1708 eruption is the newest on the list. The agency watches the volcano all the time.' },
  lakes: { short: 'Fuji Five Lakes', title: 'Fuji Five Lakes', publisher: 'Wikipedia', url: WP('Fuji_Five_Lakes'), note: 'Old lava flows dammed rivers and made the lakes. Three of them share underground waterways. Lake Motosu is 140 m deep. Lake Kawaguchi is the only one with an island.' },
  aoki: { short: 'Aokigahara', title: 'Aokigahara', publisher: 'Wikipedia', url: WP('Aokigahara'), note: 'Forest on about 30 square km of lava from an eruption in the year 864. The rock is full of holes and soaks up sound. Ice stays in Narusawa Ice Cave all year.' },
  climb: { short: 'Mt. Fuji climbing site', title: 'Comparison of routes', publisher: 'Official Web Site for Mt. Fuji Climbing', url: 'https://www.fujisan-climb.jp/en/comparison-of-routes', note: 'Yoshida Trail: starts at 2,305 m, 6.8 km up, about 6 hours 10 minutes. Four trails. The season is summer only.' },
  arakura: { short: 'Arakurayama Sengen Park', title: 'Arakurayama Sengen Park', publisher: 'Wikipedia', url: WP('Arakurayama_Sengen_Park'), note: 'Chureito Pagoda is 19.5 m tall, with 398 steps up to it and about 650 cherry trees around it.' },
  chureito: { short: 'japan-guide: Chureito Pagoda', title: 'Chureito Pagoda', publisher: 'japan-guide.com', url: 'https://www.japan-guide.com/e/e6917.html', note: 'A five-story pagoda built as a peace memorial.' },
  oshino: { short: 'japan-guide: Oshino Hakkai', title: 'Oshino Hakkai', publisher: 'japan-guide.com', url: 'https://www.japan-guide.com/e/e6915.html', note: 'Eight ponds fed by snowmelt from Mount Fuji that filters through layers of lava for more than 80 years.' },
  lapse: { short: 'Lapse rate', title: 'Lapse rate', publisher: 'Wikipedia', url: WP('Lapse_rate'), note: 'On average, air gets about 6.5 °C cooler for every 1,000 m you go up.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of all the land in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Lakes, forests, roads, trails, huts, buildings and peaks', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-23. More than 41,000 buildings come from this map.' },
};

export const STEPS = [
  { n: 'The oldest volcano', k: 'Step 1', t: 'Lava piled up here first and built a volcano named Komitake. Today it is hidden inside the bigger mountain.' },
  { n: 'Old Fuji', k: 'Step 2', t: 'A second volcano, called Old Fuji, grew beside Komitake and covered most of it. Later, Old Fuji was almost completely buried, too.' },
  { n: 'New Fuji', k: 'Step 3', t: 'More eruptions buried Old Fuji. Runny lava and layers of ash took turns, and that built the smooth cone we see now. A cone made of layers like these is called a stratovolcano.' },
  { n: 'The side blast of 1707', k: 'Step 4', t: 'The newest eruption did not come out of the top. It broke through the southeast side and left this huge crater. Ash fell on Edo, the city now called Tokyo, almost 100 kilometers away.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;
const CONE = 'M20 70c60-6 90-34 118-56h44c28 22 58 50 118 56';

/** zoom = like a camera lens: more than 1 brings far things closer */
export const VIEWPOINTS = [
  { name: 'The Mirror Lake', short: 'Two mountains, one upside down', kicker: 'North shore of Lake Kawaguchi', hour: 7.6, zoom: 1.7,
    view: view([-572, 844.7, -10296], [-862, 962, -7800]),
    art: ART('<path d="M40 44c50-4 80-20 104-34h32c24 14 54 30 104 34M40 50c50 4 80 18 104 32h32c24-14 54-28 104-32" /><path d="M0 47h320"/>'),
    body: [
      'You are looking at Mount Fuji, the highest mountain in Japan. It is 3,776 meters (12,389 feet) tall. People in Japan call it Fujisan.',
      'Fuji stands almost alone, so you can see it from far away. On a clear day, people in Tokyo can see it from about 100 kilometers (60 miles).',
      'Its shape is a clue. Smooth, even sides that rise to a flat top mean this mountain is a volcano.',
    ],
    stat: [['3,776 m', 'height of Mount Fuji'], ['about 5 months', 'snow on top each year']],
    look: 'the upside-down mountain in the water. It is clearest when there is no wind.',
    sources: ['fuji', 'tilezen'] },
  { name: 'The Red Pagoda', short: '398 steps to this view', kicker: 'Chureito Pagoda, Fujiyoshida', hour: 8.6, zoom: 1.1,
    view: view([3772.8, 861.6, -7972.9], [3753.4, 859.8, -7932.3]),
    art: ART(`<path d="${CONE}" opacity=".6"/><path d="M226 84V24M206 40h40l6 5h-52zM204 54h44l6 5h-56zM202 68h48l6 5h-60zM210 26h32l6 5h-44z"/>`),
    body: [
      'This five-story tower is Chureito Pagoda. It is 19.5 meters (64 feet) tall. It was built in the early 1960s as a peace memorial.',
      'Visitors climb 398 steps to get here. About 650 cherry trees grow on this hill, and they bloom in April.',
      'Artists have painted and printed Mount Fuji for hundreds of years. In 2013 it became a World Heritage Site, called a “sacred place and source of artistic inspiration.”',
    ],
    stat: [['19.5 m', 'height of the pagoda'], ['398', 'steps to climb'], ['about 650', 'cherry trees']],
    look: 'what changes when you choose Spring, Summer or Fall.',
    sources: ['arakura', 'chureito', 'fuji'] },
  { name: 'The Five Lakes', short: 'Lakes made by lava', kicker: 'High above the north side', hour: 10,
    view: view([1500, 4300, -14300], [-2300, 1300, -4300]),
    art: ART('<path d="M90 34c30-4 46-16 60-26h20c14 10 30 22 60 26"/><ellipse cx="70" cy="66" rx="14" ry="5"/><ellipse cx="108" cy="58" rx="13" ry="4"/><ellipse cx="160" cy="62" rx="26" ry="7"/><ellipse cx="38" cy="58" rx="9" ry="4"/><ellipse cx="270" cy="52" rx="24" ry="6"/>'),
    body: [
      'Five lakes curve around the north side of Fuji: Yamanaka, Kawaguchi, Sai, Shōji and Motosu.',
      'The volcano made them. Lava flowed down and blocked rivers, like a dam. Water filled in behind the lava.',
      'Lakes Sai, Shōji and Motosu are still joined by water that moves underground. Lake Motosu is the deepest, at 140 meters (459 feet).',
    ],
    stat: [['5', 'lakes'], ['140 m', 'depth of Lake Motosu']],
    look: 'the small island in Lake Kawaguchi. It is the only island in the five lakes.',
    sources: ['lakes', 'osm'] },
  { name: 'The Forest on the Lava', short: 'Trees with no deep soil', kicker: 'Aokigahara, on the northwest side', hour: 10.4,
    view: view([-10159, 1014.4, -4699], [-10170, 1013.7, -4687]),
    art: ART('<path d="M60 86V10M150 86V6M236 86V12"/><path d="M60 78c-14 0-20 6-30 8M60 78c14 0 20 6 28 8M150 78c-14 0-24 4-34 8M150 78c14 2 22 4 32 8M236 78c-12 0-20 4-28 8M236 78c12 0 20 4 30 8"/><path d="M60 24l-22 12M60 30l24 10M150 20l-26 14M150 30l24 12M236 26l-22 12M236 34l22 10"/>'),
    body: [
      'In the year 864, lava poured out of Fuji’s side and covered about 30 square kilometers. Later a forest called Aokigahara grew on top of the lava.',
      'Tree roots cannot push into hard lava, so they spread out over the top of it. Moss covers almost everything.',
      'The lava is full of tiny holes that soak up sound, so the forest is very quiet. It has caves, too. Ice stays inside Narusawa Ice Cave all year, even in summer.',
    ],
    stat: [['864', 'year of the lava flow'], ['30 sq km', 'covered by lava']],
    look: 'roots that twist over the rocks like ropes.',
    sources: ['aoki', 'osm'] },
  { name: 'The Springs of Oshino', short: 'Snow that took 80 years to get here', kicker: 'Oshino village', hour: 9, zoom: 1.12,
    view: view([6606.5, 938.6, -3377], [6595, 938.4, -3361]),
    art: ART(`<path d="${CONE}" opacity=".5"/><ellipse cx="110" cy="76" rx="70" ry="10"/><path d="M196 74V52l-10 2 34-28 40 28-10-2v22z"/>`),
    body: [
      'Snow melts on Mount Fuji and soaks into the ground. It creeps down through layers of lava, and the rock cleans it like a filter.',
      'That trip takes more than 80 years! The water comes up here, clean and clear, in the village of Oshino. Eight ponds are filled this way.',
      'So the water you see today may have been snow before your grandparents were born.',
    ],
    stat: [['8', 'spring ponds'], ['more than 80 years', 'trip through the lava']],
    look: 'the bottom of the pond. Can you see the stones?',
    sources: ['oshino'] },
  { name: 'The Climbing Trail', short: 'Above the trees', kicker: 'The Yoshida Trail, near the 7th Station', hour: 12, zoom: 1.15, summer: true,
    view: view([-1420, 2714, 5640], [-1477, 2749, 5733]),
    art: ART('<path d="M0 86c60-4 120-40 176-76h28c40 20 80 50 116 62"/><path d="M60 84l24-12-10-6 30-10-8-8 32-8-6-8 30-10" stroke-dasharray="4 4"/>'),
    body: [
      'Four trails lead to the top. This is the Yoshida Trail. It starts at the 5th Station, already 2,305 meters (7,562 feet) up, and goes on for 6.8 kilometers.',
      'Most people need about six hours to climb up. Many sleep in a mountain hut and wake in the dark to see the sunrise from the top.',
      'The trails are open only in summer. In other months, snow, ice and strong wind make the climb dangerous.',
    ],
    stat: [['2,305 m', 'height of the trail start'], ['about 6 hours', 'to climb up']],
    look: 'the ground. The dark and red stones are lava full of bubbles, called scoria. Press “Climb the trail” to go up.',
    sources: ['climb', 'fuji'] },
  { name: 'The Hōei Crater', short: 'A hole in the side of the mountain', kicker: 'On the southeast side', hour: 7.6, summer: true,
    view: view([-1930, 3330, 10700], [-1230, 2560, 9330]),
    art: ART('<path d="M20 80c70-8 100-44 124-68h40c10 10 20 22 30 32"/><path d="M196 44c14-10 44-6 56 8 8 14-4 26-24 26-22 0-42-16-32-34z"/><path d="M252 54c20 14 40 22 60 26"/>'),
    body: [
      'Mount Fuji’s newest eruption began on December 16, 1707, and lasted into 1708. It blew out of the side of the mountain, not the top.',
      'There was no flowing lava. Rocks and ash shot into the sky, and wind carried the ash all the way to Edo, now called Tokyo.',
      'Just 49 days earlier, a great earthquake had shaken Japan. Scientists think the two may be connected.',
      'Fuji is still an active volcano. Scientists watch it all day and all night.',
    ],
    stat: [['1707', 'the newest eruption began'], ['almost 100 km', 'how far ash fell']],
    look: 'the striped wall. Each stripe is a layer of ash or lava.',
    sources: ['hoei', 'jma'] },
  { name: 'The Top of Japan', short: 'Standing on the crater rim', kicker: 'The summit, 3,776 m', hour: 8, summer: true,
    view: view([-2395, 3757, 7330], [-2520, 3728, 7420]),
    art: ART('<path d="M20 40c40-20 80-24 110-16 30 6 60 6 90 0 40-8 60 4 84 18"/><path d="M60 46c40 30 160 34 210 0"/><path d="M96 62c30 14 100 14 132 0"/><circle cx="286" cy="16" r="7"/>'),
    body: [
      'You made it to the top. This deep bowl is the summit crater. Eight peaks stand around its rim. The highest one is Kengamine, across from you.',
      'It is cold up here. Air gets about 6.5 °C cooler for every 1,000 meters you climb (about 3.5 °F for every 1,000 feet).',
      'Many people in Japan have treated this mountain as holy for a very long time. The red or wooden gates on the trail, called torii, mark the way to Shinto shrines.',
    ],
    stat: [['3,776 m', 'Kengamine, the highest point'], ['8', 'peaks around the crater']],
    look: 'clouds that lie below you like a white sea.',
    sources: ['fuji', 'lapse', 'osm'] },
];

export const QUIZ = [
  { q: 'How did Mount Fuji get its smooth cone shape?', c: ['A glacier carved it', 'Layers of lava and ash piled up', 'People built it', 'The sea pushed it up'], a: 1, why: 'Fuji is a stratovolcano. Lava and ash built it up, one layer on another.' },
  { q: 'Where did the 1707 eruption come out?', c: ['The very top', 'Lake Kawaguchi', 'The southeast side', 'Under Tokyo'], a: 2, why: 'It broke through the side of the mountain and left the Hōei Crater.' },
  { q: 'How did the five lakes form?', c: ['Lava blocked rivers', 'Meteorites hit the ground', 'Workers dug them', 'The ocean flooded in'], a: 0, why: 'Lava flowed down and acted like a dam, and water filled in behind it.' },
];

export const OBJECTIVE = 'Explain how layers of lava and ash built Mount Fuji, show how the volcano shaped the land and water around it, and describe how conditions change as you climb.';
export const SUMMARY = [
  'Mount Fuji, or Fujisan, is the highest mountain in Japan: 3,776 meters (12,389 feet).',
  'It is a stratovolcano, a cone built from layers of lava and ash.',
  'Two older volcanoes, Komitake and Old Fuji, are buried inside it.',
  'Its newest eruption began in 1707. It came out of the southeast side, and ash fell on the city now called Tokyo.',
  'Fuji is still active, and scientists watch it all the time.',
  'Lava blocked rivers and made the five lakes on the north side.',
  'Aokigahara forest grows on top of lava from the year 864.',
  'Snowmelt takes more than 80 years to travel through the lava to the springs of Oshino.',
  'It became a World Heritage Site in 2013.',
];
export const VOCAB = [
  ['Stratovolcano', 'a tall, cone-shaped volcano made of layers of lava and ash'], ['Crater', 'a bowl-shaped hole where a volcano has erupted'], ['Lava', 'melted rock that has reached the surface; also the rock it turns into'], ['Volcanic ash', 'tiny, sharp bits of rock and glass blown out of a volcano'],
  ['Scoria', 'dark or red lava rock full of bubble holes'], ['Vent', 'an opening where lava, ash or gas comes out'], ['Active volcano', 'a volcano that could erupt again'], ['Pagoda', 'a tower with several roofs, one above another'], ['Torii', 'a gate that marks the way to a Shinto shrine'],
];
export const RELATED = [
  { href: '../country.html?id=japan', title: 'Japan', note: 'Country profile, people, land and water.' },
  { href: 'swiss-alps.html', title: 'The Swiss Alps', note: 'Compare a volcano that stands alone with a long mountain range.' },
  { href: 'grand-canyon.html', title: 'The Grand Canyon', note: 'Compare layers of lava with other layers of rock.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Inside of the volcano, plants and weather added',
  realText: 'The shape and height of the land come from public elevation data (Mapzen/Tilezen terrain tiles). The lakes, forests, roads, climbing trail, mountain huts and more than 41,000 buildings are placed from OpenStreetMap.',
  reconText: 'Nobody can see inside the volcano. “Look inside” is our model. It shows the order scientists describe, but the size and shape of the buried volcanoes are our estimate. Every tree, the farmhouse, water wheel and pond in Oshino, the clouds, snow, light and sound are our own. The pagoda stands in its real place at its real height, and we modeled its details. Building heights are mostly estimates. Rock, ground, thatch and leaf surfaces use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Mount Fuji! Drag to look around and pick a viewpoint below. Try the season buttons, too.',
  'viewpoint:0': 'How is the mountain in the water different from the real one?',
  'viewpoint:1': 'Press Spring, Summer and Fall. What changes, and what stays the same?',
  'viewpoint:2': 'Which lake has an island?',
  'viewpoint:3': 'Why do the roots spread sideways and not down?',
  'viewpoint:4': 'How old might this water be?',
  'viewpoint:5': 'Press “Climb the trail” and watch your height go up.',
  'viewpoint:6': 'Can you count the stripes in the crater wall?',
  'viewpoint:7': 'Look for the clouds below you.',
  'task:parts': 'Labels help here. You can turn them on in Settings.',
  'task:inside': 'Press “Look inside.” Then choose Steps 1, 2 and 3.',
  'task:cool': 'Press “Climb the trail.” Use “Jump to” if you want to skip ahead to the summit.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
