import { advanceFlight, STEP } from './run.js';

export const ESCAPE_DURATION = 12;
export const ESCAPE_SPEED = 8.4;
export const ESCAPE_RING_COUNT = 9;
export const EMERGENCY_PACK = Object.freeze({ id: 'emergency-thruster', shape: 'twin', effect: 'pulse',
  body: 0x536a7c, trim: 0xff9838, color: 0x91ffeb, proportions: [0.9, 0.85, 0.86],
  pitch: 78, wave: 'triangle', cutoff: 1080 });

const courses = [
  [2.15, 3.9, 2.9, 5.35, 4.25, 2.55, 5.75, 3.35, 4.9],
  [2.35, 4.4, 5.45, 3.2, 4.3, 2.45, 4.95, 3.25, 5.6],
  [2.05, 3.65, 5.3, 3.35, 2.4, 4.4, 5.7, 4.65, 2.8],
  [2.4, 4.25, 3.05, 4.65, 5.5, 3.4, 5.1, 2.75, 4.5],
];

export function createEmergencyEscape(seed) {
  const rings = courses[(seed >>> 0) % courses.length].map((y, index) => ({
    x: ESCAPE_SPEED * (1.25 + index * 1.25), y, radius: index < 3 ? 1.24 : index < 7 ? 1.1 : 0.99,
    value: index < 6 ? 2 : index < 8 ? 3 : 4, result: null,
  }));
  return { rings, next: 0, x: 0, y: 1.24, previousX: 0, previousY: 1.24, vy: 0, grounded: false,
    time: 0, combo: 0, longest: 0, multiplier: 1, hits: 0, coins: 0, done: false };
}

export function stepEmergencyEscape(round, thrust, onRing, dt = STEP) {
  if (round.done) return;
  dt = Math.min(dt, ESCAPE_DURATION - round.time);
  round.previousX = round.x;
  round.previousY = round.y;
  round.time += dt;
  round.x = round.time * ESCAPE_SPEED;
  advanceFlight(round, thrust, dt, 1, 6.2);
  while (round.next < round.rings.length && round.rings[round.next].x <= round.x) {
    const ring = round.rings[round.next++];
    const progress = (ring.x - round.previousX) / (round.x - round.previousX);
    const center = round.previousY + (round.y - round.previousY) * progress + 0.77;
    const hit = Math.abs(center - ring.y) <= ring.radius;
    round.combo = hit ? round.combo + 1 : 0;
    round.longest = Math.max(round.longest, round.combo);
    round.multiplier = Math.min(5, 1 + Math.floor(round.combo / 2));
    const coins = hit ? ring.value * round.multiplier : 0;
    ring.result = hit ? 'hit' : 'miss';
    round.hits += Number(hit);
    round.coins += coins;
    onRing?.(hit, coins);
  }
  round.done = round.time >= ESCAPE_DURATION;
}

export function escapeResult(round) {
  if (!round.done) return null;
  const perfect = round.hits === ESCAPE_RING_COUNT;
  const perfectBonus = perfect ? 45 : 0;
  const rating = perfect ? 'Perfect Escape' : round.hits >= 7 ? 'Excellent' : round.hits >= 4 ? 'Skilled' : 'Cadet';
  return { rating, perfect, perfectBonus, rings: round.hits, longest: round.longest, coins: round.coins + perfectBonus };
}
