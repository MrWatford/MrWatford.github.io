// Roblux — third-person orbit camera. Smooth follow, bounded zoom, pulls in when walls or terrain
// are between the camera and the player, gently recenters behind the player while moving (optional),
// and snaps instantly after teleports. Also drives scripted shots (title flyover, portal previews).
import * as THREE from "../../lib/three.module.min.js";
import { CAMERA } from "../config.js";

const _t = new THREE.Vector3(), _d = new THREE.Vector3(), _want = new THREE.Vector3();

export class FollowCamera {
  constructor(camera, physics) {
    this.cam = camera; this.phys = physics;
    this.yaw = 0; this.pitch = CAMERA.pitch; this.dist = CAMERA.distance; this.curDist = this.dist;
    this.target = new THREE.Vector3(); this.pos = new THREE.Vector3(); this.idle = 0; this.shake = 0;
    this.script = null; // {update(t) -> {pos, look}} for cinematic shots
  }
  snap(p, yaw) { this.target.set(p.x, p.y + CAMERA.height, p.z); if (yaw != null) this.yaw = yaw + Math.PI; this.curDist = this.dist; this._place(1); }
  input(d, settings) {
    const s = CAMERA.sensitivity * (settings.sensitivity || 1);
    this.yaw -= d.dx * s; this.pitch += d.dy * s * (settings.invertY ? -1 : 1);
    this.pitch = Math.max(CAMERA.minPitch, Math.min(CAMERA.maxPitch, this.pitch));
    if (d.zoom) this.dist = Math.max(CAMERA.minDist, Math.min(CAMERA.maxDist, this.dist + d.zoom * 0.8));
    if (d.dx || d.dy) this.idle = 0;
  }
  // p = interpolated player feet position, moving = player speed, faceYaw = body yaw
  update(dt, p, speed, faceYaw, settings) {
    this.idle += dt;
    const k = 1 - Math.exp(-CAMERA.follow * dt);
    _want.set(p.x, p.y + CAMERA.height, p.z);
    this.target.x += (_want.x - this.target.x) * k; this.target.z += (_want.z - this.target.z) * k;
    this.target.y += (_want.y - this.target.y) * (1 - Math.exp(-7 * dt)); // softer vertically (jumps don't jerk the view)
    if (Math.abs(this.target.y - _want.y) > 3) this.target.y = _want.y - Math.sign(_want.y - this.target.y) * 3;
    // drift behind the player when running and the mouse hasn't moved for a while
    if (settings.autoCamera !== false && speed > 2 && this.idle > 1.2) { let d = faceYaw + Math.PI - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * 0.9); }
    this._place(dt);
  }
  _place(dt) {
    const cp = Math.cos(this.pitch);
    _d.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    // obstacle check: shorten the arm if something solid is in the way
    const hit = this.phys.raycast(this.target, _d, this.dist + 0.3, "camera");
    const want = hit ? Math.max(0.6, hit.t - 0.35) : this.dist;
    this.curDist = want < this.curDist ? want : this.curDist + (want - this.curDist) * Math.min(1, dt * 4);
    this.pos.copy(this.target).addScaledVector(_d, this.curDist);
    if (this.phys.ground) { const g = this.phys.ground(this.pos.x, this.pos.z) + 0.4; if (this.pos.y < g) this.pos.y = g; }
    this.cam.position.copy(this.pos);
    if (this.shake > 0) { this.cam.position.x += (Math.random() - 0.5) * this.shake; this.cam.position.y += (Math.random() - 0.5) * this.shake; this.shake *= 0.85; }
    _t.copy(this.target); _t.y += 0.15; this.cam.lookAt(_t);
  }
}
