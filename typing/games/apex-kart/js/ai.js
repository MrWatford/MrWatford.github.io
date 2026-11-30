// Apex Kart Racing — computer racers. They use the SAME kart physics as the player and only "press
// buttons" (throttle, brake, steer, drift, boost). No teleporting and no secret speed.
//
// Each racer looks ahead along the track, aims at the racing line (plus its own favourite lane), slows
// for corners using the track's safe-speed table, drifts through long corners, dodges karts in front,
// uses turbo cells on straights and now and then makes a small human-like mistake.
import { DIFFICULTY, KART } from "./config.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class Driver {
  constructor(kart, race, level = "pro", seed = 1) {
    this.k = kart; this.race = race; this.lv = DIFFICULTY[level] || DIFFICULTY.pro;
    this.seed = seed;
    this.lane = (this.rand() - 0.5) * 2.4;   // personal preferred offset from the racing line
    this.paceVar = 1 + (this.rand() - 0.5) * 0.04; // small natural difference between racers
    this.mistakeT = 0; this.mistakeSteer = 0; this.nextMistake = 6 + this.rand() * 14;
    this.out = { throttle: 0, brake: 0, steer: 0, drift: false, boost: false, recover: false };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; }

  think(dt) {
    const k = this.k, T = this.race.track, q = k.q, lv = this.lv, o = this.out;
    o.boost = false; o.recover = false;
    const s = q.s, v = Math.max(0, k.speed);
    // 1) where to aim
    const look = 7 + v * 0.42;
    const sa = s + look;
    let d = T.at(T.LINE, sa) * lv.line + this.lane * (1 - Math.min(1, Math.abs(T.at(T.K, sa)) / 0.02));
    // 1b) with an empty item slot, aim for the nearest item box in a row just ahead
    const its = this.race.items;
    if (its && !k.item && k.itemRoll <= 0) {
      let best = null, bd = 9;
      for (const b of its.boxes) { if (b.wait > 0) continue; let ds = b.s - s; const L = T.length; if (ds < 0) ds += L; if (ds > 6 && ds < look + 25) { const dd = Math.abs(b.d - d); if (dd < bd) { bd = dd; best = b; } } }
      if (best) d = best.d;
    }
    // 2) avoid karts just ahead (pick the side with more room)
    for (const o2 of this.race.karts) {
      if (o2 === k) continue;
      let ds = o2.q.s - s; const L = T.length; if (ds < -L / 2) ds += L; if (ds > L / 2) ds -= L;
      if (ds > 0 && ds < 14 && Math.abs(o2.q.d - d) < 2.4 && o2.speed < v + 1) {
        const room = (o2.q.d > 0 ? -1 : 1);
        d = o2.q.d + room * 2.8 * (0.6 + lv.aggression * 0.4);
      }
    }
    const hw = T.at(T.HW, sa) - 1.6; d = clamp(d, -hw, hw);
    const f = T.frameAt(sa, d);
    const want = Math.atan2(f.x - k.x, f.z - k.z);
    let err = wrapA(want - k.yaw); // + = need to turn left
    // 3) mistakes: rarely, a short wobble
    this.nextMistake -= dt;
    if (this.nextMistake <= 0) { this.mistakeT = 0.35 + this.rand() * 0.4; this.mistakeSteer = (this.rand() - 0.5) * 1.4 * lv.mistakes; this.nextMistake = (8 + this.rand() * 18) / Math.max(0.1, lv.mistakes); }
    let steer = clamp(-err * 2.6, -1, 1);
    if (this.mistakeT > 0) { this.mistakeT -= dt; steer = clamp(steer + this.mistakeSteer, -1, 1); }

    // 4) speed: the slowest safe speed in the next stretch, scaled by skill
    let vt = 99;
    for (let a = 0; a <= 40; a += 4) vt = Math.min(vt, T.at(T.VMAX, s + a + v * 0.3));
    vt = vt * lv.corner;
    const top = KART.top * k.cls.speed * lv.pace * this.paceVar;
    // gentle, limited catch-up so races stay close (never faster than a real kart can go)
    const lead = this.race.order[0];
    const behind = lead && lead !== k ? clamp((lead.dist - k.dist) / 200, 0, 1) : 0;
    const player = this.race.karts.find((x) => x.isPlayer);
    const aheadOfPlayer = player ? clamp((k.dist - player.dist) / 250, 0, 1) : 0;
    const pace = 1 + behind * 0.04 - aheadOfPlayer * 0.05;
    const target = Math.min(vt, top * pace) * (k.smokeT > 0 ? 0.86 : 1); // can't see well inside a smoke cloud
    o.throttle = v < target ? 1 : v < target + 2 ? 0.3 : 0;
    o.brake = v > target + 4 ? clamp((v - target - 4) / 6, 0, 1) : 0;
    if (k.speed < 1 && k.stuckT > 1.2) { o.throttle = 0; o.brake = 1; } // back out if stuck

    // 5) drifting through long corners
    const kAhead = T.at(T.K, s + 6 + v * 0.25), kNow = T.at(T.K, s);
    const corner = Math.abs(kAhead) > 0.0095 && Math.abs(kNow) > 0.007 && Math.sign(kAhead) === Math.sign(kNow);
    if (!k.drift.on) {
      if (corner && v > 17 && this.rand() < lv.drift * dt * 6) { o.drift = true; steer = -Math.sign(kAhead); }
      else o.drift = false;
    } else {
      // keep drifting while the corner continues; steer to hold the line
      const keep = Math.abs(kAhead) > 0.005 && Math.sign(kAhead) === k.drift.dir;
      o.drift = keep && Math.abs(err) < 0.6;
      if (o.drift) steer = clamp(-k.drift.dir * (0.15 + err * k.drift.dir * 2.2), -1, 1);
    }
    o.steer = steer;
    // 6) turbo cells on straights
    const it = this.race.items;
    if (it && (k.item || k.itemRoll > 0)) o.boost = it.aiWants(k, lv) && this.rand() < 0.2 + lv.boostUse * 0.5; // items first
    else if (k.cells > 0 && Math.abs(kAhead) < 0.006 && Math.abs(err) < 0.15 && this.rand() < lv.boostUse * dt * 1.5) o.boost = true;
    return o;
  }
}
