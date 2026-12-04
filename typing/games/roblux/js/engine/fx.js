// Roblux — particles: one pooled point cloud per scene (sparkles, dust puffs, confetti, floating motes).
// Budget scales with the graphics preset; "reduced motion" turns confetti and motes down.
import * as THREE from "../../lib/three.module.min.js";
import { glowSprite } from "./textures.js";

const VS = `attribute float size; attribute vec4 col; varying vec4 vC; uniform float scale;
void main(){ vC = col; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FS = `uniform sampler2D map; varying vec4 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC.rgb * t.rgb, t.a * vC.a); }`;

export class Particles {
  constructor(scene, max = 1500) {
    this.max = max; this.n = 0; this.mult = 1; this.reduced = false;
    this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.life = new Float32Array(max); this.age = new Float32Array(max);
    this.size = new Float32Array(max); this.size0 = new Float32Array(max); this.col = new Float32Array(max * 4); this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.fade = new Uint8Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("size", new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("col", new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: glowSprite().map }, scale: { value: 400 } } });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5; scene.add(this.pts);
    this.geo = g; this._c = new THREE.Color();
  }
  setScale(h) { this.mat.uniforms.scale.value = h * 0.9; }
  emit(o) { // {pos, count, speed, up, spread, life, size, color, gravity, drag, jitter}
    const count = Math.max(1, Math.round((o.count || 10) * this.mult * (this.reduced && o.decor ? 0.3 : 1)));
    for (let k = 0; k < count; k++) {
      if (this.n >= this.max) return; const i = this.n++;
      const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.6), s = Math.sqrt(1 - u * u);
      const j = o.jitter ?? 0.2;
      this.p[i * 3] = o.pos.x + (Math.random() - 0.5) * j; this.p[i * 3 + 1] = o.pos.y + (Math.random() - 0.5) * j; this.p[i * 3 + 2] = o.pos.z + (Math.random() - 0.5) * j;
      this.v[i * 3] = Math.cos(a) * s * sp * (o.spread ?? 1); this.v[i * 3 + 1] = u * sp * (o.spread ?? 1) * 0.6 + (o.up ?? 2); this.v[i * 3 + 2] = Math.sin(a) * s * sp * (o.spread ?? 1);
      this.life[i] = (o.life ?? 0.8) * (0.7 + Math.random() * 0.6); this.age[i] = 0;
      this.size0[i] = (o.size ?? 0.3) * (0.6 + Math.random() * 0.8);
      const cols = Array.isArray(o.color) ? o.color : [o.color ?? 0xffffff]; this._c.set(cols[(Math.random() * cols.length) | 0]);
      this.col[i * 4] = this._c.r; this.col[i * 4 + 1] = this._c.g; this.col[i * 4 + 2] = this._c.b; this.col[i * 4 + 3] = o.alpha ?? 1;
      this.grav[i] = o.gravity ?? 4; this.drag[i] = o.drag ?? 1.5; this.fade[i] = o.fadeIn ? 1 : 0;
    }
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) { this._swap(i, --this.n); continue; }
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.v[i * 3] *= d; this.v[i * 3 + 2] *= d; this.v[i * 3 + 1] = this.v[i * 3 + 1] * d - this.grav[i] * dt;
      this.p[i * 3] += this.v[i * 3] * dt; this.p[i * 3 + 1] += this.v[i * 3 + 1] * dt; this.p[i * 3 + 2] += this.v[i * 3 + 2] * dt;
      const t = this.age[i] / this.life[i];
      this.size[i] = this.size0[i] * (this.fade[i] ? Math.sin(t * Math.PI) : (1 - t * t));
      i++;
    }
    for (let k = this.n; k < Math.min(this.max, this.n + 8); k++) this.size[k] = 0;
    this.geo.setDrawRange(0, this.n);
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.size.needsUpdate = true; this.geo.attributes.col.needsUpdate = true;
  }
  _swap(a, b) {
    for (let k = 0; k < 3; k++) { this.p[a * 3 + k] = this.p[b * 3 + k]; this.v[a * 3 + k] = this.v[b * 3 + k]; }
    for (let k = 0; k < 4; k++) this.col[a * 4 + k] = this.col[b * 4 + k];
    this.life[a] = this.life[b]; this.age[a] = this.age[b]; this.size0[a] = this.size0[b]; this.size[a] = this.size[b]; this.grav[a] = this.grav[b]; this.drag[a] = this.drag[b]; this.fade[a] = this.fade[b];
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
  dispose() { this.geo.dispose(); this.mat.dispose(); }
  // presets
  sparkle(pos, color = [0xfff2a8, 0xffd25a, 0xffffff], count = 18) { this.emit({ pos, count, speed: 3.2, up: 2.5, life: 0.7, size: 0.35, color, gravity: 3, drag: 2 }); }
  dust(pos, count = 8) { this.emit({ pos, count, speed: 1.6, up: 0.6, life: 0.5, size: 0.5, color: 0xd8cdb8, gravity: -0.4, drag: 3, alpha: 0.35, jitter: 0.4 }); }
  confetti(pos) { this.emit({ pos, count: 70, speed: 6, up: 6, life: 1.8, size: 0.32, color: [0xff7a59, 0x37d6c6, 0xffd25a, 0x8a7dff, 0xff8ed1], gravity: 6, drag: 1.2, decor: true }); }
  ring(pos, color, count = 30) { for (let k = 0; k < count; k++) { const a = k / count * Math.PI * 2; this.emit({ pos: new THREE.Vector3(pos.x + Math.cos(a) * 0.6, pos.y, pos.z + Math.sin(a) * 0.6), count: 1, speed: 0.2, up: 2.6, life: 0.9, size: 0.3, color, gravity: 0, drag: 1, jitter: 0.05 }); } }
}
