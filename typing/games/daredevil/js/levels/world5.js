// WORLD 5 — GRAVITY GONE WRONG. The last world. Original rooms for Daredevil. Theme: down is a suggestion, and it keeps changing its mind.
// Same design rule as Worlds 1-4: nothing announces a trap, traps chain, every trap repeats exactly. See kit.js for the pieces.
import { room } from './kit.js';
const r = (num, name, diff, build, hints, solution, extra) => room(5, 'w5-' + String(num).padStart(2, '0'), num, name, diff, build, hints, solution, extra);
const UP = [80, 240], LOW = [400, 562];   // height bands: walking on the ceiling / on the floor

export const WORLD5 = {
  id: 5, name: 'Gravity Gone Wrong', tag: 'Gravity',
  palette: { bg: '#ece6f7', bg2: '#dcd2ef', terrain: '#37285a', edge: '#6a559b', ink: '#170f2b', hazard: '#dd3f56', hazardDark: '#94233a', goal: '#fffdf5', band: '#1f9f82', text: '#170f2b' },
  levels: [
  r(1, 'Up Is Down', 3, k => {
    k.start(120); k.floor(40, 560); k.pit(560, 940); k.floor(940, 1240); k.roof(0, 1280); k.exit(1180);
    k.line('g1', 410, 'u'); k.line('g2', 880, 'd');
    k.pop(330, 385, 290, { off: 1 });
    k.cpop(655, 710, 590);
    k.rdrop(765, 845, 735);
    k.pop(1010, 1060, 900, { off: 1.2 });
    k.drop(1090, 1168, { x: 1050 }, { d: 0.05 });
  }, ['The green line turns gravity over. The ceiling has the same manners as the floor.', 'Upside down, jump as normal: spikes, then a hole. Land early on the way back.'],
  'Jump the spikes, cross the line, hop the ceiling spikes and the hole, fall back down and jump the last drop.'),

  r(2, 'Two Floors', 4, k => {
    k.start(70); k.floor(40, 340); k.pit(340, 620); k.floor(620, 960); k.pit(960, 1080); k.floor(1080, 1240); k.roof(0, 620); k.rpit(620, 920); k.roof(920, 1280);
    k.cexit(1180); k.line('a', 230, 'u'); k.line('b', 590, 'd'); k.line('c', 860, 'u');
    k.pop(160, 205, 128, { off: 0.9 });
    k.cpop(490, 545, 400, { off: 1.3 });
    k.drop(735, 815, 660);
    k.croll(1200, -260, 900, { d: 0.1 });
    k.on({ x: 1130, y: UP }, { t: 'exit', a: 'move', p: { to: [1090, 504], dur: 0.3 } }, { t: '@grav', a: 'set', p: { to: 'd' }, d: 0.1 });
    k.pop(1140, 1238, { x: 1130, y: UP }, { d: 0.3, off: 1.4 });
  }, ['Floor, ceiling, floor, ceiling. Each line only works one way.', 'At the end you both come down. Steer left on the way.'],
  'Alternate floor and ceiling through three lines, hopping spikes and a hole, then fall with the gate and steer left into it.'),

  r(3, 'Sideways Welcome', 4, k => {
    k.start(120); k.floor(40, 1240); k.box(440, 200, 360, 24); k.exit(470, 200);
    k.field('right', 900, 210, 340, 350, 'r'); k.field('left', 820, 80, 420, 130, 'l');
    k.pop(330, 390, 290, { off: 0.9 });
    k.drop(560, 650, 525);
    k.pop(760, 810, { land: [655, 780] }, { d: 0.2, off: 0.9 });
    k.wpop('r', 400, 450, { x: 1190, w: 50, y: [470, 500] });
    k.wpop('r', 260, 310, { x: 1190, w: 50, y: [345, 375] });
    k.slab(620, 200, 90, { x: 735, y: [80, 205] }, { h: 24, d: 0.02 });
    k.pop(520, 560, { x: 600, y: [80, 205] }, { top: 200, d: 0.1, off: 0.9 });
  }, ['In the arrows, the right wall is the floor. Keep holding right to run up it.', 'Jump the wall spikes twice. Above, gravity throws you left to the shelf.'],
  'Clear the floor, fall onto the right wall, run up it over two spike rows, then ride left to the shelf and leap its hole and spikes.', { route: [[870, 536], [1216, 480], [1216, 240], [760, 176]] }),

  r(4, 'Gravity Pocket', 4, k => {
    k.start(120); k.floor(40, 300); k.pit(300, 640); k.floor(640, 780); k.pit(780, 1060); k.floor(1060, 1240); k.exit(1184);
    k.box(260, 220, 420, 40); k.box(740, 280, 360, 40);
    k.field('p1', 300, 260, 330, 300, 'u'); k.field('p2', 780, 320, 270, 240, 'u');
    k.pop(215, 265, 180, { off: 0.9 });
    k.cpop(470, 530, 395, { top: 260, off: 1.4 });
    k.drop(690, 745, { land: [640, 760] }, { d: 0.12 });
    k.cpop(870, 935, 800, { top: 320 });
    k.cpop(985, 1040, 950, { top: 320 });
    k.pop(1060, 1125, 1020, { off: 1.2 });
    k.drop(1126, 1182, { land: [1040, 1240] }, { d: 0.02 });
  }, ['The arrows only hold you inside their box.', 'Walk under the shelves. Steer in the air: the first landing spot is the wrong one.'],
  'Float up to each shelf, jump its spikes upside down, and steer past the spikes when you drop out.'),

  r(5, 'Heavy Step', 4, k => {
    k.start(120); k.floor(40, 1240); k.exit(1184);
    k.field('h1', 340, 80, 420, 480, 'd', { scale: 1.7 });
    k.pop(230, 280, 195, { off: 0.9 });
    k.drop(430, 490, 405);
    k.pop(560, 592, 535, { off: 0.9 });
    k.slam(650, 70, 625, { back: 0.35 });
    k.field('h2', 860, 80, 180, 480, 'd', { scale: 1.7, on: false }); k.on({ jump: [780, 900] }, { t: 'h2', a: 'on' });
    k.drop(850, 910, 825);
    k.pop(960, 992, { land: [905, 960] }, { d: 0.1 });
    k.drop(1090, 1170, 1066);
  }, ['Heavy air cuts your jumps in half. Take off at the very edge.', 'It gets heavy a second time without asking. Jump late there too.'],
  'Short, late jumps over the hole and spikes, bait the block, then two more heavy hops and a normal leap to the gate.'),

  r(6, 'Light Step', 4, k => {
    k.start(120); k.floor(40, 260); k.pit(260, 520); k.floor(520, 650); k.pit(650, 860); k.floor(860, 1240); k.roof(0, 1280); k.exit(1184);
    k.box(380, 80, 40, 180); k.box(700, 80, 40, 170);
    k.ent({ type: 'spikes', dir: 'down', x: 380, y: 260, w: 40 }); k.ent({ type: 'spikes', dir: 'down', x: 700, y: 250, w: 40 });
    k.pop(520, 555, 330, { off: 1.6 });
    k.drop(605, 650, { stand: [540, 660], t: 0.35 });
    k.teeth(1216, 380, 24, 60, 'left', [300, 380], 2.4, { jump: [530, 675] }, { d: 0.05 });
    k.pop(860, 930, { x: 760, y: [80, 562] }, { off: 1.3 });
    k.turn({ x: 1000 }, null, { scale: 1.6 });
    k.drop(1060, 1140, 1030);
  }, ['You jump twice as high and hang twice as long. A tap is often enough.', 'Under the spikes keep jumps low. Near the gate the air stops being light.'],
  'Float over both pits under the hanging spikes, dodge the flying teeth, land past the spikes and make one heavy jump at the end.', { gravityScale: 0.5 }),

  r(7, 'Anchor Point', 4, k => {
    k.start(120); k.floor(40, 480); k.pit(480, 760); k.floor(760, 1240); k.roof(0, 1280); k.exit(1184);
    k.turn({ x: 290, honest: true }, 'u');
    k.cpop(485, 540, 400, { off: 1.2 });
    k.rdrop(600, 670, 575);
    k.line('anchor', 700, 'd', { h: 110 });
    k.pop(830, 890, 720, { d: 0.25, off: 1.0 });
    k.turn({ x: 905, y: LOW }, 'u', { d: 0.03 });
    k.rdrop(1000, 1110, { x: 960, y: [80, 540] }, { d: 0.35 });
    k.line('anchor2', 1150, 'd', { h: 110 });
    k.pop(1120, 1178, { x: 1140, y: UP }, { d: 0.35, off: 0.8 });
  }, ['Gravity lets go of you without a sign. The short green lines bring it back.', 'The second time you float up, be ready to jump the hole above you.'],
  'Get thrown to the ceiling twice; hop the spikes, take each short line back down and steer past what is waiting below.'),

  r(8, 'Flip Gate', 5, k => {
    k.start(100); k.floor(40, 1240); k.roof(0, 1280); k.exit(1184);
    k.line('a', 220, 'flip'); k.line('b', 500, 'flip'); k.line('c', 780, 'flip'); k.line('d', 1000, 'flip');
    k.cpop(385, 440, { x: 300, y: [80, 562] }, { off: 1.1 });
    k.drop(660, 750, { x: 560 }, { d: 0.1 });
    k.pop(600, 650, { x: 530, y: [80, 562] }, { d: 0.1, off: 0.8 });
    k.rdrop(900, 985, { x: 860 }, { d: 0.1 });
    k.croll(1200, -280, { x: 800 }, { d: 0.2 });
    k.drop(1110, 1178, { x: 1050 }, { d: 0.2 });
  }, ['Every line turns you over, every time, in both directions.', 'Look at where you will land, not at where you are.'],
  'Four flips: steer each landing past spikes and holes, hop the ceiling saw, and leap the last drop.'),

  r(9, 'Falling Up', 4, k => {
    k.start(100); k.floor(40, 380); k.pit(380, 1000); k.floor(1000, 1240); k.roof(0, 1280); k.exit(1184);
    k.ent({ type: 'slider', id: 'raft', style: 'float', x: 780, y: 640, w: 130, h: 20, to: [780, 380], dur: 1.0 });
    const l = k.line('g', 300, 'u'); k.on({ x: 304 }, { t: 'raft', a: 'go', d: 0.1 });
    k.cpop(470, 520, { x: 435, y: UP }, { off: 0.9 });
    k.rdrop(600, 690, { x: 575, y: UP });
    k.line('h', 760, 'd'); k.on({ x: 772, y: [80, 420] }, { t: 'raft', a: 'back', d: 0.55 });
    k.teeth(1216, 340, 24, 50, 'left', [420, 340], 1.6, { on: 'raft' }, { off: 1.6 });
    k.pop(1000, 1050, { x: 890, y: [200, 620] }, { off: 1.1 });
    k.drop(1090, 1172, { land: [1040, 1130] }, { d: 0.05 });
  }, ['When you go up, so does the raft.', 'It sinks again once you are back. Jump off it quickly, over the teeth.'],
  'Flip up with the raft, cross the ceiling, drop onto it, hop the teeth and leap off before it sinks.'),

  r(10, 'Midair Mail', 4, k => {
    k.start(100); k.floor(40, 320); k.pit(320, 1000); k.floor(1000, 1240); k.exit(1184);
    k.field('z1', 330, 330, 110, 230, 'u'); k.field('z2', 660, 360, 110, 200, 'u');
    k.pop(200, 250, 165, { off: 0.9 });
    k.box(530, 520, 100, 160);
    k.pop(530, 560, { x: 455, y: [200, 520] }, { top: 520, off: 1.0 });
    k.on({ x: 600, y: [200, 560] }, { t: 'z2', a: 'off', d: 1.3 }, { t: 'z2', a: 'on', d: 2.6 });
    k.teeth(1216, 330, 24, 50, 'left', [440, 330], 1.9, { land: [520, 640], y: [400, 522] }, { d: 0.1, off: 1.9 });
    k.pop(1000, 1050, { x: 820, y: [100, 562] }, { off: 1.2 });
    k.drop(1090, 1172, { land: [1040, 1130] }, { d: 0.05 });
  }, ['Fall into the arrows on purpose. They throw you up and out.', 'Rest on the pillar only for a moment: the second throw does not stay open.'],
  'Bounce through the first field to the pillar, leap into the second straight away, and land long past the spikes.'),

  r(11, 'Bounce and Flip', 4, k => {
    k.start(100); k.floor(40, 420); k.pit(420, 780); k.floor(780, 1240); k.roof(0, 1280); k.exit(1184);
    k.box(560, 280, 40, 400);
    k.spring(330, 44, 1150); k.field('top', 380, 80, 330, 160, 'u');
    k.pop(200, 250, 165, { off: 0.9 });
    k.cpop(490, 540, 420, { off: 1.4 });
    k.rdrop(610, 690, 575);
    k.pop(790, 840, { x: 715, y: [80, 562] }, { d: 0.2, off: 0.9 });
    k.spring(940, 44, 1150, 560, { id: 's2' });
    k.field('top2', 940, 80, 180, 200, 'u', { on: false }); k.on({ x: 930 }, { t: 'top2', a: 'on' });
    k.cpop(1010, 1060, { x: 985, y: UP }, { off: 1.2 });
    k.pop(1130, 1180, { x: 1090, y: UP }, { d: 0.25, off: 0.8 });
    k.drop(1060, 1150, { x: 1030, y: LOW });
  }, ['The spring throws you into the arrows, and the arrows keep you.', 'Avoid the second spring if you can.'],
  'Spring into the field, cross the ceiling over the wall, drop past the spikes and jump clear over the second spring.'),

  r(12, 'Switchback', 4, k => {
    k.start(200); k.floor(40, 1240); k.roof(0, 1280); k.box(40, 310, 1000, 24); k.cexit(90);
    k.line('turn', 1180, 'u');
    k.pop(420, 480, 385);
    k.drop(620, 710, 590);
    k.pop(850, 900, { land: [712, 860] }, { d: 0.2 });
    k.teeth(1216, 536, 24, 24, 'left', [60, 536], 6.5, 930, {});
    k.cpop(900, 950, { x: 985, dir: -1, y: UP });
    k.rdrop(640, 730, { x: 765, dir: -1, y: UP });
    k.croll(60, 260, { x: 560, dir: -1, y: UP }, { d: 0.05 });
    k.rdrop(180, 270, { x: 300, dir: -1, y: UP });
  }, ['The gate is above where you started. The way there is the way back.', 'On the ceiling, the traps wait for someone running left.'],
  'Run right along the floor, flip at the far line, then run back left across the ceiling over spikes, holes and a saw.', { route: [[1150, 536], [1100, 80]] }),

  r(13, 'Ceiling Track', 5, k => {
    k.start(100); k.floor(40, 420); k.pit(420, 1040); k.floor(1040, 1240); k.roof(0, 460); k.rpit(460, 1000); k.roof(1000, 1280); k.exit(1184);
    k.line('g', 220, 'u');
    k.ent({ type: 'mover', id: 'm1', x: 480, y: 60, w: 140, path: [[480, 60], [590, 60]], speed: 110, mode: 'auto', endWait: 0.2 });
    k.ent({ type: 'mover', id: 'm2', x: 870, y: 60, w: 120, path: [[870, 60], [750, 60]], speed: 110, mode: 'auto', endWait: 0.2 });
    k.cpop(405, 455, { x: 375, y: UP }, { off: 0.9 });
    k.teeth(1216, 104, 24, 40, 'left', [60, 104], 3.4, { on: 'm1' }, { d: 0.4 });
    k.cpop(1000, 1045, { x: 850, y: UP });
    k.line('h', 1080, 'd');
    k.pop(1110, 1176, { x: 1085, y: [80, 400] }, { d: 0.3, off: 0.6 });
  }, ['The shelves under the ceiling carry you like any other.', 'Teeth come along the track. Jump away from the ceiling.'],
  'Flip, hop the spikes to the first shelf, jump the teeth, change shelves, clear the edge spikes and wait out the last ones.', { route: [[430, 80], [560, 80, '@still', 0, 1], [810, 80, '@still', 0, 1], [1060, 80]] }),

  r(14, 'Opposing Fields', 5, k => {
    k.start(100); k.floor(40, 300); k.pit(300, 1020); k.floor(1020, 1240); k.exit(1184);
    k.box(260, 200, 280, 40); k.box(700, 200, 300, 40); k.box(560, 520, 90, 160);
    k.field('u1', 300, 240, 220, 320, 'u'); k.field('d1', 540, 240, 130, 320, 'd', { scale: 1.6 }); k.field('u2', 690, 240, 290, 320, 'u');
    k.pop(205, 255, 170, { off: 0.9 });
    k.cpop(420, 465, { x: 385, y: [220, 400] }, { top: 240, off: 0.9 });
    k.pop(560, 594, { x: 530, y: [220, 522] }, { top: 520, d: 0.1, off: 0.9 });
    k.slab(780, 200, 80, { x: 757, y: [220, 400] }, { h: 40, to: [780, -100] });
    k.cpop(900, 945, { land: [858, 930], y: [220, 400] }, { top: 240, d: 0.1 });
    k.pop(1020, 1065, { x: 975, y: [220, 562] }, { off: 1.1 });
    k.drop(1100, 1174, { land: [1055, 1140] }, { d: 0.05 });
  }, ['Look at both sets of arrows before you leave the ground.', 'The heavy field drops you straight down onto the pillar. Do not stay on it.'],
  'Up to the shelf, over the spikes, straight down to the pillar, up to the second shelf and across its gap, then down and out.'),

  r(15, 'Rotating Room', 5, k => {
    k.start(420); k.floor(40, 1240); k.roof(0, 1280); k.box(300, 300, 24, 260); k.exit(200);
    k.field('r', 940, 220, 300, 340, 'r'); k.field('u', 330, 80, 910, 140, 'u');
    k.pop(600, 650, 565, { off: 0.9 });
    k.drop(760, 850, 725);
    k.wpop('r', 380, 430, { x: 1190, w: 50, y: [450, 480] });
    k.cpop(980, 1035, { x: 1070, dir: -1, y: UP });
    k.rdrop(740, 830, { x: 865, dir: -1, y: UP });
    k.cpop(560, 610, { land: [620, 745], y: UP }, { d: 0.12 });
    k.field('l', 40, 80, 250, 380, 'l', { on: false }); k.on({ x: 325, dir: -1, y: [80, 300] }, { t: 'l', a: 'on' });
    k.wpop('l', 300, 350, { x: 40, w: 50, y: [80, 270] }, { off: 1.5 });
    k.drop(110, 190, { x: 40, w: 60, y: [440, 470] });
  }, ['Floor, right wall, ceiling, left wall. Your feet always point at the arrows.', 'Hold right up the wall, then left along the ceiling. On the left wall, right means down.'],
  'Run a full lap: floor, up the right wall, back along the ceiling, down the left wall to the gate behind the start.', { route: [[900, 536], [1216, 300], [1100, 80], [400, 80], [64, 300]] }),

  r(16, 'Weight Shift', 4, k => {
    k.start(100); k.floor(40, 1240); k.roof(0, 1280); k.exit(1184);
    const wall = (id, x) => k.ent({ type: 'slider', id, style: 'float', x, y: 400, w: 40, h: 160, to: [x, 80], dur: 0.5 });
    wall('w1', 480); wall('w2', 900); k.plate('p1', 300); k.plate('p2', 700);
    k.on({ press: 'p1', id: 'p1x', honest: true }, { t: 'w1', a: 'go' });
    k.on({ x: 450, after: 'p1x' }, { t: 'w1', a: 'back', d: 0.12 });
    k.pop(385, 435, { press: 'p1' }, { d: 0.1, off: 1.2 });
    k.drop(570, 650, { x: 545 });
    k.on({ press: 'p2', id: 'p2x', honest: true }, { t: 'w2', a: 'go', d: 0.2 });
    k.turn({ press: 'p2' }, 'u', { d: 0.25 });
    k.cpop(780, 850, { press: 'p2' }, { d: 0.4, off: 1.2 });
    k.line('home', 1000, 'd');
    k.on({ x: 700, y: UP, honest: true }, { t: 'w2', a: 'back' });
    k.pop(1140, 1238, 1000, { d: 0.4, off: 1.0 });
    k.drop(1070, 1135, { land: [1010, 1140] }, { d: 0.12 });
  }, ['Each pad makes one wall weigh nothing. Neither stays that way.', 'The second pad works on you as well. Go over the wall, not under it.'],
  'First pad: hop the spikes and slip under the wall before it drops. Second pad: float up, pass above the wall and come down running.'),

  r(17, 'Orbit Shelf', 4, k => {
    k.start(100); k.floor(40, 360); k.pit(360, 960); k.floor(960, 1240); k.exit(1184);
    k.orbit('o1', 660, 480, 170, 110, 0.8, 100); k.orbit('o2', 660, 480, 170, 110, 0.8, 280);
    k.field('pull', 480, 80, 360, 480, 'd', { scale: 0.7 });
    k.pop(235, 285, 200, { off: 0.9 });
    k.drop(300, 358, { stand: [290, 365], t: 2.4 });
    k.teeth(1216, 340, 24, 50, 'left', [360, 340], 2.0, { on: 'o1' }, { d: 1.7, off: 2.0 });
    k.teeth(1216, 340, 24, 50, 'left', [360, 340], 2.0, { on: 'o2' }, { d: 1.7, off: 2.0 });
    k.pop(960, 1010, { x: 860, y: [100, 600] }, { off: 1.2 });
    k.drop(1060, 1165, { land: [1005, 1110] }, { d: 0.06 });
  }, ['Two shelves circle the hub. Board one as it comes round to you.', 'Ride over the top, jump the teeth, and jump long at the far side.'],
  'Hop the spikes, board a shelf, ride it round past the teeth and leap long over the edge spikes and the last drop.', { route: [[500, 440, '@still', 0, 1], [660, 286, 'o1', 'a', 4.6], [1030, 536]] }),

  r(18, 'Float Chamber', 4, k => {
    k.start(100); k.floor(40, 300); k.pit(300, 1000); k.floor(1000, 1240); k.exit(1184);
    k.box(420, 480, 80, 200); k.box(640, 420, 70, 260); k.box(840, 500, 70, 180);
    k.press('p1', 520, 90, { rest: 1.3, down: 0.3, hold: 0.3, up: 0.5, top: 470 });
    k.pop(195, 245, 150, { off: 1.2 });
    k.pop(420, 455, { x: 340, y: [100, 562] }, { top: 480, off: 1.5 });
    k.pop(640, 674, { stand: [630, 720], t: 0.35 }, { top: 420 });
    k.teeth(1216, 330, 24, 60, 'left', [330, 330], 2.4, { land: [630, 720], y: [300, 422] }, { d: 0.1 });
    k.on({ x: 760, y: [80, 562] }, { t: '@grav', a: 'set', p: { scale: 1 } });
    k.pop(1000, 1050, { x: 920, y: [100, 562] }, { off: 1.2 });
    k.drop(1090, 1172, { land: [1045, 1130] }, { d: 0.05 });
  }, ['Tap for a small hop, hold for a very long one.', 'The floating stops after the tall pillar. Plan for an ordinary landing.'],
  'Float pillar to pillar past the press and teeth, then lose the lightness mid-jump and finish with two normal leaps.', { gravityScale: 0.55 }),

  r(19, 'Four Corners', 5, k => {
    k.start(420); k.floor(40, 1240); k.roof(0, 1280); k.box(380, 290, 480, 24); k.exit(560, 290);
    k.field('r', 960, 230, 280, 330, 'r'); k.line('up', 1100, 'u', { h: 150 }); k.field('l', 40, 80, 200, 260, 'l');
    k.pop(540, 590, 505, { off: 0.9 }); k.drop(680, 770, 645); k.pop(850, 900, { land: [772, 880] }, { d: 0.16, off: 0.9 });
    k.wpop('r', 370, 420, { x: 1190, w: 50, y: [440, 470] });
    k.cpop(900, 950, { x: 990, dir: -1, y: UP }); k.rdrop(640, 730, { x: 765, dir: -1, y: UP }); k.croll(260, 240, { x: 600, dir: -1, y: UP }, { d: 0.05 });
    k.line('down', 330, 'd', { h: 150 });
    k.on({ x: 324, dir: -1, y: [80, 260] }, { t: 'l', a: 'off', d: 0.05 });
    k.turn({ x: 200, dir: -1, y: [80, 562] }, 'd');
    k.pop(250, 330, { x: 320, dir: -1, y: [80, 562] }, { d: 0.35, off: 0.7 });
    k.slab(300, 370, 60, { on: 'step' }, { id: 'step', d: 0.45 }); k.box(40, 470, 90, 90); k.box(190, 390, 70, 20);
  }, ['One lap of the room, and the gate is in the middle of it.', 'After the ceiling, climb the steps on the left back up to the gate.'],
  'Lap the floor, right wall and ceiling, drop on the left, and climb the steps to the shelf in the middle.', { route: [[920, 536], [1216, 300], [1000, 80], [400, 80], [84, 446], [225, 366], [330, 346], [410, 266]] }),

  r(20, 'The Gravity Engine', 5, k => {
    // Three broken emitters. Each stage ends on a pad that calms one; flags stand on safe ground.
    const core = (id, x, y = 320) => k.ent({ type: 'core', id, x: x - 45, y: y - 45, w: 90, h: 90 });
    core('c1', 1010, 330); core('c2', 2290, 330); core('c3', 3420, 330);
    k.roof(0, 3880);
    // stage 1: up and down
    k.start(120); k.floor(40, 520); k.pit(520, 860); k.floor(860, 1300);
    k.pop(250, 300, 215, { off: 0.9 }); k.line('a1', 380, 'u'); k.cpop(620, 670, { x: 585, y: UP }); k.rdrop(690, 760, { land: [665, 780], y: UP }, { d: 0.03 });
    k.line('a2', 800, 'd'); k.pop(900, 960, { x: 815, y: [80, 562] }, { d: 0.2, off: 0.9 });
    k.plate('s1', 1040); k.on({ press: 's1', honest: true }, { t: 'c1', a: 'calm' });
    k.drop(1095, 1175, { press: 's1' }, { d: 0.12 });
    k.flag(1230);
    // stage 2: sideways and heavy
    k.floor(1300, 1560); k.pit(1560, 1900); k.floor(1900, 2560);
    k.field('b1', 1560, 260, 320, 300, 'u'); k.box(1520, 220, 400, 40);
    k.pop(1420, 1470, 1385, { off: 0.9 });
    k.cpop(1690, 1735, { x: 1655, y: [240, 400] }, { top: 260 }); k.cpop(1815, 1850, { land: [1735, 1815], y: [240, 400] }, { top: 260, d: 0.08 });
    k.pop(1910, 1960, { x: 1885, y: [240, 562] }, { off: 0.9 });
    k.field('b2', 2020, 80, 240, 480, 'd', { scale: 1.7 }); k.drop(2060, 2120, 2036); k.pop(2180, 2212, 2155, { off: 0.9 });
    k.plate('s2', 2320); k.on({ press: 's2', honest: true }, { t: 'c2', a: 'calm' }, { t: 'b2', a: 'off' });
    k.turn({ press: 's2' }, 'u', { d: 0.1 }); k.line('b3', 2470, 'd', { h: 110 }); k.cpop(2420, 2460, { x: 2385, y: [80, 562] }, { d: 0.1, off: 0.8 });
    k.floor(2560, 2700); k.flag(2620);
    // stage 3: everything at once, with the ceiling coming apart
    k.floor(2700, 2860); k.pit(2860, 3300); k.floor(3300, 3840); k.exit(3760);
    k.line('d1', 2740, 'flip'); k.cpop(2900, 2950, { x: 2865, y: UP }); k.rdrop(3010, 3100, { x: 2980, y: UP }); k.croll(3380, -270, { x: 3000, y: UP }, { d: 0.1 });
    k.line('d2', 3230, 'flip'); k.drop(3400, 3480, { x: 3260 }, { d: 0.2 });
    k.plate('s3', 3520); k.on({ press: 's3', honest: true }, { t: 'c3', a: 'calm' });
    k.turn({ press: 's3' }, 'u', { d: 0.08 }); k.turn({ press: 's3' }, 'd', { d: 0.75 }); k.pop(3600, 3660, { press: 's3' }, { d: 0.5, off: 1.1 });
    k.drop(3672, 3750, { x: 3640 }, { d: 0.05 });
  }, ['Three pads calm the three machines. Each machine gets one last try at you.', 'Flags are safe. After every pad, expect gravity or the floor to leave.'],
  'Calm all three emitters: flips and holes first, pockets and heavy air second, and one last tumble to the gate.', { width: 3880, finale: true, route: [[600, 80], [1060, 528], [1230, 536], [1640, 260], [1980, 536], [2230, 536], [2340, 528], [2620, 536], [2880, 80], [3320, 536], [3540, 528]] }),
  ],
};
