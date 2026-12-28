/* Passport extras: patches, photo page, frames, papers, ribbons and the rules that unlock clothes and covers.
 * Plain script. Load after registry.js and explorer-avatar.js, before passport-book.js. Exposes window.ExplorerExtras.
 * Nothing here is chance-based. Every item says exactly how to unlock it. Patches and photos are worked out from stamps
 * that are already saved, so there is nothing extra to store and nothing can be lost. */
(function () {
  'use strict';
  var R = window.ExplorerRegistry; if (!R) return;
  var uid = 0;
  R.COVERS.push({ id: 'sand', name: 'Desert Sand', need: 30, base: '#9a7440', edge: '#6b4e27' }, { id: 'ice', name: 'Glacier Blue', need: 50, base: '#2f6f8f', edge: '#1c4a61' },
    { id: 'plum', name: 'Twilight Plum', need: 75, base: '#4b2a5e', edge: '#2f193d' }, { id: 'ember', name: 'Lava Red', need: 120, base: '#8a2f17', edge: '#57190a' });
  R.EMBLEMS.push({ id: 'volcano', name: 'Volcano', need: 20 }, { id: 'plane', name: 'Airplane', need: 25 }, { id: 'leaf', name: 'Leaf', need: 35 }, { id: 'penguin', name: 'Penguin', need: 45 }, { id: 'falls', name: 'Waterfall', need: 60 }, { id: 'column', name: 'Ancient Column', need: 80 });

  // ---------- counting ----------
  function counts(earned) {
    var ids = Object.keys(earned), c = { n: ids.length, dept: {}, cont: [0, 0, 0, 0, 0, 0], country: 0, state: 0, sky: 0, finder: 0, legacy: 0, museum: 0, report: 0, ids: earned };
    ids.forEach(function (id) {
      var a = R.get(id), d = a ? a.dept : id.split('.')[0]; c.dept[d] = (c.dept[d] || 0) + 1;
      if (/^country\./.test(id)) { c.country++; if (a && typeof a.cont === 'number') c.cont[a.cont]++; }
      if (/^observatory\.constellation\./.test(id)) c.sky++;
      if (/^usa\.state\./.test(id)) c.state++; if (/\.country-finder$/.test(id)) c.finder++;
      if (/^legacy\./.test(id)) c.legacy++; if (/^legacy\.museum/.test(id)) c.museum++; if (/^legacy\.report/.test(id)) c.report++;
    });
    c.contsVisited = c.cont.filter(function (x) { return x > 0; }).length; return c;
  }
  function has(c, item) {
    if (item.award) return !!c.ids[item.award]; if (item.dept) return (c.dept[item.dept] || 0) >= item.n; if (item.patch) { var p = PATCHES.filter(function (x) { return x.id === item.patch; })[0]; return !!p && p.have(c) >= p.of; }
    return c.n >= (item.need || 0);
  }
  function why(item) {
    if (item.award) { var a = R.get(item.award); return 'Earn the ' + (a ? a.title : 'destination') + ' stamp'; }
    if (item.dept) return item.n + ' ' + R.DEPTS[item.dept].name.replace(/^The /, '').replace('Destinations', 'destination') + ' stamp' + (item.n === 1 ? '' : 's');
    if (item.patch) return 'Earn the ' + PATCHES.filter(function (x) { return x.id === item.patch; })[0].name + ' patch';
    return item.need + ' stamp' + (item.need === 1 ? '' : 's');
  }

  // ---------- patches ----------
  var f = function (k) { return function (c) { return c[k]; }; }, dp = function (k) { return function (c) { return c.dept[k] || 0; }; }, ct = function (i) { return function (c) { return c.cont[i]; }; }, aw = function (id) { return function (c) { return c.ids[id] ? 1 : 0; }; };
  var PATCHES = [
    { id: 'first-steps', name: 'First Steps', how: 'Earn your first stamp.', of: 1, have: f('n'), icon: 'compass', bg: '#2f7a55', rim: '#f0d48a', shape: 'circle' },
    { id: 'five-countries', name: 'World Beginner', how: 'Earn 5 country stamps.', of: 5, have: f('country'), icon: 'flag', bg: '#24618f', rim: '#f4ead0', shape: 'shield' },
    { id: 'twentyfive-countries', name: 'World Traveler', how: 'Earn 25 country stamps.', of: 25, have: f('country'), icon: 'globe', bg: '#1d3f73', rim: '#f0b84a', shape: 'shield' },
    { id: 'hundred-countries', name: 'World Expert', how: 'Earn 100 country stamps.', of: 100, have: f('country'), icon: 'globe', bg: '#5b2f73', rim: '#ffd977', shape: 'shield' },
    { id: 'all-countries', name: 'Every Country', how: 'Earn all 195 country stamps.', of: 195, have: f('country'), icon: 'star', bg: '#16382a', rim: '#ffdf7a', shape: 'burst' },
    { id: 'six-continents', name: 'Continent Hopper', how: 'Earn a country stamp on 6 continents.', of: 6, have: f('contsVisited'), icon: 'plane', bg: '#b5532c', rim: '#ffe7a6', shape: 'hex' },
    { id: 'map-master', name: 'Map Finder', how: 'Pass Country Finder for 6 continents.', of: 6, have: f('finder'), icon: 'map', bg: '#8a6320', rim: '#fff0c4', shape: 'hex' },
    { id: 'africa', name: 'Africa', how: 'Earn 5 country stamps in Africa.', of: 5, have: ct(0), icon: 'pyramid', bg: '#a5532a', rim: '#ffd889', shape: 'diamond' },
    { id: 'asia', name: 'Asia', how: 'Earn 5 country stamps in Asia.', of: 5, have: ct(1), icon: 'mountain', bg: '#a3322b', rim: '#ffdba0', shape: 'diamond' },
    { id: 'europe', name: 'Europe', how: 'Earn 5 country stamps in Europe.', of: 5, have: ct(2), icon: 'column', bg: '#2c4f8f', rim: '#f5e6b8', shape: 'diamond' },
    { id: 'north-america', name: 'North America', how: 'Earn 5 country stamps in North America.', of: 5, have: ct(3), icon: 'leaf', bg: '#277348', rim: '#f5e6b8', shape: 'diamond' },
    { id: 'south-america', name: 'South America', how: 'Earn 5 country stamps in South America.', of: 5, have: ct(5), icon: 'falls', bg: '#7a3577', rim: '#ffd9a0', shape: 'diamond' },
    { id: 'oceania', name: 'Oceania', how: 'Earn 5 country stamps in Oceania.', of: 5, have: ct(4), icon: 'wave', bg: '#14707d', rim: '#fff0c4', shape: 'diamond' },
    { id: 'home-state', name: 'Sweet Home Alabama', how: 'Earn the Alabama stamp.', of: 1, have: aw('usa.state.alabama'), icon: 'heart', bg: '#9c1f2f', rim: '#fff', shape: 'circle' },
    { id: 'ten-states', name: 'Road Tripper', how: 'Earn 10 state stamps.', of: 10, have: f('state'), icon: 'flag', bg: '#23407d', rim: '#f3f0e6', shape: 'shield' },
    { id: 'fifty-states', name: 'All 50 States', how: 'Earn all 50 state stamps.', of: 50, have: f('state'), icon: 'star', bg: '#1b2b52', rim: '#e4574a', shape: 'burst' },
    { id: 'first-expedition', name: 'First Expedition', how: 'Finish one 3D destination.', of: 1, have: dp('destination'), icon: 'mountain', bg: '#1f6b5a', rim: '#ffe09a', shape: 'hex' },
    { id: 'five-expeditions', name: 'Field Team', how: 'Finish 5 3D destinations.', of: 5, have: dp('destination'), icon: 'volcano', bg: '#7d3a1c', rim: '#ffcf73', shape: 'hex' },
    { id: 'academy-six', name: 'Academy Student', how: 'Earn 6 Geography Academy stamps.', of: 6, have: dp('academy'), icon: 'scroll', bg: '#7a5a12', rim: '#fff2cc', shape: 'circle' },
    { id: 'academy-star', name: 'Academy Star', how: 'Earn 12 Geography Academy stamps.', of: 12, have: dp('academy'), icon: 'star', bg: '#3d2f70', rim: '#ffd977', shape: 'burst' },
    { id: 'star-finder', name: 'Star Finder', how: 'Earn 10 constellation stamps.', of: 10, have: f('sky'), icon: 'star', bg: '#27336b', rim: '#dfe6ff', shape: 'hex' },
    { id: 'all-constellations', name: 'All 88', how: 'Earn all 88 constellation stamps.', of: 88, have: f('sky'), icon: 'telescope', bg: '#101a3d', rim: '#ffd977', shape: 'burst' },
    { id: 'time-traveler', name: 'Time Traveler', how: 'Earn 5 Time Traveler stamps in History.', of: 5, have: f('report'), icon: 'ship', bg: '#7b2d3b', rim: '#f3d9a0', shape: 'shield' },
    { id: 'museum-eye', name: 'Museum Eye', how: 'Earn 4 History Museum stamps.', of: 4, have: f('museum'), icon: 'magnifier', bg: '#40505c', rim: '#f0d48a', shape: 'circle' }
  ];
  function edge(shape, i) {
    if (shape === 'hex') return '<polygon points="' + [[80, 8 + i], [142 - i, 44 + i / 2], [142 - i, 116 - i / 2], [80, 152 - i], [18 + i, 116 - i / 2], [18 + i, 44 + i / 2]].map(function (p) { return p.join(','); }).join(' ') + '"/>';
    if (shape === 'diamond') return '<rect x="' + (28 + i) + '" y="' + (28 + i) + '" width="' + (104 - 2 * i) + '" height="' + (104 - 2 * i) + '" rx="16" transform="rotate(45 80 80)"/>';
    if (shape === 'shield') return '<path d="M80 ' + (8 + i) + 'L' + (142 - i) + ' ' + (28 + i * .6) + 'V82c0 38-30 58-62 ' + (72 - i) + 'C48 140 ' + (18 + i) + ' 120 ' + (18 + i) + ' 82V' + (28 + i * .6) + 'z"/>';
    if (shape === 'burst') { var p = []; for (var k = 0; k < 24; k++) { var r = (k % 2 ? 64 : 74) - i, t = k / 24 * Math.PI * 2 - Math.PI / 2; p.push((80 + Math.cos(t) * r).toFixed(1) + ',' + (80 + Math.sin(t) * r).toFixed(1)); } return '<polygon stroke-linejoin="round" points="' + p.join(' ') + '"/>'; }
    return '<circle cx="80" cy="80" r="' + (72 - i) + '"/>';
  }
  /** An embroidered patch: satin border, woven cloth and a stitched picture. */
  function patchSVG(p, earned, decorative) {
    var id = 'pt' + (++uid), d = R.ICONS[p.icon] || R.ICONS.compass, art = 'transform="translate(' + (p.shape === 'diamond' ? '53,52) scale(2.25' : '49,48) scale(2.6') + ')" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    return '<svg viewBox="0 0 160 160" ' + (decorative ? 'aria-hidden="true"' : 'role="img" aria-label="' + p.name.replace(/"/g, '') + (earned ? ' patch' : ' patch, not earned yet') + '"') + '><defs><pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="' + p.bg + '"/><path d="M0 1h2M2 3h2" stroke="#fff" stroke-opacity=".16" stroke-width="1"/><path d="M2 1h2M0 3h2" stroke="#000" stroke-opacity=".16" stroke-width="1"/></pattern>' +
      '<radialGradient id="' + id + 'g" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>' +
      '<g' + (earned ? '' : ' opacity=".42" style="filter:grayscale(1)"') + '><g fill="#000" opacity=".28" transform="translate(2 5)">' + edge(p.shape, 0) + '</g><g fill="' + p.rim + '">' + edge(p.shape, 0) + '</g>' +
      '<g fill="none" stroke="#000" stroke-opacity=".28" stroke-width="9" stroke-dasharray="1.2 2.2">' + edge(p.shape, 4.5) + '</g><g fill="url(#' + id + ')" stroke="#0005" stroke-width="1.5">' + edge(p.shape, 10) + '</g>' +
      '<g fill="none" stroke="' + p.rim + '" stroke-width="1.6" stroke-dasharray="5 4" opacity=".85">' + edge(p.shape, 16) + '</g>' +
      '<path d="' + d + '" ' + art + ' stroke="#000" stroke-opacity=".35" stroke-width="3.2"/><path d="' + d + '" ' + art + ' stroke="' + p.rim + '" stroke-width="2.2"/><path d="' + d + '" ' + art + ' stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-dasharray=".35 1.1" style="stroke-linecap:butt"/>' +
      '<g fill="url(#' + id + 'g)">' + edge(p.shape, 0) + '</g></g></svg>';
  }

  // ---------- photos (pictures of our own 3D destinations) ----------
  var PH = [['machu-picchu', 'Machu Picchu', 'Peru', 'Stone houses and steps high in the Andes.', 'Walls built from cut stone.'], ['giza', 'Pyramids of Giza', 'Egypt', 'The Great Pyramid up close.', 'Three pyramids at the edge of the desert.'],
    ['great-wall', 'The Great Wall', 'China', 'A walkway along the top of the wall.', 'The wall climbs over the hills in fall.'], ['grand-canyon', 'Grand Canyon', 'Arizona, U.S.A.', 'Layers of rock at sunrise.', 'The canyon in bright daylight.'],
    ['swiss-alps', 'Swiss Alps', 'Switzerland', 'Lauterbrunnen Valley and its villages.', 'Staubbach Falls drops from a cliff.'], ['victoria-falls', 'Victoria Falls', 'Zambia and Zimbabwe', 'Spray rises above the falls.', 'A path beside the falls.'], ['milford-sound', 'Milford Sound', 'New Zealand', 'Mitre Peak and its reflection.', 'A waterfall runs down to the sea.'],
    ['mount-fuji', 'Mount Fuji', 'Japan', 'Cherry blossoms and the mountain in the lake.', 'The mountain and its lakes from the air.'], ['panama-canal', 'Panama Canal', 'Panama', 'A ship in the Miraflores Locks.', 'A ship sails through the Culebra Cut.'], ['iceland', 'Iceland’s South Coast', 'Iceland', 'A rainbow at Skógafoss.', 'Puffins on a cliff by the sea.'], ['amazon', 'Amazon Rainforest', 'Brazil', 'A dark river and a tan river side by side.', 'A toucan and a sloth high in a kapok tree.'], ['great-barrier-reef', 'Great Barrier Reef', 'Australia', 'Corals and fish in the Coral Garden.', 'Lizard Island and its ring of reef.']];
  var PHOTOS = []; PH.forEach(function (r) { [1, 2].forEach(function (i) { PHOTOS.push({ id: r[0] + '-' + i, award: 'destination.' + r[0], place: r[1], where: r[2], text: r[2 + i], src: 'js/explorer/assets/photos/' + r[0] + '-' + i + '.jpg', href: 'history/world-explorer/destinations/' + r[0] + '.html' }); }); });
  var FRAMES = [{ id: 'plain', name: 'White border', need: 0 }, { id: 'corners', name: 'Album corners', need: 0 }, { id: 'stamp', name: 'Postage stamp', need: 5 }, { id: 'wood', name: 'Wood frame', need: 10 }, { id: 'rope', name: 'Rope frame', patch: 'first-expedition' }, { id: 'gold', name: 'Gold frame', need: 35 }];
  var PAPERS = [{ id: 'cream', name: 'Cream paper', need: 0 }, { id: 'lined', name: 'Lined paper', need: 1 }, { id: 'grid', name: 'Map grid', need: 6 }, { id: 'sky', name: 'Sky blue', need: 14 }, { id: 'leaf', name: 'Leaf green', need: 22 }];

  /** All things that can be unlocked, as "kind.id" strings. Used for the "New" dots. */
  function unlockedKeys(c) {
    var out = [], A = window.ExplorerAvatar; if (A) Object.keys(A.WARDROBE).forEach(function (k) { var w = A.WARDROBE[k]; if (!w.free) w.items.forEach(function (i) { if ((i.need !== 0) && has(c, i)) out.push(k + '.' + i.id); }); });
    PATCHES.forEach(function (p) { if (p.have(c) >= p.of) out.push('patch.' + p.id); });
    PHOTOS.forEach(function (p) { if (has(c, p)) out.push('photo.' + p.id); });
    [['cover', R.COVERS], ['emblem', R.EMBLEMS], ['frame', FRAMES], ['paper', PAPERS]].forEach(function (r) { r[1].forEach(function (i) { if (i.need !== 0 && has(c, i)) out.push(r[0] + '.' + i.id); }); });
    return out;
  }
  window.ExplorerExtras = { counts: counts, has: has, why: why, PATCHES: PATCHES, patchSVG: patchSVG, PHOTOS: PHOTOS, FRAMES: FRAMES, PAPERS: PAPERS, unlockedKeys: unlockedKeys };
})();
