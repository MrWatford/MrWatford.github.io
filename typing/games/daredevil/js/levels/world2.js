// WORLD 2 — TRUST ISSUES. Original rooms for Daredevil. Theme: signs, gates and platforms that lie, and then lie differently.
// Same design rule as World 1: nothing announces a trap, traps chain, and every trap repeats exactly. See kit.js for the pieces.
import { room } from './kit.js';
const r = (num, name, diff, build, hints, solution, extra) => room(2, 'w2-' + String(num).padStart(2, '0'), num, name, diff, build, hints, solution, extra);
const sign = (k, x, kind, o = {}) => k.ent({ type: 'sign', x, y: (o.top ?? 560) - 60, kind, ...o });

export const WORLD2 = {
  id: 2, name: 'Trust Issues', tag: 'Warm playful rooms',
  palette: { bg: '#f5eee0', bg2: '#ece3d1', terrain: '#3d3a66', edge: '#57549a', ink: '#1d1b33', hazard: '#ee6a59', hazardDark: '#b4493b', goal: '#fffdf7', band: '#2a9d8f', text: '#1d1b33' },
  levels: [
  r(1, 'The Other Way', 2, k => {
    k.start(600); k.floor(40, 880); k.pit(880, 1240); k.exit(80, 320);
    k.box(440, 480, 80, 80); k.box(280, 400, 80, 160); k.box(40, 320, 130, 40);
    sign(k, 700, 'arrow', { id: 'sign', dir: 'right', flip: { dir: 'left' } });
    k.on(820, { t: 'sign', a: 'flip', d: 0.2 });
    k.drop(790, 860, { x: 760, dir: 1 }, { back: 0.6 });
    k.pop(440, 480, { x: 540, dir: -1 }, { top: 480 });
    k.drop(365, 435, { x: 440, dir: -1 });
    k.pop(280, 320, { x: 400, dir: -1, y: [80, 460] }, { top: 400 });
    k.slab(170, 320, 70, { x: 200, y: [80, 322] }, { h: 40 });
    k.pop(130, 165, { x: 200, y: [80, 322] }, { top: 320, d: 0.15 });
  }, ['Signs can be wrong. The steps on the left lead up.', 'Every step has a sharp half. Land on the near side of each one.'],
  'Go left: land on the right half of each step, then leap the falling shelf and its spikes to the gate.', { route: [[500, 456], [335, 376]] }),

  r(2, 'Cardboard Promise', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(360, 240, 680, 40); k.exit(420, 240);
    k.fake(1060, 560, { id: 'fake1' });
    k.drop(700, 800, 670);
    k.ent({ type: 'spring', id: 'spring', x: 1150, y: 546, w: 60, power: 1200, hidden: true });
    k.oneway(1040, 240, 200);
    k.on({ ev: 'decoy:fake1', id: 'reveal', honest: true }, { t: 'spring', a: 'show', d: 0.25 });
    k.pop(1050, 1140, { ev: 'decoy:fake1' }, { d: 0.32, off: 1.5 });
    k.pop(860, 960, { x: 1010, dir: -1, y: [80, 242] }, { top: 240 });
    k.teeth(1216, 180, 24, 60, 'left', [360, 180], 2.9, { x: 1000, dir: -1, y: [80, 242] }, { d: 0.1 });
    k.pop(560, 640, { x: 700, dir: -1, y: [80, 242] }, { top: 240 });
  }, ['That gate folds. Touch it, then get out of the way.', 'Take the spring, then run left along the top. Do not slow down.'],
  'Touch the fake gate, get off the spikes, bounce to the walkway and outrun the spike wall over two spike strips.', { route: [[1075, 536], [1170, 540], [1100, 216]] }),

  r(3, 'The Polite Door', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(320, 480, 80, 80); k.box(400, 400, 80, 160); k.box(480, 320, 200, 240); k.box(760, 320, 480, 40); k.exit(1140);
    k.ent({ type: 'gate', id: 'door', x: 880, y: 360, w: 20, h: 200 });
    k.plate('bell', 980, 320);
    k.on({ press: 'bell', id: 'ring', rearm: true, honest: true }, { t: 'door', a: 'open', p: { time: 2.6 } });
    k.drop(250, 310, 220, { back: 0.8 });
    k.pop(560, 620, 510, { top: 320, off: 1 });
    k.pop(860, 940, { x: 960, dir: -1, y: [80, 322] }, { top: 320 });
    k.pop(700, 760, { x: 760, dir: -1, y: [80, 322] }, { off: 1.1 });
    k.drop(960, 1060, 915);
    k.pop(1070, 1110, 915, { d: 0.35 });
  }, ['Knocking does nothing. Ring the bell on the roof.', 'Coming back is not the same as going. Drop close to the left wall.'],
  'Climb to the roof, ring the bell, jump the spikes on the way back, drop down past more spikes and run through the door over the hole.', { route: [[600, 296], [990, 288], [720, 500], [890, 536]] }),

  r(4, 'Invisible Ink', 3, k => {
    k.start(260); k.floor(40, 360); k.box(40, 480, 100, 80); k.pit(360, 920); k.floor(920, 1240); k.exit(1140);
    k.ent({ type: 'mark', kind: 'scan', x: 50, y: 480, w: 80 });
    for (const [i, x, y] of [[1, 410, 520], [2, 580, 480], [3, 750, 520]]) k.ent({ type: 'block', id: 's' + i, x, y, w: 120, h: 20, hidden: true });
    k.on({ x: 60, w: 60, y: [420, 482], id: 'scan', honest: true }, { t: 's1', a: 'show' }, { t: 's2', a: 'show', d: 0.15 }, { t: 's3', a: 'show', d: 0.3 }, { cue: 'unlock', t: 's2' });
    k.drop(150, 230, { x: 240, dir: -1 }, { back: 0.4 });
    k.on({ x: 345, after: 'scan' }, { t: 's1', a: 'hide', d: 0.95 }, { t: 's2', a: 'hide', d: 1.5 }, { t: 's3', a: 'hide', d: 2.1 });
    k.pop(580, 630, { x: 500, y: [300, 540] }, { top: 480 });
    k.pop(920, 980, { x: 760, y: [300, 540] });
    k.drop(1030, 1120, 1000);
  }, ['The striped shelf by the wall shows you the path. The ink fades.', 'Once you leave the edge, do not stop. The middle stone has a sharp half.'],
  'Scan, then cross in one go: far half of the middle stone, jump long over the landing spikes, then the falling floor.', { route: [[90, 456], [440, 496]] }),

  r(5, 'Repeat Customer', 3, k => {
    k.start(200); k.floor(40, 280); k.pit(280, 1010); k.box(330, 520, 110, 20); k.box(840, 520, 110, 20); k.floor(1010, 1240); k.exit(80, 560, { locked: true });
    k.slab(500, 520, 110, { on: 'm1', id: 'm', after: 'pad' }, { id: 'm1', d: 0.1 });
    k.slab(670, 520, 110, { x: 770, dir: -1, after: 'pad', y: [300, 540] }, { id: 'm2', to: [700, 520], dur: 0.2 });
    k.plate('pad', 1140);
    k.on({ press: 'pad', id: 'pad', honest: true }, { t: 'exit', a: 'unlock' });
    k.pop(1010, 1070, { x: 860, dir: 1, y: [300, 540] }, { off: 1.2 });
    k.teeth(1216, 470, 24, 90, 'left', [-40, 470], 5.1, { press: 'pad' }, { d: 0.35 });
    k.pop(390, 440, { x: 500, dir: -1, after: 'pad', y: [300, 540] }, { top: 520 });
    k.drop(180, 270, { x: 300, dir: -1, after: 'pad' }, { d: 0.05 });
  }, ['The way back is not the way you came.', 'Going home: hop off the second-to-last stone at once and land on the far half of the last one.'],
  'Cross to the pad, then return with the spike wall behind you: the stones shift, crack and grow spikes on the way back.', { route: [[1155, 528], [600, 496]] }),

  r(6, 'Wrong Switch', 3, k => {
    k.start(400); k.floor(40, 1240); k.box(200, 340, 560, 40); k.box(840, 80, 20, 280); k.exit(1140);
    k.ent({ type: 'gate', id: 'door', x: 840, y: 360, w: 20, h: 200 });
    k.plate('low', 660); k.plate('high', 640, 340);
    k.ent({ type: 'block', id: 'st1', x: 120, y: 480, w: 80, h: 80, hidden: true });
    k.ent({ type: 'block', id: 'st2', x: 40, y: 400, w: 80, h: 160, hidden: true });
    k.on({ press: 'low', id: 'low', honest: true }, { t: 'st1', a: 'show' }, { t: 'st2', a: 'show', d: 0.25 });
    k.on({ press: 'high', id: 'high', honest: true }, { t: 'door', a: 'open' });
    k.rise(560, 30, 80, { press: 'low' }, { back: 1.2 });
    k.drop(440, 550, { x: 560, dir: -1, after: 'low' }, { d: 0.05 });
    k.slam(230, 90, { x: 330, dir: -1, after: 'low', y: [380, 560] }, { from: 380, h: 38, back: 0.4 });
    k.pop(330, 420, { x: 290, y: [80, 342] }, { top: 340 });
    k.pop(520, 600, { x: 480, y: [80, 342] }, { top: 340, d: 0.05 });
    k.drop(880, 970, 850);
    k.pop(985, 1040, 850, { d: 0.3 });
  }, ['The pad by the door builds steps on the far left.', 'After each jump, expect another one. The doorway has no floor for long.'],
  'Press the low pad, get back left past the wall, hole and block, climb, jump two spike strips, press the high pad, then leap through the doorway.', { route: [[670, 528], [150, 456], [80, 376], [240, 316], [650, 308], [790, 536]] }),

  r(7, 'Almost There', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(440, 480, 80, 80); k.box(540, 420, 160, 20); k.box(1040, 80, 20, 280); k.exit(1160);
    k.ent({ type: 'gate', id: 'door', x: 1040, y: 360, w: 20, h: 200, open: true, speed: 9 });
    k.ent({ type: 'lever', id: 'lever', x: 608, y: 390, on: true, actions: [{ t: 'door', on: 'open', off: 'close' }] });
    k.on({ x: 900, id: 'slam', honest: true }, { t: 'door', a: 'close' }, { t: 'lever', a: 'set', p: { on: false } });
    k.drop(800, 880, { x: 770, dir: 1 }, { back: 0.7 });
    k.roll(1000, 520, -300, 905, { d: 0.35 });
    k.slab(640, 420, 60, { x: 634, y: [300, 422], after: 'slam' }, { d: 0.1 });
    k.pop(700, 790, { ev: 'on:lever' }, { off: 1.6 });
    k.drop(930, 1030, { x: 895, after: 'pulled' });
    k.on({ ev: 'on:lever', id: 'pulled', honest: true }, { cue: 'good', t: 'lever' });
    k.pop(1090, 1140, { x: 1030, after: 'pulled' });
  }, ['The door shuts on purpose, and something rolls after you. The lever is on the shelf.', 'Flip the lever once and leave to the right. The run to the door has changed.'],
  'Trip the door, dodge the roller, flip the lever, then leap the spikes, the new hole and the last spikes behind the door.', { route: [[900, 536], [480, 456], [610, 396], [860, 536]] }),

  r(8, 'Courtesy Lane', 3, k => {
    k.start(160); k.floor(40, 1240); k.exit(1140);
    k.ent({ type: 'piston', id: 'press', x: 640, y: -260, w: 80, h: 380, travel: 440, rest: 0.4, down: 0.14, hold: 0.7, up: 0.3 });
    k.ent({ type: 'mark', kind: 'yield', x: 480, y: 560, w: 40 });
    k.on({ stand: [470, 530], t: 0.9, id: 'yield', honest: true }, { t: 'press', a: 'stop' });
    k.roll(44, 520, 380, { stand: [470, 530], t: 0.3 });
    k.drop(540, 620, { x: 530, dir: 1 }, { d: 0.02 });
    k.slam(760, 90, 725, { back: 0.35 });
    k.pop(900, 980, { x: 860 });
    k.drop(1050, 1130, { land: [970, 1060] }, { d: 0.05 });
  }, ['Give the press the right of way. Mind who is behind you.', 'Stand on the triangle, jump the roller, then take the rest one trap at a time.'],
  'Yield until the press stops (jumping the roller), leap the hole, bait the ceiling block, then two quick jumps to the gate.', { route: [[490, 536, 'press', 'stopped', 1]] }),

  r(9, 'The Long Shortcut', 3, k => {
    k.start(160); k.floor(40, 400); k.floor(400, 1240, 680); k.exit(980);
    k.box(780, 560, 320, 40); k.box(1160, 600, 80, 80);
    k.slab(480, 520, 80, { on: 'sh' }, { id: 'sh', d: 0.05 });
    k.slab(640, 520, 80, { jump: [470, 570], y: [300, 540] }, { d: 0 });
    k.pop(560, 640, { x: 540, y: [600, 680] }, { top: 680 });
    k.drop(700, 780, { x: 670, y: [600, 680] }, { top: 680 }); k.drop(990, 1060, { land: [955, 1060], y: [600, 690] }, { top: 680, d: 0.03 });
    k.teeth(410, 600, 24, 80, 'right', [1160, 600], 3.3, { x: 540, y: [600, 680] }, { d: 0.35 });
    k.pop(900, 960, { x: 860, y: [600, 680] }, { top: 680 });
    k.pop(1060, 1100, { x: 1170, y: [500, 602] }, { top: 560 });
    k.flee(800, 560, { x: 1070, dir: -1, y: [400, 562] }, { dur: 0.7 });
  }, ['The stone drops you somewhere useful. Something follows you down.', 'Keep running right, climb the end step, and jump over the lip. The gate is not done with you.'],
  'Fall into the corridor, outrun the spike wall over three traps, climb out at the far right and chase the gate left.', { route: [[520, 640], [1190, 576], [1050, 536]] }),

  r(10, 'Moving Target', 3, k => {
    k.start(120); k.floor(40, 400); k.pit(400, 1240); k.slab(480, 520, 120, null, { id: 'ledge' }); k.slab(700, 490, 110, { on: 'far' }, { id: 'far', d: 0.5 });
    k.plate('pad', 300);
    k.exit(700, 356, { path: [[700, 300], [1100, 300], [520, 464]], speed: 150 });
    k.on({ press: 'pad', id: 'dock', honest: true }, { t: 'exit', a: 'dock', p: { i: 2 } });
    k.drop(330, 400, { x: 360, after: 'dock' }, { d: 0.16, back: 0.5 });
    // the gate runs while the runner is still in the air
    k.on({ x: 405, y: [300, 600], after: 'dock' }, { t: 'exit', a: 'move', p: { to: [745, 434], dur: 0.25 } });
    k.on({ on: 'ledge' }, { t: 'ledge', a: 'go', d: 0.3 });
    k.on({ x: 630, dir: 1, y: [300, 600], after: 'dock', id: 'home' }, { t: 'exit', a: 'move', p: { to: [84, 504], dur: 0.5 } });
    k.slab(490, 570, 110, null, { id: 'back' });
    k.pop(572, 600, { x: 690, dir: -1, after: 'home', y: [400, 640] }, { top: 570 });
    k.pop(180, 250, { x: 390, dir: -1, after: 'home' }); k.drop(112, 178, { x: 285, dir: -1, after: 'home' }, { d: 0.1 });
  }, ['You can call the gate. It does not like being touched.', 'Follow it out, then follow it home. There is a slab low over the pit for the trip back.'],
  'Call the gate, chase it over two ledges, then return by the low slab as it runs back to the start.', { route: [[310, 528], [540, 496], [740, 466], [530, 546], [300, 536]] }),

  r(11, 'Borrowed Floor', 4, k => {
    k.start(160); k.floor(40, 360); k.pit(360, 920); k.floor(920, 1240); k.exit(1140);
    k.ent({ type: 'phase', x: 410, y: 520, w: 120, group: 'a' }); k.ent({ type: 'phase', x: 580, y: 520, w: 120, group: 'b' }); k.ent({ type: 'phase', x: 750, y: 520, w: 120, group: 'a' });
    k.ent({ type: 'lever', id: 'l1', x: 543, y: 420, h: 70, actions: [{ t: '@phase', on: 'swap', off: 'swap' }] });
    k.ent({ type: 'lever', id: 'l2', x: 713, y: 420, h: 70, actions: [{ t: '@phase', on: 'swap', off: 'swap' }] });
    k.pop(410, 460, 350, { top: 520 });
    k.on({ land: [740, 880], y: [400, 540] }, { t: '@phase', a: 'swap', d: 0.2 });
    k.pop(920, 990, { x: 760, y: [300, 540] });
    k.slam(1040, 80, 1000, { back: 0.3 });
  }, ['Touch each hanging switch in mid-air and the next stone turns solid.', 'The third stone will not wait for you. Leave it at once.'],
  'Clear the spiky half, brush both switches, leave the third stone immediately, jump past the spikes and bait the ceiling block.', { phase: 'a' }),

  r(12, 'Label Maker', 3, k => {
    k.start(160); k.floor(40, 320); k.pit(320, 1050); k.floor(1050, 1240); k.exit(1192);
    k.slab(370, 520, 110, { on: 'a1' }, { id: 'a1', to: [370, 100], dur: 0.8, d: 0.15 });
    k.slab(540, 520, 110, { on: 'a2' }, { id: 'a2', d: 0.1 });
    k.slab(710, 520, 110, { jump: [530, 660], y: [300, 540] }, { id: 'a3', to: [740, 520], dur: 0.2 });
    k.slab(880, 520, 110, { x: 830, y: [300, 540] }, { id: 'a4', d: 0.15 });
    k.slab(900, 440, 90, null, { id: 'a5' });
    k.spikes(370, 480, { dir: 'down', top: 80 });
    sign(k, 405, 'check', { top: 500 }); sign(k, 575, 'check', { top: 500 }); sign(k, 745, 'cross', { top: 500 }); sign(k, 915, 'check', { top: 500, y: 520 - 170 });
    k.pop(1050, 1110, { x: 920, y: [200, 460] }, { d: 0.1 });
    k.drop(1125, 1190, 1110, { d: 0.05 });
  }, ['The labels were printed by someone who has never been here.', 'From the third stone, take the high ledge. Then jump straight at the gate.'],
  'Hop off every stone at once, take the upper ledge instead of the ticked one, and leap past the spikes into the gate.', { route: [[770, 496], [930, 416]] }),

  r(13, 'The Tall Tale', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(180, 490, 100, 20); k.box(320, 420, 100, 20); k.box(480, 350, 400, 40); k.exit(1140);
    k.spikes(600, 680, { top: 350 });
    k.ent({ type: 'piston', id: 'pp', x: 780, y: -200, w: 40, h: 300, travel: 250, rest: 0.6, down: 0.2, hold: 0.5, up: 0.4 });
    k.ent({ type: 'block', id: 'fakewall', x: 640, y: 390, w: 80, h: 170, solid: false, style: 'terrain' });
    k.pop(500, 580, { x: 470, y: [390, 560] });
    k.drop(640, 720, { x: 625, y: [390, 560] });
    k.teeth(860, 470, 24, 90, 'left', [480, 470], 1.2, { x: 300, y: [80, 422] }, { d: 9 });
    k.roll(1200, 520, -360, { x: 760, y: [390, 560] });
    k.pop(880, 960, { x: 850 }, { d: 0.05, off: 2 });
    k.slam(1010, 80, 975, { back: 0.35 });
  }, ['The wall under the shelf is only a painting. The floor behind it is worse.', 'Jump through the painted wall, then deal with the roller.'],
  'Hop the spikes, jump through the painted wall over the hidden hole, jump the roller and spikes, and bait the ceiling block.'),

  r(14, 'One Step Back', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(560, 500, 40, 60); k.exit(1160, 560, { locked: true });
    k.plate('pad', 240);
    sign(k, 940, 'lamp', { id: 'lamp', flip: { kind: 'lampOn' } });
    k.on({ x: 910, w: 80, id: 'visit', honest: true }, { t: 'lamp', a: 'flip' });
    k.on({ press: 'pad', id: 'back', after: 'visit', honest: true }, { t: 'exit', a: 'unlock' });
    k.drop(700, 800, { x: 670, dir: 1 }, { back: 0.6 });
    k.roll(1200, 520, -330, { x: 930 }, { d: 0.15 });
    k.pop(460, 555, { x: 640, dir: -1 }, { off: 1.4 });
    k.drop(300, 400, { x: 420, dir: -1 }, { back: 0.6 });
    k.teeth(40, 490, 24, 70, 'right', [1260, 490], 5, { press: 'pad', after: 'visit' }, { d: 0.25 });
    k.pop(615, 690, { x: 560, dir: 1, after: 'back' });
    k.drop(860, 960, { x: 830, after: 'back' });
    k.pop(1040, 1110, { x: 960, after: 'back' }, { d: 0.15 });
  }, ['Light the lamp, then go back to the pad by the start.', 'The way changes each time you turn around. The last run is a chase.'],
  'Reach the lamp, return to the pad past the roller, spikes and hole, then race the spike wall to the unlocked gate.', { route: [[930, 536], [250, 528], [1000, 536]] }),

  r(15, 'Double Delivery', 3, k => {
    k.start(120); k.floor(40, 400); k.pit(400, 1000); k.floor(1000, 1240); k.exit(1140);
    k.plate('pad', 300);
    k.ent({ type: 'block', id: 'b1', x: 480, y: 560, w: 200, h: 20, hidden: true });
    k.ent({ type: 'block', id: 'b2', x: 760, y: 560, w: 160, h: 20, hidden: true });
    k.on({ press: 'pad', id: 'order', honest: true }, { t: 'b1', a: 'show', d: 0.2 }, { t: 'b2', a: 'show', d: 1.7 }, { t: 'b1', a: 'hide', d: 2.7 }, { t: 'b2', a: 'hide', d: 4.0 });
    k.drop(345, 400, { x: 350 }, { d: 0.2 });
    k.pop(480, 560, { x: 400, y: [300, 600] });
    k.teeth(960, 520, 24, 40, 'left', [420, 520], 1.5, { land: [540, 700], y: [400, 600] }, { d: 0.25, off: 1.5 });
    k.pop(1000, 1060, { x: 800, y: [400, 600] });
    k.drop(1075, 1135, { land: [1050, 1140] }, { d: 0.08 });
  }, ['Two pieces of bridge, and they do not arrive together. They do not stay either.', 'Land far on the first piece, hop what flies at you, then jump long.'],
  'Press the pad, land deep on the first piece, jump the flying spikes, catch the second piece and leap past the landing spikes.', { route: [[310, 528], [620, 536]] }),

  r(16, 'The Empty Box', 3, k => {
    k.start(120); k.floor(40, 400); k.pit(400, 1000); k.floor(1000, 1240); k.exit(1140);
    k.ent({ type: 'block', id: 'box', x: 280, y: 480, w: 80, h: 80, solid: false, style: 'box' });
    k.ent({ type: 'fold', id: 'span', x: 400, y: 560, segW: 40, count: 15, interval: 0.05, folded: true, warn: 0.1 });
    k.on({ stand: [282, 358], t: 0.6, id: 'hide', honest: true }, { t: 'box', a: 'hide' }, { t: 'span', a: 'unfold' });
    k.slam(280, 80, { stand: [282, 358], t: 0.6 }, { d: 0.4, back: 0.4 });
    k.on(430, { t: 'span', a: 'fold', p: { i: [3, 4] } });
    k.on({ land: [560, 720], y: [400, 600] }, { t: 'span', a: 'fold', p: { i: [9, 10] } });
    k.teeth(1000, 520, 24, 40, 'left', [420, 520], 2.0, 440, { d: 0.6, off: 2 });
    k.pop(1000, 1050, 900);
    k.drop(1070, 1135, 1056);
  }, ['Hide in the box, and get out as soon as it moves.', 'The bridge drops pieces ahead of you, and something is coming the other way.'],
  'Stand in the box, step out before the ceiling falls, then jump two holes and the flying spikes, and leap to the gate.', { route: [[310, 536, 'box', 'hidden', 1]] }),

  r(17, 'Reverse Offer', 3, k => {
    k.start(160); k.floor(40, 1240); k.box(240, 480, 80, 80); k.box(80, 420, 140, 20); k.exit(1160);
    k.spikes(480, 1040, { id: 'strip' });
    sign(k, 420, 'warn', { id: 'warn', flip: { kind: 'check' } });
    k.plate('pad', 120, 420);
    k.on({ press: 'pad', id: 'calm', honest: true }, { t: 'strip', a: 'hide' }, { t: 'warn', a: 'flip', d: 0.2 });
    k.pop(180, 220, { press: 'pad' }, { top: 420, d: 0.1 });
    k.drop(330, 430, { x: 320, y: [470, 560], after: 'calm' });
    k.pop(520, 600, { x: 470, after: 'calm' }); k.pop(700, 780, { land: [595, 700], after: 'calm' }, { d: 0.02 });
    k.drop(860, 950, { x: 820, after: 'calm' }); k.pop(960, 1040, { x: 820, after: 'calm' }, { d: 0.3, off: 0.7 });
    k.flee(960, 560, { x: 1100, after: 'calm' }, { dur: 0.3 });
  }, ['The pad on the shelf turns the spikes off. Mostly.', 'A green tick is not a promise. Jump as if the spikes were still there.'],
  'Press the shelf pad, then hop three spike patches and a hole that come back one at a time, and turn around for the gate.', { route: [[130, 388], [450, 536]] }),

  r(18, 'Honest Mistake', 4, k => {
    k.start(120, 480); k.floor(40, 240, 480); k.pit(240, 1060); k.floor(1060, 1240, 480); k.exit(1150, 480);
    k.slab(290, 480, 110, { on: 'h1' }, { id: 'h1', d: 0.1 });
    k.slab(460, 480, 110, { x: 380, y: [200, 500] }, { id: 'h2', to: [520, 480], dur: 0.2 });
    k.slab(630, 480, 150, { stand: [620, 800], t: 0.55 }, { id: 'h3', to: [630, 60], dur: 0.6 });
    k.ent({ type: 'piston', id: 'pp', x: 820, y: -340, w: 40, h: 420, travel: 420, rest: 0.8, down: 0.2, hold: 0.4, up: 0.4 });
    k.slab(890, 480, 110, { on: 'h4' }, { id: 'h4', d: 0.1, to: [920, 480], dur: 0.15, back: 0.05 });
    k.pop(1060, 1098, { x: 900, y: [200, 500] }, { top: 480, d: 0.1 });
    k.drop(1112, 1146, 1106, { top: 480 });
  }, ['The still stone is the worst one to rest on for long.', 'Shuffle, do not stand, while you wait for the press.'],
  'Hop the shifting stones, keep moving on the wide one until the press lifts, then two long jumps to the gate.'),

  r(19, 'The Final Switch', 4, k => {
    k.start(160); k.floor(40, 560); k.pit(560, 860); k.floor(860, 1240); k.box(520, 80, 20, 280); k.box(940, 80, 20, 280); k.exit(1160);
    k.slab(680, 520, 80, { on: 'st' }, { id: 'st', d: 0.12 });
    k.ent({ type: 'gate', id: 'g1', x: 520, y: 360, w: 20, h: 200 });
    k.ent({ type: 'gate', id: 'g2', x: 940, y: 360, w: 20, h: 200, open: true });
    k.ent({ type: 'lever', id: 'a', x: 300, y: 530, actions: [{ t: 'g1', on: 'toggle', off: 'toggle' }, { t: 'g2', on: 'toggle', off: 'toggle' }] });
    k.ent({ type: 'lever', id: 'b', x: 800, y: 420, h: 70, actions: [{ t: 'g2', on: 'toggle', off: 'toggle' }] });
    k.drop(400, 470, 370);
    k.pop(546, 560, 512, { d: 0.1 });
    k.pop(868, 902, { ev: 'on:b' }, { off: 0.9 });
    k.on({ x: 885, id: 'late' }, { t: 'g2', a: 'close', d: 0.75 });
    k.drop(970, 1060, 950);
    k.pop(1070, 1120, 950, { d: 0.35, off: 0.5 });
  }, ['Lever one swaps the doors. The hanging lever fixes the second one, briefly.', 'Jump high across the gap, then do not stop until you reach the gate.'],
  'Flip lever A, leap the hole, brush lever B in mid-air, clear the landing spikes and get through before the door shuts.', { route: [[290, 536], [530, 500], [790, 430]] }),

  r(20, 'The Great Deception', 4, k => {
    k.start(140); k.floor(40, 1040); k.pit(1040, 1520); k.box(1520, 400, 160, 320); k.pit(1680, 2240); k.floor(2240, 2560, 400); k.floor(2560, 2800); k.pit(2800, 3360); k.floor(3360, 3800);
    // stage 1: the arrow and the gate that is not one
    sign(k, 300, 'arrow', { id: 'sign1', dir: 'right', flip: { dir: 'up' } });
    k.drop(400, 500, 370); k.pop(530, 600, { land: [490, 560] }, { d: 0.05 });
    k.fake(760, 560, { id: 'fake1' });
    k.ent({ type: 'spring', id: 'spr1', x: 880, y: 546, w: 90, power: 1200, hidden: true });
    k.on({ ev: 'decoy:fake1', id: 'fold1', honest: true }, { t: 'spr1', a: 'show', d: 0.3 }, { t: 'sign1', a: 'flip' });
    k.drop(760, 860, { ev: 'decoy:fake1' }, { d: 0.12 });
    k.oneway(840, 240, 600); k.pop(1080, 1170, { x: 1040, y: [80, 242] }, { top: 240 });
    k.flag(1360, 240);
    // stage 2: ink that fades
    k.ent({ type: 'mark', kind: 'scan', x: 1560, y: 400, w: 80 });
    for (const [i, x] of [1730, 1900, 2070].entries()) k.ent({ type: 'block', id: 'i' + i, x, y: 400, w: 120, h: 20, hidden: true });
    k.on({ x: 1530, w: 140, y: [340, 402], id: 'ink', honest: true }, { t: 'i0', a: 'show' }, { t: 'i1', a: 'show', d: 0.15 }, { t: 'i2', a: 'show', d: 0.3 });
    k.on({ x: 1700, y: [200, 420] }, { t: 'i0', a: 'hide', d: 0.6 }, { t: 'i1', a: 'hide', d: 1.2 }, { t: 'i2', a: 'hide', d: 1.8 });
    k.pop(1900, 1950, { x: 1800, y: [200, 420] }, { top: 400 }); k.pop(2240, 2300, { x: 2080, y: [200, 420] }, { top: 400 });
    k.flag(2480, 400);
    // stage 3: the last lies
    k.plate('call', 2700);
    k.drop(2590, 2690, 2570);
    k.slab(2850, 560, 120, { on: 'z1' }, { id: 'z1', d: 0.15 }); k.slab(3020, 560, 120, { x: 2960, y: [300, 600] }, { id: 'z2', to: [3050, 560], dur: 0.2 }); k.slab(3190, 560, 120, { on: 'z3' }, { id: 'z3', d: 0.1 });
    k.fake(3500, 560, { id: 'fake2' });
    k.exit(2960, 300, { path: [[2960, 300], [3440, 300], [3700, 504]], speed: 160 });
    k.on({ press: 'call', id: 'call', honest: true }, { t: 'exit', a: 'dock', p: { i: 2 } });
    k.pop(3360, 3420, { x: 3200, y: [300, 600] });
    k.drop(3480, 3590, 3470); k.slam(3610, 70, 3575, { back: 0.35 });
  }, ['Everything here is a lie you have already met.', 'Touch the first gate but do not stay. Cross the ink in one go. Never stop on the last stones.'],
  'Stage 1 trip the fake gate and ride the spring; stage 2 cross the fading stones; stage 3 call the gate, cross the stones and survive the last three traps.', { width: 3840, finale: true, route: [[770, 536], [920, 540], [1370, 216], [1590, 376], [2710, 528], [2910, 536], [3110, 536], [3250, 536]] }),
  ],
};
