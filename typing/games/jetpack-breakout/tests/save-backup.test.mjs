import assert from 'node:assert/strict';
import test from 'node:test';
import { BACKUP_FORMAT, BACKUP_LIMIT, DEFAULT_SETTINGS, SAVE_KEY, decodeSave, openSave, readBackup } from '../src/save.js';

const original = JSON.stringify({
  version: 1, generation: 7, best: 4321, coins: 571, runs: 18,
  settings: { quality: 'high', effects: 0.2, music: 0.31, reducedMotion: true, reducedFlashing: true, highContrast: true },
  jetpacks: { owned: ['twin-thruster'], equipped: 'twin-thruster' },
  outfits: { owned: ['mechanic'], equipped: 'mechanic' },
  gadgets: { owned: ['emergency-shield'], equipped: ['coin-magnet', 'emergency-shield'] },
  vehicles: { titan: { firstDiscovery: 1710000000000, rides: 3, distance: 600, longest: 350, coins: 6 } },
  progression: { xp: 8200, coins: 1200, distance: 8000, customBest: 1200, loadoutRuns: 3, ownershipMissions: ['jetpacksOwned-2'],
    earned: { 'first-flight': 1710000000000, 'workshop-upgrade': 1710000000001 },
    missions: [{ completed: 2, position: 2, progress: 70 }] },
});

function memoryStorage(initial = original) {
  let raw = initial;
  return { getItem: () => raw, setItem: (_, value) => { raw = value; } };
}

test('a portable backup round-trips records, settings, missions, achievements and all equipment', () => {
  const from = openSave(memoryStorage());
  const raw = from.exportBackup();
  assert.equal(JSON.parse(raw).format, BACKUP_FORMAT);
  assert.equal(Object.hasOwn(JSON.parse(raw).save, 'generation'), false);
  const storage = memoryStorage(null);
  const target = openSave(storage);
  assert.equal(target.restoreBackup(raw, target.snapshot()), 'saved');
  assert.deepEqual(openSave(storage).read(), { ...from.read(), generation: 1 });
  assert.equal(openSave(storage).read().settings.reducedFlashing, true);
});

test('raw prototype and current saves import with local defaults and an optional UTF-8 BOM', () => {
  const legacy = readBackup('\uFEFF{"version":0,"bestDistance":40,"totalCoins":13}').data;
  assert.equal(legacy.best, 40);
  assert.equal(legacy.coins, 13);
  assert.deepEqual(legacy.settings, DEFAULT_SETTINGS);
  assert.deepEqual(legacy.gadgets.equipped, [null, null]);
  assert.deepEqual(readBackup(original).data, decodeSave(original));
  const muted = readBackup('{"version":1,"best":40,"coins":13,"settings":{"effects":0}}').data;
  assert.equal(muted.settings.music, 0);
  assert.equal(readBackup('{"version":1,"best":40,"coins":13,"settings":{"effects":0,"music":0.5}}').data.settings.music, 0.5);
});

test('foreign files, unreadable JSON, future versions and invalid records cannot replace a save', () => {
  const storage = memoryStorage();
  const save = openSave(storage);
  const files = [
    ['', 'empty'], ['x'.repeat(BACKUP_LIMIT + 1), 'size'], ['{', 'json'],
    ['{"format":"other","save":{"version":1,"best":5,"coins":4}}', 'format'], ['[]', 'format'],
    ['{"version":200,"best":5,"coins":1}', 'version'], ['{"version":1,"best":5,"coins":-1}', 'data'],
    ['{"version":1,"best":5,"coins":1,"gadgets":{"equipped":["coin-magnet",null,"bad"]}}', 'data'],
    ['{"version":1,"best":5,"coins":1,"progression":{"missions":[{}],"xp":"50"}}', 'data'],
    ['{"version":1,"best":5,"coins":1,"vehicles":{"titan":null}}', 'data'],
  ];
  for (const [raw, error] of files) {
    assert.equal(save.restoreBackup(raw, save.snapshot()), error);
    assert.equal(storage.getItem(SAVE_KEY), original);
  }
});

test('reset keeps settings, requires a fresh review, and rejects stale runs after replacement', () => {
  const storage = memoryStorage();
  const save = openSave(storage);
  const other = openSave(storage);
  const reviewed = save.snapshot();
  other.updateSettings({ effects: 0.6 });
  assert.equal(save.resetProgress(reviewed), 'changed');
  assert.equal(save.read().best, 4321);
  assert.equal(save.resetProgress(save.snapshot()), 'saved');
  const fresh = { ...decodeSave(null), generation: 8, settings: { ...decodeSave(original).settings, effects: 0.6 } };
  assert.deepEqual(other.read(), fresh);
  other.discoverVehicle('titan', 1710000000000, 7);
  other.complete({ crash: {}, saveGeneration: 7, coins: 20, distance: 200 }, receipt => assert.equal(receipt, null));
  assert.deepEqual(save.read(), fresh);
  other.complete({ crash: {}, saveGeneration: 8, coins: 2, distance: 20 });
  assert.equal(save.read().runs, 1);
});

test('a rejected browser write leaves the save intact and the confirmed change can be retried', () => {
  const storage = memoryStorage();
  const write = storage.setItem;
  storage.setItem = () => { throw new Error('Quota exceeded'); };
  const save = openSave(storage);
  const reviewed = save.snapshot();
  assert.equal(save.resetProgress(reviewed), 'storage-error');
  assert.equal(save.snapshot(), reviewed);
  assert.equal(storage.getItem(SAVE_KEY), original);
  storage.setItem = write;
  assert.equal(save.resetProgress(reviewed), 'saved');
});

test('blocked storage permits clearly session-only restore and export', () => {
  const save = openSave({ getItem() { throw new Error('Unavailable'); } });
  assert.equal(save.restoreBackup(original, save.snapshot()), 'session');
  assert.equal(save.available, false);
  assert.equal(readBackup(save.exportBackup()).data.best, 4321);
  assert.equal(save.resetProgress(save.snapshot()), 'session');
  assert.equal(save.read().best, 0);
});
