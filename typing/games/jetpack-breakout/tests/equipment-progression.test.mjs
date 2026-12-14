import assert from 'node:assert/strict';
import test from 'node:test';
import { findJetpack } from '../src/jetpacks.js';
import { findOutfit } from '../src/outfits.js';
import { activeMissions, MISSIONS, trophyMetrics } from '../src/progression.js';
import { createRun } from '../src/run.js';
import { decodeSave, openSave } from '../src/save.js';

function storageFor(data) {
  let raw = JSON.stringify({ version: 1, ...data });
  return { getItem: () => raw, setItem: (_, value) => { raw = value; } };
}

function missionPosition(slot, metric, target) {
  return MISSIONS[slot].findIndex(mission => mission.metric === metric && mission.target === target);
}

test('existing mission positions, progress and trophies survive expansion', () => {
  const save = decodeSave(JSON.stringify({ version: 1, best: 1500, runs: 12, progression: {
    earned: { 'first-flight': 1700000000000 },
    missions: [{ position: 2, progress: 100 }, { position: 5, progress: 18 }, { completed: 35, progress: 0 }],
  } }));
  assert.deepEqual(activeMissions(save.progression, save).map(({ metric, progress }) => [metric, progress]),
    [['solo', 100], ['supply', 18], ['rides', 0]]);
  assert.deepEqual(save.progression.earned, { 'first-flight': 1700000000000 });
});

test('an equipment trial only rotates into the board when its gear is owned', () => {
  for (const owned of [false, true]) {
    const store = openSave(storageFor({ coins: 120, progression: { missions: [{ position: 2 }] } }));
    if (owned) assert.equal(store.buyJetpack('twin-thruster'), 'purchased');
    store.complete({ crash: {}, distance: 300, coins: 0 });
    const data = store.read();
    assert.equal(activeMissions(data.progression, data)[0].metric, owned ? 'customJetpack' : 'sector');
    if (!owned) continue;
    store.complete({ crash: {}, distance: 700, coins: 0 });
    assert.equal(activeMissions(data.progression, data)[0].progress, 0);
    const trial = { crash: {}, distance: 201, coins: 0, jetpack: findJetpack('twin-thruster') };
    store.complete(trial, receipt => assert.ok(receipt.missions.some(mission => mission.metric === 'customJetpack')));
    assert.equal(activeMissions(data.progression, data)[0].metric, 'sector');
  }
});

test('ownership missions show live inventory, reward once on a completed run, and stay claimed', () => {
  const storage = storageFor({ coins: 120, progression: { missions: [{}, { position: 1 }] } });
  const store = openSave(storage);
  store.complete({ crash: {}, distance: 40, coins: 6 });
  let data = store.read();
  assert.equal(activeMissions(data.progression, data)[1].metric, 'jetpacksOwned');
  assert.equal(activeMissions(data.progression, data)[1].progress, 1);
  assert.equal(store.buyJetpack('twin-thruster'), 'purchased');
  assert.equal(activeMissions(data.progression, data)[1].progress, 2);
  assert.equal(data.progression.earned['workshop-upgrade'], undefined);
  store.complete({ distance: 20, coins: 0 });
  assert.deepEqual(data.progression.ownershipMissions, []);
  const paid = { crash: {}, distance: 20, coins: 0 };
  store.complete(paid, receipt => {
    assert.equal(receipt.missions.filter(mission => mission.metric === 'jetpacksOwned').length, 1);
    assert.ok(receipt.trophies.some(trophy => trophy.id === 'workshop-upgrade'));
  });
  store.complete(paid, () => assert.fail('run paid twice'));
  const trophyDate = data.progression.earned['workshop-upgrade'];
  assert.ok(trophyDate);
  assert.deepEqual(data.progression.ownershipMissions, ['jetpacksOwned-2']);
  data.progression.missions[1].position = 1;
  storage.setItem('', JSON.stringify(data));
  const restored = openSave(storage);
  restored.complete({ crash: {}, distance: 30, coins: 6 }, receipt => {
    assert.ok(receipt.missions.every(mission => mission.metric !== 'jetpacksOwned'));
    assert.ok(receipt.trophies.every(trophy => trophy.id !== 'workshop-upgrade'));
  });
  data = restored.read();
  assert.equal(data.progression.earned['workshop-upgrade'], trophyDate);
  assert.equal(activeMissions(data.progression, data)[1].metric, 'supply');
});

test('gadget and full kit objectives use the completed run loadout and actual activations', () => {
  const store = openSave(storageFor({
    gadgets: { owned: ['emergency-shield'] }, jetpacks: { owned: ['twin-thruster'] }, outfits: { owned: ['mechanic'] },
    progression: { missions: [{ position: missionPosition(0, 'fullLoadout', 3) },
      { position: missionPosition(1, 'magnetCoins', 20) }, { position: missionPosition(2, 'shieldBlocks', 1) }] },
  }));
  const failedKit = createRun(81, 0, ['coin-magnet']);
  Object.assign(failedKit, { crash: {}, distance: 50, coins: 5 });
  store.complete(failedKit);
  assert.deepEqual(activeMissions(store.read().progression, store.read()).map(mission => mission.progress), [0, 5, 0]);

  const run = createRun(81, 0, ['coin-magnet', 'emergency-shield']);
  Object.assign(run, { crash: {}, distance: 1200, coins: 15, jetpack: findJetpack('twin-thruster'), outfit: findOutfit('mechanic') });
  run.gadgets.uses['emergency-shield'] = 1;
  store.complete(run, receipt => {
    assert.deepEqual(receipt.missions.map(mission => mission.metric), ['magnetCoins', 'shieldBlocks']);
    assert.ok(receipt.trophies.some(trophy => trophy.id === 'fully-equipped'));
    assert.ok(receipt.trophies.some(trophy => trophy.id === 'personal-touch'));
  });
  const metrics = trophyMetrics(store.read());
  assert.equal(metrics.loadoutRuns, 1);
  assert.equal(metrics.customBest, 1200);
});

test('outfit mileage and dual-slot clearance follow the flown equipment, even after a loadout change', () => {
  const store = openSave(storageFor({
    outfits: { owned: ['mechanic'], equipped: 'mechanic' },
    gadgets: { owned: ['emergency-shield'], equipped: ['coin-magnet', 'emergency-shield'] },
    progression: { missions: [{ position: missionPosition(0, 'customOutfit', 600) }, {},
      { position: missionPosition(2, 'dualClearance', 10) }] },
  }));
  const noGear = createRun(81);
  Object.assign(noGear, { crash: {}, distance: 700, obstacles: 12 });
  store.complete(noGear);
  assert.equal(activeMissions(store.read().progression, store.read())[0].progress, 0);
  assert.equal(activeMissions(store.read().progression, store.read())[2].progress, 0);

  for (let flight = 0; flight < 2; flight++) {
    const run = createRun(81, 0, ['coin-magnet', 'emergency-shield']);
    Object.assign(run, { crash: {}, distance: 300, obstacles: 5, outfit: findOutfit('mechanic') });
    store.equipGadget(1, null);
    store.equipOutfit('classic-daredevil');
    store.complete(run, receipt => assert.equal(receipt.missions.length, flight ? 2 : 0));
  }
  assert.equal(trophyMetrics(store.read()).customBest, 300);
});
