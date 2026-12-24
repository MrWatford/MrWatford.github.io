// The Amazon Rainforest at Manaus, Brazil: facts, viewpoints, forest layers, quiz and sources. Original wording for grades 5–8.
// Every number names its source (see SOURCES). Checked 2026-12-24.
const WP = (t) => 'https://en.wikipedia.org/wiki/' + t;
export const SOURCES = {
  nasa1: { short: 'NASA: Meeting of the Waters', title: 'Meeting of the Waters', publisher: 'NASA Earth Observatory', url: 'https://science.nasa.gov/earth/earth-observatory/meeting-of-the-waters-79111/', note: 'The tan Solimões carries sediment. The Negro is dark from plant matter. Differences in temperature, speed and density keep them apart at first.' },
  nasa2: { short: 'NASA: Pale and Dark', title: 'A Merging of Pale and Dark', publisher: 'NASA Earth Observatory', url: 'https://science.nasa.gov/earth/earth-observatory/a-merging-of-pale-and-dark-1125/', note: 'Why the two rivers have different colors.' },
  esa: { short: 'ESA: Meeting of waters', title: 'Meeting of waters', publisher: 'European Space Agency', url: 'https://www.esa.int/ESA_Multimedia/Images/2019/09/Meeting_of_waters', note: 'The two rivers seen from space.' },
  rain: { short: 'National Geographic: Rainforest', title: 'Rainforest', publisher: 'National Geographic Education', url: 'https://education.nationalgeographic.org/resource/rain-forest/', note: 'The four layers and their animals. Emergent trees grow up to 60 m. The canopy is about 6 m thick. Amazon totals: about 40,000 kinds of plants and nearly 1,300 kinds of birds.' },
  light: { short: 'Rainforest Concern', title: 'Key rainforest information', publisher: 'Rainforest Concern', url: 'https://www.rainforestconcern.org/understandingrainforest/keyrainforestinformation', note: 'About 2% of the sunlight reaches the forest floor.' },
  boto: { short: 'National Geographic: Pink river dolphin', title: 'Amazon River Dolphin (Pink Dolphin)', publisher: 'National Geographic', url: 'https://www.nationalgeographic.com/animals/mammals/facts/amazon-river-dolphin', note: 'Up to 2.4 m long. It can bend its neck and swims between trees in the flooded forest.' },
  varzea: { short: 'Várzea forest', title: 'Várzea forest', publisher: 'Wikipedia', url: WP('V%C3%A1rzea_forest'), note: 'Flooded every year by 10 to 15 m of water, for up to seven months.' },
  lily: { short: 'Victoria amazonica', title: 'Victoria amazonica', publisher: 'Wikipedia', url: WP('Victoria_amazonica'), note: 'Leaves up to 3 m wide on stalks 7–8 m long. White flowers turn pink after beetles visit.' },
  kew: { short: 'Kew: Giant waterlily', title: 'Giant waterlily', publisher: 'Royal Botanic Gardens, Kew', url: 'https://www.kew.org/plants/giant-waterlily', note: 'Air is trapped between the ribs, and sharp spines grow underneath.' },
  kapok: { short: 'Ceiba pentandra (kapok)', title: 'Ceiba pentandra', publisher: 'Wikipedia', url: WP('Ceiba_pentandra'), note: 'Up to about 60 m tall. Buttress roots can reach up to 20 m out from the trunk.' },
  theatre: { short: 'Amazon Theatre', title: 'Amazon Theatre', publisher: 'Wikipedia', url: WP('Amazon_Theatre'), note: 'Opened December 31, 1896. The dome has 36,000 tiles in the colors of the flag of Brazil. Steel came from Scotland, marble from Italy and roof tiles from France.' },
  musa: { short: 'MUSA observation tower', title: 'Observation tower', publisher: 'Museu da Amazônia (MUSA)', url: 'https://museudaamazonia.org.br/en/observation-tower/', note: 'A steel tower 42 m high with 242 steps and platforms at 14, 28 and 42 m.' },
  tilezen: { short: 'Elevation data', title: 'Terrain Tiles (Terrarium)', publisher: 'Mapzen / Tilezen on the AWS Open Data Registry', url: 'https://registry.opendata.aws/terrain-tiles/', note: 'Shape and height of the land in this scene.' },
  osm: { short: 'OpenStreetMap', title: 'Rivers, lakes, the opera house, nearby buildings and the forest reserve', publisher: '© OpenStreetMap contributors (ODbL 1.0)', url: 'https://www.openstreetmap.org/copyright', note: 'Downloaded 2026-12-24.' },
  ne: { short: 'Natural Earth', title: 'Urban areas', publisher: 'Natural Earth (public domain)', url: 'https://www.naturalearthdata.com/', note: 'The outline of the city of Manaus.' },
};

export const LAYERS = [
  { n: 'Forest floor', k: '0 to 1 meter up', t: 'It is dark, damp and still. Only about 2 percent of the sunlight gets down here. Fallen leaves rot quickly, and worms, termites and fungi turn them back into soil.' },
  { n: 'Understory', k: 'A few meters up', t: 'Palms and young trees grow here. Many have extra-large leaves to catch the little light that gets through. Tree frogs and jaguars live in this layer.' },
  { n: 'Canopy', k: 'The leafy roof', t: 'Branches and leaves make a thick roof. More animals live here than in any other layer. Look for a sloth and a toucan!' },
  { n: 'Emergent layer', k: 'Up to 60 meters (200 ft)', t: 'A few giant trees, like this kapok, rise above all the others. They get full sun and strong wind. Macaws fly past, and harpy eagles hunt from up here.' },
];

const view = (pos, target) => {
  const dx = pos[0] - target[0], dy = pos[1] - target[1], dz = pos[2] - target[2]; const dist = Math.hypot(dx, dy, dz);
  return { target, dist, az: Math.atan2(dx, dz) * 180 / Math.PI, el: Math.asin(dy / dist) * 180 / Math.PI };
};
export { view };
/** Places used by both the words and the 3D scene. PAD = height of the leveled ground. */
export const AT = { opera: [-13693, -702, 18], kapok: [-4200, -15300, 54.6], tower: [-4367, -14478, 94.6], homes: [-1905, 1405], lilies: [-11010, 6085], igapo: [-10060, 6985] };
const ART = (path) => `<svg viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dxa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".9"/><stop offset="1" stop-color="#a77d2c" stop-opacity=".5"/></linearGradient></defs><g fill="none" stroke="url(#dxa)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg>`;
const [KX, KZ, KY] = AT.kapok, [TX, TZ, TY] = AT.tower, [OX, OZ, OY] = AT.opera, [HX, HZ] = AT.homes, [LX, LZ] = AT.lilies, [IX, IZ] = AT.igapo;

const PHONE = innerWidth < 700;
export const VIEWPOINTS = [
  { name: 'Meeting of the Waters', short: 'Two rivers, side by side', kicker: 'High above the rivers', hour: 9.2,
    view: view([-2350, 760, 1250], [700, 0, -1500]),
    art: ART('<path d="M0 30c60 0 90 30 150 30s110-24 170-24"/><path d="M0 70c60 4 90-6 150-8s110-22 170-24" stroke-dasharray="5 5"/><path d="M0 84c80 0 200-6 320-20"/>'),
    body: [
      'Two giant rivers meet here, but they do not mix right away! The dark one is the Rio Negro. The tan one is the Solimões River.',
      'The Rio Negro is dark like tea because of bits of plants from the forest floor. The Solimões is tan because it carries fine mud and sand from the Andes Mountains.',
      'The rivers flow at different speeds, and one is warmer than the other. So they run side by side for several kilometers before they blend together.',
    ],
    stat: [['2', 'rivers that meet'], ['Tea', 'what colors the dark river']],
    look: 'the line where the colors meet. Can you see it curl?',
    sources: ['nasa1', 'nasa2', 'esa'] },
  { name: 'On the Color Line', short: 'A boat between two rivers', kicker: 'On the water', hour: 8.4,
    view: view([520, 21, -1452], [628, 3, -1566]),
    art: ART('<path d="M60 56h190l-16 14H82z"/><path d="M92 56V42h110v14M110 42V32h70v10"/><path d="M0 78h150c20-6 30 6 50 0h120"/>'),
    body: [
      'Down here you can see how sharp the line is. One side of the boat floats on dark water. The other side floats on tan water.',
      'Along the line the water turns in slow circles called eddies. Farther down the river the eddies get bigger. Little by little they stir the two rivers into one.',
      'In a place with few roads, boats are the buses. People string up hammocks on the open decks and sleep on long trips.',
    ],
    stat: [['Eddies', 'swirls that mix the rivers'], ['Boats', 'the buses of the river']],
    look: 'swirls where dark water and tan water curl together.',
    sources: ['nasa1', 'nasa2'] },
  { name: 'Manaus Opera House', short: 'A palace of music in the rainforest', kicker: 'In the city of Manaus', hour: 9.6,
    view: PHONE ? view([OX + 150, OY + 40, OZ + 88], [OX + 24, OY + 48, OZ + 4]) : view([OX + 122, OY + 34, OZ + 72], [OX + 24, OY + 13, OZ + 4]),
    art: ART('<path d="M110 82V48h100v34M100 82h120"/><path d="M134 48V38h52v10M136 38a24 22 0 0 1 48 0M160 16V6"/><path d="M122 82V56M136 82V56M150 82V56M170 82V56M184 82V56M198 82V56"/>'),
    body: [
      'Manaus is a big city in the middle of the rainforest. In the late 1800s it grew rich from rubber, which came from the sap of rubber trees.',
      'The city built this opera house, the Amazon Theatre. It opened on December 31, 1896.',
      'Ships carried many of the parts across the ocean: steel from Scotland, marble from Italy and roof tiles from France. The dome has 36,000 tiles in the colors of the flag of Brazil.',
    ],
    stat: [['1896', 'year it opened'], ['36,000', 'tiles on the dome']],
    look: 'green, yellow and blue tiles on the dome.',
    sources: ['theatre'] },
  { name: 'Homes on the River', short: 'Houses that float', kicker: 'Beside the Meeting of the Waters', hour: 16.4,
    view: PHONE ? view([HX - 50, 18, HZ + 50], [HX + 2, 24, HZ - 2]) : view([HX - 40, 15.5, HZ + 40], [HX + 6, 11.8, HZ + 2]),
    art: ART('<path d="M70 58V38l32-16 32 16v20zM60 58h84M56 66h92"/><path d="M190 52V34l28-14 28 14v18zM184 52h68M194 52v28M218 52v28M242 52v28"/><path d="M0 74h320"/>'),
    body: [
      'Every year the rivers rise and flood the land beside them. In flooded forests the water can come up 10 to 15 meters (33 to 49 feet). That is as high as a three-story building!',
      'So people build smart homes. Some houses stand on tall posts. Others float on big logs and ride up and down with the river.',
      'Press “Low water” and watch the river drop.',
    ],
    stat: [['10 m', 'river rise in our model'], ['7 months', 'how long some forests stay flooded']],
    look: 'the red and white pole. Each band is one meter.',
    sources: ['varzea'] },
  { name: 'Giant Water Lilies', short: 'Leaves wider than your bed', kicker: 'On a quiet lake', hour: 8.0,
    view: view([LX - 8.5, 12.7, LZ + 7.5], [LX + 1, 10.1, LZ - 1.5]),
    art: ART('<ellipse cx="110" cy="58" rx="70" ry="16"/><ellipse cx="110" cy="54" rx="70" ry="16"/><ellipse cx="236" cy="68" rx="52" ry="11"/><path d="M176 40c-10-10-6-22 0-28 6 6 10 18 0 28zM176 40c-16-2-22-10-22-20 10 2 20 8 22 20zM176 40c16-2 22-10 22-20-10 2-20 8-22 20z"/>'),
    body: [
      'These are the leaves of the giant water lily. One leaf can grow up to 3 meters (10 feet) wide!',
      'Air trapped between thick ribs under the leaf helps it float. Sharp spines underneath protect it from hungry fish.',
      'The flower opens white in the evening and smells like fruit. Beetles crawl in, and the flower closes with them inside. When it opens the next evening, it is pink, and the beetles carry its pollen away.',
    ],
    stat: [['3 m', 'width of the biggest leaves'], ['White → pink', 'how the flower changes']],
    look: 'one white flower and one pink flower.',
    sources: ['lily', 'kew'] },
  { name: 'The Flooded Forest', short: 'Dolphins between the trees', kicker: 'In the high-water season', hour: 11.6,
    view: view([IX, 12.3, IZ], [IX + 14, 12.7, IZ - 8.6]),
    art: ART('<path d="M40 90V6M44 90V6M110 90V0M116 90V0M260 90V4M266 90V4"/><path d="M0 62h320"/><path d="M150 60c14-20 44-22 58-2M180 45l6-7 4 8"/>'),
    body: [
      'When the river rises, fish swim into the forest! They eat fruit and seeds that drop from the trees.',
      'Pink river dolphins follow the fish. They can bend their necks to turn between the trunks. Most ocean dolphins cannot do that. A pink dolphin can be 2.4 meters (8 feet) long.',
      'God gave these animals just what they need for life in a forest that becomes a river.',
    ],
    stat: [['2.4 m', 'length of a pink dolphin'], ['Fruit', 'food that falls in the water']],
    look: 'a pink back rolling out of the water.',
    sources: ['boto', 'varzea'] },
  { name: 'Giant of the Forest', short: 'Beside a kapok tree', kicker: 'On the forest floor', hour: 11.2,
    view: view([KX + 13, KY + 2.4, KZ + 15], [KX, KY + 6.2, KZ]),
    art: ART('<path d="M146 0v34c-4 26-30 44-70 54M174 0v34c4 26 30 44 70 54M156 40c0 24-8 36-22 48M164 40c0 24 8 36 22 48"/><path d="M0 88h320"/><path d="M30 0v88M36 0v88M286 0v88M294 0v88"/>'),
    body: [
      'This is a kapok tree. Kapoks can grow about 60 meters (200 feet) tall, higher than a 15-story building.',
      'The tall, thin walls at the bottom are buttress roots. They hold the giant tree up, like the props that keep a bookshelf from tipping over.',
      'It is dim down here. The leaves above catch almost all the light. Only about 2 percent reaches the ground.',
    ],
    stat: [['60 m', 'how tall a kapok can grow'], ['2%', 'sunlight that reaches the floor']],
    look: 'bright blue butterflies near the roots.',
    sources: ['kapok', 'rain', 'light'] },
  { name: 'Above the Treetops', short: 'A sea of green', kicker: 'On the museum tower', hour: 7.2,
    view: view([TX + 1.6, TY + 44.3, TZ - 0.6], [TX - 0.8, TY + (PHONE ? 45.0 : 43.7), TZ - 7]),
    art: ART('<path d="M0 66c16-14 30-14 44 0 14-16 34-16 48 0 16-14 32-14 46 0 14-16 32-16 46 0 16-14 32-14 46 0 14-16 32-16 46 0 14-10 30-10 44 0"/><path d="M150 60V20h20v40M146 20h28M150 60l20-14M170 60l-20-14"/><path d="M60 26q8-8 14 0q6-8 14 0M230 20q8-8 14 0q6-8 14 0"/>'),
    body: [
      'You climbed 242 steps! This steel tower is 42 meters (138 feet) high. It stands at a museum on the edge of Manaus.',
      'From here you look down on the canopy, the leafy roof of the forest. A few emergent trees stick up above the rest.',
      'The Amazon has about 40,000 kinds of plants and nearly 1,300 kinds of birds. New kinds are still being found.',
    ],
    stat: [['42 m', 'height of the tower'], ['1,300', 'kinds of birds, about']],
    look: 'red macaws flying over the trees.',
    sources: ['musa', 'rain'] },
];

export const QUIZ = [
  { q: 'Why is the Rio Negro so dark?', c: ['It is very deep', 'Bits of plants color it like tea', 'It is full of black sand', 'The sun never shines on it'], a: 1, why: 'Water soaks through leaves and other plant matter on the forest floor and turns dark, just like tea.' },
  { q: 'How does a floating house stay safe when the river rises?', c: ['It rides up on logs', 'It is tied to a tree top', 'People pump the water away', 'It is made of stone'], a: 0, why: 'The big logs under the house float, so the house goes up and down with the river.' },
  { q: 'What do buttress roots do?', c: ['Catch rain for the leaves', 'Hold a giant tree up', 'Keep animals warm', 'Make seeds'], a: 1, why: 'Buttress roots spread out like walls around the trunk and help keep the tall tree standing.' },
];

export const OBJECTIVE = 'Explain why two rivers look so different where they meet, describe how people, plants and animals live with the yearly flood, and compare the four layers of the rainforest.';
export const SUMMARY = [
  'The dark Rio Negro and the tan Solimões River meet near Manaus, Brazil.',
  'They run side by side for several kilometers before eddies mix them.',
  'Every year the rivers rise and flood the forest beside them, in some places by 10 to 15 meters (33 to 49 feet).',
  'People live with the flood in floating houses and houses on posts.',
  'Pink river dolphins swim between the trees of the flooded forest.',
  'A rainforest has four layers: the forest floor, the understory, the canopy and the emergent layer.',
  'Only about 2 percent of the sunlight reaches the forest floor. More animals live in the canopy than in any other layer.',
  'Manaus grew rich from rubber and opened its opera house in 1896.',
];
export const VOCAB = [
  ['Rainforest', 'a thick forest where it rains a lot'], ['Canopy', 'the leafy roof of a forest'], ['Understory', 'the shady layer under the canopy'], ['Emergent tree', 'a giant tree that rises above the others'],
  ['Buttress root', 'a tall, thin root that props up a big tree'], ['Sediment', 'fine mud and sand carried by water'], ['Eddy', 'a swirl of water'], ['Floodplain', 'flat land beside a river that floods'], ['Confluence', 'a place where two rivers join'],
];
export const RELATED = [
  { href: '../country.html?id=brazil', title: 'Brazil', note: 'Country profile, people, land and water.' },
  { href: 'victoria-falls.html', title: 'Victoria Falls', note: 'Compare another great river.' },
  { href: 'panama-canal.html', title: 'The Panama Canal', note: 'Compare another place in the rainy tropics.' },
  { href: '../../passport/index.html#passport-map', title: 'My Explorer Passport', note: 'See your stamps on the passport map.' },
];
export const REAL_LABEL = {
  real: 'Real rivers and land', recon: 'Trees, homes and animals are models',
  realText: 'The shape of the land comes from public elevation data (Mapzen/Tilezen terrain tiles). The rivers, lakes, forest reserve, opera house and the buildings around it are placed from OpenStreetMap. The outline of the city comes from Natural Earth.',
  reconText: 'The height data shows treetops, not the ground, so the ground of the floodplain is our estimate. We placed the river homes, boats, water lilies, flooded trees and the big kapok ourselves, and we shaped the ground there to fit. The line between the two rivers follows a simple model of how water flows. It moves in real life. Our river rises 10 meters, and it does so in seconds. The real river takes months. City houses away from the opera house are made up. The tower and the opera house are modeled from published facts, so small details are our own. Trees, animals, light and sound are our own. Leaf and ground pictures come from Poly Haven (CC0) and were taken at other places.',
};
export const GUIDE = { name: 'Field guide', lines: {
  start: 'Welcome to the Amazon! Drag to look around. Then press “Take the boat” for a trip on the rivers.',
  'viewpoint:0': 'Which river is dark? Which one is tan?',
  'viewpoint:1': 'Follow the line with your eyes. Is it straight?',
  'viewpoint:2': 'What colors can you find on the dome?',
  'viewpoint:3': 'Press Low water. What happens to the floating house?',
  'viewpoint:4': 'Why does the leaf have a rim?',
  'viewpoint:5': 'Wait a moment and watch the water. Something pink is swimming here.',
  'viewpoint:6': 'Look up! Can you see where the first branches start?',
  'viewpoint:7': 'Which trees stick up above the rest?',
  'task:parts': 'The city is on the far side of the dark river.',
  'task:rise': 'Press “Low water,” then “High water.” Watch the red and white pole.',
  'task:layers': 'Press “Layers of the forest” and visit all four.',
  taskDone: 'Nice observing! Open the task list for the next one.',
  allTasks: 'All field tasks done! Press Passport check at the bottom to answer three questions and earn your stamp.',
  photo: 'Great shot. Your photos are in the Study notebook (the book button).',
} };
