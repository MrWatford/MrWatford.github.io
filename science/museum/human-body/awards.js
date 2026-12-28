/* Body Explorer: passport awards. Plain script. Load after /js/explorer/registry.js.
 * The passport page loads this file too, so the stamps are listed there. */
(function () {
  'use strict';
  var P = 'science/museum/human-body/index.html';
  var LUNGS = 'M12 3v8 M12 11l-3 3 M12 11l3 3 M9 7c-4 1-6 6-6 11 0 3 6 3 6-1z M15 7c4 1 6 6 6 11 0 3-6 3-6-1z', BONE = 'M7 7a2.2 2.2 0 1 0-3 3 2.2 2.2 0 1 0 3 3l0 0 10-6a2.2 2.2 0 1 0 3-3 2.200 2.200 0 1 0-3-1.500z', CELL = 'M12 5a8 7 0 1 0 0 14a8 7 0 1 0 0-14z M12 9.500a3.500 2.500 0 1 0 0 5a3.500 2.500 0 1 0 0-5z', SUB = 'M4 14c0-3 4-4 8-4s8 1 8 4-4 4-8 4-8-1-8-4z M10 10V7h4v3 M4 14l-2-2v4z M9 14h.1 M13 14h.1';
  var R = window.ExplorerRegistry; if (!R) return; Object.assign(R.ICONS, { bxbone: BONE, bxcell: CELL, bxsub: SUB, bxlungs: LUNGS });
  R.register([
    { id: 'body.explorer', dept: 'body', kind: 'stamp', title: 'Body Explorer', place: 'Body Explorer', icon: 'magnifier', shape: 'circle', how: 'Look closely at 10 different body parts.', href: P },
    { id: 'body.part-finder', dept: 'body', kind: 'stamp', title: 'Part Finder', place: 'Body Explorer', icon: 'bxbone', shape: 'hex', how: 'Find 6 of 8 body parts without the names showing.', href: P + '#finder' },
    { id: 'body.heart', dept: 'body', kind: 'stamp', title: 'Inside the Heart', place: 'Body Explorer', icon: 'heart', shape: 'shield', how: 'Open the heart and find all four chambers.', href: P + '#heart' },
    { id: 'body.ride', dept: 'body', kind: 'stamp', title: 'Bloodstream Ride', place: 'Body Explorer', icon: 'bxsub', shape: 'oval', how: 'Ride through the bloodstream and answer two questions.', href: P + '#ride' },
    { id: 'body.systems', dept: 'body', kind: 'badge', title: 'Ten Systems', place: 'Body Explorer', icon: 'bxbone', shape: 'octagon', how: 'Explore all ten body systems.', href: P },
    { id: 'body.route', dept: 'body', kind: 'badge', title: 'Blood Route', place: 'Body Explorer', icon: 'bxcell', shape: 'octagon', how: 'Guide a red blood cell all the way around the body.', href: P + '#route' }
  ]);
})();
