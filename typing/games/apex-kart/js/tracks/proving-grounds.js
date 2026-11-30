// Proving Grounds — the handling test track (Free Drive). It has every kind of driving situation:
// straights, wide and tight corners, banked turns, hills, two jumps, grass, walls and boost pads.
export default {
  id: "proving",
  name: "Proving Grounds",
  blurb: "The test track. Practice drifting, jumps and boost pads with no pressure.",
  difficulty: 1,
  theme: "proving",
  scale: 1.15,
  width: 20,
  runoff: [9, 9],
  bank: 8, maxBank: 0.2,
  start: [0, 0],
  points: [
    [0, -120, 0], [0, 60, 0], [20, 130, 3], [80, 150, 7], [120, 120, 8], [118, 70, 6], [90, 40, 3],
    [100, 0, 1], [150, -10, 4], [200, 30, 9], [250, 10, 6], [262, -60, 2], [230, -110, 0], [160, -130, 0],
    [110, -170, 0], [60, -200, 0], [20, -180, 0],
  ],
  widths: [{ near: [118, 90], len: 70, width: 15 }],
  jumps: [{ near: [0, 20], len: 14, h: 1.6 }, { near: [175, 15], len: 18, h: 2.4, drop: 1.6 }],
  pads: [{ near: [0, -60], len: 8 }, { near: [230, -110], d: 4, len: 7 }, { near: [160, -130], d: -3, len: 7 }],
  cells: [{ near: [0, -20], d: -5 }, { near: [0, -20], d: 5 }, { near: [250, 10], d: 0 }],
  sky: "day",
};
