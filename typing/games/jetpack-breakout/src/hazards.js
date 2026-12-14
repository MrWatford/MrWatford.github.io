export const PLAYER_RADIUS = 0.3;
export const HAZARD_RADIUS = 0.26;
export const DRONE_HALF = 0.47;
export const DRONE_RADIUS = 0.39;
export const DRONE_TRAVEL = 0.78;
export const STEAM_HALF_WIDTH = 0.46;
export const STEAM_HEIGHT = 3.1;
export const STEAM_PERIOD = 3.6;
export const STEAM_WARNING_AT = 1.42;
export const STEAM_BURST_AT = 2.28;
export const STEAM_END_AT = 3.17;
export const CRYO_PERIOD = 4.25;
export const CRYO_CHARGE_AT = 1.42;
export const CRYO_FIRE_AT = 2.61;
export const CRYO_END_AT = 3.66;
export const CRYO_HALF_WIDTH = 0.63;
export const CRYO_BOTTOM = 3.68;
export const SURGE_HEIGHT = 1.12;
export const SURGE_PERIOD = 4.15;
export const SURGE_WARNING_AT = 1.28;
export const SURGE_START_AT = 2.41;
export const SURGE_END_AT = 3.67;
export const DOOR_HALF_WIDTH = 0.56;
export const DOOR_PERIOD = 5.2;
export const DOOR_WARNING_AT = 1.28;
export const DOOR_CLOSE_AT = 2.46;
export const DOOR_TRAVEL_TIME = 0.43;
export const DOOR_REOPEN_AT = 4.02;
export const LASER_PERIOD = 4.58;
export const LASER_WARNING_AT = 1.15;
export const LASER_START_AT = 2.43;
export const LASER_END_AT = 3.84;
export const LASER_RADIUS = 0.18;
export const PRESS_PERIOD = 4.85;
export const PRESS_WARNING_AT = 1.15;
export const PRESS_DESCEND_AT = 2.34;
export const PRESS_TRAVEL_TIME = 0.42;
export const PRESS_RETRACT_AT = 3.77;
export const PRESS_PLATEN_BOTTOM = 2.22;
export const PRESS_PLATEN_TOP = 2.58;
export const PRESS_HEAD_HEIGHT = 0.92;
export const INTERCEPTOR_RADIUS = 0.32;
export const INTERCEPTOR_BODY_HALF = 0.38;
export const INTERCEPTOR_SWAY = 0.23;
export const INTERCEPTOR_LAUNCH_LEAD = 10.4;
export const INTERCEPTOR_WARNING_LEAD = 31.5;
export const GRAVITY_FIELD_HALF_WIDTH = 9;
export const GRAVITY_CORE_RADIUS = 0.57;
export const LIGHT_GRAVITY = 0.56;
export const HEAVY_GRAVITY = 1.38;
const GRAVITY_BLEND = 2.2;
const INTERCEPTOR_APPROACH = 1.64;
export const PILOT_COLLIDER = Object.freeze({ radius: PLAYER_RADIUS, centers: [0.34, 0.78, 1.22] });

export function barrierAngle(gate, time) {
  return (gate.angle ?? 0) + (gate.spin ?? 0) * time;
}

export function droneHeight(gate, time) {
  return gate.y + DRONE_TRAVEL * Math.sin(time * 1.65 + gate.phase);
}

export function steamPhase(gate, time) {
  const elapsed = (time + gate.phase) % STEAM_PERIOD;
  if (elapsed < STEAM_WARNING_AT || elapsed >= STEAM_END_AT) return 'idle';
  return elapsed < STEAM_BURST_AT ? 'warning' : 'burst';
}

export function cryoBlast(gate, time) {
  const elapsed = (time + gate.phase) % CRYO_PERIOD;
  if (elapsed >= CRYO_CHARGE_AT && elapsed < CRYO_FIRE_AT) {
    return { charge: (elapsed - CRYO_CHARGE_AT) / (CRYO_FIRE_AT - CRYO_CHARGE_AT), length: 0 };
  }
  if (elapsed >= CRYO_FIRE_AT && elapsed < CRYO_END_AT) {
    const extension = Math.min(1, 0.17 + (elapsed - CRYO_FIRE_AT) / 0.19);
    return { charge: 1, length: (gate.y - CRYO_BOTTOM) * extension };
  }
  return { charge: 0, length: 0 };
}

export function floorSurge(gate, time) {
  const elapsed = (time + gate.phase) % SURGE_PERIOD;
  if (elapsed < SURGE_WARNING_AT || elapsed >= SURGE_END_AT) return { charge: 0, active: false };
  const active = elapsed >= SURGE_START_AT;
  const charge = active ? 1 : (elapsed - SURGE_WARNING_AT) / (SURGE_START_AT - SURGE_WARNING_AT);
  return { charge, active };
}

export function doorOpening(gate, time) {
  const age = (time + gate.phase) % DOOR_PERIOD;
  const warning = age >= DOOR_WARNING_AT && age < DOOR_CLOSE_AT;
  const motion = age < DOOR_REOPEN_AT ? (age - DOOR_CLOSE_AT) / DOOR_TRAVEL_TIME
    : 1 - (age - DOOR_REOPEN_AT) / DOOR_TRAVEL_TIME;
  const travel = Math.max(0, Math.min(1, motion));
  const sealed = travel * travel * (3 - 2 * travel);
  return {
    warning,
    progress: warning ? (age - DOOR_WARNING_AT) / (DOOR_CLOSE_AT - DOOR_WARNING_AT) : sealed,
    bottom: gate.bottom * sealed,
    top: gate.ceiling - (gate.ceiling - gate.top) * sealed,
  };
}

export function laserPhase(gate, time) {
  const age = (time + gate.phase) % LASER_PERIOD;
  if (age < LASER_WARNING_AT || age >= LASER_END_AT) return 'idle';
  return age < LASER_START_AT ? 'warning' : 'live';
}

export function laserHeight(gate, index, time) {
  return gate.heights[index] + (gate.sweep ?? 0) * Math.sin((time + gate.phase) * 1.55);
}

export function freightPress(gate, time) {
  const age = (time + gate.phase) % PRESS_PERIOD;
  const warning = age >= PRESS_WARNING_AT && age < PRESS_DESCEND_AT;
  const motion = age < PRESS_RETRACT_AT ? (age - PRESS_DESCEND_AT) / PRESS_TRAVEL_TIME
    : 1 - (age - PRESS_RETRACT_AT) / 0.57;
  const fraction = Math.max(0, Math.min(1, motion));
  const eased = fraction * fraction * (3 - 2 * fraction);
  return {
    edge: gate.ceiling - (gate.ceiling - PRESS_PLATEN_TOP) * eased,
    warning,
    charge: warning ? (age - PRESS_WARNING_AT) / (PRESS_DESCEND_AT - PRESS_WARNING_AT) : eased,
  };
}

export function interceptorWarning(gate, x) {
  const lead = gate.x - x;
  return !gate.deflected && lead >= 4.3 && lead <= INTERCEPTOR_WARNING_LEAD;
}

export function interceptorFlight(gate, x, time) {
  const lead = gate.x - x;
  return {
    active: !gate.deflected && lead <= INTERCEPTOR_LAUNCH_LEAD && lead >= -8,
    x: x + lead * INTERCEPTOR_APPROACH,
    y: gate.y + (gate.weave ?? 1) * INTERCEPTOR_SWAY * Math.sin(time * 4.6 + gate.phase),
  };
}

export function gravityFieldAt(gates, x, preview = 0) {
  return gates.find(gate => gate.anomaly && x >= gate.x - GRAVITY_FIELD_HALF_WIDTH - preview
    && x < gate.x + GRAVITY_FIELD_HALF_WIDTH);
}

export function gravityMultiplier(gate, x) {
  if (!gate) return 1;
  const depth = GRAVITY_FIELD_HALF_WIDTH - Math.abs(x - gate.x);
  const strength = Math.max(0, Math.min(1, depth / GRAVITY_BLEND));
  const blend = strength * strength * (3 - 2 * strength);
  return 1 + (gate.gravity - 1) * blend;
}

export function overlapsGate(x, y, gate, time = 0, collider = PILOT_COLLIDER, margin = 0) {
  const { centers } = collider;
  const radius = collider.radius + margin;
  const zapperReach = radius + HAZARD_RADIUS;
  const dx = x - gate.x;
  if (gate.anomaly) {
    const reach = radius + GRAVITY_CORE_RADIUS;
    return Math.abs(dx) <= reach && centers.some(offset => dx ** 2 + (y + offset - gate.y) ** 2 <= reach ** 2);
  }
  if (gate.interceptor) {
    const outside = Math.max(0, Math.abs(dx) * INTERCEPTOR_APPROACH - INTERCEPTOR_BODY_HALF);
    const reach = radius + INTERCEPTOR_RADIUS;
    if (outside > reach) return false;
    const flight = interceptorFlight(gate, x, time);
    return flight.active && centers.some(offset => outside ** 2 + (y + offset - flight.y) ** 2 <= reach ** 2);
  }
  if (gate.press) {
    const outside = Math.max(0, Math.abs(dx) - gate.half);
    if (outside > radius) return false;
    const { edge } = freightPress(gate, time);
    return centers.some(offset => {
      const height = gate.inverted ? gate.ceiling - y - offset : y + offset;
      const anvil = Math.max(0, PRESS_PLATEN_BOTTOM - height, height - PRESS_PLATEN_TOP);
      const head = Math.max(0, edge - height, height - edge - PRESS_HEAD_HEIGHT);
      return outside ** 2 + Math.min(anvil, head) ** 2 <= radius ** 2;
    });
  }
  if (gate.laser) {
    const outside = Math.max(0, Math.abs(dx) - gate.half);
    const reach = radius + LASER_RADIUS;
    if (outside > reach || laserPhase(gate, time) !== 'live') return false;
    return gate.heights.some((_, index) => {
      const beamY = laserHeight(gate, index, time);
      return centers.some(offset => outside ** 2 + (beamY - y - offset) ** 2 <= reach ** 2);
    });
  }
  if (gate.door) {
    const outside = Math.max(0, Math.abs(dx) - DOOR_HALF_WIDTH);
    if (outside > radius) return false;
    const { bottom, top } = doorOpening(gate, time);
    return centers.some(offset => {
      const center = y + offset;
      const toLower = bottom > 0.001 ? center - bottom : Infinity;
      const toUpper = top < gate.ceiling - 0.001 ? top - center : Infinity;
      const insideGap = Math.max(0, Math.min(toLower, toUpper));
      return outside ** 2 + insideGap ** 2 <= radius ** 2;
    });
  }
  if (gate.surge) {
    const outside = Math.max(0, Math.abs(dx) - gate.half);
    if (outside > radius || !floorSurge(gate, time).active) return false;
    return centers.some(offset => {
      const above = Math.max(0, y + offset - SURGE_HEIGHT);
      return outside ** 2 + above ** 2 <= radius ** 2;
    });
  }
  if (gate.cryo) {
    const outside = Math.max(0, Math.abs(dx) - CRYO_HALF_WIDTH);
    if (outside > radius) return false;
    const { length } = cryoBlast(gate, time);
    if (!length) return false;
    return centers.some(offset => {
      const below = Math.max(0, gate.y - length - (y + offset));
      return outside ** 2 + below ** 2 <= radius ** 2;
    });
  }
  if (gate.steam) {
    const outside = Math.max(0, Math.abs(dx) - STEAM_HALF_WIDTH);
    if (outside > radius || steamPhase(gate, time) !== 'burst') return false;
    return centers.some(offset => {
      const above = Math.max(0, y + offset - STEAM_HEIGHT);
      return outside ** 2 + above ** 2 <= radius ** 2;
    });
  }
  if (gate.drone) {
    const reach = radius + DRONE_RADIUS;
    const outsideBody = Math.max(0, Math.abs(dx) - DRONE_HALF);
    if (outsideBody > reach) return false;
    const center = droneHeight(gate, time);
    return centers.some(offset => outsideBody ** 2 + (y + offset - center) ** 2 <= reach ** 2);
  }
  if (!gate.spin && !gate.angle) {
    if (Math.abs(dx) > zapperReach) return false;
    return centers.some(offset => {
      const dy = Math.max(0, Math.abs(y + offset - gate.y) - gate.half);
      return dx * dx + dy * dy <= zapperReach ** 2;
    });
  }
  if (Math.abs(dx) > gate.half + zapperReach) return false;
  const angle = barrierAngle(gate, time);
  const axisX = -Math.sin(angle);
  const axisY = Math.cos(angle);
  return centers.some(offset => {
    const dy = y + offset - gate.y;
    const projection = Math.max(-gate.half, Math.min(gate.half, dx * axisX + dy * axisY));
    return (dx - projection * axisX) ** 2 + (dy - projection * axisY) ** 2 <= zapperReach ** 2;
  });
}
