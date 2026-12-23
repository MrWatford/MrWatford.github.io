// Roblux — Cove Life: a small seaside town. Walk-in shops (Cove Post, Tidepool Café, Harbor Home Goods, the
// Workshop), a town square, six cottages, a park with a pond, a harbour quay and pier, a beach and a lighthouse.
// Six townsfolk with routines. Three jobs (parcel delivery, park caretaker, café stock runner), two favours,
// eight sea shells, a decor shop, a door to your own home, and a slow day → golden evening light cycle.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { NPC } from "../engine/npc.js";
import { el } from "../ui/ui.js";
import { objectThumb } from "../ui/creator.js";
import { DECOR, decorById, SELL_RATE } from "../home/decor-data.js";
import { buildDecor } from "../home/decor-models.js";
import { townKit, MarkerPool, signMesh, stripeTex } from "../cove/town-kit.js";
import * as J from "../cove/jobs.js";
import { ECONOMY } from "../config.js";
import { buildCart } from "../cove/cart-model.js";

const V = THREE.Vector3;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function hash(x, z) { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); }
function noise(x, z) { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }

// ---------- terrain: flat town, kite hill (NW), lighthouse headland (E), sloping beach (SE), harbour basin (SW)
export const SEA_Y = -0.75, QUAY_EDGE = 38.5;
export function groundHeight(x, z) {
  if (x < -12 && z > QUAY_EDGE) return -3.2;                       // harbour basin (deep)
  let h = 0;
  const dh = Math.hypot(x + 58, z + 46); if (dh < 17) h += 4.2 * smooth(1 - dh / 17);
  const dl = Math.hypot(x - 63, z - 39); if (dl < 15) h += 2.8 * smooth(1 - dl / 15);
  if (x >= -12 && z > 30) h -= Math.min(2.4, (z - 30) * 0.09) * smooth((x + 12) / 5 + 0.15);
  if (x < -26 && z < 22) h += (noise(x * 0.08, z * 0.08) - 0.5) * 0.5 * smooth((-26 - x) / 6);
  return h;
}
const onSand = (x, z) => x >= -12 && z > 29.5;

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, Q = ctx.quality, state = ctx.state;
  const own = [], keep = (m) => { own.push(m); if (m.isMaterial) m.userData.batch = true; return m; };
  const T = townKit(ctx, own), scatter = new K.Scatter(root, { shadows: Q.shadows });
  const anims = [], ground = groundHeight, lighthouseParts = {};
  let refreshMarkersAcc = 0, markerTargets = [];
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; root.add(m); return m; };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, ry = 0, cast = true) => { const m = new THREE.Mesh(geo, typeof mat === "string" ? K.mat(mat) : mat); m.position.set(x, y, z); m.rotation.y = ry; return add(m, cast); };
  const boxC = (x, y, z, w, h, d, ry = 0, o = {}) => phys.box(new V(x, y, z), new V(w / 2, h / 2, d / 2), Object.assign({ quat: new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry) }, o));
  const tree = (x, z, v = "oak", s = 1, seed = 1) => { scatter.add("t" + v + seed, () => K.treeParts(v, seed), x, ground(x, z), z, hash(x, z) * 6, s); phys.cyl(new V(x, ground(x, z), z), 0.4 * s, 3.2, {}); phys.cyl(new V(x, ground(x, z) + 2.3 * s, z), 1.9 * s, 3.2 * s, { cameraOnly: true }); };
  phys.setGround(ground, (x, z) => (onSand(x, z) ? "grass" : Math.abs(x) < 4 || (z > 21 && z < 39) ? "stone" : "grass"));

  // ---------- ground, sand, sea ----------
  {
    const W = 160, D = 132, seg = Q.foliage < 0.6 ? 1.6 : 1.0, g = new THREE.PlaneGeometry(W, D, Math.round(W / seg), Math.round(D / seg)); g.rotateX(-Math.PI / 2); g.translate(0, 0, -4);
    const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color(), sand = new THREE.Color(0xe8d6ae), wet = new THREE.Color(0xb9a77e), grassC = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = ground(x, z); p.setY(i, h - 0.01); uv.setXY(i, x / 4, z / 4);
      grassC.setHSL(0.25 + (noise(x * 0.05, z * 0.05) - 0.5) * 0.03, 0.42, 0.62 + (noise(x * 0.13, z * 0.11) - 0.5) * 0.08);
      c.copy(grassC); if (onSand(x, z) || (x > -14 && z > 28)) c.lerp(h < SEA_Y + 0.25 ? wet : sand, smooth((z - 28) / 2.5));
      if (x < -12 && z > QUAY_EDGE) c.set(0x6a7a6a);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const gm = keep(K.mat("grass").clone()); gm.vertexColors = true; add(new THREE.Mesh(g, gm), false);
    // sand beach: its own textured surface laid over the terrain (east of the quay, south of the promenade)
    { const sw = 88, sd = 17, sg = new THREE.PlaneGeometry(sw, sd, sw, sd); sg.rotateX(-Math.PI / 2); sg.translate(-12 + sw / 2, 0, 29.6 + sd / 2); const sp = sg.attributes.position, su = sg.attributes.uv; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, ground(x, z) + 0.035); su.setXY(i, x / 4, z / 4); } sg.computeVertexNormals(); add(new THREE.Mesh(sg, K.mat("sand")), false); }
    const seaMat = keep(K.mat("water").clone()); seaMat.color.set(0x2f9fcf); seaMat.opacity = 0.86; seaMat.normalMap = K.mat("water").normalMap;
    const sea = mesh(new THREE.PlaneGeometry(600, 300).rotateX(-Math.PI / 2), seaMat, 0, SEA_Y, 170, 0, false); sea.receiveShadow = false;
    anims.push((t) => { if (seaMat.normalMap) seaMat.normalMap.offset.set(t * 0.012, t * 0.02); });
    // foam line along the beach
    const foamMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
    const foam = mesh(new THREE.PlaneGeometry(90, 1.2).rotateX(-Math.PI / 2), foamMat, 30, SEA_Y + 0.02, 0, 0, false); foam.userData.anim = true;
    let foamZ = 30; for (let z = 30; z < 60; z += 0.1) if (ground(30, z) < SEA_Y) { foamZ = z; break; }
    anims.push((t) => { foam.position.z = foamZ + Math.sin(t * 0.7) * 0.6; foamMat.opacity = 0.25 + Math.sin(t * 0.7 + 1) * 0.12; });
  }
  // paving (flat strips laid on the ground)
  const pave = (x0, x1, z0, z1, m, y = 0.03) => { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2); K.uvScale(g, w / 3, d / 3); const o = mesh(g, m, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, false); return o; };
  pave(-3.5, 3.5, -58, -6, "cobble"); pave(-3.5, 3.5, 15, 22.2, "cobble");
  pave(-74, 40, 22, 30, "flagWarm", 0.04); pave(-74, -12, 30, QUAY_EDGE, "flag", 0.045);
  pave(3.5, 62, -17, -11, "cobble"); pave(-28.5, -3.5, -37.5, -32.5, "cobble"); pave(-62, -11, 3, 7, "flagWarm"); pave(3.5, 9.5, -42, -38, "cobble");
  { const disc = new THREE.CircleGeometry(11, 64).rotateX(-Math.PI / 2); const uv = disc.attributes.uv, p = disc.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); mesh(disc, "flag", 0, 0.05, 5, 0, false);
    const ring = new THREE.RingGeometry(10.4, 11, 64).rotateX(-Math.PI / 2); mesh(ring, "ashlar", 0, 0.06, 5, 0, false); }

  // ---------- town square: fountain, benches, flower beds, job board ----------
  {
    const bowl = K.lathe([[0.001, 0], [3.1, 0], [3.2, 0.55], [2.9, 0.62], [2.8, 0.2], [0.001, 0.2]], 40); mesh(bowl, "ashlar", 0, 0, 5);
    phys.cyl(new V(0, 0, 5), 3.15, 0.6, { surface: "stone" });
    const water = mesh(new THREE.CircleGeometry(2.85, 40).rotateX(-Math.PI / 2), keep(K.mat("water").clone()), 0, 0.48, 5, 0, false); water.userData.anim = true;
    mesh(K.lathe([[0.001, 0], [0.5, 0], [0.4, 0.4], [0.22, 0.6], [0.2, 1.6], [0.9, 1.7], [0.95, 1.8], [0.001, 1.85]], 24), "marble", 0, 0.2, 5);
    // a little bronze sailboat on top
    const boat = new THREE.Group(); boat.position.set(0, 2.05, 5); root.add(boat); boat.userData.anim = true;
    boat.add(new THREE.Mesh(K.roundBox(0.5, 0.25, 1.2, 0.1, 2, 1), K.mat("gold")));
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 3).translate(0, 0.7, 0), K.mat("gold")); sail.scale.set(0.15, 1, 1); boat.add(sail);
    anims.push((t) => { boat.rotation.y = t * 0.3; });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5, x = Math.cos(a) * 8.2, z = 5 + Math.sin(a) * 8.2; scatter.add("bench", K.benchParts, x, 0.05, z, Math.atan2(x, z - 5) + Math.PI); boxC(x, 0.45, z, 2.0, 0.9, 0.7, Math.atan2(x, z - 5)); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.cos(a) * 9.4, z = 5 + Math.sin(a) * 9.4; mesh(K.roundBox(1.6, 0.5, 1.6, 0.1, 1, 1), "ashlar", x, 0.25, z); boxC(x, 0.25, z, 1.6, 0.5, 1.6); scatter.add("sqflw" + (i % 3), () => K.flowerParts([0xff8ed1, 0xffd23a, 0x8ab8ff][i % 3], 4 + i % 3), x, 0.5, z, i, 1.6); }
    for (const [x, z] of [[-6, -6], [6, 16], [-6, 16], [8.5, -6.5]]) { scatter.add("lamp", K.lampParts, x, 0.05, z); phys.cyl(new V(x, 0, z), 0.2, 3.5); }
  }
  // job board (north edge of the square, facing arrivals)
  const boardPos = new V(-5.5, 0, -8.5);
  {
    const g = new THREE.Group(); g.position.copy(boardPos); g.rotation.y = Math.PI; root.add(g);
    for (const sx of [-1.3, 1.3]) { const p = new THREE.Mesh(K.roundBox(0.18, 2.6, 0.18, 0.04, 1, 1), K.mat("woodDark")); p.position.set(sx, 1.3, 0); p.castShadow = true; g.add(p); }
    const b = new THREE.Mesh(K.roundBox(3.0, 1.7, 0.12, 0.04, 1, 1), K.mat("wood")); b.position.y = 1.65; b.castShadow = true; g.add(b);
    const roofG = new THREE.Mesh(K.roundBox(3.4, 0.12, 0.7, 0.04, 1, 1), K.mat("roofTeal")); roofG.position.set(0, 2.6, 0); roofG.rotation.x = 0.0; g.add(roofG);
    const face = signMesh(["Help Wanted", "Parcels · Park · Café", "Press E to read"], 2.7, 1.4, { bg: "#2a5a3a", sizes: [64, 40, 32] }); face.position.set(0, 1.65, 0.07); g.add(face);
    const back = signMesh(["Help Wanted", "Jobs for Lux Tokens"], 2.7, 1.4, { bg: "#2a5a3a", sizes: [64, 40] }); back.position.set(0, 1.65, -0.07); back.rotation.y = Math.PI; g.add(back);
    boxC(boardPos.x, 1.3, boardPos.z, 3.0, 2.6, 0.4, Math.PI);
  }

  // ---------- walk-in shops ----------
  const post = T.shop(-17, -4, Math.PI / 2, { w: 9, d: 7, wall: 0xf3e4cc, roof: "roofRed", sign: ["Cove Post", "Parcels & Letters"], signBg: "#b8443a", awning: ["#b8443a", "#f8f6f0"] });
  T.counter(post, 0, -0.8, 5.2);
  const sortShelf = T.shelf(post, 3.9, 1.0, 2.6, -Math.PI / 2, (g, len) => { for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(K.roundBox(0.42, 0.3, 0.36, 0.04, 1, 1), keep(new THREE.MeshStandardMaterial({ color: [0xc9a46a, 0xb88a50, 0xd8b880][i % 3], roughness: 0.85 }))); b.position.set(-len / 2 + 0.4 + (i % 3) * 0.85, 0.3 + Math.floor(i / 3) * 0.7, 0); g.add(b); } });
  T.shelf(post, -3.9, 0.5, 2.4, Math.PI / 2, (g) => { for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(K.roundBox(0.3, 0.22, 0.4, 0.03, 1, 1), K.mat("cream")); b.position.set(-0.9 + (i % 3) * 0.9, 0.22 + Math.floor(i / 3) * 0.7, 0); g.add(b); } });
  const sortPos = post.W(3.4, 1.0).setY(0);
  { const scale = new THREE.Mesh(K.roundBox(0.6, 0.12, 0.5, 0.04, 1, 1), K.mat("iron")); scale.position.set(1.6, 1.12, -0.8); post.g.add(scale); }

  const cafe = T.shop(17, -4, -Math.PI / 2, { w: 10, d: 8, wall: 0xcfe6f2, roof: "roofTeal", sign: ["Tidepool Café", "Fresh bakes daily"], signBg: "#1f8f8a", awning: ["#1fb3b0", "#f8f6f0"] });
  T.counter(cafe, -0.5, -1.2, 5);
  T.shelf(cafe, 0, -3.6, 5, 0, (g) => { for (let i = 0; i < 8; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 10), keep(new THREE.MeshStandardMaterial({ color: [0xf2b632, 0xe2453c, 0x8a5ad8, 0x2fa86a][i % 4], roughness: 0.4 }))); j.position.set(-2 + (i % 4) * 1.3, 0.95 + Math.floor(i / 4) * 0.7, 0); g.add(j); } });
  const pantry = T.shelf(cafe, 4.4, 1.6, 2.6, -Math.PI / 2);
  const pantryPos = cafe.W(3.9, 1.6).setY(0);
  const pantryStock = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(K.roundBox(0.45, 0.38, 0.4, 0.06, 1, 1), K.mat("cream")); m.position.set(-0.9 + (i % 3) * 0.9, 0.3 + Math.floor(i / 3) * 0.7, 0); m.visible = false; m.userData.anim = true; pantry.add(m); pantryStock.push(m); }
  for (const [lx, lz] of [[-3, 2], [1.5, 2.2]]) { cafe.mesh(K.lathe([[0.001, 0], [0.3, 0], [0.06, 0.1], [0.05, 0.72], [0.45, 0.74], [0.45, 0.78], [0.001, 0.78]], 16), K.mat("iron"), lx, 0, lz); const p = cafe.W(lx, lz); phys.cyl(new V(p.x, 0, p.z), 0.45, 0.8); }
  // café terrace (outside, on the square side)
  for (const [x, z] of [[10.8, -7.6], [10.8, -0.6]]) { mesh(K.lathe([[0.001, 0], [0.3, 0], [0.06, 0.1], [0.05, 0.72], [0.5, 0.74], [0.5, 0.78], [0.001, 0.78]], 16), "iron", x, 0, z); phys.cyl(new V(x, 0, z), 0.5, 0.8); const um = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 10, 1, true), keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex("#1fb3b0", "#f8f6f0", 10)), side: THREE.DoubleSide, roughness: 0.7 }))); um.position.set(x, 2.4, z); add(um); mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), "iron", x, 1.2, z); }

  const goods = T.shop(-17, 14, Math.PI / 2, { w: 9, d: 7, wall: 0xf6d6dc, roof: "roofBlue", sign: ["Harbor Home Goods", "Seaside decor"], signBg: "#3554b0", awning: ["#3554b0", "#f8f6f0"] });
  T.counter(goods, -2.6, -2.0, 2.4);
  const COVE_DECOR = DECOR.filter((d) => d.cove);
  COVE_DECOR.forEach((d, i) => { const it = buildDecor(d.id); const lx = -1.0 + (i % 2) * 2.6, lz = i < 2 ? -1.8 : 1.0; const pl = new THREE.Mesh(K.roundBox(1.5, 0.2, 1.3, 0.05, 1, 1), K.mat("marble")); pl.position.set(lx, 0.1, lz); goods.g.add(pl); it.position.set(lx, 0.2, lz); it.scale.setScalar(0.7); it.rotation.y = 0.4; goods.g.add(it); goods.box(lx, 0.6, lz, 1.5, 1.2, 1.3); });
  const goodsCounterPos = goods.W(-2.6, -0.9).setY(0);

  const shopW = T.shop(17, 14, -Math.PI / 2, { w: 9, d: 6, wallMat: K.mat("wood"), roof: "roofRed", open: true, sign: ["The Workshop", "Repairs · Boats · Odd jobs"], signBg: "#6b4529" });
  T.counter(shopW, 0, -1.6, 4.6);
  { const hull = new THREE.Mesh(K.roundBox(1.4, 0.7, 3.2, 0.35, 3, 2), K.mat("wood")); hull.position.set(-2.8, 0.55, 0.6); hull.rotation.y = 0.2; shopW.g.add(hull); shopW.box(-2.8, 0.55, 0.6, 1.5, 1.1, 3.2); for (let i = 0; i < 5; i++) { const tl = new THREE.Mesh(K.roundBox(0.08, 0.6, 0.04, 0.02, 1, 1), K.mat("iron")); tl.position.set(-1.6 + i * 0.7, 2.0, -2.82); shopW.g.add(tl); } }
  const clothPos = shopW.W(0.8, -1.6).setY(1.1);
  const cloth = new THREE.Mesh(K.roundBox(0.4, 0.06, 0.3, 0.03, 1, 1), keep(new THREE.MeshStandardMaterial({ color: 0x8fd0ff, emissive: 0x3aa0ff, emissiveIntensity: 0.4 }))); cloth.position.copy(clothPos); cloth.userData.anim = true; root.add(cloth);

  // ---------- cottages on Shell Lane (parcel addresses) ----------
  const WALLS = [0xf8e6c8, 0xd6eef8, 0xfbd8dc, 0xdcf2d4, 0xfff0b8, 0xe8dcf8], ROOFS = ["roofBlue", "roofRed", "roofTeal", "roofRed", "roofBlue", "roofTeal"];
  const doorMats = [0x2f6fe0, 0xe2453c, 0x1fb3b0, 0xf2b632, 0x8a5ad8, 0x2fa86a].map((c) => keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })));
  const SPOTS = [[30, -24, 0], [42, -24, 0], [54, -24, 0], [30, -4, Math.PI], [42, -4, Math.PI], [54, -4, Math.PI]];
  const mailboxes = J.HOUSES.map((h, i) => {
    const [x, z, ry] = SPOTS[i], F = T.cottage(x, z, ry, { wall: WALLS[i], roof: ROOFS[i], doorMat: doorMats[i] });
    const pos = T.mailbox(F, -2.4, 5.1, [0x2f6fe0, 0xe2453c, 0x1fb3b0, 0xf2b632, 0x8a5ad8, 0x2fa86a][i], h.n, h.name);
    for (const sx of [-1, 1]) { const p = F.W(sx * 2.4, 3.2); scatter.add("cflw" + (i % 3), () => K.flowerParts([0xff8ed1, 0xffd23a, 0xff8a3a][i % 3], 3 + i % 3), p.x, 0, p.z, i, 1.4); }
    // picket fence along the front garden
    for (let k = -6; k <= 6; k++) if (Math.abs(k) > 1) { const p = F.W(k * 0.5, 4.6); scatter.add("picket", () => [{ geo: K.merge([K.place(K.roundBox(0.1, 0.8, 0.05, 0.02, 1, 1), 0, 0.4, 0), K.place(K.roundBox(0.5, 0.06, 0.04, 0.01, 1, 1), 0, 0.55, -0.04)]), mat: K.mat("cream") }], p.x, 0, p.z, ry); }
    return { house: h, pos };
  });

  // ---------- your cottage (door leads to your own home) ----------
  const myF = T.cottage(-31, -35, Math.PI / 2, { wall: 0xfff6e6, roof: "roofTeal", doorMat: keep(new THREE.MeshStandardMaterial({ color: 0x1fb3b0, roughness: 0.5, emissive: 0x0a4040, emissiveIntensity: 0.3 })) });
  const myDoor = myF.W(0, 3.2).setY(0);
  { const s = K.signpost(["Your Cove Cottage", "Press E to go inside"], { w: 2.4, h: 0.8, postH: 1.2, sizes: [44, 28], bg: "#1f8f8a" }); const p = myF.W(2.6, 4.2); s.position.set(p.x, 0, p.z); s.rotation.y = Math.PI / 2 - 0.4; root.add(s); }

  // ---------- park: pond, pump, flower beds, tool shed, trees ----------
  const POND = new V(-48, 0, -4);
  {
    const rim = K.lathe([[4.6, 0], [5.6, 0], [5.6, 0.35], [5.1, 0.42], [4.6, 0.2]], 40); mesh(rim, "ashlar", POND.x, ground(POND.x, POND.z) - 0.05, POND.z);
    const pw = mesh(new THREE.CircleGeometry(4.8, 40).rotateX(-Math.PI / 2), keep(K.mat("water").clone()), POND.x, ground(POND.x, POND.z) + 0.2, POND.z, 0, false); pw.userData.anim = true;
    phys.cyl(new V(POND.x, ground(POND.x, POND.z) - 1, POND.z), 5.5, 1.4, { surface: "stone" });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const lp = mesh(new THREE.CircleGeometry(0.45, 12).rotateX(-Math.PI / 2), keep(new THREE.MeshStandardMaterial({ color: 0x4f9a3e, roughness: 0.8 })), POND.x + Math.cos(a) * 3.2, ground(POND.x, POND.z) + 0.22, POND.z + Math.sin(a) * 2.6, 0, false); lp.userData.anim = true; }
  }
  const pumpPos = new V(-41.6, ground(-41.6, -4), -4);
  { const g = new THREE.Group(); g.position.copy(pumpPos); root.add(g); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.2, 12).translate(0, 0.6, 0), keep(new THREE.MeshStandardMaterial({ color: 0x2f6a4a, roughness: 0.4, metalness: 0.5 }))); body.castShadow = true; g.add(body); const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 8).rotateZ(Math.PI / 2).translate(-0.35, 1.0, 0), body.material); g.add(spout); const handle = new THREE.Mesh(K.roundBox(0.7, 0.07, 0.07, 0.02, 1, 1), K.mat("iron")); handle.position.set(0.3, 1.3, 0); handle.rotation.z = -0.4; g.add(handle); phys.cyl(pumpPos.clone(), 0.3, 1.3); }
  const BED_POS = { "bed-a": [-36, -9], "bed-b": [-40, 13], "bed-c": [-56, 12], "bed-d": [-61, -10], "bed-e": [-47, -16] };
  const beds = {}; const dryMat = keep(new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 1 }));
  for (const [id, [x, z]] of Object.entries(BED_POS)) {
    const y = ground(x, z), g = new THREE.Group(); g.position.set(x, y, z); root.add(g);
    const frameM = new THREE.Mesh(K.roundBox(3.2, 0.4, 1.8, 0.08, 1, 1), K.mat("woodDark")); frameM.position.y = 0.2; frameM.castShadow = true; g.add(frameM);
    const soil = new THREE.Mesh(K.roundBox(2.9, 0.1, 1.5, 0.04, 1, 1), dryMat); soil.position.y = 0.38; soil.userData.anim = true; g.add(soil);
    const dry = new THREE.Group(); dry.userData.anim = true; g.add(dry); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 5), dryMat); s.position.set(-1.1 + k * 0.45, 0.55, (k % 2 - 0.5) * 0.6); s.rotation.z = (k % 2 ? 0.5 : -0.5); dry.add(s); }
    const bloom = new THREE.Group(); bloom.userData.anim = true; bloom.visible = false; g.add(bloom);
    const fp = K.flowerParts([0xff6fa8, 0xffd23a, 0xff8a3a, 0x8ab8ff, 0xf4f1ea][Object.keys(beds).length], 11 + Object.keys(beds).length)[0];
    for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(fp.geo, fp.mat); f.position.set(-0.95 + k * 0.95, 0.38, 0); f.scale.setScalar(1.6); bloom.add(f); }
    boxC(x, y + 0.2, z, 3.2, 0.4, 1.8);
    beds[id] = { id, pos: new V(x, y, z), soil, dry, bloom, grow: 0 };
  }
  const LITTER_POS = { l1: [-34, 0], l2: [-44, 9], l3: [-55, 2], l4: [-63, -2], l5: [-37, 17], l6: [-54, -14], l7: [-30, 11], l8: [-59, 17] };
  const litter = {}; const litMat = [keep(new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 })), keep(new THREE.MeshStandardMaterial({ color: 0xc8443a, roughness: 0.4, metalness: 0.6 })), keep(new THREE.MeshStandardMaterial({ color: 0x9fd8b0, roughness: 0.2, transparent: true, opacity: 0.8 }))];
  Object.entries(LITTER_POS).forEach(([id, [x, z]], i) => { const geo = i % 3 === 0 ? K.blob(0.13, 1, 0.3, i + 2, 0.8) : i % 3 === 1 ? new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10).rotateZ(Math.PI / 2) : new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8).rotateZ(Math.PI / 2 - 0.2); const m = mesh(geo, litMat[i % 3], x, ground(x, z) + 0.1, z, i); m.visible = false; m.userData.anim = true; litter[id] = { id, mesh: m, pos: new V(x, ground(x, z), z) }; });
  const shedPos = new V(-29.5, 0, -16);
  { const F = T.frame(-31.5, 0, -16, Math.PI / 2); F.mesh(K.roundBox(3.4, 2.6, 3.0, 0.06, 1, 1), K.mat("wood"), 0, 1.3, 0); F.box(0, 1.3, 0, 3.4, 2.6, 3.0); T.gableRoof(F, 3.4, 3.0, 2.6, 1.1, K.mat("roofRed"), K.mat("wood"), 0.3); F.mesh(K.roundBox(1.2, 1.9, 0.08, 0.04, 1, 1), K.mat("woodDark"), 0, 0.95, 1.52); const s = signMesh(["Tool Shed"], 1.6, 0.4, { bg: "#6b4529", sizes: [80] }); s.position.set(0, 2.25, 1.53); F.g.add(s); shedPos.y = F.cy; }
  // carried tools (shown in the shed when not in use)
  const canMat = keep(new THREE.MeshStandardMaterial({ color: 0x2fa86a, roughness: 0.4, metalness: 0.4 }));
  const can = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.3, 14), canMat); can.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.42, 8).rotateZ(-0.9).translate(0.24, 0.07, 0), canMat); can.add(sp); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 14, Math.PI).translate(0, 0.15, 0), canMat); can.add(hd); }
  const grab = new THREE.Group(); { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6).translate(0, -0.35, 0), K.mat("iron")); grab.add(st); const cl = new THREE.Mesh(K.roundBox(0.12, 0.08, 0.05, 0.02, 1, 1), keep(new THREE.MeshStandardMaterial({ color: 0xf2b632 }))); cl.position.y = -0.82; grab.add(cl); }
  for (const o of [can, grab]) { o.userData.anim = true; o.traverse((q) => { if (q.isMesh) q.castShadow = true; }); }
  const parkToolsAtShed = () => { root.add(can); can.position.set(shedPos.x + 0.6, shedPos.y + 0.2, shedPos.z + 1.0); can.rotation.set(0, 0, 0); root.add(grab); grab.position.set(shedPos.x + 0.6, shedPos.y + 0.95, shedPos.z - 0.6); grab.rotation.set(0, 0, 0.15); };
  parkToolsAtShed();

  // park trees, bushes, benches, lamps
  {
    const clear = (x, z) => { if (Math.abs(z - 5) < 3.5 && x > -64) return false; if (Math.hypot(x + 31, z + 35) < 7.5) return false; if (Math.hypot(x - POND.x, z - POND.z) < 8) return false; for (const [bx, bz] of Object.values(BED_POS)) if (Math.hypot(x - bx, z - bz) < 4) return false; for (const [lx, lz] of Object.values(LITTER_POS)) if (Math.hypot(x - lx, z - lz) < 2.5) return false; if (Math.hypot(x - shedPos.x, z - shedPos.z) < 5) return false; if (Math.hypot(x + 58, z + 46) < 4) return false; return true; };
    let n = 0; for (let k = 0; k < 400 && n < Math.round(34 * Q.foliage + 10); k++) { const x = -70 + hash(k, 1) * 42, z = -30 + hash(k, 2) * 50; if (x > -28 && z > -20) continue; if (!clear(x, z)) continue; tree(x, z, ["oak", "blossom", "lime"][k % 3], 0.85 + hash(k, 3) * 0.35, 1 + (k % 3)); n++; }
    for (let k = 0; k < Math.round(30 * Q.foliage); k++) { const x = -68 + hash(k, 5) * 40, z = -26 + hash(k, 6) * 46; if (!clear(x, z)) continue; scatter.add("bush" + (k % 2), () => K.bushParts([0x5fae46, 0x4c9636][k % 2], 3 + (k % 2)), x, ground(x, z), z, k, 0.9 + hash(k, 7) * 0.5); }
    for (const [x, z, r] of [[-40, 1.5, 0], [-54, 1.5, 0], [-46, 8.5, Math.PI]]) { scatter.add("bench", K.benchParts, x, ground(x, z), z, r); boxC(x, ground(x, z) + 0.45, z, 2.0, 0.9, 0.7, r); }
    for (const x of [-20, -34, -48, -60]) { scatter.add("lamp", K.lampParts, x, ground(x, 8), 8); phys.cyl(new V(x, ground(x, 8), 8), 0.2, 3.5); }
    const gate = K.archFrame(3.2, 4.2, 0.6, { stone: "ashlar", gem: 0x5fc05a }); gate.position.set(-24, 0, 5); gate.rotation.y = Math.PI / 2; root.add(gate); boxC(-24, 2, 3.05, 0.8, 4, 0.8); boxC(-24, 2, 6.95, 0.8, 4, 0.8);
    const sg = K.signpost(["Seabreeze Park"], { w: 2.4, h: 0.6, postH: 1.6, sizes: [70] }); sg.position.set(-22, 0, 9.5); sg.rotation.y = Math.PI / 2; root.add(sg);
  }

  // ---------- kite hill (NW): stepping rocks up to a tree platform ----------
  // A chain of four stepping rocks (each about 0.95 m higher than the last) leads up to a tree platform.
  // Five rocks spiral up around the tree, each 0.9 m above the last (first one 0.9 m above where you jump from).
  const HILL = new V(-58, 0, -46), HT = ground(HILL.x, HILL.z), GA = ground(HILL.x + 7.2, HILL.z);
  const ROCKS = []; { let top = GA + 0.9; for (let i = 0; i < 5; i++) { const a = i * 0.55, d = [5.6, 5.1, 4.6, 4.2, 3.8][i], x = HILL.x + Math.cos(a) * d, z = HILL.z + Math.sin(a) * d; top = Math.max(top, ground(x, z) + 0.35); ROCKS.push([x, z, top, 1.15 - i * 0.04]); top += 0.9; } }
  const PLAT = ROCKS[4][2] + 0.9;
  const kitePos = new V(HILL.x + 0.6, PLAT + 1.5, HILL.z + 0.4);
  {
    tree(HILL.x - 1.2, HILL.z - 1.2, "oak", 1.45, 2);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.25, 18), K.mat("wood")); plat.position.set(HILL.x, PLAT - 0.12, HILL.z); add(plat); phys.cyl(new V(HILL.x, PLAT - 0.26, HILL.z), 2.0, 0.26, { surface: "wood" });
    for (const a of [0.3, 2.4, 4.5]) mesh(new THREE.CylinderGeometry(0.1, 0.1, PLAT - HT + 0.5, 6), "woodDark", HILL.x + Math.cos(a) * 1.7, (PLAT + HT - 0.5) / 2, HILL.z + Math.sin(a) * 1.7);
    ROCKS.forEach(([x, z, top, r], i) => { const y = ground(x, z) - 0.3, hgt = top - y; mesh(K.cliffRock(r, hgt, 31 + i), "cliff", x, y, z); phys.cyl(new V(x, y, z), r * 0.92, hgt, { surface: "stone" }); });
  }
  const kite = new THREE.Group(); kite.userData.anim = true; root.add(kite); kite.position.copy(kitePos);
  { const sh = new THREE.Shape(); sh.moveTo(0, 0.55); sh.lineTo(0.38, 0); sh.lineTo(0, -0.75); sh.lineTo(-0.38, 0); sh.closePath(); const km = new THREE.Mesh(new THREE.ShapeGeometry(sh), keep(new THREE.MeshStandardMaterial({ color: 0xff4f8a, side: THREE.DoubleSide, emissive: 0x6a1030, emissiveIntensity: 0.3 }))); km.castShadow = true; kite.add(km); const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 4).translate(0, -1.35, 0), K.mat("cream")); kite.add(tail); for (let i = 0; i < 3; i++) { const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), keep(new THREE.MeshStandardMaterial({ color: 0xffd23a }))); bow.position.y = -0.95 - i * 0.3; kite.add(bow); } kite.rotation.z = 0.5; }

  // ---------- harbour: quay curb, pier, boats, crates, fish stall ----------
  {
    const quay = mesh(K.roundBox(62, 3.6, 0.8, 0.1, 1, 1), "ashlarGrey", -43, -1.75, QUAY_EDGE + 0.4); quay.castShadow = false;
    const side = mesh(K.roundBox(0.8, 3.6, 12, 0.1, 1, 1), "ashlarGrey", -12.4, -1.75, QUAY_EDGE + 6); side.castShadow = false;
    for (const [x0, x1] of [[-74, -28], [-24, -12]]) boxC((x0 + x1) / 2, 0.35, QUAY_EDGE + 0.25, x1 - x0, 0.7, 0.5); // curb (jumpable, keeps you from wandering off)
    for (let x = -70; x <= -14; x += 6) if (Math.abs(x + 26) > 3) { mesh(K.lathe([[0.001, 0], [0.22, 0], [0.2, 0.45], [0.28, 0.55], [0.001, 0.6]], 12), "iron", x, 0.04, QUAY_EDGE - 0.2); }
    // pier
    const deck = new THREE.PlaneGeometry(4, 26).rotateX(-Math.PI / 2); K.uvScale(deck, 2, 13); mesh(deck, "wood", -26, 0.32, QUAY_EDGE + 13, 0, false);
    mesh(K.roundBox(4, 0.3, 26, 0.04, 1, 1), "woodDark", -26, 0.15, QUAY_EDGE + 13, 0, true);
    boxC(-26, 0.15, QUAY_EDGE + 13, 4, 0.34, 26, 0, { surface: "wood" });
    for (let z = QUAY_EDGE + 1; z <= QUAY_EDGE + 26; z += 3) for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(0.14, 0.14, 4, 8), "woodDark", -26 + sx * 2.1, -1.3, z);
    for (const sx of [-1, 1]) { mesh(K.roundBox(0.12, 0.12, 26, 0.03, 1, 1), "woodDark", -26 + sx * 1.95, 1.2, QUAY_EDGE + 13); boxC(-26 + sx * 2.05, 0.9, QUAY_EDGE + 13, 0.2, 1.4, 26); for (let z = QUAY_EDGE + 1; z <= QUAY_EDGE + 26; z += 2) mesh(K.roundBox(0.1, 0.9, 0.1, 0.02, 1, 1), "woodDark", -26 + sx * 1.95, 0.75, z); }
    mesh(K.roundBox(4, 0.12, 0.12, 0.03, 1, 1), "woodDark", -26, 1.2, QUAY_EDGE + 26); boxC(-26, 0.9, QUAY_EDGE + 26.1, 4, 1.4, 0.2);
    // moored boats bobbing
    const hullCols = [0xf4f1ea, 0x2f6fe0, 0xe2453c, 0x1fb3b0];
    for (const [x, z, r] of [[-33, 46, 0.1], [-19, 52, -0.15], [-45, 44, 0.3], [-58, 47, -0.2]]) {
      const g = new THREE.Group(); g.position.set(x, SEA_Y, z); g.rotation.y = r; g.userData.anim = true; root.add(g);
      const hull = new THREE.Mesh(K.roundBox(2.6, 1.1, 7.2, 0.45, 2, 2), keep(new THREE.MeshStandardMaterial({ color: hullCols[Math.abs(x) % 4], roughness: 0.5 }))); hull.position.y = 0.3; hull.castShadow = true; g.add(hull);
      const stripe = new THREE.Mesh(K.roundBox(2.64, 0.16, 7.0, 0.06, 1, 1), K.mat("navy")); stripe.position.y = 0.55; g.add(stripe);
      const cab = new THREE.Mesh(K.roundBox(1.8, 1.0, 2.0, 0.15, 1, 1), K.mat("cream")); cab.position.set(0, 1.3, -0.8); cab.castShadow = true; g.add(cab);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5, 6), K.mat("woodDark")); mast.position.set(0, 3.2, 1.2); g.add(mast);
      boxC(x, 0, z, 2.6, 2.4, 7.2, r);
      const ph = x * 0.37; anims.push((t) => { g.position.y = SEA_Y - 0.1 + Math.sin(t * 1.1 + ph) * 0.12; g.rotation.z = Math.sin(t * 0.8 + ph) * 0.04; });
    }
    // fish stall (Pell)
    const F = T.frame(-18, 0, 33.5, Math.PI);
    T.counter(F, 0, 0, 3.2);
    for (const sx of [-1.7, 1.7]) F.mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 6), K.mat("woodDark"), sx, 1.3, 0.6);
    T.awning(F, 4, 0, 2.7, -0.2, "#1f4f7a", "#f8f6f0");
    const s = signMesh(["Pell's Catch"], 2.2, 0.5, { bg: "#1f4f7a", sizes: [80] }); s.position.set(0, 2.15, 0.45); F.g.add(s);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(K.blob(0.16, 1, 0.1, i + 3, 0.5).scale(2.2, 1, 1), keep(new THREE.MeshStandardMaterial({ color: [0x9fb8d8, 0xe9853a, 0xc9c4cf, 0xf2b632][i], roughness: 0.3, metalness: 0.3 }))); f.position.set(-1.1 + i * 0.7, 1.15, 0); F.g.add(f); }
    for (const x of [-60, -44, -32, -14, 4, 22, 36]) { scatter.add("lamp", K.lampParts, x, 0.04, 29.6); phys.cyl(new V(x, 0, 29.6), 0.2, 3.5); }
  }
  // café supply pickup points
  const PICKUPS = {
    milk: { pos: new V(-44, 0, 35), label: "Pick up a milk crate" },
    flour: { pos: new V(33, 0, 19.2), label: "Pick up a flour sack" },
    berries: { pos: new V(8.6, 0, -40), label: "Pick up a berry basket" },
  };
  const crateMat = keep(new THREE.MeshStandardMaterial({ color: 0x3f7fd0, roughness: 0.6 })), sackMat = keep(new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 1 })), basketMat = keep(new THREE.MeshStandardMaterial({ color: 0xb88a50, roughness: 0.9 })), berryMat = keep(new THREE.MeshStandardMaterial({ color: 0x8a2a5a, roughness: 0.4 }));
  const makeItem = (kind) => {
    const g = new THREE.Group();
    if (kind === "milk") { g.add(new THREE.Mesh(K.roundBox(0.6, 0.36, 0.45, 0.04, 1, 1), crateMat)); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 8), K.mat("cream")); b.position.set(-0.18 + (i % 3) * 0.18, 0.2, -0.1 + Math.floor(i / 3) * 0.2); g.add(b); } }
    else if (kind === "flour") { const s = new THREE.Mesh(K.blob(0.3, 2, 0.08, 4, 0.75).scale(1, 1.25, 0.8), sackMat); g.add(s); const tie = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12).rotateX(Math.PI / 2), K.mat("woodDark")); tie.position.y = 0.33; g.add(tie); }
    else { g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.26, 14, 1, true), basketMat)); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), berryMat); b.position.set(Math.cos(i * 2.4) * 0.17 * (i % 3) * 0.6, 0.13 + (i % 2) * 0.04, Math.sin(i * 2.4) * 0.17 * (i % 3) * 0.6); g.add(b); } const h = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 6, 16, Math.PI), basketMat); h.position.y = 0.12; g.add(h); }
    g.traverse((q) => { if (q.isMesh) q.castShadow = true; }); return g;
  };
  // piles at each pickup (decorative stacks)
  for (const [kind, P] of Object.entries(PICKUPS)) for (let i = 0; i < 4; i++) { const it = makeItem(kind); it.position.set(P.pos.x - 0.7 + (i % 2) * 0.75, ground(P.pos.x, P.pos.z) + 0.2 + Math.floor(i / 2) * 0.42, P.pos.z + (i % 2) * 0.1); root.add(it); }
  // market stall (flour) + windmill, farm stand (berries) + berry field
  {
    const F = T.frame(33, 0, 17.5, 0); T.counter(F, 0, 0, 3.6); for (const sx of [-1.9, 1.9]) F.mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.7, 6), K.mat("woodDark"), sx, 1.35, -0.5); T.awning(F, 4.4, 0, 2.8, -0.9, "#f2b632", "#f8f6f0");
    const s = signMesh(["Mill & Market"], 2.4, 0.5, { bg: "#a8741a", sizes: [76] }); s.position.set(0, 2.2, -0.45); F.g.add(s);
    const mill = new THREE.Group(); mill.position.set(44, 0, 12); root.add(mill);
    const tw = new THREE.Mesh(K.lathe([[0.001, 0], [2.4, 0], [1.6, 7.5], [0.001, 7.6]], 8), K.mat("cream")); tw.castShadow = true; mill.add(tw); phys.cyl(new V(44, 0, 12), 2.2, 7.5);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.8, 8), K.mat("roofRed")); cap.position.y = 8.3; mill.add(cap);
    const blades = new THREE.Group(); blades.position.set(0, 7.2, 1.9); blades.userData.anim = true; mill.add(blades);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(K.roundBox(0.7, 4.2, 0.06, 0.02, 1, 1), K.mat("wood")); b.position.y = 2.2; const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; arm.add(b); blades.add(arm); }
    anims.push((t) => { blades.rotation.z = t * 0.6; });
    const F2 = T.frame(11.2, 0, -40, -Math.PI / 2); T.counter(F2, 0, -0.8, 3.0); T.awning(F2, 3.6, 0, 2.6, -1.4, "#8a2a5a", "#f8f6f0"); for (const sx of [-1.6, 1.6]) F2.mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.5, 6), K.mat("woodDark"), sx, 1.25, -1.0);
    const s2 = signMesh(["Berry Farm Stand"], 2.4, 0.5, { bg: "#8a2a5a", sizes: [70] }); s2.position.set(0, 2.1, -0.95); F2.g.add(s2);
    for (let r = 0; r < 5; r++) for (let k = 0; k < Math.round(9 * Q.foliage + 3); k++) { const x = 18 + k * (22 / Math.round(9 * Q.foliage + 3)), z = -48 + r * 3.2; scatter.add("berrybush", () => K.bushParts(0x3f8a3a, 9), x, 0, z, k, 0.75); }
    for (let r = 0; r < 5; r++) mesh(new THREE.PlaneGeometry(24, 1.4).rotateX(-Math.PI / 2), "soil", 29, 0.03, -48 + r * 3.2, 0, false);
  }

  // ---------- beach + lighthouse ----------
  {
    const umb = [[6, 36, "#e2453c"], [18, 38, "#1fb3b0"], [30, 35, "#f2b632"], [44, 37, "#8a5ad8"]];
    for (const [x, z, c] of umb) { const y = ground(x, z); mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6), "iron", x, y + 1.25, z); const u = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.55, 10, 1, true), keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex(c, "#f8f6f0", 10)), side: THREE.DoubleSide, roughness: 0.7 }))); u.position.set(x, y + 2.55, z); add(u); phys.cyl(new V(x, y, z), 0.1, 2.5); const tw = mesh(new THREE.PlaneGeometry(1.0, 2.0).rotateX(-Math.PI / 2), keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex(c, "#f8f6f0", 6)), roughness: 0.9 })), x + 1.2, y + 0.04, z + 0.6, 0.3, false); tw.receiveShadow = true; }
    for (const [x, z, r] of [[12, 42, 0.4], [38, 43, -0.6], [-6, 39, 1.2]]) { const y = ground(x, z); const log = mesh(new THREE.CylinderGeometry(0.25, 0.3, 3.5, 8).rotateZ(Math.PI / 2), "bark", x, y + 0.2, z, r); log.castShadow = true; boxC(x, y + 0.2, z, 3.5, 0.5, 0.6, r); }
    for (let k = 0; k < Math.round(16 * Q.foliage); k++) { const x = -8 + hash(k, 9) * 70, z = 29.5 + hash(k, 10) * 2.5; scatter.add("dune-grass", () => K.tuftParts(0xc8c07a, 12), x, ground(x, z), z, k, 1.4); }
    // lighthouse on the headland
    const LX = 63, LZ = 40, LY = ground(LX, LZ);
    const tex = keep(stripeTex("#e2453c", "#f8f6f0", 2, 64)); tex.rotation = Math.PI / 2; tex.repeat.set(1, 3);
    const tower = mesh(new THREE.CylinderGeometry(2.0, 2.8, 15, 20), keep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })), LX, LY + 7.5, LZ); tower.castShadow = true; phys.cyl(new V(LX, LY, LZ), 2.8, 15);
    mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.3, 20), "iron", LX, LY + 15.1, LZ);
    const lampMat = keep(new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffc860, emissiveIntensity: 0.25, roughness: 0.2 }));
    const lamp = mesh(new THREE.CylinderGeometry(1.5, 1.5, 2.0, 16), lampMat, LX, LY + 16.3, LZ); lamp.userData.anim = true;
    mesh(new THREE.ConeGeometry(2.0, 1.8, 16), "roofRed", LX, LY + 18.2, LZ);
    mesh(K.roundBox(1.2, 2.1, 0.2, 0.05, 1, 1), "woodDark", LX - 2.55, LY + 1.05, LZ, Math.PI / 2 - 0.15);
    const beamMat = keep(new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.4, 40, 16, 1, true).rotateZ(Math.PI / 2).translate(-20, 0, 0), beamMat); beam.position.set(LX, LY + 16.3, LZ); beam.userData.anim = true; root.add(beam);
    lighthouseParts.lampMat = lampMat; lighthouseParts.beam = beam; lighthouseParts.beamMat = beamMat;
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, x = LX + Math.cos(a) * 6.5, z = LZ + Math.sin(a) * 6.5; const r = mesh(K.blob(1.2, 2, 0.2, k + 20, 0.6), "cliff", x, ground(x, z) - 0.2, z); r.scale.setScalar(0.8 + hash(k, 4) * 0.8); }
  }
  // town greenery + edge trees
  for (let k = 0; k < 40; k++) { const side = k % 4; const x = side === 0 ? -72 + hash(k, 1) * 3 : side === 1 ? 71 + hash(k, 1) * 3 : -70 + hash(k, 2) * 140, z = side < 2 ? -56 + hash(k, 3) * 78 : -58 + hash(k, 4) * 4; if (Math.abs(x) < 6 && z < -50) continue; tree(x, z, side === 1 ? "lime" : "oak", 1 + hash(k, 5) * 0.4, 1 + (k % 3)); }
  for (const [x, z] of [[8, -24], [-9, -24], [8, -44], [-9, -44], [64, -14], [20, 24.6], [-8, 24.6]]) { scatter.add("lamp", K.lampParts, x, ground(x, z), z); phys.cyl(new V(x, ground(x, z), z), 0.2, 3.5); }
  for (const [x, z] of [[14, -30], [64, -30], [64, 4], [8, 17], [-9, 21], [-9, -3]]) tree(x, z, "blossom", 1.0, 3);
  // invisible boundary (the beach one stands in knee-deep water)
  for (const [x, z, w, d] of [[0, -61, 160, 2], [-76, 0, 2, 130], [76, 0, 2, 130], [31, 44.5, 90, 2], [-12.6, 41.5, 0.6, 6]]) boxC(x, 4, z, w, 14, d, 0, { noCamera: true });

  // ---------- return portal (north end of the main street) ----------
  const portalPos = new V(0, 0, -56);
  {
    const arch = K.archFrame(4.2, 5.8, 1.0, { stone: "ashlar", gem: 0x37d6c6 }); arch.position.copy(portalPos); root.add(arch);
    const glowMat = keep(new THREE.MeshBasicMaterial({ color: 0x7ff2ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); // seen from the town side only, so it never hazes the view from behind
    const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(2.1, 3.7); s.absarc(0, 3.7, 2.1, 0, Math.PI, false); s.lineTo(-2.1, 0);
    const glow = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), glowMat); glow.position.set(0, 0.05, -56); glow.userData.anim = true; root.add(glow);
    anims.push((t) => { glowMat.opacity = 0.45 + Math.sin(t * 2.4) * 0.12; });
    boxC(-2.45, 2.5, -56, 0.8, 5, 1.2); boxC(2.45, 2.5, -56, 0.8, 5, 1.2);
    const sg = K.signpost(["Cove Life", "Portal to Aurora Junction"], { w: 3.0, h: 1.0, sizes: [56, 30], bg: "#1f4f7a" }); sg.position.set(5, 0, -52.5); sg.rotation.y = -0.3; root.add(sg);
  }

  // ---------- sea shells (8 collectibles) ----------
  const SHELLS = [["s1", 9, 40.5], ["s2", 27, 39.5], ["s3", 50, 34], ["s4", -26, 63], ["s5", -54, 7.6], ["s6", HILL.x + 1.0, HILL.z + 1.0], ["s7", 22, 18.8], ["s8", 24, -50.5]];
  const shellMat = keep(new THREE.MeshStandardMaterial({ color: 0xffd2c4, emissive: 0xff9a7a, emissiveIntensity: 0.5, roughness: 0.5 }));
  const shellGeo = (() => { const g = new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), r = 1 + Math.abs(Math.sin(a * 5)) * 0.1; p.setXYZ(i, x * r, p.getY(i) * 0.7, z * r * 0.85); } g.computeVertexNormals(); return g; })();
  const shells = SHELLS.map(([id, x, z]) => { const y = id === "s4" ? 0.7 : id === "s6" ? PLAT + 0.4 : ground(x, z) + 0.35; const m = new THREE.Mesh(shellGeo, shellMat); m.position.set(x, y, z); m.castShadow = true; m.userData.anim = true; root.add(m); const taken = state.cove.shells.includes(id); m.visible = !taken; return { id, mesh: m, pos: new V(x, y, z), taken }; });

  // ---------- townsfolk ----------
  const lk = (o) => Object.assign({ body: "standard", skin: 2, face: "smile", hairColor: 1, hair: "hair-short", top: "top-tee", topColor: 0, bottom: "bottom-jeans", bottomColor: 0, shoes: "shoes-sneakers", shoesColor: 0, hat: "hat-none", hatColor: 0, glasses: "glasses-none", back: "back-none", backColor: 0, neck: "neck-none" }, o);
  const rosaP = post.W(0, -2.2), theoP = cafe.W(-0.5, -2.6);
  const NPC_DEFS = [
    { key: "rosa", name: "Rosa", role: "Postmaster", speed: 1.0, talkRadius: 3.6, look: lk({ body: "slim", skin: 4, face: "joy", hair: "hair-bun", hairColor: 0, top: "top-jacket", topColor: 1, bottom: "bottom-joggers", bottomColor: 8, glasses: "glasses-round" }), route: [[rosaP.x, rosaP.z - 1.6, 6, "look"], [rosaP.x, rosaP.z + 1.6, 5, "tend"]] },
    { key: "theo", name: "Theo", role: "Café owner", speed: 1.0, talkRadius: 3.6, look: lk({ body: "sturdy", skin: 6, face: "grin", hair: "hair-curly", hairColor: 0, top: "top-tee", topColor: 7, bottom: "bottom-cargo", bottomColor: 10, neck: "neck-scarf" }), route: [[theoP.x, theoP.z - 1.8, 5, "look"], [theoP.x, theoP.z + 1.4, 6, "tend"]] },
    { key: "hazel", name: "Hazel", role: "Park keeper", speed: 1.2, look: lk({ body: "standard", skin: 1, face: "calm", hair: "hair-ponytail", hairColor: 5, top: "top-flannel", topColor: 2, bottom: "bottom-cargo", bottomColor: 10, shoes: "shoes-boots", shoesColor: 10, hat: "hat-sun", hatColor: 3 }), route: [[-33, 1.5, 6, "look"], [-44, 1.5, 4, "tend"], [-38, 1.5, 3, "look"]] },
    { key: "pell", name: "Pell", role: "Fisher", speed: 1.0, look: lk({ body: "sturdy", skin: 3, face: "calm", hair: "hair-buzz", hairColor: 7, top: "top-sweater", topColor: 11, bottom: "bottom-jeans", bottomColor: 8, shoes: "shoes-boots", shoesColor: 6, hat: "hat-beanie", hatColor: 8 }), route: [[-18, 31.2, 7, "look"], [-24, 32, 4, "look"], [-26, 37, 5, "look"], [-21, 31.6, 3, "tend"]] },
    { key: "marina", name: "Marina", role: "Lighthouse keeper", speed: 1.0, look: lk({ body: "standard", skin: 5, face: "curious", hair: "hair-long", hairColor: 7, top: "top-sweater", topColor: 8, bottom: "bottom-jeans", bottomColor: 11, shoes: "shoes-boots", shoesColor: 10, glasses: "glasses-round" }), route: [[57.5, 36.5, 7, "look"], [58.5, 41, 5, "look"]] },
    { key: "wren", name: "Wren", role: "Kite flyer", speed: 2.0, look: lk({ body: "slim", skin: 7, face: "joy", hair: "hair-bob", hairColor: 2, top: "top-hoodie", topColor: 5, bottom: "bottom-shorts", bottomColor: 6, shoes: "shoes-hightops", shoesColor: 3, back: "back-pack", backColor: 3 }), route: [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2; return [Math.cos(a) * 6.6, 5 + Math.sin(a) * 6.6, i % 4 === 0 ? 3 : 0, "look"]; }) },
  ];
  const npcs = {}; for (const d of NPC_DEFS) npcs[d.key] = new NPC(ctx, Object.assign({ ground, onTalk: () => talkTo(d.key) }, d));
  // "!" bubbles over people who have something for you
  const bubbleTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#ffc23a"; x.beginPath(); x.arc(64, 58, 50, 0, 7); x.fill(); x.beginPath(); x.moveTo(50, 100); x.lineTo(64, 124); x.lineTo(78, 100); x.fill(); x.fillStyle = "#3a2410"; x.font = "bold 80px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("!", 64, 62); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return keep(t); })();
  const bubbleMat = keep(new THREE.SpriteMaterial({ map: bubbleTex, depthTest: true, transparent: true }));
  const bubbles = {}; for (const k of Object.keys(npcs)) { const s = new THREE.Sprite(bubbleMat); s.scale.set(0.7, 0.7, 1); s.userData.anim = true; s.visible = false; root.add(s); bubbles[k] = s; }

  // ---------- jobs, favours, dialogue ----------
  const markers = new MarkerPool(root, own, 8);
  let job = null, runId = "", carried = null;
  const F = { kite: "none", light: "none" }; // favour progress this visit: none → asked → found → done
  const C = () => state.cove;
  if (C().quests.includes("kite")) F.kite = "done";
  if (C().quests.includes("lighthouse")) F.light = "done";
  if (F.kite === "done") kite.visible = false;
  if (F.light === "done") cloth.visible = false;

  function chat(who, text, options) {
    const body = el("div", { class: "chat" }, el("p", {}, text));
    const row = el("div", { class: "row end" });
    for (const o of options) row.append(el("button", { class: "btn " + (o.primary ? "warm" : "ghost"), autofocus: !!o.primary, onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); o.fn && o.fn(); } }, o.label));
    body.append(row);
    ctx.pauseFor(true); ctx.ui.openPanel(who, body, { narrow: true, onClose: () => ctx.pauseFor(false) });
  }
  const newRun = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function resetPark(j) {
    for (const b of Object.values(beds)) { b.grow = 0; b.bloom.visible = false; b.bloom.scale.setScalar(1); b.dry.visible = true; b.soil.material = dryMat; }
    for (const l of Object.values(litter)) l.mesh.visible = !!j && j.litter.includes(l.id);
  }
  function startJob(j) { if (j.kind === "park") resetPark(j); job = j; runId = newRun(); ctx.audio.play("checkpoint"); refreshObjective(); ctx.ui.toast("📋", "Job started", J.objectiveLines(job)[0]); }
  function cancelJob() { dropCarry(); if (job && job.kind === "park") { parkToolsAtShed(); for (const l of Object.values(litter)) l.mesh.visible = false; } job = null; refreshObjective(); }
  function busyWith() { return job ? { parcel: "Rosa's parcel round", park: "Hazel's park job", cafe: "Theo's café order" }[job.kind] : ""; }
  function finishCurrent(who) {
    const paid = state.finishJob(runId, job);
    if (!paid) { ctx.ui.say(who, "Hmm, something's not quite done yet — check your list."); return; }
    const total = paid.reduce((s, r) => s + r.tokens, 0);
    ctx.audio.play("finish"); ctx.avatar.cheer = 2; ctx.particles.ring(ctx.controller.pos.clone(), [0xffd23a, 0x37d6c6, 0xff8ed1]);
    ctx.ui.banner(`Job done! +${total} Lux Tokens`, paid.map((r) => r.label).join(" · "), 2600);
    if (job.kind === "cafe") pantryStock.forEach((m) => (m.visible = false));
    job = null; refreshObjective(); ctx.save("now");
  }
  function talkTo(key) {
    const nick = state.p.nickname, cv = C();
    if (key === "rosa") {
      if (job && job.kind === "parcel") {
        if (job.step === "return") return chat("Rosa", `Every parcel delivered, ${nick}? Wonderful — the whole lane will be smiling today. Here's your pay!`, [{ label: "You're welcome!", primary: true, fn: () => finishCurrent("Rosa") }]);
        if (job.step === "collect") return chat("Rosa", "The parcels are on the sorting shelf by the side wall. Grab them, then check each label — the house number is on every mailbox.", [{ label: "On it!", primary: true }, { label: "Cancel the round", fn: cancelJob }]);
        return chat("Rosa", `Still ${job.parcels.filter((p) => !p.delivered).length} to go! Shell Lane is just east of the square — look for the numbered mailboxes.`, [{ label: "Back to it", primary: true }, { label: "Cancel the round", fn: cancelJob }]);
      }
      if (job) return chat("Rosa", `You look busy with ${busyWith()}! Come back when you're done.`, [{ label: "OK", primary: true }]);
      return chat("Rosa", `Hello, ${nick}! I'm Rosa, the postmaster. ${cv.jobs.parcel ? "Ready for another round?" : "Could you help me deliver some parcels? Each one goes to a different cottage on Shell Lane — match the house number on the label."}`, [
        { label: "Deliver 3 parcels (◆ " + ECONOMY.cove.jobs.parcel.tokens + ")", primary: true, fn: () => startJob(J.makeParcelJob()) },
        { label: "How does it work?", fn: () => chat("Rosa", "Pick up the parcels from the sorting shelf here in the post office. Then walk to each cottage on Shell Lane and press E at the right mailbox. Wrong house? No harm done — just try the next one. Come back to me when they're all delivered.", [{ label: "Let's go!", primary: true, fn: () => startJob(J.makeParcelJob()) }, { label: "Maybe later" }]) },
        { label: "Maybe later" }]);
    }
    if (key === "hazel") {
      if (job && job.kind === "park") {
        if (job.step === "return") return chat("Hazel", "Look at those flowers! And not a scrap of litter left. Thank you so much — here you go.", [{ label: "Happy to help!", primary: true, fn: () => finishCurrent("Hazel") }]);
        return chat("Hazel", job.hasTools ? "Water every dry bed (the can runs out after three — refill at the pond pump), pick up the litter, then put the tools back in the shed." : "The watering can and litter grabber are in the tool shed by the park gate.", [{ label: "Got it", primary: true }, { label: "Stop the job", fn: cancelJob }]);
      }
      if (job) return chat("Hazel", `You're in the middle of ${busyWith()}. The park will still be here!`, [{ label: "OK", primary: true }]);
      return chat("Hazel", `Morning, ${nick}! I'm Hazel. The park's flower beds are thirsty and visitors have left litter about. Fancy helping?`, [
        { label: "Tidy the park (◆ " + ECONOMY.cove.jobs.park.tokens + ")", primary: true, fn: () => startJob(J.makeParkJob()) },
        { label: "What's involved?", fn: () => chat("Hazel", "Fetch the watering can and grabber from the tool shed. Water all 5 dry flower beds — the can holds enough for 3, so you'll need one refill at the pond pump. Pick up 6 bits of litter. Then put the tools back and tell me.", [{ label: "I'll do it!", primary: true, fn: () => startJob(J.makeParkJob()) }, { label: "Not now" }]) },
        { label: "Not now" }]);
    }
    if (key === "theo") {
      if (job && job.kind === "cafe") {
        if (job.step === "return") return chat("Theo", "The pantry's full! Now I can bake all afternoon. Thanks — here's your pay, and a smell of fresh bread for free.", [{ label: "Mmm, thanks!", primary: true, fn: () => finishCurrent("Theo") }]);
        return chat("Theo", "Bring each item to the pantry shelves inside the café. One at a time — they're heavy!", [{ label: "On my way", primary: true }, { label: "Cancel the order", fn: cancelJob }]);
      }
      if (job) return chat("Theo", `Finish ${busyWith()} first, then come and see me!`, [{ label: "OK", primary: true }]);
      return chat("Theo", `Welcome to the Tidepool Café, ${nick}! I'm Theo. My pantry is nearly empty — I need milk from the harbour dock, flour from the Mill & Market, and berries from the farm stand up north.`, [
        { label: `Morning order: 3 items (◆ ${ECONOMY.cove.jobs.cafe.tokens})`, primary: true, fn: () => startJob(J.makeCafeJob("small")) },
        { label: `Big order: 5 items (◆ ${ECONOMY.cove.jobs.cafeBig.tokens})`, fn: () => startJob(J.makeCafeJob("big")) },
        { label: "Not right now" }]);
    }
    if (key === "wren") {
      if (F.kite === "done") return ctx.ui.say("Wren", "My kite flies better than ever! Thanks again for climbing up there.");
      if (F.kite === "found") { F.kite = "done"; dropCarry(); const r = state.finishQuest("kite"); ctx.audio.play("achievement"); ctx.ui.banner("Favour done!", r ? `+${r.tokens} Lux Tokens` : "", 2200); ctx.avatar.cheer = 1.6; refreshObjective(); return ctx.ui.say("Wren", "My kite! You got it down from the big tree! Thank you, thank you!"); }
      if (F.kite === "asked") return ctx.ui.say("Wren", "It's stuck in the big tree on top of Kite Hill, north-west of town. Maybe you can climb the rocks?");
      return chat("Wren", "Oh no… a gust took my kite and it's stuck in the big tree on Kite Hill! I can't reach it. Could you try?", [{ label: "I'll get it!", primary: true, fn: () => { F.kite = "asked"; refreshObjective(); } }, { label: "Sorry, not now" }]);
    }
    if (key === "marina") {
      if (F.light === "done") return ctx.ui.say("Marina", "The lamp is shining bright again. Come by in the evening and watch it sweep the bay!");
      if (F.light === "found") { F.light = "done"; dropCarry(); const r = state.finishQuest("lighthouse"); ctx.audio.play("achievement"); ctx.ui.banner("Favour done!", r ? `+${r.tokens} Lux Tokens` : "", 2200); ctx.avatar.cheer = 1.6; refreshObjective(); return ctx.ui.say("Marina", "That's the cloth! A quick polish… there. The lighthouse is lit — boats will see it for miles."); }
      if (F.light === "asked") return ctx.ui.say("Marina", "The lens cloth should be on the workbench in the Workshop, on the east side of the square.");
      return chat("Marina", "Hello! I keep the lighthouse. The big lens is so salty that the light barely shows. I left my special lens cloth at the Workshop — would you fetch it?", [{ label: "Sure!", primary: true, fn: () => { F.light = "asked"; refreshObjective(); } }, { label: "Maybe later" }]);
    }
    if (key === "pell") {
      const tips = ["Shells wash up all over town, not just the beach. I once found one on the end of my pier!", "Theo pays well for a big order. Grab the milk crates on the quay right behind me.", "Evenings here are golden. When the lamps come on, the whole harbour glows.", `Sea shells found: ${C().shells.length}/8. Keep your eyes open!`];
      return ctx.ui.say("Pell", tips[(talkTo.p = ((talkTo.p || 0) + 1)) % tips.length]);
    }
  }
  // carrying props
  function holdFront(obj) { dropCarry(); carried = obj; ctx.avatar.root.add(obj); obj.position.set(0, 1.02, 0.42); obj.rotation.set(0, 0, 0); ctx.avatar.carry = true; }
  function dropCarry() { if (carried) { carried.removeFromParent(); carried.traverse((o) => o.geometry && o.geometry.dispose()); carried = null; } ctx.avatar.carry = false; }
  function holdTools(on) {
    if (on) { const hr = ctx.avatar.handR, hl = ctx.avatar.handL; if (hr) { hr.add(can); can.position.set(0, -0.12, 0.05); can.rotation.set(0, Math.PI / 2, 0); } if (hl) { hl.add(grab); grab.position.set(0, 0, 0.05); grab.rotation.set(0.3, 0, 0); } }
    else parkToolsAtShed();
  }
  function parcelStack() { const g = new THREE.Group(); const left = job.parcels.filter((p) => !p.delivered).length; for (let i = 0; i < left; i++) { const b = new THREE.Mesh(K.roundBox(0.42 - i * 0.04, 0.22, 0.34, 0.03, 1, 1), keep(new THREE.MeshStandardMaterial({ color: [0xc9a46a, 0xb88a50, 0xd8b880][i % 3], roughness: 0.85 }))); b.position.y = i * 0.22; b.rotation.y = (i - 1) * 0.15; g.add(b); const tape = new THREE.Mesh(K.roundBox(0.06, 0.225, 0.345, 0.01, 1, 1), K.mat("cream")); tape.position.y = i * 0.22; tape.rotation.y = b.rotation.y; g.add(tape); } g.traverse((q) => { if (q.isMesh) q.castShadow = true; }); return g; }

  // ---------- interactions ----------
  const I = (o) => ctx.addInteract(o);
  I({ pos: boardPos.clone(), radius: 2.6, label: "Read the job board", act: () => jobBoard() });
  I({ pos: sortPos, radius: 2.0, label: "Collect the parcels", enabled: () => job && job.kind === "parcel" && job.step === "collect", act: () => { J.parcelCollect(job); holdFront(parcelStack()); ctx.audio.play("interact"); ctx.ui.toast("📦", "Parcels collected", `${job.parcels.length} parcels for Shell Lane`); refreshObjective(); } });
  for (const mb of mailboxes) I({ pos: mb.pos, radius: 1.9, get label() { return `Deliver to ${mb.house.name} (No. ${mb.house.n})`; }, enabled: () => job && job.kind === "parcel" && job.step === "deliver", act: () => {
    const r = J.parcelDeliver(job, mb.house.id);
    if (r.ok) { ctx.audio.play("coin"); ctx.particles.sparkle(mb.pos.clone().setY(mb.pos.y + 1.3), [0xffd23a, 0xffffff], 14); ctx.ui.toast("📬", "Delivered!", `${mb.house.name} · ${r.left ? r.left + " left" : "all done — back to Rosa"}`); if (r.left) holdFront(parcelStack()); else dropCarry(); }
    else { ctx.audio.play("error"); ctx.ui.toast("🔎", r.why === "already" ? "Already delivered here" : "Not this house", r.why === "already" ? "You've delivered this one." : `None of your parcels are for No. ${mb.house.n}. Check the list at the top.`); }
    refreshObjective();
  } });
  I({ pos: shedPos.clone(), radius: 2.4, get label() { return job && job.kind === "park" && job.hasTools ? "Put the tools back" : "Take the watering can and grabber"; }, enabled: () => job && job.kind === "park" && !job.returned, act: () => {
    if (!job.hasTools) { J.parkTakeTools(job); holdTools(true); ctx.audio.play("interact"); refreshObjective(); return; }
    const r = J.parkReturnTools(job); if (r.ok) { holdTools(false); ctx.audio.play("checkpoint"); ctx.ui.toast("🧰", "Tools put away", "Tell Hazel the park is tidy!"); } else { ctx.audio.play("error"); ctx.ui.toast("🌼", "Not finished yet", "Water every bed and pick up all the litter first."); } refreshObjective();
  } });
  I({ pos: pumpPos.clone(), radius: 2.0, label: "Refill the watering can", enabled: () => job && job.kind === "park" && job.hasTools && job.water < J.CAN_SIZE, act: () => { J.parkRefill(job); ctx.audio.play("splash"); ctx.particles.emit({ pos: pumpPos.clone().add(new V(-0.6, 0.9, 0)), count: 14, speed: 1, up: 0.2, life: 0.6, size: 0.18, color: 0x9fe0ff, gravity: 8, alpha: 0.8 }); refreshObjective(); } });
  for (const b of Object.values(beds)) I({ pos: b.pos.clone(), radius: 2.4, label: "Water the flower bed", enabled: () => job && job.kind === "park" && job.hasTools && !job.watered.includes(b.id), act: () => {
    const r = J.parkWater(job, b.id);
    if (r.ok) { b.grow = 0.001; ctx.audio.play("splash"); ctx.particles.emit({ pos: b.pos.clone().add(new V(0, 1.0, 0)), count: 22, speed: 1.4, up: 0.4, life: 0.7, size: 0.16, color: 0x9fe0ff, gravity: 9, alpha: 0.8 }); }
    else if (r.why === "empty") { ctx.audio.play("error"); ctx.ui.toast("🪣", "The can is empty", "Refill it at the pump beside the pond."); }
    refreshObjective();
  } });
  for (const l of Object.values(litter)) I({ pos: l.pos.clone(), radius: 1.8, label: "Pick up litter", enabled: () => job && job.kind === "park" && job.hasTools && job.litter.includes(l.id) && !job.picked.includes(l.id), act: () => { J.parkPick(job, l.id); l.mesh.visible = false; ctx.audio.play("coin"); ctx.particles.sparkle(l.pos.clone().setY(l.pos.y + 0.3), [0xffffff, 0x9fe0a0], 10); refreshObjective(); } });
  for (const [kind, P] of Object.entries(PICKUPS)) I({ pos: P.pos.clone(), radius: 2.4, label: P.label, enabled: () => job && job.kind === "cafe" && !job.carrying && J.cafeStillNeeded(job, kind) > 0, act: () => { const r = J.cafePickUp(job, kind); if (r.ok) { holdFront(makeItem(kind)); ctx.audio.play("interact"); refreshObjective(); } } });
  I({ pos: pantryPos, radius: 2.2, get label() { return job && job.carrying ? `Stock the pantry (${J.CAFE_ITEMS[job.carrying].name})` : "Café pantry"; }, enabled: () => job && job.kind === "cafe" && !!job.carrying, act: () => { J.cafeDeliver(job); dropCarry(); ctx.audio.play("coin"); const n = Object.values(job.delivered).reduce((a, b) => a + b, 0); pantryStock.forEach((m, i) => (m.visible = i < n)); refreshObjective(); if (job.step === "return") ctx.ui.toast("🥐", "Pantry stocked!", "Tell Theo it's all there."); } });
  I({ pos: goodsCounterPos, radius: 2.6, label: "Browse Harbor Home Goods", act: () => openShop() });
  I({ pos: myDoor, radius: 2.2, label: "Go inside your cottage", act: () => { if (job) cancelJob(); ctx.travel("home", "door", { from: "cove" }); } });
  I({ pos: portalPos.clone().add(new V(0, 0, 1.5)), radius: 3, label: "Return to Aurora Junction", act: () => { if (job) cancelJob(); ctx.travel("hub", "portal"); } });
  I({ pos: clothPos.clone().setY(0), radius: 2.2, label: "Pick up the lens cloth", enabled: () => F.light === "asked", act: () => { F.light = "found"; cloth.visible = false; ctx.audio.play("coin"); ctx.ui.toast("✨", "Lens cloth", "Take it to Marina at the lighthouse."); refreshObjective(); } });

  function jobBoard() {
    const cv = C(), E = ECONOMY.cove.jobs;
    const row = (icon, title, who, where, pay, n) => el("div", { class: "course-row" }, el("div", { class: "cr-top" }, el("b", {}, `${icon} ${title}`), el("span", { class: "tag" }, `◆ ${pay}`)), el("p", {}, `Talk to ${who} — ${where}.`), el("p", { class: "fine" }, n ? `Done ${n} time${n > 1 ? "s" : ""}` : `First time: +${ECONOMY.cove.firstBonus.tokens} bonus`));
    const body = el("div", {}, el("p", {}, "Jobs pay Lux Tokens every time you finish one. Each round has new addresses, new litter and new orders. One job at a time — and if you leave Cove Life, an unfinished job is cancelled."),
      row("📦", "Parcel Delivery", "Rosa at Cove Post", "west side of the square", E.parcel.tokens, cv.jobs.parcel),
      row("🌼", "Park Caretaker", "Hazel in Seabreeze Park", "through the park gate, west", E.park.tokens, cv.jobs.park),
      row("🥐", "Café Stock Run", "Theo at the Tidepool Café", "east side of the square", `${E.cafe.tokens}–${E.cafeBig.tokens}`, cv.jobs.cafe),
      el("p", { class: "fine" }, `Sea shells found: ${cv.shells.length}/8 · Favours done: ${cv.quests.length}/2`),
      el("div", { class: "row end" }, el("button", { class: "btn primary", onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); } }, "Close")));
    ctx.pauseFor(true); ctx.ui.openPanel("Help Wanted", body, { onClose: () => ctx.pauseFor(false) });
  }
  function thumb(id) { const g = buildDecor(id); const it = decorById(id), big = Math.max(it.w, it.d) * 0.5, h = Math.max(it.h, 0.4), d = Math.max(big, h * 0.95) * 1.45 + 0.5; const url = objectThumb("decor2-" + id, g, new V(d * 0.62, h * 0.55 + d * 0.5, d * 0.95), new V(0, h * 0.45, 0)); g.traverse((o) => o.geometry && o.geometry.dispose()); return url; }
  function openShop(msg) {
    const body = el("div", {}, el("p", {}, msg || `Seaside decor for your home — fixed prices, yours to keep. You have ◆ ${state.tokens}. Things you buy go to your home's storage tray; place them with Decorate.`));
    const grid = el("div", { class: "item-grid decor-grid" });
    for (const d of COVE_DECOR) {
      const owned = state.decorOwned(d.id), free = state.decorFree(d.id);
      const buy = el("button", { class: "btn warm", disabled: owned >= 9, onclick: () => { const r = state.buyDecor(d.id); if (r.ok) { ctx.audio.play("purchase"); openShop(`Bought ${d.name}! It's in your home's storage tray.`); } else { ctx.audio.play("error"); openShop(r.why === "funds" ? `${d.name} costs ◆ ${d.price}. You need ${r.need} more — jobs pay ◆ 20–30 each.` : `You can't buy more ${d.name}.`); } } }, `Buy ◆ ${d.price}`);
      const sell = free > 0 ? el("button", { class: "btn ghost", onclick: async () => { if (!(await ctx.ui.confirm(`Sell a ${d.name}?`, `You'll get ◆ ${Math.floor(d.price * SELL_RATE)} back (half price). Only unplaced copies can be sold.`, "Sell", "Keep it"))) return openShop(); const r = state.sellDecor(d.id); if (r.ok) ctx.audio.play("token"); openShop(r.ok ? `Sold for ◆ ${r.refund}.` : "Couldn't sell that."); } }, "Sell") : null;
      grid.append(el("div", { class: "item decor-card" }, el("img", { src: thumb(d.id), alt: "" }), el("b", {}, d.name), el("small", {}, `Owned ${owned}${owned ? ` · in storage ${free}` : ""}`), el("div", { class: "row" }, buy, sell)));
    }
    body.append(grid, el("div", { class: "row end" }, el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); ctx.travel("home", "door", { from: "cove" }); } }, "🏠 Go home and decorate"), el("button", { class: "btn primary", onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); } }, "Done")));
    ctx.pauseFor(true); ctx.ui.openPanel("Harbor Home Goods", body, { cls: "wide", onClose: () => ctx.pauseFor(false) });
  }

  // objective text + markers
  function refreshObjective() {
    const pts = [];
    if (job) {
      ctx.ui.objective(J.objectiveLines(job).join("\n"));
      if (job.kind === "parcel") { if (job.step === "collect") pts.push(sortPos); else if (job.step === "deliver") { for (const p of job.parcels) if (!p.delivered) pts.push(mailboxes.find((m) => m.house.id === p.house).pos); } if (job.step === "return") pts.push(npcs.rosa.pos); }
      if (job.kind === "park") { if (!job.hasTools && !job.returned) pts.push(shedPos); else if (job.hasTools) { if (job.step === "return-tools") pts.push(shedPos); else { if (job.water === 0) pts.push(pumpPos); for (const b of Object.values(beds)) if (!job.watered.includes(b.id) && job.water > 0) pts.push(b.pos); for (const id of job.litter) if (!job.picked.includes(id)) pts.push(litter[id].pos); } } else pts.push(npcs.hazel.pos); }
      if (job.kind === "cafe") { if (job.carrying) pts.push(pantryPos); else if (job.step === "return") pts.push(npcs.theo.pos); else for (const k of Object.keys(PICKUPS)) if (J.cafeStillNeeded(job, k) > 0) pts.push(PICKUPS[k].pos); }
    } else {
      const lines = ["Cove Life — read the job board in the square, or talk to anyone with a ! above their head."];
      if (F.kite === "asked") lines.push("• Wren's kite: climb Kite Hill (north-west) and grab it from the tree");
      if (F.kite === "found") lines.push("• Bring the kite back to Wren in the square");
      if (F.light === "asked") lines.push("• Fetch the lens cloth from the Workshop bench");
      if (F.light === "found") lines.push("• Take the cloth to Marina at the lighthouse");
      ctx.ui.objective(lines.join("\n"));
      if (F.kite === "asked") pts.push(new V(HILL.x + 7.4, GA, HILL.z)); if (F.kite === "found") pts.push(npcs.wren.pos);
      if (F.light === "asked") pts.push(clothPos.clone().setY(0)); if (F.light === "found") pts.push(npcs.marina.pos);
    }
    markerTargets = pts.slice(0, 8); markers.show(markerTargets);
  }

  // ---------- day → golden evening cycle (about 7 minutes per loop) ----------
  const DAY = { top: 0x3d84e0, horizon: 0xcfe8ff, bottom: 0xa8c8e0, sunColor: 0xfff0d6, sunDir: [0.45, 0.62, 0.5], sunIntensity: 2.8, skyLight: 0xcfe6ff, groundLight: 0x8a8a6a, hemi: 1.0, fog: 0xcfe6ff, fogNear: 70, fogFar: 330, exposure: 1.0, bloom: 0.08, bloomThreshold: 1.4, saturation: 1.06, contrast: 1.05, clouds: 0.85, cloudShade: 0xb5c6e6, envIntensity: 0.6 };
  const EVE = { top: 0x3a4a9a, horizon: 0xffb27a, bottom: 0x7a6a8a, sunColor: 0xffb070, sunDir: [-0.7, 0.16, 0.7], sunIntensity: 1.7, skyLight: 0xd8b0c8, groundLight: 0x6a5060, hemi: 0.85, fog: 0xe8b090 };
  const CYCLE = 420, _c = new THREE.Color(), _c2 = new THREE.Color(), _sd = new V(), _sd2 = new V();
  let dayT = 0, applyAcc = 1, eveK = 0;
  const lampBase = K.mat("lampGlass").emissiveIntensity, winBase = K.mat("windowGlow").emissiveIntensity;
  function eveAmount(t) { const p = (t % CYCLE) / CYCLE; return p < 0.55 ? 0 : p < 0.68 ? smooth((p - 0.55) / 0.13) : p < 0.9 ? 1 : 1 - smooth((p - 0.9) / 0.1); }
  function applyLight(k) {
    const R = ctx.renderer; if (!R || !R.skyMat) return; const u = R.skyMat.uniforms;
    const mix = (a, b, out) => out.set(a).lerp(_c2.set(b), k);
    mix(DAY.top, EVE.top, u.top.value); mix(DAY.horizon, EVE.horizon, u.hor.value); mix(DAY.bottom, EVE.bottom, u.bot.value); mix(DAY.sunColor, EVE.sunColor, u.sunCol.value);
    _sd.set(...DAY.sunDir).normalize().lerp(_sd2.set(...EVE.sunDir).normalize(), k).normalize(); u.sunDir.value.copy(_sd); if (R.sunDir) R.sunDir.copy(_sd);
    mix(DAY.sunColor, EVE.sunColor, R.sun.color); R.sun.intensity = DAY.sunIntensity + (EVE.sunIntensity - DAY.sunIntensity) * k;
    mix(DAY.skyLight, EVE.skyLight, R.hemi.color); mix(DAY.groundLight, EVE.groundLight, R.hemi.groundColor); R.hemi.intensity = DAY.hemi + (EVE.hemi - DAY.hemi) * k;
    if (R.scene.fog) mix(DAY.fog, EVE.fog, R.scene.fog.color);
    K.mat("lampGlass").emissiveIntensity = 0.9 + k * 2.6; K.mat("windowGlow").emissiveIntensity = 0.9 + k * 1.8;
    if (lighthouseParts.lampMat) { const on = F.light === "done"; lighthouseParts.lampMat.emissiveIntensity = on ? 1.2 + k * 2.4 : 0.25; lighthouseParts.beamMat.opacity = on ? 0.05 + k * 0.22 : 0; }
    void _c;
  }

  const places = [
    { id: "cove-arrival", name: "Cove Portal", x: 0, z: -52, spawn: { pos: new V(0, 0.1, -47.5), yaw: 0 } },
    { id: "cove-square", name: "Town Square", x: 0, z: 5, spawn: { pos: new V(0, 0.1, -6.5), yaw: 0 } },
    { id: "cove-post", name: "Cove Post", x: -17, z: -4, spawn: { pos: new V(-10.5, 0.1, -4), yaw: -Math.PI / 2 } },
    { id: "cove-cafe", name: "Tidepool Café", x: 17, z: -4, spawn: { pos: new V(10.2, 0.1, -4), yaw: Math.PI / 2 } },
    { id: "cove-lane", name: "Shell Lane", x: 42, z: -14, spawn: { pos: new V(20, 0.1, -14), yaw: Math.PI / 2 } },
    { id: "cove-park", name: "Seabreeze Park", x: -44, z: 4, spawn: { pos: new V(-20, 0.1, 5), yaw: -Math.PI / 2 } },
    { id: "cove-harbour", name: "Harbour", x: -30, z: 33, spawn: { pos: new V(-30, 0.1, 27), yaw: Math.PI } },
    { id: "cove-beach", name: "Beach & Lighthouse", x: 30, z: 36, spawn: { pos: new V(20, 0.1, 27), yaw: 0 } },
    { id: "cove-hill", name: "Kite Hill", x: HILL.x, z: HILL.z, spawn: { pos: new V(-40, 0.1, -40), yaw: -Math.PI / 2 } },
  ];
  places.find((p) => p.id === "cove-hill").spawn.pos.y = ground(-40, -40) + 0.1;
  const spawnArrival = places[0].spawn, spawnCottage = { pos: new V(myDoor.x + 2.2, 0.1, myDoor.z + 0.6), yaw: Math.PI / 2 };

  // ---------- town cart ----------
  // what you are carrying rides in the tray at the back while you drive
  const cart = buildCart(ctx, { ground, places, npcs: () => Object.values(npcs), wet: (x, z) => (x < -11 && z > QUAY_EDGE - 0.7) || ground(x, z) < -0.45,
    onLoad: (tray) => { can.visible = grab.visible = !tray || !job || !job.hasTools; if (!carried) { ctx.avatar.carry = false; return; } if (tray) { tray.add(carried); carried.position.set(0, 0.82, -0.92); ctx.avatar.carry = false; } else { ctx.avatar.root.add(carried); carried.position.set(0, 1.02, 0.42); ctx.avatar.carry = true; } carried.rotation.set(0, 0, 0); } });

  scatter.build();
  const _p = new V();
  return {
    id: "cove-life", music: "cove", ambience: "shore",
    atmosphere: DAY, places,
    get discovered() { return state.p.progress.discovered; },
    enter(spawnId) {
      const sp = spawnId === "cottage" ? spawnCottage : places.find((p) => p.id === spawnId)?.spawn || spawnArrival;
      ctx.controller.teleport(sp.pos, sp.yaw); ctx.controller.setCheckpoint(spawnArrival.pos, spawnArrival.yaw);
      dayT = ((Date.now() / 1000) % CYCLE) * 0.0 + 30; // start in daylight
      refreshObjective();
      if (!state.has("cove:visited")) { state.grant("cove:visited", { tokens: 0, xp: 20 }, ""); ctx.ui.banner("Welcome to Cove Life!", "A seaside town with jobs, favours and shells to find", 2600); }
    },
    pauseItems: () => (cart.away && !cart.riding ? [["🛺", "Call the town cart back", () => cart.home()]] : []),
    update(dt, inp) {
      const p = ctx.controller.pos;
      for (const n of Object.values(npcs)) n.update(dt, p);
      cart.update(dt, inp);
      // fall into the harbour → back on the quay
      if (p.y < -1.6) { ctx.audio.play("splash"); ctx.controller.teleport(new V(Math.max(-70, Math.min(-14, p.x)), 0.1, 34), Math.PI); ctx.snapCamera(); ctx.ui.toast("🌊", "Splash!", "Back on dry land."); }
      // discover places
      for (const pl of places) if (!state.p.progress.discovered.includes(pl.id) && Math.hypot(p.x - pl.x, p.z - pl.z) < 10) { state.p.progress.discovered.push(pl.id); ctx.ui.toast("🗺", pl.name, "Discovered — fast travel on the map"); ctx.save(); }
      // shells
      for (const s of shells) if (!s.taken && s.pos.distanceTo(_p.set(p.x, p.y + 0.6, p.z)) < 1.3) { s.taken = true; s.mesh.visible = false; const r = state.collectShell(s.id); ctx.audio.play("coin"); ctx.particles.sparkle(s.pos.clone(), [0xffd2c4, 0xffffff, 0x9fe0ff], 22); ctx.ui.toast("🐚", `Sea shell ${state.cove.shells.length}/8`, r ? `+${r.tokens} Lux Tokens` : ""); if (state.cove.shells.length >= 8) ctx.ui.banner("All 8 sea shells!", "Beachcomber achievement"); }
      // kite pickup
      if (F.kite === "asked" && kite.visible && kitePos.distanceTo(_p.set(p.x, p.y + 0.9, p.z)) < 1.4) { F.kite = "found"; kite.visible = false; holdFront(kite.clone()); ctx.audio.play("coin"); ctx.ui.toast("🪁", "Got the kite!", "Bring it back to Wren in the square."); refreshObjective(); }
      // marker positions follow moving NPCs
      refreshMarkersAcc += dt; if (refreshMarkersAcc > 0.25) { refreshMarkersAcc = 0; markers.show(markerTargets); }
      // day cycle
      dayT += dt; applyAcc += dt; if (applyAcc > 0.2) { applyAcc = 0; const k = eveAmount(dayT); if (Math.abs(k - eveK) > 0.002 || k === 0 || k === 1) { eveK = k; applyLight(k); } }
    },
    frame(dt, t) {
      for (const f of anims) f(t);
      for (const n of Object.values(npcs)) n.frame(dt);
      cart.frame(dt);
      for (const s of shells) if (!s.taken) { s.mesh.rotation.y += dt * 1.4; s.mesh.position.y = s.pos.y + Math.sin(t * 2 + s.pos.x) * 0.08; }
      if (kite.visible) kite.rotation.z = 0.5 + Math.sin(t * 2.1) * 0.08;
      if (cloth.visible) cloth.position.y = clothPos.y + Math.sin(t * 2.5) * 0.04;
      for (const b of Object.values(beds)) if (b.grow > 0 && b.grow < 1) { b.grow = Math.min(1, b.grow + dt * 1.5); b.bloom.visible = true; b.bloom.scale.setScalar(0.2 + 0.8 * smooth(b.grow)); b.dry.visible = b.grow < 0.5; b.soil.material = K.mat("soil"); }
      for (const [k, s] of Object.entries(bubbles)) { const n = npcs[k]; const want = !job && ((k === "rosa" || k === "hazel" || k === "theo") || (k === "wren" && F.kite !== "done") || (k === "marina" && F.light !== "done")); s.visible = want && n.avatar.root.visible; if (s.visible) s.position.set(n.pos.x, n.pos.y + 2.45 + Math.sin(t * 3) * 0.06, n.pos.z); }
      markers.frame(t);
      if (lighthouseParts.beam && F.light === "done") lighthouseParts.beam.rotation.y = t * 0.6;
    },
    titleCamera(t) { return { pos: new V(-6 + Math.sin(t * 0.05) * 6, 9, 26), look: new V(4, 2, 0) }; },
    exit() {
      cart.exit(); ctx.ui.objective(""); dropCarry(); ctx.avatar.carry = false;
      for (const o of [can, grab]) { o.removeFromParent(); o.traverse((q) => q.geometry && q.geometry.dispose()); }
      K.mat("lampGlass").emissiveIntensity = lampBase; K.mat("windowGlow").emissiveIntensity = winBase;
      job = null;
    },
    dispose() { cart.dispose(); for (const n of Object.values(npcs)) n.dispose(); for (const m of own) m.dispose && m.dispose(); shellGeo.dispose(); },
    // map (main.js calls this when the player presses Map in Cove Life)
    mapPanel() { return drawMap(); },
    _debug: { get job() { return job; }, npcs, beds, litter, mailboxes, PICKUPS, sortPos, pantryPos, cart, shedPos, pumpPos, shells, kitePos, clothPos, F, talkTo, setDay: (s) => { dayT = s; }, places },
  };

  function drawMap() {
    const c = el("canvas", { id: "mapCanvas", width: 640, height: 520 }); const x = c.getContext("2d"), P = state.p;
    const S = 4, ox = 320, oz = 250, tx = (v) => ox + v * S, tz = (v) => oz + v * S;
    x.fillStyle = "#7fae52"; x.fillRect(0, 0, 640, 520);
    x.fillStyle = "#e8d6ae"; x.fillRect(tx(-12), tz(29), 86 * S, 30 * S);
    x.fillStyle = "#2f8fc8"; x.fillRect(tx(-80), tz(QUAY_EDGE), 68 * S, 30 * S); x.fillRect(tx(-12), tz(45), 92 * S, 20 * S);
    x.fillStyle = "#cfc6b6"; x.fillRect(tx(-74), tz(22), 114 * S, 8 * S); x.fillRect(tx(-74), tz(30), 62 * S, 8.5 * S); x.fillRect(tx(-3.5), tz(-58), 7 * S, 80 * S); x.fillRect(tx(3.5), tz(-17), 58 * S, 6 * S); x.fillRect(tx(-62), tz(3), 51 * S, 4 * S); x.fillRect(tx(-28.5), tz(-37.5), 25 * S, 5 * S);
    x.beginPath(); x.arc(tx(0), tz(5), 11 * S, 0, 7); x.fill();
    x.fillStyle = "#8a6a3a"; x.fillRect(tx(-28), tz(38.5), 4 * S, 26 * S);
    x.fillStyle = "#7fd0ff"; x.beginPath(); x.arc(tx(POND.x), tz(POND.z), 5 * S, 0, 7); x.fill();
    x.fillStyle = "#5f9a3c"; x.beginPath(); x.arc(tx(HILL.x), tz(HILL.z), 14 * S, 0, 7); x.fill();
    x.fillStyle = "#b8443a"; for (const [bx, bz, w, d] of [[-17, -4, 7, 9], [17, -4, 8, 10], [-17, 14, 7, 9], [17, 14, 6, 9]]) x.fillRect(tx(bx - w / 2), tz(bz - d / 2), w * S, d * S);
    x.fillStyle = "#f4e0c8"; for (const [hx, hz] of SPOTS) x.fillRect(tx(hx - 3), tz(hz - 2.5), 6 * S, 5 * S); x.fillRect(tx(-33.5), tz(-38), 5 * S, 6 * S);
    x.fillStyle = "#e2453c"; x.beginPath(); x.arc(tx(63), tz(40), 3 * S, 0, 7); x.fill();
    x.font = "bold 14px Nunito, sans-serif"; x.textAlign = "center";
    for (const pl of places) { const found = P.progress.discovered.includes(pl.id); x.fillStyle = found ? "#ffd27a" : "#7a86a8"; x.beginPath(); x.arc(tx(pl.x), tz(pl.z), 7, 0, 7); x.fill(); x.fillStyle = "#fff4dc"; x.strokeStyle = "rgba(13,22,48,.9)"; x.lineWidth = 4; const label = found ? pl.name : "???"; x.strokeText(label, tx(pl.x), tz(pl.z) - 12); x.fillText(label, tx(pl.x), tz(pl.z) - 12); }
    x.fillStyle = "#ffc27a"; for (const m of markerTargets) { x.beginPath(); x.arc(tx(m.x), tz(m.z), 5, 0, 7); x.fill(); }
    x.font = "20px sans-serif"; x.textBaseline = "middle"; if (!cart.riding) x.fillText("🛺", tx(cart.cart.x), tz(cart.cart.z)); x.textBaseline = "alphabetic";
    const pp = ctx.controller.pos; x.save(); x.translate(tx(pp.x), tz(pp.z)); x.rotate(-ctx.controller.yaw + Math.PI); x.fillStyle = "#ff8a3a"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(0, 4); x.lineTo(-8, 8); x.closePath(); x.fill(); x.stroke(); x.restore();
    const travelBtns = el("div", { class: "row" }, ...places.filter((pl) => P.progress.discovered.includes(pl.id)).map((pl) => el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); ctx.audio.play("whoosh"); ctx.flash && ctx.flash(); ctx.controller.teleport(pl.spawn.pos, pl.spawn.yaw); ctx.snapCamera(); } }, "→ " + pl.name)));
    ctx.pauseFor(true);
    ctx.ui.openPanel("Cove Life map", el("div", {}, c, el("p", { class: "fine" }, "Orange dots = your current goals."), el("h3", {}, "Fast travel (places you've discovered)"), travelBtns, el("p", {}, `Sea shells: ${state.cove.shells.length}/8 · Jobs done: ${Object.values(state.cove.jobs).reduce((a, b) => a + b, 0)}`)), { onClose: () => ctx.pauseFor(false) });
  }
}
