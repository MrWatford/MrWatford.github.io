// Apex Kart Racing — arcade kart driving (no graphics here).
// Runs in fixed steps (config.STEP = 1/120 s). The picture is drawn between steps using prevX/prevZ…
// so driving feels the same on fast and slow computers.
//
// Each kart keeps: position (x, y, z), heading (yaw), forward speed, sideways slide (vl), up/down speed (vy).
// Inputs each step: { throttle 0..1, brake 0..1, steer -1..1 (+ = right), drift (held), boost (pressed), recover (pressed) }
import { KART, CLASSES, ASSISTS } from "./config.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class Kart {
  constructor(track, o = {}) {
    this.track = track;
    this.id = o.id ?? 0;
    this.isPlayer = !!o.isPlayer;
    this.cls = CLASSES[o.cls || "classic"] || CLASSES.classic;
    this.clsId = o.cls || "classic";
    this.assist = ASSISTS[o.assist || "standard"];
    this.events = [];
    this.q = {};
    this.vis = { slide: 0, lean: 0, pitch: 0, steer: 0, spin: 0, bounce: 0, bounceV: 0, upX: 0, upY: 1, upZ: 0, hop: 0 };
    this.reset(track.gridSlot(0));
  }

  reset(f) {
    this.x = f.x; this.z = f.z; this.yaw = f.yaw;
    this.ti = -1; this.track.query(this.x, this.z, -1, null, this.q); this.ti = this.q.i;
    this.y = this.q.y;
    this.speed = 0; this.vl = 0; this.vy = 0; this.yawRate = 0;
    this.grounded = true; this.airT = 0;
    this.drift = { on: false, dir: 0, t: 0, stage: 0, calm: 0, autoT: 0 };
    this.boostT = 0; this.boostMul = 1; this.boostPush = 0; this.boostLevel = 0;
    this.cells = 0; this.slipT = 0; this.slipCD = 0; this.padCD = 0;
    this.recoverT = 0; this.stuckT = 0; this.wrongT = 0; this.wallT = 9;
    this.locked = false; this.surface = "road"; this.inSlip = false;
    this.input = { throttle: 0, brake: 0, steer: 0, drift: false, boost: false, recover: false };
    this.prevDrift = false;
    // power-up states (items.js): slowed, slippery, protected, shielded, beacon, in smoke
    this.stunT = 0; this.slickT = 0; this.protectT = 0; this.shieldT = 0; this.beaconT = 0; this.smokeT = 0; this.wob = 0;
    this.item = null; this.itemRoll = 0; this.itemHeld = 0;
    this.savePrev();
  }

  savePrev() { this.px = this.x; this.py = this.y; this.pz = this.z; this.pyaw = this.yaw; this.pslide = this.vis.slide; }

  emit(type, v = 0) { this.events.push({ type, v }); }

  giveBoost(b, level, kind) {
    const m = this.cls.boost;
    this.boostT = Math.max(this.boostT, b[0] * m);
    this.boostMul = Math.max(this.boostT > 0 && this.boostMul > 1 ? this.boostMul : 1, b[1]);
    this.boostPush = Math.max(this.boostPush, b[2]);
    this.boostLevel = Math.max(level, this.boostT > 0 ? this.boostLevel : 0);
    this.emit("boost", level); if (kind) this.emit(kind, level);
  }

  recover() {
    const t = this.track, q = this.q;
    const s = q.s - 4, d = clamp(q.d, -q.hw * 0.5, q.hw * 0.5);
    const f = t.frameAt(s, d);
    this.x = f.x; this.z = f.z; this.yaw = f.yaw; this.ti = f.i;
    t.query(this.x, this.z, this.ti, null, this.q);
    this.y = this.q.y + 0.4; this.vy = 0; this.grounded = false;
    this.speed = this.assist.autoRecover ? Math.max(10, this.speed * 0.4) : 0;
    this.vl = 0; this.yawRate = 0; this.drift.on = false; this.drift.t = 0; this.drift.stage = 0;
    this.recoverT = 1.6; this.stuckT = 0; this.wrongT = 0;
    this.savePrev(); this.px = this.x; this.pz = this.z;
    this.emit("recover");
  }

  // One physics step.
  step(dt, inp) {
    this.savePrev();
    const K = KART, c = this.cls, A = this.assist, D = K.drift, t = this.track, q = this.q;
    this.input = inp;
    if (this.recoverT > 0) this.recoverT -= dt;
    if (this.padCD > 0) this.padCD -= dt;
    if (this.slipCD > 0) this.slipCD -= dt;
    this.wallT += dt;
    if (this.locked) { this.speed = 0; this.vl = 0; this.prevDrift = inp.drift; return; }
    if (inp.recover) { this.recover(); return; }
    if (inp.boost && this.cells > 0) { this.cells--; this.giveBoost(KART.boost.cell, 2, "useCell"); }

    // ----- driving help (player only, depends on driving mode)
    let steer = clamp(inp.steer, -1, 1);
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const along = fx * q.tx + fz * q.tz; // 1 = facing the right way down the track
    if (A.steerAssist > 0 && this.grounded && this.speed > 4) {
      const tyaw = Math.atan2(q.tx, q.tz);
      const edge = clamp((Math.abs(q.d) - (q.hw - 4)) / 4, 0, 1) * Math.sign(q.d);
      const want = wrapA(tyaw + edge * 0.35 - this.yaw); // positive = need to turn left
      const free = clamp(1 - Math.abs(steer) / 0.25, 0, 1); // only when the player isn't steering much
      if (along > 0.3) steer += clamp(-want * 2.2, -1, 1) * A.steerAssist * free * 0.6;
    }
    if (A.wallGuard > 0 && this.grounded && this.speed > 6) { // gently steer away when heading into a wall
      const side = Math.sign(q.d), gap = (side > 0 ? q.wallR : q.wallL) - Math.abs(q.d);
      const toward = (fx * q.rx + fz * q.rz) * side; // >0 = drifting toward that wall
      if (gap < 4.5 && toward > 0.05) steer += side * A.wallGuard * clamp((4.5 - gap) / 4.5, 0, 1) * clamp(toward * 3, 0, 1);
    }
    steer = clamp(steer, -1, 1);

    let thr = clamp(inp.throttle, 0, 1), brk = clamp(inp.brake, 0, 1);
    if (A.autoGas && brk < 0.1) thr = Math.max(thr, 1);
    // Beginner "smart speed": automatic gas eases off before a corner that is too fast to steer through
    if (A.smartSpeed && this.isPlayer && A.autoGas && inp.throttle < 0.5) {
      let safe = 99; for (let a = 4; a <= 36; a += 8) safe = Math.min(safe, t.at(t.VMAX, q.s + a));
      if (this.speed > safe * 1.04 && this.boostT <= 0) { thr = 0; if (this.speed > safe * 1.15) brk = Math.max(brk, 0.25); }
    }

    const dr = this.drift;
    // ----- surface and top speed
    this.surface = q.surface;
    const grass = this.surface === "grass";
    let top = K.top * c.speed;
    if (grass) top *= this.isPlayer ? A.grassTop : 0.66;
    // hit by a Shock Disc: briefly slower and a little wobbly (never a full spin-out)
    this.wob += dt;
    if (this.stunT > 0) { this.stunT -= dt; top *= 0.5; steer = clamp(steer + Math.sin(this.wob * 18) * 0.35, -1, 1); if (dr.on) { dr.on = false; dr.t = 0; dr.stage = 0; } }
    if (this.slickT > 0) this.slickT -= dt;
    if (this.boostT > 0) { top *= this.boostMul; this.boostT -= dt; if (this.boostT <= 0) { this.boostMul = 1; this.boostPush = 0; this.boostLevel = 0; } }

    // ----- drifting (hold drift + turn).  Beginner mode drifts on its own when you hold a hard turn.
    // the drift button always works; Beginner mode ALSO drifts by itself when you hold a hard turn
    let driftHeld = inp.drift;
    if (A.autoDrift && this.isPlayer && !inp.drift && !(dr.on && dr.manual)) {
      // only in a real corner, turning the same way as the corner, for a moment
      const kc = t.at(t.K, q.s + 10), inCorner = Math.abs(kc) > 0.008 && Math.sign(kc) === -Math.sign(steer);
      if (!dr.on) { dr.autoT = Math.abs(steer) > 0.6 && inCorner && this.speed > 17 && this.grounded ? dr.autoT + dt : 0; driftHeld = dr.autoT > 0.45; }
      else { const into = -steer * dr.dir; dr.calm = into < 0.25 ? dr.calm + dt : 0; driftHeld = dr.calm < 0.2; }
    }
    if (!dr.on && driftHeld && this.grounded && this.speed > D.minSpeed && Math.abs(steer) > 0.3) {
      dr.on = true; dr.manual = !!inp.drift; dr.dir = steer < 0 ? 1 : -1; dr.t = 0; dr.stage = 0; dr.calm = 0;
      this.vy = D.hop; this.grounded = false; this.vis.hop = 1; this.emit("driftStart");
    }
    if (dr.on) {
      if (!driftHeld || this.speed < D.minSpeed * 0.7 || brk > 0.6) {
        const st = dr.stage; dr.on = false; dr.t = 0; dr.stage = 0;
        if (st > 0 && this.speed > D.minSpeed * 0.7 && brk <= 0.6) this.giveBoost(K.boost.drift[st - 1], st, "driftBoost");
        else this.emit("driftEnd");
      } else {
        const into = -steer * dr.dir; // +1 = steering tighter into the drift
        dr.t += dt * (0.7 + 0.55 * Math.max(0, into)) * (this.grounded ? 1 : 0.6);
        const ns = dr.t >= D.stages[2] ? 3 : dr.t >= D.stages[1] ? 2 : dr.t >= D.stages[0] ? 1 : 0;
        if (ns > dr.stage) { dr.stage = ns; this.emit("stage", ns); }
      }
    }
    this.prevDrift = inp.drift;

    // ----- speed
    const air = !this.grounded;
    if (!air) {
      if (thr > 0 && this.speed > -1) {
        if (this.speed < top) this.speed += K.accel * c.accel * thr * (1 - 0.62 * Math.pow(Math.max(0, this.speed) / top, 2)) * dt;
        if (this.boostT > 0) this.speed += this.boostPush * dt;
      }
      if (brk > 0) {
        if (this.speed > 0.5) this.speed -= K.brake * brk * dt;
        else if (thr < 0.1 || A.autoGas) this.speed = Math.max(-K.reverseTop, this.speed - 14 * brk * dt);
      }
      if (thr === 0 && brk === 0) { const dec = (K.drag * Math.abs(this.speed) + 2.2) * dt; this.speed = Math.abs(this.speed) <= dec ? 0 : this.speed - Math.sign(this.speed) * dec; }
      this.speed -= q.grade * K.gravity * 0.22 * dt; // uphill slows a little, downhill speeds up a little
    } else if (this.boostT > 0) this.speed += this.boostPush * 0.5 * dt;
    if (this.speed > top) this.speed -= (this.speed - top) * (grass ? 2.4 : 1.4) * dt;

    // ----- steering
    const spdF = clamp(Math.abs(this.speed) / 7, 0, 1);
    const hiF = clamp(Math.abs(this.speed) / (K.top * c.speed), 0, 1);
    let rate = (K.steerLow + (K.steerHigh - K.steerLow) * hiF) * c.handling * spdF * (A.steerSmooth || 1);
    if (this.isPlayer) rate *= 1 - (1 - (A.fastSteer ?? 1)) * hiF * hiF; // calmer steering at high speed in easier modes
    let target = -steer * rate * Math.sign(this.speed || 1);
    if (dr.on) {
      const into = -steer * dr.dir;
      target = dr.dir * (D.base + D.range * into) * c.handling * clamp(this.speed / 16, 0.4, 1);
    }
    if (air) target *= K.airControl;
    this.yawRate += (target - this.yawRate) * Math.min(1, K.steerResponse * dt);
    this.yaw = wrapA(this.yaw + this.yawRate * dt);

    // ----- sideways slide (bumps and drifting push sideways; grip pulls it back to zero)
    const vlT = dr.on ? dr.dir * 2.0 : 0;
    let grip = K.grip * c.traction * (grass ? 0.7 : 1) * (air ? 0.15 : 1) * (this.gripMul || 1);
    if (this.slickT > 0) { grip *= 0.12; this.yawRate += Math.sin(this.wob * 9) * 1.2 * dt; } // oil: slides for a moment
    this.vl += (vlT - this.vl) * (1 - Math.exp(-grip * dt));

    // ----- move
    const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw), rx = -nfz, rz = nfx;
    this.x += (nfx * this.speed + rx * this.vl) * dt;
    this.z += (nfz * this.speed + rz * this.vl) * dt;
    t.query(this.x, this.z, this.ti, this.y, q); this.ti = q.i;

    // ----- walls (stadium barriers along both sides)
    const R = K.radius;
    const lim = q.d > 0 ? q.wallR - R : -(q.wallL - R);
    if (Math.abs(q.d) > Math.abs(lim)) {
      const side = Math.sign(q.d), pen = Math.abs(q.d) - Math.abs(lim);
      this.x -= q.rx * pen * side; this.z -= q.rz * pen * side;
      let vx = nfx * this.speed + rx * this.vl, vz = nfz * this.speed + rz * this.vl;
      const nx = q.rx * side, nz = q.rz * side; const vn = vx * nx + vz * nz;
      if (vn > 0) {
        const vmag = Math.hypot(vx, vz) || 1;
        vx -= nx * vn * 1.25; vz -= nz * vn * 1.25;
        const loss = (this.isPlayer ? A.wallLoss : 0.2) * clamp(vn / vmag * 2, 0, 1);
        vx *= 1 - loss; vz *= 1 - loss;
        this.speed = vx * nfx + vz * nfz; this.vl = clamp(vx * rx + vz * rz, -6, 6);
        // turn the nose back along the wall so the kart doesn't stick
        const tyaw = Math.atan2(q.tx, q.tz) + (Math.cos(this.yaw - Math.atan2(q.tx, q.tz)) < 0 ? Math.PI : 0);
        this.yaw = wrapA(this.yaw + wrapA(tyaw - this.yaw) * clamp(0.18 + (this.isPlayer ? A.wallGuard : 0.3) * 0.35, 0, 0.6) * clamp(vn / 4, 0, 1));
        this.yawRate *= 0.3;
        if (vn > 2 && this.wallT > 0.25) { this.emit("wall", clamp(vn / 14, 0, 1)); this.wallT = 0; }
        if (dr.on && vn > 7) { dr.on = false; dr.t = 0; dr.stage = 0; this.emit("driftEnd"); }
      }
      t.query(this.x, this.z, this.ti, this.y, q); this.ti = q.i;
    }

    // ----- up and down: follow the ground, fly off ramps, land
    const gy = q.y;
    if (this.grounded) {
      const maxDrop = Math.abs(this.speed) * dt * 0.38 + 0.012;
      if (gy >= this.y - maxDrop) { this.vy = clamp((gy - this.y) / dt, -30, 30); this.y = gy; }
      else { this.grounded = false; this.airT = 0; this.emit("jump"); }
    }
    if (!this.grounded) {
      this.vy -= K.gravity * dt; this.y += this.vy * dt; this.airT += dt;
      if (this.y <= gy) {
        const hit = -this.vy; this.y = gy; this.vy = 0; this.grounded = true;
        if (this.airT > 0.5) { this.giveBoost(K.boost.land, 1, "landBoost"); }
        if (hit > 3) this.emit("land", clamp(hit / 14, 0, 1));
        this.vis.bounceV -= Math.min(hit, 12) * 0.35;
        this.airT = 0;
      }
      if (this.y < gy - 12) this.recover();
    }

    // ----- stuck / wrong way checks
    this.wrongT = (along < -0.25 && Math.abs(this.speed) > 4) ? this.wrongT + dt : Math.max(0, this.wrongT - dt * 2);
    this.stuckT = (thr > 0.5 && Math.abs(this.speed) < 2.5) ? this.stuckT + dt : 0;
    const auto = this.isPlayer ? A.autoRecover : true;
    if (auto && (this.stuckT > 2.6 || this.wrongT > 4.5)) this.recover();

    this.updateVisuals(dt, steer);
  }

  // Looks only: body swing while drifting, lean, wheel spin, suspension bounce
  updateVisuals(dt, steer) {
    const v = this.vis, dr = this.drift, K = KART;
    const slideT = dr.on ? dr.dir * K.drift.slide * (0.75 + 0.25 * clamp(-steer * dr.dir, -1, 1)) : 0;
    v.slide += (slideT - v.slide) * Math.min(1, dt * 7);
    const leanT = clamp(-this.yawRate * this.speed * 0.012, -0.12, 0.12);
    v.lean += (leanT - v.lean) * Math.min(1, dt * 6);
    v.steer += (steer * 0.5 - v.steer) * Math.min(1, dt * 14);
    v.spin += this.speed * dt / 0.28;
    // spring for the bounce of the suspension
    v.bounceV += (-v.bounce * 160 - v.bounceV * 14) * dt; v.bounce += v.bounceV * dt;
    v.bounce = clamp(v.bounce, -0.12, 0.12);
    v.hop = Math.max(0, v.hop - dt * 4);
    // the ground's tilt (banking and hills) for drawing
    const q = this.q;
    const bank = this.grounded ? q.bank : 0, grade = this.grounded ? q.grade : 0;
    // up vector from the road plane: tilt sideways by banking (across the track) and forward by grade (along it)
    let ux = -q.rx * bank - q.tx * grade, uz = -q.rz * bank - q.tz * grade, uy = 1;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const k = Math.min(1, dt * (this.grounded ? 12 : 3));
    v.upX += (ux - v.upX) * k; v.upY += (uy - v.upY) * k; v.upZ += (uz - v.upZ) * k;
  }
}

// Kart-to-kart bumps: push apart and share speed. Gentle, so nobody spins out.
export function collideKarts(karts) {
  const R2 = KART.radius * 2;
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) {
    const a = karts[i], b = karts[j];
    if (a.recoverT > 0 || b.recoverT > 0 || a.locked || b.locked) continue;
    const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y;
    if (Math.abs(dy) > 1.6) continue;
    const d2 = dx * dx + dz * dz; if (d2 >= R2 * R2 || d2 < 1e-6) continue;
    const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, pen = R2 - d;
    const ma = a.cls.weight, mb = b.cls.weight, ta = mb / (ma + mb), tb = ma / (ma + mb);
    a.x -= nx * pen * ta; a.z -= nz * pen * ta; b.x += nx * pen * tb; b.z += nz * pen * tb;
    const va = vel(a), vb = vel(b);
    const rel = (vb[0] - va[0]) * nx + (vb[1] - va[1]) * nz;
    if (rel < 0) {
      const j = -(1 + 0.35) * rel / (1 / ma + 1 / mb);
      va[0] -= j * nx / ma; va[1] -= j * nz / ma; vb[0] += j * nx / mb; vb[1] += j * nz / mb;
      setVel(a, va); setVel(b, vb);
      const s = Math.min(1, -rel / 10);
      if (s > 0.12) { a.emit("bump", s); b.emit("bump", s); }
    }
  }
}
function vel(k) { const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw); return [fx * k.speed - fz * k.vl, fz * k.speed + fx * k.vl]; }
function setVel(k, v) {
  const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw);
  k.speed = v[0] * fx + v[1] * fz;
  k.vl = clamp(v[0] * -fz + v[1] * fx, -7, 7);
}

// Boost pads, turbo cells and slipstream, checked every step for every kart.
export function trackPickups(karts, track, cellsState, dt) {
  const L = track.length;
  for (const k of karts) {
    if (k.locked) continue;
    const q = k.q;
    if (k.grounded && k.padCD <= 0) for (const p of track.pads) {
      let ds = q.s - p.s; if (ds < -L / 2) ds += L; if (ds > L / 2) ds -= L;
      if (ds >= -0.5 && ds <= p.len && Math.abs(q.d - p.d) < p.w / 2 + 0.4) { k.giveBoost(KART.boost.pad, 2, "pad"); k.padCD = 0.5; break; }
    }
    for (const c of cellsState) {
      if (c.wait > 0) continue;
      const dx = k.x - c.x, dz = k.z - c.z, dy = k.y + 0.6 - c.y;
      if (dx * dx + dz * dz < 5.3 && Math.abs(dy) < 2.4 && k.cells < KART.maxCells) { k.cells++; c.wait = 6; k.emit("cell", k.cells); }
    }
    // slipstream: stay right behind another kart to earn a small boost
    k.inSlip = false;
    if (k.speed > 16 && k.slipCD <= 0) {
      const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw);
      for (const o of karts) {
        if (o === k || o.speed < 14) continue;
        const rx = o.x - k.x, rz = o.z - k.z;
        const al = rx * fx + rz * fz, lat = Math.abs(rx * -fz + rz * fx);
        if (al > 2.5 && al < KART.slipRange * (k.beaconT > 0 ? 2 : 1) && lat < 2.0 + al * 0.04 + (k.beaconT > 0 ? 1 : 0)) { k.inSlip = true; break; }
      }
    }
    k.slipT = k.inSlip ? k.slipT + dt * (k.beaconT > 0 ? 3 : 1) : Math.max(0, k.slipT - dt * 1.5);
    if (k.slipT > KART.slipNeed) { k.slipT = 0; k.slipCD = 1.8; k.giveBoost(KART.boost.slip, 1, "slip"); }
  }
  for (const c of cellsState) if (c.wait > 0) c.wait -= dt;
}
