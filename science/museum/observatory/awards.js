/* The Observatory: passport awards. Plain script. Load after /js/explorer/registry.js.
 * The passport page loads this file too, so the stamps are listed there. */
(function () {
  'use strict';
  var P = 'science/museum/observatory/index.html';
  window.ExplorerRegistry && window.ExplorerRegistry.register([
    { id: 'observatory.north-star', dept: 'observatory', kind: 'stamp', title: 'North Star Traveler', place: 'The Observatory', icon: 'compass', shape: 'circle',
      how: 'Measure the North Star from three different places, then explain what changed.', href: P + '#sky' },
    { id: 'observatory.telescope', dept: 'observatory', kind: 'stamp', title: 'Telescope Operator', place: 'The Observatory', icon: 'telescope', shape: 'hex',
      how: 'Aim and focus the telescope on the Moon and Saturn, then answer a question about each view.', href: P + '#telescope' },
    { id: 'observatory.constellation.orion', dept: 'observatory', kind: 'stamp', title: 'Orion', place: 'Constellation Lab', icon: 'star', shape: 'shield',
      art: '<g fill="none" stroke="#5b3c8f" stroke-width="2.5"><path d="M72 56l54 8-12 40-14 5-14 5zM86 114l-8 38 48-8-12-40"/></g><g fill="#5b3c8f"><circle cx="72" cy="56" r="6"/><circle cx="126" cy="64" r="5"/><circle cx="114" cy="104" r="4.5"/><circle cx="100" cy="109" r="4.5"/><circle cx="86" cy="114" r="4.5"/><circle cx="78" cy="152" r="4.5"/><circle cx="126" cy="144" r="6"/></g>',
      how: 'Find Orion in the winter sky, connect its stars, and find its orange star.', href: P + '#orion' },
    { id: 'observatory.moon-phases', dept: 'observatory', kind: 'stamp', title: 'Moon Phases', place: 'Moon Lab', icon: 'globe', shape: 'circle',
      art: '<g fill="#5b3c8f"><path d="M52 78a20 20 0 0 1 0 40a26 26 0 0 0 0-40z"/><path d="M100 78a20 20 0 0 1 0 40z"/><circle cx="148" cy="98" r="20"/></g><g fill="none" stroke="#5b3c8f" stroke-width="2"><circle cx="52" cy="98" r="20"/><circle cx="100" cy="98" r="20"/></g>',
      how: 'Move the Moon to make five phases, then explain why phases happen.', href: P + '#moon' }
  ]);
})();
