import assert from 'node:assert/strict';
import test from 'node:test';
import { CEILING, createCourse } from '../src/course.js';
import { overlapsGate } from '../src/hazards.js';
import { createRun, STEP, stepRun } from '../src/run.js';
import { openSave, readBackup, SAVE_KEY } from '../src/save.js';
import { AERO_ARMOR, EJECTION_TIME, overlapsVehicle } from '../src/vehicles.js';
import { approachAeroArmor, stepClearance } from './test-pilot.mjs';

test('Aero Armor responds to one-button thrust and brakes quickly on release', () => {
  const body = { y: 2, vy: 0, grounded: false };
  for (let i = 0; i < 36; i++) AERO_ARMOR.advance(body, true, STEP, 1, CEILING);
  assert.ok(body.y > 3.6 && body.vy > 8);
  for (let i = 0; i < 15; i++) AERO_ARMOR.advance(body, false, STEP, 1, CEILING);
  assert.ok(body.vy < -2, 'release reverses a full-speed climb within 125 ms');
  for (let i = 0; i < 150; i++) AERO_ARMOR.advance(body, false, STEP, 1, CEILING);
  assert.deepEqual(body, { y: 0, vy: 0, grounded: true });
  for (let i = 0; i < 140; i++) AERO_ARMOR.advance(body, true, STEP, 1.38, CEILING);
  assert.equal(body.y, CEILING - AERO_ARMOR.height);
  assert.equal(body.vy, 0);
});

test('Aero Armor keeps a clear lane across hazard phases and stays out of jetpack-only courses', () => {
  for (let seed = 0; seed < 12; seed++) {
    const course = createCourse(seed);
    const daily = createCourse(seed, new Set(), false, { vehicles: false });
    for (let i = 0; i < 220; i++) {
      const gate = course.next(AERO_ARMOR);
      assert.equal(daily.next(AERO_ARMOR).crate, undefined);
      const lane = AERO_ARMOR.lane(gate, CEILING);
      assert.ok(lane >= 0 && lane <= CEILING - AERO_ARMOR.height);
      assert.ok(gate.coins.every(coin => coin.y === lane + AERO_ARMOR.coinCenter));
      for (const time of [0, 0.4, 1.3, 2.4, 2.85, 3.4, 4.1, 5, 7]) {
        for (const offset of [-3.5, -2.5, -1, 0, 1, 2.5, 3.5]) {
          assert.equal(overlapsVehicle(gate.x + offset, lane, gate, time, AERO_ARMOR), false);
        }
      }
    }
  }
});

test('the seeded Aero Armor pickup, ejection and first-ride reward persist in older saves and backups', () => {
  let raw = JSON.stringify({ version: 1, best: 150, coins: 0, runs: 1, vehicles: { titan: { rides: 2, distance: 75 } } });
  const storage = { getItem: key => key === SAVE_KEY ? raw : null, setItem: (_, value) => { raw = value; } };
  const store = openSave(storage);
  assert.equal(store.read().vehicles[AERO_ARMOR.id].rides, 0);
  const run = createRun(1378, 150, ['coin-magnet'], { discoveries: true });
  let mount;
  let ejected;
  while (!run.crash && run.distance < 3300) {
    const thrust = mount ? run.distance < 2500 : approachAeroArmor(run.distance);
    stepRun(run, thrust, event => {
      if (event === 'vehicle-mount') {
        assert.equal(run.vehicle.profile, AERO_ARMOR);
        store.discoverVehicle(AERO_ARMOR.id, 1800000000000);
        mount = run.distance;
      }
      if (event === 'vehicle-eject') {
        assert.equal(run.wreck.profile, AERO_ARMOR);
        assert.equal(run.vehicle, null);
        assert.equal(run.recovery.until, run.time + EJECTION_TIME);
        assert.ok(run.gates.every(gate => !overlapsGate(run.x, run.y, gate, run.time)));
        ejected = run.distance;
      }
    });
  }
  assert.ok(mount >= 2460 && mount <= 2470);
  assert.ok(ejected > mount + 150 && run.distance > ejected + 300 && run.crash);
  store.complete(run, award => assert.ok(award.trophies.some(trophy => trophy.id === 'aero-armor-pilot')));
  const restored = readBackup(openSave(storage).exportBackup()).data;
  assert.equal(restored.vehicles.titan.rides, 2);
  assert.deepEqual(restored.vehicles[AERO_ARMOR.id], { firstDiscovery: 1800000000000, rides: 1,
    distance: Math.floor(run.vehicleStats[AERO_ARMOR.id].distance), longest: Math.floor(run.vehicleStats[AERO_ARMOR.id].longest),
    coins: run.vehicleStats[AERO_ARMOR.id].coins });
});

test('Aero Armor can clear all ten sectors over an extended mounted run', () => {
  const run = createRun(1378, 0, ['coin-magnet']);
  const sectors = new Set();
  while (!run.vehicle && !run.crash && run.distance < 2500) stepRun(run, approachAeroArmor(run.distance));
  while (run.distance < 22500) {
    assert.equal(run.vehicle?.profile, AERO_ARMOR, `lost armor at ${run.distance} m`);
    assert.equal(run.crash, null);
    sectors.add(run.course.sectorRoute.sectorAt(run.x).id);
    stepClearance(run);
  }
  assert.equal(sectors.size, 10);
  assert.ok(run.vehicleStats[AERO_ARMOR.id].longest > 20000);
});
