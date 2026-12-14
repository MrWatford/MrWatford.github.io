import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmergencyEscape, escapeResult, ESCAPE_DURATION, ESCAPE_RING_COUNT, stepEmergencyEscape } from '../src/emergency-escape.js';
import { MISSIONS } from '../src/progression.js';
import { openSave, readBackup } from '../src/save.js';

function pilotEscape(seed, miss = -1) {
  const round = createEmergencyEscape(seed);
  const payouts = [];
  while (!round.done) {
    const next = round.rings[round.next] ?? round.rings.at(-1);
    const speed = Math.max(-5, Math.min(6, (next.y - round.y - 0.77) * 4));
    const thrust = round.vy < speed && round.next !== miss;
    stepEmergencyEscape(round, thrust, (hit, coins) => payouts.push({ hit, coins, combo: round.combo }));
  }
  return { round, payouts };
}

test('every course has a reachable perfect escape and escalating late ring rewards', () => {
  for (let seed = 0; seed < 4; seed++) {
    const { round, payouts } = pilotEscape(seed);
    assert.equal(round.time, ESCAPE_DURATION);
    assert.equal(payouts.length, ESCAPE_RING_COUNT);
    assert.deepEqual(payouts.map(payout => payout.coins), [2, 4, 4, 6, 6, 8, 12, 15, 20]);
    assert.deepEqual(escapeResult(round), { rating: 'Perfect Escape', perfect: true, perfectBonus: 45,
      rings: 9, longest: 9, coins: 122 });
    stepEmergencyEscape(round, true, () => assert.fail('a finished escape scored another ring'));
    assert.equal(round.time, ESCAPE_DURATION);
  }
});

test('a missed ring drops the multiplier and the next hit starts a fresh combo', () => {
  const { round, payouts } = pilotEscape(0, 3);
  assert.deepEqual(payouts.slice(2, 5), [
    { hit: true, coins: 4, combo: 3 }, { hit: false, coins: 0, combo: 0 }, { hit: true, coins: 2, combo: 1 },
  ]);
  assert.deepEqual(escapeResult(round), { rating: 'Excellent', perfect: false, perfectBonus: 0,
    rings: 8, longest: 5, coins: payouts.reduce((sum, payout) => sum + payout.coins, 0) });
});

test('a completed escape awards coins, XP, its mission, and its trophy without changing Classic records', () => {
  const position = MISSIONS[2].findIndex(mission => mission.metric === 'perfectEscape');
  let raw = JSON.stringify({ version: 1, progression: { missions: [{}, {}, { position }] } });
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  const run = { seed: 0, crash: true, distance: 91, coins: 3, saveGeneration: 0 };
  const { round } = pilotEscape(run.seed);
  assert.equal(save.settleEscape(run, round), null);
  save.complete(run);
  const classic = save.read();
  const [coins, distance, flights, xp] = [classic.coins, classic.best, classic.runs, classic.progression.xp];
  assert.equal(classic.progression.missions[2].position, position);
  assert.equal(save.settleEscape(run, createEmergencyEscape(0)), null);
  const { result, award } = save.settleEscape(run, round);
  assert.ok(award.trophies.some(trophy => trophy.id === 'perfect-escape'));
  assert.deepEqual(award.missions.map(mission => mission.metric), ['perfectEscape']);
  assert.equal(save.read().progression.xp, xp + award.xp);
  assert.ok(award.xp >= ESCAPE_RING_COUNT * 4);
  assert.deepEqual([save.read().coins, save.read().best, save.read().runs], [coins + result.coins + award.bonusCoins, distance, flights]);
  assert.deepEqual(save.read().escape, { rounds: 1, coins: 122, bestRings: ESCAPE_RING_COUNT });
  assert.equal(save.settleEscape(run, round), null);
  const reloaded = openSave(storage);
  assert.equal(reloaded.settleEscape(run, round), null);
  assert.deepEqual(readBackup(reloaded.exportBackup()).data.escape, save.read().escape);
});

test('skipping, reloading, and replacing a save retire bonuses without double-paying the Classic crash', () => {
  let raw;
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const save = openSave(storage);
  const { round } = pilotEscape(0);
  const skipped = { crash: true, distance: 94, coins: 4, saveGeneration: 0 };
  save.complete(skipped);
  const firstCrash = raw;
  assert.deepEqual(save.settleEscape(skipped, null), {});
  assert.equal(save.settleEscape(skipped, round), null);
  assert.equal(raw, firstCrash);
  const interrupted = { ...skipped };
  save.complete(interrupted);
  const secondCrash = raw;
  const other = openSave(storage);
  assert.equal(other.settleEscape(interrupted, round), null);
  assert.equal(raw, secondCrash);
  assert.equal(other.read().runs, 2);
  assert.equal(other.resetProgress(), 'saved');
  assert.equal(save.settleEscape(interrupted, round), null);
  assert.deepEqual(save.read().escape, { rounds: 0, coins: 0, bestRings: 0 });
  assert.equal(save.read().runs, 0);
});
