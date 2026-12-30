// Tiny modelling kit: builds one merged mesh out of bevelled boxes, cylinders and rounded shapes with painted corners.
import * as THREE from '../../lib/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tmpC = new THREE.Color();
export class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.m = new THREE.Matrix4(); this.extra = [0, 0, 0]; this.stack = []; this.col = [1, 1, 1]; this.glow = 0; }
  color(hex, k = 1) { tmpC.set(hex); this.col = [tmpC.r * k, tmpC.g * k, tmpC.b * k]; return this; }
  /** Extra numbers stored on every corner (soldier part, pivot, team paint) */
  tag(a, b, c) { this.extra = [a, b, c]; return this; }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.m.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s)); if (this.stack.length) this.m.premultiply(this.stack[this.stack.length - 1]); return this; }
  push() { this.stack.push(this.m.clone()); return this; }
  pop() { this.stack.pop(); return this; }
  tri(a, b, c, na, nb, nc) {
    const m = this.m, nm = this.nm || (this.nm = new THREE.Matrix3()); nm.getNormalMatrix(m);
    const P = [a, b, c].map(v => v.clone().applyMatrix4(m)), flat = !na ? P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize() : null;
    const flip = m.determinant() < 0; const order = flip ? [0, 2, 1] : [0, 1, 2], N = [na, nb, nc];
    for (const i of order) { this.p.push(P[i].x, P[i].y, P[i].z); const q = flat ? (flip ? flat.clone().negate() : flat) : N[i].clone().applyMatrix3(nm).normalize(); this.n.push(q.x, q.y, q.z); this.c.push(...this.col); this.e.push(...(this.glow ? [this.glow, 0, 0] : this.extra)); }
  }
  quad(a, b, c, d, na, nb, nc, nd) { this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); }
  /** Bevelled box centred on the current position. b = bevel size, skipBottom saves triangles. */
  box(w, h, d, b = .06, taper = 1, skipBottom = false) {
    const x = w / 2, y = h / 2, z = d / 2; b = Math.min(b, x * .9, y * .9, z * .9);
    const pt = (sx, sy, sz, ax) => { const k = sy > 0 ? taper : 1; return V((sx * (x - (ax === 0 ? 0 : b))) * k, sy * (y - (ax === 1 ? 0 : b)), (sz * (z - (ax === 2 ? 0 : b))) * k); };
    const face = pts => { const c = pts.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / pts.length), n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])); if (n.dot(c) < 0) pts.reverse(); this.tri(pts[0], pts[1], pts[2]); if (pts[3]) this.tri(pts[0], pts[2], pts[3]); };
    const S = [-1, 1];
    for (const s of S) { face([pt(s, -1, -1, 0), pt(s, 1, -1, 0), pt(s, 1, 1, 0), pt(s, -1, 1, 0)]); if (s > 0 || !skipBottom) face([pt(-1, s, -1, 1), pt(1, s, -1, 1), pt(1, s, 1, 1), pt(-1, s, 1, 1)]); face([pt(-1, -1, s, 2), pt(1, -1, s, 2), pt(1, 1, s, 2), pt(-1, 1, s, 2)]); }
    if (b > .001) for (const s of S) for (const t of S) {
      face([pt(s, t, -1, 0), pt(s, t, 1, 0), pt(s, t, 1, 1), pt(s, t, -1, 1)]); face([pt(-1, s, t, 1), pt(1, s, t, 1), pt(1, s, t, 2), pt(-1, s, t, 2)]); face([pt(s, -1, t, 0), pt(s, 1, t, 0), pt(s, 1, t, 2), pt(s, -1, t, 2)]);
      for (const u of S) face([pt(s, t, u, 0), pt(s, t, u, 1), pt(s, t, u, 2)]);
    }
    return this;
  }
  /** Shape spun around the upright axis. prof = [[radius, height], ...] from bottom to top. */
  lathe(prof, seg = 8, { flat = false, sx = 1, sz = 1, caps = true } = {}) {
    const R = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2 + Math.PI / seg; R.push([Math.cos(a) * sx, Math.sin(a) * sz]); }
    const nr = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) {
      const P = (k, q) => V(R[k][0] * prof[q][0], prof[q][1], R[k][1] * prof[q][0]), N = (k, q) => V(R[k][0] / sx / sx * nr[q][0], nr[q][1], R[k][1] / sz / sz * nr[q][0]).normalize();
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      if (prof[j + 1][0] < 1e-4) flat ? this.tri(b, a, c) : this.tri(b, a, c, N(i + 1, j), N(i, j), N(i, j + 1));
      else if (prof[j][0] < 1e-4) flat ? this.tri(a, d, c) : this.tri(a, d, c, N(i, j), N(i, j + 1), N(i + 1, j + 1));
      else flat ? this.quad(b, a, d, c) : this.quad(b, a, d, c, N(i + 1, j), N(i, j), N(i, j + 1), N(i + 1, j + 1));
    }
    if (caps) { const t = prof[prof.length - 1]; if (t[0] > 1e-3) for (let i = 0; i < seg; i++) this.tri(V(R[i + 1][0] * t[0], t[1], R[i + 1][1] * t[0]), V(R[i][0] * t[0], t[1], R[i][1] * t[0]), V(0, t[1], 0)); }
    return this;
  }
  cyl(r0, r1, h, seg = 8, o) { return this.lathe([[r0, 0], [r1, h]], seg, { flat: seg < 9, ...o }); }
  ball(r, seg = 8, rings = 5, o = {}) { const p = []; const a0 = o.from ?? -90, a1 = o.to ?? 90; for (let i = 0; i <= rings; i++) { const a = (a0 + (a1 - a0) * i / rings) * Math.PI / 180; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * (o.sy || 1)]); } return this.lathe(p, seg, { caps: false, ...o }); }
  /** Finished mesh data with repeated corners shared. */
  geometry(extraName = 'aPart') {
    const map = new Map(), idx = [], P = [], N = [], C = [], E = []; const r = v => Math.round(v * 2000);
    for (let i = 0, k = this.p.length / 3; i < k; i++) { const j = i * 3, key = [r(this.p[j]), r(this.p[j + 1]), r(this.p[j + 2]), Math.round(this.n[j] * 60), Math.round(this.n[j + 1] * 60), Math.round(this.n[j + 2] * 60), r(this.c[j]), r(this.c[j + 1]), r(this.c[j + 2]), r(this.e[j]), r(this.e[j + 2])].join(); let q = map.get(key); if (q === undefined) { q = P.length / 3; map.set(key, q); for (let a = 0; a < 3; a++) { P.push(this.p[j + a]); N.push(this.n[j + a]); C.push(this.c[j + a]); E.push(this.e[j + a]); } } idx.push(q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute(extraName, new THREE.Float32BufferAttribute(E, 3)); g.setIndex(idx); return g;
  }
}
export { THREE, V };
