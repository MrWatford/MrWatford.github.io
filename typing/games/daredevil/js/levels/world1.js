// WORLD 1 — FIRST STEPS. Original rooms authored for Daredevil.
// Design rule since 2026-12-22: a room looks simple, nothing announces a trap, and dodging one trap leads into the next.
// Every trap behaves identically on every attempt, so what beat you once can always be learned. See kit.js for the pieces.
import { room } from './kit.js';
const r = (num, name, diff, build, hints, solution, extra) => room(1, 'w1-' + String(num).padStart(2, '0'), num, name, diff, build, hints, solution, extra);

export const WORLD1 = {
  id: 1, name: 'First Steps', tag: 'Clean daylight',
  palette: { bg: '#d8e6f1', bg2: '#cbdcea', terrain: '#2b3a4e', edge: '#40546e', ink: '#17202c', hazard: '#f2802a', hazardDark: '#b85414', goal: '#fffaf0', band: '#22a99a', text: '#17202c' },
  levels: [
  r(1, 'Hello, Jump', 1, k => {
    k.start(160); k.floor(40, 1240); k.exit(1120);
    k.drop(540, 640, 520);
    k.drop(880, 990, 850);
    k.pop(1035, 1085, { land: [970, 1070] }, { d: 0.2 });
  }, ['The floor is not as solid as it looks. Jump before it opens.', 'Jump at the first gap, jump the second, then hop the spikes in front of the gate.'],
  'Jump the first collapsing stretch, then the second, clearing the spikes that pop up before the gate.'),

  r(2, 'Small Print', 2, k => {
    k.start(160); k.floor(40, 400); k.pit(400, 640); k.floor(640, 1240); k.exit(1120);
    k.slab(480, 560, 80, { jump: [280, 420] }, { to: [540, 560], dur: 0.25 });
    k.pop(650, 740, { land: [500, 640] });
    k.drop(900, 1010, 870);
    k.rise(1050, 30, 70, { land: [990, 1050] });
  }, ['The tile slides away as you jump for it. Jump from the very edge.', 'From the tile, jump long: spikes come up on the near side.'],
  'Jump late to the moving tile, jump long over the spikes, jump the falling floor, then over the wall.'),

  r(3, 'Loose Tile', 2, k => {
    k.start(160); k.floor(40, 360); k.pit(360, 960); k.floor(960, 1240); k.exit(1120);
    k.slab(440, 520, 80, { on: 'a' }, { id: 'a', d: 0.18 });
    k.slab(600, 520, 90, { on: 'b' }, { id: 'b', to: [600, 60], dur: 0.7, d: 0.12 });
    k.slab(770, 520, 90, { jump: [590, 700], y: [80, 540] }, { id: 'c', to: [810, 520], dur: 0.2 });
    k.spikes(560, 720, { dir: 'down' });
    k.pop(960, 1040, { x: 780, y: [300, 540] }, { d: 0.35 });
    k.drop(1062, 1118, 1050);
  }, ['The first slab falls. The second one goes up, and there are spikes up there.', 'Never stand still. Jump the moment you land, and land deep on the far side.'],
  'Hop the falling slab, leave the rising slab at once, catch the shifting slab, and jump past the spikes on the far edge.'),

  r(4, 'Step Aside', 2, k => {
    k.start(120); k.floor(40, 1240); k.exit(1140);
    k.rise(540, 40, 80, 490);
    k.pop(590, 700, { jump: [380, 540] });
    k.drop(820, 930, { land: [700, 830] }, { d: 0.05 });
    k.slam(1010, 90, 960, { back: 0.5 });
  }, ['Land on top of the wall, not behind it.', 'From the wall, jump over the spikes. Then wait for the ceiling block to go back up.'],
  'Jump onto the wall, over the spikes, over the falling floor, then bait the ceiling block and pass after it rises.'),

  r(5, 'The Bounce', 2, k => {
    k.start(160); k.floor(40, 1240); k.box(640, 240, 80, 320); k.exit(1100);
    k.spring(520);
    k.pop(720, 850, { x: 640, y: [80, 240] });
    k.drop(960, 1070, 930);
    k.flee(860, 560, { x: 1050, id: 'run' }, { dur: 0.35 });
    k.roll(1200, 520, -380, { x: 1050 }, { d: 0.3 });
  }, ['Hold right the whole way over the wall. The near side has spikes.', 'The gate runs away from you. Turn around in time.'],
  'Bounce over the wall holding right, jump the falling floor, then come back for the gate that slid behind you.', { route: [[690, 190]] }),

  r(6, 'Pocket Bridge', 3, k => {
    k.start(160); k.floor(40, 320); k.pit(320, 1000); k.floor(1000, 1240); k.exit(1140);
    k.ent({ type: 'fold', id: 'bridge', x: 320, y: 560, segW: 40, count: 17, interval: 0.165, warn: 0.1 });
    k.on(330, { t: 'bridge', a: 'start', d: 0.15 });
    k.on(520, { t: 'bridge', a: 'fold', p: { i: [7, 8] } });
    k.on({ land: [640, 800] }, { t: 'bridge', a: 'fold', p: { i: [13, 14] } });
    k.rise(1010, 30, 80, 930);
    k.pop(1040, 1090, { x: 930 }, { d: 0.35 });
    k.drop(1092, 1138, 1020, { d: 0.1 });
  }, ['Run and never stop. Two holes open in front of you, not behind.', 'The wall at the end is low enough to jump from the bridge.'],
  'Outrun the folding bridge, jump both holes, then leap the wall and the spikes behind it.'),

  r(7, 'Slow and Steady', 3, k => {
    k.start(200); k.floor(40, 1240); k.exit(1140);
    k.roll(1200, 520, -300, 380);
    k.roll(44, 520, 420, 640);
    k.drop(900, 1000, 860);
    k.roll(1200, 520, -340, { x: 860, after: 'back' }, { d: 0.25 });
    k.on({ x: 640, id: 'back' }, { cue: 'rumble' });
    k.pop(1060, 1120, 1010, { d: 0.12 });
  }, ['One comes from the front. The next one comes from behind.', 'Clear the hole high, because another block is rolling at you as you land.'],
  'Jump the first block, let the fast one catch up and jump it, then jump the hole and the last block.'),

  r(8, 'One-Way Welcome', 3, k => {
    k.start(120); k.floor(40, 1240); k.exit(1140, 400);
    k.box(40, 400, 440, 40); k.box(640, 400, 320, 40); k.box(1070, 400, 170, 40);
    k.oneway(480, 400, 160); k.oneway(500, 480, 120);
    k.pop(330, 410, { x: 300, y: [470, 560] });
    k.pop(660, 760, { x: 620, y: [300, 402] }, { top: 400 });
    k.pop(780, 850, { land: [755, 870], y: [380, 402] }, { top: 400, d: 0.08, off: 0.7 });
    k.slab(960, 400, 110, { x: 930, y: [300, 402] }, { h: 40, to: [960, 900] });
    k.flee(1140, 560, { x: 1060, y: [300, 402] }, { dur: 0.3 });
    k.pop(1060, 1120, { x: 1000, y: [470, 560] }, { d: 0.15 });
  }, ['Going up is the easy part. The upper floor bites back.', 'The gate drops to the bottom floor. Go back to the hole and follow it down.'],
  'Climb through the dashed gap, jump the spikes and the falling slab, then drop through the hole after the gate and hop the last spikes.', { route: [[560, 456], [560, 376], [1080, 376], [1000, 536]] }),

  r(9, 'Back Pocket', 3, k => {
    k.start(480); k.floor(40, 1240); k.box(40, 360, 120, 200); k.box(760, 480, 40, 80); k.exit(80, 360);
    k.ent({ type: 'block', id: 'stepA', x: 280, y: 480, w: 120, h: 80, hidden: true });
    k.ent({ type: 'block', id: 'stepB', x: 160, y: 440, w: 120, h: 120, hidden: true });
    k.plate('pad', 1140);
    k.on({ land: [160, 285], y: [380, 442], after: 'pad' }, { t: 'stepB', a: 'hide', d: 0.4 });
    k.on({ press: 'pad', honest: true, id: 'pad' }, { t: 'stepA', a: 'show', d: 0.2 }, { t: 'stepB', a: 'show', d: 0.4 }, { cue: 'unlock', t: 'stepA', d: 0.2 });
    k.drop(920, 1020, { x: 890, dir: 1 }, { back: 0.5 });
    k.pop(1050, 1110, { x: 1035, dir: 1 }, { off: 0.9 });
    k.pop(280, 325, { x: 430, dir: -1, after: 'pad' }, { top: 480 });
    k.pop(665, 745, { x: 830, dir: -1, after: 'pad' });
    k.drop(450, 590, { x: 640, dir: -1, after: 'pad' });
    k.teeth(1240, 480, 24, 80, 'left', [-40, 480], 5.2, { press: 'pad' }, { d: 0.9 });
  }, ['The pad on the far right builds steps by the gate. Then run.', 'Something is chasing you back. Clear the low wall and the spikes in one jump.'],
  'Press the pad, outrun the spike wall, jump the low wall, the spikes and the hole, and climb the new steps.', { route: [[1160, 528], [340, 456], [220, 416]] }),

  r(10, 'Corner Surprise', 3, k => {
    k.start(160); k.floor(40, 1240); k.exit(1140); k.box(480, 80, 400, 360);
    k.ent({ type: 'pivot', id: 'arm', px: 500, py: 452, len: 104, thick: 18, a0: -90, a1: -270, windup: 0.12, swing: 0.16, hold: 0.5, ret: 0.3 });
    k.ent({ type: 'pivot', id: 'arm2', px: 860, py: 452, len: 104, thick: 18, a0: -90, a1: 90, windup: 0.1, swing: 0.16, hold: 0.45, ret: 0.3 });
    k.on(400, { t: 'arm', a: 'trigger' });
    k.drop(620, 720, 600);
    k.on(790, { t: 'arm2', a: 'trigger' });
    k.pop(970, 1070, { x: 900 });
    k.drop(1080, 1130, { land: [1060, 1140] }, { d: 0.12 });
  }, ['Bait each corner arm, step back, and go once it lifts.', 'Short jump under the low ceiling, and land right against the gate at the end.'],
  'Bait the first arm, hop the hole, bait the second arm, then clear the last spikes and touch the gate before the floor goes.'),

  r(11, 'The Tall Step', 3, k => {
    k.start(160); k.floor(40, 440); k.pit(440, 920); k.floor(920, 1240, 320); k.exit(1140, 320);
    k.ent({ type: 'mover', id: 'lift', x: 480, y: 560, w: 120, path: [[480, 560], [760, 560], [760, 330]], speed: 230, backSpeed: 300, after: 'return', endWait: 0.5 });
    k.on({ on: 'lift', id: 'ride', honest: true }, { t: 'lift', a: 'go', d: 0.1 });
    k.teeth(760, 516, 24, 44, 'left', [420, 516], 1.1, { on: 'lift', id: 'tt' }, { d: 0.2, off: 1.15 });
    k.pop(920, 990, { x: 880, y: [80, 330] }, { top: 320 });
    k.drop(1030, 1120, { x: 1000, y: [80, 330] }, { top: 320 });
  }, ['Something flies at you while you ride. Jump it and land back on the step.', 'Leave the step early and jump far onto the high ledge.'],
  'Ride the step, jump the flying spikes, then leap over the spiky lip and the falling ledge to the gate.', { route: [[540, 536], [820, 306]] }),

  r(12, 'Early Bird', 2, k => {
    k.start(160); k.floor(40, 1240); k.exit(1140);
    k.rise(560, 40, 70, 480, { back: 0.35 });
    k.drop(620, 730, { jump: [360, 600] });
    k.slam(800, 80, 760, { back: 0.4 });
    k.drop(960, 1060, { jump: [800, 1000] }, { d: 0.05 });
    k.pop(900, 950, { stand: [700, 960], t: 0.4 });
    k.pop(1070, 1130, 1020, { off: 0.7 });
  }, ['This room punishes jumping. Do you need to jump at all?', 'Stop, let each thing finish, then walk.'],
  'Do not jump: wait for the wall to sink, wait for the ceiling block to lift, and simply walk to the gate.'),

  r(13, 'Two Choices', 3, k => {
    k.start(100); k.floor(40, 400); k.pit(400, 1000); k.floor(1000, 1240); k.box(480, 240, 480, 40); k.exit(1140);
    k.spring(240); k.oneway(360, 240, 120);
    for (const [i, x] of [480, 640, 800].entries()) k.slab(x, 560, 80, { on: 'c' + i }, { id: 'c' + i, d: 0.12 });
    k.teeth(960, 210, 24, 30, 'left', [440, 210], 1.6, { x: 470, y: [80, 242] });
    k.slab(800, 560, 80, { land: [620, 730] }, { id: 'x', d: 0, to: [845, 560], dur: 0.2 });
    k.pop(1000, 1070, { x: 860, y: [300, 600] });
    k.drop(1085, 1138, 1072);
  }, ['Low road: never stop, and the last slab moves. High road: something is waiting up there.', 'On the low road, jump late from the last slab to clear the spikes.'],
  'Low road: hop the three slabs without pausing and jump long over the spikes. High road: jump the spike wall and walk off the end.'),

  r(14, 'Follow Through', 3, k => {
    k.start(120); k.floor(40, 360); k.pit(360, 1000); k.floor(1000, 1240); k.exit(1140); k.box(560, 80, 320, 360);
    k.ent({ type: 'spikes', x: 560, y: 440, w: 320, dir: 'down' });
    k.plate('pad', 240);
    k.ent({ type: 'mover', id: 'ferry', x: 920, y: 560, w: 80, path: [[920, 560], [360, 560]], speed: 280, after: 'stay' });
    k.on({ press: 'pad', id: 'call', honest: true }, { t: 'ferry', a: 'go', d: 0.2 });
    k.on({ on: 'ferry', id: 'board', honest: true }, { t: 'ferry', a: 'back', d: 0.2 });
    k.drop(290, 360, { stand: [270, 370], t: 0.5 });
    k.teeth(470, 538, 24, 22, 'left', [330, 538], 0.6, { on: 'ferry', id: 'hop' }, { d: 0.1, off: 0.65 });
    k.pop(1000, 1060, { x: 900, y: [440, 620] });
    k.drop(1080, 1138, 1064);
  }, ['Do not wait at the edge of the pit. Wait further back.', 'Hop once right after boarding, stay down under the spikes, then jump off early.'],
  'Call the ferry, wait back from the edge, hop the spikes that skim the deck, ride low, and leap over the landing spikes.', { route: [[250, 536], [400, 536], [960, 536]] }),

  r(15, 'Safe Landing', 3, k => {
    k.start(120, 480); k.floor(40, 240, 480); k.pit(240, 900); k.floor(900, 1240, 480); k.exit(1150, 480);
    k.slab(320, 480, 80, { on: 'h1' }, { id: 'h1', d: 0.12 });
    k.slab(480, 480, 80, { on: 'h2' }, { id: 'h2', d: 0.12, to: [380, 480], dur: 0.25 });
    k.slab(620, 480, 100, { stand: [610, 730], t: 0.35 }, { id: 'h3' });
    k.bonk(770, 340, 40, 60, { jump: [640, 740] });
    k.slab(790, 480, 70, { on: 'h4' }, { id: 'h4', d: 0.1 });
    k.pop(900, 960, { x: 790, y: [300, 500] }, { top: 480, d: 0.1 });
    k.drop(1030, 1130, { x: 990 }, { top: 480 });
  }, ['Nothing here is safe to rest on.', 'From the wide slab, use a small hop: a block appears where a full jump would go.'],
  'Hop slab to slab without resting, use a short hop under the hidden block, jump long over the spikes and over the falling floor.'),

  r(16, 'Pause Button?', 3, k => {
    k.start(160); k.floor(40, 480); k.pit(480, 960); k.floor(960, 1240); k.exit(1140);
    k.ent({ type: 'slider', id: 'bridge', x: 0, y: 560, w: 480, h: 20, to: [480, 560], dur: 0.7, back: 1.7, backDur: 0.7 });
    k.ent({ type: 'mark', kind: 'pause', x: 400, y: 560, w: 40 });
    k.on({ stand: [390, 450], t: 0.8, id: 'still', honest: true }, { t: 'bridge', a: 'go' });
    k.slam(390, 60, { stand: [390, 450], t: 0.8 }, { d: 0.35, back: 0.3 });
    k.pop(680, 760, 600);
    k.pop(960, 1020, 890);
  }, ['Pausing calls the bridge. It also calls something else.', 'Step off the bars as soon as the bridge moves, and do not stop on it.'],
  'Stand on the bars until the bridge moves, get out from under the ceiling block, then run and jump both sets of spikes before the bridge leaves.', { route: [[420, 536], [420, 536, 'bridge', 'p', 0.01]] }),

  r(17, 'Step Sequence', 3, k => {
    k.start(420); k.floor(40, 1240); k.exit(1180, 560, { locked: true });
    k.ent({ type: 'plate', id: 'p1', n: 1, x: 960, y: 552, w: 40 });
    k.ent({ type: 'plate', id: 'p2', n: 2, x: 200, y: 552, w: 40 });
    k.ent({ type: 'plate', id: 'p3', n: 3, x: 620, y: 392, w: 40 });
    k.oneway(500, 480, 60); k.oneway(600, 400, 80);
    k.ent({ type: 'sequence', id: 'seq', pads: ['p1', 'p2', 'p3'], target: 'exit' });
    k.drop(780, 880, 750, { back: 0.4 });
    k.pop(840, 920, { x: 940, dir: -1 }, { off: 1.2 });
    k.rise(300, 30, 80, { x: 420, dir: -1 }, { back: 0.8 });
    k.teeth(40, 440, 24, 120, 'right', [470, 440], 1.7, { press: 'p2' }, { d: 0.25 });
    k.pop(700, 780, { press: 'p3' });
    k.drop(1040, 1140, { x: 1010, after: 'third' });
    k.on({ press: 'p3', id: 'third', honest: true }, { cue: 'good', t: 'p3' });
  }, ['One dot, two dots, three dots, in that order. Expect company after each one.', 'After the third pad, jump far to the right, then jump the last hole.'],
  'Press the pads in order, dodging the trap each one sets off, then leap past the spikes and the hole to the open gate.', { route: [[970, 528], [210, 528], [530, 456], [632, 368], [900, 536]] }),

  r(18, 'Friendly Obstacle', 3, k => {
    k.start(160); k.floor(40, 480); k.pit(480, 800); k.floor(800, 1240); k.exit(1140);
    k.ent({ type: 'friend', id: 'friend', x: 480, y: 456, w: 320, h: 80, zone: [340, 500, 140, 60], need: 0.9, to: [480, 560] });
    k.roll(44, 520, 330, { stand: [340, 480], t: 0.35 });
    k.drop(400, 470, { x: 400, dir: 1 }, { back: 0.3 });
    k.pop(800, 870, 760);
    k.slam(960, 90, 910, { back: 0.35 });
  }, ['It calms down if you wait near it. Something else hates waiting.', 'Stop just before the hole, jump the rolling block, then finish waiting.'],
  'Wait by the spiky block, jumping the roller when it arrives; once it becomes a bridge, cross, jump the spikes and bait the ceiling block.', { route: [[370, 536, 'friend', 'calm', 1], [560, 536]] }),

  r(19, 'Short and Sweet', 3, k => {
    k.start(120, 480); k.floor(40, 320, 480); k.pit(320, 1240); k.box(700, 560, 100, 160); k.box(800, 320, 40, 400); k.box(1000, 240, 240, 40);
    k.exit(1170, 240);
    k.slab(400, 480, 80, { on: 's1' }, { id: 's1', d: 0.1, to: [400, 380], dur: 0.3 });
    k.slab(560, 480, 80, { jump: [395, 490], y: [250, 500] }, { id: 's2', to: [590, 480], dur: 0.2 });
    k.on({ on: 's2' }, { t: 's2', a: 'back', d: 0.1 });
    k.spring(700, 100); k.oneway(840, 240, 160);
    k.pop(870, 960, { x: 800, y: [80, 242] }, { top: 240, d: 0.25 });
    k.slab(1060, 238, 80, { x: 1010, y: [80, 242] }, { h: 44 });
    k.pop(1142, 1166, { x: 1080, y: [80, 242] }, { top: 240, d: 0.1 });
    k.bonk(700, 200, 60, 40, { jump: [580, 660] }, { off: 0.9 });
  }, ['The first slab goes up, the second goes down.', 'Off the spring, hold right all the way. The dashed ledge is not a place to stop.'],
  'Hop both slabs, bounce over the wall, carry past the spikes on the dashed ledge, and run to the gate.'),

  r(20, 'The Collapsing Course', 4, k => {
    k.start(140); k.floor(40, 1040); k.pit(1040, 1560); k.floor(1560, 2240); k.pit(2240, 2960); k.floor(2960, 3120, 520); k.pit(3120, 3480); k.floor(3480, 3800, 400);
    k.exit(3720, 400);
    // stage 1: a floor that will not stay
    k.drop(330, 430, 300); k.drop(520, 620, { land: [420, 530] }, { d: 0.06 }); k.rise(700, 40, 80, 650); k.pop(745, 840, { jump: [580, 720] });
    k.flag(970);
    // stage 2: slabs that disagree with you
    k.slab(1120, 520, 80, { on: 'q1' }, { id: 'q1', d: 0.1 });
    k.slab(1280, 480, 80, { jump: [1100, 1220], y: [300, 540] }, { id: 'q2', to: [1310, 480], dur: 0.2 });
    k.slab(1440, 520, 80, { on: 'q3' }, { id: 'q3', d: 0.1, to: [1440, 400], dur: 0.3 });
    k.pop(1560, 1640, { x: 1430, y: [300, 540] }, { d: 0.2 });
    k.drop(1740, 1850, 1710); k.slam(1920, 90, 1870, { back: 0.35 });
    k.flag(2150);
    // stage 3: the long fold, then the climb
    k.ent({ type: 'fold', id: 'fc', x: 2240, y: 560, segW: 40, count: 18, interval: 0.165, warn: 0.1 });
    k.on(2250, { t: 'fc', a: 'start', d: 0.15 }, { cue: 'rumble', t: 'fc' });
    k.on(2400, { t: 'fc', a: 'fold', p: { i: [6, 7] } });
    k.on({ land: [2520, 2700] }, { t: 'fc', a: 'fold', p: { i: [12, 13] } });
    k.pop(3060, 3120, { x: 2990 }, { top: 520 });
    k.slab(3200, 480, 80, { on: 'q4' }, { id: 'q4', d: 0.1 });
    k.slab(3360, 440, 80, { on: 'q5' }, { id: 'q5', d: 0.1, to: [3300, 440], dur: 0.25 });
    k.drop(3560, 3660, { x: 3530 }, { top: 400 });
  }, ['Three stages, each with a flag. Every trick here is one you have met.', 'Bridge: run and jump both holes. End: keep hopping and never land short.'],
  'Stage 1 jump two falling floors and the wall; stage 2 hop the shifting slabs, clear the spikes and bait the ceiling block; stage 3 outrun the fold and hop to the gate.', { width: 3840, finale: true, route: [[990, 536], [1160, 496], [1480, 480], [1700, 536], [2190, 536], [2600, 536], [3000, 496], [3240, 456]] }),
  ],
};
