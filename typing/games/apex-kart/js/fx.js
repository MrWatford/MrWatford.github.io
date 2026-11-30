// Apex Kart Racing — visual effects: drift sparks, boost flames, tire smoke, dust, skid marks,
// speed streaks and the floating turbo cells. Particles live in fixed-size pools (no garbage while racing).
import * as THREE from "../lib/three.module.min.js";
import * as TX from "./textures.js";
import { TIME } from "./scenery.js";

const V3 = THREE.Vector3;
export const SPARK_COLORS = [0x000000, 0x39b6ff, 0xff9a1a, 0xd04dff]; // drift charge 1 blue, 2 orange, 3 purple

class Particles {
  constructor(scene, max, tex, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.life = new Float32Array(max); this.age = new Float32Array(max); this.size = new Float32Array(max); this.grow = new Float32Array(max); this.drag = new Float32Array(max); this.grav = new Float32Array(max); this.alpha = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", this.aPos); g.setAttribute("color", this.aCol); g.setAttribute("size", this.aSize);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, scale: { value: 600 } }, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false,
      vertexShader: "attribute float size; attribute vec4 color; uniform float scale; varying vec4 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(size * scale / max(0.1, -mv.z), 42.0); gl_Position = projectionMatrix * mv; }",
      fragmentShader: `uniform sampler2D map; varying vec4 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC.rgb${additive ? " * 2.2" : ""}, t.a * vC.a); }`,
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = additive ? 5 : 4; scene.add(this.points);
  }
  emit(p, v, color, o = {}) {
    if (this.n >= this.max) return; const i = this.n++;
    this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([v.x, v.y, v.z], i * 3);
    const c = color.isColor ? color : new THREE.Color(color); this.col.set([c.r, c.g, c.b], i * 3);
    this.life[i] = o.life ?? 0.5; this.age[i] = 0; this.size[i] = o.size ?? 0.2; this.grow[i] = o.grow ?? 0; this.drag[i] = o.drag ?? 1; this.grav[i] = o.grav ?? 0; this.alpha[i] = o.alpha ?? 1;
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) { // remove by swapping in the last particle
        const j = --this.n;
        if (i !== j) for (const a of [this.pos, this.vel, this.col]) { a[i * 3] = a[j * 3]; a[i * 3 + 1] = a[j * 3 + 1]; a[i * 3 + 2] = a[j * 3 + 2]; }
        for (const a of [this.life, this.age, this.size, this.grow, this.drag, this.grav, this.alpha]) a[i] = a[j];
        continue;
      }
      const k = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= k; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt; this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      i++;
    }
    const P = this.aPos.array, C = this.aCol.array, S = this.aSize.array;
    for (let n = 0; n < this.n; n++) {
      P[n * 3] = this.pos[n * 3]; P[n * 3 + 1] = this.pos[n * 3 + 1]; P[n * 3 + 2] = this.pos[n * 3 + 2];
      const t = this.age[n] / this.life[n];
      C[n * 4] = this.col[n * 3]; C[n * 4 + 1] = this.col[n * 3 + 1]; C[n * 4 + 2] = this.col[n * 3 + 2]; C[n * 4 + 3] = this.alpha[n] * (1 - t) * Math.min(1, t * 8 + 0.2);
      S[n] = this.size[n] * (1 + this.grow[n] * t);
    }
    this.points.geometry.setDrawRange(0, this.n);
    this.aPos.needsUpdate = this.aCol.needsUpdate = this.aSize.needsUpdate = true;
  }
  clear() { this.n = 0; this.points.geometry.setDrawRange(0, 0); }
}

// Skid marks: a ring buffer of dark quads laid on the road
class Skids {
  constructor(scene, max = 1600) {
    this.max = max; this.i = 0;
    const g = new THREE.BufferGeometry();
    this.p = new THREE.BufferAttribute(new Float32Array(max * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.a = new THREE.BufferAttribute(new Float32Array(max * 4), 1).setUsage(THREE.DynamicDrawUsage);
    const idx = new Uint32Array(max * 6); for (let q = 0; q < max; q++) idx.set([q * 4, q * 4 + 2, q * 4 + 1, q * 4 + 1, q * 4 + 2, q * 4 + 3], q * 6);
    g.setAttribute("position", this.p); g.setAttribute("alpha", this.a); g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      vertexShader: "attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(0.03, 0.03, 0.035, vA * 0.55); }" });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
    this.last = new Map();
  }
  add(key, p, side, width = 0.24, strength = 1) { // p = wheel contact point; side = vector across the kart
    const prev = this.last.get(key); this.last.set(key, { x: p.x, y: p.y, z: p.z, sx: side.x, sz: side.z });
    if (!prev || (p.x - prev.x) ** 2 + (p.z - prev.z) ** 2 > 9) return;
    if ((p.x - prev.x) ** 2 + (p.z - prev.z) ** 2 < 0.04) { this.last.set(key, prev); return; }
    const q = this.i++ % this.max, A = this.p.array, B = this.a.array, w = width / 2;
    const pts = [[prev.x + prev.sx * w, prev.y + 0.02, prev.z + prev.sz * w], [prev.x - prev.sx * w, prev.y + 0.02, prev.z - prev.sz * w], [p.x + side.x * w, p.y + 0.02, p.z + side.z * w], [p.x - side.x * w, p.y + 0.02, p.z - side.z * w]];
    pts.forEach((v, j) => { A.set(v, (q * 4 + j) * 3); B[q * 4 + j] = strength; });
    this.p.needsUpdate = this.a.needsUpdate = true;
  }
  lift(key) { this.last.delete(key); }
  clear() { this.a.array.fill(0); this.a.needsUpdate = true; this.last.clear(); }
}

export class FX {
  constructor(scene, gfx) {
    this.scene = scene; this.q = gfx.particles;
    this.glow = new Particles(scene, Math.round(2200 * gfx.particles) + 200, TX.glowDot(), true);
    this.smoke = new Particles(scene, Math.round(900 * gfx.particles) + 100, TX.smokePuff(), false);
    this.skids = new Skids(scene);
    this.acc = new Map();
    this.tmp = new V3(); this.tmp2 = new V3(); this.c = new THREE.Color();
    this.flames = new Map(); // per kart: two cone meshes on the exhausts
    this.flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: TIME, col: { value: new THREE.Color(0x66b8ff) }, power: { value: 1 } },
      vertexShader: "varying vec2 vUv; varying float vY; void main(){ vUv = uv; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float time; uniform vec3 col; uniform float power; varying vec2 vUv; varying float vY; void main(){ float t = clamp(1.0 - vUv.y, 0.0, 1.0); float flick = 0.75 + 0.25 * sin(time * 60.0 + vUv.x * 20.0); float edge = 1.0 - abs(vUv.x * 2.0 - 1.0); vec3 c = mix(vec3(0.85, 0.95, 1.0), col, smoothstep(0.9, 0.45, t)); gl_FragColor = vec4(c * 1.7 * flick, t * t * power * 0.85); }" });
  }

  // called every rendered frame for every kart
  kart(model, k, dt, camPos) {
    const u = model.userData, dr = k.drift;
    model.updateMatrixWorld();
    const mw = model.matrixWorld, sx = new V3(1, 0, 0).transformDirection(mw);
    const dist2 = camPos ? model.position.distanceToSquared(camPos) : 0, near = dist2 < 70 * 70, far = dist2 > 140 * 140;
    const rate = this.q * (near ? 1 : 0.35);
    const back = new V3(0, 0, -1).transformDirection(mw);
    // ---- drift sparks from the rear wheels, coloured by charge
    if (dr.on && k.grounded && !far) {
      const col = SPARK_COLORS[dr.stage] || 0xfff2c0;
      const n = this.count(k.id + "s", (dr.stage ? 150 + dr.stage * 40 : 45) * rate * dt);
      for (let i = 0; i < n; i++) {
        const outer = dr.dir > 0 ? -1 : 1; // sparks fly from both rear wheels, more from the outside
        const side = Math.random() < 0.65 ? outer : -outer;
        const p = this.tmp.set(side * u.rearX, 0.08, u.rearZ - 0.1).applyMatrix4(mw);
        const v = this.tmp2.copy(back).multiplyScalar(3 + Math.random() * 5).addScaledVector(sx, side * (1 + Math.random() * 3)); v.y = 1.5 + Math.random() * 3.5;
        this.glow.emit(p, v, dr.stage ? col : 0xffd890, { life: 0.22 + Math.random() * 0.28, size: dr.stage === 3 ? 0.26 : dr.stage === 2 ? 0.21 : 0.16, drag: 2, grav: 14 });
      }
      // smoke from the tires
      const ns = this.count(k.id + "m", 16 * rate * dt);
      for (let i = 0; i < ns; i++) { const side = Math.random() < 0.5 ? 1 : -1; const p = this.tmp.set(side * u.rearX, 0.2, u.rearZ).applyMatrix4(mw); const v = this.tmp2.copy(back).multiplyScalar(1 + Math.random() * 2); v.y = 0.6 + Math.random(); this.smoke.emit(p, v, 0xdedede, { life: 0.9 + Math.random() * 0.6, size: 0.7, grow: 3, drag: 1.5, alpha: 0.32 }); }
    }
    // ---- dust when on grass
    if (k.surface === "grass" && k.grounded && Math.abs(k.speed) > 6 && !far) {
      const n = this.count(k.id + "d", 20 * rate * dt);
      for (let i = 0; i < n; i++) { const side = Math.random() < 0.5 ? 1 : -1; const p = this.tmp.set(side * u.rearX, 0.15, u.rearZ).applyMatrix4(mw); const v = this.tmp2.copy(back).multiplyScalar(2 + Math.random() * 2); v.y = 1 + Math.random() * 1.5; this.smoke.emit(p, v, 0x9a8460, { life: 0.8, size: 0.8, grow: 2.5, drag: 1.4, alpha: 0.38 }); }
    }
    // ---- skid marks while drifting or braking hard
    const skidding = k.grounded && ((dr.on && Math.abs(k.speed) > 8) || (k.input.brake > 0.6 && k.speed > 12));
    for (const side of [1, -1]) {
      const key = k.id + "k" + side;
      if (skidding && !far) { const p = this.tmp.set(side * u.rearX, 0.0, u.rearZ).applyMatrix4(mw); this.skids.add(key, p, sx, 0.26, dr.on ? 0.9 : 0.6); }
      else this.skids.lift(key);
    }
    // ---- boost flames from the exhausts
    let fl = this.flames.get(model);
    if (!fl) {
      fl = u.exhausts.map((e) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1, 10, 1, true), this.flameMat.clone()); m.material.userData.own = true; m.geometry.translate(0, 0.5, 0); m.geometry.rotateX(-Math.PI / 2); m.position.copy(e); m.frustumCulled = false; model.userData.chassis.add(m); return m; });
      this.flames.set(model, fl);
    }
    const boosting = k.boostT > 0;
    const lvl = k.boostLevel || 1;
    for (const m of fl) {
      const pw = boosting ? 1 : (k.input.throttle > 0.5 && k.speed < 12 ? 0.25 : 0.0);
      m.visible = pw > 0.01;
      m.material.uniforms.power.value = pw;
      m.material.uniforms.col.value.set(boosting ? (k.boostColor ?? (lvl >= 3 ? 0xc84dff : lvl === 2 ? 0x46b0ff : 0x3a9aff)) : 0xff8a30); // garage can pick the boost colour
      const len = boosting ? 0.55 + lvl * 0.22 + Math.random() * 0.18 : 0.3;
      m.scale.set(0.8 + lvl * 0.15, 0.8 + lvl * 0.15, len);
    }
    if (boosting && near) {
      const n = this.count(k.id + "f", 50 * rate * dt);
      for (let i = 0; i < n; i++) { const e = u.exhausts[i % u.exhausts.length]; const p = this.tmp.copy(e).applyMatrix4(mw); const v = this.tmp2.copy(back).multiplyScalar(6 + Math.random() * 4); v.y += 0.5; this.glow.emit(p, v, k.boostColor ?? (lvl >= 3 ? 0xc84dff : 0x3aa8ff), { life: 0.14 + Math.random() * 0.1, size: 0.14, drag: 3 }); }
    }
  }
  count(key, amount) { const a = (this.acc.get(key) || 0) + amount; const n = Math.floor(a); this.acc.set(key, a - n); return n; }

  burst(p, color, n = 30, o = {}) { // landing dust, pickups, wall hits
    n = Math.round(n * this.q);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (o.speed || 4) * (0.4 + Math.random()); (o.smoke ? this.smoke : this.glow).emit(p, new V3(Math.cos(a) * s, (o.up ?? 2) * Math.random() + 0.5, Math.sin(a) * s), color, { life: o.life || 0.5, size: o.size || 0.2, grow: o.grow || 0, drag: 2, grav: o.grav ?? 6, alpha: o.alpha ?? 1 }); }
  }

  // streaks flying past the camera during boosts (subtle; turned off by reduced motion)
  speedLines(cam, strength, dt) {
    if (strength <= 0.01) return;
    const n = this.count("lines", 60 * strength * dt * this.q);
    const f = new V3(); cam.getWorldDirection(f);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 2.2 + Math.random() * 2.5;
      const right = new V3().crossVectors(f, cam.up).normalize(), up = new V3().crossVectors(right, f);
      const p = cam.position.clone().addScaledVector(f, 10 + Math.random() * 6).addScaledVector(right, Math.cos(a) * r * 1.6).addScaledVector(up, Math.sin(a) * r);
      this.glow.emit(p, f.clone().multiplyScalar(-55), 0xcfe6ff, { life: 0.22, size: 0.05, alpha: 0.35 * strength });
    }
  }

  update(dt) { this.glow.update(dt); this.smoke.update(dt); }
  clear() { this.glow.clear(); this.smoke.clear(); this.skids.clear(); this.flames = new Map(); this.acc.clear(); }
}

// Floating turbo cells (blue crystals in a ring)
export function buildCells(scene, cells) {
  const g = new THREE.Group(); scene.add(g);
  const crystal = new THREE.MeshStandardMaterial({ color: 0x9ae6ff, emissive: 0x1aa8ff, emissiveIntensity: 2.2, metalness: 0.3, roughness: 0.15, transparent: true, opacity: 0.92 });
  const ringM = new THREE.MeshStandardMaterial({ color: 0xffc23a, emissive: 0xffa010, emissiveIntensity: 1.4, metalness: 0.8, roughness: 0.25 });
  const list = cells.map((c) => {
    const o = new THREE.Group(); o.position.set(c.x, c.y, c.z);
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), crystal); m.scale.y = 1.4; o.add(m);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 24), ringM); o.add(r);
    g.add(o); return { o, m, r, c };
  });
  return {
    update(t) { for (const it of list) { const vis = it.c.wait <= 0; it.o.visible = vis; it.m.rotation.y = t * 2; it.r.rotation.x = t * 1.3; it.r.rotation.y = t * 0.9; it.o.position.y = it.c.y + Math.sin(t * 2 + it.c.x) * 0.15; } },
  };
}
