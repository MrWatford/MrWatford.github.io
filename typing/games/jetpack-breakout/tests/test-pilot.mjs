import { CEILING } from '../src/course.js';
import { CRYO_HALF_WIDTH, DOOR_HALF_WIDTH, DRONE_HALF, STEAM_HALF_WIDTH, gravityFieldAt, gravityMultiplier } from '../src/hazards.js';
import { STEP, stepRun } from '../src/run.js';
import { AERO_ARMOR, ALIEN_PROTOTYPE, MECHA_DRAGON, TITAN, VELOCITY } from '../src/vehicles.js';

export const AERO_APPROACH_SWITCHES = [1030, 1135, 1233, 1544, 1961, 2069, 2433];
export const POD_APPROACH_SWITCHES = [1030, 1135, 1233, 1544, 1961, 2069, 2652, 3014];

export function approachAeroArmor(distance) {
  return AERO_APPROACH_SWITCHES.findIndex(switchAt => distance < switchAt) % 2 === 0;
}

export function approachWreckingPod(distance) {
  return distance >= POD_APPROACH_SWITCHES.at(-1) || POD_APPROACH_SWITCHES.findIndex(switchAt => distance < switchAt) % 2 === 0;
}

export function followClearance(run) {
  const profile = run.vehicle?.profile;
  const tailReach = profile === MECHA_DRAGON ? 2.2 : profile === ALIEN_PROTOTYPE ? 1.53 : profile === VELOCITY ? 1.1 : 0.75;
  const gate = run.gates.find(item => {
    const width = item.door ? DOOR_HALF_WIDTH : item.cryo ? CRYO_HALF_WIDTH
      : item.drone ? DRONE_HALF : item.steam ? STEAM_HALF_WIDTH : item.half ?? 0;
    return item.x > run.x - tailReach - width;
  });
  if (!gate) throw new Error('Next obstacle is missing at ' + run.distance + ' m');
  const target = profile ? profile.lane(gate, CEILING) : gate.coins.at(-1).y - 0.77;
  const gravity = gravityMultiplier(gravityFieldAt(run.gates, run.x), run.x);

  if (profile === AERO_ARMOR || profile === MECHA_DRAGON || profile?.toggle) {
    const brake = { y: run.y, vy: run.vy, grounded: run.grounded, vehicle: { ...run.vehicle } };
    const rising = brake.vy >= 0;
    if (profile.toggle) brake.vehicle.direction = rising ? -1 : 1;
    for (let tick = 0; tick < 120; tick++) {
      profile.advance(brake, !rising, STEP, gravity, CEILING);
      if (rising ? brake.vy <= 0 : brake.vy >= 0) break;
    }
    const threshold = profile.toggle ? target + run.vehicle.direction * 0.18 : target;
    return brake.y < threshold;
  }

  const down = (profile === VELOCITY ? 17.4 : profile === TITAN ? 24.6 : 19.8) * gravity;
  const up = (profile === VELOCITY ? 54 : profile === TITAN ? 42.5 : 41.8) - down;
  const drag = profile === VELOCITY ? Math.abs(run.vy) * 0.52 : 0;
  const brakingDistance = run.vy >= 0 ? run.vy ** 2 / (2 * (down + drag)) : -(run.vy ** 2) / (2 * (up + drag));
  return run.y + brakingDistance < target;
}

export function stepClearance(run) {
  if (run.vehicle?.profile.jumpCue) {
    const cue = run.vehicle.profile.jumpCue(run);
    stepRun(run, false, undefined, STEP, Number(run.grounded && cue !== null && run.x >= cue));
    return;
  }
  const climb = followClearance(run);
  const toggle = run.vehicle?.profile.toggle && climb !== (run.vehicle.direction > 0);
  stepRun(run, climb, undefined, STEP, toggle ? 1 : 0);
}
