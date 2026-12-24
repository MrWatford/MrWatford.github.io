// River ribbon along a polyline, with a water level that never rises downstream, plus a terrain "carve" function.
import * as THREE from '../../lib/three.module.min.js';

function resample(line, step) {
  const out = [line[0].slice()]; let carry = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = step - carry;
    while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
    carry = L - (t - step);
  }
  return out;
}
function smooth(pts, n) { for (let k = 0; k < n; k++) for (let i = 1; i < pts.length - 1; i++) { pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4; pts[i][1] = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4; } return pts; }

export class River {
  /** line: [[x,z]...] in flow direction (either direction ok: set downstream automatically); ground(x,z) = real ground height */
  constructor(line, ground, { width = 30, step = 8 } = {}) {
    let pts = smooth(resample(line, step), 3);
    // water level: lowest ground across the channel, smoothed and forced downhill
    let lev = pts.map(p => { let m = 1e9; for (let s = -24; s <= 24; s += 6) { m = Math.min(m, ground(p[0] + s * 0.7, p[1] + s * 0.7), ground(p[0] - s * 0.7, p[1] + s * 0.7)); } return m; });
    if (lev[0] < lev[lev.length - 1]) { pts.reverse(); lev.reverse(); }
    for (let k = 0; k < 20; k++) for (let i = 1; i < lev.length - 1; i++) lev[i] = (lev[i - 1] + lev[i] + lev[i + 1]) / 3;
    for (let i = 1; i < lev.length; i++) lev[i] = Math.min(lev[i], lev[i - 1] - 0.02);
    this.pts = pts; this.lev = lev; this.width = width;
    // spatial hash for carve queries
    this.cell = 60; this.hash = new Map();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; const x0 = Math.floor((Math.min(a[0], b[0]) - 80) / this.cell), x1 = Math.floor((Math.max(a[0], b[0]) + 80) / this.cell), z0 = Math.floor((Math.min(a[1], b[1]) - 80) / this.cell), z1 = Math.floor((Math.max(a[1], b[1]) + 80) / this.cell);
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 10007 + z; if (!this.hash.has(k)) this.hash.set(k, []); this.hash.get(k).push(i); }
    }
  }
  /** distance to the river centre line and the water level there (or null if far) */
  query(x, z) {
    const list = this.hash.get(Math.floor(x / this.cell) * 10007 + Math.floor(z / this.cell)); if (!list) return null;
    let best = 1e9, lv = 0;
    for (const i of list) {
      const a = this.pts[i], b = this.pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1]; const L2 = dx * dx + dz * dz;
      let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best) { best = d; lv = this.lev[i] + (this.lev[i + 1] - this.lev[i]) * t; }
    }
    return best < 80 ? { d: best, level: lv } : null;
  }
  carve(x, z, h) {
    const q = this.query(x, z); if (!q) return h;
    const half = this.width / 2; const bed = q.level - 2.5 + Math.max(0, q.d - half * 0.6) * 0.55 + Math.max(0, q.d - half) * 0.9;
    return Math.min(h, bed);
  }
  mesh(material) {
    const n = this.pts.length, pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), foam = new Float32Array(n * 2), nrm = new Float32Array(n * 2 * 3), idx = [];
    let along = 0;
    for (let i = 0; i < n; i++) {
      const a = this.pts[Math.max(0, i - 1)], b = this.pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const w = this.width * (0.85 + 0.3 * Math.sin(i * 0.37) * Math.sin(i * 0.11));
      const p = this.pts[i]; const y = this.lev[i] + 0.3; if (i) along += Math.hypot(p[0] - this.pts[i - 1][0], p[1] - this.pts[i - 1][1]);
      const drop = i ? (this.lev[i - 1] - this.lev[i]) : 0;
      for (let s = 0; s < 2; s++) {
        const k = i * 2 + s, side = s ? 1 : -1;
        pos[k * 3] = p[0] - tz * side * w / 2; pos[k * 3 + 1] = y; pos[k * 3 + 2] = p[1] + tx * side * w / 2;
        uv[k * 2] = s; uv[k * 2 + 1] = along; foam[k] = Math.min(1, drop * 1.2); nrm[k * 3 + 1] = 1;
      }
      if (i < n - 1) { const a0 = i * 2; idx.push(a0, a0 + 2, a0 + 1, a0 + 1, a0 + 2, a0 + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aFoam', new THREE.BufferAttribute(foam, 1)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.renderOrder = 2; return m;
  }
}
