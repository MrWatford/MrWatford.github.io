// Great Wall builder: battlemented wall that follows a ridge line, hollow watchtowers with arched windows and a
// passage inside, crumbling unrestored wall, brick/granite material, and beacon smoke and fire.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, ATMOS, patchMaterial } from './shaders.js?v=56';
import { slotUniforms, slotGLSL } from './surfaces.js?v=56';
import { TEXAT, injectWorld, SET_NORMAL } from './materials.js?v=56';

// surface styles: 0 granite blocks, 1 grey brick, 2 brick paving, 3 dark opening, 4 broken rubble, 5 earth and dry grass, 6 roof tile, 7 timber
export const S = { GRANITE: 0, BRICK: 1, PAVE: 2, DARK: 3, RUBBLE: 4, EARTH: 5, TILE: 6, WOOD: 7 };
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Mason {
  constructor() { this.p = []; this.n = []; this.u = []; this.s = []; }
  /** quad a,b,c,d facing `out` ([x,y,z] roughly outward); uv = metres along the wall and height */
  quad(a, b, c, d, st, out, u0 = 0, u1 = 1) {
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return; nx /= l; ny /= l; nz /= l;
    let q = [a, b, c, d], t = [u0, u1, u1, u0]; if (nx * out[0] + ny * out[1] + nz * out[2] < 0) { nx = -nx; ny = -ny; nz = -nz; q = [a, d, c, b]; t = [u0, u0, u1, u1]; }
    for (const i of [0, 1, 2, 0, 2, 3]) { const w = q[i]; this.p.push(w[0], w[1], w[2]); this.n.push(nx, ny, nz); if (Math.abs(ny) > 0.7) this.u.push(w[0], w[2]); else this.u.push(t[i], w[1]); this.s.push(st); }
  }
  /** upright box in a local frame: centre c, axes t (along) and n (across), half sizes, bottom y0 and top y1 */
  box(c, t, n, ht, hn, y0, y1, st, u = 0, topSt = st, bottom = false) {
    const at = (i, j, y) => [c[0] + t[0] * ht * i + n[0] * hn * j, y, c[1] + t[1] * ht * i + n[1] * hn * j];
    for (const j of [-1, 1]) this.quad(at(-1, j, y0), at(1, j, y0), at(1, j, y1), at(-1, j, y1), st, [n[0] * j, 0, n[1] * j], u - ht, u + ht);
    for (const i of [-1, 1]) this.quad(at(i, -1, y0), at(i, 1, y0), at(i, 1, y1), at(i, -1, y1), st, [t[0] * i, 0, t[1] * i], u, u + hn * 2);
    this.quad(at(-1, -1, y1), at(1, -1, y1), at(1, 1, y1), at(-1, 1, y1), topSt, [0, 1, 0]); if (bottom) this.quad(at(-1, -1, y0), at(1, -1, y0), at(1, 1, y0), at(-1, 1, y0), st, [0, -1, 0]);
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 1)); g.computeBoundingSphere(); return g;
  }
}

/** One stretch of wall. p = [[x, z, footingY], ...] every 2 m. Adds walkway height, width and direction to each point. */
export class WallLine {
  constructor(id, p, towers, opts = {}) {
    this.id = id; this.wild = !!opts.wild; this.H = opts.height || 5.7; this.top = 2.35; this.foot = 3.05; const n = p.length;
    this.p = p.map(q => ({ x: q[0], z: q[1], y: q[2] }));
    // level the walkway through each tower
    for (const t of towers) { if (t.wall !== id) continue; const r = Math.max(t.w, t.d) / 2; for (let i = Math.max(0, t.i - 26); i <= Math.min(n - 1, t.i + 26); i++) { const q = this.p[i], d = Math.hypot(q.x - t.x, q.z - t.z); q.y += (t.y - q.y) * (1 - smooth(r + 1.5, r + 22, d)); } }
    let L = 0; for (let i = 0; i < n; i++) { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(n - 1, i + 1)], q = this.p[i], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.tx = (b.x - a.x) / l; q.tz = (b.z - a.z) / l; if (i) L += Math.hypot(q.x - a.x, q.z - a.z); q.s = L; q.w = q.y + this.H; }
    this.length = L;
  }
  at(s) { const p = this.p; let i = Math.min(p.length - 2, Math.max(0, Math.floor(s / this.length * (p.length - 1)))); while (i > 0 && p[i].s > s) i--; while (i < p.length - 2 && p[i + 1].s < s) i++; const a = p[i], b = p[i + 1], t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))), m = (k) => a[k] + (b[k] - a[k]) * t; return { x: m('x'), z: m('z'), w: m('w'), y: m('y'), tx: m('tx'), tz: m('tz'), i }; }
}
export const inTower = (t, x, z, pad = 0) => { const dx = x - t.x, dz = z - t.z, c = Math.cos(t.a), s = Math.sin(t.a); return Math.abs(dx * c + dz * s) < t.w / 2 + pad && Math.abs(-dx * s + dz * c) < t.d / 2 + pad; };

/** Build one run of wall between points i0..i1. level: 0 simple, 1 full detail. ruin: 0 whole .. 1 badly broken */
export function buildWall(M, line, i0, i1, towers, level, ruin = 0, seed = 1) {
  const R = rng(seed * 7919 + i0 * 31 + 5), P = line.p, { top, foot } = line; const near = towers.filter(t => t.wall === line.id && t.i > i0 - 14 && t.i < i1 + 14);
  let last = null; const off = (q, o, y) => [q.x - q.tz * o, y, q.z + q.tx * o];
  const crumble = (i) => ruin ? ruin * (0.5 + 1.9 * Math.max(0, Math.sin(i * 0.11 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4)) : 0; // metres missing from the top
  for (let i = i0; i < i1; i++) {
    const a = P[i], b = P[i + 1], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (near.some(t => inTower(t, mx, mz, -0.4))) { last = null; continue; }
    const la = crumble(i), lb = crumble(i + 1), wa = a.w - la, wb = b.w - lb, u0 = a.s, u1 = b.s, dy = b.w - a.w, yb = Math.min(a.y, b.y) - 5.5;
    for (const s of [-1, 1]) {
      const out = [-(a.tz + b.tz) * s, 0, (a.tx + b.tx) * s];
      const rg = ruin ? (R() - 0.5) * 0.35 * ruin : 0, st = ruin > 0.45 && Math.sin(i * 0.13 + s) > -0.2 ? S.RUBBLE : S.GRANITE;
      M.quad(off(a, foot * s, yb), off(b, foot * s, yb), off(b, (top + 0.02) * s, wb - 0.05 + rg * 0), off(a, (top + 0.02) * s, wa - 0.05), st, out, u0, u1);
      if (level && !ruin) { // projecting brick band under the battlements
        const p = 0.13, h0 = -0.32, h1 = -0.1; M.quad(off(a, (top + p) * s, wa + h0), off(b, (top + p) * s, wb + h0), off(b, (top + p) * s, wb + h1), off(a, (top + p) * s, wa + h1), S.BRICK, out, u0, u1); M.quad(off(a, top * s, wa + h1), off(b, top * s, wb + h1), off(b, (top + p) * s, wb + h1), off(a, (top + p) * s, wa + h1), S.BRICK, [0, 1, 0]); M.quad(off(a, top * s, wa + h0), off(b, top * s, wb + h0), off(b, (top + p) * s, wb + h0), off(a, (top + p) * s, wa + h0), S.BRICK, [0, -1, 0]); }
      // parapet with merlons, stepping down the slope in level pieces
      if (ruin && R() < 0.35 + ruin * 0.5) continue;
      const th = 0.42, lo = Math.min(wa, wb) - 0.25, my = (wa + wb) / 2 + Math.abs(dy) * 0.18, hs = ruin ? 0.2 + R() * 0.7 : 0.92; const c = [mx - (a.tz + b.tz) / 2 * (top - th / 2) * s, mz + (a.tx + b.tx) / 2 * (top - th / 2) * s], hl = Math.hypot(b.x - a.x, b.z - a.z) / 2, t = [a.tx, a.tz], n = [-a.tz * s, a.tx * s];
      M.box(c, t, n, hl + 0.03, th / 2, lo, my + hs, S.BRICK, u0 + 1);
      if (!ruin || R() > 0.6 + ruin * 0.35) { const mh = my + (ruin ? hs + 0.3 + R() * 0.4 : 1.78); M.box(c, t, n, hl * 0.7, th / 2, my + hs, mh, S.BRICK, u0 + 1);
        if (level && !ruin) { M.box(c, t, n, hl * 0.7 + 0.05, th / 2 + 0.05, mh, mh + 0.1, S.BRICK, u0 + 1, S.BRICK, true);
          for (const f of [-1, 1]) { const o = f * (th / 2 + 0.012), e = 0.13, y0 = my + 0.42, y1 = y0 + 0.3, at = (k, y) => [c[0] + t[0] * k + n[0] * o, y, c[1] + t[1] * k + n[1] * o]; M.quad(at(-e, y0), at(e, y0), at(e, y1), at(-e, y1), S.DARK, [n[0] * f, 0, n[1] * f]); } } }
      if (level && !ruin && s === 1 && i % 9 === 4) { const d = [mx - a.tz * (top + 0.45), mz + a.tx * (top + 0.45)]; M.box(d, t, n, 0.13, 0.5, my - 0.22, my - 0.02, S.GRANITE, 0, S.GRANITE, true); } // stone rain spout
    }
    // walkway: level brick, or real steps where it climbs
    const wi = top - 0.4, slope = Math.abs(dy) / (u1 - u0);
    if (ruin) M.quad(off(a, -top, wa - 0.05), off(b, -top, wb - 0.05), off(b, top, wb - 0.05), off(a, top, wa - 0.05), ruin > 0.3 ? S.EARTH : S.PAVE, [0, 1, 0]);
    else if (slope < 0.14 || !level) M.quad(off(a, -wi, wa), off(b, -wi, wb), off(b, wi, wb), off(a, wi, wa), S.PAVE, [0, 1, 0]);
    else { const k = Math.max(1, Math.round(Math.abs(dy) / 0.23)), L = (f) => ({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, tx: a.tx + (b.tx - a.tx) * f, tz: a.tz + (b.tz - a.tz) * f }), up = dy > 0 ? 1 : -1;
      for (let j = 0; j < k; j++) { const p = L(j / k), q = L((j + 1) / k), y = up > 0 ? wa + dy * (j + 1) / k : wa + dy * j / k, y0 = up > 0 ? wa + dy * j / k : wa + dy * (j + 1) / k; M.quad(off(p, -wi, y), off(q, -wi, y), off(q, wi, y), off(p, wi, y), S.PAVE, [0, 1, 0]); const r = up > 0 ? p : q; M.quad(off(r, -wi, y0), off(r, wi, y0), off(r, wi, y), off(r, -wi, y), S.GRANITE, [-r.tx * up, 0, -r.tz * up], 0, wi * 2); } }
    last = b;
  }
}

/** Flat face with arched openings. o = corner at u=0,y=0; ud = [x,z] direction; out = [x,z]; holes: [{u, w, y0, h}] (h = height to the top of the arch) */
function archedFace(M, o, ud, out, W, y0, y1, holes, st, seg = 6) {
  const at = (u, y) => [o[0] + ud[0] * u, y, o[1] + ud[1] * u], N = [out[0], 0, out[1]]; let u = 0;
  for (const h of holes.slice().sort((p, q) => p.u - q.u)) {
    const a = h.u - h.w / 2, b = h.u + h.w / 2, r = h.w / 2, sp = h.y0 + h.h - r; M.quad(at(u, y0), at(a, y0), at(a, y1), at(u, y1), st, N, u, a);
    if (h.y0 > y0 + 0.01) M.quad(at(a, y0), at(b, y0), at(b, h.y0), at(a, h.y0), st, N, a, b);
    for (let k = 0; k < seg; k++) { const t0 = Math.PI * (1 - k / seg), t1 = Math.PI * (1 - (k + 1) / seg), ua = h.u + Math.cos(t0) * r, ub = h.u + Math.cos(t1) * r; M.quad(at(ua, sp + Math.sin(t0) * r), at(ub, sp + Math.sin(t1) * r), at(ub, y1), at(ua, y1), st, N, ua, ub); }
    u = b;
  }
  M.quad(at(u, y0), at(W, y0), at(W, y1), at(u, y1), st, N, u, W);
}
/** Arched tunnel (window reveal or passage) from face to face. c = [x,z] at u centre on the outer face, dir = [x,z] inward, len */
function archTunnel(M, c, ud, dir, len, h, st, back = false, seg = 6, floorSt = st) {
  const r = h.w / 2, sp = h.y0 + h.h - r, at = (u, y, d) => [c[0] + ud[0] * u + dir[0] * d, y, c[1] + ud[1] * u + dir[1] * d];
  for (const s of [-1, 1]) M.quad(at(r * s, h.y0, 0), at(r * s, h.y0, len), at(r * s, sp, len), at(r * s, sp, 0), st, [-ud[0] * s, 0, -ud[1] * s], 0, len);
  M.quad(at(-r, h.y0, 0), at(r, h.y0, 0), at(r, h.y0, len), at(-r, h.y0, len), floorSt, [0, 1, 0]);
  for (let k = 0; k < seg; k++) { const t0 = Math.PI * k / seg, t1 = Math.PI * (k + 1) / seg, m = (t0 + t1) / 2, u0 = Math.cos(t0) * r, u1 = Math.cos(t1) * r, v0 = sp + Math.sin(t0) * r, v1 = sp + Math.sin(t1) * r; M.quad(at(u0, v0, 0), at(u1, v1, 0), at(u1, v1, len), at(u0, v0, len), st, [-ud[0] * Math.cos(m), -Math.sin(m), -ud[1] * Math.cos(m)], k * 0.3, k * 0.3 + 0.3); }
  if (back) { M.quad(at(-r, h.y0, len), at(r, h.y0, len), at(r, sp, len), at(-r, sp, len), S.DARK, [-dir[0], 0, -dir[1]]); for (let k = 0; k < seg; k++) { const t0 = Math.PI * k / seg, t1 = Math.PI * (k + 1) / seg; M.quad(at(Math.cos(t0) * r, sp + Math.sin(t0) * r, len), at(Math.cos(t1) * r, sp + Math.sin(t1) * r, len), at(Math.cos(t1) * r, sp, len), at(Math.cos(t0) * r, sp, len), S.DARK, [-dir[0], 0, -dir[1]]); } }
}

/** Hollow watchtower. The passage follows the wall; windows look out on the other sides. */
export function buildTower(M, t, line, level, opts = {}) {
  const p = line.p[t.i], c0 = Math.cos(t.a), s0 = Math.sin(t.a); let T = [c0, s0], w = t.w, d = t.d; if (Math.abs(p.tx * c0 + p.tz * s0) < 0.7) { T = [-s0, c0]; w = t.d; d = t.w; } if (p.tx * T[0] + p.tz * T[1] < 0) T = [-T[0], -T[1]]; const N = [-T[1], T[0]];
  const C = [t.x, t.z], yW = p.w, base = p.y - 9, H = t.sm ? 4.3 : 5.4, yT = yW + H, hw = w / 2, hd = d / 2, ruin = opts.ruin || 0, R = rng(t.i * 13 + 7), pt = (u, v) => [C[0] + T[0] * u + N[0] * v, C[1] + T[1] * u + N[1] * v]; const g3 = (u, v, y) => { const q = pt(u, v); return [q[0], y, q[1]]; };
  t.frame = { T, N, w, d, yW, yT };
  // granite base with a slight batter
  const e = 0.35; for (const s of [-1, 1]) { M.quad(g3(-hw - e, s * (hd + e), base), g3(hw + e, s * (hd + e), base), g3(hw, s * hd, yW), g3(-hw, s * hd, yW), S.GRANITE, [N[0] * s, 0, N[1] * s], 0, w); M.quad(g3(s * (hw + e), -hd - e, base), g3(s * (hw + e), hd + e, base), g3(s * hw, hd, yW), g3(s * hw, -hd, yW), S.GRANITE, [T[0] * s, 0, T[1] * s], 0, d); }
  const seg = level ? 7 : 4, cw = 0.85, hB = ruin ? Math.max(1.4, H - ruin * (1.5 + R() * 3)) : H, yB = yW + hB, st = ruin > 0.5 ? S.RUBBLE : S.BRICK;
  const nw = Math.max(2, Math.round(w / 3.3)), wins = Array.from({ length: nw }, (_, k) => ({ u: w * (k + 0.5) / nw, w: 0.92, y0: yW + 1.25, h: 1.75 })).filter(h => h.y0 + h.h < yB - 0.3);
  const door = { u: hd, w: 1.5, y0: yW, h: Math.min(2.55, hB - 0.4) }, side = d > 7 ? [{ u: hd - Math.min(3, hd - 1), w: 0.8, y0: yW + 1.3, h: 1.6 }, { u: hd + Math.min(3, hd - 1), w: 0.8, y0: yW + 1.3, h: 1.6 }].filter(h => h.y0 + h.h < yB - 0.3) : [];
  for (const s of [-1, 1]) {
    archedFace(M, pt(-hw, s * hd), T, [N[0] * s, N[1] * s], w, yW, yB, wins, st, seg); archedFace(M, pt(s * hw, -hd), N, [T[0] * s, T[1] * s], d, yW, yB, [door, ...side], st, seg);
    for (const h of wins) archTunnel(M, pt(-hw + h.u, s * hd), T, [-N[0] * s, -N[1] * s], level ? hd - cw : 0.9, h, S.BRICK, !level, seg);
    for (const h of side) archTunnel(M, pt(s * hw, -hd + h.u), N, [-T[0] * s, -T[1] * s], 1.1, h, S.BRICK, true, seg);
    if (!level) archTunnel(M, pt(s * hw, 0), N, [-T[0] * s, -T[1] * s], 1.6, door, S.BRICK, true, seg);
    else { archTunnel(M, pt(s * hw, 0), N, [-T[0] * s, -T[1] * s], 1.0, door, S.BRICK, false, seg, S.PAVE); const iw = w - 2; archedFace(M, pt(-hw + 1, s * cw), T, [-N[0] * s, -N[1] * s], iw, yW, yW + 3.1, wins.map(h => ({ ...h, u: h.u - 1 })).filter(h => h.u > 0.5 && h.u < iw - 0.5), S.BRICK, seg);
      archedFace(M, pt(s * (hw - 1), -cw), N, [-T[0] * s, -T[1] * s], cw * 2, yW, yW + 3.1, [{ ...door, u: cw }], S.BRICK, seg); }
  }
  if (level) { M.quad(g3(-hw + 1, -cw, yW), g3(hw - 1, -cw, yW), g3(hw - 1, cw, yW), g3(-hw + 1, cw, yW), S.PAVE, [0, 1, 0]); M.quad(g3(-hw + 1, -cw, yW + 3.1), g3(hw - 1, -cw, yW + 3.1), g3(hw - 1, cw, yW + 3.1), g3(-hw + 1, cw, yW + 3.1), S.BRICK, [0, -1, 0]); }
  M.quad(g3(-hw, -hd, yB), g3(hw, -hd, yB), g3(hw, hd, yB), g3(-hw, hd, yB), ruin > 0.3 ? S.EARTH : S.PAVE, [0, 1, 0]);
  // bands and battlements
  const ring = (y0, y1, o, s2, th = 0.42) => { for (const s of [-1, 1]) { M.box(pt(0, s * (hd + o - th / 2)), T, N, hw + o, th / 2, y0, y1, s2, 0, s2, true); M.box(pt(s * (hw + o - th / 2), 0), N, T, hd + o, th / 2, y0, y1, s2, 0, s2, true); } };
  if (!ruin) {
    if (level) { ring(yW - 0.3, yW - 0.1, 0.14, S.BRICK); ring(yT - 0.42, yT - 0.24, 0.12, S.BRICK); ring(yT - 0.24, yT - 0.06, 0.22, S.BRICK); }
    ring(yT - 0.05, yT + 0.85, 0.05, S.BRICK);
    const mer = (len, f, a, b) => { const n = Math.max(3, Math.round(len / 1.75)); for (let k = 0; k < n; k++) { const u = -len / 2 + len * (k + 0.5) / n; const c = f(u); M.box(c, a, b, len / n * 0.36, 0.21, yT + 0.85, yT + 1.65, S.BRICK, k); if (level) M.box(c, a, b, len / n * 0.36 + 0.05, 0.26, yT + 1.65, yT + 1.75, S.BRICK, k, S.BRICK, true); } };
    for (const s of [-1, 1]) { mer(w, u => pt(u, s * (hd - 0.16)), T, N); mer(d, u => pt(s * (hw - 0.16), u), N, T); }
    if (opts.hut) hut(M, C, T, N, Math.min(w * 0.6, 6.6), Math.min(d * 0.5, 4.6), yT, level);
  } else for (let k = 0; k < 9; k++) { const a = R() * 6.28, q = pt(Math.cos(a) * hw * 0.92, Math.sin(a) * hd * 0.92), h = R() * 1.6 * (1.2 - ruin); M.box(q, T, N, 0.5 + R(), 0.3, yB - 0.1, yB + h, S.BRICK, k); }
  return t.frame;
}
/** Small guardhouse with a curved grey-tile roof on top of a tower. */
function hut(M, C, T, N, w, d, y, level) {
  const pt = (u, v, h) => [C[0] + T[0] * u + N[0] * v, h, C[1] + T[1] * u + N[1] * v], hw = w / 2, hd = d / 2, wh = 2.35; archedFace(M, [C[0] - T[0] * hw + N[0] * hd, C[1] - T[1] * hw + N[1] * hd], T, N, w, y, y + wh, [{ u: hw, w: 1.0, y0: y, h: 1.95 }], S.BRICK, 5); archTunnel(M, [C[0] + N[0] * hd, C[1] + N[1] * hd], T, [-N[0], -N[1]], 0.6, { w: 1, y0: y, h: 1.95 }, S.BRICK, true, 5);
  archedFace(M, [C[0] - T[0] * hw - N[0] * hd, C[1] - T[1] * hw - N[1] * hd], T, [-N[0], -N[1]], w, y, y + wh, [{ u: hw, w: 0.8, y0: y + 0.8, h: 1.0 }], S.BRICK, 5); archTunnel(M, [C[0] - N[0] * hd, C[1] - N[1] * hd], T, N, 0.5, { w: 0.8, y0: y + 0.8, h: 1.0 }, S.BRICK, true, 5);
  const rise = hd * 0.95, prof = [[hd + 0.75, wh - 0.12], [hd * 0.72, wh + rise * 0.24], [hd * 0.36, wh + rise * 0.58], [0, wh + rise]], ex = hw + 0.35;
  for (const s of [-1, 1]) { M.quad(pt(s * hw, -hd, y), pt(s * hw, hd, y), pt(s * hw, hd, y + wh), pt(s * hw, -hd, y + wh), S.BRICK, [T[0] * s, 0, T[1] * s], 0, d); for (let k = 0; k < 3; k++) { const a = prof[k], b = prof[k + 1]; for (const q of [-1, 1]) M.quad(pt(s * hw, a[0] * q * (k ? 1 : hd / (hd + 0.75)), y + (k ? a[1] : wh)), pt(s * hw, b[0] * q, y + b[1]), pt(s * hw, 0, y + b[1]), pt(s * hw, 0, y + (k ? a[1] : wh)), S.BRICK, [T[0] * s, 0, T[1] * s], 0, 1); }
    for (let k = 0; k < 3; k++) { const a = prof[k], b = prof[k + 1]; M.quad(pt(-ex, a[0] * s, y + a[1] + 0.12), pt(ex, a[0] * s, y + a[1] + 0.12), pt(ex, b[0] * s, y + b[1] + 0.12), pt(-ex, b[0] * s, y + b[1] + 0.12), S.TILE, [N[0] * s * 0.7, 1, N[1] * s * 0.7]); M.quad(pt(-ex, a[0] * s, y + a[1]), pt(ex, a[0] * s, y + a[1]), pt(ex, b[0] * s, y + b[1]), pt(-ex, b[0] * s, y + b[1]), S.WOOD, [-N[0] * s * 0.5, -1, -N[1] * s * 0.5]);
      for (const f of [-1, 1]) M.quad(pt(f * ex, a[0] * s, y + a[1] - 0.05), pt(f * ex, b[0] * s, y + b[1] - 0.05), pt(f * ex, b[0] * s, y + b[1] + 0.2), pt(f * ex, a[0] * s, y + a[1] + 0.2), S.TILE, [T[0] * f, 0, T[1] * f]); }
    M.quad(pt(-ex, (hd + 0.75) * s, y + wh - 0.14), pt(ex, (hd + 0.75) * s, y + wh - 0.14), pt(ex, (hd + 0.75) * s, y + wh + 0.02), pt(-ex, (hd + 0.75) * s, y + wh + 0.02), S.TILE, [N[0] * s, 0, N[1] * s]); }
  M.box(C, T, N, ex + 0.05, 0.13, y + wh + rise, y + wh + rise + 0.42, S.TILE); for (const s of [-1, 1]) M.box([C[0] + T[0] * (ex - 0.1) * s, C[1] + T[1] * (ex - 0.1) * s], T, N, 0.16, 0.16, y + wh + rise + 0.3, y + wh + rise + 0.8, S.TILE);
}

/** Granite blocks, grey brick, paving, rubble, roof tile and timber in one material. */
export function wallMaterial(q) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, envMapIntensity: 0.8 }); m.userData.cacheKey = 'greatwall' + q.level;
  const UR = slotUniforms('stone', 'S', 3), UB = slotUniforms('rubble', 'R', 2.5), UG = slotUniforms('path', 'P', 1), night = { uGlow: { value: 0 } }; m.userData.u = night;
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, UR, UB, UG, night); injectWorld(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; varying float vS; varying vec2 vW2;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvS = aS; vW2 = uv;');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `
      varying float vS; varying vec2 vW2; uniform float uGlow; vec3 gA; vec3 gNm; float gRo; ${slotGLSL('S')} ${slotGLSL('R')} ${slotGLSL('P')} ${TEXAT}
      // running bond: x = mortar (0) to block (1), y = block id, zw = slope of the edge
      vec4 bond(vec2 w, vec2 sz, float gap, float jit){ float r = floor(w.y / sz.y); float bl = sz.x * (1.0 + jit * (dHash12(vec2(r, 3.0)) - 0.5)); float x = w.x / bl + 0.5 * mod(r, 2.0) + jit * dHash12(vec2(r, 9.0)); float b = floor(x); vec2 f = vec2(fract(x), fract(w.y / sz.y)); vec2 e = min(f, 1.0 - f) * vec2(bl, sz.y); float d = min(e.x, e.y);
        vec2 g = e.x < e.y ? vec2(f.x < 0.5 ? -1.0 : 1.0, 0.0) : vec2(0.0, f.y < 0.5 ? -1.0 : 1.0); float px = fwidth(w.y) + fwidth(w.x) * 0.5; return vec4(smoothstep(gap * 0.4, gap + px, d), dHash12(vec2(b, r)), g * (1.0 - smoothstep(gap, gap * 2.6, d))); }
      void main() {`)
      .replace('#include <map_fragment>', `{
        vec3 P = vWPos, N = normalize(vWNrm); vec2 w = vW2; float camD = length(P - cameraPosition); float st = floor(vS + 0.5);
        float fw = fwidth(w.y) + fwidth(w.x); float big = dFbm(P.xz * 0.09 + P.y * 0.07, 4), mid = dFbm(w * vec2(0.9, 0.5) + 3.0, 4), fine = dNoise(w * 23.0) * 0.5 + dNoise(w * 61.0) * 0.5;
        vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-4, 0.0, 0.0)), B = vec3(0.0, 1.0, 0.0); if (abs(N.y) > 0.7) { T = vec3(1.0, 0.0, 0.0); B = vec3(0.0, 0.0, 1.0); }
        vec3 col; vec2 nn = vec2(0.0); float ro = 0.93; vec4 k = vec4(1.0, 0.5, 0.0, 0.0);
        if (st < 0.5) { // granite blocks laid in level courses with pale lime joints
          k = bond(w, vec2(0.92, 0.40), 0.022, 0.5); float f = smoothstep(0.55, 0.12, fw); float id = mix(0.5, k.y, f);
          col = mix(vec3(0.150, 0.130, 0.104), vec3(0.305, 0.268, 0.215), id); col = mix(col, vec3(0.25, 0.195, 0.14), step(0.8, k.y) * 0.6 * f); col *= 0.86 + 0.26 * fine;
          if (uTexS > 0.5 && camD < 260.0) { vec2 q2 = w + k.y * 7.0; vec3 t = texture2D(tAlbS, q2 / uSizeS).rgb; col *= mix(1.0, clamp(lum3(t) / 0.13, 0.55, 1.6), 0.55); nn += (texture2D(tNrmS, q2 / uSizeS).xy * 2.0 - 1.0) * 0.55 * smoothstep(200.0, 60.0, camD); }
          col = mix(vec3(0.29, 0.268, 0.23) * (0.8 + 0.3 * mid), col, mix(1.0, k.x, f)); nn += k.zw * 0.55 * f; ro = 0.88;
        } else if (st < 1.5) { // grey brick with lime mortar
          k = bond(w, vec2(0.40, 0.105), 0.008, 0.0); float f = smoothstep(0.17, 0.03, fw); float id = mix(0.5, k.y, f);
          col = mix(vec3(0.158, 0.146, 0.130), vec3(0.275, 0.254, 0.224), id); col = mix(col, vec3(0.30, 0.225, 0.165), step(0.88, k.y) * 0.5 * f); col *= 0.88 + 0.22 * fine; col = mix(vec3(0.33, 0.31, 0.275) * (0.75 + 0.4 * mid), col, mix(0.88, k.x, f)); nn += k.zw * 0.4 * f;
          if (uTexS > 0.5 && camD < 90.0) nn += (texture2D(tNrmS, w / 1.3 + k.y).xy * 2.0 - 1.0) * 0.25;
        } else if (st < 2.5) { // worn brick paving
          k = bond(P.xz * mat2(0.8, -0.6, 0.6, 0.8), vec2(0.40, 0.20), 0.009, 0.0); float f = smoothstep(0.2, 0.04, fw); col = mix(vec3(0.235, 0.212, 0.18), vec3(0.345, 0.315, 0.27), mix(0.5, k.y, f)) * (0.85 + 0.25 * fine); col = mix(col * 0.55, col, mix(0.9, k.x, f)); nn += k.zw * 0.35 * f; col = mix(col, vec3(0.42, 0.39, 0.34), smoothstep(0.5, 0.8, mid) * 0.35); ro = 0.85;
        } else if (st < 3.5) { col = vec3(0.012, 0.010, 0.008); ro = 1.0;
        } else if (st < 4.5) { // broken core: fieldstone and earth
          vec4 c = dCell(w * vec2(2.3, 3.1)); float ed = smoothstep(0.03, 0.25, c.y - c.x); col = mix(vec3(0.20, 0.17, 0.13), vec3(0.38, 0.33, 0.27), dHash12(c.zw)) * (0.85 + 0.25 * fine); col = mix(vec3(0.17, 0.135, 0.095), col, ed);
          if (uTexR > 0.5 && camD < 400.0) { vec3 t = texture2D(tAlbR, w / uSizeR).rgb; col = mix(col, vec3(lum3(t)) * vec3(1.1, 0.98, 0.82) * 0.95, 0.7); nn += (texture2D(tNrmR, w / uSizeR).xy * 2.0 - 1.0) * 0.8; }
        } else if (st < 5.5) { // soil with dry autumn grass
          col = mix(vec3(0.17, 0.125, 0.075), vec3(0.34, 0.27, 0.13), dFbm(P.xz * 0.8, 4)); col = mix(col, vec3(0.13, 0.145, 0.05), smoothstep(0.5, 0.75, dFbm(P.xz * 0.35 + 5.0, 3)) * 0.7); if (uTexP > 0.5) col *= clamp(lum3(texAT(tAlbP, P.xz, 1.4)) / 0.22, 0.5, 1.6);
        } else if (st < 6.5) { // grey tile: rounded rows running down the roof
          vec3 h = normalize(vec3(N.x, 0.0, N.z) + 1e-4); float across = dot(P.xz, vec2(-h.z, h.x)) * 4.2; float r = abs(fract(across) - 0.5) * 2.0; float row = fract(P.y * 5.5); col = mix(vec3(0.085, 0.083, 0.08), vec3(0.20, 0.195, 0.185), dHash12(vec2(floor(across), floor(P.y * 5.5)))) * (0.55 + 0.5 * smoothstep(0.0, 0.75, 1.0 - r)) * (0.75 + 0.3 * row); T = vec3(-h.z, 0.0, h.x); nn.x += (fract(across) - 0.5) * 1.5; ro = 0.7;
        } else { col = vec3(0.115, 0.058, 0.03) * (0.7 + 0.5 * dNoise(P.xz * vec2(9.0, 1.4))); }
        if (st < 2.5 || (st > 3.5 && st < 4.5)) { // weather: dark rain streaks, damp foot, pale lime, lichen
          float str = dFbm(vec2(w.x * 1.6, w.y * 0.13), 4); if (abs(N.y) < 0.7) { col *= mix(1.0, 0.5, smoothstep(0.46, 0.76, str)); col = mix(col, vec3(0.47, 0.44, 0.385), smoothstep(0.60, 0.80, dFbm(vec2(w.x * 0.9 + 20.0, w.y * 0.22), 3)) * 0.35); }
          col *= 0.66 + 0.62 * big; col = mix(col, vec3(0.30, 0.27, 0.12), smoothstep(0.62, 0.8, dFbm(w * 1.4 + 11.0, 4)) * 0.28); }
        gA = col * vec3(1.05, 1.0, 0.93); gRo = ro; gNm = normalize(N + T * nn.x + B * nn.y);
      }
      diffuseColor.rgb = gA;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRo;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gNm; ${SET_NORMAL} }`);
  });
  return m;
}

/** Beacon signals: columns of smoke by day, fires by night. sites: [{x,y,z}] in relay order. */
export class Beacons {
  constructor(scene, sites, quality) {
    this.sites = sites; const per = quality.level === 'low' ? 16 : 34, cols = 5, n = sites.length * cols * per; this.per = per; this.cols = cols;
    const geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1); geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.uv = base.attributes.uv; const a = new Float32Array(n * 4), b = new Float32Array(n * 3); let k = 0;
    sites.forEach((s, i) => { for (let c = 0; c < cols; c++) for (let j = 0; j < per; j++) { a.set([s.x, s.y, s.z, j / per], k * 4); b.set([c, i, (k * 0.618) % 1], k * 3); k++; } }); geo.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4)); geo.setAttribute('aI', new THREE.InstancedBufferAttribute(b, 3)); geo.instanceCount = n;
    this.u = { uTime: ATMOS.uTime, uStart: { value: 1e9 }, uCount: { value: 0 }, uGap: { value: 0.8 }, uNight: { value: 0 }, uLit: { value: new THREE.Color(1, 1, 1) }, uSun: ATMOS.uSunDir, uRight: { value: new THREE.Vector3(1, 0, 0) } };
    const common = 'uniform float uTime, uStart, uCount, uGap, uNight;';
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aO; attribute vec3 aI; ${common} uniform vec3 uRight; varying vec2 vU; varying float vA, vS, vL;
      void main(){ vU = uv; float age = uTime - uStart - aI.y * uGap; float life = 15.0; float ph = fract(aO.w + max(age, 0.0) / life); float born = age - ph * life; vS = aI.z; vL = ph;
        float on = step(aI.x + 0.5, uCount) * step(0.0, born) * step(0.0, age); float h = ph * (72.0 + 20.0 * aI.z); float spread = (aI.x - (uCount - 1.0) * 0.5);
        vec3 c = aO.xyz + uRight * spread * 6.4 * min(1.0, 0.45 + ph * 1.2) + vec3(ph * ph * 34.0 + sin(ph * 9.0 + aI.z * 6.0 + uTime * 0.4) * ph * 3.0, h, -ph * ph * 12.0 + cos(ph * 7.0 + aI.z * 9.0) * ph * 3.0);
        float sz = 3.2 + ph * 20.0; vA = on * smoothstep(0.0, 0.06, ph) * pow(1.0 - ph, 1.1) * (1.0 - uNight * 0.75); vec4 mv = viewMatrix * vec4(c, 1.0); mv.xy += position.xy * sz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${NOISE} varying vec2 vU; varying float vA, vS, vL; uniform vec3 uLit; void main(){ if (vA < 0.01) discard; vec2 q = vU * 2.0 - 1.0; float n = dFbm(vU * 2.6 + vS * 31.0, 4); float d = smoothstep(1.0, 0.15, length(q) + (n - 0.5) * 0.9); vec3 c = mix(vec3(0.10, 0.096, 0.092), vec3(0.50, 0.49, 0.47), clamp(0.4 + q.y * 0.35 + (n - 0.5) + vL * 0.35, 0.0, 1.0)) * uLit; gl_FragColor = vec4(c, min(0.92, d * vA * 1.25)); }` });
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 12; scene.add(this.mesh);
    // fires
    const fg = new THREE.InstancedBufferGeometry(); fg.index = base.index; fg.attributes.position = base.attributes.position; fg.attributes.uv = base.attributes.uv; const fa = new Float32Array(sites.length * cols * 4), fb = new Float32Array(sites.length * cols); k = 0; sites.forEach((s, i) => { for (let c = 0; c < cols; c++) { fa.set([s.x, s.y, s.z, i], k * 4); fb[k++] = c; } }); fg.setAttribute('aO', new THREE.InstancedBufferAttribute(fa, 4)); fg.setAttribute('aC', new THREE.InstancedBufferAttribute(fb, 1)); fg.instanceCount = k;
    const fm = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aO; attribute float aC; ${common} uniform vec3 uRight; varying vec2 vU; varying float vA; void main(){ vU = uv; float age = uTime - uStart - aO.w * uGap; vA = step(aC + 0.5, uCount) * smoothstep(0.0, 1.2, age) * step(0.0, age); vec3 c = aO.xyz + uRight * (aC - (uCount - 1.0) * 0.5) * 2.7 + vec3(0.0, 1.2, 0.0); vec4 mv = viewMatrix * vec4(c, 1.0); float s = 5.0 + uNight * 6.0 + clamp(-mv.z * 0.012, 0.0, 20.0) * uNight; mv.xy += position.xy * s; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${NOISE} varying vec2 vU; varying float vA; ${common} void main(){ if (vA < 0.01) discard; vec2 q = vU * 2.0 - 1.0; float r = length(q); float n = dNoise(vec2(q.x * 5.0, q.y * 3.0 - uTime * 5.0)); float w = mix(0.34, 0.03, smoothstep(-0.3, 0.75, q.y)); float fl = smoothstep(w, w * 0.2, abs(q.x + (n - 0.5) * 0.18)) * smoothstep(-0.36, -0.2, q.y) * smoothstep(0.8, 0.1, q.y + n * 0.4); float gl = exp(-r * r * 9.0) * (0.12 + uNight * 0.4) * smoothstep(1.0, 0.6, r); vec3 c = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.75, 0.3), fl) * (fl * 3.0 + gl * (0.85 + 0.3 * n)); gl_FragColor = vec4(c * vA, 1.0); }` });
    this.fire = new THREE.Mesh(fg, fm); this.fire.frustumCulled = false; this.fire.renderOrder = 13; scene.add(this.fire); this.set(0);
  }
  set(count) { this.count = count; this.u.uCount.value = count; this.u.uStart.value = ATMOS.uTime.value; this.mesh.visible = this.fire.visible = count > 0; }
  light(key, sun) { const e = sun.elevation, l = 0.08 + 0.92 * smooth(-4, 14, e); this.u.uLit.value.setRGB(l * (0.6 + key.light[0] * 0.4), l * (0.6 + key.light[1] * 0.4), l * (0.6 + key.light[2] * 0.4)); this.u.uNight.value = 1 - smooth(-6, 3, e); }
  update(cam) { this.u.uRight.value.setFromMatrixColumn(cam.matrixWorld, 0); this.u.uRight.value.y = 0; this.u.uRight.value.normalize(); }
}
