// Roblux — character controller. Camera-relative movement with acceleration, forgiving jumps
// (coyote time + jump buffering + variable height), walkable slopes, step-up, ground snapping,
// moving/rotating platform carry, bounce pads, hazards and checkpoint respawn.
// Used by every world (and later the Creator Lab), so worlds never write their own movement.
import * as THREE from "../../lib/three.module.min.js";
import { MOVE } from "../config.js";

const _n = new THREE.Vector3(), _c = new THREE.Vector3(), _wish = new THREE.Vector3(), _push = new THREE.Vector3(), _gn = new THREE.Vector3();
const list = [];

export class Controller {
  constructor(physics, emit) {
    this.phys = physics; this.emit = emit || (() => {});
    this.pos = new THREE.Vector3(); this.prev = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.prevYaw = 0; this.grounded = false; this.ground = null; this.groundNormal = new THREE.Vector3(0, 1, 0);
    this.coyote = 0; this.buffer = 0; this.jumping = false; this.airTime = 0; this.landTimer = 0; this.landImpact = 0;
    this.stepDist = 0; this.surface = "stone"; this.extForce = new THREE.Vector3(); this.frozen = false;
    this.speed = 0; this.moveAmount = 0; this.sprint = false; this.respawnPoint = { pos: new THREE.Vector3(), yaw: 0 };
    this.carryX = 0; this.carryZ = 0; // speed borrowed from a moving platform when you jump off it
    this.fallTimer = 0; this.lastSafe = new THREE.Vector3(); this.jumpCount = 0; this.blocked = 0;
  }
  teleport(p, yaw = this.yaw) {
    this.pos.copy(p); this.prev.copy(p); this.vel.set(0, 0, 0); this.yaw = this.prevYaw = yaw;
    this.grounded = false; this.ground = null; this.airTime = 0; this.coyote = 0; this.buffer = 0; this.fallTimer = 0;
    this.lastSafe.copy(p);
  }
  setCheckpoint(p, yaw) { this.respawnPoint.pos.copy(p); this.respawnPoint.yaw = yaw; }
  respawn() { this.teleport(this.respawnPoint.pos, this.respawnPoint.yaw); this.emit("respawn"); }

  // input: {x, y (forward), jump (held), jumpPressed, sprint}, camYaw: camera yaw angle
  step(dt, input, camYaw) {
    this.prev.copy(this.pos); this.prevYaw = this.yaw;
    if (this.frozen) { this.vel.set(0, 0, 0); return; }
    const M = MOVE, v = this.vel;

    // ride moving / rotating platforms
    if (this.grounded && this.ground && this.ground.moving) {
      const g = this.ground; this.pos.add(g.delta);
      if (g.dYaw) { const dx = this.pos.x - g.pos.x, dz = this.pos.z - g.pos.z, c = Math.cos(g.dYaw), s = Math.sin(g.dYaw); this.pos.x = g.pos.x + dx * c + dz * s; this.pos.z = g.pos.z - dx * s + dz * c; this.yaw += g.dYaw; }
    }

    // wished direction, relative to the camera
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    _wish.set(fx * input.y + rx * input.x, 0, fz * input.y + rz * input.x);
    const amt = Math.min(1, _wish.length()); if (amt > 0.001) _wish.multiplyScalar(1 / _wish.length());
    this.moveAmount = amt; this.sprint = !!input.sprint;
    const top = (input.sprint ? M.run : M.walk) * amt;

    // horizontal acceleration
    const hv = Math.hypot(v.x, v.z);
    if (this.grounded) {
      const tx = _wish.x * top, tz = _wish.z * top, dx = tx - v.x, dz = tz - v.z, dl = Math.hypot(dx, dz);
      const rate = (amt > 0.01 ? M.accel : M.decel) * dt;
      if (dl <= rate) { v.x = tx; v.z = tz; } else { v.x += dx / dl * rate; v.z += dz / dl * rate; }
    } else {
      if (amt > 0.01) { const back = v.x * _wish.x + v.z * _wish.z < 0, acc = (back ? M.airTurn : M.airAccel) * amt * dt; v.x += _wish.x * acc; v.z += _wish.z * acc; const cap = Math.max(top, hv, M.walk); const n = Math.hypot(v.x, v.z); if (n > cap) { v.x *= cap / n; v.z *= cap / n; } }
      else if (this.extForce.x || this.extForce.z) { const k = Math.max(0, 1 - M.airDrag * dt); v.x *= k; v.z *= k; } // wind still pushes you
      else { const dx = this.carryX - v.x, dz = this.carryZ - v.z, dl = Math.hypot(dx, dz), r = M.airBrake * dt; if (dl <= r) { v.x = this.carryX; v.z = this.carryZ; } else { v.x += dx / dl * r; v.z += dz / dl * r; } }
    }
    // face the movement direction
    if (amt > 0.05) { let d = Math.atan2(_wish.x, _wish.z) - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, M.turnRate * dt); }

    // jumping: buffered press + coyote time, shorter hop when released early
    if (input.jumpPressed) this.buffer = M.buffer; else this.buffer = Math.max(0, this.buffer - dt);
    this.coyote = this.grounded ? M.coyote : Math.max(0, this.coyote - dt);
    if (this.buffer > 0 && this.coyote > 0) {
      v.y = M.jump; this.buffer = 0; this.coyote = 0; this.grounded = false; this.jumping = true; this.jumpCount++;
      this.carryX = this.carryZ = 0;
      if (this.ground && this.ground.moving) { this.carryX = this.ground.vel.x * 0.8; this.carryZ = this.ground.vel.z * 0.8; v.x += this.carryX; v.z += this.carryZ; }
      this.ground = null; this.emit("jump");
    }
    if (this.jumping && !input.jump && v.y > 0) { v.y *= M.jumpCut; this.jumping = false; }
    if (v.y <= 0) this.jumping = false;

    // gravity + outside forces (wind)
    if (!this.grounded) v.y -= (v.y < 0 ? M.fallGravity : M.gravity) * dt;
    else if (v.y <= 0) v.y = -1.5; // small press into the floor keeps contact every step
    if (this.grounded && this.extForce.y > 0) { this.grounded = false; this.ground = null; if (v.y < 0) v.y = 0; } // updrafts lift you off the floor
    v.addScaledVector(this.extForce, dt);
    if (v.y < -M.maxFall) v.y = -M.maxFall;

    // integrate in small substeps so fast motion cannot tunnel through thin shapes
    const wasGrounded = this.grounded, fallSpeed = -v.y;
    const dist = v.length() * dt, n = Math.max(1, Math.ceil(dist / (M.radius * 0.7)));
    this.grounded = false; let hitGround = null, bounce = 0, hazard = null;
    for (let s = 0; s < n; s++) {
      this.pos.addScaledVector(v, dt / n);
      const r = this.resolve(wasGrounded || s > 0);
      if (r.ground) { hitGround = r.ground; } if (r.bounce) bounce = r.bounce; if (r.hazard) hazard = r.hazard;
    }
    // ground height field
    if (this.phys.ground) {
      const gh = this.phys.ground(this.pos.x, this.pos.z);
      if (this.pos.y <= gh + 0.001) { this.phys.groundNormal(this.pos.x, this.pos.z, _gn); if (_gn.y > M.maxSlope || this.pos.y < gh - 0.05) { this.pos.y = gh; if (v.y < 0) v.y = 0; hitGround = hitGround || "ground"; this.groundNormal.copy(_gn); } }
    }
    // stay glued to the floor when walking down slopes and stairs
    if (!hitGround && wasGrounded && v.y <= 0.01) {
      const snap = this.probeDown(0.45);
      if (snap) { this.pos.y -= snap.t; hitGround = snap.collider; v.y = 0; }
    }
    if (hitGround) {
      this.grounded = true; this.ground = hitGround === "ground" ? null : hitGround;
      this.surface = hitGround === "ground" ? this.phys.groundSurface(this.pos.x, this.pos.z) : hitGround.surface;
      if (!wasGrounded && this.airTime > 0.12) { this.landImpact = Math.min(1, fallSpeed / 22); this.landTimer = 0.22; this.emit("land", { speed: fallSpeed, surface: this.surface }); }
      this.airTime = 0; this.fallTimer = 0; this.carryX = this.carryZ = 0;
      if (!this.ground || !this.ground.moving) this.lastSafe.copy(this.pos);
    } else { this.ground = null; this.airTime += dt; }
    if (bounce) { v.y = bounce; this.grounded = false; this.ground = null; this.jumping = false; this.coyote = 0; this.emit("bounce"); }
    if (hazard) this.emit("hazard", hazard);
    this.landTimer = Math.max(0, this.landTimer - dt);

    // footsteps
    this.speed = Math.hypot(v.x, v.z);
    if (this.grounded && this.speed > 0.6) { this.stepDist += this.speed * dt; const stride = this.speed > 6 ? 1.6 : 1.25; if (this.stepDist > stride) { this.stepDist = 0; this.emit("step", { surface: this.surface, run: this.speed > 6 }); } }
    if (this.pos.y < M.killY) { this.emit("fell"); }
    this.phys.checkTriggers(this.pos, M.height);
  }

  // Push the three body spheres out of every overlapping shape.
  resolve(allowStep) {
    const M = MOVE, r = M.radius, p = this.pos, v = this.vel, out = { ground: null, bounce: 0, hazard: null };
    const offs = [r, M.height * 0.5, M.height - r];
    const min = _c.set(p.x - r - 0.5, p.y - 0.5, p.z - r - 0.5), max = _n.set(p.x + r + 0.5, p.y + M.height + 0.5, p.z + r + 0.5);
    const near = this.phys.near(min.clone(), max.clone(), list);
    for (let it = 0; it < 4; it++) {
      let any = false;
      for (const c of near) {
        if (c.cameraOnly) continue;
        for (let i = 0; i < 3; i++) {
          _c.set(p.x, p.y + offs[i], p.z);
          const depth = c.sphere(_c, r, _push); if (depth <= 0) continue;
          if (c.hazard) { out.hazard = c; }
          if (c.oneWay && (_push.y < 0.5 || v.y > 0.1)) continue;
          // try stepping up onto low ledges instead of stopping
          if (i === 0 && _push.y < M.maxSlope && _push.y > -0.2 && allowStep) {
            const top = c.topAt();
            if (top != null && top - p.y > 0 && top - p.y <= M.stepHeight && this.spaceAt(p.x, top + 0.01, p.z, near)) { p.y = top + 0.01; out.ground = c; any = true; continue; }
          }
          any = true;
          const vn = v.dot(_push);
          if (_push.y > M.maxSlope && i === 0) { // floor: lift straight up so you never slide down walkable slopes
            p.y += (depth + 1e-4) / _push.y;
            if (c.bounce && v.y < 0.5) out.bounce = c.bounce;
            if (v.y < 0) v.y = 0; out.ground = c; this.groundNormal.copy(_push);
          } else {
            p.addScaledVector(_push, depth + 1e-4);
            if (vn < 0) v.addScaledVector(_push, -vn); // slide along walls / ceilings
          }
        }
      }
      if (!any) break;
    }
    return out;
  }
  spaceAt(x, y, z, near) {
    const r = MOVE.radius; for (const off of [r + 0.02, MOVE.height * 0.5, MOVE.height - r]) { _c.set(x, y + off, z); for (const c of near) if (!c.cameraOnly && c.sphere(_c, r * 0.95, _push) > 0) return false; } return true;
  }
  probeDown(max) {
    const o = new THREE.Vector3(this.pos.x, this.pos.y + 0.05, this.pos.z), hits = [];
    let best = null;
    for (const dx of [0, 0.2, -0.2]) for (const dz of dx === 0 ? [0, 0.2, -0.2] : [0]) {
      o.set(this.pos.x + dx, this.pos.y + 0.05, this.pos.z + dz);
      const h = this.phys.raycast(o, new THREE.Vector3(0, -1, 0), max + 0.05, null);
      if (h && h.collider !== "ground" && (!best || h.t < best.t)) best = { t: h.t - 0.05, collider: h.collider };
    }
    void hits; return best && best.t > 0.002 ? best : null;
  }
}
