import { AEROSPACE_HANGAR, BIOLOGICAL_RESEARCH, CLASSIFIED_TECHNOLOGY, CRYOGENIC_LAB, DEFENSE_DIVISION, FIRST_LAP_END, MAXIMUM_SECURITY,
  REACTOR_CORE, ROBOTICS, TRANSIT_NETWORK, createSectorRoute } from './sectors.js';
import { CRYO_PERIOD, DOOR_PERIOD, HEAVY_GRAVITY, LASER_PERIOD, LIGHT_GRAVITY, PRESS_PERIOD, STEAM_PERIOD, SURGE_PERIOD } from './hazards.js';
import { seededRandom } from './random.js';
import { AERO_ARMOR, ALIEN_PROTOTYPE, GRAVITY_SUIT, MECHA_DRAGON, podBounceHeight, rexJumpHeight, ROBO_REX, TITAN, VELOCITY, WRECKING_POD } from './vehicles.js';
import { GADGET_RULES } from './gadgets.js';
import { encounterFor } from './discoveries.js';

export const FLOOR = 0;
export const CEILING = 8.4;
export const PLAYER_TOP = 1.55;
export const METERS_PER_UNIT = 3;
export const MAX_SPEED = 20;

export function courseSpeed(x) {
  return Math.min(MAX_SPEED, 8.8 + Math.log1p(x / 85) * 3.2);
}

const patterns = [
  { y: 1.28, half: 1.13, route: 3.85 },
  { y: 3.77, half: 1.16, route: 0.84 },
  { y: 6.63, half: 1.18, route: 3.72 },
];
const doorGaps = [
  { bottom: 0, top: 3.18, route: 0.89 },
  { bottom: 5.22, top: CEILING, route: 7.12 },
  { bottom: 2.61, top: 5.79, route: 4.19 },
];
const laserPatterns = [
  { heights: [1.04], route: 3.03 },
  { heights: [6.10], sweep: 0.78, route: 0.91 },
  { heights: [1.95, 6.54], route: 4.25 },
];
const approachFormations = [
  [[-9, 0], [-7.3, 0], [-5.6, 0], [-3.9, 0], [-2.2, 0]],
  [[-8, 2], [-8, 1.35], [-8, 0.7], [-5.3, 0.35], [-2.7, 0]],
  [[-11, 1.3], [-9.2, 0.2], [-7.4, 1.1], [-5.5, 0.2], [-3.4, 0.7]],
  [[-12.2, 0.70], [-10.4, 1.4], [-10.4, 0], [-8.6, 0.7], [-4.5, 0.35]],
];
const titanCrate = { vehicle: TITAN, y: 2.72 };
const bikeCrate = { vehicle: VELOCITY, y: 3.22 };
const dragonCrate = { vehicle: MECHA_DRAGON, y: 3.11 };
const alienCrate = { vehicle: ALIEN_PROTOTYPE, y: 3.02 };
const suitCrate = { vehicle: GRAVITY_SUIT, y: 2.79 };
const rexCrate = { vehicle: ROBO_REX, y: 2.76 };
const aeroCrate = { vehicle: AERO_ARMOR, y: 3.82 };
const podCrate = { vehicle: WRECKING_POD, y: 2.23 };
const openingCrates = new Map([[4, bikeCrate], [8, dragonCrate], [10, alienCrate], [12, suitCrate], [16, rexCrate]]);
const repeatCrates = new Map([[1, titanCrate], [4, podCrate], [8, suitCrate], [13, bikeCrate], [16, rexCrate], [20, dragonCrate], [23, alienCrate], [24, aeroCrate]]);
const spareCrates = [titanCrate, bikeCrate, dragonCrate, alienCrate, suitCrate];

export function createCourse(seed, gadgets = new Set(), discoveries = false, { vehicles = true, caches = true } = {}) {
  const random = seededRandom(seed);
  const sectorRoute = createSectorRoute(seed);
  const cacheInterval = caches ? (gadgets.has('treasure-scanner') ? GADGET_RULES.scannerInterval : GADGET_RULES.cacheInterval) : 0;
  const lucky = gadgets.has('lucky-driver');
  const scrambled = gadgets.has('missile-scrambler');
  let index = 0;
  let lastSector;
  let sectorGate = 0;
  let doorIndex = 0;
  let laserIndex = 0;
  let pressIndex = 0;
  let interceptorIndex = 0;
  let anomalyIndex = 0;
  let formationIndex = 0;
  let nextX = 23;

  return {
    sectorRoute,
    get nextX() { return nextX; },
    next(vehicle) {
      const current = index++;
      const x = nextX;
      const sector = sectorRoute.sectorAt(x);
      if (sector !== lastSector) sectorGate = 0;
      lastSector = sector;
      const turn = sectorGate++;
      const groundVehicle = vehicle === ROBO_REX || vehicle === WRECKING_POD;
      const pattern = patterns[current === 0 ? 0 : Math.floor(random() * patterns.length)];
      // The first robotics gate demonstrates a full sweep with a permanent floor lane.
      const rotating = sector === ROBOTICS && turn % 3 === 0;
      const patrolling = sector === ROBOTICS && turn % 3 === 1;
      const venting = sector === BIOLOGICAL_RESEARCH && turn % 2 === 0;
      const chilling = sector === CRYOGENIC_LAB && turn % 2 === 0;
      const surging = sector === REACTOR_CORE && turn % 2 === 0;
      const locking = sector === MAXIMUM_SECURITY && turn % 2 === 0;
      const beaming = sector === AEROSPACE_HANGAR && turn % 2 === 0;
      const pressing = sector === TRANSIT_NETWORK && turn % 2 === 0;
      const intercepting = sector === DEFENSE_DIVISION && turn % 2 === 0;
      const distorting = sector === CLASSIFIED_TECHNOLOGY && turn % 2 === 0;
      let hazard = pattern;
      if (rotating) {
        hazard = {
          y: 4.25, half: 1.45, route: turn % 2 === 0 ? 0.85 : 7.22,
          angle: random() * Math.PI * 2, spin: random() < 0.5 ? -1.18 : 1.18,
        };
      }
      if (patrolling) {
        hazard = {
          y: 4.63, drone: true, phase: random() * Math.PI * 2, route: turn % 2 === 0 ? 7.2 : 0.85,
        };
      }
      if (venting) {
        hazard = { y: 0, steam: true, phase: random() * STEAM_PERIOD, route: 4.3 };
      }
      if (chilling) {
        hazard = { y: CEILING, cryo: true, phase: random() * CRYO_PERIOD, route: 0.94 };
      }
      if (surging) {
        hazard = { y: 0, half: 2.3 + random() * 0.72, surge: true, phase: random() * SURGE_PERIOD, route: 2.58 };
      }
      if (locking) {
        const gap = doorGaps[doorIndex++ % doorGaps.length];
        hazard = { ...(groundVehicle ? doorGaps[0] : gap), door: true, ceiling: CEILING, phase: random() * DOOR_PERIOD };
      }
      if (beaming) {
        const nextLaser = laserPatterns[laserIndex++ % laserPatterns.length];
        const laser = groundVehicle && nextLaser.heights.length > 1 ? laserPatterns[0] : nextLaser;
        hazard = { ...laser, heights: [...laser.heights], half: 2.84, laser: true, phase: random() * LASER_PERIOD };
      }
      if (pressing) {
        const inverted = pressIndex++ % 2 === 1 && !groundVehicle;
        hazard = { press: true, inverted, ceiling: CEILING, half: 1.18, phase: random() * PRESS_PERIOD, route: inverted ? 7.17 : 0.92 };
      }
      if (intercepting) {
        const upper = interceptorIndex++ % 2 === 1;
        hazard = {
          interceptor: true, y: upper ? 6.99 : 1.31, phase: random() * Math.PI * 2,
          route: upper ? 1.04 : 3.44,
        };
        if (scrambled) hazard.weave = GADGET_RULES.scrambleWeave;
      }
      if (distorting) {
        const heavy = anomalyIndex++ % 2 === 1;
        hazard = { anomaly: true, gravity: heavy ? HEAVY_GRAVITY : LIGHT_GRAVITY, y: heavy ? 1.14 : 7.25,
          route: heavy ? 3.49 : 0.92 };
      }
      // Leave enough time for a full vertical crossing after the preceding gate.
      nextX += courseSpeed(x + MAX_SPEED * 3) * (vehicle?.speedScale ?? 1)
        * (2.08 + random() * 0.38 + (vehicle?.spacing ?? 0));
      const { route, ...shape } = hazard;
      const gate = { x, ...shape };
      if (discoveries) {
        const encounter = encounterFor(seed, current + 1, x);
        if (encounter) gate.encounter = encounter;
      }
      const extra = lucky && current % GADGET_RULES.luckyInterval === 5
        ? spareCrates[((seed + Math.floor(current / GADGET_RULES.luckyInterval)) >>> 0) % spareCrates.length] : undefined;
      const crate = openingCrates.get(current) ?? repeatCrates.get(current % 25) ?? extra;
      if (vehicles && crate) {
        const nextSector = sectorRoute.sectorAt(nextX);
        const nextTurn = nextSector === sector ? turn + 1 : 0;
        // Mount the pod early in the gap so only the first unadapted gate can be streamed ahead of it.
        const podPickup = crate.vehicle === WRECKING_POD;
        const blockedPod = podPickup && nextTurn % 2 === 0 && ((nextSector === MAXIMUM_SECURITY && doorIndex % doorGaps.length !== 0)
          || (nextSector === TRANSIT_NETWORK && pressIndex % 2 !== 0));
        const blockedRex = crate.vehicle === ROBO_REX && [MAXIMUM_SECURITY, AEROSPACE_HANGAR, TRANSIT_NETWORK].includes(nextSector);
        if (!blockedRex && !blockedPod) {
          const crateX = x + (nextX - x) * (podPickup ? 0.37 : 0.47);
          gate.crate = { ...crate, x: crateX, collected: false, markerBroken: false };
        }
      }
      if (groundVehicle) {
        const jumps = vehicle.lane(gate) > 0;
        const bounceHeight = vehicle === ROBO_REX ? rexJumpHeight : podBounceHeight;
        const speed = courseSpeed(x) * vehicle.speedScale;
        const coins = Array.from({ length: 6 }, (_, index) => {
          const offset = -7.5 + index * 2.5;
          const altitude = jumps ? bounceHeight(gate, offset, speed) : 0;
          return { x: x + offset, y: vehicle.coinCenter + altitude, collected: false };
        });
        return finishGate(gate, coins, current + 1, cacheInterval);
      }
      if (vehicle === AERO_ARMOR) {
        const height = vehicle.lane(gate, CEILING) + vehicle.coinCenter;
        const coins = Array.from({ length: 6 }, (_, index) => ({ x: x - 8.8 + 1.72 * index, y: height, collected: false }));
        return finishGate(gate, coins, current + 1, cacheInterval);
      }
      if (x >= FIRST_LAP_END && hazard === pattern) {
        const formation = approachFormations[((seed + formationIndex++) >>> 0) % approachFormations.length];
        const direction = route < 3.5 ? 1 : -1;
        const coins = formation.map(([offset, height]) => ({ x: x + offset, y: route + height * direction, collected: false }));
        coins.push({ x: x - 0.55, y: route, collected: false });
        return finishGate(gate, coins, current + 1, cacheInterval);
      }
      const coins = Array.from({ length: 6 }, (_, coin) => {
        if (locking) return { x: x - 8.4 + coin * 1.89, y: route, collected: false };
        if (beaming) return { x: x - 8.6 + coin * 2.44, y: route, collected: false };
        if (pressing) return { x: x - 8.6 + coin * 2.10, y: route, collected: false };
        if (intercepting) return { x: x - 9.6 + coin * 2.20, y: route, collected: false };
        if (distorting) {
          const bend = Math.sin(Math.PI * coin / 5) * 0.42;
          return { x: x - 9.8 + coin * 2.42, y: route + bend, collected: false };
        }
        const arc = Math.sin(Math.PI * coin / 5) * (current % 2 ? 0.55 : 0.85);
        if (surging) {
          const distance = (shape.half + 0.74) * 2 + 4.6;
          return {
            x: x - shape.half - 5.34 + (coin / 5) * distance,
            y: route + Math.sin(Math.PI * coin / 5) * 0.72,
            collected: false,
          };
        }
        const coinY = venting || chilling ? route + arc * 0.50 : Math.max(0.65, route - arc);
        return {
          x: x - 7.4 + coin * 1.37,
          y: rotating || patrolling ? route : coinY,
          collected: false,
        };
      });
      return finishGate(gate, coins, current + 1, cacheInterval);
    },
  };
}

function finishGate(gate, coins, ordinal, interval) {
  if (interval && ordinal % interval === 0) coins.at(-1).cache = true;
  if (gate.encounter) {
    const file = coins.at(-2);
    file.research = gate.encounter.discovery.id;
    const bonus = { 'golden-vault': 2, rift: 1 }[file.research];
    if (bonus) {
      for (const coin of coins) if (coin !== file) coin.discoveryBonus = bonus;
    }
    if (file.research === 'golden-vault') {
      const lead = coins[0];
      for (let index = 1; index <= 4; index++) {
        coins.unshift({ x: lead.x - index * 0.62, y: lead.y + 0.17 * Math.sin(index), discoveryBonus: 2, collected: false });
      }
    }
  }
  return { ...gate, coins };
}
