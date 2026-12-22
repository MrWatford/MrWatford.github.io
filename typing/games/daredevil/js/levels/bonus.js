// SECRET BONUS ROOMS for Worlds 1–3 (two per world, spec §5.2). Original rooms for Daredevil.
// Each is reached through an optional secret hatch in a main room (see `host`), and is never needed to finish the campaign.
// Same design rule as the campaign: nothing announces a trap. The one exception is The Honest Room, where nothing is a trick at all.
import { room } from './kit.js';
const r = (world, L, name, diff, host, clue, build, hints, solution, extra = {}) => room(world, `b${world}-${L.toLowerCase()}`, L, name, diff, build, hints, solution, { bonus: true, host, clue, ...extra });

export const BONUS_LEVELS = [
  r(1, 'A', 'Pocket Playground', 3, 'w1-05', 'In The Bounce, a dashed hatch sits on a ledge up and to the left of the spring.', k => {
    k.start(120); k.floor(40, 360); k.pit(360, 920); k.floor(920, 1240); k.exit(1140);
    k.oneway(80, 260, 180); k.plate('pad', 120, 260); k.spring(280, 40);
    k.ent({ type: 'fold', id: 'bridge', x: 360, y: 560, segW: 40, count: 14, interval: 0.06, folded: true });
    k.on({ press: 'pad', id: 'build', honest: true }, { t: 'bridge', a: 'unfold' });
    k.pop(180, 258, { press: 'pad' }, { top: 260, d: 0.2 });
    k.on(480, { t: 'bridge', a: 'fold', p: { i: [4, 5] } });
    k.on({ land: [590, 760], y: [400, 600] }, { t: 'bridge', a: 'fold', p: { i: [9, 10] } });
    k.pop(920, 975, { x: 850, y: [300, 600] });
    k.drop(1050, 1136, { land: [970, 1100] }, { d: 0.05 });
  }, ['The bridge is folded up. Its pad is on the shelf above the spring.', 'Hop off the shelf over its spikes. The bridge drops pieces ahead of you.'],
  'Spring up to the shelf, press its pad, hop the spikes back down, then jump two holes in the bridge, the landing spikes and the last drop.', { route: [[291, 536], [291, 380], [140, 228], [340, 536]] }),

  r(1, 'B', 'Tiny Triumph', 3, 'w1-01', 'In Hello, Jump, two small steps behind the start lead up to a dashed hatch.', k => {
    k.start(120); k.floor(40, 300); k.pit(300, 1030); k.floor(1030, 1240, 500); k.exit(1190, 500);
    k.box(350, 500, 120, 180); k.box(520, 440, 120, 240); k.box(690, 380, 120, 300); k.box(860, 440, 120, 240);
    k.pop(520, 565, { x: 460, y: [300, 500] }, { top: 440 });
    k.pop(766, 810, { x: 640, y: [250, 440] }, { top: 380 });
    k.pop(860, 898, { x: 780, y: [200, 440] }, { top: 440 });
    k.drop(1090, 1180, 1050, { top: 500 });
  }, ['Four pillars, and each one has a sharp half.', 'Far side, near side, far side. Then the last ledge drops.'],
  'Hop the four pillars landing on the safe half of each, then leap the falling ledge to the gate.'),

  r(2, 'A', 'The Honest Room', 1, 'w2-01', 'In The Other Way, the first arrow was right after all: two stones over the pit lead to a hatch.', k => {
    k.start(120); k.floor(40, 560); k.pit(560, 1000); k.floor(1000, 1240); k.exit(1140);
    k.ent({ type: 'sign', x: 240, y: 500, kind: 'check' }); k.ent({ type: 'sign', x: 460, y: 500, kind: 'arrow', dir: 'right' });
    k.ent({ type: 'mover', id: 'cart', x: 560, y: 560, w: 160, path: [[560, 560], [840, 560]], mode: 'auto', speed: 110, endWait: 1.5 });
    k.ent({ type: 'sign', x: 1060, y: 500, kind: 'check' });
  }, ['Nothing in here is a trick. Really.', 'Step onto the cart while it is beside you, ride it across, step off.'],
  'Every sign tells the truth: board the cart, ride it over the pit, walk to the gate.', { route: [[500, 536], [500, 536, '@t', 0, 6.6], [640, 536], [900, 536, 'cart', 'f', 0.95]] }),

  r(2, 'B', 'Two Exits', 3, 'w2-10', 'In Moving Target, a tall block by the start hides a hatch on its top.', k => {
    k.start(600); k.floor(40, 760); k.pit(760, 1140); k.box(1140, 420, 100, 300); k.exit(1192, 420);
    k.fake(80, 560, { id: 'fake' });
    k.ent({ type: 'sign', id: 'sign', x: 400, y: 500, kind: 'arrow', dir: 'left', flip: { dir: 'right' } });
    k.on({ ev: 'decoy:fake', id: 'told', honest: true }, { t: 'sign', a: 'flip' });
    k.oneway(810, 490, 120); k.oneway(980, 420, 120);
    k.pop(240, 320, { x: 350, dir: -1 }); k.drop(660, 725, { x: 640, dir: 1 }, { d: 0.02 });
    k.pop(810, 855, { x: 745, y: [300, 560] }, { top: 490 });
    k.pop(1050, 1100, { x: 930, y: [250, 490] }, { top: 420 });
    k.pop(1140, 1185, { x: 1030, y: [200, 420] }, { top: 420 });
  }, ['One gate folds. The other is on the far right.', 'Land on the far half, then the near half, then jump long.'],
  'Skip the near gate. Leap the drop, land on the safe half of both ledges and jump past the last spikes to the gate.'),

  r(3, 'A', 'Spare Parts', 3, 'w3-10', 'In Break Room, ride the lift to the top and look left: a ledge with a hatch.', k => {
    k.start(120); k.floor(40, 360); k.box(360, 580, 200, 140); k.floor(560, 1240); k.box(880, 80, 20, 280); k.exit(1184);
    k.ent({ type: 'crate', id: 'box', x: 220, y: 500, w: 60, h: 60 });
    k.belt('belt', 360, 200, 120); k.plate('pad', 600);
    k.ent({ type: 'gate', id: 'door', x: 880, y: 360, w: 20, h: 200 });
    k.press('p', 990, 80, { rest: 1.1 });
    k.on({ press: 'pad', id: 'open', rearm: true, honest: true }, { t: 'door', a: 'open' });
    k.on({ ev: 'release:pad', id: 'shut', rearm: true, honest: true }, { t: 'door', a: 'close' });
    k.on({ press: 'pad' }, { t: 'belt', a: 'set', p: { speed: -220 }, d: 0.6 });
    k.pop(690, 760, 640, { d: 0.2 });
    k.drop(800, 870, { land: [762, 860] }, { d: 0.1, back: 0.6 });
    k.pop(905, 960, 885, { d: 0.05, off: 0.8 });
    k.drop(1085, 1178, 1074);
  }, ['Push the crate onto the belt and let the belt do the rest.', 'The belt turns on you once the crate lands. Nothing past the pad is safe to stand on.'],
  'Push the crate onto the belt; it rides onto the pad and holds the door. Jump the crate, spikes and hole, pass the press and leap to the gate.', { route: [[344, 536, 'box', 'x', 358], [344, 536, 'box', 'x', 541]] }),

  r(3, 'B', 'Midnight Shift', 4, 'w3-02', 'In Stamping Station, two steps behind the start climb to a hatch.', k => {
    k.start(100); k.floor(40, 1240); k.exit(1184);
    const slow = { rest: 1.6, down: 0.25, hold: 0.4, up: 0.5 };
    k.press('p1', 260, 80, { ...slow, phase: 0 }); k.press('p2', 460, 80, { ...slow, phase: 1.05 }); k.press('p3', 660, 80, { ...slow, phase: 2.1 }); k.press('p4', 860, 80, { ...slow, phase: 0.4 });
    k.drop(355, 435, 330, { back: 0.7 });
    k.pop(560, 620, { x: 535 }, { off: 0.9 });
    k.on(560, { t: 'p3', a: 'boost', p: { mult: 2.2, time: 3 } });
    k.roll(44, 520, 330, 750);
    k.drop(960, 1050, 935);
    k.pop(1060, 1110, 935, { d: 0.3, off: 0.8 });
    k.drop(1120, 1180, { x: 1112 });
  }, ['Four slow presses. The gaps between them are the problem.', 'Leap from under each press as it lifts. The third one speeds up.'],
  'Time each press, leaping the hole, spikes and roller between them, then clear the last hole, spikes and drop.'),
];

// Secret hatches added to the host rooms. Kept here so the main room files stay readable;
// levels/index.js merges them in. extraSolids are small optional steps/ledges near each hatch.
export const SECRET_HOOKS = {
  'w1-05': { entities: [{ type: 'oneway', x: 360, y: 260, w: 120 }, { type: 'secret', id: 'hatch', bonus: 'b1-a', x: 396, y: 224 }], route: [[525, 536], [525, 400], [450, 240]] },
  'w1-01': { solids: [[40, 460, 40, 100], [80, 510, 40, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b1-b', x: 46, y: 424 }] },
  'w2-01': { entities: [{ type: 'oneway', x: 960, y: 500, w: 60 }, { type: 'oneway', x: 1100, y: 440, w: 140 }, { type: 'secret', id: 'hatch', bonus: 'b2-a', x: 1190, y: 404 }] },
  'w2-10': { solids: [[40, 480, 40, 80]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b2-b', x: 46, y: 444 }] },
  'w3-10': { solids: [[240, 240, 140, 20]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b3-a', x: 270, y: 204 }], route: [[500, 536, 'lift', 'dir', 1], [500, 340], [480, 216]] },
  'w3-02': { solids: [[40, 460, 40, 100], [80, 510, 30, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b3-b', x: 46, y: 424 }] },
};
