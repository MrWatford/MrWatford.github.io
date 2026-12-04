// Roblux — collision world. No physics library: the world is a set of simple solid shapes
// (oriented boxes and upright cylinders) plus an optional ground height function. The player is a
// capsule approximated by three stacked spheres; each fixed step pushes the spheres out of every shape
// they overlap, which gives walls, floors, ceilings, ramps, steps and moving platforms.
import * as THREE from "../../lib/three.module.min.js";

const _v = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Vector3(), _n = new THREE.Vector3();
const CELL = 8;

let NEXT_ID = 1;
export class Collider {
  // opts: { type:'box'|'cyl', pos, half (box), quat (box), radius, height (cyl, pos = bottom center),
  //         surface:'stone'|'grass'|'wood'|'metal'|'cloud', bounce, hazard, tag, enabled, oneWay }
  constructor(o) {
    this.id = NEXT_ID++;
    this.type = o.type || "box";
    this.pos = (o.pos || new THREE.Vector3()).clone();
    this.half = (o.half || new THREE.Vector3(0.5, 0.5, 0.5)).clone();
    this.quat = (o.quat || new THREE.Quaternion()).clone();
    this.inv = this.quat.clone().invert();
    this.radius = o.radius || 0.5; this.height = o.height || 1;
    this.surface = o.surface || "stone";
    this.bounce = o.bounce || 0; this.hazard = !!o.hazard; this.tag = o.tag || null; this.data = o.data || null;
    this.enabled = o.enabled !== false; this.moving = !!o.moving; this.cameraOnly = !!o.cameraOnly;
    this.upright = Math.abs(this.quat.x) < 1e-4 && Math.abs(this.quat.z) < 1e-4; // only yaw rotation
    this.delta = new THREE.Vector3(); this.dYaw = 0; this.vel = new THREE.Vector3();
    this.aabb = new THREE.Box3(); this.updateAABB();
  }
  setTransform(pos, quat) {
    if (pos) this.pos.copy(pos);
    if (quat) { this.quat.copy(quat); this.inv.copy(quat).invert(); this.upright = Math.abs(quat.x) < 1e-4 && Math.abs(quat.z) < 1e-4; }
    this.updateAABB();
  }
  updateAABB() {
    if (this.type === "cyl") { this.aabb.min.set(this.pos.x - this.radius, this.pos.y, this.pos.z - this.radius); this.aabb.max.set(this.pos.x + this.radius, this.pos.y + this.height, this.pos.z + this.radius); return; }
    const h = this.half, e = new THREE.Vector3(); const m = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(this.quat));
    const a = m.elements; // column-major
    e.x = Math.abs(a[0]) * h.x + Math.abs(a[3]) * h.y + Math.abs(a[6]) * h.z;
    e.y = Math.abs(a[1]) * h.x + Math.abs(a[4]) * h.y + Math.abs(a[7]) * h.z;
    e.z = Math.abs(a[2]) * h.x + Math.abs(a[5]) * h.y + Math.abs(a[8]) * h.z;
    this.aabb.min.copy(this.pos).sub(e); this.aabb.max.copy(this.pos).add(e);
  }
  // Top surface height under a world xz point (for step-up); null if not an upright shape.
  topAt() { if (this.type === "cyl") return this.pos.y + this.height; return this.upright ? this.pos.y + this.half.y : null; }
  // Sphere overlap: returns depth (>0) and writes the push normal into out, else 0.
  sphere(c, r, out) {
    if (this.type === "cyl") {
      const y0 = this.pos.y, y1 = y0 + this.height;
      const dx = c.x - this.pos.x, dz = c.z - this.pos.z, dist = Math.hypot(dx, dz);
      const qy = Math.min(y1, Math.max(y0, c.y));
      let qx = dx, qz = dz; if (dist > this.radius) { qx = dx / dist * this.radius; qz = dz / dist * this.radius; }
      if (dist <= this.radius && c.y > y0 && c.y < y1) { // center inside: push out the shortest way
        const side = this.radius - dist, up = y1 - c.y, down = c.y - y0;
        if (up <= side && up <= down) { out.set(0, 1, 0); return up + r; }
        if (down <= side) { out.set(0, -1, 0); return down + r; }
        if (dist < 1e-6) out.set(1, 0, 0); else out.set(dx / dist, 0, dz / dist); return side + r;
      }
      out.set(dx - qx, c.y - qy, dz - qz); const d = out.length();
      if (d >= r || d < 1e-9) return 0; out.multiplyScalar(1 / d); return r - d;
    }
    _l.copy(c).sub(this.pos).applyQuaternion(this.inv);
    const h = this.half;
    _q.set(Math.max(-h.x, Math.min(h.x, _l.x)), Math.max(-h.y, Math.min(h.y, _l.y)), Math.max(-h.z, Math.min(h.z, _l.z)));
    _n.copy(_l).sub(_q); const d = _n.length();
    if (d > 1e-9) { if (d >= r) return 0; out.copy(_n).multiplyScalar(1 / d).applyQuaternion(this.quat); return r - d; }
    // center inside the box: push out along the nearest face
    const px = h.x - Math.abs(_l.x), py = h.y - Math.abs(_l.y), pz = h.z - Math.abs(_l.z);
    if (py <= px && py <= pz) { out.set(0, Math.sign(_l.y) || 1, 0); out.applyQuaternion(this.quat); return py + r; }
    if (px <= pz) { out.set(Math.sign(_l.x) || 1, 0, 0); out.applyQuaternion(this.quat); return px + r; }
    out.set(0, 0, Math.sign(_l.z) || 1); out.applyQuaternion(this.quat); return pz + r;
  }
  // Ray hit distance (or Infinity). dir must be normalized.
  ray(o, dir, max) {
    if (this.type === "cyl") {
      let best = Infinity; const ox = o.x - this.pos.x, oz = o.z - this.pos.z, y0 = this.pos.y, y1 = y0 + this.height;
      const a = dir.x * dir.x + dir.z * dir.z, b = 2 * (ox * dir.x + oz * dir.z), cc = ox * ox + oz * oz - this.radius * this.radius;
      if (a > 1e-9) { const disc = b * b - 4 * a * cc; if (disc >= 0) { const t = (-b - Math.sqrt(disc)) / (2 * a); if (t >= 0 && t < best) { const y = o.y + dir.y * t; if (y >= y0 && y <= y1) best = t; } } }
      if (Math.abs(dir.y) > 1e-9) for (const py of [y0, y1]) { const t = (py - o.y) / dir.y; if (t >= 0 && t < best) { const x = ox + dir.x * t, z = oz + dir.z * t; if (x * x + z * z <= this.radius * this.radius) best = t; } }
      if (cc <= 0 && o.y >= y0 && o.y <= y1) best = 0;
      return best <= max ? best : Infinity;
    }
    _l.copy(o).sub(this.pos).applyQuaternion(this.inv); _v.copy(dir).applyQuaternion(this.inv);
    let tmin = 0, tmax = max; const h = this.half;
    for (const k of ["x", "y", "z"]) {
      if (Math.abs(_v[k]) < 1e-9) { if (_l[k] < -h[k] || _l[k] > h[k]) return Infinity; continue; }
      let t1 = (-h[k] - _l[k]) / _v[k], t2 = (h[k] - _l[k]) / _v[k]; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return Infinity;
    }
    return tmin;
  }
}

export class PhysicsWorld {
  constructor() { this.static = []; this.dynamic = []; this.grid = new Map(); this.ground = null; this.groundSurface = null; this.triggers = []; }
  setGround(fn, surfaceFn) { this.ground = fn; this.groundSurface = surfaceFn || (() => "grass"); }
  add(c) {
    if (!(c instanceof Collider)) c = new Collider(c);
    if (c.moving) { this.dynamic.push(c); return c; }
    this.static.push(c);
    const a = c.aabb; for (let x = Math.floor(a.min.x / CELL); x <= Math.floor(a.max.x / CELL); x++) for (let z = Math.floor(a.min.z / CELL); z <= Math.floor(a.max.z / CELL); z++) { const k = x + "," + z; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); }
    return c;
  }
  remove(c) {
    if (!c) return; let i = this.dynamic.indexOf(c); if (i >= 0) { this.dynamic.splice(i, 1); return; }
    i = this.static.indexOf(c); if (i < 0) return; this.static.splice(i, 1);
    for (const list of this.grid.values()) { const k = list.indexOf(c); if (k >= 0) list.splice(k, 1); }
  }
  box(pos, half, opts = {}) { return this.add(new Collider(Object.assign({ type: "box", pos, half }, opts))); }
  cyl(pos, radius, height, opts = {}) { return this.add(new Collider(Object.assign({ type: "cyl", pos, radius, height }, opts))); }
  trigger(t) { this.triggers.push(t); return t; } // {pos, half | radius, onEnter, onExit, inside:false}
  near(min, max, out) {
    out.length = 0; const seen = this._seen || (this._seen = new Set()); seen.clear();
    for (let x = Math.floor(min.x / CELL); x <= Math.floor(max.x / CELL); x++) for (let z = Math.floor(min.z / CELL); z <= Math.floor(max.z / CELL); z++) {
      const list = this.grid.get(x + "," + z); if (!list) continue;
      for (const c of list) if (!seen.has(c.id) && c.enabled && c.aabb.max.y >= min.y && c.aabb.min.y <= max.y && c.aabb.max.x >= min.x && c.aabb.min.x <= max.x && c.aabb.max.z >= min.z && c.aabb.min.z <= max.z) { seen.add(c.id); out.push(c); }
    }
    for (const c of this.dynamic) if (c.enabled && c.aabb.max.y >= min.y && c.aabb.min.y <= max.y && c.aabb.max.x >= min.x && c.aabb.min.x <= max.x && c.aabb.max.z >= min.z && c.aabb.min.z <= max.z) out.push(c);
    return out;
  }
  groundHeight(x, z) { return this.ground ? this.ground(x, z) : -Infinity; }
  groundNormal(x, z, out) { const e = 0.25, h = this.ground; out.set(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize(); return out; }
  // Raycast against all shapes + ground. Returns {t, collider} or null.
  raycast(o, dir, max, ignore) {
    let best = max, hit = null;
    const min = new THREE.Vector3(Math.min(o.x, o.x + dir.x * max), Math.min(o.y, o.y + dir.y * max), Math.min(o.z, o.z + dir.z * max));
    const mx = new THREE.Vector3(Math.max(o.x, o.x + dir.x * max), Math.max(o.y, o.y + dir.y * max), Math.max(o.z, o.z + dir.z * max));
    const list = this.near(min, mx, this._rayList || (this._rayList = []));
    for (const c of list) { if (c === ignore || c.noCamera && ignore === "camera" || c.cameraOnly && ignore !== "camera") continue; const t = c.ray(o, dir, best); if (t < best) { best = t; hit = c; } }
    if (this.ground) { // march the height field
      const steps = Math.ceil(max / 0.5);
      for (let i = 1; i <= steps; i++) { const t = Math.min(best, i * 0.5); const x = o.x + dir.x * t, y = o.y + dir.y * t, z = o.z + dir.z * t; if (y < this.ground(x, z)) { let a = (i - 1) * 0.5, b = t; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (o.y + dir.y * m < this.ground(o.x + dir.x * m, o.z + dir.z * m)) b = m; else a = m; } if (a < best) { best = a; hit = "ground"; } break; } if (t >= best) break; }
    }
    return hit ? { t: best, collider: hit } : null;
  }
  // Move moving colliders' AABBs (worlds call c.setTransform; this keeps velocity for carrying).
  checkTriggers(p, height) {
    for (const t of this.triggers) {
      if (t.enabled === false) continue;
      let inside;
      if (t.radius) inside = Math.hypot(p.x - t.pos.x, p.z - t.pos.z) < t.radius && p.y + height > t.pos.y - (t.hy || 2) && p.y < t.pos.y + (t.hy || 2);
      else inside = Math.abs(p.x - t.pos.x) < t.half.x && Math.abs(p.y + height * 0.5 - t.pos.y) < t.half.y + height * 0.5 && Math.abs(p.z - t.pos.z) < t.half.z;
      if (inside && !t.inside) { t.inside = true; t.onEnter && t.onEnter(t); }
      else if (!inside && t.inside) { t.inside = false; t.onExit && t.onExit(t); }
      if (inside && t.onStay) t.onStay(t);
    }
  }
  clear() { this.static.length = 0; this.dynamic.length = 0; this.grid.clear(); this.triggers.length = 0; this.ground = null; }
}
