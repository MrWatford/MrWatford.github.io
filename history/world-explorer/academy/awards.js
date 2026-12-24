/* Geography Academy — passport badges. Plain script; load after js/explorer/registry.js.
 * One badge per game (earned by passing the bar on Medium or Hard), Academy Graduate (the first six games,
 * unchanged so nobody loses it) and Academy Master (all eighteen games). */
(function () {
  'use strict';
  if (!window.ExplorerRegistry) return;
  var P = 'history/world-explorer/academy/';
  var G = [
    ['flag-detective', 'Flag Detective', 'flag', 'Score at least 80% in Flag Detective on Medium or Hard.'],
    ['capital-match', 'Capital Match', 'column', 'Match at least 80% of pairs on the first try in Capital Match on Medium or Hard.'],
    ['pin-drop', 'Map Pin Drop', 'map', 'Score at least 60% of the possible points in Map Pin Drop on Medium or Hard.'],
    ['continent-sort', 'Continent Sort', 'globe', 'Sort at least 15 countries with 80% accuracy in Continent Sort on Medium or Hard.'],
    ['landmark-lookout', 'Landmark Lookout', 'mountain', 'Score at least 80% in Landmark Lookout on Medium or Hard.'],
    ['vocabulary', 'Geography Vocabulary', 'scroll', 'Score at least 80% in Geography Vocabulary on Medium or Hard.'],
    ['mystery-country', 'Mystery Country', 'magnifier', 'Score at least 60% of the possible points in Mystery Country on Medium or Hard.'],
    ['lost-explorer', 'Lost Explorer', 'compass', 'Score at least 60% of the possible points in Lost Explorer on Medium or Hard.'],
    ['country-compare', 'Country Comparison', 'telescope', 'Answer at least 80% of the questions correctly in Country Comparison on Medium or Hard.'],
    ['build-journey', 'Build a Journey', 'plane', 'Plan at least 4 of 5 journeys that meet the limit in Build a Journey on Medium or Hard.'],
    ['around-world', 'Around the World', 'ship', 'Score at least 70% of the possible points in Around the World on Medium or Hard.'],
    ['championship', 'Geography Championship', 'star', 'Score at least 60% of the possible points in the Geography Championship on Medium or Hard.'],
    ['treasure-grid', 'Treasure Grid', 'compass', 'Get at least 8 of 10 right in Treasure Grid on Medium or Hard.'],
    ['legend-reader', 'Legend Reader', 'map', 'Get at least 8 of 10 right in Legend Reader on Medium or Hard.'],
    ['clock-hopper', 'Clock Hopper', 'plane', 'Set at least 6 of 8 clocks right in Clock Hopper on Medium or Hard.'],
    ['climate-detective', 'Climate Detective', 'leaf', 'Solve at least 6 of 8 cases in Climate Detective on Medium or Hard.'],
    ['crowd-counter', 'Crowd Counter', 'heart', 'Get at least 6 of 8 right in Crowd Counter on Medium or Hard.'],
    ['flatten-globe', 'Flatten the Globe', 'globe', 'Get at least 6 of 8 right in Flatten the Globe on Medium or Hard.']
  ];
  var list = G.map(function (g) {
    return { id: 'academy.' + g[0], dept: 'academy', kind: 'badge', title: g[1], place: 'Geography Academy', icon: g[2], shape: 'shield', how: g[3], href: P + 'play.html?game=' + g[0] };
  });
  list.push({ id: 'academy.graduate', dept: 'academy', kind: 'badge', title: 'Academy Graduate', place: 'Geography Academy', icon: 'star', shape: 'octagon', how: 'Earn the badges for the first six Geography Academy games.', href: P + 'index.html' });
  list.push({ id: 'academy.master', dept: 'academy', kind: 'badge', title: 'Academy Master', place: 'Geography Academy', icon: 'globe', shape: 'octagon', how: 'Earn all eighteen Geography Academy game badges.', href: P + 'index.html' });
  window.ExplorerRegistry.register(list);
})();
