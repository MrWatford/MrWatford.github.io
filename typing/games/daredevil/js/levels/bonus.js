// SECRET BONUS ROOMS for Worlds 1–5 (two per world, spec §5.2). Original rooms for Daredevil.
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

  r(4, 'A', 'Snowglobe', 4, 'w4-04', 'In Falling Frost, two steps behind the start climb to a hatch.', k => {
    k.start(560); k.ice(40, 1240); k.box(500, 480, 20, 80); k.exit(452);
    k.ent({ type: 'ice', x: 440, y: 240, w: 400, h: 240 });
    k.box(930, 480, 90, 20); k.box(930, 320, 90, 20);
    k.slab(1090, 400, 150, { on: 'step' }, { id: 'step', d: 0.55 });
    k.pop(700, 760, 660, { off: 1.3 });
    k.pop(1190, 1238, { x: 1020, y: [300, 482] }, { top: 400 });
    k.pop(640, 700, { x: 790, dir: -1, y: [80, 242] }, { top: 240 });
    k.pop(200, 330, { x: 425, dir: -1, y: [80, 300] });
    k.pop(380, 425, { land: [330, 450], y: [500, 562] }, { d: 0.12, off: 0.8 });
  }, ['The gate is right behind you, on the other side of the wall. Go all the way around.', 'Up the right side, back over the top, and drop close to the block.'],
  'Go right over the spikes, climb the three ledges, slide left across the top over the spikes, drop close to the block and step back to the gate.', { route: [[960, 456], [1130, 376], [980, 296], [800, 216], [400, 536]] }),

  r(4, 'B', 'Warm Welcome', 4, 'w4-10', 'In Penguin Logic, two thin ledges over the right side lead up to a hatch.', k => {
    k.start(120); k.floor(40, 700); k.pit(700, 900); k.floor(900, 1240); k.exit(1184);
    k.block('w1', 520, 80, 40, 480, { time: 1.3 }); k.block('span', 700, 560, 200, 120, { time: 0.7 }); k.block('w2', 1000, 80, 50, 480, { time: 1.1 });
    k.plate('hot', 280); k.plate('cold', 590);
    k.on({ press: 'hot', id: 'hot', honest: true }, { t: 'w1', a: 'melt' }, { t: 'span', a: 'melt', d: 0.3 });
    k.on({ press: 'cold', id: 'cold', honest: true }, { t: 'span', a: 'freeze' }, { t: 'w2', a: 'melt', d: 0.5 });
    k.ball(44, 560, 300, { press: 'hot' }, { d: 0.4, size: 30, grow: 6 });
    k.pop(340, 400, { press: 'hot' }, { d: 0.25, off: 1.0 });
    k.drop(638, 698, { press: 'cold' }, { d: 0.35 });
    k.on({ x: 740, y: [400, 562], after: 'cold' }, { t: 'span', a: 'melt', d: 0.15 });
    k.pop(900, 950, { x: 800, y: [300, 600] }, { off: 1.2 });
    k.drop(1080, 1170, 1062);
  }, ['The first pad warms everything up, including the bridge. The second one cools it down.', 'Hop the snowball at the wall. After the second pad, count to one and jump.'],
  'Melt the wall with the first pad, hop the snowball, refreeze the bridge with the second, cross before it goes, and leap the last drop.', { route: [[290, 528], [465, 536, 'w1', 'gone', 1], [600, 528]] }),

  r(5, 'A', 'Zero-G Garden', 4, 'w5-05', 'In Heavy Step, two steps behind the start climb to a hatch.', k => {
    k.start(100); k.floor(40, 260); k.pit(260, 1040); k.floor(1040, 1240); k.exit(1184);
    k.box(400, 500, 90, 180); k.box(620, 380, 90, 300); k.box(850, 480, 90, 200);
    k.ent({ type: 'spikes', dir: 'down', x: 500, y: 80, w: 100 }); k.ent({ type: 'spikes', dir: 'down', x: 740, y: 80, w: 100 });
    k.pop(190, 240, 150, { off: 1.4 });
    k.pop(400, 435, 320, { top: 500, off: 1.6 });
    k.slab(620, 360, 90, { land: [610, 720], y: [200, 380] }, { to: [620, 340], h: 20, dur: 0.5, back: 0.2 });
    k.teeth(1216, 300, 24, 50, 'left', [500, 300], 2.2, { land: [610, 720], y: [200, 385] }, { d: 0.35 });
    k.pop(850, 885, 770, { top: 480, off: 1.6 });
    k.pop(1040, 1100, 970, { off: 1.5 });
    k.drop(1112, 1180, { land: [1095, 1200] }, { d: 0.05 });
  }, ['You weigh almost nothing. Small taps are enough for most of this.', 'Aim for the far half of every planter.'],
  'Float from planter to planter, landing on the far half each time, hop the teeth, and leap the last drop.', { gravityScale: 0.42 }),

  r(5, 'B', 'Four-Way Labyrinth', 5, 'w5-01', 'In Up Is Down, run back left along the ceiling after the first line.', k => {
    k.start(630); k.floor(40, 1240); k.roof(0, 1280); k.box(460, 260, 360, 30); k.cexit(680, 290);
    k.field('r', 980, 80, 260, 480, 'r'); k.field('l', 40, 80, 260, 480, 'l', { on: false }); k.field('m', 440, 290, 400, 270, 'u', { on: false });
    k.on({ x: 1190, w: 50, y: [80, 150], id: 'one', honest: true }, { t: 'r', a: 'off' }, { t: 'l', a: 'on' });
    k.on({ x: 40, w: 50, y: [80, 150], id: 'two', after: 'one', honest: true }, { t: 'l', a: 'off' }, { t: 'm', a: 'on' });
    k.drop(850, 930, 820); k.wpop('r', 360, 410, { x: 1190, w: 50, y: [430, 460] }); k.wpop('r', 200, 250, { x: 1190, w: 50, y: [275, 305] });
    k.pop(420, 480, { x: 520, dir: -1, after: 'one' }, { off: 1.2 }); k.wpop('l', 330, 380, { x: 40, w: 50, y: [410, 440], after: 'one' }); k.wpop('l', 180, 230, { x: 40, w: 50, y: [255, 285], after: 'one' });
    k.drop(330, 410, { x: 300, dir: 1, after: 'two' });
    k.cpop(560, 640, { x: 445, dir: 1, after: 'two' }, { top: 290 });
  }, ['The arrows on the right come first. Their top switches on the arrows on the left.', 'On the right wall, right is up. On the left wall, left is up. The gate hangs in the middle.'],
  'Climb the right wall, then the left wall, then fall up under the middle shelf and hop its spikes to the gate.', { route: [[1216, 500], [1216, 130], [1216, 536], [64, 500], [64, 130], [150, 536], [500, 290]] }),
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
  'w4-04': { solids: [[40, 460, 40, 100], [80, 510, 30, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b4-a', x: 46, y: 424 }] },
  'w4-10': { entities: [{ type: 'oneway', x: 960, y: 480, w: 80 }, { type: 'oneway', x: 1110, y: 410, w: 130 }, { type: 'secret', id: 'hatch', bonus: 'b4-b', x: 1196, y: 374 }] },
  'w5-05': { solids: [[40, 460, 40, 100], [80, 510, 30, 50]], entities: [{ type: 'secret', id: 'hatch', bonus: 'b5-a', x: 46, y: 424 }] },
  'w5-01': { entities: [{ type: 'secret', id: 'hatch', bonus: 'b5-b', x: 46, y: 80 }], route: [[560, 80], [300, 80], [100, 80]] },
};
