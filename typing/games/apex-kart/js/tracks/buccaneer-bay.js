// Buccaneer Bay — a sunny seaside race around a friendly harbour town (Bronze Cup).
// Layout: the start straight runs north along the harbour front (colourful village on the left, moored
// sailing ships on the right), sweeps right onto a long wooden pier across the harbour mouth, swings south
// along a palm beach beside the open sea, climbs the headland under a natural rock arch, dives through the
// glittering treasure cave, jumps the crest of Gull Hill and rolls back down past the village to the start.
// Points are [x, z, height] in metres (before `scale`); the track is a smooth loop through them.
// The sea, beaches and docks are shaped by the scenery file (js/themes/bay.js), not by `lakes`.
export default {
  id: "bay",
  name: "Buccaneer Bay",
  cup: "Bronze Cup",
  blurb: "Race along a sunny harbour: over the wooden pier, past the tall ships, under the rock arch and through the glittering treasure cave.",
  difficulty: 1,
  theme: "bay",
  scale: 1.4, hscale: 1.5,
  width: 22,
  runoff: [5, 5],
  bank: 6, maxBank: 0.13,
  start: [0, -40],
  points: [
    [0, -200, 1.5], [0, -60, 1.5], [0, 60, 1.5], [8, 140, 1.5], [40, 190, 1.2], [95, 212, 1.0], [160, 215, 1.0],
    [215, 200, 1.2], [255, 160, 1.5], [272, 100, 1.5], [268, 40, 1.5], [285, -20, 2.0], [300, -80, 4.0],
    [290, -140, 6.5], [255, -185, 7.5], [205, -215, 7.0], [150, -235, 5.5], [95, -255, 3.0], [45, -265, 1.8], [10, -240, 1.5],
  ],
  jumps: [{ near: [165, -229], len: 16, h: 2.0, drop: 1.4 }],
  pads: [{ near: [0, 0], d: 0, len: 8 }, { near: [270, 70], d: 2, len: 7 }, { near: [110, -250], d: -2, len: 7 }],
  cells: [{ near: [0, 110], d: -6 }, { near: [0, 110], d: 0 }, { near: [0, 110], d: 6 }, { near: [282, -10], d: -4 }, { near: [282, -10], d: 4 }],
  sky: "day",
  env: {
    // warm green land that sits above sea level (base 2 m); the theme digs the sea and paints the beaches
    terrain: { near: 0x64a444, far: 0x5a983e, dry: 0x8aa458, base: 2.2 },
    mountains: false,
    lakes: false,
  },
};
