import assert from 'node:assert/strict';
import test from 'node:test';
import { createDailyRun, dailyChallenge, dailyDate, DAILY_DAY_MS, DAILY_HISTORY_LIMIT, dailyProgress, validDailyDate } from '../src/daily-breakout.js';
import { MISSIONS } from '../src/progression.js';
import { openSave, readBackup } from '../src/save.js';
import { stepClearance } from './test-pilot.mjs';

const start = Date.UTC(2026, 11, 16);

function fly(day, generation = 0) {
  const challenge = dailyChallenge(day);
  const run = createDailyRun(challenge, 0);
  run.saveGeneration = generation;
  while (!run.crash && dailyProgress(run) < challenge.target && run.distance < 1000) stepClearance(run);
  assert.ok(!run.crash && dailyProgress(run) >= challenge.target, day);
  return run;
}

test('UTC midnight produces a reproducible, versioned course and a new objective', () => {
  const yesterday = dailyChallenge(dailyDate(start - 1));
  const today = dailyChallenge(dailyDate(start));
  assert.equal(yesterday.day, '2026-12-15');
  assert.equal(yesterday.reset, start);
  assert.equal(today.day, '2026-12-16');
  assert.equal(today.reset, start + DAILY_DAY_MS);
  assert.notEqual(today.seed, yesterday.seed);
  assert.equal(today.description, 'Travel 350 m in a single run.');
  assert.ok(validDailyDate('2028-02-29'));
  assert.ok(!validDailyDate('2027-02-29'));
  const a = createDailyRun(today, 0);
  const b = createDailyRun(dailyChallenge(today.day), 779);
  assert.deepEqual(a.gates, b.gates);
  assert.equal(a.jetpack.id, 'classic-rocket');
  assert.equal(a.outfit.id, 'classic-daredevil');
  assert.equal(a.gadgets.equipped.size, 0);
  for (let ordinal = 0; ordinal < 120; ordinal++) {
    const gate = a.course.next();
    assert.deepEqual(gate, b.course.next());
    assert.ok(!gate.crate && !gate.encounter && gate.coins.every(coin => !coin.cache));
  }
});

test('all three objective types have reachable solutions on 366 sequential UTC dates', () => {
  const metrics = new Set();
  for (let offset = 0; offset < 366; offset++) {
    const day = dailyDate(start + offset * DAILY_DAY_MS);
    metrics.add(fly(day).daily.metric);
  }
  assert.deepEqual(metrics, new Set(['distance', 'coins', 'obstacles']));
});

test('a first clear pays once across tabs while retries and crashes update only Daily records', async () => {
  let raw = JSON.stringify({ version: 1, best: 1400, runs: 11, coins: 70 });
  let queue = Promise.resolve();
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const locks = { request(_key, change) { queue = queue.then(change); return queue; } };
  const first = openSave(storage, locks);
  const repeat = openSave(storage, locks);
  const { best, runs, progression, coins } = first.read();
  const classic = [best, runs, progression.distance, progression.coins, progression.obstacles];
  const awards = [];
  const day = dailyDate(start);
  const winner = fly(day);
  const other = fly(day);
  await Promise.all([
    first.transact(() => first.completeDaily(winner, award => awards.push(award), start)),
    repeat.transact(() => repeat.completeDaily(other, award => awards.push(award), start)),
  ]);
  assert.deepEqual(awards.map(award => award.daily.firstClear), [true, false]);
  assert.equal(awards[1].xp, 0);
  assert.equal(awards[1].daily.reward, 0);
  assert.deepEqual(awards[0].trophies.map(trophy => trophy.id), ['daily-champion']);
  assert.equal(repeat.read().coins, coins + winner.daily.coins + awards[0].bonusCoins);
  assert.equal(repeat.read().daily.completed, 1);
  repeat.completeDaily({ ...other, distance: 67, coins: 0, obstacles: 0, crash: true }, award => {
    assert.equal(award.daily.cleared, false);
    assert.equal(award.daily.reward, 0);
  }, start);
  first.completeDaily(winner, () => assert.fail('duplicate result recorded'), start);
  first.complete(winner, () => assert.fail('daily result credited as Classic'));
  const saved = readBackup(first.exportBackup()).data;
  assert.equal(saved.daily.days[day].best, winner.distance);
  assert.equal(saved.daily.days[day].attempts, 3);
  assert.equal(saved.daily.attempts, 3);
  assert.deepEqual([saved.best, saved.runs, saved.progression.distance, saved.progression.coins, saved.progression.obstacles], classic);
});

test('a run retains its start date after midnight and first clears advance the Daily mission once per date', () => {
  const position = MISSIONS[0].findIndex(mission => mission.metric === 'dailyCompletions');
  let raw = JSON.stringify({ version: 1, progression: { missions: [{ position }] } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  const day = dailyDate(start);
  const tomorrow = dailyDate(start + DAILY_DAY_MS);
  save.completeDaily(fly(day), null, start + DAILY_DAY_MS);
  save.completeDaily(fly(day), null, start + DAILY_DAY_MS);
  assert.equal(save.read().daily.days[day].attempts, 2);
  assert.equal(save.read().daily.days[tomorrow], undefined);
  assert.equal(save.read().progression.missions[0].progress, 1);
  save.completeDaily(fly(tomorrow), null, start + DAILY_DAY_MS);
  assert.equal(save.read().progression.missions[0].progress, 2);
  const third = dailyDate(start + 2 * DAILY_DAY_MS);
  save.completeDaily(fly(third), award => {
    assert.deepEqual(award.missions.map(mission => mission.metric), ['dailyCompletions']);
  }, start + 2 * DAILY_DAY_MS);
  const inFlight = fly(third);
  assert.equal(save.resetProgress(), 'saved');
  save.completeDaily(inFlight, award => assert.equal(award, null), start + 2 * DAILY_DAY_MS);
  assert.equal(save.read().daily.attempts, 0);
});

test('bounded history keeps lifetime totals and cannot reissue rewards from retired dates', () => {
  const dateAt = offset => dailyDate(start + offset * DAILY_DAY_MS);
  const days = Object.fromEntries(Array.from({ length: DAILY_HISTORY_LIMIT }, (_, index) =>
    [dateAt(index + 1), { attempts: 2, best: 350, cleared: true }]));
  let raw = JSON.stringify({ version: 1, daily: { days } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  const updated = start + (DAILY_HISTORY_LIMIT + 1) * DAILY_DAY_MS;
  const old = fly(dateAt(0));
  const before = raw;
  save.completeDaily(old, award => assert.equal(award, null), updated);
  assert.equal(raw, before);
  const next = fly(dailyDate(updated));
  save.completeDaily(next, award => assert.equal(award.daily.firstClear, true), updated);
  const { daily } = save.read();
  assert.equal(Object.keys(daily.days).length, DAILY_HISTORY_LIMIT);
  assert.equal(daily.days[dateAt(1)], undefined);
  assert.equal(daily.completed, DAILY_HISTORY_LIMIT + 1);
  assert.equal(daily.attempts, DAILY_HISTORY_LIMIT * 2 + 1);
});
