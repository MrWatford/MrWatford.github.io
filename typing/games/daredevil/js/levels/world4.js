// WORLD 4 — FROZEN FOOTING. Original rooms for Daredevil. Theme: ice carries you further than you meant to go, and somebody knows it.
// Same design rule as Worlds 1-3: nothing announces a trap, traps chain, and every trap repeats exactly. See kit.js for the pieces.
import { room } from './kit.js';
const r = (num, name, diff, build, hints, solution, extra) => room(4, 'w4-' + String(num).padStart(2, '0'), num, name, diff, build, hints, solution, extra);

export const WORLD4 = {
  id: 4, name: 'Frozen Footing', tag: 'Ice',
  palette: { bg: '#e6f1f6', bg2: '#d3e5ee', terrain: '#27435a', edge: '#4d6f89', ink: '#101d29', hazard: '#e0484f', hazardDark: '#9c2630', goal: '#fffdf5', band: '#1f9c8f', text: '#101d29', ice: '#7fd3ee', snow: '#ffffff' },
  levels: [
  r(1, 'First Frost', 3, k => {
    k.start(120); k.floor(40, 280); k.ice(280, 1240); k.exit(1160);
    k.pop(500, 570, 440);
    k.drop(660, 760, { land: [575, 700] }, { d: 0.04 });
    k.ball(1200, 560, -300, 800);
    k.pop(900, 960, { stand: [770, 900], t: 0.35 });
    k.drop(1050, 1140, 1020);
  }, ['Ice carries you. Start your jumps early.', 'After the hole something rolls at you. Jump it, and do not stop before the gate.'],
  'Slide, jump the spikes, leap the hole, hop the snowball and jump the last drop into the gate.'),

  r(2, 'Thin Ice', 4, k => {
    k.start(120); k.floor(40, 280); k.ice(280, 1000); k.floor(1000, 1240); k.exit(1170);
    k.drop(330, 440, { on: 'a' }, { id: 'a', d: 0.18 });
    k.drop(480, 590, 465);
    k.drop(590, 680, { land: [590, 690] }, { d: 0.12 });
    k.pop(745, 810, { x: 700 }, { off: 1.2 });
    k.teeth(1216, 500, 24, 60, 'left', [600, 500], 1.3, 800, { off: 1.3 });
    k.drop(900, 1000, { land: [815, 930] }, { d: 0.15 });
    k.drop(1070, 1150, 1050);
  }, ['The ice does not hold where you land. Keep hopping.', 'Spikes come at you after the second hole. Jump them, then the floor goes twice more.'],
  'Run off the first sheet, leap the hole, hop straight on, jump the spikes on the floor and the ones in the air, then two last holes.'),

  r(3, 'Snowbank', 3, k => {
    k.start(200); k.floor(40, 340); k.snow(340, 580); k.floor(580, 740); k.snow(740, 940); k.floor(940, 1240); k.exit(1160);
    k.ball(44, 560, 300, 330, { size: 30, max: 44 });
    k.pop(470, 520, 420, { off: 1.4 });
    k.drop(610, 700, { x: 575 }, { d: 0.05 });
    k.pop(800, 860, { land: [710, 860] }, { d: 0.25 });
    k.slam(960, 90, 935, { back: 0.4 });
    k.drop(1070, 1140, { x: 1045 });
  }, ['Snow is slow and jumps out of it are short. Something behind you is not slow.', 'Hop the snowball, then jump the hole into the second bank and keep moving.'],
  'Hop the snowball in the first bank, leap the hole, wade over the spikes, bait the ceiling block and jump the last drop.'),

  r(4, 'Falling Frost', 4, k => {
    k.start(120); k.floor(40, 240); k.ice(240, 1240); k.exit(1170);
    k.icicle(330, 200, { d: 0.05 }); k.icicle(430, null); k.icicle(530, 380, { d: 0.05 }); k.icicle(640, null); k.icicle(740, 560); k.icicle(850, null); k.icicle(930, 760, { d: 0.1 }); k.icicle(1040, null);
    k.pop(420, 480, { x: 380 }, { d: 0.02 });
    k.drop(620, 710, 590);
    k.pop(830, 890, { land: [715, 850] }, { d: 0.2 });
    k.icicle(990, 880);
    k.drop(1070, 1150, 1040);
  }, ['Only some of the icicles let go, and they fall where you are about to be.', 'Brake once, then stay on the move: spikes, hole, spikes, hole.'],
  'Let the first icicle land ahead, jump the spikes, leap the hole, and pick a line between the falling ice to the last drop.'),

  r(5, 'Braking Point', 4, k => {
    k.start(120); k.floor(40, 200); k.ice(200, 440); k.floor(440, 520); k.ice(520, 700); k.pit(700, 800); k.ice(800, 960); k.floor(960, 1040); k.ice(1040, 1240); k.exit(1184);
    k.press('p1', 560, 90, { rest: 1.0, phase: 0.2 });
    k.pop(440, 480, { stand: [430, 520], t: 0.4 }, { off: 0.8 });
    k.pop(800, 850, 690);
    k.teeth(1216, 510, 24, 50, 'left', [800, 510], 1.1, { x: 860 }, { off: 1.1 });
    k.pop(965, 1036, { stand: [940, 1045], t: 0.2 });
    k.drop(1080, 1170, 1062);
  }, ['The rough patches stop you. Do not get comfortable on them.', 'After the pit, jump the flying spikes and carry straight on.'],
  'Brake on the first patch, slip under the press, leap long over the pit and its spikes, jump the flying teeth and the last drop.'),

  r(6, 'Drift Lane', 4, k => {
    k.start(120); k.floor(40, 220); k.ice(220, 1240); k.box(420, 80, 460, 400); k.exit(1170);
    k.ent({ type: 'pivot', id: 'arm', px: 650, py: 480, len: 70, a0: 180, a1: 90, windup: 0.05, swing: 0.16, hold: 0.45, ret: 0.3 });
    k.on(505, { t: 'arm', a: 'trigger' });
    k.pop(350, 400, 300);
    k.teeth(40, 536, 24, 24, 'right', [900, 536], 2.6, 430, { d: 0.35, off: 2.6 });
    k.pop(760, 800, { x: 725 }, { d: 0.02, off: 0.6 });
    k.drop(900, 1000, 870);
    k.ball(1200, 560, -260, 960, { size: 28, grow: 8 });
    k.pop(1090, 1140, 1010, { d: 0.3 });
  }, ['Under the roof you can only make small hops.', 'Brake once for the swinging arm. Something low is coming up behind you.'],
  'Jump the first spikes, brake for the arm, make small hops over the spikes, then leap the hole and hop the snowball.'),

  r(7, 'Warm Patch', 4, k => {
    k.start(120); k.floor(40, 200); k.ice(200, 520); k.ice(520, 680, 560, { id: 'patch' }); k.ice(680, 1240); k.box(780, 330, 460, 30); k.exit(1160, 330);
    k.ent({ type: 'spring', id: 'spring', x: 625, y: 546, w: 55, power: 1130, hidden: true });
    k.ent({ type: 'mark', kind: 'pause', x: 535, y: 530, w: 40 });
    k.on({ stand: [520, 680], t: 0.5, id: 'thaw', honest: true }, { t: 'patch', a: 'melt' }, { t: 'spring', a: 'show', d: 0.35 });
    k.fake(1160, 560, { id: 'low' });
    k.pop(380, 440, 330);
    k.pop(690, 790, { x: 690, y: [400, 560] });
    k.pop(530, 600, { x: 615, after: 'thaw' }, { d: 0.35, off: 0.8 });
    k.teeth(1216, 270, 24, 60, 'left', [700, 270], 1.6, { x: 700, dir: 1, y: [80, 330] }, { d: 0.15, off: 1.6 });
    k.pop(905, 955, { x: 840, y: [80, 332] }, { top: 330, d: 0.05 });
    k.icicle(1082, { x: 975, y: [80, 332] });
    k.slab(1030, 330, 105, { x: 1005, y: [80, 332] }, { h: 30 });
  }, ['The gate on the ice is not a gate. Stand still where the pause mark is.', 'Take the spring to the upper shelf, then jump three times in a row.'],
  'Stop on the pause mark until the ice thaws, take the spring up, clear flying and floor spikes, let the icicle land, then leap the falling slab.', { route: [[555, 536, '@still', 0, 1], [555, 536, 'spring', 'a', 0.9], [830, 306]] }),

  r(8, 'The Slow Thaw', 4, k => {
    k.start(120); k.floor(40, 300); k.ice(300, 1240); k.exit(1170);
    k.block('wall', 670, 80, 60, 480, { time: 1.8 }); k.plate('heat', 480);
    k.on({ press: 'heat', id: 'heat', honest: true }, { t: 'wall', a: 'melt' });
    k.ball(44, 560, 280, { press: 'heat' }, { d: 0.5, size: 30, grow: 10 });
    k.pop(590, 650, { press: 'heat' }, { d: 0.2, off: 1.4 });
    k.icicle(560, { press: 'heat' }, { d: 1.2 });
    k.drop(790, 880, { x: 765 });
    k.pop(900, 960, { land: [885, 990] }, { d: 0.12, off: 0.7 });
    k.ball(1200, 560, -320, 900, { d: 0.1 });
    k.drop(1060, 1150, 1030);
  }, ['The pad melts the wall, slowly. Waiting beside the pad is a mistake.', 'Hop the snowball while the ice shrinks, then jump early over the hole behind it.'],
  'Hit the pad, dodge the spikes, icicle and snowball while the wall melts, then a hole, a second snowball and the last drop.', { route: [[550, 536], [600, 536, '@t', 0, 3.5]] }),

  r(9, 'Ice Mail', 4, k => {
    k.start(120); k.floor(40, 420); k.pop(195, 255, 165, { off: 1.2 }); k.pit(420, 860); k.floor(860, 1240); k.exit(1170);
    k.plate('ring', 300);
    k.ent({ type: 'mover', id: 'mail', ice: true, x: 740, y: 560, w: 120, path: [[740, 560], [420, 560]], speed: 260 });
    k.on({ press: 'ring', id: 'ring', honest: true }, { t: 'mail', a: 'go' });
    k.on({ on: 'mail', id: 'aboard', honest: true }, { t: 'mail', a: 'back', d: 0.35 });
    k.drop(345, 418, { stand: [335, 425], t: 0.45 });
    k.teeth(836, 520, 24, 40, 'left', [420, 520], 0.9, { on: 'mail' }, { d: 0.35, off: 0.9 });
    k.icicle(620, { on: 'mail' }, { d: 0.75 });
    k.pop(860, 920, { x: 760, y: [300, 562] });
    k.drop(960, 1050, 930);
    k.slam(1070, 80, 1055, { back: 0.35 });
  }, ['The slab comes when called and leaves almost at once. It is slippery.', 'Hop the spikes on the way over and jump long off the far end.'],
  'Call the slab, step on, hop the flying spikes while it carries you back, then leap the landing spikes, the hole and the block.', { route: [[310, 528], [320, 536, 'mail', 'atEnd', 1], [480, 536]] }),

  r(10, 'Penguin Logic', 3, k => {
    k.start(620); k.ice(40, 1240); k.exit(80);
    k.on({ x: 300, dir: -1, id: 'gone' }, { t: 'exit', a: 'move', p: { to: [80, -120], dur: 0.25 } }, { t: 'exit', a: 'move', p: { to: [1160, -120], dur: 0.4 }, d: 0.26 }, { t: 'exit', a: 'move', p: { to: [1160, 504], dur: 0.35 }, d: 0.68 });
    k.pop(440, 500, { x: 540, dir: -1 }, { off: 1.6 });
    k.drop(130, 240, { x: 285, dir: -1 }, { d: 0.05 });
    k.pop(500, 580, { x: 420, dir: 1, after: 'gone' }, { d: 0.05 });
    k.drop(700, 800, { x: 665, dir: 1, after: 'gone' });
    k.ball(1200, 560, -330, { x: 760, dir: 1, after: 'gone' }, { d: 0.1 });
    k.drop(1040, 1130, { x: 1010, dir: 1, after: 'gone' });
  }, ['The gate can fly. You cannot. Go and find where it landed.', 'Turn around early: the floor by the left wall is not safe.'],
  'Chase the gate left over the spikes, turn before the hole, then run right over spikes, a hole, a snowball and one last drop.', { route: [[290, 536]] }),

  r(11, 'Double Crack', 4, k => {
    k.start(120); k.floor(40, 260); k.ice(260, 1060); k.floor(1060, 1240); k.exit(1184);
    k.drop(260, 360, { on: 'a' }, { id: 'a', d: 0.35 }); k.drop(420, 520, { on: 'a' }, { d: 0.15 });
    k.drop(520, 600, { land: [520, 610] }, { d: 0.22 }); k.drop(690, 780, { land: [520, 700] }, { d: 0.25 });
    k.pop(600, 640, { x: 570 }, { d: 0.02, off: 0.7 });
    k.drop(780, 860, { land: [780, 870] }, { d: 0.2 }); k.drop(940, 1060, { land: [780, 940] }, { d: 0.2 });
    k.pop(1060, 1105, { x: 960, y: [300, 562] });
    k.drop(1110, 1176, { land: [1106, 1180] }, { d: 0.02 });
  }, ['Every sheet you crack cracks another one further on.', 'Take each hole at a run. Land, slide a little, jump again.'],
  'Three times over: cross the cracking sheet, leap the one that broke ahead, and finish over the spikes and the last drop.'),

  r(12, 'Cold Conveyor', 4, k => {
    k.start(120); k.floor(40, 200); k.ice(200, 380); k.pit(380, 960); k.ice(960, 1240); k.exit(1170);
    k.belt('b1', 380, 260, -150); k.belt('b2', 740, 220, 170);
    k.pop(330, 378, 290, { off: 1.1 });
    k.on(560, { t: 'b1', a: 'set', p: { speed: 240 } });
    k.pop(590, 638, { x: 555 }, { d: 0.05, off: 0.9 });
    k.press('p1', 820, 60, { rest: 0.9, down: 0.16, hold: 0.25, up: 0.3 });
    k.on({ x: 890, y: [400, 562] }, { t: 'b2', a: 'set', p: { speed: -240 } });
    k.pop(960, 1010, 880);
    k.drop(1070, 1150, { land: [1005, 1120] }, { d: 0.03 });
  }, ['Ice, then belts, then ice. The belts swap sides on you.', 'Jump early off the first belt, time the press and do not touch down near the edge.'],
  'Slide over the spikes, push up the belt and jump before it surges, pass the press and leap the edge spikes and the last drop.'),

  r(13, 'Frozen Hinge', 4, k => {
    k.start(200); k.floor(40, 160); k.ice(160, 1240); k.box(880, 80, 20, 280); k.exit(1170);
    k.ent({ type: 'gate', id: 'door', x: 880, y: 360, w: 20, h: 200 });
    k.ent({ type: 'ratchet', id: 'hinge', px: 620, py: 440, len: 116, a0: 90, step: -90 });
    k.ent({ type: 'lever', id: 'left', x: 60, y: 530, actions: [{ t: 'hinge', on: 'notch' }] });
    k.on({ ev: 'on:left', id: 'free', honest: true }, { t: 'door', a: 'open', d: 0.3 });
    k.drop(180, 280, { x: 165, dir: 1, after: 'free' }, { d: 0.03 });
    k.icicle(420, { x: 290, dir: 1, after: 'free' });
    k.on({ x: 575, dir: 1, after: 'free' }, { t: 'hinge', a: 'notch', d: 0.3 });
    k.pop(700, 760, { x: 655, after: 'free' });
    k.on({ x: 700, after: 'free' }, { t: 'door', a: 'close', d: 0.95 });
    k.pop(905, 960, 865, { d: 0.05, off: 0.9 });
    k.ball(1200, 560, -300, 890, { d: 0.1 });
    k.drop(1060, 1150, 1035);
  }, ['The lever behind you frees the arm and opens the door. The floor there does not like you.', 'The arm swings again as you pass, and the door will not wait.'],
  'Pull the lever, leap the hole, slip under the arm before it turns, clear the spikes and the door, then the snowball and the drop.', { route: [[72, 536], [330, 536]] }),

  r(14, 'Thin Edge', 4, k => {
    k.start(100); k.floor(40, 200); k.pit(200, 1060); k.floor(1060, 1240, 440); k.exit(1184, 440);
    k.ent({ type: 'ice', x: 260, y: 520, w: 200, h: 160 }); k.box(540, 470, 70, 210); k.ent({ type: 'ice', x: 690, y: 500, w: 200, h: 180 }); k.box(950, 450, 60, 230);
    k.pop(260, 300, 190, { top: 520, off: 1.0 });
    k.pop(410, 458, { x: 360, y: [350, 522] }, { top: 520, d: 0.18, off: 1.2 });
    k.pop(540, 574, { stand: [530, 620], t: 0.35 }, { top: 470 });
    k.teeth(1216, 420, 24, 60, 'left', [240, 420], 2.4, { land: [530, 620], y: [400, 500] }, { d: 0.1 });
    k.pop(835, 888, { land: [690, 835], y: [400, 520] }, { top: 500, d: 0.26 });
    k.pop(1060, 1092, { x: 960, y: [250, 452] }, { top: 440 });
    k.drop(1105, 1175, { land: [1096, 1180], y: [300, 442] }, { top: 440, d: 0.02 });
  }, ['Rough ledges hold you. Icy ones throw you at their far edge.', 'Jump off the ice sooner than you want to. Do not rest on the narrow ledges.'],
  'Hop ice, ledge, ice, ledge: jump early on the ice, dodge the flying spikes, and clear the edge spikes at the top.'),

  r(15, 'Falling Curtain', 4, k => {
    k.start(120); k.floor(40, 360); k.pit(360, 470); k.ice(470, 720); k.pit(720, 860); k.ice(860, 1240); k.exit(1150);
    k.wind('w1', 300, 80, 260, 640, -80); k.wind('w2', 640, 80, 300, 640, 150); k.wind('w3', 940, 80, 300, 640, -90);
    k.on({ jump: [250, 380] }, { t: 'w1', a: 'on', d: 0.1 }, { t: 'w1', a: 'off', d: 0.9 });
    k.drop(290, 358, { stand: [250, 360], t: 0.4 });
    k.pop(478, 515, { x: 400, y: [300, 562] }, { off: 1.2 });
    k.icicle(620, 510);
    k.on({ jump: [600, 740] }, { t: 'w2', a: 'on' });
    k.pop(985, 1025, { x: 800, y: [300, 562] });
    k.on({ x: 880 }, { t: 'w2', a: 'off' }, { t: 'w3', a: 'on', d: 0.1 });
    k.drop(1078, 1136, 1056);
  }, ['The wind waits until you are in the air.', 'First gust pushes back, second pushes on. Jump late, then short, then hard.'],
  'Jump from the very edge against the first gust, let the second carry a short hop, then fight the third over the spikes and the drop.'),

  r(16, 'Snowplow', 4, k => {
    k.start(200); k.ice(40, 1240); k.box(380, 500, 60, 60); k.box(720, 480, 60, 80); k.exit(1184);
    k.avalanche(-160, 1040, 235, { x: 240 }, { id: 'plow', d: 0.1 });
    k.pop(445, 500, { x: 400, y: [300, 502] }, { d: 0.05 });
    k.drop(580, 670, 550);
    k.icicle(735, 600, { d: 0.05 });
    k.pop(782, 830, { x: 725, y: [300, 482] });
    k.drop(910, 1000, 880);
    k.pop(1010, 1060, 890, { d: 0.35 });
    k.drop(1100, 1176, 1085);
  }, ['Something large is behind you. It does not slow down.', 'Jump long off both blocks. There is no time to stop anywhere.'],
  'Run the whole way: over the block and spikes, the hole, the second block and spikes, then hole, spikes, drop and gate.'),

  r(17, 'Thermal Relay', 4, k => {
    k.start(120); k.floor(40, 360); k.pit(360, 620); k.floor(620, 820); k.pit(820, 1060); k.floor(1060, 1240); k.exit(1184);
    k.plate('hot', 250); k.plate('cold', 720);
    k.block('A', 360, 560, 260, 120, { time: 0.9 }); k.block('B', 820, 560, 240, 120, { time: 0.9 });
    k.on({ press: 'hot', id: 'hot' }, { t: 'A', a: 'melt', d: 0.1 });
    k.on({ x: 340, id: 'near', after: 'hot', rearm: true, honest: true }, { t: 'A', a: 'freeze', d: 0.9 });
    k.icicle(480, 380);
    k.on({ x: 420 }, { t: 'A', a: 'melt', d: 0.25 });
    k.pop(620, 670, 520, { off: 1.4 });
    k.ball(44, 560, 330, 640, { size: 30 });
    k.on({ press: 'cold', id: 'cold' }, { t: 'B', a: 'melt' });
    k.on({ x: 850, y: [380, 562] }, { t: 'B', a: 'melt', d: 0.15 });
    k.pop(1060, 1105, { x: 960, y: [300, 600] });
    k.drop(1110, 1178, { land: [1100, 1180] }, { d: 0.02 });
  }, ['The pads are heaters. You do not want either of them.', 'Hop over both pads and run: each ice bridge starts to melt once you are on it.'],
  'Jump the first pad, run the melting bridge past the icicle, jump the spikes and second pad, and race the second bridge to the gate.'),

  r(18, 'Freeze and Release', 4, k => {
    k.start(100); k.floor(40, 220); k.pit(220, 1080); k.floor(1080, 1240); k.exit(1184);
    const pad = (id, x, y, w, t) => { k.block(id, x, y, w, 40, { time: t }); k.on({ on: id }, { t: id, a: 'melt', d: 0.12 }); };
    pad('p1', 300, 540, 110, 0.5); pad('p2', 500, 500, 100, 0.45); pad('p3', 690, 540, 100, 0.4); pad('p4', 890, 510, 100, 0.4);
    k.pop(180, 218, 160, { off: 0.9 });
    k.on({ x: 420, y: [250, 560] }, { t: 'p3', a: 'melt' }, { t: 'p3', a: 'freeze', d: 0.75 });
    k.teeth(1216, 440, 24, 50, 'left', [240, 440], 2.0, { on: 'p2' }, { d: 0.1 });
    k.icicle(735, { on: 'p2' }, { d: 0.7 });
    k.pop(1080, 1125, { x: 930, y: [250, 520] });
    k.drop(1128, 1180, { land: [1110, 1184] }, { d: 0.02 });
  }, ['Nothing here stays frozen under your feet for long.', 'The third block melts early and comes back. Wait one beat on the second.'],
  'Hop from block to block as each one melts, pause a beat before the third, duck the flying spikes and jump past the edge spikes.', {}),

  r(19, 'Last Glacier', 5, k => {
    k.start(120); k.floor(40, 200); k.ice(200, 520); k.pit(520, 620); k.ice(620, 1240); k.exit(1184);
    k.pop(320, 370, 280, { off: 1.0 });
    k.drop(420, 518, { land: [372, 500] }, { d: 0.12 });
    k.pop(632, 676, 500, { off: 1.0 });
    k.press('p1', 780, 70, { rest: 1.1, down: 0.16, hold: 0.25, up: 0.3 });
    k.on(700, { t: 'p1', a: 'boost', p: { mult: 1.6, time: 3 } });
    k.wind('w', 840, 80, 400, 640, -130);
    k.on({ x: 860 }, { t: 'w', a: 'on' });
    k.pop(915, 955, 875, { off: 1.1 });
    k.ball(1200, 560, -320, 930, { d: 0.05, size: 28 });
    k.drop(1090, 1172, 1068);
  }, ['Everything you learned here, one after another.', 'Keep your speed over the pit, wait once for the press, then fight the wind.'],
  'Hop the spikes, leave the breaking sheet early, clear pit and spikes, time the press, then push through wind, spikes and snowball.'),

  r(20, 'Avalanche Escape', 5, k => {
    k.start(200); k.floor(40, 300); k.ice(300, 1120); k.floor(1120, 1260);
    // stage 1: the slope lets go
    k.avalanche(-160, 1000, 225, 260, { id: 'av1', d: 0.1 });
    k.pop(480, 540, 430); k.drop(640, 740, 610); k.icicle(850, 700); k.pop(900, 960, { x: 860 }); k.drop(1000, 1070, { land: [955, 1040] }, { d: 0.02 });
    k.flag(1160);
    // stage 2: broken ice over the gorge
    k.pit(1260, 2140);
    k.ent({ type: 'ice', x: 1320, y: 560, w: 160, h: 120 }); k.block('m1', 1560, 540, 120, 40, { time: 0.6 }); k.ent({ type: 'ice', x: 1760, y: 520, w: 150, h: 160 }); k.block('m2', 1990, 540, 110, 40, { time: 0.6 });
    k.avalanche(900, 2040, 215, 1270, { id: 'av2', d: 0.25 });
    k.pop(1320, 1360, 1240, { off: 0.9 });
    k.on({ on: 'm1' }, { t: 'm1', a: 'melt', d: 0.12 }); k.on({ on: 'm2' }, { t: 'm2', a: 'melt', d: 0.12 });
    k.pop(1862, 1908, { x: 1790, y: [300, 522] }, { top: 520, d: 0.1 });
    k.icicle(2040, { x: 1900, y: [200, 522] }, { d: 0.05 });
    k.floor(2140, 2420); k.pop(2140, 2190, 2030, { off: 1.5 });
    k.flag(2300);
    // stage 3: the long run home
    k.ice(2420, 3640); k.exit(3560);
    k.avalanche(2040, 3420, 238, 2400, { id: 'av3', d: 0.1 });
    k.ball(3000, 560, -260, 2440, { size: 36 }); k.drop(2640, 2740, 2610); k.pop(2830, 2890, { land: [2745, 2860] }, { d: 0.22 });
    k.wind('w', 2900, 80, 320, 640, 140); k.on(2920, { t: 'w', a: 'on' });
    k.drop(3000, 3130, 2965); k.icicle(3240, 3135); k.pop(3290, 3350, 3245);
    k.drop(3440, 3540, 3412);
  }, ['Do not stop. The snow is only slightly slower than you.', 'Flags are safe. Between them every jump is a long one, and the ice gives way right behind you.'],
  'Outrun three avalanches: spikes, holes and icicles; melting stepping stones; then snowball, wind and the last drop. Flags after stages 1 and 2.', { width: 3680, finale: true }),
  ],
};
