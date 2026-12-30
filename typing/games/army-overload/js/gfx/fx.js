// Short, cheap effects: sparks where armies meet, dust, splinters and victory confetti. Everything is reused, nothing piles up.
import { THREE, Build } from './geo.js';
const CH = 420, SP = 420;
export class Fx {
  constructor(scene) {
    this.g = new THREE.Group(); scene.add(this.g); const b = new THREE.BoxGeometry(1, 1, 1); this.chips = new THREE.InstancedMesh(b, new THREE.MeshStandardMaterial({ roughness: .7 }), CH); this.chips.frustumCulled = false; this.chips.castShadow = true; this.chips.setColorAt(0, new THREE.Color()); this.g.add(this.chips); this.c = []; this.s = [];
    const q = new THREE.PlaneGeometry(1, 1), ig = new THREE.InstancedBufferGeometry(); ig.index = q.index; ig.setAttribute('position', q.attributes.position); ig.setAttribute('uv', q.attributes.uv); this.a = new THREE.InstancedBufferAttribute(new Float32Array(SP * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(SP * 4), 4); ig.setAttribute('iA', this.a); ig.setAttribute('iB', this.b);
    this.sp = new THREE.Mesh(ig, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 iA, iB; varying vec2 v; varying vec4 c; void main() { v = uv * 2. - 1.; c = iB; vec4 p = viewMatrix * vec4(iA.xyz, 1.); p.xy += position.xy * abs(iA.w); gl_Position = projectionMatrix * p; if (iA.w < 0.) c.a = -c.a; }', fragmentShader: 'varying vec2 v; varying vec4 c; void main() { float r = length(v), a; if (c.a < 0.) { float th = atan(v.y, v.x); float st = .55 + .45 * cos(th * 4.); a = 1. - smoothstep(st * .75, st, r); } else a = pow(max(0., 1. - r), 1.4); gl_FragColor = vec4(c.rgb, a * abs(c.a)); }' })); this.sp.frustumCulled = false; this.sp.renderOrder = 6; this.g.add(this.sp); this.m = new THREE.Matrix4(); this.col = new THREE.Color(); this.calm = false;
  }
  clear() { this.c.length = this.s.length = 0; }
  chip(x, y, z, col, n = 6, v = 5, size = .3) { for (let i = 0; i < n; i++) { if (this.c.length >= CH) this.c.shift(); const r = Math.random; this.c.push({ x: x + (r() - .5), y, z: z + (r() - .5), vx: (r() - .5) * v, vy: r() * v + 2, vz: (r() - .5) * v, s: size * (.5 + r()), t: 0, l: .9 + r() * .7, a: r() * 6, w: (r() - .5) * 14, col, fl: y - .8, sh: 1 }); } }
  confetti(x, y, z, w) { const C = ['#ffd23f', '#1f7bff', '#ff5a7a', '#33c36b', '#ffffff']; for (let i = 0; i < (this.calm ? 40 : 150); i++) { if (this.c.length >= CH) this.c.shift(); const r = Math.random; this.c.push({ x: x + (r() - .5) * w, y: y + r() * 6, z: z + (r() - .5) * w * .6, vx: (r() - .5) * 5, vy: 4 + r() * 8, vz: (r() - .5) * 5, s: .3 + r() * .15, t: 0, l: 2.6 + r() * 1.4, a: r() * 6, w: (r() - .5) * 12, col: C[i % 5], fl: 0, sh: .12, fall: 1 }); } }
  star(x, y, z, size, col = [1, .93, .6], a = .95) { if (this.s.length >= SP) this.s.shift(); this.s.push({ x, y, z, s: size, t: 0, l: .16, c: col, a, star: 1 }); }
  puff(x, y, z, size, col, a = .4, l = .7) { if (this.s.length >= SP) this.s.shift(); this.s.push({ x, y, z, s: size, t: 0, l, c: col, a, star: 0 }); }
  update(dt) {
    const q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0;
    for (let i = this.c.length - 1; i >= 0; i--) { const c = this.c[i]; c.t += dt; if (c.t > c.l) { this.c.splice(i, 1); continue; } c.vy -= (c.fall ? 6 : 18) * dt; if (c.fall) { c.vy = Math.max(c.vy, -3.2); c.vx *= .985; c.vz *= .985; } c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < c.fl + c.s / 2 && c.vy < 0) { c.y = c.fl + c.s / 2; c.vy *= -.35; c.vx *= .6; c.vz *= .6; c.w *= .5; } c.a += c.w * dt; }
    for (const c of this.c) { const k = Math.min(1, (c.l - c.t) * 4) * c.s; e.set(c.a, c.a * .7, c.a * .3); this.m.compose(p.set(c.x, c.y, c.z), q.setFromEuler(e), s.set(k, k * c.sh, k * (c.fall ? .6 : 1.6))); this.chips.setMatrixAt(n, this.m); this.chips.setColorAt(n, this.col.set(c.col)); n++; }
    this.chips.count = n; this.chips.instanceMatrix.needsUpdate = true; this.chips.instanceColor.needsUpdate = true; n = 0;
    for (let i = this.s.length - 1; i >= 0; i--) { const c = this.s[i]; c.t += dt; if (c.t > c.l) this.s.splice(i, 1); }
    for (const c of this.s) { const u = c.t / c.l, o = n * 4, A = this.a.array, B = this.b.array; A[o] = c.x; A[o + 1] = c.y + (c.star ? 0 : u * .8); A[o + 2] = c.z; A[o + 3] = c.s * (c.star ? 1 - u * .4 : .6 + u * .9) * (c.star ? -1 : 1); B[o] = c.c[0]; B[o + 1] = c.c[1]; B[o + 2] = c.c[2]; B[o + 3] = c.a * (1 - u); n++; }
    this.sp.geometry.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true; this.sp.visible = n > 0;
  }
}
