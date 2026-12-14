export const GADGET_RULES = Object.freeze({
  headStartMeters: 90, headStartSpeed: 1.3, slowSeconds: 1.4, slowRate: 0.65,
  magnetReach: 2.6, precisionExtra: 0.25, cacheValue: 4, coinBonusLimit: 100,
  repairMeters: 100, recoveryExtra: 0.65, ejectLookahead: 0.2, fallingSpeed: 7.6, repulsorCharges: 2,
  scannerInterval: 6, cacheInterval: 12, luckyInterval: 9, scrambleWeave: 0.3,
});

const rules = GADGET_RULES;
export const GADGETS = Object.freeze([
  ['coin-magnet', 'Coin Magnet', 'Collection', 0, 1, '#76ebd8', 'magnet', 'Draws coins toward you within 7.8 m, on foot or in a vehicle.'],
  ['emergency-shield', 'Emergency Shield', 'Protection', 85, 1, '#89d8ff', 'shield', 'Absorbs one hazard collision per run while you are out of a vehicle.'],
  ['head-start', 'Head Start', 'Flight', 220, 1, '#ffc27e', 'boost', 'Travel 30% faster with collision protection for the first 90 m of the run.'],
  ['missile-scrambler', 'Missile Scrambler', 'Protection', 390, 6, '#aca8ff', 'signal', 'Cuts each fictional interceptor’s sideways weave across its flight lane by 70%.'],
  ['lucky-driver', 'Lucky Driver', 'Vehicle', 520, 6, '#f7d770', 'crate', 'Adds crates at gates 6, 15, 24, and every ninth gate after that when a crate is not already scheduled.'],
  ['reinforced-armor', 'Reinforced Armor', 'Vehicle', 750, 6, '#98dfc4', 'plates', 'Absorbs one vehicle collision per run and keeps that vehicle intact.'],
  ['coin-multiplier', 'Coin Multiplier', 'Collection', 850, 6, '#ffcf70', 'coins', 'Pays one bonus coin for every four coins collected, up to 100 bonus coins per completed run.'],
  ['nano-repair', 'Nano Repair', 'Vehicle', 1250, 11, '#9efabc', 'repair', 'Repairs one vehicle at impact after you have ridden it at least 100 m. One repair per run.'],
  ['treasure-scanner', 'Treasure Scanner', 'Collection', 1650, 11, '#e8a8ff', 'radar', 'Reveals a purple cache coin every sixth gate instead of every twelfth. Each cache coin pays four extra coins.'],
  ['slow-motion-chip', 'Slow-Motion Chip', 'Flight', 1890, 11, '#a4baff', 'clock', 'Slows time to 65% for 1.4 seconds when a hazard is directly ahead on your path. Triggers once per run outside vehicles.'],
  ['emergency-ejector', 'Emergency Ejector', 'Vehicle', 2400, 16, '#ffc792', 'eject', 'Checks the escape lane 0.2 seconds ahead and cancels vertical momentum each time a vehicle ejects you.'],
  ['flight-stabilizer', 'Flight Stabilizer', 'Flight', 2900, 16, '#80e9ff', 'level', 'Limits falling speed to 22.8 m/s while using the jetpack.'],
  ['energy-repulsor', 'Energy Repulsor', 'Protection', 3700, 21, '#bca7ff', 'rings', 'Deflects up to two fictional interceptors on contact per run, including while mounted.'],
  ['recovery-booster', 'Recovery Booster', 'Vehicle', 4650, 21, '#a8f6bc', 'plus', 'Adds 0.65 seconds of protection after each vehicle ejection.'],
  ['precision-collector', 'Precision Collector', 'Collection', 5400, 26, '#ffb883', 'target', 'Adds 0.75 m to your coin pickup radius, on foot or in a vehicle.'],
].map(([id, name, category, price, level, color, icon, description]) => Object.freeze({ id, name, category, price, level, color, icon, description })));

const gadgetMap = new Map(GADGETS.map(gadget => [gadget.id, gadget]));
export const findGadget = id => gadgetMap.get(id);

const exclusive = [
  ['coin-magnet', 'precision-collector'], ['reinforced-armor', 'nano-repair'],
  ['emergency-ejector', 'recovery-booster'],
];

export function compatibleGadgets(first, second) {
  return !first || !second || (first !== second && !exclusive.some(pair => pair.includes(first) && pair.includes(second)));
}

export function readGadgets(source) {
  const purchased = Array.isArray(source?.owned) ? new Set(source.owned) : new Set();
  const owned = GADGETS.filter(gadget => !gadget.price || purchased.has(gadget.id)).map(gadget => gadget.id);
  const slots = [null, null];
  if (Array.isArray(source?.equipped)) {
    for (let slot = 0; slot < slots.length; slot++) {
      const id = source.equipped[slot];
      if (owned.includes(id) && compatibleGadgets(slots[0], id)) slots[slot] = id;
    }
  }
  return { owned, equipped: slots };
}

export function coinPayout(run) {
  const caches = Number.isSafeInteger(run.cacheCoins) && run.cacheCoins >= 0 ? run.cacheCoins : 0;
  const coins = Number.isSafeInteger(run.coins) && run.coins >= 0 ? run.coins : 0;
  const multiplier = run.gadgets?.equipped.has('coin-multiplier')
    ? Math.min(rules.coinBonusLimit, Math.floor(coins / 4)) : 0;
  return { caches, multiplier, bonus: caches + multiplier };
}
