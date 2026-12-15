import { overlapsGate } from './hazards.js';

export const TITAN = Object.freeze({
  id: 'titan', name: 'Titan Mech', label: 'TITAN', height: 2.10,
  description: 'Heavy industrial exoskeleton. Hold to boost off the floor and climb. Release to drop.',
  control: 'Hold to boost', release: 'Release to drop',
  collider: { radius: 0.47, centers: [0.43, 1.06, 1.59] },
  entryTime: 0.34, spacing: 0.25, speedScale: 1, coinCenter: 1.06, coinReach: 0.91,
  advance: advanceTitan, lane: titanLane,
});

export const VELOCITY = Object.freeze({
  id: 'velocity', name: 'Velocity Bike', label: 'VELOCITY', height: 1.42,
  description: 'Rocket-powered hoverbike. Hold to climb quickly. Release to bank down into a glide.',
  control: 'Hold to climb', release: 'Release to glide',
  capsules: [
    { x: -0.55, radius: 0.34, centers: [0.42, 0.72] },
    { x: 0, radius: 0.40, centers: [0.42, 0.78, 1.00] },
    { x: 0.59, radius: 0.31, centers: [0.45, 0.65] },
  ],
  entryTime: 0.28, spacing: 0.13, speedScale: 1.18, coinCenter: 0.79, coinReach: 0.89,
  advance: advanceVelocity, lane: velocityLane,
});

export const DRAGON_FLAP_PERIOD = 0.44;
export const DRAGON_POWER_STROKE = 0.15;

export const MECHA_DRAGON = Object.freeze({
  id: 'dragon', name: 'Mecha Dragon', label: 'MECHA DRAGON', height: 1.88,
  description: 'Hold for repeated wingbeats. Release to spread its wings and glide down.',
  control: 'Hold to flap', release: 'Release to glide',
  capsules: [
    { x: -1.55, radius: 0.29, centers: [0.41, 0.66] },
    { x: -0.81, radius: 0.41, centers: [0.48, 0.83] },
    { x: 0, radius: 0.43, centers: [0.49, 0.93, 1.39] },
    { x: 0.76, radius: 0.38, centers: [0.72, 1.23] },
    { x: 1.26, radius: 0.28, centers: [0.91, 1.23] },
  ],
  entryTime: 0.41, spacing: 0.48, speedScale: 1.06, coinCenter: 0.97, coinReach: 0.94,
  advance: advanceDragon, lane: dragonLane,
});

export const ALIEN_PROTOTYPE = Object.freeze({
  id: 'alien', name: 'Alien Prototype', label: 'ALIEN PROTOTYPE', height: 1.52,
  description: 'The saucer starts by rising. Press once to reverse direction, then press again to switch back.',
  control: 'Press to reverse', toggle: true,
  capsules: [
    { x: -0.98, radius: 0.27, centers: [0.49, 0.63] },
    { x: -0.51, radius: 0.32, centers: [0.38, 0.66, 0.89] },
    { x: 0, radius: 0.40, centers: [0.44, 0.78, 1.10] },
    { x: 0.51, radius: 0.32, centers: [0.38, 0.66, 0.89] },
    { x: 0.98, radius: 0.27, centers: [0.49, 0.63] },
  ],
  entryTime: 0.48, spacing: 0.49, speedScale: 1, coinCenter: 0.77, coinReach: 0.96,
  advance: advanceAlien, lane: alienLane,
});

export const GRAVITY_SUIT = Object.freeze({
  id: 'gravity-suit', name: 'Gravity Suit', label: 'GRAVITY SUIT', height: 1.70,
  description: 'Press to flip gravity. Run along the ceiling, then press again to return to the floor.',
  control: 'Press to flip gravity', toggle: true, startDirection: -1,
  entryTime: 0.32, spacing: 0.60, speedScale: 1, coinCenter: 0.85, coinReach: 0.91,
  advance: advanceGravitySuit, lane: suitLane,
});

const suitColliders = [
  { fromCenter: -0.53, radius: 0.30, centers: [0] },
  { fromCenter: -0.05, radius: 0.34, centers: [0] },
  { fromCenter: 0.47, radius: 0.34, centers: [0] },
];

const REX_JUMP_SPEED = 15.6;
const REX_GRAVITY = 25;

export const ROBO_REX = Object.freeze({
  id: 'robo-rex', name: 'Robo-Rex', label: 'ROBO-REX', height: 2.24,
  description: 'Runs automatically. Press at the cyan floor marker to jump, then land before jumping again.',
  control: 'Press to jump',
  capsules: [
    { x: -1.40, radius: 0.28, centers: [0.81, 1.03] },
    { x: -0.71, radius: 0.41, centers: [0.51, 0.90, 1.23] },
    { x: 0, radius: 0.44, centers: [0.46, 0.94, 1.37, 1.69] },
    { x: 0.78, radius: 0.36, centers: [1.30, 1.70] },
    { x: 1.22, radius: 0.27, centers: [1.43, 1.68] },
  ],
  entryTime: 0.39, spacing: 0.62, speedScale: 1, coinCenter: 1.31, coinReach: 1.11,
  advance: advanceRex, lane: rexLane, jumpCue: nextRexJump,
});

export const AERO_ARMOR = Object.freeze({
  id: 'aero-armor', name: 'Aero Armor', label: 'AERO ARMOR', height: 1.94,
  description: 'A precision flight suit with boot and wrist thrusters. Hold to climb. Release for a controlled descent.',
  control: 'Hold to climb', release: 'Release to descend',
  collider: { radius: 0.40, centers: [0.41, 0.92, 1.52] },
  entryTime: 0.44, spacing: 0.20, speedScale: 1.04, coinCenter: 0.98, coinReach: 0.92,
  advance: advanceAeroArmor, lane: aeroLane,
});

const POD_LAUNCH_SPEED = 14.6;
const POD_GRAVITY = 24.5;
const POD_BUFFER = 0.14;

export const WRECKING_POD = Object.freeze({
  id: 'wrecking-pod', name: 'Wrecking Pod', label: 'WRECKING POD', height: 1.58,
  description: 'A rolling armored capsule with a stabilized glass cockpit. Press to bounce. A tap just before landing queues the next bounce.',
  control: 'Press to bounce', release: 'Tap before landing to queue a bounce',
  collider: { radius: 0.76, centers: [0.79] },
  entryTime: 0.35, spacing: 0.35, speedScale: 1.09, coinCenter: 0.79, coinReach: 1.04,
  advance: advanceWreckingPod, lane: podLane, jumpCue: nextPodBounce,
});

export const VEHICLES = [TITAN, VELOCITY, MECHA_DRAGON, ALIEN_PROTOTYPE, GRAVITY_SUIT, ROBO_REX, AERO_ARMOR, WRECKING_POD];
export const EJECTION_TIME = 0.65;

export function advanceTitan(body, thrust, dt, gravity, ceiling) {
  if (thrust && body.grounded) body.vy = 3.4;
  const acceleration = (thrust ? 42.5 : 0) - 24.6 * gravity;
  body.vy = Math.max(-11, Math.min(7.3, body.vy + acceleration * dt));
  body.y = Math.max(0, Math.min(ceiling - TITAN.height, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === ceiling - TITAN.height) body.vy = Math.min(0, body.vy);
}

export function titanLane(gate, ceiling) {
  if (gate.door) return (gate.bottom + gate.top - TITAN.height) / 2;
  if (gate.press) return gate.inverted ? ceiling - TITAN.height : 0.04;
  if (gate.laser) return gate.heights[0] < 3 ? 2.47 : 0.08;
  if (gate.steam) return 3.85;
  if (gate.surge) return 1.76;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? 3.56 : 0.08;
  if (gate.spin || gate.drone || gate.cryo) return 0.08;
  if (gate.y < 2) return 3.48;
  return gate.y > 5 ? 1.74 : 0.08;
}

export function advanceVelocity(body, thrust, dt, gravity, ceiling) {
  const acceleration = (thrust ? 54 : 0) - 17.4 * gravity - body.vy * 1.04;
  body.vy = Math.max(-8.75, Math.min(10.8, body.vy + acceleration * dt));
  const top = ceiling - VELOCITY.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function velocityLane(gate, ceiling) {
  if (gate.door) return (gate.bottom + gate.top - VELOCITY.height) / 2;
  if (gate.drone || (gate.press && gate.inverted)) return ceiling - VELOCITY.height - 0.04;
  if (gate.press || gate.spin || gate.cryo) return 0.10;
  if (gate.laser) return gate.heights[0] < 3 ? 2.80 : 0.17;
  if (gate.steam) return 3.65;
  if (gate.surge) return 1.61;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? 3.23 : 0.21;
  if (gate.y < 2) return 3.30;
  return gate.y > 5 ? 1.65 : 0.14;
}

function advanceDragon(body, thrust, dt, gravity, ceiling) {
  const wings = body.vehicle;
  const phase = wings.wingPhase ?? 0;
  wings.wingBeat = thrust && phase === 0;
  const lift = thrust ? (phase < DRAGON_POWER_STROKE ? 62 : 17) : 0;
  const gravityPull = (thrust ? 16.8 : 9.8) * gravity;
  const speed = body.vy + (lift - gravityPull - body.vy * 0.72) * dt;
  body.vy = Math.max(-7, Math.min(8.25, speed));
  const elapsed = phase + dt;
  wings.wingPhase = (thrust || phase > 0) && elapsed < DRAGON_FLAP_PERIOD ? elapsed : 0;
  const activity = wings.wingActivity ?? 0;
  wings.wingActivity = activity + ((thrust ? 1 : 0) - activity) * Math.min(1, dt * 10);
  const top = ceiling - MECHA_DRAGON.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function dragonLane(gate, ceiling) {
  if (gate.door) return (gate.bottom + gate.top - MECHA_DRAGON.height) / 2;
  if (gate.press) return gate.inverted ? ceiling - MECHA_DRAGON.height - 0.035 : 0.08;
  if (gate.laser) return gate.heights[0] < 3 ? 2.77 : 0.12;
  if (gate.steam) return 3.57;
  if (gate.surge) return 1.57;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? 3.55 : 0.09;
  if (gate.spin || gate.drone || gate.cryo) return 0.10;
  if (gate.y < 2) return 3.39;
  return gate.y > 5 ? 1.65 : 0.10;
}

function advanceAlien(body, thrust, dt, gravity, ceiling) {
  const targetSpeed = (body.vehicle.direction > 0 ? 5.65 : -5.50) - (gravity - 1) * 1.15;
  body.vy += (targetSpeed - body.vy) * (1 - Math.exp(-10.6 * dt));
  const top = ceiling - ALIEN_PROTOTYPE.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function alienLane(gate, ceiling) {
  if (gate.door) return (gate.bottom + gate.top - ALIEN_PROTOTYPE.height) / 2;
  if (gate.press) return gate.inverted ? ceiling - ALIEN_PROTOTYPE.height - 0.06 : 0.10;
  if (gate.laser) return gate.heights[0] < 3 ? 2.92 : 0.14;
  if (gate.steam) return 3.69;
  if (gate.surge) return 1.60;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? 3.32 : 0.12;
  if (gate.spin || gate.drone || gate.cryo) return 0.12;
  if (gate.y < 2) return 3.26;
  return gate.y > 5 ? 1.57 : 0.13;
}

function advanceGravitySuit(body, thrust, dt, gravity, ceiling) {
  const suit = body.vehicle;
  const up = suit.direction > 0;
  const roll = suit.roll ?? 0;
  suit.previousRoll = roll;
  suit.roll = Math.max(0, Math.min(1, roll + suit.direction * dt * 3.7));
  const speed = body.vy + suit.direction * 25.8 * gravity * dt;
  body.vy = Math.max(-10.7, Math.min(10.7, speed));
  const top = ceiling - GRAVITY_SUIT.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  suit.surface = up && body.y === top ? 'ceiling' : !up && body.grounded ? 'floor' : null;
  if (body.y === 0) body.vy = Math.max(0, body.vy);
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function suitLane(gate, ceiling) {
  const roof = ceiling - GRAVITY_SUIT.height;
  if (gate.door) {
    if (!gate.bottom) return 0;
    if (gate.top === ceiling) return roof;
    return (gate.bottom + gate.top - GRAVITY_SUIT.height) / 2;
  }
  if (gate.press) return gate.inverted ? roof : 0;
  if (gate.laser) return gate.heights.length > 1 ? 2.93 : gate.heights[0] < 3 ? roof : 0;
  if (gate.steam || gate.surge) return roof;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? roof : 0;
  if (gate.spin || gate.drone || gate.cryo) return 0;
  return gate.y < 2 ? roof : 0;
}

function advanceRex(body, thrust, dt, gravity, ceiling, presses) {
  if (body.grounded && presses > 0) body.vy = REX_JUMP_SPEED;
  body.vy = Math.max(-15.2, body.vy - REX_GRAVITY * gravity * dt);
  const top = ceiling - ROBO_REX.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function rexLane(gate) {
  if (gate.door || gate.press || gate.cryo || gate.spin || gate.drone) return 0;
  if (gate.laser) return gate.heights[0] < 3 ? 4.7 : 0;
  if (gate.steam || gate.surge) return 4.7;
  if (gate.anomaly || gate.interceptor) return gate.y < 4 ? 4.5 : 0;
  return gate.y < 2 ? 4.7 : 0;
}

function advanceAeroArmor(body, thrust, dt, gravity, ceiling) {
  const targetSpeed = (thrust ? 8.8 : -7.9) - (gravity - 1) * 2.7;
  body.vy += (targetSpeed - body.vy) * (1 - Math.exp(-8.8 * dt));
  const top = ceiling - AERO_ARMOR.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = Math.max(0, body.vy);
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function aeroLane(gate, ceiling) {
  if (gate.door) return (gate.bottom + gate.top - AERO_ARMOR.height) / 2;
  if (gate.press) return gate.inverted ? ceiling - AERO_ARMOR.height - 0.04 : 0.08;
  return titanLane(gate, ceiling);
}

function podGravity(gravity) {
  return POD_GRAVITY * (1 + (gravity - 1) * 0.65);
}

function advanceWreckingPod(body, thrust, dt, gravity, ceiling, presses) {
  const pod = body.vehicle;
  pod.bounceBuffer = presses > 0 ? POD_BUFFER : Math.max(0, (pod.bounceBuffer ?? 0) - dt);
  if (body.grounded && pod.bounceBuffer > 0) {
    body.vy = POD_LAUNCH_SPEED;
    pod.bounceBuffer = 0;
  }
  body.vy = Math.max(-15.1, body.vy - podGravity(gravity) * dt);
  const top = ceiling - WRECKING_POD.height;
  body.y = Math.max(0, Math.min(top, body.y + body.vy * dt));
  body.grounded = body.y === 0;
  if (body.grounded) body.vy = 0;
  if (body.y === top) body.vy = Math.min(0, body.vy);
}

function podLane(gate) {
  if (gate.laser) return gate.heights.length === 1 && gate.heights[0] < 2.7 ? 4.2 : 0;
  return rexLane(gate) ? 4.2 : 0;
}

function podBounceGravity(gate) {
  return podGravity(gate.gravity ?? 1);
}

export function podBounceHeight(gate, offset, speed) {
  const gravity = podBounceGravity(gate);
  const airTime = Math.max(0, POD_LAUNCH_SPEED / gravity + offset / speed);
  return Math.max(0, airTime * (POD_LAUNCH_SPEED - gravity * airTime / 2));
}

function nextPodBounce(run) {
  const gate = run.gates.find(item => item.x > run.x + 2.1);
  if (!gate || !podLane(gate)) return null;
  return gate.x - run.speed * POD_LAUNCH_SPEED / podBounceGravity(gate);
}

function rexJumpGravity(gate) {
  return REX_GRAVITY * (gate.anomaly ? 1 + (gate.gravity - 1) * 0.82 : 1);
}

export function rexJumpPoint(gate, speed) {
  return gate.x - speed * REX_JUMP_SPEED / rexJumpGravity(gate);
}

export function rexJumpHeight(gate, offset, speed) {
  const gravity = rexJumpGravity(gate);
  const airTime = Math.max(0, REX_JUMP_SPEED / gravity + offset / speed);
  return Math.max(0, airTime * (REX_JUMP_SPEED - gravity * airTime / 2));
}

export function nextRexJump(run) {
  const gate = run.gates.find(item => item.x > run.x + 2.1);
  if (!gate || rexLane(gate) === 0) return null;
  return rexJumpPoint(gate, run.speed);
}

export function suitAngle(roll) {
  return Math.PI * roll * roll * (3 - 2 * roll);
}

export function overlapsVehicle(x, y, gate, time, vehicle, roll = 0, margin = 0) {
  if (vehicle === GRAVITY_SUIT) {
    const angle = suitAngle(roll);
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const center = y + GRAVITY_SUIT.height / 2;
    return suitColliders.some(disc => overlapsGate(x - disc.fromCenter * sin, center + disc.fromCenter * cos, gate, time, disc, margin));
  }
  if (vehicle?.capsules) {
    return vehicle.capsules.some(capsule => overlapsGate(x + capsule.x, y, gate, time, capsule, margin));
  }
  return overlapsGate(x, y, gate, time, vehicle?.collider, margin);
}

export function exitHeight(run, ceiling, playerHeight, inverted = false, lookahead = 0) {
  const max = ceiling - playerHeight;
  const preferred = Math.max(0, Math.min(max, run.y + (inverted ? -0.55 : 0.55)));
  const safeNow = height => !run.gates.some(gate => overlapsGate(run.x, height, gate, run.time));
  const safe = height => safeNow(height) && (!lookahead || !run.gates.some(gate =>
    overlapsGate(run.x + run.speed * lookahead, height, gate, run.time + lookahead)));
  if (safe(preferred)) return preferred;
  let nearest = preferred;
  let distance = Infinity;
  for (let height = 0; height <= max; height += 0.25) {
    const offset = Math.abs(preferred - height);
    if (offset < distance && safe(height)) {
      nearest = height;
      distance = offset;
    }
  }
  return distance === Infinity && lookahead ? exitHeight(run, ceiling, playerHeight, inverted) : nearest;
}
