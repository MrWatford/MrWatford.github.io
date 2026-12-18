// SECRET BONUS ROOMS for Worlds 1–3 (two per world, spec §5.2). Original rooms for Daredevil.
// Each is reached through an optional secret hatch in a main room (see `host`), and is never needed to finish the campaign.
// Logical room 1280 x 720, tile = 40.

const FRAME = (w = 1280) => [[0, 0, 40, 720], [w - 40, 0, 40, 720], [0, 0, w, 80]];
const floor = (x0, x1, top) => [x0, top, x1 - x0, 720 - top];
const pit = (x0, x1) => [[x0, 680, x1 - x0, 40]];
const pitSpikes = (x0, x1, id) => ({ type: 'spikes', id, x: x0, y: 660, w: x1 - x0 });
const exitAt = (x, top, extra = {}) => ({ type: 'exit', id: 'exit', x, y: top - 56, ...extra });
const spawnAt = (x, top) => ({ x, y: top - 24 });
const press = (id, x, w, floorTop, t = {}) => ({ type: 'piston', id, x, y: 130 - 330, w, h: 330, travel: floorTop - 130, rest: 1.6, down: 0.25, hold: 0.4, up: 0.5, ...t });
const base = (o) => ({ camera: 'fixed', width: 1280, height: 720, triggers: [], bonus: true, ...o });

export const BONUS_LEVELS = [
  base({
    id: 'b1-a', world: 1, num: 'A', name: 'Pocket Playground', difficulty: 2, host: 'w1-05',
    clue: 'In The Bounce, a dashed hatch sits on a ledge up and to the left of the spring.',
    spawn: spawnAt(120, 560),
    solids: [...FRAME(), floor(40, 360, 560), ...pit(360, 920), floor(920, 1240, 560)],
    entities: [pitSpikes(360, 920),
      { type: 'oneway', x: 80, y: 260, w: 180 },
      { type: 'plate', id: 'pad', x: 120, y: 252, w: 40 },
      { type: 'spring', id: 'spring', x: 280, y: 546, w: 40, power: 1200 },
      { type: 'fold', id: 'bridge', x: 360, y: 560, segW: 40, count: 14, interval: 0.06, folded: true },
      exitAt(1120, 560)],
    triggers: [{ id: 'build', when: { type: 'press', id: 'pad' }, do: [{ t: 'bridge', a: 'unfold' }] }],
    hints: ['The bridge is folded up. Its pad is on the shelf above the spring.', 'Bounce, drift left onto the shelf, press the pad, then bounce again and hold right.'],
    solution: 'Spring up and drift left onto the jump-through shelf, press its pad (the bridge unfolds), walk off and bounce across.',
  }),
  base({
    id: 'b1-b', world: 1, num: 'B', name: 'Tiny Triumph', difficulty: 2, host: 'w1-01',
    clue: 'In Hello, Jump, two small steps behind the start lead up to a dashed hatch.',
    spawn: spawnAt(120, 560),
    solids: [...FRAME(), floor(40, 300, 560), ...pit(300, 1030), floor(1030, 1240, 500),
      [350, 500, 120, 220], [520, 440, 120, 280], [690, 380, 120, 340], [860, 440, 120, 280]],
    entities: [pitSpikes(300, 350), pitSpikes(470, 520), pitSpikes(640, 690), pitSpikes(810, 860), pitSpikes(980, 1030), exitAt(1190, 500)],
    hints: ['Four pillars: up, up, top, down, then the far ledge.', 'Take every hop from near the edge and do not rush the way down.'],
    solution: 'Hop the four pillars, rising then falling, then hop to the far ledge and the gate.',
  }),
  base({
    id: 'b2-a', world: 2, num: 'A', name: 'The Honest Room', difficulty: 1, host: 'w2-01',
    clue: 'In The Other Way, the first arrow was right after all: two stones over the pit lead to a hatch.',
    spawn: spawnAt(120, 560),
    solids: [...FRAME(), floor(40, 560, 560), ...pit(560, 1000), floor(1000, 1240, 560)],
    entities: [pitSpikes(560, 1000),
      { type: 'sign', x: 240, y: 500, kind: 'check' }, { type: 'sign', x: 460, y: 500, kind: 'arrow', dir: 'right' },
      { type: 'mover', id: 'cart', x: 560, y: 560, w: 160, path: [[560, 560], [840, 560]], mode: 'auto', speed: 110, endWait: 1.5 },
      { type: 'sign', x: 1060, y: 500, kind: 'check' },
      exitAt(1140, 560)],
    hints: ['Nothing in here is a trick. Really.', 'Step onto the cart while it is beside you, ride it across, step off.'],
    solution: 'Every sign tells the truth: board the cart, ride it over the pit, walk to the gate.',
  }),
  base({
    id: 'b2-b', world: 2, num: 'B', name: 'Two Exits', difficulty: 2, host: 'w2-10',
    clue: 'In Moving Target, a tall block by the start hides a hatch on its top.',
    spawn: spawnAt(600, 560),
    solids: [...FRAME(), floor(40, 760, 560), ...pit(760, 1140), [1140, 420, 100, 300]],
    entities: [pitSpikes(760, 1140),
      { type: 'exit', id: 'fake', x: 80, y: 504, decoy: true },
      { type: 'sign', id: 'sign', x: 400, y: 500, kind: 'arrow', dir: 'left', flip: { dir: 'right' } },
      { type: 'oneway', x: 810, y: 490, w: 120 }, { type: 'oneway', x: 980, y: 420, w: 120 },
      exitAt(1190, 420)],
    triggers: [{ id: 'told', when: { type: 'event', name: 'decoy:fake' }, do: [{ t: 'sign', a: 'flip' }] }],
    hints: ['One gate stands on a little prop foot. The other is on the far right.', 'Use the two thin ledges over the pit to reach the gate on the right.'],
    solution: 'The near gate is cardboard. Hop the two jump-through ledges over the pit to the real gate on the right.',
  }),
  base({
    id: 'b3-a', world: 3, num: 'A', name: 'Spare Parts', difficulty: 2, host: 'w3-10',
    clue: 'In Break Room, ride the lift to the top and look left: a ledge with a hatch.',
    spawn: spawnAt(120, 560),
    solids: [...FRAME(), floor(40, 1240, 560), [880, 80, 20, 280]],
    entities: [
      { type: 'crate', id: 'box', x: 220, y: 500, w: 60, h: 60 },
      { type: 'conveyor', x: 360, y: 560, w: 200, speed: 120 },
      { type: 'plate', id: 'pad', x: 600, y: 552, w: 40 },
      { type: 'gate', id: 'door', x: 880, y: 360, w: 20, h: 200 },
      press('p', 1000, 80, 560, { rest: 1.4 }),
      exitAt(1176, 560)],
    triggers: [
      { id: 'open', when: { type: 'press', id: 'pad' }, rearm: true, do: [{ t: 'door', a: 'open' }] },
      { id: 'shut', when: { type: 'event', name: 'release:pad' }, rearm: true, do: [{ t: 'door', a: 'close' }] },
    ],
    hints: ['Push the crate onto the belt and let the belt do the rest.', 'The crate holds the door open. Then wait for the press to lift.'],
    solution: 'Push the crate onto the belt; it rides onto the pad and holds the door open. Jump the crate, pass the press after it lifts.',
  }),
  base({
    id: 'b3-b', world: 3, num: 'B', name: 'Midnight Shift', difficulty: 2, host: 'w3-02',
    clue: 'In Stamping Station, two steps behind the start climb to a hatch.',
    spawn: spawnAt(100, 560),
    solids: [...FRAME(), floor(40, 1240, 560)],
    entities: [
      press('p1', 260, 80, 560, { rest: 2.4, down: 0.4, hold: 0.6, up: 0.8, phase: 0 }),
      press('p2', 440, 80, 560, { rest: 2.4, down: 0.4, hold: 0.6, up: 0.8, phase: 1.05 }),
      press('p3', 620, 80, 560, { rest: 2.4, down: 0.4, hold: 0.6, up: 0.8, phase: 2.1 }),
      press('p4', 800, 80, 560, { rest: 2.4, down: 0.4, hold: 0.6, up: 0.8, phase: 3.15 }),
      press('p5', 980, 80, 560, { rest: 2.4, down: 0.4, hold: 0.6, up: 0.8, phase: 0.4 }),
      exitAt(1160, 560)],
    hints: ['Slow and steady. Every press flashes before it drops.', 'Stop in each gap and go just after the next press lifts.'],
    solution: 'Five slow presses: wait in each gap and walk under the next one just after it rises.',
  }),
];

// Secret hatches added to the host rooms. Kept here so the main room files stay readable;
// levels/index.js merges them in. extraSolids are small optional steps/ledges near each hatch.
export const SECRET_HOOKS = {
  'w1-05': { entities: [{ type: 'oneway', x: 360, y: 260, w: 120 }, { type: 'secret', id: 'hatch', bonus: 'b1-a', x: 396, y: 224 }] },
  'w1-01': { solids: [[40, 460, 40, 100], [80, 510, 40, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b1-b', x: 46, y: 424 }] },
  'w2-01': { entities: [{ type: 'oneway', x: 960, y: 500, w: 60 }, { type: 'oneway', x: 1100, y: 440, w: 140 }, { type: 'secret', id: 'hatch', bonus: 'b2-a', x: 1190, y: 404 }] },
  'w2-10': { solids: [[40, 480, 40, 80]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b2-b', x: 46, y: 444 }] },
  'w3-10': { solids: [[240, 240, 140, 20]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b3-a', x: 270, y: 204 }] },
  'w3-02': { solids: [[40, 460, 40, 100], [80, 510, 30, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b3-b', x: 46, y: 424 }] },
};
