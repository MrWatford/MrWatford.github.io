// Apex Speedway — the championship stadium (first track, the quality benchmark).
// Layout: long main straight past the grandstands, a wide banked Turn 1, a sweeping back section,
// an S-bend up a gentle hill, a jump over the "Apex Hill", and a banked final hairpin onto the straight.
// Points are [x, z, height] in metres; the track is a smooth loop through them.
export default {
  id: "speedway",
  name: "Apex Speedway",
  cup: "Bronze Cup",
  blurb: "The home of the Apex Championship. Wide, banked corners, a roaring crowd, and a big jump over Apex Hill.",
  difficulty: 1,
  theme: "speedway",
  scale: 1.38, hscale: 1.6,
  width: 22,
  runoff: [6, 6],
  bank: 7, maxBank: 0.17,
  start: [0, -40],
  points: [
    [0, -200, 0], [0, -60, 0], [0, 80, 0], [12, 175, 0.5], [62, 232, 1.5], [132, 238, 2.5],
    [184, 196, 3.5], [196, 126, 4.5], [168, 66, 5.5], [122, 34, 7], [128, -22, 10], [176, -70, 9],
    [204, -150, 4], [180, -236, 1.5], [112, -292, 0.5], [44, -296, 0], [8, -258, 0],
  ],
  jumps: [{ near: [192, -112], len: 16, h: 2.1, drop: 1.4 }],
  pads: [{ near: [0, 40], d: 0, len: 8 }, { near: [196, 100], d: 3, len: 7 }, { near: [80, -296], d: -2, len: 7 }],
  cells: [{ near: [0, 110], d: -6 }, { near: [0, 110], d: 0 }, { near: [0, 110], d: 6 }, { near: [128, -15], d: -4 }, { near: [128, -15], d: 4 }],
  lakes: [[92, -128, 34, 62, 0.2]],
  sky: "day",
};
