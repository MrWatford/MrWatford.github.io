// Lost Oasis — a desert adventure circuit (Silver Cup).
// Layout: the start straight runs north down the paved market street of a little mud-brick town, with the
// turquoise oasis pool and its palm trees on the right, and passes under the Great Sun Arch. The road then
// sweeps left out into the open dunes and jumps over a big dune crest, swings south into a narrow canyon
// between tall sandstone mesas, dives through a hidden tunnel bored through a mesa, and comes home along
// the ruins of an old colonnade before an S-bend back into town.
// Points are [x, z, height] in metres (x/z are multiplied by `scale`, height by `hscale`).
export default {
  id: "oasis",
  name: "Lost Oasis",
  cup: "Silver Cup",
  blurb: "Race through a desert town, past a hidden oasis, over the dunes, down a sandstone canyon and through a secret tunnel in the mesa.",
  difficulty: 2,
  theme: "oasis",
  scale: 1.4, hscale: 1.5,
  width: 21,
  runoff: [5, 5],
  bank: 6, maxBank: 0.14,
  start: [0, -60],
  points: [
    [0, -200, 0], [0, -80, 0], [0, 40, 0], [10, 125, 1], [46, 188, 3], [104, 222, 5], [166, 226, 6.5],
    [214, 196, 6], [240, 140, 4], [246, 76, 2.5], [252, 12, 2], [262, -52, 2.5], [258, -118, 3],
    [228, -176, 3], [176, -212, 2], [118, -222, 1], [70, -206, 0.5], [36, -238, 0], [10, -244, 0],
  ],
  jumps: [{ near: [140, 228], len: 16, h: 2.0, drop: 1.4 }],
  pads: [{ near: [0, -10], d: 0, len: 8 }, { near: [248, 60], d: 2, len: 7 }, { near: [150, -220], d: -2, len: 7 }],
  cells: [{ near: [0, 80], d: -6 }, { near: [0, 80], d: 0 }, { near: [0, 80], d: 6 }, { near: [254, -10], d: -4 }, { near: [254, -10], d: 4 }],
  // the oasis pool, right of the start straight: [x, z, radius x, radius z, water level].
  // The theme draws the clear turquoise water itself (env.lakes: false).
  lakes: [[-78, -40, 40, 30, 0.2]],
  sky: "desert",
  env: {
    // warm sand ground (the theme repaints it with rippled sand); the theme builds its own red desert ranges
    terrain: { near: 0xe6c08a, far: 0xdcae72, dry: 0xd09a62, base: -0.6 },
    mountains: false,
    lakes: false,
  },
};
