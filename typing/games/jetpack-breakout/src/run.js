import { gravityFieldAt, gravityMultiplier } from './hazards.js';
import { CEILING, FLOOR, PLAYER_TOP, METERS_PER_UNIT, courseSpeed, createCourse } from './course.js';
import { EJECTION_TIME, exitHeight, GRAVITY_SUIT, overlapsVehicle, ROBO_REX, TITAN, WRECKING_POD } from './vehicles.js';
import { compatibleGadgets, findGadget, GADGET_RULES as rules } from './gadgets.js';
import { PROTOTYPE_DURATION } from './discoveries.js';

export const STEP = 1 / 120;
const LOOKAHEAD = 54;
const COIN_REACH = 0.64;
const HAZARD_CLEARANCE = 8;
const CLOSE_CALL_MARGIN = 0.22;

export function createRun(seed, previousBest = 0, loadout = [], { discoveries = false, vehicles = true, caches = true } = {}) {
  const [first, second] = loadout.map(id => findGadget(id)?.id);
  const equipped = new Set([first, compatibleGadgets(first, second) ? second : null].filter(Boolean));
  const run = {
    seed, previousBest, x: 0, y: 0, previousX: 0, previousY: 0, vy: 0, time: 0,
    speed: courseSpeed(0), distance: 0, coins: 0, grounded: true, thrust: false,
    crash: null, gates: [], course: createCourse(seed, equipped, discoveries, { vehicles, caches }),
    discoveries: {}, discoveryCoins: 0, prototypeUntil: 0,
    gadgets: { equipped, uses: {}, slowRemaining: 0, guardUntil: 0 }, cacheCoins: 0,
    vehicle: null, wreck: null, recovery: null,
    vehicleStats: {}, obstacles: 0, closeCalls: 0,
  };
  fillCourse(run);
  return run;
}

function fillCourse(run) {
  while (run.course.nextX < run.x + LOOKAHEAD || (run.gates.at(-1)?.x ?? 0) < run.x + 4) {
    run.gates.push(run.course.next(run.vehicle?.profile));
  }
  while (run.gates[0]) {
    const gate = run.gates[0];
    if ((gate.crate?.x ?? gate.x) >= run.x - (gate.encounter ? 44 : 14)) break;
    run.gates.shift();
  }
}

export function advanceFlight(body, thrust, dt = STEP, gravity = 1, fallLimit = 9.3) {
  const acceleration = (thrust ? 22 : -19.8) + 19.8 * (1 - gravity);
  body.vy = Math.max(-fallLimit, Math.min(8.6, body.vy + acceleration * dt));
  body.y += body.vy * dt;
  if (body.y <= FLOOR) {
    body.y = FLOOR;
    body.vy = 0;
  }
  if (body.y >= CEILING - PLAYER_TOP) {
    body.y = CEILING - PLAYER_TOP;
    body.vy = Math.min(0, body.vy);
  }
  body.grounded = body.y === FLOOR;
}

function activate(run, id, events) {
  run.gadgets.uses[id] = (run.gadgets.uses[id] ?? 0) + 1;
  events?.('gadget', { id, x: run.x, y: run.y });
}

function collisionGadget(run, gate, headStart) {
  const { equipped, uses } = run.gadgets;
  if (headStart) return 'head-start';
  if (gate.interceptor && equipped.has('energy-repulsor') && (uses['energy-repulsor'] ?? 0) < rules.repulsorCharges) return 'energy-repulsor';
  if (!run.vehicle) return equipped.has('emergency-shield') && !uses['emergency-shield'] ? 'emergency-shield' : null;
  if (equipped.has('reinforced-armor') && !uses['reinforced-armor']) return 'reinforced-armor';
  const ride = (run.x - run.vehicle.startX) * METERS_PER_UNIT;
  return equipped.has('nano-repair') && !uses['nano-repair'] && ride >= rules.repairMeters ? 'nano-repair' : null;
}

function flightTime(run, dt, headStart, events) {
  const { equipped, uses } = run.gadgets;
  if (!equipped.has('slow-motion-chip')) return dt;
  if (!uses['slow-motion-chip'] && !headStart && !run.vehicle && !run.recovery && run.gates.some(gate => {
    const lead = gate.x - run.x;
    return lead >= 4 && lead <= 7 && !gate.gadgetCleared && overlapsVehicle(gate.x, run.y, gate, run.time);
  })) {
    run.gadgets.slowRemaining = rules.slowSeconds;
    activate(run, 'slow-motion-chip', events);
  }
  const slowed = Math.min(dt, run.gadgets.slowRemaining);
  run.gadgets.slowRemaining -= slowed;
  return dt - slowed * (1 - rules.slowRate);
}

export function stepRun(run, thrust, events, dt = STEP, presses = 0) {
  if (run.crash) return;
  const wasGrounded = run.grounded;
  const profile = run.vehicle?.profile;
  const previousSurface = run.vehicle?.surface;
  const { equipped } = run.gadgets;
  const headStart = equipped.has('head-start') && run.x * METERS_PER_UNIT < rules.headStartMeters;
  dt = flightTime(run, dt, headStart, events);
  run.thrust = thrust;
  run.previousX = run.x;
  run.previousY = run.y;
  run.time += dt;
  run.speed = courseSpeed(run.x) * (profile?.speedScale ?? 1) * (headStart ? rules.headStartSpeed : 1);
  run.x += run.speed * dt;
  fillCourse(run);
  const field = gravityFieldAt(run.gates, run.x);
  const gravity = gravityMultiplier(field, run.x);
  if (profile?.toggle && presses % 2 === 1) {
    run.vehicle.direction = -run.vehicle.direction;
    run.vehicle.flipTime = run.time;
    events?.('vehicle-reverse', run);
  }
  if (profile) profile.advance(run, thrust, dt, gravity, CEILING, presses);
  else advanceFlight(run, thrust, dt, gravity, run.prototypeUntil > run.time ? 6.2
    : equipped.has('flight-stabilizer') ? rules.fallingSpeed : undefined);
  run.distance = Math.floor(run.x * METERS_PER_UNIT);

  if (profile) {
    const stats = run.vehicleStats[profile.id];
    stats.distance += (run.x - run.previousX) * METERS_PER_UNIT;
    stats.longest = Math.max(stats.longest, (run.x - run.vehicle.startX) * METERS_PER_UNIT);
    if (run.vehicle.wingBeat) events?.('dragon-flap', run);
  }
  if (profile === TITAN || profile === ROBO_REX) {
    if (run.grounded && !wasGrounded) {
      if (profile === ROBO_REX) run.vehicle.landedAt = run.time;
      events?.(profile.id + '-land', run);
    }
    if (run.grounded && run.time >= run.vehicle.nextStep) {
      events?.(profile.id + '-step', run);
      run.vehicle.nextStep = run.time + (profile === ROBO_REX ? 0.28 : 0.22);
    }
    if (wasGrounded && !run.grounded) events?.(profile.id + '-jump', run);
  } else if (profile === WRECKING_POD) {
    if (run.grounded && !wasGrounded) {
      run.vehicle.landedAt = run.time;
      events?.('wrecking-pod-land', run);
    }
    if (wasGrounded && !run.grounded) events?.('wrecking-pod-jump', run);
  } else if (profile === GRAVITY_SUIT && run.vehicle.surface && run.vehicle.surface !== previousSurface) {
    events?.('suit-contact', run);
  } else if (!profile && run.grounded && !wasGrounded) {
    run.landedAt = run.time;
    events?.('land', run);
  }

  if (run.recovery && run.time >= run.recovery.until && run.x >= run.recovery.clearX) run.recovery = null;
  if (run.wreck && run.time - run.wreck.time >= EJECTION_TIME) run.wreck = null;
  for (const gate of run.gates) {
    const encounter = gate.encounter;
    if (encounter && run.previousX < encounter.start && run.x >= encounter.start) {
      const { discovery } = encounter;
      const record = run.discoveries[discovery.id] ??= { count: 0, file: false };
      record.count++;
      events?.('discovery', discovery);
    }
    if (run.recovery || gate.gadgetCleared) continue;
    const roll = run.vehicle?.roll ?? 0;
    if (overlapsVehicle(run.x, run.y, gate, run.time, profile, roll)) {
      gate.closeCall = false;
      const guardian = collisionGadget(run, gate, headStart);
      if (guardian) {
        gate.gadgetCleared = true;
        if (guardian === 'energy-repulsor') gate.deflected = true;
        run.gadgets.guardUntil = run.time + 0.46;
        activate(run, guardian, events);
        continue;
      }
      if (profile) {
        const inverted = profile === GRAVITY_SUIT && roll > 0.5;
        run.wreck = { x: run.x, y: run.y, time: run.time, profile, roll };
        run.vehicle = null;
        const ejector = equipped.has('emergency-ejector');
        const recoveryBoost = equipped.has('recovery-booster');
        run.recovery = { until: run.time + EJECTION_TIME + (recoveryBoost ? rules.recoveryExtra : 0), clearX: gate.x + 4 };
        run.y = run.previousY = exitHeight(run, CEILING, PLAYER_TOP, inverted, ejector ? rules.ejectLookahead : 0);
        run.vy = ejector ? 0 : inverted ? -2.4 : Math.max(-1.5, Math.min(3.3, run.vy + 2.4));
        run.grounded = run.y === FLOOR;
        events?.('vehicle-eject', run);
        if (ejector || recoveryBoost) activate(run, ejector ? 'emergency-ejector' : 'recovery-booster', events);
      } else {
        run.crash = gate;
        events?.('crash', run);
        return;
      }
    } else if (!run.daily && !headStart && gate.closeCall === undefined && Math.abs(run.x - gate.x) < HAZARD_CLEARANCE
        && overlapsVehicle(run.x, run.y, gate, run.time, profile, roll, CLOSE_CALL_MARGIN)) {
      gate.closeCall = true;
    }
  }
  for (const gate of run.gates) {
    const clearance = gate.x + HAZARD_CLEARANCE;
    if (run.previousX < clearance && run.x >= clearance) {
      run.obstacles++;
      if (gate.closeCall && !run.recovery) {
        run.closeCalls++;
        run.closeCallAt = run.time;
        events?.('close-call', run);
      }
    }
    const crate = gate.crate;
    if (crate && !run.vehicle && !run.recovery && !crate.collected
        && Math.hypot(run.x - crate.x, run.y + 0.77 - crate.y) <= 0.86) {
      crate.collected = true;
      const profile = crate.vehicle;
      run.vehicle = { profile, startX: run.x, startTime: run.time, nextStep: run.time + profile.entryTime };
      if (profile === WRECKING_POD) run.vy = Math.min(0, run.vy);
      if (profile.toggle) run.vehicle.direction = profile.startDirection ?? 1;
      const stats = run.vehicleStats[profile.id] ??= { rides: 0, distance: 0, longest: 0, coins: 0 };
      stats.rides++;
      run.y = run.previousY = Math.min(run.y, CEILING - profile.height);
      if (run.y === CEILING - profile.height) run.vy = Math.min(0, run.vy);
      events?.('vehicle-mount', run);
    }
    if (crate?.vehicle === TITAN && crate.collected && !crate.markerBroken && run.vehicle?.profile === TITAN
        && run.y < 0.48 && Math.abs(run.x - crate.x - 5.2) < 0.72) {
      crate.markerBroken = true;
      events?.('titan-break', { x: crate.x + 5.2, y: 0.48 });
    }
    const riding = run.vehicle?.profile;
    const center = riding?.coinCenter ?? 0.77;
    const reach = (riding?.coinReach ?? COIN_REACH) + (equipped.has('precision-collector') ? rules.precisionExtra : 0);
    const magnet = equipped.has('coin-magnet');
    for (const coin of gate.coins) {
      if (coin.collected) continue;
      const dx = run.x - coin.x;
      const dy = run.y + center - coin.y;
      let range = dx * dx + dy * dy;
      if (magnet && range > reach ** 2 && range <= rules.magnetReach ** 2) {
        const fraction = Math.min(1, dt * 12);
        coin.x += dx * fraction;
        coin.y += dy * fraction;
        range *= (1 - fraction) ** 2;
      }
      if (range > reach ** 2) continue;
      coin.collected = true;
      run.coins++;
      if (coin.cache) run.cacheCoins += rules.cacheValue;
      if (coin.discoveryBonus) run.discoveryCoins += coin.discoveryBonus;
      if (coin.research && run.discoveries[coin.research]) {
        run.discoveries[coin.research].file = true;
        if (coin.research === 'ultimate-prototype') run.prototypeUntil = run.time + PROTOTYPE_DURATION;
        events?.('research-file', coin);
      }
      if (riding) run.vehicleStats[riding.id].coins++;
      if (!coin.research) events?.(coin.cache ? 'cache' : 'coin', coin);
    }
  }
}

export function createClock(step = STEP) {
  let accumulator = 0;
  return {
    reset() { accumulator = 0; },
    advance(elapsed, tick) {
      accumulator += Math.min(0.1, Math.max(0, elapsed));
      while (accumulator + 1e-10 >= step) {
        accumulator -= step;
        if (tick() === false) {
          accumulator = 0;
          return 1;
        }
      }
      return Math.max(0, accumulator / step);
    },
  };
}
