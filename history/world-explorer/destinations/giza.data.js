// The Pyramids of Giza: facts, viewpoints, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-21.
export const SOURCES = {
  egy: { short: 'Egypt’s Ministry of Tourism and Antiquities', title: 'The Great Pyramid', publisher: 'Egyptian Monuments (egymonuments.gov.eg)', url: 'https://egymonuments.gov.eg/monuments/the-great-pyramid', note: 'King Khufu’s reign, about 2589–2566 BC; original height 146.5 m; building took about 10 to 20 years; tallest building in the world for about 3,800 years.' },
  khufu: { short: 'Encyclopedia: Great Pyramid', title: 'Great Pyramid of Giza', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza', note: 'Height 146.6 m when built and 138.5 m today; base 230.3 m; about 2.3 million blocks, roughly 6 million tonnes; casing stone from Tura and granite from Aswan.' },
  khafre: { short: 'Encyclopedia: Pyramid of Khafre', title: 'Pyramid of Khafre', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Pyramid_of_Khafre', note: 'Height 143.5 m when built and 136.4 m today; bedrock about 10 m higher than Khufu’s; casing left near the top; valley temple of huge limestone blocks covered in red granite, with sockets for 23 statues.' },
  menk: { short: 'Encyclopedia: Pyramid of Menkaure', title: 'Pyramid of Menkaure', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Pyramid_of_Menkaure', note: 'About 65 m tall when built and 61 m today; the lowest 16 courses were red granite from Aswan.' },
  sphinx: { short: 'Encyclopedia: Great Sphinx', title: 'Great Sphinx of Giza', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Great_Sphinx_of_Giza', note: '73 m long, 20 m high and 19 m wide at the back; carved from the bedrock; faces east; usually linked with Khafre, though scholars do not all agree.' },
  stela: { short: 'Encyclopedia: Dream Stele', title: 'Dream Stele', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Dream_Stele', note: 'Granite slab set up by Thutmose IV around 1401 BC between the Sphinx’s front paws; 3.6 m tall.' },
  ship: { short: 'Encyclopedia: Khufu ship', title: 'Khufu ship', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Khufu_ship', note: '43.4 m long; found in 1954 by Kamal el-Mallakh in a sealed pit; moved to the Grand Egyptian Museum in August 2021.' },
  merer: { short: 'Encyclopedia: Diary of Merer', title: 'Diary of Merer', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Diary_of_Merer', note: 'Papyrus logbooks found in 2013 at Wadi al-Jarf; a crew of about 40 boatmen moved limestone from Tura to Giza in King Khufu’s time.' },
  pnas: { short: 'PNAS study (2022)', title: 'Nile waterscapes facilitated the construction of the Giza pyramids during the 3rd millennium BCE', publisher: 'Sheisha and others, Proceedings of the National Academy of Sciences, 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9477388/', note: 'Pollen evidence for the Khufu branch, a vanished arm of the Nile that carried enough water for boats to reach the Pyramid Harbor. We read the study’s summary (abstract).' },
  aera: { short: 'AERA', title: 'The Lost City of the Pyramids', publisher: 'Ancient Egypt Research Associates', url: 'https://aeraweb.org/projects/lost-city/', note: 'Excavations of the pyramid builders’ town, about 7 hectares, with bakeries, storage buildings and kitchens.' },
  heit: { short: 'Encyclopedia: Heit el-Ghurab', title: 'Heit el-Ghurab', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Heit_el-Ghurab', note: 'Town by the Wall of the Crow, excavated by Mark Lehner and AERA from 1988; an organized, well-fed workforce rather than slaves.' },
  giza: { short: 'Encyclopedia: Giza pyramid complex', title: 'Giza pyramid complex', publisher: 'Wikipedia, read 2026-12-21', url: 'https://en.wikipedia.org/wiki/Giza_pyramid_complex', note: 'About 9 km west of the Nile and 13 km southwest of central Cairo; World Heritage Site since 1979 as part of Memphis and its Necropolis.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry; data from SRTM and other public sources', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape of the plateau, the desert hills and the Nile valley.' },
  osm: { short: 'OpenStreetMap', title: 'Pyramids, tombs, temples, streets and the Nile', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Nine pyramids, 590 tomb and ruin outlines, temples, paths, streets and the banks and islands of the Nile, downloaded 2026-12-21.' },
};

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;

export const VIEWPOINTS = [
  { name: 'Where Desert Meets the Valley', short: 'All three great pyramids', kicker: 'Overlook · today', hour: 7.6,
    view: view([880, 172, 330], [90, 82, -90]),
    art: ART('<path d="M0 78h320"/><path d="M30 78l58-56 58 56M120 78l52-50 52 50M226 78l26-26 26 26"/><path d="M88 22l14 56M172 28l12 50"/>'),
    body: [
      'You are looking northwest across the Giza Plateau, a shelf of limestone at the edge of the desert. From right to left stand the pyramids of three kings: Khufu, Khafre and Menkaure.',
      'They were built as royal tombs about 4,500 years ago. The green Nile valley and the busy city of Giza begin right at the foot of the plateau. The river itself is now about 9 km to the east.',
    ],
    stat: [['1979', 'year it joined the World Heritage List'], ['≈9 km', 'from the pyramids to the Nile today']],
    look: 'the sharp line where dry sand stops and the valley begins.',
    sources: ['giza', 'tilezen', 'osm'] },
  { name: 'The Great Pyramid', short: 'Tomb of King Khufu', kicker: 'Northern pyramid', hour: 8.8,
    view: view([396, 70, -158], [300, 104, -322]),
    art: ART('<path d="M60 84L160 10l100 74z"/><path d="M160 10l24 74"/><path d="M82 68h146M103 52h100M125 36h58"/>'),
    body: [
      'This is the largest pyramid in Egypt. It holds about 2.3 million blocks that weigh roughly 6 million tonnes together. Each side of the base is about 230 m long, longer than two football fields.',
      'It was about 146.6 m tall when it was finished. The smooth outer stones and the tip are gone, so today it is about 138.5 m tall. It stayed the tallest building in the world for more than 3,700 years.',
      'The rough steps you see were never meant to show. They were covered by a smooth skin of white limestone.',
    ],
    stat: [['2.3 million', 'blocks (encyclopedia)'], ['138.5 m', 'height today, 146.6 m when new']],
    look: 'the size of the bottom blocks. Many are taller than a table.',
    sources: ['khufu', 'egy'] },
  { name: 'The Last Smooth Stones', short: 'Top of Khafre’s pyramid', kicker: 'Middle pyramid', hour: 9.2,
    view: view([92, 176, 142], [-74, 166, 1]),
    art: ART('<path d="M70 88L160 6l90 82"/><path d="M128 36l8-4 8 5 9-4 8 4 9-5 8 4 14 0"/><path d="M160 6l18 82"/><path d="M96 66h130M80 80h162"/>'),
    body: [
      'Near the top of Khafre’s pyramid, some of the smooth casing stones are still in place. They show how all three pyramids once looked from top to bottom.',
      'The casing was fine white limestone from Tura, across the river. Over the centuries people took most of it away to use again in other buildings.',
      'Khafre’s pyramid often looks like the tallest one. It is really a little shorter than Khufu’s, but it stands on higher bedrock.',
    ],
    stat: [['136.4 m', 'height today, 143.5 m when new'], ['≈10 m', 'higher bedrock than Khufu’s pyramid']],
    look: 'the ragged edge where smooth casing stops and rough blocks begin. Press “Long ago” to see the whole skin return.',
    sources: ['khafre', 'khufu'] },
  { name: 'Menkaure and the Small Pyramids', short: 'View from the desert', kicker: 'Southern desert', hour: 16.0,
    view: view([-262, 112, 905], [-150, 100, 330]),
    art: ART('<path d="M0 80h320"/><path d="M20 80l12-12 12 12M50 80l12-12 12 12M80 80l14-14 14 14"/><path d="M110 80l34-32 34 32M160 80l48-54 48 54M226 80l40-48 40 48"/>'),
    body: [
      'From the desert, the three great pyramids line up behind three small ones. The nearest large pyramid belongs to King Menkaure. At about 61 m today, it is less than half as tall as Khufu’s.',
      'Its lowest 16 layers were covered in red granite. That hard stone came by boat from Aswan, more than 900 km to the south.',
      'The small pyramids beside it are often called the queens’ pyramids.',
    ],
    stat: [['61 m', 'Menkaure’s pyramid today'], ['16', 'layers of red granite at the bottom']],
    look: 'how the pyramids line up at an angle, from northeast to southwest.',
    sources: ['menk', 'khufu', 'osm'] },
  { name: 'The Great Sphinx', short: 'Carved from one hill of rock', kicker: 'Edge of the plateau', hour: 8.0,
    view: view([630, 30.5, 61], [604, 31, 71.5]),
    art: ART('<path d="M20 80h280"/><path d="M60 80V62c20-12 80-12 110-6l10-26c4-14 36-14 40 0l8 26v10h60v14"/><path d="M188 40h22M196 46h8"/>'),
    body: [
      'The Sphinx has the body of a lion and the head of a king. It was not built from blocks. Workers cut it out of the limestone bedrock, so the statue and the ground are one piece of stone.',
      'It is 73 m long and 20 m high, and it faces east toward the sunrise. Many scholars think it was made for King Khafre, but they do not all agree.',
      'Look at the wavy bands on its body. Some layers of the rock are softer, so they have worn away faster. The head was carved from a harder layer.',
    ],
    stat: [['73 m', 'long'], ['20 m', 'high']],
    look: 'the stripes of hard and soft rock, and the repair blocks around the base.',
    sources: ['sphinx'] },
  { name: 'Khafre’s Valley Temple', short: 'Start of the stone road', kicker: 'Temples and causeway', hour: 8.6,
    view: view([762, 74, 246], [560, 30, 92]),
    art: ART('<path d="M10 82h300"/><path d="M30 82V46h90v36M44 82V56M60 82V56M76 82V56M92 82V56"/><path d="M120 60L300 22M120 68L300 30"/><path d="M240 26l24-20 24 14"/>'),
    body: [
      'Each king’s pyramid belonged to a larger group of buildings. A temple stood in the valley near the water. A long stone road, called a causeway, led uphill to another temple beside the pyramid.',
      'Khafre’s valley temple was built of giant limestone blocks covered with red granite from Aswan. Its floor was pale alabaster, and it had places for 23 statues of the king.',
      'The ancient Egyptians buried their kings with ceremonies because they believed in a life after death. These temples show what they believed and how important the king was to them.',
    ],
    stat: [['23', 'places for statues of Khafre']],
    look: 'the straight line of the causeway climbing from the temple to the middle pyramid.',
    sources: ['khafre', 'osm'] },
  { name: 'The Builders’ Town', short: 'Bread, fish and hard work', kicker: 'Wall of the Crow', hour: 16.1,
    view: view([915, 50, 548], [796, 27, 428]),
    art: ART('<path d="M10 80h300"/><path d="M20 80V52h120v28M70 80V66h16v14"/><path d="M170 80V64h26v16M204 80V58h30v22M242 80V66h24v14"/><path d="M216 50c-6-8 6-10 0-20"/>'),
    body: [
      'Who built the pyramids? South of the Sphinx, past a huge stone wall called the Wall of the Crow, archaeologists found the town where many of the workers lived.',
      'Mark Lehner and his team began digging here in 1988. They uncovered bakeries, storage rooms and piles of bones from cattle, sheep and goats. The builders were well fed.',
      'The evidence points to an organized workforce of Egyptians, not to crowds of slaves as many movies show.',
    ],
    stat: [['≈7 hectares', 'of the town uncovered (AERA)'], ['1988', 'year the digging began']],
    look: 'the long wall with a gateway through it.',
    sources: ['aera', 'heit'] },
  { name: 'When the River Came Close', short: 'The harbor of the pyramids', kicker: 'Long ago · reconstruction', hour: 7.35, past: true,
    view: view([300, 142, -850], [668, 34, -250]),
    art: ART('<path d="M0 70c60-8 90 6 150 0s110-6 170 0M20 82c60-6 100 4 150 0s90-4 130 0"/><path d="M40 62h44l-6 8H46zM62 62V30c14 6 16 20 14 28z"/><path d="M150 60l44-42 44 42M226 60l34-34 34 34"/>'),
    body: [
      'Welcome to about 2500 BC. The town is gone, the pyramids are smooth and white, and there is water at the foot of the plateau.',
      'Scientists studied pollen buried in the soil here. It showed that an arm of the Nile, now called the Khufu branch, once flowed near the pyramids. It stayed high enough for boats during the time of all three kings.',
      'We even have a boatman’s logbook. An inspector named Merer wrote down how his crew of about 40 men carried limestone from Tura to Giza by boat. His diary was found in 2013.',
    ],
    stat: [['2013', 'year Merer’s logbooks were found'], ['≈40', 'boatmen in Merer’s crew']],
    look: 'how close the boats could come. Press “Today” to see what is there now.',
    sources: ['pnas', 'merer', 'khufu'] },
];

export const QUIZ = [
  { q: 'Khafre’s pyramid often looks taller than Khufu’s. Why?', c: ['It really is taller', 'It stands on higher ground', 'It has more blocks', 'It is closer to the river'], a: 1, why: 'Khufu’s pyramid is slightly taller, but Khafre’s stands on bedrock about 10 m higher.' },
  { q: 'How do we know boats could once get close to the pyramids?', c: ['Satellites filmed them', 'Pollen in the soil shows an old arm of the Nile, and a boatman’s logbook describes the trips', 'The Nile has never moved', 'It is only a guess with no evidence'], a: 1, why: 'Two different kinds of evidence agree: pollen buried in the ground and Merer’s written diary.' },
  { q: 'How was the Great Sphinx made?', c: ['Built from millions of small bricks', 'Shipped from Aswan in one piece', 'Carved out of the limestone bedrock where it sits', 'Molded from wet clay'], a: 2, why: 'Workers cut away the rock around it, so the statue is still part of the plateau.' },
];
export const OBJECTIVE = 'Explain how the Nile, the desert plateau and the local rock helped Egyptians build the pyramids, and compare Giza long ago with Giza today.';
export const SUMMARY = [
  'The Giza Plateau is a shelf of limestone where the desert meets the green Nile valley.',
  'Three kings built the great pyramids as tombs about 4,500 years ago: Khufu, Khafre and Menkaure.',
  'The Great Pyramid has about 2.3 million blocks. It was about 146.6 m tall when new and is about 138.5 m tall today.',
  'The pyramids once had a smooth skin of white limestone. Some still remains near the top of Khafre’s pyramid.',
  'The Sphinx was carved from the bedrock itself. It is 73 m long and 20 m high.',
  'An arm of the Nile once reached the area, so boats could bring heavy stone close to the building site (PNAS, 2022).',
  'The builders were an organized, well-fed Egyptian workforce who lived in a town nearby.',
];
export const VOCAB = [
  ['Plateau', 'a high, flat area of land'], ['Bedrock', 'the solid rock under the soil or sand'], ['Limestone', 'a pale rock that can be cut into blocks'],
  ['Casing stones', 'the smooth outer layer of a pyramid'], ['Causeway', 'a raised stone road'], ['Mastaba', 'a low, flat-topped tomb with sloping sides'],
  ['Floodplain', 'flat land beside a river that floods can cover'], ['Archaeologist', 'a person who studies the past by digging up what people left behind'],
];
export const RELATED = [
  { href: '../../time-machine/giza.html', title: 'Explore the Giza Plateau (Time Machine)', note: 'Another way to visit the plateau in History Explorer.' },
  { href: '../../articles/giza-plateau.html', title: 'The Giza Plateau (History Explorer article)', note: 'Read more about the people and places here.' },
  { href: '../../departments/egyptian-history.html', title: 'Egyptian History', note: 'More stories from ancient and modern Egypt.' },
  { href: 'machu-picchu.html', title: 'Machu Picchu in 3D', note: 'Compare a desert plateau with a city on a mountain ridge.' },
  { href: '../index.html?place=egypt', title: 'Egypt on the World Explorer globe', note: 'Country profile, map and facts about Egypt.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real land and map', recon: 'Reconstructed monuments',
  realText: 'The plateau, the desert hills and the valley come from public elevation data (SRTM, through Mapzen/Tilezen terrain tiles). The positions of the pyramids, tombs, temples, paths, main streets and today’s Nile come from OpenStreetMap. The pyramids use their published sizes.',
  reconText: 'Code made the stone blocks, the Sphinx, the tomb and temple walls, palms, houses, boats, sky and light. They are models, not scans. Most town houses are placed by a pattern, not copied from real homes. Bumps that the pyramids and rooftops left in the elevation data were smoothed away, and rock ledges were added. The “Long ago” view is an artist’s reconstruction: a study supports a nearby arm of the Nile and a harbor, but their exact shape and width here are our best guess, and so are the fields, huts and boats. Sand and stone surfaces use free photo textures from Poly Haven (CC0) taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to Giza! Drag to look around and pick a viewpoint below. Try the Today / Long ago switch at the top to travel through time.',
  'viewpoint:2': 'See the smooth stones near the top? Switch to “Long ago” and watch the casing cover the whole pyramid.',
  'viewpoint:4': 'The Sphinx looks east. Early in the morning, sunlight falls on its face. Try the Dawn button.',
  'viewpoint:7': 'This is a reconstruction. Real evidence tells us the water was near, but nobody knows its exact edge.',
  'task:pyramids': 'Start with the biggest one in the north, then work your way southwest.',
  'task:compare': 'Use the Ground number at the top of the screen. It shows how high the land is right under your camera.',
  'task:find': 'Only one pyramid still has smooth stones, and only near its top.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
