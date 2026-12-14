import { seededRandom } from './random.js';
import { createRun } from './run.js';
import { CLASSIC_ROCKET } from './jetpacks.js';
import { CLASSIC_DAREDEVIL } from './outfits.js';

export const DAILY_VERSION = 1;
export const DAILY_DAY_MS = 86_400_000;
export const DAILY_HISTORY_LIMIT = 365;

const objectives = [
  { metric: 'distance', verb: 'Travel', unit: 'm', minimum: 300, increment: 50, coins: 40, xp: 85 },
  { metric: 'coins', verb: 'Collect', unit: 'coins', minimum: 12, increment: 2, coins: 45, xp: 90 },
  { metric: 'obstacles', verb: 'Clear', unit: 'hazards', minimum: 4, increment: 1, coins: 50, xp: 100 },
];

export function dailyDate(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

export function validDailyDate(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const start = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(start) && dailyDate(start) === day;
}

export function dailyChallenge(day = dailyDate()) {
  let seed = 2166136261;
  for (const char of `nexus-daily-v${DAILY_VERSION}/${day}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  seed >>>= 0;
  const random = seededRandom(seed ^ 0x3df66f41);
  const { metric, verb, unit, minimum, increment, coins, xp } = objectives[Math.floor(random() * objectives.length)];
  const target = minimum + increment * Math.floor(random() * 4);
  const reset = Date.parse(day + 'T00:00:00Z') + DAILY_DAY_MS;
  return { day, seed, reset, metric, unit, target, description: `${verb} ${target} ${unit} in a single run.`, coins, xp };
}

export function createDailyRun(challenge, previousBest) {
  const run = createRun(challenge.seed, previousBest, [], { vehicles: false, caches: false });
  run.daily = challenge;
  run.jetpack = CLASSIC_ROCKET;
  run.outfit = CLASSIC_DAREDEVIL;
  return run;
}

export function dailyProgress(run) {
  return run[run.daily.metric];
}
