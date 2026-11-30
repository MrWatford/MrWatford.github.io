// Neon Metropolis — a night race through a glowing future city (Gold Cup).
// Layout: a long main avenue under sky-bridges and the monorail, a fast right-hander into Harbor Street,
// a flowing S through the market district, a sweeping climb onto the Skyline Bend, a glowing tunnel
// on the back straight, then a tight city-block chicane and a hairpin back onto the avenue.
// Points are [x, z, height] in metres (before `scale`); the track is a smooth loop through them.
export default {
  id: "neon",
  name: "Neon Metropolis",
  cup: "Gold Cup",
  blurb: "Race through a rain-soaked city at night: glowing barriers, sky-bridges, a light tunnel and a monorail overhead.",
  difficulty: 2,
  theme: "neon",
  scale: 1.3, hscale: 1.5,
  width: 20,
  runoff: [4, 4],
  bank: 5, maxBank: 0.12,
  start: [0, -40],
  points: [
    [0, -190, 0], [0, -60, 0], [0, 60, 0], [6, 140, 0], [40, 188, 0.5], [110, 200, 1.5], [176, 194, 2.5],
    [224, 160, 3.5], [234, 104, 4], [210, 52, 4], [216, -6, 3.5], [258, -46, 2.5], [296, -94, 1.5],
    [300, -170, 1], [266, -222, 0.5], [196, -236, 0], [140, -210, 0], [92, -238, 0], [50, -272, 0], [12, -250, 0],
  ],
  pads: [{ near: [0, 20], d: 0, len: 8 }, { near: [234, 110], d: 2, len: 7 }, { near: [300, -140], d: -2, len: 7 }],
  cells: [{ near: [0, 100], d: -6 }, { near: [0, 100], d: 0 }, { near: [0, 100], d: 6 }, { near: [216, 10], d: -4 }, { near: [216, 10], d: 4 }],
  sky: "night",
  env: {
    // dark city ground instead of grass, a flat city (no rolling hills), skyline instead of mountains
    terrain: { near: 0x16182a, far: 0x121424, dry: 0x181a2c, base: -0.6, flatten: true },
    mountains: false,
    lakes: false,
  },
};
