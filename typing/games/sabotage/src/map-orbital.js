// ORBITAL ONE: an original ring station. All sizes are world units (pixels at zoom 1).
// "rect" props have a floor footprint x,y,w,d. Stations have a standing point x,y.
export const cutRect = (x, y, w, h, c = [0, 0, 0, 0]) => {
  const [a, b, d, e] = c, p = [];
  p.push([x, y + a]); if (a) p.push([x + a, y]);
  p.push([x + w - b, y]); if (b) p.push([x + w, y + b]);
  p.push([x + w, y + h - d]); if (d) p.push([x + w - d, y + h]);
  p.push([x + e, y + h]); if (e) p.push([x, y + h - e]);
  return p;
};
export const room = (id, name, x, y, w, h, floor, tint, cut) => ({ id, name, kind: 'room', x, y, w, h, cx: x + w / 2, cy: y + h / 2, poly: cutRect(x, y, w, h, cut), floor, tint });
export const hall = (id, name, x, y, w, h) => ({ id, name, kind: 'hall', x, y, w, h, cx: x + w / 2, cy: y + h / 2, poly: cutRect(x, y, w, h), floor: 'hall', tint: '#4b5f78' });
export const pass = (id, x, y, w, h, of) => ({ id, kind: 'pass', of, x, y, w, h, poly: cutRect(x, y, w, h), floor: 'pass', tint: '#3c4d63' });

const regions = [
  hall('hallA', 'North Ring', 380, 690, 2570, 110), hall('hallB', 'South Ring', 380, 1460, 2870, 110),
  hall('linkW', 'West Spoke', 900, 690, 100, 880), hall('linkE', 'East Spoke', 1985, 690, 100, 880),
  room('comms', 'Comms Array', 260, 230, 500, 330, 'grid', '#5b7fd1'),
  room('obs', 'Observatory', 1010, 210, 680, 350, 'star', '#7a6bd8', [120, 120, 0, 0]),
  room('green', 'Greenhouse', 1950, 230, 550, 330, 'deck', '#5fbf7a'),
  room('holding', 'Holding Wing', 2760, 260, 400, 300, 'plate', '#5cc8d6'),
  room('ops', 'Mission Operations', 260, 930, 540, 400, 'carpet', '#4f8fc4'),
  room('commons', 'Crew Commons', 1120, 900, 780, 460, 'hex', '#e0a24a', [130, 130, 130, 130]),
  room('fab', 'Fabrication', 2160, 930, 520, 400, 'plate', '#e08a3c'),
  room('dock', 'Shuttle Dock', 2950, 680, 480, 720, 'hazard', '#d9b13f', [0, 110, 110, 0]),
  room('air', 'Air Recycling', 260, 1700, 480, 350, 'grate', '#4cc4b4'),
  room('hab', 'Habitat', 980, 1700, 480, 350, 'wood', '#e39a63'),
  room('care', 'Care Bay', 1700, 1700, 420, 350, 'tile', '#7fd0e0'),
  room('power', 'Power Core', 2360, 1700, 540, 360, 'grate', '#f0b43c', [0, 0, 90, 90]),
  room('records', 'Records Vault', 3090, 1700, 340, 320, 'carpet2', '#a78be0'),
  // short vertical passages (door sits on the lower end)
  pass('p1', 460, 560, 90, 130, 'comms'), pass('p2', 1305, 560, 90, 130, 'obs'), pass('p3', 2180, 560, 90, 130, 'green'), pass('p4', 2820, 560, 90, 130, 'holding'),
  pass('p5', 560, 800, 90, 130, 'ops'), pass('p6', 1465, 800, 90, 100, 'commons'), pass('p7', 2380, 800, 90, 130, 'fab'),
  pass('p8', 400, 1330, 90, 130, 'ops'), pass('p9', 1465, 1360, 90, 100, 'commons'), pass('p10', 2480, 1330, 90, 130, 'fab'), pass('p11', 3120, 1400, 100, 60, 'dock'),
  pass('p12', 480, 1570, 90, 130, 'air'), pass('p13', 1160, 1570, 90, 130, 'hab'), pass('p14', 1860, 1570, 90, 130, 'care'), pass('p15', 2560, 1570, 90, 130, 'power'), pass('p16', 3150, 1570, 90, 130, 'records'),
  // side passages
  pass('s1', 800, 1090, 100, 90, 'ops'), pass('s2', 1000, 1090, 120, 90, 'commons'), pass('s3', 1900, 1090, 85, 90, 'commons'), pass('s4', 2085, 1090, 75, 90, 'fab'), pass('s5', 2680, 1090, 270, 90, 'fab'),
  pass('s6', 760, 400, 250, 80, 'comms'), pass('s7', 1690, 400, 260, 80, 'green'),
  pass('s8', 740, 1880, 240, 80, 'air'), pass('s9', 1460, 1880, 240, 80, 'hab'), pass('s10', 2120, 1880, 240, 80, 'care'), pass('s11', 2900, 1850, 190, 80, 'power')
];
const doors = [
  ...[['p1', 690], ['p2', 690], ['p3', 690], ['p4', 690], ['p5', 930], ['p6', 900], ['p7', 930], ['p8', 1460], ['p9', 1460], ['p10', 1460], ['p11', 1460], ['p12', 1700], ['p13', 1700], ['p14', 1700], ['p15', 1700], ['p16', 1700]]
    .map(([p, y]) => { const r = regions.find(q => q.id === p); return { id: 'd' + p, axis: 'v', x: r.x, y: y - 14, w: r.w, h: 14, lid: Math.max(r.y, y - 102) }; }),
  ...[['s1', 850], ['s2', 1060], ['s3', 1942], ['s4', 2122], ['s5', 2700], ['s5b', 2930, 's5'], ['s6', 780], ['s6b', 990, 's6'], ['s7', 1712], ['s7b', 1928, 's7'], ['s8', 760], ['s8b', 958, 's8'], ['s9', 1482], ['s9b', 1678, 's9'], ['s10', 2142], ['s10b', 2338, 's10'], ['s11', 2922], ['s11b', 3068, 's11']]
    .map(([n, x, p]) => { const r = regions.find(q => q.id === (p || n)); return { id: 'd' + n, axis: 'h', x: x - 7, y: r.y, w: 14, h: r.h }; })
];
export const P = (type, x, y, w, d, o = {}) => ({ type, x, y, w, d, ...o });
const props = [
  // Comms Array
  P('console', 620, 1800, 46, 24, { k: 'gravity' }), P('console', 700, 1180, 46, 24, { k: 'cameras' }), P('console', 2500, 1230, 46, 24, { k: 'drones' }), P('console', 3280, 1230, 46, 24, { k: 'evac' }),
  P('rack', 275, 230, 100, 34), P('radioDesk', 410, 230, 190, 50), P('chair', 488, 292, 34, 22, { soft: 1 }), P('dish', 650, 250, 84, 56), P('spool', 285, 478, 66, 46), P('desk', 610, 482, 120, 46, { v: 1 }),
  // Observatory
  P('telescope', 1285, 320, 130, 76), P('globe', 1118, 330, 64, 48), P('couch', 1050, 505, 130, 40, { v: 0 }), P('chartTable', 1515, 330, 120, 64), P('plant', 1640, 510, 34, 28),
  // Greenhouse
  P('planter', 1975, 232, 150, 48, { v: 0 }), P('planter', 2150, 232, 150, 48, { v: 1 }), P('planter', 2325, 232, 150, 48, { v: 2 }), P('planter', 2080, 366, 130, 46, { v: 3 }), P('planter', 2260, 366, 130, 46, { v: 0 }), P('airUnit', 2345, 468, 80, 36, { v: 1 }), P('waterTank', 2440, 340, 48, 44), P('tree', 1966, 508, 46, 34),
  // Holding Wing
  ...[0, 1, 2, 3].map(i => P('pod', 2785 + i * 92, 264, 66, 42, { slot: i })), P('podDesk', 3010, 440, 110, 44),
  // Mission Operations
  P('opsConsole', 280, 932, 250, 50), P('chair', 318, 996, 34, 22, { soft: 1 }), P('chair', 458, 996, 34, 22, { soft: 1 }), P('rack', 680, 930, 104, 34), P('holoTable', 430, 1105, 170, 84), P('desk', 640, 1262, 130, 46, { v: 0 }), P('cabinet', 270, 1276, 90, 38),
  // Crew Commons
  P('vending', 1282, 902, 66, 38, { v: 0 }), P('vending', 1358, 902, 66, 38, { v: 1 }), P('galley', 1590, 902, 170, 46), P('meetTable', 1410, 1090, 200, 92, { oval: 1 }), P('couch', 1262, 1306, 150, 42, { v: 1 }), P('couch', 1608, 1306, 150, 42, { v: 1 }), P('plant', 1220, 1000, 34, 28), P('plant', 1768, 1000, 34, 28), P('cafe', 1700, 1190, 84, 52), P('cafe', 1236, 1190, 84, 52),
  // Fabrication
  P('printer', 2178, 932, 120, 48), P('workbench', 2500, 932, 160, 48), P('conveyor', 2320, 1070, 240, 64), P('crates', 2596, 1252, 74, 56, { v: 0 }), P('crates', 2174, 1262, 84, 50, { v: 1 }), P('barrel', 2280, 1276, 34, 28),
  // Shuttle Dock
  P('shuttle', 3130, 800, 210, 220), P('loader', 2975, 888, 84, 62), P('dockDesk', 2968, 1010, 90, 40), P('crates', 2966, 1316, 88, 56, { v: 1 }), P('crates', 3260, 1300, 74, 50, { v: 0 }), P('fuel', 3370, 1130, 48, 44), P('barrel', 3376, 1210, 34, 28),
  // Air Recycling
  P('turbine', 285, 1702, 150, 54), P('tank', 600, 1702, 56, 46), P('tank', 668, 1702, 56, 46), P('airUnit', 400, 1846, 160, 60, { v: 0 }), P('valves', 280, 1986, 120, 40), P('barrel', 676, 1996, 34, 28),
  // Habitat
  P('bunk', 1000, 1702, 134, 64, { v: 0 }), P('lockers', 1290, 1702, 150, 34), P('cafe', 1180, 1868, 100, 58, { v: 1 }), P('shelf', 1000, 2004, 110, 34), P('couch', 1290, 1998, 140, 40, { v: 2 }),
  // Care Bay
  P('scanner', 1722, 1702, 116, 56), P('bed', 1972, 1704, 60, 92), P('bed', 2050, 1704, 60, 92), P('medCart', 1890, 1996, 60, 34), P('cabinet', 1716, 2000, 110, 38, { v: 1 }), P('plant', 2070, 2002, 34, 28),
  // Power Core
  P('capacitors', 2378, 1702, 160, 46), P('relayBoard', 2680, 1702, 200, 46), P('reactor', 2530, 1822, 150, 86, { oval: 1 }), P('barrel', 2800, 1996, 34, 28),
  // Records Vault
  P('shelfTall', 3260, 1702, 154, 36), P('terminal', 3270, 1836, 96, 44), P('shelfTall', 3270, 1978, 140, 34), P('cabinet', 3104, 1974, 100, 36, { v: 2 })
];
export const S = (id, room, x, y, task, label, o = {}) => ({ id, room, x, y, task, label, ...o });
const stations = [
  S('comms-radio', 'comms', 560, 312, 'frequency', 'Tune the long-range radio'), S('comms-rack', 'comms', 325, 296, 'satellite', 'Bounce a signal to the satellite'),
  S('obs-scope', 'obs', 1350, 432, 'telescope', 'Aim the telescope'), S('obs-chart', 'obs', 1575, 428, 'solar', 'Point the solar panels'),
  S('green-beds', 'green', 2225, 318, 'plantlab', 'Care for the seedlings'), S('green-tank', 'green', 2464, 416, 'habitat', 'Balance the greenhouse air'),
  S('ops-console', 'ops', 400, 1016, 'sequencer', 'Replay the launch codes'), S('ops-holo', 'ops', 515, 1224, 'camera', 'Frame the docking camera'),
  S('commons-galley', 'commons', 1675, 982, 'inventory', 'Restock the galley'),
  S('fab-printer', 'fab', 2238, 1014, 'robotarm', 'Run the robotic arm'), S('fab-belt', 'fab', 2440, 1168, 'conveyor', 'Send boxes down the belts'), S('fab-bench', 'fab', 2580, 1014, 'gears', 'Fit the spare gear set'),
  S('dock-desk', 'dock', 3013, 1084, 'cargo', 'Stack the shuttle cargo'), S('dock-shuttle', 'dock', 3235, 1054, 'bearing', 'Seat the docking collar'),
  S('air-turbine', 'air', 360, 1790, 'timing', 'Balance the big fan'), S('air-valves', 'air', 440, 2010, 'airflow', 'Open the air paths'),
  S('hab-lockers', 'hab', 1365, 1770, 'evidence', 'Tag what changed on the shelf'), S('hab-table', 'hab', 1230, 1960, 'sample', 'Put the garden photos in order'),
  S('care-scan', 'care', 1780, 1792, 'focus', 'Focus the health scanner'),
  S('power-caps', 'power', 2458, 1782, 'capacitor', 'Charge the capacitors'), S('power-core', 'power', 2605, 1942, 'fuse', 'Finish the fuse pattern'),
  S('records-term', 'records', 3318, 1914, 'archive', 'Mend the torn photo'),
  S('fix-power', 'power', 2780, 1782, null, 'Relay board', { fix: 'blackout', part: 0 }),
  S('fix-air-a', 'air', 480, 1940, null, 'Air mixer', { fix: 'air', part: 0 }), S('fix-air-b', 'green', 2385, 538, null, 'Greenhouse air mixer', { fix: 'air', part: 1 }),
  S('fix-comms', 'comms', 692, 336, null, 'Antenna panel', { fix: 'comms', part: 0 }), S('fix-lock', 'ops', 732, 1000, null, 'Door panel', { fix: 'lockdown', part: 0 }),
  S('fix-gravity', 'air', 643, 1850, null, 'Gravity coil', { fix: 'gravity', part: 0 }), S('fix-cameras', 'ops', 723, 1230, null, 'Camera desk', { fix: 'cameras', part: 0 }), S('fix-drones', 'fab', 2523, 1280, null, 'Drone dock', { fix: 'drones', part: 0 }), S('fix-evac', 'dock', 3303, 1280, null, 'Launch lever', { fix: 'evac', part: 0 }),
  S('briefing', 'commons', 1510, 1214, null, 'Call a briefing', { button: true })
];
// wall art hangs on the wall face of a room's top edge
const wall = [
  ['window', 1150, 210, 400], ['screen', 620, 230, 120], ['sign', 420, 230], ['vines', 1960, 230, 500], ['bigscreen', 290, 930, 230], ['clock', 1440, 900], ['poster', 1572, 900], ['tools', 2505, 930, 150], ['vent', 2320, 930], ['bayDoor', 3080, 680, 230],
  ['pipes', 270, 1700, 200], ['porthole', 1020, 1700], ['porthole', 1080, 1700], ['cross', 1955, 1700], ['gauges', 2390, 1700, 130], ['gauges', 2700, 1700, 160], ['vent', 3110, 1700], ['window', 2790, 260, 330], ['vent', 580, 230]
].map(([type, x, y, w = 0]) => ({ type, x, y, w }));
for (let x = 470; x < 2900; x += 260) if (![1, 2].includes(((x - 470) / 260) % 5 | 0)) wall.push({ type: x % 3 ? 'pipe' : 'light', x, y: 690, w: 90 });
for (let x = 640; x < 3100; x += 290) wall.push({ type: ((x / 290) | 0) % 2 ? 'hallwin' : 'light', x, y: 1460, w: 110 });

export const ORBITAL = {
  id: 'orbital', name: 'Orbital One', tag: 'A ring station high above a blue world', w: 3700, h: 2300, wallH: 92, regions, doors, props, stations, wall,
  meet: { x: 1510, y: 1136 }, table: { rx: 175, ry: 105 }, pods: [0, 1, 2, 3].map(i => ({ x: 2818 + i * 92, y: 300 })), vault: { x: 2960, y: 400 },
  about: 'Thirteen rooms, two ring halls and plenty of blind corners.', booth: ['commons', 'fab', 'power', 'obs', 'green', 'dock'],
  events: ['blackout', 'air', 'comms', 'lockdown', 'gravity', 'cameras', 'drones', 'evac', 'falsealarm'], fake: 'air', lockdown: ['dp6', 'ds2', 'ds3', 'dp10', 'ds9'],
  tips: { blackout: 'Lights are down. Reset the relay board in the Power Core.', air: 'Set both air mixers: Air Recycling and the Greenhouse.', comms: 'No reports or sensors. Aim the antenna in the Comms Array.', lockdown: 'Some doors are shut, so go around. Unlock them in Mission Operations.', gravity: 'Everyone is floating. Steady the gravity coil in Air Recycling.', cameras: 'No cameras or door sensors. Restart the camera desk in Mission Operations.', drones: 'Watch out for loose drones. Switch them off at the drone dock in Fabrication.', evac: 'Pull the launch lever in the Shuttle Dock.', falsealarm: 'Check either panel to find out if it is real.' }, spots: Array.from({ length: 15 }, (_, i) => { const a = i / 15 * Math.PI * 2 + .3; return { x: 1510 + Math.cos(a) * 172, y: 1138 + Math.sin(a) * 104 }; })
};
