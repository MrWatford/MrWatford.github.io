// FROSTPOINT: an original arctic research lodge. Warm timber rooms wrap around an open snow court.
import { room, hall, pass, P, S } from './map-orbital.js';
const outside = r => ({ ...r, out: true });
const regions = [
  { ...hall('hallN', 'Glass Walk', 900, 780, 2520, 100), floor: 'walk' }, { ...hall('hallS', 'Long Hall', 400, 1610, 2200, 100), floor: 'plank' },
  outside({ ...hall('linkW', 'Snow Passage', 900, 780, 110, 930), floor: 'snow' }), { ...hall('linkE', 'Lodge Hall', 2160, 780, 100, 930), floor: 'plank' },
  room('weather', 'Weather Station', 260, 260, 500, 360, 'grid', '#5b8fd1'),
  outside(room('yard', 'Snow Court', 1000, 280, 1180, 390, 'snow', '#a9cdf0', [160, 160, 0, 0])),
  room('climate', 'Climate Lab', 2420, 260, 560, 360, 'tile', '#6fc7d8'),
  room('vault', 'Ice Core Vault', 3160, 260, 400, 380, 'ice', '#8fc4f5'),
  room('garage', 'Snowcat Garage', 240, 960, 580, 480, 'plate', '#d9803a'),
  room('lodge', 'Great Lodge', 1240, 980, 760, 480, 'plank', '#d99a55', [0, 0, 150, 150]),
  room('galley', 'Galley', 2380, 980, 440, 340, 'check', '#d8685a'),
  room('plant', 'Thermal Plant', 3000, 1010, 560, 460, 'grate', '#f08a3c'),
  room('stores', 'Dry Stores', 260, 1840, 440, 340, 'plank', '#9c8a4c'),
  room('bunk', 'Bunkhouse', 900, 1840, 480, 360, 'rug', '#b0685c'),
  room('aid', 'Aid Station', 1560, 1840, 440, 350, 'tile', '#6fcfb0'),
  room('power', 'Generator Room', 2180, 1840, 520, 360, 'grate', '#e8b03c'),
  room('holding', 'Quiet Rooms', 2900, 1860, 420, 320, 'plate', '#7fb8c8'),
  pass('a1', 420, 620, 90, 340, 'weather'), pass('a2', 760, 440, 240, 90, 'weather'), pass('a3', 1240, 670, 110, 110, 'yard'), pass('a4', 1860, 670, 110, 110, 'yard'),
  pass('a5', 2640, 620, 90, 160, 'climate'), pass('a6', 3300, 640, 90, 140, 'vault'), pass('a7', 2980, 400, 180, 80, 'climate'),
  pass('b1', 1575, 880, 90, 100, 'lodge'), pass('b2', 3160, 880, 90, 130, 'plant'), pass('b3', 820, 1180, 80, 90, 'garage'), pass('b4', 1010, 1150, 230, 90, 'lodge'), pass('b5', 2000, 1150, 160, 90, 'lodge'),
  pass('b6', 2260, 1120, 120, 90, 'galley'), pass('b7', 2820, 1120, 180, 90, 'galley'), pass('b8', 1575, 1460, 90, 150, 'lodge'), pass('b9', 470, 1440, 90, 170, 'garage'), pass('b10', 2540, 880, 90, 100, 'galley'),
  pass('c1', 440, 1710, 90, 130, 'stores'), pass('c2', 1100, 1710, 90, 130, 'bunk'), pass('c3', 1740, 1710, 90, 130, 'aid'), pass('c4', 2360, 1710, 90, 130, 'power'),
  pass('c5', 700, 1990, 200, 80, 'stores'), pass('c6', 1380, 1990, 180, 80, 'bunk'), pass('c7', 2000, 1990, 180, 80, 'aid'), pass('c8', 2700, 1990, 200, 80, 'power'), pass('c9', 3080, 1470, 90, 390, 'holding')
];
const at = id => regions.find(r => r.id === id);
const doors = [
  ...[['a1', 960], ['a3', 780], ['a4', 780], ['a5', 780], ['a6', 780], ['b1', 980], ['b2', 1010], ['b8', 1610], ['b9', 1610], ['b10', 980], ['c1', 1840], ['c2', 1840], ['c3', 1840], ['c4', 1840], ['c9', 1860]].map(([p, y]) => { const r = at(p); return { id: 'd' + p, axis: 'v', x: r.x, y: y - 14, w: r.w, h: 14, lid: Math.max(r.y, y - 102) }; }),
  ...['a2', 'a7', 'b3', 'b4', 'b5', 'b6', 'b7', 'c5', 'c6', 'c7', 'c8'].flatMap(p => { const r = at(p), one = (id, x) => ({ id, axis: 'h', x: x - 7, y: r.y, w: 14, h: r.h }); return r.w > 130 ? [one('d' + p, r.x + 20), one('d' + p + 'b', r.x + r.w - 20)] : [one('d' + p, r.x + r.w / 2)]; })
];
const props = [
  // Weather Station
  P('console', 720, 1290, 46, 24, { k: 'navigation' }), P('console', 2260, 2030, 46, 24, { k: 'shutdown' }), P('console', 570, 2010, 46, 24, { k: 'drones' }), P('console', 1630, 2050, 46, 24, { k: 'medical' }), P('console', 1900, 2090, 46, 24, { k: 'medical' }),
  P('rack', 280, 262, 100, 34), P('radioDesk', 420, 262, 190, 50), P('mast', 660, 288, 70, 54), P('desk', 282, 552, 116, 46, { v: 0 }), P('globe', 630, 556, 64, 46),
  // Snow Court
  P('telescope', 1560, 360, 130, 76), P('pine', 1210, 372, 60, 40), P('pine', 1290, 330, 60, 40), P('pine', 1950, 372, 60, 40), P('pine', 1872, 330, 60, 40), P('snowman', 1420, 452, 54, 38), P('sled', 1750, 550, 130, 46), P('lampPost', 1096, 566, 26, 20), P('lampPost', 2070, 566, 26, 20), P('drift', 1470, 610, 130, 44, { v: 0 }), P('drift', 1018, 470 + 100, 60, 40, { v: 1 }),
  // Climate Lab
  P('scanner', 2440, 262, 116, 56), P('waterTank', 2612, 262, 64, 46), P('workbench', 2740, 262, 160, 48), P('airUnit', 2440, 440, 160, 60, { v: 0 }), P('cabinet', 2800, 572, 110, 38, { v: 1 }), P('plant', 2932, 572, 34, 28),
  // Ice Core Vault
  P('iceRack', 3180, 262, 150, 40), P('iceRack', 3392, 262, 150, 40), P('freezer', 3440, 424, 96, 54), P('iceRack', 3176, 586, 104, 40),
  // Snowcat Garage
  P('workbench', 262, 962, 130, 48), P('snowcat', 566, 986, 220, 120), P('loader', 262, 1140, 84, 62), P('crates', 262, 1370, 84, 50, { v: 1 }), P('fuel', 750, 1370, 48, 44), P('barrel', 700, 1380, 34, 28),
  // Great Lodge
  P('fireplace', 1282, 982, 170, 46), P('shelfTall', 1800, 982, 160, 36), P('meetTable', 1520, 1190, 200, 92, { oval: 1 }), P('couch', 1410, 1396, 136, 42, { v: 1 }), P('couch', 1694, 1396, 136, 42, { v: 1 }), P('pine', 1256, 1268, 50, 34, { v: 1 }), P('plant', 1952, 1272, 34, 28),
  // Galley
  P('vending', 2400, 982, 66, 38, { v: 1 }), P('galley', 2640, 982, 170, 46), P('cafe', 2552, 1196, 100, 58, { v: 1 }), P('shelf', 2400, 1276, 110, 34), P('barrel', 2770, 1280, 34, 28),
  // Thermal Plant
  P('boiler', 3286, 1012, 122, 66), P('boiler', 3424, 1012, 122, 66), P('airUnit', 3230, 1230, 160, 60, { v: 0 }), P('tank', 3480, 1400, 56, 46), P('barrel', 3018, 1424, 34, 28), P('valves', 3300, 1412, 120, 40),
  // Dry Stores
  P('terminal', 280, 1846, 96, 44), P('shelfTall', 560, 1842, 130, 36), P('crates', 276, 2108, 88, 56, { v: 0 }), P('crates', 376, 2114, 74, 50, { v: 1 }), P('freezer', 590, 2112, 96, 50), P('barrel', 520, 2132, 34, 28),
  // Bunkhouse
  P('bunk', 916, 1842, 134, 64, { v: 0 }), P('bunk', 1228, 1842, 134, 64, { v: 0 }), P('cafe', 1094, 2036, 100, 58, { v: 0 }), P('couch', 920, 2146, 140, 40, { v: 2 }), P('shelf', 1254, 2152, 110, 34),
  // Aid Station
  P('scanner', 1580, 1842, 116, 56), P('bed', 1858, 1844, 60, 92), P('bed', 1932, 1844, 60, 92), P('cabinet', 1580, 2138, 110, 38, { v: 1 }), P('medCart', 1796, 2136, 60, 34),
  // Generator Room
  P('capacitors', 2190, 1842, 150, 46), P('relayBoard', 2476, 1842, 200, 46), P('turbine', 2480, 2070, 150, 54), P('barrel', 2200, 2154, 34, 28), P('tank', 2260, 2130, 56, 46),
  // Quiet Rooms
  ...[2912, 2990, 3184, 3250].map((x, i) => P('pod', x, 1864, 62, 42, { slot: i })), P('podDesk', 3170, 2106, 110, 44), P('plant', 2920, 2136, 34, 28)
];
const stations = [
  S('w-post', 'weather', 515, 346, 'weather', 'Post the forecast'), S('w-radar', 'weather', 330, 330, 'codetiles', 'Spell the weather code'),
  S('y-scope', 'yard', 1625, 472, 'telescope', 'Find the aurora marker'), S('y-sled', 'yard', 1815, 632, 'supply', 'Pick the shortest sled route'),
  S('c-scope', 'climate', 2820, 344, 'focus', 'Focus on the ice crystals'), S('c-temp', 'climate', 2498, 352, 'element', 'Label the lab elements'),
  S('v-rack', 'vault', 3255, 336, 'filter', 'Rack the ice cores'), S('v-log', 'vault', 3488, 512, 'access', 'Trace the vault pattern'),
  S('g-gear', 'garage', 676, 1142, 'gears', 'Rebuild the snowcat gearbox'), S('g-bench', 'garage', 327, 1046, 'toolmatch', 'Choose the right tools'),
  S('l-fire', 'lodge', 1367, 1064, 'grid', 'Share out the heater power'), S('l-books', 'lodge', 1880, 1054, 'log', 'Check the visitor log'),
  S('k-soup', 'galley', 2725, 1064, 'thermo', 'Warm the soup kettles'), S('k-pantry', 'galley', 2433, 1056, 'delivery', 'Time the lunch delivery'),
  S('p-boiler', 'plant', 3347, 1114, 'bearing', 'Line up the boiler rings'), S('p-pipes', 'plant', 3485, 1114, 'drone', 'Rebuild the pipe drone'),
  S('s-shelf', 'stores', 625, 1914, 'credential', 'Check the crew badges'),
  S('b-quilt', 'bunk', 983, 1942, 'circuit', 'Fix the heated blankets'), S('b-lamp', 'bunk', 1295, 1942, 'sequencer', 'Set the wake-up lights'),
  S('a-scan', 'aid', 1638, 1934, 'frequency', 'Tune the heart monitor'),
  S('e-fuse', 'power', 2265, 1924, 'fuse', 'Finish the fuse pattern'), S('e-gen', 'power', 2555, 2158, 'powerrelay', 'Light the generator lamps'),
  S('fix-power', 'power', 2576, 1924, null, 'Relay board', { fix: 'blackout', part: 0 }),
  S('fix-cold-a', 'plant', 3310, 1326, null, 'Heat panel', { fix: 'cold', part: 0 }), S('fix-cold-b', 'climate', 2520, 536, null, 'Lab heat panel', { fix: 'cold', part: 1 }),
  S('fix-comms', 'weather', 695, 376, null, 'Antenna panel', { fix: 'comms', part: 0 }), S('fix-lock', 'stores', 328, 1926, null, 'Door panel', { fix: 'lockdown', part: 0 }),
  S('fix-navigation', 'garage', 743, 1340, null, 'Chart table', { fix: 'navigation', part: 0 }), S('fix-shutdown', 'power', 2283, 2080, null, 'Breaker box', { fix: 'shutdown', part: 0 }), S('fix-drones', 'stores', 593, 2060, null, 'Drone dock', { fix: 'drones', part: 0 }), S('fix-medical', 'aid', 1653, 2100, null, 'Health monitor', { fix: 'medical', part: 0 }), S('fix-medical-b', 'aid', 1923, 2140, null, 'Second health monitor', { fix: 'medical', part: 1 }),
  S('briefing', 'lodge', 1620, 1314, null, 'Call a briefing', { button: true })
];
const wall = [
  ['window', 620, 260, 130], ['bigscreen', 430, 260, 170], ['window', 2560, 260, 170], ['vent', 2910, 260], ['frost', 3165, 260, 390], ['bayDoor', 560, 960, 230], ['tools', 262, 960, 140], ['window', 1470, 980, 96], ['window', 1680, 980, 110], ['skis', 1970, 980],
  ['clock', 2500, 980], ['gauges', 3290, 1010, 250], ['pipes', 3010, 1010, 140], ['pipes', 280, 1840, 150], ['window', 1056, 1840, 0], ['porthole', 1200, 1840], ['cross', 1910, 1840], ['gauges', 2200, 1840, 130], ['window', 3060, 1860, 0], ['vent', 700, 260]
].filter(w => w[3] !== 0).map(([type, x, y, w = 0]) => ({ type, x, y, w }));
for (let x = 1050; x < 3350; x += 230) if (![1240, 1575, 1860, 2160, 2640, 3300].some(q => x + 150 > q && x < q + 130)) wall.push({ type: 'hallwin', x, y: 780, w: 140 });
for (let x = 600; x < 2500; x += 210) if (![1575, 900, 2160].some(q => x + 100 > q && x < q + 120)) wall.push({ type: x % 4 ? 'light' : 'sconce', x, y: 1610, w: 90 });

export const FROST = {
  id: 'frost', name: 'Frostpoint', tag: 'A timber research lodge deep in the arctic', about: 'Thirteen areas around an open snow court, with a long way round to almost everywhere.',
  w: 3800, h: 2400, wallH: 92, regions, doors, props, stations, wall, theme: 'frost', booth: ['lodge', 'yard', 'plant', 'garage', 'vault', 'bunk'],
  meet: { x: 1620, y: 1236 }, table: { rx: 175, ry: 105 }, pods: [2912, 2990, 3184, 3250].map(x => ({ x: x + 31, y: 1900 })), vault: { x: 3100, y: 2020 },
  events: ['blackout', 'cold', 'comms', 'lockdown', 'navigation', 'shutdown', 'drones', 'medical', 'falsealarm'], fake: 'cold', lockdown: ['db1', 'db4', 'db5', 'da2', 'dc6', 'db7'],
  tips: { blackout: 'Lights are down. Reset the relay board in the Generator Room.', cold: 'Set both heat panels: the Thermal Plant and the Climate Lab.', comms: 'No reports or sensors. Aim the antenna in the Weather Station.', lockdown: 'Some doors are shut, so go around. Unlock them in Dry Stores.', navigation: 'Maps and room names are blank. Fix the chart table in the Snowcat Garage.', shutdown: 'Machines in half the rooms are off. Set the breaker box in the Generator Room.', drones: 'Watch out for loose drones. Switch them off at the drone dock in Dry Stores.', medical: 'Restart both health monitors in the Aid Station.', falsealarm: 'Check either panel to find out if it is real.' },
  signs: { weather: [515, 520], yard: [1330, 560], climate: [2580, 600], vault: [3425, 566], garage: [590, 1330], lodge: [1893, 1190], galley: [2660, 1300], plant: [3150, 1390], stores: [480, 2070], bunk: [1157, 2184], aid: [1700, 2110], power: [2390, 2090], holding: [3060, 2090] },
  spots: Array.from({ length: 15 }, (_, i) => { const a = i / 15 * Math.PI * 2 + .3; return { x: 1620 + Math.cos(a) * 172, y: 1238 + Math.sin(a) * 104 }; })
};
