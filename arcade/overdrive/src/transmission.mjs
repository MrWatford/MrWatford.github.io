// Seven-speed gearbox with an engine speed (RPM) model and a torque curve.
// Runs inside the fixed 120 Hz step, so shifts and power are identical at any frame rate.
import { clamp, smooth } from './track.mjs';
import { VANTA_GEARS } from './car-recipes.mjs';

export const IDLE = 1000;
export const PEAK = [5800, 6800];   // flat top of the torque curve
export const REDLINE = 7600;        // automatic upshift point at full throttle
export const LIMITER = 8200;        // fuel cut
// Road speed (m/s) at the limiter in each gear. Seventh covers full Overdrive.
// Each car's recipe has its own; these are the Vanta GT's.
export const GEAR_TOP = VANTA_GEARS;
export const TOP_GEAR = GEAR_TOP.length - 1;
export const SHIFT_TIME = .16;      // seconds of interrupted drive during a shift
const AUTO_SETTLE = .38;            // the automatic waits this long before shifting again
const LAUNCH_RPM = 5000;            // clutch-slip engine speed when pulling away
// Scales the curve so the automatic's sprint time matches the gearless pass 2 model.
export const POWER_SCALE = 1.09;

export const rpmAt = (speed, gear, gears = GEAR_TOP) => IDLE + Math.abs(speed) / gears[gear] * (LIMITER - IDLE);

// Normalized engine torque: soft low end, flat peak, gentle fall to the limiter.
export function torque(rpm) {
  if (rpm < PEAK[0]) return .62 + .38 * smooth((rpm - IDLE) / (PEAK[0] - IDLE));
  if (rpm <= PEAK[1]) return 1;
  return 1 - .14 * clamp((rpm - PEAK[1]) / (LIMITER - PEAK[1]), 0, 1);
}

// The lowest gear that keeps the engine under the given RPM at this speed.
export function gearFor(speed, ceiling = 6600, gears = GEAR_TOP) {
  const top = gears.length - 1;
  for (let gear = 1; gear < top; gear++) if (rpmAt(speed, gear, gears) <= ceiling) return gear;
  return top;
}

export function resetGearbox(car) {
  Object.assign(car, {gear:1, rpm:IDLE, shiftTimer:0, shiftSettle:0, shiftUpHeld:false, shiftDownHeld:false, shiftCue:null, limiter:false});
}

function shift(car, gear, time, kind) {
  if (gear === car.gear) return false;
  car.shiftCue = {time, from:car.gear, to:gear, kind};
  car.gear = gear;
  car.shiftTimer = SHIFT_TIME;
  car.shiftSettle = AUTO_SETTLE;
  return true;
}

// Returns the drive multiplier (0 during a shift or on the limiter) and updates gear and RPM.
export function driveline(car, input, dt, time, mode = 'auto') {
  const speed = car.v, gears = car.gears ?? GEAR_TOP, top = gears.length - 1;
  car.shiftTimer = Math.max(0, (car.shiftTimer ?? 0) - dt);
  car.shiftSettle = Math.max(0, (car.shiftSettle ?? 0) - dt);
  if (speed < -.75) {
    car.gear = 'R';
    car.rpm = clamp(IDLE + Math.abs(speed) / 12 * 5200, IDLE, LIMITER);
    car.limiter = false;
    return 1;
  }
  if (car.gear === 'R' || !Number.isFinite(car.gear)) car.gear = 1;
  const up = !!input.shiftUp, down = !!input.shiftDown;
  if (mode === 'manual') {
    if (up && !car.shiftUpHeld && car.gear < top) shift(car, car.gear + 1, time, 'up');
    // A downshift that would over-rev the engine is refused.
    if (down && !car.shiftDownHeld && car.gear > 1 && rpmAt(speed, car.gear - 1, gears) < LIMITER) shift(car, car.gear - 1, time, 'down');
  } else if (!car.shiftSettle && !car.air) {
    const rpm = rpmAt(speed, car.gear, gears), pedal = input.throttle;
    if (car.gear < top && rpm >= (pedal > .5 ? REDLINE : 5200)) shift(car, car.gear + 1, time, 'up');
    else if (car.gear > 1 && rpm < (input.brake > .2 ? 4200 : 3000)) shift(car, gearFor(speed, input.brake > .2 ? 6000 : 5600, gears), time, 'down');
  }
  car.shiftUpHeld = up;
  car.shiftDownHeld = down;
  // Below the launch speed the clutch slips, holding the engine near peak torque in any gear.
  const launch = input.throttle > 0 ? LAUNCH_RPM * clamp(input.throttle, .35, 1) : IDLE;
  const target = clamp(Math.max(rpmAt(speed, car.gear, gears), car.gear <= 2 ? launch : IDLE), IDLE, LIMITER + 200);
  // The tachometer rises quickly and drops a little slower after an upshift, like a real engine.
  car.rpm = (car.rpm ?? IDLE) + (target - (car.rpm ?? IDLE)) * (1 - Math.exp(-dt * (target > car.rpm ? 30 : 18)));
  car.limiter = target >= LIMITER && input.throttle > 0;
  if (car.shiftTimer > 0 || car.limiter) return 0;
  return torque(target) * POWER_SCALE;
}
