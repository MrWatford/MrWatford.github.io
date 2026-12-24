// Cards for the five U.S. Explorer games (used on the map page and in each game's "more games" row).
export const GAMES = [
  { id: 'state-finder', award: 'usa.state-finder', title: 'State Finder', blurb: 'A state is named. Find it on a blank map.',
    art: '<circle cx="150" cy="60" r="34" fill="none" stroke="#e9c46f" stroke-width="2"/><circle cx="150" cy="60" r="18" fill="none" stroke="#e9c46f" stroke-opacity=".6"/><circle cx="150" cy="60" r="4" fill="#f6dc9a"/><path d="M40 90l30-40 30 22 25-30 30 18 40-25 40 35v20H40z" fill="#3c6b4a" opacity=".7"/>' },
  { id: 'capital-match', award: 'usa.capital-match', title: 'Capital Match', blurb: 'Pair each state with its capital city.',
    art: '<path d="M110 92h80M118 86h64M124 86V58M140 86V58M160 86V58M176 86V58M114 58h72M150 30l38 24H112z" fill="none" stroke="#e9c46f" stroke-width="2.4" stroke-linecap="round"/><circle cx="150" cy="22" r="4" fill="#f6dc9a"/>' },
  { id: 'flag-detective', award: 'usa.flag-detective', title: 'Flag Detective', blurb: 'Study a state flag and name its state.',
    art: '<path d="M115 100V22" stroke="#e9c46f" stroke-width="3"/><path d="M116 24c20-8 40 8 64 0v44c-24 8-44-8-64 0z" fill="#a6434a" stroke="#f6dc9a"/><circle cx="148" cy="46" r="10" fill="none" stroke="#f6dc9a" stroke-width="2"/><path d="M155 53l10 10" stroke="#f6dc9a" stroke-width="3"/>' },
  { id: 'build-the-map', award: 'usa.build-the-map', title: 'Build the Map', blurb: 'Drag or tap each state into its outline. Beat the clock!',
    art: '<rect x="70" y="26" width="70" height="60" rx="4" fill="none" stroke="#e9c46f" stroke-dasharray="5 4"/><path d="M168 40h44v36h-44z" fill="#5fa279" stroke="#f6dc9a"/><path d="M150 58h12m-6-6l6 6-6 6" stroke="#f6dc9a" stroke-width="2.4" fill="none"/>' },
  { id: 'park-ranger', award: 'usa.park-ranger', title: 'Park Ranger', blurb: 'Find 61 national parks by state, or place them on the map.',
    art: '<path d="M60 100l45-62 22 30 18-22 55 54z" fill="#3c6b4a" stroke="#e9c46f"/><path d="M100 46l5-8 6 9" fill="none" stroke="#fff" stroke-width="2"/><path d="M210 100l-14-30-14 30zm-14-48l-12 26h24z" fill="#2f5a3e" stroke="#7fd8a0"/>' }
];

export function cardHTML(g, href, earned) {
  return `<a class="ux-card" href="${href}"><svg class="art" viewBox="0 0 300 120" aria-hidden="true">
    <defs><radialGradient id="gl-${g.id}" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#235743"/><stop offset="1" stop-color="#0b1c15"/></radialGradient></defs>
    <rect width="300" height="120" fill="url(#gl-${g.id})"/>${g.art}</svg>
    <div class="tx"><h3>${g.title}</h3><p>${g.blurb}</p></div>${earned ? '<span class="stamp">Stamp earned ✓</span>' : ''}</a>`;
}
