// Machu Picchu: facts, viewpoints, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-21.
export const SOURCES = {
  unesco: { short: 'UNESCO', title: 'Historic Sanctuary of Machu Picchu (World Heritage List no. 274)', publisher: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/list/274/', note: 'Inscribed 1983, mixed cultural and natural site, criteria (i)(iii)(vii)(ix); citadel at about 2,430 m in tropical mountain forest.' },
  promperu: { short: 'Peru Travel (PROMPERÚ)', title: 'Machu Picchu', publisher: 'PROMPERÚ, Peru’s official tourism board', url: 'https://www.peru.travel/en/attractions/machu-picchu', note: 'Built around 1450 under Pachacútec; scientific rediscovery by Hiram Bingham on 24 July 1911; agricultural and urban sectors; 370 orchid varieties; more than 443 bird species; spectacled bear.' },
  natgeo: { short: 'National Geographic', title: 'Machu Picchu (World Heritage series)', publisher: 'National Geographic, 2010', url: 'https://www.nationalgeographic.com/travel/world-heritage/article/machu-picchu', note: 'More than 700 terraces; stones fitted without mortar; solstice sunlight through a temple window.' },
  wiki: { short: 'Encyclopedia (Wikipedia)', title: 'Machu Picchu', publisher: 'Wikipedia, revision read 2026-12-21, citing Wright & Valencia Zegarra (2004), Bingham (2010), Ziółkowski & Kościuk (2022)', url: 'https://en.wikipedia.org/wiki/Machu_Picchu', note: 'Pachacuti 1438–1471; Arteaga, Richarte, Álvarez and Pablito (1911); Lizárraga 1902 inscription; Torreón; Intihuatana; terrace layers; rainfall over 1,800 mm; Hanan and Hurin.' },
  wikihp: { short: 'Encyclopedia: Huayna Picchu', title: 'Huayna Picchu', publisher: 'Wikipedia, revision read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Huayna_Picchu', note: 'Summit elevation 2,693 m.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry; data from SRTM and other public sources', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape of the mountains and the river gorge in this scene. River level near the city is about 2,000 m in this data.' },
  osm: { short: 'OpenStreetMap', title: 'Machu Picchu building, wall and terrace outlines', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: '94 building outlines, 171 terrace walls, paths, the Hiram Bingham road and the Urubamba River, downloaded 2026-12-21.' },
};

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };

const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'The Classic View', short: 'Above the Guardhouse', kicker: 'Overlook', hour: 9.0,
    view: view([96, 2536, 318], [-22, 2436, -60]),
    art: ART('<path d="M0 80 L60 62 L95 70 L130 40 L150 22 L165 30 L185 18 L205 44 L240 58 L320 50"/><path d="M80 78h160M95 72h130M110 66h100"/><path d="M182 18l6 8"/>'),
    body: [
      'This is the view on many postcards. You are just above the Guardhouse, a small stone house with a grass roof at the top of the farming terraces.',
      'The city sits on a narrow saddle of rock between two mountains. The pointed peak behind it is Huayna Picchu. In the Quechua language, machu means “old” and wayna means “young,” so the names are often translated “old peak” and “young peak.”',
    ],
    stat: [['2,430 m', 'height of the city above sea level (UNESCO)'], ['1983', 'year it joined the World Heritage List (UNESCO)']],
    look: 'the stepped terraces, the long green plaza, and the sharp peak of Huayna Picchu behind the city.',
    sources: ['unesco', 'wiki', 'osm'] },
  { name: 'Main Plaza', short: 'Two halves of one city', kicker: 'Urban sector', hour: 10.5,
    view: view([30, 2478, 110], [0, 2430, -20]),
    art: ART('<path d="M10 70h300"/><path d="M20 70V50h50v20M90 70V44h60v26M200 70V48h40v22M255 70V52h45v18"/><path d="M20 50l25-14 25 14M200 48l20-12 20 12"/><path d="M150 70c10-6 40-6 50 0"/>'),
    body: [
      'The long lawn in the middle is the Main Plaza. Peru’s official tourism board describes Machu Picchu in two parts: a farming area full of terraces and an urban area with temples, palaces and homes.',
      'Researchers call the higher western side of the plaza Hanan. It holds the most important temples. The lower eastern side, called Hurin, has homes and workshops.',
      'Most archaeologists think Machu Picchu was a royal estate for the Inca ruler Pachacuti, who ruled from 1438 to 1471. Building began around 1450.',
    ],
    stat: [['about 1450', 'when building began (PROMPERÚ)'], ['1438–1471', 'Pachacuti’s rule (encyclopedia)']],
    look: 'how the plaza steps down in levels instead of being one flat field.',
    sources: ['promperu', 'wiki'] },
  { name: 'Temple of the Sun', short: 'The curved tower', kicker: 'Hanan · upper town', hour: 7.2,
    view: view([58, 2442, 108], [27, 2425, 86]),
    art: ART('<path d="M100 80V40c0-22 120-22 120 0v40"/><path d="M100 50h120M100 60h120M100 70h120"/><path d="M150 36l4 14h12l4-14z"/><path d="M60 80h200"/>'),
    body: [
      'This rounded tower, also called the Torreón, has some of the finest stonework at Machu Picchu. Its curved wall of fitted granite blocks wraps around a huge natural rock that was carved into steps and ledges.',
      'Openings in the wall let sunlight fall in special patterns. National Geographic reports that at a solstice, light through one window lines up with the carved rock inside. Recent studies suggest it was used for ceremonies about the sun rather than as an exact measuring tool.',
      'Under the rock is a cave lined with fine walls. Hiram Bingham named it the “Royal Tomb.”',
    ],
    look: 'the smooth curve of the wall and its trapezoid-shaped window.',
    sources: ['natgeo', 'wiki', 'osm'] },
  { name: 'Sacred Plaza', short: 'Temple of the Three Windows', kicker: 'Religious center', hour: 8.0,
    view: view([-45, 2443.5, 49], [-26, 2439.8, 35]),
    art: ART('<path d="M40 80V26h240v54"/><path d="M80 70l6-34h22l6 34M150 70l6-34h22l6 34M220 70l6-34h22l6 34"/><path d="M40 40h240M40 56h240"/>'),
    body: [
      'This small square was the religious heart of the city. On its east side, the Temple of the Three Windows has a wall of huge white granite blocks with three large trapezoid windows that look out over the Main Plaza.',
      'Inca stonemasons fitted many blocks together without mortar so tightly that, as National Geographic puts it, a knife blade cannot slip into the cracks.',
      'In 1911 Hiram Bingham found “Lizárraga 1902” written in charcoal on the middle window. It showed that a Peruvian, Agustín Lizárraga, had reached the ruins years earlier.',
    ],
    look: 'the three windows: each one is wider at the bottom than at the top.',
    sources: ['wiki', 'natgeo', 'osm'] },
  { name: 'Intihuatana Hill', short: 'The carved sun stone', kicker: 'Top of the urban sector', hour: 9.5,
    view: view([-65, 2452.2, -11.5], [-70.5, 2451.6, -26]),
    art: ART('<path d="M60 82h200M80 74h160M100 66h120M120 58h80"/><path d="M145 58V36h30v22"/><path d="M152 36l8-14 8 14"/>'),
    body: [
      'Stairs climb this terraced hill to a carved granite stone called the Intihuatana. The Quechua name means “the place where the sun is tied.”',
      'People once guessed it was a sundial, but many scholars now doubt that. It may have helped people watch the sun along the horizon, and it lines up with sacred mountains around it.',
      'Around 11 November and 30 January the noon sun is almost straight overhead, so the stone casts almost no shadow.',
    ],
    look: 'the stone’s tall corner pointing upward. Try the Midday button and watch the shadows shrink.',
    sources: ['wiki', 'osm'] },
  { name: 'Farming Terraces', short: 'Steps on the mountainside', kicker: 'Agricultural sector', hour: 15.8,
    view: view([215, 2442, 160], [95, 2452, 225]),
    art: ART('<path d="M0 84h320M30 72h260M60 60h200M90 48h140M120 36h80"/><path d="M30 84V72M60 72V60M90 60V48M120 48V36"/><path d="M290 84V72M260 72V60M230 60V48M200 48V36"/>'),
    body: [
      'National Geographic counts more than 700 terraces at Machu Picchu. These flat steps turned steep slopes into fields, held the soil in place and helped stop landslides.',
      'Engineer Kenneth Wright dug into them in the 1990s. He found they were built in layers: large stones at the bottom, loose gravel above, and rich topsoil carried up from the valley on top. Heavy rain could soak in and drain away.',
      'This area gets more than 1,800 mm of rain a year, so the terraces rarely needed watering. Maize and potatoes grew here.',
    ],
    stat: [['700+', 'terraces (National Geographic)'], ['1,800+ mm', 'rain each year (Wright)']],
    look: 'how each terrace wall follows the shape of the mountain.',
    sources: ['natgeo', 'wiki', 'osm'] },
  { name: 'Huayna Picchu & the Gorge', short: 'River on three sides', kicker: 'Landscape', hour: 8.0,
    view: view([1150, 3200, -1450], [-60, 2350, -330]),
    art: ART('<path d="M0 84c60-10 80-30 120-30s70 26 110 22 60-20 90-18"/><path d="M120 54l30-44 26 40"/><path d="M40 70c40 8 90 10 140 2"/>'),
    body: [
      'From up here you can see the Urubamba River curl around the mountain on three sides. In our elevation data the river below the city flows at about 2,000 m, roughly 430 m lower than the plaza.',
      'Huayna Picchu rises to about 2,690 m. A steep Inca path with terraces and buildings climbs all the way to its top.',
      'UNESCO describes the setting as tropical mountain forest. Peru’s tourism board counts about 370 kinds of orchids and more than 440 kinds of birds here, including the bright red Andean cock-of-the-rock. Spectacled bears live in the forest too.',
    ],
    stat: [['≈2,000 m', 'river level below the city (elevation data)'], ['370', 'kinds of orchids (PROMPERÚ)']],
    look: 'the morning mist drifting in the valley and the zig-zag Hiram Bingham road.',
    sources: ['tilezen', 'wikihp', 'unesco', 'promperu'] },
  { name: 'Sun Gate & the 1911 Visit', short: 'Where the Inca Trail arrives', kicker: 'Intipunku', hour: 8.4,
    view: view([1165, 2722, 676], [-10, 2445, 40]), clearMist: true,
    art: ART('<path d="M0 84l80-30 60 10 80-40 100 30"/><path d="M200 34v-18h20v18"/><path d="M204 30l4-10h4l4 10"/><path d="M40 80c60-20 140-30 180-46" stroke-dasharray="4 6"/>'),
    body: [
      'Travelers on the Inca Trail first see the city from Intipunku, the Sun Gate, on the ridge to the southeast. At least ten Inca roads connect Machu Picchu with nearby places.',
      'On 24 July 1911, Hiram Bingham of Yale University was led to the ruins by Melchor Arteaga, a local farmer. Two Quechua families, the Richartes and the Álvarezes, were already farming some of the terraces. Pablito Richarte, an 11-year-old boy, guided Bingham to the main ruins.',
      'Bingham made Machu Picchu famous around the world, but local people had known about it all along.',
    ],
    look: 'the whole city in one glance, the way trail hikers first see it.',
    sources: ['promperu', 'wiki', 'osm'] },
];

export const QUIZ = [
  { q: 'About how high above sea level is the city of Machu Picchu?', c: ['About 430 m', 'About 2,430 m', 'About 6,270 m', 'About 24,300 m'], a: 1, why: 'UNESCO gives about 2,430 m. The river below is roughly 430 m lower.' },
  { q: 'What were the stepped terraces mainly for?', c: ['Seats for crowds', 'Farming and holding the steep soil in place', 'Hiding gold', 'Landing spots for birds'], a: 1, why: 'The terraces made flat fields, held soil and helped stop landslides.' },
  { q: 'Who led Hiram Bingham to the ruins in 1911?', c: ['A local farmer, Melchor Arteaga, and an 11-year-old boy, Pablito', 'A Spanish soldier', 'A team from UNESCO', 'Nobody — he found it alone'], a: 0, why: 'Local people already knew the ruins and showed him the way.' },
];

export const OBJECTIVE = 'Explain how Machu Picchu’s builders used a steep mountain saddle above the Urubamba River, and read heights and landforms from a 3D model.';
export const SUMMARY = [
  'Machu Picchu sits on a narrow saddle between two peaks, about 2,430 m above sea level (UNESCO).',
  'The Urubamba River curls around the mountain on three sides, roughly 430 m below the city in our elevation data.',
  'Inca builders began the city around 1450, probably as a royal estate for the ruler Pachacuti (PROMPERÚ; encyclopedia).',
  'More than 700 terraces turned steep slopes into farm fields and held the soil in place (National Geographic).',
  'The Temple of the Sun, the Temple of the Three Windows and the Intihuatana stone show some of the finest Inca stonework.',
  'Local farmers already knew the ruins when they guided Hiram Bingham there on 24 July 1911.',
];
export const VOCAB = [
  ['Saddle', 'a low, curved ridge between two higher peaks'], ['Gorge', 'a deep, narrow valley with steep sides, usually cut by a river'],
  ['Terrace', 'a flat step built into a slope for farming'], ['Ashlar', 'cut stone blocks shaped to fit tightly together'],
  ['Quechua', 'the language of the Inca, still spoken in the Andes today'], ['Cloud forest', 'a mountain forest that is often wrapped in mist and clouds'],
  ['World Heritage Site', 'a place UNESCO lists as important to all people'],
];
export const RELATED = [
  { href: '../../articles/machu-picchu.html', title: 'Machu Picchu (History Explorer article)', note: 'Read more about the city’s history and how we know it.' },
  { href: '../../trails/south-america.html', title: 'South America: Land, Stone, and Cord', note: 'A History Explorer trail through Andean history.' },
  { href: '../../articles/inka-khipu.html', title: 'Inka Khipu: Records in Knotted Cords', note: 'How the Inca kept records without writing.' },
  { href: '../../articles/inka-full-checkerboard-unku.html', title: 'An Inka Checkerboard Tunic', note: 'Cloth, color and identity in the Inca world.' },
  { href: '../index.html?place=peru', title: 'Peru on the World Explorer globe', note: 'Country profile, map and facts about Peru.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real terrain', recon: 'Reconstructed buildings',
  realText: 'The mountains, the river gorge and all heights come from public elevation data (SRTM, through Mapzen/Tilezen terrain tiles). The positions of buildings, walls, terraces, paths, the road and the river come from OpenStreetMap outlines.',
  reconText: 'Wall heights, the shapes of the stones, roofs, trees, clouds, sound and lighting are a reconstruction made by code. The stone, grass, path and thatch surfaces use free photo textures from Poly Haven (CC0) taken at other places, and the grass, ferns, shrubs and leaves are stand-in plants from Poly Haven, not the real plants of Machu Picchu. Thatched roofs show the few reconstructed houses like those at the site today. Huayna Picchu’s summit was raised to its published height because the elevation data smooths narrow peaks, and the river channel was deepened to match the map.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Machu Picchu! Drag to look around and pick a viewpoint below. When you are ready, open Field tasks (the checklist button) to start observing.',
  'viewpoint:0': 'This classic view shows the whole city on its saddle. Notice the steep drop on both sides.',
  'viewpoint:4': 'You are on the Intihuatana hill. Watch the Ground number at the top — it tells you how high the land is here.',
  'viewpoint:6': 'See how the river bends around the mountain? This view helps with the river task.',
  'task:trace': 'Zoom out until you can see the whole river loop, then click the water in three different places: north, east and west.',
  'task:compare': 'Use the Ground number at the top of the screen. It shows how high the land is right under your camera.',
  'task:find': 'The Sacred Plaza is a small square near the Intihuatana hill. Place labels (in Settings) can help.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
