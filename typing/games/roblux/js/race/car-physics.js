// Roblux — arcade car handling (pure JS). Forgiving: grippy steering that softens at speed, a drift button that
// tightens turns and charges a boost, gentle barrier scrapes (no flips, no damage), slow-but-safe grass, boost pads.
// The road edge walls are enforced from the track's sideways offset, so cars can never cut through scenery.

export const CAR_BODIES = {
  comet:  { name: "Comet", top: 33, accel: 17, turn: 1.75, grip: 1.0 },   // balanced
  zephyr: { name: "Zephyr", top: 31.5, accel: 18.5, turn: 1.95, grip: 1.05 }, // nimble
  rhino:  { name: "Rhino", top: 34.5, accel: 15.5, turn: 1.6, grip: 0.95 },  // fast but wide-turning
};

export class Car {
  constructor(track, opts = {}) {
    this.track = track; this.stats = Object.assign({}, CAR_BODIES[opts.body] || CAR_BODIES.comet); if (opts.speedScale) this.stats.top *= opts.speedScale;
    this.x = 0; this.z = 0; this.y = 0; this.heading = 0; this.speed = 0; this.slip = 0; this.steerVis = 0;
    this.drift = 0; this.driftDir = 0; this.charge = 0; this.boostT = 0; this.offroad = false; this.scrape = 0; this.hint = null;
    this.proj = {}; this.airY = 0; this.pitch = 0; this.roll = 0; this.events = [];
  }
  place(s, lateral = 0) { const p = this.track.pointAt(s, lateral); this.x = p.x; this.z = p.z; this.y = p.y; this.heading = p.heading; this.speed = 0; this.slip = 0; this.drift = 0; this.charge = 0; this.boostT = 0; this.hint = p.i; this.track.project(this.x, this.z, this.hint, this.proj); this.s = this.proj.s; this.lateral = this.proj.lateral; }
  // input: {steer -1..1 (+ = right), throttle 0..1, brake 0..1, drift bool}; ground(x,z) = terrain height off the road
  step(dt, input, ground, pads) {
    const S = this.stats, T = this.track; this.events.length = 0;
    const p = T.project(this.x, this.z, this.hint, this.proj); this.hint = p.i;
    const edge = T.half, wall = T.half + T.shoulder;
    this.offroad = Math.abs(p.lateral) > edge + 0.4;
    // boost pads on the road
    if (pads) for (const b of pads) { let ds = p.s - b.s; if (ds < -T.length / 2) ds += T.length; if (ds >= 0 && ds < b.len && Math.abs(p.lateral - b.lat) < b.w / 2) { if (this.boostT < 0.9) this.events.push("pad"); this.boostT = Math.max(this.boostT, 1.1); } }
    // drifting: hold drift while turning at speed; tightens the turn and charges a boost (released = boost)
    const wantDrift = input.drift && Math.abs(input.steer) > 0.25 && this.speed > 12 && !this.offroad;
    if (wantDrift) { if (!this.drift) { this.driftDir = Math.sign(input.steer); this.events.push("drift-start"); } this.drift = 1; this.charge = Math.min(2.2, this.charge + dt * (0.6 + Math.abs(input.steer) * 0.6)); }
    else if (this.drift) { this.drift = 0; if (this.charge > 0.7) { this.boostT = Math.max(this.boostT, 0.45 + this.charge * 0.45); this.events.push("boost"); } this.charge = 0; }
    // speed
    const boost = this.boostT > 0; this.boostT = Math.max(0, this.boostT - dt);
    let top = S.top * (this.offroad ? 0.55 : 1) * (boost ? 1.3 : 1);
    const thr = input.throttle, brk = input.brake;
    if (thr > 0) this.speed += S.accel * thr * dt * (this.speed < 0 ? 2.5 : 1) * (boost ? 1.6 : 1);
    if (brk > 0) this.speed -= (this.speed > 0.5 ? 30 : 9) * brk * dt;
    if (!thr && !brk) this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), 6 * dt);
    if (this.speed > top) this.speed = Math.max(top, this.speed - 22 * dt);
    if (this.speed < -9) this.speed = -9;
    // steering: strong at low speed, calmer at high speed; reversed when backing up
    const sp = Math.abs(this.speed), steerK = Math.min(1, sp / 5) * (1 - Math.min(0.42, sp / 95));
    let turn = input.steer * S.turn * steerK * S.grip * (this.drift ? 1.35 + 0.25 * (Math.sign(input.steer) === this.driftDir ? 1 : -0.6) : 1);
    if (this.speed < 0) turn = -turn;
    this.heading -= turn * dt; // + steer = right = clockwise seen from above
    this.steerVis += (input.steer - this.steerVis) * Math.min(1, dt * 10);
    this.slip += ((this.drift ? this.driftDir * 0.38 : input.steer * 0.06 * Math.min(1, sp / 25)) - this.slip) * Math.min(1, dt * 5);
    // move
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    const sx = Math.sin(this.heading - this.slip * 0.5), sz = Math.cos(this.heading - this.slip * 0.5);
    this.x += sx * this.speed * dt; this.z += sz * this.speed * dt;
    void fx; void fz;
    // walls at the edge of the shoulder: push back in, lose some speed, turn along the wall
    const q = T.project(this.x, this.z, this.hint, this.proj); this.hint = q.i;
    if (Math.abs(q.lateral) > wall) {
      const over = Math.abs(q.lateral) - wall, sgn = Math.sign(q.lateral), rx = -q.tz, rz = q.tx;
      this.x -= rx * sgn * (over + 0.05); this.z -= rz * sgn * (over + 0.05);
      let d = q.heading - this.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > Math.PI / 2) d = Math.atan2(Math.sin(d + Math.PI), Math.cos(d + Math.PI)); // align to the wall either way
      this.heading += d * Math.min(1, dt * 6);
      const hit = Math.abs(Math.sin(d)) * Math.abs(this.speed);
      this.speed *= 1 - Math.min(0.5, 0.08 + hit * 0.02); this.scrape = Math.min(1, this.scrape + 0.4); if (hit > 4) this.events.push("bump");
    } else this.scrape = Math.max(0, this.scrape - dt * 3);
    // height: road surface on the road and shoulder, terrain beyond
    const roadY = q.y, onRoad = Math.abs(q.lateral) <= wall + 0.5;
    const gy = onRoad ? roadY : (ground ? ground(this.x, this.z) : roadY);
    this.y += (gy - this.y) * Math.min(1, dt * 14);
    // body tilt for looks
    const ahead = T.pointAt(q.s + 3); this.pitch += (Math.atan2(ahead.y - roadY, 3) - this.pitch) * Math.min(1, dt * 6);
    this.roll += ((-turn * Math.min(1, sp / 20)) * 0.06 - this.roll) * Math.min(1, dt * 6);
    this.s = q.s; this.lateral = q.lateral;
  }
  get speed01() { return Math.max(0, this.speed) / this.stats.top; }
}

// Push two cars apart (simple circles) and trade a little speed so bumps feel fair.
export function collideCars(a, b, r = 1.7) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= r * 2 || d < 1e-4) return false;
  const push = (r * 2 - d) / 2, nx = dx / d, nz = dz / d;
  a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
  const avg = (a.speed + b.speed) / 2; a.speed = a.speed * 0.9 + avg * 0.1; b.speed = b.speed * 0.9 + avg * 0.1;
  return true;
}
