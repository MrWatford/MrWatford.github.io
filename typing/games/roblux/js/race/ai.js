// Roblux — computer racers. Each one follows the track centre line with its own lane offset, looks ahead to the
// next corners to pick a safe target speed, brakes before tight bends, and recovers if it gets stuck. No
// rubber-banding: their pace comes only from their skill number, so a good clean run can beat them.

export class Driver {
  // grip = how fast this driver dares to take corners (tuned per track in tracks.js; about 6 = careful, 14 = bold)
  constructor(car, skill = 0.9, lane = 0, seed = 1, grip = 0) {
    this.car = car; this.skill = skill; this.grip = grip || 9 * Math.pow(0.85 + skill * 0.25, 2); this.lane = lane; this.baseLane = lane; this.stuckT = 0; this.seed = seed; this.t = seed * 3.1;
  }
  input(dt, others) {
    const c = this.car, T = c.track; this.t += dt;
    const sp = Math.max(0, c.speed);
    // weave lane slowly; move aside if a car is just ahead in the same lane
    let lane = this.baseLane + Math.sin(this.t * 0.25 + this.seed) * 1.2;
    for (const o of others) { if (o === c) continue; let ds = o.s - c.s; if (ds < -T.length / 2) ds += T.length; if (ds > 0 && ds < 9 && Math.abs((o.lateral || 0) - lane) < 2.2) lane += (lane > (o.lateral || 0) ? 2.4 : -2.4); }
    lane = Math.max(-T.half + 1.6, Math.min(T.half - 1.6, lane)); this.lane += (lane - this.lane) * Math.min(1, dt * 1.5);
    // aim at a point ahead on the racing line
    const look = 7 + sp * 0.45, tgt = T.pointAt(c.s + look, this.lane);
    const want = Math.atan2(tgt.x - c.x, tgt.z - c.z); let d = want - c.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
    const steer = Math.max(-1, Math.min(1, -d * 2.4));
    // corner speed from how sharp the road gets over the next stretch
    const sharp = T.sharpness(c.s + 4, 26 + sp * 1.1);
    const cornerV = Math.sqrt(this.grip / Math.max(0.004, sharp));
    const targetV = Math.min(c.stats.top * this.skill, cornerV);
    const throttle = sp < targetV - 0.5 ? 1 : 0, brake = sp > targetV + 2.5 ? Math.min(1, (sp - targetV) / 8) : 0;
    // stuck recovery is done by the world (respawn on the road) when stuckT grows
    if (sp < 2 && this.t > 4) this.stuckT += dt; else this.stuckT = Math.max(0, this.stuckT - dt);
    return { steer, throttle, brake, drift: false };
  }
}
