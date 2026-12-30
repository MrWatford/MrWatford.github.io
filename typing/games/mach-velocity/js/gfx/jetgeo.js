// Aircraft builder. Every aircraft is an original model made from measurements: s = metres back from the nose,
// x = right, y = up. Parts are merged into one mesh; control surfaces swing in the vertex shader.
import * as T from '../../lib/three.module.min.js';
export const M = { paint: 0, metal: 1, dark: 2, glow: 3, rubber: 4, radome: 5, seat: 6, light: 7, steel: 8 };
export const HINGE = { none: 0, ailL: 1, ailR: 2, elevL: 3, elevR: 4, rud: 5, canL: 6, canR: 7, gear: 8, noz: 9 };
const REG = { body: 0, wing: 1, fin: 2, tail: 3, nac: 4 };
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const curve = (st, sub) => { const o = []; for (let i = 0; i + 1 < st.length; i++) { const a = st[Math.max(0, i - 1)], b = st[i], c = st[i + 1], d = st[Math.min(st.length - 1, i + 2)]; for (let k = 0; k < sub; k++) o.push(b.map((_, j) => { const v = cr(a[j], b[j], c[j], d[j], k / sub), lo = Math.min(b[j], c[j]), hi = Math.max(b[j], c[j]), pad = (hi - lo) * .12; return j ? Math.max(lo - pad, Math.min(hi + pad, v)) : b[0] + (c[0] - b[0]) * k / sub; })); } o.push(st[st.length - 1].slice()); return o; };

class Build {
  constructor(cg) { this.cg = cg; this.p = []; this.n = []; this.m = []; this.h = []; this.x = []; this.i = []; }
  // grid of points rows[r][c] = [x,y,s]; info(r,c) => [mat, region, span, chord]
  // Surfaces always face away from the middle of their own ring (or toward it when inward is set).
  grid(rows, info, { closed = false, inward = false, hinge = null } = {}) {
    const n0 = this.n.length / 3, i0 = this.i.length, flip = false;
    const R = rows.length, C = rows[0].length, b = this.p.length / 3, P = (r, c) => rows[Math.max(0, Math.min(R - 1, r))][closed ? ((c % (C - 1)) + C - 1) % (C - 1) : Math.max(0, Math.min(C - 1, c))];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const q = rows[r][c]; this.p.push(q[0], q[1], q[2] - this.cg); let a = P(r + 1, c), d = P(r - 1, c), e = P(r, c + 1), f = P(r, c - 1); const u = [a[0] - d[0], a[1] - d[1], a[2] - d[2]]; let v = [e[0] - f[0], e[1] - f[1], e[2] - f[2]]; if (Math.hypot(...v) < 1e-5) { const o = P(r + (r ? -1 : 1), c + 1), w = P(r + (r ? -1 : 1), c - 1); v = [o[0] - w[0], o[1] - w[1], o[2] - w[2]]; }
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; const k = flip ? 1 : -1; this.n.push(n[0] / l * k, n[1] / l * k, n[2] / l * k); this.m.push(...info(r, c)); const H = hinge ? (Array.isArray(hinge) ? hinge : hinge(r, c)) : null; if (H) { this.h.push(H[0], H[1], H[2] - this.cg, H[3]); this.x.push(H[4], H[5], H[6]); } else { this.h.push(0, 0, 0, 0); this.x.push(1, 0, 0); }
    }
    for (let r = 0; r + 1 < R; r++) for (let c = 0; c + 1 < C; c++) { const a = b + r * C + c, d = a + 1, e = a + C, f = e + 1; flip ? this.i.push(a, e, d, d, e, f) : this.i.push(a, d, e, d, f, e); }
    let sum = 0; for (let r = 0; r < R; r++) { let x = 0, y = 0, z = 0; for (const q of rows[r]) { x += q[0]; y += q[1]; z += q[2]; } x /= C; y /= C; z /= C; for (let c = 0; c < C; c++) { const k = (n0 + r * C + c) * 3, q = rows[r][c]; sum += this.n[k] * (q[0] - x) + this.n[k + 1] * (q[1] - y) + this.n[k + 2] * (q[2] - z); } }
    if (sum < 0 !== inward) for (let k = n0 * 3; k < this.n.length; k++) this.n[k] *= -1;
    let w = 0; const p = this.p, nn = this.n; for (let k = i0; k < this.i.length; k += 3) { const [a, d, e] = [this.i[k] * 3, this.i[k + 1] * 3, this.i[k + 2] * 3], u = [p[d] - p[a], p[d + 1] - p[a + 1], p[d + 2] - p[a + 2]], v = [p[e] - p[a], p[e + 1] - p[a + 1], p[e + 2] - p[a + 2]]; w += (u[1] * v[2] - u[2] * v[1]) * nn[a] + (u[2] * v[0] - u[0] * v[2]) * nn[a + 1] + (u[0] * v[1] - u[1] * v[0]) * nn[a + 2]; }
    if (w < 0) for (let k = i0; k < this.i.length; k += 3) { const t = this.i[k + 1]; this.i[k + 1] = this.i[k + 2]; this.i[k + 2] = t; }
  }
  // body: stations [s, yc, halfWidth, up, down, nTop, nBottom, x]
  body(st, o = {}) {
    const sub = o.sub ?? 6, seg = o.seg ?? 40, L = curve(st.map(k => [k[0], k[1], k[2], k[3], k[4], k[5] ?? 2, k[6] ?? k[5] ?? 2, k[7] ?? 0]), sub), side = o.side ?? 1, tot = st[st.length - 1][0] - st[0][0];
    const rows = L.map(([s, yc, w, up, dn, nt, nb, x]) => { const r = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = q >= 0 ? nt : nb; r.push([side * x + Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * w, yc + Math.sign(q) * Math.pow(Math.abs(q), 2 / e) * (q >= 0 ? up : dn), s]); } return r; });
    this.grid(rows, (r, c) => { const s = L[r][0], a = c / seg; const mt = o.mat ? o.mat(s, a, rows[r][c]) : M.paint; return [mt, o.reg ?? REG.body, (s - st[0][0]) / tot, a]; }, { closed: true }); return rows;
  }
  // wing-like surface through sections [x, y, sLeading, chord, thickness ratio]; up = direction of thickness
  wing(secs, o = {}) {
    const side = o.side ?? 1, sub = o.sub ?? 6, reg = o.reg ?? REG.wing, hingeC = o.hinge ?? .74, L = []; const xs = [0]; for (let i = 1; i < secs.length; i++) xs.push(xs[i - 1] + Math.hypot(secs[i][0] - secs[i - 1][0], secs[i][1] - secs[i - 1][1])); const tot = xs[xs.length - 1] || 1;
    const at = f => { const d = f * tot; let i = 0; while (i < secs.length - 2 && d > xs[i + 1]) i++; const t = (d - xs[i]) / (xs[i + 1] - xs[i]); return secs[i].map((v, k) => v + (secs[i + 1][k] - v) * t); };
    const fr = new Set(xs.map(v => v / tot)); for (let i = 0; i <= sub * 2; i++) fr.add(i / (sub * 2)); if (o.surf) { fr.add(o.surf.from); fr.add(o.surf.to); } const F = [...fr].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 1e-4);
    const dx = secs[secs.length - 1][0] - secs[0][0], dy = secs[secs.length - 1][1] - secs[0][1], l = Math.hypot(dx, dy), nx = -dy / l * side, ny = dx / l; // thickness direction
    const C = [0, .004, .018, .05, .11, .2, .34, .5, .64, hingeC], C2 = [hingeC + .004, .84, .93, 1], th = c => 5 * (.2969 * Math.sqrt(c) - .126 * c - .3516 * c * c + .2843 * c * c * c - .1036 * c * c * c * c);
    const pt = (q, c, sg) => { const t = th(c) * q[4] * q[3] * sg + (c === 1 ? sg * .008 : 0); return [side * q[0] + nx * t, q[1] + ny * t, q[2] + c * q[3]]; };
    const ring = (q, cs, mode) => { const r = []; if (mode === 'front') { for (let i = cs.length - 1; i >= 0; i--) r.push([pt(q, cs[i], 1), cs[i]]); for (let i = 1; i < cs.length; i++) r.push([pt(q, cs[i], -1), cs[i]]); } else { r.push([pt(q, cs[0], -1), cs[0]]); for (let i = 0; i < cs.length; i++) r.push([pt(q, cs[i], 1), cs[i]]); for (let i = cs.length - 1; i >= 0; i--) r.push([pt(q, cs[i], -1), cs[i]]); } return r; };
    const flip = o.flip ?? false, emit = (fs, cs, mode, hinge) => { const R = fs.map(f => ring(at(f), cs, mode)); this.grid(R.map(r => r.map(v => v[0])), (r, c) => [o.mat ?? M.paint, reg, fs[r], R[r][c][1]], { flip: (side < 0) !== flip, hinge }); };
    const all = o.all; let H = null; if (all) { const q = at(0), e = at(1), s = o.pivot ?? q[2] + q[3] * .55, a = [side * (e[0] - q[0]), e[1] - q[1], 0], k = Math.hypot(...a) || 1; H = [side * q[0], q[1], s, all, a[0] / k * side, a[1] / k * side, 0]; }
    emit(F, C, 'front', H); const S = o.surf; const hin = S && (() => { const a = pt(at(S.from), hingeC, 0), b = pt(at(S.to), hingeC, 0), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = Math.hypot(...d) || 1, g = S.id === HINGE.rud ? 1 : side; return [a[0], a[1], a[2], S.id, d[0] / k * g, d[1] / k * g, d[2] / k * g]; })();
    if (S) { const A = F.filter(f => f <= S.from + 1e-6), B = F.filter(f => f >= S.from - 1e-6 && f <= S.to + 1e-6), D = F.filter(f => f >= S.to - 1e-6); if (A.length > 1) emit(A, C2, 'back', H); emit(B, C2, 'back', hin); if (D.length > 1) emit(D, C2, 'back', H); } else emit(F, C2, 'back', H);
    const tip = at(1), cs = [...C, ...C2.slice(1)], top = cs.map(c => pt(tip, c, 1)), bot = cs.map(c => pt(tip, c, -1)); this.grid([top, bot], (r, c) => [o.tipMat ?? o.mat ?? M.paint, reg, 1, cs[c]], { flip: (side < 0) === flip, hinge: H });
  }
  tube(a, b, r0, r1, mat, seg = 12, hinge = null, reg = 0) { // straight round part between two points
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map(v => v / l), t = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]]; const k = Math.hypot(...u); u = u.map(v => v / k); const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; const ringAt = (p, r) => Array.from({ length: seg + 1 }, (_, i) => { const q = i / seg * 6.28318, c = Math.cos(q) * r, s = Math.sin(q) * r; return [p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s, p[2] + u[2] * c + v[2] * s]; });
    this.grid([ringAt(a, 1e-4), ringAt(a, r0), ringAt(a, r0), ringAt(b, r1), ringAt(b, r1), ringAt(b, 1e-4)], (r, c) => [mat, reg, r / 5, c / seg], { closed: true, hinge });
  }
  rod(pts, mat, seg = 14, reg = 0) { const rows = pts.map(([x, y, s, r]) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * 6.28318; return [x + Math.cos(a) * r, y + Math.sin(a) * r, s]; })); this.grid(rows, (r, c) => [Array.isArray(mat) ? mat[r] : mat, reg, r / (pts.length - 1), c / seg], { closed: true }); }
  box(x, y, s, w, h, l, mat, hinge = null) { const X = [x - w / 2, x + w / 2], Y = [y - h / 2, y + h / 2], S = [s - l / 2, s + l / 2], F = [[[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]], [[1, 0, 1], [0, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 1], [0, 0, 0], [0, 1, 1], [0, 1, 0]], [[1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]], [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]], [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0]]]; for (const f of F) { const v = f.map(k => [X[k[0]], Y[k[1]], S[k[2]]]); this.grid([[v[0], v[1]], [v[2], v[3]]], () => [mat, 0, 0, 0], { flip: false, hinge }); } }
  // round afterburner nozzle with overlapping petals; throat glows
  nozzle(x, y, s, r, len, petals = 22) {
    const seg = petals * 4, prof = [[-.55, 1.06, M.paint], [-.2, 1.07, M.steel], [-.18, 1.03, M.metal], [0, 1.0, M.metal], [.35, .955, M.metal], [.7, .885, M.metal], [1, .80, M.metal]]; const ring = (z, k, inner) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * 6.28318, f = (i % 4) / 4, bump = z > -.1 ? (f < .5 ? .022 : -.012) * (inner ? .5 : 1) : 0; return [x + Math.cos(a) * r * (k + bump), y + Math.sin(a) * r * (k + bump), s + z * len]; });
    this.grid(prof.map(p => ring(p[0], p[1])), (r, c) => [prof[r][2], REG.nac, r / 6, c / seg], { closed: true }); const inn = [[1, .79], [.7, .82], [.35, .80], [.05, .70], [-.4, .80], [-1.1, .82]]; this.grid(inn.map(p => ring(p[0], p[1], true)), (r, c) => [M.glow, REG.nac, r / 5, c / seg], { closed: true, inward: true });
    this.grid([ring(-1.1, .82, true), ring(-1.1, .001, true)], (r, c) => [M.glow, REG.nac, 1.2, c / seg], { closed: true }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; this.tube([x, y, s - .95 * len], [x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, s - .95 * len], .03 * r, .03 * r, M.glow, 5); }
  }
  flatNozzle(x, y, s, w, h, len) { // two-paddle rectangular nozzle
    const ring = (z, a, b, k) => { const o = [], N = 32; for (let i = 0; i <= N; i++) { const t = i / N * 6.28318, c = Math.cos(t), q = Math.sin(t); o.push([x + Math.sign(c) * Math.pow(Math.abs(c), .32) * a, y + Math.sign(q) * Math.pow(Math.abs(q), .32) * b + (k || 0), s + z * len]); } return o; };
    this.grid([ring(-.5, w * 1.02, h * 1.35), ring(0, w, h * 1.2), ring(.02, w * .985, h * 1.16), ring(.5, w * .97, h * .92), ring(1, w * .95, h * .52)], (r, c) => [r < 2 ? M.paint : M.metal, REG.nac, r / 4, c / 32], { closed: true }); this.grid([ring(1, w * .92, h * .47), ring(.5, w * .92, h * .78), ring(-.2, w * .9, h * .8), ring(-1.2, w * .85, h * .95)], (r, c) => [M.glow, REG.nac, r / 3, c / 32], { closed: true, inward: true }); this.grid([ring(-1.2, w * .85, h * .95), ring(-1.2, .001, .001)], (r, c) => [M.glow, REG.nac, 1.2, c / 32], { closed: true });
  }
  // intake: rounded-box duct with a lip, dark inside. st = stations like body()
  intake(st, side, o = {}) {
    const seg = 36, L = curve(st.map(k => [k[0], k[1], k[2], k[3], k[4], k[5] ?? 6, k[6] ?? 6, k[7] ?? 0]), 4), rake = o.rake ?? .6, lean = o.lean ?? 0, ringAt = (q, k, ds, rk) => { const [s, yc, w, up, dn, nt, nb, x] = q, r = []; for (let i = 0; i <= seg; i++) { const a = i / seg * 6.28318, c = Math.cos(a), g = Math.sin(a), e = g >= 0 ? nt : nb, px = Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * w * k, py = Math.sign(g) * Math.pow(Math.abs(g), 2 / e) * (g >= 0 ? up : dn) * k; r.push([side * x + side * px, yc + py, s + ds + rk * ((1 - (py / (g >= 0 ? up : dn) + 1) / 2) * rake + (px / w + 1) / 2 * lean)]); } return r; };
    const n = L.length, rows = L.map((q, i) => ringAt(q, 1, 0, Math.max(0, 1 - i / (n * .45)))); this.grid(rows, (r, c) => [M.paint, REG.body, .2 + .5 * r / n, c / seg], { closed: true, flip: side < 0 });
    const q = L[0]; this.grid([ringAt(q, 1, 0, 1), ringAt(q, .965, -.012, 1), ringAt(q, .93, .03, 1)], (r, c) => [M.paint, REG.body, .2, c / seg], { closed: true, inward: true }); this.grid([ringAt(q, .93, .03, 1), ringAt(q, .90, .5, .9), ringAt(q, .84, 1.7, .4), ringAt(q, .5, 2.6, 0), ringAt(q, .001, 2.6, 0)], (r, c) => [M.dark, REG.body, r / 4, c / seg], { closed: true, inward: true });
  }
  missile(x, y, s, l, r) { this.rod([[x, y, s, .001], [x, y, s + .12, r * .55], [x, y, s + .3, r], [x, y, s + l, r], [x, y, s + l, .001]], [M.dark, M.dark, M.steel, M.steel, M.dark], 12); for (const [z, h] of [[.45, .13], [l - .35, .17]]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .785, c = Math.cos(a), q = Math.sin(a), A = [x + c * r * .8, y + q * r * .8, s + z], B = [x + c * (r + h), y + q * (r + h), s + z + .16]; this.grid([[A, B], [[A[0], A[1], A[2] + .3], [B[0], B[1], B[2] + .12]]], () => [M.steel, 0, 0, 0], {}); } }
  geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k)); f('position', this.p, 3); f('normal', this.n, 3); f('aM', this.m, 4); f('aH', this.h, 4); f('aX', this.x, 3); g.setIndex(new T.BufferAttribute(new Uint32Array(this.i), 1)); g.computeBoundingSphere(); return g; }
}
const mirror = (f) => { f(1); f(-1); };

export function buildJet(d) {
  const b = new Build(d.cg), g = new Build(d.cg); // solid, glass
  const [c0, c1, cw, ch, cy, bow, seats] = d.canopy, inC = (s, p) => s > c0 + .12 && s < c1 - .15 && p[1] > cy - .16 && Math.abs(p[0]) < cw * 1.02 * Math.sin(Math.PI * Math.pow((s - c0) / (c1 - c0), .62));
  b.body(d.fus, { sub: 8, seg: 52, mat: (s, a, p) => inC(s, p) ? M.dark : s < (d.radome ?? 2) ? M.radome : M.paint });
  for (const n of d.nac || []) mirror(k => b.body(n.st, { side: k, sub: 7, seg: 40, reg: REG.nac, mat: n.mat }));
  for (const n of d.intakes || []) n.single ? b.intake(n.st, 1, n) : mirror(k => b.intake(n.st, k, n));
  for (const w of d.wings || []) mirror(k => b.wing(w.secs, { side: k, sub: w.sub, surf: w.surf && { from: w.surf[0], to: w.surf[1], id: k > 0 ? HINGE.ailR : HINGE.ailL }, hinge: w.hinge, reg: w.reg }));
  for (const w of d.tails || []) mirror(k => b.wing(w.secs, { side: k, reg: REG.tail, all: w.fixed ? 0 : (w.canard ? (k > 0 ? HINGE.canR : HINGE.canL) : (k > 0 ? HINGE.elevR : HINGE.elevL)), pivot: w.pivot, surf: w.fixed && w.surf ? { from: .05, to: .95, id: k > 0 ? HINGE.elevR : HINGE.elevL } : null }));
  for (const w of d.fins || []) { const f = k => b.wing(w.secs, { side: k, reg: REG.fin, flip: !w.single, all: w.all ? HINGE.rud : 0, surf: w.surf === false || w.all ? null : { from: w.surf?.[0] ?? .08, to: w.surf?.[1] ?? .8, id: HINGE.rud }, hinge: .72 }); w.single ? f(1) : mirror(f); }
  for (const n of d.noz) (n.x ? mirror : f => f(1))(k => n.flat ? b.flatNozzle(k * n.x, n.y, n.s, n.r * 1.05, n.r * .62, n.len) : b.nozzle(k * n.x, n.y, n.s, n.r, n.len, n.petals));
  for (const p of d.pods || []) mirror(k => b.missile(k * p[0], p[1], p[2], p[3] ?? 3, p[4] ?? .075)); for (const p of d.rods || []) { const f = k => b.rod(p.pts.map(q => [q[0] * k, q[1], q[2], q[3]]), p.mat ?? M.paint, p.seg); p.pts[0][0] ? mirror(f) : f(1); } for (const e of d.extra || []) e(b, mirror);
  // canopy glass, seat, pilot
  const N = 26, K = 22, rows = []; for (let i = 0; i <= N; i++) { const t = i / N, s = c0 + (c1 - c0) * t, p = Math.pow(t, d.canopyBias ?? .62), h = Math.pow(Math.sin(Math.PI * p), .72) * ch, w = Math.pow(Math.sin(Math.PI * Math.pow(t, .66)), .62) * cw, r = []; for (let j = 0; j <= K; j++) { const a = j / K * Math.PI; r.push([Math.cos(a) * w, cy - .06 + Math.pow(Math.sin(a), .92) * h, s]); } rows.push(r); }
  g.grid(rows, (r, c) => [0, 0, r / N, c / K], {}); const bows = bow; // frame arches
  for (const t of bows) { const i = Math.round(t * N); const arch = (off, k) => rows[i].map(q => [q[0] * k, cy + (q[1] - cy) * k, q[2] + off]); b.grid([arch(-.045, 1.004), arch(-.03, 1.018), arch(.03, 1.018), arch(.045, 1.004)], () => [M.paint, 0, .3, 0], {}); b.grid([arch(.045, .98), arch(-.045, .98)], () => [M.dark, 0, .3, 0], {}); }
  { const sill = k => rows.map(r => { const q = r[k ? 0 : K]; return q; }); for (const k of [0, 1]) { const S = sill(k), o = k ? 1 : -1; b.grid([S.map(q => [q[0] + .035 * o, q[1] - .03, q[2]]), S.map(q => [q[0] + .02 * o, q[1] + .045, q[2]]), S.map(q => [q[0] - .03 * o, q[1] + .045, q[2]])], () => [M.paint, 0, .3, 0], { flip: !k }); } }
  const seat = s => { b.box(0, cy + .06, s + .28, .42, .72, .16, M.seat); b.box(0, cy + .46, s + .27, .28, .16, .2, M.dark); b.rod([[0, cy + .2, s - .16, .001], [0, cy + .22, s - .12, .11], [0, cy + .27, s, .165], [0, cy + .28, s + .1, .15], [0, cy + .26, s + .17, .001]], [M.dark, M.dark, M.light, M.light, M.light], 14); b.box(0, cy - .12, s + .02, .46, .3, .34, M.seat); b.box(0, cy + .0, s - .72, .62, .16, .34, M.dark); };
  for (let i = 0; i < (seats ?? 1); i++) seat(c0 + (c1 - c0) * (seats === 2 ? .36 + i * .27 : .46));
  // landing gear (swings away when retracted)
  const G = d.gear; if (G) { const leg = (x, y0, s, y1, r, ax) => { const H = [x, y0, s, HINGE.gear, ...ax]; b.tube([x, y0, s], [x, y1, s + .08], .07, .05, M.steel, 10, H); b.tube([x - .13, y1, s + .08], [x + .13, y1, s + .08], r, r, M.rubber, 18, H); b.tube([x - .14, y1, s + .08], [x + .14, y1, s + .08], r * .55, r * .55, M.steel, 14, H); b.tube([x, y0 + .1, s - .55], [x, (y0 + y1) / 2, s], .035, .035, M.steel, 8, H); b.box(x, y0 - .35, s - .32, .03, .55, .5, M.paint, H); }; leg(0, G.y, G.nose, G.g, .28, [1, 0, 0]); leg(G.x, G.my ?? G.y, G.main, G.g, .4, [1, 0, 0]); leg(-G.x, G.my ?? G.y, G.main, G.g, .4, [1, 0, 0]); }
  return { solid: b.geo(), glass: g.geo(), tris: (b.i.length + g.i.length) / 3 };
}
