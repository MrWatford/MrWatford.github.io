// Great Wall at Mutianyu: facts, viewpoints, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-22.
export const SOURCES = {
  unesco: { short: 'UNESCO', title: 'The Great Wall (World Heritage List no. 438)', publisher: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/list/438/', note: 'Listed 1987; more than 20,000 km of walls, forts, passes and beacon towers from many periods; building went on until the Ming dynasty (1368–1644).' },
  beijing: { short: 'Visit Beijing', title: 'The Great Wall at Mutianyu', publisher: 'Beijing Municipal Bureau of Culture and Tourism', url: 'https://english.visitbeijing.com.cn/article/47OOq8YQ1gV', note: 'Granite wall 7 to 8 m high; 22 watchtowers about 100 m apart; battlements on both sides; the 1404 pass; Ox Horn Edge at 1,039 m; woods over 96% of the area; restored from 1983, opened to everyone in 1988.' },
  wiki: { short: 'Encyclopedia: Mutianyu', title: 'Mutianyu', publisher: 'Wikipedia, read 2026-12-22', url: 'https://en.wikipedia.org/wiki/Mutianyu', note: 'First wall in the mid-500s (Northern Qi); 1404 pass; rebuilt 1569; 22 towers on a 2,250 m stretch; wall top 4 to 5 m wide.' },
  wikigw: { short: 'Encyclopedia: Great Wall', title: 'Great Wall of China', publisher: 'Wikipedia, read 2026-12-22', url: 'https://en.wikipedia.org/wiki/Great_Wall_of_China', note: 'Total of 21,196.18 km in the 2012 survey; smoke and fire signals; lime mortar mixed with sticky rice; not visible from the Moon.' },
  wikiqi: { short: 'Encyclopedia: Qi Jiguang', title: 'Qi Jiguang', publisher: 'Wikipedia, read 2026-12-22', url: 'https://en.wikipedia.org/wiki/Qi_Jiguang', note: 'Ming general (1528–1588) who had more than 1,000 watchtowers built along the wall near Beijing.' },
  tcg: { short: 'TravelChinaGuide', title: 'Mutianyu Great Wall Construction', publisher: 'TravelChinaGuide', url: 'https://www.travelchinaguide.com/china_great_wall/scene/beijing/mutianyu-construction.htm', note: 'Granite blocks, brick faces and rammed-earth core; hollow watchtowers; the Big Corner Tower where walls meet.' },
  rti: { short: 'Aerosol history (RTI)', title: 'Aerosol Science and Technology: History and Reviews, chapter 14', publisher: 'RTI International, edited by David S. Ensor', url: 'https://www.rti.org/sites/default/files/resources/bk-0003-1109-chapter14.pdf', note: 'Smoke code: one column for up to 100 enemies, two for 500, three for 1,000.' },
  baike: { short: 'Baidu Baike', title: 'Beacon Tower', publisher: 'Baidu Baike', url: 'https://baike.baidu.com/en/item/Beacon%20Tower/1438981', note: 'Ming signal order from the 1460s: four signals for more than 5,000 and five for more than 10,000, each with cannon shots.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry; data from SRTM and other public sources', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of every mountain in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Great Wall line, watchtowers, roads and cable car', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Path of the wall and positions of its towers, downloaded 2026-12-22.' },
};

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'The Wall on the Ridge', short: 'A stone dragon on the mountains', kicker: 'Overlook', hour: 15.5,
    view: view([-338, 702, -505], [-700, 640, -960]),
    art: ART('<path d="M0 74c40-30 60-20 90-34s50 8 80-10 60-6 80-18 40 4 70-8"/><path d="M0 80c40-30 60-20 90-34s50 8 80-10 60-6 80-18 40 4 70-8"/><path d="M84 40V28h14v12M164 30V18h14v12M244 14V4h12v10"/>'),
    body: [
      'You are above Mutianyu (moo-tyen-yoo), a part of the Great Wall about 70 km north of central Beijing. The wall follows the top of the ridge like a road in the sky.',
      'Builders chose the ridge on purpose. Attackers had to climb a steep slope just to reach the wall, and guards could see far in both directions.',
      'The Great Wall is not one wall. UNESCO describes more than 20,000 km of walls, forts, passes and beacon towers, built in many different periods.',
    ],
    stat: [['20,000+ km', 'all parts, all periods (UNESCO)'], ['1987', 'joined the World Heritage List (UNESCO)']],
    look: 'how the land drops away on both sides of the wall.',
    sources: ['unesco', 'osm', 'tilezen'] },
  { name: 'On Top of the Wall', short: 'Battlements on both sides', kicker: 'The walkway', hour: 15.4,
    view: view([-253.3, 557.1, -158], [-263, 566.2, -217]),
    art: ART('<path d="M0 84L120 40M320 84L200 40M120 40h80"/><path d="M14 74V54h26v10M60 58V40h22v10M306 74V54h-26v10M260 58V40h-22v10"/>'),
    body: [
      'The top is a brick-paved walkway 4 to 5 m wide. That is about as wide as two cars side by side, so guards could move quickly from tower to tower.',
      'Look at the walls beside you. The square teeth are called merlons, and the gaps between them let guards look out while staying protected. Small holes lower down were for watching and shooting.',
      'Most of the Great Wall has these battlements only on the outer side. Mutianyu has them on both sides, which is rare.',
    ],
    stat: [['7–8 m', 'height of the wall (Visit Beijing)'], ['4–5 m', 'width of the top (encyclopedia)']],
    look: 'the steps. Where the ridge is steep, the walkway turns into stairs.',
    sources: ['beijing', 'wiki'] },
  { name: 'The Pass', short: 'Zhengguantai, three towers in one', kicker: 'Gate through the mountains', hour: 14.2,
    view: view([0, 517, 590], [66, 495, 535]),
    art: ART('<path d="M60 84V40h50v44M110 84V26h100v58M210 84V40h50v44"/><path d="M104 26h112l-14-12h-84z"/><path d="M146 84V62a14 14 0 0 1 28 0v22"/>'),
    body: [
      'This low point in the ridge was the easiest place to cross, so it needed the strongest guard. In 1404 the Ming dynasty built this pass here.',
      'It is made of three towers joined together: a large one in the middle and a smaller one on each side. The rooms inside connect.',
      'In our elevation data this is the lowest part of the restored wall, at about 487 m above sea level.',
    ],
    stat: [['1404', 'the pass was built (Visit Beijing)'], ['≈487 m', 'height of the ground here (elevation data)']],
    look: 'the three towers standing shoulder to shoulder.',
    sources: ['beijing', 'wiki', 'tilezen'] },
  { name: 'Big Corner Tower', short: 'Where three walls meet', kicker: 'Tower 1', hour: 8.6,
    view: view([345, 652, 745], [262, 598, 652]),
    art: ART('<path d="M120 80V34h80v46"/><path d="M120 34v-8h12v8h12v-8h12v8h12v-8h12v8h12v-8h8v8"/><path d="M120 62L0 84M200 62l120 10M160 80v10"/>'),
    body: [
      'Three lines of wall come together at this tower. One runs west along the ridge you just saw. One drops steeply to the east. The third turns south along a side ridge.',
      'Branch walls like these guarded extra ridges that attackers might climb.',
      'The walls to the east and south have not been restored. Trees and grass grow on them, and most of the battlements have fallen.',
    ],
    look: 'the difference between the restored wall and the broken walls beyond it.',
    sources: ['tcg', 'beijing', 'osm'] },
  { name: 'Inside a Watchtower', short: 'A fort, a home and a storeroom', kicker: 'Tower 6', hour: 15.6,
    view: view([-70, 536, 412], [-40, 527.5, 389]),
    art: ART('<path d="M80 84V20h160v64"/><path d="M80 20v-8h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8h14v-8h14v8"/><path d="M104 60V46a9 9 0 0 1 18 0v14zM151 60V46a9 9 0 0 1 18 0v14zM198 60V46a9 9 0 0 1 18 0v14z"/>'),
    body: [
      'Mutianyu’s 22 watchtowers stand about 100 m apart. Guards in one tower could always see and help the next one.',
      'The towers are hollow. A passage runs through each one, and arched windows let in light and gave archers a place to shoot from. Soldiers could shelter inside and store supplies.',
      'The Ming general Qi Jiguang (chee jee-gwong) pushed for hollow towers. More than 1,000 were built along the wall near Beijing while he was in charge.',
    ],
    stat: [['22', 'watchtowers at Mutianyu (Visit Beijing)'], ['1,000+', 'towers built under Qi Jiguang (encyclopedia)']],
    look: 'the arched windows. Press “Walk the wall” to go through a tower yourself.',
    sources: ['beijing', 'wikiqi', 'tcg'] },
  { name: 'The Long Climb', short: 'Stairs to Tower 20', kicker: 'Steep ridge', hour: 14.6,
    view: view([-806, 688, -1330], [-905, 708, -1420]),
    art: ART('<path d="M20 84h30V74h30V64h30V54h30V44h30V34h30V24h30V14h60"/><path d="M20 70h20V60h30V50h30V40h30V30h30V20h30V10h30V0"/>'),
    body: [
      'Here the wall climbs about 95 m in only about 200 m of walking. That is like climbing a 30-story building.',
      'The lower wall is made of heavy granite blocks. Bricks form the battlements, windows and floor. The mortar was lime mixed with sticky-rice soup, which made it very strong.',
      'Every stone and brick had to come up these slopes. There were no engines, only people, animals and simple tools.',
    ],
    stat: [['≈95 m', 'climb from the dip to Tower 20 (elevation data)']],
    look: 'the level rows of stone, even where the wall itself goes steeply uphill.',
    sources: ['tilezen', 'wikigw', 'tcg'] },
  { name: 'Ox Horn Edge', short: 'The wild wall', kicker: 'Beyond Tower 23', hour: 16.2,
    view: view([-1712, 1046, -1968], [-1800, 985, -2135]),
    art: ART('<path d="M20 84c40-10 60-50 110-66 40-12 60 10 50 36-6 16 20 26 50 20s60-6 90-20"/><path d="M130 18l6 8M150 14l4 9M172 22l-6 8"/>'),
    body: [
      'Past the last restored tower the wall climbs to a cliff top, bends back sharply and drops again. From far away the curve looks like an ox’s horn, so people call it Ox Horn Edge.',
      'The peak beside the bend is 1,039 m high. This part has never been rebuilt. Rain, ice and tree roots have been breaking it apart for centuries.',
      'Old walls like this are fragile and dangerous. Here in 3D you can study them without harming them.',
    ],
    stat: [['1,039 m', 'height of the peak (Visit Beijing). Our elevation data smooths sharp peaks and reads about 1,030 m.']],
    look: 'the broken battlements, and the small trees growing on top of the wall.',
    sources: ['beijing', 'osm'] },
  { name: 'A Ming Watch', short: 'Smoke on the ridge, about 1572', kicker: 'Long ago', hour: 15.4, past: true, signal: 1,
    view: view([-282, 676, -452], [-470, 652, -690]),
    art: ART('<path d="M130 84V52h60v32"/><path d="M130 52v-7h10v7h10v-7h10v7h10v-7h10v7h10"/><path d="M160 44c-14-12 12-18 0-30s10-14 2-14"/><path d="M0 84l60-12h70M190 72l130 8"/>'),
    body: [
      'It is about 1572. The wall here has just been rebuilt, and a guard has seen riders in the valley. He lights a signal. The next tower sees it and lights its own, and the warning runs along the ridge.',
      'By day the guards used smoke. By night they used fire. A Ming rule from the 1460s turned the signals into a code: more columns meant more attackers, and cannon shots repeated the message.',
      'One column meant about 100 enemies. Two meant 500, three meant 1,000, four meant more than 5,000 and five meant more than 10,000.',
    ],
    look: 'the order in which the towers light up. Try “Send a signal,” and then choose Night.',
    sources: ['rti', 'baike', 'wikigw', 'wiki'] },
];
export { view };

export const QUIZ = [
  { q: 'Why did builders put the wall along the top of the ridge?', c: ['The ground there was flat', 'It was harder to attack, and guards could see far', 'It was close to the sea', 'There was more wood to build with'], a: 1, why: 'A ridge gives guards a wide view and makes attackers climb a steep slope first.' },
  { q: 'Which sentence about the Great Wall is true?', c: ['It is one wall built by one emperor', 'You can easily see it from the Moon', 'It is many walls and forts built in many periods', 'All of it is made of granite'], a: 2, why: 'UNESCO describes more than 20,000 km of walls, forts, passes and beacon towers from different periods. You cannot see it from the Moon with your eyes.' },
  { q: 'What is unusual about the battlements at Mutianyu?', c: ['They are on both sides of the wall', 'They are made of wood', 'They are only inside the towers', 'There are none'], a: 0, why: 'Most of the Great Wall has battlements only on the outer side.' },
];

export const OBJECTIVE = 'Explain how Ming builders used a mountain ridge to defend a border, and read heights and landforms from a 3D model.';
export const SUMMARY = [
  'The Great Wall is many walls, forts, passes and beacon towers built over many centuries: more than 20,000 km in all (UNESCO).',
  'At Mutianyu, people first built a wall in the mid-500s. The Ming dynasty added the pass in 1404 and rebuilt the wall in 1569 (encyclopedia).',
  'The wall follows the ridge, so attackers had to climb and guards could see far.',
  'Granite blocks form the lower wall. Bricks form the battlements, windows and walkway.',
  'Twenty-two hollow watchtowers stand about 100 m apart, close enough to help each other (Visit Beijing).',
  'Guards sent warnings with smoke by day and fire by night. More columns meant more attackers.',
  'Restoration began in 1983. The unrestored walls nearby show what weather and tree roots do over time.',
];
export const VOCAB = [
  ['Ridge', 'the long, narrow top of a hill or mountain'], ['Pass', 'a low place where people can cross a line of mountains'],
  ['Battlement', 'a low wall with gaps, built on top of a fort for protection'], ['Merlon', 'one of the solid “teeth” of a battlement'],
  ['Beacon', 'a fire or smoke signal used to send a warning'], ['Dynasty', 'a line of rulers from the same family'],
  ['Mortar', 'a paste that hardens and holds stones or bricks together'], ['Restoration', 'careful repair that brings something old back toward its earlier condition'],
];
export const RELATED = [
  { href: '../../time-machine/great-wall.html', title: 'Time Machine: Construction of the Great Wall', note: 'Carry stone up the ridge and build two kinds of wall.' },
  { href: '../../articles/qin-han-china.html', title: 'Qin and Han China (History Explorer article)', note: 'The first emperors and the earlier northern walls.' },
  { href: '../../myth-vs-fact/index.html', title: 'Myth vs. Fact', note: 'Check famous history claims against the evidence.' },
  { href: '../index.html?place=china', title: 'China on the World Explorer globe', note: 'Country profile, map and facts about China.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real terrain', recon: 'Reconstructed wall',
  realText: 'The mountains and all heights come from public elevation data (SRTM, through Mapzen/Tilezen terrain tiles). The path of the wall, the positions and sizes of most towers, the roads and the cable car come from OpenStreetMap.',
  reconText: 'The wall and towers were built by code from published sizes. The number of windows, the small guardhouses, broken places, trees, colors, clouds, sound and lighting are our reconstruction. The ridge was sharpened by a few meters beside the wall because the elevation data smooths narrow ridges. The “about 1572” view shows every wall whole and every nearby tower lit; we do not know exactly how each part looked that year. The smoke signals show the published code, not a real event. Stone, ground and leaf surfaces use free photo textures from Poly Haven (CC0) taken at other places, and the plants are stand-ins, not the real trees of Mutianyu.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Great Wall! Drag to look around and pick a viewpoint below. Press “Walk the wall” to stroll along the top.',
  'viewpoint:1': 'You are standing where the guards walked. Both sides have battlements here.',
  'viewpoint:2': 'Remember this pass. You will need its height for one of the field tasks.',
  'viewpoint:6': 'Compare this wall with the restored part. What is missing?',
  'viewpoint:7': 'Watch the smoke travel from tower to tower. How long would a runner take to carry the same news?',
  'task:trace': 'Labels help here. You can turn them on in Settings.',
  'task:compare': 'Use the Ground number at the top of the screen. It shows how high the land or wall is under your camera.',
  'task:signal': 'Send one, two and three columns. Read what each one means before you choose.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
