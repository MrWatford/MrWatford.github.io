// Terrain: loads baked height PNGs (R*256+G = height*10), samples them, and builds a chunked LOD mesh.
// Layers, finest first: "site" (1 m, hand-carved terraces), "near" (≈9 m real elevation), "far" (≈75 m ring of peaks).
import * as THREE from '../../lib/three.module.min.js';

export async function loadHeightPNG(url, scale = 0.1) {
  const blob = await (await fetch(url)).blob();
  let bmp;
  try { bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
  catch (e) { bmp = await createImageBitmap(blob); }
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const out = new Float32Array(c.width * c.height);
  for (let i = 0, j = 0; i < out.length; i++, j += 4) out[i] = (d[j] * 256 + d[j + 1]) * scale;
  return { w: c.width, h: c.height, data: out };
}

export class HeightField {
  constructor(img, x0, z0, step) { Object.assign(this, { w: img.w, h: img.h, data: img.data, x0, z0, step }); }
  contains(x, z, margin = 0) {
    const fx = (x - this.x0) / this.step, fz = (z - this.z0) / this.step;
    return fx >= margin && fz >= margin && fx <= this.w - 1 - margin && fz <= this.h - 1 - margin;
  }
  edgeDist(x, z) { const fx = (x - this.x0) / this.step, fz = (z - this.z0) / this.step; return Math.min(fx, fz, this.w - 1 - fx, this.h - 1 - fz) * this.step; }
  get(i, j) { i = i < 0 ? 0 : i >= this.w ? this.w - 1 : i; j = j < 0 ? 0 : j >= this.h ? this.h - 1 : j; return this.data[j * this.w + i]; }
  bilinear(x, z) {
    const fx = (x - this.x0) / this.step, fz = (z - this.z0) / this.step; const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j;
    return (this.get(i, j) * (1 - tx) + this.get(i + 1, j) * tx) * (1 - tz) + (this.get(i, j + 1) * (1 - tx) + this.get(i + 1, j + 1) * tx) * tz;
  }
  bicubic(x, z) {
    const fx = (x - this.x0) / this.step, fz = (z - this.z0) / this.step; const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, ty = fz - j;
    const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    const row = (jj) => cr(this.get(i - 1, jj), this.get(i, jj), this.get(i + 1, jj), this.get(i + 2, jj), tx);
    return cr(row(j - 1), row(j), row(j + 1), row(j + 2), ty);
  }
}

// small deterministic value noise for sub-DEM detail (keeps steep slopes from looking melted)
function h2(x, z) { let n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n); }
function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j; const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (h2(i, j) * (1 - ux) + h2(i + 1, j) * ux) * (1 - uz) + (h2(i, j + 1) * (1 - ux) + h2(i + 1, j + 1) * ux) * uz; }
function ridged(x, z) { let s = 0, a = 1, f = 1; for (let o = 0; o < 3; o++) { s += a * (1 - Math.abs(vnoise(x * f, z * f) * 2 - 1)); a *= 0.5; f *= 2.03; } return s / 1.75; }

export class Terrain {
  /**
   * opts: { near, far, site (HeightField|null), material, farMaterial, chunkPx, carve(x,z,h)->h, quality }
   */
  constructor(opts) {
    Object.assign(this, opts);
    this.group = new THREE.Group(); this.group.name = 'terrain';
    this.chunks = []; this.queue = [];
    const n = this.near, cp = this.chunkPx || 64; this.cp = cp;
    this.cn = Math.floor((n.w - 1) / cp);
    this.size = cp * n.step;
    for (let cj = 0; cj < this.cn; cj++) for (let ci = 0; ci < this.cn; ci++) {
      const x0 = n.x0 + ci * cp * n.step, z0 = n.z0 + cj * cp * n.step;
      const c = { ci, cj, x0, z0, cx: x0 + this.size / 2, cz: z0 + this.size / 2, lod: -1, want: -1, geos: [], mesh: null };
      c.cy = this.heightAt(c.cx, c.cz);
      this.chunks.push(c);
    }
    this.nearBox = { x0: n.x0, z0: n.z0, x1: n.x0 + this.cn * cp * n.step, z1: n.z0 + this.cn * cp * n.step };
    if (this.far) this.buildFar();
    if (this.site) this.buildSite();
  }
  // height of the real (unmodified) ground
  nearHeight(x, z) {
    let h = this.near.bicubic(x, z);
    const d = this.detail || 0;
    if (d > 0) {
      const gx = this.near.bilinear(x + 12, z) - this.near.bilinear(x - 12, z), gz = this.near.bilinear(x, z + 12) - this.near.bilinear(x, z - 12);
      const slope = Math.min(1, Math.hypot(gx, gz) / 24);
      h += (ridged(x / 38, z / 38) - 0.5) * d * slope * 2.2 + (vnoise(x / 9, z / 9) - 0.5) * d * 0.5 * slope;
    }
    if (this.carve) h = this.carve(x, z, h);
    return h;
  }
  heightAt(x, z) {
    const s = this.site;
    if (s && s.contains(x, z, 1)) {
      const e = s.edgeDist(x, z), hs = s.bilinear(x, z);
      if (e > 12) return hs;
      const hn = this.nearHeight(x, z); const t = Math.max(0, (e - 2) / 10); return hn + (hs - hn) * t;
    }
    if (this.near.contains(x, z, 2)) return this.nearHeight(x, z);
    if (this.far) return this.far.bilinear(x, z);
    return this.near.bilinear(x, z);
  }
  normalAt(x, z, e = 2, out = new THREE.Vector3()) {
    const hx = this.heightAt(x + e, z) - this.heightAt(x - e, z), hz = this.heightAt(x, z + e) - this.heightAt(x, z - e);
    return out.set(-hx, 2 * e, -hz).normalize();
  }
  inSite(x, z, pad = 0) { const s = this.site; if (!s) return false; return x > s.x0 + pad && z > s.z0 + pad && x < s.x0 + (s.w - 1) * s.step - pad && z < s.z0 + (s.h - 1) * s.step - pad; }

  makeGrid(x0, z0, w, d, segX, segZ, skirt, sinkSite) {
    const vx = segX + 1, vz = segZ + 1; const nv = vx * vz + (skirt ? 2 * (vx + vz) : 0);
    const pos = new Float32Array(nv * 3); const nrm = new Float32Array(nv * 3); const idx = [];
    const H = new Float32Array((vx + 2) * (vz + 2)); const dx = w / segX, dz = d / segZ;
    for (let j = -1; j <= segZ + 1; j++) for (let i = -1; i <= segX + 1; i++) {
      const x = x0 + i * dx, z = z0 + j * dz; let h = this.heightAt(x, z);
      if (sinkSite && this.inSite(x, z, 3)) { // stay under the detailed site mesh, even beside tall walls
        let lo = h; for (const k of [0.33, 0.66, 1]) for (let a = 0; a < 8; a++) { const sx = x + Math.cos(a * Math.PI / 4) * dx * k * 1.2, sz = z + Math.sin(a * Math.PI / 4) * dz * k * 1.2; if (this.inSite(sx, sz, 0)) lo = Math.min(lo, this.site.bilinear(sx, sz)); }
        h = (this.deepSink ? lo - 1 : Math.max(lo - 1, h - 14)) - 0.5; }
      H[(j + 1) * (vx + 2) + i + 1] = h;
    }
    let p = 0;
    for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) {
      let h = H[(j + 1) * (vx + 2) + i + 1]; const wp = this.warp && this.warp(x0 + i * dx, z0 + j * dz, dx, h); // optional: slide points onto a cliff edge so it is a clean line
      if (wp) h = wp[1]; pos[p * 3] = wp ? wp[0] : x0 + i * dx; pos[p * 3 + 1] = h; pos[p * 3 + 2] = wp ? wp[2] : z0 + j * dz;
      const hl = H[(j + 1) * (vx + 2) + i], hr = H[(j + 1) * (vx + 2) + i + 2], hu = H[j * (vx + 2) + i + 1], hd = H[(j + 2) * (vx + 2) + i + 1];
      let nx = (hl - hr) / (2 * dx), nz = (hu - hd) / (2 * dz); const l = Math.hypot(nx, 1, nz);
      nrm[p * 3] = nx / l; nrm[p * 3 + 1] = 1 / l; nrm[p * 3 + 2] = nz / l; p++;
    }
    for (let j = 0; j < segZ; j++) for (let i = 0; i < segX; i++) {
      const a = j * vx + i, b = a + 1, c = a + vx, e = c + 1;
      if ((i + j) & 1) idx.push(a, c, b, b, c, e); else idx.push(a, c, e, a, e, b);
    }
    if (this.warp) { // leave out paper-thin triangles made by sliding points onto an edge
      let o = 0; for (let k = 0; k < idx.length; k += 3) { const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2], ar = Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx), lg = Math.max(Math.hypot(ux, uy, uz), Math.hypot(wx, wy, wz), Math.hypot(ux - wx, uy - wy, uz - wz)); if (ar < lg * 0.03) continue; idx[o++] = idx[k]; idx[o++] = idx[k + 1]; idx[o++] = idx[k + 2]; }
      idx.length = o;
    }
    if (skirt) {
      const edge = [];
      for (let i = 0; i < vx; i++) edge.push(i);
      for (let j = 1; j < vz; j++) edge.push(j * vx + segX);
      for (let i = segX - 1; i >= 0; i--) edge.push(segZ * vx + i);
      for (let j = segZ - 1; j >= 0; j--) edge.push(j * vx);
      const start = p;
      for (const e of edge) { pos[p * 3] = pos[e * 3]; pos[p * 3 + 1] = pos[e * 3 + 1] - skirt; pos[p * 3 + 2] = pos[e * 3 + 2]; nrm[p * 3] = nrm[e * 3]; nrm[p * 3 + 1] = nrm[e * 3 + 1]; nrm[p * 3 + 2] = nrm[e * 3 + 2]; p++; }
      for (let k = 0; k < edge.length - 1; k++) { const a = edge[k], b = edge[k + 1], c = start + k, e2 = start + k + 1; idx.push(a, b, c, b, e2, c); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, p * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm.subarray(0, p * 3), 3));
    g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  lodSegs(l) { return [this.cp * 2, this.cp, this.cp / 2, this.cp / 4][l]; }
  buildChunk(c, l) {
    if (!c.geos[l]) c.geos[l] = this.makeGrid(c.x0, c.z0, this.size, this.size, this.lodSegs(l), this.lodSegs(l), 40 + l * 25, true);
    if (!c.mesh) { c.mesh = new THREE.Mesh(c.geos[l], this.material); c.mesh.receiveShadow = true; c.mesh.castShadow = false; c.mesh.matrixAutoUpdate = false; this.group.add(c.mesh); }
    c.mesh.geometry = c.geos[l]; c.lod = l;
  }
  buildFar() {
    const f = this.far, seg = this.farSegs || 224; const w = (f.w - 1) * f.step, d = (f.h - 1) * f.step;
    const g = this.makeGrid(f.x0, f.z0, w, d, seg, seg, 0, false);
    // sink the far ring wherever the near terrain covers it
    const p = g.attributes.position, nb = this.nearBox, m = 120;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const e = Math.min(x - nb.x0, z - nb.z0, nb.x1 - x, nb.z1 - z);
      if (e > -m) p.setY(i, p.getY(i) - Math.min(1, (e + m) / m) * 90);
    }
    g.computeBoundingSphere();
    this.farMesh = new THREE.Mesh(g, this.farMaterial || this.material); this.farMesh.receiveShadow = false; this.farMesh.matrixAutoUpdate = false;
    this.group.add(this.farMesh);
  }
  buildSite() {
    const s = this.site, r = this.siteRes || 2; const w = (s.w - 1) * s.step, d = (s.h - 1) * s.step;
    const g = this.makeGrid(s.x0, s.z0, w, d, Math.round(w / r), Math.round(d / r), 18, false);
    if (this.snap) this.snapSteps(g, (Math.round(w / r) + 1) * (Math.round(d / r) + 1), r);
    this.siteMesh = new THREE.Mesh(g, this.material); this.siteMesh.receiveShadow = true; this.siteMesh.matrixAutoUpdate = false;
    this.group.add(this.siteMesh);
  }
  /** Moves site-mesh vertices next to retaining walls onto the wall faces, so each step in the
   *  ground happens inside the wall: flat tread behind the wall top, lower tread at its foot. */
  snapSteps(g, nGrid, r) {
    const s = this.site, half = this.snap.half || 0.42, near = Math.max(r * 0.85, 1.7), reach = Math.max(near, r * 1.5), segs = [], CELL = 6, hash = new Map();
    for (const l of this.snap.lines) for (let k = 0; k < l.length - 1; k++) segs.push([l[k][0], l[k][1], l[k + 1][0], l[k + 1][1], k === 0, k === l.length - 2]);
    segs.forEach((q, i) => { const x0 = Math.floor((Math.min(q[0], q[2]) - reach) / CELL), x1 = Math.floor((Math.max(q[0], q[2]) + reach) / CELL), z0 = Math.floor((Math.min(q[1], q[3]) - reach) / CELL), z1 = Math.floor((Math.max(q[1], q[3]) + reach) / CELL);
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const k = a * 65536 + b; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(i); } });
    const pos = g.attributes.position.array, nrm = g.attributes.normal.array; let moved = 0; const vx = Math.round((s.w - 1) * s.step / r) + 1, side = new Int8Array(nGrid), wait = [];
    const put = (v, q) => { pos[v * 3] = q[0]; pos[v * 3 + 1] = q[1]; pos[v * 3 + 2] = q[2]; nrm[v * 3] = 0; nrm[v * 3 + 1] = 1; nrm[v * 3 + 2] = 0; side[v] = q[3]; moved++; };
    for (let v = 0; v < nGrid; v++) {
      const x = pos[v * 3], z = pos[v * 3 + 2]; const list = hash.get(Math.floor(x / CELL) * 65536 + Math.floor(z / CELL)); if (!list) continue;
      let best = null, bd = reach;
      for (const i of list) { const q = segs[i]; const dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz || 1; const t = ((x - q[0]) * dx + (z - q[1]) * dz) / L2; if ((q[4] ? t < 0.02 : t < -0.02) || (q[5] ? t > 0.98 : t > 1.02)) continue;
        const px = q[0] + dx * t, pz = q[1] + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; const L = Math.sqrt(L2); best = { px, pz, nx: -dz / L, nz: dx / L }; } }
      if (!best) continue;
      let { px, pz, nx, nz } = best; const hA = s.bilinear(px + nx * 1.3, pz + nz * 1.3), hB = s.bilinear(px - nx * 1.3, pz - nz * 1.3);
      if (Math.abs(hA - hB) < 0.35) continue;
      if (hB > hA) { nx = -nx; nz = -nz; } // n points to the upper side
      const up = (x - px) * nx + (z - pz) * nz >= 0, sg = up ? 1 : -1;
      const q = [px + nx * half * sg, up ? Math.max(hA, hB) : Math.min(hA, hB), pz + nz * half * sg, sg];
      if (bd < near) put(v, q); else wait.push([v, q]);
    }
    // a triangle that crosses a wall must have both ends tucked in, or it shows as a grass spike on the wall face
    const late = wait.filter(([v, q]) => [-1, 1, -vx, vx, -vx - 1, -vx + 1, vx - 1, vx + 1].some(k => side[v + k] === -q[3])); late.forEach(([v, q]) => put(v, q));
    g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); this.snapped = moved;
  }
  /** choose LODs from the camera position; builds at most `budget` new chunk meshes per call */
  update(cam, budget = 2) {
    const px = cam.position.x, py = cam.position.y, pz = cam.position.z; const s = this.size;
    const d0 = this.lodDist || [700, 1700, 3800];
    const todo = [];
    for (const c of this.chunks) {
      const dx = Math.max(Math.abs(px - c.cx) - s / 2, 0), dz = Math.max(Math.abs(pz - c.cz) - s / 2, 0);
      const dist = Math.hypot(dx, dz, (py - c.cy) * 0.5);
      let l = dist < d0[0] ? 0 : dist < d0[1] ? 1 : dist < d0[2] ? 2 : 3;
      if (this.maxLod0 === false && l === 0) l = 1;
      if (l !== c.lod) todo.push([dist, c, l]);
    }
    todo.sort((a, b) => a[0] - b[0]);
    let built = 0;
    for (const [, c, l] of todo) {
      const cached = !!c.geos[l];
      if (!cached && c.lod >= 0 && built >= budget) continue;
      this.buildChunk(c, l); if (!cached) built++;
    }
    return todo.length - built;
  }
}
