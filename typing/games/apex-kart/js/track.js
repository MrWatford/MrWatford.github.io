// Apex Kart Racing — track math (no graphics here, so it can be tested on its own).
//
// A track is described by a closed loop of control points [x, z, y]. This file turns them into a smooth
// center line sampled every 1 metre, and remembers for each sample:
//   position (X, Y, Z), direction (TX, TZ), curvature (K: + = turning left), banking (BANK, a slope),
//   half the road width (HW), and the "racing line" the computer racers like to follow (LINE).
// Then `query(x, z)` answers "where am I on the track?": distance along the lap (s), sideways offset (d,
// + = right side), ground height, and whether you are on road, grass, or touching the wall.
//
// Directions: forward = (sin yaw, 0, cos yaw); right = (-cos yaw, 0, sin yaw). Positive yaw turns left.

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function catmull(p0, p1, p2, p3, t) { // centripetal-style blend between p1 and p2 (uniform is fine with even spacing)
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function smoothArr(a, win, passes = 1) { // moving average around a closed loop
  const n = a.length; let src = a;
  for (let p = 0; p < passes; p++) {
    const out = new Float32Array(n); let sum = 0;
    for (let j = -win; j <= win; j++) sum += src[(j + n) % n];
    for (let i = 0; i < n; i++) { out[i] = sum / (2 * win + 1); sum += src[(i + win + 1) % n] - src[(i - win + n) % n]; }
    src = out;
  }
  return src;
}

export class Track {
  constructor(def) {
    this.def = def;
    this.id = def.id;
    this.name = def.name;
    this.halfWidth = def.width / 2;
    this.runoff = def.runoff ?? [5, 5];          // grass between road edge and wall [left, right]
    this.build();
  }

  build() {
    const def = this.def, sc = def.scale ?? 1, P = def.points.map((p) => [p[0] * sc, p[1] * sc, (p[2] ?? 0) * (def.hscale ?? 1)]), n = P.length;
    // 1) dense samples along the spline, measuring length as we go
    const dense = [];
    const per = 48;
    for (let i = 0; i < n; i++) {
      const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
      for (let k = 0; k < per; k++) {
        const t = k / per;
        dense.push([catmull(a[0], b[0], c[0], d[0], t), catmull(a[1], b[1], c[1], d[1], t), catmull(a[2] ?? 0, b[2] ?? 0, c[2] ?? 0, d[2] ?? 0, t)]);
      }
    }
    const cum = [0];
    for (let i = 1; i <= dense.length; i++) {
      const p = dense[i - 1], q = dense[i % dense.length];
      cum.push(cum[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
    }
    const total = cum[dense.length];
    const N = Math.round(total); // one sample per metre (roughly)
    this.N = N; this.ds = total / N; this.length = total;
    const X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N);
    let j = 0;
    for (let i = 0; i < N; i++) {
      const s = i * this.ds;
      while (cum[j + 1] < s) j++;
      const t = (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
      const p = dense[j], q = dense[(j + 1) % dense.length];
      X[i] = p[0] + (q[0] - p[0]) * t; Z[i] = p[1] + (q[1] - p[1]) * t; Y[i] = p[2] + (q[2] - p[2]) * t;
    }
    // 2) rotate the arrays so sample 0 is the start/finish line
    let shift = Math.round((def.startAt ?? 0) * N) % N;
    if (def.start) { let bd = Infinity; for (let i = 0; i < N; i++) { const d2 = (X[i] - def.start[0] * sc) ** 2 + (Z[i] - def.start[1] * sc) ** 2; if (d2 < bd) { bd = d2; shift = i; } } }
    // features can be placed with near: [x, z] instead of at: (fraction of the lap)
    const at = (o) => { if (o.near) { let bd = Infinity, bi = 0; for (let i = 0; i < N; i++) { const j = (i + shift) % N; const d2 = (X[j] - o.near[0] * sc) ** 2 + (Z[j] - o.near[1] * sc) ** 2; if (d2 < bd) { bd = d2; bi = i; } } return bi / N; } return o.at; };
    this.atOf = at;
    const rot = (a) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = a[(i + shift) % N]; return o; };
    this.X = rot(X); this.Z = rot(Z); this.Y = rot(Y);
    // 3) direction and curvature
    const TX = new Float32Array(N), TZ = new Float32Array(N), YAW = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = (i - 1 + N) % N, b = (i + 1) % N;
      let dx = this.X[b] - this.X[a], dz = this.Z[b] - this.Z[a]; const L = Math.hypot(dx, dz) || 1;
      TX[i] = dx / L; TZ[i] = dz / L; YAW[i] = Math.atan2(TX[i], TZ[i]);
    }
    let K = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let dy = YAW[(i + 2) % N] - YAW[(i - 2 + N) % N];
      while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
      K[i] = dy / (4 * this.ds);
    }
    K = smoothArr(K, 3, 2);
    this.TX = TX; this.TZ = TZ; this.YAW = YAW; this.K = K;
    // 4) width (optional per-section overrides) and banking
    const HW = new Float32Array(N).fill(this.halfWidth);
    for (const w of def.widths || []) { // {at, len, width}
      const i0 = Math.round(at(w) * N), len = Math.round(w.len);
      for (let k = -20; k < len + 20; k++) {
        const f = k < 0 ? (k + 20) / 20 : k > len ? 1 - (k - len) / 20 : 1;
        const i = (i0 + k + N) % N; HW[i] = HW[i] + (w.width / 2 - this.halfWidth) * clamp(f, 0, 1);
      }
    }
    this.HW = HW;
    let BANK = new Float32Array(N);
    const bk = def.bank ?? 6, maxB = def.maxBank ?? 0.16;
    for (let i = 0; i < N; i++) BANK[i] = clamp(K[i] * bk, -maxB, maxB);
    this.BANK = smoothArr(BANK, 14, 2);
    // 5) jumps: a ramp that rises and then drops away quickly, so karts fly off the end
    this.jumps = [];
    for (const jp of def.jumps || []) {
      const i0 = Math.round(at(jp) * N), len = jp.len ?? 14, h = jp.h ?? 1.6, drop = jp.drop ?? 1.2;
      this.jumps.push({ i0, len, h });
      for (let k = 0; k <= len + drop; k++) {
        const i = (i0 + k) % N;
        const y = k <= len ? h * Math.pow(k / len, 1.6) : h * (1 - (k - len) / drop);
        this.Y[i] += Math.max(0, y);
      }
    }
    // 6) slope along the road
    const GRADE = new Float32Array(N);
    for (let i = 0; i < N; i++) GRADE[i] = (this.Y[(i + 1) % N] - this.Y[(i - 1 + N) % N]) / (2 * this.ds);
    this.GRADE = GRADE;
    // 7) racing line (sideways offset the computer racers prefer) and safe speed per sample
    const lineRaw = new Float32Array(N);
    const Ks = smoothArr(K, 10, 2);
    for (let i = 0; i < N; i++) {
      const k = Ks[(i + 6) % N]; const m = clamp(Math.abs(k) / 0.028, 0, 1);
      lineRaw[i] = -Math.sign(k) * m * (HW[i] - 3.2);
    }
    this.LINE = smoothArr(lineRaw, 22, 3);
    const VMAX = new Float32Array(N), latA = def.grip ?? 30;
    for (let i = 0; i < N; i++) VMAX[i] = Math.min(60, Math.sqrt(latA / Math.max(1e-4, Math.abs(Ks[i]))));
    for (let pass = 0; pass < 2; pass++) for (let i = N - 1; i >= 0; i--) { // can't brake instantly: look ahead
      const nx = VMAX[(i + 1) % N]; VMAX[i] = Math.min(VMAX[i], Math.sqrt(nx * nx + 2 * 22 * this.ds));
    }
    this.VMAX = VMAX;
    // 8) boost pads, turbo cells, checkpoints
    this.pads = (def.pads || []).map((p) => ({ s: at(p) * this.length, d: p.d ?? 0, len: p.len ?? 7, w: p.w ?? 4.2 }));
    this.cells = (def.cells || []).map((c) => ({ s: at(c) * this.length, d: c.d ?? 0 }));
    this.sectors = def.sectors ?? 12;
    // coarse grid for "where am I" searches with no hint
    this.cell = 40; this.grid = new Map();
    for (let i = 0; i < N; i++) {
      const key = this.key(this.X[i], this.Z[i]);
      if (!this.grid.has(key)) this.grid.set(key, []); this.grid.get(key).push(i);
    }
  }

  key(x, z) { return Math.floor(x / this.cell) + "," + Math.floor(z / this.cell); }
  wrapI(i) { return ((i % this.N) + this.N) % this.N; }
  wrapS(s) { const L = this.length; return ((s % L) + L) % L; }

  // nearest center-line sample; `hint` (last known index) makes this fast and keeps bridges/crossings correct
  nearest(x, z, hint = -1, y = null) {
    const N = this.N; let best = -1, bd = Infinity;
    if (hint >= 0) {
      for (let k = -45; k <= 45; k++) {
        const i = (hint + k + N) % N; const dx = x - this.X[i], dz = z - this.Z[i]; let d2 = dx * dx + dz * dz;
        if (y !== null) { const dy = y - this.Y[i]; d2 += dy * dy * 4; }
        if (d2 < bd) { bd = d2; best = i; }
      }
      if (bd < 60 * 60) return best;
    }
    const cx = Math.floor(x / this.cell), cz = Math.floor(z / this.cell);
    for (let r = 1; r <= 4; r++) {
      for (let gx = cx - r; gx <= cx + r; gx++) for (let gz = cz - r; gz <= cz + r; gz++) {
        const list = this.grid.get(gx + "," + gz); if (!list) continue;
        for (const i of list) { const dx = x - this.X[i], dz = z - this.Z[i]; let d2 = dx * dx + dz * dz; if (y !== null) { const dy = y - this.Y[i]; d2 += dy * dy * 4; } if (d2 < bd) { bd = d2; best = i; } }
      }
      if (best >= 0 && r >= 2) break;
    }
    if (best < 0) for (let i = 0; i < N; i++) { const dx = x - this.X[i], dz = z - this.Z[i]; const d2 = dx * dx + dz * dz; if (d2 < bd) { bd = d2; best = i; } }
    return best;
  }

  // Full answer for a point: index, distance along lap, sideways offset, heights, surface
  query(x, z, hint = -1, y = null, out = {}) {
    const N = this.N; let i = this.nearest(x, z, hint, y);
    // decide whether we are between i-1 and i or between i and i+1
    let t = (x - this.X[i]) * this.TX[i] + (z - this.Z[i]) * this.TZ[i];
    if (t < 0) { i = (i - 1 + N) % N; t = (x - this.X[i]) * this.TX[i] + (z - this.Z[i]) * this.TZ[i]; }
    const f = clamp(t / this.ds, 0, 1), i2 = (i + 1) % N;
    const lerp = (A) => A[i] + (A[i2] - A[i]) * f;
    const cx = lerp(this.X), cz = lerp(this.Z);
    let tx = lerp(this.TX), tz = lerp(this.TZ); const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const rx = -tz, rz = tx;
    const d = (x - cx) * rx + (z - cz) * rz;
    const hw = lerp(this.HW), bank = lerp(this.BANK), cy = lerp(this.Y);
    const wallL = hw + this.runoff[0], wallR = hw + this.runoff[1];
    const dc = clamp(d, -wallL, wallR);
    out.i = i; out.f = f;
    out.s = (i + f) * this.ds;
    out.d = d; out.hw = hw; out.bank = bank; out.grade = lerp(this.GRADE);
    out.centerY = cy;
    out.y = cy + dc * bank;
    out.tx = tx; out.tz = tz; out.rx = rx; out.rz = rz;
    out.wallL = wallL; out.wallR = wallR;
    out.surface = Math.abs(d) <= hw ? "road" : "grass";
    return out;
  }

  // world position + direction at distance s along the lap and sideways offset d
  frameAt(s, d = 0, out = {}) {
    s = this.wrapS(s); const x = s / this.ds; const i = Math.floor(x) % this.N, i2 = (i + 1) % this.N, f = x - Math.floor(x);
    const L = (A) => A[i] + (A[i2] - A[i]) * f;
    let tx = L(this.TX), tz = L(this.TZ); const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const rx = -tz, rz = tx, bank = L(this.BANK);
    out.x = L(this.X) + rx * d; out.z = L(this.Z) + rz * d; out.y = L(this.Y) + d * bank;
    out.tx = tx; out.tz = tz; out.rx = rx; out.rz = rz; out.yaw = Math.atan2(tx, tz); out.bank = bank; out.grade = L(this.GRADE);
    out.hw = L(this.HW); out.i = i;
    return out;
  }

  // sample arrays at index (used by AI)
  at(A, s) { const x = this.wrapS(s) / this.ds; const i = Math.floor(x) % this.N; return A[i] + (A[(i + 1) % this.N] - A[i]) * (x - Math.floor(x)); }

  // grid places for the start: two columns, karts behind the line
  gridSlot(k) {
    const row = Math.floor(k / 2), side = k % 2 ? 1 : -1;
    const s = -9 - row * 7.5 - (k % 2) * 3.5;
    const d = side * Math.min(4.2, this.halfWidth * 0.4);
    return this.frameAt(s, d);
  }
}
