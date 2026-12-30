// The four cameras. All of them stay above the ground and keep the way ahead in view.
import * as T from '../lib/three.module.min.js';
import { damp, lerp, clamp, ss } from './flight.js';
export const VIEWS = ['Chase', 'Cockpit', 'Wing', 'Cinematic'];
const Y = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Matrix4(), q = new T.Quaternion();
export class Rig {
  constructor(cam) { this.cam = cam; this.view = 0; this.off = new T.Vector3(); this.up = new T.Vector3(0, 1, 0); this.look = new T.Vector3(0, 0, -1); this.fov = 60; this.shake = 0; this.t = 0; this.vel = new T.Vector3(); this.last = new T.Vector3(); this.first = true; this.ang = .7; }
  cut() { this.first = true; }
  next() { this.view = (this.view + 1) % 4; this.first = true; }
  update(dt, craft, jet, surf, o = {}) {
    const p = jet.g.position, Q = jet.g.quaternion, L = jet.d.L, k = jet.d.camK || 1, C = this.cam, v = this.view, fast = ss(craft.s.cruise, craft.s.boost, craft.kmh); this.t += dt; const portrait = C.aspect < 1; let fov = 58 + fast * 17 + craft.boostK * 4; const first = this.first; this.first = false; C.near = 1;
    if (v === 0) {
      const lv = Math.sqrt(Math.max(0, 1 - craft.f.y * craft.f.y)), kUp = first ? 1 : 1 - Math.exp(-5.5 * dt); a.copy(Y).multiplyScalar(ss(.05, .6, lv) * (craft.up.y > -.2 ? 1 : 0) + .02).addScaledVector(craft.up, .55 + (1 - lv) * 1.4).normalize(); this.up.lerp(a, kUp).normalize(); this.look.lerp(craft.f, first ? 1 : 1 - Math.exp(-6.2 * dt)).normalize();
      const dist = L * (1.14 - fast * .04 - craft.boostK * .06) * (k > 1 ? .82 : 1) * (portrait ? 1.35 : 1), h = L * .315 * (k > 1 ? .8 : 1); a.copy(this.look).multiplyScalar(-dist).addScaledVector(this.up, h); this.off.lerp(a, first ? 1 : 1 - Math.exp(-13 * dt)); C.position.copy(p).add(this.off); b.copy(p).addScaledVector(craft.f, L * 2.2).addScaledVector(this.look, L * 1.4).addScaledVector(this.up, L * .16); m.lookAt(C.position, b, this.up); q.setFromRotationMatrix(m); C.quaternion.copy(q);
    } else if (v === 1) {
      const cn = jet.d.canopy; a.set(0, cn[4] + cn[3] * .56, cn[0] + (cn[1] - cn[0]) * (cn[6] === 2 ? .34 : .42) - jet.d.cg); C.position.copy(a.applyQuaternion(Q).add(p)); q.setFromAxisAngle(a.set(1, 0, 0), -.045 + craft.sy * .05).premultiply(Q); C.quaternion.copy(q); C.quaternion.multiply(q.setFromAxisAngle(Y, -craft.sx * .10)); fov = 68 + fast * 12;
    } else if (v === 2) { const s = jet.d.span; a.set(s * .60, 1.5, L * .40).applyQuaternion(Q).add(p); C.position.copy(a); b.set(-s * .10, .2, -L * 1.5).applyQuaternion(Q).add(p); c.copy(craft.up).lerp(Y, .15).normalize(); m.lookAt(C.position, b, c); C.quaternion.setFromRotationMatrix(m); fov = 62 + fast * 12; }
    else { this.ang += dt * .16; const yaw = Math.atan2(craft.f.x, -craft.f.z), A = yaw + Math.PI * (.62 + .46 * Math.sin(this.ang)), R = L * (1.45 + .25 * Math.sin(this.ang * .7)) * (portrait ? 1.4 : 1); a.set(Math.sin(A) * R, L * (.24 + .22 * Math.sin(this.ang * 1.3)), -Math.cos(A) * R); this.off.lerp(a, first ? 1 : 1 - Math.exp(-4 * dt)); C.position.copy(p).add(this.off); b.copy(p).addScaledVector(craft.f, L * .35); m.lookAt(C.position, b, Y); C.quaternion.setFromRotationMatrix(m); fov = 50 + fast * 8; }
    if (v !== 1) { const g = surf(C.position.x, C.position.z) + 2.6; if (C.position.y < g) C.position.y = g; }
    this.fov = first ? fov : damp(this.fov, fov, 4.5, dt); C.fov = clamp(portrait ? this.fov * 1.22 : this.fov, 40, 104); this.shake = Math.max(0, this.shake - dt * 1.7); const sh = this.shake * this.shake * (o.shake ?? 1); if (sh > .0005) { const t = this.t * 31; C.quaternion.multiply(q.set(Math.sin(t * 1.3) * .008 * sh, Math.sin(t * 1.7 + 2) * .008 * sh, Math.sin(t) * .01 * sh, 1).normalize()); }
    if (first) this.vel.copy(craft.vel); else if (dt > 0) this.vel.subVectors(C.position, this.last).divideScalar(dt); this.last.copy(C.position);
  }
}
