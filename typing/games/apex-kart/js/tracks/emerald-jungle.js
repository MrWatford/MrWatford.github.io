// Emerald Jungle — a packed-dirt rally road through a tropical rainforest (Bronze Cup).
// Layout: the start straight runs north under a huge ancient stone arch, sweeps right and climbs through
// the jungle, crosses a deep river gorge on a long wooden bridge (waterfalls on the left), dips, climbs
// "Parrot Hill" to a jump over the crest, then winds back down through an S-bend to the start.
// Points are [x, z, height] in metres (before `scale`); the track is a smooth loop through them.
export default {
  id: "jungle",
  name: "Emerald Jungle",
  cup: "Bronze Cup",
  blurb: "Race on packed dirt through the rainforest: under the ancient stone arch, over the river gorge bridge, and past the great waterfalls.",
  difficulty: 1,
  theme: "jungle",
  scale: 1.45, hscale: 1.5,
  width: 22,
  runoff: [5, 5],
  bank: 6, maxBank: 0.14,
  start: [0, -40],
  points: [
    [0, -200, 0], [0, -60, 0], [0, 60, 0.5], [10, 140, 2], [45, 200, 4], [100, 228, 6], [160, 225, 7.5],
    [205, 190, 8], [228, 135, 7], [226, 70, 6], [240, 15, 4], [285, -25, 5], [315, -85, 8], [305, -150, 7],
    [265, -195, 4], [205, -205, 2], [160, -180, 1.5], [115, -215, 1], [65, -250, 0], [22, -245, 0],
  ],
  jumps: [{ near: [313, -112], len: 16, h: 2.0, drop: 1.4 }],
  pads: [{ near: [0, 0], d: 0, len: 8 }, { near: [238, 25], d: 2, len: 7 }, { near: [210, -205], d: -2, len: 7 }],
  cells: [{ near: [0, 110], d: -6 }, { near: [0, 110], d: 0 }, { near: [0, 110], d: 6 }, { near: [300, -50], d: -4 }, { near: [300, -50], d: 4 }],
  // The river: a chain of ovals that dig a gorge from the waterfall pool (east) to a lagoon inside the loop.
  // [x, z, radius x, radius z, water level]. The theme draws the moving water itself (env.lakes: false).
  lakes: [[440, 150, 36, 28, 0.3], [375, 135, 40, 18, 0.3], [315, 118, 38, 18, 0.3], [255, 106, 36, 22, 0.3], [200, 98, 36, 20, 0.3], [140, 85, 48, 34, 0.3]],
  sky: "day",
  env: {
    terrain: { near: 0x3f8f24, far: 0x2f7a22, dry: 0x5a8a2a, base: -0.6 },
    mountains: false,
    lakes: false,
  },
};
