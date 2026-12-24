// Instanced trees grouped into spatial tiles (so off-screen tiles are culled). Procedural crowns, no textures.
import * as THREE from '../../lib/three.module.min.js';
import { LEAF_CELLS, BARK_CELL } from './foliage-atlas.js?v=56';

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/** Merge simple geometries (position/normal/color only). */
function merge(list) {
  let n = 0, ni = 0; list.forEach(g => { n += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(ni);
  let o = 0, oi = 0;
  for (const g of list) {
    const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nrm.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
    if (g.index) { for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + o; oi += g.index.count; } else { for (let i = 0; i < c; i++) idx[oi + i] = o + i; oi += c; }
    o += c;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
function blob(cx, cy, cz, r, detail, colA, colB, R, squash = 0.8) {
  const g = new THREE.IcosahedronGeometry(r, detail); const p = g.attributes.position; const n = new Float32Array(p.count * 3), c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + (R() - 0.5) * 0.35; x *= k; z *= k; y *= squash * k;
    const l = Math.hypot(x, y / squash, z) || 1; n[i * 3] = x / l; n[i * 3 + 1] = (y / squash) / l * 0.8 + 0.2; n[i * 3 + 2] = z / l;
    p.setXYZ(i, x + cx, y + cy, z + cz);
    const t = THREE.MathUtils.clamp((y / r) * 0.5 + 0.5 + (R() - 0.5) * 0.3, 0, 1);
    c[i * 3] = colA[0] + (colB[0] - colA[0]) * t; c[i * 3 + 1] = colA[1] + (colB[1] - colA[1]) * t; c[i * 3 + 2] = colA[2] + (colB[2] - colA[2]) * t;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g.toNonIndexed ? g : g;
}
function trunk(h, r) {
  const g = new THREE.CylinderGeometry(r * 0.6, r, h, 5, 1, true); g.translate(0, h / 2, 0); const c = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < c.length; i += 3) { c[i] = 0.12; c[i + 1] = 0.09; c[i + 2] = 0.06; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
/** Leafy trees: a bent trunk that forks into limbs, with branch sprays gathered in uneven clumps at the limb ends.
 *  rich = close-up version; otherwise fewer, larger sprays. Unit height ≈ 1. uv points into the foliage atlas. */
function cardTree(v, rich, lite = false) {
  const R = rng(311 + v * 41); const pos = [], nrm = [], col = [], uv = [];
  const sh = [ // clumps, crown centre y, spread xz, spread y, first fork, lean, tint
    { n: 8, cy: 0.66, rx: 0.27, ry: 0.2, fork: 0.3, lean: 0.05, tint: [0.95, 1.0, 0.72] },
    { n: 7, cy: 0.62, rx: 0.15, ry: 0.29, fork: 0.26, lean: 0.03, tint: [0.80, 0.95, 0.70] },
    { n: 9, cy: 0.7, rx: 0.36, ry: 0.13, fork: 0.38, lean: 0.09, tint: [1.05, 1.0, 0.62] },
    { n: 7, cy: 0.5, rx: 0.27, ry: 0.24, fork: 0.14, lean: 0.07, tint: [0.85, 0.98, 0.74] },
  ][v];
  const push = (p, n, c, t) => { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]); uv.push(t[0], t[1]); };
  const tri = (a, b, c, na, nb, nc, ca, cb, cc, ta, tb, tc) => { push(a, na, ca, ta); push(b, nb, cb, tb); push(c, nc, cc, tc); };
  const SIDES = rich ? 7 : lite ? 3 : 4, [bu, bv, bs] = BARK_CELL;
  const limb = (p0, p1, r0, r1) => { const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); const v1 = Math.min(1, len * 2.2);
    for (let k = 0; k < SIDES; k++) { const a0 = k / SIDES * 6.2832, a1 = (k + 1) / SIDES * 6.2832; const at = (p, r, a) => [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r];
      const n0 = [Math.cos(a0), 0, Math.sin(a0)], n1 = [Math.cos(a1), 0, Math.sin(a1)]; const t = (q, w) => [bu + bs * q / SIDES, bv + bs * w]; const c = [0.85, 0.8, 0.74];
      tri(at(p0, r0, a0), at(p1, r1, a0), at(p1, r1, a1), n0, n0, n1, c, c, c, t(k, 0), t(k, v1), t(k + 1, v1)); tri(at(p0, r0, a0), at(p1, r1, a1), at(p0, r0, a1), n0, n1, n1, c, c, c, t(k, 0), t(k + 1, v1), t(k + 1, 0)); } };
  // trunk in three bent pieces, flared at the root
  const la = R() * 6.283, lx = Math.cos(la) * sh.lean, lz = Math.sin(la) * sh.lean; const top = sh.cy + sh.ry * 0.3;
  const tk = [[0, -0.06, 0], [lx * 0.25, 0.05, lz * 0.25], [lx * 0.9, sh.fork, lz * 0.9], [lx * 0.5 + (R() - 0.5) * 0.06, (sh.fork + top) / 2, lz * 0.5 + (R() - 0.5) * 0.06], [lx + (R() - 0.5) * 0.05, top, lz + (R() - 0.5) * 0.05]];
  const tr = [0.036, 0.024, 0.02, 0.012, 0.004]; if (lite) limb(tk[0], tk[3], 0.03, 0.012); else for (let i = 0; i < 4; i++) limb(tk[i], tk[i + 1], tr[i], tr[i + 1]);
  const trunkAt = (y) => { for (let i = 1; i < 5; i++) if (y <= tk[i][1]) { const f = (y - tk[i - 1][1]) / (tk[i][1] - tk[i - 1][1]); return tk[i].map((q, k) => tk[i - 1][k] + (q - tk[i - 1][k]) * f); } return tk[4]; };
  // clumps spread by the golden angle, so gaps and lobes look natural
  const clumps = []; for (let i = 0; i < sh.n; i++) { const f = (i + 0.5) / sh.n, a = la + i * 2.4 + (R() - 0.5) * 0.7, y = 1 - 2 * f, rr = Math.sqrt(1 - y * y * 0.8) * (0.62 + R() * 0.45);
    clumps.push({ c: [lx + Math.cos(a) * rr * sh.rx, sh.cy + y * sh.ry * (0.8 + R() * 0.3), lz + Math.sin(a) * rr * sh.rx], r: 0.115 + R() * 0.055, k: 0.86 + R() * 0.28 }); }
  clumps.push({ c: [tk[4][0], top + 0.05, tk[4][2]], r: 0.13, k: 1.08 });
  const cards = rich ? 20 : lite ? 2 : 6;
  for (const q of clumps) {
    const from = trunkAt(Math.max(sh.fork, q.c[1] - 0.16 - R() * 0.08)), mid = from.map((w, k) => (w + q.c[k]) / 2 + (k === 1 ? -0.02 : (R() - 0.5) * 0.03));
    if (!lite) limb(from, mid, 0.011, 0.008); if (rich) limb(mid, q.c, 0.008, 0.003);
    for (let i = 0; i < cards; i++) {
      const f = (i + 0.5) / cards, yy = 1 - 1.75 * f, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), a = i * 2.4 + R(); const dir = [Math.cos(a) * rr, yy, Math.sin(a) * rr];
      const s = q.r * (rich ? 1.2 : lite ? 2.7 : 1.9) * (0.8 + R() * 0.45);
      // the spray grows outward from inside the clump and droops a little
      const grow = [dir[0], dir[1] * 0.7 + 0.12, dir[2]]; const gl = Math.hypot(...grow); grow.forEach((w, k) => grow[k] = w / gl);
      const rnd = [R() - 0.5, R() - 0.5, R() - 0.5]; let side = [grow[1] * rnd[2] - grow[2] * rnd[1], grow[2] * rnd[0] - grow[0] * rnd[2], grow[0] * rnd[1] - grow[1] * rnd[0]]; const sl = Math.hypot(...side) || 1; side = side.map(w => w / sl);
      const o = q.c.map((w, k) => w + dir[k] * q.r * 0.12); const at = (sx, sy) => o.map((w, k) => w + side[k] * sx * s + grow[k] * sy * s - (k === 1 ? sy * sy * s * 0.16 : 0));
      // light the crown as one soft volume: mostly the clump's own roundness, partly the whole crown
      const nn = (p) => { const n = [(p[0] - q.c[0]) / q.r + (p[0] - lx) / sh.rx * 0.6, (p[1] - q.c[1]) / q.r + (p[1] - sh.cy) / sh.ry * 0.6 + 0.35, (p[2] - q.c[2]) / q.r + (p[2] - lz) / sh.rx * 0.6]; const l = Math.hypot(...n) || 1; return n.map(w => w / l); };
      const cc = (p) => { const dC = Math.min(1, Math.hypot(p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]) / (q.r * 1.3)), hi = THREE.MathUtils.clamp((p[1] - sh.cy) / (sh.ry * 1.6) * 0.5 + 0.5, 0, 1); const k = 0.6 * q.k * (0.38 + 0.62 * dC) * (0.62 + 0.5 * hi); return sh.tint.map(w => w * k); };
      const [cu, cv] = LEAF_CELLS[Math.floor(R() * 3)], e = 0.004, fl = R() < 0.5; const t = (sx, sy) => [cu + e + (0.5 - 2 * e) * (fl ? 0.5 - sx : sx + 0.5), cv + e + (0.5 - 2 * e) * sy];
      const P = [at(-0.5, 0), at(0.5, 0), at(0.5, 1), at(-0.5, 1)], N = P.map(nn), C = P.map(cc), U = [t(-0.5, 0), t(0.5, 0), t(0.5, 1), t(-0.5, 1)];
      tri(P[0], P[1], P[2], N[0], N[1], N[2], C[0], C[1], C[2], U[0], U[1], U[2]); tri(P[0], P[2], P[3], N[0], N[2], N[3], C[0], C[2], C[3], U[0], U[2], U[3]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
/** A few tree shapes (unit height ≈ 1). detail 0 = far version; detail 2 = leaf-card version */
export function treeVariants(detail) {
  if (detail === -1) return [0, 1, 2, 3].map(v => cardTree(v, false, true));
  if (detail >= 2) return [0, 1, 2, 3].map(v => cardTree(v, detail === 3));
  const out = []; const dark = [0.03, 0.06, 0.02], light = [0.11, 0.17, 0.05], olive = [0.12, 0.14, 0.05];
  for (let v = 0; v < 4; v++) {
    const R = rng(91 + v * 17); const parts = [trunk(0.55, 0.035)];
    const nb = detail ? 4 + v : 2;
    for (let i = 0; i < nb; i++) {
      const a = R() * Math.PI * 2, d = R() * 0.18; const top = v === 3 ? light : (v === 1 ? olive : light);
      parts.push(blob(Math.cos(a) * d, 0.62 + R() * 0.28, Math.sin(a) * d, 0.2 + R() * 0.12, detail ? 1 : 0, dark, top, R, v === 2 ? 1.2 : 0.75));
    }
    if (v === 2 && detail) parts.push(blob(0, 1.0, 0, 0.12, 1, dark, light, R, 1.4)); // taller narrow crown
    out.push(merge(parts.map(g => g.index ? g.toNonIndexed() : g)));
  }
  return out;
}

/**
 * Scatter trees. opts: { terrain, center:[x,z], radius, count, accept(x,z,y,normal)->bool, tile, material, castShadow, detailRadius }
 */
export function scatterTrees(scene, opts) {
  const { terrain, center, radius, count, accept, tile = 600, material } = opts;
  const R = rng(opts.seed || 7); const near = treeVariants(opts.leafMaterial ? 2 : 1), far = treeVariants(opts.leafMaterial ? -1 : 0), rich = opts.leafMaterial ? treeVariants(3) : null;
  const tiles = new Map(); const nrm = new THREE.Vector3(); let placed = 0, tries = 0;
  while (placed < count && tries < count * 12) {
    tries++;
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * radius; const sp = opts.sample && opts.sample(R); const x = sp ? sp[0] : center[0] + Math.cos(a) * r, z = sp ? sp[1] : center[1] + Math.sin(a) * r;
    // clumping
    const cl = Math.sin(x * 0.013 + Math.sin(z * 0.011) * 2) * Math.cos(z * 0.017 + x * 0.004);
    if (cl < -0.35 && R() < (opts.dense ? 0.25 : 0.7)) continue;
    const y = terrain.heightAt(x, z); terrain.normalAt(x, z, 3, nrm);
    if (nrm.y < 0.5 || y > 3400) continue;
    if (accept && !accept(x, z, y, nrm)) continue;
    const key = Math.floor(x / tile) + ',' + Math.floor(z / tile);
    if (!tiles.has(key)) tiles.set(key, []);
    const dc = opts.distance ? opts.distance(x, z) : (opts.detailSpots || []).some(d => Math.hypot(x - d[0], z - d[1]) < d[2]) ? 0 : Math.hypot(x - center[0], z - center[1]); // full detail near the centre and near far-off viewpoints
    tiles.get(key).push([x, y, z, ((9 + R() * 11) * (opts.size || 1) + (nrm.y < 0.75 ? -3 : 0)) * (opts.sizeAt ? opts.sizeAt(x, z) : 1), R(), Math.floor(R() * 4), dc]);
    placed++;
  }
  const group = new THREE.Group(); group.name = 'trees'; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0); const detailR = opts.detailRadius || 700;
  if (opts.dynamic) { // detail follows the camera: each tile holds its trees once and swaps between full, medium and simple shapes
    const list = [], hide = opts.hideAt || 1e9, richR = opts.richRadius || 0; const make = (geo, items, det) => {
      const mesh = new THREE.InstancedMesh(geo, opts.leafMaterial || material, items.length);
      items.forEach((t, i) => { q.setFromAxisAngle(up, t[4] * 6.283); const sc = t[3]; s.set(sc * (0.9 + t[4] * 0.3), sc, sc * (0.9 + (1 - t[4]) * 0.3)); p.set(t[0], t[1] - Math.min(0.6, sc * 0.08), t[2]); m4.compose(p, q, s); mesh.setMatrixAt(i, m4);
        const k = (0.75 + t[4] * 0.5) * (det || !opts.leafMaterial ? 1 : 1.2), c = opts.tint ? opts.tint(t) : [1, 1, 0.85]; col.setRGB(k * c[0], k * c[1], k * c[2]); mesh.setColorAt(i, col); });
      mesh.computeBoundingSphere(); mesh.castShadow = !!(opts.castShadow && det); mesh.receiveShadow = !!det; mesh.visible = false; group.add(mesh); return mesh; };
    for (const items of tiles.values()) {
      const b = new THREE.Box3(); items.forEach(t => b.expandByPoint(p.set(t[0], t[1], t[2]))); const T = { c: b.getCenter(new THREE.Vector3()), r: b.getSize(new THREE.Vector3()).length() / 2, lod: -1, m: [[make(far[items.length % 4], items, 0)], [], []] };
      for (let v = 0; v < 4; v++) { const it = items.filter(t => t[5] === v); if (!it.length) continue; const a = make(near[v], it, 1); T.m[1].push(a); if (rich && richR > 1) { const g = new THREE.InstancedMesh(rich[v], a.material, it.length); g.instanceMatrix = a.instanceMatrix; g.instanceColor = a.instanceColor; g.boundingSphere = a.boundingSphere; g.castShadow = a.castShadow; g.receiveShadow = true; g.visible = false; group.add(g); T.m[2].push(g); } }
      list.push(T);
    }
    scene.add(group);
    return { group, count: placed, update(cam) { for (const T of list) { const d = Math.max(0, cam.position.distanceTo(T.c) - T.r * 0.7), l = d > hide ? -1 : d < richR && T.m[2].length ? 2 : d < detailR ? 1 : 0; if (l === T.lod) continue; if (T.lod >= 0) for (const m of T.m[T.lod]) m.visible = false; if (l >= 0) for (const m of T.m[l]) m.visible = true; T.lod = l; } } };
  }
  for (const list of tiles.values()) {
    for (let v = 0; v < 4; v++) for (const det of [2, 1, 0]) {
      const items = list.filter(t => t[5] === v && (t[6] < detailR ? (rich && t[6] < (opts.richRadius || 330) ? 2 : 1) : 0) === det); if (!items.length) continue;
      const mesh = new THREE.InstancedMesh(det === 2 ? rich[v] : det ? near[v] : far[v], opts.leafMaterial || material, items.length);
      items.forEach((t, i) => {
        q.setFromAxisAngle(up, t[4] * 6.283); const sc = t[3]; s.set(sc * (0.9 + t[4] * 0.3), sc, sc * (0.9 + (1 - t[4]) * 0.3)); p.set(t[0], t[1] - 0.6, t[2]);
        m4.compose(p, q, s); mesh.setMatrixAt(i, m4);
        const k = (0.75 + t[4] * 0.5) * (det || !opts.leafMaterial ? 1 : 1.2); col.setRGB(k * (0.9 + 0.2 * Math.sin(t[0])), k, k * 0.85); if (opts.tint) { const w = opts.tint(t); col.setRGB(k * w[0], k * w[1], k * w[2]); } mesh.setColorAt(i, col);
      });
      mesh.computeBoundingSphere(); mesh.castShadow = !!(opts.castShadow && det); mesh.receiveShadow = !!det;
      group.add(mesh);
    }
  }
  scene.add(group);
  return { group, count: placed };
}
