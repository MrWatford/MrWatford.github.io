import { METERS_PER_UNIT } from './course.js';
import { FIRST_SECTOR_ENTRIES, SECTORS } from './sectors.js';
import { VEHICLES } from './vehicles.js';
import { CLASSIC_ROCKET } from './jetpacks.js';
import { CLASSIC_DAREDEVIL } from './outfits.js';
import { ESCAPE_RING_COUNT } from './emergency-escape.js';

const number = value => value.toLocaleString('en-US');
export const whole = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
export const CLOSE_CALL_XP = 5;
const add = (left, right) => Math.min(Number.MAX_SAFE_INTEGER, left + right);
const MAX_LEVEL = 50;
const MASTERY_XP = 10000;
const MASTERY_COINS = 250;
const RANKS = [
  [1, 'Recruit', '#8ed8ec'], [6, 'Cadet', '#88ead5'], [11, 'Test Pilot', '#75d3ff'],
  [16, 'Flight Specialist', '#9dafff'], [21, 'Flight Commander', '#c9aaff'], [26, 'Elite Operative', '#f4a8d9'],
  [31, 'Master Aviator', '#ffad86'], [41, 'Legendary Daredevil', '#ffc283'], [50, 'NEXUS Legend', '#ffdf87'],
];
const XP_THRESHOLDS = [0];
for (let level = 1; level < MAX_LEVEL; level++) {
  XP_THRESHOLDS.push(XP_THRESHOLDS.at(-1) + 120 + 35 * (level - 1) + 2 * (level - 1) ** 2);
}

export function pilotStatus(xp) {
  const level = XP_THRESHOLDS.findLastIndex(threshold => xp >= threshold) + 1;
  const rankIndex = RANKS.findLastIndex(([start]) => level >= start);
  const [, rank, color] = RANKS[rankIndex];
  const earned = xp - XP_THRESHOLDS[level - 1];
  if (level === MAX_LEVEL) {
    return { level, rank, rankIndex, color, mastery: Math.floor(earned / MASTERY_XP),
      progress: earned % MASTERY_XP, target: MASTERY_XP, masteryReward: MASTERY_COINS };
  }
  const [nextRankLevel, nextRank] = RANKS[rankIndex + 1];
  return { level, rank, rankIndex, color, nextRank, nextRankLevel, progress: earned,
    target: XP_THRESHOLDS[level] - XP_THRESHOLDS[level - 1] };
}

function sectorsReached(distance) {
  return FIRST_SECTOR_ENTRIES.filter(x => distance >= x * METERS_PER_UNIT).length;
}

const objectives = {
  distance: ['Flight distance', n => `Travel ${number(n)} m in one run.`, 'm', 'max'],
  logged: ['Flight log', n => `Travel ${number(n)} m across completed runs.`, 'm', 'sum'],
  solo: ['Jetpack only', n => `Travel ${number(n)} m in one run without using a vehicle.`, 'm', 'max'],
  sector: ['Sector recon', n => `Reach ${SECTORS[n - 1].name}.`, 'sectors', 'max'],
  coins: ['Coin trail', n => `Collect ${number(n)} coins in one run.`, 'coins', 'max'],
  supply: ['Salvage quota', n => `Collect ${number(n)} coins across completed runs.`, 'coins', 'sum'],
  mountedCoins: ['Mobile salvage', n => `Collect ${number(n)} coins while riding vehicles.`, 'coins', 'sum'],
  obstacles: ['Clearance check', n => `Pass ${number(n)} hazards across completed runs.`, 'hazards', 'sum'],
  closeCalls: ['Close call quota', n => `Log ${n} close calls across completed Classic runs.`, 'close calls', 'sum'],
  closeCallFlight: ['Tight clearance', n => `Skim ${n} live hazards in one Classic run.`, 'close calls', 'max'],
  rides: ['Prototype trials', n => `Take ${number(n)} vehicle ${n === 1 ? 'ride' : 'rides'} across completed runs.`, 'rides', 'sum'],
  mounted: ['Endurance trials', n => `Travel ${number(n)} m while riding vehicles.`, 'm', 'sum'],
  variety: ['Mixed fleet', n => `Ride ${number(n)} different vehicles in one run.`, 'vehicles', 'max'],
  jetpacksOwned: ['Workshop collection', n => `Own ${n} jetpacks, including Classic Rocket.`, 'jetpacks', 'owned'],
  outfitsOwned: ['Locker collection', n => `Own ${n} outfits, including Classic Daredevil.`, 'outfits', 'owned'],
  gadgetsOwned: ['Gadget collection', n => `Own ${n} gadgets, including Coin Magnet.`, 'gadgets', 'owned'],
  customJetpack: ['Engine test', n => `Fly ${number(n)} m in one run with an alternate jetpack.`, 'm', 'max'],
  customOutfit: ['Field uniform', n => `Log ${number(n)} m with an alternate outfit across completed runs.`, 'm', 'sum'],
  magnetCoins: ['Magnetic salvage', n => `Collect ${n} coins across completed runs with Coin Magnet equipped.`, 'coins', 'sum'],
  shieldBlocks: ['Shield test', () => 'Absorb a collision with Emergency Shield in a completed run.', 'blocks', 'sum'],
  gadgetFlights: ['Gadget trial', n => `Complete ${n} runs with at least one gadget equipped.`, 'runs', 'sum'],
  dualClearance: ['Dual systems test', n => `Pass ${n} hazards across completed runs with both gadget slots filled.`, 'hazards', 'sum'],
  fullLoadout: ['Full kit trial', n => `Complete ${n} runs with an alternate jetpack, an alternate outfit, and both gadget slots filled.`, 'runs', 'sum'],
  classifiedEncounters: ['Classified route', () => 'Enter a classified chamber in a completed Classic run.', 'encounters', 'sum'],
  fileFlights: ['Research recovery', n => `Recover a research file in ${n} completed Classic runs.`, 'runs', 'sum'],
  perfectEscape: ['Escape drill', () => 'Fly through every ring in one Emergency Escape.', 'escape', 'sum'],
  dailyCompletions: ['Daily duty', n => `Complete objectives on ${n} different Daily Breakout dates.`, 'days', 'sum'],
};

function makeMissions(entries) {
  return entries.map(([metric, target], index) => makeMission(metric, target, 35 + index * 8, 4 + index * 2));
}

function makeMission(metric, target, xp, coins) {
  const [name, describe, unit, mode] = objectives[metric];
  return { metric, target, name, description: describe(target), unit, mode, xp, coins };
}

const missionInsertions = [
  [[2, 'customJetpack', 200], [6, 'customOutfit', 600], [7, 'dailyCompletions', 3], [14, 'customJetpack', 650], [20, 'fullLoadout', 3], [22, 'classifiedEncounters', 1], [24, 'closeCallFlight', 3]],
  [[1, 'jetpacksOwned', 2], [4, 'magnetCoins', 20], [10, 'outfitsOwned', 3], [21, 'jetpacksOwned', 10]],
  [[1, 'gadgetFlights', 2], [4, 'shieldBlocks', 1], [9, 'gadgetsOwned', 3], [15, 'dualClearance', 10], [19, 'fileFlights', 2], [21, 'perfectEscape', 1], [3, 'closeCalls', 2], [25, 'closeCalls', 12]],
];

// Positions are save identifiers. New entries append to the catalogs and are interleaved at rotation time.
export const MISSIONS = [
  makeMissions([
    ['distance', 150], ['logged', 400], ['solo', 300], ['sector', 2], ['distance', 450], ['logged', 700],
    ['solo', 500], ['sector', 3], ['distance', 800], ['logged', 1100], ['solo', 750], ['sector', 4],
    ['distance', 1200], ['logged', 1800], ['solo', 1000], ['sector', 5], ['distance', 1700], ['logged', 2500],
    ['solo', 1500], ['sector', 6], ['distance', 2200], ['logged', 3200], ['solo', 2000], ['sector', 7],
    ['distance', 2700], ['logged', 4000], ['solo', 2500], ['sector', 8], ['distance', 3200], ['logged', 4900],
    ['sector', 9], ['distance', 3700], ['sector', 10], ['distance', 4500],
  ]),
  makeMissions([
    ['supply', 8], ['coins', 6], ['supply', 20], ['mountedCoins', 5], ['coins', 12], ['supply', 36],
    ['mountedCoins', 10], ['coins', 18], ['supply', 50], ['mountedCoins', 15], ['coins', 25], ['supply', 70],
    ['mountedCoins', 20], ['coins', 32], ['supply', 95], ['mountedCoins', 30], ['coins', 40], ['supply', 120],
    ['mountedCoins', 40], ['coins', 52], ['supply', 150], ['mountedCoins', 50], ['coins', 65], ['supply', 180],
    ['mountedCoins', 65], ['coins', 80], ['supply', 225], ['mountedCoins', 80], ['coins', 100], ['supply', 280],
    ['mountedCoins', 100], ['coins', 125], ['supply', 350], ['mountedCoins', 125],
  ]),
  makeMissions([
    ['obstacles', 2], ['rides', 1], ['mounted', 90], ['obstacles', 6], ['rides', 2], ['mounted', 180],
    ['obstacles', 12], ['variety', 2], ['rides', 3], ['mounted', 300], ['obstacles', 22], ['rides', 4],
    ['mounted', 450], ['obstacles', 32], ['rides', 5], ['mounted', 650], ['obstacles', 44], ['rides', 6],
    ['mounted', 900], ['obstacles', 60], ['rides', 8], ['mounted', 1200], ['obstacles', 80], ['variety', 3],
    ['rides', 10], ['mounted', 1600], ['obstacles', 105], ['rides', 12], ['mounted', 2100], ['obstacles', 135],
    ['rides', 15], ['mounted', 2800], ['obstacles', 180], ['variety', 4],
  ]),
];

const legacyMissionCounts = MISSIONS.map(catalog => catalog.length);
const missionOrder = MISSIONS.map((catalog, slot) => {
  const order = catalog.map((_, index) => index);
  const insertions = missionInsertions[slot].map(([after, metric, target], index) => {
    const mission = makeMission(metric, target, 50 + 12 * index, 8 + 4 * index);
    const position = catalog.length;
    catalog.push({ ...mission, id: `${metric}-${target}` });
    return { after, position };
  });
  return order.flatMap(position => [position, ...insertions.filter(entry => entry.after === position).map(entry => entry.position)]);
});

function inventoryMetrics(save) {
  return { jetpacksOwned: save.jetpacks.owned.length, outfitsOwned: save.outfits.owned.length, gadgetsOwned: save.gadgets.owned.length };
}

function availableMission(mission, save) {
  if (!mission.id) return true;
  const owned = inventoryMetrics(save);
  if (mission.mode === 'owned') {
    return owned[mission.metric] >= mission.target - 1 && !save.progression.ownershipMissions.includes(mission.id);
  }
  if (mission.metric === 'customJetpack') return owned.jetpacksOwned > 1;
  if (mission.metric === 'customOutfit') return owned.outfitsOwned > 1;
  if (mission.metric === 'fullLoadout') return owned.jetpacksOwned > 1 && owned.outfitsOwned > 1 && owned.gadgetsOwned > 1;
  if (mission.metric === 'dualClearance') return owned.gadgetsOwned > 1;
  if (mission.metric === 'shieldBlocks') return save.gadgets.owned.includes('emergency-shield');
  if (mission.metric === 'classifiedEncounters' || mission.metric === 'fileFlights') return save.best >= 900;
  return true;
}

function nextMission(slot, position, save) {
  const order = missionOrder[slot];
  const index = order.indexOf(position);
  for (let offset = 1; offset <= order.length; offset++) {
    const candidate = order[(index + offset) % order.length];
    if (availableMission(MISSIONS[slot][candidate], save)) return candidate;
  }
  return 0;
}

const ownershipIds = new Set(MISSIONS.flat().filter(mission => mission.mode === 'owned').map(mission => mission.id));

function trophy(category, metric, unit, describe, entries) {
  return entries.map(([id, name, target], index) => ({ id, name, target, category, metric, unit,
    description: describe(target), xp: 20 + 15 * index, coins: index > 1 ? 10 * index : 0,
  }));
}

export const TROPHIES = [
  ...trophy('Flight', 'runs', 'runs', () => 'Complete your first run.', [['first-flight', 'First Flight', 1]]),
  ...trophy('Flight', 'best', 'm', n => `Travel ${number(n)} m in one run.`, [
    ['breakout', 'The Breakout Begins', 250], ['half-kilometer', 'Clear for Departure', 500],
    ['one-kilometer', 'One Kilometer Club', 1000], ['two-kilometer', 'Beyond the Bulkhead', 2000],
    ['four-kilometer', 'Through the Facility', 4000], ['five-kilometer', 'Five Kilometer Club', 5000],
    ['ten-kilometer', 'Ten Kilometer Legend', 10000], ['twenty-kilometer', 'No Limits', 20000],
  ]),
  ...trophy('Flight', 'distance', 'm', n => `Log ${number(n)} m across completed runs.`, [
    ['log-1500', 'Racking Up Miles', 1500], ['log-10000', 'Frequent Flyer', 10000],
    ['log-50000', 'Long-Haul Pilot', 50000], ['log-250000', 'Flight Log Veteran', 250000],
    ['log-million', 'Million-Meter Log', 1000000],
  ]),
  ...trophy('Coins', 'coins', 'coins', n => `Collect ${number(n)} coins across completed runs.`, [
    ['coins-25', 'Pocket Salvage', 25], ['coins-100', 'Coin Collector', 100], ['coins-500', 'Spare Parts Fund', 500],
    ['coins-1500', 'NEXUS Pay Day', 1500], ['coins-5000', 'Vault Runner', 5000], ['coins-20000', 'Golden Reserve', 20000],
    ['coins-100000', 'Deep Pockets', 100000], ['coins-million', 'Coin Millionaire', 1000000],
  ]),
  ...trophy('Coins', 'bestCoins', 'coins', n => `Collect ${number(n)} coins in one run.`, [
    ['run-coins-10', 'Follow the Shine', 10], ['run-coins-40', 'Perfectly Placed', 40],
    ['run-coins-100', 'Loaded Flight', 100], ['run-coins-250', 'Salvage Sweep', 250],
  ]),
  ...VEHICLES.flatMap(({ id, name }, index) => trophy('Vehicles', 'ride-' + id, 'rides',
    () => `Complete a run after riding the ${name}.`, [[id + '-pilot',
      ['Mechanical Master', 'Full Throttle', 'Dragon Rider', 'First Contact', 'Gravity Defier', 'Prehistoric Pilot', 'Precision Pilot', 'Rolling Debut'][index], 1]])),
  ...trophy('Vehicles', 'rides', 'rides', n => `Take ${number(n)} vehicle rides across completed runs.`, [
    ['rides-5', 'Test Fleet', 5], ['rides-20', 'Hangar Regular', 20],
    ['rides-75', 'Prototype Handler', 75], ['rides-200', 'Fleet Veteran', 200],
  ]),
  ...trophy('Vehicles', 'longestRide', 'm', n => `Travel ${number(n)} m in one vehicle ride.`, [
    ['ride-150', 'Built to Last', 150], ['ride-600', 'Extended Warranty', 600],
  ]),
  ...trophy('Vehicles', 'variety', 'vehicles', n => `Ride ${number(n)} different vehicles in one run.`, [
    ['fleet-2', 'Vehicle Switch', 2], ['fleet-4', 'Fleet Sampler', 4],
  ]),
  ...trophy('Facility', 'sectors', 'sectors', n => `Reach ${SECTORS[n - 1].name}.`, [
    ['sector-3', 'Beyond Robotics', 3], ['sector-5', 'Into the Reactor', 5],
    ['sector-8', 'Sector Explorer', 8], ['sector-10', 'Classified Access', 10],
  ]),
  ...trophy('Facility', 'obstacles', 'hazards', n => `Pass ${number(n)} hazards across completed runs.`, [
    ['hazards-20', 'Obstacle Course', 20], ['hazards-200', 'Clearance Expert', 200], ['hazards-1500', 'Untouchable', 1500],
  ]),
  ...trophy('Facility', 'closeCalls', 'close calls', () => 'Skim a live hazard and survive the pass in Classic.', [['close-call', 'Close Call', 1]]),
  ...trophy('Classified', 'discoveredRooms', 'rooms', () => 'Discover a classified room.', [['classified', 'Classified', 1]]),
  ...trophy('Classified', 'goldenVault', 'vaults', () => 'Discover the Golden Vault.', [['golden-discovery', 'Golden Discovery', 1]]),
  ...trophy('Classified', 'researchFiles', 'files', () => 'Recover all eight research files.', [['archivist', 'NEXUS Archivist', 8]]),
  ...trophy('Escape', 'escapeRings', 'rings', () => 'Fly through every ring in one Emergency Escape.', [['perfect-escape', 'Perfect Escape', ESCAPE_RING_COUNT]]),
  ...trophy('Daily', 'dailyCompletions', 'days', () => 'Complete a Daily Breakout objective.', [['daily-champion', 'Daily Champion', 1]]),
  ...trophy('Equipment', 'jetpacksOwned', 'jetpacks', n => `Own ${n} jetpacks, including Classic Rocket.`, [
    ['workshop-upgrade', 'First Upgrade', 2], ['jetpack-enthusiast', 'Jetpack Enthusiast', 10],
  ]),
  ...trophy('Equipment', 'outfitsOwned', 'outfits', n => `Own ${n} outfits, including Classic Daredevil.`, [
    ['wardrobe-collector', 'Wardrobe Collector', 5],
  ]),
  ...trophy('Equipment', 'gadgetsOwned', 'gadgets', n => `Own ${n} gadgets, including Coin Magnet.`, [
    ['gadget-bench', 'Gadget Bench', 3],
  ]),
  ...trophy('Equipment', 'customBest', 'm', n => `Fly ${number(n)} m in one run with an alternate jetpack or outfit.`, [
    ['personal-touch', 'Personal Touch', 1000],
  ]),
  ...trophy('Equipment', 'loadoutRuns', 'runs', n => `Complete ${n} ${n === 1 ? 'run' : 'runs'} with an alternate jetpack, an alternate outfit, and both gadget slots filled.`, [
    ['fully-equipped', 'Fully Equipped', 1], ['field-certified', 'Field Certified', 5],
  ]),
  ...trophy('Rank', 'level', 'levels', n => `Reach pilot level ${number(n)}.`, [
    ['rank-6', 'Cadet Wings', 6], ['rank-26', 'Operative Clearance', 26], ['rank-50', 'NEXUS Legend', 50],
  ]),
];

export function readProgression(source, { best, coins, runs }) {
  const earned = {};
  for (const { id } of TROPHIES) {
    const date = whole(source?.earned?.[id]);
    if (date > 0 && date <= 8640000000000000) earned[id] = date;
  }
  return {
    xp: whole(source?.xp), distance: Math.max(best, whole(source?.distance)),
    coins: source?.coins === undefined ? coins : whole(source.coins), bestCoins: whole(source?.bestCoins),
    obstacles: whole(source?.obstacles), closeCalls: whole(source?.closeCalls), variety: Math.min(VEHICLES.length, whole(source?.variety)),
    customBest: Math.min(best, whole(source?.customBest)), loadoutRuns: Math.min(runs, whole(source?.loadoutRuns)),
    ownershipMissions: Array.isArray(source?.ownershipMissions)
      ? [...new Set(source.ownershipMissions.filter(id => ownershipIds.has(id)))] : [],
    sectors: Math.max(runs || best ? sectorsReached(best) : 0, Math.min(SECTORS.length, whole(source?.sectors))), earned,
    missions: MISSIONS.map((catalog, index) => {
      const saved = source?.missions?.[index];
      const completed = whole(saved?.completed);
      const position = saved?.position === undefined ? completed % legacyMissionCounts[index]
        : Math.min(catalog.length - 1, whole(saved.position));
      return { completed, position, progress: Math.min(catalog[position].target - 1, whole(saved?.progress)) };
    }),
  };
}

export function activeMissions(progression, save) {
  const owned = save ? inventoryMetrics(save) : {};
  return progression.missions.map(({ position, progress }, slot) => {
    const mission = MISSIONS[slot][position];
    return { ...mission, progress: mission.mode === 'owned' && save ? Math.min(mission.target, owned[mission.metric]) : progress };
  });
}

export function trophyMetrics(save) {
  const { best, runs, progression, vehicles } = save;
  const metrics = { best, runs, distance: progression.distance, coins: progression.coins,
    bestCoins: progression.bestCoins, obstacles: progression.obstacles, closeCalls: progression.closeCalls, variety: progression.variety,
    sectors: progression.sectors, level: pilotStatus(progression.xp).level,
    rides: 0, longestRide: 0, customBest: progression.customBest, loadoutRuns: progression.loadoutRuns, ...inventoryMetrics(save) };
  metrics.discoveredRooms = Object.keys(save.discoveries).length;
  metrics.researchFiles = Object.values(save.discoveries).filter(item => item.file).length;
  metrics.goldenVault = Number(Boolean(save.discoveries['golden-vault']));
  metrics.escapeRings = save.escape.bestRings;
  metrics.dailyCompletions = save.daily.completed;
  for (const [id, record] of Object.entries(vehicles)) {
    metrics['ride-' + id] = record.rides;
    metrics.rides = add(metrics.rides, record.rides);
    metrics.longestRide = Math.max(metrics.longestRide, record.longest);
  }
  return metrics;
}

export function awardProgression(save, run, now = Date.now(), discoveryXP = 0) {
  const distance = whole(run.distance);
  const coins = whole(run.coins);
  const obstacles = whole(run.obstacles);
  const closeCalls = Math.min(obstacles, whole(run.closeCalls));
  const records = Object.entries(run.vehicleStats ?? {}).filter(([id, stats]) =>
    Object.hasOwn(save.vehicles, id) && whole(stats?.rides));
  let rides = 0;
  let mounted = 0;
  let mountedCoins = 0;
  for (const [, stats] of records) {
    rides = add(rides, whole(stats.rides));
    mounted = add(mounted, whole(Math.floor(stats.distance)));
    mountedCoins = add(mountedCoins, whole(stats.coins));
  }
  const sector = sectorsReached(Number.isFinite(run.x) ? run.x * METERS_PER_UNIT : distance);
  const progression = save.progression;
  const xp = Math.floor(distance / 8) + coins * 2 + rides * 18 + Math.max(0, sector - progression.sectors) * 22
    + discoveryXP + closeCalls * CLOSE_CALL_XP;
  const oldXP = progression.xp;
  progression.distance = add(progression.distance, distance);
  progression.coins = add(progression.coins, coins);
  progression.obstacles = add(progression.obstacles, obstacles);
  progression.closeCalls = add(progression.closeCalls, closeCalls);
  progression.bestCoins = Math.max(progression.bestCoins, coins);
  progression.variety = Math.max(progression.variety, records.length);
  progression.sectors = Math.max(progression.sectors, sector);
  progression.xp = add(progression.xp, xp);
  const alternatePack = Boolean(run.jetpack && run.jetpack.id !== CLASSIC_ROCKET.id);
  const alternateOutfit = Boolean(run.outfit && run.outfit.id !== CLASSIC_DAREDEVIL.id);
  const gear = run.gadgets?.equipped;
  const fullLoadout = alternatePack && alternateOutfit && gear?.size === 2;
  if (alternatePack || alternateOutfit) progression.customBest = Math.max(progression.customBest, distance);
  if (fullLoadout) progression.loadoutRuns = add(progression.loadoutRuns, 1);

  const discoveries = Object.values(run.discoveries ?? {});
  const values = { distance, logged: distance, solo: rides ? 0 : distance, sector, coins, supply: coins,
    mountedCoins, obstacles, closeCalls, closeCallFlight: closeCalls, rides, mounted, variety: records.length,
    ...inventoryMetrics(save), customJetpack: alternatePack ? distance : 0, customOutfit: alternateOutfit ? distance : 0,
    gadgetFlights: gear?.size ? 1 : 0, fullLoadout: fullLoadout ? 1 : 0,
    magnetCoins: gear?.has('coin-magnet') ? coins : 0, shieldBlocks: whole(run.gadgets?.uses?.['emergency-shield']),
    dualClearance: gear?.size === 2 ? obstacles : 0,
    classifiedEncounters: discoveries.reduce((count, item) => add(count, whole(item.count)), 0),
    fileFlights: Number(discoveries.some(item => item.file && whole(item.count))) };
  return completeObjectives(save, values, oldXP, now);
}

export function awardEscapeProgression(save, result, now = Date.now()) {
  const oldXP = save.progression.xp;
  save.progression.xp = add(oldXP, result.rings * 4);
  return completeObjectives(save, { perfectEscape: Number(result.perfect) }, oldXP, now, 'Escape');
}

export function awardDailyProgression(save, challenge, firstClear, now = Date.now()) {
  const oldXP = save.progression.xp;
  if (!firstClear) {
    const status = pilotStatus(oldXP);
    return { xp: 0, bonusCoins: 0, promotions: [], promotionCoins: 0, masteryCoins: 0,
      missions: [], trophies: [], previous: status, current: status };
  }
  save.progression.xp = add(oldXP, challenge.xp);
  return completeObjectives(save, { dailyCompletions: 1 }, oldXP, now, 'Daily');
}

function completeObjectives(save, values, oldXP, now, category) {
  const { progression } = save;
  const previous = pilotStatus(oldXP);
  const missions = [];
  const trophies = [];
  let bonusCoins = 0;
  for (const [slot, mission] of activeMissions(progression).entries()) {
    if (values[mission.metric] === undefined) continue;
    const progress = mission.mode === 'sum' ? add(mission.progress, values[mission.metric])
      : Math.max(mission.progress, values[mission.metric]);
    const record = progression.missions[slot];
    if (mission.mode === 'owned' && progression.ownershipMissions.includes(mission.id)) {
      record.position = nextMission(slot, record.position, save);
      record.progress = 0;
      continue;
    }
    if (progress >= mission.target && record.completed < Number.MAX_SAFE_INTEGER) {
      record.completed++;
      if (mission.mode === 'owned') progression.ownershipMissions.push(mission.id);
      record.position = nextMission(slot, record.position, save);
      record.progress = 0;
      progression.xp = add(progression.xp, mission.xp);
      bonusCoins += mission.coins;
      missions.push(mission);
    } else {
      record.progress = Math.min(mission.target - 1, progress);
    }
  }

  const metrics = trophyMetrics(save);
  for (const award of TROPHIES) {
    if (category && award.category !== category && award.metric !== 'level') continue;
    const value = award.metric === 'level' ? pilotStatus(progression.xp).level : metrics[award.metric];
    if (value < award.target || progression.earned[award.id]) continue;
    progression.earned[award.id] = now;
    progression.xp = add(progression.xp, award.xp);
    bonusCoins += award.coins;
    trophies.push(award);
  }

  const current = pilotStatus(progression.xp);
  const promotions = RANKS.slice(previous.rankIndex + 1, current.rankIndex + 1);
  const promotionCoins = promotions.reduce((sum, [level]) => sum + level * 5, 0);
  const masteryCoins = ((current.mastery ?? 0) - (previous.mastery ?? 0)) * MASTERY_COINS;
  bonusCoins += promotionCoins + masteryCoins;
  save.coins = add(save.coins, bonusCoins);
  return { xp: progression.xp - oldXP, bonusCoins, promotions, promotionCoins, masteryCoins,
    missions, trophies, previous, current };
}
