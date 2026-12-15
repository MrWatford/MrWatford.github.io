import assert from 'node:assert/strict';
import test from 'node:test';
import { CEILING, courseSpeed, createCourse } from '../src/course.js';
import { overlapsGate } from '../src/hazards.js';
import { createRun, STEP, stepRun } from '../src/run.js';
import { openSave, readBackup } from '../src/save.js';
import { EJECTION_TIME, overlapsVehicle, podBounceHeight, WRECKING_POD } from '../src/vehicles.js';
import { approachWreckingPod, stepClearance } from './test-pilot.mjs';

test('the pod holds one bounce per press and buffers only a late tap', () => {
  const advance = (body, presses = 0) => WRECKING_POD.advance(body, true, STEP, 1, CEILING, presses);
  const body = { y: 0, vy: 0, grounded: true, vehicle: {} };
  advance(body, 1);
  assert.ok(body.vy > 14 && !body.grounded);
  let apex = body.y;
  for (let i = 0; i < 160; i++) {
    advance(body);
    apex = Math.max(apex, body.y);
  }
  assert.ok(apex > 4.2 && apex < 4.5);
  assert.equal(body.y, 0, 'holding leaves the pod rolling after it lands');

  Object.assign(body, { y: 1.9, vy: 1, grounded: false });
  advance(body, 1);
  for (let i = 0; i < 100; i++) advance(body);
  assert.equal(body.y, 0, 'a tap high in the air expires before landing');

  Object.assign(body, { y: 0.18, vy: -6, grounded: false });
  advance(body, 1);
  assert.ok(body.vy < 0 && body.vehicle.bounceBuffer > 0);
  while (!body.grounded) advance(body);
  advance(body);
  assert.ok(body.vy > 14 && !body.grounded);
  assert.equal(body.vehicle.bounceBuffer, 0);
});

test('seeded pod lanes match the bounce arc across the facility, including timed gates', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    const daily = createCourse(seed, new Set(), false, { vehicles: false });
    for (let index = 0; index < 220; index++) {
      const gate = course.next(WRECKING_POD);
      assert.equal(daily.next().crate, undefined);
      const speed = courseSpeed(gate.x) * WRECKING_POD.speedScale;
      for (const phase of [0.15, 0.9, 1.75, 2.6, 3.10, 3.92, 4.4, 5.6, 7.3]) {
        for (const offset of [-3.6, -2.5, -1, 0, 1, 2.5, 3.6]) {
          const y = WRECKING_POD.lane(gate) ? podBounceHeight(gate, offset, speed) : 0;
          assert.ok(y >= 0 && y + WRECKING_POD.height < CEILING);
          assert.equal(overlapsVehicle(gate.x + offset, y, gate, phase + offset / speed, WRECKING_POD), false,
            `Pod route blocked in seed ${seed} at gate ${index}, offset ${offset}`);
        }
      }
    }
  }
});

test('the Classic pod crate leads to a live bounce, safe ejection and permanent ride rewards', () => {
  let raw = JSON.stringify({ version: 1, best: 16, coins: 0, runs: 1, vehicles: { 'aero-armor': { rides: 1, distance: 243 } } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const store = openSave(storage);
  const run = createRun(1378, 16, ['coin-magnet'], { discoveries: true });
  let mount, bounce, eject;
  while (!run.crash && run.distance < 4300) {
    const cue = run.vehicle?.profile.jumpCue?.(run);
    const press = Number(!bounce && run.grounded && cue != null && run.x >= cue);
    stepRun(run, !mount && approachWreckingPod(run.distance), event => {
      if (event === 'vehicle-mount') {
        assert.equal(run.vehicle.profile, WRECKING_POD);
        store.discoverVehicle(WRECKING_POD.id, 1800000000000);
        mount = run.distance;
      }
      if (event === 'wrecking-pod-jump') bounce = run.distance;
      if (event === 'vehicle-eject') {
        assert.equal(run.wreck.profile, WRECKING_POD);
        assert.equal(run.vehicle, null);
        assert.equal(run.recovery.until, run.time + EJECTION_TIME);
        assert.ok(run.gates.every(gate => !overlapsGate(run.x, run.y, gate, run.time)));
        eject = run.distance;
      }
    }, STEP, press);
  }
  assert.ok(mount >= 3028 && mount <= 3040);
  assert.ok(bounce > mount + 200 && eject > bounce + 400 && run.crash && run.distance > eject + 100);
  store.complete(run, award => assert.ok(award.trophies.some(trophy => trophy.id === 'wrecking-pod-pilot')));
  const backup = readBackup(openSave(storage).exportBackup()).data;
  assert.equal(backup.vehicles['aero-armor'].distance, 243);
  assert.equal(backup.vehicles['wrecking-pod'].firstDiscovery, 1800000000000);
  assert.equal(backup.vehicles['wrecking-pod'].rides, 1);
  assert.ok(backup.vehicles['wrecking-pod'].longest > 900);
});

test('a mounted Wrecking Pod can follow the bounce markers through all ten sectors', () => {
  const run = createRun(1378, 0, ['coin-magnet']);
  const sectors = new Set();
  while (!run.vehicle && !run.crash && run.distance < 3100) stepRun(run, approachWreckingPod(run.distance));
  while (run.distance < 22500) {
    assert.equal(run.vehicle?.profile, WRECKING_POD, `lost pod at ${run.distance} m`);
    assert.equal(run.crash, null);
    sectors.add(run.course.sectorRoute.sectorAt(run.x).id);
    stepClearance(run);
  }
  assert.equal(sectors.size, 10);
  assert.ok(run.vehicleStats[WRECKING_POD.id].longest > 19000);
});
