import { VEHICLES } from './vehicles.js';
import { awardDailyProgression, awardEscapeProgression, awardProgression, pilotStatus, readProgression, whole } from './progression.js';
import { findJetpack, readJetpacks } from './jetpacks.js';
import { findOutfit, readOutfits } from './outfits.js';
import { coinPayout, compatibleGadgets, findGadget, readGadgets } from './gadgets.js';
import { readDiscoveries, recordDiscoveries } from './discoveries.js';
import { escapeResult, ESCAPE_RING_COUNT } from './emergency-escape.js';
import { dailyChallenge, dailyDate, DAILY_HISTORY_LIMIT, validDailyDate } from './daily-breakout.js';

export const SAVE_KEY = 'mrwatford.jetpack-breakout';
export const SAVE_VERSION = 1;
export const BACKUP_FORMAT = 'jetpack-breakout-save';
export const BACKUP_LIMIT = 256 * 1024;
export const DEFAULT_SETTINGS = Object.freeze({
  quality: 'auto', effects: 0.55, music: 0.42, reducedMotion: false, reducedFlashing: false, highContrast: false, diagnostics: false,
});
export const QUALITIES = ['auto', 'low', 'medium', 'high', 'ultra'];

function vehicleRecord(source) {
  const discovery = whole(source?.firstDiscovery);
  return {
    firstDiscovery: discovery <= 8640000000000000 ? discovery : 0,
    rides: whole(source?.rides), distance: whole(source?.distance),
    longest: whole(source?.longest), coins: whole(source?.coins),
  };
}

function validateSettings(source = {}) {
  const settings = source ?? {};
  return {
    quality: QUALITIES.includes(settings.quality) ? settings.quality : DEFAULT_SETTINGS.quality,
    effects: Number.isFinite(settings.effects) ? Math.max(0, Math.min(1, settings.effects)) : DEFAULT_SETTINGS.effects,
    music: Number.isFinite(settings.music) ? Math.max(0, Math.min(1, settings.music)) : settings.effects === 0 ? 0 : DEFAULT_SETTINGS.music,
    reducedMotion: settings.reducedMotion === true,
    reducedFlashing: settings.reducedFlashing === true,
    highContrast: settings.highContrast === true,
    diagnostics: settings.diagnostics === true,
  };
}

function readDaily(source) {
  const days = {};
  for (const day of Object.keys(source?.days ?? {}).filter(validDailyDate).sort().slice(-DAILY_HISTORY_LIMIT)) {
    const value = source.days[day];
    const attempts = whole(value?.attempts);
    if (!attempts) continue;
    days[day] = { attempts, best: whole(value.best), coins: whole(value.coins), hazards: whole(value.hazards),
      cleared: value.cleared === true };
  }
  const entries = Object.values(days);
  return { days, attempts: Math.max(whole(source?.attempts), entries.reduce((sum, day) => Math.min(Number.MAX_SAFE_INTEGER, sum + day.attempts), 0)),
    completed: Math.max(whole(source?.completed), entries.filter(day => day.cleared).length) };
}

function normalizeSave(source) {
  if (source?.version === 0) {
    source = { ...source, version: 1, best: source.bestDistance, coins: source.totalCoins };
  }
  if (source?.version !== SAVE_VERSION) source = {};
  const save = {
    version: SAVE_VERSION,
    generation: whole(source.generation),
    best: whole(source.best),
    coins: whole(source.coins),
    runs: whole(source.runs),
    openingSeen: source.openingSeen === true,
    vehicles: Object.fromEntries(VEHICLES.map(({ id }) => [id, vehicleRecord(source.vehicles?.[id])])),
    jetpacks: readJetpacks(source.jetpacks),
    outfits: readOutfits(source.outfits),
    gadgets: readGadgets(source.gadgets),
    discoveries: readDiscoveries(source.discoveries),
    daily: readDaily(source.daily),
    escape: {
      rounds: whole(source.escape?.rounds), coins: whole(source.escape?.coins),
      bestRings: Math.min(ESCAPE_RING_COUNT, whole(source.escape?.bestRings)),
    },
    settings: validateSettings(source.settings),
  };
  save.progression = readProgression(source.progression, save);
  return save;
}

export function decodeSave(raw) {
  let source;
  try { source = JSON.parse(raw); } catch { /* Recover with defaults. */ }
  return normalizeSave(source);
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const counter = value => Number.isSafeInteger(value) && value >= 0;
const hasValidFields = (source, keys, check) => keys.every(key => !Object.hasOwn(source, key) || check(source[key]));

function validBackupRecords(source) {
  if (!hasValidFields(source, ['openingSeen'], value => typeof value === 'boolean')) return false;
  const records = ['vehicles', 'jetpacks', 'outfits', 'gadgets', 'settings', 'progression', 'discoveries', 'escape', 'daily'];
  if (!hasValidFields(source, records, record)) return false;
  if (!hasValidFields(source.escape ?? {}, ['rounds', 'coins', 'bestRings'], counter)) return false;
  if (!hasValidFields(source.daily ?? {}, ['attempts', 'completed'], counter)) return false;
  if (!hasValidFields(source.daily ?? {}, ['days'], value => record(value) && Object.entries(value).every(([day, item]) =>
    validDailyDate(day) && record(item) && hasValidFields(item, ['attempts', 'best', 'coins', 'hazards'], counter)
    && hasValidFields(item, ['cleared'], flag => typeof flag === 'boolean')))) return false;
  for (const key of ['jetpacks', 'outfits', 'gadgets']) {
    const inventory = source[key];
    if (!inventory) continue;
    if (!hasValidFields(inventory, ['owned'], value => Array.isArray(value) && value.every(id => typeof id === 'string'))) return false;
    const equipped = value => key === 'gadgets'
      ? Array.isArray(value) && value.length <= 2 && value.every(id => id === null || typeof id === 'string')
      : typeof value === 'string';
    if (!hasValidFields(inventory, ['equipped'], equipped)) return false;
  }
  for (const item of Object.values(source.vehicles ?? {})) {
    if (!record(item) || !hasValidFields(item, ['firstDiscovery', 'rides', 'distance', 'longest', 'coins'], counter)) return false;
  }
  for (const item of Object.values(source.discoveries ?? {})) {
    if (!record(item) || !hasValidFields(item, ['first', 'encounters', 'file'], counter)) return false;
  }
  const progression = source.progression ?? {};
  if (!hasValidFields(progression, ['xp', 'distance', 'coins', 'bestCoins', 'obstacles', 'closeCalls', 'variety', 'sectors', 'customBest', 'loadoutRuns'], counter)) return false;
  if (!hasValidFields(progression, ['ownershipMissions'], value => Array.isArray(value) && value.every(id => typeof id === 'string'))) return false;
  if (!hasValidFields(progression, ['earned'], value => record(value) && Object.values(value).every(counter))) return false;
  if (!hasValidFields(progression, ['missions'], value => Array.isArray(value)
    && value.every(mission => record(mission) && hasValidFields(mission, ['completed', 'position', 'progress'], counter)))) return false;
  const settings = source.settings ?? {};
  return hasValidFields(settings, ['quality'], value => QUALITIES.includes(value))
    && hasValidFields(settings, ['effects', 'music'], value => Number.isFinite(value) && value >= 0 && value <= 1)
    && hasValidFields(settings, ['reducedMotion', 'reducedFlashing', 'highContrast', 'diagnostics'], value => typeof value === 'boolean');
}

export function readBackup(raw) {
  if (typeof raw !== 'string' || raw.length === 0) return { error: 'empty' };
  if (raw.length > BACKUP_LIMIT) return { error: 'size' };
  let source;
  try { source = JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { return { error: 'json' }; }
  if (!record(source)) return { error: 'format' };
  if (Object.hasOwn(source, 'format')) {
    if (source.format !== BACKUP_FORMAT || !record(source.save)) return { error: 'format' };
    source = source.save;
  }
  if (source.version !== SAVE_VERSION && source.version !== 0) {
    return { error: Number.isInteger(source.version) ? 'version' : 'format' };
  }
  const primary = source.version === 0 ? ['bestDistance', 'totalCoins'] : ['best', 'coins'];
  if (!primary.every(key => counter(source[key])) || (Object.hasOwn(source, 'runs') && !counter(source.runs))) {
    return { error: 'data' };
  }
  return validBackupRecords(source) ? { data: normalizeSave(source) } : { error: 'data' };
}

export function openSave(storage, locks) {
  let data = decodeSave(null);
  let lastRaw;
  let available = Boolean(storage);
  const completed = new WeakSet();
  const escapePending = new WeakMap();

  function refresh() {
    if (!available) return data;
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (raw !== lastRaw) {
        data = decodeSave(raw);
        lastRaw = raw;
      }
    } catch { available = false; }
    return data;
  }

  function write() {
    if (!available) return;
    try {
      lastRaw = JSON.stringify(data);
      storage.setItem(SAVE_KEY, lastRaw);
    } catch { available = false; }
  }

  function replace(next, expected) {
    refresh();
    if (expected !== undefined && expected !== JSON.stringify(data)) return 'changed';
    next.generation = data.generation === Number.MAX_SAFE_INTEGER ? 1 : data.generation + 1;
    if (!available) {
      data = next;
      return 'session';
    }
    try {
      const raw = JSON.stringify(next);
      storage.setItem(SAVE_KEY, raw);
      lastRaw = raw;
      data = next;
      return 'saved';
    } catch {
      return 'storage-error';
    }
  }

  function purchase(collection, item) {
    refresh();
    if (!item) return 'unknown';
    const inventory = data[collection];
    if (inventory.owned.includes(item.id)) return 'owned';
    if (pilotStatus(data.progression.xp).level < item.level) return 'locked';
    if (data.coins < item.price) return 'insufficient';
    data.coins -= item.price;
    inventory.owned.push(item.id);
    write();
    return 'purchased';
  }

  function equip(collection, id) {
    refresh();
    const inventory = data[collection];
    if (!inventory.owned.includes(id)) return false;
    if (inventory.equipped !== id) {
      inventory.equipped = id;
      write();
    }
    return true;
  }

  return {
    get available() { return available; },
    read: refresh,
    snapshot() { return JSON.stringify(refresh()); },
    exportBackup() {
      const { generation, ...save } = refresh();
      return JSON.stringify({ format: BACKUP_FORMAT, save }, null, 2) + '\n';
    },
    restoreBackup(raw, expected) {
      const backup = readBackup(raw);
      return backup.data ? replace(backup.data, expected) : backup.error;
    },
    resetProgress(expected) {
      return replace({ ...normalizeSave(null), settings: refresh().settings }, expected);
    },
    transact(change) {
      // Share the lock with Classic payouts and settings updates in other tabs.
      if (!available || !locks) return change();
      let started = false;
      return locks.request(SAVE_KEY, () => {
        started = true;
        return change();
      }).catch(error => {
        if (started) throw error;
        return change();
      });
    },
    buyJetpack: id => purchase('jetpacks', findJetpack(id)),
    equipJetpack: id => equip('jetpacks', id),
    buyOutfit: id => purchase('outfits', findOutfit(id)),
    equipOutfit: id => equip('outfits', id),
    buyGadget: id => purchase('gadgets', findGadget(id)),
    equipGadget(slot, id) {
      refresh();
      if (slot !== 0 && slot !== 1) return 'invalid';
      const { owned, equipped } = data.gadgets;
      if (id !== null && !owned.includes(id)) return 'unowned';
      if (!compatibleGadgets(equipped[1 - slot], id)) return 'incompatible';
      if (equipped[slot] !== id) {
        equipped[slot] = id;
        write();
      }
      return 'equipped';
    },
    updateSettings(changes) {
      refresh();
      data.settings = validateSettings({ ...data.settings, ...changes });
      write();
      return data.settings;
    },
    markOpeningSeen(generation) {
      refresh();
      if (generation !== data.generation || data.openingSeen) return;
      data.openingSeen = true;
      write();
    },
    discoverVehicle(id, now = Date.now(), generation) {
      refresh();
      if (generation !== undefined && generation !== data.generation) return;
      const record = Object.hasOwn(data.vehicles, id) && data.vehicles[id];
      if (record && !record.firstDiscovery) {
        record.firstDiscovery = now;
        write();
      }
    },
    complete(run, onAward) {
      refresh();
      if (!run.crash || run.daily || completed.has(run)) return data;
      completed.add(run);
      if (run.saveGeneration !== undefined && run.saveGeneration !== data.generation) {
        onAward?.(null);
        return data;
      }
      data.best = Math.max(data.best, whole(run.distance));
      const payout = coinPayout(run);
      const now = Date.now();
      const discovery = recordDiscoveries(data.discoveries, run, now);
      data.coins = Math.min(Number.MAX_SAFE_INTEGER, data.coins + whole(run.coins) + payout.bonus + discovery.coins);
      data.runs = Math.min(Number.MAX_SAFE_INTEGER, data.runs + 1);
      for (const { id } of VEHICLES) {
        const stats = run.vehicleStats?.[id];
        if (!stats?.rides) continue;
        const record = data.vehicles[id];
        record.rides = Math.min(Number.MAX_SAFE_INTEGER, record.rides + whole(stats.rides));
        record.distance = Math.min(Number.MAX_SAFE_INTEGER, record.distance + whole(Math.floor(stats.distance)));
        record.longest = Math.max(record.longest, whole(Math.floor(stats.longest)));
        record.coins = Math.min(Number.MAX_SAFE_INTEGER, record.coins + whole(stats.coins));
      }
      const award = awardProgression(data, run, now, discovery.xp);
      write();
      escapePending.set(run, data.generation);
      onAward?.({ ...award, payout, discovery });
      return data;
    },
    completeDaily(run, onAward, now = Date.now()) {
      refresh();
      if (!run.daily || completed.has(run) || !validDailyDate(run.daily.day)) return;
      const challenge = dailyChallenge(run.daily.day);
      const cleared = !run.crash && whole(run[challenge.metric]) >= challenge.target;
      if (!run.crash && !cleared) return;
      completed.add(run);
      const { day } = challenge;
      const { daily } = data;
      const history = Object.keys(daily.days).sort();
      const expired = history.length >= DAILY_HISTORY_LIMIT && day < history[0];
      if (run.saveGeneration !== data.generation || day > dailyDate(now) || expired) { onAward?.(null); return; }
      const entry = daily.days[day] ??= { attempts: 0, best: 0, coins: 0, hazards: 0, cleared: false };
      if (Object.keys(daily.days).length > DAILY_HISTORY_LIMIT) delete daily.days[history[0]];
      const firstClear = cleared && !entry.cleared;
      const reward = firstClear ? challenge.coins : 0;
      daily.attempts = Math.min(Number.MAX_SAFE_INTEGER, daily.attempts + 1);
      if (firstClear) daily.completed = Math.min(Number.MAX_SAFE_INTEGER, daily.completed + 1);
      entry.attempts = Math.min(Number.MAX_SAFE_INTEGER, entry.attempts + 1);
      entry.best = Math.max(entry.best, whole(run.distance));
      entry.coins = Math.max(entry.coins, whole(run.coins));
      entry.hazards = Math.max(entry.hazards, whole(run.obstacles));
      entry.cleared ||= cleared;
      data.coins = Math.min(Number.MAX_SAFE_INTEGER, data.coins + reward);
      const award = awardDailyProgression(data, challenge, firstClear, now);
      write();
      onAward?.({ ...award, daily: { cleared, firstClear, reward } });
    },
    settleEscape(run, round) {
      refresh();
      if (escapePending.get(run) !== data.generation) return null;
      if (round === null) {
        escapePending.delete(run);
        return {};
      }
      const result = escapeResult(round);
      if (!result) return null;
      escapePending.delete(run);
      const { escape } = data;
      escape.rounds = Math.min(Number.MAX_SAFE_INTEGER, escape.rounds + 1);
      escape.coins = Math.min(Number.MAX_SAFE_INTEGER, escape.coins + result.coins);
      escape.bestRings = Math.max(escape.bestRings, result.rings);
      data.coins = Math.min(Number.MAX_SAFE_INTEGER, data.coins + result.coins);
      const award = awardEscapeProgression(data, result);
      write();
      return { result, award };
    },
  };
}
