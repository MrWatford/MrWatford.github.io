// WORLD 3 — MECHANICAL MAYHEM. Original rooms for Daredevil. Theme: machines whose rhythm you learn just before it changes.
// Same design rule as Worlds 1-2: nothing announces a trap, traps chain, and every trap repeats exactly. See kit.js for the pieces.
import { room } from './kit.js';
const r = (num, name, diff, build, hints, solution, extra) => room(3, 'w3-' + String(num).padStart(2, '0'), num, name, diff, build, hints, solution, extra);

export const WORLD3 = {
  id: 3, name: 'Mechanical Mayhem', tag: 'Industrial',
  palette: { bg: '#dfe3e6', bg2: '#d1d6da', terrain: '#33373d', edge: '#4c535c', ink: '#15171a', hazard: '#f0a020', hazardDark: '#a86c0c', goal: '#fffbef', band: '#2a9d8f', text: '#15171a' },
  levels: [
  r(1, 'Assembly Line', 3, k => {
    k.start(120); k.floor(40, 360); k.pit(360, 920); k.floor(920, 1240); k.exit(1140);
    k.belt('b1', 360, 200, 120); k.belt('b2', 660, 260, 120);
    k.on(450, { t: 'b1', a: 'set', p: { speed: -190 } });
    k.on({ land: [640, 800], y: [400, 600] }, { t: 'b2', a: 'set', p: { speed: -170 } });
    k.teeth(960, 500, 24, 60, 'left', [640, 500], 1.0, { land: [640, 800], y: [400, 600] }, { d: 0.35, off: 1.0 });
    k.pop(920, 980, 840);
    k.drop(1060, 1136, { land: [975, 1100] }, { d: 0.02 });
  }, ['The belts help you until you need them.', 'Jump early from the first belt. On the second, jump what is coming and keep pushing.'],
  'Leave the first belt before it drags you back, jump the flying spikes on the second, clear the landing spikes and leap to the gate.'),

  r(2, 'Stamping Station', 3, k => {
    k.start(120); k.floor(40, 1240); k.exit(1150);
    k.press('p1', 340, 80, { phase: 0 }); k.press('p2', 580, 80, { phase: 0.9 }); k.press('p3', 860, 80, { phase: 1.6 });
    k.drop(450, 540, 430);
    k.on(560, { t: 'p2', a: 'boost', p: { mult: 2.2, time: 2 } });
    k.pop(700, 760, { stand: [660, 850], t: 0.4 }); k.pop(790, 850, 690, { off: 1.3 });
    k.roll(1200, 520, -320, 960);
    k.drop(1060, 1140, 1035);
  }, ['The presses keep time. The floor between them does not.', 'Jump the gap after the first press. Do not rest long before the third.'],
  'Pass each press as it lifts, leaping the hole, the spikes and the roller in between, then jump the last drop.'),

  r(3, 'Gear Change', 3, k => {
    k.start(220); k.floor(40, 280); k.box(40, 500, 120, 60); k.pit(280, 1000); k.floor(1000, 1240); k.exit(1140);
    k.belt('belt', 280, 720, -300);
    k.ent({ type: 'lever', id: 'lever', x: 44, y: 470, actions: [{ t: 'belt', on: 'set', off: 'set', p: { speed: 200 } }] });
    k.on({ ev: 'on:lever', id: 'thrown', honest: true }, { cue: 'good', t: 'lever' });
    k.pop(90, 158, { ev: 'on:lever' }, { top: 500, d: 0.15 });
    k.drop(180, 260, { x: 170, dir: 1, after: 'thrown' }, { d: 0.02 });
    k.teeth(976, 520, 24, 40, 'left', [300, 520], 1.6, { x: 380, after: 'thrown' }, { off: 1.6 });
    k.press('p1', 600, 60, { rest: 0.9 });
    k.on({ x: 720, after: 'thrown' }, { t: 'belt', a: 'set', p: { speed: -200 } });
    k.pop(1000, 1050, { x: 850, after: 'thrown' });
    k.drop(1070, 1136, 1056);
  }, ['The lever behind you turns the belt. Leave the shelf quickly.', 'The belt changes its mind near the end. Keep running.'],
  'Throw the lever, jump off the shelf past the hole, ride the belt over the spikes and under the press, and push through the reversal.', { route: [[60, 476], [270, 536]] }),

  r(4, 'The Elevator Shift', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(620, 400, 200, 20); k.box(620, 240, 620, 40); k.exit(1160, 240);
    k.ent({ type: 'mover', id: 'lift', x: 500, y: 520, w: 120, path: [[500, 520], [500, 400], [500, 240]], limit: 1, speed: 150 });
    k.plate('pad', 740, 400);
    k.on({ on: 'lift', id: 'ride', rearm: true, honest: true }, { t: 'lift', a: 'go' });
    k.on({ press: 'pad', id: 'extend', honest: true }, { t: 'lift', a: 'extend' });
    k.drop(380, 480, 350);
    k.pop(650, 720, { press: 'pad' }, { top: 400, d: 0.1, off: 1.4 });
    k.teeth(40, 360, 24, 50, 'right', [600, 360], 1.3, { press: 'pad' }, { d: 1.0, off: 1.3 });
    k.pop(640, 720, { x: 600, y: [80, 242] }, { top: 240, d: 0.1 });
    k.slab(800, 240, 100, { x: 780, y: [80, 242] }, { h: 40 });
    k.teeth(1216, 180, 24, 60, 'left', [660, 180], 1.7, { x: 720, y: [80, 242] }, { d: 0.2, off: 1.7 });
    k.pop(1040, 1120, { x: 1000, y: [80, 242] }, { top: 240 });
  }, ['Press the pad on the middle ledge, then get back to the lift.', 'Up top: spikes, a surprise, and more spikes. Jump early each time.'],
  'Ride to the ledge, press the pad, return over the spikes, ride up and run the top floor through three quick traps.', { route: [[560, 496], [750, 368], [560, 376], [600, 216]] }),

  r(5, 'Rolling Stock', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(400, 500, 120, 20); k.box(760, 500, 120, 20); k.exit(1184);
    k.ent({ type: 'cylinder', id: 'cyl', x: 1100, y: 524, vx: -300, period: 2.4, offset: 0.6 });
    k.pop(440, 520, { x: 420, y: [380, 502] }, { top: 500, d: 0.35 });
    k.drop(600, 690, 570); k.pop(700, 745, { land: [690, 750], y: [500, 562] }, { d: 0.15, off: 0.8 });
    k.pop(760, 830, { x: 700, y: [300, 560] }, { top: 500 });
    k.roll(44, 520, 420, 700);
    k.drop(960, 1050, 925);
    k.pop(1060, 1100, 1000, { off: 1.0 });
  }, ['Drums from the front, and later something from behind.', 'Do not rest on the shelves. Jump drums from the floor and keep going.'],
  'Jump the drums, skip the spiky shelves, clear both holes and beat the roller to the gate.'),

  r(6, 'Pawl and Ratchet', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(600, 80, 80, 360); k.exit(1160);
    k.plate('pad', 300);
    k.ent({ type: 'ratchet', id: 'arm', px: 640, py: 470, len: 110, a0: 45, step: 90 });
    k.on({ press: 'pad', id: 'click', rearm: true, honest: true }, { t: 'arm', a: 'notch' });
    k.roll(44, 520, 330, { press: 'pad' }, { d: 0.5 });
    k.drop(400, 490, 380);
    k.pop(700, 780, { x: 640, y: [440, 560] });
    k.on({ x: 700 }, { t: 'arm', a: 'notch', d: 0.05 });
    k.drop(830, 930, { land: [775, 860] }, { d: 0.05 });
    k.slam(1000, 90, 965, { back: 0.35 });
  }, ['Each press turns the arm one notch. Two notches is enough.', 'Do not stop under the arm. It moves again behind you.'],
  'Press the pad twice while dodging the roller, leap the hole, slip under the arm, then three quick traps to the gate.', { route: [[310, 536, 'arm', 'notchN', 2]] }),

  r(7, 'The Long Belt', 3, k => {
    k.start(120); k.floor(40, 200); k.pit(200, 1040); k.floor(1040, 1240); k.exit(1160);
    k.belt('b1', 200, 340, 180); k.belt('b2', 640, 340, -160);
    k.pop(330, 400, 260, { off: 1.2 });
    k.on({ x: 470 }, { t: 'b1', a: 'set', p: { speed: -260 } });
    k.press('p1', 780, 60, { rest: 0.9, down: 0.16, hold: 0.25, up: 0.3 });
    k.on({ x: 860, y: [400, 600] }, { t: 'b2', a: 'set', p: { speed: 240 } });
    k.pop(920, 976, { x: 860, y: [400, 600] }, { d: 0.12 });
    k.pop(1040, 1090, 960);
    k.drop(1100, 1156, 1096);
  }, ['Fast belt, slow belt, and neither one is loyal.', 'After the press the second belt throws you forward. Jump before the spikes.'],
  'Jump the spikes on the fast belt, leave it before it reverses, pass the press, then let the surge carry a long jump.'),

  r(8, 'Freight Transfer', 3, k => {
    k.start(120); k.floor(40, 240); k.pit(240, 1040); k.floor(1040, 1240); k.exit(1160);
    k.ent({ type: 'mover', id: 'A', x: 240, y: 560, w: 160, path: [[240, 560], [520, 560]], mode: 'auto', speed: 130, endWait: 0.5 });
    k.ent({ type: 'mover', id: 'B', x: 880, y: 560, w: 160, path: [[880, 560], [740, 560]], mode: 'auto', speed: 65, endWait: 0.5 });
    k.teeth(1016, 510, 24, 50, 'left', [240, 510], 1.8, { on: 'A' }, { d: 0.6, off: 1.8 });
    k.teeth(240, 510, 24, 50, 'right', [1016, 510], 1.8, { on: 'B' }, { d: 0.2, off: 1.8 });
    k.pop(1040, 1100, 980);
    k.drop(1105, 1158, 1095);
  }, ['Things fly over the carts from both sides.', 'Jump each one straight up and let the cart carry you.'],
  'Ride both carts, hopping the spikes from the front and then from behind, and leap past the landing spikes.', { route: [[320, 536], [900, 536]] }),

  r(9, 'Delayed Delivery', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(800, 80, 20, 280); k.exit(1160);
    k.ent({ type: 'gate', id: 'door', x: 800, y: 360, w: 20, h: 200 });
    k.plate('pad', 600);
    k.ent({ type: 'pivot', id: 'arm', px: 850, py: 360, len: 190, a0: -90, a1: 90, windup: 0.15, swing: 0.2, hold: 0.5, ret: 0.3 });
    k.on({ press: 'pad', id: 'deliver', rearm: true, honest: true }, { t: 'door', a: 'open', p: { time: 3.2 } }, { t: 'arm', a: 'trigger', d: 0.6 });
    k.drop(420, 520, 390);
    k.roll(44, 520, 420, { press: 'pad' }, { d: 0.1 });
    k.pop(660, 740, { press: 'pad' }, { d: 0.15, off: 1.0 });
    k.drop(900, 990, 860);
    k.pop(1000, 1050, 860, { d: 0.35 });
    k.slam(1070, 80, 1060, { back: 0.3 });
  }, ['The pad opens the door, and sets off everything else.', 'Jump the roller, wait out the arm, then go before the door shuts.'],
  'Press the pad, hop the roller, let the arm swing and lift, then leap the hole and spikes and bait the ceiling block.', { route: [[610, 528]] }),

  r(10, 'Break Room', 2, k => {
    k.start(120); k.floor(40, 440); k.floor(560, 1240); k.box(560, 240, 380, 40); k.box(1040, 240, 200, 40); k.exit(1160, 240);
    k.ent({ type: 'mover', id: 'lift', x: 440, y: 560, w: 120, path: [[440, 560], [440, 240]], speed: 170 });
    k.ent({ type: 'mark', kind: 'pause', x: 480, y: 530, w: 40 });
    k.spikes(560, 1240);
    k.on({ stand: [440, 560], t: 0.9, id: 'break', honest: true }, { t: 'lift', a: 'go' });
    k.drop(330, 420, 300);
    k.teeth(1216, 440, 24, 60, 'left', [440, 440], 1.3, { stand: [440, 560], t: 0.9 }, { off: 1.3 });
    k.teeth(40, 300, 24, 60, 'right', [600, 300], 1.0, { stand: [440, 560], t: 0.9 }, { d: 0.95, off: 1.0 });
    k.pop(600, 680, { x: 570, y: [80, 242] }, { top: 240 });
    k.slab(940, 240, 100, { x: 900, y: [80, 242] }, { h: 40 });
    k.pop(1040, 1100, { x: 900, y: [80, 242] }, { top: 240, d: 0.3 });
  }, ['Everyone needs a break. This is not a restful one.', 'Stand still for the lift, then hop what flies past on the way up.'],
  'Pause on the lift, jump the two spike walls while it climbs, then clear three traps along the top.', { route: [[500, 536, 'lift', 'dir', 1], [500, 216]] }),

  r(11, 'Safety Interlock', 3, k => {
    k.start(160); k.floor(40, 600); k.pit(600, 700); k.floor(700, 1240); k.box(500, 80, 20, 280); k.box(860, 80, 20, 280); k.exit(1160);
    k.ent({ type: 'gate', id: 'g1', x: 500, y: 360, w: 20, h: 200 }); k.ent({ type: 'gate', id: 'g2', x: 860, y: 360, w: 20, h: 200, open: true });
    k.ent({ type: 'lever', id: 'a', x: 300, y: 530, actions: [{ t: 'g1', on: 'toggle', off: 'toggle' }, { t: 'g2', on: 'toggle', off: 'toggle' }] });
    k.ent({ type: 'lever', id: 'b', x: 638, y: 420, h: 70, actions: [{ t: 'g1', on: 'toggle', off: 'toggle' }, { t: 'g2', on: 'toggle', off: 'toggle' }] });
    k.drop(380, 470, { x: 350 });
    k.pop(535, 580, { x: 505 }, { d: 0.05 });
    k.pop(700, 770, 600, { off: 1.4 });
    k.roll(1200, 520, -340, { ev: 'on:b' }, { d: 0.1 });
    k.drop(900, 990, 870);
    k.pop(1000, 1070, { x: 870 }, { d: 0.3, off: 0.7 });
    k.drop(1090, 1156, 1085);
  }, ['One shutter is always shut. The hanging lever swaps them.', 'Jump straight through the first doorway, high enough to touch the lever.'],
  'Throw lever A, leap the hole, jump high past the spikes to brush lever B, dodge the roller and clear the last three traps.', { route: [[290, 536], [625, 450]] }),

  r(12, 'Sorting Machine', 4, k => {
    k.start(120); k.floor(40, 280); k.pit(280, 600); k.box(380, 620, 120, 100); k.floor(600, 760); k.floor(860, 1240); k.exit(1184);
    k.belt('belt', 500, 270, 90, 300);
    k.ent({ type: 'crate', id: 'box', x: 520, y: 240, w: 120, h: 60, respawn: true, pushable: false });
    k.ent({ type: 'lever', id: 'lever', x: 200, y: 530, actions: [{ t: 'belt', on: 'reverse', off: 'reverse' }] });
    k.on({ ev: 'on:lever', id: 'sent', honest: true }, { cue: 'good', t: 'lever' });
    k.roll(44, 520, 300, { ev: 'on:lever' }, { d: 1.2 });
    k.pop(600, 660, 440);
    k.pop(690, 758, { x: 665 }, { d: 0.1, off: 0.9 });
    k.pop(860, 910, { x: 750, y: [300, 560] });
    k.press('p1', 1010, 70, { rest: 0.8, down: 0.16, hold: 0.25, up: 0.3 });
    k.drop(1100, 1180, 1090);
  }, ['Send the crate the other way, and do not linger where you were standing.', 'Two long jumps, then time the press.'],
  'Reverse the belt, dodge the roller while the crate drops in place, cross it, make two long jumps, pass the press and leap to the gate.', { route: [[190, 536], [440, 536]] }),

  r(13, 'Pressure Gauge', 3, k => {
    k.start(120); k.floor(40, 1240); k.exit(1160);
    k.press('p1', 340, 80, { rest: 1.1 }); k.press('p2', 780, 80, { rest: 1.1, phase: 1.2 });
    k.plate('pad', 600);
    k.on({ press: 'pad' }, { t: 'p1', a: 'boost', p: { mult: 2.4, time: 3 } }, { t: 'p2', a: 'boost', p: { mult: 2.4, time: 3 } });
    k.drop(460, 560, 430);
    k.pop(650, 740, { land: [555, 700] }, { d: 0.12, off: 1.6 });
    k.teeth(440, 490, 24, 70, 'right', [760, 490], 1.6, { x: 620 }, { d: 0.9, off: 1.6 });
    k.drop(880, 970, 860);
    k.pop(980, 1040, 860, { d: 0.35 });
    k.roll(1200, 520, -380, 985, { d: 0.05 });
  }, ['The gauge pad drives the presses wild for three seconds.', 'You could step on the pad. Or you could jump over it.'],
  'Pass the first press, leap the hole and the pad, wait for the second press, then three fast traps to the gate.'),

  r(14, 'Push and Pull', 3, k => {
    k.start(120); k.floor(40, 1240); k.box(900, 80, 20, 280); k.exit(1160);
    k.ent({ type: 'crate', id: 'box', x: 300, y: 500, w: 60, h: 60 });
    k.plate('pad', 560);
    k.ent({ type: 'gate', id: 'door', x: 900, y: 360, w: 20, h: 200 });
    k.on({ press: 'pad', id: 'open', rearm: true, honest: true }, { t: 'door', a: 'open' });
    k.on({ ev: 'release:pad', id: 'shut', rearm: true, honest: true }, { t: 'door', a: 'close' });
    k.pop(420, 470, { x: 400 }, { d: 0.45, off: 0.9 });
    k.teeth(40, 440, 24, 56, 'right', [900, 440], 3.0, { press: 'pad' }, { d: 0.5 });
    k.pop(640, 720, { press: 'pad' }, { d: 0.3 });
    k.drop(770, 870, 735);
    k.pop(925, 980, 880);
    k.drop(1040, 1130, { land: [975, 1060] }, { d: 0.05 });
  }, ['Push the crate onto the pad. Stop when the floor bites.', 'Over the crate, stay low when the spikes pass, then keep jumping.'],
  'Push the crate to the pad with a pause for the spikes, then hop the crate and four traps before the spike wall arrives.', { route: [[388, 536, 'box', 'x', 401], [388, 536, '@t', 0, 3.3], [500, 536, 'box', 'x', 505]] }),

  r(15, 'Sliding Gantry', 3, k => {
    k.start(120); k.floor(40, 440); k.pit(440, 680); k.floor(680, 1240); k.exit(1160);
    k.plate('pad', 300);
    k.ent({ type: 'mover', id: 'gantry', x: 440, y: 160, w: 240, path: [[440, 160], [440, 560]], speed: 300, after: 'return', endWait: 0.9, backSpeed: 420 });
    k.on({ press: 'pad', id: 'lower', honest: true, rearm: true }, { t: 'gantry', a: 'go' });
    k.pop(370, 436, { x: 340, dir: 1 }, { off: 0.9 });
    k.pop(560, 620, { on: 'gantry' }, { d: 0.05, off: 0.8 });
    k.drop(700, 790, 670);
    k.press('p1', 860, 70, { rest: 0.9, down: 0.16, hold: 0.25, up: 0.3 });
    k.roll(1200, 520, -340, 900);
    k.drop(1060, 1150, 1030);
  }, ['The beam comes down, and it does not stay down.', 'Be on it the moment it lands. If you are slow, it leaves with you.'],
  'Lower the beam, jump the spikes, run across and leap the hole, pass the press, then the roller and the last hole.', { route: [[310, 528], [560, 500]] }),

  r(16, 'Counterweight', 3, k => {
    k.start(120); k.floor(40, 300); k.pit(300, 860); k.floor(860, 1240); k.exit(1160);
    k.ent({ type: 'weight', id: 'A', pair: 'B', x: 340, y: 560, w: 110, travel: 80, speed: 1.6, back: 0.4 });
    k.ent({ type: 'weight', id: 'B', x: 520, y: 560, w: 110, travel: 80 });
    k.slab(690, 540, 100, { on: 'z' }, { id: 'z', d: 0.12 });
    k.teeth(830, 490, 24, 50, 'left', [500, 490], 0.8, { on: 'B' }, { d: 0.15, off: 0.8 });
    k.pop(860, 920, { x: 720, y: [300, 600] });
    k.drop(960, 1050, { land: [900, 1000] }, { d: 0.05 });
    k.slam(1070, 80, 1050, { back: 0.35 });
  }, ['Whatever you stand on sinks fast, and the other one rises.', 'Hop, hop, over the spikes, hop. No rests until the floor.'],
  'Hop from A to B at once, jump the flying spikes, skip across the loose slab, leap past the landing spikes, then the hole and the block.'),

  r(17, 'Emergency Stop', 4, k => {
    k.start(120); k.floor(40, 840); k.pit(840, 1060); k.floor(1060, 1240); k.box(720, 500, 120, 20); k.exit(1190);
    k.press('p1', 460, 80, { rest: 0.3, down: 0.15, hold: 0.3, up: 0.3 }); k.press('p2', 600, 80, { rest: 0.3, down: 0.15, hold: 0.3, up: 0.3, phase: 0.4 });
    k.ent({ type: 'slider', id: 'bridge', x: 840, y: 560, w: 220, h: 20, to: [1240, 560], dur: 0.6 });
    k.ent({ type: 'block', id: 'step', x: 890, y: 460, w: 110, h: 20, hidden: true, outline: true });
    k.ent({ type: 'lever', id: 'stop', x: 300, y: 530, actions: [{ t: 'p1', on: 'stop' }, { t: 'p2', on: 'stop' }, { t: 'bridge', on: 'go' }, { t: 'step', on: 'show' }] });
    k.drop(350, 440, { ev: 'on:stop' }, { d: 0.12 });
    k.on({ x: 520, id: 'again' }, { t: 'p2', a: 'start' });
    k.pop(740, 800, { x: 700, y: [300, 560] }, { top: 500 });
    k.on({ on: 'step' }, { t: 'step', a: 'hide', d: 0.3 });
    k.pop(1060, 1110, { x: 900, y: [300, 500] });
    k.drop(1115, 1186, 1110);
  }, ['The lever stops the presses. One of them did not get the message for long.', 'The new block will not hold. Leave it at once and jump long.'],
  'Pull the lever, leap the hole, time the restarted press, clear the spiky shelf, bounce off the block and leap to the gate.', { route: [[290, 536], [820, 476], [940, 436]] }),

  r(18, 'Workshop Relay', 4, k => {
    k.start(120); k.floor(40, 200); k.pit(200, 900); k.floor(900, 1240); k.exit(1190);
    k.belt('b1', 200, 240, 120);
    k.ent({ type: 'mover', id: 'cart', x: 520, y: 560, w: 120, path: [[520, 560], [780, 560]], mode: 'auto', speed: 160, endWait: 0.5 });
    k.plate('jam', 1000);
    k.press('p', 1070, 80, { rest: 0.35, down: 0.16, hold: 0.3, up: 0.3 });
    k.on({ press: 'jam', id: 'jam', rearm: true, honest: true }, { t: 'p', a: 'jam', p: { time: 1.3 } });
    k.pop(150, 198, 135, { off: 1.2 });
    k.pop(330, 390, 280, { off: 1.4 });
    k.on(400, { t: 'b1', a: 'set', p: { speed: -220 } });
    k.teeth(880, 510, 24, 50, 'left', [500, 510], 1.1, { on: 'cart' }, { d: 0.05, off: 1.1 });
    k.pop(900, 985, { x: 800, y: [300, 600] });
    k.drop(1150, 1188, { press: 'jam' }, { d: 0.2 });
  }, ['Belt, cart, pad, press. Each one turns on you halfway.', 'The jam lasts just over a second. Go under and jump for the gate.'],
  'Jump the belt spikes, catch the cart, hop the flying spikes, clear the landing, hit the jam pad and dive for the gate.', { route: [[100, 536], [100, 536, '@t', 0, 2.6], [580, 536], [820, 536, 'cart', 'f', 0.85], [1010, 528]] }),

  r(19, 'Final Inspection', 4, k => {
    k.start(120); k.floor(40, 240); k.pit(240, 580); k.floor(580, 1240); k.exit(1190);
    k.belt('b1', 240, 280, -100);
    k.on(330, { t: 'b1', a: 'set', p: { speed: -190 } });
    k.pop(420, 470, 370, { off: 1.6 });
    k.pop(580, 640, 480);
    k.press('p', 740, 80, { rest: 1.0 });
    k.on(700, { t: 'p', a: 'boost', p: { mult: 1.8, time: 3 } });
    k.plate('pad', 900);
    k.ent({ type: 'ratchet', id: 'arm', px: 1050, py: 470, len: 100, a0: 90, step: 90 });
    k.on({ press: 'pad', id: 'turn', rearm: true, honest: true }, { t: 'arm', a: 'notch' });
    k.pop(945, 990, { press: 'pad' }, { d: 0.12, off: 1.0 });
    k.drop(1110, 1180, 1060);
  }, ['Everything on this line has been tampered with.', 'Run the belt without pausing. Press the pad once, then jump.'],
  'Push along the belt over the spikes, clear the landing, time the sped-up press, turn the arm once, hop the spikes and leap to the gate.', { route: [[910, 528]] }),

  r(20, 'The Crusher', 5, k => {
    k.start(140); k.floor(40, 1240); k.pit(1240, 1840); k.floor(1840, 3800); k.exit(3700);
    const fast = { rest: 0.45, down: 0.22, hold: 0.35, up: 0.4 };
    // stage 1: the big press and its jam switch
    k.plate('j1', 420); k.press('c1', 580, 220, fast);
    k.on({ press: 'j1', id: 'j1', rearm: true, honest: true }, { t: 'c1', a: 'jam', p: { time: 2.0 } });
    k.drop(480, 560, 455, { back: 0.6 });
    k.pop(840, 920, 800); k.drop(940, 1000, { land: [915, 990] }, { d: 0.05 });
    k.flag(1040);
    // stage 2: press over a backward belt
    k.plate('j2', 1160); k.belt('belt', 1240, 600, -120); k.press('c2', 1440, 200, fast);
    k.on({ press: 'j2', id: 'j2', rearm: true, honest: true }, { t: 'c2', a: 'jam', p: { time: 3.0 } });
    k.pop(1320, 1390, 1270, { off: 1.5 });
    k.teeth(1816, 510, 24, 50, 'left', [1260, 510], 1.8, 1420, { d: 0.35, off: 1.8 });
    k.on(1700, { t: 'belt', a: 'set', p: { speed: -210 } });
    k.pop(1840, 1900, 1740); k.drop(1990, 2100, 1950);
    k.flag(2200);
    // stage 3: twin presses on one switch
    k.roll(3400, 520, -380, 2300); k.drop(2440, 2540, 2410);
    k.plate('j3', 2620); k.press('c3', 2700, 180, fast); k.press('c4', 3060, 180, { ...fast, phase: 0.8 });
    k.on({ press: 'j3', id: 'j3', rearm: true, honest: true }, { t: 'c3', a: 'jam', p: { time: 2.7 } }, { t: 'c4', a: 'jam', p: { time: 2.7 } });
    k.pop(2920, 3000, 2885);
    k.drop(3290, 3390, 3260); k.pop(3400, 3460, 3260, { d: 0.35 });
    k.slam(3530, 90, 3490, { back: 0.35 });
    k.drop(3630, 3696, 3622);
  }, ['The pads jam the presses. The jams are short, and the way through is not clear.', 'Go the instant you touch each pad. The last stretch is four traps in a row.'],
  'Jam each press and run: leap the holes, spikes and flying spikes between them; checkpoints after stages 1 and 2; finish with four chained traps.', { width: 3840, finale: true, route: [[430, 528], [1170, 528], [2630, 528]] }),
  ],
};
