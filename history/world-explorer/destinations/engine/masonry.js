// Stone architecture builders: merged wall geometry (with trapezoid doors/windows and gables),
// instanced cut-stone blocks for showpiece walls, boulders, and thatched roofs.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, patchMaterial } from './shaders.js?v=56';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class WallBuilder {
  constructor() { this.pos = []; this.nrm = []; this.uv = []; this.sty = []; }
  quad(a, b, c, d, style, centre, turfTop = null) {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a));
    if (n.lengthSq() < 1e-8) { n.subVectors(c, b).cross(new THREE.Vector3().subVectors(d, b)); if (n.lengthSq() < 1e-8) return; }
    n.normalize();
    const mid = a.clone().add(b).add(c).add(d).multiplyScalar(0.25);
    if (centre && n.dot(mid.clone().sub(centre)) < 0) { n.negate(); [b, d] = [d, b]; }
    let t; if (Math.abs(n.y) < 0.7) t = new THREE.Vector3(-n.z, 0, n.x).normalize();
    const uvOf = (p) => t ? [p.x * t.x + p.z * t.z, p.y] : [p.x, p.z];
    for (const p of [a, b, c, a, c, d]) { this.pos.push(p.x, p.y, p.z); this.nrm.push(n.x, n.y, n.z); this.uv.push(...uvOf(p)); this.sty.push(turfTop == null ? style : -1 - Math.max(0, turfTop(p) - p.y)); }
  }
  /** hexahedron: bottom b0..b3, top t0..t3 (same order, around the footprint) */
  hex(b, t, style, skipBottom = true) {
    const c = new THREE.Vector3(); [...b, ...t].forEach(p => c.add(p)); c.multiplyScalar(1 / 8);
    // style -1: terrace wall. aStyle then stores -1 minus the depth below the wall top, so turf can hang over the edge
    const tt = style === -1 ? (p) => { let y = t[0].y, m = 1e9; for (const q of t) { const e = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (e < m) { m = e; y = q.y; } } return y; } : null;
    this.quad(t[0], t[1], t[2], t[3], style, c, tt);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(b[i], b[j], t[j], t[i], style, c, tt); }
    if (!skipBottom) this.quad(b[3], b[2], b[1], b[0], style, c);
  }
  /** straight wall piece from a to b ([x,z]); y0/y1 bottom/top at each end; openings: [{u0,u1,sill,lintel,taper}] in metres along the wall */
  segment(a, b, yb0, yb1, yt0, yt1, thick, style, openings = []) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.05) return;
    const tx = dx / L, tz = dz / L, nx = -tz * thick / 2, nz = tx * thick / 2;
    const at = (u, y, side) => V(a[0] + tx * u + nx * side, y, a[1] + tz * u + nz * side);
    const yb = (u) => yb0 + (yb1 - yb0) * u / L, yt = (u) => yt0 + (yt1 - yt0) * u / L;
    const ops = openings.filter(o => o.u1 > o.u0 && o.u0 > 0.2 && o.u1 < L - 0.2).sort((p, q) => p.u0 - q.u0);
    if (!ops.length) { this.hex([at(0, yb(0), -1), at(L, yb(L), -1), at(L, yb(L), 1), at(0, yb(0), 1)], [at(0, yt(0), -1), at(L, yt(L), -1), at(L, yt(L), 1), at(0, yt(0), 1)], style); return; }
    const lin = Math.max(...ops.map(o => o.lintel));
    const ys = (uu) => Math.min(yb(uu) + lin, yt(uu));
    const solid = (sb, eb, st, et) => this.hex([at(sb, yb(sb), -1), at(eb, yb(eb), -1), at(eb, yb(eb), 1), at(sb, yb(sb), 1)], [at(st, ys(st), -1), at(et, ys(et), -1), at(et, ys(et), 1), at(st, ys(st), 1)], style);
    let pb = 0, pt = 0;
    for (const o of ops) {
      const tp = o.taper || 0; solid(pb, o.u0, pt, o.u0 + tp);
      if (o.sill > 0) { const k = tp * o.sill / o.lintel, y1 = (uu) => yb(uu) + o.sill;
        this.hex([at(o.u0, yb(o.u0), -1), at(o.u1, yb(o.u1), -1), at(o.u1, yb(o.u1), 1), at(o.u0, yb(o.u0), 1)], [at(o.u0 + k, y1(o.u0), -1), at(o.u1 - k, y1(o.u1), -1), at(o.u1 - k, y1(o.u1), 1), at(o.u0 + k, y1(o.u0), 1)], style); }
      pb = o.u1; pt = o.u1 - tp;
    }
    solid(pb, L, pt, L);
    if (yt(0) > ys(0) + 0.02 || yt(L) > ys(L) + 0.02)
      this.hex([at(0, ys(0), -1), at(L, ys(L), -1), at(L, ys(L), 1), at(0, ys(0), 1)], [at(0, yt(0), -1), at(L, yt(L), -1), at(L, yt(L), 1), at(0, yt(0), 1)], style);
  }
  /** polyline wall with per-vertex [x,z,top,bottom] */
  polyline(pts, thick, style) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; const ext = thick * 0.45;
      const a2 = [a[0] - dx / L * (i ? ext : 0), a[1] - dz / L * (i ? ext : 0)], b2 = [b[0] + dx / L * (i < pts.length - 2 ? ext : 0), b[1] + dz / L * (i < pts.length - 2 ? ext : 0)];
      this.segment(a2, b2, Math.min(a[3], b[3]) - 0.3, Math.min(a[3], b[3]) - 0.3, a[2], b[2], thick, style);
    }
  }
  /** triangular gable on top of a wall from a to b, rising to ridge height at the middle */
  gable(a, b, y, ridge, thick, style) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const tx = dx / L, tz = dz / L, nx = -tz * thick / 2, nz = tx * thick / 2;
    const at = (u, yy, s) => V(a[0] + tx * u + nx * s, yy, a[1] + tz * u + nz * s);
    const m = L / 2;
    this.hex([at(0, y, -1), at(L, y, -1), at(L, y, 1), at(0, y, 1)], [at(m - 0.02, ridge, -1), at(m + 0.02, ridge, -1), at(m + 0.02, ridge, 1), at(m - 0.02, ridge, 1)], style);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aStyle', new THREE.Float32BufferAttribute(this.sty, 1));
    g.computeBoundingSphere(); return g;
  }
}

/** Pillowed granite block (unit cube) – Inca stones bulge slightly with rounded edges. */
export function blockGeometry(seg = 2) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z); const edge = (ax > 0.49) + (ay > 0.49) + (az > 0.49);
    const k = edge >= 3 ? 0.88 : edge === 2 ? 0.95 : 1.06; // shrink corners, bulge faces
    p.setXYZ(i, x * (ax > 0.49 ? 1 : k), y * (ay > 0.49 ? 1 : k), z * (az > 0.49 ? 1 : k));
    if (edge >= 2) p.setXYZ(i, p.getX(i) * 0.96, p.getY(i) * 0.96, p.getZ(i) * 0.96);
  }
  g.computeVertexNormals(); return g;
}
export function boulderGeometry(seed = 1, detail = 2) {
  const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position; let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const o = [r() * 9, r() * 9, r() * 9];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 2.1 + o[0]) * Math.sin(y * 2.7 + o[1]) * Math.sin(z * 1.9 + o[2]) * 0.22 + Math.sin(x * 5.3 + y * 4.1 + o[0]) * 0.05;
    const k = 1 + n; p.setXYZ(i, x * k, y * k * 0.7, z * k); }
  g.computeVertexNormals(); return g;
}

/** Granite for instanced blocks/boulders: per-instance colour + world-space grain + lichen. */
export function stoneMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xb4b4b4, roughness: 0.82, metalness: 0 });
  m.userData.cacheKey = 'stone';
  patchMaterial(m, (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        { vec4 w = vec4(transformed,1.0);
          #ifdef USE_INSTANCING
          w = instanceMatrix * w;
          #endif
          vSP = (modelMatrix * w).xyz; vSN = normalize(mat3(modelMatrix) * objectNormal); }`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float g = dNoise(vSP.xz*21.0 + vSP.y*17.0); float b = dFbm(vSP.xz*1.3 + vSP.y*1.1, 4);
          diffuseColor.rgb *= vec3(0.34, 0.325, 0.29) * (0.8 + 0.25*g) * (0.85 + 0.3*b);
          float l = smoothstep(0.64, 0.8, dFbm(vSP.xz*0.9 - vSP.y*0.7 + 3.0, 4)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.58,0.44), l*0.35);
          float moss = smoothstep(0.5, 0.95, vSN.y) * smoothstep(0.55, 0.75, dFbm(vSP.xz*0.6, 3)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09,0.12,0.04), moss*0.6); }`);
  });
  return m;
}

/** Lay courses of cut blocks along a path. path(u) -> {x,z,angle}; length L; openings [{u0,u1,sill,lintel,taper}] */
export function blockCourses({ path, L, y0, height, thick, rows, openings = [], seed = 3 }) {
  const out = []; let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let y = y0; let row = 0;
  while (y < y0 + height - 0.05) {
    const taperRow = (y - y0) / height; const rh = Math.min(rows[row % rows.length] * (1 - taperRow * 0.25), y0 + height - y);
    let u = r() * 0.4;
    while (u < L) {
      let bl = 0.55 + r() * 0.75; if (u + bl > L) bl = L - u; if (bl < 0.12) break;
      const um = u + bl / 2, ym = y + rh / 2;
      const hole = openings.some(o => { const tp = o.taper * ((ym - y0 - (o.sill || 0)) / (o.lintel - (o.sill || 0))); return ym > y0 + (o.sill || 0) && ym < y0 + o.lintel && um > o.u0 + tp && um < o.u1 - tp; });
      if (!hole) { const p = path(um); const inset = taperRow * 0.12; out.push({ x: p.x + Math.cos(p.angle + Math.PI / 2) * inset, y: ym, z: p.z + Math.sin(p.angle + Math.PI / 2) * inset, ry: -p.angle, sx: bl * 0.985, sy: rh * 0.97, sz: thick * (0.92 + r() * 0.1), c: 0.88 + r() * 0.24 }); }
      u += bl;
    }
    y += rh; row++;
  }
  return out;
}
/** Turn a list of {x,y,z,ry,sx,sy,sz,c} into one InstancedMesh */
export function instanceBlocks(list, geo, mat, { cast = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, list.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  list.forEach((b, i) => { e.set(b.rx || 0, b.ry || 0, b.rz || 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.sx, b.sy, b.sz)); m.setMatrixAt(i, m4); col.setRGB(b.c, b.c * 0.99, b.c * 0.96); m.setColorAt(i, col); });
  m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); return m;
}

/** Thatched roof for a rectangular house. rect = 4 corners [x,z] in order; wallTop y; returns BufferGeometry (uv: along ridge, up slope in m) */
export function thatchRoof(rect, wallTop, { pitch = 52, over = 0.55, thick = 0.35 } = {}) {
  const P = rect.map(p => new THREE.Vector2(p[0], p[1]));
  const e01 = P[0].distanceTo(P[1]), e12 = P[1].distanceTo(P[2]);
  // ridge parallel to the long side
  const [a, b, c, d] = e01 >= e12 ? P : [P[1], P[2], P[3], P[0]];
  const len = a.distanceTo(b), wid = b.distanceTo(c);
  const ax = new THREE.Vector2().subVectors(b, a).normalize(), ac = new THREE.Vector2().subVectors(d, a).normalize();
  const o = a.clone(); const rise = Math.tan(pitch * Math.PI / 180) * (wid / 2 + over);
  const pt = (u, v, y) => V(o.x + ax.x * u + ac.x * v, y, o.y + ax.y * u + ac.y * v);
  const pos = [], uv = [];
  const quadP = (p0, p1, p2, p3, uvs) => { [p0, p1, p2, p0, p2, p3].forEach((p, i) => { pos.push(p.x, p.y, p.z); const k = [0, 1, 2, 0, 2, 3][i]; uv.push(uvs[k][0], uvs[k][1]); }); };
  const eaveY = wallTop - Math.tan(pitch * Math.PI / 180) * over * 0.6, ridgeY = wallTop + rise * 0.85;
  const slopeLen = Math.hypot(wid / 2 + over, ridgeY - eaveY);
  for (const side of [0, 1]) {
    const v0 = side ? wid + over : -over, vr = wid / 2;
    const e0 = pt(-over, v0, eaveY), e1 = pt(len + over, v0, eaveY), r1 = pt(len + over, vr, ridgeY), r0 = pt(-over, vr, ridgeY);
    quadP(e0, e1, r1, r0, [[0, 0], [len + 2 * over, 0], [len + 2 * over, slopeLen], [0, slopeLen]]);
    const dn = V(0, -thick, 0); // underside
    quadP(e1.clone().add(dn), e0.clone().add(dn), r0.clone().add(dn), r1.clone().add(dn), [[0, 0], [len, 0], [len, slopeLen], [0, slopeLen]]);
    quadP(e0.clone().add(dn), e1.clone().add(dn), e1, e0, [[0, 0], [len, 0], [len, 0.3], [0, 0.3]]); // eave edge
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return { geo: g, ridgeY, a, b, c, d, len, wid };
}

/** Stone carved from one block: a stack of irregular many-sided pieces with worn, chamfered edges.
 *  parts: [{ p: [[x,z]...] (counter-clockwise from above), y0, y1, taper (0–1), dx, dz (lean of the top), bevel }] */
export function carvedStone(parts) {
  const pos = [], tri = (a, b, c) => pos.push(...a, ...c, ...b);
  const strip = (lo, hi) => { const n = lo.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(lo[i], hi[i], lo[j]); tri(lo[j], hi[i], hi[j]); } };
  for (const q of parts) {
    const n = q.p.length, cx = q.p.reduce((a, v) => a + v[0], 0) / n, cz = q.p.reduce((a, v) => a + v[1], 0) / n, bv = q.bevel === undefined ? 0.06 : q.bevel;
    const ring = (k, y, inset, tilt) => q.p.map(v => { const ex = v[0] - cx, ez = v[1] - cz, L = Math.hypot(ex, ez), s = (1 - (q.taper || 0) * k) * Math.max(0.1, 1 - inset / L); return [cx + ex * s + (q.dx || 0) * k, y + (tilt ? ex * (q.tx || 0) + ez * (q.tz || 0) : 0), cz + ez * s + (q.dz || 0) * k]; });
    const r0 = ring(0, q.y0, 0), rm = ring(0.5, (q.y0 + q.y1) / 2, -0.03), r1 = ring(1, q.y1 - bv, 0, true), r2 = ring(1, q.y1 - bv * 0.3, bv * 0.35, true), r3 = ring(1, q.y1, bv * 1.2, true);
    strip(r0, rm); strip(rm, r1); strip(r1, r2); strip(r2, r3);
    const c = [cx + (q.dx || 0), q.y1 + 0.01, cz + (q.dz || 0)]; for (let i = 0; i < n; i++) tri(r3[i], c, r3[(i + 1) % n]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
