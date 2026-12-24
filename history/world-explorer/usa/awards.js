/* U.S. Explorer — passport stamps (dept "usa"). Plain script: load after js/explorer/registry.js.
 * One stamp per game, plus "Alabama Explorer" for finishing the Mobile Bay trail or the Alabama quiz.
 * Lat/lon put each stamp on the passport map (the place the activity is about). href is relative to the site root. */
(function () {
  'use strict';
  // State stamps: the state's own outline, in one ink color per Census region.
  var NE = ' connecticut maine massachusetts new-hampshire rhode-island vermont new-jersey new-york pennsylvania ', MW = ' illinois indiana michigan ohio wisconsin iowa kansas minnesota missouri nebraska north-dakota south-dakota ',
    WE = ' arizona colorado idaho montana nevada new-mexico utah wyoming alaska california hawaii oregon washington ';
  var ink = function (id) { var k = ' ' + id + ' '; return NE.indexOf(k) >= 0 ? '#24457f' : MW.indexOf(k) >= 0 ? '#8a5a12' : WE.indexOf(k) >= 0 ? '#1f6b3f' : '#9c2f22'; };
  if (!window.ExplorerRegistry || !ExplorerRegistry.register) return;
  var B = 'history/world-explorer/usa/';
  ExplorerRegistry.register([
    { id: 'usa.state-finder', dept: 'usa', kind: 'stamp', title: 'State Finder', place: 'Lebanon, Kansas (center of the lower 48)', icon: 'compass', shape: 'circle',
      lat: 39.83, lon: -98.58, how: 'Pass a State Finder level: click 8 of 10 named states on the blank map.', href: B + 'games/state-finder.html' },
    { id: 'usa.capital-match', dept: 'usa', kind: 'stamp', title: 'Capital Match', place: 'Washington, D.C.', icon: 'column', shape: 'hex',
      lat: 38.89, lon: -77.01, how: 'Pass a Capital Match level: match 8 of 10 states and capitals.', href: B + 'games/capital-match.html' },
    { id: 'usa.flag-detective', dept: 'usa', kind: 'stamp', title: 'Flag Detective', place: 'Philadelphia, Pennsylvania', icon: 'flag', shape: 'shield',
      lat: 39.95, lon: -75.15, how: 'Pass a Flag Detective level: name 8 of 10 state flags.', href: B + 'games/flag-detective.html' },
    { id: 'usa.build-the-map', dept: 'usa', kind: 'stamp', title: 'Build the Map', place: 'United States', icon: 'map', shape: 'rect',
      lat: 37.5, lon: -96, how: 'Finish any Build the Map level by placing every state in its outline.', href: B + 'games/build-the-map.html' },
    { id: 'usa.park-ranger', dept: 'usa', kind: 'stamp', title: 'Park Ranger', place: 'Yellowstone National Park', icon: 'mountain', shape: 'octagon',
      lat: 44.6, lon: -110.5, how: 'Pass a Park Ranger level: get 8 of 10 national parks right.', href: B + 'games/park-ranger.html' },
    { id: 'usa.alabama-explorer', dept: 'usa', kind: 'stamp', title: 'Alabama Explorer', place: 'Mobile, Alabama', icon: 'ship', shape: 'oval',
      lat: 30.69, lon: -88.04, how: 'Visit every stop on the Mobile Bay history trail, or pass the Alabama and Mobile quiz (7 of 10).', href: B + 'alabama.html' }
  ]);
  // One stamp for each of the 50 states, earned by answering every question in that state's quiz correctly
  // (state.html?id=…). Pinned at the state capital. [id, name, capital, lat, lon, icon, shape]; icon/shape show the Census region.
  var STATES = [
    ["alabama", "Alabama", "Montgomery", 32.362, -86.279, "star", "circle"],
    ["alaska", "Alaska", "Juneau", 58.314, -134.42, "mountain", "octagon"],
    ["arizona", "Arizona", "Phoenix", 33.542, -112.072, "mountain", "octagon"],
    ["arkansas", "Arkansas", "Little Rock", 34.736, -92.331, "star", "circle"],
    ["california", "California", "Sacramento", 38.577, -121.472, "mountain", "octagon"],
    ["colorado", "Colorado", "Denver", 39.741, -104.986, "mountain", "octagon"],
    ["connecticut", "Connecticut", "Hartford", 41.772, -72.682, "column", "shield"],
    ["delaware", "Delaware", "Dover", 39.158, -75.525, "star", "circle"],
    ["florida", "Florida", "Tallahassee", 30.45, -84.28, "star", "circle"],
    ["georgia", "Georgia", "Atlanta", 33.832, -84.402, "star", "circle"],
    ["hawaii", "Hawaii", "Honolulu", 21.309, -157.86, "mountain", "octagon"],
    ["idaho", "Idaho", "Boise", 43.609, -116.227, "mountain", "octagon"],
    ["illinois", "Illinois", "Springfield", 39.82, -89.65, "leaf", "hex"],
    ["indiana", "Indiana", "Indianapolis", 39.752, -86.172, "leaf", "hex"],
    ["iowa", "Iowa", "Des Moines", 41.58, -93.62, "leaf", "hex"],
    ["kansas", "Kansas", "Topeka", 39.05, -95.67, "leaf", "hex"],
    ["kentucky", "Kentucky", "Frankfort", 38.201, -84.873, "star", "circle"],
    ["louisiana", "Louisiana", "Baton Rouge", 30.458, -91.14, "star", "circle"],
    ["maine", "Maine", "Augusta", 44.311, -69.78, "column", "shield"],
    ["maryland", "Maryland", "Annapolis", 38.978, -76.492, "star", "circle"],
    ["massachusetts", "Massachusetts", "Boston", 42.332, -71.072, "column", "shield"],
    ["michigan", "Michigan", "Lansing", 42.734, -84.547, "leaf", "hex"],
    ["minnesota", "Minnesota", "Saint Paul", 44.944, -93.085, "leaf", "hex"],
    ["mississippi", "Mississippi", "Jackson", 32.299, -90.185, "star", "circle"],
    ["missouri", "Missouri", "Jefferson City", 38.577, -92.173, "leaf", "hex"],
    ["montana", "Montana", "Helena", 46.593, -112.035, "mountain", "octagon"],
    ["nebraska", "Nebraska", "Lincoln", 40.82, -96.68, "leaf", "hex"],
    ["nevada", "Nevada", "Carson City", 39.164, -119.766, "mountain", "octagon"],
    ["new-hampshire", "New Hampshire", "Concord", 43.208, -71.538, "column", "shield"],
    ["new-jersey", "New Jersey", "Trenton", 40.217, -74.743, "column", "shield"],
    ["new-mexico", "New Mexico", "Santa Fe", 35.687, -105.937, "mountain", "octagon"],
    ["new-york", "New York", "Albany", 42.67, -73.82, "column", "shield"],
    ["north-carolina", "North Carolina", "Raleigh", 35.819, -78.645, "star", "circle"],
    ["north-dakota", "North Dakota", "Bismarck", 46.808, -100.783, "leaf", "hex"],
    ["ohio", "Ohio", "Columbus", 39.982, -82.992, "leaf", "hex"],
    ["oklahoma", "Oklahoma", "Oklahoma City", 35.472, -97.521, "star", "circle"],
    ["oregon", "Oregon", "Salem", 44.928, -123.024, "mountain", "octagon"],
    ["pennsylvania", "Pennsylvania", "Harrisburg", 40.274, -76.885, "column", "shield"],
    ["rhode-island", "Rhode Island", "Providence", 41.823, -71.417, "column", "shield"],
    ["south-carolina", "South Carolina", "Columbia", 34.04, -80.9, "star", "circle"],
    ["south-dakota", "South Dakota", "Pierre", 44.368, -100.351, "leaf", "hex"],
    ["tennessee", "Tennessee", "Nashville", 36.172, -86.782, "star", "circle"],
    ["texas", "Texas", "Austin", 30.269, -97.745, "star", "circle"],
    ["utah", "Utah", "Salt Lake City", 40.777, -111.932, "mountain", "octagon"],
    ["vermont", "Vermont", "Montpelier", 44.26, -72.576, "column", "shield"],
    ["virginia", "Virginia", "Richmond", 37.552, -77.452, "star", "circle"],
    ["washington", "Washington", "Olympia", 47.038, -122.899, "mountain", "octagon"],
    ["west-virginia", "West Virginia", "Charleston", 38.35, -81.633, "star", "circle"],
    ["wisconsin", "Wisconsin", "Madison", 43.073, -89.401, "leaf", "hex"],
    ["wyoming", "Wyoming", "Cheyenne", 41.14, -104.82, "mountain", "octagon"]
  ];
  ExplorerRegistry.register(STATES.map(function (r) {
    return { id: "usa.state." + r[0], dept: "usa", kind: "stamp", title: r[1], place: r[2] + ", " + r[1], icon: r[5], shape: r[6], art: "us/" + r[0], ink: ink(r[0]), lat: r[3], lon: r[4],
      how: "Answer every question in the " + r[1] + " state quiz correctly (retries allowed).", href: B + "state.html?id=" + r[0] };
  }));
})();
