// Roblux — reusable art kit. Every prop is built in code from shaped, beveled geometry and painted
// textures: rounded stone blocks, trees with clumpy canopies, flower beds, lamps, benches, balustrades,
// floating islands, waterfalls, waving banners, portal arches, towers and signs. Repeated props are
// GPU-instanced and foliage sways in the wind through a tiny shader patch.
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "./textures.js";

export const uTime = { value: 0 };
const V = THREE.Vector3;

// ---------------------------------------------------------------- geometry helpers
// Box with rounded edges (radius r, k steps per bevel) and world-scaled UVs (uvs = metres per texture repeat).
export function roundBox(w, h, d, r = 0.08, k = 2, uvs = 2) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const seg = 2 * k + 1, g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const H = [w / 2, h / 2, d / 2];
  const remap = (v, hh) => { const t = (v + hh) / (2 * hh) * seg, i = Math.round(t); if (i <= k) return -hh + r * (1 - Math.cos(i / k * Math.PI / 2)) * (r > 0 ? 1 : 0) * 1 + (i === 0 ? 0 : 0) - (0); if (i >= seg - k) { const j = seg - i; return hh - r * (1 - Math.cos(j / k * Math.PI / 2)); } return v < 0 ? -hh + r : hh - r; };
  const a = new V(), inner = new V();
  for (let i = 0; i < p.count; i++) {
    a.set(remap(p.getX(i), H[0]), remap(p.getY(i), H[1]), remap(p.getZ(i), H[2]));
    inner.set(Math.max(-H[0] + r, Math.min(H[0] - r, a.x)), Math.max(-H[1] + r, Math.min(H[1] - r, a.y)), Math.max(-H[2] + r, Math.min(H[2] - r, a.z)));
    const dv = a.clone().sub(inner); const L = dv.length();
    const nn = L > 1e-6 ? dv.multiplyScalar(1 / L) : new V(n.getX(i), n.getY(i), n.getZ(i));
    const fin = inner.clone().addScaledVector(nn, r);
    p.setXYZ(i, fin.x, fin.y, fin.z); n.setXYZ(i, nn.x, nn.y, nn.z);
    const fx = Math.abs(n.getX(i)), fy = Math.abs(n.getY(i)), fz = Math.abs(n.getZ(i));
    if (fy >= fx && fy >= fz) uv.setXY(i, fin.x / uvs, fin.z / uvs); else if (fx >= fz) uv.setXY(i, fin.z / uvs, fin.y / uvs); else uv.setXY(i, fin.x / uvs, fin.y / uvs);
  }
  return g;
}
// Scale a geometry's uvs
export function uvScale(g, su, sv = su) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return g; }
// Merge geometries (made non-indexed) keeping position/normal/uv/color
export function merge(list) {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let count = 0; parts.forEach((g) => (count += g.attributes.position.count));
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2), col = new Float32Array(count * 3);
  let o = 0; const hasColor = parts.some((g) => g.attributes.color);
  for (const g of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    if (g.attributes.color) col.set(g.attributes.color.array, o * 3); else col.fill(1, o * 3, (o + c) * 3);
    o += c;
  }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); if (hasColor) m.setAttribute("color", new THREE.BufferAttribute(col, 3));
  m.computeBoundingSphere(); return m;
}
export function place(g, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { const m = new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === "number" ? new V(s, s, s) : s); return g.applyMatrix4(m); }
export function paintGeo(g, color, bottomColor = null, y0 = 0, y1 = 1) { // vertex colours with optional vertical gradient
  const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(color), b = new THREE.Color(bottomColor ?? color), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = Math.max(0, Math.min(1, (p.getY(i) - y0) / Math.max(1e-6, y1 - y0))); t.copy(b).lerp(a, k); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
}
// Lumpy blob (for canopies, bushes, rocks)
export function blob(r, detail = 2, lump = 0.18, seed = 1, squash = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, R = TX.rng(seed), f = [R() * 9, R() * 9, R() * 9];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const nrm = Math.sin(x * 3.1 + f[0]) * Math.sin(y * 2.7 + f[1]) * Math.sin(z * 3.3 + f[2]); const s = 1 + nrm * lump; p.setXYZ(i, x * s, y * s * squash, z * s); }
  g.deleteAttribute("uv"); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
  const ng = g.index ? g.toNonIndexed() : g; ng.computeVertexNormals();
  // soften: average normals toward the blob centre direction for a rounded, painterly shading
  const pp = ng.attributes.position, nn = ng.attributes.normal, t = new V();
  for (let i = 0; i < pp.count; i++) { t.set(pp.getX(i), pp.getY(i) / squash, pp.getZ(i)).normalize(); const a = new V(nn.getX(i), nn.getY(i), nn.getZ(i)).lerp(t, 0.65).normalize(); nn.setXYZ(i, a.x, a.y, a.z); }
  return ng;
}
export function lathe(profile, segs = 16) { const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segs); g.computeVertexNormals(); return g; }

// ---------------------------------------------------------------- materials
const mats = new Map();
export function mat(name) {
  if (mats.has(name)) return mats.get(name);
  const S = (o) => new THREE.MeshStandardMaterial(o);
  let m;
  switch (name) {
    case "flag": m = S({ ...TX.flagstone(0xd6cdc2), roughness: 0.55, metalness: 0, normalScale: new THREE.Vector2(0.8, 0.8) }); break;
    case "flagWarm": m = S({ ...TX.flagstone(0xd2c2a8), roughness: 0.6 }); break;
    case "cobble": m = S({ ...TX.cobble(), roughness: 0.85 }); break;
    case "grass": m = S({ ...TX.grass(0x7fae52), roughness: 0.95 }); break;
    case "grassDark": m = S({ ...TX.grass(0x4c9636), roughness: 0.95 }); break;
    case "wood": m = S({ ...TX.planks(), roughness: 0.75 }); break;
    case "woodDark": m = S({ ...TX.planks(0x6b4529), roughness: 0.78 }); break;
    case "bark": m = S({ ...TX.bark(), roughness: 0.9 }); break;
    case "cliff": m = S({ ...TX.cliff(0xb3a99c, 0x78a84a), roughness: 0.92 }); break;
    case "cliffWarm": m = S({ ...TX.cliff(0xa79a8c, 0x6aa040), roughness: 0.92 }); break;
    case "ashlar": m = S({ ...TX.ashlar(), roughness: 0.75 }); break;
    case "ashlarGrey": m = S({ ...TX.ashlar(0xc9c4cf), roughness: 0.75 }); break;
    case "marble": m = S({ color: 0xf1ece4, roughness: 0.35, metalness: 0 }); break;
    case "roofBlue": m = S({ ...TX.roofTiles(0x3554b0), roughness: 0.55 }); break;
    case "roofTeal": m = S({ ...TX.roofTiles(0x1f8f8a), roughness: 0.55 }); break;
    case "roofRed": m = S({ ...TX.roofTiles(0xb8443a), roughness: 0.6 }); break;
    case "sand": m = S({ ...TX.sand(), roughness: 0.95 }); break;
    case "gold": m = S({ color: 0xe8b84a, roughness: 0.3, metalness: 0.9 }); break;
    case "iron": m = S({ color: 0x2c2f3a, roughness: 0.5, metalness: 0.7 }); break;
    case "foliage": m = S({ vertexColors: true, roughness: 0.85 }); sway(m, 0.06); break;
    case "foliageStill": m = S({ vertexColors: true, roughness: 0.85 }); break;
    case "vcol": m = S({ vertexColors: true, roughness: 0.7 }); break;
    case "lampGlass": m = S({ color: 0xffd58a, emissive: 0xffb54a, emissiveIntensity: 2.6, roughness: 0.3 }); break;
    case "windowGlow": m = S({ color: 0xffe2a0, emissive: 0xffbe5c, emissiveIntensity: 1.6, roughness: 0.4 }); break;
    case "crystal": m = new THREE.MeshPhysicalMaterial({ color: 0x9fc4ff, emissive: 0x5a7dff, emissiveIntensity: 0.9, roughness: 0.08, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.88, envMapIntensity: 2.2, flatShading: true }); break;
    case "water": m = S({ color: 0x3fb7d8, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.82, normalMap: TX.waterNormal().normalMap, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.6 }); break;
    case "soil": m = S({ color: 0x5b4030, roughness: 1 }); break;
    case "cream": m = S({ color: 0xf4ead8, roughness: 0.6 }); break;
    case "navy": m = S({ color: 0x1b2850, roughness: 0.5 }); break;
    default: m = S({ color: 0xff00ff });
  }
  mats.set(name, m); return m;
}
export function disposeKit() { for (const m of mats.values()) m.dispose(); mats.clear(); }
// Wind sway patch (applied to foliage materials). Works with instancing.
export function sway(m, amount) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 wp = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
      #else
        vec3 wp = vec3(modelMatrix[3][0], 0.0, modelMatrix[3][2]);
      #endif
      float sw = max(position.y, 0.0) * ${amount.toFixed(3)};
      transformed.x += sin(uTime * 1.7 + wp.x * 0.35 + wp.z * 0.2) * sw;
      transformed.z += cos(uTime * 1.3 + wp.z * 0.31) * sw * 0.7;`);
  };
  m.customProgramCacheKey = () => "sway" + amount;
}

// ---------------------------------------------------------------- scatter (instanced props)
// A Scatter collects transforms per prop kind and builds one InstancedMesh per part at the end.
export class Scatter {
  constructor(root, opts = {}) { this.root = root; this.kinds = new Map(); this.shadows = opts.shadows !== false; }
  add(kind, parts, x, y, z, ry = 0, s = 1) { // parts: [{geo, mat, cast}] built once per kind
    if (!this.kinds.has(kind)) this.kinds.set(kind, { parts: parts(), mats: [] });
    this.kinds.get(kind).mats.push(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry), typeof s === "number" ? new V(s, s, s) : s));
  }
  build() {
    for (const k of this.kinds.values()) for (const p of k.parts) {
      const im = new THREE.InstancedMesh(p.geo, p.mat, k.mats.length);
      k.mats.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true;
      im.castShadow = this.shadows && p.cast !== false; im.receiveShadow = true; im.computeBoundingSphere(); this.root.add(im);
    }
  }
}

// ---------------------------------------------------------------- props
const proto = {};
function once(key, fn) { return proto[key] || (proto[key] = fn()); }
export function clearProtos() { for (const k in proto) { const v = proto[k]; (Array.isArray(v) ? v : [v]).forEach((p) => p.geo && p.geo.dispose()); delete proto[k]; } }

// Round leafy tree. variant: 'oak' | 'blossom' | 'pine' | 'lime'
export function treeParts(variant = "oak", seed = 1) {
  return once("tree" + variant + seed, () => {
    const R = TX.rng(seed * 13 + 7);
    if (variant === "pine") {
      const trunk = lathe([[0.001, 0], [0.32, 0], [0.26, 1.2], [0.14, 4.2], [0.001, 4.4]], 9);
      const tiers = []; for (let i = 0; i < 4; i++) { const r = 2.1 - i * 0.42, y = 1.3 + i * 1.15; const c = new THREE.ConeGeometry(r, 2.0, 9, 2); const p = c.attributes.position; for (let j = 0; j < p.count; j++) { const yy = p.getY(j); if (yy < -0.9) { const a = Math.atan2(p.getZ(j), p.getX(j)); const w = 1 + Math.sin(a * 9) * 0.08; p.setX(j, p.getX(j) * w); p.setZ(j, p.getZ(j) * w); p.setY(j, yy + Math.sin(a * 9) * 0.12); } } c.computeVertexNormals(); place(c, 0, y + 1, 0, i * 0.4); paintGeo(c, 0x4f9a52, 0x1f5a36, y, y + 2); tiers.push(c); }
      return [{ geo: trunk, mat: mat("bark") }, { geo: merge(tiers), mat: mat("foliage") }];
    }
    const trunkH = 2.4 + R() * 0.8;
    // curved trunk with two short branches
    const trunk = lathe([[0.001, 0], [0.46, 0], [0.34, 0.35], [0.26, trunkH * 0.6], [0.2, trunkH], [0.001, trunkH + 0.2]], 10);
    const br1 = new THREE.CylinderGeometry(0.08, 0.14, 1.4, 6); place(br1, 0.45, trunkH * 0.75, 0, 0, 1, 0, -0.8);
    const br2 = new THREE.CylinderGeometry(0.07, 0.12, 1.2, 6); place(br2, -0.35, trunkH * 0.85, 0.2, 0.6, 1, 0.3, 0.7);
    const cols = { oak: [0x7cc24a, 0x2f7a35], blossom: [0xffc4e2, 0xd56aa8], lime: [0xb4db4a, 0x5f9a2e] }[variant] || [0x7cc24a, 0x2f7a35];
    const puffs = [], n = 5 + Math.floor(R() * 3), base = trunkH + 0.6;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + R(), rr = i === 0 ? 0 : 0.9 + R() * 0.7, sz = i === 0 ? 1.75 : 1.05 + R() * 0.5;
      const b = blob(sz, 2, 0.16, seed * 10 + i, 0.86); const y = base + (i === 0 ? 0.6 : R() * 0.9);
      place(b, Math.cos(a) * rr, y, Math.sin(a) * rr); paintGeo(b, cols[0], cols[1], base - 1.2, base + 2.4); puffs.push(b);
    }
    return [{ geo: merge([trunk, br1, br2]), mat: mat("bark") }, { geo: merge(puffs), mat: mat("foliage") }];
  });
}
export function bushParts(color = 0x5fae46, seed = 3) {
  return once("bush" + color + seed, () => {
    const R = TX.rng(seed), list = [];
    for (let i = 0; i < 4; i++) { const b = blob(0.45 + R() * 0.25, 1, 0.15, seed + i, 0.85); place(b, (R() - 0.5) * 0.9, 0.35 + R() * 0.15, (R() - 0.5) * 0.9); paintGeo(b, new THREE.Color(color).offsetHSL(0, 0, 0.08), new THREE.Color(color).offsetHSL(0, 0, -0.16), 0, 0.9); list.push(b); }
    return [{ geo: merge(list), mat: mat("foliage") }];
  });
}
// Little flower clusters: leafy base + bright heads
export function flowerParts(color = 0xff6fa8, seed = 5) {
  return once("flower" + color + seed, () => {
    const R = TX.rng(seed), leaves = [], heads = [];
    for (let i = 0; i < 6; i++) { const b = blob(0.16, 0, 0.1, seed + i, 0.7); place(b, (R() - 0.5) * 0.6, 0.1, (R() - 0.5) * 0.6); paintGeo(b, 0x4f9a3e, 0x2f6a2a, 0, 0.2); leaves.push(b); }
    for (let i = 0; i < 7; i++) { const h = new THREE.IcosahedronGeometry(0.06 + R() * 0.025, 1); place(h, (R() - 0.5) * 0.6, 0.24 + R() * 0.16, (R() - 0.5) * 0.6); paintGeo(h, new THREE.Color(color).offsetHSL((R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.12)); heads.push(h); const c = new THREE.IcosahedronGeometry(0.03, 0); place(c, h.boundingSphere ? 0 : 0, 0, 0); }
    const g = merge([...leaves, ...heads]);
    return [{ geo: g, mat: mat("foliage"), cast: false }];
  });
}
// Grass tuft: a few curved blades with a dark-to-light gradient (instanced by the hundreds)
export function tuftParts(color = 0x6fb04a, seed = 7) {
  return once("tuft" + color + seed, () => {
    const R = TX.rng(seed), blades = [];
    for (let i = 0; i < 7; i++) { const h = 0.22 + R() * 0.22, c = new THREE.ConeGeometry(0.035, h, 3, 2); const p = c.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + h / 2; p.setZ(k, p.getZ(k) + y * y * 0.9); } c.translate(0, h / 2, 0); place(c, (R() - 0.5) * 0.28, 0, (R() - 0.5) * 0.28, R() * 6.28, 1, (R() - 0.5) * 0.3); paintGeo(c, new THREE.Color(color).offsetHSL(0, 0.05, 0.12), new THREE.Color(color).offsetHSL(0, 0, -0.2), 0, h); blades.push(c); }
    return [{ geo: merge(blades), mat: mat("foliage"), cast: false }];
  });
}
export function rockParts(seed = 2, warm = false) {
  return once("rock" + seed + warm, () => { const b = blob(1, 1, 0.28, seed, 0.7); const uv = b.attributes.uv, p = b.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) * 0.5, p.getY(i) * 0.5); return [{ geo: b, mat: mat(warm ? "cliffWarm" : "cliff") }]; });
}
export function lampParts() {
  return once("lamp", () => {
    const post = merge([lathe([[0.001, 0], [0.22, 0], [0.22, 0.12], [0.12, 0.2], [0.07, 0.5], [0.06, 3.0], [0.1, 3.1], [0.001, 3.12]], 10), place(new THREE.TorusGeometry(0.09, 0.025, 6, 12), 0, 1.0, 0, 0, 1, Math.PI / 2)]);
    const cage = merge([place(new THREE.CylinderGeometry(0.26, 0.16, 0.1, 6), 0, 3.15, 0), place(new THREE.ConeGeometry(0.3, 0.3, 6), 0, 3.85, 0), place(new THREE.SphereGeometry(0.06, 8, 6), 0, 4.05, 0), ...[0, 1, 2, 3, 4, 5].map((i) => place(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 4), Math.cos(i / 6 * Math.PI * 2) * 0.22, 3.45, Math.sin(i / 6 * Math.PI * 2) * 0.22))]);
    const glass = place(new THREE.CylinderGeometry(0.2, 0.15, 0.5, 6), 0, 3.45, 0);
    return [{ geo: post, mat: mat("iron") }, { geo: cage, mat: mat("gold") }, { geo: glass, mat: mat("lampGlass"), cast: false }];
  });
}
export function benchParts() {
  return once("bench", () => {
    const slats = []; for (let i = 0; i < 3; i++) slats.push(place(roundBox(2.0, 0.07, 0.16, 0.025, 1, 1), 0, 0.5, -0.2 + i * 0.19));
    for (let i = 0; i < 2; i++) slats.push(place(roundBox(2.0, 0.16, 0.06, 0.025, 1, 1), 0, 0.78 + i * 0.22, 0.34, 0, 1, -0.18));
    const legs = []; for (const x of [-0.85, 0.85]) { legs.push(place(roundBox(0.08, 0.5, 0.6, 0.03, 1, 1), x, 0.25, 0)); legs.push(place(roundBox(0.08, 0.7, 0.08, 0.03, 1, 1), x, 0.85, 0.36, 0, 1, -0.18)); legs.push(place(roundBox(0.08, 0.06, 0.5, 0.02, 1, 1), x, 0.66, 0.1)); }
    return [{ geo: merge(slats), mat: mat("wood") }, { geo: merge(legs), mat: mat("iron") }];
  });
}
export function balusterParts() {
  return once("baluster", () => [{ geo: lathe([[0.001, 0], [0.12, 0], [0.12, 0.08], [0.07, 0.14], [0.11, 0.35], [0.06, 0.62], [0.09, 0.7], [0.12, 0.74], [0.001, 0.76]], 10), mat: mat("marble") }]);
}
// Balustrade along a straight line (posts instanced into scatter + a rail mesh returned)
export function balustrade(scatter, root, ax, az, bx, bz, y = 0, spacing = 0.42, railMat = "marble") {
  const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.floor(len / spacing)), ang = Math.atan2(bx - ax, bz - az);
  for (let i = 0; i <= n; i++) { const t = i / n; scatter.add("baluster", balusterParts, ax + (bx - ax) * t, y + 0.08, az + (bz - az) * t); }
  const rail = new THREE.Mesh(roundBox(0.3, 0.14, len + 0.3, 0.05, 1, 1), mat(railMat)); rail.position.set((ax + bx) / 2, y + 0.9, (az + bz) / 2); rail.rotation.y = ang; rail.castShadow = rail.receiveShadow = true;
  const base = new THREE.Mesh(roundBox(0.34, 0.1, len + 0.3, 0.04, 1, 1), mat(railMat)); base.position.set((ax + bx) / 2, y + 0.05, (az + bz) / 2); base.rotation.y = ang; base.receiveShadow = true;
  root.add(rail, base);
  for (const [px, pz] of [[ax, az], [bx, bz]]) { const p = new THREE.Mesh(roundBox(0.36, 1.1, 0.36, 0.05, 1, 1), mat(railMat)); p.position.set(px, y + 0.55, pz); p.castShadow = true; root.add(p); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat("gold")); cap.position.set(px, y + 1.2, pz); root.add(cap); }
  return { len, ang };
}

// Floating island: grassy top disc + rocky underside cone with strata. Returns a Group; top surface at y=0.
export function island(radius, depth = radius * 1.3, seed = 1, opts = {}) {
  const g = new THREE.Group(), R = TX.rng(seed);
  // grass top: slightly domed disc with wavy edge
  const segs = 44, top = new THREE.CylinderGeometry(radius, radius * 0.96, 0.5, segs, 1); const tp = top.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), a = Math.atan2(z, x), w = 1 + Math.sin(a * 5 + seed) * 0.05 + Math.sin(a * 11 + seed * 2) * 0.03; tp.setX(i, x * w); tp.setZ(i, z * w); }
  top.computeVertexNormals(); place(top, 0, -0.25, 0); uvScale(top, radius / 2);
  const tm = new THREE.Mesh(top, mat(opts.top || "grass")); tm.receiveShadow = true; tm.castShadow = true; g.add(tm);
  // rock underside: lumpy cone
  const cone = new THREE.ConeGeometry(radius * 0.98, depth, segs, 6, true); const cp = cone.attributes.position, cu = cone.attributes.uv;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), k = (y + depth / 2) / depth; const w = 1 + (Math.sin(a * 7 + seed) * 0.08 + Math.sin(a * 3 + y * 1.3 + seed) * 0.1) * k; cp.setXYZ(i, x * w, y + Math.sin(a * 5 + seed) * 0.2 * (1 - k), z * w); cu.setXY(i, a / Math.PI * radius * 0.6, y * 0.35); }
  cone.rotateX(Math.PI); cone.computeVertexNormals(); place(cone, 0, -0.45 - depth / 2, 0);
  const rm = new THREE.Mesh(cone, mat(opts.rock || "cliff")); rm.castShadow = true; rm.receiveShadow = true; g.add(rm);
  // soft mossy clumps hanging over the rim
  { const cl = []; const n = Math.round(radius * 2.2); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + R() * 0.3, b = blob(0.32 + R() * 0.2, 1, 0.2, seed * 7 + i, 0.6); place(b, Math.cos(a) * radius * 0.97, -0.4, Math.sin(a) * radius * 0.97); paintGeo(b, 0x6fae44, 0x3a6e2a, -0.7, -0.1); cl.push(b); } g.add(new THREE.Mesh(merge(cl), mat("foliageStill"))); }
  // hanging vines
  if (opts.vines !== false) { const vines = []; const nv = Math.floor(radius * 1.6); for (let i = 0; i < nv; i++) { const a = R() * Math.PI * 2, len = 0.8 + R() * depth * 0.4; const v = new THREE.CylinderGeometry(0.05, 0.025, len, 4); place(v, Math.cos(a) * radius * 0.96, -0.45 - len / 2, Math.sin(a) * radius * 0.96); paintGeo(v, 0x5aa044, 0x2f6a2a, -len, 0); vines.push(v); } if (vines.length) g.add(new THREE.Mesh(merge(vines), mat("foliage"))); }
  return g;
}

// Waterfall ribbon (scrolling texture) with soft white foam at the bottom.
const falls = [];
export function waterfall(width, height, opts = {}) {
  const t = TX.waterfallTex().map.clone(); t.needsUpdate = true; t.repeat.set(width / 3, height / 6);
  const m = new THREE.MeshStandardMaterial({ map: t, color: 0xdff6ff, emissive: 0x5cc0e8, emissiveIntensity: 0.35, transparent: true, opacity: 0.9, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const geo = new THREE.PlaneGeometry(width, height, 4, 8); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (height / 2 - y) / height; p.setZ(i, Math.pow(k, 2) * (opts.curve ?? 1.2)); p.setX(i, p.getX(i) * (1 + k * 0.25)); }
  geo.computeVertexNormals();
  m.userData.own = true; const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 2; falls.push({ t, speed: opts.speed || 0.9 });
  const grp = new THREE.Group(); grp.add(mesh); mesh.position.y = -height / 2;
  if (opts.foam !== false) { const foam = new THREE.Mesh(new THREE.SphereGeometry(width * 0.45, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.6, depthWrite: false })); foam.scale.set(1, 0.35, 0.6); foam.position.set(0, -height, (opts.curve ?? 1.2)); grp.add(foam); }
  return grp;
}
export function tickKit(dt) { uTime.value += dt; for (const f of falls) f.t.offset.y += dt * f.speed * 0.6; }
export function resetKitAnim() { falls.length = 0; }

// Waving banner on a pole (vertex shader wave). Returns group; hang point at y=0.
export function bannerMesh(w = 1.2, h = 2.6, color, trim) {
  const geo = new THREE.PlaneGeometry(w, h, 6, 12); geo.translate(0, -h / 2, 0);
  const m = new THREE.MeshStandardMaterial({ ...TX.banner(color, trim), side: THREE.DoubleSide, roughness: 0.8 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = uTime; sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float k = clamp(-position.y / 2.6, 0.0, 1.0); transformed.z += sin(uTime * 2.2 + position.y * 1.6 + position.x * 2.0) * 0.12 * k; transformed.x += sin(uTime * 1.4 + position.y) * 0.03 * k;"); };
  m.customProgramCacheKey = () => "banner";
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, w + 0.3, 6), mat("gold")); rod.rotation.z = Math.PI / 2;
  const g = new THREE.Group(); g.add(mesh, rod); return g;
}

// Round tower with windows, ring trims and a tiled cone or dome roof with a gold finial.
export function tower(r = 3, h = 10, opts = {}) {
  const g = new THREE.Group();
  const body = new THREE.CylinderGeometry(r, r * 1.04, h, 24, 1, true); uvScale(body, r * 1.6, h / 2); place(body, 0, h / 2, 0);
  const bm = new THREE.Mesh(body, mat(opts.wall || "ashlar")); bm.castShadow = bm.receiveShadow = true; g.add(bm);
  const trims = []; for (const y of [0.25, h * 0.55, h - 0.2]) { const t = new THREE.TorusGeometry(r * 1.03, 0.16, 6, 28); t.rotateX(Math.PI / 2); place(t, 0, y, 0); trims.push(t); }
  const tm = new THREE.Mesh(merge(trims), mat(opts.trim || "marble")); tm.castShadow = true; g.add(tm);
  // windows: arched glowing slots
  const wins = [], frames = []; const nw = opts.windows ?? Math.max(4, Math.round(r * 2));
  for (let row = 0; row < (opts.rows || 2); row++) for (let i = 0; i < nw; i++) {
    const a = i / nw * Math.PI * 2 + row * 0.4, y = h * (0.32 + row * 0.36);
    const wg = merge([place(new THREE.PlaneGeometry(0.62, 1.1), 0, 0, 0), place(new THREE.CircleGeometry(0.31, 10, 0, Math.PI), 0, 0.55, 0)]);
    place(wg, Math.sin(a) * (r + 0.02), y, Math.cos(a) * (r + 0.02), a); wins.push(wg);
    const fr = roundBox(0.86, 0.12, 0.2, 0.04, 1, 1); place(fr, Math.sin(a) * (r + 0.05), y - 0.6, Math.cos(a) * (r + 0.05), a); frames.push(fr);
  }
  g.add(new THREE.Mesh(merge(wins), mat("windowGlow")));
  const fm = new THREE.Mesh(merge(frames), mat("marble")); g.add(fm);
  // roof
  let roof;
  if (opts.dome) { roof = new THREE.SphereGeometry(r * 1.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); uvScale(roof, 3, 2); place(roof, 0, h, 0); }
  else { roof = new THREE.ConeGeometry(r * 1.25, r * 1.7, 24, 3); const rp = roof.attributes.position; for (let i = 0; i < rp.count; i++) { const y = rp.getY(i); const k = (y + r * 0.85) / (r * 1.7); const flare = 1 + (1 - k) * (1 - k) * 0.12; rp.setX(i, rp.getX(i) * flare); rp.setZ(i, rp.getZ(i) * flare); } roof.computeVertexNormals(); uvScale(roof, 4, 2); place(roof, 0, h + r * 0.85, 0); }
  const rm = new THREE.Mesh(roof, mat(opts.roof || "roofBlue")); rm.castShadow = true; g.add(rm);
  const fin = merge([place(new THREE.SphereGeometry(0.22, 10, 8), 0, h + (opts.dome ? r * 1.12 : r * 1.7) + 0.1, 0), place(new THREE.ConeGeometry(0.08, 1.0, 6), 0, h + (opts.dome ? r * 1.12 : r * 1.7) + 0.6, 0)]);
  g.add(new THREE.Mesh(fin, mat("gold")));
  return g;
}

// Stone arch / portal frame. Opening w x h (h includes the round top). Returns group + inner shape info.
export function archFrame(w = 4, h = 5.5, depth = 0.9, opts = {}) {
  const g = new THREE.Group(), th = opts.thick || 0.7, rr = w / 2, legH = h - rr;
  const stones = [];
  // pillars with plinths and capitals
  for (const s of [-1, 1]) {
    stones.push(place(roundBox(th, legH, depth, 0.08, 2, 1.5), s * (rr + th / 2), legH / 2, 0));
    stones.push(place(roundBox(th + 0.3, 0.4, depth + 0.3, 0.08, 2, 1.5), s * (rr + th / 2), 0.2, 0));
    stones.push(place(roundBox(th + 0.25, 0.3, depth + 0.25, 0.06, 2, 1.5), s * (rr + th / 2), legH - 0.15, 0));
  }
  // voussoirs (wedge stones) around the arch
  const n = 11;
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, am = (a0 + a1) / 2; const b = roundBox(th * 1.05, (a1 - a0) * (rr + th / 2) * 0.96, depth * 1.05, 0.06, 1, 1.5); place(b, Math.cos(am) * (rr + th / 2), legH + Math.sin(am) * (rr + th / 2), 0, 0, 1, 0, am); stones.push(b); }
  const sm = new THREE.Mesh(merge(stones), mat(opts.stone || "ashlarGrey")); sm.castShadow = sm.receiveShadow = true; g.add(sm);
  // gold inner trim
  const trim = new THREE.TorusGeometry(rr + 0.02, 0.08, 6, 24, Math.PI); place(trim, 0, legH, depth * 0.52);
  const t2 = trim.clone(); place(t2, 0, 0, -depth * 1.04);
  const side = []; for (const s of [-1, 1]) { side.push(place(new THREE.CylinderGeometry(0.08, 0.08, legH, 6), s * (rr + 0.02), legH / 2, depth * 0.52)); side.push(place(new THREE.CylinderGeometry(0.08, 0.08, legH, 6), s * (rr + 0.02), legH / 2, -depth * 0.52)); }
  g.add(new THREE.Mesh(merge([trim, t2, ...side]), mat("gold")));
  // keystone gem
  if (opts.gem) { const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({ color: opts.gem, emissive: opts.gem, emissiveIntensity: 1.4, roughness: 0.15, metalness: 0.2, flatShading: true })); gem.scale.set(0.8, 1.2, 0.5); gem.position.set(0, h + th + 0.3, 0); g.add(gem); g.userData.gem = gem; const setting = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 4), mat("gold")); setting.rotation.z = Math.PI / 4; setting.scale.set(0.85, 1.15, 1); setting.position.copy(gem.position); g.add(setting); }
  g.userData.opening = { w, h, legH, rr, th };
  return g;
}

// Signpost with painted board
export function signpost(lines, opts = {}) {
  const g = new THREE.Group(); const w = opts.w || 2.4, h = opts.h || 1.2;
  const post = new THREE.Mesh(merge([place(roundBox(0.16, opts.postH || 2.2, 0.16, 0.04, 1, 1), -w / 2 + 0.2, (opts.postH || 2.2) / 2, -0.08), place(roundBox(0.16, opts.postH || 2.2, 0.16, 0.04, 1, 1), w / 2 - 0.2, (opts.postH || 2.2) / 2, -0.08)]), mat("woodDark")); post.castShadow = true; g.add(post);
  const board = new THREE.Mesh(roundBox(w, h, 0.12, 0.04, 1, 1), mat("woodDark")); board.position.y = (opts.postH || 2.2) - h / 2 + 0.1; board.castShadow = true; g.add(board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.16), new THREE.MeshStandardMaterial({ map: TX.signTexture(lines, Object.assign({}, opts, { texW: 512, texH: Math.round(512 * h / w) })), roughness: 0.7, emissive: 0xffffff, emissiveIntensity: 0.06, emissiveMap: null }));
  face.material.userData.own = true; face.position.set(0, board.position.y, 0.065); g.add(face);
  const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.065; g.add(back);
  return g;
}

// Crystal cluster (the plaza landmark uses a big one)
export function crystalCluster(size = 1, seed = 3) {
  const g = new THREE.Group(), R = TX.rng(seed);
  const main = new THREE.OctahedronGeometry(1, 0); main.scale(0.55, 2.2, 0.55);
  const parts = [place(main.clone(), 0, 2.2, 0, 0.3)];
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R() * 0.4, s = 0.4 + R() * 0.45; const c = new THREE.OctahedronGeometry(1, 0); c.scale(0.4 * s, 1.6 * s, 0.4 * s); place(c, Math.cos(a) * 0.75, 1.3 * s + 0.2, Math.sin(a) * 0.75, a, 1, Math.sin(a) * 0.45, -Math.cos(a) * 0.45); parts.push(c); }
  const m = new THREE.Mesh(merge(parts), mat("crystal")); m.scale.setScalar(size); m.castShadow = true; g.add(m); g.userData.crystal = m;
  return g;
}

// Tall layered cliff / rock spire with world-scaled UVs (strata ledges, lumpy outline). Base at y=0.
export function cliffRock(r, h, seed = 1, segs = 20) {
  const g = new THREE.CylinderGeometry(r * 0.78, r, h, segs, Math.max(6, Math.round(h / 1.5)), false); g.translate(0, h / 2, 0);
  const p = g.attributes.position, uv = g.attributes.uv, R = TX.rng(seed), f = [R() * 6, R() * 6, R() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
    if (rr < 1e-4) { uv.setXY(i, 0, y / 4); continue; }
    const ledge = Math.floor(y / 2.2 + Math.sin(a * 3 + f[0]) * 0.4); // stepped strata
    const w = 1 + Math.sin(a * 5 + f[1] + ledge) * 0.09 + Math.sin(a * 11 + f[2] + y * 0.4) * 0.05 + ((ledge % 2) ? 0.04 : -0.02);
    p.setX(i, x * w); p.setZ(i, z * w);
    uv.setXY(i, a * rr / 4, y / 4);
  }
  g.computeVertexNormals(); return g;
}

// Static batching: after a world is built, merge every motionless mesh that uses the same shared kit material
// into one mesh, cutting draw calls a lot (important for Chromebooks). Anything that moves, toggles or sways must
// be inside an object with userData.anim = true (or use its own material) so it is left alone.
export function batchStatic(root) {
  const kit = new Set(mats.values()), groups = new Map(), victims = [], flats = new Map();
  // Plain one-colour materials marked userData.batch: their colour is baked into the mesh so they can all share one material.
  const flat = (m) => {
    if (!m.userData.batch || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.map || m.normalMap || m.vertexColors || m.transparent || m.emissive.getHex() !== 0) return null;
    const k = `${m.roughness.toFixed(1)}/${m.metalness.toFixed(1)}/${m.side}`;
    if (!flats.has(k)) { const f = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: Number(m.roughness.toFixed(1)), metalness: Number(m.metalness.toFixed(1)), side: m.side }); f.userData.own = true; flats.set(k, f); }
    return flats.get(k);
  };
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
    let m = o.material; if (Array.isArray(m)) return; const fm = flat(m), tint = fm ? m.color : null; if (fm) m = fm;
    if (!(fm || kit.has(m) || m.userData.batch) || m.transparent || m.onBeforeCompile && m.customProgramCacheKey && /sway/.test(m.customProgramCacheKey())) return;
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.anim || !p.visible) return;
    const g = o.geometry; if (!g.attributes.position || !g.attributes.normal) return;
    const wp = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), cell = Math.floor(wp.x / 45) + ":" + Math.floor(wp.z / 45);
    const key = m.uuid + (o.castShadow ? "c" : "n") + "@" + cell;
    o.userData._bkey = key;
    if (!groups.has(key)) groups.set(key, { m, cast: o.castShadow, list: [] });
    const geo = g.clone().applyMatrix4(o.matrixWorld); if (!geo.attributes.uv) geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    for (const k of Object.keys(geo.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) geo.deleteAttribute(k);
    if (tint) { const n = geo.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = tint.r; col[i * 3 + 1] = tint.g; col[i * 3 + 2] = tint.b; } geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); }
    groups.get(key).list.push(geo); victims.push(o);
  });
  let before = victims.length, after = 0;
  for (const { m, cast, list } of groups.values()) {
    if (list.length < 2) { list.forEach((g) => g.dispose()); continue; }
    const merged = merge(list); list.forEach((g) => g.dispose());
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.name = "batched"; root.add(mesh); after++;
  }
  // remove the originals that were merged (keep singles)
  const mergedKeys = new Set([...groups.entries()].filter(([, g]) => g.list.length >= 2).map(([k]) => k));
  for (const o of victims) { if (!mergedKeys.has(o.userData._bkey)) continue; o.parent.remove(o); o.geometry.dispose(); }
  return { before, after };
}
