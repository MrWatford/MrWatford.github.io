// Arcade flight: point where you want to go. The aircraft banks, levels itself and never needs a rudder.
import * as T from '../lib/three.module.min.js';
import { flightStats } from './roster.js';
const Y = new T.Vector3(0, 1, 0), Zf = new T.Vector3(0, 0, -1), q1 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3();
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const MACH1 = 1225; // the game's Mach-1 line, km/h
export class Craft {
  constructor(id, tune) { this.pos = new T.Vector3(); this.q = new T.Quaternion(); this.vq = new T.Quaternion(); this.f = new T.Vector3(0, 0, -1); this.up = new T.Vector3(0, 1, 0); this.r = new T.Vector3(1, 0, 0); this.vel = new T.Vector3(); this.prev = new T.Vector3(); this.pq = new T.Quaternion(); this.in = { x: 0, y: 0, boost: false, brake: false }; this.type(id, tune); this.reset(0, 500, 0, 0); }
  type(id, tune) { this.id = id; this.s = flightStats(id, tune); }
  reset(x, y, z, yaw, kmh, pitch = 0) { this.pos.set(x, y, z); this.prev.copy(this.pos); this.q.setFromAxisAngle(Y, -yaw).multiply(q1.setFromAxisAngle(v2.set(1, 0, 0), clamp(pitch, -.6, .8))); this.pq.copy(this.q); this.vq.copy(this.q); this.kmh = kmh ?? this.s.cruise; this.sx = this.sy = 0; this.roll = 0; this.rollDir = 0; this.boostK = 0; this.g = 0; this.bank = 0; this.ground = false; this.axes(); }
  axes() { this.f.set(0, 0, -1).applyQuaternion(this.q); this.up.set(0, 1, 0).applyQuaternion(this.q); this.r.set(1, 0, 0).applyQuaternion(this.q); this.vel.copy(this.f).multiplyScalar(this.kmh / 3.6); }
  barrel(dir) { if (this.roll > 0 || this.ground) return false; this.roll = 1; this.rollDir = dir; return true; }
  step(dt) {
    const S = this.s, i = this.in; this.prev.copy(this.pos); this.pq.copy(this.vq); this.sx = damp(this.sx, clamp(i.x, -1, 1), 7.5, dt); this.sy = damp(this.sy, clamp(i.y, -1, 1), 7.5, dt);
    const tgt = (i.boost ? S.boost : i.brake ? S.slow : S.cruise) - this.f.y * (i.boost ? 90 : 130), rate = S.accel * (i.boost ? .62 : i.brake ? 1.25 : .5); this.kmh = damp(this.kmh, tgt, rate, dt); this.boostK = damp(this.boostK, i.boost ? 1 : 0, i.boost ? 5 : 3, dt);
    const slowT = lerp(1.12, .72, ss(520, 1700, this.kmh)), turn = S.turn * slowT * (this.turnK ?? 1); const lvl = Math.sqrt(Math.max(0, 1 - this.f.y * this.f.y)), phi = Math.atan2(-this.r.y, this.up.y); this.bank = phi;
    // pitch
    let py = this.sy * turn * 1.02; if (Math.abs(this.sy) < .06 && Math.abs(this.f.y) < .6 && this.up.y > 0) py -= Math.asin(this.f.y) * .16; this.q.premultiply(q1.setFromAxisAngle(this.r, py * dt));
    // turn around the world's vertical so the nose never drops in a bank
    const yw = (Math.sin(phi) * .62 + this.sx * .55 * Math.sign(this.up.y || 1)) * turn * lvl * (this.up.y < 0 ? .3 : 1); this.q.premultiply(q1.setFromAxisAngle(Y, -yw * dt)); this.axes();
    // roll toward the bank the stick asks for; stay put while pulling through a loop
    const loop = this.up.y < .1 && this.sy > .3; let d = this.sx * 1.16 - phi; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const rr = loop ? 0 : clamp(d * 3.1, -3.4, 3.4) * ss(.12, .45, lvl); this.q.premultiply(q1.setFromAxisAngle(this.f, rr * dt)); this.q.normalize(); this.axes(); this.rollRate = rr;
    this.g = damp(this.g, Math.abs(yw) + Math.abs(py) * 1.1, 6, dt); this.pos.addScaledVector(this.vel, dt);
    let ex = 0; if (this.roll > 0) { const a = this.roll; this.roll = Math.max(0, this.roll - dt / .82); const k = 1 - this.roll, e = k * k * (3 - 2 * k); ex = this.rollDir * e * Math.PI * 2; const side = Math.sin(k * Math.PI) * 34 * this.rollDir * dt; v1.copy(this.f).cross(Y).normalize(); if (v1.lengthSq() > .1) this.pos.addScaledVector(v1, side); if (this.roll === 0) ex = 0; }
    this.vq.copy(this.q).multiply(q1.setFromAxisAngle(Zf, ex)).multiply(q1.setFromAxisAngle(v2.set(1, 0, 0), this.sy * .07)); 
  }
}
// Where does the straight move from a to b touch the ground? Checked every few metres so nothing can pass through.
export function sweep(height, a, b, pad) { const L = a.distanceTo(b), n = Math.max(1, Math.ceil(L / 6)); for (let i = 1; i <= n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t, h = Math.max(0, height(x, z)); if (y - pad < h) return { t, h }; } return null; }
// did the move a->b pass through the ring?
export function throughRing(a, b, p, d, r) { const A = v1.copy(a).sub(p).dot(d), B = v2.copy(b).sub(p).dot(d); if (A > 0 === B > 0 && Math.abs(B) > .01) return a.distanceTo(p) < r * .3; const t = A / (A - B || 1), x = a.x + (b.x - a.x) * t - p.x, y = a.y + (b.y - a.y) * t - p.y, z = a.z + (b.z - a.z) * t - p.z; return Math.hypot(x, y, z) < r; }
