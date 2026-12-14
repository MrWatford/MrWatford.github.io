import test from 'node:test';
import assert from 'node:assert/strict';
import { barrierAngle, DRONE_HALF, DRONE_RADIUS, DRONE_TRAVEL, droneHeight, HAZARD_RADIUS, overlapsGate, PLAYER_RADIUS } from '../src/hazards.js';
import { STEAM_BURST_AT, STEAM_END_AT, STEAM_HALF_WIDTH, STEAM_HEIGHT, STEAM_PERIOD, STEAM_WARNING_AT, steamPhase } from '../src/hazards.js';
import { CRYO_BOTTOM, CRYO_CHARGE_AT, CRYO_END_AT, CRYO_FIRE_AT, CRYO_HALF_WIDTH, CRYO_PERIOD, cryoBlast } from '../src/hazards.js';
import { SURGE_END_AT, SURGE_HEIGHT, SURGE_PERIOD, SURGE_START_AT, SURGE_WARNING_AT, floorSurge } from '../src/hazards.js';
import { DOOR_CLOSE_AT, DOOR_HALF_WIDTH, DOOR_PERIOD, DOOR_REOPEN_AT, DOOR_TRAVEL_TIME, DOOR_WARNING_AT, doorOpening } from '../src/hazards.js';
import { LASER_END_AT, LASER_PERIOD, LASER_RADIUS, LASER_START_AT, LASER_WARNING_AT, laserHeight, laserPhase } from '../src/hazards.js';
import { PRESS_DESCEND_AT, PRESS_PERIOD, PRESS_PLATEN_TOP, PRESS_RETRACT_AT, PRESS_TRAVEL_TIME, PRESS_WARNING_AT, freightPress } from '../src/hazards.js';
import { INTERCEPTOR_LAUNCH_LEAD, INTERCEPTOR_RADIUS, INTERCEPTOR_SWAY, INTERCEPTOR_WARNING_LEAD, interceptorFlight, interceptorWarning } from '../src/hazards.js';
import { GRAVITY_CORE_RADIUS, GRAVITY_FIELD_HALF_WIDTH, HEAVY_GRAVITY, LIGHT_GRAVITY, gravityFieldAt, gravityMultiplier } from '../src/hazards.js';
import { CEILING, METERS_PER_UNIT, PLAYER_TOP, createCourse, courseSpeed, MAX_SPEED } from '../src/course.js';
import { STEP, advanceFlight, createClock, createRun, stepRun } from '../src/run.js';
import { SAVE_KEY, decodeSave, openSave } from '../src/save.js';
import { activeMissions, MISSIONS, pilotStatus, TROPHIES } from '../src/progression.js';
import { CLASSIC_ROCKET, findJetpack, JETPACKS } from '../src/jetpacks.js';
import { createJetpackSlot } from '../src/jetpack-model.js';
import { CLASSIC_DAREDEVIL, OUTFITS } from '../src/outfits.js';
import { makeKit } from '../src/kit.js';
import { createPilot } from '../src/pilot.js';
import { createFloorSurgeFactory } from '../src/floor-surge.js';
import { Box3, Group, Vector3 } from '../lib/three.module.min.js';
import { advanceTitan, ALIEN_PROTOTYPE, EJECTION_TIME, GRAVITY_SUIT, MECHA_DRAGON, nextRexJump, overlapsVehicle, ROBO_REX, TITAN, VELOCITY, suitAngle, titanLane } from '../src/vehicles.js';
import { followClearance, stepClearance } from './test-pilot.mjs';
import { bindInput } from '../src/input.js';
import { AEROSPACE_HANGAR, BIOLOGICAL_RESEARCH, CLASSIFIED_TECHNOLOGY, CRYOGENIC_LAB, DEFENSE_DIVISION, FIRST_LAP_END, FIRST_SECTOR_ENTRIES, MAXIMUM_SECURITY, PROTOTYPE_LAB, REACTOR_CORE,
  ROBOTICS, ROOM_LAYOUT_COUNT, ROOM_SIZE, SECTORS, TRANSIT_NETWORK, createSectorRoute, roomCell } from '../src/sectors.js';

test('flight responds to input, respects physical limits, and returns to the floor', () => {
  const body = { y: 0, vy: 0 };
  advanceFlight(body, true);
  assert.ok(body.y > 0 && body.vy > 0);
  for (let tick = 1; tick < 360; tick++) advanceFlight(body, true);
  assert.equal(body.y, CEILING - PLAYER_TOP);
  assert.equal(body.vy, 0);
  for (let tick = 0; tick < 360; tick++) advanceFlight(body, false);
  assert.equal(body.y, 0);
  assert.equal(body.vy, 0);
  assert.equal(body.grounded, true);
});

test('identical input produces identical simulation at 30, 60, and 144 Hz', () => {
  function sample(hz) {
    const clock = createClock();
    const run = createRun(4525);
    let ticks = 0;
    for (let frame = 0; frame < hz * 4; frame++) {
      clock.advance(1 / hz, () => {
        stepRun(run, ticks++ < 275);
      });
    }
    assert.equal(ticks, 480);
    return [run.x, run.y, run.vy, run.distance, run.coins, Boolean(run.crash)];
  }
  assert.deepEqual(sample(30), sample(60));
  assert.deepEqual(sample(60), sample(144));
});

test('Titan rockets jump off the floor, fall under increased gravity, and clamp the taller collider at the ceiling', () => {
  const titan = { y: 0, vy: 0, grounded: true };
  const pilot = { ...titan };
  advanceTitan(titan, true, STEP, 1, CEILING);
  advanceFlight(pilot, true);
  assert.ok(titan.vy > pilot.vy + 3);
  for (let tick = 0; tick < 240; tick++) advanceTitan(titan, true, STEP, 1, CEILING);
  assert.equal(titan.y, CEILING - TITAN.height);
  assert.equal(titan.vy, 0);
  for (let tick = 0; tick < 30; tick++) {
    advanceTitan(titan, false, STEP, HEAVY_GRAVITY, CEILING);
    advanceFlight(pilot, false);
  }
  assert.ok(titan.vy < -8 && titan.y > 0);
  for (let tick = 0; tick < 120; tick++) advanceTitan(titan, false, STEP, 1, CEILING);
  assert.deepEqual(titan, { y: 0, vy: 0, grounded: true });
});

test('Titan lanes clear all hazard families at their generated spacings and activation phases', () => {
  for (let seed = 0; seed < 12; seed++) {
    const normal = createCourse(seed);
    const titan = createCourse(seed);
    let previous;
    assert.equal(normal.next().x, titan.next(TITAN).x);
    assert.ok(titan.nextX > normal.nextX);
    for (let index = 0; index < 220; index++) {
      const gate = titan.next(TITAN);
      const lane = titanLane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= CEILING - TITAN.height);
      if (previous) assert.ok((gate.x - previous.x) / courseSpeed(gate.x) > 2.32);
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-2.9, -0.5, 0, 0.5, 2.9]) {
          assert.equal(overlapsGate(gate.x + offset, lane, gate, time, TITAN.collider), false);
        }
      }
      previous = gate;
    }
  }
});

test('Velocity rises quickly, glides down, and fits a lower route with a longer front collider', () => {
  const bike = { y: 0, vy: 0, grounded: true };
  const pilot = { ...bike };
  for (let tick = 0; tick < 30; tick++) {
    VELOCITY.advance(bike, true, STEP, 1, CEILING);
    advanceFlight(pilot, true);
  }
  assert.ok(bike.y > pilot.y * 1.4);
  for (let tick = 0; tick < 200; tick++) VELOCITY.advance(bike, true, STEP, 1, CEILING);
  assert.equal(bike.y, CEILING - VELOCITY.height);
  for (let tick = 0; tick < 30; tick++) VELOCITY.advance(bike, false, STEP, 1, CEILING);
  assert.ok(bike.vy > -4 && bike.vy < -3);
  const zapper = { x: 10, y: 1.28, half: 1.13 };
  assert.equal(overlapsVehicle(9, 0, zapper, 0, VELOCITY), true);
  assert.equal(overlapsGate(9, 0, zapper), false);
});

test('Velocity spacing and compact clearance lanes support all hazard families', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    let previous;
    for (let index = 0; index < 220; index++) {
      const gate = course.next(VELOCITY);
      const lane = VELOCITY.lane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= CEILING - VELOCITY.height);
      if (previous) assert.ok((gate.x - previous.x) / (courseSpeed(gate.x) * VELOCITY.speedScale) >= 2.21);
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-3.4, -0.5, 0, 0.5, 3.4]) {
          assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, VELOCITY), false);
        }
      }
      previous = gate;
    }
  }
});

test('the seeded Velocity crate increases speed, then ejection keeps the same run going', () => {
  const run = createRun(1378);
  const ejects = [];
  for (let tick = 0; tick < 120 * 22 && !run.crash; tick++) {
    const thrust = run.distance < 397 || (run.distance >= 442 && run.distance < 476);
    stepRun(run, thrust, event => {
      if (event === 'vehicle-eject') ejects.push(run.distance);
    });
    if (run.vehicle && run.x > run.vehicle.startX) {
      assert.equal(run.vehicle.profile, VELOCITY);
      assert.ok(run.speed / courseSpeed(run.previousX) >= 1.17);
    }
  }
  assert.equal(ejects.length, 1);
  assert.ok(ejects[0] >= 465 && ejects[0] <= 469);
  assert.equal(run.vehicleStats.velocity.rides, 1);
  assert.equal(run.vehicleStats.titan, undefined);
  assert.ok(run.distance > ejects[0] + 130);
  assert.equal(run.recovery, null);
});

test('Mecha Dragon gets lift in repeated strokes and settles into a slower descent on release', () => {
  const flyer = { y: 0, vy: 0, grounded: true, vehicle: {} };
  const pulses = [];
  for (let tick = 0; tick < 240; tick++) {
    MECHA_DRAGON.advance(flyer, true, STEP, 1, CEILING);
    if (flyer.vehicle.wingBeat) pulses.push(tick);
  }
  assert.deepEqual(pulses, [0, 53, 106, 159, 212]);
  assert.equal(flyer.y, CEILING - MECHA_DRAGON.height);
  const jetpack = { y: flyer.y, vy: 0, grounded: false };
  for (let tick = 0; tick < 90; tick++) {
    MECHA_DRAGON.advance(flyer, false, STEP, 1, CEILING);
    advanceFlight(jetpack, false);
    assert.equal(flyer.vehicle.wingBeat, false);
  }
  assert.ok(flyer.y > jetpack.y + 2);
  assert.equal(flyer.vehicle.wingPhase, 0);
  assert.ok(flyer.vehicle.wingActivity < 0.002);
});

test('each Dragon clearance lane accounts for the head, rider and tail across active hazard phases', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    for (let index = 0; index < 220; index++) {
      const gate = course.next(MECHA_DRAGON);
      const lane = MECHA_DRAGON.lane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= CEILING - MECHA_DRAGON.height);
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-4.8, -1.8, -0.5, 0, 0.5, 1.8, 4.8]) {
          assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, MECHA_DRAGON), false);
        }
      }
    }
  }
});

test('Dragon pickup, two wingbeats and ejection preserve the run until a later crash', () => {
  const run = createRun(1378);
  const history = [];
  for (let tick = 0; tick < 36 / STEP && !run.crash; tick++) {
    stepRun(run, run.distance < 752 || (run.distance >= 798 && run.distance < 845), event => {
      if (['vehicle-mount', 'dragon-flap', 'vehicle-eject'].includes(event)) history.push([event, run.distance]);
    });
  }
  assert.deepEqual(history.map(([event]) => event), ['vehicle-mount', 'dragon-flap', 'dragon-flap', 'vehicle-eject']);
  assert.ok(history[0][1] >= 779 && history[0][1] <= 784);
  assert.ok(history.at(-1)[1] >= 824 && history.at(-1)[1] <= 829);
  assert.equal(run.vehicleStats.dragon.rides, 1);
  assert.equal(run.recovery, null);
  assert.ok(run.distance > 1000);
});

test('a Dragon pilot clears all ten sectors and travels over 22 km while mounted', () => {
  const run = createRun(1378);
  const sectors = new Set();
  for (let tick = 0; tick < 400 / STEP; tick++) {
    const thrust = run.distance < 752 || (run.distance >= 789 && followClearance(run));
    stepRun(run, thrust);
    assert.equal(run.crash, null);
    if (run.distance >= 789) {
      assert.equal(run.vehicle?.profile, MECHA_DRAGON, 'Ejected at ' + run.distance + ' m');
      sectors.add(run.course.sectorRoute.sectorAt(run.x));
    }
  }
  assert.equal(sectors.size, SECTORS.length);
  assert.ok(run.vehicleStats.dragon.longest > 22000);
});

test('each distinct Alien press reverses direction with momentum and holding or releasing keeps the new direction', () => {
  const run = createRun(1378);
  while (run.distance < 982 && !run.crash) stepRun(run, run.distance < 940);
  assert.equal(run.vehicle?.profile, ALIEN_PROTOTYPE);
  assert.equal(run.vehicle.direction, 1);
  assert.ok(run.vy > 0);
  let reversals = 0;
  const event = name => { if (name === 'vehicle-reverse') reversals++; };
  stepRun(run, false, event, STEP, 2);
  assert.equal(run.vehicle.direction, 1);
  stepRun(run, true, event, STEP, 1);
  assert.equal(run.vehicle.direction, -1);
  assert.ok(run.vy > 0);
  for (let tick = 0; tick < 36; tick++) stepRun(run, true, event);
  assert.ok(run.vy < 0);
  stepRun(run, false, event);
  assert.equal(run.vehicle.direction, -1);
  stepRun(run, false, event, STEP, 1);
  assert.equal(run.vehicle.direction, 1);
  assert.ok(run.vy < 0);
  assert.equal(reversals, 2);
});

test('eligible presses survive short taps and repeat events while focus loss clears the pending input', () => {
  const priorWindow = globalThis.window;
  const priorDocument = globalThis.document;
  const win = globalThis.window = new EventTarget();
  globalThis.document = new EventTarget();
  const field = new EventTarget();
  let playing = true;
  field.setPointerCapture = () => {};
  const dispatch = (target, name, options) => target.dispatchEvent(Object.assign(new Event(name, { cancelable: true }), options));
  const key = (type, repeat = false) => dispatch(win, type, { code: 'Space', repeat });
  const pointer = (type, id) => dispatch(type === 'pointerdown' ? field : win, type, { pointerId: id, button: 0 });
  try {
    const input = bindInput(field, { playing: () => playing, suspend: () => { playing = false; } });
    key('keydown');
    key('keydown', true);
    key('keyup');
    pointer('pointerdown', 31);
    pointer('pointerdown', 32);
    pointer('pointerup', 31);
    assert.equal(input.thrust, false);
    assert.equal(input.takePresses(), 2);
    assert.equal(input.takePresses(), 0);
    pointer('pointerdown', 44);
    win.dispatchEvent(new Event('blur'));
    assert.equal(input.thrust, false);
    assert.equal(input.takePresses(), 0);
  } finally {
    if (priorWindow === undefined) delete globalThis.window;
    else globalThis.window = priorWindow;
    if (priorDocument === undefined) delete globalThis.document;
    else globalThis.document = priorDocument;
  }
});

test('Alien Prototype has a clear route through every obstacle family at sampled phases', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    for (let index = 0; index < 220; index++) {
      const gate = course.next(ALIEN_PROTOTYPE);
      const lane = ALIEN_PROTOTYPE.lane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= CEILING - ALIEN_PROTOTYPE.height);
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-4.4, -2.0, -0.5, 0, 0.5, 2.0, 4.4]) {
          assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, ALIEN_PROTOTYPE), false);
        }
      }
    }
  }
});

test('Alien pickup, three reversals and a saucer collision preserve the run until a later crash', () => {
  const run = createRun(1378);
  const changesAt = [971, 983, 994];
  const directions = [];
  let eject;
  for (let tick = 0; tick < 48 / STEP && !run.crash; tick++) {
    const press = Number(run.distance >= changesAt[0]);
    if (press) changesAt.shift();
    stepRun(run, run.distance < 940 || (run.distance >= 971 && run.distance < 980), event => {
      if (event === 'vehicle-reverse') directions.push(run.vehicle.direction);
      if (event === 'vehicle-eject') eject = run.distance;
    }, STEP, press);
  }
  assert.deepEqual(directions, [-1, 1, -1]);
  assert.equal(run.vehicleStats.alien.rides, 1);
  assert.ok(eject >= 1016 && eject <= 1021);
  assert.ok(run.distance > 1200);
  assert.equal(run.recovery, null);
});

test('an Alien pilot steers with distinct taps across all ten sectors and over 21 km while mounted', () => {
  const run = createRun(1378);
  const sectors = new Set();
  for (let tick = 0; tick < 400 / STEP; tick++) {
    if (run.distance < 982) stepRun(run, run.distance < 940);
    else stepClearance(run);
    assert.equal(run.crash, null);
    if (run.distance >= 982) {
      assert.equal(run.vehicle?.profile, ALIEN_PROTOTYPE, 'Ejected at ' + run.distance + ' m');
      sectors.add(run.course.sectorRoute.sectorAt(run.x));
    }
  }
  assert.equal(sectors.size, SECTORS.length);
  assert.ok(run.vehicleStats.alien.longest > 21000);
});

test('the Gravity Suit rolls continuously and its collision discs turn with the body', () => {
  const suit = { y: 0, vy: 0, grounded: true, vehicle: { direction: 1 } };
  GRAVITY_SUIT.advance(suit, false, STEP, 1, CEILING);
  assert.ok(suit.y > 0 && suit.y < 0.01);
  assert.ok(suitAngle(suit.vehicle.roll) > 0 && suitAngle(suit.vehicle.roll) < 0.05);
  for (let tick = 0; tick < 180; tick++) GRAVITY_SUIT.advance(suit, false, STEP, 1, CEILING);
  assert.equal(suit.y, CEILING - GRAVITY_SUIT.height);
  assert.equal(suit.vehicle.surface, 'ceiling');
  assert.equal(suitAngle(suit.vehicle.roll), Math.PI);
  suit.vehicle.direction = -1;
  for (let tick = 0; tick < 180; tick++) GRAVITY_SUIT.advance(suit, true, STEP, 1, CEILING);
  assert.equal(suit.y, 0);
  assert.equal(suit.vehicle.surface, 'floor');
  assert.equal(suitAngle(suit.vehicle.roll), 0);
  const zapper = { x: 10, y: 2.85, half: 0.03 };
  assert.equal(overlapsVehicle(9.10, 2, zapper, 0, GRAVITY_SUIT), false);
  assert.equal(overlapsVehicle(9.10, 2, zapper, 0, GRAVITY_SUIT, 0.5), true);
});

test('Gravity Suit guidance uses either surface and leaves enough space to turn through middle passages', () => {
  const top = CEILING - GRAVITY_SUIT.height;
  const surfaces = new Set();
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    for (let index = 0; index < 220; index++) {
      const gate = course.next(GRAVITY_SUIT);
      const lane = GRAVITY_SUIT.lane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= top);
      const rolls = lane === 0 ? [0] : lane === top ? [1] : [0, 0.25, 0.5, 0.75, 1];
      surfaces.add(rolls.length > 1 ? 'middle' : lane === 0 ? 'floor' : 'ceiling');
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-3, -0.8, 0, 0.8, 3]) {
          for (const roll of rolls) assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, GRAVITY_SUIT, roll), false);
        }
      }
    }
  }
  assert.deepEqual(surfaces, new Set(['floor', 'ceiling', 'middle']));
});

test('a ceiling hit sends the Gravity Suit pilot downward into clear space and the same run continues', () => {
  const run = createRun(1378);
  const flips = [1191, 1234, 1326];
  const landings = [];
  let eject;
  for (let tick = 0; tick < 45 / STEP && !run.crash; tick++) {
    const press = Number(run.distance >= flips[0]);
    if (press) flips.shift();
    stepRun(run, run.distance < 1030 || (run.distance >= 1140 && run.distance < 1153), event => {
      if (event === 'suit-contact') landings.push(run.vehicle.surface);
      if (event !== 'vehicle-eject') return;
      assert.equal(run.wreck.roll, 1);
      assert.equal(run.vehicle, null);
      assert.ok(run.y < run.wreck.y && run.vy < 0);
      assert.ok(run.gates.every(gate => !overlapsGate(run.x, run.y, gate, run.time)));
      eject = run.distance;
    }, STEP, press);
  }
  assert.deepEqual(landings, ['floor', 'ceiling', 'floor', 'ceiling']);
  assert.ok(eject >= 1450 && eject <= 1457);
  assert.equal(run.vehicleStats['gravity-suit'].rides, 1);
  assert.ok(run.distance > eject + 200);
  assert.equal(run.recovery, null);
});

test('an automated Gravity Suit pilot covers all ten sectors, using both surfaces for over 21 km', () => {
  const run = createRun(1378);
  const sectors = new Set();
  const surfaces = new Set();
  for (let tick = 0; tick < 400 / STEP; tick++) {
    if (run.distance < 1190) stepRun(run, run.distance < 1030 || (run.distance >= 1140 && run.distance < 1153));
    else stepClearance(run);
    assert.equal(run.crash, null);
    if (run.distance >= 1190) {
      assert.equal(run.vehicle?.profile, GRAVITY_SUIT, 'Ejected at ' + run.distance + ' m');
      sectors.add(run.course.sectorRoute.sectorAt(run.x));
      if (run.vehicle.surface) surfaces.add(run.vehicle.surface);
    }
  }
  assert.equal(sectors.size, SECTORS.length);
  assert.deepEqual(surfaces, new Set(['floor', 'ceiling']));
  assert.ok(run.vehicleStats['gravity-suit'].longest > 21000);
});

test('Robo-Rex jumps once per grounded press and returns to the floor with no repeat on hold', () => {
  const rex = { y: 0, vy: 0, grounded: true };
  ROBO_REX.advance(rex, true, STEP, 1, CEILING, 0);
  assert.equal(rex.y, 0);
  ROBO_REX.advance(rex, true, STEP, 1, CEILING, 1);
  const launchSpeed = rex.vy;
  assert.ok(launchSpeed > 15);
  ROBO_REX.advance(rex, true, STEP, 1, CEILING, 2);
  assert.ok(rex.vy < launchSpeed);
  let apex = rex.y;
  for (let tick = 0; tick < 240; tick++) {
    ROBO_REX.advance(rex, true, STEP, 1, CEILING, 0);
    apex = Math.max(apex, rex.y);
  }
  assert.ok(apex > 4.7 && apex < 5);
  assert.deepEqual(rex, { y: 0, vy: 0, grounded: true });
});

test('Robo-Rex generation leaves a runnable opening or one-jump route for every hazard family', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    for (let index = 0; index < 220; index++) {
      const gate = course.next(ROBO_REX);
      const lane = ROBO_REX.lane(gate);
      if (gate.door) assert.equal(gate.bottom, 0);
      if (gate.press) assert.equal(gate.inverted, false);
      if (gate.laser) assert.equal(gate.heights.length, 1);
      assert.ok(lane >= 0 && lane <= CEILING - ROBO_REX.height);
      for (let time = 0; time < 7; time += 0.08) {
        for (const offset of [-4.5, -1.8, 0, 0.8, 3.8]) {
          assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, ROBO_REX), false);
        }
      }
    }
  }
});

function approachRex(distance) {
  return distance < 1030 || (distance >= 1135 && distance < 1233) || (distance >= 1544 && distance < 1559);
}

test('a Robo-Rex pilot can miss a second leap and eject after clearing a floor surge', () => {
  const run = createRun(1378);
  const jumps = [], landings = [];
  let eject;
  for (let tick = 0; tick < 65 / STEP && !run.crash; tick++) {
    const cue = run.vehicle?.profile === ROBO_REX ? nextRexJump(run) : null;
    const press = Number(jumps.length === 0 && run.grounded && cue !== null && run.x >= cue);
    stepRun(run, approachRex(run.distance) || jumps.length > 0 && run.distance < 1680, event => {
      if (event === 'robo-rex-jump') jumps.push(run.distance);
      if (event === 'robo-rex-land') landings.push(run.distance);
      if (event === 'vehicle-eject') eject = run.distance;
    }, STEP, press);
  }
  assert.equal(jumps.length, 1);
  assert.ok(jumps[0] >= 1606 && jumps[0] <= 1610);
  assert.ok(landings.some(distance => distance > 1640 && distance < 1680));
  assert.ok(eject > 1727 && eject < 1737);
  assert.ok(run.distance > eject + 200);
  assert.equal(run.vehicleStats['robo-rex'].rides, 1);
});

test('an automated Robo-Rex can clear all ten sectors with timed jumps on one ride', () => {
  const run = createRun(1378);
  const sectors = new Set();
  for (let tick = 0; tick < 400 / STEP; tick++) {
    if (run.distance < 1590) stepRun(run, approachRex(run.distance));
    else stepClearance(run);
    assert.equal(run.crash, null);
    if (run.distance >= 1590) {
      assert.equal(run.vehicle?.profile, ROBO_REX, 'Ejected at ' + run.distance + ' m');
      sectors.add(run.course.sectorRoute.sectorAt(run.x));
    }
  }
  assert.equal(sectors.size, SECTORS.length);
  assert.ok(run.vehicleStats['robo-rex'].longest > 20000);
});

test('a seeded crate triggers one Titan ride, a breakaway marker, and a safe ejection before the run ends', () => {
  const run = createRun(1378);
  const events = [];
  const crates = run.gates.filter(gate => gate.crate);
  assert.equal(crates.length, 1);
  const crate = crates[0].crate;
  let eject;
  for (let tick = 0; tick < 120 * 20 && !run.crash; tick++) {
    const thrust = run.distance < 155 || (run.distance >= 197 && run.distance < 227);
    stepRun(run, thrust, event => {
      events.push(event);
      if (event !== 'vehicle-eject') return;
      assert.equal(run.vehicle, null);
      assert.equal(run.crash, null);
      assert.ok(run.gates.every(gate => !overlapsGate(run.x, run.y, gate, run.time)));
      assert.equal(run.recovery.until, run.time + EJECTION_TIME);
      eject = run.distance;
    });
  }
  assert.ok(crate.collected && crate.markerBroken);
  for (const event of ['vehicle-mount', 'titan-land', 'titan-break', 'titan-jump', 'vehicle-eject', 'crash']) {
    assert.equal(events.filter(item => item === event).length, 1);
  }
  assert.ok(events.includes('titan-step'));
  assert.equal(run.vehicleStats.titan.rides, 1);
  assert.ok(run.vehicleStats.titan.distance > 31 && run.vehicleStats.titan.longest > 31);
  assert.ok(eject >= 214 && eject <= 218);
  assert.ok(run.distance > eject + 140);
  assert.equal(run.recovery, null);
});

test('a Titan pilot can follow its clearance guides through several laps without ejecting', () => {
  const run = createRun(1378);
  const sectors = new Set();
  for (let tick = 0; tick < 400 / STEP; tick++) {
    let thrust = run.distance < 155;
    if (run.distance >= 191) {
      const next = run.gates.find(gate => {
        const width = gate.door ? DOOR_HALF_WIDTH : gate.cryo ? CRYO_HALF_WIDTH
          : gate.drone ? DRONE_HALF : gate.steam ? STEAM_HALF_WIDTH : gate.half ?? 0;
        return gate.x > run.x - 0.75 - width;
      });
      const target = titanLane(next, CEILING);
      const gravity = gravityMultiplier(gravityFieldAt(run.gates, run.x), run.x);
      const deceleration = 24.6 * gravity;
      const acceleration = 42.5 - deceleration;
      const brake = run.vy >= 0 ? run.vy ** 2 / (2 * deceleration) : -(run.vy ** 2) / (2 * acceleration);
      thrust = run.y + brake < target;
    }
    stepRun(run, thrust);
    assert.equal(run.crash, null);
    if (run.distance >= 191) {
      assert.ok(run.vehicle, 'Ejected at ' + run.distance + ' m');
      sectors.add(run.course.sectorRoute.sectorAt(run.x));
    }
  }
  assert.equal(sectors.size, SECTORS.length);
  assert.ok(run.vehicleStats.titan.longest > 22000);
});

test('a ground-level crash freezes distance and emits only one crash event', () => {
  const run = createRun(81);
  let crashes = 0;
  for (let tick = 0; tick < 500; tick++) {
    stepRun(run, false, event => { if (event === 'crash') crashes++; });
  }
  assert.equal(crashes, 1);
  assert.ok(run.crash);
  assert.ok(run.distance > 60 && run.distance < 70);
  assert.equal(run.obstacles, 0);
  const before = { x: run.x, time: run.time, distance: run.distance };
  stepRun(run, true);
  assert.deepEqual({ x: run.x, time: run.time, distance: run.distance }, before);
});

test('a passed hazard counts once even while it remains streamed', () => {
  const run = createRun(81);
  const first = run.gates[0];
  while (run.x < first.x + 9 && !run.crash) stepClearance(run);
  assert.equal(run.crash, null);
  assert.ok(run.gates.includes(first));
  assert.equal(run.obstacles, 1);
  while (run.gates.includes(first) && !run.crash) stepClearance(run);
  assert.equal(run.obstacles, 1);
});

test('a coin can only be picked up once while its collider overlaps the pilot', () => {
  const run = createRun(1);
  const coin = run.gates[0].coins[0];
  run.x = coin.x - 0.35;
  run.y = coin.y - 0.77;
  let pickups = 0;
  for (let tick = 0; tick < 8; tick++) {
    stepRun(run, false, event => { if (event === 'coin') pickups++; });
  }
  assert.equal(run.coins, 1);
  assert.equal(pickups, 1);
});

test('1,000 courses repeat per seed and leave reachable, legal lanes across varied laps', () => {
  const opening = new Set();
  let rotors = 0;
  let drones = 0;
  let vents = 0;
  let emitters = 0;
  let pads = 0;
  const doorLanes = new Set();
  const laserModes = new Set();
  const pressDirections = new Set();
  const interceptorLanes = new Set();
  const gravityModes = new Set();
  const repeatFormations = new Set();
  for (let seed = 0; seed < 1000; seed++) {
    const a = createCourse(seed);
    const b = createCourse(seed);
    let previous;
    for (let index = 0; index < 96; index++) {
      const gate = a.next();
      assert.deepEqual(gate, b.next());
      const safeFeet = gate.coins.at(-1).y - 0.77;
      assert.ok(safeFeet >= 0 && safeFeet <= CEILING - PLAYER_TOP);
      assert.equal(overlapsGate(gate.x, safeFeet, gate), false);
      const center = gate.drone ? droneHeight(gate, 0) : gate.y;
      if (gate.steam) {
        vents++;
        const burst = (STEAM_BURST_AT + 0.1 - gate.phase + STEAM_PERIOD) % STEAM_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), BIOLOGICAL_RESEARCH);
        assert.equal(overlapsGate(gate.x, 0, gate, burst), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, burst), false);
      } else if (gate.cryo) {
        emitters++;
        const fire = (CRYO_FIRE_AT + 0.40 - gate.phase + CRYO_PERIOD) % CRYO_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), CRYOGENIC_LAB);
        assert.equal(overlapsGate(gate.x, CEILING - PLAYER_TOP, gate, fire), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, fire), false);
      } else if (gate.surge) {
        pads++;
        const energized = (SURGE_START_AT + 0.3 - gate.phase + SURGE_PERIOD) % SURGE_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), REACTOR_CORE);
        assert.ok(gate.coins[0].x < gate.x - gate.half && gate.coins.at(-1).x > gate.x + gate.half);
        assert.equal(overlapsGate(gate.x, 0, gate, energized), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, energized), false);
      } else if (gate.door) {
        doorLanes.add(gate.bottom);
        const closed = (DOOR_CLOSE_AT + DOOR_TRAVEL_TIME + 0.1 - gate.phase + DOOR_PERIOD) % DOOR_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), MAXIMUM_SECURITY);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, closed), false);
        const blocked = gate.bottom > 0 ? 0 : CEILING - PLAYER_TOP;
        assert.equal(overlapsGate(gate.x, blocked, gate, closed), true);
      } else if (gate.laser) {
        laserModes.add(gate.heights.length > 1 ? 'pair' : gate.sweep ? 'sweep' : 'single');
        const live = (LASER_START_AT + 0.2 - gate.phase + LASER_PERIOD) % LASER_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), AEROSPACE_HANGAR);
        assert.equal(overlapsGate(gate.x, laserHeight(gate, 0, live) - 0.78, gate, live), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, live), false);
        for (const height of gate.heights) {
          const reach = PLAYER_RADIUS + LASER_RADIUS + (gate.sweep ?? 0);
          assert.ok(safeFeet + 1.22 < height - reach || safeFeet + 0.34 > height + reach);
        }
      } else if (gate.press) {
        pressDirections.add(gate.inverted);
        const lowered = (PRESS_DESCEND_AT + PRESS_TRAVEL_TIME + 0.2 - gate.phase + PRESS_PERIOD) % PRESS_PERIOD;
        assert.equal(a.sectorRoute.sectorAt(gate.x), TRANSIT_NETWORK);
        assert.equal(overlapsGate(gate.x, gate.inverted ? 4.8 : 2.2, gate, lowered), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate, lowered), false);
        assert.ok(gate.inverted ? safeFeet >= 6.3 : safeFeet <= 0.2);
      } else if (gate.interceptor) {
        interceptorLanes.add(gate.y);
        assert.equal(a.sectorRoute.sectorAt(gate.x), DEFENSE_DIVISION);
        const hit = gate.y > 4 ? CEILING - PLAYER_TOP : 0;
        assert.equal(overlapsGate(gate.x, hit, gate), true);
        const margin = PLAYER_RADIUS + INTERCEPTOR_RADIUS + INTERCEPTOR_SWAY;
        assert.ok(safeFeet + 1.22 < gate.y - margin || safeFeet + 0.34 > gate.y + margin);
      } else if (gate.anomaly) {
        gravityModes.add(gate.gravity);
        assert.equal(a.sectorRoute.sectorAt(gate.x), CLASSIFIED_TECHNOLOGY);
        assert.equal(overlapsGate(gate.x, gate.y - 0.78, gate), true);
        assert.equal(overlapsGate(gate.x, safeFeet, gate), false);
        assert.equal(gravityMultiplier(gate, gate.x), gate.gravity);
      } else {
        assert.equal(overlapsGate(gate.x, center - 0.34, gate), true);
        if (gate.x >= FIRST_LAP_END && !gate.spin && !gate.drone) {
          assert.equal(gate.coins.length, 6);
          assert.ok(gate.coins.every(coin => coin.y >= 0.77 && coin.y <= CEILING - PLAYER_TOP + 0.77));
          repeatFormations.add(gate.coins.slice(0, -1).map(coin => (coin.x - gate.x).toFixed(1)).join(' '));
        }
      }
      if (gate.spin) {
        rotors++;
        assert.equal(a.sectorRoute.sectorAt(gate.x), ROBOTICS);
        // Sweeping the entire segment still leaves a corridor above and below.
        const reach = PLAYER_RADIUS + HAZARD_RADIUS;
        assert.ok(safeFeet + 1.22 < gate.y - gate.half - reach || safeFeet + 0.34 > gate.y + gate.half + reach);
      }
      if (gate.drone) {
        drones++;
        assert.equal(a.sectorRoute.sectorAt(gate.x), ROBOTICS);
        const clearance = DRONE_TRAVEL + DRONE_RADIUS + PLAYER_RADIUS;
        assert.ok(safeFeet + 1.22 < gate.y - clearance || safeFeet + 0.34 > gate.y + clearance);
      }
      if (index === 1) opening.add(gate.y);
      if (previous) {
        const travel = (gate.x - previous.x) / courseSpeed(gate.x);
        assert.ok(travel >= 2.08);
        assert.ok(gate.coins[0].x > previous.x);
      }
      previous = gate;
    }
  }
  assert.equal(opening.size, 3);
  assert.ok(rotors > 1000);
  assert.ok(drones > 1000);
  assert.ok(vents > 1000);
  assert.ok(emitters > 1000);
  assert.ok(pads > 1000);
  assert.equal(doorLanes.size, 3);
  assert.equal(laserModes.size, 3);
  assert.equal(pressDirections.size, 2);
  assert.equal(interceptorLanes.size, 2);
  assert.deepEqual([...gravityModes].sort(), [LIGHT_GRAVITY, HEAVY_GRAVITY]);
  assert.equal(repeatFormations.size, 4);
  assert.equal(courseSpeed(1e12), MAX_SPEED);
});

test('a one-button pilot can clear 60 seeded courses for 4.5 simulated minutes each', () => {
  for (let seed = 0; seed < 60; seed++) {
    const run = createRun(seed);
    for (let tick = 0; tick < 270 / STEP; tick++) {
      stepClearance(run);
      assert.equal(run.crash, null, 'Seed ' + seed + ', distance ' + run.distance);
      assert.ok(run.gates.length <= 4);
    }
    assert.ok(run.distance > 14000);
    assert.ok(run.coins > 400);
  }
});

test('rotating barrier damages its visible segment and not the remaining sweep area', () => {
  const gate = { x: 23, y: 4.25, half: 1.45, angle: 0, spin: Math.PI / 2 };
  const below = gate.y - 0.78;
  assert.equal(barrierAngle(gate, 1), Math.PI / 2);
  assert.equal(overlapsGate(gate.x + 1.1, below, gate, 0), false);
  assert.equal(overlapsGate(gate.x + 1.1, below, gate, 1), true);
  assert.equal(overlapsGate(gate.x + 2.2, below, gate, 1), false);
  assert.equal(overlapsGate(gate.x, 0, gate, 1), false);
  assert.equal(overlapsGate(gate.x, CEILING - PLAYER_TOP, gate, 1), false);
});

test('a patrol drone follows its seeded height and component-width collider', () => {
  const drone = { x: 23, y: 4.63, drone: true, phase: 0 };
  const raised = Math.PI / (2 * 1.65);
  assert.equal(droneHeight(drone, raised), drone.y + DRONE_TRAVEL);
  assert.equal(overlapsGate(23, drone.y - 1.22, drone, 0), true);
  assert.equal(overlapsGate(23, drone.y - 1.22, drone, raised), false);
  assert.equal(overlapsGate(24, droneHeight(drone, raised) - 0.78, drone, raised), true);
  assert.equal(overlapsGate(24.25, droneHeight(drone, raised) - 0.78, drone, raised), false);
});

test('a steam vent warns before its burst, then clears without blocking the upper route', () => {
  const gate = { x: 23, steam: true, phase: 0 };
  assert.equal(steamPhase(gate, STEAM_WARNING_AT - 0.01), 'idle');
  assert.equal(steamPhase(gate, STEAM_WARNING_AT), 'warning');
  assert.equal(overlapsGate(23, 0, gate, STEAM_WARNING_AT), false);
  assert.equal(steamPhase(gate, STEAM_BURST_AT), 'burst');
  assert.equal(overlapsGate(23, 0, gate, STEAM_BURST_AT), true);
  assert.equal(overlapsGate(23 + STEAM_HALF_WIDTH + PLAYER_RADIUS + 0.01, 0, gate, STEAM_BURST_AT), false);
  assert.equal(overlapsGate(23, STEAM_HEIGHT + PLAYER_RADIUS, gate, STEAM_BURST_AT), false);
  assert.equal(steamPhase(gate, STEAM_END_AT), 'idle');
  assert.equal(overlapsGate(23, 0, gate, STEAM_END_AT), false);
});

test('cryogenic emitters charge, grow downward, and leave a safe lower lane', () => {
  const gate = { x: 23, y: CEILING, cryo: true, phase: 0 };
  const midCharge = (CRYO_CHARGE_AT + CRYO_FIRE_AT) / 2;
  assert.ok(Math.abs(cryoBlast(gate, midCharge).charge - 0.5) < 1e-9);
  assert.equal(overlapsGate(23, 5.2, gate, midCharge), false);
  assert.ok(cryoBlast(gate, CRYO_FIRE_AT).length < 1);
  assert.equal(overlapsGate(23, 5.2, gate, CRYO_FIRE_AT), false);
  const firing = CRYO_FIRE_AT + 0.4;
  assert.equal(cryoBlast(gate, firing).length, CEILING - CRYO_BOTTOM);
  assert.equal(overlapsGate(23, 5.2, gate, firing), true);
  assert.equal(overlapsGate(23, 1.9, gate, firing), false);
  assert.equal(overlapsGate(23 + CRYO_HALF_WIDTH + PLAYER_RADIUS + 0.02, 5.2, gate, firing), false);
  assert.equal(overlapsGate(23, 5.2, gate, CRYO_END_AT), false);
});

test('a run can pass below a cryogenic blast and records a later cryogenic crash once', () => {
  const run = createRun(44);
  let crashes = 0;
  let hit;
  for (let tick = 0; tick < 120 * 44; tick++) {
    const thrust = run.distance < 1021 || run.distance >= 1121;
    stepRun(run, thrust, (event, state) => {
      if (event === 'crash') {
        crashes++;
        hit = state.distance;
      }
    });
  }
  assert.equal(crashes, 1);
  assert.equal(run.crash?.cryo, true);
  assert.ok(hit >= 1289 && hit <= 1294);
  assert.equal(run.distance, hit);
});

test('a floor surge warns before activating, stays within its marked pad, and clears after the burst', () => {
  const gate = { x: 23, y: 0, surge: true, phase: 0, half: 2.6 };
  const warning = (SURGE_WARNING_AT + SURGE_START_AT) / 2;
  assert.ok(Math.abs(floorSurge(gate, warning).charge - 0.5) < 1e-9);
  assert.equal(overlapsGate(23, 0, gate, warning), false);
  assert.equal(overlapsGate(23 + gate.half - 0.01, 0, gate, SURGE_START_AT), true);
  assert.equal(overlapsGate(23 + gate.half + PLAYER_RADIUS + 0.01, 0, gate, SURGE_START_AT), false);
  assert.equal(overlapsGate(23, SURGE_HEIGHT + PLAYER_RADIUS, gate, SURGE_START_AT), false);
  assert.equal(overlapsGate(23, 0, gate, SURGE_END_AT), false);
});

test('blast door panels warn, narrow toward a permanent opening, and retract', () => {
  const gate = { x: 23, bottom: 2.61, top: 5.79, ceiling: CEILING, door: true, phase: 0 };
  const warning = (DOOR_WARNING_AT + DOOR_CLOSE_AT) / 2;
  const midpoint = DOOR_CLOSE_AT + DOOR_TRAVEL_TIME / 2;
  const closed = DOOR_CLOSE_AT + DOOR_TRAVEL_TIME + 0.15;
  assert.equal(doorOpening(gate, warning).warning, true);
  assert.equal(doorOpening(gate, warning).top, CEILING);
  assert.equal(overlapsGate(23, 0, gate, warning), false);
  assert.ok(Math.abs(doorOpening(gate, midpoint).bottom - gate.bottom * 0.5) < 1e-9);
  assert.deepEqual(doorOpening(gate, closed), { warning: false, progress: 1, bottom: gate.bottom, top: gate.top });
  assert.equal(overlapsGate(23, 0, gate, closed), true);
  assert.equal(overlapsGate(23, CEILING - PLAYER_TOP, gate, closed), true);
  assert.equal(overlapsGate(23, 3.40, gate, closed), false);
  assert.equal(overlapsGate(23 + DOOR_HALF_WIDTH + PLAYER_RADIUS + 0.01, 0, gate, closed), false);
  assert.equal(overlapsGate(23, 0, gate, DOOR_REOPEN_AT + DOOR_TRAVEL_TIME + 0.01), false);
});

test('blast doors cycle through low, high, and middle openings across sector visits', () => {
  const course = createCourse(1175);
  const doors = Array.from({ length: 100 }, () => course.next()).filter(gate => gate.door);
  assert.deepEqual(doors.slice(0, 6).map(gate => gate.bottom), [0, 5.22, 2.61, 0, 5.22, 2.61]);
});

test('laser warnings are safe and live beams collide only along their span', () => {
  const single = { x: 20, half: 2.84, laser: true, heights: [1.04], phase: 0 };
  assert.equal(laserPhase(single, LASER_WARNING_AT), 'warning');
  assert.equal(overlapsGate(20, 0, single, LASER_WARNING_AT), false);
  assert.equal(laserPhase(single, LASER_START_AT), 'live');
  assert.equal(overlapsGate(20 - single.half + 0.05, 0, single, LASER_START_AT), true);
  assert.equal(overlapsGate(20 + single.half + PLAYER_RADIUS + LASER_RADIUS + 0.02, 0, single, LASER_START_AT), false);
  assert.equal(overlapsGate(20, 2.4, single, LASER_START_AT), false);
  assert.equal(overlapsGate(20, 0, single, LASER_END_AT), false);
  const double = { ...single, heights: [1.95, 6.54] };
  assert.equal(overlapsGate(20, 5.75, double, LASER_START_AT), true);
  assert.equal(overlapsGate(20, 3.47, double, LASER_START_AT), false);
  const sweep = { ...single, heights: [6.10], sweep: 0.78 };
  assert.notEqual(laserHeight(sweep, 0, LASER_START_AT), laserHeight(sweep, 0, LASER_START_AT + 0.55));
  assert.equal(overlapsGate(20, laserHeight(sweep, 0, LASER_START_AT) - 0.78, sweep, LASER_START_AT), true);
});

test('freight presses telegraph a stroke and preserve an escape lane on either wall', () => {
  const press = { x: 20, half: 1.18, ceiling: CEILING, inverted: false, press: true, phase: 0 };
  const warning = (PRESS_WARNING_AT + PRESS_DESCEND_AT) / 2;
  const midStroke = PRESS_DESCEND_AT + PRESS_TRAVEL_TIME * 0.5;
  const extended = PRESS_DESCEND_AT + PRESS_TRAVEL_TIME + 0.2;
  const down = freightPress(press, extended);
  assert.equal(freightPress(press, warning).warning, true);
  assert.equal(freightPress(press, warning).edge, CEILING);
  assert.ok(Math.abs(freightPress(press, midStroke).edge - (CEILING + PRESS_PLATEN_TOP) / 2) < 1e-9);
  assert.ok(Math.abs(down.edge - PRESS_PLATEN_TOP) < 1e-9);
  assert.equal(overlapsGate(20, 2.82, press, warning), false);
  assert.equal(overlapsGate(20, 2.82, press, extended), true);
  assert.equal(overlapsGate(20 + press.half + PLAYER_RADIUS + 0.01, 2.82, press, extended), false);
  assert.equal(overlapsGate(20, 0, press, extended), false);
  assert.equal(overlapsGate(20, 2.82, press, PRESS_RETRACT_AT + 0.60), false);
  const inverted = { ...press, inverted: true };
  assert.equal(overlapsGate(20, 4.8, inverted, extended), true);
  assert.equal(overlapsGate(20, CEILING - PLAYER_TOP, inverted, extended), false);
});

test('interceptors telegraph before launch and stay inside their assigned lane', () => {
  const gate = { x: 48, y: 1.31, interceptor: true, phase: 0 };
  assert.equal(interceptorWarning(gate, gate.x - INTERCEPTOR_WARNING_LEAD - 0.01), false);
  assert.equal(interceptorWarning(gate, gate.x - INTERCEPTOR_WARNING_LEAD), true);
  assert.equal(interceptorFlight(gate, gate.x - INTERCEPTOR_LAUNCH_LEAD - 0.01, 0).active, false);
  const launched = interceptorFlight(gate, gate.x - 6, 1);
  assert.equal(launched.active, true);
  assert.ok(launched.x > gate.x);
  assert.equal(interceptorWarning(gate, gate.x - 6), true);
  assert.equal(overlapsGate(gate.x - 6, 0, gate, 1), false);
  assert.equal(interceptorWarning(gate, gate.x), false);
  for (const time of [0, Math.PI / 9.2, Math.PI * 3 / 9.2]) {
    assert.ok(Math.abs(interceptorFlight(gate, gate.x, time).y - gate.y) <= INTERCEPTOR_SWAY + 1e-9);
    assert.equal(overlapsGate(gate.x, 0, gate, time), true);
    assert.equal(overlapsGate(gate.x, 2.4, gate, time), false);
    assert.equal(overlapsGate(gate.x, CEILING - PLAYER_TOP, { ...gate, y: 6.99 }, time), true);
  }
  assert.equal(interceptorFlight(gate, gate.x + 9, 2).active, false);
});

test('gravity anomalies blend in and out, change flight, and collide only at the core', () => {
  const light = { x: 50, y: 7.25, anomaly: true, gravity: LIGHT_GRAVITY };
  const heavy = { ...light, y: 1.14, gravity: HEAVY_GRAVITY };
  const start = light.x - GRAVITY_FIELD_HALF_WIDTH;
  assert.equal(gravityFieldAt([light], start - 0.1), undefined);
  assert.equal(gravityFieldAt([light], start - 0.1, 3), light);
  assert.equal(gravityMultiplier(light, start), 1);
  assert.ok(gravityMultiplier(light, start + 1) < 1 && gravityMultiplier(light, start + 1) > LIGHT_GRAVITY);
  assert.equal(gravityMultiplier(light, light.x), LIGHT_GRAVITY);
  assert.equal(gravityMultiplier(heavy, heavy.x), HEAVY_GRAVITY);
  assert.equal(gravityMultiplier(heavy, heavy.x + GRAVITY_FIELD_HALF_WIDTH), 1);
  const normalFall = { y: 4.0, vy: 0 };
  const slowFall = { ...normalFall }, fastFall = { ...normalFall };
  for (let i = 0; i < 24; i++) {
    advanceFlight(normalFall, false);
    advanceFlight(slowFall, false, STEP, LIGHT_GRAVITY);
    advanceFlight(fastFall, false, STEP, HEAVY_GRAVITY);
  }
  assert.ok(slowFall.y > normalFall.y && normalFall.y > fastFall.y);
  const lightRise = { y: 2, vy: 0 }, heavyRise = { ...lightRise };
  advanceFlight(lightRise, true, STEP, LIGHT_GRAVITY);
  advanceFlight(heavyRise, true, STEP, HEAVY_GRAVITY);
  assert.ok(lightRise.y > heavyRise.y && heavyRise.y > 2);
  assert.equal(overlapsGate(light.x, CEILING - PLAYER_TOP, light), true);
  assert.equal(overlapsGate(light.x, 0, light), false);
  assert.equal(overlapsGate(light.x + GRAVITY_CORE_RADIUS + PLAYER_RADIUS + 0.01, CEILING - PLAYER_TOP, light), false);
  assert.equal(overlapsGate(heavy.x, 0, heavy), true);
  assert.equal(overlapsGate(heavy.x, 3, heavy), false);
});

test('the introductory sectors share continuous room boundaries and blend their lighting', () => {
  const { sectorAt, lightingAt } = createSectorRoute(1378);
  const firstBoundary = ROOM_SIZE * 4.5;
  const secondBoundary = ROOM_SIZE * 14.5;
  const thirdBoundary = ROOM_SIZE * 24.5;
  const fourthBoundary = ROOM_SIZE * 34.5;
  const fifthBoundary = ROOM_SIZE * 44.5;
  const sixthBoundary = ROOM_SIZE * 54.5;
  const seventhBoundary = ROOM_SIZE * 64.5;
  const eighthBoundary = ROOM_SIZE * 74.5;
  const ninthBoundary = ROOM_SIZE * 84.5;
  const tenthBoundary = ROOM_SIZE * 94.5;
  assert.equal(roomCell(-8), -1);
  assert.equal(sectorAt(-500), PROTOTYPE_LAB);
  assert.equal(sectorAt(firstBoundary - 0.01), PROTOTYPE_LAB);
  assert.equal(sectorAt(firstBoundary), ROBOTICS);
  assert.equal(sectorAt(secondBoundary - 0.01), ROBOTICS);
  assert.equal(sectorAt(secondBoundary), BIOLOGICAL_RESEARCH);
  assert.equal(sectorAt(thirdBoundary), CRYOGENIC_LAB);
  assert.equal(sectorAt(fourthBoundary), REACTOR_CORE);
  assert.equal(sectorAt(fifthBoundary), MAXIMUM_SECURITY);
  assert.equal(sectorAt(sixthBoundary), AEROSPACE_HANGAR);
  assert.equal(sectorAt(seventhBoundary), TRANSIT_NETWORK);
  assert.equal(sectorAt(eighthBoundary), DEFENSE_DIVISION);
  assert.equal(sectorAt(ninthBoundary), CLASSIFIED_TECHNOLOGY);
  assert.equal(sectorAt(tenthBoundary), PROTOTYPE_LAB);
  assert.deepEqual(lightingAt(firstBoundary - 4), { current: PROTOTYPE_LAB, neighboring: PROTOTYPE_LAB, mix: 0 });
  assert.deepEqual(lightingAt(firstBoundary), { current: ROBOTICS, neighboring: PROTOTYPE_LAB, mix: 0.5 });
  assert.deepEqual(lightingAt(secondBoundary), { current: BIOLOGICAL_RESEARCH, neighboring: ROBOTICS, mix: 0.5 });
  assert.deepEqual(lightingAt(thirdBoundary), { current: CRYOGENIC_LAB, neighboring: BIOLOGICAL_RESEARCH, mix: 0.5 });
  assert.deepEqual(lightingAt(fourthBoundary), { current: REACTOR_CORE, neighboring: CRYOGENIC_LAB, mix: 0.5 });
  assert.deepEqual(lightingAt(fifthBoundary), { current: MAXIMUM_SECURITY, neighboring: REACTOR_CORE, mix: 0.5 });
  assert.deepEqual(lightingAt(sixthBoundary), { current: AEROSPACE_HANGAR, neighboring: MAXIMUM_SECURITY, mix: 0.5 });
  assert.deepEqual(lightingAt(seventhBoundary), { current: TRANSIT_NETWORK, neighboring: AEROSPACE_HANGAR, mix: 0.5 });
  assert.deepEqual(lightingAt(eighthBoundary), { current: DEFENSE_DIVISION, neighboring: TRANSIT_NETWORK, mix: 0.5 });
  assert.deepEqual(lightingAt(ninthBoundary), { current: CLASSIFIED_TECHNOLOGY, neighboring: DEFENSE_DIVISION, mix: 0.5 });
  assert.deepEqual(lightingAt(tenthBoundary), { current: PROTOTYPE_LAB, neighboring: CLASSIFIED_TECHNOLOGY, mix: 0.5 });
});

test('later laps shuffle sectors and every visit streams all eight room layouts', () => {
  const firstReturn = 95;
  const firstRepeatedLap = new Set();
  for (const seed of [0, 1, 42, 1378, 0xffffffff]) {
    const route = createSectorRoute(seed);
    const freshRoute = createSectorRoute(seed);
    const layoutWindow = [];
    const sequences = new Set();
    for (let cell = -10; cell < firstReturn + 1000; cell++) {
      const key = route.sectorForCell(cell).id + '/' + route.roomLayoutAt(cell);
      assert.ok(!layoutWindow.includes(key), 'A room must be available to the renderer when its layout repeats');
      layoutWindow.push(key);
      if (layoutWindow.length === 6) layoutWindow.shift();
    }
    for (let lap = 0; lap < 10; lap++) {
      const start = firstReturn + lap * 100;
      const sectors = Array.from({ length: 10 }, (_, offset) => route.sectorForCell(start + offset * 10));
      assert.equal(sectors[0], PROTOTYPE_LAB);
      assert.deepEqual(new Set(sectors), new Set(SECTORS));
      const order = sectors.map(sector => sector.id).join(' ');
      sequences.add(order);
      if (lap === 0) firstRepeatedLap.add(order);
      for (let section = 0; section < sectors.length; section++) {
        const cell = start + section * 10;
        const layouts = Array.from({ length: 10 }, (_, offset) => route.roomLayoutAt(cell + offset));
        assert.equal(new Set(layouts).size, ROOM_LAYOUT_COUNT);
        assert.equal(freshRoute.sectorForCell(cell), sectors[section]);
        assert.equal(freshRoute.roomLayoutAt(cell), layouts[0]);
        assert.deepEqual(route.lightingAt((cell - 0.5) * ROOM_SIZE), {
          current: sectors[section], neighboring: freshRoute.sectorForCell(cell - 1), mix: 0.5,
        });
      }
    }
    assert.ok(sequences.size > 1);
  }
  assert.ok(firstRepeatedLap.size > 1);
});

test('save data validates malformed fields, supports migration, and awards a crashed run once', () => {
  assert.equal(decodeSave('not JSON').coins, 0);
  assert.equal(decodeSave('{"version":0,"bestDistance":48,"totalCoins":12}').best, 48);
  const invalid = decodeSave('{"version":1,"best":-5,"coins":"100","settings":{"quality":"bad","effects":12}}');
  assert.deepEqual([invalid.best, invalid.coins, invalid.settings.quality, invalid.settings.effects], [0, 0, 'auto', 1]);
  const prior = decodeSave('{"version":1,"vehicles":{"titan":{"rides":5,"distance":231}}}');
  assert.deepEqual([prior.vehicles.titan.rides, prior.vehicles.titan.distance, prior.vehicles.velocity.rides], [5, 231, 0]);
  const data = new Map();
  const store = openSave({ getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) });
  assert.equal(store.read().vehicles.titan.rides, 0);
  store.discoverVehicle(TITAN.id, 1710000000000);
  store.discoverVehicle(TITAN.id, 1711000000000);
  store.discoverVehicle(VELOCITY.id, 1712000000000);
  const run = { distance: 256, coins: 12, vehicleStats: { titan: { rides: 2, distance: 76.8, longest: 52.9, coins: 4 },
    velocity: { rides: 1, distance: 108.2, longest: 108.2, coins: 3 } } };
  assert.equal(store.complete(run).runs, 0);
  run.crash = true;
  store.complete(run);
  store.complete(run);
  store.updateSettings({ quality: 'high' });
  const saved = decodeSave(data.get(SAVE_KEY));
  assert.deepEqual([saved.best, saved.coins, saved.runs, saved.settings.quality], [256, 20, 1, 'high']);
  assert.equal(saved.progression.coins, 12);
  assert.deepEqual(saved.vehicles.titan, { firstDiscovery: 1710000000000, rides: 2, distance: 76, longest: 52, coins: 4 });
  assert.deepEqual(saved.vehicles.velocity, { firstDiscovery: 1712000000000, rides: 1, distance: 108, longest: 108, coins: 3 });
});

test('storage permission failure leaves an in-memory run record', () => {
  const store = openSave({ getItem: () => { throw Error('storage disabled'); } });
  store.complete({ crash: true, distance: 80, coins: 3 });
  assert.equal(store.available, false);
  assert.equal(store.read().best, 80);
});

test('all levels have the specified ranks and XP rolls into repeatable mastery at level 50', () => {
  const starts = new Map([[1, 'Recruit'], [6, 'Cadet'], [11, 'Test Pilot'], [16, 'Flight Specialist'],
    [21, 'Flight Commander'], [26, 'Elite Operative'], [31, 'Master Aviator'], [41, 'Legendary Daredevil'], [50, 'NEXUS Legend']]);
  let xp = 0;
  let rank;
  for (let level = 1; level <= 50; level++) {
    rank = starts.get(level) ?? rank;
    const status = pilotStatus(xp);
    assert.equal(status.level, level);
    assert.equal(status.rank, rank);
    assert.equal(status.progress, 0);
    assert.equal(pilotStatus(xp + status.target - 1).progress, status.target - 1);
    if (level < 50) xp += status.target;
  }
  assert.equal(pilotStatus(xp + 12000).mastery, 1);
  assert.equal(pilotStatus(xp + 12000).progress, 2000);
});

test('missions rotate independently and only completed runs advance or reward an objective', () => {
  const store = openSave();
  const missions = MISSIONS.flat();
  assert.equal(new Set(missions.map(mission => mission.description)).size, 121);
  assert.equal(new Set(TROPHIES.map(trophy => trophy.id)).size, 63);
  const abandoned = { distance: 200, coins: 20, obstacles: 4 };
  store.complete(abandoned, () => assert.fail('Abandoned run awarded progress'));
  assert.deepEqual(activeMissions(store.read().progression).map(mission => mission.progress), [0, 0, 0]);
  const first = { crash: true, distance: 100, coins: 5, obstacles: 1 };
  store.complete(first);
  store.complete(first, () => assert.fail('The same crash earned rewards twice'));
  assert.deepEqual(activeMissions(store.read().progression).map(mission => mission.progress), [100, 5, 1]);
  const second = { crash: true, distance: 180, coins: 7, obstacles: 1 };
  store.complete(second, award => {
    assert.deepEqual(award.missions.map(mission => mission.metric), ['distance', 'supply', 'obstacles']);
    assert.equal(award.bonusCoins, 12);
  });
  assert.deepEqual(activeMissions(store.read().progression).map(mission => [mission.metric, mission.progress]),
    [['logged', 0], ['coins', 0], ['rides', 0]]);
  assert.equal(store.read().coins, 24);
  assert.equal(store.read().progression.coins, 12);
  assert.equal(store.read().progression.distance, 280);
});

test('legacy saves keep known totals, and trophies, promotion and mastery rewards survive reload', () => {
  let raw = JSON.stringify({ version: 0, bestDistance: 500, totalCoins: 25, runs: 2 });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  let store = openSave(storage);
  assert.deepEqual([store.read().progression.xp, store.read().progression.distance, store.read().progression.coins], [0, 500, 25]);
  let threshold = 0;
  while (pilotStatus(threshold).level < 50) threshold += pilotStatus(threshold).target;
  raw = JSON.stringify({ ...store.read(), progression: { ...store.read().progression, xp: threshold - 1 } });
  const run = { crash: true, distance: 72, coins: 0 };
  store.complete(run, award => {
    assert.equal(award.current.level, 50);
    assert.deepEqual(award.promotions.map(([level]) => level), [50]);
    assert.equal(award.promotionCoins, 250);
    assert.ok(award.trophies.some(trophy => trophy.id === 'rank-50'));
  });
  assert.equal(store.read().progression.distance, 572);
  const earned = store.read().progression.earned;
  assert.ok(earned['rank-50'] > 0);
  store = openSave(storage);
  const before = store.read().coins;
  store.complete({ ...run, distance: 24, coins: 5000 }, award => {
    assert.equal(award.promotionCoins, 0);
    assert.equal(award.masteryCoins, 250);
    assert.ok(award.trophies.every(trophy => !earned[trophy.id]));
    assert.equal(store.read().coins, before + 5000 + award.bonusCoins);
  });
  assert.equal(store.read().progression.earned['rank-50'], earned['rank-50']);
  assert.equal(pilotStatus(store.read().progression.xp).mastery, 1);
});

test('sector discovery follows the precise crossing even when meters round down', () => {
  const x = FIRST_SECTOR_ENTRIES[1];
  const distance = Math.floor(x * METERS_PER_UNIT);
  let raw = JSON.stringify({ version: 1, best: 120, runs: 1,
    progression: { earned: { 'first-flight': 1710000000000 }, missions: [{ completed: 3, position: 3 }] } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const store = openSave(storage);
  store.complete({ crash: true, distance, x }, award => {
    assert.equal(award.missions[0].metric, 'sector');
    assert.equal(award.xp, Math.floor(distance / 8) + 22 + award.missions[0].xp);
  });
  const restored = openSave(storage);
  assert.equal(restored.read().progression.sectors, 2);
  restored.complete({ crash: true, distance, x }, award => assert.equal(award.xp, Math.floor(distance / 8)));
});

test('the Workshop catalog has 40 original model configurations and releases replaced resources', () => {
  assert.equal(new Set(JETPACKS.map(pack => pack.id)).size, 40);
  assert.equal(new Set(JETPACKS.map(pack => pack.price)).size, 40);
  const parent = new Group();
  const slot = createJetpackSlot(parent);
  let replaced = 0;
  for (const pack of JETPACKS) {
    slot.select(pack);
    slot.pose(9.3, true, false);
    assert.equal(parent.children.length, 1);
    const model = parent.children[0];
    assert.equal(model.name, pack.id);
    const mesh = model.getObjectByProperty('isMesh', true);
    mesh.geometry.addEventListener('dispose', () => { replaced++; });
    slot.select(pack);
    assert.equal(parent.children[0], model);
  }
  slot.dispose();
  assert.equal(replaced, 40);
});

test('Workshop purchases validate clearance, funds and ownership and keep earned coin stats', () => {
  let raw = JSON.stringify({ version: 1, coins: 200, best: 318,
    jetpacks: { owned: ['invalid', 'classic-rocket', 'classic-rocket'], equipped: 'inferno' } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const store = openSave(storage);
  assert.deepEqual(store.read().jetpacks, { owned: [CLASSIC_ROCKET.id], equipped: CLASSIC_ROCKET.id });
  assert.equal(store.buyJetpack('bogus'), 'unknown');
  assert.equal(store.buyJetpack('falcon-drive'), 'locked');
  assert.equal(store.equipJetpack('twin-thruster'), false);
  assert.equal(store.buyJetpack('twin-thruster'), 'purchased');
  assert.equal(store.buyJetpack('twin-thruster'), 'owned');
  assert.equal(store.buyJetpack('military-prototype'), 'insufficient');
  assert.equal(store.equipJetpack('twin-thruster'), true);
  const { coins, best, progression, jetpacks } = openSave(storage).read();
  assert.equal(best, 318);
  assert.equal(coins, 200 - findJetpack('twin-thruster').price);
  assert.equal(progression.coins, 200);
  assert.deepEqual(jetpacks, { owned: ['classic-rocket', 'twin-thruster'], equipped: 'twin-thruster' });
});

test('concurrent tabs share the purchase and run payout lock', async () => {
  let raw = JSON.stringify({ version: 1, coins: 75 });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  let tail = Promise.resolve();
  const locks = { request(key, operation) {
    assert.equal(key, SAVE_KEY);
    const request = tail.then(operation);
    tail = request.catch(() => {});
    return request;
  } };
  const first = openSave(storage, locks);
  const second = openSave(storage, locks);
  const [purchase, duplicate, outfit] = await Promise.all([
    first.transact(() => first.buyJetpack('twin-thruster')),
    second.transact(() => second.buyJetpack('twin-thruster')),
    second.transact(() => second.buyOutfit('mechanic')),
    second.transact(() => second.complete({ distance: 85, coins: 2, crash: true })),
  ]);
  assert.deepEqual([purchase, duplicate], ['purchased', 'owned']);
  assert.equal(outfit, 'insufficient');
  assert.equal(first.read().coins, 2);
  assert.equal(first.read().runs, 1);
  assert.deepEqual(first.read().jetpacks.owned, ['classic-rocket', 'twin-thruster']);
});

test('all 30 outfits fit the standing, flight and rider poses on the same jetpack attachment', () => {
  assert.equal(new Set(OUTFITS.map(outfit => outfit.id)).size, 30);
  assert.equal(new Set(OUTFITS.map(outfit => outfit.price)).size, 30);
  const kit = makeKit();
  const pilot = createPilot(kit, new Group(), {
    silver: kit.material(0x8299a9), ink: kit.material(0x15212e), cyan: kit.material(0x59d6fc), safety: kit.material(0xec8042),
  });
  const jetpack = findJetpack('golden-phoenix');
  const input = { time: 1.4, x: 0, y: 0, vy: 0, reducedMotion: true, jetpack };
  let previous;
  let rocket;
  let disposed = 0;
  for (const outfit of OUTFITS) {
    pilot.pose({ ...input, outfit, menu: true, previewRotation: 0.61 });
    assert.equal(pilot.root.getObjectByName('cryo-shell').visible, false);
    if (previous) assert.equal(previous.parent, null);
    previous = pilot.root.getObjectByName(outfit.id);
    if (outfit !== CLASSIC_DAREDEVIL) {
      assert.ok(previous?.parent, outfit.id);
      previous.getObjectByProperty('isMesh', true).geometry.addEventListener('dispose', () => { disposed++; });
    }
    rocket ??= pilot.root.getObjectByName(jetpack.id);
    pilot.pose({ ...input, outfit, active: true, thrust: true });
    assert.equal(pilot.root.getObjectByName(jetpack.id), rocket);
    pilot.pose({ ...input, outfit, active: true, ridePose: 'velocity' });
    const bounds = new Box3().setFromObject(pilot.root);
    assert.ok(Number.isFinite(bounds.max.y) && bounds.max.y < 2, outfit.id);
  }
  pilot.dispose();
  kit.dispose();
  assert.equal(disposed, 29);
});

test('Jett’s cloth surfaces follow both joints and the Overdrive nozzles deploy with thrust', () => {
  const kit = makeKit();
  const pilot = createPilot(kit, new Group(), {
    silver: kit.material(0x8299a9), ink: kit.material(0x15212e), cyan: kit.material(0x59d6fc), safety: kit.material(0xec8042),
  });
  const cloth = [];
  pilot.root.traverse(mesh => { if (mesh.isSkinnedMesh) cloth.push(mesh); });
  assert.equal(cloth.length, 4);
  const base = { time: 0, x: 0, y: 0, vy: 0, reducedMotion: true };
  const readCloth = () => {
    pilot.root.updateMatrixWorld(true);
    return cloth.map(mesh => {
      const weights = mesh.geometry.getAttribute('skinWeight');
      const middle = Array.from({ length: weights.count }, (_, index) => index).find(index => weights.getY(index) > 0.2 && weights.getY(index) < 0.8);
      assert.ok(middle !== undefined);
      assert.ok(Math.abs(weights.getX(middle) + weights.getY(middle) - 1) < 1e-6);
      return mesh.getVertexPosition(middle, new Vector3()).applyMatrix4(mesh.matrixWorld);
    });
  };
  pilot.pose({ ...base, cinematicIdle: true });
  const rest = readCloth();
  const nozzle = pilot.root.getObjectByName('overdrive-nozzle-left');
  const idleNozzle = nozzle.position.y;
  pilot.pose({ ...base, active: true, thrust: true });
  const deployed = readCloth();
  deployed.forEach((point, index) => {
    assert.ok(point.toArray().every(Number.isFinite));
    assert.ok(point.distanceTo(rest[index]) > 0.01);
  });
  assert.ok(nozzle.position.y < idleNozzle);
  assert.equal(pilot.root.getObjectByName('classic-flight-harness').visible, true);
  pilot.pose({ ...base, outfit: OUTFITS.find(outfit => outfit.id === 'astronaut') });
  assert.equal(pilot.root.getObjectByName('classic-flight-harness').visible, false);
  assert.equal(nozzle.position.y, idleNozzle);
  pilot.dispose();
  kit.dispose();
});

test('reduced flashing holds the floor surge arcs steady and preserves active and high-contrast cues', () => {
  const kit = makeKit();
  const buildSurge = createFloorSurgeFactory(kit, { ink: kit.material(0x15212e) });
  const surge = buildSurge(new Group());
  const arcs = surge.root.getObjectByProperty('isLineSegments', true);
  const options = { reducedMotion: false, reducedFlashing: true, highContrast: true };
  const gate = { x: 23, half: 2.8, phase: 0, surge: true };
  const activeAt = SURGE_START_AT + 0.05;
  const positions = () => Array.from(arcs.geometry.getAttribute('position').array);
  surge.update(gate, SURGE_WARNING_AT + 0.1, options);
  assert.equal(arcs.parent.visible, false);
  surge.update(gate, activeAt, options);
  assert.equal(arcs.parent.visible, true);
  assert.ok(arcs.parent.children.some(shape => shape.visible && shape.material?.opacity === 0.68));
  const steady = positions();
  surge.update(gate, activeAt + 0.16, options);
  assert.deepEqual(positions(), steady);
  surge.update(gate, activeAt + 0.16, { ...options, reducedFlashing: false });
  assert.notDeepEqual(positions(), steady);
  surge.update(gate, SURGE_END_AT + 0.1, options);
  assert.equal(arcs.parent.visible, false);
  kit.dispose();
});

test('outfit purchases persist without replacing a saved jetpack or reducing lifetime coins', () => {
  let raw = JSON.stringify({ version: 1, coins: 180, best: 320, progression: { coins: 220 },
    jetpacks: { equipped: 'twin-thruster', owned: ['twin-thruster'] },
    outfits: { equipped: 'astronaut', owned: ['not-an-outfit', 'classic-daredevil', 'classic-daredevil'] },
  });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const store = openSave(storage);
  assert.deepEqual(store.read().outfits, { owned: [CLASSIC_DAREDEVIL.id], equipped: CLASSIC_DAREDEVIL.id });
  assert.equal(store.buyOutfit('astronaut'), 'locked');
  assert.equal(store.buyOutfit('unknown'), 'unknown');
  assert.equal(store.equipOutfit('mechanic'), false);
  assert.equal(store.buyOutfit('mechanic'), 'purchased');
  assert.equal(store.buyOutfit('mechanic'), 'owned');
  assert.equal(store.equipOutfit('mechanic'), true);
  const saved = openSave(storage).read();
  assert.equal(saved.coins, 115);
  assert.equal(saved.progression.coins, 220);
  assert.equal(saved.jetpacks.equipped, 'twin-thruster');
  assert.deepEqual(saved.outfits, { owned: [CLASSIC_DAREDEVIL.id, 'mechanic'], equipped: 'mechanic' });
});
