import assert from 'node:assert/strict';
import test from 'node:test';
import { createCourse } from '../src/course.js';
import { DISCOVERIES, encounterFor, FIRST_DISCOVERY_COINS, FIRST_FILE_COINS, PROTOTYPE_DURATION } from '../src/discoveries.js';
import { MISSIONS } from '../src/progression.js';
import { createRun, stepRun } from '../src/run.js';
import { openSave, readBackup } from '../src/save.js';

test('rare room generation covers the full catalog and preserves seeded hazard placement', () => {
  const found = new Set();
  for (let seed = 0; seed < 72; seed++) {
    const classic = createCourse(seed);
    const classified = createCourse(seed, new Set(), true);
    for (let ordinal = 1; ordinal <= 120; ordinal++) {
      const a = classic.next();
      const b = classified.next();
      const { encounter, coins, ...hazard } = b;
      const { coins: original, ...baseHazard } = a;
      assert.deepEqual(hazard, baseHazard);
      assert.deepEqual(encounter, encounterFor(seed, ordinal, a.x));
      if (!encounter) {
        assert.deepEqual(coins, original);
        continue;
      }
      const { id } = encounter.discovery;
      found.add(id);
      assert.ok(ordinal >= 8);
      if (id === 'ultimate-prototype') assert.ok(ordinal >= 52);
      assert.equal(coins.filter(coin => coin.research === id).length, 1);
      assert.deepEqual(coins.at(-1).x, original.at(-1).x);
      if (id === 'golden-vault') assert.equal(coins.length, original.length + 4);
    }
  }
  assert.deepEqual(found, new Set(DISCOVERIES.map(item => item.id)));
});

function flyVault() {
  const run = createRun(118, 0, [], { discoveries: true });
  const events = [];
  for (let tick = 0; tick < 9000 && !run.crash; tick++) {
    stepRun(run, run.distance < 948, (event, item) => {
      if (event === 'discovery' || event === 'research-file') events.push([event, item.id ?? item.research]);
    });
  }
  assert.deepEqual(events, [['discovery', 'golden-vault'], ['research-file', 'golden-vault']]);
  assert.deepEqual(run.discoveries['golden-vault'], { count: 1, file: true });
  assert.ok(run.crash);
  return run;
}

test('a naturally flown vault awards its first discovery and file once, with backup support', () => {
  let raw;
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  const first = flyVault();
  save.complete(first, ({ discovery, trophies }) => {
    assert.equal(discovery.coins, FIRST_DISCOVERY_COINS + FIRST_FILE_COINS + first.discoveryCoins);
    assert.equal(discovery.xp, 110);
    assert.ok(trophies.some(trophy => trophy.id === 'golden-discovery'));
  });
  const snapshot = raw;
  save.complete(first, () => assert.fail('completed flight was paid twice'));
  assert.equal(raw, snapshot);
  const original = save.read().discoveries['golden-vault'];
  assert.ok(original.first && original.file);
  const reload = openSave(storage);
  const repeat = flyVault();
  reload.complete(repeat, ({ discovery, trophies }) => {
    assert.equal(discovery.coins, repeat.discoveryCoins);
    assert.equal(discovery.xp, 0);
    assert.ok(!trophies.some(trophy => trophy.id === 'golden-discovery'));
  });
  const restored = readBackup(reload.exportBackup()).data;
  assert.deepEqual(restored.discoveries['golden-vault'], { ...original, encounters: 2 });
  assert.equal(reload.resetProgress(), 'saved');
  assert.deepEqual(reload.read().discoveries, {});
});

test('the temporary prototype expires without changing equipment or collision rules', () => {
  const run = createRun(1378);
  const gate = run.gates[0];
  gate.coins = [{ x: 0.12, y: 0.77, research: 'ultimate-prototype' }];
  run.discoveries['ultimate-prototype'] = { count: 1, file: false };
  stepRun(run, false);
  assert.equal(run.prototypeUntil, run.time + PROTOTYPE_DURATION);
  assert.ok(run.discoveries['ultimate-prototype'].file);
  run.y = 5;
  run.vy = -9;
  stepRun(run, false);
  assert.equal(run.vy, -6.2);
  run.time = run.prototypeUntil;
  run.vy = -9;
  stepRun(run, false);
  assert.ok(run.vy < -9);
  assert.equal(run.jetpack, undefined);
});

test('classified missions rotate in for experienced pilots and track completed flights', () => {
  const fromPositions = best => {
    let raw = JSON.stringify({ version: 1, best, progression: { missions: [
      { position: 22 }, { position: 0 }, { position: 19 },
    ] } });
    return openSave({ getItem: () => raw, setItem: (_, value) => { raw = value; } });
  };
  const novice = fromPositions(0);
  novice.complete({ crash: true, distance: 80, coins: 10, obstacles: 60 });
  assert.equal(MISSIONS[2][novice.read().progression.missions[2].position].metric, 'rides');

  const save = fromPositions(900);
  save.complete({ crash: true, distance: 2300, coins: 0, obstacles: 60 });
  const selected = save.read().progression.missions;
  assert.equal(MISSIONS[0][selected[0].position].metric, 'classifiedEncounters');
  assert.equal(MISSIONS[2][selected[2].position].metric, 'fileFlights');

  save.complete(flyVault(), ({ missions }) => {
    assert.ok(missions.some(mission => mission.metric === 'classifiedEncounters'));
    assert.ok(!missions.some(mission => mission.metric === 'fileFlights'));
  });
  assert.equal(save.read().progression.missions[2].progress, 1);
  save.complete(flyVault(), ({ missions }) => {
    assert.ok(missions.some(mission => mission.metric === 'fileFlights'));
  });
});
