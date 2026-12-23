// DEEPWATER: an original whale-shaped deep-sea vessel. Two curved galleries bend around a central Moon Pool.
import { hall, pass, P, S } from './map-orbital.js';
const arc = (cx, cy, r, a, n = 7) => Array.from({ length: n }, (_, i) => { const q = a + i / (n - 1) * Math.PI / 2; return [cx + Math.cos(q) * r, cy + Math.sin(q) * r]; });
/** Room with rounded corners: radii are top-left, top-right, bottom-right, bottom-left. */
const pill = (id, name, x, y, w, h, floor, tint, [a, b, d, e] = [40, 40, 40, 40]) => ({ id, name, kind: 'room', curve: true, x, y, w, h, cx: x + w / 2, cy: y + h / 2, floor, tint, poly: [...arc(x + a, y + a, a, Math.PI), ...arc(x + w - b, y + b, b, Math.PI * 1.5), ...arc(x + w - d, y + h - d, d, 0), ...arc(x + e, y + h - e, e, Math.PI / 2)] });
const round = (id, name, cx, cy, rx, ry, floor, tint) => ({ id, name, kind: 'room', curve: true, x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, cx, cy, floor, tint, poly: Array.from({ length: 44 }, (_, i) => { const q = Math.PI + i / 44 * Math.PI * 2; return [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry]; }) });
const bend = x => Math.sin(Math.PI * (x - 500) / 2700) * 130, upper = x => 900 - bend(x), lower = x => 1560 + bend(x);
const gallery = (id, name, f, y, h) => { const top = [], bot = []; for (let x = 500; x <= 3200; x += 90) { top.push([x, f(x)]); bot.unshift([x, f(x) + 110]); } return { ...hall(id, name, 500, y, 2700, h), curve: true, floor: 'teak', edge: f, poly: [...top, ...bot] }; };
const regions = [
  gallery('hallN', 'Upper Gallery', upper, 770, 240), gallery('hallS', 'Lower Gallery', lower, 1560, 240),
  pill('sonar', 'Sonar Lab', 560, 300, 500, 380, 'sonar', '#4aa8c8', [170, 40, 40, 90]),
  pill('garden', 'Kelp Garden', 1230, 240, 510, 360, 'pebble', '#5fbf8a', [120, 40, 40, 40]),
  pill('lab', 'Sample Lab', 1910, 240, 510, 360, 'lagoon', '#e08aa8', [40, 120, 40, 40]),
  pill('comms', 'Signal Room', 2600, 300, 500, 380, 'rubber', '#8a8ff0', [40, 170, 90, 40]),
  pill('engine', 'Engine Room', 180, 1120, 460, 330, 'rubber', '#f0843c', [150, 30, 30, 150]),
  pill('mess', 'Crew Mess', 760, 1060, 510, 430, 'scale', '#f2b45a'),
  round('moon', 'Moon Pool', 1850, 1255, 400, 260, 'wet', '#3fc8d8'),
  pill('ward', 'Wardroom', 2450, 1060, 550, 430, 'compass', '#c8596a'),
  round('dome', 'Observation Dome', 3520, 1265, 300, 400, 'glass', '#58b8f0'),
  pill('cabins', 'Cabins', 560, 1840, 500, 350, 'cabin', '#a884d8', [40, 40, 40, 150]),
  pill('pump', 'Pump Deck', 1230, 1910, 510, 360, 'rubber', '#48b89c', [40, 40, 40, 110]),
  pill('holding', 'Holding Bay', 1910, 1910, 510, 360, 'lagoon', '#8fb0c0', [40, 40, 110, 40]),
  pill('battery', 'Battery Room', 2600, 1840, 500, 350, 'rubber', '#f0cc48', [40, 40, 150, 40]),
  pass('a1', 765, 670, 90, 200, 'sonar'), pass('a2', 1440, 590, 90, 212, 'garden'), pass('a3', 2170, 590, 90, 212, 'lab'), pass('a4', 2845, 670, 90, 200, 'comms'),
  pass('b1', 505, 990, 90, 130, 'engine'), pass('b2', 960, 926, 90, 134, 'mess'), pass('b3', 1805, 868, 90, 142, 'moon'), pass('b4', 2650, 926, 90, 134, 'ward'), pass('b5', 3180, 905, 230, 90, 'dome'),
  pass('c1', 500, 1440, 90, 142, 'engine'), pass('c2', 960, 1480, 90, 170, 'mess'), pass('c3', 1805, 1500, 90, 202, 'moon'), pass('c4', 2650, 1480, 90, 170, 'ward'), pass('c5', 3180, 1566, 290, 88, 'dome'),
  pass('d1', 765, 1706, 90, 134, 'cabins'), pass('d2', 1440, 1776, 90, 134, 'pump'), pass('d3', 2170, 1776, 90, 134, 'holding'), pass('d4', 2845, 1706, 90, 134, 'battery'),
  pass('e1', 1040, 440, 210, 90, 'garden'), pass('e2', 1720, 400, 210, 90, 'lab'), pass('e3', 2400, 440, 220, 90, 'comms'),
  pass('f1', 620, 1240, 160, 90, 'mess'), pass('f2', 1250, 1212, 220, 90, 'mess'), pass('f3', 2232, 1212, 238, 90, 'ward'), pass('f4', 2980, 1220, 260, 90, 'dome'),
  pass('g1', 1040, 1990, 210, 90, 'pump'), pass('g2', 1720, 2050, 210, 90, 'holding'), pass('g3', 2400, 1990, 220, 90, 'battery')
];
const at = id => regions.find(r => r.id === id), mid = p => at(p).x + 45;
const doors = [
  ...[['a1', upper(mid('a1'))], ['a2', upper(mid('a2'))], ['a3', upper(mid('a3'))], ['a4', upper(mid('a4'))], ['b1', 1120], ['b2', 1060], ['b3', 998], ['b4', 1060], ['c1', lower(mid('c1'))], ['c2', lower(mid('c2'))], ['c3', lower(mid('c3'))], ['c4', lower(mid('c4'))], ['d1', 1840], ['d2', 1910], ['d3', 1910], ['d4', 1840]].map(([p, q]) => { const r = at(p), y = Math.round(q / 5) * 5; return { id: 'd' + p, axis: 'v', x: r.x, y: y - 14, w: r.w, h: 14, lid: Math.max(r.y, y - 102) }; }),
  ...['b5', 'c5', 'e1', 'e2', 'e3', 'f1', 'f2', 'f3', 'f4', 'g1', 'g2', 'g3'].map(p => { const r = at(p); return { id: 'd' + p, axis: 'h', x: (p === 'c5' ? 3225 : Math.round((r.x + r.w / 2) / 5) * 5) - 7, y: r.y, w: 14, h: r.h }; })
];
const props = [
  // Sonar Lab
  P('console', 2320, 350, 46, 24, { k: 'medical' }), P('console', 960, 2060, 46, 24, { k: 'medical' }), P('console', 610, 480, 46, 24, { k: 'cameras' }), P('console', 1960, 1405, 46, 24, { k: 'evac' }), P('console', 3700, 1355, 46, 24, { k: 'navigation' }), P('console', 1640, 2120, 46, 24, { k: 'shutdown' }),
  P('radioDesk', 760, 302, 190, 50), P('sonarTable', 700, 468, 150, 84, { oval: 1 }), P('rack', 640, 640 - 34, 68, 34), P('cabinet', 920, 634, 100, 36, { v: 1 }),
  // Kelp Garden
  P('kelpTank', 1390, 242, 150, 54), P('kelpTank', 1560, 242, 150, 54, { v: 1 }), P('planter', 1290, 400, 130, 50, { v: 1 }), P('airUnit', 1262, 526, 110, 54, { v: 0 }), P('waterTank', 1650, 540, 64, 44),
  // Sample Lab
  P('workbench', 1950, 242, 150, 48), P('scanner', 2130, 242, 116, 54), P('coralTable', 2060, 420, 130, 62, { oval: 1 }), P('cabinet', 1946, 556, 110, 36, { v: 1 }), P('freezer', 2300, 540, 96, 50),
  // Signal Room
  P('radioDesk', 2650, 302, 190, 50), P('periscope', 2880, 420, 70, 50, { oval: 1 }), P('terminal', 2640, 630, 96, 42), P('rack', 2962, 620, 68, 34),
  // Engine Room
  P('driveCore', 252, 1252, 210, 84), P('barrel', 590, 1408, 34, 28), P('valves', 346, 1122, 120, 38),
  // Crew Mess
  P('galley', 800, 1062, 150, 46), P('vending', 1180, 1062, 62, 38, { v: 0 }), P('cafe', 860, 1230, 100, 58, { v: 1 }), P('cafe', 1060, 1330, 100, 58, { v: 0 }), P('aquarium', 1140, 1436, 110, 40), P('couch', 790, 1442, 130, 40, { v: 2 }),
  // Moon Pool
  P('moonPool', 1690, 1158, 320, 176, { oval: 1 }), P('suitRack', 1590, 1096, 110, 34), P('crates', 2030, 1100, 74, 46, { v: 1 }), P('spool', 1588, 1386, 50, 40),
  // Wardroom
  P('shelfTall', 2490, 1062, 140, 36), P('shellTable', 2625, 1222, 200, 92, { oval: 1 }), P('globe', 2920, 1070, 58, 42), P('couch', 2480, 1444, 130, 40, { v: 1 }), P('couch', 2840, 1444, 130, 40, { v: 1 }),
  // Observation Dome
  P('helm', 3640, 1180, 110, 56), P('aquarium', 3450, 1010, 130, 44), P('couch', 3440, 1440, 150, 40, { v: 0 }), P('plant', 3650, 1470, 34, 28), P('chartTable', 3440, 1210, 120, 56),
  // Cabins
  P('bunk', 600, 1842, 134, 62, { v: 0 }), P('bunk', 890, 1842, 134, 62, { v: 0 }), P('lockers', 760, 2150, 100, 32), P('couch', 890, 2142, 130, 40, { v: 0 }),
  // Pump Deck
  P('bigPump', 1262, 1912, 150, 58), P('bigPump', 1560, 1912, 150, 58, { v: 1 }), P('valves', 1440, 2100, 120, 40), P('tank', 1660, 2206, 56, 46), P('barrel', 1370, 2230, 34, 28),
  // Holding Bay
  ...[1934, 2010, 2280, 2342].map((x, i) => P('pod', x, 1914, 62, 42, { slot: i })), P('podDesk', 2110, 2180, 110, 44), P('plant', 1936, 2226, 34, 28),
  // Battery Room
  P('cellBank', 2630, 1842, 180, 46), P('relayBoard', 2950, 1842, 130, 44), P('capacitors', 2680, 2140, 150, 42), P('cellBank', 2700, 1996, 130, 44, { v: 1 })
];
const stations = [
  S('s-echo', 'sonar', 775, 578, 'beacon', 'Pin down the sonar echo'), S('s-sweep', 'sonar', 855, 386, 'radar', 'Sweep for whales'),
  S('g-care', 'garden', 1355, 478, 'plantlab', 'Care for the sea garden'), S('g-water', 'garden', 1635, 330, 'waterflow', 'Send water to the kelp'),
  S('l-sort', 'lab', 2125, 508, 'specimen', 'Sort the sea samples'), S('l-focus', 'lab', 2025, 324, 'focus', 'Focus on the plankton'),
  S('c-song', 'comms', 2915, 496, 'spectrum', 'Match the whale songs'), S('c-relay', 'comms', 2688, 604, 'relay', 'Put the message in order'),
  S('e-shaft', 'engine', 357, 1366, 'couple', 'Lock the drive shaft'), S('e-prop', 'engine', 405, 1190, 'bearing', 'Line up the propeller rings'),
  S('m-pantry', 'mess', 1210, 1130, 'inventory', 'Stock the pantry'), S('m-soup', 'mess', 875, 1140, 'thermo', 'Warm the chowder'),
  S('p-dock', 'moon', 1850, 1366, 'docking', 'Guide the sub home'), S('p-suit', 'moon', 1645, 1156, 'quality', 'Check the dive suits'),
  S('w-route', 'ward', 2560, 1128, 'route', 'Plot the trench route'),
  S('d-helm', 'dome', 3695, 1264, 'log', "Compare the captain's logs"), S('d-light', 'dome', 3515, 1084, 'frequency', 'Tune the floodlights'),
  S('b-light', 'cabins', 957, 1936, 'sequencer', 'Set the cabin lights'), S('b-quilt', 'cabins', 667, 1936, 'fuse', 'Finish the quilt pattern'),
  S('u-valve', 'pump', 1500, 2076, 'valve', 'Set the valve wheels'), S('u-press', 'pump', 1635, 2000, 'pressure', 'Steady the pressure'),
  S('t-cells', 'battery', 2720, 1918, 'cells', 'Sort the battery cells'), S('t-grid', 'battery', 2765, 2070, 'grid', 'Share the battery power'),
  S('fix-power', 'battery', 3015, 1918, null, 'Relay board', { fix: 'blackout', part: 0 }), S('fix-air-a', 'garden', 1317, 506, null, 'Air mixer', { fix: 'air', part: 0 }), S('fix-air-b', 'cabins', 810, 2124, null, 'Cabin air mixer', { fix: 'air', part: 1 }),
  S('fix-flood', 'pump', 1337, 2000, null, 'Pump panel', { fix: 'flood', part: 0 }), S('fix-engine', 'engine', 520, 1300, null, 'Engine starter', { fix: 'engine', part: 0 }), S('fix-comms', 'comms', 2745, 386, null, 'Antenna panel', { fix: 'comms', part: 0 }),
  S('fix-medical', 'lab', 2343, 400, null, 'Health monitor', { fix: 'medical', part: 0 }), S('fix-medical-b', 'cabins', 983, 2110, null, 'Cabin health monitor', { fix: 'medical', part: 1 }), S('fix-cameras', 'sonar', 633, 530, null, 'Camera desk', { fix: 'cameras', part: 0 }), S('fix-evac', 'moon', 1983, 1455, null, 'Launch lever', { fix: 'evac', part: 0 }), S('fix-navigation', 'dome', 3723, 1405, null, 'Chart table', { fix: 'navigation', part: 0 }), S('fix-shutdown', 'pump', 1663, 2170, null, 'Breaker box', { fix: 'shutdown', part: 0 }),
  S('briefing', 'ward', 2725, 1344, null, 'Call a briefing', { button: true })
];
const wall = [
  ['porthole', 960, 300], ['porthole', 1330, 240, 0], ['porthole', 2262, 240], ['porthole', 2850, 300], ['pipes', 2110, 240, 10], ['gauges', 345, 1120, 120], ['light', 1070, 1060, 90],
  ['clock', 2790, 1060], ['charts', 2650, 1060, 100], ['porthole', 760, 1840], ['pipes', 1420, 1910, 120], ['light', 2110, 1910, 90], ['gauges', 2830, 1840, 90]
].filter(w => w[3] !== 0).map(([type, x, y, w = 46]) => ({ type, x, y, w }));
for (const [f, busy] of [[upper, [810, 1485, 2215, 2890]], [lower, [545, 1005, 1850, 2695]]]) for (let x = 660; x < 3120; x += 150) if (!busy.some(q => Math.abs(q - x - 23) < 100)) wall.push({ type: (x / 150 | 0) % 3 ? 'porthole' : 'sconce', x, y: Math.round(f(x + 23)), w: 46 });

export const DEEP = {
  id: 'deep', name: 'Deepwater', tag: 'A whale-shaped vessel on the ocean floor', about: 'Thirteen rooms around a Moon Pool, joined by two curved galleries. Watch the lower deck: it can flood.',
  w: 4000, h: 2460, wallH: 92, regions, doors, props, stations, wall, theme: 'deep', booth: ['moon', 'dome', 'garden', 'mess', 'engine', 'ward'],
  meet: { x: 2725, y: 1268 }, table: { rx: 175, ry: 105 }, pods: [1934, 2010, 2280, 2342].map(x => ({ x: x + 31, y: 1950 })), vault: { x: 2165, y: 2080 },
  events: ['blackout', 'air', 'flood', 'engine', 'comms', 'medical', 'cameras', 'evac', 'navigation', 'shutdown'], lockdown: [], flood: ['hallS', 'cabins', 'battery', 'd1', 'd4'],
  tips: { blackout: 'Lights are down. Reset the relay board in the Battery Room.', air: 'Set both air mixers: the Kelp Garden and the Cabins.', flood: 'Slow water in the Lower Gallery, Cabins and Battery Room. Jobs there are closed. Run the pumps on the Pump Deck.', engine: 'The mission bar has stopped. Restart the engine in the Engine Room.', comms: 'No reports or sensors. Aim the antenna in the Signal Room.', medical: 'Restart both health monitors: the Sample Lab and the Cabins.', cameras: 'No cameras or door sensors. Restart the camera desk in the Sonar Lab.', evac: 'Pull the launch lever by the Moon Pool.', navigation: 'Maps and room names are blank. Fix the chart table in the Observation Dome.', shutdown: 'Machines in half the rooms are off. Set the breaker box on the Pump Deck.' },
  signs: { sonar: [805, 630], garden: [1560, 460], lab: [2300, 470], comms: [2760, 540], engine: [480, 1430], mess: [1090, 1225], moon: [1850, 1450], ward: [2725, 1400], dome: [3520, 1360], cabins: [812, 1938], pump: [1500, 2220], holding: [2165, 2120], battery: [2955, 2085] },
  spots: Array.from({ length: 15 }, (_, i) => { const a = i / 15 * Math.PI * 2 + .3; return { x: 2725 + Math.cos(a) * 172, y: 1270 + Math.sin(a) * 104 }; })
};
