// Roblux — Volt Circuit track maths (pure JS, no 3D library, so tests run in Node).
// A track is a closed loop of control points [x, z, y]. We sample a smooth centripetal Catmull-Rom curve
// every ~1 m and answer "where am I on the track?" questions: distance along the lap (s), sideways offset
// (lateral, + = right of the driving direction), road height, direction and how sharp the road is ahead.

export class Track {
  constructor(def) {
    this.def = def; this.width = def.width || 14; this.half = this.width / 2; this.shoulder = def.shoulder ?? 3;
    const P = def.points, n = P.length, pts = [];
    const at = (i) => P[((i % n) + n) % n];
    // sample each segment of a centripetal Catmull-Rom spline
    for (let i = 0; i < n; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), steps = Math.max(4, Math.ceil(segLen / 0.8));
      for (let k = 0; k < steps; k++) pts.push(catmull(p0, p1, p2, p3, k / steps));
    }
    // arc length
    const m = pts.length; this.n = m;
    this.x = new Float64Array(m); this.z = new Float64Array(m); this.y = new Float64Array(m); this.s = new Float64Array(m + 1);
    this.tx = new Float64Array(m); this.tz = new Float64Array(m);
    for (let i = 0; i < m; i++) { this.x[i] = pts[i][0]; this.z[i] = pts[i][1]; this.y[i] = pts[i][2] || 0; }
    for (let i = 0; i < m; i++) { const j = (i + 1) % m; const d = Math.hypot(this.x[j] - this.x[i], this.z[j] - this.z[i]); this.s[i + 1] = this.s[i] + d; const L = d || 1; this.tx[i] = (this.x[j] - this.x[i]) / L; this.tz[i] = (this.z[j] - this.z[i]) / L; }
    this.length = this.s[m];
    // turning angle per metre, smoothed (used by AI for corner speeds)
    this.curv = new Float64Array(m);
    for (let i = 0; i < m; i++) { const a = Math.atan2(this.tx[i], this.tz[i]), j = (i + 6) % m, b = Math.atan2(this.tx[j], this.tz[j]); let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); this.curv[i] = d / Math.max(0.5, this.s[(i + 6) % m] - this.s[i] + (j < i ? this.length : 0)); }
  }
  wrap(s) { const L = this.length; return ((s % L) + L) % L; }
  indexAt(s) { s = this.wrap(s); let lo = 0, hi = this.n - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (this.s[mid] <= s) lo = mid; else hi = mid - 1; } return lo; }
  // point on the centre line at distance s (+ optional sideways offset)
  pointAt(s, lateral = 0, out = {}) {
    s = this.wrap(s); const i = this.indexAt(s), j = (i + 1) % this.n, seg = (this.s[i + 1] - this.s[i]) || 1, t = (s - this.s[i]) / seg;
    const tx = this.tx[i], tz = this.tz[i];
    // right-hand side of the driving direction (tx, tz) is (-tz, tx) when y is up
    const rx = -tz, rz = tx;
    out.x = this.x[i] + (this.x[j] - this.x[i]) * t + rx * lateral; out.z = this.z[i] + (this.z[j] - this.z[i]) * t + rz * lateral;
    out.y = this.y[i] + (this.y[j] - this.y[i]) * t; out.tx = tx; out.tz = tz; out.heading = Math.atan2(tx, tz); out.i = i; out.s = s;
    return out;
  }
  // Nearest point on the track to (x, z). hint = previous sample index (fast local search); null = full search.
  project(x, z, hint = null, out = {}) {
    let best = -1, bd = Infinity; const n = this.n;
    const test = (i) => { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } };
    if (hint == null) for (let i = 0; i < n; i += 1) test(i); else for (let k = -40; k <= 40; k++) test(((hint + k) % n + n) % n);
    // refine on the segment best..best+1 (and best-1..best)
    let fi = best, ft = 0, fd = Infinity;
    for (const i of [(best - 1 + n) % n, best]) { const j = (i + 1) % n, ax = this.x[i], az = this.z[i], bx = this.x[j] - ax, bz = this.z[j] - az, L2 = bx * bx + bz * bz || 1; let t = ((x - ax) * bx + (z - az) * bz) / L2; t = Math.max(0, Math.min(1, t)); const px = ax + bx * t, pz = az + bz * t, d = (x - px) ** 2 + (z - pz) ** 2; if (d < fd) { fd = d; fi = i; ft = t; } }
    const j = (fi + 1) % n, cx = this.x[fi] + (this.x[j] - this.x[fi]) * ft, cz = this.z[fi] + (this.z[j] - this.z[fi]) * ft;
    const tx = this.tx[fi], tz = this.tz[fi], rx = -tz, rz = tx;
    out.i = fi; out.s = this.s[fi] + (this.s[fi + 1] - this.s[fi]) * ft; out.lateral = (x - cx) * rx + (z - cz) * rz;
    out.y = this.y[fi] + (this.y[j] - this.y[fi]) * ft; out.tx = tx; out.tz = tz; out.heading = Math.atan2(tx, tz); out.cx = cx; out.cz = cz;
    return out;
  }
  // how hard the road turns over the next `dist` metres (max |angle per metre|)
  sharpness(s, dist) { let m = 0; const i0 = this.indexAt(s); for (let k = 0; k < dist; k += 2) { const i = this.indexAt(this.s[i0] + k); m = Math.max(m, Math.abs(this.curv[i])); } return m; }
}

function catmull(p0, p1, p2, p3, t) {
  // centripetal Catmull-Rom (alpha 0.5) — no loops or cusps on uneven spacing
  const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)) || 1e-4, 0.5);
  const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), u = t1 + (t2 - t1) * t, out = [];
  for (let c = 0; c < 3; c++) {
    const v0 = p0[c] || 0, v1 = p1[c] || 0, v2 = p2[c] || 0, v3 = p3[c] || 0;
    const a1 = (t1 - u) / (t1 - t0) * v0 + (u - t0) / (t1 - t0) * v1, a2 = (t2 - u) / (t2 - t1) * v1 + (u - t1) / (t2 - t1) * v2, a3 = (t3 - u) / (t3 - t2) * v2 + (u - t2) / (t3 - t2) * v3;
    const b1 = (t2 - u) / (t2 - t0) * a1 + (u - t0) / (t2 - t0) * a2, b2 = (t3 - u) / (t3 - t1) * a2 + (u - t1) / (t3 - t1) * a3;
    out.push((t2 - u) / (t2 - t1) * b1 + (u - t1) / (t2 - t1) * b2);
  }
  return out;
}
