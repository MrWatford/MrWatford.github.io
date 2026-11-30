// Apex Kart Racing — karts and cartoon drivers, built entirely in code (original designs).
//
// Kart space: +z = forward, +y = up, +x = the kart's LEFT. Origin = on the ground, centred between the axles.
// The same models are used in menus, the garage and races (no fancy stand-ins).
//
// How a kart is put together:
//   root   (placed on the track, turned to face where the kart is going + drift swing)
//    ├ chassis (bounces on its springs and leans in corners)
//    │   ├ body parts, merged into a few meshes (one per material) so they draw fast
//    │   ├ steering wheel, driver (torso, head, hair, animated arms)
//    └ 4 wheels (spin; the front two steer)
import * as THREE from "../lib/three.module.min.js";
import * as TX from "./textures.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------------------------------------------------------------- geometry helpers
// Loft: a rounded cross-section (superellipse) swept along z. sec(z) returns [halfWidth, halfHeight, centerY, centerX, roundness]
function loft(z0, z1, nz, na, sec) {
  const pos = [], uv = [], idx = [];
  for (let iz = 0; iz <= nz; iz++) {
    const t = iz / nz, z = z0 + (z1 - z0) * t; const [w, h, yc, xc = 0, n = 2.6] = sec(z, t);
    for (let ia = 0; ia <= na; ia++) {
      const a = -Math.PI / 2 + ia / na * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(xc + Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * w, yc + Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * h, z);
      uv.push(ia / na, t);
    }
  }
  const R = na + 1;
  for (let iz = 0; iz < nz; iz++) for (let ia = 0; ia < na; ia++) {
    const A = iz * R + ia, B = A + 1, C = A + R, D = C + 1; idx.push(A, B, C, B, D, C);
  }
  // end caps
  const cap = (iz, flip) => {
    const t = iz / nz, z = z0 + (z1 - z0) * t, [, , yc, xc = 0] = sec(z, t); const ci = pos.length / 3; pos.push(xc, yc, z); uv.push(0.5, t);
    for (let ia = 0; ia < na; ia++) { const p = iz * R + ia; if (flip) idx.push(ci, p + 1, p); else idx.push(ci, p, p + 1); }
  };
  cap(0, true); cap(nz, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}
const smooth = (pts) => (z) => { // smooth interpolation through [z, value] pairs
  if (z <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (z <= pts[i][0]) { const [z0, a] = pts[i - 1], [z1, b] = pts[i]; let t = (z - z0) / (z1 - z0); t = t * t * (3 - 2 * t); return a + (b - a) * t; }
  return pts[pts.length - 1][1];
};
function wing(span, chord, thick) { // airfoil-shaped wing along x
  const s = new THREE.Shape(); const c = chord, t = thick;
  s.moveTo(0, 0); s.bezierCurveTo(0, t * 0.9, c * 0.25, t, c * 0.45, t * 0.85); s.bezierCurveTo(c * 0.7, t * 0.65, c * 0.9, t * 0.2, c, 0.004);
  s.lineTo(c, -0.004); s.bezierCurveTo(c * 0.7, -t * 0.12, c * 0.3, -t * 0.25, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 10 });
  g.translate(-c / 2, 0, -span / 2); g.rotateY(Math.PI / 2); // chord now runs along -z..+z, span along x
  g.computeVertexNormals(); return g;
}
function rbox(w, h, d, r = 0.03, seg = 3) { // rounded box
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - r * 2), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: seg, curveSegments: seg });
  g.translate(0, 0, -(d - r * 2) / 2); g.computeVertexNormals(); return g;
}
function tube(a, b, r, seg = 8) { // cylinder between two points
  const d = new V3().subVectors(b, a), L = d.length(); const g = new THREE.CylinderGeometry(r, r, L, seg, 1);
  const m = new THREE.Matrix4().compose(new V3().addVectors(a, b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1));
  g.applyMatrix4(m); return g;
}
// merge many geometries (same material) into one, so the kart draws in a few calls
function merge(list) {
  let nv = 0, ni = 0; const parts = [];
  for (const g0 of list) { const g = g0.index ? g0 : withIndex(g0); parts.push(g); nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count;
    P.set(g.attributes.position.array, ov * 3); N.set(g.attributes.normal.array, ov * 3);
    if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), ov * 2);
    const ix = g.index.array; for (let k = 0; k < ix.length; k++) I[oi + k] = ix[k] + ov;
    ov += c; oi += ix.length; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.setIndex(new THREE.BufferAttribute(I, 1));
  out.computeBoundingSphere(); return out;
}
function withIndex(g) { const c = g.attributes.position.count, a = new Uint32Array(c); for (let i = 0; i < c; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); return g; }
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { g.applyMatrix4(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === "number" ? new V3(s, s, s) : new V3(...s))); return g; };
const mirrorX = (g) => { const m = g.clone(); m.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); const ix = m.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } m.computeVertexNormals(); return m; };
const both = (g) => [g, mirrorX(g.index ? g : withIndex(g))];

// ---------------------------------------------------------------- materials
const matCache = new Map();
function liveryTex(paint, style) { // stripes painted along the body (u = around, 0.5 = top centre; v = tail..nose)
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
  x.fillStyle = paint[0]; x.fillRect(0, 0, 512, 512);
  const g = x.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(0.5, "rgba(255,255,255,.06)"); g.addColorStop(1, "rgba(0,0,0,.28)"); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.fillStyle = paint[1];
  if (style === "twin") { x.fillRect(256 - 46, 0, 30, 512); x.fillRect(256 + 16, 0, 30, 512); }
  else if (style === "arrow") { x.beginPath(); x.moveTo(256, 512); x.lineTo(150, 0); x.lineTo(206, 0); x.lineTo(256, 360); x.lineTo(306, 0); x.lineTo(362, 0); x.closePath(); x.fill(); }
  else { x.fillRect(256 - 34, 0, 68, 512); }
  x.fillStyle = paint[2]; x.fillRect(256 - 6, 0, 12, 512);
  // side flash
  x.fillStyle = paint[1]; x.globalAlpha = 0.9; x.beginPath(); x.moveTo(0, 300); x.lineTo(80, 120); x.lineTo(110, 120); x.lineTo(30, 300); x.fill(); x.beginPath(); x.moveTo(512, 300); x.lineTo(432, 120); x.lineTo(402, 120); x.lineTo(482, 300); x.fill(); x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function mats(paint, style, finish = "gloss") {
  const key = paint.join() + style + finish; if (matCache.has(key)) return matCache.get(key);
  const m = {
    paint: new THREE.MeshPhysicalMaterial({ map: liveryTex(paint, style), metalness: finish === "metal" ? 0.75 : 0.35, roughness: finish === "matte" ? 0.62 : 0.28, clearcoat: finish === "matte" ? 0.1 : 1, clearcoatRoughness: 0.08 }),
    paint2: new THREE.MeshPhysicalMaterial({ color: paint[1], metalness: 0.3, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
    accent: new THREE.MeshPhysicalMaterial({ color: paint[2], metalness: 0.4, roughness: 0.3, clearcoat: 0.6 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.3, roughness: 0.45 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0e0f12, metalness: 0.1, roughness: 0.75 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 1, roughness: 0.12 }),
    rim: new THREE.MeshStandardMaterial({ color: paint[2] === "#ffffff" ? 0xd8dde6 : new THREE.Color(paint[2]), metalness: 0.85, roughness: 0.22 }),
    tire: new THREE.MeshStandardMaterial({ map: TX.tread(), color: 0xffffff, metalness: 0, roughness: 0.88 }),
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 3.2, roughness: 0.2 }),
    tail: new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1a1a, emissiveIntensity: 2.2, roughness: 0.3 }),
    glow: new THREE.MeshStandardMaterial({ color: 0x66ccff, emissive: 0x3ab8ff, emissiveIntensity: 2.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x223044, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 }),
  };
  matCache.set(key, m); return m;
}

// ---------------------------------------------------------------- wheels
const wheelGeoCache = new Map();
function wheelGeos(r, w, knobby) {
  const key = r + "," + w + knobby; if (wheelGeoCache.has(key)) return wheelGeoCache.get(key);
  const rim = r * 0.62, pts = [];
  const sh = Math.min(0.06, w * 0.25);
  pts.push(new THREE.Vector2(rim, -w / 2 + 0.01), new THREE.Vector2(r - sh, -w / 2), new THREE.Vector2(r - sh * 0.3, -w / 2 + sh * 0.3), new THREE.Vector2(r, -w / 2 + sh));
  pts.push(new THREE.Vector2(r, w / 2 - sh), new THREE.Vector2(r - sh * 0.3, w / 2 - sh * 0.3), new THREE.Vector2(r - sh, w / 2), new THREE.Vector2(rim, w / 2 - 0.01));
  const tire = new THREE.LatheGeometry(pts, 30); tire.rotateZ(Math.PI / 2);
  const parts = [tire];
  if (knobby) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; parts.push(at(rbox(w * 0.9, 0.05, 0.07, 0.015, 1), 0, Math.cos(a) * r, Math.sin(a) * r, a + Math.PI / 2 + (i % 2 ? 0.2 : -0.2), 0, 0)); }
  const tireG = merge(parts);
  // rim: dish + 5 spokes + hub (the outer face is on +x; mirrored for the other side)
  const dish = new THREE.LatheGeometry([new THREE.Vector2(0.02, w * 0.18), new THREE.Vector2(rim * 0.3, w * 0.22), new THREE.Vector2(rim * 0.95, w * 0.12), new THREE.Vector2(rim, w * 0.3), new THREE.Vector2(rim * 1.02, -w * 0.4), new THREE.Vector2(rim * 0.9, -w * 0.42)], 24); dish.rotateZ(-Math.PI / 2);
  const rimParts = [dish];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; rimParts.push(at(rbox(0.035, rim * 0.95, 0.06, 0.012, 1), w * 0.3, Math.cos(a) * rim * 0.48, Math.sin(a) * rim * 0.48, -a, 0, 0)); }
  const rimG = merge(rimParts);
  const hub = at(new THREE.CylinderGeometry(rim * 0.2, rim * 0.24, 0.05, 12), w * 0.34, 0, 0, 0, 0, Math.PI / 2);
  const res = { tire: tireG, rim: rimG, hub };
  for (const g of [tireG, rimG, hub]) g.userData.shared = true; // reused by every kart: never disposed with one kart
  wheelGeoCache.set(key, res); return res;
}
function makeWheel(r, w, m, side, knobby) {
  const g = wheelGeos(r, w, knobby);
  const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.add(spin);
  const tire = new THREE.Mesh(g.tire, m.tire), rim = new THREE.Mesh(g.rim, m.rim), hub = new THREE.Mesh(g.hub, m.chrome);
  if (side < 0) { rim.scale.x = -1; hub.scale.x = -1; }
  for (const o of [tire, rim, hub]) { o.castShadow = true; spin.add(o); }
  pivot.userData.spin = spin; return pivot;
}

// ---------------------------------------------------------------- extra shape helpers (used by the Phase 3 bodies)
// An empty parts list, one array per material. ("glass" = see-through windscreens and portholes.)
const newP = () => ({ paint: [], paint2: [], accent: [], carbon: [], dark: [], chrome: [], head: [], tail: [], glow: [], glass: [] });
// Sweep: like loft, but the cross-section can be ANY outline. prof(z, t) returns [[x, y], ...]:
// start at the bottom centre, go round through +x, over the top, then -x. crease = keep the corners sharp.
function sweep(z0, z1, nz, prof, crease = true) {
  const pos = [], uv = [], idx = [], mids = []; let R = 0;
  for (let iz = 0; iz <= nz; iz++) {
    const t = iz / nz, z = z0 + (z1 - z0) * t; let pts = prof(z, t);
    if (crease) pts = pts.flatMap((p, i) => (i === 0 ? [p] : [p, p])); // a doubled corner gets two normals = a sharp edge
    let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } mids.push([cx / pts.length, cy / pts.length, z]);
    pts = pts.concat([pts[0]]);
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1] || 1;
    for (let i = 0; i < pts.length; i++) { pos.push(pts[i][0], pts[i][1], z); uv.push(L[i] / tot, t); }
    R = pts.length;
  }
  for (let iz = 0; iz < nz; iz++) for (let ia = 0; ia < R - 1; ia++) { const A = iz * R + ia, B = A + 1, C = A + R, D = C + 1; idx.push(A, B, C, B, D, C); }
  const cap = (iz, flip) => { const ci = pos.length / 3; pos.push(...mids[iz]); uv.push(0.5, iz / nz); for (let ia = 0; ia < R - 1; ia++) { const p = iz * R + ia; if (flip) idx.push(ci, p + 1, p); else idx.push(ci, p, p + 1); } };
  cap(0, true); cap(nz, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}
// The usual "wedge" cross-section: flat bottom, straight sides, chamfered shoulders, flat deck (W = half width, yb = bottom, T = top)
const wedgeSec = (W, yb, T, bw = 0.82, tw = 0.6, ridge = 0) => {
  const h = T - yb, s = [[0, yb], [W * bw, yb], [W, yb + h * 0.3], [W * 0.95, yb + h * 0.78], [W * tw, T]];
  if (ridge) s.push([0, T + ridge]);
  return s.concat([[-W * tw, T], [-W * 0.95, yb + h * 0.78], [-W, yb + h * 0.3], [-W * bw, yb]]);
};
// Faceted look (every triangle flat) — used for the ice crystals
const flat = (g) => { const n = g.toNonIndexed(); n.computeVertexNormals(); g.dispose(); return n; };
// A flat panel drawn in SIDE view: pts = [[z, y], ...], thickness along x, centred on x = 0 (fins, endplates, flames)
function plate(pts, th = 0.02) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); return g;
}
// A flat panel drawn in TOP view: pts = [[x, z], ...], thickness th, top face at y = 0 (wings, splitters, decals)
function topPlate(pts, th = 0.02) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g;
}
// A flat panel drawn in FRONT view: pts = [[x, y], ...], thickness along z, centred on z = 0
function frontPlate(pts, th = 0.02) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); g.computeVertexNormals(); return g;
}
// Thin rod following a list of points (pin-stripes, rails, light lines)
function rod(pts, r = 0.012, seg = 6) { return merge(pts.slice(1).map((p, i) => tube(new V3(...pts[i]), new V3(...p), r, seg))); }
// Suspension: two wishbones per wheel (both sides) from the body (x = inX) out to the wheel hub (x, y, z)
function susp(P, z, x, y, inX, r = 0.017) {
  for (const dy of [-0.07, 0.03]) for (const dz of [0.1, -0.1]) P.carbon.push(...both(tube(new V3(inX, y + dy, z + dz), new V3(x, y, z), r)));
}
// Exhaust pipe pointing backwards (chrome tube + dark hole). Returns the tip, for the exhaust flames.
function pipe(P, x, y, z, r, len, pair = true, drop = 0) {
  const a = at(new THREE.CylinderGeometry(r * 1.08, r, len, 14, 1, true), x, y, z, -Math.PI / 2 + drop, 0, 0);
  const b = at(new THREE.CylinderGeometry(r * 0.85, r * 0.85, 0.01, 12).translate(0, len / 2 - 0.025, 0), x, y, z, -Math.PI / 2 + drop, 0, 0);
  if (pair) { P.chrome.push(...both(a)); P.dark.push(...both(b)); } else { P.chrome.push(a); P.dark.push(b); }
  return new V3(x, y - Math.sin(drop) * len / 2, z - Math.cos(drop) * len / 2 - 0.02);
}
// Oval rim around the cockpit opening
const cockpitRim = (hw, hl, y, z, r = 0.025) => at(new THREE.TorusGeometry(0.25, r, 6, 28), 0, y, z, Math.PI / 2, 0, 0, [hw / 0.25, hl / 0.25, 1]);

// ---------------------------------------------------------------- bodies
// Each returns { paint: [geos], paint2: [...], carbon: [...], ... , wheels: {fz, rz, fx, rx, fr, rr, fw, rw}, seat: {z, y}, wheel: {z, y, tilt}, exhausts: [...] }
const BODIES = {
  classic(paintStyle) {
    const P = { paint: [], paint2: [], accent: [], carbon: [], dark: [], chrome: [], head: [], tail: [], glow: [] };
    // nose cone and cockpit tub (one smooth loft)
    const hw = smooth([[-0.62, 0.3], [-0.4, 0.36], [0.1, 0.34], [0.55, 0.26], [0.95, 0.16], [1.18, 0.07]]);
    const hh = smooth([[-0.62, 0.14], [-0.3, 0.16], [0.4, 0.15], [0.95, 0.1], [1.18, 0.05]]);
    const yc = smooth([[-0.62, 0.28], [0.3, 0.3], [0.9, 0.27], [1.18, 0.24]]);
    P.paint.push(loft(-0.62, 1.18, 28, 24, (z) => [hw(z), hh(z), yc(z), 0, 2.4]));
    // sidepods
    const pw = smooth([[-0.5, 0.05], [-0.38, 0.19], [0.15, 0.2], [0.42, 0.12], [0.52, 0.03]]);
    const ph = smooth([[-0.5, 0.06], [-0.38, 0.13], [0.15, 0.13], [0.42, 0.09], [0.52, 0.03]]);
    P.paint.push(...both(loft(-0.5, 0.52, 14, 16, (z) => [pw(z), ph(z), 0.24, 0.52, 2.8])));
    // intake mouths on the pods
    P.dark.push(...both(at(rbox(0.26, 0.17, 0.04, 0.03), 0.52, 0.25, 0.44)));
    // engine cover / airbox behind the seat
    const ew = smooth([[-1.02, 0.12], [-0.8, 0.27], [-0.5, 0.25], [-0.32, 0.12], [-0.25, 0.02]]);
    const eh = smooth([[-1.02, 0.1], [-0.8, 0.2], [-0.5, 0.24], [-0.32, 0.18], [-0.25, 0.03]]);
    P.paint2.push(loft(-1.02, -0.25, 14, 18, (z) => [ew(z), eh(z), 0.42, 0, 2.2]));
    P.dark.push(at(rbox(0.16, 0.1, 0.06, 0.03), 0, 0.68, -0.38, 0.2)); // airbox intake
    // floor
    P.carbon.push(at(rbox(1.08, 0.05, 2.0, 0.02), 0, 0.12, 0.02));
    // front wing (two elements) with endplates
    P.accent.push(at(wing(1.42, 0.3, 0.05), 0, 0.12, 1.12)); P.paint2.push(at(wing(1.3, 0.18, 0.035), 0, 0.2, 1.02, -0.25));
    P.carbon.push(...both(at(rbox(0.025, 0.2, 0.36, 0.01), 0.72, 0.18, 1.08)));
    // rear wing on two pylons
    P.paint.push(at(wing(1.24, 0.34, 0.06), 0, 0.98, -0.98, 0.12)); P.accent.push(at(wing(1.24, 0.2, 0.04), 0, 1.08, -1.1, 0.35));
    P.carbon.push(...both(at(rbox(0.025, 0.3, 0.42, 0.012), 0.63, 0.98, -1.03)));
    P.carbon.push(...both(at(rbox(0.03, 0.5, 0.06, 0.01), 0.16, 0.7, -0.95, 0.25)));
    // suspension arms (front and rear)
    for (const [z, x] of [[0.73, 0.62], [-0.72, 0.62]]) for (const dy of [0.17, 0.27]) P.carbon.push(...both(tube(new V3(0.22, dy, z + 0.08), new V3(x, 0.26, z), 0.018)), ...both(tube(new V3(0.22, dy, z - 0.1), new V3(x, 0.26, z), 0.018)));
    // exhausts
    P.chrome.push(...both(at(new THREE.CylinderGeometry(0.05, 0.058, 0.36, 14, 1, true), 0.17, 0.5, -1.1, -1.15, 0, 0)));
    P.dark.push(...both(at(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 12), 0.17, 0.43, -1.27, -1.15, 0, 0)));
    // lights
    P.head.push(...both(at(new THREE.SphereGeometry(0.05, 12, 8), 0.2, 0.3, 1.0, 0, 0, 0, [1.4, 0.6, 0.4])));
    P.tail.push(at(rbox(0.5, 0.05, 0.03, 0.02), 0, 0.62, -1.05));
    P.glow.push(...both(at(rbox(0.02, 0.03, 0.9, 0.01), 0.37, 0.18, 0.0)));
    return { P, wheels: { fz: 0.74, rz: -0.73, fx: 0.66, rx: 0.68, fr: 0.25, rr: 0.29, fw: 0.2, rw: 0.27 }, seat: { z: -0.12, y: 0.34 }, wheel: { z: 0.32, y: 0.62, tilt: 0.95 }, exhausts: [new V3(0.17, 0.42, -1.28), new V3(-0.17, 0.42, -1.28)], num: { y: 0.43, z: 0.75, rx: -1.35 } };
  },
  speedster() { // long arrow nose, low body, big front wing (garage concept look)
    const P = { paint: [], paint2: [], accent: [], carbon: [], dark: [], chrome: [], head: [], tail: [], glow: [] };
    const hw = smooth([[-1.0, 0.32], [-0.7, 0.46], [-0.3, 0.46], [0.1, 0.36], [0.55, 0.22], [1.0, 0.12], [1.32, 0.05]]);
    const hh = smooth([[-1.0, 0.1], [-0.7, 0.16], [-0.2, 0.15], [0.5, 0.1], [1.0, 0.07], [1.32, 0.03]]);
    const yc = smooth([[-1.0, 0.34], [-0.4, 0.3], [0.6, 0.24], [1.32, 0.17]]);
    P.paint.push(loft(-1.0, 1.32, 30, 24, (z) => [hw(z), hh(z), yc(z), 0, 2.2]));
    // fins over the rear wheels (fenders)
    P.paint2.push(...both(loft(-1.0, -0.4, 10, 14, (z) => [0.1, 0.12 * Math.sin((z + 1.0) / 0.6 * Math.PI) + 0.02, 0.42, 0.62, 2.4])));
    // canopy-style head fairing behind the driver
    P.paint.push(loft(-0.75, -0.25, 10, 14, (z) => [0.16, 0.18 * Math.sin((z + 0.75) / 0.5 * Math.PI) + 0.02, 0.48, 0, 2.2]));
    P.carbon.push(at(rbox(1.0, 0.05, 2.2, 0.02), 0, 0.12, 0.05));
    P.accent.push(at(wing(1.56, 0.36, 0.05), 0, 0.1, 1.2, 0.04)); P.paint2.push(at(wing(1.44, 0.22, 0.035), 0, 0.18, 1.12, -0.3));
    P.carbon.push(...both(at(rbox(0.025, 0.24, 0.48, 0.01), 0.78, 0.18, 1.18)));
    P.paint.push(at(wing(1.32, 0.38, 0.06), 0, 0.88, -1.08, 0.1)); P.paint2.push(at(wing(1.32, 0.22, 0.04), 0, 0.98, -1.22, 0.4));
    P.carbon.push(...both(at(rbox(0.03, 0.48, 0.6, 0.012), 0.67, 0.78, -1.12)));
    for (const [z, x] of [[0.86, 0.66], [-0.74, 0.66]]) for (const dy of [0.16, 0.26]) P.carbon.push(...both(tube(new V3(0.25, dy, z + 0.1), new V3(x, 0.25, z), 0.017)), ...both(tube(new V3(0.25, dy, z - 0.1), new V3(x, 0.25, z), 0.017)));
    P.chrome.push(...both(at(new THREE.CylinderGeometry(0.06, 0.065, 0.22, 14, 1, true), 0.14, 0.36, -1.06, -Math.PI / 2, 0, 0)));
    P.head.push(...both(at(rbox(0.2, 0.04, 0.05, 0.015), 0.22, 0.27, 1.1, 0, -0.35, 0)));
    P.tail.push(...both(at(rbox(0.26, 0.05, 0.03, 0.02), 0.32, 0.38, -1.02)));
    P.glow.push(...both(at(rbox(0.02, 0.03, 1.2, 0.01), 0.45, 0.2, -0.1)));
    P.dark.push(...both(at(rbox(0.04, 0.12, 0.36, 0.02), 0.46, 0.3, 0.15)));
    return { P, wheels: { fz: 0.86, rz: -0.74, fx: 0.7, rx: 0.7, fr: 0.25, rr: 0.3, fw: 0.2, rw: 0.3 }, seat: { z: -0.12, y: 0.3 }, wheel: { z: 0.3, y: 0.58, tilt: 1.0 }, exhausts: [new V3(0.14, 0.36, -1.18), new V3(-0.14, 0.36, -1.18)], num: { y: 0.33, z: 0.85, rx: -1.45 } };
  },
  offroad() { // buggy with a roll cage, raised body and knobbly tires
    const P = { paint: [], paint2: [], accent: [], carbon: [], dark: [], chrome: [], head: [], tail: [], glow: [] };
    const hw = smooth([[-0.85, 0.4], [-0.4, 0.46], [0.3, 0.42], [0.8, 0.34], [1.05, 0.22]]);
    const hh = smooth([[-0.85, 0.16], [-0.4, 0.16], [0.5, 0.16], [0.9, 0.12], [1.05, 0.06]]);
    const yc = smooth([[-0.85, 0.44], [0.3, 0.42], [1.05, 0.42]]);
    P.paint.push(loft(-0.85, 1.05, 24, 22, (z) => [hw(z), hh(z), yc(z), 0, 3.4]));
    P.dark.push(at(rbox(1.0, 0.1, 1.9, 0.03), 0, 0.22, 0.05)); // skid plate
    P.chrome.push(at(rbox(1.0, 0.08, 0.1, 0.04), 0, 0.38, 1.1)); // bull bar
    P.chrome.push(...both(tube(new V3(0.4, 0.3, 1.12), new V3(0.4, 0.55, 1.12), 0.03)));
    // roll cage
    const cg = [];
    const A = new V3(0.42, 0.55, -0.55), B = new V3(0.36, 1.32, -0.42), C = new V3(0.3, 1.28, 0.22), D = new V3(0.42, 0.55, 0.42);
    for (const s of [1, -1]) { const f = (v) => new V3(v.x * s, v.y, v.z); cg.push(tube(f(A), f(B), 0.035), tube(f(B), f(C), 0.035), tube(f(C), f(D), 0.035)); }
    cg.push(tube(new V3(0.36, 1.32, -0.42), new V3(-0.36, 1.32, -0.42), 0.035), tube(new V3(0.3, 1.28, 0.22), new V3(-0.3, 1.28, 0.22), 0.035));
    P.accent.push(...cg);
    P.paint2.push(at(rbox(0.82, 0.04, 0.72, 0.02), 0, 1.33, -0.1)); // roof panel
    P.head.push(...both(at(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 14), 0.18, 1.36, 0.22, Math.PI / 2, 0, 0)));
    P.dark.push(...both(at(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 14), 0.18, 1.36, 0.19, Math.PI / 2, 0, 0)));
    P.head.push(...both(at(rbox(0.16, 0.08, 0.04, 0.02), 0.3, 0.46, 1.06)));
    P.tail.push(...both(at(rbox(0.14, 0.08, 0.03, 0.02), 0.34, 0.5, -0.87)));
    // fenders over all wheels
    for (const z of [0.72, -0.62]) P.paint2.push(...both(at(new THREE.TorusGeometry(0.42, 0.06, 6, 14, Math.PI), 0.72, 0.34, z, 0, Math.PI / 2, 0, [1, 1, 1.3])));
    for (const [z, x] of [[0.72, 0.72], [-0.62, 0.72]]) for (const dy of [0.25, 0.4]) P.chrome.push(...both(tube(new V3(0.3, dy, z), new V3(x, 0.34, z), 0.025)));
    P.chrome.push(...both(at(new THREE.CylinderGeometry(0.055, 0.06, 0.5, 12, 1, true), 0.28, 0.62, -0.95, -0.6, 0, 0)));
    return { P, knobby: true, wheels: { fz: 0.72, rz: -0.62, fx: 0.72, rx: 0.74, fr: 0.33, rr: 0.36, fw: 0.28, rw: 0.32 }, seat: { z: -0.08, y: 0.5 }, wheel: { z: 0.34, y: 0.8, tilt: 1.05 }, exhausts: [new V3(0.28, 0.78, -1.17), new V3(-0.28, 0.78, -1.17)], num: { y: 0.6, z: 0.8, rx: -1.2 } };
  },
  heavy() { // chunky muscle-kart with covered wheels
    const P = { paint: [], paint2: [], accent: [], carbon: [], dark: [], chrome: [], head: [], tail: [], glow: [] };
    const hw = smooth([[-1.08, 0.62], [-0.7, 0.72], [0.0, 0.66], [0.7, 0.72], [1.1, 0.6]]);
    const hh = smooth([[-1.08, 0.18], [-0.75, 0.26], [-0.3, 0.2], [0.35, 0.2], [0.75, 0.24], [1.1, 0.14]]);
    const yc = smooth([[-1.08, 0.36], [0.0, 0.32], [1.1, 0.32]]);
    P.paint.push(loft(-1.08, 1.12, 30, 26, (z) => [hw(z), hh(z), yc(z), 0, 3.0]));
    P.dark.push(at(rbox(0.9, 0.14, 0.06, 0.04), 0, 0.3, 1.11)); // grille
    for (let i = 0; i < 5; i++) P.chrome.push(at(rbox(0.8, 0.012, 0.02, 0.005), 0, 0.25 + i * 0.025, 1.14));
    P.chrome.push(at(rbox(1.2, 0.06, 0.1, 0.03), 0, 0.18, 1.12)); // bumper
    P.paint2.push(at(rbox(0.36, 0.1, 0.55, 0.05), 0, 0.55, 0.62)); // hood scoop
    P.dark.push(at(rbox(0.26, 0.06, 0.04, 0.02), 0, 0.57, 0.9));
    P.paint2.push(at(wing(1.3, 0.3, 0.05), 0, 0.72, -1.0, 0.05));
    P.carbon.push(...both(at(rbox(0.04, 0.22, 0.12, 0.015), 0.5, 0.6, -0.98)));
    P.head.push(...both(at(new THREE.SphereGeometry(0.07, 14, 10), 0.48, 0.42, 1.08, 0, 0, 0, [1.2, 0.8, 0.5])));
    P.tail.push(...both(at(rbox(0.3, 0.06, 0.03, 0.02), 0.4, 0.44, -1.09)));
    P.chrome.push(...both(at(new THREE.CylinderGeometry(0.06, 0.07, 0.5, 14, 1, true), 0.68, 0.3, -0.3, -Math.PI / 2 + 0.05, 0, 0)));
    P.glow.push(...both(at(rbox(0.02, 0.03, 1.6, 0.01), 0.7, 0.14, 0.0)));
    return { P, wheels: { fz: 0.72, rz: -0.72, fx: 0.62, rx: 0.64, fr: 0.27, rr: 0.3, fw: 0.24, rw: 0.3 }, seat: { z: -0.2, y: 0.4 }, wheel: { z: 0.22, y: 0.7, tilt: 1.0 }, exhausts: [new V3(0.68, 0.3, -0.56), new V3(-0.68, 0.3, -0.56)], num: { y: 0.56, z: 0.62, rx: -1.45 } };
  },

  // ======== Phase 3 bodies ========
  inferno() { // Inferno GT: a sharp, flat wedge with raised flames licking down both sides
    const P = newP();
    const W = smooth([[-0.95, 0.38], [-0.62, 0.44], [0.25, 0.44], [0.7, 0.3], [1.05, 0.18], [1.34, 0.07]]);
    const T = smooth([[-0.95, 0.42], [-0.62, 0.47], [-0.38, 0.4], [0.0, 0.38], [0.3, 0.41], [0.8, 0.31], [1.34, 0.17]]);
    P.paint.push(sweep(-0.95, 1.34, 26, (z) => wedgeSec(W(z), 0.13, T(z), 0.8, 0.55, 0.015)));
    P.carbon.push(at(rbox(0.96, 0.04, 2.1, 0.02), 0, 0.12, 0.15)); // floor
    // flames: an orange outline with a yellow core, standing proud of each side panel
    const outer = [[0.3, 0.22], [0.14, 0.31], [-0.02, 0.29], [-0.18, 0.38], [-0.2, 0.31], [-0.36, 0.4], [-0.38, 0.31], [-0.56, 0.42], [-0.56, 0.3], [-0.66, 0.24], [-0.6, 0.17], [0.0, 0.17]];
    const inner = [[0.16, 0.22], [0.02, 0.27], [-0.12, 0.27], [-0.2, 0.33], [-0.27, 0.27], [-0.38, 0.35], [-0.44, 0.26], [-0.5, 0.2], [0.0, 0.2]];
    P.paint2.push(...both(at(plate(outer, 0.02), 0.445, 0, 0))); P.accent.push(...both(at(plate(inner, 0.02), 0.458, 0, 0)));
    // air intakes ahead of the flames, hood vents and a centre scoop
    P.dark.push(...both(at(rbox(0.05, 0.12, 0.2, 0.02), 0.43, 0.25, 0.36, 0, 0.35, 0)));
    for (const x of [0.13, 0.2, 0.27]) P.dark.push(...both(at(rbox(0.03, 0.02, 0.24, 0.008), x, T(0.62) - 0.005, 0.62, 0.22, 0, 0)));
    P.paint2.push(at(rbox(0.2, 0.08, 0.3, 0.035), 0, 0.42, 0.62, 0.2)); P.dark.push(at(rbox(0.14, 0.05, 0.02, 0.01), 0, 0.43, 0.775, 0.2));
    // engine cover behind the seat with a flame fin
    const ew = smooth([[-0.95, 0.14], [-0.75, 0.24], [-0.45, 0.2], [-0.32, 0.06]]), eh = smooth([[-0.95, 0.08], [-0.75, 0.16], [-0.45, 0.17], [-0.32, 0.04]]);
    P.paint.push(loft(-0.95, -0.32, 12, 16, (z) => [ew(z), eh(z), 0.47, 0, 2.2]));
    P.paint2.push(at(plate([[-0.4, 0.55], [-0.6, 0.78], [-0.62, 0.66], [-0.78, 0.86], [-0.8, 0.7], [-0.95, 0.74], [-0.92, 0.55]], 0.025), 0, 0, 0));
    P.dark.push(...both(at(rbox(0.12, 0.07, 0.04, 0.02), 0.13, 0.6, -0.42, 0.3, 0, 0)));
    // front wing + splitter
    P.accent.push(at(wing(1.48, 0.3, 0.05), 0, 0.1, 1.14, 0.04)); P.paint2.push(at(wing(1.36, 0.17, 0.035), 0, 0.18, 1.06, -0.3));
    P.paint2.push(...both(at(plate([[1.3, 0.08], [0.94, 0.08], [0.98, 0.26], [1.12, 0.3], [1.22, 0.22]], 0.025), 0.75, 0, 0)));
    P.carbon.push(at(topPlate([[-0.38, 1.0], [0.38, 1.0], [0.1, 1.36], [-0.1, 1.36]], 0.025), 0, 0.12, 0));
    // rear wing with flame endplates on swan-neck pylons
    P.paint2.push(at(wing(1.34, 0.36, 0.06), 0, 0.9, -1.02, 0.1)); P.accent.push(at(wing(1.34, 0.2, 0.04), 0, 1.0, -1.16, 0.38));
    P.paint.push(...both(at(plate([[-0.78, 0.76], [-0.84, 0.98], [-0.92, 0.92], [-1.0, 1.1], [-1.08, 1.0], [-1.22, 1.14], [-1.3, 0.76]], 0.025), 0.68, 0, 0)));
    P.carbon.push(...both(at(plate([[-0.7, 0.5], [-0.76, 0.5], [-0.98, 0.9], [-0.9, 0.9]], 0.03), 0.18, 0, 0)));
    susp(P, 0.8, 0.62, 0.26, 0.28); susp(P, -0.72, 0.62, 0.3, 0.38);
    // big twin exhausts, angry slit headlights, tail-light bar, diffuser
    const ex = pipe(P, 0.13, 0.32, -0.98, 0.065, 0.26);
    P.head.push(...both(at(rbox(0.2, 0.035, 0.05, 0.015), 0.2, 0.25, 1.06, 0, -0.45, -0.12)));
    P.dark.push(...both(at(rbox(0.24, 0.07, 0.04, 0.02), 0.2, 0.245, 1.05, 0, -0.45, -0.12)));
    P.tail.push(...both(at(rbox(0.22, 0.04, 0.03, 0.015), 0.27, 0.36, -0.955)));
    for (const x of [0.12, 0.3]) P.carbon.push(...both(at(plate([[-0.8, 0.13], [-1.08, 0.13], [-1.02, 0.26], [-0.8, 0.2]], 0.02), x, 0, 0)));
    P.glow.push(...both(at(rbox(0.02, 0.025, 1.0, 0.01), 0.42, 0.15, -0.2)));
    return { P, wheels: { fz: 0.8, rz: -0.72, fx: 0.7, rx: 0.72, fr: 0.26, rr: 0.31, fw: 0.22, rw: 0.3 }, seat: { z: -0.15, y: 0.3 }, wheel: { z: 0.28, y: 0.58, tilt: 1.0 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: T(0.95) + 0.005, z: 0.95, rx: -1.33 } };
  },

  thunderbug() { // Thunderbug: a round beetle — domed wing-cases, bug-eye lamps, antennae and pincers
    const P = newP();
    const tw = smooth([[-0.55, 0.36], [0.0, 0.44], [0.45, 0.4]]);
    P.paint2.push(loft(-0.58, 0.45, 10, 20, (z) => [tw(z), 0.14, 0.29, 0, 3]));          // low cockpit tub
    P.carbon.push(at(rbox(1.0, 0.05, 2.0, 0.02), 0, 0.12, 0.0));
    // the "head": round hood over the front
    const hw = smooth([[0.2, 0.44], [0.55, 0.52], [0.95, 0.44], [1.16, 0.22]]), hh = smooth([[0.2, 0.15], [0.55, 0.22], [0.95, 0.18], [1.16, 0.08]]);
    const hy = smooth([[0.2, 0.34], [0.8, 0.34], [1.16, 0.3]]);
    P.paint.push(loft(0.2, 1.16, 18, 24, (z) => [hw(z), hh(z), hy(z), 0, 2.3]));
    // the wing-cases: two shiny domes behind the driver with a dark seam and black bands
    const dw = smooth([[-1.12, 0.06], [-0.98, 0.24], [-0.7, 0.29], [-0.48, 0.22], [-0.4, 0.05]]), dh = smooth([[-1.12, 0.05], [-0.98, 0.22], [-0.7, 0.3], [-0.48, 0.24], [-0.4, 0.05]]);
    for (const s of [1, -1]) {
      P.paint.push(loft(-1.12, -0.4, 16, 20, (z) => [dw(z), dh(z), 0.44, s * 0.255, 2.1]));
      for (const z of [-0.62, -0.84]) P.paint2.push(loft(z - 0.025, z + 0.025, 1, 20, (zz) => [dw(zz) * 1.03, dh(zz) * 1.03, 0.44, s * 0.255, 2.1]));
    }
    P.dark.push(at(rbox(0.04, 0.05, 0.62, 0.02), 0, 0.72, -0.74));
    // lightning bolts on the domes
    const bolt = [[-0.05, 0.14], [0.05, 0.02], [0.0, 0.02], [0.06, -0.14], [-0.06, 0.0], [-0.01, 0.0]];
    P.accent.push(...both(at(topPlate(bolt, 0.015), 0.255, 0.745, -0.73, 0, 0.2, 0, 1.3)));
    // round fenders over every wheel (the beetle's "legs")
    for (const z of [0.7, -0.7]) P.paint.push(...both(at(new THREE.SphereGeometry(0.36, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), 0.65, 0.25, z, 0, 0, 0, [0.48, 1, 1.05])));
    for (const z of [0.7, -0.7]) P.accent.push(...both(at(new THREE.TorusGeometry(0.33, 0.018, 6, 24, Math.PI), 0.65, 0.27, z, 0, Math.PI / 2, 0, [1, 1, 1])));
    // bug eyes with lamps inside, antennae with glowing tips, chrome pincers
    P.accent.push(...both(at(new THREE.SphereGeometry(0.12, 18, 12), 0.25, 0.45, 1.0, 0, 0, 0, [1, 0.85, 0.8])));
    P.head.push(...both(at(new THREE.SphereGeometry(0.06, 12, 8), 0.27, 0.45, 1.08, 0, 0, 0, [1, 0.8, 0.5])));
    P.dark.push(...both(rod([[0.12, 0.5, 0.98], [0.2, 0.8, 1.08], [0.32, 1.02, 1.0]], 0.014)));
    P.glow.push(...both(at(new THREE.SphereGeometry(0.045, 12, 8), 0.32, 1.03, 1.0)));
    P.chrome.push(...both(rod([[0.36, 0.2, 1.0], [0.3, 0.2, 1.22], [0.14, 0.2, 1.34], [0.06, 0.21, 1.3]], 0.03, 8)));
    P.dark.push(at(rbox(0.5, 0.1, 0.05, 0.03), 0, 0.27, 1.14)); // grille mouth
    for (let i = 0; i < 3; i++) P.chrome.push(at(rbox(0.42, 0.01, 0.02, 0.004), 0, 0.245 + i * 0.025, 1.165));
    susp(P, 0.7, 0.55, 0.28, 0.3); susp(P, -0.7, 0.55, 0.31, 0.3);
    const ex = pipe(P, 0.16, 0.24, -1.06, 0.06, 0.2);
    P.tail.push(...both(at(new THREE.SphereGeometry(0.05, 12, 8), 0.26, 0.46, -1.08, 0, 0, 0, [1.4, 0.8, 0.5])));
    P.glow.push(...both(at(rbox(0.02, 0.025, 0.7, 0.01), 0.42, 0.16, 0.0)));
    return { P, wheels: { fz: 0.7, rz: -0.7, fx: 0.65, rx: 0.66, fr: 0.28, rr: 0.31, fw: 0.26, rw: 0.3 }, seat: { z: -0.18, y: 0.36 }, wheel: { z: 0.25, y: 0.64, tilt: 1.0 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: hy(0.82) + hh(0.82), z: 0.82, rx: -1.35 } };
  },

  frostbite() { // Frostbite: faceted ice-crystal body with frozen shard fins and icicles
    const P = newP();
    const W = smooth([[-0.92, 0.3], [-0.5, 0.4], [0.15, 0.38], [0.7, 0.25], [1.26, 0.06]]);
    const T = smooth([[-0.92, 0.38], [-0.5, 0.44], [-0.3, 0.38], [0.1, 0.38], [0.6, 0.36], [1.26, 0.17]]);
    P.paint.push(flat(sweep(-0.92, 1.26, 14, (z) => wedgeSec(W(z), 0.13, T(z), 0.65, 0.4, 0.05), false)));
    P.carbon.push(at(rbox(0.96, 0.04, 2.0, 0.02), 0, 0.12, 0.1));
    const shard = (r, h, x, y, z, rx, rz, key = "paint") => P[key].push(...both(flat(at(new THREE.ConeGeometry(r, h, 4, 1).translate(0, h / 2, 0), x, y, z, rx, 0, rz))));
    // crystal clusters on the side pods
    shard(0.07, 0.42, 0.36, 0.3, -0.15, -1.05, -0.5); shard(0.06, 0.34, 0.4, 0.28, -0.35, -1.15, -0.6, "accent"); shard(0.05, 0.26, 0.42, 0.26, -0.55, -1.25, -0.7);
    shard(0.05, 0.22, 0.38, 0.25, 0.25, -1.2, -0.7, "paint2");
    // tall dorsal crystal behind the driver
    const cw = smooth([[-0.92, 0.12], [-0.7, 0.2], [-0.45, 0.14], [-0.34, 0.04]]), ch = smooth([[-0.92, 0.08], [-0.7, 0.16], [-0.45, 0.14], [-0.34, 0.03]]);
    P.paint2.push(flat(loft(-0.92, -0.34, 6, 6, (z) => [cw(z), ch(z), 0.44, 0, 1.4])));
    P.accent.push(flat(at(new THREE.ConeGeometry(0.08, 0.62, 4, 1).translate(0, 0.31, 0), 0, 0.5, -0.62, -0.75, 0, 0)));
    P.paint.push(...both(flat(at(new THREE.ConeGeometry(0.05, 0.4, 4, 1).translate(0, 0.2, 0), 0.08, 0.5, -0.7, -0.95, 0, -0.35))));
    // front wing with icicles hanging off it
    P.paint2.push(at(wing(1.44, 0.3, 0.05), 0, 0.12, 1.1, 0.04)); P.accent.push(at(wing(1.3, 0.16, 0.03), 0, 0.2, 1.02, -0.3));
    P.accent.push(...both(flat(at(plate([[1.28, 0.08], [0.92, 0.08], [0.96, 0.22], [1.04, 0.3], [1.12, 0.24], [1.2, 0.34]], 0.03), 0.73, 0, 0))));
    for (const x of [0.25, 0.45, 0.6]) P.accent.push(...both(flat(at(new THREE.ConeGeometry(0.018, 0.08, 4), x, 0.08, 1.12, Math.PI, 0, 0))));
    // rear wing: crystal blade between jagged ice endplates
    P.paint.push(at(wing(1.28, 0.34, 0.06), 0, 0.92, -1.0, 0.1)); P.paint2.push(at(wing(1.28, 0.18, 0.04), 0, 1.02, -1.13, 0.35));
    P.accent.push(...both(flat(at(plate([[-0.8, 0.8], [-0.86, 1.08], [-0.94, 0.98], [-1.02, 1.18], [-1.1, 1.02], [-1.22, 1.12], [-1.25, 0.8]], 0.03), 0.65, 0, 0))));
    P.carbon.push(...both(at(rbox(0.03, 0.46, 0.06, 0.01), 0.15, 0.7, -0.95, 0.25)));
    susp(P, 0.78, 0.6, 0.25, 0.28); susp(P, -0.72, 0.6, 0.29, 0.34);
    // lights: diamond headlamps, frost-blue glow seams, tail lamps
    P.head.push(...both(flat(at(new THREE.OctahedronGeometry(0.06), 0.2, 0.25, 1.02, 0, 0, 0, [1.3, 0.6, 0.6]))));
    P.glow.push(...both(at(rbox(0.02, 0.025, 1.1, 0.01), 0.39, 0.2, -0.05)));
    P.glow.push(at(rbox(0.025, 0.02, 0.9, 0.01), 0, T(0.6) + 0.055, 0.55));
    P.tail.push(...both(at(rbox(0.16, 0.05, 0.03, 0.015), 0.18, 0.36, -0.93)));
    const ex = pipe(P, 0.2, 0.3, -0.98, 0.05, 0.24);
    return { P, wheels: { fz: 0.78, rz: -0.72, fx: 0.68, rx: 0.69, fr: 0.25, rr: 0.29, fw: 0.21, rw: 0.28 }, seat: { z: -0.12, y: 0.3 }, wheel: { z: 0.3, y: 0.58, tilt: 0.98 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: T(0.85) + 0.045, z: 0.85, rx: -1.25 } };
  },

  sandstorm() { // Sandstorm: tall desert-rally buggy — roll hoop with light bar, snorkel, spare tire, sand ladders
    const P = newP();
    const W = smooth([[-0.98, 0.4], [-0.5, 0.46], [0.4, 0.44], [0.9, 0.38], [1.1, 0.32]]);
    const T = smooth([[-0.98, 0.6], [-0.6, 0.62], [-0.38, 0.56], [0.12, 0.58], [0.5, 0.66], [0.9, 0.62], [1.1, 0.52]]);
    P.paint.push(sweep(-0.98, 1.1, 22, (z) => wedgeSec(W(z), 0.3, T(z), 0.85, 0.7)));
    P.dark.push(at(rbox(0.8, 0.08, 1.8, 0.03), 0, 0.27, 0.05));                                     // belly pan
    P.carbon.push(at(plate([[1.2, 0.22], [0.92, 0.22], [0.92, 0.34], [1.1, 0.34]], 0.62), 0, 0, 0));   // skid plate
    // grille + bull bar + bumper lamps
    P.dark.push(at(rbox(0.56, 0.16, 0.04, 0.03), 0, 0.42, 1.1));
    for (let i = 0; i < 4; i++) P.chrome.push(at(rbox(0.02, 0.14, 0.02, 0.005), -0.18 + i * 0.12, 0.42, 1.125));
    P.chrome.push(rod([[0.4, 0.3, 1.16], [0.4, 0.56, 1.2], [-0.4, 0.56, 1.2], [-0.4, 0.3, 1.16]], 0.028, 8));
    P.head.push(...both(at(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14), 0.24, 0.56, 1.22, Math.PI / 2, 0, 0)));
    // roll hoop behind the driver, braces to the back, and a four-lamp light bar
    P.accent.push(rod([[0.4, 0.58, -0.42], [0.38, 1.5, -0.46], [-0.38, 1.5, -0.46], [-0.4, 0.58, -0.42]], 0.035, 8));
    P.accent.push(...both(tube(new V3(0.38, 1.48, -0.47), new V3(0.36, 0.62, -0.98), 0.03)));
    P.accent.push(tube(new V3(0.38, 1.05, -0.45), new V3(-0.38, 1.05, -0.45), 0.025));
    P.carbon.push(at(rbox(0.72, 0.09, 0.1, 0.03), 0, 1.58, -0.44));
    for (const x of [-0.27, -0.09, 0.09, 0.27]) { P.head.push(at(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 12), x, 1.58, -0.385, Math.PI / 2, 0, 0)); }
    // snorkel up the right side
    P.dark.push(rod([[-0.42, 0.62, 0.5], [-0.46, 1.1, 0.42], [-0.46, 1.22, 0.36]], 0.04, 10)); P.dark.push(at(rbox(0.12, 0.1, 0.14, 0.04), -0.46, 1.24, 0.38));
    // boxy flared fenders
    for (const [z, r] of [[0.74, 0.42], [-0.66, 0.44]]) { P.paint.push(...both(at(new THREE.TorusGeometry(r, 0.05, 4, 8, Math.PI), 0.74, r - 0.06, z, 0, Math.PI / 2, 0, [1, 0.95, 1.5]))); P.paint2.push(...both(at(new THREE.TorusGeometry(r + 0.045, 0.014, 4, 8, Math.PI), 0.74, r - 0.06, z, 0, Math.PI / 2, 0, [1, 0.95, 1.5]))); }
    // sand ladders on the sides
    P.accent.push(...both(at(rbox(0.03, 0.12, 0.66, 0.01), 0.46, 0.46, 0.03)));
    for (let i = 0; i < 5; i++) P.dark.push(...both(at(rbox(0.035, 0.06, 0.06, 0.008), 0.465, 0.46, -0.22 + i * 0.125)));
    // spare tire on the back deck, mud flaps, side exhaust
    P.dark.push(at(new THREE.TorusGeometry(0.2, 0.085, 8, 18), 0, T(-0.78) + 0.06, -0.78, Math.PI / 2, 0, 0));
    P.chrome.push(at(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 14), 0, T(-0.78) + 0.06, -0.78));
    P.dark.push(...both(at(rbox(0.26, 0.24, 0.02, 0.01), 0.76, 0.24, -1.06)));
    const ex = pipe(P, 0.28, 0.5, -1.02, 0.05, 0.2);
    P.tail.push(...both(at(rbox(0.12, 0.1, 0.03, 0.02), 0.32, 0.5, -0.99)));
    susp(P, 0.74, 0.68, 0.36, 0.3, 0.025); susp(P, -0.66, 0.68, 0.38, 0.3, 0.025);
    for (const z of [0.74, -0.66]) P.chrome.push(...both(tube(new V3(0.36, 0.62, z), new V3(0.66, 0.42, z), 0.03))); // shocks
    return { P, knobby: true, wheels: { fz: 0.74, rz: -0.66, fx: 0.74, rx: 0.76, fr: 0.34, rr: 0.36, fw: 0.3, rw: 0.33 }, seat: { z: -0.12, y: 0.5 }, wheel: { z: 0.32, y: 0.8, tilt: 1.05 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: T(0.78) + 0.005, z: 0.78, rx: -1.62 } };
  },

  neon() { // Neon Phantom: knife-edged dark wedge outlined in neon, twin tail fins, glowing wheel halos
    const P = newP();
    const W = smooth([[-1.0, 0.44], [-0.62, 0.5], [0.0, 0.42], [0.6, 0.3], [1.32, 0.1]]);
    const T = smooth([[-1.0, 0.34], [-0.62, 0.42], [-0.35, 0.36], [0.1, 0.37], [0.7, 0.3], [1.32, 0.15]]);
    P.paint.push(sweep(-1.0, 1.32, 24, (z) => wedgeSec(W(z), 0.13, T(z), 0.7, 0.42, 0.03)));
    P.carbon.push(at(rbox(1.0, 0.04, 2.2, 0.02), 0, 0.11, 0.1));
    // neon outline along the waist and the shoulder of the body
    const line = (f, y, z0, z1, n = 12) => { const pts = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; pts.push([f(z), y(z), z]); } return pts; };
    P.glow.push(...both(rod(line((z) => W(z) + 0.004, () => 0.165, -0.98, 1.28), 0.012)));
    P.glow.push(...both(rod(line((z) => W(z) * 0.95 + 0.006, (z) => 0.13 + (T(z) - 0.13) * 0.78, -0.98, 1.0), 0.01)));
    // magenta side blades
    P.paint2.push(...both(at(plate([[0.55, 0.2], [-0.2, 0.2], [-0.7, 0.36], [-0.55, 0.38], [-0.1, 0.27], [0.4, 0.26]], 0.02), 0.475, 0, 0)));
    // twin canted tail fins with neon leading edges
    const fin = [[-0.45, 0], [-0.95, 0], [-1.12, 0.48], [-0.98, 0.5]];
    for (const s of [1, -1]) { P.paint2.push(at(plate(fin, 0.025), s * 0.3, 0.38, 0, 0, 0, -s * 0.32)); P.glow.push(at(tube(new V3(0, 0, -0.45), new V3(0, 0.5, -0.98), 0.012), s * 0.3, 0.38, 0, 0, 0, -s * 0.32)); }
    P.carbon.push(at(wing(1.1, 0.26, 0.04), 0, 0.82, -1.06, 0.12));
    // glowing halos above the wheels
    for (const [z, r, x] of [[0.84, 0.25, 0.81], [-0.74, 0.3, 0.88]]) P.glow.push(...both(at(new THREE.TorusGeometry(r + 0.07, 0.014, 6, 28, Math.PI), x, r, z, 0, Math.PI / 2, 0)));
    for (const [z, r, x] of [[0.84, 0.25, 0.7], [-0.74, 0.3, 0.72]]) P.carbon.push(...both(rod([[x - 0.06, r + 0.04, z], [x + 0.12, r + 0.3, z - 0.02], [x + 0.12, r + 0.32, z - 0.08]], 0.014)));
    // front: blade splitter, angled LED eyes; back: diffuser, light line, glowing thrusters
    P.paint2.push(at(wing(1.4, 0.26, 0.035), 0, 0.1, 1.14, 0.04));
    P.carbon.push(...both(at(plate([[1.28, 0.06], [0.98, 0.06], [1.06, 0.26]], 0.02), 0.71, 0, 0)));
    P.head.push(...both(at(rbox(0.22, 0.022, 0.04, 0.01), 0.17, 0.23, 1.1, 0, -0.5, -0.2)));
    P.dark.push(...both(at(rbox(0.06, 0.12, 0.3, 0.02), 0.46, 0.27, 0.32)));
    for (const x of [0.1, 0.24, 0.38]) P.carbon.push(...both(at(plate([[-0.75, 0.12], [-1.06, 0.12], [-1.0, 0.24], [-0.75, 0.18]], 0.018), x, 0, 0)));
    P.tail.push(at(rbox(0.8, 0.025, 0.03, 0.012), 0, 0.33, -1.0));
    const ex = pipe(P, 0.16, 0.24, -1.0, 0.055, 0.14);
    P.glow.push(...both(at(new THREE.TorusGeometry(0.06, 0.012, 6, 18), 0.16, 0.24, -1.075)));
    P.glow.push(cockpitRim(0.3, 0.42, T(-0.12) + 0.01, -0.12, 0.012));
    susp(P, 0.84, 0.62, 0.25, 0.28); susp(P, -0.74, 0.62, 0.3, 0.38);
    return { P, wheels: { fz: 0.84, rz: -0.74, fx: 0.7, rx: 0.72, fr: 0.25, rr: 0.3, fw: 0.2, rw: 0.29 }, seat: { z: -0.14, y: 0.3 }, wheel: { z: 0.28, y: 0.58, tilt: 1.0 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: T(0.9) + 0.03, z: 0.9, rx: -1.36 } };
  },

  rocket() { // Rocket Sprint: a round rocket fuselage with a big engine bell, X fins and two side boosters
    const P = newP();
    const rN = smooth([[0.42, 0.2], [0.75, 0.19], [1.1, 0.13], [1.32, 0.05], [1.4, 0.015]]);
    P.paint.push(loft(0.42, 1.4, 20, 24, (z) => [rN(z), rN(z), 0.32, 0, 2]));                  // nose
    P.chrome.push(at(new THREE.ConeGeometry(0.03, 0.1, 12), 0, 0.32, 1.43, Math.PI / 2, 0, 0)); // nose tip
    const tw = smooth([[-0.5, 0.26], [0.0, 0.3], [0.45, 0.2]]);
    P.paint2.push(loft(-0.5, 0.46, 10, 20, (z) => [tw(z), 0.12, 0.27, 0, 3]));                 // cockpit tub
    const rE = smooth([[-1.12, 0.2], [-0.95, 0.25], [-0.6, 0.25], [-0.42, 0.14]]);
    P.paint.push(loft(-1.12, -0.42, 14, 24, (z) => [rE(z), rE(z), 0.4, 0, 2]));                // engine tube
    for (const [z, r, y] of [[0.5, 0.2, 0.32], [1.0, 0.155, 0.32], [-0.62, 0.252, 0.4], [-1.04, 0.225, 0.4]]) P.accent.push(at(new THREE.TorusGeometry(r, 0.016, 6, 28), 0, y, z));
    // engine bell with a glowing core
    P.chrome.push(at(new THREE.CylinderGeometry(0.2, 0.14, 0.22, 22, 1, true), 0, 0.4, -1.22, -Math.PI / 2, 0, 0));
    P.glow.push(at(new THREE.CircleGeometry(0.15, 20), 0, 0.4, -1.14, 0, Math.PI, 0));
    // four fins in an X
    const fin = plate([[-0.55, 0], [-1.14, 0], [-1.26, 0.26], [-1.02, 0.26]], 0.025); fin.translate(0, 0.18, 0);
    for (const a of [0.8, -0.8, 2.3, -2.3]) P.paint2.push(at(fin.clone(), 0, 0.4, 0, 0, 0, a, a > 2 || a < -2 ? [1, 0.75, 1] : 1));
    fin.dispose();
    // side boosters
    const rB = smooth([[-1.0, 0.07], [-0.9, 0.085], [0.0, 0.085], [0.2, 0.06], [0.3, 0.01]]);
    for (const s of [1, -1]) {
      P.paint.push(loft(-1.0, 0.3, 14, 14, (z) => [rB(z), rB(z), 0.3, s * 0.44, 2]));
      P.paint2.push(loft(0.08, 0.3, 4, 14, (z) => [rB(z) * 1.04, rB(z) * 1.04, 0.3, s * 0.44, 2]));
      P.chrome.push(at(new THREE.CylinderGeometry(0.08, 0.06, 0.1, 14, 1, true), s * 0.44, 0.3, -1.04, -Math.PI / 2, 0, 0));
      P.glow.push(at(new THREE.CircleGeometry(0.06, 14), s * 0.44, 0.3, -1.0, 0, Math.PI, 0));
      P.carbon.push(tube(new V3(s * 0.2, 0.3, -0.3), new V3(s * 0.44, 0.3, -0.3), 0.02), tube(new V3(s * 0.2, 0.3, 0.1), new V3(s * 0.44, 0.3, 0.1), 0.02));
    }
    // portholes on the nose, a small canard wing, lights
    P.chrome.push(...both(at(new THREE.TorusGeometry(0.045, 0.012, 6, 16), 0.175, 0.36, 0.78, 0, Math.PI / 2 - 0.25, 0)));
    P.glass.push(...both(at(new THREE.CircleGeometry(0.045, 14), 0.18, 0.36, 0.78, 0, Math.PI / 2 - 0.25, 0)));
    P.accent.push(at(wing(1.36, 0.24, 0.035), 0, 0.12, 1.08, 0.05));
    P.carbon.push(...both(at(plate([[1.22, 0.07], [0.96, 0.07], [1.0, 0.22]], 0.02), 0.69, 0, 0)));
    P.head.push(...both(at(new THREE.SphereGeometry(0.04, 12, 8), 0.1, 0.27, 1.17, 0, 0, 0, [1.2, 0.8, 0.6])));
    P.tail.push(...both(at(rbox(0.04, 0.12, 0.03, 0.01), 0.21, 0.4, -1.08)));
    susp(P, 0.86, 0.62, 0.25, 0.16); susp(P, -0.74, 0.62, 0.3, 0.2);
    return { P, wheels: { fz: 0.86, rz: -0.74, fx: 0.7, rx: 0.72, fr: 0.25, rr: 0.3, fw: 0.2, rw: 0.29 }, seat: { z: -0.12, y: 0.3 }, wheel: { z: 0.3, y: 0.58, tilt: 1.0 }, exhausts: [new V3(0, 0.4, -1.34), new V3(0.44, 0.3, -1.1), new V3(-0.44, 0.3, -1.1)], num: { y: 0.32 + rN(0.68) + 0.005, z: 0.68, rx: -1.5 } };
  },

  ocean() { // Ocean Runner: a speed-boat hull on wheels — V keel, windscreen, gunwale rails, outboard motor, wake tower
    const P = newP();
    const W = smooth([[-1.0, 0.5], [-0.4, 0.56], [0.3, 0.54], [0.8, 0.4], [1.2, 0.06]]);
    const K = smooth([[-1.0, 0.16], [0.3, 0.12], [0.85, 0.2], [1.2, 0.42]]);
    const C = smooth([[-1.0, 0.2], [0.3, 0.2], [0.9, 0.32], [1.2, 0.46]]);
    const G = smooth([[-1.0, 0.5], [0.0, 0.5], [0.8, 0.54], [1.2, 0.58]]);
    P.paint.push(sweep(-1.0, 1.2, 24, (z) => { const w = W(z), k = K(z), c = C(z), g = G(z); return [[0, k], [w * 0.72, c], [w, g - 0.03], [w * 0.97, g], [w * 0.4, g + 0.03], [-w * 0.4, g + 0.03], [-w * 0.97, g], [-w, g - 0.03], [-w * 0.72, c]]; }));
    // white boot stripe along the chine, chrome gunwale rail
    const line = (fx, fy, z0, z1, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; p.push([fx(z), fy(z), z]); } return p; };
    P.paint2.push(...both(rod(line((z) => W(z) * 0.86 + 0.012, (z) => C(z) + (G(z) - C(z)) * 0.35, -0.98, 1.1), 0.022, 6)));
    P.chrome.push(...both(rod(line((z) => W(z) * 0.97, (z) => G(z) + 0.035, -0.95, 1.12), 0.016, 6)));
    // cockpit well, windscreen with a chrome frame
    P.dark.push(cockpitRim(0.36, 0.44, G(-0.15) + 0.03, -0.15, 0.03));
    for (const [x, ry, w] of [[0, 0, 0.46], [0.33, 0.7, 0.24], [-0.33, -0.7, 0.24]]) P.glass.push(at(rbox(w, 0.26, 0.015, 0.01), x, 0.68, x ? 0.46 : 0.52, -0.55, ry, 0));
    P.chrome.push(rod([[-0.42, 0.56, 0.38], [-0.4, 0.79, 0.49], [-0.2, 0.8, 0.56], [0.2, 0.8, 0.56], [0.4, 0.79, 0.49], [0.42, 0.56, 0.38]], 0.014));
    // portholes
    for (const z of [0.05, 0.35]) { P.chrome.push(...both(at(new THREE.TorusGeometry(0.05, 0.012, 6, 16), W(z) * 0.86 + 0.005, 0.37, z, 0, Math.PI / 2, -0.4))); P.glass.push(...both(at(new THREE.CircleGeometry(0.05, 14), W(z) * 0.86, 0.37, z, 0, Math.PI / 2, -0.4))); }
    // wake tower over the back with a little wing
    P.chrome.push(...both(rod([[0.48, 0.52, -0.3], [0.38, 1.22, -0.62], [0.2, 1.3, -0.66]], 0.028, 8)), tube(new V3(0.2, 1.3, -0.66), new V3(-0.2, 1.3, -0.66), 0.028));
    P.chrome.push(...both(tube(new V3(0.48, 0.52, -0.92), new V3(0.4, 1.2, -0.64), 0.024)));
    P.accent.push(at(wing(0.9, 0.24, 0.04), 0, 1.33, -0.66, 0.08));
    // outboard motor on the transom
    P.paint2.push(at(rbox(0.3, 0.34, 0.32, 0.08), 0, 0.68, -1.12)); P.accent.push(at(rbox(0.31, 0.05, 0.33, 0.02), 0, 0.7, -1.12));
    P.dark.push(at(rbox(0.12, 0.42, 0.14, 0.04), 0, 0.35, -1.16), at(rbox(0.05, 0.05, 0.3, 0.02), 0, 0.16, -1.2));
    for (let i = 0; i < 3; i++) P.chrome.push(at(rbox(0.035, 0.14, 0.012, 0.006), 0, 0.2, -1.36, 0, 0, i * Math.PI * 2 / 3));
    P.chrome.push(at(new THREE.CylinderGeometry(0.03, 0.02, 0.06, 10), 0, 0.2, -1.33, Math.PI / 2, 0, 0));
    const ex = new V3(0, 0.62, -1.3); P.dark.push(at(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), 0, 0.62, -1.28, Math.PI / 2, 0, 0));
    // spray fenders over the wheels
    for (const [z, r] of [[0.72, 0.36], [-0.66, 0.38]]) P.paint2.push(...both(at(new THREE.TorusGeometry(r, 0.045, 8, 14, Math.PI), 0.7, r - 0.06, z, 0, Math.PI / 2, 0, [1, 1, 1.25])));
    // bow cleat, nav lights, stern lights
    P.chrome.push(at(rbox(0.12, 0.03, 0.04, 0.01), 0, G(1.0) + 0.06, 1.0));
    P.head.push(at(new THREE.SphereGeometry(0.035, 10, 8), 0, G(1.12) + 0.05, 1.12));
    P.head.push(...both(at(rbox(0.18, 0.04, 0.03, 0.015), 0.22, 0.46, 0.98, 0, -0.9, 0)));
    P.tail.push(...both(at(rbox(0.14, 0.05, 0.03, 0.015), 0.36, 0.44, -1.005)));
    susp(P, 0.72, 0.62, 0.28, 0.4); susp(P, -0.66, 0.62, 0.31, 0.42);
    return { P, wheels: { fz: 0.72, rz: -0.66, fx: 0.7, rx: 0.7, fr: 0.28, rr: 0.31, fw: 0.24, rw: 0.29 }, seat: { z: -0.2, y: 0.42 }, wheel: { z: 0.24, y: 0.7, tilt: 1.0 }, exhausts: [ex, ex.clone()], num: { y: G(0.86) + 0.035, z: 0.86, rx: -1.5 } };
  },

  viper() { // Jungle Viper: long low snake — flat diamond head with fangs, cobra hood behind the driver, curling tail
    const P = newP();
    const hw = smooth([[-1.32, 0.03], [-1.12, 0.12], [-0.7, 0.3], [-0.3, 0.36], [0.2, 0.3], [0.62, 0.19], [0.86, 0.2], [1.04, 0.28], [1.2, 0.2], [1.3, 0.05]]);
    const hh = smooth([[-1.32, 0.02], [-1.05, 0.08], [-0.5, 0.14], [0.2, 0.13], [0.7, 0.08], [1.0, 0.1], [1.3, 0.03]]);
    const yc = smooth([[-1.32, 0.56], [-1.08, 0.38], [-0.62, 0.28], [0.5, 0.25], [1.3, 0.21]]);
    const xc = (z) => (z < -0.75 ? Math.sin((-0.75 - z) * 5.5) * 0.06 : 0);
    P.paint.push(loft(-1.32, 1.3, 34, 22, (z) => [hw(z), hh(z), yc(z), xc(z), z > 0.8 ? 2.8 : 2.2]));
    P.carbon.push(at(rbox(0.84, 0.04, 1.6, 0.02), 0, 0.11, -0.05));
    // diamond scales down the back
    for (let i = 0; i < 9; i++) { const z = -1.02 + i * 0.12; if (z > -0.46 && z < 0.2) continue; P.dark.push(at(new THREE.OctahedronGeometry(0.05, 0), xc(z), yc(z) + hh(z) - 0.008, z, 0, 0, 0, [1, 0.25, 1.3])); }
    for (let i = 0; i < 5; i++) { const z = 0.3 + i * 0.12; P.dark.push(at(new THREE.OctahedronGeometry(0.04, 0), 0, yc(z) + hh(z) - 0.008, z, 0, 0, 0, [1, 0.25, 1.3])); }
    // cobra hood fanned out behind the seat, with dark eye-spot markings
    const hood = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; hood.push([Math.cos(a) * 0.42 * (0.7 + 0.3 * Math.sin(a)), 0.06 + Math.sin(a) * 0.52 * (0.6 + 0.4 * Math.sin(a))]); }
    hood.push([-0.16, 0.0], [0.16, 0.0]);
    P.paint2.push(at(frontPlate(hood, 0.04), 0, 0.36, -0.5, -0.22, 0, 0, [1.15, 1.1, 1]));
    P.dark.push(at(frontPlate(hood.slice(0, 17).concat([[-0.42, 0.06]]), 0.02), 0, 0.36, -0.47, -0.22, 0, 0, [1.2, 1.15, 1]));
    P.dark.push(...both(at(new THREE.CircleGeometry(0.065, 14), 0.2, 0.8, -0.535, -0.22, Math.PI, 0)));
    P.accent.push(at(frontPlate([[0, 0.06], [0.05, 0.3], [0, 0.5], [-0.05, 0.3]], 0.01), 0, 0.36, -0.535, -0.22, 0, 0, [1, 1.1, 1]));
    // side pods hugging the body
    const pw = smooth([[-0.62, 0.03], [-0.5, 0.12], [0.2, 0.12], [0.45, 0.03]]), ph = smooth([[-0.62, 0.04], [-0.5, 0.1], [0.2, 0.1], [0.45, 0.03]]);
    P.paint2.push(...both(loft(-0.62, 0.45, 12, 14, (z) => [pw(z), ph(z), 0.24, 0.4, 2.6])));
    P.dark.push(...both(at(rbox(0.16, 0.1, 0.04, 0.03), 0.4, 0.24, 0.42)));
    // snake head: slit eyes, fangs, forked-tongue splitter
    P.head.push(...both(at(rbox(0.12, 0.025, 0.05, 0.01), 0.17, 0.3, 1.08, 0.2, -0.7, -0.15)));
    P.accent.push(...both(at(new THREE.SphereGeometry(0.04, 10, 8), 0.19, 0.3, 1.06, 0, 0, 0, [1.2, 0.9, 1])));
    P.chrome.push(...both(at(new THREE.ConeGeometry(0.022, 0.1, 8), 0.07, 0.14, 1.2, Math.PI - 0.2, 0, 0)));
    P.carbon.push(at(wing(1.3, 0.2, 0.035), 0, 0.1, 1.06, 0.04));
    P.tail.push(at(topPlate([[-0.03, 1.12], [0.03, 1.12], [0.03, 1.3], [0.08, 1.4], [0.05, 1.41], [0.0, 1.33], [-0.05, 1.41], [-0.08, 1.4], [-0.03, 1.3]], 0.012), 0, 0.14, 0)); // forked tongue
    P.carbon.push(...both(at(plate([[1.14, 0.08], [0.98, 0.08], [1.02, 0.24], [1.12, 0.22]], 0.02), 0.62, 0, 0)));
    // little wing riding the tail curl
    P.paint2.push(at(wing(1.0, 0.24, 0.04), 0, 0.74, -1.06, 0.2)); P.carbon.push(...both(at(rbox(0.03, 0.3, 0.06, 0.01), 0.12, 0.6, -1.02, 0.3)));
    P.carbon.push(...both(at(plate([[-0.88, 0.62], [-0.94, 0.86], [-1.2, 0.86], [-1.2, 0.68]], 0.02), 0.5, 0, 0)));
    P.carbon.push(at(rbox(0.16, 0.06, 0.24, 0.02), 0, 0.37, 0.52, 0.3)); // dash under the steering column
    susp(P, 0.74, 0.58, 0.25, 0.2); susp(P, -0.72, 0.6, 0.29, 0.3);
    const ex = pipe(P, 0.24, 0.3, -0.92, 0.045, 0.22, true, 0.15);
    P.tail.push(...both(at(rbox(0.1, 0.04, 0.03, 0.012), 0.16, 0.42, -1.04, 0, 0.3, 0)));
    P.glow.push(...both(at(rbox(0.02, 0.02, 0.8, 0.01), 0.53, 0.2, -0.1)));
    return { P, wheels: { fz: 0.74, rz: -0.72, fx: 0.66, rx: 0.68, fr: 0.25, rr: 0.29, fw: 0.2, rw: 0.27 }, seat: { z: -0.1, y: 0.3 }, wheel: { z: 0.32, y: 0.58, tilt: 0.98 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: yc(0.98) + hh(0.98) + 0.003, z: 0.98, rx: -1.5 } };
  },

  volt() { // Volt X: open tech frame — glowing battery packs, lightning-bolt fins and a spark-coil tower
    const P = newP();
    const W = smooth([[-0.95, 0.26], [-0.5, 0.3], [0.2, 0.3], [0.8, 0.18], [1.32, 0.05]]);
    const T = smooth([[-0.95, 0.36], [-0.4, 0.42], [-0.2, 0.36], [0.2, 0.37], [0.8, 0.3], [1.32, 0.16]]);
    P.paint.push(sweep(-0.95, 1.32, 22, (z) => wedgeSec(W(z), 0.14, T(z), 0.7, 0.45, 0.02)));
    P.carbon.push(at(rbox(1.04, 0.04, 2.0, 0.02), 0, 0.12, 0.05));
    // battery packs: dark boxes with rows of glowing cells under a chrome frame
    P.paint2.push(...both(at(rbox(0.2, 0.16, 0.8, 0.03), 0.46, 0.25, -0.15)));
    for (let i = 0; i < 6; i++) P.glow.push(...both(at(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), 0.46, 0.345, -0.47 + i * 0.13)));
    P.chrome.push(...both(rod([[0.36, 0.38, 0.28], [0.56, 0.38, 0.28], [0.56, 0.38, -0.58], [0.36, 0.38, -0.58]], 0.012)));
    P.chrome.push(...both(rod([[0.3, 0.3, 0.45], [0.46, 0.3, 0.26]], 0.015)), ...both(rod([[0.26, 0.3, -0.75], [0.46, 0.3, -0.56]], 0.015)));
    // lightning-bolt fins rising off the back
    const bolt = [[-0.38, 0.0], [-0.62, 0.36], [-0.54, 0.36], [-0.8, 0.7], [-0.7, 0.3], [-0.78, 0.3], [-0.6, 0.0]];
    for (const s of [1, -1]) P.accent.push(at(plate(bolt, 0.03), s * 0.3, 0.36, 0, 0, 0, -s * 0.12));
    // spark-coil tower behind the seat
    P.dark.push(at(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 12), 0, 0.62, -0.72));
    for (let i = 0; i < 5; i++) P.chrome.push(at(new THREE.TorusGeometry(0.09 - i * 0.008, 0.016, 6, 18), 0, 0.46 + i * 0.08, -0.72, Math.PI / 2, 0, 0));
    P.glow.push(at(new THREE.SphereGeometry(0.075, 16, 12), 0, 0.93, -0.72));
    // circuit lines on the deck
    P.glow.push(rod([[0.0, T(0.95) + 0.005, 0.95], [0.0, T(0.6) + 0.02, 0.6], [0.12, T(0.45) + 0.02, 0.45]], 0.01));
    P.glow.push(...both(rod([[0.1, T(0.85) + 0.004, 0.85], [0.16, T(0.62) + 0.01, 0.62]], 0.008)));
    // blade front wing, angular rear wing
    P.accent.push(at(wing(1.46, 0.26, 0.04), 0, 0.1, 1.14, 0.04)); P.paint2.push(at(wing(1.3, 0.14, 0.03), 0, 0.18, 1.06, -0.3));
    P.paint2.push(...both(at(plate([[1.3, 0.06], [0.98, 0.06], [1.04, 0.26], [1.2, 0.18]], 0.025), 0.74, 0, 0)));
    P.paint2.push(at(wing(1.3, 0.3, 0.05), 0, 0.98, -1.04, 0.15));
    P.accent.push(...both(at(plate([[-0.86, 0.86], [-0.9, 1.06], [-1.22, 1.08], [-1.24, 0.84]], 0.025), 0.66, 0, 0)));
    P.carbon.push(...both(at(rbox(0.03, 0.44, 0.06, 0.01), 0.2, 0.76, -0.98, 0.2)));
    // lamps and plasma emitters
    P.head.push(...both(at(rbox(0.14, 0.03, 0.04, 0.012), 0.12, 0.23, 1.14, 0, -0.3, 0)));
    P.tail.push(...both(at(rbox(0.04, 0.12, 0.03, 0.01), 0.22, 0.32, -0.955)));
    const ex = pipe(P, 0.14, 0.28, -0.98, 0.045, 0.16);
    P.glow.push(...both(at(new THREE.TorusGeometry(0.055, 0.012, 6, 16), 0.14, 0.28, -1.06)));
    susp(P, 0.8, 0.6, 0.25, 0.24); susp(P, -0.72, 0.62, 0.3, 0.26);
    return { P, wheels: { fz: 0.8, rz: -0.72, fx: 0.68, rx: 0.71, fr: 0.25, rr: 0.3, fw: 0.21, rw: 0.28 }, seat: { z: -0.12, y: 0.3 }, wheel: { z: 0.3, y: 0.58, tilt: 1.0 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: T(0.82) + 0.018, z: 0.82, rx: -1.36 } };
  },

  midnight() { // Midnight Racer: sleek dark coupe-kart — fastback deck, low wrap windscreen, LED light strips
    const P = newP();
    const hw = smooth([[-1.14, 0.5], [-0.74, 0.64], [-0.2, 0.55], [0.6, 0.6], [1.0, 0.5], [1.26, 0.28]]);
    const hh = smooth([[-1.14, 0.13], [-0.74, 0.2], [-0.2, 0.15], [0.45, 0.15], [0.95, 0.13], [1.26, 0.07]]);
    const yc = smooth([[-1.14, 0.32], [0.0, 0.3], [1.26, 0.27]]);
    P.paint.push(loft(-1.14, 1.26, 32, 26, (z) => [hw(z), hh(z), yc(z), 0, 3.4]));
    // fastback: a sloping deck from behind the driver's head down to a ducktail
    const fw = smooth([[-1.12, 0.38], [-0.7, 0.4], [-0.42, 0.3], [-0.34, 0.06]]), fh = smooth([[-1.12, 0.1], [-0.7, 0.2], [-0.45, 0.3], [-0.34, 0.06]]);
    const fy = smooth([[-1.12, 0.44], [-0.7, 0.5], [-0.45, 0.55]]);
    P.paint.push(loft(-1.12, -0.34, 14, 22, (z) => [fw(z), fh(z), fy(z), 0, 2.8]));
    P.glass.push(...both(at(rbox(0.02, 0.12, 0.34, 0.01), 0.3, 0.68, -0.68, -0.28, 0, -0.2))); // quarter windows
    P.paint2.push(at(wing(0.96, 0.18, 0.035), 0, 0.6, -1.1, -0.15));                             // ducktail lip
    P.paint2.push(rod([[0.0, 0.858, -0.5], [0.0, 0.72, -0.85], [0.0, 0.58, -1.08]], 0.02));     // spine stripe
    // low wraparound windscreen
    for (const [x, ry, w] of [[0, 0, 0.42], [0.3, 0.75, 0.22], [-0.3, -0.75, 0.22]]) P.glass.push(at(rbox(w, 0.17, 0.012, 0.008), x, 0.52, x ? 0.5 : 0.56, -0.75, ry, 0));
    P.chrome.push(rod([[-0.4, 0.45, 0.42], [-0.38, 0.6, 0.5], [-0.2, 0.61, 0.6], [0.2, 0.61, 0.6], [0.38, 0.6, 0.5], [0.4, 0.45, 0.42]], 0.01));
    P.dark.push(cockpitRim(0.34, 0.4, 0.45, -0.1, 0.03));
    // LED headlight strips and full-width tail bar
    P.head.push(...both(at(rbox(0.3, 0.02, 0.03, 0.008), 0.3, 0.33, 1.12, 0, -0.55, 0)));
    P.head.push(...both(at(rbox(0.1, 0.018, 0.03, 0.008), 0.48, 0.3, 0.96, 0, -1.1, 0.4)));
    P.dark.push(at(rbox(0.6, 0.08, 0.04, 0.03), 0, 0.24, 1.21));
    P.tail.push(at(rbox(1.0, 0.03, 0.03, 0.012), 0, 0.4, -1.13));
    // side vents, skirts, diffuser, quad exhausts
    for (let i = 0; i < 3; i++) P.chrome.push(...both(at(rbox(0.02, 0.012, 0.2, 0.004), hw(0.32) + 0.005, 0.28 + i * 0.035, 0.32, 0, 0, -0.15)));
    P.dark.push(...both(at(rbox(0.02, 0.12, 0.24, 0.01), hw(0.32) - 0.002, 0.315, 0.32)));
    P.carbon.push(...both(at(rbox(0.05, 0.06, 1.0, 0.02), 0.52, 0.16, 0.0)));
    for (const x of [0.1, 0.3, 0.46]) P.carbon.push(...both(at(plate([[-0.95, 0.16], [-1.2, 0.16], [-1.15, 0.28], [-0.95, 0.24]], 0.018), x, 0, 0)));
    const ex1 = pipe(P, 0.17, 0.24, -1.12, 0.035, 0.14), ex2 = pipe(P, 0.26, 0.24, -1.12, 0.035, 0.14);
    P.glow.push(...both(at(rbox(0.02, 0.02, 1.0, 0.01), 0.56, 0.135, 0.0)));
    P.accent.push(...both(rod([[0.6, 0.38, 0.95], [hw(0.2) + 0.004, 0.39, 0.2], [hw(-0.5) + 0.004, 0.42, -0.5]], 0.008)));
    return { P, wheels: { fz: 0.76, rz: -0.74, fx: 0.62, rx: 0.64, fr: 0.26, rr: 0.29, fw: 0.24, rw: 0.29 }, seat: { z: -0.14, y: 0.36 }, wheel: { z: 0.28, y: 0.64, tilt: 1.0 }, exhausts: [ex1, new V3(-ex1.x, ex1.y, ex1.z), ex2, new V3(-ex2.x, ex2.y, ex2.z)], num: { y: yc(0.85) + hh(0.85), z: 0.85, rx: -1.5 } };
  },

  solar() { // Solar Falcon: a bird of prey — hooked beak, swept solar-panel wings and fanned tail feathers
    const P = newP();
    const hw = smooth([[-0.98, 0.26], [-0.55, 0.35], [0.1, 0.32], [0.6, 0.2], [1.1, 0.1], [1.28, 0.04]]);
    const hh = smooth([[-0.98, 0.1], [-0.55, 0.16], [0.3, 0.13], [1.0, 0.08], [1.28, 0.03]]);
    const yc = smooth([[-0.98, 0.38], [0.0, 0.3], [1.28, 0.24]]);
    P.paint.push(loft(-0.98, 1.28, 28, 22, (z) => [hw(z), hh(z), yc(z), 0, 2.4]));
    P.carbon.push(at(rbox(0.9, 0.04, 2.0, 0.02), 0, 0.12, 0.05));
    // hooked beak
    P.accent.push(at(new THREE.ConeGeometry(0.05, 0.22, 12), 0, 0.22, 1.36, Math.PI / 2 + 0.35, 0, 0, [1, 1, 0.7]));
    // swept wings with solar cells, held on struts above the rear wheels
    const wingPts = [[0.22, -0.28], [0.98, -0.6], [0.98, -0.72], [0.86, -0.7], [0.82, -0.82], [0.7, -0.8], [0.64, -0.92], [0.52, -0.88], [0.44, -0.98], [0.22, -0.82]];
    for (const s of [1, -1]) {
      const wg = topPlate(s > 0 ? wingPts : wingPts.map(([x, z]) => [-x, z]), 0.03); P.paint2.push(at(wg, 0, 0.72, 0, 0, 0, s * 0.12));
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 0.36 + c * 0.17, z = -0.52 - r * 0.15 - c * 0.06; P.accent.push(at(rbox(0.14, 0.012, 0.12, 0.004), s * x, 0.72 * Math.cos(0.12) + x * Math.sin(0.12) + 0.006, z, 0, 0, s * 0.12)); }
      P.carbon.push(tube(new V3(s * 0.3, 0.38, -0.6), new V3(s * 0.5, 0.75, -0.66), 0.022), tube(new V3(s * 0.28, 0.38, -0.9), new V3(s * 0.5, 0.75, -0.8), 0.022));
    }
    // tail feathers fanned out behind
    const feather = [[-0.04, 0], [0.04, 0], [0.05, -0.32], [0, -0.38], [-0.05, -0.32]];
    for (let i = -2; i <= 2; i++) P.paint2.push(at(topPlate(feather, 0.02), i * 0.08, 0.5 - Math.abs(i) * 0.015, -0.96, -0.12, i * 0.22, 0));
    // crest fin behind the driver, eyes, lamps
    const cw = smooth([[-0.98, 0.12], [-0.75, 0.2], [-0.45, 0.16], [-0.34, 0.04]]), ch = smooth([[-0.98, 0.06], [-0.75, 0.16], [-0.45, 0.16], [-0.34, 0.03]]);
    P.paint.push(loft(-0.98, -0.34, 12, 16, (z) => [cw(z), ch(z), 0.46, 0, 2.2]));
    P.paint2.push(at(plate([[-0.42, 0.56], [-0.6, 0.86], [-0.68, 0.84], [-0.72, 0.56]], 0.025), 0, 0, 0));
    P.head.push(...both(at(new THREE.SphereGeometry(0.055, 14, 10), 0.13, 0.33, 0.98, 0, 0, 0, [1, 0.7, 1.4])));
    P.dark.push(...both(at(new THREE.SphereGeometry(0.03, 10, 8), 0.155, 0.335, 1.03)));
    P.accent.push(at(wing(1.4, 0.28, 0.04), 0, 0.1, 1.1, 0.05));
    P.paint2.push(...both(at(plate([[1.24, 0.06], [0.96, 0.06], [1.0, 0.18], [1.08, 0.26], [1.14, 0.18], [1.22, 0.24]], 0.025), 0.71, 0, 0)));
    P.tail.push(...both(at(rbox(0.14, 0.04, 0.03, 0.012), 0.16, 0.4, -0.99)));
    P.glow.push(...both(at(rbox(0.02, 0.025, 1.1, 0.01), 0.34, 0.2, 0.0)));
    const ex = pipe(P, 0.16, 0.3, -0.98, 0.045, 0.2);
    susp(P, 0.82, 0.6, 0.25, 0.24); susp(P, -0.72, 0.62, 0.29, 0.3);
    return { P, wheels: { fz: 0.82, rz: -0.72, fx: 0.68, rx: 0.7, fr: 0.25, rr: 0.29, fw: 0.2, rw: 0.28 }, seat: { z: -0.12, y: 0.3 }, wheel: { z: 0.3, y: 0.58, tilt: 1.0 }, exhausts: [ex, new V3(-ex.x, ex.y, ex.z)], num: { y: yc(0.82) + hh(0.82), z: 0.82, rx: -1.42 } };
  },

  champion() { // Apex Championship Edition: the flagship — sculpted wedge, gold trim everywhere, triple rear wing, shark fin
    const P = newP();
    const W = smooth([[-1.0, 0.36], [-0.6, 0.42], [0.0, 0.4], [0.5, 0.3], [1.0, 0.17], [1.36, 0.07]]);
    const T = smooth([[-1.0, 0.42], [-0.55, 0.5], [-0.32, 0.4], [0.0, 0.38], [0.4, 0.4], [0.9, 0.33], [1.36, 0.19]]);
    P.paint.push(sweep(-1.0, 1.36, 28, (z) => wedgeSec(W(z), 0.13, T(z), 0.8, 0.5, 0.025)));
    P.carbon.push(at(rbox(1.1, 0.04, 2.1, 0.02), 0, 0.11, 0.05));
    // gold pin-stripes along the shoulders and round the cockpit
    const line = (f, y, z0, z1, n = 14) => { const p = []; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; p.push([f(z), y(z), z]); } return p; };
    P.accent.push(...both(rod(line((z) => W(z) * 0.95 + 0.006, (z) => 0.13 + (T(z) - 0.13) * 0.78, -0.95, 1.2), 0.01)));
    P.accent.push(cockpitRim(0.3, 0.38, T(-0.12) + 0.01, -0.1, 0.02));
    // sculpted side pods with gold-lipped intakes
    const pw = smooth([[-0.6, 0.04], [-0.45, 0.16], [0.1, 0.17], [0.38, 0.1], [0.46, 0.03]]), ph = smooth([[-0.6, 0.05], [-0.45, 0.12], [0.1, 0.12], [0.38, 0.09], [0.46, 0.03]]);
    P.paint.push(...both(loft(-0.6, 0.46, 14, 16, (z) => [pw(z), ph(z), 0.24, 0.5, 2.8])));
    P.dark.push(...both(at(rbox(0.22, 0.15, 0.04, 0.03), 0.5, 0.25, 0.4)));
    P.accent.push(...both(at(new THREE.TorusGeometry(0.1, 0.012, 6, 20), 0.5, 0.25, 0.425, 0, 0, 0, [1.15, 0.8, 1])));
    // engine cover with a gold air-box ring and a shark fin
    const ew = smooth([[-1.0, 0.14], [-0.78, 0.26], [-0.5, 0.24], [-0.32, 0.08]]), eh = smooth([[-1.0, 0.08], [-0.78, 0.18], [-0.5, 0.2], [-0.32, 0.04]]);
    P.paint2.push(loft(-1.0, -0.32, 14, 18, (z) => [ew(z), eh(z), 0.48, 0, 2.2]));
    P.dark.push(at(rbox(0.15, 0.1, 0.06, 0.03), 0, 0.72, -0.44, 0.2)); P.accent.push(at(new THREE.TorusGeometry(0.08, 0.014, 6, 18), 0, 0.72, -0.41, 0, 0, 0, [1.1, 0.75, 1]));
    P.paint.push(at(plate([[-0.48, 0.7], [-0.68, 0.84], [-1.06, 0.9], [-1.04, 0.58]], 0.02), 0, 0, 0));
    // triple-element rear wing: white main plane, two gold flaps, big endplates trimmed in gold
    P.paint2.push(at(wing(1.38, 0.36, 0.06), 0, 0.92, -1.06, 0.1)); P.accent.push(at(wing(1.38, 0.2, 0.04), 0, 1.02, -1.2, 0.35), at(wing(1.38, 0.14, 0.03), 0, 1.1, -1.28, 0.62));
    P.paint.push(...both(at(plate([[-0.84, 0.74], [-0.84, 1.02], [-1.36, 1.2], [-1.38, 0.74]], 0.025), 0.7, 0, 0)));
    P.accent.push(...both(rod([[0.715, 0.74, -0.84], [0.715, 1.02, -0.84], [0.715, 1.2, -1.36]], 0.01)));
    P.carbon.push(...both(at(plate([[-0.74, 0.46], [-0.82, 0.46], [-1.02, 0.94], [-0.94, 0.94]], 0.03), 0.16, 0, 0)));
    // front wing: gold main plane, white flap, gold-edged endplates; carbon splitter
    P.accent.push(at(wing(1.52, 0.3, 0.05), 0, 0.1, 1.18, 0.04)); P.paint2.push(at(wing(1.4, 0.18, 0.035), 0, 0.18, 1.1, -0.3), at(wing(1.3, 0.12, 0.03), 0, 0.24, 1.04, -0.5));
    P.paint.push(...both(at(plate([[1.34, 0.07], [0.98, 0.07], [1.02, 0.28], [1.18, 0.32], [1.3, 0.2]], 0.025), 0.77, 0, 0)));
    P.accent.push(...both(at(rbox(0.012, 0.012, 0.36, 0.004), 0.785, 0.075, 1.16)));
    // angled LED eyes in dark pockets, gold-trimmed tail lights, quad chrome exhausts
    P.dark.push(...both(at(rbox(0.26, 0.07, 0.05, 0.02), 0.19, 0.245, 1.08, 0, -0.42, -0.14)));
    P.head.push(...both(at(rbox(0.22, 0.028, 0.05, 0.01), 0.19, 0.255, 1.095, 0, -0.42, -0.14)));
    P.tail.push(...both(at(rbox(0.2, 0.04, 0.03, 0.012), 0.24, 0.38, -1.0)));
    P.accent.push(...both(at(rbox(0.22, 0.008, 0.032, 0.003), 0.24, 0.405, -1.0)));
    const ex1 = pipe(P, 0.1, 0.36, -1.02, 0.04, 0.22), ex2 = pipe(P, 0.2, 0.33, -1.02, 0.04, 0.22);
    for (const x of [0.1, 0.2]) P.accent.push(...both(at(new THREE.TorusGeometry(0.044, 0.008, 6, 16), x, x === 0.1 ? 0.36 : 0.33, -1.13)));
    for (const x of [0.16, 0.32]) P.carbon.push(...both(at(plate([[-0.82, 0.12], [-1.1, 0.12], [-1.04, 0.26], [-0.82, 0.2]], 0.02), x, 0, 0)));
    P.glow.push(...both(at(rbox(0.02, 0.025, 1.0, 0.01), 0.42, 0.155, -0.1)));
    susp(P, 0.84, 0.62, 0.26, 0.28); susp(P, -0.74, 0.62, 0.31, 0.4);
    return { P, wheels: { fz: 0.84, rz: -0.74, fx: 0.7, rx: 0.71, fr: 0.26, rr: 0.31, fw: 0.22, rw: 0.31 }, seat: { z: -0.14, y: 0.31 }, wheel: { z: 0.3, y: 0.59, tilt: 0.98 }, exhausts: [ex1, new V3(-ex1.x, ex1.y, ex1.z), ex2, new V3(-ex2.x, ex2.y, ex2.z)], num: { y: T(0.9) + 0.02, z: 0.9, rx: -1.36 } };
  },
};

// ---------------------------------------------------------------- driver
const skinMats = new Map();
function driverMats(d) {
  if (skinMats.has(d.id)) return skinMats.get(d.id);
  const ft = TX.face({ skin: d.skin, eyes: d.eyes, brow: d.brow }); ft.wrapS = THREE.RepeatWrapping; ft.offset.x = 0.25;
  const m = {
    skin: new THREE.MeshStandardMaterial({ color: d.skin, roughness: 0.6 }),
    face: new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 }),
    suit: new THREE.MeshStandardMaterial({ color: d.suit, roughness: 0.55, metalness: 0.05 }),
    suit2: new THREE.MeshStandardMaterial({ color: d.suit2, roughness: 0.5 }),
    hair: new THREE.MeshStandardMaterial({ color: d.hairColor, roughness: 0.5, metalness: d.hair === "robot" ? 0.8 : 0.05 }),
    band: new THREE.MeshStandardMaterial({ color: d.band, roughness: 0.5 }),
    glove: new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.6 }),
    visor: new THREE.MeshPhysicalMaterial({ color: 0x101820, metalness: 0.6, roughness: 0.05, clearcoat: 1 }),
    accent: new THREE.MeshStandardMaterial({ color: d.accent, emissive: d.hair === "robot" || d.id === "phantom" ? d.accent : 0x000000, emissiveIntensity: 1.5, roughness: 0.4 }),
  };
  skinMats.set(d.id, m); return m;
}
const HEAD_R = 0.27;
function buildHead(d, m) {
  const head = new THREE.Group();
  const robot = d.hair === "robot";
  const skull = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 28, 20), robot ? new THREE.MeshStandardMaterial({ map: m.face.map, metalness: 0.7, roughness: 0.3 }) : m.face);
  skull.scale.set(1, 0.98, 0.96); head.add(skull);
  if (!robot && d.hair !== "hood") { const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), m.skin); nose.position.set(0, 0.0, HEAD_R * 0.95); nose.scale.set(1, 0.85, 0.8); head.add(nose); }
  if (!robot && d.hair !== "helmet" && d.hair !== "hood") for (const s of [1, -1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), m.skin); ear.position.set(s * HEAD_R * 0.98, -0.02, -0.02); ear.scale.set(0.5, 1, 0.8); head.add(ear); }
  const add = (g, mat, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (typeof s === "number") o.scale.setScalar(s); else o.scale.set(...s); o.castShadow = true; head.add(o); return o; };
  // hair cap: tilted backwards so it covers the back of the head but leaves the face (eyes, brows) clear
  const cap = (mat, sx = 1.05, cut = 0.55) => add(new THREE.SphereGeometry(HEAD_R, 26, 14, 0, Math.PI * 2, 0, Math.PI * Math.min(cut, 0.4)), mat, 0, 0.01, -0.01, -0.5, 0, 0, [sx, sx, sx]);
  switch (d.hair) {
    case "swept": { // Mr. Watford: neat swept-up blond hair with a side part
      cap(m.hair, 1.07, 0.5);
      for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; add(new THREE.ConeGeometry(0.08, 0.26, 8), m.hair, Math.sin(a) * 0.15, 0.25, 0.06 + Math.cos(a) * 0.04, -1.15, 0, -a * 0.5, [1.3, 1, 0.8]); }
      add(new THREE.SphereGeometry(0.15, 16, 12), m.hair, 0.05, 0.25, 0.1, 0.3, 0, -0.2, [1.55, 0.75, 1.05]); // front swoop (quiff)
      add(new THREE.SphereGeometry(HEAD_R, 20, 10, Math.PI * 1.05, Math.PI * 0.9, Math.PI * 0.3, Math.PI * 0.32), m.hair, 0, 0, -0.01, 0, 0, 0, [1.06, 1.06, 1.06]); // back
      break; }
    case "spiky":
      cap(m.hair, 1.06, 0.5);
      for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; add(new THREE.ConeGeometry(0.07, 0.26, 7), m.hair, Math.sin(a) * 0.15, 0.24, Math.cos(a) * 0.15 - 0.03, Math.cos(a) * -0.9, 0, Math.sin(a) * 0.9); }
      break;
    case "ponytail":
      cap(m.hair, 1.07, 0.56);
      add(new THREE.SphereGeometry(0.11, 12, 10), m.hair, 0, 0.12, -0.3, 0, 0, 0, [1, 1, 1.2]);
      add(new THREE.ConeGeometry(0.1, 0.42, 10), m.hair, 0, -0.08, -0.38, 2.6, 0, 0);
      break;
    case "bob":
      cap(m.hair, 1.08, 0.62);
      add(new THREE.SphereGeometry(HEAD_R, 22, 12, Math.PI * 0.95, Math.PI * 1.1, Math.PI * 0.25, Math.PI * 0.42), m.hair, 0, 0, -0.01, 0, 0, 0, [1.1, 1.1, 1.1]);
      break;
    case "curly":
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r2 = i % 2 ? 0.17 : 0.2; add(new THREE.SphereGeometry(0.085, 10, 8), m.hair, Math.sin(a) * r2, 0.18 + (i % 3) * 0.02, Math.cos(a) * r2 - 0.04); }
      cap(m.hair, 1.04, 0.45);
      break;
    case "mohawk":
      cap(m.hair, 1.03, 0.35);
      for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.05, 0.22, 6), m.hair, 0, 0.26, 0.15 - i * 0.07, -0.3 - i * 0.18, 0, 0, [1, 1, 2.2]);
      break;
    case "robot":
      add(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), m.hair, 0, 0.32, 0);
      add(new THREE.SphereGeometry(0.035, 10, 8), m.accent, 0, 0.41, 0);
      for (const s of [1, -1]) add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), m.hair, s * HEAD_R, 0, 0, 0, 0, Math.PI / 2);
      break;
    case "hood":
      add(new THREE.SphereGeometry(HEAD_R * 1.14, 24, 16, Math.PI * 0.2, Math.PI * 1.6), m.hair, 0, 0.02, -0.02, 0, Math.PI * 0.5 + Math.PI, 0);
      break;
  }
if (d.hair === "helmet") { // open-face racing helmet: shell around the back and top, tinted visor flipped up, face visible
  const shell = new THREE.MeshPhysicalMaterial({ color: d.hairColor, roughness: 0.25, clearcoat: 1, metalness: 0.2 });
  add(new THREE.SphereGeometry(HEAD_R * 1.13, 30, 20, Math.PI * 0.5 + Math.PI * 0.36, Math.PI * 2 - Math.PI * 0.72, 0, Math.PI * 0.8), shell, 0, 0.01, -0.01);
  add(new THREE.SphereGeometry(HEAD_R * 1.13, 30, 10, Math.PI * 0.12, Math.PI * 0.76, 0, Math.PI * 0.2), shell, 0, 0.01, -0.01); // brow of the helmet
  add(new THREE.SphereGeometry(HEAD_R * 1.16, 24, 8, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.12, Math.PI * 0.14), m.visor, 0, 0.01, 0.0);
  add(new THREE.TorusGeometry(HEAD_R * 1.14, 0.022, 6, 32, Math.PI * 0.7), m.suit2, 0, 0.02, -0.01, 0, Math.PI / 2, 0);
  for (const s of [1, -1]) add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), m.suit2, s * HEAD_R * 1.12, 0, 0, 0, 0, Math.PI / 2);
  } else if (d.headband) {
    add(new THREE.TorusGeometry(0.235, 0.028, 6, 32), m.band, 0, 0.165, -0.02, Math.PI / 2 + 0.25, 0, 0, [1.05, 1.08, 1]);
  }
  if (d.goggles) { // racing goggles pushed up on the hair
    add(new THREE.TorusGeometry(0.26, 0.016, 6, 32, Math.PI), m.band, 0, 0.2, -0.02, Math.PI / 2 + 0.55, 0, Math.PI, [1, 1.1, 1]);
    for (const s of [1, -1]) { add(new THREE.TorusGeometry(0.065, 0.02, 8, 18), m.glove, s * 0.085, 0.255, 0.16, -0.95, 0, 0); add(new THREE.CircleGeometry(0.058, 18), m.visor, s * 0.085, 0.262, 0.166, -0.95, 0, 0); }
  }
  if (d.id === "crest") add(new THREE.CylinderGeometry(0.23, 0.26, 0.1, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 0, 0.27, -0.02); // captain cap
  head.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return head;
}

export function buildDriver(d) {
  const m = driverMats(d);
  const g = new THREE.Group();
  // torso: rounded capsule, a bit wider at the shoulders
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.22, 6, 16), m.suit); torso.scale.set(1.12, 1, 0.85); torso.position.y = 0.3; torso.castShadow = true; g.add(torso);
  const stripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.205, 0.22, 4, 16, ), m.suit2); stripe.scale.set(0.3, 1.01, 0.88); stripe.position.y = 0.3; g.add(stripe);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 18), m.accent); collar.rotation.x = Math.PI / 2; collar.position.y = 0.55; g.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10), m.skin); neck.position.y = 0.58; g.add(neck);
  const head = buildHead(d, m); head.position.y = 0.84; g.add(head);
  // arms: upper arm + forearm + glove; positioned every frame by poseArms()
  const arms = [];
  for (const s of [1, -1]) {
    const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 1, 4, 10), m.suit), lo = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 1, 4, 10), m.suit);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), m.glove);
    for (const o of [up, lo, hand]) { o.castShadow = true; g.add(o); }
    arms.push({ s, up, lo, hand });
  }
  g.userData = { head, arms, torso };
  return g;
}

const tmpA = new V3(), tmpB = new V3(), tmpC = new V3(), Yup = new V3(0, 1, 0);
function limb(mesh, a, b, r) { // stretch a unit capsule between two points
  tmpC.subVectors(b, a); const L = tmpC.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(Yup, tmpC.multiplyScalar(1 / (L || 1)));
  mesh.scale.set(1, Math.max(0.05, (L - r * 2)) / 1.0, 1);
}

// ---------------------------------------------------------------- whole kart
export function buildKart(o) {
  const { driver, body = "classic", paint, number = 1, quality = 1 } = o;
  const spec = BODIES[body] ? BODIES[body]() : BODIES.classic();
  const style = spec.style || (body === "speedster" ? "arrow" : body === "heavy" ? "twin" : "center"); // a body can choose its own stripe pattern
  const m = mats(paint || driver.paint, style, o.finish);
  const root = new THREE.Group(), chassis = new THREE.Group(); root.add(chassis);
  for (const k of Object.keys(spec.P)) {
    if (!spec.P[k].length) continue;
    const mesh = new THREE.Mesh(merge(spec.P[k]), m[k]); mesh.castShadow = k !== "glow"; mesh.receiveShadow = true; chassis.add(mesh);
  }
  // seat, steering column + wheel
  const seat = new THREE.Mesh(merge([at(rbox(0.46, 0.08, 0.42, 0.04), 0, spec.seat.y, spec.seat.z), at(rbox(0.46, 0.5, 0.08, 0.04), 0, spec.seat.y + 0.24, spec.seat.z - 0.22, -0.25)]), m.dark); seat.castShadow = true; chassis.add(seat);
  const W = spec.wheel;
  const col = new THREE.Mesh(tube(new V3(0, W.y - 0.18, W.z + 0.35), new V3(0, W.y, W.z), 0.025), m.chrome); chassis.add(col);
  const sw = new THREE.Group(); sw.position.set(0, W.y, W.z); sw.rotation.x = -W.tilt + Math.PI / 2; chassis.add(sw);
  const swm = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 24), m.dark); sw.add(swm);
  const swc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), m.accent); swc.rotation.x = Math.PI / 2; sw.add(swc);
  for (const a of [0, 2.1, -2.1]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.015), m.chrome); sp.position.set(Math.sin(a) * 0.08, Math.cos(a) * 0.08, 0); sp.rotation.z = -a; sw.add(sp); }
  // number decal on the nose
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshStandardMaterial({ map: TX.numberDecal(number, "#fff", "#111"), transparent: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2 })); num.material.userData.own = true;
  num.position.set(0, spec.num.y + 0.008, spec.num.z); num.rotation.x = spec.num.rx; chassis.add(num);
  // driver
  const drv = buildDriver(driver); drv.position.set(0, spec.seat.y + 0.02, spec.seat.z + 0.02); drv.rotation.x = -0.12; chassis.add(drv);
  // wheels
  const wh = spec.wheels, wheels = [];
  for (const [x, z, r, w, front] of [[wh.fx, wh.fz, wh.fr, wh.fw, 1], [-wh.fx, wh.fz, wh.fr, wh.fw, 1], [wh.rx, wh.rz, wh.rr, wh.rw, 0], [-wh.rx, wh.rz, wh.rr, wh.rw, 0]]) {
    const p = makeWheel(r, w, m, Math.sign(x), spec.knobby); p.position.set(x, r, z); p.userData.front = !!front; p.userData.r = r; root.add(p); wheels.push(p);
  }
  // shadow blob under the kart (soft contact shadow, works even with shadows off)
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.9), contactMat()); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; blob.renderOrder = -1; root.add(blob);
  root.userData = { chassis, wheels, sw, driver: drv, exhausts: spec.exhausts, spec, rearZ: wh.rz, rearX: wh.rx, mats: m, victory: 0, blob };
  root.traverse((o) => { if (o.isMesh && o !== blob) o.castShadow = o.castShadow !== false; });
  return root;
}
let _contact = null;
function contactMat() {
  if (_contact) return _contact;
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.62)"); g.addColorStop(0.55, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return (_contact = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
}

// Animate a kart model from the physics state. `v` = kart.vis, extra = { braking, time, victory (0..1) }
export function poseKart(model, v, extra, dt) {
  const u = model.userData, ch = u.chassis;
  ch.position.y = v.bounce + v.hop * 0.0;
  ch.rotation.z = v.lean * (extra.reduced ? 0.4 : 1);
  ch.rotation.x = clamp(-(extra.accel || 0) * 0.004, -0.04, 0.04);
  for (const w of u.wheels) {
    w.userData.spin.rotation.x = v.spin * (0.28 / w.userData.r);
    if (w.userData.front) w.rotation.y = -v.steer * 0.7;
  }
  u.sw.children[0].parent.rotation.z = v.steer * 1.6;
  // tail lights brighter when braking
  u.mats.tail.emissiveIntensity = extra.braking ? 6 : 2.2;
  // driver: lean into turns, look toward where we're going, arms on the wheel (or waving after a win)
  const drv = u.driver, dd = drv.userData;
  drv.rotation.z = v.lean * 1.8 + v.slide * 0.25;
  const vic = u.victory = extra.victory != null ? extra.victory : u.victory;
  dd.head.rotation.y = -v.steer * 0.5 - v.slide * 0.6 + (vic > 0 ? Math.sin(extra.time * 2) * 0.4 * vic : 0);
  dd.head.rotation.z = v.lean * 1.2;
  dd.head.position.y = 0.84 + Math.sin(extra.time * 2.2) * 0.008 + (vic > 0 ? Math.abs(Math.sin(extra.time * 5)) * 0.03 * vic : 0);
  poseArms(model, v.steer, vic, extra.time);
}
const sh = new V3(), hand = new V3(), elbow = new V3();
function poseArms(model, steer, vic, t) {
  const u = model.userData, d = u.driver, sw = u.sw, dd = d.userData;
  // steering wheel centre in driver space
  sw.updateMatrix(); d.updateMatrix();
  const inv = new THREE.Matrix4().copy(d.matrix).invert();
  for (const a of dd.arms) {
    sh.set(a.s * 0.24, 0.48, 0.02);
    if (vic > 0.01) { // arms up, waving
      hand.set(a.s * (0.38 + Math.sin(t * 6 + a.s) * 0.06), 0.95 + Math.sin(t * 6 + a.s) * 0.05, 0.08);
      elbow.set(a.s * 0.34, 0.7, 0.04);
      const h2 = new V3(), e2 = new V3();
      // blend from wheel pose to victory pose
      wheelHand(a.s, steer, sw, inv, h2); e2.copy(sh).lerp(h2, 0.5); e2.x += a.s * 0.12; e2.y -= 0.12;
      hand.lerp(h2, 1 - vic); elbow.lerp(e2, 1 - vic);
    } else {
      wheelHand(a.s, steer, sw, inv, hand);
      elbow.copy(sh).lerp(hand, 0.5); elbow.x += a.s * 0.13; elbow.y -= 0.1;
    }
    limb(a.up, sh, elbow, 0.06); limb(a.lo, elbow, hand, 0.055); a.hand.position.copy(hand);
  }
}
function wheelHand(s, steer, sw, inv, out) {
  const ang = s * 1.15 + steer * 1.6; // hands at "10 and 2", turning with the wheel
  out.set(Math.sin(ang) * 0.16, Math.cos(ang) * 0.16, 0).applyMatrix4(sw.matrix).applyMatrix4(inv);
  return out;
}

// Portrait: render a driver's head to a small image (used in the HUD standings and menus)
export function portrait(renderer, d, size = 96) {
  const scene = new THREE.Scene();
  const g = buildDriver(d); g.userData.arms.forEach((a) => { a.up.visible = a.lo.visible = a.hand.visible = false; }); scene.add(g);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2.2)); const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(1, 2, 3); scene.add(k);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 10); cam.position.set(0.25, 0.95, 1.55); cam.lookAt(0, 0.78, 0);
  const rt = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const prev = renderer.getRenderTarget(), prevTM = renderer.toneMapping;
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px);
  renderer.setRenderTarget(prev); renderer.toneMapping = prevTM; rt.dispose();
  const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"), img = x.createImageData(size, size);
  for (let y = 0; y < size; y++) img.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
  x.putImageData(img, 0, 0);
  scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  return c.toDataURL();
}

// Free the GPU memory of one kart (its own pieces only; shared wheels and paint materials are kept for reuse)
export function disposeKart(model) {
  model.traverse((o) => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    if (o.material && o.material.userData && o.material.userData.own) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}
