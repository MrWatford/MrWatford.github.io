import assert from 'node:assert/strict';
import test from 'node:test';
import { CLOSE_CALL_XP, MISSIONS } from '../src/progression.js';
import { createRun, stepRun } from '../src/run.js';
import { openSave, readBackup, SAVE_KEY } from '../src/save.js';
import { TITAN } from '../src/vehicles.js';

function clearance(height, { loadout = [], hazard = {}, setup = () => {} } = {}) {
  const run = createRun(1, 0, loadout);
  run.gates = [{ x: 4, y: height, half: 0.1, coins: [], ...hazard }];
  setup(run);
  const events = [];
  while (run.x < 14 && !run.crash) stepRun(run, false, event => events.push(event));
  return { run, events };
}

test('only a cleared skim of a live hazard registers a close call', () => {
  const skim = clearance(2.02);
  assert.equal(skim.run.closeCalls, 1);
  assert.equal(skim.run.obstacles, 1);
  assert.equal(skim.events.filter(event => event === 'close-call').length, 1);
  assert.equal(clearance(2.3).run.closeCalls, 0);
  assert.equal(clearance(2.02, { hazard: { laser: true, heights: [1.75], phase: 0 } }).run.closeCalls, 0);
  assert.equal(clearance(2.02, { hazard: { laser: true, heights: [1.75], phase: 2.5 } }).run.closeCalls, 1);
  const crash = clearance(1.5).run;
  assert.ok(crash.crash);
  assert.equal(crash.closeCalls, 0);
});

test('mounted clearance uses the vehicle body, while protection, ejection and Daily earn no close call', () => {
  const rider = run => {
    run.vehicle = { profile: TITAN, startX: 0, nextStep: Infinity };
    run.vehicleStats.titan = { rides: 1, distance: 0, longest: 0, coins: 0 };
  };
  assert.equal(clearance(2.5, { setup: rider }).run.closeCalls, 1);
  const ejection = clearance(1.85, { setup: rider });
  assert.ok(ejection.events.includes('vehicle-eject'));
  assert.equal(ejection.run.closeCalls, 0);
  const shield = clearance(1.5, { loadout: ['emergency-shield'] }).run;
  assert.equal(shield.gadgets.uses['emergency-shield'], 1);
  assert.equal(shield.closeCalls, 0);
  assert.equal(clearance(2.02, { loadout: ['head-start'] }).run.closeCalls, 0);
  assert.equal(clearance(2.02, { setup: run => { run.daily = {}; } }).run.closeCalls, 0);
});

test('close calls advance Classic missions, trophy and XP once and survive restore', () => {
  const position = MISSIONS[2].findIndex(mission => mission.metric === 'closeCalls');
  let raw = JSON.stringify({ version: 1, best: 100, runs: 1, progression: {
    xp: 0, earned: { 'first-flight': 1 }, missions: [{}, {}, { position }],
  } });
  const storage = { getItem: () => raw, setItem: (key, value) => { assert.equal(key, SAVE_KEY); raw = value; } };
  const save = openSave(storage);
  assert.equal(save.read().progression.closeCalls, 0);
  const result = { crash: {}, distance: 32, coins: 0, obstacles: 1, closeCalls: 1 };
  save.complete(result, award => {
    const trophy = award.trophies.find(item => item.id === 'close-call');
    assert.ok(trophy);
    assert.equal(award.xp, 4 + CLOSE_CALL_XP + trophy.xp);
  });
  save.complete(result, () => assert.fail('Scored the same crash twice'));
  assert.equal(save.read().progression.missions[2].progress, 1);
  save.complete({ ...result }, award => {
    assert.ok(award.missions.some(mission => mission.metric === 'closeCalls'));
    assert.equal(award.trophies.length, 0);
  });
  const backup = save.exportBackup();
  let restoredRaw = null;
  const restored = openSave({ getItem: () => restoredRaw, setItem: (_, value) => { restoredRaw = value; } });
  assert.equal(restored.restoreBackup(backup, restored.snapshot()), 'saved');
  assert.equal(restored.read().progression.closeCalls, 2);
  const malformed = JSON.parse(backup);
  malformed.save.progression.closeCalls = -1;
  assert.equal(readBackup(JSON.stringify(malformed)).error, 'data');
});
