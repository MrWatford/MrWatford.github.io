// Inferno Crater — a race inside a live volcano's crater (Gold Cup, hardest).
// Layout: the start straight points straight at the erupting volcano. Turn 1 sweeps right and climbs the
// crater wall to a cliff-top run high above a lava lake (lava falls pour down beside you), then the road
// dives into a lava-lit tunnel through a rock spur. Out of the tunnel it plunges downhill to a big jump
// over a lava river, swings through a hairpin, crosses the arched stone bridge over the molten river,
// and S-bends back onto the start straight.
// Points are [x, z, height] in metres (x/z are multiplied by `scale`, height by `hscale`).
export default {
  id: "inferno",
  name: "Inferno Crater",
  cup: "Gold Cup",
  blurb: "Race through a live volcano: cliff-top runs above lava lakes, a fiery tunnel, a jump over a lava river and a stone bridge across the flow.",
  difficulty: 3,
  theme: "inferno",
  scale: 1.4, hscale: 2,
  width: 20,
  runoff: [4, 4],
  bank: 8, maxBank: 0.18,
  start: [0, 70],
  points: [
    [0, 170, 3], [0, 40, 3], [0, -70, 4], [14, -160, 7], [66, -214, 10], [145, -228, 13],
    [218, -204, 15.5], [262, -146, 17], [276, -72, 16.5], [266, 2, 14], [244, 66, 9.5],
    [240, 130, 6], [218, 196, 5], [160, 222, 5.5], [106, 196, 6], [62, 222, 5], [26, 252, 4],
    [4, 220, 3.5],
  ],
  jumps: [{ near: [252, 40], len: 20, h: 3.2, drop: 2.4 }],
  pads: [{ near: [0, -20], d: 0, len: 8 }, { near: [272, -100], d: 0, len: 7 }, { near: [190, 214], d: 0, len: 7 }],
  cells: [{ near: [0, 110], d: -5 }, { near: [0, 110], d: 0 }, { near: [0, 110], d: 5 }, { near: [180, -224], d: -4 }, { near: [180, -224], d: 4 }],
  sky: "volcano",
  env: {
    // The theme hides the shared ground and builds its own crater floor, so these only matter as a fallback.
    terrain: { near: 0x2a2220, far: 0x1e1816, dry: 0x3a2a22, base: -0.6 },
    mountains: false,
    lakes: false,
  },
};
