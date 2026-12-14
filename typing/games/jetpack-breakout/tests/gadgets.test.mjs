import assert from 'node:assert/strict';
import test from 'node:test';
import { createCourse } from '../src/course.js';
import { coinPayout, GADGET_RULES as rules, GADGETS } from '../src/gadgets.js';
import { interceptorFlight } from '../src/hazards.js';
import { createRun, STEP, stepRun } from '../src/run.js';
import { decodeSave, openSave } from '../src/save.js';
import { EJECTION_TIME, TITAN } from '../src/vehicles.js';

test('the Gadget Lab keeps two owned compatible items across save reloads', () => {
  assert.equal(new Set(GADGETS.map(item => item.id)).size, 15);
  assert.deepEqual(decodeSave(null).gadgets, { owned: ['coin-magnet'], equipped: [null, null] });
  let raw = JSON.stringify({ version: 1, coins: 6000, progression: { xp: 100000 }, gadgets: {
    owned: ['unknown', 'coin-magnet', 'precision-collector', 'precision-collector'],
    equipped: ['coin-magnet', 'precision-collector', 'emergency-shield'],
  } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  assert.deepEqual(save.read().gadgets, { owned: ['coin-magnet', 'precision-collector'], equipped: ['coin-magnet', null] });
  assert.equal(save.equipGadget(2, 'coin-magnet'), 'invalid');
  assert.equal(save.equipGadget(1, 'coin-magnet'), 'incompatible');
  assert.equal(save.equipGadget(1, 'precision-collector'), 'incompatible');
  assert.equal(save.equipGadget(1, 'emergency-shield'), 'unowned');
  assert.equal(save.buyGadget('emergency-shield'), 'purchased');
  assert.equal(save.buyGadget('emergency-shield'), 'owned');
  assert.equal(save.equipGadget(1, 'emergency-shield'), 'equipped');
  const reload = openSave(storage).read();
  assert.equal(reload.coins, 5915);
  assert.deepEqual(reload.gadgets.equipped, ['coin-magnet', 'emergency-shield']);
});

function collide(loadout) {
  const run = createRun(81, 0, loadout);
  for (let tick = 0; tick < 2400 && !run.crash; tick++) stepRun(run, false);
  assert.ok(run.crash);
  return run;
}

test('Emergency Shield absorbs one collision and Head Start stops protecting after 90 m', () => {
  const plain = collide([]);
  const shield = collide(['emergency-shield']);
  assert.equal(shield.gadgets.uses['emergency-shield'], 1);
  assert.ok(shield.distance > plain.distance);
  const boosted = createRun(81, 0, ['head-start']);
  stepRun(boosted, false);
  assert.ok(boosted.x > STEP * 8.8);
  const headStart = collide(['head-start']);
  assert.equal(headStart.gadgets.uses['head-start'], 1);
  assert.ok(headStart.distance > rules.headStartMeters);
});

test('magnetic and precision collection reach farther and a cache coin pays exactly once', () => {
  function collect(loadout, y, ticks) {
    const run = createRun(81, 0, loadout);
    const coin = { x: 0.83, y, cache: true };
    run.gates[0].coins = [coin];
    for (let tick = 0; tick < ticks; tick++) stepRun(run, false);
    return run;
  }
  assert.equal(collect([], 0.77, 1).coins, 0);
  assert.equal(collect(['precision-collector'], 0.77, 1).coins, 1);
  assert.equal(collect([], 2.15, 24).coins, 0);
  const magnet = collect(['coin-magnet'], 2.15, 24);
  assert.equal(magnet.coins, 1);
  assert.equal(magnet.cacheCoins, rules.cacheValue);
});

test('Coin Multiplier caps the bonus, preserves collection metrics, and commits once', () => {
  const run = createRun(81, 0, ['coin-multiplier']);
  run.coins = 500;
  run.cacheCoins = 12;
  assert.deepEqual(coinPayout(run), { caches: 12, multiplier: 100, bonus: 112 });
  const save = openSave();
  run.crash = { x: 23 };
  let reward;
  const saved = save.complete(run, award => { reward = award; });
  assert.equal(saved.progression.coins, 500);
  assert.equal(saved.coins, 612 + reward.bonusCoins);
  assert.equal(save.complete(run).coins, 612 + reward.bonusCoins);
  run.coins = 11;
  assert.equal(coinPayout(run).multiplier, 2);
});

test('gadget course variants preserve seeded hazard positions and add only bounded pickups', () => {
  const plain = createCourse(81);
  const modified = createCourse(81, new Set(['lucky-driver', 'treasure-scanner', 'missile-scrambler']));
  let plainCaches = 0, modifiedCaches = 0, extraCrates = 0, scrambles = 0;
  for (let i = 1; i <= 100; i++) {
    const a = plain.next();
    const b = modified.next();
    assert.equal(a.x, b.x);
    plainCaches += a.coins.filter(coin => coin.cache).length;
    modifiedCaches += b.coins.filter(coin => coin.cache).length;
    if (a.crate) assert.equal(a.crate.vehicle, b.crate.vehicle);
    if (!a.crate && b.crate) {
      assert.equal((i - 6) % rules.luckyInterval, 0);
      extraCrates++;
    }
    if (a.interceptor) {
      const x = interceptorFlight(a, a.x, 0.5);
      const y = interceptorFlight(b, b.x, 0.5);
      assert.equal(x.x, y.x);
      assert.ok(Math.abs((x.y - a.y) * rules.scrambleWeave - (y.y - b.y)) < 1e-9);
      scrambles++;
    }
  }
  assert.equal(plainCaches, 8);
  assert.equal(modifiedCaches, 16);
  assert.ok(extraCrates > 0 && scrambles > 0);
});

test('Energy Repulsor clears two interceptors while a third still hits', () => {
  const run = createRun(81, 0, ['energy-repulsor']);
  for (let turn = 0; turn < 3; turn++) {
    const interceptor = { x: run.x + 0.16, y: 0.74, phase: 0, interceptor: true, coins: [] };
    run.gates = [interceptor, { x: 40, y: 2, half: 1, coins: [] }];
    stepRun(run, false);
    assert.equal(Boolean(interceptor.deflected), turn < 2);
    assert.equal(Boolean(run.crash), turn === 2);
  }
});

function vehicleImpact(id, ride = 120) {
  const run = createRun(81, 0, [id]);
  run.vehicle = { profile: TITAN, startX: -ride / 3, startTime: 0, nextStep: 1 };
  run.vehicleStats.titan = { rides: 1, distance: 0, longest: 0, coins: 0 };
  run.gates = [{ x: 0.21, y: 1.2, half: 1, coins: [] }, { x: 40, y: 1.2, half: 1, coins: [] }];
  stepRun(run, false);
  return run;
}

test('vehicle gadgets have distinct protection, repair and ejection effects', () => {
  const armor = vehicleImpact('reinforced-armor');
  assert.ok(armor.vehicle);
  assert.equal(armor.gadgets.uses['reinforced-armor'], 1);
  const repaired = vehicleImpact('nano-repair');
  assert.ok(repaired.vehicle);
  assert.equal(repaired.gadgets.uses['nano-repair'], 1);
  assert.equal(vehicleImpact('nano-repair', 50).vehicle, null);
  const ejector = vehicleImpact('emergency-ejector');
  assert.equal(ejector.vehicle, null);
  assert.equal(ejector.vy, 0);
  assert.equal(ejector.gadgets.uses['emergency-ejector'], 1);
  const boosted = vehicleImpact('recovery-booster');
  assert.equal(boosted.vehicle, null);
  assert.ok(Math.abs(boosted.recovery.until - boosted.time - EJECTION_TIME - rules.recoveryExtra) < 1e-9);
});

test('Slow-Motion Chip activates once and Flight Stabilizer limits only falling speed', () => {
  const run = createRun(81, 0, ['slow-motion-chip']);
  const obstacle = { x: 6, y: 1.1, half: 1, coins: [] };
  run.gates = [obstacle, { x: 40, y: 1, half: 1, coins: [] }];
  stepRun(run, false);
  assert.ok(Math.abs(run.time - STEP * rules.slowRate) < 1e-12);
  assert.equal(run.gadgets.uses['slow-motion-chip'], 1);
  obstacle.gadgetCleared = true;
  for (let tick = 0; tick < 180; tick++) stepRun(run, false);
  assert.equal(run.gadgets.slowRemaining, 0);
  assert.equal(run.gadgets.uses['slow-motion-chip'], 1);
  const fall = createRun(81, 0, ['flight-stabilizer']);
  fall.y = 4;
  fall.vy = -9;
  stepRun(fall, false);
  assert.equal(fall.vy, -rules.fallingSpeed);
  fall.vy = 8.5;
  stepRun(fall, true);
  assert.equal(fall.vy, 8.6);
});
