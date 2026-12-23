// Roblux — Aurora Junction, the central hub. A sunny plaza with a floating crystal fountain, the Arrival
// Terrace (spawn), the Portal Gardens, the Wardrobe Pavilion, the Trophy Gallery, the Home District gate
// and the Observation Lookout, ringed by towers, cliffs, waterfalls and floating islands.
// Also hosts the welcome tour (tutorial), 8 hidden Lumen Shards and a guide NPC.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { portalEntries } from "../game/worlds.js";
import { Avatar } from "../avatar/avatar.js";
import { NPC } from "../engine/npc.js";
import { ECONOMY } from "../config.js";
import { fmtTime } from "../ui/ui.js";
import { buildWonderworksGate } from "./wonderworks-gate.js";
import { buildRescuePost } from "./rescue-post.js";
import { buildErrands } from "../hub/hub-errands.js";
import { ACHIEVEMENTS } from "../game/state.js";

const V = THREE.Vector3;
const PORTAL_R = 21; // portals sit on an arc north of the plaza

// ---------- terrain ----------
function hash(x, z) { return Math.sin(x * 12.9898 + z * 78.233) * 43758.5453 % 1; }
function noise(x, z) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi; const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
export function groundHeight(x, z) {
  const r = Math.hypot(x, z);
  let h = 0;
  if (r > 40) h += Math.pow((r - 40) / 22, 2) * 4.5;          // gentle hills toward the rim
  h += (noise(x * 0.08, z * 0.08) - 0.5) * 0.8 * Math.min(1, Math.max(0, (r - 30) / 12));
  if (r > 66) h += (r - 66) * 1.6;                              // steep cliffs at the edge (blocked by the rim wall)
  return h;
}

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, scatter = new K.Scatter(root, { shadows: ctx.quality.shadows });
  const Q = ctx.quality, F = Q.foliage;
  const anims = []; // per-frame callbacks
  const add = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; root.add(m); return m; };
  const mesh = (geo, material, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, typeof material === "string" ? K.mat(material) : material); m.position.set(x, y, z); m.rotation.y = ry; return add(m); };
  const boxC = (x, y, z, w, h, d, ry = 0, o = {}) => phys.box(new V(x, y, z), new V(w / 2, h / 2, d / 2), Object.assign({ quat: new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry) }, o));
  const cylC = (x, y, z, r, h, o = {}) => {
    // tree trunks also get an invisible canopy blocker that only the camera sees (so it never sits inside leaves)
    if (r >= 0.3 && r <= 0.5 && h >= 3) phys.cyl(new V(x, y + 2.3, z), 1.9, 3.2, { cameraOnly: true });
    return phys.cyl(new V(x, y, z), r, h, o);
  };

  phys.setGround(groundHeight, (x, z) => (Math.hypot(x, z) < 24 ? "stone" : "grass"));

  // ---------- ground ----------
  {
    const size = 170, seg = Q.foliage < 0.6 ? 90 : 140, g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = groundHeight(x, z); p.setY(i, h - 0.01); uv.setXY(i, x / 5, z / 5); const r = Math.hypot(x, z); c.setHSL(0.24 - Math.min(0.04, h * 0.004), 0.28, 0.78 - Math.min(0.12, Math.max(0, r - 60) * 0.01)); if (r > 66) c.lerp(new THREE.Color(0x8e8a96), Math.min(1, (r - 66) / 6)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const gm = K.mat("grass").clone(); gm.vertexColors = true; const m = new THREE.Mesh(g, gm); m.receiveShadow = true; root.add(m);
  }
  // rim wall (invisible) keeps players inside the walkable area
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; boxC(Math.cos(a) * 63, 4, Math.sin(a) * 63, 2, 30, 10.5, -a + Math.PI / 2).noCamera = true; }

  // ---------- central plaza ----------
  {
    const disc = new THREE.CircleGeometry(24, 72); disc.rotateX(-Math.PI / 2); const uv = disc.attributes.uv, p = disc.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4);
    const plaza = mesh(disc, "flag", 0, 0.015, 0); plaza.castShadow = false;
    // decorative inlaid rings (warm stone + gold line)
    for (const [r0, r1, m] of [[9.2, 10.2, "flagWarm"], [19.5, 20.5, "flagWarm"], [23.6, 24.4, "ashlar"]]) { const ring = new THREE.RingGeometry(r0, r1, 72); ring.rotateX(-Math.PI / 2); const u = ring.attributes.uv, pp = ring.attributes.position; for (let i = 0; i < pp.count; i++) u.setXY(i, pp.getX(i) / 2, pp.getZ(i) / 2); const rm = mesh(ring, m, 0, 0.03, 0); rm.castShadow = false; }
    const gl = new THREE.RingGeometry(10.24, 10.34, 96); gl.rotateX(-Math.PI / 2); mesh(gl, "gold", 0, 0.035, 0).castShadow = false;
    // radiating cobble paths toward each district
    const pathTo = (ang, len, w = 4.2) => { const g = new THREE.PlaneGeometry(w, len, 1, 8); g.rotateX(-Math.PI / 2); g.translate(0, 0, -len / 2); const pp = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < pp.count; i++) u.setXY(i, pp.getX(i) / 2.5, pp.getZ(i) / 2.5); g.rotateY(ang); for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); pp.setY(i, groundHeight(x, z) + 0.04); } const m = mesh(g, "cobble"); m.castShadow = false; };
    pathTo(-Math.PI * 0.5, 44); pathTo(Math.PI * 0.5, 44); pathTo(Math.PI * 0.25, 46, 3.6); pathTo(-Math.PI * 0.25, 46, 3.6); pathTo(Math.PI * 0.75, 40, 3.6);
  }

  // ---------- raised garden lawns breaking up the plaza ----------
  for (const k of [0.12, 0.38, 0.62, 0.88, -0.12, -0.88]) {
    const a = k * Math.PI, R = 15.6, x = Math.cos(a) * R, z = Math.sin(a) * R, ry = -a + Math.PI / 2;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    const curb = new THREE.Mesh(K.roundBox(6.2, 0.5, 2.8, 0.22, 2, 1.5), K.mat("ashlar")); curb.position.y = 0.25; curb.castShadow = curb.receiveShadow = true; g.add(curb);
    const lawn = new THREE.Mesh(K.roundBox(5.7, 0.12, 2.3, 0.1, 1, 1.5), K.mat("grass")); lawn.position.y = 0.5; lawn.receiveShadow = true; g.add(lawn);
    boxC(x, 0.25, z, 6.2, 0.5, 2.8, ry);
    const wp = (lx, lz) => new V(lx, 0, lz).applyAxisAngle(new V(0, 1, 0), ry).add(g.position);
    const tp = wp(0, 0); scatter.add(k > 0 && k < 0.5 ? "tree-lime4" : "tree-blossom1", () => K.treeParts(k > 0 && k < 0.5 ? "lime" : "blossom", k > 0 && k < 0.5 ? 4 : 1), tp.x, 0.56, tp.z, a, 0.62); cylC(tp.x, 0.5, tp.z, 0.35, 3);
    for (const s of [-1, 1]) { const bp = wp(s * 2.1, 0); scatter.add("topiary", () => [{ geo: K.paintGeo(K.place(K.blob(0.5, 2, 0.05, 31, 1.0), 0, 0.62, 0), 0x6fbe4a, 0x2f6a2a, 0.2, 1.1), mat: K.mat("foliageStill") }, { geo: K.lathe([[0.001, 0], [0.3, 0], [0.26, 0.16], [0.001, 0.16]], 12), mat: K.mat("ashlarGrey") }], bp.x, 0.56, bp.z, 0, 1); }
    for (let f = 0; f < 4; f++) { const fp = wp(-1.2 + f * 0.8 + (f > 1 ? 0.8 : 0), (f % 2 ? 0.7 : -0.7)); const fc = [0xff6fa8, 0xffd25a, 0xa27dff, 0xffffff][(f + Math.round(k * 10)) & 3]; scatter.add("flw" + fc, () => K.flowerParts(fc, 5 + (f % 3)), fp.x, 0.56, fp.z, f, 1.2); }
  }
  // ---------- fountain + crystal landmark ----------
  let crystal, crystalLight, waterMat, jets = [];
  {
    const basin = K.lathe([[0.001, 0], [6.2, 0], [6.4, 0.15], [6.4, 0.85], [6.0, 0.95], [5.7, 0.9], [5.6, 0.3], [0.001, 0.3]], 64);
    mesh(basin, "marble"); cylC(0, 0, 0, 6.35, 0.95, { surface: "stone" });
    const rim = new THREE.TorusGeometry(6.15, 0.2, 10, 64); rim.rotateX(Math.PI / 2); mesh(rim, "ashlar", 0, 0.95, 0);
    waterMat = K.mat("water"); const w = new THREE.Mesh(new THREE.CircleGeometry(5.7, 48).rotateX(-Math.PI / 2), waterMat); w.position.y = 0.72; root.add(w);
    // middle tier
    const tier = K.lathe([[0.001, 0], [1.4, 0], [1.1, 1.6], [2.9, 2.1], [3.0, 2.45], [2.75, 2.5], [0.9, 2.2], [0.001, 2.3]], 48); mesh(tier, "marble", 0, 0.3, 0); cylC(0, 0, 0, 1.4, 2.8);
    const w2 = new THREE.Mesh(new THREE.CircleGeometry(2.7, 36).rotateX(-Math.PI / 2), waterMat); w2.position.y = 2.72; root.add(w2);
    // gold-banded pedestal holding the crystal
    const ped = K.lathe([[0.001, 0], [0.9, 0], [0.6, 0.5], [0.55, 1.4], [0.95, 1.7], [0.001, 1.75]], 24); mesh(ped, "ashlarGrey", 0, 2.5, 0);
    for (const y of [2.75, 3.9]) { const t = new THREE.TorusGeometry(y > 3 ? 0.62 : 0.78, 0.06, 6, 24); t.rotateX(Math.PI / 2); mesh(t, "gold", 0, y, 0); }
    // crystal petals cradle
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const petal = K.place(new THREE.OctahedronGeometry(0.5, 0).scale(0.4, 1.4, 0.2), Math.cos(a) * 0.9, 4.7, Math.sin(a) * 0.9, -a, 1, 0, 0); petal.rotateZ(0); const pm = mesh(petal, "crystal"); pm.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); pm.position.set(Math.cos(a) * 0.7, 4.6, Math.sin(a) * 0.7); }
    crystal = K.crystalCluster(1.25, 7); crystal.position.set(0, 4.2, 0); root.add(crystal); cylC(0, 2.8, 0, 1.0, 6);
    crystalLight = new THREE.PointLight(0x8fb4ff, 18, 16, 2); crystalLight.position.set(0, 6.5, 0); root.add(crystalLight);
    // water jets: arcs from the upper tier into the basin
    const jm = new THREE.MeshStandardMaterial({ color: 0xe6fbff, emissive: 0x6ad0f0, emissiveIntensity: 0.5, transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; const curve = new THREE.QuadraticBezierCurve3(new V(Math.cos(a) * 2.5, 2.6, Math.sin(a) * 2.5), new V(Math.cos(a) * 4.4, 4.0, Math.sin(a) * 4.4), new V(Math.cos(a) * 5.2, 0.75, Math.sin(a) * 5.2)); const tg = new THREE.TubeGeometry(curve, 16, 0.07, 6); const jt = new THREE.Mesh(tg, jm); root.add(jt); jets.push(curve); }
    // flower ring planters around the fountain (4 arcs, gaps toward paths)
    for (let q = 0; q < 4; q++) {
      const a0 = q * Math.PI / 2 + 0.28, a1 = (q + 1) * Math.PI / 2 - 0.28, R = 8.2;
      const ring = new THREE.RingGeometry(R - 0.8, R + 0.8, 18, 1, a0, a1 - a0);
      const curb = K.lathe([[R - 0.9, 0], [R + 0.9, 0], [R + 0.9, 0.55], [R + 0.7, 0.62], [R - 0.7, 0.62], [R - 0.9, 0.55], [R - 0.9, 0]], 6);
      void ring; void curb;
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const aa = a0 + (a1 - a0) * (s + 0.5) / steps, len = (a1 - a0) / steps * R + 0.05;
        const box = mesh(K.roundBox(1.8, 0.6, len, 0.1, 2, 1.5), "ashlar", Math.cos(aa) * R, 0.3, Math.sin(aa) * R, -aa); box.castShadow = true;
        const soil = mesh(K.roundBox(1.4, 0.1, len - 0.1, 0.04, 1, 1), "soil", Math.cos(aa) * R, 0.62, Math.sin(aa) * R, -aa); soil.castShadow = false;
        boxC(Math.cos(aa) * R, 0.3, Math.sin(aa) * R, 1.8, 0.6, len, -aa);
        for (let f = 0; f < 2; f++) { const ff = aa + (f - 0.5) * (a1 - a0) / steps * 0.5; const fc = [0xff6fa8, 0xffd25a, 0xa27dff, 0xff8a5a][(q + s + f) % 4]; scatter.add("flw" + fc, () => K.flowerParts(fc, 5 + (f + s) % 3), Math.cos(ff) * R, 0.66, Math.sin(ff) * R, ff * 3, 1.3); }
        if (s % 2 === 0) scatter.add("bush-g", () => K.bushParts(0x5fae46, 3), Math.cos(aa) * R, 0.62, Math.sin(aa) * R, aa, 0.7);
      }
    }
  }

  // ---------- Arrival Terrace (south, raised) ----------
  const terraceY = 2.4, TZ = 31; let lookTop = 2.7, homeDoor = null, trophyRefresh = null, unsubTrophies = null; const trophyMats = [];
  {
    const deck = mesh(K.roundBox(16, terraceY, 10, 0.2, 2, 2), "ashlar", 0, terraceY / 2, TZ + 2); boxC(0, terraceY / 2, TZ + 2, 16, terraceY, 10);
    const top = mesh(K.roundBox(15.4, 0.12, 9.4, 0.05, 1, 3.2), "flagWarm", 0, terraceY + 0.04, TZ + 2); top.castShadow = false;
    // grand stairs down to the plaza (8 steps of 0.3 m)
    const n = 8, sh = terraceY / n;
    for (let i = 0; i < n; i++) { const y = sh * (i + 0.5), z = TZ - 3 - (n - 1 - i) * 0.55 - 0.275; mesh(K.roundBox(8, sh, 0.62, 0.05, 1, 2), "ashlarGrey", 0, y, z); boxC(0, y, z, 8, sh, 0.6); }
    // side stair walls with balustrades
    for (const s of [-1, 1]) { mesh(K.roundBox(0.8, terraceY + 0.2, 5, 0.1, 2, 1.5), "ashlar", s * 4.4, (terraceY + 0.2) / 2, TZ - 5.3); boxC(s * 4.4, (terraceY + 0.2) / 2, TZ - 5.3, 0.8, terraceY + 0.2, 5); }
    K.balustrade(scatter, root, -8, TZ - 3, -4.8, TZ - 3, terraceY); K.balustrade(scatter, root, 4.8, TZ - 3, 8, TZ - 3, terraceY);
    K.balustrade(scatter, root, -8, TZ - 3, -8, TZ + 7, terraceY); K.balustrade(scatter, root, 8, TZ - 3, 8, TZ + 7, terraceY);
    boxC(-8, terraceY + 0.6, TZ + 2, 0.4, 1.2, 10); boxC(8, terraceY + 0.6, TZ + 2, 0.4, 1.2, 10); boxC(-6.4, terraceY + 0.6, TZ - 3, 3.2, 1.2, 0.4); boxC(6.4, terraceY + 0.6, TZ - 3, 3.2, 1.2, 0.4);
    // the Arrival Arch
    const arch = K.archFrame(5.2, 6.8, 1.2, { gem: 0xffb04a, stone: "ashlar", thick: 0.9 }); arch.position.set(0, terraceY, TZ + 4); root.add(arch);
    for (const s of [-1, 1]) boxC(s * (2.6 + 0.45), terraceY + 2.2, TZ + 4, 0.9, 4.4, 1.2);
    const archGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); archGlow.position.set(0, terraceY + 2.2, TZ + 4); root.add(archGlow);
    // back wall + planters on the terrace
    mesh(K.roundBox(16, 1.2, 0.8, 0.1, 2, 1.5), "ashlar", 0, terraceY + 0.6, TZ + 7); boxC(0, terraceY + 0.6, TZ + 7, 16, 1.2, 0.8);
    for (const s of [-1, 1]) { scatter.add("tree-blossom1", () => K.treeParts("blossom", 1), s * 6, terraceY, TZ + 5, s, 0.85); cylC(s * 6, terraceY, TZ + 5, 0.4, 4); const b1 = K.bannerMesh(1.1, 2.6, "#b8323f", "#f3c45a"); b1.position.set(s * 3.6, terraceY + 6.6, TZ + 4.1); root.add(b1); }
    for (const s of [-1, 1]) { scatter.add("lamp", K.lampParts, s * 4.4, terraceY + 0.2, TZ - 2.8); }
  }
  const spawnArrival = { pos: new V(0, terraceY + 0.1, TZ + 2.5), yaw: Math.PI };

  // ---------- Portal Gardens (north arc) ----------
  const portals = [];
  {
    const platY = 0.9;
    // raised crescent platform with two steps
    const plat = K.lathe([[PORTAL_R - 5, 0], [PORTAL_R + 5, 0], [PORTAL_R + 5, platY], [PORTAL_R - 5, platY]], 64);
    void plat;
    const arcA0 = -Math.PI * 0.88, arcA1 = -Math.PI * 0.12;
    const ringGeo = (r0, r1, y0, y1) => { const g = new THREE.RingGeometry(r0, r1, 48, 1, arcA0, arcA1 - arcA0); g.rotateX(Math.PI / 2); g.scale(1, -1, 1); g.translate(0, y1, 0); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 3, p.getZ(i) / 3); return g; };
    // top surface (flagstone) + front faces drawn as a cylinder band
    const topG = ringGeo(PORTAL_R - 4.5, PORTAL_R + 5.5, 0, platY); mesh(topG, "flagWarm").castShadow = false;
    const band = new THREE.CylinderGeometry(PORTAL_R - 4.5, PORTAL_R - 4.5, platY, 48, 1, true, Math.PI / 2 - arcA1, (arcA1 - arcA0)); K.uvScale(band, 10, 0.5); mesh(band, "ashlar", 0, platY / 2, 0);
    const step = new THREE.CylinderGeometry(PORTAL_R - 5.1, PORTAL_R - 5.1, platY / 2, 48, 1, false, Math.PI / 2 - arcA1, (arcA1 - arcA0)); K.uvScale(step, 10, 0.5); mesh(step, "ashlarGrey", 0, platY / 4, 0);
    // colliders: boxes along the arc
    for (let i = 0; i < 18; i++) { const a = arcA0 + (arcA1 - arcA0) * (i + 0.5) / 18, len = (arcA1 - arcA0) / 18 * PORTAL_R + 0.6; boxC(Math.cos(a) * (PORTAL_R + 0.5), platY / 2, Math.sin(a) * (PORTAL_R + 0.5), 10, platY, len, -a + Math.PI / 2 + Math.PI / 2); boxC(Math.cos(a) * (PORTAL_R - 4.8), platY / 4, Math.sin(a) * (PORTAL_R - 4.8), 0.7, platY / 2, len, -a); }
    // a hidden ramp over the two steps, so you can walk up to the portals without jumping
    for (let i = 0; i < 18; i++) { const a = arcA0 + (arcA1 - arcA0) * (i + 0.5) / 18, r0 = PORTAL_R - 6, r1 = PORTAL_R - 4.45, tilt = Math.atan2(platY, r1 - r0), rm = (r0 + r1) / 2 + Math.sin(tilt) * 0.1; phys.box(new V(Math.cos(a) * rm, platY / 2 - Math.cos(tilt) * 0.1, Math.sin(a) * rm), new V(Math.hypot(platY, r1 - r0) / 2, 0.1, (arcA1 - arcA0) / 36 * PORTAL_R), { quat: new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), -a).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), tilt)) }); }
    // back hedge wall + trees behind the portals
    for (let i = 0; i <= 14; i++) { const a = arcA0 - 0.05 + (arcA1 - arcA0 + 0.1) * i / 14; scatter.add(i % 2 ? "tree-oak2" : "tree-blossom3", () => K.treeParts(i % 2 ? "oak" : "blossom", i % 2 ? 2 : 3), Math.cos(a) * (PORTAL_R + 8), groundHeight(Math.cos(a) * (PORTAL_R + 8), Math.sin(a) * (PORTAL_R + 8)), Math.sin(a) * (PORTAL_R + 8), a * 5, 0.9 + (i % 3) * 0.12); cylC(Math.cos(a) * (PORTAL_R + 8), 0, Math.sin(a) * (PORTAL_R + 8), 0.45, 5); }
    // four themed portals
    const list = portalEntries().slice(0, 7);
    list.forEach((e, i) => {
      const w = e.lead;
      const a = arcA0 + (arcA1 - arcA0) * (i + 0.5) / list.length, x = Math.cos(a) * PORTAL_R, z = Math.sin(a) * PORTAL_R, ry = -a - Math.PI / 2;
      const g = new THREE.Group(); g.position.set(x, platY, z); g.rotation.y = ry; root.add(g);
      const playable = e.playable;
      const arch = K.archFrame(3.6, 5.2, 1.0, { gem: w.gem, stone: playable ? "ashlar" : "ashlarGrey", thick: 0.75 }); g.add(arch);
      const pm = portalMaterial(w.color, playable); const inner = new THREE.Mesh(portalShape(3.6, 5.2), pm); inner.position.z = 0.02; g.add(inner);
      if (playable) { const back = inner.clone(); back.rotation.y = Math.PI; g.add(back); }
      // plinth + name plaque
      const plaque = K.signpost([e.short, playable ? (e.worlds.length > 1 ? `${e.worlds.filter((q) => q.status === "playable").length} courses · Press E` : w.difficulty + " · Press E") : "Coming Later", playable ? (e.worlds.length > 1 ? "Beginner to Advanced" : (w.objective || "").split(/[:,.]/)[0].slice(0, 42)) : "Not playable yet"], { w: 3.0, h: 1.1, postH: 1.15, bg: playable ? "#183056" : "#2a2f45", trim: playable ? w.color : "#8a90a8", sizes: [44, 26, 20] });
      plaque.position.set(2.7, 0, 2.1); plaque.rotation.y = -0.35; g.add(plaque);
      if (!playable) { const bar = new THREE.Mesh(K.roundBox(3.8, 0.25, 0.25, 0.08, 1, 1), K.mat("woodDark")); bar.position.set(0, 1.6, 0.5); bar.rotation.z = 0.18; g.add(bar); const bar2 = bar.clone(); bar2.rotation.z = -0.18; bar2.position.y = 2.4; g.add(bar2); }
      // colliders for the arch legs + plaque
      const wp = (lx, lz) => new V(lx, 0, lz).applyAxisAngle(new V(0, 1, 0), ry).add(g.position);
      for (const s of [-1, 1]) { const pp = wp(s * (1.8 + 0.375), 0); boxC(pp.x, platY + 2.3, pp.z, 0.75, 4.6, 1.0, ry); }
      const pl = wp(2.7, 2.1); boxC(pl.x, platY + 0.6, pl.z, 3.0, 1.2, 0.25, ry - 0.35);
      if (!playable) { const pb = wp(0, 0.3); boxC(pb.x, platY + 2.5, pb.z, 3.6, 5, 0.4, ry); }
      const front = wp(0, 1.4);
      portals.push({ entry: e, world: w, group: g, mat: pm, gem: arch.userData.gem, pos: front, center: wp(0, 0).setY(platY + 2.2), playable, ry });
      // little glow on the floor in front of playable portals
      if (playable) { const halo = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(w.color), transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(front.x, platY + 0.03, front.z); root.add(halo); }
      for (const [lx2, lz2] of i ? [[3.6, -0.3]] : [[-3.3, 1.0], [3.6, -0.3]]) { const lp = wp(lx2, lz2); scatter.add("lamp", K.lampParts, lp.x, platY, lp.z); cylC(lp.x, platY, lp.z, 0.22, 3.5); }
    });
    // garden sign
    const sg = K.signpost(["Portal Gardens", "Choose a world · walk up and press E"], { w: 3.6, h: 1.3, sizes: [56, 28] }); sg.position.set(-5.5, 0, -12); sg.rotation.y = 0.2; root.add(sg); boxC(-5.5, 1.1, -12, 3.6, 2.2, 0.3, 0.2);
  }

  // ---------- Wardrobe Pavilion (west) ----------
  const WX = -27, WZ = 0;
  const wardrobe = { pos: new V(WX - 0.5, 0.65, WZ), camPos: new V(WX + 2.4, 1.55, WZ + 0.5), look: new V(WX - 0.55, 1.0, WZ), yaw: Math.PI / 2 };
  {
    const base = K.lathe([[0.001, 0], [7.2, 0], [7.2, 0.5], [6.9, 0.6], [0.001, 0.6]], 40); mesh(base, "ashlar", WX, 0, WZ); cylC(WX, 0, WZ, 7.2, 0.6);
    const floor = new THREE.CircleGeometry(6.8, 40).rotateX(-Math.PI / 2); K.uvScale(floor, 4); mesh(floor, "flag", WX, 0.61, WZ).castShadow = false;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.4) continue; const x = WX + Math.cos(a) * 6.3, z = WZ + Math.sin(a) * 6.3; mesh(K.lathe([[0.001, 0], [0.42, 0], [0.42, 0.25], [0.3, 0.35], [0.26, 4.6], [0.4, 4.8], [0.4, 5.0], [0.001, 5.0]], 14), "marble", x, 0.6, z); cylC(x, 0.6, z, 0.4, 5); }
    const ring = new THREE.TorusGeometry(6.4, 0.35, 8, 40); ring.rotateX(Math.PI / 2); mesh(ring, "marble", WX, 5.75, WZ);
    const dome = new THREE.SphereGeometry(7.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); K.uvScale(dome, 6, 3); const d = mesh(dome, "roofTeal", WX, 5.8, WZ); d.scale.y = 0.62;
    mesh(new THREE.SphereGeometry(0.4, 12, 8), "gold", WX, 10.4, WZ); mesh(new THREE.ConeGeometry(0.15, 1.4, 8), "gold", WX, 11.2, WZ);
    // circular pedestal with mirror frame
    mesh(K.lathe([[0.001, 0], [1.3, 0], [1.3, 0.3], [1.15, 0.4], [0.001, 0.4]], 32), "marble", WX - 0.5, 0.6, WZ);
    const ringG = new THREE.TorusGeometry(1.25, 0.05, 6, 40); ringG.rotateX(Math.PI / 2); const glowRing = new THREE.Mesh(ringG, new THREE.MeshStandardMaterial({ color: 0x37d6c6, emissive: 0x37d6c6, emissiveIntensity: 2 })); glowRing.position.set(WX - 0.5, 1.02, WZ); root.add(glowRing);
    const mirror = new THREE.Group(); mirror.position.set(WX - 4.5, 0.6, WZ); mirror.rotation.y = Math.PI / 2; root.add(mirror);
    mirror.add(new THREE.Mesh(K.roundBox(2.2, 3.4, 0.2, 0.1, 2, 1), K.mat("woodDark"))); mirror.children[0].position.y = 1.9;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.0), new THREE.MeshStandardMaterial({ color: 0xcfe6ff, metalness: 1, roughness: 0.05, envMapIntensity: 1.4 })); glass.position.set(0, 1.9, 0.11); mirror.add(glass);
    boxC(WX - 4.5, 2, WZ, 0.3, 3.6, 2.2);
    // clothes racks (decor)
    for (const s of [-1, 1]) { const rack = new THREE.Group(); rack.position.set(WX - 2.4, 0.6, WZ + s * 3.6); root.add(rack); rack.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6).rotateZ(Math.PI / 2).translate(0, 1.7, 0), K.mat("gold"))); for (const x of [-1, 1]) rack.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6).translate(x * 1.1, 0.85, 0), K.mat("gold"))); ["#2f6fe0", "#e2453c", "#f2b632", "#2fa86a", "#8a5ad8"].forEach((c, i) => { const shirt = new THREE.Mesh(K.roundBox(0.12, 0.7, 0.55, 0.05, 1, 1), new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); shirt.position.set(-0.8 + i * 0.4, 1.25, 0); shirt.castShadow = true; rack.add(shirt); }); boxC(WX - 2.4, 1.55, WZ + s * 3.6, 2.4, 1.9, 0.6); }
    { const crate = new THREE.Mesh(K.roundBox(0.8, 0.8, 0.8, 0.06, 1, 0.8), K.mat("wood")); crate.position.set(WX - 0.9, 1.0, WZ + 3.7); crate.castShadow = crate.receiveShadow = true; root.add(crate); boxC(WX - 0.9, 1.0, WZ + 3.7, 0.8, 0.8, 0.8); }
    const sg = K.signpost(["Wardrobe Pavilion", "Change your look · Press E"], { w: 3.4, h: 1.2, sizes: [50, 28], bg: "#1f8f8a" }); sg.position.set(WX + 8.5, 0, WZ - 3.5); sg.rotation.y = -Math.PI / 2 + 0.3; root.add(sg); boxC(WX + 8.5, 1.1, WZ - 3.5, 0.3, 2.2, 3.4);
    for (const s of [-1, 1]) scatter.add("lamp", K.lampParts, WX + 7.7, 0, WZ + s * 3);
  }

  // ---------- Trophy Gallery (east) ----------
  const GX = 28, GZ = 0;
  {
    mesh(K.roundBox(12, 0.6, 10, 0.12, 2, 2), "ashlar", GX, 0.3, GZ); boxC(GX, 0.3, GZ, 12, 0.6, 10);
    mesh(K.roundBox(11.4, 0.08, 9.4, 0.03, 1, 3), "flagWarm", GX, 0.62, GZ).castShadow = false;
    // back + side walls
    mesh(K.roundBox(0.8, 6, 10, 0.1, 2, 2), "ashlar", GX + 5.6, 3.6, GZ); boxC(GX + 5.6, 3.6, GZ, 0.8, 6, 10);
    for (const s of [-1, 1]) { mesh(K.roundBox(12, 6, 0.8, 0.1, 2, 2), "ashlar", GX, 3.6, GZ + s * 4.6); boxC(GX, 3.6, GZ + s * 4.6, 12, 6, 0.8); }
    // front colonnade
    for (let i = 0; i < 4; i++) { const z = GZ - 3.3 + i * 2.2; mesh(K.lathe([[0.001, 0], [0.42, 0], [0.42, 0.25], [0.3, 0.35], [0.28, 5.4], [0.42, 5.6], [0.42, 5.8], [0.001, 5.8]], 14), "marble", GX - 5.6, 0.6, z); cylC(GX - 5.6, 0.6, z, 0.4, 5.8); }
    // pediment roof
    mesh(K.roundBox(13, 0.6, 11, 0.12, 2, 2), "marble", GX, 6.9, GZ);
    const ped = new THREE.CylinderGeometry(0.001, 7.2, 3.2, 3, 1); ped.rotateZ(Math.PI / 2); ped.rotateX(0); const pm = mesh(ped, "roofRed", GX, 8.5, GZ); pm.rotation.set(0, 0, 0); pm.scale.set(1, 0.55, 1.62); pm.rotation.y = 0;
    const emb = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshStandardMaterial({ color: 0xffd27a, metalness: 0.9, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.4 })); emb.position.set(GX - 6.1, 8.0, GZ); emb.rotation.y = -Math.PI / 2; root.add(emb);
    // Trophy Gallery display: medal cups for Meadow Run (back) + one plinth per achievement (sides)
    buildTrophies();
    { const carpet = new THREE.Mesh(K.roundBox(10.2, 0.04, 2.2, 0.02, 1, 1), new THREE.MeshStandardMaterial({ color: 0xa82a3a, roughness: 0.95 })); trophyMats.push(carpet.material); carpet.position.set(GX - 0.4, 0.66, GZ); carpet.receiveShadow = true; root.add(carpet);
      const trim = new THREE.Mesh(K.roundBox(10.2, 0.045, 0.12, 0.02, 1, 1), K.mat("gold")); for (const s of [-1, 1]) { const t = trim.clone(); t.position.set(GX - 0.4, 0.665, GZ + s * 1.05); root.add(t); }
      for (const [lx, lz] of [[GX - 2.5, GZ], [GX + 2.2, GZ]]) { const pl = new THREE.PointLight(0xffd9a0, 10, 9, 1.6); pl.position.set(lx, 5.2, lz); root.add(pl); const glob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), K.mat("lampGlass")); glob.position.set(lx, 5.6, lz); root.add(glob); }
      for (const s of [-1, 1]) { const b = K.bannerMesh(1.0, 2.6, s < 0 ? "#1f8f8a" : "#b8323f", "#f3c45a"); b.position.set(GX + 5.15, 5.6, GZ + s * 2.2); b.rotation.y = -Math.PI / 2; root.add(b); } }
    const sg = K.signpost(["Trophy Gallery", "Achievements · Press E"], { w: 3.2, h: 1.2, sizes: [52, 28], bg: "#5a2a3a" }); sg.position.set(GX - 8.6, 0, GZ + 3.6); sg.rotation.y = Math.PI / 2 - 0.3; root.add(sg); boxC(GX - 8.6, 1.1, GZ + 3.6, 0.3, 2.2, 3.2);
    for (const s of [-1, 1]) scatter.add("lamp", K.lampParts, GX - 7.6, 0, GZ + s * 3);
  }

  // ---------- Home District gate (south-east) + Observation Lookout (south-west) ----------
  {
    const hx = 26, hz = 24; const gate = K.archFrame(3.4, 4.6, 0.8, { stone: "ashlar", gem: 0xff8ed1 }); gate.position.set(hx, groundHeight(hx, hz), hz); gate.rotation.y = -Math.PI * 0.75; root.add(gate);
    const gp = (s) => new V(s * 2.05, 0, 0).applyAxisAngle(new V(0, 1, 0), -Math.PI * 0.75).add(new V(hx, 0, hz)); for (const s of [-1, 1]) { const p = gp(s); boxC(p.x, 2.2, p.z, 0.7, 4.4, 0.8, -Math.PI * 0.75); }
    const sg = K.signpost(["Home District", "Your home is just ahead!"], { w: 3.0, h: 1.1, sizes: [48, 28], bg: "#4a2a55" }); sg.position.set(hx - 2.6, groundHeight(hx - 2.6, hz - 1.4), hz - 1.4); sg.rotation.y = -Math.PI * 0.75; root.add(sg);
    // YOUR starter house (enterable) + neighbours (backdrop)
    const mine = cottage(32.5, 30.5, "roofTeal", true);
    homeDoor = mine.front;
    for (const [cx, cz, c] of [[41, 25, "roofRed"], [25, 41, "roofBlue"], [43, 34, "roofRed"]]) cottage(cx, cz, c);
    // Observation Lookout: ramped platform over the western cliffs
    const lx = -30, lz = 26, ly = 3.2;
    mesh(K.roundBox(9, ly, 7, 0.2, 2, 2), "ashlarGrey", lx, groundHeight(lx, lz) + ly / 2 - 0.5, lz); boxC(lx, groundHeight(lx, lz) + ly / 2 - 0.5, lz, 9, ly, 7);
    const topY = groundHeight(lx, lz) + ly - 0.5; lookTop = topY;
    const rampLen = 9, ramp = mesh(K.roundBox(3, 0.4, rampLen, 0.1, 1, 2), "cobble", lx + 4.5 + 3, topY / 2 - 0.1, lz - 1.5); ramp.rotation.y = Math.PI / 2; ramp.rotation.order = "YXZ"; const slope = Math.atan2(topY, rampLen); ramp.rotation.x = slope;
    phys.box(new V(lx + 7.5, topY / 2 - 0.1, lz - 1.5), new V(1.5, 0.2, rampLen / 2 + 0.05), { quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(slope, Math.PI / 2, 0, "YXZ")) });
    K.balustrade(scatter, root, lx - 4.5, lz - 3.5, lx - 4.5, lz + 3.5, topY); K.balustrade(scatter, root, lx - 4.5, lz + 3.5, lx + 4.5, lz + 3.5, topY);
    boxC(lx - 4.5, topY + 0.6, lz, 0.4, 1.2, 7); boxC(lx, topY + 0.6, lz + 3.5, 9, 1.2, 0.4);
    const tel = new THREE.Group(); tel.position.set(lx - 2.5, topY, lz + 2); root.add(tel); tel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.2, 8).translate(0, 0.6, 0), K.mat("iron"))); const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.1, 12), K.mat("gold")); tube.rotation.set(0.9, -2.2, 0); tube.position.y = 1.35; tel.add(tube); cylC(lx - 2.5, topY, lz + 2, 0.3, 1.6);
    const sg2 = K.signpost(["Observation Lookout"], { w: 3.0, h: 0.8, sizes: [46], postH: 1.6 }); sg2.position.set(lx + 9, groundHeight(lx + 9, lz + 1.5), lz + 1.5); sg2.rotation.y = -Math.PI / 2; root.add(sg2);
  }
  function buildTrophies() {
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.1, depthWrite: false });
    const metals = { gold: 0xffcf4a, silver: 0xdfe6f0, bronze: 0xd88a52 };
    const cupGeo = K.lathe([[0.001, 0], [0.3, 0], [0.12, 0.1], [0.08, 0.4], [0.35, 0.6], [0.42, 1.0], [0.38, 1.0], [0.3, 0.65], [0.001, 0.55]], 24);
    const tiers = ["bronze", "silver", "gold"];
    const medalRank = () => tiers.indexOf(ctx.state.p.progress.parkour["meadow-run"]?.bestMedal || "none");
    const cups = tiers.map((tier, i) => {
      const z = GZ - 2.6 + i * 2.6; mesh(K.roundBox(1.2, 1.2, 1.2, 0.1, 2, 1), "marble", GX + 3.6, 1.2, z); boxC(GX + 3.6, 1.2, z, 1.2, 1.2, 1.2);
      const mat = new THREE.MeshStandardMaterial({ color: metals[tier], metalness: 0.95, roughness: 0.22 }); trophyMats.push(mat);
      const cup = new THREE.Mesh(cupGeo, mat); cup.position.set(GX + 3.6, 1.8, z); root.add(cup); anims.push((t) => { cup.rotation.y = t * 0.6 + i; });
      return { cup, mat, i };
    });
    const plaques = [], plinths = [];
    const shapes = [() => cupGeo, () => new THREE.OctahedronGeometry(0.28, 0).scale(1, 1.4, 1), () => new THREE.IcosahedronGeometry(0.26, 0), () => new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24).rotateX(Math.PI / 2)];
    ACHIEVEMENTS.slice(0, 12).forEach((a, i) => {
      const side = i < 6 ? -1 : 1, k = i % 6, x = GX - 4.4 + k * 1.36, z = GZ + side * 3.55;
      mesh(K.roundBox(0.8, 0.95, 0.7, 0.08, 2, 1), "marble", x, 0.6 + 0.475, z); boxC(x, 1.075, z, 0.8, 0.95, 0.7);
      const mat = new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: 0.9, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.35 }); trophyMats.push(mat);
      const geo = shapes[i % shapes.length](); const tm = new THREE.Mesh(geo, mat); tm.position.set(x, 1.6 + (i % 4 === 0 ? -0.05 : 0.3), z); if (i % 4 === 0) tm.scale.setScalar(0.62); root.add(tm);
      // name plaque on the plinth front
      const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g2 = c.getContext("2d"); g2.fillStyle = "#183056"; g2.fillRect(0, 0, 256, 96); g2.strokeStyle = "#f3c45a"; g2.lineWidth = 6; g2.strokeRect(4, 4, 248, 88); g2.fillStyle = "#fff4dc"; g2.textAlign = "center"; g2.font = "800 30px 'Baloo 2', sans-serif"; g2.fillText(a.name, 128, 44, 236); g2.font = "34px sans-serif"; g2.fillText(a.icon, 128, 84);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }); trophyMats.push(pm, tex);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.27), pm); pl.position.set(x, 1.2, z - side * 0.352); pl.rotation.y = side > 0 ? Math.PI : 0; root.add(pl); plaques.push(pl);
      plinths.push({ a, tm, mat });
      ctx.addInteract({ pos: new V(x, 0.6, z - side * 1.2), radius: 0.8, label: a.name, act: () => { const got = !!ctx.state.p.achievements[a.id]; ctx.ui.say(a.icon + " " + a.name, (got ? "Earned! " : "Not yet: ") + a.desc); } });
      anims.push((t) => { tm.rotation.y = t * 0.8 + i; });
    });
    const refresh = () => {
      const r = medalRank(); for (const c of cups) { const got = c.i <= r; c.cup.material = got ? c.mat : glass; }
      for (const p of plinths) p.tm.material = ctx.state.p.achievements[p.a.id] ? p.mat : glass;
    };
    trophyMats.push(glass); refresh(); trophyRefresh = refresh;
    unsubTrophies = ctx.state.on((kind) => { if (kind === "achievement" || kind === "course") refresh(); });
  }
  function cottage(cx, cz, roof, isMine) {
    const y = groundHeight(cx, cz), g = new THREE.Group(); g.position.set(cx, y, cz); g.rotation.y = Math.atan2(-cx, -cz); root.add(g);
    const body = new THREE.Mesh(K.roundBox(5, 3.4, 4.4, 0.1, 2, 2), K.mat("ashlar")); body.position.y = 1.7; body.castShadow = body.receiveShadow = true; g.add(body);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 3.6, 2.4, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.9), K.mat(roof)); r.position.y = 4.6; r.castShadow = true; g.add(r);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), K.mat("windowGlow")); for (const x of [-1.3, 1.3]) { const w = win.clone(); w.position.set(x, 2, 2.21); g.add(w); }
    const door = new THREE.Mesh(K.roundBox(1.1, 2, 0.1, 0.05, 1, 1), K.mat("woodDark")); door.position.set(0, 1, 2.22); g.add(door);
    const chim = new THREE.Mesh(K.roundBox(0.6, 1.6, 0.6, 0.05, 1, 1), K.mat("ashlarGrey")); chim.position.set(1.4, 5, 0); g.add(chim);
    const wp = new V(0, 0, 0).add(g.position); boxC(wp.x, y + 1.7, wp.z, 5, 3.4, 4.4, g.rotation.y);
    const fwd = new V(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y)), front = g.position.clone().addScaledVector(fwd, 3.0);
    if (isMine) {
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: 0.35, depthWrite: false })); glow.position.set(0, 1, 2.285); g.add(glow);
      const plaque = K.signpost(["Your Home", "Press E to go inside"], { w: 2.2, h: 0.8, postH: 1.1, sizes: [52, 30], bg: "#1f8f8a" }); plaque.position.set(2.2, 0, 3.0); plaque.rotation.y = -0.3; g.add(plaque);
      const mail = new THREE.Group(); mail.position.set(-2.1, 0, 3.0); g.add(mail); mail.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6).translate(0, 0.5, 0), K.mat("woodDark"))); const bx = new THREE.Mesh(K.roundBox(0.32, 0.3, 0.5, 0.12, 2, 1), new THREE.MeshStandardMaterial({ color: 0x1fb3b0, roughness: 0.5 })); bx.position.y = 1.12; mail.add(bx);
      for (const s of [-1, 1]) scatter.add("flw0xff8ed1", () => K.flowerParts(0xff8ed1, 6), cx + Math.cos(g.rotation.y) * s * 1.6 + fwd.x * 2.6, y, cz - Math.sin(g.rotation.y) * s * 1.6 + fwd.z * 2.6, s, 1.3);
      const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 9).rotateX(-Math.PI / 2), K.mat("cobble")); path.position.copy(g.position).addScaledVector(fwd, 7); path.position.y = groundHeight(path.position.x, path.position.z) + 0.06; path.rotation.y = g.rotation.y; path.receiveShadow = true; root.add(path);
    }
    return { g, front };
  }

  // ---------- backdrop: towers, cliffs, waterfalls, floating islands, mountains ----------
  {
    const ring = [[-0.55, 50, 4, 14, "roofBlue", true], [-0.3, 56, 3, 18, "roofBlue", false], [-0.75, 47, 3.2, 11, "roofTeal", false], [-0.95, 54, 5, 9, "roofBlue", true], [-0.12, 52, 2.6, 13, "roofRed", false], [-1.2, 49, 3, 15, "roofBlue", false], [0.15, 55, 3.4, 12, "roofTeal", true], [-1.45, 55, 3, 12, "roofRed", false], [0.45, 52, 2.8, 10, "roofBlue", false], [-1.75, 52, 3.6, 13, "roofTeal", true], [0.8, 55, 3, 14, "roofBlue", false], [2.4, 54, 3.4, 12, "roofBlue", true], [2.75, 50, 2.6, 9, "roofTeal", false]];
    for (const [a0, r, tr, th, roof, dome] of ring) { const a = a0 * Math.PI; const x = Math.cos(a) * r, z = Math.sin(a) * r, y = groundHeight(x, z) - 0.5; const t = K.tower(tr, th, { roof, dome, rows: th > 12 ? 3 : 2 }); t.position.set(x, y, z); root.add(t); cylC(x, y, z, tr + 0.2, th); const base = new THREE.Mesh(K.roundBox(tr * 2.6, 2, tr * 2.6, 0.2, 2, 2), K.mat("ashlarGrey")); base.position.set(x, y + 0.5, z); base.castShadow = base.receiveShadow = true; root.add(base); }
    // a palace with a grand dome behind the portal gardens (landmark)
    { const px = 0, pz = -58, py = groundHeight(px, pz) - 0.5; const hall = new THREE.Mesh(K.roundBox(22, 10, 12, 0.3, 2, 3), K.mat("ashlar")); hall.position.set(px, py + 5, pz); hall.castShadow = hall.receiveShadow = true; root.add(hall); const dome = K.tower(6, 12, { dome: true, roof: "roofBlue", rows: 2, windows: 10 }); dome.position.set(px, py + 6, pz); root.add(dome); for (const s of [-1, 1]) { const t = K.tower(2.6, 16, { roof: "roofBlue", rows: 3 }); t.position.set(px + s * 12, py, pz + 2); root.add(t); } for (let i = 0; i < 7; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3), K.mat("windowGlow")); w.position.set(px - 8 + i * 2.66, py + 5, pz + 6.02); root.add(w); } }
    // cliffs with waterfalls (north-east and north-west)
    for (const [a, h, wf] of [[-0.62, 20, true], [-0.38, 26, true], [-0.9, 18, false], [-0.18, 16, false], [0.95, 22, true], [1.3, 18, false], [1.7, 24, true], [2.1, 16, false]]) {
      const ang = a * Math.PI, r = 74, x = Math.cos(ang) * r, z = Math.sin(ang) * r, y = groundHeight(x * 0.95, z * 0.95);
      const rock = new THREE.Mesh(K.cliffRock(11, h, Math.round(h * 7)), K.mat("cliff")); rock.position.set(x, y - 2, z); rock.rotation.y = ang; rock.castShadow = false; rock.receiveShadow = true; root.add(rock);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.8, 0.8, 20), K.mat("grass")); cap.position.set(x, y - 2 + h + 0.2, z); root.add(cap);
      scatter.add("tree-pine9", () => K.treeParts("pine", 9), x, y - 2 + h + 0.5, z, ang, 1.2);
      scatter.add("tree-oak8", () => K.treeParts("oak", 8), x + 4, y - 2 + h + 0.5, z - 3, ang, 1.0);
      if (wf && Q.foliage > 0.5) { const fall = K.waterfall(3.2, h - 1); fall.position.set(x * 0.86, y - 2 + h, z * 0.86); fall.lookAt(0, y + h * 0.9, 0); root.add(fall); }
    }
    // floating islands in the sky, some with waterfalls and trees
    const isl = [[-25, 34, -70, 7, 1], [40, 40, -62, 5, 2], [-60, 30, -30, 6, 3], [62, 26, -20, 4, 4], [-45, 46, 40, 5, 5], [55, 36, 48, 6, 6], [18, 52, -85, 8, 7]];
    for (const [x, y, z, r, s] of isl) {
      const g = K.island(r, r * 1.4, s, { vines: Q.foliage > 0.5 }); g.position.set(x, y, z); root.add(g);
      scatter.add("tree-oak" + (s % 3), () => K.treeParts(s % 2 ? "oak" : "blossom", s % 3), x + r * 0.2, y, z - r * 0.15, s, 0.9);
      if (s % 2 && Q.foliage > 0.5) { const f = K.waterfall(1.6, 14, { curve: 0.6 }); f.position.set(x + r * 0.9, y - 0.3, z); f.rotation.y = Math.PI / 2; root.add(f); }
      g.userData.anim = true; anims.push((t) => { g.position.y = y + Math.sin(t * 0.35 + s) * 0.6; });
    }
    // distant snowy mountains (silhouettes in the haze)
    const mg = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, r = 230 + (i % 3) * 30, h = 70 + ((i * 37) % 5) * 18; const c = new THREE.ConeGeometry(h * 0.9, h, 7, 3); const p = c.attributes.position; for (let k = 0; k < p.count; k++) { const yy = p.getY(k); p.setX(k, p.getX(k) * (1 + Math.sin(k * 1.7) * 0.08)); p.setZ(k, p.getZ(k) * (1 + Math.cos(k * 2.3) * 0.08)); void yy; } c.computeVertexNormals(); K.paintGeo(c, 0xf4f6ff, 0x6a7aa8, h * 0.05, h * 0.3); K.place(c, Math.cos(a) * r, h / 2 - 10, Math.sin(a) * r, a); mg.push(c); }
    const mm = new THREE.Mesh(K.merge(mg), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); root.add(mm);
  }

  // ---------- trees, flowers, lamps, benches around the plaza ----------
  {
    const R = (s) => { let x = Math.sin(s * 91.7) * 1000; return x - Math.floor(x); };
    // ring of blossom trees + lamps + benches on the plaza edge
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + Math.PI / 16, x = Math.cos(a) * 22, z = Math.sin(a) * 22;
      const nearPath = [0.5, -0.5, 0.25, -0.25, 0.75, -0.75, 1].some((k) => Math.abs(Math.atan2(Math.sin(a - k * Math.PI), Math.cos(a - k * Math.PI))) < 0.12);
      if (z < -12 && Math.abs(x) < 20) continue; // keep the portal arc clear
      if (nearPath) continue;
      if (i % 2 === 0) { scatter.add(i % 4 ? "tree-blossom1" : "tree-lime4", () => K.treeParts(i % 4 ? "blossom" : "lime", i % 4 ? 1 : 4), x, 0, z, a, 0.9 + R(i) * 0.2); cylC(x, 0, z, 0.45, 4); const bed = mesh(K.lathe([[0.001, 0], [1.6, 0], [1.6, 0.36], [1.4, 0.4], [0.001, 0.4]], 20), "ashlar", x, 0, z); bed.castShadow = false; cylC(x, 0, z, 1.6, 0.4); scatter.add("flw0xffd25a", () => K.flowerParts(0xffd25a, 6), x + 0.7, 0.45, z, a); scatter.add("flw0xff6fa8", () => K.flowerParts(0xff6fa8, 5), x - 0.6, 0.45, z + 0.4, a); }
      else { scatter.add("lamp", K.lampParts, x, 0, z); cylC(x, 0, z, 0.22, 3.5); const bx = Math.cos(a) * 20.4, bz = Math.sin(a) * 20.4; scatter.add("bench", K.benchParts, bx, 0, bz, -a - Math.PI / 2); boxC(bx, 0.45, bz, 2.1, 0.9, 0.8, -a - Math.PI / 2); }
    }
    // scattered trees, bushes, rocks and flowers on the hills
    const n = Math.round(110 * F);
    for (let i = 0; i < n; i++) {
      const a = R(i + 7) * Math.PI * 2, r = 30 + R(i + 99) * 30, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x - WX, z - WZ) < 10 || Math.hypot(x - GX, z - GZ) < 10 || Math.hypot(x - 26, z - 24) < 7 || Math.hypot(x - 32.5, z - 30.5) < 9 || Math.hypot(x - 41, z - 25) < 5 || Math.hypot(x - 25, z - 41) < 5 || Math.hypot(x - 43, z - 34) < 5 || Math.hypot(x + 30, z - 26) < 8 || (Math.abs(x) < 9 && z > 24 && z < 40)) continue;
      if (Math.abs(Math.atan2(z, x) - Math.atan2(-1, 0)) < 0.2 && r < 50) continue;
      const y = groundHeight(x, z), k = i % 6;
      if (k < 3) { const v = ["oak", "pine", "blossom"][k], sd = 2 + (i % 3); scatter.add("tree-" + v + sd, () => K.treeParts(v, sd), x, y, z, R(i) * 6, 0.8 + R(i + 3) * 0.5); if (r < 58) cylC(x, y, z, 0.45, 4); }
      else if (k === 3) scatter.add("bush" + (i % 2), () => K.bushParts(i % 2 ? 0x5fae46 : 0x6fbe4a, 3 + i % 2), x, y, z, R(i) * 6, 0.8 + R(i) * 0.6);
      else if (k === 4) { const fc = [0xff6fa8, 0xffd25a, 0xa27dff, 0xffffff][i % 4]; scatter.add("flw" + fc, () => K.flowerParts(fc, 5 + i % 3), x, y, z, R(i) * 6, 1.2); }
      else { scatter.add("rock" + (i % 3), () => K.rockParts(i % 3), x, y - 0.2, z, R(i) * 6, 0.5 + R(i) * 0.8); if (r < 58) cylC(x, y - 0.2, z, 0.6, 0.8); }
    }
    // grass tufts over the lawns
    for (let i = 0; i < Math.round(900 * F); i++) { const a = R(i + 1000) * Math.PI * 2, r = 25 + Math.sqrt(R(i + 2000)) * 36, x = Math.cos(a) * r, z = Math.sin(a) * r; scatter.add("tuft" + (i % 2), () => K.tuftParts(i % 2 ? 0x6fb04a : 0x86c25a, 7 + (i % 2)), x, groundHeight(x, z), z, a * 3, 0.9 + R(i) * 0.7); }
    // banners on tall poles along the main avenue
    for (const [x, z] of [[-5, 16], [5, 16], [-5, -14], [5, -14]]) { const pole = mesh(new THREE.CylinderGeometry(0.1, 0.14, 7, 8), "iron", x, 3.5, z); void pole; cylC(x, 0, z, 0.18, 7); const b = K.bannerMesh(1.0, 2.4, z > 0 ? "#2a4aa8" : "#1f8f8a", "#f3c45a"); b.position.set(x, 6.7, z); b.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; root.add(b); mesh(new THREE.SphereGeometry(0.2, 10, 8), "gold", x, 7.1, z); }
  }

  const rescue = ctx.rescuePreview ? buildRescuePost(ctx, {
    ground: groundHeight, boxCollider: boxC, scatter, animate: fn => anims.push(fn)
  }) : null;

  // ---------- Lumen Shards (hidden collectibles) ----------
  const SHARDS = [
    { id: "s1", pos: new V(-6, terraceY + 1.2, TZ + 5.5), hint: "Arrival Terrace" },
    { id: "s2", pos: new V(Math.cos(3.94) * 8.2, 1.92, Math.sin(3.94) * 8.2), hint: "on a fountain planter" },
    { id: "s3", pos: new V(WX - 2.4, 3.4, WZ + 3.6), hint: "on a wardrobe rack" },
    { id: "s4", pos: new V(GX + 3.6, 3.3, GZ + 2.6), hint: "Trophy Gallery" },
    { id: "s5", pos: new V(-33.5, lookTop + 2.0, 28.6), hint: "Observation Lookout" },
    { id: "s6", pos: new V(14, 6.0, 34.4), hint: "the stepping-stone route" },
    { id: "s7", pos: new V(0, 1.6, -17.5), hint: "Portal Gardens" },
    { id: "s8", pos: new V(-21, 1.3, -18), hint: "between the hedges" },
  ];
  // stepping-stone route (hidden parkour) from the terrace east wall up to a little floating ledge
  {
    const stones = [[10, 1.1, 25.6], [11.4, 2.2, 28], [12.6, 3.3, 30.3], [13.4, 4.3, 32.3], [14, 5.0, 34.4]];
    stones.forEach(([x, y, z], i) => { const w = i === 4 ? 2.4 : 1.5; const s = new THREE.Mesh(K.roundBox(w, 0.4, w, 0.12, 2, 1), K.mat("ashlarGrey")); s.position.set(x, y - 0.2, z); s.castShadow = s.receiveShadow = true; root.add(s); boxC(x, y - 0.2, z, w, 0.4, w); const moss = new THREE.Mesh(K.bushParts(0x5fae46, 11)[0].geo, K.mat("foliage")); moss.scale.setScalar(0.4); moss.position.set(x + 0.4, y - 0.4, z + 0.3); root.add(moss); });
  }
  const shardMat = new THREE.MeshStandardMaterial({ color: 0xbff8ff, emissive: 0x37d6c6, emissiveIntensity: 1.6, roughness: 0.1, metalness: 0.2, flatShading: true });
  const shardGeo = new THREE.OctahedronGeometry(0.32, 0); shardGeo.scale(0.7, 1.3, 0.7);
  const shards = SHARDS.map((s) => { const m = new THREE.Mesh(shardGeo, shardMat); m.position.copy(s.pos); root.add(m); return Object.assign({ mesh: m, taken: ctx.state.p.progress.hubShards.includes(s.id) }, s); });
  shards.forEach((s) => (s.mesh.visible = !s.taken));

  // ---------- guide NPC ----------
  const guide = new Avatar({ body: "slim", skin: 4, face: "joy", hairColor: 0, hair: "hair-bun", top: "top-jacket", topColor: 6, bottom: "bottom-cargo", bottomColor: 9, shoes: "shoes-boots", shoesColor: 10, hat: "hat-explorer", hatColor: 1, glasses: "glasses-round", back: "back-explorer", backColor: 10, neck: "neck-scarf" });
  const guidePos = new V(3.2, terraceY, TZ - 0.6); guide.root.position.copy(guidePos); guide.root.rotation.y = -2.6; root.add(guide.root); cylC(guidePos.x, guidePos.y, guidePos.z, 0.4, 1.8);
  const guideName = "Juniper";

  // ---------- townsfolk with walking routines ----------
  const ring = (r, a0, a1, n, extra = {}) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI; const e = extra[i]; return [Math.cos(a) * r, Math.sin(a) * r, e ? e[0] : 0, e ? e[1] : null]; });
  const southArc = ring(18.6, -0.06, 1.06, 9, { 0: [4, "tend"], 4: [5, "tend"], 8: [4, "look"] });
  const NPC_DEFS = [
    { name: "Pria", speed: 3.4, look: { body: "slim", skin: 6, face: "determined", hairColor: 6, hair: "hair-ponytail", top: "top-tee", topColor: 9, bottom: "bottom-shorts", bottomColor: 8, shoes: "shoes-sneakers", shoesColor: 6, hat: "hat-cap", hatColor: 6, glasses: "glasses-none", back: "back-none", backColor: 0, neck: "neck-headphones" }, route: ring(12.6, 0, 1.92, 16, { 0: [3, "look"] }), lines: ["Morning! I jog three laps around the fountain before every Meadow Run.", "Tip: hold Shift (or push the stick all the way) to run.", "The updraft fan near the end of Meadow Run? Jump right into the middle of it!"] },
    { name: "Milo", speed: 1.4, look: { body: "sturdy", skin: 1, face: "smile", hairColor: 7, hair: "hair-short", top: "top-flannel", topColor: 2, bottom: "bottom-cargo", bottomColor: 10, shoes: "shoes-boots", shoesColor: 10, hat: "hat-sun", hatColor: 3, glasses: "glasses-round", back: "back-none", backColor: 0, neck: "neck-none" }, route: southArc.concat(southArc.slice(1, -1).reverse()), lines: ["These lawns don't water themselves! Well… I water them.", "I've spotted glowing Lumen Shards in odd places — even up on stepping stones.", "Your home is past the pink-gem gate in the south-east. Have you decorated yet?"] },
    { name: "Otto", speed: 1.2, look: { body: "standard", skin: 3, face: "curious", hairColor: 3, hair: "hair-curly", top: "top-sweater", topColor: 4, bottom: "bottom-jeans", bottomColor: 0, shoes: "shoes-hightops", shoesColor: 1, hat: "hat-none", hatColor: 0, glasses: "glasses-none", back: "back-explorer", backColor: 10, neck: "neck-scarf" }, route: [[0, -13.6, 6, "look"], [-6.5, -11.2, 4, "look"], [-2, -12.4, 0], [6.5, -11.2, 5, "look"], [2, -12.6, 0]], lines: ["The Skybreak portal has three courses now. Canyon Crossing opens after you finish Meadow Run!", "Did you know Meadow Run has three hidden medallions? One floats high above the bounce pad.", "Gold time on Meadow Run is under 1:15. I'm still working on it!"] },
    { name: "Sol", speed: 1.1, look: { body: "slim", skin: 5, face: "joy", hairColor: 5, hair: "hair-bob", top: "top-jacket", topColor: 5, bottom: "bottom-joggers", bottomColor: 7, shoes: "shoes-sneakers", shoesColor: 7, hat: "hat-beanie", hatColor: 5, glasses: "glasses-shades", back: "back-none", backColor: 0, neck: "neck-none" }, route: [[-17.4, 3.2, 4, "wave"], [-17.6, -2.4, 5, "look"]], lines: ["Welcome to the Wardrobe Pavilion! Step inside and press E to try new looks.", "Some outfits are earned, not bought — like the Skybreak Runner Top for a gold time.", "Everything here is just for looks. Pick what makes you smile!"] },
  ];
  const npcs = NPC_DEFS.slice(0, Math.max(2, Math.round(NPC_DEFS.length * (Q.npc ?? 1)))).map((d) => new NPC(ctx, Object.assign({ ground: groundHeight, onTalk: (n) => { if (tour.active || !errands.talk(d.name)) ctx.ui.say(d.name, d.lines[n.line++ % d.lines.length]); } }, d)));
  // ---------- notice board, errands and challenge cards ----------
  const shardText = () => (shards.every((s) => s.taken) ? "Meadow Run waits in the Portal Gardens. Can you get a gold time?" : `Explore! Lumen Shards found: ${ctx.state.p.progress.hubShards.length}/8`);
  const errands = buildErrands(ctx, { boxC, cylC, busy: () => tour.active, idleObjective: () => { if (!tour.active) ctx.ui.objective(shardText()); } });
  errands.addBubble("Juniper", guidePos); for (const n of npcs) if (n.name === "Milo" || n.name === "Pria") errands.addBubble(n.name, n.pos);
  // ---------- interactables ----------
  for (const p of portals) ctx.addInteract({ pos: p.pos, radius: 3.0, label: p.playable ? `Enter ${p.entry.short}` : `${p.entry.short} — Coming Later`, act: () => { if (p.playable) ctx.openPortal(p.entry); else ctx.ui.toast("🚧", p.entry.short + " is coming later", "This world isn't playable yet. Skybreak Trails is open now!"); } });
  ctx.addInteract({ pos: new V(WX - 0.5, 0.6, WZ), radius: 3.6, label: "Open the Wardrobe", act: () => ctx.openWardrobe() });
  ctx.addInteract({ pos: new V(GX - 6.6, 0.6, GZ), radius: 2.0, label: "Open the achievements list", act: () => ctx.openAchievements() });
  ctx.addInteract({ pos: new V(guidePos.x, guidePos.y, guidePos.z), radius: 2.6, label: "Talk to " + guideName, act: () => talk() });
  if (homeDoor) ctx.addInteract({ pos: homeDoor.clone().setY(groundHeight(homeDoor.x, homeDoor.z)), radius: 2.2, label: "Go inside your home", act: () => ctx.travel("home", "door") });
  ctx.addInteract({ pos: new V(-32.5, 3, 28), radius: 3, label: "Look through the telescope", act: () => ctx.ui.toast("🔭", "What a view!", "Floating islands, waterfalls… and more worlds on the way.") });

  function talk() {
    guide.wave = 1.6; ctx.audio.play("interact");
    const t = tour;
    if (t.active && t.step === 3) { t.flags.talked = true; ctx.ui.say(guideName, `Hello, ${ctx.state.p.nickname}! Welcome to Aurora Junction. I'm the Junction guide — come talk any time.`); return; }
    if (!t.active && errands.talk(guideName)) return;
    const tips = [
      `Hi ${ctx.state.p.nickname}! I'm ${guideName}. The Portal Gardens are straight ahead past the fountain — Meadow Run is open!`,
      "Lumen Shards hide all over the Junction. Some are up high — look for stepping stones!",
      "Collect Lux Tokens in the worlds, then visit the Wardrobe Pavilion on the west side for new looks.",
      "Press M to open the map. Places you've visited can be reached with fast travel.",
      "Your own starter home is in the Home District, south-east. You can rearrange the furniture any way you like!",
    ];
    ctx.ui.say(guideName, tips[(talk.n = ((talk.n || 0) + 1)) % tips.length]);
  }

  // ---------- welcome tour (tutorial) ----------
  const tour = { active: false, step: 0, flags: {}, marker: null, t: 0 };
  const markerMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const marker = new THREE.Group(); { const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 8, 40).rotateX(Math.PI / 2), markerMat); const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); beam.position.y = 3; marker.add(r1, beam); }
  marker.visible = false; marker.userData.anim = true; root.add(marker);
  const tourShard = { pos: new V(-3, 1.6, 12.8) };
  const STEPS = [
    { text: () => (ctx.input.isTouch ? "Use the left stick to walk to the glowing ring below the stairs." : "Walk with W A S D (or the arrow keys) to the glowing ring below the stairs."), at: new V(0, 0, 21), done: (p) => p.distanceTo(new V(0, p.y, 21)) < 1.6 },
    { text: () => (ctx.input.isTouch ? "Tap ⤒ to jump up onto the flower planter." : "Press Space to jump onto the flower planter. Hold it for a higher jump."), at: new V(Math.cos(Math.PI / 2 - 0.6) * 8.2, 0.62, Math.sin(Math.PI / 2 - 0.6) * 8.2), done: (p, c) => c.grounded && p.y > 0.5 && p.y < 1.2 && Math.abs(Math.hypot(p.x, p.z) - 8.2) < 1.2 },
    { text: () => (ctx.input.isTouch ? "Drag on the right side of the screen to look around." : "Drag with the mouse to turn the camera. Scroll to zoom."), done: () => tour.flags.cam > 1.2 },
    { text: () => `Walk back to ${guideName} on the terrace and press ${ctx.input.isTouch ? "E" : "E"} to say hello.`, at: guidePos, done: () => tour.flags.talked },
    { text: () => "Grab the glowing Lumen Shard beside the fountain — shards give Lux Tokens!", at: tourShard.pos, done: () => tour.flags.shard },
    { text: () => "Head to the Portal Gardens (north) and step up to the Meadow Run portal. Press E to see it.", at: null, done: (p) => portals[0] && p.distanceTo(portals[0].pos) < 3.5 },
  ];
  let tourShardMesh = null;
  function startTour() {
    tour.active = true; tour.step = 0; tour.flags = { cam: 0 }; setTourStep(0);
    tourShardMesh = new THREE.Mesh(shardGeo, shardMat); tourShardMesh.position.copy(tourShard.pos); root.add(tourShardMesh);
    ctx.ui.banner("Welcome to Aurora Junction!", "A quick tour — or skip it in the pause menu");
  }
  function setTourStep(i) {
    tour.step = i; const s = STEPS[i];
    if (!s) { finishTour(false); return; }
    ctx.ui.objective(`Tour ${i + 1}/${STEPS.length}: ${s.text()}`);
    const at = s.at || (i === 5 && portals[0] ? portals[0].pos : null); marker.visible = !!at; if (at) marker.position.copy(at);
  }
  function finishTour(skipped) {
    tour.active = false; marker.visible = false; if (tourShardMesh) { root.remove(tourShardMesh); tourShardMesh = null; }
    const P = ctx.state.p; if (P.progress.tutorial !== "pending") return;
    P.progress.tutorial = skipped ? "skipped" : "done";
    const paid = ctx.state.grant("tutorial", ECONOMY.tutorial, "Welcome tour");
    if (!skipped) ctx.state.achieve("first-steps");
    if (paid) ctx.ui.toast("◆", `+${paid.tokens} Lux Tokens`, skipped ? "Tour skipped — here's your welcome gift!" : "Welcome tour complete!");
    ctx.ui.objective("Explore! Meadow Run waits in the Portal Gardens. Find 8 hidden Lumen Shards.");
    ctx.save("now");
  }

  // ---------- map data ----------
  const places = [
    { id: "arrival", name: "Arrival Terrace", x: 0, z: TZ + 2, spawn: spawnArrival },
    { id: "plaza", name: "Crystal Fountain", x: 0, z: 12, spawn: { pos: new V(0, 0.1, 12), yaw: Math.PI } },
    { id: "portals", name: "Portal Gardens", x: 0, z: -14, spawn: { pos: new V(0, 0.1, -13), yaw: Math.PI } },
    { id: "wardrobe", name: "Wardrobe Pavilion", x: WX, z: WZ, spawn: { pos: new V(WX + 9.5, 0.1, WZ), yaw: -Math.PI / 2 } },
    { id: "gallery", name: "Trophy Gallery", x: GX, z: GZ, spawn: { pos: new V(GX - 10, 0.1, GZ), yaw: Math.PI / 2 } },
    { id: "lookout", name: "Observation Lookout", x: -30, z: 26, spawn: { pos: new V(-21, groundHeight(-21, 24.5) + 0.1, 24.5), yaw: Math.PI / 2 } },
    { id: "home", name: "Home District", x: 30, z: 28, spawn: { pos: homeDoor ? homeDoor.clone().add(new V(-1.6, 0, -1.6)).setY(groundHeight(homeDoor.x - 1.6, homeDoor.z - 1.6) + 0.1) : new V(22, 0.1, 20), yaw: Math.PI * 0.25 } },
  ];
  if (rescue) places.push(rescue);
  if (ctx.wonderworksPreview) places.push(buildWonderworksGate(ctx,{ground:groundHeight,boxCollider:boxC,scatter,animate:fn=>anims.push(fn)}));

  scatter.build();

  // ---------- portal shader + shapes ----------
  function portalShape(w, h) { const s = new THREE.Shape(), rr = w / 2, leg = h - rr; s.moveTo(-rr, 0); s.lineTo(rr, 0); s.lineTo(rr, leg); s.absarc(0, leg, rr, 0, Math.PI, false); s.lineTo(-rr, 0); const g = new THREE.ShapeGeometry(s, 24); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h); return g; }
  function portalMaterial(color, live) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: K.uTime, col: { value: new THREE.Color(color) }, live: { value: live ? 1 : 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `uniform float t, live; uniform vec3 col; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        void main(){
          vec2 c = vec2(vUv.x - 0.5, (vUv.y - 0.55) * 1.35); float r = length(c), a = atan(c.y, c.x);
          float sw = n(vec2(a * 2.0 + r * 6.0 - t * 1.4 * live, r * 4.0 - t * 0.6)) ;
          float edge = smoothstep(0.5, 0.2, r);
          vec3 sky = mix(vec3(0.55, 0.85, 1.0), vec3(1.0, 0.85, 0.6), vUv.y * 0.3);
          vec3 land = mix(vec3(0.35, 0.75, 0.35), vec3(0.6, 0.9, 0.5), n(vUv * 8.0));
          float hill = smoothstep(0.02, -0.02, vUv.y - 0.28 - 0.06 * sin(vUv.x * 9.0));
          vec3 scene = mix(sky, land, hill);
          float isl = smoothstep(0.09, 0.07, length((vUv - vec2(0.62, 0.62)) * vec2(1.0, 2.6))) + smoothstep(0.07, 0.05, length((vUv - vec2(0.33, 0.5)) * vec2(1.0, 2.8)));
          scene = mix(scene, vec3(0.42, 0.7, 0.36), clamp(isl, 0., 1.));
          vec3 swirl = col * (0.6 + sw * 1.4) + vec3(1.0) * pow(sw, 6.0);
          vec3 c1 = live > 0.5 ? mix(scene * 0.95, swirl * 0.8, clamp(r * 2.4 - 0.35 + sw * 0.25, 0.0, 1.0)) : mix(vec3(0.16, 0.17, 0.26), col * 0.35, sw * 0.5);
          float rim = smoothstep(0.4, 0.52, r);
          gl_FragColor = vec4(c1 * (live > 0.5 ? 0.95 : 0.9) + col * rim * (live > 0.5 ? 1.1 : 0.4), live > 0.5 ? 0.97 : 0.82);
        }` });
  }

  // ---------- lifecycle ----------
  const _tmp = new V();
  return {
    id: "hub", music: "hub", ambience: "hub",
    atmosphere: { top: 0x3f86e0, horizon: 0xcde8ff, bottom: 0x9fc0e0, sunColor: 0xffeccc, sunDir: [0.5, 0.55, 0.62], sunIntensity: 2.7, skyLight: 0xcfe6ff, groundLight: 0x8a8a6a, hemi: 0.95, fog: 0xcfe6ff, fogNear: 60, fogFar: 300, exposure: 0.98, bloom: 0.09, bloomThreshold: 1.4, saturation: 1.04, contrast: 1.06, clouds: 0.9, cloudShade: 0xb5c6e6, envIntensity: 0.6 },
    spawns: { arrival: spawnArrival, start: spawnArrival, portal: { pos: portals[0] ? portals[0].pos.clone().add(new V(0, 0.2, 0)).addScaledVector(new V(Math.sin(portals[0].ry), 0, Math.cos(portals[0].ry)), 2.2) : spawnArrival.pos, yaw: portals[0] ? portals[0].ry : 0 } },
    places, wardrobe, tour, rescue,
    get discovered() { return ctx.state.p.progress.discovered; },
    enter(spawnId) {
      const sp = places.find((p) => p.id === spawnId)?.spawn || this.spawns[spawnId] || spawnArrival;
      if (spawnId === "portal" && portals[0]) { // step out of the portal you left through, far enough that the camera is in front of it too
        const from = ctx.state.p.world.last, p = portals.find((q) => q.entry.worlds.some((w) => w.id === from)) || portals[0];
        const pos = p.pos.clone().addScaledVector(new V(Math.sin(p.ry), 0, Math.cos(p.ry)), 6.4); pos.y = 0.2; ctx.controller.teleport(pos, p.ry);
      }
      else ctx.controller.teleport(sp.pos, sp.yaw);
      ctx.controller.setCheckpoint(spawnArrival.pos, spawnArrival.yaw);
      const P = ctx.state.p;
      if (P.progress.tutorial === "pending") startTour();
      else ctx.ui.objective(shardText());
    },
    pauseItems: () => (tour.active ? [] : [["📌", "Notice board", () => errands.openBoard()]]),
    errands,
    skipTour() { if (tour.active || ctx.state.p.progress.tutorial === "pending") finishTour(true); },
    update(dt) {
      const p = ctx.controller.pos;
      for (const n of npcs) n.update(dt, p);
      // discover places for fast travel
      for (const pl of places) if (!ctx.state.p.progress.discovered.includes(pl.id) && Math.hypot(p.x - pl.x, p.z - pl.z) < 9) { ctx.state.p.progress.discovered.push(pl.id); ctx.ui.toast("🗺", pl.name, "Discovered — fast travel unlocked on the map"); ctx.save(); }
      // shards
      for (const s of shards) if (!s.taken && s.mesh.position.distanceTo(_tmp.set(p.x, p.y + 0.9, p.z)) < 1.2) {
        s.taken = true; s.mesh.visible = false; ctx.state.p.progress.hubShards.push(s.id);
        ctx.particles.sparkle(s.mesh.position.clone(), [0xbff8ff, 0x37d6c6, 0xffffff], 26); ctx.audio.play("coin");
        const paid = ctx.state.grant("hub:shard:" + s.id, ECONOMY.hubCollectible, "Lumen Shard");
        const n = ctx.state.p.progress.hubShards.length; ctx.ui.toast("💎", `Lumen Shard ${n}/8`, paid ? `+${paid.tokens} Lux Tokens` : "");
        if (n >= 8) { ctx.state.grant("hub:all-shards", ECONOMY.hubAllCollectibles, "All Lumen Shards"); ctx.state.achieve("hub-collector"); ctx.ui.banner("All 8 Lumen Shards!", "Junction Crown unlocked in the Wardrobe"); }
        if (!tour.active && !errands.run) ctx.ui.objective(`Explore! Lumen Shards found: ${n}/8`);
        ctx.save();
      }
      errands.update(dt);
      // tour
      if (tour.active) {
        const s = STEPS[tour.step];
        if (tour.step === 4 && tourShardMesh && tourShardMesh.position.distanceTo(_tmp.set(p.x, p.y + 0.9, p.z)) < 1.3) { tour.flags.shard = true; ctx.particles.sparkle(tourShardMesh.position.clone(), [0xbff8ff, 0x37d6c6], 22); ctx.audio.play("coin"); root.remove(tourShardMesh); tourShardMesh = null; }
        if (s && s.done(p, ctx.controller)) { ctx.audio.play("checkpoint"); ctx.particles.ring(new V(p.x, p.y + 0.1, p.z), [0xffc27a, 0xfff2a8]); setTourStep(tour.step + 1); }
      }
    },
    cameraMoved(amount) { if (tour.active && tour.step === 2) tour.flags.cam = (tour.flags.cam || 0) + amount; },
    frame(dt, t) {
      crystal.rotation.y += dt * 0.35; crystal.position.y = 4.2 + Math.sin(t * 1.2) * 0.18;
      crystalLight.intensity = 16 + Math.sin(t * 2.2) * 3;
      if (waterMat.normalMap) { waterMat.normalMap.offset.set(t * 0.03, t * 0.02); }
      for (const s of shards) if (!s.taken) { s.mesh.rotation.y += dt * 1.6; s.mesh.position.y = s.pos.y + Math.sin(t * 2 + s.pos.x) * 0.12; }
      if (tourShardMesh) { tourShardMesh.rotation.y += dt * 1.6; }
      if (marker.visible) { marker.rotation.y += dt; marker.children[0].scale.setScalar(1 + Math.sin(t * 3) * 0.06); }
      for (const p of portals) if (p.gem) { p.gem.rotation.y += dt * 1.2; }
      for (const f of anims) f(t);
      errands.frame(dt, t);
      guide.animate(dt, { speed: 0, grounded: true }); for (const n of npcs) n.frame(dt);
      // face the player when nearby
      const pp = ctx.controller.pos; if (pp.distanceTo(guidePos) < 6) { const want = Math.atan2(pp.x - guidePos.x, pp.z - guidePos.z); let d = want - guide.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); guide.root.rotation.y += d * Math.min(1, dt * 4); }
      // fountain mist sparkles
      if (Math.random() < dt * 14 * ctx.particles.mult) { const j = jets[(Math.random() * jets.length) | 0]; ctx.particles.emit({ pos: j.getPoint(0.95), count: 1, speed: 0.8, up: 0.8, life: 0.7, size: 0.28, color: 0xdff8ff, gravity: 1, alpha: 0.5 }); }
    },
    // title-screen flyover: slow orbit high over the plaza
    titleCamera(t, reduced) {
      // slow drift above the Arrival Terrace, looking over the fountain toward the Portal Gardens
      const k = reduced ? 0 : Math.sin(t * 0.06), j = reduced ? 0 : Math.sin(t * 0.045 + 1);
      return { pos: new V(-4 + k * 7, 9.5 + j * 1.2, 23 - j * 2), look: new V(4 + k * 3, 2.2, -14) };
    },
    exit() { errands.exit(); ctx.ui.objective(""); marker.visible = false; tour.active = false; },
    dispose() { errands.dispose(); if (unsubTrophies) unsubTrophies(); for (const m of trophyMats) m.dispose(); for (const n of npcs) n.dispose(); guide.dispose(); shardGeo.dispose(); shardMat.dispose(); markerMat.dispose(); for (const p of portals) p.mat.dispose(); },
  };
}
