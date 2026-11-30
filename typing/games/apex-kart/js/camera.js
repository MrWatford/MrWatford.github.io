// Apex Kart Racing — cameras: smooth chase camera (standard/close/far), hood view, TV spectator view.
// The chase camera lags a little behind the kart's turns, looks slightly into corners, widens its view
// at high speed and boosts, and is kept inside the walls and above the ground so it never clips.
import * as THREE from "../lib/three.module.min.js";
import { CAMERAS, KART } from "./config.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class ChaseCam {
  constructor(camera, track) {
    this.cam = camera; this.track = track; this.yaw = 0; this.pos = new V3(); this.look = new V3(); this.h = 0; this.q = {}; this.fov = 64;
    this.tvSpots = [];
    for (let s = 0; s < track.length; s += 110) {
      const side = (Math.floor(s / 110) % 2) ? 1 : -1; const f = track.frameAt(s, side * (track.HW[0] + track.runoff[side < 0 ? 0 : 1] + 7));
      this.tvSpots.push({ s, p: new V3(f.x, f.y + 5.5, f.z) });
    }
    this.shake = 0; this.snap = true;
  }
  reset() { this.snap = true; }

  // k = { x, y, z, yaw, speed, yawRate, boost, up: V3, s }
  update(dt, k, mode = "standard", o = {}) {
    const C = CAMERAS[mode] || CAMERAS.standard, cam = this.cam, T = this.track;
    const reduced = !!o.reduced;
    if (C.tv) { // TV camera: the nearest camera spot just ahead of the kart, zoomed in
      let best = this.tvSpots[0], bd = Infinity;
      for (const sp of this.tvSpots) { let ds = sp.s - k.s; if (ds < -T.length / 2) ds += T.length; if (ds > T.length / 2) ds -= T.length; const sc = ds > -30 ? Math.abs(ds - 25) : 999; if (sc < bd) { bd = sc; best = sp; } }
      cam.position.copy(best.p); this.look.lerp(new V3(k.x, k.y + 0.8, k.z), this.snap ? 1 : Math.min(1, dt * 12)); cam.lookAt(this.look);
      const dist = best.p.distanceTo(this.look); cam.fov = clamp(1800 / Math.max(10, dist), 12, 50); cam.updateProjectionMatrix(); this.snap = false; return;
    }
    if (this.snap) { this.yaw = k.yaw; }
    this.yaw = this.yaw + wrapA(k.yaw - this.yaw) * Math.min(1, dt * (C.hood ? 20 : 5.5));
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const sp = clamp(Math.abs(k.speed) / KART.top, 0, 1.4);
    if (C.hood) {
      const u = k.up || new V3(0, 1, 0);
      cam.position.set(k.x + fx * (0.15 - C.dist) + u.x * C.height, k.y + u.y * C.height, k.z + fz * (0.15 - C.dist) + u.z * C.height);
      this.look.set(k.x + fx * 20, k.y + C.look + 0.2, k.z + fz * 20);
      cam.up.copy(u); cam.lookAt(this.look); cam.up.set(0, 1, 0);
    } else {
      const dist = C.dist * (o.distMul || 1) + sp * 0.5, hgt = C.height * (o.distMul || 1);
      const want = new V3(k.x - fx * dist, k.y + hgt, k.z - fz * dist);
      if (this.snap) { this.pos.copy(want); this.h = want.y; }
      // horizontal follows quickly; height follows more gently so jumps feel smooth
      // horizontal position is locked to the kart (the turn lag comes from the smoothed yaw above), so the kart never drifts away from the camera at speed
      this.pos.x = want.x; this.pos.z = want.z;
      this.h += (want.y - this.h) * Math.min(1, dt * (k.grounded === false ? 3 : 7)); this.pos.y = this.h;
      // keep the camera inside the walls and above the ground
      T.query(this.pos.x, this.pos.z, this.q.i ?? -1, this.pos.y - 2, this.q);
      const lim = (this.q.d > 0 ? this.q.wallR : this.q.wallL) - 0.8;
      if (Math.abs(this.q.d) > lim) { const over = Math.abs(this.q.d) - lim; this.pos.x -= this.q.rx * over * Math.sign(this.q.d); this.pos.z -= this.q.rz * over * Math.sign(this.q.d); }
      const minY = this.q.y + 0.9; if (this.pos.y < minY) { this.pos.y = minY; this.h = Math.max(this.h, minY); }
      cam.position.copy(this.pos);
      // look a little ahead and into the turn
      const lyaw = this.yaw + clamp(k.yawRate || 0, -1.5, 1.5) * 0.1;
      const la = new V3(k.x + Math.sin(lyaw) * 3.5, k.y + C.look, k.z + Math.cos(lyaw) * 3.5);
      if (this.snap) this.look.copy(la); else this.look.lerp(la, Math.min(1, dt * 14));
      cam.lookAt(this.look);
    }
    // field of view widens with speed and boost
    const fovT = C.fov + sp * (reduced ? 3 : 7) + (k.boost ? (reduced ? 2 : 6) : 0);
    this.fov += (fovT - this.fov) * Math.min(1, dt * 3); cam.fov = this.fov;
    // tiny shake on hard landings / wall hits (off with reduced motion)
    if (this.shake > 0 && !reduced) { cam.position.x += (Math.random() - 0.5) * this.shake * 0.25; cam.position.y += (Math.random() - 0.5) * this.shake * 0.25; }
    this.shake = Math.max(0, this.shake - dt * 3);
    cam.updateProjectionMatrix();
    this.snap = false;
  }
}
