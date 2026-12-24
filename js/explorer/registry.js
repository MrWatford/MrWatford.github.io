/* Explorer Passport registry — the catalog of departments, stamps, badges, ranks and unlockables.
 * Data only. Plain script: exposes window.ExplorerRegistry.
 * Departments add their own awards with ExplorerRegistry.register([...]) before the passport page draws.
 *
 * Award fields:
 *   id      unique, lowercase, dots/dashes (e.g. "world.south-america.country-finder")
 *   dept    department id (see DEPTS)
 *   kind    "stamp" (a place or activity) or "badge" (a skill medal)
 *   title   short name printed on the stamp
 *   place   where it happened (printed small)
 *   icon    one of ICONS below
 *   shape   stamp outline: circle | hex | rect | oval | octagon | shield
 *   lat/lon optional — puts the stamp on the passport's world map pages (approximate location of the place)
 *   how     what earns it (shown before it is earned)
 *   href    link to the activity (relative to the site root)
 */
(function () {
  'use strict';
  var DEPTS = {
    world:       { name: 'World Explorer',        ink: '#a5452c', color: 'terracotta' },
    usa:         { name: 'U.S. Explorer',         ink: '#2a4f8f', color: 'blue' },
    academy:     { name: 'Geography Academy',     ink: '#7a5a12', color: 'gold' },
    destination: { name: 'Destinations',          ink: '#1f6b5a', color: 'teal' },
    history:     { name: 'History Explorer',      ink: '#7b2d3b', color: 'maroon' },
    observatory: { name: 'The Observatory',       ink: '#5b3c8f', color: 'purple' },
    body:        { name: 'Human Body Explorer',   ink: '#9c2f3f', color: 'red' },
    earth:       { name: 'Earth Command Center',  ink: '#24618f', color: 'blue' },
    fieldtrip:   { name: 'Virtual Field Trips',   ink: '#3c6e2f', color: 'green' },
    expedition:  { name: 'Expeditions',           ink: '#2f6670', color: 'teal' }
  };
  // Simple line icons drawn in a 24×24 box (stroke only). All original.
  var ICONS = {
    mountain: 'M2 20l6-10 4 6 3-4 7 8z M8 10l1.5 2.5',
    compass: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z M15.5 8.5l-2 5-5 2 2-5z',
    pyramid: 'M3 20h18L12 4z M12 4l3 16',
    column: 'M4 21h16 M5 18h14 M6 18V8 M10 18V8 M14 18V8 M18 18V8 M4 8h16 M12 3l8 5H4z',
    globe: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20z M2 12h20 M12 2c3 3 3 17 0 20 M12 2c-3 3-3 17 0 20',
    plane: 'M2 13l8-1 4-8h2l-2 8 6 1 2-2h1l-1 4 1 4h-1l-2-2-6 1 2 8h-2l-4-8-8-1z',
    puffin: 'M6 21c-3-9 0-15 6-16 3-3 8-1 8 3l3 3-5 1c0 6-4 9-9 9z M15 7h.5 M9 14c1 3 3 4 6 4',
    toucan: 'M6 21c-2-6-1-11 4-13 1-4 6-5 8-2 3 0 5 2 5 5-3-1-6-1-9 0 0 5-2 9-5 10z M14 6.5h.5 M9 21l-2 2',
    clownfish: 'M4 12c2.5-4.6 8-6.4 12.2-3.6L20.5 6v12l-4.3-2.4C12 18.4 6.5 16.6 4 12z M9 7.6c1.2 2.8 1.2 6 0 8.8 M13.6 7.4c1.3 3 1.3 6.2 0 9.2 M6.6 11h.1',
    ship: 'M3 16l2 4h14l2-4z M6 16V9h12v7 M12 3v6 M9 6h6',
    scroll: 'M6 3h12v15a3 3 0 0 1-3 3H6a3 3 0 0 1 0-6h9 M9 7h6 M9 10h6',
    magnifier: 'M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M15 15l6 6',
    star: 'M12 2l3 7 7 .6-5.3 4.7L18.4 21 12 17.3 5.6 21l1.7-6.7L2 9.6 9 9z',
    telescope: 'M3 14l14-7 2 4-14 7z M10 15l-3 6 M12 14l3 7 M17 7l2-1 2 4-2 1',
    atom: 'M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z M12 3c5 0 9 4 9 9s-9 9-9 9-9-4-9-9 4-9 9-9z M4 7c3-3 13 7 16 10 M20 7c-3-3-13 7-16 10',
    leaf: 'M4 20c0-9 6-15 16-16-1 10-7 16-16 16z M4 20l9-9',
    wave: 'M2 10c3-3 5 3 8 0s5 3 8 0 4 0 4 0 M2 15c3-3 5 3 8 0s5 3 8 0 4 0 4 0',
    flag: 'M5 21V3 M5 4h12l-3 4 3 4H5',
    falls: 'M3 6h18 M6 6v12 M10 6v15 M14 6v12 M18 6v15 M3 21h18',
    cross: 'M12 3v18 M7 8h10',
    heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',
    volcano: 'M3 20l6-9h6l6 9z M10 11l1-4 1 2 1-3 1 5',
    penguin: 'M12 3a4 4 0 0 0-4 4v6c0 4 2 8 4 8s4-4 4-8V7a4 4 0 0 0-4-4z M10 7h.01 M14 7h.01 M11 9l1 1 1-1',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15'
  };
  var AWARDS = [
    // ----- World Explorer (Milestone B) -----
// One Country Finder stamp per continent (World Explorer).
...[["africa","Africa",2,20,"pyramid"],["asia","Asia",34,95,"mountain"],["europe","Europe",50,12,"column"],["north-america","North America",40,-100,"compass"],["south-america","South America",-15,-60,"mountain"],["oceania","Oceania",-22,140,"wave"]].map(function (r) {
  return { id: "world." + r[0] + ".country-finder", dept: "world", kind: "stamp", title: r[1], place: "Country Finder", icon: r[4], shape: "circle", lat: r[2], lon: r[3],
    how: "Pass the " + r[1] + " Country Finder challenge (find 7 of 10 countries).", href: "history/world-explorer/index.html?mode=finder&region=" + r[0] };
}),
  ];
  // Old History Explorer stamps (read-only; titles copied from the History passport page).
  var LEGACY = [
    ['tour-cahokia', 'Cahokia Field Visit', 'Cahokia', 'pyramid', 38.66, -90.06, 'history/time-machine/cahokia.html'],
    ['tour-first-flight', 'First Flights Field Visit', 'Kill Devil Hills', 'plane', 36.01, -75.67, 'history/time-machine/first-flight.html'],
    ['tour-giza', 'Giza Plateau Field Visit', 'Giza', 'pyramid', 29.98, 31.13, 'history/time-machine/giza.html'],
    ['tour-panama-locks', 'Panama Lock Site Visit', 'Panama Canal', 'ship', 9.0, -79.6, 'history/time-machine/panama-locks.html'],
    ['tour-mainz-print-shop', 'Mainz Print Shop Visit', 'Mainz', 'scroll', 50.0, 8.27, 'history/time-machine/mainz-print-shop.html'],
    ['museum-benin-plaque', 'Benin Plaque Investigator', 'History Museum', 'magnifier', null, null, 'history/museum/benin-plaque.html'],
    ['museum-grain-tablet', 'Grain Tablet Investigator', 'History Museum', 'magnifier', null, null, 'history/museum/grain-tablet.html'],
    ['museum-barley-receipt', 'Cuneiform Investigator', 'History Museum', 'magnifier', null, null, 'history/museum/barley-receipt.html'],
    ['museum-idia-pendant', 'Court Art Investigator', 'History Museum', 'magnifier', null, null, 'history/museum/idia-pendant.html'],
    ['case-declaration-dates', 'Declaration Detective', 'Discovery Center', 'scroll', null, null, 'history/discovery/declaration-dates.html'],
    ['challenge-timeline', 'Timeline Builder', 'Discovery Center', 'scroll', null, null, 'history/discovery/timeline-challenge.html'],
    ['discovery-dig', 'Careful Fieldworker', 'Discovery Center', 'magnifier', null, null, 'history/discovery/archaeological-dig.html'],
    ['discovery-curator', 'Curator’s Eye', 'Discovery Center', 'magnifier', null, null, 'history/discovery/museum-curator.html'],
    ['photo-evidence-lab', 'Photo Evidence Investigator', 'Discovery Center', 'magnifier', null, null, 'history/discovery/photo-evidence-lab.html'],
    ['report-giza', 'Time Traveler: Giza', 'Giza', 'pyramid', 29.98, 31.13, 'history/time-machine/index.html'],
    ['report-jerusalem', 'Time Traveler: Jerusalem', 'Jerusalem', 'column', 31.78, 35.23, 'history/time-machine/index.html'],
    ['report-pompeii', 'Time Traveler: Pompeii', 'Pompeii', 'volcano', 40.75, 14.49, 'history/time-machine/index.html'],
    ['report-great-wall', 'Time Traveler: Great Wall', 'Great Wall', 'mountain', 40.36, 116.02, 'history/time-machine/index.html'],
    ['report-mainz-print-shop', 'Time Traveler: Mainz', 'Mainz', 'scroll', 50.0, 8.27, 'history/time-machine/index.html'],
    ['report-constantinople', 'Time Traveler: Constantinople', 'Istanbul', 'column', 41.01, 28.98, 'history/time-machine/index.html'],
    ['report-columbus-atlantic', 'Time Traveler: Atlantic Crossing', 'Atlantic Ocean', 'ship', 28, -40, 'history/time-machine/index.html'],
    ['report-declaration', 'Time Traveler: Declaration', 'Philadelphia', 'scroll', 39.95, -75.15, 'history/time-machine/index.html'],
    ['report-waterloo', 'Time Traveler: Waterloo', 'Waterloo', 'flag', 50.68, 4.41, 'history/time-machine/index.html'],
    ['report-gettysburg', 'Time Traveler: Gettysburg', 'Gettysburg', 'flag', 39.83, -77.23, 'history/time-machine/index.html'],
    ['report-first-flight', 'Time Traveler: First Flight', 'Kill Devil Hills', 'plane', 36.01, -75.67, 'history/time-machine/index.html'],
    ['report-titanic', 'Time Traveler: Titanic', 'North Atlantic', 'ship', 41.73, -49.95, 'history/time-machine/index.html'],
    ['report-world-war-i', 'Time Traveler: World War I', 'Western Front', 'flag', 50.0, 2.7, 'history/time-machine/index.html'],
    ['report-d-day', 'Time Traveler: D-Day', 'Normandy', 'flag', 49.37, -0.87, 'history/time-machine/index.html'],
    ['report-apollo-11', 'Time Traveler: Apollo 11', 'Kennedy Space Center', 'star', 28.57, -80.65, 'history/time-machine/index.html'],
    ['report-berlin-wall', 'Time Traveler: Berlin Wall', 'Berlin', 'flag', 52.52, 13.40, 'history/time-machine/index.html']
  ].map(function (r) {
    return { id: 'legacy.' + r[0], legacyId: r[0], dept: 'history', kind: 'stamp', title: r[1], place: r[2], icon: r[3], shape: r[0].indexOf('report') === 0 ? 'rect' : r[0].indexOf('tour') === 0 ? 'oval' : 'octagon',
      lat: r[4], lon: r[5], href: r[6], how: 'Earned in History Explorer.', legacy: true };
  });
  // Ranks count every stamp and badge, old History ones included.
  // The eight approved rank names, in order ("at" = stamps + badges earned).
  var RANKS = [
    { at: 0, name: 'Junior Explorer' }, { at: 3, name: 'Adventurer' }, { at: 8, name: 'Investigator' }, { at: 15, name: 'Researcher' },
    { at: 30, name: 'Expedition Leader' }, { at: 60, name: 'Master Explorer' }, { at: 100, name: 'World Ambassador' }, { at: 150, name: 'Legendary Explorer' }
  ];
  // Unlockables: covers and emblems. "need" is the number of stamps + badges required.
  var COVERS = [
    { id: 'forest', name: 'Forest Green', need: 0, base: '#173a27', edge: '#0d2417' },
    { id: 'navy', name: 'Midnight Navy', need: 2, base: '#1b2b52', edge: '#0f1a35' },
    { id: 'maroon', name: 'Museum Maroon', need: 5, base: '#5a1f28', edge: '#3a1218' },
    { id: 'saddle', name: 'Saddle Leather', need: 10, base: '#6b3f1d', edge: '#43260f' },
    { id: 'charcoal', name: 'Expedition Charcoal', need: 20, base: '#2b2d2f', edge: '#17191a' }
  ];
  var EMBLEMS = [
    { id: 'compass', name: 'Compass Rose', need: 0 }, { id: 'mountain', name: 'Summit', need: 1 },
    { id: 'ship', name: 'Sailing Ship', need: 3 }, { id: 'telescope', name: 'Telescope', need: 6 },
    { id: 'globe', name: 'Globe', need: 10 }, { id: 'star', name: 'North Star', need: 15 }
  ];

  var listeners = [];
  window.ExplorerRegistry = {
    DEPTS: DEPTS, ICONS: ICONS, RANKS: RANKS, COVERS: COVERS, EMBLEMS: EMBLEMS,
    awards: function () { return AWARDS.slice(); },
    legacy: function () { return LEGACY.slice(); },
    get: function (id) { return AWARDS.concat(LEGACY).filter(function (a) { return a.id === id; })[0] || null; },
    register: function (list) {
      (list || []).forEach(function (a) { if (a && a.id && DEPTS[a.dept] && !this.get(a.id)) AWARDS.push(a); }, this);
      listeners.forEach(function (fn) { fn(); });
    },
    onRegister: function (fn) { listeners.push(fn); },
    rankFor: function (n) { var r = RANKS[0]; RANKS.forEach(function (x) { if (n >= x.at) r = x; }); return r; },
    nextRank: function (n) { return RANKS.filter(function (x) { return x.at > n; })[0] || null; }
  };
})();
