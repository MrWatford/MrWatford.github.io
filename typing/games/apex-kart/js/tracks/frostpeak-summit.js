// Frostpeak Summit — a snowy mountain circuit on a crisp winter morning (Silver Cup).
// Layout: the start straight runs north through a cozy alpine village (chalets, a chapel, the big village
// pine) and under the ski lift. Turn 1 sweeps right and the road climbs the mountainside, then dives into
// the glowing ice tunnel bored through a glacier. Out of the tunnel comes the cliffside road: rock wall on
// the left, a big drop on the right. A hairpin turns the road west for the long downhill run past the
// frozen lake, with a jump over a snow ramp near the bottom, then back into the village.
// Points are [x, z, height] in metres (x/z are multiplied by `scale`, height by `hscale`).
export default {
  id: "frost",
  name: "Frostpeak Summit",
  cup: "Silver Cup",
  blurb: "Race through a snowy mountain village, a glowing ice tunnel and a cliffside road, then fly down the long hill past the frozen lake.",
  difficulty: 2,
  theme: "frost",
  scale: 1.42, hscale: 1.7,
  width: 22,
  runoff: [5, 5],
  bank: 6, maxBank: 0.14,
  start: [0, -40],
  points: [
    [0, -200, 0], [0, -60, 0], [0, 60, 0.3], [12, 140, 1.5], [50, 196, 3.5], [110, 222, 6.5], [175, 214, 9.5],
    [225, 178, 12.5], [252, 120, 15], [254, 50, 17], [266, -10, 18.5], [300, -58, 19], [318, -120, 18.5],
    [300, -182, 16.5], [250, -216, 13], [185, -228, 9], [125, -214, 5.5], [70, -236, 2.5], [25, -240, 0.6],
  ],
  jumps: [{ near: [150, -222], len: 16, h: 2.0, drop: 1.4 }],
  pads: [{ near: [0, 10], d: 0, len: 8 }, { near: [254, 70], d: 0, len: 7 }, { near: [215, -224], d: 2, len: 7 }],
  cells: [{ near: [0, 110], d: -6 }, { near: [0, 110], d: 0 }, { near: [0, 110], d: 6 }, { near: [290, -45], d: -4 }, { near: [290, -45], d: 4 }],
  // The frozen lake inside the loop, at the foot of the cliff road: [x, z, radius x, radius z, ice level].
  // The theme draws the ice itself (env.lakes: false); the ground digs a shallow bowl for it.
  lakes: [[220, -102, 54, 42, 2.2]],
  sky: "day",
  env: {
    // snowy ground (the theme repaints it with its own snow + rock material)
    terrain: { near: 0xf4f8ff, far: 0xe8f0fa, dry: 0xdfe8f4, base: 8 },
    mountains: false,
    lakes: false,
  },
};
