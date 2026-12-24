// The five oceans. Numbers come from the CIA World Factbook "Oceans" entries (final edition), taken from the
// public-domain factbook.json archive (files oceans/zn, zh, xo, oo, xq .json), downloaded 2026-12-21.
// labelAt is only where the name is drawn on the world map (inside the ocean), not a measurement.
// The short descriptions are written in our own words from those entries.
export const OCEAN_SOURCE = {
  id: 'cia-wfb-oceans',
  title: 'The World Factbook — Oceans entries (final online edition)',
  publisher: 'U.S. Central Intelligence Agency',
  url: 'https://github.com/factbook/factbook.json/tree/master/oceans',
  license: 'Public domain (archive dedicated CC0)',
  note: 'Area, coastline, mean depth, deepest point, share of the world ocean’s water and the center point of each ocean, from the archived Factbook entries for the Pacific (zn), Atlantic (zh), Indian (xo), Southern (oo) and Arctic (xq) Oceans, downloaded 2026-12-21. The Factbook did not give a year for these measurements, so we label them “Factbook, final edition.”'
};

export const OCEANS = [
  { id: 'pacific-ocean', name: 'Pacific Ocean', areaM: 168.723, coastKm: 135663, meanDepth: 4080, deep: ['Challenger Deep, Mariana Trench', 10924], volPct: 50.1, lat: 0, lon: -160, labelAt: [-140, -8],
    where: 'Between Asia and Australia on one side and the Americas on the other, north of the Southern Ocean.',
    text: 'The Pacific is the largest and deepest of the five oceans. It covers about 28% of Earth’s surface — almost as much as all the land on Earth put together. Its edges are ringed by the Ring of Fire, a belt with most of the world’s volcanoes and earthquakes, and its southwest is dotted with coral and volcanic islands.' },
  { id: 'atlantic-ocean', name: 'Atlantic Ocean', areaM: 85.133, coastKm: 111866, meanDepth: 3646, deep: ['Puerto Rico Trench', 8605], volPct: 23.3, lat: 0, lon: -25,
    where: 'Between the Americas on the west and Europe and Africa on the east, from the Arctic Ocean down to the Southern Ocean.',
    text: 'The Atlantic is the second-largest ocean. The equator splits it into the North and South Atlantic. Hurricanes often form off the west coast of Africa and travel west toward the Caribbean Sea. The Gulf Stream, a warm current, flows north along North America.' },
  { id: 'indian-ocean', name: 'Indian Ocean', areaM: 70.56, coastKm: 66526, meanDepth: 3741, deep: ['an unnamed deep in the Java Trench', 7192], volPct: 19.8, lat: -20, lon: 80,
    where: 'Between Africa, Asia and Australia, north of the Southern Ocean.',
    text: 'The Indian Ocean is the third-largest ocean. Seasonal winds called monsoons change direction during the year: from the northeast in winter and from the southwest in summer. Important sea routes pass through it, such as the Strait of Malacca and the southern entrance to the Suez Canal.' },
  { id: 'southern-ocean', name: 'Southern Ocean', areaM: 21.96, coastKm: 17968, meanDepth: 3270, deep: ['an unnamed deep at the south end of the South Sandwich Trench', 7434], volPct: 5.4, lat: -62, lon: 90,
    where: 'The ring of water around Antarctica, from the coast of Antarctica north to 60° south latitude.',
    text: 'The Southern Ocean circles all the way around Antarctica. Its main current, the Antarctic Circumpolar Current, flows eastward around the continent and is the largest and strongest ocean current in the world. Its waters are very cold, and icebergs from Antarctica drift through it.' },
  { id: 'arctic-ocean', name: 'Arctic Ocean', areaM: 15.558, coastKm: 45389, meanDepth: 1205, deep: ['Molloy Deep', 5577], volPct: 1.4, lat: 84, lon: 0, labelAt: [70, 79],
    where: 'Around the North Pole, between Europe, Asia and North America, mostly north of the Arctic Circle.',
    text: 'The Arctic is the smallest and shallowest ocean. Much of it is covered by floating sea ice, and snow can lie on the frozen ocean for about ten months of the year. Winters there bring weeks of continuous darkness.' }
];
